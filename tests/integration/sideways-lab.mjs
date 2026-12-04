// SIDEWAYS P1 — THE FEEL LAB in a real browser (docs/sideways.md "THE PROOFS"; the page: /sideways-lab — js/games/sideways/lab.js).
//   node tests/integration/sideways-lab.mjs "<chromium>" [<shots folder>] [--only=load,input,run,out,look,camera,shots,speed,alloc,webkit] [--secs=20]
// The page is the LOCAL server's (scripts/serve.mjs — NEVER THE LIVE SITE). A pass's screenshots go to Downloads\NEON\<pass>\, never the repo.
//   load    the page opens: the stage, CORNERS, the hint, the LAB tab (closed); it asks NOTHING of a server (no /api, no database, no socket)
//   input   A REAL THUMB (CDP touches): hold anywhere → the drawn car turns in the NEXT frame (the page's own PRESS → DRAWN stopwatch),
//           release → the turning stops; nothing scrolls, selects or calls out
//   run     a scripted hold / release run by real touches (the ace's eyes, a thumb's hands) → corners cleared → OUT → THE REPLAY LINE green
//   out     the OUT card: the score, ONE pink tube, tap anywhere → a new run (a new road, or the same with ?seed=)
//   look    ?look=day|night + the phone's GAME LOOK read LIVE
//   camera  at 390 pt upright the next corner is on screen, the car too — the whole run
//   shots   390 / 402 / 430 upright + 1440 × 900, day AND night, the real car (+ the box car, the panel, the OUT card)
//   speed   a 4× CPU throttle, the hardest road, day + night, the real car + the box: fps, late frames, draw calls; the heap in play
//   alloc   ZERO GARBAGE IN PLAY: Chromium's allocation sampler — the objects the lab's own code makes a second (HIGH RISE's guard + line)
//   webkit  (Playwright's WebKit when it is installed — the iPhone's engine) the page loads, a held press turns the car, a run ends, shots
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const argv = process.argv.slice(2), OUT = argv.slice(1).find(a => !a.startsWith('--')) || null;
const ONLY = (argv.find(a => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const SECS = Number((argv.find(a => a.startsWith('--secs=')) || '').slice(7)) || 20;
const want = name => !ONLY.length || ONLY.includes(name);
if (OUT) mkdirSync(OUT, { recursive: true });
// (the real GPU, as the other 3D labs' checks launch it — without these flags headless Chromium draws WebGL in SOFTWARE)
const b = await puppeteer.launch({ executablePath: argv[0], headless: true, protocolTimeout: 600000, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
const fails = [];
let checks = 0;
const ok = (c, what) => { checks++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const waitFor = async (p, js, ms = 30000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* loading */ } await sleep(40); } return false; };
const READY = "!!window.__sw && !!window.__sw.view && window.__sw.view.meter.calls > 0";

async function open(q = '', { w = 390, h = 844, dpr = 2, look = null } = {}) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [], logs = [], reqs = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(`${m.type()}: ${m.text()}`); });
  p.on('request', r => reqs.push(`${r.method()} ${r.url()}`));
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: w < 700, hasTouch: w < 700 });
  if (look) await p.evaluateOnNewDocument(l => { try { localStorage.setItem('ns:look', l); } catch { /* */ } }, look);
  await p.goto(guardUrl(`${BASE}/sideways-lab${q ? `?${q}` : ''}`, 'sideways-lab'), { waitUntil: 'load' });
  const cdp = await p.createCDPSession();
  return { p, ctx, cdp, errs, logs, reqs, close: () => ctx.close() };
}
const touch = (cdp, type, x = 0, y = 0) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' || type === 'touchCancel' ? [] : [{ x, y, id: 1 }] });
const noErrors = (t, name) => ok(!t.errs.length && !t.logs.some(l => /^error/.test(l) && !/favicon/.test(l)), `${name}: no page error (${[...t.errs, ...t.logs.filter(l => /^error/.test(l))].slice(0, 2).join(' | ') || 'clean'})`);
const snap = async (t, name) => { if (OUT) await t.p.screenshot({ path: join(OUT, `${name}.png`) }); };
const st = p => p.evaluate(() => { const s = window.__sw, K = s.R.car; return { state: s.state(), t: K.t, h: K.h, v: K.v, held: K.held, corners: K.corners, idx: K.idx, st: K.st, seed: s.seed(), dh: s.D[2], dv: s.D[3], isHeld: s.held() }; });
/** the drawn car over the next n frames → [{ h (the drawn heading, radians), t (the engine's tick) }] */
const frames = (p, n) => p.evaluate(n => new Promise(res => { const out = [], s = window.__sw; const f = () => { out.push({ h: s.D[2], t: s.R.car.t, x: s.D[0], y: s.D[1] }); if (out.length < n) requestAnimationFrame(f); else res(out); }; requestAnimationFrame(f); }), n);

