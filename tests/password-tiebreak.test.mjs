// THE PASSWORD TIE-BREAK (the owner, Dec 15 — docs/games/plan.md; docs/password.md "THE TIE-BREAK"; docs/games/passes/password-tiebreak.md):
// a tie on THE PASSWORD's score goes to the FASTER RUN (the server's own run time), then the earlier finish of the day, then the pid — ONE
// order on EVERYONE · TODAY, YOUR TABLE, SHOW ALL and the ticket's place. PURE (the /api half: tests/integration/password.test.mjs).
//   node --test tests/password-tiebreak.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { cmpTie, cmpRows, topRows, insertTop, buildTop, retieTop, tied, placeIn, placePast, everyView, TIE_V, TOP_KEEP } from '../js/core/every.js';
import { tableFor } from '../js/daily/today-logic.js';
import { runTime, scoreOf, rankOf } from '../js/games/password/logic.js';

const MIN = 60_000, S = 1000;
// THE REPORTED CASE (a player, Dec 14): 9 guesses @ 4:14 played FIRST ranked above 9 guesses @ 3:09 played later
const SLOW = { k: 'P-slow', s: 9, t: 4 * MIN + 14 * S, at: 1_000_000 };          // finished first
const FAST = { k: 'P-fast', s: 9, t: 3 * MIN + 9 * S, at: 9_000_000 };           // finished later, the faster run

test('THE REPORTED CASE on EVERYONE: 9 @ 4:14 finished first vs 9 @ 3:09 finished later → the 3:09 run is 1ST (the list, SHOW ALL, the ticket\'s place)', () => {
  let node = insertTop(null, SLOW, 'low');
  node = insertTop(node, FAST, 'low');
  const rows = topRows(node, 'low');
  assert.deepEqual(rows.map(r => r.k), ['P-fast', 'P-slow'], 'the faster run first — never the earlier finish');
  assert.equal(placeIn(rows, 'P-fast'), 1, 'the ticket\'s place: 1ST');
  assert.equal(placeIn(rows, 'P-slow'), 2);
  const v = everyView(rows, { pid: 'P-slow', played: true });
  assert.deepEqual(v.list.map(r => [r.k, r.rank, r.s]), [['P-fast', 1, 9], ['P-slow', 2, 9]], 'the list the phone gets (SHOW ALL = the same rows, more of them)');
  // the order in is not the order out
  assert.deepEqual(topRows(insertTop(insertTop(null, FAST, 'low'), SLOW, 'low'), 'low').map(r => r.k), ['P-fast', 'P-slow']);
  // the score still comes first: 8 guesses in ten minutes beats 9 in one
  assert.deepEqual([{ k: 'a', s: 9, t: 1 * MIN, at: 1 }, { k: 'b', s: 8, t: 10 * MIN, at: 2 }].sort(cmpRows('low')).map(r => r.k), ['b', 'a']);
});

test('THE REPORTED CASE at YOUR TABLE: the same two as friends → the 3:09 run is 1ST there too (the SAME compare), from either seat', () => {
  const dailies = [{ id: 'password', name: 'THE PASSWORD', better: 'low', tie: 1 }];
  const names = { 'P-fast': 'FAST', 'P-slow': 'SLOW' };
  // SLOW's phone: her own time in `tie`, her friend's with his score
  const mineSlow = { dailies, mine: { password: 9 }, tie: { password: { t: SLOW.t, at: SLOW.at } }, table: ['P-fast'], friends: { 'P-fast': { password: { score: 9, t: FAST.t, at: FAST.at } } } };
  let r = tableFor(mineSlow, 'password', { names, me: { pid: 'P-slow', name: 'SLOW' }, better: 'low' });
  assert.deepEqual(r.rows.map(x => [x.pid, x.place]), [['P-fast', 1], ['P-slow', 2]], 'FAST 1ST, SLOW 2ND — never both 1ST');
  assert.equal(r.place, 2); assert.equal(r.line, '2ND OF 2 AT YOUR TABLE');
  // FAST's phone
  const mineFast = { dailies, mine: { password: 9 }, tie: { password: { t: FAST.t, at: FAST.at } }, table: ['P-slow'], friends: { 'P-slow': { password: { score: 9, t: SLOW.t, at: SLOW.at } } } };
  r = tableFor(mineFast, 'password', { names, me: { pid: 'P-fast', name: 'FAST' }, better: 'low' });
  assert.deepEqual(r.rows.map(x => [x.pid, x.place]), [['P-fast', 1], ['P-slow', 2]]);
  assert.equal(r.line, '1ST OF 2 AT YOUR TABLE');
  // the table and the list agree row for row (ONE order)
  const every = [SLOW, FAST].sort(cmpRows('low')).map(x => x.k);
  assert.deepEqual(r.rows.map(x => x.pid), every);
});

