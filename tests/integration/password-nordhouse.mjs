// THE PASSWORD — NORDHOUSE IN A BROWSER (the owner, Dec 30 — docs/password.md "NORDHOUSE"), on the preview (the practice judge: no Firebase, no /api) + THE LOOK PAGE. Run from tests/integration
// against a plain serve.mjs:   E2E_BASE=http://localhost:<port> node password-nordhouse.mjs "<browser>" [--only places|day|switch|life|melt|stop|out|files|bar|page|speed]
//   PLACES  at the five phone sizes the tiles, the keys + the tag's row stand where the Japanese morning's do; the frame, the sign + the tag whole; the sun clear of BACK
//   DAY     the run's OWN day dresses the screen: guessed right, guessed wrong (one fresh mount, one start, the first guess of the day counts), yesterday's run, a finished run, a resync
//   SWITCH  the real first day (themes.js#FROM): the day before, the first day, the day after, a run left open past 4 am, yesterday's opened again, a phone whose clock is wrong; the share picture
//   LIFE    what moves (nh-life.js): it starts as the still picture + never jumps; keys never stop it; a hidden page, an end screen, the night, a Japanese day, Reduce Motion, &life=0: nothing runs
//   MELT    word one + word two: the owner's times, the sounds, the end state = a fresh mount's, pixel for pixel (every day here is a FIXED one)
//   STOP    a tap, the look changed, the page hidden, left, a turn: in the middle of the dissolve = the end state at once; Reduce Motion
//   OUT     LOCKED OUT at both words    FILES  a look loads only its own; a phone that kept a sound's old bytes under its old address plays the new one (the service worker on)
//   BAR     the bottom strip: the tray's colour, the cover gone after its fade (Safari's toolbar shows what lies there)    PAGE  /password-look: no server, nothing saved
//   SPEED   the dissolve on a phone four times slower: p95 at most 16.8 ms, Layout 0 (needs a quiet machine)
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { planned } from './kit/planned.mjs';
import { KIT_SEEDED_KEYS } from './kit/puppeteer.mjs';
import { fitOf } from '../../js/games/password/fit.js';
import { sunWay } from '../../js/games/password/nh-life.js';
import { NH_BED, NH_TAKES } from '../../js/games/password/nordhouse-set.js';

const argv = process.argv.slice(2), BROWSER = argv[0], arg = n => { const i = argv.indexOf(n); return i < 0 ? null : argv[i + 1]; };
const BASE = arg('--base') || process.env.E2E_BASE || 'http://localhost:5173', ONLY = arg('--only') ? arg('--only').split(',') : null;
let fails = 0, checks = 0;
const ok = (c, name) => { checks++; if (!c) fails++; console.log(c ? 'ok  ' : 'FAIL', name); };
planned('password-nordhouse', 149, () => checks, { part: !!ONLY });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: BROWSER, headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--force-color-profile=srgb'], protocolTimeout: 120000 });
const NH = 'look=day&life=0&bed=0&theme=nordhouse', ON = 'look=day&bed=0&theme=nordhouse', MOST = 30000;

async function open(query, { ctx = null, W = 402, H = 874, dpr = 2, prep = null, page = '/tests/integration/password-preview.html?toggle=0&' } = {}) {
  const own = !ctx; ctx = ctx || await b.createBrowserContext(); const p = await ctx.newPage(), errs = [], asked = [];
  p.on('pageerror', e => errs.push(String(e.message || e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  p.on('request', r => asked.push(new URL(r.url())));
  await p.setViewport({ width: W, height: H, deviceScaleFactor: dpr, isMobile: true, hasTouch: true });
  if (prep) await prep(p);
  await p.goto(guardUrl(`${BASE}${page}${query}`, 'password-nordhouse'), { waitUntil: 'domcontentloaded' });
  await p.waitForFunction('document.body.dataset.ready === "1"', { timeout: MOST, polling: 30 });
  await p.waitForFunction(`document.querySelector('.pw-pic.is-on.is-ready') && (document.body.dataset.look !== 'day' || document.querySelector('.pw-plaque.is-ready'))`, { timeout: MOST, polling: 30 });
  return { p, errs, asked, close: () => (own ? ctx.close() : p.close()) };
}
const until = (p, js, ms = MOST) => p.waitForFunction(js, { timeout: ms, polling: 20 }).then(() => true, () => false);
const st = p => p.evaluate(() => ({ ...window.__password.state(), th: document.querySelector('.pw-screen').dataset.th || 'japan', theme: window.__password.theme(), stage: document.querySelector('.pw-screen').dataset.stage, cls: document.querySelector('.pw-screen').className }));
const send = (p, w) => p.evaluate(async x => { window.__password.type(x); await new Promise(r => setTimeout(r, 40)); window.__password.enter(); }, w);
const part = async (name, f) => { if (!ONLY || ONLY.includes(name)) await f(); };
/** two shots of the page: how many pixels differ, by how much at most */
const lab = await (await b.createBrowserContext()).newPage();
const same = (a, c) => lab.evaluate(async (x, y) => {
  const im = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = `data:image/png;base64,${s}`; }), [p, q] = [await im(x), await im(y)], D = i => { const v = new OffscreenCanvas(i.width, i.height), g = v.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; };
  const A = D(p), B = D(q); if (A.length !== B.length) return { n: -1, most: 255 }; let n = 0, most = 0; for (let i = 0; i < A.length; i++) { const d = Math.abs(A[i] - B[i]); if (d > most) most = d; if (d > 2) n++; } return { n, most };
}, a, c);
/** the screen as it stands: the run's time + the countdown hidden (they run); the end screen's parts without their finished entrance (Chrome draws an animated button in a layer of its own: its edge is smoothed another way) */
const shot = async p => { await p.evaluate(() => { const r = document.querySelector('.pw-screen'), end = window.__password.state().ending; if (end) r.classList.add('is-whole'); for (const e of document.querySelectorAll('.pw-end-time, .pw-end-line')) e.style.visibility = 'hidden'; if (end) document.querySelector('.pw-tagbox').style.visibility = 'hidden'; }); await sleep(450); return p.screenshot({ encoding: 'base64' }); };

await part('places', async () => {
  const rects = p => p.evaluate(() => { const R = s => [...document.querySelectorAll(s)].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(v => +v.toFixed(2)); }); return { tiles: R('.pw-grid .pw-tile'), keys: R('.pw-play button, .pw-key'), frame: R('.pw-frame')[0], sign: R('.pw-plaque')[0], tag: R('.pw-tag')[0], tray: R('.pw-tray-body')[0], W: innerWidth, H: innerHeight, sun: R('.pw-sun')[0], back: R('.dy-back span')[0] || R('.dy-back')[0] }; });
  for (const [W, H] of [[402, 874], [402, 714], [390, 844], [390, 664], [430, 932]]) {
    const q = 'd1=SMOKE,NIGHT,LIGHT&typed=CR', [N, J] = await Promise.all([open(`${NH}&${q}`, { W, H }), open(`look=day&life=0&bed=0&theme=japan&${q}`, { W, H })]), [n, j] = await Promise.all([rects(N.p), rects(J.p)]), id = `${W}×${H}`;
    ok(n.keys.length >= 28 && n.tiles.length >= 30 && JSON.stringify(n.keys) === JSON.stringify(j.keys) && JSON.stringify(n.tiles) === JSON.stringify(j.tiles) && JSON.stringify(n.tray) === JSON.stringify(j.tray), `${id}: the ${n.tiles.length} tiles, the ${n.keys.length} keys + the tray stand where the Japanese morning's do`);
    ok(Math.abs(n.tag[0] + n.tag[2] / 2 - W / 2) < 0.6 && n.sign[1] > 0 && n.sign[1] + n.sign[3] > n.frame[1] && n.frame[0] >= 0 && n.tag[1] > n.frame[1] + n.frame[3] - 2 && n.tag[1] + n.tag[3] < n.tray[1], `${id}: the sign on the board, the board, the tag over the tray: all whole`);
    const gap = Math.hypot(n.sun[0] + n.sun[2] / 2 - n.back[0] - n.back[2] / 2, n.sun[1] + n.sun[3] / 2 - n.back[1] - n.back[3] / 2) - n.sun[2] * 0.1167 - Math.min(20, n.back[2] / 2); ok(gap > 1.5, `${id}: the sun stands clear of BACK (${gap.toFixed(1)} pt)`);
    ok(!N.errs.length && !J.errs.length, `${id}: no page error ${[...N.errs, ...J.errs][0] || ''}`); await N.close(); await J.close();
  }
});

