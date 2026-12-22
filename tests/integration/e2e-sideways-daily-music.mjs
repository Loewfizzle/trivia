// THE SIDEWAYS DAILY — ONE SONG (THE CARDS PASS, Dec 18 — docs/sideways.md "THE DAILY'S MUSIC"; the owner heard two songs at once playing the
// daily from the city with the music ON): the daily's row carries `ownMusic` (js/config.js — as THE DROP's), so app.js#musicFor rests the
// console's music for the whole try (the run AND its end card) while the stage plays the game's own driving song; leaving the daily brings the
// city's music back ONCE. A phone (Chromium, 390 × 844, touch), the site's music ON (the autoplay gate opened for the headless browser):
//   1. the city: its music sounds (the check can hear a voice at all)
//   2. the try (the test hand — `?swbot=first` — a first-timer's hands: a short try): the game's song plays, NO console voice, no synced station riding
//   3. the end card: still the game's song alone (END_LEVEL), no console voice
//   4. DAILIES (the end card's link) → the daily screen: the game's song stopped, the city's music back — exactly ONE music voice
//   DAILY_TEST=1 DAILY_TEST_OFF=sideways node scripts/serve.mjs <port> --emu   then   node tests/integration/e2e-sideways-daily-music.mjs "<browser>" [--base http://localhost:<port>]
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { ref, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { noticeSeen } from './kit/notice-seen.mjs';
import { planned } from './kit/planned.mjs';

const argv = process.argv.slice(2);
const exe = argv[0];
const BASE = (i => (i < 0 ? 'http://localhost:5173' : argv[i + 1]))(argv.indexOf('--base'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
let bad = 0;
let made = 0;
const ok = (c, what) => { made++; if (!c) bad++; console.log(c ? 'OK  ' : 'FAIL', what); };
planned('e2e-sideways-daily-music', 21, () => made);   // (THE PLANNED COUNT: an end before it = a FAILURE — kit/planned.mjs)
const RUN = 'window.__swDailyRun', ST = 'window.__swDailyStage';

const browser = await puppeteer.launch({ executablePath: exe, headless: true, args: ['--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const errors = [];
try {
  const ctx = await browser.createBrowserContext(), p = await noticeSeen(await ctx.newPage());
  p.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|net::|permission|Failed to load resource|REFUSED/i.test(m.text())) errors.push(m.text()); });
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const slot = `swm${Date.now() % 100000}`;
  // (the music ON — the site's default; the how-to already seen on this phone: the try starts at OK)
  await p.evaluateOnNewDocument(s => { try { localStorage.setItem('nd:entered', '1'); localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: 'SWMUSIC', color: 'cyan', avatar: 'bolt' })); localStorage.setItem('ns:look', 'night'); } catch { /* fine */ } }, slot);
  await p.goto(guardUrl(`${BASE}/?emu&slot=${slot}&swbot=first`, 'e2e-sideways-daily-music'));
  await p.waitForFunction(s => !document.getElementById('boot') && !!window.__arcade && !!(JSON.parse(localStorage.getItem(`na:${s}:me`) || 'null') || {}).pid, { timeout: 60000 }, slot);
  const pid = await p.evaluate(s => JSON.parse(localStorage.getItem(`na:${s}:me`)).pid, slot);
  await ref(`ppriv/${pid}/at`).set(Date.now() - 30 * 86_400_000);
  const waitFor = async (js, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* navigating */ } await sleep(80); } return false; };
  // every music voice the page can make (window.__voices — installed below): the console's (music.js — its audible voices) · the city's synced
  // STATION (party-music.js — a slot of its player sounding: started, not paused, its gain up) · the game's own song (the stage's drive, kept
  // past the run in window.__swDrive)
  await p.evaluate(() => { window.__voices = () => {
    const a = window.__arcade, m = a.musicDebug(), pm = a.partyMusicDebug ? a.partyMusicDebug() : null;
    const con = m.voices.filter(v => v.gain > 0.05 && !v.paused).map(v => v.id);
    const sl = pm && pm.player ? (pm.player.slots || []).filter(x => !x.paused && x.t >= 0) : [], st = sl.some(x => x.gain > 0.05);
    const full = sl.some(x => x.gain >= 0.95);   // (the station at its full level — no fade in flight)
    const S = window.__swDailyStage; if (S && S.drive) window.__swDrive = S.drive;
    const d = window.__swDrive ? window.__swDrive.state() : null, drive = !!(d && d.playing && d.level > 0.02);
    return { con, station: st, full, drive, mode: d ? d.mode : '', song: d ? d.name : '', n: con.length + (st ? 1 : 0) + (drive ? 1 : 0) };
  }; });
  const voices = () => p.evaluate(() => window.__voices());
  /** the voices sampled every 100 ms over `ms` → { max, min, last } — a second song for even one sample is caught */
  const span = async ms => { let max = 0, min = 9, last = null; const end = Date.now() + ms; while (Date.now() < end) { last = await voices(); max = Math.max(max, last.n); min = Math.min(min, last.n); await sleep(100); } return { max, min, last }; };
  const cityOn = '(() => { const v = window.__voices(); return v.con.length + (v.station ? 1 : 0) > 0; })()';
  // (SETTLED: the city's station alone at its full level — the boot's crossfade (the console's mood song out, the synced station in) has a
  //  moment where BOTH sit under the probe's threshold: measured from the settled music, never across that fade)
  const citySettled = '(() => { const v = window.__voices(); return v.full && !v.con.length && !v.drive; })()';
  // (THE BUG HUNT, Dec 21 — a red one run in a few: a song joined MID-WAY reads "full" for the ~50 ms before it starts (a gain node says its own 1 until its
  //  first scheduled value — synced-songs.js#now guards the same trap), then 0, then its 1.2 s fade-in: the span began inside it. Full = full TWICE, 250 ms apart)
  const waitSettled = async ms => { const end = Date.now() + ms; while (Date.now() < end) { if (!(await waitFor(citySettled, end - Date.now()))) return false; await sleep(250); if (await p.evaluate(citySettled)) return true; } return false; };
  // 1. the city: one tap (the audio unlocked) → its music sounds
  await p.touchscreen.tap(195, 420);
  ok(await waitFor(cityOn, 30000), 'THE CITY: its music sounds (the check hears a voice)');
  ok(await waitSettled(20000), 'THE CITY: its station settled at its full level');
  const v0 = await span(3000);
  ok(v0.max === 1 && v0.min === 1, `THE CITY: one music voice over 3 s (${JSON.stringify(v0)})`);

  // 2. the try: the game's own song alone
  await p.evaluate(() => import('/js/store.js').then(m => m.setState({ daily: { v: 'run', id: 'sideways' } })));
  ok(await waitFor(`!!${RUN} && !!${ST} && !!document.querySelector('.dy-run .sw-game canvas')`, 60000), 'the daily run opened on the real stage');
  // (the game's song is DECODED at a quiet moment only — never while the car drives (drive-music.js): a try started the instant the stage
  //  loads drives silent until its end. The first visit's HOW-TO is that moment here — OK once the song is decoded, as a player reading it)
  ok(await waitFor("!!document.querySelector('.dy-run .dy-sw-how .dy-sw-ok')", 20000), 'the first visit: THE HOW-TO');
  ok(await waitFor(`!!(${ST}.drive && ${ST}.drive.state().decoded)`, 30000), 'the game\'s song decoded under the how-to (a quiet moment)');
  const vh = await span(2000);
  ok(vh.max <= 1, `THE HOW-TO: never two songs (${JSON.stringify(vh)})`);
  await p.tap('.dy-run .dy-sw-ok');
  ok(await waitFor(`${RUN}.state() === 'live' && ${ST}.state() === 'run' && ${ST}.run().car.t > 240`, 60000), 'START → the try drives');
  ok(await waitFor('(() => { const v = window.__voices(); return v.drive && v.mode === "run"; })()', 30000), 'the game\'s own song plays (its run level)');
  await sleep(1500);   // (the city's fade-out has had its time)
  const v1 = await span(4000);
  ok(v1.last.drive && !v1.last.con.length && !v1.last.station, `THE TRY: the game's song ALONE (${JSON.stringify(v1.last)})`);
  ok(v1.max === 1 && v1.min === 1, `THE TRY: exactly ONE music voice over 4 s (${v1.min} … ${v1.max})`);
  ok(await p.evaluate(() => window.__arcade.musicDebug().desired == null), 'the console wants no song during the try (musicFor → null)');

  // 3. the end card (the test hand crashes): still the game's song alone, at its end level
  ok(await waitFor("!!document.querySelector('.dy-run .dy-sw-end')", 120000), 'the try ended → the end card');
  await sleep(1500);
  const v2 = await span(3000);
  ok(!v2.last.con.length && !v2.last.station && v2.max === 1 && v2.min === 1 && v2.last.mode === 'end', `THE END CARD: the game's song alone at its end level (${JSON.stringify(v2)})`);

  // 4. DAILIES → the daily screen: the game's song stopped, the city's music back ONCE
  await p.evaluate(() => import('/js/store.js').then(m => m.setState({ daily: { v: 'screen', tab: 'today' } })));
  ok(await waitFor("!document.querySelector('.dy-run')", 10000), 'DAILIES → the run left');
  ok(await waitFor(cityOn, 20000), 'the city\'s music came back');
  ok(await waitSettled(20000), '… settled at its full level');
  await sleep(2500);   // (a crossfade done — a second voice would still be up)
  const v3 = await span(3000);
  ok(!v3.last.drive, `the game's song stopped with the run (${JSON.stringify(v3.last)})`);
  ok(v3.max === 1 && v3.min === 1, `AFTER: exactly ONE music voice — the city's — over 3 s (${JSON.stringify(v3)})`);
  // the music never stuck off: the daily screen closed → the city keeps playing
  await p.evaluate(() => import('/js/store.js').then(m => m.setState({ daily: null })));
  await sleep(2000);
  const v4 = await span(3000);
  ok(v4.max === 1 && v4.min === 1, `BACK IN THE CITY: one music voice over 3 s (${v4.min} … ${v4.max})`);
  ok(!errors.length, `no page errors${errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''}`);
} catch (e) { bad++; console.log('FAIL', e && e.stack || e); }
finally {
  await browser.close();
  await deleteApp(fb().app).catch(() => {});
}
console.log(bad ? `\n${bad} FAILED` : '\nALL OK');
process.exit(bad ? 1 : 0);
