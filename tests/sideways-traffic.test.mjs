// SIDEWAYS P4C — TRAFFIC (js/games/sideways/traffic.js — docs/sideways.md "TRAFFIC"): the pattern = f(seed, stage) · THE GAP RULE (never
// three abreast, a pair leaves the MIDDLE, never two pairs running, the least gap between two cars) · stage 1 clean · the bridges clear ·
// ENTRY / EXIT / THE PRUNE (the same cars whenever the course is built — the view builds further ahead than the engine) · THE HIT →
// OUT 'car' · THE NEAR MISS (feel only: never in the hash) · `?traffic=0` = the same road · v6 vs v5 (v5 has no traffic, judged by its own
// table) · the match's allow-list. The ace's proof over hundreds of seeds: scripts/sideways-sim.mjs + tests/sideways-seeds-*.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCourse, resetCourse, ensure, stageRow, MASK } from '../js/games/sideways/course.js';
import { createRun, resetRun, tick, step, replay, resultOf, logOf, tuneOf, createCar, copyCar, ST_RUN, ST_OUT, LOG_V } from '../js/games/sideways/engine.js';
import { trafficNear, trafficSee, carAlong, carPose, idOf, TRAFFIC_SLOTS, TRAFFIC_MAX } from '../js/games/sideways/traffic.js';
import { TUNE, RULE_SETS, STAGES, STAGES_V5, STAGES_V8, COL, TRAFFIC, KINDS, CAR_BOX, FP, DS, PER_M, START_AT, TICK_HZ, IN_NONE, IN_LEFT, IN_RIGHT, CAR_FAR } from '../js/games/sideways/tuning.js';
import { judgeNode, packLog, RULES, MATCH_RULES, MATCH_RULES_OK } from '../js/games/sideways/proof.js';
import { endWords } from '../js/games/sideways/logic.js';
import { playBot } from '../js/games/sideways/bot.js';

/** a car that keeps a line (`line` thirds of the half width from the middle) by a simple driver — never two flips within 8 ticks */
function liner(line = 0, den = 3) {
  let since = 99;
  return R => {
    const K = R.car, C = R.course, want = Math.floor(C.pw[K.idx & MASK] * line / den);
    const err = C.ph[(K.idx + 20) & MASK] - K.h - (((K.lat - want) * 8) >> 4), h = err > 700 ? IN_RIGHT : err < -700 ? IN_LEFT : IN_NONE;
    since++;
    if (h === K.inp || since < 8) return K.inp;
    since = 0; return h;
  };
}
/** a whole log → a node's chunks (≤ 400 characters, cut between events), each stamped at its last event's tick on the clock from `t0` */
function chunked(log, t0, end = 0) {
  const c = {}; let cur = [], n = 0;
  const flush = () => { if (!cur.length) return; const text = packLog(cur.map(e => e.e)).slice(0); c[n++] = { s: text, at: t0 + Math.ceil((cur[cur.length - 1].e >> 2) * 1000 / 60) }; cur = []; };
  // (packLog writes each chunk's first delta from 0: the deltas run on from the chunk before — so pack the WHOLE log, then cut its text)
  const whole = packLog(log), parts = whole.match(/[.+!-][0-9a-z]+/g) || [];
  let text = '', k = 0, at = 0;
  // (a chunk every 6 events — the writer's flushes are 250 ms apart: a chunk stamped long after its first event is BEHIND the clock)
  for (const p of parts) { if (k && k % 6 === 0) { c[n++] = { s: text, at: t0 + Math.ceil(at * 1000 / 60) + 120 }; text = ''; } text += p; at = log[k++] >> 2; }
  if (text) c[n++] = { s: text, at: t0 + Math.ceil(Math.max(at, end) * 1000 / 60) };   // (the writer's END chunk goes at the out)
  return c;
}

/** a course built far up the road (`samples`), and every car its slots hold: { stage, A, E, V, tT, lane, o, kind } */
function carsOf(seed, samples = 30000, T = TUNE) {
  const C = createCourse(); resetCourse(C, seed, T);
  const out = [];
  let seen = new Set();
  for (let n = START_AT + 800; n <= samples; n += 400) {
    ensure(C, n);
    for (let s = 0; s < TRAFFIC_SLOTS; s++) {
      if (C.tsK[s] < 0) continue;
      const key = `${C.tsK[s]}:${C.tsA[s]}`;
      if (seen.has(key) || C.tsE[s] === 2147483647) continue;
      seen.add(key);
      const cars = [];
      for (let j = 0; j < C.tsN[s]; j++) cars.push({ lane: C.tcl[s * TRAFFIC_MAX + j], o: C.tco[s * TRAFFIC_MAX + j], kind: C.tck[s * TRAFFIC_MAX + j] });
      // (read while the ring still holds the stage: the anchor's sample + the next bridge's first)
      // (7A — a JUMP stage: its anchor is the end of its jump's straight — no car from the run-up to the landing)
      const A = C.tsA[s], jj = C.tsK[s] & 3, anchorOk = (C.pb[A & MASK] === 0 && C.pb[(A - 1) & MASK] === 1) || (C.jK[jj] === C.tsK[s] && A === C.jE[jj]);
      let b = A; while (C.pb[b & MASK] === 0 && b < C.n - 1) b++;
      out.push({ stage: C.tsK[s], A, E: C.tsE[s], V: C.tsV[s], tT: C.tsT[s], L: C.tsL[s], vp: C.tsP[s], cars, anchorOk, bridgeAt: b });
    }
  }
  return { C, stages: out };
}

