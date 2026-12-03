// LIGHTS OUT — THE PURE ENGINE (P4, CORE RULES — docs/lightsout.md "THE ENGINE" · "THE RULES"). The ONE set of rules every phone, every bot
// and THE SERVER's replay (api/_lib/lightsout.js) run: a fixed 20 ticks a second, INTEGERS ONLY (fixed point, 256 sub-units a point), no
// Math.random, no Date.now, no frame time, no float trig — a direction is one of 16 from an integer table. PURE + CROSS-ENGINE SAFE:
// it imports the tuning + the dice and NOTHING ELSE (no view, no DOM, no database). ZERO GARBAGE IN A TICK: the whole world lives in
// typed arrays made once (createState); stepInto() writes into them and allocates nothing. THE VIEW ONLY DRAWS: everything it shows
// (a wind-up, an aim point, the wreck's countdown, the overlord's health) is read from this state.
//
// THE RULES (every number: tuning.js):
//   THE TROOPER — one-thumb move; AUTO-AIM + AUTO-FIRE at the nearest alien in range with a clear LINE OF SIGHT (solid cover blocks it);
//     a LOCK-ON (the input byte's target id) holds until its alien dies or leaves range. RAILGUN = a slow slug that goes through a line ·
//     LASER = a beam on the closest. The stats are rows (fire rate, damage, pierce, range, crit, crit damage, move speed, max health,
//     regen): the gun's row + every card taken.
//   THE ALIENS — all beam down at the active beam points (a short drop, then they move), the order from the seed. Walking INTO one
//     hurts (twice a second at most). WALKER: a steady
//     advance, a swipe · SWARMER: fast, in packs, THE LUNGE · BRUTE (from wave 5): THE WARNING (the aim line follows, holds, then the
//     blast where it pointed), a stomp when you stand on it · THE OVERLORD (wave 10): lands on the helipad, drifts, SLAM (a ring), CAST
//     (a swarmer pack through the beam), faster past half health. Every attack is wound up first and lands where it was aimed.
//   THE RUN — a wave ends when every alien is cleared → the heal, THE PICK (3 cards each, everyone at once, 10 s; solo: no timer), a short
//     breather. Wave 4 THE WALKWAY opens · 7 THE CRASH (the wreck: cover + a 3rd entry) · 8 THE BLACKOUT (an event: the view's) · 10 THE
//     OVERLORD → LIGHTS ON → OVERTIME, endless (CALL IT A NIGHT in an overtime pick; THE CEILING at 30:00).
//   DOWN — 0 health = DOWNED: 15 s to bleed out, crawling; a standing teammate within reach for 3 s = back at half health. SOLO: one
//     SECOND WIND. Nobody standing = the run is over.
//   THE DROP-OUT RULE — a seat the lockstep has set aside (its byte = AWAY_BYTE, which only the lockstep can hand in) stands still,
//     PROTECTED, not downed, not counted for the wave; it plays again the tick its bytes come back.
import { FP, TICK_HZ, ARENA, GAP, BOXES, WRECK, RAILS, GATE, BEAMS, STARTS, MAX_TROOPERS, TROOPER, GUNS, SHOT, LASER, CARDS, PICK, ALIEN, WALKER, SWARMER, BRUTE, OVERLORD,
  SCALE, BOSS_SCALE, WAVES, OVERTIME, EVENTS, CRASH, WAVE, CEILING_TICKS } from './tuning.js';
import { seedRng, nextRng } from './rng.js';

/** THE 16 DIRECTIONS (× 1024): the integer table — never Math.cos in the rules. 0 = +x, 4 = +y (down the screen), clockwise on screen */
export const DIRS = 16, STOP = 16;
export const DX = Object.freeze([1024, 946, 724, 392, 0, -392, -724, -946, -1024, -946, -724, -392, 0, 392, 724, 946]);
export const DY = Object.freeze([0, 392, 724, 946, 1024, 946, 724, 392, 0, -392, -724, -946, -1024, -946, -724, -392]);
const DXI = Int32Array.from(DX), DYI = Int32Array.from(DY);

/**
 * THE INPUT = ONE BYTE a player a tick: move × 15 + half. move = a direction 0 … 15, or 16 = stop. half = 0 (nothing) or 1 … 14, read BY
 * THE PHASE the world is in:
 *   IN A WAVE   HALF a lock-on id: one byte can not hold 17 moves × the alien pool, so a lock-on is TWO TICKS wide (14 × 14 = 196 ids):
 *               id = an alien's slot (0 … 194) or LOCK_RELEASE (195 = back to auto-aim). A half with no second half right behind it is dropped.
 *   THE OPENING 1 = RAILGUN · 2 = LASER (the starting gun — the last one sent before wave 1 counts; none = RAILGUN)
 *   THE PICK    1 … 3 = that card (the first one sent counts) · VOTE_ON / VOTE_OFF = CALL IT A NIGHT (OVERTIME only)
 * AWAY_BYTE (255) = THE DROP-OUT RULE: handed in by the LOCKSTEP for a seat it has set aside — never by a player (the lockstep turns a
 * chunk's 255 into STOP: nobody can ask to be protected).
 */
export const LOCK_BASE = 14, LOCK_RELEASE = LOCK_BASE * LOCK_BASE - 1;
export const STOP_BYTE = STOP * 15, AWAY_BYTE = 255;
export const VOTE_ON = 4, VOTE_OFF = 5;
export const packInput = (move, half = 0) => (move >= 0 && move < DIRS ? move : STOP) * 15 + half;
/** a lock-on id → its two halves (the VIEW's helper — it allocates; never called from a tick) */
export const lockHalves = id => [1 + Math.floor(id / LOCK_BASE), 1 + (id % LOCK_BASE)];
export const gunHalf = g => g + 1, pickHalf = k => k + 1;

/** a trooper's state · the run's phase · an alien's kind + state · why a run ended */
export const UP = 0, DOWNED = 1, OUT = 2;
export const PH_OPEN = 0, PH_WAVE = 1, PH_PICK = 2, PH_REST = 3;
export const K_WALKER = 0, K_SWARMER = 1, K_BRUTE = 2, K_OVERLORD = 3;
export const A_DROP = 0, A_MOVE = 1, A_WIND = 2, A_DASH = 3, A_REC = 4, A_WIND2 = 5;
export const CAUSE_DOWN = 1, CAUSE_CAP = 2, CAUSE_CALL = 3;
export const causeName = c => (c === CAUSE_DOWN ? 'down' : c === CAUSE_CAP ? 'cap' : c === CAUSE_CALL ? 'call' : '');
/** THE LAB's switches (resetState's `lab` — never on THE BOARD: the server refuses a run that carries one): the wave to jump to + GOD */
export const LAB_GOD = 256;
export const labOf = (wave = 0, god = false) => (Math.max(0, Math.min(200, wave | 0)) | (god ? LAB_GOD : 0));

