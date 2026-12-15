// THE BOUNCER — THE SOUND (THE PACKAGE, PART 1 — docs/bouncer.md "THE SOUND"; the table, the cues + the mix: sound.js; the files:
// assets/bouncer/audio/<id>.m4a + audio/bouncer/space-city.m4a, built by scripts/build-bouncer-sounds.py). The site's sound-engine pattern
// (docs/audio.md — SIDEWAYS's player): NOT a second audio system — every sound is a buffer source on THE SITE's ONE AudioContext:
//   a one-shot → its voice's gain → A SOFT LIMITER → the console's SFX bus (the Effects slider, THE ONE MUTE and THE CUT apply there);
//   the street's beds (rain · crowd · the club's bass · the neon's hum) → the same limiter → the SFX bus;
//   THE MUSIC → two low-pass stages (THE CLUB DOOR) → its gain → the console's MUSIC bus (the Music slider + MUSIC OFF apply there).
//   LOADED       the calls' sounds (13 files, ~120 KB) are fetched as the page opens and decoded AT ONCE through an OfflineAudioContext
//                (a decode needs no tap — only a sound does). The street's one-shots + the loops come LAZILY (loadRest — after the
//                guests are in), the music last; a loop is decoded at a lower rate (it is a bed: 22 – 32 kHz — half the memory).
//   THE LOOPS    ONE source each, looping the window [at, at + loop] of a PADDED file (sound-data.js): seamless whatever a decoder
//                does with AAC's priming. Their gains (and the door's cut-off) move by setTargetAtTime — smooth, never a click — and
//                only when a target CHANGED (never a call a frame).
//   ZERO GARBAGE a one-shot makes ONE thing — its buffer source (a source plays once: the platform's own rule); its voice is one of a
//                pool made once; a tick's cues arrive as numbers in a ring (sound.js#cueTick).
// AUDIO IS POLISH: locked, muted, no audio at all, a missing file — nothing plays, nothing throws; the game never asks it anything.
// MUTED / ALL OFF = NOTHING RUNS: no source is made, every loop is stopped. An effect asks isUnlocked(), never the context's state.
import { SHOTS, LOOPS, L_MUSIC, CORE, UNWIRED, VOICES, MIX, GLIDE, M_OFF, M_RUN, musicTarget, bedTarget, SOUND_DATA } from './sound.js';
import { SOUND_REV } from './sound-data.js';
import { leadIn } from '../../audio/sfx-kit.js';   // (the site's own: a sound starts at its first audible sample — an encoder's lead-in never delays a call)

/** the soft limiter every effect + bed leaves through (a brick wall would pump; this rounds a pile-up of calls) · the trim after it */
export const LIMITER = Object.freeze({ threshold: -9, knee: 9, ratio: 8, attack: 0.003, release: 0.14 }), TRIM = 0.9;
/** the rate a loop is DECODED at (Hz; a bed needs no 44.1 kHz: the music + the rain keep their air, the bass + the hum have none) */
export const LOOP_RATE = Object.freeze({ rain: 32000, crowd: 24000, club: 22050, hum: 22050, music: 32000 });
const ASSETS = new URL('../../../assets/bouncer/audio/', import.meta.url), MUSIC_URL = new URL('../../../audio/bouncer/space-city.m4a', import.meta.url);
export const urlOf = id => (id === 'music' ? `${MUSIC_URL.href}?v=${SOUND_REV}` : `${new URL(`${id}.m4a`, ASSETS).href}?v=${SOUND_REV}`);
/**
 * createSound({ eng, fetchFn, OAC }) — eng = the site's audio engine (audio/engine.js: getContext · getSfxBus · getMusicBus ·
 * isUnlocked · audioUnlocked · audioHushed · musicResting · onUnlock · onRebuild · holdBed; the tests pass their own). →
 *   load() · loadRest() · night(weather) · mode(m) · take(Q) (a tick's cues + the beds' state) · frame(nowMs) (the slow check) ·
 *   play(id, delayS) · end() · state()
 */
