// DAILY RUNS COUNT ON THE BOARDS (the owner, Dec 7 — docs/games/plan.md): the PURE halves — core/match-report.js#dailyRun (a judged daily try →
// its game's per-run board) + core/progress.js#dailyRunStep (the stats: the record, THE AVERAGE, the cards — once a try, never XP / the streak /
// a counted play). The database half (api/_lib/daily-board.js, THE RECOUNT) runs in tests/integration/server.test.mjs on the emulators.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dailyRun, DAILY_RUN_GAMES } from '../js/core/match-report.js';
import { dailyRunStep, releaseStep, DAILY_RUN_DAYS } from '../js/core/progress.js';
import { towerScore } from '../js/games/highrise/logic.js';
import { dayStartAt, dayOf, dayNum, streakDay } from '../js/core/streak.js';
import { weekKey } from '../js/core/week.js';

const NOW = dayStartAt('d20261207') + 5 * 3600_000;   // (a FIXED test clock — Mon Dec 7, 9 am ET)
const DAY = streakDay(NOW);
const ff = (f, extra = {}) => ({ f, k: 900, s: f * 1e5, b: Math.ceil(f * 0.6), br: 9, ft: f >= 120 ? 'harbor' : '', e: NOW - 1000, ...extra });

test('dailyRun: each game maps its judge to the board a SOLO run writes', () => {
  assert.deepEqual([...DAILY_RUN_GAMES].sort(), ['freefall', 'highrise', 'jaywalk', 'sideways']);   // (THE SIDEWAYS DAILY A: + SIDEWAYS — its corners on sideways-v12)
  assert.deepEqual(dailyRun('sideways', { c: 50, p: 9 }), { b: 'sideways-v12', v: 50, a: 50, ft: '' });
  assert.deepEqual(dailyRun('freefall', ff(239, { ft: 'harbor bottom terminal junk' })), { b: 'freefall-solo', v: 239, a: 239, ft: 'harbor bottom terminal' });
  assert.deepEqual(dailyRun('highrise', { f: 77, p: 12, k: 4000, ft: 'reachedClouds' }), { b: 'highrise-solo', v: towerScore(77, 12, 4000), a: 77, ft: 'clouds' });
  assert.deepEqual(dailyRun('jaywalk', { l: 212, f: 'boom mothership nope' }), { b: 'jaywalk-solo', v: 212, a: 212, ft: 'boom mothership' });   // (the daily keeps its mothership — DAILY B's rule)
});
test('dailyRun: a refused, held, empty or unknown try credits nothing', () => {
  assert.equal(dailyRun('freefall', ff(239, { bad: 'chunks' })), null);
  assert.equal(dailyRun('freefall', ff(239, { hh: 1 })), null);
  assert.equal(dailyRun('freefall', ff(0)), null);
  assert.equal(dailyRun('jaywalk', { l: 0 }), null);
  assert.equal(dailyRun('highrise', { f: 0, p: 0, k: 50 }), null);
  assert.equal(dailyRun('sideways', { c: 0, p: 0 }), null); assert.equal(dailyRun('sideways', { c: 700, hh: 1 }), null);
  assert.equal(dailyRun('overclock', { c: 50 }), null);
  assert.equal(dailyRun('freefall', null), null);
});
test('the three daily cartridges say `runBoard` (api/daily.js names no game) — the same three as core/match-report.js', () => {
  const read = p => readFileSync(new URL(p, import.meta.url), 'utf8');
  for (const g of DAILY_RUN_GAMES) assert.match(read(`../api/_lib/${g}-daily.js`), /\n  runBoard: true,/, g);
  assert.doesNotMatch(read('../api/daily.js'), /freefall|highrise-solo|jaywalk-solo/i);
  assert.match(read('../api/daily.js'), /if \(!closed \|\| closed\.bad \|\| \(!cart\.runBoard && !closed\.hh\)\) return null;/, '(GLOW WORDS DAILY A: a held try reaches the HELD LIST without a board)');
});

