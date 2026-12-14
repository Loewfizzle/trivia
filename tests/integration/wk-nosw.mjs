// THE BOOT HANG PASS — GROUP 1 #3 (the owner's /admin, Dec 10 6:16 pm: build d0a4e62, Mac Safari, NO service worker — "SyntaxError: Importing
// binding name 'cueOn' is not found": two deploys' modules in one page). A page the worker does NOT control (a first visit, private mode, a
// worker turned off) through THE LINE with production's OWN headers (kit/line-proxy.mjs `prod` — read from vercel.json):
//   1. a visit on build A — the browser keeps what the edge header lets it keep
//   2. build B published a moment later: js/audio/music.js gains an export, PRISM DROP's cartridge imports it (C2's shape — the cueOn row's)
//   3. a NEW visit (B's HTML) → PRISM DROP's cartridge (never fetched before: B's) — it must link: every module it meets is B's.
//      BEFORE THIS PASS (/js + /css `max-age=300`): music.js was reused from the browser's cache for 5 min WITHOUT asking (A's) → "Importing
//      binding name '__onlyB' is not found" — the row. NOW (`max-age=0, must-revalidate`): every module is asked again (a 304 when unchanged).
//   node tests/integration/wk-nosw.mjs [--browser webkit|chromium] [--upstream http://localhost:5173]   (serve.mjs --emu + the emulators)
import { pathToFileURL } from 'node:url';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { startLine } from './kit/line-proxy.mjs';
import { guardUrl } from './kit/live-guard.mjs';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const UP = guardUrl(opt('upstream', 'http://localhost:5173'), 'wk-nosw');
const BROWSER = opt('browser', 'webkit');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const pw = await import(pathToFileURL(process.env.WK_PLAYWRIGHT || join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs')).href);
const PORT = BROWSER === 'webkit' ? 5183 : 5184;
const A = 'aaaa1111', B = 'bbbb2222';
const line = await startLine({ port: PORT, to: UP, rtt: 15, mbps: 100, prod: true, build: A });
const browser = await pw[BROWSER].launch(BROWSER === 'chromium' ? { executablePath: process.env.CHROME || 'C:/Users/benja/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe' } : {});
const results = [];
const ok = (c, what) => { results.push({ ok: !!c, what }); console.log(c ? 'OK  ' : 'FAIL', what); };
const slot = `ns${BROWSER[0]}${Date.now() % 10000}`;
const URL0 = `http://localhost:${PORT}/?emu&slot=${slot}&when=2026-11-03T21:00&city=2&nobundle`;
const UPJS = '!!(window.__district && window.__district.harbor() && window.__district.harbor().shown)';
const HASHES = JSON.parse(readFileSync(new URL('../../file-hashes.json', import.meta.url), 'utf8')).files;
const listRule = (path, tag) => ({ re: '^/file-hashes\\.json$', from: `"${path}":"${HASHES[path]}"`, to: `"${path}":"${tag.toLowerCase().repeat(12).slice(0, 12)}"` });
const rulesFor = tag => [
  ...['/js/audio/music.js', '/js/games/prism/index.js'].map(f => listRule(f, tag)),
  { re: '^/js/audio/music\\.js$', prepend: `export const __only${tag} = 1;\n` },
  { re: '^/js/games/prism/index\\.js$', prepend: `import { __only${tag} } from '../../audio/music.js'; globalThis.__prism${tag} = __only${tag};\n` },
];
const MIXED = /Importing binding name|does not provide an export|SyntaxError|Importing a module script failed|error loading dynamically imported module/i;

// (NO worker: the page never registers sw.js — localhost skips it as a first visit does before its worker takes over)
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: BROWSER === 'webkit', hasTouch: true, serviceWorkers: 'block' });
await ctx.addInitScript(s => { try { localStorage.setItem('nd:entered', '1'); localStorage.setItem('nd:byc', 'test'); localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: 'AVA', color: 'magenta', avatar: 'bolt' })); } catch { /* fine */ } }, slot);
const p = await ctx.newPage();
const cons = [];
p.on('console', m => cons.push(`${m.type()}: ${m.text()}`));
p.on('pageerror', e => cons.push(`pageerror: ${e.message}`));
const waitFor = async (js, ms) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* navigating */ } await sleep(120); } return false; };
try {
  await p.goto(URL0);
  if (!await waitFor(UPJS, 60000)) throw new Error('the city never came up (A)');
  const noWorker = await p.evaluate(() => !(navigator.serviceWorker && navigator.serviceWorker.controller));
  ok(noWorker, `1. a visit on build A with NO service worker (${BROWSER})`);
  const hdr = await p.evaluate(() => fetch('/js/audio/music.js', { cache: 'no-store' }).then(r => r.headers.get('cache-control')));
  await sleep(1500);
  // 2. B published — 3. a NEW visit, then the chunk B changed
  line.set({ build: B, rules: rulesFor('B') });
  const c0 = cons.length;
  await fetch(`http://localhost:${PORT}/__line/paths`).catch(() => {});   // (the line's per-path counts from here)
  await p.goto(URL0);
  if (!await waitFor(UPJS, 60000)) throw new Error('the city never came up (B)');
  const PRISM = () => p.evaluate(() => import('/js/ui/lazy-import.js').then(L => L.lazyImport(import('/js/games/prism/index.js'), 'prism')).then(() => ({ ok: true, b: globalThis.__prismB }), e => ({ ok: false, err: String(e && e.message || e) })));
  const got = await PRISM();
  const mixed = cons.slice(c0).filter(c => MIXED.test(c));
  const asked = await fetch(`http://localhost:${PORT}/__line/paths`).then(r => r.json()).catch(() => ({}));
  console.log(`    · the second visit asked the line for music.js ${asked['/js/audio/music.js'] || 0}×, prism/index.js ${asked['/js/games/prism/index.js'] || 0}×, app.js ${asked['/js/app.js'] || 0}× (the edge header "${hdr}")`);
  if (got.ok && got.b === 1 && !mixed.length) ok(true, `3. the new visit's PRISM DROP cartridge (B's) links against B's music.js — ONE deploy in the page (every module asked again: "${hdr}")`);
  else {
    // (WebKit keeps a TAB's modules across its visits whatever the header — music.js never asked above: the mix can't be stopped by a header.
    //  THE STALE COPY (ui/lazy-import.js): a link error on the SAME deploy → every file this page loaded asked afresh + the ONE reload at the next return)
    ok(BROWSER === 'webkit' && !asked['/js/audio/music.js'], `3. ${BROWSER}: the new visit linked a kept copy (${(got.err || mixed[0] || '').slice(0, 110)}) — WebKit reuses a tab's modules whatever the header (music.js asked ${asked['/js/audio/music.js'] || 0}×)`);
    let navs = 0; p.on('framenavigated', f => { if (f === p.mainFrame()) navs++; });
    const vis = st => p.evaluate(v => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, st).catch(() => {});
    await sleep(800); await vis('hidden'); await sleep(400); await vis('visible');
    const reloaded = await waitFor(`!!window.__district && document.readyState === 'complete' && performance.getEntriesByType('navigation')[0] && performance.getEntriesByType('navigation')[0].type === 'reload'`, 20000);
    if (!await waitFor(UPJS, 60000)) throw new Error('the city never came up after the reload');
    const again = await PRISM();
    ok(reloaded && navs === 1 && again.ok && again.b === 1, `… THE STALE COPY healed: the next return ran ONE reload (its files asked afresh) and the cartridge links against B (${navs} navigation, ${again.ok ? 'linked' : again.err.slice(0, 100)})`);
    await vis('hidden'); await sleep(300); await vis('visible'); await sleep(2500);
    ok(navs === 1, `… and never a second reload (a return after it: ${navs} navigation)`);
  }
} catch (e) {
  ok(false, `the run: ${e.message}`);
} finally {
  await browser.close().catch(() => {});
  await line.close();
}
const bad = results.filter(x => !x.ok);
console.log(`wk-nosw (${BROWSER}): ${results.length - bad.length}/${results.length} passed`);
process.exit(bad.length ? 1 : 0);
