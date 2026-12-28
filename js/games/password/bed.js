// THE PASSWORD BY DAY — THE BACKGROUND SOUND (the owner heard it and said yes, Dec 27 — docs/password.md "THE BACKGROUND SOUND"): THE GARDEN = the brook, THE SHRINE = the
// water drops, the birds through both: one play, a rest of 3 to 12 s, again (never a plain loop). A small player of its own, not in PW_SOUNDS: scripts/build-pw-bed.py builds
// its three files (audio/sfx/password-bed/, the level in the file) + bed-set.js.
//   pwBed.load(first)      fetch + decode (the view, by day, after the first paint; never a wait): the pieces of the scene now, the next scene's after them
//   pwBed.want(scene)      'garden' | 'flight' (the brook out, the birds on) | 'shrine' | null (out in 0.6 s) · want(scene, { low: true }) = half as loud (the end screen)
//   pwBed.log()            what sounds now (the tests)
// ONE player a page: a remount never doubles it (the same sources go on). It sounds only while the console lets effects sound: isUnlocked() (asked at the unlock, at every
// running of the context, at a setting, at a return), the effects on, the page on screen. Every loop is A BED of the site (engine.js#holdBed, through its hub): leaving the page
// stops it at once. Its own sources STOP when hidden, muted, effects off or the slider at 0: nothing runs unheard. Polish: whatever fails, the game is the same.
import { getContext, getSfxBus, isUnlocked, onUnlock, onResume, onRebuild } from '../../audio/engine.js';
import { settings, onSettings } from '../../audio/settings.js';
import { BED } from './bed-set.js';

const DIR = new URL('../../../audio/sfx/password-bed/', import.meta.url);
export const TIMES = Object.freeze({ in: 2, out: 0.6, away: 1.2, move: 1, rest: Object.freeze([3, 12]), low: 0.5 });   // (s; away = the brook during word one's flight)
/** PURE: a scene → each piece's level */
export const mixOf = (scene, low = false) => { const k = low ? TIMES.low : 1; return { brook: scene === 'garden' ? k : 0, drops: scene === 'shrine' ? k : 0, birds: scene ? k : 0 }; };
/** PURE: the birds' rest (s) for a random number 0..1 */
export const restOf = r => TIMES.rest[0] + (TIMES.rest[1] - TIMES.rest[0]) * r;

