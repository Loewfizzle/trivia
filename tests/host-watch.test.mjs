// THE HOST WATCH (tests/integration/kit/host-watch.mjs — docs/testing.md "WHO TOOK THE ROOM"): a room may change hands in e2e-presence only after a
// MEASURED silence of 10 s or more; any change without one is red. The heartbeat's own stamps, no clock of the test's.
import test from 'node:test';
import assert from 'node:assert/strict';
import { gapsOf, slowOf, verdict, SILENT_MS } from './integration/kit/host-watch.mjs';
import { HOST_TIMEOUT_MS } from '../js/config.js';

const b = (host, beat) => ({ host, beat });
const name = u => ({ a: 'ALICE', b: 'BOB' })[u];

test('the limit is the game\'s own: a host may be replaced after 10 s of silence', () => { assert.equal(SILENT_MS, HOST_TIMEOUT_MS); assert.equal(SILENT_MS, 10_000); });

test('an even heartbeat: the longest gap, nobody took the room', () => {
  const R = gapsOf([b('a', 1000), b('a', 3000), b('a', 3000), b('a', 5400), b('a', 7400)]); assert.deepEqual(R, { gaps: { a: 2400 }, changes: [] }); assert.deepEqual(verdict(R, name), { ok: true, why: 'nobody took the room' });
  assert.equal(verdict(gapsOf([b('a', 1000), b('a', 13_000)])).ok, true, 'a long silence nobody used is no fault');
});

test('the long silences are listed with where the room was', () => {
  const s = (host, beat, status, t) => ({ host, beat, status, t }); assert.deepEqual(slowOf([s('a', 0, 'lobby', 50), s('a', 2000, 'lobby', 2050), s('a', 2000, 'playing', 2100), s('a', 8000, 'playing', 8050)]), [{ host: 'a', silent: 6000, status: 'playing → playing', t: 8000 }]);
});

test('a change after a measured silence is allowed and names it; one after less is red, and so is one nobody could measure', () => {
  // the claim: hostId first, the old beat still there; the new host's beat a moment later
  const late = gapsOf([b('a', 1000), b('a', 3000), b('b', 3000), b('b', 17_200), b('b', 19_200)]); assert.deepEqual(late.changes, [{ from: 'a', to: 'b', silent: 14_200, at: 17_200 }]); assert.equal(late.gaps.a, 14_200);
  assert.deepEqual(verdict(late, name), { ok: true, why: 'BOB took it from ALICE after 14.2 s without a heartbeat' });
  const early = gapsOf([b('a', 1000), b('a', 3000), b('b', 7000)]); assert.deepEqual(verdict(early, name), { ok: false, why: 'BOB took the room from ALICE after only 4.0 s of silence' });
  assert.equal(verdict(gapsOf([b('a', 1000), b('b', 10_999)])).ok, false); assert.equal(verdict(gapsOf([b('a', 1000), b('b', 11_000)])).ok, true, 'exactly 10 s');
  const open = gapsOf([b('a', 1000), b('b', 1000)]); assert.equal(verdict(open).ok, false, 'taken, and no beat since: unmeasured');
  const back = gapsOf([b('a', 0), b('b', 14_000), b('b', 16_000), b('a', 18_000)]); assert.equal(back.changes.length, 2); assert.equal(verdict(back).ok, false, 'one good change never covers a bad one');
});
