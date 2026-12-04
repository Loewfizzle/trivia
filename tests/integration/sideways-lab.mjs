// SIDEWAYS P1 + P2A + P2B — THE FEEL LAB in a real browser (docs/sideways.md "THE PROOFS"; the page: /sideways-lab — js/games/sideways/lab.js).
//   node tests/integration/sideways-lab.mjs "<chromium>" [<shots folder>] [--only=load,input,run,out,steer,sky,ghost,road,look,camera,shots,speed,stutters,alloc,webkit] [--secs=20]
// The page is the LOCAL server's (scripts/serve.mjs — NEVER THE LIVE SITE). A pass's screenshots go to Downloads\NEON\<pass>\, never the repo.
//   load    the page opens: the stage, CORNERS, the hint, the LAB tab (closed); it asks NOTHING of a server (no /api, no database, no socket)
//   input   A REAL THUMB (CDP touches): hold anywhere → the drawn car turns in the NEXT frame (the page's own PRESS → DRAWN stopwatch),
//           release → the turning stops; nothing scrolls, selects or calls out
//   run     a scripted hold / release run by real touches (the ace's eyes, a thumb's hands) → corners cleared → OUT → THE REPLAY LINE green
//   out     the OUT card: the score, ONE pink BAR (never a pill), tap anywhere → a new run (a new road, or the same with ?seed=)
//   steer   (P2A; P2B: a PLAYER SETTING) both steering modes driven by REAL touches → replay = live in the page AND in Node; TWO THUMBS
//           (the default): the half of the screen is the side, the log carries it, the guide shows and goes after the first presses;
//           THE SETTING: the two-choice control on the start line + the OUT card, remembered on the device, ?steer=one|two for a visit
//   ghost   (P2B) THE GHOSTING: no glow away from a visible tube — the finished picture read back, 390 / 402 / 430, a run's first seconds
//           + the OUT card; the test SEES P2A's ghost (?glow=p2a); a wall across the road hides its tubes' glow
//   road    (P2B) THE ROAD DRESSED: the asphalt + concrete pictures + the lamp + sign models in before the first drive; THE CHEVRONS stand
//           where the course's `pt` samples say (the outside of sharp corners + hairpins, arrows the way the corner bends); the lamps
//           48 m a side, staggered; day = real shadows, night = pools + gloss; the draw calls; nothing loaded or compiled in a run
//   sky     (P2A) the sky band + the water + the clouds are in before the first drive; a GEAR UP crossfades to the next stage over ≈ 2 s
//           and loads / compiles NOTHING; ?stage= pins one; day + night
//   look    ?look=day|night + the phone's GAME LOOK read LIVE
//   camera  at 390 pt upright the next corner is on screen, the car too — the whole run; (P2B) THE CALM CAMERA (?cam=calm): half the lead,
//           eased in, no shake — the car + the next corner still on screen
//   shots   390 / 402 / 430 upright, day AND night, EVERY SKY STAGE (24 shots — LOOK at them: the road must read crisply against each)
//           + 1440 × 900, a bridge, the GEAR UP mid-fade, SPLIT's guide, the box car, the panel, the OUT card
//   speed   a 4× CPU throttle, the hardest road, day + night, the real car + the box, FULL SHARPNESS (@3): fps, late frames, draw calls; the heap
//   stutters (P2A) a WHOLE run at 4× CPU from the start line through GEAR UPs: every frame over 20 ms, named by the page's own stutter meter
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
const READY = "!!window.__sw && !!window.__sw.view && window.__sw.state() !== 'load' && window.__sw.view.meter.calls > 0";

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
  // BEHIND THE OPENING: the look's four sky stages + the clouds + the ripple map were asked for, uploaded, and a frame of every pass drawn
  const pics = t.reqs.filter(r => /assets\/sideways\/sky\/night-[1-4]\.webp/.test(r)).length, other = t.reqs.filter(r => /assets\/sideways\/sky\/day-/.test(r)).length;
  const w = await t.p.evaluate(() => ({ warmed: window.__sw.warmed, i: window.__sw.view.info() }));
  ok(pics === 4 && other === 0 && t.reqs.some(r => /sky\/clouds\.webp/.test(r)) && t.reqs.some(r => /freefall\/fx\/water-normal\.webp/.test(r)), `LOAD: the NIGHT's four sky stages + the clouds + the ripple map are asked for before the first drive (${pics} stages; the day's: ${other} — a look loads its own)`);
  ok(w.warmed === true && w.i.sky === 4 && w.i.cloudsIn && w.i.ripplesIn && w.i.programs >= 10, `LOAD: all of it on the GPU + ${w.i.programs} programs compiled BEFORE "TAP TO DRIVE"`);
  ok(w.i.dpr === 2 && w.i.softW === Math.round(390 * 2 / 2) && w.i.band > 0.15 && w.i.band < 0.26, `LOAD: the canvas at the screen's own ratio (@${w.i.dpr}), the soft pass at half (${w.i.softW} × ${w.i.softH}); the sky band = ${(w.i.band * 100).toFixed(0)} % of the screen`);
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
  const t = await open('seed=7&look=night&speed=35&steer=one');
  ok(await waitFor(t.p, READY), 'INPUT: the lab (ONE THUMB: hold anywhere)');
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
  // (?speed=55: the test's thumb is a touch sent over the wire every ~25 ms — a slower car keeps that lag out of the result; P2B's
  //  road starts at 24 m / s: P2A's 75 % became 55 %)
  const t = await open('seed=11&look=night&speed=55&steer=one');
  ok(await waitFor(t.p, READY), 'RUN: the lab (seed 11, ?speed=55, ONE THUMB)');
  await t.p.evaluate(async () => { const B = await import('/js/games/sideways/bot.js'); window.__eyes = B.createBot('ace', 11); });
  await touch(t.cdp, 'touchStart', 195, 600); await touch(t.cdp, 'touchEnd');
  // the ace's eyes, a thumb's hands: every ~25 ms the test asks what the ace would do and moves a REAL touch — for 22 s, then lets go for good
  let down = false, flips = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < 30000) {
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
    card: !document.querySelector('.sw-out').hidden && document.querySelector('.sw-out').textContent, tubes: document.querySelectorAll('.final-bar').length, pills: document.querySelectorAll('.btn').length,
    bar: (() => { const b = document.querySelector('.sw-again'), r = b.getBoundingClientRect(), c = getComputedStyle(b); return { w: r.width, h: r.height, radius: parseFloat(c.borderTopLeftRadius), bg: c.backgroundColor }; })(), replay: document.querySelector('.sw-replay').textContent, cls: document.querySelector('.sw-replay').className }));
  ok(r.last.corners >= 3 && flips >= 6, `RUN: a scripted hold / release run by REAL touches cleared ${r.last.corners} corners (${flips} flips of the thumb, ${r.last.log.length} events in the log, ${(r.last.outTick / 60).toFixed(1)} s, ${r.last.stage} GEAR UP)`);
  ok(r.last.same && /^✓ REPLAY = LIVE/.test(r.replay) && /is-same/.test(r.cls) && !/is-diff/.test(r.cls), `RUN: THE REPLAY LINE is green — ${r.replay.slice(0, 96)}`);
  ok(r.num === String(r.last.corners) && r.outNum === String(r.last.corners), 'RUN: CORNERS on the HUD = the run\'s corners = the OUT card\'s score');
  ok(/OUT/.test(r.card) && /CORNERS CLEARED/.test(r.card) && /DRIVE AGAIN/.test(r.card) && r.tubes === 1 && r.pills === 0 && /best \d+/.test(r.sub), `OUT: the card — the score, "${r.sub}", ONE pink bar: DRIVE AGAIN`);
  ok(r.bar.h >= 56 && r.bar.radius <= 12 && r.bar.radius < r.bar.h / 4 && /255, 79, 216/.test(r.bar.bg), `OUT: NO PILLS — the bar is a rounded RECTANGLE (${Math.round(r.bar.w)} × ${Math.round(r.bar.h)} pt, ${r.bar.radius} px corners), hot pink`);
  // the same log replays to the same run in NODE (the page's engine = this process's)
  const E = await import('../../js/games/sideways/engine.js');
  const v = E.replay(11, r.last.log, E.tuneOf({ speedPct: 55, steer: 0 }));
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
  const u = await open('bot=novice&look=day');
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

