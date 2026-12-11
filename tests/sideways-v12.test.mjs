// SIDEWAYS — THE LATE GAME (rule set v12 — docs/sideways.md "THE LATE GAME (v12)"; the pass log docs/games/passes/sideways-v12.md):
// THE RAMP + BIG GEAR + NO CEILING (the table — tests/sideways-engine.test.mjs) · THE LATE CHASE (a jump stage may chase from stage 10; the
// cop closes faster a stage) · THE SHAKE (a near miss in a chase may WRECK him — seeded, the same for the judge) · KEEP CRASHED RUNS (every
// judged run's replay record, 7 days — api/_lib/swrun-pure.js + js/games/sideways/runlink.js). PURE: no fb.js (THE UNIT JOB INSTALLS NOTHING).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, resetRun, tick, replay, resultOf, logOf, shakeChance, ST_RUN } from '../js/games/sideways/engine.js';
import { createBot, playBot } from '../js/games/sideways/bot.js';
import { chaseCop } from '../js/games/sideways/traffic.js';
import { RULE_SETS, TUNE, CHASE, TRAFFIC, FP, TICK_HZ } from '../js/games/sideways/tuning.js';
import { encodeLog, decodeLog, playOf, labLink } from '../js/games/sideways/runlink.js';
import { runRecord, toDrop, runRow, runKey, KEEP_MS, KEEP_N } from '../api/_lib/swrun-pure.js';
import { sidewaysSolo } from '../api/_lib/sideways.js';
import { seedOf } from '../js/games/sideways/logic.js';
import { packRange, START_LEAD_MS } from '../js/games/sideways/proof.js';

/** a run's events → a solo node's chunks, every 6 events, each stamped ON THE CLOCK (its last event + 120 ms — tests/sideways-proof.test.mjs's way) */
function nodeOf(log, go) {
  const R = { n: log.length, log: Int32Array.from(log) }, c = {};
  for (let ev = 0, i = 0; ev < log.length; ev += 6, i++) { const to = Math.min(log.length, ev + 6); c[i] = { s: packRange(R, [], ev, to), at: Math.round(go + START_LEAD_MS + (log[to - 1] >> 2) * 1000 / TICK_HZ + 120) }; }
  return { go, c };
}

const V12 = RULE_SETS.v12, at = from => Object.freeze({ ...V12, from });
/** a shaker's run that WRECKS the cop (THE SIM's seeds — from stage 10: seed 10 · 36 · 38 · 58) */
const WRECK_SEEDS = [10, 38];

test('THE SHAKE: the closer the pass, the better the chance — shk0 % at the near miss\'s widest air … shk1 % with none; integers', () => {
  const NEAR = Math.floor(TRAFFIC.nearCm * FP / 100);
  assert.equal(shakeChance(NEAR), CHASE.shk0); assert.equal(shakeChance(0), CHASE.shk1); assert.equal(shakeChance(-5), CHASE.shk1); assert.equal(shakeChance(NEAR * 3), CHASE.shk0);
  for (let a = 0; a < NEAR; a += 7) { assert.ok(Number.isInteger(shakeChance(a))); assert.ok(shakeChance(a) >= shakeChance(a + 7), `${a}`); }
  assert.ok(CHASE.shk0 > 0 && CHASE.shk1 < 100 && CHASE.shk0 < CHASE.shk1);
});