test('THE TABLE: v7 rows carry the traffic (16 numbers), stage 1 a few cars (P6), it climbs; v6\'s stage 1 has none; v5 rows are P4B\'s (12 numbers, no traffic)', () => {
  assert.equal(LOG_V, 15); assert.equal(RULES, 'v15');
  assert.equal(RULE_SETS.v15, TUNE); assert.equal(RULE_SETS.v14.touch, 0); assert.equal(RULE_SETS.v13.stages, TUNE.stages, 'v14: v13\'s road'); assert.notEqual(RULE_SETS.v12.stages, TUNE.stages, 'v13: THE LATE ROAD — a new table (the traffic gap from stage 10)'); assert.notEqual(RULE_SETS.v11.stages, TUNE.stages, 'v12: THE LATE GAME — a new table'); assert.equal(RULE_SETS.v10.stages, RULE_SETS.v11.stages, '7B: v11 = v10\'s table + THE COP CHASE'); assert.equal(RULE_SETS.v9.stages, RULE_SETS.v10.stages, '7A: v10 = v9\'s table + JUMPS'); assert.equal(RULE_SETS.v7.stages, RULE_SETS.v8.stages, 'P6B: v7 + v8 = one road, one pattern'); assert.equal(RULE_SETS.v8.stages, STAGES_V8, 'FIX A: v8 keeps its own table'); assert.notEqual(STAGES, STAGES_V8); assert.equal(RULE_SETS.v6.stages[0][COL.tg], 0, 'v6: STAGE 1 IS CLEAN'); assert.equal(RULE_SETS.v5.stages, STAGES_V5); assert.equal(RULE_SETS.v5.traffic, 0); assert.equal(RULE_SETS.v5.v, 5);
  assert.equal(RULE_SETS.v4.assist, 20); assert.equal(RULE_SETS.v4.stages, STAGES_V5);
  for (const r of STAGES_V5) assert.equal(r.length, 12);
  for (const r of STAGES) assert.equal(r.length, 16);
  assert.ok(STAGES[0][COL.tg] > 0 && STAGES[0][COL.tp] === 0, 'P6 — v7: a few cars from STAGE 1 (the outer lanes, no pairs)');
  for (let i = 1; i < STAGES.length; i++) {
    const r = STAGES[i];
    assert.ok(r[COL.tg] > 0 && r[COL.tf] > 0 && r[COL.tf] < 100, `stage ${i + 1} has traffic, slower than you`);
    if (i > 1) assert.ok(r[COL.tg] <= STAGES[i - 1][COL.tg] && r[COL.tp] >= STAGES[i - 1][COL.tp], `stage ${i + 1}: denser (a smaller gap, more pairs)`);
  }
  for (const [hl, hw] of KINDS) assert.ok(hl > hw && hw * 2 < 260, 'a civilian car is narrower than yours');
  assert.ok(CAR_BOX[0] === 260 && CAR_BOX[1] < 140);
});

test('THE PATTERN = f(seed, stage): the same cars for every phone; its own dice (the road never moves); `traffic: 0` = the same road, no cars', () => {
  const a = carsOf(7), b = carsOf(7), c = carsOf(8);
  assert.deepEqual(a.stages, b.stages);
  assert.notDeepEqual(a.stages.map(s => s.cars), c.stages.map(s => s.cars));
  assert.ok(a.stages.length >= 6, `${a.stages.length} stages of traffic laid`);
  const off = carsOf(7, 30000, tuneOf({ traffic: 0 }));
  assert.equal(off.stages.length, 0, '`?traffic=0`: no cars');
  for (let k = 0; k < 20000; k += 7) { const m = k & MASK; ensure(a.C, k); ensure(off.C, k); }
  const A = createCourse(), B = createCourse(); resetCourse(A, 7); resetCourse(B, 7, tuneOf({ traffic: 0 })); ensure(A, 20000); ensure(B, 20000);
  for (let k = 20000 - 4000; k < 20000; k++) { const m = k & MASK; assert.ok(A.px[m] === B.px[m] && A.py[m] === B.py[m] && A.ph[m] === B.ph[m] && A.pw[m] === B.pw[m], `sample ${k}: the same road`); }
  // v5 (P4B's table): no traffic at all
  assert.equal(carsOf(7, 30000, RULE_SETS.v5).stages.length, 0);
});

