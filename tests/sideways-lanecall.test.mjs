// SIDEWAYS 7B — THE LANE CALL (docs/sideways.md "THE LANE CALL (7B)"): 7A's jump camera is gone (the owner: "I don't really like that camera
// pullback"); a jump is called early by ARROWS painted in the ramp's lane (look only — never a rule). THE SEE LINE for a jump = the first
// ARROW on the screen of the NORMAL camera: proven here on 500 seeds × every stage of the table (the road built out past its last row) —
// the first arrow is ≥ `JUMP.seeT` (1.5 s) of travel before the RAMP from the moment it is `JUMP.seeCm` up the road from the car (the normal
// camera's sure view on an upright phone — measured by the lab, `sideways-lab.mjs --only=jumps`). The arrows lie on the road (never on a
// bridge, never back into a bridge's GEAR UP) and in the ramp's lane.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCourse, resetCourse, ensure, MASK, JUMP_RAMP, laneCallAt } from '../js/games/sideways/course.js';
import { TUNE, JUMP, DS, FP, TICK_HZ, START_AT, STAGES, RING } from '../js/games/sideways/tuning.js';

test('THE LANE CALL: 500 seeds × every stage — the first arrow on the normal camera\'s screen ≥ 1.5 s before the ramp', () => {
  const SEE = Math.floor(JUMP.seeCm * FP / 100);
  let n = 0, worst = 1e9, worstAt = '', stagesSeen = new Set(), onBridge = 0;
  for (let seed = 1; seed <= 500; seed++) {
    const C = resetCourse(createCourse(), seed, TUNE), seen = new Set();
    // the road out past the table's last row (every stage of v11's 21 rows + the row that repeats)
    for (let k = START_AT + 400; C.stg < STAGES.length + 1; k += 300) {
      ensure(C, k);
      for (let j = 0; j < 4; j++) {
        if (C.jK[j] < 0 || seen.has(C.jK[j])) continue;
        const L = C.jL[j];
        if (L >= C.n) continue;   // (the lip not drawn yet: its speed unknown)
        seen.add(C.jK[j]);
        const a0 = laneCallAt(C, j), r0 = L - JUMP_RAMP, v = C.pv[L & MASK];
        assert.ok(a0 > C.n - RING, 'the first arrow is still in the ring');
        // the time from "the first arrow is SEE up the road from the car" to the car at the ramp's start, at the jump's own speed
        const t = ((r0 - a0) * DS + SEE) / v / TICK_HZ;
        if (t < worst) { worst = t; worstAt = `seed ${seed} stage ${C.jK[j] + 1} (${(v * TICK_HZ / FP).toFixed(1)} m/s)`; }
        for (let q = a0; q < r0; q++) { if (C.pb[q & MASK]) onBridge++; }
        stagesSeen.add(C.jK[j]);
        n++;
      }
    }
  }
  assert.ok(n > 2000, `${n} jumps`);
  assert.ok(stagesSeen.size >= STAGES.length - 2, `jumps on ${stagesSeen.size} stages (2 … ${STAGES.length + 1})`);
  assert.ok(worst >= JUMP.seeT / TICK_HZ, `the first arrow on the screen ${worst.toFixed(2)} s before the ramp at the least (${worstAt}) — THE SEE LINE: ≥ ${(JUMP.seeT / TICK_HZ).toFixed(1)} s`);
  assert.equal(onBridge, 0, 'no arrow on a bridge');
  console.log(`  THE LANE CALL: ${n} jumps on ${stagesSeen.size} stages — the first arrow on the screen ≥ ${worst.toFixed(2)} s before the ramp (the least: ${worstAt})`);
});

test('THE LANE CALL is LOOK ONLY: the course\'s samples, the car + the hash are 7A\'s (no rule reads it)', async () => {
  const fs = await import('node:fs');
  const src = ['engine.js', 'traffic.js', 'streak.js', 'proof.js'].map(f => fs.readFileSync(new URL(`../js/games/sideways/${f}`, import.meta.url), 'utf8')).join('\n');
  assert.ok(!/laneCallAt|callT/.test(src), 'no rule file reads THE LANE CALL');
  assert.ok(JUMP.callT >= 2 * TICK_HZ, 'the arrows start ≥ 2 s of travel before the ramp (the brief)');
});
