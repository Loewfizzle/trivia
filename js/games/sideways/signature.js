// SIDEWAYS — THE SCRIPT'S SIGNATURE (FIX A — the review's M1 (b); the owner, Dec 9: LOGGED for a week, NEVER a hold yet — docs/sideways.md
// "THE HOLD"). PURE + INTEGERS ONLY: the judge's own replay of a run's input events, with A FRESH ACE (bot.js — the look-ahead script) asked at
// every input change where no traffic car is near (≤ SIG.cap of them a run):
//   ACE-WANT   the share of those changes whose NEW input is the one the ace wants at that very tick
//   ACE-AGREE  … and the ace still wanted the OLD input one tick before (the change landed on the EXACT tick the script would make it)
// Reviewer 1's measure (5,760 runs, rule set v8 — Downloads\NEON\sideways-review\probes-scoring\audit-rules\hold-run.mjs): the ace + its lag /
// jitter variants ≥ 40 % AGREE or ≥ 80 % WANT in 96 – 100 % of runs; every honest model (the bots' hands, the inside-line thumbs) 0.0 – 0.3 %.
// No real thumb has been measured yet (the great bot's WANT reaches 0.78) — that is what the week's log is for. ≈ 0.1 s a 40-corner run.
import { createRun, resetRun, tick, createCar, copyCar, ST_RUN } from './engine.js';
import { createBot } from './bot.js';
import { trafficNear } from './traffic.js';
import { MASK } from './course.js';
import { FP } from './tuning.js';

/** from: a run of fewer corners is not measured · cap: the changes asked at most · agree / want: the review's proposed lines (shown, never enforced) */
export const SIG = Object.freeze({ from: 40, cap: 300, agree: 400, want: 800 });
const NEAR_BACK = 8 * FP, NEAR_AHEAD = 70 * FP;

/**
 * the signature of one judged run: its seed, its input events (tick * 4 + the input — the judge's `ev`), its rule set's table, the tick it
 * stopped at (a match's cap; 0 = none) → { n: the changes asked, a: ACE-AGREE ‰, w: ACE-WANT ‰ } (n 0 → a 0 · w 0)
 */
export function signatureOf(seed, ev, T, stopAt = 0) {
  const R = createRun();
  resetRun(R, seed, T);
  const K = R.car, C = R.course, now = createCar(), before = createCar(), Rn = { car: now, course: C }, Rb = { car: before, course: C };
  let inp = 0, at = 0, n = 0, agree = 0, want = 0, have = false;
  while (K.st === ST_RUN && (!stopAt || K.t < stopAt) && at < ev.length && n < SIG.cap) {
    let was = inp, changed = false;
    if (at < ev.length && (ev[at] >> 2) === K.t + 1) { inp = ev[at] & 3; at++; changed = true; }
    if (changed && n < SIG.cap && !trafficNear(C, K.al, K.t, C.pg[K.idx & MASK], NEAR_BACK, NEAR_AHEAD)) {
      n++;
      copyCar(now, K);
      const w1 = createBot('ace', 1).held(Rn);
      const w0 = have && before.t === K.t - 1 ? createBot('ace', 1).held(Rb) : was;
      if (w1 === inp) { want++; if (w0 === was) agree++; }
    }
    copyCar(before, K); have = true;
    tick(R, inp);
  }
  return n ? { n, a: Math.round(agree * 1000 / n), w: Math.round(want * 1000 / n) } : { n: 0, a: 0, w: 0 };
}
/** would the review's proposed rule flag it? (40+ corners, 60+ changes asked, ACE-AGREE ≥ 40 % or ACE-WANT ≥ 80 %) — /admin's mark only */
export const sigFlag = (corners, s) => !!s && corners >= SIG.from && s.n >= 60 && (s.a >= SIG.agree || s.w >= SIG.want);
