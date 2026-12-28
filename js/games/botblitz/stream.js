// BOT BLITZ — THE STREAM (P4I; docs/botblitz.md "THE STREAM"): small pink robots that keep running at him in loose groups, in the gap in front of a pair, also while a pair is lit. PURE + integers, part of the rules: course.js deals the groups, engine.js runs them once a tick; bot.js + the picture only read them.
// SHOTS GO THROUGH THEM: whatever hits a group also hits what it would have hit behind it, so a pair ends on the same number with them or without. `run.sg` = the groups on the road, the nearest first dealt: { id · x, w: its middle + half its width · y: its front row's place · at: it runs from so far ahead of him ·
// n: its robots · per: in a row · m, hp: its health + what is left (hits) · r: the rows that arrived, fell or went by · free: the bots a whole group shot down frees · got: 1 = some of it met him or went by · c, due, paid: his army as it met him first, what it costs him, what he paid · k: 0 a group of the course, 1 one of a RAMPAGE's · t: ticks since it stands }
import { SM, RANGE, AIM_HELP } from './tuning.js';
import { div } from './army.js';

/** its numbers, for the hash */
export const SFIELDS = Object.freeze(['id', 'x', 'w', 'y', 'at', 'n', 'per', 'm', 'hp', 'r', 'free', 'got', 'c', 'due', 'paid', 'k', 't']);
export const perOf = n => (n < 7 ? 3 : n < 13 ? 4 : 5);
export const wideOf = n => SM.wide[perOf(n) - 3];
export const newGroup = (id, y, { x, at, n, m, free = 0, k = 0 }) => ({ id, x, w: wideOf(n), y, at, n, per: perOf(n), m, hp: m, r: 0, free, got: 0, c: 0, due: 0, paid: 0, k, t: 0 });
/** how many rows it has · how many robots still stand (they fall from the front) · how many stood behind row `j` · how many are left in it */
export const rowsOf = g => div(g.n + g.per - 1, g.per);
export const leftOf = g => div(g.hp * g.n + g.m - 1, g.m);
export const behind = (g, j) => Math.max(0, g.n - (j + 1) * g.per);
export const inRow = (g, j) => (j < g.r ? 0 : Math.max(0, Math.min(leftOf(g) - behind(g, j), Math.min(g.per, g.n - j * g.per))));
/** where its first row with robots is (FP on the road), null: nobody left */
export function frontOf(g) { if (g.hp < 1) return null; for (let j = g.r, q = rowsOf(g); j < q; j++) if (inRow(g, j)) return g.y + j * SM.gap; return null; }
/** how deep it is · may it be hit now? (a RAMPAGE's group runs in from the horizon first) */
export const deepOf = g => (rowsOf(g) - 1) * SM.gap;
const live = g => g.hp > 0 && (!g.k || g.t >= SM.rush);
/** WHAT IS HIT: the nearest group in reach — in the way of a shot at `x`, or anywhere (none asked for) → { g, f } or null */
export function streamAim(run, x = null, far = RANGE) {
  let best = null, f = far + 1; for (const g of run.sg) if (live(g) && (x === null || (x > g.x ? x - g.x : g.x - x) <= g.w + AIM_HELP)) { const y = frontOf(g); if (y === null) continue; const d = y - run.y; if (d > -300 && d < f) { f = d; best = g; } }
  return best && { g: best, f };
}
