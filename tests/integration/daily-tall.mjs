// NOTHING CUT OFF (the owner, Dec 24 — docs/coastclear.md "THE SHORT PAGE"; js/daily/foot.js): a painted daily is laid out only in the height the phone really
// shows. The REAL overlay + view (daily-tall.html), no Firebase.
//   node tests/integration/daily-tall.mjs "<chromium>" [outDir] [--games=coastclear,password,glow] [--only=cut,shrink,same,ends,leave,clocks] [--old=<base>] [--tag=after]
//   E2E_BASE (default http://localhost:5173 — `scripts/serve.mjs <port> --emu` for `leave`, any serve.mjs for the rest)
// Chromium has no iPhone's fault; it is given the NUMBERS of one (a window of 812 on a screen of 874). NO CLAIM about a real iPhone is made here.
//   cut    — a window of 812 on an 874 screen, 873 on 932: EVERY key, square, pad, button + line of text ends inside the window (every control over the home bar
//            too), night + day, play + end, THE PASSWORD at both doors · the strip's colour = the picture's own foot · the phone's own report, once ·
//            a window that only the VISUAL viewport / innerHeight says is smaller than the layer: the smaller one wins
//   shrink — 874 → 812 → 874 in the middle of a run: fitted both times, back box for box, nothing typed / opened / marked is lost
//   same   — PLAY against the code before (--old), box for box: a full window (402 × 874 · 430 × 932, the home-screen app) + Safari (402 × 714 · 390 × 664)
//   ends   — the end screens in every window they may get (+ 375 × 667): whole, on screen, the longest results too · a double tap at the last move presses nothing
//   leave  — <html> + <body> as before after each game: the test page, then the real app (the emulators)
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
const GAMES = list('games').length ? list('games') : ['coastclear', 'password', 'glow'];
if (OUT) mkdirSync(OUT, { recursive: true });
const PHONES = [[402, 874, 62, 34, 812], [430, 932, 59, 34, 873]], TABS = [[402, 714], [390, 664]];
const PLAY = { coastclear: ['play'], password: ['play', 'play2'], glow: ['rules', 'welcome', 'play'] }, END = { coastclear: ['clear', 'caught'], password: ['crack', 'fail'], glow: ['end'] };
const SLOW = Number(process.env.SLOW || 1), POOL = Number(process.env.POOL || 4);   // (SLOW: a one-core machine: every wait's cap longer — never a check's own number · POOL: pages at once)
let n = 0; const fails = [];
const ok = (c, what) => { n++; if (!c) fails.push(what); console.log(c ? 'OK  ' : 'FAIL', what); return !!c; };
planned('daily-tall', Number(opt('planned')) || 1, () => n, { part: !!ONLY.length || !opt('planned') });
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 300000, args: ['--autoplay-policy=no-user-gesture-required'] });
/** a few pages at a time (each its own context): what is checked is where things are, never how fast */
const pool = async (jobs, size = POOL) => { const left = jobs.slice(); await Promise.all(Array.from({ length: Math.min(size, left.length) }, async () => { while (left.length) await left.shift()(); })); };

/** one phone on daily-tall.html: a window of w × win on a screen of w × h · app = the home-screen app (else a browser tab) · fake: { inner, visual } = a number
 *  the page is TOLD while its layer stays as tall as the window · motion = moving pictures (else reduced: two pages can be compared) */
