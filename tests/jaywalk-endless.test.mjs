// JAYWALK ENDLESS (Dec 2 — docs/jaywalk.md "ENDLESS"; the owner's decisions: docs/games/plan.md "JAYWALK — ENDLESS"): COURSE RULES v3 — no
// clock in a match or the daily: a run ends only at its own out. THE MOTHERSHIP passes over at its old tick (6:00 · 5:00) as an EVENT (its card
// to everyone still in), never 'taken'. THE CEILING (30:00) is the last resort: the run ends there AS IT STANDS (`cap` — OFF THE CHARTS).
// v1 + v2 FROZEN: their runs replay as ever (tests/jaywalk-v1-frozen + the v2 fixtures). Pinned here:
//   (a) a v2 match / daily still ends at 6:00 / 5:00 · (b) a v3 run plays past them and ends only at its out · (c) the card: still in at the
//   ship's tick, never one already out · (d) a match spanning the 4 am switch stays on its version · (e) THE CEILING scores a run as it stands
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../js/games/jaywalk/tuning.js';
import { createCourse } from '../js/games/jaywalk/course.js';
import { createRun, step, isOver, resultOf, canLog, inputProblem } from '../js/games/jaywalk/engine.js';
import { replay, logProblem, judgeRun, packLog, unpackLog } from '../js/games/jaywalk/replay.js';
import { readFileSync } from 'node:fs';
import { capAt, matchVersion, nodeVersion, scoreRun, matchStart, seedOf, GO_LEAD_MS } from '../js/games/jaywalk/logic.js';
import { nextStep, liveOf } from '../js/games/jaywalk/director.js';
import * as V from '../js/games/jaywalk/versions.js';
import { steadyBot } from '../js/games/jaywalk/bot.js';
import { playLog } from '../scripts/jaywalk-humans.mjs';
import { jaywalkMatch, verifyRun, setAntiCheat } from '../api/_lib/jaywalk.js';
import { openTry, scoreTry, endMs, CAP_MS, GRACE_MS } from '../api/_lib/jaywalk-tries.js';
import { causeLine } from '../js/games/jaywalk/causes.js';

const S3 = V.CV3_SWITCH_MS, SHIP = T.MODES.match.cap, DSHIP = T.MODES.daily.cap;

/** a log as its proof node's chunks: one hop a chunk, each arriving 100 ms after it was played (tick 0 = t0) */
const chunksOf = (log, t0) => Object.fromEntries(log.map((h, i) => [i, { s: packLog(log.slice(0, i + 1), i), at: t0 + Math.ceil(h.t * 1000 / 60) + 100 }]));
/** a kid standing on lane 0 (the calm grass) from tick `t`, the blackout `back` cells behind him — alive for a few seconds at any pace */
function standing(mode, cv, t, back = 8) {
  const run = createRun({ seed: 'gendless', mode, cv }), course = createCourse('gendless', { cv });
  run.t = t; run.wall = -back * T.FP;
  return { run, course };
}

test('THE ROWS: v3 = v2 + no cap in a match / the daily, THE MOTHERSHIP an event at the old tick, THE CEILING 30:00 — solo unchanged; v1 + v2 read the frozen MODES', () => {
  assert.equal(T.CEILING, 108000, '30:00 at 60 ticks a second');
  for (const cv of [1, 2]) for (const m of T.MODE_IDS) assert.equal(T.rulesOf(m, cv), T.MODES[m], `v${cv} ${m}: the frozen row itself`);
  assert.equal(T.rulesOf('solo', 3), T.MODES.solo, 'solo: unchanged (it never had a clock)');
  for (const m of ['match', 'daily']) {
    const R = T.rulesOf(m, 3);
    assert.deepEqual([R.cap, R.ship, R.ceil], [0, T.MODES[m].cap, T.CEILING], m);
    assert.equal(R.wall, T.MODES[m].wall, `${m}: THE BLACKOUT's ramp unchanged — the real ending`);
    assert.equal(T.shipTick(m, 3), T.MODES[m].cap); assert.equal(T.shipTick(m, 2), T.MODES[m].cap);
    assert.equal(T.endTick(m, 3), T.CEILING); assert.equal(T.endTick(m, 2), T.MODES[m].cap);
  }
  assert.equal(T.shipTick('solo', 3), 0); assert.equal(T.endTick('solo', 3), 0);
  // the wall's full pace = 30 FP a tick = 1.8 lanes a second, from 6:00 (match) / 5:00 (daily)
  assert.equal(T.wallPace('match', SHIP), 30); assert.equal(T.wallPace('daily', DSHIP), 30); assert.equal(30 * T.TICK_HZ / T.FP, 1.8);
  // a course on v3 IS the v2 course, lane for lane
  const c2 = createCourse('gsame', { cv: 2 }), c3 = createCourse('gsame', { cv: 3 });
  assert.equal(c3.cv, 3);
  for (let i = 0; i < 900; i += 7) assert.deepEqual(c3.lane(i), c2.lane(i), `lane ${i}`);
});

