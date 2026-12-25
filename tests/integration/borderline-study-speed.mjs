// BORDERLINE — STUDY's SPEED (docs/borderline.md "THE PROOF"): the ways between two countries with half of the continent lit, the whole continent with its names, the finish, on the REAL compositor. A timing run: it takes the
// machine for itself (kit/run-lock.mjs). A minute a look.
//   node tests/integration/borderline-study-speed.mjs "<chrome>" [--base http://localhost:5273] [--cpu 4] [--look hologram] [--what africa] [--ms 42000]
import puppeteer from './kit/puppeteer.mjs';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(`--${k}`); return i < 0 ? d : A[i + 1]; }, CPU = Number(opt('cpu', 4)), LOOK = opt('look', 'hologram'), WHAT = opt('what', 'africa');
const browser = await puppeteer.launch({ executablePath: A[0], headless: true, args: ['--mute-audio'], timing: true, realCompositor: true }), q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : 0; }; let bad = 0;
for (const [won, ms] of [[0.5, Number(opt('ms', 42000))], [0.97, 16000]]) {
  const p = await (await browser.createBrowserContext()).newPage(); await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true }); if (CPU > 1) await p.emulateCPUThrottling(CPU);
  await p.goto(`${opt('base', 'http://localhost:5273')}/borderline-lab?solo=1&study=1&what=${WHAT}&won=${won}&look=${LOOK}&seed=speed&autoplay=right`, { waitUntil: 'load' }); await p.waitForFunction("document.body.dataset.ready === '1'", { timeout: 60000 }); await p.touchscreen.tap(195, 120);
  const d = await p.evaluate(long => new Promise(res => { const out = []; let last = 0, t0 = 0; const tick = t => { t0 ||= t; const s = window.__bl, r = s.run(), S = s.study(); if (last) out.push([['spin', 'look', 'drop'].includes(r.phase) ? `${S.way()} ${r.phase}` : r.phase, t - last]); last = t; if (t - t0 < long) requestAnimationFrame(tick); else res({ out, info: s.state(), places: r.i + 1, end: r.phase }); }; requestAnimationFrame(tick); }), ms);
  const by = {}; for (const [k, x] of d.out) (by[k] ||= []).push(x); console.log(`${LOOK}, ${WHAT}, ${won * 100} % lit, cpu ${CPU}x: ${d.places} places, tier ${d.info.tier}, ${d.info.dpr}x, now at ${d.end}`); if (won > 0.9 && d.end !== 'end') { bad++; console.log('  FAIL the finish never came'); }
  for (const [k, a] of [...Object.entries(by), ['ALL', d.out.map(x => x[1])]]) { const over = 100 * a.filter(x => x > 20).length / a.length, ok = q(a, 0.5) <= 17.5 && q(a, 0.95) <= 20 && (k !== 'ALL' || over <= 1); if (!ok) bad++; console.log(`  ${ok ? 'ok  ' : 'SLOW'} ${k.padEnd(12)} ${(1000 * a.length / a.reduce((x, y) => x + y, 0)).toFixed(1)} fps · p95 ${q(a, 0.95).toFixed(1)} · over 20 ms ${over.toFixed(1)} % · worst ${Math.max(...a).toFixed(0)} ms (${a.length} frames)`); }
  await p.close();
}
await browser.close(); console.log(bad ? `${bad} BAD` : 'all good'); process.exit(bad ? 1 : 0);
