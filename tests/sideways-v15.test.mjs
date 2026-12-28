// SIDEWAYS v15 — FAIR GEMS (U1, Dec 27 — docs/sideways.md "v15 — FAIR GEMS"): a gem is a circle of GEM.touchCm, grabbed on the first tick any part of
// your car touches it. PROVED here: v14's road, traffic, gems + driving are v15's exactly; the grab is the car's own box against the circle (a
// brute-force check in the world, tick by tick); every gem once; v14 + v15 rank together + play one match; ONE DAY = ONE RULE SET.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRun, resetRun, tick, replay, ST_RUN } from '../js/games/sideways/engine.js';
import { createCourse, resetCourse, ensure } from '../js/games/sideways/course.js';
import { createBot } from '../js/games/sideways/bot.js';
import { FP, DS, RING, A16, GEM, GEMS, TUNE, RULE_SETS, CAR_BOX, TICK_HZ } from '../js/games/sideways/tuning.js';
import { RULES, RANKED, MATCH_RULES_OK, START_LEAD_MS } from '../js/games/sideways/proof.js';
import { createSim } from '../js/games/sideways/matchsim.js';
import { matchStart } from '../js/games/sideways/match.js';
import { V15_DAY, rulesOfDay, judgeTry } from '../js/games/sideways/daily.js';
import { ALT_PAIRS, altGame } from '../js/core/alt-pairs.js';
import { sidewaysMatch } from '../api/_lib/sideways.js';
import { openTry, reopenTry, closeTry } from '../api/_lib/sideways-tries.js';
import { streakDay } from '../js/core/streak.js';
import { GEM_LOOK } from '../js/games/sideways/gemview.js';

const V14 = RULE_SETS.v14, V15 = RULE_SETS.v15, MASK = RING - 1, src = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const drive = (seed, skill, dice, cap, T = V15) => { const R = createRun(); resetRun(R, seed, T); const b = createBot(skill, dice); while (R.car.st === ST_RUN && R.car.t < cap) tick(R, b.held(R)); return Array.from(R.log.subarray(0, R.n)); };
const LONG = 90 * TICK_HZ, DRIVES = [[11, 'great', 3], [12, 'decent', 5], [13, 'great', 9], [14, 'decent', 21], [15, 'great', 4], [16, 'great', 8], [17, 'great', 6], [18, 'decent', 2]].map(([seed, skill, dice]) => ({ seed, cap: LONG, log: drive(seed, skill, dice, LONG) }));

test('v15 = v14 + the gem flag, nothing else; v13 and older are built from v14: they keep the old grab', () => {
  assert.equal(V15, TUNE); assert.equal(V15.touch, 1);
  for (const k of new Set([...Object.keys(V14), ...Object.keys(V15)])) if (k !== 'touch' && k !== 'v') assert.equal(V14[k], V15[k], k);
  for (const n of Object.keys(RULE_SETS)) if (n !== 'v15') assert.ok(!RULE_SETS[n].touch, `${n}: the old grab`);
});

test('the same seed lays the same road, the same traffic seed, the same gems in both sets', () => {
  for (const seed of [1, 7, 'abc', 99]) {
    const A = createCourse(), B = createCourse(); resetCourse(A, seed, V14); resetCourse(B, seed, V15); ensure(A, 9000); ensure(B, 9000);
    assert.ok(A.gN > 5);
    for (const k of Object.keys(A)) if (ArrayBuffer.isView(A[k])) assert.deepEqual(A[k], B[k], `${seed}: ${k}`); else if (typeof A[k] === 'number') assert.equal(A[k], B[k], `${seed}: ${k}`);
  }
});

test('the same inputs drive the same run: only the gems differ, and never fewer', () => {
  let more = 0;
  for (const D of DRIVES) {
    const a = replay(D.seed, D.log, V14, undefined, D.cap), b = replay(D.seed, D.log, V15, undefined, D.cap);
    for (const k of Object.keys(a)) if (!['gems', 'corners', 'cornerTick', 'hash', 'rules'].includes(k)) assert.deepEqual(a[k], b[k], `${D.seed}: ${k}`);
    assert.ok(b.gems >= a.gems); assert.equal(b.corners, b.road + b.gems); more += b.gems - a.gems;
  }
  assert.ok(more >= 1, `the fairer grab gave ${more} more`);
});

