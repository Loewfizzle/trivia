// FREEFALL — MAGMA A: OVERDRIVE + CRUMBLING FLOORS (Dec 17 — docs/freefall.md "MAGMA A"; the owner: docs/games/plan.md "FREEFALL — MAGMA A").
// THE RULES (pure — the phone, the host's director and the server run the same engine): the new row 'magma' = 'deep' + OVERDRIVE + CRUMBLING;
// 'deep' + 'classic' replay BYTE FOR BYTE as before (THE GOLDEN RUNS — tests/fixtures/freefall-golden.json, written before 'magma' existed);
// OVERDRIVE at exactly 10 (a shatter counts, a bounce resets it, it starts again after one) · THE FREEZE (TICK_HZ ticks: no move, no darkness)
// · THE SLAM (exactly 5 floors) · THE SLAM's floor never red · CRUMBLING on the 2nd bounce past 250 only · its blind landing CAN be red · the
// daily on 'deep' until MAGMA_DAILY_AT (Mon Dec 21 2026, 4 am New York) and 'magma' from it · a match keeps 'deep' only when it started before
// the switch · daily-points.js untouched · THE HOLD + THE COPYCAT never take an honest Overdrive run · THE CAP fits the worst magma run.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRun, stepTo, turn, hold, isOver, floorNow, logOf, resultOf } from '../js/games/freefall/engine.js';
import { RULE_SETS, RULES_DEFAULT, RULES_LEGACY, TICK_HZ, SLICES, BALL, GAP, RED, SAFE, MAX_SPIN, ruleSet, odTicks, TERMINAL_RUN } from '../js/games/freefall/tuning.js';
import { kindAtTick, sliceStart, sliceUnder, wrap, angDiff, floorAt } from '../js/games/freefall/tower-gen.js';
import { judgeRun, packRun } from '../js/games/freefall/replay.js';
import { makeBot, playBot, BOT_IDS } from '../js/games/freefall/bot.js';
import { MAGMA_DAILY_AT, newTryRules, tryRules } from '../js/games/freefall/legs.js';
import { matchRules, MATCH_RULES_OK, MAGMA_MATCH_AT } from '../js/games/freefall/match.js';
import { openTry } from '../api/_lib/freefall-tries.js';
import { streakDay, dayStartAt, weekdayOf } from '../js/core/streak.js';
import { ffTooPerfect, ffHoldWhy, FF_HOLD } from '../js/core/match-report.js';
import { goldenCases } from './fixtures/freefall-golden.mjs';

const M = RULE_SETS.magma, O = M.od, W = odTicks(M);

// ---- THE SCRIPT: before each landing it turns the tower (MAX SPIN a tick, tick by tick) so the slice it WANTS is under the ball AT the
//      landing — `want(run)` → 'gap' | 'safe' | 'red' | a slice test (s, kind) → bool. A freeze / slam: nothing to steer (no move counts).
const mid = s => Math.floor((sliceStart(s) + sliceStart(s + 1)) / 2);
function flight(run, want, ev) {
  if (run.fl === 'od') { stepTo(run, run.nl, ev); return; }
  const L = run.nl, fl = floorNow(run), w = want(run);
  const ok = typeof w === 'function' ? w : (s, k) => k === (w === 'gap' ? GAP : w === 'red' ? RED : SAFE);
  let best = null;
  for (let s = 0; s < SLICES; s++) {
    if (!ok(s, kindAtTick(fl, s, L, run.R), fl)) continue;
    const d = angDiff(wrap(BALL - mid(s) - fl.twist), run.a);
    if (best === null || Math.abs(d) < Math.abs(best)) best = d;
  }
  let rest = best || 0;
  for (let t = Math.max(run.t + 1, run.ll + 1, run.mt); t < L && rest !== 0 && !isOver(run); t++) rest -= turn(run, t, rest > MAX_SPIN ? MAX_SPIN : rest < -MAX_SPIN ? -MAX_SPIN : rest, ev);
  stepTo(run, L, ev);
}
/** THE PERFECT SCRIPT (freefall-fixc.test.mjs's — the review's p1) on magma: every tick, the turn toward the nearest gap at `spin` */
function perfectScript(seed, spin, maxFloor = 400, ev = null) {
  const run = createRun({ seed, mode: 'solo', rules: 'magma' }), cap = run.R.modes.solo.capTicks;
  for (let T = 0; !isOver(run) && T < cap && run.floor < maxFloor; T++) {
    const fl = floorNow(run);
    let best = null;
    for (let s = 0; s < SLICES; s++) { if (!((fl.gap >> s) & 1)) continue; const d = angDiff(wrap(-mid(s) - fl.twist), run.a); if (best === null || Math.abs(d) < Math.abs(best)) best = d; }
    if (best) turn(run, T, Math.max(-spin, Math.min(spin, best)), ev);
    stepTo(run, T, ev);
  }
  return run;
}
const play = (run, want, ev, until = () => false) => { for (let k = 0; k < 20000 && !isOver(run) && !until(run); k++) flight(run, want, ev); return run; };

