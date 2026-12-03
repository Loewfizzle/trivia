// LIGHTS OUT — THE PURE ENGINE (P4, CORE RULES — docs/lightsout.md "THE ENGINE" · "THE RULES"). The ONE set of rules every phone, every bot
// and THE SERVER's replay (api/_lib/lightsout.js) run: a fixed 20 ticks a second, INTEGERS ONLY (fixed point, 256 sub-units a point), no
// Math.random, no Date.now, no frame time, no float trig — a direction is one of 64 (a trooper's thumb — P7) or 16 (an alien's way) from
// an integer table. PURE + CROSS-ENGINE SAFE:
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
//   THE DECK (P5) — every card is a DATA ROW (tuning.js#CARDS): its fields are added to the holder's stats (restat, then THE CAPS). The
//     deal is seeded (3 different cards by weight; the rarer ones likelier as the waves go on). The effects live here: the gun swap
//     (MINIGUN's spin-up + drift, SHOTGUN's fan of pellets), the shield, life steal, burn, ricochet, chain lightning, explosive kills,
//     BERSERK, LAST STAND, the team cards, and THE GADGETS — they fire BY THEMSELVES on a cooldown (grenades + black holes are BLASTS in a
//     pool; a bounce, an arc, a drone's or a turret's shot is a ZAP in a pool: the view draws both, the hash holds both).
//   THE DROP-OUT RULE — a seat the lockstep has set aside (its byte = AWAY_BYTE, which only the lockstep can hand in) stands still,
//     PROTECTED, not downed, not counted for the wave; it plays again the tick its bytes come back.
import { FP, TICK_HZ, ARENA, GAP, BOXES, WRECK, RAILS, GATE, BEAMS, STARTS, MAX_TROOPERS, TROOPER, GUNS, SHOT, LASER, SHOTS_A_TICK, CARDS, CARD_FIELDS, PICK, DEAL, CAPS, FX, GADGETS,
  ALIEN, WALKER, SWARMER, BRUTE, OVERLORD, SCALE, BOSS_SCALE, DMG_SCALE, HP_SCALE, WAVES, OVERTIME, EVENTS, CRASH, WAVE, CEILING_TICKS } from './tuning.js';
import { seedRng, nextRng } from './rng.js';

/** THE 16 DIRECTIONS (× 1024): the integer table — never Math.cos in the rules. 0 = +x, 4 = +y (down the screen), clockwise on screen.
 *  The aliens' way, the bots' thumb and the drones' orbit stay on these (P4's — the horde walks exactly as it did). */
export const DIRS = 16, STOP = 16;
export const DX = Object.freeze([1024, 946, 724, 392, 0, -392, -724, -946, -1024, -946, -724, -392, 0, 392, 724, 946]);
export const DY = Object.freeze([0, 392, 724, 946, 1024, 946, 724, 392, 0, -392, -724, -946, -1024, -946, -724, -392]);
const DXI = Int32Array.from(DX), DYI = Int32Array.from(DY);
/**
 * P7 — A TROOPER's MOVE = one of 64 DIRECTIONS × 3 SPEEDS (FULL-ANALOG, THE FEEL RULE: "your trooper goes exactly where your thumb says").
 * The same kind of table (× 1024, a LITERAL — never Math.cos): MVX[4 k] = DX[k], so one of the old 16 at full speed walks exactly as it did.
 * A move code = dir × 3 + (speed − 1): 0 … 191; MOVES (192) = stop. Speed 1 · 2 · 3 = a third · two thirds · all of the trooper's speed.
 */
export const MDIRS = 64, MAGS = 3, MOVES = MDIRS * MAGS;
export const MVX = Object.freeze([1024, 1019, 1004, 980, 946, 903, 851, 792, 724, 650, 569, 483, 392, 297, 200, 100, 0, -100, -200, -297, -392, -483, -569, -650, -724, -792, -851, -903, -946, -980, -1004, -1019,
  -1024, -1019, -1004, -980, -946, -903, -851, -792, -724, -650, -569, -483, -392, -297, -200, -100, 0, 100, 200, 297, 392, 483, 569, 650, 724, 792, 851, 903, 946, 980, 1004, 1019]);
export const MVY = Object.freeze([0, 100, 200, 297, 392, 483, 569, 650, 724, 792, 851, 903, 946, 980, 1004, 1019, 1024, 1019, 1004, 980, 946, 903, 851, 792, 724, 650, 569, 483, 392, 297, 200, 100,
  0, -100, -200, -297, -392, -483, -569, -650, -724, -792, -851, -903, -946, -980, -1004, -1019, -1024, -1019, -1004, -980, -946, -903, -851, -792, -724, -650, -569, -483, -392, -297, -200, -100]);
const MXI = Int32Array.from(MVX), MYI = Int32Array.from(MVY);

/**
 * THE INPUT = ONE BYTE a player a tick (P7's format — still one byte: the chunk, the database's rules and the download are P1's):
 *   0 … 191        A MOVE: dir × 3 + (speed − 1) — 64 directions × 3 speeds
 *   192            STOP (STOP_BYTE)
 *   193 … 206      a HALF (1 … 14) while THE MOVE OF THE TICK BEFORE GOES ON (a byte can not hold 193 moves × 14 halves: for the one tick
 *                  a half takes, the thumb's last move is kept — the state holds it: `tmv`)
 *   207 … 220      a HALF (1 … 14) + STOP
 *   221            KEEP: the move of the tick before goes on, no half (the lockstep's GUESS for a seat whose last byte carried a half)
 *   255            AWAY_BYTE = THE DROP-OUT RULE: handed in by the LOCKSTEP for a seat it has set aside — never by a player (the lockstep
 *                  turns a chunk's 255 into STOP: nobody can ask to be protected). Any other value = STOP.
 * THE HALF (1 … 14) is read BY THE PHASE the world is in:
 *   IN A WAVE   HALF a lock-on id: a lock-on is TWO TICKS wide (14 × 14 = 196 ids): id = an alien's slot (0 … 194) or LOCK_RELEASE
 *               (195 = back to auto-aim). A half with no second half right behind it is dropped.
 *   THE OPENING 1 = RAILGUN · 2 = LASER (the starting gun — the last one sent before wave 1 counts; none = RAILGUN)
 *   THE PICK    1 … 3 = that card (the first one sent counts) · VOTE_ON / VOTE_OFF = CALL IT A NIGHT (OVERTIME only)
 */
