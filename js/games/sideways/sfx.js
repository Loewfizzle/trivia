// SIDEWAYS — THE SOUND (docs/sideways.md "THE SOUND"; the table, the mix + every small rule: sounds.js; the files: assets/sideways/audio/ +
// CREDITS.md, JAYWALK's new-best, OVERCLOCK's bell). The site's sound-engine pattern (docs/audio.md — FREEFALL's player): every
// sound a buffer source → its voice's gain → A SOFT LIMITER → the console's SFX bus (the Effects slider, THE ONE MUTE and THE CUT
// apply there). Hung on THE EVENTS (fx.js's bus) + the drawn car's own frame (THE ENGINE by its speed + its revs, the crackle, the announcer).
//   DECODED BEFORE THE FIRST DRIVE   THE FIRST SET: the bytes are fetched as the page opens and decoded AT ONCE through an OfflineAudioContext (a
//                 decode needs no tap — only a sound does; a buffer belongs to no context): nothing of it is fetched or decoded in a run. THE
//                 SECOND SET follows behind the title. (A browser without one decodes at the first tap, the shared way.)
//   THE LOOPS     the engine's, the drift screech, the scrape: ONE source each for a whole run, their gain + pitch set from the frame
//                 (a change only — never a call a frame). A loop's file is PADDED (sound-data.js): the loop window is seamless
//                 whatever the browser's MP3 decoder does with the lead-in.
//   ZERO GARBAGE  a one-shot makes ONE thing — its buffer source (a source plays once: the platform's own rule); its voice is one of
//                 a pool made once; the frame's numbers live in typed arrays; a handler makes nothing.
// AUDIO IS POLISH: locked, muted, no audio at all, a missing file — nothing plays, nothing throws; the game never asks it anything.
import { getContext, getSfxBus, isUnlocked, onUnlock, onRebuild, audioUnlocked, audioHushed } from '../../audio/engine.js';
import { leadIn, lateGate, decodeOnce } from '../../audio/sfx-kit.js';
import { SOUNDS, LOOPS, VOICES, LEVEL, MIX, DUCK, LIMITER, TRIM, ENGINE, ENGINE_NOW, engNew, engReset, engStep, engOld, SLIDE_OUT, slideNew, slideStep, DIP, gearDip, SCREECH, slideOf, CHIRP, chirps, POP_OF, CRACKLE, crackles, BLASTS,
  CRASH_SND, SHIMMER, HEARD, cornerRate, admit, NEAR_HORN, nearHorn, STREAK_SND, streakMusic, sirenDb, SAY, NUKES, sayNew, sayReset, sayAsk, sayStreak, sayDrop, sayNext, SAY_END, gainOf, LATE, STORM_SND, lateGain, ECHO } from './sounds.js';
import { DST } from './districts.js';
import { SOUND_REV } from './sound-data.js';
export { SOUNDS, MIX };

const SW_DIR = new URL('../../../assets/sideways/audio/', import.meta.url), AUDIO_DIR = new URL('../../../audio/', import.meta.url);
const BY = Object.fromEntries([...SOUNDS, ...LATE].map(s => [s.id, s]));
const urlOf = s => (s.dir === 'sw' ? new URL(`${s.file}.mp3?v=${SOUND_REV}`, SW_DIR) : new URL(`${s.dir}/${s.file}.mp3`, AUDIO_DIR));

const bytes = new Map();               // id → Promise<ArrayBuffer | null>
const bufs = new Map();                // id → AudioBuffer (a buffer belongs to no context: it survives iOS's rebuild)
const decoding = new Map(), gate = lateGate();
let fetched = false, hooked = false, offline = null, useOffline = true, decodes = 0, decodedAt = 0, workAt = 0;
let bus = null, busCtx = null;
/** NUCLEAR's two takes: which one is next — on this page, not in a run: a run's first turns from run to run (−1: the first of all, by lot) */
let nukeNext = -1;
/** each sound's gain at its level (sounds.js#LEVEL), once */
const LV = Object.fromEntries(Object.keys(LEVEL).map(id => [id, gainOf(id)])), db = x => Math.pow(10, x / 20);

const ask = s => { const p = fetch(urlOf(s)).then(r => (r.ok ? r.arrayBuffer() : null)).catch(() => null); bytes.set(s.id, p); return p; };
/** the bytes, now (no AudioContext: nothing sounds before a touch): THE FIRST SET (what the first drive waits for), then — once its bytes are
 *  here — THE SECOND, fetched + decoded behind the title (or behind the drive): never waited for, a sound that is not there yet is silent */
export function fetchSounds() {
  if (fetched) return;
  fetched = true;
  Promise.all(SOUNDS.filter(s => s.set === 1).map(ask)).then(() => decode()).then(() => Promise.all(SOUNDS.filter(s => s.set === 2).map(ask))).then(() => decode()).catch(() => {});
  if (!hooked) { hooked = true; try { onUnlock(() => { decode(); }); } catch { /* no engine: silent */ } }
}
/** decode what was fetched and is not decoded yet (both sets, the late ones) — through an OfflineAudioContext when the browser has one (no tap
 *  needed: behind the opening), else through the live context (after the first tap). → a promise: every decode that could run has landed */
