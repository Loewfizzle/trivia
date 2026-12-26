// BREACH — THE TONES (P2, P3 — docs/breach.md "THE SOUND"): made in code with Web Audio — no sound file. Polish, never a dependency:
// the game is fully playable muted, with audio locked, or with no Web Audio at all (every call here is then nothing).
//   THE KEY TONES  OPTION B, THE DARK ANALOG SYNTH (the owner's pick, Dec 18 — his spec TONES-B + its reference clip): A HUNGARIAN MINOR
//                  (every two keys >= 2 semitones apart): skull 220 · pyramid 261.63 · alien 311.13 · Saturn 349.23 · Bitcoin 415.30 ·
//                  bolt 523.25 Hz. Three sawtooths detuned -6 / 0 / +6 cents + a sine an octave below (0.6) -> a 12 dB low-pass from
//                  2600 Hz + 1.5 x the note closing to 1.5 x the note (never under 300) with a 90 ms time constant -> a 6 ms attack and an
//                  exponential decay (160 ms; gone by ~0.6 s) -> gentle tanh saturation (drive 1.5) -> a very short dark ECHO (0.6 s,
//                  ~25 % wet). NO long ring. A key cut by the next one releases in ~15 ms (one key sounding at a time).
//   UNDER THE PLAYBACK  (as in the clip) a faint low hum (110 / 110.6 / 220 / 330 Hz, soft saturation) swells in over 1.5 s while the
//                  code plays and fades ~1 s after the last key.
//   K1 — THE SCREEN-TEXT SOUND (the owner's pick, Dec 18 — his spec SCREEN-TEXT-K1 + its clip): a short sine BLIP a letter (1200 or
//                  2200 Hz, 35 ms, decay 20 ms; spaces silent), a low HUM (55 + 110 + 165 Hz) swelling in + out (a half sine) under the
//                  line, the "VERIFIED" ending: two quick notes UP (660 then 990 Hz, 90 ms apart, each with a soft octave). The same
//                  echo. CLEARLY QUIETER than the key tones (K1's bus ~10 dB under them) — never mistaken for a key.
//   THE ONE CONTEXT  sfx.js (the ElevenLabs set) plays through the same context + bus (`audio()`).
//   iPHONE      the context is created + resumed INSIDE the first touch (unlock()), with one silent buffer played (iOS's own rule);
//               a hidden page puts it to sleep, the next touch wakes it (THE GATE, below).
// Every voice is a pure PATCH (`ctx`, `dest`, the time): the same code renders offline (tests/integration/breach-sound.mjs compares the
// six tones + K1 with the owner's reference clips through an OfflineAudioContext).

// key -> its note (Hz), the keys in order: bolt · alien · Bitcoin / skull · Saturn · pyramid (low to high: skull A3 · pyramid C4 ·
// alien D#4 · Saturn F4 · Bitcoin G#4 · bolt C5 — A Hungarian minor)
export const NOTES = Object.freeze([523.25, 311.13, 415.30, 220.00, 349.23, 261.63]);
export const LEVEL = Object.freeze({ key: 0.45, playHum: 0.17, k1: 0.3, wet: 0.3, dry: 0.85 });
const DETUNE = [-6, 0, 6];                    // cents (≈ the spec's -0.35 / 0 / +0.35 %)
/** the sub an octave down: 0.6 (the spec) — but where it lands between 120 and 200 Hz (the pyramid, the alien, Saturn) it would hold
 *  more than 11 % of the tone (the reference clip's own alien + Saturn measure 82 % above 200 Hz): there 0.38, so EVERY tone keeps
 *  >= 89 % of its energy where a phone speaker plays (the owner's line; tests/integration/breach-sound.mjs measures it) */
export const subGain = f => (f / 2 >= 120 && f / 2 < 200 ? 0.38 : 0.6);

