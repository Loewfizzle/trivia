// GLOW WORDS — THE SOUNDS (THE PAD MACHINE, Dec 21 — docs/glow.md "THE PAD MACHINE"; the owner: "built in code — an 80s drum machine"): every
// sound SYNTHESIZED on the Web Audio context — no files, nothing to fetch or decode (DAILY B's Grok sound files + their credits are gone).
// Played by THE DAILIES' ONE SOUND ENGINE (js/daily/sfx.js — its SYNTH entries: the SFX bus → the console's limiter, THE ONE MUTE, THE
// FIRST-TAP CATCH, the log); audio is POLISH: before the unlock, muted, a dead context — nothing plays, nothing throws.
//   PAD NOTES on the pentatonic climb (play.js#SCALE — a long word climbs, the top note held): night = an analog-synth PLUCK (saw + square,
//   a resonant low-pass with a fast filter sweep, ~180 ms) · day = a warm FM BELL / electric piano (~220 ms). Instant on the touch.
//   A VALID WORD = its own notes replayed as a fast RIFF (≤ 60 ms apart) + a drum hit: 3–5 letters a snappy CLAP · 6–7 KICK + CLAP · 8+ a short
//   FILL (kick · snare · kick · clap). The drums 808-style: the kick a sine with a pitch drop, the snare + the clap filtered noise bursts.
//   WRONG = a low detuned square "bwomp" with a pitch drop (~250 ms) · FOUND again = a quiet muted blip · THE TICK (the last 10 s) = a closed
//   hi-hat · TIME'S UP = a 4-hit fill ending on a crash-like noise swell (per look) · the 3 · 2 · 1 = a rim tick · a UI tap = a soft rim click.
// THE MIX (one table — GAIN below; measured on tests/integration/glow-sounds.html's LEVELS: every sound's peak + RMS rendered offline, the
// notes the softest, the drums over them, time's up the loudest — nothing jumps out). Every builder is PURE over (ctx, out, t0, …) so the
// listen page + the clips render the exact same sounds on an OfflineAudioContext.
//   glowSfx.note(k, look) · word(w, look) · wrong(look) · again() · tick() · count(n) · timesUp(look) · tap() · bytes() · played()
import { createDailySfx } from '../../daily/sfx.js';
import { noteRate } from './play.js';

export const BASE_HZ = Object.freeze({ night: 440, day: 440 });   // (the climb's 0 — its first note 5 semitones under: E4)
export const RIFF_MS = 52;                                          // (the riff's step — the owner: ≤ 60 ms apart)
export const GAIN = Object.freeze({ pluck: 0.2, bell: 0.22, riff: 0.7, kick: 0.62, snare: 0.36, clap: 0.42, hat: 0.13, bwomp: 0.24, blip: 0.09, rim: 0.16, crash: 0.2, fill: 0.85 });

// ---- the builders (ctx, out, t0 …) — each schedules its own nodes and lets them go
const env = (g, t0, a, peak, d, floor = 0.0001) => { g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(peak, t0 + a); g.gain.exponentialRampToValueAtTime(floor, t0 + a + d); };
let noiseBuf = null, noiseCtx = null;
function noise(ctx) {
  if (noiseBuf && noiseCtx === ctx) return noiseBuf;
  const n = Math.floor(ctx.sampleRate * 1.2), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  let s = 0x2f6b; for (let i = 0; i < n; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; d[i] = (s / 0x3fffffff) - 1; }   // (seeded: every render the same)
  noiseCtx = ctx; return (noiseBuf = b);
}
function noiseSrc(ctx, t0, dur) { const s = ctx.createBufferSource(); s.buffer = noise(ctx); s.start(t0); s.stop(t0 + dur + 0.05); return s; }

