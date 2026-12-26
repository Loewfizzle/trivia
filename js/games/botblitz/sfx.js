// BOT BLITZ — THE PLAYER (docs/botblitz.md "THE SOUND"; the numbers: mix.js; what plays when: sound.js; the files: assets/botblitz/sound/). NOT a second audio system:
// every sound is a buffer source on THE SITE's one AudioContext (docs/audio.md):
//   a sound → its own gain → its class's gain (THE DUCK) → a limiter → the trim → THE CEILING → the console's SFX bus (the slider, the one mute, the leave cut)
//   LOADED     fetched + decoded off the live context (an AudioBuffer plays in any context), in the order a run needs them (P4E: arrive.js): decoded by the browser itself, off the page's thread
//   LOCKED / MUTED / OFF / AWAY / A MISSING FILE = a play is a no-op that queues NOTHING · LEAVING = everything stops: a sound cut by a leave never comes back
// Audio is POLISH: nothing here throws, the game never asks.
import { getContext, getSfxBus, isUnlocked, onRebuild, onUnlock, onHush } from '../../audio/engine.js';
import { settings } from '../../audio/settings.js';
import { leadIn } from '../../audio/sfx-kit.js';
import { SET, SET_V } from './sfx-set.js';
import { MIX, CLASSES, DUCK, DUCK_DOWN, DUCK_UP, LIMITER, TRIM, VOICES, LOOPS, ceiling, lin } from './mix.js';

const DIR = new URL('../../../assets/botblitz/sound/', import.meta.url);
export const urlOf = name => new URL(`${name}.mp3?v=${SET_V}`, DIR).href;
/** the site's engine · its beds through their hub (THE STALE-MODULE RULE: a game's chunk may be newer than the page that loads it) */
const ENGINE = { getContext, getSfxBus, isUnlocked, onRebuild, onUnlock, onHush, holdBed: b => globalThis.__nsAudioBeds(b), effects: () => !settings.sfxOff && settings.sfx > 0 };
const NAMES = Object.keys(SET), STOP_S = 0.05;
/** decode one file's bytes on a context that never sounds */
function offline() {
  const OAC = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext, c = OAC ? new OAC(1, 1, 44100) : null;
  return c && (bytes => new Promise((ok, no) => { const p = c.decodeAudioData(bytes, ok, no); if (p && p.then) p.then(ok, no); }));
}