export function decode() {
  const ctx = decoder();
  if (!ctx) return Promise.resolve();
  const jobs = [];
  // (a decode that FAILED through the offline context is asked again through the live one, at the first tap — the bytes are kept)
  for (const [id, p] of bytes) if (!bufs.has(id)) jobs.push(decodeOnce(ctx, id, p, decoding, (b, had) => { decodes++; if (b) { bufs.set(id, b); leadIn(b); decodedAt = workAt = performance.now(); } else if (had && ctx === offline) useOffline = false; }));
  return Promise.all(jobs);
}
function decoder() {
  try { if (useOffline && !offline && typeof OfflineAudioContext === 'function') offline = new OfflineAudioContext(1, 1, 44100); } catch { offline = null; useOffline = false; }
  return (useOffline && offline) || getContext();
}
/** is the first set decoded (a run waits for no more) · the second */
const has = set => { for (let i = 0; i < SOUNDS.length; i++) if (SOUNDS[i].set === set && !bufs.has(SOUNDS[i].id)) return false; return true; };
export const ready = () => has(1), ready2 = () => has(2);
/** THE DISTRICTS' LATE SOUNDS (the storm's rain + thunder — sounds.js#LATE): asked ONCE, behind the run, from THE FOG on — fetched, then
 *  decoded the table's own way (off the main thread; nothing waits for them — a storm that comes before they do is silent) */
let lateAsked = false;
export function fetchLate() {
  if (lateAsked) return;
  lateAsked = true;
  Promise.all(LATE.map(ask)).then(() => decode()).catch(() => {});
}
/** → a promise: the first set decoded — or `ms` passed (a missing file, no audio at all: the page never waits longer) */
export function whenReady(ms = 1500) {
  if (!decoder()) return Promise.resolve();       // (nothing can decode before a tap here: the page does not wait for one)
  return new Promise(res => {
    const t = setTimeout(res, ms);
    Promise.resolve(decode()).then(() => { if (ready()) { clearTimeout(t); res(); } }, () => {});
  });
}

function out(ctx) {
  if (bus && busCtx === ctx) return bus;
  busCtx = ctx; workAt = performance.now();
  const comp = ctx.createDynamicsCompressor(), trim = ctx.createGain();
  for (const k of Object.keys(LIMITER)) { try { comp[k].value = LIMITER[k]; } catch { /* an old Safari */ } }
  trim.gain.value = TRIM; comp.connect(trim); trim.connect(getSfxBus() || ctx.destination);
  bus = comp;
  return bus;
}

// ---- the voices (a pool made once: a voice that is being faded out is not free for 60 ms — three to spare)
const POOL = VOICES + 3, slots = [];
for (let i = 0; i < POOL; i++) {
  const v = { on: false, src: null, g: null, gctx: null, id: '', pri: 0, at: 0, busy: 0, ended: null };
  v.ended = e => { if (e.target === v.src) { v.on = false; v.src = null; } };     // (an old source's late `ended` never frees the voice's next sound)
  slots.push(v);
}
function endVoice(v) {
  if (!v.on) return;
  v.on = false;
  try { const c = v.gctx, t = c.currentTime; v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.g.gain.value, t); v.g.gain.linearRampToValueAtTime(0, t + 0.03); v.src.stop(t + 0.05); } catch { /* ended */ }
  v.src = null; v.busy = performance.now() + 60;
}
/** a sound that is sounding is cut short */
function cut(id) { for (let i = 0; i < POOL; i++) if (slots[i].on && slots[i].id === id) endVoice(slots[i]); }
// what started (the tests' + the panel's eyes): the last RING plays, records made once
const RING = 256, log = [];
let logN = 0, lateN = 0;
for (let i = 0; i < RING; i++) log.push({ id: '', rate: 0, gain: 0, when: 0, at: 0 });

function noted(id, rate, vol, when, t0) { const l = log[logN++ % RING]; l.id = id; l.rate = rate; l.gain = vol; l.when = when; l.at = t0; }
/** ONE sound, now (or `delay` s on): → true = it started. `late` = it never waits for a context that cannot sound yet */
function start(id, rate, vol, delay, late) {
  const s = BY[id];
  if (!s) return false;
  const t0 = performance.now();
  try {
    const ctx = getContext(), buf = bufs.get(id);
    // (isUnlocked() — never the context's own state: AN EFFECT ASKS isUnlocked(), docs/audio.md)
    if (!isUnlocked() || !ctx || !buf) { if (!late) lateStart(id, rate, vol, delay, t0); return false; }
    const a = admit(slots, s.pri, VOICES);
    if (a === -2) return false;
    if (a >= 0) endVoice(slots[a]);
    let v = null;
    for (let i = 0; i < POOL; i++) { const q = slots[i]; if (!q.on && q.busy <= t0) { v = q; break; } }
    if (!v) return false;
    const dst = out(ctx);
    if (v.gctx !== ctx) { v.g = ctx.createGain(); v.g.connect(dst); v.gctx = ctx; }   // (a voice's gain: made + wired ONCE a context)
    const src = ctx.createBufferSource(), t = ctx.currentTime;
    src.buffer = buf; src.playbackRate.value = rate;
    v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(vol, t);
    src.connect(v.g);
    src.onended = v.ended;
    src.start(t + delay, leadIn(buf));
    v.on = true; v.src = src; v.id = id; v.pri = s.pri; v.at = t0;
    noted(id, rate, vol, t + delay, t0);
    return true;
  } catch { return false; }
}
// THE LATE PATH (the run's very first sounds — the pop-ups — are asked in the tap's own frame, a moment before iOS lets the context
// run): MUTED = nothing waits; else ONE wait, the LATEST sound only, played if the context came within LATE_MS (P4B: 220 → 400 ms — the pods
// take that long to rise; at 220 the lab E2E's night run missed the pop-ups 2 runs in 2 on this machine — P4A named it once in three)
export const LATE_MS = 400;
let lateId = '', lateRate = 1, lateVol = 1, lateDelay = 0, lateT0 = 0;
const lateGo = () => { if (performance.now() - lateT0 < LATE_MS) start(lateId, lateRate, lateVol, lateDelay, true); };
function lateStart(id, rate, vol, delay, t0) {
  lateN++;
  try { if (audioUnlocked() && audioHushed()) return; } catch { return; }
  lateId = id; lateRate = rate; lateVol = vol; lateDelay = delay; lateT0 = t0;
  try { gate.when(lateGo); } catch { /* no engine */ }
}
/** play one sound: id, rate, level, delay (s) */
export const play = (id, rate = 1, vol = 1, delay = 0) => start(id, rate, vol, delay, false);

