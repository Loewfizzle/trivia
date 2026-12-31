// NOTHING CUT OFF (the owner, Dec 24 — docs/coastclear.md "THE SHORT PAGE"; js/daily/foot.js): a painted daily is laid out only in the height the phone really
// shows. The REAL overlay + view (daily-tall.html), no Firebase.
//   node tests/integration/daily-tall.mjs "<chromium>" [outDir] [--games=coastclear,password,glow] [--only=cut,shrink,same,ends,sheet,leave,clocks] [--old=<base>] [--tag=after]
//   E2E_BASE (default http://localhost:5173 — `scripts/serve.mjs <port> --emu` for `leave`, any serve.mjs for the rest)
// Chromium has no iPhone's fault; it is given the NUMBERS of one (a window of 812 on a screen of 874). NO CLAIM about a real iPhone is made here.
//   cut    — a window of 812 on an 874 screen, 873 on 932: EVERY key, square, pad, button + line of text ends inside the window (every control over the home bar
//            too), night + day, play + end, THE PASSWORD at both doors · the strip's colour = the picture's own foot · the phone's own report, once ·
//            a window that only the VISUAL viewport / innerHeight says is smaller than the layer: the smaller one wins
//   shrink — 874 → 812 → 874 in the middle of a run: fitted both times, back box for box, nothing typed / opened / marked is lost
//   same   — PLAY against the code before (--old), box for box: a full window (402 × 874 · 430 × 932, the home-screen app) + Safari (402 × 714 · 390 × 664)
//   ends   — the end screens in every window they may get (+ 375 × 667): whole, on screen, the longest results too · a double tap at the last move presses nothing
//   sheet  — TAP A TICKET's sheet of the two painted games against the code before (--old): every part's box + colours, and the picture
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
 *  nothing of its own to paint whose children are all unseen (THE PASSWORD's door light: sized only if a fit came before the server's answer — a race)
 *  · nor what lives round THE PASSWORD's board by day (the koi start where chance puts them) */
const boxes = p => p.evaluate(() => {
  const o = {}, seen = new Map(); let i = 0;
  const op = e => { if (!e || e === document.body) return 1; if (!seen.has(e)) seen.set(e, Number(getComputedStyle(e).opacity) * op(e.parentElement)); return seen.get(e); };
  const bare = e => { if (!e.children.length || [...e.children].some(c => op(c) >= 0.01) || [...e.childNodes].some(c => c.nodeType === 3 && c.data.trim())) return false; const c = getComputedStyle(e); return c.backgroundImage === 'none' && /, 0\)$|transparent/.test(c.backgroundColor) && c.boxShadow === 'none' && !parseFloat(c.borderTopWidth); };
  for (const e of document.querySelectorAll('.dy-overlay, .dy-overlay *')) {
    const r = e.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0) || op(e) < 0.01 || bare(e) || e.closest('.cc-diag, .pw-life')) continue;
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