test('(a) a v2 match / daily still ENDS at 6:00 / 5:00 — taken, MADE IT TO THE MOTHERSHIP; (b) a v3 one plays on past it and ends only at its own out', () => {
  for (const [mode, cap] of [['match', SHIP], ['daily', DSHIP]]) {
    // v2: the kid still in at the cap is TAKEN at it
    const A = standing(mode, 2, cap - 30), ev = [];
    while (!isOver(A.run)) step(A.run, A.course, '', ev);
    assert.deepEqual([A.run.st, A.run.end, A.run.cause], ['taken', cap, 'taken'], `v2 ${mode}`);
    assert.ok(ev.some(e => e.e === 'taken')); assert.ok(resultOf(A.run).feats.mothership);
    assert.equal(logProblem([{ t: cap, d: 'u' }], mode, 2), 'past the cap', 'v2: no hop at / past its cap');
    // v3: the same kid at the same tick is NOT taken — THE MOTHERSHIP is an event; he stands on, the blackout takes him later (his out)
    const B = standing(mode, 3, cap - 30), ev3 = [];
    while (!isOver(B.run)) step(B.run, B.course, '', ev3);
    assert.equal(B.run.st, 'out', `v3 ${mode}: never taken`); assert.equal(B.run.cause, 'wall'); assert.ok(B.run.end > cap, `v3 ${mode}: played on past ${cap} (out at ${B.run.end})`);
    assert.deepEqual(ev3.filter(e => e.e === 'mothership'), [{ e: 'mothership', lane: 0 }], 'ONE mothership event, at its tick');
    assert.ok(!ev3.some(e => e.e === 'taken'));
    const r = resultOf(B.run);
    assert.deepEqual([r.taken, r.over, r.cause, r.feats.mothership], [false, true, 'wall', true]);
    assert.equal(logProblem([{ t: cap, d: 'u' }, { t: cap + 600, d: 'u' }], mode, 3), null, 'v3: a hop past the old cap is a hop like any other');
    assert.ok(canLog([], cap + 5000, 'u', mode, 3)); assert.ok(!canLog([], cap + 5000, 'u', mode, 2));
  }
});

