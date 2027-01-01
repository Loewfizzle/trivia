// THE ALIEN RUNNER — THE PLAYER (docs/alienrun.md "THE SOUNDS"; the numbers: mix.js; what plays when: ears.js; the files: assets/alienrun/sound/). NOT a second audio system: every sound is a
// buffer source on THE SITE's one AudioContext, the way BOT BLITZ does it (docs/audio.md):
//   a sound → its own gain → THE DUCK (the steps, the cells, the loops) or straight → a limiter → the trim → the ceiling → the site's SFX bus (its slider, its one mute, its leave cut)
//   LOCKED / MUTED / OFF / AWAY / HELD / A MISSING FILE = a play is a no-op that queues NOTHING · leaving = everything stops, what was still to come too
// Audio is POLISH: nothing here throws, the game never asks.
import { getContext, getSfxBus, isUnlocked, onRebuild, onUnlock, onHush } from '../../audio/engine.js';
import { settings } from '../../audio/settings.js';
import { leadIn } from '../../audio/sfx-kit.js';
import { SET, SET_V } from './sfx-set.js';
import { MIX, MOST, VOICES, LOOPS, LOOP, GIVES, DUCK_DOWN, DUCK_UP, LIMITER, TRIM, ceiling, lin } from './mix.js';

const DIR = new URL('../../../assets/alienrun/sound/', import.meta.url), NAMES = Object.keys(SET);
export const urlOf = name => new URL(`${name}.mp3?v=${SET_V}`, DIR).href;
const ENGINE = { getContext, getSfxBus, isUnlocked, onRebuild, onUnlock, onHush, holdBed: b => globalThis.__nsAudioBeds(b), effects: () => !settings.sfxOff && settings.sfx > 0 };
/** decode one file's bytes on a context that never sounds */
function offline() {
  const OAC = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext, c = OAC ? new OAC(1, 1, 44100) : null;
  return c && (b => new Promise((yes, no) => { const p = c.decodeAudioData(b, yes, no); if (p && p.then) p.then(yes, no); }));
}

