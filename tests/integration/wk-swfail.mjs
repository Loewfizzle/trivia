// THE SAY CHEESE PASS — GROUP 2 (the owner's /admin, Dec 14 12:17 AM ET: iPhone Safari, build 338306b, THE WORKER IN CONTROL, ONE OTHER TAB
// OPEN, online — every one of the 306 boot modulepreloads "failed to load" at 140 ms while /css/base.css arrived in 84 ms; FATAL the module
// graph; NO DEPLOY IN FLIGHT). Through THE LINE with production's headers + a build id (kit/line-proxy.mjs), the worker registered by the test,
// in WebKit (Safari's engine) or Chromium, each of the entry's suspects — against today's sw.js or (--sw old) the worker build 338306b served:
//   E1 THE PINNED BUILD's CACHE PARTLY GONE (iOS evicts — the code copies gone, the sheets kept) → a reload boots
//   E2 + A SECOND TAB on the same build, open beside it → a reload boots
//   E3 A SECOND TAB ON AN OLDER BUILD (pinned to it, its copies kept) while this tab boots on the live one → boots
//   E4 A WORKER UPDATE CLAIMS THE BOOTING PAGE (a new sw.js: the old worker answers the HTML, the new one skipWaiting + clients.claim()s
//      the page mid-boot, with the second tab open) → boots
//   E5 A COLD APP START after a long idle: the browser closed + opened again on the same profile (the worker cold, its memory empty — only its
//      META pins), two tabs restored at once → both boot
//   E6 THE WORKER's OWN FETCH FAILS AT ONCE while the line works (iOS's cold radio: "Load failed" before the network process is up) — the
//      first 3 network tries of every code file, the copies gone → boots
//   E7 THE QUESTION NOBODY ANSWERS (the 338306b worker's own fast refusal): the page's build gone (a deploy inside the boot — THE BOOT HANG
//      PASS's D4) AND the worker's clients.get() finds no client for the page → every file refused at once — the row's exact shape on the
//      old worker (every preload failed tens of ms after it was asked); today's: the live files
//   E8 THE COLD RADIO: a phone back from a long idle — the network refuses at once for its first ~0.7 s (the sheets from their copies, the
//      code copies evicted): before this pass the worker gave a file two tries 250 ms apart, then Response.error() — every module failed,
//      FATAL, the watchdog's reload; now a miss waits for the network (patient tries, then the plain request) — never a failure while it comes
//   E9 THE PAGE SAYS NO: a booted page asked "your build is gone?" for a lazy chunk after a deploy answers NO → before this pass the worker
//      answered Response.error() (the import failed); now the network's file (the page still told) — A FILE IS NEVER REFUSED
//   (--sw head = the worker this pass started from, git's HEAD; --sw old = 338306b's; default = the working tree's)
// Each case: the city up, how many navigations it took (1 = no watchdog reload), the files the page saw fail, the worker's refused count.
//   node tests/integration/wk-swfail.mjs [--browser webkit|chromium] [--sw old|new] [--only E1,E2,…] [--upstream http://localhost:5173]
import { pathToFileURL } from 'node:url';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { startLine } from './kit/line-proxy.mjs';
import { guardUrl } from './kit/live-guard.mjs';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const UP = guardUrl(opt('upstream', 'http://localhost:5173'), 'wk-swfail');
const BROWSER = opt('browser', 'webkit'), SW = opt('sw', 'new');
const ONLY = (opt('only', 'E1,E2,E3,E4,E6,E7,E8,E9,E5')).split(',');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const pw = await import(pathToFileURL(process.env.WK_PLAYWRIGHT || join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs')).href);
const PORT = BROWSER === 'webkit' ? 5188 : 5189;
const A = 'aaaa5551', B = 'bbbb5552', C = 'cccc5553', D = 'dddd5554';
const CUR = readFileSync(new URL('../../sw.js', import.meta.url), 'utf8');
// (--sw old: the worker the row's phone ran — sw.js as build 338306b served it, word for word from git)
//  (--sw head: the worker this pass STARTED from — git's HEAD before the fix is committed)
const REF = { old: '338306bb', head: 'HEAD' }[SW] || null;
const OLD = REF ? execFileSync('git', ['show', `${REF}:sw.js`], { cwd: new URL('../..', import.meta.url), encoding: 'utf8', maxBuffer: 8e6 }) : null;
const swRule = (to, n = -1) => ({ re: '^/sw\\.js$', from: CUR, to, n });
const base = () => (OLD ? [swRule(OLD)] : []);
const line = await startLine({ port: PORT, to: UP, rtt: 15, mbps: 100, prod: true, build: A });
line.set({ rules: base() });
const results = [];
const ok = (c, what) => { results.push({ ok: !!c, what }); console.log(c ? 'OK  ' : 'FAIL', what); };
const slot = `sf${BROWSER[0]}${Date.now() % 10000}`;
const URL0 = `http://localhost:${PORT}/?emu&slot=${slot}&when=2026-11-03T21:00&city=2&nobundle`;
const UPJS = '!!(window.__district && window.__district.harbor() && window.__district.harbor().shown)';
const exe = BROWSER === 'chromium' ? { executablePath: process.env.CHROME || 'C:/Users/benja/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe' } : {};
const CTX = { viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, isMobile: BROWSER === 'webkit', hasTouch: true };
const INIT = s => {
  try { localStorage.setItem('nd:entered', '1'); localStorage.setItem('nd:byc', 'test'); localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: 'AVA', color: 'magenta', avatar: 'bolt' })); } catch { /* fine */ }
  if (navigator.serviceWorker) document.addEventListener('DOMContentLoaded', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); });
};

