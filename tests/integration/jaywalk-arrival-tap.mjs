// JAYWALK SEASONS 2 (Nov 30) — THE AREA-ARRIVAL CHECK (docs/jaywalk.md "SEASONS 2"): the owner's worst tap (383 ms) came in a 10 S TEST that crossed into
// THE DOCKS. A bot taps the REAL play area (synthetic pointer events — the same handlers) through lanes 44 … 58 again and again, the page THROTTLED (a burn
// in every frame — WebKit has no CPU throttle; Chromium: 4× too), and each lift → the first drawn frame with the kid moving is filed by the lane he stood
// on: the GATE lanes (48 … 52: the gate, its banner, the sound, the sky's change) against the rest. + a refused hop is never timed (the meter's own rule)
// + while the banner is up nothing over the play area can catch a touch.
//   node tests/integration/jaywalk-arrival-tap.mjs "<chromium>"|- [--wk] [--bump]        E2E_BASE · AT_S (seconds, 40) · AT_BURN (ms a frame, 12) · AT_DATE · AT_TIER (the speed check: Oct 31 against a plain Nov night)
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';

const BASE = process.env.E2E_BASE || 'http://localhost:5173', argv = process.argv.slice(2), WK = argv.includes('--wk');
const SECS = Number(process.env.AT_S) || 40, BURN = Number(process.env.AT_BURN) || 12;
const sleep = ms => new Promise(r => setTimeout(r, ms)), fails = []; let n = 0;
const ok = (c, what) => { n++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };
const url = guardUrl(`${BASE}/jaywalk-lab?emu&cv=2&seed=arrivetap&snow=none&date=${process.env.AT_DATE || '2026-07-15'}&tier=${process.env.AT_TIER || (WK ? 0 : 1)}&tod=night&hud=1`, 'jaywalk-lab');

const INIT = burn => {
  const raf = window.requestAnimationFrame.bind(window);
  (function eat() { raf(eat); const t = performance.now() + burn; while (performance.now() < t) { /* the throttle */ } })();
};
const ARM = async () => {
  const L = window.__jwLab, B = await import('/js/games/jaywalk/bot.js'), el = document.querySelector('.jw-play');
  const M = window.__at = { rows: [], gates: 0, caught: [], bumps: 0, banners: 0, on: true, frames: [] };
  let bot = B.greedyBot({ seed: 'at' }), stood = null, busyTill = 0, ends = 0, best = 0, lastF = 0;
  const ev = (k, x, y) => el.dispatchEvent(new PointerEvent(k, { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y }));
  const go = () => { L.warp(44 + (ends % 3), { safe: true }); best = 0; bot = B.greedyBot({ seed: `at${ends++}` }); busyTill = performance.now() + 250; };
  window.addEventListener('pointerup', e => { const r = L.live(), now = performance.now(); stood = r.st === 'idle' ? { at: e.timeStamp > 0 && e.timeStamp <= now ? e.timeStamp : now, lane: r.y, t: r.t } : null; }, true);
  const finger = d => {
    const x = 195, y0 = 520, dx = d === 'l' ? -40 : d === 'r' ? 40 : 0, dy = d === 'd' ? 40 : 0;
    ev('pointerdown', x, y0); setTimeout(() => { if (dx || dy) ev('pointermove', x + dx, y0 + dy); ev('pointerup', x + dx, y0 + dy); }, 40);
  };
  go();
  (function f(now) {
    if (!M.on) return; requestAnimationFrame(f);
    const r = L.live(), t = performance.now();
    if (lastF) M.frames.push([r.y, now - lastF]);
    lastF = now;
    if (stood && r.st === 'hop') { M.rows.push([stood.lane, t - stood.at, r.k]); stood = null; } else if (stood && t - stood.at > 400) { M.bumps++; stood = null; }
    const banner = document.querySelector('.jw-arrive');
    if (banner && banner.classList.contains('is-on') && !banner.classList.contains('is-warm')) {
      M.banners++;
      const b = banner.getBoundingClientRect();
      for (const [x, y] of [[195, b.top + b.height / 2], [195, 300], [195, 520], [60, 640], [330, 420]]) { const hit = document.elementFromPoint(x, y); if (!hit || !(hit === el || el.contains(hit) || hit.closest('.jw-bar, .jw-meter, .jw-snd')) || hit.closest('.jw-arrive')) M.caught.push(`${Math.round(x)},${Math.round(y)}: ${hit ? hit.className : 'nothing'}`); }
    }
    if (r.y > best) { if (best && best < 50 && r.y >= 50) M.gates++; best = r.y; }
    if (r.st === 'out' || r.st === 'taken' || r.y > 58) { if (t > busyTill) { if (r.st !== 'idle') L.restart('solo', 'arrivetap'); go(); } return; }
    if (r.st === 'idle' && t > busyTill && !stood) { const d = bot(r, L.course()); if (d) { busyTill = t + 150; finger(d); } }
  })();
};
const READ = () => { const M = window.__at; M.on = false; return { rows: M.rows, gates: M.gates, caught: [...new Set(M.caught)], bumps: M.bumps, banners: M.banners, frames: M.frames, line: document.querySelector('.jw-m-tap') ? document.querySelector('.jw-m-tap').textContent : '' }; };
const st = a => { const s = a.slice().sort((x, y) => x - y), k = s.length; return k ? { n: k, avg: +(s.reduce((p, q) => p + q, 0) / k).toFixed(1), p95: +s[Math.min(k - 1, Math.floor(k * 0.95))].toFixed(1), worst: +s[k - 1].toFixed(1) } : { n: 0, avg: 0, p95: 0, worst: 0 }; };

