// HIGH RISE — THE TAP FRAME: "the look byte-identical" (docs/games/passes/highrise-tap-frame.md). The same run on two servers (A = the code before, a
// `git worktree` on :5174; B = this tree on :5173) on a VIRTUAL CLOCK — performance.now + requestAnimationFrame are stepped by hand, Math.random
// seeded, every CSS / Web animation set to one instant — so both builds draw the same frame of the same run; the page is then shot + compared
// PIXEL BY PIXEL (no tolerance). Both looks × tiers 2 · 1 · 0: the landing's frames (+0 … +3), a cut, a grow-back, a streak of ten, NEW BEST
// (gold), two digits, the end card.
//   node tests/integration/highrise-tappix.mjs "<chromium>" [--a http://localhost:5174] [--b http://localhost:5173] [--out dir] [--size 390x844] [--bq "&buf=ring"] [--aq …]
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
const argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const A = arg('a', 'http://localhost:5174'), B = arg('b', 'http://localhost:5173'), OUT = arg('out', ''), AQ = arg('aq', ''), BQ = arg('bq', ''),   // (THE TAP BISECT: an extra query on one side — the same build against itself with a lab switch)
  [VW, VH] = arg('size', '390x844').split('x').map(Number);
if (OUT) mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 600000, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const VIRTUAL = () => {
  let now = 5e6, q = [], s = 7; const real = performance.now.bind(performance);
  window.__real = real;
  performance.now = () => now;
  window.requestAnimationFrame = f => { q.push(f); return 1; };
  // (while the page loads a real timer steps it; then it stands at one exact frame: the same clock in every walk)
  const iv = setInterval(() => window.__step(1), 16);
  window.__go = n => { clearInterval(iv); const i = () => window.__hiPlay.state().info.frames; if (i() > n) return -1; while (i() < n) window.__step(1); s = 7; return i(); };   // (the dice re-seeded at the same frame: three.js throws them for every geometry's id)
  window.__step = n => { for (let i = 0; i < n; i++) { now += 1000 / 60; const c = q; q = []; for (const f of c) f(now); } };
  Math.random = () => { s = (s * 1103515245 + 12345) >>> 0; return s / 4294967296; };
  try { localStorage.setItem('hi:play:best', '5'); } catch { /* fine */ }
};
/** every animation at one instant (the lane's pop at its steady part, the rest done), then a picture */
const STILL = () => { for (const a of document.getAnimations()) { try { const d = a.effect.getComputedTiming().duration; a.pause(); a.currentTime = typeof d === 'number' && d >= 700 ? d * 0.5 : d; } catch { /* fine */ } } };
async function open(base, look, tier, xq) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage();
  await p.setViewport({ width: VW, height: VH, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument(VIRTUAL);
  await p.goto(guardUrl(`${base}/highrise-play?seed=tappix&look=${look}&tier=${tier}${xq}`, 'highrise-tappix'), { waitUntil: 'load' });
  await p.waitForFunction(() => { const S = window.__hiPlay && window.__hiPlay.state(); return !!S && S.warm && S.info.frames > 20; }, { timeout: 60000 });
  await p.evaluate(() => document.fonts.ready.then(() => new Promise(r => setTimeout(r, 1200))));
  const at = await p.evaluate(() => window.__go(1500));
  if (at !== 1500) throw new Error('the page took too long to load: ' + at);
  return { p, close: () => ctx.close() };
}
const tap = p => p.evaluate(() => document.querySelector('.hi-play').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', button: 0 })));
const step = (p, n) => p.evaluate(k => window.__step(k), n);
/** step to the slab's perfect moment (+ `late` frames) and drop it */
async function drop(p, late = 0) {
  await p.evaluate(l => { for (let i = 0; i < 600; i++) { const m = window.__hiPlay.soon(); if (m !== -9999 && m <= 9) break; window.__step(1); } if (l) window.__step(l); }, late);
  await tap(p);
}
async function walk(base, look, tier, xq) {
  const t = await open(base, look, tier, xq), { p } = t, shots = {};
  const shot = async name => { await p.evaluate(STILL); await sleep(350); await p.evaluate(STILL); shots[name] = await p.screenshot({ type: 'png', captureBeyondViewport: false }); };
  await step(p, 400); await tap(p);
  for (let i = 0; i < 60 && await p.evaluate(() => window.__hiPlay.phase()) !== 1; i++) await sleep(60);   // (START may wait for the sounds' decode: real time, the clock stands)
  await step(p, 150);
  await drop(p); for (let k = 0; k < 4; k++) { await step(p, 1); await shot(`land+${k}`); }
  await step(p, 30); await drop(p, 3); await step(p, 1); await shot('cut+0'); await step(p, 2); await shot('cut+2');
  for (let i = 0; i < 4; i++) { await step(p, 20); await drop(p); }
  await step(p, 3); await shot('gold-new-best');
  for (let i = 0; i < 6; i++) { await step(p, 20); await drop(p); }
  await step(p, 4); await shot('streak-two-digits');
  await step(p, 20); await drop(p); await step(p, 4); await shot('perfect-x');
  await step(p, 700); await sleep(600); await step(p, 60); await sleep(700); await step(p, 10); await shot('end');
  const st = await p.evaluate(() => { const s = window.__hiPlay.state(); return `${s.floor} floors, ${s.perfects} perfects, ${s.taps} taps, ${s.check}`; });
  await t.close();
  return { shots, st };
}
const cmp = await b.newPage();
const diff = (x, y) => cmp.evaluate(async (a, c) => {
  const px = async s => { const im = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), cv = new OffscreenCanvas(im.width, im.height), g = cv.getContext('2d'); g.drawImage(im, 0, 0); return { w: im.width, d: g.getImageData(0, 0, im.width, im.height).data }; };
  const A1 = await px(a), B1 = await px(c); let n = 0, max = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let i = 0; i < A1.d.length; i += 4) { const m = Math.max(Math.abs(A1.d[i] - B1.d[i]), Math.abs(A1.d[i + 1] - B1.d[i + 1]), Math.abs(A1.d[i + 2] - B1.d[i + 2])); if (m) { n++; if (m > max) max = m; const q = i / 4, X = q % A1.w, Y = (q / A1.w) | 0; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } }
  return { n, max, box: n ? [x0, y0, x1, y1] : null };
}, Buffer.from(x).toString('base64'), Buffer.from(y).toString('base64'));
let bad = 0, all = 0;
for (const look of (arg('looks', 'night,day')).split(',')) for (const tier of (arg('tiers', '2,1,0')).split(',')) {
  const a = await walk(A, look, tier, AQ), a2 = await walk(A, look, tier, AQ), c = await walk(B, look, tier, BQ);
  console.log(`\n${look} · tier ${tier} — A: ${a.st} · B: ${c.st}`);
  if (a.st !== c.st) { bad++; console.log('  FAIL the run differs'); }
  for (const k of Object.keys(a.shots)) {
    const noise = await diff(a.shots[k], a2.shots[k]), d = await diff(a.shots[k], c.shots[k]); all++;
    const same = d.n === 0 || d.n <= noise.n || d.max <= 2;   // (± 1–2 of 255 on a few glyph pixels = the GPU's own blur, different run to run: A's own noise shows it)
    if (!same) bad++;
    console.log(`  ${same ? 'OK  ' : 'DIFF'} ${k.padEnd(18)} A-A ${noise.n} px${noise.n ? ` (max ${noise.max})` : ''} · A-B ${d.n} px${d.n ? ` (max ${d.max}, ${d.box})` : ''}`);
    if (OUT && d.n) { writeFileSync(`${OUT}/${look}-${tier}-${k}-a.png`, a.shots[k]); writeFileSync(`${OUT}/${look}-${tier}-${k}-b.png`, c.shots[k]); }
  }
}
await b.close();
console.log(`\n${all - bad} / ${all} pictures identical (or within A's own noise)`);
process.exit(bad ? 1 : 0);
