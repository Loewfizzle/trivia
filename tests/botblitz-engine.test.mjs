// BOT BLITZ P1 — THE RULES (js/games/botblitz/engine.js · course.js · tuning.js — docs/botblitz.md "THE RULES"): the gate maths, the pick by the centre, the
// width, the course as a pure function, the replay, and one GOLDEN RUN (a state hash every 600 ticks from ONE fixture).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRun, step, steer, replay, applyGate, halfWidth, reachOf, isqrt, isOver, hashOf, resultOf, ST_OUT, ST_CEILING } from '../js/games/botblitz/engine.js';
import { TICK_HZ, FP, SPEED, START, COUNT_MAX, BODIES, LANE_HALF, BOT_HALF, GATE_FIRST, GATE_EVERY, ADD, SUB, MUL, DIV, CEILING, ENEMIES, isGood } from '../js/games/botblitz/tuning.js';
import { rowAt, TEST_SEED, TEST_ROWS, STRESS_SEED } from '../js/games/botblitz/course.js';
import { autopilot } from '../js/games/botblitz/bot.js';

const GOLD = JSON.parse(readFileSync(new URL('./fixtures/botblitz-golden.json', import.meta.url), 'utf8'));
const read = f => readFileSync(new URL(`../js/games/botblitz/${f}`, import.meta.url), 'utf8');

test('THE GATE MATHS: + − × ÷ — ÷ floors, − under 1 is OUT, ÷ to nothing is OUT, never over 9,999', () => {
  assert.equal(applyGate(10, ADD, 15), 25); assert.equal(applyGate(25, SUB, 5), 20);
  assert.equal(applyGate(7, MUL, 3), 21); assert.equal(applyGate(7, DIV, 2), 3, '÷ floors'); assert.equal(applyGate(99, DIV, 10), 9);
  assert.equal(applyGate(5, SUB, 5), 0, 'exactly nothing = OUT'); assert.equal(applyGate(5, SUB, 900), 0, 'never below 0'); assert.equal(applyGate(6, SUB, 5), 1, 'one bot is still an army');
  assert.equal(applyGate(3, DIV, 4), 0);
  assert.equal(applyGate(5000, MUL, 3), COUNT_MAX); assert.equal(applyGate(9990, ADD, 500), COUNT_MAX); assert.equal(COUNT_MAX, 9999);
  assert.ok(isGood(ADD) && isGood(MUL) && !isGood(SUB) && !isGood(DIV));
});

/** a run stood at `x` until its first pair is taken → that gate's event */
const firstGate = (seed, x, count = START) => { const run = createRun({ seed, count }), ev = []; steer(run, x); while (!ev.length) step(run, ev); return { e: ev[0], run }; };
test('THE GATE IS TAKEN BY THE CENTRE at its line: left of the middle = left, right = right, a tie goes LEFT', () => {
  assert.equal(firstGate(TEST_SEED, -1).e.side, 0); assert.equal(firstGate(TEST_SEED, 0).e.side, 0, 'a tie goes left'); assert.equal(firstGate(TEST_SEED, 1).e.side, 1);
  const L = firstGate(TEST_SEED, 0), R = firstGate(TEST_SEED, 1), row = rowAt(TEST_SEED, 0);
  assert.equal(L.run.count, applyGate(START, ...row.l)); assert.equal(R.run.count, applyGate(START, ...row.r));
  assert.equal(L.run.t, Math.ceil(GATE_FIRST / SPEED), 'at the tick the centre reaches the line');
});

test('THE WIDTH: a whole number of the count alone, never narrower as it grows, no wider past 300; the edge never leaves the rails', () => {
  assert.equal(halfWidth(0), 0); assert.equal(halfWidth(1), BOT_HALF);
  let last = 0;
  for (let n = 1; n <= 400; n++) { const w = halfWidth(n); assert.ok(Number.isInteger(w) && w >= last, `${n}`); last = w; assert.equal(reachOf(n) + w, LANE_HALF); }
  assert.equal(halfWidth(BODIES), halfWidth(COUNT_MAX)); assert.ok(reachOf(COUNT_MAX) > 500, 'the biggest army can still choose its gate');
  for (const [n, r] of [[0, 0], [1, 1], [3, 1], [4, 2], [99, 9], [100, 10], [10465000, 3234]]) assert.equal(isqrt(n), r);
  const run = createRun({ seed: TEST_SEED, count: 100 });
  steer(run, 9e6); step(run); assert.equal(run.cx, reachOf(100)); steer(run, -9e6); step(run); assert.equal(run.cx, -reachOf(100));
});

