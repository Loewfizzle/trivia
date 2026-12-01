// THE BOOT CLEANUP (Dec 1 2026) — NOTHING STARTS COLD: each sky show started on a settled city (the panel's JUST ME, as the owner does) at a slow phone's speed
// (--cpu 4): the worst frame before it (the city's own), while it starts, and through its first --ms — with the frame's biggest pieces by name.
//   node cold-start.mjs "<chromium>" [--shows champ-night-b,tr3b,…] [--cpu 4] [--ms 14000] [--runs 1] [--base …] [--names]
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
const argv = process.argv.slice(2), BROWSER = argv[0];
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true); };
const BASE = String(opt('base', process.env.E2E_BASE || 'http://localhost:5173')), CPU = Number(opt('cpu', 4)) || 1, RUNS = Number(opt('runs', 1)), NAMES = !!opt('names', false);
const N = '2026-12-02T20:40', D = '2026-12-02T13:00', P = '2026-12-04T21:50';   // a weeknight, its noon, a party night
// [id, when, ms, force, extra]
const SHOWS = {
  // (real-…: the SCHEDULED one, ~40 s into the stretch — nothing forced: what a visitor gets)
  'real-tr3b': ['2026-12-02T21:50', 70000, ''], 'real-fireworks': ['2026-12-02T21:29', 70000, ''], 'real-party': ['2026-12-04T21:59', 70000, ''],
  'champ-day': [D, 24000], 'champ-night-a': [N, 60000], 'champ-night-b': [N, 75000], tr3b: [N, 36000], ufo: [N, 34000], blackbird: [N, 16000], 'blackbird-day': [D, 16000, 'blackbird'],
  jets: [D, 24000], flyby: [D, 16000], 'missing-man': [D, 20000], drones: [N, 24000], skytype: [D, 22000], banner: [D, 14000], balloons: [D, 14000], 'balloon-festival': [D, 16000], helicopter: [N, 14000], blackhelo: [N, 14000],
  fireworks: [N, 30000], 'fireworks-party': [P, 30000], 'fireworks-midnight': [N, 20000], finale: [P, 30000], mothman: [N, 12000], 'mothman-arrive': [N, 14000], aurora: [N, 12000], meteor: [N, 12000], fireball: [N, 14000],
  satellites: [N, 12000], approach: [N, 12000], sleigh: ['2026-12-24T20:40', 16000], implosion: [D, 40000], searchlights: [N, 12000], parade: [D, 16000], 'ghost-ship': ['2026-10-31T21:00', 16000],
};
const list = String(opt('shows', 'champ-night-b,tr3b,champ-day,champ-night-a,ufo,blackbird,jets,flyby,missing-man,drones,skytype,fireworks,fireworks-party,finale,implosion')).split(',');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const GR = '&tz=America/Detroit&at=42.96,-85.67', LIM = Number(opt('lim', 100));
const SHOWN = '!!(window.__district && window.__district.loadProbe && window.__district.loadProbe().shown) && !document.getElementById("boot")';
// the frames by their real gaps + the long tasks (the page's own clock); a gap is what a phone sees as a frame
const INIT = `(() => { try { localStorage.setItem('nd:entered', '1'); } catch {} const W = window.__cs = { f: [], lt: [], mark: 0 }; let last = 0; const tick = () => { const n = performance.now(); if (last) W.f.push([n, n - last]); if (W.f.length > 20000) W.f.shift(); last = n; requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) W.lt.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true }); } catch {} })()`;
/** the CPU profile's samples inside [t0, t1] (µs, the profile's clock) → the heaviest by total time, the city's own functions first */
function heavy(prof, t0, t1, n = 7) {
  const by = new Map(prof.nodes.map(x => [x.id, x])), par = new Map(); for (const x of prof.nodes) for (const c of x.children || []) par.set(c, x.id);
  const self = new Map(), tot = new Map(); let t = prof.startTime;
  for (let i = 0; i < prof.samples.length; i++) {
    const d = prof.timeDeltas[i]; t += d; if (t < t0 || t > t1) continue;
    const nd = by.get(prof.samples[i]); const name = x => `${x.callFrame.functionName || '(anonymous)'}${x.callFrame.url ? ` ${x.callFrame.url.split('/').pop().split('?')[0]}:${x.callFrame.lineNumber + 1}` : ''}`;
    self.set(name(nd), (self.get(name(nd)) || 0) + d);
    const seen = new Set(); for (let k = nd.id; k != null; k = par.get(k)) { const m = name(by.get(k)); if (!seen.has(m)) { seen.add(m); tot.set(m, (tot.get(m) || 0) + d); } }
  }
  const top = m => [...m].sort((a, b) => b[1] - a[1]).filter(([k]) => !/^\((root|idle)\)/.test(k)).slice(0, n).map(([k, v]) => `${k} ${(v / 1000).toFixed(0)}`);
  return { self: top(self), total: top(tot) };
}
const out = [];
for (const id of list) for (let r = 0; r < RUNS; r++) {
  const [when, ms0, force] = SHOWS[id] || [N, 14000], ms = Number(opt('ms', 0)) || ms0;
  const b = await puppeteer.launch({ executablePath: BROWSER, headless: true, protocolTimeout: 600000, realCompositor: true, args: ['--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'] });
  const p = await b.newPage(), cdp = await p.target().createCDPSession();
  await p.setViewport({ width: 402, height: 874, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument(INIT);
  await p.goto(guardUrl(`${BASE}/?emu&slot=cs&when=${when}&nobundle&wx=clear${GR}&city=2${String(opt('qs', ''))}`, 'cold-start.mjs'), { waitUntil: 'domcontentloaded', timeout: 90000 });
  for (let e = Date.now() + 60000; Date.now() < e && !(await p.evaluate(SHOWN).catch(() => false));) await sleep(100);
  for (let e = Date.now() + 20000; Date.now() < e && !(await p.evaluate('!!window.__district.remote()').catch(() => false));) await sleep(100);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  await sleep(9000);
  if (NAMES) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 }); }
  const T = await p.evaluate(() => { window.__cs.f.length = 0; window.__cs.lt.length = 0; return performance.now(); });
  await sleep(5000);                                   // (the city's own frames, nothing started)
  const pre = await p.evaluate(() => performance.now()); if (NAMES) await cdp.send('Profiler.start');
  const mark = NAMES ? await p.evaluate(() => { function csMark() { const t = performance.now(); while (performance.now() - t < 80); return t; } return csMark(); }) : 0; await sleep(600);
  const go = await p.evaluate(i => { const t = performance.now(); if (i) window.__district.remote().setMine({ force: [i] }); return t; }, force == null ? id : force);
  await sleep(ms);
  const { profile } = NAMES ? await cdp.send('Profiler.stop') : {};
  const R = await p.evaluate(() => ({ f: window.__cs.f, lt: window.__cs.lt, now: performance.now(), log: (() => { try { const h = window.__district.harbor(); return { run: h.legend && h.legend.state && h.legend.state.run, fw: h.fireworks && h.fireworks().on, champ: h.champ && h.champ.run }; } catch { return null; } })() }));
  const base = R.f.filter(x => x[0] < pre), run = R.f.filter(x => x[0] >= go && x[0] < go + ms), q = (a, k) => { const s = a.map(x => x[1]).sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * k))] : 0; };
  const over = run.filter(x => x[1] > LIM), worst = [...run].sort((a, c) => c[1] - a[1]).slice(0, 4);
  console.log(`${id.padEnd(18)} before: p95 ${q(base, 0.95).toFixed(0)} worst ${q(base, 1).toFixed(0)} · the show: ${run.length} frames p95 ${q(run, 0.95).toFixed(0)} worst ${worst.length ? worst[0][1].toFixed(0) : 0} · over ${LIM} ms: ${over.length}${over.length ? ` (${over.map(x => `${x[1].toFixed(0)}@${((x[0] - go) / 1000).toFixed(1)}s`).slice(0, 10).join(' ')})` : ''}`);
  if (NAMES && worst.length) {
    // (the profile's clock: csMark's first sample = `mark` on the page's)
    const ids = new Set(profile.nodes.filter(x => x.callFrame.functionName === 'csMark').map(x => x.id)); let t = profile.startTime, m0 = 0;
    for (let i = 0; i < profile.samples.length; i++) { t += profile.timeDeltas[i]; if (ids.has(profile.samples[i])) { m0 = t; break; } }
    const p0 = m0 + (go - mark) * 1000;
    for (const w of worst.filter(x => x[1] > LIM).slice(0, 4)) { const a = p0 + (w[0] - w[1] - go) * 1000 - 4000, z = p0 + (w[0] - go) * 1000 + 4000, h = heavy(profile, a, z); console.log(`    ${w[1].toFixed(0)} ms @ ${((w[0] - go) / 1000).toFixed(1)} s\n      total: ${h.total.join(' | ')}\n      self:  ${h.self.join(' | ')}`); }
  }
  out.push({ id, over: over.length, worst: worst.length ? worst[0][1] : 0, base: q(base, 1) });
  await b.close();
}
console.log(`\n${out.length} starts · ${out.filter(x => x.over).length} with a frame over ${LIM} ms`);
