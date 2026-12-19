// THE DAILIES — PLACE BONUS (the owner, Dec 18–19 — docs/games/plan.md "THE DAILIES — PLACE BONUS + NO CAP"; the pass log:
// docs/games/passes/place-bonus.md). The PURE half: js/core/daily-points.js#placesOf / #placeStep / #bonusOf + THE RACE's day total
// (weekly.js#raceDays) + THE POINTS BREAKDOWN (week-points.js#pointsOf). The server's settle: tests/integration/daily-places.test.mjs (emulators).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { placesOf, placeStep, bonusOf, PLACE_BONUS, PLACE_MIN, PLACE_FROM, RESCORE_DAY, pointsStep, pointsValues, pointsFromRecords, dailyPoints } from '../js/core/daily-points.js';
import { raceDays, raceTotal, raceOf, weekPaths, daysOfWeek } from '../js/core/weekly.js';
import { pointsOf, addsUp } from '../js/core/week-points.js';

const WK = 'w20261221', DAYS = daysOfWeek(WK);
const rows = (...k) => k.map(x => ({ k: x }));

test('THE PLACES: 1st +15 · 2nd +10 · 3rd +5 — 1st from 2 players, 2nd from 3, 3rd from 4; from RESCORE_DAY only', () => {
  assert.deepEqual([...PLACE_BONUS], [15, 10, 5]);
  assert.deepEqual([...PLACE_MIN], [2, 3, 4]);
  assert.equal(PLACE_FROM, RESCORE_DAY);
  const d = DAYS[0];
  assert.deepEqual(placesOf(rows('a'), d), {}, 'alone = no place');
  assert.deepEqual(placesOf(rows('a', 'b'), d), { a: { n: 1, p: 15 } }, 'two players: 1st only');
  assert.deepEqual(placesOf(rows('a', 'b', 'c'), d), { a: { n: 1, p: 15 }, b: { n: 2, p: 10 } }, 'three: 1st + 2nd');
  assert.deepEqual(placesOf(rows('a', 'b', 'c', 'd', 'e'), d), { a: { n: 1, p: 15 }, b: { n: 2, p: 10 }, c: { n: 3, p: 5 } }, 'four and more: all three');
  assert.deepEqual(placesOf(rows('a', 'b', 'c', 'd'), 'd20261220'), {}, 'a day before the line has no places');
  assert.deepEqual(placesOf([], d), {});
  assert.deepEqual(placesOf(rows('b', 'a', 'c'), d), { b: { n: 1, p: 15 }, a: { n: 2, p: 10 } }, 'the board\'s own order (its tie-breaks already in it) — never re-sorted here');
});

test('placeStep SETS a place (idempotent), moves it, takes it off; a day the stats do not keep = nothing', () => {
  let dp = pointsStep(null, { game: 'password', day: DAYS[0], pts: 92 });
  const a = placeStep(dp, { game: 'password', day: DAYS[0], pl: { n: 1, p: 15 } });
  assert.deepEqual(a.d[DAYS[0]].pb, { password: { n: 1, p: 15 } });
  assert.equal(placeStep(a, { game: 'password', day: DAYS[0], pl: { n: 1, p: 15 } }), null, 'twice = no change');
  const b = placeStep(a, { game: 'password', day: DAYS[0], pl: { n: 2, p: 10 } });
  assert.deepEqual(b.d[DAYS[0]].pb, { password: { n: 2, p: 10 } }, 'a re-settle moves it');
  const c = placeStep(b, { game: 'password', day: DAYS[0], pl: null });
  assert.equal(c.d[DAYS[0]].pb, undefined, 'taken off');
  assert.equal(placeStep(c, { game: 'password', day: DAYS[0], pl: null }), null);
  assert.equal(placeStep(dp, { game: 'password', day: DAYS[3], pl: { n: 1, p: 15 } }), null, 'not played that day: never a place');
  assert.equal(dp.d[DAYS[0]].t, 92, 'the day\'s own points untouched');
  assert.equal(bonusOf(b.d[DAYS[0]]), 10);
});

