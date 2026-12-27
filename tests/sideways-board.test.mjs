// SIDEWAYS — THE OLD BOARD BACK (Dec 18 — the owner: "keep the friends' scores"; docs/sideways.md "THE OLD BOARD BACK"; the pass log
// docs/games/passes/sideways-board-hud.md): v13 + v14 rank on ONE board, `sideways-v13`. Every copy of the name held to ONE constant
// (js/games/sideways/lines.js#BOARD), what ranks, and the PURE carry of v14's rows (core/board-fill.js#carryBoard). The server's sweep itself
// (api/_lib/sw-carry.js — it reaches fb.js: THE UNIT JOB INSTALLS NOTHING) is read as source here, proven on the emulators in server.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BOARD, SRV_BEST_KEY } from '../js/games/sideways/lines.js';
import { SW_BOARD, dailyRun, extractMatch } from '../js/core/match-report.js';
import { GAME_BOARDS, RETIRED_BOARDS, boardDef } from '../js/core/boards.js';
import { RANKED, MATCH_RULES, RULES } from '../js/games/sideways/proof.js';
import { carryBoard } from '../js/core/board-fill.js';

const src = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('ONE NAME: the board is sideways-v13 everywhere — lines.js#BOARD the one constant; sideways-v14 RETIRED, v12 still retired', () => {
  assert.equal(BOARD, 'sideways-v13');
  assert.equal(SW_BOARD, BOARD, 'core/match-report.js#SW_BOARD IS lines.js#BOARD');
  assert.deepEqual(GAME_BOARDS.sideways.records.map(d => d.id), [BOARD], 'core/boards.js: the one record board');
  assert.ok(boardDef(BOARD) && boardDef(BOARD).both && boardDef(BOARD).avg, 'a solo run + a room match on one board, with THE AVERAGE');
  assert.ok(RETIRED_BOARDS.includes('sideways-v14') && RETIRED_BOARDS.includes('sideways-v12') && !RETIRED_BOARDS.includes(BOARD));
  assert.equal(boardDef('sideways-v14'), null, 'the retired v14 board has no definition: never written, never shown');
  assert.equal(SRV_BEST_KEY, 'sw:best13', 'the phone\'s server-best key goes with the board');
  assert.match(src('api/report.js'), /sideways: Object\.freeze\(\{ counts: sidewaysCounts, board: SW_BOARD,/, 'api/report.js reads the constant');
  assert.match(src('api/_lib/sw-carry.js'), /export const CARRY = Object\.freeze\(\{ from: 'sideways-v14', to: SW_BOARD,/, 'the carry: v14 → the one board');
  for (const f of ['js/core/match-report.js', 'js/games/sideways/lines.js', 'api/report.js', 'api/_lib/sideways-daily.js', 'api/_lib/sideways.js']) assert.doesNotMatch(src(f).replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, ''), /'sideways-v14'/, `${f}: no live sideways-v14`);
});

test('WHAT RANKS: v14 + v15 runs (one road, a fairer grab); a NEW v13 node is judged by its own rules, paid, never ranked', () => {
  assert.equal(RULES, 'v15');
  assert.deepEqual([...RANKED], ['v14', 'v15']);
  assert.deepEqual([...MATCH_RULES], ['v14', 'v15']);
});

test('THE DAILY + A MATCH land on the one board', () => {
  assert.deepEqual(dailyRun('sideways', { c: 61, p: 9 }), { b: BOARD, v: 61, a: 61, ft: '' }, 'a counted daily try → sideways-v13');
  const ex = extractMatch({ id: 'sideways', matchId: 'm1', phase: 'final', mode: 'solo', sv: 1, participants: { u1: true }, settings: {}, results: { u1: { c: 44, p: 3, m: 40, rs: 'v14' } } });
  assert.equal(ex.rows.u1.rec[BOARD], 44, 'a solo run\'s record on sideways-v13');
});

const DEF = boardDef('sideways-v13');
test('THE CARRY (PURE): a v13 row + a v14 row for the same player → ONE row, the best (all time + its week); safe twice', () => {
  const wk = 'w20261214';
  // the v14 best is higher
  const a = carryBoard({ b: { 'sideways-v13': { a: 70, w: 70, wk }, 'sideways-v14': { a: 90, w: 90, wk } } }, 'sideways-v14', 'sideways-v13', DEF);
  assert.deepEqual(a.next.b['sideways-v13'], { a: 90, w: 90, wk });
  assert.equal(a.next.b['sideways-v14'].cr, 1, 'the carried row: kept + marked');
  assert.equal(a.next.b['sideways-v14'].a, 90, 'never deleted');
  assert.equal(carryBoard(a.next, 'sideways-v14', 'sideways-v13', DEF), null, 'a second carry: nothing');
  // the v13 best stays
  const b = carryBoard({ b: { 'sideways-v13': { a: 120, w: 60, wk }, 'sideways-v14': { a: 80, w: 80, wk } } }, 'sideways-v14', 'sideways-v13', DEF);
  assert.deepEqual(b.next.b['sideways-v13'], { a: 120, w: 80, wk }, 'all time the v13 best, this week the v14 one');
  // v14 only
  assert.deepEqual(carryBoard({ b: { 'sideways-v14': { a: 50, w: 50, wk } } }, 'sideways-v14', 'sideways-v13', DEF).next.b['sideways-v13'], { a: 50, w: 50, wk });
  // an older week on v13: the newer (v14's) week wins; an older v14 week never replaces a newer v13 week
  assert.deepEqual(carryBoard({ b: { 'sideways-v13': { a: 99, w: 99, wk: 'w20261207' }, 'sideways-v14': { a: 30, w: 30, wk } } }, 'sideways-v14', 'sideways-v13', DEF).next.b['sideways-v13'], { a: 99, w: 30, wk });
  assert.deepEqual(carryBoard({ b: { 'sideways-v13': { a: 9, w: 9, wk: 'w20261221' }, 'sideways-v14': { a: 30, w: 30, wk } } }, 'sideways-v14', 'sideways-v13', DEF).next.b['sideways-v13'], { a: 30, w: 9, wk: 'w20261221' });
  // nothing to carry
  assert.equal(carryBoard({ b: { 'sideways-v13': { a: 5 } } }, 'sideways-v14', 'sideways-v13', DEF), null);
  assert.equal(carryBoard({}, 'sideways-v14', 'sideways-v13', DEF), null);
  // the rest of the stats untouched
  const c = carryBoard({ xp: 500, g: { sideways: { p: 3 } }, b: { 'jaywalk-solo': { a: 7 }, 'sideways-v14': { a: 12 } } }, 'sideways-v14', 'sideways-v13', DEF);
  assert.deepEqual([c.next.xp, c.next.g, c.next.b['jaywalk-solo']], [500, { sideways: { p: 3 } }, { a: 7 }]);
});

test('THE CARRY (PURE): THE AVERAGE\'s runs added day by day — never doubled, the newest 14 days kept', () => {
  const st = { b: { 'sideways-v13': { a: 70 }, 'sideways-v14': { a: 90 } }, av: { 'sideways-v13': { d20261216: [3, 150], d20261218: [1, 40] }, 'sideways-v14': { d20261218: [2, 180] } } };
  const r = carryBoard(st, 'sideways-v14', 'sideways-v13', DEF);
  assert.deepEqual(r.next.av['sideways-v13'], { d20261216: [3, 150], d20261218: [3, 220] });
  assert.equal(r.avg, 61.7, '370 / 6');
  assert.deepEqual(r.next.av['sideways-v14'], { d20261218: [2, 180] }, 'the retired box kept');
  assert.equal(carryBoard(r.next, 'sideways-v14', 'sideways-v13', DEF), null, 'safe twice: the box is never added again');
  // 14 days kept
  const many = {}; for (let d = 1; d <= 14; d++) many[`d202612${String(d).padStart(2, '0')}`] = [1, 10];
  const r2 = carryBoard({ b: { 'sideways-v14': { a: 1 } }, av: { 'sideways-v13': many, 'sideways-v14': { d20261218: [1, 10], d20261219: [1, 10] } } }, 'sideways-v14', 'sideways-v13', DEF);
  assert.equal(Object.keys(r2.next.av['sideways-v13']).length, 14);
  assert.ok(!r2.next.av['sideways-v13'].d20261201 && r2.next.av['sideways-v13'].d20261219, 'the oldest day out, the newest in');
  // no v14 box: no AVERAGE change
  assert.ok(!('avg' in carryBoard({ b: { 'sideways-v14': { a: 1 } } }, 'sideways-v14', 'sideways-v13', DEF)));
});

test('THE CARRY runs through the server\'s own path: every read of the board, YOUR TABLE / a rank and a report call it first', () => {
  assert.match(src('api/board.js'), /if \(b === CARRY\.to\) await carryIfDue\(now\);/);
  assert.match(src('api/profile.js'), /if \(\(body\.action === 'table' && body\.b === SW_CARRY\.to\) \|\| \(body\.action === 'ranks' && Array\.isArray\(body\.boards\) && body\.boards\.includes\(SW_CARRY\.to\)\)\) await swCarry\(now\);/);
  assert.match(src('api/report.js'), /await carryIfDue\(\);[^\n]*\n\s*send\(res, 200, withShow\(await processReport/);
  const c = src('api/_lib/sw-carry.js');
  assert.match(c, /carryBoard\(cur, CARRY\.from, CARRY\.to, def\)/, 'ONE transaction a player through the PURE step');
  assert.match(c, /boardPaths\(pid, s, \{ hidden, now, only: 'sideways' \}\)/, 'the board rows from the stats — the listing floor + the hide as always');
  assert.match(c, /mark: 'rl\/zz_swcarry14'/, 'the marker lives under rl/ with zz_ (kept by the rl/ prune)');
});
