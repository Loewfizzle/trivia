// SIDEWAYS P4B — THE FRESH-EYES REVIEW's finds, pinned (docs/games/passes/sideways-p4b.md "THE FRESH-EYES REVIEW"): (1) a first GO naming
// `v4` can never make a match's rule set (else every honest `v5` node was refused 'rules') + the host follows `rs` · (2) THE COPYCAT finds a
// copy DELAYED by a few ticks (a constant offset) · (3) every ghost on ITS OWN ROAD: a rival caught up after a minute's gap is still right ·
// (4) a refused row is never "still on the road" for Call the Winner.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, resetRun, tick } from '../js/games/sideways/engine.js';
import { TICK_HZ, RULE_SETS } from '../js/games/sideways/tuning.js';
import { RULES, MATCH_RULES, packLog, finalCount, packRange } from '../js/games/sideways/proof.js';
import { seedOf } from '../js/games/sideways/logic.js';
import { createSim, botRun } from '../js/games/sideways/matchsim.js';
import { createGhost, feedGhost, stepGhost } from '../js/games/sideways/ghosts.js';
import { matchStart, matchRules, scoreCalls, GO_LEAD_MS } from '../js/games/sideways/match.js';
import { sidewaysMatch, copyScore, isCopy } from '../api/_lib/sideways.js';

const MS = 1000 / TICK_HZ, G0 = 1_800_000_000_000, CODE = 'RVW';
const nodeOf = (B, playAt, goAt, rs = RULES) => { const c = {}; B.chunks.forEach((k, i) => { c[i] = { s: k.s, at: Math.round(playAt + k.at * MS) }; }); return { go: goAt, rs, c, e: B.end.e }; };

test('(1) A MATCH NEVER TAKES v4: a first GO naming it can not refuse the honest phones; the match\'s set is from the allow-list', () => {
  assert.deepEqual([...MATCH_RULES], ['v14', 'v15']);   // (v13: v13 only (THE GEMS + SMART TRAFFIC on every phone) · THE LATE GAME: v12 only · 7B: v11 only (THE COP CHASE on every phone) · 7A: v10 only (JUMPS on every phone) · FIX A: v9 only (THE CURVE KEEPS CLIMBING on every phone) · P6B: v8 only · P6: v7 only; older roads: never a match's)
  assert.equal(matchRules({ a: { go: G0, rs: 'v5' }, b: { go: G0 + 9, rs: 'v14' } }), RULES);
  assert.equal(matchRules({ a: { go: G0, rs: 'v12' }, b: { go: G0 + 9, rs: 'v14' } }), RULES, 'v13: a first GO on v12 (THE LATE GAME\'s deploy) is never the match set');
  assert.equal(matchRules({ a: { go: G0, rs: 'v11' }, b: { go: G0 + 9, rs: 'v14' } }), RULES, 'THE LATE GAME: a first GO on v11 (7B\'s deploy) is never the match set');
  assert.equal(matchRules({ a: { go: G0, rs: 'v4' }, b: { go: G0 + 9, rs: 'v14' } }), RULES, 'the first GO\'s v4 is never the match\'s');
  const S = matchStart(CODE, 'r1', { a: { go: G0 } }), sim = createSim(S.seed, 4, { skills: ['great', 'decent', 'decent', 'first'], cap: 90 * TICK_HZ });
  const nodes = {};
  sim.runs.forEach((B, k) => { nodes[B.uid] = nodeOf(B, S.playAt, G0 + 5 + k); });
  const atk = botRun(S.seed, 9, { skill: 'novice', cap: 90 * TICK_HZ }); nodes.atk = nodeOf(atk, S.playAt, G0, 'v4');
  const M = sidewaysMatch({ code: CODE, matchId: 'r1', uids: Object.keys(nodes), nodes });
  assert.equal(M.game.rs, 'v15');
  for (const B of sim.runs) assert.ok(!M.game.results[B.uid].bad, `${B.uid}: judged (not refused for the attacker's set)`);
  assert.equal(M.game.results.atk.bad, 'rules', 'only the node naming another set is refused');
});

