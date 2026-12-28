// SIDEWAYS — THE SOUND (U4 — docs/sideways.md "THE SOUND"): the table + the mix + the small rules (sounds.js — pure: THE ENGINE's throttle, one
// sound a burst, the crackle, THE ANNOUNCER's order), and THE PLAYER (sfx.js) on the REAL js/audio/engine.js over a fake DOM + AudioContext:
// every event plays its sound, two sets, nothing decodes mid-run, mute = silent, the game runs with audio unavailable. The files' own
// numbers + the two size lines: tests/sideways-sound-files.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import * as SN from '../js/games/sideways/sounds.js';
import { SOUND_DATA } from '../js/games/sideways/sound-data.js';
import { EVENTS, BACKFIRE } from '../js/games/sideways/fx.js';

const { SOUNDS, LOOPS, VOICES, LEVEL, MIX, DUCK, GAS, GAS_IN, GAS_OUT, GAS_ON, SAY, SHIMMER, BLASTS, CORNER_STEPS, HEARD, LATE, gainOf, cornerRate, admit } = SN;
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const code = p => read(p).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/([;{},)])\s*\/\/.*$/gm, '$1');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const SW = 'js/games/sideways/';
const fileOf = s => (s.dir === 'sw' ? `assets/sideways/audio/${s.file}.mp3` : `audio/${s.dir}/${s.file}.mp3`);
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m}: ${a} against ${b}`);

// ============================================================ the table
test('THE TABLE: every sound is a file with its numbers; two sets — the first drive waits for at most 560 KB, all but the rain + the thunder weigh at most 760 KB', () => {
  assert.equal(new Set(SOUNDS.map(s => s.id)).size, SOUNDS.length, 'an id a sound');
  const kb = l => l.reduce((a, s) => a + statSync(new URL(`../${fileOf(s)}`, import.meta.url)).size, 0) / 1024;
  for (const s of [...SOUNDS, ...LATE]) { assert.ok(existsSync(new URL(`../${fileOf(s)}`, import.meta.url)), fileOf(s)); if (s.dir === 'sw') assert.ok(s.data, `${s.file}: its numbers`); }
  assert.deepEqual(SOUNDS.filter(s => s.dir === 'sw').map(s => s.file).sort(), Object.keys(SOUND_DATA).sort(), 'every built file is in the table, every row was built');
  assert.deepEqual(SOUNDS.filter(s => s.dir !== 'sw').map(s => `${s.dir}/${s.file}`), ['jaywalk/new-best', 'sfx/overclock/19-starting-bell'], 'reused, never copied');
  const first = kb(SOUNDS.filter(s => s.set === 1)), all = kb(SOUNDS);
  assert.ok(first <= 560, `the first set: ${first.toFixed(0)} KB`); assert.ok(all <= 760, `all of them: ${all.toFixed(0)} KB`);
  for (const id of LOOPS) { const s = SOUNDS.find(x => x.id === id); assert.ok(s.set === 1 && s.data.loop > 1, `${id}: a loop of the first set`); }
});

test('THE ORDER OF LOUDNESS (the owner) in the phone band: the crash > the announcer > PERFECT, GEAR UP, NUCLEAR > the whoop, the air brake, the siren up close > the gem, the near miss, the horns > the release pops > the engine > the screech > the corner note', () => {
  const order = [['car-crash', 'barrier-hit'], SAY.ids, [...BLASTS, 'nuke-ignite', 'gear-up', 'double-bang'], ['whoop', 'air-brake'], ['gem', 'near-miss', 'horn-car', 'horn-truck'], ['pop-small', 'pop-big', 'crackle'], ['engine-on', 'engine-surge', 'engine-off'], ['screech'], ['blip']];
  // (LEVEL is what goes IN; the limiters take a different bite of each file, so the levels inside a group are trimmed by the RECORDED output —
  //  that every sound comes OUT in this order is measured by tests/integration/sideways-ears.mjs. Here: every group's middle over the next one's)
  const mid = g => g.reduce((x, id) => x + LEVEL[id], 0) / g.length;
  for (let i = 1; i < order.length; i++) if (i !== 2) assert.ok(mid(order[i - 1]) > mid(order[i]), `${order[i - 1]} (${mid(order[i - 1])}) over ${order[i]} (${mid(order[i])})`);   // (2: the limiters take 1.3 – 3.8 dB off the bangs, 0.2 – 1.9 off the voice)
  for (let i = 2; i < order.length; i++) for (const a of order[i - 2]) for (const b of order[i]) assert.ok(LEVEL[a] > LEVEL[b], `${a} over ${b}, two places down`);
  assert.ok(MIX.siren[1] > LEVEL.gem && MIX.siren[1] < LEVEL['gear-up'] && MIX.siren[0] < LEVEL.gem, 'the siren: up close with the whoop, far away under the gem');
  for (const b of [...BLASTS, 'nuke-ignite', 'gear-up', 'double-bang', 'explosion']) assert.ok(LEVEL[b] - LEVEL['engine-on'] <= 10, `${b}: at most 10 dB over the engine at full pull`);
  assert.ok(LEVEL['engine-surge'] > LEVEL['engine-on'], 'the surge: the engine at its loudest');
  // a level is what is HEARD: the gain makes up for the file
  for (const id of Object.keys(LEVEL)) { const s = SOUNDS.find(x => x.id === id); near(20 * Math.log10(gainOf(id)) + s.data.phone, LEVEL[id], 0.01, id); assert.ok(gainOf(id) < 4, `${id}: a gain of ${gainOf(id).toFixed(2)}`); }
  for (const id of [...BLASTS, 'nuke-ignite', 'car-crash', 'barrier-hit', ...SAY.ids]) assert.equal(SOUNDS.find(s => s.id === id).pri, 5, `${id}: the highest priority`);
});

// ============================================================ THE ENGINE's throttle
/** a drive by hand: [seconds, held, slip] pieces at 60 frames a second → every frame's { t, ev, rate, mix } */
const drive = parts => {
  const G = SN.gasNew(), out = []; let n = 0; SN.gasReset(G, 0);
  for (const [s, held, slip] of parts) for (let i = 0, k = Math.round(s * 60); i < k; i++) { n++; const t = n / 60, ev = SN.gasStep(G, held, slip, n, t); out.push({ t, ev, rate: SN.gasRate(G, t), mix: G[9], on: SN.gasOn(G, t), off: SN.gasOff(G) }); }
  return out;
};
const when = (o, bit) => o.filter(x => x.ev & bit).map(x => x.t);
test('THE THROTTLE: on the gas the pitch climbs 0.85 → 1.2 in 1.2 s and holds; a real slide drops it to 0.75 in 0.12 s; the gas comes 0.25 s after the thumb lets go and climbs again', () => {
  assert.deepEqual([GAS.slip, GAS.ticks], [BACKFIRE.slide, BACKFIRE.hold], 'the drift ribbon\'s own rule');
  const o = drive([[2, 0, 0], [1, 1, 0.3], [2, 0, 0.05]]), at = t => o[Math.round(t * 60) - 1];
  near(at(0.05).rate, 0.87, 0.02, 'the start'); near(at(1.25).rate, 1.2, 0.012, 'the top'); assert.ok(at(0.6).rate > 1.0 && at(0.6).rate < 1.15);
  for (let t = 1.3; t < 2; t += 0.1) near(at(t).rate, 1.2, 0.012, 'it holds, with a small waver');
  const [i] = when(o, GAS_IN), [u] = when(o, GAS_OUT), [g] = when(o, GAS_ON);
  near(i, 2 + 9 / 60, 0.02, 'the slide is real after 8 ticks'); near(u, 3, 0.02, 'OUT = the thumb'); near(g - u, 0.25, 0.02, 'the gas');
  near(at(i + 0.13).rate, 0.75, 0.001, 'down'); near(at(i + 0.11).mix, 0, 0.02, 'the off loop'); near(at(2.9).rate, 0.75, 0.001, 'held');
  near(at(u + 0.2).rate, 0.75, 0.001, 'no roar on the bang\'s own tick'); near(at(g + 0.21).mix, 1, 0.02, 'back on in 0.2 s'); near(at(g + 1.25).rate, 1.2, 0.012, 'the pull out of the corner');
  for (const x of o) near(Math.sin(x.mix * Math.PI / 2) ** 2 + x.off ** 2, 1, 1e-9, 'equal power');
  for (let k = 1; k < o.length; k++) if (!(o[k].ev & GAS_ON)) assert.ok(Math.abs(o[k].rate - o[k - 1].rate) < 0.08, `no jump at ${o[k].t}`);
});
test('QUICK LEFT-RIGHT-LEFT keeps the engine on; S-BENDS (a new hold within 0.25 s) keep it off; a slide the thumb left never drops it', () => {
  const tap = [[0.1, 1, 0.3], [0.1, 1, -0.3]];
  assert.deepEqual(when(drive([[1, 0, 0], ...tap, ...tap, ...tap, [1, 0, 0]]), GAS_IN), [], 'taps: the engine stays on');
  assert.deepEqual(when(drive([[1, 0, 0], [0.05, 1, 0.2], [0.5, 0, 0.2]]), GAS_IN), [], 'no thumb: no drop');
  const s = drive([[1, 0, 0], [0.5, 1, 0.3], [0.15, 0, 0.1], [0.5, 1, -0.3], [0.15, 0, 0.1], [0.5, 1, 0.3], [1, 0, 0]]);
  assert.equal(when(s, GAS_ON).length, 1, 'the gas once, after the last bend'); assert.equal(when(s, GAS_IN).length, 3); assert.equal(when(s, GAS_OUT).length, 3, 'a pop out of each');
  assert.ok(s.filter(x => x.t > 1.3 && x.t < 2.8).every(x => x.mix < 0.05), 'off all the way through');
});
test('THE SURGE + THE POPS + THE CRACKLE + THE EXPLOSIONS: how often each may sound', () => {
  assert.ok(SN.surges(27, 4) && !SN.surges(26, 99) && !SN.surges(60, 3.9));
  assert.deepEqual([1, 2, 3, 4, 5, 6].filter(n => SN.popsIn(n, 5)), [3, 6]); assert.equal(SN.popsIn(3, 3.9), false);
  assert.equal(SN.popOut(12, 0.2), 'pop-small'); assert.equal(SN.popOut(30, 0.2), 'pop-big', 'long'); assert.equal(SN.popOut(12, 0.4), 'pop-big', 'deep');
  assert.ok(SN.crackles(54, 0.3, 4) && SN.crackles(54, -0.2, 4)); assert.ok(!SN.crackles(53, 0.3, 9) && !SN.crackles(80, 0.41, 9) && !SN.crackles(80, 0.1, 3.9));
  assert.deepEqual(Array.from({ length: 52 }, (_, n) => n).filter(SN.bigStreak), [15, 20, 30, 40, 50]);
});
test('THE DIPS: GEAR UP takes the engine down to 0.32 for 0.6 s, then back; `?enginevol=` −9 … +9 dB, `?gearvol=` −12 … +12', () => {
  near(SN.gearDip(0), 0.32, 1e-9, 'down'); near(SN.gearDip(0.59), 0.32, 1e-9, 'held'); assert.ok(SN.gearDip(0.8) > 0.32 && SN.gearDip(0.8) < 1); assert.equal(SN.gearDip(1), 1);
  near(20 * Math.log10(SN.DIP.shot), -4, 1e-9, 'under a one-shot');
  assert.equal(SN.engineVol(null), 1); assert.equal(SN.engineVol(''), 1); assert.equal(SN.engineVol('x'), 1); near(20 * Math.log10(SN.engineVol('4')), 4, 1e-9, '+4'); near(20 * Math.log10(SN.engineVol('-20')), -9, 1e-9, 'the floor'); near(20 * Math.log10(SN.engineVol('99')), 9, 1e-9, 'the top');
  near(20 * Math.log10(SN.gearVol('99')), 12, 1e-9, 'gearvol');
});

// ============================================================ THE ANNOUNCER
const said = (asks, s = 12, len = 1.2) => { const Q = SN.sayNew(), o = []; SN.sayReset(Q, 0); for (let n = 0; n < s * 60; n++) { const t = n / 60; for (const [at, k] of asks) if (n === Math.round(at * 60)) SN.sayAsk(Q, k, t); const k = SN.sayNext(Q, t); if (k >= 0) { o.push([+t.toFixed(1), k]); Q[4] = t + len; } } return o; };
test('THE ANNOUNCER: never two at once, never in the first 2 s, NUCLEAR + TUNNEL CITY before NEW RECORD (which waits 3 s at most), BUSTED cuts everything, each once a run', () => {
  const { busted, nuclear, tunnel, record } = SAY;
  assert.deepEqual(said([[5, nuclear], [8, nuclear]]), [[5, nuclear]], 'the first time only');
  assert.deepEqual(said([[0.5, tunnel]]), [[2, tunnel]], 'a run that starts in the tunnel: at 2 s');
  assert.deepEqual(said([[5, record], [5, nuclear]]).map(x => x[1]), [nuclear, record], 'NUCLEAR first'); assert.deepEqual(said([[5, record], [5, tunnel], [5, nuclear]]).map(x => x[1]), [nuclear, tunnel, record]);
  { const o = said([[5, nuclear], [5.2, tunnel], [5.3, record]]); for (let i = 1; i < o.length; i++) assert.ok(o[i][0] - o[i - 1][0] >= 1.2, 'one after the other'); }
  assert.deepEqual(said([[5, nuclear], [5, tunnel], [5, record]], 12, 2).map(x => x[1]), [nuclear, tunnel], 'NEW RECORD waited 3 s: it drops out');
  assert.deepEqual(said([[5, nuclear], [5.4, busted]]), [[5, nuclear], [5.4, busted]], 'BUSTED: at once');
  const Q = SN.sayNew(); SN.sayAsk(Q, record, 5); SN.sayDrop(Q); assert.equal(SN.sayNext(Q, 6), -1, 'the run is over: nothing but BUSTED');
});

test('A CORNER\'s NOTE rises a step through each stage; WHO KEEPS A VOICE: a free one, else the least important, the oldest', () => {
  for (let i = 1; i < CORNER_STEPS.length; i++) assert.ok(cornerRate(i) > cornerRate(i - 1)); assert.equal(cornerRate(99), cornerRate(CORNER_STEPS.length - 1)); assert.equal(cornerRate(0), 0.5);
  const slots = Array.from({ length: VOICES + 3 }, () => ({ on: false, pri: 0, at: 0 }));
  assert.equal(admit(slots, 1), -1, 'free');
  for (let i = 0; i < VOICES; i++) { slots[i].on = true; slots[i].pri = i < 2 ? 1 : 4; slots[i].at = 100 - i; }
  assert.equal(admit(slots, 2), 1); for (let i = 0; i < VOICES; i++) slots[i].pri = 5;
  assert.equal(admit(slots, 4), -2, 'refused'); assert.equal(admit(slots, 5), VOICES - 1);
});

// ============================================================ THE PLAYER on the real engine, a fake audio
const mkTarget = () => { const L = {}; return { L, addEventListener(t, fn) { (L[t] ||= []).push(fn); }, removeEventListener() {}, fire(t, e = {}) { for (const fn of L[t] || []) fn({ type: t, ...e }); } }; };
const doc = mkTarget(); doc.visibilityState = 'visible'; doc.hidden = false; doc.body = { classList: { contains: () => false }, dataset: {} }; doc.querySelectorAll = () => [];
const win = mkTarget();
globalThis.document = doc; globalThis.window = win;
const store = {};
globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
globalThis.location = { search: '' };
globalThis.matchMedia = q => ({ matches: /coarse/.test(q) });
try { Object.defineProperty(globalThis, 'navigator', { value: { audioSession: { type: '' }, userAgent: 'iPhone OS 18_7', sendBeacon: () => true }, configurable: true }); } catch { /* fine */ }
globalThis.Blob = class { constructor(parts) { this.parts = parts; } };
URL.createObjectURL = () => 'blob:silent';
class Param { constructor(v = 1) { this._v = v; this.sets = 0; } get value() { return this._v; } set value(v) { this._v = v; } cancelScheduledValues() {} setValueAtTime(v) { this._v = v; } linearRampToValueAtTime(v) { this._v = v; } setTargetAtTime(v) { this._v = v; this.sets++; } setValueCurveAtTime(c) { this._v = c[c.length - 1]; } exponentialRampToValueAtTime(v) { this._v = v; } }
const nodes = [];
class Node_ {
  constructor(kind, ctx) { this.kind = kind; this.ctx = ctx; this.outs = []; this.gain = new Param(1); this.pan = new Param(0); this.frequency = new Param(0); this.Q = new Param(0); this.playbackRate = new Param(1); this.threshold = new Param(); this.knee = new Param(); this.ratio = new Param(); this.attack = new Param(); this.release = new Param(); this.context = ctx; this.loop = false; nodes.push(this); }
  connect(x) { this.outs.push(x); return x; } disconnect() { this.gone = true; }
  start(...a) { this.started = a; } stop(...a) { this.stopped = a.length ? a : [0]; }
  addEventListener() {} getFloatTimeDomainData() {}
}
let decodes = 0;
const mkBuf = () => { const d = new Float32Array(4800); for (let i = 480; i < d.length; i++) d[i] = 0.5; return { duration: 1.2, sampleRate: 48000, length: 4800, numberOfChannels: 1, getChannelData: () => d }; };
const decodeFake = function (ab, ok) { decodes++; const b = mkBuf(); return new Promise(res => setTimeout(() => { if (ok) ok(b); res(b); }, 2)); };
class FakeAC {
  get currentTime() { const n = performance.now(); if (this.state === 'running') this._t += (n - this._at) / 1000; this._at = n; return this._t; }
  constructor() { this.state = 'suspended'; this._t = 1; this._at = performance.now(); this.destination = new Node_('dest', this); this.onstatechange = null; this.resumes = 0; this.sampleRate = 48000; this._L = []; }
  createGain() { return new Node_('gain', this); } createDynamicsCompressor() { return new Node_('comp', this); } createBufferSource() { return new Node_('src', this); } createOscillator() { return new Node_('osc', this); }
  createBuffer() { return { blip: true }; } createWaveShaper() { return new Node_('ws', this); } createStereoPanner() { return new Node_('pan', this); } createBiquadFilter() { return new Node_('bq', this); } createAnalyser() { return new Node_('an', this); }
  createMediaElementSource(el) { const n = new Node_('mes', this); n.el = el; return n; }
  decodeAudioData(ab, ok) { return decodeFake(ab, ok); }
  addEventListener(t, fn) { this._L.push(fn); } removeEventListener(t, fn) { this._L = this._L.filter(f => f !== fn); }
  set(s) { this.state = s; if (this.onstatechange) this.onstatechange(); for (const fn of [...this._L]) fn(); }
  resume() { this.resumes++; return new Promise(() => {}); } suspend() { this.set('suspended'); return Promise.resolve(); } close() { this.state = 'closed'; return Promise.resolve(); }
}
win.AudioContext = FakeAC;
let offlineMade = 0;
globalThis.OfflineAudioContext = class { constructor() { offlineMade++; } decodeAudioData(ab, ok) { return decodeFake(ab, ok); } };
const setI = globalThis.setInterval;
globalThis.setInterval = (fn, ms, ...a) => { const t = setI(fn, ms, ...a); if (t && t.unref) t.unref(); return t; };
globalThis.Audio = class { constructor() { this.paused = true; this.src = ''; } addEventListener() {} removeEventListener() {} play() { this.paused = false; return Promise.resolve(); } pause() { this.paused = true; } load() {} setAttribute() {} removeAttribute() {} getAttribute() { return null; } };
const fetched = [];
globalThis.fetch = async u => { fetched.push(String(u)); return { ok: true, status: 200, headers: { get: () => null }, body: null, arrayBuffer: async () => new ArrayBuffer(64), json: async () => ({}), blob: async () => ({}) }; };

const ROOT = new URL('../', import.meta.url).href;
const E = await import(ROOT + 'js/audio/engine.js');
const { updateSettings } = await import(ROOT + 'js/audio/settings.js');
const SFX = await import(ROOT + 'js/games/sideways/sfx.js');
E.installAudio();
updateSettings({ musicOff: false, sfxOff: false, muted: false });

// a fake bus (fx.js's shape) + the drawn car's record
const mkBus = () => { const hs = {}; return { on(n, fn) { (hs[n] ||= []).push(fn); return () => { hs[n] = hs[n].filter(f => f !== fn); }; }, fire(n, p = {}) { for (const fn of hs[n] || []) fn(p); }, names: () => Object.keys(hs) }; };
const DR = { x: 0, y: 1, h: 2, v: 3, spd: 5, t: 7, dt: 8, held: 11, tick: 14, run: 17, sk: 28, skl: 29, ch: 37, cg: 38, n: 49 };
const mkD = (run, t, o = {}) => { const d = new Float64Array(DR.n); d[DR.run] = run; d[DR.spd] = o.spd || 26; d[DR.h] = o.slip || 0; d[DR.held] = o.held ? 1 : 0; d[DR.t] = t; d[DR.tick] = Math.round(t * 60); d[DR.dt] = 1 / 60; d[DR.sk] = o.sk || 0; d[DR.ch] = o.ch || 0; d[DR.cg] = o.cg || 0; return d; };
const K0 = { corners: 0, pf: 0, pj: 0 };
const ids = (from = 0) => SFX.played().slice(from).map(p => p.id);
/** a one-shot that has played out (the fake sources never end by themselves): its voice is free again */
const endAll = () => { for (const n of nodes) if (n.kind === 'src' && !n.loop && n.onended && !n._done) { n._done = true; n.onended({ target: n }); } };
/** a page's sound under the tests' own clock: go(seconds, look, car) drives it a frame at a time → what started */
const rig = (o = {}) => {
  const bus = mkBus(), snd = SFX.createSound({ fx: bus, D: DR, rnd: () => 0.5, ...o }), K = { ...K0 };
  let n = 0;
  const R = { bus, snd, K, t: () => n / 60, run: 1, X: null, one(o2 = {}) { snd.frame(mkD(R.run, n / 60, o2), K, null, R.X); n++; },
    go(s, o2 = {}) { endAll(); const from = SFX.counts().plays; for (let i = 0, k = Math.round(s * 60); i < k; i++) R.one(o2); return R.since(from); },
    since: from => SFX.played().slice(-(SFX.counts().plays - from) || SFX.played().length).map(p => p.id),
    ev(name, p = {}, o2 = {}) { endAll(); const from = SFX.counts().plays; bus.fire(name, p); R.one(o2); return R.since(from); } };
  return R;
};
const pop = (hold, peak) => ({ i: 0, n: 3, size: 1, beat: false, cls: 1, hold, peak });

test('THE GAME RUNS WITH AUDIO UNAVAILABLE; THE FIRST SET is fetched + decoded behind the opening, THE SECOND right after it, never waited for', async () => {
  assert.equal(E.getContext(), null, 'no audio context exists yet');
  SFX.fetchSounds(); SFX.fetchSounds();
  const one = SOUNDS.filter(s => s.set === 1).length;
  assert.equal(fetched.filter(u => /\.mp3/.test(u)).length, one, 'the first set, asked for ONCE, as the page opens');
  await SFX.whenReady(2000);
  assert.equal(SFX.ready(), true, 'the first set is decoded BEFORE the first drive, with no tap');
  for (let i = 0; i < 100 && !SFX.ready2(); i++) await sleep(5);
  assert.equal(SFX.ready2(), true, 'the second set follows'); assert.equal(fetched.filter(u => /\.mp3/.test(u)).length, SOUNDS.length); assert.equal(decodes, SOUNDS.length, 'one decode a file'); assert.equal(offlineMade, 1);
  const { bus, snd, go } = rig(), before = SFX.counts().plays;
  assert.deepEqual(bus.names().sort(), [...EVENTS].sort(), 'a handler on every event of THE FIRE\'s bus');
  assert.ok(EVENTS.every(n => HEARD.includes(n)), 'the SOUND line knows them all');
  assert.doesNotThrow(() => { go(0.5, { held: 1, slip: 0.3 }); for (const n of EVENTS) bus.fire(n, { i: 0, n: 1, cls: 1, hold: 30, peak: 0.3, level: 3, how: 1, was: 2, kind: 1, cop: true, on: true }); go(0.5); });
  assert.equal(SFX.counts().plays, before, 'nothing played'); assert.equal(SFX.loopsNow(), null, 'no loop'); assert.equal(snd.state().unlocked, false);
  snd.end();
});

test('EVERY EVENT PLAYS ITS SOUND (after the first tap) — and NOTHING is fetched or decoded in the run', async () => {
  doc.fire('touchend');                                       // THE FIRST TAP (the shared unlock)
  const ctx = E.getContext(); assert.ok(ctx); ctx.set('running'); await sleep(30);
  assert.equal(E.isUnlocked(), true);
  const d0 = decodes, f0 = fetched.length, R = rig(), { ev, go, K } = R;
  const s0 = nodes.filter(n => n.kind === 'src').length;
  assert.deepEqual(go(0.02), ['engine-rev'], 'the start: the rev');
  const L = SFX.loopsNow(), rev = SFX.played().at(-1).gain;
  assert.ok(L && L.src.length === 4 && L.src.every(x => x.loop)); assert.equal(nodes.filter(n => n.kind === 'src').length - s0, 5, 'four loops, ONE source each, and the rev');
  for (let i = 0; i < 4; i++) { const d = SOUNDS.find(s => s.id === LOOPS[i]).data; near(L.src[i].loopEnd - L.src[i].loopStart, d.loop, 1e-9, 'the padded window'); }
  assert.ok(L.g[0].outs[0] === L.bus && L.g[1].outs[0] === L.bus, 'the engine\'s two behind ONE shared gain');
  go(2); assert.ok(L.g[0].gain.value > 0 && L.g[1].gain.value < 0.01, 'on the gas'); const top = L.src[0].playbackRate.value;
  go(0.5, { held: 1, slip: 0.4 }); assert.ok(L.g[0].gain.value < 0.01 && L.g[1].gain.value > 0 && L.src[1].playbackRate.value < top * 0.7, 'a slide: off the gas, the pitch down'); near(L.g[2].gain.value, gainOf('screech'), 1e-6, 'the screech is in');
  assert.deepEqual(go(1), ['engine-surge'], 'out of a long slide: the surge'); assert.equal(L.g[2].gain.value, 0);
  { const sg = nodes.filter(n => n.kind === 'src').at(-1); go(0.3, { held: 1, slip: 0.4 }); assert.ok(sg.stopped, 'the next slide cuts it'); go(1); }
  // the events, one by one
  assert.deepEqual(ev('popups'), ['pop-ups']);
  assert.deepEqual(ev('pop', pop(12, 0.2)), ['pop-small']); assert.deepEqual(ev('pop', pop(40, 0.2)), ['pop-big']);
  assert.deepEqual(ev('pop', { ...pop(40, 0.3), i: 1 }), [], 'ONE SOUND A BURST'); assert.deepEqual(ev('pop', { ...pop(40, 0.3), beat: true }), [], 'a streak\'s rhythm: look only'); assert.deepEqual(ev('pop', { ...pop(40, 0.3), cls: 3 }), [], 'PERFECT\'s burst has its own');
  for (const b of [...BLASTS, BLASTS[0]]) assert.deepEqual(ev('perfect', { n: 1 }), [b, 'blip', 'blip', 'blip'], 'PERFECT: the three blasts in turn + the shimmer');
  near(SFX.played().at(-4).gain, gainOf(BLASTS[0]), 1e-9, 'at full size, every time'); assert.deepEqual(SFX.played().slice(-3).map(p => p.rate), SHIMMER.map(x => x[0]));
  assert.deepEqual(ev('gear', { big: false }), ['gear-up', 'pop-big']); near(L.bus.gain.value, SN.DIP.gear, 1e-9, 'the engine dips under it');
  assert.deepEqual(ev('gem'), ['gem']); near(L.bus.gain.value, SN.DIP.gear, 1e-9, 'two dips never multiply: the deepest wins');
  go(1.2); near(L.bus.gain.value, 1, 0.005, 'whole again'); assert.deepEqual(ev('gear', { big: true }), ['gear-up', 'double-bang']); go(1.2);
  assert.deepEqual(ev('gem'), ['gem']); near(L.bus.gain.value, SN.DIP.shot, 1e-9, '−4 dB under the gem'); go(0.5);
  assert.deepEqual(ev('best', { m: 120 }), ['best'], 'no old best: no announcer'); assert.deepEqual(go(4), []);
  K.corners = 1; assert.deepEqual(go(0.02), ['blip']); assert.equal(SFX.played().at(-1).rate, cornerRate(0)); K.corners = 2; go(0.02); assert.equal(SFX.played().at(-1).rate, cornerRate(1));
  ev('scrape', { on: true }); near(L.g[3].gain.value, gainOf('scrape'), 1e-9, 'the scrape'); ev('scrape', { on: false }); assert.equal(L.g[3].gain.value, 0);
  assert.deepEqual(ev('near', { kind: 0 }), ['near-miss', 'horn-car']); assert.deepEqual(ev('near', { kind: 4 }), ['near-miss'], 'no second horn within the gap'); go(3); assert.deepEqual(ev('near', { kind: 4 }), ['near-miss', 'horn-truck']);
  assert.deepEqual(ev('jump'), ['jump']); assert.deepEqual(ev('land'), ['landing']); assert.deepEqual(ev('brake'), ['air-brake']);
  // THE CHASE
  assert.deepEqual(ev('chase', { id: 3 }, { ch: 1, cg: 900 }), ['whoop']); assert.equal(R.snd.state().sirens, 1); const far = R.snd.state().siren; go(0.1, { ch: 1, cg: 50 }); assert.ok(R.snd.state().siren > far, 'louder as he closes');
  assert.deepEqual(ev('escape', {}), []); assert.equal(R.snd.state().siren, 0); assert.deepEqual(ev('wreck', {}), ['cop-wreck']);
  // HOT STREAK
  assert.deepEqual(ev('streak', { level: 1, was: 0, how: 1 }), ['streak-up']); assert.deepEqual(ev('streak', { level: 2, was: 1, how: 1 }), ['streak-up']);
  R.bus.fire('perfect', { n: 5 }); assert.deepEqual(ev('streak', { level: 3, was: 2, how: 1 }), ['nuke-ignite', 'blip', 'blip', 'blip'], 'NUCLEAR: in place of that PERFECT\'s blast, never both');
  assert.deepEqual(go(1), ['say-nuclear'], 'then the announcer'); near(SFX.played().at(-1).when - SFX.played().at(-2).when, 0, 5, 'later');
  assert.deepEqual(ev('streak', { level: 2, was: 3, how: 2 }), ['flame-out']); const lost = SFX.played().at(-1).gain; assert.deepEqual(ev('streak', { level: 0, was: 2, how: 3 }), ['flame-out']); assert.ok(SFX.played().at(-1).gain < lost, 'snuffed: softer');
  assert.deepEqual(ev('streak', { level: 0, was: 0, how: 3 }), []);
  assert.deepEqual([14, 15, 16, 20, 21, 30].map(sk => go(0.02, { sk }).length), [0, 1, 0, 1, 0, 1], 'an explosion at 15, 20, 30');
  // THE CRASH
  R.bus.fire('hit', { kind: 2 }); assert.deepEqual(ev('crash', { side: 1 }), ['barrier-hit', 'glass']); assert.deepEqual(SFX.played().slice(-3).map(p => p.id), ['car-crash', 'barrier-hit', 'glass']); assert.ok(SFX.played().at(-2).gain < gainOf('barrier-hit'), 'softer after the crunch');
  assert.ok(L.src.every(x => x.stopped), 'the loops are cut'); R.run = 2; go(0.1);
  assert.deepEqual(ev('fall'), ['fall']); assert.deepEqual(ev('splash'), ['splash']); assert.deepEqual(ev('crash', { gap: true }), ['barrier-hit'], 'MISSED THE JUMP: a clunk, no glass');
  assert.equal(decodes, d0, 'NOTHING decodes in a run'); assert.equal(fetched.length, f0, 'nothing is fetched');
  R.run = 0; go(0.1); await sleep(130); R.run = 1; assert.ok(go(0.1).includes('engine-rev')); near(SFX.played().at(-1).gain / rev, Math.pow(10, MIX.revAgain / 20), 1e-6, 'PLAY AGAIN: half as loud'); R.snd.end();
});

test('THE POPS INTO A SLIDE (every third, 4 s apart) · THE CRACKLE (0.9 s and more, judged without a PERFECT, in time, 4 s apart) · a blast cuts it', async () => {
  await sleep(130);
  const R = rig(), { go, K } = R; go(1);
  const slide = s => go(s, { held: 1, slip: 0.2 }).filter(x => x === 'pop-small').length;
  const got = []; for (let i = 0; i < 6; i++) { got.push(slide(0.3)); go(1.2); } assert.deepEqual(got, [0, 0, 1, 0, 0, 1]);
  const corner = (s, pf, wait = 0.1) => { go(s, { held: 1, slip: 0.2 }); go(wait); K.pj++; if (pf) K.pf++; const h = go(0.1).includes('crackle'); go(1); return h; };
  go(4); assert.equal(corner(1, 0), true, 'a long slide, no PERFECT'); assert.equal(corner(1, 0), false, 'too soon'); go(4); assert.equal(corner(0.7, 0), false, 'too short'); assert.equal(corner(1, 1), false, 'a PERFECT'); assert.equal(corner(1, 0, 0.45), false, 'judged too late');
  assert.equal(corner(1, 0), true); go(4); go(1, { held: 1, slip: 0.2 }); go(0.02); K.pj++; go(0.05); const c = nodes.filter(n => n.kind === 'src').at(-1); assert.equal(SFX.played().at(-1).id, 'crackle'); R.bus.fire('perfect', { n: 2 }); R.one(); assert.ok(c.stopped, 'the blast cuts the crackle');
  R.snd.end();
});

test('THE ANNOUNCER in a drive: TUNNEL CITY at the mouth, NEW RECORD over an old best of 10, BUSTED over the crash; the music down to a third under it, the deepest duck wins, back over 0.6 s', async () => {
  await sleep(130);
  let level = 1; const calls = [], music = { duck(l, s) { calls.push([l, s]); level = l; }, level: () => level };
  const R = rig({ music, bestNow: () => 9 }), { go, ev } = R;
  go(0.02); assert.deepEqual(calls.at(-1), [MIX.music, MIX.duckIn]); go(1); assert.equal(calls.length, 1, 'asked once, not a frame');
  ev('best'); assert.ok(!go(5).includes('say-record'), 'an old best of 9: no announcer'); R.snd.end(); await sleep(130);
  const A = rig({ music, bestNow: () => 10 }); A.go(3); A.ev('best'); assert.ok(A.go(5).includes('say-record'));
  A.X = new Float64Array(9); A.X[5] = 0.5; assert.deepEqual(A.go(0.1), ['say-tunnel']); assert.deepEqual(calls.at(-1), [DUCK.say, MIX.duckIn]); near(SFX.loopsNow().bus.gain.value, SN.DIP.shot, 1e-9, 'the engine dips');
  A.ev('gear', { big: false }); assert.equal(level, DUCK.say, 'GEAR UP\'s duck is no deeper'); A.ev('crash', { cop: true }); assert.equal(level, DUCK.crash[0], 'the crash\'s is');
  A.run = 2; assert.deepEqual(A.go(1), ['say-busted']); assert.equal(level, DUCK.crash[0]);
  A.snd.end();
});

test('MUTE = SILENT: with the site\'s sound off nothing plays, no loop runs, nothing waits — and it all comes back with the sound', async () => {
  updateSettings({ muted: true }); await sleep(250);
  assert.equal(E.audioHushed(), true, 'the site is hushed');
  const R = rig(), before = SFX.counts().plays;
  R.go(0.5, { held: 1, slip: 0.4 }); for (const [n, p] of [['popups'], ['pop', pop(30, 0.4)], ['perfect', { n: 1 }], ['streak', { level: 3, was: 2, how: 1 }], ['gear', { big: true }], ['chase', {}], ['crash', { cop: true }]]) R.ev(n, p);
  R.K.corners = 4; R.go(1);
  assert.equal(SFX.counts().plays, before, 'nothing played'); assert.equal(SFX.loopsNow(), null, 'no loop runs'); R.snd.end();
  updateSettings({ muted: false }); await sleep(50);
  const ctx = E.getContext(); doc.fire('touchend'); ctx.set('running'); await sleep(250);
  if (E.isUnlocked()) { const b = rig(); assert.deepEqual(b.ev('popups').filter(x => x === 'pop-ups'), ['pop-ups'], 'the sound is back'); b.snd.end(); }
});

test('A LOCKED PHONE + A REBUILT AUDIO CONTEXT in a chase: the engine, the siren and the voices come back by themselves; nothing is decoded again', async () => {
  await sleep(130);
  const R = rig(), d0 = decodes; R.go(1); R.ev('chase', { id: 1 }, { ch: 1, cg: 400 });
  assert.ok(SFX.loopsNow() && R.snd.state().siren > 0);
  // the leave: every bed is cut at once (engine.js); the way back: the first frame starts them
  globalThis.document.visibilityState = 'hidden'; doc.hidden = true; doc.fire('visibilitychange'); for (let i = 0; i < 100 && SFX.loopsNow(); i++) await sleep(20);   // (THE CUT IN ONE ORDER: the master's ramp first, then the beds)
  assert.equal(SFX.loopsNow(), null, 'locked: the engine is cut'); assert.equal(R.snd.state().siren, 0, 'and the siren');
  doc.visibilityState = 'visible'; doc.hidden = false; doc.fire('visibilitychange'); { const c = E.getContext(); c.set('running'); } doc.fire('touchend'); await sleep(250); { const c = E.getContext(); if (c.state !== 'running') c.set('running'); }
  R.go(0.1, { ch: 1, cg: 400 });
  assert.ok(SFX.loopsNow(), 'back: the engine'); assert.ok(R.snd.state().siren > 0, 'and the siren, the chase still on');
  // iOS never gives the context back: the next tap builds a new one
  const old = E.getContext(); E.simulateStuck(); await sleep(20); for (let i = 0; i < 40 && E.getContext() === old; i++) { doc.fire('touchend'); await sleep(100); }
  const ctx = E.getContext(); assert.notEqual(ctx, old, 'a new context'); ctx.set('running'); await sleep(60);
  assert.equal(SFX.loopsNow(), null, 'the old loops are gone with it');
  R.go(0.1, { ch: 1, cg: 400 });
  const L = SFX.loopsNow(); assert.ok(L && L.src.every(x => x.context === ctx) && L.bus.context === ctx, 'the engine on the new one, behind a new shared gain'); assert.ok(R.snd.state().siren > 0, 'the siren too');
  assert.deepEqual(R.ev('gem'), ['gem']); assert.equal(decodes, d0, 'nothing decoded again');
  R.ev('escape', {}); R.go(0.5); assert.equal(R.snd.state().siren, 0); R.snd.end();
});

// ============================================================ the source: zero garbage, the lab's wiring, the docs
test('ZERO GARBAGE (as source): the player\'s frame + its handlers make no list, record, closure or string; a one-shot makes ONE thing — its buffer source', () => {
  const sf = code(`${SW}sfx.js`), body = (from, to) => { const i = sf.indexOf(from); assert.ok(i > 0, from); return sf.slice(i + from.length, sf.indexOf(to, i)); };
  const bad = /=>|\bfunction\b|\bnew \w|\[\s*\.\.\.|\{\s*\.\.\.|`|\.map\(|\.filter\(|\.slice\(|\.push\(|\.concat\(|Object\.\w+\(|JSON\./;
  for (const [a, b] of [['    frame(d, K, C, X = null) {', '    end() {'], ['  function weather(X, run) {', '  function bangs('], ['  function bangs(K, t) {', '  return {'], ['  function ease(param, k, v, min, tau, ctx) {', '  function weather(']]) assert.doesNotMatch(body(a, b), bad, a);
  const start = body('function start(id, rate, vol, delay, late) {', 'let lateId');
  assert.equal((start.match(/ctx\.create\w+\(/g) || []).length, 2, 'its buffer source — and its voice\'s gain, made ONCE a context');
  assert.match(start, /if \(v\.gctx !== ctx\) \{ v\.g = ctx\.createGain\(\); v\.g\.connect\(dst\); v\.gctx = ctx; \}/); assert.match(start, /src\.onended = v\.ended;/, 'no closure a play');
  assert.doesNotMatch(body('  if (fx && fx.on) {', '  function ease(').replace(/on\('\w+', (\(\)|p) =>/g, ''), bad, 'a handler makes nothing');
  assert.doesNotMatch(sf, /\.state === 'running'/); assert.match(sf, /globalThis\.__nsAudioBeds\(\{ pause\(\) \{ stopLoops\(0\.02\); \}, resume\(\) \{\} \}\)/); assert.match(sf, /const f = globalThis\.__nsHoldAwake;/);
  for (const p of ['sounds.js', 'sfx.js']) assert.doesNotMatch(read(`${SW}${p}`), /\?(landing|whoop|wreck|gem|rain|thunder|sirenfade)=|crash=b|GEAR_TAKES|backfire-\d|bf-\d/, `${p}: the old takes + their switches are gone`);
});

test('THE STAGE (as source): the shared engine + the sounds behind THE DOOR (zero server calls), the first set decoded before TAP TO DRIVE; the music by THE GAME LOOK; the page\'s own sound switch', () => {
  const lab = (code(`${SW}lab.js`) + code(`${SW}stage.js`)), raw = (read(`${SW}lab.js`) + read(`${SW}stage.js`));
  assert.match(lab, /window\.fetch = \(u, o\) => \(toApi\(u\) \? Promise\.reject\(new TypeError\('this page never calls the server'\)\) : pageFetch\(u, o\)\);/);
  assert.match(lab, /if \(pageBeacon\) navigator\.sendBeacon = \(u, d\) => \(toApi\(u\) \? true : pageBeacon\(u, d\)\);/);
  assert.ok(lab.indexOf('window.fetch = (u, o)') < lab.indexOf("import('../../audio/engine.js')"), 'the door stands before the engine is asked for');
  assert.doesNotMatch(lab, /firebase|WebSocket|EventSource/); assert.equal(lab.split('/api/').length, 2, '/api/ is named ONCE on the page: by the door that stops it');
  assert.match(lab, /AE\.installAudio\(\); SF\.fetchSounds\(\);/); assert.match(lab, /await SF\.whenReady\(1500\);/);
  assert.ok(lab.indexOf('await SF.whenReady(1500);') < lab.lastIndexOf("setState('ready');"), '… before the first drive');
  assert.match(lab, /const makeSound = \(\) => SF\.createSound\(\{ fx: view\.fx, D: DRAWN, gearGain: GEAR_GAIN, engineVol: ENGINE_VOL, bestNow: \(\) => best, music: DM \? DM\.hands : \{ duck: MU\.duckMusic, level: MU\.musicDuckLevel, tone: MU\.filterMusic \} \}\);/);
  assert.match(lab, /snd = makeSound\(\);/); assert.match(lab, /if \(snd\) snd\.frame\(D, K, R\.course, lost \? null : view\.district\);/, 'a frame of the sound after the picture\'s');
  assert.match(lab, /MU\.playMusic\(musicFor\(l\)\[0\]\);/); assert.match(lab, /MU\.setListProvider\(`mood:\$\{md\}`,/); assert.ok(raw.includes('SOUND: '), 'the panel\'s SOUND line');
  assert.match(lab, /const off = SS\.soundState\(ST\.settings\) === 'all';\s*if \(!flip\) return off \? 'OFF' : 'ON';\s*ST\.updateSettings\(off \? \{ musicOff: false, sfxOff: false, muted: false \} : \{ musicOff: true, sfxOff: true, muted: false \}\);\s*return off \? 'ON' : 'OFF';/);
  assert.match(lab, /soundBtn\.addEventListener\('pointerup', e => \{ e\.stopPropagation\(\); sayBtn\(S\.sound\(true\)\); paintPanel\(\); \}\);/); assert.match(lab, /S\.ready\.then\(\(\) => \{ sayBtn\(S\.sound\(false\)\);/);
});

test('THE DOC names every sound + its file; the pass log is there', () => {
  const doc_ = read('docs/sideways.md'), at = doc_.indexOf('## THE SOUND');
  assert.ok(at > 0, 'docs/sideways.md "THE SOUND"');
  const sec = doc_.slice(at, doc_.indexOf('\n## ', at + 10));
  for (const s of [...SOUNDS, ...LATE]) assert.ok(sec.includes(s.file), `the doc names ${s.file}`);
  for (const w of ['?enginevol=', '?gearvol=', 'ElevenLabs', 'mood:day', 'mood:late']) assert.ok(sec.includes(w), w);
  assert.ok(existsSync(new URL('../docs/games/passes/sideways-u4.md', import.meta.url)), 'the pass log');
});
