// JAYWALK — THE TWO LEFTOVERS (Dec 21 — docs/games/passes/jaywalk-leftovers.md; HIGH RISE's halves: tests/highrise-security.test.mjs):
//   GROUP 1 — THE EMPTY PODIUM: a phone that re-scores its own podium (it waited on a live run / its own end came late) from a mirror holding
//     NONE, or only a PART, of the match's nodes keeps the HOST's podium (director.js#rescoredNow) — a full mirror still re-scores.
//   GROUP 2 — THE RUN THAT WAITS FOR FRAMES (THE WAKE WITHOUT FRAMES): the wiring of view.js — the behaviour itself: the E2Es (kit/frames.mjs).
// A fixed clock (never today's date).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as DIR from '../js/games/jaywalk/director.js';
import { TICK_HZ } from '../js/games/jaywalk/tuning.js';
import { matchStart } from '../js/games/jaywalk/logic.js';
import { createCourse } from '../js/games/jaywalk/course.js';
import { createRun, step, isOver } from '../js/games/jaywalk/engine.js';
import { greedyBot, playBot } from '../js/games/jaywalk/bot.js';
import { packLog } from '../js/games/jaywalk/replay.js';

const { createGame, finalPatch, rescoredNow } = DIR;
const GO = Date.UTC(2026, 11, 2, 9, 0, 0), CODE = 'WALK', MID = 'm1left', MS = 1000 / TICK_HZ;
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
/** a finished 3-player match: the nodes as phones write them + the HOST's podium scored from all of them (bot0's GO = THE FIRST GO) */
function finished() {
  const S = matchStart(CODE, MID, { a: { go: GO } }), runs = { t0: GO - 400 }, ticks = [600, 1400, 900], us = ['bot0', 'bot1', 'bot2'];
  us.forEach((u, k) => {
    const course = createCourse(S.seed, { cv: 2 }), run = createRun({ seed: S.seed, mode: 'match' }), log = playBot(run, course, greedyBot({ seed: `${S.seed}${k}` }), ticks[k]);
    while (!isOver(run)) step(run, course, '');
    const c = {}; let from = 0, i = 0;
    while (from < log.length) { const edge = (Math.floor(log[from].t / 30) + 1) * 30; let to = from; while (to < log.length && log[to].t < edge) to++; c[i++] = { s: packLog(log.slice(0, to), from), at: Math.round(S.playAt + edge * MS + 140) }; from = to; }
    runs[u] = { go: GO + k * 40, cv: 2, c, e: { l: run.best, t: run.bestT, w: run.cause } };
  });
  const g = { ...createGame({ matchId: MID, settings: {}, participants: Object.fromEntries(us.map(u => [u, true])), now: GO - 1000, seed: '' }), phase: 'play', playAt: S.playAt, seed: S.seed, g0: S.g0 };
  const endAt = S.playAt + 60000;
  return { g, runs, us, endAt, fin: { ...g, ...finalPatch(g, runs, endAt, CODE) } };
}
const lanes = g => Object.fromEntries(Object.entries(g.results).map(([u, r]) => [u, r.l]));

test('GROUP 1 — AN EMPTY MIRROR: none of the match\'s nodes on this phone → the HOST\'s podium, untouched (before: every player 0)', () => {
  const { fin, runs, endAt } = finished(), host = lanes(fin);
  assert.ok(Object.values(host).every(l => l > 0), `the host scored real runs (${JSON.stringify(host)})`);
  assert.ok(Object.values(finalPatch(fin, {}, endAt, CODE).results).every(r => !r.l), 'THE TRAP: the host\'s own step over nothing scores every player 0 (what view.js#scoredNow showed)');
  for (const empty of [null, undefined, {}, { t0: GO }, { bot0: {}, bot1: { c: {} } }, { bot0: { go: 0 } }, { ghost: { go: GO } }]) assert.equal(rescoredNow(fin, empty, endAt + 5000, CODE), fin, `no node: ${JSON.stringify(empty)}`);
  void runs;
});

test('GROUP 1 — A PART OF THE MIRROR: any run the host scored missing (its node, or its hops), or THE FIRST GO\'s node missing → the host\'s podium', () => {
  const { fin, runs, us, endAt } = finished();
  for (const u of us) {
    const part = { ...runs }; delete part[u];
    assert.equal(rescoredNow(fin, part, endAt + 5000, CODE), fin, `${u}'s node missing`);
    const bare = { ...runs, [u]: { go: runs[u].go, cv: 2 } };
    assert.equal(rescoredNow(fin, bare, endAt + 5000, CODE), fin, `${u}'s hops missing`);
    // (the mirror mid-way through a log, and a log with a hole in it: never fewer lanes than the host counted)
    const keys = Object.keys(runs[u].c).map(Number).sort((x, y) => x - y), half = structuredClone(runs), hole = structuredClone(runs);
    for (const k of keys.slice(1)) delete half[u].c[k];
    delete hole[u].c[keys[1]];
    assert.equal(rescoredNow(fin, half, endAt + 5000, CODE), fin, `${u}'s later hops missing`);
    assert.equal(rescoredNow(fin, hole, endAt + 5000, CODE), fin, `a hole in ${u}'s log`);
  }
  // THE FIRST GO's player reached no lane (the host scored 0): their node missing still moves the seed + the clock — every other run on a wrong course
  const still = { ...runs, bot0: { go: runs.bot0.go, cv: 2, e: { l: 0, t: 0, w: 'wall' } } }, g0 = { ...fin, ...finalPatch(fin, still, endAt, CODE) };
  assert.equal(g0.results.bot0.l, 0); assert.ok(g0.results.bot1.l > 0);
  const part = { ...still }; delete part.bot0;
  assert.notEqual(finalPatch(g0, part, endAt, CODE).seed, fin.seed, 'the trap: without the first GO the course itself moves');
  assert.equal(rescoredNow(g0, part, endAt + 5000, CODE), g0, 'THE FIRST GO\'s node missing → the host\'s');
});