test('(a)+(b) THE SAME RUN through the real replay: a planner on ONE course (v2 = v3 lanes) — tick for tick the same to 6:00; v2 TAKEN there, v3 plays on; THE JUDGE agrees', () => {
  const seed = 'gendrun', course = createCourse(seed, { cv: 3 }), run = createRun({ seed, mode: 'match', cv: 3 });
  const log = playLog(run, course, steadyBot({ seed, horizon: 240, budget: 4000 }), SHIP + 40 * 60);
  assert.ok(run.ms === 1 && run.t > SHIP, `the planner lived past 6:00 (tick ${run.t}, ${run.best} lanes)`);
  const v2 = replay({ seed, mode: 'match', log: log.filter(h => h.t < SHIP), cv: 2 });
  const v3 = replay({ seed, mode: 'match', log, cv: 3, until: run.t });
  const at6 = replay({ seed, mode: 'match', log: log.filter(h => h.t < SHIP), cv: 3, until: SHIP });
  assert.deepEqual([v2.taken, v2.end, v2.cause, v2.feats.mothership], [true, SHIP, 'taken', true], 'v2: the finish line at 6:00');
  assert.deepEqual([at6.lanes, at6.tick], [v2.lanes, v2.tick], 'v3 to 6:00 = v2 to 6:00, lane for lane');
  assert.ok(!v3.taken && v3.lanes > v2.lanes && v3.feats.mothership, `v3 played on: ${v2.lanes} → ${v3.lanes} lanes, the card kept`);
  assert.deepEqual([v3.lanes, v3.tick], [run.best, run.bestT], 'REPLAY = LIVE');
  // THE JUDGE: a v3 log with hops past 6:00 is fine; the same log judged as v2 is refused (a hop past its cap)
  assert.ok(judgeRun({ seed, mode: 'match', log, cv: 3, until: run.t }).ok);
  assert.equal(judgeRun({ seed, mode: 'match', log, cv: 2 }).why, 'past the cap');
});

test('(c) THE CARD (jaywalk-mothership): v3 — still in at THE MOTHERSHIP\'s tick gets it; out a tick before never does; the event fires once', () => {
  for (const [mode, ship] of [['match', SHIP], ['daily', DSHIP]]) {
    // alive across the tick
    const A = standing(mode, 3, ship - 10), ev = [];
    for (let i = 0; i < 40; i++) step(A.run, A.course, '', ev);
    assert.ok(!isOver(A.run) && A.run.ms === 1 && resultOf(A.run).feats.mothership, `${mode}: in at the tick → the card`);
    assert.equal(ev.filter(e => e.e === 'mothership').length, 1);
    // out before it (the blackout right on him): no card, ever — whatever the clock does after
    const B = standing(mode, 3, ship - 60, 0.6), evB = [];
    while (!isOver(B.run)) step(B.run, B.course, '', evB);
    assert.ok(B.run.end < ship, `${mode}: out at ${B.run.end}, before ${ship}`);
    for (let i = 0; i < 40; i++) step(B.run, B.course, '', evB);
    assert.ok(!resultOf(B.run).feats.mothership && !evB.some(e => e.e === 'mothership'), `${mode}: out first → no card`);
  }
  // solo has no Mothership on any version
  const S = standing('solo', 3, SHIP - 10), evS = [];
  for (let i = 0; i < 40; i++) step(S.run, S.course, '', evS);
  assert.ok(!evS.some(e => e.e === 'mothership') && !resultOf(S.run).feats.mothership);
});

test('(e) THE CEILING: a v3 run still in at 30:00 ends there AS IT STANDS — `cap`, OFF THE CHARTS, its lanes kept; no hop at / past it; the log\'s length bound is the ceiling\'s', () => {
  for (const mode of ['match', 'daily']) {
    const A = standing(mode, 3, T.CEILING - 20, 30), ev = [];
    let y = 3456; while (A.course.lane(y).type !== 'grass') y++;
    A.run.best = A.run.y = y; A.run.wall = (y - 5) * T.FP;
    while (!isOver(A.run)) step(A.run, A.course, '', ev);
    assert.deepEqual([A.run.st, A.run.cause, A.run.end], ['out', 'cap', T.CEILING], mode);
    const r = resultOf(A.run);
    assert.deepEqual([r.lanes, r.over, r.taken, r.cause], [y, true, false, 'cap'], 'scored as it stands');
    assert.ok(ev.some(e => e.e === 'out' && e.cause === 'cap'));
    assert.equal(inputProblem([], 0, T.CEILING, 'u', mode, 3), 'past the cap');
    assert.equal(inputProblem([], 0, T.CEILING - 1, 'u', mode, 3), null);
    assert.equal(logProblem(Array.from({ length: T.CEILING / 2 + 1 }, (_, i) => ({ t: i * 2, d: 'u' })), mode, 3), 'too long', 'the ceiling ÷ 2 hops at most');
  }
  assert.equal(causeLine({ cause: 'cap' }), 'OFF THE CHARTS');
  // solo: no ceiling (unchanged — the wall's 0.6 lanes a second never stops; MAX_LOG bounds the log)
  const S = standing('solo', 3, T.CEILING - 20, 30);
  for (let i = 0; i < 40; i++) step(S.run, S.course, '');
  assert.ok(!isOver(S.run) && S.run.t > T.CEILING, 'solo plays past 30:00 as ever');
});