async function phone(base, { w, h, win = h, st = 0, sb = 0, app = true, game, view, look, q = '', fake = null, motion = false }) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon/.test(m.text())) errs.push(m.text()); });
  await p.setViewport({ width: w, height: win, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  if (!motion) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  const cdp = await p.createCDPSession();
  const metrics = H => cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: H, deviceScaleFactor: 2, mobile: true, screenWidth: w, screenHeight: h });
  if (app) { await p.setUserAgent(IPHONE); await metrics(win); }
  await p.evaluateOnNewDocument((isApp, t, bb, f) => {
    if (isApp) Object.defineProperty(navigator, 'standalone', { configurable: true, get: () => true });
    if (f && f.inner) Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => f.inner });
    if (f && f.visual) Object.defineProperty(visualViewport, 'height', { configurable: true, get: () => f.visual });
    window.__sent = []; const real = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = (u, d) => { if (/\/api\/log/.test(u) && d && d.text) { d.text().then(x => window.__sent.push(x)); return true; } return real(u, d); };
    addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = `:root{--safe-t:${t}px !important;--safe-b:${bb}px !important}`; document.head.append(s); });
  }, app, st, sb, fake);
  await p.goto(guardUrl(`${base}/tests/integration/daily-tall.html?game=${game}&view=${view}&look=${look}${q}`, 'daily-tall'), { waitUntil: 'load' });
  await p.waitForFunction('document.body.dataset.ready', { timeout: 40000 * SLOW });
  if (await p.evaluate(() => document.body.dataset.ready) === 'error') throw new Error(`${game} ${view} ${look}: the page never got there — ${errs.join(' | ')}`);
  await p.evaluate(() => document.fonts.ready.then(() => 1));
  await still(p);
  return { p, ctx, cdp, errs, metrics, w, h, win, st, sb };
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
/** what must end inside the window: the controls (keys, squares, buttons; GLOW WORDS' pads by its fit) + every line of text, typed or drawn on a canvas */
const read = p => p.evaluate(() => {
  const O = document.querySelector('.dy-overlay'), op = new Map(), seen = e => { if (!e || e === document.body) return 1; if (!op.has(e)) { const c = getComputedStyle(e); op.set(e, c.visibility === 'hidden' ? 0 : Number(c.opacity) * seen(e.parentElement)); } return op.get(e); };
  const R = (e, name) => { const r = e.getBoundingClientRect(); return { n: name || (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 22) || String(e.className), l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const real = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && seen(e) >= 0.01 && !e.closest('[hidden], .cc-sr, .gl-end-list'); };
  const ctl = [...O.querySelectorAll('button, .cc-cell, [data-k].gk-key')].filter(real).map(e => R(e)), F = window.__glowRun && window.__glowRun.fit && window.__glowRun.fit(), S = document.querySelector('.dy-stage').getBoundingClientRect();
  if (F && F.pads) F.pads.forEach((q, i) => ctl.push({ n: `pad ${i}`, l: S.left + q.x, t: S.top + q.y, r: S.left + q.x + q.w, b: S.top + q.y + q.h, w: q.w, h: q.h }));
  const text = [], W = document.createTreeWalker(O, NodeFilter.SHOW_TEXT);
  for (let t = W.nextNode(); t; t = W.nextNode()) { if (!t.data.trim() || !real(t.parentElement)) continue; const g = document.createRange(); g.selectNodeContents(t); for (const r of g.getClientRects()) if (r.width > 1) text.push({ n: t.data.trim().slice(0, 22), l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }); }
  for (const e of O.querySelectorAll('.cc-lc, .pw-tag canvas, .cc-end-nc, .gl-live canvas, .gl-end-seg')) if (real(e)) text.push(R(e, `${e.className || e.parentElement.className} (drawn)`));
  return { inner: innerHeight, w: innerWidth, stage: R(document.querySelector('.dy-stage')), layer: R(O), ctl, text, html: getComputedStyle(document.documentElement).backgroundColor, body: getComputedStyle(document.body).backgroundColor };
});
const cutBy = (xs, top, foot, w) => xs.filter(c => c.b > foot + 0.5 || c.t < top - 0.5 || c.l < -0.5 || c.r > w + 0.5);
const say = xs => (xs.length ? ` — CUT: ${xs.slice(0, 4).map(c => `${c.n} ${c.t.toFixed(0)}–${c.b.toFixed(0)}`).join(' · ')}${xs.length > 4 ? ` + ${xs.length - 4} more` : ''}` : '');
const low = xs => Math.max(...xs.map(c => c.b)).toFixed(1);
/** everything inside a window of `foot` pt */
function inside(r, { at, foot, st, sb }) {
  const c = cutBy(r.ctl, 0, foot, r.w), t = cutBy(r.text, 0, foot, r.w), bar = cutBy(r.ctl, st, foot - sb, r.w);
  ok(r.ctl.length > 0 && !c.length, `${at}: every key, square, pad + button ends inside the window (${r.ctl.length}, the lowest foot ${low(r.ctl)} of ${foot})${say(c)}`);
  ok(r.text.length > 0 && !t.length, `… every line of text too (${r.text.length}, the lowest ${low(r.text)})${say(t)}`);
  if (sb) ok(!bar.length, `… every control between the status bar + the home bar (≤ ${foot - sb})${say(bar)}`);
}
const shot = (p, o = {}) => p.screenshot({ encoding: 'base64', ...o });
const rgb = s => (/rgba?\((\d+), (\d+), (\d+)/.exec(s) || []).slice(1).map(Number);
/** the mean colour of the last `pt` rows of the window */
const footOf = async (p, pt) => p.evaluate(async (z, k) => { const i = new Image(); i.src = `data:image/png;base64,${z}`; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d', { willReadFrequently: true }), m = document.createElement('canvas'); m.width = i.width; m.height = i.height; m.getContext('2d').drawImage(i, 0, 0);
  const n2 = Math.round(k * i.width / innerWidth), d = m.getContext('2d').getImageData(0, i.height - n2, i.width, n2).data, s = [0, 0, 0]; for (let q = 0; q < d.length; q += 4) for (let e = 0; e < 3; e++) s[e] += d[q + e]; void x; return s.map(v => Math.round(v / (d.length / 4))); }, await shot(p), pt);

// ---------------------------------------------------------------------------------------------------------------- cut
if (on('cut')) await pool(GAMES.flatMap(game => PHONES.flatMap(([w, h, st, sb, win]) => [...PLAY[game], ...END[game]].flatMap(view => ['night', 'day'].map(look => async () => {
  const at = `${game} ${view} ${look}, a window of ${win} on a screen of ${w} × ${h}`, P = await phone(BASE, { w, h, win, st, sb, game, view, look }), r = await read(P.p);
  inside(r, { at, foot: win, st, sb });
  const foot = await footOf(P.p, 14), far = Math.max(...rgb(r.html).map((v, i) => Math.abs(v - foot[i])));
  ok(r.html === r.body && rgb(r.html).length === 3 && far <= 26, `… the strip's colour ${r.html} (body ${r.body}) = the picture's foot (${foot}), ${far} apart`);
  if (view === PLAY[game][0] && look === 'night') {
    await settle(() => P.p.evaluate(() => window.__sent.length), v => v > 0, 5000 * SLOW);
    const sent = (await P.p.evaluate(() => window.__sent)).map(x => JSON.parse(x)).filter(x => x.r && x.r.kind === 'shortpage'), t = sent[0] ? sent[0].r.text : '';
    ok(sent.length === 1 && [`by ${h - win} pt`, `innerHeight ${win}`, `screen ${w} × ${h}`, `safe ${st} 0 ${sb} 0`, `dvh ${win}`, 'iOS 18.1', `game 0 0 ${w} × ${win}`].every(x => t.includes(x)), `… the phone's own numbers sent once: ${t.replace(/\n/g, ' / ').slice(0, 330)}`);
    await P.p.evaluate(() => window.__tallClose()); await P.p.evaluate(() => window.__tallOpen()); await new Promise(z => setTimeout(z, 1200));
    ok((await P.p.evaluate(() => window.__sent.length)) === 1, '… never again in that session (left + opened again)');
  }
  ok(!P.errs.length, `… no page error${P.errs.length ? `: ${P.errs.slice(0, 3).join(' | ')}` : ''}`);
  if (OUT) await P.p.screenshot({ path: join(OUT, `${game}-${view}-${look}-${w}x${win}-${TAG}.png`) });
  await P.ctx.close();
})))));
// the layer taller than what is seen: the smaller number wins
if (on('cut')) await pool(GAMES.flatMap(game => [{ inner: 812 }, { visual: 812 }].map(fake => async () => {
  const [w, h, st, sb] = PHONES[0], P = await phone(BASE, { w, h, st, sb, game, view: PLAY[game].at(-1), look: 'night', fake }), r = await read(P.p);
  inside(r, { at: `${game}, the layer ${h} but ${fake.inner ? 'innerHeight' : 'the visual viewport'} 812`, foot: 812, st, sb });
  await P.ctx.close();
})));

// ---------------------------------------------------------------------------------------------------------------- shrink
const stateOf = (p, game) => p.evaluate(g => (g === 'password' ? { typed: window.__password.typed(), guesses: window.__password.state().guesses, tiles: [...document.querySelectorAll('.pw-grid.is-cur .pw-tile')].map(t => `${t.className} ${t.getAttribute('aria-label')}`).join() }
  : g === 'coastclear' ? { open: window.__coastclear.view().open.length, buoys: window.__coastclear.buoys().sort().join(), mode: window.__coastclear.mode() } : { found: window.__glowRun.R().found.join() }), game);
if (on('shrink')) await pool(GAMES.flatMap(game => PLAY[game].filter(v => v.startsWith('play')).map(view => async () => {
  const [w, h, st, sb, win] = PHONES[0], P = await phone(BASE, { w, h, st, sb, game, view, look: 'night' }), p = P.p, at = `${game} ${view}, ${h} → ${win} → ${h} in the middle of a run`;
  if (game === 'password') for (const k of ['S', 'T', 'O']) { const e = await p.$(`.gk-kb-key[data-k="${k}"]`), q = await e.boundingBox(); await p.touchscreen.tap(q.x + q.width / 2, q.y + q.height / 2); }
  if (game === 'coastclear') await p.evaluate(() => { const c = [...window.__tall.L].find(i => !window.__coastclear.buoys().includes(i)); window.__coastclear.setMode('buoy'); if (c != null) window.__coastclear.tap(c); });
  if (game === 'glow') await p.evaluate(() => { const [, path] = window.__tall.words.find(x => x[0].length === 4); window.__glowRun.trace(path); });
  await still(p);
  const was = await stateOf(p, game), before = await boxes(p);
  await P.metrics(win); await still(p);
  inside(await read(p), { at: `${at}: smaller`, foot: win, st, sb });
  ok(JSON.stringify(await stateOf(p, game)) === JSON.stringify(was), `… nothing lost (${JSON.stringify(was).slice(0, 90)})`);
  if (game === 'password') { const q = await (await p.$('.gk-kb-key[data-k="M"]')).boundingBox(); await p.touchscreen.tap(q.x + q.width / 2, q.y + q.height - 4); ok(await settle(() => p.evaluate(() => window.__password.typed()), v => v === `${was.typed}M`, 4000 * SLOW) === `${was.typed}M`, `… the bottom row still types: M at its foot (y ${(q.y + q.height - 4).toFixed(0)})`); await p.evaluate(() => window.__password.back()); }
  await P.metrics(h); await still(p);
  const d = differ(await boxes(p), before);
  ok(!d.length && JSON.stringify(await stateOf(p, game)) === JSON.stringify(was), `… grown back: every box where it was, nothing lost${d.length ? ` — ${d.join(' · ')}` : ''}`);
  ok(!P.errs.length, `… no page error${P.errs.length ? `: ${P.errs.slice(0, 3).join(' | ')}` : ''}`);
  await P.ctx.close();
})));

// ---------------------------------------------------------------------------------------------------------------- same
if (on('same') && OLD) await pool(GAMES.flatMap(game => [...PHONES.map(([w, h, st, sb]) => ({ w, h, st, sb, app: true })), ...TABS.map(([w, h]) => ({ w, h, app: false }))].flatMap(o => PLAY[game].flatMap(view => ['night', 'day'].map(look => async () => {
  const A = await phone(OLD, { ...o, game, view, look }), Z = await phone(BASE, { ...o, game, view, look }), a = await boxes(A.p), z = await boxes(Z.p), d = differ(a, z, 0);
  ok(!d.length && Object.keys(a).length > 20, `${o.app ? 'the full window' : 'Safari'} ${o.w} × ${o.h}, ${game} ${view} ${look}: all ${Object.keys(a).length} boxes as the code before${d.length ? ` — ${d.join(' · ')}` : ''}`);
  if (o.app && view === PLAY[game][0]) ok(!(await Z.p.evaluate(() => window.__sent.filter(x => /shortpage/.test(x)).length)), '… a full window sends no report');
  await A.ctx.close(); await Z.ctx.close();
})))), Math.max(1, POOL >> 1));

// ---------------------------------------------------------------------------------------------------------------- leave: the test page
if (on('leave')) await pool(GAMES.map(game => async () => {
  const [w, h, st, sb, win] = PHONES[0], P = await phone(BASE, { w, h, win, st, sb, game, view: PLAY[game].at(-1), look: 'day' });
  const css = () => P.p.evaluate(() => [document.documentElement, document.body].map(e => `${e.getAttribute('style') || ''}|${getComputedStyle(e).backgroundColor}`).join(' / '));
  const mid = await css(); await P.p.evaluate(() => window.__tallClose()); const now = await css();
  ok(/background-color/.test(mid) && !/background/.test(now.replace(/\|[^/]*/g, '')), `${game}: the page's background is put back on leaving (${mid.slice(0, 70)} → ${now.slice(0, 70)})`);
  await P.ctx.close();
}));

// ---------------------------------------------------------------------------------------------------------------- clocks
if (on('clocks') && GAMES.includes('coastclear')) {
  const led = p => p.evaluate(() => ({ led: (document.querySelector('.cc-led').getAttribute('aria-label') || '').replace('the time ', ''), clock: window.__coastclear.state().clock, res: ((document.querySelector('.cc-end-n') || {}).textContent || (/(\d+:\d\d)/.exec((document.querySelector('.cc-end-line') || {}).textContent || '') || [])[1] || '') }));
  for (const [view, base] of [['clear', 125], ['caught', 35]]) for (const ms of [400, 600]) {
    // (a resumed end screen: START hands back a run already over)
    let P = await phone(BASE, { w: 402, h: 874, st: 62, sb: 34, game: 'coastclear', view, look: 'night', q: `&endms=${base * 1000 + ms}` }), v = await led(P.p);
    ok(/^\d+:\d\d$/.test(v.led) && v.led === v.res && v.clock === v.led, `a resumed ${view}, over at …${ms / 1000} s: the LED ${v.led} = the result ${v.res}`);
    await P.ctx.close();
    // (the live end: the last move made here)
    P = await phone(BASE, { w: 402, h: 874, st: 62, sb: 34, game: 'coastclear', view: 'play', look: 'night', q: `&endms=${base * 1000 + ms}` });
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
  const inRun = await settle(() => p.evaluate(() => document.querySelector('.dy-stage').getBoundingClientRect().bottom), v => Math.abs(v - (h - st)) < 1, 4000 * SLOW), mid = await look();
  ok(Math.abs(inRun - (h - st)) < 1 && mid.stage === was.stage && mid.scene === was.scene, `the real app, ${game}: the run ends where the window does (${inRun.toFixed(1)} of ${h - st}, the screen ${h}); #stage + the city under it untouched`);
  await p.evaluate(() => import('/js/store.js').then(m => m.setState({ daily: null })));
  const now = await settle(look, v => JSON.stringify(v) === JSON.stringify(was), 8000 * SLOW), off = Object.keys(was).filter(k => was[k] !== now[k]);
  ok(!off.length, `… after leaving: #stage, the city, its dock, <html> + <body> exactly as before${off.length ? ` — ${off.map(k => `${k}: ${was[k]} → ${now[k]}`).join(' · ').slice(0, 600)}` : ''}`);
  ok(!errs.length, `… no page error${errs.length ? `: ${errs.slice(0, 3).join(' | ')}` : ''}`);
  await ctx.close();
}

await b.close();
console.log(`\n${n - fails.length} / ${n} passed${fails.length ? `\nFAILED:\n  ${fails.join('\n  ')}` : ''}`);
process.exit(fails.length ? 1 : 0);
