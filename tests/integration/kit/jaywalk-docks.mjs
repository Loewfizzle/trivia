// JAYWALK — THE DOCKS HITCH (the anti-cheat pass, Nov 28 — the owner's meter showed ONE ~110–150 ms frame as a later run reached THE DOCKS,
// lane 50 — the first area set): `jaywalk-lab.mjs --docks[=reps:rate]` [--webkit] [--tag before|after]. A FRESH browser a run (the GPU
// process keeps linked programs); the bot from lane 0 (no restart — the FIRST crossing is the one that counts); every frame's interval with
// the lane the kid had reached then, every GL link / upload and the lab's own per-frame JS. Per run: the WORST frame between lanes 40 and 60,
// where it fell, and what came with it (links · uploads · JS). A run whose kid fell before lane 60 is thrown away and played again.
// WebKit on the Beelink draws in software (~21 fps): its frame times are its own baseline — compare its worst to its median.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';

export const DOCKS_SCENES = { night: '&tod=night&weather=clear', noon: '&tod=noon&weather=clear' };
const spy = () => {
  const S = window.__dk = { on: performance.now() || 1, fr: [], gl: [] };
  const P = (window.WebGL2RenderingContext || function () {}).prototype;
  const wrap = (name, size) => { const f = P[name]; if (!f) return; P[name] = function (...a) { const t = performance.now(), r = f.apply(this, a), d = performance.now() - t; S.gl.push([name, Math.round(t - S.on), +d.toFixed(2), size ? size(a) : 0]); return r; }; };
  wrap('linkProgram'); wrap('compileShader');
  wrap('bufferData', a => (typeof a[1] === 'number' ? a[1] : a[1] ? a[1].byteLength : 0));
  wrap('bufferSubData', a => (a[2] && a[2].byteLength ? a[2].byteLength : 0));
  for (const n of ['texImage2D', 'texSubImage2D', 'texStorage2D']) wrap(n, a => { const v = a[a.length - 1]; return v && v.byteLength ? v.byteLength : v && v.width ? v.width * v.height * 4 : 0; });
  let l = 0;
  const loop = t => { if (l) { let y = -1; try { const J = window.__jwLab; y = J && J.raw ? J.raw().run.best : -1; } catch { y = -1; } S.fr.push([Math.round(t - S.on), +(t - l).toFixed(1), y]); } l = t; requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
};

async function onePage({ launch, base, sq, rate, sleep, waitFor }) {
  const { br, p, throttle } = await launch();
  try {
    await (p.addInitScript ? p.addInitScript(spy) : p.evaluateOnNewDocument(spy));
    if (throttle) await throttle(rate);
    await p.goto(`${base}/jaywalk-lab?emu&preview=1&seed=perfseed7&zoom=8&angle=straight&cv=2${sq}`, { waitUntil: 'load' });
    await waitFor(p, "!!window.__jwLab && !!document.querySelector('canvas.jw-canvas')", 30000);
    await p.evaluate(() => window.__jwLab.ready);
    await sleep(1500);
    await p.evaluate(() => { const J = window.__jwLab; window.__dk.go = performance.now() - window.__dk.on; J.bot(true); });
    const t0 = Date.now();
    for (;;) {
      const s = await p.evaluate(() => { const r = window.__jwLab.raw().run; return { y: r.best, over: r.st === 'out' || r.st === 'taken' }; });
      if (s.y >= 62 || s.over || Date.now() - t0 > 240000) { if (s.y < 62) return { lost: s.y }; break; }
      await sleep(250);
    }
    const r = await p.evaluate(() => {
      const F = window.__dk, J = window.__jwLab, fr = J.frames(), co = J.cost(), now = performance.now() - F.on, js = [];
      let t = now; for (let i = fr.length - 1; i >= 0; i--) { js.push([Math.round(t), co[i]]); t -= fr[i]; }
      return { fr: F.fr.filter(x => x[0] > F.go), gl: F.gl.filter(x => x[1] > F.go), js };
    });
    return r;
  } finally { await br.close(); }
}

export async function docksRun({ what = '', out, tag = 'after', chromium, webkit = false, sleep, waitFor, errs = [] }) {
  const [r0, r1] = String(what || '').split(':'), reps = Number(r0) || 3, rate = Number(r1) || 4;
  const base = process.env.E2E_BASE || 'http://localhost:5173';
  const { guardUrl } = await import('./live-guard.mjs'); guardUrl(`${base}/jaywalk-lab`, 'jaywalk-lab');
  let launch;
  if (webkit) {
    const { webkit: W } = await import(pathToFileURL(process.env.WK_PLAYWRIGHT || join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs')).href);
    launch = async () => { const br = await W.launch(); const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block' }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.message || e))); return { br, p, throttle: null }; };
  } else {
    const { default: pptr } = await import('./puppeteer.mjs');
    launch = async () => {
      const br = await pptr.launch({ executablePath: chromium, headless: true, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist'] });
      const p = await br.newPage(); p.on('pageerror', e => errs.push(String(e.message || e)));
      await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
      return { br, p, throttle: async n => { const c = await p.createCDPSession(); await c.send('Emulation.setCPUThrottlingRate', { rate: n }); } };
    };
  }
  const eng = webkit ? 'webkit' : `chromium ${rate}×`, rows = [], md = [`# THE DOCKS HITCH — ${eng}, ${reps} fresh browsers a scene, tag ${tag}`, '', '| scene | run | worst 40–60 | at lane | its JS ms | links ±1 frame | uploads KB ±1 frame | median 40–60 | worst 20–40 | frames > 40 ms in 40–60 |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |'];
  for (const [name, sq] of Object.entries(DOCKS_SCENES)) {
    for (let k = 0, tries = 0; k < reps && tries < reps * 3; tries++) {
      const r = await onePage({ launch, base, sq, rate, sleep, waitFor });
      if (r.lost != null) { console.log(`     DOCKS ${eng} ${name}: the kid fell at lane ${r.lost} — again`); continue; }
      k++;
      const band = (a, b) => r.fr.filter(x => x[2] >= a && x[2] < b);
      const B = band(40, 60), w = B.reduce((m, x) => (x[1] > m[1] ? x : m), [0, 0, 0]), pre = band(20, 40);
      const near = r.gl.filter(x => x[1] >= w[0] - w[1] - 20 && x[1] <= w[0] + 20);
      const js = r.js.reduce((m, x) => (Math.abs(x[0] - w[0]) < Math.abs(m[0] - w[0]) ? x : m), [1e12, 0]);
      const med = B.map(x => x[1]).sort((a, b) => a - b)[Math.floor(B.length / 2)] || 0;
      const row = { scene: name, run: k, worst: w[1], lane: w[2], js: js[1], links: near.filter(x => x[0] === 'linkProgram').length, kb: Math.round(near.reduce((a, x) => a + x[3], 0) / 1024), med, pre: Math.max(0, ...pre.map(x => x[1])), over40: B.filter(x => x[1] > 40).length };
      rows.push(row);
      md.push(`| ${name} | ${k} | **${row.worst.toFixed(0)} ms** | ${row.lane} | ${Number(row.js || 0).toFixed(1)} | ${row.links} | ${row.kb} | ${row.med.toFixed(1)} | ${row.pre.toFixed(0)} | ${row.over40} |`);
      console.log(`     DOCKS ${eng} ${name} run ${k}: worst ${row.worst.toFixed(0)} ms at lane ${row.lane} (JS ${Number(row.js || 0).toFixed(1)} ms, ${row.links} links, ${row.kb} KB up) · median ${row.med.toFixed(1)} · worst 20–40 ${row.pre.toFixed(0)} · ${row.over40} frames > 40 ms`);
      // (the frames round the gate — lanes 46–52 — each over 25 ms with its lane, for the cause)
      console.log(`        near the worst: ${near.filter(x => x[3] > 20000 || x[0] === 'linkProgram' || x[2] > 2).map(x => `${x[0]} ${Math.round(x[3] / 1024)} KB ${x[2]} ms @${x[1] - w[0]}`).join(' · ') || 'nothing big'}`);
      console.log(`        ${band(46, 53).filter(x => x[1] > 25).map(x => `${x[2]}:${x[1].toFixed(0)}`).join(' ') || 'no frame over 25 ms at 46–52'}`);
    }
  }
  const text = md.join('\n');
  console.log(text);
  if (out) { mkdirSync(join(out, 'docks'), { recursive: true }); writeFileSync(join(out, 'docks', `docks-${webkit ? 'webkit' : 'chromium'}-${tag}.md`), text + '\n'); }
  return rows;
}
