// HIGH RISE ENDLESS (Dec 1 — the owner: docs/games/plan.md "HIGH RISE — ENDLESS"; docs/highrise.md "ENDLESS"): a MATCH + the DAILY have NO
// FINISH and NO CLOCK — a run ends only at the player's own out (or, never a human's, THE CEILING). THE ENDLESS ROW = classic's numbers (+ its
// tightening past 200), every mode endless, `ceiling` 1,500 floors. Old runs replay on classic, to the tick (highrise-rules.test.mjs' golden
// digests + highrise-engine.test.mjs' S1 digests — unchanged); this file pins the new row's own.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, stepTo, tap, hold, isOver, resultOf, slideOff } from '../js/games/highrise/engine.js';
import { judgeRun, replay, tapsProblem, maxTaps } from '../js/games/highrise/replay.js';
import { gaussBot, playBot, BOTS, BOT_IDS } from '../js/games/highrise/bot.js';
import { RULE_SETS, RULES_DEFAULT, RULES_LEGACY, ruleSet, runTicksMax, TICK_HZ } from '../js/games/highrise/rules.js';
import { MAX_TAPS } from '../js/games/highrise/tuning.js';
import { judgeNode, judgeSolo, matchRules, packFrom } from '../js/games/highrise/proof.js';
import { seedOf, matchStart, endWords } from '../js/games/highrise/logic.js';
import { createGame, nextStep, finalPatch, rescore } from '../js/games/highrise/director.js';
import { capAt, lastTickOf, liveOf, END_GRACE_MS, IDLE_OUT_MS } from '../js/games/highrise/match.js';
import { HOLDS, ROOM_HOLDS, ENDLESS_DAY, dayRules, legEnd, nextHoldTick, standAfter, floorsAfter, judgeHeld, shareOf, GRACE_MS } from '../js/games/highrise/held.js';
import { highriseMatch } from '../api/_lib/highrise.js';
import { isCopy as isCopyOf } from '../js/games/highrise/copycat.js';
import { hashString } from '../js/core/rng.js';
import { hrInputs, F_MAX } from '../js/games/highrise/daily-share.js';
import { dailyPoints as dailyPointsOn } from '../js/core/daily-points.js';
// (THE RESCORE, Dec 17: these checks pin the OLD curve — still every day's before daily-points.js#RESCORE_DAY; the new one: daily-rescore.test.mjs)
const dailyPoints = (g, s) => dailyPointsOn(g, s, 'd20261215');

const E = RULE_SETS.endless, C = RULE_SETS.classic;
const ms = t => Math.round(t * 1000 / TICK_HZ);
/** the best ANY player can do: the tick of the slab's two sweeps with the smallest offset (the perfect-timing oracle) */
const oracle = r => { let best = r.s0, bo = 1e9; for (let t = r.s0; t < r.s0 + 2 * r.S; t++) { const o = Math.abs(slideOff(r.S, r.e, t - r.s0, r.R.travel)); if (o < bo) { bo = o; best = t; } } return best; };

test('THE ENDLESS ROW: classic\'s numbers to the unit (+ the tightening past 200), NO finish + NO cap in any mode, THE CEILING 1,500 floors; every NEW run names it, a run that names none is classic', () => {
  const strip = R => { const { id, modes, ceiling, ...rest } = R; void id; void modes; void ceiling; return JSON.parse(JSON.stringify(rest)); };
  assert.deepEqual(strip(E), strip(C), 'the same rules of play — the start, the window, grow-back, too thin, the travel, the fuse, the beat, the curve, the tightening');
  assert.deepEqual(JSON.parse(JSON.stringify(E.modes)), { solo: { finish: null, capTicks: null }, match: { finish: null, capTicks: null }, daily: { finish: null, capTicks: null, holds: 3, roomHolds: 3 } });
  assert.equal(E.ceiling, 1500); assert.equal(C.ceiling, null);
  assert.ok(Object.isFrozen(E) && Object.isFrozen(E.modes.daily));
  assert.equal(RULES_DEFAULT, 'comeback', 'FUN PASS A (Dec 17): every NEW run names THE COMEBACK\'s row — endless\'s numbers + the thin line (tests/highrise-fun-a.test.mjs); the endless row stays, every run on it replays'); assert.equal(RULES_LEGACY, 'classic'); assert.equal(ruleSet('endless'), E);
  assert.equal(createRun({ seed: 'n' }).rules, 'classic', 'a run that names no set = classic (an old node / log — as the judge reads it)');
  assert.equal(HOLDS, E.modes.daily.holds); assert.equal(ROOM_HOLDS, E.modes.daily.roomHolds, 'the daily\'s holds: the same on both rows');
  // THE LONGEST A RUN CAN LAST: every floor to THE CEILING at its slowest — ≈ 39.5 min; classic has none (its caps are the clock)
  assert.equal(runTicksMax(E), 142070); assert.equal(runTicksMax(C), null);
  assert.equal(maxTaps('match', E), 1500); assert.equal(maxTaps('daily', E), 1500); assert.equal(maxTaps('solo', E), 1500, 'THE CEILING replaces the 20,000 for this row');
  assert.equal(maxTaps('match', C), 200); assert.equal(maxTaps('solo', C), MAX_TAPS, 'classic: unchanged');
});