// (every number below: tuning.js, turned into sub-units a tick ONCE at load — integers)
const AW = ARENA.w * FP, AH = ARENA.h * FP, NC = CARDS.length, NG = GUNS.length, NA = ALIEN.max, NS = SHOT.max, PN = PICK.n;
// THE BOXES: [the cover … · THE WRECK · the railings … · THE GATE]. The first NSB stop SHOTS + SIGHT too; a bit of `ON` = that box is there.
const ALLB = [...BOXES, WRECK, ...RAILS, GATE], NB = ALLB.length, NSB = BOXES.length + 1, BX = new Int32Array(NB * 4);
for (let b = 0; b < NB; b++) { const [x, y, w, h] = ALLB[b]; BX[b * 4] = x * FP; BX[b * 4 + 1] = y * FP; BX[b * 4 + 2] = (x + w) * FP; BX[b * 4 + 3] = (y + h) * FP; }
const WRECK_I = BOXES.length, WRECK_BIT = 1 << WRECK_I, GATE_BIT = 1 << (NB - 1), ALWAYS = ((1 << NB) - 1) & ~WRECK_BIT & ~GATE_BIT;
let ON = ALWAYS | GATE_BIT;
/** which boxes are there now: the wreck once it has landed, the gate until the walkway opens */
export const maskOf = S => ALWAYS | (S.wreck ? WRECK_BIT : 0) | (S.gate ? GATE_BIT : 0);
const GY0 = GAP.y0 * FP, GY1 = GAP.y1 * FP, GX0 = GAP.x0 * FP, GX1 = GAP.x1 * FP, WX = (GX0 + GX1) >> 1, MOUTH = GAP.mouth * FP;
const TR = TROOPER.r * FP, CRAWL = Math.floor(TROOPER.crawl * FP / TICK_HZ), REV2 = (TROOPER.reviveR * FP) * (TROOPER.reviveR * FP);
const SSUB = Math.floor(SHOT.speed * FP / TICK_HZ / SHOT.sub), SSPD = SSUB * SHOT.sub, LW = LASER.w * FP;
const KROW = [WALKER, SWARMER, BRUTE, OVERLORD], KR = Int32Array.from(KROW.map(k => k.r * FP)), KHIT = Int32Array.from(KROW.map(k => (k.r + SHOT.r) * FP));
const sq = pt => (pt * FP) * (pt * FP);
const W_REACH2 = sq(WALKER.reach), W_HIT = WALKER.hit * FP;
const S_LUNGE2 = sq(SWARMER.lungeR), S_DASH = Math.floor(SWARMER.dashSpeed * FP / TICK_HZ), S_TOUCH2 = sq(SWARMER.touch);
const B_RANGE2 = sq(BRUTE.range), B_STOMP2 = sq(BRUTE.stompR), B_BLAST = BRUTE.blastR * FP, B_STOMPHIT = BRUTE.stompHit * FP;
const O_SLAM = OVERLORD.slamR * FP, O_NEAR2 = sq(OVERLORD.slamNear), O_LAND = OVERLORD.landR * FP, O_SP = Math.floor(OVERLORD.speed * FP / TICK_HZ), O_SP2 = Math.floor(OVERLORD.speed2 * FP / TICK_HZ);
const TOUCH_R = Int32Array.from(KROW.map(k => (k.r + TROOPER.r) * FP));
const SEP = ALIEN.sep, NXS = new Int32Array(NA), NYS = new Int32Array(NA);   // (a tick's scratch: who pushes whom apart — never read across ticks)
const MI = new Int32Array(NA), MX = new Int32Array(NA), MY = new Int32Array(NA), MR = new Int32Array(NA);   // (… and the walkers of this tick, side by side: the pair loop reads nothing else)
const GUN_SHOT = Uint8Array.from(GUNS.map(g => g.shot));
let GX = 0, GY = 0;   // (goal()'s answer)

/**
 * the whole world, made ONCE (typed arrays — a tick never allocates). Read it, never write it from outside the engine.
 * EVERY ARRAY IS A VIEW ON ONE BLOCK (`mem`): a snapshot (lockstep.js#copyState — a rollback makes one a tick) is ONE copy, the hash ONE walk.
 */
function layout(I) {
  const T = MAX_TROOPERS;
  return {
    tick: 0, over: 0, cause: 0, n: 0, rng: 0, lab: 0,
    // the run: the wave, the phase + its countdown, what is still to beam down (walkers · swarmers · brutes · the overlord · a CAST's pack),
    // the gap between arrivals, the pack that is coming down + its beam, the troopers that count this wave
    wave: 0, ph: 0, cd: 0, lw: 0, ls: 0, lb: 0, lo: 0, cast: 0, gap: 0, pack: 0, pbeam: 0, act: 0,
    alive: 0, kills: 0, serial: 0, acur: 0, scur: 0,
    // the events: the gate (1 = the walkway still shut) + when it opened · THE CRASH's countdown, the wreck (the tick it landed, 0 = not yet) ·
    // THE BLACKOUT · LIGHTS ON (the tick the overlord fell, 0 = not yet) · the overlord's slot + 1 (0 = none) + its full health · how hard a hit is (%)
    gate: 1, walk: 0, crash: 0, wreck: 0, dark: 0, won: 0, boss: 0, bmax: 0, dmg: 100,
    // the troopers
    tx: I(T), ty: I(T), thp: I(T), tst: I(T), taw: I(T), tbl: I(T), trv: I(T), tin: I(T), tsw: I(T), tdir: I(T),
    tls: I(T), tlq: I(T), tpd: I(T), tat: I(T), tacc: I(T), tft: I(T), tex: I(T), tey: I(T),
    tgun: I(T), tmhp: I(T), tdmg: I(T), trat: I(T), tprc: I(T), trng: I(T), tcrt: I(T), tcdm: I(T), tspd: I(T), trgn: I(T),
    tcn: I(T * NC), tdl: I(T * PN), tpk: I(T), tvt: I(T),
    tkl: I(T), trvs: I(T), tlu: I(T), tht: I(T), tdt: I(T), tct: I(T),
    // the aliens (a pool)
    aon: I(NA), akd: I(NA), ast: I(NA), atm: I(NA), ax: I(NA), ay: I(NA), ahp: I(NA), amx: I(NA), asr: I(NA), acd: I(NA), asp: I(NA),
    avx: I(NA), avy: I(NA), atg: I(NA), apx: I(NA), apy: I(NA), abl: I(NA), adt: I(NA), add: I(NA),
    // the shots (a pool): the railgun's slugs — the damage each carries, the aliens it may still go through, the last one it hit
    son: I(NS), sx: I(NS), sy: I(NS), svx: I(NS), svy: I(NS), stl: I(NS), sow: I(NS), sdm: I(NS), spr: I(NS), slh: I(NS), scr: I(NS),
  };
}
let MEM_LEN = 0;
layout(n => { MEM_LEN += n; return null; });
export function createState() {
  const mem = new Int32Array(MEM_LEN);
  let at = 0;
  const S = layout(n => { const v = mem.subarray(at, at + n); at += n; return v; });
  S.mem = mem;
  return S;
}
// (the state's numbers, read ONCE from a made state: the reset + the hash walk them and the one block — a new field is never forgotten)
const PROTO = createState(), NUMS = Object.keys(PROTO).filter(k => typeof PROTO[k] === 'number');