export function createBed({ random = Math.random } = {}) {
  const bufs = new Map(), asked = new Map(), on = {};   // on: name → { src, g, ctx, to } (what sounds now)
  let scene = null, low = false, away = false, hooks = null, birdT = 0, birdsAt = 0, freeT = 0;
  const audible = () => !away && document.visibilityState !== 'hidden' && !settings.muted && !settings.sfxOff && settings.sfx > 0 && isUnlocked();
  function fetchOne(name) {
    if (asked.has(name)) return asked.get(name);
    const OAC = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
    if (!OAC) return Promise.resolve(null);
    // (decoded away from the live context: no gesture needed, nothing of the game's own sound waits for it)
    const p = fetch(new URL(`${name}.mp3`, DIR)).then(r => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
      .then(a => new Promise((res, rej) => { const q = new OAC(1, 1, 44100).decodeAudioData(a, res, rej); if (q && q.then) q.then(res, rej); }))
      .then(b => { bufs.set(name, b); sync(); return b; }, () => { setTimeout(() => { if (asked.get(name) === p) asked.delete(name); }, 8000); return null; });
    asked.set(name, p);
    return p;
  }
  const ramp = (x, to, s) => { const t = x.ctx.currentTime, g = x.g.gain; x.to = to; try { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(to, t + s); } catch { /* closed */ } };
  function end(name, s = 0.04) {
    const x = on[name]; if (!x) return;
    delete on[name]; ramp(x, 0, s);
    try { x.src.onended = null; x.src.stop(x.ctx.currentTime + s + 0.03); } catch { /* gone */ }
  }
  function start(name, to, s) {
    const ctx = getContext(), b = bufs.get(name), f = BED[name];
    if (!ctx || !b) return;
    try {
      const src = ctx.createBufferSource(), g = ctx.createGain(), at = f.at + (f.loop ? (performance.now() / 1000) % f.len : 0);
      src.buffer = b; g.gain.value = 0; src.connect(g); g.connect(getSfxBus() || ctx.destination);
      if (f.loop) { src.loop = true; src.loopStart = f.at; src.loopEnd = f.at + f.len; }
      src.start(0, at);
      const x = on[name] = { src, g, ctx, to: 0 };
      if (name === 'birds') src.onended = () => { if (on.birds === x) { delete on.birds; rest(restOf(random())); } };
      ramp(x, to, s);
    } catch { /* a dead graph: silent */ }
  }
  /** the birds: a rest, then one more play */
  function rest(s) { clearTimeout(birdT); birdsAt = performance.now() + s * 1000; birdT = setTimeout(() => { birdsAt = 0; sync(); }, s * 1000); }
  function sync(s = TIMES.move) {
    if (!audible()) return quiet();
    const mix = mixOf(scene, low), ctx = getContext();
    for (const name of Object.keys(BED)) {
      const x = on[name], to = mix[name];
      if (x && x.ctx !== ctx) { delete on[name]; }                                              // (a fresh context: the old one's nodes are gone with it)
      if (!on[name]) { if (to && !(name === 'birds' && birdsAt > performance.now())) start(name, to, TIMES.in); } else if (x.to !== to) { if (to) ramp(x, to, s); else end(name, name === 'brook' && scene ? TIMES.away : TIMES.out); }
    }
  }
  /** nothing of it runs (hidden, muted, off): at once */
  function quiet(s = 0.04) { clearTimeout(birdT); birdsAt = 0; for (const name of Object.keys(on)) end(name, s); }
  const see = () => sync();
  function hook() {
    if (hooks) return;
    hooks = [onUnlock(() => sync()), onResume(() => sync()), onRebuild(() => { for (const k of Object.keys(on)) delete on[k]; sync(); }), onSettings(() => sync())];
    if (globalThis.__nsAudioBeds) hooks.push(globalThis.__nsAudioBeds({ pause() { away = true; quiet(0.02); }, resume() { away = false; sync(); } }));
    document.addEventListener('visibilitychange', see);
  }
  function unhook() { if (!hooks) return; for (const off of hooks) { if (typeof off === 'function') off(); } hooks = null; away = false; document.removeEventListener('visibilitychange', see); }
  return {
    load(first = 'garden') {
      const c = navigator.connection || {};
      if (c.saveData) return Promise.resolve();                                                 // (Save-Data: polish the player asked not to pay for)
      const list = first === 'garden' ? ['brook', 'birds', 'drops'] : ['drops', 'birds'];
      return list.reduce((p, n) => p.then(() => (scene ? fetchOne(n) : null)), Promise.resolve());   // (left meanwhile: nothing more is fetched)
    },
    want(next, { low: l = false } = {}) {
      scene = next; low = !!l; clearTimeout(freeT);
      if (!scene) { clearTimeout(birdT); birdsAt = 0; for (const name of Object.keys(on)) end(name, TIMES.out); unhook(); freeT = setTimeout(() => { bufs.clear(); asked.clear(); }, 20000); return; }   // (gone for good: the decoded sound's memory back)
      hook(); sync();
    },
    log: () => ({ scene, low, on: Object.fromEntries(Object.entries(on).map(([k, x]) => [k, { to: x.to, now: Math.round(x.g.gain.value * 1000) / 1000 }])), rest: birdsAt ? Math.round(birdsAt - performance.now()) : 0, loaded: [...bufs.keys()], hooked: !!hooks }),
  };
}
export const pwBed = createBed({ random: () => (globalThis.__pwBedRandom ? globalThis.__pwBedRandom() : Math.random()) });
