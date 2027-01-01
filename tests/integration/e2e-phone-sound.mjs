// THE SOUND ON A PHONE (PHONE BEHAVIOUR — BUG HUNT, Dec 23 2026 — docs/games/passes/phone-bug-hunt.md): each solo game + each daily played with the MUSIC ON,
// every song element the page makes recorded from its first line (which of them really plays, how loud), through
//   PLAY   one song at most · LOCK  5 s in the dark: nothing plays; back: the music again, one song at most · CALL  the phone takes the sound (the elements
//   paused + the context suspended by the system, the page still up), then gives it back with the next touch: the music again
//   MUTE   the corner button to ALL OFF: nothing plays, and nothing after a lock · LEAVE  back to the city: the game's own song is gone, one song at most
// Chromium only: Playwright's WebKit on Windows has no Web Audio (docs/testing.md) — the iPhone's own ears stay the owner's check.
//   node e2e-phone-sound.mjs [--base http://localhost:5176] [--only prism,daily-glow]     (the :5176 server of e2e-phone-dailies.mjs)
import { ocRig } from './kit/oc-solo-rig.mjs';
import { planned } from './kit/planned.mjs';
import { INIT, D, SOLO, open, play, tapOn } from './kit/phone-dailies.mjs';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const BASE = opt('base', 'http://localhost:5176'), ONLY = opt('only', '').split(',').filter(Boolean), t0 = Date.now(), results = [];
const GAMES = ['prism', 'jaywalk', 'highrise', 'freefall', 'sideways', 'overclock'], DAILIES = ['password', 'coastclear', 'glow', 'breach', 'jaywalk', 'highrise', 'freefall', 'sideways'];
planned('e2e-phone-sound', 7 * (GAMES.length + DAILIES.length), () => results.length, { part: ONLY.length > 0 });
const { browser, sleep, ok, phone, startSolo, S } = await ocRig({ gl: true, BASE, results, t0 });

// the page's songs: every element that was ever asked to play (made in code or in the document), read as the ear would
const EARS = () => {
  const all = new Set(), play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...a) { all.add(this); return play.apply(this, a); };
  // (PRISM DROP's songs are decoded buffers on the audio clock, not elements: one that reaches THE MUSIC BUS counts while it sounds — the city's water loops don't)
  const to = new WeakMap(), AN = window.AudioNode && AudioNode.prototype;
  if (AN) { const con = AN.connect; AN.connect = function (d, ...a) { if (d instanceof AudioNode) { if (!to.has(this)) to.set(this, new Set()); to.get(this).add(d); } return con.call(this, d, ...a); }; }
