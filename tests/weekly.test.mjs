// THIS WEEK (the owner, Nov 29 — js/core/weekly.js, PURE): the RACE totals + their time, each daily's week, the crowning, the backfill; the not-counting
// reason; the wiring (one transaction, the rules, the lazy tab). Fixed days throughout (2026) — never the clock.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pointsStep, weekOfDay, POINT_DAILIES } from '../js/core/daily-points.js';
import { pointsRaise, BEST_RULES } from '../js/core/daily-best.js';
import { weekKey, turnAt } from '../js/core/week.js';
import { streakDay } from '../js/core/streak.js';
import { weekStep, weekPaths, weekBetter, weekBack, daysOfWeek, raceRows, bestRows, topAndMe, crownStep, weekFill, WEEK_FROM, KEEP_WEEKS } from '../js/core/weekly.js';
import { ticketState, gatedWhy, BEING_CHECKED, COUNTS_FROM_TOMORROW } from '../js/daily/today-logic.js';
import { weekLabel, youLine, RACE_LINE } from '../js/daily/week-text.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const WK = 'w20261130', MON = 'd20261130', TUE = 'd20261201';
/** one counted finish into a player's points + week, as api/daily.js#finishRun does */
const fin = (dp, game, day, pts, score, now, extra) => { const d1 = pointsStep(dp, { game, day, pts }); return weekStep(dp, d1, { game, day, score, now, extra }) || d1 || dp; };
/** a better later try, as #raiseRun does */
const raise = (dp, game, day, pts, score, now) => { const d1 = pointsRaise(dp, { game, day, pts }) || dp; return weekStep(dp, d1, { game, day, score, now }) || d1; };

test('THE WEEK: Mon–Sun on the 4 am Eastern day line — Monday 3:59 am is still LAST week, 4:00 am is this one (summer + winter); the keys walk across months', () => {
  for (const mon of ['d20261130', 'd20261109', 'd20260706', 'd20270315']) {
    const t = turnAt(mon), wk = `w${mon.slice(1)}`;
    assert.equal(weekKey(t), wk);
    assert.equal(weekKey(t - 1), weekBack(wk));
    assert.equal(weekOfDay(streakDay(t)), wk);
    assert.equal(weekOfDay(streakDay(t - 1)), weekBack(wk), 'Sunday night’s run (to 3:59 am) is last week’s');
  }
  assert.deepEqual(daysOfWeek(WK), ['d20261130', 'd20261201', 'd20261202', 'd20261203', 'd20261204', 'd20261205', 'd20261206']);
  assert.equal(weekBack('w20270104'), 'w20261228'); assert.equal(weekBack(WK, 3), 'w20261109');
  assert.equal(weekKey(turnAt(WEEK_FROM.replace('w', 'd'))), WEEK_FROM, 'WEEK_FROM is a Monday');
});

test('THE RACE: the points add up over the dailies + the days; `at` = when THIS total was reached; a repeat moves nothing', () => {
  let dp = fin(null, 'password', MON, 80, 7, 1000);
  dp = fin(dp, 'freefall', MON, 60, 84e5, 2000);
  dp = fin(dp, 'password', TUE, 100, 2, 3000);
  assert.deepEqual([dp.w[WK].t, dp.w[WK].at], [240, 3000]);
  assert.equal(pointsStep(dp, { game: 'password', day: TUE, pts: 100 }), null, 'the same day + game again: no points');
  assert.equal(weekStep(dp, dp, { game: 'password', day: TUE, score: 2, now: 9000 }), null, '… and no new time');
  assert.deepEqual(weekPaths('pa', dp, WK)[`week/${WK}/r/pa`], { t: 240, at: 3000 });
  assert.deepEqual(weekPaths('pa', dp, 'w20261123'), {}, 'a week with nothing writes nothing');
});

test('A BETTER LATER TRY adds ONLY THE DIFFERENCE (and moves the time); a better score worth no more points still is the week’s best, the time kept', () => {
  let dp = fin(null, 'jaywalk', MON, 50, 90e5 + 10, 1000);
  dp = raise(dp, 'jaywalk', MON, 70, 170e5 + 10, 5000);
  assert.deepEqual([dp.w[WK].t, dp.w[WK].at, dp.w[WK].b.jaywalk], [70, 5000, { s: 170e5 + 10, at: 5000 }]);
  dp = raise(dp, 'jaywalk', MON, 70, 170e5 + 99, 6000);   // (the earlier tick: the same points)
  assert.deepEqual([dp.w[WK].t, dp.w[WK].at, dp.w[WK].b.jaywalk.s], [70, 5000, 170e5 + 99]);
});

