// HIGH RISE — THE TAP FRAME (Nov 28 — docs/highrise.md "THE TAP FRAME" · docs/games/passes/highrise-tap-frame.md): the breakdown of a tap's frames,
// headless. /highrise-play?fps=2 (THE TAP METER — taplab.js) played twice a row: with REAL TOUCHES (Chromium: CDP Input.dispatchTouchEvent — the
// browser's whole touch path, its click included; WebKit: synthetic PointerEvents only — Playwright can not hold a touch run on time) and with
// `&bot=1` (no event at all). Chromium under a CPU throttle (4×: a phone-class core); WebKit has none here (software GL, ~21 fps).
// A BOX IS NOT AN iPHONE: no frame rate is claimed — only which of OUR pieces is big.
//   node tests/integration/highrise-tapframe.mjs "<chromium>" [--wk] [--check] [--out file.json]      E2E_BASE · TF_S (seconds, 30) · TF_CPU (4) · TF_Q (extra query)
//     --check  THE SWITCHES WORK (the gate): the meter's lines on the end card, the bot drops with no event, a live touch makes no click (and does
//              with &touch=old), the start + the end screens keep theirs, the sounds armed ahead — quick (no throttle)
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const argv = process.argv.slice(2), WK = argv.includes('--wk'), CHECK = argv.includes('--check'), OUTF = argv.includes('--out') ? argv[argv.indexOf('--out') + 1] : '';
const SECS = Number(process.env.TF_S) || 30, RATE = Number(process.env.TF_CPU) || 4, XQ = process.env.TF_Q || '';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fails = []; let checks = 0;
const ok = (c, what) => { checks++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };
const READY = () => { const i = window.__hiPlay && window.__hiPlay.state().info; return !!i && i.plates.includes(0) && i.warmed > 0 && i.frames > 5 && window.__hiPlay.state().warm; };
const url = q => guardUrl(`${BASE}/highrise-play?seed=tapframe&fps=2${q}${XQ}`, 'highrise-play');

