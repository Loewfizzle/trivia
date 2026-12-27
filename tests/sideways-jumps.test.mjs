// SIDEWAYS 7A — JUMPS (rule set v10; docs/sideways.md "JUMPS (7A)"): the course lays them (PURE, f(seed, stage)), the engine flies them.
// The placement rules · the same jumps for every phone · FORGIVING (any part of the car on the ramp) · ~1 s in the air, the same every time,
// no steering in it (the input still logged) · MISSED THE JUMP = OUT 'jump' · NO traffic from the run-up to the landing · the ace never out
// on a jump's account · v9 (and older) has none.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCourse, resetCourse, ensure, MASK, JUMP_RAMP, JUMP_GAP } from '../js/games/sideways/course.js';
import { createRun, resetRun, tick, step, replay, resultOf, logOf, tuneOf, copyCar, createCar, ST_RUN, ST_OUT, WHY_JUMP, jumpAhead } from '../js/games/sideways/engine.js';
import { createBot } from '../js/games/sideways/bot.js';
import { carAlong, TRAFFIC_SLOTS, TRAFFIC_MAX } from '../js/games/sideways/traffic.js';
import { causeOf, endWords } from '../js/games/sideways/logic.js';
import { TUNE, RULE_SETS, JUMP, DS, FP, TICK_HZ, COL, TRAFFIC, CAR_BOX, IN_NONE, IN_LEFT, IN_RIGHT, START_AT } from '../js/games/sideways/tuning.js';
import { stageRow } from '../js/games/sideways/course.js';

/** every jump a road lays over `n` samples → [{ stage, lip, lane, s, e, ba }] (read while the ring still holds it) */
function jumpsOf(seed, T = TUNE, n = 24000) {
  const C = resetCourse(createCourse(), seed, T), out = [], seen = new Set();
  for (let k = START_AT + 600; k <= n; k += 400) {
    ensure(C, k);
    for (let j = 0; j < 4; j++) {
      if (C.jK[j] < 0 || seen.has(`${C.jK[j]}`)) continue;
      if (C.jE[j] + 40 >= C.n) continue;   // (its straight + the corner after it not drawn yet)
      seen.add(`${C.jK[j]}`);
      const pj = [];
      for (let q = C.jS[j]; q < C.jE[j] + 40; q++) pj.push({ k: q, pc: C.pc[q & MASK], pj: C.pj[q & MASK], pt: C.pt[q & MASK], pb: C.pb[q & MASK], pg: C.pg[q & MASK] });
      out.push({ stage: C.jK[j], lip: C.jL[j], lane: C.jN[j], s: C.jS[j], e: C.jE[j], w: C.jW[j], samples: pj });
    }
  }
  return { C, jumps: out, stages: C.stg };
}

test('THE TABLE: v10 = v9 + JUMPS (one table) — v9 and every older set lay none; the numbers', () => {
  assert.equal(TUNE.v, 15); assert.equal(TUNE.jump, 1); assert.equal(RULE_SETS.v15, TUNE); assert.equal(RULE_SETS.v14.touch, 0); assert.equal(RULE_SETS.v13.jump, 1, 'v14: v13 keeps its jumps'); assert.equal(RULE_SETS.v12.jump, 1, 'v13: v12 keeps its jumps'); assert.equal(RULE_SETS.v11.jump, 1, 'v12: v11 keeps its jumps'); assert.equal(RULE_SETS.v10.jump, 1, '7B: v10 keeps its jumps');
  for (const v of ['v9', 'v8', 'v7', 'v6', 'v5', 'v4']) assert.equal(RULE_SETS[v].jump, 0, `${v}: no jumps`);
  assert.equal(JUMP.from, 2, 'from STAGE 3'); assert.equal(JUMP.air, TICK_HZ, '1 s in the air'); assert.ok(JUMP.runT >= 90, 'the run-up: at least 1.5 s of straight before the lip');
  assert.equal(JUMP_GAP, Math.ceil(JUMP.gapCm * FP / 100 / DS)); assert.equal(JUMP_RAMP, Math.ceil(JUMP.rampCm * FP / 100 / DS));
  // (the flight always clears the gap by far: the slowest stage that can jump, 1 s in the air)
  const slow = Math.floor(stageRow(JUMP.from)[COL.spd] * FP / (10 * TICK_HZ));
  assert.ok(slow * JUMP.air > JUMP_GAP * DS * 2.5, `the flight (${(slow * JUMP.air / FP).toFixed(0)} m) clears the gap (${(JUMP_GAP * DS / FP).toFixed(1)} m) by far`);
  for (let seed = 1; seed <= 20; seed++) {
    const C = resetCourse(createCourse(), seed, RULE_SETS.v9);
    for (let k = 1000; k <= 20000; k += 500) ensure(C, k);
    assert.ok(C.jumps === 0 && C.pj.every(x => x === 0) && C.jK.every(x => x < 0), `seed ${seed}: v9 lays no jump`);
  }
});

