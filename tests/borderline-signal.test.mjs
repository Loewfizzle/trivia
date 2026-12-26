// BORDERLINE — A LINE THAT DIES (docs/borderline.md "A MATCH"): when a phone calls its own line dead, how often it dials, what it says when it is back; when the shared state is due; a map file that stands still.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createSignal, WORDS } from '../js/games/borderline/match/signal.js';
import { dueOf, closeOf, READY_MAX, GRACE, CHANCE } from '../js/games/borderline/match/logic.js';
import { QUIET_KINDS } from '../js/core/quiet-kinds.js';

const beat = () => new Promise(r => setImmediate(r));
function rig() { const o = { seen: true, sent: null, due: null, asks: [], dials: [], counts: 0, lost: null, t: 0 }, S = createSignal({ visible: () => o.seen, pending: () => o.sent, due: () => o.due, ask: () => new Promise(r => o.asks.push(r)), again: () => o.dials.push(o.t), back: async () => o.lost, count: () => o.counts++ }); return { o, S, to(t, by = 100) { for (; o.t < t;) { o.t += by; S.tick(o.t); } }, async heard() { for (const r of o.asks.splice(0)) r(); await beat(); await beat(); } }; }

test('ITS OWN ANSWER is not confirmed after 4 s: the line is dead; it dials at once, after 15 s, then every 30 s', async () => {
  const { o, S, to, heard } = rig(); to(1000); o.sent = 1000; to(4900); assert.equal(S.dead, false); to(5000); assert.equal(S.dead, true); assert.deepEqual(S.words(), WORDS.dead); to(90000); assert.deepEqual(o.dials, [5000, 20000, 50000, 80000]); assert.equal(o.asks.length, 1, 'one question on its way, not one a call');
  o.sent = null; await heard(); assert.equal(S.dead, false); assert.equal(o.counts, 1); assert.deepEqual(S.words(), WORDS.back); to(91400); assert.deepEqual(S.words(), WORDS.back); to(91500); assert.equal(S.words(), null); to(200000); assert.equal(o.dials.length, 4);
});
test('OVERDUE ALONE PROVES NOTHING: as long as the database answers, a slow host or a new one is waited for', async () => {
  const { o, S, to, heard } = rig(); o.due = 1000; to(3400); assert.equal(o.asks.length, 0); for (let i = 0; i < 8; i++) { to(3500 + i * 4000); assert.equal(o.asks.length, 1); await heard(); } to(36000); assert.equal(S.dead, false); assert.equal(o.dials.length, 0); assert.equal(o.counts, 0);
  const B = rig(); B.o.due = 1000; B.to(3500); assert.equal(B.o.asks.length, 1); B.to(7400); assert.equal(B.S.dead, false); B.to(7500); assert.equal(B.S.dead, true, '2.5 s over + 4 s without an answer'); const C = rig(); C.o.due = 1000; C.to(3500); C.o.due = 99999; C.to(20000); assert.equal(C.S.dead, false, 'the state came after all');
});
test('A PAGE LOOKED AT AGAIN begins to count anew; hidden it does nothing', () => {
  const { o, S, to } = rig(); to(1000); o.sent = 1000; to(3000); o.seen = false; to(60000); assert.equal(S.dead, false); o.seen = true; to(63900); assert.equal(S.dead, false); to(64200); assert.equal(S.dead, true); const n = o.dials.length; o.seen = false; to(200000); assert.equal(o.dials.length, n);
  const B = rig(); B.to(1000); B.o.sent = 1000; B.o.t = 30000; B.S.tick(30000); assert.equal(B.S.dead, false, 'asleep without a word: the same'); B.to(34000); assert.equal(B.S.dead, true);
});
test('BACK: what got lost is said, for 2.5 s; the long words have short ones', async () => {
  for (const v of ['answer', 'change']) { const { o, S, to, heard } = rig(); to(1000); o.sent = 1000; to(6000); o.sent = null; o.lost = v; await heard(); assert.deepEqual(S.words(), WORDS[v]); to(8400); assert.deepEqual(S.words(), WORDS[v]); to(8500); assert.equal(S.words(), null); } assert.equal(WORDS.change.length, 2);
  const { o, S, to } = rig(); to(1000); o.sent = 1000; to(6000); S.end(); assert.equal(o.counts, 1, 'never back: counted all the same'); assert.ok(QUIET_KINDS.includes('line-dead')); assert.match(readFileSync(new URL('../js/admin/admin.js', import.meta.url), 'utf8'), /q\['line-dead'\]/);
});
test('WHEN THE SHARED STATE IS DUE, step by step', () => {
  assert.equal(dueOf({ phase: 'ready', phaseStartAt: 5 }), 5 + READY_MAX); const g = { phase: 'play', k: 3, at: 100, ends: 10100 }; assert.equal(dueOf(g), 10100 + GRACE); assert.equal(dueOf({ ...g, allIn: 2000 }), 2000 + CHANCE); assert.equal(closeOf({ ...g, allIn: 9500 }), 10100); assert.equal(dueOf({ ...g, unseal: { bl: '3' }, ca: 4000 }), 4500); assert.equal(dueOf({ ...g, unseal: { bl: '2' }, ca: 4000 }), 10100 + GRACE); assert.equal(dueOf({ phase: 'last', fa: 77 }), 77); assert.equal(dueOf({ phase: 'final' }), null);
});
test('A MAP FILE without a new byte for 8 s is asked for again; a slow one that still brings something is left alone', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] }); const { loadUsa, QUIET_MS } = await import('../js/games/borderline/maps.js'); assert.equal(QUIET_MS, 8000); const was = globalThis.fetch, asked = {}, drops = []; globalThis.createImageBitmap ||= async () => ({});
  globalThis.fetch = (u, { signal } = {}) => { const n = u.split('/').at(-1), i = asked[n] = (asked[n] || 0) + 1; if (n !== 'usa.json') return new Promise(() => {}); if (i === 1) return Promise.resolve({ ok: true, headers: new Headers(), body: { getReader: () => { let k = 0; return { read: () => (k++ < 3 ? new Promise(r => setTimeout(() => r({ done: false, value: new Uint8Array([32]) }), 5000)) : new Promise((_, no) => signal.addEventListener('abort', () => { drops.push('dropped'); no(new Error('abort')); }))) }; } } }); return Promise.resolve({ ok: true, headers: new Headers(), body: null, json: async () => ({}) }); };
  try { loadUsa().catch(() => {}); const go = async ms => { for (let i = 0; i < ms; i += 500) { t.mock.timers.tick(500); await beat(); await beat(); } }; await go(15500); assert.equal(asked['usa.json'], 1, 'every five seconds a byte: left alone'); assert.equal(asked['usa.bin'], 2, 'nothing at all: asked again after eight'); await go(8500); assert.deepEqual([asked['usa.json'], drops.length], [2, 1]); } finally { globalThis.fetch = was; }
});
