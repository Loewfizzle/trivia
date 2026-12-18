// SIDEWAYS P6B — THE SEE LINE (js/games/sideways/traffic.js#trafficSee — docs/sideways.md "THE SEE LINE"; Bill's recording after P6: "the spawn
// issue is still there" — a car faded in 1 – 2 car lengths ahead of him right off a GEAR UP bridge). THE CAUSE: v7 laid a stage's cars on THE
// PACE CLOCK (an ideal centre-line car) and a car came onto the road the moment it passed the bridge's far end; a player who keeps THE TIGHT
// INSIDE LINE (the PERFECT line) drives AHEAD of the pace — 4 – 5 s by a few minutes in — so the cars came on right in front of him. P6's
// proofs only ever looked at the pace (and at bots, who hold the middle and LAG it). THE RULE (absolute — v8): measured from THE PLAYER'S OWN
// CAR, no car ever exists closer than THE SEE LINE (its REAR ≥ 72 m ahead of your NOSE — its centre then past the view's far fade: never in
// the picture on its first frame) — for ANY driver: fast, slow, drifting wide, lagging or leading the pace by any amount.
//   scripts/sideways-seeline.mjs = the whole table (500 seeds × every driver + the bots, v7 → v8) — Downloads\NEON\sideways-p6b\logs\
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, resetRun, tick, replay, logOf, copyCar, createCar, step, ST_RUN } from '../js/games/sideways/engine.js';
import { carAlong, trafficSee, TRAFFIC_SLOTS, TRAFFIC_MAX } from '../js/games/sideways/traffic.js';
import { createCourse, resetCourse, ensure } from '../js/games/sideways/course.js';
import { createBot, playBot } from '../js/games/sideways/bot.js';
import { TUNE, RULE_SETS, TRAFFIC, KINDS, CAR_BOX, CAR_FAR, FP, DS, TICK_HZ, IN_LEFT, IN_RIGHT, IN_NONE } from '../js/games/sideways/tuning.js';
import { driveRoad, DRIVER_NAMES, stretchMeter } from './fixtures/sideways-drivers.mjs';
import { seedOf } from '../js/games/sideways/logic.js';
import { createSim } from '../js/games/sideways/matchsim.js';
import { createGhost, feedGhost, stepGhost, stepWatch } from '../js/games/sideways/ghosts.js';

const SEEDS = 500, SECS = 240;
const PL = CAR_BOX[0] / 100, KL = KINDS.map(k => k[0] / 100), LINE = TRAFFIC.lineCm / 100, FAR_IN = CAR_FAR[0];

/** every car a driver meets: where it FIRST is on the road (rear → your nose, m) + whether its centre is inside the picture's reach (< FAR_IN) */
function meter() {
  const M = { cars: 0, min: 1e9, under: 0, inView: 0, ids: new Set(), worst: '' };
  M.see = (C, K, seen, tag) => {
    for (let s = 0; s < TRAFFIC_SLOTS; s++) {
      if (C.tsK[s] < 0) continue;
      for (let j = 0; j < C.tsN[s]; j++) {
        const key = C.tsK[s] * 64 + j;
        if (seen.has(key)) continue;
        const a = carAlong(C, s, j, K.t);
        if (a < 0) continue;
        seen.add(key); M.ids.add(`${tag}:${key}`); M.cars++;
        const k = C.tck[s * TRAFFIC_MAX + j], rear = (a - K.al) / FP - KL[k] - PL;
        if (rear < M.min) { M.min = rear; M.worst = `${tag} stage ${C.tsK[s] + 1 + C.T.from} at ${(K.t / TICK_HZ).toFixed(1)} s`; }
        if (rear < LINE - 0.01) M.under++;
        if ((a - K.idx * DS) / FP < FAR_IN) M.inView++;
      }
    }
  };
  return M;
}
function drivers(T, names, seeds = SEEDS, secs = SECS) {
  const out = {};
  for (const d of names) {
    const M = meter();
    let lead = 0, lag = 0;
    for (let seed = 1; seed <= seeds; seed++) {
      const seen = new Set();
      const r = driveRoad(d, seed, T, secs * TICK_HZ, (C, K) => M.see(C, K, seen, seed));
      if (r.lead > lead) lead = r.lead; if (r.lag > lag) lag = r.lag;
    }
    out[d] = Object.assign(M, { lead, lag });
  }
  return out;
}
const row = (n, M) => `${n} ${M.cars} cars · closest ${M.min.toFixed(1)} m · under the line ${M.under} · inside the picture ${M.inView} · ahead of the pace ≤ ${M.lead.toFixed(2)} s · behind ≤ ${M.lag.toFixed(2)} s`;