test('(e) THE CEILING through the server\'s judge: a scripted 30:00 run (the planner — tests/fixtures/jaywalk-ceiling.json) is scored as it stands; the replay is cheap', () => {
  // the course-reading planner (bot.js#steadyBot — a SCRIPT) is the only bot that outruns the blackout at its full pace: it reaches THE
  // CEILING with 3,700+ lanes. Its 30:00 log, judged: a run that ENDED (`cap`), every lane kept — never refused, never "never ended"
  const F = JSON.parse(readFileSync(new URL('./fixtures/jaywalk-ceiling.json', import.meta.url), 'utf8'));
  for (const mode of ['match', 'daily']) {
    const f = F[mode], log = unpackLog(f.log);
    const t0 = performance.now(), v = verifyRun({ seed: f.seed, mode, log, cv: 3 }), ms = performance.now() - t0;
    assert.ok(v.ok, v.why);
    assert.deepEqual([v.result.cause, v.result.end, v.result.lanes, v.result.taken], ['cap', T.CEILING, f.lanes, false], `${mode}: scored as it stands`);
    assert.ok(v.result.feats.mothership, 'still in at THE MOTHERSHIP: the card');
    assert.ok(ms < 1000, `${mode}: the 30:00 replay ${ms.toFixed(0)} ms (${log.length} hops)`);
    // one hop more, at THE CEILING: refused by name (the recorder never makes it)
    assert.equal(verifyRun({ seed: f.seed, mode, log: [...log, { t: T.CEILING, d: 'u' }], cv: 3 }).why, 'past the cap');
  }
});

test('(d) A MATCH SPANNING THE 4 AM SWITCH stays on its version: THE FIRST GO decides — a v2 match keeps its 6:00 finish, a v3 one its no-clock rules', () => {
  const g2 = S3 - 4000, g3 = S3 + 4000;
  assert.equal(matchVersion({ g0: g2, playAt: g2 + GO_LEAD_MS }), 2, 'THE FIRST GO before 4 am → v2, though play starts after it');
  assert.equal(matchVersion({ g0: g3, playAt: g3 + GO_LEAD_MS }), 3);
  assert.equal(capAt({ mode: 'match', g0: g2, playAt: g2 + GO_LEAD_MS }), g2 + GO_LEAD_MS + 360000, 'v2: THE MOTHERSHIP ends it at 6:00');
  assert.equal(capAt({ mode: 'match', g0: g3, playAt: g3 + GO_LEAD_MS }), g3 + GO_LEAD_MS + 1800000, 'v3: THE CEILING is the last resort');
  assert.equal(capAt({ mode: 'match', playAt: g3 + GO_LEAD_MS }), g3 + GO_LEAD_MS + 1800000, 'no g0 yet (the server\'s liveOf) = playAt − the lead');
  assert.equal(capAt({ mode: 'solo', playAt: g3 }), null);
  // the nodes: each must name ITS match's version
  assert.equal(nodeVersion({ cv: 2 }, matchVersion({ g0: g2 })), 2); assert.equal(nodeVersion({ cv: 3 }, matchVersion({ g0: g2 })), 0, 'a v3 claim on a v2 match: refused');
  assert.equal(nodeVersion({ cv: 2 }, matchVersion({ g0: g3 })), 0, 'an old phone (v2) in a v3 match: refused');
  assert.equal(nodeVersion({}, matchVersion({ g0: g3 })), 3, 'no cv on v3 = v3 (THE RULES-LAG: the old rules refuse a cv of 3)');
  // the host's podium (scoreRun) + the server (jaywalkMatch) on a match whose FIRST GO is 4 s before the switch — every row on v2
  setAntiCheat(false);
  try {
    for (const [g0, cv] of [[g2, 2], [g3, 3]]) {
      const code = 'SPAN', m = `sp${cv}`, S = matchStart(code, m, { a: { go: g0 } }), course = createCourse(S.seed, { cv });
      const run = createRun({ seed: S.seed, mode: 'match', cv }), log = playLog(run, course, steadyBot({ seed: S.seed, horizon: 160, budget: 2500 }), 900);
      const nodes = { a: { go: g0, cv, c: chunksOf(log, S.playAt) }, b: { go: g0 + 300, cv, c: { 0: { s: 'U9', at: S.playAt + 600 } } } };
      const game = { id: 'jaywalk', matchId: m, mode: 'match', participants: { a: true, b: true }, seed: S.seed, playAt: S.playAt, g0 };
      const ra = scoreRun(game, nodes.a, S.playAt + 20000, code);
      assert.ok(!ra.bad, JSON.stringify(ra)); assert.equal(ra.cv, cv, `the host's row names v${cv}`);
      const J = jaywalkMatch({ code, matchId: m, uids: ['a', 'b'], nodes });
      assert.ok(J.game && !J.game.results.a.bad, JSON.stringify(J.game && J.game.results.a)); assert.equal(J.game.results.a.cv, cv, `the server's row on v${cv}`);
      // the wrong version in a node is refused, both ways
      const J2 = jaywalkMatch({ code, matchId: m, uids: ['a', 'b'], nodes: { ...nodes, a: { ...nodes.a, cv: cv === 2 ? 3 : 2 } } });
      assert.equal(J2.game.results.a.bad, 'version');
    }
  } finally { setAntiCheat(true); }
});

