// BOT BLITZ — THE SWARM (docs/botblitz.md "THE SWARM"): the bodies. DECORATION ONLY — nothing here is read by the rules. They stand in a loose pack, rows further
// apart than files (a camera behind them sees their feet + the gaps), round the army's centre, each on its own soft spring (so the army flows like liquid), pushed
// apart by their neighbours. THE SHAPE IS THE RULES' OWN (army.js: leftOf, rightOf, halfLength): the side that touches a rail is squashed against it. New bots RUN
// IN from the gate; lost ones leave over the rail on the side that took the hit. Places are the army's own: x across the lane, f ahead of the centre (units).
// THE LEADER (P3C) is the first place, always exactly at the centre: leader.js draws him, the drones stand round the HOLE he needs, none ever comes nearer.
// Typed arrays made once: a step makes nothing.
import { BAR, WIDE, LANE_HALF, LONG as LONG_P, FP, ROCK_V, TICK_HZ } from './tuning.js';
import { halfWidth, halfLength, leftOf, rightOf } from './army.js';

export const CAP = 640, BOLTS = 96;
/** THE BODIES DRAWN for a count: one a bot up to TWELVE, then about one for every three — the owner: they must read as robots with clear gaps, so the crowd is
 *  drawn with fewer, bigger bots (187 at 500 and past it, where the column has long left the picture; the number under the army is the truth) */
const FULL = 500;
export const bodiesOf = n => (n <= 12 ? Math.max(0, n) : 12 + Math.floor((Math.min(n, FULL) - 12) * 0.36));
export const MOST = bodiesOf(FULL);
/** THE COLUMN (P4B): so many bodies are the shape of WIDE bots round the leader — what the rules can hit; every one more stands in the TAIL behind it (tailSlots) */
export const PACK = bodiesOf(WIDE);
/** the hole round the leader (half its width, half its length, units: leader.js draws him in it) */
export const HOLE_X = 0.88, HOLE_F = 0.84;
/** the guns as they LOOK: shots a second a firing column · the bolt's size (wide, long) · how much of the front lights up */
export const FIRE = Object.freeze([{ rate: 4.6, w: 1.7, l: 0.7, k: 1.15 }, { rate: 8, w: 1.25, l: 1.1, k: 1 }, { rate: 13.5, w: 0.86, l: 1.5, k: 0.9 }].map(Object.freeze));
const LANE = LANE_HALF / FP - 0.2, GAP = 0.56, ROW = 0.74, LONG = LONG_P / 100;
/** the pack: `n` places round (0, 0), nearest first — [x0, f0, x1, f1 …]; longer than wide */
export function packSlots(n = MOST, gap = GAP, row = ROW) {
  const L = lattice(gap, row), out = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { out[i * 2] = L[i][0]; out[i * 2 + 1] = L[i][1]; }
  return out;
}
/** every place of the one grid they all stand on (rows + files, each a little off), nearest the middle first: [x, f, how far out, file, row] */
function lattice(gap, row) {
  const L = [], r = 14;
  let k = 1;
  const rnd = () => { k = (k * 16807) % 2147483647; return k / 2147483647 - 0.5; };
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    const x = (i + (j & 1) * 0.5) * gap + rnd() * gap * 0.26, f = j * row + rnd() * row * 0.34;
    // (a soft, uneven edge: never a drawn circle)
    const an = Math.atan2(f, x), e = 1 + 0.07 * Math.sin(an * 3 + 0.8) + 0.05 * Math.sin(an * 5 + 2.1) + rnd() * 0.1;
    L.push([x, f, (x * x + (f / LONG) * (f / LONG)) * e, (i + (j & 1) * 0.5) * gap, j]);
  }
  return L.sort((a, b) => a[2] - b[2]);
}
/** THE TAIL's places (P4C: no hole behind the crowd): the SAME grid goes on — every place of it from his own row back that the crowd has not taken, as wide as the crowd at its widest: first its two shoulders
 *  fill up, then row after row straight back, in step with the rows in front of them — [x as a share of the half width, f in units] … */
export function tailSlots(n = MOST - PACK) {
  const W = halfWidth(WIDE) / FP, out = new Float32Array(n * 2), took = new Set(); let k = 0, q = 7;
  const rnd = () => { q = (q * 16807) % 2147483647; return q / 2147483647 - 0.5; };
  for (const p of lattice(GAP, ROW).slice(0, PACK)) took.add(`${p[3].toFixed(2)} ${p[4]}`);
  for (let j = 0; k < n; j--) { const L = []; for (let i = -9; i <= 9; i++) { const x = (i + (j & 1) * 0.5) * GAP; if (Math.abs(x) < W - 0.12 && !took.has(`${x.toFixed(2)} ${j}`)) L.push(x); }
    L.sort((a, b) => Math.abs(a) - Math.abs(b)); for (const x of L) if (k < n) { out[k * 2] = (x + rnd() * GAP * 0.22) / W; out[k * 2 + 1] = j * ROW + rnd() * ROW * 0.24; k++; } }
  return out;
}
export const IN = 0, COMING = 1, GONE = 2, EXTRA = 3, LIFTED = 4, WALLED = 5;
/** THE ARMY SAVES YOU (P4B): the wall they pile up into, before him: bots a row · rows · from one to the next (units) · how far before him · how much bigger they stand there */
export const PILE = Object.freeze({ m: 7, rows: 5, dx: 0.6, dy: 0.56, f: 1.35, k: 1.45 });
/** a body's flash from here on = it glows WHITE (botmesh.js) */
export const WHITE_HOT = 3.7;
/** how the lost leave: over a gate's rail · up a beam · thrown out from a point (a stomp, a crowd) · sliced off: what stands furthest outside a laser gate's gap */
export const BY_SIDE = 0, BY_BEAM = 1, BY_POINT = 2, BY_CUT = 3, BY_BURN = 4, BY_FAN = 5;   // (P4C, HIS LASERS: inside his beam · outside the gap between his two — they glow white, then they fall)

