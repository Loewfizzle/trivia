// HIGH RISE — THE SECURITY PASS (Dec 17 — D1 THE UN-MISS; docs/highrise.md "THE HOLD MARK"): the HOLD MARK on REAL pages, on the emulators
// (NEVER THE LIVE SITE). An honest hold must never be refused — each scene a fresh profile, the real app's daily run overlay, an in-page bot:
//   A  hidden mid-run → HELD → the mark landed within 2 s (its lag printed) → back = a hold (leg 1), climbing again
//   B  … hidden IN the 3 · 2 · 1 of that resume → the mark at tick 0 lands BEFORE the GO → back = a hold, the slab where it was (leg 2)
//   C  ‹ BACK mid-run = a hold: the run opened again → RESUME (leg 3) → the fuse ends it: the end card = the phone's floors = REPLAY
//   D  a REFRESH mid-run (pagehide) → the page loaded again → RESUME = a hold
//   E  THE THUMB'S UNDO (the review's D1 by hand): airplane mode, a MISS, the tab closed, the line back, the daily opened again → the run ENDED
//      where the server last heard it (NOT HELD) — never RESUME
// Engines: Chromium at 1× / 4× / 6× CPU (A + B), WebKit (the engine an iPhone runs: A + B + E), Chromium 1× (C, D, E).
//   HR_MARK_AT=0 DAILY_TEST=1 DAILY_TEST_OFF=highrise node scripts/serve.mjs 5175 --emu      (HR_MARK_AT=0: THE CUTOVER now — the emulators only)
//   node tests/integration/e2e-highrise-hold.mjs [--base http://localhost:5175] [--only chromium|webkit] [--shots <dir>]
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { guardUrl } from './kit/live-guard.mjs';
import { HOLD_MARK, GRANT_MS } from '../../js/games/highrise/held.js';
import { planned } from './kit/planned.mjs';
planned('e2e-highrise-hold', 51, () => n, { part: process.argv.some(a => a.startsWith('--only')) });   // (BUG HUNT, Dec 22: an early end is a failure)

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const BASE = guardUrl(opt('base', 'http://localhost:5175'), 'e2e-highrise-hold'), ONLY = opt('only', ''), SHOTS = opt('shots', null);
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const PW = process.env.WK_PLAYWRIGHT || join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs');
if (!existsSync(PW)) { console.log('NOT RUN — Playwright is not installed here (~/wk): nothing was checked'); process.exit(1); }
const pw = await import(pathToFileURL(PW).href);
const CHROME = process.env.CHROME || 'C:/Users/benja/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const DB = 'http://127.0.0.1:9000', NS = 'ns=demo-arcade-default-rtdb', OWN = { Authorization: 'Bearer owner' };
const dbGet = path => fetch(`${DB}/${path}.json?${NS}`, { headers: OWN }).then(r => r.json());
const dbSet = (path, v) => fetch(`${DB}/${path}.json?${NS}`, { method: 'PUT', headers: OWN, body: JSON.stringify(v) });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fails = [], lags = [];
let n = 0;
const ok = (c, what) => { n++; if (!c) fails.push(what); console.log(c ? 'OK  ' : 'FAIL', what); };
const RUN = 'window.__hiDailyRun', HD = 'window.__hiDaily';

