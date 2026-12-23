// PHONE BEHAVIOUR — BUG HUNT (Dec 23 2026 — docs/games/passes/phone-bug-hunt.md): THE SCREEN STAYS ON — js/wakelock.js itself on a stand-in phone: a request
// that never answers, a lock the phone takes away while the page is up (low battery), one it refuses for a while, and one that is no longer wanted.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
mock.timers.enable({ apis: ['setTimeout', 'Date'] });
const doc = Object.assign(new EventTarget(), { visibilityState: 'visible' });
globalThis.document = doc;
const asks = [];            // every request: { ok(), no(), lock }
class Lock extends EventTarget { released = false; async release() { if (this.released) return; this.released = true; this.dispatchEvent(new Event('release')); } }
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { wakeLock: { request: () => new Promise((res, rej) => { const lock = new Lock(); asks.push({ ok: () => res(lock), no: () => rej(new Error('NotAllowedError')), lock }); }) } } });
const { keepAwake, gameAwake, awakeState } = await import('../js/wakelock.js');
const turn = async () => { for (let i = 0; i < 12; i++) await Promise.resolve(); };
const after = async ms => { for (let t = 0; t < ms; t += 500) { mock.timers.tick(500); await turn(); } };   // (in steps: a timer set by a timer counts from its own moment)
const see = async v => { doc.visibilityState = v; doc.dispatchEvent(new Event('visibilitychange')); await turn(); };
const fresh = async () => { keepAwake(false); gameAwake(null); await turn(); await after(120_000); for (const a of asks) a.no(); await turn(); await after(120_000); asks.length = 0; doc.visibilityState = 'visible'; };

test('the plain case: asked once, held, taken back after a lock of the phone, given up when the game ends', async () => {
  await fresh(); keepAwake(true); await turn(); assert.equal(asks.length, 1); asks[0].ok(); await turn(); assert.equal(awakeState().held, true);
  await see('hidden'); await asks[0].lock.release(); await turn(); assert.equal(awakeState().held, false);
  await after(300_000); assert.equal(asks.length, 1, 'never asked while the page is hidden');
  await see('visible'); assert.equal(asks.length, 2); asks[1].ok(); await turn(); assert.equal(awakeState().held, true);
  keepAwake(false); await turn(); assert.equal(asks[1].lock.released, true); assert.equal(awakeState().held, false);
  await after(300_000); assert.equal(asks.length, 2, 'nothing asks once it is not wanted');
});
test('A REQUEST THAT NEVER ANSWERS is not the end of it: asked again, and only one lock is ever held', async () => {
  await fresh(); keepAwake(true); await turn(); assert.equal(asks.length, 1);
  await after(60_000); assert.ok(asks.length >= 2, 'asked again within a minute');
  asks[1].ok(); await turn(); assert.equal(awakeState().held, true);
  asks[0].ok(); await turn(); assert.equal(asks[0].lock.released, true, 'the late answer is given back'); assert.equal(asks[1].lock.released, false); assert.equal(awakeState().held, true);
  keepAwake(false); await turn(); assert.equal(asks[1].lock.released, true);
});
test('… and back on screen after a hang it is asked at once', async () => {
  await fresh(); keepAwake(true); await turn(); await see('hidden'); await see('visible'); assert.equal(asks.length, 2); asks[1].ok(); await turn(); assert.equal(awakeState().held, true);
});
test('THE PHONE TAKES IT AWAY while the page is up: taken back within a minute; refused for a while (low battery) — asked now and then, never in a rush', async () => {
  await fresh(); keepAwake(true); await turn(); asks[0].ok(); await turn();
  await asks[0].lock.release(); await turn(); assert.equal(awakeState().held, false);
  await after(60_000); assert.ok(asks.length >= 2, 'asked again');
  for (let i = 0; i < 60; i++) { asks[asks.length - 1].no(); await turn(); await after(10_000); }
  assert.ok(asks.length >= 5 && asks.length <= 40, `ten minutes of refusals: ${asks.length} asks`);
  asks[asks.length - 1].no(); await turn(); await after(60_000); asks[asks.length - 1].ok(); await turn(); assert.equal(awakeState().held, true, 'and held again once the phone allows it');
});
test('not wanted any more while a request is out: its lock is given back', async () => {
  await fresh(); keepAwake(true); await turn(); keepAwake(false); asks[0].ok(); await turn(); assert.equal(asks[0].lock.released, true); assert.equal(awakeState().held, false);
});
test('a game\'s own rule narrows it (HOLD\'EM: only while seated)', async () => {
  await fresh(); keepAwake(true); gameAwake(false); await turn(); const n = asks.length; for (const a of asks) a.ok(); await turn(); assert.equal(awakeState().held, false);
  gameAwake(null); await turn(); assert.equal(asks.length, n + 1); asks[n].ok(); await turn(); assert.equal(awakeState().held, true);
});