test('MAGMA A — THE ROW: magma = deep + OVERDRIVE { at 10 · freeze 1 s · 5 floors } + CRUMBLING { past 250 · the 2nd bounce }; the default for new runs; deep + classic untouched', () => {
  assert.equal(RULES_DEFAULT, 'magma2', 'MAGMA B: the 3-bounce set is the default now (tests/freefall-magma-b.test.mjs)'); assert.equal(RULES_LEGACY, 'classic');
  assert.deepEqual(Object.keys(RULE_SETS), ['classic', 'deep', 'magma', 'magma2']);
  assert.equal(ruleSet('magma'), M);
  assert.deepEqual({ ...O }, { at: 10, freeze: TICK_HZ, step: 10, floors: 5 }, 'the trigger stays FIXED at 10 (the owner, from his own play)');
  assert.deepEqual({ ...M.crumble }, { from: 250, hits: 2 });
  assert.equal(W, TICK_HZ + 60, 'the freeze (1 s) + the slam (~1 s: 5 smashes + the landing, 10 ticks each)');
  for (const k of ['maxSpin', 'first', 'bounce', 'fall', 'blaze', 'shatterSafe', 'reach', 'hop']) assert.equal(M[k], RULE_SETS.deep[k], k);
  assert.deepEqual(JSON.parse(JSON.stringify(M.gen)), JSON.parse(JSON.stringify(RULE_SETS.deep.gen)), 'the tower is the deep row\'s, bit for bit');
  assert.deepEqual(JSON.parse(JSON.stringify(M.modes)), JSON.parse(JSON.stringify(RULE_SETS.deep.modes)));
  assert.deepEqual(JSON.parse(JSON.stringify(M.dark)), JSON.parse(JSON.stringify(RULE_SETS.deep.dark)));
  assert.equal(RULE_SETS.deep.od, undefined); assert.equal(RULE_SETS.deep.crumble, undefined); assert.equal(RULE_SETS.classic.od, undefined);
  assert.equal(odTicks(RULE_SETS.deep), 0);
  assert.equal(FF_HOLD.slam, O.floors, 'THE HOLD\'s own floors take off exactly the slam\'s floors');
});

test('MAGMA A — THE GOLDEN RUNS: every classic + deep run (4 bots × 3 modes × 3 seeds, holds too) replays BYTE FOR BYTE as before MAGMA A — events, result, packed log, the judge', () => {
  const want = JSON.parse(readFileSync(new URL('./fixtures/freefall-golden.json', import.meta.url), 'utf8')).cases, got = goldenCases();
  assert.equal(got.length, 72); assert.equal(want.length, 72);
  for (let i = 0; i < want.length; i++) { assert.equal(got[i].id, want[i].id); assert.equal(got[i].d, want[i].d, `${want[i].id} (floor ${want[i].floor}) replays as before`); }
  assert.ok(want.some(c => c.floor > 250 && /deep/.test(c.id)), 'a deep golden run past floor 250 (no crumble there)');
});