test('SOLO IS UNCHANGED: every bot\'s solo run on the endless row = its classic run, event for event (THE CEILING never reached)', () => {
  for (const id of BOT_IDS) for (let k = 0; k < 12; k++) {
    const seed = `solo-${id}-${k}`, a = createRun({ seed, mode: 'solo' }), b = createRun({ seed, mode: 'solo', rules: 'endless' });
    const ta = playBot(a, gaussBot({ sigmaMs: BOTS[id], seed })), tb = playBot(b, gaussBot({ sigmaMs: BOTS[id], seed }));
    assert.deepEqual(tb, ta, `${id} ${k}: the same taps`);
    const ra = resultOf(a), rb = resultOf(b); delete ra.rules; delete rb.rules;
    assert.deepEqual(rb, ra, `${id} ${k}: the same run`);
  }
});

test('A MATCH + THE DAILY GO ON PAST 200: no MADE IT, no TIME\'S UP — the run is the classic SOLO run (the same numbers), the end is the player\'s own out', () => {
  let past = 0;
  for (const mode of ['match', 'daily']) for (let k = 0; k < 40; k++) {
    const seed = `end-${mode}-${k}`, run = createRun({ seed, mode, rules: 'endless' }), taps = playBot(run, gaussBot({ sigmaMs: 6, seed }));
    assert.ok(isOver(run) && ['miss', 'thin', 'slow'].includes(run.cause) && run.st === 'out', `${mode} ${k}: ends at its own out (${run.st} ${run.cause} on ${run.floor})`);
    if (run.floor > 200) past++;
    if (run.end > 6 * 60 * TICK_HZ) assert.ok(!isOver(createRun({ seed, mode, rules: 'endless' })), 'no cap');
    const solo = createRun({ seed, mode: 'solo' }); playBot(solo, gaussBot({ sigmaMs: 6, seed }));
    assert.deepEqual([run.floor, run.at, run.end, run.cause, run.perfects], [solo.floor, solo.at, solo.end, solo.cause, solo.perfects], 'the classic solo run, tick for tick');
    const v = judgeRun({ seed, mode, taps, rules: 'endless' });
    assert.ok(v.ok && v.rules === 'endless' && v.floor === run.floor && !v.made, `${mode} ${k}: the judge agrees`);
  }
  assert.ok(past >= 70, `σ 6 ms bots climb past 200 (${past} of 80)`);
  // the OLD row still finishes: a classic log replays as it always did
  const r = createRun({ seed: 'fin', mode: 'match' }); playBot(r, gaussBot({ sigmaMs: 4, seed: 'fin' }));
  assert.deepEqual([r.st, r.floor], ['made', 200], 'classic: the run ends ON floor 200');
  assert.equal(endWords({ cause: 'cap' }), 'OFF THE CHARTS', 'THE CEILING\'s words (FREEFALL\'s) — no special screen');
});

