// JAYWALK — FIXES + MATCH (Nov 28 — FREEFALL FIX B's match + stability fixes, ported; docs/jaywalk.md "THE MATCH FIXES"): S1 THE RE-SCORE
// (a silent phone's end lands after the podium) · S6 (a) a LEAVE writes `e` at once — the judge's own end, so the server's check agrees ·
// S6 (b) a phone with no on-time GO ends 3 s after the window · S7 a LOST phone leaves the count + LAST ONE STANDING · S9 the podium's
// plain list · S15 the clock re-read on show · A YIELDED DUPLICATE TAB never writes proof. A fixed clock (never today's date).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TICK_HZ, MODES } from '../js/games/jaywalk/tuning.js';
import { matchStart, scoreNode, capAt, END_GRACE_MS } from '../js/games/jaywalk/logic.js';
import { createGame, nextStep, finalPatch, rescore, endedFor, noRunFor, NO_GO_END_MS } from '../js/games/jaywalk/director.js';
import { createCourse } from '../js/games/jaywalk/course.js';
import { createRun, step, isOver } from '../js/games/jaywalk/engine.js';
import { greedyBot, playBot } from '../js/games/jaywalk/bot.js';
import { packLog, replay, logFromChunks } from '../js/games/jaywalk/replay.js';
import { lostFor, LOST_OUT_MS, HELD_SHOW_MS } from '../js/games/jaywalk/ghosts.js';
import { createMoments, stepMoments } from '../js/games/jaywalk/moments.js';
import { GO_WINDOW_MS } from '../js/core/proof.js';

const GO = Date.UTC(2026, 11, 2, 9, 0, 0), CODE = 'WALK', MID = 'm1fixm';   // (a fixed v2 day past the grace)
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const MS = 1000 / TICK_HZ;
/** an honest match: each bot's hops in 30-tick chunks stamped as they would land, its own end — the tree as phones write it now */
function roomOf(n, ticks = [600, 1400]) {
  const S = matchStart(CODE, MID, { a: { go: GO } }), tree = { t0: GO - 400 };
  for (let k = 0; k < n; k++) {
    const course = createCourse(S.seed, { cv: 2 }), run = createRun({ seed: S.seed, mode: 'match' }), log = playBot(run, course, greedyBot({ seed: `${S.seed}${k}` }), ticks[k % ticks.length]);
    while (!isOver(run)) step(run, course, '');
    const c = {}; let from = 0, i = 0;
    while (from < log.length) { const edge = (Math.floor(log[from].t / 30) + 1) * 30; let to = from; while (to < log.length && log[to].t < edge) to++; c[i++] = { s: packLog(log.slice(0, to), from), at: Math.round(S.playAt + edge * MS + 140) }; from = to; }
    tree[`bot${k}`] = { go: GO + k * 40, cv: 2, c, e: { l: run.best, t: run.bestT, w: run.cause } };
  }
  return { tree, S };
}
const parts = n => Object.fromEntries(Array.from({ length: n }, (_, k) => [`bot${k}`, true]));
const playing = (S, n = 2) => ({ ...createGame({ matchId: MID, settings: {}, participants: parts(n), now: GO - 1000, seed: '' }), phase: 'play', playAt: S.playAt, seed: S.seed, g0: S.g0 });