test('OVERDRIVE fires at EXACTLY the 10th floor in a row without a bounce — a shatter (the blaze) counts as clean; a bounce resets it; it starts again after an overdrive', () => {
  // (a) gaps only: the 10th pass → OVERDRIVE, at that pass's own tick
  let run = createRun({ seed: 'od-a', mode: 'solo', rules: 'magma' }), ev = [];
  play(run, () => 'gap', ev, r => r.ods >= 2);
  const firstOd = ev.findIndex(e => e.e === 'od');
  assert.ok(firstOd > 0, 'an overdrive');
  const before = ev.slice(0, firstOd), passes = before.filter(e => e.e === 'fall'), bounceAt = before.map(e => e.e).lastIndexOf('bounce');
  const after = before.slice(bounceAt + 1).filter(e => e.e === 'fall');
  assert.equal(after.length, O.at, `the overdrive is the ${O.at}th floor without a bounce (${passes.length} passes in all before it)`);
  assert.equal(ev[firstOd].t, after[after.length - 1].t, 'at the 10th pass\'s own tick');
  // (b) the blaze: a SHATTER passes a floor and counts — a script that lands on solid ground whenever the blaze is lit
  run = createRun({ seed: 'od-b', mode: 'solo', rules: 'magma' }); ev = [];
  play(run, r => (r.blaze ? 'safe' : 'gap'), ev, r => r.ods >= 1);
  const k = ev.findIndex(e => e.e === 'od'), win = ev.slice(0, k), b2 = win.map(e => e.e).lastIndexOf('bounce'), chain = win.slice(b2 + 1);
  assert.ok(chain.some(e => e.e === 'shatter'), 'a shatter in the chain');
  assert.equal(chain.filter(e => e.e === 'fall').length, O.at, 'shatters + gaps: 10 floors → OVERDRIVE');
  // (c) a bounce at 7 resets the count: the overdrive comes 10 passes after it
  run = createRun({ seed: 'od-c', mode: 'solo', rules: 'magma' }); ev = [];
  // (the blaze is lit by then: a 'safe' pick SHATTERS first (counts as clean) — the script keeps landing on solid until a real bounce)
  let bounced = false;
  play(run, r => { if (r.bounces > 0 && r.oc === 0 && !bounced && ev.some(e => e.e === 'bounce' && e.t > 30)) bounced = true; return !bounced && r.oc >= 7 ? 'safe' : 'gap'; }, ev, r => r.ods >= 1);
  const kc = ev.findIndex(e => e.e === 'od'), lastB = ev.slice(0, kc).map(e => e.e).lastIndexOf('bounce');
  assert.ok(bounced && lastB > 0, 'it bounced at 7');
  assert.equal(ev.slice(lastB + 1, kc).filter(e => e.e === 'fall').length, O.at, 'the count began again at the bounce');
  assert.ok(!ev.slice(0, kc).some(e => e.e === 'od'), 'no overdrive at 10 floors counted across the bounce');
  // (d) after an overdrive: the next one needs 10 more OWN floors (the slam's 5 never count)
  run = createRun({ seed: 'od-d', mode: 'solo', rules: 'magma' }); ev = [];
  play(run, () => 'gap', ev, r => r.ods >= 3);
  const ods = ev.map((e, i) => (e.e === 'od' ? i : -1)).filter(i => i >= 0);
  assert.ok(ods.length >= 2);
  for (let j = 1; j < ods.length; j++) {
    const seg = ev.slice(ods[j - 1] + 1, ods[j]), lb = seg.map(e => e.e).lastIndexOf('bounce');
    const own = seg.slice(lb + 1).filter(e => e.e === 'fall' && !e.od).length;
    assert.equal(own, O.at, `overdrive ${j + 1}: 10 own floors after the last (or since its bounce)`);
  }
});

test('THE FREEZE + THE SLAM: 1 s (TICK_HZ ticks) of nothing — no landing, no darkness, no move — then EXACTLY 5 floors smashed through, the landing on THE SLAM\'s floor at the window\'s end', () => {
  for (let s = 0; s < 12; s++) {
    const run = createRun({ seed: `fz${s}`, mode: s % 3 ? 'solo' : 'match', rules: 'magma' }), ev = [];
    play(run, () => 'gap', ev, r => r.ods >= 1 && r.ll >= r.ow);
    if (!run.ods) continue;
    const k = ev.findIndex(e => e.e === 'od'), od = ev[k], L = od.t, F0 = od.floor;
    assert.equal(od.end, L + W);
    const inFreeze = ev.filter(e => e.t > L && e.t <= L + O.freeze);
    assert.deepEqual(inFreeze, [], `seed fz${s}: nothing happens in the freeze (${JSON.stringify(inFreeze.slice(0, 2))})`);
    const smashes = ev.filter(e => e.e === 'smash');
    assert.equal(smashes.length, O.floors, 'exactly 5 floors smashed');
    smashes.forEach((e, i) => { assert.equal(e.t, L + O.freeze + (i + 1) * O.step); assert.equal(e.floor, F0 + i); });
    assert.ok(!ev.some(e => e.e === 'dark' && e.t > L && e.t < L + W && ev.find(x => x.e === 'smash' && x.t === e.t) === undefined), 'the darkness never steps on its own in the window (only pulled down by a smash)');
    const land = ev.find(e => e.e === 'land' && e.t > L);
    assert.equal(land.t, L + W, 'the landing after the slam: at the window\'s end'); assert.equal(land.floor, F0 + O.floors, 'on the floor 5 below');
    assert.equal(run.bf, F0 + O.floors);
    // no move counts in the window — not even a whole turn offered every tick
    const r2 = createRun({ seed: `fz${s}`, mode: run.mode, rules: 'magma' });
    for (const e of logOf(run)) { if (e.t > L) break; turn(r2, e.t, angDiff(e.a, r2.a)); }
    stepTo(r2, L);
    assert.equal(r2.fl, 'od');
    const a0 = r2.a;
    for (let t = L; t <= L + W; t++) assert.equal(turn(r2, t, 600), 0, `tick ${t - L} of the window: refused`);
    assert.equal(r2.a, a0, 'the tower stands where it froze');
    assert.ok(turn(r2, L + W + 1, 40) !== 0, 'control back the tick after the landing');
  }
});

