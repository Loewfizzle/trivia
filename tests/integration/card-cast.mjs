// THE CARD + TAP FIX (Dec 1 2026) — THE FRAME STRIPS: every painted frame of the first 1.5 s of a card appearing (a CDP screencast), slim (a real list, ui/live-lane.js)
// + full (the real vault/full.js#openFullCard), both looks → <out>/<card>-<slim|full>-<look>/<ms>.jpg + a manifest. scripts in the pass's scratchpad lay them out.
//   node card-cast.mjs "<browser>" --base http://localhost:5173 --out <dir> [--ids a,b,c] [--looks night,day] [--ms 1700]  [--dsf 2]  [--vw 402 --vh 874]
//   (THE TWO MORE GIFTS PASS: --vw / --vh — the same recording at another phone / the desktop width: --sizes pass's 390 · 430 · 1440 × 900)
import puppeteer from './kit/puppeteer.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const BASE = opt('base', 'http://localhost:5173'), OUT = opt('out', './cast'), MS = Number(opt('ms', 1700)), DSF = Number(opt('dsf', 1)), VW = Number(opt('vw', 402)), VH = Number(opt('vh', 874));   // (THE TWO GIFTS PASS: --dsf 2 + a long --ms = a card's RECORDING at phone sharpness)
const IDS = opt('ids', 'card-gift-buzzed,card-sg-ghostship,card-aurora,card-gift-goldenboot').split(','), LOOKS = opt('looks', 'night,day').split(',');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', ...(DSF > 1 ? [`--force-device-scale-factor=${DSF}`] : [])] });
for (const look of LOOKS) for (const id of IDS) for (const kind of ['slim', 'full']) {
  const p = await b.newPage(), cdp = await p.target().createCDPSession();
  await p.setViewport({ width: VW, height: VH, deviceScaleFactor: DSF });
  await p.goto(`${BASE}/tests/integration/card-open-preview.html?labmarks=all&look=${look}`, { waitUntil: 'networkidle0', timeout: 90000 });
  await p.waitForFunction('document.body.dataset.ready', { timeout: 60000 });
  const dir = `${OUT}/${id}-${kind}-${look}`; mkdirSync(dir, { recursive: true });
  const frames = [];
  cdp.on('Page.screencastFrame', f => { frames.push({ t: f.metadata.timestamp * 1000, d: f.data }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 1, maxWidth: VW * DSF, maxHeight: VH * DSF });   // (the frames at the device's pixels)
  await sleep(200);
  const t0 = await p.evaluate((kind, id) => { const t = Date.now(); if (kind === 'slim') window.__list([id]); else window.__open(id); return t; }, kind, id);
  await sleep(MS);
  await cdp.send('Page.stopScreencast');
  const box = await p.evaluate(kind => { const e = kind === 'slim' ? document.querySelector('#app .vl-strip') : document.querySelector('.vl-full .vl-fc'); const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, on: e.classList.contains('fx-on') }; }, kind);
  const fr = frames.filter(f => f.t >= t0 - 20);
  fr.forEach(f => writeFileSync(`${dir}/${String(Math.max(0, Math.round(f.t - t0))).padStart(5, '0')}.jpg`, Buffer.from(f.d, 'base64')));
  writeFileSync(`${dir}/box.json`, JSON.stringify(box));
  console.log(`${id} ${kind} ${look}: ${fr.length} painted frames · live ${box.on}`);
  await p.close();
}
await b.close();
