// JAYWALK — THE TALL SCREEN (Dec 15 — docs/games/passes/jaywalk-tall.md · docs/jaywalk.md "THE BOTTOM BAND"): NO BLACK BAND IN THE HOME-SCREEN APP.
// The owner's iPhone 16 Pro, the home-screen app, night: the bottom ~20 % FLAT BLACK under a HARD EDGE, all run. Two causes, three parts:
//   short — THE SHORT PAGE: an iPhone home-screen app whose page iOS laid out SHORT of the screen (the window = the screen, the page's own box
//           `short` pt less — emulated: the viewport that short, `screen` the phone's, the app's user agent, display mode + safe areas). The real
//           game's stage + canvas must run to the SCREEN's foot (tall.js + css). A LAYOUT check: Chromium never paints past its own window, so
//           the rows under the short page can't be captured here — the box iOS paints is what is checked.
//   lab   — THE BLACKOUT, held still (/jaywalk-lab, the game's own scene): every size, day + night, the start + mid-run with the wall 2.5 · 3.5 ·
//           5 lanes behind the kid (a steady run sits at 3–5; the old checks held it at 5 only) → the bottom 25 %: no FLAT-BLACK band, no HARD EDGE into black.
//   run   — THE REAL RUN: the real game at 402 × 874 (the owner's phone), a steady bot past lane 60, a frame sampled every 0.7 s → none with a band.
//           Its shots (start + mid-run, night + day) → outDir (`--tag=before|after` names them).
// A band = a run of FLAT-BLACK rows (kit/jaywalk-foot.mjs: ≥ 97 % of the row near-black) ≥ BAND_PART of the screen's height; the vignette's last
// few px are not one. On the emulators + scripts/serve.mjs --emu (NEVER THE LIVE SITE).
//   node tests/integration/jaywalk-tall.mjs "<chromium>" [outDir] [--only=short,lab,run] [--tag=after]      E2E_BASE (default :5173)
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { footOf } from './kit/jaywalk-foot.mjs';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.env.E2E_BASE || 'http://localhost:5173', argv = process.argv.slice(2), OUT = argv[1] && !argv[1].startsWith('--') ? argv[1] : '';
const opt = k => { const a = argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : ''; };
const ONLY = opt('only').split(',').filter(Boolean), on = k => !ONLY.length || ONLY.includes(k), TAG = opt('tag');
if (OUT) mkdirSync(OUT, { recursive: true });
/** the phones: [w, h, the status bar (safe top), the home bar (safe bottom)] — the standalone app's full window (no browser bars, viewport-fit=cover) */
const SIZES = [[402, 874, 62, 34], [440, 956, 62, 34], [393, 852, 59, 34], [430, 932, 59, 34], [375, 667, 20, 0]];
/** a band this tall (a share of the screen's height) is a band; the edge vignette's last few px are not */
export const BAND_PART = 0.015;
/** a hard edge into black: the light falls this much within EDGE_SPAN px */
export const EDGE_MAX = 0.05;
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fails = [];
let n = 0;
const ok = (c, what) => { n++; if (!c) fails.push(what); console.log(c ? 'OK  ' : 'FAIL', what); };
const bandOf = (f, h) => f.flatRun * (h / f.screenRows);
const clean = (f, h) => bandOf(f, h) < h * BAND_PART && f.edge <= EDGE_MAX;
const say = (f, h) => `band ${Math.round(bandOf(f, h))} pt (${(100 * bandOf(f, h) / h).toFixed(1)} %) · edge ${f.edge}`;

const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 300000, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const UP = '!!(window.__district && window.__district.harbor() && window.__district.harbor().shown) && !!window.__arcade && window.__arcade.state.ready && !!window.__arcade.state.uid';
const G = 'window.__jwGame';

