// BEN'S ANSWERS (Dec 21 2026 — docs/games/plan.md): ONE daily's ALL TIME average counts only the days that daily was ON — by the schedule that
// applied on EACH date (every day → the pair's weekdays → every other day), never the days its pair's other game played. FIXED day keys.
import test from 'node:test';
import assert from 'node:assert/strict';
import { daysOn } from '../js/core/daily-days.js';
import { overallValues } from '../js/core/overall.js';
import { pointsStep, spanDays } from '../js/core/daily-points.js';
import { dayOf, dayNum, dayStartAt } from '../js/core/streak.js';
import { oldGamesOn, dailyRows } from '../js/core/daily.js';
import { ALT_PAIRS, altPlays } from '../js/core/alt-pairs.js';

const days = (from, to) => Array.from({ length: spanDays(from, to) }, (_, i) => dayOf(dayNum(from) + i));
/** a player who scored `pts` on each of `list` (one game) → dp */
const run = (game, list, pts = 80, dp = null) => list.reduce((d, day) => pointsStep(d, { game, day, pts: typeof pts === 'function' ? pts(day) : pts }) || d, dp);
const at = day => dayStartAt(day) + 6 * 3600e3;
const board = (dp, b, day = 'd20270131') => overallValues({ dp }, at(day))[b];

test('THE DAYS A DAILY WAS ON, by the schedule of each date', () => {
  // COAST CLEAR: every day to Wed Dec 9 · Sun Mon Wed Fri from GLOW WORDS' first day (Thu Dec 10) · every other day from Dec 21 (GLOW WORDS first)
  assert.equal(daysOn('coastclear', 'd20261203', 'd20261209'), 7);
  assert.equal(daysOn('coastclear', 'd20261210', 'd20261220'), 6, 'Dec 11 · 13 · 14 · 16 · 18 · 20');
  assert.equal(daysOn('coastclear', 'd20261221', 'd20261227'), 3, 'Dec 22 · 24 · 26');
  assert.equal(daysOn('coastclear', 'd20261203', 'd20261227'), 16);
  assert.equal(daysOn('glow', 'd20261210', 'd20261220'), 5, 'Dec 10 · 12 · 15 · 17 · 19');
  assert.equal(daysOn('glow', 'd20261221', 'd20261227'), 4);
  // PRISM DROP: every day to Dec 13 · Sun Tue Thu Sat from SIDEWAYS' first day (Mon Dec 14) · then every other day (SIDEWAYS first)
  assert.equal(daysOn('drop', 'd20261207', 'd20261213'), 7);
  assert.equal(daysOn('drop', 'd20261214', 'd20261220'), 4);
  assert.equal(daysOn('sideways', 'd20261214', 'd20261220'), 3);
  assert.equal(daysOn('sideways', 'd20261221', 'd20261221'), 1);
  // HIGH RISE: every day until BREACH (Mon Dec 21), then every other day
  assert.equal(daysOn('highrise', 'd20261122', 'd20261220'), 29);
  assert.equal(daysOn('highrise', 'd20261220', 'd20261223'), 2, 'Dec 20 · 22');
  assert.equal(daysOn('breach', 'd20261221', 'd20261231'), 6);
  // JAYWALK: every day until BORDERLINE (Mon Dec 28), then every other day (BORDERLINE first)
  assert.equal(daysOn('jaywalk', 'd20261201', 'd20261227'), 27); assert.equal(daysOn('jaywalk', 'd20261227', 'd20261231'), 3, 'Dec 27 · 29 · 31');
  assert.equal(daysOn('borderline', 'd20261228', 'd20270103'), 4, 'Dec 28 · 30 · Jan 1 · 3');
  // the every-day dailies: the whole span
  for (const g of ['password', 'freefall']) assert.equal(daysOn(g, 'd20261201', 'd20270131'), spanDays('d20261201', 'd20270131'), g);
  assert.equal(daysOn('password', null, null), 0); assert.equal(daysOn('gone', 'd20261201', 'd20261210'), 10, 'a daily no longer listed: the plain span');
});

test('… the same as the schedule itself, day by day, for every pair from its games\' first day to a year on (both clock changes, the year end, February)', () => {
  const sched = { drop: { from: 'd20261114' }, jaywalk: { from: 'd20261117' } };   // (the owner's /admin go-lives)
  const FIRST = { coastclear: 'd20261108', glow: 'd20261210', drop: 'd20261114', sideways: 'd20261214', highrise: 'd20261122', breach: 'd20261221', borderline: 'd20261228', jaywalk: 'd20261117' };
  for (const p of ALT_PAIRS) for (const g of p.games) {
    let n = 0;
    for (const d of days(FIRST[g], 'd20271231')) {
      const a = altPlays(g, d);
      if (a === null ? oldGamesOn(p, d, dailyRows(), sched).includes(g) : a) n++;
      assert.equal(daysOn(g, FIRST[g], d), n, `${g} to ${d}`);
    }
  }
});

test('A PLAYER WHO NEVER MISSES A DAY: every daily\'s ALL TIME = their real average — also across the old weekdays and the switch', () => {
  for (const [g, from] of [['coastclear', 'd20261201'], ['glow', 'd20261210'], ['drop', 'd20261201'], ['sideways', 'd20261214'], ['highrise', 'd20261201'], ['breach', 'd20261221'], ['borderline', 'd20261228'], ['jaywalk', 'd20261201'], ['password', 'd20261201'], ['freefall', 'd20261201']]) {
    let n = 0;
    const list = days(from, 'd20270131').filter(d => { const k = daysOn(g, from, d), on = k > n; n = k; return on; });
    const v = board(run(g, list), `daily-${g}`);
    assert.equal(v.avg, 80, g); assert.equal(v.all, 8000, g); assert.equal(v.days, list.length, g);
  }
});

test('SKIPPING A DAY IT WAS ON STILL COUNTS 0; the other game\'s days never do', () => {
  const on = days('d20261221', 'd20270115').filter(d => altPlays('glow', d));   // 13 GLOW WORDS days
  assert.equal(on.length, 13);
  const v = board(run('glow', on.filter((_, i) => i !== 5)), 'daily-glow');
  assert.equal(v.all, Math.round((12 * 80 * 100) / 13), '12 played of the 13 it was on');
  assert.ok(v.all < board(run('glow', on), 'daily-glow').all, 'skipping never helps');
  assert.ok(board(run('glow', on, d => (d === on[5] ? 10 : 80)), 'daily-glow').all > v.all, 'a bad day played beats a day skipped');
});

test('UNCHANGED: the overall DAILIES average (every day in between), the points themselves, the every-day dailies, the ranked-from rule', () => {
  const all = days('d20261221', 'd20270109'), on = all.filter(d => altPlays('glow', d));
  const dp = run('glow', on), was = structuredClone(dp);
  const V = overallValues({ dp }, at('d20270109'));
  assert.deepEqual(dp, was, 'nothing stored moves');
  assert.equal(V.daily.all, Math.round((on.length * 80 * 100) / spanDays(on[0], on.at(-1))), 'DAILIES: a skipped day = 0, every day');
  const pw = run('password', all.filter((_, i) => i !== 3));
  assert.equal(board(pw, 'daily-password').all, Math.round((19 * 80 * 100) / 20));
  assert.equal(board(run('glow', on.slice(0, 9)), 'daily-glow').all, null, '9 days played: not ranked yet');
  assert.equal(board(run('glow', on.slice(0, 9)), 'daily-glow').avg, 80, '… the average known');
});
