// THE PASSWORD — LOOK PASS 1: THE LOOK CHECK (the owner, Dec 19 — docs/password.md "THE NEW LOOK"), on the preview (no Firebase: the
// fake judge, the test words CRANE · LIGHT). Run from tests/integration against a plain serve.mjs:
//   E2E_BASE=http://localhost:<port> node password-look.mjs "<browser>" [<shots dir>] [--only fit|perf|look]
//   FIT   the whole object — the scene → the name plate → the door row → THE PANEL → THE BRASS KEYPAD — on screen at every size: the phones
//         full screen (the home-screen app: --safe-t 47 / --safe-b 34) at 390 / 402 / 430, Safari WITH its bars (390 × 650 · 375 × 667), a
//         desktop (1440 × 900): nothing past the screen's foot or sides, THE KEY SIZE ≥ TODAY'S (a cell ≥ 35.8 × 54 pt — the kit keyboard's in
//         the 16-pt gutters), a tile ≥ 40 pt, the name plate clear of the corner buttons, the wide picture on a desktop, every picture 200
//   LOOK  NEVER REVEAL UNBAKED (a scene layer is on only once decoded) · the look switch (day ↔ night: the scene + the brass pictures change,
//         THE GLASS + ITS MARKS DO NOT — the owner's "the SAME marks in day and night") · THE BACK ROOM's picture at the second door
//   PERF  60 fps on a mid-range phone: 390 × 844 @3x, the CPU slowed 4 x, a Chrome trace over three guesses of real play (touches on the
//         keys, the letters, the flips, the keys' marks): p95 frame time, NO LAYOUT, NO IMAGE DECODE while typing + flipping
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const argv = process.argv.slice(2), BROWSER = argv[0];
const arg = n => { const i = argv.indexOf(n); return i < 0 ? null : argv[i + 1]; };
const BASE = arg('--base') || process.env.E2E_BASE || 'http://localhost:5173';
const OUT = argv[1] && !argv[1].startsWith('--') ? argv[1] : null;
const ONLY = arg('--only');
if (OUT) mkdirSync(OUT, { recursive: true });
let fails = 0, checks = 0;
const ok = (c, name) => { checks++; if (!c) { fails++; console.log('FAIL', name); } else console.log('ok  ', name); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: BROWSER, headless: true, args: ['--mute-audio'], protocolTimeout: 600000 });
// TODAY'S KEY: the kit keyboard in the screen's 16-pt gutters (the screen ≤ 520 wide): (min(w, 520) − 32) / 10 wide — 35.8 at 390 — × 54 tall
const todayKey = w => ({ w: (Math.min(w, 520) - 32) / 10, h: 54 });

async function open(w, h, query = '', { dpr = 2, safe = false } = {}) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [], bad = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400 && !/favicon\.ico$/.test(r.url())) bad.push(`${r.status()} ${r.url()}`); });
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: w < 700, hasTouch: w < 700 });
  if (safe) await p.evaluateOnNewDocument(() => { document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = ':root{--safe-t:47px !important;--safe-b:34px !important}'; document.head.appendChild(s); }); });
  await p.goto(guardUrl(`${BASE}/tests/integration/password-preview.html?toggle=0${query}`, 'password-look'), { waitUntil: 'load' });
  await p.waitForFunction('document.body.dataset.ready && !!document.querySelector(".pw-scene .pw-scene-l.is-on")', { timeout: 30000 });
  const cdp = await p.createCDPSession();
  return { p, ctx, cdp, errs, bad, w, h, close: () => ctx.close() };
}
let touchId = 1;
const tapAt = async (t, x, y) => { const pt = { x, y, id: touchId++ }; await t.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt] }); await t.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [pt] }); };
const keyMids = t => t.p.evaluate(() => Object.fromEntries([...document.querySelectorAll('.pw-key[data-k]')].map(k => { const r = k.getBoundingClientRect(); return [k.dataset.k, [r.left + r.width / 2, r.top + r.height / 2]]; })));
const until = (t, js, ms = 10000) => t.p.waitForFunction(js, { timeout: ms, polling: 'raf' });
const shot = async (t, name) => { if (OUT) await t.p.screenshot({ path: join(OUT, `${name}-${t.w}x${t.h}.png`) }); };

