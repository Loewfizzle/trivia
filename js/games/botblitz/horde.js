// BOT BLITZ — THE HORDE (P4G; docs/botblitz.md "THE HORDE"): once a run, in the 4th sector, pink from rail to rail in two halves with an empty gap between them. PURE + integers, part of the rules: engine.js runs it once a tick + does the shooting; bot.js + the picture only read it.
// `run.hd` = null until it is on the course ahead, then { i: its first beat · y: the line of the pair in front of it · s: the THICK half's side (−1 left, 1 right) · m: 1 = many captured bots · ph: WAIT, COMING (the word, the horizon), TOLD (both numbers stand), PAST · t: ticks since it came ·
// y1 + gap: the first row's place as it came, how far apart the rows are · n: the army its numbers were made for · a0, b0: the robots of the left + the right half · a, b: how many are left · c: the captured bots behind the thick half · r: the rows that arrived · f: the bots freed so far }
import { HD, AM, RANGE, RK, AR, ROCKETS, ARC } from './tuning.js';
import { div, speedAt, rateOf, colsOf } from './army.js';

export const WAIT = 0, COMING = 1, TOLD = 2, PAST = 3;
/** its numbers, for the hash */
export const HFIELDS = Object.freeze(['i', 'y', 's', 'm', 'ph', 't', 'y1', 'gap', 'n', 'a0', 'b0', 'a', 'b', 'c', 'r', 'f']);
export const newHorde = (i, y, { s, m }) => ({ i, y, s, m, ph: WAIT, t: 0, y1: 0, gap: 0, n: 0, a0: 0, b0: 0, a: 0, b: 0, c: 0, r: 0, f: 0 });
/** where row `j` is now (FP, on the road) */
export const rowY = (H, j) => H.y1 + j * H.gap - HD.v * H.t;
/** how many robots stood in the rows behind row `j` of a half of `n0` · how many are left in row `j` of the half `right` (they fall from the front) */
const behind = (n0, j) => n0 - div(n0 * (j + 1), HD.rows);
export const rowLeft = (H, right, j) => { if (j < H.r) return 0; const n0 = right ? H.b0 : H.a0, left = right ? H.b : H.a; return Math.max(0, Math.min(left - behind(n0, j), div(n0 * (j + 1), HD.rows) - div(n0 * j, HD.rows))); };
/** the first row of that half that still has robots (−1: none) */
export const frontOf = (H, right) => { for (let j = H.r; j < HD.rows; j++) if (rowLeft(H, right, j)) return j; return -1; };
/** the captured bots that come with row `j` */
export const freedBy = (H, j) => div(H.c * (j + 1), HD.rows) - div(H.c * j, HD.rows);
/** THE SUM: `n` bots that land `shots` hits while the rows come → the thin half, the thick one, the captured bots */
export function sumOf(n, shots, many) { const thin = shots + div(n * HD.thin, 100), more = Math.max(HD.least, div(n * HD.more, 100)); return { thin, thick: thin + more, held: Math.min(div(more * HD.held[many ? 1 : 0], 100), Math.max(1, div(n * HD.most, 100))) }; }
/** the ticks the guns have for it: from the first row in reach to the last one's arrival · the hits this run lands in them (the guns, + a special that still runs: the numbers are always true) */
export const spanAt = v => div(RANGE, v + HD.v) + (HD.rows - 1) * HD.step;
export function shotsOf(run) {
  const v = speedAt(run.y), wait = Math.max(0, div(rowY(run.hd, 0) - run.y - RANGE, v + HD.v)), T = spanAt(v), m = colsOf(run.count), mini = Math.max(0, Math.min(T, run.mini - wait)), sp = Math.max(0, Math.min(T, run.spT - wait));
  return div(mini * rateOf(2, m) + (T - mini) * rateOf(run.gun, m), 3600) + (run.sp === ROCKETS ? div(sp, RK.every) * 3 * RK.hp : run.sp === ARC ? div(sp, AR.every) * AR.hits.reduce((a, b) => a + b, 0) : 0);
}
/** is it here: something to shoot at, to choose, to press for */
export const hordeOn = run => !!run.hd && run.hd.ph === TOLD;
/** WHAT IS HIT NOW: the half the leader faces (the exact middle = the left one, as at a pair), its first row with robots, once it is in reach → { right, j, f } or null. `both`: under RAMPAGE the fire sweeps: the nearest row of either half, in turn */
export function hordeAim(run, both = false) {
  if (!hordeOn(run)) return null; const H = run.hd, one = right => { const j = frontOf(H, right); if (j < 0) return null; const f = rowY(H, j) - run.y; return f <= RANGE ? { right, j, f } : null; };
  if (!both) return one(run.cx > 0 ? 1 : 0); return one(run.shots & 1) || one(run.shots & 1 ? 0 : 1);
}
/** `n` robots of that half fall */
export function fell(run, right, n) { const H = run.hd; if (right) H.b = Math.max(0, H.b - n); else H.a = Math.max(0, H.a - n); }
// ---- THE AMBUSH (P4I; docs/botblitz.md "THE AMBUSH"): `run.am` = 0 the seven picks were never full · 1 they are, the gun waits for the ship · 2 it is there, and so is the wall (or it is on its way) · 3 all that is behind him: every later gun comes at once. `run.wl` = the wall: { t: ticks since the ship set him down (−1: not yet) · y: its place · c: his army as it appeared · n0, n: its robots, how many are left · hot: 1 = a RAMPAGE is on it, since it was `h` ahead with `m` robots left: it is burnt as it comes to `e` (P4I-2) · p: the beat of its two blue gates · g: 1 = they are on the road · k: 0 on its way, 1 it stands, 2 gone }
export const AFIELDS = Object.freeze(['t', 'y', 'c', 'n0', 'n', 'hot', 'h', 'm', 'e', 'p', 'g', 'k']);
export const newAmbush = () => ({ t: -1, y: 0, c: 0, n0: 0, n: 0, hot: 0, h: 0, m: 0, e: 0, p: -1, g: 0, k: 0 });
/** its number for an army of `n` */
export function ambushOf(n) { let [a, v] = AM.size[0]; for (const [b, u] of AM.size) { if (n < b) return v + div((u - v) * Math.max(0, n - a), Math.max(1, b - a)); a = b; v = u; } return v; }
/** how far ahead it is, once it can be hit (null: not); while it burns: the first row that still stands */
export const wallAt = run => { const W = run.wl; return W && W.k === 1 && W.n > 0 && W.y - run.y <= RANGE ? W.y - run.y + (W.hot ? div(AM.deep * (W.m - W.n), W.m) : 0) : null; };
/** (the picture) so many ticks until a burning wall is gone (army speed `v`), or -1 · from the ship that brings the gun until it is down: nothing else is called pink */
export const burning = (run, v) => { const W = run.wl; return W && W.k === 1 && W.hot ? Math.max(0, (W.y - run.y - W.e) / (v + AM.v)) : -1; };
export const wallComes = run => !!run.wl && run.wl.k < 2;
/** (the picture) the beat of the pair that waits unseen until the wall is down, or -1 */
export const veiled = run => (run.wl && run.wl.k < 2 ? run.wl.p : run.nb && !run.nb.sd && run.nb.y - run.y > 5000 ? run.nb.i + 2 : -1);   // (P4J: nor the pair behind a barrier until he is nearly at the gates before it: its signs would lie on the squads' numbers)
/** what `q` hits of his own guns take off it · THE FINISH (P4I-2): a RAMPAGE is on it. How many still stand goes by the way it has left: `lead` = how far his army's front is ahead of him */
export function melt(W, q) { if (!W.hot) W.n = Math.min(W.n, Math.max(W.n0 - div(W.n0 * AM.guns, 100), W.n - q * Math.max(1, div(W.n0, AM.chip)))); }
export function burn(W, y, lead) {
  const f = W.y - y; if (!W.hot) { W.hot = 1; W.h = f; W.m = W.n; W.e = Math.min(lead + AM.stop - AM.deep, f - AM.late); }
  W.n = f <= W.e ? 0 : Math.min(W.m, Math.max(1, div(W.m * (f - W.e) + W.h - W.e - 1, W.h - W.e)));
}