/** createSwarm({ P, F }) — P / F = the mesh's own arrays (botmesh.js: x, y, ahead, phase · turn, size, flash, tumble) */
export function createSwarm({ P, F, size, onLost = null, onShot = null }) {
  const SL = packSlots(PACK), TL = tailSlots();
  // (THE TAIL FOLLOWS HIM: each of its rows behind the crowd's own end goes where he went — his places by how far the rocks have rolled past him since: so what he went round is never swung through)
  const PATH = 512, pD = new Float32Array(PATH), pX = new Float32Array(PATH), STEPS = 30, SPAN = 0.5, wayX = new Float32Array(STEPS + 1), wayL = new Float32Array(STEPS + 1), wayR = new Float32Array(STEPS + 1), HEAD = 2.9, SHEAR = 0.5;   // (SHEAR, P4C: so far at most a row stands aside of the one half a unit before it — however hard he swings, the army never tears)
  let pN = 0, gone = 0;
  // (NO WAY BACK, P4J: the concrete is one more edge of the road from `r0` to `r1` ahead of the centre: `ea`, `eb` = the road he has now, `es` = his half, 0 before it is fixed; P4K: `cw` = half the wall's width once it stands beside him: whoever is still next to it as he comes out never walks through it; `bh`, `bl` = the big block at its near end: half as wide, how long)
  const RAIL = LANE_HALF / FP, NEXT = BAR.half / FP + 0.2; let ea = -RAIL, eb = RAIL, r0 = 1e9, r1 = 1e9, es = 0, cw = 0, bh = 0, bl = 0;
  const inside = q => es !== 0 && q > r0 && q < r1, edges = q => { const on = inside(q); EG[0] = on && es > 0 ? cw || ea : -RAIL; EG[1] = on && es < 0 ? (cw ? -cw : eb) : RAIL; return EG; }, EG = [0, 0];
  function lay(at) { pN = 0; gone = 0; pX.fill(at); pD.fill(-1e9); wayX.fill(at); }
  function way(ax, n0) {
    let i = pN - 1, seen = 1; for (let j = 0; j <= STEPS; j++) { const D = gone - Math.max(0, j * SPAN - HEAD); while (seen < PATH - 1 && i > 0 && pD[i & (PATH - 1)] > D) { i--; seen++; } const X0 = i < 0 ? ax : pX[i & (PATH - 1)], P0 = j ? wayX[j - 1] : ax, X = Math.max(P0 - SHEAR, Math.min(P0 + SHEAR, X0)); wayX[j] = X; const E = edges(-j * SPAN); wayL[j] = leftOf(n0, X * FP, E[0] * FP) / FP; wayR[j] = rightOf(n0, X * FP, E[1] * FP) / FP; }
  }
  const x = new Float32Array(CAP), f = new Float32Array(CAP), y = new Float32Array(CAP), vx = new Float32Array(CAP), vf = new Float32Array(CAP), vy = new Float32Array(CAP);
  const ph = new Float32Array(CAP), lag = new Float32Array(CAP), age = new Float32Array(CAP), wait = new Float32Array(CAP), fl = new Float32Array(CAP), spin = new Float32Array(CAP), big = new Float32Array(CAP);
  const slot = new Int16Array(CAP), st = new Uint8Array(CAP);
  let n = 0, pack = 0, total = 0, seed = 12345, cx = 0, press = 0, squash = 1, trail = 0, turn = 0, turnTo = Math.PI, kin = 1, shots = 0, owed = 0, one = 0, whole = false, size1 = 1;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  // the grid the neighbours are found in (0.56 a cell)
  const GX = 19, GF = 42, CELL = 0.56, BACK = 14.4, head = new Int16Array(GX * GF), next = new Int16Array(CAP);
  const free = new Uint8Array(MOST), score = new Float32Array(CAP), order = [];
  // the front: the two foremost bodies of every column of the army's width
  const COLS = 24, F1 = new Int16Array(COLS), F2 = new Int16Array(COLS), front = new Int16Array(COLS * 2 + 1);
  let fronts = 0, piled = 0; const wx = new Float32Array(CAP), wf = new Float32Array(CAP), wq = new Float32Array(CAP);

  function add(state, sx, sf, s) {
    if (n >= CAP) return -1;
    const i = n++;
    x[i] = sx; f[i] = sf; y[i] = 0; vx[i] = vf[i] = vy[i] = 0; ph[i] = rnd() * 6.283; lag[i] = 0.95 + rnd() * 0.1; age[i] = 0; wait[i] = 0; fl[i] = 0; spin[i] = 0; big[i] = 0.93 + rnd() * 0.14; slot[i] = s; st[i] = state;
    return i;
  }
  function drop(i) {
    const j = --n;
    if (i === j) return;
    x[i] = x[j]; f[i] = f[j]; y[i] = y[j]; vx[i] = vx[j]; vf[i] = vf[j]; vy[i] = vy[j]; ph[i] = ph[j]; lag[i] = lag[j]; age[i] = age[j]; wait[i] = wait[j]; fl[i] = fl[j]; spin[i] = spin[j]; big[i] = big[j]; slot[i] = slot[j]; st[i] = st[j];
  }
  /** the drones' SPREAD: as many as there are, round the leader's hole, fill the rules' own width (a few stand a little wider: they need the room) · their SIZE: always about the same, so he is 2.2 to 2.5 of them */
  const kinOf = () => { const hw = halfWidth(Math.max(1, total)) / FP; return Math.max(0.86, Math.sqrt(Math.max(0, hw * hw - HOLE_X * HOLE_X)) / (Math.sqrt(Math.max(1, Math.min(PACK, pack)) * GAP * ROW / (Math.PI * LONG)) + 0.2)); }, sizeOf = () => Math.max(0.95, Math.min(1.05, kinOf() + 0.03));
  /** a place in the pack → the same place with the leader's hole in the middle: what stood there moves out, far out nothing moves (the crowd stays as dense) */
  const RD = [0, 0], round = (u, v) => { const a = u / HOLE_X, b = v / HOLE_F, r = a * a + b * b, k = r > 1e-4 ? Math.sqrt((r + 1) / r) : 0; RD[0] = k ? u * k : HOLE_X; RD[1] = v * k; return RD; };
  /** the army stands at once (a run's start, a jump of the lab's): `m` bodies in their places */
  function stand(m, at = 0) {
    n = 0; total = Math.max(0, m); pack = bodiesOf(total); kin = kinOf(); size1 = sizeOf(); cx = at; press = trail = 0; squash = 1; one = 0; whole = false; lay(at);
    for (let s = PACK; s < pack; s++) add(IN, at + TL[(s - PACK) * 2] * halfWidth(total) / FP, TL[(s - PACK) * 2 + 1], s);
    for (let s = 0; s < Math.min(PACK, pack); s++) { const p = round(SL[s * 2] * kin, SL[s * 2 + 1] * kin); add(IN, at + (s ? p[0] : 0), s ? p[1] : 0, s); }
  }
  /** new bots pour out of a gate (its middle `gx`, half its width `gw`, at the army's centre line): `to` = the army's count now; `spray` more that only
   *  join the crowd (the count is past the bodies: the burst is seen all the same) */
  function grow(to, gx, gw, spray = 0, gf = 0, high = 0) {
    const m = bodiesOf(to), born = m - pack; total = Math.max(total, to);
    const come = (s, k, all, state) => { const i = add(state, gx + (rnd() * 2 - 1) * gw, gf + 0.1 + rnd() * (gf || high ? 0.8 : 0.15), s); if (i >= 0) { y[i] = high * (0.6 + 0.4 * rnd()); wait[i] = all > 1 ? 0.34 * k / all : 0; vx[i] = (rnd() - 0.5) * 5; vf[i] = 5 + rnd() * 5; vy[i] = 2.2 + rnd() * 2.4; } };
    for (let s = pack; s < m; s++) come(s, s - pack, born, COMING);
    pack = Math.max(pack, m);
    for (let k = 0; k < spray; k++) come(Math.floor(rnd() * pack), k, spray, EXTRA);
  }
  /** the × burst: everybody is kicked outward from the army's middle, `k` hard; the springs bring them back */
  function kick(k) { for (let i = 0; i < n; i++) if (st[i] === IN) { const dx = x[i] - cx, d = Math.sqrt(dx * dx + f[i] * f[i]) + 0.4; vx[i] += dx / d * k; vf[i] += f[i] / d * k; vy[i] = 0; } }
  /** where the bodies' own middle is (across) */
  function mid() { let m = 0, k = 0; for (let i = 0; i < n; i++) if (st[i] === IN) { m += x[i]; k++; } return k ? m / k : cx; }
  function fling(i, side, k) {
    st[i] = GONE; age[i] = 0; wait[i] = k; slot[i] = -1;
    vx[i] = side * (3.6 + rnd() * 4.6); vf[i] = 1.5 + rnd() * 3.5; vy[i] = 3.4 + rnd() * 3.2; spin[i] = -side * (5 + rnd() * 8);
  }
  /** gone up a beam at `px`, or thrown out from (px, pf) */
  function leave(i, how, side, px, pf, k) {
    if (how === BY_SIDE) { fling(i, side, k); return; }
    if (how >= BY_BURN) { fling(i, x[i] > px ? 1 : -1, 0.1 + k * 0.4); vx[i] *= 0.45; vf[i] *= 0.4; vy[i] *= 0.7; fl[i] = WHITE_HOT + 1.2; return; }
    if (how === BY_CUT) { fling(i, x[i] > px ? 1 : -1, k * 0.5); fl[i] = -1; return; }   // (−1 = drawn red: what you see leave is what you lost)
    st[i] = how === BY_BEAM ? LIFTED : GONE; age[i] = 0; wait[i] = 0; slot[i] = -1;
    if (how === BY_BEAM) { vx[i] = px - x[i]; vf[i] = 0; vy[i] = 1.5 + rnd() * 1.5; spin[i] = (rnd() - 0.5) * 7; return; }
    const dx = x[i] - px, df = f[i] - pf, d = Math.sqrt(dx * dx + df * df) + 0.3, q = 4 + rnd() * 5;
    vx[i] = dx / d * q; vf[i] = df / d * q * 0.7 - 1; vy[i] = 3 + rnd() * 4; spin[i] = (rnd() - 0.5) * 16;
  }
  /** the army shrinks to `to`: the bodies nearest the hit go — `how` BY_SIDE: `side` −1 left · 1 right, the front, over that rail; else nearest to (px, pf).
   *  `show` = at least so many are SEEN leaving */
  function shrink(to, side, show = 0, how = BY_SIDE, px = 0, pf = 0) {
    const m = bodiesOf(to); total = Math.max(0, to);
    let lose = pack - m, extras = 0;
    order.length = 0;
    for (let i = 0; i < n; i++) if (st[i] !== GONE && st[i] !== LIFTED && (slot[i] || st[i] === EXTRA || to < 1)) { score[i] = st[i] === EXTRA ? 1e3 : how === BY_SIDE ? (x[i] - cx) * side + f[i] * 0.55 : how === BY_CUT || how === BY_FAN ? Math.abs(x[i] - px) - pf : how === BY_BURN ? pf - Math.abs(x[i] - px) : -((x[i] - px) * (x[i] - px) + (f[i] - pf) * (f[i] - pf)); if (st[i] === EXTRA) extras++; order.push(i); }
    // (a few lost to a crowd or a beam, ten times a second: only those few are looked for — the army is never sorted for them)
    const need = Math.min(order.length, Math.max(show, lose + extras));
    if (need > 24) order.sort((a, b) => score[b] - score[a]);
    else for (let k = 0; k < need; k++) { let b = k; for (let i = k + 1; i < order.length; i++) if (score[order[i]] > score[order[b]]) b = i; const t = order[k]; order[k] = order[b]; order[b] = t; }
    let out = 0;
    free.fill(0); if (to >= 1) free[0] = 1;   // (the leader keeps his place: only drones go)
    for (const i of order) { if (st[i] === EXTRA) { leave(i, how, side, px, pf, rnd() * 0.12); out++; } else if (lose > 0) { leave(i, how, side, px, pf, 0.24 * rnd() * Math.min(1, (pack - m) / 40)); lose--; out++; } else if (slot[i] < m) free[slot[i]] = 1; }
    let s = 0;
    for (const i of order) if (st[i] !== GONE && st[i] !== LIFTED && slot[i] >= m) { while (free[s]) s++; slot[i] = s; free[s] = 1; }
    pack = Math.min(pack, m);   // (P4I: never up: bots that are still falling out of THE UFO or THE BRUTE are in the count already — grow() has to find them missing, or they are never drawn)
    // (a loss the bodies don't show — 4,812 → 601: copies of the edge's own bodies leave, the army stays full)
    for (let k = 0; out < show && k < order.length; k++) { const i = order[k]; if (st[i] === GONE || st[i] === LIFTED) continue; const c = add(GONE, x[i], f[i], -1); if (c < 0) break; big[c] = big[i]; leave(c, how, side, px, pf, rnd() * 0.2); out++; }
    return out;
  }
  /** THE ARMY SAVES YOU: the ones nearest to the blow leap before him and pile up (35 of them, fewer when there are fewer: then copies jump with them) */
  function wall() {
    order.length = 0; for (let i = 0; i < n; i++) if (st[i] === IN && slot[i] && slot[i] < PACK) { score[i] = f[i] - Math.abs(x[i] - cx) * 0.4; order.push(i); } order.sort((a, b) => score[b] - score[a]); const all = PILE.m * PILE.rows; piled = 0;
    for (let k = 0; k < all; k++) { let i = order[k]; if (i == null) { i = add(IN, cx + (rnd() - 0.5) * 2, -rnd() * 1.5, -1); if (i < 0) break; } st[i] = WALLED; wx[i] = x[i]; wf[i] = f[i]; wq[i] = piled; age[i] = 0; wait[i] = 0; piled++; }
  }
  /** … how far they are (0 … 1, the page's own clock): the lowest row lands first; at 1 the wall stands · `dent` = the blow pushes it back at him */
  function pile(t, dent = 0) {
    for (let i = 0; i < n; i++) if (st[i] === WALLED) {
      const k = wq[i], row = Math.floor(k / PILE.m), c = (k % PILE.m) - (PILE.m - 1) / 2, e0 = Math.max(0, Math.min(1, (t * 1.55 - row * 0.12) / 1.05)), e = e0 * e0 * (3 - 2 * e0), tx = cx + (c + (row & 1 ? 0.25 : -0.25)) * PILE.dx * (1 - row * 0.05), tf = PILE.f - 0.05 * c * c * 0.5 - dent * 0.35 * Math.max(0, 1 - Math.abs(c) / 3);
      x[i] = wx[i] + (tx - wx[i]) * e; f[i] = wf[i] + (tf - wf[i]) * e; y[i] = row * PILE.dy * e + 1.1 * Math.sin(Math.PI * e0) * (1 - 0.15 * row); vx[i] = vf[i] = vy[i] = 0; fl[i] = 2 + Math.max(0, e0 - 0.7) * 1.2;
    }
  }
  /** THE BLOW LANDS: the wall flies off to both sides, half of the army with it (the bodies of `to` stay + close round him) */
  function smash(to) {
    for (let i = 0; i < n; i++) if (st[i] === WALLED) { const s = x[i] > cx ? 1 : -1, c = Math.abs(x[i] - cx), had = slot[i]; if (had > 0 && had < bodiesOf(to)) { const q = add(COMING, cx + s * (0.9 + rnd()), -0.8 - rnd() * 1.6, had); if (q >= 0) age[q] = 0.1; } st[i] = GONE; age[i] = 0; wait[i] = 0; slot[i] = -1; fl[i] = 2.3; vx[i] = s * (6 + c * 2.5 + rnd() * 6); vf[i] = -0.5 + rnd() * 3; vy[i] = 3.5 + rnd() * 5; spin[i] = -s * (5 + rnd() * 9); }
    piled = 0; const m = bodiesOf(to), out = pack - m; for (let i = 0, k = 0; i < n && k < Math.min(40, out); i++) if (st[i] === IN && slot[i] >= m) { k++; const s = slot[i] & 1 ? 1 : -1, c = add(GONE, x[i], f[i], -1); if (c < 0) break; fl[c] = 0; big[c] = big[i]; vx[c] = s * (6 + rnd() * 6); vf[c] = rnd() * 3; vy[c] = 3 + rnd() * 4; spin[c] = -s * (5 + rnd() * 8); }
    for (let i = n - 1; i >= 0; i--) if (st[i] !== GONE && st[i] !== LIFTED && slot[i] >= m) drop(i); total = Math.max(0, to); pack = Math.min(pack, m); if (to > 0 && m > pack) grow(to, cx, 1.4);
  }
  /** MEGA BOT: `k` 0 … 1 = how far everybody has run together into him; `on` = he stands there (the bodies are inside him) */
  function gather(k, on) { one = k; whole = on; }
  /** … and THE BURST: all of them out of him at once, back to their places */
  function burst() { whole = false; for (let i = 0; i < n; i++) if (slot[i] && st[i] !== GONE && st[i] !== LIFTED) { const a = rnd() * 6.283, q = 3 + rnd() * 6; st[i] = st[i] === EXTRA ? EXTRA : COMING; wait[i] = 0; age[i] = 0.2; x[i] = cx + Math.cos(a) * 0.5; f[i] = Math.sin(a) * 0.4; y[i] = 0.3 + rnd() * 1.9; vx[i] = Math.cos(a) * q; vf[i] = Math.sin(a) * q; vy[i] = 1.5 + rnd() * 3.5; } }
  const spring = (i, tx, tf, w, dt) => { const k = w * w, c = 2 * w * 0.86; vx[i] += ((tx - x[i]) * k - vx[i] * c) * dt; vf[i] += ((tf - f[i]) * k - vf[i] * c) * dt; };

  /** ONE STEP (`dt` s): the centre at `ax`, pushed `push` units past where the rails let it go (+ right), the ground runs back `roll` units */
  function step(dt, ax, push, roll, time) {
    cx = ax;
    // (P4C: how far the crowd is behind him as he swings — the hole they leave free is where HE is, not where he was: his old place fills up at once)
    { let q = 0, k = 0; for (let i = 0; i < n; i++) if (st[i] === IN && slot[i] > 0 && slot[i] < PACK) { q += x[i]; k++; } const l = k > 8 ? Math.max(-2, Math.min(2, cx - q / k)) : 0; trail = Math.abs(l) < 0.12 ? 0 : l - Math.sign(l) * 0.12; }
    const p = push > 1 ? 1 : push < -1 ? -1 : push;
    press += (p - press) * Math.min(1, dt * 9);
    kin += (kinOf() - kin) * Math.min(1, dt * 3.5); size1 += (sizeOf() - size1) * Math.min(1, dt * 3.5);
    // (the rules' own shape at this place: how far it stands out on each side, how long it is — `press` only leans on it a little)
    const n0 = Math.max(1, total), hw = halfWidth(n0), at = ax * FP, in1 = 1 - 0.86 * one, sl = in1 * kin * leftOf(n0, at, ea * FP) / hw * (1 - 0.05 * Math.max(0, -press)), sr = in1 * kin * rightOf(n0, at, eb * FP) / hw * (1 - 0.05 * Math.max(0, press)), sf = in1 * kin * halfLength(n0) / (hw * LONG), hole = 1 - one;
    gone += roll + ROCK_V / FP * TICK_HZ * dt; pX[pN & (PATH - 1)] = ax; pD[pN & (PATH - 1)] = gone; pN++; if (pack > PACK) way(ax, n0);
    squash = Math.min(sl, sr) / kin / in1;
    turn += (turnTo - turn) * Math.min(1, dt * 7);
    // the grid
    head.fill(-1);
    for (let i = 0; i < n; i++) { if (st[i] === GONE || st[i] === LIFTED || st[i] === WALLED || wait[i] > 0) { next[i] = -2; continue; } const gx = Math.min(GX - 1, Math.max(0, Math.floor((x[i] + 5.2) / CELL))), gf = Math.min(GF - 1, Math.max(0, Math.floor((f[i] + BACK) / CELL))), c = gf * GX + gx; next[i] = head[c]; head[c] = i; }
    // apart: two bodies nearer than their gap push each other away (half each)
    const D = Math.max(GAP * 0.93 * kin, 0.55) * in1, D2 = D * D, push2 = Math.min(1, dt * 26) * 0.5;   // (0.55: the ring round the leader is where they would crowd)
    for (let i = 0; i < n; i++) {
      if (next[i] === -2) continue;
      const gx = Math.min(GX - 1, Math.max(0, Math.floor((x[i] + 5.2) / CELL))), gf = Math.min(GF - 1, Math.max(0, Math.floor((f[i] + BACK) / CELL)));
      for (let b = gf > 0 ? gf - 1 : 0; b <= gf + 1 && b < GF; b++) for (let a = gx > 0 ? gx - 1 : 0; a <= gx + 1 && a < GX; a++) for (let j = head[b * GX + a]; j >= 0; j = next[j]) {
        if (j <= i) continue;
        const dx = x[j] - x[i], df = f[j] - f[i], q = dx * dx + df * df;
        if (q >= D2 || q < 1e-6) continue;
        const d = Math.sqrt(q), m = (D - d) / d * push2;
        x[i] -= dx * m; f[i] -= df * m; x[j] += dx * m; f[j] += df * m;
      }
    }
    for (let i = n - 1; i >= 0; i--) {
      if (st[i] === WALLED) continue; if (fl[i] >= WHITE_HOT) fl[i] = fl[i] - dt * 6 >= WHITE_HOT ? fl[i] - dt * 6 : 0; else if (fl[i] > 1.5) fl[i] = Math.max(2, fl[i] - dt * 8); else if (fl[i] > 0) fl[i] = Math.max(0, fl[i] - dt * 8);
      if (wait[i] > 0) {
        // (its turn has not come: a new bot waits in the gate's line, which rolls by; a lost one still stands where it was hit)
        wait[i] -= dt;
        if (st[i] !== GONE) { f[i] -= roll; continue; }
        if (wait[i] > 0) continue;
        if (onLost) onLost(x[i], f[i]);
      }
      age[i] += dt;
      if (st[i] === LIFTED) { vy[i] = Math.min(9, vy[i] + 11 * dt); y[i] += vy[i] * dt; x[i] += vx[i] * dt * 1.6; f[i] += (1.6 - f[i]) * Math.min(1, dt * 2.4); if (y[i] > 3.3) { if (onLost) onLost(x[i], f[i], y[i]); drop(i); } continue; }
      if (st[i] === GONE) {
        vy[i] -= 15 * dt; x[i] += vx[i] * dt; f[i] += vf[i] * dt - roll * 0.55; y[i] += vy[i] * dt;
        // (it bounces on the causeway once — past the rail there is nothing under it)
        if (y[i] < 0 && Math.abs(x[i]) < 4.6 && vy[i] < 0) { y[i] = 0; vy[i] *= -0.5; vx[i] *= 1.15; }
        if (age[i] > 1.5 || y[i] < -9) drop(i);
        continue;
      }
      const s = slot[i], wob = 0.035 * Math.sin(time * 1.7 + ph[i] * 3); if (!s && st[i] === IN) { x[i] = cx; f[i] = vx[i] = vf[i] = 0; continue; }   // (the leader: exactly the rules' own centre)
      let tx, tf, stiff = 1;
      if (s >= PACK) { const k = (s - PACK) * 2, tu = TL[k], q = Math.min(STEPS - 0.001, -TL[k + 1] / SPAN), a = Math.floor(q), b = q - a, X = wayX[a] + (wayX[a + 1] - wayX[a]) * b, w = tu < 0 ? wayL[a] + (wayL[a + 1] - wayL[a]) * b : wayR[a] + (wayR[a + 1] - wayR[a]) * b; tx = cx + (X - cx) * in1 + tu * w * in1 + wob; tf = TL[k + 1] * in1 + 0.03 * Math.cos(time * 1.3 + ph[i] * 5); }
      else { const u = SL[s * 2] * (SL[s * 2] < 0 ? sl : sr), v = SL[s * 2 + 1] * sf, p = hole > 0.02 ? round(u - trail, v) : RD; tx = cx + (hole > 0.02 ? u + (p[0] + trail - u) * hole : u) + wob; tf = (hole > 0.02 ? v + (p[1] - v) * hole : v) + 0.03 * Math.cos(time * 1.3 + ph[i] * 5); stiff = 1 + 0.075 * Math.max(-3.4, Math.min(3.4, SL[s * 2 + 1] * sf)); }
      // (sideways the front leads + the rear trails, neighbours alike: the army leans into a swing + draws a tail, it never tears)
      if (st[i] === IN) spring(i, tx, tf, 17 * lag[i] * stiff, dt);
      else {
        // from the gate into its place: a hop out of the panel, then a run
        spring(i, tx, tf, (4 + age[i] * 16) * lag[i], dt);
        if (y[i] > 0 || vy[i] > 0) { vy[i] -= 17 * dt; y[i] = Math.max(0, y[i] + vy[i] * dt); if (y[i] === 0) vy[i] = 0; }
        if (age[i] > 0.75 && y[i] === 0) { if (st[i] === EXTRA) { if (age[i] > 1.05) { drop(i); continue; } } else st[i] = IN; }
      }
      x[i] += vx[i] * dt; f[i] += vf[i] * dt;
      // (… and nobody runs through him: who comes too near is pushed round)
      if (hole > 0.9 && y[i] < 1) { const a = (x[i] - cx) / HOLE_X, b = f[i] / HOLE_F, d = a * a + b * b; if (d < 0.92 && d > 1e-5) { const k = (Math.sqrt(0.92 / d) - 1) * Math.min(1, dt * 22); x[i] += (x[i] - cx) * k; f[i] += f[i] * k; } }
      // (nobody stands in the concrete: before the pick the ones ahead of the gates part round it, then his half closes in on them; who is on the wrong side hops over)
      if (f[i] > r0 && f[i] < r1) { const c = f[i] < r0 + bl ? bh : cw, lo = es > 0 ? (c ? c : ea) + 0.2 : es ? -LANE : x[i] >= 0 ? Math.max(NEXT, c + 0.2) : -LANE, hi = es < 0 ? (c ? -c : eb) - 0.2 : es ? LANE : x[i] >= 0 ? LANE : -Math.max(NEXT, c + 0.2); if (x[i] < lo) { x[i] = lo; if (vx[i] < 0) vx[i] = 0; } else if (x[i] > hi) { x[i] = hi; if (vx[i] > 0) vx[i] = 0; } }
      if (st[i] === IN) y[i] = es && f[i] > r0 - 0.4 && f[i] < r1 && Math.abs(x[i]) < 0.42 ? 0.55 * (1 - x[i] * x[i] / 0.1764) : 0;
      if (x[i] > LANE) { x[i] = LANE; if (vx[i] > 0) vx[i] = 0; } else if (x[i] < -LANE) { x[i] = -LANE; if (vx[i] < 0) vx[i] = 0; }
    }
  }
  /** THE FIRE (a picture of the rules': every firing column of the army shoots straight ahead, the bolt ends where the rules' shot lands — `hit(x)` = how far, units):
   *  the two front rows across the whole width, one after another out of step. `gun` = the level, `m` = the firing columns */
  function fire(dt, gun = 1, m = 12, hit = null) {
    F1.fill(-1); F2.fill(-1);
    for (let i = 0; i < n; i++) {
      if (st[i] !== IN || slot[i] >= PACK) continue;   // (P4D: only THE CROWD IN FRONT fires — in a swing the tail stands alone in the outer columns: it would shoot from the foot of the screen)
      const c = Math.min(COLS - 1, Math.max(0, Math.floor((x[i] + 4.6) / 9.2 * COLS))), a = F1[c];
      if (a < 0 || f[i] > f[a]) { F2[c] = a; F1[c] = i; } else if (F2[c] < 0 || f[i] > f[F2[c]]) F2[c] = i;
    }
    fronts = 0;
    for (let c = 0; c < COLS; c++) { if (F1[c] >= 0) front[fronts++] = F1[c]; }
    // (the leader fires with them, over their heads: he is always one of the front)
    for (let i = 0; i < n; i++) if (slot[i] === 0 && st[i] === IN) { let on = false; for (let c = 0; c < fronts; c++) if (front[c] === i) on = true; if (!on) front[fronts++] = i; break; }
    const one = fronts;
    for (let c = 0; c < COLS; c++) if (F2[c] >= 0 && f[F2[c]] > f[F1[c]] - 0.75) front[fronts++] = F2[c];
    if (!fronts) return;
    owed = Math.min(5, owed + dt * m * FIRE[gun].rate);
    while (owed >= 1) {
      owed--;
      // a stride through the row that never runs along it: the shots ripple all over the front
      shots++;
      const k = Math.floor((shots * 0.61803399 % 1) * fronts) % fronts, i = front[k];
      fl[i] = 1;
      if (onShot) onShot(x[i] + 0.02, f[i] + 0.24, k < one ? 1 : 0.8, hit ? hit(x[i]) : 16, gun, size1, slot[i] === 0);
    }
  }
  /** the bodies → the mesh's numbers; → how many */
  /** `up` = a ride: 0 … 1 how far they are up the ship's light, [across, up, ahead] = where it ends */
  function write(lean, first = false, idle = null, up = 0, to = null) {   // (while he stands only the ones that come or go are seen)
    let k = 0;
    // THE STRAY BOTS (idle groups by the rails: [x, f, n, id]): a small ring of them, facing you, hopping now and then
    if (idle) for (const G of idle) for (let j = 0; j < G.n && k < CAP - n; j++) {
      const o = k * 4, s = size * G.s, a = j * 2.4 + G.id, r = G.s * 0.3 * Math.sqrt(j + 0.3);
      P[o] = G.x + Math.cos(a) * r; P[o + 1] = Math.max(0, Math.sin(G.t * 5 + j * 1.7 + G.id)) * 0.16; P[o + 2] = G.f + Math.sin(a) * r; P[o + 3] = j; F[o] = Math.sin(j + G.t) * 0.4; F[o + 1] = s; F[o + 2] = 0; F[o + 3] = 0.0101; k++;
    }
    for (let i = 0; i < n; i++) {
      if (wait[i] > 0 && st[i] !== GONE) continue;
      if (whole && st[i] === IN) continue;
      if (first && slot[i] === 0 && st[i] === IN) continue;   // (THE LEADER: leader.js draws him)
      const o = k * 4, g = st[i] === GONE || st[i] === LIFTED;
      let s = size * big[i] * size1; if (!slot[i] && st[i] === IN) s *= 2.35;   // (his model is not to be had: the first bot is still the big one)
      if (st[i] === WALLED) s *= 1 + (PILE.k - 1) * Math.min(1, fl[i] > 2 ? 1 : 0.4);
      if (st[i] === COMING || st[i] === EXTRA) s *= Math.min(1, 0.25 + age[i] * 6);
      if (st[i] === EXTRA && age[i] > 0.8) s *= Math.max(0, 1 - (age[i] - 0.8) * 4);
      if (st[i] === LIFTED) s *= Math.max(0.25, 1 - y[i] * 0.24); else if (g && age[i] > 1.1) s *= Math.max(0, 1 - (age[i] - 1.1) * 2.5);
      P[o] = x[i]; P[o + 1] = y[i] + (one > 0 && st[i] === IN ? one * one * 2.5 * (slot[i] * 0.618 % 1) : 0); P[o + 2] = f[i]; P[o + 3] = ph[i];   // (joining, they climb on each other: his height)
      F[o] = turn - (g ? 0 : Math.max(-0.5, Math.min(0.5, vx[i] * 0.07))) + lean; F[o + 1] = s; F[o + 2] = fl[i]; F[o + 3] = g ? spin[i] * age[i] : 0;
      if (up > 0) { const q = Math.max(0, Math.min(1, up * 1.6 - 0.6 * (slot[i] * 0.618 % 1))), e = q * q; P[o] += (to[0] - P[o]) * e; P[o + 1] += (to[1] - P[o + 1]) * e; P[o + 2] += (to[2] - P[o + 2]) * e; F[o] += q * 5; F[o + 1] = q >= 1 ? 0 : s * (1 - 0.6 * e); }
      k++;
    }
    return k;
  }
  /** how far the bodies reach: [the front, the back, the left, the right] — THE SHAPE IN FRONT, never its tail (the count's tag, the shield, the checks) */
  const box = new Float32Array(4), ONE2 = [0, 0];
  function reach() { if (whole) { box[0] = 0.8; box[1] = -0.7; box[2] = cx - 1.1; box[3] = cx + 1.1; return box; } let a = -9, b = 9, l = 9, r = -9; for (let i = 0; i < n; i++) if (st[i] === IN && slot[i] < PACK) { if (f[i] > a) a = f[i]; if (f[i] < b) b = f[i]; if (x[i] < l) l = x[i]; if (x[i] > r) r = x[i]; } box[0] = a < -8 ? 0 : a; box[1] = b > 8 ? 0 : b; box[2] = l > 8 ? 0 : l; box[3] = r < -8 ? 0 : r; return box; }
  /** THE ROAD HE HAS (P4J): from `a` to `b` across; the concrete stands from `y0` to `y1` ahead of him, he is on its side `sd` (0: he has not picked) */
  function road(a, b, y0 = 1e9, y1 = 1e9, sd = 0, whole = 0, wide = 0, long = 0) { ea = a; eb = b; r0 = y0; r1 = y1; es = sd; cw = whole; bh = wide; bl = long; }
  return { road, stand, grow, shrink, wall, pile, smash, walled: () => piled, kick, gather, burst, mid, step, fire, write, reach, face(a, now = false) { turnTo = a; if (now) turn = a; }, count: () => n, pack: () => pack, squash: () => squash,
    kin: () => size1, /** where the last body of the tail is (units ahead: below 0), how far its bodies stand across there */ end() { let b = 0; for (let i = 0; i < n; i++) if (st[i] === IN && f[i] < b) b = f[i]; return b; }, /** the first place's bot: [x, f] */ first() { for (let i = 0; i < n; i++) if (slot[i] === 0 && st[i] < GONE) { ONE2[0] = x[i]; ONE2[1] = f[i]; return ONE2; } return null; }, states: () => { const o = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < n; i++) o[st[i]]++; return o; }, at: i => [x[i], f[i], y[i], st[i]] };
}
