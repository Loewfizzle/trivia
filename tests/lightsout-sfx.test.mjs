// LIGHTS OUT P8 — THE SOUND: the table (js/games/lightsout/sounds.js), the files (audio/lightsout/, scripts/build-lightsout-sounds.py) and THE PLAYER
// (sfx.js) over a fake AudioContext — docs/lightsout.md "THE SOUND". What plays when = tests/lightsout-cues.test.mjs; the real decoder, the loops'
// seams, the real graph's peak: tests/integration/lightsout-sfx.mjs. No test can hear: only the owner's ears pass a mix.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { SOUNDS, SOUND_DATA, BY, GAIN, BUSY, LEVEL, WALK, DUCK, CEILING, CRASH_IMPACT, FREE, TOO_SOON, AT_CAP, ALL_BUSY, admit, ceiling, lin } from '../js/games/lightsout/sounds.js';
import { BRUTE, TICK_HZ } from '../js/games/lightsout/tuning.js';

const ROOT = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, ROOT), 'utf8');
// (the player imports the site's engine: a page's bare minimum, before it loads)
globalThis.window ??= { addEventListener() {}, removeEventListener() {} }; globalThis.document ??= { addEventListener() {}, removeEventListener() {}, visibilityState: 'visible' };
const { createSfx, urlOf } = await import('../js/games/lightsout/sfx.js');

const PICKS = ['railgun', 'laser', 'minigun', 'shotgun', 'alien-hit', 'alien-death', 'beam-drop', 'brute-charge', 'brute-blast', 'brute-death', 'overlord-slam', 'overlord-cast', 'player-hurt', 'downed', 'revive',
  'wave-start', 'wave-clear', 'card-pick', 'crash', 'blackout', 'run-over', 'overlord-beaten'];
const WARN = ['brute-charge', 'overlord-slam', 'player-hurt'], GUNS = ['railgun', 'shotgun', 'laser', 'minigun'];
const at = id => SOUNDS[BY[id]];

test('THE 22 PICKS: a row, a file and its numbers each — no dash, nothing else in the folder; the files are the bake\'s own, under the budget', () => {
  assert.deepEqual(SOUNDS.map(s => s.id).sort(), [...PICKS].sort());
  assert.deepEqual(Object.keys(SOUND_DATA).sort(), [...PICKS].sort());
  assert.deepEqual(readdirSync(new URL('audio/lightsout/', ROOT)).sort(), ['CREDITS.md', ...PICKS.map(p => `${p}.mp3`)].sort());
  const B = JSON.parse(read('tests/integration/game-budget.json')).games.lightsout; let kb = 0, mb = 0;
  for (const id of PICKS) {
    const f = new URL(`audio/lightsout/${id}.mp3`, ROOT), d = SOUND_DATA[id]; kb += statSync(f).size / 1024; mb += d.s * 48000 * 4 / 1048576;
    assert.equal(createHash('sha1').update(readFileSync(f)).digest('hex').slice(0, 8), d.h, `${id}: the bake's last run (sound-data.js)`);
    assert.ok(d.peak <= -1, `${id}: peak ${d.peak} dBFS after the MP3`);
    assert.ok(d.phone <= LEVEL + 0.2 && d.phone >= LEVEL - 6, `${id}: ${d.phone} dB through a phone's speaker (LEVEL ${LEVEL})`);
    assert.ok(read('audio/lightsout/CREDITS.md').includes(`\`${id}\``), `${id}: credited`);
  }
  assert.ok(kb <= B.soundsKb, `${Math.round(kb)} KB ≤ ${B.soundsKb} KB`); assert.ok(mb <= B.soundsDecodedMb, `${mb.toFixed(1)} MB decoded ≤ ${B.soundsDecodedMb}`);
  assert.match(read('scripts/build-lightsout-sounds.py'), /LEVEL, CEIL, CHARGE_S, PAD = -16\.0, -2\.0, 1\.0, 0\.12/); assert.equal(LEVEL, -16);
});