if (want('load')) {
  const t = await open('seed=7');
  ok(await waitFor(t.p, READY), 'LOAD: the lab is up — the stage is drawn');
  const d = await t.p.evaluate(() => ({
    robots: document.querySelector('meta[name=robots]').content, num: document.querySelector('.sw-num').textContent, cap: document.querySelector('.sw-cap').textContent,
    hint: !document.querySelector('.sw-hint').hidden && document.querySelector('.sw-hint').textContent, out: document.querySelector('.sw-out').hidden, panel: document.querySelector('.sw-panel').hidden,
    tab: (() => { const r = document.querySelector('.sw-tab').getBoundingClientRect(); return [r.width, r.height]; })(), state: window.__sw.state(), links: [...document.querySelectorAll('a:not(.sw-sw)')].map(a => a.href), credit: document.querySelector('.sw-credit').textContent,
    numPx: parseFloat(getComputedStyle(document.querySelector('.sw-num')).fontSize), info: window.__sw.view.info(), car: document.getElementById('app').dataset.car || 'real',
    touchAction: getComputedStyle(document.querySelector('.sw-stage')).touchAction, select: getComputedStyle(document.querySelector('.sw-stage')).userSelect || getComputedStyle(document.querySelector('.sw-stage')).webkitUserSelect,
    callout: getComputedStyle(document.body).webkitTouchCallout, viewport: document.querySelector('meta[name=viewport]').content,
  }));
  ok(d.robots === 'noindex, nofollow' && d.links.join() === 'https://poly.pizza/m/7tPSW5UYD20,https://creativecommons.org/licenses/by/3.0/', 'LOAD: noindex, nofollow; the page links to nothing but its own switches + the credit of the car');
  ok(/“80s Car” by Nick Ladd, licensed under CC BY 3.0, via Poly Pizza/.test(d.credit), `LOAD: THE CAR's CREDIT is on the page that serves it — ${d.credit}`);
  ok(d.num === '0' && d.cap === 'CORNERS' && d.numPx >= 60, `LOAD: CORNERS, big, at the top (${d.numPx} px)`);
  ok(d.state === 'ready' && /HOLD TO DRIFT/.test(d.hint) && /TAP TO DRIVE/.test(d.hint) && d.out && d.panel, 'LOAD: the car waits — HOLD TO DRIFT · TAP TO DRIVE; no OUT card; THE PANEL IS CLOSED');
  ok(d.tab[0] >= 44 && d.tab[1] >= 44, `LOAD: the LAB tab is a corner tab with ${d.tab[0]} × ${d.tab[1]} pt of touch`);
  ok(d.car === 'real' && d.info.carTris > 3000, `LOAD: THE REAL CAR is in (${d.info.carTris} triangles)`);
  ok(d.touchAction === 'none' && d.select === 'none' && !/user-scalable/.test(d.viewport), `LOAD: the stage — touch-action ${d.touchAction}, user-select ${d.select} (no scroll, no selection, no zoom); the viewport keeps its zoom meta`);
  // ZERO SERVER WRITES — and not a read either: every request is this site's own file, a font, or three.js from its CDN
  const site = new URL(BASE).host, bad = t.reqs.filter(r => { const u = new URL(r.split(' ')[1]); return r.startsWith('POST') || r.startsWith('PUT') || /\/api\//.test(u.pathname) || (u.host !== site && !/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net/.test(u.host)) || u.protocol.startsWith('ws'); });
  ok(bad.length === 0 && t.reqs.length > 10, `LOAD: ZERO SERVER CALLS — ${t.reqs.length} requests, all this site's files / the fonts / three.js (${bad.slice(0, 2).join(' | ') || 'none else'})`);
  ok(t.reqs.some(r => /three@0\.160\.0\/build\/three\.module\.js$/.test(r)) && !t.reqs.some(r => /three\.module\.min/.test(r)), 'LOAD: three.js 0.160, the READABLE build');
  ok(t.reqs.some(r => /assets\/sideways\/models\/car\.glb/.test(r)), 'LOAD: the car is the repo\'s own car.glb');
  await snap(t, 'ready-390-night');
  // the LAB tab opens the panel (its own press + lift: the stage never hears it — no run starts)
  const r = await t.p.evaluate(() => { const q = document.querySelector('.sw-tab').getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; });
  await touch(t.cdp, 'touchStart', r[0], r[1]); await touch(t.cdp, 'touchEnd'); await sleep(700);
  const pn = await t.p.evaluate(() => ({ hidden: document.querySelector('.sw-panel').hidden, text: document.querySelector('.sw-panel').textContent, state: window.__sw.state(), sw: [...document.querySelectorAll('.sw-sw')].map(a => a.getBoundingClientRect().height) }));
  ok(!pn.hidden && pn.state === 'ready', 'PANEL: a tap on the tab opens it — and starts no run');
  ok(/fps \d/.test(pn.text) && /frame p95/.test(pn.text) && /p99/.test(pn.text) && /over 20 ms/.test(pn.text) && /PRESS → DRAWN/.test(pn.text) && /draw calls/.test(pn.text) && /seed 7 \(\?seed=\)/.test(pn.text) && /THE REPLAY LINE/.test(pn.text),
    'PANEL: THE FEEL METER — fps, frame p95 / p99, spikes over 20 ms, PRESS → DRAWN, the draw calls, the seed, THE REPLAY LINE');
  ok(/TURN \d+/.test(pn.text) && /GRIP \d+/.test(pn.text) && /STRAIGHTEN ON/.test(pn.text) && /SPEED 100 %/.test(pn.text) && pn.sw.length >= 20 && pn.sw.every(x => x >= 44), `PANEL: the switches (${pn.sw.length} links, each ≥ 44 pt)`);
  await snap(t, 'panel-390');
  noErrors(t, 'LOAD');
  await t.close();
}

if (want('input')) {
  // (a slow car — ?speed=35: the six presses fit on the opening straight, the road is not the test here)
  const t = await open('seed=7&look=night&speed=35');
  ok(await waitFor(t.p, READY), 'INPUT: the lab');
  // the first tap starts the run — and is NOT a drift (the thumb that started it has to lift first)
  await touch(t.cdp, 'touchStart', 200, 600); await sleep(120);
  let s = await st(t.p);
  ok(s.state === 'run' && !s.isHeld && s.held === 0, 'INPUT: TAP TO DRIVE — the run starts; the starting thumb is not a drift');
  await touch(t.cdp, 'touchEnd'); await sleep(300);
  s = await st(t.p);
  ok(s.t > 10 && s.h === 0 && s.corners === 0, `INPUT: the car drives itself up the opening straight (tick ${s.t})`);
  // HOLD ANYWHERE → the nose turns in the NEXT drawn frame; RELEASE → it stops turning
  const spots = [[60, 780], [330, 120], [195, 420], [20, 830], [370, 300], [200, 700]];
  let firstTurn = 0, stopOk = true; const why = [];
  for (const [x, y] of spots) {
    const f0 = frames(t.p, 2); await f0;
    const before = await st(t.p);
    const fp = frames(t.p, 6);
    await touch(t.cdp, 'touchStart', x, y);
    const f = await fp;
    const k = f.findIndex(v => Math.abs(v.h - f[0].h) > 0.004);       // (the straighten alone is ≤ 0.005 a tick, back toward 0; the turn is 0.02 a tick)
    firstTurn = Math.max(firstTurn, k < 0 ? 99 : k);
    const held = await st(t.p);
    if (!held.isHeld || held.held !== 1 || held.state !== 'run') { stopOk = false; why.push(`at ${x},${y}: not held (${held.state})`); }
    await sleep(90);
    await touch(t.cdp, 'touchEnd'); await sleep(50);
    const a = await frames(t.p, 3), rel = await st(t.p);
    if (rel.isHeld || rel.held !== 0) { stopOk = false; why.push(`at ${x},${y}: still held`); }
    // released: only THE STRAIGHTEN moves the nose now (≤ 0.3° a tick) — the turn (1.13° a tick) has stopped
    if (Math.abs(a[2].h - a[1].h) > 0.0158) { stopOk = false; why.push(`at ${x},${y}: the nose still turns ${(a[2].h - a[1].h).toFixed(4)} a frame`); }
    await sleep(260);
  }
  ok(firstTurn <= 3, `INPUT: HOLD ANYWHERE (six spots, corner to corner) — the drawn nose is turning within ${firstTurn} frame(s) of the touch reaching the page`);
  ok(stopOk, `INPUT: held while the thumb is down, RELEASE stops the turning at once (only the straighten is left)${why.length ? ` — ${why.join(' · ')}` : ''}`);
  const m = await t.p.evaluate(() => { const m = window.__sw.readMeter(); return { n: m.pn, p50: m.pressP50, p95: m.pressP95, f50: m.frP50, f95: m.frP95, e50: m.evP50, e95: m.evP95 }; });
  ok(m.n >= 6 && m.f95 <= 2 && m.p95 <= 34, `INPUT: PRESS → DRAWN (the page's own stopwatch): p50 ${m.f50} frame / ${m.p50.toFixed(1)} ms · p95 ${m.f95} frame / ${m.p95.toFixed(1)} ms over ${m.n} presses (a frame = 16.7 ms); from the touch event's own stamp p50 ${m.e50.toFixed(0)} · p95 ${m.e95.toFixed(0)} ms (headless Chromium's input queue is in that one)`);
  // a cancelled touch (a call, the app switcher) lets go; so does the page losing the screen
  await touch(t.cdp, 'touchStart', 100, 500); await sleep(60);
  await touch(t.cdp, 'touchCancel'); await sleep(60);
  ok(!(await st(t.p)).isHeld, 'INPUT: a cancelled touch lets go');
  // nothing scrolled, nothing selected
  const pg = await t.p.evaluate(() => ({ y: window.scrollY, x: window.scrollX, sel: String(getSelection()), oh: document.documentElement.scrollHeight - innerHeight }));
  ok(pg.y === 0 && pg.x === 0 && pg.sel === '' && pg.oh <= 0, 'INPUT: nothing scrolled, nothing selected, the page is exactly one screen');
  const prevented = await t.p.evaluate(() => ['contextmenu', 'selectstart', 'dblclick', 'touchstart'].map(n => { const e = new Event(n, { bubbles: true, cancelable: true }); document.querySelector('.sw-canvas').dispatchEvent(e); return e.defaultPrevented; }));
  ok(prevented.every(Boolean), 'INPUT: the long-press menu, the selection, the double tap and the touch\'s default are all refused on the stage');
  // a keyboard holds too (desktop comes free)
  if ((await st(t.p)).state === 'run') {
    const h0 = (await st(t.p)).h; await t.p.keyboard.down('Space'); await sleep(120); const h1 = (await st(t.p)).h; await t.p.keyboard.up('Space');
    ok(h1 !== h0, 'INPUT: the space bar holds too');
  }
  noErrors(t, 'INPUT');
  await t.close();
}

if (want('run') || want('out')) {
  // (?speed=75: the test's thumb is a touch sent over the wire every ~25 ms — a slower car keeps that lag out of the result)
  const t = await open('seed=11&look=night&speed=75');
  ok(await waitFor(t.p, READY), 'RUN: the lab (seed 11, ?speed=75)');
  await t.p.evaluate(async () => { const B = await import('/js/games/sideways/bot.js'); window.__eyes = B.createBot('ace', 11); });
  await touch(t.cdp, 'touchStart', 195, 600); await touch(t.cdp, 'touchEnd');
  // the ace's eyes, a thumb's hands: every ~25 ms the test asks what the ace would do and moves a REAL touch — for 22 s, then lets go for good
  let down = false, flips = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < 22000) {
    const w = await t.p.evaluate(() => (window.__sw.state() === 'run' ? window.__eyes.held(window.__sw.R) : -1));
    if (w < 0) break;
    // (after a flip the test waits for its own touch to LAND before it asks again: asked too soon, the ace still sees the old thumb and
    //  the test would undo the press it just sent)
    if (w === 1 && !down) { await touch(t.cdp, 'touchStart', 195, 650); down = true; flips++; await sleep(110); }
    else if (w === 0 && down) { await touch(t.cdp, 'touchEnd'); down = false; flips++; await sleep(110); }
    await sleep(20);
  }
  const mid = await st(t.p);
  if (OUT && mid.state === 'run') await snap(t, 'run-390-night');
  if (down) await touch(t.cdp, 'touchEnd');
  ok(await waitFor(t.p, "window.__sw.state() === 'out'", 30000), 'RUN: the thumb lets go for good → the car is OUT');
  const r = await t.p.evaluate(() => ({ last: window.__sw.last, num: document.querySelector('.sw-num').textContent, outNum: document.querySelector('.sw-out-num').textContent, sub: document.querySelector('.sw-out-sub').textContent,
    card: !document.querySelector('.sw-out').hidden && document.querySelector('.sw-out').textContent, tubes: document.querySelectorAll('.btn-primary').length, replay: document.querySelector('.sw-replay').textContent, cls: document.querySelector('.sw-replay').className }));
  ok(r.last.corners >= 3 && flips >= 6, `RUN: a scripted hold / release run by REAL touches cleared ${r.last.corners} corners (${flips} flips of the thumb, ${r.last.log.length} in the log, ${(r.last.outTick / 60).toFixed(1)} s)`);
  ok(r.last.same && /^✓ REPLAY = LIVE/.test(r.replay) && /is-same/.test(r.cls) && !/is-diff/.test(r.cls), `RUN: THE REPLAY LINE is green — ${r.replay.slice(0, 96)}`);
  ok(r.num === String(r.last.corners) && r.outNum === String(r.last.corners), 'RUN: CORNERS on the HUD = the run\'s corners = the OUT card\'s score');
  ok(/OUT/.test(r.card) && /CORNERS CLEARED/.test(r.card) && /TAP TO DRIVE AGAIN/.test(r.card) && r.tubes === 1 && /best \d+/.test(r.sub), `OUT: the card — the score, "${r.sub}", ONE pink tube: TAP TO DRIVE AGAIN`);
  // the same log replays to the same run in NODE (the page's engine = this process's)
  const E = await import('../../js/games/sideways/engine.js');
  const v = E.replay(11, r.last.log, E.tuneOf({ speedPct: 75 }));
  ok(v.ok && v.hash === r.last.hash && v.corners === r.last.corners && v.outTick === r.last.outTick, `RUN: the page's log replays to the same corners · tick · hash in Node (${v.hash.toString(16)})`);
  await sleep(500); await snap(t, 'out-390-night');
  // tap ANYWHERE → a new run, the same road (?seed=); the starting thumb is again not a drift
  await touch(t.cdp, 'touchStart', 60, 200); await sleep(80);
  const again = await st(t.p);
  ok(again.state === 'run' && again.seed === 11 && again.t < 12 && !again.isHeld && await t.p.evaluate(() => document.querySelector('.sw-out').hidden && document.querySelector('.sw-num').textContent === '0'), 'OUT: a tap anywhere drives again — the same road with ?seed=, CORNERS back to 0');
  await touch(t.cdp, 'touchEnd');
  noErrors(t, 'RUN');
  await t.close();
  // without ?seed=: every run is a new road; too quick a tap after OUT (the thumb that was still down) restarts nothing
  const u = await open('bot=rookie&look=day');
  ok(await waitFor(u.p, "window.__sw && window.__sw.state() === 'out'", 120000), 'OUT: a ghost\'s run ends (no ?seed=)');
  const s1 = (await st(u.p)).seed;
  await touch(u.cdp, 'touchStart', 195, 500); await touch(u.cdp, 'touchEnd');
  ok((await st(u.p)).state === 'out', 'OUT: a tap in the first 450 ms after the crash restarts nothing (a thumb still on the glass)');
  await sleep(600);
  await touch(u.cdp, 'touchStart', 195, 500); await touch(u.cdp, 'touchEnd'); await sleep(60);
  const s2 = await st(u.p);
  ok(s2.state === 'run' && s2.seed === s1 + 1, `OUT: … then it drives again, on a NEW road (seed ${s1} → ${s2.seed})`);
  noErrors(u, 'OUT');
  await u.close();
}

if (want('look')) {
  for (const l of ['day', 'night']) {
    const t = await open(`seed=7&look=${l}`);
    ok(await waitFor(t.p, READY) && await t.p.evaluate(l => document.body.dataset.look === l && window.__sw.view.info().look === l, l), `LOOK: ?look=${l}`);
    await t.close();
  }
  // no ?look=: the phone's GAME LOOK (Settings → Game look), read LIVE — a change re-themes the run at once
  const t = await open('seed=7&bot=ace', { look: 'night' });
  ok(await waitFor(t.p, READY) && await waitFor(t.p, "window.__sw.view.info().look === 'night'"), 'LOOK: the phone\'s GAME LOOK = NIGHT → the lab is the night');
  const calls = await t.p.evaluate(() => window.__sw.view.info().calls);
  await t.p.evaluate(async () => { const L = await import('/js/games/kit/look.js'); L.saveLook('day'); });
  ok(await waitFor(t.p, "window.__sw.view.info().look === 'day' && document.body.dataset.look === 'day'", 5000), 'LOOK: GAME LOOK → DAY mid-run: the lab is the day at once (the look\'s own event)');
  await sleep(400);
  const day = await t.p.evaluate(() => ({ calls: window.__sw.view.info().calls, shadow: window.__sw.view.renderer.shadowMap.enabled, st: window.__sw.state() }));
  ok(day.shadow && day.st === 'run', `LOOK: DAY = the sun's real shadow map on; NIGHT = the glow passes (${calls} draw calls by night, ${day.calls} by day)`);
  noErrors(t, 'LOOK');
  await t.close();
}

if (want('camera')) {
  const t = await open('seed=5&bot=ace&look=day');
  ok(await waitFor(t.p, READY), 'CAMERA: a ghost drives (390 × 844)');
  // every frame for 25 s: the car + the NEXT CORNER's first sample (or the road 30 m on, when the corner is further) on screen
  const r = await t.p.evaluate(secs => new Promise(res => {
    const s = window.__sw, C = s.R.course, K = s.R.car, MASK = C.px.length - 1, t0 = performance.now();
    let n = 0, carOff = 0, nextOff = 0, minCarY = 1e9, maxCarY = 0, worst = null, minX = 1e9, maxX = -1e9;
    const f = () => {
      if (s.state() !== 'run') return res({ n, carOff, nextOff, minCarY, maxCarY, worst, minX, maxX, ended: true });
      const car = s.view.project(s.D[0], s.D[1]);
      let k = K.idx; while (C.pc[k & MASK] === 0 && k < K.idx + 60) k++;
      const nx = s.view.project(C.px[k & MASK] / 1024, C.py[k & MASK] / 1024);
      n++;
      if (car.x < 14 || car.x > innerWidth - 14 || car.y < 60 || car.y > innerHeight - 40) carOff++;
      if (nx.x < 0 || nx.x > innerWidth || nx.y < 0 || nx.y > innerHeight) { nextOff++; if (!worst) worst = { nx, ahead: (k - K.idx) / 2 }; }
      minCarY = Math.min(minCarY, car.y); maxCarY = Math.max(maxCarY, car.y); minX = Math.min(minX, car.x); maxX = Math.max(maxX, car.x);
      if (performance.now() - t0 < secs * 1000) requestAnimationFrame(f); else res({ n, carOff, nextOff, minCarY, maxCarY, worst, minX, maxX });
    };
    requestAnimationFrame(f);
  }), 25);
  ok(r.n > 600 && r.carOff === 0, `CAMERA: the car is on screen every frame (${r.n} frames; it sits ${Math.round(r.minCarY)} … ${Math.round(r.maxCarY)} pt down, ${Math.round(r.minX)} … ${Math.round(r.maxX)} pt across)`);
  ok(r.nextOff === 0, `CAMERA: THE NEXT CORNER is on screen every frame at 390 pt upright (${r.nextOff} frames off${r.worst ? ` — e.g. ${JSON.stringify(r.worst)}` : ''})`);
  ok(r.maxCarY > 844 * 0.5, 'CAMERA: the car rides the lower half — the road climbs the screen ahead of it');
  await t.close();
}

if (want('shots')) {
  // a ghost mid-drift on the same road at every size, day AND night, the real car — LOOK at them
  const DRIFT = "(() => { const s = window.__sw, K = s.R.car; return s.state() === 'run' && K.corners >= 2 && Math.abs(K.h - K.v) > 2600 && K.held === 1; })()";
  for (const [w, h, dpr] of [[390, 844, 3], [402, 874, 3], [430, 932, 3], [1440, 900, 1]]) for (const l of ['day', 'night']) {
    const t = await open(`seed=7&bot=ace&look=${l}`, { w, h, dpr });
    const got = await waitFor(t.p, READY) && await waitFor(t.p, DRIFT, 40000);
    await snap(t, `drift-${w}x${h}-${l}`);
    const i = await t.p.evaluate(() => window.__sw.view.info());
    ok(got && i.look === l, `SHOTS: ${w} × ${h} · ${l} — mid-drift, the real car (${i.calls} draw calls, ${(i.tris / 1000).toFixed(1)}k triangles, @${i.dpr})`);
    noErrors(t, `SHOTS ${w} ${l}`);
    await t.close();
  }
  for (const l of ['day', 'night']) {
    const t = await open(`seed=7&bot=ace&look=${l}&car=box`, { dpr: 3 });
    ok(await waitFor(t.p, READY) && await waitFor(t.p, DRIFT, 40000), `SHOTS: ?car=box · ${l} — the box wedge`);
    await snap(t, `box-390-${l}`);
    await t.close();
  }
  for (const [name, q2] of [['paint-cyan', 'paint=19e3ff'], ['paint-gold', 'paint=ffc233'], ['from-7km', 'from=7000']]) {
    const t = await open(`seed=7&bot=ace&look=night&${q2}`, { dpr: 3 });
    ok(await waitFor(t.p, READY) && await waitFor(t.p, DRIFT, 40000), `SHOTS: ?${q2}`);
    await snap(t, `${name}-390-night`);
    await t.close();
  }
}

if (want('speed')) {
  // the hardest road (?from=7000), a ghost driving, 390 × 844 @3 (the view draws at 2), a 4× CPU throttle
  const rows = [];
  for (const [l, car] of [['night', ''], ['day', ''], ['night', '&car=box'], ['day', '&car=box']]) {
    const t = await open(`seed=3&bot=ace&from=7000&look=${l}${car}`, { dpr: 3 });
    ok(await waitFor(t.p, READY) && await waitFor(t.p, "window.__sw.state() === 'run' && window.__sw.R.car.t > 120"), `SPEED (${l}${car ? ' · box' : ''}): a ghost on the hardest road`);
    await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await t.cdp.send('HeapProfiler.enable'); await t.cdp.send('HeapProfiler.collectGarbage');
    const r = await t.p.evaluate(secs => new Promise(res => {
      const s = window.__sw, gaps = [], t0 = performance.now(), m0 = performance.memory ? performance.memory.usedJSHeapSize : 0;
      let last = 0, calls = 0, tris = 0, skip = 30, restarts = 0;
      const f = now => {
        if (s.state() === 'out') { s.start(); restarts++; last = 0; skip = 10; }
        if (skip > 0) skip--; else if (last) gaps.push(now - last);
        last = now; calls = Math.max(calls, s.view.meter.calls); tris = Math.max(tris, s.view.meter.tris);
        if (now - t0 < secs * 1000) requestAnimationFrame(f);
        else { gaps.sort((a, b) => a - b); const sum = gaps.reduce((a, b) => a + b, 0); res({ frames: gaps.length, fps: 1000 * gaps.length / sum, p95: gaps[Math.floor(gaps.length * 0.95)], p99: gaps[Math.floor(gaps.length * 0.99)], late: gaps.filter(g => g > 20).length, calls, tris, restarts, grew: performance.memory ? (performance.memory.usedJSHeapSize - m0) / 1048576 : -1 }); }
      };
      requestAnimationFrame(f);
    }), SECS);
    await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    rows.push({ l, car, ...r });
    console.log(`     ${l.padEnd(5)}${car ? ' box ' : ' real'}: ${r.fps.toFixed(1)} fps · frame p95 ${r.p95.toFixed(1)} · p99 ${r.p99.toFixed(1)} ms · over 20 ms ${r.late} / ${r.frames} · ${r.calls} draw calls · ${(r.tris / 1000).toFixed(1)}k triangles · heap +${r.grew.toFixed(2)} MB in ${SECS} s (${r.restarts} restarts)`);
    ok(r.fps >= 58 && r.late <= Math.max(3, r.frames * 0.01), `SPEED (${l}${car ? ' · box' : ''} · 4× CPU): a steady 60 — ${r.fps.toFixed(1)} fps, ${r.late} of ${r.frames} frames over 20 ms`);
    ok(r.calls <= 40, `SPEED (${l}${car ? ' · box' : ''}): ${r.calls} draw calls in the busiest frame (the line: 40, the other 3D games')`);
    ok(r.grew < 3, `SPEED (${l}${car ? ' · box' : ''}): ZERO GARBAGE IN PLAY — the heap grew ${r.grew.toFixed(2)} MB in ${SECS} s of driving (no collection ran it down: it was never filled)`);
    noErrors(t, `SPEED ${l}`);
    await t.close();
  }
  const real = rows.find(r => r.l === 'night' && !r.car), box = rows.find(r => r.l === 'night' && r.car);
  if (real && box) console.log(`     draw calls — the real car ${real.calls} · the box car ${box.calls} (night); ${rows.find(r => r.l === 'day' && !r.car).calls} · ${rows.find(r => r.l === 'day' && r.car).calls} (day)`);
}

if (want('alloc')) {
  // ZERO GARBAGE IN PLAY (HIGH RISE's guard — tests/integration/highrise-alloc.mjs — the same accounting): Chromium's allocation sampler at a
  // rate that sees (nearly) every allocation, a ghost on the hardest road. A 12-byte allocation is a BOXED NUMBER (Chromium's way of holding
  // a fraction in a function its optimizer has not reached; Safari allocates nothing for one) — anything else is an OBJECT, garbage in every
  // engine: what the guard counts, charged to the code that made it.
  const S = Number(process.env.ALLOC_S) || 15;
  for (const l of ['night', 'day']) {
    const t = await open(`seed=3&bot=ace&from=7000&look=${l}`, { dpr: 3 });
    ok(await waitFor(t.p, READY) && await waitFor(t.p, "window.__sw.state() === 'run' && window.__sw.R.car.t > 240"), `ALLOC (${l}): a ghost on the hardest road`);
    await t.cdp.send('HeapProfiler.enable'); await t.cdp.send('HeapProfiler.collectGarbage');
    await t.cdp.send('HeapProfiler.startSampling', { samplingInterval: 4, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
    const t0 = Date.now(); let restarts = 0;
    while (Date.now() - t0 < S * 1000) { await sleep(250); if (await t.p.evaluate(() => { if (window.__sw.state() === 'out') { window.__sw.start(); return true; } return false; })) restarts++; }
    const { profile } = await t.cdp.send('HeapProfiler.stopSampling');
    const site = new Map();
    const walk = n => { const u = n.callFrame.url; site.set(n.id, [/\/js\/games\/sideways\//.test(u) ? 'own' : /three\.module/.test(u) ? 'three' : u ? 'other' : 'engine', `${n.callFrame.functionName || '(anon)'} ${u.split('/').pop()}:${n.callFrame.lineNumber + 1}`]); for (const c of n.children || []) walk(c); };
    walk(profile.head);
    // an allocation is counted as GARBAGE IN PLAY when the same code makes the same size again and again (3+ times in the window); what a
    // function gets ONCE (the engine's own compiled code + feedback for it, 10 – 20 KB a piece, charged to the function) is listed apart
    const seen = new Map();
    for (const q of profile.samples || []) { const k = `${q.nodeId}:${q.size}`; seen.set(k, (seen.get(k) || 0) + 1); }
    const sum = { own: [0, 0, 0], three: [0, 0, 0], other: [0, 0, 0], engine: [0, 0, 0] }, top = new Map();
    for (const q of profile.samples || []) {
      const [who, name] = site.get(q.nodeId) || ['engine', '?'], kind = q.size === 12 ? 1 : seen.get(`${q.nodeId}:${q.size}`) >= 3 ? 0 : 2;
      sum[who][kind] += q.size;
      if (kind === 0 && who === 'own') top.set(`${name} (${q.size} bytes)`, (top.get(`${name} (${q.size} bytes)`) || 0) + q.size);
    }
    const kb = v => (v / 1024 / S).toFixed(1);
    console.log(`     ${l}: objects made again and again — the lab's own code ${kb(sum.own[0])} KB / s · three.js ${kb(sum.three[0])} · the engine's own ${kb(sum.engine[0] + sum.other[0])} — once only: own ${kb(sum.own[2])} · three.js ${kb(sum.three[2])} — boxed numbers: own ${kb(sum.own[1])} · three.js ${kb(sum.three[1])} KB / s (${restarts} restarts in ${S} s)`);
    for (const [name, v] of [...top].sort((a, b) => b[1] - a[1]).slice(0, 5)) console.log(`       ${kb(v).padStart(6)} KB / s  ${name}`);
    ok(sum.own[0] / 1024 / S <= 4, `ALLOC (${l}): ZERO GARBAGE IN PLAY — the lab's own code makes ${kb(sum.own[0])} KB of objects a second while a run is driven (the line: 4 — HIGH RISE's is 12)`);
    ok(sum.three[0] / 1024 / S <= (l === 'night' ? 45 : 30), `ALLOC (${l}): three.js makes ${kb(sum.three[0])} KB / s of its own (its line: ${l === 'night' ? 45 : 30} — its render lists, a pass more under the bloom)`);
    await t.close();
  }
}

await b.close();

// ---- WebKit (JavaScriptCore — the iPhone's engine) through Playwright at ~/wk, when it is installed (the cloud has none: skipped, named)
if (want('webkit')) {
  const wk = process.env.WK_PLAYWRIGHT || join(homedir(), 'wk', 'node_modules', 'playwright', 'index.mjs');
  if (!existsSync(wk)) console.log('SKIP webkit: the Playwright WebKit is not installed here');
  else {
    const { webkit } = await import(pathToFileURL(wk).href), wb = await webkit.launch();
    try {
      for (const l of ['night', 'day']) {
        const ctx = await wb.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block' }), p = await ctx.newPage(), errs = [];
        p.on('pageerror', e => errs.push(String(e.message || e)));
        await p.goto(guardUrl(`${BASE}/sideways-lab?seed=11&look=${l}`, 'sideways-lab'), { waitUntil: 'load' });
        ok(await waitFor(p, READY, 40000), `WEBKIT (${l}): the lab is up — the stage is drawn`);
        await p.evaluate(async () => { const B = await import('/js/games/sideways/bot.js'); window.__eyes = B.createBot('ace', 11); });
        // a scripted hold / release run: Playwright's pointer (pointerdown / pointerup — the lab's one input path)
        await p.mouse.move(200, 600); await p.mouse.down(); await p.mouse.up();
        ok(await waitFor(p, "window.__sw.state() === 'run' && window.__sw.R.car.t > 20", 20000), `WEBKIT (${l}): TAP TO DRIVE`);
        const h0 = await p.evaluate(() => window.__sw.R.car.h);
        await p.mouse.down(); await sleep(250);
        const h1 = await p.evaluate(() => ({ h: window.__sw.R.car.h, held: window.__sw.held(), k: window.__sw.R.car.held }));
        await p.mouse.up(); await sleep(120);
        const h2 = await p.evaluate(() => ({ held: window.__sw.held(), k: window.__sw.R.car.held }));
        ok(h1.h !== h0 && h1.held && h1.k === 1 && !h2.held && h2.k === 0, `WEBKIT (${l}): a held press turns the nose, the release lets go`);
        let down = false; const t0 = Date.now();
        while (Date.now() - t0 < 9000) {
          const w = await p.evaluate(() => (window.__sw.state() === 'run' ? window.__eyes.held(window.__sw.R) : -1));
          if (w < 0) break;
          if (w === 1 && !down) { await p.mouse.down(); down = true; await sleep(110); } else if (w === 0 && down) { await p.mouse.up(); down = false; await sleep(110); }
          await sleep(25);
        }
        if (OUT) await p.screenshot({ path: join(OUT, `webkit-402-${l}.png`) });
        if (down) await p.mouse.up();
        ok(await waitFor(p, "window.__sw.state() === 'out'", 60000), `WEBKIT (${l}): the run ends OUT`);
        const r = await p.evaluate(() => ({ last: window.__sw.last, replay: document.querySelector('.sw-replay').textContent, info: window.__sw.view.info(), car: document.getElementById('app').dataset.car || 'real' }));
        ok(r.last.same && /^✓ REPLAY = LIVE/.test(r.replay), `WEBKIT (${l}): THE REPLAY LINE is green (${r.last.corners} corners, tick ${r.last.outTick})`);
        const E = await import('../../js/games/sideways/engine.js'), v = E.replay(11, r.last.log);
        ok(v.ok && v.hash === r.last.hash && v.outTick === r.last.outTick, `WEBKIT (${l}): its log replays to the same hash in Node — JavaScriptCore = V8 (${v.hash.toString(16)})`);
        ok(r.car === 'real' && r.info.look === l && errs.length === 0, `WEBKIT (${l}): the real car, the ${l} look, no page error (${errs[0] || 'clean'})`);
        if (OUT) { await sleep(400); await p.screenshot({ path: join(OUT, `webkit-402-${l}-out.png`) }); }
        await ctx.close();
      }
    } finally { await wb.close(); }
  }
}
console.log(`\n${checks - fails.length} / ${checks} checks passed${fails.length ? `\nFAILED:\n  ${fails.join('\n  ')}` : ' — ALL GREEN'}`);
process.exit(fails.length ? 1 : 0);