test('THE CEILING: the run ends ON it where it stands (`cap`) — never a human\'s: the perfect-timing oracle tops out far under it; a log longer than the ceiling is refused before it is played', () => {
  // the engine's own rule, on a row whose ceiling is 5 (the run's row in hand — the engine reads run.R)
  const run = createRun({ seed: 'ceil', mode: 'match', rules: 'endless' });
  run.R = { ...run.R, ceiling: 5 };
  const ev = [];
  while (!isOver(run)) { stepTo(run, run.s0); if (!tap(run, oracle(run), ev)) break; }
  assert.deepEqual([run.st, run.floor, run.cause], ['cap', 5, ''], 'the 5th floor lands — and the run ends there');
  assert.equal(ev[ev.length - 1].e, 'cap'); assert.equal(resultOf(run).cause, 'cap'); assert.equal(resultOf(run).made, false);
  // the oracle (the best any player can do) on 400 seeds: under 900 floors every time — THE CEILING is ≥ 1.6× the best of 20,000 (docs/highrise.md)
  let top = 0;
  for (let k = 0; k < 400; k++) { const r = createRun({ seed: `O${k}`, mode: 'match', rules: 'endless' }); playBot(r, oracle); assert.equal(r.st, 'out'); if (r.floor > top) top = r.floor; }
  assert.ok(top > 500 && top < 900 && top * 1.6 < E.ceiling, `the oracle's best: ${top} floors`);
  // the bounds: more taps than the ceiling = refused by name, in no time
  const long = Array.from({ length: 1501 }, (_, i) => 12 + i * 60);
  assert.equal(tapsProblem(long, 'match', E), 'too many taps'); assert.equal(judgeRun({ seed: 'x', mode: 'match', taps: long, rules: 'endless' }).why, 'too many taps');
  assert.notEqual(tapsProblem(long, 'solo', C), 'too many taps', 'classic solo: the 20,000 as ever');
  // a whole run is played to its end by the judge in a blink (the server's replay: 0.09 ms for the oracle's 789 floors on the Beelink)
  const s = 'O0', r0 = createRun({ seed: s, mode: 'match', rules: 'endless' }), taps = playBot(r0, oracle), t0 = performance.now();
  const v = judgeRun({ seed: s, mode: 'match', taps, rules: 'endless' });
  assert.ok(v.ok && v.floor === r0.floor && performance.now() - t0 < 200);
});

test('THE MATCH: no clock — it ends at the LAST out; a tower still climbing past 6:00 keeps the room; the last resort = the longest a run can last (≈ 39.5 min), never a clock', () => {
  const CODE = 'MOON', M = 'mendless10', GO = 1_800_000_000_000, S = matchStart(CODE, M, { u1: { go: GO } });   // (a tower a σ 3 ms bot climbs for 7 min)
  const P = { u1: true, u2: true };
  const runOf = (sigma, tag) => { const r = createRun({ seed: S.seed, mode: 'match', rules: 'endless' }), taps = playBot(r, gaussBot({ sigmaMs: sigma, seed: tag })); return { r, taps }; };
  const node = ({ r, taps }, go, upTo = Infinity) => {
    const c = {}; let n = 0;
    for (let i = 0; i < taps.length; i++) { const at = S.playAt + ms(taps[i]) + 250; if (at <= upTo) c[n++] = { s: packFrom(taps, i, i + 1), at }; }
    const done = S.playAt + ms(r.end) + 400 <= upTo;
    return { go, rs: 'endless', ...(n ? { c } : {}), ...(done ? { e: { f: r.floor, t: r.at, w: r.cause } } : {}) };
  };

  const A = runOf(3, 'a');
  const B = runOf(40, 'b');
  assert.ok(A.r.floor > 300 && A.r.end > 6.25 * 60 * TICK_HZ, `A climbs past 300 floors and past 6:00 (${A.r.floor} · ${(A.r.end / 3600).toFixed(1)} min)`);
  assert.ok(B.r.end < A.r.end);
  const game = { ...createGame({ matchId: M, settings: {}, participants: P, now: GO - 1000, seed: '' }), phase: 'play', playAt: S.playAt, seed: S.seed, g0: S.g0 };
  const runs = now => ({ u1: node(A, GO, now), u2: node(B, GO + 30, now) });
  assert.equal(matchRules(runs(S.playAt)), 'endless');
  assert.equal(lastTickOf('endless'), 142070); assert.equal(lastTickOf('classic'), 6 * 60 * TICK_HZ);
  assert.equal(capAt(game, 'endless'), S.playAt + Math.ceil(142070 * 1000 / TICK_HZ)); assert.equal(capAt(game, 'classic'), S.playAt + 360000);
  const sixPlus = S.playAt + 6 * 60 * 1000 + END_GRACE_MS + 1000;
  assert.equal(nextStep(game, { now: sixPlus, live: { runs: runs(sixPlus) }, code: CODE, online: P }), null, 'past 6:00 + the grace: A still climbs — the match goes on');
  assert.equal(liveOf({ code: CODE, matchId: M, tree: { t0: GO - 5, ...runs(sixPlus) }, now: sixPlus, online: P }).uids.join(), 'u1', 'the server holds the count while A climbs');
  const outB = S.playAt + ms(B.r.end) + 1000;
  assert.equal(nextStep(game, { now: outB, live: { runs: runs(outB) }, code: CODE, online: P }), null, 'B out (WATCH): the room waits for A — B may leave');
  const last = S.playAt + ms(A.r.end) + 600, fin = nextStep(game, { now: last, live: { runs: runs(last) }, code: CODE, online: P });
  assert.equal(fin.phase, 'final', 'the LAST out settles the podium');
  assert.deepEqual([fin.results.u1.f, fin.results.u1.w], [A.r.floor, A.r.cause]); assert.equal(fin.results.u2.f, B.r.floor);
  const srv = highriseMatch({ code: CODE, matchId: M, uids: ['u1', 'u2'], nodes: runs(last) });
  for (const u of ['u1', 'u2']) assert.deepEqual([srv.game.results[u].f, srv.game.results[u].w], [fin.results[u].f, fin.results[u].w], `${u}: the server = the host`);
  // a match node that names NONE (its rs lost the race with its first chunk) is judged on the match's own set; one naming classic is refused
  const bare = { ...runs(last).u2 }; delete bare.rs;
  const v = judgeNode({ seed: S.seed, mode: 'match', node: { ...bare, go: S.playAt }, rules: 'endless' });
  assert.ok(v.ok && v.rules === 'endless' && v.floor === B.r.floor);
  assert.equal(judgeNode({ seed: S.seed, mode: 'match', node: { ...bare, rs: 'classic', go: S.playAt }, rules: 'endless' }).why, 'rules');
  // a solo node that names none = classic (the judge's old rule — the same numbers as endless solo)
  assert.equal(judgeSolo({ code: CODE, matchId: M, node: { go: GO } }).why === 'rules', false);
  // the rescore window runs to the last resort, never the 6:00
  const gf = { ...game, ...finalPatch(game, runs(last), last, CODE) };
  assert.equal(rescore(gf, runs(last), capAt(game, 'endless') + END_GRACE_MS, CODE), null);
  void IDLE_OUT_MS;
});

