// FREEFALL — THE SOUNDS (F2 — docs/freefall.md "THE SOUNDS"; the files: audio/freefall/ + CREDITS.md, two of JAYWALK's). HIGH RISE's
// player (js/games/highrise/sfx.js — the site's sound-engine pattern, docs/audio.md): the bytes fetched early (no AudioContext — nothing
// sounds before a touch), decoded ONCE when the SHARED engine unlocks, each sound a buffer source → its gain → A SOFT LIMITER → the
// console's SFX bus (the Effects slider, the toggle, THE ONE MUTE and THE CUT apply there). 8 VOICES by PRIORITY (sounds.js#admitSlot).
// Audio is POLISH: locked, muted, a missing file — nothing plays, nothing throws; the game never asks the sounds anything.
// ZERO GARBAGE: a sound that starts makes ONE thing — its buffer source; its voice is one of a pool made once.
import { getContext, getSfxBus, isUnlocked, onUnlock, onRebuild, audioUnlocked, audioHushed } from '../../audio/engine.js';
import { leadIn, lateGate, decodeOnce } from '../../audio/sfx-kit.js';
import { SOUNDS, SOUND_FILES, VOICES, BOUNCE_VARY_DB, MAGMA_BED, admitSlot, cuesOf, magmaBedOn } from './sounds.js';
import { settings, pageQuiet } from '../../audio/settings.js';
import { soundRow } from '../../audio/sound-state.js';
export { SOUNDS, cuesOf };

const DIR = new URL('../../../audio/', import.meta.url);
export const FF_SFX_REV = 1;   // (bump when a sound file is replaced)
const BY = Object.fromEntries(SOUNDS.map(s => [s.id, s]));
const keyOf = s => `${s.dir}/${s.file}`;
export const LIMITER = Object.freeze({ threshold: -8, knee: 6, ratio: 8, attack: 0.002, release: 0.16 });
export const TRIM = 0.8;       // (takes the compressor's own make-up gain back out: a lone sound plays at its level)

const bytes = new Map();               // "dir/file" → Promise<ArrayBuffer | null>
const bufs = new Map();                // "dir/file" → AudioBuffer (for bufCtx)
let bufCtx = null, bus = null, busCtx = null, hooked = false;
const gate = lateGate(), decoding = new Map();
const POOL = VOICES + 3;               // (a voice that is being faded out — 50 ms — is not free yet: three to spare)
const slots = [];                      // { on, src, g, gctx, id, pri, at, busy (ms: its fade's end), ended }
for (let i = 0; i < POOL; i++) {
  const v = { on: false, src: null, g: null, gctx: null, id: '', pri: 0, at: 0, busy: 0, ended: null };
  v.ended = e => { if (e.target === v.src) { v.on = false; v.src = null; } };   // (an old source's late `ended` never frees the voice's next sound)
  slots.push(v);
}
/** a voice stops: never dead — a 30 ms ramp, then the source; its gain is free again once the ramp is through */
function endVoice(v) {
  if (!v.on) return;
  v.on = false;
  try { const c = v.gctx, t = c.currentTime; v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.g.gain.value, t); v.g.gain.linearRampToValueAtTime(0, t + 0.03); v.src.stop(t + 0.05); } catch { /* ended */ }
  v.src = null; v.busy = performance.now() + 60;
}
// the test hooks: what started · what was asked for (locked / headless included) — the last RING of each, records made once
const RING = 300, log = [], asked = [];
let logN = 0, askedN = 0;
for (let i = 0; i < RING; i++) { log.push({ id: '', rate: 0, gain: 0 }); asked.push({ id: '', rate: 0, delay: 0 }); }
const r4 = x => Math.round(x * 1e4) / 1e4, r3 = x => Math.round(x * 1e3) / 1e3;
const ringOut = (a, n, pick) => { const out = [], k = Math.min(n, RING); for (let i = n - k; i < n; i++) out.push(pick(a[i % RING])); return out; };
let workAt = 0;                        // the last time the sounds did one-off work (a decode landed, the limiter was built)
export const lastWork = () => workAt;

