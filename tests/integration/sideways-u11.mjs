// SIDEWAYS U11 — THE TWO BUGS in a real browser (docs/sideways.md "U11"): each one shown on the code before, gone on this one.
//   node tests/integration/sideways-u11.mjs "<chromium>" [<shots folder>] [--only=flash,city,daily,watch] [--looks=night,day] [--base=http://localhost:5173]
//   flash   a fresh load on a FIXED clock (16.7 ms a frame): the title at frames 8, 14, 20, 30 — no crash piece, no NUCLEAR ring under TAP TO DRIVE
//   city    the graphics context lost + restored before the entrance bridge, on it, just past THE MOUTH, in the middle of the city's first stage, one stage on:
//           the city stands at once where it should, THE MOUTH plays once at most and never a second time
//   daily   a try picked up in the city's first stage (the stage's own adopt: what a reload does) · watch   a watcher who joins a rival there
// The page is the LOCAL server's (NEVER THE LIVE SITE).
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { TUNNEL_FROM } from '../../js/games/sideways/districts.js';

const argv = process.argv.slice(2).filter(a => !a.startsWith('--')), arg = (n, d) => { const a = process.argv.find(x => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : d; };
const OUT = argv[1] || '', BASE = arg('base', 'http://localhost:5173'), ONLY = arg('only', '').split(',').filter(Boolean), LOOKS = arg('looks', 'night,day').split(',');
const want = n => !ONLY.length || ONLY.includes(n);
if (OUT) mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 600000, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist'] });
const fails = []; let checks = 0;
const ok = (c, what) => { checks++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const waitFor = async (p, js, ms = 40000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* loading */ } await sleep(40); } return false; };
const READY = "!!window.__sw && !!window.__sw.view && window.__sw.state() !== 'load' && window.__sw.view.meter.calls > 0";
async function open(q, { page = 'sideways-lab', init = null, dpr = 2 } = {}) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: dpr, isMobile: true, hasTouch: true });
  if (init) await p.evaluateOnNewDocument(init);
  await p.goto(guardUrl(`${BASE}/${page}?${q}`, page), { waitUntil: 'load' });
  return { p, errs, close: () => ctx.close() };
}
const clean = (t, name) => ok(!t.errs.length, `${name}: no page error (${t.errs[0] || 'clean'})`);

if (want('flash')) {
  // the picture's clock + every frame's are ONE fixed step: the same frames on every machine. At each asked frame the title is drawn again with the fire's sprites' colour off: what differs IS the sprites
  const FIX = () => {
    const raf = window.requestAnimationFrame.bind(window), real = performance.now.bind(performance); let t = real(), n = 0;
    performance.now = () => t; window.__shots = {};
    const pend = [];
    window.requestAnimationFrame = cb => { pend.push(cb); return pend.length; };
    const count = () => {
      const s = window.__sw, v = s.view, gl = v.renderer.getContext(), i = v.info(), W = i.pxW, H = i.pxH, A = new Uint8Array(W * H * 4), B = new Uint8Array(W * H * 4), D = s.D, keep = D[8], M = [v.fx.sprites.material];
      D[8] = 0; for (const m of M) m.colorWrite = false; v.frame(D, true); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, B);
      for (const m of M) m.colorWrite = true; v.frame(D, true); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, A); D[8] = keep;
      const c = v.carRect(), cx = (c[0] + c[2]) / 2 * i.dpr, cy = H - (c[1] + c[3]) / 2 * i.dpr, far = 75 * i.dpr; let out = 0, all = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = (y * W + x) * 4; if (Math.abs(A[o] - B[o]) + Math.abs(A[o + 1] - B[o + 1]) + Math.abs(A[o + 2] - B[o + 2]) > 45) { all++; if (Math.hypot(x - cx, y - cy) > far) out++; } }
      return { out: Math.round(out / i.dpr / i.dpr), all: Math.round(all / i.dpr / i.dpr), drawn: v.fx.sprites.visible };
    };
    const step = () => {
      t += 1000 / 60; const l = pend.splice(0); for (const f of l) f(t);
      const s = window.__sw; if (s && s.state() === 'ready') { n++; if ([8, 14, 20, 30].includes(n)) { window.__shots[n] = count(); if (n === 8 || n === 20) window.__pic = { ...(window.__pic || {}), [n]: s.view.canvas.toDataURL('image/png') }; } if (n === 31) window.__done = true; }
      raf(step);
    };
    raf(step);
  };
  for (const look of LOOKS) {
    const t = await open(`seed=7&look=${look}`, { init: FIX });
    ok(await waitFor(t.p, 'window.__done === true', 60000), `FLASH ${look}: thirty frames of the title`);
    const r = await t.p.evaluate(() => window.__shots), worst = Math.max(...Object.values(r).map(x => x.out));
    ok(Object.keys(r).length === 4 && worst <= 40, `FLASH ${look}: nothing but the night's own embers (single dots, < 40 pixels in all; the crash pieces + the ring were 1100 … 6100) under TAP TO DRIVE — pixels of fire further than 75 pt from him: ${Object.entries(r).map(([k, v]) => `frame ${k} ${v.out} (${v.all} in all)`).join(' · ')}`);
    if (OUT) for (const [k, v] of Object.entries(await t.p.evaluate(() => window.__pic || {}))) writeFileSync(join(OUT, `flash-${look}-${k}.png`), Buffer.from(v.split(',')[1], 'base64'));
    clean(t, `FLASH ${look}`); await t.close();
  }
}

