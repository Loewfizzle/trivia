// LIGHTS OUT P1 — THE SEED SWEEP, part 3 of 4 (seeds 1001 … 1500 — tests/fixtures/lightsout-seeds.mjs; docs/lightsout.md "THE PROOFS"):
// 2,000 seeds across the four files (P4: up to 2.5 minutes each, two in three starting at a later wave — the fixture) — the live engine and
// a second engine fed only the recorded bytes end on the same hash.
import test from 'node:test';
import assert from 'node:assert/strict';
import { sweep } from './fixtures/lightsout-seeds.mjs';

test('LIGHTS OUT: seeds 1001 … 1500 — every run replays to the same hash on a second engine instance', () => {
  const r = sweep(1001, 1501);
  assert.equal(r.runs, 500);
  assert.deepEqual(r.bad, [], 'a seed whose replay left the live run (seed@tick)');
  assert.ok(r.ticks > 500 * 1000 && r.kills > 20000 && r.ended > 50 && r.top >= 11 && r.won > 10 && r.crashed > 50, `real runs: ${r.ticks} ticks, ${r.kills} kills, ${r.ended} came to their own end, the best wave ${r.top}, THE OVERLORD beaten in ${r.won}, THE CRASH in ${r.crashed}`);
});
