// THE DAILIES — BUG HUNT (Dec 21 2026): a run started at 3:59 am and finished at 4:01 is YESTERDAY's score — js/daily/today.js#markFinished put it on TODAY's
// ticket (ADMITTED, no PLAY) until the next `today` answer landed; on a lost signal that could be a long time. The real module, a scripted network
// (every call fails: the lost signal). Fixed day keys.
import { test } from 'node:test';
import assert from 'node:assert/strict';
const store = { getItem: () => null, setItem() {}, removeItem() {} };
for (const [k, v] of Object.entries({ localStorage: store, sessionStorage: store, location: { search: '', hash: '', hostname: 'localhost', pathname: '/', href: 'http://localhost/', origin: 'http://localhost' }, addEventListener() {}, removeEventListener() {},
  document: { addEventListener() {}, removeEventListener() {}, visibilityState: 'visible', body: { dataset: {} }, documentElement: { dataset: {}, style: {} }, querySelector: () => null } })) if (globalThis[k] === undefined || k.endsWith('Storage')) Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
globalThis.window ||= globalThis;
const later = globalThis.setTimeout;
globalThis.setTimeout = (f, ms, ...a) => { const t = later(f, ms, ...a); if (t && t.unref) t.unref(); return t; };   // (the call's retries never hold the test open)
globalThis.fetch = async () => { throw new Error('no signal'); };
const T = await import('../js/daily/today.js');
const day = 'd20261223', prev = 'd20261222';
const base = () => ({ day, dailies: [{ id: 'password' }, { id: 'glow' }], mine: {}, started: { password: true }, startedDay: { password: prev } });

test('a finish on YESTERDAY\'s day never lands on today\'s ticket: today\'s daily stays to be played, its RESUME gone', () => {
  T.setToday(base());
  T.markFinished('password', 5, { score: 5, day: prev });
  const t = T.todayNow();
  assert.equal((t.mine || {}).password, undefined, 'not today\'s score');
  assert.ok(!(t.started || {}).password, 'yesterday\'s run is over: PLAY, not RESUME');
});
test('… today\'s own finish lands at once, as before (an old answer with no day too)', () => {
  T.setToday(base()); T.markFinished('password', 5, { score: 5, day });
  assert.equal(T.todayNow().mine.password, 5);
  T.setToday(base()); T.markFinished('glow', 9, { score: 9 });
  assert.equal(T.todayNow().mine.glow, 9);
});