/** a trooper's stats = its gun's row + every card it holds (called when a gun / a card is taken — never in a fight's tick) */
function restat(S, i) {
  const g = GUNS[S.tgun[i] >= 0 ? S.tgun[i] : 0], o = i * NC;
  let fire = 100, dmg = 100, pierce = g.pierce, range = 100, crit = TROOPER.crit, cdm = TROOPER.critDmg, speed = 100, hp = TROOPER.hp, regen = 0;
  for (let c = 0; c < NC; c++) {
    const k = S.tcn[o + c];
    if (!k) continue;
    const C = CARDS[c];
    fire += C.fire * k; dmg += C.dmg * k; pierce += C.pierce * k; range += C.range * k; crit += C.crit * k; cdm += C.critDmg * k; speed += C.speed * k; hp += C.hp * k; regen += C.regen * k;
  }
  S.trat[i] = Math.floor(g.rate * fire / 100); S.tdmg[i] = Math.floor(g.dmg * dmg / 100); S.tprc[i] = pierce; S.trng[i] = Math.floor(g.range * range / 100);
  S.tcrt[i] = crit > 100 ? 100 : crit; S.tcdm[i] = cdm; S.tspd[i] = Math.floor(TROOPER.speed * speed / 100 * FP / TICK_HZ); S.tmhp[i] = hp; S.trgn[i] = regen;
}

/**
 * a run begins: `seed` (a uint32 — the match's), `n` troopers (1 … 4), `lab` = THE LAB's switches (labOf(wave, god) — 0 in every real
 * run: a jump to a wave hands each trooper that many cards less one, dealt in turn, so the wave can be played)
 */
export function resetState(S, seed, n, lab = 0) {
  for (let k = 0; k < NUMS.length; k++) S[NUMS[k]] = 0;
  S.mem.fill(0);
  S.n = Math.max(1, Math.min(MAX_TROOPERS, n | 0)); S.rng = seedRng(seed); S.lab = lab | 0;
  S.ph = PH_OPEN; S.cd = WAVE.first; S.gate = 1; S.dmg = 100;
  const jump = S.lab & 255;
  if (jump > 1) S.wave = jump - 1;
  for (let i = 0; i < MAX_TROOPERS; i++) {
    const on = i < S.n;
    S.tx[i] = STARTS[i][0] * FP; S.ty[i] = STARTS[i][1] * FP; S.tst[i] = on ? UP : OUT; S.tsw[i] = S.n === 1 ? TROOPER.secondWind : 0; S.tdir[i] = 12;
    S.tls[i] = -1; S.tat[i] = -1; S.tgun[i] = -1; S.tpk[i] = -1; S.tft[i] = -1000; S.tht[i] = -1000;
    for (let k = 0; k < PN; k++) S.tdl[i * PN + k] = -1;
    if (on) for (let k = 1; k < jump; k++) S.tcn[i * NC + (k + i) % NC]++;
    restat(S, i);
    S.thp[i] = on ? S.tmhp[i] : 0;
  }
  return S;
}

/** the whole-number square root (exact whatever Math.sqrt rounds to: corrected with integer checks) */
function isqrt(n) {
  let r = Math.floor(Math.sqrt(n));
  while (r * r > n) r--;
  while ((r + 1) * (r + 1) <= n) r++;
  return r;
}
/** the one of 16 directions that points most at (dx, dy) — a tie → the lower one */
function dirTo(dx, dy) {
  let d = 0, top = dx * DXI[0] + dy * DYI[0];
  for (let k = 1; k < DIRS; k++) { const v = dx * DXI[k] + dy * DYI[k]; if (v > top) { top = v; d = k; } }
  return d;
}

/** a body moves (one axis, then the other): the arena's edge stops it, a box that is there stops that axis only — it SLIDES */
function moveBody(xs, ys, i, dx, dy, r) {
  let x = xs[i], y = ys[i];
  if (dx !== 0) {
    let nx = x + dx;
    if (nx < r) nx = r; else if (nx > AW - r) nx = AW - r;
    for (let b = 0, q = 0; b < NB; b++, q += 4) if ((ON >> b) & 1 && nx + r > BX[q] && nx - r < BX[q + 2] && y + r > BX[q + 1] && y - r < BX[q + 3]) nx = dx > 0 ? BX[q] - r : BX[q + 2] + r;
    x = nx;
  }
  if (dy !== 0) {
    let ny = y + dy;
    if (ny < r) ny = r; else if (ny > AH - r) ny = AH - r;
    for (let b = 0, q = 0; b < NB; b++, q += 4) if ((ON >> b) & 1 && x + r > BX[q] && x - r < BX[q + 2] && ny + r > BX[q + 1] && ny - r < BX[q + 3]) ny = dy > 0 ? BX[q + 1] - r : BX[q + 3] + r;
    y = ny;
  }
  xs[i] = x; ys[i] = y;
}
/** a trooper WALKS one tick in direction m (0 … 15) at `spd` — the one piece of code that moves a trooper (the tick's, and moveTrooper's below) */
function walk(xs, ys, i, m, spd) {
  moveBody(xs, ys, i, Math.trunc(spd * DXI[m] / 1024), Math.trunc(spd * DYI[m] / 1024), TR);
}
/**
 * A TROOPER's MOVE ALONE, from an input byte (P2 — THE INSTANT OWN TROOPER, feel.js): the VIEW re-applies a player's own pending inputs
 * on a scratch copy with THE SAME code a tick runs — no rule is forked. `xs` / `ys` = any Int32Array pair (never the world's own);
 * `S` + `seat` = the world it walks in (which boxes are there, that trooper's speed — a crawl when it is downed).
 */
export function moveTrooper(xs, ys, i, b, S, seat) {
  const m = b >= 255 ? STOP : Math.floor(b / 15);
  if (m >= DIRS || S.tst[seat] === OUT) return;
  ON = maskOf(S);
  walk(xs, ys, i, m, S.tst[seat] === UP ? S.tspd[seat] : CRAWL);
}
/** a point inside solid cover (the crates, the vents, the wreck) — what stops a slug */
function inCover(x, y) {
  for (let b = 0, q = 0; b < NSB; b++, q += 4) if ((ON >> b) & 1 && x > BX[q] && x < BX[q + 2] && y > BX[q + 1] && y < BX[q + 3]) return true;
  return false;
}
/** A CLEAR LINE OF SIGHT: no solid cover touches the segment (whole numbers: the box's four corners against the line) */
function los(x0, y0, x1, y1) {
  const lx = x0 < x1 ? x0 : x1, hx = x0 < x1 ? x1 : x0, ly = y0 < y1 ? y0 : y1, hy = y0 < y1 ? y1 : y0, dx = x1 - x0, dy = y1 - y0;
  for (let b = 0, q = 0; b < NSB; b++, q += 4) {
    if (!((ON >> b) & 1) || hx < BX[q] || lx > BX[q + 2] || hy < BX[q + 1] || ly > BX[q + 3]) continue;
    const a0 = dx * (BX[q + 1] - y0), a1 = dx * (BX[q + 3] - y0), b0 = dy * (BX[q] - x0), b1 = dy * (BX[q + 2] - x0);
    const c1 = a0 - b0, c2 = a0 - b1, c3 = a1 - b0, c4 = a1 - b1;
    if ((c1 > 0 && c2 > 0 && c3 > 0 && c4 > 0) || (c1 < 0 && c2 < 0 && c3 < 0 && c4 < 0)) continue;
    return false;
  }
  return true;
}
/** the same answer for anyone who only reads the state (the bot, the lab's tap): can (x0, y0) see (x1, y1) in this world? */
export function canSee(S, x0, y0, x1, y1) { ON = maskOf(S); return los(x0, y0, x1, y1); }
/** … and: would a body of radius r at (x, y) be in a box that is there, or off the roof? (a bot's eyes — a read, never a rule) */
export function solidAt(S, x, y, r) {
  if (x < r || x > AW - r || y < r || y > AH - r) return true;
  const on = maskOf(S);
  for (let b = 0, q = 0; b < NB; b++, q += 4) if ((on >> b) & 1 && x + r > BX[q] && x - r < BX[q + 2] && y + r > BX[q + 1] && y - r < BX[q + 3]) return true;
  return false;
}