test('S1 A SILENT PHONE: the podium written while a phone was silent is RE-SCORED when its end lands (before the cap\'s grace) — results + the night record (phase final again), the podium\'s moment kept, once', () => {
  const { tree, S } = roomOf(2);
  // bot1's phone went silent early: the host saw a third of its chunks and no end — the idle rule wrote the podium
  const early = structuredClone(tree), keys = Object.keys(early.bot1.c).map(Number).sort((a, b) => a - b);
  for (const k of keys.slice(Math.max(1, Math.floor(keys.length / 3)))) delete early.bot1.c[k];
  delete early.bot1.e;
  const g = playing(S), endAt = S.playAt + 60000, fin = finalPatch(g, early, endAt, CODE), gf = { ...g, ...fin };
  assert.deepEqual(gf.ends, { _: 1, bot0: 1 }, 'the podium records whose ends it had (`_`: never an empty object — the database would drop it)');
  assert.equal(nextStep(gf, { now: endAt + 500, live: { runs: early }, code: CODE }), null, 'nothing new: the podium stands');
  const re = nextStep(gf, { now: endAt + 9000, live: { runs: tree }, code: CODE });
  assert.ok(re && re.phase === 'final', 'phase final again — host.js#roomPatch writes the night record again from the new ranks');
  assert.equal(re.results.bot1.l, tree.bot1.e.l, `the late phone's lanes are counted (${gf.results.bot1.l} → ${re.results.bot1.l})`);
  assert.ok(re.results.bot1.l > gf.results.bot1.l);
  assert.deepEqual(re.results.bot0, gf.results.bot0);
  assert.equal(re.phaseStartAt, undefined); assert.equal(re.endAt, undefined, 'the podium\'s own moment is kept');
  assert.deepEqual([re.ends, re.rescored], [{ _: 1, bot0: 1, bot1: 1 }, 1]);
  assert.equal(nextStep({ ...gf, ...re }, { now: endAt + 9500, live: { runs: tree }, code: CODE }), null, 'once: the judge runs at a landing, never a tick');
  assert.equal(rescore(gf, tree, capAt(gf) + END_GRACE_MS, CODE), null, 'an end past the cap\'s grace changes nothing');
  const same = structuredClone(tree); delete same.bot1.e;
  const gs = { ...g, ...finalPatch(g, same, endAt, CODE) };
  assert.deepEqual(nextStep(gs, { now: endAt + 1000, live: { runs: tree }, code: CODE }), { ends: { _: 1, bot0: 1, bot1: 1 } }, 'an end that changes no row only marks itself seen');
  const { ends, ...old } = gf; void ends;
  assert.equal(rescore(old, tree, endAt + 9000, CODE), null, 'a podium from before this pass (no `ends`): never');
  assert.equal(rescore({ ...gf, unproven: 1 }, tree, endAt + 9000, CODE), null);
  assert.equal(rescore({ ...gf, mode: 'solo' }, tree, endAt + 9000, CODE), null);
  assert.equal(finalPatch({ ...g, mode: 'solo', participants: parts(1) }, tree, endAt, CODE).ends, undefined, 'a solo run records no ends');
});

test('S1 — the phones: the late phone\'s own podium is scored from the nodes as they stand, a re-score rebuilds every podium (view.js)', () => {
  const v = read('js/games/jaywalk/view.js');
  assert.match(v, /const lateMine = g => !!outSrv && mine\(g\) && g\.endAt > 0 && outSrv > g\.endAt;/);
  assert.match(v, /const podiumGame = g => \(liveWait\.waited\(\) \|\| lateMine\(g\) \? scoredNow\(g\) : g\);/);
  assert.ok(v.includes('const scoredNow = g => rescoredNow(g, runsNow(), srvNow(), code);'));
  assert.match(read('js/games/jaywalk/director.js'), /export function rescoredNow[\s\S]{0,240}const \{ phaseStartAt, endAt, \.\.\.p \} = finalPatch\(g, runs, now, code\);/, 'scoredNow keeps the host\'s podium moment');
  assert.match(v, /resKey\(g\) !== finalRes\) \{ final\.destroy\(\); final = null;/, 'a re-score rebuilds the podium');
  assert.match(v, /if \(isMatch && !outSrv\) outSrv = srvNow\(\);/, 'the moment MY end was written');
});

test('S6 (b): a participant with NO ON-TIME GO is ended NO_GO_END_MS after THE FIRST GO\'s window — never the idle rule\'s 18 s', () => {
  const { tree, S } = roomOf(2);
  const g = { ...playing(S, 3) }, at = S.g0 + GO_WINDOW_MS + NO_GO_END_MS;
  assert.equal(NO_GO_END_MS, 3000);
  assert.equal(noRunFor(g, undefined, at - 1), false); assert.equal(noRunFor(g, undefined, at), true, 'no node at all');
  assert.equal(noRunFor(g, { go: S.g0 + GO_WINDOW_MS + 1 }, at), true, 'a GO that came late');
  assert.equal(noRunFor(g, tree.bot0, at + 60000), false, 'an on-time GO: never by this rule');
  assert.equal(endedFor(g, undefined, at, true), true);
  assert.equal(noRunFor({ ...g, g0: 0 }, undefined, at), false, 'no first GO yet: nothing');
  // the host's step: two ended, the third never GOed — the podium 3 s after the window, not 18 s after
  const live = { runs: { bot0: tree.bot0, bot1: tree.bot1 } };
  assert.equal(nextStep(g, { now: Math.max(at, S.playAt) - 1, live, code: CODE }), null);
  const t = Math.max(at, S.playAt + 40 * 1000);
  assert.equal(nextStep(g, { now: t, live, code: CODE }).phase, 'final');
});

