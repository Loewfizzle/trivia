// GLOW WORDS — THE SOUNDS (DAILY B — docs/glow.md "THE SOUNDS"; the files: scripts/build-glow-assets.py from Grok's kit → audio/sfx/glow/*.mp3,
// credits.txt beside them + ☰ → CREDITS). Played by THE DAILIES' ONE SOUND ENGINE (js/daily/sfx.js — the SFX bus, THE ONE MUTE, THE FIRST-TAP
// CATCH, decode at unlock). Audio is POLISH: before the unlock, muted, a missing file — nothing plays, nothing throws; the game works silently.
// THE ONE GAIN TABLE (the owner: "even all sounds out in code"): each file's level measured (`python scripts/build-glow-assets.py --levels` —
// its mean dB in the comment) and set to the house's quiet-leaning mix: the tile notes (one a letter) the softest, the chimes over them, nothing
// louder than time's up. THE SHORT-OUT has no file: the buzz-on, pitched down, flickering out (its envelope below).
//   glowSfx.note(k, look) — the k-th tile of a swipe (day: the kalimba · night: the synth pluck + a soft buzz-on), up a rising scale (play.js)
//   glowSfx.word(len) · glowSfx.wrong(look) · glowSfx.again() · glowSfx.tick() · glowSfx.timesUp(look) · glowSfx.tap() · glowSfx.bytes()
import { createDailySfx } from '../../daily/sfx.js';
import { noteRate } from './play.js';

const DIR = new URL('../../../audio/sfx/glow/', import.meta.url);
// name → [file, gain, min gap ms]
export const GLOW_SOUNDS = Object.freeze({
  noteDay: ['note-day', 0.32, 0],          // (mean −20.1 dB → ≈ −30)
  noteNight: ['note-night', 0.4, 0],       // (−22.3 → ≈ −30)
  buzz: ['buzz-on', 0.22, 40],             // (−24.7 after the bake's −12 dB → ≈ −38: a texture under the pluck, never over it)
  short: ['buzz-on', 0.55, 200],           // (THE SHORT-OUT — the same file, pitched down + flickered out: ≈ −30)
  chimeSmall: ['chime-small', 1.15, 60],   // (−27.5 → ≈ −26)
  chimeBig: ['chime-big', 1.25, 300],      // (−28.2 → ≈ −26; peak −9)
  tap: ['tap-day', 0.85, 30],              // (−32.1 → ≈ −33)
  knock: ['knock-day', 0.45, 200],         // (−19.4 → ≈ −26)
  tick: ['tick', 0.9, 400],                // (−30.1 → ≈ −31)
  timesUpDay: ['timesup-day', 1.05, 2000], // (−25.1 → ≈ −25)
  timesUpNight: ['timesup-night', 0.5, 2000],   // (−17.6 → ≈ −24)
});
export const GLOW_FILES = [...new Set(Object.values(GLOW_SOUNDS).map(s => s[0]))];

const S = createDailySfx({ dir: DIR, sounds: GLOW_SOUNDS });
/** THE SHORT-OUT's envelope: three quick dips + a fall (a neon tube losing its gas), ~0.36 s */
const flicker = (g, src, ctx, t0) => {
  const v = g.gain.value, G = g.gain;
  G.setValueAtTime(v, t0);
  for (const [dt, k] of [[0.05, 0.15], [0.08, 0.9], [0.13, 0.1], [0.16, 0.7], [0.22, 0.05], [0.25, 0.45]]) G.setValueAtTime(v * k, t0 + dt);
  G.linearRampToValueAtTime(0.0001, t0 + 0.36);
  try { src.stop(t0 + 0.4); } catch { /* fine */ }
};
export const glowSfx = {
  note(k, look) {
    const rate = noteRate(k);
    if (look === 'day') return S.play('noteDay', { rate });
    S.play('buzz', { rate: 0.9 + Math.min(k, 8) * 0.02 });
    return S.play('noteNight', { rate });
  },
  word(len) { return S.play(len >= 6 ? 'chimeBig' : 'chimeSmall'); },
  wrong(look) { return look === 'day' ? S.play('knock') : S.play('short', { rate: 0.62, shape: flicker }); },
  again() { return S.play('tap', { gain: 0.8, rate: 1.25 }); },
  tick() { return S.play('tick'); },
  timesUp(look) { return S.play(look === 'day' ? 'timesUpDay' : 'timesUpNight'); },
  tap() { return S.play('tap'); },
  /** fetch every file now (the welcome) + decode at the unlock */
  bytes: () => S.bytes(),
  played: () => S.played(),
};
