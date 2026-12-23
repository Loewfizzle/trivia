// OC10 — THE SERVER GRADES OVERCLOCK SOLO (the owner, Dec 18 — docs/overclock.md "OC10"; the pass: docs/games/passes/oc10.md). PURE — no
// database: the ONE grader (grade.js#gradeProof) against the screens' own accounting on honest play (thousands of seeded challenges a type),
// then WHOLE RUNS through the server's own judge (api/_lib/overclock.js — the same modules the phone runs, this deployment's own pools):
// a perfect run, a mixed one, all wrong, a SIGNAL LOCK tap under the floor, a clock faster than the server's stamps allow, a forged total /
// ok / picks, a missing challenge, a seed of the phone's own, an old pre-switch solo record, and a room match left as it was.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rngFrom } from '../js/core/rng.js';
import { generate, SKILL_TYPES, partsFor, REFLEX_TIMEOUT_MS, reflexCredit, rewirePower, rewireOk, normWord, compassFace, clashAnswer, closestCredit, timelineCorrect, sortOk, COMPASS_SCRIPT_MS } from '../js/games/overclock/challenges.js';
import { gradeProof, gradeAnswers, HOST_GRADED, SOLO_GRADED, RX_FLOOR_MS, rxMs, rxCredit, foldCredits, hlDir, OC_SCRIPT, scriptMs, soloFloorMs, humanFloorMs, packPicks } from '../js/games/overclock/grade.js';
import { judgeOcSolo, ocSeedOf, soloOrder, makeLeaf, makeHead, plOf, rxClamp, LEAF_GRACE_MS, PS_SLACK_MS, RX_WALL_SLACK_MS, LEAF_EVERY_MS, LEAF_A_MAX, LEAF_D_MAX } from '../js/games/overclock/proof.js';
import { computeResults, levelOf, MODES, CHALLENGE_MS, buildOrder } from '../js/games/overclock/logic.js';
import { dealMatch } from '../js/games/overclock/deal.js';
import { ocBank, ocWords } from '../api/_lib/oc-banks.js';
import { overclockSolo } from '../api/_lib/overclock.js';
import { extractMatch } from '../js/core/match-report.js';
import { VERIFIED_SOLO } from '../js/core/proof.js';
import { countedPlaysFromRecords, SV_MARKED } from '../js/core/board-fill.js';
import { BANK_TYPES } from '../js/games/overclock/banks.js';
import { playHonest, playSoloRun } from './fixtures/oc-solo.mjs';

const W = ocWords();
const deps = type => ({ ...(BANK_TYPES.includes(type) ? { [type]: ocBank(type) } : {}), ...(type === 'unscramble' ? { answersFor: W.answersFor } : {}) });
const specOf = (type, seed, ci = 0, total = 6, deal = null) => generate(type, { seed, ci, level: levelOf(ci, total), occ: 0, deal }, deps(type));

test('OC10: ALL 18 skill challenges are graded in solo — DUMB LUCK never (it never deals there)', () => {
  assert.deepEqual([...SOLO_GRADED].sort(), [...SKILL_TYPES].sort());
  assert.equal(SOLO_GRADED.length, 18);
  assert.ok(!SOLO_GRADED.includes('dumbluck'));
  for (const t of ['reflex', 'memory', 'unscramble', 'missinglink', 'higherlower', 'compass', 'rewire']) assert.ok(SOLO_GRADED.includes(t) && !HOST_GRADED.includes(t), `${t}: graded in solo (the room path still trusts it)`);
});

test('OC10: THE ONE GRADER == the phone\'s own grade on honest play — 1,500 seeded challenges of EVERY type (the screens\' own accounting)', () => {
  const N = 1500;
  for (const type of SOLO_GRADED) {
    let n = 0, nonzero = 0;
    for (let i = 0; i < N; i++) {
      const seed = `oc10-${type}-${i}`, rand = rngFrom(`${seed}:play`);
      const total = [6, 12][i % 2], ci = i % total;
      const spec = generate(type, { seed, ci, level: levelOf(ci, total), occ: 0, deal: null }, deps(type));
      assert.ok(spec, `${type}: built (${seed})`);
      const { ok, pv } = playHonest(type, spec, rand, { p: [0.95, 0.6, 0.2][i % 3] });
      const g = gradeProof(type, spec, JSON.parse(JSON.stringify(pv === undefined ? null : pv)), { isValid: W.isValid });
      assert.equal(g, ok, `${type} #${i}: the server's grade ${g} = the phone's ${ok} (${JSON.stringify(pv)})`);
      n++; if (ok > 0) nonzero++;
    }
    assert.equal(n, N);
    assert.ok(nonzero > N * 0.3, `${type}: the sims score (${nonzero} of ${N} > 0)`);
  }
});

