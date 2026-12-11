// THE SIDEWAYS DAILY A — THE RUN PATH end to end on the emulators (the REAL app: the dailies screen's run → js/games/sideways/daily-run.js → the
// REAL SIDEWAYS stage): a phone (Chromium, 390 × 844, touch) opens the daily; the stage's own test hand drives (`?swbot=` — a local emulator page
// only); START hands it the day's sealed seed; the page is HIDDEN mid-run for 4 s (THE PAUSE: PAUSED, the run stands — its hold `!` up at once),
// comes BACK (the way back's START — the server stamps it, the stage's 3 · 2 · 1 to its tick 0), drives on to its crash → the end card's corners =
// the phone's run = the SERVER's replay (the try's record + the day's score); the run's first leg is hidden in its 3 · 2 · 1 on a second try (back
// to the start line — the same try begins again). Shots at 390 to --shots.
//   DAILY_TEST=1 DAILY_TEST_OFF=sideways node scripts/serve.mjs <port> --emu   then   node tests/integration/e2e-sideways-daily.mjs "<browser>" [--base http://localhost:<port>] [--shots <dir>]
process.env.FIREBASE_DATABASE_EMULATOR_HOST ||= '127.0.0.1:9000';
process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.GCLOUD_PROJECT ||= 'demo-arcade';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { ref, val, fb } from '../../api/_lib/fb.js';
import { deleteApp } from 'firebase-admin/app';
import { streakDay } from '../../js/core/streak.js';
import { swScore } from '../../js/games/sideways/daily.js';

