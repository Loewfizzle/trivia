// SIDEWAYS — v13: GOLD GEMS + SMART TRAFFIC (docs/sideways.md "v13 — GOLD GEMS + SMART TRAFFIC"; the pass log docs/games/passes/sideways-v13.md).
// THE TABLE · THE GEMS (where the course lays them — the same whenever the road is built; the grab = +1 to the ONE score, in the hash, replayed) ·
// SMART TRAFFIC's FAIRNESS RULES, checked against the pattern's own geometry (never the generator's dice): no move ever laid that breaks THE GAP
// RULE during or after it, a pair or two moved rows running; on the road every move starts with the car WHOLE on the picture, ON (THE SEE LINE's
// word), ≥ 1 s of warning, and is over while the car is still ahead of your nose.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, resetRun, tick, replay, resultOf, logOf, ST_RUN } from '../js/games/sideways/engine.js';
import { createCourse, resetCourse, ensure, MASK } from '../js/games/sideways/course.js';
import { carAlong, TRAFFIC_MAX } from '../js/games/sideways/traffic.js';
import { createBot } from '../js/games/sideways/bot.js';
import { RULE_SETS, GEM, GEMS, SMART, TRAFFIC, KINDS, CAR_BOX, CAR_FAR, FP, DS, COL, K_SEMI, TICK_HZ, LOG_V } from '../js/games/sideways/tuning.js';
const TUNE = RULE_SETS.v13;   // (v14 — BUSIER SMART TRAFFIC = v13's road + SMART14's chances: this file proves v13's own rules; tests/sideways-v14.test.mjs v14's)

const cm = v => Math.floor(v * FP / 100), PL = cm(CAR_BOX[0]), KL = KINDS.map(k => cm(k[0]));
const at = (from, rs = 'v13') => Object.freeze({ ...RULE_SETS[rs], from });

test('v13 — THE TABLE: GOLD GEMS + SMART TRAFFIC on v12\'s road; v12 and every older set lay none', () => {
  assert.equal(LOG_V, 15); assert.equal(TUNE.v, 13); assert.equal(TUNE.gem, 1); assert.equal(TUNE.smart, 1);
  for (const v of ['v12', 'v11', 'v10', 'v9', 'v8', 'v7', 'v6', 'v5', 'v4']) { assert.equal(RULE_SETS[v].gem, 0, `${v}: no gems`); assert.equal(RULE_SETS[v].smart, 0, `${v}: no smart traffic`); }
  // (v13 — THE LATE ROAD: v12's rows; from stage 10 the traffic gap × 90 % — the corners, the speeds, the deck all v12's)
  for (let i = 0; i < TUNE.stages.length; i++) for (let c = 0; c < 16; c++) assert.equal(TUNE.stages[i][c], c === 12 && i >= 9 ? Math.floor(RULE_SETS.v12.stages[i][c] * 90 / 100) : RULE_SETS.v12.stages[i][c], `v13's row ${i + 1}: v12's — from stage 10 its traffic gap × 90 %`);
  assert.ok(GEM.every0 >= 5 && GEM.every1 <= 9 && GEM.every1 > GEM.every0, 'a gem every few corners, never a fixed count');
  assert.ok(SMART.warn >= TICK_HZ, '≥ 1 s of warning before any move');
  assert.ok(SMART.from === 3, 'from STAGE 4');
});

/** every gem a course lays from the start for `samples`, built `step` samples at a time (a phone builds far ahead, the judge 320 m) */
function gemsOf(seed, from, samples, step) {
  const C = createCourse(); resetCourse(C, seed, at(from));
  const out = [];
  let seen = 0;
  while (seen < C.gN) { const s = seen & (GEMS - 1); out.push({ a: C.gA[s], l: C.gL[s], k: C.gT[s], done: -1 }); seen++; }   // (laid with the opening stretch: their corner unread)
  for (let k = 0; k < samples; k += step) {
    ensure(C, step === 1 ? C.n : Math.min(k, C.n + 1000));   // (step 1: a sample at a time — a gem read the moment it is laid)
    while (seen < C.gN) { const s = seen & (GEMS - 1); out.push({ a: C.gA[s], l: C.gL[s], k: C.gT[s], done: C.done }); seen++; }
  }
  return { C, gems: out };
}