test('EVERY NUMBER IN RANGE; the owner\'s MIX: your gun LOW, the warnings on top, round the duck; the long three fade early', () => {
  for (const s of SOUNDS) {
    assert.ok(s.gain <= 2 && s.gain >= -24 && Number.isInteger(s.cap) && s.cap >= 1 && s.cap <= 4 && s.gap >= 0 && s.gap <= 1000 && s.vary >= 0 && s.vary <= 0.12 && s.pri >= 1 && s.pri <= 9, s.id);
    if (s.duck) assert.ok(s.front && s.duck.by < 0 && s.duck.by >= -12 && s.duck.ms >= 100 && s.duck.ms <= 2000, `${s.id}: only what is in front ducks the rest`);
    if (s.fade) assert.ok(Math.abs(s.fade[0] + s.fade[1] - s.s) < 0.05 || s.s < s.fade[0] + s.fade[1], `${s.id}: the fade is the file's own end`);
    assert.ok(Object.isFrozen(s) && GAIN[BY[s.id]] > 0 && GAIN[BY[s.id]] <= 1.3);
  }
  for (const w of WARN) { assert.ok(at(w).front && at(w).duck && at(w).pri >= 8 && at(w).gain >= -1, `${w}: in front, ducks the rest`); for (const g of GUNS) assert.ok(at(w).gain - at(g).gain >= 9, `${g} ≥ 9 dB under ${w}`); }
  // (the one warning you can still act on stands over the other two, is never refused for one just begun, and its duck is gone as the blast begins)
  assert.ok(at('brute-charge').gain >= at('overlord-slam').gain + 3 && at('brute-charge').gain >= at('player-hurt').gain + 3 && at('brute-charge').gap === 0 && at('brute-charge').duck.ms < 1000 * at('brute-charge').s);
  for (const n of ['alien-hit', 'alien-death']) assert.ok(at(n).cap <= 3 && at(n).gap >= 60 && at(n).vary >= 0.05 && !at(n).front && at(n).pri < at('railgun').pri, `${n}: few, apart, varied, the first to give way`);
  const len = { 'brute-death': 3, 'overlord-slam': 1, 'brute-blast': 1.6 }; for (const n of Object.keys(len)) assert.ok(at(n).fade && at(n).s <= len[n], `${n}: ${at(n).s} s`);
  assert.ok(BUSY.voices + BUSY.front + BUSY.loops <= 18 && BUSY.loops === 4);
  // THE WARNING = the rules' own: it ends as the blast starts — never bent in pitch (its length would move)
  assert.equal(at('brute-charge').s, (BRUTE.track + BRUTE.lock) / TICK_HZ); assert.equal(at('brute-charge').vary, 0);
  assert.ok(CRASH_IMPACT >= 0 && CRASH_IMPACT < 0.1, 'the crash\'s file begins at its impact');
  for (const g of ['laser', 'minigun']) { const l = at(g).loop, d = SOUND_DATA[g]; assert.ok(l && l[1] - l[0] >= 0.9 && l[0] >= 0.2 && l[1] + 0.1 <= d.s, `${g}: its start once, then a loop with its own wrap either side`); assert.equal(at(g).vary, 0); }
  assert.ok(SOUNDS.filter(s => s.loop).length === 2);
  WALK.forEach((w, i) => assert.ok(Math.abs(w - WALK[(i + 1) % WALK.length]) > 0.35 && Math.abs(w) <= 1, 'the pitch walk: no two neighbours alike'));
  for (let i = -300; i <= 300; i++) { const x = i / 100, y = ceiling(x); assert.ok(Math.abs(y) <= CEILING.top && Math.sign(y) === Math.sign(x)); if (Math.abs(x) <= CEILING.from) assert.equal(y, x); }
  assert.ok(20 * Math.log10(CEILING.top) <= -1.4, 'THE CEILING: no pile-up passes −1.4 dBFS');
});