/** a player's week: [day index, { game: pts }, places?] */
function week(spec) {
  let dp = null;
  for (const [i, g, pb] of spec) {
    for (const [game, pts] of Object.entries(g)) dp = pointsStep(dp, { game, day: DAYS[i], pts });
    for (const [game, pl] of Object.entries(pb || {})) dp = placeStep(dp, { game, day: DAYS[i], pl }) || dp;
  }
  return dp;
}

test('THE RACE ONLY: the day total takes the places — never the daily\'s own board, ALL TIME, the week\'s SUM', () => {
  const dp = week([[0, { password: 92, jaywalk: 70 }, { password: { n: 1, p: 15 } }], [1, { password: 60 }]]);
  const D = raceDays(dp, WK);
  assert.equal(D[DAYS[0]].t, 92 + 70 + 15, 'THE RACE\'s day = its dailies + its place');
  assert.equal(raceTotal(dp, WK).t, 92 + 70 + 15 + 60);
  assert.equal(raceTotal(dp, WK, 'password').t, 92 + 60, 'THE BOARD\'s PASSWORD board: its own points only');
  assert.equal(raceDays(dp, WK, 'password')[DAYS[0]].t, 92);
  assert.equal(dp.w[WK].t, 92 + 70 + 60, 'the week\'s SUM (the dailies) untouched');
  assert.equal(dp.a.t, 92 + 70 + 60, 'ALL TIME untouched');
  assert.equal(pointsValues(dp, 'password').weeks[WK], 152, 'the daily\'s week untouched');
  const copy = weekPaths('p1', dp, WK)[`week/${WK}/r/p1`];
  assert.equal(copy.t, 92 + 70 + 15 + 60, 'THE RACE\'s copy carries it');
  assert.equal(copy.d[DAYS[0]].t, 177);
});

test('BEST 5 OF 7 drops WHOLE days — their places with them; a place can lift a day into the five', () => {
  // seven days of 50, Monday + Tuesday 40 + a 1st (55): the two 50-days dropped instead
  const spec = DAYS.map((_, i) => [i, { password: i < 2 ? 40 : 50 }, i < 2 ? { password: { n: 1, p: 15 } } : null]);
  const dp = week(spec);
  assert.equal(raceTotal(dp, WK).t, 55 + 55 + 50 * 3, 'the two days with a place counted');
  const b = pointsOf(dp, WK, { games: ['password'] });
  assert.equal(b.bonus, 30); assert.equal(b.games[0].p, 40 * 2 + 50 * 5);
  assert.equal(b.drop.n, 2); assert.equal(b.drop.t, 100);
  assert.ok(addsUp(b), 'dailies + the bonus − the dropped = the TOTAL');
  // a day with a place that is still dropped: its place goes with it
  const dp2 = week([[0, { password: 20 }, { password: { n: 3, p: 5 } }], ...[1, 2, 3, 4, 5, 6].map(i => [i, { password: 80 }])]);
  const b2 = pointsOf(dp2, WK, { games: ['password'] });
  assert.equal(b2.total, 400); assert.equal(b2.drop.t, 80 + 25, 'Monday (20 + its 5) + the lower of the rest');
  assert.ok(addsUp(b2));
});