/** a phone in the real game, at the start line (TAP TO START). `app` = the home-screen app: { st, sb, short } (the page `short` pt short of the screen) */
async function realGame(w, h, slot, app = null) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  await p.setViewport({ width: w, height: h - (app ? app.short : 0), deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  if (app) {
    await p.setUserAgent(IPHONE_UA);
    const cdp = await p.createCDPSession();
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h - app.short, deviceScaleFactor: 2, mobile: true, screenWidth: w, screenHeight: h });
    try { await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'display-mode', value: 'standalone' }] }); } catch { /* the user agent + navigator.standalone say it */ }
    await p.evaluateOnNewDocument(() => { Object.defineProperty(navigator, 'standalone', { configurable: true, get: () => true }); });
    await p.evaluateOnNewDocument((t, bb) => { addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = `:root{--safe-t:${t}px !important;--safe-b:${bb}px !important}`; document.head.append(s); }); }, app.st, app.sb);
  }
  await p.evaluateOnNewDocument(s => { try { localStorage.setItem('nd:entered', '1'); localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: 'TALL', color: 'cyan', avatar: 'bolt' })); } catch { /* fine */ } }, slot);
  const waitFor = async (js, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* navigating */ } await sleep(50); } return false; };
  await p.goto(guardUrl(`${BASE}/?emu&slot=${slot}&city=2&when=2026-11-10T20:30`, 'jaywalk-tall.mjs'), { waitUntil: 'domcontentloaded' });
  if (!await waitFor(UP, 60000)) throw new Error('the city never came up');
  const boxOf = sel => p.evaluate(q => { const el = document.querySelector(q); if (!el) return null; const x = el.getBoundingClientRect(); return [x.left + x.width / 2, x.top + x.height / 2]; }, sel);
  // (THE WAITS RULE: the target has stopped moving — the same box three samples running — then tap it)
  const tap = async sel => { let r = await boxOf(sel), same = 0; for (let i = 0; same < 3 && i < 80; i++) { await sleep(50); const q = await boxOf(sel); if (!q) { r = null; same = 0; continue; } same = r && Math.abs(q[0] - r[0]) + Math.abs(q[1] - r[1]) < 0.5 ? same + 1 : 0; r = q; } if (!r) throw new Error(`no ${sel}`); await p.touchscreen.tap(r[0], r[1]); };
  await tap('.nd-tab-play');
  if (!await waitFor("!!document.querySelector('.nd-shelf-sheet.is-in .nd-shelf-row[data-game=\"jaywalk\"]')", 8000)) throw new Error('no shelf');
  await tap('.nd-shelf-row[data-game="jaywalk"]');
  if (!await waitFor("!!document.querySelector('.nd-card-sheet.is-in .nd-card-solo')", 8000)) throw new Error('no card');
  await tap('.nd-card-solo');
  if (!await waitFor(`!!document.querySelector('.jw-game canvas.jw-canvas') && !!${G} && ${G}.state().waiting`, 30000)) throw new Error('no start line');
  return { p, ctx, errs, waitFor, look: async lk => { await p.evaluate(l => import('/js/games/kit/look.js').then(m => m.saveLook(l)), lk); await waitFor(`${G}.state().info && ${G}.state().info.look === '${lk}'`, 8000); } };
}

// ---- short: THE SHORT PAGE (the layout) — the stage to the screen's foot, the whole screen captured
if (on('short')) for (const [w, h, st, sb] of SIZES) for (const short of w === 402 ? [st, 175] : [st]) {
  const P = await realGame(w, h, `jt${w}${short}`, { st, sb, short });
  await sleep(1200);   // (fillStage's second look at 600 ms)
  const m = await P.p.evaluate(() => { const s = document.querySelector('.jw-stage').getBoundingClientRect(), c = document.querySelector('.jw-canvas').getBoundingClientRect(); return { inner: innerHeight, sh: screen.height, stage: Math.round(s.bottom), canvas: Math.round(c.bottom), short: document.querySelector('.jw-stage').dataset.short || '', full: document.querySelector('.jw-stage').classList.contains('jw-full'), alone: matchMedia('(display-mode: standalone)').matches }; });
  ok(m.stage >= m.sh - 1 && m.canvas >= m.sh - 1, `${w}×${h} home-screen app, its page ${short} pt short (the window ${m.inner} pt): the stage + canvas run to the screen's foot (${m.stage} · ${m.canvas} of ${m.sh}) — ${m.alone ? '100lvh' : ''}${m.full ? ' + the screen-height fallback' : ''}`);
  ok(!P.errs.length, `… no page errors${P.errs.length ? `: ${P.errs.join(' | ')}` : ''}`);
  await P.ctx.close();
}