test('THE SHAKE is part of the run: a wreck = an ESCAPE at that tick (the chase over, +3 streak — look only); the replay ends on the same wreck + hash; v11 never wrecks', () => {
  for (const seed of WRECK_SEEDS) {
    const R = resetRun(createRun(), seed, at(9)), bot = createBot('shaker', seed), K = R.car;
    let wreckAt = -1, esc0 = 0, ch0 = 0;
    while (K.st === ST_RUN && K.t < 200 * TICK_HZ) {
      const wn = K.cwn, ch = K.ch, es = K.ces, nm = K.nm;
      tick(R, bot.held(R));
      if (K.cwn > wn) {
        assert.ok(ch === 1 && K.ch === 0, 'a wreck ends a running chase');
        assert.equal(K.ces, es + 1, '… as an ESCAPE (the same event)'); assert.equal(K.cte, K.t); assert.equal(K.cwt, K.t);
        assert.equal(K.nm, nm + 1, '… on a NEAR MISS, that very tick'); assert.equal(K.cwid, K.nmId, 'he slams into the car you threaded'); assert.notEqual(K.cwid, K.cid, 'never the cop himself');
        if (wreckAt < 0) { wreckAt = K.t; esc0 = K.ces; ch0 = K.chn; }
      }
    }
    assert.ok(wreckAt > 0, `seed ${seed}: the shaker wrecked a cop`);
    const live = resultOf(R), v = replay(seed, logOf(R), at(9), undefined, K.st === ST_RUN ? K.t : 0);
    assert.ok(v.ok && v.hash === live.hash && v.wrecks === live.wrecks && v.escapes === live.escapes && v.outTick === live.outTick && v.corners === live.corners, `seed ${seed}: the replay = the live run (wrecks ${live.wrecks})`);
    // the same thumb on v11 (no SHAKE): no wreck ever — and another hash (the version is in it from tick 0)
    { const log = logOf(R), R2 = resetRun(createRun(), seed, Object.freeze({ ...RULE_SETS.v11, from: 9 })), K2 = R2.car;
      let i = 0, inp = 0;
      while (K2.st === ST_RUN && K2.t < K.t) { if (i < log.length && (log[i] >> 2) === K2.t + 1) inp = log[i++] & 3; tick(R2, inp); assert.equal(K2.cwn, 0, `seed ${seed}: v11 never wrecks`); }
      assert.notEqual(resultOf(R2).hash, v.hash, 'v11 is another run (the version in the hash)'); }
    assert.ok(esc0 >= 1 && ch0 >= 1);
  }
});

test('THE LATE CHASE: from stage 10 a JUMP stage may carry a chase (its cop after the landing — v11: never) · the corners still to come count from the STAGE\'s start', () => {
  let lateJump = 0, lateJumpCop = 0, v11Cop = 0;
  for (let seed = 1; seed <= 30; seed++) {
    for (const [T, isV12] of [[at(9), true], [Object.freeze({ ...RULE_SETS.v11, from: 9 }), false]]) {
      const R = resetRun(createRun(), seed, T), bot = createBot('ace', seed, { lite: true }), K = R.car, C = R.course, seen = new Set();
      while (K.st === ST_RUN && K.t < 80 * TICK_HZ) {
        tick(R, bot.held(R));
        for (let q = 0; q < 4; q++) {
          const st = C.tsK[q];
          if (st < 0 || seen.has(st) || !C.tsR[q] || C.jP[q] !== st) continue;
          const j = chaseCop(C, q, K.idx);
          if (j < 0 && K.stage <= st) continue;
          seen.add(st);
          if (isV12) { lateJump++; if (j >= 0) lateJumpCop++; } else if (j >= 0) v11Cop++;
          if (j >= 0) {
            // the cop's pass point is BEFORE the stage's exit (a jump stage's corners counted from its start — never from the landing)
            const A = C.tsA[q] * 512, vp = C.tsP[q], dv = vp - C.tsV[q], E = A + Math.floor(C.tco[q * 32 + j] * vp / dv);
            assert.ok(C.tsE[q] > 2147483000 || E < C.tsE[q], `seed ${seed} stage ${st}: the chase cop passes before the exit`);
          }
        }
      }
    }
  }
  assert.equal(v11Cop, 0, 'v11: a planned jump stage never chases');
  assert.ok(lateJump >= 20 && lateJumpCop * 3 >= lateJump, `v12: ${lateJumpCop} of ${lateJump} late jump stages carry a chase cop`);
});

