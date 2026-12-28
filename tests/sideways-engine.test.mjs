// SIDEWAYS P1 + P2A + P2B + P3A — THE ENGINE (js/games/sideways/ tables · tuning · course · engine · bot — docs/sideways.md "THE ENGINE"): the direction
// table, the purity lint, the course's shape, THE STAGES + THE BRIDGES, THE MEANER CORNERS + THE CHEVRONS (P2B), the drift's rules,
// THE STEERING (P3A: TWO THUMBS, the only one — ONE THUMB is gone), PERFECT (P3A: judged by the step, in the replay + the hash),
// determinism, the log (V4: the input events) + THE REPLAY. The whole-run sweeps (replay = live,
// the never-impossible check): tests/sideways-seeds-*.test.mjs; the browser half (Node = Chromium = WebKit): tests/integration/sideways-cross.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SINQ, SIN_AMP, sinA, cosA } from '../js/games/sideways/tables.js';
import { source, quarter } from '../scripts/build-sideways-tables.mjs';
import { createCourse, resetCourse, ensure, stageRow, MASK } from '../js/games/sideways/course.js';
import * as ENGINE from '../js/games/sideways/engine.js';
import * as TUNING from '../js/games/sideways/tuning.js';
import { createRun, resetRun, tick, step, replay, resultOf, logOf, tuneOf, inputOf, copyCar, createCar, ST_RUN, ST_OUT, LOG_V } from '../js/games/sideways/engine.js';
import { RULE_SETS } from '../js/games/sideways/tuning.js';
import { playBot, createBot, SKILLS } from '../js/games/sideways/bot.js';
import { TUNE, STAGES, STAGES_V5, COL, FP, DS, DEG, A16, RING, AHEAD, START_AT, PER_M, TICK_HZ, CEILING_TICKS, MAX_LOG, GEAR_AT, RETURN_MIN, EASY, EASY_A, TIGHT, HAIR, BIG, SHARP, SIGN_FROM, SIGN_EVERY, IN_NONE, IN_LEFT, IN_RIGHT } from '../js/games/sideways/tuning.js';

/** the input that turns toward `side` (−1 left · +1 right) */
const toward = side => (side > 0 ? IN_RIGHT : IN_LEFT);
const spd0 = T => Math.floor(STAGES[0][COL.spd] * T.speedPct * FP / (10 * 100 * TICK_HZ));

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const PURE = ['tables.js', 'tuning.js', 'course.js', 'engine.js', 'bot.js', 'scenery.js', 'traffic.js', 'streak.js'];   // (P2C: THE SCENERY — where the world's pieces stand — is pure too · P4C: TRAFFIC · P4D: HOT STREAK)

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
  // (./districts.js: THE SCENERY's alone — which zone a stage is, for its neon; no rule file reads the scenery: sideways-neon.test.mjs)
  const imports = new Set(PURE.flatMap(f => [...read(`js/games/sideways/${f}`).matchAll(/from '([^']+)'/g)].map(m => m[1])));
  assert.deepEqual([...imports].sort(), ['../../core/rng.js', '../lightsout/rng.js', './course.js', './districts.js', './engine.js', './streak.js', './tables.js', './traffic.js', './tuning.js']);
  const dice = read('js/games/lightsout/rng.js').replace(/\/\/.*$/gm, '');
  assert.doesNotMatch(dice, /Math\.(?!imul)\w+/, 'the dice: shifts, xors and Math.imul only');
  assert.match(read('js/games/sideways/course.js'), /import \{ hashString \} from '\.\.\/\.\.\/core\/rng\.js';/, 'core/rng.js: its integer string hash only (never the float dice)');
});