export function createSound({ eng, fetchFn = (u, o) => fetch(u, o), OAC = typeof OfflineAudioContext === 'function' ? OfflineAudioContext : null } = {}) {
  const bytes = new Map(), bufs = new Map(), decoding = new Map(), offline = new Map();
  let useOffline = true, hooked = false, restAsked = false, decodes = 0, fails = 0;
  let mode = M_OFF, weather = 0, lastCheck = -1e9, strikeGlide = false;
  // what the beds follow (a copy of the last cues' state: the player never keeps the run's object)
  const Q = { level: 0, duck: 0, dark: 0, over: 0 };
  const starts = new Int32Array(SHOTS.length), missed = new Int32Array(SHOTS.length);
  const RING = 64, logId = new Int8Array(RING), logAt = new Float64Array(RING); let logN = 0;
  const MT = new Float64Array(2);

  const ctxNow = () => { try { return eng.getContext(); } catch { return null; } };
  const can = () => { try { return eng.isUnlocked() && !eng.audioHushed(); } catch { return false; } };
  const hushed = () => { try { return eng.audioUnlocked() && eng.audioHushed(); } catch { return false; } };
  const musicOff = () => { try { return !!eng.musicResting(); } catch { return false; } };

  // ---- the bytes + the decodes
  function ask(id) {
    if (bytes.has(id) || UNWIRED.includes(id)) return;
    bytes.set(id, Promise.resolve().then(() => fetchFn(urlOf(id), id === 'music' ? { priority: 'low' } : undefined)).then(r => (r && r.ok ? r.arrayBuffer() : null)).catch(() => null));
  }
  function decoder(id) {
    const rate = LOOP_RATE[id] || 44100;
    if (useOffline && OAC) {
      let c = offline.get(rate);
      if (c === undefined) { try { c = new OAC(2, 1, rate); } catch { c = null; } offline.set(rate, c); }
      if (c) return c;
      if (rate !== 44100) { c = offline.get(44100); if (c === undefined) { try { c = new OAC(2, 1, 44100); } catch { c = null; } offline.set(44100, c); } if (c) return c; }
    }
    try { return eng.isUnlocked() ? eng.getContext() : null; } catch { return null; }
  }
  /** decode every fetched file that is not in yet (one decode a file at a time is shared; a failed one may be asked again live) */
  function decode() {
    const jobs = [];
    for (const [id, p] of bytes) {
      if (bufs.has(id) || decoding.has(id)) { if (decoding.has(id)) jobs.push(decoding.get(id)); continue; }
      const ctx = decoder(id);
      if (!ctx) continue;
      const d = Promise.resolve(p)
        .then(a => (a ? new Promise((res, rej) => { const q = ctx.decodeAudioData(a.slice(0), res, rej); if (q && q.catch) q.catch(rej); }) : null))
        .then(b => b || null, () => { if (offline.get(LOOP_RATE[id] || 44100) === ctx || offline.get(44100) === ctx) useOffline = false; return null; })
        .then(b => { decoding.delete(id); if (b) { bufs.set(id, b); leadIn(b); decodes++; check(); } else fails++; return b; });
      decoding.set(id, d); jobs.push(d);
    }
    return Promise.all(jobs);
  }
  function hook() {
    if (hooked) return;
    hooked = true;
    try { eng.onUnlock(() => { decode(); check(); }); } catch { /* no engine: silent */ }
    try { eng.onRebuild(() => { forget(); check(); }); } catch { /* an engine without it */ }
  }
  /** the calls' sounds: fetched now, decoded at once */
  function load() { for (const id of CORE) ask(id); hook(); return decode(); }
  /** the street's one-shots + the beds, then the music — LAZILY (the page calls it once the guests are in) */
  function loadRest() {
    if (restAsked) return Promise.resolve();
    restAsked = true;
    for (const id of SHOTS) if (!CORE.includes(id)) ask(id);
    for (const id of LOOPS) if (id !== 'music') ask(id);
    hook();
    return decode().then(() => { if (!musicOff() && !hushed()) { ask('music'); return decode(); } return null; });
  }

  // ---- the way out: a soft limiter → the trim → the SFX bus (made once a context)
  let bus = null, busCtx = null;
  function out(ctx) {
    if (bus && busCtx === ctx) return bus;
    const comp = ctx.createDynamicsCompressor(), trim = ctx.createGain();
    for (const k of Object.keys(LIMITER)) { try { comp[k].value = LIMITER[k]; } catch { /* an old Safari */ } }
    trim.gain.value = TRIM; comp.connect(trim); trim.connect(eng.getSfxBus() || ctx.destination);
    bus = comp; busCtx = ctx;
    return bus;
  }

  // ---- the voices (a pool made once; all busy: the oldest gives way)
  const slots = [];
  for (let i = 0; i < VOICES; i++) {
    const v = { on: false, src: null, g: null, gctx: null, at: 0, ended: null };
    v.ended = e => { if (e.target === v.src) { v.on = false; v.src = null; } };
    slots.push(v);
  }
  /** ONE sound, `delay` s on → true = it started. Locked / muted / not decoded: nothing is made (counted in `missed`). */
  function play(n, delay = 0) {
    const id = SHOTS[n], buf = bufs.get(id);
    try {
      const ctx = ctxNow();
      if (!can() || !ctx || !buf) { missed[n]++; return false; }
      let v = null, old = slots[0];
      for (let i = 0; i < VOICES; i++) { const q = slots[i]; if (!q.on) { v = q; break; } if (q.at < old.at) old = q; }
      if (!v) { v = old; try { v.src.onended = null; v.src.stop(); } catch { /* ended */ } v.on = false; v.src = null; }
      const dst = out(ctx);
      if (v.gctx !== ctx) { v.g = ctx.createGain(); v.g.connect(dst); v.gctx = ctx; }
      const src = ctx.createBufferSource(), t = ctx.currentTime;
      src.buffer = buf;
      v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(MIX.shot[n], t);
      src.connect(v.g); src.onended = v.ended;
      src.start(t + delay, leadIn(buf));
      v.on = true; v.src = src; v.at = t + delay;
      starts[n]++; logId[logN % RING] = n; logAt[logN % RING] = t + delay; logN++;
      return true;
    } catch { missed[n]++; return false; }
  }

  // ---- THE LOOPS: one source each; `to` = the gain it was last sent to (−1 = not sounding), `hz` the music's last cut-off
  const loops = LOOPS.map(id => ({ id, src: null, g: null, f1: null, f2: null, to: -1, hz: -1, t0: 0, from: 0 }));
  // EVERY LOOPING SOURCE IS A BED (engine.js#holdBed — through its hub for a page on an older engine: globalThis.__nsAudioBeds): leaving
  // the page stops every loop AT ONCE; back on screen each comes back WHERE IT WAS (the music never jumps to its first bar)
  let left = false, bedOff = null;
  function bed() {
    if (bedOff) return;
    const hold = (eng && eng.holdBed) || globalThis.__nsAudioBeds;
    if (typeof hold !== 'function') return;
    try { bedOff = hold({ pause() { left = true; for (const l of loops) { l.from = posOf(l); stopLoop(l, 0.02, true); } }, resume() { left = false; check(); } }); } catch { bedOff = null; }
  }
  /** where a loop is in its file now (s) — 0 = not sounding */
  function posOf(l) { const d = SOUND_DATA[l.id], ctx = ctxNow(); if (!l.src || !d || !ctx) return 0; return d.at + (((ctx.currentTime - l.t0) % d.loop) + d.loop) % d.loop; }
  function startLoop(l, ctx) {
    const buf = bufs.get(l.id), d = SOUND_DATA[l.id];
    if (!buf || !d) return false;
    try {
      const src = ctx.createBufferSource(), g = ctx.createGain();
      src.buffer = buf; src.loop = true; src.loopStart = d.at; src.loopEnd = Math.min(buf.duration, d.at + d.loop);
      g.gain.value = 0;
      if (l.id === 'music') {
        // THE CLUB DOOR: two 12 dB / octave stages (a WebAudio low-pass's Q is in dB: −3 = no peak), then the level
        const f1 = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter();
        f1.type = 'lowpass'; f2.type = 'lowpass'; f1.Q.value = -3; f2.Q.value = -3;
        musicTarget(MT, mode, Q); f1.frequency.value = MT[0]; f2.frequency.value = MT[0];
        src.connect(f1); f1.connect(f2); f2.connect(g); g.connect(eng.getMusicBus() || ctx.destination);
        l.f1 = f1; l.f2 = f2; l.hz = MT[0];
      } else { src.connect(g); g.connect(out(ctx)); }
      const at = l.from > d.at && l.from < d.at + d.loop ? l.from : d.at;
      src.start(0, at); l.t0 = ctx.currentTime - (at - d.at); l.from = 0;
      l.src = src; l.g = g; l.to = 0;
      bed();
      return true;
    } catch { l.src = null; l.g = null; return false; }
  }
  function stopLoop(l, fade = 0.06, keep = false) {
    const s = l.src, g = l.g, ctx = ctxNow();
    l.src = null; l.g = null; l.f1 = null; l.f2 = null; l.to = -1; l.hz = -1; if (!keep) l.from = 0;
    if (!s) return;
    try { if (ctx && g) { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(0, ctx.currentTime, fade / 3); } s.stop(ctx ? ctx.currentTime + fade : 0); } catch { try { s.stop(); } catch { /* gone */ } }
  }
  /** a rebuilt context: every node belonged to the old one */
  function forget() { for (const l of loops) { l.src = null; l.g = null; l.f1 = null; l.f2 = null; l.to = -1; l.hz = -1; } for (const v of slots) { v.on = false; v.src = null; v.g = null; v.gctx = null; } bus = null; busCtx = null; }
  /** the beds + the music follow the page: started when they may sound, moved when a target changed, stopped when nothing runs */
  function check() {
    const ctx = ctxNow();
    if (left) return;   // (the page is off screen: the beds are held — resume() brings them back)
    if (!ctx || !can() || mode === M_OFF) { for (const l of loops) if (l.src) stopLoop(l); return; }
    const t = ctx.currentTime, glide = strikeGlide ? GLIDE.strike : GLIDE.up;
    // THE MUSIC first (the beds ask whether its voice sounds: the club's own bass sits under it)
    const rest = musicOff(), mu = loops[L_MUSIC];
    if (rest && mu.src) stopLoop(mu, 0.2);
    if (!rest && (mu.src || startLoop(mu, ctx))) {
      musicTarget(MT, mode, Q);
      if (MT[0] !== mu.hz) { mu.hz = MT[0]; try { mu.f1.frequency.cancelScheduledValues(t); mu.f2.frequency.cancelScheduledValues(t); mu.f1.frequency.setTargetAtTime(MT[0], t, glide); mu.f2.frequency.setTargetAtTime(MT[0], t, glide); } catch { /* polish */ } }
      if (MT[1] !== mu.to) { const down = MT[1] < mu.to; mu.to = MT[1]; try { mu.g.gain.cancelScheduledValues(t); mu.g.gain.setTargetAtTime(MT[1], t, strikeGlide ? GLIDE.strike : Q.duck && mode === M_RUN ? GLIDE.duckIn : down ? GLIDE.up : GLIDE.duckOut); } catch { /* polish */ } }
    }
    for (let i = 0; i < L_MUSIC; i++) {
      const l = loops[i], to = bedTarget(i, mode, Q, weather, !!mu.src);
      if (!l.src) { if (to <= 0 || !startLoop(l, ctx)) continue; }
      if (to !== l.to) { l.to = to; try { l.g.gain.cancelScheduledValues(t); l.g.gain.setTargetAtTime(to, t, GLIDE.bed); } catch { /* polish */ } }
    }
    strikeGlide = false;
  }

  const api = {
    load, loadRest, play,
    /** tonight's weather (the rain's bed) */
    night(w) { weather = w | 0; check(); },
    /** the page's mode (sound.js M_OFF · M_CARD · M_RUN · M_END) */
    mode(m) { if (m === mode) return; mode = m; if (m !== M_RUN) { Q.level = 0; Q.duck = 0; Q.dark = 0; } check(); },
    /** ONE TICK's cues (sound.js#cueTick's ring) + the state the beds follow — a change only moves a gain */
    take(C) {
      for (let k = 0; k < C.n; k++) play(C.id[k], C.dly[k] / 1000);
      if (C.level !== Q.level || C.duck !== Q.duck || C.dark !== Q.dark || C.over !== Q.over) {
        if (C.strike) strikeGlide = true;
        Q.level = C.level; Q.duck = C.duck; Q.dark = C.dark; Q.over = C.over;
        check();
      }
    },
    /** the slow check (4 a second, off the frame's clock): the site's sound turned off / on, a loop that decoded, the music's rest */
    frame(nowMs) { if (nowMs - lastCheck < 250) return; lastCheck = nowMs; if (restAsked && !bytes.has('music') && !musicOff() && !hushed()) { ask('music'); decode(); } check(); },
    /** the page is leaving the game: every loop stops */
    end() { mode = M_OFF; for (const l of loops) stopLoop(l); if (bedOff) { try { bedOff(); } catch { /* gone */ } bedOff = null; } },
    /** the tests' + the panel's eyes */
    state() {
      let mb = 0; for (const b of bufs.values()) mb += b.length * b.numberOfChannels * 4;
      return {
        unlocked: (() => { try { return eng.isUnlocked(); } catch { return false; } })(), hushed: hushed(), musicOff: musicOff(), mode, weather, level: Q.level, duck: Q.duck, dark: Q.dark,
        decoded: bufs.size, core: CORE.every(id => bufs.has(id)), all: [...SHOTS.filter(id => !UNWIRED.includes(id)), ...LOOPS].every(id => bufs.has(id)), fails, decodes, decodedMb: Math.round(mb / 1e5) / 10,
        loops: loops.map(l => ({ id: l.id, on: !!l.src, to: l.to, hz: l.hz, pos: posOf(l) })), left, bed: !!bedOff,
        starts: Array.from(starts), missed: Array.from(missed), played: logN,
        last: Array.from({ length: Math.min(logN, RING) }, (_, k) => { const j = (logN - 1 - k) % RING; return [SHOTS[logId[j]], logAt[j]]; }),
        rates: Object.fromEntries([...bufs].map(([id, b]) => [id, [b.sampleRate, b.numberOfChannels, Math.round(b.duration * 1000) / 1000]])),
      };
    },
  };
  return api;
}
