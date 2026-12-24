// BOT BLITZ — THE AUTOPILOT (P1 — the tests + the lab's ?auto=1): it takes the gate that leaves the bigger army and slides there like a thumb would.
// PURE: a run → where the centre should be (FP).
import { applyGate, reachOf } from './engine.js';

/** the better side of the pair ahead: −1 left · 1 right (a tie: the left) */
export function betterSide(run) {
  const R = run.row;
  return applyGate(run.count, R.r[0], R.r[1]) > applyGate(run.count, R.l[0], R.l[1]) ? 1 : -1;
}
/** the centre's next place: `rate` FP a tick towards the better half's middle, from `wait` ticks after the last pair */
export function autopilot(run, { rate = 60, away = 2100, worst = false } = {}) {
  const side = betterSide(run) * (worst ? -1 : 1), to = side * Math.min(away, Math.max(300, reachOf(run.count))), d = to - run.x;
  return run.x + (d > rate ? rate : d < -rate ? -rate : d);
}
