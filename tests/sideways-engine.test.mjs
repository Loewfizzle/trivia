// SIDEWAYS P1 — THE ENGINE (js/games/sideways/ tables · tuning · course · engine · bot — docs/sideways.md "THE ENGINE"): the direction
// table, the purity lint, the course's shape, the drift's rules, determinism, the log + THE REPLAY. The whole-run sweeps (replay = live,
// the never-impossible check): tests/sideways-seeds-*.test.mjs; the browser half (Node = Chromium = WebKit): tests/integration/sideways-cross.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SINQ, SIN_AMP, sinA, cosA } from '../js/games/sideways/tables.js';
import { source, quarter } from '../scripts/build-sideways-tables.mjs';
import { createCourse, resetCourse, ensure, curveAt, MASK } from '../js/games/sideways/course.js';
import { createRun, resetRun, tick, step, replay, resultOf, logOf, tuneOf, speedAt, copyCar, createCar, ST_RUN, ST_OUT } from '../js/games/sideways/engine.js';
import { playBot, createBot, SKILLS } from '../js/games/sideways/bot.js';
import { TUNE, CURVE, COL, FP, DS, DEG, A16, RING, AHEAD, START_AT, PER_M, TICK_HZ, CEILING_TICKS, MAX_LOG } from '../js/games/sideways/tuning.js';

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

test('THE TUNING TABLE: every number a whole number; THE CURVE only ever gets harder; a corner is wider than the car\'s own circle', () => {
  for (const [k, v] of Object.entries(TUNE)) assert.ok(Number.isInteger(v) && v >= 0, `TUNE.${k}`);
  for (const r of CURVE) for (const v of r) assert.ok(Number.isInteger(v));
  for (let i = 1; i < CURVE.length; i++) {
    const a = CURVE[i - 1], b = CURVE[i];
    assert.ok(b[COL.d] > a[COL.d] && b[COL.spd] >= a[COL.spd] && b[COL.a0] >= a[COL.a0] && b[COL.a1] >= a[COL.a1] && b[COL.s0] <= a[COL.s0] && b[COL.s1] <= a[COL.s1] && b[COL.w] <= a[COL.w], `row ${i}: faster, sharper, shorter straights, never wider`);
  }
  for (const r of CURVE) {
    assert.ok(r[COL.a0] <= r[COL.a1] && r[COL.r0] <= r[COL.r1] && r[COL.s0] <= r[COL.s1]);
    // the car's own circle while held = speed / turn rate; a corner tighter than it cannot be driven (the sim found the line)
    const circle = (r[COL.spd] / 10) / (TUNE.turn / (A16 / (2 * Math.PI)) * TICK_HZ);
    assert.ok(r[COL.r0] >= circle * 1.15, `at ${r[COL.d]} m the tightest corner (${r[COL.r0]} m) is ≥ 1.15 × the car's circle (${circle.toFixed(1)} m)`);
    assert.ok(r[COL.r0] * 10 > r[COL.w] * 2, 'a corner\'s radius is far more than the road\'s half width (the sample the car is beside is never in doubt)');
  }
  assert.equal(curveAt(COL.spd, 0), CURVE[0][COL.spd]); assert.equal(curveAt(COL.spd, 10 ** 7), CURVE[CURVE.length - 1][COL.spd]);
  assert.equal(curveAt(COL.spd, 100), 190 + Math.floor(13 * 100 / 200), 'a straight line between two rows, floored');
  assert.ok(TUNE.band < 90 * DEG && RING === 4096 && (RING & (RING - 1)) === 0 && AHEAD < RING / 4 && CEILING_TICKS === 108000);
  const T = tuneOf({ turn: 300, grip: 9, bogus: 5, speedPct: 1.5, assist: -1 });
  assert.deepEqual([T.turn, T.grip, T.speedPct, T.assist, T.bogus], [300, 9, 100, TUNE.assist, undefined], 'tuneOf: whole numbers of the table only');
  assert.ok(Object.isFrozen(T) && Object.isFrozen(TUNE));
});

