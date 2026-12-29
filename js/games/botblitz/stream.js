// BOT BLITZ — THE STREAM (P4I; docs/botblitz.md "THE STREAM"): pink robots that keep running at him in groups (P4I-2: from 0:30 on each fills one half of the road), in the gap in front of a pair, also while a pair is lit. PURE + integers, part of the rules: course.js deals the groups, engine.js runs them once a tick; bot.js + the picture only read them.
// SHOTS GO THROUGH THEM: whatever hits a group also hits what it would have hit behind it, so a pair ends on the same number with them or without. `run.sg` = the groups on the road, the nearest first dealt: { id · x, w: its middle + half its width · y: its front row's place · at: it runs from so far ahead of him ·
// n: its robots · z: who of them stands · per: in a row · m, hp: its health + what is left (hits) · r: the rows that arrived, fell or went by · free: the bots a whole group shot down frees · got: 1 = some of it met him or went by · c, due, paid: his army as it met him first, what it costs him, what he paid · pc: what a whole one costs him (%) · k: 0 a group of the course, 1 one of a RAMPAGE's · t: ticks since it stands }
import { SM, RANGE, AIM_HELP } from './tuning.js';
import { div } from './army.js';

/** its numbers, for the hash */
export const SFIELDS = Object.freeze(['id', 'x', 'w', 'y', 'at', 'n', 'per', 'm', 'hp', 'r', 'free', 'got', 'c', 'due', 'paid', 'pc', 'k', 't']);
/** THE ARMY (P4I-2): so many or more stand in rows of nine and fill half the road · in a row · half its width · how far apart its rows are · what it costs at a place of the course (%) */
const ARMY = 30;
export const perOf = n => (n < 7 ? 3 : n < 13 ? 4 : n < ARMY ? 5 : SM.rows);
export const wideOf = n => (n < ARMY ? SM.wide[perOf(n) - 3] : SM.broad);
export const gapOf = n => (n < ARMY ? SM.gap : SM.near2);
export const tollAt = place => { let v = 0; for (const [from, p] of SM.toll) if (place >= from) v = p; return v; };
/** who stands: by row a bit for each robot, the leftmost first (P4K: until then only how many: they fell in the order they were dealt, wherever the shot was) */
const rowsFull = (n, per) => Array.from({ length: div(n + per - 1, per) }, (_, j) => (1 << Math.min(per, n - j * per)) - 1), bits = v => { let n = 0; for (; v; v &= v - 1) n++; return n; };
export const newGroup = (id, y, { x, at, n, m, free = 0, k = 0, pc = SM.toll[0][1] }) => ({ id, x, w: wideOf(n), y, at, n, per: perOf(n), m, hp: m, r: 0, free, got: 0, c: 0, due: 0, paid: 0, pc, k, t: 0, z: rowsFull(n, perOf(n)) });
/** how many rows it has · how many are left in row `j` · how many robots still stand · how many of them behind row `j` */
export const rowsOf = g => g.z.length;
export const inRow = (g, j) => (j < g.r ? 0 : bits(g.z[j]));
export const behind = (g, j) => { let n = 0; for (let q = Math.max(g.r, j + 1); q < g.z.length; q++) n += bits(g.z[q]); return n; };
export const leftOf = g => behind(g, -1);
/** where robot `c` of row `j` stands across the road */
export const robotX = (g, j, c) => { const n = Math.min(g.per, g.n - j * g.per); return g.x + div(div((2 * c + 1 - n) * g.w, n) * n, g.per); };
/** `n` HITS AT ONCE at `x` (P4K, the owner: "some of the pink ones die right away and some don't"): EVERY HIT FELLS ONE HE CAN SEE AT LEAST, the nearest to where it lands, of the first rows that still stand — and as many as it takes for the group to be gone no later than its health says → how many fell */
export function strikeAt(g, n, x) {
  const had = leftOf(g); if (g.hp < 1 || !had) return 0; g.hp = Math.max(0, g.hp - n); const want = Math.min(had - 1, div(g.hp * g.n + g.m - 1, g.m));
  for (let k = had; k > want; k--) {
    let bj = -1, bc = 0, best = 1e9, seen = 0; for (let j = g.r; j < g.z.length && seen < SM.into; j++) { const v = g.z[j]; if (!v) continue; for (let c = 0; c < g.per; c++) if (v >> c & 1) { const o = robotX(g, j, c) - x, q = (o < 0 ? -o : o) + seen * gapOf(g.n); if (q < best) { best = q; bj = j; bc = c; } } seen++; }
    g.z[bj] &= ~(1 << bc);
  }
  settle(g); return had - Math.max(0, want);
}
/** its health is never more than what the robots that stand are worth */
export function settle(g) { const n = leftOf(g); g.hp = n ? Math.max(1, Math.min(g.hp, div(g.m * n, g.n))) : 0; }
/** where its first row with robots is (FP on the road), null: nobody left */
export function frontOf(g) { if (g.hp < 1) return null; for (let j = g.r, q = rowsOf(g); j < q; j++) if (inRow(g, j)) return g.y + j * gapOf(g.n); return null; }
/** how deep it is · may it be hit now? (a RAMPAGE's group runs in from the horizon first) */
export const deepOf = g => (rowsOf(g) - 1) * gapOf(g.n);
const live = g => g.hp > 0 && (!g.k || g.t >= SM.rush);
/** WHAT IS HIT: the nearest group in reach — in the way of a shot at `x`, or anywhere (none asked for) → { g, f } or null */
export function streamAim(run, x = null, far = RANGE) {
  let best = null, f = far + 1; for (const g of run.sg) if (live(g) && (x === null || (x > g.x ? x - g.x : g.x - x) <= g.w + AIM_HELP)) { const y = frontOf(g); if (y === null) continue; const d = y - run.y; if (d > -300 && d < f) { f = d; best = g; } }
  return best && { g: best, f };
}
