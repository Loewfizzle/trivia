// THE SHORT PAGE (COAST CLEAR — THREE FIXES, Dec 23 — docs/coastclear.md "THE SHORT PAGE"; js/daily/tall.js): an iPhone's home-screen app whose page iOS
// lays out one status bar SHORT of the screen — a daily's run must still fill it to its foot. The REAL overlay + view (daily-tall.html), no Firebase.
//   node tests/integration/daily-tall.mjs "<chromium>" [outDir] [--games=coastclear,password,glow] [--only=short,safari,leave,clocks] [--old=<base>] [--tag=after]
//   E2E_BASE (default http://localhost:5173 — `scripts/serve.mjs <port> --emu` for `leave`, any serve.mjs for the rest)
// TWO EMULATIONS (Chromium has no such fault; NO CLAIM about a real iPhone is made here):
//   layout — the window itself `st` pt shorter than `screen` (100lvh is short too → the measured fallback). Chromium paints nothing past its window: boxes only
//   paint  — the window as tall as the screen, the page's own box (every fixed layer's) `st` pt short — so the rows under it are painted + tappable: 100lvh reaches
// Both must equal THE FULL SCREEN's own layout (`full` — the same phone with no fault), box for box.
//   short  — 402 × 874 (62 pt) · 430 × 932 (59 pt), night + day, every screen: the screen's box to the foot · every box = the full phone's · every control
//            over the home bar · the last rows painted (the paint emulation's pixels = the full phone's) · real taps land · nothing smaller than the short page's
//            (the sizes printed) · a lock + reopen, the page re-laid out while away, a turn, a resume — still full
//   safari — a browser tab at 402 × 714 · 430 × 746 · 390 × 664 · 1440 × 900: every box identical to the code before (--old)
//   leave  — the real app (the emulators): the city, #stage, <html> + <body> as before the run
//   clocks — THE TWO CLOCKS: the LED = the result (coastclear only)
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { settle, frames } from './kit/settle.mjs';
import { planned } from './kit/planned.mjs';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.env.E2E_BASE || 'http://localhost:5173', argv = process.argv.slice(2), OUT = argv[1] && !argv[1].startsWith('--') ? argv[1] : '';
const opt = k => { const a = argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : ''; };
const list = k => opt(k).split(',').filter(Boolean), ONLY = list('only'), on = k => !ONLY.length || ONLY.includes(k), TAG = opt('tag') || 'after', OLD = opt('old');
const GAMES = list('games').length ? list('games') : ['coastclear'];
if (OUT) mkdirSync(OUT, { recursive: true });
const PHONES = [[402, 874, 62, 34], [430, 932, 59, 34]], TABS = [[402, 714], [430, 746], [390, 664], [1440, 900]];
const VIEWS = { coastclear: ['play', 'clear', 'caught'], password: ['play', 'crack', 'fail'], glow: ['rules', 'welcome', 'play', 'end'] };
const SLOW = Number(process.env.SLOW || 1);   // (a one-core machine: every wait's cap longer — never a check's own number)
let n = 0; const fails = [];
const ok = (c, what) => { n++; if (!c) fails.push(what); console.log(c ? 'OK  ' : 'FAIL', what); return !!c; };
planned('daily-tall', Number(opt('planned')) || 1, () => n, { part: !!ONLY.length || !opt('planned') });
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 300000, args: ['--autoplay-policy=no-user-gesture-required'] });

