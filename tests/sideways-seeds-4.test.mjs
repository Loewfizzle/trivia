// SIDEWAYS P1 + P2A — THE SEED SWEEP, part 4 of 4 (seeds 271 … 360 — tests/fixtures/sideways-seeds.mjs; docs/sideways.md "THE PROOFS"): 360 seeds
// across the four files (216 driven by THE ACE; every STEERING MODE × every stage of THE STAGES) — every run's log replays to the same tick · corners · hash,
// and THE ACE is never out: no corner of the road is impossible.
import test from 'node:test';
import assert from 'node:assert/strict';
import { sweep } from './fixtures/sideways-seeds.mjs';

test('SIDEWAYS: seeds 271 … 360 — replay = live on every run; THE ACE never meets an impossible corner', () => {
  const r = sweep(271, 361);
  assert.equal(r.runs, 90);
  assert.ok(r.modes.every(n => n >= 18) && r.gears >= 30, `every steering mode is driven (road ${r.modes[0]} · split ${r.modes[1]} · next ${r.modes[2]} runs), ${r.gears} GEAR UPs crossed`);
  assert.deepEqual(r.bad, [], 'a seed whose replay left the live run');
  assert.deepEqual(r.aceOut, [], 'THE ACE off the road (seed@tick): an impossible corner, or a curve the tuning broke');
  assert.ok(r.ticks > 90 * 1100 && r.corners > 600 && r.out >= 3, `real runs: ${r.ticks} ticks, ${r.corners} corners, ${r.out} ended off the road (the skills)`);
});
