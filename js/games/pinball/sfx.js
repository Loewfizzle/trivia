// PINBALL — THE PLAYER (docs/pinball.md "THE SOUNDS"; the numbers: mix.js; what plays when: ears.js; the files: assets/pinball/sound/). NOT a second audio system: every sound is a buffer
// source on THE SITE's one AudioContext, the alien runner's way: a sound → its gain → a limiter → the trim → the ceiling → the site's SFX bus (its slider, its one mute, its leave cut).
//   LOCKED / MUTED / OFF / AWAY / HELD / A MISSING FILE = a play is a no-op that queues NOTHING · leaving = everything stops. Audio is POLISH: nothing here throws, the game never asks.
import { getContext, getSfxBus, isUnlocked, onRebuild, onUnlock, onHush } from '../../audio/engine.js';
import { settings } from '../../audio/settings.js';
import { leadIn } from '../../audio/sfx-kit.js';
import { SET, SET_V } from './sfx-set.js';
import { MIX, MOST, VOICES, LOOPS, LOOP, LIMITER, TRIM, ceiling, lin } from './mix.js';

const DIR = new URL('../../../assets/pinball/sound/', import.meta.url), NAMES = Object.keys(SET);
export const urlOf = name => new URL(`${name}.mp3?v=${SET_V}`, DIR).href;
const ENGINE = { getContext, getSfxBus, isUnlocked, onRebuild, onUnlock, onHush, holdBed: b => globalThis.__nsAudioBeds(b), effects: () => !settings.sfxOff && settings.sfx > 0 };
/** decode one file's bytes on a context that never sounds */
function offline() {
  const OAC = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext, c = OAC ? new OAC(1, 1, 44100) : null;
  return c && (b => new Promise((yes, no) => { const p = c.decodeAudioData(b, yes, no); if (p && p.then) p.then(yes, no); }));
}

