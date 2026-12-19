// COAST CLEAR's TIE-BREAK (THE PLAYERS' PASS — the owner, Dec 15: "whole seconds tie too often"; docs/coastclear.md "THE TIE-BREAK"): a tie on the
// score goes to the EXACT run time (the server's replay of the record — the very total the score rounds: the clock + 30 s a spot + 15 s a pause),
// then the earlier finish, then the pid — THE ONE ORDER (js/core/tie-order.js) on EVERYONE · TODAY, SHOW ALL, the ticket's place and YOUR TABLE.
// PURE (the /api half: tests/integration/coastclear.test.mjs).   node --test tests/coastclear-tiebreak.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { serverAct, replay, tieMsOf, scoreOf, SPOT_S, PAUSE_S } from '../js/games/coastclear/logic.js';
import { topRows, insertTop, retieTop, placeIn, everyView } from '../js/core/every.js';
import { tableFor } from '../js/daily/today-logic.js';
import { readFileSync } from 'node:fs';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
// the 5 × 4 test board of tests/coastclear.test.mjs — lights at 8 · 14 · 15; the clean clear: chord 7 (buoy 8), then dig 4 9 16 17 19
const B = { w: 5, h: 4, lights: [8, 14, 15], start: 0 };
/** a clean clear whose last dig lands `ms` after the start (the server's own stamps) → its record */
function clear(st, ms) {
  let r = { st, mv: [] };
  r = serverAct(B, r, 'chord', { cell: 7, buoys: [8] }, st + 1000).record;
  for (const c of [4, 9, 16, 17]) r = serverAct(B, r, 'dig', { cell: c }, st + 2000).record;
  return serverAct(B, r, 'dig', { cell: 19 }, st + ms).record;
}

test('the tie time = the score’s own total, exact: the clock + 30 s a spot + 15 s a pause (so a faster exact time is never a worse score)', () => {
  assert.equal(tieMsOf({ ms: 79_210, spots: 0, pauses: 0 }), 79_210);
  assert.equal(tieMsOf({ ms: 49_400, spots: 1, pauses: 0 }), 49_400 + SPOT_S * 1000);
  assert.equal(tieMsOf({ ms: 64_600, spots: 0, pauses: 1 }), 64_600 + PAUSE_S * 1000);
  // the score rounds exactly this total: a lower time never scores worse
  for (let ms = 40_000; ms < 90_000; ms += 137) for (const [sp, pa] of [[0, 0], [1, 0], [0, 1], [2, 1]]) {
    const a = { out: 'clear', ms, spots: sp, pauses: pa }, b = { out: 'clear', ms: ms + 250, spots: sp, pauses: pa };
    assert.ok(tieMsOf(a) < tieMsOf(b) && scoreOf(a) <= scoreOf(b));
    assert.equal(scoreOf(a), Math.round(tieMsOf(a) / 1000));
  }
});

