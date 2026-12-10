// FREEFALL LONE ROOM (the owner, Dec 2 — docs/freefall.md TRUSTED SCORING "A RUN ALONE IN A ROOM"): a proof game's MATCH where only ONE player
// really played is paid as a solo run (api/report.js#asSoloRow) — its PROVEN run keeps what a solo cartridge run earns: the per-run board, THE
// AVERAGE, the replay's cards (core/match-report.js#loneExtras); never a win / a placing / a match-only card; THE HOLD + THE DAILY CEILING still
// apply. The PURE halves (the /api half: tests/integration/server.test.mjs "FREEFALL LONE ROOM").
import test from 'node:test';
import assert from 'node:assert/strict';
import { extractMatch, loneExtras, loneHeld, LONE_RUN, SOLO_OK } from '../js/core/match-report.js';
import { matchStep, DAILY_CEILING } from '../js/core/progress.js';
import { streakDay } from '../js/core/streak.js';

const NOW = Date.UTC(2026, 11, 2, 1, 10);   // (a FIXED test clock — Dec 1, 8:10 pm New York: the owner's match)
// (api/report.js#asSoloRow — the same shape: the row a lone room is paid as; report.js reaches firebase-admin, so the unit job keeps its own copy)
const asSoloRow = row => ({ rank: (row && row.rank) || 1, win: false, solo: true, c: { p: 1 }, rec: {}, ...(row && row.sv === 1 ? { sv: 1 } : {}) });
const lone = (gid, row, result) => ({ ...asSoloRow(row), ...(loneExtras(gid, row, result) || {}) });
/** the owner's match: BEN fell 208 floors (21 blazes), the rival never passed a floor — the server's own replay of both nodes */
const ffGame = (ben = { f: 208, t: 9000, w: 'dark', b: 120, br: 14, bl: 21, ft: 'reachedHarbor reachedBottom' }) => ({ id: 'freefall', matchId: 'm1', phase: 'final', mode: 'match', sv: 1,
  participants: { ben: true, zack: true }, settings: {}, results: { ben, zack: { f: 0, t: 400, w: 'dark', b: 0, br: 0 } } });

test('LONE_RUN: FREEFALL · HIGH RISE · JAYWALK (+ SIDEWAYS, being built) — the proof games, each a SOLO cartridge, each its per-run board', () => {
  assert.deepEqual(Object.keys(LONE_RUN).sort(), ['freefall', 'highrise', 'jaywalk', 'sideways']);   // (SIDEWAYS P4A: + SIDEWAYS — hidden)
  for (const [gid, L] of Object.entries(LONE_RUN)) { assert.equal(SOLO_OK[gid], true, `${gid} plays solo`); assert.equal(L.board, gid === 'sideways' ? 'sideways-v11' : `${gid}-solo`); }   // (SIDEWAYS P6: THE FRESH BOARD · 7B: ONE FRESH BOARD — `sideways-v11`)
  assert.deepEqual(LONE_RUN.jaywalk.drop, ['mothership'], 'JAYWALK\'s match card never comes from a lone room (a solo run never earns it)');
});

test('the owner\'s 208: the match row → the lone row keeps freefall-solo 208, THE AVERAGE (208), the cards — no win, no placing', () => {
  const g = ffGame(), ex = extractMatch(g), row = ex.rows.ben;
  assert.deepEqual([row.rec['freefall-solo'], row.win, row.sv], [208, true, 1], 'the match row: the run + the win (2 named)');
  const L = lone('freefall', row, g.results.ben);
  assert.deepEqual(L, { rank: 1, win: false, solo: true, c: { p: 1 }, rec: { 'freefall-solo': 208 }, sv: 1, lr: 1, av: { 'freefall-solo': 208 }, f: { harbor: 1, bottom: 1 } });
  assert.equal(asSoloRow(row).rec && Object.keys(asSoloRow(row).rec).length, 0, 'before this pass: rec {} — the 208 reached no board');
});

test('matchStep: the lone row = a proven SOLO run — the best (beats 199, all time + this week), THE AVERAGE, the cards, a counted play; never a win', () => {
  const g = ffGame(), row = lone('freefall', extractMatch(g).rows.ben, g.results.ben);
  const s0 = { xp: 5000, b: { 'freefall-solo': { a: 199, w: 186, wk: 'w0' } }, cp: 40, g: { freefall: { p: 30, w: 9 } } };
  const r = matchStep(s0, { key: 'ROOM_m1', gid: 'freefall', row, n: 1, now: NOW });
  assert.ok(!r.skip);
  assert.deepEqual(r.pbs.map(p => [p.b, p.v, p.prev]), [['freefall-solo', 208, 199]], 'a 208 beats the 199 best');
  assert.equal(r.next.b['freefall-solo'].a, 208); assert.equal(r.next.b['freefall-solo'].w, 208, '… and this week\'s');
  assert.deepEqual(r.next.av['freefall-solo'], { [streakDay(NOW)]: [1, 208] }, 'THE AVERAGE: the run\'s floors on its streak day');
  assert.deepEqual([r.next.pa.gf['freefall-harbor'], r.next.pa.gf['freefall-bottom'], r.next.pa.gf['freefall-terminal']], [1, 1, undefined], 'the cards: the replay\'s feats');
  assert.equal(r.next.cp, 41, 'a counted play');
  assert.equal(r.next.g.freefall.w, 9, 'NO win'); assert.ok(r.solo && r.xp.parts.every(p => p.k !== 'win'), 'paid as a solo run (no win XP)');
});

