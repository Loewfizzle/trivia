// THE DAILIES — BUG HUNT (Dec 21 2026): YESTERDAY's run of a daily that is NOT on today's list (a pair takes turns every day) — COAST CLEAR's run,
// left at 3:58 am and still open on the server, was dropped by the phone: no ticket, the RESUME chip cleared itself, the result lost. PURE
// (js/daily/today-logic.js#chipState + #strayRun); the server's half: tests/integration/daily-turn.test.mjs. Fixed day keys.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chipState, strayRun, dockState, sweepState } from '../js/daily/today-logic.js';

const TUE = 'd20261222', WED = 'd20261223';
const t = { day: WED, dailies: [{ id: 'password' }, { id: 'glow' }], mine: {}, started: { coastclear: true }, startedDay: { coastclear: TUE } };
const phone = day => id => (id === 'coastclear' ? day : null);

test('THE RESUME CHIP: a run held on yesterday\'s game of the pair is offered while the SERVER says it is in flight on that day; else the hold is dropped', () => {
  assert.equal(chipState(t, { id: 'coastclear', day: TUE }), 'show');
  assert.equal(chipState({ ...t, started: {}, startedDay: {} }, { id: 'coastclear', day: TUE }), 'drop', 'scored / gone');
  assert.equal(chipState(t, { id: 'coastclear', day: 'd20261220' }), 'drop', 'another day\'s hold');
  assert.equal(chipState(t, { id: 'coastclear', day: null }), 'drop');
});
test('A STRAY RUN (closed or refreshed, no hold): offered only on the phone that remembers that very day; never one that has a ticket today', () => {
  assert.deepEqual(strayRun(t, phone(TUE)), { id: 'coastclear', day: TUE });
  assert.equal(chipState(t, strayRun(t, phone(TUE))), 'show');
  assert.equal(strayRun(t, phone(null)), null, 'another phone of the same player: its start would be refused');
  assert.equal(strayRun(t, phone('d20261220')), null);
  assert.equal(strayRun({ ...t, startedDay: { password: TUE } }, () => TUE), null, 'its ticket says RESUME');
  for (const x of [null, {}, { dailies: [] }, { ...t, startedDay: undefined }]) assert.equal(strayRun(x, phone(TUE)), null);
});
test('… and it never touches today\'s count, the dock\'s dot or THE GAUNTLET\'s meter', () => {
  assert.equal(dockState(t).left, 2); assert.equal(sweepState(t).of, 2);
  assert.equal(dockState({ ...t, mine: { password: 4, glow: 9 } }).state, 'done');
});