test('THE DAILY: THE DAY LINE (every try of a day on ONE rule set — from ENDLESS_DAY the endless row) · the leg\'s window from the longest run · no 5:00 · the judge reads the day\'s row · the card reads the real floors', () => {
  assert.equal(ENDLESS_DAY, 'd20261203');
  assert.equal(dayRules('d20261202'), 'classic'); assert.equal(dayRules('d20261203'), 'endless'); assert.equal(dayRules('d20261220'), 'endless', 'the last endless day (FUN PASS A: from d20261221 a twist row — tests/highrise-fun-a.test.mjs)');
  for (const bad of [null, '', '20261203', 'x', 5]) assert.equal(dayRules(bad), 'classic');
  assert.equal(legEnd(1000, 0), 1000 + ms(5 * 60 * TICK_HZ) + GRACE_MS, 'classic: the 5:00 + the grace (unchanged)');
  assert.equal(legEnd(1000, 0, 'endless'), 1000 + Math.ceil(142070 * 1000 / TICK_HZ) + GRACE_MS, 'endless: the longest a run can last + the grace');
  assert.equal(legEnd(1000, 600, 'endless'), 1000 + Math.ceil((142070 - 600) * 1000 / TICK_HZ) + GRACE_MS);
  // a σ 5 ms run on the endless row: past 200 and past 5:00 of play, held twice on the way — the judge's floors = the phone's
  const seed = 'hday', events = [];
  const run = createRun({ seed, mode: 'daily', rules: 'endless' }), bot = gaussBot({ sigmaMs: 5, seed });
  let held = 0;
  while (!isOver(run)) {
    if (run.st === 'beat' && held < 2 && run.floor >= 150 * (held + 1)) { const T = nextHoldTick(seed, events, 'endless'); assert.ok(hold(run, T)); events.push({ k: 'hold', t: T }); held++; }
    stepTo(run, run.s0); if (run.st !== 'slide') break;
    const t = bot(run); if (!tap(run, t)) break; events.push(t);
  }
  assert.ok(run.floor > 300 && run.end > 5 * 60 * TICK_HZ && run.st === 'out', `${run.floor} floors · ${(run.end / 3600).toFixed(1)} min of play`);
  assert.equal(nextHoldTick(seed, events, 'endless'), null, 'over: no hold brings it back');
  assert.equal(floorsAfter(seed, events, 'endless'), run.floor);
  const v = judgeRun({ seed, mode: 'daily', taps: events, rules: 'endless' });
  assert.ok(v.ok && v.floor === run.floor && v.holds === 2);
  assert.equal(judgeRun({ seed, mode: 'daily', taps: events }).ok, false, 'the same log on classic: refused (past the 5:00 / the finish) — the DAY decides, never the log');
  const S = shareOf(seed, events, 'endless');
  assert.equal(S.f, run.floor); assert.equal(S.w.length, run.floor);
  const I = hrInputs({ ...S, c: 'miss' });
  assert.equal(I.f, run.floor, 'the card reads the real floors (no 200 clamp)'); assert.equal(I.w.length, run.floor); assert.equal(F_MAX, 1500);
  // DAILY POINTS unchanged: 200+ = the top (100)
  const sc = f => f * 1e8 + 99999;
  assert.equal(dailyPoints('highrise', sc(200)), 100); assert.equal(dailyPoints('highrise', sc(437)), 100); assert.equal(dailyPoints('highrise', sc(1500)), 100);
  assert.ok(dailyPoints('highrise', sc(150)) < 100);
  void standAfter; void judgeHeld; void replay; void hashString;
});