/** a trooper is hurt: at 0 → DOWNED (solo: the one SECOND WIND first). Away, just revived, already down, the lab's GOD: nothing. */
function hurt(S, i, dmg) {
  if (S.tst[i] !== UP || S.taw[i] || S.tin[i] > 0 || (S.lab & LAB_GOD)) return;
  if (S.dmg !== 100) dmg = Math.floor(dmg * S.dmg / 100);   // (OVERTIME: every hit a little harder a wave)
  S.thp[i] -= dmg; S.tht[i] = S.tick; S.tdt[i] += dmg;
  if (S.thp[i] > 0) return;
  if (S.tsw[i] > 0) { S.tsw[i]--; S.thp[i] = S.tmhp[i] >> 1; S.tin[i] = TROOPER.inv; return; }
  S.thp[i] = 0; S.tst[i] = DOWNED; S.tbl[i] = 0; S.trv[i] = 0; S.tls[i] = -1; S.tpd[i] = 0; S.tat[i] = -1;
}
/** an attack lands: every trooper within r of (x, y) */
function area(S, x, y, r, dmg) {
  const r2 = r * r;
  for (let i = 0; i < S.n; i++) { const dx = S.tx[i] - x, dy = S.ty[i] - y; if (dx * dx + dy * dy <= r2) hurt(S, i, dmg); }
}
/** an alien is hit by trooper `by`: at 0 it is gone (the overlord's fall = LIGHTS ON, once) */
function hitAlien(S, a, dmg, by) {
  if ((S.ahp[a] -= dmg) > 0) return;
  S.aon[a] = 0; S.alive--; S.kills++; S.tkl[by]++;
  if (S.boss === a + 1) S.boss = 0;
}
/** the nearest STANDING trooper that is not away → its seat, or −1 */
function nearest(S, x, y) {
  let t = -1, best = 0;
  for (let i = 0; i < S.n; i++) {
    if (S.tst[i] !== UP || S.taw[i]) continue;
    const dx = S.tx[i] - x, dy = S.ty[i] - y, d2 = dx * dx + dy * dy;
    if (t < 0 || d2 < best) { best = d2; t = i; }
  }
  return t;
}
/** where alien a heads to reach trooper t → GX, GY: straight at it on the same roof — else THE WALKWAY's near mouth, then through */
function goal(S, a, t) {
  const x = S.ax[a], y = S.ay[a], px = S.tx[t], py = S.ty[t], za = y < GY0 ? 0 : y > GY1 ? 1 : 2, zt = py < GY0 ? 0 : py > GY1 ? 1 : 2;
  if (za === zt || S.gate) { GX = px; GY = py; return; }
  if (za === 2) { GX = WX; GY = zt === 0 ? GY0 - MOUTH : GY1 + MOUTH; return; }
  const r = KR[S.akd[a]];
  if (x - r > GX0 && x + r < GX1) { GX = x; GY = za === 0 ? GY1 + MOUTH : GY0 - MOUTH; } else { GX = WX; GY = za === 0 ? GY0 - MOUTH : GY1 + MOUTH; }
}
/**
 * alien a takes a step toward (gx, gy). Held up for a few ticks (a crate, a vent, a railing in its way) → it SIDE-STEPS along the thing
 * in its way, on the side its goal is, until the way is free again; that side shut too (or long enough on it) → the other side.
 * Nothing gets stuck behind cover.
 */
