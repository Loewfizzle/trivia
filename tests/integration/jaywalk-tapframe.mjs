// JAYWALK TAP (Nov 30 — docs/jaywalk.md "THE CONTROLS" · docs/games/passes/jaywalk-tap.md) — THE TAP FRAME, headless, on /jaywalk-lab (the game's
// own scene, controls, sounds, number): a bot decides, a FINGER taps (Chromium: CDP touches — the browser's whole touch path, its click included;
// WebKit: synthetic pointer events — Playwright holds no touch run on time). Every frame's WHOLE main-thread time is read (the rAF's start → the
// first task after its style, layout and paint: a MessageChannel), and filed: LIFT (the frame after a lift, the handler's time added) · START
// (a hop's first frame) · LAND (a landing: the number, the best) · PLAIN (the rest). + lift → the first drawn frame with the kid moving (a tap on a
// STANDING kid) and what was eaten. A BOX IS NOT AN iPHONE: no frame rate is claimed — only which of OUR pieces is big.
//   node tests/integration/jaywalk-tapframe.mjs "<chromium>" [--wk] [--trace] [--only=night|noon] [--out file.json]      E2E_BASE · TF_S (seconds, 24) · TF_CPU (4) · TF_Q
//   DAY SHADOWS (Dec 12 — docs/games/passes/jaywalk-shadows.md): TF_TIER (both browsers' tier; default chromium 1 · webkit 0) · TF_GPU=1 (Chromium: each
//   frame's GPU time — EXT_disjoint_timer_query_webgl2 round the rAF's work) · every run also reads its frame INTERVALS (fps · DROPS · BIG — lab-hud-stats.js)
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { frameStats as FS } from '../../js/games/jaywalk/lab-hud-stats.js';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const argv = process.argv.slice(2), WK = argv.includes('--wk'), TRACE = argv.includes('--trace'), OUTF = argv.includes('--out') ? argv[argv.indexOf('--out') + 1] : '';
const ONLY = (argv.find(a => a.startsWith('--only=')) || '').slice(7), SECS = Number(process.env.TF_S) || 24, RATE = Number(process.env.TF_CPU) || 4, XQ = process.env.TF_Q || '';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const TIER = process.env.TF_TIER, GPU = process.env.TF_GPU === '1';
const url = tod => guardUrl(`${BASE}/jaywalk-lab?emu&cv=2&seed=tapframe&snow=none&date=2026-07-15&tier=${TIER || 1}&tod=${tod}${XQ}`, 'jaywalk-lab');