/** one phone on daily-tall.html. how: 'full' | 'layout' | 'paint' (the home-screen app) | 'tab' (a browser tab) */
async function phone(base, { w, h, st = 0, sb = 0, how, game, view, look, q = '' }) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [], app = how !== 'tab', wide = w > 700;
  p.on('pageerror', e => errs.push(String(e.message || e)));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon/.test(m.text())) errs.push(m.text()); });
  const vh = how === 'layout' ? h - st : h;
  await p.setViewport({ width: w, height: vh, deviceScaleFactor: 2, isMobile: !wide, hasTouch: !wide });
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);   // (still: two pages' boxes + pixels can be compared)
  const cdp = await p.createCDPSession();
  const metrics = (H, W = w, land = false) => cdp.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: true, screenWidth: w, screenHeight: h, ...(land ? { screenOrientation: { type: 'landscapePrimary', angle: 90 } } : {}) });
  if (app) {
    await p.setUserAgent(IPHONE); await metrics(vh);
    await p.evaluateOnNewDocument((t, bb, short) => {
      Object.defineProperty(navigator, 'standalone', { configurable: true, get: () => true });
      addEventListener('DOMContentLoaded', () => { const s = document.createElement('style');
        s.textContent = `:root{--safe-t:${t}px !important;--safe-b:${bb}px !important}` + (short ? `html,body{overflow:visible !important}body{min-height:0 !important;height:${short}px !important;transform:translateZ(0)}` : ''); document.head.append(s); });
    }, st, sb, how === 'paint' ? h - st : 0);
  }
  await p.goto(guardUrl(`${base}/tests/integration/daily-tall.html?game=${game}&view=${view}&look=${look}${q}`, 'daily-tall'), { waitUntil: 'load' });
  await p.waitForFunction('document.body.dataset.ready', { timeout: 40000 * SLOW });
  if (await p.evaluate(() => document.body.dataset.ready) === 'error') throw new Error(`${game} ${view} ${look} ${how}: the page never got there — ${errs.join(' | ')}`);
  await p.evaluate(() => document.fonts.ready.then(() => 1));
  await still(p);
  return { p, ctx, cdp, errs, metrics, w, h, st, sb };
}
/** the boxes have stopped moving: the same list three reads running, ≥ 700 ms after the page is up (the module's second look at 600) */
async function still(p) {
  let last = '', same = 0; const t0 = Date.now();
  await settle(async () => { const s = JSON.stringify(await boxes(p)); same = s === last ? same + 1 : 0; last = s; return same; }, v => v >= 3 && Date.now() - t0 > 900, 20000 * SLOW, 150);
}
/** every box a player can see: 'n tag.class' → [left, top, width, height] — a picture fetched AHEAD (the other look's, the next door's: opacity 0 / 0.004)
 *  is not one: how many are in the page is a matter of how long it has been open (the same code differed from itself by them) · nor is a holder with
 *  nothing of its own to paint whose children are all unseen (THE PASSWORD's door light: sized only if a fit came before the server's answer — a race) */