test('AN HONEST TRY that swaps a HELD day’s claim: the held one never touched the week (no points), the honest one enters with its FULL points', () => {
  let dp = fin(null, 'freefall', MON, 40, 50e5, 1000);
  // (the held try: `points` null — api/daily.js never calls the week's step; then the honest one lands as the day's first counted result)
  dp = fin(dp, 'freefall', TUE, 73, 100e5, 8000);
  assert.deepEqual([dp.w[WK].t, dp.w[WK].at, dp.w[WK].b.freefall.s], [113, 8000, 100e5]);
  const D = read('api/daily.js');
  assert.match(D, /const wdp = points != null \? weekStep\(cur && cur\.dp, res\.next\.dp, \{ game: cart\.id, day, score: kept, now, extra \}\) : null;/, 'finishRun: a COUNTED result only, inside the stats transaction');
  assert.match(D, /const wdp = pts != null \? weekStep\(cur0\.dp, changed \? nx\.dp : cur0\.dp, \{ game: cart\.id, day, score: kept, now: at, extra: null, late: !!release \}\) : null;/, 'raiseRun the same (THE RELEASE: at the time the run finished)');
  assert.match(D, /const points = counts \? dailyPoints\(cart\.id, kept\) : null;/); assert.match(D, /const pts = counts \? dailyPoints\(cart\.id, kept\) : null, /);
});

test('TIES = whoever reached the total FIRST; an unknown time loses a tie; DON’T COUNT out (the viewer’s own row stays)', () => {
  const node = { pa: { t: 200, at: 50 }, pb: { t: 200, at: 20 }, pc: { t: 200, at: 0 }, pd: { t: 260, at: 90 }, pe: { t: 0 } };
  assert.deepEqual(raceRows(node).map(r => [r.k, r.rank]), [['pd', 1], ['pb', 2], ['pa', 3], ['pc', 4]]);
  assert.deepEqual(raceRows(node, { out: new Set(['pd', 'pa']) }).map(r => r.k), ['pb', 'pc']);
  assert.deepEqual(raceRows(node, { out: new Set(['pd']), keep: 'pd' })[0], { k: 'pd', t: 260, at: 90, rank: 1 });
  const rows = Array.from({ length: 14 }, (_, i) => ({ k: `p${i}`, rank: i + 1 }));
  assert.deepEqual(topAndMe(rows, 'p13'), { rows: rows.slice(0, 10), me: rows[13] });
  assert.equal(topAndMe(rows, 'p9').me, null);
});

test('EACH DAILY’S WEEK: its own measure — guesses + the clock LOW, time / lanes / floors HIGH; a lockout + CAUGHT last; a tie keeps the earlier; every points daily has a rule', () => {
  for (const g of POINT_DAILIES) assert.ok(BEST_RULES[g], `${g} has a rule`);
  assert.ok(weekBetter('password', 4, 6) && !weekBetter('password', 6, 4) && weekBetter('password', 12, 106), 'guesses: fewer; cracked beats locked out');
  assert.ok(weekBetter('coastclear', 60, 90) && weekBetter('coastclear', 900, 10002));
  for (const g of ['drop', 'jaywalk', 'highrise', 'freefall']) assert.ok(weekBetter(g, 5e6, 4e6) && !weekBetter(g, 4e6, 5e6), g);
  assert.ok(!weekBetter('freefall', 5, 5), 'a tie is not better');
  let dp = fin(null, 'coastclear', MON, 90, 71, 1000, { sp: 2 });
  dp = fin(dp, 'coastclear', TUE, 60, 140, 2000, { sp: 0 });
  assert.deepEqual(dp.w[WK].b.coastclear, { s: 71, at: 1000, e: { sp: 2 } }, 'the best of the week + ITS spots');
  assert.deepEqual(bestRows('password', { a: { s: 206, at: 1 }, b: { s: 4, at: 9 }, c: { s: 4, at: 3 } }).map(r => r.k), ['c', 'b', 'a']);
  assert.deepEqual(bestRows('nothing', { a: { s: 1 } }), [], 'a daily with no rule: no board');
});

