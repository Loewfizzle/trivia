// SIDEWAYS P1 + P2A — THE ENGINE (js/games/sideways/ tables · tuning · course · engine · bot — docs/sideways.md "THE ENGINE"): the direction
// table, the purity lint, the course's shape, THE STAGES + THE BRIDGES, the drift's rules, THE STEERING (road-ahead · split · next),
// determinism, the log (V2: the input events) + THE REPLAY. The whole-run sweeps (replay = live,
// the never-impossible check): tests/sideways-seeds-*.test.mjs; the browser half (Node = Chromium = WebKit): tests/integration/sideways-cross.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SINQ, SIN_AMP, sinA, cosA } from '../js/games/sideways/tables.js';
import { source, quarter } from '../scripts/build-sideways-tables.mjs';
import { createCourse, resetCourse, ensure, stageRow, MASK } from '../js/games/sideways/course.js';
import { createRun, resetRun, tick, step, replay, resultOf, logOf, tuneOf, pressSide, inputOf, copyCar, createCar, ST_RUN, ST_OUT, LOG_V } from '../js/games/sideways/engine.js';
import { playBot, createBot, SKILLS } from '../js/games/sideways/bot.js';
import { TUNE, STAGES, COL, FP, DS, DEG, A16, RING, AHEAD, START_AT, PER_M, TICK_HZ, CEILING_TICKS, MAX_LOG, GEAR_AT, RETURN_MIN, STEERS, STEER_ROAD, STEER_SPLIT, STEER_NEXT, IN_NONE, IN_HOLD, IN_LEFT, IN_RIGHT } from '../js/games/sideways/tuning.js';

const NEXT = tuneOf({ steer: STEER_NEXT }), SPLIT = tuneOf({ steer: STEER_SPLIT });
const spd0 = T => Math.floor(STAGES[0][COL.spd] * T.speedPct * FP / (10 * 100 * TICK_HZ));

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const PURE = ['tables.js', 'tuning.js', 'course.js', 'engine.js', 'bot.js'];

test('THE TABLE: every entry is the rounded sine; the file is what its builder writes; the whole circle by symmetry', () => {
  assert.equal(SINQ.length, 1025); assert.equal(SIN_AMP, 16384);
  assert.deepEqual([...SINQ], quarter());
  for (let i = 0; i <= 1024; i++) { assert.ok(Number.isInteger(SINQ[i])); assert.equal(SINQ[i], Math.round(Math.sin(i / 1024 * Math.PI / 2) * 16384), `entry ${i}`); }
  assert.equal(read('js/games/sideways/tables.js'), source(), 'tables.js = scripts/build-sideways-tables.mjs (never edited by hand)');
  // every table step of the circle, against the real sine (the table's step is 16 A16: the angle is floored to it)
  let worst = 0;
  for (let a = -A16; a < 2 * A16; a += 16) {
    const rad = (((a % A16) + A16) % A16) / A16 * 2 * Math.PI;
    worst = Math.max(worst, Math.abs(sinA(a) - Math.sin(rad) * 16384), Math.abs(cosA(a) - Math.cos(rad) * 16384));
    assert.ok(Number.isInteger(sinA(a)) && Number.isInteger(cosA(a)));
  }
  assert.ok(worst <= 0.5001, `the worst entry is ${worst.toFixed(3)} off`);
  assert.deepEqual([sinA(0), cosA(0), sinA(16384), cosA(16384), sinA(32768), cosA(32768), sinA(49152), cosA(49152)], [0, 16384, 16384, 0, 0, -16384, -16384, 0], 'up · right · down · left');
  for (let a = 0; a < A16; a += 16) { const s = sinA(a), c = cosA(a), len = Math.sqrt(s * s + c * c); assert.ok(Math.abs(len - 16384) < 1.5, `a unit step at ${a}`); }
});