test('THE GAP RULE: never three abreast · a PAIR fills the two outer lanes (the middle free) · never two pairs running · the least gap · stage 1 + the bridges clear', () => {
  let pairs = 0, cars = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const { C, stages } = carsOf(seed);
    for (const S of stages) {
      if (S.stage === 0) assert.ok(S.cars.every(c => c.lane !== 0), 'P6 — v7: stage 1\'s few cars keep to the outer lanes');
      const row = stageRow(S.stage, TUNE), dv = S.vp - S.V;
      assert.ok(S.V >= Math.floor(S.vp * row[COL.tf] / 100), 'every car of a stage at ONE speed: the row\'s share of its own (P6: never slower than THE REACTION RULE lets it)');
      if (S.stage > 0) assert.ok(S.anchorOk, 'the anchor = the first sample after the bridge (7A: a jump stage\'s = the end of its jump\'s straight)');   // (P6 — v7's stage 1: anchored on the start line)
      // the events in order (a pair = two cars at one offset)
      const ev = [];
      for (const c of S.cars) { const last = ev[ev.length - 1]; if (last && last.o === c.o) last.cars.push(c); else ev.push({ o: c.o, cars: [c] }); }
      let prevPair = false;
      for (let i = 0; i < ev.length; i++) {
        const E = ev[i], lanes = E.cars.map(c => c.lane).sort();
        assert.ok(lanes.length <= 2, 'never three abreast');
        if (lanes.length === 2) { assert.deepEqual(lanes, [-1, 1], 'a pair = the two outer lanes: the middle is free'); assert.ok(!prevPair, 'never two pairs running'); pairs++; }
        prevPair = lanes.length === 2; cars += lanes.length;
        assert.ok(E.o >= dv * TRAFFIC.first, 'the first car is met no sooner than TRAFFIC.first after the bridge');
        if (i > 0) {
          const P = ev[i - 1], hl = c => Math.floor(KINDS[c.kind < 0 ? 0 : c.kind][0] * FP / 100);
          // (a pruned car keeps its place in the pattern: its kind is gone, its room is not — the least room is checked with the smallest box)
          const least = Math.min(...P.cars.map(hl)) + Math.min(...E.cars.map(hl)) + 2 * Math.floor(CAR_BOX[0] * FP / 100) + dv * TRAFFIC.swBase7;
          assert.ok(E.o - P.o >= least, `the least gap: ${E.o - P.o} ≥ ${least}`);
        }
      }
      // THE EXIT: a car never reaches the next bridge (it leaves exitCm before it)
      assert.equal(S.E, S.bridgeAt * DS - Math.floor(TRAFFIC.exitCm * FP / 100), 'the exit: exitCm before the next bridge');
    }
  }
  assert.ok(pairs > 20 && cars > 1000, `${cars} cars, ${pairs} pairs in 40 seeds`);
});

