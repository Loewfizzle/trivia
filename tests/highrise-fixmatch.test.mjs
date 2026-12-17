// HIGH RISE GO FIX, the inbox group — THE MATCH FIXES (FREEFALL FIX PASS B's, JAYWALK's — docs/highrise.md "THE MATCH FIXES"), the PURE halves: S1 THE
// RE-SCORE (a silent phone's end lands after the podium) · S6 (b) a phone with no on-time GO ends at once · S7 a LOST phone is never THE LEADER ·
// the pins of S6 (a) · S9 · S15 + the yielded duplicate tab (the browser half: e2e-highrise-match.mjs 8e).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGame, nextStep, finalPatch, scoreMatchNode, rescore } from '../js/games/highrise/director.js';
import { capAt, endedFor, noRunFor, NO_GO_END_MS, END_GRACE_MS, IDLE_OUT_MS, DROP_WAIT_MS } from '../js/games/highrise/match.js';
import { packFrom } from '../js/games/highrise/proof.js';
import { matchStart } from '../js/games/highrise/logic.js';
import { gaussBot, playBot } from '../js/games/highrise/bot.js';
import { createRun } from '../js/games/highrise/engine.js';
import { judgeRun } from '../js/games/highrise/replay.js';
import { follow, nextFollow } from '../js/games/highrise/rivals.js';
import { highriseMatch } from '../api/_lib/highrise.js';
import { GO_WINDOW_MS } from '../js/core/proof.js';
import { TICK_HZ } from '../js/games/highrise/tuning.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const CODE = 'MOON', MID = 'm1fix', GO = 1_800_000_000_000, S = matchStart(CODE, MID, { u1: { go: GO } });
const ms = t => Math.round(t * 1000 / TICK_HZ), parts = n => Object.fromEntries(Array.from({ length: n }, (_, i) => [`u${i + 1}`, true]));
function nodeOf(sigma, tag, go) {
  const taps = playBot(createRun({ seed: S.seed, mode: 'match' }), gaussBot({ sigmaMs: sigma, seed: tag })), j = judgeRun({ seed: S.seed, mode: 'match', taps }), c = {};
  taps.forEach((t, i) => { c[i] = { s: packFrom(taps, i, i + 1), at: S.playAt + ms(t) + 250 }; });
  return { node: { go, rs: 'classic', c, e: { f: j.floor, t: j.tick, w: j.cause } }, j };   // (ENDLESS: a classic match's nodes name their set — every phone since S4B does)
}
const A = nodeOf(40, 'a', GO), B = nodeOf(22, 'b', GO + 40), tree = { t0: GO - 5, u1: A.node, u2: B.node };
const game = { ...createGame({ matchId: MID, settings: {}, participants: parts(2), now: GO - 1000, seed: '' }), phase: 'play', playAt: S.playAt, seed: S.seed, g0: S.g0 };

test('S1 A SILENT PHONE: the podium written while a phone was silent is RE-SCORED when its end lands (before the cap\'s grace) — the results = the server\'s; once; a solo run, an unproven match, an old podium never', () => {
  const early = structuredClone(tree), keys = Object.keys(early.u2.c).map(Number).sort((x, y) => x - y);
  for (const k of keys.slice(Math.max(2, Math.floor(keys.length / 3)))) delete early.u2.c[k];
  delete early.u2.e;
  const at = S.playAt + 60000, gf = { ...game, ...finalPatch(game, early, at, CODE) };
  assert.deepEqual(gf.ends, { _: 1, u1: 1 });
  assert.equal(nextStep(gf, { now: at + 500, live: { runs: early }, code: CODE }), null, 'nothing new: the podium stands');
  const re = nextStep(gf, { now: at + 9000, live: { runs: tree }, code: CODE });
  assert.equal(re.phase, 'final', 'phase final again — the night record is written again');
  assert.deepEqual(re.results.u2, scoreMatchNode(gf, tree.u2)); assert.ok(re.results.u2.f > gf.results.u2.f);
  assert.deepEqual(re.results.u1, gf.results.u1); assert.equal(re.phaseStartAt, undefined); assert.equal(re.endAt, undefined);
  assert.deepEqual([re.ends, re.rescored], [{ _: 1, u1: 1, u2: 1 }, 1]);
  const srv = highriseMatch({ code: CODE, matchId: MID, uids: ['u1', 'u2'], nodes: tree });
  for (const u of ['u1', 'u2']) assert.equal(srv.game.results[u].f, re.results[u].f, `${u}: the re-scored podium = the server`);
  assert.equal(nextStep({ ...gf, ...re }, { now: at + 9500, live: { runs: tree }, code: CODE }), null, 'once');
  assert.equal(rescore(gf, tree, capAt(gf, 'classic') + END_GRACE_MS, CODE), null, 'past the cap\'s grace: the podium stands');
  const same = structuredClone(tree); delete same.u2.e;
  assert.deepEqual(nextStep({ ...game, ...finalPatch(game, same, at, CODE) }, { now: at + 1000, live: { runs: tree }, code: CODE }), { ends: { _: 1, u1: 1, u2: 1 } }, 'an end that changes no row only marks itself seen');
  const { ends, ...old } = gf; void ends;
  assert.equal(rescore(old, tree, at + 9000, CODE), null); assert.equal(rescore({ ...gf, unproven: 1 }, tree, at + 9000, CODE), null); assert.equal(rescore({ ...gf, mode: 'solo' }, tree, at + 9000, CODE), null);
});