// ---- THE CITY: where the car is, what the city does, how often THE MOUTH played
const SEE = () => { const s = window.__sw, d = s.view.districtInfo(); return { idx: s.D[4], stage: s.D[9], at: d.tunnelAt, on: d.city.on, inside: d.inside, black: d.city.black, mouths: s.view.district[9], rain: d.rainK, blocks: d.city.n, missing: d.city.missing, run: s.state() }; };
/** the ghost's run is stepped here to sample `k` (no picture): the same log everywhere */
const LOSE = () => new Promise(res => { const s = window.__sw, n = s.gl().rebuilds, lc = s.view.renderer.getContext().getExtension('WEBGL_lose_context'); lc.loseContext(); setTimeout(() => { try { lc.restoreContext(); } catch { /* gone */ } }, 200); const f = () => (s.gl().rebuilds > n && !s.gl().lost ? requestAnimationFrame(() => requestAnimationFrame(() => res(true))) : setTimeout(f, 20)); f(); });
const inCity = (r, name) => ok(r.on === 1 && r.inside > 0.99 && r.blocks > 50 && r.missing === 0 && !(r.rain > 0) && r.black === 0, `${name}: the city stands — ${r.blocks} blocks, ${r.missing} missing, rain ${r.rain}, black ${r.black}`);
async function toRun(t) { await t.p.evaluate(() => { if (window.__sw.state() === 'ready') window.__sw.start(); }); return waitFor(t.p, "window.__sw.state() === 'run'"); }

if (want('city')) {
  for (const look of LOOKS) await Promise.all([['before the bridge', -260], ['on the bridge', -130], ['just past THE MOUTH', 60], ['in the middle of the first stage', 420]].map(async ([where, off]) => {
    const t = await open(`seed=7&look=${look}&bot=ace&from=${TUNNEL_FROM - 1}&speed=70`), name = `CITY ${look}, lost ${where}`;
    await waitFor(t.p, READY); await toRun(t);
    // (driven to `off` samples from the city's start)
    ok(await waitFor(t.p, `(() => { const s = window.__sw, a = s.view.districtInfo().tunnelAt; return a > 0 && s.D[4] >= a + (${off}); })()`, 90000), `${name}: he is there`);
    const was = await t.p.evaluate(SEE); await t.p.evaluate(LOSE);
    const now = await t.p.evaluate(SEE);
    ok(now.at === was.at, `${name}: the city's start is known again (sample ${now.at}, it was ${was.at})`);
    if (now.idx >= now.at + 40) { if (off > 0) inCity(now, name); }
    else if (off < 0) ok(now.on === 0 && now.mouths === 0 && now.rain > 0.9, `${name}: the storm still (rain ${now.rain})`);
    if (off > 0) ok(now.mouths === 0, `${name}: THE MOUTH does not play again at the rebuild (${now.mouths})`);
    if (OUT) await t.p.screenshot({ path: join(OUT, `city-${look}-${off}.png`) });
    // … and on, a good way into the next stage
    await waitFor(t.p, `(() => { const s = window.__sw; return s.D[9] > ${TUNNEL_FROM} || s.state() !== 'run'; })()`, 90000); await sleep(1200);
    const end = await t.p.evaluate(SEE), all = off < 0 ? 1 : 0;
    ok(end.mouths === all, `${name}: to stage ${end.stage + 1} THE MOUTH played ${end.mouths} time(s) in this view (${all} asked)`);
    if (end.run === 'run') { inCity(end, `${name}, one stage on`); if (off === 420) { await t.p.evaluate(LOSE); const x = await t.p.evaluate(SEE); inCity(x, `${name}, lost again at stage ${x.stage + 1}`); ok(x.mouths === 0, `${name}: … and no mouth there`); } }
    clean(t, name); await t.close();
  }));
}

