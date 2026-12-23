// LIGHTS OUT P8 — THE BRUTE's SHOTS (docs/lightsout.md "THE BRUTE's RIG"): the packed brute alone through the game's own reader + material
// (lightsout-brute.html), each picture beside THE TARGET (the delivery's brute-beauty.png) and the mesh as it was made from the same camera.
//   node tests/integration/lightsout-brute.mjs "<chromium>" --out=<dir> [--glb=<path under the repo>] [--only=face,aim-front,…] [--sheet] [--strips]
// It starts its OWN static server on a free port (nothing else is needed) and stops it at the end.
import puppeteer from './kit/puppeteer.mjs';
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const argv = process.argv.slice(2), arg = (k, d = '') => (argv.find(a => a.startsWith(`--${k}=`)) || `--${k}=${d}`).slice(k.length + 3);
const OUT = resolve(arg('out', join(ROOT, 'shots-brute'))), GLB = arg('glb', 'assets/lightsout/models/brute.glb'), ONLY = arg('only').split(',').filter(Boolean);
const BEAUTY = arg('beauty', 'C:/Users/benja/Downloads/grok/last-call/bosses/models/brute-beauty.png');
mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json' };
const srv = createServer((q, r) => {
  const u = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  const f = u === '/__beauty.png' ? BEAUTY : u === '/__glb' ? resolve(ROOT, GLB) : normalize(join(ROOT, u));
  if (!existsSync(f)) { r.writeHead(404).end(); return; }
  r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(readFileSync(f));
});
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const BASE = `http://127.0.0.1:${srv.address().port}`;

// THE CAMERAS. `beauty` = the crop of brute-beauty.png [x, y, w, h] each stands beside; front + 3/4 are fitted to the picture's own two cameras.
const FRONT = { yaw: 0, pitch: 5, dist: 5.3, fov: 30, at: [0.0, 1.3, 0], w: 900, h: 1200 }, TQ = { yaw: 40, pitch: 5, dist: 5.4, fov: 30, at: [0, 1.34, 0], w: 900, h: 1200 };
const CROP_F = [0, 0, 900, 1200], CROP_Q = [908, 0, 900, 1200], FACE_F = [330, 30, 300, 330], FACE_Q = [1190, 70, 300, 330];
const SHOTS = {
  'rest-front': [{ ...FRONT, clip: 'rest' }, CROP_F], 'rest-34': [{ ...TQ, clip: 'rest' }, CROP_Q],
  'face-rest': [{ yaw: 0, pitch: 5, dist: 1.75, fov: 30, at: [0, 2.15, 0.1], w: 900, h: 990, clip: 'rest' }, FACE_F],
  'face-aim': [{ yaw: 0, pitch: 5, dist: 1.75, fov: 30, at: [0, 2.15, 0.1], w: 900, h: 990, clip: 'aim', k: 0.999, track: 'head' }, FACE_F],
  'face-aim-34': [{ yaw: 40, pitch: 5, dist: 1.75, fov: 30, at: [0, 2.15, 0.1], w: 900, h: 990, clip: 'aim', k: 0.999, track: 'head' }, FACE_Q],
  'aim-front': [{ ...FRONT, clip: 'aim', k: 0.999 }, CROP_F], 'aim-34': [{ ...TQ, clip: 'aim', k: 0.999 }, CROP_Q],
  'aim-side': [{ ...TQ, yaw: -80, clip: 'aim', k: 0.999 }, CROP_Q], 'aim-back': [{ ...TQ, yaw: 165, clip: 'aim', k: 0.999 }, CROP_Q],
  ...Object.fromEntries([0, 0.145, 0.5].map((k, i) => [`fire-${i + 1}`, [{ ...TQ, yaw: 60, clip: 'fire', k }, CROP_Q]])),
  ...Object.fromEntries([0, 0.25, 0.5, 0.75].map((k, i) => [`walk-${i + 1}`, [{ ...TQ, clip: 'walk', k }, CROP_Q]])),
  ...Object.fromEntries([0, 0.25, 0.5, 0.75].map((k, i) => [`walk-front-${i + 1}`, [{ ...FRONT, clip: 'walk', k }, CROP_F]])),
  ...Object.fromEntries([0.2, 0.45, 0.999].map((k, i) => [`death-${i + 1}`, [{ ...TQ, dist: 8, clip: 'death', k }, CROP_Q]])),
};
// THE GAME's OWN CAMERA (50° tilt, 30° field of view): the brute at its real size on a 390 × 844 @3 phone — a 170 × 190 pt cut-out, at 3 px a point
const GAMECAM = { pitch: 50, fov: 30 * 190 / 844, dist: 22.6, at: [0, 1.0, 0], w: 170, h: 190, dpr: 3 };
for (const look of ['day', 'night']) for (const [n, clip, k, yaw] of [['walk-a', 'walk', 0.1, 0], ['walk-b', 'walk', 0.6, -50], ['aim', 'aim', 0.999, 0], ['aim-b', 'aim', 0.999, -60], ['aim-c', 'aim', 0.999, 110], ['fire', 'fire', 0.15, -60], ['death', 'death', 0.6, -30]]) SHOTS[`game-${look}-${n}`] = [{ ...GAMECAM, clip, k, yaw: 0, turn: -yaw, light: look }, null];

