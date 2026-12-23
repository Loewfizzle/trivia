// XP, LEVELS + ACCOUNTS — BUG HUNT (Dec 22 2026): an answer about an OLDER match (its report waited, or another phone's was counted first) never takes the
// phone's own card back to the numbers of that moment. js/profile/me.js#applyOutcome itself, on a stand-in localStorage.
import test from 'node:test';
import assert from 'node:assert/strict';
const LS = new Map();
globalThis.localStorage = { getItem: k => (LS.has(k) ? LS.get(k) : null), setItem: (k, v) => LS.set(k, String(v)), removeItem: k => LS.delete(k), get length() { return LS.size; }, key: i => [...LS.keys()][i] };
globalThis.sessionStorage = globalThis.localStorage;
globalThis.location = { search: '', href: 'http://localhost/', hostname: 'localhost', pathname: '/' };
globalThis.window = Object.assign(new EventTarget(), { location: globalThis.location, matchMedia: () => ({ matches: false, addEventListener() {} }) });
globalThis.document = Object.assign(new EventTarget(), { visibilityState: 'visible', documentElement: { style: {} }, body: null, createElement: () => ({ style: {}, classList: { add() {} } }), querySelector: () => null });

test('A LATE ANSWER about an older match: the card on this phone keeps its newest XP, level and count', async () => {
  const { applyOutcome } = await import('../js/profile/me.js'), { saveMe, loadMe } = await import('../js/identity.js'), { setState } = await import('../js/store.js');
  setState({ uid: 'u1' });
  saveMe({ uid: 'u1', pid: 'p1', profile: { n: 'ANN', x: 300, r: 2, m: 9, l: 4 }, at: 1 });
  applyOutcome({ xp: { from: 100, to: 145, total: 45 }, rk: { from: 0, to: 1 }, played: 5 });
  assert.deepEqual((({ x, r, m }) => ({ x, r, m }))(loadMe().profile), { x: 300, r: 2, m: 9 });
  applyOutcome({ xp: { from: 300, to: 345, total: 45 }, rk: { from: 2, to: 3 }, played: 10 });
  assert.deepEqual((({ x, r, m }) => ({ x, r, m }))(loadMe().profile), { x: 345, r: 3, m: 10 });
});