export const LOCK_BASE = 14, LOCK_RELEASE = LOCK_BASE * LOCK_BASE - 1;
export const STOP_BYTE = MOVES, HALF_KEEP = MOVES + 1, HALF_STOP = HALF_KEEP + LOCK_BASE, KEEP_BYTE = HALF_STOP + LOCK_BASE, AWAY_BYTE = 255;
export const VOTE_ON = 4, VOTE_OFF = 5;
/** a move byte: one of the 64 directions at speed 1 … 3 (0 or less = STOP) */
export const packMove = (dir, mag = MAGS) => (mag <= 0 || dir < 0 ? STOP_BYTE : (dir % MDIRS) * MAGS + (mag > MAGS ? MAGS : mag) - 1);
/** a half's byte: the half (1 … 14) + whether the move of the tick before goes on */
export const packHalf = (half, keep = false) => (keep ? HALF_KEEP : HALF_STOP) + half - 1;
/** THE 16-DIRECTION WAY to say it (the bots, the keys, the tests): one of the 16 at full speed, or STOP — with a half the move is "keep going" / stop */
export const packInput = (move, half = 0) => { const go = move >= 0 && move < DIRS; return half ? packHalf(half, go) : go ? move * 4 * MAGS + MAGS - 1 : STOP_BYTE; };
/** a byte's MOVE CODE (0 … 191, MOVES = stop) — `prev` = the move of the tick before (what KEEP means) */
export const moveOf = (b, prev = MOVES) => (b < MOVES ? b : b === KEEP_BYTE || (b >= HALF_KEEP && b < HALF_STOP) ? prev : MOVES);
/** a byte's HALF (0 = none) */
export const halfOf = b => (b >= HALF_KEEP && b < KEEP_BYTE ? (b - HALF_KEEP) % LOCK_BASE + 1 : 0);
/** THE GUESS for a slot that is not in yet (the lockstep's): that seat's last known move goes on — never a new half */
export const goOn = b => (b <= STOP_BYTE ? b : b === KEEP_BYTE || (b >= HALF_KEEP && b < HALF_STOP) ? KEEP_BYTE : STOP_BYTE);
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
const GUN_SHOT = Uint8Array.from(GUNS.map(g => g.shot)), GUN_RATE = Int32Array.from(GUNS.map(g => g.rate)), GUN_SPIN = Int32Array.from(GUNS.map(g => g.spin));
const GUN_SPIN0 = Int32Array.from(GUNS.map(g => g.spin0 * 10)), GUN_SPREAD = Int32Array.from(GUNS.map(g => g.spread)), GUN_FAN = Int32Array.from(GUNS.map(g => g.fan));
let GX = 0, GY = 0;   // (goal()'s answer)
// THE DECK as numbers (made ONCE at load): a card's effect fields side by side (ROW) + its meta — restat + the deal read only these
const NF = CARD_FIELDS.length, ROW = new Int32Array(NC * NF), ACC = new Int32Array(NF), WT = new Int32Array(NC);
for (let c = 0; c < NC; c++) for (let f = 0; f < NF; f++) ROW[c * NF + f] = CARDS[c][CARD_FIELDS[f]] | 0;
const col = k => CARD_FIELDS.indexOf(k);
const F_FIRE = col('fire'), F_DMG = col('dmg'), F_SPEED = col('speed'), F_HP = col('hp'), F_RANGE = col('range'), F_CRIT = col('crit'), F_CDM = col('critDmg'), F_REGEN = col('regen'),
  F_HEAL = col('heal'), F_STEAL = col('steal'), F_SHIELD = col('shield'), F_PIERCE = col('pierce'), F_SLUG = col('slug'), F_SPLIT = col('split'), F_BURN = col('burn'), F_SPIN = col('spin'),
  F_PEL = col('pellets'), F_KNOCK = col('knock'), F_RIC = col('ric'), F_CHAIN = col('chain'), F_BOOM = col('boom'), F_DRIFT = col('drift'), F_BERSERK = col('berserk'),
  F_TREV = col('trev'), F_TFORM = col('tform'), F_TGUARD = col('tguard'), F_TFIELD = col('tfield');
const C_RARE = Int32Array.from(CARDS.map(c => c.rare)), C_MAX = Int32Array.from(CARDS.map(c => c.max)), C_NEED = Int32Array.from(CARDS.map(c => c.need)), C_CO = Int32Array.from(CARDS.map(c => c.co));
const C_GUN = Int32Array.from(CARDS.map(c => c.gun)), C_GAD = Int32Array.from(CARDS.map(c => c.gad)), C_HP = Int32Array.from(CARDS.map(c => c.hp)), C_LAST = Int32Array.from(CARDS.map(c => c.last)), C_SHIELD = Int32Array.from(CARDS.map(c => c.shield));
/** THE GADGETS (index = a card's `gad` − 1) · THE POOLS the view draws: a BLAST (its kind) and a ZAP (a line, 4 ticks) */
export const NGD = GADGETS.length, G_GREN = 0, G_DRONE = 1, G_TURRET = 2, G_SHOCK = 3, G_HOLE = 4;
export const X_GREN = 1, X_HOLE = 2, X_BOOM = 3, X_RING = 4;
const [GG, GD, GT, GS, GH] = GADGETS, NZ = FX.zaps, NX = FX.blasts, ZAP_T = 4, BOOM_T = 8;
let JX = 0, JY = 0, RX = 0, RY = 0;   // (turn()'s answer · ray()'s far end)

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
    alive: 0, kills: 0, serial: 0, acur: 0, scur: 0, xcur: 0, zcur: 0,
    // the events: the gate (1 = the walkway still shut) + when it opened · THE CRASH's countdown, the wreck (the tick it landed, 0 = not yet) ·
    // THE BLACKOUT · LIGHTS ON (the tick the overlord fell, 0 = not yet) · the overlord's slot + 1 (0 = none) + its full health · how hard a hit is (%)
    gate: 1, walk: 0, crash: 0, wreck: 0, dark: 0, won: 0, boss: 0, bmax: 0, dmg: 100,
    // the troopers (P7: tdir = the last of the 64 directions it walked · tmv = its move code this tick, MOVES = it stands — what KEEP reads)
    tx: I(T), ty: I(T), thp: I(T), tst: I(T), taw: I(T), tbl: I(T), trv: I(T), tin: I(T), tsw: I(T), tdir: I(T), tmv: I(T),
    tls: I(T), tlq: I(T), tpd: I(T), tat: I(T), tacc: I(T), tft: I(T), tex: I(T), tey: I(T),
    tgun: I(T), tmhp: I(T), tdmg: I(T), trat: I(T), tprc: I(T), trng: I(T), tcrt: I(T), tcdm: I(T), tspd: I(T), trgn: I(T),
    tcn: I(T * NC), tdl: I(T * PN), tpk: I(T), tvt: I(T),
    tkl: I(T), trvs: I(T), tlu: I(T), tht: I(T), tdt: I(T), tct: I(T),
    // the aliens (a pool)
    aon: I(NA), akd: I(NA), ast: I(NA), atm: I(NA), ax: I(NA), ay: I(NA), ahp: I(NA), amx: I(NA), asr: I(NA), acd: I(NA), asp: I(NA),
    avx: I(NA), avy: I(NA), atg: I(NA), apx: I(NA), apy: I(NA), abl: I(NA), adt: I(NA), add: I(NA),
    // P5 — TWO GROUPS, not more top-level keys (V8 makes an object literal of more than ~126 keys a SLOW dictionary object: P5 found the whole
    // tick twice as slow at 153). THE DECK, a trooper's (S.d): the damage % (the gadgets' power) · the damage a second · the fire + speed %
    // (BERSERK reads them) · the shield (charges, its most, the recharge) · life steal · the heal a wave · the bounces · the chain · explosive
    // kills · + slugs · the split beam % · burn % · the minigun's spin + its climb · pellets · knock · aim drift · BERSERK · LAST STAND (1 =
    // still to come) · the TEAM cards · where the split beam ended (the view's) · THE TURRET (where + on) · the gadgets' levels + cooldowns ·
    // PLASMA BURN, an alien's (ticks left, a pulse's damage, whose)
    d: {
      tpow: I(T), tdps: I(T), tfp: I(T), tsp: I(T), tsh: I(T), tshm: I(T), tshc: I(T), tstl: I(T), thel: I(T), tric: I(T), tchn: I(T), tbom: I(T),
      tslg: I(T), tspl: I(T), tbrn: I(T), tspn: I(T), tspu: I(T), tpel: I(T), tknk: I(T), tdrf: I(T), tber: I(T), tlst: I(T),
      ttrv: I(T), ttfm: I(T), ttgd: I(T), ttfd: I(T), tsx: I(T), tsy: I(T), tux: I(T), tuy: I(T), ton: I(T), tgl: I(T * NGD), tgc: I(T * NGD),
      abn: I(NA), abd: I(NA), abw: I(NA),
    },
    // THE POOLS (S.p): a BLAST (kind · where · ticks left · of how many · radius · damage · whose) — a ZAP (ticks left · from · to · whose)
    p: {
      xk: I(NX), xx: I(NX), xy: I(NX), xt: I(NX), xm: I(NX), xr: I(NX), xd: I(NX), xo: I(NX),
      zt: I(NZ), zx0: I(NZ), zy0: I(NZ), zx1: I(NZ), zy1: I(NZ), zo: I(NZ),
    },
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
/** every typed array a state holds, named (the top level + THE DECK's group `d` + THE POOLS' `p` — not `mem` itself): [[name, view] …] (it allocates: tests + tools) */
export const viewsOf = S => [...Object.entries(S).filter(([k, v]) => k !== 'mem' && ArrayBuffer.isView(v)), ...Object.entries(S.d).map(([k, v]) => [`d.${k}`, v]), ...Object.entries(S.p).map(([k, v]) => [`p.${k}`, v])];
// (the state's numbers, read ONCE from a made state: the reset + the hash walk them and the one block — a new field is never forgotten)
const PROTO = createState(), NUMS = Object.keys(PROTO).filter(k => typeof PROTO[k] === 'number');