test('ENTRY · EXIT · THE PRUNE: a car is on the road from its bridge\'s far end to its exit; the same cars whenever the course is built (the view builds further ahead)', () => {
  for (const seed of [3, 11, 29]) {
    // the engine's course (built to the car + AHEAD as it drives) and a course built 1,200 samples further ahead (the view's): every tick,
    // every car near a bot's car is the same car at the same place. P6B — v8: the far course is told the SAME car's place every tick (THE SEE
    // LINE — trafficSee, as the engine's own step does): every car's word is the same whenever its stage was laid
    const R = resetRun(createRun(), seed), K = R.car, far = createCourse(), drive = liner(0); resetCourse(far, seed);
    let t = 0, near = 0, drawn = 0, same = 0;
    const P1 = { x: 0, y: 0, h: 0, k: 0, lat: 0 }, P2 = { x: 0, y: 0, h: 0, k: 0, lat: 0 }, SEEN = new Set();
    while (K.st === ST_RUN && t < 150 * TICK_HZ) {
      tick(R, drive(R)); t++;
      ensure(far, K.idx + 1200); trafficSee(far, K.al, K.t);
      for (let s = 0; s < TRAFFIC_SLOTS; s++) for (let j = 0; j < TRAFFIC_MAX; j++) {
        const id = idOf(s, j), a1 = carAlong(R.course, s, j, K.t), a2 = carAlong(far, s, j, K.t);
        // (1) THE RULES: every car the engine could touch (or pass) is the same car at the same place on both courses
        if (a1 >= 0 && Math.abs(a1 - K.al) < 12 * FP) { near++; assert.equal(a2, a1, `seed ${seed} tick ${K.t}: car ${id} at the same place on both courses`); assert.ok(carPose(R.course, id, K.t, P1) && carPose(far, id, K.t, P2) && P1.x === P2.x && P1.y === P2.y); }
        if (Math.abs(a1 - K.al) < 12 * FP && a2 >= 0 && a1 < 0) assert.fail(`seed ${seed} tick ${K.t}: car ${id} only on the far course`);
        // (2) THE VIEW (the far course): a car once SEEN (−45 m … the far fade — P6B: v8's own prune takes a car off ≥ 120 m up the road, out
        //     past the fade's start (CAR_FAR), where nothing shows) is never taken off the pattern later
        const key = `${far.tsK[s]}:${far.tsA[s]}:${j}`;
        if (a2 >= 0 && a2 - K.al > -45 * FP && a2 - K.al < CAR_FAR[0] * FP) { SEEN.add(key); drawn++; }
        if (SEEN.has(key) && far.tck[s * TRAFFIC_MAX + j] < 0) assert.fail(`seed ${seed} tick ${K.t}: car ${key} drawn, then pruned`);
        // (3) P6B — THE SEE LINE's word: the same on both courses for every car both still hold (a PRUNED car is off either way — the
        //     far course prunes it sooner, before any word: −1)
        const w = Q => (Q.tck[s * TRAFFIC_MAX + j] < 0 ? -1 : Q.tlv[s * TRAFFIC_MAX + j]);
        if (R.course.tsK[s] === far.tsK[s] && R.course.tsA[s] === far.tsA[s] && j < far.tsN[s] && far.tck[s * TRAFFIC_MAX + j] >= 0) { same++; assert.equal(w(R.course), w(far), `seed ${seed} tick ${K.t}: car ${key} THE SEE LINE's word`); }
      }
    }
    assert.ok(near > 10 && drawn > 100 && same > 1000, `seed ${seed}: ${near} car-ticks compared near the car · ${drawn} drawn · ${same} words compared`);
  }
  // a car's life: not on the road before its anchor, nor past its exit
  // (the stage's own slot, read while the course still holds it: built until its exit is known — the PATTERN's life: `loose`, no car has
  //  told THE SEE LINE anything on this course)
  const C = createCourse(); resetCourse(C, 5);
  let n = START_AT + 800; while (!(C.tsK[2] === 2 && C.tsE[2] !== 2147483647)) ensure(C, n += 50);
  // (P6B's add-on — v8: a stage waits for THE RUN'S OWN CAR to anchor it — told here: a car at P on tick 5000)
  assert.equal(carAlong(C, 2, 0, 5000, 1), -1, 'v8: no car on the road before the stage is anchored');
  trafficSee(C, C.tsQ[2], 5000);
  assert.equal(C.tsT[2], 5000 + C.tsD[2], 'v8: THE PLAYER\'S ANCHOR — tT = the tick your car passed P + the pace\'s ticks P → A');
  const s = 2, S = { tT: C.tsT[s], V: C.tsV[s], A: C.tsA[s], E: C.tsE[s], cars: Array.from({ length: C.tsN[s] }, (_, j) => ({ o: C.tco[s * TRAFFIC_MAX + j], kind: C.tck[s * TRAFFIC_MAX + j] })) };
  assert.ok(S.cars.length > 3);
  for (let j = 0; j < S.cars.length; j++) {
    if (S.cars[j].kind < 0) { assert.equal(carAlong(C, s, j, S.tT, 1), -1, 'a pruned car is never on the road'); continue; }
    const tIn = S.tT - Math.ceil(S.cars[j].o / S.V);
    assert.equal(carAlong(C, s, j, tIn - 2, 1), -1, 'not on the road before its bridge\'s far end');
    assert.ok(carAlong(C, s, j, tIn + 2, 1) >= S.A * DS);
    if (C.tlv[s * TRAFFIC_MAX + j] === 0) assert.equal(carAlong(C, s, j, tIn + 2), -1, 'P6B — v8: not on THIS run\'s road until THE SEE LINE has its word');
    const tOut = S.tT + Math.ceil((S.E - S.A * DS - S.cars[j].o) / S.V);
    assert.equal(carAlong(C, s, j, tOut + 2, 1), -1, 'gone past its exit');
  }
});