async function judge(name, r) {
  const gate = st(r.rows.filter(x => x[0] >= 48 && x[0] <= 52).map(x => x[1])), rest = st(r.rows.filter(x => x[0] < 48 || x[0] > 52).map(x => x[1])), fr = r.frames.map(x => x[1]), fg = st(r.frames.filter(x => x[0] >= 49 && x[0] <= 51).map(x => x[1])), fo = st(r.frames.filter(x => x[0] < 49 || x[0] > 51).map(x => x[1])), all = st(fr), big = (k, l) => l.filter(v => v > k).length;
  console.log(`${name} ${process.env.AT_DATE || ''}: all frames ${all.n} · avg ${all.avg} · p95 ${all.p95} · worst ${all.worst} · BIG (> 33) ${big(33, fr)} · > 2× the average ${big(2 * all.avg, fr)} · at 49–51 worst ${fg.worst} · over 40 ms at lanes ${JSON.stringify(r.frames.filter(x => x[1] > 40).slice(0, 6).map(x => [x[0], Math.round(x[1])]))}`);
  const s = x => `${x.avg} / ${x.p95} / ${x.worst} (n ${x.n})`;
  console.log(`${name}: ${r.gates} gates crossed · lift → moving avg / p95 / worst ms — lanes 48–52 ${s(gate)} · the rest ${s(rest)} · a frame at 49–51 ${s(fg)} · beside ${s(fo)} (${fr.length}) · refused hops ${r.bumps} · the meter: ${JSON.stringify(r.line)}`);
  ok(gate.n >= 12 && rest.n >= 12 && r.gates >= 2, `${name}: enough taps (${gate.n} at the gate, ${rest.n} beside, ${r.gates} gates)`);
  ok(gate.avg <= rest.avg + 17 && gate.worst <= Math.max(rest.worst, 2 * fo.worst) + 17, `${name}: lanes 48–52 answer like any other lane (avg ${gate.avg} vs ${rest.avg}, worst ${gate.worst} vs ${rest.worst}; a frame beside ≤ ${fo.worst})`);
  ok(r.banners > 0 && !r.caught.length, `${name}: the arrival banner up in ${r.banners} frames — nothing over the play area catches a touch${r.caught.length ? ` (${r.caught.join(' · ')})` : ''}`);
}
if (argv[0] && !argv[0].startsWith('-')) {
  const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 600000, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e.message || e)));
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForFunction("!!window.__jwLab && !!document.querySelector('canvas.jw-canvas')", { timeout: 30000 });
  await p.evaluate(() => window.__jwLab.ready); await sleep(3500);
  await p.touchscreen.tap(195, 520); await sleep(1200);
  const cdp = await p.createCDPSession(); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.evaluate(ARM); await sleep(SECS * 1000);
  await judge('chromium 4×', await p.evaluate(READ));
  ok(!errs.length, `chromium: no page error ${errs.join(' | ')}`);
  await b.close();
}
if (WK) {
  const pw = await import(pathToFileURL(join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs')).href);
  const b = await pw.webkit.launch(), ctx = await b.newContext({ ...pw.devices['iPhone 14 Pro'] }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  await p.addInitScript(INIT, BURN);
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForFunction("!!window.__jwLab && !!document.querySelector('canvas.jw-canvas')", null, { timeout: 60000 });
  await p.evaluate(() => window.__jwLab.ready); await sleep(5000);
  await p.touchscreen.tap(195, 520); await sleep(1500);
  await p.evaluate(ARM); await sleep(SECS * 1500);
  await judge(`webkit +${BURN} ms a frame`, await p.evaluate(READ));
  ok(!errs.length, `webkit: no page error ${errs.join(' | ')}`);
  await b.close();
}
console.log(`\n${n - fails.length} / ${n} checks`); if (fails.length) { console.log('FAILED:\n  ' + fails.join('\n  ')); process.exit(1); }
