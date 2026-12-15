// THE POINTS BREAKDOWN (THE PLAYERS' PASS — the owner, Dec 15; js/core/week-points.js, PURE): a RACE row's player by daily + by day. THE RULE CHECK:
// the daily rows − the dropped days = the TOTAL = THE RACE's own number (weekly.js#raceTotal), always — a 7-day week with two drops, a 5-day week, a
// 3-day week, a paired daily, a released day (a held run counted later), a raised try. The weeks are built through the SAME steps a finish uses
// (daily-points.js#pointsStep + weekly.js#weekStep), never by hand. Fixed days (2026) — never the clock.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pointsStep, dailyPoints } from '../js/core/daily-points.js';
import { pointsRaise } from '../js/core/daily-best.js';
import { weekStep, raceTotal, daysOfWeek, weekPaths } from '../js/core/weekly.js';
import { pointsOf, addsUp, dropLine } from '../js/core/week-points.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const WK = 'w20261214', DAYS = daysOfWeek(WK), T0 = Date.UTC(2026, 11, 14, 12);
/** one counted finish into a player's points + week, as api/daily.js#finishRun does (the points from the SAME dailyPoints) */
const fin = (dp, game, day, score, now, late = false) => { const d1 = pointsStep(dp, { game, day, pts: dailyPoints(game, score) }); return weekStep(dp, d1, { game, day, score, now, late }) || d1 || dp; };
const raise = (dp, game, day, score, now) => { const d1 = pointsRaise(dp, { game, day, pts: dailyPoints(game, score) }) || dp; return weekStep(dp, d1, { game, day, score, now }) || d1; };
const GAMES = ['password', 'coastclear', 'glow', 'drop', 'sideways', 'jaywalk', 'highrise', 'freefall'];
const at = i => T0 + i * 864e5;

test('a 7-day week, two days dropped: each daily over the WHOLE week, the two lowest DAYS dimmed, the TOTAL = THE RACE’s number', () => {
  let dp = null;
  // (each day: THE PASSWORD + one more — day totals of very different sizes, so the two lowest days are plain)
  const pw = [2, 12, 4, 206, 3, 8, 5], ff = [180e5, null, 90e5, 10e5, 150e5, null, 60e5];
  DAYS.forEach((d, i) => { dp = fin(dp, 'password', d, pw[i], at(i)); if (ff[i] != null) dp = fin(dp, 'freefall', d, ff[i] + 99999 - 3000, at(i) + 60e3); });
  const b = pointsOf(dp, WK, { games: GAMES });
  assert.ok(addsUp(b), JSON.stringify(b));
  assert.equal(b.total, raceTotal(dp, WK).t, 'the TOTAL = THE RACE’s number');
  assert.equal(b.days.length, 7);
  assert.equal(b.days.filter(x => x.c).length, 5);
  assert.equal(b.drop.n, 2);
  const lows = [...b.days].sort((x, y) => x.t - y.t).slice(0, 2).map(x => x.d).sort();
  assert.deepEqual(b.days.filter(x => !x.c).map(x => x.d).sort(), lows, 'the two LOWEST days are the dropped ones');
  const P = id => b.games.find(g => g.id === id).p;
  assert.equal(P('password'), pw.reduce((a, s) => a + dailyPoints('password', s), 0), 'THE PASSWORD over the WHOLE week (dropped days in)');
  assert.equal(P('freefall'), ff.filter(Boolean).reduce((a, s) => a + dailyPoints('freefall', s + 99999 - 3000), 0));
  assert.equal(P('coastclear'), null, 'a daily not played this week = null (the sheet’s "—")');
  assert.deepEqual(b.games.map(g => g.id), GAMES, 'the tickets’ order, every daily a row');
  assert.equal(dropLine(b.drop.n), '2 LOWEST DAYS DROPPED');
  // (THE RACE's copy is written from the same stats: the row's number = the sheet's)
  assert.equal(weekPaths('p1', dp, WK)[`week/${WK}/r/p1`].t, b.total);
});

test('a 6-day week: ONE day dropped ("1 LOWEST DAY DROPPED"); equal totals → the LATER day is the one dropped', () => {
  let dp = null;
  [5, 5, 5, 5, 5, 5].forEach((s, i) => { dp = fin(dp, 'password', DAYS[i], s, at(i)); });
  const b = pointsOf(dp, WK, { games: GAMES });
  assert.ok(addsUp(b));
  assert.deepEqual([b.drop.n, dropLine(b.drop.n)], [1, '1 LOWEST DAY DROPPED']);
  assert.equal(b.days.find(x => x.t > 0 && !x.c).d, DAYS[5], 'six equal days: Saturday (the later one) dropped');
  assert.equal(b.total, raceTotal(dp, WK).t);
});