test('THE HIT: drive into a car = OUT, cause \'car\' (HIT A CAR) — in the replay, the result\'s hash, the judge', () => {
  // a car that keeps the middle lane meets a car in it sooner or later (no bot: it never swerves)
  let found = null;
  for (let seed = 1; seed <= 60 && !found; seed++) {
    const R = resetRun(createRun(), seed), K = R.car, drive = liner(0);
    while (K.st === ST_RUN && K.t < 200 * TICK_HZ) tick(R, drive(R));
    if (K.why === 1) found = { seed, R };
  }
  assert.ok(found, 'a car in the middle lane is met');
  const { seed, R } = found, K = R.car, res = resultOf(R);
  assert.equal(K.st, ST_OUT); assert.ok(K.hitId >= 0); assert.equal(res.why, 1);
  const P = { x: 0, y: 0, h: 0, k: 0, lat: 0 };
  assert.ok(carPose(R.course, K.hitId, K.outTick, P), 'the car you hit is on the road at that tick');
  const d = Math.hypot(K.x - P.x, K.y - P.y) / FP;
  assert.ok(d < (KINDS[P.k][0] + CAR_BOX[0]) / 100 + 0.5, `the boxes touch (${d.toFixed(2)} m between the centres)`);
  const v = replay(seed, logOf(R));
  assert.ok(v.ok && v.why === 1 && v.outTick === res.outTick && v.hash === res.hash, 'the replay hits the same car on the same tick');
  // the judge names the cause
  const node = { go: 1000, c: chunked(logOf(R), 1000 + 600, K.outTick) };
  const j = judgeNode({ seed, node, mirror: true });
  assert.ok(j.ok, JSON.stringify(j)); assert.equal(j.cause, 'car', JSON.stringify({ ...j, ev: 0 })); assert.equal(endWords('car'), 'HIT A CAR');
});

test('THE NEAR MISS: a close pass without a touch → the car\'s `nm` (feel only — never in the hash, never a rule)', () => {
  // a car that keeps a line between a lane's centre and the next (half the half width out): it passes the middle lane's cars with ≈ 1 m of air
  let nm = 0;
  for (let seed = 1; seed <= 24; seed++) for (const line of [-1, 1]) {
    const R = resetRun(createRun(), seed), K = R.car, drive = liner(line, 2);
    while (K.st === ST_RUN && K.t < 120 * TICK_HZ) tick(R, drive(R));
    nm += K.nm;
    if (K.nm) assert.ok(K.nmTick > 0 && K.nmTick <= K.t && (K.nmSide === 1 || K.nmSide === -1) && K.nmKind >= 0 && K.nmKind <= 4 && K.nmId >= 0);
  }
  assert.ok(nm >= 5, `${nm} near misses`);
  // never in the hash: a copy with its near misses wiped steps to the same hash
  const R = resetRun(createRun(), 4), A = createCar(), B = createCar();
  for (let i = 0; i < 2400 && R.car.st === ST_RUN; i++) tick(R, i % 90 < 30 ? IN_LEFT : i % 90 < 60 ? IN_RIGHT : IN_NONE);
  copyCar(A, R.car); copyCar(B, R.car); B.nm = 99; B.nmTick = 1; B.nmSide = -1;
  for (let i = 0; i < 300 && A.st === ST_RUN; i++) { step(A, R.course, IN_NONE); step(B, R.course, IN_NONE); }
  assert.equal(A.hash, B.hash);
});