// ---- THE LOOPS: ONE source each for a whole run (made at its start, let go at the crash); gains + pitches set from the frame. THE ENGINE's
// stands behind a gain of its own (made once a context): it carries the dips, `?enginevol=` and THE TUNNEL ECHO's send
const loops = { on: false, ctx: null, src: LOOPS.map(() => null), g: LOOPS.map(() => null), bed: null, stopAt: 0 };
const eng = { ctx: null, bus: null };
const L_ENG = 0, L_SCR = 1, L_RAIL = 2;
function engBus(ctx) {
  if (eng.ctx === ctx) return eng.bus;
  const g = ctx.createGain(), es = echoOf(ctx);
  g.connect(out(ctx)); if (es) g.connect(es);
  eng.ctx = ctx; eng.bus = g;
  return g;
}
function startLoops() {
  const ctx = getContext();
  if (loops.on || !ctx || !isUnlocked()) return false;
  for (let i = 0; i < LOOPS.length; i++) if (!bufs.has(LOOPS[i])) return false;
  if (performance.now() < loops.stopAt) return false;
  try {
    const dst = out(ctx), eb = engBus(ctx);
    for (let i = 0; i < LOOPS.length; i++) {
      const src = ctx.createBufferSource(), g = ctx.createGain(), d = BY[LOOPS[i]].data;
      src.buffer = bufs.get(LOOPS[i]); src.loop = true; src.loopStart = d.at; src.loopEnd = d.at + d.loop;
      g.gain.value = 0; src.connect(g); g.connect(i === L_ENG ? eb : dst); src.start(0, d.at);
      loops.src[i] = src; loops.g[i] = g;
    }
    loops.ctx = ctx; loops.on = true;
    // (EVERY LOOPING SOURCE IS A BED — engine.js#holdBed through its hub: leaving the page stops it AT ONCE; the frame starts it again)
    if (!loops.bed && globalThis.__nsAudioBeds) loops.bed = globalThis.__nsAudioBeds({ pause() { stopLoops(0.02); }, resume() {} });
    return true;
  } catch { loops.on = false; return false; }
}
/** the loops stop: a short ramp (never a click), then the sources */
function stopLoops(fade = ENGINE.cut) {
  if (!loops.on) return;
  loops.on = false; loops.stopAt = performance.now() + 120;
  try {
    const t = loops.ctx.currentTime;
    for (let i = 0; i < LOOPS.length; i++) { const f = i === L_RAIL ? CRASH_SND.scrapeOut : fade, g = loops.g[i].gain; g.cancelScheduledValues(t); g.setTargetAtTime(0, t, f / 3); loops.src[i].stop(t + f + 0.06); }
  } catch { /* gone already */ }
  loops.src.fill(null); loops.g.fill(null);
}

// ---- 7B — THE SIREN: a loop of its own while a cop chases (made at the whoop, let go at the bridge / the crash / the run's end) — the
// game's padded-loop way (sound-data.js: the window [at, at + loop] of the padded file) — never the MP3's lead-in at the seam
const siren = { on: false, owed: false, ctx: null, src: null, g: null, bed: null, lvl: 0, starts: 0 };
const sirenGain = close => db(sirenDb(close) - BY.siren.data.phone);
function sirenOn(delay) {
  const ctx = getContext(), buf = bufs.get('siren'), d = BY.siren && BY.siren.data;
  if (siren.on) return true;
  if (!ctx || !buf || !d) return false;
  try { if (!isUnlocked()) return false; } catch { return false; }
  try {
    const src = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime;
    src.buffer = buf; src.loop = true; src.loopStart = d.at; src.loopEnd = d.at + d.loop;
    g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(sirenGain(0), t + delay, MIX.sirenIn / 3);
    src.connect(g); g.connect(out(ctx)); src.start(t + delay, d.at);
    { const es = echoOf(ctx); if (es) g.connect(es); }
    siren.on = true; siren.ctx = ctx; siren.src = src; siren.g = g; siren.lvl = sirenGain(0); siren.starts++;
    if (!siren.bed && globalThis.__nsAudioBeds) siren.bed = globalThis.__nsAudioBeds({ pause() { siren.owed ||= siren.on; sirenOff(0.02); }, resume() {} });
    return true;
  } catch { siren.on = false; return false; }
}
/** the siren goes: a ramp over `fade` s (never a click), then its source — `hold` s first at its level (BUSTED: it wails over the crash) */
function sirenOff(fade, hold = 0) {
  if (!siren.on) return;
  siren.on = false;
  try {
    const t = siren.ctx.currentTime, g = siren.g.gain;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.setTargetAtTime(0, t + hold, fade / 3); siren.src.stop(t + hold + fade + 0.1);
  } catch { /* gone already */ }
  siren.src = null; siren.g = null;
}

