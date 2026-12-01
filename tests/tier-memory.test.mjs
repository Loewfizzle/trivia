// THE BOOT CLEANUP (the owner, Dec 1 2026) — ONE BAD LOAD NEVER LOCKS A LOW TIER FOR LONG: a remembered step holds to the next 4 am day turn (fixed clocks);
// a stall with a known cause that isn't the phone's speed never counts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { tierHeld, stallCause, RETURN_MS, BUILD_MS } from '../js/core/harbor-tiers.js';

const at = iso => Date.parse(iso);
test('a remembered step holds until the next 4 am Eastern — never 14 days, never past the turn', () => {
  const m = { t: 1, at: at('2026-11-30T20:49:00-05:00'), why: 'a 1603 ms frame after the reveal' };
  assert.equal(tierHeld(m, at('2026-11-30T20:49:30-05:00')), m);
  assert.equal(tierHeld(m, at('2026-12-01T03:59:59-05:00')), m, 'the same night, 3:59 am');
  assert.equal(tierHeld(m, at('2026-12-01T04:00:01-05:00')), null, '4:00 am: its own tier again');
  assert.equal(tierHeld(m, at('2026-12-05T12:00:00-05:00')), null);
  // a record from just after the turn holds the whole day
  const n = { t: 0, at: at('2026-12-01T04:05:00-05:00') };
  assert.equal(tierHeld(n, at('2026-12-02T03:30:00-05:00')), n); assert.equal(tierHeld(n, at('2026-12-02T04:00:00-05:00')), null);
  // junk, a clock set back
  for (const bad of [null, {}, { t: 3, at: 1 }, { t: 1 }, { t: '1', at: at('2026-12-01T10:00:00-05:00') }, { t: 1, at: at('2026-12-03T10:00:00-05:00') }]) assert.equal(tierHeld(bad, at('2026-12-01T10:30:00-05:00')), null);
});
test('a known cause never counts: a return, a show starting, a re-fit, the phone holding the frames; a plain slow frame does', () => {
  const plain = { sinceReturn: 1e9, show: false, build: 1e9, free: false };
  assert.equal(stallCause(plain), '');
  assert.match(stallCause({ ...plain, sinceReturn: RETURN_MS - 1 }), /return/);
  assert.match(stallCause({ ...plain, show: true }), /sky show/);
  assert.match(stallCause({ ...plain, build: BUILD_MS - 1 }), /re-fit/); assert.match(stallCause({ ...plain, build: -300 }), /re-fit/);
  assert.match(stallCause({ ...plain, free: true }), /held the frames/);
});