test('the two newest weeks stay on the stats; a Sunday run finishing on Monday lands on ITS week', () => {
  let dp = fin(null, 'password', 'd20261122', 80, 6, 1);
  dp = fin(dp, 'password', 'd20261129', 80, 6, 2);
  dp = fin(dp, 'password', 'd20261130', 90, 4, 3);
  dp = fin(dp, 'freefall', 'd20261129', 50, 50e5, 4);   // (crossed 4 am)
  assert.deepEqual(Object.keys(dp.w).sort(), ['w20261123', 'w20261130']);
  assert.deepEqual([dp.w.w20261123.t, dp.w.w20261123.at, dp.w.w20261130.t], [130, 4, 90]);
});

test('THE CROWNING: one a week, idempotent; two phones = one; nobody played = no record (the old champion’s week is over); the owner’s flag decides it afresh', () => {
  const A = { pid: 'pa', id: 'aaaa', t: 400 }, B = { pid: 'pb', id: 'bbbb', t: 380 };
  const r1 = crownStep(null, { wk: 'w20261116', win: A, now: 7 });
  assert.deepEqual(r1, { pid: 'pa', pub: { id: 'aaaa', week: 'w20261116', pts: 400, at: 7 } });
  assert.deepEqual(Object.keys(r1.pub).sort(), ['at', 'id', 'pts', 'week'], 'the public part: a BOARD id, never a pid');
  assert.equal(crownStep(r1, { wk: 'w20261116', win: B, now: 9 }), undefined, 'the second phone changes nothing');
  assert.equal(crownStep(r1, { wk: 'w20261109', win: B, now: 9 }), undefined, 'never an older week over a newer one');
  assert.equal(crownStep(r1, { wk: 'w20261123', win: B, now: 9 }).pid, 'pb', 'the next Monday');
  assert.equal(crownStep(r1, { wk: 'w20261123', win: null, now: 9 }), null, 'nobody played: no record that week');
  assert.equal(crownStep(null, { wk: 'w20261123', win: null, now: 9 }), null);
  assert.deepEqual(crownStep(r1, { wk: 'w20261116', win: B, now: 12, force: true }).pub, { id: 'bbbb', week: 'w20261116', pts: 380, at: 12 }, 'DON’T COUNT on the champion: second place');
  assert.equal(crownStep(r1, { wk: 'w20261116', win: A, now: 12, force: true }), undefined, 'the same champion: untouched');
  const W = read('api/_lib/week.js');
  assert.match(W, /ref\('progress\/champion'\)\.transaction\(c => crownStep\(c, \{ wk, win, now, force \}\)\)/);
  assert.match(W, /const rows = raceRows\(r, \{ out: nc \}\);/, 'DON’T COUNT never wins');
  assert.match(W, /if \(wk < WEEK_FROM && !\(await val\(`week\/\$\{wk\}\/full`\)\)\) return null;/, 'never a champion from half a week');
  assert.match(read('api/admin.js'), /await recrownFor\(pid, now\)/);
  assert.match(read('api/daily.js'), /sweepRuns\(\{ games, now, settle: settleRun \}\)\)\.then\(\(\) => crownWeek\(\{ now \}\)\)/, 'after the day’s close + its sweep');
});

test('THE BACKFILL: the total from the kept days, the latest known finish as its time, the bests by each rule; twice = once; a live week is never lowered', () => {
  let dp = null;
  for (const [g, d, p] of [['password', MON, 80], ['freefall', MON, 60], ['password', TUE, 100], ['password', 'd20261128', 40]]) dp = pointsStep(dp, { game: g, day: d, pts: p });
  const recs = { password: { [MON]: { s: 6, at: 500 }, [TUE]: { s: 2, at: 900 } }, freefall: { [MON]: { s: 84e5, at: 700, e: { x: 1 } } } };
  const f = weekFill(dp, WK, recs);
  assert.deepEqual([f.t, f.unknown, f.dp.w[WK].at, f.dp.w[WK].b.password, f.dp.w[WK].b.freefall], [240, false, 900, { s: 2, at: 900 }, { s: 84e5, at: 700, e: { x: 1 } }]);
  assert.equal(weekFill(f.dp, WK, recs).dp, null, 'the second run writes nothing');
  assert.equal(weekFill(dp, 'w20261123', { password: { d20261128: { s: 8 } } }).unknown, true, 'no finish time kept: said so');
  assert.deepEqual(weekFill(null, WK, {}), { dp: null, t: 0, unknown: false });
  const live = { ...f.dp, w: { ...f.dp.w, [WK]: { ...f.dp.w[WK], at: 5555, b: { password: { s: 1, at: 5 } } } } };
  const g2 = weekFill(live, WK, recs);
  assert.deepEqual([g2.dp.w[WK].at, g2.dp.w[WK].b.password.s, g2.dp.w[WK].b.freefall.s], [5555, 1, 84e5], 'a stored time + a better stored best stay');
  assert.ok(KEEP_WEEKS >= 3);
});