// (how loud it is where it comes out: the gains on its way, multiplied — a hand-over's faded side is silent; `dest` = everything · the bus = the music's own way)
  const way = (n, end, seen = new Set()) => { if (n === end) return 1; if (seen.has(n)) return 0; seen.add(n); const k = n.gain && typeof n.gain.value === 'number' && !n.frequency ? n.gain.value : 1; return k * Math.max(0, ...[...(to.get(n) || [])].map(x => way(x, end, seen))); };
  const bufs = new Set(), B = window.AudioBufferSourceNode && AudioBufferSourceNode.prototype;
  if (B) { const start = B.start, stop = B.stop; B.start = function (w = 0, ...a) { if (this.buffer && this.buffer.duration > 20) { const n = { src: this, s: this.buffer.duration, c: this.context, from: w, to: Infinity }; this.__n = n; bufs.add(n); this.addEventListener('ended', () => bufs.delete(n)); } return start.call(this, w, ...a); }; B.stop = function (w = 0) { if (this.__n) this.__n.to = w || this.context.currentTime; return stop.call(this, w); }; }
  // (SIDEWAYS + BREACH play their own loops beside the music bus: known by their length — the harbor's water, heard softly under a daily, is not a song)
  const own = n => (document.querySelector('.sw-game') ? n.s > 96 && n.s < 99 : document.querySelector('.br-daily') ? n.s > 20 && n.s < 21 : false);
  const sung = bus => [...bufs].filter(n => n.c.state === 'running' && n.c.currentTime >= n.from && n.c.currentTime < n.to && ((bus && way(n.src, bus) > 0.02) || (own(n) && way(n.src, n.c.destination) > 0.001))).map(n => `song of ${n.s.toFixed(1)} s`);
  window.__bufs = () => [...bufs].map(n => [n.s.toFixed(1), n.to === Infinity ? '' : 'stopped', +way(n.src, n.c.destination).toFixed(3)].join(' '));
  window.__ears = bus => sung(bus).concat([...all].filter(e => !e.paused && !e.ended && !e.muted && e.volume > 0.01 && (e.currentSrc || e.src) && !/^data:/.test(e.currentSrc || e.src)).map(e => (e.currentSrc || e.src).split('/').pop().split('?')[0]));
  window.__call = () => { for (const e of all) if (!e.paused) e.pause(); return import('/js/audio/engine.js').then(E => E.getContext() && E.getContext().suspend()); };
  try { const s = JSON.parse(localStorage.getItem('na:settings') || '{}'); localStorage.setItem('na:settings', JSON.stringify({ ...s, muted: false, musicOff: false, sfxOff: false })); } catch { /* fine */ }
};
const INIT2 = `(${INIT})(); (${EARS})();`;
const hear = P => P.ev("import('/js/audio/engine.js').then(E => { const h = E.audioHealth(); return { songs: window.__ears(E.getMusicBus()), ctx: h.state, master: h.master, row: h.sound, btn: (document.querySelector('.music-btn') || { dataset: {} }).dataset.sound }; })");
const loud = h => h.songs.length > 0 && h.ctx === 'running' && h.master > 0;
/** the most songs at once while the phone is listened to for `ms` (a hand-over of two may cross for up to 2 s) */
async function listen(P, ms) { let over = 0, worst = [], last = null; for (const end = Date.now() + ms; Date.now() < end;) { last = await hear(P); if (last.songs.length > 1) { over += 200; if (last.songs.length > worst.length) worst = last.songs; } await sleep(200); } return { over, worst, last }; }
async function until(P, want, ms) { let h = null; for (const end = Date.now() + ms; Date.now() < end;) { h = await hear(P); if (want(h)) return h; await sleep(200); } return h; }
const J = x => JSON.stringify(x).slice(0, 170);

// (SIDEWAYS decodes its song only while its title is up, never in a run: a player reads the title first — so does this one)
const wheel = async (P, st) => { await P.waitFor(`window.${st}.drive && window.${st}.drive.state().decoded`, 30_000); await P.ev(`window.${st}.driver('decent'), window.${st}.start(), 0`); };

