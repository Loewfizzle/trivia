// THE HELD WINNER (FREEFALL WRAP, Nov 30 — docs/freefall.md "THE HELD WINNER"): a HELD (too-perfect) run never takes a match's win — the best
// NON-held run does, as if first (rank 1, the wins board, the win XP, Call the Winner). ONE rule in core/match-report.js for FREEFALL · JAYWALK ·
// HIGH RISE. The /api half (the night's points, the XP paid, RELEASE): tests/integration/server.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { extractMatch, heldWinners } from '../js/core/match-report.js';
import { dedupePids } from '../js/core/progress.js';
import { matchXp } from '../js/core/ranks.js';
import { nightPoints, nightStandings } from '../js/core/night.js';
import { callBonus } from '../js/core/playlist.js';
import { scoreCalls as ffCalls, CALL_WINDOW_MS } from '../js/games/freefall/match.js';
import { scoreCalls as hrCalls } from '../js/games/highrise/match.js';
import { scoreCalls as jwCalls } from '../js/games/jaywalk/logic.js';

// ONE row maker a game: place k of a finished match (deeper first), held or honest
const GAMES = {
  freefall: { row: (k, h) => ({ f: 190 - k * 10, t: 9000 + k, w: 'red', e: 9100 - k * 1000, b: h ? 2 : 140, br: h ? 80 : 9 }), calls: ffCalls },
  highrise: { row: (k, h) => ({ f: 120 - k * 10, t: 9000 + k, p: 20, s: 4, w: 'miss', e: 9100 - k * 1000, ...(h ? { hh: 1, hy: 'window', hn: 90, hm: 100 } : {}) }), calls: hrCalls },
  jaywalk: { row: (k, h) => ({ l: 300 - k * 10, t: 9000 + k, w: 'car', e: 9100 - k * 1000, ...(h ? { hh: 1, hw: 30, hm: 28, hmd: 1 } : {}) }), calls: jwCalls },
};
const match = (id, rows) => ({ id, matchId: 'm1', phase: 'final', mode: 'match', sv: 1, playAt: 1_000_000, participants: Object.fromEntries(Object.keys(rows).map(u => [u, true])), settings: {}, results: rows });

