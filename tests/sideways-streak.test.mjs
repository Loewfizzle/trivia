// SIDEWAYS P4D — HOT STREAK (js/games/sideways/streak.js — docs/sideways.md "HOT STREAK"): a PERFECT or a NEAR MISS = +1 · a corner NOT
// perfect HOLDS the count (P5 — THE HOT STREAK FIX; P4D dropped a level) · a barrier SCRAPE = 0 · HOT ≥ 3 · ON FIRE ≥ 6 · NUCLEAR ≥ 10 · BEST STREAK =
// the run's highest. LOOK + SOUND ONLY: never the hash, the score, the verdict or a board. Live = replayed (a refresh / the judge's row
// shows the same number); a frame of many ticks (a catch-up, THE HOLD's way back) the same as one tick a frame. Node = Chromium = WebKit:
// tests/integration/sideways-cross.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createStreak, resetStreak, streakStep, levelOf, W_UP, W_SCRAPE } from '../js/games/sideways/streak.js';
import { createRun, resetRun, tick, step, replay, resultOf, logOf, createCar, startCar, copyCar, ST_RUN } from '../js/games/sideways/engine.js';
import { createCourse, resetCourse, ensure, MASK } from '../js/games/sideways/course.js';
import { TUNE, STREAK, FP, TICK_HZ, IN_NONE } from '../js/games/sideways/tuning.js';
import { createBot, playBot } from '../js/games/sideways/bot.js';
import { judgeSolo, packRange, finalCount, START_LEAD_MS } from '../js/games/sideways/proof.js';
import { scoreNode, matchRow } from '../js/games/sideways/director.js';
import { seedOf } from '../js/games/sideways/logic.js';
import { serverRow } from '../api/_lib/sideways.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('THE LEVELS: HOT 3 · ON FIRE 6 · NUCLEAR 10 (P5: unchanged; the level-drop is gone)', () => {
  assert.deepEqual([...STREAK.at], [3, 6, 10]);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 9, 10, 25].map(levelOf), [0, 0, 0, 1, 1, 1, 2, 2, 3, 3]);
  assert.doesNotMatch(read('js/games/sideways/streak.js'), /export function dropOf/, 'no level-drop rule left');
});

/** a car on a real course, its counters + its place moved by hand (the streak reads only those) */
function rig(seed = 11) {
  const C = createCourse(); resetCourse(C, seed, TUNE); ensure(C, 2000);
  const K = startCar(createCar(), C), S = createStreak();
  const go = (f = () => {}) => { K.t++; f(K); streakStep(S, K, C); return S; };
  return { C, K, S, go };
}

test('THE RULES by hand: +1 a PERFECT · +1 a NEAR MISS · a corner not perfect HOLDS · a scrape = 0 (once, until the car is clear)', () => {
  const { C, K, S, go } = rig();
  const perfect = k => { k.pj++; k.pf++; }, miss = k => { k.pj++; }, near = k => { k.nm++; };
  go(perfect); go(perfect); assert.equal(S.n, 2); assert.equal(S.lvl, 0);
  go(near); assert.deepEqual([S.n, S.lvl, S.ups, S.why], [3, 1, 1, W_UP], 'HOT at 3 (a near miss counts)');
  go(miss); assert.deepEqual([S.n, S.lvl, S.downs, S.why], [3, 1, 0, W_UP], 'HOT holds through a corner not perfect (P5)');
  for (let i = 0; i < 4; i++) go(i % 2 ? near : perfect);
  assert.deepEqual([S.n, S.lvl], [7, 2], 'ON FIRE');
  go(miss); go(miss); go(miss); assert.deepEqual([S.n, S.lvl], [7, 2], 'three corners not perfect: still 7, still ON FIRE');
  for (let i = 0; i < 5; i++) go(perfect);
  assert.deepEqual([S.n, S.lvl, S.best], [12, 3, 12], 'NUCLEAR');
  go(miss); assert.deepEqual([S.n, S.lvl], [12, 3], 'NUCLEAR holds');
  // gains + a miss in the same tick: the gains count, the miss holds
  go(k => { k.pf++; k.pj++; k.nm++; k.pj++; }); assert.deepEqual([S.n, S.lvl, S.downs], [14, 3, 0], '12 + 2 = 14, the miss holds');
  // THE OWNER'S RUN: 18 PERFECTS in 37 corners, alternating — P4D's rule gave BEST STREAK 3; now 18 (every PERFECT counts, no scrape)
  { const o = rig(); for (let i = 0; i < 37; i++) o.go(i % 2 ? perfect : miss); assert.equal(o.S.best, 18, 'the owner’s 18 / 37 = BEST STREAK 18'); }
  // THE SCRAPE: the car's corner within 10 cm of the barrier (the edge line + 1.6 m) — straight: the half width 1.4 m
  const m = K.idx & MASK, wall = C.pw[m] + Math.floor(STREAK.wallCm * FP / 100);
  K.h = C.ph[m];
  go(k => { k.lat = wall - Math.floor(140 * FP / 100) - Math.floor(30 * FP / 100); }); assert.equal(S.n, 14, '30 cm clear: no scrape');
  go(k => { k.lat = 0 - (wall - Math.floor(140 * FP / 100) - Math.floor(5 * FP / 100)); }); assert.deepEqual([S.n, S.lvl, S.resets, S.why, S.scr], [0, 0, 1, W_SCRAPE, 1], '5 cm: a scrape (either side) = 0');
  go(perfect); go(perfect); assert.equal(S.n, 2, 'still against the barrier: the gains count, the scrape is the same one');
  go(k => { k.lat = 0 - (wall - Math.floor(140 * FP / 100) - Math.floor(20 * FP / 100)); }); assert.equal(S.scr, 1, '20 cm: not clear yet (42 cm)');
  go(k => { k.lat = 0; }); assert.equal(S.scr, 0, 'clear');
  go(k => { k.lat = wall - Math.floor(140 * FP / 100); }); assert.deepEqual([S.n, S.resets], [0, 2], 'a new scrape');
  // turned 30° off the road the corner reaches further: the same place scrapes that did not straight
  go(k => { k.lat = 0; }); go(perfect);
  const lat = wall - Math.floor(140 * FP / 100) - Math.floor(60 * FP / 100);
  go(k => { k.lat = lat; }); assert.equal(S.n, 1, 'straight: 60 cm clear');
  go(k => { k.h = C.ph[m] + 30 * 182; }); assert.equal(S.n, 0, 'turned 30°: the nose reaches the barrier');
  assert.equal(S.best, 14);
});

