// SIDEWAYS — THE MUSIC (P5B — docs/sideways.md "THE MUSIC"; the owner's picks, Dec 6): the game's OWN driving tracks REPLACE the site's
// mood music inside SIDEWAYS (the lab, the test page, the cartridge — app.js plays nothing while the cartridge says ownMusic):
//   NIGHT = night-drive ("Chillwave Nightdrive", Bogart VGM, CC BY 3.0) · DAY = day-drive ("happy lofi day", Tarush Singhal, CC0) —
//   by THE GAME LOOK. `?music=0` = the old shared music. (P6 — the owner kept the picks: the backups + `?music=b` are gone.)
// ONLY the current look's song is fetched — in the BACKGROUND, after the title shows (the game never waits: a first run on slow signal may
// start silent, the music joins at the next start). It is DECODED OFF THE RUN (never while the car drives — a quiet moment: the title, the
// end), mono 32 kHz (12 MB for 96 s, where a stereo 48 kHz buffer would hold 37). It plays on ONE buffer voice that LOOPS ON THE SAMPLE:
// the file is the loop PADDED either side (scripts/build-sideways-assets.py --only=music), the voice loops the window [at, at + loop] — a
// decoder's MP3 delay can never make a gap. The voice plugs into the shared music input (music.js#musicInput: the low-pass → the MUSIC bus
// — the site's MUSIC ON / HEAR THE HARBOR / ALL OFF + its volume apply as to any song); THE MUSIC OFF / MUTED = nothing fetched, decoded
// or played. In play: it starts at GO, the car's sounds duck it (GEAR UP, the crash — sfx.js through `hands`), HOT STREAK's sweep reaches
// it (the shared low-pass), at OUT it drops to END_LEVEL and plays on under the end screen — PLAY AGAIN flows straight back in.
import { MUSIC_DATA, MUSIC_REV } from './music-data.js';

/** the set a page plays: 'a' the picks · 'old' the site's shared mood music (`?music=0`) — P6: the backups gone (the owner kept the picks) */
export const musicSet = q => { const v = q && typeof q.get === 'function' ? q.get('music') : null; return v === '0' ? 'old' : 'a'; };
/** the song of a look */
export const songOf = look => `${look === 'day' ? 'day' : 'night'}-drive`;
export const songUrl = name => new URL(`../../../audio/sideways/${name}.mp3?v=${MUSIC_REV}`, import.meta.url).href;
/** the level under the end screen (the run's is 1) · the fade in at GO + back up from the end · the fade out when it stops */
export const END_LEVEL = 0.3, FADE_UP = 0.6, FADE_DOWN = 1.2, FADE_STOP = 0.5;
/** the credit lines every page that plays them serves (ui/credits.js + the lab's panel — exactly the owner's lines) */
export const MUSIC_CREDITS = Object.freeze(Object.fromEntries(Object.entries(MUSIC_DATA).map(([k, v]) => [k, v.credit])));

/**
 * createDriveMusic({ eng, mu, set, rest }) — eng = audio/engine.js (getContext · isUnlocked), mu = audio/music.js (musicInput · filterMusic),
 * set = musicSet(q), rest() → true = the site's music is OFF / muted (nothing runs). →
 *   { want(look) · warm() · go() · out() · tick() · stop() · end() · hands (the car's sounds: duck · level · tone) · state() }
 */
