// SIDEWAYS — THE INVISIBLE CAR HOTFIX (Dec 11 — docs/sideways.md "TRAFFIC" → "EVERY CAR YOU CAN HIT IS DRAWN"; the pass log:
// docs/games/passes/sideways-hotfix-invisible-car.md). Live, Dec 10: "HIT A CAR" with no car on screen (Bill: around corner 70, then the CENTER
// lane at 127; Justin: "in the middle of the road and all of a sudden dead"). THE CAUSE: 7B's chase hide — the view kept hiding the lit cop's
// car ID for the rest of the run, and an id is a SLOT's (slot × 32 + j): four stages later the same slot holds a new stage, whose car with
// that id was on the road — hittable, never drawn. (Two smaller cases: the lit cop hidden while still within reach beside you, and the exit
// fade thinning a car you had just passed, still level with your rear.)
// THE GUARD: every tick, EVERY car the engine could hit in the next ~2 s is DRAWN (carsee.js#pickCars — the very picker cars.js draws from),
// WHOLE (fade 1), within a small distance of its engine pose — or it is the lit cop and the chaser is drawn whole on that place. The picker
// takes no look (night / day only paint what it picks): one proof covers both looks; the lab E2E checks the real page in both.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, resetRun, tick, ST_RUN, WHY_CAR } from '../js/games/sideways/engine.js';
import { carAlong, carPose, trafficSee, TRAFFIC_MAX } from '../js/games/sideways/traffic.js';
import { ensure, createCourse, resetCourse } from '../js/games/sideways/course.js';
import { createBot } from '../js/games/sideways/bot.js';
import { RULE_SETS, FP, DS, TICK_HZ } from '../js/games/sideways/tuning.js';
import { pickCars, poseOf, ROW, ROWS_MAX, CH_STAGE, CH_N, HIT_BACK, PER_KIND, WRECK } from '../js/games/sideways/carsee.js';

// (THE LATE GAME — v12: the guard runs on THE CURRENT rule set — the denser late road, THE LATE CHASE on jump stages too, THE SHAKE's wrecks)
// (v13 — GOLD GEMS + SMART TRAFFIC: the guard runs on v13 — a lane changer drawn where it is across the road mid-move, a braking semi where it
//  has dropped to: the engine's slipOf / latOf vs carsee.js's slipAt / latAt, every tick)
const V12 = RULE_SETS.v13, at = from => Object.freeze({ ...V12, from });
/** the engine's pose vs the drawn place: the integer road vs the picture's eased floats (measured: < 0.35 m) */
const POSE_M = 0.5;
const OUT = new Float64Array(ROWS_MAX * ROW), EP = { x: 0, y: 0, h: 0, k: 0, lat: 0 }, LP = new Float64Array(4);

/** the view's chase record, as view.js#chaserFrame writes it (THE HOLD: on the lit car while it is within reach, else behind you on your line ·
 *  v12 — THE WRECK (view.js#wreckFrame): he lunges at the threaded car's tail for WRECK.hit s, then tumbles off behind you, fading — never ON
 *  a pattern car: the picker draws every car he passes, the threaded one + the lit cop included) */
function chaseRec(tally) {
  const CH = new Float64Array(CH_N).fill(-1);
  CH[0] = 0; CH[10] = 0;
  let chn = 0, wn = 0, w0 = -1, wid = -1;
  return {
    CH,
    frame(C, K, ft) {
      if (K.chn > chn) { chn = K.chn; CH[5] = K.cid; CH[CH_STAGE] = C.tsK[Math.floor(K.cid / TRAFFIC_MAX)]; }
      if (K.cwn > wn) { wn = K.cwn; w0 = ft; wid = K.cwid; if (tally) tally.wrecks++; }
      if (w0 >= 0) {
        const t = (ft - w0) / TICK_HZ;
        if (t <= WRECK.hit + WRECK.life) {
          if (tally) tally.wreckTicks++;
          if (t < WRECK.hit && poseOf(C, wid, ft, LP)) { CH[1] = LP[0] - Math.sin(LP[2]) * WRECK.back + Math.cos(LP[2]) * 2.5; CH[2] = LP[1] - Math.cos(LP[2]) * WRECK.back - Math.sin(LP[2]) * 2.5; }
          else { CH[1] -= 0.3; CH[2] -= 0.3; }
          CH[0] = t < WRECK.hit + WRECK.life - WRECK.fade ? 1 : 0.5; CH[4] = t < WRECK.hit ? 1 : 0;
          return;
        }
        w0 = -1;
      }
      if (CH[5] < 0) return;
      const ls = Math.floor(CH[5] / TRAFFIC_MAX), his = C.tsK[ls] === CH[CH_STAGE];
      CH[0] = K.ch ? 1 : 0;
      if (his && poseOf(C, CH[5], ft, LP) && (LP[3] - K.idx * DS) / FP >= -HIT_BACK) { CH[1] = LP[0]; CH[2] = LP[1]; CH[0] = 1; }
      else { CH[1] = K.x / FP - Math.sin(K.v * Math.PI * 2 / 65536) * 8; CH[2] = K.y / FP - Math.cos(K.v * Math.PI * 2 / 65536) * 8; }
    },
  };
}