test('OC10: the 11 host-graded types grade the SAME through gradeProof as through the room\'s gradeAnswers (one grader, two doors)', () => {
  for (const type of HOST_GRADED) for (let i = 0; i < 300; i++) {
    const seed = `two-${type}-${i}`, spec = specOf(type, seed);
    const { pv } = playHonest(type, spec, rngFrom(seed));
    const env = type === 'timeline' ? { o: pv } : type === 'closest' ? { g: pv } : { a: packPicks(pv) || '[]' };
    assert.equal(gradeProof(type, spec, pv), gradeAnswers(type, spec, env), `${type} #${i}`);
  }
});

test('OC10: THE REACTION FLOOR — 120 ms (named); a tap under it, past its window, or no tap = a miss; the credit read from whole ms', () => {
  assert.equal(RX_FLOOR_MS, 120);
  assert.equal(rxCredit(119), 0, 'under the floor: refused (a miss)');
  assert.equal(rxCredit(119.6), reflexCredit(120), '119.6 ms is kept as 120 — at the floor: a hit');
  assert.equal(rxCredit(120), reflexCredit(120));
  assert.equal(rxCredit(null), 0); assert.equal(rxCredit(-5), 0);
  assert.equal(rxCredit(REFLEX_TIMEOUT_MS + 400), 0, 'long past its window (the timeout already called it TOO SLOW)');
  assert.equal(rxCredit(90, false), reflexCredit(90), 'a ROOM match keeps its rule (no floor there — room matches unchanged)');
  // (the screen's own rounding: the credit of the KEPT number — 233.04 ms kept as 233)
  assert.equal(rxCredit(233.04), reflexCredit(233));
  const src = readFileSync('js/games/overclock/ui/reflex.js', 'utf8');
  assert.match(src, /const ms = rxMs\(raw\)/, 'reflex.js keeps the whole-ms time first');
  assert.match(src, /solo\(\) && ms < RX_FLOOR_MS/, 'reflex.js: in SOLO a tap under the floor is TOO EARLY');
});

test('OC10: THE SCRIPT FLOORS — the screens\' own numbers (pinned equal), each under any honest finish', () => {
  const mem = readFileSync('js/games/overclock/ui/memory.js', 'utf8'), rx = readFileSync('js/games/overclock/ui/reflex.js', 'utf8');
  const so = readFileSync('js/games/overclock/ui/sortit.js', 'utf8'), cp = readFileSync('js/games/overclock/ui/compass.js', 'utf8');
  assert.match(mem, new RegExp(`MEM_START_MS = ${OC_SCRIPT.memStart};`)); assert.match(mem, new RegExp(`MEM_TURN_MS = ${OC_SCRIPT.memTurn};`));
  assert.match(rx, new RegExp(`RX_FIRST_MS = ${OC_SCRIPT.rxFirst}, RX_NEXT_MS = ${OC_SCRIPT.rxNext};`));
  assert.match(so, new RegExp(`dealT = setTimeout\\(deal, ${OC_SCRIPT.sortFirst}\\);`)); assert.match(so, new RegExp(`dealT = setTimeout\\(deal, ${OC_SCRIPT.sortDeal}\\);`));
  assert.match(cp, new RegExp(`later\\(round, ${OC_SCRIPT.compassLead}\\);`));
  const spec = specOf('memory', 'm1', 5);
  assert.equal(scriptMs('memory', spec), 700 + spec.seq.length * spec.stepMs + 150, 'MEMORY: its playback before the first tap');
  assert.equal(scriptMs('compass', specOf('compass', 'c1')), 350 + COMPASS_SCRIPT_MS, 'COMPASS: every round\'s turns before its question');
  const ct = specOf('count', 'q1'); assert.equal(scriptMs('count', ct), ct.items.reduce((t, it) => t + it.flashMs, 0), 'QUICK COUNT: every flash');
  assert.equal(soloFloorMs('trivia', specOf('trivia', 't1'), 3), humanFloorMs('trivia', 3), 'no script: THE HUMAN FLOOR');
});