function steer(S, a, gx, gy) {
  const sp = S.asp[a], r = KR[S.akd[a]], ox = S.ax[a], oy = S.ay[a], d = dirTo(gx - ox, gy - oy);
  let vx = Math.trunc(sp * DXI[d] / 1024), vy = Math.trunc(sp * DYI[d] / 1024);
  moveBody(S.ax, S.ay, a, vx + NXS[a], vy + NYS[a], r);   // (its own step + the push of whoever stands on it — one move)
  let mx = S.ax[a] - ox, my = S.ay[a] - oy;
  if (mx < 0) mx = -mx; if (my < 0) my = -my;
  const ax0 = vx < 0 ? -vx : vx, ay0 = vy < 0 ? -vy : vy;
  // (FREE = the step got somewhere; on a side-step: it gets on along the axis that was shut — sliding back along the same face is not "free")
  if (S.adt[a] > 0 ? ((S.add[a] & 4) ? ax0 === 0 || mx * 2 >= ax0 : ay0 === 0 || my * 2 >= ay0) : (mx + my) * 2 >= sp) { S.abl[a] = 0; S.adt[a] = 0; }
  else {
    if (S.adt[a] === 0 && ++S.abl[a] >= ALIEN.stuck) {
      // (which way round: along the face that stopped it, toward the goal — dead on, the slot's own side)
      const alongX = mx !== 0 || (my === 0 && ay0 >= ax0), w = alongX ? gx - ox : gy - oy;
      S.abl[a] = 0; S.adt[a] = ALIEN.detour; S.add[a] = (alongX ? 0 : 4) + ((w > 0 || (w === 0 && (a & 1))) ? 0 : 8);
    }
    if (S.adt[a] > 0) {
      S.ax[a] = ox; S.ay[a] = oy;   // (the blocked step is not taken: the side-step is)
      const e = S.add[a];
      vx = Math.trunc(sp * DXI[e] / 1024); vy = Math.trunc(sp * DYI[e] / 1024);
      moveBody(S.ax, S.ay, a, vx + NXS[a], vy + NYS[a], r);
      mx = S.ax[a] - ox; my = S.ay[a] - oy;
      if (mx < 0) mx = -mx; if (my < 0) my = -my;
      if ((mx + my) * 2 < sp || --S.adt[a] === 0) { S.add[a] = (e + 8) & 15; S.adt[a] = ALIEN.detour; }
    }
  }
  S.avx[a] = vx; S.avy[a] = vy;
}
/** one alien beams down at a beam point (the pool full → −1; the caller waits) */
function spawn(S, kd, beam) {
  let a = -1;
  for (let k = 0; k < NA; k++) { const c = (S.acur + k) % NA; if (!S.aon[c]) { a = c; break; } }
  if (a < 0) return -1;
  S.acur = (a + 1) % NA;
  const r = S.rng = nextRng(S.rng), J = ALIEN.jitter, w = S.wave - 1, K = KROW[kd], over = kd === K_OVERLORD;
  const jx = over ? 0 : (r % (2 * J + 1)) - J, jy = over ? 0 : ((r >>> 8) % (2 * J + 1)) - J;
  const ot = S.wave > EVENTS.boss ? S.wave - EVENTS.boss : 0;
  let hp = Math.floor(K.hp * (100 + ALIEN.hpPer * w + ALIEN.hpOver * ot) / 100), sp = over ? OVERLORD.speed : K.speed + K.speedPer * w;
  if (!over && sp > K.speedMax) sp = K.speedMax;
  if (over) { hp = Math.floor(K.hp * BOSS_SCALE[S.act - 1] / 100 * (100 + OVERLORD.hpPer * Math.floor((S.wave - EVENTS.boss) / OVERTIME.boss)) / 100); S.boss = a + 1; S.bmax = hp; }
  S.aon[a] = 1; S.akd[a] = kd; S.ast[a] = A_DROP; S.atm[a] = over ? OVERLORD.land : ALIEN.drop; S.ax[a] = (BEAMS[beam][0] + jx) * FP; S.ay[a] = (BEAMS[beam][1] + jy) * FP;
  S.ahp[a] = hp; S.amx[a] = hp; S.asr[a] = ++S.serial; S.acd[a] = over ? OVERLORD.first : 0; S.asp[a] = Math.floor(sp * FP / TICK_HZ);
  S.avx[a] = 0; S.avy[a] = 0; S.atg[a] = -1; S.apx[a] = 0; S.apy[a] = 0; S.abl[a] = 0; S.adt[a] = 0; S.add[a] = 0;
  S.alive++;
  return a;
}
/** THE CRASH lands: the wreck is solid from now; anything under it is thrown clear (a trooper is hurt — the corner glowed 3 s) */
function crashLand(S) {
  S.wreck = S.tick + 1;
  const q = WRECK_I * 4, x0 = BX[q], y1 = BX[q + 3];
  for (let i = 0; i < S.n; i++) {
    if (S.tx[i] + TR <= x0 || S.ty[i] - TR >= y1) continue;
    hurt(S, i, CRASH.dmg);
    if (S.tx[i] + TR - x0 <= y1 - (S.ty[i] - TR)) S.tx[i] = x0 - TR; else S.ty[i] = y1 + TR;
  }
  for (let a = 0; a < NA; a++) {
    if (!S.aon[a]) continue;
    const r = KR[S.akd[a]];
    if (S.ax[a] + r <= x0 || S.ay[a] - r >= y1) continue;
    if (S.ax[a] + r - x0 <= y1 - (S.ay[a] - r)) S.ax[a] = x0 - r; else S.ay[a] = y1 + r;
  }
}
const scaled = (c, act) => (c > 0 ? Math.max(1, Math.floor(c * SCALE[act - 1] / 100)) : 0);
/** a boss wave? (10, then every 5th of OVERTIME) · a dark one? (8, then every 4th of OVERTIME) */
export const bossWave = w => w >= EVENTS.boss && (w - EVENTS.boss) % OVERTIME.boss === 0;
export const darkWave = w => w === EVENTS.blackout || (w > EVENTS.boss && w % OVERTIME.dark === 0);
/** the next wave begins: who counts, the events, what beams down */
function beginWave(S) {
  const w = ++S.wave;
  let act = 0;
  for (let i = 0; i < S.n; i++) if (S.tst[i] !== OUT && !S.taw[i]) act++;
  S.act = act < 1 ? 1 : act;
  if (w >= EVENTS.walkway && S.gate) { S.gate = 0; S.walk = S.tick + 1; }
  if (!S.wreck && !S.crash) { if (w === EVENTS.crash) S.crash = CRASH.warn; else if (w > EVENTS.crash) crashLand(S); }
  S.dark = darkWave(w) ? 1 : 0;
  if (w <= WAVES.length) { const R = WAVES[w - 1]; S.lw = scaled(R[0], S.act); S.ls = scaled(R[1], S.act); S.lb = scaled(R[2], S.act); S.gap = R[3]; }
  else {
    const k = w - WAVES.length, O = OVERTIME, b = O.brutes + Math.floor(k / O.brutesEvery), g = O.gap - O.gapPer * k;
    S.lw = scaled(O.walkers + O.walkersPer * k, S.act); S.ls = scaled(O.swarmers + O.swarmersPer * k, S.act); S.lb = scaled(b > O.brutesMax ? O.brutesMax : b, S.act); S.gap = g < O.gapMin ? O.gapMin : g;
  }
  S.gap = Math.max(2, Math.floor(S.gap * 100 / SCALE[S.act - 1]));   // (more troopers = more aliens, arriving that much faster: a wave lasts as long)
  S.dmg = w > EVENTS.boss ? 100 + ALIEN.dmgOver * (w - EVENTS.boss) : 100;
  S.lo = bossWave(w) ? 1 : 0; S.cast = 0; S.pack = 0; S.cd = 0; S.ph = PH_WAVE;
}
/** every alien is cleared: LIGHTS ON after the overlord, the heal, the deal (3 different cards a trooper, from the seed) → THE PICK */
function waveCleared(S) {
  if (bossWave(S.wave) && !S.won) S.won = S.tick + 1;
  S.dark = 0;
  for (let i = 0; i < S.n; i++) {
    S.tpk[i] = -1; S.tvt[i] = 0;
    if (S.tst[i] === OUT) continue;
    if (S.tst[i] === UP) { S.thp[i] += WAVE.heal; if (S.thp[i] > S.tmhp[i]) S.thp[i] = S.tmhp[i]; }
    const r = S.rng = nextRng(S.rng), c0 = r % NC, c1 = (c0 + 1 + (r >>> 8) % (NC - 1)) % NC;
    let c2 = (r >>> 16) % (NC - 2);
    for (let c = 0; c < NC; c++) { if (c === c0 || c === c1) continue; if (c2-- === 0) { c2 = c; break; } }
    S.tdl[i * PN] = c0; S.tdl[i * PN + 1] = c1; S.tdl[i * PN + 2] = c2;
  }
  S.ph = PH_PICK; S.cd = PICK.ticks;
}

/**
 * ONE TICK, written INTO the state (zero garbage). `inp` = one byte a seat (a Uint8Array of ≥ S.n — a seat with nothing to say sends
 * STOP_BYTE; a seat the lockstep has set aside = AWAY_BYTE). A run that is over does not move.
 */
