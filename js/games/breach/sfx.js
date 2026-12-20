// BREACH — THE SOUND SET's PLAYER (P3 — docs/breach.md "THE SOUND"): the owner's ElevenLabs set (assets/breach/sound — built + levelled
// into ONE MIX by scripts/build-breach-sounds.py; sfx-set.js = each file's address, gain + loop window). Polish, never a dependency: a
// file that fails, a phone with no Web Audio, a muted or sleeping context = nothing plays, the game is the same.
//   THE BYTES   fetched at the page's load (this page's own static files — never a server call) and DECODED off the live context (an
//               OfflineAudioContext — an AudioBuffer plays in any context), so the first touch's crt-on is ready and nothing is decoded
//               while the code plays.
//   THE BEDS    the ROOM HUM always on from the first touch (it fades in over 1.5 s) · THE DEEP DRONE from LAYER 07, growing at 10 and 13
//               (DRONE below — under everything), out on an ending. Each loops seamlessly inside its own padded wrap (sfx-set.js `loop`).
//               A hidden page stops them; the next touch (the context awake again) starts them where the run is.
//   THE MOMENTS crt-on (a run starts) · layer-clear (every cleared layer) · access-denied + power-down (a loss) · access-granted + data-load
//               (the win) · sparks (P3b: a burst off a cable plug, between rounds from LAYER 07) · eye-opens (P3b: once, as the carved eye
//               opens for LAYER 13 — turned down where the code begins to play: `duckAt`).
import { SET } from './sfx-set.js';
import { audio, isOn, onSleep, onWake } from './tones.js';

/** THE DRONE by layer (dB under its full level — sfx-set.js's gain is LAYER 13's): silent before LAYER 07 */
export const DRONE = Object.freeze([{ from: 7, db: -8 }, { from: 10, db: -4 }, { from: 13, db: 0 }]);
export const droneDbAt = layer => { let d = null; for (const s of DRONE) if (layer >= s.from) d = s.db; return d; };
const bufs = new Map(), playing = new Set();
let want = { hum: false, layer: 0 }, beds = {};

/** fetch + decode the whole set (once, at the page's load) */
export function preload() {
  const OAC = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
  if (!OAC || !globalThis.fetch) return Promise.resolve(0);
  let dec;
  try { dec = new OAC(1, 1, 44100); } catch { return Promise.resolve(0); }
  const decode = ab => new Promise((ok, no) => { const p = dec.decodeAudioData(ab, ok, no); if (p && p.then) p.then(ok, no); });
  return Promise.all(Object.entries(SET).filter(([k]) => k !== 'v').map(([name, f]) =>
    fetch(`${f.src}?v=${SET.v}`).then(r => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).then(decode).then(b => { bufs.set(name, b); }, () => {})))
    .then(() => { sync(); return bufs.size; });
}
export const ready = name => bufs.has(name);

/** a moment NOW (or `delay` ms from now); returns its length in ms (0 = it did not play). `duckAt` (ms from now): from there it is turned
 *  down to DUCK over 0.3 s — a long moment (eye-opens: 3.4 s) never rings at full level under the code's first keys */
export const DUCK = 0.25;
export function moment(name, delay = 0, gain = 1, duckAt = 0) {
  const a = audio(), b = bufs.get(name), f = SET[name];
  if (!a || !b || !isOn()) return 0;
  const src = a.ctx.createBufferSource(), g = a.ctx.createGain();
  src.buffer = b; g.gain.value = f.gain * gain; src.connect(g); g.connect(a.raw);
  src.start(a.ctx.currentTime + delay / 1000);
  if (duckAt > 0 && duckAt < delay + b.duration * 1000) { const t = a.ctx.currentTime + duckAt / 1000; g.gain.setValueAtTime(f.gain * gain, t); g.gain.linearRampToValueAtTime(f.gain * gain * DUCK, t + 0.3); }
  playing.add(src); src.onended = () => playing.delete(src);
  return Math.round(b.duration * 1000);
}

let hubOff = null;
function bed(name) {
  const a = audio(), b = bufs.get(name), f = SET[name];
  if (!a || !b) return null;
  // EVERY LOOPING SOURCE IS A BED (the site's rule — audio/engine.js#holdBed, through its hub globalThis.__nsAudioBeds): inside the site
  // (P4's cartridge) the city's own leave cut pauses these beds too; the lab has no hub — its own sleep hook (tones.js onSleep) stops them
  if (!hubOff && globalThis.__nsAudioBeds) hubOff = globalThis.__nsAudioBeds({ pause() { sleep(); }, resume() { sync(1.5); } });
  const src = a.ctx.createBufferSource(), g = a.ctx.createGain();
  src.buffer = b; src.loop = true; src.loopStart = f.loop.at; src.loopEnd = f.loop.at + f.loop.len;
  g.gain.value = 0; src.connect(g); g.connect(a.raw); src.start(a.ctx.currentTime, f.loop.at);
  return { src, g, a };
}
function level(x, gain, secs) {
  if (!x) return;
  const t = x.a.ctx.currentTime;
  x.g.gain.cancelScheduledValues(t); x.g.gain.setValueAtTime(x.g.gain.value, t); x.g.gain.linearRampToValueAtTime(gain, t + secs);
}
/** the beds follow what the run wants: the hum on/off, the drone's layer (a ramp of a few seconds — between rounds, never a jump) */
function sync(secs = 1.5) {
  if (!audio() || !isOn()) return;
  if (want.hum && !beds.hum) beds.hum = bed('room-hum');
  if (beds.hum) level(beds.hum, want.hum ? SET['room-hum'].gain : 0, secs);
  const d = want.hum ? droneDbAt(want.layer) : null;
  if (d !== null && !beds.drone) beds.drone = bed('deep-drone');
  if (beds.drone) level(beds.drone, d === null ? 0 : SET['deep-drone'].gain * 10 ** (d / 20), d === null ? 2 : 3);
}
/** the room: `hum` on from the first touch; `layer` = the run's layer (0 = no run: no drone) */
export function room(hum, layer = 0) {
  const changed = want.hum !== !!hum || want.layer !== layer;
  want = { hum: !!hum, layer };
  if (changed) sync();
}
function sleep() { for (const k of Object.keys(beds)) { try { beds[k].src.stop(); } catch { /* gone */ } } beds = {}; hush(); }
/** every moment still playing or still to come (a power-down scheduled after a loss) — stopped: a leave */
export function hush() { for (const s of playing) { try { s.stop(); } catch { /* gone */ } } playing.clear(); }
onSleep(sleep);
onWake(() => sync(1.5));
/** P4b — the daily's view unmounts: the beds STOP (the hum + the drone — tones.silence + hush stop only voices + moments) and the run wants none */
export function stopBeds() { want = { hum: false, layer: 0 }; sleep(); if (hubOff) { try { hubOff(); } catch { /* gone */ } hubOff = null; } }
/** muted: the master is silent already; the beds stop too (nothing runs) and come back when the sound comes back */
export function muteBeds(m) { if (m) sleep(); else sync(1.5); }
