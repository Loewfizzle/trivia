// THE iPHONE FIX PASS (Dec 16) — A STALL NAMES ITS FRAME, in Safari's engine: the owner's iPhone row "harbor stall … the page was BUSY (t2 · snow
// fresh)" named nothing — Safari has no long-task API, and ui/long-tasks.js timed only its TIMERS, so a long FRAME left no trace. WebKit
// (Playwright's), 402 × 874 @3, a snowy morning (fresh snow lying, clear sky), on the emulators: one drawImage made to take 1.7 s inside the
// city's frame (the test's own wrapper — the page's code untouched) → the stall's LOAD LOG row names the frame's PART, with its time.
// CITY FIX PASS 1 (Dec 20) — WHAT RAN BETWEEN FRAMES: the Dec 17 rows had NO long frame (the busy stretch between frames). Three more opens, each
// a 1.7 s stretch OUTSIDE the frame: a port's onmessage, a window 'message' listener, a promise chain → the row names the first two
// ("between frames: on MessagePort.onmessage: …" / "event message Window: …") and its DETAIL (the reported error's stack field) carries the
// REAL ms ("… 17NN ms"); the promise chain is "nothing named" with ~1.7 s UNNAMED.
// The harbor group `stallfix` checks the frame case in Chromium.   node tests/integration/wk-stallname.mjs [--base http://localhost:5173]
import { pathToFileURL } from 'node:url';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { guardUrl } from './kit/live-guard.mjs';

const argv = process.argv.slice(2);
const BASE = (i => (i < 0 ? process.env.E2E_BASE || 'http://localhost:5173' : argv[i + 1]))(argv.indexOf('--base'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const { webkit } = await import(pathToFileURL(process.env.WK_PLAYWRIGHT || join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs')).href);
const browser = await webkit.launch();
let bad = 0;
const H = 'window.__district && window.__district.harbor()';
async function run(kind) {
  const ctx = await browser.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  await ctx.addInitScript(() => {
    try { localStorage.setItem('nd:entered', '1'); localStorage.setItem('nd:byc', 'test'); } catch { /* */ }
    const d0 = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (...a) { const ms = window.__jank; if (ms) { window.__jank = 0; const t = performance.now(); while (performance.now() - t < ms) { /* busy */ } } return d0.apply(this, a); };
  });
  const p = await ctx.newPage();
  await p.goto(guardUrl(`${BASE}/?emu&slot=wsn${kind}&city=2&when=2026-12-16T10:24&tz=America/New_York&at=40.71,-74.0&wx=clear&snow=fresh`, 'wk-stallname'));
  const t0 = Date.now();
  while (!(await p.evaluate(`!!(${H}) && ${H}.shown`).catch(() => false))) { if (Date.now() - t0 > 90000) break; await sleep(250); }
  await sleep(3000);
  const spin = 'const t = performance.now(); while (performance.now() - t < 1700) { /* busy */ }';
  if (kind === 'frame') await p.evaluate('window.__jank = 1700');
  // (each made AFTER the page's own wrappers are in — the city's scene.js listen())
  if (kind === 'port') await p.evaluate(`(() => { const c = new MessageChannel(); c.port1.onmessage = function portBusy() { ${spin} }; c.port2.postMessage(1); })()`);
  if (kind === 'window') await p.evaluate(`(() => { const f = function windowBusy(e) { if (e.data === 'ns-busy') { ${spin} } }; window.addEventListener('message', f); window.postMessage('ns-busy', '*'); })()`);
  if (kind === 'promise') await p.evaluate(`(() => { Promise.resolve().then(() => { ${spin} }); })()`);
  let row = '';
  for (let i = 0; i < 40 && !row; i++) { await sleep(250); row = await p.evaluate(`((${H}.loadLog.rows || []).find(x => /the city stalled/.test(x.msg)) || {}).msg || ''`); }
  const sent = await p.evaluate(`((window.__errlog && window.__errlog.recent && window.__errlog.recent()) || []).find(e => /harbor stall/.test(e.m)) || null`).catch(() => null);
  const k = ((sent && sent.k) || '').split(' ← ').join('\n');
  console.log(`[${kind}] the row: ${row || '(no stall row)'}`);
  console.log(`[${kind}] the detail: ${k.split('\n').join(' ⏎ ') || '(none)'}`);
  let good;
  if (kind === 'frame') good = /the page was BUSY/.test(row) && /the longest frame: [a-z][^,)]* \d{4} ms of \d{4}/.test(row);
  else if (kind === 'port') good = /between frames: on MessagePort\.onmessage: portBusy/.test(row) && /on MessagePort\.onmessage: portBusy 1[7-9]\d\d ms/.test(k) && /^gap \d{4} ms from/.test(k);
  else if (kind === 'window') good = /between frames: event message Window: windowBusy/.test(row) && /event message Window: windowBusy 1[7-9]\d\d ms/.test(k);
  else good = /between frames: nothing named/.test(row) && /unnamed 1[6-9]\d\d ms/.test(k);
  console.log(good ? `OK   A STALL NAMES ${kind === 'frame' ? 'ITS FRAME' : `WHAT RAN BETWEEN FRAMES (${kind})`} in WebKit` : `FAIL the ${kind} stall — the row / its detail names it wrong`);
  if (!good) bad++;
  await ctx.close();
}
for (const k of ['frame', 'port', 'window', 'promise']) await run(k);
await browser.close();
process.exit(bad ? 1 : 0);