test('THE LATE CHASE: the cop closes faster every stage from stage 10 and starts closer — v12 only (v11 closes 1 a tick at every stage)', () => {
  assert.equal(TUNE.late, 1); assert.equal(RULE_SETS.v11.late, 0);
  assert.ok(CHASE.lateFrom === 9 && CHASE.lateQ > 0 && CHASE.lateK >= 3 && CHASE.lateG > 0);
  const q = rs => 16 + CHASE.lateQ * Math.min(CHASE.lateK, rs - CHASE.lateFrom + 1);
  assert.ok(q(9) > 16 && q(13) > q(9) && q(30) === q(CHASE.lateFrom + CHASE.lateK - 1), 'closing (16ths a tick): faster each stage to stage 15, then the same — never unescapable');
  // a pinned chase on a straight thumb: the gap closes faster at stage 20 than at stage 10 (the engine's own step)
  const closeAt = from => {
    // (the ace drives; a chase pinned on mid-stage — THE GAP's change counted only on ticks with no PERFECT, near miss or scrape)
    const R = resetRun(createRun(), 5, at(from)), K = R.car, bot = createBot('ace', 5, { lite: true });
    while (K.st === ST_RUN && K.t < 420) tick(R, bot.held(R));
    K.ch = 1; K.cg = 1500; K.cq = 0; K.cpf = K.pf; K.cnm = K.nm; K.csc = 0;
    let closed = 0, n = 0;
    for (let i = 0; i < 240 && K.st === ST_RUN && K.ch; i++) { const g = K.cg, pf = K.pf, nm = K.nm, sc = K.csc; tick(R, bot.held(R)); if (K.ch && K.pf === pf && K.nm === nm && K.csc === sc) { closed += g - K.cg; n++; } }
    assert.ok(n > 100, `${n} plain ticks`);
    return closed / n;
  };
  const c10 = closeAt(9), c15 = closeAt(14), c25 = closeAt(24);
  assert.ok(c15 > c10 && c10 > 1 && Math.abs(c25 - c15) < 0.05, `the gap closes ${c10.toFixed(2)} a tick at stage 10, ${c15.toFixed(2)} at 15, ${c25.toFixed(2)} at 25 (the cap)`);
});

test('KEEP CRASHED RUNS — the log as ONE short string: encode → decode is exact; a bad string is refused; the lab link carries it', () => {
  const r = playBot('great', 77, at(0), 60 * TICK_HZ), ev = r.log;
  const s = encodeLog(ev);
  assert.deepEqual(decodeLog(s), ev); assert.ok(s.length < ev.length * 4 + 4, `${ev.length} events → ${s.length} characters`);
  assert.deepEqual(decodeLog(''), []); assert.equal(decodeLog('1.-2'), null); assert.equal(decodeLog('1..2'), null); assert.equal(decodeLog('0'), null); assert.equal(decodeLog(null), null);
  assert.equal(encodeLog([8, 8]), '', 'never a log that does not rise');
  const link = labLink({ sd: 's1a2b', rs: 'v12', log: s, out: 3000, look: 'day' });
  assert.match(link, /^\/sideways-lab\?sd=s1a2b&rs=v12&rlog=[0-9a-z.]+&at=2700&look=day$/);
  const P = playOf(new URLSearchParams(link.split('?')[1]), RULE_SETS);
  assert.ok(P && P.sd === 's1a2b' && P.T === RULE_SETS.v12 && P.at === 2700); assert.deepEqual(P.ev, ev);
  assert.equal(playOf(new URLSearchParams('sd=x&rs=v99&rlog=1'), RULE_SETS), null, 'an unknown rule set: no playback');
  assert.equal(playOf(new URLSearchParams('sd=12&rs=v12&rlog=1').get('sd') ? new URLSearchParams('sd=12&rs=v12&rlog=1') : null, RULE_SETS).sd, 12, 'a number seed stays a number');
});