test('THE OUT TICK is never a scrape (the car through the barrier is THE CRASH); a reset clears all', () => {
  const { C, K, S, go } = rig();
  go(k => { k.pf++; k.pj++; k.pf++; k.pj++; k.pf++; k.pj++; });
  assert.equal(S.lvl, 1);
  go(k => { k.st = 1; k.lat = C.pw[k.idx & MASK] * 3; });
  assert.deepEqual([S.n, S.resets], [3, 0]);
  resetStreak(S); assert.deepEqual(S, createStreak());
});

test('A REAL RUN: live = replayed (the end screen\'s BEST STREAK is the judge\'s replay) — the ace + a first-timer, many seeds', () => {
  let hot = 0, fire = 0, nuke = 0;
  for (const [skill, seeds] of [['ace', [3, 14, 27]], ['decent', [5, 9, 77]], ['first', [2, 6]]]) {
    for (const seed of seeds) {
      const live = playBot(skill, seed, TUNE, 90 * TICK_HZ), v = replay(seed, live.log, TUNE, undefined, live.st === ST_RUN ? live.ticks : 0);
      assert.ok(v.ok, `${skill} ${seed}`);
      assert.equal(v.streak, live.streak, `${skill} seed ${seed}: the same BEST STREAK replayed`);
      if (live.streak >= 3) hot++;
      if (live.streak >= 6) fire++;
      if (live.streak >= 10) nuke++;
    }
  }
  assert.ok(hot >= 5 && fire >= 3 && nuke >= 3, `the bots reach HOT (${hot}) + ON FIRE (${fire}) + NUCLEAR (${nuke})`);   // (P6: fire ≥ 3 — v7's road is harder, the decent bots' runs shorter)
});

test('THE BOTS’ LEVEL SPREAD (P5 — 180 s, the fix): a decent bot reaches ON FIRE in some runs, a great one NUCLEAR; a first-timer rarely past HOT', () => {
  const spread = (skill, n) => { const b = []; for (let s = 1; s <= n; s++) b.push(playBot(skill, s, TUNE, 180 * TICK_HZ).streak); return b; };
  const great = spread('great', 10), decent = spread('decent', 10), first = spread('first', 10);
  assert.ok(great.filter(x => x >= 10).length >= 5, `great: NUCLEAR in ${great.filter(x => x >= 10).length} / 10 (${great})`);
  assert.ok(decent.filter(x => x >= 6).length >= 3, `decent: ON FIRE in ${decent.filter(x => x >= 6).length} / 10 (${decent})`);
  assert.ok(first.filter(x => x >= 10).length <= 1, `a first-timer: NUCLEAR ${first.filter(x => x >= 10).length} / 10 (${first})`);
});

test('EVERY TICK THE SAME: the streak a tick at a time (live) = the replay\'s, count for count; a catch-up of many ticks a frame changes nothing', () => {
  const seed = 14, R = createRun(); resetRun(R, seed, TUNE);
  const bot = createBot('ace', seed), seen = [];
  while (R.car.st === ST_RUN && R.car.t < 70 * TICK_HZ) { tick(R, bot.held(R)); seen.push(R.sk.n * 4 + R.sk.lvl); }
  const log = logOf(R), R2 = createRun(); resetRun(R2, seed, TUNE);
  let at = 0, inp = IN_NONE, k = 0;
  while (R2.car.st === ST_RUN && R2.car.t < R.car.t) {
    // (a catch-up: 30 ticks in one go, as a phone back on screen plays them)
    for (let j = 0; j < 30 && R2.car.st === ST_RUN && R2.car.t < R.car.t; j++) {
      if (at < log.length && Math.floor(log[at] / 4) === R2.car.t + 1) { inp = log[at] % 4; at++; }
      tick(R2, inp);
      assert.equal(R2.sk.n * 4 + R2.sk.lvl, seen[k++], `tick ${R2.car.t}`);
    }
  }
  assert.ok(Math.max(...seen.map(x => x >> 2)) >= 3, 'the run had a streak worth the name');
});

