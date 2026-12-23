// LIGHTS OUT P8 — THE BRUTE IN THE REAL GAME (docs/lightsout.md "THE BRUTE's RIG"): the lab's local run at 390 × 844 @3, caught ON a frame — a walk, the warning at
// 30 % and at 95 %, the blast's first frames, the kick, the fall — and that frame saved whole + cut out round the brute at its true 3 px a point.
//   node tests/integration/lightsout-p8-shots.mjs "<chromium>" --out=<dir> [--glb=<a brute.glb to play with>] [--looks=day,night] [--waves=5] [--sky=0|1]
//        [--only=charge-30,blast,…] [--q=<more lab switches>] [--tag=<name>] [--wait=<s a look>]
//   wave 5 = brutes · wave 10 = the overlord (`arena` is the one to look at)
// It serves the checkout itself on a free port and stops it at the end; no emulator, no database: `?local=1`.
import puppeteer from './kit/puppeteer.mjs';
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url)), argv = process.argv.slice(2), arg = (k, d = '') => (argv.find(a => a.startsWith(`--${k}=`)) || `--${k}=${d}`).slice(k.length + 3);
const OUT = resolve(arg('out', join(ROOT, 'shots-p8'))), GLB = arg('glb'), ONLY = arg('only').split(',').filter(Boolean), TAG = arg('tag') ? `${arg('tag')}-` : '';
mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
const srv = createServer((q, r) => {
  let u = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (u === '/lightsout-lab') u = '/lightsout-lab.html';
  const f = GLB && u === '/assets/lightsout/models/brute.glb' ? resolve(GLB) : normalize(join(ROOT, u));
  if (!existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404).end(); return; }
  r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(readFileSync(f));
});
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const BASE = `http://localhost:${srv.address().port}`;

// THE MOMENTS: `on(b)` = this brute (view3d.js#brute) is at it now; f = how far the warning is, age = seconds since the blast · `fall` = a falling body `t` s in
const MOMENTS = {
  walk: 'b.st === 1 && b.speed > 0 && b.clip === "walk" && b.seen > 0.8',
  'charge-30': 'b.st === 2 && b.f >= 0.28 && b.f < 0.42', 'charge-60': 'b.st === 2 && b.f >= 0.58 && b.f < 0.7', 'charge-95': 'b.st === 2 && b.f >= 0.92',
  'blast-1': 'b.shot && b.age < 0.05', 'blast-2': 'b.shot && b.age >= 0.075 && b.age < 0.12', kick: 'b.shot && b.age >= 0.2 && b.age < 0.3',
  'fall-1': 'FALL 0.2 0.4', 'fall-2': 'FALL 0.6 0.8', 'fall-3': 'FALL 0.88 0.98', arena: 'b.seen > 2',
};
const HOOK = `(() => {
  // (the page's frames go through here: right after one is drawn every moment still wanted is looked for, and the canvas is copied THEN — the run is never stopped, so a fall is one fall)
  const raf = window.requestAnimationFrame.bind(window); let wants = [], seen = new Map(), busy = false;
  const out = window.__shot = { got: {}, left: () => wants.length, want(list) { out.t0 = performance.now(); wants = list.map(m => ({ ...m, on: m.on ? new Function('b', 'return ' + m.on) : null })); } };
  const take = (m, g) => {
    wants = wants.filter(x => x !== m); busy = true;
    const c = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
    c.toBlob(b => { const r = new FileReader(); r.onload = () => { out.got[m.name] = { ...g, png: r.result }; }; r.readAsDataURL(b); }, 'image/png'); busy = false;
  };
  const look = () => {
    const lo = window.__lo, v = lo && lo.view, S = lo && lo.net && lo.net.L && lo.net.L.P;
    if (!wants.length || busy || !v || !v.brute || !S) return;
    const timed = wants.find(x => x.at && performance.now() - out.t0 >= x.at * 1000); if (timed) return take(timed, { timed: timed.at, screen: [195, 380] });
    const [w, h] = v.size(), inside = p => p[0] > 50 && p[0] < w - 50 && p[1] > 150 && p[1] < h - 150;
    for (const f of v.falls()) if (f && inside(f.screen)) { const m = wants.find(x => x.fall && f.t >= x.fall[0] && f.t < x.fall[1]); if (m) return take(m, f); }
    for (let i = 0; i < S.aon.length; i++) {
      if (!S.aon[i] || S.akd[i] !== 2) continue;
      const b = v.brute(S, i); if (!b) continue;
      const k = i + ':' + S.asr[i]; if (!seen.has(k)) seen.set(k, performance.now());
      b.seen = (performance.now() - seen.get(k)) / 1000; b.f = b.st === 2 ? 1 - b.atm / 20 : 0; b.shot = b.st === 4 && S.acd[i] === 20; b.age = (30 - b.atm) / 20; b.speed = Math.hypot(S.avx[i], S.avy[i]);
      if (b.st === 0 || !inside(b.screen)) continue;
      const m = wants.find(x => x.on && x.on(b)); if (m) return take(m, b);
    }
  };
  window.requestAnimationFrame = cb => raf(t => { cb(t); look(); });
})();`;