test('S6 (a) A DELIBERATE LEAVE: the end written at once is the judge\'s own end of the moves handed over — the server\'s check of `e` agrees (never "old build")', () => {
  const { tree, S } = roomOf(1, [900]);
  const node = structuredClone(tree.bot0), keys = Object.keys(node.c).map(Number).sort((a, b) => a - b);
  for (const k of keys.slice(Math.ceil(keys.length / 2))) delete node.c[k];   // (the phone left half way: what was handed over)
  const sent = logFromChunks(node.c);   // (the view's own call — view.js#leaveEnd: replay({ seed, mode: 'match', log: the moves sent, cv }))
  const r = replay({ seed: S.seed, mode: 'match', log: sent, cv: 2 });
  node.e = { l: r.lanes, t: r.tick, w: 'left' };
  const j = scoreNode({ seed: S.seed, mode: 'match', node, t0: S.playAt, from: S.g0, cv: 2 });
  assert.ok(!j.bad, `the leaver's run is judged, never refused (${j.bad || 'ok'})`);
  assert.equal(j.l, r.lanes, `its lanes = the moves handed over (${j.l})`);
  const v = read('js/games/jaywalk/view.js');
  assert.match(v, /const r = replay\(\{ seed: course\.seed, mode: 'match', log: log\.slice\(0, W\.state\(\)\.sent\), cv: course\.cv \}\);/);
  assert.match(v, /proofIo\(nodePath\)\.end\(\{ l: r\.lanes, t: r\.tick, w: 'left' \}\)/, 'written straight — the writer sends nothing once the room is left');
  assert.match(v, /if \(!leftSent\) leaveEnd\(\);/, 'from the match pump — the moment the leave starts');
  assert.match(v, /leaveEnd\(\);[^\n]*\n\s*if \(W\) W\.close\(\);/, '… and at the unmount');
  // the others' screens: a leaver is no OUT banner (nothing got them), but no longer in the count
  const M = createMoments();
  stepMoments(M, { ids: ['a', 'b', 'c'], me: 'a', ends: {}, lanes: {} });
  const s = stepMoments(M, { ids: ['a', 'b', 'c'], me: 'a', ends: { b: { l: 9, t: 300, w: 'left' } }, lanes: { a: 12, b: 9, c: 4 } });
  assert.deepEqual(s.events.filter(e => e.k === 'out'), [], 'no "BOB IS OUT" for a leaver');
  assert.deepEqual(s.events, [{ k: 'left', uid: 'b', l: 9, left: 2 }, { k: 'h2h', a: 'a', b: 'c' }], 'THE ANTI-CHEAT PASS: his own LEFT moment — and HEAD TO HEAD as for an out');
  assert.deepEqual(s.alive, ['a', 'c'], '… but he is out of the count');
});

