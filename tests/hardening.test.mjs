// THE HARDENING PASS (Dec 13 2026) — the city's share of THE SERVER REVIEW's "BEFORE TELLING STRANGERS" list (Downloads\NEON\reviews\review-dec12.md):
// the PURE halves of each fix (the emulator halves: tests/integration/server.test.mjs "THE HARDENING PASS"). docs/harbor/passes/hardening.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { boardLife, prismVerify, extractMatch, PST_SLACK_MS, maxRushScore, maxRushLines, RUSH_MAX_S } from '../js/core/match-report.js';
import { finalGame } from './fixtures/finals.mjs';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

// ------------------------------------------------------------------------------------------------ B1 — PRISM SCORE RUSH: THE SERVER TIMES THE RUN
test('B1 — boardLife: the board\'s last server-stamped save − the SERVER\'s start stamp (+ the stamp\'s slack); none without a stamp', () => {
  assert.equal(boardLife({ at: 1_000_000 }, 900_000), 100_000 + PST_SLACK_MS);
  assert.equal(boardLife({ at: 1_000_000 }, undefined), null, 'no stamp');
  assert.equal(boardLife({ at: 1_000_000 }, 0), null);
  assert.equal(boardLife({ at: 800_000 }, 900_000), null, 'a board never saved after its stamp');
  assert.equal(boardLife(null, 900_000), null);
});

test('B1 — prismVerify: a SCORE RUSH row\'s `life` comes from the board + the server\'s stamp only (a host\'s own `life` overwritten); untimed = never ranked', () => {
  const U = ['ua', 'ub'], g = finalGame('prism', U, { mode: 'rush' }), at = 5_000_000;
  const boards = Object.fromEntries(U.map(u => [u, { st: 'out', at, sc: g.results[u].sc, ln: g.results[u].ln }]));
  // (the review's p05: the host back-dates everything + writes himself a long life; the server stamped the board 0.1 s before its save)
  const forged = { ...g, playStartAt: at - RUSH_MAX_S * 1000, sd: [RUSH_MAX_S * 1000], results: { ...g.results, ua: { ...g.results.ua, life: RUSH_MAX_S * 1000 } } };
  const lnB = maxRushLines(RUSH_MAX_S) - 1, scB = maxRushScore(lnB, RUSH_MAX_S);
  forged.results.ua = { ...forged.results.ua, sc: scB, ln: lnB };
  const V = prismVerify(forged, { ...boards, ua: { ...boards.ua, sc: scB, ln: lnB } }, { ua: at - 100, ub: at - 200_000 });
  assert.equal(V.game.results.ua.life, 100 + PST_SLACK_MS, 'the host\'s own life is overwritten by the server\'s');
  const ex = extractMatch(V.game);
  assert.equal(ex.rows.ua.rec['prism-rush'], undefined, 'p05 — no record');
  assert.ok(ex.rejected.some(r => r.uid === 'ua' && r.board === 'prism-rush'));
  assert.ok(ex.rows.ub.rec['prism-rush'] > 0, 'the honest rival, stamped 200 s before, ranks');
  // no stamp at all → no record (an old page / /api down at the start) — the match still counts
  const N = extractMatch(prismVerify(g, boards, {}).game);
  assert.equal(N.rows.ua.rec['prism-rush'], undefined); assert.equal(N.rows.ua.c.p, 1);
  // a host-written `life` with no stamp: still none
  assert.equal(prismVerify({ ...g, results: { ...g.results, ua: { ...g.results.ua, life: 999_999 } } }, boards, {}).game.results.ua.life, null);
});

test('B1 — FOUR ON THE FLOOR + PERFECT CLEAR come from the player\'s OWN board (sv.st = pieces, quads, twists, perfect clears), never the host\'s final row', () => {
  const U = ['ua'], g = finalGame('prism', U, { mode: 'rush' }), at = 5_000_000, stamp = { ua: at - 200_000 };
  const flags = (row, board) => { const f = { ...g, results: { ua: { ...g.results.ua, ...row } } }; return (extractMatch(prismVerify(f, { ua: { st: 'out', at, sc: f.results.ua.sc, ln: f.results.ua.ln, ...board } }, stamp).game).rows.ua || {}).f || {}; };
  // the host's row claims a quad + 3 perfect clears; the board says none
  const lied = flags({ best: 'quad', pc: 3, pn: 900 }, { best: '', sv: { st: [300, 0, 0, 0] } });
  assert.ok(!lied.quad && !lied.pc, 'the host\'s words earn nothing');
  // the host's row says nothing; the board has 2 quads + 1 perfect clear
  const real = flags({ best: '', pc: 0, pn: 0 }, { best: 'pc', sv: { st: [300, 2, 0, 1] } });
  assert.equal(real.quad, 1, 'FOUR ON THE FLOOR from the board\'s quads (its best clear says pc)');
  assert.equal(real.pc, 1, 'PERFECT CLEAR from the board');
  // a board with no stamp: a SCORE RUSH's award needs the server's time too
  const f = { ...g, results: { ua: { ...g.results.ua } } };
  assert.ok(!((extractMatch(prismVerify(f, { ua: { st: 'out', at, sc: 1, ln: 60, best: 'quad', sv: { st: [300, 2, 0, 1] } } }, {}).game).rows.ua || {}).f || {}).quad, 'untimed: no award');
});

test('B1 — the wiring: /api/report { pst } stamps once (a transaction, no rule — server-only); the phone asks at its board\'s first save; the report reads pst/{match}', () => {
  const rep = read('api/report.js');
  assert.match(rep, /export async function prismStart\(uid, body, now = Date\.now\(\)\)/);
  assert.match(rep, /ref\(`rooms\/\$\{code\}\/pst`\)\.transaction\(/);
  assert.match(rep, /if \(body && body\.pst !== undefined\) \{\n    \/\/[^\n]*\n    if \(!reportBudget\(uid, Date\.now\(\), clientIp\(req\)\)\)/, 'under the report\'s call budget');
  assert.match(rep, /prismVerify\(game, await rd\(`\$\{R0\}\/prism\/\$\{matchId\}`\), await rd\(`\$\{R0\}\/pst\/\$\{matchId\}`\)\)/);
  const R = JSON.parse(read('database.rules.json')).rules;
  assert.equal(R.rooms.$code.pst, undefined, 'no rule: no phone (the host neither) can write the stamp');
  const view = read('js/games/prism/view.js');
  assert.match(view, /if \(!boardWritable\(game, me\(\), serverNow\(\), myNode\(\)\)\) return;\n    askStart\(\);/);
  assert.match(view, /A\.api\('report', \{ pst: m, code \}\)/);
});