// ---------------------------------------------------------------------------------------------- THE PATCHES (pure: ctx + dest + time)
let tanhCache = null;
/** the saturation: tanh(1.5 · x) over an input of ±4 (the shaper sees x / 4) */
function shaperCurve() {
  if (tanhCache) return tanhCache;
  const n = 2048, c = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; c[i] = Math.tanh(1.5 * 4 * x); }
  return (tanhCache = c);
}
/** THE ECHO: a very short dark room — noise under a 0.13 s decay, 0.6 s long, smoothed (dark), one fixed seed */
export function echo(ctx) {
  const n = Math.round(ctx.sampleRate * 0.6), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  let a = 0x9e3779b9 >>> 0;
  const rnd = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 * 2 - 1; };
  const raw = new Float32Array(n);
  for (let i = 0; i < n; i++) raw[i] = rnd() * Math.exp(-i / ctx.sampleRate / 0.13);
  const W = Math.max(1, Math.round(40 * ctx.sampleRate / 48000)); let sum = 0, abs = 0;
  for (let i = 0; i < n; i++) { sum += raw[i] - (i >= W ? raw[i - W] : 0); d[i] = sum / W; abs += Math.abs(d[i]); }
  const k = 1 / (Math.sqrt(abs) * 8); for (let i = 0; i < n; i++) d[i] *= k;
  const cv = ctx.createConvolver(); cv.normalize = false; cv.buffer = b;
  return cv;
}
/** ONE KEY TONE at `t` (the context's time) into `dest`; returns its voice (for a cut) */
export function keyVoice(ctx, dest, k, t, level = LEVEL.key) {
  const f = NOTES[k], sum = ctx.createGain(), lp = ctx.createBiquadFilter(), env = ctx.createGain(), pre = ctx.createGain(), sh = ctx.createWaveShaper(), out = ctx.createGain();
  lp.type = 'lowpass'; lp.Q.value = Math.SQRT1_2;
  lp.frequency.setValueAtTime(2600 + 1.5 * f, t); lp.frequency.setTargetAtTime(Math.max(300, 1.5 * f), t, 0.09);
  env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(1, t + 0.006); env.gain.setTargetAtTime(0, t + 0.006, 0.16);
  pre.gain.value = 0.25; sh.curve = shaperCurve(); sh.oversample = '2x'; out.gain.value = level;
  const oscs = DETUNE.map(c => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = c; o.connect(sum); return o; });
  const sub = ctx.createOscillator(), sg = ctx.createGain(); sub.type = 'sine'; sub.frequency.value = f / 2; sg.gain.value = subGain(f); sub.connect(sg); sg.connect(sum); oscs.push(sub);
  sum.connect(lp); lp.connect(env); env.connect(pre); pre.connect(sh); sh.connect(out); out.connect(dest);
  for (const o of oscs) { o.start(t); o.stop(t + 0.75); }
  return { out, oscs, end: t + 0.75 };
}
/** a voice cut at `at` (the next key took over): ~15 ms, no tail under it */
export function cutVoice(v, at) {
  try { v.out.gain.cancelScheduledValues(at); v.out.gain.setValueAtTime(v.out.gain.value, at); v.out.gain.setTargetAtTime(0, at, 0.005); for (const o of v.oscs) o.stop(at + 0.05); } catch { /* already stopped */ }
}
/** THE PLAYBACK HUM: from `t0`, swelling in over 1.5 s, out ~1 s after `t1` (the last key) */
export function playHum(ctx, dest, t0, t1, level = LEVEL.playHum) {
  const sum = ctx.createGain(), pre = ctx.createGain(), sh = ctx.createWaveShaper(), env = ctx.createGain(), end = Math.max(t0 + 0.4, t1) + 1.05;
  sum.gain.value = 0.06; pre.gain.value = 2 / 4; sh.curve = shaperCurve(); sh.oversample = 'none';   // tanh(2·Σ·0.06) — the shaper's ±4 range
  env.gain.setValueAtTime(0, t0); env.gain.linearRampToValueAtTime(level, t0 + 1.5); env.gain.setValueAtTime(level, Math.max(t0 + 1.5, t1));
  env.gain.linearRampToValueAtTime(0, end);
  const oscs = [110, 110.6, 220, 330].map(f => { const o = ctx.createOscillator(); o.frequency.value = f; o.connect(sum); o.start(t0); o.stop(end + 0.05); return o; });
  sum.connect(pre); pre.connect(sh); sh.connect(env); env.connect(dest);
  return { out: env, oscs, end };
}
/** K1: one letter's BLIP (1200 or 2200 Hz) */
export function blip(ctx, dest, t, high, level = LEVEL.k1) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.value = high ? 2200 : 1200;
  g.gain.setValueAtTime(0.35 * level, t); g.gain.setTargetAtTime(0, t, 0.02);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + 0.035);
}
/** K1: the HUM under a line `d` s long (its typing + 0.3 s): 55 + 110 + 165 Hz in a half-sine swell */
export function lineHum(ctx, dest, t, d, level = LEVEL.k1) {
  const g = ctx.createGain(), n = 64, curve = new Float32Array(n);
  for (let i = 0; i < n; i++) curve[i] = Math.sin(Math.PI * i / (n - 1)) * 0.18 * level;
  g.gain.setValueAtTime(0, t); g.gain.setValueCurveAtTime(curve, t, Math.max(0.05, d));
  for (const [f, w] of [[55, 1], [110, 0.6], [165, 0.3]]) {
    const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.value = f; og.gain.value = w; o.connect(og); og.connect(g); o.start(t); o.stop(t + d + 0.05);
  }
  g.connect(dest);
}
/** K1: "VERIFIED" — two quick notes up (660, then 990 Hz 90 ms later), each with a soft octave */
export function verified(ctx, dest, t, level = LEVEL.k1) {
  [660, 990].forEach((f, i) => {
    const at = t + i * 0.09, g = ctx.createGain();
    g.gain.setValueAtTime(0.4 * level, at); g.gain.setTargetAtTime(0, at, 0.06);
    for (const [ff, w] of [[f, 1], [2 * f, 0.3]]) { const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.value = ff; og.gain.value = w; o.connect(og); og.connect(g); o.start(at); o.stop(at + 0.16); }
    g.connect(dest);
  });
}
/** the bus every voice goes into: a dry path + THE ECHO's send, both into `out` */
export function bus(ctx, out) {
  const input = ctx.createGain(), dry = ctx.createGain(), wet = ctx.createGain(), cv = echo(ctx);
  dry.gain.value = LEVEL.dry; wet.gain.value = LEVEL.wet;
  input.connect(dry); dry.connect(out); input.connect(cv); cv.connect(wet); wet.connect(out);
  return input;
}

