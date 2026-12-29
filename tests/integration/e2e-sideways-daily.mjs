// THE SIDEWAYS DAILY A — THE RUN PATH end to end on the emulators (the REAL app: the dailies screen's run → js/games/sideways/daily-run.js → the
// REAL SIDEWAYS stage): a phone (Chromium, 390 × 844, touch) opens the daily; the stage's own test hand drives (`?swbot=` — a local emulator page
// only); START hands it the day's sealed seed; the page is HIDDEN mid-run for 4 s (THE PAUSE: PAUSED, the run stands — its hold `!` up at once),
// comes BACK (the way back's START — the server stamps it, the stage's 3 · 2 · 1 to its tick 0), drives on to its crash → the end card's corners =
// the phone's run = the SERVER's replay (the try's record + the day's score); the run's first leg is hidden in its 3 · 2 · 1 on a second try (back
// to the start line — the same try begins again). Shots at 390 to --shots.
// SIDEWAYS DAILY B: the first visit = THE HOW-TO over a BLOCKED stage (no try starts under it — not even the test hand's) → OK = START · the end
// card (SIDEWAYS' own: DAILY · TRY 1 OF 3, the server's corners, ONE stat line, YOUR BEST TODAY, PLAY AGAIN · SHARE · DAILIES) · PLAY AGAIN → try 2.
//   DAILY_TEST=1 DAILY_TEST_OFF=sideways node scripts/serve.mjs <port> --emu   then   node tests/integration/e2e-sideways-daily.mjs "<browser>" [--base http://localhost:<port>] [--shots <dir>]
//   [--look day|night] (the game look — night by default) · [--fps] (DAILY B — THE 60 FPS GATE: the page's own frames (requestAnimationFrame) over the
//   whole first try — START to the crash, the pause + its way back included — p50 / p95 / frames over 20 ms; the daily never passes the page's query
//   to the stage, so the stage's `?fps=2` line is not used)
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
import { noticeSeen } from './kit/notice-seen.mjs';
import { planned } from './kit/planned.mjs';