const CODE = 'MOON', UID = 'uOc10Player00000000000000001';
const playRun = (o = {}) => playSoloRun({ code: CODE, uid: UID, ...o });
const judge = (run, extra = {}) => judgeOcSolo({ code: CODE, matchId: run.game.matchId, uid: UID, node: run.node, ps: run.game.ps, bank: ocBank, answersFor: W.answersFor, isValid: W.isValid, ...extra });
const sum = R => Object.values(R).reduce((s, r) => s + r.pts, 0);

test('OC10: whole honest runs (QUICK + STANDARD, 60 each) — the server\'s results == the phone\'s own, challenge by challenge, and the total', () => {
  for (const mode of ['quick', 'standard']) for (let i = 0; i < 60; i++) {
    const run = playRun({ mode, matchId: `s${mode[0]}${i}x`, go: 1_766_300_000_000 + i * 7919, p: [0.9, 0.6, 0.3][i % 3], speed: (i % 5) / 5, seedTag: String(i) });
    const J = judge(run);
    assert.ok(J.ok, `${mode} #${i}: judged (${J.why})`);
    assert.deepEqual(J.order, run.order); assert.equal(J.total, MODES[mode]);
    for (let ci = 0; ci < J.total; ci++) assert.deepEqual(J.results[ci][UID], run.phone[ci], `${mode} #${i} challenge ${ci + 1} (${run.order[ci]})`);
    assert.equal(J.score, sum(run.phone));
  }
});

test('OC10: a PERFECT run, a MIXED run, ALL WRONG — the server\'s total; a solo run is never DUMB LUCK; the order = the GO\'s seed + the head', () => {
  const perfect = playRun({ p: 1, matchId: 'sperfect', speed: 0.05 }), J1 = judge(perfect);
  assert.ok(J1.ok && J1.score > 600, `perfect: ${J1.score}`);
  for (const [ci, R] of Object.entries(J1.results)) assert.equal(R[UID].ok, R[UID].parts === 0 ? 0 : R[UID].ok, `perfect challenge ${ci}`);
  const mixed = playRun({ p: 0.5, matchId: 'smixed1' }), J2 = judge(mixed);
  assert.ok(J2.ok && J2.score > 0 && J2.score < J1.score + 1000);
  const wrong = playRun({ p: 0, matchId: 'swrong1' }), J3 = judge(wrong);
  assert.ok(J3.ok); assert.equal(J3.score, sum(wrong.phone));
  for (const run of [perfect, mixed, wrong]) assert.ok(!run.order.includes('dumbluck'));
  // (the night memory: the head's played types steer the order exactly as the room's draw does — deal.js#orderFor's rule)
  const used = Object.fromEntries(['trivia', 'math', 'memory', 'rewire', 'compass', 'stroop'].map(t => [`t-${t}`, true]));
  const fresh = playRun({ matchId: 'sfresh1', used });
  for (const t of ['trivia', 'math', 'memory', 'rewire', 'compass', 'stroop']) assert.ok(!fresh.order.includes(t), `a type the room played tonight stays out (${t})`);
  assert.deepEqual(fresh.order, buildOrder(fresh.seed, 6, ['trivia', 'math', 'memory', 'rewire', 'compass', 'stroop'], { luck: false }));
  assert.ok(judge(fresh).ok);
});

test('OC10: a FORGED TOTAL / a forged ok are never read — the server\'s grade only (the phone\'s `o` can only LOWER it)', () => {
  const run = playRun({ p: 0.4, matchId: 'sforge1' }), honest = judge(run).score;
  // the room's game.results say 9,999 a challenge (the host — the player — wrote them): the server never reads them
  const forged = { ...run.game, results: Object.fromEntries(Object.keys(run.game.results).map(ci => [ci, { [UID]: { pts: 9999, ok: 99, parts: 1 } }])) };
  const S = overclockSolo({ code: CODE, matchId: run.game.matchId, uid: UID, node: run.node, game: forged });
  assert.equal(S.v.ok, true); assert.equal(S.v.score, honest, 'the forged total ignored');
  const ex = extractMatch(S.game, {});
  assert.equal(ex.rows[UID].sv, 1, 'a verified solo run carries `sv`');
  // a forged OWN ok in every leaf (24 — every part right) — min(the server's grade, it) = the server's grade
  const up = JSON.parse(JSON.stringify(run.node)); for (const L of Object.values(up.c)) L.o = 24;
  assert.equal(judge({ ...run, node: up }).score, honest, 'a forged ok can not raise anything');
  // a LOWER own ok (the phone's screen said less) — it stands (min)
  const low = JSON.parse(JSON.stringify(run.node)); for (const L of Object.values(low.c)) L.o = 0;
  assert.ok(judge({ ...run, node: low }).score <= honest);
  // forged PICKS for another challenge (the right answers of a challenge of the phone's own seed): graded against the GO's — no gain
  const other = playRun({ p: 1, matchId: 'sforge1', go: run.node.go + 1, speed: 0.05 });
  const mixedUp = JSON.parse(JSON.stringify(run.node)); for (const [ci, L] of Object.entries(mixedUp.c)) L.a = other.node.c[ci].a;
  const J = judge({ ...run, node: mixedUp });
  assert.ok(J.ok && J.score < judge(other).score, `another seed's perfect picks graded against THIS seed: ${J.score} < ${judge(other).score}`);
});

