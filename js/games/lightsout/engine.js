// LIGHTS OUT — THE PURE ENGINE (P1, THE NETWORK SPIKE — docs/lightsout.md "THE ENGINE"). The ONE set of rules every phone, every bot and
// THE SERVER's replay (api/_lib/lightsout.js) run: a fixed 20 ticks a second, INTEGERS ONLY (fixed point, 256 sub-units a point), no
// Math.random, no Date.now, no frame time, no float trig — a direction is one of 16 from an integer table. PURE + CROSS-ENGINE SAFE:
// it imports the tuning + the dice and NOTHING ELSE (no view, no DOM, no database). ZERO GARBAGE IN A TICK: the whole world lives in
// typed arrays made once (createState); stepInto() writes into them and allocates nothing.
// THE SPIKE's RULES (simple, not final — P3 writes the real ones): troopers move, auto-aim at the nearest alien in range (a lock-on
// overrides), auto-fire the one test gun; aliens beam down at 3 points from the seed, chase the nearest standing trooper in a straight
// line (sliding on the boxes), hurt on touch; DOWNED → 15 s to bleed out, a teammate beside you 3 s = back at half health; solo = one
// SECOND WIND; waves grow, a short breather between; the run is over when nobody stands (or at THE CEILING, 30:00).
import { FP, TICK_HZ, ARENA, BOXES, BEAMS, STARTS, MAX_TROOPERS, TROOPER, SHOT, ALIEN, WAVE, CEILING_TICKS } from './tuning.js';
import { seedRng, nextRng } from './rng.js';

/** THE 16 DIRECTIONS (× 1024): the integer table — never Math.cos in the rules. 0 = +x, 4 = +y (down the screen), clockwise on screen */
export const DIRS = 16, STOP = 16;
export const DX = Object.freeze([1024, 946, 724, 392, 0, -392, -724, -946, -1024, -946, -724, -392, 0, 392, 724, 946]);
export const DY = Object.freeze([0, 392, 724, 946, 1024, 946, 724, 392, 0, -392, -724, -946, -1024, -946, -724, -392]);
const DXI = Int32Array.from(DX), DYI = Int32Array.from(DY);

/**
 * THE INPUT = ONE BYTE a player a tick: move × 15 + lock. move = a direction 0 … 15, or 16 = stop. lock = 0 (nothing) or 1 … 14 — HALF a
 * lock-on id: one byte can not hold 17 moves × the alien pool, so a lock-on is TWO TICKS wide (14 × 14 = 196 ids): the first tick's
 * half, then the next tick's. id = an alien's slot (0 … 194) or LOCK_RELEASE (195 = back to auto-aim). A half with no second half
 * right behind it is dropped. 255 (the one unused value) = stop.
 */
export const LOCK_BASE = 14, LOCK_RELEASE = LOCK_BASE * LOCK_BASE - 1;
export const STOP_BYTE = STOP * 15;
export const packInput = (move, half = 0) => (move >= 0 && move < DIRS ? move : STOP) * 15 + half;
/** a lock-on id → its two halves (the VIEW's helper — it allocates; never called from a tick) */
export const lockHalves = id => [1 + Math.floor(id / LOCK_BASE), 1 + (id % LOCK_BASE)];

/** a trooper's state · why a run ended */
export const UP = 0, DOWNED = 1, OUT = 2;
export const CAUSE_DOWN = 1, CAUSE_CAP = 2;
export const causeName = c => (c === CAUSE_DOWN ? 'down' : c === CAUSE_CAP ? 'cap' : '');

// (every number below: tuning.js, turned into sub-units a tick ONCE at load — integers)
const AW = ARENA.w * FP, AH = ARENA.h * FP;
const NB = BOXES.length * 4, BX = new Int32Array(NB);
for (let b = 0; b < BOXES.length; b++) { const [x, y, w, h] = BOXES[b]; BX[b * 4] = x * FP; BX[b * 4 + 1] = y * FP; BX[b * 4 + 2] = (x + w) * FP; BX[b * 4 + 3] = (y + h) * FP; }
const TR = TROOPER.r * FP, TSPD = Math.floor(TROOPER.speed * FP / TICK_HZ), RANGE2 = (TROOPER.range * FP) * (TROOPER.range * FP), REV2 = (TROOPER.reviveR * FP) * (TROOPER.reviveR * FP);
const SSPD = Math.floor(SHOT.speed * FP / TICK_HZ), HIT = (SHOT.r + ALIEN.r) * FP, HIT2 = HIT * HIT;
const AR = ALIEN.r * FP, TOUCH = (ALIEN.r + TROOPER.r + 2) * FP, TOUCH2 = TOUCH * TOUCH;
const NA = ALIEN.max, NS = SHOT.max;