await part('day', async () => {
  const F = 'look=day&life=0&bed=0&from=d20261228&startms=300';   // (the real rule, on from Dec 28: the 28th + the 30th = NORDHOUSE, the 29th = the Japanese morning)
  const starts = p => p.evaluateOnNewDocument(() => { window.__starts = 0; let j; Object.defineProperty(window, '__judge', { configurable: true, get: () => j, set: v => { j = v; const s = v.start; v.start = function (...a) { window.__starts++; return s.apply(this, a); }; } }); });
  for (const [name, q, th] of [
    ['the day guessed right (NORDHOUSE)', 'day=d20261230&expects=d20261230&shell=d20261230', 'nordhouse'],
    ['the day guessed wrong: 4 am passed, the server says NORDHOUSE', 'day=d20261230&expects=d20261229&shell=d20261229', 'nordhouse'],
    ['the day guessed wrong: 4 am passed, the server says the Japanese morning', 'day=d20261229&expects=d20261228&shell=d20261228', 'japan'],
    ['yesterday\'s open run, this morning', 'day=d20261228&expects=d20261228&shell=d20261229&d1=TRAIN,CRANE&d2=STORM', 'nordhouse'],
    ['yesterday\'s finished run, this morning', 'day=d20261228&expects=d20261228&shell=d20261229&end=crack', 'nordhouse'],
    ['a finished run of a Japanese day', 'day=d20261229&expects=d20261229&shell=d20261230&end=crack', 'japan'],
  ]) {
    const t = await open(`${F}&${q}`, { prep: starts }), s = await st(t.p), n = await t.p.evaluate(() => [window.__starts, document.querySelectorAll('.pw-scene').length, document.querySelectorAll('.pw-play').length]);
    ok(s.th === th && s.theme === th && n[0] === 1 && n[1] === 1 && n[2] === 1, `${name}: ${s.th}, ${n[0]} start, one screen`);
    if (/wrong/.test(name)) {
      await send(t.p, 'TRAIN'); ok(await until(t.p, 'window.__password.state().guesses[0] === 1 && !window.__password.busy()'), '   …the first guess of the day lands once (one row, the keys free again)');
      await t.p.evaluate(() => window.__password.resync()); await sleep(500); const r = await st(t.p); ok(r.th === th && r.guesses[0] === 1, '   …asked again later: the same look, the same row');
    }
    ok(!t.errs.length, `   no page error ${t.errs[0] || ''}`); await t.close();
  }
});

/** every change of the screen in the moment, in ms after it began (= the last tile has landed) */
const WATCH = () => { window.__w = {}; const f = () => { const s = window.__password && window.__password.state(), n = performance.now(), W = window.__w, r = document.querySelector('.pw-screen'), pic = [...document.querySelectorAll('.pw-pic')], op = e => (e ? Number(getComputedStyle(e).opacity) : 0); if (s) {
  if (s.moment === 'dawn' && !W.t0) W.t0 = n; if (W.t0) { const t = n - W.t0, back = pic.find(e => /back/.test(e.dataset.pic || e.className || '')) || pic[1], front = pic[0], bd = op(document.querySelector('.pw-day-board'));
    if (!W.gone && bd < 0.02) W.gone = t; if (!W.keys && !s.busy && !s.reveal) W.keys = t; if (W.gone && !W.in && bd > 0.02) W.in = t; if (W.in && !W.board && bd > 0.99) W.board = t; if (!W.whole && op(back) > 0.99) W.whole = t; W.low = Math.min(W.low ?? 1, Math.max(op(front), op(back))); if (r.classList.contains('is-melt')) W.unseen = true; if (!W.end && r.classList.contains('is-ended') && !r.classList.contains('is-melt') && op(document.querySelector('.pw-endscr')) > 0.99) W.end = t; } }
  requestAnimationFrame(f); }; f(); };
