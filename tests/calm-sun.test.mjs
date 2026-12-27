// A CALM MORNING — tests/integration/kit/calm-sun.mjs: the load tests' pinned clock never meets the sun's step
import test from 'node:test';
import assert from 'node:assert/strict';
import { calmMorning, stepsIn } from './integration/kit/calm-sun.mjs';
import { easternParts } from '../js/core/week.js';

test('the red of Dec 26: the pinned hour with the real minutes had the sun\'s step 3 s after the reveal', () => {
  assert.equal(stepsIn(Date.parse('2026-12-26T15:41:23Z'), Date.parse('2026-12-26T15:41:28Z')), true);
  assert.equal(stepsIn(Date.parse('2026-12-26T15:41:30Z'), Date.parse('2026-12-26T15:44:00Z')), false);
});
test('every day of two years, at any hour: a whole minute between 10 and 11 am Eastern the same day, no step for three minutes', () => {
  for (let d = 0; d < 730; d++) {
    const now = Date.parse('2026-01-01T00:07:31Z') + d * 86400e3 + (d % 24) * 3600e3, at = calmMorning(now), p = easternParts(at), q = easternParts(now);
    assert.equal(Math.floor(p.h), 10, new Date(now).toISOString()); assert.equal(at % 60000, 0); assert.ok(Math.abs(at - now) < 24 * 3600e3);
    assert.deepEqual([p.y, p.m, p.d], [q.y, q.m, q.d]); assert.equal(stepsIn(at - 10_000, at + 180_000), false);
  }
});
