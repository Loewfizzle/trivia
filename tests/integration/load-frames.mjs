// THE BOOT CLEANUP (Dec 1 2026) — THE LONG FRAMES of a load (reveal → --ms) and of a return from hiding, at a slow phone's speed, each with its heaviest pieces by name
// (a player's 7:28 am stall: no sky event — the load or a return).   node load-frames.mjs "<chromium>" [--cpu 4] [--when 2026-12-01T07:28] [--ms 20000] [--hide 4000] [--lim 120]
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const CPU = Number(opt('cpu', 4)), WHEN = String(opt('when', '2026-12-01T07:28')), MS = Number(opt('ms', 20000)), HIDE = Number(opt('hide', 4000)), LIM = Number(opt('lim', 120));
const WX = String(opt('wx', 'clear')), SIZE = String(opt('size', '402x874')).split('x').map(Number), DPR = Number(opt('dpr', 3)), UA = opt('ua', ''), TIER = opt('tier', ''), SW = argv.includes('--sw'), QS = String(opt('qs', ''));   // (--sw: software graphics — a school Chromebook's; --ua / --size / --dpr / --tier: that machine)
const BASE = String(opt('base', process.env.E2E_BASE || 'http://localhost:5173')), sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ timing: true, executablePath: argv[0], headless: true, protocolTimeout: 600000, ...(SW ? { gpu: false, args: ['--disable-gpu', '--disable-gpu-compositing'] } : { realCompositor: true, args: ['--enable-gpu', '--ignore-gpu-blocklist'] }) });
const p = await b.newPage(), cdp = await p.target().createCDPSession();
await p.setViewport({ width: SIZE[0], height: SIZE[1], deviceScaleFactor: DPR, isMobile: SIZE[0] < 1000, hasTouch: SIZE[0] < 1000 });
if (UA) await p.setUserAgent(UA);
if (UA) await p.evaluateOnNewDocument("Object.defineProperty(Navigator.prototype, 'hardwareConcurrency', { get: () => 4, configurable: true }); Object.defineProperty(Navigator.prototype, 'deviceMemory', { get: () => 8, configurable: true });");
await p.evaluateOnNewDocument(`(() => { try { localStorage.setItem('nd:entered', '1'); } catch {} const W = window.__lf = { f: [], shown: 0, mark: 0 }; let last = 0; const tick = () => { const n = performance.now(); if (last) W.f.push([n, n - last]); last = n; try { const x = window.__district && window.__district.loadProbe && window.__district.loadProbe(); if (x && x.shown && !W.shown) W.shown = n; } catch {} requestAnimationFrame(tick); }; requestAnimationFrame(tick); window.lfMark = function lfMark() { const t = performance.now(); while (performance.now() - t < 150); return t; }; })()`);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 });
function heavy(prof, t0, t1, n = 8) {
  const by = new Map(prof.nodes.map(x => [x.id, x])), par = new Map(); for (const x of prof.nodes) for (const c of x.children || []) par.set(c, x.id);
  const self = new Map(), tot = new Map(); let t = prof.startTime; const name = x => `${x.callFrame.functionName || '(anonymous)'}${x.callFrame.url ? ` ${x.callFrame.url.split('/').pop().split('?')[0]}:${x.callFrame.lineNumber + 1}` : ''}`;
  for (let i = 0; i < prof.samples.length; i++) { const d = prof.timeDeltas[i]; t += d; if (t < t0 || t > t1) continue; const nd = by.get(prof.samples[i]); self.set(name(nd), (self.get(name(nd)) || 0) + d); const seen = new Set(); for (let k = nd.id; k != null; k = par.get(k)) { const m = name(by.get(k)); if (!seen.has(m)) { seen.add(m); tot.set(m, (tot.get(m) || 0) + d); } } }
  const top = m => [...m].sort((x, y) => y[1] - x[1]).filter(([k]) => !/^\((root|idle)\)/.test(k)).slice(0, n).map(([k, v]) => `${k} ${(v / 1000).toFixed(0)}`);
  return { self: top(self), total: top(tot) };
}
async function stretch(name, go, wait, from) {
  await cdp.send('Profiler.start');
  const at = await go();
  await wait();
  const { profile } = await cdp.send('Profiler.stop');
  const R = await p.evaluate(() => ({ f: window.__lf.f, shown: window.__lf.shown, m: window.__lf.m || 0 }));
  const ids = new Set(profile.nodes.filter(x => x.callFrame.functionName === 'lfMark').map(x => x.id)); let t = profile.startTime, m0 = 0;
  for (let i = 0; i < profile.samples.length; i++) { t += profile.timeDeltas[i]; if (ids.has(profile.samples[i])) { m0 = t; break; } }
  const t0 = from(R, at), list = R.f.filter(x => x[0] > t0 && x[1] > LIM && !(R.m && x[0] > R.m - 5 && x[0] - x[1] < R.m + 160)).sort((x, y) => y[1] - x[1]).slice(0, 9);
  const all = R.f.filter(x => x[0] > t0).map(x => x[1]).sort((x, y) => x - y);
  console.log(`${name}: ${all.length} frames · p95 ${all.length ? all[Math.floor(all.length * 0.95)].toFixed(0) : '?'} · over ${LIM} ms: ${list.length}`);
  for (const w of list) { const h = heavy(profile, m0 + (w[0] - w[1] - R.m) * 1000, m0 + (w[0] - R.m) * 1000); console.log(`   ${w[1].toFixed(0)} ms @ ${((w[0] - t0) / 1000).toFixed(1)} s\n      total: ${h.total.join(' | ')}\n      self:  ${h.self.join(' | ')}`); }
}
const mark = () => p.evaluate(`(() => { const lfMark = function lfMark() { const t = performance.now(); while (performance.now() - t < 150); return t; }; window.__lf.m = lfMark(); return window.__lf.m; })()`);
await stretch('THE LOAD (from the reveal)', async () => { await p.goto(guardUrl(`${BASE}/?emu&nobundle&slot=lf&when=${WHEN}&wx=${WX}${QS}&tz=America/Detroit&at=42.96,-85.67&city=2`, 'load-frames.mjs'), { waitUntil: 'domcontentloaded', timeout: 90000 }); return 0; },
  async () => { for (let e = Date.now() + 90000; Date.now() < e && !(await p.evaluate('window.__lf.shown').catch(() => 0));) await sleep(200); if (TIER !== '') await p.evaluate(`window.__district.setTier(${TIER})`); await sleep(MS); await mark(); await sleep(300); }, R => R.shown);
await p.evaluate("Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => window.__vis || 'visible' }); window.__vis = 'hidden'; document.dispatchEvent(new Event('visibilitychange'));");
await sleep(HIDE);
await stretch('THE RETURN', async () => { await mark(); await sleep(400); return p.evaluate(() => { const t = performance.now(); window.__vis = 'visible'; document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new PageTransitionEvent('pageshow')); return t; }); }, async () => sleep(8000), (R, at) => at);
await b.close();