// ---- Chromium
const b = argv[0] && !argv[0].startsWith('--') ? await puppeteer.launch({ timing: true, executablePath: argv[0], headless: true, protocolTimeout: 600000, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] }) : null;
async function open(q, w = 390, h = 844) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await p.goto(url(q), { waitUntil: 'load' });
  await p.waitForFunction(READY, { timeout: 40000 });
  await p.evaluate(() => { window.__ev = { pointerdown: 0, touchstart: 0, touchend: 0, click: 0, mousedown: 0 }; for (const k of Object.keys(window.__ev)) document.addEventListener(k, () => { window.__ev[k]++; }, true); });
  const cdp = await p.createCDPSession();
  const tap = async (x, y) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await sleep(45); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  return { p, errs, cdp, tap, close: () => ctx.close() };
}
/** a finger on each slab's perfect moment (a little early: the box's own way to the page), `secs` long */
async function play(t, secs, max = 999) {
  const end = Date.now() + secs * 1000; let n = 0;
  while (Date.now() < end && n < max) {
    const m = await t.p.evaluate(() => (window.__hiPlay.phase() === 1 ? window.__hiPlay.soon() : -1));
    if (m === -1) break;
    if (m === -9999 || m > 60) { await sleep(m === -9999 ? 20 : Math.min(60, m - 50)); continue; }
    await sleep(Math.max(0, m - 14)); await t.tap(195, 520); n++;
    await sleep(160);
  }
  return n;
}
async function start(t) { await t.tap(195, 560); await t.p.waitForFunction(() => window.__hiPlay.phase() === 1, { timeout: 8000 }); }
async function measure(name, q, bot) {
  const t = await open(q + (bot ? '&bot=1' : ''));
  await start(t);
  if (RATE > 1) await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
  if (bot) await sleep(Math.min(SECS, 33) * 1000); else await play(t, SECS);
  const r = await t.p.evaluate(() => ({ ...window.__hiPlay.trace(), floor: window.__hiPlay.state().floor, hit: window.__hiPlay.hitches(), ev: window.__ev }));
  await t.close();
  return { name, ...r };
}
const row = r => {
  console.log(`\n${r.name} — floor ${r.floor} · ${r.taps} taps · gaps after a tap (0 the touch … +4): ${r.gap.join(' · ')} · plain ${r.plainGap} · over 33 ms: ${r.over.join(' ')} else ${r.plainOver} · hitches ${r.hit.n} ${JSON.stringify(r.hit.by)} · events ${JSON.stringify(r.ev)}`);
  console.log(`  ${'piece'.padEnd(9)}${['mean', 'p95', 'max', 'plain'].map(k => k.padStart(9)).join('')}`);
  for (const [k, v] of Object.entries(r.piece)) console.log(`  ${k.padEnd(9)}${[v.mean, v.p95, v.max, v.plain].map(x => x.toFixed(3).padStart(9)).join('')}`);
  console.log(`  upload ${r.kbTap} KB at a landing · ${r.kbPlain} KB in a plain frame`);
};
const out = [];
if (CHECK) {
  // ---- THE SWITCHES WORK
  let t = await open('&look=day');
  await start(t);
  const s0 = await t.p.evaluate(() => ({ ...window.__ev }));
  ok(s0.click === 1, `TAP TO START keeps its click (${JSON.stringify(s0)}) — the touch that unlocks the sound is the browser's own`);
  const n = await play(t, 24, 8);
  const s1 = await t.p.evaluate(() => ({ ev: { ...window.__ev }, st: window.__hiPlay.state(), taps: window.__hiPlay.taps().length, txt: window.__hiPlay.fpsText() }));
  ok(n >= 6 && s1.taps === n && s1.ev.click === 1 && s1.ev.mousedown === s0.mousedown && s1.ev.touchend === n + 1, `LIVE: ${n} touches = ${s1.taps} drops, NO click, no synthetic mouse event (${JSON.stringify(s1.ev)})`);
  ok(s1.txt === '', 'in play the readout writes nothing');
  await t.p.waitForFunction(() => window.__hiPlay.state().shown && window.__hiPlay.fpsText() !== '', { timeout: 20000 });
  const sum = await t.p.evaluate(() => ({ t: window.__hiPlay.fpsText(), m: window.__hiPlay.trace(), box: (() => { const f = document.querySelector('.hi-fps-in').getClientRects(); let top = 1e9, right = 0, left = 1e9; for (const r of f) { top = Math.min(top, r.top); right = Math.max(right, r.right); left = Math.min(left, r.left); } return { top, left, right, bar: document.querySelector('.hi-again').getBoundingClientRect().top, bottom: Math.max(...[...f].map(r => r.bottom)) }; })() }));
  ok(/\nTAP · worst piece [A-Z]+ [\d.]+ ms · avg tap frame [\d.]+ ms\n/.test(sum.t), `the end card: "${(/TAP ·[^\n]*/.exec(sum.t) || [''])[0]}"`);
  ok(/wait [\d.]+ · touch [\d.]+ · engine [\d.]+ · sound [\d.]+ · fx [\d.]+\ncamera [\d.]+ · boxes [\d.]+ · upload [\d.]+ · render [\d.]+\nbloom [\d.]+ · call [\d.]+ · num [\d.]+ · tags [\d.]+\nhud [\d.]+ · browser [\d.]+ · [\d.]+ KB up/.test(sum.t), 'every piece has its average');
  ok(sum.m.taps >= n - 2 && sum.m.piece.upload.max > 0 && sum.m.kbTap > 1, `the meter: ${sum.m.taps} taps, ${sum.m.kbTap} KB up a landing`);
  ok(sum.box.left >= 0 && sum.box.right <= 390 && sum.box.bottom <= sum.box.bar, `the lines fit: ${Math.round(sum.box.left)}–${Math.round(sum.box.right)} px, over PLAY AGAIN (${Math.round(sum.box.bottom)} ≤ ${Math.round(sum.box.bar)})`);
  if (process.env.TF_SHOTS) await t.p.screenshot({ path: `${process.env.TF_SHOTS}/tapframe-end-day.png` });
  await sleep(700);
  const c0 = await t.p.evaluate(() => window.__ev.click);
  await t.tap(195, 300); await sleep(500);
  ok(await t.p.evaluate(() => window.__hiPlay.phase() <= 1) && await t.p.evaluate(() => window.__ev.click) === c0 + 1, 'the end card: a tap = PLAY AGAIN, its click untouched');
  ok(t.errs.length === 0, `no page error ${t.errs.join(' | ')}`);
  await t.close();
  t = await open('&touch=old&look=night');
  await start(t); const n2 = await play(t, 20, 5), s2 = await t.p.evaluate(() => ({ ev: window.__ev, taps: window.__hiPlay.taps().length }));
  ok(s2.taps === n2 && s2.ev.click === n2 + 1, `&touch=old: the touch path as it was — ${n2} drops, ${s2.ev.click} clicks`);
  await t.close();
  t = await open('&bot=1&look=night');
  await start(t); await sleep(14000);
  const s3 = await t.p.evaluate(() => ({ ev: window.__ev, taps: window.__hiPlay.taps().length, bot: window.__hiBot.drops, st: window.__hiPlay.state() }));
  ok(s3.bot >= 4 && s3.taps === s3.bot && s3.ev.pointerdown === 1 && s3.ev.touchstart === 1, `&bot=1: ${s3.bot} drops with no finger (${JSON.stringify(s3.ev)} — the START tap's own), floor ${s3.st.floor}`);
  await t.close();
  t = await open('&snd=0&look=night');
  await start(t); const n4 = await play(t, 14, 3), s4 = await t.p.evaluate(() => (window.__hiPlay.sfx ? window.__hiPlay.sfx.wanted().length : -1));
  ok(n4 >= 2 && s4 === 0, `&snd=0: ${n4} drops, no sound asked`);
  await t.close();
} else if (b) {
  for (const look of (process.env.TF_LOOKS || 'day,night').split(',')) for (const bot of [false, true]) { const r = await measure(`Chromium ${RATE}× · ${look} · ${bot ? 'bot (no finger)' : 'touch'}`, `&look=${look}`, bot); out.push(r); row(r); }
}
if (b) await b.close();