test('THE SLAM\'s FLOOR is NEVER red under the ball (floor 201\'s blind rule): every landing after a slam, over many overdrives — red there reads SAFE', () => {
  let lands = 0, wasRed = 0;
  for (let s = 0; s < 60; s++) {
    const run = createRun({ seed: `bf${s}`, mode: 'solo', rules: 'magma' }), ev = [];
    play(run, () => 'gap', ev, r => r.floor > 700 || r.ods > 25);
    for (let i = 0; i < ev.length; i++) {
      if (ev[i].e !== 'od') continue;
      const land = ev.slice(i).find(e => e.e === 'land' && e.t === ev[i].end);
      if (!land) continue;
      lands++;
      assert.notEqual(land.kind, RED, `bf${s}: the landing on THE SLAM's floor ${land.floor} is never red`);
      const raw = kindAtTick(floorAt(run.h, land.floor, M), land.slice, land.t, M);
      if (raw === RED) wasRed++;
    }
  }
  assert.ok(lands > 200, `${lands} slam landings`); assert.ok(wasRed > 5, `${wasRed} of them would have been red — read SAFE`);
});

test('CRUMBLING: a floor PAST 250 glows cracked on its 1st bounce and gives way on its 2nd (the ball drops through) — floor 250 and above never crumble', () => {
  for (let s = 0; s < 4; s++) {
    const run = createRun({ seed: `cr${s}`, mode: 'solo', rules: 'magma' }), ev = [];
    play(run, () => 'gap', ev, r => r.floor >= 249 && r.fl !== 'od');
    assert.ok(!isOver(run) && run.floor >= 249 && run.floor <= 256, `at floor ${run.floor}`);
    // bounce three times on every floor up to 250: nothing gives way
    while (run.floor <= M.crumble.from && !isOver(run)) {
      const f = run.floor;
      if (run.fl === 'od') { stepTo(run, run.nl, ev); continue; }
      const n0 = ev.filter(e => e.e === 'bounce' && e.floor === f).length;
      play(run, () => 'safe', ev, r => r.floor !== f || ev.filter(e => e.e === 'bounce' && e.floor === f).length >= n0 + 3);
      assert.ok(!ev.some(e => e.e === 'crumble' || e.e === 'crack'), `floor ${f}: never cracked, never crumbled`);
      if (run.floor === f) play(run, () => 'gap', ev, r => r.floor !== f);
    }
    // past 250: bounce 1 → crack · bounce 2 → crumble, the floor counts, the ball falls
    while (run.fl === 'od' && !isOver(run)) stepTo(run, run.nl, ev);
    const f = run.floor, n = ev.length;
    assert.ok(f > M.crumble.from);
    flight(run, () => 'safe', ev);
    const e1 = ev.slice(n).filter(e => e.e === 'bounce' || e.e === 'crack' || e.e === 'crumble').map(e => e.e);
    if (run.floor !== f) continue;   // (the script's safe pick was a gap under a blaze: try the next seed)
    assert.deepEqual(e1, ['bounce', 'crack'], `floor ${f}, bounce 1: it cracks`);
    assert.equal(run.fb, 1);
    const n2 = ev.length, b0 = run.bounces;
    flight(run, () => 'safe', ev);
    const e2 = ev.slice(n2).map(e => e.e);
    assert.deepEqual(e2.slice(0, 3), ['land', 'crumble', 'fall'], `floor ${f}, bounce 2: it CRUMBLES (${e2.join(' ')})`);
    assert.equal(run.floor, f + 1, 'the floor counts'); assert.equal(run.bounces, b0, 'a crumble is no bounce'); assert.equal(run.crumbles, 1); assert.equal(run.fb, 0);
    assert.equal(resultOf(run).crumbles, 1);
  }
});