const waitFor = async (p, js, ms) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* navigating */ } await sleep(120); } return false; };
const sw = p => p.evaluate(() => new Promise(r => { const c = navigator.serviceWorker && navigator.serviceWorker.controller; if (!c) { r(null); return; } const on = e => { if (e.data && e.data.t === 'ns:sw-stats') { navigator.serviceWorker.removeEventListener('message', on); r(e.data); } }; navigator.serviceWorker.addEventListener('message', on); c.postMessage('ns:sw-stats'); setTimeout(() => r(null), 2000); })).catch(() => null);
const dropKeys = (p, re) => p.evaluate(rx => caches.keys().then(async ks => { let n = 0; const R = new RegExp(rx); for (const k of ks.filter(x => x.startsWith('na-b-'))) { const c = await caches.open(k); for (const q of await c.keys()) if (R.test(new URL(q.url).pathname)) { await c.delete(q); n++; } } return n; }), re);
const dropCaches = p => p.evaluate(() => caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('na-b-')).map(k => caches.delete(k)))));
/** watch a page: its main-frame navigations + every boot error it noted */
function watch(p) {
  const w = { navs: 0, cons: [] };
  p.on('framenavigated', f => { if (f === p.mainFrame()) w.navs++; });
  p.on('console', m => w.cons.push(`${m.type()}: ${m.text()}`));
  return w;
}
/** a boot measured: reload (or a fresh goto), the city up, navigations taken, the boot's own failed files, FATAL, the worker's refused */
async function boot(p, w, { goto = false, ms = 60000 } = {}) {
  const n0 = w.navs, c0 = w.cons.length, r0 = ((await sw(p)) || {}).refused || 0;
  await p.evaluate(() => { try { sessionStorage.removeItem('ns:boot-did'); sessionStorage.removeItem('ns:boot-re'); } catch { /* fine */ } }).catch(() => {});
  if (goto) await p.goto(URL0).catch(() => {}); else await p.reload().catch(() => {});
  const up = await waitFor(p, UPJS, ms);
  await sleep(600);
  const did = await p.evaluate(() => sessionStorage.getItem('ns:boot-did')).catch(() => null);
  const errs = await p.evaluate(() => (window.__boot && window.__boot.errors ? window.__boot.errors() : [])).catch(() => []);
  const st = await sw(p);
  const failed = (did || '').split('failed to load').length - 1 + errs.filter(e => /failed to load/.test(e)).length;
  const fatal = w.cons.slice(c0).filter(c => /FATAL|module graph failed/i.test(c)).length + (/FATAL/.test(did || '') ? 1 : 0);
  return { up, navs: w.navs - n0, did, failed, fatal, refused: ((st && st.refused) || 0) - r0, st };
}
const line1 = (r, what) => `${what} (${r.navs} navigation${r.navs === 1 ? '' : 's'}, ${r.failed} files failed, refused ${r.refused}, watchdog ${r.did ? r.did.slice(0, 140) : 'none'})`;
const clean = r => r.up && r.navs === 1 && !r.did && !r.fatal && r.refused === 0;