const near = (v, want, by = 90) => Number.isFinite(v) && v > want - 40 && v < want + by;
const played = p => p.evaluate(() => import('/js/games/password/sfx.js').then(m => JSON.stringify(m.nhSfxPlayed())));
await part('melt', async () => {
  const one = async (q, W, H) => { const t = await open(`${NH}&${q}`, { W, H, prep: p => p.evaluateOnNewDocument(WATCH) }); await sleep(900); await t.p.touchscreen.tap(6, 420); return t; };   // (the touch unlocks the sound)
  { const t = await one('d1=SMOKE,NIGHT', 402, 874); await send(t.p, 'CRANE'); await until(t.p, 'window.__w.keys && window.__w.whole && !window.__password.flight().length', 12000); await sleep(200);
    const w = await t.p.evaluate(() => window.__w), s = await st(t.p);
    ok(near(w.gone, 620), `word one: the board is gone at 620 (${Math.round(w.gone)})`); ok(near(w.in, 2150), `   …word two's empty board from 2,150 (${Math.round(w.in)})`); ok(near(w.keys, 2450), `   …the keys free at 2,450 (${Math.round(w.keys)})`); ok(near(w.whole, 3180, 220), `   …the bonfire whole by 3,300 (99 % at ${Math.round(w.whole)})`);
    ok(w.low > 0.99, `   …never through black: a whole picture under it all the way (${w.low})`); ok(s.stage === 'back' && s.door === 1 && !s.busy, '   …the bonfire, word two'); ok(/one/.test(await played(t.p)), `   …its sound (${await played(t.p)})`);
    const f = await one('d1=SMOKE,NIGHT,CRANE', 402, 874), d = await same(await shot(t.p), await shot(f.p)); ok(d.n === 0, `   …ends exactly as a fresh screen (${d.n} values apart, the most ${d.most})`); ok(!t.errs.length && !f.errs.length, `   no page error ${[...t.errs, ...f.errs][0] || ''}`); await t.close(); await f.close(); }
  { const t = await one('d1=SMOKE,NIGHT', 390, 664); await send(t.p, 'CRANE'); await until(t.p, 'window.__w.keys', 9000); const g = await t.p.evaluate(async () => { window.__password.type('STO'); await new Promise(r => setTimeout(r, 60)); return window.__password.typed(); }); ok(g === 'STO', `letters typed while the bonfire still comes in count (${g})`); await until(t.p, '!window.__password.flight().length', 9000); ok((await st(t.p)).typed === 'STO', '   …and stay'); await t.close(); }
  { const t = await one('d1=CRANE&d2=SMOKE', 402, 874); await send(t.p, 'LIGHT'); await until(t.p, 'window.__w.end', 12000); await sleep(900); const w = await t.p.evaluate(() => window.__w), s = await st(t.p);
    ok(near(w.gone, 620) && near(w.in, 2620, 120), `word two: gone at 620 (${Math.round(w.gone)}), the camp alone until 2,620 (${Math.round(w.in)})`); ok(near(w.end, 2970, 200), `   …the end screen whole by 2,970 (${Math.round(w.end)})`); ok(s.ending && /win/.test(await played(t.p)), '   …WELCOME IN, its sound');
    const f = await one('d1=CRANE&d2=SMOKE,LIGHT', 402, 874), d = await same(await shot(t.p), await shot(f.p)); ok(d.n === 0, `   …exactly a fresh end screen (${d.n} values apart, the most ${d.most})`); ok(!t.errs.length && !f.errs.length, `   no page error ${[...t.errs, ...f.errs][0] || ''}`); await t.close(); await f.close(); }
});

await part('switch', async () => {
  const D = 'look=day&life=0&bed=0', wrong = p => p.evaluateOnNewDocument(() => { const n = Date.now, by = -40 * 86400000; Date.now = () => n() + by; });   // (a phone forty days behind)
  for (const [name, q, th, prep] of [
    ['the day before (Dec 31)', 'day=d20261231&expects=d20261231', 'japan'], ['THE FIRST DAY (Jan 1)', 'day=d20270101&expects=d20270101', 'nordhouse'], ['the day after (Jan 2)', 'day=d20270102&expects=d20270102', 'japan'], ['the third day (Jan 3)', 'day=d20270103&expects=d20270103', 'nordhouse'],
    ['the first day\'s run, still open past 4 am', 'day=d20270101&expects=d20270101&shell=d20270102&d1=TRAIN,CRANE&d2=STORM', 'nordhouse'], ['Dec 31\'s run, still open past 4 am', 'day=d20261231&expects=d20261231&shell=d20270101&d1=TRAIN', 'japan'],
    ['the first day\'s finished run, opened again on Jan 2', 'day=d20270101&expects=d20270101&shell=d20270102&end=crack', 'nordhouse'], ['Dec 31\'s finished run, opened again on Jan 1', 'day=d20261231&expects=d20261231&shell=d20270101&end=crack', 'japan'],
    ['a phone forty days behind, on the first day', 'day=d20270101&shell=d20261122&startms=300', 'nordhouse', wrong], ['… and on the day after', 'day=d20270102&shell=d20261123&startms=300', 'japan', wrong],
  ]) { const t = await open(`${D}&${q}`, { prep }), s = await st(t.p), n = await t.p.evaluate(() => document.querySelectorAll('.pw-scene').length); ok(s.th === th && s.theme === th && n === 1 && !t.errs.length, `${name}: ${s.th} ${t.errs[0] || ''}`); await t.close(); }
  // a run that goes on across 4 am: played on, it keeps its look to the end
  const t = await open(`${D}&day=d20270101&expects=d20270101&d1=TRAIN`); await t.p.evaluate(() => { const n = Date.now; Date.now = () => n() + 2 * 86400000; }); await send(t.p, 'CRANE'); await until(t.p, 'window.__password.state().door === 1 && !window.__password.busy()', 12000); await t.p.evaluate(() => window.__password.resync()); await sleep(500);
  let s = await st(t.p); ok(s.th === 'nordhouse' && s.stage === 'back' && s.door === 1, `the clock two days on in the middle of the run: ${s.th}, the bonfire`);
  // the share picture: the RUN's day says which look, whatever day it is
  const pic = d => t.p.evaluate(async day => { const S = await import('/js/games/password/share.js'), run = { ...window.__password.run(), day }, u = async o => (await S.renderShare({ run, look: 'day', dayNo: 7, ...o })).toDataURL('image/webp', 0.5), a = await u({}); return a === await u({ theme: 'nordhouse' }) ? 'nordhouse' : a === await u({ theme: 'japan' }) ? 'japan' : 'neither'; }, d), P = [];
  for (const d of ['d20261231', 'd20270101', 'd20270102']) P.push(await pic(d)); ok(P.join() === 'japan,nordhouse,japan', `the share picture of Dec 31, Jan 1 + Jan 2: ${P.join(' · ')}`); await t.close();
});