// ---------------------------------------------------------------------------------------------- THE LIVE CONTEXT (the lab's)
let ctx = null, master = null, voiceIn = null, rawIn = null, awake = false, muted = false, users = 0, shut = false;
/** the context runs (again), with no touch: the page came back, BREACH was opened again (iOS may still wait for one) */
function wake() { ctx.resume().then(() => { if (shut) { rest(); return; } if (!document.hidden && !awake) { awake = true; for (const f of wakers) f(); } }, () => {}); }
function rest() { awake = false; try { const p = ctx.suspend(); if (p && p.catch) p.catch(() => {}); } catch { /* polish */ } }
/** THE DAILY OPENS (THE HOTFIX PASS) → its close(): once the last one is closed the context SLEEPS and nothing wakes it (a page coming back, a
 *  resume still on its way) until BREACH is opened again. The lab pages never open or close: theirs is as it always was. */
export function open() {
  let mine = true; users++; if (shut) { shut = false; if (ctx && !document.hidden) wake(); }
  return () => { if (!mine) return; mine = false; if (--users > 0) return; shut = true; if (!ctx) return; silence(); for (const f of sleepers) f(); rest(); };
}
/** a context was made in an earlier visit: the room may hum as soon as it wakes */
export const heard = () => !!ctx;
const held = new Map(), sleepers = new Set(), wakers = new Set();
// THE GATE (the site's rule — docs/audio.md: an effect never reads the context's state): AWAKE = the context's resume() has RESOLVED
// since the page was last hidden (a call, a lock, an app switch puts it to sleep; the next touch wakes it). The ONE wire to the speakers
// is the master's: every voice → the bus → the limiter → the master → ctx.destination (tests/audio-hush.test.mjs).
export const isUnlocked = () => awake && !!ctx;
/** the first touch: make + wake the context (iOS answers only inside a gesture). Safe to call on every touch. */
export function unlock() {
  if (shut) return false;
  try {
    if (!ctx) {
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC({ latencyHint: 'interactive' });
      master = ctx.createGain(); master.gain.value = muted ? 0 : 1;
      // the SAFETY LIMITER: the mix is levelled in the files (sfx-set.js) + LEVEL above; this only catches a sum (a moment over a tone over the hum)
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -4; comp.knee.value = 3; comp.ratio.value = 12; comp.attack.value = 0.002; comp.release.value = 0.12;
      comp.connect(master); master.connect(ctx.destination);
      rawIn = comp; voiceIn = bus(ctx, comp);
      const b = ctx.createBuffer(1, 1, 22050), src = ctx.createBufferSource(); src.buffer = b; src.connect(master); src.start(0);   // (iOS: one silent buffer inside the gesture)
      addEventListener('visibilitychange', () => {
        if (shut) return;
        if (document.hidden) { awake = false; silence(); for (const f of sleepers) f(); }
        else wake();   // (desktop + Android wake without a touch; iOS waits for one)
      });
    }
    const was = awake;
    // inside the touch: the resume is asked NOW, so what this touch starts (the run's crt-on, LAYER 01's K1) is scheduled on a context
    // that runs as soon as it resumes — the P3 reviewer: waiting for the promise left the first touch's sounds silent
    if (!document.hidden) awake = true;
    ctx.resume().then(() => { awake = !document.hidden; if (shut) { rest(); return; } if (awake && !was) for (const f of wakers) f(); }, () => { awake = false; });
    return true;
  } catch { return false; }
}
/** the one context + its two ways in: `voices` (through THE ECHO) and `raw` (the ElevenLabs set: dry) — null until unlocked */
export const audio = () => (isUnlocked() ? { ctx, voices: voiceIn, raw: rawIn } : null);
/** sfx.js's hooks: a hidden page (stop the beds) · awake again (start them) */
export function onSleep(f) { sleepers.add(f); }
export function onWake(f) { wakers.add(f); }
export const isOn = () => isUnlocked() && !muted;
export function setMuted(m) { muted = !!m; if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.01); }
export const isMuted = () => muted;