test('THE HOLD still applies: a too-perfect lone run has no `sv` → nothing beyond the solo row; its /admin row a SOLO run\'s', () => {
  const g = ffGame({ f: 208, t: 9000, w: 'dark', b: 3, br: 60, ft: 'reachedHarbor terminal reachedBottom' }), ex = extractMatch(g);
  assert.equal(ex.rows.ben.sv, undefined, 'held: no verified play');
  assert.equal(loneExtras('freefall', ex.rows.ben, g.results.ben), null, 'held → nothing beyond the solo row');
  const h = ex.rejected.find(r => r.uid === 'ben');
  assert.deepEqual([h.v, h.so], ['held', 0], 'the match path names it a match run');
  assert.deepEqual((x => [x.so, x.ff, x.f])(loneHeld('freefall', h)), [1, 'harbor terminal bottom', 208], 'the lone room: a SOLO run\'s /admin row — a RELEASE writes the average + the counted play');
  assert.deepEqual(loneHeld('jaywalk', { uid: 'a', v: 'held', so: 0, ff: 'boom mothership ufo' }).ff, 'boom ufo', 'JAYWALK: never the mothership card');
  assert.deepEqual(loneHeld('freefall', { uid: 'a', board: 'freefall-solo', v: 'forged' }), { uid: 'a', board: 'freefall-solo', v: 'forged' }, 'a refused run: untouched');
});

test('a refused run, a run with no replay, every other game: nothing beyond the bare solo row (every other game\'s lone room unchanged)', () => {
  const g = ffGame();
  assert.equal(loneExtras('freefall', extractMatch(g).rows.ben, { ...g.results.ben, bad: 'forged' }), null);
  assert.equal(loneExtras('freefall', { rank: 1, rec: { 'freefall-solo': 208 } }, g.results.ben), null, 'no `sv` (no server replay): nothing');
  assert.equal(loneExtras('freefall', extractMatch(g).rows.ben, null), null, 'no replay row: nothing');
  for (const gid of ['overclock', 'prism', 'holdem', 'cipher']) assert.equal(loneExtras(gid, { rank: 1, sv: 1, rec: { [`${gid}-x`]: 9 }, f: { a: 1 } }, { f: 9 }), null, `${gid}: the bare solo row, as before`);
  const plainSolo = { rank: 2, win: false, solo: true, c: { p: 1 }, rec: {} };
  assert.deepEqual(lone('overclock', { rank: 2, win: true, rec: { 'overclock-quick': 900 } }, {}), plainSolo, 'OVERCLOCK\'s lone room: rec {} as ever');
});

test('JAYWALK + HIGH RISE (Group 2): the per-run best, THE AVERAGE (lanes · floors — never the tower\'s sort number), the cards + splits; never the mothership', () => {
  const jw = lone('jaywalk', { rank: 1, win: true, sv: 1, rec: { 'jaywalk-solo': 212 }, f: { boom: 1, mothership: 1 }, sp: [1200, 2500] }, { l: 212 });
  assert.deepEqual([jw.rec, jw.av, jw.f, jw.sp, jw.win], [{ 'jaywalk-solo': 212 }, { 'jaywalk-solo': 212 }, { boom: 1 }, [1200, 2500], false]);
  const hr = lone('highrise', { rank: 1, win: true, sv: 1, rec: { 'highrise-solo': 61_000_123 }, f: { clouds: 1 } }, { f: 61, p: 40 });
  assert.deepEqual([hr.rec, hr.av, hr.f], [{ 'highrise-solo': 61_000_123 }, { 'highrise-solo': 61 }, { clouds: 1 }]);
});

test('THE DAILY CEILING still applies: a lone room past the 20th room match pays nothing (and counts toward the 20); a plain solo run keeps its own cap', () => {
  const g = ffGame(), row = lone('freefall', extractMatch(g).rows.ben, g.results.ben), dk = streakDay(NOW);
  const at = n => ({ xp: 5000, day: { k: dk, g: { freefall: 1 }, n } });
  const capped = matchStep(at(DAILY_CEILING), { key: 'R_m21', gid: 'freefall', row, n: 1, now: NOW });
  assert.equal(capped.capped, true, 'the 21st: capped'); assert.equal(capped.xp.total, 0); assert.deepEqual(capped.pbs, [], '… no board');
  assert.equal(capped.next.b, undefined, '… no best written'); assert.equal(capped.next.av, undefined, '… no average');
  const room21 = matchStep(at(DAILY_CEILING), { key: 'R_m21b', gid: 'freefall', row: { rank: 1, win: true, c: { p: 1, w: 1 }, rec: { 'freefall-solo': 208 }, sv: 1 }, n: 2, now: NOW });
  assert.equal(room21.capped, true, 'a real 21st room match: capped, as ever');
  const ok = matchStep(at(DAILY_CEILING - 1), { key: 'R_m20', gid: 'freefall', row, n: 1, now: NOW });
  assert.ok(!ok.capped && ok.pbs.length === 1, 'the 20th: counted'); assert.equal(ok.next.day.n, DAILY_CEILING, '… and it counts toward the ceiling (a ROOM match)');
  const solo = matchStep(at(DAILY_CEILING), { key: 'R_s1', gid: 'freefall', row: { ...asSoloRow({ sv: 1 }), rec: { 'freefall-solo': 50 }, av: { 'freefall-solo': 50 } }, n: 1, now: NOW });
  assert.ok(!solo.capped && solo.xp.total >= 0 && solo.pbs.length === 1, 'a SOLO cartridge run past 20 room matches: its own cap, as before');
  assert.equal(solo.next.day.n, DAILY_CEILING, '… never counted toward the room ceiling');
});