await part('life', async () => {
  const L = p => p.evaluate(() => window.__password.life().state()), at = (p, t) => p.evaluate(x => { window.__password.life().at(x); return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }, t), alive = p => until(p, 'window.__password.life().state().playing > 0');
  const see = (p, v) => p.evaluate(x => { if (x) Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); else delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); }, v === 'hidden');
  const boxOf = (p, q) => p.evaluate(x => { const e = document.querySelector(x), b = e.getBoundingClientRect(); return { y: +b.top.toFixed(2), o: +getComputedStyle(e).opacity }; }, q);
  const asked = (t, re) => t.asked.findIndex(u => re.test(u.pathname));
  // THE BEACH
  { const t = await open(`${ON}&d1=SMOKE`), f = await open(`${NH}&d1=SMOKE`); await until(t.p, 'window.__password.life().state().live.sky'); await sleep(500); await at(t.p, 0);
    const s = await L(t.p), z = await L(f.p); ok(s.scene === 'beach' && s.beach === 11 && !s.woods && !s.loop && s.live.gull, `the beach: two waves, the sun, two clouds, the gull, five lights on the water (${s.beach}); nothing of the bonfire runs`); ok(z.beach === 0 && z.woods === 0 && !z.loop, '&life=0: nothing at all');
    const w = await Promise.all(['.pw-part.is-wave', '.pw-sun'].map(async q => [await boxOf(t.p, q), await boxOf(f.p, q)])); ok(w.every(([a, c]) => Math.abs(a.y - c.y) < 0.06 && a.o === c.o) && (await boxOf(t.p, '.nh-wave2')).o === 0, `it starts as the still picture: the wave + the sun where they were, the second wave unseen (${JSON.stringify(w)})`);
    let most = 0, high = 0; for (let k = 0; k < 32; k++) { await at(t.p, k * 0.5); const [a, c] = [await boxOf(t.p, '.pw-part.is-wave'), await boxOf(t.p, '.nh-wave2')]; most = Math.max(most, (a.o > 0.02) + (c.o > 0.02)); high = Math.max(high, a.o, c.o); } ok(most <= 2 && high > 0.9 && await t.p.evaluate(() => document.querySelectorAll('.pw-scene .is-wave, .nh-wave2').length === 2), 'two waves, never a third');
    const y0 = (await boxOf(f.p, '.pw-sun')).y; await at(t.p, 75); const y1 = (await boxOf(t.p, '.pw-sun')).y; await at(t.p, 150); const y2 = (await boxOf(t.p, '.pw-sun')).y; await at(t.p, 900); const y3 = (await boxOf(t.p, '.pw-sun')).y, down = sunWay(fitOf({ W: 402, H: 874, safeT: 0, safeB: 0 })) * await t.p.evaluate(() => document.querySelector('.pw-scene').offsetWidth / 1290);
    ok(y1 > y0 + 1 && y2 > y1 + 1 && Math.abs(y3 - y2) < 0.05 && Math.abs(y2 - y0 - down) < 0.3, `the sun sinks ${(y2 - y0).toFixed(1)} pt in 150 s, then it stays`); ok(!t.errs.length && !f.errs.length, `no page error ${[...t.errs, ...f.errs][0] || ''}`); await t.close(); await f.close(); }
  // keys never stop the compositor's movements; a hidden page stops everything + goes on where it was
  { const t = await open(`${ON}&d1=SMOKE`), ALL = 'window.__password.life().state().live.sky && window.__password.life().state().live.gull && window.__password.life().state().playing === 11', settledAll = p => p.evaluate(() => Promise.all(document.getAnimations().map(a => Promise.race([a.ready, new Promise(r => setTimeout(r, 500))])))); await until(t.p, ALL); await sleep(300); const T = p => p.evaluate(() => document.querySelector('.pw-part.is-wave').getAnimations()[0].currentTime), a = await T(t.p), n0 = Date.now(); await t.p.evaluate(async () => { for (let i = 0; i < 12; i++) { window.__password.type(i % 5 === 4 ? '' : 'A'); if (i % 4 === 3) for (let k = 0; k < 5; k++) window.__password.back(); await new Promise(r => setTimeout(r, 40)); } }); const c = await T(t.p), gone = Date.now() - n0; ok((await L(t.p)).playing === 11 && c - a > gone * 0.7, `typing: the waves go on (${Math.round(c - a)} of ${gone} ms)`);
    await see(t.p, 'hidden'); await settledAll(t.p); const h0 = await T(t.p), s0 = await L(t.p); await sleep(700); const h1 = await T(t.p), n1 = Date.now(); await see(t.p); await sleep(80); const h2 = await T(t.p); ok(s0.playing === 0 && h0 === h1 && h2 >= h1 && h2 - h1 < Date.now() - n1 + 60 && (await L(t.p)).playing === 11, `the page hidden: nothing runs; back: it goes on where it was (${Math.round(h2 - h1)} ms further)`);
    const sunY = async () => (await boxOf(t.p, '.pw-sun')).y; await t.p.evaluate(() => { document.querySelector('.pw-sunk').getAnimations()[0].currentTime = 151000; }); await sleep(120); const y0 = await sunY(); await see(t.p, 'hidden'); await settledAll(t.p); await see(t.p); await sleep(150); const y1 = await sunY(); ok(Math.abs(y1 - y0) < 0.05, `the sun all the way down, the page hidden + back: it stays down (${y0} · ${y1})`);
    const CALM = v => t.p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: v }]); await CALM('reduce'); ok(await until(t.p, 'window.__password.life().state().playing === 0', 3000), 'Reduce Motion switched on while it plays: it stops'); await CALM('no-preference'); ok(await until(t.p, ALL, 3000), '… switched off again: it goes on');
    await t.p.evaluate(() => { document.body.dataset.look = 'night'; }); await until(t.p, `window.__password.state().pic.endsWith('-night')`); await sleep(900); const g = await L(t.p); ok(!g.beach && !g.woods && !g.loop, 'by night nothing of it runs'); await t.p.evaluate(() => { document.body.dataset.look = 'day'; }); await until(t.p, 'window.__password.life().state().live.beach && window.__password.life().state().live.sky'); ok((await L(t.p)).playing === 11, '… back by day: it runs again'); ok(!t.errs.length, `no page error ${t.errs[0] || ''}`);
    await t.p.setViewport({ width: 402, height: 714, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await sleep(700); const m = await L(t.p); ok(m.beach === 10 && !m.live.gull, 'turned to a short page: the gull is gone, all the rest goes on'); await t.close(); }
  // THE BONFIRE: its frames after the beach stands; the dissolve with both moving; nothing on the end screen
  { const t = await open(`${ON}&d1=SMOKE,NIGHT`), fire = /password-nordhouse\/fire/; await until(t.p, `window.__password.life().state().loaded.includes('woods')`); const i = asked(t, fire), k = asked(t, /password-nordhouse\/beach/); ok(i > k && k >= 0, 'the bonfire\'s frames are asked for after the beach'); await t.p.evaluate(() => { window.__seen = { both: 0, wood: 0 }; const f = () => { const s = window.__password.life().state(); if (window.__password.flight().length) { if (s.live.beach && s.live.woods && s.loop) window.__seen.both++; } requestAnimationFrame(f); }; f(); });
    await send(t.p, 'CRANE'); await until(t.p, 'window.__password.state().door === 1 && !window.__password.busy() && !window.__password.flight().length', 12000); await sleep(200); const s = await L(t.p), both = await t.p.evaluate(() => window.__seen.both); ok(both > 5, `the dissolve: the waves + the fire move together (${both} frames)`); ok(s.scene === 'woods' && s.loop && s.woods === 1 && s.beach === 0, 'the bonfire stands: the fire burns, nothing of the beach runs');
    const T0 = (await L(t.p)).T; await sleep(600); const T1 = (await L(t.p)).T; await see(t.p, 'hidden'); await sleep(100); const a = await L(t.p); await sleep(500); const c = await L(t.p); await see(t.p); await sleep(100); const d = await L(t.p); ok(T1 > T0 + 0.3 && !a.loop && a.T === c.T && d.loop && d.T - c.T < 0.4, 'hidden: the fire stands; back: it burns on, no jump');
    await send(t.p, 'LIGHT'); await until(t.p, 'window.__password.state().ending && !window.__password.flight().length', 12000); await sleep(1300); const e = await L(t.p); ok(!e.beach && !e.woods && !e.loop && !e.playing, 'the end screen: nothing runs'); const f = await open(`${NH}&d1=SMOKE,NIGHT,CRANE&d2=LIGHT`), q = await same(await shot(t.p), await shot(f.p)); ok(q.n === 0, `… pixel for pixel a fresh one (${q.n} values apart, the most ${q.most})`); ok(!t.errs.length && !f.errs.length, `no page error ${t.errs[0] || ''}`); await t.close(); await f.close(); }
  // the frames never came: the still painting, no wait
  { const t = await open(`${ON}&d1=SMOKE,NIGHT`, { prep: async p => { await p.setRequestInterception(true); p.on('request', r => (/password-nordhouse\/(fire|owl)/.test(r.url()) ? r.abort() : r.continue())); await p.evaluateOnNewDocument(WATCH); } }); await sleep(700); await send(t.p, 'CRANE'); await until(t.p, 'window.__w.keys', 9000); const w = await t.p.evaluate(() => window.__w); await sleep(900); const s = await L(t.p); ok(w.keys > 0 && !s.live.woods && !s.loop && (await st(t.p)).stage === 'back' && !t.errs.length, `no frames came: the still painting, the keys free on time (${Math.round(w.keys)}) ${t.errs[0] || ''}`); await t.close(); }
  // THE OWL: at rest nothing is drawn; the fire's edge = the painting
  { const t = await open(`${ON}&d1=CRANE`, { dpr: 3 }); await until(t.p, 'window.__password.life().state().live.woods'); await sleep(500); const ink = (p, q) => p.evaluate(x => { const c = document.querySelector(x), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0, edge = 0; for (let y = 0; y < c.height; y++) for (let i = 0; i < c.width; i++) { const a = d[(y * c.width + i) * 4 + 3]; if (a) n++; if (!y || !i || y === c.height - 1 || i === c.width - 1) edge = Math.max(edge, a); } return [n, edge]; }, q);
    await at(t.p, 2); const o0 = await ink(t.p, '.nh-owl'), fi = await ink(t.p, '.nh-fire'); await at(t.p, 6); const o1 = await ink(t.p, '.nh-owl'); await at(t.p, 11.2); const o2 = await ink(t.p, '.nh-owl'); ok(o0[0] === 0 && o1[0] > 2000 && o2[0] === 0, `the owl: at rest the painting alone, its eyes open; drawn only while it moves (${o0[0]} · ${o1[0]} · ${o2[0]})`); ok(fi[0] > 5000 && fi[1] <= 12 && o1[1] <= 12, `no edge: the fire + the owl are clear at the rim of their boxes (${fi[1]} · ${o1[1]} of 255)`); ok(!t.errs.length, `no page error ${t.errs[0] || ''}`); await t.close(); }
  // LOCKED OUT late at the beach: the sun never jumps, it only sinks (timed by the movement's own clock: a runner that loses frames loses them, that is no jump)
  { const t = await open(`${ON}&d1=TRAIN,CRATE,PLUMB,STORK,MOUND`); await alive(t.p); await t.p.evaluate(() => { const a = document.querySelector('.pw-sunk').getAnimations()[0]; a.currentTime = 90000; window.__y = []; const f = n => { const e = document.querySelector('.pw-sun'), r = e.getBoundingClientRect(), m = e.getAnimations().filter(x => !('transitionProperty' in x))[0]; window.__y.push([m ? m.currentTime : null, r.top]); requestAnimationFrame(f); }; requestAnimationFrame(f); }); await send(t.p, 'FIGHT'); await until(t.p, 'window.__password.state().ending', 12000); await sleep(2400);
    const Y = await t.p.evaluate(() => window.__y), y = Y.map(v => v[1]), all = y.at(-1) - y[0], step = y.slice(1).map((v, i) => v - y[i]), far = Y.slice(1).filter((v, i) => v[1] - Y[i][1] > all * (v[0] === null ? 0 : v[0] - (Y[i][0] || 0)) / 1600 * 2.4 + 0.5), s = await L(t.p); ok(Math.min(...step) > -0.35 && !far.length && all > 20, `LOCKED OUT after 90 s: the sun sinks on from where it stands, never a jump, never up (${Math.min(...step).toFixed(2)} to ${Math.max(...step).toFixed(2)} pt a frame, ${all.toFixed(0)} in all)`); ok(!s.playing && !s.beach, '… then nothing runs'); ok(!t.errs.length, `no page error ${t.errs[0] || ''}`); await t.close(); }
  // the day guessed wrong at word two, on a phone with the small pictures: the fire has the frames its size asks for
  { const t = await open('look=day&bed=0&from=d20261228&startms=300&day=d20261230&expects=d20261229&shell=d20261229&d1=CRANE'); ok(await until(t.p, 'window.__password.life().state && window.__password.life().state().live.woods') && (await L(t.p)).tier === 'lo' && asked(t, /\/fire-2x\.webp/) >= 0 && asked(t, /\/fire\.webp/) < 0 && !t.errs.length, `a fresh mount at word two: only the pictures of this phone's size ${t.errs[0] || ''}`); await t.close(); }
  // a finished run opened again fetches no fire
  { const t = await open(`${ON}&end=crack`); await sleep(2600); ok(asked(t, /password-nordhouse\/fire/) < 0 && !(await L(t.p)).playing, 'a finished run opened again: no frames fetched, nothing runs'); await t.close(); }
  // Reduce Motion + a Japanese day
  { const t = await open(`${ON}&d1=SMOKE`, { prep: p => p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]) }), f = await open(`${NH}&d1=SMOKE`, { prep: p => p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]) }); await sleep(900); const s = await L(t.p), d = await same(await shot(t.p), await shot(f.p)); ok(!s.beach && !s.woods && !s.loop && d.n === 0, `Reduce Motion: the still picture (${d.n} values apart)`); await t.close(); await f.close(); }
  { const t = await open('look=day&bed=0&theme=japan&d1=SMOKE'); await sleep(900); ok(await t.p.evaluate(() => !document.querySelector('.nh-on, .nh-wave2') && !!document.querySelector('.pw-life')) && asked(t, /password-nordhouse\//) < 0 && !t.errs.length, 'a Japanese day: its own koi + leaves, nothing of Nordhouse'); await t.close(); }
});

await part('stop', async () => {
  const HIDE = p => p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); }), SHOW = p => p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); document.dispatchEvent(new Event('visibilitychange')); });
  const TAP = p => p.touchscreen.tap(200, 100), NIGHT = p => p.evaluate(() => { document.body.dataset.look = 'night'; });
  const fresh = {}; for (const [k, q] of [['one', 'd1=SMOKE,NIGHT,CRANE'], ['two', 'd1=CRANE&d2=SMOKE,LIGHT']]) { const f = await open(`${NH}&${q}`); await sleep(900); fresh[k] = await shot(f.p); await f.close(); }
  for (const k of ['one', 'two']) for (const [name, f, when] of [['a tap', TAP, 500], ['a tap', TAP, 1500], ['the page hidden', HIDE, 1400], ['the look changed', NIGHT, 1400]]) {
    const t = await open(`${NH}&${k === 'one' ? 'd1=SMOKE,NIGHT' : 'd1=CRANE&d2=SMOKE'}`); await sleep(700); await send(t.p, k === 'one' ? 'CRANE' : 'LIGHT'); await until(t.p, 'window.__password.state().moment === "dawn"'); await sleep(when); await f(t.p); await sleep(160);
    const s = await st(t.p), an = await t.p.evaluate(() => window.__password.flight().length); if (name === 'the page hidden') await SHOW(t.p); if (name === 'the look changed') { await t.p.evaluate(() => { document.body.dataset.look = 'day'; }); await sleep(700); } await sleep(500);
    const d = await same(await shot(t.p), fresh[k]); ok(!s.reveal && !an && !/is-melt/.test(s.cls) && d.n === 0 && !t.errs.length, `word ${k}: ${name} ${when} ms in = the end state at once (${d.n} values apart from a fresh screen) ${t.errs[0] || ''}`); await t.close();
  }
  { const t = await open(`${NH}&d1=SMOKE,NIGHT`); await sleep(700); await send(t.p, 'CRANE'); await until(t.p, 'window.__password.state().moment === "dawn"'); await sleep(1300); await t.p.evaluate(() => window.__leave()); await sleep(1500); const left = await t.p.evaluate(() => [document.querySelectorAll('.pw-pic').length, document.getAnimations().length, document.getElementById('screen').dataset.th || '']); ok(!left[0] && !left[1] && !left[2] && !t.errs.length, `left in the middle: nothing stays, nothing runs (${left}) ${t.errs[0] || ''}`); await t.close(); }
  { const t = await open(`${NH}&d1=SMOKE,NIGHT`); await sleep(700); await send(t.p, 'CRANE'); await until(t.p, 'window.__password.state().moment === "dawn"'); await sleep(1300); await t.p.setViewport({ width: 402, height: 714, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await sleep(900); const f = await open(`${NH}&d1=SMOKE,NIGHT,CRANE`, { H: 714 }); await sleep(900); const d = await same(await shot(t.p), await shot(f.p)); ok(d.n === 0 && !t.errs.length, `the page's height changed in the middle: a fresh screen at the new size (${d.n} values apart) ${t.errs[0] || ''}`); await t.close(); await f.close(); }
  { const t = await open(`${NH}&d1=SMOKE,NIGHT`, { prep: async p => { await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await p.evaluateOnNewDocument(WATCH); } }); await sleep(700); await send(t.p, 'CRANE'); await until(t.p, 'window.__w.keys'); const w = await t.p.evaluate(() => window.__w); ok(w.keys < 700 && !t.errs.length, `Reduce Motion: short fades, the keys free after ${Math.round(w.keys)} ms ${t.errs[0] || ''}`); await t.close(); }
});

