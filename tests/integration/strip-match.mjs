// CITY C group 3 — THE STRIP MATCH: a slim card in a list shows its MATERIAL (css/vault.css .vl-s-*), then its live effect fades in over it;
// when the two frame the picture differently, the strip visibly swaps to a ZOOMED one (BUZZED LIGHTYEAR's was the clearest). This shoots every
// strip that has an effect TWICE at a phone size — its material alone + its live effect painted (.fx-on) — and compares them on a coarse grid
// (16 × 4 px cells, luminance): a framing mismatch moves whole cells; the effect's own motion moves few. Exit 1 when a card is over --max.
//   node strip-match.mjs "<browser>" [--size 402] [--max 9] [--only id,id] [--out dir] [--still] [--cpu 4]   (--still: the effects' still frame — the motion out, the framing left)   (scripts/serve.mjs on :5173)
import puppeteer from './kit/puppeteer.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const STILL = argv.includes('--still'), W = Number(opt('size', 402)), MAX = Number(opt('max', 9)), ONLY = opt('only', 'all'), OUT = opt('out', '');
const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const b = await puppeteer.launch({ timing: true, executablePath: argv[0], headless: true });
const p = await b.newPage();
await p.setViewport({ width: W, height: 900, deviceScaleFactor: 2 });
await p.goto(`${BASE}/tests/integration/fullcard-preview.html?strips=${ONLY}${STILL ? '&still=1' : ''}`, { waitUntil: 'networkidle0', timeout: 90000 });
await p.waitForFunction('document.body.dataset.ready', { timeout: 60000 });
// (THE STALL FIX PASS — --cpu N: the CPU throttled N× (CDP) once the page is in — each strip's start + its art's load run under it, the load the
//  full run's one-off SG-F22 100 was seen under; throttled from the start the page never reaches its network idle)
const CPU = Number(opt('cpu', 0));
if (CPU > 1) { const cdp = await p.createCDPSession(); await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU }); }
const ids = await p.evaluate('window.__stripIds');
const rows = [];
if (OUT) mkdirSync(OUT, { recursive: true });
for (const id of ids) {
  const m = await p.$(`[id="m-${id}"]`), l = await p.$(`[id="l-${id}"]`);
  await l.evaluate(e => e.scrollIntoView({ block: 'center' }));
  await p.evaluate(i => window.__live(i), id);
  const painted = await p.waitForFunction(i => { const e = document.getElementById(`l-${i}`); return e && e.classList.contains('fx-on'); }, { timeout: 8000 }, id).then(() => true, () => false);
  // (THE NO-RED PASS — a FIXED EFFECT TIME, never a wall-clock sleep: 0.3 s of the slot's OWN run (since its first painted frame — fxRunOf), then
  //  EVERY surface held (fxCover) while both are shot — a busy page (the full 80-strip run) caught card-dev-source's code rain later in its
  //  motion: 9.1 vs 5.3 alone; the page clock alone still drifted with the art's load (2.3 / 2.6 / 6.6))
  //  (--still: the still frame has no run clock — fxRunOf stays null — and never moves: two frames are enough)
  if (STILL) await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  else await p.waitForFunction(i => { const r = window.__fxRunOf(document.getElementById(`l-${i}`)); return r != null && r >= 0.3; }, { timeout: 15000, polling: 'raf' }, id).catch(() => {});
  await p.evaluate(() => { window.__held = window.__fxCover(null); });
  // (THE STALL FIX PASS — THE ONE-OFF SG-F22 100, pinned: 100 = the live F-22's own mean (111.7) against the PAGE's background (#05060f) — one of
  //  the two element shots came back UNRASTERED (no plate, no material: a missing still reads 79, a missing model 6.7 — neither is 100). Each
  //  element shot was its own capture through puppeteer's default captureBeyondViewport path (a re-sized, re-rastered capture) under the full
  //  run's load. Now: the material's pictures DECODED first (never a wall-clock settle), two painted frames, then ONE in-viewport capture of the
  //  pair — the material + the held live frame are the SAME rastered frame, cut apart here)
  const box = await p.evaluate(async i => {
    const M = document.getElementById(`m-${i}`), Lv = document.getElementById(`l-${i}`), urls = new Set();
    for (const e of [M, ...M.querySelectorAll('*')]) for (const pe of [null, '::before', '::after']) { const bg = getComputedStyle(e, pe).backgroundImage || ''; for (const u of bg.matchAll(/url\("?([^")]+)"?\)/g)) urls.add(u[1]); }
    await Promise.all([...urls].map(u => { const im = new Image(); im.src = u; return im.decode().catch(() => {}); }));
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const a = M.getBoundingClientRect(), c = Lv.getBoundingClientRect();
    const ox = window.visualViewport.pageLeft, oy = window.visualViewport.pageTop;   // (a clip is in the DOCUMENT's coordinates)
    return { a: [a.x + ox, a.y + oy, a.width, a.height], c: [c.x + ox, c.y + oy, c.width, c.height] };
  }, id);
  const x0 = Math.min(box.a[0], box.c[0]), y0 = Math.min(box.a[1], box.c[1]);
  const pair = await p.screenshot({ encoding: 'base64', captureBeyondViewport: false, clip: { x: x0, y: y0, width: Math.max(box.a[0] + box.a[2], box.c[0] + box.c[2]) - x0, height: Math.max(box.a[1] + box.a[3], box.c[1] + box.c[3]) - y0 } });
  await p.evaluate(() => { window.__held(); });
  const cut = (r, k) => p.evaluate(async (S, R, X0, Y0, K) => {   // (one rect of the pair's capture, at its pixels)
    const im = new Image(); await new Promise(res => { im.onload = res; im.src = `data:image/png;base64,${S}`; });
    const cv = document.createElement('canvas'); cv.width = Math.round(R[2] * K); cv.height = Math.round(R[3] * K);
    cv.getContext('2d').drawImage(im, Math.round((R[0] - X0) * K), Math.round((R[1] - Y0) * K), cv.width, cv.height, 0, 0, cv.width, cv.height);
    return cv.toDataURL('image/png').split(',')[1];
  }, pair, r, x0, y0, k);
  const a = await cut(box.a, 2), c = await cut(box.c, 2);
  const d = await p.evaluate(async (A, C) => {
    const load = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = `data:image/png;base64,${s}`; });
    const [ia, ic] = await Promise.all([load(A), load(C)]);
    const gw = Math.round(ia.width / 32), gh = Math.round(ia.height / 8), cv = document.createElement('canvas'); cv.width = gw; cv.height = gh;
    const x = cv.getContext('2d', { willReadFrequently: true });
    const lum = img => { x.clearRect(0, 0, gw, gh); x.drawImage(img, 0, 0, gw, gh); const D = x.getImageData(0, 0, gw, gh).data, o = []; for (let i = 0; i < D.length; i += 4) o.push(0.3 * D[i] + 0.59 * D[i + 1] + 0.11 * D[i + 2]); return o; };
    const la = lum(ia), lc = lum(ic); let s = 0; for (let i = 0; i < la.length; i++) s += Math.abs(la[i] - lc[i]);
    return s / la.length;
  }, a, c);
  rows.push({ id, d: +d.toFixed(1), painted });
  if (OUT && d > MAX) { writeFileSync(`${OUT}/${id}-material.png`, Buffer.from(a, 'base64')); writeFileSync(`${OUT}/${id}-live.png`, Buffer.from(c, 'base64')); }
}
await b.close();
rows.sort((x, y) => y.d - x.d);
for (const r of rows) console.log(`${r.d > MAX ? 'OVER' : 'ok  '} ${String(r.d).padStart(5)}  ${r.id}${r.painted ? '' : '  (the effect never painted)'}`);
const over = rows.filter(r => r.d > MAX && r.painted);
console.log(`${rows.length} strips at ${W} pt · ${over.length} over ${MAX}`);
process.exit(over.length ? 1 : 0);
