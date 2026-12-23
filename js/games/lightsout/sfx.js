// LIGHTS OUT — THE PLAYER (P8 — docs/lightsout.md "THE SOUND"; the numbers: sounds.js; what plays when: cues.js; the files: audio/lightsout/ + its
// CREDITS.md). The site's sound-engine pattern (docs/audio.md, HIGH RISE's sfx.js): NOT a second audio system — every sound is a buffer source on
// THE SITE's ONE AudioContext:
//   an ordinary sound / a loop → its voice's gain → its panner → THE DUCK ─┐
//   THE FRONT (the warnings)   → its voice's gain → its panner ────────────┴→ a soft limiter → the trim → THE CEILING → the console's SFX bus
// (the Effects slider, the toggle, THE ONE MUTE and THE CUT apply there). THE CEILING = a shaper: no pile-up ever leaves above −1.4 dBFS.
//   LOADED     load() fetches the 22 small files now (nobody waits for it), decodes them once the engine is unlocked, awake and not muted
//   ZERO GARBAGE   a sound that starts makes ONE thing: its buffer source (Web Audio's one-shot). Its voice (gain + panner, wired once a context)
//              is one of a fixed pool; every argument is a plain number; a voice is freed by THE AUDIO CLOCK, so there is no `ended` handler
//   MUTED / LOCKED / OFF / NOT DECODED = a play is a no-op that queues NOTHING (a horde's old sounds are worth nothing a moment later)
//   LEAVING    the loops are BEDS (engine.js#holdBed through its hub): stopped under the engine's own cut; the next frame's loop() starts them again
// Audio is POLISH: a missing file, no engine, an old Safari: silence, nothing thrown, and the run never asks.
import { getContext, getSfxBus, isUnlocked, audioUnlocked, audioHushed, onUnlock, onHush, onRebuild } from '../../audio/engine.js';
import { settings } from '../../audio/settings.js';
import { leadIn, decodeOnce } from '../../audio/sfx-kit.js';
import { SOUNDS, BY, GAIN, BUSY, WALK, DUCK, LIMITER, TRIM, SOUND_REV, FREE, admit, ceiling, lin } from './sounds.js';

const DIR = new URL('../../../audio/lightsout/', import.meta.url);
export const urlOf = id => new URL(`${id}.mp3?v=${SOUND_REV}`, DIR).href;
/** the effects may sound at all (☰'s EFFECTS toggle + its slider): off = nothing is made, not only nothing heard */
const effectsOn = () => !settings.sfxOff && settings.sfx > 0;
const ENGINE = { getContext, getSfxBus, isUnlocked, audioUnlocked, audioHushed, onUnlock, onHush, onRebuild, effectsOn, holdBed: b => (globalThis.__nsAudioBeds ? globalThis.__nsAudioBeds(b) : null) };
const N = SOUNDS.length, SPARE = 4, STEAL_S = 0.03, STOP_S = 0.06;