await part('stop', async () => {   // (the review, Dec 31: a tap in the glow swallowed word one's sound; one between the change + the end screen played the win twice)
  const plays = async (q, w, when) => { const t = await open(`${NH}&${q}`); await sleep(700); await t.p.touchscreen.tap(6, 420); await send(t.p, w); await until(t.p, 'window.__password.state().moment === "dawn"'); if (when) await until(t.p, when); await t.p.touchscreen.tap(200, 100); await sleep(1200); const l = JSON.parse(await played(t.p)).map(x => (typeof x === 'string' ? x : x.name || x[0])); await t.close(); return l; };
  const one = await plays('d1=SMOKE,NIGHT', 'CRANE', null), two = await plays('d1=CRANE&d2=SMOKE', 'LIGHT', "document.querySelector('.pw-screen').classList.contains('is-melt')");
  ok(one.filter(n => n === 'one').length === 1, `a tap in the glow: word one is heard, once (${one})`); ok(two.filter(n => n === 'win').length === 1, `a tap as the end screen is put in place: the win is heard, once (${two})`);
});

await part('out', async () => {
  for (const [name, q, w, stage] of [['the beach', 'd1=TRAIN,CRATE,PLUMB,STORK,MOUND', 'FIGHT', 'front'], ['the bonfire', 'd1=CRANE&d2=STORM,PLUMB,STORK,MOUND,FIGHT', 'CHAIR', 'back']]) {
    const t = await open(`${NH}&${q}`); await sleep(600); await t.p.touchscreen.tap(6, 420); await send(t.p, w); await until(t.p, 'window.__password.state().ending', 12000); await sleep(1900);
    const r = await t.p.evaluate(() => { const g = s => document.querySelector(s), s = g('.pw-sun').getBoundingClientRect(), box = g('.pw-sunbox').getBoundingClientRect(); return { dusk: +getComputedStyle(g('.pw-dusk')).opacity, sun: s.top + s.height / 2 - s.width * 0.117 - box.bottom, stage: g('.pw-screen').dataset.stage, back: getComputedStyle(g('.pw-dusk')).backgroundImage }; });
    ok(r.stage === stage && Math.abs(r.dusk - (stage === 'front' ? 0.3 : 0.45)) < 0.01 && (stage === 'front' ? r.sun >= 0 : /radial-gradient/.test(r.back)), `LOCKED OUT at ${name}: ${stage === 'front' ? 'the sun is down behind the horizon' : 'dark all round, the fire stays'} (${r.dusk})`);
    ok(/out/.test(await played(t.p)) && !t.errs.length, `   …its sound, no page error ${t.errs[0] || ''}`);
    const k = await t.p.evaluate(() => { const c = document.querySelector('.pw-tag canvas, .pw-tagbox canvas'), r = c.getBoundingClientRect(); return r.width / c.offsetWidth; }); ok(Math.abs(k - 1) < 0.004, `   …the countdown's letters are not stretched (${k.toFixed(3)})`); await t.close();
  }
});