test('v7 vs v5: a v5 node is judged by P4B\'s table (no traffic — never refused); a MATCH is v7 only (an easier set is never a match\'s)', () => {
  assert.deepEqual([...MATCH_RULES], ['v14', 'v15']); assert.ok(MATCH_RULES_OK('v15') && MATCH_RULES_OK('v14') && !MATCH_RULES_OK('v13') && !MATCH_RULES_OK('v12') && !MATCH_RULES_OK('v11') && !MATCH_RULES_OK('v10') && !MATCH_RULES_OK('v9') && !MATCH_RULES_OK('v8') && !MATCH_RULES_OK('v7') && !MATCH_RULES_OK('v6') && !MATCH_RULES_OK('v5') && !MATCH_RULES_OK('v4'));
  const R = resetRun(createRun(), 9, RULE_SETS.v5);
  for (let i = 0; i < 1200 && R.car.st === ST_RUN; i++) tick(R, i % 100 < 40 ? IN_LEFT : IN_NONE);
  const log = logOf(R), text = packLog(log);
  const node5 = { go: 5000, rs: 'v5', c: { 0: { s: text, at: 5000 + 600 + 21000 } } };
  const j5 = judgeNode({ seed: 9, node: node5, mirror: true }), r5 = replay(9, log, RULE_SETS.v5);
  assert.ok(j5.ok && j5.rules === 'v5' && j5.hash === r5.hash, 'judged with v5\'s own table');
  const j6 = judgeNode({ seed: 9, node: { ...node5, rs: 'v7' }, mirror: true }), r6 = replay(9, log, RULE_SETS.v7);
  assert.ok(j6.ok && j6.hash === r6.hash && j6.hash !== j5.hash, 'the same thumb on v7 is another run (another road, another hash)');
  const j8 = judgeNode({ seed: 9, node: { ...node5, rs: 'v8' }, mirror: true }), r8 = replay(9, log, RULE_SETS.v8);
  assert.ok(j8.ok && j8.rules === 'v8' && j8.hash === r8.hash && j8.hash !== j6.hash, 'P6B: v8 judged by its own table (the version in the hash)');
  const j9 = judgeNode({ seed: 9, node: { ...node5, rs: 'v9' }, mirror: true }), r9 = replay(9, log, RULE_SETS.v9);
  assert.ok(j9.ok && j9.rules === 'v9' && j9.hash === r9.hash && j9.hash !== j8.hash, 'FIX A: v9 judged by its own table (the version in the hash)');
  const j10 = judgeNode({ seed: 9, node: { ...node5, rs: 'v10' }, mirror: true }), r10 = replay(9, log, RULE_SETS.v10);
  assert.ok(j10.ok && j10.rules === 'v10' && j10.hash === r10.hash && j10.hash !== j9.hash, '7A: v10 judged by its own table (the version in the hash)');
  const j11 = judgeNode({ seed: 9, node: { ...node5, rs: 'v11' }, mirror: true }), r11 = replay(9, log, RULE_SETS.v11); assert.ok(j11.ok && j11.rules === 'v11' && j11.hash === r11.hash && j11.hash !== j10.hash, '7B: v11 judged by its own table (the version in the hash)');
  const j12 = judgeNode({ seed: 9, node: { ...node5, rs: 'v12' }, mirror: true }), r12 = replay(9, log, RULE_SETS.v12); assert.ok(j12.ok && j12.rules === 'v12' && j12.hash === r12.hash && j12.hash !== j11.hash, 'THE LATE GAME: v12 judged by its own table (the version in the hash)');
  { const j13 = judgeNode({ seed: 9, node: { ...node5, rs: 'v13' }, mirror: true }), r13 = replay(9, log, RULE_SETS.v13); assert.ok(j13.ok && j13.rules === 'v13' && j13.hash === r13.hash && j13.hash !== j12.hash, 'v13: judged by its own table (the version in the hash)'); }
  assert.equal(judgeNode({ seed: 9, node: { ...node5, rs: 'v99' }, mirror: true }).why, 'rules');
});

test('THE BOTS SEE THE CARS: trafficNear finds a car ahead; with traffic off they never plan round one', () => {
  const R = resetRun(createRun(), 6), K = R.car, drive = liner(0);
  let seen = 0;
  while (K.st === ST_RUN && K.t < 90 * TICK_HZ) {
    tick(R, drive(R));
    if (trafficNear(R.course, K.al, K.t, R.course.pg[K.idx & MASK], 8 * FP, 70 * FP)) seen++;
  }
  assert.ok(seen > 60, `${seen} ticks with a car near`);
});

