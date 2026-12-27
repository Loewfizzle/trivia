// SIDEWAYS P6 — FAIR TRAFFIC (js/games/sideways/traffic.js `fair` — docs/sideways.md "FAIR TRAFFIC"; the players: "cars spawn too close to the
// gates in the later levels — semis spawn directly on top of me"). Proven on the PATTERN itself, every stage of 500 seeds:
//   THE CLEAR STRETCH  a stage's first car's REAR ≥ 2.5 s of TRAVEL at the stage's own speed past its bridge when the pace reaches the bridge's end
//   THE REACTION RULE  (a) the closing speed: a car whose centre is SEE up the road is ≥ 1.5 s of closing from your nose (the longest car counted)
//                      (b) no car ever comes onto the road (its centre passes the anchor) within SEE + its half length of a player on the pace —
//                          or one `ahead` ticks IN FRONT of the pace — or anywhere behind it: zero "spawned on top" cases
//   v6 untouched       a v6 run keeps P4C's pattern (judged by its own table)
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCourse, resetCourse, ensure, MASK } from '../js/games/sideways/course.js';
import { TRAFFIC_SLOTS, TRAFFIC_MAX } from '../js/games/sideways/traffic.js';
import { TUNE, RULE_SETS, STAGES, COL, TRAFFIC, KINDS, CAR_BOX, FP, DS, START_AT, TICK_HZ } from '../js/games/sideways/tuning.js';

const SEEDS = 500, SAMPLES = 26000;
const cm = v => Math.floor(v * FP / 100);
const SEE = cm(TRAFFIC.seeCm), PL = cm(CAR_BOX[0]), KL = KINDS.map(k => cm(k[0]));

/** every stage of a seed's course, read while the ring still holds it: its anchor, pace tick, speeds, cars — + the pace tick of every sample */
function stagesOf(seed, T = TUNE) {
  const C = createCourse(); resetCourse(C, seed, T);
  const out = [], seen = new Set(), paceAt = new Float64Array(SAMPLES + 2000);
  let pace = 0, k = 0;
  const pacer = upTo => { for (; k <= upTo && k < C.n; k++) { paceAt[k] = pace / 4096; if (k >= START_AT && C.pv[k & MASK] > 0) pace += Math.floor(DS * 4096 / C.pv[k & MASK]); } };
  for (let n = START_AT + 600; n <= SAMPLES; n += 300) {
    ensure(C, n); pacer(C.n - 1);
    for (let s = 0; s < TRAFFIC_SLOTS; s++) {
      if (C.tsK[s] < 0) continue;
      const key = `${C.tsK[s]}:${C.tsA[s]}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const cars = [];
      for (let j = 0; j < C.tsN[s]; j++) cars.push({ o: C.tco[s * TRAFFIC_MAX + j], kind: C.tck[s * TRAFFIC_MAX + j] });
      out.push({ stage: C.tsK[s], A: C.tsA[s], tT: C.tsT[s], V: C.tsV[s], vp: C.tsP[s], cars });
    }
  }
  return { out, paceAt, n: k };
}
/** the sample a car on the pace, `ahead` ticks in front of it, is at on tick t (the pace clock's own samples) */
function paceSample(paceAt, n, t) { let lo = 0, hi = n - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (paceAt[m] <= t) lo = m; else hi = m - 1; } return lo; }

test('THE TABLE: v7 = FAIR (the clear stretch + the reaction rule) · v6 keeps P4C\'s rules (fair 0) — a run is judged by its own', () => {
  assert.equal(TUNE.fair, 1); assert.equal(TUNE.v, 15); assert.equal(RULE_SETS.v15, TUNE); assert.equal(RULE_SETS.v14.touch, 0); assert.equal(RULE_SETS.v13.fair, 1); assert.equal(RULE_SETS.v12.fair, 1); assert.equal(RULE_SETS.v11.fair, 1); assert.equal(RULE_SETS.v10.fair, 1); assert.equal(RULE_SETS.v9.fair, 1); assert.equal(RULE_SETS.v8.fair, 1); assert.equal(RULE_SETS.v7.fair, 1, 'P6B: v7 keeps FAIR TRAFFIC — v8 = v7 + THE SEE LINE');
  assert.equal(RULE_SETS.v6.fair, 0); assert.equal(RULE_SETS.v6.v, 6);
  assert.equal(TRAFFIC.clear, 150, '2.5 s of travel'); assert.equal(TRAFFIC.react, 90, '1.5 s to react');
});

test(`THE CLEAR STRETCH + THE REACTION RULE on ${SEEDS} seeds × every stage: no car comes on within SEE of a player, every car seen ≥ 1.5 s ahead, the first car ≥ 2.5 s of travel past the bridge`, () => {
  let stages = 0, cars = 0, worstClear = 1e9, worstEntry = 1e9, worstReact = 1e9, onTop = 0;
  const perStage = new Map();
  for (let seed = 1; seed <= SEEDS; seed++) {
    const { out, paceAt, n } = stagesOf(seed);
    for (const st of out) {
      if (!st.cars.length) continue;
      stages++;
      const A = st.A * DS, dv = st.vp - st.V, lead = st.stage === 0 && st.tT === 0 ? TUNE.open * FP : 0;
      // (a) THE REACTION RULE's closing speed: SEE − the longest car's half length − yours, at the closing speed ≥ react ticks
      const react = Math.floor((SEE - Math.max(...KL) - PL) / dv);
      if (react < worstReact) worstReact = react;
      assert.ok(react >= TRAFFIC.react, `seed ${seed} stage ${st.stage + 1}: a car at SEE is ${react} ticks of closing away (< ${TRAFFIC.react})`);
      let first = null;
      for (const c of st.cars) {
        if (c.kind < 0) continue;
        cars++;
        if (!first || c.o < first.o) first = c;
        if (lead) continue;   // (the run's start: the cars are already on the road at tick 0, far up it — THE CLEAR STRETCH below)
        // (b) ENTRY: the car's centre passes the anchor at tick tT − o / V — where is a player on the pace, `ahead` ticks in front of it?
        const te = st.tT - c.o / st.V, at = paceSample(paceAt, n, te + TRAFFIC.ahead) * DS, gap = A - at - KL[c.kind];
        if (gap < SEE) onTop++;
        if (gap < worstEntry) worstEntry = gap;
      }
      if (first) {
        const rear = first.o - KL[first.kind] - lead, need = st.vp * TRAFFIC.clear;
        const sec = rear / st.vp / TICK_HZ;
        if (sec < worstClear) worstClear = sec;
        assert.ok(rear >= need, `seed ${seed} stage ${st.stage + 1}: the first car's rear ${(rear / FP).toFixed(1)} m past the bridge (< ${(need / FP).toFixed(1)} m = 2.5 s of travel)`);
        const k = st.stage, p = perStage.get(k) || { n: 0, min: 1e9 };
        p.n++; if (sec < p.min) p.min = sec; perStage.set(k, p);
      }
    }
  }
  assert.equal(onTop, 0, `no car ever comes onto the road within SEE of a player (${onTop})`);
  assert.ok(stages > SEEDS * 6, `every stage checked (${stages} stages with cars, ${cars} cars)`);
  const tab = [...perStage.entries()].sort((a, b) => a[0] - b[0]).map(([k, p]) => `stage ${k + 1}: ${p.min.toFixed(2)} s`).join(' · ');
  console.log(`  FAIR TRAFFIC — ${stages} stages · ${cars} cars: the first car's rear ≥ ${worstClear.toFixed(2)} s of travel past the bridge (${tab}) · the closest entry ${(worstEntry / FP).toFixed(1)} m behind the anchor (SEE ${TRAFFIC.seeCm / 100} m) · a car at SEE ≥ ${(worstReact / TICK_HZ).toFixed(2)} s of closing`);
});