test('THE POINTS BREAKDOWN: each day\'s places for TAP A DAY ("1ST · THE PASSWORD +15"), the week\'s PLACE BONUS row; nothing on a week without', () => {
  const dp = week([[0, { password: 92, jaywalk: 70, freefall: 60 }, { jaywalk: { n: 3, p: 5 }, password: { n: 1, p: 15 } }], [2, { password: 44 }]]);
  const b = pointsOf(dp, WK, { games: ['password', 'jaywalk', 'freefall'] });
  assert.deepEqual(b.days[0].b, [{ id: 'password', n: 1, p: 15 }, { id: 'jaywalk', n: 3, p: 5 }], 'the tickets\' order');
  assert.equal(b.days[0].t, 92 + 70 + 60 + 20);
  assert.equal(b.days[0].bt, 20, 'the day\'s places summed by the server (the sheet\'s PLACE BONUS row on TAP A DAY)');
  assert.equal(b.days[2].b, undefined);
  assert.equal(b.bonus, 20);
  assert.equal(b.other, undefined, 'the places are named — never "earlier dailies"');
  assert.ok(addsUp(b));
  const none = pointsOf(week([[0, { password: 92 }]]), WK, { games: ['password'] });
  assert.equal(none.bonus, undefined); assert.ok(addsUp(none));
  assert.equal(addsUp({ ...b, days: b.days.map((x, i) => (i === 0 ? { ...x, t: x.t + 1 } : x)) }), false, 'a day that is not its dailies + its places fails the check');
});

test('THE BACK-FILL keeps a scored day\'s stored points + its places (a point once earned never moves)', () => {
  const day = DAYS[0];
  const daily = { password: { [day]: { r: { p1: 9 } } }, jaywalk: { [day]: { r: { p1: 200 * 1e5 } } } };
  const kept = { [day]: { g: { password: 61 }, t: 61, pb: { password: { n: 1, p: 15 } } } };
  const dp = pointsFromRecords(daily, 'p1', kept);
  assert.equal(dp.d[day].g.password, 61, 'THE PASSWORD\'s stored points (its time step) — not re-scored without the time');
  assert.equal(dp.d[day].g.jaywalk, dailyPoints('jaywalk', 200 * 1e5, day), 'a day + game not kept: from the record');
  assert.deepEqual(dp.d[day].pb, { password: { n: 1, p: 15 } });
  assert.equal(pointsFromRecords(daily, 'p1').d[day].g.password, dailyPoints('password', 9, day), 'no stats: from the records (as before)');
});

test('THE SERVER: the settle before the crowning on every carry; a late finish / a raise / a release re-settles; DON\'T COUNT re-settles the week', () => {
  const D = readFileSync(new URL('../api/daily.js', import.meta.url), 'utf8');
  const chains = D.match(/closeDays\(\{ games: todaysDailies\(\), now \}\)[^\n]*/g) || [];
  assert.equal(chains.length, 2, 'start + today');
  for (const c of chains) assert.match(c, /sweepRuns[\s\S]*settleDays[\s\S]*crownWeek/, 'close → sweep → settle → crown');
  assert.match(D, /await settleDays\(\{ games: todaysDailies\(\), now \}\)[^\n]*\n\s*await crownWeek\(\{ now \}\)/, 'the week tab: settle, then crown');
  assert.equal((D.match(/await resettleDay\(\{ game: cart\.id, day, now \}\)/g) || []).length, 2, 'finishRun (a run that crossed 4 am) + raiseRun (a raise / THE RELEASE)');
  const A = readFileSync(new URL('../api/admin.js', import.meta.url), 'utf8');
  assert.match(A, /resettleWeek\(\{ games, now \}\)[\s\S]{0,200}recrownFor\(pid, now\)/, 'DON\'T COUNT: the week re-settled before the champion is decided afresh');
  const P = readFileSync(new URL('../api/_lib/daily-places.js', import.meta.url), 'utf8');
  assert.match(P, /ensureTop\(cart, base/, 'the places = the day\'s kept top (THE ONE ORDER)');
  assert.match(P, /dropFlagged\(rows, nc\)/, 'DON\'T COUNT out');
  assert.match(P, /placeStep\(cur, \{ game, day, pl: places\[pid\] \|\| null \}\)/, 'every place SET, never added');
  assert.doesNotMatch(P, /\bxp\b|payXp|\/db\b|lb\//, 'never XP, DAILY BEST or a board row');
});