test('KEEP CRASHED RUNS — the record: the GO + the seed + the rule set + the log + the result; it REPLAYS to the judge\'s answer; tiny; the last 10, 7 days', () => {
  const code = 'ABCD', matchId = 'm9', GO = 1_800_000_000_000, seed = seedOf(code, matchId, GO);
  const R = resetRun(createRun(), seed, V12), bot = createBot('decent', 3), K = R.car;
  while (K.st === ST_RUN && K.t < 240 * TICK_HZ) tick(R, bot.held(R));
  const log = logOf(R), res = resultOf(R);
  const node = { ...nodeOf(log, GO), rs: 'v12', e: { c: res.corners, t: res.outTick, w: 'out' } };
  const J = sidewaysSolo({ code, matchId, uid: 'u1', node });
  assert.ok(J.v.ok, `the judge: ${J.v.why}`);
  const rec = J.runs.u1;
  assert.ok(rec && rec.cd === code && rec.m === matchId && rec.go === GO && rec.sd === seed && rec.rs === 'v12' && rec.so === 1, 'its room, its GO (the start time), its seed, its rule set');
  assert.ok(rec.c === res.corners && rec.t === res.outTick && rec.w === J.v.cause, 'its result + its out cause');
  const back = replay(rec.sd, decodeLog(rec.l), RULE_SETS[rec.rs]);
  assert.ok(back.ok && back.corners === rec.c && back.outTick === rec.t && back.hash === res.hash, 'the record replays to the run');
  const bytes = JSON.stringify({ ...rec, at: GO }).length;
  assert.ok(bytes < 4096, `a ${(K.t / TICK_HZ).toFixed(0)} s run's record: ${bytes} bytes (${log.length} input changes)`);
  // a refused run keeps what it can (why)
  const bad = sidewaysSolo({ code, matchId, uid: 'u2', node: { go: GO, rs: 'v12', c: { 0: { s: 'zz', at: GO + 900 } } } }).runs.u2;
  assert.ok(bad.bad && bad.l === '' && bad.go === GO, `a refused run: ${bad.bad}`);
  // THE KEEP: the newest KEEP_N, KEEP_MS — on a FIXED clock (TESTS ARE NEVER DATE-BOUND)
  const NOW = 1_900_000_000_000, recs = {};
  for (let i = 0; i < 14; i++) recs[`K_${i}`] = { at: NOW - i * 3600_000 };
  recs.OLD = { at: NOW - KEEP_MS - 1 };
  recs.EDGE = { at: NOW - KEEP_MS + 1 };
  const drop = toDrop(recs, NOW);
  assert.ok(drop.includes('OLD') && !drop.includes('K_0') && !drop.includes(`K_${KEEP_N - 1}`) && drop.includes(`K_${KEEP_N}`) && drop.includes('EDGE'), `kept the newest ${KEEP_N}: dropped ${drop.join(' ')}`);
  assert.equal(drop.length, 14 - KEEP_N + 2);
  { const r2 = {}; for (let i = 0; i < 3; i++) r2[`A${i}`] = { at: NOW - KEEP_MS + 1000 }; assert.deepEqual(toDrop(r2, NOW), [], 'inside 7 days, under 10: kept'); assert.deepEqual(toDrop(r2, NOW + 1001), ['A0', 'A1', 'A2'], 'a second past 7 days: gone'); }
  assert.equal(KEEP_N, 10); assert.equal(KEEP_MS, 7 * 24 * 3600 * 1000);
  const row = runRow('p1', 'ABCD_m9', { ...rec, at: GO });
  assert.ok(!('l' in row) && row.ev === log.length && row.b === JSON.stringify({ ...rec, at: GO }).length, 'the owner\'s list: no log, its size');
  assert.equal(runKey('AB.C/D'), 'AB_C_D');
});