/** a fresh profile's phone on the app (its own context), the daily run open at its welcome */
async function phone(browser, eng, name, { rate = 1 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: eng === 'webkit', hasTouch: true, serviceWorkers: 'block' });
  const slot = `hh${(Date.now() + Math.floor(Math.random() * 1e6)) % 1000000}`;   // (a slot name is at most 8 characters)
  await ctx.addInitScript(([s, nm]) => { try { localStorage.setItem('nd:entered', '1'); localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: nm, color: 'cyan', avatar: 'bolt' })); } catch { /* fine */ } }, [slot, name]);
  const P = { ctx, slot, eng, errs: [] };
  P.open = async () => {
    const p = await ctx.newPage();
    p.on('pageerror', e => { if (!/ResizeObserver loop/i.test(e.message)) P.errs.push(`${eng}: ${e.message}`); });
    if (rate > 1 && eng === 'chromium') { const c = await ctx.newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate }); }
    await p.goto(`${BASE}/?emu&slot=${slot}`);
    P.p = p;
    P.ev = js => p.evaluate(js);
    P.waitFor = async (js, ms = 30000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* navigating */ } await sleep(80); } return false; };
    if (!await P.waitFor(`!document.getElementById('boot') && !!window.__arcade && !!(JSON.parse(localStorage.getItem('na:${slot}:me') || 'null') || {}).pid`, 120000)) { const st = await p.evaluate(`({ url: location.href, boot: !!document.getElementById('boot'), arc: !!window.__arcade, me: localStorage.getItem('na:${slot}:me') })`).catch(e => String(e)); throw new Error(`${eng}: the app never came up ${JSON.stringify(st).slice(0, 300)}`); }
    return p;
  };
  await P.open();
  P.pid = await P.ev(`JSON.parse(localStorage.getItem('na:${slot}:me')).pid`);
  await dbSet(`ppriv/${P.pid}/at`, Date.now() - 30 * 86_400_000);   // (an old member: the run COUNTS — THE THROWAWAY GATE)
  P.run = async () => {
    await P.ev("(window.__hiDailyRun = null, window.__hiDaily = null, import('/js/store.js').then(m => m.setState({ daily: { v: 'run', id: 'highrise' } })))");
    if (!await P.waitFor(`!!${RUN} && !!${HD} && !!document.querySelector('.dy-run .hi-play')`, 60000)) throw new Error(`${eng}: the run overlay never came`);
    await sleep(500);
  };
  P.play = () => P.ev("document.querySelector('.dy-run .hi-play').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', button: 0 }))");
  P.live = (ms = 30000) => P.waitFor(`${RUN}.state() === 'live' && ${HD}.state().st === 'slide'`, ms);
  /** the bot: a drop at each slab's perfect moment (a slow page: a cut) until `floors` more floors */
  P.bot = (floors, ms = 90000) => P.p.evaluate(([floors, ms]) => new Promise(res => {
    const L = window.__hiDaily, play = document.querySelector('.dy-run .hi-play'), t0 = performance.now(), f0 = L.state().floor;
    (function poll() {
      const s = L.state();
      if (performance.now() - t0 > ms || s.over || s.floor - f0 >= floors || window.__hiDailyRun.state() !== 'live') return res({ floor: s.floor, over: s.over });
      const m = L.msToPerfect();
      if (m != null && m <= 40) { play.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', button: 0 })); setTimeout(poll, 250); return; }
      setTimeout(poll, 4);
    })();
  }), [floors, ms]);
  P.vis = hidden => P.ev(`(() => { const h = ${hidden}; Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); })()`);
  P.leg = () => P.ev(`${RUN}.leg()`);
  return P;
}
/** the leg node's HOLD MARK (the server's copy): its local tick + its lag past the hide (its stamp − GO − the tick) */
async function markOf(path) {
  const node = await dbGet(path), c = (node && node.c) || {}, keys = Object.keys(c).map(Number).sort((a, b) => a - b);
  for (const k of keys.reverse()) {
    const s = String(c[k].s), last = s.slice(s.lastIndexOf('.') + 1);
    if (last.length === 6 && last[0] === '1') { const t = parseInt(last, 36) - HOLD_MARK; return { t, at: c[k].at, go: node.go, lag: c[k].at - (node.go + t * 1000 / 60), last: k === Math.max(...Object.keys(c).map(Number)) }; }
  }
  return null;
}
const ms = v => `${Math.round(v)} ms`;

