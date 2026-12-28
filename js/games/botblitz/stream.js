// BOT BLITZ — THE STREAM (P4I; docs/botblitz.md "THE STREAM"): pink robots that keep running at him in groups (P4I-2: from 0:30 on each fills one half of the road), in the gap in front of a pair, also while a pair is lit. PURE + integers, part of the rules: course.js deals the groups, engine.js runs them once a tick; bot.js + the picture only read them.
// SHOTS GO THROUGH THEM: whatever hits a group also hits what it would have hit behind it, so a pair ends on the same number with them or without. `run.sg` = the groups on the road, the nearest first dealt: { id · x, w: its middle + half its width · y: its front row's place · at: it runs from so far ahead of him ·
// n: its robots · per: in a row · m, hp: its health + what is left (hits) · r: the rows that arrived, fell or went by · free: the bots a whole group shot down frees · got: 1 = some of it met him or went by · c, due, paid: his army as it met him first, what it costs him, what he paid · pc: what a whole one costs him (%) · k: 0 a group of the course, 1 one of a RAMPAGE's · t: ticks since it stands }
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
export const newGroup = (id, y, { x, at, n, m, free = 0, k = 0, pc = SM.toll[0][1] }) => ({ id, x, w: wideOf(n), y, at, n, per: perOf(n), m, hp: m, r: 0, free, got: 0, c: 0, due: 0, paid: 0, pc, k, t: 0 });
/** how many rows it has · how many robots still stand (they fall from the front) · how many stood behind row `j` · how many are left in it */
export const rowsOf = g => div(g.n + g.per - 1, g.per);
export const leftOf = g => div(g.hp * g.n + g.m - 1, g.m);
export const behind = (g, j) => Math.max(0, g.n - (j + 1) * g.per);
export const inRow = (g, j) => (j < g.r ? 0 : Math.max(0, Math.min(leftOf(g) - behind(g, j), Math.min(g.per, g.n - j * g.per))));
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