/**
 * a trooper's stats = its gun's row + every card it holds (THE DECK's rows added up, then THE CAPS). A gun mod for another gun rests (it
 * counts again the moment its gun is back). Called when a gun / a card is taken — in a tick, so it allocates nothing.
 */
function restat(S, i) {
  const gi = S.tgun[i] >= 0 ? S.tgun[i] : 0, g = GUNS[gi], o = i * NC, go = i * NGD;
  ACC.fill(0);
  for (let k = 0; k < NGD; k++) S.d.tgl[go + k] = 0;
  for (let c = 0; c < NC; c++) {
    const k = S.tcn[o + c];
    if (!k || (C_NEED[c] && C_NEED[c] !== gi + 1)) continue;
    for (let f = 0, q = c * NF; f < NF; f++) ACC[f] += ROW[q + f] * k;
    if (C_GAD[c]) S.d.tgl[go + C_GAD[c] - 1] = k > CAPS.level ? CAPS.level : k;
  }
  let fire = 100 + ACC[F_FIRE], dmg = 100 + ACC[F_DMG], range = 100 + ACC[F_RANGE], speed = 100 + ACC[F_SPEED];
  let crit = TROOPER.crit + ACC[F_CRIT], cdm = TROOPER.critDmg + ACC[F_CDM], hp = TROOPER.hp + ACC[F_HP];
  if (fire > CAPS.fire) fire = CAPS.fire; if (dmg > CAPS.dmg) dmg = CAPS.dmg; if (range > CAPS.range) range = CAPS.range; if (speed > CAPS.speed) speed = CAPS.speed;
  if (crit > CAPS.crit) crit = CAPS.crit; if (cdm > CAPS.critDmg) cdm = CAPS.critDmg; if (hp > CAPS.hpMax) hp = CAPS.hpMax; else if (hp < CAPS.hpMin) hp = CAPS.hpMin;
  S.d.tfp[i] = fire; S.d.tsp[i] = speed; S.d.tpow[i] = dmg;
  S.trat[i] = Math.floor(g.rate * fire / 100); S.tdmg[i] = Math.max(1, Math.floor(g.dmg * dmg / 100)); S.trng[i] = Math.floor(g.range * range / 100);
  S.tprc[i] = g.pierce + (ACC[F_PIERCE] > CAPS.pierce ? CAPS.pierce : ACC[F_PIERCE]);
  S.tcrt[i] = crit; S.tcdm[i] = cdm; S.tspd[i] = Math.floor(TROOPER.speed * speed / 100 * FP / TICK_HZ); S.tmhp[i] = hp;
  S.trgn[i] = ACC[F_REGEN] > CAPS.regen ? CAPS.regen : ACC[F_REGEN];
  S.d.thel[i] = ACC[F_HEAL] > CAPS.heal ? CAPS.heal : ACC[F_HEAL];
  S.d.tstl[i] = ACC[F_STEAL] > CAPS.steal ? CAPS.steal : ACC[F_STEAL];
  S.d.tshm[i] = ACC[F_SHIELD] > CAPS.shield ? CAPS.shield : ACC[F_SHIELD];
  if (S.d.tsh[i] > S.d.tshm[i]) S.d.tsh[i] = S.d.tshm[i];
  S.d.tslg[i] = ACC[F_SLUG] > 1 ? 1 : ACC[F_SLUG]; S.d.tspl[i] = ACC[F_SPLIT] > 100 ? 100 : ACC[F_SPLIT]; S.d.tbrn[i] = ACC[F_BURN] > 100 ? 100 : ACC[F_BURN];
  S.d.tspu[i] = Math.floor(g.spin * (100 + ACC[F_SPIN]) / 100); S.d.tpel[i] = g.pellets + (ACC[F_PEL] > CAPS.pellets ? CAPS.pellets : ACC[F_PEL]); S.d.tknk[i] = ACC[F_KNOCK];
  S.d.tric[i] = ACC[F_RIC] > CAPS.ric ? CAPS.ric : ACC[F_RIC]; S.d.tchn[i] = ACC[F_CHAIN] > CAPS.chain ? CAPS.chain : ACC[F_CHAIN]; S.d.tbom[i] = ACC[F_BOOM] > 0 ? 1 : 0;
  S.d.tdrf[i] = g.spread + ACC[F_DRIFT]; S.d.tber[i] = ACC[F_BERSERK] > 0 ? 1 : 0;
  S.d.ttrv[i] = ACC[F_TREV]; S.d.ttfm[i] = ACC[F_TFORM]; S.d.ttgd[i] = ACC[F_TGUARD]; S.d.ttfd[i] = ACC[F_TFIELD];
  S.d.tdps[i] = Math.floor(S.tdmg[i] * S.trat[i] * TICK_HZ * S.d.tpel[i] / 1000);
}

/**
 * THE DEAL (seeded): 3 DIFFERENT cards for trooper i, each drawn by its weight (tuning.js#DEAL — the rarer ones likelier as the waves go
 * on). Never: a card at its `max`, a gun mod for another gun, the gun it holds, a co-op card solo. A GADGET it already holds comes as its
 * next level, dealt as EPIC. (Nothing left to deal = −1: the sims never reach it.)
 */
function dealTo(S, i) {
  const o = i * NC, gi = S.tgun[i] >= 0 ? S.tgun[i] : 0, w = S.wave;
  const wr = DEAL.rare + DEAL.rarePer * w, we = DEAL.epic + DEAL.epicPer * w, rare = wr > DEAL.rareMax ? DEAL.rareMax : wr, epic = we > DEAL.epicMax ? DEAL.epicMax : we;
  let sum = 0;
  for (let c = 0; c < NC; c++) {
    const k = S.tcn[o + c];
    let v = 0;
    if (k < C_MAX[c] && !(C_NEED[c] && C_NEED[c] !== gi + 1) && C_GUN[c] !== gi + 1 && !(C_CO[c] && S.n < 2)) {
      const r = C_GAD[c] && k > 0 ? 2 : C_RARE[c];
      v = r === 0 ? DEAL.common : r === 1 ? rare : epic;
    }
    WT[c] = v; sum += v;
  }
  for (let k = 0; k < PN; k++) {
    if (sum <= 0) { S.tdl[i * PN + k] = -1; continue; }
    const r = S.rng = nextRng(S.rng);
    let x = r % sum, c = 0;
    while (x >= WT[c]) { x -= WT[c]; c++; }
    S.tdl[i * PN + k] = c; sum -= WT[c]; WT[c] = 0;
  }
}
/** trooper i takes card c: the copy, a gun swap (the new gun, its spin from nothing), the stats again, the health it brings, LAST STAND armed, a shield charge */
function takeCard(S, i, c) {
  S.tcn[i * NC + c]++;
  if (C_GUN[c]) { S.tgun[i] = C_GUN[c] - 1; S.d.tspn[i] = 0; S.tacc[i] = 0; }
  restat(S, i);
  if (C_LAST[c]) S.d.tlst[i] = 1;
  if (C_SHIELD[c] && S.d.tsh[i] < S.d.tshm[i]) S.d.tsh[i]++;
  if (S.tst[i] === UP) { S.thp[i] += C_HP[c]; if (S.thp[i] > S.tmhp[i]) S.thp[i] = S.tmhp[i]; else if (S.thp[i] < 1) S.thp[i] = 1; }
}

/**
 * a run begins: `seed` (a uint32 — the match's), `n` troopers (1 … 4), `lab` = THE LAB's switches (labOf(wave, god) — 0 in every real
 * run: a jump to a wave deals each trooper that many picks less one through THE DEAL — the first card of each — so the wave can be played)
 */
