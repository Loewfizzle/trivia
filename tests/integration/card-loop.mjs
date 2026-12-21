// SIDEWAYS — THE CARDS MOVE (Dec 21) — A CARD's LOOP, FRAME BY FRAME: the REAL full card + its slim strip (fullcard-preview.html) drawn at EXACT effect times (the
// page's frames held; window.__at — never a wall clock: the same picture on any machine) → a contact sheet's PNGs and / or a looping clip.
//   node card-loop.mjs "<browser>" --out <dir> --ids card-endofline [--from 0] [--secs 8] [--fps 30 | --every 0.2] [--name MAXIMILIANOS] [--lv 100] [--vw 390] [--dsf 3]
//     [--only slim|full] (crop to one)  [--mp4 <file> --ffmpeg <ffmpeg.exe>] (the frames → a silent H.264 loop, then deleted)  [--still] (reduced motion: one frame)
// Needs scripts/serve.mjs (E2E_BASE, default :5173). Never the live site.
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const BASE = process.env.E2E_BASE || 'http://localhost:5173', OUT = opt('out', './loop'), IDS = opt('ids', 'card-endofline').split(','), NAME = opt('name', 'MAXIMILIANOS');
const FROM = Number(opt('from', 0)), SECS = Number(opt('secs', 8)), STEP = opt('every', '') ? Number(opt('every')) : 1 / Number(opt('fps', 30)), VW = Number(opt('vw', 390)), DSF = Number(opt('dsf', 3)), ONLY = opt('only', ''), MP4 = opt('mp4', ''), STILL = argv.includes('--still');
mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 600000, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const id of IDS) {
  const p = await b.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e.message || e))); p.on('console', m => { if (/\[fx/.test(m.text())) errs.push(m.text()); });
  await p.setViewport({ width: VW, height: 420, deviceScaleFactor: DSF, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument(() => {
    const R = window.requestAnimationFrame.bind(window), q = []; let held = false, clk = 0;
    window.requestAnimationFrame = f => (held ? (q.push(f), -1) : R(f));
    window.__hold = () => { held = true; clk = performance.now(); };
    window.__step = () => q.splice(0).forEach(f => f(clk));                    // (the same clock every time: the effects' own time is __at's alone)
  });
  await p.goto(guardUrl(`${BASE}/tests/integration/fullcard-preview.html?cards=${id}&strip=1&name=${NAME}&lv=${opt('lv', '100')}${STILL ? '&still=1' : ''}`, 'card-loop'), { waitUntil: 'networkidle0', timeout: 60000 });
  await p.waitForFunction("document.body.dataset.ready && document.querySelectorAll('.fx-on').length >= 2", { timeout: 60000 });
  await p.addStyleTag({ content: '.lbl { display: none !important } #app { padding: 16px 16px !important }' });
  await p.evaluate(() => window.__tier(2)); await new Promise(r => setTimeout(r, 400));
  const box = await p.evaluate(o => { const r = (o ? document.querySelector(o === 'slim' ? '.vl-strip' : '.vl-fc') : document.getElementById('app')).getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }, ONLY);
  const clip = { ...box, height: MP4 ? Math.floor(box.height * DSF / 2) * 2 / DSF : box.height };
  if (!STILL) await p.evaluate(() => window.__hold());
  const n = STILL ? 1 : Math.round(SECS / STEP), files = [];
  for (let i = 0; i < n; i++) {
    const t = FROM + i * STEP;
    if (!STILL) await p.evaluate(s => { window.__at(s); window.__step(); window.__step(); for (const a of document.getAnimations()) { a.pause(); a.currentTime = s * 1000; } }, t);
    const f = join(OUT, `${id}${MP4 ? `-f${String(i).padStart(4, '0')}` : STILL ? '-still' : `-${t.toFixed(2)}`}.png`);
    writeFileSync(f, await p.screenshot({ clip })); files.push(f);
  }
  if (MP4) {
    const out = MP4.replace('%s', id.replace('card-', ''));
    execFileSync(opt('ffmpeg', 'ffmpeg'), ['-y', '-loglevel', 'error', '-framerate', String(Math.round(1 / STEP)), '-i', join(OUT, `${id}-f%04d.png`), '-vf', 'crop=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '15', '-preset', 'slow', '-movflags', '+faststart', '-an', out]);
    for (const f of files) rmSync(f);
    console.log(out);
  }
  console.log(`${id}: ${n} frames ${VW} pt @${DSF}${errs.length ? ` · PAGE ERRORS ${[...new Set(errs)].slice(0, 3).join(' | ')}` : ''}`);
  if (errs.length) process.exitCode = 1;
  await p.close();
}
await b.close();