/** createSfx() → { load · play · loop · stop · quiet · on · close · stats · ready } (`eng` + `fetchFn`: the tests' own) */
export function createSfx({ eng = ENGINE, fetchFn = (...a) => fetch(...a) } = {}) {
  let on = true, wanted = false, closed = false, left = false, bed = null, step = 0, ducks = 0, most = 0;
  const bytes = new Map(), decoding = new Map(), bufs = new Array(N).fill(null), offs = [];
  let bufCtx = null, busCtx = null, front = null, soft = null;   // the two ways in: `front` = the limiter itself · `soft` = THE DUCK's gain
  const last = new Float64Array(N).fill(-1e9), lastK = new Float64Array(N), played = new Int32Array(N), refused = new Int32Array(N);
  // a VOICE: n = its row · k · pri · at + until (ms, the audio clock) · busy = its fade's end (its gain is not free before)
  const voice = () => ({ on: false, n: -1, k: 0, pri: 0, at: 0, until: 0, busy: 0, src: null, g: null, p: null });
  const plain = Array.from({ length: BUSY.voices + SPARE }, voice), fronts = Array.from({ length: BUSY.front + SPARE }, voice);
  // a seat's LOOP: two voices, used in turn (a restart never waits for the last one's fade) · off = since when it is asked off (ms, −1 = it is on)
  const seats = Array.from({ length: BUSY.loops }, () => ({ a: voice(), b: voice(), cur: null, off: -1 }));

  const now = ctx => ctx.currentTime * 1000;
  /** the live context — or null: nothing may sound, nothing is made */
  function live() {
    if (!on || closed || left) return null;
    const ctx = eng.getContext();
    return ctx && bufCtx === ctx && eng.isUnlocked() && !eng.audioHushed() && eng.effectsOn() ? ctx : null;
  }

  // ---- the files
  function fetchAll() {
    for (const s of SOUNDS) if (!bytes.has(s.id)) {
      const p = Promise.resolve().then(() => fetchFn(urlOf(s.file))).then(r => (r && r.ok ? r.arrayBuffer() : null)).catch(() => null)
        .then(a => { if (!a && bytes.get(s.id) === p) bytes.delete(s.id); return a; });   // (a failed one may be asked again by the next load())
      bytes.set(s.id, p);
    }
  }
  /** what is fetched → decoded for the live context, once; before the first tap or muted: not yet (the unlock / the unmute asks again) */
  function decode() {
    const ctx = eng.getContext();
    if (closed || !on || !ctx || !eng.audioUnlocked() || eng.audioHushed()) return Promise.resolve();
    if (bufCtx !== ctx) { bufCtx = ctx; bufs.fill(null); decoding.clear(); }
    const jobs = [];
    for (const [id, p] of bytes) if (!bufs[BY[id]]) jobs.push(decodeOnce(ctx, id, p, decoding, b => { if (b && bufCtx === ctx && !closed) { leadIn(b); bufs[BY[id]] = b; } }));
    return Promise.all(jobs).then(() => { try { if (bufCtx === ctx && !closed) wire(ctx); } catch { /* at the first play, then */ } });
  }
  function load() {
    if (closed) return;
    wanted = true;
    if (!on) return;
    fetchAll();
    if (!offs.length) try {
      offs.push(eng.onHush(h => { if (!h) decode(); }), eng.onRebuild(() => { forget(); decode(); }));
      if (!eng.audioUnlocked()) offs.push(eng.onUnlock(() => { decode(); }));
      bed = eng.holdBed({ pause() { left = true; for (const s of seats) end(s.cur, 0.02); }, resume() { left = false; } });
    } catch { /* no engine: silent */ }
    decode();
  }

  // ---- the way out (built once a context, at the decode: never in a shot's frame)
  function wire(ctx) {
    if (busCtx === ctx) return;
    const comp = ctx.createDynamicsCompressor(), trim = ctx.createGain(), top = ctx.createWaveShaper(), d = ctx.createGain();
    for (const q of Object.keys(LIMITER)) { try { comp[q].value = LIMITER[q]; } catch { /* an old Safari */ } }
    const c = new Float32Array(2049); for (let i = 0; i < c.length; i++) c[i] = ceiling(i / 1024 - 1);
    top.curve = c; trim.gain.value = TRIM;
    d.connect(comp); comp.connect(trim); trim.connect(top); top.connect(eng.getSfxBus() || ctx.destination);
    front = comp; soft = d; busCtx = ctx;
    for (const v of plain) chain(ctx, v, soft);
    for (const v of fronts) chain(ctx, v, front);
    for (const s of seats) { chain(ctx, s.a, soft); chain(ctx, s.b, soft); }
  }
  function chain(ctx, v, dst) {
    v.on = false; v.src = null; v.busy = 0; v.g = ctx.createGain(); v.p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;   // (an old Safari: no panner, the middle)
    if (v.p) { v.g.connect(v.p); v.p.connect(dst); } else v.g.connect(dst);
  }
  /** iOS gave the engine a new context: the old one's voices + buffers are gone with it */
  function forget() {
    for (const v of plain) v.on = false; for (const v of fronts) v.on = false; for (const s of seats) { if (s.cur) s.cur.on = false; s.cur = null; s.off = -1; }
    bufCtx = busCtx = front = soft = null; bufs.fill(null); decoding.clear(); last.fill(-1e9);
  }

  // ---- a voice stops: a ramp, then its source — never a click
  function end(v, s = STEAL_S) {
    if (!v || !v.on) return;
    v.on = false;
    try { const t = busCtx.currentTime, g = v.g.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + s); v.src.stop(t + s + 0.01); v.busy = (t + s) * 1000 + 15; } catch { /* it ended */ }
    v.src = null;
  }
  // ---- THE DUCK: down fast, held, back softly (`from` + `ms` on the audio clock); a second one only ever makes it deeper + longer
  let duckEnd = 0, duckBy = 1;
  function dip(d, from) {
    const t = busCtx.currentTime, a = from / 1000, z = from + d.ms, p = soft.gain, by = lin(d.by);
    duckBy = duckEnd > from ? Math.min(duckBy, by) : by; duckEnd = duckEnd > z ? duckEnd : z;
    p.cancelScheduledValues(a); if (a <= t) p.setValueAtTime(p.value, a);
    p.setTargetAtTime(duckBy, a, DUCK.down); p.setTargetAtTime(1, duckEnd / 1000, DUCK.up); ducks++;
  }
  /** a warning was taken back (its brute died): the duck goes when nothing in front still holds it */
  function undip() {
    const t = now(busCtx); let z = 0;
    for (let i = 0; i < fronts.length; i++) { const v = fronts[i], d = v.on && SOUNDS[v.n].duck; if (d && v.k >= d.from && v.at + d.ms > z) z = v.at + d.ms; }
    if (duckEnd <= t || z >= duckEnd) return;
    duckEnd = z > t ? z : t;
    const p = soft.gain; p.cancelScheduledValues(t / 1000); p.setValueAtTime(p.value, t / 1000);
    if (z > t) p.setTargetAtTime(duckBy, t / 1000, DUCK.down);
    p.setTargetAtTime(1, duckEnd / 1000, DUCK.up);
  }

  /** ONE sound: k = its loudness × (a teammate, the distance) · pan −1 … 1 · at = s from now · offset = s into the file → true = it started */
  function play(id, k = 1, pan = 0, at = 0, offset = 0) {
    const n = BY[id];
    if (n === undefined || !(k > 0.01)) return false;
    try {
      const ctx = live(), buf = bufs[n];
      if (!ctx || !buf) return false;
      wire(ctx);
      const s = SOUNDS[n], t = now(ctx), t0 = t + (at > 0 ? at * 1000 : 0), pool = s.front ? fronts : plain;
      if (s.loop || offset >= s.s) return false;   // (a loop is loop()'s; a warning joined after its end is nothing)
      for (let i = 0; i < pool.length; i++) if (pool[i].on && pool[i].until <= t) { pool[i].on = false; pool[i].src = null; }
      const a = admit(pool, s.front ? BUSY.front : BUSY.voices, n, k, t0, last[n], lastK[n]);
      if (a < FREE) { refused[n]++; return false; }
      if (a >= 0) end(pool[a]);
      let v = null, sounding = 1;
      for (let i = 0; i < pool.length; i++) { const q = pool[i]; if (q.on) sounding++; else if (!v && q.busy <= t) v = q; }
      if (!v) { refused[n]++; return false; }   // (every spare voice is still in its 30 ms fade)
      const src = ctx.createBufferSource(), w = s.vary > 0 ? WALK[step = (step + 1) % WALK.length] : 0, rate = 1 + s.vary * w, g = v.g.gain, S = t0 / 1000, G = GAIN[n] * k;
      src.buffer = buf; src.playbackRate.value = rate; src.connect(v.g);
      g.cancelScheduledValues(0);
      if (offset > 0) { g.setValueAtTime(0, S); g.linearRampToValueAtTime(G, S + 0.012); } else g.setValueAtTime(G, S);   // (joined midway: never a click)
      if (v.p) v.p.pan.value = pan < -1 ? -1 : pan > 1 ? 1 : pan;
      src.start(S, leadIn(buf) + (offset > 0 ? offset : 0));
      v.on = true; v.src = src; v.n = n; v.k = k; v.pri = s.pri; v.at = t0; v.until = t0 + (s.s - (offset > 0 ? offset : 0)) / rate * 1000 + 40;
      last[n] = t0; lastK[n] = k; played[n]++;
      if (s.duck && k >= s.duck.from) dip(s.duck, t0);
      count(sounding);
      return true;
    } catch { return false; }
  }
  /** the voices at once, the loops with them (stats) */
  function count(x) {
    let all = x;
    for (let i = 0; i < seats.length; i++) if (seats[i].cur) all++;
    if (all > most) most = all;
  }

  /** a seat's LOOP (laser, minigun), called EVERY FRAME for a seat that holds one: starts it (its spin-up / zap once), keeps it, stops it `hang` ms after its last `on` */
  function loop(id, slot, want, k = 1, pan = 0) {
    const n = BY[id], q = seats[slot];
    if (n === undefined || !q) return false;
    try {
      const ctx = live();
      let v = q.cur;
      if (v && !v.on) v = q.cur = null;
      if (!ctx) { if (v) { end(v, STOP_S); q.cur = null; } return false; }
      const t = now(ctx), s = SOUNDS[n];
      if (!s.loop) return false;
      if (v && v.n !== n) { if (!want) return false; end(v, STOP_S); v = q.cur = null; }   // (another gun in this seat's hands)
      if (!want) {
        if (!v) return false;
        if (q.off < 0) q.off = t;
        if (t - q.off < s.hang) return true;
        end(v, STOP_S); q.cur = null; q.off = -1; return false;
      }
      q.off = -1;
      const p = pan < -1 ? -1 : pan > 1 ? 1 : pan;
      if (v) {
        if (Math.abs(k - v.k) > 0.03) { v.k = k; v.g.gain.setTargetAtTime(GAIN[n] * k, t / 1000, 0.05); }
        if (v.p && Math.abs(p - v.pri) > 0.04) { v.pri = p; v.p.pan.setTargetAtTime(p, t / 1000, 0.05); }   // (a loop's `pri` = the pan it was sent to: loops never fight for a voice)
        return true;
      }
      const buf = bufs[n];
      if (!buf || !(k > 0.01)) return false;
      wire(ctx);
      v = q.a.busy <= t ? q.a : q.b.busy <= t ? q.b : null;
      if (!v) return false;   // (both still fading: the next frame)
      const src = ctx.createBufferSource(), lead = leadIn(buf), g = v.g.gain;
      src.buffer = buf; src.loop = true; src.loopStart = s.loop[0] + lead; src.loopEnd = s.loop[1] + lead; src.connect(v.g);
      g.cancelScheduledValues(0); g.setValueAtTime(GAIN[n] * k, t / 1000);
      if (v.p) { v.p.pan.cancelScheduledValues(0); v.p.pan.setValueAtTime(p, t / 1000); }
      src.start(0, lead);
      v.on = true; v.src = src; v.n = n; v.k = k; v.pri = p; v.at = t; q.cur = v; played[n]++;
      let x = 0;
      for (let i = 0; i < plain.length; i++) if (plain[i].on && plain[i].until > t) x++;
      for (let i = 0; i < fronts.length; i++) if (fronts[i].on && fronts[i].until > t) x++;
      count(x);
      return true;
    } catch { return false; }
  }

  /** every voice of one sound, off (a brute killed mid-charge) */
  function stop(id) {
    const n = BY[id];
    if (n === undefined || !busCtx) return;
    const pool = SOUNDS[n].front ? fronts : plain;
    for (let i = 0; i < pool.length; i++) if (pool[i].on && pool[i].n === n) end(pool[i], STOP_S);
    for (let i = 0; i < seats.length; i++) { const v = seats[i].cur; if (v && v.n === n) { end(v, STOP_S); seats[i].cur = null; seats[i].off = -1; } }
    if (SOUNDS[n].duck) try { undip(); } catch { /* the context is gone */ }
  }
  /** EVERYTHING off at once: a jump, a pause, the end, a new run */
  function quiet() {
    for (let i = 0; i < plain.length; i++) end(plain[i], STOP_S);
    for (let i = 0; i < fronts.length; i++) end(fronts[i], STOP_S);
    for (let i = 0; i < seats.length; i++) { end(seats[i].cur, STOP_S); seats[i].cur = null; seats[i].off = -1; }
    if (busCtx) try { undip(); } catch { /* gone */ }
    last.fill(-1e9);
  }
  function close() {
    if (closed) return;
    quiet(); closed = true;
    for (const f of offs.splice(0)) { try { f(); } catch { /* gone */ } }
    if (bed) { try { bed(); } catch { /* gone */ } bed = null; }
    // (after the fades: the whole graph lets go of the console's bus)
    const c = busCtx, a = front, d = soft; bufs.fill(null); bytes.clear(); decoding.clear();
    if (c) setTimeout(() => { try { a.disconnect(); d.disconnect(); } catch { /* gone */ } }, 200);
  }
  const byId = a => Object.fromEntries(SOUNDS.map((s, i) => [s.id, a[i]]).filter(q => q[1]));
  return {
    load, play, loop, stop, quiet, close,
    get on() { return on; },
    set on(v) { v = !!v; if (v === on) return; if (!v) quiet(); on = v; if (on && wanted) load(); },
    /** every file is decoded for the live context */
    ready: () => bufCtx !== null && bufCtx === eng.getContext() && bufs.every(Boolean),
    /** (the checks — it makes objects: never in a frame) */
    stats() {
      let v = 0; const t = busCtx ? now(busCtx) : 0;
      for (const q of plain) if (q.on && q.until > t) v++; for (const q of fronts) if (q.on && q.until > t) v++; for (const s of seats) if (s.cur && s.cur.on) v++;
      return { voices: v, max: most, played: byId(played), refused: byId(refused), ducks, decoded: bufs.filter(Boolean).length, of: N, duck: soft ? soft.gain.value : 1, loops: seats.map(s => (s.cur && s.cur.on ? SOUNDS[s.cur.n].id : null)) };
    },
    /** (the checks) a decoded file */
    buffer: id => bufs[BY[id]] || null,
  };
}