test('OC10: THE SERVER\'S CLOCK — a start claimed past the server\'s own stamp is clamped; a SIGNAL LOCK tap under the floor refused; reaction times faster than the wall clock clamped', () => {
  const run = playRun({ p: 1, matchId: 'sclock1', speed: 0.5 });
  const J0 = judge(run);
  // (a) every leaf names a start 10 s LATER than the challenge really began (a faster finish): clamped to the server's ps + PS_SLACK_MS
  const late = JSON.parse(JSON.stringify(run.node)); for (const L of Object.values(late.c)) L.s += 10_000;
  const J1 = judge({ ...run, node: late });
  for (let ci = 0; ci < J1.total; ci++) {
    const L = run.node.c[ci], startUsed = Math.min(L.s + 10_000, run.game.ps[ci] + PS_SLACK_MS, L.at);
    const want = computeResults({ id: 'overclock', order: run.order, total: J1.total, ci, participants: { [UID]: true }, playStartAt: startUsed }, { [UID]: { ok: J0.results[ci][UID].ok, done: !!L.k, ...(L.k ? { doneAt: L.at } : {}) } }, null, { floorMs: soloFloorMs(run.order[ci], generate(run.order[ci], { seed: run.seed, ci, level: levelOf(ci, J1.total), occ: 0, deal: L.d ? JSON.parse(L.d) : null }, deps(run.order[ci])), partsFor(run.order[ci], levelOf(ci, J1.total))) })[UID];
    assert.deepEqual(J1.results[ci][UID], want, `challenge ${ci + 1}: the start clamped to the server's stamp + ${PS_SLACK_MS} ms`);
  }
  assert.ok(J1.score <= J0.score + 6 * 2 * 6, 'at most the slack\'s few points');
  // (a') no stamp of the server's (the room moved on): the start is still never before the GO, never after the end
  const noPs = judgeOcSolo({ code: CODE, matchId: run.game.matchId, uid: UID, node: late, ps: null, bank: ocBank, answersFor: W.answersFor, isValid: W.isValid });
  assert.ok(noPs.ok);
  // (b) THE SOLO FLOOR: a finish under it = no speed bonus + `fl` (a phone that skipped MEMORY's playback / COMPASS's turns)
  const fast = JSON.parse(JSON.stringify(run.node)); for (const L of Object.values(fast.c)) if (L.k) L.at = L.s + 50;
  const J2 = judge({ ...run, node: fast });
  for (let ci = 0; ci < J2.total; ci++) if (run.node.c[ci].k && J2.results[ci][UID].ok >= J2.results[ci][UID].parts) assert.equal(J2.results[ci][UID].fl, 1, `challenge ${ci + 1} (${run.order[ci]}) finished in 50 ms: under the floor`);
  // (c) SIGNAL LOCK: a reflex run built by hand
  const rx = specOf('reflex', 'rx1');
  assert.equal(gradeProof('reflex', rx, [90, 95, 100, 110, 119]), 0, 'five taps under the floor: every one refused');
  const honestW = OC_SCRIPT.rxFirst + 4 * OC_SCRIPT.rxNext + rx.delays.reduce((s, d) => s + d, 0) + 5 * 1100;   // (five 1.1 s reactions + their script)
  assert.deepEqual(rxClamp(rx, [1100, 1100, 1100, 1100, 1100], honestW + 300), [1100, 1100, 1100, 1100, 1100], 'honest: the wall clock explains them — untouched');
  const clamped = rxClamp(rx, [150, 150, 150, 150, 150], honestW + 300);
  // the phone claimed 150 ms each but the wall clock shows ~1.1 s each: what the claims leave unexplained past RX_WALL_SLACK_MS is spread back
  const unexplained = honestW + 300 - (OC_SCRIPT.rxFirst + 4 * OC_SCRIPT.rxNext + rx.delays.reduce((s, d) => s + d, 0) + 5 * 150) - RX_WALL_SLACK_MS;
  assert.deepEqual(clamped, Array(5).fill(150 + Math.ceil(unexplained / 5)), `clamped to ${clamped[0]} ms each`);
  assert.ok(gradeProof('reflex', rx, clamped) < gradeProof('reflex', rx, [150, 150, 150, 150, 150]), 'the credit falls back toward the wall clock');
});

