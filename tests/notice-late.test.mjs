// THE CONSOLE NOTICE NEVER OPENS OVER WHAT CAME UP WHILE IT WAS LOADING (THE DAILIES — BUG HUNT, Dec 21): js/ui/notice.js asked "is a daily / a room / another
// sheet up?" BEFORE fetching its files, never after — on a slow line a player who tapped DAILY or JOIN in between got the sheet on top. The real module; the
// boot's modules + the sheet faked, its files held back.
import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { turnAt } from '../js/core/week.js';
import { BORDERLINE_SWITCH } from '../js/core/alt-pairs.js';
const G = globalThis.__N = { state: {}, opened: 0, asked: 0, hold: null };
globalThis.document = { querySelector: () => null };
globalThis.localStorage = { m: {}, getItem(k) { return this.m[k] ?? null; }, setItem(k, v) { this.m[k] = String(v); } };
const js = new URL('../js/', import.meta.url).href, S = { 'firebase.js': 'export const serverNow=()=>globalThis.__N.now', 'store.js': 'export const state=globalThis.__N.state', 'profile/keypop.js': 'export const KEYPOP_COVERED=".x"',
  'games/kit/whats-new.js': 'export const openWhatsNew=()=>{globalThis.__N.opened++}', 'games/lazy-view.js': 'export const loadSheet=()=>{globalThis.__N.asked++;return globalThis.__N.hold||Promise.resolve()}' };
register(`data:text/javascript,${encodeURIComponent(`const S=${JSON.stringify(Object.fromEntries(Object.entries(S).map(([k, v]) => [js + k, v])))};export async function resolve(s,c,n){const r=await n(s,c);const k=r.url.split('?')[0];return S[k]?{url:'data:text/javascript,'+encodeURIComponent(S[k]),shortCircuit:true,format:'module'}:r}`)}`);
const { maybeNotice } = await import('../js/ui/notice.js');
const now = G.now = turnAt(BORDERLINE_SWITCH) + 3600e3, tick = () => new Promise(r => setImmediate(r));
/** wait for the CONDITION (setTimeout is mocked here: turns of the loop, 20 s at most) — a fixed number of turns was red on a slow machine */
const until = async f => { const t0 = performance.now(); while (!f()) { assert.ok(performance.now() - t0 < 20_000, `never: ${f}`); await tick(); } };

test('a daily / a room / an invite that came up while the notice loaded: it does not open, is not marked seen, and comes later; a free city: once', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  for (const key of ['daily', 'code', 'invite']) {
    let go = null; G.hold = new Promise(r => { go = r; }); G.asked = 0;
    const p = maybeNotice({ now }); await until(() => G.asked === 1);   // (past its first look, its files on the way)
    G.state[key] = 'up'; go(); await p; assert.equal(G.opened, 0, key); assert.equal(localStorage.getItem('ns:notice'), null, `${key}: not seen yet`);
    delete G.state[key]; G.hold = null;
  }
  assert.equal(await maybeNotice({ now }), true); assert.equal(G.opened, 1); assert.ok(localStorage.getItem('ns:notice'));
});
test('… and it comes by itself once the daily is left', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  localStorage.m = {}; G.opened = 0;
  const { maybeNotice: again } = await import('../js/ui/notice.js?fresh=1');
  let go = null; G.hold = new Promise(r => { go = r; }); G.asked = 0; const p = again({ now }); await until(() => G.asked === 1);
  G.state.daily = 'up'; go(); await p; assert.equal(G.opened, 0); G.hold = null; delete G.state.daily;
  t.mock.timers.tick(2600); await until(() => G.opened > 0);
  assert.equal(G.opened, 1);
});