test('GOLD GEMS — THE LAYING: one every few corners (seeded — never a pattern), on a risky line, the same however the road is built', () => {
  let inside = 0, squeeze = 0, n = 0, gaps = new Map();
  for (let seed = 1; seed <= 60; seed++) {
    const from = seed % 3 === 0 ? 10 : 0;
    const A = gemsOf(seed, from, 30000, 1), B = gemsOf(seed, from, 30000, 600);
    const L = Math.min(A.gems.length, B.gems.length);   // (the coarse build stops a little short of the fine one: the stretch both built)
    assert.ok(L >= A.gems.length - 2 && L > 10, `seed ${seed}: ${L} gems compared`);
    assert.deepEqual(A.gems.slice(0, L).map(g => [g.a, g.l, g.k]), B.gems.slice(0, L).map(g => [g.a, g.l, g.k]), `seed ${seed}: the same gems built 20 m or 300 m at a time`);
    const G = A.gems;
    for (let i = 0; i < G.length; i++) {
      n++;
      if (G[i].k === 1) inside++; else squeeze++;
      if (i > 0) { assert.ok(G[i].a > G[i - 1].a, 'up the road, one after another'); if (G[i - 1].done < 0) continue; const d = G[i].done - G[i - 1].done; gaps.set(d, (gaps.get(d) || 0) + 1); }
    }
    // every INSIDE gem: the middle of a corner, on its inside, GEM.inPct of the half width out
    const C = A.C;
    for (const g of G.filter(g => g.k === 1)) {
      const i = Math.floor(g.a / DS);
      if (i <= C.n - 4096 || i >= C.n) continue;
      const m = i & MASK, hw = C.pw[m];
      assert.ok(C.pc[m] !== 0, 'on a corner\'s sample'); assert.ok(C.pb[m] === 0 && C.pj[m] === 0, 'never on a bridge or a jump');
      assert.equal(Math.sign(g.l), Math.sign(C.pc[m]), 'on the corner\'s inside'); assert.ok(Math.abs(Math.abs(g.l) * 100 - hw * GEM.inPct) <= 100, `${GEM.inPct} % of the half width out`);
    }
  }
  assert.ok(n > 600, `gems laid: ${n}`);
  for (const d of gaps.keys()) assert.ok(d >= GEM.every0 - 1 && d <= GEM.every1 + 1, `corners between two gems: ${d}`);
  assert.ok(gaps.size >= 5, `never a fixed count: ${[...gaps.keys()].sort((a, b) => a - b).join(' · ')} corners apart`);
  assert.ok(squeeze >= n * 0.08 && inside >= n * 0.4, `both kinds: THE INSIDE ${inside} · THE SQUEEZE ${squeeze}`);
});

test('GOLD GEMS — THE GRAB: +1 to the ONE score (corners = the road + the gems), in the hash, the replay = the live run; v12 grabs none', () => {
  let grabbed = 0;
  for (const seed of [3, 7, 11, 19]) {
    const R = resetRun(createRun(), seed, TUNE), bot = createBot('great', seed);
    while (R.car.st === ST_RUN && R.car.t < 120 * TICK_HZ) tick(R, bot.held(R));
    const r = resultOf(R), log = logOf(R), v = replay(seed, log, TUNE, createRun(), r.st === ST_RUN ? R.car.t : 0);
    assert.equal(r.corners, r.road + r.gems, 'one score: the road\'s corners + the gems');
    assert.deepEqual({ ...v }, { ok: true, ...r }, `seed ${seed}: replay = live (${r.road} + ${r.gems})`);
    grabbed += r.gems;
    const o = replay(seed, log, RULE_SETS.v12, createRun(), r.st === ST_RUN ? R.car.t : 0);
    assert.equal(o.gems, 0, 'v12 lays + grabs none'); assert.equal(o.corners, o.road);
  }
  assert.ok(grabbed >= 6, `the great bot grabbed ${grabbed} gems in 4 runs`);
  // the gems ARE in the hash: the same run with its gems taken away (a forged count) is another hash
  const R = resetRun(createRun(), 3, TUNE), bot = createBot('great', 3);
  while (R.car.st === ST_RUN && R.car.gm === 0) tick(R, bot.held(R));
  const h = resultOf(R).hash; R.car.gm = 0;   // (the score kept: only the gems' own fold changes)
  assert.notEqual(resultOf(R).hash, h, 'the gems are folded into the hash');
});

