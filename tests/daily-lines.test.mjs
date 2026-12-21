// THE DAILIES' PHONE HALF AND THE LINE (THE BUG HUNT, Dec 21): js/profile/api.js — a lost signal while the ID token renews is a lost signal, never a
// refusal · js/daily/today.js — a finish that lands while an older `today` is on its way stays · js/daily/judge.js — RESUME on ANOTHER phone after
// 4 am asks for the run's own day. The real modules; Firebase + fetch faked.
import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

const F = globalThis.__F = { token: async () => 't' };
globalThis.localStorage = { m: {}, getItem(k) { return this.m[k] ?? null; }, setItem(k, v) { this.m[k] = String(v); }, removeItem(k) { delete this.m[k]; } };
const real = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => { const t = real(f, ms, ...a); if (ms > 5000) t.unref(); return t; };   // (the turn's timer never holds the run)
const js = new URL('../js/', import.meta.url).href;
const stub = { [`${js}firebase.js`]: 'const F=globalThis.__F;export const idToken=()=>F.token(),firebaseReady=Promise.resolve(),serverNow=()=>Date.now(),setDailyLate=()=>{};', [`${js}store.js`]: 'export const state={};' };
register(`data:text/javascript,${encodeURIComponent(`const S=${JSON.stringify(stub)};export async function resolve(s,c,n){const r=await n(s,c);return S[r.url]?{url:'data:text/javascript,'+encodeURIComponent(S[r.url]),shortCircuit:true,format:'module'}:r}`)}`);
const { api } = await import('../js/profile/api.js');
const { retryable } = await import('../js/daily/retry.js');
const T = await import('../js/daily/today.js');
const { createDailyJudge } = await import('../js/daily/judge.js');
const { streakDay, dayNum, dayOf } = await import('../js/core/streak.js');
const day = streakDay(Date.now()), yday = dayOf(dayNum(day) - 1);
const answer = body => ({ ok: true, status: 200, json: async () => structuredClone(body) });

test('NO SIGNAL while the ID token renews (Firebase\'s own error) = offline: every daily tries again; a real sign-in refusal stays one', async () => {
  globalThis.fetch = async () => answer({ ok: 1 });
  F.token = async () => { throw Object.assign(new Error('Firebase: Error (auth/network-request-failed).'), { code: 'auth/network-request-failed' }); };
  await assert.rejects(api('daily', {}), e => e.code === 'offline' && e.status === 0 && retryable(e));
  F.token = async () => { throw Object.assign(new Error('x'), { code: 'auth/user-disabled' }); };
  await assert.rejects(api('daily', {}), e => e.code === 'auth/user-disabled' && !retryable(e));
});

test.beforeEach(() => { F.token = async () => 't'; });

test('a finish while an OLDER `today` is still on its way: the score stays; the server is asked again', async () => {
  const base = { day, dailies: [{ id: 'password' }], started: { password: true }, mine: {} };
  let calls = 0, release = null;
  globalThis.fetch = async () => { calls++; if (calls === 2) await new Promise(r => { release = r; }); return answer(calls >= 3 ? { ...base, started: {}, mine: { password: 7 } } : base); };
  await T.loadToday(); const old = T.loadToday({ fresh: true }); while (!release) await new Promise(r => real(r, 5));
  T.markFinished('password', 7, { day });
  release(); await old; assert.equal(T.todayNow().mine.password, 7); assert.ok(!T.todayNow().started.password);
  await new Promise(r => real(r, 30)); assert.equal(calls, 3); assert.equal(T.todayNow().mine.password, 7);
});

test('RESUME on a phone that never played the run (yesterday\'s, still going): START names its day; with none going, no day', async () => {
  const sent = []; globalThis.fetch = async (u, o) => { sent.push(JSON.parse(o.body)); return answer({ day: yday, startedAt: 1, done: null, dailies: [] }); };
  T.setToday({ day, dailies: [{ id: 'password' }], started: { password: true }, startedDay: { password: yday }, mine: {} });
  await createDailyJudge('password').start(); assert.equal(sent[0].day, yday);
  T.setToday({ day, dailies: [{ id: 'coastclear' }], started: {}, mine: {} });
  await createDailyJudge('coastclear').start(); assert.ok(!('day' in sent[1]));
});