test('THE MATCH on v3: the podium settles at the LAST out — never at 6:00 + the grace while a run is live; THE CEILING + the grace the last resort; liveOf waits as long', () => {
  const g0 = S3 + 60000, playAt = g0 + GO_LEAD_MS, code = 'LAST', m = 'lm';
  const game = { id: 'jaywalk', matchId: m, mode: 'match', phase: 'play', participants: { a: true, b: true }, seed: seedOf(code, m, g0), playAt, g0, phaseStartAt: playAt };
  // A is out (its end), B is still hopping at 7:00 — a chunk 1 s ago
  // (JAYWALK — THE LOCKDOWN, C4: B's run is a REAL one — the planner on the match's own course to 7:00, every hop arriving on its clock — the
  //  podium + the server now ask THE REPLAY too: a single hop at tick 9 landing at 6:59 was a run cut behind the clock, never a live one)
  const course = createCourse(game.seed, { cv: 3 }), run = createRun({ seed: game.seed, mode: 'match', cv: 3 });
  const blog = playLog(run, course, steadyBot({ seed: 'b7', horizon: 240, budget: 4000 }), 419 * 60);
  assert.ok(!isOver(run), 'B is still in at 6:59');
  const live = { runs: { a: { go: g0, cv: 3, c: { 0: { s: 'U9', at: playAt + 1000 } }, e: playAt + 2000 }, b: { go: g0 + 100, cv: 3, c: chunksOf(blog, playAt) } } };
  assert.ok(Object.values(live.runs.b.c).at(-1).at > playAt + 410000, 'B\'s last chunk: seconds ago');
  const online = { a: true, b: true };
  assert.equal(nextStep(game, { now: playAt + 420000, live, code, online }), null, '7:00, B still in: no podium (v2 would have ended at 6:09)');
  const P = nextStep(game, { now: Object.values(live.runs.b.c).at(-1).at + 18000 + 10, live, code, online });
  assert.equal(P && P.phase, 'final', 'B silent past the idle rule (out by then) → the podium');
  const lastResort = nextStep(game, { now: playAt + 1800000 + 9001, live: { runs: { ...live.runs, b: { ...live.runs.b, c: { 0: { s: 'U9', at: playAt + 1800000 } } } } }, code, online });
  assert.equal(lastResort && lastResort.phase, 'final', 'THE CEILING + the grace: the last resort');
  const L = liveOf({ code, matchId: m, tree: live.runs, now: playAt + 420000, online });
  assert.deepEqual(L.uids, ['b'], 'the server waits for B (live past 6:00)');
});