test('THE LINT: the engine files are PURE + INTEGERS ONLY — no forbidden Math, no clock, no dice of their own, no float literal', () => {
  for (const f of PURE) {
    const src = read(`js/games/sideways/${f}`).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
    const maths = [...src.matchAll(/Math\.(\w+)/g)].map(m => m[1]);
    assert.deepEqual([...new Set(maths)].filter(m => m !== 'floor' && m !== 'imul').sort(), [], `${f}: only Math.floor + Math.imul`);
    assert.doesNotMatch(src, /Date\b|performance\b|requestAnimationFrame|setTimeout|setInterval|\bcrypto\b/, `${f}: no clock, no frame, no other dice`);
    assert.doesNotMatch(src, /\*\*|parseFloat|toFixed|Float32Array|Float64Array|\bNumber\(/, `${f}: no power operator, no float array`);
    assert.doesNotMatch(src, /(^|[^\w.])\d+\.\d+|(^|[^\w.])\.\d+|\d+e-\d+/, `${f}: no float literal`);
    assert.doesNotMatch(src, /\bdocument\b|\bwindow\b|from 'three'/, `${f}: no DOM, no three.js`);
  }
  // their imports: each other, the seeded integer dice the project already has (LIGHTS OUT's xorshift32) and core/rng.js's string hash
  const imports = new Set(PURE.flatMap(f => [...read(`js/games/sideways/${f}`).matchAll(/from '([^']+)'/g)].map(m => m[1])));
  assert.deepEqual([...imports].sort(), ['../../core/rng.js', '../lightsout/rng.js', './course.js', './engine.js', './tables.js', './tuning.js']);
  const dice = read('js/games/lightsout/rng.js').replace(/\/\/.*$/gm, '');
  assert.doesNotMatch(dice, /Math\.(?!imul)\w+/, 'the dice: shifts, xors and Math.imul only');
  assert.match(read('js/games/sideways/course.js'), /import \{ hashString \} from '\.\.\/\.\.\/core\/rng\.js';/, 'core/rng.js: its integer string hash only (never the float dice)');
});

test('THE TUNING TABLE: every number a whole number; THE STAGES only ever get harder; a corner is wider than the car\'s own circle', () => {
  for (const [k, v] of Object.entries(TUNE)) assert.ok(Number.isInteger(v) && v >= 0, `TUNE.${k}`);
  for (const r of STAGES) { assert.equal(r.length, 10); for (const v of r) assert.ok(Number.isInteger(v) && v > 0); }
  for (let i = 1; i < STAGES.length; i++) {
    const p = STAGES[i - 1], q = STAGES[i];
    assert.ok(q[COL.spd] > p[COL.spd] && q[COL.a0] >= p[COL.a0] && q[COL.a1] >= p[COL.a1] && q[COL.s0] <= p[COL.s0] && q[COL.s1] <= p[COL.s1] && q[COL.w] <= p[COL.w] && q[COL.n] >= p[COL.n] && q[COL.b] >= p[COL.b], `stage ${i}: faster, sharper, shorter straights, never wider`);
  }
  for (const [i, r] of STAGES.entries()) {
    assert.ok(r[COL.a0] <= r[COL.a1] && r[COL.r0] <= r[COL.r1] && r[COL.s0] <= r[COL.s1]);
    // the car's own circle while held = speed / turn rate; a corner tighter than it cannot be driven (the sim found the line)
    const circle = (r[COL.spd] / 10) / (TUNE.turn / (A16 / (2 * Math.PI)) * TICK_HZ);
    assert.ok(r[COL.r0] >= circle * 1.15, `stage ${i}: the tightest corner (${r[COL.r0]} m) is ≥ 1.15 × the car's circle (${circle.toFixed(1)} m)`);
    assert.ok(r[COL.r0] * 10 > r[COL.w] * 2, 'a corner\'s radius is far more than the road\'s half width (the sample the car is beside is never in doubt)');
    // a stage lasts about half a minute (its corners + its bridge), its bridge 3 – 4 s
    const per = (r[COL.s0] + r[COL.s1]) / 2 + (r[COL.a0] + r[COL.a1]) / 2 * Math.PI / 180 * (r[COL.r0] + r[COL.r1]) / 2, secs = (r[COL.n] * per + r[COL.b]) / (r[COL.spd] / 10), bridge = r[COL.b] / (r[COL.spd] / 10);
    assert.ok(secs >= 25 && secs <= 40, `stage ${i} lasts ≈ ${secs.toFixed(0)} s`); assert.ok(bridge >= 3 && bridge <= 4, `stage ${i}'s bridge ≈ ${bridge.toFixed(1)} s`);
  }
  assert.equal(stageRow(0), STAGES[0]); assert.equal(stageRow(-3), STAGES[0]); assert.equal(stageRow(10 ** 6), STAGES[STAGES.length - 1], 'past the table: its last row, for ever');
  assert.ok(TUNE.band < 90 * DEG && RING === 4096 && (RING & (RING - 1)) === 0 && AHEAD < RING / 4 && CEILING_TICKS === 108000 && GEAR_AT >= 1 && GEAR_AT <= 4 && RETURN_MIN >= 8 * DEG);
  assert.ok(TUNE.look * PER_M < AHEAD / 4 && TUNE.dead > 0 && TUNE.steer === STEER_ROAD, 'ROAD-AHEAD is the default; its look-ahead point is always built');
  assert.deepEqual(STEERS, ['road', 'split', 'next']); assert.deepEqual([STEER_ROAD, STEER_SPLIT, STEER_NEXT], [0, 1, 2]); assert.equal(LOG_V, 2);
  const T = tuneOf({ turn: 300, grip: 9, bogus: 5, speedPct: 1.5, assist: -1, steer: 7 });
  assert.deepEqual([T.turn, T.grip, T.speedPct, T.assist, T.bogus, T.steer], [300, 9, 100, TUNE.assist, undefined, STEER_ROAD], 'tuneOf: whole numbers of the table only; an unknown steering = the default');
  assert.ok(Object.isFrozen(T) && Object.isFrozen(TUNE));
});

test('THE COURSE = f(seed): it always climbs, stays in its band, corners mostly alternate, the ring forgets nothing it needs', () => {
  const C = createCourse();
  for (let seed = 1; seed <= 40; seed++) {
    resetCourse(C, seed);
    let lastY = -1, corners = 0, alt = 0, lastSide = 0, inCorner = false, firstCorner = -1, maxStep = 0, fresh = true, pairs = 0;
    for (let k = 0; k < 30000; k++) {       // 15 km of road
      ensure(C, k);
      const m = k & MASK;
      assert.ok(C.ph[m] >= -TUNE.band && C.ph[m] <= TUNE.band, `seed ${seed} sample ${k}: the heading is in the band`);
      assert.ok(C.py[m] > lastY, `seed ${seed} sample ${k}: the road climbs`); lastY = C.py[m];
      if (C.pb[m]) fresh = true;                                                   // (a stage's first corner takes either side)
      if (C.pc[m] !== 0 && !inCorner) { corners++; if (firstCorner < 0) firstCorner = k; const sd = C.pc[m] > 0 ? 1 : -1; assert.equal(C.ps[m], sd, 'in a corner, the next corner is this one'); if (!fresh) { pairs++; if (sd !== lastSide) alt++; } fresh = false; lastSide = sd; }
      inCorner = C.pc[m] !== 0;
      if (Math.abs(C.pc[m]) > maxStep) maxStep = Math.abs(C.pc[m]);
      assert.equal(C.pk[m], inCorner ? corners - 1 : corners, 'pk = the corners that ended at or before this sample');
    }
    assert.equal(firstCorner, START_AT + TUNE.open * PER_M, 'the opening straight');
    assert.ok(corners > 150 && alt / pairs > 0.7, `seed ${seed}: ${corners} corners in 15 km, ${Math.round(100 * alt / pairs)} % turn the other way`);
    assert.ok(maxStep <= Math.floor(10430 * DS / (STAGES[0][COL.r0] * FP)), 'never tighter than the tightest radius');
  }
  // the same seed = the same road, whoever asks and however far ahead; a string seed is a seed too
  const A = resetCourse(createCourse(), 77), B = resetCourse(createCourse(), 77);
  ensure(A, 3000); for (let k = 700; k <= 3000; k += 100) ensure(B, k);
  for (let k = 3000 - 2000; k <= 3000; k++) for (const f of ['px', 'py', 'ph', 'pc', 'ps', 'pk', 'pw', 'pv', 'pg', 'pb']) assert.equal(A[f][k & MASK], B[f][k & MASK]);
  const X = resetCourse(createCourse(), 78); ensure(X, 3000);
  assert.notEqual(X.px[3000 & MASK], A.px[3000 & MASK], 'another seed = another road');
  const S1 = resetCourse(createCourse(), 'harbor'), S2 = resetCourse(createCourse(), 'harbor'); ensure(S1, 2000); ensure(S2, 2000);
  assert.equal(S1.px[2000 & MASK], S2.px[2000 & MASK]);
  // the corners' real shape: a corner's heading change = its steps; its angle + radius are its stage's
  resetCourse(C, 5); ensure(C, 2000);
  let k = START_AT; while (C.pc[k & MASK] === 0) k++;
  const st = Math.abs(C.pc[k & MASK]); let n = 0; while (C.pc[(k + n) & MASK] !== 0) n++;
  const radius = DS / (st / 10430) / FP, angle = n * st / DEG;
  assert.ok(radius >= STAGES[0][COL.r0] - 0.5 && radius <= STAGES[0][COL.r1] + 1 && angle >= 20 && angle <= STAGES[0][COL.a1] + 1, `the first corner: ${angle.toFixed(0)}° at ${radius.toFixed(1)} m`);
});

test('THE STAGES + THE BRIDGES: a stage = its corners at ONE speed, then a bridge straight up the screen; GEAR UP part way across; the next stage is faster', () => {
  const C = createCourse();
  for (let seed = 1; seed <= 30; seed++) {
    resetCourse(C, seed);
    let stage = 0, corners = 0, inCorner = false, inBridge = false, b0 = 0, gearAt = -1, bridges = 0, stageFrom = 0;
    for (let k = 0; k < 26000; k++) {
      ensure(C, k);
      const m = k & MASK, row = stageRow(stage);
      if (C.pc[m] !== 0 && !inCorner) corners++;
      inCorner = C.pc[m] !== 0;
      if (C.pb[m] && !inBridge) {
        // the stage is over: its corners (one more when the road had to come back to straight-up), then the bridge — heading EXACTLY 0
        inBridge = true; b0 = k; gearAt = -1;
        assert.ok(corners === row[COL.n] || corners === row[COL.n] + 1, `seed ${seed} stage ${stage}: ${corners} corners (the table: ${row[COL.n]})`);
        assert.equal(C.ph[m], 0, 'a bridge runs straight up the screen'); assert.equal(C.pg[m], stage);
        const secs = (k - stageFrom) / PER_M / (row[COL.spd] / 10);
        assert.ok(secs > 16 && secs < 44, `seed ${seed} stage ${stage}: ${secs.toFixed(0)} s of corners`);
      }
      if (inBridge && C.pb[m]) {
        assert.equal(C.pc[m], 0); assert.equal(C.ph[m], 0); assert.equal(C.px[m], C.px[b0 & MASK], 'straight: the same x all the way across');
        if (gearAt < 0 && C.pg[m] === stage + 1) gearAt = k - b0;
        const nx = stageRow(stage + 1), v = C.pv[m], lo = Math.floor(row[COL.spd] * FP / 600), hi = Math.floor(nx[COL.spd] * FP / 600);
        if (gearAt < 0) { assert.equal(v, lo, 'before GEAR UP: the stage\'s own speed'); assert.equal(C.pw[m], Math.floor(row[COL.w] * FP / 10)); }
        else assert.ok(v >= lo && v <= hi && v >= C.pv[(k - 1) & MASK], 'after it: the speed climbs to the next stage\'s');
      }
      if (inBridge && !C.pb[m]) {
        inBridge = false; bridges++;
        assert.equal(k - b0, row[COL.b] * PER_M, 'the bridge\'s length is its stage\'s'); assert.equal(gearAt, Math.floor(row[COL.b] * PER_M * GEAR_AT / 5), 'GEAR UP: two fifths across');
        stage++; corners = 0; stageFrom = k;
        const nx = stageRow(stage);
        assert.equal(C.pg[m], stage); assert.equal(C.pv[m], Math.floor(nx[COL.spd] * FP / 600), 'off the bridge: the next stage\'s speed'); assert.equal(C.pw[m], Math.floor(nx[COL.w] * FP / 10)); assert.equal(C.pv[(k - 1) & MASK], C.pv[m], '… reached ON the bridge');
      }
      if (!C.pb[m]) { const now = stageRow(stage); assert.equal(C.pg[m], stage); assert.equal(C.pv[m], Math.floor(now[COL.spd] * FP / 600), 'ONE speed a stage'); assert.equal(C.pw[m], Math.floor(now[COL.w] * FP / 10)); }
    }
    assert.ok(bridges >= 12, `seed ${seed}: ${bridges} bridges in 13 km`);
  }
  // THE LAB's "start further up": `from` = stages skipped (past the table = its last row)
  const F = resetCourse(createCourse(), 4, tuneOf({ from: 3 })), L = resetCourse(createCourse(), 4, tuneOf({ from: 7000 }));
  assert.equal(F.pv[START_AT & MASK], Math.floor(STAGES[3][COL.spd] * FP / 600)); assert.equal(F.pg[START_AT & MASK], 0, 'the GEAR UPs count from this run\'s start');
  assert.equal(L.pv[START_AT & MASK], Math.floor(STAGES[STAGES.length - 1][COL.spd] * FP / 600));
  // the car reports its stage, the bridge and the GEAR UP tick (the view's)
  const R = resetRun(createRun(), 6), K = R.car, bot = createBot('ace', 6);
  let onBridge = 0, gear = -1;
  while (K.st === ST_RUN && K.stage < 2) {
    const was = K.stage; tick(R, bot.held(R));
    if (K.bridge) onBridge++;
    if (K.stage !== was) { assert.equal(K.stage, was + 1); assert.equal(K.gearTick, K.t); assert.equal(K.bridge, 1, 'GEAR UP happens ON a bridge'); gear = K.t; }
  }
  assert.equal(K.st, ST_RUN); assert.ok(gear > 0 && onBridge > 240, `two GEAR UPs, ${onBridge} ticks on bridges`); assert.equal(resultOf(R).stage, 2);
});

test('THE DRIFT: held turns the nose toward the next corner; the car slides; released, the slide settles and the car straightens', () => {
  const R = resetRun(createRun(), 11, tuneOf({ assist: 0 })), K = R.car, C = R.course;
  assert.deepEqual([K.t, K.st, K.h, K.v, K.idx, K.lat, K.corners], [0, ST_RUN, 0, 0, START_AT, 0, 0]);
  assert.equal(K.spd, spd0(TUNE), 'the opening speed: stage 0\'s, 20 m / s'); assert.ok(K.spd >= 340 && K.spd <= 342);
  for (let i = 0; i < 30; i++) tick(R, 0);
  assert.deepEqual([K.h, K.v, K.x, K.lat], [0, 0, 0, 0], 'not held: straight up the road');
  const rose = K.y - C.py[START_AT & MASK]; assert.ok(rose >= 30 * 340 && rose <= 30 * 343, 'at the stage\'s speed');
  const side = C.ps[K.idx & MASK];
  tick(R, 1);
  assert.equal(K.h, side * TUNE.turn, 'the press counts THAT tick: the nose has turned'); assert.equal(K.side, side);
  assert.ok(Math.abs(K.v) > 0 && Math.abs(K.v) < Math.abs(K.h), 'the direction it moves lags the nose: the slide');
  for (let i = 0; i < 20; i++) tick(R, 1);
  assert.equal(K.h, side * TUNE.turn * 21);
  const slip = Math.abs(K.h - K.v);
  assert.ok(slip > 8 * DEG && slip < 26 * DEG, `the slide after 21 ticks held: ${(slip / DEG).toFixed(1)}°`);
  // the steady slide = the turn rate over the grip's share
  for (let i = 0; i < 200 && K.st === ST_RUN; i++) step(K, C, 1);
  const K2 = resetRun(createRun(), 11, tuneOf({ assist: 0 }));
  for (let i = 0; i < 31; i++) tick(K2, i === 30 ? 1 : 0);
  // released: the turning stops at once; the slide closes and ends EXACTLY (settle)
  const R3 = resetRun(createRun(), 11, tuneOf({ assist: 0 })), K3 = R3.car;
  for (let i = 0; i < 15; i++) tick(R3, 1);
  const h = K3.h; let n = 0;
  while (K3.v !== K3.h && n < 400) { tick(R3, 0); n++; assert.equal(K3.h, h, 'released (assist off): the heading holds'); }
  assert.ok(K3.v === h && n > 20 && n < 120, `the slide settles exactly, in ${n} ticks`);
  // THE STRAIGHTEN (assist on): released, the nose eases back onto the road — capped, so it can never take a corner
  const R4 = resetRun(createRun(), 11), K4 = R4.car;
  for (let i = 0; i < 6; i++) tick(R4, 1);
  let last = Math.abs(K4.h);
  for (let i = 0; i < 200 && K4.h !== 0; i++) { tick(R4, 0); const now = Math.abs(K4.h); assert.ok(now < last && last - now <= TUNE.assistMax, 'toward the road, never faster than assistMax'); last = now; }
  assert.equal(K4.h, 0, 'lined up exactly');
  assert.ok(TUNE.assistMax * TICK_HZ < 20 * DEG, 'the straighten is under 20° a second — a corner needs 60°+');
});

test('THE STEERING · NEXT (P1\'s rule): the side of the next corner, taken at the press; a hold that runs past its corner keeps turning the same way', () => {
  const R = resetRun(createRun(), 3, NEXT), K = R.car, C = R.course;
  let k = START_AT; while (C.pc[k & MASK] === 0) k++;
  const s1 = C.ps[k & MASK]; let e = k; while (C.pc[e & MASK] !== 0) e++;
  const s2 = C.ps[e & MASK];
  assert.equal(C.ps[START_AT & MASK], s1); assert.equal(C.pk[e & MASK], 1); assert.equal(C.pk[(e - 1) & MASK], 0);
  const bot = createBot('ace', 3);
  while (K.idx < e + 4 && K.st === ST_RUN) tick(R, bot.held(R));
  assert.equal(K.st, ST_RUN); assert.equal(K.corners, 1, 'past the corner\'s last sample: one corner cleared');
  if (K.held) { const h = K.h; tick(R, 1); assert.equal(K.h - h, s1 * TUNE.turn, 'still held: the side it took at its press'); tick(R, 0); }
  const h = K.h; tick(R, 1);
  assert.equal(K.side, s2); assert.equal(K.h - h, s2 * TUNE.turn, 'a new press: the side of the corner that is next NOW');
  assert.equal(pressSide(K, C), C.ps[K.idx & MASK], 'NEXT never looks at the nose');
});

test('THE STEERING · ROAD-AHEAD (the default): a press turns toward where the road goes — a correction tap after a corner turns BACK to the road, never to the next corner\'s wall', () => {
  // the owner's case: the car comes out of a corner UNDER-rotated (its nose still points at the outer wall); the next corner turns the
  // other way. NEXT turned it toward that next corner — into the wall. ROAD-AHEAD turns it back onto the road.
  let found = 0;
  for (let seed = 1; seed <= 40 && found < 12; seed++) {
    const R = resetRun(createRun(), seed), K = R.car, C = R.course;
    let k = START_AT; while (C.pc[k & MASK] === 0) k++;
    const s1 = C.pc[k & MASK] > 0 ? 1 : -1; let e = k; while (C.pc[e & MASK] !== 0) e++;
    if (C.ps[e & MASK] !== -s1) continue;                                 // (the next corner turns the other way: the case)
    found++;
    // put the car just past the corner's end, on the centre line, its nose 12° short of the road's direction (toward the outer wall)
    const m = (e + 2) & MASK;
    K.idx = e + 2; K.x = C.px[m]; K.y = C.py[m]; K.h = C.ph[m] - s1 * 12 * DEG; K.v = K.h;
    assert.equal(pressSide(K, C), s1, `seed ${seed}: ROAD-AHEAD turns back toward the road (the side of the corner just driven)`);
    assert.equal(C.ps[m], -s1, '… where NEXT would turn toward the next corner: the wall');
    const h = K.h; step(K, C, IN_HOLD);
    assert.equal(K.h - h, s1 * TUNE.turn); assert.equal(K.side, s1);
    // … and kept for the hold, whatever the road does under it
    for (let i = 0; i < 12; i++) { const h2 = K.h; step(K, C, IN_HOLD); assert.equal(K.h - h2, s1 * TUNE.turn, 'one hold = one direction'); }
    // over-rotated instead (the nose 12° past the road's direction): the press turns the other way
    K.h = C.ph[K.idx & MASK] + s1 * 12 * DEG; K.v = K.h; step(K, C, IN_NONE);
    assert.equal(pressSide(K, C), -s1);
  }
  assert.ok(found >= 8, `${found} roads with the case`);
  // lined up on a straight (inside the deadband): the upcoming corner's side — P1's rule
  const R = resetRun(createRun(), 11), K = R.car, C = R.course;
  for (let i = 0; i < 20; i++) tick(R, 0);
  assert.equal(pressSide(K, C), C.ps[K.idx & MASK]);
  // off to one side of a straight, nose along the road: toward the centre line (a fine adjustment)
  K.x += 3 * FP; assert.equal(pressSide(K, C), -1); K.x -= 6 * FP; assert.equal(pressSide(K, C), 1);
  // the deadband is the table's: just inside it = the corner's side, whichever that is
  K.x += 3 * FP; K.x += TUNE.dead - 8; assert.equal(pressSide(K, C), C.ps[K.idx & MASK]);
  // whole numbers only, and the same in a copy (the bots' look-ahead)
  const S = copyCar(createCar(), K); assert.equal(pressSide(S, C), pressSide(K, C));
});

test('THE STEERING · SPLIT: the half of the screen the thumb is on; THE LOG CARRIES THE SIDE; a hold with no side is no hold', () => {
  const R = resetRun(createRun(), 11, SPLIT), K = R.car;
  assert.deepEqual([inputOf(SPLIT, IN_HOLD), inputOf(SPLIT, IN_LEFT), inputOf(SPLIT, IN_RIGHT), inputOf(SPLIT, 0)], [IN_NONE, IN_LEFT, IN_RIGHT, IN_NONE]);
  assert.deepEqual([inputOf(TUNE, IN_HOLD), inputOf(TUNE, IN_LEFT), inputOf(TUNE, IN_RIGHT), inputOf(NEXT, IN_RIGHT)], [IN_HOLD, IN_HOLD, IN_HOLD, IN_HOLD], 'outside SPLIT a side is just a hold');
  for (let i = 0; i < 10; i++) tick(R, IN_NONE);
  tick(R, IN_LEFT); assert.equal(K.h, -TUNE.turn, 'the left half turns left'); assert.equal(K.side, -1);
  tick(R, IN_LEFT); tick(R, IN_NONE);
  const h = K.h; tick(R, IN_RIGHT); assert.ok(K.h - h >= TUNE.turn, 'the right half turns right'); assert.equal(K.side, 1);   // (≥: the straighten's last step rides the same tick — no: held, only the turn)
  // the thumb slides to the other half without lifting: the turn follows it (an event of its own)
  const h2 = K.h; tick(R, IN_LEFT); assert.equal(K.h - h2, -TUNE.turn);
  tick(R, IN_HOLD);                                                         // (no side: let go)
  assert.equal(K.held, 0);
  assert.deepEqual(logOf(R), [11 * 4 + IN_LEFT, 13 * 4 + IN_NONE, 14 * 4 + IN_RIGHT, 15 * 4 + IN_LEFT, 16 * 4 + IN_NONE], 'the log: tick * 4 + the input from that tick on');
  // the log replays to the run — and a side is refused outside SPLIT, a bare hold inside it
  for (let i = 0; i < 400 && K.st === ST_RUN; i++) tick(R, i % 50 < 12 ? (i % 100 < 50 ? IN_RIGHT : IN_LEFT) : IN_NONE);
  while (K.st === ST_RUN) tick(R, IN_NONE);
  const log = logOf(R), res = resultOf(R);
  assert.deepEqual({ ...replay(11, log, SPLIT) }, { ok: true, ...res });
  assert.deepEqual(replay(11, log, TUNE), { ok: false, why: 'input' }, 'a side in a ROAD-AHEAD run\'s log');
  assert.deepEqual(replay(11, [10 * 4 + IN_HOLD], SPLIT), { ok: false, why: 'input' }, 'a hold with no side in a SPLIT run\'s log');
  assert.notEqual(replay(11, log.map(e => (e % 4 === IN_LEFT ? e + 1 : e % 4 === IN_RIGHT ? e - 1 : e)), SPLIT).hash, res.hash, 'the other sides = another run');
});

test('OUT = the centre past the painted edge + THE GRACE; held for ever spins off; never held misses the first corner; THE CEILING', () => {
  for (const held of [0, 1]) {
    const R = resetRun(createRun(), 9), K = R.car, C = R.course;
    let before = 0;
    while (K.st === ST_RUN) { before = Math.abs(K.lat); tick(R, held); }
    const edge = C.pw[K.idx & MASK] + TUNE.grace;
    assert.equal(K.st, ST_OUT); assert.ok(Math.abs(K.lat) > edge && before <= edge + 1, `the tick the centre passed ${edge} (it was ${before}, then ${Math.abs(K.lat)})`);
    assert.equal(K.outTick, K.t); assert.equal(K.outSide, K.lat > 0 ? 1 : -1);
    assert.ok(held ? K.t < 200 : K.t > 190 && K.t < 500, `${held ? 'held' : 'never held'}: out at tick ${K.t}`);
    const t = K.t, x = K.x; tick(R, 1); assert.deepEqual([K.t, K.x], [t, x], 'an ended run does not move');
    const r = resultOf(R); assert.deepEqual([r.outTick, r.st], [t, ST_OUT]);
    // (a corner counts the moment its last sample is behind a car that is still on the road: a car that never turned can slide past a gentle first corner's end before it is off)
    assert.ok(r.corners <= 1);
  }
  // THE CEILING: a car put at the last tick ends there (nobody drives 30:00 — the test moves the clock, never the rules)
  const R = resetRun(createRun(), 9), K = R.car; K.t = CEILING_TICKS - 1; tick(R, 0);
  assert.deepEqual([K.st, K.outTick], [2, CEILING_TICKS]);
});

test('DETERMINISM + THE LOG: the same seed + the same thumb = the same run; the log is the input events; THE REPLAY is the same step, in every steering', () => {
  const play = (seed, T) => { const R = resetRun(createRun(), seed, T), bot = createBot('decent', seed); const hs = []; while (R.car.st === ST_RUN && R.car.t < 3000) { tick(R, bot.held(R)); if (R.car.t % 100 === 0) hs.push(R.car.hash); } return { R, hs }; };
  const a = play(21), b = play(21), c = play(22);
  assert.deepEqual(a.hs, b.hs); assert.deepEqual(resultOf(a.R), resultOf(b.R)); assert.deepEqual(logOf(a.R), logOf(b.R));
  assert.notEqual(resultOf(a.R).hash, resultOf(c.R).hash);
  const log = logOf(a.R), res = resultOf(a.R);
  assert.ok(log.length >= 4 && log.every((e, i) => Number.isInteger(e) && e >= 4 && e % 4 === (i % 2 === 0 ? IN_HOLD : IN_NONE) && (i === 0 || Math.floor(e / 4) > Math.floor(log[i - 1] / 4))), `the log: ${log.length} rising events, press · let go · press …`);
  const v = replay(21, log, TUNE, createRun(), res.st === ST_RUN ? a.R.car.t : 0);
  assert.deepEqual({ ...v }, { ok: true, ...res }, 'replay(seed, log) = the live run');
  // an event counts at the tick it is written: the same log shifted one tick is another run
  const two = replay(21, log.slice(0, 2)), later = replay(21, log.slice(0, 2).map((e, i) => (i === 0 ? e + 4 : e)));
  assert.ok(two.ok && later.ok && later.hash !== two.hash);
  // THE STEERING IS PART OF THE RUN: each mode's run replays to itself with ITS table — and the same thumb under another mode is another run
  const hashes = new Set();
  for (const T of [TUNE, SPLIT, NEXT]) {
    const d = play(21, T), r = resultOf(d.R), lg = logOf(d.R);
    assert.deepEqual({ ...replay(21, lg, T, createRun(), r.st === ST_RUN ? d.R.car.t : 0) }, { ok: true, ...r }, `${STEERS[T.steer]}: replay = live`);
    hashes.add(r.hash);
    if (T.steer === STEER_SPLIT) assert.ok(lg.some(e => e % 4 === IN_LEFT) && lg.some(e => e % 4 === IN_RIGHT) && !lg.some(e => e % 4 === IN_HOLD), 'a SPLIT log: left, right, never a bare hold');
  }
  assert.equal(hashes.size, 3);
  assert.notEqual(replay(21, [], TUNE).hash, replay(21, [], NEXT).hash, 'the steering is in the hash from tick 0 — even a run with no press at all');
  // a run by another table is another run — a run is replayed with ITS table
  const T2 = tuneOf({ grip: 9 }), d = play(21, T2);
  assert.notEqual(resultOf(d.R).hash, res.hash);
  assert.deepEqual({ ...replay(21, logOf(d.R), T2, createRun(), resultOf(d.R).st === ST_RUN ? d.R.car.t : 0) }, { ok: true, ...resultOf(d.R) });
  // refused logs
  const ev = (t, c) => t * 4 + c;
  assert.deepEqual(replay(1, [ev(5, 1), ev(5, 0)]), { ok: false, why: 'order' }); assert.deepEqual(replay(1, [0]), { ok: false, why: 'order' }); assert.deepEqual(replay(1, [3]), { ok: false, why: 'order' });
  assert.deepEqual(replay(1, [2.5]), { ok: false, why: 'order' }); assert.deepEqual(replay(1, 'x'), { ok: false, why: 'log' });
  assert.deepEqual(replay(1, [ev(5, 1), ev(9, 1)]), { ok: false, why: 'input' }, 'an event that changes nothing'); assert.deepEqual(replay(1, [ev(5, 0)]), { ok: false, why: 'input' });
  assert.deepEqual(replay(1, [ev(5, 2)]), { ok: false, why: 'input' }, 'a side outside SPLIT');
  assert.deepEqual(replay(1, [ev(10, 1), ev(20, 0), ev(90000, 1)]), { ok: false, why: 'after' }, 'an event after the run was over');
  assert.equal(replay(1, new Array(MAX_LOG + 1).fill(0).map((_, i) => ev(i + 1, i % 2 === 0 ? 1 : 0))).why, 'long');
  // (V1 — P1's bare flip ticks — is not a V2 log: its first entries are refused, never misread)
  assert.equal(replay(1, [1, 2, 3]).ok, false);
  // a result's numbers
  const e = replay(4, []); assert.ok(e.ok && e.st === ST_OUT && e.corners <= 1 && e.distance > 60 && e.distance < 140 && e.stage === 0 && Number.isInteger(e.hash) && e.hash >= 0, 'never pressed: out at the first corner');
  // the look-ahead copy: a bot's imagined car never touches the real one
  const R = resetRun(createRun(), 2), S = copyCar(createCar(), R.car); for (let i = 0; i < 50; i++) step(S, R.course, 1);
  assert.deepEqual([R.car.t, R.car.h, R.car.x], [0, 0, 0]); assert.equal(S.t, 50);
  assert.equal(resetRun(createRun(), 2, tuneOf({ speedPct: 50 })).car.spd, Math.floor(STAGES[0][COL.spd] * 50 * FP / 60000), '?speed= scales the stage\'s speed');
});

test('THE GHOST BOTS: whole-number timing; a sharper thumb lasts longer; a bot\'s run is the same every time', () => {
  for (const [k, s] of Object.entries(SKILLS)) assert.ok(Number.isInteger(s.lag) && Number.isInteger(s.noise) && s.noise <= s.lag && s.gap >= 6, k);
  const med = sk => { const a = []; for (let s = 1; s <= 5; s++) a.push(playBot(sk, s, TUNE, 150 * TICK_HZ).ticks); return a.sort((x, y) => x - y)[2]; };
  const rookie = med('rookie'), sharp = med('sharp');
  assert.ok(sharp > rookie * 2, `the sharp bot's median run (${(sharp / 60).toFixed(0)} s) is over twice the rookie's (${(rookie / 60).toFixed(0)} s)`);
  const a = playBot('casual', 5), b = playBot('casual', 5);
  assert.deepEqual(a, b);
  // no bot flips its thumb faster than a human can
  for (const T of [TUNE, SPLIT, NEXT]) for (const sk of ['ace', 'decent']) {
    const r = playBot(sk, 6, T, 1800);
    for (let i = 1; i < r.log.length; i++) assert.ok(Math.floor(r.log[i] / 4) - Math.floor(r.log[i - 1] / 4) >= SKILLS[sk].gap, `${STEERS[T.steer]} · ${sk}: events ${r.log[i - 1]} → ${r.log[i]}`);
    assert.ok(r.log.length >= 6 && r.log.every(e => (T.steer === STEER_SPLIT ? e % 4 !== IN_HOLD : e % 4 <= IN_HOLD)), `${STEERS[T.steer]} · ${sk}: the bot speaks its run's steering`);
  }
});