export function createDriveMusic({ eng, mu, set = 'a', rest = () => false, fetchFn = (u, o) => fetch(u, o), offline = null } = {}) {
  let name = '', bytes = null, got = null, buf = null, decoding = false, src = null, gain = null, mode = 'off', duck = 1, starts = 0, decodes = 0, fails = 0;
  // (A BED — engine.js#holdBed through its hub: leaving the page stops the voice AT ONCE, back on screen it comes back WHERE IT WAS)
  let bedOff = null, paused = false, t0 = 0, resumeAt = 0;
  // (FIX B — S12: the look last asked for + when a failed fetch may be tried again — the music turned ON after the stage was made comes back)
  let lookW = '', retryAt = 0;
  const RETRY_MS = 15000;
  const OAC = offline || (typeof OfflineAudioContext === 'function' ? OfflineAudioContext : null);
  const data = () => MUSIC_DATA[name] || null;
  const ctxNow = () => { try { return eng.getContext(); } catch { return null; } };
  const target = () => (mode === 'run' ? 1 : mode === 'end' ? END_LEVEL : 0) * duck;
  function ramp(to, s) {
    const ctx = ctxNow();
    if (!gain || !ctx) return;
    try { gain.gain.cancelScheduledValues(ctx.currentTime); gain.gain.setTargetAtTime(to, ctx.currentTime, Math.max(0.02, s / 3)); } catch { /* polish */ }
  }
  /** the voice: the decoded song, looping its padded window, into the shared music input */
  function voice() {
    const ctx = ctxNow(), d = data(), inp = mu && mu.musicInput ? mu.musicInput() : null;
    if (src || !buf || !d || !ctx || !inp || rest()) return false;
    try { if (!eng.isUnlocked()) return false; } catch { return false; }
    try {
      gain = ctx.createGain(); gain.gain.value = 0.0001; gain.connect(inp);
      src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      src.loopStart = d.at; src.loopEnd = Math.min(buf.duration, d.at + d.loop);
      const at = resumeAt > d.at && resumeAt < d.at + d.loop ? resumeAt : d.at;
      resumeAt = 0;
      src.connect(gain); src.start(0, at); t0 = ctx.currentTime - (at - d.at);
      starts++;
      if (!bedOff && globalThis.__nsAudioBeds) bedOff = globalThis.__nsAudioBeds({ pause() { paused = true; resumeAt = posNow(); stop(0.02); }, resume() { paused = false; if (mode !== 'off' && buf && !rest() && voice()) ramp(target(), FADE_UP); } });
      return true;
    } catch { src = null; gain = null; return false; }
  }
  /** where the voice is in its loop now (s into the file) */
  function posNow() { const d = data(), ctx = ctxNow(); if (!src || !d || !ctx) return 0; return d.at + ((ctx.currentTime - t0) % d.loop + d.loop) % d.loop; }
  function stop(fade = FADE_STOP) {
    const s = src, g = gain, ctx = ctxNow();
    src = null; gain = null;
    if (!s) return;
    try { if (ctx && g) { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(0.0001, ctx.currentTime, Math.max(0.02, fade / 4)); } s.stop(ctx ? ctx.currentTime + fade : 0); } catch { try { s.stop(); } catch { /* gone */ } }
    setTimeout(() => { try { s.disconnect(); if (g) g.disconnect(); } catch { /* gone */ } }, fade * 1000 + 200);
  }
  const api = {
    /** the look's song: fetched in the background (a quiet moment — the title is up); another look's song lets the old one go */
    want(look) {
      const n = songOf(look, set);
      lookW = look;
      if (n === name && (bytes || buf)) return;
      if (n !== name) { if (src) stop(FADE_STOP); buf = null; bytes = null; got = null; name = n; }
      if (rest() || !data()) return;
      // (FIX B — S12: a fetch that failed or answered nothing lets go of its promise — the slow check asks again, RETRY_MS later)
      const mine = bytes = fetchFn(songUrl(name), { priority: 'low' }).then(r => (r && r.ok ? r.arrayBuffer() : null)).then(b => { if (b && songOf(look, set) === name) got = b; if (!b && bytes === mine) { fails++; bytes = null; retryAt = Date.now() + RETRY_MS; } return b; }).catch(() => { fails++; if (bytes === mine) { bytes = null; retryAt = Date.now() + RETRY_MS; } return null; });
    },
    /** DECODE — only when the stage says it is a quiet moment (never in a run): through an OfflineAudioContext at 32 kHz (no tap needed),
     *  else the live context once unlocked. Nothing to do = returns at once (called from the stage's frame off the run) */
    warm() {
      if (buf || decoding || !got || rest()) return;
      const b = got, n = name;
      let ctx = null;
      try { ctx = OAC ? new OAC(1, 1, 32000) : null; } catch { ctx = null; }
      if (!ctx) { ctx = ctxNow(); try { if (!ctx || !eng.isUnlocked()) return; } catch { return; } }
      decoding = true;
      Promise.resolve().then(() => ctx.decodeAudioData(b.slice(0))).then(ab => { decoding = false; if (n === name && ab) { buf = ab; got = null; decodes++; if (mode === 'end' || mode === 'run') { if (voice()) ramp(target(), FADE_UP); } } }, () => { decoding = false; fails++; got = null; });
    },
    /** GO: the music starts (or comes back up from the end screen's level — the same voice, never restarted) */
    go() { mode = 'run'; if (rest()) { stop(); return; } if (!src) voice(); ramp(target(), FADE_UP); },
    /** OUT: down to the end screen's level — it plays on under it */
    out() { if (mode === 'off') return; mode = 'end'; ramp(target(), FADE_DOWN); },
    /** a slow check (the stage, twice a second off the frame): the site's music turned OFF / muted → stopped; back on → it comes back */
    tick() {
      if (rest()) { if (src) stop(); return; }
      // (FIX B — S12: the music OFF / muted when the stage asked for its song = nothing was fetched — back ON, it is asked for now, off the
      //  run (a fetch + a decode never start while the car drives); the next quiet moment decodes it, the voice comes in)
      if (!buf && !bytes && !got && !decoding && lookW && mode !== 'run' && Date.now() >= retryAt) api.want(lookW);
      if (!src && !paused && mode !== 'off' && buf) { if (voice()) ramp(target(), FADE_UP); }
    },
    stop() { mode = 'off'; stop(); },
    end() { mode = 'off'; stop(FADE_STOP); buf = null; bytes = null; got = null; lookW = ''; if (bedOff) { bedOff(); bedOff = null; } },
    /** THE CAR's SOUNDS' HANDS on this voice (sfx.js — GEAR UP's + the crash's dip, HOT STREAK's lift + the sweep through the shared low-pass) */
    hands: {
      duck(level, s = 0.6) { const to = Math.max(0, Math.min(1.5, level)); if (to === duck) return; duck = to; ramp(target(), s); },
      level: () => duck,
      tone: (hz, s) => { if (mu && mu.filterMusic) mu.filterMusic(hz, s); },
    },
    /** THE DISTRICTS (the tunnel's strips breathe on the beat): seconds into the song's own loop · −1 = not playing */
    beat: () => { const d = data(); return src && d ? posNow() - d.at : -1; },
    /** the tests' eyes + the SOUND line */
    state: () => ({ name, set, fetched: !!(got || buf), decoded: !!buf, playing: !!src, mode, duck, level: gain ? gain.gain.value : 0, starts, decodes, fails, loop: buf && src ? [src.loopStart, src.loopEnd] : null, rate: buf ? buf.sampleRate : 0, channels: buf ? buf.numberOfChannels : 0 }),
  };
  return api;
}
