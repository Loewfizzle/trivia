// GLOW WORDS DAILY A — Group 0: a held day /admin REJECTED → the server's reason 'rejected' (api/daily.js `today`, from dly/{g}/{day}/rj/{pid})
// → the ticket's NOT COUNTED TODAY; a held day still waiting keeps YOUR SCORE IS BEING CHECKED; a same-day profile keeps COUNTS FROM TOMORROW.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gatedWhy, ticketState, BEING_CHECKED, NOT_COUNTED, COUNTS_FROM_TOMORROW } from '../js/daily/today-logic.js';

const lineOf = (id, v) => `${v}`;
const base = { day: 'd20261209', mine: { highrise: 5 }, best: {}, place: {} };

test('gatedWhy: the server\'s word — rejected · held · new', () => {
  assert.equal(NOT_COUNTED, 'NOT COUNTED TODAY');
  assert.equal(gatedWhy({ gated: { highrise: 'rejected' } }, 'highrise'), 'rejected');
  assert.equal(gatedWhy({ gated: { highrise: 'held' } }, 'highrise'), 'held');
  assert.equal(gatedWhy({ gated: { highrise: 'new' } }, 'highrise'), 'new');
  assert.equal(gatedWhy({ gated: { highrise: true }, checked: { highrise: true } }, 'highrise'), 'held', 'an old answer');
  assert.equal(gatedWhy({ gated: {} }, 'highrise'), null);
});

test('the ticket: NOT COUNTED TODAY for a rejected day (a one-shot and a tries daily), the others unchanged', () => {
  assert.equal(ticketState({ ...base, gated: { highrise: 'rejected' } }, { id: 'highrise' }, { lineOf }).line.text, NOT_COUNTED);
  assert.equal(ticketState({ ...base, gated: { highrise: 'held' }, checked: { highrise: true } }, { id: 'highrise' }, { lineOf }).line.text, BEING_CHECKED);
  assert.equal(ticketState({ ...base, gated: { highrise: 'new' } }, { id: 'highrise' }, { lineOf }).line.text, COUNTS_FROM_TOMORROW);
  const jw = { ...base, mine: { jaywalk: 9 }, gated: { jaywalk: 'rejected' }, tries: { jaywalk: { left: 0, tries: [{ i: 0, l: 90 }] } } };
  assert.equal(ticketState(jw, { id: 'jaywalk', tries: 3, allDay: true }, { lineOf }).line.text, NOT_COUNTED);
});