await part('files', async () => {
  for (const [th, own, other] of [['nordhouse', /password-nordhouse\//, /assets\/password\/|sfx\/password\/(gate|bell|koto)/], ['japan', /assets\/password\//, /password-nordhouse\//]]) {
    const t = await open(`look=day&life=0&bed=0&theme=${th}&d1=SMOKE`); await sleep(3000); await send(t.p, 'CRANE'); await until(t.p, 'window.__password.state().door === 1 && !window.__password.busy()', 12000); await sleep(600);
    const files = t.asked.map(u => u.pathname), wrong = files.filter(f => other.test(f)); ok(files.some(f => own.test(f)) && !wrong.length, `${th}: only its own pictures + sounds (${wrong[0] || 'none of the other look\'s'})`); await t.close();
  }
  const t = await open('look=day&life=0&theme=nordhouse&d1=CRANE&d2=SMOKE', { prep: p => p.evaluateOnNewDocument(() => { window.__pwBedRandom = () => 0; }) }); await t.p.touchscreen.tap(6, 420);
  const LOG = "import('/js/games/password/bed.js').then(m => m.nhBed.log())"; ok(await until(t.p, `${LOG}.then(l => l.on.campfire && l.on.campfire.now > 0.9 && !l.on.waves && !l.on.owl)`, 15000), 'the bonfire: the campfire plays, the owl waits'); const t0 = Date.now(); ok(await until(t.p, `${LOG}.then(l => !!l.on.owl)`, 14000), `   …then the owl, once (${((Date.now() - t0) / 1000).toFixed(1)} s later)`); await t.close();
});

// THE OLD SOUNDS ON THE OWNER'S iPHONE (Dec 31): the worker keeps an /audio file for good under its address, and run B's five came under run A's names. The phone here holds OTHER bytes under the five old
// addresses (the brook, the gate …: the old takes themselves are only in git's history); what it really plays is told by the content of each buffer that starts.
await part('files', async () => {
  const DIR = 'audio/sfx/password-nordhouse/', sha = f => createHash('sha256').update(readFileSync(new URL(`../../${f}`, import.meta.url))).digest('hex'), OLD = { waves: 'password-bed/brook', owl: 'password-bed/drops', one: 'password/gate', win: 'password/koto', out: 'password/bell' };
  const ROWS = { ...NH_BED, ...NH_TAKES }, NAME = Object.fromEntries([...Object.keys(ROWS).map(n => [sha(`${DIR}${n}.mp3`), n]), ...Object.entries(OLD).map(([n, f]) => [sha(`audio/sfx/${f}.mp3`), `the OLD ${n}`])]);
  const ctx = await b.createBrowserContext(), s = await ctx.newPage(); await s.goto(guardUrl(`${BASE}/404.html`, 'password-nordhouse')); await s.evaluate(() => navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready)); await s.reload(); await until(s, '!!navigator.serviceWorker.controller', 10000);
  const kept = () => s.evaluate(d => caches.open('na-audio-v1').then(c => c.keys()).then(k => k.map(r => new URL(r.url)).filter(u => u.pathname.includes(d)).map(u => u.pathname.split('/').pop() + u.search).sort()), DIR);
  await s.evaluate(async (d, old) => { const c = await caches.open('na-audio-v1'); for (const [n, f] of Object.entries(old)) { const r = await fetch(`/audio/sfx/${f}.mp3`); await c.put(new URL(`/${d}${n}.mp3`, location.href).href, new Response(await r.arrayBuffer(), { headers: { 'content-type': 'audio/mpeg' } })); } }, DIR, OLD);
  const before = await kept(); ok(await s.evaluate('!!navigator.serviceWorker.controller') && before.join() === 'one.mp3,out.mp3,owl.mp3,waves.mp3,win.mp3', `a phone with the worker on holds the five old sounds under their old addresses (${before.join(' ')})`);
  const EAR = () => { const of = new WeakMap(), D = BaseAudioContext.prototype.decodeAudioData, S = AudioBufferSourceNode.prototype.start; window.__heard = []; window.__pwBedRandom = () => 0;
    BaseAudioContext.prototype.decodeAudioData = function (a, yes, no) { const h = crypto.subtle.digest('SHA-256', a.slice(0)).then(x => [...new Uint8Array(x)].map(v => v.toString(16).padStart(2, '0')).join('')); return D.call(this, a, x => { of.set(x, h); if (yes) yes(x); }, no); };
    AudioBufferSourceNode.prototype.start = function (...r) { const h = of.get(this.buffer); if (h) h.then(x => window.__heard.push(x)); return S.apply(this, r); }; };
  const heard = async t => [...new Set((await t.p.evaluate(() => window.__heard)).map(h => NAME[h]).filter(Boolean))], prep = p => p.evaluateOnNewDocument(EAR), hears = (t, n) => until(t.p, `window.__heard.some(h => ['${sha(`${DIR}${n}.mp3`)}', '${sha(`audio/sfx/${OLD[n]}.mp3`)}'].includes(h))`, 16000), all = [], errs = [];
  { const t = await open('?look=nordhouse', { ctx, prep, page: '/password-look' }); await until(t.p, '!window.__password.busy()'); await t.p.touchscreen.tap(6, 420); await hears(t, 'waves'); await send(t.p, 'CRANE'); await until(t.p, 'window.__password.state().door === 1 && !window.__password.busy()', 12000); await hears(t, 'owl'); await send(t.p, 'LIGHT'); await until(t.p, 'window.__password.state().ending', 12000); await hears(t, 'win'); all.push(...await heard(t)); errs.push(...t.errs); await t.close(); }
  { const t = await open(`${NH.replace('&bed=0', '')}&d1=TRAIN,CRATE,PLUMB,STORK,MOUND`, { ctx, prep }); await sleep(600); await t.p.touchscreen.tap(6, 420); await send(t.p, 'FIGHT'); await until(t.p, 'window.__password.state().ending', 12000); await hears(t, 'out'); all.push(...await heard(t)); errs.push(...t.errs); await t.close(); }
  const got = [...new Set(all)].filter(n => ROWS[n] || /OLD/.test(n)).sort(); ok(got.join() === 'campfire,one,out,owl,waves,win', `   …on its next visit it plays the new ones, all six, never an old one (${got.join(', ')})`);
  const want = Object.entries(ROWS).map(([n, r]) => `${n}.mp3?v=${r.v}`).sort(), after = await kept(); ok(after.join() === want.join(), `   …and keeps only the new ones: the old copies are gone (${after.join(' ')})`); ok(!errs.length, `   no page error ${errs[0] || ''}`); await ctx.close();
});

await part('bar', async () => {
  const SEE = () => { const W = window.__cov = {}; new MutationObserver(ms => { for (const m of ms) { if (m.type === 'attributes' && /pw-bare/.test(m.oldValue || '') && !m.target.classList.contains('pw-bare') && m.target.classList.contains('pw-screen')) W.lift = performance.now(); for (const n of m.removedNodes) if (n.classList && n.classList.contains('pw-cover')) { W.gone = performance.now(); W.n = (W.n || 0) + 1; } } }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true }); };
  const deaf = p => p.evaluateOnNewDocument(() => window.addEventListener('transitionend', e => { if (e.target.classList && e.target.classList.contains('pw-cover')) e.stopImmediatePropagation(); }, true));
  // (what lies over the page's last line, whatever its opacity: a colour of its own, nearly as wide as the page)
  const foot = p => p.evaluate(() => { const W = innerWidth, H = innerHeight; return [...document.querySelectorAll('body, body *')].filter(e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width >= W * 0.9 && r.top < H - 1 && r.bottom >= H - 1 && c.visibility === 'visible' && !/, 0\)$|transparent/.test(c.backgroundColor); }).map(e => ({ is: e.className || e.tagName, rgb: getComputedStyle(e).backgroundColor.match(/[\d.]+/g).slice(0, 3).map(Number) })); });
  const px = async p => { const s = await p.screenshot({ encoding: 'base64' }); return lab.evaluate(async x => { const i = new Image(); await new Promise(r => { i.onload = r; i.src = `data:image/png;base64,${x}`; }); const v = new OffscreenCanvas(i.width, i.height), g = v.getContext('2d'); g.drawImage(i, 0, 0); return [...g.getImageData(6, i.height - 3, 1, 1).data].slice(0, 3); }, s); };
  for (const [name, q, page, th] of [['the look page, word one', '?look=nordhouse', '/password-look', 'nh'], ['the look page, word two', '?look=nordhouse&word=2', '/password-look', 'nh'], ['the look page, the Japanese morning', '?look=japan', '/password-look', 'jp'], ['the game, NORDHOUSE', `${ON}&d1=SMOKE`, undefined, 'nh'], ['the game, a fresh mount (the day guessed wrong)', 'look=day&life=0&bed=0&from=d20261228&startms=300&day=d20261230&expects=d20261229&shell=d20261229', undefined, 'nh'], ['the game, the Japanese morning', 'look=day&life=0&bed=0&theme=japan&d1=SMOKE', undefined, 'jp'], ['the game by night', 'look=night&bed=0&d1=SMOKE', undefined, 'night']]) {
    const t = await open(q, { H: 714, page, prep: p => p.evaluateOnNewDocument(SEE) }); await until(t.p, "!document.querySelector('.pw-cover') && !window.__password.busy()", 8000); await sleep(700);
    const w = await t.p.evaluate(() => ({ ...window.__cov, left: document.querySelectorAll('.pw-cover').length })), f = await foot(t.p), c = await px(t.p), pale = f.filter(e => Math.max(...e.rgb) > 90 && !(th === 'jp' && /pw-wash/.test(e.is)));   // (the Japanese morning's own wash is part of its flight: it stays)
    ok(!w.left && w.gone - w.lift >= 430 && !t.errs.length, `${name}: the cover fades as before (${Math.round(w.gone - w.lift)} ms), then it is out of the page ${t.errs[0] || ''}`);
    ok(!pale.length && (th === 'nh' ? c.every((v, i) => Math.abs(v - [13, 15, 17][i]) <= 5) : Math.max(...c) < 90), `   …the last line is dark${th === 'nh' ? ', the tray\'s colour' : ''} (${c}); nothing pale lies over it ${pale.map(e => e.is).join(', ')}`); await t.close();
  }
  { const t = await open(`${NH}&d1=SMOKE`, { prep: async p => { await p.evaluateOnNewDocument(SEE); await deaf(p); } }); await until(t.p, "!document.querySelector('.pw-cover')", 6000); const w = await t.p.evaluate(() => window.__cov); ok(w.gone - w.lift >= 1400, `a fade whose end is never told: out of the page all the same (${Math.round(w.gone - w.lift)} ms)`); await t.close(); }
  { const t = await open('', { page: '/password-look' }); ok(await t.p.evaluate(() => document.querySelector('meta[name="theme-color"]').content) === '#0d0f11', 'the look page tells the browser the tray\'s colour'); await t.close(); }
});