test('CRUMBLING\'s landing is BLIND: the ball drops onto whatever is below — red there is OUT (no safe-landing rule for a crumble)', () => {
  let found = 0;
  for (let s = 0; s < 40 && found < 3; s++) {
    const run = createRun({ seed: `cb${s}`, mode: 'solo', rules: 'magma' }), ev = [];
    play(run, () => 'gap', ev, r => r.floor > 251 && r.fl === 'fall');
    play(run, () => 'safe', ev, r => !r.blaze && r.fl === 'fall');   // (spend the blaze: a lit one shatters solid ground)
    if (isOver(run) || run.floor <= M.crumble.from) continue;
    const f = run.floor;
    // a safe slice on f whose spot on f + 1 is red at the drop's landing (the tower does not move after the 2nd bounce)
    const lower = floorAt(run.h, f + 1, M), deadly = (s1, k, fl) => {
      if (k !== SAFE) return false;
      const a = wrap(BALL - mid(s1) - fl.twist), under = sliceUnder(a, lower.twist);
      return kindAtTick(lower, under, run.nl + M.bounce + M.fall, M) === RED;
    };
    flight(run, () => deadly, ev);
    if (run.floor !== f || isOver(run) || run.fb !== 1) continue;
    const t2 = run.nl; stepTo(run, t2, ev);   // (the 2nd bounce, no move: the same slice)
    if (!ev.some(e => e.e === 'crumble' && e.floor === f)) continue;
    stepTo(run, t2 + M.fall, ev);
    assert.equal(run.st, 'out'); assert.equal(run.cause, 'red', `cb${s}: crumbled through floor ${f} onto red — OUT`);
    const j = judgeRun({ seed: run.seed, mode: 'solo', log: logOf(run), rules: 'magma' });
    assert.ok(j.ok && j.cause === 'red' && j.floor === f + 1, 'the judge agrees');
    found++;
  }
  assert.ok(found >= 1, `blind crumble landings onto red found: ${found}`);
});

test('REPLAY = LIVE on magma: every bot in every mode (holds too) — the judge\'s answer = the phone\'s run; resultOf names the overdrives + crumbles only when there are any', () => {
  let ods = 0, crumbles = 0;
  for (const mode of ['solo', 'match', 'daily']) for (const id of BOT_IDS) for (let i = 0; i < 25; i++) {
    const seed = `rl-${mode}-${id}-${i}`, run = createRun({ seed, mode, rules: 'magma' });
    playBot(run, makeBot(id, seed));
    const r = resultOf(run), j = judgeRun({ seed, mode, log: logOf(run), rules: 'magma' });
    assert.ok(j.ok, `${seed}: ${j.why}`);
    for (const k of ['floor', 'tick', 'end', 'cause', 'bounces', 'shatters', 'blazes', 'bestRun', 'moves']) assert.equal(j[k], r[k], `${seed} ${k}`);
    assert.equal(j.ods || 0, r.ods || 0); assert.equal(j.crumbles || 0, r.crumbles || 0);
    ods += r.ods || 0; crumbles += r.crumbles || 0;
  }
  assert.ok(ods > 10 && crumbles > 50, `${ods} overdrives · ${crumbles} crumbles in 300 runs`);
  const deep = resultOf(playBot(createRun({ seed: 'x', mode: 'solo', rules: 'deep' }), makeBot('great', 'x')));
  assert.equal(deep.ods, undefined); assert.equal(deep.crumbles, undefined);
});