/** one tick's check: every hittable car (the two slots the engine's trafficTick reads; the run's own car's word — strict) → drawn, whole, where it is */
function check(C, K, CH, tally, tag) {
  const n = pickCars(C, K.t, K.idx * DS, CH, null, OUT);
  tally.maxRows = Math.max(tally.maxRows, n);
  const kinds = [0, 0, 0, 0, 0];
  for (let r = 0; r < n; r++) kinds[OUT[r * ROW + 1]]++;
  tally.maxKind = Math.max(tally.maxKind, ...kinds);
  for (let q = 0; q < 2; q++) {
    const st = K.stage - q;
    if (st < 0) break;
    const s = st & 3;
    if (C.tsK[s] !== st) continue;
    const reach = (C.tsP[s] - C.tsV[s]) * 2 * TICK_HZ + 12 * FP;
    for (let j = 0; j < C.tsN[s]; j++) {
      const a = carAlong(C, s, j, K.t, 0);
      if (a < 0) continue;
      const u = a - K.al;
      if (u < -HIT_BACK * FP || u > reach) continue;
      const id = s * TRAFFIC_MAX + j;
      tally.cars++;
      if (C.tbt[id] >= 0 && K.t - C.tbt[id] > 60 && (C.tbh[id] === 2 || K.t - C.tbt[id] < 108)) tally.smart = (tally.smart || 0) + 1;   // (v13: a car MID-MOVE — sliding across, or braking)
      assert.ok(carPose(C, id, K.t, EP), `${tag}: the engine has car ${id} on the road`);
      let row = -1;
      for (let r = 0; r < n; r++) if (OUT[r * ROW] === id) { row = r; break; }
      let x, y, fd;
      if (row >= 0) { x = OUT[row * ROW + 2]; y = OUT[row * ROW + 3]; fd = OUT[row * ROW + 5]; }
      else if (CH && CH[5] === id && CH[0] >= 0.999) { x = CH[1]; y = CH[2]; fd = 1; tally.byChaser++; }   // (the lit cop: the chaser drawn on him)
      else assert.fail(`${tag}: car ${id} (stage ${st + C.T.from}, ${(u / FP).toFixed(1)} m along) can be hit at tick ${K.t} but is NOT DRAWN`);
      assert.equal(fd, 1, `${tag}: car ${id} can be hit at tick ${K.t} (${(u / FP).toFixed(1)} m) but is drawn at fade ${fd.toFixed(3)}`);
      const d = Math.hypot(EP.x / FP - x, EP.y / FP - y);
      if (d > tally.maxOff) tally.maxOff = d;
      assert.ok(d <= POSE_M, `${tag}: car ${id} at tick ${K.t} drawn ${d.toFixed(2)} m from where the engine has it`);
    }
  }
}

/** a bot's run on the real engine (chases, crashes), every tick checked; `last` keeps the 2 s before an out for the crash check */
function botRun(skill, seed, from, secs, tally) {
  const R = resetRun(createRun(), seed, at(from)), bot = createBot(skill, seed), K = R.car, C = R.course, rec = chaseRec(tally);
  while (K.st === ST_RUN && K.t < secs * TICK_HZ) {
    tick(R, bot.held(R));
    ensure(C, K.idx + 1200);   // (view.js: the road built VIEW_BUILD samples ahead of the drawn car — the phone's own course)
    if (K.st !== ST_RUN) break;
    rec.frame(C, K, K.t);
    check(C, K, rec.CH, tally, `${skill} seed ${seed} from ${from}`);
  }
  tally.ticks += K.t; tally.chases += K.chn; tally.corners = Math.max(tally.corners, K.corners); tally.stage = Math.max(tally.stage, K.stage + from);
  return R;
}

