// BOT BLITZ — NO WAY BACK (P4J; docs/botblitz.md "NO WAY BACK"): behind some pairs concrete closes the middle of the road, the same pink squad stands in both halves. PURE + integers, part of the rules: engine.js runs it once a tick + does the shooting; course.js, bot.js + the picture only read it.
// `run.nb` = null until its pair is on the road ahead, then { i: the pair's beat · y: its line · e: where the concrete ends · u: how far behind the gates the first row stands · sd: his half (0: not fixed yet · −1 left · 1 right; P4K: from BAR.fix before the gates on) · q: how far the concrete is over, 0 … BAR.into · t: ticks since the gates · n0: the squads' number (0: not set yet) · a, b: how many are left on the left + on the right ·
// c: his army as he came out of the gate · r: the rows that met him · p: what they took · k: 0 it stands, he has not passed the gates, 1 it runs at him, 2 it is gone }
import { ADD, SUB, MUL, DIV, BAR, RANGE, COUNT_MAX } from './tuning.js';
import { div, applyGate, longOf } from './army.js';
import { hashString } from '../../core/rng.js';

/** its numbers, for the hash */
export const BFIELDS = Object.freeze(['i', 'y', 'e', 'u', 'sd', 'q', 't', 'n0', 'a', 'b', 'c', 'r', 'p', 'k']);
/** `v` = the army's speed there · `e` = the place the next pair lights up at */
export const newBar = (i, y, e, v) => ({ i, y, e, u: BAR.front * (v + BAR.v), sd: 0, q: 0, t: 0, n0: 0, a: 0, b: 0, c: 0, r: 0, p: 0, k: 0 });
/** how many are left in his half (before the pick: in either) · where row `j` is now (FP, on the road) */
export const packLeft = B => (B.sd > 0 ? B.b : B.a);
export const packY = (B, j) => B.y + B.u + j * BAR.gap - (B.k ? BAR.v * B.t : 0);
/** how many robots stood behind row `j` · how many are left in it (they fall from the front) · the first row that still has some (−1: none) */
const behind = (n0, j) => n0 - div(n0 * (j + 1), BAR.rows);
export const packRow = (B, j) => (j < B.r ? 0 : Math.max(0, Math.min(packLeft(B) - behind(B.n0, j), div(B.n0 * (j + 1), BAR.rows) - div(B.n0 * j, BAR.rows))));
export const packFront = B => { for (let j = B.r; j < BAR.rows; j++) if (packRow(B, j)) return j; return -1; };
/** how far ahead the row is that every shot of his army hits now (null: none — they can't be hit before he has picked) */
export function packAt(run) { const B = run.nb; if (!B || B.k !== 1) return null; const j = packFront(B); if (j < 0) return null; const f = packY(B, j) - run.y; return f <= RANGE ? Math.max(0, f) : null; }
/** what one hit takes */
export const packHit = (n, rage) => Math.max(BAR.least, div(n, BAR.per)) * (rage ? BAR.rage : 1);
/** `n` robots of his half fall */
export function strike(B, n) { if (B.sd > 0) B.b = Math.max(0, B.b - n); else B.a = Math.max(0, B.a - n); }
/** where a row meets his army, ahead of him */
export const meetAt = run => div(longOf(run) * BAR.touch, 100);

/** a number as round as its size allows, never under 1 */
const even = n => { const s = n < 20 ? 1 : n < 200 ? 5 : 10; return Math.max(1, div(n + div(s, 2), s) * s); };
/** what a gate leaves an army of `a` once `f` was shot into it */
const left = (a, [op, n], f) => (op === MUL || op === DIV ? applyGate(a, op, n) : Math.max(0, Math.min(COUNT_MAX, a + (op === ADD ? n : -n) + f)));
/** THE SUM: the two gates `ops` ([left's, right's] kind, both blue or both red) for an army of `a` that lands `f` hits on the one it faces → { l: [op, n], r: [op, n], n: the squads' number, lo, hi: what the wrong + the right one leave }. The seed says which one is right; where that can't be, the other one is */
export function sumsOf(seed, i, ops, a, f, easy) {
  const g = easy ? BAR.easy : BAR.close, red = ops[0] === SUB || ops[0] === DIV, coin = hashString(`${seed}:bar ${i}`), lock = ops.findIndex(o => o === MUL || o === DIV), first = lock < 0 ? coin & 1 : coin % 100 < BAR.live ? 1 : 0, most = Math.max(1, div(a * BAR.most, 100)), N = [2, 2];
  /** the number that makes a live gate leave `to` */
  const num = to => (red ? a + f - to : to - a - f), ok = n => n >= 1 && (!red || n <= most);
  if (lock >= 0) {
    const L = applyGate(a, ops[lock], 2), two = [num(div(L * g, 100)), num(Math.min(COUNT_MAX, div(L * 100 + g - 1, g)))], q = first ^ (ok(two[first]) ? 0 : 1);
    N[1 - lock] = even(Math.max(1, red ? Math.min(most, two[q]) : two[q]));
  } else {
    // (both live: the wrong one first, then the right one as far over it as it has to be)
    let W = red ? Math.max(div(a * 80 * g, 10000), a + f - most) : a + f + Math.max(1, div(a * (15 + (coin >>> 3) % 20), 100)); if (!red && W * 100 > COUNT_MAX * g) W = Math.max(a + f + 1, div(COUNT_MAX * g, 100));
    N[first] = even(Math.max(1, num(W))); W = left(a, [ops[first], N[first]], f); N[1 - first] = even(Math.max(1, num(Math.min(COUNT_MAX, div(W * 100 + g - 1, g))))); if (N[0] === N[1]) N[red ? first : 1 - first]++;
  }
  const G = ops.map((o, j) => [o, N[j]]), v = G.map(q => left(a, q, f)), lo = Math.min(...v), hi = Math.max(...v), want = Math.max(div(lo * BAR.squad, 100), lo + div(f * BAR.slack, 100)), room = hi - lo, n = Math.max(lo + Math.max(1, div(room * 12, 100)), Math.min(hi - Math.max(1, div(room * 25, 100)), want)), s = n < 40 ? 1 : n < 500 ? 5 : 10, r = div(n + div(s, 2), s) * s;
  return { l: G[0], r: G[1], n: Math.max(1, r > lo && r < hi ? r : n), lo, hi };
}