/** in the page, before its scripts: the frame's whole work + the touch path's own time */
const INIT = () => {
  const M = window.__tf = { frames: [], lifts: [], handlers: [], clicks: 0, on: false, cur: null, tapT: 0, gpu: [], gq: [] };
  let G = null, X = null;
  const gpuOn = () => { if (G !== null) return !!X; const c = document.querySelector('canvas.jw-canvas'); if (!c) return false; G = c.getContext('webgl2'); X = G && G.getExtension('EXT_disjoint_timer_query_webgl2'); return !!X; };
  const raf = window.requestAnimationFrame.bind(window), ch = new MessageChannel(), pend = [];
  ch.port1.onmessage = () => { const f = pend.shift(); if (f) f.ms = performance.now() - f.t0; };
  let armed = false, cbs = [];
  const run = now => {
    armed = false; const list = cbs; cbs = [];
    const f = { t0: performance.now(), ms: 0, js: 0, k: '', lift: 0 };
    const tq = M.on && M.gpuWant && gpuOn() ? G.createQuery() : null;
    if (tq) G.beginQuery(X.TIME_ELAPSED_EXT, tq);
    for (const c of list) { try { c.fn(now); } catch (e) { setTimeout(() => { throw e; }); } }
    if (tq) { G.endQuery(X.TIME_ELAPSED_EXT); M.gq.push(tq); }
    if (G && X && M.gq.length) {
      const dj = G.getParameter(X.GPU_DISJOINT_EXT);
      while (M.gq.length && G.getQueryParameter(M.gq[0], G.QUERY_RESULT_AVAILABLE)) { const q = M.gq.shift(); if (!dj) M.gpu.push(G.getQueryParameter(q, G.QUERY_RESULT) / 1e6); G.deleteQuery(q); }
    }
    f.js = performance.now() - f.t0;
    if (M.on && M.after) M.after(f);
    if (M.on) { M.frames.push(f); pend.push(f); ch.port2.postMessage(0); }
  };
  let id = 0;
  window.requestAnimationFrame = fn => { cbs.push({ id: ++id, fn }); if (!armed) { armed = true; raf(run); } return id; };
  window.cancelAnimationFrame = k => { cbs = cbs.filter(c => c.id !== k); };
  let h0 = 0;
  for (const k of ['pointerup', 'touchend', 'click']) {
    window.addEventListener(k, () => { h0 = performance.now(); if (k === 'click') M.clicks++; }, true);
    window.addEventListener(k, () => { if (M.on) { M.hms = (M.hms || 0) + performance.now() - h0; } }, false);
  }
  window.addEventListener('pointerup', e => { if (M.on) M.lift(e); }, true);
};
/** in the page, once the lab is up: file each frame by what the run did in it; the bot asks for a finger */
const ARM = async synth => {
  const M = window.__tf, L = window.__jwLab, B = await import('/js/games/jaywalk/bot.js');
  let st = 'idle', best = 0, startT = 0, pendLift = 0, stood = null, y = 0, bot = B.greedyBot({ seed: 'tf' }), busyTill = 0, seed = '', hopN = 0;
  M.move = []; M.move2 = []; M.kk = []; M.taps = 0; M.lands = 0; M.ends = 0;
  M.lift = e => { pendLift = performance.now(); const r = L.live(); stood = r.st === 'idle' ? { at: e.timeStamp > 0 && e.timeStamp <= pendLift ? e.timeStamp : pendLift, now: pendLift } : null; };
  const el = document.querySelector('.jw-play');
  const finger = d => {
    M.taps++;
    if (!synth && d === 'u') { window.__finger(); return; }
    const x = 195, y0 = 520, dx = d === 'l' ? -40 : d === 'r' ? 40 : 0, dy = d === 'd' ? 40 : 0, ev = (k, a, b) => el.dispatchEvent(new PointerEvent(k, { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: a, clientY: b }));
    ev('pointerdown', x, y0);
    setTimeout(() => { if (dx || dy) ev('pointermove', x + dx, y0 + dy); ev('pointerup', x + dx, y0 + dy); }, 40);
  };
  M.after = f => {
    const r = L.live();
    if (pendLift) { f.lift = 1; f.h = M.hms || 0; M.hms = 0; pendLift = 0; }
    if (r.st === 'hop' && (st !== 'hop' || r.ty !== y)) f.k += 'S';
    if (r.best > best || (st === 'hop' && r.st !== 'hop')) f.k += 'L';
    if (r.best > best) f.k += 'B';
    if (stood && r.st === 'hop') { M.move.push(performance.now() - stood.at); M.move2.push(performance.now() - stood.now); M.kk.push(r.k); stood = null; } else if (stood && performance.now() - stood.at > 400) stood = null;
    performance.mark(`tf:${f.lift ? 'T' : ''}${f.k}|${r.st === 'out' ? 'end' : ''}`);
    st = r.st; best = r.best; y = r.ty;
    const now = performance.now();
    if (r.st === 'out' || r.st === 'taken') { bot = B.greedyBot({ seed: 'tf' }); best = 0; if (now > busyTill) { busyTill = now + 900; finger('u'); M.taps--; M.ends++; } return; }
    if (r.st === 'idle' && now > busyTill) { const d = r.t === 0 ? 'u' : bot(r, L.course()); if (d) { busyTill = now + 130; finger(d); } }
  };
  M.on = true;
};
const stats = a => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n ? { n, avg: +(s.reduce((p, q) => p + q, 0) / n).toFixed(2), p95: +s[Math.min(n - 1, Math.floor(n * 0.95))].toFixed(1), worst: +s[n - 1].toFixed(1) } : { n: 0, avg: 0, p95: 0, worst: 0 }; };
/** the trace's frames: the main thread's own work from one rAF to the next (js + style + layout + paint + the input before it), filed by the page's marks */
function byFrame(ev) {
  const E = ev.filter(e => (e.ph === 'X' && e.dur >= 0) || (e.name || '').startsWith('tf:')).sort((a, b) => a.ts - b.ts), L = [];
  let cur = null, inp = 0;
  for (const e of E) {
    if (e.name === 'FireAnimationFrame') { cur = { end: e.ts + e.dur, js: e.dur / 1000, style: 0, layout: 0, paint: 0, input: inp, k: null }; inp = 0; L.push(cur); continue; }
    if (e.name.startsWith('tf:')) { if (cur) cur.k = e.name.slice(3); continue; }
    if (e.name === 'EventDispatch') { inp += e.dur / 1000; continue; }
    if (!cur || e.ts < cur.end) continue;
    if (e.name === 'UpdateLayoutTree') cur.style += e.dur / 1000; else if (e.name === 'Layout') cur.layout += e.dur / 1000; else if (/^(PrePaint|Paint|Layerize|Commit)$/.test(e.name)) cur.paint += e.dur / 1000;
  }
  const out = {}, pick = { lift: f => f.k.includes('T'), land: f => f.k.includes('B'), plain: f => f.k === '|' };
  for (const k of Object.keys(pick)) {
    const q = L.filter(f => f.k != null && !f.k.endsWith('end') && pick[k](f));
    out[k] = { n: q.length, all: stats(q.map(f => f.js + f.style + f.layout + f.paint + f.input)) };
    for (const c of ['js', 'style', 'layout', 'paint', 'input']) out[k][c] = stats(q.map(f => f[c]));
  }
  return out;
}
const READ = () => { const M = window.__tf; M.on = false; return { gpu: M.gpu, t0s: M.frames.map(f => f.t0), info: (() => { const i = window.__jwLab.view.info(); return { tier: i.tier, shadow: i.shadow, sunMap: i.sunMap, calls: i.calls, look: i.look }; })(), best: window.__jwLab.live().best, frames: M.frames.map(f => [f.ms, f.js, f.k, f.lift, f.h || 0]), move: M.move, move2: M.move2, kk: M.kk, taps: M.taps, clicks: M.clicks, ends: M.ends, eaten: window.__jwLab.tapLog ? window.__jwLab.tapLog() : null }; };
function report(name, r) {
  const F = r.frames.filter(f => f[0] > 0), lift = F.filter(f => f[3]), start = F.filter(f => f[2].includes('S')), land = F.filter(f => f[2].includes('B')), plain = F.filter(f => !f[3] && !f[2]);
  const R = { name, taps: r.taps, ends: r.ends, clicks: r.clicks, lift: stats(lift.map(f => f[0] + f[4])), start: stats(start.map(f => f[0])), land: stats(land.map(f => f[0])), plain: stats(plain.map(f => f[0])),
    js: { lift: stats(lift.map(f => f[1])), land: stats(land.map(f => f[1])), plain: stats(plain.map(f => f[1])) }, handler: stats(lift.map(f => f[4])), move: stats(r.move), move2: stats(r.move2), eaten: r.eaten };
  const s = x => `${x.avg} / ${x.p95} / ${x.worst}`;
  { const iv = []; for (let i = 1; i < r.t0s.length; i++) iv.push(r.t0s[i] - r.t0s[i - 1]); R.iv = FS(iv); R.gpu = stats(r.gpu || []); R.info = r.info; R.best = r.best;
    console.log(`   ${r.info.shadow} · tier ${r.info.tier} · ${r.info.calls} calls · map ${r.info.sunMap} — INTERVALS fps ${R.iv.fps.toFixed(1)} · DROPS ${R.iv.drops} · BIG ${R.iv.big} · p95 ${R.iv.p95.toFixed(1)} · worst ${R.iv.worst.toFixed(1)}${r.gpu && r.gpu.length ? ` — GPU ms avg / p95 / worst ${s(R.gpu)} (n ${R.gpu.n})` : ''}`); }
  console.log(`${name}: ${r.frames.length} frames · ${R.taps} taps · ${R.clicks} clicks · ${R.ends} ends\n   avg / p95 / worst ms — lift frame ${s(R.lift)} (js ${s(R.js.lift)} · handler ${s(R.handler)}) · hop start ${s(R.start)} · landing ${s(R.land)} (js ${s(R.js.land)}) · plain ${s(R.plain)} (js ${s(R.js.plain)}) · lift → moving ${s(R.move)} · from the handler ${s(R.move2)} (n ${R.move.n})`);
  return R;
}
const out = [], fails = [];
const tods = ['night', 'noon'].filter(t => !ONLY || t === ONLY);
if (argv[0] && !argv[0].startsWith('--') && !argv.includes('--nochrome')) {
  const b = await puppeteer.launch({ timing: true, executablePath: argv[0], headless: true, protocolTimeout: 600000, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  for (const tod of tods) {
    const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e.message || e)));
    await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    await p.evaluateOnNewDocument(INIT);
    const cdp = await p.createCDPSession();
    const tap = async () => { try { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 195, y: 520 }] }); await sleep(40); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); } catch { /* closing */ } };
    let busy = Promise.resolve();
    await p.exposeFunction('__finger', () => { busy = busy.then(tap); });
    await p.goto(url(tod), { waitUntil: 'load' });
    await p.waitForFunction("!!window.__jwLab && !!document.querySelector('canvas.jw-canvas')", { timeout: 30000 });
    await p.evaluate(() => window.__jwLab.ready); await sleep(3500);
    await tap(); await sleep(1500);   // (the sound's unlock + the start's own work: not measured)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
    const ev = []; let traced = null;
    if (TRACE) { cdp.on('Tracing.dataCollected', d => ev.push(...d.value)); await cdp.send('Tracing.start', { categories: 'devtools.timeline,blink.user_timing', transferMode: 'ReportEvents' }); }
    await p.evaluate(g => { window.__tf.gpuWant = g; }, GPU);
    await p.evaluate(ARM, false);
    await sleep(SECS * 1000);
    const r = await p.evaluate(READ);
    if (TRACE) { const done = new Promise(res => cdp.once('Tracing.tracingComplete', res)); await cdp.send('Tracing.end'); await done; traced = byFrame(ev); }
    const R = report(`chromium ${RATE}× ${tod}`, r); out.push(R);
    if (traced) { R.main = traced; for (const k of ['lift', 'land', 'plain']) console.log(`   MAIN THREAD ${k} (n ${traced[k].n}): all ${traced[k].all.avg} / ${traced[k].all.p95} / ${traced[k].all.worst} — js ${traced[k].js.avg} · style ${traced[k].style.avg} · layout ${traced[k].layout.avg} (worst ${traced[k].layout.worst}) · paint ${traced[k].paint.avg} (worst ${traced[k].paint.worst}) · input ${traced[k].input.avg} (worst ${traced[k].input.worst})`); }
    if (errs.length) { fails.push(...errs); console.log('FAIL', errs.join(' | ')); }
    await ctx.close();
  }
  await b.close();
}
if (WK) {
  const pw = await import(pathToFileURL(join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs')).href);
  const b = await pw.webkit.launch();
  for (const tod of tods) {
    const ctx = await b.newContext({ ...pw.devices['iPhone 14 Pro'] }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e.message || e)));
    await p.addInitScript(INIT);
    await p.goto(TIER ? url(tod) : url(tod).replace('tier=1', 'tier=0'), { waitUntil: 'load' });
    await p.waitForFunction("!!window.__jwLab && !!document.querySelector('canvas.jw-canvas')", null, { timeout: 60000 });
    await p.evaluate(() => window.__jwLab.ready); await sleep(4000);
    await p.touchscreen.tap(195, 520); await sleep(1500);
    await p.evaluate(ARM, true);
    await sleep(SECS * 1000);
    out.push(report(`webkit ${tod}`, await p.evaluate(READ)));
    if (errs.length) { fails.push(...errs); console.log('FAIL', errs.join(' | ')); }
    await ctx.close();
  }
  await b.close();
}
if (OUTF) writeFileSync(OUTF, JSON.stringify(out, null, 1));
process.exit(fails.length ? 1 : 0);
