// JAYWALK TAP (Nov 30) — THE LANE COUNT IS PIXEL FOR PIXEL WHAT IT WAS: the old way (numerals.js#setNum) against the baked-ahead two faces
// (createCount: set · bake · set), both looks, plain + gold, after a pop, at 390 × 844 @3. The scene is hidden: only the count is compared.
//   node tests/integration/jaywalk-countpix.mjs "<chromium>" [--wk] [outDir]      E2E_BASE
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { writeFileSync, mkdirSync } from 'node:fs';
const BASE = process.env.E2E_BASE || 'http://localhost:5173', argv = process.argv.slice(2), WK = argv.includes('--wk'), OUT = argv.slice(1).find(a => !a.startsWith('--'));
if (OUT) mkdirSync(OUT, { recursive: true });
let bad = 0, n = 0;
const NUMS = [0, 1, 7, 10, 11, 17, 42, 99, 100, 101, 117, 555, 999, 1000, 1111, 2043];
const url = guardUrl(`${BASE}/jaywalk-lab?emu&cv=2&seed=cp`, 'jaywalk-lab');
const PUT = async ([num, way, look, gold]) => {
  const N = await import('/js/games/jaywalk/numerals.js'), stage = document.querySelector('.jw-stage'), hud = document.querySelector('.jw-hud');
  for (const e of stage.children) if (e !== hud) e.style.visibility = 'hidden';
  stage.style.background = look === 'day' ? '#7fb4d8' : '#120a22'; stage.dataset.look = look;
  const old = hud.querySelector('.jw-lanes'), el = document.createElement('div');
  el.className = `jw-lanes${gold ? ' is-record' : ''}`; old.replaceWith(el);
  hud.querySelector('.jw-sub').textContent = 'ENDLESS'; hud.querySelector('.jw-mark').textContent = 'A MARK';
  if (way === 'old') N.setNum(el, num);
  else {
    const C = N.createCount(el), raf = () => new Promise(r => requestAnimationFrame(r));
    C.set(Math.max(0, num - 1)); C.bake(); await raf(); await raf(); C.set(num); await raf(); C.bake();
  }
  N.prepNums(el); el.classList.add('is-pop2');
  await document.fonts.ready; await new Promise(r => setTimeout(r, 420));
  return { num: el.dataset.num, dg: el.dataset.dg, h: el.getBoundingClientRect().height };
};
const DIFF = async two => {
  const px = [];
  for (const q of two) { const im = new Image(); im.src = `data:image/png;base64,${q}`; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); px.push(x.getImageData(0, 0, c.width, c.height).data); }
  let d = 0, mx = 0; if (px[0].length !== px[1].length) return { d: -1, mx: 255 };
  for (let i = 0; i < px[0].length; i++) { const v = Math.abs(px[0][i] - px[1][i]); if (v > 2) d++; if (v > mx) mx = v; }
  return { d, mx };
};
async function all(page, shot, name) {
  await page.waitForFunction("!!window.__jwLab && !!document.querySelector('canvas.jw-canvas')");
  await page.evaluate("window.__jwLab.ready.then(() => { window.__jwLab.stop(); })"); await new Promise(r => setTimeout(r, 2500));
  for (const look of ['night', 'day']) for (const gold of [false, true]) for (const num of NUMS) {
    if (gold && num % 100 > 20) continue;
    const a = await page.evaluate(PUT, [num, 'old', look, gold]), A = Buffer.from(await shot()), b = await page.evaluate(PUT, [num, 'new', look, gold]), B = Buffer.from(await shot());
    const { d, mx } = await page.evaluate(DIFF, [A.toString('base64'), B.toString('base64')]);
    n++; const ok = d === 0 && a.num === b.num && a.dg === b.dg && a.h === b.h;
    if (!ok) { bad++; console.log('FAIL', name, look, gold ? 'gold' : 'plain', num, `${d} channel values differ, max ${mx}`, JSON.stringify([a, b])); if (OUT) { writeFileSync(join(OUT, `${name}-${look}-${gold ? 'gold' : 'plain'}-${num}-old.png`), A); writeFileSync(join(OUT, `${name}-${look}-${gold ? 'gold' : 'plain'}-${num}-new.png`), B); } }
  }
}
const clip = { x: 60, y: 0, width: 270, height: 150 };
if (argv[0] && !argv[0].startsWith('--')) {
  const b = await puppeteer.launch({ executablePath: argv[0], headless: true, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist'] }), p = await b.newPage();
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await p.goto(url, { waitUntil: 'load' }); await all(p, () => p.screenshot({ clip }), 'chromium'); await b.close();
}
if (WK) {
  const pw = await import(pathToFileURL(join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs')).href), b = await pw.webkit.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }), p = await c.newPage();
  await p.goto(url, { waitUntil: 'load' }); await all(p, () => p.screenshot({ clip }), 'webkit'); await b.close();
}
console.log(`${n - bad} / ${n} counts pixel-identical (± 2 of 255)`);
process.exit(bad ? 1 : 0);