/** key k's tone NOW (a tap, or the playback's key) — the last key's tone is cut (one key sounding at a time) */
export function play(k) {
  if (!isUnlocked() || muted) return;
  stopAll();
  held.set(k, keyVoice(ctx, voiceIn, k, ctx.currentTime));
}
/** key k's tone ends early (`cut` = a new key takes over). A tone otherwise decays by itself (no hold, no ring) */
export function stop(k, cut) {
  const v = held.get(k); if (!v || !ctx) return;
  held.delete(k);
  if (cut) cutVoice(v, ctx.currentTime);
}
export function stopAll() { for (const k of [...held.keys()]) stop(k, true); }
// what is SCHEDULED ahead (the playback hum, a line's K1) goes through its own gain, kept here, so a LEAVE silences it at once
// (silence()) — the P3 reviewer: the old line's blips played on under the replayed one
const ahead = new Set();
function track(g, until) { const t = ctx.currentTime; for (const x of ahead) if (x.until < t) ahead.delete(x); ahead.add({ g, until }); return g; }
/** a leave (a hidden page, a reload): every key, the playback hum and every line's K1 still to come — silent now */
export function silence() {
  stopAll();
  if (!ctx) return;
  for (const x of ahead) { try { x.g.gain.cancelScheduledValues(ctx.currentTime); x.g.gain.setValueAtTime(0, ctx.currentTime); x.g.disconnect(); } catch { /* gone */ } }
  ahead.clear();
}

/** THE PLAYBACK HUM for a playback `ms` long from now (its last key ends then) */
export function hold(ms) {
  if (!isUnlocked() || muted) return;
  const t = ctx.currentTime, h = playHum(ctx, voiceIn, t, t + ms / 1000); track(h.out, h.end + 0.1);
}
/** K1 for a status line: a blip at each typed letter (spaces silent), the hum under it, the "verified" at its end. `at` = the letters'
 *  times (ms from now), `verify` = the ending's (ms from now; < 0 = none: the win's symbols type with no "verified" until the Enter) */
export function k1(text, at, verify) {
  if (!isUnlocked() || muted || !at.length) return;
  const g = ctx.createGain(); g.connect(voiceIn);
  k1Patch(ctx, g, ctx.currentTime, text, at, verify);
  track(g, ctx.currentTime + (Math.max(at[at.length - 1], verify) + 800) / 1000);
}
/** K1's PATCH (pure — the live k1() above and the offline render of tests/integration/breach-sound.mjs): from `t`, a blip at each
 *  letter's time (ms; spaces + times already past silent — 1200 or 2200 Hz by a fixed dice), the hum under the line, the "verified" */
export function k1Patch(c, dest, t, text, at, verify) {
  let a = 0x2545f491 ^ text.length;
  for (let i = 0; i < at.length; i++) {
    if (text[i] === ' ' || at[i] < 0) continue;
    a = Math.imul(a ^ (a >>> 15), 0x2c1b3c6d) >>> 0;
    blip(c, dest, t + at[i] / 1000, (a & 1) === 1);
  }
  const first = Math.max(0, at[0]) / 1000, last = at[at.length - 1] / 1000;
  lineHum(c, dest, t + first, last - first + 0.3);
  if (verify >= 0) verified(c, dest, t + verify / 1000);
}
/** K1's "verified" alone (the win's Enter) */
export function enter() { if (isUnlocked() && !muted) verified(ctx, voiceIn, ctx.currentTime); }
/** one K1 blip now (the win's scramble) */
export function tick(high) { if (isUnlocked() && !muted) blip(ctx, voiceIn, ctx.currentTime, high); }