test('S7 A LOST PHONE: a ghost held 8 s (its run would have ended, no end came) is out of "n LEFT" + LAST ONE STANDING — never an OUT; THE LEADER + a tap\'s next skip it once behind', () => {
  assert.equal(LOST_OUT_MS, 8000); assert.ok(HELD_SHOW_MS < LOST_OUT_MS);
  const G = { held: true, heldAt: 1000, done: false };
  assert.equal(lostFor(G, 1000 + LOST_OUT_MS), false); assert.equal(lostFor(G, 1001 + LOST_OUT_MS), true);
  assert.equal(lostFor({ ...G, done: true }, 1e9), false, 'its own end came: an end, not lost');
  assert.equal(lostFor({ ...G, held: false }, 1e9), false, 'a still player on grass (no news, not projected out): never lost');
  assert.equal(lostFor(null, 1e9), false);
  // the moments: a quiet end takes a lost phone out of the count — LAST ONE STANDING fires for the last one really in
  const M = createMoments();
  stepMoments(M, { ids: ['a', 'b', 'c'], me: 'a', ends: {}, lanes: {} });
  stepMoments(M, { ids: ['a', 'b', 'c'], me: 'a', ends: { c: { l: 3, w: 'car' } }, lanes: { a: 20, b: 8, c: 3 } });
  const s = stepMoments(M, { ids: ['a', 'b', 'c'], me: 'a', ends: { c: { l: 3, w: 'car' }, b: { l: 8, w: 'quiet' } }, lanes: { a: 20, b: 8, c: 3 } });
  assert.deepEqual(s.events.filter(e => e.k === 'out'), [], 'a lost phone is never shown OUT');
  assert.deepEqual(s.alive, ['a']);
  const v = read('js/games/jaywalk/view.js');
  assert.match(v, /lostFor\(G, performance\.now\(\)\)\) \? \{ w: 'quiet'/, 'the view feeds it as a quiet end');
  assert.match(v, /live = \[\.\.\.ghosts\.values\(\)\]\.filter\(G => !G\.behind && inPlay\(G, runs\)\)\.sort\(/, 'a tap\'s next skips a lost phone');
  assert.match(v, /const all = \[\.\.\.ghosts\.values\(\)\]\.filter\(G => !G\.behind\)/, 'THE LEADER is never a ghost held past HELD_SHOW_MS (already so)');
});

test('S9 THE PODIUM\'s FALLBACK + S15 THE CLOCK AFTER A LOCK + A YIELDED DUPLICATE TAB (view.js wiring)', () => {
  const v = read('js/games/jaywalk/view.js'), css = read('css/jaywalk.css');
  // S9
  assert.match(v, /export const NOT_HERE_DUP = 'NOT COUNTED — OPEN IN ANOTHER TAB', PLAIN_AFTER_MS = 3000;/);
  assert.match(v, /if \(!solo\) \{ const rows = finalRows\(g, code\)\.slice\(0, 3\), F = final; plainT = setTimeout\(\(\) => plainList\(F, rows\), PLAIN_AFTER_MS\); \}/);
  assert.match(v, /F\.el\.querySelector\('\.eb\.has-rows'\)/, 'only when the shared block has no rows — a late block takes over');
  assert.match(v, /h\('div\.jw-fin-plain', h\('ol',/, 'the rows alone (the frame already names the winner)');
  assert.match(css, /\.jw-final \.jw-fin-plain \{/);
  // S15 (JAYWALK already had it — H4B): back on screen the run's clock is re-read from the server's time
  assert.match(v, /const onVis = \(\) => \{ last = 0; if \(document\.visibilityState !== 'hidden'\) \{ anchor\(\);/);
  assert.match(v, /const anchor = \(\) => \{ t0srv = serverNow\(\); t0perf = performance\.now\(\); FC\.reset\(\); \};/);
  // the duplicate tab
  assert.match(v, /const dup = \(\) => !!\(st && st\.dupTab\);/);
  assert.match(v, /if \(asked \|\| dup\(\)\) return;/, 'never a match GO');
  assert.match(v, /if \(dup\(\) && !D\) \{ whyNot = 'dup'; adopt\(serverNow\(\), null, false\); return; \}/, 'a solo run: plays NOT COUNTED, its GO left unspent');
  assert.match(v, /function flush\(force\) \{ if \(proven && W && !dup\(\)\) W\.flush\(force\); \}/);
  assert.match(v, /if \(!proven \|\| wroteE \|\| D \|\| !W \|\| dup\(\)\) return;/, 'never an end');
  assert.match(v, /count: \(\) => \(dup\(\) && W \? Math\.min\(log\.length, W\.state\(\)\.sent\) : log\.length\)/, 'nothing new handed over — not even at close');
  assert.match(v, /if \(dup\(\)\) proven = false;/);
  assert.match(v, /if \(isMatch && course !== START\) \{ go = 0;/, 'every edge re-adopts the match (a watcher / a rejoin from the node)');
  assert.match(v, /PLAYING IN YOUR OTHER TAB/);
  assert.equal(typeof MODES.match.cap, 'number');
});