// ---- THE DISTRICTS — THE RAIN: a loop of its own while it rains (the siren's way: the padded file's own window) · THE TUNNEL ECHO: ONE
// feedback delay behind a send the engine's + the siren's gains feed (made once a context; the send is at 0 outside the tunnel)
const rain = { on: false, ctx: null, src: null, g: null, bed: null, lvl: 0, starts: 0 };
const RAIN = lateGain('rain', STORM_SND.rain), THUNDER = lateGain('thunder', STORM_SND.thunder);
function rainOn() {
  const ctx = getContext(), buf = bufs.get('rain'), d = BY.rain.data;
  if (rain.on || !ctx || !buf || !d) return false;
  try { if (!isUnlocked()) return false; } catch { return false; }
  try {
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buf; src.loop = true; src.loopStart = d.at; src.loopEnd = d.at + d.loop;
    g.gain.value = 0; src.connect(g); g.connect(out(ctx)); src.start(0, d.at);
    rain.on = true; rain.ctx = ctx; rain.src = src; rain.g = g; rain.lvl = 0; rain.starts++;
    if (!rain.bed && globalThis.__nsAudioBeds) rain.bed = globalThis.__nsAudioBeds({ pause() { rainOff(0.02); }, resume() {} });
    return true;
  } catch { rain.on = false; return false; }
}
function rainOff(fade) {
  if (!rain.on) return;
  rain.on = false;
  try { const t = rain.ctx.currentTime, g = rain.g.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.setTargetAtTime(0, t, fade / 3); rain.src.stop(t + fade + 0.1); } catch { /* gone already */ }
  rain.src = null; rain.g = null; rain.lvl = 0;
}
const echo = { ctx: null, send: null, lvl: 0 };
function echoOf(ctx) {
  if (echo.ctx === ctx) return echo.send;
  try {
    const send = ctx.createGain(), dl = ctx.createDelay(0.5), fb = ctx.createGain(), lp = ctx.createBiquadFilter();
    send.gain.value = 0; dl.delayTime.value = ECHO.delay; fb.gain.value = ECHO.feedback; lp.type = 'lowpass'; lp.frequency.value = ECHO.tone;
    send.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(out(ctx));
    echo.ctx = ctx; echo.send = send; echo.lvl = 0;
  } catch { echo.ctx = ctx; echo.send = null; }
  return echo.send;
}

// (typed records: a frame + a handler make nothing) S — the numbers · I — the counts · M — the music's ducks: [level, until (ms)] each
const T = 0, G_ENG = 1, R_ENG = 2, G_BUS = 3, G_SCR = 4, R_SCR = 5, G_RAIL = 6, LIFT = 7, SLID = 8, PEAK = 9, CHIRPED = 10, HORNED = 11, HIT = 12, LEASE = 13, SWEEP = 14, GEARED = 15, SHOT = 16, SAID = 17, BLASTED = 18, CRACKED = 19, OUT = 20, JUDGED = 21, MUSIC = 22, EASED = 23, BEGAN = 24, NS = 25;
const CORNERS = 0, STEP = 1, RUN = 2, SLIDING = 3, RAILING = 4, SKL = 5, SK = 6, PF = 7, PJ = 8, PFQ = 9, NUKE = 10, BLAST = 11, HISS = 12, CLEAN = 13, THUNDERS = 14, STRUCK = 15, CHQ = 16, TAKE = 17, MOUTH = 18, NI = 19;
const M_GEAR = 0, M_CRASH = 1, M_STORM = 2, M_SAY = 3;

/**
 * THE SOUND of one page: createSound({ fx, D, gearGain, engineVol, engine, bestNow, music }) → { frame, bell, end, state }.
 *   fx      the view's EVENT BUS (fx.on)          D          the drawn car's record (the view's DRAWN: where each number sits)
 *   gearGain  `?gearvol=` · engineVol  `?enginevol=` (gains) · engine  `?engine=` ('new' | 'old': sounds.js#ENGINE_NOW)   bestNow  → the best BEFORE this run, corners
 *   music   { duck(level, seconds), level(), tone?(hz, seconds), most? } — the music's hands (+ its low-pass: HOT STREAK's sweep; `most` = the highest
 *           level they can hold: asked for more they would be asked again every frame); or null
 */
