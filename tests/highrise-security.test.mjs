// HIGH RISE — THE SECURITY PASS (Dec 17 — docs/games/passes/highrise-security.md): the unit half.
//   GROUP 0 — THE PODIUM FROM AN EMPTY MIRROR (the inbox, Dec 16 — FREEFALL's `hasNodes`): director.js#rescoredNow
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, finalPatch, rescoredNow, hasNodes } from '../js/games/highrise/director.js';
import { seedOf, GO_LEAD_MS } from '../js/games/highrise/logic.js';
import { packFrom } from '../js/games/highrise/proof.js';
import { gaussBot, playBot } from '../js/games/highrise/bot.js';
import { createRun } from '../js/games/highrise/engine.js';
import { judgeRun } from '../js/games/highrise/replay.js';
import { TICK_HZ } from '../js/games/highrise/tuning.js';

const CODE = 'MOON', M = 'msec17', T0 = 1_800_000_000_000;
const ms = tick => Math.round(tick * 1000 / TICK_HZ);

/** a finished 3-player match: the HOST's podium (scored from every node) + the nodes themselves */
function finished() {
  const us = ['u1', 'u2', 'u3'], P = Object.fromEntries(us.map(u => [u, true]));
  const g = createGame({ matchId: M, settings: {}, participants: P, now: T0, seed: 'x' });
  const g0 = T0 + 1500, playAt = g0 + GO_LEAD_MS, seed = seedOf(CODE, M, g0);
  const runs = {};
  us.forEach((u, i) => {
    const taps = playBot(createRun({ seed, mode: 'match' }), gaussBot({ sigmaMs: [10, 40, 80][i], seed: `sec${u}` }));
    const want = judgeRun({ seed, mode: 'match', taps }), c = {};
    taps.forEach((t, k) => { c[k] = { s: packFrom(taps, k, k + 1), at: playAt + ms(t) + 250 }; });
    runs[u] = { go: g0 + i * 20, rs: 'classic', ...(taps.length ? { c } : {}), e: { f: want.floor, t: want.tick, w: want.cause } };
  });
  const endAt = playAt + 400_000, fin = { ...g, phase: 'play', seed, playAt, g0, ...finalPatch({ ...g, phase: 'play', seed, playAt, g0 }, runs, endAt, CODE) };
  return { fin, runs, endAt };
}

test('GROUP 0 — THE PODIUM FROM AN EMPTY MIRROR: a phone whose mirror holds none of the match\'s nodes keeps the HOST\'s podium (red on the code before: it re-scored nothing → every player 0)', () => {
  const { fin, runs, endAt } = finished();
  const floors = g => Object.fromEntries(Object.entries(g.results).map(([u, r]) => [u, r.f]));
  const host = floors(fin);
  assert.ok(Object.values(host).some(f => f > 0), 'the host scored real towers');
  // the trap the inbox names: the host's own step on an EMPTY set = every player nothing (what view.js#scoredNow showed before)
  assert.ok(Object.values(finalPatch(fin, {}, endAt, CODE).results).every(r => !r.f), 'finalPatch over nothing scores every player 0');
  for (const empty of [null, undefined, {}, { u1: {}, u2: { c: {} } }, { u1: { go: 0 } }, { ghost: { go: T0 } }]) {
    assert.equal(hasNodes(fin, empty), false, `no node with a GO: ${JSON.stringify(empty)}`);
    const shown = rescoredNow(fin, empty, endAt + 5000, CODE);
    assert.equal(shown, fin, 'the host\'s podium, untouched');
    assert.deepEqual(floors(shown), host);
  }
  // nodes in the mirror: re-scored from them (the late phone's own podium — S1) — the podium's moment stays the host's
  assert.equal(hasNodes(fin, runs), true);
  const again = rescoredNow(fin, runs, endAt + 5000, CODE);
  assert.deepEqual(floors(again), host, 'the same nodes = the same podium');
  assert.equal(again.endAt, fin.endAt, 'the host\'s moment kept'); assert.equal(again.phaseStartAt, fin.phaseStartAt);
  // ONE node only (the others not mirrored yet): re-scored from what is there — never the empty case
  assert.equal(hasNodes(fin, { u2: runs.u2 }), true);
});
