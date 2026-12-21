// THE DAILIES' SOUND ENGINE (js/daily/sfx.js) — THE BUG HUNT, Dec 21: a sound held by THE FIRST-TAP CATCH keeps its word; a file that arrives late is
// never played late; nothing sounds after leaving the game (stop()). A fake AudioContext + a fake console engine; no browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

const E = globalThis.__E = { on: true, ctx: null, bus: null };
const engineUrl = new URL('../js/audio/engine.js', import.meta.url).href;
const fake = `data:text/javascript,${encodeURIComponent('const E=globalThis.__E;export const getContext=()=>E.ctx,getSfxBus=()=>E.bus,isUnlocked=()=>E.on,audioUnlocked=()=>E.on,onUnlock=()=>{};')}`;
register(`data:text/javascript,${encodeURIComponent(`export async function resolve(s,c,n){const r=await n(s,c);return r.url===${JSON.stringify(engineUrl)}?{url:${JSON.stringify(fake)},shortCircuit:true,format:'module'}:r}`)}`);

const nodes = [];
const P = () => ({ value: 1, setValueAtTime(v) { this.value = v; }, linearRampToValueAtTime(v) { this.value = v; }, exponentialRampToValueAtTime(v) { this.value = v; }, cancelScheduledValues() {}, setTargetAtTime(v) { this.value = v; } });
const N = kind => { const n = { kind, type: '', frequency: P(), detune: P(), gain: P(), Q: P(), playbackRate: P(), outs: [], connect(o) { this.outs.push(o); }, disconnect() { this.outs = []; }, start() { this.started = true; }, stop() {} }; nodes.push(n); return n; };
E.bus = N('bus');
E.ctx = { sampleRate: 8000, currentTime: 0, destination: {}, createGain: () => N('gain'), createBiquadFilter: () => N('filter'), createOscillator: () => N('osc'), createBufferSource: () => N('src'), createBuffer: (a, n) => ({ getChannelData: () => new Float32Array(n) }), decodeAudioData: (a, res) => res({ duration: 3 }), addEventListener() {} };
/** the sources started that still reach the SFX bus at a level above 0 */
const heard = () => nodes.filter(n => (n.kind === 'osc' || n.kind === 'src') && n.started && reaches(n));
const reaches = n => n === E.bus || (n.kind === 'gain' && n.cut ? false : n.outs.some(o => (o.kind === 'gain' && o.gain.value === 0 ? false : reaches(o))));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const { createDailySfx, CATCH_MS } = await import('../js/daily/sfx.js');
const { glowSfx } = await import('../js/games/glow/sfx.js');

test('GLOW WORDS: a word\'s riff held for the first tap is still THAT word\'s riff (its length, its look)', async () => {
  const count = () => { const n = nodes.filter(x => x.kind === 'osc' && x.started).length; nodes.length = 0; return n; };
  await sleep(200); nodes.length = 0;
  glowSfx.word('STANDING', 'day'); const live = count();
  await sleep(120); E.on = false; glowSfx.word('STANDING', 'day'); E.on = true; await sleep(80);
  assert.equal(count(), live);
});

test('a FILE that comes in seconds late is not played late (the first-tap rule: never past CATCH_MS); in time it plays', async () => {
  let wait = CATCH_MS + 300; const f0 = globalThis.fetch;
  globalThis.fetch = async () => { await sleep(wait); return { ok: true, arrayBuffer: async () => new ArrayBuffer(8) }; };
  try {
    const A = createDailySfx({ dir: new URL('https://x.test/'), sounds: { win: ['win', 1, 0] } }); A.play('win'); await sleep(wait + 150);
    assert.equal(A.played().length, 0, 'late = dropped');
    A.play('win'); assert.equal(A.played().length, 1, 'loaded now: at once');
    wait = 60;
    const B = createDailySfx({ dir: new URL('https://x.test/'), sounds: { win: ['win', 1, 0] } }); B.play('win'); await sleep(200);
    assert.equal(B.played().length, 1, 'a quick load still plays');
  } finally { globalThis.fetch = f0; }
});

test('LEAVING: stop() — what sounds is cut, what is held or loading never starts; the next visit sounds again', async () => {
  nodes.length = 0;
  const f0 = globalThis.fetch; globalThis.fetch = async () => { await sleep(80); return { ok: true, arrayBuffer: async () => new ArrayBuffer(8) }; };
  try {
    const S = createDailySfx({ dir: new URL('https://x.test/'), sounds: { hum: [{ synth: (c, out) => { const o = c.createOscillator(); o.connect(out); o.start(); } }, 1, 0], file: ['f', 1, 0] } });
    S.play('hum'); assert.equal(heard().length, 1);
    S.play('file'); S.stop(); await sleep(250);
    assert.equal(heard().length, 0, 'cut'); assert.equal(S.played().filter(x => x.name === 'file').length, 0, 'a load in flight never starts');
    E.on = false; S.play('hum'); S.stop(); E.on = true; await sleep(CATCH_MS + 60); assert.equal(heard().length, 0, 'a held one neither');
    S.play('hum'); assert.equal(heard().length, 1, 'back in the game: it sounds');
  } finally { globalThis.fetch = f0; }
});

test('the three games stop their sounds as their screen goes', async () => {
  const { readFileSync } = await import('node:fs'), read = f => readFileSync(new URL(`../js/games/${f}`, import.meta.url), 'utf8');
  for (const [f, call] of [['password/view.js', 'pwSfxStop()'], ['coastclear/view.js', 'ccSfxStop()'], ['glow/daily-run.js', 'glowSfx.stop()']]) assert.ok(read(f).split('unmount() {')[1].slice(0, 1200).includes(call), f);
});