test('THE GRAB = the first tick the car\'s own box touches the circle (a brute-force check in the world); each gem once; no gem touched is ever missed', () => {
  // (the check: the gem as gemview.js places it, the box turned by the car's nose — plain floats; 3 cm of whole-number rounding allowed)
  const gapOf = (K, C, g) => {
    const s = g & (GEMS - 1), a = C.gA[s], i = Math.floor(a / DS), f = (a - i * DS) / DS, m = i & MASK, m1 = (i + 1) & MASK, h = (C.ph[m] + C.pc[m] * f) * Math.PI * 2 / A16, l = C.gL[s];
    const x = C.px[m] + (C.px[m1] - C.px[m]) * f + l * Math.cos(h) - K.x, y = C.py[m] + (C.py[m1] - C.py[m]) * f - l * Math.sin(h) - K.y, H = K.h * Math.PI * 2 / A16;
    const u = Math.max(0, Math.abs(x * Math.sin(H) + y * Math.cos(H)) - CAR_BOX[0] * FP / 100), w = Math.max(0, Math.abs(x * Math.cos(H) - y * Math.sin(H)) - CAR_BOX[1] * FP / 100);
    return Math.hypot(u, w) / FP * 100 - GEM.touchCm;   // (cm: ≤ 0 = touching)
  };
  let grabs = 0, sideOn = 0, missed = 0;
  for (const D of DRIVES) {
    const R = createRun(); resetRun(R, D.seed, V15); const K = R.car, C = R.course; let n = 0, inp = 0; const got = new Set(), touched = new Map();
    while (K.st === ST_RUN && K.t < D.cap) {
      if (n < D.log.length && (D.log[n] >> 2) === K.t + 1) inp = D.log[n++] & 3;
      const was = K.gm; tick(R, inp);
      const now = K.gm > was;
      if (now) { assert.equal(K.gm, was + 1); assert.ok(!got.has(K.gg), 'each gem once'); got.add(K.gg); grabs++; assert.equal(K.gt, K.t); assert.ok(gapOf(K, C, K.gg) <= 3, `tick ${K.t}: grabbed ${gapOf(K, C, K.gg).toFixed(1)} cm outside`);
        if (touched.has(K.gg)) assert.ok(K.t - touched.get(K.gg) <= 0, `gem ${K.gg}: grabbed ${K.t - touched.get(K.gg)} ticks late`);
        if (Math.abs(K.lat - C.gL[K.gg & (GEMS - 1)]) > (CAR_BOX[1] + GEM.rCm) * FP / 100) sideOn++; }
      for (let g = Math.max(0, C.gN - GEMS); g < C.gN; g++) { const a = C.gA[g & (GEMS - 1)]; if (Math.abs(a - K.al) > 8 * FP || got.has(g) || touched.has(g)) continue; if (gapOf(K, C, g) < -3 && K.st === ST_RUN) { touched.set(g, K.t); missed++; } }
    }
  }
  assert.ok(grabs >= 10, `${grabs} grabs`); assert.ok(sideOn >= 1, 'some by the car\'s side or nose, its middle past the old reach'); assert.equal(missed, 0, 'a touched gem is always yours');
});

test('two gems are never both in the car\'s reach (the grab looks at one at a time)', () => {
  let min = Infinity;
  for (let s = 1; s <= 60; s++) { const C = createCourse(); resetCourse(C, s * 77, V15); let seen = 0, last = -Infinity; for (let k = 0; k < 9000; k += 400) { ensure(C, k); for (; seen < C.gN; seen++) { const a = C.gA[seen & (GEMS - 1)]; min = Math.min(min, (a - last) / FP); last = a; } } }
  assert.ok(min > 60, `the closest two: ${min.toFixed(0)} m`);
});

test('THE LOOK is never wider than the circle that counts', () => {
  // (U2: round the middle; the deep point hangs under it — tipped, it stays inside the circle on the road)
  assert.equal(GEM_LOOK.r * 100, GEM.touchCm); assert.ok(GEM_LOOK.bottom * Math.sin(-GEM_LOOK.tilt) <= GEM_LOOK.r && Math.hypot(GEM_LOOK.r * GEM_LOOK.rt, GEM_LOOK.top) <= GEM_LOOK.r);
});