export function resetState(S, seed, n, lab = 0) {
  for (let k = 0; k < NUMS.length; k++) S[NUMS[k]] = 0;
  S.mem.fill(0);
  S.n = Math.max(1, Math.min(MAX_TROOPERS, n | 0)); S.rng = seedRng(seed); S.lab = lab | 0;
  S.ph = PH_OPEN; S.cd = WAVE.first; S.gate = 1; S.dmg = 100;
  const jump = S.lab & 255;
  for (let i = 0; i < MAX_TROOPERS; i++) {
    const on = i < S.n;
    S.tx[i] = STARTS[i][0] * FP; S.ty[i] = STARTS[i][1] * FP; S.tst[i] = on ? UP : OUT; S.tsw[i] = S.n === 1 ? TROOPER.secondWind : 0; S.tdir[i] = 48; S.tmv[i] = MOVES;
    S.tls[i] = -1; S.tat[i] = -1; S.tgun[i] = -1; S.tpk[i] = -1; S.tft[i] = -1000; S.tht[i] = -1000;
    for (let k = 0; k < PN; k++) S.tdl[i * PN + k] = -1;
    restat(S, i);
  }
  for (let k = 1; k < jump; k++) {
    S.wave = k;
    for (let i = 0; i < S.n; i++) { dealTo(S, i); if (S.tdl[i * PN] >= 0) takeCard(S, i, S.tdl[i * PN]); S.tdl[i * PN] = S.tdl[i * PN + 1] = S.tdl[i * PN + 2] = -1; }
  }
  S.wave = jump > 1 ? jump - 1 : 0;
  for (let i = 0; i < MAX_TROOPERS; i++) S.thp[i] = i < S.n ? S.tmhp[i] : 0;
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
/** a trooper WALKS one tick by move code mv (0 … 191: one of 64 directions at a third · two thirds · all of `spd`) — the one piece of code that moves a trooper (the tick's, and moveTrooper's below) */
function walk(xs, ys, i, mv, spd) {
  const d = (mv / MAGS) | 0, k = mv - d * MAGS + 1, st = k === MAGS ? spd : Math.floor(spd * k / MAGS);
  moveBody(xs, ys, i, Math.trunc(st * MXI[d] / 1024), Math.trunc(st * MYI[d] / 1024), TR);
}
/**
 * A TROOPER's MOVE ALONE, from an input byte (P2 — THE INSTANT OWN TROOPER, feel.js): the VIEW re-applies a player's own pending inputs
 * on a scratch copy with THE SAME code a tick runs — no rule is forked. `xs` / `ys` = any Int32Array pair (never the world's own);
 * `S` + `seat` = the world it walks in (which boxes are there, that trooper's speed — a crawl when it is downed); `prev` = the move code
 * of the tick before (what a KEEP byte means — the world's own when the walk starts there). → the move code it walked (the next `prev`).
 */
export function moveTrooper(xs, ys, i, b, S, seat, prev = S.tmv[seat]) {
  const mv = moveOf(b, prev);
  if (mv >= MOVES || S.tst[seat] === OUT) return mv;
  ON = maskOf(S);
  walk(xs, ys, i, mv, S.tst[seat] === UP ? spdOf(S, seat) : CRAWL);
  return mv;
}
/** a trooper's speed NOW (sub-units a tick): its walk while it stands (cards + BERSERK), the crawl when it is downed, 0 when it is out — the VIEW's (the thumb's integral) */
export function speedOf(S, seat) { return S.tst[seat] === UP ? spdOf(S, seat) : S.tst[seat] === DOWNED ? CRAWL : 0; }
/** a trooper's body pushed by (dx, dy) sub-units through the SAME boxes + edges a walk meets — the VIEW's (what the thumb has walked since the last sampled tick, on a scratch copy; never the world's arrays) */
export function slideTrooper(xs, ys, i, dx, dy, S) { ON = maskOf(S); moveBody(xs, ys, i, Math.trunc(dx), Math.trunc(dy), TR); }
/** how much of its health a trooper is missing (%, 0 … 100) */
function missing(S, i) {
  const m = S.tmhp[i], h = S.thp[i];
  return m <= 0 || h >= m ? 0 : h <= 0 ? 100 : Math.floor((m - h) * 100 / m);
}
/** a trooper's walking speed (sub-units a tick): its stat — BERSERK adds up to + 25 % by the health it is missing (THE CAPS hold) */
function spdOf(S, i) {
  if (!S.d.tber[i]) return S.tspd[i];
  let sp = S.d.tsp[i] + Math.floor(FX.berserkSpeed * missing(S, i) / 100);
  if (sp > CAPS.speed) sp = CAPS.speed;
  return Math.floor(TROOPER.speed * sp / 100 * FP / TICK_HZ);
}
/** a TEAM card's holders (troopers still in the run), at most CAPS.team */
function teamSum(S, arr) {
  let k = 0;
  for (let i = 0; i < S.n; i++) if (S.tst[i] !== OUT) k += arr[i];
  return k > CAPS.team ? CAPS.team : k;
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
  // (BARRIER: the shield soaks the whole hit — and starts to come back)
  if (S.d.tsh[i] > 0) { S.d.tsh[i]--; if (S.d.tshc[i] <= 0) S.d.tshc[i] = FX.shieldBack; S.tht[i] = S.tick; return; }
  if (S.dmg !== 100) dmg = Math.floor(dmg * S.dmg / 100);   // (OVERTIME: every hit a little harder a wave)
  S.thp[i] -= dmg; S.tht[i] = S.tick; S.tdt[i] += dmg;
  if (S.thp[i] > 0) return;
  // LAST STAND (once a run): instead of going down — a blast around it, aliens thrown back, back at 30 %, 2 s safe
  if (S.d.tlst[i] > 0) {
    S.d.tlst[i] = 0; S.thp[i] = Math.max(1, Math.floor(S.tmhp[i] * FX.lastHp / 100)); S.tin[i] = TROOPER.inv;
    blast(S, X_RING, S.tx[i], S.ty[i], BOOM_T, FX.lastR * FP, 0, i);
    blastAliens(S, S.tx[i], S.ty[i], FX.lastR * FP, Math.floor(FX.lastDmg * S.d.tpow[i] / 100), i, FX.lastKnock);
    return;
  }
  if (S.tsw[i] > 0) { S.tsw[i]--; S.thp[i] = S.tmhp[i] >> 1; S.tin[i] = TROOPER.inv; return; }
  S.thp[i] = 0; S.tst[i] = DOWNED; S.tbl[i] = 0; S.trv[i] = 0; S.tls[i] = -1; S.tpd[i] = 0; S.tat[i] = -1;
}
/** an attack lands: every trooper within r of (x, y) */
function area(S, x, y, r, dmg) {
  const r2 = r * r;
  for (let i = 0; i < S.n; i++) { const dx = S.tx[i] - x, dy = S.ty[i] - y; if (dx * dx + dy * dy <= r2) hurt(S, i, dmg); }
}
/**
 * an alien is hit by trooper `by`: at 0 it is gone (the overlord's fall = LIGHTS ON, once). `src`: 0 = the gun's own hit · 1 = a bounce /
 * an arc off it · 2 = a blast, a burn, a gadget. A kill: VAMPIRE ROUNDS heal the shooter; EXPLOSIVE KILLS blow it up (not off a blast —
 * one blast never sets off the next).
 */
function hitAlien(S, a, dmg, by, src) {
  if ((S.ahp[a] -= dmg) > 0) return;
  S.aon[a] = 0; S.alive--; S.kills++; S.tkl[by]++; S.d.abn[a] = 0;
  if (S.boss === a + 1) S.boss = 0;
  if (S.d.tstl[by] > 0 && S.tst[by] === UP && S.thp[by] < S.tmhp[by]) { S.thp[by] += S.d.tstl[by]; if (S.thp[by] > S.tmhp[by]) S.thp[by] = S.tmhp[by]; }
  if (src < 2 && S.d.tbom[by]) {
    blast(S, X_BOOM, S.ax[a], S.ay[a], BOOM_T, FX.boomR * FP, 0, by);
    blastAliens(S, S.ax[a], S.ay[a], FX.boomR * FP, Math.max(1, Math.floor(S.d.tdps[by] * FX.boomPct / 100)), by, 0);
  }
}
/** a BLAST in the pool (the oldest goes when it is full): kind · where · how long · how wide · its damage (a grenade's, a black hole's) · whose */
function blast(S, k, x, y, t, r, dmg, o) {
  const c = S.xcur;
  S.xcur = (c + 1) % NX;
  S.p.xk[c] = k; S.p.xx[c] = x; S.p.xy[c] = y; S.p.xt[c] = t; S.p.xm[c] = t; S.p.xr[c] = r; S.p.xd[c] = dmg; S.p.xo[c] = o;
}
/** a ZAP in the pool (a line the view draws for 4 ticks: a bounce, an arc, a drone's or a turret's shot) */
function zap(S, x0, y0, x1, y1, o) {
  const c = S.zcur;
  S.zcur = (c + 1) % NZ;
  S.p.zt[c] = ZAP_T; S.p.zx0[c] = x0; S.p.zy0[c] = y0; S.p.zx1[c] = x1; S.p.zy1[c] = y1; S.p.zo[c] = o;
}
/** an alien is shoved d pt along (ux, uy) (× 1024) — a brute half as far, THE OVERLORD and an alien still in its beam not at all */
function shove(S, a, ux, uy, d) {
  const kd = S.akd[a];
  if (kd === K_OVERLORD || S.ast[a] === A_DROP || d <= 0) return;
  if (kd === K_BRUTE) d >>= 1;
  moveBody(S.ax, S.ay, a, Math.trunc(ux * d * FP / 1024), Math.trunc(uy * d * FP / 1024), KR[kd]);
}
/** a blast hits every alien it reaches (r + the alien's own size) for dmg (src 2), and throws the ones left `knock` pt outward */
function blastAliens(S, x, y, r, dmg, by, knock) {
  for (let a = 0; a < NA; a++) {
    if (!S.aon[a] || S.ast[a] === A_DROP) continue;
    const R = r + KR[S.akd[a]], dx = S.ax[a] - x, dy = S.ay[a] - y;
    if (dx > R || dx < -R || dy > R || dy < -R || dx * dx + dy * dy > R * R) continue;
    hitAlien(S, a, dmg, by, 2);
    if (knock > 0 && S.aon[a]) { const d = dx === 0 && dy === 0 ? a & 15 : dirTo(dx, dy); shove(S, a, DXI[d], DYI[d], knock); }
  }
}
/** the nearest alien within R of (x, y) that it can see (not one still in its beam, not `ex`) → its slot, or −1 */
function nearestSeen(S, x, y, R, ex) {
  // (the nearest by distance first — nearly always in sight: ONE line-of-sight test; only when cover hides it, the careful walk)
  const aon = S.aon, ast = S.ast, ax = S.ax, ay = S.ay;
  let t = -1, best = R * R + 1;
  for (let a = 0; a < NA; a++) {
    if (!aon[a] || ast[a] === A_DROP || a === ex) continue;
    const dx = ax[a] - x;
    if (dx > R || dx < -R) continue;
    const dy = ay[a] - y;
    if (dy > R || dy < -R) continue;
    const d2 = dx * dx + dy * dy;
    if (d2 < best) { best = d2; t = a; }
  }
  if (t < 0 || los(x, y, ax[t], ay[t])) return t;
  t = -1; best = R * R + 1;
  for (let a = 0; a < NA; a++) {
    if (!aon[a] || ast[a] === A_DROP || a === ex) continue;
    const dx = ax[a] - x, dy = ay[a] - y;
    if (dx > R || dx < -R || dy > R || dy < -R) continue;
    const d2 = dx * dx + dy * dy;
    if (d2 < best && los(x, y, ax[a], ay[a])) { best = d2; t = a; }
  }
  return t;
}
/** is any alien (out of its beam) within R of (x, y)? (a blast's own reach: no line of sight — a ring goes through cover) */
function anyWithin(S, x, y, R) {
  for (let a = 0; a < NA; a++) {
    if (!S.aon[a] || S.ast[a] === A_DROP) continue;
    const r = R + KR[S.akd[a]], dx = S.ax[a] - x, dy = S.ay[a] - y;
    if (dx <= r && dx >= -r && dy <= r && dy >= -r && dx * dx + dy * dy <= r * r) return true;
  }
  return false;
}
/** THE BIGGEST CROWD within `range` pt of (x, y): the alien with the most others within `pack` pt of it (a tie → the lower slot) → its slot, or −1 */
function thickest(S, x, y, range, pack) {
  const R = range * FP, P = pack * FP, P2 = P * P, aon = S.aon, ast = S.ast, ax = S.ax, ay = S.ay;
  let t = -1, top = 0;
  for (let a = 0; a < NA; a++) {
    if (!aon[a] || ast[a] === A_DROP) continue;
    const dx = ax[a] - x, dy = ay[a] - y;
    if (dx > R || dx < -R || dy > R || dy < -R || dx * dx + dy * dy > R * R) continue;
    const qx = ax[a], qy = ay[a];
    let k = 0;
    for (let b = 0; b < NA; b++) {
      if (!aon[b] || ast[b] === A_DROP) continue;
      const ex = ax[b] - qx;
      if (ex > P || ex < -P) continue;
      const ey = ay[b] - qy;
      if (ey > P || ey < -P) continue;
      if (ex * ex + ey * ey <= P2) k++;
    }
    if (k > top) { top = k; t = a; }
  }
  return t;
}
/** a unit direction (× 1024) turned sideways by `off` ‰ → JX, JY (whole numbers: a nudge + the length set back) */
function turn(ux, uy, off) {
  const vx = ux + Math.trunc(-uy * off / 1000), vy = uy + Math.trunc(ux * off / 1000), d = isqrt(vx * vx + vy * vy) || 1;
  JX = Math.trunc(vx * 1024 / d); JY = Math.trunc(vy * 1024 / d);
}
/** a shot's aim drift: turned by up to ± s ‰ on the seeded dice → JX, JY */
function jitter(S, ux, uy, s) {
  const r = S.rng = nextRng(S.rng);
  turn(ux, uy, (r % (2 * s + 1)) - s);
}
/** RICOCHET: the shot's last hit (at x, y — alien `ex`) bounces to the nearest other alien it sees within 90 pt, k times, 60 % each (src 1) */
function ricochet(S, x, y, ex, by, dmg, k) {
  const R = FX.ricR * FP, d = Math.max(1, Math.floor(dmg * FX.ricPct / 100));
  let prev = -1;
  for (let j = 0; j < k; j++) {
    const b = nearestSeen(S, x, y, R, ex);
    if (b < 0 || b === prev) break;
    const bx = S.ax[b], by2 = S.ay[b];
    zap(S, x, y, bx, by2, by);
    hitAlien(S, b, d, by, 1);
    prev = ex; ex = b; x = bx; y = by2;
  }
}
/** a gun's hit has landed on alien a (from the direction ux, uy): PLASMA BURN sets it burning, a SLAM SHELL pellet shoves it, CHAIN LIGHTNING may arc on */
function onHit(S, a, by, dmg, ux, uy) {
  if (S.aon[a]) {
    if (S.d.tbrn[by]) { S.d.abn[a] = FX.burnTicks; S.d.abw[a] = by; S.d.abd[a] = Math.max(1, Math.floor(S.d.tdps[by] * S.d.tbrn[by] * FX.burnEvery / (100 * TICK_HZ))); }
    if (S.d.tknk[by]) shove(S, a, ux, uy, S.d.tknk[by]);
  }
  if (S.d.tchn[by]) {
    const r = S.rng = nextRng(S.rng);
    if (r % 100 >= FX.chainPct * S.d.tchn[by]) return;
    const R = FX.chainR * FP, d = Math.max(1, Math.floor(dmg * FX.chainDmg / 100));
    let x = S.ax[a], y = S.ay[a], ex = a;
    for (let j = 0; j < FX.chainJumps; j++) {
      const b = nearestSeen(S, x, y, R, ex);
      if (b < 0) break;
      const bx = S.ax[b], by2 = S.ay[b];
      zap(S, x, y, bx, by2, by);
      hitAlien(S, b, d, by, 1);
      ex = b; x = bx; y = by2;
    }
  }
}
/**
 * A BEAM-LIKE SHOT (the laser, a spray bullet, a pellet) along (ux, uy) from (x, y), out to R: the closest alien on its line, then one more
 * a hit left (`hits`), never through cover → RX, RY = where it ended. Each hit: its effects; the last one may RICOCHET. `sec` = a SPLIT
 * BEAM's second line: a plain hit (src 1) — no burn, no arc, no bounce of its own (the main beam carries those).
 */
function ray(S, i, x, y, ux, uy, R, hits, dmg, sec) {
  const far = R * 1024;
  let from = -1, last = -1, lx = 0, ly = 0;
  RX = x + Math.trunc(ux * R / 1024); RY = y + Math.trunc(uy * R / 1024);
  while (hits-- > 0) {
    let h = -1, hp = far + 1;
    for (let a = 0; a < NA; a++) {
      if (!S.aon[a] || S.ast[a] === A_DROP) continue;
      const vx = S.ax[a] - x, vy = S.ay[a] - y, p = vx * ux + vy * uy;
      if (p <= from || p >= hp) continue;
      let c = vx * uy - vy * ux;
      if (c < 0) c = -c;
      if (c <= (KR[S.akd[a]] + LW) * 1024) { hp = p; h = a; }
    }
    if (h < 0 || !los(x, y, S.ax[h], S.ay[h])) break;
    lx = RX = S.ax[h]; ly = RY = S.ay[h]; last = h;
    hitAlien(S, h, dmg, i, sec);
    if (!sec) onHit(S, h, i, dmg, ux, uy);
    from = hp;
  }
  if (last >= 0 && !sec && S.d.tric[i]) { const ex = RX, ey = RY; ricochet(S, lx, ly, last, i, dmg, S.d.tric[i]); RX = ex; RY = ey; }
}
/** a SLUG from (x, y) with the velocity (vx, vy) a sub-step (the pool full → the shot is lost) */
function slug(S, i, x, y, vx, vy, R, dmg, crit) {
  let s = -1;
  for (let k = 0; k < NS; k++) { const c = (S.scur + k) % NS; if (!S.son[c]) { s = c; break; } }
  if (s < 0) return;
  S.scur = (s + 1) % NS;
  S.son[s] = 1; S.sx[s] = x; S.sy[s] = y; S.svx[s] = vx; S.svy[s] = vy; S.stl[s] = Math.ceil(R / SSPD); S.sow[s] = i;
  S.sdm[s] = dmg; S.spr[s] = S.tprc[i]; S.slh[s] = 0; S.scr[s] = crit ? 1 : 0;
}
/** ONE SHOT of trooper i (gun gi) at alien t (+ t2 = the split beam's second): the crit, TIGHT FORMATION, then the gun's own kind */
function fireOnce(S, i, gi, t, t2) {
  const r = S.rng = nextRng(S.rng), crit = r % 100 < S.tcrt[i];
  let dmg = crit ? Math.floor(S.tdmg[i] * S.tcdm[i] / 100) : S.tdmg[i];
  const x = S.tx[i], y = S.ty[i];
  const fk = teamSum(S, S.d.ttfm);
  if (fk > 0) {
    const F2 = (FX.formR * FP) * (FX.formR * FP);
    for (let j = 0; j < S.n; j++) {
      if (j === i || S.tst[j] !== UP || S.taw[j]) continue;
      const ex = S.tx[j] - x, ey = S.ty[j] - y;
      if (ex * ex + ey * ey <= F2) { dmg = Math.floor(dmg * (100 + FX.formPct * fk) / 100); break; }
    }
  }
  const dx = S.ax[t] - x, dy = S.ay[t] - y, d = isqrt(dx * dx + dy * dy) || 1, R = S.trng[i] * FP, shot = GUN_SHOT[gi], drift = S.d.tdrf[i];
  let ux = Math.trunc(dx * 1024 / d), uy = Math.trunc(dy * 1024 / d);
  if (shot === 1) {
    // THE RAILGUN: a slug (TWIN SLUG: a second one beside it)
    let vx = Math.trunc(dx * SSUB / d), vy = Math.trunc(dy * SSUB / d);
    if (drift) { jitter(S, ux, uy, drift); ux = JX; uy = JY; vx = Math.trunc(ux * SSUB / 1024); vy = Math.trunc(uy * SSUB / 1024); }
    slug(S, i, x, y, vx, vy, R, dmg, crit);
    if (S.d.tslg[i]) slug(S, i, x - Math.trunc(uy * 9 * FP / 1024), y + Math.trunc(ux * 9 * FP / 1024), vx, vy, R, Math.max(1, Math.floor(dmg * FX.twinPct / 100)), crit);
  } else if (shot === 3) {
    // THE SHOTGUN: its pellets in a fan, one alien each
    const P = S.d.tpel[i], fan = GUN_FAN[gi];
    for (let p = 0; p < P; p++) {
      turn(ux, uy, P > 1 ? Math.trunc((2 * p - (P - 1)) * fan / (P - 1)) : 0);
      let vx = JX, vy = JY;
      if (drift) { jitter(S, vx, vy, drift); vx = JX; vy = JY; }
      ray(S, i, x, y, vx, vy, R, 1 + S.tprc[i], dmg, 0);
    }
    S.tex[i] = x + Math.trunc(ux * R / 1024); S.tey[i] = y + Math.trunc(uy * R / 1024);
  } else {
    // THE LASER (a beam) · THE MINIGUN (a spray: it drifts) — SPLIT BEAM: a second beam on the second-nearest
    if (drift) { jitter(S, ux, uy, drift); ux = JX; uy = JY; }
    ray(S, i, x, y, ux, uy, R, S.tprc[i] + 1, dmg, 0);
    S.tex[i] = RX; S.tey[i] = RY; S.d.tsx[i] = 0; S.d.tsy[i] = 0;
    if (S.d.tspl[i] && t2 >= 0 && S.aon[t2]) {
      const ex = S.ax[t2] - x, ey = S.ay[t2] - y, e = isqrt(ex * ex + ey * ey) || 1;
      ray(S, i, x, y, Math.trunc(ex * 1024 / e), Math.trunc(ey * 1024 / e), R, 1, Math.max(1, Math.floor(dmg * S.d.tspl[i] / 100)), 1);
      S.d.tsx[i] = RX; S.d.tsy[i] = RY;
    }
  }
}
/** ORBIT DRONE k of trooper i (of `nd`): where it flies now (one of 16 points round it, a step every 2 ticks) → JX, JY */
function droneAt(S, i, k, nd) {
  const d = ((S.tick >> 1) + Math.floor(k * DIRS / nd)) % DIRS, R = GD.orbit * FP;
  JX = S.tx[i] + Math.trunc(DXI[d] * R / 1024); JY = S.ty[i] + Math.trunc(DYI[d] * R / 1024);
}
/** the view's: where ORBIT DRONE k of trooper i is (writes out[0], out[1] — sub-units) */
export function dronePos(S, i, k, out) {
  const L = S.d.tgl[i * NGD + G_DRONE];
  droneAt(S, i, k, L > 0 ? GD.n[L - 1] : 1);
  out[0] = JX; out[1] = JY;
  return out;
}
/** a gadget's damage: its level's number × the holder's damage % */
function gpow(S, i, v) { return Math.max(1, Math.floor(v * S.d.tpow[i] / 100)); }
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
  let hp = Math.floor(Math.floor(K.hp * (100 + ALIEN.hpPer * w + ALIEN.hpOver * ot) / 100) * HP_SCALE[S.act - 1] / 100), sp = over ? OVERLORD.speed : K.speed + K.speedPer * w;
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
  // (how hard a hit is: + a step a wave of OVERTIME, × the team's own scale — a bigger team is hit harder)
  S.dmg = Math.floor((w > EVENTS.boss ? 100 + ALIEN.dmgOver * (w - EVENTS.boss) : 100) * DMG_SCALE[S.act - 1] / 100);
  S.lo = bossWave(w) ? 1 : 0; S.cast = 0; S.pack = 0; S.cd = 0; S.ph = PH_WAVE;
  // (AUTO TURRET: dropped where its trooper stands — it lasts the wave)
  for (let i = 0; i < S.n; i++) if (S.d.tgl[i * NGD + G_TURRET] > 0 && S.tst[i] !== OUT) { S.d.ton[i] = 1; S.d.tux[i] = S.tx[i]; S.d.tuy[i] = S.ty[i]; }
}
/** every alien is cleared: LIGHTS ON after the overlord, the heal, the deal (3 different cards a trooper, from the seed) → THE PICK */
function waveCleared(S) {
  if (bossWave(S.wave) && !S.won) S.won = S.tick + 1;
  S.dark = 0;
  const field = FX.fieldHeal * teamSum(S, S.d.ttfd);
  for (let i = 0; i < S.n; i++) {
    S.tpk[i] = -1; S.tvt[i] = 0; S.d.ton[i] = 0;
    if (S.tst[i] === OUT) continue;
    if (S.tst[i] === UP) { S.thp[i] += WAVE.heal + S.d.thel[i] + field; if (S.thp[i] > S.tmhp[i]) S.thp[i] = S.tmhp[i]; }
    dealTo(S, i);
  }
  S.ph = PH_PICK; S.cd = PICK.ticks;
}