/** where everything is (a test may read the layout; the game never does in play) */
const geo = t => t.p.evaluate(() => {
  const r = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
  const cs = getComputedStyle(document.documentElement), safeB = parseFloat(cs.getPropertyValue('--safe-b')) || 0;
  const keys = [...document.querySelectorAll('.pw-key[data-k]')].map(k => k.getBoundingClientRect());
  const letterKeys = [...document.querySelectorAll('.pw-key[data-k]')].filter(k => /^[A-Z]$/.test(k.dataset.k)).map(k => k.getBoundingClientRect());
  return {
    vw: innerWidth, vh: innerHeight, safeB, sign: r('.pw-sign'), menu: r('.menu-btn'), music: r('.music-btn'), doors: r('.pw-doors'), panel: r('.pw-panel'), kp: r('.pw-kp'),
    tile: r('.pw-tile'), keyMinW: Math.min(...letterKeys.map(k => k.width)), keyMinH: Math.min(...keys.map(k => k.height)), keysRight: Math.max(...keys.map(k => k.right)), keysLeft: Math.min(...keys.map(k => k.left)),
    wide: document.querySelector('.pw-scene').classList.contains('is-wide'), wideOn: !!document.querySelector('.pw-scene-wide .pw-scene-l.is-on'),
    overflowX: document.documentElement.scrollWidth > innerWidth + 1, doorsFit: (() => { const d = document.querySelector('.pw-doors'); return d.scrollWidth <= d.clientWidth + 1; })(),
    labels: [...[...document.querySelectorAll('.pw-dr-name')].filter(e => e.textContent && e.scrollWidth > e.clientWidth + 1).map(e => `${e.textContent} ${e.scrollWidth}/${e.clientWidth}`), ...[...document.querySelectorAll('.pw-dr-sub')].filter(e => e.dataset.line && e.dataset.fit !== '1').map(e => `${e.dataset.line} (painted, cut)`)],
  };
});

// ============================================================================================================== FIT
if (!ONLY || ONLY === 'fit') {
  for (const [w, h, safe] of [[390, 844, 1], [402, 874, 1], [430, 932, 1], [390, 650, 0], [375, 667, 0], [1440, 900, 0]]) {
    const t = await open(w, h, '&d1=TRAIN,CRATE&typed=CR', { safe: !!safe });
    await sleep(600);
    const g = await geo(t);
    const foot = g.vh - g.safeB;
    ok(g.kp.b <= foot + 0.5 && g.kp.t > g.panel.b && g.panel.t > g.doors.b - 0.5 && g.doors.t > g.sign.b - 0.5, `${w} × ${h}${safe ? ' (the home-screen app)' : ''}: the object in order + on screen — plate ${g.sign.t.toFixed(0)}–${g.sign.b.toFixed(0)} · row ${g.doors.t.toFixed(0)}–${g.doors.b.toFixed(0)} · panel ${g.panel.t.toFixed(0)}–${g.panel.b.toFixed(0)} · keypad ${g.kp.t.toFixed(0)}–${g.kp.b.toFixed(0)} ≤ ${foot}`);
    const tk = todayKey(w);
    ok(g.keyMinW >= tk.w - 0.05 && g.keyMinH >= tk.h - 0.05, `${w} × ${h}: THE KEY SIZE ≥ TODAY'S — every key's tap area ${g.keyMinW.toFixed(1)} × ${g.keyMinH.toFixed(1)} pt (today ${tk.w.toFixed(1)} × ${tk.h})`);
    ok(g.tile.w >= 40 && g.keysLeft >= -0.5 && g.keysRight <= g.vw + 0.5 && !g.overflowX && g.doorsFit && !g.labels.length, `${w} × ${h}: a tile ${g.tile.w.toFixed(1)} pt, nothing past the sides, the door row + its labels on one line each${g.labels.length ? ` — cut: ${g.labels.join(' · ')}` : ''}`);
    ok(g.sign.l >= g.menu.r + 2 && g.sign.r <= g.music.l - 2, `${w} × ${h}: the name plate clear of ☰ + the music button`);
    if (w > 900) ok(g.wide && g.wideOn, `${w} × ${h}: the WIDE picture behind the phone's (the alley carries on to both sides)`);
    ok(!t.bad.length && !t.errs.length, `${w} × ${h}: every file 200, no page error${t.bad.length || t.errs.length ? ` — ${[...t.bad, ...t.errs].slice(0, 3).join(' · ')}` : ''}`);
    await shot(t, 'fit'); await t.close();
  }
}