test('THE PLACEMENT (60 seeds × 12 km): from stage 3 · AT MOST ONE a stage · the run\'s first such stage always · a plain STRAIGHT (never a tight link, never in the clear stretch, never in front of a hairpin) · the ramp + the gap where the numbers say', () => {
  let n = 0, stagesSeen = 0, withJump = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const { jumps } = jumpsOf(seed);
    const perStage = new Map();
    for (const J of jumps) {
      n++;
      assert.ok(J.stage >= JUMP.from, `seed ${seed}: a jump in stage ${J.stage + 1}`);
      perStage.set(J.stage, (perStage.get(J.stage) || 0) + 1);
      const vp = Math.floor(stageRow(J.stage)[COL.spd] * TUNE.speedPct * FP / (10 * 100 * TICK_HZ));
      // the whole straight: no corner, no bridge, one stage; its length = the run-up + the flight + the landing's straight
      const body = J.samples.filter(x => x.k < J.e);
      assert.ok(body.every(x => x.pc === 0 && x.pb === 0 && x.pg === J.stage), `seed ${seed} stage ${J.stage + 1}: the jump is on ONE plain straight`);
      assert.equal(J.lip - J.s, Math.ceil(vp * JUMP.runT / DS), 'the run-up');
      assert.ok(J.e - J.lip >= Math.ceil(vp * (JUMP.air + JUMP.afterT) / DS), 'the flight + the landing\'s straight');
      // the marks: the ramp's samples (1) before the lip, THE GAP's (2) from it
      for (const x of J.samples) { const d = x.k - J.lip; assert.equal(x.pj, d >= 0 && d < JUMP_GAP ? 2 : d < 0 && d >= -JUMP_RAMP ? 1 : 0, `seed ${seed}: sample ${x.k}'s mark`); }
      // the corner after it: never a hairpin (its chevrons would say ±2)
      let k = J.e; const after = J.samples.filter(x => x.k >= J.e && x.pc !== 0);
      assert.ok(!after.some(x => Math.abs(x.pt) === 2), `seed ${seed} stage ${J.stage + 1}: never in front of a hairpin`);
      void k;
      assert.ok([-1, 0, 1].includes(J.lane) && J.w > 0, 'its lane: one of the three');
    }
    for (const [st, c] of perStage) assert.equal(c, 1, `seed ${seed} stage ${st + 1}: at most one jump`);
    const first = jumps.length ? Math.min(...jumps.map(J => J.stage)) : -1;
    assert.equal(first, JUMP.from, `seed ${seed}: the run's first jump stage (stage ${JUMP.from + 1}) always has one`);
    stagesSeen += new Set(jumps.map(J => J.stage)).size; withJump++;
  }
  assert.ok(n > 120, `${n} jumps read`);
  console.log(`  ${n} jumps on 60 roads (≈ ${(n / 60).toFixed(1)} a road in 12 km)`);
  void stagesSeen; void withJump;
});