const boxes = p => p.evaluate(() => {
  const o = {}, seen = new Map(); let i = 0;
  const op = e => { if (!e || e === document.body) return 1; if (!seen.has(e)) seen.set(e, Number(getComputedStyle(e).opacity) * op(e.parentElement)); return seen.get(e); };
  const bare = e => { if (!e.children.length || [...e.children].some(c => op(c) >= 0.01) || [...e.childNodes].some(c => c.nodeType === 3 && c.data.trim())) return false; const c = getComputedStyle(e); return c.backgroundImage === 'none' && /, 0\)$|transparent/.test(c.backgroundColor) && c.boxShadow === 'none' && !parseFloat(c.borderTopWidth); };
  for (const e of document.querySelectorAll('.dy-overlay, .dy-overlay *')) {
    const r = e.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0) || op(e) < 0.01 || bare(e) || e.closest('.cc-diag')) continue;
    o[`${i++} ${e.tagName.toLowerCase()}.${String(e.className && e.className.baseVal != null ? e.className.baseVal : e.className).split(' ')[0]}`] = [r.left, r.top, r.width, r.height].map(v => Math.round(v * 100) / 100);
  }
  return o;
});
const differ = (a, z, tol = 0.02) => { const A = Object.entries(a), Z = Object.entries(z), out = []; if (A.length !== Z.length) out.push(`${A.length} boxes / ${Z.length}`); for (let i = 0; i < Math.min(A.length, Z.length) && out.length < 4; i++) if (A[i][0] !== Z[i][0] || A[i][1].some((v, k) => Math.abs(v - Z[i][1][k]) > tol)) out.push(`${A[i][0]} ${A[i][1]} / ${Z[i][0]} ${Z[i][1]}`); return out; };
/** the run's screen, its controls (what a finger is meant for), the sizes a player sees */
const read = p => p.evaluate(() => {
  const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }, all = s => [...document.querySelectorAll(s)].filter(e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && !e.closest('[hidden]'); });
  const look = document.body.dataset.look, ctl = all('.dy-overlay button, .dy-overlay .cc-cell, .dy-overlay [data-key]');
  const glass = all('.cc-glass').filter(g => g.dataset.k === look), F = window.__glowRun && window.__glowRun.fit && window.__glowRun.fit(), min = (xs, f) => (xs.length ? Math.round(Math.min(...xs.map(f)) * 100) / 100 : null);
  return { over: R(document.querySelector('.dy-overlay')), stage: R(document.querySelector('.dy-stage')), ctl: ctl.map(e => ({ n: (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 18) || e.className, ...R(e) })),
    size: { square: min(all('.cc-cell'), e => R(e).w), 'square h': min(all('.cc-cell'), e => R(e).h), glass: min(glass, e => R(e).h), 'glass w': min(glass, e => R(e).w), harbor: min(all('.cc-mc'), e => R(e).w),
      tile: min(all('.pw-grid.is-cur .pw-tile'), e => R(e).w), key: min(all('.pw-kb button, .pw-kb [data-k]'), e => R(e).h), 'key w': min(all('.pw-kb button, .pw-kb [data-k]'), e => R(e).w),
      pad: F ? Math.round(F.pad * 100) / 100 : null, gap: F ? Math.round(F.gap * 100) / 100 : null, button: min(all('.dy-overlay .btn'), e => R(e).h) } };
});
const sizes = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v != null));
/** two shots of the same rows: the share of pixels that differ by more than 24 in a channel · and how flat the rows are (the strip's own colour) */
const pixels = (p, A, B, from, h) => p.evaluate(async (a, z, y0, H) => {
  const px = async s => { const i = new Image(); i.src = `data:image/png;base64,${s}`; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); const k = i.height / H; return x.getImageData(0, Math.round(y0 * k), i.width, i.height - Math.round(y0 * k)).data; };
  const [P, Q] = [await px(a), await px(z)]; let bad = 0, flat = 0; const m = P.length / 4;
  for (let i = 0; i < P.length; i += 4) { if (Math.max(Math.abs(P[i] - Q[i]), Math.abs(P[i + 1] - Q[i + 1]), Math.abs(P[i + 2] - Q[i + 2])) > 24) bad++; if (P[i] === P[0] && P[i + 1] === P[1] && P[i + 2] === P[2]) flat++; }
  return { diff: Math.round(1000 * bad / m) / 10, flat: Math.round(1000 * flat / m) / 10 };
}, A, B, from, h);
const shot = p => p.screenshot({ encoding: 'base64' });