test('THE VOICE RULE (admit): the gap, the cap, the priority — and your own gun is never eaten by a teammate\'s', () => {
  const v = (id, k, t) => ({ on: true, n: BY[id], k, pri: at(id).pri, at: t }), R = BY.railgun, H = BY['alien-hit'], gap = at('alien-hit').gap;
  assert.equal(admit([], 10, H, 1, 0, -1e9, 0), FREE);
  assert.equal(admit([], 10, H, 1, 1000 + gap - 1, 1000, 1), TOO_SOON); assert.equal(admit([], 10, H, 1, 1000 + gap, 1000, 1), FREE);
  assert.equal(admit([v('railgun', 0.4, 1000)], 10, R, 1, 1010, 1000, 0.4), FREE, 'a teammate fired 10 ms ago: YOURS still sounds'); assert.equal(admit([], 10, R, 0.4, 1010, 1000, 1), TOO_SOON, '… never the other way');
  const three = [v('railgun', 0.4, 100), v('railgun', 0.4, 50), v('railgun', 1, 0)];
  assert.equal(admit(three, 10, R, 1, 2000, 0, 1), 1, 'at the cap: the quietest, then the oldest of its own'); assert.equal(admit(three.map(q => ({ ...q, k: 1 })), 10, R, 0.4, 2000, 0, 1), AT_CAP);
  const full = [v('alien-hit', 1, 5), v('alien-hit', 1, 3), v('alien-death', 1, 1), v('railgun', 1, 0)];
  assert.equal(admit(full, 4, BY['wave-start'], 1, 900, -1e9, 0), 1, 'all busy: the lowest priority, the oldest of it'); assert.equal(admit([v('wave-start', 1, 0), v('wave-clear', 1, 1)], 2, H, 1, 900, -1e9, 0), ALL_BUSY, 'a hit never takes a bigger moment\'s voice');
});

// ---- THE PLAYER over a fake context: a clock moved by hand, params that keep their schedule
function rig({ missing = [], unlocked = true } = {}) {
  let made = 0; const srcs = [], beds = new Set(), hush = new Set(), unlock = new Set(), rebuild = new Set();
  class P { constructor(v) { this.v = v; this.ev = []; } get value() { let v = this.v; for (const e of [...this.ev].sort((a, b) => a.t - b.t)) if (e.t <= ctx.currentTime + 1e-9) v = e.v; return v; } set value(v) { this.v = v; this.ev = []; }
    cancelScheduledValues(t) { this.v = this.value; this.ev = this.ev.filter(e => e.t < t); } setValueAtTime(v, t) { this.ev.push({ v, t }); } linearRampToValueAtTime(v, t) { this.ev.push({ v, t }); } setTargetAtTime(v, t) { this.ev.push({ v, t }); } }
  const node = kind => ({ kind, outs: [], gain: new P(1), pan: new P(0), playbackRate: new P(1), threshold: new P(0), knee: new P(0), ratio: new P(0), attack: new P(0), release: new P(0), connect(x) { this.outs.push(x); return x; }, disconnect() { this.gone = true; } });
  const mk = () => ({ currentTime: 1, destination: node('dest'), createGain: () => node('gain'), createStereoPanner: () => node('pan'), createDynamicsCompressor: () => node('comp'), createWaveShaper: () => node('shaper'),
    createBufferSource() { made++; const s = node('src'); s.start = (t, o) => { s.t = t; s.o = o; }; s.stop = t => { s.stopT = t; }; srcs.push(s); return s; },
    decodeAudioData(ab, ok) { const id = PICKS[new Uint8Array(ab)[0]]; ok({ id, sampleRate: 48000, length: 48000, getChannelData: () => new Float32Array(48000).fill(0.5) }); } });
  let ctx = mk(); const E = { hushed: false, fx: true, unlocked };
  const eng = { getContext: () => ctx, getSfxBus: () => ctx.destination, isUnlocked: () => E.unlocked && !E.hushed, audioUnlocked: () => E.unlocked, audioHushed: () => E.hushed, effectsOn: () => E.fx,
    onUnlock: f => { unlock.add(f); return () => unlock.delete(f); }, onHush: f => { hush.add(f); return () => hush.delete(f); }, onRebuild: f => { rebuild.add(f); return () => rebuild.delete(f); }, holdBed: b => { beds.add(b); return () => beds.delete(b); } };
  const asked = [], fetchFn = async u => { asked.push(u); const i = PICKS.findIndex(p => u === urlOf(p)); return missing.includes(PICKS[i]) ? { ok: false } : { ok: true, arrayBuffer: async () => new Uint8Array([i]).buffer }; };
  const S = createSfx({ eng, fetchFn });
  return { S, E, eng, srcs, beds, hush, unlock, rebuild, asked, made: () => made, tick: s => { ctx.currentTime += s; }, newCtx() { ctx = mk(); for (const f of rebuild) f(); }, ctx: () => ctx };
}
const settle = () => new Promise(r => setTimeout(r, 10));