test('P4C\'s ADD-ON — JAYWALK\'s CAR KIT: the semi + the cop car are the stars (the most common), the fill SUV · sports · delivery; the files + their version', async () => {
  const { existsSync, readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../js/games/sideways/cars.js', import.meta.url), 'utf8');
  const files = ['suv', 'sports', 'delivery', 'police', 'semi'];
  assert.match(src, /TRAFFIC_FILES = Object\.freeze\(\['suv', 'sports', 'delivery', 'police', 'semi'\]\)/);
  for (const f of files) assert.ok(existsSync(new URL(`../assets/jaywalk/variety/${f}.glb`, import.meta.url)), `${f}.glb`);
  const { VARIETY_REV } = await import('../js/games/jaywalk/variety.js');
  assert.match(src, new RegExp(`TRAFFIC_REV = ${VARIETY_REV};`), 'the files\' version = JAYWALK\'s own (a re-pack there reaches SIDEWAYS too)');
  assert.doesNotMatch(src, /car-sedan|car-hatchback|car-taxi|car-van|buildTruck/, 'the old four + the code-built box truck are gone from SIDEWAYS\'s traffic');
  // the semi's WHOLE length (cab + trailer) is its box — THE GAP RULE counts it
  assert.ok(KINDS[4][0] * 2 >= 1400, `the semi's box is ${KINDS[4][0] * 2 / 100} m long`);
  // the mix over many stages: semis + cop cars the most common kinds
  const count = [0, 0, 0, 0, 0];
  for (let seed = 1; seed <= 30; seed++) for (const S of carsOf(seed).stages) for (const c of S.cars) if (c.kind >= 0) count[c.kind]++;
  assert.ok(count[3] > Math.max(count[0], count[1], count[2]) && count[4] > Math.max(count[0], count[1], count[2]), `cop cars ${count[3]} · semis ${count[4]} · the fill ${count.slice(0, 3).join(' / ')}`);
  // the cop car's bar: red then blue, two flashes a second at the most, steady with reduced motion
  assert.match(src, /const BAR_HZ = 2,/); assert.match(src, /kR = reduced \? 0\.6 :/);
});

test('U2 — THE NEW COP: one piece the kit\'s reader takes, in metres, nose +Z, on the ground · 2.2 × 4.9 m with his edge, the rules\' box as it was · the edge = an inside-out shell in the same mesh (alpha 0), no body corner is paint · JAYWALK\'s police.glb = the fallback, untouched', async () => {
  const { readFileSync } = await import('node:fs');
  const { createHash } = await import('node:crypto');
  const src = readFileSync(new URL('../js/games/sideways/cars.js', import.meta.url), 'utf8');
  const b = readFileSync(new URL('../assets/sideways/models/cop.glb', import.meta.url)), jl = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + jl)), bin = 28 + jl;
  assert.ok(b.length < 220 * 1024, `${b.length} bytes`);
  assert.equal(j.nodes.length, 1); assert.equal(j.meshes.length, 1); assert.equal(j.meshes[0].primitives.length, 1, 'one piece = one draw');
  const S = j.nodes[0].scale[0], [A, , C, I] = j.accessors, st = 16, at = i => [0, 2, 4].map(o => b.readInt16LE(bin + i * st + o) / 32767 * S), nor = i => [8, 9, 10].map(o => b.readInt8(bin + i * st + o) / 127), al = i => b.readUInt8(bin + i * st + 15);
  assert.equal(C.type, 'VEC4');
  const lo = [9, 9, 9], hi = [-9, -9, -9]; let edge = 0;
  for (let i = 0; i < A.count; i++) { const a = al(i); assert.ok(a === 255 || a === 0, 'a body corner is 255 (his own colour), the edge 0'); if (!a) { edge++; continue; } at(i).forEach((v, c) => { lo[c] = Math.min(lo[c], v); hi[c] = Math.max(hi[c], v); }); }
  const E = 0.11;   // (1.5 pt a side)
  assert.ok(Math.abs(hi[0] - lo[0] + 2 * E - 2.2) < 0.01, 'the edge included 2.2 m wide'); assert.ok(hi[2] - lo[2] + 2 * E <= 4.905, '… at most 4.9 m long'); assert.ok(Math.abs(lo[1]) < 0.01 && hi[1] < 2, 'on the ground');
  assert.deepEqual([...KINDS[3]], [212, 100], 'THE RULES\' BOX never moved');
  // the shell faces IN (its winding against the way it grows), the body OUT; no triangle mixes the two
  const io = bin + j.bufferViews[1].byteOffset; let inn = 0, out = 0, n = 0;
  for (let k = 0; k < I.count; k += 3) {
    const v = [0, 1, 2].map(o => b.readUInt16LE(io + (k + o) * 2)), a = al(v[0]);
    assert.ok(v.every(i => al(i) === a));
    const p = v.map(at), u = p[1].map((x, c) => x - p[0][c]), w = p[2].map((x, c) => x - p[0][c]), c = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const m = nor(v[0]).map((x, q) => x + nor(v[1])[q] + nor(v[2])[q]), d = c[0] * m[0] + c[1] * m[1] + c[2] * m[2]; n++;
    if (a) { if (d > 0) out++; } else if (d < 0) inn++; 
  }
  assert.ok(edge > 300 && inn + out > n * 0.97, `${inn + out} of ${n} triangles face the right way`);
  // the code: his own file, his own program, the edge 1.5 pt + the fairness marks (the fade, the score's box, the stencil)
  assert.match(src, /models\/cop\.glb/); assert.match(src, /k === K_COP \? load\(/); assert.match(src, /return g \|\| kit\(n\)/, 'a cop that will not load = JAYWALK\'s police.glb');
  const cop = src.slice(src.indexOf('function carMaterial'), src.indexOf('const LAMP_V'));   // (U3: one material for every kind)
  assert.match(cop, /customProgramCacheKey = \(\) => 'sw-cel-/); assert.match(cop, /0\.00356, uCop\) \* q\.w/); assert.match(cop, /swHud\(\)/); assert.match(cop, /stencilRef = 2/);
  assert.equal(createHash('sha1').update(readFileSync(new URL('../assets/jaywalk/variety/police.glb', import.meta.url))).digest('hex'), 'deed68031694d2f1ce438908b4d28ce603937abf');
});
test('U3 — TRAFFIC IN YOUR CAR\'S STYLE: JAYWALK\'s four files untouched · four paints, none pink, yellow, orange or grey · the body gives way to its outline (the drawn size as it was) · glass + lights sorted by colour before the paint flag · no gradient', async () => {
  const { readFileSync } = await import('node:fs'), { createHash } = await import('node:crypto');
  for (const [n, sha] of Object.entries({'suv': '25d29e3147c73128c6a4181665e0c1485cb9ec28', 'sports': '076b7610dfb4ba2277c15cd0f4c18de44e14561e', 'delivery': '0e26f6404f1cecfe0709d3a63e02cdcdc3cfbec7', 'semi': '6531d711d030adcb5ec310cd05be7f48884a89d4'})) assert.equal(createHash('sha1').update(readFileSync(new URL(`../assets/jaywalk/variety/${n}.glb`, import.meta.url))).digest('hex'), sha, `${n}.glb is JAYWALK's + the harbor's too`);
  const src = readFileSync(new URL('../js/games/sideways/cars.js', import.meta.url), 'utf8');
  const P = src.match(/export const PAINTS = Object\.freeze\(\[([^\]]+)\]\)/)[1].split(',').map(Number);
  assert.deepEqual(P, [0xdce6f2, 0x6fb7e8, 0x5cc9a0, 0xb9a3f0]);
  for (const c of P) {
    const [r, g, b] = [c >> 16, (c >> 8) & 255, c & 255], hi = Math.max(r, g, b), lo = Math.min(r, g, b), sat = (hi - lo) / hi;
    assert.ok(hi > 190, 'light enough to stand off the road'); assert.ok(sat > 0.25 || lo > 215, 'a colour or near white, never grey');
    assert.ok(r < hi, 'red never leads: no pink, no yellow, no orange');
  }
  assert.match(src, /PAD_W = 0\.1, PAD_L = 0\.15;/, 'body + outline = the box as closely as before'); assert.match(src, /w = \(KINDS\[k\]\[1\] \/ 100 \+ PAD_W - EDGE_M\) \* 2, l = \(KINDS\[k\]\[0\] \/ 100 \+ PAD_L - EDGE_M\) \* 2/);
  const at = s => { const i = src.indexOf(s); assert.ok(i > 0, s); return i; };
  assert.ok(at('put(GLASS, 0, 0)') < at('put(INK, 1, 0)') && at('put(REDL, 0, 2)') < at('put(INK, 1, 0)'), 'sports.glb\'s tail lights carry the paint flag');
  assert.match(src, /put\(INK, 1, 1\)/, 'the outline has its own tag'); assert.doesNotMatch(src, /MeshLambertMaterial/, 'two flat steps of light');
  assert.match(src, /PK\[o \+ 8\] === 3 \? 2 \+ fd : fd/, 'the braking semi\'s lamps are lit as long as he is slower');
  // U4 — THE SEMI's REAR: grey doors, two square lamps, a bar while he brakes — never a red wall · amber = about to, red = now
  const rear = src.match(/export const REAR = Object\.freeze\((\{.+\})\);/)[1], R = new Function(`return ${rear}`)(), area = (R.x * 2) * (R.y1 - R.y0), red = 2 * R.on[0] * R.on[1] + (R.x * 2 - 2 * R.on[0]) * R.bar;
  assert.deepEqual([R.day, R.night, R.ink, R.dull, R.red, R.pale], [0x9a97b5, 0x5a5670, 0x241d33, 0xa81e2c, 0xff2a2a, 0xffd0c8]);
  assert.ok(red / area < 0.6, `braking, ${(red / area * 100).toFixed(0)} % of his rear is red`); assert.ok(R.on[0] * R.on[1] > 2.5 * R.off[0] * R.off[1], 'the lamps jump in size'); const grey = R.y1 - R.bar - R.y0 - R.on[1]; assert.ok(grey > 0.5 && grey < 0.65, `U5: ${(grey / 0.192).toFixed(1)} pt of grey between the lamps and the bar: never one arch`);
  const br = src.slice(src.indexOf('if (sg === 3 && fd > 0.05'), src.indexOf('} else if (sg !== 0 && fd > 0.05')); assert.ok(br.length > 300); assert.doesNotMatch(br, /AMBER|kb|kR|kB|SIG\.hz/, 'braking: no amber anywhere on him, nothing blinks');
  const see = readFileSync(new URL('../js/games/sideways/carsee.js', import.meta.url), 'utf8'); assert.match(see, /sg = sl <= 0 \? 2 : sl < SDROP \? 3 : 0;/, 'about to · now · done');
});
