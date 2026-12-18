// BREACH — THE TONES (P2 PLAYABLE — docs/breach.md "THE TONES"): made in code with Web Audio — no sound file. Polish, never a
// dependency: the game is fully playable muted, with audio locked, or with no Web Audio at all (every call here is then nothing).
//   THE SCALE   six notes of ONE eerie scale (A · B · C · E · F · A: a minor pentatonic with the flat sixth — the "hirajoshi" colour):
//               no two of them clash one after the other, so any order of keys makes a strange little tune.
//   THE VOICE   an old, slightly buzzy synth: two detuned sawtooth voices + a square an octave down, through a low-pass that closes
//               a little as the note sounds, a fast attack (instant on a tap), a short release.
//   THE BUZZ    a wrong key: a harsh low buzz (two beating square waves, low, ~0.7 s) — a placeholder until P3's sounds.
//   iPHONE      the context is created + resumed INSIDE the first touch (unlock()), with one silent buffer played (iOS's own rule).

// key -> its note (Hz): bolt E4 · alien B3 · Bitcoin C4 / skull A3 (the lowest, bone) · Saturn A4 (the icy top) · pyramid F4
export const NOTES = Object.freeze([329.63, 246.94, 261.63, 220.0, 440.0, 349.23]);
let ac = null, master = null, muted = false, held = new Map();

/** the first touch: make + wake the context (iOS answers only inside a gesture). Safe to call on every touch. */
export function unlock() {
  try {
    if (!ac) {
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!AC) return false;
      ac = new AC({ latencyHint: 'interactive' });
      master = ac.createGain(); master.gain.value = muted ? 0 : 0.5;
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
      master.connect(comp); comp.connect(ac.destination);
      const b = ac.createBuffer(1, 1, 22050), src = ac.createBufferSource(); src.buffer = b; src.connect(ac.destination); src.start(0);
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
    return true;
  } catch { return false; }
}
export const isOn = () => !!ac && ac.state === 'running' && !muted;
export function setMuted(m) { muted = !!m; if (master && ac) master.gain.setTargetAtTime(muted ? 0 : 0.5, ac.currentTime, 0.01); }
export const isMuted = () => muted;

/** key k's tone starts NOW (a tap) and holds until stop(k) — or for `ms` (the playback) */
export function play(k, ms) {
  if (!ac || ac.state !== 'running' || muted) return;
  stop(k, true);
  const t = ac.currentTime, f = NOTES[k], out = ac.createGain(), lp = ac.createBiquadFilter();
  lp.type = 'lowpass'; lp.Q.value = 5; lp.frequency.setValueAtTime(f * 7, t); lp.frequency.exponentialRampToValueAtTime(f * 3.2, t + 0.35);
  out.gain.setValueAtTime(0.0001, t); out.gain.exponentialRampToValueAtTime(0.34, t + 0.006); out.gain.setTargetAtTime(0.24, t + 0.03, 0.12);
  const voices = [['sawtooth', f, -7, 0.5], ['sawtooth', f, 7, 0.5], ['square', f / 2, 0, 0.22]].map(([type, fr, cents, g]) => {
    const o = ac.createOscillator(), og = ac.createGain(); o.type = type; o.frequency.value = fr; o.detune.value = cents; og.gain.value = g;
    o.connect(og); og.connect(lp); o.start(t); return o;
  });
  lp.connect(out); out.connect(master);
  const v = { out, voices };
  held.set(k, v);
  if (ms) release(v, t + ms / 1000);
}
function release(v, at) {
  try {
    v.out.gain.cancelScheduledValues(at); v.out.gain.setTargetAtTime(0.0001, at, 0.03);
    for (const o of v.voices) o.stop(at + 0.2);
  } catch { /* already stopped */ }
}
/** key k's tone ends (now, or `cut` = at once — a new key takes over) */
export function stop(k, cut) {
  const v = held.get(k); if (!v || !ac) return;
  held.delete(k);
  release(v, ac.currentTime + (cut ? 0 : 0.01));
}
export function stopAll() { for (const k of [...held.keys()]) stop(k, true); }

/** THE BUZZ: a wrong key (a placeholder for P3) */
export function buzz() {
  if (!ac || ac.state !== 'running' || muted) return;
  stopAll();
  const t = ac.currentTime, out = ac.createGain(), lp = ac.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 2;
  out.gain.setValueAtTime(0.0001, t); out.gain.exponentialRampToValueAtTime(0.5, t + 0.01); out.gain.setValueAtTime(0.5, t + 0.5); out.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
  for (const [f, type] of [[55, 'square'], [58.3, 'square'], [110.6, 'sawtooth']]) {
    const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.connect(lp); o.start(t); o.stop(t + 0.8);
  }
  lp.connect(out); out.connect(master);
}
