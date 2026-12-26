// BORDERLINE — which neighbours' names each country's reveal writes on the map, read off the REAL page at three phone sizes (the lab, on this PC). Its list of the ones that do not share a
// border = api/_lib/borderline-near.js (docs/borderline.md "THE DAILY"). Run it after a change to names.js or to the country list:
//   node scripts/serve.mjs 5273   +   node tests/integration/borderline-near.mjs "<browser>" <out.json> [http://localhost:5273]
import puppeteer from './kit/puppeteer.mjs';
import fs from 'node:fs';
const { STOPS } = await import('../../js/games/borderline/questions.js');
const b = await puppeteer.launch({ executablePath: process.argv[2], headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'], protocolTimeout: 600000 });
const out = {};
for (const [w, h] of [[390, 844], [430, 932], [375, 667]]) {
  const p = await b.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await p.goto(`${process.argv[4] || 'http://localhost:5273'}/borderline-lab.html?stops=1&part=world&sound=0&tier=0&seed=near&aside=0`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => document.body.dataset.ready === '1', { timeout: 60000 });
  for (const s of STOPS) {
    const r = await p.evaluate(async k => { const S = window.__bl; await S.visit(k); S.go(0); if (!S.until('q', 0)) return null; S.play(1200); const n = S.names(); return n && n.out ? n.out.near.flat().filter(Boolean).map(x => x.name) : null; }, s.key).catch(e => String(e).slice(0, 80));
    if (!Array.isArray(r)) { console.log(w, s.key, r); continue; }
    out[s.key] = [...new Set([...(out[s.key] || []), ...r])];
  }
  await p.close(); console.log(w, 'done');
}
fs.writeFileSync(process.argv[3], JSON.stringify(out)); await b.close();