// ---------------------------------------------------------------------------------------------------------------- short
if (on('short')) for (const game of GAMES) for (const [w, h, st, sb] of PHONES) for (const view of VIEWS[game]) for (const look of ['night', 'day']) {
  const at = `${game} ${view} ${look} ${w}×${h}`, o = { w, h, st, sb, game, view, look };
  const F = await phone(BASE, { ...o, how: 'full' }), full = await boxes(F.p), fr = await read(F.p), fs = await shot(F.p);
  // what the short page gives with no fix = a phone that much shorter: the sizes BEFORE
  const S = await phone(BASE, { ...o, h: h - st, how: 'full' }), before = sizes((await read(S.p)).size); await S.ctx.close();
  for (const how of ['layout', 'paint']) {
    const P = await phone(BASE, { ...o, how }), r = await read(P.p), d = differ(await boxes(P.p), full);
    ok(Math.abs(r.over.b - h) < 1 && Math.abs(r.stage.b - h) < 1, `${at}, the page ${st} pt short (${how}): the screen runs to the foot (${r.stage.b.toFixed(1)} of ${h})`);
    ok(!d.length, `… every box where the full phone has it${d.length ? ` — ${d.join(' · ')}` : ` (${Object.keys(full).length})`}`);
    const low = r.ctl.filter(c => c.b > h - sb + 0.5 || c.t < st - 0.5);
    ok(r.ctl.length > 0 && !low.length, `… every control between the status bar and the home bar (${r.ctl.length}, the lowest foot ${Math.max(...r.ctl.map(c => c.b)).toFixed(1)} ≤ ${h - sb})${low.length ? ` — ${low.slice(0, 3).map(c => `${c.n} ${c.t.toFixed(0)}–${c.b.toFixed(0)}`).join(' · ')}` : ''}`);
    if (how === 'layout') { const now = sizes(r.size), small = Object.keys(before).filter(k => now[k] < before[k] - 0.02);
      ok(!small.length, `… nothing smaller, before → after: ${Object.keys(before).map(k => `${k} ${before[k]} → ${now[k]}`).join(' · ')}${small.length ? ` — SMALLER: ${small.join(', ')}` : ''}`); }
    else {
      const s = await shot(P.p), x = await pixels(P.p, s, fs, h - st, h);
      ok(x.diff < 1.5 && x.flat < 90, `… the last ${st} pt are the painting: ${x.diff} % of their pixels unlike the full phone's, ${x.flat} % one flat colour`);
      if (OUT) await P.p.screenshot({ path: join(OUT, `${game}-${view}-${look}-${w}-${TAG}.png`) });
      await taps(P, { game, view, at });
    }
    ok(!P.errs.length, `… no page error${P.errs.length ? `: ${P.errs.slice(0, 3).join(' | ')}` : ''}`);
    if (how === 'layout' && look === 'night') await away(P, { at, full, F, h, st, view, game });
    await P.ctx.close();
  }
  void fr; await F.ctx.close();
}