await part('page', async () => {
  for (const [q, th, stage, end] of [['', 'nordhouse', 'front', false], ['?word=2', 'nordhouse', 'back', false], ['?end=win', 'nordhouse', 'back', true], ['?word=1&end=out', 'nordhouse', 'front', true], ['?look=japan', 'japan', 'front', false]]) {
    const t = await open(q, { H: 714, page: '/password-look' }); await until(t.p, `window.__password && !window.__password.busy()${end ? ' && window.__password.state().ending' : ''}`); await sleep(400);
    const s = await st(t.p), saved = (await t.p.evaluate(() => Object.keys(localStorage))).filter(k => !KIT_SEEDED_KEYS.includes(k)), srv = t.asked.filter(u => u.pathname.startsWith('/api') || /firebaseio|identitytoolkit|firebasejs/.test(u.href)), words = await t.p.evaluate(() => document.getElementById('pl-words').textContent);
    ok(s.th === th && s.stage === stage && !!s.ending === end && !saved.length && !srv.length && words === 'PRACTICE WORDS: CRANE · LIGHT' && !t.errs.length, `/password-look${q}: ${s.th}, ${s.stage}${s.ending ? ', the end' : ''}; no server, nothing saved ${saved[0] || srv[0] || t.errs[0] || ''}`); await t.close();
  }
});