if (want('steer')) {
  // EACH STEERING MODE driven by real touches (the ace's eyes for THAT mode, a thumb's hands), then the thumb lets go: the page's log
  // replays to the live run in the page AND in Node — the mode is part of the run. SPLIT: the touch's half of the screen is the side.
  const E = await import('../../js/games/sideways/engine.js'), TU = await import('../../js/games/sideways/tuning.js');
  for (const mode of ['two', 'one']) {
    const t = await open(`seed=11&look=night&speed=75${mode === 'two' ? '' : `&steer=${mode}`}`);
    ok(await waitFor(t.p, READY) && await t.p.evaluate(m => window.__sw.steer === m && window.__sw.T.steer === ['one', 'two'].indexOf(m), mode), `STEER (${mode}): the page's run is a ${mode === 'two' ? 'TWO THUMBS' : 'ONE THUMB'} run${mode === 'two' ? ' (the default: no ?steer=, nothing saved)' : ''}`);
    const guide = await t.p.evaluate(() => { const g = document.querySelector('.sw-split'), a = g.querySelector('.sw-split-a b'); return { hidden: g.hidden, gone: g.classList.contains('is-gone'), text: g.textContent, px: a ? parseFloat(getComputedStyle(a).fontSize) : 0, line: !!g.querySelector('.sw-split-line') }; });
    if (mode === 'two') { ok(!guide.hidden && !guide.gone && /LEFT/.test(guide.text) && /RIGHT/.test(guide.text) && guide.line && guide.px >= 28, `STEER (two): the guide — a centre line + ◀ LEFT · RIGHT ▶ (${guide.px} px arrows)`); await snap(t, 'split-guide-390-night'); }
    else ok(guide.hidden, `STEER (${mode}): no split guide`);
    await t.p.evaluate(async () => { const B = await import('/js/games/sideways/bot.js'); window.__eyes = B.createBot('ace', 11); });
    await touch(t.cdp, 'touchStart', 195, 600); await touch(t.cdp, 'touchEnd');
    let down = 0, flips = 0, sides = [0, 0];
    const t0 = Date.now();
    while (Date.now() - t0 < 16000) {
      const w = await t.p.evaluate(() => (window.__sw.state() === 'run' ? window.__eyes.held(window.__sw.R) : -1));
      if (w < 0) break;
      // (SPLIT: the eyes say LEFT (2) or RIGHT (3) — the thumb goes down on that half; the others: anywhere)
      if (w !== 0 && down !== w) { if (down) { await touch(t.cdp, 'touchEnd'); await sleep(30); } const x = w === 2 ? 70 : w === 3 ? 320 : 195; await touch(t.cdp, 'touchStart', x, 650); if (w >= 2) sides[w - 2]++; down = w; flips++; await sleep(110); }
      else if (w === 0 && down) { await touch(t.cdp, 'touchEnd'); down = 0; flips++; await sleep(110); }
      await sleep(20);
    }
    if (mode === 'two') {
      const g = await t.p.evaluate(() => document.querySelector('.sw-split').classList.contains('is-gone'));
      ok(g && sides[0] >= 1 && sides[1] >= 1, `STEER (two): the left half turned left ${sides[0]}×, the right half right ${sides[1]}× — and the guide is gone after the first presses`);
      // one more press on each half, read straight off the engine: the side IS the half
      if ((await st(t.p)).state === 'run') {
        if (down) { await touch(t.cdp, 'touchEnd'); down = 0; await sleep(140); }
        const side = async x => { await touch(t.cdp, 'touchStart', x, 500); await sleep(70); const v = await t.p.evaluate(() => ({ side: window.__sw.R.car.side, inp: window.__sw.R.car.inp, st: window.__sw.state() })); await touch(t.cdp, 'touchEnd'); await sleep(140); return v; };
        const l = await side(40), r2 = await side(350);
        ok((l.st !== 'run' || (l.side === -1 && l.inp === 2)) && (r2.st !== 'run' || (r2.side === 1 && r2.inp === 3)), `STEER (two): a touch at x = 40 turns LEFT (input ${l.inp}), at x = 350 RIGHT (input ${r2.inp})`);
      }
    }
    if (down) await touch(t.cdp, 'touchEnd');
    ok(await waitFor(t.p, "window.__sw.state() === 'out'", 40000), `STEER (${mode}): the thumb lets go → OUT`);
    const r = await t.p.evaluate(() => ({ last: window.__sw.last, replay: document.querySelector('.sw-replay').textContent }));
    ok(r.last.same && r.last.steer === mode && new RegExp(`^✓ REPLAY = LIVE — seed 11 · ${mode}:`).test(r.replay) && flips >= 4, `STEER (${mode}): THE REPLAY LINE is green — ${r.last.corners} corners, ${r.last.log.length} input events (${flips} moves of the thumb)`);
    const T = E.tuneOf({ speedPct: 75, steer: TU.STEERS.indexOf(mode) }), v = E.replay(11, r.last.log, T);
    ok(v.ok && v.hash === r.last.hash && v.corners === r.last.corners && v.outTick === r.last.outTick, `STEER (${mode}): the page's log replays to the same corners · tick · hash in Node (${v.ok ? v.hash.toString(16) : v.why})`);
    const codes = new Set(r.last.log.map(e => e % 4));
    ok(mode === 'two' ? (codes.has(2) || codes.has(3)) && !codes.has(1) : !codes.has(2) && !codes.has(3) && codes.has(1), `STEER (${mode}): its log speaks ${mode === 'two' ? 'SIDES (2 left · 3 right), never a bare hold' : 'a bare hold (1), never a side'}`);
    // … and the same log under ANOTHER mode is refused or another run — never this one
    const other = E.replay(11, r.last.log, E.tuneOf({ speedPct: 75, steer: (TU.STEERS.indexOf(mode) + 1) % 2 }));
    ok(!other.ok || other.hash !== r.last.hash, `STEER (${mode}): the mode is part of the run — its log under ${TU.STEERS[(TU.STEERS.indexOf(mode) + 1) % 2]} is ${other.ok ? 'another run' : `refused (${other.why})`}`);
    noErrors(t, `STEER ${mode}`);
    await t.close();
  }
  // the panel says the mode + marks its switch
  const t = await open('seed=7&steer=two&panel=1');
  ok(await waitFor(t.p, READY), 'STEER: the panel');
  await sleep(300);
  const pn = await t.p.evaluate(() => ({ text: document.querySelector('.sw-panel').textContent, on: [...document.querySelectorAll('.sw-sw.is-on')].map(a => a.textContent) }));
  ok(/STEERING: TWO THUMBS — the left half turns left, the right half right/.test(pn.text) && pn.on.includes('● two thumbs') && !/next \(P1\)|road-ahead/.test(pn.text), `STEER: THE PANEL shows the mode — "STEERING: TWO THUMBS …", its switch marked (${pn.on.filter(x => /thumb/.test(x)).join(', ')}); NEXT is gone`);
  await snap(t, 'panel-split-390');
  await t.close();
  // THE SETTING (P2B): a clear two-choice control on the start line — a REAL touch on ONE THUMB picks it (no run starts, no drift), it is
  // REMEMBERED on this device; ?steer= is one visit's and saves nothing; the same control sits on the OUT card
  {
    const u = await open('seed=7&look=night');
    ok(await waitFor(u.p, READY), 'SETTING: the lab, nothing saved, no ?steer=');
    const ctl = () => u.p.evaluate(() => { const g = document.querySelector('.sw-steer.is-top'), bs = [...g.querySelectorAll('.sw-steer-b')], r = g.getBoundingClientRect(), car = window.__sw.view.project(window.__sw.D[0], window.__sw.D[1]);
      return { shown: getComputedStyle(g).display !== 'none', head: g.querySelector('.sw-steer-h').textContent, btns: bs.map(b => { const q = b.getBoundingClientRect(), c = getComputedStyle(b); return { name: b.dataset.steer, text: b.textContent, on: b.classList.contains('is-on'), pressed: b.getAttribute('aria-pressed'), x: q.left + q.width / 2, y: q.top + q.height / 2, w: q.width, h: q.height, radius: parseFloat(c.borderTopLeftRadius), px: parseFloat(c.fontSize), bw: parseFloat(c.borderTopWidth) }; }), top: r.top, bottom: r.bottom, left: r.left, right: r.right, carY: car.y, steer: window.__sw.steer, state: window.__sw.state(), saved: localStorage.getItem('sw:lab:steer'), guide: !document.querySelector('.sw-split').hidden, hint: document.querySelector('.sw-hint').textContent }; });
    const c0 = await ctl();
    ok(c0.shown && c0.head === 'STEERING' && c0.btns.length === 2 && c0.btns.map(b => b.name).join() === 'two,one' && c0.btns[0].on && c0.btns[0].text === '● TWO THUMBS' && c0.btns[1].text === 'ONE THUMB' && c0.steer === 'two' && c0.saved === null, `SETTING: the start line shows STEERING · [● TWO THUMBS] [ONE THUMB] — TWO THUMBS is the default, marked by its ● + a ${c0.btns[0].bw} px frame (the other: ${c0.btns[1].bw} px)`);
    ok(c0.btns.every(b => b.h >= 44 && b.w >= 120 && b.radius <= 6 && b.px >= 12) && c0.left >= 0 && c0.right <= 390 && c0.bottom < c0.carY - 40, `SETTING: two plain rectangles (${Math.round(c0.btns[0].w)} × ${Math.round(c0.btns[0].h)} pt, ${c0.btns[0].radius} px corners — NO PILLS), ${c0.btns[0].px} px letters, on screen, clear of the car (it ends ${Math.round(c0.bottom)} pt down, the car is at ${Math.round(c0.carY)})`);
    await snap(u, 'steer-setting-390-night');
    await touch(u.cdp, 'touchStart', c0.btns[1].x, c0.btns[1].y); await touch(u.cdp, 'touchEnd'); await sleep(120);
    const c1 = await ctl();
    ok(c1.steer === 'one' && c1.state === 'ready' && c1.saved === 'one' && c1.btns[1].on && c1.btns[1].pressed === 'true' && !c1.btns[0].on && c1.btns[1].text === '● ONE THUMB' && !c1.guide && /HOLD ANYWHERE/i.test(c1.hint), 'SETTING: a touch on ONE THUMB picks it — no run starts, the mark moves, the split guide goes, the hint says HOLD ANYWHERE; saved on the device');
    ok(await u.p.evaluate(() => window.__sw.T.steer === 0 && window.__sw.R.T.steer === 0), 'SETTING: the run on the start line IS a ONE THUMB run (its table)');
    // a run by that setting: its log speaks bare holds
    await touch(u.cdp, 'touchStart', 195, 600); await touch(u.cdp, 'touchEnd'); await sleep(250);
    await touch(u.cdp, 'touchStart', 300, 600); await sleep(160); await touch(u.cdp, 'touchEnd');
    const hid = await u.p.evaluate(() => getComputedStyle(document.querySelector('.sw-steer.is-top')).display);
    ok(hid === 'none', 'SETTING: in a run the control is gone (the steering is part of the run)');
    ok(await waitFor(u.p, "window.__sw.state() === 'out'", 40000), 'SETTING: the run ends');
    const o = await u.p.evaluate(() => { const g = document.querySelector('.sw-out .sw-steer'), bs = [...g.querySelectorAll('.sw-steer-b')]; return { last: window.__sw.last, btns: bs.map(b => { const q = b.getBoundingClientRect(); return { name: b.dataset.steer, on: b.classList.contains('is-on'), x: q.left + q.width / 2, y: q.top + q.height / 2, h: q.height }; }) }; });
    ok(o.last.steer === 'one' && o.last.same && o.last.log.every(e => e % 4 <= 1) && o.btns.length === 2 && o.btns[1].on && o.btns.every(b => b.h >= 44), `SETTING: that run was ONE THUMB's (${o.last.log.length} events, bare holds; replay = live) — and the OUT card carries the same control`);
    await sleep(500); await snap(u, 'steer-setting-out-390-night');
    await touch(u.cdp, 'touchStart', o.btns[0].x, o.btns[0].y); await touch(u.cdp, 'touchEnd'); await sleep(120);
    const c2 = await ctl();
    ok(c2.steer === 'two' && c2.state === 'out' && c2.saved === 'two', 'SETTING: TWO THUMBS picked on the OUT card — still OUT (the button drives nothing), saved');
    await u.p.evaluate(() => localStorage.setItem('sw:lab:steer', 'one'));
    await u.p.goto(`${BASE}/sideways-lab?seed=7&look=night`, { waitUntil: 'load' });
    ok(await waitFor(u.p, READY) && await u.p.evaluate(() => window.__sw.steer === 'one' && window.__sw.T.steer === 0), 'SETTING: REMEMBERED — the page opens with the device\'s own choice');
    await u.p.goto(`${BASE}/sideways-lab?seed=7&look=night&steer=two`, { waitUntil: 'load' });
    ok(await waitFor(u.p, READY) && await u.p.evaluate(() => window.__sw.steer === 'two' && localStorage.getItem('sw:lab:steer') === 'one'), 'SETTING: ?steer=two is this visit\'s — the device\'s own choice is untouched');
    await u.p.goto(`${BASE}/sideways-lab?seed=7&look=night&steer=next`, { waitUntil: 'load' });
    ok(await waitFor(u.p, READY) && await u.p.evaluate(() => window.__sw.steer === 'one'), 'SETTING: ?steer=next (P1\'s, dropped) is no steering: the device\'s own');
    noErrors(u, 'SETTING');
    await u.close();
  }
}

