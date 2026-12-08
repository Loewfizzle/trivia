// SIDEWAYS P6B — THE REAL-LIKE DRIVERS (docs/sideways.md "THE SEE LINE"; tests/sideways-seeline.test.mjs + scripts/sideways-seeline.mjs): the
// drivers that drive the road the way real thumbs do — not the pace clock's ideal centre-line car. THE FINDING (P6B): a driver who keeps the
// TIGHT INSIDE LINE (what PERFECT rewards) drives AHEAD of the pace — 2 – 4 s ahead by a few minutes in — and a stage's cars came onto the road
// at the bridge's far end right in front of them (Bill's recording). A wide weaver LAGS it.
//   fast   the inside line through every corner (the PERFECT line) — AHEAD of the pace (4 s by 4 minutes in: it REPRODUCES Bill's car on
//          v7 — cars came onto the road inside the picture, 45 m from its nose. A pure-pursuit "racing line" was tried: it leaves the road)
//   tight  the inside line, a little less of it
//   slow   a wide weaver: the line swings edge to edge every 1.5 s — BEHIND the pace (the most lag a thumb that stays on the road shows)
//   wide   the outside line through every corner — behind the pace
// Each is a plain driver (simple() — the bots' own, bot.js) on the road WITHOUT cars (`traffic: 0` — the same road: traffic has its own
// dice), so it drives on through every car: what is measured is where each car FIRST EXISTS for that driver — on a second copy of the road
// WITH the cars, fed the driver's own position every tick exactly as engine.js#step feeds its run's car (traffic.js#trafficSee — the run's
// own car decides THE SEE LINE). `driveRoad(name, seed, T, ticks, see)` → { lead, lag, ticks } (see(C, K) is called every tick after the
// cars' road is built to the car + AHEAD).
import { createRun, resetRun, tick, ST_RUN } from '../../js/games/sideways/engine.js';
import { createCourse, resetCourse, ensure, MASK } from '../../js/games/sideways/course.js';
import { trafficSee } from '../../js/games/sideways/traffic.js';
import { DS, DEG, AHEAD, START_AT, TICK_HZ, IN_NONE, IN_LEFT, IN_RIGHT } from '../../js/games/sideways/tuning.js';

/** [look (ticks of driving), dead band (A16), pull to the line (/16), the line: thirds of the half width — a function of the car + its road] */
export const DRIVERS = Object.freeze({
  fast: { look: 16, band: 3 * DEG, pull: 8, line: (K, C) => C.ps[K.idx & MASK] * 2, gap: 7 },
  tight: { look: 16, band: 3 * DEG, pull: 8, line: (K, C) => C.ps[K.idx & MASK], gap: 7 },
  slow: { look: 20, band: 4 * DEG, pull: 6, line: K => (Math.floor(K.t / 90) & 1 ? 2 : -2), gap: 9 },
  wide: { look: 20, band: 4 * DEG, pull: 8, line: (K, C) => -C.ps[K.idx & MASK] * 2, gap: 8 },
});
export const DRIVER_NAMES = Object.freeze(Object.keys(DRIVERS));

function simple(K, C, D) {
  const look = Math.floor(D.look * K.spd / DS), th = D.line(K, C), line = th !== 0 ? Math.floor(C.pw[K.idx & MASK] * th / 3) : 0;
  const err = C.ph[(K.idx + look) & MASK] - K.h - (((K.lat - line) * D.pull) >> 4);
  if (K.held) return K.side * err > 0 ? K.inp : IN_NONE;
  return err > D.band ? IN_RIGHT : err < 0 - D.band ? IN_LEFT : IN_NONE;
}

/** THE PACE CLOCK's tick at every sample (course.js#emit's own sum), read off a road as it is built */
export function pacer() {
  const at = new Float64Array(1 << 19);
  let k = 0, pc = 0;
  return {
    at,
    feed(C) { for (; k < C.n; k++) { at[k] = pc / 4096; if (k >= START_AT && C.pv[k & MASK] > 0) pc += Math.floor(DS * 4096 / C.pv[k & MASK]); } },
  };
}

/** a plain driver's whole drive on `seed` (T's road, no cars) for `ticks`; `see(C, K)` every tick on the road WITH the cars (its own copy) */
export function driveRoad(name, seed, T, ticks, see) {
  const D = DRIVERS[name], R = createRun(), T0 = Object.freeze({ ...T, traffic: 0 });
  resetRun(R, seed, T0);
  const C = createCourse(); resetCourse(C, seed, T);
  const K = R.car, P = pacer();
  let since = 99, lead = 0, lag = 0;
  while (K.st === ST_RUN && K.t < ticks) {
    since++;
    let inp = K.inp;
    if (since >= D.gap) { inp = simple(K, R.course, D); if (inp !== K.inp) since = 0; }
    tick(R, inp);
    ensure(C, K.idx + AHEAD);
    trafficSee(C, K.al, K.t);
    P.feed(R.course);
    const d = P.at[K.idx] - K.t;
    if (d > lead) lead = d; if (-d > lag) lag = -d;
    see(C, K);
  }
  return { lead: lead / TICK_HZ, lag: lag / TICK_HZ, ticks: K.t, corners: K.corners, stage: K.stage };
}