const argv = process.argv.slice(2);
const exe = argv[0];
const BASE = (i => (i < 0 ? 'http://localhost:5173' : argv[i + 1]))(argv.indexOf('--base'));
const SHOTS = (i => (i < 0 ? join(process.cwd(), 'shots-sideways-daily') : argv[i + 1]))(argv.indexOf('--shots'));
const LOOK = (i => (i < 0 ? 'night' : argv[i + 1] === 'day' ? 'day' : 'night'))(argv.indexOf('--look')), FPS = argv.includes('--fps');
mkdirSync(SHOTS, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let bad = 0;
let made = 0;
const ok = (c, what) => { made++; if (!c) bad++; console.log(c ? 'OK  ' : 'FAIL', what); };
planned('e2e-sideways-daily', 32, () => made);   // (THE PLANNED COUNT: an end before it = a FAILURE — kit/planned.mjs)
const day = streakDay(Date.now());
const RUN = 'window.__swDailyRun', ST = 'window.__swDailyStage';

const browser = await puppeteer.launch({ executablePath: exe, headless: true, args: ['--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errors = [];
try {
  const ctx = await browser.createBrowserContext(), p = await noticeSeen(await ctx.newPage());
  p.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|net::|permission|Failed to load resource|REFUSED/i.test(m.text())) errors.push(m.text()); });
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const slot = `swd${Date.now() % 100000}`;
  await p.evaluateOnNewDocument((s, L) => { try { localStorage.setItem('nd:entered', '1'); localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: 'SWDAILY', color: 'cyan', avatar: 'bolt' })); localStorage.setItem('na:settings', JSON.stringify({ musicOff: true })); localStorage.setItem('ns:look', L); } catch { /* fine */ } }, slot, LOOK);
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
  // THE HOW-TO (DAILY B — a first visit on this phone, the profile never shown it): up over the stage; NOTHING starts under it
  ok(await waitFor("!!document.querySelector('.dy-run .dy-sw-how .dy-sw-ok')", 20000), 'the first visit: THE HOW-TO (HOLD THE SIDE YOU TURN TO + OK)');
  ok(/HOLD THE SIDE YOU TURN TO/.test(await p.evaluate("document.querySelector('.dy-sw-how').textContent")), 'its line');
  // (DAILY B POLISH: the stage's own title words — HOLD TO DRIFT — never show through under the card)
  ok((await p.evaluate("(() => { const e = document.querySelector('.dy-run .sw-hint'); return !e || e.hidden || getComputedStyle(e).visibility === 'hidden' || getComputedStyle(e).display === 'none'; })()")), 'the stage\'s title words hidden under the how-to');
  // (U8: the very first warm-up takes about 2 s on a busy PC: first wait until the stage IS ready, then give it 2.5 s in which nothing may start)
  await waitFor(`${ST}.state() === 'ready'`, 20000); await sleep(2500);
  ok((await p.evaluate(`${RUN}.state()`)) === 'idle' && (await p.evaluate(`${ST}.state()`)) === 'ready' && !(await val(`dly/sideways/${day}/p/${pid}`)), 'the try waits for OK (no START — not even the test hand\'s)');
  await p.screenshot({ path: join(SHOTS, `${LOOK}-390-howto.png`) });
  ok((await p.evaluate("localStorage.getItem('sw:dvisits')")) === '1', 'one visit counted on this phone');
  // (THE 60 FPS GATE: every frame from the tap that starts the try — paused while the page is hidden: the hidden seconds are no frames)
  if (FPS) await p.evaluate(() => { const D = (window.__fpsD = []); let last = 0; const f = t => { if (window.__fpsStop) return; if (last && document.visibilityState === 'visible') D.push(t - last); last = document.visibilityState === 'visible' ? t : 0; requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await p.tap('.dy-run .dy-sw-ok');
  ok(await waitFor("!document.querySelector('.dy-sw-how')", 5000), 'OK → the how-to gone');
  ok(await waitFor(`${RUN}.state() === 'live' && ${ST}.state() === 'run' && ${ST}.run().car.t > 360`, 60000), `START → the run drives (tick ${await tickNow().catch(() => '?')})`);
  const leg0 = await p.evaluate(`${RUN}.leg()`);
  ok(!!leg0 && /^dly\/sideways\/d\d{8}\/w\/[^/]+\/0$/.test(leg0.path), `the try's node: ${leg0 && leg0.path}`);
  await p.screenshot({ path: join(SHOTS, `${LOOK}-390-run.png`) });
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
  await p.screenshot({ path: join(SHOTS, `${LOOK}-390-after-pause.png`) });
  // the crash → the end card
  ok(await waitFor("(() => { const c = document.querySelector('.dy-run .dy-sw-end'); return !!c && c.dataset.corners != null && !/SCORING/.test(c.textContent); })()", 300000), 'the crash → the end card');
  const res = await p.evaluate(`(() => { const r = ${ST}.result(); return r ? { c: r.corners, p: r.perfects } : null; })()`);
  const cardC = Number(await p.evaluate("document.querySelector('.dy-run .dy-sw-end').dataset.corners"));
  const rec = await val(`dly/sideways/${day}/p/${pid}`), dayS = await val(`dly/sideways/${day}/r/${pid}`);
  ok(!!res && cardC === res.c, `the end card's corners = the phone's run (${cardC} / ${res && res.c})`);
  ok(!!rec && rec.t[0].c === res.c && rec.t[0].p === res.p && rec.t[0].hn === 1, `the SERVER's replay = the phone's (${rec && rec.t[0].c} corners, ${rec && rec.t[0].p} PERFECT, ${rec && rec.t[0].hn} hold)`);
  ok(!!rec && rec.t[0].h && rec.t[0].h[0] > 0, 'the closed try keeps its way back (DAILY B — the stamps never overwritten)');
  // DAILY B — THE END CARD (SIDEWAYS' own): the try, the server's corners big, ONE stat line, YOUR BEST TODAY, the bar + the links
  const card = await p.evaluate(() => { const c = document.querySelector('.dy-run .dy-sw-end'), t = s => (c.querySelector(s) || {}).textContent || ''; return { mode: t('.sw-ec-mode'), n: t('.sw-ec-n'), stat: t('.sw-ec-pf'), best: t('.sw-ec-best'), bar: t('.dy-sw-again .final-bar-t'), sub: t('.dy-sw-again .final-bar-s'), links: [...c.querySelectorAll('.sw-ec-link')].map(b => b.textContent) }; });
  ok(card.mode === 'DAILY · TRY 1 OF 3' && card.n === String(res.c), `the card: ${card.mode} · ${card.n}`);
  ok(new RegExp(`^${res.p} PERFECT( · \\d+ COPS? ESCAPED)?$`).test(card.stat) && rec.t[0].ce >= 0, `ONE stat line: ${card.stat} (${rec.t[0].ce} escaped on the server)`);
  ok(card.best === `YOUR BEST TODAY · ${res.c} ${res.c === 1 ? 'CORNER' : 'CORNERS'}`, `${card.best}`);
  ok(card.bar === 'PLAY AGAIN' && card.sub === 'TRY 2 OF 3 · 2 TRIES LEFT' && card.links.join() === 'SHARE,DAILIES', `the bar + links: ${card.bar} · ${card.sub} · ${card.links}`);
  ok(dayS === swScore(res.c, res.p), `the day's score = the phone's (${dayS})`);
  // (DAILY B POLISH: the run's own HUD score off under the card — the number shows ONCE, the card's — the console end screen's way)
  ok(await waitFor(`${ST}.hudRec[0] === 0`, 3000), 'the run\'s HUD score off under the end card');
  // (DAILY B POLISH: the review shot after the card's own entrance (dy-hr-in, 0.22 s opacity) — shot mid-fade, the scene read far brighter
  //  through the veil than the card ever shows it)
  ok(await waitFor("document.querySelector('.dy-run .dy-sw-end').getAnimations().every(a => a.playState === 'finished') && getComputedStyle(document.querySelector('.dy-run .dy-sw-end')).opacity === '1'", 5000), 'the end card fully in (its entrance done)');
  await p.screenshot({ path: join(SHOTS, `${LOOK}-390-end.png`) });
  if (FPS) {
    // THE 60 FPS GATE (DAILY B — Group 4): the stage's own line over the first try (the dip, the 3 · 2 · 1, the drive, the pause + its way back, the crash)
    const F = await p.evaluate(() => { window.__fpsStop = true; const d = (window.__fpsD || []).slice(1).sort((a, b) => a - b), q = k => d[Math.min(d.length - 1, Math.floor(d.length * k))] || 0; return { n: d.length, p50: q(0.5), p95: q(0.95), p99: q(0.99), over: d.filter(x => x > 20).length, avg: d.reduce((a, b) => a + b, 0) / Math.max(1, d.length) }; });
    console.log(`FPS (${LOOK}): ${F.n} frames · ${(1000 / F.avg).toFixed(1)} fps avg · p50 ${F.p50.toFixed(1)} · p95 ${F.p95.toFixed(1)} · p99 ${F.p99.toFixed(1)} ms · ${F.over} over 20 ms`);
    ok(F.n > 600 && F.p50 <= 17.5 && F.p95 <= 20 && F.over <= F.n * 0.01, `THE 60 FPS GATE (${LOOK}): ${F.n} frames, p50 ${F.p50.toFixed(1)} / p95 ${F.p95.toFixed(1)} ms, ${F.over} over 20 ms`);
  }
  // TRY AGAIN — hidden in its first 3 · 2 · 1 (nothing played): back to the start line; the same try begins again on the next START
  await p.evaluate(() => { const b = document.querySelector('.dy-run .dy-sw-again'); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); b.click(); });
  await waitFor(`${ST}.state() === 'ready'`, 10000);
  await p.evaluate(`${ST}.start()`);
  ok(await waitFor(`${RUN}.state() === 'live' && (${ST}.state() === 'go' || (${ST}.state() === 'run' && ${ST}.run().car.t === 0))`, 30000), 'PLAY AGAIN → try 2 starting');
  ok(!(await p.evaluate("!!document.querySelector('.dy-sw-how')")), 'no how-to on PLAY AGAIN (the same visit)');
  ok(await waitFor(`${ST}.hudRec[0] === 1`, 5000), 'PLAY AGAIN → the HUD back on for try 2');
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