test('LOADED: fetched once, by its revision, decoded at the unlock; before it, muted, off or missing = a no-op that queues NOTHING', async () => {
  const r = rig({ unlocked: false });
  assert.equal(r.S.play('railgun'), false, 'before load'); r.S.load(); r.S.load(); await settle();
  assert.equal(r.asked.length, 22); assert.ok(r.asked.every(u => /audio\/lightsout\/[a-z-]+\.mp3\?v=[0-9a-f]{8}$/.test(u)));
  assert.equal(r.S.play('railgun'), false); assert.equal(r.S.loop('laser', 0, true), false); assert.equal(r.S.stats().decoded, 0, 'nothing decoded before the first tap');
  r.E.unlocked = true; for (const f of r.unlock) f(); await settle();
  assert.equal(r.S.ready(), true); assert.equal(r.made(), 0, 'what was asked while locked never sounds'); assert.equal(r.S.play('railgun'), true); assert.equal(r.made(), 1);
  r.E.fx = false; assert.equal(r.S.play('shotgun'), false); r.E.fx = true; r.E.hushed = true; assert.equal(r.S.play('shotgun'), false); assert.equal(r.S.loop('laser', 0, true), false); assert.equal(r.made(), 1, 'MUTED = NOTHING RUNS: no source is made');
  const m = rig({ missing: ['crash', 'laser'] }); m.S.load(); await settle();
  assert.equal(m.S.ready(), false); assert.equal(m.S.play('crash'), false); assert.equal(m.S.loop('laser', 0, true), false); assert.equal(m.S.play('railgun'), true, 'a missing file: silence for it, the rest plays'); assert.equal(m.S.play('no-such'), false);
  const h = rig(); h.E.hushed = true; h.S.load(); await settle(); assert.equal(h.S.stats().decoded, 0, 'loaded muted: nothing decoded'); h.E.hushed = false; for (const f of h.hush) f(false); await settle(); assert.equal(h.S.ready(), true, '… the unmute does it');
});

test('A HORDE: 64 deaths + 64 hits in one frame = one of each; a second of it stays under the caps; your gun, a warning still get through', async () => {
  const r = rig(); r.S.load(); await settle();
  let deaths = 0, hits = 0;
  for (let f = 0; f < 60; f++) { for (let i = 0; i < 64; i++) { deaths += r.S.play('alien-death', 0.9, (i - 32) / 40); hits += r.S.play('alien-hit', 0.9); } r.tick(1 / 60); }
  assert.ok(deaths >= 8 && deaths <= 12 && hits >= 10 && hits <= 15, `a second of a wall: ${deaths} deaths, ${hits} hits`);
  const q = r.S.stats(); assert.ok(q.voices <= at('alien-death').cap + at('alien-hit').cap && q.max <= BUSY.voices, `${q.voices} voices`);
  assert.equal(r.S.play('railgun', 1), true); assert.equal(r.S.play('brute-charge', 1), true); assert.equal(r.S.play('player-hurt', 1), true);
  const rates = r.srcs.slice(0, 20).map(s => s.playbackRate.value); assert.ok(new Set(rates).size > 10 && rates.every(x => Math.abs(x - 1) <= 0.0901), 'each a little different');
  r.tick(5); assert.equal(r.S.stats().voices, 0, 'a voice is freed by the audio clock: no handler');
});