/** real touches at what is drawn (the paint emulation — the rows under the short page take them too) */
async function taps(P, { game, view, at }) {
  const p = P.p, touch = (x, y) => p.touchscreen.tap(x, y);
  if (game === 'coastclear' && view === 'play') {
    const cell = await p.evaluate(() => { const s = window.__tall.safe(); return s[s.length - 1]; });   // (the lowest square still shut that is safe)
    // where the CANVAS draws it: the fit's own board in the screen's box — the tap goes there, never to the tap target's box
    const [x, y] = await p.evaluate(i => { const f = window.__coastclear.fit().board, a = window.__coastclear.fitAll().board, r = document.querySelector('.dy-stage').getBoundingClientRect(); return [r.left + f.x + (i % 9) * (a.c + a.g) + a.c / 2, r.top + f.y + Math.floor(i / 9) * (a.c + a.g) + a.c / 2]; }, cell);
    await touch(x, y);
    const open = await settle(() => p.evaluate(i => window.__coastclear.view().open.some(c => c[0] === i), cell), v => v, 6000 * SLOW);
    ok(open, `… a touch where square ${cell} is drawn (${x.toFixed(0)}, ${y.toFixed(0)}) digs that square`);
    const bb = await p.evaluate(() => { const r = document.querySelector('.cc-mode-b[data-m="buoy"]').getBoundingClientRect(); return [r.left + r.width / 2, r.bottom - 5]; });
    await touch(...bb);
    ok(await settle(() => p.evaluate(() => window.__coastclear.mode()), v => v === 'buoy', 4000 * SLOW) === 'buoy', `… a touch at BEACON's foot (y ${bb[1].toFixed(0)}) switches to it`);
  } else if (game === 'password' && view === 'play') {
    for (const k of ['Q', 'M']) { const r = await p.evaluate(c => { const e = [...document.querySelectorAll('.pw-kb button')].find(x => (x.textContent || x.getAttribute('aria-label') || '').trim().toUpperCase() === c); if (!e) return null; const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.bottom - 4]; }, k); if (r) await touch(...r); ok(!!r && await settle(() => p.evaluate(() => window.__password.typed()), v => v.endsWith(k), 4000 * SLOW).then(v => v.endsWith(k)), `… a touch at the ${k} key's foot (y ${r ? r[1].toFixed(0) : '?'}) types ${k}`); }
  } else if (game === 'glow' && view === 'play') {
    // (a swipe over a real word's drawn pads, by the fit's own boxes)
    const w = await p.evaluate(() => { const [word, path] = window.__tall.words.filter(x => x[1].some(i => i >= 12)).sort((a, z) => a[0].length - z[0].length)[0], f = window.__glowRun.fit(), r = document.querySelector('.dy-stage').getBoundingClientRect(); return { word, pts: path.map(i => [r.left + f.pads[i].x + f.pads[i].w / 2, r.top + f.pads[i].y + f.pads[i].h / 2]) }; });
    await p.touchscreen.touchStart(...w.pts[0]); for (const q of w.pts.slice(1)) { await p.touchscreen.touchMove(...q); await frames(p, 1); } await p.touchscreen.touchEnd();
    ok((await settle(() => p.evaluate(() => window.__glowRun.R().found), v => v.includes(w.word), 5000 * SLOW)).includes(w.word), `… a swipe over the pads drawn for ${w.word} finds it`);
  } else if (game === 'glow' && view !== 'end') { /* (the welcome's cards sit on the pads: their boxes are checked above) */
  } else {
    const at2 = await p.evaluate(() => { const e = [...document.querySelectorAll('.dy-overlay button')].find(x => x.textContent.trim() === 'BACK TO THE DAILIES' && x.getBoundingClientRect().height > 0), r = e && e.getBoundingClientRect(); return r ? [r.left + r.width / 2, r.bottom] : null; });
    const has = !!at2, [x, foot] = at2 || [0, 0];
    if (has) await touch(x, foot - 4);
    ok(has && await settle(() => p.evaluate(() => !document.querySelector('.dy-run')), v => v, 6000 * SLOW), `… a touch at BACK TO THE DAILIES' foot (y ${(foot - 4).toFixed(0)}) leaves the run`);
  }
}
/** the phone locked + reopened (the page laid out whole, then short again), a turn, a resume */
async function away(P, { at, full, F, h, st, view, game }) {
  const p = P.p, foot = () => p.evaluate(() => document.querySelector('.dy-stage').getBoundingClientRect().bottom), good = v => Math.abs(v - h) < 1;
  const see = on2 => p.evaluate(v => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (v ? 'visible' : 'hidden') }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => !v }); document.dispatchEvent(new Event('visibilitychange')); if (v) dispatchEvent(new Event('pageshow')); }, on2);
  await see(false); await P.metrics(h); await frames(p); await P.metrics(h - st); await see(true); await still(p);
  let d = differ(await boxes(p), full); const f1 = await foot();
  ok(good(f1) && !d.length, `${at}: locked + reopened, the page re-laid out meanwhile — still the full phone's, box for box (${f1.toFixed(1)})${d.length ? ` — ${d.join(' · ')}` : ''}`);
  await P.metrics(P.w, h - st, true); await frames(p); await P.metrics(h - st); await still(p);
  d = differ(await boxes(p), full); const f2 = await foot();
  ok(good(f2) && !d.length, `… turned sideways + back: the same (${f2.toFixed(1)})${d.length ? ` — ${d.join(' · ')}` : ''}`);
  if (view === 'end' || view === 'rules') return;   // (glow's finished run / its rules card on the next visit are other screens)
  for (const q of [p, F.p]) { await q.evaluate(() => window.__tallClose()); await q.evaluate(() => window.__tallOpen()); await still(q); }   // (against the full phone RESUMED too)
  const f3 = await foot(); d = game === 'glow' ? [] : differ(await boxes(p), await boxes(F.p));   // (GLOW's clock runs: its count-in is another frame each time)
  ok(good(f3) && !d.length, `… left + opened again (a resume): to the foot (${f3.toFixed(1)})${d.length ? ` — ${d.join(' · ')}` : ''}`);
}