test('NEVER THE RULES: the same run without the streak gives the same car + hash; the score + the verdict ignore it; no rule-set change', () => {
  const seed = 27, live = playBot('ace', seed, TUNE, 60 * TICK_HZ);
  // the bare step (no streak at all) over the same log
  const C = createCourse(); resetCourse(C, seed, TUNE);
  const K = startCar(createCar(), C);
  let at = 0, inp = IN_NONE;
  while (K.st === ST_RUN && K.t < live.ticks) { if (at < live.log.length && Math.floor(live.log[at] / 4) === K.t + 1) { inp = live.log[at] % 4; at++; } step(K, C, inp); }
  const R = createRun(); R.seed = seed; R.T = TUNE; R.course = C; copyCar(R.car, K);
  const bare = resultOf(R);
  assert.equal(bare.hash, live.hash); assert.equal(bare.corners, live.corners); assert.equal(bare.perfects, live.perfects);
  // the engine's hash never reads the streak: change it by hand, the result's hash stands
  R.sk.best = 999; assert.equal(resultOf(R).hash, live.hash);
  assert.equal(TUNE.v, 14, 'rule set v14 (BUSIER SMART TRAFFIC · v13: GOLD GEMS + SMART TRAFFIC · THE LATE GAME — THE SHAKE: a WRECK is an ESCAPE, +3, look only · 7B — THE COP CHASE: ESCAPED is +3, look only · 7A — JUMPS: a clean jump is +1, look only · FIX A — THE CURVE KEEPS CLIMBING · P6B — THE SEE LINE · P6 — fair traffic; the streak changed nothing of it) — the near miss was already an integer engine event (P4C)');
  assert.doesNotMatch(read('js/games/sideways/engine.js').split('export function step')[1].split('\n// ---- A RUN')[0], /streakStep|\.sk\b|createStreak/, 'the step never reads the streak');
});

/** a run's events → a node's chunks (6 events a chunk, each stamped on the clock — tests/sideways-proof.test.mjs's writer, no holds) */
function nodeOf(log, go) {
  const R = { n: log.length, log: Int32Array.from(log) }, N = finalCount(R, []), c = {}, base = go + START_LEAD_MS;
  let ev = 0, i = 0;
  while (ev < N) { const to = Math.min(N, ev + 6); c[i++] = { s: packRange(R, [], ev, to), at: Math.round(base + (log[to - 1] >> 2) * 1000 / TICK_HZ + 120) }; ev = to; }
  return { go, c };
}
test('THE ROWS: the host’s judged row carries BEST STREAK `s` (the end screen’s line) — the server’s own rows never; the verdict is the same', () => {
  const GO = 1_800_000_000_000;
  let done = 0;
  for (let k = 0; k < 6 && done < 2; k++) {
    const seed = seedOf('ABCD', `m${k}`, GO), R = createRun(); resetRun(R, seed, TUNE);
    const b = createBot('decent', k + 1);
    while (R.car.st === ST_RUN && R.car.t < 4 * 60 * TICK_HZ) tick(R, b.held(R));
    if (R.car.st === ST_RUN) continue;
    const live = resultOf(R), node = nodeOf(logOf(R), GO);
    const v = judgeSolo({ code: 'ABCD', matchId: `m${k}`, node, mirror: true });
    assert.ok(v.ok, `judged (${v.why})`);
    assert.equal(v.streak, live.streak, 'the judge’s replay: the same BEST STREAK');
    assert.equal(v.corners, live.corners); assert.equal(v.hash, live.hash);
    const row = scoreNode('ABCD', `m${k}`, node);
    assert.equal(row.c, live.corners);
    assert.equal(row.s, live.streak > 0 ? live.streak : undefined, 'the host’s row: s');
    assert.equal(serverRow(v).s, undefined, 'the server’s solo row never carries it');
    assert.equal(matchRow({ ...v, end: v.outTick }).s, undefined, 'matchRow (the server’s match row too) never carries it');
    done++;
  }
  assert.equal(done, 2, 'two whole runs judged');
  assert.equal(scoreNode('ABCD', 'm1', null).s, undefined, 'no run, no streak');
  assert.match(read('js/games/sideways/director.js'), /v && v\.ok && v\.streak > 0 \? \{ \.\.\.matchRow\(v\), s: v\.streak \} : matchRow\(v\)/, 'the host’s match row: s when > 0');
});