/** createSfx() → { load · play · loop · duck · quiet · rest · live · on · stats } (`eng`, `fetchFn`, `decode`: the tests' own) */
export function createSfx({ eng = ENGINE, fetchFn = (...a) => fetch(...a), decode = null } = {}) {
  const bufs = new Map(), asked = new Map(), loops = new Map(), played = {};
  let on = true, away = false, held = false, wired = false, G = null, most = 0, dec, seed = 1;
  /** a small stray of the pitch (decoration: its own dice, never the run's) */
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
      const comp = ctx.createDynamicsCompressor(), trim = ctx.createGain(), top = ctx.createWaveShaper(), low = ctx.createGain(), curve = new Float32Array(4097);
      for (const k of Object.keys(LIMITER)) comp[k].value = LIMITER[k]; for (let i = 0; i < curve.length; i++) curve[i] = ceiling(i / 2048 - 1);
      top.curve = curve; trim.gain.value = TRIM; low.connect(comp); comp.connect(trim); trim.connect(top); top.connect(eng.getSfxBus() || ctx.destination);
      G = { ctx, comp, low, voices: MOST.map(() => []), line: [0, 1, 0, 1, 0, 1] };
    } catch { G = null; } return G;
  }
  /** may a sound start now? */
  const live = () => on && !away && !held && eng.isUnlocked() && eng.effects() && !!wire();
  /** what is heard now was played this long ago (a Bluetooth speaker: 0.15 s and more) */
  const late = () => { const l = G.ctx.outputLatency || G.ctx.baseLatency || 0; return l > 0 && l < 0.4 ? l : 0; };

  // ---- THE DUCK: its level is a line WE keep (a browser doesn't move the `value` of a gain nothing plays through): down, hold, back. [t0, v0, t1 (down), v, t2 (let go), t3 (back)]
  function levelAt(t) { const [a, v0, b, v, c, e] = G.line; return t <= a ? v0 : t < b ? v0 + (v - v0) * (t - a) / (b - a) : t <= c ? v : t < e ? v + (1 - v) * (t - c) / (e - c) : 1; }
  /** `db` from `at` seconds on, for `s` seconds; while a deeper one holds, it stays as deep */
  function duck([db, s], at = 0) {
    if (!G) return; try {
      const t = G.ctx.currentTime + Math.max(0, at), L = G.line, deep = t < L[4] && L[3] <= lin(db); if (deep) { L[4] = Math.max(L[4], t + s); } else { const v0 = levelAt(t); L[0] = t; L[1] = v0; L[2] = t + DUCK_DOWN; L[3] = lin(db); L[4] = Math.max(t + s, L[2]); } L[5] = L[4] + DUCK_UP;
      const g = G.low.gain; g.cancelScheduledValues(G.ctx.currentTime); const n = G.ctx.currentTime; g.setValueAtTime(levelAt(n), n); if (L[0] > n) g.setValueAtTime(L[1], L[0]); if (L[2] > n) g.linearRampToValueAtTime(L[3], L[2]); g.setValueAtTime(L[3], Math.max(n, L[4])); g.linearRampToValueAtTime(1, L[5]);
    } catch { /* polish */ }
  }

  // ---- a sound
  function end(v, s = 0.05) {
    if (v.off) return; v.off = true;
    try { const t = G ? G.ctx.currentTime : 0, g = v.g.gain; if (v.at > t) { v.src.stop(); return; } g.cancelScheduledValues(t); g.setValueAtTime(v.v, t); g.linearRampToValueAtTime(0, t + s); v.src.stop(t + s + 0.01); } catch { /* it ended */ }
  }
  const sounding = t => { let n = 0; for (const L of G.voices) { let k = 0; for (const v of L) if (!v.off && v.end > t) L[k++] = v; L.length = k; n += k; } return n + loops.size; };
  /** ONE sound: `lands` = its loudest moment, seconds from now (too late for its start: it starts inside the file); without it = now (mix.js says how far in) → the voice ({ stop, retime }) or null */
  function play(name, { lands = null, rate = 1 } = {}) {
    const b = bufs.get(name), q = MIX[name]; if (!q || !b || q[0] === LOOP) return null;
    try {
      if (!live()) return null;
      const [cls, db, , skip = 0, vary = 0] = q, t = G.ctx.currentTime, lead = leadIn(b), r = rate * (1 + vary * stray()), L = G.voices[cls]; let at = 0, from = Math.max(lead, skip);
      if (lands != null) { at = lands - late() - (SET[name].peak - lead) / r; from = lead; if (at < 0) { from = lead - at * r; at = 0; } } if (from >= b.duration - 0.03) return null;
      const all = sounding(t); if (L.length >= MOST[cls]) end(L.shift(), 0.02); else if (all >= VOICES) { let c = MOST.length - 1; while (c > cls && !G.voices[c].length) c--; if (!G.voices[c].length) return null; end(G.voices[c].shift(), 0.02); }
      const src = G.ctx.createBufferSource(), g = G.ctx.createGain(), t0 = t + at; src.buffer = b; src.playbackRate.value = r; if (from > lead + 0.005) { g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(lin(db), t0 + 0.004); } else g.gain.setValueAtTime(lin(db), t0);
      src.connect(g); g.connect(GIVES[cls] ? G.low : G.comp); src.start(t0, from); src.onended = () => { try { g.disconnect(); } catch { /* gone */ } };
      const v = { name, src, g, v: lin(db), at: t0, from, rate: r, end: t0 + (b.duration - from) / r, off: false, stop: s => end(v, s), retime: s => retime(v, s) }; L.push(v); played[name] = (played[name] || 0) + 1; most = Math.max(most, Math.min(all + 1, VOICES)); return v;
    } catch { return null; }
  }
  /** the thing it belongs to comes later than it looked (a hit slows him down): its loudest moment lands `s` seconds from now, by a slightly slower tape */
  function retime(v, s) {
    if (v.off || !G) return; try { const t = G.ctx.currentTime, wait = Math.max(0, v.at - t), pos = v.from + Math.max(0, t - v.at) * v.rate, rest = SET[v.name].peak - pos, r = Math.max(0.7, Math.min(v.rate, rest / Math.max(0.02, s - late() - wait))); if (rest <= 0.02) return; v.src.playbackRate.setValueAtTime(r, t); v.src.playbackRate.setValueAtTime(v.rate, t + wait + rest / r); v.end += rest / r - rest / v.rate; } catch { /* polish */ }
  }
  /** A LOOP, asked every tick: `level` 0 … 1 (0 = it stops, softly) */
  function loop(name, level) {
    const L = loops.get(name);
    try {
      if (!(level > 0) || !live()) { if (L) { loops.delete(name); end(L, 0.09); } return false; }
      const v = level * lin(MIX[name][1]), b = bufs.get(name), t = G.ctx.currentTime; if (L) { if (Math.abs(v - L.v) > 0.01 * lin(MIX[name][1])) { L.v = v; L.g.gain.setTargetAtTime(v, t, 0.03); } return true; }
      if (!b || loops.size >= LOOPS) return false; const all = sounding(t); if (all >= VOICES) { const c = G.voices[3].length ? 3 : 2; if (!G.voices[c].length) return false; end(G.voices[c].shift(), 0.02); }
      const src = G.ctx.createBufferSource(), g = G.ctx.createGain(), [from, len] = SET[name].loop; src.buffer = b; src.loop = true; src.loopStart = from; src.loopEnd = from + len; g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(v, t, 0.03); src.connect(g); g.connect(G.low); src.start(t, from); src.onended = () => { try { g.disconnect(); } catch { /* gone */ } };
      loops.set(name, { src, g, v, at: t, off: false }); played[name] = (played[name] || 0) + 1; most = Math.max(most, Math.min(all + 1, VOICES)); return true;
    } catch { return false; }
  }
  /** EVERYTHING stops, what was still to come too; nothing gives way any more */
  function quiet() {
    if (!G) return; for (const L of G.voices) { for (const v of L) end(v, 0.03); L.length = 0; } for (const v of loops.values()) end(v, 0.03); loops.clear();
    try { const t = G.ctx.currentTime, v = levelAt(t); G.line = [t, v, t, v, t, t + 0.06]; const g = G.low.gain; g.cancelScheduledValues(t); g.setValueAtTime(v, t); g.linearRampToValueAtTime(1, t + 0.06); } catch { /* closed */ }
  }
  return {
    load, play, loop, duck, quiet, live, wire, has: n => bufs.has(n), late: () => (G ? late() : 0),
    /** the run stands still (held, the app in the back): nothing sounds, nothing starts */
    rest(v) { held = !!v; if (held) quiet(); },
    get on() { return on; }, set on(v) { v = !!v; if (v === on) return; if (!v) quiet(); on = v; if (on) load(); },
    stats: () => ({ files: bufs.size, of: NAMES.length, voices: G ? sounding(G.ctx.currentTime) : 0, most, loops: [...loops.keys()], played: { ...played }, duck: G ? levelAt(G.ctx.currentTime) : 1 }),
  };
}