test('THE COURSE = f(seed): it always climbs, stays in its band, corners mostly alternate, the opening is gentle, the ring forgets nothing it needs', () => {
  const C = createCourse();
  for (let seed = 1; seed <= 40; seed++) {
    resetCourse(C, seed);
    let lastY = -1, corners = 0, alt = 0, lastSide = 0, inCorner = false, firstCorner = -1, maxStep = 0;
    for (let k = 0; k < 30000; k++) {       // 15 km of road
      ensure(C, k);
      const m = k & MASK;
      assert.ok(C.ph[m] >= -TUNE.band && C.ph[m] <= TUNE.band, `seed ${seed} sample ${k}: the heading is in the band`);
      assert.ok(C.py[m] > lastY, `seed ${seed} sample ${k}: the road climbs`); lastY = C.py[m];
      if (C.pc[m] !== 0 && !inCorner) { corners++; if (firstCorner < 0) firstCorner = k; const s = C.pc[m] > 0 ? 1 : -1; assert.equal(C.ps[m], s, 'in a corner, the next corner is this one'); if (lastSide && s !== lastSide) alt++; lastSide = s; }
      inCorner = C.pc[m] !== 0;
      if (Math.abs(C.pc[m]) > maxStep) maxStep = Math.abs(C.pc[m]);
      assert.equal(C.pk[m], inCorner ? corners - 1 : corners, 'pk = the corners that ended at or before this sample');
      assert.ok(C.pw[m] === Math.floor(curveAt(COL.w, Math.floor(k / PER_M)) * FP / 10));
    }
    assert.equal(firstCorner, START_AT + TUNE.open * PER_M, 'the opening straight');
    assert.ok(corners > 150 && alt / (corners - 1) > 0.7, `seed ${seed}: ${corners} corners in 15 km, ${Math.round(100 * alt / (corners - 1))} % turn the other way`);
    assert.ok(maxStep <= Math.floor(10430 * DS / (CURVE[0][COL.r0] * FP)), 'never tighter than the tightest radius');
  }
  // the same seed = the same road, whoever asks and however far ahead; a string seed is a seed too
  const A = resetCourse(createCourse(), 77), B = resetCourse(createCourse(), 77);
  ensure(A, 3000); for (let k = 700; k <= 3000; k += 100) ensure(B, k);
  for (let k = 3000 - 2000; k <= 3000; k++) for (const f of ['px', 'py', 'ph', 'pc', 'ps', 'pk', 'pw']) assert.equal(A[f][k & MASK], B[f][k & MASK]);
  const X = resetCourse(createCourse(), 78); ensure(X, 3000);
  assert.notEqual(X.px[3000 & MASK], A.px[3000 & MASK], 'another seed = another road');
  const S1 = resetCourse(createCourse(), 'harbor'), S2 = resetCourse(createCourse(), 'harbor'); ensure(S1, 2000); ensure(S2, 2000);
  assert.equal(S1.px[2000 & MASK], S2.px[2000 & MASK]);
  // the corners' real shape: a corner's heading change = its steps; its angle + radius are THE CURVE's
  resetCourse(C, 5); ensure(C, 2000);
  let k = START_AT; while (C.pc[k & MASK] === 0) k++;
  const st = Math.abs(C.pc[k & MASK]); let n = 0; while (C.pc[(k + n) & MASK] !== 0) n++;
  const radius = DS / (st / 10430) / FP, angle = n * st / DEG;
  assert.ok(radius >= CURVE[0][COL.r0] - 0.5 && radius <= CURVE[1][COL.r1] + 1 && angle >= 20 && angle <= 56, `the first corner: ${angle.toFixed(0)}° at ${radius.toFixed(1)} m`);
});

