// FREEFALL — THE TWO MATCH FIXES (SIDEWAYS P5, from the inbox: SIDEWAYS P4B's fresh-eyes review found both in SIDEWAYS's copies, fixed them
// there, and left FREEFALL's — live — for its next pass; docs/freefall.md "THE TWO MATCH FIXES (Dec 6)"):
//   (1) match.js#matchRules — a MATCH's rule set from an ALLOW-LIST (MATCH_RULES = today's — MAGMA A: 'magma'): a first GO naming an old set can never
//       make every honest node of the match refused 'rules'; the host's finalPatch re-scores when the nodes' `rs` moved (as the seed / playAt)
//   (2) match.js#scoreCalls — a REFUSED row (a copy, another rule set, THE THUMB: `bad`, e −1) is OUT in Call the Winner: never called, never
//       counted as "still in" for the bonus
import test from 'node:test';
import assert from 'node:assert/strict';
import { botRun } from '../js/games/freefall/matchsim.js';
import { matchStart, matchRules, scoreCalls, MATCH_RULES, MATCH_RULES_OK, MAGMA_MATCH_AT, MAGMA2_MATCH_AT, CALL_WINDOW_MS, startOf } from '../js/games/freefall/match.js';
import { finalPatch } from '../js/games/freefall/director.js';
import { RULES_DEFAULT, RULE_SETS } from '../js/games/freefall/tuning.js';
import { callBonus } from '../js/core/playlist.js';

const MS = 1000 / 60, CODE = 'TEST', G0 = 1_800_000_000_000;
const nodeOfBot = (B, S, rs = S.rs) => ({ go: S.g0, rs, c: Object.fromEntries(B.chunks.map((k, i) => [i, { s: k.s, at: Math.round(S.playAt + k.at * MS) }])), e: B.end.e });

test('(1) THE ALLOW-LIST: a match plays today\'s set only — a first GO naming the old classic (or a set nobody knows) = the default; the table still judges an old SOLO run', () => {
  assert.deepEqual([...MATCH_RULES], ['magma2']); assert.equal(RULES_DEFAULT, 'magma2');   // (MAGMA A, Dec 17 · MAGMA B, Dec 17: 'magma2')
  assert.ok(MATCH_RULES_OK('magma2')); assert.ok(!MATCH_RULES_OK('magma')); assert.ok(!MATCH_RULES_OK('deep')); assert.ok(!MATCH_RULES_OK('classic')); assert.ok(!MATCH_RULES_OK('zz'));
  assert.ok(MATCH_RULES_OK('deep', MAGMA_MATCH_AT - 1) && !MATCH_RULES_OK('deep', MAGMA_MATCH_AT), 'deep: a match started before the switch only');
  assert.ok(MATCH_RULES_OK('magma', MAGMA2_MATCH_AT - 1) && !MATCH_RULES_OK('magma', MAGMA2_MATCH_AT), 'magma: a match started before MAGMA B\'s switch only');
  assert.ok(RULE_SETS.classic, 'classic stays in the table (an old solo run is judged by its own set)');
  for (const rs of ['classic', 'zz', undefined, 'deep', 'magma', 'magma2']) assert.equal(matchRules({ A: { go: G0, rs } }), 'magma2', `a first GO naming ${rs}`);
  // two GOs: the first one names classic, the later one deep → still deep (THE FIRST GO's, through the list)
  assert.equal(matchRules({ A: { go: G0, rs: 'classic' }, B: { go: G0 + 40, rs: 'magma2' } }), 'magma2');
  assert.equal(matchStart(CODE, 'm', { A: { go: G0, rs: 'classic' } }).rs, 'magma2');
  // the game's own (no node to read) keeps its set — an UNPROVEN stand-in included
  assert.equal(startOf({ mode: 'match', phase: 'play', seed: 's', playAt: 1, g0: 0, rs: 'deep' }, null, CODE).rs, 'deep');
});

test('(1) THE HOST RE-SCORES ON THE NODES\' SET: the game fixed `classic` at the count (before the first GO\'s `rs` landed) → the podium judges the honest deep nodes, never refuses them', () => {
  const S = matchStart(CODE, 'rs-moved', { X: { go: G0, rs: 'magma2' } });
  const A = botRun(S.seed, 1, { bot: 'good' }), B = botRun(S.seed, 2, { bot: 'human' });
  const runs = { [A.uid]: nodeOfBot(A, S), [B.uid]: { ...nodeOfBot(B, S), go: S.g0 + 30 } };
  const game0 = { mode: 'match', matchId: 'rs-moved', phase: 'play', participants: { [A.uid]: { name: 'A' }, [B.uid]: { name: 'B' } }, seed: S.seed, playAt: S.playAt, g0: S.g0, rs: 'classic' };
  const p = finalPatch(game0, runs, S.playAt + 600000, CODE);
  assert.equal(p.rs, 'magma2', 'the patch carries the nodes\' set');
  for (const u of [A.uid, B.uid]) { assert.ok(!p.results[u].bad, `${u}: judged, not refused (${p.results[u].bad})`); assert.ok(p.results[u].f > 0, `${u}: floors ${p.results[u].f}`); }
  // the same game already on magma: nothing moved, no rs in the patch
  const p2 = finalPatch({ ...game0, rs: 'magma2' }, runs, S.playAt + 600000, CODE);
  assert.equal(p2.rs, undefined); assert.deepEqual(p2.results, p.results);
});

test('(2) CALL THE WINNER: a REFUSED row is OUT — it can not be called, and never counts as "still in" for the bonus', () => {
  const playAt = G0 + 2000, outAt = e => playAt + e * MS;
  const participants = { A: {}, B: {}, C: {} };
  const results = { A: { f: 0, t: 0, w: '', e: -1, bad: 'copy' }, B: { f: 20, t: 300, w: 'out', e: 300 }, C: { f: 50, t: 900, w: 'out', e: 900 } };
  // B (out at 300) called C — the winner: the bonus counts the players STILL IN then = C alone (A was refused — never "in")
  let runs = { A: { go: G0 }, B: { go: G0, k: { w: 'C', at: outAt(300) + 1000 } }, C: { go: G0 } };
  let calls = scoreCalls({ participants, playAt }, runs, results);
  assert.deepEqual(calls.B, { w: 'C', ok: true, bonus: callBonus(1) }, 'B → C right; still in = 1 (C), the refused A not counted');
  assert.equal(callBonus(1), 0); assert.ok(callBonus(2) > 0, '(the old count — A "still in" — raised the bonus)');
  // B called A — refused: no call counted at all
  runs = { A: { go: G0 }, B: { go: G0, k: { w: 'A', at: outAt(300) + 1000 } }, C: { go: G0 } };
  calls = scoreCalls({ participants, playAt }, runs, results);
  assert.equal(calls.B, undefined, 'a refused row can never be called');
  // a refused row's own call never counts either (its end is −1)
  runs = { A: { go: G0, k: { w: 'C', at: playAt + 5000 } }, B: { go: G0 }, C: { go: G0 } };
  assert.equal(scoreCalls({ participants, playAt }, runs, results).A, undefined);
  assert.ok(CALL_WINDOW_MS > 0);
});
