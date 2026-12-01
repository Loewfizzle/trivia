// JAYWALK SMOOTH — THE ONE READING of a list of frame intervals (PURE, no DOM): the lab's meter (lab-hud.js) + every perf run (tests/integration).
/** a dropped frame: an interval past one 60 Hz frame's slack · a BIG drop: two frames or more */
export const DROP_MS = 20, BIG_MS = 33;

/** SMOOTH 2 — WHAT KIND OF DROP (PURE): a LATE frame = an interval past DROP_MS, not BIG, whose next one wins the time back (the two together are still
 *  two frames: the callback ran late, no picture was lost) · `bigJs` = BIG intervals after a frame whose own JS took `jsMs` or more (`work[i]`): the
 *  rest of the BIG frames came from outside the page's JS (the GPU, the compositor, the system) */
export const LATE_PAIR_MS = 37, JS_BIG_MS = 14;
export function dropKinds(list, work = null, { pairMs = LATE_PAIR_MS, jsMs = JS_BIG_MS } = {}) {
  let late = 0, bigJs = 0;
  for (let i = 0; i < list.length; i++) {
    const v = list[i];
    if (v > DROP_MS && v <= BIG_MS && i + 1 < list.length && v + list[i + 1] <= pairMs) late++;
    if (v > BIG_MS && work && work[i] >= jsMs) bigJs++;
  }
  return { late, bigJs };
}

/** TAP (Nov 30) — THE TAP LINE (PURE): lift → the first drawn frame with the kid moving (ms, each tap on a standing kid that HOPPED — a refused hop is
 *  never timed: SEASONS 2) + the worst one's lane (`at[i]`: the lane he stood on) + the taps dropped */
export const tapLine = (list, eaten, at = null) => { let sum = 0, w = 0, k = -1; for (let i = 0; i < list.length; i++) { sum += list[i]; if (list[i] > w) { w = list[i]; k = i; } } const ms = v => (list.length ? v.toFixed(0) : '—'); return `TAP avg ${ms(sum / (list.length || 1))} · EATEN ${eaten}\nworst ${ms(w)} ms${at && k >= 0 && at[k] != null ? ` @ L${at[k]}` : ''}`; };

/** PURE: frame intervals (ms) → { n, fps, drops, big, p50, p95, p99, worst } — the meter's + the perf runs' ONE reading */
export function frameStats(list, { dropMs = DROP_MS, bigMs = BIG_MS } = {}) {
  const a = Array.from(list).filter(v => v > 0).sort((x, y) => x - y), n = a.length;
  if (!n) return { n: 0, fps: 0, drops: 0, big: 0, p50: 0, p95: 0, p99: 0, worst: 0 };
  const at = p => a[Math.min(n - 1, Math.floor(n * p))];
  let sum = 0, drops = 0, big = 0;
  for (const v of a) { sum += v; if (v > dropMs) drops++; if (v > bigMs) big++; }
  return { n, fps: 1000 * n / sum, drops, big, p50: at(0.5), p95: at(0.95), p99: at(0.99), worst: a[n - 1] };
}