if (want('sky')) {
  for (const l of ['night', 'day']) {
    // a ghost on a slow car's road is no use here: the real speed, the ace, the first bridge (≈ 30 s in)
    const t = await open(`seed=7&bot=ace&look=${l}`, { dpr: 3 });
    ok(await waitFor(t.p, READY), `SKY (${l}): a ghost drives`);
    const a = await t.p.evaluate(() => { const i = window.__sw.view.info(); return { i, d: Array.from(window.__sw.D) }; });
    ok(a.i.dpr === 3 && a.i.pxW === 1170 && a.i.softW === 585 && a.i.sky === 4 && a.i.cloudsIn && a.i.ripplesIn, `SKY (${l}): FULL SHARPNESS — the canvas ${a.i.pxW} × ${a.i.pxH} (@3), the soft pass ${a.i.softW} × ${a.i.softH}; the four stages, the clouds, the ripple map are in`);
    ok(a.i.band > 0.17 && a.i.band < 0.23 && a.i.skyTop === 0 && a.i.skyScale <= 1 && a.d[9] === 0 && a.d[10] === 1, `SKY (${l}): the band = the WHOLE sky across the screen at ${(a.i.skyScale * 100).toFixed(0)} % of the picture's own size — never upscaled (${(a.i.band * 100).toFixed(1)} % of the height); stage 1, no fade`);
    // the first bridge: GEAR UP → the fade runs 0 → 1 over ≈ 2 s, the stage goes 1 → 2, and NOTHING is loaded or compiled for it
    await t.p.evaluate(() => document.fonts.ready.then(() => true));          // (a web font still on its way is the page's opening, not the run's)
    const before = await t.p.evaluate(() => ({ tex: window.__sw.view.info().textures, prog: window.__sw.view.info().programs, reqs: performance.getEntriesByType('resource').length, names: performance.getEntriesByType('resource').map(r => r.name) }));
    ok(await waitFor(t.p, "window.__sw.R.car.bridge === 1", 60000), `SKY (${l}): the car is on the stage's bridge`);
    await snap(t, `bridge-390-${l}`);
    const g = await t.p.evaluate(() => new Promise(res => {
      const s = window.__sw, K = s.R.car, out = { fades: [], at: -1, bridgeAtGear: -1, stages: [] };
      const f = () => {
        if (s.state() !== 'run') return res({ ...out, ended: true });
        if (K.gearTick >= 0) { if (out.at < 0) { out.at = K.gearTick; out.bridgeAtGear = K.bridge; } out.fades.push([K.t - K.gearTick, s.D[10], s.D[9], s.view.info().fade]); }
        if (K.gearTick >= 0 && K.t - K.gearTick > 150) return res(out);
        requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    }));
    const mid = g.fades.find(x => x[0] >= 55 && x[0] <= 65), last = g.fades[g.fades.length - 1], rising = g.fades.every((x, i) => i === 0 || x[1] >= g.fades[i - 1][1]);
    ok(!g.ended && g.bridgeAtGear === 1 && g.fades.length > 60 && g.fades[0][1] < 0.1 && mid && Math.abs(mid[1] - 0.5) < 0.08 && last[1] === 1 && rising && last[2] === 1 && Math.abs(last[3] - 1) < 1e-6,
      `SKY (${l}): GEAR UP on the bridge → the sky crossfades to stage 2: the fade ${g.fades[0][1].toFixed(2)} → ${mid ? mid[1].toFixed(2) : '?'} (1 s) → ${last[1]} (2 s), never back`);
    if (OUT) { const u = await open(`seed=7&bot=ace&look=${l}`, { dpr: 3 }); if (await waitFor(u.p, "window.__sw && window.__sw.state() === 'run' && window.__sw.R.car.gearTick >= 0 && window.__sw.R.car.t - window.__sw.R.car.gearTick >= 55", 70000)) await snap(u, `gearup-midfade-390-${l}`); await u.close(); }
    const after = await t.p.evaluate(() => ({ tex: window.__sw.view.info().textures, prog: window.__sw.view.info().programs, reqs: performance.getEntriesByType('resource').length, names: performance.getEntriesByType('resource').map(r => r.name), st: window.__sw.stutters() }));
    ok(after.tex === before.tex && after.prog === before.prog && after.reqs === before.reqs, `SKY (${l}): the crossfade loads NOTHING and compiles NOTHING (${before.tex} → ${after.tex} textures, ${before.prog} → ${after.prog} programs, ${before.reqs} → ${after.reqs} requests${after.reqs !== before.reqs ? ` — new: ${after.names.filter(n => !before.names.includes(n)).map(n => n.split('/').pop()).join(', ')}` : ''})`);
    ok(after.st.why.pic === 0 && after.st.why.shader === 0, `SKY (${l}): the stutter meter names no picture and no shader in the run (${JSON.stringify(after.st.why)})`);
    noErrors(t, `SKY ${l}`);
    await t.close();
  }
  // ?stage=1..4 pins a stage (no fade, whatever the GEAR UPs); the palette follows it
  const pal = [];
  for (const n of [1, 2, 3, 4]) {
    const t = await open(`seed=7&look=night&stage=${n}&panel=1`);
    ok(await waitFor(t.p, READY), `SKY: ?stage=${n}`);
    await sleep(250);
    const d = await t.p.evaluate(() => ({ stage: window.__sw.D[9], fade: window.__sw.D[10], text: document.querySelector('.sw-panel').textContent }));
    pal.push(d.stage === n - 1 && d.fade === 1 && new RegExp(`sky ${n} \\(`).test(d.text));
    await t.close();
  }
  ok(pal.every(Boolean), 'SKY: ?stage=1..4 pins one — the panel names it (purple · magenta · teal · midnight)');
  // a wide window: the picture across it, the band at its line — the picture's lower rows (the sun + the skyline)
  const t = await open('seed=7&look=day', { w: 1440, h: 900, dpr: 1 });
  ok(await waitFor(t.p, READY), 'SKY: 1440 × 900');
  const i = await t.p.evaluate(() => window.__sw.view.info());
  ok(Math.abs(i.band - 0.26) < 0.001 && i.skyTop > 0.3 && i.skyTop < 0.6, `SKY: 1440 × 900 — the band ${(i.band * 100).toFixed(0)} % of the height, the picture across the window from its row ${Math.round(i.skyTop * 720)} down to the horizon`);
  await t.close();
}

if (want('ghost')) {
  // THE GHOSTING (P2B — the owner's screenshots: glowing tube lines across the road + the sky in a run's first seconds, and behind the OUT
  // card). THE PROOF is read off the FINISHED PICTURE: the same frame is drawn twice — without the glow added, then with it — and read
  // back. A GLOW pixel = one the glow made brighter; a SOURCE pixel = a visible glowing thing in the picture without the glow (a tube's
  // own colour; the car's lamps: the disc around the car). EVERY glow pixel must lie within the blur's reach of a visible source
  // ("no glow away from a visible tube") — and the visible tubes must glow. Counted on the CSS grid (a cell = one point of the phone).
  const probe = () => {
    const s = window.__sw, v = s.view, gl = v.renderer.getContext(), i = v.info(), W = i.pxW, H = i.pxH, dpr = i.dpr, D = s.D, keep = D[8];
    const A = new Uint8Array(W * H * 4), B = new Uint8Array(W * H * 4);
    D[8] = 0;                                            // (no time passes between the two pictures: the same camera, the same car)
    v.frame(D, true); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, B);
    v.frame(D, false); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, A);
    D[8] = keep;
    const cw = Math.ceil(W / dpr), ch = Math.ceil(H / dpr), glow = new Uint8Array(cw * ch), src = new Uint8Array(cw * ch), cols = v.glowColors(), GL = 12, TOL = 12, R = 14;
    let srcPx = 0, litPx = 0;
    for (let y = 0; y < H; y++) {
      const cy = Math.min(ch - 1, Math.floor((H - 1 - y) / dpr));
      for (let x = 0; x < W; x++) {
        const o = (y * W + x) * 4, r = B[o], g = B[o + 1], b2 = B[o + 2], d = Math.max(A[o] - r, A[o + 1] - g, A[o + 2] - b2), c = cy * cw + Math.min(cw - 1, Math.floor(x / dpr));
        if (d >= GL) { if (d > glow[c]) glow[c] = d; }
        for (let k = 0; k < cols.length; k++) { const q = cols[k]; if (Math.abs(r - q[0]) <= TOL && Math.abs(g - q[1]) <= TOL && Math.abs(b2 - q[2]) <= TOL) { src[c] = 1; srcPx++; if (d >= GL) litPx++; break; } }
      }
    }
    // the car's lamps (their flares sit over them in the picture): the disc around the car is a source too
    const car = v.project(D[0], D[1]), CR = 48;
    const disc = (px, py, rad) => { for (let y = Math.max(0, Math.floor(py - rad)); y < Math.min(ch, py + rad); y++) for (let x = Math.max(0, Math.floor(px - rad)); x < Math.min(cw, px + rad); x++) if ((x - px) ** 2 + (y - py) ** 2 <= rad * rad) src[y * cw + x] = 1; };
    disc(car.x, car.y, CR);
    // (P2B) … and the roadside's small lights where the view says they stand: a lamp's glass, a chevron sign's face
    const lights = v.lights();
    for (const L of lights) disc(L[0], L[1], L[2] ? 46 : 30);
    // the blur's reach: a source cell covers the cells within R of it (two running passes)
    const near = new Uint8Array(cw * ch), row = new Uint8Array(cw * ch);
    for (let y = 0; y < ch; y++) { let last = -1e9; for (let x = 0; x < cw; x++) { if (src[y * cw + x]) last = x; if (x - last <= R) row[y * cw + x] = 1; } last = 1e9; for (let x = cw - 1; x >= 0; x--) { if (src[y * cw + x]) last = x; if (last - x <= R) row[y * cw + x] = 1; } }
    for (let x = 0; x < cw; x++) { let last = -1e9; for (let y = 0; y < ch; y++) { if (row[y * cw + x]) last = y; if (y - last <= R) near[y * cw + x] = 1; } last = 1e9; for (let y = ch - 1; y >= 0; y--) { if (row[y * cw + x]) last = y; if (last - y <= R) near[y * cw + x] = 1; } }
    let glowN = 0, stray = 0, worst = 0, at = null, srcN = 0;
    for (let c = 0; c < cw * ch; c++) { if (src[c]) srcN++; if (glow[c]) { glowN++; if (!near[c]) { stray++; if (glow[c] > worst) { worst = glow[c]; at = [c % cw, Math.floor(c / cw)]; } } } }
    const tw = v.twins();
    return { t: s.R.car.t, state: s.state(), glow: glowN, stray, worst, at, src: srcN, lit: srcPx ? litPx / srcPx : 0, cells: cw * ch, lights: lights.length, twins: tw.length, occluders: tw.filter(x => x.occluder).length, off: Math.max(0, ...tw.map(x => x.off)), mode: v.glowMode };
  };
  const line = r => `tick ${r.t} (${r.state}): ${r.glow} glow cells, ${r.stray} of them away from every visible source${r.at ? ` (the brightest +${r.worst} at ${r.at[0]}, ${r.at[1]})` : ''} · ${(r.lit * 100).toFixed(0)} % of the visible tubes glow · twins ${r.off.toFixed(3)} m off`;
  // a run nobody steers: TAP TO DRIVE, then the car drives straight off the first corner — the owner's own 5 s
  const drive = async (t, name, shots) => {
    const rows = [];
    await touch(t.cdp, 'touchStart', 195, 600); await touch(t.cdp, 'touchEnd');
    for (const at of [20, 70, 120, 170, 220, 270]) {
      if (!await waitFor(t.p, `window.__sw.state() !== 'run' || window.__sw.R.car.t >= ${at}`, 15000)) break;
      const r = await t.p.evaluate(probe);
      if (r.state !== 'run') break;
      rows.push(r);
      if (shots && (at === 20 || at === 120)) await snap(t, `${name}-t${at}`);
    }
    const outOk = await waitFor(t.p, "window.__sw.state() === 'out'", 30000);
    await sleep(120); const o1 = await t.p.evaluate(probe);            // (the shake is still on)
    await sleep(900); const o2 = await t.p.evaluate(probe);
    if (shots) await snap(t, `${name}-out`);
    return { rows, outOk, outs: [o1, o2] };
  };
  for (const [w, h] of [[390, 844], [402, 874], [430, 932]]) {
    const t = await open('seed=7&look=night', { w, h, dpr: 3 });
    ok(await waitFor(t.p, READY), `GHOST (${w} × ${h}): the lab, by night, the canvas at 3×`);
    const g = await drive(t, `ghost-fixed-${w}`, true), all = [...g.rows, ...g.outs];
    for (const r of all) console.log(`     ${line(r)}`);
    ok(g.rows.length >= 3 && g.outOk, `GHOST (${w} × ${h}): the run's first ${(g.rows[g.rows.length - 1].t / 60).toFixed(1)} s read ${g.rows.length} times, then the OUT card twice (in the shake + settled)`);
    ok(all.every(r => r.stray === 0), `GHOST (${w} × ${h}): NO GLOW AWAY FROM A VISIBLE TUBE — ${all.reduce((a, r) => a + r.stray, 0)} stray cells in ${all.length} pictures (${all.reduce((a, r) => a + r.glow, 0)} glow cells read)`);
    ok(all.every(r => r.glow > 800 && r.lit >= 0.9), `GHOST (${w} × ${h}): … and the visible tubes DO glow — ${all.map(r => `${(r.lit * 100).toFixed(0)} %`).join(' · ')} of their pixels are brighter with the glow`);
    ok(all.every(r => r.off < 1e-6 && r.mode === 'occluded' && r.occluders >= 6 && r.twins - r.occluders >= 4), `GHOST (${w} × ${h}): every twin was DRAWN on its original's own world matrix (the worst ${Math.max(...all.map(r => r.off))} off) — ${all[0].twins - all[0].occluders} glowing twins + ${all[0].occluders} occluders (depth only) in the glow's scene`);
    noErrors(t, `GHOST ${w}`);
    await t.close();
  }
  // THE TEST SEES THE GHOST: the same run on P2A's way (`?glow=p2a`) — the stray glow is there, the tubes themselves are dark
  {
    const t = await open('seed=7&look=night&glow=p2a', { dpr: 3 });
    ok(await waitFor(t.p, READY), 'GHOST (P2A\'s way): ?glow=p2a');
    const g = await drive(t, 'ghost-p2a-390', true), all = [...g.rows, ...g.outs];
    for (const r of all) console.log(`     ${line(r)}`);
    ok(all.filter(r => r.stray > 300).length >= 3 && Math.max(...all.map(r => r.off)) > 5, `GHOST (P2A's way): the test SEES it — ${all.map(r => r.stray).join(' · ')} stray glow cells a picture; the twins were drawn up to ${Math.max(...all.map(r => r.off)).toFixed(1)} m from their originals (the road window's own origin)`);
    ok(all.some(r => r.lit < 0.5), `GHOST (P2A's way): … and the real tubes had lost their glow (${all.map(r => `${(r.lit * 100).toFixed(0)} %`).join(' · ')} lit)`);
    await t.close();
  }
  // NO GLOW WHERE THE REAL TUBE IS HIDDEN: a tall dark wall put across the road (a test's prop) hides a stretch of both tubes — with the
  // occluders in the glow's depth the hidden stretch does not glow through; without them (`?glow=flat`) it does
  const walled = async q2 => {
    const t = await open(`seed=7&look=night&bot=ace${q2}`, { dpr: 3 });
    await waitFor(t.p, READY); await waitFor(t.p, "window.__sw.state() === 'run' && window.__sw.R.car.t >= 60");
    await t.p.evaluate(() => { const s = window.__sw; s.view.testWall(s.D[0], -(s.D[1] + 30)); });
    await t.p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    await t.p.evaluate(() => { const s = window.__sw; s.view.testWall(s.D[0], -(s.D[1] + 30)); });
    const r = await t.p.evaluate(probe);
    await snap(t, `ghost-wall${q2 ? '-flat' : ''}-390`);
    await t.close();
    return r;
  };
  // THE DRESSED ROAD (P2B): lamps + chevron signs glowing in the picture — a ghost on the late road, read three times
  {
    const t = await open('seed=7&look=night&bot=ace&from=4', { dpr: 3 });
    ok(await waitFor(t.p, READY), 'GHOST (the dressed road): a ghost on stage 5\'s road, by night');
    const rows = [];
    for (const at of [150, 330, 520]) { if (await waitFor(t.p, `window.__sw.state() !== 'run' || (window.__sw.R.car.t >= ${at} && window.__sw.view.info().signs >= 2)`, 30000)) { const r = await t.p.evaluate(probe); if (r.state === 'run') rows.push(r); } }
    for (const r of rows) console.log(`     ${line(r)} · ${r.lights} roadside lights on screen`);
    ok(rows.length >= 2 && rows.every(r => r.stray === 0 && r.lit >= 0.9) && rows.some(r => r.lights >= 3), `GHOST (the dressed road): with the lamps + the chevron signs glowing — ${rows.map(r => r.stray).join(' · ')} stray glow cells, ${rows.map(r => r.lights).join(' · ')} roadside lights on screen`);
    await snap(t, 'ghost-dressed-390');
    await t.close();
  }
  const wa = await walled(''), wb = await walled('&glow=flat');
  console.log(`     the wall — occluded: ${line(wa)}\n     the wall — flat:     ${line(wb)}`);
  ok(wa.stray === 0 && wa.glow > 500, `GHOST: a wall across the road hides a stretch of both tubes → NO glow shines through it (${wa.stray} stray cells; the rest of the tubes glow: ${wa.glow} cells)`);
  ok(wb.stray > 40 && wb.off < 1e-6, `GHOST: … and without the occluders (?glow=flat) the hidden tubes' glow DOES show on the wall (${wb.stray} stray cells) — the depth pre-pass is what hides it`);
}

