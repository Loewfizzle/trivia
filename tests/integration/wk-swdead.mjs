// THE BOOT HANG PASS — GROUP 1 #2 (the owner's /admin, Dec 10 9:04 pm: build cfbaa40, the service worker in control — EVERY stylesheet +
// /js/app.js "failed to load" at 214 ms, 1 request done: a FATAL module graph). Can today's sw.js fail EVERY file of a boot? Through THE LINE
// with production's headers + a build id on /api/time (kit/line-proxy.mjs), the worker registered by the test (localhost skips it):
//   D1 THE PINNED BUILD's CACHE GONE (iOS evicts Cache Storage): the page on A, its build cache deleted → a reload boots (the network's files)
//   D2 THE DEPLOY WHILE AWAY: A's cache gone + B live (A's own files are no more) → a reload boots on B
//   D3 A FETCH REJECTED: the boot's first 40 code requests dropped by the line — the worker's own copies answer → it boots; and with the
//      build's copies gone too → at most ONE reload (the watchdog's), then it boots
//   D4 THE DEPLOY LANDS INSIDE THE BOOT (the cfbaa40 shape): the page's navigation on C (its copies gone), D live from its first stylesheet — the page
//      can't answer the worker's "your build is gone?" yet (its listener is in a module still being fetched). BEFORE THIS PASS: silence =
//      refuse → every stylesheet + app.js Response.error() → FATAL. NOW: silence = the live files (what the page always answers) → it boots,
//      NO reload
//   node tests/integration/wk-swdead.mjs [--browser webkit|chromium] [--upstream http://localhost:5173]   (serve.mjs --emu + the emulators)
import { pathToFileURL } from 'node:url';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { startLine } from './kit/line-proxy.mjs';
import { guardUrl } from './kit/live-guard.mjs';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const UP = guardUrl(opt('upstream', 'http://localhost:5173'), 'wk-swdead');
const BROWSER = opt('browser', 'webkit');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const pw = await import(pathToFileURL(process.env.WK_PLAYWRIGHT || join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs')).href);
const PORT = BROWSER === 'webkit' ? 5185 : 5186;
const A = 'aaaa1111', B = 'bbbb2222', C = 'cccc3333', D = 'dddd4444';
const line = await startLine({ port: PORT, to: UP, rtt: 15, mbps: 100, prod: true, build: A });
const browser = await pw[BROWSER].launch(BROWSER === 'chromium' ? { executablePath: process.env.CHROME || 'C:/Users/benja/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe' } : {});
const results = [];
const ok = (c, what) => { results.push({ ok: !!c, what }); console.log(c ? 'OK  ' : 'FAIL', what); };
const slot = `sd${BROWSER[0]}${Date.now() % 10000}`;
// (`nobundle`: the module path — every iPhone's (WebKit never bundles), as wk-onebuild)
const URL0 = `http://localhost:${PORT}/?emu&slot=${slot}&when=2026-11-03T21:00&city=2&nobundle`;
const UPJS = '!!(window.__district && window.__district.harbor() && window.__district.harbor().shown)';

const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: BROWSER === 'webkit', hasTouch: true });
await ctx.addInitScript(s => {
  try { localStorage.setItem('nd:entered', '1'); localStorage.setItem('nd:byc', 'test'); localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: 'AVA', color: 'magenta', avatar: 'bolt' })); } catch { /* fine */ }
  if (navigator.serviceWorker) document.addEventListener('DOMContentLoaded', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); });
}, slot);
const p = await ctx.newPage();
const cons = [];
let navs = 0;
p.on('console', m => cons.push(`${m.type()}: ${m.text()}`));
p.on('pageerror', e => cons.push(`pageerror: ${e.message}`));
p.on('framenavigated', f => { if (f === p.mainFrame()) navs++; });
const waitFor = async (js, ms) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* navigating */ } await sleep(120); } return false; };
const sw = () => p.evaluate(() => new Promise(r => { const c = navigator.serviceWorker && navigator.serviceWorker.controller; if (!c) { r(null); return; } const on = e => { if (e.data && e.data.t === 'ns:sw-stats') { navigator.serviceWorker.removeEventListener('message', on); r(e.data); } }; navigator.serviceWorker.addEventListener('message', on); c.postMessage('ns:sw-stats'); setTimeout(() => r(null), 2000); })).catch(() => null);
const buildCaches = () => p.evaluate(() => caches.keys().then(k => k.filter(x => x.startsWith('na-b-')))).catch(() => []);
const dropCaches = which => p.evaluate(w => caches.keys().then(ks => Promise.all(ks.filter(k => w.includes(k)).map(k => caches.delete(k)))), which);
/** a boot: the reload, the city up, how many navigations it took, the boot's own record (a watchdog reload, a FATAL) */
async function boot(label, { reload = true } = {}) {
  const n0 = navs, c0 = cons.length;
  if (reload) await p.reload().catch(() => {});
  const up = await waitFor(UPJS, 60000);
  await sleep(800);
  const did = await p.evaluate(() => sessionStorage.getItem('ns:boot-did')).catch(() => null);
  const fatal = cons.slice(c0).filter(c => /FATAL|module graph failed|failed to link/i.test(c));
  return { up, navs: navs - n0, did, fatal, st: await sw() };
}