export function createSound({ fx, D: DRAWN, music = null, gearGain = 1, engineVol = 1, engine = ENGINE_NOW, bestNow = null, rnd = Math.random } = {}) {
  const OLD = engine === 'old', MOST = music && music.most > 0 ? music.most : 1.5;
  const S = new Float64Array(NS), I = new Int32Array(NI), M = new Float64Array(8), E = engNew(), L = slideNew(), Q = sayNew();
  const last = new Float64Array(HEARD.length).fill(-1), heard = new Uint32Array(HEARD.length), H = Object.fromEntries(HEARD.map((n, i) => [n, i]));
  const NEVER = -1e9;
  function fresh() {
    S.fill(0); S[CHIRPED] = S[BLASTED] = S[CRACKED] = S[HORNED] = S[HIT] = S[OUT] = S[JUDGED] = S[GEARED] = S[SHOT] = NEVER; S[MUSIC] = 1;
    I[STEP] = I[SLIDING] = I[RAILING] = I[SKL] = I[SK] = I[PFQ] = I[NUKE] = I[HISS] = I[CHQ] = 0; I[TAKE] = -1; L.fill(0); siren.owed = false;
  }
  fresh();
  const note = i => { last[i] = S[T]; heard[i]++; };
  const awake = on => { const f = globalThis.__nsHoldAwake; if (f) { try { f(on, 'sideways'); } catch { /* audio is polish */ } } };
  const duck = (k, d) => { M[k * 2] = d[0]; M[k * 2 + 1] = performance.now() + d[1] * 1000; };
  /** a sound at its level (sounds.js#LEVEL) × `k`, its pitch ± half of `vary` */
  const at = (id, k = 1, vary = 0, delay = 0) => start(id, vary ? 1 - vary / 2 + vary * rnd() : 1, LV[id] * k, delay, false);
  /** … one of the order's 4 and 5: the engine dips a moment under it */
  const over = (id, k, vary, delay) => { S[SHOT] = S[T]; return at(id, k, vary, delay); };
  /** a blast sounds (PERFECT's, NUCLEAR's, GEAR UP's): a chirp still ringing goes, and none for a moment */
  const blast = t => { S[BLASTED] = t; I[CHQ] = 0; cut('chirp'); };
  /** NUCLEAR's jets shoot out (a near miss, a clean landing): the big pop with them */
  const jets = () => { if (I[SKL] >= 3) at('pop-big', 1, MIX.popRate); };
  const hush = () => { for (let i = 0; i < SAY.ids.length; i++) cut(SAY.ids[i]); cut(NUKES[1]); S[SAID] = 0; M[M_SAY * 2 + 1] = 0; };
  const sweep = (hz, s) => { if (music && music.tone) { try { music.tone(hz, s); } catch { /* polish */ } } };
  const offs = [];
  const on = (name, fn) => offs.push(fx.on(name, p => { if (H[name] >= 0) note(H[name]); fn(p); }));
  if (fx && fx.on) {
    on('popups', () => at('pop-ups'));
    on('slide', p => {
      if (p.on) { I[SLIDING] = 1; I[CHQ] = 0; S[SLID] = S[T]; S[PEAK] = 0; }
      else { I[SLIDING] = 0; if (chirps(S[T] - S[SLID], S[PEAK], S[T] - S[CHIRPED], S[T] - S[BLASTED])) { I[CHQ] = 1; S[EASED] = S[T]; } }   // (it waits: sounds.js#CHIRP)
    });
    // ONE SOUND A BURST: a release's first flame (its later flames: look only), and THE FIRE says which (`snd`: 0 none — then no flame
    // either). PERFECT's + GEAR UP's bursts have their own
    on('pop', p => { if (p.snd > 0 && p.i === 0 && p.cls < 3) at(POP_OF[p.snd], 1, MIX.popRate); });
    on('scrape', p => { I[RAILING] = p.on ? 1 : 0; });
    on('perfect', () => { I[PFQ] = 1; });           // (the frame plays it: NUCLEAR reached by it has its own bang)
    on('gear', p => {
      I[STEP] = 0; S[LIFT] = 1; S[GEARED] = S[T]; blast(S[T]);
      at('gear-up', gearGain); if (p.big) at('double-bang', gearGain); else at('pop-big', gearGain * db(MIX.gearPop));
      duck(M_GEAR, DUCK.gear);
    });
    on('best', () => {
      start('best', 1, MIX.best, 0, false);
      if (bestNow && bestNow() >= SAY.best) { const b = bufs.get('best'); sayAsk(Q, SAY.record, S[T] + (b ? b.duration : 0)); }
    });
    // THE NEAR MISS: the whoosh at once; the passed car's horn a beat later, not within NEAR_HORN.gap of the last
    on('near', p => {
      over('near-miss', 1, 0.06);
      const horn = nearHorn(p.kind, S[T] - S[HORNED]);
      if (horn) { S[HORNED] = S[T]; at(horn, 1, NEAR_HORN.rateVar, NEAR_HORN.delay); }
      jets();
    });
    // HIT A CAR: the crunch (THE crash's own event follows in the same frame — its clang + glass go softer under it)
    on('hit', () => { S[HIT] = S[T]; at('car-crash'); });
    on('crash', p => {
      stopLoops(ENGINE.cut); I[RAILING] = 0; awake(false); cut('crackle'); hush(); sayDrop(Q);
      sirenOff(MIX.sirenOut, p && p.cop ? MIX.sirenBust : 0);   // (BUSTED: he wails a moment over the crash)
      duck(M_CRASH, DUCK.crash);
      if (p && p.cop) sayAsk(Q, SAY.busted, S[T] + SAY.bust);
      if (p && p.gap) { start('barrier-hit', MIX.clunkRate, LV['barrier-hit'] * db(MIX.gapClunk), 0, false); return; }   // (MISSED THE JUMP: no barrier, no glass; THE FALL follows)
      const hit = S[T] - S[HIT] < 0.2, k = hit ? db(MIX.after) : 1;
      at('barrier-hit', k, 0, hit ? CRASH_SND.after : 0); at('glass', k, 0, CRASH_SND.glassDelay);
    });
    on('fall', () => at('fall'));
    on('splash', () => at('splash'));
    // HOT STREAK: a level REACHED = streak-up; NUCLEAR = its own bang in place of that PERFECT's (the frame) + the
    // announcer, every time · LOST = flame-out · SNUFFED = the same, softer
    on('streak', p => {
      I[SKL] = p.level;
      if (p.mark >= SAY.marks[0]) return;           // (U9 — one jump over NUCLEAR and a mark: the mark's moment alone)
      if (p.how === 1) {
        if (p.level >= 3) I[NUKE] = 1; else at('streak-up');
        if (p.level >= 2) { sweep(STREAK_SND.hz, STREAK_SND.in); S[SWEEP] = S[T] > 0 ? S[T] : 1e-6; }
      } else if (p.how === 2) at('flame-out'); else if (p.was > 0) at('flame-out', db(MIX.snuff));
    });
    // U9 — A MARK CROSSED (15, 20, 30, 40 …: fx.js' one event): the explosion, a hair after a PERFECT's own blast; at 20 and 30 the announcer
    on('mark', p => { at('explosion', 1, 0.04, 0.12); sayStreak(Q, 0, p.n, S[T]); });
    on('jump', () => at('jump', 1, 0.04));
    on('land', () => { at('landing'); jets(); });
    // THE COP CHASE: the whoop, THE SIREN under its tail · ESCAPED = it fades behind you, by THE WRECK = it CUTS at his hit
    on('chase', () => { over('whoop'); siren.owed = !sirenOn(MIX.sirenDelay); });   // (OWED: the second set is still on its way · a locked phone, a rebuilt context cut it mid-chase: the frame starts it)
    on('escape', p => { if (p && p.wreck) sirenOff(0.05, MIX.wreckCut); else sirenOff(MIX.sirenOut); });
    on('wreck', () => { sirenOff(0.05); at('cop-wreck'); });
    on('gem', () => over('gem', 1, MIX.gemRate));
    on('brake', () => over('air-brake'));
  }
  /** a param moves only when its target has: `k` = the slot of S that remembers what was last asked */
  function ease(param, k, v, min, tau, ctx) { const d = v - S[k]; if (d > min || d < -min) { S[k] = v; param.setTargetAtTime(v, ctx.currentTime, tau); } }
  /** THE DISTRICTS (X = the view's record — districts.js#DST): the late sounds asked for from THE FOG on · THE RAIN · THUNDER · THE TUNNEL ECHO · TUNNEL CITY is said on THE MOUTH's own frame (U10: DST.mouth went up — a run that began inside: never) */
  function weather(X, run) {
    if (run === 1 && X[DST.d] >= 1) fetchLate();
    const rl = run === 1 ? X[DST.rain] : 0, inside = X[DST.inside];
    if (rl > 0.05 && !rain.on) rainOn();
    if (rain.on) {
      if (rl <= 0.01) rainOff(inside > 0 ? STORM_SND.rainDead : STORM_SND.rainOut);   // (THE WEATHER STOPS DEAD AT THE PORTAL: under it the rain is gone in a quarter second)
      else { const g = RAIN * rl; if (g - rain.lvl > 0.004 || rain.lvl - g > 0.004) { rain.lvl = g; try { rain.g.gain.setTargetAtTime(g, rain.ctx.currentTime, STORM_SND.rainIn / 3); } catch { /* gone */ } } }
    }
    if (X[DST.thunders] !== I[THUNDERS]) {
      if (X[DST.thunders] > I[THUNDERS] && run === 1 && start('thunder', 1 + (rnd() * 2 - 1) * STORM_SND.thunderVar, THUNDER * X[DST.thK], 0, false)) { I[STRUCK]++; duck(M_STORM, DUCK.storm); }
      I[THUNDERS] = X[DST.thunders];
    }
    const wet = run === 1 ? ECHO.wet * inside : 0;
    if (echo.send && (wet - echo.lvl > 0.01 || echo.lvl - wet > 0.01)) { echo.lvl = wet; try { echo.send.gain.setTargetAtTime(wet, echo.ctx.currentTime, ECHO.fade / 3); } catch { /* gone */ } }
    if (X[DST.mouth] !== I[MOUTH]) { if (X[DST.mouth] > I[MOUTH] && run === 1) sayAsk(Q, SAY.tunnel, S[T]); I[MOUTH] = X[DST.mouth]; }
  }
  /** PERFECT (or NUCLEAR's bang in its place) · THE CRACKLE, once its corner is judged without one */
  function bangs(K, t) {
    if (K.pj !== I[PJ]) { S[JUDGED] = t; I[CLEAN] = K.pf === I[PF] ? 1 : 0; I[PJ] = K.pj; I[PF] = K.pf; }
    if (I[PFQ] || I[NUKE]) {
      // (a release's pop still ringing goes with the crackle — never GEAR UP's own, which sounds beside it)
      cut('crackle'); I[HISS] = 0; blast(t); cut('pop-small'); if (t - S[GEARED] > 0.5) cut('pop-big');
      if (I[NUKE]) { at('nuke-ignite'); sayAsk(Q, SAY.nuclear, t + SAY.nuke); } else { at(BLASTS[I[BLAST] % BLASTS.length], 1, MIX.blastRate); I[BLAST]++; }
      if (I[PFQ]) for (let i = 0; i < SHIMMER.length; i++) start('blip', SHIMMER[i][0], LV.blip * db(MIX.shimmer) * SHIMMER[i][1], SHIMMER[i][2], false);
      I[PFQ] = I[NUKE] = 0;
    }
    if (I[CHQ] && t - S[EASED] >= CHIRP.wait) { I[CHQ] = 0; S[CHIRPED] = t; at('chirp', 0.7 + 0.3 * S[PEAK], 0.12); }
    if (I[HISS]) {
      if (t - S[OUT] > CRACKLE.late) I[HISS] = 0;
      else if (S[JUDGED] >= S[OUT] - CRACKLE.late) { I[HISS] = 0; if (I[CLEAN] && crackles(L[3], S[JUDGED] - S[OUT], t - S[CRACKED])) { S[CRACKED] = t; note(H.crackle); at('crackle', 1, 0.06); } }
    }
  }
  return {
    /**
     * ONE FRAME (after the picture): d = the drawn car (the view's DRAWN record), K = the engine's car, C = the course, X = the view's weather.
     * THE ENGINE by its revs, the loops' pitch + level, a corner cleared, the bangs, the announcer, the music's level.
     */
    frame(d, K, C, X = null) {
      const run = d[DRAWN.run], now = performance.now(), t = d[DRAWN.t];
      if (run === 1 && I[RUN] !== 1) {
        fresh(); hush(); sayReset(Q, t); engReset(E, t); I[CORNERS] = K.corners; I[PF] = K.pf; I[PJ] = K.pj; I[SK] = d[DRAWN.sk] | 0;   // (a run picked up again: its streak is not reached anew)
      }
      S[T] = t;
      if (X) weather(X, run);
      if (run === 1) {
        // (a live run keeps the audio context awake — a LEASE, renewed once a second: engine.js#holdAwake through its hub)
        if (now - S[LEASE] > 1000) { S[LEASE] = now; awake(true); }
        const slip = d[DRAWN.h] - d[DRAWN.v], spd = d[DRAWN.spd], k = slideOf(slip);
        if (I[SLIDING] === 1 && k > S[PEAK]) S[PEAK] = k;
        if (S[LIFT] > 0) { S[LIFT] -= d[DRAWN.dt] / ENGINE.liftS; if (S[LIFT] < 0) S[LIFT] = 0; }
        I[SKL] = d[DRAWN.skl];
        const ev = slideStep(L, d[DRAWN.held] > 0.5 ? 1 : 0, slip, d[DRAWN.tick]);
        if (ev === SLIDE_OUT) { S[OUT] = t; I[HISS] = 1; }
        if (OLD) engOld(E, spd, k, S[LIFT]); else engStep(E, d[DRAWN.rev], spd, S[LIFT], t, rnd);
        if (!loops.on && startLoops()) { S[BEGAN] = t; S[G_ENG] = S[G_SCR] = S[G_RAIL] = S[R_ENG] = S[R_SCR] = S[G_BUS] = 0; }
        if (loops.on) {
          const ctx = loops.ctx, g = loops.g, fading = t - S[BEGAN] < ENGINE.fadeIn, dip = Math.min(gearDip(t - S[GEARED]), !OLD && (t - S[SHOT] < DIP.shotS || t < S[SAID]) ? DIP.shot : 1);
          ease(g[L_ENG].gain, G_ENG, E[1], 0.003, fading ? ENGINE.fadeIn / 3 : OLD ? 0.08 : 0.015, ctx);
          ease(loops.src[L_ENG].playbackRate, R_ENG, E[0], 0.0015, OLD ? 0.06 : 0.015, ctx);
          ease(eng.bus.gain, G_BUS, engineVol * dip, 0.004, dip * engineVol < S[G_BUS] ? 0.02 : 0.08, ctx);
          const sg = LV.screech * k * k, cg = I[RAILING] === 1 ? LV.scrape : 0;
          ease(g[L_SCR].gain, G_SCR, sg, 0.004, sg > S[G_SCR] ? SCREECH.up : SCREECH.down, ctx);
          ease(loops.src[L_SCR].playbackRate, R_SCR, SCREECH.r0 + (SCREECH.r1 - SCREECH.r0) * k, 0.006, 0.08, ctx);
          ease(g[L_RAIL].gain, G_RAIL, cg, 0.001, cg > S[G_RAIL] ? 0.012 : CRASH_SND.scrapeOut / 3, ctx);
        }
        if (siren.owed && (d[DRAWN.ch] !== 1 || sirenOn(0))) siren.owed = false;
        // THE SIREN louder as he closes (a change only)
        if (siren.on && DRAWN.cg != null) { const g = sirenGain(d[DRAWN.ch] === 1 ? 1 - d[DRAWN.cg] / 1000 : 0); if (g - siren.lvl > 0.01 || siren.lvl - g > 0.01) { siren.lvl = g; try { siren.g.gain.setTargetAtTime(g, siren.ctx.currentTime, 0.2); } catch { /* gone */ } } }
        // A CORNER CLEARED: the blip, a step up its stage's scale
        if (K.corners !== I[CORNERS]) { I[CORNERS] = K.corners; note(H.corner); start('blip', cornerRate(I[STEP]), LV.blip, 0, false); I[STEP]++; }
        bangs(K, t);
        const sk = d[DRAWN.sk] | 0;
        if (sk !== I[SK]) { if (sk < I[SK]) sayStreak(Q, I[SK], sk, t); I[SK] = sk; }   // (lost: a line not said yet is not said)
      } else if (I[RUN] === 1) { if (loops.on) stopLoops(ENGINE.cut); if (run !== 2) { sirenOff(0.15); hush(); } awake(false); I[SKL] = 0; I[PFQ] = I[NUKE] = I[CHQ] = 0; sayDrop(Q); }
      I[RUN] = run;
      // THE ANNOUNCER: one line at a time; the music and the engine under it
      const line = sayNext(Q, t);
      if (line >= 0) {
        hush();
        // (NUCLEAR's two takes in turn, a turn only when it was heard)
        if (nukeNext < 0) nukeNext = rnd() < 0.5 ? 1 : 0;
        const nuke = line === SAY.nuclear, take = I[TAKE] < 0 ? nukeNext : I[TAKE], id = nuke ? NUKES[take] : SAY.ids[line];
        if (start(id, 1, LV[id], 0, true)) { if (nuke) { if (I[TAKE] < 0) nukeNext = 1 - take; I[TAKE] = 1 - take; } const s = bufs.get(id).duration; Q[SAY_END] = S[SAID] = t + s; note(H.say); M[M_SAY * 2] = DUCK.say; M[M_SAY * 2 + 1] = now + s * 1000; }
      }
      // THE MUSIC's SWEEP (a level reached ON FIRE / NUCLEAR): held a moment down, then it OPENS over STREAK_SND.out — never left shut
      if (S[SWEEP] > 0 && (t - S[SWEEP] >= STREAK_SND.hold || run !== 1)) { S[SWEEP] = 0; sweep(20000, run === 1 ? STREAK_SND.out : 0.05); }
      // THE MUSIC: under the car while it drives, whole on the start line + the OUT card; THE DEEPEST duck wins
      if (music) {
        let want = run === 1 ? streakMusic(I[SKL]) : 1, back = MIX.duckOut;
        if (run === 1 && DRAWN.ch != null && d[DRAWN.ch] === 1 && want > MIX.musicChase) want = MIX.musicChase;
        for (let i = 0; i < 4; i++) if (now < M[i * 2 + 1] && M[i * 2] < want) want = M[i * 2];
        if (now - M[M_SAY * 2 + 1] < 100) back = DUCK.sayOut;
        if (want > MOST) want = MOST;
        const is = music.level();   // (asked against the music's OWN level: a new song list — the look turned — starts whole)
        S[MUSIC] = want;
        if (want !== is) music.duck(want, want < is ? MIX.duckIn : back);
      }
    },
    /** THE BELL (a match's cap: TIME'S UP) */
    bell() { start('bell', 1, MIX.bell, 0, false); },
    /** the page is leaving / the lab is torn down */
    end() { stopLoops(0.02); sirenOff(0.02); rainOff(0.02); for (let i = 0; i < POOL; i++) endVoice(slots[i]); awake(false); if (S[SWEEP] > 0) { S[SWEEP] = 0; sweep(20000, 0.05); } for (const off of offs) { try { off(); } catch { /* gone */ } } },
    /** the panel's SOUND line + the tests' eyes */
    state() {
      return { ready: ready(), ready2: ready2(), decoded: bufs.size, of: SOUNDS.length, decodes, decodedAt, unlocked: (() => { try { return isUnlocked(); } catch { return false; } })(), loops: loops.on,
        rain: rain.on ? rain.lvl : 0, rains: rain.starts, thunders: I[STRUCK], echo: echo.lvl, late: lateAsked,
        engine: [S[G_ENG], S[R_ENG]], rev: E[5], slide: L[3], bus: S[G_BUS], screech: [S[G_SCR], S[R_SCR]], scrape: S[G_RAIL], music: S[MUSIC], siren: siren.on ? siren.lvl : 0, sirens: siren.starts, lates: lateN, sounding: slots.filter(v => v.on).length,
        last: Object.fromEntries(HEARD.map((n, i) => [n, last[i]])), heard: Object.fromEntries(HEARD.map((n, i) => [n, heard[i]])) };
    },
  };
}
/** the test hooks: what started on the audio context (the last RING) · the voices sounding · the loops · each decoded file */
export const played = () => { const o = [], k = Math.min(logN, RING); for (let i = logN - k; i < logN; i++) { const l = log[i % RING]; o.push({ id: l.id, rate: l.rate, gain: l.gain, when: l.when, at: l.at }); } return o; };
export const sounding = () => { let n = 0; for (let i = 0; i < POOL; i++) if (slots[i].on) n++; return n; };
export const loopsNow = () => (loops.on ? { src: loops.src.slice(), g: loops.g.slice(), bus: eng.bus } : null);
export const decoded = () => [...bufs.entries()].map(([id, b]) => ({ id, s: +b.duration.toFixed(3), lead: +leadIn(b).toFixed(4) }));
export const lastWork = () => workAt;
export const counts = () => ({ decodes, lates: lateN, plays: logN });

// iOS's CONTEXT REBUILD (engine.js#rebuild): the old context's sources never fire `ended` — every voice is free again, the limiter is
// the new context's; the BUFFERS stay (they belong to no context; what is still missing of BOTH sets is decoded again); the frame starts the loops again
try {
  onRebuild(() => {
    for (let i = 0; i < POOL; i++) { const v = slots[i]; if (v.src) v.src.onended = null; v.on = false; v.src = null; v.busy = 0; v.g = null; v.gctx = null; }
    bus = null; busCtx = null; gate.reset();
    loops.on = false; loops.src.fill(null); loops.g.fill(null); loops.stopAt = 0;
    eng.ctx = null; eng.bus = null;
    siren.owed ||= siren.on; siren.on = false; siren.src = null; siren.g = null; rain.on = false; rain.src = null; rain.g = null;
    if (bytes.size && !(ready() && ready2())) decode().catch(() => {});
  });
} catch { /* no engine */ }