async function story(k) {
  const daily = k.startsWith('daily-'), g = daily ? k.slice(6) : k, T = k.toUpperCase();
  const P = await phone(`S${k.replace('daily-', 'd')}`, null, { init: [INIT2] });
  await P.p.touchscreen.tap(195, 560); await sleep(400);
  if (!daily) {
    if (g === 'overclock') { await startSolo(P); await P.waitFor("!!(window.__oc && window.__oc.state() && window.__oc.state().type)", 60_000); } else {
      await startSolo(P, null, g); const H = SOLO[g]; if (!await P.waitFor(`!!(${H.up})`, 60_000)) throw new Error('its first screen never came');
      if (g === 'sideways') await wheel(P, '__swGame.stage');
      await sleep(600); if (H.pre) await H.pre(P); for (let i = 0; i < 6; i++) { await H.start(P).catch(() => {}); if (await P.waitFor(H.on, 4000)) break; } await H.play(P);
    }
  } else if (g === 'sideways') { await open(P, g); if (!await P.waitFor(`!!(${D[g].ready})`, 90_000)) throw new Error('its first screen never came'); await wheel(P, '__swDailyStage'); } else if (D[g]) await play(P, g); else {
    await open(P, g); await P.waitFor("!!document.querySelector('.dy-run')", 60_000); await sleep(2500);
    if (g === 'glow') { await P.waitFor("!!document.querySelector('.gl-ok, .gl-play')", 60_000); await tapOn(P, '.gl-ok, .gl-play'); }
    if (g === 'breach') { await P.waitFor("!!document.querySelector('.br-daily .br-stage.is-ready[data-load-step=ready]')", 90_000); await sleep(500); await P.p.touchscreen.tap(195, 420); await P.waitFor("!document.querySelector('.br-intro')", 15_000); await sleep(300); await P.p.touchscreen.tap(195, 785); await sleep(1500); }   // (its intro skipped, START: its bed starts with the run)
  }
  const thumb = () => P.p.touchscreen.tap(195, 470).catch(() => {});
  await thumb(); let h = await until(P, loud, 15_000);
  const plays = loud(h);   // (a daily may keep the city's station, or its own song: whatever it plays is what must come back)
  const L = await listen(P, 3000);
  ok(plays && L.over <= 2000, `${T} PLAY: one song (${J(L.worst.length ? L.worst : L.last)})`);
  await P.ev('window.__vis(true)'); await sleep(5000); h = await hear(P);
  ok(h.songs.length === 0 && h.ctx !== 'running', `${T} LOCK: nothing plays in the dark (${J(h)})`);
  await P.ev('window.__vis(false)'); h = await until(P, loud, 6000); let touched = false; if (!loud(h)) { touched = true; await thumb(); h = await until(P, loud, 6000); }
  const L2 = await listen(P, 4000);
  ok(loud(h) && L2.over <= 2000, `${T} LOCK, back: the music again${touched ? ' with the first touch' : ''}, one song (${J(L2.worst.length ? L2.worst : L2.last)})`);
  await P.ev('window.__call()'); await sleep(2500); await thumb(); h = await until(P, loud, 8000);
  const L3 = await listen(P, 3000);
  ok(loud(h) && L3.over <= 2000, `${T} CALL: the music again, one song (${J(L3.worst.length ? L3.worst : L3.last)})`);
  const btn = () => P.ev("(() => { const b = document.querySelector('.music-btn'), r = b && b.getBoundingClientRect(); return r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()");
  // (a run that ended in the dark brings its rewards over the end screen: put away first, the way a player does)
  for (let i = 0; i < 14; i++) { const up = await P.ev("(() => { const b = [...document.querySelectorAll('button')].find(b => b.offsetHeight > 0 && b.innerText.trim() === 'CONTINUE'); if (b) { b.click(); return 1; } return /TAP TO CONTINUE|TAP TO REVEAL/.test(document.body.innerText) ? 2 : 0; })()"); if (!up && i > 2) break; if (up === 2) await P.p.touchscreen.tap(195, 760); await sleep(900); }
  for (let i = 0; i < 7 && (await hear(P)).btn !== 'all'; i++) { const at = await btn(); if (!at) break; await P.p.touchscreen.tap(at.x, at.y); await sleep(1200); }
  await sleep(1500); h = await hear(P); ok(h.btn === 'all' && h.songs.length === 0 && h.ctx !== 'running', `${T} MUTE: the button says off and nothing plays (${J(h)})`);
  await P.ev('window.__vis(true)'); await sleep(2000); await P.ev('window.__vis(false)'); await sleep(1500); await thumb(); await sleep(1500); h = await hear(P);
  ok(h.btn === 'all' && h.songs.length === 0 && h.ctx !== 'running', `${T} MUTE, after a lock: still nothing (${J(h)})`);
  for (let i = 0; i < 7 && (await hear(P)).btn !== 'on'; i++) { const at = await btn(); if (!at) break; await P.p.touchscreen.tap(at.x, at.y); await sleep(1200); }
  await thumb(); h = await until(P, loud, 8000); const own = h.songs[0];
  if (daily) await P.ev("import('/js/store.js').then(m => m.setState({ daily: null }))"); else await P.ev("import('/js/room.js').then(m => m.leaveRoom())");
  await P.waitFor(`!${S}.code && !${S}.daily`, 20_000); await sleep(6000); const L4 = await listen(P, 3000);   // (the city's station may be changing songs just then: a 4 s crossfade)
  if (process.env.EARS) for (let i = 0; i < 4; i++) { await sleep(5000); console.log('   ', T, 'left', J(await P.ev("import('/js/audio/engine.js').then(E => [window.__ears(E.getMusicBus()), window.__bufs(), E.soundingNow().songs])"))); }
  ok(L4.last.songs.length <= 2 && (own == null || daily || !L4.last.songs.includes(own)), `${T} LEAVE: the run's song is gone, one song at most (was ${own}, now ${J(L4.last)})`);
  if (P.errs.length) ok(false, `${T}: page errors ${P.errs.join(' | ').slice(0, 200)}`);
  await P.ctx.close();
}
const jobs = [...GAMES, ...DAILIES.map(d => `daily-${d}`)].filter(k => !ONLY.length || ONLY.includes(k));
await Promise.all(Array.from({ length: Number(opt('par', '3')) }, async () => { while (jobs.length) { const k = jobs.shift(); try { await story(k); } catch (e) { ok(false, `${k} stopped: ${e && e.message}`); } } }));
await browser.close();
const bad = results.filter(r => !r.ok).length;
console.log(`\n${results.length - bad} / ${results.length} OK`);
process.exit(bad ? 1 : 0);