const h = (v, i = 0, at = NOW - 60_000) => ({ ...dailyRun('freefall', ff(v)), id: `freefall_${DAY}_${i}`, gid: 'freefall', at });
const PLAYER = { xp: 4321, cp: 9, st: { n: 5, d: DAY }, b: { 'freefall-solo': { a: 199, w: 150, wk: weekKey(NOW) } }, pa: { gf: {} }, m: { k1: 1 } };

test('dailyRunStep: a 239 beating the solo 199 → all time + this week + THE AVERAGE + the cards, never XP, the streak or a counted play', () => {
  const r = dailyRunStep(PLAYER, h(239), NOW);
  assert.ok(!r.skip);
  assert.deepEqual(r.next.b['freefall-solo'], { a: 239, w: 239, wk: weekKey(NOW) });
  assert.deepEqual(r.pbs, [{ b: 'freefall-solo', v: 239, prev: 199, first: false }]);
  assert.deepEqual(r.next.av['freefall-solo'], { [DAY]: [1, 239] });
  assert.equal(r.next.pa.gf['freefall-harbor'], 1);
  assert.equal(r.next.xp, 4321); assert.equal(r.next.cp, 9); assert.deepEqual(r.next.st, PLAYER.st); assert.deepEqual(r.next.m, PLAYER.m);
  assert.equal(typeof r.next.dr[`freefall_${DAY}_0`], 'number');
});
test('dailyRunStep: the same try twice = nothing (a close, a RELEASE and THE RECOUNT land on one key)', () => {
  const r1 = dailyRunStep(PLAYER, h(239), NOW);
  assert.deepEqual(dailyRunStep(r1.next, h(239), NOW + 5000), { skip: 'counted' });
});
test('dailyRunStep: a worse try → no record change (THE AVERAGE still takes it, as a solo run)', () => {
  const r = dailyRunStep(PLAYER, h(120, 1), NOW);
  assert.deepEqual(r.next.b['freefall-solo'], PLAYER.b['freefall-solo']);
  assert.deepEqual(r.pbs, []);
  assert.deepEqual(r.next.av['freefall-solo'], { [DAY]: [1, 120] });
});
test('dailyRunStep: a try of an OLDER week never replaces this week; its average lands on its own day', () => {
  const old = dayStartAt(dayOf(dayNum(DAY) - 8)) + 3600_000, oldDay = streakDay(old);
  const r = dailyRunStep(PLAYER, { ...h(150, 0, old), id: `freefall_${oldDay}_0` }, NOW);
  assert.deepEqual(r.next.b['freefall-solo'], PLAYER.b['freefall-solo']);   // (150 < 199 all time; its week is older than this week's)
  assert.deepEqual(r.next.av['freefall-solo'], { [oldDay]: [1, 150] });
});
test('dailyRunStep: the keys kept DAILY_RUN_DAYS streak days', () => {
  const far = dayOf(dayNum(DAY) - DAILY_RUN_DAYS - 1), near = dayOf(dayNum(DAY) - 3);
  const r = dailyRunStep({ ...PLAYER, dr: { [`jaywalk_${far}_0`]: 1, [`jaywalk_${near}_2`]: 2 } }, h(10), NOW);
  assert.deepEqual(Object.keys(r.next.dr).sort(), [`freefall_${DAY}_0`, `jaywalk_${near}_2`].sort());
});
test('releaseStep is unchanged by the shared half (a solo held run: + its counted play)', () => {
  const r = releaseStep(PLAYER, { id: 'x1', b: 'freefall-solo', v: 210, solo: true, ft: 'terminal', gid: 'freefall', at: NOW - 1 }, NOW);
  assert.equal(r.next.b['freefall-solo'].a, 210);
  assert.equal(r.next.cp, 10);
  assert.equal(r.next.pa.gf['freefall-terminal'], 1);
  assert.deepEqual(releaseStep(r.next, { id: 'x1', b: 'freefall-solo', v: 210 }, NOW), { skip: 'released' });
});
