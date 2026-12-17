// HIGH RISE — THE SECURITY PASS (Dec 17 — docs/games/passes/highrise-security.md): the unit half.
//   GROUP 0 — THE PODIUM FROM AN EMPTY MIRROR (the inbox, Dec 16 — FREEFALL's `hasNodes`): director.js#rescoredNow
//   GROUP 1 — D1 THE UN-MISS: THE HOLD MARK (held.js — readLeg · markProblem · logOf) + solo / match (no hold: the fuse ends a withheld miss)
//   GROUP 2 — D6 THE WRITE BOUND, measured against THE CEILING
//   (the /api half: tests/integration/daily-highrise.test.mjs "THE SECURITY PASS"; real pages: tests/integration/e2e-highrise-hold.mjs)
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, finalPatch, rescoredNow, hasNodes } from '../js/games/highrise/director.js';
import { seedOf, GO_LEAD_MS } from '../js/games/highrise/logic.js';
import { packFrom, judgeNode } from '../js/games/highrise/proof.js';
import { gaussBot, playBot, BOTS } from '../js/games/highrise/bot.js';
import { createRun, stepTo, tap as tapRun, endBy, isOver as isOverRun, slideOff } from '../js/games/highrise/engine.js';
import { judgeRun, maxTaps } from '../js/games/highrise/replay.js';
import { TICK_HZ } from '../js/games/highrise/tuning.js';
import { RULE_SETS } from '../js/games/highrise/rules.js';
import { HOLD_MARK, markToken, readLeg, markProblem, logOf, judgeHeld, writeBound, legEnd, MARK_AT, GRANT_MS, CHUNKS_MAX, CHUNK_CHARS, LEAD_MS, standAfter } from '../js/games/highrise/held.js';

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

//   GROUP 1 — D1 THE UN-MISS, SOLO + MATCH (their proof path: ONE node a run, no hold — the clock never stops)
test('D1 — SOLO + MATCH: a withheld fatal tap can not be undone — the run ENDS by THE FUSE at the server\'s last tap; a page that "goes on" after the fuse has no tower at all; the window is the fuse (≤ 5.1 s — never a reopened page)', () => {
  for (const mode of ['solo', 'match']) {
    const seed = `un-${mode}`, run = createRun({ seed, mode, rules: 'endless' }), taps = [];
    const bot = gaussBot({ sigmaMs: 15, seed: `u${mode}` });
    while (run.floor < 10) { stepTo(run, run.s0); const t = bot(run); if (!tapRun(run, t)) break; taps.push(t); }
    const go = T0, node = c => ({ go, rs: 'endless', c });
    const chunks = ts => Object.fromEntries(ts.map((t, k) => [k, { s: packFrom(ts, k, k + 1), at: go + ms(t) + 200 }]));
    // the fatal tap never sent: the judge plays the server's taps, then THE FUSE ends it — 10 floors, TOO SLOW
    const j = judgeNode({ seed, mode, node: node(chunks(taps)), rules: mode === 'match' ? 'endless' : null });
    assert.ok(j.ok && j.floor === 10 && j.cause === 'slow', `${mode}: the run ends at the server's 10 floors by its fuse (${JSON.stringify({ ok: j.ok, f: j.floor, c: j.cause })})`);
    // a page re-opened later "goes on" from the server's taps: its next tap is past the fuse → the whole log refused (no tower — worse than the miss)
    const last = taps[taps.length - 1], fuse = endBy(run, last) - last, late = last + fuse + 60;
    const after = judgeNode({ seed, mode, node: node(chunks([...taps, late])), rules: mode === 'match' ? 'endless' : null });
    assert.ok(!after.ok && /past the end|after the fuse/.test(after.why), `${mode}: a tap after the fuse — refused (${after.why})`);
    assert.ok(fuse <= 2 * RULE_SETS.endless.beat + RULE_SETS.endless.fuseSweeps * RULE_SETS.endless.sweepMax, `${mode}: the window is the fuse — ${Math.round(fuse * 1000 / TICK_HZ)} ms at most (the beat + two sweeps at the slowest)`);
  }
});