/** moveOf — THE GAP RULE's lanes to move between two free masks (traffic.js's own, written again: the test never trusts the generator) */
function moveOf(a, b) { if (a & b) return 0; let best = 3; for (let i = 0; i < 3; i++) if (a & (1 << i)) for (let k = 0; k < 3; k++) if (b & (1 << k)) best = Math.min(best, Math.abs(i - k)); return best; }

for (const RS of ['v13', 'v14']) test(`${RS} — SMART TRAFFIC — THE FAIRNESS RULES, on every pattern laid (600 stages × 4 roads): never a pair, never two moved rows running, ONE lane over, THE GAP RULE held DURING + AFTER the move, a brake only with its whole drop behind it`, () => {
  let lanes = 0, brakes = 0, rows = 0;
  const DROP = cm(SMART.brakeCm);
  for (let seed = 1; seed <= 150; seed++) for (const from of [3, 9, 15, 26]) {
    const C = createCourse(); resetCourse(C, seed, at(from, RS));
    const seen = new Set();
    for (let k = 0; k < 9000; k += 300) {
      ensure(C, Math.min(k, C.n + 600));
      for (let s = 0; s < 4; s++) {
        const st = C.tsK[s];
        if (st < 0 || seen.has(st)) continue;
        seen.add(st);
        const base = s * TRAFFIC_MAX, n = C.tsN[s], dv = C.tsP[s] - C.tsV[s], R = [];
        for (let j = 0; j < n; j++) { const o = C.tco[base + j]; if (R.length && R[R.length - 1].o === o) { R[R.length - 1].m |= 1 << (C.tcl[base + j] + 1); R[R.length - 1].j.push(j); } else R.push({ o, m: 1 << (C.tcl[base + j] + 1), j: [j] }); }
        const HL = r => Math.max(...r.j.map(j => KL[C.tko[base + j]])), need = (p, q, fp, fq) => HL(p) + HL(q) + PL + PL + dv * (TRAFFIC.swBase7 + TRAFFIC.swLane7 * moveOf(fp, fq));
        rows += R.length;
        for (let q = 0; q < R.length; q++) {
          const r = R[q], moved = r.j.filter(j => C.tbh[base + j]);
          if (!moved.length) continue;
          assert.equal(r.j.length, 1, 'never a pair\'s car');
          for (const nb of [q - 1, q + 1]) if (nb >= 0 && nb < R.length) assert.ok(!R[nb].j.some(j => C.tbh[base + j]), 'never two moved rows running');
          const j = r.j[0], id = base + j, c = C.tcl[id];
          if (C.tbh[id] === 2) {
            brakes++;
            assert.equal(C.tko[id], K_SEMI, 'THE BRAKE is a semi\'s');
            if (q > 0) assert.ok(r.o - DROP - R[q - 1].o >= need(R[q - 1], r, 7 & ~R[q - 1].m, 7 & ~r.m), `stage ${st}: the gap behind the braking semi holds its whole drop`);
            continue;
          }
          lanes++;
          const to = C.tbl[id];
          assert.ok(C.tko[id] !== K_SEMI && Math.abs(to - c) === 1, 'THE LANE CHANGE: a car (never a semi), ONE lane over');
          const cross = 7 & ~((1 << (c + 1)) | (1 << (to + 1))), after = 7 & ~(1 << (to + 1));
          for (const f of [cross, after]) {
            if (q > 0) assert.ok(r.o - R[q - 1].o >= need(R[q - 1], r, 7 & ~R[q - 1].m, f), `stage ${st}: THE GAP RULE to the row before, ${f === cross ? 'DURING' : 'AFTER'} the move`);
            if (q + 1 < R.length) assert.ok(R[q + 1].o - r.o >= need(r, R[q + 1], f, 7 & ~R[q + 1].m), `stage ${st}: THE GAP RULE to the row after, ${f === cross ? 'DURING' : 'AFTER'} the move`);
            assert.ok(f !== 0, 'a lane is always open');
          }
        }
      }
    }
  }
  assert.ok(lanes > (RS === 'v14' ? 900 : 300) && brakes > (RS === 'v14' ? 450 : 150), `${RS} moves laid: ${lanes} lane changes · ${brakes} brakes (of ${rows} rows)`);
  console.log(`  laid: ${lanes} lane changes · ${brakes} brakes in ${rows} rows`);
});