if (want('daily')) {
  for (const look of LOOKS) {
    const t = await open(`seed=7&look=${look}&bot=ace&from=${TUNNEL_FROM - 1}&speed=70`), name = `DAILY ${look}`;
    await waitFor(t.p, READY); await toRun(t);
    ok(await waitFor(t.p, "(() => { const s = window.__sw, a = s.view.districtInfo().tunnelAt; return a > 0 && s.D[4] >= a + 380 && s.state() === 'run'; })()", 90000), `${name}: driven into the city's first stage`);
    // (a reload: a run's own log adopted by the stage — begin(), the ticks at once, then the count)
    const r = await t.p.evaluate(async see => {
      const s = window.__sw, E = await import('/js/games/sideways/engine.js'), log = Array.from(E.logOf(s.R)), at = s.R.car.t; s.driver(null); s.hold();
      s.adopt({ ev: log, at, holds: [] }, performance.now() + 1500); const L = [], f = eval(`(${see})`);
      for (let i = 0; i < 40; i++) { await new Promise(q => requestAnimationFrame(q)); L.push(f()); } return { L, t: s.R.car.t, at };
    }, SEE.toString());
    const last = r.L[r.L.length - 1];
    ok(r.t >= r.at - 1, `${name}: the run is picked up at its tick (${r.t} of ${r.at})`); inCity(last, `${name}, picked up`);
    ok(r.L.every(x => x.mouths === 0 && x.black === 0), `${name}: THE MOUTH never plays (${Math.max(...r.L.map(x => x.mouths))})`);
    ok(r.L.slice(1).every(x => x.on === 1), `${name}: … and the city stands from the first frame`);
    clean(t, name); await t.close();
  }
}

if (want('watch')) {
  // (an OLD page = older than the match, its clock put a minute on; a YOUNG page = a late joiner's: the match began before it — tick 0 lies BELOW zero on its clock)
  const OLDER = () => { const now = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window); performance.now = () => now() + 60000; window.requestAnimationFrame = f => raf(t => f(t + 60000)); };
  await Promise.all(LOOKS.flatMap(look => [0, 1].map(async young => {
    const t = await open(`seed=7&look=${look}&bot=ace&from=${TUNNEL_FROM - 1}&speed=70`, { init: young ? null : OLDER }), name = `WATCH ${look}, ${young ? 'a page younger than the match' : 'an older page'}`, more = young ? 1500 : 60;
    await waitFor(t.p, READY);
    await toRun(t); await waitFor(t.p, "(() => { const s = window.__sw, a = s.view.districtInfo().tunnelAt; return a > 0 && s.D[4] >= a + 380; })()", 90000);
    // the stage's own match way: his run so far = a rival's node; a spectator's first frames draw the start line; then the switch (stage.js#watch)
    const r = await t.p.evaluate(async (see, more) => {
      const s = window.__sw, E = await import('/js/games/sideways/engine.js'), P = await import('/js/games/sideways/proof.js'), f = eval(`(${see})`), at = s.view.districtInfo().tunnelAt, n = s.R.n, T0 = s.R.car.t; void E;
      const node = { go: 1, c: {} }; for (let i = 0, k = 0; i < n; i += 20, k++) node.c[k] = { at: 1, s: P.packRange(s.R, [], i, Math.min(n, i + 20)) };
      s.driver(null); s.setMatch(true); s.setGhosts([{ uid: 'r1', name: 'MIA', seat: 1 }]); s.adopt({ seed: s.seed(), t0: performance.now() - (T0 + more) * 1000 / 60, spectate: true });
      const t0 = s.matchState().t0;
      const wait = () => new Promise(q => requestAnimationFrame(q)), L = []; for (let i = 0; i < 20; i++) { s.feedGhost('r1', node); await wait(); } const line = f();
      s.watch('r1'); for (let i = 0; i < 45; i++) { await wait(); const x = f(); L.push(x.mouths + (x.black > 0 ? 100 : 0)); } const d = f();
      return { t0, L, at, line, now: d.at, on: d.on, black: d.black, blocks: d.blocks, missing: d.missing, idx: d.idx };
    }, SEE.toString(), more);
    ok(young ? r.t0 < 0 : r.t0 > 0, `${name}: the match's tick 0 on his page's clock: ${Math.round(r.t0)}`);
    ok(r.line.on === 0 && r.line.idx < 300, `${name}: his page drew the start line first (sample ${r.line.idx})`);
    ok(r.L.every(x => x === 0) && r.black === 0, `${name}: he joins in the city: THE MOUTH does not play (the most ${Math.max(...r.L)})`);
    ok(r.on === 1 && r.blocks > 50 && r.missing === 0 && r.now === r.at, `${name}: … and the city stands at once (${r.blocks} blocks, its start ${r.now}, he is at ${r.idx})`);
    clean(t, name); await t.close();
  })));
}

await b.close();
console.log(fails.length ? `\n${fails.length} of ${checks} FAILED\n${fails.join('\n')}` : `\nALL ${checks} OK`);
process.exit(fails.length ? 1 : 0);
