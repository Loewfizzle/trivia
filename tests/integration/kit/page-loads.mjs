// FIXES R1 — THE PAGES LOAD (THE REVIEW A1): CITY E shipped js/admin/admin.js with `backups` declared twice — the module failed to parse and
// /admin hung on "Signing in…" for everyone; nothing local ever opened /admin. Every page with its own script is loaded here, in a REAL browser,
// and FAILS on any page error (an unparsed module is one) or a page that never leaves its placeholder:
//   the app (/), /admin, /board, /lab, /daychart, /jaywalk-lab, /highrise-play, /freefall-play (/freefall-lab DELETED at FREEFALL's GO-LIVE), /lightsout-lab, /lightsout-models, /bouncer-lab, /botblitz-lab, /alien-lab, /pinball-lab, /borderline-lab, /password-look, /breach-lab, /breach-test, /sideways-lab, /sideways-play — on the emulators (?emu). e2e-smoke.mjs runs it first (Chromium; + WebKit when Playwright's
//   WebKit is installed at ~/wk — the cloud has none, it says so). Alone: node tests/integration/kit/page-loads.mjs "<chrome>" [--base URL]
import { pathToFileURL } from 'node:url';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import { guardUrl } from './live-guard.mjs';

/** [path, what "the page's script ran" looks like — a predicate evaluated in the page] */
export const PAGES = [
  ['/', '!!window.__arcade'],
  ['/admin', "!!document.querySelector('#app') && !document.querySelector('#app .ad-wait')"],
  ['/board', "!!document.querySelector('#app') && document.querySelector('#app').children.length > 0"],
  ['/lab', "!!document.querySelector('#app') && !/Checking the door/.test(document.querySelector('#app').textContent)"],
  ['/daychart', "!!document.querySelector('#app') && document.querySelector('#app').textContent.trim() !== 'Checking…'"],
  // (JAYWALK H2B — THE JAYWALK LAB IS OPEN: no gate, no server call — a stranger gets the lab's stage, never a door. The stage alone:
  //  a browser with no WebGL still loaded the page — it says so on the stage)
  ['/jaywalk-lab', "!!document.querySelector('#app .jw-stage') && !document.querySelector('#app .jw-deny')"],
  ['/highrise-play', "!!document.querySelector('#app .hi-stage')"],
  // (FREEFALL F2 — THE TEST PAGE: the real game's stage; no gate, no server call)
  ['/freefall-play', "!!document.querySelector('#app .ff-stage')"],
  // (LIGHTS OUT P1 — THE NET LAB: open, no gate; it signs in like the app and shows its lobby)
  ['/lightsout-lab', "!!document.querySelector('#app .lo-lobby')"],
  // (LIGHTS OUT P3 — THE MODELS LAB: open, no gate, no server call; its stage, or the words that say WebGL is missing)
  ['/lightsout-models', "!!document.querySelector('#app .lom-stage') || !!document.querySelector('#app .lom-wait.is-nogl')"],
  // (SIDEWAYS P1 — THE FEEL LAB: open, no gate, ZERO server calls; its stage, or the words that say WebGL is missing)
  ['/sideways-lab', "!!document.querySelector('#app .sw-stage') || !!document.querySelector('#app .sw-nogl')"],
  ['/sideways-play', "!!document.querySelector('#app .sw-stage') || !!document.querySelector('#app .sw-nogl')"],
  // (THE BOUNCER B1 — THE LAB: open, no gate, ZERO server calls; its stage with the two canvases)
  ['/botblitz-lab', "document.body.dataset.ready === '1' && !!document.querySelector('#app .bb-stage canvas.bb-canvas')"],
  // (THE ALIEN RUNNER R1 — THE LAB: open, no gate, ZERO server calls; its stage, or the words that say WebGL is missing)
  ['/alien-lab', "document.body.dataset.ready === '1' && (!!document.querySelector('#app canvas.ar-canvas') || !!document.querySelector('#app .ar-nogl'))"],
  ['/pinball-lab', "document.body.dataset.ready === '1' && (!!document.querySelector('#app canvas.pn-canvas') || !!document.querySelector('#app .pn-nogl'))"],
  ['/password-look', "document.body.dataset.ready === '1' && !!document.querySelector('.pw-screen[data-th=\"nordhouse\"] .pw-frame.is-ready')"],
  ['/borderline-lab', "document.body.dataset.ready === '1' && !!document.querySelector('#app .bl-stage.is-ready canvas.bl-canvas')"],
  ['/bouncer-lab', "!!document.querySelector('#app .bn-stage canvas.bn-line')"],
  // (BREACH P1 — THE LAB: open, no gate, ZERO server calls; its stage with every frame loaded + decoded)
  ['/breach-lab', "!!document.querySelector('#app .br-stage.is-ready img.br-off')"],
  ['/breach-test', "!!document.querySelector('#app .br-stage.is-ready.is-test img.br-off') || (document.body.dataset.closed === '1' && document.querySelector('#app .br-closed').textContent === 'CLOSED')"],   // (BREACH P4b: CLOSED by itself from the go-live — either is a page that loads)
];
const READY_MS = 25000;
// THE HARDENING PASS — the slim card's ResizeObserver LOOP: the browser reports it as a window error EVENT that neither puppeteer's nor
// Playwright's page-error hook always sees (the old code: 20 of 20 "clean" in both). Counted in the page itself, from before its first script.
const RO_LOOPS = `addEventListener('error', e => { if (/ResizeObserver loop/.test(String(e && e.message || ''))) window.__roLoops = (window.__roLoops || 0) + 1; }, true);`;
const SETTLE = { ms: 400 };   // (`--settle ms` — the CLI's longer look after the page is up: a /board whose slim cards lay out late)
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function poll(evalFn, js, ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) { try { if (await evalFn(js)) return true; } catch { /* navigating */ } await sleep(200); }
  return false;
}

