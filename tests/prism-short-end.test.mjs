// PRISM DROP — THE LAST SECONDS WITHOUT A SIGNAL (PHONE BEHAVIOUR — BUG HUNT, Dec 23 2026): the end screen says the score that counted when the server's
// copy of the board is behind what the phone showed — and nothing when they agree. (The whole story in a browser: e2e-phone-solo.mjs end-prism.)
import test from 'node:test';
import assert from 'node:assert/strict';
import { shortOf } from '../js/games/prism/logic.js';

test('the line names what counted, only when the server has less', () => {
  assert.equal(shortOf(7178, { sc: 6500 }), '6,500 COUNTED — NO SIGNAL AT THE END');
  assert.equal(shortOf(480, { sc: 0 }), '0 COUNTED — NO SIGNAL AT THE END');
  assert.equal(shortOf(6500, { sc: 6500 }), '');
  assert.equal(shortOf(6400, { sc: 6500 }), '');
  assert.equal(shortOf(6500, null), '');      // (no copy of the board: nothing is claimed)
  assert.equal(shortOf(6500, {}), '');
  assert.equal(shortOf(0, { sc: 0 }), '');
});