//   GROUP 1 — THE HOLD MARK (held.js — PURE: the phone, the server + these tests run it)
const G1 = MARK_AT + 86_400_000;   // (a leg past THE CUTOVER — a fixed clock)
/** a leg 0 played by a bot: its taps (play ticks), its node's chunks (one a tap, stamped 120 ms late), its record */
function leg0(seed, floors, { lag = 120 } = {}) {
  const run = createRun({ seed, mode: 'daily', rules: 'endless' }), bot = gaussBot({ sigmaMs: 18, seed: `l${seed}` }), taps = [];
  while (run.floor < floors) { stepTo(run, run.s0); const t = bot(run); if (!tapRun(run, t)) break; taps.push(t); }
  const c = Object.fromEntries(taps.map((t, k) => [k, { s: packFrom(taps, k, k + 1), at: G1 + ms(t) + lag }]));
  return { run, taps, c, rec: { l: { 0: { u: 'u', go: G1, z: legEnd(G1, 0, 'endless'), t: 0 } } } };
}
const withMark = (c, t, at) => ({ ...c, [Object.keys(c).length]: { s: markToken(t), at } });

test('THE HOLD MARK — the token: 36^5 + the hide\'s local tick, ONE 6-character token \'1…\' (never a tap\'s: a gap is ≤ 2 characters); readLeg finds it as the leg\'s last entry, taps around it read as before', () => {
  assert.equal(HOLD_MARK, 60466176); assert.equal(markToken(0), '100000'); assert.equal(markToken(331), '100097'); assert.equal(markToken(-5), '100000');
  assert.equal(markToken(142_200).length, 6, 'a mark at THE CEILING\'s longest run is still 6 characters');
  const R = readLeg({ 0: { s: '1c', at: 5 }, 1: { s: '2a.1k', at: 9 }, 2: { s: '1c.100097', at: 12 } });
  assert.deepEqual(R.taps, [48, 130, 186, 234]); assert.deepEqual(R.mark, { t: 331, at: 12, n: 4 });
  assert.deepEqual(readLeg({ 0: { s: '100000', at: 1 } }), { taps: [], times: [], mark: { t: 0, at: 1, n: 0 } }, 'a mark alone (a hide in the 3 · 2 · 1)');
  assert.equal(readLeg({ 0: { s: '100097.1c', at: 5 } }), null, 'a mark is the chunk\'s LAST token');
  assert.equal(readLeg({ 0: { s: '100000', at: 1 }, 1: { s: '100001', at: 2 } }), null, 'one mark a leg');
  assert.equal(readLeg({ 0: { s: '1c', at: 5 }, 2: { s: '1c', at: 6 } }), null, 'a hole');
  assert.equal(readLeg({ 0: { s: '200000', at: 5 } }), null, 'a 6-character token that is not a mark');
  const after = readLeg({ 0: { s: '1c.100030', at: 5 }, 1: { s: '1c', at: 9 } });
  assert.deepEqual([after.taps, after.mark.n], [[48, 96], 1], 'taps AFTER a mark stay taps — the mark then holds nothing');
});