export function stepInto(S, inp) {
  if (S.over) return S;
  ON = maskOf(S);
  const n = S.n, tx = S.tx, ty = S.ty, tst = S.tst, taw = S.taw, aon = S.aon, ax = S.ax, ay = S.ay, ast = S.ast, ph = S.ph;

  // 1 — THE TROOPERS: the byte → away · the half (by the phase) · the move (a crawl when downed)
  for (let i = 0; i < n; i++) {
    if (S.tin[i] > 0) S.tin[i]--;
    if (S.tct[i] > 0) S.tct[i]--;
    const b = inp[i];
    if (b === AWAY_BYTE) { taw[i] = 1; S.tpd[i] = 0; continue; }
    taw[i] = 0;
    const st = tst[i];
    if (st === OUT) continue;
    const m = Math.floor(b / 15), half = b % 15;
    if (ph === PH_OPEN) { if (half === 1 || half === 2) S.tgun[i] = half - 1; S.tpd[i] = 0; }
    else if (ph === PH_PICK) {
      if (half >= 1 && half <= PN) { if (S.tpk[i] < 0) S.tpk[i] = S.tdl[i * PN + half - 1]; }
      else if (half === VOTE_ON) S.tvt[i] = 1; else if (half === VOTE_OFF) S.tvt[i] = 0;
      S.tpd[i] = 0;
    } else if (st === UP && half) {
      if (S.tpd[i]) {
        const id = (S.tpd[i] - 1) * LOCK_BASE + (half - 1);
        S.tpd[i] = 0;
        if (id === LOCK_RELEASE) S.tls[i] = -1;
        else if (id < NA && aon[id]) { S.tls[i] = id; S.tlq[i] = S.asr[id]; }
      } else S.tpd[i] = half;
    } else S.tpd[i] = 0;
    if (m < DIRS) { S.tdir[i] = m; walk(tx, ty, i, m, st === UP ? S.tspd[i] : CRAWL); }
  }

  // 2 — DOWNED: a standing teammate within reach counts the revive up (the bleed-out waits meanwhile; stepping away starts it over) · the regen
  const second = S.tick % TICK_HZ === 0;
  for (let i = 0; i < n; i++) {
    if (tst[i] === UP) { if (second && S.trgn[i] > 0 && S.thp[i] < S.tmhp[i]) { S.thp[i] += S.trgn[i]; if (S.thp[i] > S.tmhp[i]) S.thp[i] = S.tmhp[i]; } continue; }
    if (tst[i] !== DOWNED) continue;
    let by = -1;
    for (let j = 0; j < n && by < 0; j++) {
      if (j === i || tst[j] !== UP || taw[j]) continue;
      const dx = tx[j] - tx[i], dy = ty[j] - ty[i];
      if (dx * dx + dy * dy <= REV2) by = j;
    }
    if (by >= 0) {
      if (++S.trv[i] >= TROOPER.revive) { tst[i] = UP; S.thp[i] = S.tmhp[i] >> 1; S.tin[i] = TROOPER.inv; S.trv[i] = 0; S.tbl[i] = 0; S.tacc[i] = 0; S.trvs[by]++; }
    } else { S.trv[i] = 0; if (++S.tbl[i] >= TROOPER.bleed) tst[i] = OUT; }
  }

  // 3 — AIM + FIRE: the lock-on while its alien lives, is in range and in sight — else the nearest alien in range and in sight
  for (let i = 0; i < n; i++) {
    S.tat[i] = -1;
    if (tst[i] !== UP || taw[i] || S.alive === 0) continue;
    if (S.tacc[i] < 1000) S.tacc[i] += S.trat[i];   // (ready stays ready: nothing is banked)
    const x = tx[i], y = ty[i], R = S.trng[i] * FP, R2 = R * R, l = S.tls[i];
    let t = -1;
    if (l >= 0) {
      if (aon[l] && S.asr[l] === S.tlq[i]) {
        const dx = ax[l] - x, dy = ay[l] - y;
        if (dx * dx + dy * dy > R2) S.tls[i] = -1; else if (ast[l] !== A_DROP && los(x, y, ax[l], ay[l])) t = l;
      } else S.tls[i] = -1;
    }
    if (t < 0) {
      let best = R2 + 1;
      for (let a = 0; a < NA; a++) {
        if (!aon[a] || ast[a] === A_DROP) continue;
        const dx = ax[a] - x, dy = ay[a] - y, d2 = dx * dx + dy * dy;
        if (d2 < best && los(x, y, ax[a], ay[a])) { best = d2; t = a; }
      }
    }
    S.tat[i] = t;
    if (t < 0 || S.tacc[i] < 1000) continue;
    S.tacc[i] -= 1000; S.tft[i] = S.tick;
    const r = S.rng = nextRng(S.rng), crit = r % 100 < S.tcrt[i], dmg = crit ? Math.floor(S.tdmg[i] * S.tcdm[i] / 100) : S.tdmg[i];
    const dx = ax[t] - x, dy = ay[t] - y, d = isqrt(dx * dx + dy * dy) || 1;
    if (GUN_SHOT[S.tgun[i]]) {
      // THE RAILGUN: a slug (the pool full → the shot is lost)
      let s = -1;
      for (let k = 0; k < NS; k++) { const c = (S.scur + k) % NS; if (!S.son[c]) { s = c; break; } }
      if (s < 0) continue;
      S.scur = (s + 1) % NS;
      S.son[s] = 1; S.sx[s] = x; S.sy[s] = y; S.svx[s] = Math.trunc(dx * SSUB / d); S.svy[s] = Math.trunc(dy * SSUB / d); S.stl[s] = Math.ceil(R / SSPD); S.sow[s] = i;
      S.sdm[s] = dmg; S.spr[s] = S.tprc[i]; S.slh[s] = 0; S.scr[s] = crit ? 1 : 0;
    } else {
      // THE LASER: a beam along the aim, out to the range — the closest alien on it (then one more a pierce), never through cover
      const ux = Math.trunc(dx * 1024 / d), uy = Math.trunc(dy * 1024 / d), far = R * 1024;
      let from = -1, hits = S.tprc[i] + 1;
      S.tex[i] = ax[t]; S.tey[i] = ay[t];
      while (hits-- > 0) {
        let h = -1, hp = far + 1;
        for (let a = 0; a < NA; a++) {
          if (!aon[a] || ast[a] === A_DROP) continue;
          const vx = ax[a] - x, vy = ay[a] - y, p = vx * ux + vy * uy;
          if (p <= from || p >= hp) continue;
          let c = vx * uy - vy * ux;
          if (c < 0) c = -c;
          if (c <= (KR[S.akd[a]] + LW) * 1024) { hp = p; h = a; }
        }
        if (h < 0 || !los(x, y, ax[h], ay[h])) break;
        S.tex[i] = ax[h]; S.tey[i] = ay[h];
        hitAlien(S, h, dmg, i);
        from = hp;
      }
    }
  }

  // 4 — THE SLUGS: fly (in sub-steps), die at the edge / in cover / of age, hit an alien once and go on through while they may
  for (let s = 0; s < NS; s++) {
    if (!S.son[s]) continue;
    let x = S.sx[s], y = S.sy[s], dead = false;
    for (let u = 0; u < SHOT.sub && !dead; u++) {
      x += S.svx[s]; y += S.svy[s];
      if (x < 0 || x > AW || y < 0 || y > AH || inCover(x, y)) { dead = true; break; }
      for (let a = 0; a < NA; a++) {
        if (!aon[a] || ast[a] === A_DROP || S.asr[a] === S.slh[s]) continue;
        const R = KHIT[S.akd[a]], dx = ax[a] - x;
        if (dx > R || dx < -R) continue;
        const dy = ay[a] - y;
        if (dx * dx + dy * dy > R * R) continue;
        S.slh[s] = S.asr[a];
        hitAlien(S, a, S.sdm[s], S.sow[s]);
        if (S.spr[s]-- <= 0) dead = true;
        break;
      }
    }
    S.sx[s] = x; S.sy[s] = y;
    if (dead || --S.stl[s] <= 0) S.son[s] = 0;
  }

  // 5 — THE ALIENS. First who pushes whom apart (two bodies on one spot), then each one's turn by its kind.
  let mv = 0;
  for (let a = 0; a < NA; a++) {
    NXS[a] = 0; NYS[a] = 0;
    if (aon[a] && ast[a] === A_MOVE && S.akd[a] !== K_OVERLORD) { MI[mv] = a; MX[mv] = ax[a]; MY[mv] = ay[a]; MR[mv] = KR[S.akd[a]]; mv++; }
  }
  for (let i = 0; i < mv; i++) {
    const xa = MX[i], ya = MY[i], ra = MR[i], a = MI[i];
    for (let j = i + 1; j < mv; j++) {
      const R = ra + MR[j], dx = MX[j] - xa;
      if (dx >= R || dx <= -R) continue;
      const dy = MY[j] - ya;
      if (dy >= R || dy <= -R) continue;
      const adx = dx < 0 ? -dx : dx, ady = dy < 0 ? -dy : dy, b = MI[j];
      if (adx >= ady) { const s = dx >= 0 ? SEP : -SEP; NXS[a] -= s; NXS[b] += s; } else { const s = dy >= 0 ? SEP : -SEP; NYS[a] -= s; NYS[b] += s; }
    }
  }
  for (let a = 0; a < NA; a++) {
    if (!aon[a]) continue;
    const kd = S.akd[a], st = ast[a];
    if (NXS[a] > SEP) NXS[a] = SEP; else if (NXS[a] < -SEP) NXS[a] = -SEP;
    if (NYS[a] > SEP) NYS[a] = SEP; else if (NYS[a] < -SEP) NYS[a] = -SEP;
    if (st === A_DROP) {
      // (the beam's drop — THE OVERLORD's landing shakes the pad: its ring glowed the whole way down)
      if (--S.atm[a] <= 0) { ast[a] = A_MOVE; if (kd === K_OVERLORD) area(S, ax[a], ay[a], O_LAND, OVERLORD.landDmg); }
      continue;
    }
    // (WALKING INTO an alien hurts — at most twice a second a trooper; the overlord hovers: you can run under it)
    if (kd !== K_OVERLORD && ALIEN.touch > 0) {
      const R = TOUCH_R[kd];
      for (let i = 0; i < n; i++) {
        if (S.tct[i] > 0 || tst[i] !== UP || taw[i] || S.tin[i] > 0) continue;
        const dx = tx[i] - ax[a];
        if (dx >= R || dx <= -R) continue;
        const dy = ty[i] - ay[a];
        if (dx * dx + dy * dy < R * R) { hurt(S, i, ALIEN.touch); S.tct[i] = ALIEN.touchCd; }
      }
    }
    if (st === A_REC) { if (--S.atm[a] <= 0) { ast[a] = A_MOVE; if (kd === K_OVERLORD) S.acd[a] = S.ahp[a] * 2 <= S.amx[a] ? OVERLORD.every2 : OVERLORD.every; } continue; }
    if (st === A_MOVE) {
      // (who it is after: re-picked every few ticks, or at once when that trooper went down / away)
      let t = S.atg[a];
      if ((S.tick + a) % ALIEN.think === 0 || t < 0 || tst[t] !== UP || taw[t]) t = S.atg[a] = nearest(S, ax[a], ay[a]);
      if (t < 0) { S.avx[a] = 0; S.avy[a] = 0; continue; }
      const dx = tx[t] - ax[a], dy = ty[t] - ay[a], d2 = dx * dx + dy * dy;
      if (kd === K_WALKER) {
        if (d2 <= W_REACH2) { ast[a] = A_WIND; S.atm[a] = WALKER.wind; S.avx[a] = 0; S.avy[a] = 0; } else { goal(S, a, t); steer(S, a, GX, GY); }
      } else if (kd === K_SWARMER) {
        if (d2 <= S_LUNGE2) {
          // THE LUNGE: it crouches, aimed where the trooper is NOW — a step aside and it flies past
          const d = isqrt(d2) || 1;
          ast[a] = A_WIND; S.atm[a] = SWARMER.wind; S.apx[a] = Math.trunc(dx * S_DASH / d); S.apy[a] = Math.trunc(dy * S_DASH / d); S.avx[a] = 0; S.avy[a] = 0;
        } else { goal(S, a, t); steer(S, a, GX, GY); }
      } else if (kd === K_BRUTE) {
        if (d2 <= B_STOMP2) { ast[a] = A_WIND2; S.atm[a] = BRUTE.stompWind; S.avx[a] = 0; S.avy[a] = 0; }
        else if (d2 <= B_RANGE2 && los(ax[a], ay[a], tx[t], ty[t])) { ast[a] = A_WIND; S.atm[a] = BRUTE.track + BRUTE.lock; S.apx[a] = tx[t]; S.apy[a] = ty[t]; S.avx[a] = 0; S.avy[a] = 0; }
        else { goal(S, a, t); steer(S, a, GX, GY); }
      } else {
        // THE OVERLORD hovers: it drifts at the nearest trooper over the cover, never off the central roof; then SLAM or CAST
        const d = dirTo(dx, dy), sp = S.ahp[a] * 2 <= S.amx[a] ? O_SP2 : O_SP, r = KR[kd];
        let nx = ax[a] + Math.trunc(sp * DXI[d] / 1024), ny = ay[a] + Math.trunc(sp * DYI[d] / 1024);
        if (nx < r) nx = r; else if (nx > AW - r) nx = AW - r;
        if (ny < r) ny = r; else if (ny > GY0 - r) ny = GY0 - r;
        S.avx[a] = nx - ax[a]; S.avy[a] = ny - ay[a]; ax[a] = nx; ay[a] = ny;
        if (--S.acd[a] <= 0) {
          const pack = S.ahp[a] * 2 <= S.amx[a] ? OVERLORD.pack2 : OVERLORD.pack;
          let slam = S.alive + S.cast + pack > NA - 4;   // (no room for a pack: it slams)
          for (let i = 0; i < n && !slam; i++) { if (tst[i] !== UP || taw[i]) continue; const ex = tx[i] - nx, ey = ty[i] - ny; slam = ex * ex + ey * ey <= O_NEAR2; }
          if (slam) { ast[a] = A_WIND; S.atm[a] = OVERLORD.slamWind; } else { ast[a] = A_WIND2; S.atm[a] = OVERLORD.castT; }
          S.avx[a] = 0; S.avy[a] = 0;
        }
      }
      continue;
    }
    if (kd === K_WALKER) {
      // (A_WIND) THE SWIPE lands around it
      if (--S.atm[a] <= 0) { area(S, ax[a], ay[a], W_HIT, WALKER.dmg); ast[a] = A_REC; S.atm[a] = WALKER.rec; }
    } else if (kd === K_SWARMER) {
      if (st === A_WIND) { if (--S.atm[a] <= 0) { ast[a] = A_DASH; S.atm[a] = SWARMER.dash; } }
      else {
        // (A_DASH) the dash, on the line it was aimed along: the first trooper it touches is hit, once
        moveBody(ax, ay, a, S.apx[a], S.apy[a], KR[kd]);
        let hit = false;
        for (let i = 0; i < n && !hit; i++) {
          if (tst[i] !== UP || taw[i] || S.tin[i] > 0) continue;
          const dx = tx[i] - ax[a], dy = ty[i] - ay[a];
          if (dx * dx + dy * dy <= S_TOUCH2) { hurt(S, i, SWARMER.dmg); hit = true; }
        }
        if (hit || --S.atm[a] <= 0) { ast[a] = A_REC; S.atm[a] = SWARMER.rec; }
      }
    } else if (kd === K_BRUTE) {
      if (st === A_WIND) {
        // THE BRUTE'S WARNING: the aim line follows its trooper, then HOLDS — the blast lands where it held
        const t = S.atg[a];
        if (S.atm[a] > BRUTE.lock && t >= 0 && tst[t] === UP && !taw[t]) { S.apx[a] = tx[t]; S.apy[a] = ty[t]; }
        if (--S.atm[a] <= 0) { area(S, S.apx[a], S.apy[a], B_BLAST, BRUTE.dmg); ast[a] = A_REC; S.atm[a] = BRUTE.rec; }
      } else if (--S.atm[a] <= 0) { area(S, ax[a], ay[a], B_STOMPHIT, BRUTE.stompDmg); ast[a] = A_REC; S.atm[a] = BRUTE.rec; }
    } else if (st === A_WIND) {
      // THE OVERLORD's SLAM: the ring around it
      if (--S.atm[a] <= 0) { area(S, ax[a], ay[a], O_SLAM, OVERLORD.slamDmg); ast[a] = A_REC; S.atm[a] = OVERLORD.rec; }
    } else if (--S.atm[a] <= 0) {
      // … its CAST: a swarmer pack is on its way down the beam
      S.cast += S.ahp[a] * 2 <= S.amx[a] ? OVERLORD.pack2 : OVERLORD.pack; ast[a] = A_REC; S.atm[a] = OVERLORD.rec;
      if (S.pack === 0) S.cd = 0;   // (it comes NOW, not after the wave's own gap)
    }
  }

  // 6 — THE RUN: the wave's arrivals (the order from the seed) · cleared → THE PICK · the breather · the next wave
  if (ph === PH_WAVE) {
    if (S.crash > 0 && --S.crash === 0) crashLand(S);
    if (S.lw + S.ls + S.lb + S.lo + S.cast > 0) {
      if (S.cd > 0) S.cd--;
      else if (S.alive < NA) {
        if (S.lo) { spawn(S, K_OVERLORD, 0); S.lo = 0; S.cd = S.gap; }
        else if (S.pack > 0 && S.ls + S.cast > 0) {
          spawn(S, K_SWARMER, S.pbeam);
          if (S.cast > 0) S.cast--; else S.ls--;
          S.cd = --S.pack > 0 && S.ls + S.cast > 0 ? ALIEN.packGap : S.gap;
        } else {
          const r = S.rng = nextRng(S.rng), beam = (r >>> 4) % (S.wreck ? 3 : S.gate ? 1 : 2);
          if (S.cast > 0) { S.pack = S.cast; S.pbeam = beam; }   // (a CAST's pack comes whole, down one beam)
          else {
            const k = r % (S.lw + S.ls + S.lb);
            if (k < S.lw) { spawn(S, K_WALKER, beam); S.lw--; S.cd = S.gap; }
            else if (k < S.lw + S.ls) { S.pack = S.ls < SWARMER.pack ? S.ls : SWARMER.pack; S.pbeam = beam; }
            else { spawn(S, K_BRUTE, beam); S.lb--; S.cd = S.gap; }
          }
        }
      }
    } else if (S.alive === 0) waveCleared(S);
  } else if (ph === PH_PICK) {
    // (everyone who counts has picked — or the 10 s are up; SOLO has no timer. OVERTIME: every standing trooper voted = CALL IT A NIGHT)
    let all = true, voters = 0, votes = 0;
    for (let i = 0; i < n; i++) {
      if (tst[i] === OUT || taw[i]) continue;
      if (S.tpk[i] < 0) all = false;
      if (tst[i] === UP) { voters++; if (S.tvt[i]) votes++; }
    }
    if (S.won && voters > 0 && votes === voters) { S.over = 1; S.cause = CAUSE_CALL; }
    else if (all || (n > 1 && --S.cd <= 0)) {
      for (let i = 0; i < n; i++) {
        if (tst[i] === OUT) continue;
        const c = S.tpk[i] >= 0 ? S.tpk[i] : S.tdl[i * PN];   // (no pick = the first card)
        S.tpk[i] = c; S.tcn[i * NC + c]++;
        restat(S, i);
        if (tst[i] === UP) { S.thp[i] += CARDS[c].hp; if (S.thp[i] > S.tmhp[i]) S.thp[i] = S.tmhp[i]; }
      }
      S.ph = PH_REST; S.cd = WAVE.breather;
    }
  } else if (ph === PH_REST) { if (--S.cd <= 0) beginWave(S); }
  else if (--S.cd <= 0) {
    // (THE OPENING is over: the starting guns are set — none picked = the railgun)
    for (let i = 0; i < n; i++) { if (S.tgun[i] < 0) S.tgun[i] = 0; restat(S, i); S.thp[i] = S.tmhp[i]; }
    beginWave(S);
  }

  // 7 — THE END: nobody stands (a trooper that is away still stands — it is protected, not down), or THE CEILING
  S.tick++;
  if (!S.over) {
    let up = false;
    for (let i = 0; i < n; i++) if (tst[i] === UP) { up = true; S.tlu[i] = S.tick; }
    if (!up) { S.over = 1; S.cause = CAUSE_DOWN; } else if (S.tick >= CEILING_TICKS) { S.over = 1; S.cause = CAUSE_CAP; }
  }
  return S;
}