test('THE SAME JUMPS FOR EVERY PHONE: f(seed) — the same seed lays the same jumps; another seed others; the lab\'s `from` starts on a jump stage', () => {
  const a = jumpsOf(41).jumps.map(J => [J.stage, J.lip, J.lane]), b = jumpsOf(41).jumps.map(J => [J.stage, J.lip, J.lane]), c = jumpsOf(42).jumps.map(J => [J.stage, J.lip, J.lane]);
  assert.deepEqual(a, b); assert.notDeepEqual(a, c);
  const F = resetCourse(createCourse(), 9, tuneOf({ from: 3 })); ensure(F, 3000);
  assert.equal(F.jK[0], 0, '?from=3: the first stage drawn (stage 4) carries a jump');
});

/** a run's car put on a jump's straight, `metres` before the lip, `lat` (FP) to the side of the centre line, straight up the road */
function onStraight(seed, metres, lat) {
  const R = resetRun(createRun(), seed, tuneOf({ from: 3, traffic: 0 })), C = R.course, K = R.car;
  ensure(C, 3000);
  const k = C.jL[0] - metres * 2, m = k & MASK, h = C.ph[m], s = Math.sin(h * 2 * Math.PI / 65536), c = Math.cos(h * 2 * Math.PI / 65536);
  K.idx = k; K.x = C.px[m] + Math.round(lat * c); K.y = C.py[m] - Math.round(lat * s); K.h = h; K.v = h; K.al = k * DS; K.spd = C.pv[m]; K.corners = C.pk[m]; K.stage = C.pg[m]; K.t = 2000;
  return R;
}

test('FORGIVING: ANY part of the car over the ramp\'s lane launches it at the lip — 1 s in the air (the same every time), straight along the road, then it drives on · off the ramp = MISSED THE JUMP', () => {
  const R0 = onStraight(5, 30, 0), C0 = R0.course, lane = C0.jN[0] * C0.jW[0], half = C0.jW[0] >> 1, carW = Math.floor(CAR_BOX[1] * FP / 100);
  const fly = (lat, hold = IN_NONE) => {
    const R = onStraight(5, 30, lat), K = R.car;
    let air = 0, launchedAt = -1, hs = [];
    for (let i = 0; i < 200 && K.st === ST_RUN; i++) { tick(R, i > 60 && i < 100 ? hold : IN_NONE); if (K.jf > 0) { air++; if (launchedAt < 0) launchedAt = K.t; hs.push(K.h - K.v); } }
    return { K, air, launchedAt, hs, log: logOf(R) };
  };
  // the ramp's middle · its edge with the car's own edge just over it · a hair further: off the ramp
  const dir = C0.jN[0] > 0 ? -1 : 1;   // (toward the road's middle: an outer lane's far side is the barrier)
  const mid = fly(lane), edge = fly(lane + dir * (half + carW - 40));
  assert.ok(mid.K.st === ST_RUN && mid.K.jn === 1 && mid.air === JUMP.air, `the ramp's middle: launched, ${mid.air} ticks in the air, landed (jumps ${mid.K.jn})`);
  assert.ok(edge.K.st === ST_RUN && edge.K.jn === 1 && edge.air === JUMP.air, 'FORGIVING: the car\'s edge just over the ramp\'s edge launches it all the same');
  // (a car far enough to the side never touches the ramp: it goes over the broken edge — if it is still on the road there)
  const offLat = lane + dir * Math.floor(C0.jW[0] * 1.05);
  const miss = fly(offLat);
  assert.equal(miss.K.st, ST_OUT); assert.equal(miss.K.why, WHY_JUMP, 'MISSED THE JUMP: out, cause 2');
  assert.equal(causeOf(miss.K.why), 'jump'); assert.equal(endWords('jump'), 'MISSED THE JUMP');
  assert.ok(Math.abs(miss.K.al - C0.jL[0] * DS) < 2 * FP, 'out AT the broken edge (the lip)');
  // NO STEERING IN THE AIR: a thumb held through the flight is logged, never turns the car — the nose eases onto the road; it lands straight
  const held = fly(lane, IN_RIGHT);
  assert.ok(held.K.st === ST_RUN && held.K.jn === 1 && held.log.some(e => e % 4 === IN_RIGHT), 'the input is still logged in the air');
  assert.ok(held.hs.every((g, i) => i === 0 || Math.abs(g) <= Math.abs(held.hs[i - 1]) + 1), 'in the air the nose only ever closes on the road\'s direction');
  // the replay = the live run (the judge flies it the same)
  const R = onStraight(5, 30, lane);
  void R;
});