// ---------------------------------------------------------------------------------------------------------------- ends
/** the end screen's two keys as they are drawn: the button's box, the face a player sees, each line of its label, the ink + the face under it */
const keysOf = p => p.evaluate(() => {
  const day = document.body.dataset.look === 'day', R = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  return [...document.querySelectorAll('[data-end]')].map(b => {
    const cc = b.matches('.cc-mode-b'), gl = cc ? b.querySelector(`.cc-glass[data-k="${day ? 'day' : 'night'}"]`) : null, lit = b.classList.contains('is-on');
    const face = cc ? gl.querySelector(`.cc-gl-${lit ? 'lit' : 'dark'} .cc-gl-face`) : b.querySelector('.pw-key-face'), lab = cc ? gl.querySelector(`.cc-gl-${lit ? 'lit' : 'dark'} .cc-gl-t`) : b.querySelector('.pw-key-label');
    const texts = (lab.children.length ? [...lab.children] : [lab]).flatMap(x => { const g = document.createRange(); g.selectNodeContents(x.firstChild); return [...g.getClientRects()]; }); const c = getComputedStyle(lab), was = cc ? document.querySelector(`.cc-mode .cc-mode-b[data-side="${b.dataset.side}"]`) : null;
    return { n: b.getAttribute('aria-label'), box: R(b), face: R(face), lines: texts.filter(r => r.width > 1).map(r => ({ l: r.left, t: r.top, r: r.right, b: r.bottom })), words: lab.children.length ? [...lab.children].map(x => x.textContent) : [lab.textContent], px: parseFloat(c.fontSize), place: cc ? b.style.cssText === was.style.cssText : null, btn: b.matches('.btn'), rad: parseFloat(getComputedStyle(cc ? b : face).borderTopLeftRadius) };
  });
});
const WINS = [...PHONES.flatMap(([w, h, st, sb, win]) => [{ w, h, win: h, st, sb, app: true }, { w, h, win, st, sb, app: true }]), ...TABS.map(([w, h]) => ({ w, h, app: false })), { w: 375, h: 667, app: false }];
const LONG = { coastclear: ['clear', 'caught'], password: ['crack', 'fail', 'crack12', 'fail12'] }, PAINTED = GAMES.filter(g => LONG[g]);
const least = {};
if (on('ends')) await pool(PAINTED.flatMap(game => WINS.flatMap(o => LONG[game].flatMap(view => ['night', 'day'].map(look => async () => {
  const win = o.win || o.h, at = `${game} ${view} ${look}, ${o.w} × ${win}${o.app ? ` of ${o.h}` : ' (Safari)'}`, P = await phone(BASE, { ...o, game, view, look }), p = P.p;
  inside(await read(p), { at, foot: win, st: o.st || 0, sb: o.sb || 0 });
  const [s, k] = await keysOf(p); if (!s || !k) { ok(false, `… SHARE + BACK TO THE DAILIES are parts of the machine (there are ${await p.evaluate(() => document.querySelectorAll('.dy-endfoot .btn, .dy-endscr .btn, .dy-overlay .btn').length)} site buttons)`); await P.ctx.close(); return; }
  const within = (x, y) => x.l >= y.l - 0.5 && x.r <= y.r + 0.5 && x.t >= y.t - 0.5 && x.b <= y.b + 0.5;
  const f = q => `${q.face.w.toFixed(0)} × ${q.face.h.toFixed(0)}`, common = s && k && s.n === 'SHARE' && k.n === 'BACK TO THE DAILIES' && !s.btn && !k.btn && [s, k].every(q => q.box.h >= 44 && q.rad < 14 && q.lines.length === q.words.length && q.lines.every(l => within(l, q.face)));
  if (game === 'coastclear') ok(common && s.place && k.place && s.face.r < k.face.l && k.words.join('|') === 'BACK TO|THE DAILIES' && s.px >= 13 && k.px >= 13, `… SHARE left + BACK TO / THE DAILIES right = the two wells' glass, DIG's + BEACON's own places (${f(s)} · ${f(k)}; ${s.px} / ${k.px} pt), no label clipped`);
  else ok(common && Math.abs(s.face.l - k.face.l) < 0.5 && Math.abs(s.face.w - k.face.w) < 0.5 && s.face.b < k.face.t && s.face.h >= 54 && k.face.h >= 54, `… SHARE over BACK TO THE DAILIES, two keys of one width, ≥ 54 pt tall (${f(s)} · ${f(k)})`);
  const v = await p.evaluate(g => {
    const R = e => { const r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom, l: r.left, r: r.right, w: r.width, h: r.height }; }, q = z => document.querySelector(z), box = R(q(g === 'coastclear' ? '.cc-end-face' : '.pw-end-panel'));
    const kids = (g === 'coastclear' ? [...q('.cc-end-face').children, ...q('.cc-end-result').children] : [...q('.pw-end-result').children, ...document.querySelectorAll('.pw-end-door > *')]).filter(e => e.getClientRects().length).map(R).filter(r => r.h > 0);
    return { box, out: kids.filter(r => r.t < box.t - 0.5 || r.b > box.b + 0.5 || r.l < box.l - 0.5 || r.r > box.r + 0.5).length, top: Math.min(...kids.map(r => r.t)) - box.t, foot: box.b - Math.max(...kids.map(r => r.b)), cell: R(q(g === 'coastclear' ? '.cc-mc' : '.pw-mini-c')).w,
      word: g === 'password' ? parseFloat(getComputedStyle(q('.pw-end-word')).fontSize) : 0, tag: g === 'password' ? q('.pw-tag').dataset.say || '' : '', bg: getComputedStyle(q(g === 'coastclear' ? '.cc-end-face' : '.pw-end-plate')).backgroundColor };
  }, game);
  const key = `${game} ${o.w} × ${win}`; least[key] = Math.min(least[key] || 99, v.cell);
  ok(!v.out && v.top <= v.box.h * 0.13 && v.foot <= v.box.h * 0.13 && v.bg === 'rgba(0, 0, 0, 0)', `… the result fills its ${game === 'coastclear' ? 'screen face' : 'panel'} (${v.top.toFixed(0)} pt over it, ${v.foot.toFixed(0)} under it, of ${v.box.h.toFixed(0)}), no box of its own behind the ${game === 'coastclear' ? 'result' : 'keys'}`);
  if (game === 'password') ok(v.cell >= 18 && v.word >= 14 && /^(NEXT PASSWORD IN \d+:\d\d:\d\d|TODAY’S PASSWORD IS OPEN)$/.test(v.tag), `… the squares ${v.cell.toFixed(1)} pt, the words ${v.word.toFixed(1)} pt, the tag "${v.tag}"`);
  ok(!P.errs.length, `… no page error${P.errs.length ? `: ${P.errs.slice(0, 3).join(' | ')}` : ''}`);
  if (OUT) await p.screenshot({ path: join(OUT, `${game}-${view}-${look}-${o.w}x${win}-${TAG}.png`) });
  await P.ctx.close();
})))));
if (on('ends')) console.log(`THE SQUARES, the least at each size (pt): ${Object.entries(least).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(' · ')}`);
// NOT RECORDED keeps a place of its own
if (on('ends')) await pool(PAINTED.flatMap(game => LONG[game].slice(-2).map(view => async () => {
  const [w, h, st, sb, win] = PHONES[0], P = await phone(BASE, { w, h, win, st, sb, game, view, look: 'day', q: '&norec=1' }), pre = game === 'coastclear' ? 'cc' : 'pw';
  const t = await settle(() => P.p.evaluate(x => document.querySelector(`.${x}-end-rec`).textContent, pre), x => !!x, 6000 * SLOW); await still(P.p);
  const v = await P.p.evaluate(x => { const R = z => document.querySelector(z).getBoundingClientRect(), r = R(`.${x}-end-rec`), f = R(x === 'cc' ? '.cc-end-face' : '.pw-end-panel'), q = R(x === 'cc' ? '.cc-end-next' : '.pw-end-grids'); return { in: r.top >= f.top && r.bottom <= f.bottom && r.left >= f.left && r.right <= f.right, under: r.top >= q.bottom - 0.5, h: r.height }; }, pre);
  ok(/^NOT RECORDED/.test(t) && v.in && v.under && v.h > 8, `${game} ${view}, the score never got there: "${t}" in its own place under the result`);
  await P.ctx.close();
})));
// NO TAP BY ACCIDENT: the end's keys come in where the player was tapping
if (on('ends')) await pool(PAINTED.flatMap(game => [true, false].map(motion => async () => {
  const [w, h, st, sb, win] = PHONES[0], P = await phone(BASE, { w, h, win, st, sb, game, view: game === 'coastclear' ? 'play' : 'play2', look: 'night', motion }), p = P.p, at = `${game}${motion ? '' : ' (reduced motion)'}`;
  const touch = (type, pts) => P.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts }), tap = async (x, y) => { await touch('touchStart', [{ x, y }]); await touch('touchEnd', []); };
  await p.evaluate(() => { window.__acts = []; document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-end]'); if (b) window.__acts.push(b.dataset.end); }); window.__files = 0; navigator.canShare = () => true; navigator.share = async () => { window.__files++; }; });
  const acts = () => p.evaluate(() => window.__acts.join()), armed = () => p.evaluate(() => !!document.querySelector('[data-armed]')), mid = q => [q.x + q.width / 2, q.y + q.height / 2];
  let last, spots;
  if (game === 'coastclear') {
    const c = await p.evaluate(async () => { const [x] = window.__tall.last(); await window.__coastclear.resync(); window.__coastclear.setMode('dig'); return x; }); await still(p);
    last = mid(await (await p.$(`.cc-cell[data-i="${c}"]`)).boundingBox()); spots = await Promise.all(['left', 'right'].map(async x => mid(await (await p.$(`.cc-mode .cc-mode-b[data-side="${x}"]`)).boundingBox())));
  } else {
    for (const k of 'LIGHT') await tap(...mid(await (await p.$(`.gk-kb-key[data-k="${k}"]`)).boundingBox()));
    last = mid(await (await p.$('.gk-go')).boundingBox());
    const q = await p.evaluate(async () => { const F = await import('/js/games/password/fit.js'), A = await import('/js/games/password/art.js'); const u = parseFloat(document.querySelector('.pw-screen').style.getPropertyValue('--u')), W = A.PLATE.w / 3 * u, H = A.PLATE.h / 3 * u, r = document.querySelector('.pw-kb').getBoundingClientRect(); void F; return [r.left + W / 2, r.top + H * 0.32, r.top + H * 0.68]; });
    spots = [[q[0], q[1]], [q[0], q[2]]];
  }
  // the winning tap, twice; then a double tap on each key's place as the screen changes, + again while they fade in
  await tap(...last); await tap(...last);
  const shown = () => p.evaluate(() => !!document.querySelector('.cc-end.is-in, .pw-endscr.is-in'));
  for (const x of spots) { await tap(...x); await tap(...x); }
  await settle(shown, x => x, 15000 * SLOW, 30);
  if (!(await p.$('[data-end]'))) { ok(false, `${at}: no guarded keys on the end screen`); await P.ctx.close(); return; }
  // a finger that comes down as they fade in + stays: nothing opens before it lifts, + its own lift presses nothing
  const early = !(await armed()); await touch('touchStart', [{ x: spots[1][0], y: spots[1][1] }]); await new Promise(z => setTimeout(z, 2200));
  const held = await armed(), downAt = await p.evaluate(() => document.querySelector('.cc-end-keys, .pw-end-kp') && getComputedStyle(document.querySelector('.cc-end-keys, .pw-end-kp')).opacity);
  await touch('touchEnd', []); await new Promise(z => setTimeout(z, 450));
  const a1 = await acts();
  ok(early && !held && a1 === '' && downAt === '1' && await p.evaluate(() => !!document.querySelector('.dy-overlay')) && !(await p.evaluate(() => window.__files)), `${at}: the winning tap twice, a double tap on each key's place, a finger held through the fade: nothing pressed${a1 ? ` — ${a1}` : ''} (${JSON.stringify({ early, held, downAt })})`);
  ok(await settle(armed, x => x, 3000 * SLOW), '… every finger up + the keys fully in: they are open');
  const [s, k] = (await keysOf(p)).map(q => [(q.box.l + q.box.r) / 2, (q.box.t + q.box.b) / 2]);
  await new Promise(z => setTimeout(z, 500)); await tap(...s);
  ok(await settle(() => p.evaluate(() => window.__files), x => x === 1, 6000 * SLOW) === 1 && (await acts()) === 'share', '… then SHARE opens the share sheet on the first tap');
  if (motion) await tap(...k);
  else await p.evaluate(async () => {   // (the shared controller module + a pretend pad: its first press only says it is there, the second is B)
    const pad = { id: 'test', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], timestamp: 0, buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [pad];
    const { wirePad } = await import('/js/games/kit/gamepad.js'), w = ms => new Promise(z => setTimeout(z, ms)), press = async () => { for (const v of [true, false]) { pad.buttons[1] = { pressed: v, value: +v }; pad.timestamp = performance.now(); await w(250); } };
    wirePad({ dir() {}, a() {}, b() {}, say() {} }); await w(250); await press(); if (document.querySelector('.dy-run')) await press();
  });
  ok(await settle(() => p.evaluate(() => !document.querySelector('.dy-run')), x => x, 6000 * SLOW), motion ? '… + BACK TO THE DAILIES goes back' : '… + a controller\'s B goes back');
  ok(!P.errs.length, `… no page error${P.errs.length ? `: ${P.errs.slice(0, 3).join(' | ')}` : ''}`);
  await P.ctx.close();
})), 2);

