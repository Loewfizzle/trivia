// BOT BLITZ — THE AMBUSH (P4I; docs/botblitz.md "THE AMBUSH"; until P4K it shared a file with THE HORDE, which is gone). PURE + integers, part of the rules: `run.am` = 0 the seven picks were never full · 1 they are, the gun waits for the ship · 2 it is there, and so is the wall (or it is on its way) · 3 all that is behind him: every later gun comes at once. `run.wl` = the wall: { t: ticks since the ship set him down (−1: not yet) · y: its place · c: his army as it appeared · n0, n: its robots, how many are left · hot: 1 = a RAMPAGE is on it, since it was `h` ahead with `m` robots left: it is burnt as it comes to `e` (P4I-2) · p: the beat of its two blue gates · g: 1 = they are on the road · k: 0 on its way, 1 it stands, 2 gone }
import { AM, RANGE } from './tuning.js';
import { div } from './army.js';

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