test('a tie on the time too → the EARLIER finish; then the pid; a row with NO time (an old row) sorts after one with a time', () => {
  const a = { k: 'a', s: 9, t: 200_000, at: 500 }, b = { k: 'b', s: 9, t: 200_000, at: 400 };
  assert.deepEqual([a, b].sort(cmpRows('low')).map(r => r.k), ['b', 'a'], 'the same time: the earlier finish');
  const c = { k: 'c', s: 9, t: 200_000, at: 400 };
  assert.deepEqual([c, b].sort(cmpRows('low')).map(r => r.k), ['b', 'c'], 'the same time + finish: the pid (a stable order)');
  assert.equal(cmpTie('low')(b, c), 0, 'cmpTie stops before the pid: a full tie = 0');
  // an old row: no time — after every timed row on its score, whenever it finished; still ahead of a worse score
  const old = { k: 'old', s: 9, at: 1 }, timed = { k: 'new', s: 9, t: 11 * MIN, at: 9_999_999 }, worse = { k: 'w', s: 10, t: 1, at: 2 };
  assert.deepEqual([old, worse, timed].sort(cmpRows('low')).map(r => r.k), ['new', 'old', 'w']);
  // two old rows: the earlier finish, as before this pass (and one with no finish time last)
  assert.deepEqual([{ k: 'z', s: 9 }, { k: 'y', s: 9, at: 30 }, { k: 'x', s: 9, at: 20 }].sort(cmpRows('low')).map(r => r.k), ['x', 'y', 'z']);
  // at YOUR TABLE: the same — a friend whose time the server could not read sorts after the timed one, and the pid settles a full tie
  const dailies = [{ id: 'password', better: 'low', tie: 1 }];
  const t = { dailies, mine: { password: 9 }, tie: { password: { t: 200_000, at: 500 } }, table: ['F1', 'F2', 'F3'],
    friends: { F1: { password: { score: 9 } }, F2: { password: { score: 9, t: 200_000, at: 400 } }, F3: { password: { score: 9, t: 200_000, at: 500 } } } };
  const r = tableFor(t, 'password', { me: { pid: 'ME' }, better: 'low' });
  assert.deepEqual(r.rows.map(x => [x.pid, x.place]), [['F2', 1], ['F3', 2], ['ME', 3], ['F1', 4]], 'earlier finish · then the pid (F3 < ME) · the untimed row last');
});

test('every OTHER daily is unchanged: no time in its rows → the earlier finish on EVERYONE; an equal score still SHARES its place at YOUR TABLE', () => {
  // EVERYONE (a `high` daily, no t anywhere): exactly the order before this pass
  const rows = [{ k: 'a', s: 5, at: 30 }, { k: 'b', s: 5, at: 10 }, { k: 'c', s: 7, at: 99 }, { k: 'd', s: 5 }];
  assert.deepEqual([...rows].sort(cmpRows('high')).map(r => r.k), ['c', 'b', 'a', 'd']);
  // YOUR TABLE (no `tie` on the daily's row, no times sent): two on 7 = both 2ND
  const t = { dailies: [{ id: 'cc', better: 'low' }], mine: { cc: 7 }, table: ['F1', 'F2'], friends: { F1: { cc: { score: 7 } }, F2: { cc: { score: 3 } } } };
  const r = tableFor(t, 'cc', { me: { pid: 'ME' }, better: 'low' });
  assert.deepEqual(r.rows.map(x => x.place), [1, 2, 2]);
  assert.equal(r.line, '2ND OF 3 AT YOUR TABLE');
});

