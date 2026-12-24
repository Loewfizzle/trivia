// BOT BLITZ — THE PURE ENGINE (P1 — docs/botblitz.md "THE RULES"; JAYWALK's contract): 60 ticks a second, INTEGERS ONLY, no Math.random, no Date, no frame
// clock. A run = (seed, the steering log): the same two give the same run on every phone and in a replay. The bodies on screen are decoration.
import { SPEED, LANE_HALF, START, COUNT_MAX, BODIES, BOT_HALF, WIDTH_K, ADD, SUB, MUL, DIV, CEILING } from './tuning.js';
import { rowAt } from './course.js';

/** the whole square root of a whole number (integer checks round Math.sqrt's own answer) */
export function isqrt(n) {
  let r = Math.floor(Math.sqrt(n));
  while (r * r > n) r--;
  while ((r + 1) * (r + 1) <= n) r++;
  return r;
}
/** the army's half width (FP) — a pure function of its count; past BODIES it grows no wider */
export const halfWidth = n => (n < 1 ? 0 : BOT_HALF + isqrt((Math.min(n, BODIES) - 1) * WIDTH_K));
/** how far from the middle the centre may stand: the army's edge stays inside the rails */
export const reachOf = n => Math.max(0, LANE_HALF - halfWidth(n));
/** a gate on a count: ÷ floors · − under 1 = 0 (OUT) · never over COUNT_MAX */
export function applyGate(count, op, n) {
  const v = op === ADD ? count + n : op === SUB ? count - n : op === MUL ? count * n : op === DIV ? Math.floor(count / n) : count;
  return v < 1 ? 0 : v > COUNT_MAX ? COUNT_MAX : v;
}
const clampX = (x, n) => { const r = reachOf(n); return x < -r ? -r : x > r ? r : x; };

export const ST_RUN = 0, ST_OUT = 1, ST_CEILING = 2;
/** a new run: `x` = where the thumb asks the centre to be · `cx` = where it stands (the ask, inside the rails) */
export function createRun({ seed, count = START } = {}) {
  return { seed: String(seed), t: 0, y: 0, x: 0, cx: 0, count, peak: count, gate: 0, st: ST_RUN, by: 0, row: rowAt(String(seed), 0), log: [] };
}
export const isOver = run => run.st !== ST_RUN;
/** the thumb moved: the centre is asked for at `x` (FP) from the NEXT tick on. One change event a tick at most → true when it was logged */
export function steer(run, x) {
  const v = Math.round(x) || 0;
  if (run.st !== ST_RUN || v === run.x) return false;
  const L = run.log, last = L.length ? L[L.length - 1] : null;
  if (last && last[0] === run.t) last[1] = v; else L.push([run.t, v]);
  run.x = v;
  return true;
}
/** ONE tick. `ev` (a list, or none) takes what happened: { k: 'gate', i, side, op, n, from, to } · { k: 'out', by } */
export function step(run, ev = null) {
  if (run.st !== ST_RUN) return;
  run.t++;
  run.cx = clampX(run.x, run.count);
  run.y += SPEED;
  if (run.y >= run.row.y) {
    // THE GATE IS TAKEN BY THE CENTRE: left of the middle — or exactly on it — is the left gate
    const R = run.row, side = run.cx > 0 ? 1 : 0, g = side ? R.r : R.l, from = run.count, to = applyGate(from, g[0], g[1]);
    run.count = to; run.gate++;
    if (to > run.peak) run.peak = to;
    if (ev) ev.push({ k: 'gate', i: R.i, side, op: g[0], n: g[1], from, to });
    if (to < 1) { run.st = ST_OUT; run.by = g[0]; if (ev) ev.push({ k: 'out', by: g[0] }); return; }
    run.cx = clampX(run.x, to);
    run.row = rowAt(run.seed, R.i + 1);
  }
  if (run.t >= CEILING) run.st = ST_CEILING;
}
/** the state as one uint32 (FNV-1a over its numbers): the golden runs + the replay's proof */
export function hashOf(run) {
  let h = 0x811c9dc5;
  for (const v of [run.t, run.y, run.x, run.cx, run.count, run.peak, run.gate, run.st, run.by]) for (let s = 0; s < 32; s += 8) { h ^= (v >>> s) & 255; h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}
/** what a finished (or stopped) run was */
export const resultOf = run => ({ seed: run.seed, ticks: run.t, gates: run.gate, count: run.count, peak: run.peak, by: run.by, st: run.st, hash: hashOf(run) });
/** THE REPLAY: the seed + the log ([tick, x] change events) → the same run. `at(run)` is told every tick; `until` stops it there */
export function replay({ seed, log = [], count = START, until = CEILING, at = null }) {
  const run = createRun({ seed, count });
  let k = 0;
  while (run.st === ST_RUN && run.t < until) {
    while (k < log.length && log[k][0] <= run.t) steer(run, log[k++][1]);
    step(run);
    if (at) at(run);
  }
  return run;
}