/** fetch the bytes now (no AudioContext needed) — every file of the table by default (nine small MP3s) */
const EARLY = SOUNDS.filter(s => !s.late), LATE = SOUNDS.filter(s => s.late);
/** MAGMA B: THE MAGMA CORE's two (`late` — sounds.js): fetched once a run is deep (the stage), decoded at once when the sound is unlocked */
export function fetchLate() { fetchSounds(LATE); try { if (isUnlocked()) decode().catch(() => {}); } catch { /* at the unlock, then */ } }
export function fetchSounds(list = EARLY) {
  for (const s of list) {
    const k = keyOf(s);
    if (bytes.has(k)) continue;
    const p = fetch(new URL(`${s.dir}/${s.file}.mp3?v=${FF_SFX_REV}`, DIR)).then(r => (r.ok ? r.arrayBuffer() : null)).catch(() => null)
      .then(a => { if (!a && bytes.get(k) === p) bytes.delete(k); return a; });
    bytes.set(k, p);
  }
  if (!hooked) { hooked = true; try { onUnlock(() => { decode(); }); } catch { /* no engine */ } }
}
/** decode what was fetched, once for the live context (the unlock, or a call after it) → a promise */
export function decode() {
  const ctx = getContext();
  if (!ctx) return Promise.resolve();
  if (bufCtx !== ctx) { bufs.clear(); decoding.clear(); bufCtx = ctx; }
  const jobs = [];
  // (a decode IN FLIGHT is shared; a FAILED one is forgotten with its bytes; the MP3's lead-in is measured HERE — never in a landing's frame)
  for (const [k, p] of bytes) if (!bufs.has(k)) jobs.push(decodeOnce(ctx, k, p, decoding, (b, had) => { if (b && bufCtx === ctx) { bufs.set(k, b); leadIn(b); workAt = performance.now(); } else if (!b && had && bytes.get(k) === p) bytes.delete(k); }));
  // (the limiter + its trim are built HERE, with the decode at the unlock — not inside the first bounce's frame)
  return Promise.all(jobs).then(r => { try { if (isUnlocked()) out(ctx); } catch { /* at the first play, then */ } return r; });
}
function out(ctx) {
  if (bus && busCtx === ctx) return bus;
  busCtx = ctx; workAt = performance.now();
  const comp = ctx.createDynamicsCompressor(), trim = ctx.createGain();
  for (const [k, v] of Object.entries(LIMITER)) { try { comp[k].value = v; } catch { /* an old Safari */ } }
  // (F3B — THE MUFFLE: a low-pass after the limiter, wide open — the splashdown closes it for a moment: the mix goes under water)
  lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = MUFFLE.open; lp.Q.value = 0.5;
  trim.gain.value = TRIM; comp.connect(trim); trim.connect(lp); lp.connect(getSfxBus() || ctx.destination);
  bus = comp;
  return bus;
}
// THE MUFFLE (F3B — THE SPLASHDOWN: "the mix goes muffled"): FREEFALL's own sounds through a low-pass that closes fast and opens again
// over `sec` seconds, starting `delay` s from now (the plunge's own splash is heard first). Locked / muted / no limiter yet = nothing.
export const MUFFLE = Object.freeze({ open: 20000, shut: 420, close: 0.07 });
let lp = null, muffled = 0;
export function muffle(sec = 1.5, delay = 0) {
  try {
    const ctx = getContext();
    if (!ctx || !isUnlocked()) return false;
    if (!lp || busCtx !== ctx) out(ctx);   // (the limiter + its low-pass are built at the unlock — or here, if a muffle is the first thing asked)
    if (!lp || busCtx !== ctx) return false;
    const t = ctx.currentTime + delay, f = lp.frequency;
    f.cancelScheduledValues(t); f.setValueAtTime(MUFFLE.open, t); f.exponentialRampToValueAtTime(MUFFLE.shut, t + MUFFLE.close);
    f.setValueAtTime(MUFFLE.shut, t + sec * 0.45); f.exponentialRampToValueAtTime(MUFFLE.open, t + sec);
    muffled++;
    return true;
  } catch { return false; }
}
/** how often the mix was muffled (the checks) */
export const muffles = () => muffled;
/** THE SOUND SYNC: is EVERY fetched sound decoded for the live context (nothing a landing would have to wait for)? */
export const ready = () => { const ctx = getContext(); return !!ctx && bufCtx === ctx && bytes.size > 0 && [...bytes.keys()].every(k => bufs.has(k)); };
/** → a promise: every sound decoded — or `ms` passed (no engine, no signal, a locked phone: the run never waits longer) */
export function whenReady(ms = 600) {
  return new Promise(res => {
    let off = null;
    const done = () => { clearTimeout(t); if (off) { try { off(); } catch { /* gone */ } off = null; } res(); };
    const t = setTimeout(done, ms);
    try { off = onUnlock(() => { off = null; decode().then(() => (ready() ? done() : null), () => {}); }) || null; } catch { done(); }
  });
}
let lateN = 0;
/** how often a sound was asked BEFORE it could play (locked / undecoded — the late path): 0 in a run (the pass's check) */
export const lates = () => lateN;
/** play one sound NOW: id, { rate, vol, delay (s) } → true = it started (false: locked, muted, undecoded, outranked) */
export function play(id, o) { return o ? start(id, o.rate || 1, o.vol == null ? 1 : o.vol, o.delay || 0, !!o.late) : start(id, 1, 1, 0, false); }
function start(id, rate, vol, delay, late) {
  const s = BY[id];
  if (!s) return false;
  const t0 = performance.now(), k = keyOf(s);
  if (!late) { const q = asked[askedN++ % RING]; q.id = id; q.rate = r4(rate * s.rate); q.delay = r3(delay); }
  try {
    if (!bytes.has(k)) fetchSounds([s]);
    const ctx = getContext(), buf = bufs.get(k);
    // (isUnlocked() — never the context's own state: AN EFFECT ASKS isUnlocked(), docs/audio.md)
    if (!isUnlocked() || !ctx || !buf || bufCtx !== ctx) { if (!late) lateStart(id, rate, vol, delay, t0); return false; }
    const a = admitSlot(slots, s.pri, VOICES);
    if (a === -2) return false;
    if (a >= 0) endVoice(slots[a]);
    let v = null;
    for (let i = 0; i < POOL; i++) { const q = slots[i]; if (!q.on && q.busy <= t0) { v = q; break; } }
    if (!v) return false;
    const dst = out(ctx);
    if (v.gctx !== ctx) { v.g = ctx.createGain(); v.g.connect(dst); v.gctx = ctx; }   // (a voice's gain: made + wired ONCE a context)
    const src = ctx.createBufferSource(), t = ctx.currentTime, gain = s.gain * vol;
    src.buffer = buf; src.playbackRate.value = rate * s.rate;
    v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(gain, t);
    src.connect(v.g);
    src.onended = v.ended;
    src.start(t + delay, leadIn(buf));
    v.on = true; v.src = src; v.id = id; v.pri = s.pri; v.at = t0;
    const l = log[logN++ % RING]; l.id = id; l.rate = r4(rate * s.rate); l.gain = r3(gain);
    return true;
  } catch { return false; }
}
// THE LATE PATH (never in a run — the start waits for every decode): MUTED = nothing waits, nothing is made; else ONE wait, the LATEST sound only
let lateId = '', lateRate = 1, lateVol = 1, lateDelay = 0, lateT0 = 0;
const lateGo = () => { const id = lateId, rate = lateRate, vol = lateVol, delay = lateDelay, t0 = lateT0; decode().then(() => { if (performance.now() - t0 < 220) start(id, rate, vol, delay, true); }); };
function lateStart(id, rate, vol, delay, t0) {
  lateN++;
  if (audioUnlocked() && audioHushed()) return;
  lateId = id; lateRate = rate; lateVol = vol; lateDelay = delay; lateT0 = t0;
  gate.when(lateGo);
}
/** a frame's CUES (sounds.js#cuesOf) → the sounds: a bounce never the same twice (gain ± 1.5 dB) */
export function playCues(cues, rnd = Math.random) {
  for (let i = 0; i < cues.length; i++) {
    const c = cues[i];
    start(c.id, c.rate || 1, (c.vol == null ? 1 : c.vol) * (c.vary ? Math.pow(10, (rnd() * 2 - 1) * BOUNCE_VARY_DB / 20) : 1), c.delay || 0, false);
  }
}
// THE RUMBLE (F3 — THE LIGHTS GO OUT = JAYWALK-STYLE PRESSURE): a low rumble swells under the mix as the darkness closes — the lights-out
// sound itself, an octave down through a low-pass, looped softly: ONE voice of its own (outside the pool: it never takes a landing's
// sound). `level` 0 … 1 = how near the darkness is (0 = off: it fades + stops). The full lights-out sound plays only when the darkness
// catches the ball (sounds.js#cuesOf). Muted / locked / not decoded yet = nothing, nothing thrown.
export const RUMBLE = Object.freeze({ id: 'lights-out', rate: 0.5, lowpass: 240, max: 0.36, ease: 0.3 });
let rum = null, rumBed = null;   // { src, g, ctx } · its place among the engine's beds
export function rumble(level) {
  try {
    const lv = level > 0 ? Math.min(1, level) : 0, ctx = getContext();
    if (rum && (!lv || rum.ctx !== ctx || !isUnlocked())) {
      const r = rum; rum = null;
      try { r.g.gain.setTargetAtTime(0, r.ctx.currentTime, 0.1); r.src.stop(r.ctx.currentTime + 0.6); } catch { /* it is gone already */ }
    }
    if (!lv || !ctx || !isUnlocked()) return false;
    if (!rum) {
      const buf = bufs.get(keyOf(BY[RUMBLE.id]));
      if (!buf || bufCtx !== ctx) return false;
      const src = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = buf; src.loop = true; src.loopStart = buf.duration * 0.18; src.loopEnd = buf.duration * 0.62; src.playbackRate.value = RUMBLE.rate;
      lp.type = 'lowpass'; lp.frequency.value = RUMBLE.lowpass;
      g.gain.value = 0; src.connect(lp); lp.connect(g); g.connect(out(ctx)); src.start(0, src.loopStart);
      rum = { src, g, ctx };
      // (EVERY LOOPING SOURCE IS A BED — engine.js#holdBed through its hub: leaving the page stops it AT ONCE; the stage starts it again from the gap)
      if (!rumBed && globalThis.__nsAudioBeds) rumBed = globalThis.__nsAudioBeds({ pause() { rumble(0); }, resume() {} });
    }
    rum.g.gain.setTargetAtTime(RUMBLE.max * lv * lv, ctx.currentTime, RUMBLE.ease);
    return true;
  } catch { return false; }
}
/** the rumble's level now (0 = silent) — the checks */
export const rumbling = () => { try { return rum ? rum.g.gain.value : 0; } catch { return 0; } };
// MAGMA B — THE MAGMA RUMBLE (sounds.js#MAGMA_BED · #magmaBedOn): a quiet volcanic bed from floor 250, ONLY in HEAR THE HARBOR (the music off,
// the beds on) — never MUSIC ON, never ALL OFF; ONE voice of its own (outside the pool), a BED of the engine's (leaving the page stops it at
// once; the stage asks again every frame). Its loop = the file's 12 s window from MAGMA_BED.at (the file carries 1 s of its own wrap a side).
let mg = null, mgBed = null;
export function magma(floor, live) {
  try {
    const ctx = getContext(), on = !!ctx && isUnlocked() && !pageQuiet() && magmaBedOn(soundRow(settings), floor, live === true);   // (a page that holds the music off itself hides the player's own choice: no rumble then)
    if (mg && (!on || mg.ctx !== ctx)) {
      const m = mg; mg = null;
      try { m.g.gain.setTargetAtTime(0, m.ctx.currentTime, 0.2); m.src.stop(m.ctx.currentTime + 1); } catch { /* it is gone already */ }
    }
    if (!on || mg) return !!mg;
    const buf = bufs.get(keyOf(BY[MAGMA_BED.id]));
    if (!buf || bufCtx !== ctx) return false;
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buf; src.loop = true; src.loopStart = MAGMA_BED.at; src.loopEnd = MAGMA_BED.at + MAGMA_BED.loop;
    g.gain.value = 0; src.connect(g); g.connect(out(ctx)); src.start(0, MAGMA_BED.at);
    g.gain.setTargetAtTime(MAGMA_BED.max, ctx.currentTime, MAGMA_BED.ease);
    mg = { src, g, ctx };
    if (!mgBed && globalThis.__nsAudioBeds) mgBed = globalThis.__nsAudioBeds({ pause() { magma(0, false); }, resume() {} });
    return true;
  } catch { return false; }
}
/** the magma rumble's level now (0 = silent) — the checks */
export const magmaLevel = () => { try { return mg ? mg.g.gain.value : 0; } catch { return 0; } };
/** silence everything still sounding (the sheet closing, the page leaving) */
export function stopAll() { for (let i = 0; i < POOL; i++) endVoice(slots[i]); rumble(0); magma(0, false); }
/** the test hooks: what started on the audio context · what was asked for · the voices sounding */
export const played = () => ringOut(log, logN, l => ({ id: l.id, rate: l.rate, gain: l.gain }));
export const wanted = () => ringOut(asked, askedN, q => ({ id: q.id, rate: q.rate, delay: q.delay }));
export const sounding = () => { let n = 0; for (let i = 0; i < POOL; i++) if (slots[i].on) n++; return n; };
/** each decoded file: its length + the lead-in skipped at its start (s) */
export const decoded = () => [...bufs.entries()].map(([file, b]) => ({ file, s: +b.duration.toFixed(3), lead: +leadIn(b).toFixed(4) }));
export const waiting = () => gate.waiting();
export const files = () => SOUND_FILES;

// iOS's CONTEXT REBUILD (engine.js#rebuild): the old context's sources never fire `ended` — every voice is free again, the limiter +
// the buffers are the new context's (decoded again now, not at the next landing)
try {
  onRebuild(() => {
    for (let i = 0; i < POOL; i++) { const v = slots[i]; if (v.src) v.src.onended = null; v.on = false; v.src = null; v.busy = 0; v.g = null; v.gctx = null; }
    bus = null; busCtx = null; lp = null; bufs.clear(); decoding.clear(); gate.reset(); bufCtx = null;
    if (bytes.size) decode().catch(() => {});
  });
} catch { /* no engine */ }
