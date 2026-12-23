// PHONE BEHAVIOUR — BUG HUNT (Dec 23 2026 — docs/games/passes/phone-bug-hunt.md): THE START KEY on the phone (js/daily/again.js) — kept until a START is
// ANSWERED, counted ask by ask — its rules on the server (api/_lib/start-ask.js, PURE), and the screen kept on in EVERY try of a daily (js/screens/daily.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const box = new Map(); globalThis.localStorage = { getItem: k => (box.has(k) ? box.get(k) : null), setItem: (k, v) => box.set(k, String(v)), removeItem: k => box.delete(k) };
globalThis.addEventListener = globalThis.addEventListener || (() => {}); globalThis.removeEventListener = globalThis.removeEventListener || (() => {});
globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {} };
const A = await import('../js/daily/again.js'), { keyOf, askOf, againOf, MAX_AGAIN } = await import('../api/_lib/start-ask.js');
const T = 1_000_000_000_000, id = k => k.split('.')[0], nth = k => Number(k.split('.')[1]);
const LOST = { status: 0, code: 'offline' };

test('one START, one key — every ask of it counted, after a reload too; another game, another key', () => {
  const a = A.startKey('highrise', T), b = A.startKey('highrise', T + 1000);
  assert.equal(id(a), id(b)); assert.deepEqual([nth(a), nth(b)], [1, 2]); assert.deepEqual(keyOf(a), { k: id(a), n: 1 });
  assert.notEqual(id(A.startKey('jaywalk', T + 2000)), id(a)); A.startHeard();
});
test('THE CARD SAID COULDN’T START (three asks lost): the key stays — the next tap is the same START; an answer or a real refusal ends it', () => {
  const a = A.startKey('highrise', T); A.startHeard(LOST); assert.equal(id(A.startKey('highrise', T + 60_000)), id(a));
  A.startHeard({ status: 409, code: 'busy' }); assert.equal(id(A.startKey('highrise', T + 61_000)), id(a));
  A.startHeard({ status: 409, code: 'no_tries' }); const b = A.startKey('highrise', T + 62_000); assert.notEqual(id(b), id(a)); assert.equal(nth(b), 1);
  A.startHeard(); assert.notEqual(id(A.startKey('highrise', T + 63_000)), id(b)); A.startHeard();
});
test('a way back asked again after more than ten minutes away is still the same way back', () => {
  const a = A.startKey('highrise', T), b = A.startKey('highrise', T + 11 * 60_000); assert.equal(id(a), id(b)); A.startHeard();
  const ask = A.wayKey('sideways', T), k1 = ask(); A.startHeard(); const k2 = ask(); assert.equal(id(k1), id(k2)); assert.equal(nth(k2), nth(k1) + 1, 'SIDEWAYS: an answer too late for its count, asked anew'); A.startHeard();
});
test('the server: an older ask moves nothing · before the GO free · after it MAX_AGAIN a run', () => {
  const leg = { k: 'samekey00001', kn: 2, go: T }, K = n => ({ k: 'samekey00001', n });
  assert.equal(askOf(leg, K(1), { now: T - 1 }), 'late'); assert.equal(askOf(leg, K(2), { now: T - 1 }), 'late'); assert.equal(askOf(leg, K(3), { now: T - 1, kr: 99 }), 'again');
  assert.equal(askOf(leg, K(3), { now: T + 1, kr: MAX_AGAIN - 1 }), 'again'); assert.equal(askOf(leg, K(3), { now: T + 1, kr: MAX_AGAIN }), null);
  assert.equal(askOf(leg, { k: 'otherkey0001', n: 9 }, { now: T }), null); assert.equal(askOf(leg, null, { now: T }), null);
  assert.deepEqual(againOf(leg, T - 1, 1), {}); assert.deepEqual(againOf(leg, T + 1, 1), { kr: 2 });
  for (const bad of ['', 'short', 'UPPERCASE1', 'samekey00001.x', 7, null]) assert.equal(keyOf(bad), null);
});
test('ASKED AGAIN: only what may still be answered — a 422 is an answer', async () => {
  let n = 0; await assert.rejects(A.again(async () => { n++; throw { status: 422, code: 'refused' }; })); assert.equal(n, 1);
  n = 0; assert.equal(await A.again(async () => { if (++n < 2) throw LOST; return 'ok'; }), 'ok');
});
test('EVERY TRY keeps the screen on: START on a try after the first answers the day\'s score so far as `done`; an answer after the screen is left touches nothing', () => {
  const line = /w\.start = async \(\) => \{(.*?)return r; \};/s.exec(readFileSync(new URL('../js/screens/daily.js', import.meta.url), 'utf8'))[1];
  const awakeAfter = (r, gone = false) => { const calls = []; new Function('j', 'awake', 'gone', 'id', 'markStarted', `let day = null, done = false; return (async () => {${line} })();`)({ start: async () => r }, v => calls.push(v), gone, 'jaywalk', () => {}); return new Promise(res => setTimeout(() => res(calls), 0)); };
  return (async () => {
    assert.deepEqual(await awakeAfter({ done: null, run: { path: 'p' } }), [true]); assert.deepEqual(await awakeAfter({ done: null, run: null }), [true], 'THE PASSWORD: no path of its own');
    assert.deepEqual(await awakeAfter({ done: 1234, run: { path: 'p' } }), [true], 'try 2'); assert.deepEqual(await awakeAfter({ done: 1234, run: null }), [false]); assert.deepEqual(await awakeAfter({ done: null, run: null, ended: 'hold' }), [false]);
    assert.deepEqual(await awakeAfter({ done: 1234, run: null }, true), [], 'the screen is gone');
  })();
});
