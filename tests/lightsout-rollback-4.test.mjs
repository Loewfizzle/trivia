// LIGHTS OUT P2 — THE ROLLBACK SWEEP, part 4 of 4 (seeds 1501 … 2000 — tests/fixtures/lightsout-rollback.mjs; docs/lightsout.md "ROLLBACK"):
// 2,000 seeds × WHOLE runs across the four files. Each run's recorded log is played by PLAIN lockstep, and by a ROLLBACK lockstep that
// hears it late (every chunk 0 … 3 ticks late, 12 in 1,000 a SPIKE of 4 … window + 12 ticks; delay 1 / 2 / 3 by seed): the confirmed world ends
// on the SAME final hash with the SAME hash log, the picture never runs past the window, and (1 seed in 10) the picture equals a full
// re-run from the confirmed world after EVERY predict.
import test from 'node:test';
import assert from 'node:assert/strict';
import { sweepRollback } from './fixtures/lightsout-rollback.mjs';
import { NET } from '../js/games/lightsout/tuning.js';

test('LIGHTS OUT ROLLBACK: seeds 1501 … 2000 — rollback ends on plain lockstep\'s final hash, every seed', () => {
  const r = sweepRollback(1501, 2000 + 1);
  assert.equal(r.runs, 500);
  assert.deepEqual(r.bad, [], 'a seed whose rollback run left plain lockstep');
  assert.ok(r.rollbacks > 5000 && r.deepest === NET.rollback && r.ahead === NET.rollback, `wrong guesses were really rolled back: ${r.rollbacks} rollbacks, the deepest ${r.deepest}, the picture up to ${r.ahead} ticks ahead`);
  assert.ok(r.froze > 0, `… and a spike past the window froze the picture (${r.froze} clock ticks): the old STALL rule, never an unbounded run ahead`);
});
