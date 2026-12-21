// COAST CLEAR's sounds (THE RADAR — the owner's ElevenLabs picks, Downloads\grok\coastclear\sounds\PICKS.md: scripts/build-cc-sounds.py →
// audio/sfx/coastclear/*.mp3 — mono 96 kbps, every take trimmed to its own attack (no silence before a dig's sound — ZERO LATENCY) and levelled
// into ONE mix, the gain baked in through a look-ahead limiter: every gain here is 1; sfx-set.js = each take's length, phone level + bytes).
// No ambience (the owner). Played by THE DAILIES' ONE SOUND ENGINE (js/daily/sfx.js — the console's SFX bus, THE FIRST-TAP CATCH: a sound asked
// for just before iOS's audio is running still plays, ≤ 400 ms late; every buffer decoded the moment the audio unlocks — the first tap). Audio
// is POLISH: before the unlock, muted, a missing file or a dead graph — nothing plays, nothing throws; the game works fully muted.
//   ccSfx(name, { gain }) → bool        ccSfxBytes() → Promise        ccSfxPlayed() → [{ name, at }] (the test hook)
// RADAR POLISH (Ben, Dec 20 late): the DIG is THE GLASS TICK — built in code on the context (glassTick below, Ben's recipe from his listen page
// exactly), no file: nothing to fetch or decode, it starts the moment it is asked; through the SFX bus → the console's limiter like the rest.
// THE MAP (the owner's): dig (a single square — THE GLASS TICK, four pitches in turn, a quick chain climbing) · flood (a calm area opens) · buoy / unbuoy (a BEACON placed / taken
// back — the ids stay 'buoy' inside) · mode (the DIG / BEACON switch) · spotted (with the drone's spotlight) · caught (the third light — never
// louder than the win) · win (COAST CLEAR — night's or day's sting by the look).
import { createDailySfx } from '../../daily/sfx.js';
import { SET } from './sfx-set.js';
export { CATCH_MS } from '../../daily/sfx.js';
export { SET as CC_SET };

const DIR = new URL('../../../audio/sfx/coastclear/', import.meta.url);

// THE GLASS TICK (Ben's recipe): a TRIANGLE at f gliding exponentially to 0.9 f over 20 ms (1 ms attack to 0.32, an exponential decay over
// 28 ms) + a WHITE-NOISE burst of 12 ms through a BANDPASS at 5200 Hz, Q 2.5 (1 ms attack to 0.22, decay 12 ms). The four takes = f 2400 ·
// 2650 · 2900 · 3150 Hz in turn; A QUICK CHAIN (digs < 600 ms apart) steps the pitch up 3 % a dig, at most +15 %, back to 1 after a pause.
// `level` = the mix: the recipe × 0.9 = −32.4 dB through the phone (the loudest 100 ms over a 200 Hz high-pass — build-cc-sounds.py's measure),
// just under the beacon (−31 / −32) + the switch (−31): a tick, not a beep (`phone` — tests/cc-radar.test.mjs holds it under them).
export const TICK = Object.freeze({ f: Object.freeze([2400, 2650, 2900, 3150]), glide: 0.9, glideS: 0.02, attack: 0.001, tone: 0.32, toneDecay: 0.028,
  noise: 0.22, noiseS: 0.012, noiseDecay: 0.012, bp: 5200, q: 2.5, level: 0.9, phone: -32.4, chainMs: 600, step: 1.03, max: 1.15 });
/** the next dig's pitch (pure): the take in turn × the chain's climb — st = { n (the last take), last (ms), k (the chain's steps) } */
export function tickStep(st, now) {
  const n = ((st ? st.n : -1) + 1) % TICK.f.length;
  const k = st && now - st.last < TICK.chainMs ? st.k + 1 : 0;
  const climb = Math.min(TICK.max, TICK.step ** k);
  return { st: { n, last: now, k }, rate: (TICK.f[n] / TICK.f[0]) * climb, f: TICK.f[n] * climb };
}
let noiseBuf = null;
const noiseOf = ctx => {
  if (noiseBuf && noiseBuf.sampleRate === ctx.sampleRate) return noiseBuf;
  const n = Math.ceil(TICK.noiseS * ctx.sampleRate), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  return (noiseBuf = b);
};
/** one tick on the context into `out` (the SFX bus), now: f = 2400 × rate */
export function glassTick(ctx, out, { gain = 1, rate = 1 } = {}) {
  const T = TICK, t0 = ctx.currentTime, f = T.f[0] * rate, g = gain * T.level, end = t0 + T.attack + T.toneDecay;
  const o = ctx.createOscillator(), go = ctx.createGain();
  o.type = 'triangle';
  o.frequency.setValueAtTime(f, t0); o.frequency.exponentialRampToValueAtTime(f * T.glide, t0 + T.glideS);
  go.gain.setValueAtTime(0.0001, t0); go.gain.linearRampToValueAtTime(T.tone * g, t0 + T.attack); go.gain.exponentialRampToValueAtTime(0.0001, end);
  o.connect(go); go.connect(out);
  const nz = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), gn = ctx.createGain();
  nz.buffer = noiseOf(ctx);
  bp.type = 'bandpass'; bp.frequency.value = T.bp; bp.Q.value = T.q;
  gn.gain.setValueAtTime(0.0001, t0); gn.gain.linearRampToValueAtTime(T.noise * g, t0 + T.attack); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + T.attack + T.noiseDecay);
  nz.connect(bp); bp.connect(gn); gn.connect(out);
  o.onended = () => { try { o.disconnect(); go.disconnect(); nz.disconnect(); bp.disconnect(); gn.disconnect(); } catch { /* gone */ } };
  o.start(t0); o.stop(end + 0.01); nz.start(t0); nz.stop(t0 + T.noiseS + 0.002);
}

// name → [file (or its takes, in turn — or a synth), gain, min gap ms]
export const CC_SOUNDS = Object.freeze({
  dig: [Object.freeze({ synth: glassTick }), 1, 45],
  flood: ['open', 1, 120],
  buoy: ['beacon-place', 1, 40],
  unbuoy: ['beacon-remove', 1, 40],
  mode: ['toggle', 1, 60],
  spotted: ['spotted', 1, 300],
  caught: ['caught', 1, 1500],
  'win-night': ['win-night', 1, 2000],
  'win-day': ['win-day', 1, 2000],
});
export const CC_FILES = [...new Set(Object.values(CC_SOUNDS).filter(s => !s[0].synth).flatMap(s => (Array.isArray(s[0]) ? s[0] : [s[0]])))];

const S = createDailySfx({ dir: DIR, sounds: CC_SOUNDS });
/** play one (never throws); `win` = the sting of the look on screen */
let tick = null;   // (the tick's turn + its chain — moved on only by a tick that plays)
export const ccSfx = (name, opts) => {
  if (name === 'dig') { const nx = tickStep(tick, performance.now()), ok = S.play('dig', { ...opts, rate: nx.rate }); if (ok) tick = nx.st; return ok; }
  return S.play(name === 'win' ? (globalThis.document && document.body.dataset.look === 'day' ? 'win-day' : 'win-night') : name, opts);
};
/** fetch every file's bytes now (the mount — no AudioContext needed) + decode them all the moment the audio unlocks */
export const ccSfxBytes = () => S.bytes();
/** the screen is left: silence */
export const ccSfxStop = () => S.stop();
export const ccSfxPlayed = () => S.played();