test('THE DUCK: the rest dips under a warning, comes back after it; a warning taken back (its brute died) gives it back at once; the front goes round it', async () => {
  const r = rig(); r.S.load(); await settle();
  r.S.play('alien-death'); r.S.play('brute-charge'); const [d, w] = r.srcs, way = s => { const o = []; for (let n = s; n; n = n.outs[0]) o.push(n); return o; };
  assert.equal(way(w).length, way(d).length - 1, 'the warning skips one node: THE DUCK'); assert.ok(Math.abs(r.S.stats().duck - lin(at('brute-charge').duck.by)) < 1e-9);
  r.tick(0.6); r.S.play('player-hurt'); assert.ok(Math.abs(r.S.stats().duck - lin(at('brute-charge').duck.by)) < 1e-9, 'a second one never makes it shallower'); r.tick(0.45); assert.equal(r.S.stats().duck, 1, 'back');
  r.S.quiet(); r.tick(1); r.S.play('brute-charge'); r.tick(0.3); r.S.stop('brute-charge'); r.tick(0.01); assert.equal(r.S.stats().duck, 1); assert.equal(r.S.stats().voices, 0);
  r.S.quiet(); r.tick(1); assert.equal(r.S.play('player-hurt', 0.32), true); assert.equal(r.S.stats().duck, 1, 'a teammate\'s hurt is heard, but never dips YOUR game');
  assert.ok(DUCK.down < DUCK.up);
});

test('A WARNING JOINED LATE starts inside its file + still ends on the blast; `at` starts on its moment; past its end = nothing', async () => {
  const r = rig(); r.S.load(); await settle(); const t = r.ctx().currentTime;
  assert.equal(r.S.play('brute-charge', 1, 0, 0, 0.4), true); assert.equal(r.srcs[0].t, t); assert.ok(Math.abs(r.srcs[0].o - 0.4) < 0.002); r.tick(0.65); assert.equal(r.S.stats().voices, 0, '0.6 s of it');
  assert.equal(r.S.play('brute-charge', 1, 0, 0, 1), false); assert.equal(r.S.play('crash', 1, 0, 2.5), true); assert.ok(Math.abs(r.srcs[1].t - r.ctx().currentTime - 2.5) < 1e-9);
  assert.equal(r.S.play('player-hurt', 0), false, 'too far to hear = no voice');
});

test('THE LOOPS: asked every frame = ONE source; its start once, then its window; a blink is bridged; a clean stop; another gun; leaving + back; the seat\'s own', async () => {
  const r = rig(); r.S.load(); await settle();
  for (let i = 0; i < 100; i++) { assert.equal(r.S.loop('minigun', 0, true, 1, 0), true); r.S.loop('laser', 1, true, 0.5, -0.4); r.tick(1 / 60); }
  assert.equal(r.made(), 2); const [m] = r.srcs; assert.ok(m.loop && Math.abs(m.loopStart - at('minigun').loop[0]) < 1e-9 && Math.abs(m.loopEnd - at('minigun').loop[1]) < 1e-9 && m.o === 0, 'from its first sample (the spin-up), circling its window');
  assert.deepEqual(r.S.stats().loops, ['minigun', 'laser', null, null]);
  r.S.loop('minigun', 0, false); r.tick(0.05); r.S.loop('minigun', 0, true); assert.equal(r.made(), 2, 'a frame without a target does not restart it');
  for (let i = 0; i < 10; i++) { r.S.loop('minigun', 0, false); r.tick(1 / 60); } assert.equal(r.S.stats().loops[0], null); assert.ok(m.stopT > 0);
  r.S.loop('laser', 1, false); r.S.loop('minigun', 1, true); assert.equal(r.S.stats().loops[1], 'minigun', 'the gun swapped'); r.S.loop('laser', 1, false); assert.equal(r.S.stats().loops[1], 'minigun', 'the old gun\'s "off" touches nothing');
  const n = r.made(); for (const b of r.beds) b.pause('left'); assert.deepEqual(r.S.stats().loops, [null, null, null, null]); assert.equal(r.S.loop('minigun', 1, true), false); assert.equal(r.S.play('railgun'), false, 'left = silent'); assert.equal(r.made(), n);
  for (const b of r.beds) b.resume(); r.tick(0.2); assert.equal(r.S.loop('minigun', 1, true), true, 'back: the frame starts it');
  r.E.hushed = true; r.S.loop('minigun', 1, true); assert.equal(r.S.stats().voices, 0, 'muted: it stops'); r.E.hushed = false; r.tick(0.2); r.S.loop('minigun', 1, true);
  r.S.quiet(); assert.equal(r.S.stats().voices, 0); assert.equal(r.S.loop('laser', 9, true), false); assert.equal(r.S.play('laser'), false, 'a loop is loop()\'s');
});