for (const [id, G] of Object.entries(GAMES)) {
  test(`${id} — a held 1st of three: the 2nd wins as if first (rank 1, the wins board, the win XP); the held row keeps its place, no win; the 3rd is untouched`, () => {
    const ex = extractMatch(match(id, { a: G.row(0, true), b: G.row(1), c: G.row(2) })), R = ex.rows;
    assert.deepEqual([R.a.win, R.a.c.w, R.a.rank, R.a.sv], [false, undefined, 1, undefined]);
    assert.deepEqual([R.b.win, R.b.c.w, R.b.rank, R.b.sv], [true, 1, 1, 1]);
    assert.deepEqual([R.c.win, R.c.c.w, R.c.rank], [false, undefined, 3]);
    assert.deepEqual(ex.hw, { w: ['b'], h: ['a'] });
    assert.ok(Object.keys(R.b.rec).length === 1 && !Object.keys(R.a.rec).length, 'the board rows as ever: the honest run\'s, never the held one\'s');
    assert.ok(ex.rejected.some(r => r.uid === 'a' && r.v === 'held'));
    assert.ok(matchXp({ rank: R.b.rank, win: R.b.win, n: 3 }).parts.some(p => p.k === 'win'));
    assert.ok(R.a.held === undefined && R.b.held === undefined, 'nothing on a row says held');
  });
  test(`${id} — a held 2nd changes nothing · all held = nobody wins · the only other run refused = nobody · a full tie stays a draw`, () => {
    let ex = extractMatch(match(id, { a: G.row(0), b: G.row(1, true), c: G.row(2) }));
    assert.deepEqual(['a', 'b', 'c'].map(u => [ex.rows[u].rank, ex.rows[u].win]), [[1, true], [2, false], [3, false]]); assert.equal(ex.hw, undefined);
    ex = extractMatch(match(id, { a: G.row(0, true), b: G.row(1, true), c: G.row(2, true) }));
    assert.ok(Object.values(ex.rows).every(r => !r.win && !r.c.w)); assert.equal(ex.hw, undefined);
    ex = extractMatch(match(id, { a: G.row(0, true), b: { ...G.row(9), f: 0, l: 0, bad: 'copy' }, c: { ...G.row(9), f: 0, l: 0, bad: 'chunks' } }));
    assert.ok(Object.values(ex.rows).every(r => !r.win)); assert.equal(ex.hw, undefined);
    ex = extractMatch(match(id, { a: G.row(0, true), b: G.row(0) }));
    assert.ok(Object.values(ex.rows).every(r => r.rank === 1 && !r.win), 'the same score at the same tick: a draw'); assert.equal(ex.hw, undefined);
    // two held on top: the honest third wins; a two-player match: the other one
    ex = extractMatch(match(id, { a: G.row(0, true), b: G.row(1, true), c: G.row(2), d: G.row(3) }));
    assert.deepEqual([ex.rows.c.win, ex.rows.c.rank, ex.rows.a.win, ex.rows.b.win, ex.rows.b.rank, ex.rows.d.win], [true, 1, false, false, 2, false]);
    ex = extractMatch(match(id, { a: G.row(0, true), b: G.row(1) })); assert.equal(ex.rows.b.win, true);
    // an honest run that SHARES first with a held one already has the win
    ex = extractMatch(match(id, { a: G.row(0, true), b: G.row(0), c: G.row(1) })); assert.deepEqual([ex.rows.a.win, ex.rows.b.win, ex.hw], [false, true, undefined]);
    // no held row at all: the rows every match always had
    ex = extractMatch(match(id, { a: G.row(0), b: G.row(1) })); assert.deepEqual([ex.rows.a.win, ex.rows.b.win, ex.hw], [true, false, undefined]);
  });
  test(`${id} — CALL THE WINNER is judged against who really won: the call on the honest run is right, the one on the held run wrong`, () => {
    const g = match(id, { a: G.row(0, true), b: G.row(1), c: G.row(2), d: G.row(3) }), go = 999_000, out = u => g.playAt + g.results[u].e * 1000 / 60;
    const runs = { a: { go }, b: { go }, c: { go, k: { w: 'b', at: out('c') + CALL_WINDOW_MS - 1000 } }, d: { go, k: { w: 'a', at: out('d') + 1000 } } };
    const before = G.calls(g, runs, g.results), after = G.calls(g, runs, g.results, extractMatch(g).hw.w);
    assert.deepEqual([before.c.ok, before.d.ok], [false, true]);
    assert.deepEqual(after.c, { w: 'b', ok: true, bonus: callBonus(2) }); assert.deepEqual(after.d, { w: 'a', ok: false, bonus: 0 });
  });
}
test('THE TIES: the honest runs all tied with each other = a draw among them; two of three tied = both (a shared first)', () => {
  const rows = (...r) => Object.fromEntries(r.map((x, i) => ['abcd'[i], { rank: x }]));
  assert.deepEqual(heldWinners(rows(1, 2, 2), ['a'], {}), []); assert.deepEqual(heldWinners(rows(1, 2, 2, 4), ['a'], {}), ['b', 'c']);
  assert.deepEqual(heldWinners(rows(1, 2), [], {}), []); assert.deepEqual(heldWinners({}, ['a'], {}), []);
});
test('ONE PROFILE, ONE SEAT stands: a script on one seat + an honest run on the other never hands its own profile the win', () => {
  const rows = { zz: { rank: 1, win: false }, aa: { rank: 1, win: true } }, pids = { zz: 'p1', aa: 'p1' };
  assert.deepEqual(dedupePids(rows, pids), { zz: 'p1' }, 'the row that did not win is the one kept');
});
test('THE NIGHT: 1st\'s points to who won, 2nd\'s to the held first — the standings count ONE win (api/_lib/held.js#passNight writes exactly this)', () => {
  const p = nightPoints([{ uid: 'a', rank: 1 }, { uid: 'b', rank: 2 }, { uid: 'c', rank: 3 }]);
  assert.deepEqual(p, { a: 3, b: 2, c: 1 });
  const st = nightStandings({ m: { g: 'freefall', p: { ...p, a: 2, b: 3 }, n: {} } });
  assert.deepEqual(st.map(r => [r.uid, r.points, r.wins]), [['b', 3, 1], ['a', 2, 0], ['c', 1, 0]]);
});
