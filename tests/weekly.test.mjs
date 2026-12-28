// THIS WEEK (the owner, Nov 29 — js/core/weekly.js, PURE): the RACE totals + their time, each daily's week, the crowning, the backfill; the not-counting
// reason; the wiring (one transaction, the rules, the lazy tab). Fixed days throughout (2026) — never the clock.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pointsStep, weekOfDay, POINT_DAILIES } from '../js/core/daily-points.js';
import { pointsRaise, BEST_RULES } from '../js/core/daily-best.js';
import { weekKey, turnAt } from '../js/core/week.js';
import { streakDay } from '../js/core/streak.js';
import { weekStep, weekPaths, weekBetter, weekBack, daysOfWeek, raceRows, bestRows, topAndMe, crownStep, weekFill, seedWeek, raceOf, raceTotal, raceDays, avgOf, avgRows, dailyRows, daysOf, reRank, MEASURE, RANK_DAYS, WEEK_FROM, BEST_FROM, BEST_DAYS, KEEP_WEEKS } from '../js/core/weekly.js';
import { ticketState, gatedWhy, BEING_CHECKED, COUNTS_FROM_TOMORROW } from '../js/daily/today-logic.js';
import { weekLabel, youLine, ofDays, avgLine, avgValue, WEEK_RULES, RACE_LINE } from '../js/daily/week-text.js';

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
  assert.deepEqual(weekPaths('pa', dp, WK)[`week/${WK}/r/pa`], { t: 240, at: 3000, d: { [MON]: { t: 140, at: 2000 }, [TUE]: { t: 100, at: 3000 } } });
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
  assert.match(D, /const points = counts \? dailyPoints\(cart\.id, kept, day, ptk\) : null;/); assert.match(D, /const pts = counts \? dailyPoints\(cart\.id, kept, day, tk\) : null, /);   // (+ the run's verified time — THE PASSWORD'S TIME)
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
  assert.deepEqual(r1, { pid: 'pa', pub: { id: 'aaaa', week: 'w20261116', pts: 400, at: 7 }, log: { w20261116: 'pa' } });
  assert.deepEqual(Object.keys(r1.pub).sort(), ['at', 'id', 'pts', 'week'], 'the public part: a BOARD id, never a pid');
  assert.equal(crownStep(r1, { wk: 'w20261116', win: B, now: 9 }), undefined, 'the second phone changes nothing');
  assert.equal(crownStep(r1, { wk: 'w20261109', win: B, now: 9 }), undefined, 'never an older week over a newer one');
  assert.equal(crownStep(r1, { wk: 'w20261123', win: B, now: 9 }).pid, 'pb', 'the next Monday');
  assert.deepEqual(crownStep(r1, { wk: 'w20261123', win: null, now: 9 }), { log: { w20261116: 'pa' } }, 'nobody played: no record that week (THE CROWN COUNT’s ledger stays)');
  assert.equal(crownStep(null, { wk: 'w20261123', win: null, now: 9 }), null);
  assert.deepEqual(crownStep(r1, { wk: 'w20261116', win: B, now: 12, force: true }).pub, { id: 'bbbb', week: 'w20261116', pts: 380, at: 12 }, 'DON’T COUNT on the champion: second place');
  assert.equal(crownStep(r1, { wk: 'w20261116', win: A, now: 12, force: true }), undefined, 'the same champion: untouched');
  const W = read('api/_lib/week.js');
  assert.match(W, /ref\('progress\/champion'\)\.transaction\(c => crownStep\(c, \{ wk, win, now, force \}\)\)/);
  assert.match(W, /const rows = raceRows\(r, \{ out: nc \}\);/, 'DON’T COUNT never wins');
  assert.match(W, /if \(wk < WEEK_FROM && !\(await val\(`week\/\$\{wk\}\/full`\)\)\) return null;/, 'never a champion from half a week');
  assert.match(read('api/admin.js'), /await recrownFor\(pid, now\)/);
  assert.match(read('api/daily.js'), /sweepRuns\(\{ games: todaysDailies\(\), now, settle: settleRun \}\)\)\.then\(\(\) => settleDays\(\{ games: todaysDailies\(\), now \}\)\.catch\(\(\) => null\)\)\.then\(\(\) => crownWeek\(\{ now \}\)\)/, 'after the day’s close + its sweep (GLOW WORDS DAILY A: every registered daily — THE PAIR\'s other half closes too) + THE PLACE BONUS\'s settle (Sunday\'s places in the week it crowns)');
});