test('THE INVISIBLE CAR — the cause, reproduced: a chase lit a car id in one stage; four stages on, the car of the SAME slot with that id is on the road — drawn now', () => {
  // (the probe's find: seed 2, the ace from the start — a chase lit car 65 (slot 2) in stage 6; in stage 10 slot 2's car 65 drove 80 m ahead,
  //  hittable, and v11 never drew it)
  const R = resetRun(createRun(), 2, at(0)), bot = createBot('ace', 2), K = R.car, C = R.course;
  let chaseId = -1, chaseSt = -1, seen = 0;
  while (K.st === ST_RUN && K.t < 300 * TICK_HZ && seen <= 120) {
    tick(R, bot.held(R)); ensure(C, K.idx + 1200);
    if (K.chn && chaseId < 0) { chaseId = K.cid; chaseSt = K.cst; }
    if (chaseId < 0) continue;
    const s = Math.floor(chaseId / TRAFFIC_MAX);
    if (C.tsK[s] !== chaseSt && C.tsK[s] >= 0 && K.stage === C.tsK[s] && carAlong(C, s, chaseId - s * TRAFFIC_MAX, K.t, 0) >= 0) {
      // the OLD record (v11's view: the lit id kept for the run) — the picker must still draw the new stage's car
      const CH = new Float64Array(CH_N).fill(-1); CH[0] = 1; CH[1] = CH[2] = 1e9; CH[5] = chaseId; CH[CH_STAGE] = chaseSt; CH[10] = 0;
      const n = pickCars(C, K.t, K.idx * DS, CH, null, OUT);
      let found = false;
      for (let r = 0; r < n; r++) if (OUT[r * ROW] === chaseId) { found = true; assert.equal(OUT[r * ROW + 5] <= 1, true); }
      const rel = (carAlong(C, s, chaseId - s * TRAFFIC_MAX, K.t, 0) - K.idx * DS) / FP;
      if (rel > -45 && rel < 170) { assert.ok(found, `car ${chaseId} of stage ${C.tsK[s]} (the chase was stage ${chaseSt}) on the road ${rel.toFixed(1)} m ahead — drawn`); seen++; }
    }
  }
  assert.ok(chaseId >= 0, 'the run had a chase');
  assert.ok(seen > 100, `the reused id was met on the road (${seen} ticks)`);
});

test('EVERY CAR YOU CAN HIT IS DRAWN — the ace through every stage to 250+ corners (chases on — v12), several seeds', () => {
  const tally = { ticks: 0, cars: 0, byChaser: 0, chases: 0, maxRows: 0, maxKind: 0, maxOff: 0, corners: 0, stage: 0, wrecks: 0, wreckTicks: 0 };
  for (const seed of [1, 2]) botRun('ace', seed, 0, 560, tally);
  botRun('ace', 3, 12, 200, tally);
  assert.ok(tally.corners >= 250, `a run reached ${tally.corners} corners (250+)`);
  assert.ok(tally.stage >= 20, `the deepest stage met: ${tally.stage}`);
  assert.ok(tally.chases >= 4, `chases met: ${tally.chases}`);
  assert.ok(tally.byChaser > 0, 'the lit cop was hittable beside you — the chaser was drawn on him');
  assert.ok(tally.smart > 200, `v13: hittable cars checked MID-MOVE (a lane change or a brake): ${tally.smart}`);
  assert.ok(tally.maxKind <= PER_KIND / 4, `the real worst case a kind: ${tally.maxKind} (the cap ${PER_KIND} — never near it)`);
  console.log(`  ace: ${tally.smart} mid-move checks · ${tally.ticks} ticks · ${tally.cars} hittable-car checks · ${tally.byChaser} by the chaser · ${tally.chases} chases · ${tally.corners} corners · stage ${tally.stage} · ≤ ${tally.maxRows} cars drawn, ≤ ${tally.maxKind} a kind · pose ≤ ${tally.maxOff.toFixed(2)} m`);
});

test('EVERY CAR YOU CAN HIT IS DRAWN — driving THROUGH every car of every stage (to 200+ corners, the late road from stage 8 · 14 · 18)', () => {
  // (the ace on the road WITHOUT cars — the same road: traffic has its own dice — while a second copy WITH the cars is fed its car every tick
  //  as engine.js#step feeds the run's own (THE SEE LINE decided by it): it drives through each car, meeting it at every distance + side)
  const tally = { ticks: 0, cars: 0, byChaser: 0, chases: 0, maxRows: 0, maxKind: 0, maxOff: 0, corners: 0, stage: 0 };
  for (const [seed, from, secs] of [[6, 0, 460], [7, 0, 460], [8, 8, 240], [9, 14, 240], [10, 18, 240], [11, 22, 200]]) {
    const T = at(from), R = resetRun(createRun(), seed, Object.freeze({ ...T, traffic: 0 })), K = R.car, bot = createBot('ace', seed, { lite: true });
    const C = createCourse(); resetCourse(C, seed, T);
    while (K.st === ST_RUN && K.t < secs * TICK_HZ) {
      tick(R, bot.held(R)); ensure(C, K.idx + 1200); trafficSee(C, K.al, K.t);
      check(C, K, null, tally, `through seed ${seed} from ${from}`);
    }
    assert.equal(K.st, ST_RUN, `seed ${seed} from ${from}: the ace stays on the road`);
    tally.ticks += K.t; tally.corners = Math.max(tally.corners, K.corners); tally.stage = Math.max(tally.stage, K.stage + from);
  }
  assert.ok(tally.corners >= 200, `a drive reached ${tally.corners} corners (200+)`);
  assert.ok(tally.smart > 200, `v13: cars checked MID-MOVE: ${tally.smart}`);
  assert.ok(tally.stage >= 28, `the deepest stage met: ${tally.stage} (past the table's last row)`);
  assert.ok(tally.maxKind <= PER_KIND / 4, `the real worst case a kind: ${tally.maxKind}`);
  console.log(`  through: ${tally.smart} mid-move checks · ${tally.ticks} ticks · ${tally.cars} checks · ≤ ${tally.maxRows} cars drawn, ≤ ${tally.maxKind} a kind · pose ≤ ${tally.maxOff.toFixed(2)} m · stage ${tally.stage} · ${tally.corners} corners`);
});