test('v6 KEEPS ITS OWN PATTERN (an old run is judged by P4C\'s rules): the first car at 3 s of closing, not the clear stretch', () => {
  const { out } = stagesOf(3, RULE_SETS.v6);
  const st = out.find(s => s.stage >= 3 && s.cars.length);
  const first = st.cars.reduce((a, c) => (c.kind >= 0 && (!a || c.o < a.o) ? c : a), null);
  const dv = st.vp - st.V;
  assert.equal(first.o, dv * TRAFFIC.first, 'v6: the first car at `first` ticks of closing (P4C)');
  assert.equal(st.V, Math.floor(st.vp * RULE_SETS.v6.stages[Math.min(st.stage, RULE_SETS.v6.stages.length - 1)][COL.tf] / 100), 'v6: the stage\'s own speed share');
});

test('v7: a few cars from STAGE 1 (the outer lanes) · the middle lane from stage 3 · the pairs a stage sooner (stage 3)', () => {
  assert.ok(STAGES[0][COL.tg] > 0, 'stage 1 has traffic');
  assert.equal(STAGES[0][COL.tp], 0, 'stage 1: no pairs');
  assert.equal(TRAFFIC.midFrom7, 2);
  assert.ok(STAGES[2][COL.tp] > 0 && RULE_SETS.v6.stages[2][COL.tp] === 0, 'the pairs from stage 3 (v6: stage 4)');
  let mid1 = 0, mid3 = 0, s1 = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const C = createCourse(); resetCourse(C, seed);
    ensure(C, START_AT + 400);
    for (let j = 0; j < C.tsN[0]; j++) { if (C.tck[j] < 0) continue; s1++; if (C.tcl[j] === 0) mid1++; }
    for (let n = 600, got = false; n < 12000 && !got; n += 300) {
      ensure(C, n);
      for (let s = 0; s < TRAFFIC_SLOTS; s++) if (C.tsK[s] === 2) { got = true; for (let j = 0; j < C.tsN[s]; j++) if (C.tcl[s * TRAFFIC_MAX + j] === 0 && C.tck[s * TRAFFIC_MAX + j] >= 0) mid3++; }
    }
  }
  assert.ok(s1 > 0 && mid1 === 0, `stage 1: ${s1} cars, never the middle lane`);
  assert.ok(mid3 > 0, `stage 3 uses the middle lane (${mid3})`);
});