/** the whole world, made ONCE (typed arrays — a tick never allocates). Read it, never write it from outside the engine. */
export function createState() {
  const T = MAX_TROOPERS;
  return {
    tick: 0, over: 0, cause: 0, n: 0, rng: 0,
    wave: 0, phase: 0, left: 0, cd: 0, alive: 0, kills: 0, serial: 0, acur: 0, scur: 0,
    // the troopers
    tx: new Int32Array(T), ty: new Int32Array(T), thp: new Int32Array(T), tst: new Int32Array(T), tbl: new Int32Array(T), trv: new Int32Array(T),
    tcd: new Int32Array(T), tls: new Int32Array(T), tlq: new Int32Array(T), tpd: new Int32Array(T), tin: new Int32Array(T), tsw: new Int32Array(T),
    tdir: new Int32Array(T), tkl: new Int32Array(T),
    // the aliens (a pool)
    aon: new Uint8Array(NA), ax: new Int32Array(NA), ay: new Int32Array(NA), ahp: new Int32Array(NA), asr: new Int32Array(NA), acd: new Int32Array(NA),
    asp: new Int32Array(NA), avx: new Int32Array(NA), avy: new Int32Array(NA),
    // the shots (a pool)
    son: new Uint8Array(NS), sx: new Int32Array(NS), sy: new Int32Array(NS), svx: new Int32Array(NS), svy: new Int32Array(NS), stl: new Int32Array(NS), sow: new Int32Array(NS),
  };
}

/** a run begins: `seed` (a uint32 — the match's), `n` troopers (1 … 4) */
export function resetState(S, seed, n) {
  S.tick = 0; S.over = 0; S.cause = 0; S.n = Math.max(1, Math.min(MAX_TROOPERS, n | 0)); S.rng = seedRng(seed);
  S.wave = 0; S.phase = 0; S.left = 0; S.cd = WAVE.first; S.alive = 0; S.kills = 0; S.serial = 0; S.acur = 0; S.scur = 0;
  for (let i = 0; i < MAX_TROOPERS; i++) {
    const on = i < S.n;
    S.tx[i] = STARTS[i][0] * FP; S.ty[i] = STARTS[i][1] * FP; S.thp[i] = on ? TROOPER.hp : 0; S.tst[i] = on ? UP : OUT; S.tbl[i] = 0; S.trv[i] = 0;
    S.tcd[i] = 0; S.tls[i] = -1; S.tlq[i] = 0; S.tpd[i] = 0; S.tin[i] = 0; S.tsw[i] = S.n === 1 ? TROOPER.secondWind : 0; S.tdir[i] = 12; S.tkl[i] = 0;
  }
  S.aon.fill(0); S.ax.fill(0); S.ay.fill(0); S.ahp.fill(0); S.asr.fill(0); S.acd.fill(0); S.asp.fill(0); S.avx.fill(0); S.avy.fill(0);
  S.son.fill(0); S.sx.fill(0); S.sy.fill(0); S.svx.fill(0); S.svy.fill(0); S.stl.fill(0); S.sow.fill(0);
  return S;
}

/** the whole-number square root (exact whatever Math.sqrt rounds to: corrected with integer checks) */
function isqrt(n) {
  let r = Math.floor(Math.sqrt(n));
  while (r * r > n) r--;
  while ((r + 1) * (r + 1) <= n) r++;
  return r;
}

/** a body moves (one axis, then the other): the arena's edge stops it, a box stops that axis only — it SLIDES */
function moveBody(xs, ys, i, dx, dy, r) {
  let x = xs[i], y = ys[i];
  if (dx !== 0) {
    let nx = x + dx;
    if (nx < r) nx = r; else if (nx > AW - r) nx = AW - r;
    for (let b = 0; b < NB; b += 4) if (nx + r > BX[b] && nx - r < BX[b + 2] && y + r > BX[b + 1] && y - r < BX[b + 3]) nx = dx > 0 ? BX[b] - r : BX[b + 2] + r;
    x = nx;
  }
  if (dy !== 0) {
    let ny = y + dy;
    if (ny < r) ny = r; else if (ny > AH - r) ny = AH - r;
    for (let b = 0; b < NB; b += 4) if (x + r > BX[b] && x - r < BX[b + 2] && ny + r > BX[b + 1] && ny - r < BX[b + 3]) ny = dy > 0 ? BX[b + 1] - r : BX[b + 3] + r;
    y = ny;
  }
  xs[i] = x; ys[i] = y;
}
/** a trooper WALKS one tick in direction m (0 … 15) — the one piece of code that moves a trooper (the tick's, and moveTrooper's below) */
function walk(xs, ys, i, m) {
  moveBody(xs, ys, i, Math.trunc(TSPD * DXI[m] / 1024), Math.trunc(TSPD * DYI[m] / 1024), TR);
}
/**
 * A TROOPER's MOVE ALONE, from an input byte (P2 — THE INSTANT OWN TROOPER, feel.js): the VIEW re-applies a player's own pending inputs
 * on a scratch copy with THE SAME code a tick runs — no rule is forked. `xs` / `ys` = any Int32Array pair (never the world's own).
 */