const argv = process.argv.slice(2);
const exe = argv[0];
const BASE = (i => (i < 0 ? 'http://localhost:5173' : argv[i + 1]))(argv.indexOf('--base'));
const SHOTS = (i => (i < 0 ? join(process.cwd(), 'shots-sideways-daily') : argv[i + 1]))(argv.indexOf('--shots'));
mkdirSync(SHOTS, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let bad = 0;
const ok = (c, what) => { if (!c) bad++; console.log(c ? 'OK  ' : 'FAIL', what); };
const day = streakDay(Date.now());
const RUN = 'window.__swDailyRun', ST = 'window.__swDailyStage';

const browser = await puppeteer.launch({ executablePath: exe, headless: true, args: ['--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errors = [];
try {
  const ctx = await browser.createBrowserContext(), p = await ctx.newPage();
  p.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|net::|permission|Failed to load resource|REFUSED/i.test(m.text())) errors.push(m.text()); });
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const slot = `swd${Date.now() % 100000}`;
  await p.evaluateOnNewDocument(s => { try { localStorage.setItem('nd:entered', '1'); localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: 'SWDAILY', color: 'cyan', avatar: 'bolt' })); localStorage.setItem('na:settings', JSON.stringify({ musicOff: true })); localStorage.setItem('ns:look', 'night'); } catch { /* fine */ } }, slot);
  await p.goto(guardUrl(`${BASE}/?emu&slot=${slot}&swbot=decent`, 'e2e-sideways-daily'));
  await p.waitForFunction(s => !document.getElementById('boot') && !!window.__arcade && !!(JSON.parse(localStorage.getItem(`na:${s}:me`) || 'null') || {}).pid, { timeout: 60000 }, slot);
  const pid = await p.evaluate(s => JSON.parse(localStorage.getItem(`na:${s}:me`)).pid, slot);
  await ref(`ppriv/${pid}/at`).set(Date.now() - 30 * 86_400_000);   // (a member of a month — the day COUNTS)
  const setVis = hidden => p.evaluate(h => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); }, hidden);
  const waitFor = async (js, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* navigating */ } await sleep(60); } return false; };
  const tickNow = () => p.evaluate(`${ST}.run().car.t`);

  // the daily's run (the dailies screen's own opener) — the stage's test hand starts the try by itself (START → the sealed seed)
  await p.evaluate(() => import('/js/store.js').then(m => m.setState({ daily: { v: 'run', id: 'sideways' } })));
  ok(await waitFor(`!!${RUN} && !!${ST} && !!document.querySelector('.dy-run .sw-game canvas')`, 60000), 'the daily run opened on the real stage');
  ok(await waitFor(`${RUN}.state() === 'live' && ${ST}.state() === 'run' && ${ST}.run().car.t > 360`, 60000), `START → the run drives (tick ${await tickNow().catch(() => '?')})`);
  const leg0 = await p.evaluate(`${RUN}.leg()`);
  ok(!!leg0 && /^dly\/sideways\/d\d{8}\/w\/[^/]+\/0$/.test(leg0.path), `the try's node: ${leg0 && leg0.path}`);
  await p.screenshot({ path: join(SHOTS, 'night-390-run.png') });
  // THE PAUSE: hidden mid-run → PAUSED, the run stands, its hold up at once
  await setVis(true);
  ok(await waitFor(`${ST}.state() === 'held'`, 5000), 'hidden → PAUSED');
  const holdT = await p.evaluate(`${ST}.holdTicks()[0]`);
  ok(await waitFor(`${RUN}.state() === 'held' && ${RUN}.leg().pl === 2`, 3000), 'the daily held the try — a pause spent');
  await sleep(4000);
  ok((await tickNow()) === holdT, `the run stood at its hold (tick ${holdT})`);
  await setVis(false);
  ok(await waitFor(`${ST}.state() === 'run' && ${ST}.run().car.t > ${holdT + 30}`, 20000), 'back → the way back stamped, 3 · 2 · 1, the run goes on');
  const node = await val(leg0.path);
  ok(node && node.h && node.h[0] > 0, 'the way back stamped by the server on the node');
  await p.screenshot({ path: join(SHOTS, 'night-390-after-pause.png') });
  // the crash → the end card
  ok(await waitFor("(() => { const c = document.querySelector('.dy-run .dy-sw-end'); return !!c && c.dataset.corners != null && !/SCORING/.test(c.textContent); })()", 300000), 'the crash → the end card');
  const res = await p.evaluate(`(() => { const r = ${ST}.result(); return r ? { c: r.corners, p: r.perfects } : null; })()`);
  const cardC = Number(await p.evaluate("document.querySelector('.dy-run .dy-sw-end').dataset.corners"));
  const rec = await val(`dly/sideways/${day}/p/${pid}`), dayS = await val(`dly/sideways/${day}/r/${pid}`);
  ok(!!res && cardC === res.c, `the end card's corners = the phone's run (${cardC} / ${res && res.c})`);
  ok(!!rec && rec.t[0].c === res.c && rec.t[0].p === res.p && rec.t[0].h === 1, `the SERVER's replay = the phone's (${rec && rec.t[0].c} corners, ${rec && rec.t[0].p} PERFECT, ${rec && rec.t[0].h} hold)`);
  ok(dayS === swScore(res.c, res.p), `the day's score = the phone's (${dayS})`);
  await p.screenshot({ path: join(SHOTS, 'night-390-end.png') });
  // TRY AGAIN — hidden in its first 3 · 2 · 1 (nothing played): back to the start line; the same try begins again on the next START
  await p.evaluate(() => { const b = document.querySelector('.dy-run .dy-sw-again'); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); b.click(); });
  await waitFor(`${ST}.state() === 'ready'`, 10000);
  await p.evaluate(`${ST}.start()`);
  ok(await waitFor(`${RUN}.state() === 'live' && (${ST}.state() === 'go' || (${ST}.state() === 'run' && ${ST}.run().car.t === 0))`, 30000), 'TRY AGAIN → try 2 starting');
  await setVis(true);
  ok(await waitFor(`${ST}.state() === 'ready' && ${RUN}.state() === 'idle'`, 5000), 'hidden in the 3 · 2 · 1 → back to the start line');
  await setVis(false);
  await p.evaluate(`${ST}.start()`);
  ok(await waitFor(`${RUN}.state() === 'live' && ${ST}.state() === 'run' && ${ST}.run().car.t > 60`, 30000), 'the same try begins again');
  const r2 = await val(`dly/sideways/${day}/p/${pid}`);
  ok(r2 && r2.n === 2 && !r2.t[1].e && !(r2.t[1].h), 'still try 2 — nothing spent');
  ok(!errors.length, `no page errors${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
} finally {
  await browser.close().catch(() => {});
  await deleteApp(fb().app).catch(() => {});
}
console.log(bad ? `\n${bad} FAILED` : '\nALL OK');
process.exit(bad ? 1 : 0);