if (want('road')) {
  // THE ROAD DRESSED (P2B). The pictures + the models are in BEFORE the first drive; the signs + the lamps stand where the COURSE says.
  for (const l of ['night', 'day']) {
    const t = await open(`seed=7&bot=ace&from=4&look=${l}`, { dpr: 3 });
    ok(await waitFor(t.p, READY), `ROAD (${l}): a ghost on stage 5's road`);
    const pics = ['asphalt.webp', 'asphalt-normal.webp', 'concrete.webp', 'concrete-normal.webp'].filter(f => t.reqs.some(r => r.includes(`assets/sideways/road/${f}`))), models = ['lamp.glb', 'sign.glb'].filter(f => t.reqs.some(r => r.includes(`assets/sideways/models/${f}`)));
    const i0 = await t.p.evaluate(() => ({ i: window.__sw.view.info(), warmed: window.__sw.warmed, props: document.getElementById('app').dataset.props || 'real' }));
    ok(pics.length === 4 && models.length === 2 && i0.i.roadPics === 4 && i0.i.props && i0.props === 'real' && i0.warmed === true, `ROAD (${l}): the asphalt (colour + roughness) + its normal map, the concrete + its normal map, the lamp + the sign's frame — asked for, uploaded and drawn BEFORE "TAP TO DRIVE" (${i0.i.programs} programs compiled)`);
    await t.p.evaluate(() => document.fonts.ready.then(() => true));          // (a web font still on its way is the page's opening, not the run's)
    const before = await t.p.evaluate(() => ({ tex: window.__sw.view.info().textures, prog: window.__sw.view.info().programs, reqs: performance.getEntriesByType('resource').length }));
    // 12 s of the road: every rebuild's signs + lamps against the course's own samples
    const r = await t.p.evaluate(() => new Promise(res => {
      const s = window.__sw, v = s.view, C = s.R.course, K = s.R.car, MASK = C.px.length - 1, t0 = performance.now();
      const out = { reads: 0, signs: 0, lamps: 0, maxSigns: 0, maxLamps: 0, wrong: [], outside: 0, bends: 0, calls: 0, hair: 0, onScreen: 0 };
      let lastBase = -1;
      const f = () => {
        if (s.state() !== 'run') return res({ ...out, ended: true });
        const k0 = Math.floor(K.idx / 8) * 8 - 96;
        const i = v.info(); out.calls = Math.max(out.calls, i.calls);
        if (k0 !== lastBase && s.D[4] === K.idx) {
          lastBase = k0; out.reads++;
          // what the course says for this window (the view's: 96 samples behind … 448 ahead; a lamp every 96 samples a side, staggered, never on a bridge)
          let wantS = 0, wantL = 0;
          for (let k = Math.max(0, k0); k < k0 + 544 && k < C.n; k++) { const m = k & MASK; if (C.pt[m]) wantS++; if (!C.pb[m] && (k % 96 === 0 || k % 96 === 48)) wantL++; }
          if (i.signs !== Math.min(40, wantS)) out.wrong.push(`signs ${i.signs} for ${wantS} at ${k0}`);
          if (i.lamps !== Math.min(16, wantL)) out.wrong.push(`lamps ${i.lamps} for ${wantL} at ${k0}`);
          out.signs += i.signs; out.lamps += i.lamps; out.maxSigns = Math.max(out.maxSigns, i.signs); out.maxLamps = Math.max(out.maxLamps, i.lamps);
          for (const L of v.lights()) { if (!L[2]) continue; if (Math.abs(L[2]) === 2) out.hair++; if (L[0] > 0 && L[0] < innerWidth && L[1] > 0 && L[1] < innerHeight) out.onScreen++; }
        }
        if (performance.now() - t0 < 12000) requestAnimationFrame(f); else res(out);
      };
      requestAnimationFrame(f);
    }));
    ok(!r.ended && r.reads >= 20 && r.wrong.length === 0, `ROAD (${l}): THE CHEVRONS + THE LAMPS come from the course — ${r.reads} windows read: every one holds exactly the signs its samples' \`pt\` say (${r.signs} in all, up to ${r.maxSigns} at once, ${r.hair} of them hairpins') and a lamp a side every 48 m (up to ${r.maxLamps})${r.wrong.length ? ` — ${r.wrong.slice(0, 2).join(' · ')}` : ''}`);
    ok(r.onScreen >= 10, `ROAD (${l}): the signs are ON SCREEN at 390 pt (${r.onScreen} sign-sightings in 12 s)`);
    // a sign stands on the OUTSIDE of its corner and its arrows point the way the corner bends (read off the view's own matrices)
    const side = await t.p.evaluate(async () => {
      const s = window.__sw, v = s.view, C = s.R.course, K = s.R.car, MASK = C.px.length - 1;
      let n = 0, bad = 0;
      for (let tries = 0; tries < 200 && n < 12; tries++) {
        await new Promise(r2 => requestAnimationFrame(r2));
        if (s.state() !== 'run') break;
        for (const L of v.lights()) {
          if (!L[2]) continue;
          // the nearest road sample on screen to the sign: is the sign on the side AWAY from the bend?
          let best = 1e9, bx = 0, bk = 0;
          for (let k = K.idx - 40; k < K.idx + 300; k++) { const q = v.project(C.px[k & MASK] / 1024, C.py[k & MASK] / 1024), d = (q.x - L[0]) ** 2 + (q.y - L[1]) ** 2; if (d < best) { best = d; bx = q.x; bk = k; } }
          const bend = Math.sign(L[2]);                               // + = the corner bends right → its outside is the LEFT of the road
          if (C.pc[bk & MASK] !== 0 && Math.abs(C.ph[bk & MASK]) < 5000) { n++; if (Math.sign(L[0] - bx) !== -bend) bad++; }
        }
      }
      return { n, bad };
    });
    ok(side.n >= 6 && side.bad === 0, `ROAD (${l}): every sign stands on the OUTSIDE of its corner (${side.n} read on screen, ${side.bad} on the wrong side)`);
    const after = await t.p.evaluate(() => ({ tex: window.__sw.view.info().textures, prog: window.__sw.view.info().programs, reqs: performance.getEntriesByType('resource').length, st: window.__sw.stutters(), i: window.__sw.view.info(), shadow: window.__sw.view.renderer.shadowMap.enabled }));
    ok(after.tex === before.tex && after.prog === before.prog && after.reqs === before.reqs && after.st.why.pic === 0 && after.st.why.shader === 0, `ROAD (${l}): the signs + the lamps coming up the road load NOTHING and compile NOTHING (${before.tex} → ${after.tex} textures, ${before.prog} → ${after.prog} programs, ${before.reqs} → ${after.reqs} requests; the stutter meter: ${JSON.stringify(after.st.why)})`);
    ok(l === 'day' ? after.shadow : !after.shadow, `ROAD (${l}): ${l === 'day' ? 'DRY + SUNLIT — the sun\'s shadow map is on (the lamps + the signs cast on the deck)' : 'NIGHT — no shadow map: the gloss, the pools and the glow'}`);
    console.log(`     ${l}: ${r.calls} draw calls in the busiest frame (P2A: ${l === 'night' ? 21 : 22}; the glow pass's depth pre-pass + the lamps, their pools, the signs, their faces + twins) · ${(after.i.tris / 1000).toFixed(1)}k triangles`);
    ok(r.calls <= 40, `ROAD (${l}): ${r.calls} draw calls with the road dressed (the line: 40)`);
    await snap(t, `road-390-${l}`);
    noErrors(t, `ROAD ${l}`);
    await t.close();
  }
  // the chevrons' own picture: four faces (day sharp · day hairpin · night sharp · night hairpin), two bold arrows each
  {
    const t = await open('seed=7&look=day');
    await waitFor(t.p, READY);
    const tex = await t.p.evaluate(() => { const c = window.__sw.view.signTex.image, g = c.getContext('2d'), at = (x, y) => Array.from(g.getImageData(x, y, 1, 1).data.slice(0, 3)); return { w: c.width, h: c.height, dayBg: at(40, 40), dayInk: at(200, 160), hairBg: at(552, 40), nightBg: at(40, 360), nightInk: at(200, 480), hairInk: at(712, 480) }; });
    ok(tex.w === 1024 && tex.h === 640 && tex.dayBg[0] > 240 && tex.dayBg[1] > 190 && tex.dayBg[2] < 60 && tex.dayInk[0] < 30 && tex.hairBg[0] > 200 && tex.hairBg[1] < 60 && tex.nightBg[0] < 20 && tex.nightInk[0] > 240 && tex.nightInk[1] > 170 && tex.hairInk[0] > 240 && tex.hairInk[1] < 80,
      `ROAD: THE CHEVRONS' picture — by day black arrows on yellow (${tex.dayBg}), a hairpin's white on red (${tex.hairBg}); by night amber neon (${tex.nightInk}) / a hairpin's hot red (${tex.hairInk}) on near-black`);
    await t.close();
  }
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
  // THE CALM CAMERA (P2B — ?cam=calm): half the sideways lead (± 5.5 m for ± 11), eased in; no shake at OUT; the car + the next corner stay on screen
  const lead = async q2 => {
    const u = await open(`seed=5&bot=ace&look=day${q2}`);
    await waitFor(u.p, READY);
    const m = await u.p.evaluate(secs => new Promise(res => {
      const s = window.__sw, C = s.R.course, K = s.R.car, MASK = C.px.length - 1, t0 = performance.now();
      let n = 0, carOff = 0, nextOff = 0, maxLead = 0, sum = 0, jerk = 0, last = null;
      const f = () => {
        if (s.state() !== 'run') return res({ n, carOff, nextOff, maxLead, mean: sum / Math.max(1, n), jerk: jerk / Math.max(1, n), ended: true, calm: s.view.calm });
        const car = s.view.project(s.D[0], s.D[1]), at = s.view.camAt(), ld = at[0] - s.D[0];
        let k = K.idx; while (C.pc[k & MASK] === 0 && k < K.idx + 60) k++;
        const nx = s.view.project(C.px[k & MASK] / 1024, C.py[k & MASK] / 1024);
        n++; if (car.x < 14 || car.x > innerWidth - 14) carOff++; if (nx.x < 0 || nx.x > innerWidth || nx.y < 0 || nx.y > innerHeight) nextOff++;
        maxLead = Math.max(maxLead, Math.abs(ld)); sum += Math.abs(ld); if (last != null) jerk += Math.abs(ld - last); last = ld;
        if (performance.now() - t0 < secs * 1000) requestAnimationFrame(f); else res({ n, carOff, nextOff, maxLead, mean: sum / n, jerk: jerk / n, calm: s.view.calm });
      };
      requestAnimationFrame(f);
    }), 20);
    await u.close();
    return m;
  };
  const normal = await lead(''), calm = await lead('&cam=calm');
  console.log(`     the camera's sideways lead over 20 s (m): normal — the most ${normal.maxLead.toFixed(1)}, mean ${normal.mean.toFixed(1)}, ${(normal.jerk * 60).toFixed(1)} m / s of lead change · calm — the most ${calm.maxLead.toFixed(1)}, mean ${calm.mean.toFixed(1)}, ${(calm.jerk * 60).toFixed(1)} m / s`);
  ok(calm.calm === true && normal.calm === false && calm.maxLead <= 5.6 && calm.maxLead < normal.maxLead * 0.66 && calm.mean < normal.mean * 0.66 && calm.mean > normal.mean * 0.3, `CALM CAMERA: about HALF the sideways lead — the most ${calm.maxLead.toFixed(1)} m (normal ${normal.maxLead.toFixed(1)}), mean ${calm.mean.toFixed(1)} m (normal ${normal.mean.toFixed(1)})`);
  ok(calm.jerk < normal.jerk * 0.5, `CALM CAMERA: a steadier view — the lead moves ${(calm.jerk * 60).toFixed(1)} m a second (normal ${(normal.jerk * 60).toFixed(1)})`);
  ok(calm.n > 500 && calm.carOff === 0 && calm.nextOff <= calm.n * 0.08, `CALM CAMERA: the car is on screen every frame; the next corner's start in ${calm.n - calm.nextOff} of ${calm.n} frames (normal: ${normal.n - normal.nextOff} of ${normal.n} — the price of the smaller lead)`);
  // … and no shake at OUT: the camera's target does not move in the crash's first frames
  const shake = async q2 => {
    const u = await open(`seed=7&look=night${q2}`);
    await waitFor(u.p, READY);
    await touch(u.cdp, 'touchStart', 195, 600); await touch(u.cdp, 'touchEnd');
    await waitFor(u.p, "window.__sw.state() === 'out'", 30000);
    const m = await u.p.evaluate(() => new Promise(res => { const s = window.__sw, cam = s.view.scene.children; let n = 0, wob = 0; const pos = []; const f = () => { const c = s.view.camPos(); pos.push(c[0] - s.view.camAt()[0]); if (++n < 14) requestAnimationFrame(f); else res(Math.max(...pos.map(Math.abs))); }; requestAnimationFrame(f); }));
    await u.close();
    return m;
  };
  const sh0 = await shake(''), sh1 = await shake('&cam=calm');
  ok(sh0 > 0.05 && sh1 < 1e-6, `CALM CAMERA: NO SHAKE at OUT (the camera leaves its line by ${sh1.toFixed(3)} m; the normal camera's shake: ${sh0.toFixed(2)} m)`);
}