test('THE TUNING TABLE: every number a whole number; THE STAGES only ever get harder; a corner is wider than the car\'s own circle', () => {
  // (P4C: TUNE.stages is the rule set's TABLE — a row of whole numbers each, checked below; a v6 row = P4B's 12 numbers + TRAFFIC's 4 —
  //  tg · tp · tf · tt, all 0 on stage 1)
  for (const [k, v] of Object.entries(TUNE)) if (k !== 'stages') assert.ok(Number.isInteger(v) && v >= 0, `TUNE.${k}`);
  assert.equal(TUNE.stages, STAGES);
  for (const r of STAGES) { assert.equal(r.length, 16); for (const [c, v] of r.entries()) assert.ok(Number.isInteger(v) && (c >= COL.tg ? v >= 0 && v <= 200 && (c !== COL.tf || v < 100) : c >= COL.t ? v >= 0 && v <= 60 : v > 0), `column ${c}: ${v}`); }
  for (let i = 1; i < STAGES.length; i++) {
    const p = STAGES[i - 1], q = STAGES[i];
    assert.ok(q[COL.spd] >= p[COL.spd] && (i >= 9 || q[COL.spd] > p[COL.spd]) && q[COL.a0] >= p[COL.a0] && q[COL.a1] >= p[COL.a1] && q[COL.s0] <= p[COL.s0] && q[COL.s1] <= p[COL.s1] && q[COL.w] <= p[COL.w] && q[COL.n] >= p[COL.n] && q[COL.b] >= p[COL.b] && q[COL.t] >= p[COL.t] && q[COL.h] >= p[COL.h], `stage ${i}: faster, sharper, shorter straights, never wider, more S-bends + hairpins`);
  }
  for (const [i, r] of STAGES.entries()) {
    assert.ok(r[COL.a0] <= r[COL.a1] && r[COL.r0] <= r[COL.r1] && r[COL.s0] <= r[COL.s1]);
    // the car's own circle while held = speed / turn rate; a corner tighter than it cannot be driven (the sim found the line)
    const circle = (r[COL.spd] / 10) / (TUNE.turn / (A16 / (2 * Math.PI)) * TICK_HZ);
    assert.ok(r[COL.r0] >= circle * 1.15, `stage ${i}: the tightest corner (${r[COL.r0]} m) is ≥ 1.15 × the car's circle (${circle.toFixed(1)} m)`);
    assert.ok(r[COL.r0] * 10 > r[COL.w] * 2, 'a corner\'s radius is far more than the road\'s half width (the sample the car is beside is never in doubt)');
    // P2B: a stage lasts 20 – 30 s (its corners + its bridge — the hard road arrives in about a minute), its bridge 3 – 4 s
    const per = (r[COL.s0] + r[COL.s1]) / 2 * (1 - r[COL.t] / 100) + (TIGHT[0] + TIGHT[1]) / 2 * r[COL.t] / 100 + (r[COL.a0] + r[COL.a1]) / 2 * Math.PI / 180 * (r[COL.r0] + r[COL.r1]) / 2, secs = (r[COL.n] * per + r[COL.b]) / (r[COL.spd] / 10), bridge = r[COL.b] / (r[COL.spd] / 10);
    assert.ok(secs >= 18 && secs <= 30, `stage ${i} lasts ≈ ${secs.toFixed(0)} s`); assert.ok(bridge >= 3 && bridge <= 4, `stage ${i}'s bridge ≈ ${bridge.toFixed(1)} s`);
  }
  // THE LATE GAME (v12): stages 1 – 9 are v11's, row for row · BIG GEAR — from stage 10 the speed steps +1.0 m/s every 3rd stage (12 · 15 · 18,
  // then the cap's +0.6 at 21) and never moves between · NO CEILING — the traffic keeps tightening past stage 21 to a floor (never 0: 0 = no cars)
  for (let i = 0; i < 9; i++) assert.deepEqual(STAGES[i], RULE_SETS.v11.stages[i], `v12: stage ${i + 1} = v11's`);
  assert.deepEqual(STAGES.slice(8).map(r => r[COL.spd]).filter((v, i, a) => i === 0 || v !== a[i - 1]), [369, 379, 389, 399, 405], 'BIG GEAR: 36.9 → 37.9 → 38.9 → 39.9 → 40.5 m/s');
  for (let i = 9; i < STAGES.length; i++) { const d = STAGES[i][COL.spd] - STAGES[i - 1][COL.spd]; assert.ok(d === 0 ? (i - 8) % 3 !== 0 || i > 20 : (i - 8) % 3 === 0 && (d === 10 || (i === 20 && d === 6)), `BIG GEAR at stage ${i + 1}: +${d / 10} m/s`); }
  assert.equal(STAGES[STAGES.length - 1][COL.spd], RULE_SETS.v11.stages[RULE_SETS.v11.stages.length - 1][COL.spd], 'the same top speed as v11 (40.5 m/s)');
  assert.ok(STAGES.length > RULE_SETS.v11.stages.length && STAGES[STAGES.length - 1][COL.tg] > 0 && STAGES[STAGES.length - 1][COL.tg] < STAGES[20][COL.tg], 'NO CEILING: past stage 21 the traffic still tightens, to a floor');
  for (let i = 9; i < STAGES.length; i++) assert.ok(STAGES[i][COL.tg] <= STAGES[i - 1][COL.tg] && STAGES[i][COL.tp] >= STAGES[i - 1][COL.tp] && STAGES[i][COL.tt] >= STAGES[i - 1][COL.tt] && STAGES[i][COL.w] >= 60, `stage ${i + 1}: tighter traffic, never narrower than 6.0 m (a pair's corridor)`);
  assert.equal(stageRow(0), STAGES[0]); assert.equal(stageRow(-3), STAGES[0]); assert.equal(stageRow(10 ** 6), STAGES[STAGES.length - 1], 'past the table: its last row, for ever');
  assert.ok(TUNE.band < 90 * DEG && RING === 4096 && (RING & (RING - 1)) === 0 && AHEAD < RING / 4 && CEILING_TICKS === 108000 && GEAR_AT >= 1 && GEAR_AT <= 4 && RETURN_MIN >= 8 * DEG);
  assert.equal(LOG_V, 15, 'v14 — BUSIER SMART TRAFFIC · v13 — GOLD GEMS + SMART TRAFFIC · THE LATE GAME · 7B — THE COP CHASE · 7A — JUMPS · FIX A — THE CURVE KEEPS CLIMBING · P6B — THE SEE LINE · P6 — FAIR TRAFFIC + THE MEANER CURVE II · P4C: the log\'s version moved — TRAFFIC + THE MEANER CURVE (P4B\'s V5: THE STRAIGHTEN removed · P3A\'s V4: TWO THUMBS only + PERFECTS)');
  assert.equal(TUNE.assist, 0, 'P4B: THE STRAIGHTEN is off — released, the car keeps its heading'); assert.equal(TUNE.v, 15); assert.equal(TUNE.gem, 1, 'v13 = GOLD GEMS'); assert.equal(TUNE.smart, 2, 'v14 = SMART TRAFFIC, busier (SMART14)'); assert.equal(RULE_SETS.v13.smart, 1); assert.equal(RULE_SETS.v12.gem, 0); assert.equal(RULE_SETS.v12.smart, 0); assert.equal(RULE_SETS.v12.v, 12); assert.equal(RULE_SETS.v12.late, 1); assert.equal(RULE_SETS.v11.gem, 0); assert.equal(RULE_SETS.v11.smart, 0); assert.equal(TUNE.jump, 1, '7A: v10 = JUMPS'); assert.equal(TUNE.chase, 1, '7B: v11 = THE COP CHASE'); assert.equal(TUNE.late, 1, 'v12 = THE LATE CHASE + THE SHAKE'); assert.equal(RULE_SETS.v11.late, 0); assert.equal(RULE_SETS.v11.chase, 1); assert.equal(RULE_SETS.v11.v, 11); assert.notEqual(RULE_SETS.v11.stages, TUNE.stages, 'v12 = a new table'); for (let i = 0; i < TUNE.stages.length; i++) for (let c = 0; c < 16; c++) assert.equal(TUNE.stages[i][c], c === 12 && i >= 9 ? Math.floor(RULE_SETS.v12.stages[i][c] * 90 / 100) : RULE_SETS.v12.stages[i][c], `v13's row ${i + 1}: v12's — from stage 10 its traffic gap × 90 %`); assert.equal(RULE_SETS.v10.chase, 0); assert.equal(RULE_SETS.v10.jump, 1); assert.equal(RULE_SETS.v10.v, 10); assert.equal(RULE_SETS.v9.jump, 0); assert.equal(RULE_SETS.v9.v, 9); assert.equal(RULE_SETS.v9.stages, RULE_SETS.v10.stages, '7A: v10 = v9\'s table + JUMPS'); assert.equal(RULE_SETS.v10.stages, RULE_SETS.v11.stages, '7B: v11 = v10\'s table + THE COP CHASE'); assert.equal(RULE_SETS.v8.jump, 0); assert.equal(TUNE.line, 1, 'P6B: v8 = THE SEE LINE (v9 keeps it)');
  assert.deepEqual([RULE_SETS.v4.assist, RULE_SETS.v4.assistMax, RULE_SETS.v4.v], [20, 55, 4], 'V4 = P4A\'s table, kept to judge an old run by its own rules');
  assert.equal(RULE_SETS.v15, TUNE); assert.equal(RULE_SETS.v14.touch, 0); assert.equal(RULE_SETS.v8.v, 8); assert.equal(RULE_SETS.v8.line, 1); assert.notEqual(RULE_SETS.v8.stages, RULE_SETS.v9.stages, 'FIX A: v9 = a new table'); assert.equal(RULE_SETS.v7.v, 7); assert.equal(RULE_SETS.v7.line, 0, 'P6B: v7 = P6, no SEE LINE'); assert.equal(RULE_SETS.v7.stages, RULE_SETS.v8.stages, 'P6B: v7 + v8 = one road'); assert.equal(RULE_SETS.v6.v, 6); assert.equal(RULE_SETS.v6.line, 0); assert.equal(RULE_SETS.v6.fair, 0, 'P6: v6 = P4C table, the old traffic'); assert.equal(RULE_SETS.v5.v, 5); assert.equal(RULE_SETS.v5.traffic, 0, 'P4C: v5 = P4B table, no traffic');
  assert.ok(TUNE.pfOut > 0 && TUNE.pfOut < 60 && TUNE.pfWait >= 6 && TUNE.pfWait <= 30 && TUNE.pfHead >= 3 * DEG && TUNE.pfHead <= 10 * DEG && TUNE.pfSlide >= 4 * DEG && TUNE.pfSlide <= 12 * DEG && TUNE.pfLat >= 20 && TUNE.pfLat <= 50, 'PERFECT\'s numbers: a line inside a quarter of the half width, an exit within a few degrees + the middle third');
  assert.ok(PER_M === 2);
  // P2B's numbers: the hard road in about a minute (three stages), a narrower deck up the table, the meaner corners' own constants
  const secsOf = r => (r[COL.n] * ((r[COL.s0] + r[COL.s1]) / 2 * (1 - r[COL.t] / 100) + (TIGHT[0] + TIGHT[1]) / 2 * r[COL.t] / 100 + (r[COL.a0] + r[COL.a1]) / 2 * Math.PI / 180 * (r[COL.r0] + r[COL.r1]) / 2) + r[COL.b]) / (r[COL.spd] / 10);
  const first3 = secsOf(STAGES[0]) + secsOf(STAGES[1]) + secsOf(STAGES[2]);
  assert.ok(first3 > 50 && first3 < 72, `stages 1 – 3 last ≈ ${first3.toFixed(0)} s: the hard road arrives in about a minute`);
  assert.ok(STAGES[0][COL.spd] >= 230 && TUNE.open <= 62, 'A FAST START: 24 m / s from the line, 2.5 s of opening straight');
  assert.ok(STAGES[0][COL.t] <= 15 && STAGES[0][COL.h] === 0 && STAGES[3][COL.t] >= 25 && STAGES[3][COL.h] >= 10, 'stage 1 has no hairpin + few tight links (P6 — v7: S-bends sooner, never in the gentle first corners); by stage 4 a quarter of the links are tight, a tenth of the corners hairpins');
  assert.ok(STAGES[STAGES.length - 1][COL.w] <= 63 && STAGES[0][COL.w] - STAGES[STAGES.length - 1][COL.w] >= 8, 'a NARROWER deck in the later stages (P4C: a little less narrow than P4B’s 5.8 m — the three lanes carry TRAFFIC)');
  for (const r of STAGES_V5) assert.equal(r.length, 12, 'v5 = P4B’s rows, kept to judge an old run');
  assert.ok(EASY === 2 && EASY_A[0] < EASY_A[1] && EASY_A[1] <= STAGES[0][COL.a0] && TIGHT[0] >= 1 && TIGHT[1] <= 6 && HAIR[0] >= 75 && HAIR[1] <= 2 * TUNE.band / DEG && BIG < HAIR[0] && SHARP < BIG && SIGN_FROM >= 2 && SIGN_EVERY >= 12);
  const T = tuneOf({ turn: 300, grip: 9, bogus: 5, speedPct: 1.5, assist: -1, steer: 0 });
  assert.deepEqual([T.turn, T.grip, T.speedPct, T.assist, T.bogus, T.steer], [300, 9, 100, TUNE.assist, undefined, undefined], 'tuneOf: whole numbers of the table only — and the table has no steering in it any more');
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
    assert.ok(corners > 150 && alt / pairs > 0.62, `seed ${seed}: ${corners} corners in 15 km, ${Math.round(100 * alt / pairs)} % turn the other way`);
    assert.ok(maxStep <= Math.floor(10430 * DS / (STAGES[0][COL.r0] * FP)), 'never tighter than the tightest radius');
  }
  // the same seed = the same road, whoever asks and however far ahead; a string seed is a seed too
  const A = resetCourse(createCourse(), 77), B = resetCourse(createCourse(), 77);
  ensure(A, 3000); for (let k = 700; k <= 3000; k += 100) ensure(B, k);
  for (let k = 3000 - 2000; k <= 3000; k++) for (const f of ['px', 'py', 'ph', 'pc', 'ps', 'pk', 'pw', 'pv', 'pg', 'pb', 'pt']) assert.equal(A[f][k & MASK], B[f][k & MASK]);
  const X = resetCourse(createCourse(), 78); ensure(X, 3000);
  assert.notEqual(X.px[3000 & MASK], A.px[3000 & MASK], 'another seed = another road');
  const S1 = resetCourse(createCourse(), 'harbor'), S2 = resetCourse(createCourse(), 'harbor'); ensure(S1, 2000); ensure(S2, 2000);
  assert.equal(S1.px[2000 & MASK], S2.px[2000 & MASK]);
  // the corners' real shape: a corner's heading change = its steps; its angle + radius are its stage's
  resetCourse(C, 5); ensure(C, 2000);
  let k = START_AT; while (C.pc[k & MASK] === 0) k++;
  const st = Math.abs(C.pc[k & MASK]); let n = 0; while (C.pc[(k + n) & MASK] !== 0) n++;
  const radius = DS / (st / 10430) / FP, angle = n * st / DEG;
  assert.ok(radius >= STAGES[0][COL.r0] - 0.5 && radius <= STAGES[0][COL.r1] + 1 && angle >= EASY_A[0] - 1 && angle <= EASY_A[1] + 1, `the first corner is GENTLE (A FAST START): ${angle.toFixed(0)}° at ${radius.toFixed(1)} m`);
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
        assert.ok(secs > 9 && secs < 34, `seed ${seed} stage ${stage}: ${secs.toFixed(0)} s of corners`);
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
    assert.ok(bridges >= 15, `seed ${seed}: ${bridges} bridges in 13 km`);   // (7A: a jump stage's one straight is longer — v9's road made 16)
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

test('THE MEANER CORNERS (P2B) = f(seed): hairpins, S-bends + back-to-back corners arrive with the stages; A FAST START; THE CHEVRONS stand where the course says', () => {
  const C = createCourse();
  // every corner of 40 seeds x 27 km, read off the samples: its stage, side, angle, radius, the straight in front of it, its signs (FIX A: v9's 21 rows — the road reaches the last by ~18 km · v12's 26 rows by ~25 km)
  const perStage = STAGES.map(() => ({ corners: 0, hair: 0, tight: 0, sbend: 0, back: 0, signs: 0, sharp: 0 }));
  let easyOk = true, total = 0;
  for (let seed = 1; seed <= 40; seed++) {
    resetCourse(C, seed);
    let k = START_AT, n = 0, lastEnd = -1, lastSide = 0, lastBridge = false;
    while (k < 54000) {
      ensure(C, k + 400);
      if (C.pc[k & MASK] === 0) { if (C.pb[k & MASK]) lastBridge = true; k++; continue; }
      let e = k, signs = 0, sum = 0, big = 0;
      while (C.pc[e & MASK] !== 0) { const m = e & MASK, st = Math.abs(C.pc[m]); sum += st; if (st > big) big = st; if (C.pt[m] !== 0) { signs++; assert.equal((e - k - SIGN_FROM) % SIGN_EVERY, 0, `seed ${seed}: a sign every ${SIGN_EVERY} samples from the corner's ${SIGN_FROM}th`); assert.equal(Math.sign(C.pt[m]), Math.sign(C.pc[m]), 'a chevron points the way its corner bends'); } e++; }
      const m0 = k & MASK, side = C.pc[m0] > 0 ? 1 : -1, stage = Math.min(STAGES.length - 1, C.pg[m0]), row = STAGES[stage], P = perStage[stage];
      const angle = sum / DEG, radius = DS / (big / 10430) / FP, straight = lastEnd < 0 ? 999 : (k - lastEnd) / PER_M, hair = Math.abs(C.pt[(k + SIGN_FROM) & MASK]) === 2;
      total++; P.corners++; n++;
      // A FAST START: the run's first EASY corners are gentle
      if (n <= EASY && (angle < EASY_A[0] - 1 || angle > EASY_A[1] + 1)) easyOk = false;
      // the chevrons: on every hairpin and every corner of SHARP degrees or more (when it is long enough to reach its first sign) — on no other
      // (a corner is drawn in whole samples: its drawn angle is up to one sample's step — about a degree — under its planned one)
      const reach = e - k > SIGN_FROM;
      if (hair) { P.hair++; assert.ok(angle >= HAIR[0] - 1.5 && angle <= HAIR[1] + 1, `seed ${seed}: a hairpin turns ${angle.toFixed(0)}°`); assert.ok(Math.abs(radius - row[COL.r0]) < 0.6, `… at its stage's TIGHTEST radius (${radius.toFixed(1)} m, the row: ${row[COL.r0]})`); assert.ok(signs >= 3, `… with ${signs} signs`); }
      else if (angle >= SHARP + 0.5 && reach) { P.sharp++; assert.ok(signs >= 1 && Math.abs(C.pt[(k + SIGN_FROM) & MASK]) === 1, `seed ${seed} sample ${k}: a ${angle.toFixed(0)}° corner carries its chevrons`); }
      else if (angle < SHARP - 1.5) assert.equal(signs, 0, `seed ${seed} sample ${k}: a ${angle.toFixed(0)}° corner carries no sign`);
      P.signs += signs;
      // a TIGHT LINK: a few metres of straight — an S-BEND (the other way) or BACK-TO-BACK (the same way); never into a BIG corner or a
      // hairpin, never over a bridge, never in stage 1
      if (!lastBridge && straight <= TIGHT[1] + 0.01) {
        P.tight++; if (side !== lastSide) P.sbend++; else P.back++;
        assert.ok(straight >= TIGHT[0] - 0.01 && !hair && angle < BIG + 1 && row[COL.t] > 0, `seed ${seed} sample ${k}: a tight link (${straight} m) into a ${angle.toFixed(0)}° corner in stage ${stage + 1}`);
      }
      // every corner is wider than the car's own circle (the hard floor — P1's line)
      assert.ok(radius >= row[COL.r0] - 0.6, `seed ${seed}: radius ${radius.toFixed(1)} m in stage ${stage + 1}`);
      lastEnd = e; lastSide = side; lastBridge = false; k = e;
    }
  }
  assert.ok(easyOk && total > 4000, `${total} corners read; every run opens on ${EASY} gentle corners`);
  const share = (P, f) => P[f] / P.corners;
  assert.equal(perStage[0].hair, 0, 'stage 1: no hairpin (P6 — v7: a few tight links in stage 1, never in the gentle first corners)');
  for (let i = 1; i < STAGES.length; i++) assert.ok(perStage[i].hair > 0 && perStage[i].sbend > 0, `stage ${i + 1}: hairpins (${perStage[i].hair}) + S-bends (${perStage[i].sbend}) in its ${perStage[i].corners} corners`);
  const said = perStage.map((P, i) => `${i + 1}: ${P.corners} corners · ${P.hair} hairpins · ${P.sbend} S-bends · ${P.back} back-to-back · ${P.signs} signs`).join(' | ');
  // (a tight link never leads into a BIG corner, and the late stages' corners are mostly big: the S-bends' share levels off; the
  //  hairpins' keeps climbing — the late road's meanness is both together)
  const mean = P => (P.hair + P.tight) / P.corners;
  assert.ok(mean(perStage[1]) > 0.08 && mean(perStage[3]) > mean(perStage[1]) && mean(perStage[8]) > mean(perStage[3]) && mean(perStage[8]) > 0.2, `hairpins + tight links take a bigger share as the stages climb — ${said}`);
  // (FIX A — v9: the share over a SPAN of stages — 40 seeds give one stage's share ± 1.5 points)
  const span = (a, b, f) => { let n = 0, c = 0; for (let i = a; i <= b && i < perStage.length; i++) { n += perStage[i][f]; c += perStage[i].corners; } return c ? n / c : 0; };
  assert.ok(share(perStage[3], 'hair') > share(perStage[1], 'hair') && span(7, 8, 'hair') >= share(perStage[3], 'hair') && span(7, 8, 'hair') > 0.06 && span(9, 20, 'hair') > span(7, 8, 'hair'), `more hairpins as the stages climb — ${said}`);
  assert.ok(perStage.slice(1).every(P => P.back > 0) && perStage.slice(1).reduce((a, P) => a + P.back, 0) > 60, `back-to-back corners happen too (a tight link the same way) — ${said}`);
  assert.ok(share(perStage[8], 'signs') > 2 && perStage[0].signs === 0, 'the late road is signed; stage 1 (no corner of 66° or more) carries none');
  // a run started further up (the lab's ?from=) has no gentle opening
  resetCourse(C, 3, tuneOf({ from: 8 })); ensure(C, 2000);
  let k = START_AT; while (C.pc[k & MASK] === 0) k++; let sum = 0; while (C.pc[k & MASK] !== 0) { sum += Math.abs(C.pc[k & MASK]); k++; }
  assert.ok(sum / DEG >= STAGES[8][COL.a0] - 1 || Math.abs(C.ph[k & MASK]) >= TUNE.band - DEG, 'from stage 9: its first corner is a stage-9 corner');
});

test('THE DRIFT: held turns the nose toward the next corner; the car slides; released, the slide settles and the car straightens', () => {
  const NOA = tuneOf({ assist: 0 });
  const R = resetRun(createRun(), 11, NOA), K = R.car, C = R.course;
  assert.deepEqual([K.t, K.st, K.h, K.v, K.idx, K.lat, K.corners], [0, ST_RUN, 0, 0, START_AT, 0, 0]);
  assert.equal(K.spd, spd0(TUNE), 'the opening speed: stage 0\'s (P4C — A FASTER START: 25.2 m / s)'); assert.ok(K.spd >= 429 && K.spd <= 431);
  for (let i = 0; i < 30; i++) tick(R, 0);
  assert.deepEqual([K.h, K.v, K.x, K.lat], [0, 0, 0, 0], 'not held: straight up the road');
  const rose = K.y - C.py[START_AT & MASK]; assert.ok(rose >= 30 * K.spd && rose <= 30 * (K.spd + 2), 'at the stage\'s speed');
  const side = C.ps[K.idx & MASK], H = toward(side);
  tick(R, H);
  assert.equal(K.h, side * TUNE.turn, 'the press counts THAT tick: the nose has turned'); assert.equal(K.side, side);
  assert.ok(Math.abs(K.v) > 0 && Math.abs(K.v) < Math.abs(K.h), 'the direction it moves lags the nose: the slide');
  for (let i = 0; i < 20; i++) tick(R, H);
  assert.equal(K.h, side * TUNE.turn * 21);
  const slip = Math.abs(K.h - K.v);
  assert.ok(slip > 8 * DEG && slip < 26 * DEG, `the slide after 21 ticks held: ${(slip / DEG).toFixed(1)}°`);
  // the steady slide = the turn rate over the grip's share
  for (let i = 0; i < 200 && K.st === ST_RUN; i++) step(K, C, H);
  const K2 = resetRun(createRun(), 11, NOA);
  for (let i = 0; i < 31; i++) tick(K2, i === 30 ? H : 0);
  // released: the turning stops at once; the slide closes and ends EXACTLY (settle)
  const R3 = resetRun(createRun(), 11, NOA), K3 = R3.car;
  for (let i = 0; i < 15; i++) tick(R3, H);
  const h = K3.h; let n = 0;
  while (K3.v !== K3.h && n < 400) { tick(R3, 0); n++; assert.equal(K3.h, h, 'released (assist off): the heading holds'); }
  assert.ok(K3.v === h && n > 20 && n < 120, `the slide settles exactly, in ${n} ticks`);
  // THE STRAIGHTEN (P4B: only in the V4 table now — the default holds the heading): released, the nose eases back onto the road, capped
  const R4 = resetRun(createRun(), 11, RULE_SETS.v4), K4 = R4.car;
  for (let i = 0; i < 6; i++) tick(R4, H);
  let last = Math.abs(K4.h);
  for (let i = 0; i < 200 && K4.h !== 0; i++) { tick(R4, 0); const now = Math.abs(K4.h); assert.ok(now < last && last - now <= RULE_SETS.v4.assistMax, 'toward the road, never faster than assistMax'); last = now; }
  assert.equal(K4.h, 0, 'lined up exactly');
  assert.ok(RULE_SETS.v4.assistMax * TICK_HZ < 20 * DEG, 'the straighten is under 20° a second — a corner needs 60°+');
  // P4B — THE DEFAULT (no straighten): released after a turn, the heading HOLDS for good (nothing lines the car up)
  const R5 = resetRun(createRun(), 11), K5 = R5.car;
  for (let i = 0; i < 6; i++) tick(R5, H);
  const h5 = K5.h; for (let i = 0; i < 60 && K5.st === ST_RUN; i++) { tick(R5, 0); assert.equal(K5.h, h5, 'P4B: released = the car keeps its heading'); }
});

test('THE STEERING IS TWO THUMBS (P3A — the owner\'s decision): ONE THUMB / ROAD-AHEAD is GONE from the engine, the table, the bots and the sim', () => {
  assert.equal(ENGINE.pressSide, undefined, 'no rule that picks a side for the thumb');
  for (const k of ['STEERS', 'STEER_ONE', 'STEER_TWO', 'IN_HOLD']) assert.equal(TUNING[k], undefined, `tuning.js: no ${k}`);
  for (const k of ['steer', 'look', 'dead']) assert.equal(TUNE[k], undefined, `TUNE.${k} is gone`);
  for (const f of ['engine.js', 'bot.js', 'course.js', 'tuning.js']) {
    const src = read(`js/games/sideways/${f}`).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
    assert.doesNotMatch(src, /pressSide|STEER_|\.steer\b|\.look\b|\.dead\b|IN_HOLD/, `${f}: nothing of ONE THUMB is left in the code`);
  }
  const sim = read('scripts/sideways-sim.mjs');
  assert.doesNotMatch(sim, /--steer|STEERS|ONE THUMB \(/); assert.match(sim, /TWO THUMBS/);
  // the input is a SIDE or nothing: 1 ("held, no side" — ONE THUMB's) is no input
  assert.deepEqual([inputOf(0), inputOf(1), inputOf(IN_LEFT), inputOf(IN_RIGHT), inputOf(7)], [IN_NONE, IN_NONE, IN_LEFT, IN_RIGHT, IN_NONE]);
  assert.deepEqual([IN_NONE, IN_LEFT, IN_RIGHT], [0, 2, 3], 'the log\'s numbers stay: tick * 4 + the input');
  // the run's hash starts from the log's version alone (a steering mode is no part of it)
  assert.match(read('js/games/sideways/engine.js'), /K\.hash = mix\(0x811c9dc5, C\.T\.v > 0 \? C\.T\.v : LOG_V\);/, 'P4B: the RULE SET\'s version starts the hash');
});

test('PERFECT (P3A): a corner taken on a TIGHT LINE and EXITED STRAIGHT + CENTRED — judged by the step from the car\'s own numbers, never the taps', () => {
  // a corner with real straight behind it: the car is put on its last sample, as a run would have it there
  const R = resetRun(createRun(), 11), C = R.course;
  ensure(C, 3000);
  let e = START_AT;
  for (;;) { while (C.pc[e & MASK] === 0) e++; while (C.pc[e & MASK] !== 0) e++; let free = 0; while (C.pc[(e + free) & MASK] === 0 && free < 60) free++; if (free >= 60 && C.pb[e & MASK] === 0) break; }
  const last = e - 1, pw = C.pw[last & MASK], side = C.pc[last & MASK] > 0 ? 1 : -1;
  /** the car on the corner's last sample: `out` = how far it has been to the corner's OUTSIDE (FP), `lat` = where it is across the
   *  road now (FP, + right), `off` = its direction off the road's (A16), `slide` = its nose off that again → after `ticks` of `inp(t)` */
  const drive = ({ out = 0, lat = 0, off = 0, slide = 0, T = TUNE, inp = () => IN_NONE, ticks = TUNE.pfWait + 6 }) => {
    const Q = resetRun(createRun(), 11, T), K = Q.car, D = Q.course, m = last & MASK;
    ensure(D, 3000);
    // (the piece's own right = (cos h, −sin h): `lat` to the side of the sample)
    K.idx = last; K.x = D.px[m] + Math.round(lat * cosA(D.ph[m]) / 16384); K.y = D.py[m] - Math.round(lat * sinA(D.ph[m]) / 16384);
    K.h = D.ph[(last + 1) & MASK] + off + slide; K.v = D.ph[(last + 1) & MASK] + off; K.corners = D.pk[m]; K.spd = D.pv[m]; K.lat = lat; K.pfo = out;
    for (let t = 0; t < ticks && K.st === ST_RUN; t++) step(K, D, inp(t));
    return { pf: K.pf, pfTick: K.pfTick, corners: K.corners - D.pk[m], t: K.t, K };
  };
  const clean = drive({});
  assert.deepEqual([clean.pf, clean.corners], [1, 1], 'on the line, out straight down the middle: PERFECT');
  assert.ok(clean.pfTick > 0 && clean.pfTick <= TUNE.pfWait + 4, `judged ${TUNE.pfWait} ticks after the corner's last sample fell behind (tick ${clean.pfTick})`);
  // THE LINE: never further than pfOut % of the half width to the corner's OUTSIDE
  const lim = Math.floor(pw * TUNE.pfOut / 100);
  assert.equal(drive({ out: lim }).pf, 1, 'at the line\'s limit: still tight'); assert.equal(drive({ out: lim + 16 }).pf, 0, 'it ran wide in the corner: no perfect, however clean the exit');
  assert.equal(drive({ out: -Math.floor(pw * 0.6) }).pf, 1, 'the INSIDE is the tight line: hugging the apex is fine');
  // THE EXIT — straight: moving along the road, the slide over
  assert.equal(drive({ off: TUNE.pfHead + 4 * DEG }).pf, 0, 'still crossing the road at the exit');
  const FROZEN = tuneOf({ assist: 0, grip: 0, settle: 0 });        // (the slide as it is, to the tick the exit is judged)
  assert.equal(drive({ slide: 14 * DEG, T: FROZEN }).pf, 0, 'still sideways when the exit is judged: no perfect');
  assert.equal(drive({ slide: 5 * DEG, T: FROZEN }).pf, 1, '… a slide inside pfSlide is over');
  // … and centred
  assert.equal(drive({ lat: Math.floor(pw * (TUNE.pfLat + 6) / 100) * side }).pf, 0, 'out wide of the middle'); assert.equal(drive({ lat: Math.floor(pw * (TUNE.pfLat - 6) / 100) * side }).pf, 1, '… inside it (on the INSIDE of the corner: the tight side)');
  // THE RESULT IS JUDGED, NEVER THE TAPS: correction taps after the corner that leave the car straight + centred keep the perfect
  const taps = drive({ inp: t => (t === 1 ? IN_LEFT : t === 2 ? IN_RIGHT : t === 6 ? IN_RIGHT : t === 7 ? IN_LEFT : IN_NONE) });
  assert.equal(taps.pf, 1, 'four taps on the way out, the same clean result: PERFECT');
  assert.equal(drive({ inp: t => (t > 2 ? IN_LEFT : IN_NONE) }).pf, 0, 'a hold that is still turning the car off the road\'s line when the exit is judged: the result is not straight');
  // a car that is OUT before the exit is judged never gets it
  assert.equal(drive({ lat: (pw + TUNE.grace - 30) * side, off: side * 8 * DEG, out: 0 }).pf, 0);
  // an S-bend: the exit is judged the moment the NEXT corner begins (never later)
  let sb = -1;
  for (let sd = 1; sd <= 40 && sb < 0; sd++) {
    const Q = resetRun(createRun(), sd, tuneOf({ from: 6 })); ensure(Q.course, 3000);
    for (let k = START_AT + 200; k < 2800; k++) if (Q.course.pc[k & MASK] !== 0 && Q.course.pc[(k + 1) & MASK] === 0) { let g = 1; while (Q.course.pc[(k + g) & MASK] === 0 && g < 30) g++; if (g <= 9 && g >= 4) { sb = sd * 100000 + k; break; } }
  }
  assert.ok(sb > 0, 'a tight link found');
  {
    const sd = Math.floor(sb / 100000), k = sb % 100000, T = tuneOf({ from: 6 }), Q = resetRun(createRun(), sd, T), K = Q.car, D = Q.course, m = k & MASK;
    ensure(D, 3000);
    K.idx = k; K.x = D.px[m]; K.y = D.py[m]; K.h = D.ph[(k + 1) & MASK]; K.v = K.h; K.corners = D.pk[m]; K.spd = D.pv[m]; K.pfo = 0;
    let n = 0; while (K.pfTick < 0 && n < 40) { step(K, D, IN_NONE); n++; }
    assert.ok(K.pf === 1 && n < TUNE.pfWait, `a tight link: judged at the next corner's first sample, ${n} ticks on (the wait is ${TUNE.pfWait})`);
  }
  // whole runs: a car nobody steers never scores one; a thumb held for ever neither; the ace takes most of its corners perfectly
  for (let sd = 1; sd <= 40; sd++) assert.equal(replay(sd, []).perfects, 0, `seed ${sd}: never pressed`);
  assert.equal(replay(5, [4 * 20 + IN_RIGHT]).perfects, 0);
  let pf = 0, cor = 0;
  for (let sd = 1; sd <= 6; sd++) { const r = playBot('ace', sd, TUNE, 45 * TICK_HZ); pf += r.perfects; cor += r.corners; }
  assert.ok(pf * 2 > cor && pf < cor, `THE ACE: ${pf} of ${cor} corners PERFECT — most, never all`);
});

test('PERFECT is part of THE REPLAY + THE HASH: the same log gives the same perfects; its numbers are the table\'s (a run is replayed with ITS table)', () => {
  const r = playBot('decent', 16, TUNE, 70 * TICK_HZ), stop = r.st === ST_RUN ? r.ticks : 0;
  assert.ok(r.perfects >= 2 && r.perfects < r.corners, `a decent run: ${r.perfects} of ${r.corners} corners`);
  const v = replay(16, r.log, TUNE, createRun(), stop);
  assert.deepEqual([v.ok, v.perfects, v.corners, v.hash], [true, r.perfects, r.corners, r.hash], 'replay = live, perfects and all');
  // the same driving judged by looser / stricter numbers: the same road, the same corners — other perfects, another hash
  const loose = tuneOf({ pfOut: 1000, pfHead: 30000, pfSlide: 30000, pfLat: 1000 }), strict = tuneOf({ pfLat: 4, pfHead: 1 * DEG });
  const a = replay(16, r.log, loose, createRun(), stop), b = replay(16, r.log, strict, createRun(), stop);
  assert.deepEqual([a.corners, b.corners, a.outTick, b.outTick], [r.corners, r.corners, r.outTick, r.outTick], 'the judge never touches the drive');
  assert.ok(a.perfects >= r.road - 1, `every corner whose exit was judged counts when nothing is asked (${a.perfects} of ${r.road} — v13: the ROAD's corners; the score adds the gems)`);
  assert.ok(b.perfects < r.perfects && r.perfects < a.perfects, `strict ${b.perfects} < the table's ${r.perfects} < loose ${a.perfects}`);
  assert.ok(a.hash !== r.hash && b.hash !== r.hash, 'the perfects are folded into the result\'s hash');
  for (const [k, w] of [['pfOut', 3], ['pfHead', 40], ['pfSlide', 40], ['pfLat', 3]]) assert.ok(replay(16, r.log, tuneOf({ [k]: w }), createRun(), stop).perfects < r.perfects, `${k} alone decides too`);
  // the car's own numbers ride every copy (a bot's look-ahead never loses or invents one)
  const R = resetRun(createRun(), 14), S = createCar(); R.car.pf = 3; R.car.pfTick = 99; R.car.pfo = 123; R.car.pfq = 1; R.car.pfw = 7;
  copyCar(S, R.car); assert.deepEqual([S.pf, S.pfTick, S.pfo, S.pfq, S.pfw], [3, 99, 123, 1, 7]);
  assert.match(read('js/games/sideways/engine.js'), /h0 = mix\(mix\(mix\(mix\(K\.hash, K\.corners\), K\.stage\), K\.outTick\), K\.pf\), h = R\.T\.v >= 13 \? mix\(h0, K\.gm\) : h0;/, 'v13: the gems folded in; v12 and older hash as they did');
  assert.match(read('js/games/sideways/engine.js'), /hash: \(R\.T\.v >= 6 \? mix\(h, K\.why\) : h\) >>> 0/, 'P4C: v6 folds the cause (HIT A CAR) into the hash; v5 + v4 hash as they did');
});

test('THE STEERING · TWO THUMBS: the half of the screen the thumb is on; THE LOG CARRIES THE SIDE; a hold with no side is no hold', () => {
  const R = resetRun(createRun(), 11), K = R.car;
  for (let i = 0; i < 10; i++) tick(R, IN_NONE);
  tick(R, IN_LEFT); assert.equal(K.h, -TUNE.turn, 'the left half turns left'); assert.equal(K.side, -1);
  tick(R, IN_LEFT); tick(R, IN_NONE);
  const h = K.h; tick(R, IN_RIGHT); assert.ok(K.h - h >= TUNE.turn, 'the right half turns right'); assert.equal(K.side, 1);   // (≥: the straighten's last step rides the same tick — no: held, only the turn)
  // the thumb slides to the other half without lifting: the turn follows it (an event of its own)
  const h2 = K.h; tick(R, IN_LEFT); assert.equal(K.h - h2, -TUNE.turn);
  tick(R, 1);                                                               // (no side: let go)
  assert.equal(K.held, 0);
  assert.deepEqual(logOf(R), [11 * 4 + IN_LEFT, 13 * 4 + IN_NONE, 14 * 4 + IN_RIGHT, 15 * 4 + IN_LEFT, 16 * 4 + IN_NONE], 'the log: tick * 4 + the input from that tick on');
  // the log replays to the run — and a bare hold (1) is refused
  for (let i = 0; i < 400 && K.st === ST_RUN; i++) tick(R, i % 50 < 12 ? (i % 100 < 50 ? IN_RIGHT : IN_LEFT) : IN_NONE);
  while (K.st === ST_RUN) tick(R, IN_NONE);
  const log = logOf(R), res = resultOf(R);
  assert.deepEqual({ ...replay(11, log, TUNE) }, { ok: true, ...res }); assert.deepEqual({ ...replay(11, log) }, { ok: true, ...res }, '… and with no table named');
  assert.deepEqual(replay(11, [10 * 4 + 1]), { ok: false, why: 'input' }, 'a hold with no side in a log');
  assert.notEqual(replay(11, log.map(e => (e % 4 === IN_LEFT ? e + 1 : e % 4 === IN_RIGHT ? e - 1 : e))).hash, res.hash, 'the other sides = another run');
});

test('OUT = the centre past the painted edge + THE GRACE; held for ever spins off; never held misses the first corner; THE CEILING', () => {
  for (const held of [0, IN_RIGHT]) {
    const R = resetRun(createRun(), 9), K = R.car, C = R.course;
    let before = 0;
    while (K.st === ST_RUN) { before = Math.abs(K.lat); tick(R, held); }
    const edge = C.pw[K.idx & MASK] + TUNE.grace;
    assert.equal(K.st, ST_OUT); assert.ok(Math.abs(K.lat) > edge && before <= edge + 1, `the tick the centre passed ${edge} (it was ${before}, then ${Math.abs(K.lat)})`);
    assert.equal(K.outTick, K.t); assert.equal(K.outSide, K.lat > 0 ? 1 : -1);
    assert.ok(held ? K.t < 200 : K.t > 150 && K.t < 500, `${held ? 'held' : 'never held'}: out at tick ${K.t}`);
    const t = K.t, x = K.x; tick(R, IN_LEFT); assert.deepEqual([K.t, K.x], [t, x], 'an ended run does not move');
    const r = resultOf(R); assert.deepEqual([r.outTick, r.st], [t, ST_OUT]);
    // (a corner counts the moment its last sample is behind a car that is still on the road: a car that never turned can slide past a gentle first corner's end before it is off)
    assert.ok(r.corners <= EASY + 1);
  }
  // THE CEILING: a car put at the last tick ends there (nobody drives 30:00 — the test moves the clock, never the rules)
  const R = resetRun(createRun(), 9), K = R.car; K.t = CEILING_TICKS - 1; tick(R, 0);
  assert.deepEqual([K.st, K.outTick], [2, CEILING_TICKS]);
});

test('DETERMINISM + THE LOG: the same seed + the same thumb = the same run; the log is the input events; THE REPLAY is the same step', () => {
  const play = (seed, T = TUNE) => { const R = resetRun(createRun(), seed, T), bot = createBot('first', seed); const hs = []; while (R.car.st === ST_RUN && R.car.t < 3000) { tick(R, bot.held(R)); if (R.car.t % 100 === 0) hs.push(R.car.hash); } return { R, hs }; };
  const a = play(21), b = play(21), c = play(22);
  assert.deepEqual(a.hs, b.hs); assert.deepEqual(resultOf(a.R), resultOf(b.R)); assert.deepEqual(logOf(a.R), logOf(b.R));
  assert.notEqual(resultOf(a.R).hash, resultOf(c.R).hash);
  const log = logOf(a.R), res = resultOf(a.R);
  assert.ok(log.length >= 4 && log.every((e, i) => Number.isInteger(e) && e >= 4 && [IN_NONE, IN_LEFT, IN_RIGHT].includes(e % 4) && (i === 0 || (Math.floor(e / 4) > Math.floor(log[i - 1] / 4) && e % 4 !== log[i - 1] % 4))), `the log: ${log.length} rising events, each a change`);
  assert.ok(log.some(e => e % 4 === IN_LEFT) && log.some(e => e % 4 === IN_RIGHT) && !log.some(e => e % 4 === 1), 'left, right, never a bare hold');
  const v = replay(21, log, TUNE, createRun(), res.st === ST_RUN ? a.R.car.t : 0);
  assert.deepEqual({ ...v }, { ok: true, ...res }, 'replay(seed, log) = the live run');
  assert.deepEqual(Object.keys(res), ['corners', 'cornerTick', 'perfects', 'distance', 'stage', 'outTick', 'hash', 'st', 'why', 'streak', 'jumps', 'chases', 'escapes', 'wrecks', 'gems', 'road'], 'v13: the gems grabbed + the road\'s own corners (corners = road + gems) · a result\'s numbers (P3A: its perfects · P4B: the tick of its last corner — THE MATCH\'s tie-break · P4C: why — 1 = HIT A CAR · P4D: BEST STREAK — look only, never in the hash · 7A: why 2 = MISSED THE JUMP + its clean jumps — never in the hash)');
  // an event counts at the tick it is written: the same log shifted one tick is another run
  const two = replay(21, log.slice(0, 2)), later = replay(21, log.slice(0, 2).map((e, i) => (i === 0 ? e + 4 : e)));
  assert.ok(two.ok && later.ok && later.hash !== two.hash);
  // a run by another table is another run — a run is replayed with ITS table
  const T2 = tuneOf({ grip: 9 }), d = play(21, T2);
  assert.notEqual(resultOf(d.R).hash, res.hash);
  assert.deepEqual({ ...replay(21, logOf(d.R), T2, createRun(), resultOf(d.R).st === ST_RUN ? d.R.car.t : 0) }, { ok: true, ...resultOf(d.R) });
  // refused logs
  const ev = (t, c) => t * 4 + c;
  assert.deepEqual(replay(1, [ev(5, 2), ev(5, 0)]), { ok: false, why: 'order' }); assert.deepEqual(replay(1, [0]), { ok: false, why: 'order' }); assert.deepEqual(replay(1, [3]), { ok: false, why: 'order' });
  assert.deepEqual(replay(1, [2.5]), { ok: false, why: 'order' }); assert.deepEqual(replay(1, 'x'), { ok: false, why: 'log' });
  assert.deepEqual(replay(1, [ev(5, 2), ev(9, 2)]), { ok: false, why: 'input' }, 'an event that changes nothing'); assert.deepEqual(replay(1, [ev(5, 0)]), { ok: false, why: 'input' });
  assert.deepEqual(replay(1, [ev(5, 1)]), { ok: false, why: 'input' }, 'a bare hold (ONE THUMB\'s input) is no input');
  assert.deepEqual(replay(1, [ev(10, 3), ev(20, 0), ev(90000, 2)]), { ok: false, why: 'after' }, 'an event after the run was over');
  assert.equal(replay(1, new Array(MAX_LOG + 1).fill(0).map((_, i) => ev(i + 1, i % 2 === 0 ? 2 : 0))).why, 'long');
  // (V1 — P1's bare flip ticks — is not a V4 log: its first entries are refused, never misread)
  assert.equal(replay(1, [1, 2, 3]).ok, false);
  // a result's numbers
  const e = replay(4, []); assert.ok(e.ok && e.st === ST_OUT && e.corners <= EASY + 1 && e.distance > 60 && e.distance < 260 && e.stage === 0 && Number.isInteger(e.hash) && e.hash >= 0, 'never pressed: out on the opening (THE STRAIGHTEN can carry a car through the gentle first corners — never a real one)');
  for (let sd = 1; sd <= 60; sd++) { const z = replay(sd, []); assert.ok(z.st === ST_OUT && z.corners <= EASY + 1 && z.outTick < 9 * TICK_HZ, `seed ${sd}: a car nobody steers is out within 9 s (${z.corners} corners, tick ${z.outTick})`); }
  // the look-ahead copy: a bot's imagined car never touches the real one
  const R = resetRun(createRun(), 2), S = copyCar(createCar(), R.car); for (let i = 0; i < 50; i++) step(S, R.course, IN_RIGHT);
  assert.deepEqual([R.car.t, R.car.h, R.car.x], [0, 0, 0]); assert.equal(S.t, 50);
  assert.equal(resetRun(createRun(), 2, tuneOf({ speedPct: 50 })).car.spd, Math.floor(STAGES[0][COL.spd] * 50 * FP / 60000), '?speed= scales the stage\'s speed');
});

test('THE GHOST BOTS: whole-number timing; a sharper thumb lasts longer; a bot\'s run is the same every time', () => {
  for (const [k, s] of Object.entries(SKILLS)) assert.ok(Number.isInteger(s.lag) && Number.isInteger(s.noise) && s.noise <= s.lag && s.gap >= 6, k);
  const med = sk => { const a = []; for (let s = 1; s <= 5; s++) a.push(playBot(sk, s, TUNE, 150 * TICK_HZ).ticks); return a.sort((x, y) => x - y)[2]; };
  assert.deepEqual(Object.keys(SKILLS), ['ace', 'great', 'decent', 'first', 'novice', 'shaker'], 'P2B: RE-RANKED to real thumbs · v12: + THE SHAKER (THE SIM\'s — a great run\'s hands that threads cars in a chase)');
  assert.deepEqual(SKILLS.shaker, { ...SKILLS.great, shake: 1 }, 'the shaker = a great run\'s hands');
  assert.deepEqual([SKILLS.first, SKILLS.decent, SKILLS.novice], [{ lag: 5, noise: 3, gap: 9 }, { lag: 3, noise: 1, gap: 8 }, { lag: 8, noise: 5, gap: 10 }], 'a real FIRST-TIMER has P2A\'s `decent` hands, a real DECENT player P2A\'s `sharp`, the novice P2A\'s `casual`');
  const novice = med('novice'), great = med('great');
  assert.ok(great > novice * 2, `the great bot's median run (${(great / 60).toFixed(0)} s) is over twice the novice's (${(novice / 60).toFixed(0)} s)`);
  const a = playBot('novice', 5), b = playBot('novice', 5);
  assert.deepEqual(a, b);
  // no bot flips its thumb faster than a human can
  for (const sk of ['ace', 'first']) {
    const r = playBot(sk, 6, TUNE, 1800);
    for (let i = 1; i < r.log.length; i++) assert.ok(Math.floor(r.log[i] / 4) - Math.floor(r.log[i - 1] / 4) >= SKILLS[sk].gap, `${sk}: events ${r.log[i - 1]} → ${r.log[i]}`);
    assert.ok(r.log.length >= 6 && r.log.every(e => e % 4 !== 1), `${sk}: the bot picks a half of the screen`);
  }
});