test('the stored row: `t` is kept through a write (clean), a retried finish = the same node, the node\'s mark survives an insert', () => {
  const n1 = insertTop({ v: 1, tk: TIE_V, rows: [SLOW] }, FAST, 'low');
  assert.deepEqual(n1, { v: 1, tk: TIE_V, rows: [FAST, SLOW] });
  assert.deepEqual(insertTop(n1, FAST, 'low'), n1, 'a retried finish: the same node');
  assert.ok(tied(n1)); assert.ok(!tied({ v: 1, rows: [] })); assert.ok(!tied(null));
  assert.deepEqual(insertTop(null, { k: 'x', s: 4, at: 5 }, 'low'), { v: 1, rows: [{ k: 'x', s: 4, at: 5 }] }, 'a daily with no tie time: the node as before (no mark, no t)');
  assert.deepEqual(topRows({ rows: [{ k: 'x', s: 4, t: 'junk', at: 5 }, { k: 'y', s: 4, t: -3, at: 6 }] }, 'low'), [{ k: 'x', s: 4, at: 5 }, { k: 'y', s: 4, at: 6 }], 'a time that isn\'t one is dropped (the row reads as an old row)');
});

test('THE REBUILD (retieTop): the deploy day\'s node — rows with no times, in the OLD order — rebuilt from the stored scores + each record\'s own time; idempotent', () => {
  // the node as the old code left it: SLOW above FAST (the earlier finish), no `t`
  const old = { v: 1, rows: [{ k: 'P-slow', s: 9, at: 1_000_000 }, { k: 'P-fast', s: 9, at: 9_000_500 }, { k: 'P-ten', s: 10, at: 50, e: { sp: 1 } }] };
  const src = { scores: { 'P-slow': 9, 'P-fast': 9, 'P-ten': 10, 'P-gate': 2 }, notCounted: { 'P-gate': 1 }, extras: {},
    ties: { 'P-slow': { t: SLOW.t, at: SLOW.at }, 'P-fast': { t: FAST.t, at: FAST.at } } };   // (P-ten's record gave no time)
  const built = retieTop(old, src, 'low');
  assert.equal(built.tk, TIE_V); assert.ok(tied(built));
  assert.deepEqual(built.rows, [FAST, SLOW, { k: 'P-ten', s: 10, at: 50, e: { sp: 1 } }], 'the faster run first; the times + the run\'s own finish stamp in; a row with no time keeps its old `at` + its extra; the gated one never in');
  assert.deepEqual(retieTop(built, src, 'low'), built, 'run twice = the same node');
  assert.deepEqual(retieTop(null, src, 'low'), { v: 1, tk: TIE_V, rows: [FAST, SLOW, { k: 'P-ten', s: 10 }] }, 'no node at all: built from the scores alone');
  // a finish that landed AFTER the scores were read (its row is in the node, not in the read) is never dropped
  const late = { k: 'P-late', s: 3, t: 90_000, at: 9_500_000 };
  assert.deepEqual(retieTop(insertTop(old, late, 'low'), src, 'low').rows.map(r => r.k), ['P-late', 'P-fast', 'P-slow', 'P-ten']);
  // … but a row the day does not count any more is
  assert.deepEqual(retieTop({ v: 1, rows: [{ k: 'P-gate', s: 2, at: 1 }] }, src, 'low').rows.map(r => r.k), ['P-fast', 'P-slow', 'P-ten']);
});

test('THE REBUILD past the kept top: a tied row the OLD order had cut (it finished late) is back inside when its run was the faster one', () => {
  // TOP_KEEP + 5 finishers all on 9 guesses: the old order kept the first TOP_KEEP to finish; the LAST to finish has the fastest run
  const scores = {}, ties = {}, oldRows = [];
  for (let i = 0; i < TOP_KEEP + 5; i++) { const k = `p${String(i).padStart(2, '0')}`; scores[k] = 9; ties[k] = { t: 5 * MIN - i * S, at: 1000 + i }; if (i < TOP_KEEP) oldRows.push({ k, s: 9, at: 1000 + i }); }
  const built = retieTop({ v: 1, rows: oldRows }, { scores, ties }, 'low');
  assert.equal(built.rows.length, TOP_KEEP);
  assert.equal(built.rows[0].k, `p${TOP_KEEP + 4}`, 'the fastest run of the day is 1ST — it was not even kept before');
  assert.ok(!built.rows.some(r => r.k === 'p00'), 'the slowest of the tied runs is the one past the cut now');
  // buildTop takes the same times (the day's first build)
  assert.equal(buildTop(scores, {}, {}, 'low', TOP_KEEP, ties).rows[0].k, `p${TOP_KEEP + 4}`);
});