if (want('shots')) {
  // a ghost mid-drift on the same road at every size, day AND night, the real car — LOOK at them
  const DRIFT = "(() => { const s = window.__sw, K = s.R.car; return s.state() === 'run' && K.corners >= 2 && Math.abs(K.h - K.v) > 2600 && K.held === 1; })()";
  // EVERY SKY STAGE at every phone size (the variety check: the road must read crisply against each) + the wide window
  for (const [w, h, dpr] of [[390, 844, 3], [402, 874, 3], [430, 932, 3], [1440, 900, 1]]) for (const l of ['day', 'night']) for (const n of (w > 1000 ? [1, 3] : [1, 2, 3, 4])) {
    const t = await open(`seed=7&bot=ace&from=3&look=${l}&stage=${n}`, { w, h, dpr });
    const got = await waitFor(t.p, READY) && await waitFor(t.p, DRIFT, 40000);
    await snap(t, `stage-${w}x${h}-${l}-${n}`);
    const i = await t.p.evaluate(() => window.__sw.view.info());
    ok(got && i.look === l && i.stage === n - 1, `SHOTS: ${w} × ${h} · ${l} · sky ${n} — mid-drift (${i.calls} draw calls, ${(i.tris / 1000).toFixed(1)}k triangles, @${i.dpr})`);
    noErrors(t, `SHOTS ${w} ${l} ${n}`);
    await t.close();
  }
  for (const l of ['day', 'night']) {
    const t = await open(`seed=7&bot=ace&look=${l}&car=box`, { dpr: 3 });
    ok(await waitFor(t.p, READY) && await waitFor(t.p, DRIFT, 40000), `SHOTS: ?car=box · ${l} — the box wedge`);
    await snap(t, `box-390-${l}`);
    await t.close();
  }
  for (const [name, q2] of [['paint-cyan', 'paint=19e3ff'], ['paint-gold', 'paint=ffc233'], ['from-stage-9', 'from=8'], ['calm-camera', 'cam=calm&from=3'], ['stage-1-road', 'stage=1']]) {
    const t = await open(`seed=7&bot=ace&look=night&${q2}`, { dpr: 3 });
    ok(await waitFor(t.p, READY) && await waitFor(t.p, DRIFT, 40000), `SHOTS: ?${q2}`);
    await snap(t, `${name}-390-night`);
    await t.close();
  }
}

