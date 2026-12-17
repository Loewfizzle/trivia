// THE iPHONE FIX PASS (Dec 16) — "TypeError: Importing a module script failed." (/admin ×1: an iPhone on the title, 8 minutes after a deploy, NO
// file / line). WebKit (Playwright's — the iPhone's engine), 402 × 874 @3, on the emulators (NEVER THE LIVE SITE), the title sitting:
//   A. THE SECOND ASK — each lazy file the title asks after its boot (--files, default: the ones the sweep named) REFUSED ONCE (its first
//      request fails, as a cold radio / a refused file would): it arrives at its second address (?again=1), nothing uncaught, nothing queued
//   B. NEVER UNCAUGHT — the same file refused EVERY time: no uncaught "Importing a module script failed." reaches the page's error log; an
//      uncaught one is the quiet 'lazy-fail' (counted), and anything that IS reported names its module ("lazy ./x.js")
//   node tests/integration/wk-lazyfail.mjs [--base http://localhost:5173] [--files a.js,b.js] [--sit 15000]
import { pathToFileURL } from 'node:url';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { guardUrl } from './kit/live-guard.mjs';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const BASE = opt('base', process.env.E2E_BASE || 'http://localhost:5173'), SIT = +opt('sit', 15000);
const FILES = String(opt('files', '/js/screens/harbor/meteors.js,/js/screens/harbor/xmas-wire.js,/js/screens/harbor/radio-gate.js,/js/screens/harbor/champ-show.js,/js/screens/harbor/freefall-art.js')).split(',').filter(Boolean);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const { webkit } = await import(pathToFileURL(process.env.WK_PLAYWRIGHT || join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs')).href);
const browser = await webkit.launch();
const results = [];
const ok = (c, what) => { results.push({ ok: !!c, what }); console.log(c ? 'OK  ' : 'FAIL', what); };

async function run(file, refuse) {
  const ctx = await browser.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  await ctx.addInitScript(() => {
    try { localStorage.setItem('nd:entered', '1'); localStorage.setItem('nd:byc', 'test'); } catch { /* */ }
    window.__lf = { uncaught: [] };
    // (the page's own handler runs first — errlog.js registers at boot; a rejection it prevented has defaultPrevented)
    window.addEventListener('unhandledrejection', e => setTimeout(() => { if (!e.defaultPrevented) { const r = e.reason; window.__lf.uncaught.push(`${r && r.name}: ${r && r.message}`); } }, 0));
  });
  const p = await ctx.newPage();
  const asks = [];
  let n = 0;
  await p.route(u => u.pathname === file, r => { const u = r.request().url(); asks.push(u.replace(/^https?:\/\/[^/]+/, '')); n++; if (refuse === 'always' || (refuse === 'once' && n === 1)) r.abort('failed'); else r.continue(); });
  await p.goto(guardUrl(`${BASE}/?emu&slot=lf&city=2&nobundle`, 'wk-lazyfail'));
  const t0 = Date.now();
  while (!(await p.evaluate('!!window.__district && window.__district.phase().done').catch(() => false))) { if (Date.now() - t0 > 60000) break; await sleep(250); }
  await sleep(SIT);
  // (a lazy-only file: one the boot imports statically too would stop the boot itself — not this check's case)
  const r = await p.evaluate(() => ({ uncaught: window.__lf.uncaught, q: ((window.__errlog && window.__errlog.pending()) || []).filter(x => /module|import/i.test(x.m || '')).map(x => `${x.m} @ ${x.s}`), quiet: window.__errlog && window.__errlog.quiet ? { ...window.__errlog.quiet } : {} }));
  await ctx.close();
  return { asks, ...r };
}
for (const f of FILES) {
  const a = await run(f, 'once');
  if (!a.asks.length) { console.log(`--   ${f}: not asked on the title in ${SIT / 1000} s — skipped`); continue; }
  ok(a.asks.length >= 2 && /again=1/.test(a.asks[1]) && !a.uncaught.length && !a.q.length, `A. ${f} refused once → asked again at ${a.asks[1] || '(none)'}; uncaught ${a.uncaught.length}, reported ${a.q.length}`);
  const b = await run(f, 'always');
  ok(!b.uncaught.length && b.q.every(x => /@ lazy /.test(x)), `B. ${f} refused every time (${b.asks.length} asks) → nothing uncaught (${b.uncaught.join(' | ') || 'none'}); reported ${JSON.stringify(b.q)}; lazy-fail counted ${b.quiet['lazy-fail'] || 0}`);
}
await browser.close();
const bad = results.filter(r => !r.ok);
console.log(`\nwk-lazyfail: ${results.length - bad.length} / ${results.length}`);
process.exit(bad.length ? 1 : 0);