/** THE STATE HASH: one cheap integer over EVERYTHING the state holds (the desync alarm compares it every 10 ticks) */
export function hashOf(S) {
  let h = 0x811c9dc5 | 0;
  for (let k = 0; k < NUMS.length; k++) h = Math.imul(h ^ S[NUMS[k]], 16777619);
  const M = S.mem, len = M.length;
  for (let i = 0; i < len; i++) h = Math.imul(h ^ M[i], 16777619);
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12;
  return h >>> 0;
}

/**
 * THE PODIUM's fun awards (no individual ranking) → { kills, revives, last } = a seat each, or −1 (nobody / a tie). MOST KILLS · MOST
 * REVIVES · LAST STANDING (co-op, a run that ended with everyone down: the one who stood longest). It allocates: a run's end only.
 */
export function awardsOf(S) {
  const top = (arr, min) => { let s = -1, v = min, tie = false; for (let i = 0; i < S.n; i++) { if (arr[i] > v) { v = arr[i]; s = i; tie = false; } else if (arr[i] === v && s >= 0) tie = true; } return tie ? -1 : s; };
  return { kills: top(S.tkl, 0), revives: top(S.trvs, 0), last: S.n > 1 && S.cause === CAUSE_DOWN ? top(S.tlu, 0) : -1 };
}
/** the cards a trooper holds → [count a card] (the view's helper — it allocates) */
export const cardsOf = (S, i) => Array.from(S.tcn.subarray(i * NC, i * NC + NC));
export const N_GUNS = NG, N_CARDS = NC;