test('THE DAILY on v3: a try\'s window = THE CEILING (+ the grace), its version kept in the record; a v2 try keeps 5:00; the judge reads the try\'s own version', () => {
  const now = S3 + 3600e3;
  const o3 = openTry(null, { uid: 'u', now, cv: 3 }), o2 = openTry(null, { uid: 'u', now, cv: 2 });
  assert.equal(o3.record.t[0].cv, 3); assert.equal(o3.cv, 3); assert.equal(o2.record.t[0].cv, 2);
  assert.equal(o3.z - o3.go, 1800000 + GRACE_MS, 'v3: 30:00 + the grace'); assert.equal(o2.z - o2.go, CAP_MS + GRACE_MS, 'v2: 5:00 + the grace, as ever');
  assert.equal(endMs(3), 1800000); assert.equal(endMs(2), 300000); assert.equal(endMs(undefined), 300000);
  // a v3 try's log with hops past 5:00 scores on v3 (lanes past where v2 would stop); judged as v2 it is refused
  const seed = 'dendless', course = createCourse(seed, { cv: 3 }), run = createRun({ seed, mode: 'daily', cv: 3 });
  const log = playLog(run, course, steadyBot({ seed, horizon: 240, budget: 4000 }), DSHIP + 20 * 60);
  assert.ok(run.t > DSHIP);
  const T0 = 1_900_000_000_000, node = { c: chunksOf(log, T0) };
  setAntiCheat(false);
  try {
    const t3 = scoreTry({ seed, go: T0, node, cv: 3 }), t2 = scoreTry({ seed, go: T0, node, cv: 2 });
    assert.ok(!t3.bad && t3.l >= run.best, JSON.stringify(t3)); assert.ok(/mothership/.test(t3.f || ''), 'still in at 5:00 → the card');
    assert.equal(t2.bad, 'past the cap', 'the same log as v2 is refused');
  } finally { setAntiCheat(true); }
});

test('THE FAR LINE (THE HOLD on v3 — the sims\' answer): the course-reading PLANNER that outruns the blackout to THE CEILING is HELD (THE LINE\'s timing never sees it); a human-like run never reaches it; solo + v2 are untouched', async () => {
  const { HOLD_FAR, tooFar, holdStats, tooPerfect, holdWhy } = await import('../js/games/jaywalk/hold.js');
  const { holdFields } = await import('../api/_lib/jaywalk.js');
  assert.equal(HOLD_FAR, 1300, 'about 2× the longest of 4,800 human-like v3 runs (665 lanes, 4:43 — scripts/jaywalk-hold-sim.mjs 400 --endless)');
  assert.ok(tooFar('match', 3, 1300) && tooFar('daily', 3, 4000));
  assert.ok(!tooFar('match', 3, 1299) && !tooFar('solo', 3, 9000) && !tooFar('match', 2, 9000) && !tooFar('daily', 1, 9000), 'v3 match / daily only');
  const F = JSON.parse(readFileSync(new URL('./fixtures/jaywalk-ceiling.json', import.meta.url), 'utf8'));
  for (const mode of ['match', 'daily']) {
    const f = F[mode], log = unpackLog(f.log), s = holdStats({ seed: f.seed, mode, log, cv: 3 });
    assert.ok(!tooPerfect(s), `${mode}: the planner's waits spread like a human's (${s.m} of ${s.w}) — THE LINE alone would miss it`);
    const hf = holdFields({ seed: f.seed, mode, log, cv: 3, row: { l: f.lanes, e: T.CEILING } });
    assert.deepEqual([hf.hh, hf.hf], [1, 1], `${mode}: HELD by THE FAR LINE`);
    assert.match(holdWhy({ far: true, l: f.lanes }), /PAST THE FAR LINE/);
  }
  // a human-like run's row is never far
  const hf2 = holdFields({ seed: 'gendless', mode: 'match', log: [], cv: 3, row: { l: 600, e: 9000 } });
  assert.ok(!hf2.hf && !hf2.hh);
});
