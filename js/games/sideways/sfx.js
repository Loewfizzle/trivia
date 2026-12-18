// SIDEWAYS — THE SOUND (P3B — docs/sideways.md "THE SOUND"; the table + the mix: sounds.js; the files: assets/sideways/audio/ +
// CREDITS.md, FREEFALL's shatter, JAYWALK's new-best). The site's sound-engine pattern (docs/audio.md — FREEFALL's player): every
// sound a buffer source → its voice's gain → A SOFT LIMITER → the console's SFX bus (the Effects slider, THE ONE MUTE and THE CUT
// apply there). Hung on THE EVENTS (fx.js's bus: popups · slide · pop · scrape · perfect · gear · best · crash · fall · splash) + the
// car the lab draws (the engine's pitch, the screech's level, a corner cleared).
//   DECODED BEFORE THE FIRST DRIVE   the bytes are fetched as the page opens and decoded AT ONCE through an OfflineAudioContext (a
//                 decode needs no tap — only a sound does; a buffer belongs to no context): nothing is fetched or decoded in a run.
//                 (A browser without one decodes at the first tap, the shared way.)
//   THE LOOPS     the engine, the drift screech, the scrape: ONE source each for a whole run, their gain + pitch set from the frame
//                 (a change only — never a call a frame). A loop's file is PADDED (sound-data.js): the loop window is seamless
//                 whatever the browser's MP3 decoder does with the lead-in. The scrape loops at exactly 1.700 s.
//   ZERO GARBAGE  a one-shot makes ONE thing — its buffer source (a source plays once: the platform's own rule); its voice is one of
//                 a pool made once; the frame's numbers live in typed arrays; a handler makes nothing.
// AUDIO IS POLISH: locked, muted, no audio at all, a missing file — nothing plays, nothing throws; the game never asks it anything.
import { getContext, getSfxBus, isUnlocked, onUnlock, onRebuild, audioUnlocked, audioHushed } from '../../audio/engine.js';
import { leadIn, lateGate, decodeOnce } from '../../audio/sfx-kit.js';
import { SOUNDS, LOOPS, VOICES, MIX, LIMITER, TRIM, ENGINE, ENGINE_DIP_S, DIP_BACK_S, engineDipK, SCREECH, CRASH_SND, SHIMMER, POP_IDS, BF_IDS, HEARD, GEAR_TAKES, gearTake, engineRate, engineGain, slideOf, screechGain, chirps, popSound, cornerRate, admit, NEAR_HORN, nearHorn, STREAK_SND, streakMusic, sirenGain, LATE, STORM_SND, ECHO } from './sounds.js';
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

/** the bytes, now (no AudioContext: nothing sounds before a touch) — every file of the table (~300 KB in all) */
export function fetchSounds() {
  if (fetched) return;
  fetched = true;
  for (const s of SOUNDS) {
    const p = fetch(urlOf(s)).then(r => (r.ok ? r.arrayBuffer() : null)).catch(() => null);
    bytes.set(s.id, p);
  }
  if (!hooked) { hooked = true; try { onUnlock(() => { decode(); }); } catch { /* no engine: silent */ } }
}
/** decode what was fetched — through an OfflineAudioContext when the browser has one (no tap needed: behind the opening), else
 *  through the live context (after the first tap). → a promise: every decode that could run has landed */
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
/** is every sound of the table decoded (a run would wait for none)? */
export const ready = () => { for (let i = 0; i < SOUNDS.length; i++) if (!bufs.has(SOUNDS[i].id)) return false; return true; };
/** THE DISTRICTS' LATE SOUNDS (the storm's rain + thunder — sounds.js#LATE): asked ONCE, behind the run, from THE SNOW on — fetched, then
 *  decoded the table's own way (off the main thread; nothing waits for them — a storm that comes before they do is silent) */