test('S6 (b) NO ON-TIME GO = no run: the room stops waiting NO_GO_END_MS after THE FIRST GO\'s window — never the 18 s (+ a drop\'s 75 s) of a silent run; a phone WITH one keeps its wait', () => {
  const edge = S.g0 + GO_WINDOW_MS + NO_GO_END_MS;
  assert.ok(!noRunFor(game, undefined, edge - 1) && noRunFor(game, undefined, edge) && noRunFor(game, { go: S.g0 + GO_WINDOW_MS + 1 }, edge) && !noRunFor(game, { go: S.g0 + GO_WINDOW_MS }, edge + 60000));
  assert.ok(endedFor(game, undefined, edge, false), 'an offline seat with no GO: ended'); assert.ok(edge < S.playAt + IDLE_OUT_MS + DROP_WAIT_MS);
  const live = { go: S.g0 + 100 };
  assert.ok(!endedFor(game, live, S.playAt + IDLE_OUT_MS - 1, true) && !endedFor(game, live, S.playAt + IDLE_OUT_MS + DROP_WAIT_MS - 1, false), 'an on-time GO keeps the idle rule');
  const last = Math.max(...Object.values(tree.u1.c).map(c => c.at)) + 500, g2 = { ...game, participants: { u1: true, u9: true } };
  assert.equal(nextStep(g2, { now: Math.max(last, edge), live: { runs: { u1: tree.u1 } }, code: CODE, online: { u1: true } }).phase, 'final', 'the match ends once the one real run has ended');
});

test('S7 A LOST PHONE is never THE LEADER: a silent row is followed only when nobody else climbs; a tap\'s next skips it; the one you follow going silent = the leader', () => {
  const rows = [{ uid: 'a', floor: 90, silent: true }, { uid: 'b', floor: 60 }, { uid: 'c', floor: 40 }, { uid: 'd', floor: 99, over: true }];
  assert.equal(follow(rows), 'b'); assert.equal(follow(rows, 'a'), 'b', 'the one you follow went silent'); assert.equal(follow(rows, 'c'), 'c');
  assert.equal(nextFollow(rows, 'b'), 'c'); assert.equal(nextFollow(rows, 'c'), 'b', 'round and round — never the lost one');
  assert.equal(follow([{ uid: 'a', floor: 9, silent: true }, { uid: 'd', floor: 99, over: true }]), 'a', 'nobody else climbs: the lost one is still shown');
  assert.equal(follow([{ uid: 'd', floor: 99, over: true }]), 'd');
});

test('THE VIEW\'s halves: S1 the late phone\'s own podium = scoredNow + a re-score rebuilds every podium · S6 (a) a leave writes `e` at once, straight, only a live proven run\'s · S9 the plain list · S15 a match\'s tick 0 re-anchored on every show · a yielded duplicate tab writes nothing, every edge re-adopted', () => {
  const v = read('js/games/highrise/view.js');
  assert.ok(v.includes('const podiumGame = g => (liveWait.waited() || lateMine(g) ? scoredNow(g) : g);') && v.includes('const scoredNow = g => rescoredNow(g, runsNow(), serverNow(), code);') && read('js/games/highrise/director.js').includes('const { phaseStartAt, endAt, ...p } = finalPatch(') && v.includes("if (g.phase === 'final' && final && resKey(g) !== finalRes) { dropFinal(); showFinal(podiumGame(g)); }"));
  assert.ok(v.includes('if (leftSent || !isMatch || !runLive() || wroteE || dup() || !roomGone()) return;') && v.includes("proofIo(nodePath).end({ f: r.floor, t: r.tick, w: 'left' })"));
  assert.ok(v.indexOf('leaveEnd();   // (S6 (a)') < v.indexOf('W.close();   // (… what is logged leaves now'), 'a leave\'s end goes up before the writer closes');
  assert.ok(v.includes("F.el.querySelector('.eb.has-rows')") && v.includes('PLAIN_AFTER_MS = 3000'));
  assert.ok(v.includes('shown: () => { if (isMatch) { if (adopted && mPlayAt && S) S.setT0(perfOf(mPlayAt)); }'));
  for (const s of ['if (goAsked || dup()) return;', 'if (wroteRs || gone || matchLeft() || dup()) return;', 'function flush(force) { if (proven && S && !dup()) W.flush(force); }', 'if (!proven || wroteE || dup()) return;', 'if (dup()) proven = false;', 'dup() ? Math.min(logTaps().length, W.state().sent)']) assert.ok(v.includes(s), `a yielded tab writes nothing: ${s}`);
  assert.ok(v.includes('if (dup() && mine(g)) { missed = false; callDone = true; S.spectate('), '… it watches its own match');
  assert.match(v, /function dupEdge\(runs\) \{\s*const d = dup\(\);\s*if \(d === wasDup \|\| !S\) return;/);
});