test('THE COURSE is a pure (seed, index) function: any order, the same pair; the lab course is its table then the drawn one; a pair a 2.5–3 s', () => {
  const a = [40, 3, 0, 17].map(i => JSON.stringify(rowAt('x', i))), b = [17, 0, 3, 40].map(i => JSON.stringify(rowAt('x', i))).reverse();
  assert.deepEqual(a, b);
  assert.notDeepEqual([0, 1, 2, 3, 4].map(i => rowAt('x', i)), [0, 1, 2, 3, 4].map(i => rowAt('y', i)));
  for (let i = 0; i < 200; i++) { const r = rowAt('z', i); assert.equal(r.y, GATE_FIRST + i * GATE_EVERY); for (const [op, n] of [r.l, r.r]) { assert.ok([ADD, SUB, MUL, DIV].includes(op) && Number.isInteger(n) && n >= 1); if (op === MUL || op === DIV) assert.ok(n >= 2); } }
  const s = GATE_EVERY / SPEED / TICK_HZ; assert.ok(s >= 2.5 && s <= 3, `${s}`);
  assert.deepEqual(rowAt(STRESS_SEED, 7).l, [MUL, 2]);
});

const auto = (seed, opt) => { const run = createRun({ seed }), counts = [run.count]; while (!isOver(run)) { steer(run, autopilot(run, opt)); const ev = []; step(run, ev); for (const e of ev) if (e.k === 'gate') counts.push(e.to); } return { run, counts }; };
test('THE TEST COURSE (~60 s) shows what it is there for: + against × twice, the ÷ trap, past 300, 4,812, nearly gone, the end', () => {
  const { run, counts } = auto(TEST_SEED), s = run.t / TICK_HZ;
  assert.ok(s > 52 && s < 66, `${s.toFixed(1)} s`);
  const kinds = i => [rowAt(TEST_SEED, i).l, rowAt(TEST_SEED, i).r].map(g => g[0]);
  assert.deepEqual([kinds(1), kinds(2)], [[MUL, ADD], [MUL, ADD]]); assert.deepEqual(rowAt(TEST_SEED, 1).l, rowAt(TEST_SEED, 2).l, 'the same pair twice');
  const best = i => { const r = rowAt(TEST_SEED, i), c = counts[i]; return applyGate(c, ...r.l) >= applyGate(c, ...r.r) ? 0 : 1; };
  assert.deepEqual([best(1), best(2)], [1, 0], '… + wins it first, × wins it next');
  assert.ok(kinds(3).includes(DIV) && kinds(3).includes(ADD), 'THE ÷ TRAP');
  assert.ok(Math.max(...counts) === 4812 && counts.some(c => c > BODIES)); assert.ok(counts.slice(12, -1).some(c => c <= 3), 'nearly gone');
  assert.equal(run.st, ST_OUT); assert.equal(run.gate, TEST_ROWS); assert.equal(run.peak, 4812); assert.equal(run.count, 0);
  assert.ok(auto(TEST_SEED, { worst: true }).run.t < run.t, 'the worse gates end it sooner');
});

test('THE GOLDEN RUN: one fixture (a seed + its steering log) — the state hash every 600 ticks + the end, number for number', () => {
  const seen = [], run = replay({ seed: GOLD.seed, log: GOLD.log, at: r => { if (r.t % 600 === 0) seen.push(hashOf(r)); } });
  assert.deepEqual(seen, GOLD.every600); assert.deepEqual(resultOf(run), GOLD.result);
  assert.ok(seen.length >= 5 && GOLD.log.length > 40);
});

test('A LIVE RUN = ITS REPLAY (its own log), whatever the thumb does; a log holds one change a tick, whole numbers only', () => {
  for (const seed of ['p1-a', 'p1-b', TEST_SEED]) {
    const live = createRun({ seed });
    let k = 7;
    while (!isOver(live) && live.t < 9000) { k = (k * 1103515245 + 12345) & 0x7fffffff; if (k % 5 === 0) steer(live, (k % 9001) - 4500 + 0.4); if (k % 11 === 0) steer(live, autopilot(live)); step(live); }
    const back = replay({ seed, log: live.log, until: live.t });
    assert.equal(hashOf(back), hashOf(live), seed);
    live.log.forEach(([t, x], i) => assert.ok(Number.isInteger(t) && Number.isInteger(x) && (!i || t > live.log[i - 1][0])));
  }
  const over = replay({ seed: STRESS_SEED, until: 400 }); assert.equal(over.t, 400);
});

test('the engine is PURE: integers, no clock, no Math.random, nothing of the screen; the ceiling is 30 minutes; the enemies wait for their names', () => {
  for (const f of ['engine.js', 'course.js', 'tuning.js', 'bot.js']) {
    const src = read(f).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    assert.doesNotMatch(src, /Math\.random|Date\b|performance|requestAnimationFrame|document|window|Math\.(sin|cos|tan|atan|pow|exp|log|hypot)/, f);
  }
  assert.doesNotMatch(read('engine.js').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '').replace(/Math\.floor\(count \/ n\)/, ''), / \/ /, 'the only division floors');
  assert.equal(CEILING, 108000); assert.equal(ST_CEILING, 2); assert.equal(FP, 1000);
  assert.deepEqual(ENEMIES.map(e => [e.id, e.name]), [['blob', ''], ['snatcher', ''], ['tripod', ''], ['rogues', '']]);
});