test('THE DRIFT: held turns the nose toward the next corner; the car slides; released, the slide settles and the car straightens', () => {
  const R = resetRun(createRun(), 11, tuneOf({ assist: 0 })), K = R.car, C = R.course;
  assert.deepEqual([K.t, K.st, K.h, K.v, K.idx, K.lat, K.corners], [0, ST_RUN, 0, 0, START_AT, 0, 0]);
  assert.equal(K.spd, Math.floor(curveAt(COL.spd, START_AT / PER_M) * 100 * FP / (10 * 100 * TICK_HZ)), 'the opening speed: off THE CURVE, ≈ 19 m / s'); assert.ok(K.spd >= 324 && K.spd <= 326);
  for (let i = 0; i < 30; i++) tick(R, 0);
  assert.deepEqual([K.h, K.v, K.x, K.lat], [0, 0, 0, 0], 'not held: straight up the road');
  const rose = K.y - C.py[START_AT & MASK]; assert.ok(rose >= 30 * 324 && rose <= 30 * 327, 'at the speed of THE CURVE');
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

test('THE SIDE IS TAKEN AT THE PRESS: a hold that runs past its corner keeps turning the same way; the next press turns the other', () => {
  const R = resetRun(createRun(), 3), K = R.car, C = R.course;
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
});

test('OUT = the centre past the painted edge + THE GRACE; held for ever spins off; never held misses the first corner; THE CEILING', () => {
  for (const held of [0, 1]) {
    const R = resetRun(createRun(), 9), K = R.car, C = R.course;
    let before = 0;
    while (K.st === ST_RUN) { before = Math.abs(K.lat); tick(R, held); }
    const edge = C.pw[K.idx & MASK] + TUNE.grace;
    assert.equal(K.st, ST_OUT); assert.ok(Math.abs(K.lat) > edge && before <= edge + 1, `the tick the centre passed ${edge} (it was ${before}, then ${Math.abs(K.lat)})`);
    assert.equal(K.outTick, K.t); assert.equal(K.outSide, K.lat > 0 ? 1 : -1);
    assert.ok(held ? K.t < 200 : K.t > 200 && K.t < 500, `${held ? 'held' : 'never held'}: out at tick ${K.t}`);
    const t = K.t, x = K.x; tick(R, 1); assert.deepEqual([K.t, K.x], [t, x], 'an ended run does not move');
    const r = resultOf(R); assert.deepEqual([r.outTick, r.st], [t, ST_OUT]);
    // (a corner counts the moment its last sample is behind a car that is still on the road: a car that never turned can slide past a gentle first corner's end before it is off)
    assert.ok(r.corners <= 1);
  }
  // THE CEILING: a car put at the last tick ends there (nobody drives 30:00 — the test moves the clock, never the rules)
  const R = resetRun(createRun(), 9), K = R.car; K.t = CEILING_TICKS - 1; tick(R, 0);
  assert.deepEqual([K.st, K.outTick], [2, CEILING_TICKS]);
});

test('DETERMINISM + THE LOG: the same seed + the same thumb = the same run; the log is the flips\' ticks; THE REPLAY is the same step', () => {
  const play = (seed, T) => { const R = resetRun(createRun(), seed, T), bot = createBot('decent', seed); const hs = []; while (R.car.st === ST_RUN && R.car.t < 3000) { tick(R, bot.held(R)); if (R.car.t % 100 === 0) hs.push(R.car.hash); } return { R, hs }; };
  const a = play(21), b = play(21), c = play(22);
  assert.deepEqual(a.hs, b.hs); assert.deepEqual(resultOf(a.R), resultOf(b.R)); assert.deepEqual(logOf(a.R), logOf(b.R));
  assert.notEqual(resultOf(a.R).hash, resultOf(c.R).hash);
  const log = logOf(a.R), res = resultOf(a.R);
  assert.ok(log.length >= 4 && log.every((t, i) => Number.isInteger(t) && t >= 1 && (i === 0 || t > log[i - 1])), `the log: ${log.length} rising ticks`);
  const v = replay(21, log, TUNE, createRun(), res.st === ST_RUN ? a.R.car.t : 0);
  assert.deepEqual({ ...v }, { ok: true, ...res }, 'replay(seed, log) = the live run');
  // a flip counts at the tick it is written: the same log shifted one tick is another run
  const later = replay(21, log.map((t, i) => (i === 0 ? t + 1 : t)));
  assert.ok(later.ok && later.hash !== res.hash);
  // a run by another table is another run — a run is replayed with ITS table
  const T2 = tuneOf({ grip: 9 }), d = play(21, T2);
  assert.notEqual(resultOf(d.R).hash, res.hash);
  assert.deepEqual({ ...replay(21, logOf(d.R), T2, createRun(), resultOf(d.R).st === ST_RUN ? d.R.car.t : 0) }, { ok: true, ...resultOf(d.R) });
  // refused logs
  assert.deepEqual(replay(1, [5, 5]), { ok: false, why: 'order' }); assert.deepEqual(replay(1, [0]), { ok: false, why: 'order' });
  assert.deepEqual(replay(1, [2.5]), { ok: false, why: 'order' }); assert.deepEqual(replay(1, 'x'), { ok: false, why: 'log' });
  assert.deepEqual(replay(1, [10, 20, 90000]), { ok: false, why: 'after' }, 'a flip after the run was over');
  assert.equal(replay(1, new Array(MAX_LOG + 1).fill(0).map((_, i) => i + 1)).why, 'long');
  // a result's numbers
  const e = replay(4, []); assert.ok(e.ok && e.st === ST_OUT && e.corners <= 1 && e.distance > 60 && e.distance < 140 && Number.isInteger(e.hash) && e.hash >= 0, 'never pressed: out at the first corner');
  // the look-ahead copy: a bot's imagined car never touches the real one
  const R = resetRun(createRun(), 2), S = copyCar(createCar(), R.car); for (let i = 0; i < 50; i++) step(S, R.course, 1);
  assert.deepEqual([R.car.t, R.car.h, R.car.x], [0, 0, 0]); assert.equal(S.t, 50);
  assert.equal(speedAt(tuneOf({ speedPct: 50 }), START_AT), Math.floor(curveAt(COL.spd, START_AT / PER_M) * 50 * FP / 60000));
});

test('THE GHOST BOTS: whole-number timing; a sharper thumb lasts longer; a bot\'s run is the same every time', () => {
  for (const [k, s] of Object.entries(SKILLS)) assert.ok(Number.isInteger(s.lag) && Number.isInteger(s.noise) && s.noise <= s.lag && s.gap >= 6, k);
  const med = sk => { const a = []; for (let s = 1; s <= 5; s++) a.push(playBot(sk, s, TUNE, 150 * TICK_HZ).ticks); return a.sort((x, y) => x - y)[2]; };
  const rookie = med('rookie'), sharp = med('sharp');
  assert.ok(sharp > rookie * 2, `the sharp bot's median run (${(sharp / 60).toFixed(0)} s) is over twice the rookie's (${(rookie / 60).toFixed(0)} s)`);
  const a = playBot('casual', 5), b = playBot('casual', 5);
  assert.deepEqual(a, b);
  // no bot flips its thumb faster than a human can
  for (const sk of ['ace', 'decent']) { const r = playBot(sk, 6, TUNE, 1800); for (let i = 1; i < r.log.length; i++) assert.ok(r.log[i] - r.log[i - 1] >= SKILLS[sk].gap, `${sk}: flips ${r.log[i - 1]} → ${r.log[i]}`); }
});
