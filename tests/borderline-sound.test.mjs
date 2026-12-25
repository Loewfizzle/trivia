// BORDERLINE P2 — THE SOUND (docs/borderline.md "THE SOUND"): the files are the set's, the mix, what sounds when through a whole run, the climb of the reveals, and the player: silent when it
// must be, nothing queued, everything stopped at once.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { SET, SET_V } from '../js/games/borderline/sfx-set.js';
import { MIX, CLIMB, QUIET, VOICES, TOP, ceiling, rateOf, lin } from '../js/games/borderline/mix.js';
import { createSound } from '../js/games/borderline/sound.js';
import { deal } from '../js/games/borderline/questions.js';
import { leftOf, createRun, step, start, answer, askOf, choose, tapState, lockIn, shownOf, skip } from '../js/games/borderline/stop.js';

const DIR = new URL('../assets/borderline/sound/', import.meta.url), PICKS = ['burst', 'capital', 'drop', 'finish', 'lock', 'lockin', 'perfect', 'place', 'pulse', 'reveal-note', 'right', 'spin-whoosh', 'tap', 'tick', 'unplace', 'wave', 'wrong'];
test('THE FILES: the owner\'s seventeen picks, each in the mix, together under 260 KB', () => {
  assert.deepEqual(Object.keys(SET).sort(), PICKS); assert.deepEqual(Object.keys(MIX).sort(), PICKS); assert.deepEqual(readdirSync(DIR).sort(), PICKS.map(n => `${n}.mp3`)); assert.ok(readdirSync(DIR).reduce((t, f) => t + statSync(new URL(f, DIR)).size, 0) < 260 * 1024); assert.match(SET_V, /^[0-9a-f]{10}$/);
  for (const n of PICKS) { const b = readFileSync(new URL(`${n}.mp3`, DIR)); assert.ok(b[0] === 0xff && (b[1] & 0xe0) === 0xe0, `${n}: plain MP3, no tag`); assert.ok(SET[n].phone > -28 && SET[n].phone < -19, n); }
});
test('THE MIX: `place` is brought up to the rest (it is 7 dB under them in its file), the ticks are soft + at most 15 a second, nothing leaves above −1 dBFS', () => {
  const heard = n => SET[n].phone + MIX[n][0]; assert.ok(Math.abs(heard('place') - heard('unplace')) < 1, `${heard('place')} ${heard('unplace')}`); for (const n of PICKS) if (n !== 'tick') assert.ok(heard(n) > heard('tick') + 8, n); assert.ok(PICKS.every(n => heard(n) < -24), 'nothing startles'); assert.ok(MIX.tick[1] >= 1000 / 15 - 0.1); assert.ok(QUIET <= -5);
  assert.deepEqual([...CLIMB], [0, 3, 5, 7, 12]); assert.ok(Math.abs(rateOf(12) - 2) < 1e-12); for (let x = -8; x <= 8; x += 0.01) assert.ok(Math.abs(ceiling(x)) <= TOP + 1e-9); assert.ok(ceiling(0.4) === 0.4 || Math.abs(ceiling(0.4) - 0.4) < 1e-9);
});