test('OC10: A MISSING CHALLENGE = no count (waited for while it may still be in the air); a seed of the phone\'s own refused; a leaf past the run, a bad head', () => {
  const run = playRun({ matchId: 'smiss01' });
  const gap = JSON.parse(JSON.stringify(run.node)); delete gap.c[3];
  const fresh = judge({ ...run, node: gap }, { now: 2_000_000_000_000, nightAt: 2_000_000_000_000 - 5000 });
  assert.equal(fresh.ok, false); assert.equal(fresh.wait, true, 'inside LEAF_GRACE_MS of the record: still settling (425 — the queue asks again)');
  const old = judge({ ...run, node: gap }, { now: 2_000_000_000_000, nightAt: 2_000_000_000_000 - LEAF_GRACE_MS - 1 });
  assert.equal(old.ok, false); assert.ok(!old.wait); assert.match(old.why, /challenge 4 has no leaf/);
  const S = overclockSolo({ code: CODE, matchId: run.game.matchId, uid: UID, node: gap, game: run.game, now: 1, nightAt: 1 - LEAF_GRACE_MS - 5 });
  assert.equal(S.v.ok, false); assert.equal(S.game.sv, undefined, 'a refused run is no verified run');
  const ex = extractMatch(S.game, {});
  assert.equal(ex.rows[UID].empty, 1, 'and pays nothing (an empty solo row: core/progress.js#matchStep skips it)');
  assert.ok(!ex.rows[UID].sv);
  // no GO / no head
  assert.equal(judge({ ...run, node: { ...run.node, go: 0 } }).why, 'no go');
  assert.equal(judge({ ...run, node: { ...run.node, h: { m: 'giant', pl: '' } } }).why, 'no head');
  assert.match(judge({ ...run, node: { ...run.node, c: { ...run.node.c, 9: run.node.c[0] } } }).why, /a leaf past the run/);
  // A SEED OF THE PHONE'S OWN (it played another seed than its GO's — a re-roll): the room's game names it → refused outright
  const rerolled = { ...run.game, seed: 'oMYOWNSEED' };
  const R = overclockSolo({ code: CODE, matchId: run.game.matchId, uid: UID, node: run.node, game: rerolled });
  assert.equal(R.v.ok, false); assert.match(R.v.why, /seed/);
  const reorder = { ...run.game, order: [...run.game.order].reverse() };
  assert.match(overclockSolo({ code: CODE, matchId: run.game.matchId, uid: UID, node: run.node, game: reorder }).v.why, /order/);
  // … and with the room moved on (no game) the seed is the GO's whatever the phone played: its picks graded against the GO's challenges
  assert.equal(overclockSolo({ code: CODE, matchId: run.game.matchId, uid: UID, node: run.node, game: null }).v.ok, true);
  // a leaf's sizes are the rules' (the judge refuses what the rules would)
  const big = JSON.parse(JSON.stringify(run.node)); big.c[0].a = JSON.stringify('x'.repeat(LEAF_A_MAX));
  assert.match(judge({ ...run, node: big }).why, /its picks/);
  assert.equal(LEAF_D_MAX, 600); assert.equal(LEAF_EVERY_MS, 5000);
});