await part('speed', async () => {
  for (const [name, q, w, done] of [['word one', 'd1=SMOKE,NIGHT', 'CRANE', 'window.__password.state().door === 1'], ['word two', 'd1=CRANE&d2=SMOKE', 'LIGHT', 'window.__password.state().ending']]) {
    const t = await open(`${ON}&${q}`, { dpr: 3 }), c = await t.p.createCDPSession(), ev = []; await sleep(3500);
    await c.send('Emulation.setCPUThrottlingRate', { rate: 4 }); c.on('Tracing.dataCollected', e => ev.push(...e.value)); await c.send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: ['devtools.timeline', 'blink.user_timing'] } });
    await t.p.evaluate(() => { window.__f = []; const f = n => { const s = window.__password.state(); if (s.moment === 'dawn' && !window.__on) { window.__on = 1; performance.mark('melt-on'); } if (window.__on === 1) { window.__f.push(n); if (window.__f.length > 30 && !window.__password.flight().length && !s.reveal && !document.querySelector('.is-melt')) { window.__on = 2; performance.mark('melt-off'); } } requestAnimationFrame(f); }; requestAnimationFrame(f); });
    await send(t.p, w); await until(t.p, `window.__on === 2 && ${done}`, 20000); const F = await t.p.evaluate(() => window.__f); const end = new Promise(r => c.once('Tracing.tracingComplete', r)); await c.send('Tracing.end'); await end;
    const mark = n => (ev.find(e => e.name === n) || {}).ts, a = mark('melt-on'), z = mark('melt-off'), D = F.slice(1).map((x, i) => x - F[i]).sort((x, y) => x - y), p95 = D[Math.floor(D.length * 0.95)], still = ms => name === 'word two' && ms > 640 && ms < 2600, L = ev.filter(e => e.name === 'Layout' && e.ts > a && e.ts < z && !still((e.ts - a) / 1000));   // (word two: the end screen is built unseen while the camp stands still)
    const late = F.slice(1).map((x, i) => [Math.round(F[i] - F[0]), Math.round(x - F[i])]).filter(x => x[1] > 25);
    ok(D.length > 60 && Math.round(p95 * 10) <= 168, `${name}, a phone four times slower: ${D.length} frames, p95 ${p95.toFixed(1)} ms, over 25 ms: ${late.map(x => `${x[1]} ms at ${x[0]}`).join(', ') || 'none'}`); ok(L.length === 0, `   …Layout ${L.length} while anything moves ${L[0] ? JSON.stringify(L.map(e => ((e.ts - a) / 1000).toFixed(0))) : ''}`); await t.close();
  }
});

await b.close();
console.log(fails ? `\nFAILED ${fails} of ${checks}` : `\nALL ${checks} PASSED`); process.exitCode = fails ? 1 : 0;