test('THE HOLD on honest OVERDRIVE runs: no bot is ever held on magma (4 bots × solo / match / daily); the line counts the player\'s OWN floors — two overdrives in one no-bounce run are never "40 in a row"', () => {
  for (const mode of ['solo', 'match', 'daily']) for (const id of BOT_IDS) for (let i = 0; i < 40; i++) {
    const run = createRun({ seed: `mh-${mode}-${id}-${i}`, mode, rules: 'magma' });
    playBot(run, makeBot(id, `m${i}`));
    const r = resultOf(run), row = { f: r.floor, b: r.bounces, br: r.bestRun, od: r.ods, sb: r.slamBounces };
    assert.equal(ffTooPerfect(row), false, `${mode} ${id} #${i}: ${JSON.stringify(row)}`);
  }
  // an honest CHAINER: 30 own floors without a bounce (= 3 overdrives, 15 smashed floors), then 12 floors of TWO bounces each (an honest
  //  rate) — over and over: its no-bounce run is 30 own floors, never 45
  const run = createRun({ seed: 'chain', mode: 'solo', rules: 'magma' }), ev = [];
  let phase = 'run', left = 0, onFloor = -1, hits = 0;
  play(run, r => {
    if (phase === 'run' && r.nb >= 30 && r.fl !== 'od') { phase = 'bounce'; left = 12; onFloor = -1; }
    if (phase === 'bounce') {
      if (r.floor !== onFloor) { if (onFloor >= 0 && --left <= 0) { phase = 'run'; return 'gap'; } onFloor = r.floor; hits = r.bounces; }
      return r.bounces - hits < 2 ? 'safe' : 'gap';
    }
    return 'gap';
  }, ev, r => r.floor >= 230);
  const r = resultOf(run);
  assert.ok(!isOver(run) || run.floor >= 200, `the chainer lives (${run.st} ${run.cause} at ${run.floor})`);
  assert.ok(r.ods >= 6, `${r.ods} overdrives`); assert.ok(r.bestRun <= 31 && r.bestRun >= 29, `best run ${r.bestRun} — own floors only`);
  const row = { f: r.floor, b: r.bounces, br: r.bestRun, od: r.ods, sb: r.slamBounces };
  assert.equal(ffTooPerfect(row), false, `the chainer: ${JSON.stringify(row)}`);
  assert.equal(ffTooPerfect({ ...row, br: r.bestRun + 3 * O.floors }), true, 'counted with the smashes it would have crossed the line');
  // the rate line: OWN bounces over OWN floors — 4 bounces every 10 own floors + a slam (5 free floors) = 0.40 own · 0.27 with the slams
  assert.equal(ffTooPerfect({ f: 150, b: 40, br: 10, od: 10 }), false, '40 bounces over 100 own floors (150 with the slams): honest');
  assert.equal(ffTooPerfect({ f: 150, b: 40, br: 10 }), true, '… the same row read without its overdrives would be held');
  assert.equal(ffTooPerfect({ f: 150, b: 40, br: 10, od: 10, sb: 15 }), true, '… and a slam\'s own landings are never the player\'s bounces (25 own over 100: held)');
  assert.match(ffHoldWhy({ f: 160, b: 20, br: 12, od: 6, sb: 2 }), /0\.14 BOUNCES A FLOOR OVER 130 FLOORS/);
  // THE CHEAT PROTECTION KEPT (the measure, never the lines): a slam's landing is decided by the FROZEN tower — it bounces a perfect script
  //  for free; it never breaks the no-bounce run (`br`) nor counts among the player's bounces. The perfect script (reads the tower, turns to
  //  the nearest gap) at MAX SPIN + a human's spin: every run of 60+ floors HELD; at a slow spin every run SCORING 100+ (the rate line's gate)
  let held = 0;
  for (const [spin, why, gate] of [[MAX_SPIN, 'MAX SPIN', 60], [68, 'a human\'s spin', 60], [40, 'a slow spin', 100]]) for (let i = 0; i < 6; i++) {
    const p = perfectScript(`fxs-${i}`, spin), pr = resultOf(p), prow = { f: pr.floor, b: pr.bounces, br: pr.bestRun, od: pr.ods, sb: pr.slamBounces };
    if (pr.floor < gate) continue;
    assert.equal(ffTooPerfect(prow), true, `the perfect script at ${why}: ${JSON.stringify(prow)} — HELD`);
    held++;
  }
  assert.ok(held >= 13, `${held} script runs held`);
  // the slam's forced landing, by itself: the run's no-bounce count carries over it
  // (the perfect script at a human's spin: its slams' own landings bounce it — its no-bounce run carries over every one of them)
  let forced = 0;
  for (let i = 0; i < 6; i++) {
    const ev = [], p = perfectScript(`fxs-${i}`, 68, 400, ev);
    let odEnd = -1, nb = 0, mb = 0, any = 0, ma = 0;
    for (const e of ev) {
      if (e.e === 'od') odEnd = e.end;
      else if (e.e === 'bounce') { any = 0; if (e.t !== odEnd) nb = 0; else forced++; }
      else if (e.e === 'fall' && !e.od) { nb++; any++; if (nb > mb) mb = nb; if (any > ma) ma = any; }
    }
    assert.equal(resultOf(p).bestRun, mb, `fxs-${i}: bestRun = own floors in a row, a slam's own bounce never breaking it`);
    assert.equal(resultOf(p).slamBounces || 0, ev.filter(e => e.e === 'bounce' && ev.some(o => o.e === 'od' && o.end === e.t)).length);
  }
  assert.ok(forced >= 3, `${forced} slam landings bounced the script`);
});