test('THE HOLD MARK — markProblem: counts only landed ≤ GRANT_MS after the hide (FREEFALL\'s PAUSE GAP), as the leg\'s last entry, with the tower STANDING there on the server\'s taps; a tick-0 mark may land before the GO', () => {
  const seed = 'mk1', A = leg0(seed, 8), L = { i: 0, go: G1, t: 0 }, last = A.taps[A.taps.length - 1], hide = last + 20;
  const P = c => markProblem({ L, R: readLeg(c), seed, rs: 'endless' });
  assert.equal(P(A.c), 'none', 'no mark: a killed page / a withheld tap');
  assert.equal(P(withMark(A.c, hide, G1 + ms(hide) + 150)), '', 'an honest hide, the mark 150 ms later');
  assert.equal(P(withMark(A.c, hide, G1 + ms(hide) + GRANT_MS)), '', '… at the gap\'s edge');
  assert.equal(P(withMark(A.c, hide, G1 + ms(hide) + 120 + GRANT_MS + 1)), 'late', 'THE PAUSE GAP: 1 ms past it (counted from the leg\'s own 120 ms lag — THE FRESH-EYES REVIEW #2)');
  assert.equal(P(withMark(A.c, last - 5, G1 + ms(last) + 200)), 'early', 'a mark before the tap it follows');
  assert.equal(P(withMark(A.c, hide + 600, G1 + ms(hide))), 'ahead', 'a hide the clock had not reached');
  const fuse = last + 2 * 12 + 2 * 140 + 30;
  assert.equal(P(withMark(A.c, fuse, G1 + ms(fuse) + 100)), 'fuse', 'a mark past THE FUSE: the tower had fallen (a withheld fatal tap — the forged hold)');
  const k = Object.keys(A.c).length, tail = { ...withMark(A.c, hide, G1 + ms(hide) + 100), [k + 1]: { s: '9', at: G1 + ms(hide) + 400 } };
  assert.equal(P(tail), 'after', 'taps after the mark: never a hold');
  assert.equal(markProblem({ L, R: readLeg({ 0: { s: '100000', at: G1 - 2900 } }), seed, rs: 'endless' }), '', 'a hide in the 3 · 2 · 1: the tick-0 mark from the leg\'s opening');
  assert.equal(markProblem({ L, R: readLeg({ 0: { s: '100000', at: G1 - LEAD_MS - 1100 } }), seed, rs: 'endless' }), 'ahead', '… never before it');
});

test('THE HOLD MARK — logOf: a leg from THE CUTOVER with a next one is backed by its counted mark, else the log is CUT there (every later leg dropped); THE LAST leg says whether the next START may hold (`hold`); a leg before THE CUTOVER reads as it always did', () => {
  const seed = 'mk2', A = leg0(seed, 6), last = A.taps[A.taps.length - 1], hide = last + 20, T = standAfter(seed, A.taps, 'endless').s0;
  const two = (c0, go = G1) => ({ rec: { l: { 0: { u: 'u', go, z: legEnd(go, 0, 'endless'), t: 0 }, 1: { u: 'u', go: go + 60_000, z: legEnd(go + 60_000, T, 'endless'), t: T } } }, nodes: { 0: { go, c: c0 }, 1: { go: go + 60_000, c: {} } } });
  const ok2 = two(withMark(A.c, hide, G1 + ms(hide) + 150));
  const L = logOf(ok2.rec, ok2.nodes, { seed, rs: 'endless' });
  assert.ok(!L.cut && !L.why && L.legs.length === 2 && L.hold === 'none', 'a counted mark backs leg 1; leg 1 (empty, unmarked) can\'t hold again');
  assert.deepEqual(L.events, [...A.taps, { k: 'hold', t: T }]);
  const bad = two(A.c), LB = logOf(bad.rec, bad.nodes, { seed, rs: 'endless' });
  assert.ok(LB.cut && LB.cut.why === 'hold' && LB.cut.hold === 'none' && LB.legs.length === 1, 'no mark under a leg with a next one: CUT (never a hold)');
  assert.deepEqual(LB.events, A.taps, '… the log = the server\'s taps — the fuse ends it there');
  const J = judgeHeld({ seed, record: bad.rec, nodes: bad.nodes, rules: 'endless' });
  assert.ok(J.cut === 1 && J.f === 6 && J.w === 'slow', `the judge: 6 floors, the fuse (${J.f}, ${J.w})`);
  // before THE CUTOVER: as it always was — no mark asked, the hold counts
  const old = two(A.c, MARK_AT - 86_400_000);
  const oldC = Object.fromEntries(A.taps.map((t, k) => [k, { s: packFrom(A.taps, k, k + 1), at: MARK_AT - 86_400_000 + ms(t) + 120 }]));
  const LO = logOf({ ...old.rec }, { 0: { go: MARK_AT - 86_400_000, c: oldC }, 1: { go: MARK_AT - 86_400_000 + 60_000, c: {} } }, { seed, rs: 'endless' });
  assert.ok(!LO.cut && LO.legs.length === 2 && LO.hold === '', 'a stored run (before MARK_AT): read as it always was');
});

