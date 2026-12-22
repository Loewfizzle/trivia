// SIDEWAYS — JAYWALK's TWO LEFTOVERS, HERE TOO (ROOMS & MATCHES — BUG HUNT, Dec 22 — docs/games/passes/rooms-bug-hunt.md; JAYWALK's: tests/jaywalk-leftovers.test.mjs):
//   THE EMPTY PODIUM: a phone that re-scores its own podium (it waited on a live run / its own end came late) from a copy of the match holding NONE, or
//     only a PART, of its nodes keeps the HOST's podium (director.js#rescoredNow) — a whole copy still re-scores.
//   THE WAKE WITHOUT FRAMES: the wiring of stage.js — the behaviour itself: tests/integration/e2e-sideways-frames.mjs.
// A fixed clock (never today's date).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as DIR from '../js/games/sideways/director.js';
import { TICK_HZ, MATCH_CAP_TICKS } from '../js/games/sideways/tuning.js';
import { matchStart, GO_LEAD_MS } from '../js/games/sideways/match.js';
import { botRun } from '../js/games/sideways/matchsim.js';
import { RULES } from '../js/games/sideways/proof.js';
import { gameStandings } from '../js/games/sideways/logic.js';

const { createGame, finalPatch } = DIR;
const GO = Date.UTC(2026, 11, 2, 9, 0, 0), CODE = 'WALK', MID = 'm1left', MS = 1000 / TICK_HZ;
const rescoredNow = (...a) => DIR.rescoredNow(...a);
/** a finished 3-player match: the nodes as phones write them + the HOST's podium scored from all of them (bot0's GO = THE FIRST GO) */
function finished() {
  const S = matchStart(CODE, MID, { a: { go: GO } }), runs = { t0: GO - 400 }, us = ['bot0', 'bot1', 'bot2'];
  us.forEach((u, k) => {
    const B = botRun(S.seed, k, { skill: ['decent', 'first', 'decent'][k] }), c = {};
    B.chunks.forEach((x, i) => { c[i] = { s: x.s, at: Math.round(S.playAt + x.at * MS) }; });
    runs[u] = { go: GO + k * 40, rs: RULES, c, e: B.end.e };
  });
  const g = { ...createGame({ matchId: MID, settings: {}, participants: Object.fromEntries(us.map(u => [u, true])), now: GO - 1000, seed: '' }), phase: 'play', playAt: S.playAt, seed: S.seed, g0: S.g0, rs: S.rs };
  const endAt = S.playAt + MATCH_CAP_TICKS * MS;
  return { g, runs, us, endAt, fin: { ...g, ...finalPatch(g, runs, endAt, CODE) } };
}
const corners = g => Object.fromEntries(Object.entries(g.results).map(([u, r]) => [u, r.c]));

test('AN EMPTY COPY: none of the match\'s nodes on this phone → the HOST\'s podium, untouched (before: every player NO RUN, a shared first)', () => {
  const { fin, endAt } = finished();
  assert.ok(Object.values(corners(fin)).every(c => c > 0), `the host scored real runs (${JSON.stringify(corners(fin))})`);
  assert.ok(gameStandings({ ...fin, ...finalPatch(fin, {}, endAt, CODE) }).every(r => r.rank === 1), 'THE TRAP: the host\'s own step over nothing puts everybody first with nothing');
  for (const empty of [null, undefined, {}, { t0: GO }, { bot0: {}, bot1: { c: {} } }, { bot0: { go: 0 } }]) assert.equal(rescoredNow(fin, empty, endAt + 5000, CODE), fin, `no node: ${JSON.stringify(empty)}`);
});

test('A PART OF THE COPY: a node, its input or THE FIRST GO\'s node missing → the host\'s podium', () => {
  const { fin, runs, us, endAt } = finished();
  for (const u of us) {
    const part = { ...runs }; delete part[u];
    assert.equal(rescoredNow(fin, part, endAt + 5000, CODE), fin, `${u}'s node missing`);
    const bare = { ...runs, [u]: { go: runs[u].go, rs: RULES } };
    assert.equal(rescoredNow(fin, bare, endAt + 5000, CODE), fin, `${u}'s input missing`);
  }
});

test('A WHOLE COPY still re-scores (the host\'s moment kept) · A LATE FINISHER\'s real run lands', () => {
  const { g, fin, runs, us, endAt } = finished(), again = rescoredNow(fin, runs, endAt + 5000, CODE);
  assert.notEqual(again, fin); assert.deepEqual(corners(again), corners(fin)); assert.equal(again.endAt, fin.endAt); assert.equal(again.phaseStartAt, fin.phaseStartAt);
  const early = structuredClone(runs); delete early.bot2.c; delete early.bot2.e;
  const was = { ...g, ...finalPatch(g, early, endAt, CODE) }, now = rescoredNow(was, runs, endAt + 9000, CODE);
  assert.ok(was.results.bot2.c < runs.bot2.e.c, 'the host\'s early row is short');
  assert.equal(now.results.bot2.c, runs.bot2.e.c);
  for (const u of us) if (u !== 'bot2') assert.equal(now.results[u].c, was.results[u].c);
});

test('THE WAKE WITHOUT FRAMES — wired: one place steps a clocked run, the timer goes with the page + with the stage', () => {
  const s = readFileSync(new URL('../js/games/sideways/stage.js', import.meta.url), 'utf8');
  assert.equal(s.split(/\btick\(R, v\)/).length - 1, 1, 'catchUp is the one stepper of a clocked run');
  assert.match(s, /if \(document\.hidden\) \{ wakeOn\(false\);/, 'never on a hidden page');
  assert.match(s, /gone = true; cancelAnimationFrame\(raf\); wakeOn\(false\);/, 'nothing left running after leaving');
  assert.match(s, /const wakeTick = \(\) => \{ if \(\+\+blank >= 2\) wakeNow\(\); \};/, 'two turns with no frame, never one busy moment');
});
