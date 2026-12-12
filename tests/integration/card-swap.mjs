// THE CARD + TAP FIX (Dec 1 2026) — THE INVISIBLE SWAP: a card shows its still, then its live effect's FIRST frame takes over — that first frame must be
// the picture the still already showed (no layer popping in, no cross-fade), slim + full. The page's frames are held (rAF), so the still and exactly the
// first painted frame are shot and compared at full size: the mean difference, and the worst 12 × 12-pt block (luminance). Then the fade: the picture one
// to 18 frames in (0.3 s) — how far the frames have moved from the first (the motion running at its own pace).
//   node card-swap.mjs "<browser>" [--size 402] [--only id,id] [--full] [--out dir] [--max 6] [--block 30, a full card 45]  [--height 46] (a strip at another height)
import puppeteer from './kit/puppeteer.mjs';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const HEIGHT = Number(opt('height', 0));   // (THE TWO GIFTS PASS — the inbox's SQUISHED SLIM CARD: a strip at another height — the end board's 46 → 72, HOLD'EM's 50)
const FULL = argv.includes('--full'), W = Number(opt('size', 402)), ONLY = opt('only', ''), OUT = opt('out', ''), MAX = Number(opt('max', 6)), BLOCK = Number(opt('block', argv.includes('--full') ? 45 : 30));
const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const b = await puppeteer.launch({ timing: true, executablePath: argv[0], headless: true, protocolTimeout: 600000, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage();
await p.setViewport({ width: W, height: 900, deviceScaleFactor: 2 });
// the frames: held on request — the queue runs one batch a __step, its clock 16.7 ms on
await p.evaluateOnNewDocument(() => {
  const R = window.requestAnimationFrame.bind(window), q = []; let held = false, clk = 0;
  window.requestAnimationFrame = f => (held ? (q.push(f), -1) : R(f));
  window.__hold = v => { held = v; clk = performance.now(); if (!v) q.splice(0).forEach(f => R(f)); };
  window.__step = () => { clk += 16.7; q.splice(0).forEach(f => f(clk)); };
});
await p.goto(`${BASE}/tests/integration/card-open-preview.html?labmarks=all`, { waitUntil: 'networkidle0', timeout: 90000 });
await p.waitForFunction('document.body.dataset.ready', { timeout: 60000 });
await p.addStyleTag({ content: '*, *::before, *::after { animation-play-state: paused !important; transition: none !important; }' });
if (opt('css', '')) await p.addStyleTag({ content: readFileSync(opt('css', ''), 'utf8') });   // (THE TWO GIFTS PASS: a placement tried on the page — never shipped from here)   // (the gem's + the emblem's own CSS motion is not the swap)
const ids = ONLY ? ONLY.split(',') : await p.evaluate('window.__ids');
if (OUT) mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const cmp = (a, c) => p.evaluate(async (A, C) => {
  const load = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = `data:image/png;base64,${s}`; });
  const [ia, ic] = await Promise.all([load(A), load(C)]);
  const px = img => { const cv = document.createElement('canvas'); cv.width = ia.width; cv.height = ia.height; const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); return x.getImageData(0, 0, ia.width, ia.height).data; };
  const a = px(ia), c = px(ic), w = ia.width, h = ia.height, B = 24; let sum = 0, worst = 0;
  for (let y = 0; y < h; y += B) for (let x = 0; x < w; x += B) {
    let s = 0, n = 0;
    for (let j = y; j < Math.min(h, y + B); j++) for (let i = x; i < Math.min(w, x + B); i++) { const k = (j * w + i) * 4; const d = 0.3 * Math.abs(a[k] - c[k]) + 0.59 * Math.abs(a[k + 1] - c[k + 1]) + 0.11 * Math.abs(a[k + 2] - c[k + 2]); s += d; n++; }
    sum += s; if (n > B * B / 2) worst = Math.max(worst, s / n);
  }
  return { mean: +(sum / (w * h)).toFixed(2), worst: +worst.toFixed(1) };
}, a, c);
// (THE STALL FIX PASS: every shot captureBeyondViewport false — the element in the viewport, captured as composited; puppeteer's default re-sizes
//  + re-rasters for each capture: strip-match.mjs's one-off SG-F22 100 was such a capture coming back unrastered)
const rows = [];
for (const id of ids) {
  const key = `${FULL ? 'f' : 'c'}-${id}`;
  await p.evaluate((id, FULL) => { window.__clear(); (FULL ? window.__card : window.__strip)(id); }, id, FULL);
  if (HEIGHT && !FULL) await p.evaluate((k, H) => { const e = document.querySelector(`[id="${k}"]`); e.style.height = `${H}px`; }, key, HEIGHT);
  const el = await p.$(`[id="${key}"]`), sel = FULL ? `[id="${key}"] .vl-fc` : `[id="${key}"]`;
  const on = () => p.evaluate(s => document.querySelector(s).classList.contains('fx-on'), sel);
  // warm: every plate in, then stopped — the swap is judged with the art loaded (a cold card's waiting is the effect's `return false`)
  await p.evaluate((id, FULL) => (FULL ? window.__startFull : window.__start)(id), id, FULL);
  let ok = false; for (let i = 0; i < 60 && !ok; i++) { await sleep(100); ok = await on(); }
  await sleep(700);
  await p.evaluate(k => { window.__hold(true); window.__stop(k); }, key);
  await sleep(250);
  const A = await el.screenshot({ encoding: 'base64', captureBeyondViewport: false });
  await p.evaluate((id, FULL) => (FULL ? window.__startFull : window.__start)(id), id, FULL);
  let n = 0; do { await p.evaluate('window.__step()'); n++; await sleep(20); } while (n < 8 && !(await on()));
  const Bf = await el.screenshot({ encoding: 'base64', captureBeyondViewport: false });
  for (let i = 0; i < 18; i++) await p.evaluate('window.__step()');
  const C = await el.screenshot({ encoding: 'base64', captureBeyondViewport: false });
  await p.evaluate('window.__hold(false)');
  const d = await cmp(A, Bf), m = await cmp(Bf, C);
  rows.push({ id, ok, ...d, move: m.mean });
  if (OUT && (d.mean > MAX || d.worst > BLOCK || ONLY)) { writeFileSync(`${OUT}/${key}-1still.png`, Buffer.from(A, 'base64')); writeFileSync(`${OUT}/${key}-2first.png`, Buffer.from(Bf, 'base64')); writeFileSync(`${OUT}/${key}-3at300.png`, Buffer.from(C, 'base64')); }
}
await b.close();
rows.sort((x, y) => y.worst - x.worst);
for (const r of rows) console.log(`${r.mean > MAX || r.worst > BLOCK ? 'OVER' : 'ok  '} mean ${String(r.mean).padStart(5)}  block ${String(r.worst).padStart(5)}  moved@0.3s ${String(r.move).padStart(5)}  ${r.id}${r.ok ? '' : '  (the effect never painted)'}`);
const over = rows.filter(r => r.ok && (r.mean > MAX || r.worst > BLOCK));
console.log(`${rows.length} ${FULL ? 'full cards' : 'strips'} at ${W} pt · ${over.length} over (mean ${MAX} · block ${BLOCK})`);
process.exit(over.length ? 1 : 0);