test('TERMINAL VELOCITY + the no-bounce run count OWN floors: a slam\'s smashes carry the run without adding to it', () => {
  const run = createRun({ seed: 'tv', mode: 'solo', rules: 'magma' }), ev = [];
  play(run, () => 'gap', ev, r => r.ods >= 1 && r.fl !== 'od');
  const k = ev.findIndex(e => e.e === 'od');
  const nbAt = run.nb;
  assert.ok(nbAt >= O.at && nbAt < O.at + O.floors, `after the slam the run is ${nbAt} own floors (the slam's 5 not in it)`);
  assert.ok(k > 0); assert.equal(TERMINAL_RUN, 15);
});

test('THE DAILY CUTOVER: \'deep\' until MAGMA_DAILY_AT = Mon Dec 21 2026, 4 am New York (09:00 UTC, the week line) — \'magma\' from it; a try\'s set is its DAY\'s, written by the server at START', () => {
  assert.equal(MAGMA_DAILY_AT, Date.UTC(2026, 11, 21, 9, 0));
  assert.equal(MAGMA_DAILY_AT, dayStartAt('d20261221'), 'the 4 am line of Monday Dec 21 (EST: 09:00 UTC)');
  assert.equal(weekdayOf('d20261221'), 0, 'a Monday — the week line: a week\'s RACE never mixes the two');
  // the server's clock either side (NY time): 3:59:59.999 am Monday is still SUNDAY's day → deep · 4:00 am → Monday → magma
  for (const [now, day, rs] of [
    [MAGMA_DAILY_AT - 1, 'd20261220', 'deep'], [MAGMA_DAILY_AT, 'd20261221', 'magma2'], [MAGMA_DAILY_AT + 3_600_000, 'd20261221', 'magma2'],   // (MAGMA B: the daily's set from the cutover = the 3-bounce 'magma2' — 'magma' never)
    [Date.UTC(2026, 11, 21, 4, 59), 'd20261220', 'deep'],    // (Sun 11:59 pm New York)
    [Date.UTC(2026, 11, 17, 18, 0), 'd20261217', 'deep'], [Date.UTC(2026, 11, 28, 18, 0), 'd20261228', 'magma2'],
  ]) {
    assert.equal(streakDay(now), day);
    assert.equal(newTryRules(dayStartAt(day)), rs, `${new Date(now).toISOString()} → ${day} → ${rs}`);
    const r = openTry(null, { uid: 'u1', now, startedAt: now, dayAt: dayStartAt(day) });
    assert.equal(r.record.t[0].rs, rs, 'the server writes the DAY\'s set on the try'); assert.equal(tryRules(r.record.t[0]), rs);
  }
  // a phone that loaded SUNDAY's daily and presses START at 4:01 am Monday plays Sunday's try on Sunday's set (never a mixed day)
  const late = openTry(null, { uid: 'u2', now: MAGMA_DAILY_AT + 60_000, dayAt: dayStartAt('d20261220') });
  assert.equal(late.record.t[0].rs, 'deep');
  assert.equal(openTry(null, { uid: 'u3', now: MAGMA_DAILY_AT }).record.t[0].rs, 'deep', 'no day named: never magma by accident');
});