/**
 * THE GADGETS (a tick in a wave — each BY ITSELF, while its trooper stands): GRENADES at the biggest crowd · ORBIT DRONES shoot the
 * nearest · THE TURRET (where it was dropped this wave — it fires whoever stands) · SHOCKWAVE when an alien is near · BLACK HOLE on a crowd
 */
function gadgets(S) {
  const n = S.n, tst = S.tst, taw = S.taw, tx = S.tx, ty = S.ty, ax = S.ax, ay = S.ay;
  for (let i = 0; i < n; i++) {
    const o = i * NGD;
    let L = S.d.tgl[o + G_TURRET];
    if (L && S.d.ton[i] && (S.tick + i) % GT.every[L - 1] === 0) {
      const b = nearestSeen(S, S.d.tux[i], S.d.tuy[i], GT.range * FP, -1);
      if (b >= 0) { zap(S, S.d.tux[i], S.d.tuy[i], ax[b], ay[b], i); hitAlien(S, b, gpow(S, i, GT.dmg[L - 1]), i, 2); }
    }
    if (tst[i] !== UP || taw[i]) continue;
    const x = tx[i], y = ty[i];
    L = S.d.tgl[o + G_GREN];
    if (L) {
      if (S.d.tgc[o + G_GREN] > 0) S.d.tgc[o + G_GREN]--;
      else { const a = thickest(S, x, y, GG.range, GG.pack); if (a >= 0) { blast(S, X_GREN, ax[a], ay[a], GG.fly, GG.r[L - 1] * FP, gpow(S, i, GG.dmg[L - 1]), i); S.d.tgc[o + G_GREN] = GG.cd[L - 1]; } }
    }
    L = S.d.tgl[o + G_DRONE];
    if (L && S.alive > 0) {
      const nd = GD.n[L - 1];
      for (let k = 0; k < nd; k++) {
        if ((S.tick + i * 5 + k * 3) % GD.every[L - 1] !== 0) continue;
        droneAt(S, i, k, nd);
        const px = JX, py = JY, b = nearestSeen(S, px, py, GD.range * FP, -1);
        if (b >= 0) { zap(S, px, py, ax[b], ay[b], i); hitAlien(S, b, gpow(S, i, GD.dmg[L - 1]), i, 2); }
      }
    }
    L = S.d.tgl[o + G_SHOCK];
    if (L) {
      if (S.d.tgc[o + G_SHOCK] > 0) S.d.tgc[o + G_SHOCK]--;
      else if (anyWithin(S, x, y, GS.r[L - 1] * FP)) {
        blast(S, X_RING, x, y, BOOM_T, GS.r[L - 1] * FP, 0, i);
        blastAliens(S, x, y, GS.r[L - 1] * FP, gpow(S, i, GS.dmg[L - 1]), i, GS.knock);
        S.d.tgc[o + G_SHOCK] = GS.cd[L - 1];
      }
    }
    L = S.d.tgl[o + G_HOLE];
    if (L) {
      if (S.d.tgc[o + G_HOLE] > 0) S.d.tgc[o + G_HOLE]--;
      else { const a = thickest(S, x, y, GH.range, GH.pack); if (a >= 0) { blast(S, X_HOLE, ax[a], ay[a], GH.last[L - 1], GH.r[L - 1] * FP, gpow(S, i, GH.dmg[L - 1]), i); S.d.tgc[o + G_HOLE] = GH.cd[L - 1]; } }
    }
  }
}

