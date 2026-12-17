// THE CAP's runs (FREEFALL — THE TWO REDS + THE CAP, Dec 16; docs/freefall.md "THE CAP"): the WORST honest run there is — 30:00 of play
// (THE CEILING), a move EVERY tick — built by the REAL engine on the deep row (freefall-engine.test.mjs's LARGEST LOG: a gap under the ball
// every flight, one unit back and forth every tick: it never ends before the ceiling) · and its proof chunks as a phone sends them (a 250 ms
// flush = one chunk a 15 ticks) or cut where a test asks (N chunks · one chunk of exactly L characters). Pure (no database): the unit test,
// the /api test (tests/integration/ff-cap.test.mjs) and the match's podium tests all read it.
import { createRun, stepTo, turn, isOver, floorNow, sliceNow } from '../../../js/games/freefall/engine.js';
import { kindAtTick, sliceStart, wrap, angDiff } from '../../../js/games/freefall/tower-gen.js';
import { SLICES, BALL, GAP, TICK_HZ } from '../../../js/games/freefall/tuning.js';
import { packMove } from '../../../js/games/freefall/replay.js';

const MS = 1000 / TICK_HZ;
/** the nearest GAP slice on the ball's floor at the next landing */
function gapSlice(run) {
  const fl = floorNow(run), s0 = sliceNow(run);
  for (let k = 0; k <= SLICES / 2; k++) for (const s of [(s0 + k) % SLICES, (s0 + SLICES - k) % SLICES]) if (kindAtTick(fl, s, run.nl, run.R) === GAP) return s;
  return s0;
}
/** THE WORST HONEST RUN: 30:00 of play on `seed` (deep row, `mode`), a move every tick → the engine's run (st 'cap') */
//  (MAGMA A: `rules` — on 'magma' no move counts in an OVERDRIVE's window (engine.js#turn), so the script waits it out: the densest it can be)
export function worstRun(seed, mode = 'solo', rules = 'deep') {
  const run = createRun({ seed, mode, rules }), cap = run.R.modes[mode].capTicks;
  for (let T = 1; T < cap && !isOver(run); T++) {
    stepTo(run, T - 1);
    if (isOver(run)) break;
    if (T <= run.ow) continue;
    if (T === run.ll + 1 || T === 1) { const A = wrap(BALL - floorNow(run).twist - (sliceStart(gapSlice(run)) + 170)); for (let q = T; run.a !== A; q++) turn(run, q, angDiff(A, run.a)); }
    turn(run, T, T % 2 ? 1 : -1);
  }
  stepTo(run, cap);
  return run;
}
/** the run's log as its packed entries (one string a move — replay.js#packMove from the move before; joined = the packed log) */
export const entriesOf = run => run.lt.map((t, k) => packMove(k ? run.lt[k - 1] : -1, k ? run.la[k - 1] : 0, t, run.la[k]));
/** chunk boundaries (event indices, 0 … n) — a phone's 250 ms flush: a new chunk at every 15-tick window */
export function cutsFlush(run, ticks = 15) {
  const cuts = [0];
  for (let k = 1; k < run.lt.length; k++) if (Math.floor(run.lt[k] / ticks) !== Math.floor(run.lt[k - 1] / ticks)) cuts.push(k);
  cuts.push(run.lt.length);
  return cuts;
}
/** exactly `n` chunks (the events shared out evenly) */
export const cutsN = (run, n) => Array.from({ length: n + 1 }, (_, i) => Math.round(i * run.lt.length / n));
/** a phone's flush, but ONE chunk (from about `from` of the way in) of exactly `len` characters → its cuts, or null when none fits */
export function cutsWithOne(run, len, from = 0.5) {
  const E = entriesOf(run), base = cutsFlush(run);
  for (let a = Math.floor(E.length * from); a < E.length - 400; a++) {
    let n = 0, b = a;
    while (b < E.length && n + E[b].length <= len) n += E[b++].length;
    if (n !== len) continue;
    return [...base.filter(c => c < a), a, b, ...base.filter(c => c > b)];
  }
  return null;
}
/** the proof node's chunks for `cuts`: { i: { s, at } } — `at` = tick 0's server time + its last move's tick + the line's lag */
export function chunksOf(run, cuts, tick0At, lag = 140) {
  const E = entriesOf(run), c = {};
  for (let i = 0; i + 1 < cuts.length; i++) {
    const a = cuts[i], b = cuts[i + 1];
    c[i] = { s: E.slice(a, b).join(''), at: Math.round(tick0At + run.lt[b - 1] * MS) + lag };
  }
  return c;
}
/** a node's longest chunk + its count */
export const shapeOf = c => ({ n: Object.keys(c).length, longest: Object.values(c).reduce((m, x) => Math.max(m, x.s.length), 0) });
