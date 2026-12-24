// LIGHTS OUT P8 — THE BRUTE IN THE REAL GAME (docs/lightsout.md "THE BRUTE's RIG"): the lab's local run at 390 × 844 @3, caught ON a frame — a walk, the warning at
// 30 % and at 95 %, the blast's first frames, the kick, the fall — and that frame saved whole + cut out round the brute at its true 3 px a point.
//   node tests/integration/lightsout-p8-shots.mjs "<chromium>" --out=<dir> [--glb=<a brute.glb to play with>] [--looks=day,night] [--waves=5] [--sky=0|1]
//        [--only=charge-30,blast,…] [--q=<more lab switches>] [--tag=<name>] [--wait=<s a look>]
//   --turns=<n>  THE AIM, measured instead of pictured: n real wind-ups (this phone + its bots played by the bot brain, so the targets run) — how far the barrel is off its line at 0.1 … 0.95 s
//   --away       every brute is turned with its BACK to its target until its warning starts (the worst turn there is; both for --turns and for the pictures)
//   wave 9 = the last one with brutes before the overlord's (`arena` = a brute in the picture · `charge-60`)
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
const AWAY = argv.includes('--away') ? "for (let i = 0; i < S.aon.length; i++) if (S.aon[i] && S.akd[i] === 2 && S.ast[i] !== 2 && !(S.ast[i] === 4 && S.acd[i] === 20) && S.atg[i] >= 0) v.face(i, Math.atan2(S.tx[S.atg[i]] - S.ax[i], S.ty[S.atg[i]] - S.ay[i]) + 3.14159 - 0.9 + (i % 7) * 0.3);" : '';
const TURNS = Number(arg('turns', '0'));
// (THE AIM, measured: every brute's every warning, frame by frame as DRAWN: the barrel's ground direction against the way to the red circle's middle — and both as they look on the screen)
const METER = `(() => {
  const raf = window.requestAnimationFrame.bind(window), live = new Map(), out = window.__turns = [], deg = (ax, ay, bx, by) => Math.abs(Math.atan2(ax * by - ay * bx, ax * bx + ay * by)) * 57.2958;
  const look = () => {
    const lo = window.__lo, v = lo && lo.view, S = lo && lo.net && lo.net.L && lo.net.L.P; if (!v || !v.brute || !S) return;
    ${AWAY}
    for (let i = 0; i < S.aon.length; i++) {
      const b = S.aon[i] && S.akd[i] === 2 ? v.brute(S, i) : null, on = b && b.st === 2, r = live.get(i);
      if (!on) { if (r) { if (b && b.st === 4 && r.f.length > 20) out.push(r); live.delete(i); } continue; }
      const m = b.mouth, now = performance.now(); let w = r; if (!w) live.set(i, w = { t0: now, f: [], x0: b.spot[0], z0: b.spot[1] });
      w.x1 = b.spot[0]; w.z1 = b.spot[1]; w.far = Math.hypot(b.spot[0] - b.at[0], b.spot[1] - b.at[1]); w.at = b.at;
      w.f.push([(now - w.t0) / 1000, deg(b.dir[0], b.dir[2], b.spot[0] - m[0], b.spot[1] - m[2]), deg(b.tipAt[0] - b.mouthAt[0], b.tipAt[1] - b.mouthAt[1], b.spotAt[0] - b.mouthAt[0], b.spotAt[1] - b.mouthAt[1]), b.on, Math.hypot(b.glow[0] - m[0], b.glow[1] - m[1], b.glow[2] - m[2]), Math.hypot(b.glowAt[0] - b.mouthAt[0], b.glowAt[1] - b.mouthAt[1]), b.off0, b.pitch, b.inside]);
    }
  };
  window.requestAnimationFrame = cb => raf(t => { cb(t); look(); });
})();`;
const HOOK = TURNS ? METER : `(() => {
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
    if (v && v.brute && S) { ${AWAY} }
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
  if (TURNS) {
    const all = [], waves = arg('waves', '9').split(',');
    for (let k = 0; all.length < TURNS && k < 12; k++) {
      const p = await b.newPage(); p.on('pageerror', e => { bad++; console.log('PAGE ERROR', e.message); });
      await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true }); await p.evaluateOnNewDocument(HOOK);
      await p.goto(`${BASE}/lightsout-lab?local=1&run=1&god=1&wave=${waves[k % waves.length]}&seed=${3 + k}&gun=0&look=day&tier=0&hud=0&auto=1&bots=${k % 3}${arg('q') ? `&${arg('q')}` : ''}`, { waitUntil: 'domcontentloaded' });
      await p.waitForFunction((n, s) => { window.__t1 = window.__t1 || performance.now(); return window.__turns.length >= n || performance.now() - window.__t1 > s * 1000; }, { timeout: 200000, polling: 500 }, Math.ceil(TURNS / 4), Number(arg('wait', '60')));
      all.push(...await p.evaluate(() => window.__turns)); await p.close(); console.log(`run ${k + 1} (wave ${waves[k % waves.length]}): ${all.length} wind-ups so far`);
    }
    const med = a => [...a].sort((x, y) => x - y)[a.length >> 1], f1 = v => (Math.round(v * 10) / 10).toFixed(1), at = (w, t) => w.f.reduce((q, x) => (Math.abs(x[0] - t) < Math.abs(q[0] - t) ? x : q)), turn = w => w.f[0][6];
    console.log(`${all.length} wind-ups · the target ran ${f1(med(all.map(w => Math.hypot(w.x1 - w.x0, w.z1 - w.z0))))} m (median) while it was followed · ${f1(Math.min(...all.map(w => w.far)))} – ${f1(Math.max(...all.map(w => w.far)))} m away · the turn each had to make: median ${f1(med(all.map(turn)))}°, worst ${f1(Math.max(...all.map(turn)))}°, ${all.filter(w => turn(w) > 60).length} over 60°, ${all.filter(w => turn(w) > 120).length} over 120°`);
    const q = [0, 1, 2, 3].map(s => all.filter(w => { const d = Math.atan2(w.x1 - w.at[0], w.z1 - w.at[1]) * 57.2958 + 180; return Math.floor(d / 90.001) === s; }).length); console.log(`  they aimed: away-left ${q[0]} · this way-left ${q[1]} · this way-right ${q[2]} · away-right ${q[3]}`);
    for (const t of [0, 0.1, 0.2, 0.3, 0.5, 0.95]) { const s = all.map(w => at(w, t)).filter(x => Math.abs(x[0] - t) < 0.03); console.log(`  ${t.toFixed(2)} s (${s.length}${s.length < all.length ? `, ${all.length - s.length} had no frame within 0.03 s: the page stood still` : ''}): the barrel off its line on the ground ${f1(med(s.map(x => x[1])))}° median, ${f1(Math.max(...s.map(x => x[1])))}° worst · on the screen ${f1(med(s.map(x => x[2])))}° / ${f1(Math.max(...s.map(x => x[2])))}° · the line's strength ${f1(med(s.map(x => x[3])) * 100)} % (least ${f1(Math.min(...s.map(x => x[3])) * 100)} %)`); }
    const last = all.map(w => at(w, 0.95)); console.log(`  the barrel's tilt at 0.95 s: ${f1(med(last.map(x => x[7])))}° median, ${f1(Math.min(...last.map(x => x[7])))}° … ${f1(Math.max(...last.map(x => x[7])))}° · the line's end on the screen, from the red circle's middle: ${(med(last.map(x => x[8])) * 100).toFixed(0)} % of its radius median, ${(Math.max(...last.map(x => x[8])) * 100).toFixed(0)} % worst`);
    const lit = all.flatMap(w => w.f.filter(x => x[3] >= 0.5)), gl = all.flatMap(w => w.f);
    console.log(`  whenever the line stands at half its strength or more: ${f1(Math.max(...lit.map(x => x[1])))}° worst on the ground, ${f1(Math.max(...lit.map(x => x[2])))}° on the screen · the glow from the bore's middle: ${(med(gl.map(x => x[4])) * 100).toFixed(1)} cm median, ${(Math.max(...gl.map(x => x[4])) * 100).toFixed(1)} cm worst = ${Math.max(...gl.map(x => x[5])).toFixed(1)} px worst on the phone`);
    writeFileSync(join(OUT, 'turns.json'), JSON.stringify(all)); throw Object.assign(new Error('measured'), { done: true });
  }
  const tool = await b.newPage();
  for (const look of arg('looks', 'day,night').split(',')) for (const wave of arg('waves', '5').split(',')) {
    const p = await b.newPage(); p.on('pageerror', e => { bad++; console.log('PAGE ERROR', e.message); });
    p.on('console', m => { if (m.type() === 'error' && !/404|favicon|firebase|net::/i.test(m.text())) console.log('console:', m.text()); });
    await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    await p.evaluateOnNewDocument(HOOK);
    await p.goto(`${BASE}/lightsout-lab?local=1&run=1&god=1&wave=${wave}&seed=${arg('seed', '3')}&gun=0&look=${look}&sky=${arg('sky', '0')}&tier=2&hud=0${arg('q') ? `&${arg('q')}` : ''}`, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction('window.__lo && window.__lo.view && window.__lo.view.kind === "3d" && window.__lo.net && window.__lo.net.L && window.__lo.net.L.S.wave >= 1', { timeout: 60000 });
    const wants = Object.entries(MOMENTS).filter(([n]) => (ONLY.length ? ONLY.some(k => n.startsWith(k)) : wave === '5' || (wave !== '10' && (n === 'arena' || n === 'charge-60'))))
      .map(([name, on]) => (on.startsWith('FALL') ? { name, fall: on.split(' ').slice(1).map(Number) } : { name, on }));
    if (wave !== '5' && !AWAY) wants.push(...[6, 14, 24].map(at => ({ name: `arena-${at}s`, at })));   // (another wave may have no brute at all — 10 = the overlord's: the whole arena at three times)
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
} catch (e) { if (!e.done) throw e; } finally { await b.close(); srv.close(); }
if (misses.length) console.log(`missed: ${misses.join(' · ')}`);
console.log(bad ? `RED: ${bad} page errors` : 'done'); process.exit(bad || misses.length ? 1 : 0);
