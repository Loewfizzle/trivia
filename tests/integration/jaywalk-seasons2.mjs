// JAYWALK SEASONS 2 (Nov 30) — the LOOK CHECKS on /jaywalk-lab (the game's own scene; the lab's bars hidden = the game's framing). The season clock forced
// (&date= · &clock= · &tod=), the kid put on a lane, the world held still → one PNG a scene.
//   node tests/integration/jaywalk-seasons2.mjs "<chromium>" <outDir> [--only=name,name] [--sizes=390x844,375x667] [--tag x] [--wide]      E2E_BASE
// A scene: { name, q (the lab's query), lane, x (column cells), t (the tick), wall (lanes behind the kid the blackout stands: 5 = a live run's leash) }
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
const BASE = process.env.E2E_BASE || 'http://localhost:5173', argv = process.argv.slice(2), OUT = argv[1];
const opt = k => { const a = argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : ''; };
const ONLY = opt('only').split(',').filter(Boolean), SIZES = (opt('sizes') || '390x844').split(',').map(s => s.split('x').map(Number)), TAG = opt('tag');
const sleep = ms => new Promise(r => setTimeout(r, ms));
mkdirSync(OUT, { recursive: true });
const two = (name, q, o = {}) => [{ name: `${name}-night`, q: `${q}&tod=night`, ...o }, { name: `${name}-day`, q: `${q}&tod=noon`, ...o }];
const SCENES = [
  ...two('plain', '&date=2026-07-15', { lane: 17 }),
  ...two('band', '&date=2026-07-15', { lane: 17, wall: 5 }),
  ...two('oct05', '&date=2026-10-05', { lane: 17 }),
  ...two('oct26', '&date=2026-10-26', { lane: 17 }),
  ...two('oct31', '&date=2026-10-31', { lane: 17 }),
  ...two('oct31-start', '&date=2026-10-31', { lane: 0 }),
  ...two('oct31-canal', '&date=2026-10-31', { lane: 278 }),
  ...two('oct31-docks', '&date=2026-10-31', { lane: 62 }),
  ...two('apr20', '&date=2027-04-20', { lane: 17 }),
  ...two('apr20-canal', '&date=2027-04-20', { lane: 278 }),
  ...two('may10', '&date=2027-05-10', { lane: 17 }),
  ...two('mar24', '&date=2027-03-24', { lane: 17 }),
  ...two('jul04', '&date=2027-07-04&clock=22:02', { lane: 17, wait: 6000 }),
  ...two('nov25', '&date=2026-11-25', { lane: 17 }),
];
const CSS = '.jw-bar, .jw-snd, .jw-seed, .jw-fps { display: none !important; }';
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 300000, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist'] });
let bad = 0;
for (const [w, h] of SIZES) for (const s of SCENES) {
  if (ONLY.length && !ONLY.some(o => s.name === o || s.name.startsWith(`${o}-`))) continue;
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  p.on('console', m => { if (m.type() === 'error' && /shader|THREE|WebGL/i.test(m.text())) errs.push(m.text().slice(0, 400)); });
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await p.goto(guardUrl(`${BASE}/jaywalk-lab?emu&preview=1&cv=2&seed=look3&tier=${opt('tier') || 2}&zoom=8&angle=straight${s.q}`, 'jaywalk-lab'), { waitUntil: 'load' });
  await p.addStyleTag({ content: CSS });
  await p.waitForFunction("!!window.__jwLab && !!document.querySelector('canvas.jw-canvas')", { timeout: 30000 });
  await p.evaluate(() => window.__jwLab.ready);
  await p.waitForFunction("(() => { const s = window.__jwLab.view.season(); return !s || !s.any || s.ready !== false; })()", { timeout: 15000 }).catch(() => {});
  await sleep(2500);
  await p.evaluate(o => { const J = window.__jwLab; J.restart('solo', 'look3'); J.warp(o.lane, { x: (o.x == null ? 4.5 : o.x) * 1000 }); J.setT(2400); J.freeze(true); if (o.wall != null) J.wallAt(o.wall); }, s);
  await sleep(s.wait || 2600);
  await p.screenshot({ path: join(OUT, `${s.name}-${w}${TAG ? `-${TAG}` : ''}.png`) });
  const i = await p.evaluate(() => { const v = window.__jwLab.view, n = v.info(); return { calls: n.calls, tris: n.tris, season: v.season() }; });
  console.log(`${s.name} ${w}x${h}: ${i.calls} calls · ${i.tris} tris · ${JSON.stringify(i.season)}${errs.length ? ` · ERRORS ${errs.join(' | ')}` : ''}`);
  if (errs.length) bad++;
  await ctx.close();
}
await b.close();
process.exit(bad ? 1 : 0);