/** createSfx() → { load · play · loop · quiet · rest · live · on · stats } (`eng`, `fetchFn`, `decode`: the tests' own) */
export function createSfx({ eng = ENGINE, fetchFn = (...a) => fetch(...a), decode = null } = {}) {
  const bufs = new Map(), asked = new Map(), loops = new Map(), played = {};
  let on = true, away = false, held = false, wired = false, G = null, most = 0, dec, seed = 1;
  /** a small stray of the pitch (decoration: its own dice, never the game's) */
  const stray = () => { seed = (seed * 48271) % 2147483647; return seed / 1073741823.5 - 1; };
  function one(n) {
    if (bufs.has(n)) return null; let p = asked.get(n); if (p) return p;
    p = Promise.resolve().then(() => fetchFn(urlOf(n))).then(r => (r && r.ok ? r.arrayBuffer() : null)).then(b => (b ? dec(b) : null)).then(b => { if (b) { leadIn(b); bufs.set(n, b); } }, () => {}).then(() => { asked.delete(n); }); asked.set(n, p); return p;
  }
  /** every file, six at a time → how many are ready (one that fails is silent; the next load asks for it again) */
  function load() {
    if (!on) return Promise.resolve(0);
    if (!wired) try {
      wired = true; eng.holdBed({ pause() { away = true; quiet(); }, resume() { away = false; } });   // (the site's leave cut + its own mute stop everything here)
      eng.onHush(h => { if (h) quiet(); }); eng.onRebuild(() => { G = null; loops.clear(); wire(); }); eng.onUnlock(() => { wire(); });
    } catch { /* no engine: silent */ }
    if (dec === undefined) try { dec = decode || offline(); } catch { dec = null; }
    if (!dec) return Promise.resolve(0);
    const L = [...NAMES], lane = async () => { while (L.length) await one(L.shift()); }; return Promise.all(Array.from({ length: 6 }, lane)).then(() => bufs.size);
  }
  /** the way out: built once a context */
  function wire() {
    const ctx = eng.getContext(); if (!ctx) return null; if (G && G.ctx === ctx) return G;
    try {
      const comp = ctx.createDynamicsCompressor(), trim = ctx.createGain(), top = ctx.createWaveShaper(), curve = new Float32Array(4097);
      for (const k of Object.keys(LIMITER)) comp[k].value = LIMITER[k]; for (let i = 0; i < curve.length; i++) curve[i] = ceiling(i / 2048 - 1);
      top.curve = curve; trim.gain.value = TRIM; comp.connect(trim); trim.connect(top); top.connect(eng.getSfxBus() || ctx.destination); G = { ctx, comp, voices: MOST.map(() => []) };
    } catch { G = null; } return G;
  }
  /** may a sound start now? */
  const live = () => on && !away && !held && eng.isUnlocked() && eng.effects() && !!wire();
  function end(v, s = 0.05) { if (v.off) return; v.off = true; try { const t = G ? G.ctx.currentTime : 0, g = v.g.gain; g.cancelScheduledValues(t); g.setValueAtTime(v.v, t); g.linearRampToValueAtTime(0, t + s); v.src.stop(t + s + 0.01); } catch { /* it ended */ } }
  const sounding = t => { let n = 0; for (const L of G.voices) { let k = 0; for (const v of L) if (!v.off && v.end > t) L[k++] = v; L.length = k; n += k; } return n + loops.size; };
  /** ONE sound, now: `force` 0 … 1 = how hard the hit was → the voice ({ stop }) or null */
  function play(name, force = 1) {
    const b = bufs.get(name), q = MIX[name]; if (!q || !b || q[0] === LOOP) return null;
    try {
      if (!live()) return null;
      const [cls, db, vary, less] = q, t = G.ctx.currentTime, lead = leadIn(b), r = 1 + vary * stray(), L = G.voices[cls], all = sounding(t), v0 = lin(db - less * (1 - force)); if (L.length >= MOST[cls]) end(L.shift(), 0.02); else if (all >= VOICES) { let c = MOST.length - 1; while (c > cls && !G.voices[c].length) c--; if (!G.voices[c].length) return null; end(G.voices[c].shift(), 0.02); }
      const src = G.ctx.createBufferSource(), g = G.ctx.createGain(); src.buffer = b; src.playbackRate.value = r; g.gain.setValueAtTime(v0, t); src.connect(g); g.connect(G.comp); src.start(t, lead); src.onended = () => { try { g.disconnect(); } catch { /* gone */ } };
      const v = { name, src, g, v: v0, end: t + (b.duration - lead) / r, off: false, stop: s => end(v, s) }; L.push(v); played[name] = (played[name] || 0) + 1; most = Math.max(most, Math.min(all + 1, VOICES)); return v;
    } catch { return null; }
  }
  /** A LOOP, asked all the time: `level` 0 … 1 (0 = it stops, softly), `rate` = its pitch */
  function loop(name, level, rate = 1) {
    const L = loops.get(name);
    try {
      if (!(level > 0) || !live()) { if (L) { loops.delete(name); end(L, 0.09); } return false; }
      const full = lin(MIX[name][1]), v = level * full, b = bufs.get(name), t = G.ctx.currentTime; if (L) { if (Math.abs(v - L.v) > 0.02 * full) { L.v = v; L.g.gain.setTargetAtTime(v, t, 0.03); } if (Math.abs(rate - L.rate) > 0.02) { L.rate = rate; L.src.playbackRate.setTargetAtTime(rate, t, 0.05); } return true; }
      if (!b || loops.size >= LOOPS) return false; const all = sounding(t);
      const src = G.ctx.createBufferSource(), g = G.ctx.createGain(), [from, len] = SET[name].loop; src.buffer = b; src.loop = true; src.loopStart = from; src.loopEnd = from + len; src.playbackRate.value = rate; g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(v, t, 0.03); src.connect(g); g.connect(G.comp); src.start(t, from); src.onended = () => { try { g.disconnect(); } catch { /* gone */ } };
      loops.set(name, { src, g, v, rate, off: false }); played[name] = (played[name] || 0) + 1; most = Math.max(most, Math.min(all + 1, VOICES)); return true;
    } catch { return false; }
  }
  /** EVERYTHING stops */
  function quiet() { if (!G) return; for (const L of G.voices) { for (const v of L) end(v, 0.03); L.length = 0; } for (const v of loops.values()) end(v, 0.03); loops.clear(); }
  return {
    load, play, loop, quiet, live, wire, has: n => bufs.has(n),
    /** the game stands still (held, the app in the back): nothing sounds, nothing starts */
    rest(v) { held = !!v; if (held) quiet(); },
    get on() { return on; }, set on(v) { v = !!v; if (v === on) return; if (!v) quiet(); on = v; if (on) load(); },
    stats: () => ({ files: bufs.size, of: NAMES.length, voices: G ? sounding(G.ctx.currentTime) : 0, most, loops: [...loops.keys()], played: { ...played } }),
  };
}