// ---- WebKit (Playwright's — software GL on this box, no CPU throttle): the bot + synthetic pointerdowns
if (WK) {
  const { webkit } = await import(pathToFileURL(process.env.WK_PLAYWRIGHT || join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs')).href);
  const wb = await webkit.launch();
  for (const look of ['day', 'night']) for (const bot of [false, true]) {
    const ctx = await wb.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }), p = await ctx.newPage();
    await p.goto(url(`&look=${look}&tier=1${bot ? '&bot=1' : ''}`), { waitUntil: 'load' });
    await p.waitForFunction(READY, null, { timeout: 60000 });
    const down = "document.querySelector('.hi-play').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', pointerId: 7 }))";
    await p.evaluate(down);
    await p.waitForFunction(() => window.__hiPlay.phase() === 1, null, { timeout: 10000 });
    if (bot) await sleep(Math.min(SECS, 33) * 1000);
    else await p.evaluate(([ms]) => new Promise(res => { const end = performance.now() + ms, L = window.__hiPlay, pl = document.querySelector('.hi-play'); (function poll() { if (performance.now() > end || L.phase() > 1) return res(); const m = L.soon(); if (m !== -9999 && m <= 12) { pl.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', pointerId: 7 })); return setTimeout(poll, 200); } setTimeout(poll, 4); })(); }), [SECS * 1000]);
    const r = await p.evaluate(() => ({ ...window.__hiPlay.trace(), floor: window.__hiPlay.state().floor, hit: window.__hiPlay.hitches(), ev: {} }));
    r.name = `WebKit (tier 1) · ${look} · ${bot ? 'bot' : 'pointerdown'}`; out.push(r); row(r);
    await ctx.close();
  }
  await wb.close();
}
if (OUTF) writeFileSync(OUTF, JSON.stringify(out, null, 1));
if (CHECK) { console.log(`\n${checks - fails.length} / ${checks} checks`); if (fails.length) { console.log('FAILED:\n  ' + fails.join('\n  ')); process.exit(1); } }