if (want('speed')) {
  // the hardest road (?from=8: the table's last stage), a ghost driving, 390 × 844 @3 — FULL SHARPNESS, pinned (?tier=2: the canvas at 3×,
  // the soft pass at 1.5×) — a 4× CPU throttle
  const rows = [];
  for (const [l, car] of [['night', ''], ['day', ''], ['night', '&car=box'], ['day', '&car=box']]) {
    const t = await open(`seed=3&bot=ace&from=8&tier=2&look=${l}${car}`, { dpr: 3 });
    ok(await waitFor(t.p, READY) && await waitFor(t.p, "window.__sw.state() === 'run' && window.__sw.R.car.t > 120") && await t.p.evaluate(() => window.__sw.view.info().dpr === 3), `SPEED (${l}${car ? ' · box' : ''}): a ghost on the hardest road, the canvas at 3×`);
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
    ok(r.calls <= 40, `SPEED (${l}${car ? ' · box' : ''}): ${r.calls} draw calls in the busiest frame, the sky + the water + the clouds in them (the line: 40, the other 3D games')`);
    ok(r.grew < 3, `SPEED (${l}${car ? ' · box' : ''}): ZERO GARBAGE IN PLAY — the heap grew ${r.grew.toFixed(2)} MB in ${SECS} s of driving (no collection ran it down: it was never filled)`);
    noErrors(t, `SPEED ${l}`);
    await t.close();
  }
  const real = rows.find(r => r.l === 'night' && !r.car), box = rows.find(r => r.l === 'night' && r.car);
  if (real && box) console.log(`     draw calls — the real car ${real.calls} · the box car ${box.calls} (night); ${rows.find(r => r.l === 'day' && !r.car).calls} · ${rows.find(r => r.l === 'day' && r.car).calls} (day)`);
}