// ---------------------------------------------------------------------------------------------------------------- safari
if (on('safari') && OLD) for (const game of GAMES) for (const [w, h] of TABS) for (const view of VIEWS[game]) for (const look of ['night', 'day']) {
  const o = { w, h, how: 'tab', game, view, look }, A = await phone(OLD, o), Z = await phone(BASE, o), a = await boxes(A.p), z = await boxes(Z.p), d = differ(a, z, 0);
  ok(!d.length && Object.keys(a).length > 20, `a browser tab, ${game} ${view} ${look} ${w}×${h}: all ${Object.keys(a).length} boxes identical to before${d.length ? ` — ${d.join(' · ')}` : ''}`);
  await A.ctx.close(); await Z.ctx.close();
}

// ---------------------------------------------------------------------------------------------------------------- clocks
if (on('clocks') && GAMES.includes('coastclear')) {
  const led = p => p.evaluate(() => ({ led: (document.querySelector('.cc-led').getAttribute('aria-label') || '').replace('the time ', ''), clock: window.__coastclear.state().clock, res: ((document.querySelector('.cc-end-n') || {}).textContent || (/(\d+:\d\d)/.exec((document.querySelector('.cc-end-line') || {}).textContent || '') || [])[1] || '') }));
  for (const [view, base] of [['clear', 125], ['caught', 35]]) for (const ms of [400, 600]) {
    // (a resumed end screen: START hands back a run already over)
    let P = await phone(BASE, { w: 402, h: 874, st: 62, sb: 34, how: 'full', game: 'coastclear', view, look: 'night', q: `&endms=${base * 1000 + ms}` }), v = await led(P.p);
    ok(/^\d+:\d\d$/.test(v.led) && v.led === v.res && v.clock === v.led, `a resumed ${view}, over at …${ms / 1000} s: the LED ${v.led} = the result ${v.res}`);
    await P.ctx.close();
    // (the live end: the last move made here)
    P = await phone(BASE, { w: 402, h: 874, st: 62, sb: 34, how: 'full', game: 'coastclear', view: 'play', look: 'night', q: `&endms=${base * 1000 + ms}` });
    const before = (await led(P.p)).clock;
    if (view === 'clear') await P.p.evaluate(() => { const [c] = window.__tall.last(); window.__coastclear.resync().then(() => window.__coastclear.tap(c)); });
    else for (let i = 0; i < 3; i++) { await P.p.evaluate(() => { const V = window.__coastclear.view(), bu = new Set(window.__coastclear.buoys()), L = [...window.__tall.L]; const c = L.find(x => !V.lit.includes(x)); if (bu.has(c)) window.__coastclear.long(c); window.__coastclear.tap(c); }); await settle(() => P.p.evaluate(() => window.__coastclear.state().pending), x => x === 0, 6000 * SLOW); }
    await settle(() => P.p.evaluate(() => window.__coastclear.state().end), x => x, 10000 * SLOW);
    v = await led(P.p);
    ok(/^\d+:\d\d$/.test(before) && v.res && v.led === v.res, `a live ${view}, over at …${ms / 1000} s: the LED ${v.led} = the result ${v.res} (it ran at ${before})`);
    const dg = await P.p.$('.cc-diag'); ok(!dg, `… no readout in the page, the owner's START and all${dg ? ' — .cc-diag is there' : ''}`);
    await P.ctx.close();
  }
}