test('THE FINAL RACE (Dec 28): the list is frozen after the waits, right before the winner is decided FROM it; written once; the sheet’s words; the phone’s half is lazy, with the night inks of its own', async () => {
  const W = read('api/_lib/week.js'), crown = W.slice(W.indexOf('export async function crownWeek'), W.indexOf('/** THE CROWN COUNT\'s ledger made whole'));
  assert.ok(crown.indexOf('SETTLE_WAIT_MS') < crown.indexOf('freezeRace('), 'never frozen before the settle wait');
  assert.match(crown, /const win = await winnerOf\(wk, now, await freezeRace\(wk, now, crownedFor\(cur, wk\) \? cur : null\)\);\n\s+const tx = await ref\('progress\/champion'\)\.transaction/, 'the winner out of what was frozen');
  assert.match(W, /ref\(`week\/\$\{wk\}\/fin`\)\.transaction\(c => c \|\| frozen\)/, 'once: whoever was first'); assert.match(W, /return tx\.snapshot\.val\(\);\n\}\n\/\*\* a week's RACE winner/, 'the stored one, never this call’s copy');
  const final = W.slice(W.indexOf('async function finalOf'), W.indexOf('// ---------------------------------------------------------------- THE TAB'));
  assert.doesNotMatch(final, /keep:/, 'a DON’T COUNT viewer never sees himself in it'); assert.match(W, /finKept = \{ wk, at: now, r: fin\.r \};/, 'only the raw list is kept: flags, faces + the champion on every call');
  assert.match(read('api/daily.js'), /case 'weekFinal': return \(await weekLib\(\)\)\.finalView\(\{ pid: await mine\(uid\)/);
  const race = W.slice(W.indexOf('export async function raceView')); assert.doesNotMatch(race, /finalOf|fin:/, '/board without sign-in: unchanged');
  const { wonBy, behind } = await import('../js/daily/week-text.js');
  assert.deepEqual([wonBy(7), wonBy(1), wonBy(0), behind(1197, 1204), behind(1204, 1204)], ['WON BY 7 PTS', 'WON BY 1 PT', 'TIED · GOT THERE FIRST', '7 BEHIND', 'TIED']);
  const T = read('js/daily/week-tab.js'), F = read('js/daily/week-final.js'), C = read('css/daily.css');
  assert.match(T, /lazyImport\(import\('\.\/week-final\.js'\), '\.\/week-final\.js', import\.meta\.url\)/); assert.doesNotMatch(T, /import \{[^}]*\} from '\.\/week-final\.js'/);
  assert.match(T, /openWeekFinal\(\{ week: c\.week, rowEl, dress,/, 'ONE row builder'); assert.doesNotMatch(F, /lb-row|stripFor|weekPoints/, 'no copy of the row; never the points breakdown');
  const own = C.slice(C.indexOf('.sh.dy-wf-sheet {'), C.indexOf('}', C.indexOf('.sh.dy-wf-sheet {'))), night = read('css/board.css').match(/\.bd-race \{[^}]*\}/)[0];
  for (const v of ['--dy-ink', '--dy-dim', '--dy-seg-on', '--dy-seg-glow', '--dy-au', '--dy-au-ink']) { const of = s => (s.match(new RegExp(`${v}: ([^;]+);`)) || [])[1]; assert.ok(of(own) && of(own) === of(night), `${v} = the night value of .bd-race`); }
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
  const live = { ...f.dp, w: { ...f.dp.w, [WK]: { ...f.dp.w[WK], at: 5555, dt: { [MON]: 700, [TUE]: 5555 }, b: { password: { s: 1, at: 5 } } } } };
  const g2 = weekFill(live, WK, recs);
  assert.deepEqual([g2.dp.w[WK].at, g2.dp.w[WK].b.password.s, g2.dp.w[WK].b.freefall.s], [5555, 1, 84e5], 'a stored time + a better stored best stay');
  assert.ok(KEEP_WEEKS >= 3);
});

// ---- BEST 5 OF 7 (THE CHAMPION'S WEEK, Nov 29)
const DAYS = daysOfWeek(WK);
/** a week of one-daily days: [[day index, points, finish time]…], each a live finish in order */
const weekOf = list => list.reduce((dp, [i, pts, now]) => fin(dp, 'password', DAYS[i], pts, 4, now), null);

test('BEST 5 OF 7: the five best days alone — 7 days, 5 days, 3 days; `at` = when that total was first reached; a day outside the best 5 changes nothing', () => {
  assert.equal(BEST_FROM, WK); assert.equal(BEST_DAYS, 5);
  const three = weekOf([[0, 50, 100], [2, 70, 300], [6, 20, 700]]);
  assert.deepEqual(raceTotal(three, WK), { t: 140, at: 700 }, '3 days: all of them');
  const five = weekOf([[0, 50, 100], [1, 60, 200], [2, 70, 300], [3, 80, 400], [4, 90, 500]]);
  assert.deepEqual(raceTotal(five, WK), { t: 350, at: 500 });
  const low = fin(five, 'password', DAYS[5], 40, 4, 600);
  assert.deepEqual(raceTotal(low, WK), { t: 350, at: 500 }, 'a worse sixth day: nothing moves, the time neither');
  assert.equal(low.w[WK].t, 390, 'THE BOARD’s weekly points stay the sum'); assert.equal(low.w[WK].at, 500);
  const tie = fin(five, 'password', DAYS[5], 50, 4, 600);
  assert.deepEqual(raceTotal(tie, WK), { t: 350, at: 500 }, 'an equal sixth day: the total was reached before it');
  const seven = fin(low, 'password', DAYS[6], 100, 2, 700);
  assert.deepEqual(raceTotal(seven, WK), { t: 60 + 70 + 80 + 90 + 100, at: 700 }, 'a replaced low day moves the total + the time');
  assert.deepEqual(weekPaths('pa', seven, WK)[`week/${WK}/r/pa`].t, 400);
  // two dailies a day: the day's points are their sum, reached at the later finish
  const two = fin(five, 'freefall', DAYS[0], 45, 50e5, 800);
  assert.deepEqual(raceTotal(two, WK), { t: 60 + 70 + 80 + 90 + 95, at: 800 });
  // a better later try of an old day
  assert.deepEqual(raceTotal(raise(low, 'password', DAYS[5], 55, 3, 900), WK), { t: 355, at: 900 });
  assert.deepEqual(raceOf({}), { t: 0, at: 0 }); assert.deepEqual(raceTotal(null, WK), { t: 0, at: 0 });
});

test('BEST 5 OF 7: ties by the time the total was reached — the one who got there first wins, whatever came after', () => {
  const a = weekOf([[0, 80, 100], [1, 80, 200], [2, 80, 300], [3, 80, 400], [4, 80, 500], [5, 10, 600], [6, 20, 700]]);
  const b = weekOf([[0, 80, 90], [1, 80, 190], [2, 80, 290], [3, 10, 390], [4, 80, 490], [5, 80, 590]]);
  const node = { pa: weekPaths('pa', a, WK)[`week/${WK}/r/pa`], pb: weekPaths('pb', b, WK)[`week/${WK}/r/pb`] };
  assert.deepEqual(raceRows(node).map(r => [r.k, r.t, r.at]), [['pa', 400, 500], ['pb', 400, 590]]);
});

test('BEST 5 OF 7: the week before BEST_FROM is unchanged — the sum of all its days, its old times, the old copy’s shape', () => {
  const OLD = daysOfWeek('w20261123');
  let dp = null;
  OLD.forEach((d, i) => { dp = fin(dp, 'password', d, 50 + i, 4, 100 + i); });
  assert.deepEqual(raceTotal(dp, 'w20261123'), { t: 371, at: 106 });
  assert.deepEqual(weekPaths('pa', dp, 'w20261123')['week/w20261123/r/pa'], { t: 371, at: 106 });
  assert.equal(dp.w.w20261123.dt, undefined);
  const f = weekFill({ ...dp, w: {} }, 'w20261123', { password: Object.fromEntries(OLD.map((d, i) => [d, { s: 4, at: 100 + i }])) });
  assert.deepEqual([f.t, f.dp.w.w20261123.at], [371, 106]);
});

test('BEST 5 OF 7: THE BACKFILL = the live result (from the kept days + finish times), twice = once; a week recorded before the rule shipped reads the same from its kept days', () => {
  const plays = [[0, 50, 100], [1, 60, 200], [2, 70, 300], [3, 80, 400], [4, 90, 500], [5, 40, 600], [6, 100, 700]];
  const live = weekOf(plays), recs = { password: Object.fromEntries(plays.map(([i, , at]) => [DAYS[i], { s: 4, at }])) };
  const f = weekFill({ ...live, w: {} }, WK, recs);
  assert.deepEqual([f.t, f.unknown], [400, false]);
  assert.deepEqual(raceTotal(f.dp, WK), raceTotal(live, WK)); assert.deepEqual(f.dp.w[WK].dt, live.w[WK].dt); assert.equal(f.dp.w[WK].at, live.w[WK].at);
  assert.deepEqual(weekPaths('pa', f.dp, WK)[`week/${WK}/r/pa`], weekPaths('pa', live, WK)[`week/${WK}/r/pa`]);
  assert.equal(weekFill(f.dp, WK, recs).dp, null); assert.equal(weekFill(live, WK, recs).dp, null, 'a live week is already right');
  // the old code's Monday: { t, g, at } with no day times — then the new code's Tuesday
  const old = { ...weekOf([[0, 50, 100]]) }; old.w = { [WK]: { t: 50, g: { password: 50 }, at: 100 } };
  assert.deepEqual(raceTotal(old, WK), { t: 50, at: 100 });
  const then = fin(old, 'password', TUE, 60, 4, 200);
  assert.deepEqual([raceTotal(then, WK), then.w[WK].dt], [{ t: 110, at: 200 }, { [MON]: 100, [TUE]: 200 }]);
});

test('BEST 5 OF 7: THE RELEASE at the time the run finished; an old week the stats no longer keep comes back whole from the copy (every day)', () => {
  const late = (dp, game, day, pts, now) => { const d1 = pointsStep(dp, { game, day, pts }); return weekStep(dp, d1, { game, day, score: 4, now, late: true }) || d1; };
  const base = weekOf([[0, 50, 100], [1, 60, 200], [2, 70, 300], [3, 80, 400], [4, 90, 500], [6, 85, 700]]);
  assert.deepEqual(raceTotal(base, WK), { t: 385, at: 700 });
  // Saturday's held 95, released later, finished at 600: the total of the six others + it was complete at Sunday's 700
  assert.deepEqual(raceTotal(late(base, 'password', DAYS[5], 95, 600), WK), { t: 420, at: 700 });
  const copy = weekPaths('pa', base, WK)[`week/${WK}/r/pa`];
  const gone = { d: { [DAYS[6]]: base.d[DAYS[6]] }, w: { w20261214: { t: 1, g: {} } }, a: base.a };   // (two weeks on: only Sunday's points still kept)
  const back = seedWeek(gone, WK, { r: copy, b: {} });
  assert.deepEqual(raceTotal(back, WK), { t: 385, at: 700 }); assert.deepEqual(raceDays(back, WK), raceDays(base, WK)); assert.equal(back.w[WK].t, 435);
  assert.deepEqual(raceTotal(late(back, 'password', DAYS[5], 95, 600), WK), { t: 420, at: 700 });
});

test('BEST 5 OF 7: ONE rule — the copy, the tab, the crown and the backfill all read it (no second copy of the sum)', () => {
  for (const f of ['api/_lib/week.js', 'api/_lib/week-fill.js', 'api/daily.js', 'js/daily/week-tab.js']) assert.doesNotMatch(read(f), /slice\(0, ?5\)\.reduce|best5/, f);
  assert.match(read('api/_lib/week-fill.js'), /totals\[pid\] = \{ t: R\.t,/);
  assert.match(read('api/_lib/board-fill.js'), /o\.dt \? \{ dt: o\.dt \}/, 'the boards’ back-fill keeps the day times');
});

// ---- EACH DAILY = THE AVERAGE OF YOUR BEST 5 DAYS (the inbox, Nov 29 11:37 pm)
/** one daily's live week: [[day index, stored score, finish time]…] → its days (as weekStep keeps them) */
const daily = (game, list) => daysOf(list.reduce((dp, [i, sc, now]) => fin(dp, game, DAYS[i], 50, sc, now), null).w[WK], game, WK);

test('THE AVERAGE: guesses (low) over 7 / 5 / 3 / 2 days — the best 5 alone; `at` = when that average was reached; a failed day counts 13 / 14 guesses', () => {
  const P = l => avgOf('password', daily('password', l));
  assert.deepEqual(P([[0, 4, 1], [1, 6, 2], [2, 5, 3]]), { v: 5, n: 3, at: 3 });
  assert.deepEqual(P([[0, 4, 1], [1, 6, 2]]), { v: 5, n: 2, at: 2 });
  assert.deepEqual(P([[0, 4, 1], [1, 6, 2], [2, 5, 3], [3, 3, 4], [4, 7, 5]]), { v: 5, n: 5, at: 5 });
  const seven = P([[0, 4, 1], [1, 6, 2], [2, 5, 3], [3, 3, 4], [4, 7, 5], [5, 206, 6], [6, 2, 7]]);
  assert.deepEqual(seven, { v: (2 + 3 + 4 + 5 + 6) / 5, n: 7, at: 7 }, 'the lockout + the worst out');
  assert.deepEqual(P([[0, 4, 1], [1, 6, 2], [2, 5, 3], [3, 3, 4], [4, 7, 5], [5, 9, 6]]), { v: 5, n: 6, at: 5 }, 'a worse sixth day moves neither the average nor its time');
  assert.equal(P([[0, 4, 1], [1, 106, 2], [2, 206, 3]]).v, (4 + 13 + 14) / 3);
  assert.equal(avgOf('password', {}), null); assert.equal(avgOf('nothing', { a: { s: 1 } }), null);
});

test('THE AVERAGE: a time daily + a floors / lanes daily — in their own measure (the tie-break ticks never in it); COAST CLEAR caught = 20:00, a slow clear 15:00 at most', () => {
  assert.deepEqual(avgOf('coastclear', daily('coastclear', [[0, 60, 1], [1, 120, 2], [2, 90, 3]])), { v: 90, n: 3, at: 3 });
  assert.equal(MEASURE.coastclear(10012), 1200); assert.equal(MEASURE.coastclear(3600), 900);
  assert.equal(avgOf('freefall', daily('freefall', [[0, 150e5 + 700, 1], [1, 120e5 + 9, 2], [2, 91e5 + 88, 3]])).v, (150 + 120 + 91) / 3);
  assert.equal(avgOf('highrise', daily('highrise', [[0, 100e8 + 22e5 + 7, 1], [1, 50e8, 2], [2, 60e8, 3]])).v, 70);
  assert.equal(avgOf('jaywalk', daily('jaywalk', [[0, 231e5 + 95000, 1], [1, 100e5, 2], [2, 101e5, 3]])).v, 144);
  assert.equal(avgOf('drop', daily('drop', [[0, 4800101, 1], [1, 3600000, 2], [2, 600001, 3]])).v, (480 + 360 + 60) / 3);
  for (const g of POINT_DAILIES) assert.ok(MEASURE[g], `${g}: a measure`);
  assert.deepEqual([avgLine('coastclear', { v: 102, dn: 4 }), avgLine('password', { v: 3.4, dn: 5 }), avgLine('freefall', { v: 144, dn: 3 }), avgValue('drop', 300.4)], ['AVG 1:42 · 4 DAYS', 'AVG 3.4 GUESSES · 5 DAYS', 'AVG 144 FLOORS · 3 DAYS', '5:00']);
});

test('THE AVERAGE’S ROWS: ranked from 3 days; 1–2 days listed below with no rank; ties by when the average was reached; the old week by its best; a better later try of a day takes its place', () => {
  const node = { a: { s: 4, at: 1, d: daily('password', [[0, 4, 1], [1, 4, 2], [2, 4, 9]]) }, b: { s: 4, at: 1, d: daily('password', [[0, 4, 1], [1, 4, 2], [2, 4, 5]]) }, c: { s: 2, at: 1, d: daily('password', [[0, 2, 1], [1, 2, 2]]) }, d: { s: 3, at: 1, d: daily('password', [[0, 3, 1]]) }, e: { s: 3, at: 2, d: daily('password', [[0, 3, 1], [1, 3, 2], [2, 3, 3], [3, 3, 4]]) } };
  const R = avgRows('password', node);
  assert.deepEqual(R.map(r => [r.k, r.rank, r.n]), [['e', 1, 4], ['b', 2, 3], ['a', 3, 3], ['c', null, 2], ['d', null, 1]]);
  assert.deepEqual(avgRows('password', node, { out: new Set(['e', 'c']), keep: 'c' }).map(r => [r.k, r.rank]), [['b', 1], ['a', 2], ['c', null], ['d', null]]);
  assert.deepEqual(reRank(R.filter(r => r.k !== 'e')).map(r => r.rank), [1, 2, null, null]);
  assert.equal(RANK_DAYS, 3); assert.equal(youLine({ dn: 2, v: 2 }), 'YOU 2 OF 3 DAYS'); assert.equal(ofDays(1), '1 OF 3 DAYS'); assert.equal(youLine({ rank: 4, dn: 5, v: 1 }), 'YOU 4TH');
  assert.deepEqual(dailyRows('password', { a: { s: 5, at: 1 }, b: { s: 3, at: 2 } }, 'w20261123').map(r => [r.k, r.s, r.rank]), [['b', 3, 1], ['a', 5, 2]], 'the week before: its best, as it was');
  let dp = fin(null, 'freefall', MON, 40, 50e5, 10); dp = raise(dp, 'freefall', MON, 60, 90e5, 20);
  assert.deepEqual(daysOf(dp.w[WK], 'freefall', WK), { [MON]: { s: 90e5, at: 20 } });
  dp = raise(dp, 'freefall', MON, 60, 90e5 + 5, 30); assert.equal(daysOf(dp.w[WK], 'freefall', WK)[MON].s, 90e5 + 5, 'a better score worth no more points is still that day’s');
  assert.ok(WEEK_RULES.length === 8 && WEEK_RULES.some(t => /average of your best 5 days/.test(t) && /3 days to be ranked/.test(t)));
  assert.ok(WEEK_RULES.some(t => /PLACE BONUS/.test(t) && /1st \+15 · 2nd \+10 · 3rd \+5/.test(t)) && !WEEK_RULES.some(t => /up to 100/.test(t)), 'THE PLACE BONUS + NO CAP in HOW THE WEEK WORKS');
});

test('THE AVERAGE: the backfill = the live result; a Monday recorded before the days were kept = its own day, then the new code adds to it; an old week read back keeps them; ONE rule', () => {
  const plays = [[0, 4, 100], [1, 6, 200], [2, 5, 300], [3, 206, 400]], live = plays.reduce((dp, [i, sc, now]) => fin(dp, 'password', DAYS[i], 50 + i, sc, now), null);
  const recs = { password: Object.fromEntries(plays.map(([i, sc, at]) => [DAYS[i], { s: sc, at }])) }, f = weekFill({ ...live, w: {} }, WK, recs);
  assert.deepEqual(f.dp.w[WK].ds, live.w[WK].ds); assert.equal(weekFill(f.dp, WK, recs).dp, null); assert.equal(weekFill(live, WK, recs).dp, null);
  const noon = turnAt(MON) + 8 * 3600e3, old = { ...live, w: { [WK]: { t: 50, g: { password: 50 }, at: noon, b: { password: { s: 4, at: noon } } } } };
  assert.deepEqual(daysOf(old.w[WK], 'password', WK), { [MON]: { s: 4, at: noon } });
  const then = fin({ d: { [MON]: { g: { password: 50 }, t: 50 } }, w: old.w, a: live.a }, 'password', TUE, 60, 6, noon + 864e5);
  assert.deepEqual(avgOf('password', daysOf(then.w[WK], 'password', WK)), { v: 5, n: 2, at: noon + 864e5 });
  const copy = weekPaths('pa', live, WK)[`week/${WK}/b/password/pa`]; assert.deepEqual([copy.s, Object.keys(copy.d).length], [4, 4]);
  assert.deepEqual(seedWeek({ d: {}, w: {}, a: live.a }, WK, { r: weekPaths('pa', live, WK)[`week/${WK}/r/pa`], b: { password: copy } }).w[WK].ds, live.w[WK].ds);
  assert.doesNotMatch(read('js/daily/week-tab.js') + read('api/_lib/week.js') + read('api/_lib/week-fill.js'), /MEASURE|avgOf\(/, 'the rows come ready — never a second copy');
});

test('THE NOT-COUNTING REASON: the server’s word on the ticket — held → BEING CHECKED · new → COUNTS FROM TOMORROW; an old boolean = new (with the old `checked` = held)', () => {
  const T = g => ticketState({ day: MON, mine: { highrise: 84e8 }, gated: { highrise: g } }, { id: 'highrise' }).line.text;
  assert.equal(T('held'), BEING_CHECKED); assert.equal(BEING_CHECKED, 'YOUR SCORE IS BEING CHECKED');
  assert.equal(T('new'), COUNTS_FROM_TOMORROW); assert.equal(COUNTS_FROM_TOMORROW, 'COUNTS FROM TOMORROW');
  assert.equal(T(true), COUNTS_FROM_TOMORROW);
  assert.equal(gatedWhy({ gated: { x: true }, checked: { x: true } }, 'x'), 'held');
  assert.equal(gatedWhy({ gated: {} }, 'x'), null); assert.equal(gatedWhy(null, 'x'), null);
  const D = read('api/daily.js');
  assert.match(D, /gated\[g\] = xg === 1 \? 'new' : \(await val\(`\$\{base\}\/rj\/\$\{pid\}`\)\) \? 'rejected' : 'held';/, '(GLOW WORDS DAILY A: + a REJECTED held day)');
  assert.match(D, /: \{ \[`\$\{base\}\/x\/\$\{pid\}`\]: review \? 2 : 1 \}\)/, 'held only when the day would have counted — a SAME-DAY profile\'s held run = 1, COUNTS FROM TOMORROW (THE RESCORE PASS, the owner: was "held wins if both")');
  assert.match(D, /const review = held && countsOn\(createdAt, day\) && !preReset;/);
  assert.match(read('js/daily/today.js'), /\[id\]: extra\.held \? 'held' : 'new'/);
});

test('THE TAB: its words; lazy (never the boot); the rules: the champion’s public part alone is readable, the weeks server-only; DURABLE in the backup', () => {
  assert.equal(weekLabel('w20261117'), 'NOV 17 – 23'); assert.equal(weekLabel('w20261130'), 'NOV 30 – DEC 6'); assert.equal(weekLabel('x'), '');
  assert.equal(youLine({ rank: 3 }), 'YOU 3RD'); assert.equal(youLine({ rank: 11 }), 'YOU 11TH'); assert.equal(youLine(null), 'NOT PLAYED');
  assert.equal(RACE_LINE, 'BEST 5 OF 7 DAYS · RESETS MONDAY 4 AM');
  const R = JSON.parse(read('database.rules.json')).rules;
  assert.deepEqual(R.progress, { champion: { pub: { '.read': 'auth != null', '.write': false } } });
  assert.deepEqual(R.week, { '.read': false, '.write': false });
  assert.match(read('api/_lib/backup-pure.js'), /'ffheld', 'week'[,\]]/);
  assert.match(read('js/screens/daily.js'), /lazyImport\(import\('\.\.\/daily\/week-tab\.js'\), '\.\.\/daily\/week-tab\.js'(?:, import\.meta\.url)?\)/);
  assert.doesNotMatch(read('js/screens/daily.js'), /^import .*week-tab/m);
});

test('EVERY DAILY ENDS THE SAME: SHARE, then BACK TO THE DAILIES (THE DROP’s bar: a compact BACK)', () => {
  assert.match(read('js/daily/end.js'), /h\('div\.dy-endfoot',\s*tubeButton\('SHARE', \{ kind: 'secondary', block: true[\s\S]{0,220}onBack \? backToDailies\(\(\) => onBack\(true\)\) : null\)/);
  for (const g of ['password', 'coastclear']) assert.match(read(`js/games/${g}/view.js`), /endKeys\('(pw|cc)', \{ onShare: \(\) => share\(\), onBack: st && st\.onBack/);   // (Dec 24: parts of the machine)
  assert.match(read('js/daily/end-keys.js'), /onclick: \(\) => onBack\(true\)/);
  assert.match(read('js/games/drop/view.js'), /onClick: \(\) => onBack\(true\) \}\); kids\.push\(els\.back\)/);
  for (const g of ['jaywalk', 'highrise', 'freefall']) assert.match(read(`js/games/${g}/daily-run.js`), /foot\.replaceChildren\(\.\.\.\[share, tubeButton\('BACK TO THE DAILIES', \{ kind: 'main', block: true/);
  assert.match(read('css/daily.css'), /\.dy-rank\.dy-gold::after, \.dy-jw-note\.dy-gold::after \{[^}]*height: 2px/);
});

test('THE BOARD — DAILIES THIS WEEK = THE RACE\'s one rule (best 5 of 7 from w20261130; the week before: the sum); a daily\'s own board the same over its own points', async () => {
  const { overallValues } = await import('../js/core/overall.js');
  const { pointsStep } = await import('../js/core/daily-points.js');
  const { raceTotal } = await import('../js/core/weekly.js');
  const pts = [10, 90, 20, 80, 70, 60, 50];
  let dp = null;
  for (let i = 0; i < 7; i++) { const day = i < 1 ? 'd20261130' : `d2026120${i}`; dp = pointsStep(dp, { game: 'password', day, pts: pts[i] }); dp = pointsStep(dp, { game: 'coastclear', day, pts: 5 }); }
  for (let i = 23; i < 30; i++) dp = { ...pointsStep(dp, { game: 'password', day: `d202611${i}`, pts: 10 }) };
  const v = overallValues({ dp }, Date.UTC(2026, 11, 3, 18));
  assert.equal(v.daily.week, 90 + 80 + 70 + 60 + 50 + 25, 'the best 5 days, all dailies');
  assert.equal(v.daily.week, raceTotal(dp, 'w20261130').t, 'the same number as THE RACE');
  assert.equal(v['daily-password'].week, 350, 'a daily alone: its best 5 days');
  assert.equal(v['daily-coastclear'].week, 25);
  assert.equal(v.daily.weeks.w20261123, 70, 'the week before BEST_FROM: its sum');
  assert.ok(v.daily.all != null, 'ALL TIME untouched');
});