test('THE TABLE: v8 = v7 + THE SEE LINE (one road, one pattern); the line is past the view\'s far fade for every kind — never in the picture on a car\'s first frame', () => {
  assert.equal(TUNE.v, 14); assert.equal(TUNE.line, 1); assert.equal(RULE_SETS.v13.line, 1); assert.equal(RULE_SETS.v12.line, 1); assert.equal(RULE_SETS.v8.line, 1); assert.equal(RULE_SETS.v7.line, 0); assert.equal(RULE_SETS.v6.line, 0);
  assert.equal(RULE_SETS.v7.stages, RULE_SETS.v8.stages); assert.equal(RULE_SETS.v7.fair, TUNE.fair);   // (FIX A: v9 = v8's rules on THE CURVE KEEPS CLIMBING's table)
  assert.equal(TRAFFIC.lineCm, 7200); assert.equal(TRAFFIC.lineT, 90, '1.5 s of travel');
  for (const [hl] of KINDS) assert.ok(LINE + PL + hl / 100 > FAR_IN + 2, `a car's centre on its first frame is past the far fade (2 m + — the view measures from your sample, behind your centre: ${(LINE + PL + hl / 100).toFixed(1)} > ${FAR_IN} m)`);
  const top = Math.max(...TUNE.stages.map(r => r[1])) / 10;
  assert.ok(LINE >= top * TRAFFIC.lineT / TICK_HZ, `the 72 m is ≥ 1.5 s of travel at the top speed (${top} m/s)`);
});

test(`THE BUG, REPRODUCED ON v7 (before): the inside-line driver runs AHEAD of the pace and cars come onto the road INSIDE THE PICTURE (${SEEDS} seeds × ${SECS} s)`, () => {
  const { fast } = drivers(RULE_SETS.v7, ['fast']);
  console.log(`  v7 (before): ${row('fast', fast)} — the closest: ${fast.worst}`);
  assert.ok(fast.lead > 4, `the inside line drives > 4 s ahead of the pace (${fast.lead.toFixed(2)} s)`);
  assert.ok(fast.inView > 50 && fast.min < 0, `v7: cars came on inside the picture (${fast.inView}), the closest beside the car (${fast.min.toFixed(1)} m)`);
});

test(`THE SEE LINE (after — v8): ZERO cars ever exist closer than the line, ZERO come on inside the picture — every driver, from the start + on the hardest road (${SEEDS} seeds × ${SECS} s)`, () => {
  for (const from of [0, 8]) {
    const T = Object.freeze({ ...TUNE, from });
    const all = drivers(T, DRIVER_NAMES);
    for (const d of DRIVER_NAMES) {
      const M = all[d];
      console.log(`  v8 ${from ? 'from stage 9' : 'from the start'}: ${row(d.padEnd(5), M)}`);
      assert.ok(M.cars > (from ? 300 : 1000), `${d}: cars met (${M.cars})`);   // (7A — v10: a `from` road's first stage is a JUMP stage — its cars come on after the landing, and the wide driver seldom lives past it)
      assert.equal(M.under, 0, `${d} (${from}): no car ever exists closer than THE SEE LINE — the closest ${M.min.toFixed(1)} m (${M.worst})`);
      assert.equal(M.inView, 0, `${d} (${from}): no car ever comes on inside the picture`);
    }
  }
});