let lateAsked = false;
export function fetchLate(rainB = false, thunderB = false) {
  if (lateAsked) return;
  lateAsked = true;
  for (const id of [rainB ? 'rain-b' : 'rain', thunderB ? 'thunder-b' : 'thunder']) bytes.set(id, fetch(urlOf(BY[id])).then(r => (r.ok ? r.arrayBuffer() : null)).catch(() => null));
  Promise.all([...bytes.values()]).then(() => decode()).catch(() => {});
}
/** → a promise: every sound decoded — or `ms` passed (a missing file, no audio at all: the page never waits longer) */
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
// what started (the tests' + the panel's eyes): the last RING plays, records made once
const RING = 256, log = [];
let logN = 0, lateN = 0;
for (let i = 0; i < RING; i++) log.push({ id: '', rate: 0, gain: 0, when: 0, at: 0 });

/** ONE sound, now (or `delay` s on): → true = it started. `off` = seconds of its head skipped (the reversed GEAR UP on a fast car) */
function start(id, rate, vol, delay, off, late) {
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
    src.start(t + delay, leadIn(buf) + off);
    v.on = true; v.src = src; v.id = id; v.pri = s.pri; v.at = t0;
    const l = log[logN++ % RING]; l.id = id; l.rate = rate; l.gain = vol; l.when = t + delay; l.at = t0;
    return true;
  } catch { return false; }
}
// THE LATE PATH (the run's very first sounds — the pop-ups — are asked in the tap's own frame, a moment before iOS lets the context
// run): MUTED = nothing waits; else ONE wait, the LATEST sound only, played if the context came within LATE_MS (P4B: 220 → 400 ms — the pods
// take that long to rise; at 220 the lab E2E's night run missed the pop-ups 2 runs in 2 on this machine — P4A named it once in three)
export const LATE_MS = 400;
let lateId = '', lateRate = 1, lateVol = 1, lateDelay = 0, lateT0 = 0;
const lateGo = () => { if (performance.now() - lateT0 < LATE_MS) start(lateId, lateRate, lateVol, lateDelay, 0, true); };
function lateStart(id, rate, vol, delay, t0) {
  lateN++;
  try { if (audioUnlocked() && audioHushed()) return; } catch { return; }
  lateId = id; lateRate = rate; lateVol = vol; lateDelay = delay; lateT0 = t0;
  try { gate.when(lateGo); } catch { /* no engine */ }
}
/** play one sound: id, rate, level, delay (s) */
export const play = (id, rate = 1, vol = 1, delay = 0) => start(id, rate, vol, delay, 0, false);

// ---- THE LOOPS: ONE source each for a whole run (made at its start, let go at the crash); gains + pitches set from the frame
const loops = { on: false, ctx: null, engine: null, screech: null, scrape: null, eg: null, sg: null, cg: null, bed: null, stopAt: 0 };
function loopOf(ctx, id, dst) {
  const s = BY[id], buf = bufs.get(id), d = s.data;
  const src = ctx.createBufferSource(), g = ctx.createGain();
  src.buffer = buf; src.loop = true; src.loopStart = d.at; src.loopEnd = d.at + d.loop;
  g.gain.value = 0; src.connect(g); g.connect(dst); src.start(0, d.at);
  return [src, g];
}
function startLoops() {
  const ctx = getContext();
  if (loops.on || !ctx || !isUnlocked()) return false;
  for (let i = 0; i < LOOPS.length; i++) if (!bufs.has(LOOPS[i])) return false;
  if (performance.now() < loops.stopAt) return false;
  try {
    const dst = out(ctx);
    const e = loopOf(ctx, 'engine', dst), s = loopOf(ctx, 'screech', dst), c = loopOf(ctx, 'scrape', dst);
    { const es = echoOf(ctx); if (es) e[1].connect(es); }   // (THE TUNNEL ECHO's send: silent outside the tunnel)
    loops.engine = e[0]; loops.eg = e[1]; loops.screech = s[0]; loops.sg = s[1]; loops.scrape = c[0]; loops.cg = c[1];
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
    const c = loops.ctx, t = c.currentTime;
    const gs = [loops.eg, loops.sg, loops.cg], ss = [loops.engine, loops.screech, loops.scrape];
    for (let i = 0; i < 3; i++) { gs[i].gain.cancelScheduledValues(t); gs[i].gain.setTargetAtTime(0, t, i === 2 ? CRASH_SND.scrapeOut / 3 : fade / 3); ss[i].stop(t + (i === 2 ? CRASH_SND.scrapeOut : fade) + 0.06); }
  } catch { /* gone already */ }
  loops.engine = loops.screech = loops.scrape = null; loops.eg = loops.sg = loops.cg = null;
}

