// BORDERLINE — THE SPEED (docs/borderline.md "THE PROOF"): a whole run played by itself on the REAL compositor, every frame's length kept with the step it belongs to; then what the page
// downloads and when the globe turns. A timing run: it takes the machine for itself (kit/run-lock.mjs).
//   node tests/integration/borderline-speed.mjs "<chrome>" [--base http://localhost:5273] [--cpu 4] [--play right|wrong] [--runs 2] [--stops 5]
import puppeteer from './kit/puppeteer.mjs';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1]; }, BASE = opt('base', 'http://localhost:5273'), CPU = Number(opt('cpu', 4)), PLAY = opt('play', 'right'), STOPS = opt('stops', '5');
const browser = await puppeteer.launch({ executablePath: A[0], headless: true, args: ['--mute-audio'], timing: true, realCompositor: true }); let bad = 0;
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : 0; };
for (let run = 1; run <= Number(opt('runs', 2)); run++) {
  const ctx = await browser.createBrowserContext(), p = await ctx.newPage(), c = await p.createCDPSession(), got = new Map(), urls = new Map(); await c.send('Network.enable');
  c.on('Network.responseReceived', e => urls.set(e.requestId, e.response.url)); c.on('Network.loadingFinished', e => got.set(urls.get(e.requestId), e.encodedDataLength));
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true }); if (CPU > 1) await p.emulateCPUThrottling(CPU);
  await p.goto(`${BASE}/borderline-lab?autoplay=${PLAY}&seed=speed${run}&stops=${STOPS}`, { waitUntil: 'load' }); await p.waitForFunction("document.body.dataset.ready === '1'", { timeout: 60000 });
  const globe = await p.evaluate("performance.getEntriesByName('bl-globe')[0].startTime");
  const d = await p.evaluate(() => new Promise(res => { const out = []; let last = 0; const t0 = performance.now(), tick = t => { const r = window.__bl.run(); if (last) out.push([`${r.phase}${r.phase === 'tell' ? r.q + 1 : ''}`, t - last, r.i]); last = t; if (r.phase !== 'end' && t - t0 < 120000) requestAnimationFrame(tick); else res({ out, info: window.__bl.state() }); }; requestAnimationFrame(tick); }));
  const by = {}; for (const [k, ms, i] of d.out) { const key = k === 'spin' && i === 0 ? 'spin (first)' : k; (by[key] ||= []).push(ms); } const all = d.out.map(x => x[1]);
  console.log(`run ${run}, ${PLAY}, cpu ${CPU}x: a turning globe after ${(globe / 1000).toFixed(2)} s · tier ${d.info.tier}, ${d.info.dpr}x, ${d.info.calls} draws, ${d.info.tris} triangles`);
  for (const [k, a] of [...Object.entries(by), ['ALL', all]]) { const over = 100 * a.filter(x => x > 20).length / a.length, fps = 1000 * a.length / a.reduce((x, y) => x + y, 0), p95 = q(a, 0.95), good = q(a, 0.5) <= 17.5 && p95 <= 20 && (k !== 'ALL' || over <= 1); if (!good) bad++; console.log(`  ${good ? 'ok  ' : 'SLOW'} ${k.padEnd(13)} ${fps.toFixed(1)} fps · p50 ${q(a, 0.5).toFixed(1)} · p95 ${p95.toFixed(1)} · over 20 ms ${over.toFixed(1)} % · worst ${Math.max(...a).toFixed(0)} ms (${a.length})`); }
  if (run === 1) { const own = [...got].filter(([u]) => u && u.startsWith(BASE)), kb = l => Math.round(l.reduce((s, [, n]) => s + n, 0) / 1024); console.log(`  downloaded (as served here, a run of ${STOPS}): maps ${kb(own.filter(([u]) => /\/assets\//.test(u)))} KB · the page's own code + css ${kb(own.filter(([u]) => !/\/assets\//.test(u)))} KB · three.js ${kb([...got].filter(([u]) => /three@/.test(u || '')))} KB · fonts ${kb([...got].filter(([u]) => /fonts\./.test(u || '')))} KB`); }
  await ctx.close();
}
await browser.close(); process.exit(bad ? 1 : 0);
