// BREACH P1 — THE LAB in a real browser (docs/breach.md "THE LAB"; the page: /breach-lab — js/games/breach/lab.js).
//   node tests/integration/breach-lab.mjs "<chromium>" [<shots folder>] [--base http://localhost:5173]
// Real touches (CDP touch events, an upright phone): every key dark at the start · every frame loaded + decoded before the stage
// answers · a tap lights ITS key and no other, for at least 0.4 s · a hold keeps it lit · the lift puts it out · the gap between two
// keys lights nothing · the MOCK-UP flip (no key answers in it) · THE FIT at 375 × 667 / 390 × 844 / 402 × 874 / 430 × 932 / 1440 × 900
// (the machine whole, no black band on a phone) · ZERO SERVER CALLS: the request list is the page's own files. Needs scripts/serve.mjs.
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { FRAMES as F } from '../../js/games/breach/frames.js';
import { fitOf } from '../../js/games/breach/fit.js';

const argv = process.argv.slice(2), BROWSER = argv[0];
const bi = argv.indexOf('--base'), BASE = bi < 0 ? (process.env.E2E_BASE || 'http://localhost:5173') : argv[bi + 1];
const OUT = argv[1] && !argv[1].startsWith('--') ? argv[1] : null;
if (OUT) mkdirSync(OUT, { recursive: true });
let fails = 0, checks = 0;
const ok = (c, name) => { checks++; if (!c) { fails++; console.log('FAIL', name); } else console.log('ok  ', name); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: BROWSER, headless: true, args: ['--mute-audio'] });

async function open(w, h, dpr = 2) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [], reqs = [], bad = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('request', r => reqs.push(new URL(r.url()).pathname));
  p.on('response', r => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: w < 700, hasTouch: w < 700 });
  await p.goto(guardUrl(`${BASE}/breach-lab`, 'breach-lab'), { waitUntil: 'load' });
  await p.waitForFunction("!!document.querySelector('#app .br-stage.is-ready')", { timeout: 30000 });
  const cdp = await p.createCDPSession();
  return { p, ctx, cdp, errs, reqs, bad, w, h, close: () => ctx.close() };
}
const touch = (t, type, x = 0, y = 0) => t.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
const lit = t => t.p.evaluate(() => [...document.querySelectorAll('.br-lit')].map(e => e.classList.contains('is-on') ? 1 : 0).join(''));
const shown = t => t.p.evaluate(() => [...document.querySelectorAll('.br-lit')].map(e => Number(getComputedStyle(e).opacity).toFixed(2)).join(' '));
const mid = (t, i) => { const f = fitOf(t.w, t.h, F), k = F.keys[i]; return [f.left + (k.x + k.w / 2) * f.k, f.top + (k.y + k.h / 2) * f.k]; };