export function moveTrooper(xs, ys, i, b) {
  const m = b >= 255 ? STOP : Math.floor(b / 15);
  if (m < DIRS) walk(xs, ys, i, m);
}
const inBox = (x, y) => { for (let b = 0; b < NB; b += 4) if (x > BX[b] && x < BX[b + 2] && y > BX[b + 1] && y < BX[b + 3]) return true; return false; };

/** a trooper is hit: at 0 → DOWNED (solo: the one SECOND WIND first) */
function hurt(S, i, dmg) {
  S.thp[i] -= dmg;
  if (S.thp[i] > 0) return;
  if (S.tsw[i] > 0) { S.tsw[i]--; S.thp[i] = TROOPER.reviveHp; S.tin[i] = TROOPER.inv; return; }
  S.thp[i] = 0; S.tst[i] = DOWNED; S.tbl[i] = 0; S.trv[i] = 0; S.tls[i] = -1; S.tpd[i] = 0;
}

/**
 * ONE TICK, written INTO the state (zero garbage). `inp` = one byte a seat (a Uint8Array of ≥ S.n — a seat with nothing to say sends
 * STOP_BYTE). A run that is over does not move.
 */
export function stepInto(S, inp) {
  if (S.over) return S;
  const n = S.n, tx = S.tx, ty = S.ty, tst = S.tst, aon = S.aon, ax = S.ax, ay = S.ay;

  // 1 — THE TROOPERS: the byte → a lock-on half + a move
  for (let i = 0; i < n; i++) {
    if (S.tin[i] > 0) S.tin[i]--;
    if (tst[i] !== UP) continue;
    const b = inp[i], m = b >= 255 ? STOP : Math.floor(b / 15), half = b >= 255 ? 0 : b % 15;
    if (half) {
      if (S.tpd[i]) {
        const id = (S.tpd[i] - 1) * LOCK_BASE + (half - 1);
        S.tpd[i] = 0;
        if (id === LOCK_RELEASE) S.tls[i] = -1;
        else if (id < NA && aon[id]) { S.tls[i] = id; S.tlq[i] = S.asr[id]; }
      } else S.tpd[i] = half;
    } else S.tpd[i] = 0;
    if (m < DIRS) { S.tdir[i] = m; walk(tx, ty, i, m); }
  }

  // 2 — DOWNED: a standing teammate beside you counts the revive up (the bleed-out waits meanwhile); alone, the 15 s run
  for (let i = 0; i < n; i++) {
    if (tst[i] !== DOWNED) continue;
    let near = false;
    for (let j = 0; j < n && !near; j++) {
      if (j === i || tst[j] !== UP) continue;
      const dx = tx[j] - tx[i], dy = ty[j] - ty[i];
      near = dx * dx + dy * dy <= REV2;
    }
    if (near) {
      if (++S.trv[i] >= TROOPER.revive) { tst[i] = UP; S.thp[i] = TROOPER.reviveHp; S.tin[i] = TROOPER.inv; S.trv[i] = 0; S.tbl[i] = 0; S.tcd[i] = 0; }
    } else { S.trv[i] = 0; if (++S.tbl[i] >= TROOPER.bleed) tst[i] = OUT; }
  }

  // 3 — AIM + FIRE: the lock-on while its alien lives and is in range, else the nearest alien in range (a tie → the lower slot)
  for (let i = 0; i < n; i++) {
    if (tst[i] !== UP) continue;
    if (S.tcd[i] > 0) { S.tcd[i]--; continue; }
    let t = -1, best = RANGE2 + 1;
    const l = S.tls[i];
    if (l >= 0) {
      if (aon[l] && S.asr[l] === S.tlq[i]) { const dx = ax[l] - tx[i], dy = ay[l] - ty[i]; if (dx * dx + dy * dy <= RANGE2) t = l; }
      else S.tls[i] = -1;
    }
    if (t < 0) for (let a = 0; a < NA; a++) {
      if (!aon[a]) continue;
      const dx = ax[a] - tx[i], dy = ay[a] - ty[i], d2 = dx * dx + dy * dy;
      if (d2 < best) { best = d2; t = a; }
    }
    if (t < 0) continue;
    let s = -1;
    for (let k = 0; k < NS; k++) { const c = (S.scur + k) % NS; if (!S.son[c]) { s = c; break; } }
    if (s < 0) continue;
    S.scur = (s + 1) % NS;
    const dx = ax[t] - tx[i], dy = ay[t] - ty[i], d = isqrt(dx * dx + dy * dy) || 1;
    S.son[s] = 1; S.sx[s] = tx[i]; S.sy[s] = ty[i]; S.svx[s] = Math.trunc(dx * SSPD / d); S.svy[s] = Math.trunc(dy * SSPD / d); S.stl[s] = SHOT.ttl; S.sow[s] = i;
    S.tcd[i] = TROOPER.fireCd;
  }

  // 4 — THE SHOTS: fly, die at the edge / in a box / of age, hit the first alien they touch (the lower slot)
  for (let s = 0; s < NS; s++) {
    if (!S.son[s]) continue;
    const x = S.sx[s] + S.svx[s], y = S.sy[s] + S.svy[s];
    S.sx[s] = x; S.sy[s] = y;
    if (--S.stl[s] <= 0 || x < 0 || x > AW || y < 0 || y > AH || inBox(x, y)) { S.son[s] = 0; continue; }
    for (let a = 0; a < NA; a++) {
      if (!aon[a]) continue;
      const dx = ax[a] - x;
      if (dx > HIT || dx < -HIT) continue;
      const dy = ay[a] - y;
      if (dx * dx + dy * dy > HIT2) continue;
      S.son[s] = 0;
      if ((S.ahp[a] -= SHOT.dmg) <= 0) { aon[a] = 0; S.alive--; S.kills++; S.tkl[S.sow[s]]++; }
      break;
    }
  }

  // 5 — THE ALIENS: re-pick a direction every few ticks (the nearest STANDING trooper, one of 16), move, touch
  for (let a = 0; a < NA; a++) {
    if (!aon[a]) continue;
    if ((S.tick + a) % ALIEN.think === 0) {
      let t = -1, best = 0;
      for (let i = 0; i < n; i++) {
        if (tst[i] !== UP) continue;
        const dx = tx[i] - ax[a], dy = ty[i] - ay[a], d2 = dx * dx + dy * dy;
        if (t < 0 || d2 < best) { best = d2; t = i; }
      }
      if (t >= 0) {
        const dx = tx[t] - ax[a], dy = ty[t] - ay[a];
        let d = 0, top = dx * DXI[0] + dy * DYI[0];
        for (let k = 1; k < DIRS; k++) { const v = dx * DXI[k] + dy * DYI[k]; if (v > top) { top = v; d = k; } }
        S.avx[a] = Math.trunc(S.asp[a] * DXI[d] / 1024); S.avy[a] = Math.trunc(S.asp[a] * DYI[d] / 1024);
      }
    }
    moveBody(ax, ay, a, S.avx[a], S.avy[a], AR);
    if (S.acd[a] > 0) { S.acd[a]--; continue; }
    for (let i = 0; i < n; i++) {
      if (tst[i] !== UP || S.tin[i] > 0) continue;
      const dx = tx[i] - ax[a], dy = ty[i] - ay[a];
      if (dx * dx + dy * dy > TOUCH2) continue;
      hurt(S, i, ALIEN.touch); S.acd[a] = ALIEN.hitCd;
      break;
    }
  }

  // 6 — THE WAVES: a breather, then the wave's aliens beam down one by one (the pool full → they wait), then the next breather
  if (S.phase === 0) {
    if (--S.cd <= 0) { S.wave++; S.left = WAVE.base + WAVE.grow * (S.wave - 1); S.phase = 1; S.cd = 0; }
  } else if (S.left > 0) {
    if (S.cd > 0) S.cd--;
    else if (S.alive < NA) {
      let a = -1;
      for (let k = 0; k < NA; k++) { const c = (S.acur + k) % NA; if (!aon[c]) { a = c; break; } }
      S.acur = (a + 1) % NA;
      let r = S.rng = nextRng(S.rng);
      const beam = BEAMS[r % BEAMS.length];
      r = S.rng = nextRng(r);
      const jx = (r % 25) - 12, jy = ((r >>> 8) % 25) - 12, w = S.wave - 1, sp = Math.min(ALIEN.speedMax, ALIEN.speed + ALIEN.speedPer * w);
      aon[a] = 1; ax[a] = (beam[0] + jx) * FP; ay[a] = (beam[1] + jy) * FP; S.ahp[a] = ALIEN.hp + ALIEN.hpPer * w; S.asr[a] = ++S.serial; S.acd[a] = 0;
      S.asp[a] = Math.floor(sp * FP / TICK_HZ); S.avx[a] = 0; S.avy[a] = 0;
      S.alive++; S.left--; S.cd = Math.max(WAVE.gapMin, WAVE.gap - (w >> 1));
    }
  } else if (S.alive === 0) { S.phase = 0; S.cd = WAVE.breather; }

  // 7 — THE END: nobody stands (downed counts as not standing: "the run is over when all are down"), or THE CEILING
  S.tick++;
  let up = false;
  for (let i = 0; i < n; i++) if (tst[i] === UP) { up = true; break; }
  if (!up) { S.over = 1; S.cause = CAUSE_DOWN; } else if (S.tick >= CEILING_TICKS) { S.over = 1; S.cause = CAUSE_CAP; }
  return S;
}