/** createSfx() → { load · play · loop · quiet · live · now · on · stats } (`eng`, `fetchFn`, `decode`: the tests' own · `tap(buses, ctx)`: the mix proof listens to each class) */
export function createSfx({ eng = ENGINE, fetchFn = (...a) => fetch(...a), decode = null, tap = null } = {}) {
  const bufs = new Map(), last = new Map(), played = {}, dropped = {}, loops = new Map();
  let on = true, away = false, bed = null, G = null, most = 0, seedling = 1;
  /** a small stray of the pitch (decoration: its own dice, never the run's) */
  const stray = () => { seedling = (seedling * 48271) % 2147483647; return seedling / 1073741823.5 - 1; };

  // ---- the files
  /** these files (none named: every one), once, `lanes` at a time → how many of the game's are ready (one that fails is simply not there; the next load asks for it again) */
  function load(names = NAMES, lanes = NAMES.length) {
    if (!on) return Promise.resolve(0);
    if (!bed) try {
      bed = eng.holdBed({ pause() { away = true; quiet(); }, resume() { away = false; } });   // (the site's leave cut + ALL OFF stop everything here)
      eng.onHush(h => { if (h) quiet(); }); eng.onRebuild(() => { G = null; loops.clear(); wire(); }); eng.onUnlock(() => { wire(); });
    } catch { /* no engine: silent */ }
    if (dec === undefined) try { dec = decode || offline(); } catch { dec = null; }
    if (!dec) return Promise.resolve(0);
    const L = [...names], lane = async () => { while (L.length) await one(L.shift()); };
    return Promise.all(Array.from({ length: Math.max(1, Math.min(lanes, L.length)) }, lane)).then(() => bufs.size);
  }
  let dec; const asked = new Map();
  function one(n) {
    if (bufs.has(n)) return null; let p = asked.get(n); if (p) return p;
    p = Promise.resolve().then(() => fetchFn(urlOf(n))).then(r => (r && r.ok ? r.arrayBuffer() : null)).then(b => (b ? dec(b) : null)).then(b => { if (b) { leadIn(b); bufs.set(n, b); } }, () => {}).then(() => { asked.delete(n); });
    asked.set(n, p); return p;
  }

  // ---- the way out: built once a context (at the first tap, never in a frame that shoots)
  function wire() {
    const ctx = eng.getContext();
    if (!ctx) return null;
    if (G && G.ctx === ctx) return G;
    try {
      const comp = ctx.createDynamicsCompressor(), trim = ctx.createGain(), top = ctx.createWaveShaper(), curve = new Float32Array(4097);
      for (const k of Object.keys(LIMITER)) comp[k].value = LIMITER[k];
      for (let i = 0; i < curve.length; i++) curve[i] = ceiling(i / 2048 - 1);
      top.curve = curve; trim.gain.value = TRIM; comp.connect(trim); trim.connect(top); top.connect(eng.getSfxBus() || ctx.destination);
      const bus = CLASSES.map(() => { const g = ctx.createGain(); g.connect(comp); return g; });
      last.clear(); G = { ctx, bus, voices: CLASSES.map(() => []), until: DUCK.map(() => 0), line: CLASSES.map(() => [[0, 1]]) }; if (tap) tap(bus, ctx);
    } catch { G = null; }
    return G;
  }
  /** may a sound start now? */
  const live = () => on && !away && eng.isUnlocked() && eng.effects() && !!wire();
  const now = () => (G ? G.ctx.currentTime : 0);

  // ---- THE DUCK: every class goes where the deepest one still holding it puts it, and back when that one lets go
  function duck(cls, t, s) {
    const d = DUCK.findIndex(q => q.by === cls); if (d < 0) return;
    G.until[d] = Math.max(G.until[d], t + s * DUCK[d].hold);
    const ends = G.until.filter(u => u > t).sort((a, b) => a - b), deep = (c, at) => { let v = 0; DUCK.forEach((q, i) => { if (G.until[i] > at) v = Math.min(v, q.down[c]); }); return lin(v); };
    for (let c = cls + 1; c < G.bus.length; c++) {
      const L = [[t, levelAt(c, t)], [t + DUCK_DOWN, deep(c, t)]];
      for (const e of ends) { const [t1, v1] = L[L.length - 1], v = deep(c, e), at = Math.max(e, t1); if (v !== v1) L.push([at, v1], [at + DUCK_UP, v]); }
      set(c, L);
    }
  }
  /** a class's level is a line WE keep ([time, gain] …): a browser does not move the `value` of a gain nothing plays through, so it is never asked */
  function levelAt(c, t) {
    const L = G.line[c]; let i = L.length - 1; while (i > 0 && L[i][0] > t) i--;
    const a = L[i], b = L[i + 1]; return !b || t <= a[0] ? a[1] : a[1] + (b[1] - a[1]) * Math.min(1, (t - a[0]) / Math.max(1e-6, b[0] - a[0]));
  }
  /** said again as a sound starts: Chromium leaves an idle class where it last stood (the first flip after the announcer came out 9 dB down) */
  const restate = (c, t) => set(c, [[t, levelAt(c, t)], ...G.line[c].filter(q => q[0] > t)]);
  function set(c, L) { G.line[c] = L; const p = G.bus[c].gain; p.cancelScheduledValues(0); p.setValueAtTime(L[0][1], L[0][0]); for (let i = 1; i < L.length; i++) p.linearRampToValueAtTime(L[i][1], L[i][0]); }

  // ---- a sound
  function end(v, s = STOP_S) {
    if (v.off) return; v.off = true;
    try { const t = Math.max(now(), 0), g = v.g.gain; if (v.at > t) { v.src.stop(); return; } g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + s); v.src.stop(t + s + 0.01); } catch { /* it ended */ }
  }
  const sounding = t => { let n = 0; for (const L of G.voices) { let k = 0; for (const v of L) if (!v.off && v.end > t) L[k++] = v; L.length = k; n += k; } return n + loops.size; };
  /** ONE sound: gain (×) · rate · at (s from now) · gap false = it may follow itself at once → true when it started */
  function play(name, { gain = 1, rate = 1, at = 0, gap = true, end: stop = 0 } = {}) {
    const b = bufs.get(name), M = MIX[name];
    if (!M || !b) return false;
    try {
      if (!live()) return false;
      const [cls, db, every, vary, cut] = M, ctx = G.ctx, t = ctx.currentTime, t0 = t + at;
      if (gap && every && t0 - (last.get(name) ?? -1e9) < every / 1000) { dropped[name] = (dropped[name] || 0) + 1; return false; }
      last.set(name, t0);
      const all = sounding(t), L = G.voices[cls];
      if (L.length >= CLASSES[cls].most) end(L.shift(), 0.015);
      else if (all >= VOICES) { let c = G.voices.length - 1; while (c > cls && !G.voices[c].length) c--; if (!G.voices[c].length) return false; end(G.voices[c].shift(), 0.015); }   // (the least important one goes)
      const src = ctx.createBufferSource(), g = ctx.createGain(), r = rate * (1 + (vary ? vary * stray() : 0)), from = leadIn(b), v = gain * lin(db), long = (b.duration - from) / r, dur = cut || stop ? Math.min(stop || cut, long) : long;
      src.buffer = b; src.playbackRate.value = r; g.gain.setValueAtTime(v, t0);
      if (dur < long) { g.gain.setValueAtTime(v, t0 + dur * 0.4); g.gain.linearRampToValueAtTime(0, t0 + dur); }
      restate(cls, t); src.connect(g); g.connect(G.bus[cls]); src.start(t0, from); if (dur < long) src.stop(t0 + dur + 0.01);
      src.onended = () => { try { g.disconnect(); } catch { /* gone */ } };
      L.push({ src, g, at: t0, end: t0 + dur, off: false }); played[name] = (played[name] || 0) + 1; most = Math.max(most, Math.min(all + 1, VOICES));
      duck(cls, t0, dur);
      return true;
    } catch { return false; }
  }
  /** A LOOP, asked every tick: `level` 0 – 1 (0 = it stops, softly) */
  function loop(name, level) {
    const L = loops.get(name);
    try {
      if (!(level > 0) || !live()) { if (L) { loops.delete(name); end(L, 0.09); } return false; }
      const M = MIX[name], b = bufs.get(name), t = G.ctx.currentTime, v = level * lin(M[1]);
      if (L) { if (Math.abs(v - L.v) > 0.01 * lin(M[1])) { L.v = v; L.g.gain.setTargetAtTime(v, t, 0.05); } return true; }
      if (!b || loops.size >= LOOPS) return false;
      const src = G.ctx.createBufferSource(), g = G.ctx.createGain(), [from, len] = SET[name].loop;
      src.buffer = b; src.loop = true; src.loopStart = from; src.loopEnd = from + len; g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(v, t, 0.03);
      restate(M[0], t); src.connect(g); g.connect(G.bus[M[0]]); src.start(t, from); src.onended = () => { try { g.disconnect(); } catch { /* gone */ } };
      loops.set(name, { src, g, v, at: t, off: false }); played[name] = (played[name] || 0) + 1;
      return true;
    } catch { return false; }
  }
  /** a warning that lasts holds its duck as long as it does */
  function hold(name, s = 0.3) { try { if (loops.has(name) && live() && G.until[DUCK.findIndex(q => q.by === MIX[name][0])] < G.ctx.currentTime + s * 0.3) duck(MIX[name][0], G.ctx.currentTime, s); } catch { /* polish */ } }
  /** EVERYTHING stops, what was still to come too; nothing gives way any more */
  function quiet() {
    if (!G) return;
    for (const L of G.voices) { for (const v of L) end(v, 0.03); L.length = 0; }
    for (const v of loops.values()) end(v, 0.03); loops.clear();
    try { const t = G.ctx.currentTime; G.until.fill(0); for (let c = 0; c < G.bus.length; c++) set(c, [[t, levelAt(c, t)], [t + 0.06, 1]]); } catch { /* closed */ }
    last.clear();
  }
  /** a class falls silent with a quick fade, what it still had to say too; what gave way to it comes back (P4F: a RAMPAGE press ends the announcer's running word) */
  function cut(cls, s = 0.08) {
    if (!G) return; const c = CLASSES.findIndex(q => q.name === cls); if (c < 0) return; for (const v of G.voices[c]) end(v, s); G.voices[c].length = 0;
    try { const t = G.ctx.currentTime, d = DUCK.findIndex(q => q.by === c); if (d >= 0) G.until[d] = Math.min(G.until[d], t); } catch { /* closed */ }
  }
  return {
    load, play, loop, hold, cut, quiet, live, now, wire,
    get on() { return on; }, set on(v) { v = !!v; if (v === on) return; if (!v) quiet(); on = v; if (on) load(NAMES, 4); },
    has: name => bufs.has(name),
    stats: () => ({ files: bufs.size, of: NAMES.length, voices: G ? sounding(G.ctx.currentTime) : 0, most, loops: [...loops.keys()], played: { ...played }, dropped: { ...dropped }, duck: G ? G.bus.map((_, c) => +levelAt(c, G.ctx.currentTime).toFixed(3)) : null }),
  };
}