/** one engine: `open()` → { page, close } with page.on('pageerror') wired; returns [{ engine, path, ok, why }] */
async function run(engine, open, base, pages = PAGES) {
  const out = [];
  for (const [path, ready] of pages) {
    const errs = [];
    const { page, close, init } = await open(e => errs.push(String(e && e.message || e)));
    try {
      if (init) await init(RO_LOOPS);
      await page.goto(guardUrl(`${base}${path}${path.includes('?') ? '&' : '?'}emu`, 'page-loads'), { waitUntil: 'load', timeout: 30000 });
      const ran = await poll(js => page.evaluate(js), ready, READY_MS);
      await sleep(SETTLE.ms);   // (a late module error after the first paint)
      // (BREACH — THE LOAD FIX: a page that says where its load stands — `data-load-step` — names it in the failure)
      const step = ran ? '' : await page.evaluate("(document.querySelector('[data-load-step]') || { dataset: {} }).dataset.loadStep || ''").catch(() => '');
      const loops = await page.evaluate('window.__roLoops || 0').catch(() => 0);
      if (loops) errs.push(`ResizeObserver loop completed with undelivered notifications × ${loops}`);
      const ok = ran && !errs.length;
      out.push({ engine, path, ok, why: ok ? '' : [!ran ? (step ? `not ready after ${READY_MS / 1000} s, its load stands at: ${step}` : 'its script never ran (still the placeholder)') : '', ...errs].filter(Boolean).join(' · ') });
    } catch (e) {
      out.push({ engine, path, ok: false, why: `load failed: ${e.message}` });
    } finally { await close(); }
  }
  return out;
}

/** Chromium through puppeteer's browser (the smoke test's own) */
export async function chromiumPages(browser, base, pages = PAGES) {
  return run('chromium', async onErr => {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    page.on('pageerror', onErr);
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    return { page, close: () => ctx.close(), init: js => page.evaluateOnNewDocument(js) };
  }, base, pages);
}

/** WebKit through Playwright (~/wk) when installed — null when it isn't (the cloud) */
export async function webkitPages(base, pages = PAGES) {
  const at = process.env.WK_PLAYWRIGHT || join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs');
  if (!existsSync(at)) return null;
  const { webkit } = await import(pathToFileURL(at).href);
  const browser = await webkit.launch();
  try {
    return await run('webkit', async onErr => {
      const ctx = await browser.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
      const page = await ctx.newPage();
      page.on('pageerror', onErr);
      return { page, close: () => ctx.close(), init: js => page.addInitScript({ content: js }) };
    }, base, pages);
  } finally { await browser.close(); }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const argv = process.argv.slice(2);
  const i = argv.indexOf('--base');
  const base = i < 0 ? (process.env.E2E_BASE || 'http://localhost:5173') : argv[i + 1];
  // (THE HARDENING PASS — the slim card's ResizeObserver loop, proven gone: `--only /board` (paths, comma-separated; a query kept) · `--settle ms` · `--repeat 50` · `--burn 12`
  //  = that many busy-loop processes beside the run (THE LOAD the loop showed under) · `--engine webkit|chromium` = one engine only)
  const arg = k => { const j = argv.indexOf(k); return j < 0 ? null : argv[j + 1]; };
  const only = arg('--only'), repeat = Math.max(1, Number(arg('--repeat') || 1)), burn = Number(arg('--burn') || 0), engine = arg('--engine');
  // (a path may carry its own query — `/board?g=xp&p=all` = THE BOARD opened on XP: its slim cards; the page's own ready check)
  const pages = only ? only.split(',').map(o => { const hit = PAGES.find(([p]) => p === o.split('?')[0]); return hit ? [o, hit[1]] : null; }).filter(Boolean) : PAGES;
  // (THE LOAD FIX: a path no page matches ran NOTHING and read as a pass — Git Bash turns `/breach-lab` into C:/Program Files/…: MSYS_NO_PATHCONV=1)
  if (!pages.length) { console.log(`FAIL no page matches --only ${only}`); process.exit(2); }
  if (arg('--settle')) SETTLE.ms = Number(arg('--settle'));
  const { spawn } = await import('node:child_process');
  const burners = Array.from({ length: burn }, () => spawn(process.execPath, ['-e', 'for(;;){}'], { stdio: 'ignore' }));
  const rows = [];
  try {
    for (let k = 0; k < repeat; k++) {
      if (engine !== 'webkit') {
        const { default: puppeteer } = await import('./puppeteer.mjs');
        const browser = await puppeteer.launch({ executablePath: argv[0], headless: true, args: ['--mute-audio'] });
        rows.push(...await chromiumPages(browser, base, pages).finally(() => browser.close()));
      }
      if (engine !== 'chromium') rows.push(...(await webkitPages(base, pages) || []));
    }
  } finally { for (const b of burners) b.kill(); }
  for (const r of rows) if (!r.ok || repeat === 1) console.log(r.ok ? 'OK  ' : 'FAIL', `${r.engine} ${r.path}${r.why ? ' — ' + r.why : ''}`);
  const by = {}; for (const r of rows) { const b = by[`${r.engine} ${r.path}`] ||= [0, 0]; b[r.ok ? 0 : 1]++; }
  if (repeat > 1) for (const [k, [g, b]] of Object.entries(by)) console.log(`${b ? 'FAIL' : 'OK  '} ${k}: ${g} clean / ${g + b} loads${burn ? ` (${burn} CPU burners beside it)` : ''}`);
  process.exitCode = rows.every(r => r.ok) ? 0 : 1;
}