test('the ticket\'s place PAST the kept top: the histogram\'s place, never above the kept rows (they are all ahead by the list\'s own order)', () => {
  assert.equal(placePast(60, 50), 61, 'sixty strictly better: 61ST');
  assert.equal(placePast(10, 50), 51, 'ten strictly better but fifty kept rows ahead (forty of them on the same score, faster): 51ST — not 11TH');
  assert.equal(placePast(60, 48, 2), 59, 'DON\'T COUNT: two flagged accounts above take no place');
  assert.equal(placePast(0, 0), 1);
});

test('THE RUN\'s TIME is ONE rule (logic.js#runTime): the score\'s time = the tie time — the server\'s start stamp → its finish stamp, 0 without both', () => {
  assert.equal(runTime(1_000, 190_000), 189_000);
  assert.equal(runTime(0, 190_000), 0, 'no start stamp: no time');
  assert.equal(runTime(1_000, 0), 0, 'not finished: no time');
  assert.equal(runTime(5_000, 4_000), 0, 'never negative');
  const run = { done: true, startedAt: 1_000, finishedAt: 255_000, doors: [{ state: 'solved', guesses: ['a', 'b', 'c', 'd', 'e'] }, { state: 'solved', guesses: ['a', 'b', 'c', 'd'] }] };
  assert.deepEqual(scoreOf(run), { doors: 2, guesses: 9, score: 9, time: 254_000 });
  assert.equal(scoreOf({ ...run, done: false }).time, 0);
  // the list's order = the game's own packed rank (rankOf) wherever that number can tell two runs apart
  const A = { k: 'a', s: 9, t: 254_000, at: 1 }, B = { k: 'b', s: 9, t: 189_000, at: 2 }, C = { k: 'c', s: 8, t: 900_000, at: 3 };
  const byRank = [A, B, C].sort((x, y) => rankOf(x.s, x.t) - rankOf(y.s, y.t)).map(r => r.k);
  assert.deepEqual([A, B, C].sort(cmpRows('low')).map(r => r.k), byRank);
});

// ---- THE PLAYERS' PASS (the owner, Dec 15): the run time on EVERY row — "9 GUESSES · 3:09" — it says why a tie is ordered
import { rowLine, rowClock, scoreLine } from '../js/games/password/meta.js';
test('THE PLAYERS’ PASS — every PASSWORD row reads "9 GUESSES · 3:09" (m:ss; h:mm:ss past an hour); a lockout keeps its words + the time; no time = the score alone', () => {
  assert.equal(rowLine(9, 189_000), '9 GUESSES · 3:09');
  assert.equal(rowLine(1, 4_400), '1 GUESS · 0:04');
  assert.equal(rowLine(104, 189_499), 'LOCKED OUT · 3:09');
  assert.equal(rowLine(206, 59_500), 'LOCKED OUT · 1:00', 'the end screen’s rounding (logic.js#fmtTime)');
  assert.equal(rowLine(7, 3_725_000), '7 GUESSES · 1:02:05', 'past an hour: h:mm:ss');
  assert.equal(rowClock(3_600_000), '1:00:00'); assert.equal(rowClock(3_599_400), '59:59');
  for (const t of [null, undefined, '', NaN, -5]) assert.equal(rowLine(9, t), scoreLine(9));
  // the time only once YOU have played (the scores' own rule): EVERYONE's view carries `t` with the score, never before
  const rows = [{ k: 'a', s: 9, t: 189_000, at: 2 }, { k: 'b', s: 9, t: 254_000, at: 1 }];
  assert.deepEqual(everyView(rows, { pid: 'me', played: true }).list.map(r => r.t), [189_000, 254_000]);
  assert.ok(everyView(rows, { pid: 'me', played: false }).list.every(r => !('t' in r) && !('s' in r)));
});