test('(2) THE COPYCAT finds a copy DELAYED by 1 … 12 ticks (a constant offset); honest bots stay far under the line', () => {
  const seed = seedOf(CODE, 'cp', G0), src = botRun(seed, 0, { skill: 'great', cap: 120 * TICK_HZ });
  for (const d of [1, 3, 5, 8, 12]) {
    // the copier plays the source's inputs d ticks late, live, until its own out
    const R = createRun(); resetRun(R, seed, RULE_SETS[RULES]);
    const ev = src.log.map(e => (((e >> 2) + d) << 2) | (e & 3));
    let i = 0, inp = 0;
    while (R.car.st === 0 && R.car.t < 120 * TICK_HZ) { while (i < ev.length && (ev[i] >> 2) <= R.car.t + 1) { inp = ev[i] & 3; i++; } tick(R, inp); }
    const cp = Array.from(R.log.subarray(0, R.n)), s = copyScore(src.log, cp);
    if (cp.length < 60) continue;
    assert.ok(isCopy(s) && Math.abs(s.d - d) <= 1, `a copy ${d} ticks late: caught (row ${s.row}, offset ${s.d} — ±1 is the match's own tolerance)`);
  }
  let worst = 0;
  for (let r = 0; r < 6; r++) {
    const sim = createSim(seedOf(CODE, `h${r}`, G0), 8, { cap: 75 * TICK_HZ });
    for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) worst = Math.max(worst, copyScore(sim.runs[a].log, sim.runs[b].log).row);
  }
  assert.ok(worst < 40, `honest bots: the longest row alike ${worst} (the line 40)`);
});

test('(3) EVERY GHOST ON ITS OWN ROAD: after a 70 s gap (a phone back from the background), each rival caught up at once is still right', () => {
  const seed = seedOf(CODE, 'gap', G0), sim = createSim(seed, 5, { skills: ['great', 'great', 'decent', 'great', 'decent'] });
  const G = sim.runs.map(() => createGhost(seed, RULE_SETS[RULES]));
  const truth = sim.runs.map(B => { const R = createRun(); resetRun(R, seed, RULE_SETS[RULES]); return R; });
  const at = (k, t) => { const R = truth[k], L = sim.runs[k].log; while (R.car.st === 0 && R.car.t < t) { let inp = R.car.inp; for (const e of L) if ((e >> 2) === R.car.t + 1) inp = e & 3; tick(R, inp); } return R.car; };
  let wrong = 0, checked = 0;
  for (const t of [600, 600 + 70 * TICK_HZ, 600 + 75 * TICK_HZ]) {
    const nodes = sim.reveal(t);
    sim.runs.forEach((B, k) => { feedGhost(G[k], nodes[B.uid]); stepGhost(G[k], t, t * MS); });
    sim.runs.forEach((B, k) => { const K = at(k, t); if (K.st === 0 && !G[k].held && !G[k].lost) { checked++; if (Math.abs(G[k].corners - K.corners) > 1 || G[k].over) wrong++; } });
  }
  assert.ok(checked >= 6 && wrong === 0, `${wrong} of ${checked} ghosts wrong after the gap`);
});

test('(4) CALL THE WINNER: a refused row can not be called, nor raise the bonus', () => {
  const parts = { a: true, b: true, c: true }, game = { participants: parts, playAt: G0 + GO_LEAD_MS };
  const res = { a: { c: 40, t: 3000, w: 'out', e: 3100 }, b: { c: 12, t: 900, w: 'out', e: 1000 }, c: { c: 0, t: 0, w: '', e: -1, bad: 'copy' } };
  const runs = { a: { go: G0 }, b: { go: G0 + 3, k: { w: 'c', at: game.playAt + 1000 * MS + 1000 } }, c: { go: G0 + 4 } };
  assert.deepEqual(scoreCalls(game, runs, res), {}, 'calling a refused (copy) player counts for nothing');
  void packLog; void finalCount; void packRange;
});