/** A + B — an honest hide mid-run, then a hide inside the resume's 3 · 2 · 1 */
async function hideScenes(P, label) {
  await P.run(); await P.play();
  ok(await P.live(60000), `${label}: the run is live`);
  const b1 = await P.bot(4);
  ok(b1.floor >= 3 && !b1.over, `${label}: climbing (${b1.floor} floors)`);
  const leg0 = await P.leg(), f0 = await P.ev(`${HD}.state().floor`);
  await P.vis(true);
  ok((await P.ev(`${RUN}.state()`)) === 'held', `${label}: hidden mid-run → HELD`);
  await sleep(3000);
  const m0 = await markOf(leg0.path);
  ok(!!m0 && m0.last && m0.lag <= GRANT_MS, `${label}: THE HOLD MARK landed — tick ${m0 && m0.t}, ${m0 ? ms(m0.lag) : '—'} after the hide (the gap: ≤ ${GRANT_MS} ms)`);
  if (m0) lags.push({ scene: `${label} · hide`, lag: m0.lag });
  await P.vis(false);
  ok(await P.waitFor(`!!${RUN}.leg() && /\\/1$/.test(${RUN}.leg().path)`, 30000), `${label}: back → a HOLD (leg 1)`);
  // B — hidden IN the 3 · 2 · 1: nothing played — the mark at tick 0 lands before the GO
  const leg1 = await P.leg();
  const inCount = await P.ev(`${RUN}.state() === 'count'`);
  await P.vis(true);
  await sleep(4500);
  const m1 = await markOf(leg1.path);
  ok(inCount && !!m1 && m1.t === 0 && m1.at < leg1.go + GRANT_MS, `${label}: hidden in the 3 · 2 · 1 → its mark at tick 0 (${m1 ? `${ms(leg1.go - m1.at)} before the GO` : 'none'})`);
  await P.vis(false);
  ok(await P.waitFor(`!!${RUN}.leg() && /\\/2$/.test(${RUN}.leg().path)`, 30000), `${label}: back → a HOLD (leg 2)`);
  const leg2 = await P.leg();
  ok(leg2.T === leg1.T && leg2.left === 1 && (await P.ev(`${HD}.state().floor`)) === f0, `${label}: the slab where it was (T ${leg2.T}), the tower as it was (${f0} floors), 1 hold left`);
  ok(await P.live(60000), `${label}: live again`);
  return leg2;
}