test('THE CASE: two clears on 1:19 — 1:19.4 finished FIRST vs 1:18.6 finished later → the faster exact time is 1ST on EVERYONE (+ SHOW ALL, the ticket)', () => {
  const T = 5_000_000;
  const slowRec = clear(T, 79_400), fastRec = clear(T + 600_000, 78_600);
  const rs = replay(slowRec, B), rf = replay(fastRec, B);
  assert.deepEqual([rs.score, rf.score], [79, 79], 'both 1:19 on the score');
  const SLOW = { k: 'P-slow', s: rs.score, t: tieMsOf(rs), at: slowRec.e }, FAST = { k: 'P-fast', s: rf.score, t: tieMsOf(rf), at: fastRec.e };
  assert.ok(SLOW.at < FAST.at, 'the slower run finished first');
  const rows = topRows(insertTop(insertTop(null, SLOW, 'low'), FAST, 'low'), 'low');
  assert.deepEqual(rows.map(r => r.k), ['P-fast', 'P-slow']);
  assert.deepEqual([placeIn(rows, 'P-fast'), placeIn(rows, 'P-slow')], [1, 2]);
  assert.deepEqual(everyView(rows, { pid: 'P-slow', played: true }).list.map(r => [r.k, r.rank]), [['P-fast', 1], ['P-slow', 2]]);
  // THE REBUILD of a day kept before this pass (no tie times, no `tk`): the same order once, then marked
  const old = { v: 1, rows: [{ k: 'P-slow', s: 79, at: SLOW.at }, { k: 'P-fast', s: 79, at: FAST.at }] };
  const re = retieTop(old, { scores: { 'P-slow': 79, 'P-fast': 79 }, ties: { 'P-slow': { t: SLOW.t, at: SLOW.at }, 'P-fast': { t: FAST.t, at: FAST.at } } }, 'low');
  assert.deepEqual(topRows(re, 'low').map(r => r.k), ['P-fast', 'P-slow']);
  assert.deepEqual(retieTop(re, { scores: { 'P-slow': 79, 'P-fast': 79 }, ties: { 'P-slow': { t: SLOW.t, at: SLOW.at }, 'P-fast': { t: FAST.t, at: FAST.at } } }, 'low'), re, 'twice = once');
  // …and at YOUR TABLE, from either seat (COAST CLEAR's row says `tie`: distinct places)
  const dailies = [{ id: 'coastclear', name: 'COAST CLEAR', better: 'low', tie: 1 }], names = { 'P-fast': 'FAST', 'P-slow': 'SLOW' };
  const fromSlow = tableFor({ dailies, mine: { coastclear: 79 }, tie: { coastclear: { t: SLOW.t, at: SLOW.at } }, table: ['P-fast'], friends: { 'P-fast': { coastclear: { score: 79, t: FAST.t, at: FAST.at } } } }, 'coastclear', { names, me: { pid: 'P-slow', name: 'SLOW' }, better: 'low' });
  assert.deepEqual(fromSlow.rows.map(r => [r.pid, r.place]), [['P-fast', 1], ['P-slow', 2]]);
  const fromFast = tableFor({ dailies, mine: { coastclear: 79 }, tie: { coastclear: { t: FAST.t, at: FAST.at } }, table: ['P-slow'], friends: { 'P-slow': { coastclear: { score: 79, t: SLOW.t, at: SLOW.at } } } }, 'coastclear', { names, me: { pid: 'P-fast', name: 'FAST' }, better: 'low' });
  assert.deepEqual(fromFast.rows.map(r => [r.pid, r.place]), [['P-fast', 1], ['P-slow', 2]]);
});

test('the score still comes first (1:18 in a slow exact second beats 1:19 in a fast one); a spot counts in the time as in the score', () => {
  const a = { k: 'a', s: 78, t: 78_499, at: 2 }, b = { k: 'b', s: 79, t: 78_500, at: 1 };
  assert.deepEqual(topRows(insertTop(insertTop(null, b, 'low'), a, 'low'), 'low').map(r => r.k), ['a', 'b']);
  const T = 9_000_000;
  let r = { st: T, mv: [] };
  r = serverAct(B, r, 'dig', { cell: 8 }, T + 1000).record;   // (spotted: +30 s)
  r = serverAct(B, r, 'chord', { cell: 7, buoys: [8] }, T + 2000).record;
  for (const c of [4, 9, 16, 17]) r = serverAct(B, r, 'dig', { cell: c }, T + 3000).record;
  r = serverAct(B, r, 'dig', { cell: 19 }, T + 40_250).record;
  const x = replay(r, B);
  assert.ok(x, 'a finished, spotted clear');
  assert.deepEqual([x.spots, x.ms, x.score], [1, 40_250, 70]);
  assert.equal(tieMsOf(x), 70_250); assert.equal(x.score, Math.round(tieMsOf(x) / 1000));
});

test('THE WIRING: COAST CLEAR’s cartridge carries the hook (from its board — tieData), every caller hands the board in; THE PASSWORD alone shows its time on the rows', () => {
  const cc = read('api/_lib/cc.js'), every = read('api/_lib/every.js'), daily = read('api/daily.js'), pw = read('api/_lib/pw.js');
  assert.match(cc, /tieData: true,\n {2}tie\(\{ record, startedAt, data \} = \{\}\) \{/);
  assert.match(cc, /return r \? \{ t: tieMsOf\(r\), at: Number\(record\.e\) \} : null;/);
  assert.match(every, /tiesOf\(cart, s \|\| \{\}, p \|\| \{\}, data\)/, 'the rebuild replays with the board');
  assert.equal((daily.match(/tieKey\(cart, record, startedAt, data/g) || []).length, 3, 'both finish paths + the finish\'s points (THE PASSWORD\'S TIME — a `timed` row reads the same verified time)');
  assert.equal((daily.match(/tieKeyOn\(dailyOf\(g\)/g) || []).length, 2, '`today`: yours + your friends’');
  assert.match(pw, /tieShow: true/);
  assert.doesNotMatch(cc, /tieShow/);
});