test('OC10: a verified QUICK solo run lands on BEST QUICK RUN (overclock-quick) — ocRunPlausible stays THE SECOND CHECK; STANDARD counts with no board', () => {
  const q = playRun({ p: 0.9, matchId: 'squick1' });
  const S = overclockSolo({ code: CODE, matchId: q.game.matchId, uid: UID, node: q.node, game: q.game });
  const ex = extractMatch(S.game, {});
  assert.equal(ex.rows[UID].sv, 1);
  assert.ok(ex.rows[UID].rec['overclock-quick'] > 0, `BEST QUICK RUN: ${ex.rows[UID].rec['overclock-quick']}`);
  const st = playRun({ mode: 'standard', p: 0.9, matchId: 'sstand1' });
  const ex2 = extractMatch(overclockSolo({ code: CODE, matchId: st.game.matchId, uid: UID, node: st.node, game: st.game }).game, {});
  assert.equal(ex2.rows[UID].sv, 1, 'STANDARD: a counted play');
  assert.deepEqual(ex2.rows[UID].rec, {}, 'STANDARD: no board (CITY PART 1 — ONE BOARD)');
  // THE SECOND CHECK: a result past THE SCORING TABLE (a judge that somehow paid more) is refused by the board's own bound
  const bad = { ...S.game, results: { ...S.game.results, 0: { [UID]: { pts: 999, ok: 1, parts: 1 } } } };
  const ex3 = extractMatch(bad, {});
  assert.ok(!ex3.rows[UID].rec['overclock-quick'] && ex3.rejected.some(r => r.board === 'overclock-quick'), 'ocRunPlausible refuses it');
});

test('OC10: OLD SOLO RUNS are never retro-counted — the BACK-FILL counts an OVERCLOCK solo record only with the server\'s `sv`', () => {
  assert.ok(VERIFIED_SOLO.includes('overclock'));
  assert.deepEqual([...SV_MARKED], ['overclock']);
  const results = {
    old: { at: 1, g: 'overclock', n: 1, o: { pA: { xp: { gain: 6 } } } },                 // (a solo run from before OC10 — the phone's own grade)
    neu: { at: 2, g: 'overclock', n: 1, sv: 1, o: { pA: { xp: { gain: 6 } } } },          // (a verified one)
    room: { at: 3, g: 'overclock', n: 2, o: { pA: { xp: { gain: 30 } }, pB: { xp: { gain: 20 } } } },
    jw: { at: 4, g: 'jaywalk', n: 1, o: { pB: { xp: { gain: 6 } } } },                      // (JAYWALK: always verified — no marker needed)
  };
  assert.deepEqual(countedPlaysFromRecords({ results }), { pA: 2, pB: 2 });
  // an old-style solo game (no `sv`) extracted today: no verified mark — never a counted play
  const run = playRun({ matchId: 'soldrun' });
  const ex = extractMatch(run.game, {});
  assert.ok(!ex.rows[UID].sv, 'the room\'s own game (the phone\'s grade) is never `sv`');
});