try {
  // ---- the page on build A, the worker in control, A's copies kept
  await p.goto(URL0);
  if (!await waitFor(UPJS, 60000)) throw new Error('the city never came up (cold)');
  if (!await waitFor('!!(navigator.serviceWorker && navigator.serviceWorker.controller)', 20000)) throw new Error('no worker in control');
  let r = await boot('A');
  ok(r.up && (r.st && r.st.build) === A, `the page on build A, the worker in control (its build ${r.st && r.st.build}, ${(await buildCaches()).join(', ')})`);

  // ---- D1 THE PINNED BUILD's CACHE GONE
  await dropCaches([`na-b-${A}`]);
  r = await boot('D1');
  ok(r.up && r.navs === 1 && !r.did && !r.fatal.length, `D1 THE PINNED BUILD's CACHE GONE: a reload boots on the network's files (${r.navs} navigation, watchdog ${r.did || 'none'}, ${r.st && r.st.net} network)`);

  // ---- D2 THE DEPLOY WHILE AWAY: B live, A's cache gone
  line.set({ build: B });
  await dropCaches([`na-b-${A}`]);
  r = await boot('D2');
  ok(r.up && r.navs === 1 && !r.did && !r.fatal.length && (r.st && r.st.build) === B, `D2 B LIVE, A's copies gone: a reload boots on B (${r.navs} navigation, the worker's build ${r.st && r.st.build}, watchdog ${r.did || 'none'})`);

  // ---- D3 A FETCH REJECTED — the build's own copies answer; with them gone too, at most ONE reload
  line.set({ fail: '^/(js|css)/', failN: 40 });
  r = await boot('D3a');
  ok(r.up && r.navs === 1 && !r.did, `D3 THE BOOT's FIRST 40 CODE REQUESTS DROPPED: the worker's copies of B answer — it boots (${r.navs} navigation, ${r.st && r.st.hits} copies, watchdog ${r.did || 'none'})`);
  await p.evaluate(() => sessionStorage.removeItem('ns:boot-did')).catch(() => {});
  line.set({ fail: '^/(js|css)/', failN: 40 });
  await dropCaches([`na-b-${B}`]);
  r = await boot('D3b');
  ok(r.up && r.navs <= 2, `… the copies gone too: it boots after at most ONE reload (${r.navs} navigation${r.navs === 1 ? '' : 's'}, watchdog ${r.did || 'none'})`);
  line.set({ fail: null });
  await p.evaluate(() => sessionStorage.removeItem('ns:boot-did')).catch(() => {});

  // ---- D4 THE DEPLOY LANDS INSIDE THE BOOT (the row's shape): the navigation on C, D live from the boot's first stylesheet
  line.set({ build: C });
  r = await boot('C');
  await p.evaluate(() => new Promise(res => { navigator.serviceWorker.controller.postMessage({ t: 'ns:test-live-fresh', ms: 0 }); setTimeout(res, 200); }));
  await dropCaches([`na-b-${C}`]);   // (misses: a copy in hand never asks the network — the row's boot went to the network for every file)
  line.set({ switchOn: { re: '^/css/', to: UP, rules: [], build: D } });
  const ref0 = (r.st && r.st.refused) || 0;
  r = await boot('D4');
  const ref1 = (r.st && r.st.refused) || 0;
  ok(r.up && r.navs === 1 && !r.did && !r.fatal.length && ref1 === ref0, `D4 A DEPLOY INSIDE THE BOOT (the page can't answer yet): it boots on the live files with NO reload (${r.navs} navigation, refused ${ref1 - ref0}, watchdog ${r.did || 'none'}${r.fatal.length ? `, ${r.fatal[0].slice(0, 120)}` : ''})`);
} catch (e) {
  ok(false, `the run: ${e.message}`);
} finally {
  await p.evaluate(() => navigator.serviceWorker && navigator.serviceWorker.controller && navigator.serviceWorker.controller.postMessage({ t: 'ns:test-live-fresh', ms: 3000 })).catch(() => {});
  await browser.close().catch(() => {});
  await line.close();
}
const bad = results.filter(x => !x.ok);
console.log(`wk-swdead (${BROWSER}): ${results.length - bad.length}/${results.length} passed`);
process.exit(bad.length ? 1 : 0);