test('THE PLAYER\'S ANCHOR (the add-on — Bill: "for a while there were no cars at all"): a driver AHEAD of the pace meets every stage\'s FULL density from the bridge to the exit — v7 left it a stage\'s first cars behind it; no car-free stretch longer than the stage\'s own pattern can lay', () => {
  const late = (T, d) => {
    const out = [];
    for (let seed = 1; seed <= 150; seed++) { const M = stretchMeter(); driveRoad(d, seed, T, 300 * TICK_HZ, (C, K) => M.see(C, K)); out.push(...M.stages().filter(x => x.stage + 1 >= 5)); }
    return out;
  };
  const per = L => L.reduce((a, x) => a + x.cars, 0) / L.length;
  // (7A: measured on v9's road — v10's JUMP stages lay their cars from the landing on: the jump is the stage's set piece, so a jump stage
  //  has fewer cars by design; THE PLAYER'S ANCHOR is the same code on both)
  const f7 = late(RULE_SETS.v7, 'fast'), f8 = late(RULE_SETS.v9, 'fast'), t8 = late(RULE_SETS.v9, 'tight');
  console.log(`  stage 5 +: the inside-line driver meets ${per(f7).toFixed(2)} cars a stage on v7 → ${per(f8).toFixed(2)} on v8 (the tight line ${per(t8).toFixed(2)}) · ${f8.length} stages`);
  assert.ok(f8.length > 100 && per(f8) > per(f7) * 1.15, 'v8: the fast driver meets more of each stage\'s cars (the stage is timed from its own car)');
  for (const x of [...f8, ...t8]) {
    assert.ok(Math.max(x.gap, x.tail) <= x.normal + 1, `stage ${x.stage + 1}: no car-free stretch longer than its pattern lays (${Math.max(x.gap, x.tail).toFixed(1)} s vs ${x.normal.toFixed(1)} s)`);
    assert.ok(x.head <= 8, `stage ${x.stage + 1}: the first car comes within THE CLEAR STRETCH's reach (${x.head.toFixed(1)} s)`);
  }
});

test('PHONE = JUDGE (the add-on — Bill\'s 142 off THE BOARD): a FAST player\'s road built 1,200 samples ahead (the phone\'s view) and 320 (the judge) hold the SAME cars near the car at every tick on v8 — v7\'s prune (on the bridge\'s DRAWING) did not', () => {
  const near = (rs, seeds) => {
    let n = 0, touch = 0;
    for (let seed = 1; seed <= seeds; seed++) {
      const T = RULE_SETS[rs], P = createCourse(); resetCourse(P, seed, T);
      driveRoad('fast', seed, T, 300 * TICK_HZ, (J, K) => {
        ensure(P, K.idx + 1200); trafficSee(P, K.al, K.t);
        for (let s = 0; s < TRAFFIC_SLOTS; s++) for (let j = 0; j < TRAFFIC_MAX; j++) {
          const a1 = P.tsK[s] >= 0 ? carAlong(P, s, j, K.t) : -1, a2 = J.tsK[s] >= 0 ? carAlong(J, s, j, K.t) : -1;
          const n1 = a1 >= 0 && Math.abs(a1 - K.al) < 80 * FP, n2 = a2 >= 0 && Math.abs(a2 - K.al) < 80 * FP;
          if (n1 !== n2) { n++; if (Math.abs((n1 ? a1 : a2) - K.al) < 6 * FP) touch++; }
        }
      });
    }
    return { n, touch };
  };
  const v7 = near('v7', 60), v8 = near('v8', 100);
  console.log(`  a car near the fast driver on ONE road only: v7 ${v7.n} car-ticks (${v7.touch} within touching distance) → v8 ${v8.n}`);
  assert.ok(v7.touch > 0, 'v7 (before): the judge met cars the phone never showed');
  assert.equal(v8.n, 0, 'v8: the phone\'s road = the judge\'s, car for car, every tick');
});

test('THE BOTS (the engine\'s own runs, the cars on): never a car under THE SEE LINE; a run\'s replay = the run (the judge decides the same cars)', () => {
  for (const sk of ['great', 'decent']) {
    const M = meter();
    for (let seed = 1; seed <= 6; seed++) {
      const R = createRun(); resetRun(R, seed, TUNE);
      const bot = createBot(sk, seed), seen = new Set(), K = R.car;
      while (K.st === ST_RUN && K.t < 90 * TICK_HZ) { tick(R, bot.held(R)); M.see(R.course, K, seen, seed); }
      const R2 = createRun(); replay(seed, logOf(R), TUNE, R2, K.t);
      assert.equal(R2.car.hash, K.hash, `${sk} seed ${seed}: the replay's car = the live car (THE SEE LINE decided the same)`);
      // (the live run's road is built further ahead — the bot's look-ahead builds it — so a later stage may be laid + its far cars already ON
      //  there, not yet here: every word BOTH have given is the same)
      let both = 0;
      for (let q = 0; q < R.course.tlv.length; q++) if (R.course.tlv[q] && R2.course.tlv[q] && R.course.tck[q] >= 0) { both++; assert.equal(R2.course.tlv[q], R.course.tlv[q], `${sk} seed ${seed}: car ${q}'s word the same in the replay`); }
      assert.ok(both > 0);
    }
    console.log(`  v8 ${row(sk.padEnd(6), Object.assign(M, { lead: 0, lag: 0 }))}`);
    assert.ok(M.cars > 50); assert.equal(M.under, 0); assert.equal(M.inView, 0);
  }
});

