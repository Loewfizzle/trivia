// BREACH — THE TONES (P2 PLAYABLE — docs/breach.md "THE TONES"): made in code with Web Audio — no sound file. Polish, never a
// dependency: the game is fully playable muted, with audio locked, or with no Web Audio at all (every call here is then nothing).
//   THE SCALE   the SIX notes of the WHOLE-TONE scale (C · D · E · F# · G# · A# — the classic eerie, dreamlike one): no semitone
//               anywhere, so any order of keys is a strange little tune and never a clash; spread over two octaves so no two keys
//               sound close (the fresh-eyes review: the first set had two semitone pairs — weak as a memory aid).
//   THE VOICE   an old, slightly buzzy synth: two detuned sawtooth voices + a square an octave down, through a low-pass that closes
//               a little as the note sounds, a fast attack (instant on a tap), a short release.
//   THE BUZZ    a wrong key: a harsh low buzz (two beating square waves, low, ~0.7 s) — a placeholder until P3's sounds.
//   iPHONE      the context is created + resumed INSIDE the first touch (unlock()), with one silent buffer played (iOS's own rule);
//               a hidden page puts it to sleep, the next touch wakes it (THE GATE, below).

// key -> its note (Hz): bolt D4 · alien E3 · Bitcoin G#3 / skull C3 (the lowest, bone) · Saturn A#4 (the icy top) · pyramid F#4
// (low to high: C3 · E3 · G#3 · D4 · F#4 · A#4 — every two at least a major third apart)
export const NOTES = Object.freeze([293.66, 164.81, 207.65, 130.81, 466.16, 369.99]);
let ctx = null, master = null, awake = false, muted = false;
const held = new Map();
// THE GATE (the site's rule — docs/audio.md: an effect never reads the context's state): AWAKE = the context's resume() has RESOLVED
// since the page was last hidden (a call, a lock, an app switch puts it to sleep; the next touch wakes it). The ONE wire to the speakers
// is the master's: every voice → the compressor → the master → ctx.destination (tests/audio-hush.test.mjs).
export const isUnlocked = () => awake && !!ctx;
/** the first touch: make + wake the context (iOS answers only inside a gesture). Safe to call on every touch. */
export function unlock() {
  try {
    if (!ctx) {
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC({ latencyHint: 'interactive' });
      master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5;
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
      comp.connect(master); master.connect(ctx.destination); master.in = comp;
      const b = ctx.createBuffer(1, 1, 22050), src = ctx.createBufferSource(); src.buffer = b; src.connect(master); src.start(0);   // (iOS: one silent buffer inside the gesture)
      addEventListener('visibilitychange', () => { if (document.hidden) { awake = false; stopAll(); } });
    }
    ctx.resume().then(() => { awake = !document.hidden; }, () => {});
    return true;
  } catch { return false; }
}
export const isOn = () => isUnlocked() && !muted;
export function setMuted(m) { muted = !!m; if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.5, ctx.currentTime, 0.01); }
export const isMuted = () => muted;

/** key k's tone starts NOW (a tap) and holds until stop(k) — or for `ms` (the playback) */
export function play(k, ms) {
  if (!isUnlocked() || muted) return;
  stop(k, true);
  const t = ctx.currentTime, f = NOTES[k], out = ctx.createGain(), lp = ctx.createBiquadFilter();
  lp.type = 'lowpass'; lp.Q.value = 5; lp.frequency.setValueAtTime(f * 7, t); lp.frequency.exponentialRampToValueAtTime(f * 3.2, t + 0.35);
  out.gain.setValueAtTime(0.0001, t); out.gain.exponentialRampToValueAtTime(0.34, t + 0.006); out.gain.setTargetAtTime(0.24, t + 0.03, 0.12);
  const voices = [['sawtooth', f, -7, 0.5], ['sawtooth', f, 7, 0.5], ['square', f / 2, 0, 0.22]].map(([type, fr, cents, g]) => {
    const o = ctx.createOscillator(), og = ctx.createGain(); o.type = type; o.frequency.value = fr; o.detune.value = cents; og.gain.value = g;
    o.connect(og); og.connect(lp); o.start(t); return o;
  });
  lp.connect(out); out.connect(master.in);
  const v = { out, voices };
  held.set(k, v);
  if (ms) release(v, t + ms / 1000);
}
function release(v, at, fast) {
  try {
    v.out.gain.cancelScheduledValues(at); v.out.gain.setTargetAtTime(0.0001, at, fast ? 0.006 : 0.03);   // (cut by the next key: no tail under it)
    for (const o of v.voices) o.stop(at + 0.2);
  } catch { /* already stopped */ }
}
/** key k's tone ends (now, or `cut` = at once — a new key takes over) */
export function stop(k, cut) {
  const v = held.get(k); if (!v || !ctx) return;
  held.delete(k);
  release(v, ctx.currentTime + (cut ? 0 : 0.01), cut);
}
export function stopAll() { for (const k of [...held.keys()]) stop(k, true); }

/** THE BUZZ: a wrong key (a placeholder for P3) */
export function buzz() {
  if (!isUnlocked() || muted) return;
  stopAll();
  const t = ctx.currentTime, out = ctx.createGain(), lp = ctx.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.value = 1400; lp.Q.value = 2;
  out.gain.setValueAtTime(0.0001, t); out.gain.exponentialRampToValueAtTime(0.5, t + 0.01); out.gain.setValueAtTime(0.5, t + 0.5); out.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
  for (const [f, type] of [[110, 'square'], [116.5, 'square'], [221, 'sawtooth']]) {   // (low, beating — and high enough for a phone's speaker)
    const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(lp); o.start(t); o.stop(t + 0.8);
  }
  lp.connect(out); out.connect(master.in);
}
