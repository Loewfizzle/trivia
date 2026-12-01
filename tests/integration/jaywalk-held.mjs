// JAYWALK SEASONS 2 — A HELD RUN's END SCREEN (endboard-preview.html — the REAL podium frame + JAYWALK's real body, the server's answer a fixture with `hd`):
// YOUR SCORE IS BEING CHECKED once, under YOUR BEST, on one line, nothing scrolls; an ordinary answer shows none. The server's half: server.test.mjs.
//   node tests/integration/jaywalk-held.mjs "<chromium>" [outDir]      E2E_BASE
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { join } from 'node:path';
const BASE = process.env.E2E_BASE || 'http://localhost:5173', OUT = process.argv[3], fails = []; let n = 0;
const ok = (c, what) => { n++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };
const b = await puppeteer.launch({ executablePath: process.argv[2], headless: true });
for (const [w, h] of [[375, 667], [390, 844]]) for (const look of ['night', 'day']) for (const mode of ['solo', 'match']) for (const held of [1, 0]) {
  const p = await b.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.goto(guardUrl(`${BASE}/tests/integration/endboard-preview.html?game=jaywalk&mode=${mode}&look=${look}&case=out${held ? '&held=1' : ''}`, 'jaywalk-held'), { waitUntil: 'load' });
  await p.waitForFunction("document.body.dataset.ready === '1'", { timeout: 30000 });
  const r = await p.evaluate(() => { const L = [...document.querySelectorAll('.jw-fin-chk')], e = L[0], best = document.querySelector('.jw-fin-best'), R = e && e.getBoundingClientRect(), c = e && getComputedStyle(e); return { k: L.length, t: e ? e.textContent : '', under: !!e && R.top >= best.getBoundingClientRect().bottom - 1, one: !!e && R.height < 24, fits: !!e && R.left >= 0 && R.right <= innerWidth, fs: c && c.fontSize, scroll: window.__ebEnd().scroll }; });
  if (held) ok(r.k === 1 && r.t === 'YOUR SCORE IS BEING CHECKED' && r.under && r.one && r.fits && r.fs === '13px' && r.scroll <= 0, `${mode} ${look} ${w}: the held line (${JSON.stringify(r)})`);
  else ok(r.k === 0, `${mode} ${look} ${w}: an ordinary answer — no such line`);
  if (held && OUT) await p.screenshot({ path: join(OUT, `held-${mode}-${look}-${w}.png`) });
  await p.close();
}
await b.close();
console.log(`\n${n - fails.length} / ${n} checks`); if (fails.length) process.exit(1);