const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 600000, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
let bad = 0; const misses = [];
try {
  const tool = await b.newPage();
  for (const look of arg('looks', 'day,night').split(',')) for (const wave of arg('waves', '5').split(',')) {
    const p = await b.newPage(); p.on('pageerror', e => { bad++; console.log('PAGE ERROR', e.message); });
    p.on('console', m => { if (m.type() === 'error' && !/404|favicon|firebase|net::/i.test(m.text())) console.log('console:', m.text()); });
    await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    await p.evaluateOnNewDocument(HOOK);
    await p.goto(`${BASE}/lightsout-lab?local=1&run=1&god=1&wave=${wave}&seed=${arg('seed', '3')}&gun=0&look=${look}&sky=${arg('sky', '0')}&tier=2&hud=0${arg('q') ? `&${arg('q')}` : ''}`, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction('window.__lo && window.__lo.view && window.__lo.view.kind === "3d" && window.__lo.net && window.__lo.net.L && window.__lo.net.L.S.wave >= 1', { timeout: 60000 });
    const wants = Object.entries(MOMENTS).filter(([n]) => (ONLY.length ? ONLY.some(k => n.startsWith(k)) : wave === '5'))
      .map(([name, on]) => (on.startsWith('FALL') ? { name, fall: on.split(' ').slice(1).map(Number) } : { name, on }));
    if (wave !== '5') wants.push(...[6, 14, 24].map(at => ({ name: `arena-${at}s`, at })));   // (another wave may have no brute at all — 10 = the overlord's: the whole arena at three times)
    await p.evaluate(w => window.__shot.want(w), wants);
    await p.waitForFunction(n => Object.keys(window.__shot.got).length >= n, { timeout: Number(arg('wait', '100')) * 1000, polling: 200 }, wants.length).catch(() => {});
    for (const { name, fall } of wants) {
      const g = await p.evaluate(n => window.__shot.got[n] || null, name), file = join(OUT, `${TAG}${look}-w${wave}-${name}`);
      if (!g) { misses.push(`${look} wave ${wave}: ${name}`); continue; }
      writeFileSync(`${file}.png`, Buffer.from(g.png.split(',')[1], 'base64'));
      const cx = Math.max(0, Math.min(390 - 220, g.screen[0] - 110)), cy = Math.max(0, Math.min(844 - 240, g.screen[1] - 120));
      const cut = await tool.evaluate(async (src, x, y, cw, ch) => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = cw; c.height = ch; c.getContext('2d').drawImage(i, -x, -y); return c.toDataURL('image/png'); }, g.png, Math.round(cx * 3), Math.round(cy * 3), 660, 720);
      writeFileSync(`${file}-crop.png`, Buffer.from(cut.split(',')[1], 'base64'));
      const n = v => Math.round(v * 100) / 100;
      console.log(`${look} wave ${wave} ${name}: ${g.timed ? `at ${g.timed} s` : fall ? `t ${n(g.t)} s` : `clip ${g.clip} · charge ${n(g.charge)} · the mouth ${g.mouth.map(n)} · the barrel ${g.dir.map(n)} · its line passes the spot by ${n(g.miss)} m`}`);
    }
    await p.close();
  }
} finally { await b.close(); srv.close(); }
if (misses.length) console.log(`missed: ${misses.join(' · ')}`);
console.log(bad ? `RED: ${bad} page errors` : 'done'); process.exit(bad || misses.length ? 1 : 0);