/** NIGHT — the analog pluck: a saw + a square a hair apart, a resonant low-pass sweeping down fast, ~180 ms */
export function pluck(ctx, out, t0, f, gain = GAIN.pluck) {
  const g = ctx.createGain(), lp = ctx.createBiquadFilter();
  lp.type = 'lowpass'; lp.Q.value = 7;
  lp.frequency.setValueAtTime(Math.min(9000, f * 9), t0); lp.frequency.exponentialRampToValueAtTime(Math.max(300, f * 1.3), t0 + 0.12);
  env(g, t0, 0.002, gain, 0.18);
  for (const [type, det, k] of [['sawtooth', -4, 0.6], ['square', 5, 0.32]]) {
    const o = ctx.createOscillator(), og = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0); o.detune.value = det; og.gain.value = k;
    o.connect(og); og.connect(lp); o.start(t0); o.stop(t0 + 0.25);
  }
  lp.connect(g); g.connect(out);
}
/** DAY — the warm FM bell / electric piano: a sine carrier, a 2:1 modulator whose index falls fast, ~220 ms */
export function bell(ctx, out, t0, f, gain = GAIN.bell) {
  const c = ctx.createOscillator(), m = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
  c.type = 'sine'; m.type = 'sine';
  c.frequency.setValueAtTime(f, t0); m.frequency.setValueAtTime(f * 2, t0);
  mg.gain.setValueAtTime(f * 2.4, t0); mg.gain.exponentialRampToValueAtTime(f * 0.08, t0 + 0.16);
  m.connect(mg); mg.connect(c.frequency);
  env(g, t0, 0.003, gain, 0.22);
  // a soft second partial (the tine's body)
  const o2 = ctx.createOscillator(), g2 = ctx.createGain();
  o2.type = 'sine'; o2.frequency.setValueAtTime(f * 3, t0); env(g2, t0, 0.002, gain * 0.12, 0.08);
  c.connect(g); o2.connect(g2); g.connect(out); g2.connect(out);
  for (const o of [c, m, o2]) { o.start(t0); o.stop(t0 + 0.3); }
}
/** the 808 KICK: a sine falling 150 → 45 Hz, a short click on top */
export function kick(ctx, out, t0, gain = GAIN.kick) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(150, t0); o.frequency.exponentialRampToValueAtTime(45, t0 + 0.12);
  env(g, t0, 0.002, gain, 0.28);
  o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + 0.34);
}
/** the SNARE: a band-passed noise burst + a 190 Hz triangle body */
export function snare(ctx, out, t0, gain = GAIN.snare) {
  const n = noiseSrc(ctx, t0, 0.18), bp = ctx.createBiquadFilter(), g = ctx.createGain();
  bp.type = 'bandpass'; bp.frequency.value = 1900; bp.Q.value = 0.8; env(g, t0, 0.001, gain, 0.15);
  n.connect(bp); bp.connect(g); g.connect(out);
  const o = ctx.createOscillator(), og = ctx.createGain();
  o.type = 'triangle'; o.frequency.setValueAtTime(190, t0); o.frequency.exponentialRampToValueAtTime(150, t0 + 0.08);
  env(og, t0, 0.001, gain * 0.55, 0.09); o.connect(og); og.connect(out); o.start(t0); o.stop(t0 + 0.14);
}
/** the CLAP: three quick noise bursts (10 ms apart) then a short tail, band-passed ~1.2 kHz */
export function clap(ctx, out, t0, gain = GAIN.clap) {
  const n = noiseSrc(ctx, t0, 0.2), bp = ctx.createBiquadFilter(), g = ctx.createGain();
  bp.type = 'bandpass'; bp.frequency.value = 1250; bp.Q.value = 1.1;
  const G = g.gain; G.setValueAtTime(0.0001, t0);
  for (let i = 0; i < 3; i++) { const t = t0 + i * 0.01; G.setValueAtTime(gain, t); G.exponentialRampToValueAtTime(gain * 0.25, t + 0.008); }
  G.setValueAtTime(gain * 0.8, t0 + 0.03); G.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
  n.connect(bp); bp.connect(g); g.connect(out);
}
/** the CLOSED HI-HAT: high-passed noise, 40 ms */
export function hat(ctx, out, t0, gain = GAIN.hat) {
  const n = noiseSrc(ctx, t0, 0.06), hp = ctx.createBiquadFilter(), g = ctx.createGain();
  hp.type = 'highpass'; hp.frequency.value = 7200; env(g, t0, 0.001, gain, 0.04);
  n.connect(hp); hp.connect(g); g.connect(out);
}
/** the RIM tick (the 3 · 2 · 1, a UI tap): a 1.6 kHz triangle blip + a click of noise */
export function rim(ctx, out, t0, gain = GAIN.rim, f = 1650) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'triangle'; o.frequency.setValueAtTime(f, t0); env(g, t0, 0.001, gain, 0.03);
  o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + 0.06);
  hat(ctx, out, t0, gain * 0.35);
}
/** WRONG — the low detuned square "bwomp": two squares 110 + 113.5 Hz dropping to ~70 Hz, a low-pass, ~250 ms */
export function bwomp(ctx, out, t0, gain = GAIN.bwomp) {
  const lp = ctx.createBiquadFilter(), g = ctx.createGain();
  lp.type = 'lowpass'; lp.frequency.setValueAtTime(1100, t0); lp.frequency.exponentialRampToValueAtTime(380, t0 + 0.25); lp.Q.value = 2;
  env(g, t0, 0.004, gain, 0.26);
  for (const f of [110, 113.5]) { const o = ctx.createOscillator(); o.type = 'square'; o.frequency.setValueAtTime(f, t0); o.frequency.exponentialRampToValueAtTime(f * 0.64, t0 + 0.25); o.connect(lp); o.start(t0); o.stop(t0 + 0.3); }
  lp.connect(g); g.connect(out);
}
/** FOUND again — a quiet muted blip */
export function blip(ctx, out, t0, gain = GAIN.blip) {
  const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
  o.type = 'triangle'; o.frequency.setValueAtTime(660, t0); o.frequency.exponentialRampToValueAtTime(520, t0 + 0.06);
  lp.type = 'lowpass'; lp.frequency.value = 1400; env(g, t0, 0.003, gain, 0.07);
  o.connect(lp); lp.connect(g); g.connect(out); o.start(t0); o.stop(t0 + 0.1);
}
/** the CRASH-like swell: noise through a high-pass, rising ~250 ms then ringing out (night darker, day brighter) */
export function crash(ctx, out, t0, look = 'night', gain = GAIN.crash) {
  const n = noiseSrc(ctx, t0, 1.4), hp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
  hp.type = 'highpass'; hp.frequency.value = look === 'day' ? 4200 : 3000;
  lp.type = 'lowpass'; lp.frequency.value = look === 'day' ? 13000 : 8500;
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(gain, t0 + 0.06); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.25);
  n.connect(hp); hp.connect(lp); lp.connect(g); g.connect(out);
}
/** a word's notes, k = 0 … len − 1, up the climb (Qu counts its two letters' notes — the spelled word) */
export const noteHz = (k, look) => BASE_HZ[look === 'day' ? 'day' : 'night'] * noteRate(k);
/** the drum part of a valid word by its length — 3–5 a clap · 6–7 kick + clap · 8+ the fill (pure: [kind, ms after the riff's end]) */
export function drumsFor(len) {
  if (len >= 8) return [['kick', 0], ['snare', 85], ['kick', 170], ['clap', 255]];
  if (len >= 6) return [['kick', 0], ['clap', 0]];
  return [['clap', 0]];
}
const DRUM = { kick, snare, clap, hat };
/** A VALID WORD: the riff (each letter's note, RIFF_MS apart) + its drums */
export function riff(ctx, out, t0, len, look, gain = 1) {
  const n = Math.max(1, Math.min(16, len)), voice = look === 'day' ? bell : pluck, base = look === 'day' ? GAIN.bell : GAIN.pluck;
  for (let k = 0; k < n; k++) voice(ctx, out, t0 + (k * RIFF_MS) / 1000, noteHz(k, look), base * GAIN.riff * gain);
  const end = t0 + (n * RIFF_MS) / 1000;
  for (const [kind, ms] of drumsFor(n)) DRUM[kind](ctx, out, end + ms / 1000, (kind === 'kick' ? GAIN.kick : kind === 'snare' ? GAIN.snare : GAIN.clap) * gain);
}
/** TIME'S UP: a 4-hit fill (kick · snare · snare · kick) ending on the crash swell */
export function timesUp(ctx, out, t0, look, gain = 1) {
  const k = GAIN.fill * gain;
  kick(ctx, out, t0, GAIN.kick * k); snare(ctx, out, t0 + 0.11, GAIN.snare * k); snare(ctx, out, t0 + 0.2, GAIN.snare * k * 0.9); kick(ctx, out, t0 + 0.3, GAIN.kick * k);
  crash(ctx, out, t0 + 0.3, look, GAIN.crash * gain);
}