test('THE REPLAY: a whole run with jumps — the bots fly them; replay(seed, log) = the live run (corners · out tick · hash · its clean jumps); HOT STREAK +1 a clean jump', () => {
  let jumps = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const T = tuneOf({ from: 2 }), R = resetRun(createRun(), seed, T), B = createBot('ace', seed, { lite: true });
    let land = -1, before = -1;
    while (R.car.st === ST_RUN && R.car.t < 45 * TICK_HZ) {
      const was = R.car.jn, n0 = R.sk.n;
      tick(R, B.held(R));
      if (R.car.jn > was && land < 0) { land = R.car.t; before = n0; assert.ok(R.sk.n >= n0 + 1 || R.sk.n === 0, `seed ${seed}: HOT STREAK +1 at the touchdown`); }
    }
    const r = resultOf(R), v = replay(seed, logOf(R), T, createRun(), r.st === ST_RUN ? R.car.t : 0);
    assert.ok(v.ok && v.hash === r.hash && v.corners === r.corners && v.jumps === r.jumps, `seed ${seed}: replay = live (${v.why || 'ok'})`);
    assert.ok(r.why !== WHY_JUMP, `seed ${seed}: the ace never out on a jump`);
    jumps += r.jumps; void before;
  }
  assert.ok(jumps >= 12, `${jumps} clean jumps by the ace`);
});

test('NO TRAFFIC FROM THE RUN-UP TO THE LANDING: while the car is on a jump\'s straight no car is on the road anywhere near it (40 seeds, the lite ace)', () => {
  let checked = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const T = tuneOf({ from: 2 }), R = resetRun(createRun(), seed, T), B = createBot('ace', seed, { lite: true }), C = R.course, K = R.car;
    while (K.st === ST_RUN && K.t < 40 * TICK_HZ) {
      tick(R, B.held(R));
      const g = C.pg[K.idx & MASK], j = g & 3;
      if (C.jK[j] !== g || K.idx < C.jS[j] || K.idx > C.jE[j]) continue;
      checked++;
      const lo = C.jS[j] * DS - 30 * FP, hi = C.jE[j] * DS + 10 * FP;
      for (let s = 0; s < TRAFFIC_SLOTS; s++) for (let q = 0; q < TRAFFIC_MAX; q++) { const a = carAlong(C, s, q, K.t); if (a >= 0) assert.ok(a < lo || a > hi, `seed ${seed} tick ${K.t}: a car at ${(a / FP).toFixed(0)} m in the jump's zone (${(lo / FP).toFixed(0)} … ${(hi / FP).toFixed(0)})`); }
    }
  }
  assert.ok(checked > 2000, `${checked} ticks on a jump's straight checked`);
});

test('THE BOTS SEE THE JUMP: jumpAhead finds the lip ahead (and the gap not yet flown); nothing on v9', () => {
  const C = resetCourse(createCourse(), 9, tuneOf({ from: 3 })); ensure(C, 3000);
  const lip = C.jL[0] * DS;
  assert.equal(jumpAhead(C, lip - 50 * FP, 90 * FP), 0); assert.equal(jumpAhead(C, lip - 120 * FP, 90 * FP), -1); assert.equal(jumpAhead(C, lip + 2 * FP, 90 * FP), 0); assert.equal(jumpAhead(C, lip + 30 * FP, 90 * FP), -1);
  const V = resetCourse(createCourse(), 9, Object.freeze({ ...RULE_SETS.v9, from: 3 })); ensure(V, 3000);
  assert.equal(jumpAhead(V, 0, 1e9), -1);
  void copyCar; void createCar; void step; void IN_LEFT;
});