/** pinned Dec 2 on this pass's code (`node tests/highrise-endless.test.mjs --print`) */
const ENDLESS_GOLD = 'fe4fzh-15cvnth-13192';
/** THE ENDLESS ROW's OWN DIGEST (the S1 / S2 digests' twin — pinned on this pass's code): four bots × 30 seeds, match + daily, every run's numbers */
export function endlessDigest() {
  let s = '';
  for (const mode of ['match', 'daily']) for (const id of BOT_IDS) for (let i = 0; i < 30; i++) {
    const seed = `endless-${id}-${i}`, run = createRun({ seed, mode, rules: 'endless' }), taps = playBot(run, gaussBot({ sigmaMs: BOTS[id], seed }));
    s += `${run.floor},${run.at},${run.end},${run.st},${run.cause},${run.perfects},${run.maxStreak},${run.x0},${run.x1},${run.z0},${run.z1},${taps.length ? taps[taps.length - 1] : 0};`;
  }
  return `${hashString(s).toString(36)}-${hashString(`b:${s}`).toString(36)}-${s.length}`;
}
if (process.argv.includes('--print')) console.log(endlessDigest());
test('THE ENDLESS ROW\'s DIGEST: the same tap logs → the same runs on every engine, to the tick (pinned Dec 2)', () => {
  assert.equal(endlessDigest(), ENDLESS_GOLD);
});

test('ANTI-CHEAT PAST 200 (Group 4 — scripts/highrise-hold-sim.mjs 4000 --endless): no honest near-perfect run held on the endless row, every script still is; THE COPYCAT flags no honest room, every copy — the lines unchanged', async () => {
  const { playLog, judged, honestBot, SCRIPTS, copySweep, copyOf } = await import('../scripts/highrise-hold-sim.mjs');
  const { HOLD } = await import('../js/games/highrise/hold.js');
  assert.deepEqual(JSON.parse(JSON.stringify(HOLD)), { exact: { from: 40, share: 0.85 }, even: { from: 40, share: 0.9 }, streak: 340, window: { streak: 190, floors: 200, loose: 0.085 }, spread: { from: 80, zero: 0.42 } }, 'THE HOLD\'s lines: unchanged by ENDLESS');
  for (const mode of ['match', 'daily']) {
    for (const id of ['sim9', 'nearPerfect', 'good']) for (let i = 0; i < 60; i++) {
      const seed = `ac-${mode}-${id}-${i}`, P = playLog(seed, mode, honestBot(id, seed), { rules: 'endless', holdAt: mode === 'daily' && i % 2 ? 17 : 0 });
      assert.equal(judged(seed, mode, P, 'endless').h, null, `${id} ${mode} ${i} (${P.floor} floors): never held`);
    }
    for (const k of ['perfect', 'coin', 'window', 'late', 'slip']) for (let i = 0; i < 20; i++) {
      const seed = `sc-${mode}-${k}-${i}`, P = playLog(seed, mode, SCRIPTS[k](seed), { rules: 'endless' });
      assert.ok(P.floor > 150 && judged(seed, mode, P, 'endless').h, `the ${k} script on ${mode}: HELD (${P.floor} floors)`);
    }
  }
  const o = copySweep(6, undefined, 'endless-room', 'endless');
  assert.equal(o.flagged, 0, 'honest rooms on the endless row: no copy called');
  for (const j of [0, 1]) { const c = copyOf('endless-cp', 10, j, 'L', 'endless'); assert.ok(c.C.length >= 60 && isCopyOf(c.s), `a ±${j} copy of a σ 10 leader: called (${c.C.length} floors)`); }
});
