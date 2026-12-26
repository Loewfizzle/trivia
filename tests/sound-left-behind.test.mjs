// THE HOTFIX PASS — SOUND LEFT BEHIND (docs/audio.md): BORDERLINE's one player for the page (ten visits = one set of listeners, the sounds still play, an old visit
// can not cut the new one's) and BREACH's own context, asleep from the close to the next opening.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const param = () => ({ value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {}, setValueCurveAtTime() {}, cancelScheduledValues() {} });
const node = x => ({ connect() {}, disconnect() {}, ...x });
const tick = () => new Promise(r => setImmediate(r));

test('BORDERLINE: ten visits = ONE player, one set of listeners; every visit sounds; a visit that is over neither plays nor cuts the next', async () => {
  const { pageSfx } = await import('../js/games/borderline/sfx.js');
  const n = { bed: 0, hush: 0, rebuild: 0, unlock: 0, files: 0 }, made = [];
  const ctx = { currentTime: 1, destination: node(), createDynamicsCompressor: () => node({ threshold: param(), knee: param(), ratio: param(), attack: param(), release: param() }), createGain: () => node({ gain: param() }), createWaveShaper: () => node({}), createBufferSource() { const s = node({ playbackRate: param(), stopped: false, start() {}, stop() { s.stopped = true; } }); made.push(s); return s; } };
  const eng = { getContext: () => ctx, getSfxBus: () => null, isUnlocked: () => true, effects: () => true, holdBed() { n.bed++; return () => {}; }, onHush() { n.hush++; return () => {}; }, onRebuild() { n.rebuild++; return () => {}; }, onUnlock() { n.unlock++; return () => {}; } };
  const opts = { eng, fetchFn: async () => { n.files++; return { ok: true, arrayBuffer: async () => new ArrayBuffer(8) }; }, decode: async () => ({ duration: 1, length: 44100, sampleRate: 44100, numberOfChannels: 1, getChannelData: () => new Float32Array(44100).fill(0.5) }) };
  let old = null;
  for (let i = 0; i < 10; i++) {
    const s = pageSfx(opts); assert.equal(await s.load(), 17); ctx.currentTime += 5;
    assert.equal(s.play('right'), true, `visit ${i + 1} sounds`); const mine = made.at(-1);
    if (old) { old.quiet(); assert.equal(mine.stopped, false, 'the old visit goes: the new one is not cut'); assert.equal(old.play('lock'), false); }
    old = s; if (i % 2) { s.quiet(); assert.equal(mine.stopped, true); }
  }
  assert.deepEqual(n, { bed: 1, hush: 1, rebuild: 1, unlock: 1, files: 17 });
  for (const f of ['daily-run.js', 'view.js']) { const s = read(`js/games/borderline/${f}`); assert.match(s, /pageSfx\(\)/); assert.doesNotMatch(s, /createSfx/, `${f}: never a player of its own`); }
});

test('BREACH: closed = its context sleeps; the page coming back or a late resume never wakes it; opened again = it wakes', async () => {
  const before = { AC: globalThis.AudioContext, doc: globalThis.document, add: globalThis.addEventListener }, L = {}, made = [], held = []; let hold = false;
  globalThis.document = { hidden: false }; globalThis.addEventListener = (k, f) => { (L[k] = L[k] || []).push(f); };
  globalThis.AudioContext = class {
    constructor() { made.push(this); this.state = 'suspended'; this.sampleRate = 8000; this.currentTime = 0; this.destination = node(); this.resumes = 0; }
    resume() { this.resumes++; const go = () => { this.state = 'running'; }; if (hold) return new Promise(ok => held.push(() => { go(); ok(); })); go(); return Promise.resolve(); }
    suspend() { this.state = 'suspended'; return Promise.resolve(); }
    createGain() { return node({ gain: param() }); } createDynamicsCompressor() { return node({ threshold: param(), knee: param(), ratio: param(), attack: param(), release: param() }); }
    createConvolver() { return node({}); } createBuffer(c, n) { const d = new Float32Array(n); return { getChannelData: () => d }; } createBufferSource() { return node({ start() {}, stop() {} }); }
  };
  try {
    const T = await import('../js/games/breach/tones.js'); let woke = 0, slept = 0; T.onWake(() => { woke++; }); T.onSleep(() => { slept++; });
    const vis = async h => { document.hidden = h; for (const f of L.visibilitychange || []) f(); await tick(); };
    const close = T.open(); assert.equal(T.unlock(), true); await tick(); const c = made[0]; assert.equal(c.state, 'running'); assert.equal(T.isUnlocked(), true);
    await vis(true); await vis(false); assert.equal(T.isUnlocked(), true, 'open: the page coming back wakes it, as ever');
    close(); await tick(); assert.equal(c.state, 'suspended'); assert.equal(T.isUnlocked(), false); assert.ok(slept >= 2, 'its beds stop');
    const asked = c.resumes, w = woke; await vis(true); await vis(false); assert.equal(T.unlock(), false); close(); await tick(); assert.equal(c.resumes, asked, 'closed: nobody asks'); assert.equal(c.state, 'suspended'); assert.equal(woke, w);
    const two = T.open(); await tick(); assert.equal(c.state, 'running', 'opened again'); assert.equal(T.isUnlocked(), true); assert.equal(made.length, 1, 'the same context');
    const three = T.open(); two(); await tick(); assert.equal(c.state, 'running', 'the next one opened before the last one closed'); three(); await tick(); assert.equal(c.state, 'suspended');
    hold = true; const four = T.open(); four(); for (const f of held.splice(0)) f(); await tick(); assert.equal(c.state, 'suspended', 'a resume that lands after the close: back to sleep'); assert.equal(T.isUnlocked(), false);
    const five = T.open(); T.unlock(); five(); for (const f of held.splice(0)) f(); await tick(); await tick(); assert.equal(c.state, 'suspended'); assert.equal(T.isUnlocked(), false);
  } finally { globalThis.AudioContext = before.AC; globalThis.document = before.doc; globalThis.addEventListener = before.add; }
  const lab = read('js/games/breach/lab.js'); assert.match(lab, /const shutSound = DAILY \? tones\.open\(\) : null;/, 'the daily only: the lab pages stay as they are'); assert.match(lab, /try \{ shutSound\(\); \}/);
});