/** a run played by the frame as the stage does it: every step's sound, the state reveals one by one */
function play({ part = 'all', right = () => true, skips = false } = {}) {
  const log = [], sfx = { load() {}, quiet() { log.push(['quiet', T]); }, play(n, o = {}) { log.push([n, T, o]); return true; } }, S = createSound(sfx), r = createRun(deal('t', { part }), 0); let T = 0, shown = 0, n = 0; const began = p => { if (p === 'all') return; S.play(p, r, p === 'tell' ? { ok: r.ok, q: r.leg ? 1 : r.q } : null); if (p === 'show') shown = 0; };
  start(r, 0); began(r.phase);
  while (r.phase !== 'end' && T < 4e5) { T += 16; for (const p of step(r, T)) began(p); if (r.phase === 'q' && leftOf(r, T) < 2600) { n++; answer(r, right(n) ? askOf(r).right : (askOf(r).right + 1) % 4, T); began('held'); } if (r.phase === 'find' && T - r.at > 1000) { r.states.forEach((s, i) => { choose(r, i, T); tapState(r, right(100 + i) ? s.key : ['AK', 'HI', 'TX', 'CA', 'FL', 'WA'].find(k => !r.states.some(q => q.key === k) && !r.find.put.includes(k)), T); S.play('place'); }); lockIn(r, T); began('fheld'); } if (r.phase === 'show') { const m = shownOf(r, T); while (shown < m) { S.play('state', shown, r.smarks[shown][0]); shown++; } } if (skips) { const p = skip(r, T); if (p && p !== 'all') { S.quiet(); began(p); } } S.frame(r, T, {}); }
  return { log, r, of: k => log.filter(l => l[0] === k) };
}
test('A PERFECT RUN: every sound in its place; the notes climb 0, 3, 5, 7, 12; perfect at the end, not finish', () => {
  const { of } = play(); assert.equal(of('spin-whoosh').length, 6); assert.equal(of('drop').length, 5); assert.equal(of('lock').length, 11, 'the spin lands, the country stands (five times each), America is there'); assert.equal(of('right').length, 5); assert.equal(of('wrong').length, 0); assert.equal(of('capital').length, 10); assert.equal(of('burst').length, 10); assert.equal(of('wave').length, 6); assert.equal(of('place').length, 5); assert.equal(of('lockin').length, 1); assert.equal(of('perfect').length, 1); assert.equal(of('finish').length, 0);
  assert.deepEqual(of('reveal-note').map(l => Math.round(12 * Math.log2(l[2].rate))), [0, 3, 5, 7, 12]); for (const [i, d] of of('drop').entries()) { const L = of('lock').map(l => l[1] - d[1]); assert.ok(L.some(v => v > 1600 && v < 1900), 'the lock as the country stands'); assert.ok(L.some(v => v < -880 && v > -930), 'the lock as the spin lands on it'); void i; } assert.ok(of('burst').every((b, i) => b[2].at > of('capital')[i][2].at), 'the city, then the burst'); assert.equal(of('pulse').length, 15, 'answered with 2.6 s left: one beat each');
});
test('MISSES: a quiet wrong, no climb; the first reveal\'s own wrong is the louder one; finish at the end; nobody answers: three beats a question', () => {
  const { of } = play({ right: n => n !== 101 && n !== 103 && n !== 1 && n !== 2 }); assert.deepEqual(of('reveal-note').map(l => Math.round(12 * Math.log2(l[2].rate))), [0, 3, 5]); assert.equal(of('wrong').length, 4); assert.equal(of('wrong')[0][2].db ?? 0, 0); assert.ok(of('wrong').slice(1).every(l => l[2].db === QUIET)); assert.equal(of('finish').length, 1); assert.equal(of('perfect').length, 0);
  const S = [], s = createSound({ load() {}, quiet() {}, play: n => S.push(n) }), r = createRun(deal('t', { part: 'world', n: 1 }), 0); start(r, 0); let T = 0; while (r.phase !== 'tell') { T += 16; step(r, T); s.frame(r, T, {}); } assert.equal(S.filter(n => n === 'pulse').length, 3);
});
test('A SKIPPED scene stops its sounds: `quiet` before what comes next', () => { const { log } = play({ skips: true }); const q = log.filter(l => l[0] === 'quiet').length; assert.ok(q >= 15, `${q}`); });

function fakeCtx() { const made = [], param = () => ({ value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} }), node = x => ({ connect() {}, disconnect() {}, ...x }); return { currentTime: 1, destination: node(), made, createDynamicsCompressor: () => node({ threshold: param(), knee: param(), ratio: param(), attack: param(), release: param() }), createGain: () => node({ gain: param() }), createWaveShaper: () => node({}), createBufferSource() { const s = node({ playbackRate: param(), started: null, stopped: null, start(t) { s.started = t; }, stop(t) { s.stopped = t ?? 0; } }); made.push(s); return s; } }; }
test('THE PLAYER: locked, muted, off or away = nothing starts and nothing is queued; quiet() stops all, what was still to come too; never more than its voices', async () => {
  const { createSfx } = await import('../js/games/borderline/sfx.js'); const ctx = fakeCtx(); let open = false, fx = true, bed = null; const eng = { getContext: () => ctx, getSfxBus: () => null, isUnlocked: () => open, effects: () => fx, onRebuild() {}, onUnlock() {}, onHush() {}, holdBed: b => { bed = b; } };
  const s = createSfx({ eng, fetchFn: async u => (/tap\.mp3/.test(u) ? { ok: false } : { ok: true, arrayBuffer: async () => new ArrayBuffer(8) }), decode: async () => ({ duration: 1, length: 44100, sampleRate: 44100, numberOfChannels: 1, getChannelData: () => new Float32Array(44100).fill(0.5) }) });
  assert.equal(await s.load(), PICKS.length - 1); assert.equal(s.play('right'), false); assert.equal(ctx.made.length, 0); open = true; assert.equal(s.play('right'), true); assert.equal(s.play('right'), false, 'not twice at once'); assert.equal(s.play('tap'), false, 'a missing file: silence'); assert.equal(s.play('burst', { at: 0.6 }), true);
  s.quiet(); assert.ok(ctx.made.every(m => m.stopped != null)); assert.equal(s.stats().voices, 0); fx = false; assert.equal(s.play('lock'), false); fx = true; bed.pause(); assert.equal(s.play('lock'), false); bed.resume(); assert.equal(s.play('lock'), true); s.on = false; assert.equal(s.play('wave'), false); s.on = true;
  for (let i = 0; i < 60; i++) { ctx.currentTime += 0.05; s.play(PICKS[i % PICKS.length]); } assert.ok(s.stats().most <= VOICES, `${s.stats().most}`); assert.ok(lin(0) === 1);
});
