// SIDEWAYS P1 + P2A + P2B + P3A — THE SEED SWEEP, part 3 of 4 (seeds 181 … 270 — tests/fixtures/sideways-seeds.mjs; docs/sideways.md "THE PROOFS"): 360 seeds
// across the four files (216 driven by THE ACE; TWO THUMBS (the only steering since P3A) × every stage of THE STAGES — the retuned road: S-bends, hairpins, the narrower deck) — every run's log replays to the same tick · corners · perfects · hash,
// and THE ACE is never out: no corner of the road is impossible.
import test from 'node:test';
import assert from 'node:assert/strict';
import { sweep } from './fixtures/sideways-seeds.mjs';

test('SIDEWAYS: seeds 181 … 270 — replay = live on every run; THE ACE never meets an impossible corner', () => {
  const r = sweep(181, 271);
  assert.equal(r.runs, 90);
  assert.ok(r.gears >= 30 && r.perfects > r.corners / 4 && r.perfects < r.corners, `TWO THUMBS (the only steering): ${r.gears} GEAR UPs crossed, ${r.perfects} of ${r.corners} corners PERFECT`);
  assert.deepEqual(r.bad, [], 'a seed whose replay left the live run');
  assert.deepEqual(r.aceOut, [], 'THE ACE off the road (seed@tick): an impossible corner, or a curve the tuning broke');
  if (r.escaped.length) console.log(`  THE ACE out with a NAMED ESCAPE (P4C's standard — a way through exists): ${r.escaped.join(' · ')}`);
  assert.ok(r.ticks > 90 * 1100 && r.corners > 600 && r.out >= 3, `real runs: ${r.ticks} ticks, ${r.corners} corners, ${r.out} ended off the road (the skills)`);
});
