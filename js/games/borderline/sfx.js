// BORDERLINE — THE PLAYER (docs/borderline.md "THE SOUND"; the numbers: mix.js; what plays when: sound.js). NOT a second audio system: every sound is a buffer source on THE SITE's one
// AudioContext (docs/audio.md): a sound → its own gain → a limiter → the trim → THE CEILING → the console's SFX bus (its slider, its one mute, its leave cut).
//   LOADED   fetched + decoded ahead, off the live context: nothing is fetched or decoded once a run is on
//   LOCKED / MUTED / OFF / AWAY / A MISSING FILE = a play is a no-op that queues NOTHING · LEAVING, a skip, a hidden page = everything stops, what was still to come too
// Audio is POLISH: nothing here throws, the game never asks.
import { getContext, getSfxBus, isUnlocked, onRebuild, onUnlock, onHush } from '../../audio/engine.js';
import { settings } from '../../audio/settings.js';
import { leadIn } from '../../audio/sfx-kit.js';
import { SET, SET_V } from './sfx-set.js';
import { MIX, VOICES, LIMITER, TRIM, ceiling, lin } from './mix.js';

const DIR = new URL('../../../assets/borderline/sound/', import.meta.url), NAMES = Object.keys(SET);
export const urlOf = name => new URL(`${name}.mp3?v=${SET_V}`, DIR).href;
/** a match's walk inside: the files into the browser's own store, nothing decoded */
export const fetchSounds = () => Promise.all(NAMES.map(n => fetch(urlOf(n)).then(r => r.arrayBuffer()).catch(() => null)));
/** the site's engine · its beds through their hub (THE STALE-MODULE RULE: a game's chunk may be newer than the page that loads it) */
const ENGINE = { getContext, getSfxBus, isUnlocked, onRebuild, onUnlock, onHush, holdBed: b => globalThis.__nsAudioBeds(b), effects: () => !settings.sfxOff && settings.sfx > 0 };
/** decode one file's bytes on a context that never sounds */
function offline() { const OAC = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext, c = OAC ? new OAC(1, 1, 44100) : null; return c && (bytes => new Promise((ok, no) => { const p = c.decodeAudioData(bytes, ok, no); if (p && p.then) p.then(ok, no); })); }

/** ONE PLAYER FOR THE PAGE: load() listens for good, so each visit only holds it; the newest hold sounds (docs/borderline.md) */
let one = null, newest = 0;
export function pageSfx(opts) {
  const s = one || (one = createSfx(opts)), my = ++newest, mine = () => my === newest; s.quiet();
  return { load: () => s.load(), play: (name, o) => mine() && s.play(name, o), quiet: t => { if (mine()) s.quiet(t); }, stats: () => s.stats() };
}

/** createSfx() → { load · play · quiet · on · stats } (`eng`, `fetchFn`, `decode`: the tests' own) */
export function createSfx({ eng = ENGINE, fetchFn = (...a) => fetch(...a), decode = null } = {}) {
  const bufs = new Map(), last = new Map(), played = {}; let on = true, away = false, bed = null, loading = null, G = null, V = [], seedling = 1, most = 0;
  /** a small stray of the pitch (decoration: its own dice, never the run's) */
  const stray = () => { seedling = (seedling * 48271) % 2147483647; return seedling / 1073741823.5 - 1; };
  /** every file, once → how many are ready (one that fails is simply not there; the next load asks for it again) */
  function load() {
    if (!on) return Promise.resolve(0);
    if (!bed) try { bed = eng.holdBed({ pause() { away = true; quiet(); }, resume() { away = false; } }); eng.onHush(h => { if (h) quiet(); }); eng.onRebuild(() => { G = null; V = []; wire(); }); eng.onUnlock(() => { wire(); }); } catch { /* no engine: silent */ }
    if (loading) return loading; let dec = null; try { dec = decode || offline(); } catch { dec = null; } if (!dec) return Promise.resolve(0);
    return loading = Promise.all(NAMES.filter(n => !bufs.has(n)).map(n => Promise.resolve().then(() => fetchFn(urlOf(n))).then(r => (r && r.ok ? r.arrayBuffer() : null)).then(b => (b ? dec(b) : null)).then(b => { if (b) { leadIn(b); bufs.set(n, b); } }, () => {}))).then(() => { if (bufs.size < NAMES.length) loading = null; return bufs.size; });
  }
  /** the way out: built once a context, at the first tap */
  function wire() {
    const ctx = eng.getContext(); if (!ctx) return null; if (G && G.ctx === ctx) return G;
    try {
      const comp = ctx.createDynamicsCompressor(), trim = ctx.createGain(), top = ctx.createWaveShaper(), curve = new Float32Array(4097); for (const k of Object.keys(LIMITER)) comp[k].value = LIMITER[k]; for (let i = 0; i < curve.length; i++) curve[i] = ceiling(i / 2048 - 1);
      top.curve = curve; trim.gain.value = TRIM; comp.connect(trim); trim.connect(top); top.connect(eng.getSfxBus() || ctx.destination); last.clear(); G = { ctx, into: comp };
    } catch { G = null; } return G;
  }
  const live = () => on && !away && eng.isUnlocked() && eng.effects() && !!wire();
  function end(v, s) { if (v.off) return; v.off = true; try { const t = G.ctx.currentTime, g = v.g.gain; if (v.at > t) { v.src.stop(); return; } g.cancelScheduledValues(t); g.setValueAtTime(v.v, t); g.linearRampToValueAtTime(0, t + s); v.src.stop(t + s + 0.01); } catch { /* it ended */ } }
  /** ONE sound: db (over its place in the mix) · rate · at (s from now) · cut (s: it fades out by then) → true when it started */
  function play(name, { db = 0, rate = 1, at = 0, cut = 0 } = {}) {
    const b = bufs.get(name), M = MIX[name]; if (!M || !b) return false;
    try {
      if (!live()) return false; const ctx = G.ctx, t = ctx.currentTime, t0 = t + at; if (t0 - (last.get(name) ?? -1e9) < M[1] / 1000 - 0.002) return false; last.set(name, t0);
      V = V.filter(v => !v.off && v.end > t); if (V.length >= VOICES) end(V.shift(), 0.015);
      const src = ctx.createBufferSource(), g = ctx.createGain(), r = rate * (1 + M[2] * stray()), from = leadIn(b), v = lin(M[0] + db), long = (b.duration - from) / r, dur = cut ? Math.min(cut, long) : long;
      src.buffer = b; src.playbackRate.value = r; g.gain.setValueAtTime(v, t0); if (dur < long) { g.gain.setValueAtTime(v, t0 + dur * 0.55); g.gain.linearRampToValueAtTime(0, t0 + dur); }
      src.connect(g); g.connect(G.into); src.start(t0, from); if (dur < long) src.stop(t0 + dur + 0.01); src.onended = () => { try { g.disconnect(); } catch { /* gone */ } };
      V.push({ src, g, v, at: t0, end: t0 + dur, off: false }); most = Math.max(most, V.length); played[name] = (played[name] || 0) + 1; return true;
    } catch { return false; }
  }
  /** EVERYTHING stops, softly, what was still to come too */
  function quiet(s = 0.08) { for (const v of V) end(v, s); V = []; last.clear(); }
  return { load, play, quiet, wire, live, get on() { return on; }, set on(v) { v = !!v; if (v === on) return; if (!v) quiet(); on = v; if (on) load(); }, stats: () => ({ files: bufs.size, of: NAMES.length, voices: G ? V.filter(v => !v.off && v.end > G.ctx.currentTime).length : 0, most, played: { ...played } }) };
}