test('D6 — THE WRITE BOUND, MEASURED against THE CEILING (1,500 floors): one tap = one floor or the end, one chunk a tap at most → a run AT the ceiling with every hold = 1,507 chunks ≤ 2,000; a gap ≤ 2 characters, 40 taps ≤ 120 characters; the oracle\'s + the bots\' real runs far under it; one key / one character more refused', () => {
  // THE CEILING's arithmetic (the engine's own bound — no honest tapper reaches it: the perfect-timing oracle tops out far under it, below)
  const R = RULE_SETS.endless;
  assert.equal(R.ceiling, 1500); assert.equal(maxTaps('daily', R), 1500, 'the judge refuses a log of more taps than THE CEILING has floors');
  const worst = R.ceiling + 1 + 6;   // (every tap a floor, the last one the end; + the 6 marks: 3 holds + 3 free ones — one chunk each, the phone's pipe at its slowest)
  assert.ok(worst <= CHUNKS_MAX && CHUNKS_MAX - worst >= 0.3 * worst, `the ceiling run: ${worst} chunks ≤ ${CHUNKS_MAX} (a ${Math.round((CHUNKS_MAX / worst - 1) * 100)} % margin)`);
  const gapMax = 2 * R.beat + R.fuseSweeps * R.sweepMax;   // (a tap → the beat → the slab's entry → its fuse: the widest gap a log can hold)
  assert.ok(gapMax.toString(36).length <= 2, `the widest gap: ${gapMax} ticks = "${gapMax.toString(36)}" — 2 characters`);
  const full = `${`${gapMax.toString(36)}.`.repeat(39)}${gapMax.toString(36)}`;
  assert.ok(full.length <= CHUNK_CHARS, `40 of the widest taps = ${full.length} characters ≤ ${CHUNK_CHARS} (a backlog is split there — at least one tap a chunk)`);
  // the ORACLE (every slab at its best tick) — the longest honest log there is: measured
  const run = createRun({ seed: 'ceil', mode: 'daily', rules: 'endless' }), taps = [];
  while (!isOverRun(run)) {
    stepTo(run, run.s0);
    let best = run.s0 + 1, bd = Infinity;
    for (let k = 1; k < 2 * run.S; k++) { const d = Math.abs(slideOff(run.S, run.e, k, R.travel)); if (d < bd) { bd = d; best = run.s0 + k; } }
    if (!tapRun(run, best)) break;
    taps.push(best);
  }
  let g = 0;
  for (let k = 0; k < taps.length; k++) g = Math.max(g, taps[k] - (k ? taps[k - 1] : 0));
  assert.ok(taps.length <= run.floor + 1 && run.floor < R.ceiling && g <= gapMax, `the oracle: ${run.floor} floors, ${taps.length} taps, the widest gap ${g} ticks`);
  // a node AT the worst case: inside the bound; one key more / one character more: refused
  const N = Array.from({ length: worst }, (_, k) => k);
  const c = Object.fromEntries(N.map(k => [k, { s: '84', at: G1 + k * 100 }]));
  assert.equal(writeBound(c), '');
  assert.equal(writeBound({ ...c, [CHUNKS_MAX]: { s: '9', at: 1 } }), 'too many chunks');
  assert.equal(writeBound({ 0: { s: full, at: 1 } }), '');
  assert.equal(writeBound({ 0: { s: `${full}.1c`, at: 1 } }), 'chunk too long');
  assert.equal(writeBound(Object.fromEntries(Array.from({ length: 600 }, (_, k) => [k, { s: '1c', at: 1 }])), 1401), 'too many chunks', 'the run counted WHOLE: its earlier legs\' chunks count');
  // the oracle's log on ONE leg, one chunk a tap: read whole, never refused
  const oc = Object.fromEntries(taps.map((t, k) => [k, { s: packFrom(taps, k, k + 1), at: G1 + ms(t) + 100 }]));
  const L = logOf({ l: { 0: { u: 'u', go: G1, z: legEnd(G1, 0, 'endless'), t: 0 } } }, { 0: { go: G1, c: oc } }, { seed: 'ceil', rs: 'endless' });
  assert.ok(!L.why && L.events.length === taps.length, `the oracle's run read whole (${L.why || 'ok'})`);
  // the bots' real runs (the sims' honest players) — far under it
  for (const id of ['good', 'nearPerfect']) {
    const r = createRun({ seed: `b${id}`, mode: 'daily', rules: 'endless' });
    playBot(r, gaussBot({ sigmaMs: BOTS[id], seed: id }));
    assert.ok(r.taps <= r.floor + 1 && r.taps < CHUNKS_MAX / 3, `${id}: ${r.floor} floors, ${r.taps} taps (= chunks at most)`);
  }
});

