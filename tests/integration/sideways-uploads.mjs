// SIDEWAYS P4A — THE HITCH HUNT's UPLOAD COUNT (docs/sideways.md "THE HITCH HUNT"): what a frame hands the GPU — the bytes + the calls of
// every buffer / texture upload (bufferData · bufferSubData · texImage* · texSubImage*), counted by a wrapper put on WebGL2's own methods
// BEFORE the page's code runs — so it reads ANY build of the lab the same way (the "before" = P3B's code in a worktree on another port).
//   node tests/integration/sideways-uploads.mjs "<chromium>" [--base=http://localhost:5173] [--secs=30] [--json=<file>]
// A ghost (the ace, seed 5) drives at night + by day, 390 × 844 @3; only the frames of the RUN are counted. The page is the LOCAL
// server's (NEVER THE LIVE SITE).
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { writeFileSync } from 'node:fs';

const argv = process.argv.slice(2), arg = k => (argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const BASE = arg('base') || process.env.E2E_BASE || 'http://localhost:5173', SECS = Number(arg('secs')) || 30, JSON_OUT = arg('json'), BIG = (Number(arg('big')) || 64) * 1024;   // (P5: --big=<KB> lists the frames over it)
const extra = arg('q');
guardUrl(BASE);
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 600000, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist'] });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const out = {};
let bad = 0;
for (const look of ['night', 'day']) {
  const p = await b.newPage();
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument((BIG) => {
    const U = window.__up = { bytes: 0, calls: 0, frames: 0, fb: 0, fc: 0, max: 0, big: 0, by: {} };
    const P = WebGL2RenderingContext.prototype;
    const size = (a, from) => { for (let i = from; i < a.length; i++) { const v = a[i]; if (v && typeof v.byteLength === 'number') return v.byteLength; if (v && typeof v.width === 'number' && typeof v.height === 'number') return v.width * v.height * 4; } return 0; };
    const wrap = (name, from) => { const f = P[name]; if (typeof f !== 'function') return; P[name] = function counted(...a) {
      let n = size(a, from);
      if (name === 'bufferSubData' && typeof a[3] === 'number' && a[2] && a[2].BYTES_PER_ELEMENT) n = (a[4] > 0 ? a[4] : (a[2].length - a[3])) * a[2].BYTES_PER_ELEMENT;
      U.fb += n; U.fc++; U.by[name] = (U.by[name] || 0) + n; return f.apply(this, a); }; };
    wrap('bufferData', 1); wrap('bufferSubData', 2);
    for (const n of ['texImage2D', 'texSubImage2D', 'texImage3D', 'texSubImage3D']) wrap(n, 2);
    // a frame closes at the next animation frame (after the page's own rAF work): counted only while the run is on
    const tickF = () => { const s = window.__sw; if (s && s.state && s.state() === 'run') { U.frames++; U.bytes += U.fb; U.calls += U.fc; if (U.fb > U.max) U.max = U.fb; if (U.fb > 65536) U.big++; if (U.fb > BIG) (U.bigAt = U.bigAt || []).push([s.R.car.t, Math.round(U.fb / 1024)]); } U.fb = 0; U.fc = 0; requestAnimationFrame(tickF); };
    requestAnimationFrame(tickF);
  }, BIG);
  const errs = [];
  p.on('pageerror', e => errs.push(String(e && e.message || e)));
  await p.goto(`${BASE}/sideways-lab?seed=5&bot=ace&look=${look}&tier=2${extra ? `&${extra}` : ''}`, { waitUntil: 'load' });
  const t0 = Date.now();
  while (Date.now() - t0 < 120000 && !(await p.evaluate(() => !!(window.__sw && window.__sw.state && window.__sw.state() === 'run')))) await sleep(200);
  await p.evaluate(() => { const U = window.__up; U.bytes = 0; U.calls = 0; U.frames = 0; U.max = 0; U.big = 0; U.by = {}; U.bigAt = []; });
  const end = Date.now() + SECS * 1000;
  while (Date.now() < end && await p.evaluate(() => window.__sw.state() === 'run')) await sleep(250);
  const r = await p.evaluate(() => ({ ...window.__up, t: window.__sw.R.car.t, corners: window.__sw.R.car.corners }));
  const row = { frames: r.frames, kbPerFrame: +(r.bytes / Math.max(1, r.frames) / 1024).toFixed(2), callsPerFrame: +(r.calls / Math.max(1, r.frames)).toFixed(2), maxKb: +(r.max / 1024).toFixed(1), framesOver64Kb: r.big, driven: +(r.t / 60).toFixed(1), corners: r.corners, by: Object.fromEntries(Object.entries(r.by).map(([k, v]) => [k, +(v / 1024).toFixed(0)])) };
  out[look] = row;
  row.bigAt = (r.bigAt || []).slice(0, 12);
  console.log(`${look}: ${row.frames} frames of a run (${row.driven} s, ${row.corners} corners) · ${row.kbPerFrame} KB · ${row.callsPerFrame} calls a frame · the most ${row.maxKb} KB in one frame · ${row.framesOver64Kb} frames over 64 KB · by call (KB in all): ${JSON.stringify(row.by)}${row.bigAt.length ? ` · the big frames [tick, KB]: ${JSON.stringify(row.bigAt)}` : ''}`);
  if (errs.length) { bad++; console.log(`FAIL ${look}: page errors — ${errs.slice(0, 3).join(' | ')}`); }
  await p.close();
}
await b.close();
if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify(out, null, 2));
process.exit(bad ? 1 : 0);