test('ONLY THE RUN\'S OWN CAR DECIDES: a look-ahead\'s copy (the bots\' plans, the drawn-car guess) never writes a word; it reads an undecided car as there', () => {
  const R = createRun(); resetRun(R, 4, TUNE);
  for (let i = 0; i < 40 * TICK_HZ && R.car.st === ST_RUN; i++) tick(R, i % 80 < 30 ? IN_LEFT : i % 80 < 55 ? IN_RIGHT : IN_NONE);
  const before = Array.from(R.course.tlv), U = Array.from(R.course.tsU), P = createCar();
  copyCar(P, R.car);
  for (let i = 0; i < 600 && P.st === ST_RUN; i++) step(P, R.course, IN_NONE);   // (ten seconds of look-ahead up the road)
  assert.deepEqual(Array.from(R.course.tlv), before, 'no word written by a copy');
  assert.deepEqual(Array.from(R.course.tsU), U);
  // … and the run's own next tick still decides
  let n = 0;
  for (let i = 0; i < 600 && R.car.st === ST_RUN; i++) { tick(R, IN_NONE); }
  for (let q = 0; q < R.course.tlv.length; q++) if (R.course.tlv[q] !== before[q]) n++;
  assert.ok(n > 0 || R.car.st !== ST_RUN, 'the run\'s own car went on deciding');
});

test('THE ACE stays never-out on traffic\'s account (v8 only ever takes cars away)', () => {
  for (const from of [0, 8]) {
    const T = Object.freeze({ ...TUNE, from });
    for (let seed = 1; seed <= 3; seed++) {
      const r = playBot('ace', seed, T, 40 * TICK_HZ);
      assert.ok(r.st === ST_RUN || r.why === 0, `the ace, seed ${seed} from ${from}: never out on a car`);
    }
  }
});

test('A MATCH\'S GHOSTS: a rival\'s own road decides THE SEE LINE by their CONFIRMED car — the same word as their own phone + the judge; their predictions + WATCH never write one', () => {
  const seed = seedOf('SEE', 'ghosts', 1_800_000_000_000), CAP = 90 * TICK_HZ, sim = createSim(seed, 4, { skills: ['great', 'great', 'decent', 'decent'], cap: CAP });
  const G = sim.runs.map(() => createGhost(seed, TUNE));
  // their own phones (the truth — the judge's run): the bots' logs replayed, step by step beside the ghosts
  const truth = sim.runs.map(() => { const R = createRun(); resetRun(R, seed, TUNE); return { R, i: 0, inp: 0 }; });
  const upTo = (k, t) => { const o = truth[k], R = o.R, L = sim.runs[k].log; while (R.car.st === ST_RUN && R.car.t < t) { while (o.i < L.length && (L[o.i] >> 2) <= R.car.t + 1) { o.inp = L[o.i] & 3; o.i++; } tick(R, o.inp); } return R; };
  let both = 0;
  for (let t = 10 * TICK_HZ; t <= CAP; t += 10 * TICK_HZ) {
    const nodes = sim.reveal(t);
    sim.runs.forEach((B, k) => {
      feedGhost(G[k], nodes[B.uid]); stepGhost(G[k], t, t * 1000 / TICK_HZ); stepWatch(G[k], t - 90);
      const a = G[k].C, b = upTo(k, G[k].conf.t).course;
      for (let q = 0; q < a.tlv.length; q++) {
        const s0 = Math.floor(q / TRAFFIC_MAX);
        if (a.tlv[q] && b.tlv[q] && a.tck[q] >= 0 && b.tck[q] >= 0 && a.tsK[s0] === b.tsK[s0] && a.tsA[s0] === b.tsA[s0]) { both++; assert.equal(a.tlv[q], b.tlv[q], `${B.uid} at ${t}: car ${q}'s word on the ghost's road = on their phone`); }
      }
      if (truth[k].R.car.t === G[k].conf.t) assert.equal(G[k].conf.hash, truth[k].R.car.hash, `${B.uid}: the confirmed ghost = their own run`);
    });
  }
  assert.ok(both > 150, `${both} words compared`);
});