try {
  // ---- the phone: 390 × 844
  const t = await open(390, 844);
  ok(await lit(t) === '000000', 'it starts with every key dark');
  ok(await t.p.evaluate(() => [...document.querySelectorAll('.br-off, .br-lit')].every(i => i.complete && i.naturalWidth > 0)), 'PRELOADED: the master + all six light layers are loaded before the stage is ready');
  ok(await t.p.evaluate(() => [...document.querySelectorAll('.br-lit')].every(e => getComputedStyle(e).willChange === 'opacity')), 'each light layer is on its own layer (the first tap paints nothing new)');
  for (let i = 0; i < 6; i++) {
    const [x, y] = mid(t, i), t0 = Date.now();
    await touch(t, 'touchStart', x, y); await touch(t, 'touchEnd');
    const want = '000000'.split('').map((c, k) => (k === i ? '1' : '0')).join('');
    const now = await lit(t), at = Date.now() - t0;
    ok(now === want, `a quick tap on key ${i} (${F.lit[i].key}) lights it and no other (${now} at ${at} ms)`);
    await sleep(Math.max(0, 300 - (Date.now() - t0)));
    ok(await lit(t) === want, `key ${i}: still lit 0.3 s after a tap that lasted an instant (at least 0.4 s)`);
    await t.p.waitForFunction("![...document.querySelectorAll('.br-lit')].some(e => e.classList.contains('is-on'))", { timeout: 3000 });
    const took = Date.now() - t0; ok(took >= 380 && took < 1500, `key ${i}: out again after its 0.4 s (${took} ms)`);
  }
  { // a HOLD keeps it lit; the others stay dark; the lift puts it out
    const [x, y] = mid(t, 4); await touch(t, 'touchStart', x, y); await sleep(1100);
    ok(await lit(t) === '000010', 'held 1.1 s: Saturn is still lit, the others dark');
    ok((await shown(t)) === '0.00 0.00 0.00 0.00 1.00 0.00', `its light layer is fully in, the others fully out (${await shown(t)})`);
    if (OUT) await t.p.screenshot({ path: join(OUT, 'e2e-hold-saturn-390x844.png') });
    await touch(t, 'touchEnd'); await t.p.waitForFunction("![...document.querySelectorAll('.br-lit')].some(e => e.classList.contains('is-on'))", { timeout: 2000 });
    await sleep(260); ok((await shown(t)) === '0.00 0.00 0.00 0.00 0.00 0.00', 'lifted: every key dark again');
  }
  { // the gap between two keys, the monitor: nothing lights
    const f = fitOf(390, 844, F), a = F.keys[0], c = F.keys[1];
    await touch(t, 'touchStart', f.left + (a.x + a.w + (c.x - a.x - a.w) / 2) * f.k, f.top + (a.y + a.h / 2) * f.k); await touch(t, 'touchEnd');
    await touch(t, 'touchStart', 195, 250); await touch(t, 'touchEnd');
    ok(await lit(t) === '000000', 'a touch between two keys / on the monitor lights nothing');
  }
  { // THE FLIP
    await t.p.waitForFunction("!document.querySelector('.br-flip').hidden", { timeout: 15000 });
    const r = await t.p.evaluate(() => { const q = document.querySelector('.br-flip').getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2, q.width, q.height, getComputedStyle(document.querySelector('.br-flip')).borderRadius]; });
    ok(r[3] <= 32 && parseFloat(r[4]) <= 4, `ONE small square-cornered button (${r[2].toFixed(0)} × ${r[3].toFixed(0)} px, corners ${r[4]})`);
    await touch(t, 'touchStart', r[0], r[1]); await touch(t, 'touchEnd'); await sleep(350);
    const m = await t.p.evaluate(() => ({ mock: document.querySelector('.br-stage').classList.contains('is-mock'), text: document.querySelector('.br-flip').textContent, op: getComputedStyle(document.querySelector('.br-mock')).opacity, off: getComputedStyle(document.querySelector('.br-off')).visibility }));
    ok(m.mock && m.text === 'NEW' && m.op === '1' && m.off === 'hidden', `the flip shows the mock-up (${JSON.stringify(m)})`);
    if (OUT) await t.p.screenshot({ path: join(OUT, 'e2e-mockup-390x844.png') });
    const [x, y] = mid(t, 1); await touch(t, 'touchStart', x, y); await touch(t, 'touchEnd');
    ok(await lit(t) === '000000', 'in the mock-up no key answers (it is one still)');
    await touch(t, 'touchStart', r[0], r[1]); await touch(t, 'touchEnd'); await sleep(350);
    ok(await t.p.evaluate(() => !document.querySelector('.br-stage').classList.contains('is-mock') && document.querySelector('.br-flip').textContent === 'MOCK-UP'), 'and back to the new picture');
  }
  // ---- ZERO SERVER CALLS: the page's own files, nothing else
  const own = ['/breach-lab', '/assets/favicon-64.png', '/css/breach-lab.css', '/js/games/breach/lab.js', '/js/games/breach/frames.js', '/js/games/breach/fit.js', '/assets/breach/off.webp', '/assets/breach/mock.webp', ...F.lit.map((l, i) => `/assets/breach/lit-${i}.webp`)];
  const other = [...new Set(t.reqs)].filter(r => !own.includes(r));
  ok(other.length === 0, `ZERO SERVER CALLS: it asked for its own ${new Set(t.reqs).size} files only${other.length ? ' — also ' + other.join(', ') : ''}`);
  ok(!t.reqs.some(r => r.startsWith('/api/')) && !t.reqs.includes('/assets/breach/empty.webp'), 'no /api; the EMPTY plate is the game\'s (the lab does not load it)');
  ok(!t.errs.length && !t.bad.length, `no page error, no 404 (${[...t.errs, ...t.bad].slice(0, 2).join(' | ') || '—'})`);
  await t.close();

  // ---- THE FIT, measured on the page at every size
  for (const [w, h] of [[375, 667], [390, 844], [402, 874], [430, 932], [1440, 900]]) {
    const s = await open(w, h, w > 700 ? 1 : 2);
    const r = await s.p.evaluate(() => { const q = document.querySelector('.br-pic').getBoundingClientRect(); return { l: q.left, t: q.top, w: q.width, h: q.height, sx: document.documentElement.scrollWidth, sy: document.documentElement.scrollHeight }; });
    const f = fitOf(w, h, F), u = f.k * F.pxu, cx = r.l + r.w / 2, cy = r.t + r.h / 2;
    ok(Math.abs(r.l - f.left) < 1 && Math.abs(r.t - f.top) < 1 && Math.abs(r.w - f.w) < 1, `${w} × ${h}: the page places the master where THE FIT says`);
    const m = { l: cx - 4.72 * u, r: cx + 4.72 * u, t: cy - 8.62 * u, b: cy + 9.95 * u };
    ok(m.l >= 0 && m.r <= w && m.t >= 0 && m.b <= h, `${w} × ${h}: the machine is whole on the screen (${m.l.toFixed(0)} … ${m.r.toFixed(0)} of ${w}, ${m.t.toFixed(0)} … ${m.b.toFixed(0)} of ${h})`);
    if (w < 700) ok(r.l <= 0.5 && r.t <= 0.5 && r.l + r.w >= w - 0.5 && r.t + r.h >= h - 0.5, `${w} × ${h}: edge to edge — the picture covers the whole screen`);
    if (w >= 390 && w < 700) ok((m.r - m.l) / w >= 0.94, `${w} × ${h}: the machine fills the width (${((m.r - m.l) / w * 100).toFixed(1)} %)`);
    ok(r.sx <= w && r.sy <= h, `${w} × ${h}: nothing scrolls`);
    if (OUT) await s.p.screenshot({ path: join(OUT, `e2e-${w}x${h}.png`) });
    ok(!s.errs.length && !s.bad.length, `${w} × ${h}: no page error, no 404`);
    await s.close();
  }
} finally { await b.close(); }
console.log(`\n${checks - fails} / ${checks} checks passed`);
process.exit(fails ? 1 : 0);