//   THE FRESH-EYES REVIEW's finds (the pass log "THE FRESH-EYES REVIEW")
import { legLag, LAG_MAX_MS } from '../js/games/highrise/held.js';
test('THE FRESH-EYES REVIEW #2 — a phone whose clock LAGS (its taps 1.9 – 3.5 s behind, inside THE SPEED CHECK) still holds: the gap counts from the leg\'s own lag; a mark late against its OWN taps is still late; the lag is capped', () => {
  const seed = 'skw', L = { i: 0, go: G1, t: 0 };
  for (const skew of [1900, 2600, 3500]) {
    const A = leg0(seed, 6, { lag: skew }), last = A.taps[A.taps.length - 1], hide = last + 20;
    const R = c => readLeg(c);
    assert.ok(Math.abs(legLag(L, R(A.c)) - skew) < 20, `the leg's lag ≈ ${skew} ms (${legLag(L, R(A.c))})`);
    assert.equal(markProblem({ L, R: R(withMark(A.c, hide, G1 + ms(hide) + skew + 150)), seed, rs: 'endless' }), '', `${skew} ms behind: the hold counts`);
    assert.equal(markProblem({ L, R: R(withMark(A.c, hide, G1 + ms(hide) + skew + GRANT_MS + 50)), seed, rs: 'endless' }), 'late', `${skew} ms behind: 2 s past its own lag — late`);
  }
  const far = leg0(seed, 6, { lag: 7000 }), lf = far.taps[far.taps.length - 1] + 20;
  assert.equal(legLag(L, readLeg(far.c)), LAG_MAX_MS, 'capped');
  assert.equal(legLag(L, readLeg({ 0: { s: '1c', at: G1 + 9000 } })), 0, 'too few chunks to measure: none');
  assert.equal(markProblem({ L, R: readLeg(withMark(far.c, lf, G1 + ms(lf) + 7000)), seed, rs: 'endless' }), 'late', 'a 7 s lag: counted at 4 s — the mark 7 s late is late');
});
test('THE FRESH-EYES REVIEW #6 — a PART of the mirror (a tower the host scored missing) keeps the host\'s podium: the seed is the first GO\'s', () => {
  const { fin, runs, endAt } = finished();
  for (const u of Object.keys(runs)) { const part = { ...runs }; delete part[u]; if (fin.results[u].f > 0) assert.equal(rescoredNow(fin, part, endAt + 5000, CODE), fin, `${u}'s node missing: the host's`); }
});