test('v12 — THE WRECK: every car you can hit stays drawn, whole, where it is — during + after THE SHAKE\'s wrecks (the shaker on the late road)', () => {
  // (seeds whose shaker run wrecks the cop — THE SIM's: from stage 10, 200 s each; the chase record = the view's wreck — he lunges at the threaded
  //  car's tail, then tumbles off: the threaded car + the lit cop stay the picker's, drawn whole wherever the engine can still hit them)
  const tally = { ticks: 0, cars: 0, byChaser: 0, chases: 0, maxRows: 0, maxKind: 0, maxOff: 0, corners: 0, stage: 0, wrecks: 0, wreckTicks: 0 };
  for (const seed of [11, 21, 33, 46, 53]) botRun('shaker', seed, 9, 200, tally);   // (v13: the seeds whose shaker wrecks the cop on v13's road — the probe's)
  assert.ok(tally.wrecks >= 4, `wrecks met: ${tally.wrecks}`);
  assert.ok(tally.wreckTicks >= 4 * Math.floor((WRECK.hit + WRECK.life) * TICK_HZ), `ticks under a wreck checked: ${tally.wreckTicks} (4 whole wrecks at least — a run may end inside one)`);
  assert.ok(tally.chases >= 8 && tally.stage >= 15, `chases ${tally.chases} · the deepest stage ${tally.stage}`);
  console.log(`  shaker: ${tally.ticks} ticks · ${tally.cars} hittable-car checks · ${tally.chases} chases · ${tally.wrecks} wrecks (${tally.wreckTicks} ticks under them) · stage ${tally.stage} · pose ≤ ${tally.maxOff.toFixed(2)} m`);
});

test('EVERY CRASH ON A CAR: the hit car is drawn whole, where it is, every tick of the 2 s before the hit', () => {
  // (the logs of the live runs are not kept — a room's proof tree is wiped at its next run: the bots' own crashes stand in for them, every one replayed)
  let crashes = 0, frames = 0;
  for (const [skill, from] of [['decent', 8], ['decent', 14], ['first', 10], ['great', 18], ['first', 20]]) {
    for (let seed = 1, mine = 0; seed <= 60 && mine < 3; seed++) {
      const R = resetRun(createRun(), seed, at(from)), bot = createBot(skill, seed), K = R.car, C = R.course, rec = chaseRec();
      const hist = [];
      while (K.st === ST_RUN && K.t < 150 * TICK_HZ) {
        tick(R, bot.held(R)); ensure(C, K.idx + 1200);
        if (K.st !== ST_RUN) break;
        rec.frame(C, K, K.t);
        hist.push([K.t, K.idx, Float64Array.from(rec.CH)]);
        if (hist.length > 2 * TICK_HZ) hist.shift();
      }
      if (K.st === ST_RUN || K.why !== WHY_CAR) continue;
      crashes++; mine++;
      const id = K.hitId;
      for (const [t, idx, CH] of hist) {
        const s = Math.floor(id / TRAFFIC_MAX);
        if (carAlong(C, s, id - s * TRAFFIC_MAX, t, 0) < 0) continue;
        const n = pickCars(C, t, idx * DS, CH, null, OUT);
        let ok = false;
        for (let r = 0; r < n; r++) if (OUT[r * ROW] === id && OUT[r * ROW + 5] === 1) ok = true;
        if (!ok && CH[5] === id && CH[0] >= 0.999) ok = true;
        assert.ok(ok, `${skill} seed ${seed} from ${from}: the car it hit (${id}) is not drawn whole at tick ${t} (the hit: ${K.outTick})`);
        frames++;
      }
    }
  }
  assert.ok(crashes >= 8, `crashes on a car replayed: ${crashes}`);
  console.log(`  ${crashes} crashes on a car · ${frames} frames before the hits checked`);
});