/** THE STATE HASH: one cheap integer over everything the rules read (the desync alarm compares it every 10 ticks) */
export function hashOf(S) {
  let h = 0x811c9dc5 | 0;
  h = Math.imul(h ^ S.tick, 16777619); h = Math.imul(h ^ S.over, 16777619); h = Math.imul(h ^ S.cause, 16777619); h = Math.imul(h ^ S.n, 16777619);
  h = Math.imul(h ^ S.rng, 16777619); h = Math.imul(h ^ S.wave, 16777619); h = Math.imul(h ^ S.phase, 16777619); h = Math.imul(h ^ S.left, 16777619);
  h = Math.imul(h ^ S.cd, 16777619); h = Math.imul(h ^ S.alive, 16777619); h = Math.imul(h ^ S.kills, 16777619); h = Math.imul(h ^ S.serial, 16777619);
  h = Math.imul(h ^ S.acur, 16777619); h = Math.imul(h ^ S.scur, 16777619);
  for (let i = 0; i < S.n; i++) {
    h = Math.imul(h ^ S.tx[i], 16777619); h = Math.imul(h ^ S.ty[i], 16777619); h = Math.imul(h ^ S.thp[i], 16777619); h = Math.imul(h ^ S.tst[i], 16777619);
    h = Math.imul(h ^ S.tbl[i], 16777619); h = Math.imul(h ^ S.trv[i], 16777619); h = Math.imul(h ^ S.tcd[i], 16777619); h = Math.imul(h ^ S.tls[i], 16777619);
    h = Math.imul(h ^ S.tlq[i], 16777619); h = Math.imul(h ^ S.tpd[i], 16777619); h = Math.imul(h ^ S.tin[i], 16777619); h = Math.imul(h ^ S.tsw[i], 16777619);
    h = Math.imul(h ^ S.tdir[i], 16777619); h = Math.imul(h ^ S.tkl[i], 16777619);
  }
  for (let a = 0; a < NA; a++) {
    if (!S.aon[a]) continue;
    h = Math.imul(h ^ a, 16777619); h = Math.imul(h ^ S.ax[a], 16777619); h = Math.imul(h ^ S.ay[a], 16777619); h = Math.imul(h ^ S.ahp[a], 16777619);
    h = Math.imul(h ^ S.asr[a], 16777619); h = Math.imul(h ^ S.acd[a], 16777619); h = Math.imul(h ^ S.asp[a], 16777619); h = Math.imul(h ^ S.avx[a], 16777619); h = Math.imul(h ^ S.avy[a], 16777619);
  }
  for (let s = 0; s < NS; s++) {
    if (!S.son[s]) continue;
    h = Math.imul(h ^ s, 16777619); h = Math.imul(h ^ S.sx[s], 16777619); h = Math.imul(h ^ S.sy[s], 16777619); h = Math.imul(h ^ S.svx[s], 16777619);
    h = Math.imul(h ^ S.svy[s], 16777619); h = Math.imul(h ^ S.stl[s], 16777619); h = Math.imul(h ^ S.sow[s], 16777619);
  }
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12;
  return h >>> 0;
}