test('RANKED + A MATCH: v14 and v15 both; a mixed match is judged by its own set (the first GO\'s), both ways round; any other set is refused', () => {
  assert.equal(RULES, 'v15'); assert.deepEqual([...RANKED], ['v14', 'v15']); assert.ok(MATCH_RULES_OK('v14') && MATCH_RULES_OK('v15') && !MATCH_RULES_OK('v13'));
  const MS = 1000 / TICK_HZ, G0 = 1_800_000_000_000;
  for (const [first, second] of [['v14', 'v15'], ['v15', 'v14']]) {
    const S = matchStart('MIX', 'm1', { a: { go: G0, rs: first } });
    assert.equal(S.rs, first);
    const sim = createSim(S.seed, 3, { skills: ['great', 'great', 'decent'], cap: 60 * TICK_HZ, rules: first }), nodes = {};
    sim.runs.forEach((B, k) => { const c = {}; B.chunks.forEach((q, i) => { c[i] = { s: q.s, at: Math.round(S.playAt + q.at * MS) }; }); nodes[B.uid] = { go: G0 + k * 9, rs: k === 0 ? first : k === 1 ? second : 'v13', c, e: B.end.e }; });
    const M = sidewaysMatch({ code: 'MIX', matchId: 'm1', uids: Object.keys(nodes), nodes }), r = M.game.results;
    assert.equal(M.game.rs, first);
    for (const k of [0, 1]) { const B = sim.runs[k]; assert.ok(!r[B.uid].bad, `${first} first: ${B.uid} judged`); assert.equal(r[B.uid].c, B.result.corners, 'by the match\'s set: what every phone of it showed'); }
    assert.equal(r[sim.runs[2].uid].bad, 'rules');
  }
});

test('THE DAILY — ONE DAY, ONE RULE SET: the day before v14, from the date v15; the date is a SIDEWAYS day; every try of a day the same, whatever the clock', () => {
  assert.equal(rulesOfDay('d20261227'), 'v14'); assert.equal(rulesOfDay('d20261228'), 'v14'); assert.equal(rulesOfDay(V15_DAY), 'v15'); assert.equal(rulesOfDay('d20270102'), 'v15');
  const pair = ALT_PAIRS.find(p => p.games.includes('sideways'));
  assert.equal(altGame(pair, V15_DAY), 'sideways', 'the date is one of SIDEWAYS\' own days');
  // (a FIXED clock, New York: 3:59 am and 4:00 am on the date)
  const before = Date.parse('2026-12-29T03:59:00-05:00'), after = Date.parse('2026-12-29T04:00:00-05:00');
  assert.equal(rulesOfDay(streakDay(before)), 'v14'); assert.equal(rulesOfDay(streakDay(after)), 'v15');
  for (const [day, rs] of [['d20261227', 'v14'], [V15_DAY, 'v15']]) {
    let rec = null;
    for (let i = 0; i < 3; i++) { const o = openTry(rec, { uid: 'u1', now: before + i * 1e6, startedAt: before, day }); assert.equal(o.record.t[i].rs, rs, `${day} try ${i + 1}`); const re = reopenTry(o.record, i, { now: before + i * 1e6 + 9000, go0: o.go }); assert.equal(re.record.t[i].rs, rs, 'started over: the same set'); rec = closeTry(re.record, i, { c: 1, p: 0, s: 1 }, { now: before + i * 1e6 + 2e4 }); }
  }
});

test('THE DAILY: a try is judged by the set written on it, and the phone drives that very set (daily-run.js hands `rs` to the stage)', () => {
  const go = 1_800_000_000_000, t0 = go + START_LEAD_MS, MS = 1000 / TICK_HZ;
  const sim = rs => { const B = createSim('day-seed', 1, { skills: ['great'], cap: 60 * TICK_HZ, rules: rs }).runs[0], c = {}; B.chunks.forEach((q, i) => { c[i] = { s: q.s, at: Math.round(t0 + q.at * MS) }; }); return { B, c }; };
  for (const rs of ['v14', 'v15']) { const { B, c } = sim(rs), { r } = judgeTry({ seed: 'day-seed', tr: { go, rs, z: go + 1e7 }, node: { c, e: 1 } }); assert.ok(!r.bad, r.bad); assert.equal(r.c, replay('day-seed', B.log, RULE_SETS[rs]).corners, 'the last input held to the car\'s own end'); }
  const run = src('js/games/sideways/daily-run.js'), st = src('js/games/sideways/stage.js');
  assert.match(run, /const rs = r\.run\.rs;/); assert.equal((run.match(/seed: r\.run\.seed, rs, t0/g) || []).length, 2, 'a fresh try + a held one');
  assert.match(st, /if \(rt\) T_RUN = rt;/); assert.match(st, /G\.seed !== seed \|\| reset/);
  assert.match(src('api/_lib/sideways-daily.js'), /openTry\(cur, \{ uid, now: goNow\(\), startedAt, day, k \}\)/); assert.ok(!/\bRULES\b/.test(src('api/_lib/sideways-tries.js')), 'the server never writes its own deploy\'s set on a try');
});
