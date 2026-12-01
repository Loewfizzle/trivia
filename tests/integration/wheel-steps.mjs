// THE BOOT CLEANUP (Dec 1 2026) — THE WHEEL + ITS REFLECTION, frame by frame: the angle each PAINTED frame drew (the wheel's, the reflection's), their steps' evenness
// + how far apart they stand, the battery saver on + off, both looks, and what a frame of the city costs.   node wheel-steps.mjs "<chromium>" [--base …] [--cpu 1]
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const BASE = String(opt('base', 'http://localhost:5173')), CPU = Number(opt('cpu', 1)), sleep = ms => new Promise(r => setTimeout(r, ms));
const SCENES = { 'night 60': '2026-12-02T20:40', 'day 60': '2026-12-02T13:00', 'night saver': '2026-10-21T03:20&force=no-planes,no-birds,no-people', 'day saver': '2026-10-21T13:20&force=no-planes,no-birds,no-people,no-work,no-wildlife', party: '2026-12-04T22:10' };
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, realCompositor: true, args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
for (const [name, q] of Object.entries(SCENES)) {
  const p = await b.newPage(); await p.setViewport({ width: 402, height: 874, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument("try { localStorage.setItem('nd:entered', '1'); } catch {} window.__wh = { a: null, r: null, log: [] };");
  await p.goto(guardUrl(`${BASE}/?emu&nobundle&slot=ws&when=${q}&wx=clear&tz=America/Detroit&at=42.96,-85.67&city=2`, 'wheel-steps.mjs'), { waitUntil: 'domcontentloaded', timeout: 60000 });
  for (let e = Date.now() + 60000; Date.now() < e && !(await p.evaluate('!!(window.__district && window.__district.loadProbe && window.__district.loadProbe().shown)').catch(() => false));) await sleep(100);
  await sleep(9000);
  const cdp = await p.target().createCDPSession(); if (CPU > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  const R = await p.evaluate(() => new Promise(res => { const L = [], t0 = performance.now(); let d0 = window.__district.drawn ? window.__district.drawn() : null; const tick = n => { const w = window.__district.wheelTurn && window.__district.wheelTurn(); if (w) window.__wh = w; L.push([n, window.__wh.a, window.__wh.r, window.__wh.n || 0]); if (n - t0 < 6000) requestAnimationFrame(tick); else res(L); }; requestAnimationFrame(tick); }));
  const cost = await p.evaluate('(() => { const c = window.__district.cost(); const s = [...c].sort((a, b) => a - b); return { mean: c.reduce((a, b) => a + b, 0) / c.length, p95: s[Math.floor(s.length * 0.95)] }; })()');
  const W = await p.evaluate('window.__district.harbor().water.ms'), fast = await p.evaluate('window.__district.harbor().rate.fast');
  const steps = k => { const pts = R.filter((x, i) => i && x[3] !== R[i - 1][3]).map(x => x[k]).filter(v => v != null), s = []; for (let i = 1; i < pts.length; i++) s.push((pts[i] - pts[i - 1]) * 180 / Math.PI); const zero = s.filter(v => Math.abs(v) < 1e-9).length, m = s.reduce((a, v) => a + v, 0) / Math.max(1, s.length), sd = Math.sqrt(s.reduce((a, v) => a + (v - m) ** 2, 0) / Math.max(1, s.length)); return `${s.length + 1} painted, mean step ${m.toFixed(4)}°, sd ${sd.toFixed(4)} (${(100 * sd / Math.max(1e-9, Math.abs(m))).toFixed(0)} %), frames with NO step ${zero} (${Math.round(100 * zero / Math.max(1, s.length))} %), the biggest ${Math.max(0, ...s).toFixed(4)}°`; };
  const gap = R.filter(x => x[1] != null && x[2] != null).map(x => Math.abs(x[1] - x[2]) * 180 / Math.PI);
  console.log(`${name} (${fast || 'the saver'})\n   wheel       ${steps(1)}\n   reflection  ${steps(2)}\n   apart       mean ${(gap.reduce((a, v) => a + v, 0) / gap.length).toFixed(4)}° · worst ${Math.max(...gap).toFixed(4)}°\n   the frame   ${cost.mean.toFixed(2)} ms mean · p95 ${cost.p95.toFixed(2)} · water ${JSON.stringify(W)}`);
  await p.close();
}
await b.close();
