// LIGHTS OUT P1 — THE SEED SWEEP, part 4 of 4 (seeds 1501 … 2000 — tests/fixtures/lightsout-seeds.mjs; docs/lightsout.md "THE PROOFS"):
// 2,000 seeds × WHOLE runs across the four files — the live engine and a second engine fed only the recorded bytes end on the same hash.
import test from 'node:test';
import assert from 'node:assert/strict';
import { sweep } from './fixtures/lightsout-seeds.mjs';

test('LIGHTS OUT: seeds 1501 … 2000 — every whole run replays to the same hash on a second engine instance', () => {
  const r = sweep(1501, 2001);
  assert.equal(r.runs, 500);
  assert.deepEqual(r.bad, [], 'a seed whose replay left the live run (seed@tick)');
  assert.ok(r.ticks > 500 * 300 && r.top >= 8, `whole runs: ${r.ticks} ticks, the best wave ${r.top}, ${r.capped} at THE CEILING`);
});