test('ON / OFF, a new context, close: off = all stops + nothing starts; iOS\'s rebuild = the new context\'s own buffers + voices; close lets every listener + bed go', async () => {
  const r = rig(); r.S.on = false; r.S.load(); await settle(); assert.equal(r.asked.length, 0, 'off: not even fetched'); r.S.on = true; await settle(); assert.equal(r.S.ready(), true);
  r.S.play('overlord-slam'); r.S.loop('laser', 0, true); r.S.on = false; assert.equal(r.S.stats().voices, 0); assert.equal(r.S.play('railgun'), false); r.S.on = true; r.tick(0.2); assert.equal(r.S.play('railgun'), true);
  for (let i = 0; i < 6; i++) { r.S.play('wave-start'); r.tick(0.6); } r.newCtx(); await settle(); assert.equal(r.S.stats().voices, 0); assert.equal(r.S.play('railgun'), true, 'after the rebuild');
  assert.equal(r.beds.size, 1); r.S.close(); r.S.close(); await settle(); assert.deepEqual([r.beds.size, r.hush.size, r.rebuild.size], [0, 0, 0]); assert.equal(r.S.play('railgun'), false); assert.equal(r.S.stats().voices, 0); r.S.load(); assert.equal(r.asked.length, 22);
});

test('ZERO GARBAGE IN A LIVE FRAME (as source): play / loop / stop / quiet / the duck / admit make nothing but the ONE buffer source; no Math.random, no Date, no timer', () => {
  const body = (src, head) => { const a = src.indexOf(head); assert.ok(a >= 0, head); let i = src.indexOf(') {', a) + 2, d = 0; for (let j = i; j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}' && --d === 0) return src.slice(i + 1, j); } throw new Error(head); };
  const sfx = read('js/games/lightsout/sfx.js'), snd = read('js/games/lightsout/sounds.js');
  const parts = ['play(id, k', 'loop(id, slot', 'stop(id)', 'quiet()', 'end(v', 'dip(d', 'undip()', 'count(t)', 'live()'].map(h => [h, body(sfx, `function ${h}`)]).concat([['admit', body(snd, 'export function admit(')]]);
  for (const [h, b] of parts) {
    const c = b.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    assert.doesNotMatch(c, /=>|\bnew\b|\.\.\.|\bfor \(const\b|\.(map|filter|find|forEach|slice|push|concat|sort)\(|`|Object\.|= ?\[|= ?\{|\(\[|\(\{|Math\.random|Date|setTimeout|addEventListener|onended/, `${h}: makes nothing`);
  }
  assert.equal((parts[0][1].match(/createBufferSource/g) || []).length, 1); assert.equal((sfx.match(/ctx\.createBufferSource/g) || []).length, 2, 'one a play, one a loop\'s start');
  assert.doesNotMatch(sfx, /\.state\b/, 'an effect asks isUnlocked(), never the context\'s state');
  assert.match(sfx, /__nsAudioBeds/, 'the loops are beds');
  for (const f of ['sounds.js', 'sound-data.js']) assert.doesNotMatch(read(`js/games/lightsout/${f}`).replace(/\/\/.*$/gm, ''), /AudioContext|document|window|fetch|localStorage/, `${f} is pure`);
});