test('GROUP 1 — A FULL MIRROR still re-scores (the same nodes = the same podium, the host\'s moment kept) · A LATE FINISHER: its real result lands', () => {
  const { g, fin, runs, us, endAt } = finished();
  const again = rescoredNow(fin, runs, endAt + 5000, CODE);
  assert.notEqual(again, fin, 'scored again from the nodes');
  assert.deepEqual(lanes(again), lanes(fin)); assert.equal(again.endAt, fin.endAt); assert.equal(again.phaseStartAt, fin.phaseStartAt);
  // bot1's phone was silent when the host wrote the podium (a third of its hops, or none at all)
  for (const kept of [0, 1 / 3]) {
    const early = structuredClone(runs), keys = Object.keys(early.bot1.c).map(Number).sort((a, b) => a - b);
    for (const k of keys.slice(Math.floor(keys.length * kept))) delete early.bot1.c[k];
    delete early.bot1.e;
    const was = { ...g, ...finalPatch(g, early, endAt, CODE) }, now = rescoredNow(was, runs, endAt + 9000, CODE);
    assert.ok(was.results.bot1.l < runs.bot1.e.l, 'the host\'s early row is short');
    assert.equal(now.results.bot1.l, runs.bot1.e.l, `the late phone's real result (${was.results.bot1.l} → ${now.results.bot1.l})`);
    for (const u of us) if (u !== 'bot1') assert.equal(now.results[u].l, was.results[u].l);
  }
  // a player who never had a run (no node at all, the host scored nothing) never blocks the re-score
  const G4 = { ...g, participants: { ...g.participants, idle: true } }, f4 = { ...G4, ...finalPatch(G4, runs, endAt, CODE) };
  assert.equal(f4.results.idle.l, 0); assert.notEqual(rescoredNow(f4, runs, endAt + 5000, CODE), f4);
});

test('GROUP 1 — the view asks the director\'s rule (never its own `runsNow() || {}`)', () => {
  const v = read('js/games/jaywalk/view.js');
  assert.ok(v.includes('const scoredNow = g => rescoredNow(g, runsNow(), srvNow(), code);'));
  assert.ok(!/finalPatch\(g, runsNow\(\)/.test(v));
});

test('GROUP 2 — THE WAKE WITHOUT FRAMES (view.js): ONE step for both drivers, the timer only on screen with no frame, everything stopped on the way out', () => {
  const v = read('js/games/jaywalk/view.js'), cut = (a, b) => v.slice(v.indexOf(a), v.indexOf(b, v.indexOf(a)));
  const adv = cut('  function advance(now, framed) {', '\n  }\n'), fr = cut('  function frame(now) {', '\n  }\n'), wk = cut('  function wake() {', '\n  }\n');
  // the ticks are stepped in ONE place (never a second loop in the frame): the engine's `run.t` is the last stepped tick for both
  assert.ok(adv.includes('tick();') && adv.includes('flush(false)') && adv.includes('onOver()') && adv.includes('syncMatch(st.game)'));
  assert.ok(fr.includes('advance(now, true)') && fr.includes('afterStep();') && !/\btick\(\);|onOver\(|syncMatch\(/.test(fr));
  assert.match(fr, /raf = requestAnimationFrame\(frame\); frameAt = performance\.now\(\); blank = 0;/, 'every frame says it came');
  // the timer: hidden = nothing (the hidden page's rules stand) · a page whose frames come = a count and a compare, no step
  assert.match(wk, /if \(gone \|\| !night \|\| document\.visibilityState === 'hidden'\) return;/);
  assert.match(wk, /advance\(performance\.now\(\), false\);\n    if \(blank >= 2 && performance\.now\(\) >= shotAt\) shotAt = 0;[^\n]*\n    afterStep\(\);/, 'the share picture\'s moment missed by the frames = no picture');
  assert.ok(v.includes('const wakeNow = () => { if (performance.now() - frameAt >= NOFRAME_MS) wake(); };') && v.includes('const wakeTick = () => { if (++blank >= 2) wakeNow(); };'));
  assert.match(v, /export const NOFRAME_MS = 250, WAKE_EVERY_MS = 125, WAKE_UP = 1800;/);
  // a tap with no frames lands on its own tick: the run is stepped to now before it is asked for
  assert.match(cut('  function hop(d) {', '\n  }\n'), /if \(blank >= 2\) wakeNow\(\);[^\n]*\n    if \(mode !== 'run'/);
  // back on screen: the clock re-read FIRST, then the run at once · hidden: the timer stops · gone: the timer + both listeners go
  assert.match(v, /if \(document\.visibilityState !== 'hidden'\) \{ anchor\(\); wakeOn\(true\); wake\(\); \} else \{ wakeOn\(false\);/);
  const un = v.slice(v.indexOf('    unmount() {'));
  assert.ok(un.includes('wakeOn(false)') && un.includes("removeEventListener('pageshow', wakeNow)") && un.includes("removeEventListener('focus', wakeNow)"));
});