test('THE MATCH: \'magma\' for every new match; a match whose FIRST GO came before MAGMA_MATCH_AT keeps \'deep\' (a match already running keeps its set); after it a phone naming \'deep\' is ENDLESS\'s classic — its node refused, never the match', () => {
  const before = MAGMA_MATCH_AT - 60_000, after = MAGMA_MATCH_AT + 60_000;
  assert.ok(MAGMA_MATCH_AT > Date.UTC(2026, 11, 17, 12) && MAGMA_MATCH_AT < Date.UTC(2026, 11, 18), 'the switch: the deploy\'s day');
  assert.equal(matchRules({ A: { go: before, rs: 'deep' }, B: { go: before + 9, rs: 'deep' } }), 'deep', 'running at the deploy: keeps deep');
  assert.equal(matchRules({ A: { go: after, rs: 'deep' }, B: { go: after + 9, rs: 'magma' } }), 'magma2', 'a new match: the default (MAGMA B: magma2), whoever went first');
  assert.equal(matchRules({ A: { go: after, rs: 'magma' } }), 'magma', '(MAGMA B: a first GO before ITS switch keeps magma — tests/freefall-magma-b.test.mjs)');
  assert.equal(matchRules({ A: { go: before, rs: 'classic' } }), 'magma2', 'classic never');
  assert.ok(MATCH_RULES_OK('magma2') && MATCH_RULES_OK('magma', after) && !MATCH_RULES_OK('deep') && MATCH_RULES_OK('deep', before) && !MATCH_RULES_OK('deep', after) && !MATCH_RULES_OK('classic', before));
});

test('daily-points.js is NOT touched by MAGMA A (the dailies chat re-tunes FREEFALL\'s points in its own pass)', () => {
  const sha = createHash('sha256').update(readFileSync(new URL('../js/core/daily-points.js', import.meta.url))).digest('hex');
  assert.equal(sha, DAILY_POINTS_SHA, 'js/core/daily-points.js is the file MAGMA A found (its next change is the dailies chat\'s — update this line then)');
});
const DAILY_POINTS_SHA = '57aa932af019a75caee46a06798b9c334b1305682874b185ab18b378f25adf16';   // (Dec 24 — BORDERLINE DAILY A, by the dailies chat's leave: BORDERLINE's ONE row, nothing else there; FREEFALL's rows untouched · before: Dec 21 — the dailies chat, BEN'S ANSWERS: ALL TIME's average takes the days a daily was ON (`span`) — no curve, no point moved · before: BREACH P4a, Dec 20 — the dailies chat's answer (Dec 19: "P4 adds BREACH's row and NOTHING else there"): BREACH's ONE row, identity on 10 … 100; FREEFALL's rows untouched · THE DAILIES — PLACE BONUS + NO CAP, Dec 19 — the dailies chat's change: FREEFALL's r1 rises past 210 (+1 a 3 floors), its marks untouched · THE RESCORE — SIDEWAYS RESTORE, Dec 18 — the dailies chat's change: SIDEWAYS back on THE RESCORE's real-run marks + the points file's owner line; FREEFALL's rows untouched · SIDEWAYS v13, Dec 18 — SIDEWAYS's curve re-set from the v13 bots (its rules changed); FREEFALL's rows untouched · THE RESCORE — FOLLOW-UP, Dec 17 — the dailies chat's change: PASSWORD −8 a guess, FREEFALL 150 = 62 · 180 = 80)

test('THE CAP on magma: the worst honest run (30:00, a move every tick it is allowed) as a phone sends it fits 8,000 chunks × 200 characters, and the judge takes it', async () => {
  const { worstRun, cutsFlush, chunksOf, shapeOf } = await import('./integration/kit/ff-cap.mjs');
  const { judgeMatch, CLOCK } = await import('../js/games/freefall/proof.js');
  const { matchStart } = await import('../js/games/freefall/match.js');
  const g0 = MAGMA_MATCH_AT + 3_600_000, S = matchStart('CAPM', 'mg1', { A: { go: g0, rs: 'magma' } });   // (MAGMA B: a magma match = one whose first GO came before MAGMA2_MATCH_AT)
  assert.equal(S.rs, 'magma');
  const run = worstRun(S.seed, 'match', 'magma'), c = chunksOf(run, cutsFlush(run), S.playAt), sh = shapeOf(c);
  assert.equal(run.st, 'cap'); assert.ok(run.ods > 300, `${run.ods} overdrives`);
  assert.ok(sh.n <= CLOCK.chunks && sh.longest <= CLOCK.chunkMax, JSON.stringify(sh));
  const v = judgeMatch({ seed: S.seed, node: { go: g0, rs: 'magma', c }, playAt: S.playAt, rules: S.rs });
  assert.ok(v.ok && v.floor === run.floor, JSON.stringify(v));
  console.log(`[magma cap] the worst magma run: ${run.lt.length} moves · floor ${run.floor} · ${run.ods} overdrives · ${sh.n} chunks · longest ${sh.longest} characters (THE CAP: ${CLOCK.chunks} × ${CLOCK.chunkMax})`);
});