/** THE BURNS (a pulse every half second) · THE BLASTS: a grenade lands · a black hole pulls its crowd in (+ a pulse of damage) · a flash fades · THE ZAPS fade */
function pools(S) {
  const aon = S.aon, ast = S.ast, ax = S.ax, ay = S.ay;
  for (let a = 0; a < NA; a++) if (aon[a] && S.d.abn[a] > 0 && --S.d.abn[a] % FX.burnEvery === 0) hitAlien(S, a, S.d.abd[a], S.d.abw[a], 2);
  for (let c = 0; c < NX; c++) {
    const k = S.p.xk[c];
    if (!k) continue;
    if (k === X_GREN) { if (--S.p.xt[c] <= 0) { blastAliens(S, S.p.xx[c], S.p.xy[c], S.p.xr[c], S.p.xd[c], S.p.xo[c], 0); S.p.xk[c] = X_BOOM; S.p.xt[c] = S.p.xm[c] = BOOM_T; } }
    else if (k === X_HOLE) {
      // (the pull: every OTHER tick, twice the step — the same pull, half the work)
      const hx = S.p.xx[c], hy = S.p.xy[c], r = S.p.xr[c], step = GH.pull * 2;
      for (let a = 0; a < NA && ((S.p.xm[c] - S.p.xt[c]) & 1) === 0; a++) {
        if (!aon[a] || ast[a] === A_DROP || S.akd[a] === K_OVERLORD) continue;
        const dx = hx - ax[a], dy = hy - ay[a];
        if (dx > r || dx < -r || dy > r || dy < -r || dx * dx + dy * dy > r * r || (dx < 6 * FP && dx > -6 * FP && dy < 6 * FP && dy > -6 * FP)) continue;
        // (straight at the centre: the longer axis gets the whole step — a diagonal pull is a little quicker, never a slower one)
        const ad = (dx < 0 ? -dx : dx) > (dy < 0 ? -dy : dy) ? (dx < 0 ? -dx : dx) : (dy < 0 ? -dy : dy);
        shove(S, a, Math.trunc(dx * 1024 / ad), Math.trunc(dy * 1024 / ad), step);
      }
      if ((S.p.xm[c] - S.p.xt[c]) % GH.every === GH.every - 1) blastAliens(S, hx, hy, r, S.p.xd[c], S.p.xo[c], 0);
      if (--S.p.xt[c] <= 0) S.p.xk[c] = 0;
    } else if (--S.p.xt[c] <= 0) S.p.xk[c] = 0;
  }
  for (let c = 0; c < NZ; c++) if (S.p.zt[c] > 0) S.p.zt[c]--;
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
    if (b === AWAY_BYTE) { taw[i] = 1; S.tpd[i] = 0; S.tmv[i] = MOVES; continue; }
    taw[i] = 0;
    const st = tst[i];
    if (st === OUT) { S.tmv[i] = MOVES; continue; }
    // (the byte: a move · STOP · a half while the last move goes on / + stop · KEEP — anything else stands)
    let m = MOVES, half = 0;
    if (b < MOVES) m = b;
    else if (b >= HALF_KEEP && b < KEEP_BYTE) { half = (b - HALF_KEEP) % LOCK_BASE + 1; if (b < HALF_STOP) m = S.tmv[i]; }
    else if (b === KEEP_BYTE) m = S.tmv[i];
    S.tmv[i] = m;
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
    if (m < MOVES) { S.tdir[i] = (m / MAGS) | 0; walk(tx, ty, i, m, st === UP ? spdOf(S, i) : CRAWL); }
  }

  // 2 — DOWNED: a standing teammate within reach counts the revive up (the bleed-out waits meanwhile; stepping away starts it over) · the regen
  // (+ BARRIER's shield comes back a charge at a time · QUICK HANDS: a revive takes ÷ (1 + its holders) · GUARDIAN ANGEL: the reviver gets a shield)
  const second = S.tick % TICK_HZ === 0, revT = Math.floor(TROOPER.revive / (1 + teamSum(S, S.d.ttrv)));
  for (let i = 0; i < n; i++) {
    if (tst[i] === UP) {
      if (second && S.trgn[i] > 0 && S.thp[i] < S.tmhp[i]) { S.thp[i] += S.trgn[i]; if (S.thp[i] > S.tmhp[i]) S.thp[i] = S.tmhp[i]; }
      if (S.d.tshc[i] > 0 && --S.d.tshc[i] === 0 && S.d.tsh[i] < S.d.tshm[i] && ++S.d.tsh[i] < S.d.tshm[i]) S.d.tshc[i] = FX.shieldBack;
      continue;
    }
    if (tst[i] !== DOWNED) continue;
    let by = -1;
    for (let j = 0; j < n && by < 0; j++) {
      if (j === i || tst[j] !== UP || taw[j]) continue;
      const dx = tx[j] - tx[i], dy = ty[j] - ty[i];
      if (dx * dx + dy * dy <= REV2) by = j;
    }
    if (by >= 0) {
      if (++S.trv[i] >= revT) {
        tst[i] = UP; S.thp[i] = S.tmhp[i] >> 1; S.tin[i] = TROOPER.inv; S.trv[i] = 0; S.tbl[i] = 0; S.tacc[i] = 0; S.trvs[by]++;
        if (teamSum(S, S.d.ttgd) > 0) { const top = S.d.tshm[by] > 1 ? S.d.tshm[by] : 1; if (S.d.tsh[by] < top) S.d.tsh[by]++; }
      }
    } else { S.trv[i] = 0; if (++S.tbl[i] >= TROOPER.bleed) tst[i] = OUT; }
  }

  // 3 — AIM + FIRE: the lock-on while its alien lives, is in range and in sight — else the nearest alien in range and in sight (+ the
  //     second-nearest for a SPLIT BEAM). BERSERK fires faster the more it is hurt; the MINIGUN at its spin. A rate past 1,000 ‰ fires twice a tick.
  for (let i = 0; i < n; i++) {
    S.tat[i] = -1;
    const gi = S.tgun[i] >= 0 ? S.tgun[i] : 0, spin = GUN_SPIN[gi];
    if (tst[i] !== UP || taw[i] || S.alive === 0) { if (S.d.tspn[i] > 0) { S.d.tspn[i] -= S.d.tspu[i] * FX.spinFall; if (S.d.tspn[i] < 0) S.d.tspn[i] = 0; } continue; }
    let rate = S.trat[i];
    if (S.d.tber[i]) { let f = S.d.tfp[i] + Math.floor(FX.berserkFire * missing(S, i) / 100); if (f > CAPS.fire) f = CAPS.fire; rate = Math.floor(GUN_RATE[gi] * f / 100); }
    if (spin) rate = Math.floor(rate * (GUN_SPIN0[gi] + Math.floor((1000 - GUN_SPIN0[gi]) * S.d.tspn[i] / 1000)) / 1000);
    if (S.tacc[i] < 1000) S.tacc[i] += rate;   // (ready stays ready: nothing is banked)
    const x = tx[i], y = ty[i], R = S.trng[i] * FP, R2 = R * R, l = S.tls[i], split = S.d.tspl[i] > 0;
    let t = -1, t2 = -1;
    if (l >= 0) {
      if (aon[l] && S.asr[l] === S.tlq[i]) {
        const dx = ax[l] - x, dy = ay[l] - y;
        if (dx * dx + dy * dy > R2) S.tls[i] = -1; else if (ast[l] !== A_DROP && los(x, y, ax[l], ay[l])) t = l;
      } else S.tls[i] = -1;
    }
    if (split) {
      // (the two nearest it can see: the first is the target unless it is locked on — then the split beam takes the nearest other one)
      let d1 = R2 + 1, d2b = R2 + 1, b1 = -1, b2 = -1;
      for (let a = 0; a < NA; a++) {
        if (!aon[a] || ast[a] === A_DROP || a === t) continue;
        const dx = ax[a] - x, dy = ay[a] - y, d2 = dx * dx + dy * dy;
        if (d2 >= d2b || !los(x, y, ax[a], ay[a])) continue;
        if (d2 < d1) { b2 = b1; d2b = d1; b1 = a; d1 = d2; } else { b2 = a; d2b = d2; }
      }
      if (t < 0) { t = b1; t2 = b2; } else t2 = b1;
    } else if (t < 0) {
      let best = R2 + 1;
      for (let a = 0; a < NA; a++) {
        if (!aon[a] || ast[a] === A_DROP) continue;
        const dx = ax[a] - x, dy = ay[a] - y, d2 = dx * dx + dy * dy;
        if (d2 < best && los(x, y, ax[a], ay[a])) { best = d2; t = a; }
      }
    }
    S.tat[i] = t;
    if (spin) { if (t >= 0) { S.d.tspn[i] += S.d.tspu[i]; if (S.d.tspn[i] > 1000) S.d.tspn[i] = 1000; } else { S.d.tspn[i] -= S.d.tspu[i] * FX.spinFall; if (S.d.tspn[i] < 0) S.d.tspn[i] = 0; } }
    if (t < 0 || S.tacc[i] < 1000) continue;
    S.tft[i] = S.tick;
    for (let k = 0; k < SHOTS_A_TICK && S.tacc[i] >= 1000 && aon[t]; k++) { S.tacc[i] -= 1000; fireOnce(S, i, gi, t, t2); }
  }

  // 3b — THE GADGETS (gadgets() — in a wave, each BY ITSELF)
  if (ph === PH_WAVE) gadgets(S);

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
        const o = S.sow[s], hx = ax[a], hy = ay[a];
        S.slh[s] = S.asr[a];
        hitAlien(S, a, S.sdm[s], o, 0);
        onHit(S, a, o, S.sdm[s], Math.trunc(S.svx[s] * 1024 / SSUB), Math.trunc(S.svy[s] * 1024 / SSUB));
        if (S.spr[s]-- <= 0) { dead = true; if (S.d.tric[o]) ricochet(S, hx, hy, a, o, S.sdm[s], S.d.tric[o]); }
        break;
      }
    }
    S.sx[s] = x; S.sy[s] = y;
    if (dead || --S.stl[s] <= 0) {
      S.son[s] = 0;
      // (RICOCHET: a slug that went through everything it hit and still dies — at the edge of its range, in cover — bounces from where it is)
      const o = S.sow[s];
      if (!dead && S.slh[s] && S.d.tric[o]) { let ex = -1; for (let a = 0; a < NA; a++) if (aon[a] && S.asr[a] === S.slh[s]) ex = a; ricochet(S, x, y, ex, o, S.sdm[s], S.d.tric[o]); }
    }
  }

  // 4b — THE BURNS + THE BLASTS + THE ZAPS (pools())
  pools(S);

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
      // (P5 — STICKY: on a re-pick it keeps its trooper unless another is clearly nearer (d² under ¾ of its own) — two troopers about as far
      //  away never make it flip between them, sliding to and fro along a crate for ever)
      if (t < 0 || tst[t] !== UP || taw[t]) t = S.atg[a] = nearest(S, ax[a], ay[a]);
      else if ((S.tick + a) % ALIEN.think === 0) {
        const u = nearest(S, ax[a], ay[a]);
        if (u !== t) { const ex = tx[t] - ax[a], ey = ty[t] - ay[a], fx = tx[u] - ax[a], fy = ty[u] - ay[a]; if ((fx * fx + fy * fy) * 4 < (ex * ex + ey * ey) * 3) t = S.atg[a] = u; }
      }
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
        if (S.acd[a] > 0) S.acd[a]--;   // (P5: it walks a second after a blast before the next warning)
        if (d2 <= B_STOMP2) { ast[a] = A_WIND2; S.atm[a] = BRUTE.stompWind; S.avx[a] = 0; S.avy[a] = 0; }
        else if (S.acd[a] <= 0 && d2 <= B_RANGE2 && los(ax[a], ay[a], tx[t], ty[t])) { ast[a] = A_WIND; S.atm[a] = BRUTE.track + BRUTE.lock; S.apx[a] = tx[t]; S.apy[a] = ty[t]; S.avx[a] = 0; S.avy[a] = 0; }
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
        if (--S.atm[a] <= 0) { area(S, S.apx[a], S.apy[a], B_BLAST, BRUTE.dmg); ast[a] = A_REC; S.atm[a] = BRUTE.rec; S.acd[a] = BRUTE.walk; }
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
        S.tpk[i] = c;
        if (c >= 0) takeCard(S, i, c);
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
/** THE TESTS' + THE LAB's: hand trooper i card c as a pick would (the same takeCard a tick runs) */
export function giveCard(S, i, c) { takeCard(S, i, c); return S; }
/** the view's: what trooper i's pick offers in slot k → { card, rare (as dealt: a gadget it holds comes as EPIC), level (a gadget's next) } or null */
export function offerOf(S, i, k) {
  const c = S.tdl[i * PN + k];
  if (c < 0) return null;
  const held = S.tcn[i * NC + c];
  return { card: c, rare: C_GAD[c] && held > 0 ? 2 : C_RARE[c], level: C_GAD[c] ? held + 1 : 0 };
}
