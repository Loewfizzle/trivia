// THE FRIENDS FIX (Nov 29) — /admin → Friends → WHY ISN'T A FRIEND ON MY TABLE: the reason step (api/_lib/table-why.js — PURE)
import test from 'node:test';
import assert from 'node:assert/strict';
import { tableWhy } from '../api/_lib/table-why.js';

const F = (o = {}) => ({ mine: true, theirs: true, asked: null, over: false, gone: false, hidden: false, v: 146, rows: { all: 146, week: 146 }, sortV: 146, held: false, plays: 5, min: 3, twin: null, ...o });
const why = o => tableWhy(F(o)).why, words = o => tableWhy(F(o)).words.join(' · ');

test('on the table: one line; what is odd about it named after it', () => {
  assert.deepEqual(tableWhy(F()), { on: true, why: 'on', words: ['ON YOUR TABLE'] });
  assert.match(words({ theirs: false }), /^ON YOUR TABLE · ONE SIDE ONLY/);
  assert.match(words({ rows: { all: 120, week: null } }), /DIFFERENT NUMBER/);
  assert.match(words({ rows: { all: null, week: null }, plays: 2 }), /2 OF 3 COUNTED PLAYS/);
  assert.match(words({ twin: 'ab12cd' }), /ALSO ON THE BOARD: ANOTHER ACCOUNT WITH THIS NAME \(ab12cd\)/);
});
test('not on it: the exact reason, the reason first', () => {
  const none = { v: null, rows: { all: null, week: null }, sortV: null };
  assert.equal(why(none), 'none');
  assert.equal(why({ v: null, sortV: null }), 'missing');
  assert.match(words({ v: null, sortV: null, rows: { all: null, week: 146 } }), /^THE BOARD HAS A ROW \(THIS WEEK\), THE STORED BEST IS MISSING/);
  assert.equal(why({ ...none, held: true }), 'held');
  assert.equal(why({ ...none, twin: 'ab12cd' }), 'twin');
  assert.equal(why({ hidden: true }), 'hidden');
  assert.equal(why({ gone: true }), 'gone');
  assert.equal(why({ over: true }), 'over');
  assert.equal(why({ v: '146' }), 'shape');
  assert.equal(why({ mine: false }), 'one-side');
  assert.match(words({ mine: false, theirs: false, asked: 'in' }), /THEY ASKED YOU/);
  assert.match(words({ mine: false, theirs: false, asked: 'out' }), /YOU ASKED THEM/);
  assert.match(words({ ...none, theirs: false }), /NO BEST STORED FOR THIS BOARD · ONE SIDE ONLY/);
});
