// THE ALIEN RUNNER — THE TONES (R1: simple tones made in code — docs/alienrun.md): everything on the site's ONE AudioContext + its effects bus. Polish: never throws, silent when locked / muted.
import { getContext, getSfxBus, isUnlocked } from '../../audio/engine.js';

export function createSound() {
  let noise = null, run = 0, runT = 0;
  const say = fn => { try { if (!isUnlocked()) return; const c = getContext(), out = getSfxBus(); if (c && out) fn(c, out, c.currentTime + 0.004); } catch { /* silent */ } };
  /** one tone: from → to Hz over `s` seconds */
  const tone = (from, to, s, vol = 0.12, type = 'triangle', wait = 0) => say((c, out, t0) => {
    const t = t0 + wait, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + s);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + s); o.connect(g); g.connect(out); o.start(t); o.stop(t + s + 0.02); o.onended = () => { o.disconnect(); g.disconnect(); };
  });
  /** a breath of noise through a band that slides */
  const air = (from, to, s, vol = 0.12, q = 1.2) => say((c, out, t) => {
    if (!noise || noise.sampleRate !== c.sampleRate) { noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noise.getChannelData(0); let a = 7; for (let i = 0; i < d.length; i++) { a = (a * 48271) % 2147483647; d[i] = a / 1073741823.5 - 1; } }
    const b = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); b.buffer = noise; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + s);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + s * 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + s); b.connect(f); f.connect(g); g.connect(out); b.start(t); b.stop(t + s + 0.02); b.onended = () => { b.disconnect(); f.disconnect(); g.disconnect(); };
  });
  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  return {
    lane: () => air(900, 1700, 0.11, 0.07), jump: () => tone(260, 560, 0.16, 0.1), duck: () => air(900, 300, 0.16, 0.1), slam: () => tone(300, 70, 0.12, 0.16), land: hard => tone(hard ? 120 : 95, 50, 0.1, hard ? 0.2 : 0.11, 'sine'),
    bounce: () => { tone(180, 720, 0.3, 0.16); tone(360, 1080, 0.3, 0.06, 'sine', 0.03); }, climb: () => tone(300, 520, 0.22, 0.08, 'sine'), dive: () => tone(420, 240, 0.22, 0.08, 'sine'),
    /** a cell: a ding that climbs in a row (a second without one = from the bottom again) */
    cell(now) { run = now - runT < 900 ? Math.min(run + 1, SCALE.length - 1) : 0; runT = now; const f = 660 * Math.pow(2, SCALE[run] / 12); tone(f, f, 0.16, 0.09, 'sine'); tone(f * 2, f * 2, 0.09, 0.03, 'sine'); },
    /** a big cell: a full, bright chord with a low knock under it + a shimmer that rings on; the row of dings climbs on from it */
    big(now) { run = now - runT < 900 ? Math.min(run + 2, SCALE.length - 1) : 2; runT = now; for (const [m, v, w] of [[1, 0.13, 0], [1.25, 0.08, 0.035], [1.5, 0.08, 0.07], [2, 0.09, 0.105]]) tone(523 * m, 523 * m, 0.42, v, 'sine', w); tone(1568, 1568, 0.6, 0.03, 'triangle', 0.13); tone(150, 90, 0.14, 0.16, 'triangle'); },
    hit: () => { tone(170, 45, 0.32, 0.26, 'square'); air(2400, 500, 0.28, 0.2, 0.7); }, near: () => air(500, 2600, 0.2, 0.17, 1.6), warn: () => { for (let i = 0; i < 3; i++) tone(520, 470, 0.13, 0.08, 'sawtooth', i * 0.2); }, plane: () => air(140, 420, 1.9, 0.3, 2.2),
    mugged: () => { for (let i = 0; i < 4; i++) tone(700 - i * 120, 640 - i * 120, 0.08, 0.1, 'square', i * 0.06); }, caught: () => { for (let i = 0; i < 5; i++) tone(523 * Math.pow(2, SCALE[i] / 12), 523 * Math.pow(2, SCALE[i] / 12), 0.14, 0.1, 'sine', i * 0.06); }, shield: () => { tone(440, 440, 0.12, 0.1, 'sine'); tone(660, 660, 0.2, 0.1, 'sine', 0.1); },
    stage: () => { tone(220, 440, 0.4, 0.1); air(300, 1800, 0.5, 0.12, 0.8); }, over: () => { tone(330, 110, 0.6, 0.16); tone(220, 73, 0.7, 0.12, 'sine', 0.05); }, count: () => tone(660, 660, 0.09, 0.09, 'sine'),
  };
}
