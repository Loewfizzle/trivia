// THE iPHONE FIX PASS (Dec 16) — A STALL NAMES ITS FRAME, in Safari's engine: the owner's iPhone row "harbor stall … the page was BUSY (t2 · snow
// fresh)" named nothing — Safari has no long-task API, and ui/long-tasks.js timed only its TIMERS, so a long FRAME left no trace. WebKit
// (Playwright's), 402 × 874 @3, a snowy morning (fresh snow lying, clear sky), on the emulators: one drawImage made to take 1.7 s inside the
// city's frame (the test's own wrapper — the page's code untouched) → the stall's LOAD LOG row names the frame's PART, with its time.
// The harbor group `stallfix` checks the same in Chromium.   node tests/integration/wk-stallname.mjs [--base http://localhost:5173]
import { pathToFileURL } from 'node:url';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { guardUrl } from './kit/live-guard.mjs';

const argv = process.argv.slice(2);
const BASE = (i => (i < 0 ? process.env.E2E_BASE || 'http://localhost:5173' : argv[i + 1]))(argv.indexOf('--base'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const { webkit } = await import(pathToFileURL(process.env.WK_PLAYWRIGHT || join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs')).href);
const browser = await webkit.launch();
const ctx = await browser.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
await ctx.addInitScript(() => {
  try { localStorage.setItem('nd:entered', '1'); localStorage.setItem('nd:byc', 'test'); } catch { /* */ }
  const d0 = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (...a) { const ms = window.__jank; if (ms) { window.__jank = 0; const t = performance.now(); while (performance.now() - t < ms) { /* busy */ } } return d0.apply(this, a); };
});
const p = await ctx.newPage();
await p.goto(guardUrl(`${BASE}/?emu&slot=wsn&city=2&when=2026-12-16T10:24&tz=America/New_York&at=40.71,-74.0&wx=clear&snow=fresh`, 'wk-stallname'));
const H = 'window.__district && window.__district.harbor()';
const t0 = Date.now();
while (!(await p.evaluate(`!!(${H}) && ${H}.shown`).catch(() => false))) { if (Date.now() - t0 > 90000) break; await sleep(250); }
await sleep(3000);
await p.evaluate('window.__jank = 1700');
let row = '';
for (let i = 0; i < 40 && !row; i++) { await sleep(250); row = await p.evaluate(`((${H}.loadLog.rows || []).find(x => /the city stalled/.test(x.msg)) || {}).msg || ''`); }
const lt = await p.evaluate(`(window.__district.harbor().loadLog.lines || []).slice(-1)`).catch(() => null);
console.log(`the row: ${row || '(no stall row)'}`);
void lt;
const good = /the page was BUSY/.test(row) && /the longest frame: [a-z][^,)]* \d{4} ms of \d{4}/.test(row);
console.log(good ? 'OK   A STALL NAMES ITS FRAME in WebKit' : 'FAIL A STALL NAMES ITS FRAME in WebKit — the row names no frame part');
await browser.close();
process.exit(good ? 0 : 1);