// ============================================================================================================== LOOK
if (!ONLY || ONLY === 'look') {
  const t = await open(390, 844, '&d1=TRAIN,CRATE&typed=CR', { safe: true });
  ok(await t.p.evaluate(() => [...document.querySelectorAll('.pw-scene-l.is-on')].every(e => e.classList.contains('is-ready') && /url\(/.test(e.style.backgroundImage))), 'NEVER REVEAL UNBAKED: every scene layer that is on has its picture decoded');
  const read = () => t.p.evaluate(() => ({
    scene: [...document.querySelectorAll('.pw-scene-phone .pw-scene-l.is-on')].map(e => e.dataset.k).join(),
    brass: getComputedStyle(document.querySelector('.pw-panel'), '::before').borderImageSource.split('/').pop(),
    glass: ['.pw-tile.is-hit .pw-face', '.pw-tile.is-near .pw-face', '.pw-tile.is-miss .pw-face', '.pw-key[data-st="hit"] .pw-key-glass'].map(s => getComputedStyle(document.querySelector(s)).backgroundImage).join('|'),
  }));
  const night = await read();
  await t.p.evaluate(() => { document.body.dataset.look = 'day'; });
  await until(t, "document.querySelector('.pw-scene-phone .pw-scene-l.is-on').dataset.k === 'front-day'", 8000);
  const day = await read();
  ok(night.scene === 'front-night' && day.scene === 'front-day' && night.brass !== day.brass && night.glass === day.glass, `THE LOOK SWITCH: the scene (${night.scene} → ${day.scene}) + the brass (${night.brass} → ${day.brass}) change — the glass + its marks are the SAME`);
  await shot(t, 'look-day');
  await t.p.evaluate(() => { document.body.dataset.look = 'night'; for (let i = 0; i < 5; i++) window.__password.back(); window.__password.type('CRANE'); window.__password.enter(); });
  await until(t, "window.__password.run().door === 1 && document.querySelector('.pw-scene-phone .pw-scene-l.is-on').dataset.k === 'back-night' && document.querySelector('.pw-screen').dataset.stage === 'back'", 12000);
  ok(true, 'THE FRONT DOOR cracked → THE BACK ROOM: its picture comes in (decoded first), the peephole gives way to the vault wheel');
  await sleep(900); await shot(t, 'look-back');
  ok(!t.errs.length, `no page error (${t.errs.slice(0, 2).join(' · ') || 'none'})`);
  await t.close();
}

// ============================================================================================================== PERF
if (!ONLY || ONLY === 'perf') {
  const t = await open(390, 844, '', { dpr: 3, safe: true });
  if (process.env.PW_CSS) await t.p.addStyleTag({ content: process.env.PW_CSS });   // (a debug hook: hide a part to see what it costs)
  await sleep(2200);                                        // (the pictures in + THE BACK ROOM's preloaded — the game's own 1.5 s)
  const K = await keyMids(t);
  await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await t.p.evaluate(() => { window.__ft = []; let l = 0; (function f(ts) { if (l) window.__ft.push(ts - l); l = ts; requestAnimationFrame(f); })(); });
  await sleep(500);
  await t.p.tracing.start({ categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', ...(process.env.PW_DEBUG ? ['disabled-by-default-devtools.timeline.invalidationTracking'] : [])] });
  await t.p.evaluate(() => { window.__ft = []; });
  for (const word of ['TRAIN', 'SLOTH', 'CRATE']) {         // three real guesses (all three marks on the tiles + the keys), none the answer
    for (const ch of word) { await tapAt(t, ...K[ch]); await sleep(140); }
    await tapAt(t, ...K.GO); await until(t, `window.__password.run().doors[0].guesses.length === ${['TRAIN', 'SLOTH', 'CRATE'].indexOf(word) + 1} && !window.__password.busy()`, 15000);
    await sleep(600);
  }
  const trace = JSON.parse(new TextDecoder().decode(await t.p.tracing.stop())), ft = await t.p.evaluate(() => window.__ft);
  const ev = trace.traceEvents || trace, count = n => ev.filter(e => e.name === n).length;
  const layouts = count('Layout'), decodes = ev.filter(e => /^(Decode Image|ImageDecodeTask|Decode LazyPixelRef)$/.test(e.name) && !(e.name === 'Decode Image' && e.args && e.args.imageType === 'png')).length;
  if (process.env.PW_DEBUG) {
    for (const e of ev.filter(e => e.name === 'Layout').slice(0, 6)) console.log('     layout', JSON.stringify(e.args).slice(0, 500));
    const nm = {}; for (const e of ev.filter(e => /Image|Decode|PixelRef/i.test(e.name))) nm[e.name] = (nm[e.name] || 0) + 1; console.log('     names', JSON.stringify(nm));
    for (const e of ev.filter(e => /Image/i.test(e.name) && e.args && JSON.stringify(e.args).includes('url')).slice(0, 12)) console.log('     img', e.name, JSON.stringify(e.args).slice(0, 300));
    const by = {}; for (const e of ev.filter(e => /Decode/.test(e.name))) { const k = `${e.name} ${(e.args && (e.args.imageType || (e.args.data && e.args.data.imageType))) || ''} ${JSON.stringify(e.args).slice(0, 80)}`; by[k] = (by[k] || 0) + 1; }
    console.log(Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, n]) => `     ${n} × ${k}`).join('\n'));
    const inv = {}; for (const e of ev.filter(e => e.name === 'LayoutInvalidationTracking')) { const k = JSON.stringify(e.args.data && [e.args.data.reason, e.args.data.nodeName]).slice(0, 120); inv[k] = (inv[k] || 0) + 1; }
    console.log(Object.entries(inv).slice(0, 16).map(([k, n]) => `     inval ${n} × ${k}`).join('\n'));
  }
  const sorted = ft.slice().sort((x, y) => x - y), p95 = sorted[Math.floor(sorted.length * 0.95)], slow = ft.filter(v => v > 25).length;
  console.log(`     perf: ${ft.length} frames · median ${sorted[Math.floor(sorted.length / 2)].toFixed(1)} ms · p95 ${p95.toFixed(1)} ms · over 25 ms: ${slow} · Layout ${layouts} · image decodes ${decodes} · Paint ${count('Paint')}`);
  ok(p95 <= 20 && slow <= Math.max(2, ft.length * 0.01), `60 fps through three guesses at 390 × 844 @3x, CPU slowed 4 x (p95 ${p95.toFixed(1)} ms; ${slow} of ${ft.length} frames over 25 ms)`);
  ok(layouts === 0, `NO LAYOUT in play (${layouts} Layout events — the letters are painted on the glass, the marks are classes)`);
  ok(decodes === 0, `NO IMAGE DECODE in play (${decodes})`);
  await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await t.close();
}

await b.close();
console.log(`\n${checks - fails} / ${checks} checks passed`);
process.exit(fails ? 1 : 0);