test('a 5-day week and a 3-day week: nothing dropped, no drop line; today + the days to come empty', () => {
  for (const n of [5, 3]) {
    let dp = null;
    for (let i = 0; i < n; i++) dp = fin(dp, 'coastclear', DAYS[i], 60 + i * 30, at(i));
    const b = pointsOf(dp, WK, { games: GAMES });
    assert.ok(addsUp(b));
    assert.deepEqual([b.drop.n, b.drop.t, dropLine(b.drop.n)], [0, 0, '']);
    assert.equal(b.days.filter(x => x.t > 0).length, n);
    assert.ok(b.days.slice(n).every(x => x.t === 0 && !x.c), 'the days not played: empty');
    assert.equal(b.total, raceTotal(dp, WK).t);
  }
});

test('a PAIRED daily (COAST CLEAR / GLOW WORDS, SIDEWAYS / THE DROP): a row each, never merged — and a released day + a raised try add up', () => {
  let dp = null;
  dp = fin(dp, 'coastclear', DAYS[0], 70, at(0));
  dp = fin(dp, 'glow', DAYS[1], 20e7 + 1e4 * 9 + 32, at(1));
  dp = fin(dp, 'sideways', DAYS[2], 40e4 + 2, at(2));
  dp = raise(dp, 'sideways', DAYS[2], 70e4 + 5, at(2) + 3600e3);   // (a better try the same day: the day's points RAISED)
  dp = fin(dp, 'drop', DAYS[3], 2400101, at(3));
  dp = fin(dp, 'coastclear', DAYS[4], 10030, at(4));                // (caught)
  dp = fin(dp, 'drop', DAYS[5], 600101, at(5));
  dp = fin(dp, 'glow', DAYS[6], 9e7 + 1e4 * 4 + 32, at(6) - 5000, true);   // (THE RELEASE: a held run counted later, at its own finish time)
  const b = pointsOf(dp, WK, { games: GAMES });
  assert.ok(addsUp(b), JSON.stringify(b));
  const P = id => b.games.find(g => g.id === id).p;
  assert.equal(P('coastclear'), dailyPoints('coastclear', 70) + dailyPoints('coastclear', 10030));
  assert.equal(P('glow'), dailyPoints('glow', 20e7 + 1e4 * 9 + 32) + dailyPoints('glow', 9e7 + 1e4 * 4 + 32));
  assert.equal(P('sideways'), dailyPoints('sideways', 70e4 + 5), 'the raised try’s points, once');
  assert.equal(P('drop'), dailyPoints('drop', 2400101) + dailyPoints('drop', 600101));
  assert.equal(b.drop.n, 2);
  assert.equal(b.total, raceTotal(dp, WK).t);
});

test('no week yet → every row "—", the days empty, TOTAL 0; a daily outside the list still gets its row (the rows always add up)', () => {
  const b0 = pointsOf(null, WK, { games: GAMES });
  assert.ok(addsUp(b0));
  assert.ok(b0.games.every(g => g.p === null) && b0.days.every(x => x.t === 0) && b0.total === 0);
  let dp = fin(null, 'password', DAYS[0], 3, at(0));
  dp = fin(dp, 'highrise', DAYS[1], 60e8 + 99999, at(1));
  const b = pointsOf(dp, WK, { games: ['password'] });
  assert.deepEqual(b.games.map(g => g.id), ['password', 'highrise']);
  assert.ok(addsUp(b));
});

test('THE WIRING: the server answer is pointsOf + a public face, NEVER a pid; a stranger only by the board id; the call budget is week’s; the phone computes nothing', () => {
  const W = read('api/_lib/week.js'), D = read('api/daily.js'), C = read('js/daily/week-points.js');
  assert.match(W, /export async function pointsView/);
  assert.match(W, /pointsOf\(dp, wk, \{ games \}\)/);
  const body = W.slice(W.indexOf('export async function pointsView'), W.indexOf('/** THE RACE on THE BOARD'));
  assert.match(body, /return \{ week: wk, day: streakDay\(now\), face: pubFace, \.\.\.\(who === pid \? \{ me: 1 \} : \{\}\), \.\.\.b \}/, 'the answer: the face + the numbers, no pid key');
  assert.match(body, /raceShown\(bid, wk, now, nc\)/, 'a stranger only through THE RACE’s shown rows');
  assert.match(W, /raceRows\(R\.r, \{ out: nc \}\)\.slice\(0, RACE_SHOW \+ MARGIN\)/, 'DON’T COUNT out, only the rows a phone can be shown');
  assert.match(body, /pfr && pfr\[String\(target\.pid\)\]/, 'a pid only for YOUR friends');
  assert.doesNotMatch(body, /val\(`week\/\$\{wk\}`\)/, 'never the whole week node');
  assert.match(D, /case 'weekPoints':/);
  assert.match(C, /action: 'weekPoints'/);
  assert.doesNotMatch(C, /raceOf|raceTotal|pointsOf|BEST_DAYS|reduce\(/, 'the phone draws the server’s numbers — it sums nothing');
});