// ---- the engine's table: every entry a SYNTH (the args a word / a note needs ride in `next` — set just before the play)
let next = {};
// (a note's pitch rides in the engine's own `rate` — so a sound held by THE FIRST-TAP CATCH keeps it)
const syn = fn => Object.freeze({ synth: (ctx, out, { gain = 1, rate = 1 } = {}) => fn(ctx, out, ctx.currentTime + 0.005, gain, { ...next, rate }) });
export const GLOW_SOUNDS = Object.freeze({
  noteNight: [syn((c, o, t, g, a) => pluck(c, o, t, BASE_HZ.night * a.rate, GAIN.pluck * g)), 1, 0],
  noteDay: [syn((c, o, t, g, a) => bell(c, o, t, BASE_HZ.day * a.rate, GAIN.bell * g)), 1, 0],
  word: [syn((c, o, t, g, a) => riff(c, o, t, a.len || 3, a.look, g)), 1, 60],
  wrong: [syn((c, o, t, g) => bwomp(c, o, t, GAIN.bwomp * g)), 1, 200],
  again: [syn((c, o, t, g) => blip(c, o, t, GAIN.blip * g)), 1, 60],
  tick: [syn((c, o, t, g) => hat(c, o, t, GAIN.hat * g)), 1, 400],
  count: [syn((c, o, t, g, a) => rim(c, o, t, GAIN.rim * g, 1650 * a.rate)), 1, 300],
  timesUp: [syn((c, o, t, g, a) => timesUp(c, o, t, a.look, g)), 1, 2000],
  tap: [syn((c, o, t, g) => rim(c, o, t, GAIN.rim * 0.8 * g, 1300)), 1, 30],
});
export const GLOW_FILES = [];   // (no files — every sound is built in code)

const S = createDailySfx({ dir: new URL('./', import.meta.url), sounds: GLOW_SOUNDS });
const play = (name, args = {}, rate = 1) => { next = args; try { return S.play(name, { rate }); } finally { next = {}; } };
export const glowSfx = {
  note(k, look) { return play(look === 'day' ? 'noteDay' : 'noteNight', {}, noteRate(k)); },
  /** a valid word — its riff + drums (w = the word, its length the climb's) */
  word(w, look) { return play('word', { len: String(w || '').length, look: look === 'day' ? 'day' : 'night' }); },
  wrong() { return play('wrong'); },
  again() { return play('again'); },
  tick() { return play('tick'); },
  count(n) { return play('count', {}, n === 1 ? 4 / 3 : 1); },
  timesUp(look) { return play('timesUp', { look: look === 'day' ? 'day' : 'night' }); },
  tap() { return play('tap'); },
  /** (nothing to fetch — kept: the run's mount asks it) */
  bytes: () => S.bytes(),
  played: () => S.played(),
};