// ---- lab: THE BLACKOUT held still — every size, day + night, the start + mid-run, the wall 2.5 · 3.5 · 5 lanes behind
if (on('lab')) {
  const SCENES = [
    { name: 'start', date: '2026-07-15', lane: 2, walls: [3.5, 5] },
    { name: 'mid', date: '2026-07-15', lane: 64, walls: [2.5, 3.5, 5] },
    { name: 'mid-winter', date: '2026-12-15', lane: 61, walls: [2.5, 3.5] },
  ];
  for (const [w, h] of SIZES) {
    const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e.message || e)));
    await p.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    for (const s of SCENES) for (const tod of ['night', 'noon']) {
      await p.goto(guardUrl(`${BASE}/jaywalk-lab?emu&preview=1&cv=2&seed=look3&tier=2&zoom=8&angle=straight&game=1&date=${s.date}&tod=${tod}`, 'jaywalk-tall.mjs'), { waitUntil: 'load' });
      await p.addStyleTag({ content: '.jw-bar, .jw-snd, .jw-seed, .jw-fps { display: none !important; }' });
      await p.waitForFunction("!!window.__jwLab && !!document.querySelector('canvas.jw-canvas')", { timeout: 30000 });
      await p.evaluate(() => window.__jwLab.ready);
      await p.waitForFunction("(() => { const s = window.__jwLab.view.season(); return !s || !s.any || s.ready !== false; })()", { timeout: 15000 }).catch(() => {});
      for (const wall of s.walls) {
        await p.evaluate(o => { const J = window.__jwLab; J.restart('solo', 'look3'); J.warp(o.lane, { x: 4500 }); J.setT(2400); J.freeze(true); J.wallAt(o.wall); }, { lane: s.lane, wall });
        await p.waitForFunction(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
        await sleep(900);
        const f = await footOf(p, { scale: 0.5, rows: h });
        ok(clean(f, h), `lab ${w}×${h} ${s.name} ${tod === 'noon' ? 'day' : 'night'}, the wall ${wall} behind: ${say(f, h)}`);
      }
    }
    ok(!errs.length, `lab ${w}×${h}: no page errors${errs.length ? `: ${errs.join(' | ')}` : ''}`);
    await ctx.close();
  }
}

// ---- run: THE REAL RUN at the owner's size — a steady bot past lane 60, every 0.7 s
if (on('run')) for (const lk of ['night', 'day']) {
  const [w, h] = SIZES[0], P = await realGame(w, h, `jtr${lk}`);
  await P.look(lk); await sleep(1500);
  await P.p.touchscreen.tap(w / 2, h * 0.6);
  await P.waitFor(`!${G}.state().waiting`, 8000);
  await P.p.evaluate(g => window.__jwGame.bot(true, { steady: true }), null);
  let frames = 0, bad = [], startShot = false, midShot = false, worst = null, last = { y: 0 };
  for (let i = 0; i < 260; i++) {
    await sleep(700);
    const g = await P.p.evaluate(() => { const s = window.__jwGame.state(); return { y: s.y, wall: s.wall, over: s.over }; });
    if (g.over) break;
    last = g;
    const f = await footOf(P.p, { scale: 0.5, rows: h }); frames++;
    if (!clean(f, h)) bad.push(`lane ${g.y} (wall ${(g.y - g.wall).toFixed(1)} behind): ${say(f, h)}`);
    if (!worst || bandOf(f, h) > bandOf(worst.f, h)) worst = { f, g };
    if (OUT && !startShot && g.y >= 2 && g.y - g.wall < 4) { startShot = true; await P.p.screenshot({ path: join(OUT, `run-start-${lk}-${w}${TAG ? `-${TAG}` : ''}.png`) }); }
    if (OUT && !midShot && g.y >= 60 && g.y - g.wall < 4) { midShot = true; await P.p.screenshot({ path: join(OUT, `run-mid-${lk}-${w}${TAG ? `-${TAG}` : ''}.png`) }); }
    if (g.y >= 66 && midShot) break;
  }
  ok(last.y >= 40 && frames >= 30, `run ${lk} ${w}×${h}: the steady bot reached lane ${last.y} (${frames} frames read)`);
  ok(!bad.length, `run ${lk}: no frame with a black band at the foot (${bad.length} of ${frames}${bad.length ? `: ${bad.slice(0, 4).join(' · ')}` : ''}; the worst: ${worst ? say(worst.f, h) : '—'})`);
  ok(!P.errs.length, `run ${lk}: no page errors${P.errs.length ? `: ${P.errs.join(' | ')}` : ''}`);
  await P.ctx.close();
}

await b.close();
console.log(`\n${n - fails.length} / ${n} passed${fails.length ? `\nFAILED:\n  ${fails.join('\n  ')}` : ''}`);
process.exit(fails.length ? 1 : 0);