if (want('stutters')) {
  // A WHOLE RUN at 4× CPU, from the start line: a sharp ghost on the real road, through its GEAR UPs, FULL SHARPNESS — every frame over
  // 20 ms counted + NAMED by the page's own stutter meter. (The beelink's headless Chromium stalls once ≈ 2 min into its life whatever
  // the page does — a `frame` of 250 ms+ there is that, named in the line.)
  const S = Number(process.env.STUTTER_S) || 75;
  for (const l of ['night', 'day']) {
    // (the throttle goes on while the page is still opening: the warm-up, the start and the whole run are a slow phone's)
    const t = await open(`seed=5&bot=ace&look=${l}&tier=2`, { dpr: 3 });
    await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    ok(await waitFor(t.p, "window.__sw && window.__sw.state() === 'run'", 120000), `STUTTERS (${l}): everything warmed, the ghost is off the start line (4× CPU)`);
    const end = Date.now() + S * 1000;
    while (Date.now() < end && await t.p.evaluate(() => window.__sw.state() === 'run')) await sleep(500);
    const r = await t.p.evaluate(() => { const s = window.__sw, K = s.R.car; return { frames: s.meter.n, calls: s.view.meter.calls, t: K.t, stage: K.stage, corners: K.corners, st: s.stutters(), tier: s.tiers.get(), dpr: s.view.info().dpr, state: s.state() }; });
    await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const why = Object.entries(r.st.why).filter(([, n]) => n).map(([k, n]) => `${k} ${n}`).join(' · ') || 'none';
    console.log(`     ${l}: a whole run at 4× CPU — ${(r.t / 60).toFixed(0)} s driven, ${r.corners} corners, ${r.stage} GEAR UPs · ${r.frames} frames · over 20 ms: ${r.st.n} (${why}) · worst ${r.st.worst.toFixed(0)} ms · ${r.calls} draw calls · @${r.dpr} (tier ${r.tier})${r.st.list.length ? ` · the list: ${r.st.list.slice(0, 6).map(x => `${x.why} ${x.ms.toFixed(0)} ms @t${x.tick} (ours ${x.js.toFixed(1)})`).join(', ')}` : ''}`);
    const named = r.st.n - (r.st.why.frame || 0), stall = r.st.list.filter(x => x.why === 'frame' && x.ms >= 95).length;
    ok(r.t > 40 * 60 && r.stage >= 1, `STUTTERS (${l}): the run is a real one — ${(r.t / 60).toFixed(0)} s, ${r.stage} GEAR UP(s) crossed`);
    ok(named === 0, `STUTTERS (${l}): NO frame over 20 ms has a cause of ours — no road rebuild, picture, shader, page write, GEAR UP, tier or look step (${why})`);
    ok(r.st.n - stall <= Math.max(2, Math.round(r.frames * 0.002)), `STUTTERS (${l} · 4× CPU): ${r.st.n} of ${r.frames} frames over 20 ms in the whole run${stall ? ` (${stall} of them the test browser's own long stall)` : ''}`);
    noErrors(t, `STUTTERS ${l}`);
    await t.close();
  }
}

if (want('alloc')) {
  // ZERO GARBAGE IN PLAY (HIGH RISE's guard — tests/integration/highrise-alloc.mjs — the same accounting): Chromium's allocation sampler at a
  // rate that sees (nearly) every allocation, a ghost on the hardest road. A 12-byte allocation is a BOXED NUMBER (Chromium's way of holding
  // a fraction in a function its optimizer has not reached; Safari allocates nothing for one) — anything else is an OBJECT, garbage in every
  // engine: what the guard counts, charged to the code that made it.
  const S = Number(process.env.ALLOC_S) || 15;
  for (const l of ['night', 'day']) {
    const t = await open(`seed=3&bot=ace&from=8&tier=2&look=${l}`, { dpr: 3 });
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
    const sum = { own: [0, 0, 0], three: [0, 0, 0], other: [0, 0, 0], engine: [0, 0, 0] }, top = new Map(), top3 = new Map();
    for (const q of profile.samples || []) {
      const [who, name] = site.get(q.nodeId) || ['engine', '?'], kind = q.size === 12 ? 1 : seen.get(`${q.nodeId}:${q.size}`) >= 3 ? 0 : 2;
      sum[who][kind] += q.size;
      if (kind === 0 && who === 'own') top.set(`${name} (${q.size} bytes)`, (top.get(`${name} (${q.size} bytes)`) || 0) + q.size);
      if (kind === 0 && who === 'three') top3.set(`${name} (${q.size} bytes)`, (top3.get(`${name} (${q.size} bytes)`) || 0) + q.size);
    }
    const kb = v => (v / 1024 / S).toFixed(1);
    console.log(`     ${l}: objects made again and again — the lab's own code ${kb(sum.own[0])} KB / s · three.js ${kb(sum.three[0])} · the engine's own ${kb(sum.engine[0] + sum.other[0])} — once only: own ${kb(sum.own[2])} · three.js ${kb(sum.three[2])} — boxed numbers: own ${kb(sum.own[1])} · three.js ${kb(sum.three[1])} KB / s (${restarts} restarts in ${S} s)`);
    for (const [name, v] of [...top].sort((a, b) => b[1] - a[1]).slice(0, 5)) console.log(`       ${kb(v).padStart(6)} KB / s  ${name}`);
    for (const [name, v] of [...top3].sort((a, b) => b[1] - a[1]).slice(0, 6)) console.log(`       three.js ${kb(v).padStart(6)} KB / s  ${name}`);
    ok(sum.own[0] / 1024 / S <= 4, `ALLOC (${l}): ZERO GARBAGE IN PLAY — the lab's own code makes ${kb(sum.own[0])} KB of objects a second while a run is driven (the line: 4 — HIGH RISE's is 12)`);
    // (P2A: THE SOFT PASS is one more render call a frame — three.js's own lists cost ≈ 7 KB / s a call; the soft pass + the glow pass each
    //  draw a scene of their own, two objects, so a call's cost is its floor. P1's lines were 45 / 30; measured now 48 / 30)
    ok(sum.three[0] / 1024 / S <= (l === 'night' ? 56 : 37), `ALLOC (${l}): three.js makes ${kb(sum.three[0])} KB / s of its own (its line: ${l === 'night' ? 56 : 37} — its render lists: the soft pass, a pass more under the bloom)`);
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
        await p.goto(guardUrl(`${BASE}/sideways-lab?seed=11&steer=one&look=${l}`, 'sideways-lab'), { waitUntil: 'load' });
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
        const E = await import('../../js/games/sideways/engine.js'), v = E.replay(11, r.last.log, E.tuneOf({ steer: 0 }));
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