for (const RS of ['v13', 'v14']) test(`${RS} — SMART TRAFFIC — ON THE ROAD: a move starts only for a car ON the road, WHOLE on the picture, ≥ 1 s before it moves — and is over while the car is still ahead of your nose`, () => {
  let started = 0, done = 0;
  const WHOLE = (CAR_FAR[0] - CAR_FAR[1]) * FP;
  assert.equal(CAR_FAR[0] - CAR_FAR[1], 56, 'U4 — THE TRAP: the fade may move, the 56 m is a RULE (when a car may signal): another number = other runs');
  for (let seed = 1; seed <= 32; seed++) {
    const from = [3, 8, 14, 20][seed % 4], R = resetRun(createRun(), seed, at(from, RS)), bot = createBot('ace', seed, { lite: true }), K = R.car, C = R.course;
    const watch = new Map();
    while (K.st === ST_RUN && K.t < 150 * TICK_HZ) {
      const before = new Int32Array(C.tbt);
      tick(R, bot.held(R));
      for (let id = 0; id < 4 * TRAFFIC_MAX; id++) {
        if (C.tbt[id] < 0 || before[id] >= 0) continue;
        if (C.tbt[id] !== K.t) continue;   // (a slot reused for a new stage carries the old tick: only a start THIS tick)
        const s = Math.floor(id / TRAFFIC_MAX), j = id - s * TRAFFIC_MAX, a = carAlong(C, s, j, K.t), k = C.tck[id];
        started++;
        assert.equal(C.tlv[id], 1, 'THE SEE LINE put it on the road');
        assert.ok(a >= 0, 'on the road');
        const centre = a - (K.al), gap = a - KL[k] - K.al - PL;
        assert.ok(centre <= WHOLE + FP, `whole on the picture: its centre ${(centre / FP).toFixed(1)} m from yours`);
        assert.ok(gap > (C.tsP[s] - C.tsV[s]) * (SMART.warn + (C.tbh[id] === 1 ? SMART.move : 0)), `room for the warning + the move: ${(gap / FP).toFixed(1)} m`);
        watch.set(id, { end: K.t + SMART.warn + SMART.move, s, j, k });
      }
      for (const [id, w] of watch) if (K.t === w.end) { watch.delete(id); const a = carAlong(C, w.s, w.j, K.t); if (a >= 0 && C.tbh[id] === 1) { done++; assert.ok(a - KL[w.k] > K.al + PL, `the lane change is over before your nose reaches its rear (${((a - KL[w.k] - K.al - PL) / FP).toFixed(1)} m)`); } }
    }
  }
  assert.ok(started >= 60 && done >= 20, `moves started ${started} · lane changes checked at their end ${done}`);
  console.log(`  on the road: ${started} moves started · ${done} lane changes over ahead of you`);
});
