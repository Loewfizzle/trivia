// BORDERLINE MULTIPLAYER 2B — WHO IS PAID (docs/borderline.md "WHAT A MATCH PAYS"): whole matches under the real director, graded again by the server's own file (api/_lib/borderline-match.js) from what the players sealed.
// An honest match always passes, whatever the clock did; a host's final that says anything else is refused; who did not play is not paid.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { play, stored, right } from './fixtures/borderline-match.mjs';
import { createRoom, apply } from '../js/games/borderline/match/room.js';
import { ranking, choiceIn, limitOf, FIND_AT, GRACE } from '../js/games/borderline/match/logic.js';
import { LIST } from '../js/games/borderline/choices.js';
import { judgeMatch, keysOk, BORDERLINE_COUNTS, PLAYED_ONE_IN } from '../api/_lib/borderline-match.js';
import { borderlineStandings, extractMatch, unreportable, REPORT_GAMES, SOLO_OK } from '../js/core/match-report.js';

const judge = (R, game = R.game) => judgeMatch(stored(game), { marks: stored({ ...R.done, ready: R.ready }), seal: stored(R.seal) });

test('an honest match passes, whatever is played, with 2 to 8 players, and the server\'s places are the podium\'s', () => {
  for (const c of LIST) for (const n of [2, 3, 8]) for (let i = 0; i < 3; i++) {
    const R = play({ n, what: c.id, seed: `${c.id} ${n} ${i}` }), J = judge(R); assert.ok(J.ok, `${c.id} ${n} ${i}: ${J.why}`);
    assert.deepEqual(borderlineStandings(stored(R.game)).map(p => [p.uid, p.rank, p.score, p.ms]).sort(), ranking(R.game).map(p => [p.uid, p.rank, p.right, p.ms]).sort(), `${c.id} ${n}: the same places from \`res\` alone`);
    assert.equal(Object.keys(R.game.tms).length, choiceIn(R.game).last + 1, 'every question\'s own times are kept');
  }
});
test('… on a bad line too: envelopes that take two or three seconds, a phone that drops out and comes back, the last one on the map', () => {
  for (let i = 0; i < 24; i++) {
    const R = play({ n: 2 + i % 5, seed: `bad ${i}`, late: (j, k) => (j * 7 + k * 3 + i) % 5 * 700, off: (u, k) => u === 'u1' && k % 6 === i % 6 }), J = judge(R); assert.ok(J.ok, `${i}: ${J.why}`);
  }
  // everybody has placed the states but one: the clock is cut to ten seconds (fifteen with two), and the server knows why
  for (const n of [2, 3]) { const R = play({ n, seed: `last ${n}`, say: (g, u, j, k) => ({ ms: k === FIND_AT && j === 1 ? 55000 : 2000, a: right(g, k) }) }), [at, ends] = R.game.tms[FIND_AT]; assert.ok(ends - at < limitOf(FIND_AT)); assert.ok(judge(R).ok, judge(R).why); }
});
test('a tie stays a tie: the same picks in the same time share the place, and the time decides when it differs', () => {
  const same = play({ n: 3, what: 'africa', seed: 'tie', say: (g, u, j, k) => ({ ms: 2000, a: j === 2 ? (right(g, k) + 1) % 4 : right(g, k) }) }); assert.ok(judge(same).ok); assert.deepEqual(borderlineStandings(same.game).map(p => p.rank), [1, 1, 3]);
  const x = extractMatch(same.game); assert.deepEqual([x.rows.u0.win, x.rows.u1.win, x.rows.u2.win], [true, true, false]); assert.deepEqual(x.rows.u0.rec, {}, 'no record, no board');
  const time = play({ n: 2, what: 'africa', seed: 'tie', say: (g, u, j, k) => ({ ms: 2000 + j * 500, a: right(g, k) }) }); assert.ok(judge(time).ok); assert.deepEqual(borderlineStandings(time.game).map(p => [p.uid, p.rank]), [['u0', 1], ['u1', 2]]);
  const all = extractMatch(play({ n: 2, what: 'africa', seed: 'tie', say: () => null }).game); assert.deepEqual([all.rows.u0.win, all.rows.u1.win], [false, false], 'nobody answers: nobody\'s win');
});
test('A TAMPERED FINAL PAYS NOBODY: a wrong answer called right, another time, another pick, a swapped winner, a missing step, another country, invented times', () => {
  const R = play({ n: 3, seed: 'cheat' }), no = (patch, what) => { const J = judge(R, apply(structuredClone(R.game), patch)); assert.equal(J.ok, false, what); assert.ok(J.why); return J.why; }, bad = [...Array(16).keys()].find(k => k !== FIND_AT && !R.game.res[k].u0.r);
  assert.ok(judge(R).ok); no({ [`res/${bad}/u0/r`]: 1 }, 'a wrong answer called right'); no({ 'res/3/u1/t': R.game.res[3].u1.t + 1 }, 'one millisecond'); no({ 'res/4/u2/a': (R.game.res[4].u2.a + 2) % 4 }, 'another pick'); const lost = R.game.res[FIND_AT].u0.r === '11111' ? '01111' : '11111'; no({ [`res/${FIND_AT}/u0/r`]: lost }, 'the five states');
  no({ 'res/7': null }, 'a step is missing'); no({ 'res/15': null, 'tms/15': null }, 'the last one'); no({ 'res/16': R.game.res[15] }, 'one too many'); no({ 'tms/5': null }, 'no times'); no({ 'res/2/u1': null }, 'a player missing in a step');
  no({ keys: { c: 'france germany italy spain poland', s: R.game.keys.s } }, 'cards that were not dealt'); no({ seed: 'other' }, 'another deck'); no({ settings: { what: 'africa' } }, 'keys that don\'t belong to the choice'); no({ settings: { what: 'world' } }, 'the states in a round of five countries');
  // the times: a clock that was longer, shorter, or moved so that somebody\'s answer comes too late
  const [at, ends] = R.game.tms[2]; no({ 'tms/2': [at, ends + 4000] }, 'a longer clock'); no({ 'tms/2': [at, ends - 3000] }, 'a shorter one'); no({ 'tms/2': [at - 9000, ends - 9000] }, 'moved away from the answers'); no({ 'tms/2': [at + 9000, ends + 9000] }, 'moved past them');
  const [fa, fe] = R.game.tms[FIND_AT]; no({ [`tms/${FIND_AT}`]: [fa, fa + 5000] }, 'the map\'s clock cut short for nobody'); assert.ok(fe > fa);
});
test('the winner cannot be robbed by moving a question\'s times so that his answer came too late', () => {
  const R = play({ n: 2, what: 'europe', seed: 'rob', say: (g, u, j, k) => ({ ms: j ? 1000 : 3500, a: right(g, k) }) }), G = structuredClone(R.game), k = 4, [at, ends] = G.tms[k], s = Number(R.seal[k].u0.at), move = ends - (s - GRACE - 1000 - 300);
  G.tms[k] = [at - move, ends - move]; G.res[k].u0 = { a: -1, t: limitOf(k), r: 0 }; const u1 = Number(R.seal[k].u1.at); G.res[k].u1.t = Math.max(0, Math.min(limitOf(k), u1 - (at - move))); assert.match(judge(R, G).why, /before its time/);
  // … nor at the first question, which has nothing in front of it
  const F = structuredClone(R.game), [a0, e0] = F.tms[0], go = e0 - (Number(R.seal[0].u0.at) - GRACE - 1001); F.tms[0] = [a0 - go, e0 - go]; F.res[0].u0 = { a: -1, t: limitOf(0), r: 0 }; F.res[0].u1.t = Math.max(0, Math.min(limitOf(0), Number(R.seal[0].u1.at) - (a0 - go))); assert.match(judge(R, F).why, /too late for the first question/);
});
test('A HOST WHOSE CLOCK RUNS BEHIND is an honest host: the map\'s clock cut short by it still counts, up to five seconds; a cut nobody caused does not', () => {
  const R = play({ n: 3, seed: 'behind', say: (g, u, j, k) => ({ ms: k === FIND_AT && j === 1 ? 5000 : 2000, a: right(g, k) }) }), [at, ends] = R.game.tms[FIND_AT]; assert.ok(ends - at < limitOf(FIND_AT)); for (const [by, ok] of [[1000, true], [2500, true], [4500, true], [9000, false]]) { const G = structuredClone(R.game); G.tms[FIND_AT] = [at, ends - by]; const J = judge(R, G); assert.equal(J.ok, ok, `${by} ms behind: ${J.why}`); }
});
test('invented and dropped players: a name that never played changes nothing and is not paid; somebody left out of the result: refused; a mark without its envelope: refused', () => {
  const R = play({ n: 2, seed: 'names' }), G = structuredClone(R.game); G.participants.ghost = true; for (const k of Object.keys(G.res)) G.res[k].ghost = { a: Number(k) === FIND_AT ? ',,,,' : -1, t: limitOf(Number(k)), r: Number(k) === FIND_AT ? '00000' : 0 };
  const J = judge(R, G); assert.ok(J.ok, J.why); assert.deepEqual([...J.played].sort(), ['u0', 'u1']); G.res[0].ghost.r = 1; assert.equal(judge(R, G).ok, false, '… with an answer it never gave');
  const T = play({ n: 3, seed: 'names' }), D = structuredClone(T.game); delete D.participants.u2; for (const k of Object.keys(D.res)) delete D.res[k].u2; assert.equal(judge(T, D).why, 'a dropped player');
  delete T.seal[3].u1; assert.equal(judge(T).why, 'an answer without its seal'); assert.equal(judgeMatch(null).ok, false); assert.equal(judgeMatch({ id: 'borderline' }).ok, false);
});
test('WHO PLAYED: a real answer in a third of the steps; an idle phone\'s own "nothing" is none; somebody who left is paid for what he played', () => {
  assert.equal(PLAYED_ONE_IN, 3); const few = m => (g, u, j, k) => (j ? { ms: k < m ? 2000 : 1e9, a: right(g, k) } : { ms: 1500, a: right(g, k) });
  for (const [what, need] of [['full', 6], ['asia', 4]]) { assert.deepEqual([...judge(play({ n: 2, what, seed: 'few', say: few(need) })).played], ['u0', 'u1'], `${what}: ${need} answers`); assert.deepEqual([...judge(play({ n: 2, what, seed: 'few', say: few(need - 1) })).played], ['u0'], `${what}: ${need - 1} are too few`); }
  const idle = play({ n: 3, seed: 'idle', say: (g, u, j, k) => (j === 2 ? { ms: 1e9, a: 0 } : { ms: 2000, a: right(g, k) }) }); assert.deepEqual([...judge(idle).played], ['u0', 'u1'], 'a phone on the table'); assert.equal(Object.keys(idle.seal).filter(k => idle.seal[k].u2).length, 16, '(it sealed every step by itself)');
  const gone = play({ n: 3, seed: 'left', off: (u, k) => u === 'u2' && k >= 8, say: (g, u, j, k) => ({ ms: 2000, a: right(g, k) }) }); assert.deepEqual([...judge(gone).played], ['u0', 'u1', 'u2'], 'eight of sixteen, then he left');
  const map = play({ n: 2, seed: 'map', say: (g, u, j, k) => (j ? (k === FIND_AT ? { ms: 3000, a: ',,TX,,' } : k < 5 ? { ms: 2000, a: right(g, k) } : { ms: 1e9 }) : { ms: 2000, a: right(g, k) }) }); assert.deepEqual([...judge(map).played], ['u0', 'u1'], 'one state placed is an answer');
});
test('the deal: every deal of every choice belongs to its choice, round after round in one room', () => {
  for (const c of LIST) { const used = {}; for (let i = 0; i < 30; i++) { const R = createRoom({ people: [{ uid: 'a', name: 'A' }, { uid: 'b', name: 'B' }], seed: `deal ${i}`, matchId: `m${i}`, used, now: 1, settings: { what: c.id } }); assert.ok(keysOk(R.game), `${c.id} ${i}`); for (const o of LIST) if (c.kind === 'land' && o.kind === 'land' && o.id !== c.id) assert.ok(!keysOk({ ...R.game, settings: { what: o.id } }), `${c.id} is not ${o.id}`); } }
});
test('SOLO NEVER COUNTS, the switch is one line, and the daily\'s server loads nothing of the match', () => {
  assert.equal(BORDERLINE_COUNTS, true); assert.ok(REPORT_GAMES.includes('borderline')); assert.ok(!SOLO_OK.borderline); assert.equal(unreportable({ id: 'borderline', phase: 'final', participants: { a: true } }), 'too few players'); assert.equal(unreportable({ id: 'borderline', phase: 'solo', participants: { a: true } }), 'not finished');
  const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), rep = read('api/report.js'); assert.match(rep, /borderlineCounts = async \(\) => \{ if \(emulated\(\)\) \{ const t = await val\('testBorderlineCounts'\); if \(t === true \|\| t === false\) return t; \} return BORDERLINE_COUNTS; \}/); assert.match(rep, /borderline: Object\.freeze\(\{ counts: borderlineCounts, board: null/);
  assert.ok(!/from '\.\.\/games\/borderline/.test(read('js/core/match-report.js')), 'match-report.js: nothing of the game'); for (const f of ['api/daily.js', 'api/_lib/dailies.js', 'api/_lib/borderline-daily.js']) assert.ok(!/borderline-match/.test(read(f)), f);
});