async function chromium() {
  const browser = await pw.chromium.launch({ executablePath: CHROME, args: ['--mute-audio', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    for (const rate of ONLY === 'refresh' ? [] : [1, 4, 6]) {
      const P = await phone(browser, 'chromium', `HHC${rate}`, { rate });
      const label = `chromium ${rate}×`;
      await hideScenes(P, label);
      if (rate === 1) {
        // C — ‹ BACK mid-run = a hold; the run opened again → RESUME (leg 3, the last hold) → the fuse ends it
        await P.bot(2);
        await P.ev("document.querySelector('.dy-run > .dy-back').click()");
        await P.waitFor("!document.querySelector('.dy-run')", 20000);
        await sleep(1500);
        await P.run(); await P.play();
        ok(await P.waitFor(`!!${RUN}.leg() && /\\/3$/.test(${RUN}.leg().path)`, 30000), `${label}: ‹ BACK = a hold — RESUME → leg 3`);
        await P.waitFor(`${HD}.state().over`, 60000);
        ok(await P.waitFor("(() => { const c = document.querySelector('.dy-run .dy-hr-end'); return !!c && c.dataset.floors != null; })()", 30000), `${label}: the fuse ended it — the end card`);
        const end = await P.ev("({ floors: Number(document.querySelector('.dy-run .dy-hr-end').dataset.floors), phone: window.__hiDaily.result().floor, ended: document.querySelector('.dy-run .dy-hr-end').dataset.ended || '' })");
        ok(end.floors === end.phone && !end.ended, `${label}: the SERVER's ${end.floors} floors = the phone's (three holds, every one counted)`);
      }
      ok(!P.errs.length, `${label}: no page error (${P.errs.slice(0, 3).join(' | ') || 'none'})`);
      await P.ctx.close();
    }
    // D — a REFRESH mid-run: the page goes (pagehide — the mark on its way out), loads again → RESUME = a hold
    {
      const P = await phone(browser, 'chromium', 'HHREF');
      await P.run(); await P.play(); await P.live(60000);
      const b = await P.bot(4), leg0 = await P.leg();
      await P.p.reload();
      await P.waitFor(`!document.getElementById('boot') && !!window.__arcade`, 120000);
      const m = await markOf(leg0.path);
      ok(!!m && m.lag <= GRANT_MS, `chromium REFRESH: the mark went up with the page (${m ? `tick ${m.t}, ${ms(m.lag)}` : 'NONE'})`);
      if (m) lags.push({ scene: 'chromium · refresh', lag: m.lag });
      await P.run(); await P.play();
      const back = await P.waitFor(`!!${RUN}.leg() && /\\/1$/.test(${RUN}.leg().path)`, 30000) && await P.waitFor(`${HD}.state().floor === ${b.floor}`, 15000), fl = await P.ev(`${HD}.state().floor`);   // (a fresh page: the floor once its stage adopted the server's log)
      const why = back && fl === b.floor ? '' : JSON.stringify({ state: await P.ev(`${RUN}.state()`), leg: await P.leg(), fl, card: await P.ev("(document.querySelector('.dy-run .dy-hr-end') || {}).innerText || ''"), rec: await dbGet(`dly/highrise/${leg0.day}/p/${P.pid}`), node: await dbGet(leg0.path) }).slice(0, 1500);
      ok(back && fl === b.floor, `chromium REFRESH: RESUME → a hold (leg 1), the tower as it was (${b.floor} floors)${why ? ` — ${why}` : ''}`);
      await P.ctx.close();
    }
    if (ONLY !== 'refresh') await thumb(browser, 'chromium');
  } finally { await browser.close(); }
}

/** E — THE THUMB'S UNDO: airplane mode (the line AND the socket), a miss, the tab closed — the line back, the daily again: ENDED, never RESUME */
async function thumb(browser, eng) {
  const P = await phone(browser, eng, `HHT${eng === 'webkit' ? 'W' : 'C'}`);
  await P.run(); await P.play(); await P.live(60000);
  const b = await P.bot(5), leg0 = await P.leg();
  await sleep(1500);   // (every tap's chunk landed)
  await P.ctx.setOffline(true);
  await P.ev("import('/js/firebase.js').then(f => f.goOffline && f.goOffline())");
  // a MISS: a tap just after the slab's entry (still off the tower — more than 0.8 s before its dead-on moment)
  await P.p.evaluate(() => new Promise(res => { const L = window.__hiDaily, t0 = performance.now(); (function poll() { const m = L.msToPerfect(); if (m != null && m > 800) { document.querySelector('.dy-run .hi-play').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', button: 0 })); return res(m); } if (performance.now() - t0 > 20000) return res(null); setTimeout(poll, 2); })(); }));
  ok(await P.waitFor(`${HD}.state().over`, 10000), `${eng} THE THUMB: airplane mode, a MISS on the phone (floor ${b.floor})`);
  await P.p.close({ runBeforeUnload: false });
  await sleep(4000);
  await P.ctx.setOffline(false);
  await P.open();
  await P.run(); await P.play();
  ok(await P.waitFor("(() => { const c = document.querySelector('.dy-run .dy-hr-end'); return !!c && c.dataset.floors != null; })()", 40000), `${eng} THE THUMB: the daily opened again → the end card, never RESUME`);
  const end = await P.ev("(() => { const c = document.querySelector('.dy-run .dy-hr-end'); return { floors: Number(c.dataset.floors), ended: c.dataset.ended || '', text: c.innerText.replace(/\\s+/g, ' ') }; })()");
  const rec = await dbGet(`dly/highrise/${leg0.day}/p/${P.pid}`);
  ok(end.ended === 'hold' && /NOT HELD/.test(end.text) && end.floors === b.floor && rec && rec.f === b.floor && rec.h === 0 && rec.o === 'hold', `${eng} THE THUMB: the miss STANDS — ENDED at the server's ${rec && rec.f} floors ("${end.text.slice(0, 80)}"), no hold spent`);
  await P.ctx.close();
}

async function webkit() {
  const browser = await pw.webkit.launch();
  try {
    const P = await phone(browser, 'webkit', 'HHWK');
    await hideScenes(P, 'webkit');
    ok(!P.errs.length, `webkit: no page error (${P.errs.slice(0, 3).join(' | ') || 'none'})`);
    await P.ctx.close();
    await thumb(browser, 'webkit');
  } finally { await browser.close(); }
}

let fatal = null;
try {
  if (ONLY !== 'webkit') await chromium();
  if (ONLY !== 'chromium' && ONLY !== 'refresh') await webkit();
} catch (e) { fatal = e; console.log('FATAL', e && e.stack || e); }
console.log(`\nTHE MARK's LAG (its stamp − the hide on the leg's clock): ${lags.map(x => `${x.scene} ${ms(x.lag)}`).join(' · ')}`);
console.log(`${n - fails.length}/${n} checks passed`);
if (fails.length || fatal) { console.log('FAILED:\n  ' + [...fails, ...(fatal ? [`FATAL ${fatal.message}`] : [])].join('\n  ')); process.exit(1); }
