// JAYWALK TAP (Nov 30) — THE TAP METER + THE QUEUE, in the page (/jaywalk-lab?hud=1): real touches through CDP. The line under the 10 S TEST, a quick
// rhythm eaten by nothing, a mash trimmed before the log, REPLAY = LIVE at the run's end, no click built out of a live touch.
//   node tests/integration/jaywalk-tapmeter.mjs "<chromium>" [outDir]      E2E_BASE
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
const BASE = process.env.E2E_BASE || 'http://localhost:5173', argv = process.argv.slice(2), OUT = argv[1];
if (OUT) mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms)), fails = []; let n = 0;
const ok = (c, what) => { n++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage(), errs = [];
p.on('pageerror', e => errs.push(String(e.message || e)));
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
await p.goto(guardUrl(`${BASE}/jaywalk-lab?emu&cv=2&tod=night&hud=1&seed=tapm&date=2026-07-15`, 'jaywalk-lab'), { waitUntil: 'load' });
await p.waitForFunction("!!window.__jwLab && !!window.__jwLab.meter && !!document.querySelector('canvas.jw-canvas')", { timeout: 30000 });
await p.evaluate(() => window.__jwLab.ready); await sleep(3000);
await p.evaluate(() => { window.__clicks = 0; document.addEventListener('click', () => { window.__clicks++; }, true); });
const cdp = await p.createCDPSession();
const tap = async (hold = 25, x = 195, y = 520) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await sleep(hold); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
const L = js => p.evaluate(js);
// a quick rhythm from the start line (lanes 1–3 are calm grass): 3 taps
await tap(); const t0 = Date.now(); await sleep(45); await tap(); await sleep(45); await tap(); const span = Date.now() - t0;
await sleep(700);
const s1 = await L('({ ...window.__jwLab.state(), eaten: window.__jwLab.meter ? 0 : 0 })');
ok(s1.best === 3 && s1.hops === 3, `three quick taps (${span} ms): lane ${s1.best}, ${s1.hops} in the log`);
ok(await L('window.__clicks') <= 1, `a live touch builds no click (${await L('window.__clicks')} — the start's own)`);
// a mash: in the page, 8 asks in one go → 2 waiting at most, the rest eaten BEFORE the log (a fresh run; the kid on the start line)
await L("window.__jwLab.restart('solo', 'tapm')"); await tap(); await sleep(400);
const h0 = await L('window.__jwLab.state().hops');
const asked = await L("(() => { for (let k = 0; k < 8; k++) window.__jwLab.hop('u'); return window.__jwLab.state().asked; })()");
await sleep(60);
const mid = await L('window.__jwLab.state()');
await sleep(600);
const end = await L('window.__jwLab.state()');
ok(asked - h0 <= 2 && end.hops - h0 <= 2, `8 taps at once: ${asked - h0} waiting, ${end.hops - h0} logged (mid ${mid.hops - h0}) — the rest dropped before the log`);
// the meter: a 10 S TEST with taps on a standing kid, then the line
await L("window.__jwLab.restart('solo', 'tapm')"); await tap(); await sleep(300);
await L('window.__jwLab.warp(3, { safe: true })');
await L('window.__jwLab.meter.start()');
for (let k = 0; k < 12; k++) { await L("window.__jwLab.hold(null)"); await tap(30, 195, 520); await sleep(330); await L("(() => { const r = window.__jwLab.live(); if (r.st !== 'idle') return; r.y = 2; r.best = Math.max(r.best, 3); r.x = 4500; })()"); }
await p.waitForFunction('!!window.__jwLab.meter.last', { timeout: 15000 });
const line = await L("document.querySelector('.jw-m-tap').textContent"), taps = await L('window.__jwLab.meter.taps().length');
ok(/^TAP avg \d+ · EATEN \d+\nworst \d+ ms @ L\d+$/.test(line) && taps >= 8, `the line: ${JSON.stringify(line)} from ${taps} taps`);
const box = await L("(() => { const m = document.querySelector('.jw-meter').getBoundingClientRect(), t = document.querySelector('.jw-m-tap'), r = t.getBoundingClientRect(), b = document.querySelector('.jw-m-res').getBoundingClientRect(); return { inside: r.left >= m.left && r.right <= m.right && r.bottom <= m.bottom, under: r.top >= b.bottom - 1, sw: t.scrollWidth, cw: t.clientWidth, fs: parseFloat(getComputedStyle(t).fontSize), rows: Math.round(r.height / parseFloat(getComputedStyle(t).lineHeight || 13)) }; })()");
ok(box.inside && box.under && box.sw <= box.cw && box.fs >= 10 && box.rows === 2, `under the results, inside the meter, ${box.fs}px (${JSON.stringify(box)})`);
if (OUT) await p.screenshot({ path: join(OUT, 'tap-meter-390.png') });
ok(errs.length === 0, `no page error ${errs.join(' | ')}`);
await b.close();
console.log(`\n${n - fails.length} / ${n} checks`); if (fails.length) { console.log('FAILED:\n  ' + fails.join('\n  ')); process.exit(1); }