let browser = await pw[BROWSER].launch(exe);
let ctx = await browser.newContext(CTX);
await ctx.addInitScript(INIT, slot);
const P1 = await ctx.newPage(), W1 = watch(P1);
try {
  console.log(`wk-swfail: ${BROWSER}, the worker ${SW === 'old' ? 'of build 338306b (git)' : SW === 'head' ? 'of HEAD (git)' : 'of today'}`);
  await P1.goto(URL0);
  if (!await waitFor(P1, UPJS, 60000)) throw new Error('the city never came up (cold)');
  if (!await waitFor(P1, '!!(navigator.serviceWorker && navigator.serviceWorker.controller)', 20000)) throw new Error('no worker in control');
  let r = await boot(P1, W1);
  ok(r.up && (r.st && r.st.build) === A, `the page on build A, the worker in control (its build ${r.st && r.st.build})`);
  const served = await P1.evaluate(() => fetch('/sw.js', { cache: 'no-store' }).then(x => x.text())).catch(() => '');
  ok(!!served && (SW === 'old' ? !served.includes('ns:test-live-fresh') : SW === 'head' ? !served.includes('A FILE IS NEVER REFUSED') : served.includes('A FILE IS NEVER REFUSED')), `the worker served is ${SW === 'old' ? "338306b's (no THE BOOT HANG rig in it)" : SW === 'head' ? "this pass's starting one (HEAD)" : "today's (this pass's fix)"}`);

  if (ONLY.includes('E1')) {
    const n = await dropKeys(P1, '^/js/');
    r = await boot(P1, W1);
    ok(clean(r), line1(r, `E1 THE BUILD's CODE COPIES GONE (${n} evicted, the sheets kept): a reload boots`));
  }
  let P2 = null, W2 = null;
  if (ONLY.includes('E2') || ONLY.includes('E3') || ONLY.includes('E4')) { P2 = await ctx.newPage(); W2 = watch(P2); await P2.goto(URL0); await waitFor(P2, UPJS, 60000); }
  if (ONLY.includes('E2')) {
    const n = await dropKeys(P1, '^/js/');
    r = await boot(P1, W1);
    ok(clean(r), line1(r, `E2 + A SECOND TAB on the same build (${n} copies evicted): a reload boots`));
  }
  if (ONLY.includes('E3')) {
    // (tab 2 stays on A — pinned, its cache kept; B goes live; tab 1 boots on B, then again with B's code copies evicted)
    line.set({ build: B });
    r = await boot(P1, W1);
    const a = clean(r);
    const n = await dropKeys(P1, '^/js/');
    const r2 = await boot(P1, W1);
    ok(a && clean(r2), line1(r2, `E3 A SECOND TAB ON AN OLDER BUILD (A, pinned) while this one boots on B — then B's copies evicted (${n}): boots (first ${r.navs} nav, refused ${r.refused})`));
  }
  if (ONLY.includes('E4')) {
    // (a new sw.js the moment this tab navigates — the old worker answers the HTML; the new one installs, skipWaiting, claims the booting page)
    const live = (await sw(P1) || {}).build || B;
    line.set({ rules: [], switchOn: { re: '^/$', to: UP, rules: [swRule((OLD || CUR) + '\n// a worker update ' + Date.now(), -1)], build: live } });
    const n = await dropKeys(P1, '^/js/');
    r = await boot(P1, W1);
    ok(clean(r), line1(r, `E4 A WORKER UPDATE CLAIMS THE BOOTING PAGE (the second tab open, ${n} copies evicted): boots`));
    line.set({ rules: base(), switchOn: null });
  }
  if (ONLY.includes('E6')) {
    // (the worker's network fetch rejected at once for the first tries while the line answers — the line drops them before a byte: the
    //  same "Load failed" a page sees from the worker's fetch; THE LINE's own fail switch, 3 tries a file for the boot's first 40 files)
    await dropCaches(P1);
    line.set({ fail: '^/js/', failN: 40 });
    r = await boot(P1, W1);
    line.set({ fail: null });
    ok(r.up && !r.fatal, line1(r, 'E6 THE WORKER\'s FETCH FAILS AT ONCE (the boot\'s first 40 code requests, the copies gone): it boots'));
  }
  if (ONLY.includes('E8')) {
    // (THE COLD RADIO — a phone back from a long idle: the network refuses at once for a moment (iOS's "Load failed" before the radio + the
    //  network process are up) while the worker's store answers — the sheets come from their copies, the evicted code copies go to the
    //  network and fail. The line drops every /js request for the boot's first 700 ms, then answers)
    const n = await dropKeys(P1, '^/js/');
    const d0 = line.stats().drops;
    line.set({ fail: '^/js/', failN: 0, failMs: 1500 });
    r = await boot(P1, W1);
    console.log(`    · E8: the line dropped ${line.stats().drops - d0} code requests in its outage; the worker: ${r.st ? `${r.st.net} network, ${r.st.misses} misses, ${r.st.hits} copies` : '?'}`);
    line.set({ fail: null, failMs: 0 });
    ok(clean(r), line1(r, `E8 THE COLD RADIO (the network refuses for 1.5 s, ${n} code copies evicted, the sheets kept): it boots, no reload`));
  }
  if (ONLY.includes('E7')) {
    // (THE QUESTION NOBODY ANSWERS: the worker's clients.get() finds no client for the page (rewritten in the served sw.js, both workers),
    //  and the page's build goes while it boots — the live build moves on at its first stylesheet: D4's deploy)
    const nobody = src => src.replace(/const c = await self\.clients\.get\(clientId\);\n    if \(c\) c\.postMessage\(\{ t: 'ns:build-gone'/, "const c = null;\n    if (c) c.postMessage({ t: 'ns:build-gone'").replace('LIVE_FRESH_MS = 3e3', 'LIVE_FRESH_MS = 0');   // (+ the 3-s build memo off: the deploy seen at once)
    const served = nobody(OLD || CUR);
    if (served === (OLD || CUR)) throw new Error('E7: the askPage line was not found in the served worker');
    line.set({ rules: [swRule(served)] });
    // (the new worker in control first: one boot on it)
    await boot(P1, W1);
    await sleep(3200);   // (the build memo of the worker that served the last boot runs out)
    const cur = (await sw(P1) || {}).build || B;
    await dropCaches(P1);
    line.set({ switchOn: { re: '^/css/', to: UP, rules: [swRule(served)], build: cur === C ? D : C } });
    const t0 = Date.now();
    r = await boot(P1, W1);
    ok(clean(r), line1(r, `E7 THE QUESTION NOBODY ANSWERS (a deploy inside the boot + no client found): it boots on the live files (${((Date.now() - t0) / 1000).toFixed(1)} s)`));
    line.set({ rules: base(), switchOn: null });
  }
  if (ONLY.includes('E9')) {
    // (THE PAGE SAYS NO: the page booted, a deploy lands, then it asks a file its build's copy doesn't hold (a lazy chunk); asked "your build
    //  is gone?", it answers NO (forced here — today's pages always say yes: the only way left for this worker to refuse a file while the
    //  network works). Before this pass: Response.error() — the chunk's import failed. Now: the network's file, the page still told)
    await boot(P1, W1);
    await P1.evaluate(() => { const pm = ServiceWorker.prototype.postMessage; ServiceWorker.prototype.postMessage = function (m, ...r) { return pm.call(this, m && m.t === 'ns:build-gone-ans' ? { ...m, mix: false } : m, ...r); }; });
    const chunk = '/js/ui/help.js';
    await dropKeys(P1, '^/js/ui/help\\.js$');
    const cur = (await sw(P1) || {}).build || B;
    line.set({ build: cur === D ? C : D });
    await sleep(3300);   // (the worker's build memo runs out: the deploy is seen)
    const got = await P1.evaluate(u => import(u).then(() => 'loaded', e => `FAILED: ${(e && e.message) || e}`), chunk);
    const st = await sw(P1);
    console.log(`    · E9: the worker after the import — gone ${st && st.gone}, refused ${st && st.refused}, misses ${st && st.misses}, net ${st && st.net}, mix ${st && st.mix}, build ${st && st.build}; the page's console: ${W1.cons.slice(-4).join(' | ').slice(0, 400)}`);
    ok(got === 'loaded', `E9 THE PAGE SAYS NO (a lazy chunk after a deploy, the page's answer NO): the chunk ${got} (the worker's NO answers counted: ${(st && st.refused) || 0} — never a failure)`);
  }
  if (ONLY.includes('E5')) {
    // (a COLD APP START: the browser closed + opened on the same profile — the worker starts cold; two tabs at once)
    await browser.close().catch(() => {});
    const dir = mkdtempSync(join(tmpdir(), 'ns-swfail-'));
    try {
      let pctx = await pw[BROWSER].launchPersistentContext(dir, { ...exe, ...CTX });
      await pctx.addInitScript(INIT, slot);
      let q = pctx.pages()[0] || await pctx.newPage();
      await q.goto(URL0); await waitFor(q, UPJS, 60000); await waitFor(q, '!!(navigator.serviceWorker && navigator.serviceWorker.controller)', 20000);
      const q2 = await pctx.newPage(); await q2.goto(URL0); await waitFor(q2, UPJS, 60000);
      await sleep(1500);
      await pctx.close();
      pctx = await pw[BROWSER].launchPersistentContext(dir, { ...exe, ...CTX });
      await pctx.addInitScript(INIT, slot);
      const a = pctx.pages()[0] || await pctx.newPage(), b = await pctx.newPage(), wa = watch(a), wb = watch(b);
      const [ra, rb] = await Promise.all([boot(a, wa, { goto: true }), boot(b, wb, { goto: true })]);
      ok(clean(ra) && clean(rb), `E5 A COLD APP START, two tabs at once: ${line1(ra, 'tab 1')} · ${line1(rb, 'tab 2')}`);
      await pctx.close();
    } finally { try { rmSync(dir, { recursive: true, force: true }); } catch { /* the profile's files may still be closing */ } }
    browser = null;
  }
} catch (e) {
  ok(false, `the run: ${e.message}`);
} finally {
  if (browser) await browser.close().catch(() => {});
  await line.close();
}
const bad = results.filter(x => !x.ok);
console.log(`wk-swfail (${BROWSER}, ${SW === 'old' ? '338306b' : SW === 'head' ? 'HEAD' : 'today'}): ${results.length - bad.length}/${results.length} passed`);
process.exit(bad.length ? 1 : 0);