// ---------------------------------------------------------------------------------------------------------------- same
if (on('same') && OLD) await pool(GAMES.flatMap(game => [...PHONES.map(([w, h, st, sb]) => ({ w, h, st, sb, app: true })), ...TABS.map(([w, h]) => ({ w, h, app: false }))].flatMap(o => PLAY[game].flatMap(view => ['night', 'day'].map(look => async () => {
  const A = await phone(OLD, { ...o, game, view, look }), Z = await phone(BASE, { ...o, game, view, look }), a = await boxes(A.p), z = await boxes(Z.p), d = differ(a, z, 0);
  ok(!d.length && Object.keys(a).length > 20, `${o.app ? 'the full window' : 'Safari'} ${o.w} × ${o.h}, ${game} ${view} ${look}: all ${Object.keys(a).length} boxes as the code before${d.length ? ` — ${d.join(' · ')}` : ''}`);
  if (o.app && view === PLAY[game][0]) ok(!(await Z.p.evaluate(() => window.__sent.filter(x => /shortpage/.test(x)).length)), '… a full window sends no report');
  await A.ctx.close(); await Z.ctx.close();
})))), Math.max(1, POOL >> 1));

// ---------------------------------------------------------------------------------------------------------------- sheet: TAP A TICKET's own look (the owner, Dec 24: it must not change)
if (on('sheet') && OLD) await pool(PAINTED.flatMap(game => LONG[game].flatMap(view => ['night', 'day'].map(look => async () => {
  const sheet = async base => {
    const [w, h, st, sb] = PHONES[0], P = await phone(base, { w, h, st, sb, game, view, look }), p = P.p;
    await p.evaluate(async g => { const a = await window.__tallAnswer(); await window.__tallClose(); const M = await import('/js/daily/end-sheet.js'); await M.openEndSheet({ id: g, name: g === 'password' ? 'THE PASSWORD' : 'COAST CLEAR' }, { answer: a, uid: 'pv' }); }, game);
    await settle(() => p.evaluate(() => (document.querySelector('.dy-end-body') || { dataset: {} }).dataset.state), x => x === 'end', 8000 * SLOW); await still(p); await new Promise(z => setTimeout(z, 500));
    const b = await p.evaluate(() => { const e = document.querySelector('.dy-end-body'), r = e.getBoundingClientRect(), C = ['color', 'backgroundColor', 'boxShadow', 'borderColor', 'fontSize', 'letterSpacing', 'textShadow', 'opacity']; return { state: e.dataset.state, clip: { x: r.left, y: r.top, width: r.width, height: r.height }, all: [...e.querySelectorAll('*')].map(x => { const q = x.getBoundingClientRect(), c = getComputedStyle(x); return [x.className, q.left, q.top, q.width, q.height, ...C.map(k => c[k])].join(' '); }) }; });
    const pic = await p.screenshot({ encoding: 'base64', clip: b.clip }); if (OUT) await p.screenshot({ path: join(OUT, `sheet-${game}-${view}-${look}-${base === OLD ? 'old' : 'new'}.png`) });
    await P.ctx.close(); return { ...b, pic };
  };
  const a = await sheet(OLD), z = await sheet(BASE), off = a.all.filter((x, i) => x !== z.all[i]);
  ok(a.state === 'end' && z.state === 'end' && a.all.length > 30 && a.all.length === z.all.length && !off.length && a.pic === z.pic, `the ticket sheet, ${game} ${view} ${look}: all ${z.all.length} parts + the picture as the code before${off.length ? ` — ${off.length} differ: ${off[0].slice(0, 160)} / ${(z.all[a.all.indexOf(off[0])] || '').slice(0, 160)}` : a.pic === z.pic ? '' : ' — the picture differs'}`);
}))), Math.max(1, POOL >> 1));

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