// ---- 7B — THE SIREN: a loop of its own while a cop chases (made at the whoop, let go at the bridge / the crash / the run's end) — the
// game's padded-loop way (sound-data.js: the window [at, at + loop] of the padded file) — never the MP3's lead-in at the seam
const siren = { on: false, ctx: null, src: null, g: null, bed: null, lvl: 0, starts: 0 };
function sirenOn(delay) {
  const ctx = getContext(), buf = bufs.get('siren'), d = BY.siren && BY.siren.data;
  if (siren.on || !ctx || !buf || !d) return false;
  try { if (!isUnlocked()) return false; } catch { return false; }
  try {
    const src = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime;
    src.buffer = buf; src.loop = true; src.loopStart = d.at; src.loopEnd = d.at + d.loop;
    g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(MIX.siren[0], t + delay, MIX.sirenIn / 3);
    src.connect(g); g.connect(out(ctx)); src.start(t + delay, d.at);
    { const es = echoOf(ctx); if (es) g.connect(es); }
    siren.on = true; siren.ctx = ctx; siren.src = src; siren.g = g; siren.lvl = MIX.siren[0]; siren.starts++;
    if (!siren.bed && globalThis.__nsAudioBeds) siren.bed = globalThis.__nsAudioBeds({ pause() { sirenOff(0.02); }, resume() {} });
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
function rainOn(id) {
  const ctx = getContext(), buf = bufs.get(id), d = BY[id] && BY[id].data;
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

/**
 * THE SOUND of one page: createSound({ fx, gear, crashB, music }) → { frame, begin, end, state }.
 *   fx      the view's EVENT BUS (fx.on)                 gear    GEAR UP's take (sounds.js#GEAR_TAKES — P4A: `?gear=shift|shift-b|blowoff|none`)
 *   crashB  `?crash=b`: the crash's glass = sfx-crash    music   { duck(level, seconds), level(), tone?(hz, seconds) } — the shared music's duckMusic + its level now (+ P4D: its
 *                                                                low-pass, filterMusic — HOT STREAK's sweep); or null
 *   D       the drawn car's record (the view's DRAWN: where each number sits)
 */
export function createSound({ fx, D: DRAWN, gear = '', crashB = false, landB = false, whoopB = false, wreckB = false, gemB = false, sirenFade = false, music = null, gearGain = 1, rnd = Math.random, rainB = false, thunderB = false } = {}) {
  const take = gearTake(gear), TAKE = GEAR_TAKES[take];
  // (typed: a frame + a handler make nothing)  S: [0] the engine's gain as last set · [1] its rate · [2] the screech's gain · [3] its rate ·
  // [4] the scrape's gain wanted · [5] the GEAR UP's lift (1 → 0) · [6] the slide's start (the picture's clock) · [7] its peak ·
  // [8] the last chirp · [9] the music's level wanted · [10] the duck's end (ms) · [11] the duck's level · [12] – [14] (P3B's reversed
  // GEAR UP — gone in P4A) · [15] the lease's last renewal (ms) · [16] the picture's clock now
  const S = new Float64Array(21), I = new Int32Array(8), POPV = new Float64Array(3);   // (P4C: S[17] the last horn · S[18] a car hit's moment — the picture's clock · P4D: S[19] THE MUSIC's sweep: its start (0 none) · S[20] the streak's level)
  S[17] = -1e9; S[18] = -1e9;
  // I: [0] corners seen · [1] the corner's step in its stage · [2] the run's state seen · [3] (unused) · [4] sliding · [5] scraping ·
  //    [6] GEAR UPs heard this run
  const last = new Float64Array(HEARD.length).fill(-1), heard = new Uint32Array(HEARD.length), H = Object.fromEntries(HEARD.map((n, i) => [n, i]));
  S[9] = 1;
  const note = i => { last[i] = S[16]; heard[i]++; };
  const awake = on => { const f = globalThis.__nsHoldAwake; if (f) { try { f(on, 'sideways'); } catch { /* audio is polish */ } } };
  const duck = (level, s) => { S[11] = level; S[10] = performance.now() + s * 1000; };
  const offs = [];
  if (fx && fx.on) {
    offs.push(fx.on('popups', () => { note(H.popups); start('popups', 1, MIX.popups, 0, 0, false); }));
    offs.push(fx.on('slide', p => {
      note(H.slide);
      if (p.on) { I[4] = 1; S[6] = S[16]; S[7] = 0; }
      else { I[4] = 0; if (chirps(S[16] - S[6], S[7], S[16] - S[8])) { S[8] = S[16]; start('chirp', 0.94 + 0.12 * rnd(), MIX.chirp * (0.7 + 0.3 * S[7]), 0, 0, false); } }
    }));
    // (P5B — a streak's RHYTHM pop (`beat`) is LOOK ONLY: never heard — the backfires sound at their usual moments alone)
    offs.push(fx.on('pop', p => { if (p.beat || p.hush) return;   // (THE BACKFIRES: a burst a long drift's pop voices — its crackle's sound hushed)
      note(H.pop); popSound(p.size, p.i, p.n, rnd, POPV); start(POP_IDS[POPV[0]], POPV[1], POPV[2], 0, 0, false); }));
    offs.push(fx.on('scrape', p => { note(H.scrape); I[5] = p.on ? 1 : 0; }));
    offs.push(fx.on('perfect', () => { note(H.perfect); for (let i = 0; i < SHIMMER.length; i++) start('blip', SHIMMER[i][0], MIX.perfect * SHIMMER[i][1], SHIMMER[i][2], 0, false); }));
    offs.push(fx.on('gear', p => {
      note(H.gear); I[6]++; I[1] = 0; S[5] = 1;
      // P4A — CAR SOUNDS on the gear tick (the take's sounds together: the upshift + the blow-off softly at its start), UNDER the engine
      // P4B: OVER the engine — the take's sounds + THE BIG BANG (backfire-2, a touch low: bigger) all on the gear tick, `?gearvol=` on all;
      // the engine DIPS under them (S[12]: the dip's start, the picture's clock) and the music ducks (≈ 0.6 s)
      for (let i = 0; i < TAKE.length; i++) start(TAKE[i][0], 1, MIX[TAKE[i][1]] * gearGain, TAKE[i][2], 0, false);
      if (TAKE.length) { if (!p.big) start('bang', 0.92, MIX.gearBang * gearGain, 0, 0, false);   // (BIG GEAR: the owner's double pop in its place — 'bf')
        duck(MIX.duckGear[0], MIX.duckGear[1]); S[12] = S[16]; S[13] = 1; }
    }));
    // THE CARDS PASS — THE BACKFIRES: one of the owner's pops (fx.js#BF) — BIG GEAR's (#5, #4: GEAR UP's level, `?gearvol=` on it) · a long drift's (#1 – #3)
    offs.push(fx.on('bf', p => { note(H.bf); const g = p.k >= 4; start(BF_IDS[p.k], 1 - MIX.bfRate / 2 + MIX.bfRate * rnd(), g ? MIX.bfGear[p.k === 5 ? 0 : 1] * gearGain : MIX.bfDrift, 0, 0, false); }));
    offs.push(fx.on('best', () => { note(H.best); start('best', 1, MIX.best, 0, 0, false); }));
    // P4C — THE NEAR MISS: the whoosh at once; the passed car's horn a beat later, not within NEAR_HORN.gap of the last
    offs.push(fx.on('near', p => {
      note(H.near);
      start('near', 1.04 + 0.06 * rnd(), MIX.near, 0, 0, false);
      const horn = nearHorn(p.kind, S[16] - S[17]);
      if (horn) { S[17] = S[16]; start(horn, 1 - NEAR_HORN.rateVar / 2 + NEAR_HORN.rateVar * rnd(), MIX.horn, NEAR_HORN.delay, 0, false); }
    }));
    // P4C — HIT A CAR: the crunch (THE crash's own event follows in the same frame — its clang + glass go softer under it)
    offs.push(fx.on('hit', () => { note(H.hit); S[18] = S[16]; start('carhit', 1, MIX.carHit, 0, 0, false); }));
    offs.push(fx.on('crash', p => {
      note(H.crash);
      // the engine + the screech cut cleanly; a heavy clang + breaking glass; the music ducks
      stopLoops(CRASH_SND.cut); I[5] = 0; awake(false);
      sirenOff(MIX.sirenOut, p && p.cop ? MIX.sirenBust : 0);   // (7B — BUSTED: he wails a moment over the crash)
      // (7A — MISSED THE JUMP: no barrier, no glass — the belly's clunk on the broken edge; THE FALL follows as ever)
      if (p && p.gap) { start('rail', 0.72, MIX.gapClunk, 0, 0, false); duck(MIX.duckCrash[0], MIX.duckCrash[1]); return; }
      const k = S[16] - S[18] < 0.2 ? MIX.crashAfterHit : 1;
      start('rail', 1, MIX.rail * k, k < 1 ? 0.12 : 0, 0, false);
      if (crashB) start('glass-b', CRASH_SND.glassBRate, MIX.glassB * k, CRASH_SND.glassDelay, 0, false); else start('glass', CRASH_SND.glassRate, MIX.glass * k, CRASH_SND.glassDelay, 0, false);
      duck(MIX.duckCrash[0], MIX.duckCrash[1]);
    }));
    offs.push(fx.on('fall', () => { note(H.fall); start('fall', 1, MIX.fall, 0, 0, false); }));
    // P4D — HOT STREAK: P5B (the owner) — a level REACHED = ONE short sound: the whoosh, lower a level (HOT · ON FIRE · NUCLEAR — never a
    // backfire, never a rhythm) + THE MUSIC's sweep from ON FIRE (it opens up) · LOST = the fall, soft + quick · SNUFFED (a scrape) = the
    // same, softer (only when a flame was burning)
    offs.push(fx.on('streak', p => {
      note(H.streak); S[20] = p.level;
      if (p.how === 1) {
        const l = p.level > 3 ? 3 : p.level;
        start('near', STREAK_SND.whoosh[l], MIX.streakWhoosh, 0, 0, false);
        if (l >= 2) {
          if (music && music.tone) { try { music.tone(STREAK_SND.hz, STREAK_SND.in); S[19] = S[16] > 0 ? S[16] : 1e-6; } catch { /* polish */ } }
        }
      } else if (p.how === 2) start('fall', STREAK_SND.coolRate, MIX.cool, 0, 0, false);
      else if (p.was > 0) start('fall', STREAK_SND.snuffRate, MIX.snuff, 0, 0, false);
    }));
    offs.push(fx.on('splash', () => { note(H.splash); start('splash', 1, MIX.splash, 0, 0, false); }));
    // 7A — JUMPS: the launch's whoosh off the lip · the touchdown's thump (`?landing=b`: the backup take)
    offs.push(fx.on('jump', () => { note(H.jump); start('jump', 0.98 + 0.04 * rnd(), MIX.jump, 0, 0, false); }));
    offs.push(fx.on('land', () => { note(H.land); start(landB ? 'land-b' : 'land', 1, MIX.land, 0, 0, false); }));
    // 7B — THE COP CHASE: he lights up = the WHOOP (`?whoop=b`), THE SIREN under its tail · ESCAPED = the siren fades behind you (`?sirenfade=1`:
    // + the delivery's fade) · BUSTED = the crash's own sounds, the siren wailing a moment over them (the crash handler)
    offs.push(fx.on('chase', () => { note(H.chase); start(whoopB ? 'whoop-b' : 'whoop', 1, MIX.whoop, 0, 0, false); sirenOn(MIX.sirenDelay); }));
    // v12 — THE SHAKE: an escape by THE WRECK = the siren CUTS at his hit (never a fade behind you) · THE WRECK = the crunch + the boom (`?wreck=b`)
    offs.push(fx.on('escape', p => { note(H.escape); if (p && p.wreck) { sirenOff(0.05, MIX.wreckCut); return; } sirenOff(MIX.sirenOut); if (sirenFade) start('siren-fade', 1, MIX.sirenFade, 0, 0, false); }));
    offs.push(fx.on('wreck', () => { note(H.wreck); sirenOff(0.05); start(wreckB ? 'wreck-b' : 'wreck', 1, MIX.wreck, 0, 0, false); }));
    // v13 — GOLD GEMS: ONE chime a grab, its pitch a touch off each time (`?gem=b` the backup) · SMART TRAFFIC: the AIR BRAKE as a semi starts to brake
    offs.push(fx.on('gem', () => { note(H.gem); start(gemB ? 'gem-b' : 'gem', 1 - MIX.gemRate / 2 + MIX.gemRate * rnd(), MIX.gem, 0, 0, false); }));
    offs.push(fx.on('brake', () => { note(H.brake); start(rnd() < 0.5 ? 'brake' : 'brake-b', 1, MIX.brake, 0, 0, false); }));
  }
  /** a param moves only when its target has: `k` = the slot of S that remembers what was last asked */
  function ease(param, k, v, min, tau, ctx) { const d = v - S[k]; if (d > min || d < -min) { S[k] = v; param.setTargetAtTime(v, ctx.currentTime, tau); } }
  return {
    /**
     * ONE FRAME (the lab's, after the picture): d = the drawn car (the view's DRAWN record), K = the engine's car, C = the course.
     * The loops' pitch + level, a corner cleared, the music's level.
     */
    frame(d, K, C, X = null) {
      const run = d[DRAWN.run], now = performance.now();
      S[16] = d[DRAWN.t];
      // THE DISTRICTS (X = the view's record — districts.js#DST): the late sounds asked for from THE SNOW on · THE RAIN in with its level ·
      // THUNDER on the lightning's cue · THE TUNNEL ECHO's send up while inside
      if (X) {
        if (run === 1 && X[DST.d] >= 2) fetchLate(rainB, thunderB);
        const rl = run === 1 ? X[DST.rain] : 0;
        if (rl > 0.05 && !rain.on) rainOn(rainB ? 'rain-b' : 'rain');
        if (rain.on) {
          if (rl <= 0.01) rainOff(X[DST.inside] > 0 ? STORM_SND.rainDead : STORM_SND.rainOut);   // (THE WEATHER STOPS DEAD AT THE PORTAL: under it the rain is gone in a quarter second)
          else { const g = (rainB ? STORM_SND.rainB : STORM_SND.rain) * rl; if (g - rain.lvl > 0.004 || rain.lvl - g > 0.004) { rain.lvl = g; try { rain.g.gain.setTargetAtTime(g, rain.ctx.currentTime, STORM_SND.rainIn / 3); } catch { /* gone */ } } }
        }
        if (X[DST.thunders] !== I[7]) {
          if (X[DST.thunders] > I[7] && run === 1 && start(thunderB ? 'thunder-b' : 'thunder', 1 + (rnd() * 2 - 1) * STORM_SND.thunderVar, (thunderB ? STORM_SND.thunderB : STORM_SND.thunder) * X[DST.thK], 0, 0, false)) { I[3]++; if (S[11] > STORM_SND.duck[0] || now >= S[10]) duck(STORM_SND.duck[0], STORM_SND.duck[1]); }
          I[7] = X[DST.thunders];
        }
        const wet = run === 1 ? ECHO.wet * X[DST.inside] : 0;
        if (echo.send && (wet - echo.lvl > 0.01 || echo.lvl - wet > 0.01)) { echo.lvl = wet; try { echo.send.gain.setTargetAtTime(wet, echo.ctx.currentTime, ECHO.fade / 3); } catch { /* gone */ } }
      }
      if (run === 1) {
        if (I[2] !== 1) { I[0] = K.corners; I[1] = 0; I[6] = 0; S[5] = 0; S[0] = 0; S[1] = 0; S[2] = 0; S[3] = 0; S[4] = 0; S[15] = 0; S[13] = 0; }
        // (a live run keeps the audio context awake — a LEASE, renewed once a second: engine.js#holdAwake through its hub)
        if (now - S[15] > 1000) { S[15] = now; awake(true); }
        const slip = d[DRAWN.h] - d[DRAWN.v], spd = d[DRAWN.spd], k = slideOf(slip);
        if (I[4] === 1 && k > S[7]) S[7] = k;
        if (S[5] > 0) { S[5] -= d[DRAWN.dt] / ENGINE.liftS; if (S[5] < 0) S[5] = 0; }
        if (!loops.on && startLoops()) { S[0] = 0; S[1] = 0; S[2] = 0; S[3] = 0; S[4] = 0; }
        if (loops.on) {
          const ctx = loops.ctx;
          // (P4B — the DIP under GEAR UP: held ENGINE_DIP_S, eased back over DIP_BACK_S)
          if (S[13] > 0) { const since = S[16] - S[12]; S[13] = since < ENGINE_DIP_S ? 1 : since > ENGINE_DIP_S + DIP_BACK_S ? 0 : 1 - (since - ENGINE_DIP_S) / DIP_BACK_S; }
          ease(loops.eg.gain, 0, engineGain(spd, S[5]) * engineDipK(S[13]), 0.004, S[0] === 0 ? ENGINE.fadeIn / 3 : S[13] === 1 ? 0.03 : 0.08, ctx);
          ease(loops.engine.playbackRate, 1, engineRate(spd, k, S[5]), 0.003, 0.06, ctx);
          const sg = screechGain(slip);
          ease(loops.sg.gain, 2, sg, 0.004, sg > S[2] ? SCREECH.up : SCREECH.down, ctx);
          ease(loops.screech.playbackRate, 3, SCREECH.r0 + (SCREECH.r1 - SCREECH.r0) * k, 0.006, 0.08, ctx);
          const cg = I[5] === 1 ? MIX.scrape : 0;
          ease(loops.cg.gain, 4, cg, 0.001, cg > S[4] ? 0.012 : CRASH_SND.scrapeOut / 3, ctx);
        }
        // 7B — THE SIREN louder as he closes (a change only)
        if (siren.on && DRAWN.cg != null) { const g = sirenGain(d[DRAWN.ch] === 1 ? 1 - d[DRAWN.cg] / 1000 : 0); if (g - siren.lvl > 0.01 || siren.lvl - g > 0.01) { siren.lvl = g; try { siren.g.gain.setTargetAtTime(g, siren.ctx.currentTime, 0.2); } catch { /* gone */ } } }
        // A CORNER CLEARED: the blip, a step up its stage's scale
        if (K.corners !== I[0]) { I[0] = K.corners; note(H.corner); start('blip', cornerRate(I[1]), MIX.corner, 0, 0, false); I[1]++; }
      } else if (I[2] === 1) { if (loops.on) stopLoops(CRASH_SND.cut); if (run !== 2) sirenOff(0.15); awake(false); S[20] = 0; }
      I[2] = run;
      // P4D — THE MUSIC's SWEEP (a level reached ON FIRE / NUCLEAR): held a moment down, then it OPENS over STREAK_SND.out — never left shut
      if (S[19] > 0 && (S[16] - S[19] >= STREAK_SND.hold || run !== 1)) { S[19] = 0; if (music && music.tone) { try { music.tone(20000, run === 1 ? STREAK_SND.out : 0.05); } catch { /* polish */ } } }
      // THE MUSIC: under the car while it drives, whole on the start line + the OUT card; down under GEAR UP + the crash
      if (music) {
        // (asked against the music's OWN level: a new song list — the look turned — starts whole)
        let want = now < S[10] ? S[11] : run === 1 ? streakMusic(S[20]) : 1;   // (P4D: it lifts ON FIRE + NUCLEAR)
        if (run === 1 && DRAWN.ch != null && d[DRAWN.ch] === 1 && want > MIX.musicChase) want = MIX.musicChase;   // (7B — a cop chasing: it ducks a little)
        const is = music.level();
        S[9] = want;
        if (want !== is) music.duck(want, want < is ? MIX.duckIn : MIX.duckOut);
      }
    },
    /** P4B — THE BELL (a match's cap: TIME'S UP) */
    bell() { start('bell', 1, MIX.bell, 0, 0, false); },
    /** the page is leaving / the lab is torn down */
    end() { stopLoops(0.02); sirenOff(0.02); rainOff(0.02); for (let i = 0; i < POOL; i++) endVoice(slots[i]); awake(false); if (S[19] > 0 && music && music.tone) { S[19] = 0; try { music.tone(20000, 0.05); } catch { /* polish */ } } for (const off of offs) { try { off(); } catch { /* gone */ } } },
    /** the panel's SOUND line + the tests' eyes */
    state() {
      return { ready: ready(), decoded: bufs.size, of: SOUNDS.length, decodes, decodedAt, unlocked: (() => { try { return isUnlocked(); } catch { return false; } })(), loops: loops.on, gear: take, crashB,
        rain: rain.on ? rain.lvl : 0, rains: rain.starts, thunders: I[3], echo: echo.lvl, late: lateAsked,
        engine: [S[0], S[1]], screech: [S[2], S[3]], scrape: S[4], music: S[9], siren: siren.on ? siren.lvl : 0, sirens: siren.starts, whoopB, sirenFade, lates: lateN, sounding: slots.filter(v => v.on).length,
        last: Object.fromEntries(HEARD.map((n, i) => [n, last[i]])), heard: Object.fromEntries(HEARD.map((n, i) => [n, heard[i]])) };
    },
  };
}
/** the test hooks: what started on the audio context (the last RING) · the voices sounding · the loops · each decoded file */
export const played = () => { const o = [], k = Math.min(logN, RING); for (let i = logN - k; i < logN; i++) { const l = log[i % RING]; o.push({ id: l.id, rate: l.rate, gain: l.gain, when: l.when, at: l.at }); } return o; };
export const sounding = () => { let n = 0; for (let i = 0; i < POOL; i++) if (slots[i].on) n++; return n; };
export const loopsNow = () => (loops.on ? { engine: loops.engine, screech: loops.screech, scrape: loops.scrape, eg: loops.eg, sg: loops.sg, cg: loops.cg } : null);
export const decoded = () => [...bufs.entries()].map(([id, b]) => ({ id, s: +b.duration.toFixed(3), lead: +leadIn(b).toFixed(4) }));
export const lastWork = () => workAt;
export const counts = () => ({ decodes, lates: lateN, plays: logN });

// iOS's CONTEXT REBUILD (engine.js#rebuild): the old context's sources never fire `ended` — every voice is free again, the limiter is
// the new context's; the BUFFERS stay (they belong to no context); the frame starts the loops again
try {
  onRebuild(() => {
    for (let i = 0; i < POOL; i++) { const v = slots[i]; if (v.src) v.src.onended = null; v.on = false; v.src = null; v.busy = 0; v.g = null; v.gctx = null; }
    bus = null; busCtx = null; gate.reset();
    loops.on = false; loops.engine = loops.screech = loops.scrape = null; loops.eg = loops.sg = loops.cg = null; loops.stopAt = 0;
    siren.on = false; siren.src = null; siren.g = null;
    if (bytes.size && !ready()) decode().catch(() => {});
  });
} catch { /* no engine */ }