// ---------------------------------------------------------------------------------------------------------------- leave: the real app
if (on('leave')) for (const game of GAMES) {
  const [w, h, st, sb] = PHONES[0], ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [], slot = `tl${game[0]}${Date.now() % 1e5}`;
  p.on('pageerror', e => errs.push(String(e.message || e)));
  await p.setUserAgent(IPHONE); await p.setViewport({ width: w, height: h - st, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await (await p.createCDPSession()).send('Emulation.setDeviceMetricsOverride', { width: w, height: h - st, deviceScaleFactor: 2, mobile: true, screenWidth: w, screenHeight: h });
  await p.evaluateOnNewDocument((t, bb, s) => { Object.defineProperty(navigator, 'standalone', { configurable: true, get: () => true }); addEventListener('DOMContentLoaded', () => { const e = document.createElement('style'); e.textContent = `:root{--safe-t:${t}px !important;--safe-b:${bb}px !important}`; document.head.append(e); }); try { localStorage.setItem('nd:entered', '1'); localStorage.setItem(`na:${s}:profile`, JSON.stringify({ name: 'TALLY', color: 'cyan', avatar: 'bolt' })); } catch { /* fine */ } }, st, sb, slot);
  await p.goto(guardUrl(`${BASE}/?emu&slot=${slot}`, 'daily-tall'), { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(s => !document.getElementById('boot') && !!window.__arcade && !!(JSON.parse(localStorage.getItem(`na:${s}:me`) || 'null') || {}).pid && !!(window.__district && window.__district.harbor() && window.__district.harbor().shown), { timeout: 60000 * SLOW }, slot);
  const look = () => p.evaluate(() => { const R = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(v => Math.round(v * 10) / 10).join(' '); }, S = document.getElementById('stage'), scene = document.querySelector('.nd-scene'), cv = document.querySelector('.nd-scene canvas');
    return { stage: `${R(S)} | ${S.style.cssText} | ${S.className} | ${getComputedStyle(S).height}`, html: `${document.documentElement.style.cssText.replace(/--[\w-]+:[^;]+;?/g, '').trim()} | ${R(document.documentElement)}`, body: `${document.body.style.cssText} | ${R(document.body)} | ${document.body.dataset.daily || ''} | ${document.body.dataset.theme || ''}`, scene: scene ? `${R(scene)} | ${scene.className}` : '', canvas: cv ? `${R(cv)} | ${cv.width}×${cv.height}` : '', dock: [...document.querySelectorAll('.nd-flank button')].map(R).join(','), over: document.querySelectorAll('.dy-overlay').length }; });
  let last = ''; await settle(async () => { const s = JSON.stringify(await look()), v = s === last; last = s; return v; }, v => v, 15000 * SLOW, 400);
  const was = await look(), hook = { coastclear: '__coastclear', password: '__password', glow: '__glowRun' }[game];
  await p.evaluate(id => import('/js/store.js').then(m => m.setState({ daily: { v: 'run', id } })), game);
  await p.waitForFunction(k => !!window[k], { timeout: 30000 * SLOW }, hook);
  const inRun = await settle(() => p.evaluate(() => document.querySelector('.dy-run').getBoundingClientRect().bottom), v => Math.abs(v - h) < 1, 4000 * SLOW), mid = await look();
  ok(Math.abs(inRun - h) < 1 && mid.stage === was.stage && mid.scene === was.scene, `the real app, ${game}: the run fills the screen (${inRun.toFixed(1)} of ${h}); #stage + the city under it untouched`);
  await p.evaluate(() => import('/js/store.js').then(m => m.setState({ daily: null })));
  const now = await settle(look, v => JSON.stringify(v) === JSON.stringify(was), 8000 * SLOW), off = Object.keys(was).filter(k => was[k] !== now[k]);
  ok(!off.length, `… after leaving: #stage, the city, its dock, <html> + <body> exactly as before${off.length ? ` — ${off.map(k => `${k}: ${was[k]} → ${now[k]}`).join(' · ').slice(0, 600)}` : ''}`);
  ok(!errs.length, `… no page error${errs.length ? `: ${errs.slice(0, 3).join(' | ')}` : ''}`);
  await ctx.close();
}

await b.close();
console.log(`\n${n - fails.length} / ${n} passed${fails.length ? `\nFAILED:\n  ${fails.join('\n  ')}` : ''}`);
process.exit(fails.length ? 1 : 0);