test('THE NOT-COUNTING REASON: the server’s word on the ticket — held → BEING CHECKED · new → COUNTS FROM TOMORROW; an old boolean = new (with the old `checked` = held)', () => {
  const T = g => ticketState({ day: MON, mine: { highrise: 84e8 }, gated: { highrise: g } }, { id: 'highrise' }).line.text;
  assert.equal(T('held'), BEING_CHECKED); assert.equal(BEING_CHECKED, 'YOUR SCORE IS BEING CHECKED');
  assert.equal(T('new'), COUNTS_FROM_TOMORROW); assert.equal(COUNTS_FROM_TOMORROW, 'COUNTS FROM TOMORROW');
  assert.equal(T(true), COUNTS_FROM_TOMORROW);
  assert.equal(gatedWhy({ gated: { x: true }, checked: { x: true } }, 'x'), 'held');
  assert.equal(gatedWhy({ gated: {} }, 'x'), null); assert.equal(gatedWhy(null, 'x'), null);
  const D = read('api/daily.js');
  assert.match(D, /gated\[g\] = xg === 1 \? 'new' : 'held';/);
  assert.match(D, /: \{ \[`\$\{base\}\/x\/\$\{pid\}`\]: held && !preReset \? 2 : 1 \}\)/, 'held wins if both');
  assert.match(read('js/daily/today.js'), /\[id\]: extra\.held \? 'held' : 'new'/);
});

test('THE TAB: its words; lazy (never the boot); the rules: the champion’s public part alone is readable, the weeks server-only; DURABLE in the backup', () => {
  assert.equal(weekLabel('w20261117'), 'NOV 17 – 23'); assert.equal(weekLabel('w20261130'), 'NOV 30 – DEC 6'); assert.equal(weekLabel('x'), '');
  assert.equal(youLine({ rank: 3 }), 'YOU 3RD'); assert.equal(youLine({ rank: 11 }), 'YOU 11TH'); assert.equal(youLine(null), 'NOT PLAYED');
  assert.equal(RACE_LINE, 'MONDAY – SUNDAY · RESETS MONDAY 4 AM');
  const R = JSON.parse(read('database.rules.json')).rules;
  assert.deepEqual(R.progress, { champion: { pub: { '.read': 'auth != null', '.write': false } } });
  assert.deepEqual(R.week, { '.read': false, '.write': false });
  assert.match(read('api/_lib/backup-pure.js'), /'ffheld', 'week'\]/);
  assert.match(read('js/screens/daily.js'), /lazyImport\(import\('\.\.\/daily\/week-tab\.js'\), '\.\.\/daily\/week-tab\.js'\)/);
  assert.doesNotMatch(read('js/screens/daily.js'), /^import .*week-tab/m);
});

test('EVERY DAILY ENDS THE SAME: SHARE, then BACK TO THE DAILIES (THE DROP’s bar: a compact BACK)', () => {
  assert.match(read('js/daily/end.js'), /h\('div\.dy-endfoot',\s*tubeButton\('SHARE', \{ kind: 'secondary', block: true[\s\S]{0,220}onBack \? backToDailies\(\(\) => onBack\(true\)\) : null\)/);
  for (const g of ['password', 'coastclear']) assert.match(read(`js/games/${g}/view.js`), /endActions\('(pw|cc)', \{ onShare: \(\) => share\(\), onBack: st && st\.onBack/);
  assert.match(read('js/games/drop/view.js'), /onClick: \(\) => onBack\(true\) \}\); kids\.push\(els\.back\)/);
  for (const g of ['jaywalk', 'highrise', 'freefall']) assert.match(read(`js/games/${g}/daily-run.js`), /foot\.replaceChildren\(\.\.\.\[share, tubeButton\('BACK TO THE DAILIES', \{ kind: 'main', block: true/);
  assert.match(read('css/daily.css'), /\.dy-rank\.dy-gold::after, \.dy-jw-note\.dy-gold::after \{[^}]*height: 2px/);
});