// THE FILM STRIPS (`--strips`): a clip in ten even frames at the game's own camera, one row a look — what moves, how far, when
const STRIPS = argv.includes('--strips') ? ['day', 'night'].flatMap(look => ['walk', 'aim', 'fire', 'death'].map(clip => [`strip-${look}-${clip}`, Array.from({ length: 10 }, (_, i) => ({ ...GAMECAM, w: 210, fov: 30 * 190 / 844, clip, k: Math.min(0.999, clip === 'walk' ? i / 10 : i / 9), yaw: 0, turn: 40, light: look }))])) : [];

const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 600000, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist'] });
let bad = 0;
try {
  const p = await b.newPage(); p.on('pageerror', e => { bad++; console.log('PAGE ERROR', e.message); }); p.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.location().url || '')) console.log('console:', m.text()); });
  await p.goto(`${BASE}/tests/integration/lightsout-brute.html?glb=/__glb`, { waitUntil: 'load' });
  await p.waitForFunction('globalThis.__ready === true', { timeout: 60000 });
  console.log('model', JSON.stringify(await p.evaluate('globalThis.__model')));
  const sheet = await b.newPage();
  await sheet.goto(`${BASE}/tests/integration/lightsout-brute.html?blank`, { waitUntil: 'domcontentloaded' }).catch(() => {});
  /** pictures side by side, each scaled to one height, a label under each → a PNG */
  const row = async (file, pics, H = 900) => {
    const url = await p.evaluate(async (pics, H) => {
      const im = await Promise.all(pics.map(async q => { const i = new Image(); i.src = q.src; await i.decode(); return i; }));
      const cut = pics.map((q, i) => q.crop || [0, 0, im[i].naturalWidth, im[i].naturalHeight]), W = cut.map(c => Math.round(c[2] * H / c[3]));
      const c = document.createElement('canvas'); c.width = W.reduce((a, x) => a + x + 8, -8); c.height = H + 34; const g = c.getContext('2d');
      g.fillStyle = '#111'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.font = '600 20px sans-serif';
      let x = 0; im.forEach((m, i) => { g.drawImage(m, ...cut[i], x, 0, W[i], H); g.fillStyle = '#ddd'; g.fillText(pics[i].label, x + 10, H + 24); x += W[i] + 8; });
      return c.toDataURL('image/png');
    }, pics, H);
    writeFileSync(join(OUT, file), Buffer.from(url.split(',')[1], 'base64'));
  };
  const hasBeauty = existsSync(BEAUTY), clips = await p.evaluate('Object.keys(globalThis.__model.clips)');
  for (const [name, [o, crop]] of Object.entries(SHOTS)) {
    if (ONLY.length && !ONLY.some(k => name.startsWith(k))) continue;
    if (o.clip !== 'rest' && !clips.includes(o.clip)) { console.log(`skip ${name}: no clip "${o.clip}"`); continue; }
    const src = await p.evaluate(o => globalThis.__shot(o), o);
    if (!crop) { writeFileSync(join(OUT, `${name}.png`), Buffer.from(src.split(',')[1], 'base64')); console.log('shot', name); continue; }
    const pics = [];
    if (hasBeauty) pics.push({ src: `${BASE}/__beauty.png`, crop, label: 'THE TARGET (brute-beauty.png)' });
    if (o.clip !== 'rest') pics.push({ src: await p.evaluate(o => globalThis.__shot(o), { ...o, clip: 'rest' }), label: 'the mesh as made, this camera' });
    pics.push({ src, label: name });
    await row(`${name}.png`, pics); console.log('shot', name);
  }
  for (const [name, frames] of STRIPS) {
    if ((ONLY.length && !ONLY.some(k => name.startsWith(k))) || !clips.includes(frames[0].clip)) continue;
    const pics = [];
    for (const o of frames) pics.push({ src: await p.evaluate(o => globalThis.__shot(o), o), label: `${Math.round(o.k * 100)} %` });
    await row(`${name}.png`, pics, 400); console.log('shot', name);
  }
  if (argv.includes('--sheet')) for (const look of ['day', 'night']) {
    const names = Object.keys(SHOTS).filter(n => n.startsWith(`game-${look}`) && existsSync(join(OUT, `${n}.png`)));
    await row(`game-${look}-sheet.png`, names.map(n => ({ src: `data:image/png;base64,${readFileSync(join(OUT, `${n}.png`)).toString('base64')}`, label: n.slice(6 + look.length) })), 570);
  }
} finally { await b.close(); srv.close(); }
console.log(bad ? `RED: ${bad} page errors` : 'done'); process.exit(bad ? 1 : 0);