test('OC10: a ROOM match is left as it was — no `match` judge, the host re-grade + its seal path unchanged', () => {
  const rep = readFileSync('api/report.js', 'utf8');
  assert.match(rep, /overclock: Object\.freeze\(\{ node: PROOF_NODES\.overclock, solo: overclockSolo, match: null,/);
  assert.match(rep, /const jwMatch = !!PG && !!PG\.match && !jwSolo;/, 'a game with no match judge never takes the proof-match path');
  assert.match(rep, /if \(game\.id === 'overclock' && !trustOff && !jwSolo\) \{/, 'the room re-grade runs for every OVERCLOCK match that is not a solo run');
  assert.match(rep, /ocRegrade\(game, \{ oc: ocTree \|\| \{\}, seal: sealTree \|\| \{\}, bank: ocBank \}\)/, 'the re-grade itself untouched');
  // the room's grade for the 11 + the phone's ok for the 7 — unchanged (HOST_GRADED as before)
  assert.deepEqual([...HOST_GRADED], ['trivia', 'truefalse', 'math', 'pattern', 'spellcheck', 'stroop', 'oddone', 'count', 'sortit', 'timeline', 'closest']);
});

test('OC10: the leaf + the head as the phone writes them — inside the rules\' bounds for every type\'s longest proof value', () => {
  assert.deepEqual(makeHead('standard', ['trivia', 'math', 'trivia', 'dumbluck', 'nope']), { m: 'standard', pl: 'math trivia' });
  assert.equal(makeHead('giant', []).m, 'quick');
  assert.equal(plOf(SKILL_TYPES).length <= 200, true, 'every type played: the head still fits');
  for (const type of SOLO_GRADED) for (let i = 0; i < 200; i++) {
    const spec = specOf(type, `size-${type}-${i}`);
    const { pv, ok } = playHonest(type, spec, rngFrom(`sz${i}`), { p: 0.5 });
    const L = makeLeaf({ pv, deal: null, start: 1e12, ok, done: true });
    assert.ok(L && L.a.length <= LEAF_A_MAX, `${type}: ${L && L.a.length} ≤ ${LEAF_A_MAX}`);
    assert.ok(L.o >= 0 && L.o <= 24 && L.k === true);
  }
  assert.equal(makeLeaf({ pv: 'x'.repeat(500), start: 1, ok: 0 }), null, 'a proof value too long is no leaf');
});

test('OC10: the rules file — OVERCLOCK\'s solo tree `ocs` (own node, write-once, server-stamped, bounded, the tree cap)', () => {
  const R = JSON.parse(readFileSync('database.rules.json', 'utf8')).rules.rooms.$code;
  const T = R.ocs.$match, U = T.$uid;
  assert.match(R.pt['.validate'], /newData\.child\('g'\)\.val\(\) === 'ocs'/, 'THE TREE CAP counts it');
  assert.match(T.t0['.write'], /meta\/go\/m'\)\.val\(\) === \$match/); assert.match(T.t0['.write'], /pt\/g'\)\.val\(\) === 'ocs'/);
  assert.equal(T.t0['.validate'], 'newData.isNumber() && newData.val() === now');
  assert.match(U.go['.write'], /auth\.uid === \$uid/); assert.match(U.go['.write'], /!data\.exists\(\)/, 'ONE GO a match id — no re-roll');
  assert.match(U.go['.write'], /\+ 5000/, 'within 5 s of the stamp'); assert.match(U.go['.write'], /newData\.parent\(\)\.child\('h'\)\.exists\(\)/, 'with its head');
  assert.match(U.h['.write'], /!root\.child\('rooms\/' \+ \$code \+ '\/ocs\/' \+ \$match \+ '\/' \+ \$uid \+ '\/go'\)\.exists\(\)/, 'the head never after the GO');
  const C = U.c.$ci;
  assert.match(C['.write'], /!data\.exists\(\)/, 'a leaf is write-once'); assert.match(C['.write'], /10800000/);
  assert.match(C['.write'], /\$ci === '23' && now >= root\.child\('rooms\/' \+ \$code \+ '\/ocs\/' \+ \$match \+ '\/' \+ \$uid \+ '\/go'\)\.val\(\) \+ 115000/, 'THE CHUNK CLOCK');
  assert.equal(C.at['.validate'], 'newData.isNumber() && newData.val() === now');
  assert.match(C.a['.validate'], /<= 400/); assert.match(C.d['.validate'], /<= 600/);
  assert.equal(U.$other['.validate'], false); assert.equal(C.$other['.validate'], false);
});

test('OC10 GROUP 2 — THE PHONE SIDE: a SOLO run asks the GO inside the walk (no new wait), its leaves ride the done write / the clock\'s close / a resend; a ROOM match + THE DAILY plug-in untouched', async () => {
  const idx = readFileSync('js/games/overclock/index.js', 'utf8'), view = readFileSync('js/games/overclock/view.js', 'utf8');
  const go = readFileSync('js/games/overclock/solo-go.js', 'utf8'), daily = readFileSync('js/games/overclock/daily.js', 'utf8');
  // the start: ONLY a room of one asks the GO — inside the walk (≤ GO_BUDGET_MS of it), its seed + order made of the GO, `pv` marks it
  assert.match(idx, /if \(n === 1 && code && state\.uid && participants\[state\.uid\]\) \{/, 'a ROOM match never asks a GO');
  assert.match(idx, /budgetMs: Math\.min\(GO_BUDGET_MS, walkLeft\(now\) - 1000\)/, 'inside the walk inside');
  assert.match(idx, /if \(go > 0\) \{ seed = ocSeedOf\(code, matchId, go\); order = soloOrder\(seed, s\.mode, head\.pl\); pv = 1; \}/);
  assert.match(idx, /if \(!order\) order = orderFor\(\{ matchId, mode: s\.mode, used: night, n \}\);/, 'no GO (or a room): the order as ever');
  assert.match(idx, /if \(pv\) game\.pv = 1;/);
  assert.match(idx, /\.\.\.\(g\.pv === 1 \? \{ proof: `ocs\/\$\{g\.matchId\}` \} : \{\}\)/, 'the proof tree mirrored for a proven solo run only');
  assert.match(go, /Promise\.race\(\[work, new Promise\(r => setTimeout\(\(\) => r\(0\), Math\.max\(500, budgetMs\)\)\)\]\)/, 'the GO never waits past its budget');
  assert.match(go, /\.catch\(\(\) => 0\)/, '… never throws: a refused GO (the old rules) = an unproven run');
  // the leaves: the done write carries it (one atomic write), the clock's close sends it alone, a lost one is sent again — never in a room
  assert.match(view, /if \(done && soloProof\(game\)\) \{ const L = leafFor\(game, true\);/);
  assert.match(view, /const soloProof = game => !!game && game\.pv === 1 && participant\(game\) && Object\.keys\(game\.participants \|\| \{\}\)\.length === 1;/);
  assert.match(view, /if \(game\.phase !== 'play' && chal && !chal\.done && !chal\.leafSent && chal\.key === ckey\(game\) && soloProof\(game\)\) \{/);
  assert.match(view, /if \(t\.n >= 6 \|\| now - t\.at < 4000\) continue;/, 'a lost leaf: quietly, a few tries');
  assert.ok(!/await|spinner|SYNCING PROOF/i.test(view.slice(view.indexOf('function settleLeaves'), view.indexOf('const PVK'))), 'never a wait on screen');
  // MEMORY's taps + REWIRE's turns kept as the proof value (THE SCOPED API guards it like every write)
  assert.match(readFileSync('js/games/overclock/ui/memory.js', 'utf8'), /if \(api\.proof\) api\.proof\(pos, i\);/);
  assert.equal((readFileSync('js/games/overclock/ui/rewire.js', 'utf8').match(/if \(api\.proof\) api\.proof\(idx, turns\.join\(''\)\);/g) || []).length, 2);
  const { GUARDED } = await import('../js/games/overclock/ui/scoped.js');
  assert.ok(GUARDED.includes('proof'));
  // THE DAILY plug-in (OFF) never reaches the solo proof
  assert.doesNotMatch(daily, /solo-go|proof\.js|soloGo|\bpv\b/, 'the daily plug-in untouched');
  // the solo end screen: THE SERVER's score once its answer is in; nothing else read from the phone for the board
  assert.match(readFileSync('js/games/overclock/victory.js', 'utf8'), /if \(typeof o\.sc === 'number'\) \{\s+big\.set\(o\.sc\);/);
});

test('OC10 GROUP 5 — THE FRESH-EYES REVIEW\'s fixes: `sv` never from a room blob (H1); an item this server\'s pool lacks = refused, never misgraded (M4); a stranger\'s GO ignored (L6); a resent leaf is no finish (L6)', () => {
  const rep = readFileSync('api/report.js', 'utf8'), view = readFileSync('js/games/overclock/view.js', 'utf8');
  // H1 — the room path extracts the host's game WITHOUT its `sv` (a host wrote sv: 1 + a ghost participant: a self-graded run "verified")
  assert.match(rep, /: hostGame\(game\), \{ pulseCounts: loadPulseCounts\(\) \}\)/);
  const run = playRun({ matchId: 'sghost1' });
  const forged = { ...run.game, sv: 1, participants: { [UID]: true, ghostuid: true } };
  assert.equal(extractMatch(forged, {}).rows[UID].sv, 1, 'the attack: the blob alone would carry the mark');
  const strip = g => (({ sv, ...rest }) => (void sv, rest))(g);   // (report.js#hostGame — fb.js keeps report.js out of the unit job)
  assert.ok(!extractMatch(strip(forged), {}).rows[UID].sv, '… stripped: never a verified row');
  // M4 — a dealt id the server's pool no longer has (a phone on an older build): refused, never graded against another item
  const bankType = run.order.findIndex(t => BANK_TYPES.includes(t));
  if (bankType >= 0) {
    const stale = JSON.parse(JSON.stringify(run.node));
    const d = JSON.parse(stale.c[bankType].d || 'null');
    if (Array.isArray(d) && d.some(x => typeof x === 'string')) {
      stale.c[bankType].d = JSON.stringify(d.map(x => (typeof x === 'string' ? `${x}-gone` : x)));
      assert.match(judge({ ...run, node: stale }).why || '', /an item this server's pool doesn't have/);
    }
  }
  // L6 — the solo tree counts only the named players' GOs; a resent leaf drops its finish
  assert.match(rep, /onTime\(proofTree\[u\], g0\) && \(!SOLO_PROOF\[night\.g\] \|\| named\.includes\(u\)\)/);
  assert.match(rep, /SOLO_PROOF\[ex\.gid\] \? \(jwSolo \? goTrees\.map\(t => onlyNamed\(t, named\)\) : \[\]\) : goTrees/);
  assert.match(view, /const \{ k: _k, \.\.\.late \} = L;\n\s+sendLeaf\(st\.code, m, me\(\), ci, late\);/);
});
