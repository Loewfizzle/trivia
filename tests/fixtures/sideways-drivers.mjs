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
import { createRun, resetRun, tick, resultOf, logOf, ST_RUN, jumpAhead } from '../../js/games/sideways/engine.js';
import { createBot } from '../../js/games/sideways/bot.js';
import { createCourse, resetCourse, ensure, stageRow, MASK } from '../../js/games/sideways/course.js';
import { trafficSee, trafficNear, carAlong, TRAFFIC_SLOTS } from '../../js/games/sideways/traffic.js';
import { DS, DEG, FP, AHEAD, START_AT, TICK_HZ, COL, TRAFFIC, KINDS, CAR_BOX, IN_NONE, IN_LEFT, IN_RIGHT } from '../../js/games/sideways/tuning.js';

const KLX = Math.floor(Math.max(...KINDS.map(k => k[0])) * FP / 100), PLX = Math.floor(CAR_BOX[0] * FP / 100);

/** [look (ticks of driving), dead band (A16), pull to the line (/16), the line: thirds of the half width — a function of the car + its road] */
export const DRIVERS = Object.freeze({
  fast: { look: 16, band: 3 * DEG, pull: 8, line: (K, C) => C.ps[K.idx & MASK] * 2, gap: 7 },
  tight: { look: 16, band: 3 * DEG, pull: 8, line: (K, C) => C.ps[K.idx & MASK], gap: 7 },
  slow: { look: 20, band: 4 * DEG, pull: 6, line: K => (Math.floor(K.t / 90) & 1 ? 2 : -2), gap: 9 },
  wide: { look: 20, band: 4 * DEG, pull: 8, line: (K, C) => -C.ps[K.idx & MASK] * 2, gap: 8 },
});
export const DRIVER_NAMES = Object.freeze(Object.keys(DRIVERS));

// (7A — v10's JUMPS: on a jump's straight every driver's line is its ramp's lane — the lane = 2 thirds of the half width — then its own line again)
const JUMP_EYE = 90 * FP;
function simple(K, C, D) {
  const j0 = C.T.jump ? jumpAhead(C, K.al, JUMP_EYE) : -1, jn = j0 >= 0 && K.idx >= C.jS[j0] ? j0 : -1;   // (on the jump's own straight only: never mid-corner)
  const look = Math.floor(D.look * K.spd / DS), th = jn >= 0 ? C.jN[jn] * 2 : D.line(K, C), line = th !== 0 ? Math.floor(C.pw[K.idx & MASK] * th / 3) : 0;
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

/**
 * P6B's add-on — THE EMPTY ROAD's meter (Bill: "for a while there were no cars at all"): feed it every tick (see(C, K) — the road WITH the
 * cars + your car); per stage it keeps the ticks you PASSED a car (its centre went from ahead of yours to behind), the tick you passed A
 * and the tick you reached the stage's exit. → stages(): [{ stage, head (A → the first car, s — THE CLEAR STRETCH), gap (the longest
 * between two cars passed, s), tail (the last car → the exit, s), cars, normal (the longest gap the stage's own pattern can lay, s) }]
 */
export function stretchMeter() {
  const last = new Map(), st = new Map();
  const S = k => { let o = st.get(k); if (!o) { o = { stage: k, a: -1, e: -1, passes: [], normal: 0 }; st.set(k, o); } return o; };
  return {
    see(C, K) {
      for (let s = 0; s < TRAFFIC_SLOTS; s++) {
        const k = C.tsK[s];
        if (k < 0) continue;
        const o = S(k);
        if (o.a < 0 && K.al >= C.tsA[s] * DS) o.a = K.t;
        if (o.e < 0 && C.tsE[s] !== 2147483647 && K.al >= C.tsE[s]) {
          o.e = K.t;
          const row = stageRow(k + C.T.from, C.T), dv = C.tsP[s] - C.tsV[s];
          o.normal = dv > 0 ? ((2 * KLX + 2 * PLX) / dv + TRAFFIC.swBase7 + 2 * TRAFFIC.swLane7 + 12 * (row.length > COL.tg ? row[COL.tg] : 0)) / TICK_HZ : 0;
        }
        for (let j = 0; j < C.tsN[s]; j++) {
          const a = carAlong(C, s, j, K.t), key = k * 64 + j;
          if (a < 0) continue;
          const d = a - K.al, p = last.get(key);
          if (p !== undefined && p > 0 && d <= 0) o.passes.push(K.t);
          last.set(key, d);
        }
      }
    },
    stages() {
      const out = [];
      for (const o of st.values()) {
        if (o.a < 0 || o.e < 0) continue;
        const P = o.passes.filter(t => t >= o.a && t <= o.e).sort((x, y) => x - y);
        let gap = 0;
        for (let i = 1; i < P.length; i++) if (P[i] - P[i - 1] > gap) gap = P[i] - P[i - 1];
        out.push({ stage: o.stage, cars: P.length, head: ((P.length ? P[0] : o.e) - o.a) / TICK_HZ, gap: gap / TICK_HZ, tail: (o.e - (P.length ? P[P.length - 1] : o.a)) / TICK_HZ, normal: o.normal });
      }
      return out.sort((x, y) => x.stage - y.stage);
    },
  };
}

/**
 * P6B's add-on — THE FAST BOT (a real-like FAST thumb on the road WITH the cars): the inside line (`tight` — AHEAD of the pace) while no car is
 * near, the great bot's own eyes (bot.js — THE LINE PLAN) while one is (70 m ahead): it dodges + lives long (150 + corners), so the phone
 * (its road built 1,200 samples ahead, as the view builds it) and the judge (the replay of its log) can be compared on fast runs.
 *   fastBot(seed) → { held(R) } · playFast(seed, T, ticks, { build }) → { result, log, lead }
 */
export function fastBot(seed) {
  const eyes = createBot('great', seed), D = DRIVERS.tight;
  let since = 99;
  return {
    held(R) {
      const K = R.car, C = R.course;
      since++;
      let inp = K.inp;
      if (trafficNear(C, K.al, K.t, C.pg[K.idx & MASK], 8 * FP, 70 * FP)) inp = eyes.held(R);
      else if (since >= D.gap) inp = simple(K, C, D);
      if (inp !== K.inp) since = 0;
      return inp;
    },
  };
}
export function playFast(seed, T, ticks, { build = 0, see = null } = {}) {
  const R = createRun(); resetRun(R, seed, T);
  const bot = fastBot(seed), K = R.car, P = pacer();
  let lead = 0;
  while (K.st === ST_RUN && K.t < ticks) {
    if (build) ensure(R.course, K.idx + build);   // (the phone: its view builds the road this far ahead)
    tick(R, bot.held(R));
    P.feed(R.course);
    const d = P.at[K.idx] - K.t; if (d > lead) lead = d;
    if (see) see(R.course, K);
  }
  return { R, result: resultOf(R), log: logOf(R), lead: lead / TICK_HZ };
}
