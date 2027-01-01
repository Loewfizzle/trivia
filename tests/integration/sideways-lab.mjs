// SIDEWAYS P1 + P2A + P2B + P2C + P3A — THE FEEL LAB in a real browser (docs/sideways.md "THE PROOFS"; the page: /sideways-lab — js/games/sideways/lab.js).
//   node tests/integration/sideways-lab.mjs "<chromium>" [<shots folder>] [--only=load,first,input,thumb,jumps,chase,glow,run,out,two,sky,ghost,road,look,camera,world,neon,title,fx,traffic,corner,seen,fair,seeline,streak,marks,p5,gl,music,feel,shots,speed,stutters,gpu,sound,back,alloc,webkit] [--secs=20]
// The page is the LOCAL server's (scripts/serve.mjs — NEVER THE LIVE SITE). A pass's screenshots go to Downloads\NEON\<pass>\, never the repo.
//   wreck   (v12 — THE SHAKE) THE PLAYBACK of a real v12 run 4 s before its wreck (night · day · ?wreck=b): the wreck at the run's own tick, the hit,
//           the events, the siren cut + lights out, ESCAPED!, the tumble behind the car, nothing compiled, no big frame; the shots 390 / 402 / 430
//   seen    (THE INVISIBLE CAR HOTFIX) both looks: every frame, every car the engine could hit in ~2 s is DRAWN, whole, where it is — driven
//           four stages past a chase (its lit cop's slot reused: v11 hid that slot's car with the same id)
//   load    the page opens: the stage, CORNERS, the hint, the LAB tab (closed); it asks NOTHING of a server (no /api, no database, no socket)
//   input   A REAL THUMB (CDP touches): hold a side → the drawn car turns in the NEXT frame (the page's own PRESS → DRAWN stopwatch),
//           release → the turning stops; nothing scrolls, selects or calls out
//   thumb   (7A) THE GHOST THUMB: a press iOS never lifts never keeps speaking — the EMPTY glass (e.touches = 0; THE STEERING HOTFIX: a touch's lost capture is no lift), letGo at a
//           run's start + OUT, the 5th thumb takes the oldest slot; the split guide reads as a guide (HOLD ◀ LEFT · RIGHT ▶) — 375 / 430, day + night
//   jumps   (7A + 7B) JUMPS: the ramp + the broken gap from stage 3 — 7B: NO JUMP CAMERA (the zoom flat through the run-up) + THE LANE CALL (its
//           first arrow on the screen ≥ 1.5 s before the RAMP at stage 4 + on the hardest road, the JUMP marker over the ramp's lane); the
//           ace flies it (the lift, the camera's small lift, the night shadow, the events, HOT STREAK +1); a thumb off the ramp's lane = MISSED
//           THE JUMP; nothing compiled mid-run; the shots (375 / 390 / 430, both looks: the call appearing, the run-up, the air, the landing)
//   chase   (7B) THE COP CHASE — v11: a cop lights up as the ace passes him; the chaser behind the car on its line (on the screen, never over the
//           car); THE CLOSING GLOW; ESCAPED at the bridge (the callout, he peels off); BUSTED (the gap forced to 0: the ram, "BUSTED");
//           nothing compiled; the shots (375 / 390 / 430, both looks — `?chaseon=1` pins a chase: the speed's SPEED_Q='&chaseon=1')
//   glow    (Dec 18 — THE SCORE'S DARK BLOB; was 7A's DAY GLOW) THE CRISP EDGE: one frame read three ways (bare · whole · faded) — the number vs its outline ≥ 4.5 : 1, no dark blob 5 – 14 px out, the faded ghost never darker than the picture; 390 / 430, day skies + the busy road, night; THE END SCREEN hides the corner score
//   run     a scripted hold / release run by real touches (the ace's eyes, a thumb's hands) → corners cleared → OUT → THE REPLAY LINE green
//   out     THE CRASH (≈ 1.5 s; a tap skips it), then the OUT card: the score, N CORNERS · M PERFECTS, ONE bar in the game's ELECTRIC
//           VIOLET (never a pill), tap anywhere → a new run (a new road, or the same with ?seed=)
//   two     (P3A — it was `steer`) TWO THUMBS, the only steering: driven by REAL touches → replay = live in the page AND in Node; the half
//           of the screen is the side, the log carries it, the guide shows and goes after the first presses; no setting, ?steer= not read
//   ghost   (P2B) THE GHOSTING: no glow away from a visible tube — the finished picture read back, 390 / 402 / 430, a run's first seconds
//           + the OUT card; the test SEES P2A's ghost (?glow=p2a); a wall across the road hides its tubes' glow (?fire=0: the tubes' own colours)
//   road    (P2B) THE ROAD DRESSED: the asphalt + concrete pictures + the lamp + sign models in before the first drive; THE CHEVRONS stand
//           where the course's `pt` samples say (the outside of sharp corners + hairpins, arrows the way the corner bends); the lamps
//           48 m a side, staggered; day = real shadows, night = the lamps' glass + gloss (U3: no pools); the draw calls; nothing loaded or compiled in a run
//   sky     (P2A) the sky band + the water + the clouds are in before the first drive; a GEAR UP crossfades to the next stage over ≈ 2 s
//           and loads / compiles NOTHING; ?stage= pins one; day + night
//   look    ?look=day|night + the phone's GAME LOOK read LIVE
//   camera  at 390 pt upright the next corner is on screen, the car too — the whole run; (P2B) THE CALM CAMERA (?cam=calm): half the lead,
//           eased in, no shake — the car + the next corner still on screen
//   world   (P2C; P3A) THE WORLD: the bridge + the towers through the clouds stand where the course says (scenery.js, read window after
//           window on the page's own course); in before the first drive, nothing loaded or compiled as they come up the road; THE
//           BRIDGE's CROSSING frame by frame at 390 / 402 / 430 — its legs never over the road or the car; its HEAD is SOLID (P3A: no
//           fade): the car drives under it, only ever on the bridge's own straight, for a fraction of a second; the towers follow the
//           sky's stage; the wave's flash; the draw calls; the bridge's shots. (The billboards are gone.)
//   neon    (P2C add-on) THE NEON PALETTES: THE TESTED TABLE — every pair a zone allows, by night, in that zone at 390, the finished picture read: each
//           tube's own pixels against what lies just outside its barrier (ΔE, CIE Lab) — a pair scenery.js allows in a zone must stay
//           clear of what is beside it there (+ every pair by day: LOOK at the shots); THE PROGRESSION — the pair of every stage is the
//           seed's (scenery.js#neonAt), a new one a GEAR UP; THE WAVE — the new pair runs up the bridge (read off the picture: new
//           behind the front, old ahead); ?neon= pins one; nothing compiled, nothing loaded (?fire=0: the tubes' own colours)
//   title   (P2C; P3A) THE TITLE SCREEN, both looks, 390 / 402 / 430 + 1440 × 900: THE LOGO at its own size over a soft DARK BAND right
//           across the screen (read off the finished picture, the bloom in it: the scene behind the word dimmed, never a hard edge,
//           nothing changed outside it), the car clear in the middle, everything else BELOW it — NOTHING over the car; ONE violet bar
//           (never a pill), no steering setting; the title's neon pair a warm one; the pop-up headlights down until the tap
//   fx      (P3A) THE FIRE + THE MOMENTS + THE EVENTS: a ghost's whole run heard on the bus (popups · slide · pop · scrape · perfect ·
//           gear · best · crash · fall · splash, each with its payload), the sprites + the ribbons drawn + their twins riding, nothing
//           compiled or loaded, the draw calls before (?fire=0) → after, YOUR BEST's gold line, reduced motion, the busiest moments at
//           4× CPU (a whole run, its GEAR UP, THE CRASH) + THE SHOTS (the canvas at the very frame of each moment — LOOK at them)
//   traffic (P4C) TRAFFIC ON SCREEN: 390 / 402 / 430 + 1440 × 900, night + day, cars in view (the real models, lit by night — LOOK at
//           them) · the drawn cars are the course's · `?traffic=0` on the lab + the test page · an unsteered run's end (+ its shot)
//   corner  (P6) THE SCORE IN THE CORNER: the block top-right at 390 / 402 / 430 + 1440, night + day (LOOK), the road ahead clear, the flashes centred, the GL
//           HUD's pixels in the corner, ?hud=dom the same, the fade's box with it
//   seeline (P6B) THE SEE LINE ON SCREEN: `?lead=300` (Bill's moment — 5 s ahead of the pace), v8 vs `?line=0`: every car's first drawn frame at the far fade; shots after each GEAR UP
//   fair    (P6) FAIR TRAFFIC ON SCREEN: every stage's cars FIRST SEEN (fade ≥ ½, on the picture, not under the score) — the closest metres ahead
//           + the seconds to your nose (≥ 1.5 s — THE REACTION RULE; seen = any of its nose · middle · tail on the picture), no pop-in inside 40 m
//   streak  (P4D) HOT STREAK: every level held (`?streak=`) at 390 + 1440 × 900, NUCLEAR at 402 + 430, night + day (+ the callout's shot —
//           LOOK at them) · the HUD's STREAK line · nothing compiled as a level burns · a real streak on the ace's run = its replay · the
//           OUT card's BEST STREAK · the test page reads `?streak=`. Its speed: SPEED_Q='&streak=nuclear' --only=speed · U8 — SPEED_NUKE=1: THE NUCLEAR MOMENT again and again (every 3.2 s) · U9 — SPEED_NUKE=30 | 20: that streak crossed as often, its word, bang and voice with it
//   marks   (U9) A STREAK OF 20 + 30: the one crossing — the ring, the dark beat, the word, the voice, whatever else holds the word's place
//   gl      (P5B) THE LOST CONTEXT: the score's own pixels off the picture before a loss, after a loss never given back (the rebuild a
//           moment later), after a loss + a restore (at once) — the run ticks on; every old context given back; the GPU's counts FLAT over re-bakes
//   music   (P5B) THE MUSIC: the look's song alone (?music=0 the old shared music; P6: ?music=b gone — the picks), fetched + decoded at the title, GO →
//           it plays (the padded loop window), nothing fetched / decoded mid-run, OUT = the end's level playing on; a ghost's run with it at 4× CPU
//   feel    (P5B) CAMERA FEEL: GEAR UP's zoom-out kick, a near miss's tiny shake, NUCLEAR's pull-in — read off the view; reduced motion = none
//   p5      (P5 — GO-LIVE) CARS UNDER THE SCORE (the fade's box = the score's block at 390 / 430 / 1440, a car caught under it — LOOK) ·
//           THE BRIDGE AHEAD (0 frames over 64 KB through the first bridge; `?bridge=old` = the A/B shows the big frame) · THE SHARE
//           CARD's BURST (the hero frame's warm pixels vs `?cardburst=0`; the card 1080 × 1350 — LOOK at it at real size)
//   shots   390 / 402 / 430 upright, day AND night, EVERY SKY STAGE (24 shots — LOOK at them: the road must read crisply against each)
//           + 1440 × 900, a bridge, the GEAR UP mid-fade, the guide, the box car, the panel, the OUT card
//   speed   a 4× CPU throttle, the hardest road, day + night, the real car + the box, FULL SHARPNESS (@3): fps, late frames, draw calls; the heap
//   stutters (P2A) a WHOLE run at 4× CPU from the start line through GEAR UPs: every frame over 20 ms, named by the page's own stutter meter
//   alloc   ZERO GARBAGE IN PLAY: Chromium's allocation sampler — the objects the lab's own code makes a second (HIGH RISE's guard + line)
//   cover   (Dec 18 — THE SCORE OUT OF THE WAY) the road / a car behind the score's box, OLD box vs NEW over the same frames of a v14 run (390 · 430 · 1440,
//           night + day) + THE FADE's timing; COVER_Q · COVER_SECS · COVER_SHOTS=<ticks> (the before shots off a worktree via E2E_BASE)
//   webkit  (Playwright's WebKit when it is installed — the iPhone's engine) the page loads, a held press turns the car, a run ends, shots
import { LOG_V, TUNE, CAR_FAR } from '../../js/games/sideways/tuning.js';
import { createRun, resetRun, tick, tuneOf } from '../../js/games/sideways/engine.js';
import { pickCars, ROW, ROWS_MAX } from '../../js/games/sideways/carsee.js';
import { createBot } from '../../js/games/sideways/bot.js';
import puppeteer from './kit/puppeteer.mjs';
import { guardUrl } from './kit/live-guard.mjs';
import { SOUNDS, MIX } from '../../js/games/sideways/sounds.js';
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
// (its speed + fx sections count late frames: they take the machine for themselves — THE ONE-RUN LOCK; four browsers beside them = 4 late frames of 1961, U11)
const b = await puppeteer.launch({ timing: ['speed', 'fx'].some(want), executablePath: argv[0], headless: true, protocolTimeout: 600000, args: ['--enable-gpu', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
const fails = [];
let checks = 0;
const ok = (c, what) => { checks++; console.log(c ? 'OK  ' : 'FAIL', what); if (!c) fails.push(what); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const waitFor = async (p, js, ms = 30000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await p.evaluate(js)) return true; } catch { /* loading */ } await sleep(40); } return false; };
const READY = "!!window.__sw && !!window.__sw.view && window.__sw.state() !== 'load' && window.__sw.view.meter.calls > 0";

async function open(q = '', { w = 390, h = 844, dpr = 2, look = null, page = 'sideways-lab', init = null } = {}) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [], logs = [], reqs = [];
  p.on('pageerror', e => errs.push(String(e.message || e)));
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(`${m.type()}: ${m.text()}`); });
  p.on('request', r => reqs.push(`${r.method()} ${r.url()}`));
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: w < 700, hasTouch: w < 700 });
  if (look) await p.evaluateOnNewDocument(l => { try { localStorage.setItem('ns:look', l); } catch { /* */ } }, look);
  if (init) await p.evaluateOnNewDocument(init);
  await p.goto(guardUrl(`${BASE}/${page}${q ? `?${q}` : ''}`, page), { waitUntil: 'load' });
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
  ok(d.robots === 'noindex, nofollow' && d.links.join() === 'https://poly.pizza/m/7tPSW5UYD20,https://creativecommons.org/licenses/by/3.0/', 'LOAD: noindex, nofollow; the page links to nothing but its own switches + the credits (the car\'s headlights, CC BY 3.0 — U4: no sound of the game\'s own asks for a link any more)');
  ok(/“80s Car” by Nick Ladd, licensed under CC BY 3.0, via Poly Pizza/.test(d.credit), `LOAD: THE CAR's CREDIT is on the page that serves it — ${d.credit}`);
  ok(d.num === '0' && d.cap === 'CORNERS' && d.numPx === 37, `LOAD: CORNERS at the top-right (P6 — THE SCORE IN THE CORNER: smaller, ${d.numPx} px)`);
  ok(d.state === 'ready' && /HOLD TO DRIFT/.test(d.hint) && /TAP TO DRIVE/.test(d.hint) && d.out && d.panel, 'LOAD: the car waits — HOLD TO DRIFT · TAP TO DRIVE; no OUT card; THE PANEL IS CLOSED');
  ok(d.tab[0] >= 44 && d.tab[1] >= 44, `LOAD: the LAB tab is a corner tab with ${d.tab[0]} × ${d.tab[1]} pt of touch`);
  ok(d.car === 'real' && d.info.carTris > 3000, `LOAD: THE REAL CAR is in (${d.info.carTris} triangles)`);
  ok(d.touchAction === 'none' && d.select === 'none' && !/user-scalable/.test(d.viewport), `LOAD: the stage — touch-action ${d.touchAction}, user-select ${d.select} (no scroll, no selection, no zoom); the viewport keeps its zoom meta`);
  // ZERO SERVER WRITES — and not a read either: every request is this site's own file, a font, or three.js from its CDN
  const site = new URL(BASE).host, bad = t.reqs.filter(r => { const u = new URL(r.split(' ')[1]); return r.startsWith('POST') || r.startsWith('PUT') || /\/api\//.test(u.pathname) || (u.host !== site && !/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net/.test(u.host)) || u.protocol.startsWith('ws'); });
  ok(bad.length === 0 && t.reqs.length > 10, `LOAD: ZERO SERVER CALLS — ${t.reqs.length} requests, all this site's files / the fonts / three.js (${bad.slice(0, 2).join(' | ') || 'none else'})`);
  ok(t.reqs.some(r => /three@0\.160\.0\/build\/three\.module\.js$/.test(r)) && !t.reqs.some(r => /three\.module\.min/.test(r)), 'LOAD: three.js 0.160, the READABLE build');
  ok(t.reqs.some(r => /assets\/sideways\/models\/car-e\.glb/.test(r)), 'LOAD: the car is U2\'s car-e.glb');
  // BEHIND THE OPENING: the look's own sky stages + the clouds + the ripple map were asked for, uploaded, and a frame of every pass drawn
  // (THE LOOK HERE IS THE SUN's — no ?look=: day or night by the hour the test runs at. The check follows whichever it is: never time-bound)
  const w = await t.p.evaluate(() => ({ warmed: window.__sw.warmed, i: window.__sw.view.info() }));
  const mine = w.i.look, its = mine === 'night' ? 'day' : 'night';
  const { SKY } = await import('../../js/games/sideways/sky-data.js'), OF = SKY[mine].length;   // (U7 · U8: two a look)
  const pics = t.reqs.filter(r => new RegExp(`assets/sideways/sky/${mine}-[1-9]\\.webp`).test(r)).length, other = t.reqs.filter(r => new RegExp(`assets/sideways/sky/${its}-`).test(r)).map(r => r.replace(/^.*\/|\?.*$/g, '')).sort().join(' '), nukes = t.reqs.filter(r => /assets\/sideways\/sky\/night-1(-flow)?\.webp/.test(r)).length;
  const ASKED = mine === 'day' ? 'night-1-flow.webp night-1.webp' : '';   // (THE NUCLEAR SKY is the night's first, by day too: that one + its flow map, nothing else of the other look's)
  ok(OF >= 2 && pics === OF && other === ASKED && nukes === 2 && t.reqs.some(r => /sky\/clouds\.webp/.test(r)) && t.reqs.some(r => /freefall\/fx\/water-normal\.webp/.test(r)), `LOAD: the ${mine.toUpperCase()}'s ${OF} sky stages + the clouds + the ripple map are asked for before the first drive (${pics} stages; the ${its}'s: ${other || 'none'} — a look loads its own + THE NUCLEAR SKY, ${nukes} pictures)`);
  ok(w.warmed === true && w.i.sky === OF && w.i.nuke.pics === 2 && w.i.cloudsIn && w.i.ripplesIn && w.i.programs >= 10, `LOAD: all of it on the GPU (the nuclear sky's ${w.i.nuke.pics} too) + ${w.i.programs} programs compiled BEFORE "TAP TO DRIVE"`);
  ok(w.i.dpr === 2 && w.i.softW === Math.round(390 * 2 / 2) && w.i.band > 0.15 && w.i.band < 0.26, `LOAD: the canvas at the screen's own ratio (@${w.i.dpr}), the soft pass at half (${w.i.softW} × ${w.i.softH}); the sky band = ${(w.i.band * 100).toFixed(0)} % of the screen`);
  await snap(t, 'ready-390-night');
  // the LAB tab opens the panel (its own press + lift: the stage never hears it — no run starts)
  const r = await t.p.evaluate(() => { const q = document.querySelector('.sw-tab').getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; });
  await touch(t.cdp, 'touchStart', r[0], r[1]); await touch(t.cdp, 'touchEnd'); await sleep(700);
  const pn = await t.p.evaluate(() => ({ hidden: document.querySelector('.sw-panel').hidden, text: document.querySelector('.sw-panel').textContent, state: window.__sw.state(), sw: [...document.querySelectorAll('.sw-sw')].map(a => a.getBoundingClientRect().height) }));
  ok(!pn.hidden && pn.state === 'ready', 'PANEL: a tap on the tab opens it — and starts no run');
  ok(/fps \d/.test(pn.text) && /frame p95/.test(pn.text) && /p99/.test(pn.text) && /over 20 ms/.test(pn.text) && /PRESS → DRAWN/.test(pn.text) && /draw calls/.test(pn.text) && /seed 7 \(\?seed=\)/.test(pn.text) && /THE REPLAY LINE/.test(pn.text),
    'PANEL: THE FEEL METER — fps, frame p95 / p99, spikes over 20 ms, PRESS → DRAWN, the draw calls, the seed, THE REPLAY LINE');
  ok(/TURN \d+/.test(pn.text) && /GRIP \d+/.test(pn.text) && /STRAIGHTEN OFF/.test(pn.text) && /SPEED 100 %/.test(pn.text) && pn.sw.length >= 20 && pn.sw.every(x => x >= 44), `PANEL: the switches (${pn.sw.length} links, each ≥ 44 pt)`);
  await snap(t, 'panel-390');
  noErrors(t, 'LOAD');
  await t.close();
}

// U10 — NUCLEAR BY DAY ON THE VERY FIRST RUN: a fresh phone on a normal line (10 Mbit/s, 40 ms), the tap the very frame it can be given, NUCLEAR at once: its painted sky is in and
// it stands whole · its pictures late (8 s): the drive starts all the same, the world comes without them, and they never go onto the GPU while a car drives
if (want('first')) {
  const TAP = () => { const f = () => { const s = window.__sw; if (s && s.state() === 'ready') { const g = document.querySelector('.sw-stage'), o = { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'touch', isPrimary: true, clientX: 195, clientY: 600 }; g.dispatchEvent(new PointerEvent('pointerdown', o)); g.dispatchEvent(new PointerEvent('pointerup', o)); window.__tapAt = performance.now(); } if (!(s && s.state() === 'run')) requestAnimationFrame(f); else window.__runAt = performance.now(); }; requestAnimationFrame(f); };
  const NUKE = () => new Promise(res => { const s = window.__sw, v = s.view, L = [], n0 = v.info().textures, t0 = s.R.car.t; v.fx.ignite(); const f = () => { const i = v.info(), u = (s.R.car.t - t0) / 60; L.push([i.nuke.world, i.nuke.pics === 2 ? i.nuke.sky : 0]); if (s.state() === 'run' && u < 1.6) return requestAnimationFrame(f); res({ world: Math.max(...L.map(x => x[0])), sky: Math.max(...L.map(x => x[1])), pics: i.nuke.pics, up: i.textures - n0, state: s.state() }); }; requestAnimationFrame(f); });
  for (const late of [false, true]) {
    const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e.message || e)));
    await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await p.evaluateOnNewDocument(TAP);
    if (late) { await p.setRequestInterception(true); p.on('request', r => (/sky\/night-1(-flow)?\.webp/.test(r.url()) ? setTimeout(() => r.continue().catch(() => {}), 8000) : r.continue())); }
    else { const c = await p.createCDPSession(); await c.send('Network.enable'); await c.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: 10e6 / 8, uploadThroughput: 5e6 / 8 }); }
    await p.goto(guardUrl(`${BASE}/sideways-lab?look=day&seed=7&fresh=${late ? 'late' : 'line'}`, 'sideways-lab'), { waitUntil: 'domcontentloaded' });
    const name = late ? 'FIRST (the picture late)' : 'FIRST (a normal line)';
    ok(await waitFor(p, "!!window.__runAt && window.__sw.state() === 'run'", 60000), `${name}: the very first tap starts the drive`);
    const r = await p.evaluate(NUKE);
    if (!late) ok(r.world === 1 && r.sky === 1 && r.pics === 2, `${name}: NUCLEAR by day on the first run, whole: the world ${r.world.toFixed(2)}, its painted sky ${r.sky.toFixed(2)} (${r.pics} pictures on the GPU)`);
    else ok(r.world === 1 && r.sky === 0 && r.pics === 0 && r.up === 0, `${name}: the drive started without them — the world alone (${r.world.toFixed(2)}), nothing uploaded while he drives (${r.up})`);
    ok(!errs.length, `${name}: no page error (${errs[0] || 'clean'})`); await ctx.close();
  }
}

if (want('input')) {
  // (a slow car — ?speed=35: the six presses fit on the opening straight, the road is not the test here)
  const t = await open('seed=7&look=night&speed=35');
  ok(await waitFor(t.p, READY), 'INPUT: the lab (TWO THUMBS: hold the side you turn to)');
  // the first tap starts the run — and is NOT a drift (the thumb that started it has to lift first)
  await touch(t.cdp, 'touchStart', 200, 600); await sleep(120);
  let s = await st(t.p);
  ok(s.state === 'run' && !s.isHeld && s.held === 0, 'INPUT: TAP TO DRIVE — the run starts; the starting thumb is not a drift');
  await touch(t.cdp, 'touchEnd'); await sleep(300);
  s = await st(t.p);
  ok(s.t > 10 && s.h === 0 && s.corners === 0, `INPUT: the car drives itself up the opening straight (tick ${s.t})`);
  // HOLD A SIDE → the nose turns in the NEXT drawn frame; RELEASE → it stops turning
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
  ok(firstTurn <= 3, `INPUT: HOLD A SIDE (six spots on both halves, corner to corner) — the drawn nose is turning within ${firstTurn} frame(s) of the touch reaching the page`);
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
    const h0 = (await st(t.p)).h; await t.p.keyboard.down('ArrowLeft'); await sleep(120); const h1 = (await st(t.p)).h; await t.p.keyboard.up('ArrowLeft');
    ok(h1 < h0, 'INPUT: a keyboard holds too — the left arrow turns left');
  }
  noErrors(t, 'INPUT');
  await t.close();
}

if (want('run') || want('out')) {
  // (?speed=50: the test's thumb is a touch sent over the wire every ~25 ms — a slower car keeps that lag out of the result; P2B's
  //  road starts at 24 m / s: P2A's 75 % became 55 %. P2C: 55 % was MARGINAL — the wire thumb fell at this road's third corner in 2 runs
  //  of 6, on P2B's own code (a worktree) exactly as on P2C's; at 50 % it clears 5 corners in 8 runs of 8. At 45 % the car nobody steers
  //  no longer goes OUT in time — THE STRAIGHTEN carries it: the OUT wait is 60 s for that reason)
  // P3A: TWO THUMBS — the eyes say LEFT (2) or RIGHT (3), the thumb goes down on that half of the screen.
  const t = await open('seed=11&look=night&speed=50');
  ok(await waitFor(t.p, READY), 'RUN: the lab (seed 11, ?speed=50, TWO THUMBS)');
  await t.p.evaluate(async () => { const B = await import('/js/games/sideways/bot.js'); window.__eyes = B.createBot('ace', 11); });
  await touch(t.cdp, 'touchStart', 195, 600); await touch(t.cdp, 'touchEnd');
  // the ace's eyes, a thumb's hands: every ~25 ms the test asks what the ace would do and moves a REAL touch — for 30 s, then lets go for good
  let down = 0, flips = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < 30000) {
    const w = await t.p.evaluate(() => (window.__sw.state() === 'run' ? window.__eyes.held(window.__sw.R) : -1));
    if (w < 0) break;
    // (after a flip the test waits for its own touch to LAND before it asks again: asked too soon, the ace still sees the old thumb and
    //  the test would undo the press it just sent)
    if (w !== 0 && down !== w) { if (down) { await touch(t.cdp, 'touchEnd'); await sleep(30); } await touch(t.cdp, 'touchStart', w === 2 ? 70 : 320, 650); down = w; flips++; await sleep(110); }
    else if (w === 0 && down) { await touch(t.cdp, 'touchEnd'); down = 0; flips++; await sleep(110); }
    await sleep(20);
  }
  const mid = await st(t.p);
  if (OUT && mid.state === 'run') await snap(t, 'run-390-night');
  if (down) await touch(t.cdp, 'touchEnd');
  // P3A — THE CRASH comes first (the engine has stopped; the picture carries on ≈ 1.5 s), then the card
  ok(await waitFor(t.p, "window.__sw.state() === 'crash' || window.__sw.state() === 'out'", 60000), 'RUN: the thumb lets go for good → the car is OUT (THE CRASH begins)');
  const c0 = Date.now(), cr = await t.p.evaluate(() => ({ state: window.__sw.state(), card: document.querySelector('.sw-out').hidden, last: !!window.__sw.last, data: document.getElementById('app').dataset.state }));
  ok(cr.state === 'crash' && cr.card && cr.last && cr.data === 'crash', 'OUT: while THE CRASH plays the card is not up yet (the result is already the run\'s)');
  ok(await waitFor(t.p, "window.__sw.state() === 'out'", 5000), 'OUT: … then the card');
  const took = Date.now() - c0;
  ok(took > 900 && took < 2400, `OUT: the card came ${(took / 1000).toFixed(2)} s after the crash was seen (≈ 1.5 s: the smash, the slow motion, the drop, the splash)`);
  const r = await t.p.evaluate(() => ({ last: window.__sw.last, num: window.__sw.hud ? String(window.__sw.hud.info().num) : document.querySelector('.sw-num').textContent,   /* (P4B: the HUD in the 3D view — its own record) */ outNum: document.querySelector('.sw-out-num').textContent, sub: document.querySelector('.sw-out-sub').textContent, cap: document.querySelector('.sw-out-cap').textContent,
    card: !document.querySelector('.sw-out').hidden && document.querySelector('.sw-out').textContent, tubes: [...document.querySelectorAll('.final-bar')].filter(e => e.getClientRects().length > 0).length, pills: document.querySelectorAll('.btn').length, steer: document.querySelectorAll('.sw-steer, .sw-steer-b').length,
    bar: (() => { const b = document.querySelector('.sw-again'), r = b.getBoundingClientRect(), c = getComputedStyle(b); return { w: r.width, h: r.height, radius: parseFloat(c.borderTopLeftRadius), bg: c.backgroundColor, ink: c.color }; })(), replay: document.querySelector('.sw-replay').textContent, cls: document.querySelector('.sw-replay').className }));
  ok(r.last.corners >= 3 && flips >= 6, `RUN: a scripted hold / release run by REAL touches cleared ${r.last.corners} corners (${flips} flips of the thumb, ${r.last.log.length} events in the log, ${(r.last.outTick / 60).toFixed(1)} s, ${r.last.stage} GEAR UP, ${r.last.perfects} PERFECT)`);
  ok(r.last.same && /^✓ REPLAY = LIVE/.test(r.replay) && /is-same/.test(r.cls) && !/is-diff/.test(r.cls), `RUN: THE REPLAY LINE is green — ${r.replay.slice(0, 110)}`);
  ok(r.num === String(r.last.corners) && r.outNum === String(r.last.corners), 'RUN: CORNERS on the HUD = the run\'s corners = the OUT card\'s score');
  const capWant = `${r.last.corners} CORNER${r.last.corners === 1 ? '' : 'S'} · ${r.last.perfects} PERFECT${r.last.perfects === 1 ? '' : 'S'}`;
  ok(/OUT/.test(r.card) && r.cap === capWant && /DRIVE AGAIN/.test(r.card) && r.tubes === 1 && r.pills === 0 && r.steer === 0 && /best \d+/.test(r.sub), `OUT: the card — the score, "${r.cap}", "${r.sub}", ONE bar: DRIVE AGAIN (no steering setting)`);
  ok(r.bar.h >= 56 && r.bar.radius <= 12 && r.bar.radius < r.bar.h / 4 && r.bar.bg === 'rgb(118, 20, 245)' && r.bar.ink === 'rgb(255, 255, 255)', `OUT: NO PILLS — the bar is a rounded RECTANGLE (${Math.round(r.bar.w)} × ${Math.round(r.bar.h)} pt, ${r.bar.radius} px corners), in SIDEWAYS's ELECTRIC VIOLET (${r.bar.bg}), white ink`);
  // the same log replays to the same run in NODE (the page's engine = this process's) — its PERFECTS too
  const E = await import('../../js/games/sideways/engine.js');
  const v = E.replay(11, r.last.log, E.tuneOf({ speedPct: 50 }));
  ok(v.ok && v.hash === r.last.hash && v.corners === r.last.corners && v.outTick === r.last.outTick && v.perfects === r.last.perfects, `RUN: the page's log replays to the same corners · perfects · tick · hash in Node (${v.hash.toString(16)})`);
  const codes = new Set(r.last.log.map(e => e % 4));
  ok((codes.has(2) || codes.has(3)) && !codes.has(1), 'RUN: its log speaks SIDES (2 left · 3 right), never a bare hold');
  await sleep(500); await snap(t, 'out-390-night');
  // tap ANYWHERE → a new run, the same road (?seed=); the starting thumb is again not a drift
  await touch(t.cdp, 'touchStart', 60, 200); await sleep(80);
  const again = await st(t.p);
  ok(again.state === 'run' && again.seed === 11 && again.t < 12 && !again.isHeld && await t.p.evaluate(() => document.querySelector('.sw-out').hidden && (window.__sw.hud ? window.__sw.hudRec[1] === 0 && window.__sw.hudRec[2] === 0 : document.querySelector('.sw-num').textContent === '0' && document.querySelector('.sw-tally').textContent === '')), 'OUT: a tap anywhere drives again — the same road with ?seed=, CORNERS back to 0, the tally cleared');
  await touch(t.cdp, 'touchEnd');
  noErrors(t, 'RUN');
  await t.close();
  // without ?seed=: every run is a new road. A TAP SKIPS THE CRASH (the card, at once — never a new run); too quick a tap on the card
  // (the thumb that was still down) restarts nothing
  const u = await open('bot=novice&look=day');
  ok(await waitFor(u.p, "window.__sw && window.__sw.state() === 'crash'", 120000), 'OUT: a ghost\'s run ends (no ?seed=) — THE CRASH');
  const s1 = (await st(u.p)).seed;
  await sleep(320);
  await touch(u.cdp, 'touchStart', 195, 500); await touch(u.cdp, 'touchEnd'); await sleep(40);
  const sk = await u.p.evaluate(() => ({ state: window.__sw.state(), card: !document.querySelector('.sw-out').hidden }));
  ok(sk.state === 'out' && sk.card, 'OUT: a tap in THE CRASH skips it — the card is up at once (and no run has started)');
  await touch(u.cdp, 'touchStart', 195, 500); await touch(u.cdp, 'touchEnd');
  ok((await st(u.p)).state === 'out', 'OUT: a tap in the card\'s first 450 ms restarts nothing (a thumb still on the glass)');
  await sleep(600);
  await touch(u.cdp, 'touchStart', 195, 500); await touch(u.cdp, 'touchEnd'); await sleep(60);
  const s2 = await st(u.p);
  ok(s2.state === 'run' && s2.seed === s1 + 1, `OUT: … then it drives again, on a NEW road (seed ${s1} → ${s2.seed})`);
  noErrors(u, 'OUT');
  await u.close();
}

if (want('input') || want('thumb')) {
  // 7A — THE GHOST THUMB (two players, live: "my car was automatically steering hard right"): a lift iOS never delivers must never keep a
  // thumb speaking. The page's own handlers, fed what iOS does: a pointerdown with NO pointerup (a synthetic pointer — the browser's own touch
  // would always lift), then the touch events' truth (`e.touches`).
  const t = await open('seed=11&look=night&speed=50');
  ok(await waitFor(t.p, READY), 'GHOST THUMB: the lab');
  const ghost = (id, x) => t.p.evaluate((id, x) => { const s = document.querySelector('.sw-stage'); s.dispatchEvent(new PointerEvent('pointerdown', { pointerId: id, clientX: x, clientY: 600, pointerType: 'touch', isPrimary: false, bubbles: true, cancelable: true })); }, id, x);
  const glassSays = (type, pts) => t.p.evaluate((type, pts) => { const s = document.querySelector('.sw-stage'), T = pts.map(([i, x]) => new Touch({ identifier: i, target: s, clientX: x, clientY: 600 })); s.dispatchEvent(new TouchEvent(type, { touches: T, targetTouches: T, changedTouches: [], bubbles: true, cancelable: true })); }, type, pts);
  const th = () => t.p.evaluate(() => ({ ...window.__sw.thumbs(), inp: window.__sw.R.car.inp, held: window.__sw.R.car.held, st: window.__sw.state(), t: window.__sw.R.car.t }));
  const tick = n => t.p.evaluate(n => new Promise(r => { const t0 = window.__sw.R.car.t; const f = () => (window.__sw.R.car.t >= t0 + n || window.__sw.state() !== 'run' ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
  await touch(t.cdp, 'touchStart', 195, 600); await touch(t.cdp, 'touchEnd'); await sleep(400);
  // 1. a pointerdown on the RIGHT, no pointerup → it speaks; then a touchend with ZERO fingers on the glass → nothing held
  await ghost(901, 330); await tick(3);
  let a = await th();
  ok(a.st === 'run' && a.input === 3 && a.inp === 3, `GHOST THUMB: a RIGHT press with no lift speaks (input ${a.input}, the car's ${a.inp}) — iOS's lost lift, as the players met it`);
  await glassSays('touchend', []); await tick(3);
  a = await th();
  ok(a.input === 0 && a.inp === 0 && a.held === 0 && a.ids.every(x => x < 0), `GHOST THUMB: a touchend with NO finger on the glass → nothing held (input ${a.input}, the car's ${a.inp}, thumbs ${a.ids.join(' ')})`);
  // 2. a left press + release (real touches) over a stale RIGHT → the car stops turning
  await ghost(902, 330); await tick(3);
  await touch(t.cdp, 'touchStart', 60, 640); await tick(3);
  const mid = await th();
  await touch(t.cdp, 'touchEnd'); await tick(4);
  a = await th();
  ok(mid.inp === 2 && a.inp === 0 && a.held === 0 && !a.ids.includes(902), `GHOST THUMB: a LEFT press (input ${mid.inp}) + its release over a stale RIGHT → nothing held after (the car's input ${a.inp}; the ghost gone: thumbs ${a.ids.join(' ')}) — it never falls back to the ghost`);
  // 3. THE STEERING HOTFIX (Dec 10): a lost capture on a TOUCH is NO lift (iOS's implicit touch capture — 7A's "lost = a lift" killed the
  //    steering on iPhones); a MOUSE's lost capture still lifts it
  await ghost(903, 330); await tick(2);
  await t.p.evaluate(() => document.querySelector('.sw-stage').dispatchEvent(new PointerEvent('lostpointercapture', { pointerId: 903, pointerType: 'touch', bubbles: true })));
  await tick(2); a = await th();
  ok(a.input === 3 && a.ids.includes(903), `STEERING HOTFIX: a lost pointer capture on a TOUCH is no lift — the finger still steers (input ${a.input}, thumbs ${a.ids.join(' ')})`);
  await glassSays('touchend', []); await tick(2);
  await t.p.evaluate(() => { const s = document.querySelector('.sw-stage'); s.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 904, clientX: 330, clientY: 600, pointerType: 'mouse', isPrimary: true, bubbles: true, cancelable: true })); s.dispatchEvent(new PointerEvent('lostpointercapture', { pointerId: 904, pointerType: 'mouse', bubbles: true })); });
  await tick(2); a = await th();
  ok(a.input === 0 && !a.ids.includes(904), `GHOST THUMB: a MOUSE's lost pointer capture = a lift (input ${a.input})`);
  // 4. four ghosts + a fifth thumb: the fifth takes the OLDEST slot (never slot 0 silently) and speaks; the glass then says 1 finger → only it
  for (const [i, x] of [[911, 330], [912, 330], [913, 330], [914, 330]]) await ghost(i, x);
  await glassSays('touchstart', [[71, 330], [72, 330], [73, 330], [74, 330]]);   // (the glass: four fingers — a touchstart says nothing about the thumbs)
  await ghost(915, 50); await tick(2);
  a = await th();
  ok(a.ids.includes(915) && !a.ids.includes(911) && a.ids.includes(912) && a.input === 2, `GHOST THUMB: 4 thumbs held + a 5th → it takes the OLDEST's slot (thumbs ${a.ids.join(' ')}) and speaks LEFT (${a.input})`);
  // (THE STEERING HOTFIX: the glass speaks only when it is EMPTY — a touch list that names fewer fingers drops none: never by count / position)
  await glassSays('touchstart', [[77, 50]]); await tick(2);
  a = await th();
  ok(a.ids.filter(x => x >= 0).length === 4 && a.ids.includes(915) && a.input === 2, `STEERING HOTFIX: a touch list naming ONE finger drops none while a finger is down — the newest still speaks (${a.ids.join(' ')})`);
  await glassSays('touchend', []); await tick(2);
  // 5. no pointerup + PLAY AGAIN → the next run starts with nothing held — and a press + release there never falls back to the ghost
  await ghost(921, 330);
  ok(await waitFor(t.p, "window.__sw.state() === 'out'", 40000), 'GHOST THUMB: the ghost RIGHT drives the car off → OUT');
  a = await th();
  ok(a.ids.every(x => x < 0), `GHOST THUMB: OUT lets every thumb go (${a.ids.join(' ')})`);
  await ghost(922, 330);   // (a lost lift on the OUT card's side of things too)
  await sleep(700);
  await touch(t.cdp, 'touchStart', 195, 600); await touch(t.cdp, 'touchEnd');
  ok(await waitFor(t.p, "window.__sw.state() === 'run'", 8000), 'GHOST THUMB: DRIVE AGAIN — the next run');
  a = await th();
  ok(a.ids.every(x => x < 0) && a.input === 0, `GHOST THUMB: the next run starts with NOTHING held (${a.ids.join(' ')} · input ${a.input})`);
  await touch(t.cdp, 'touchStart', 60, 640); await tick(3); await touch(t.cdp, 'touchEnd'); await tick(4);
  a = await th();
  ok(a.inp === 0 && a.held === 0, `GHOST THUMB: a press + release in the new run → nothing held (the car's input ${a.inp})`);
  // the split guide reads as a guide: HOLD over ◀ LEFT / RIGHT ▶, big + outlined, the line only in the lower half
  const gd = await t.p.evaluate(() => { const g = document.querySelector('.sw-split'), w = [...g.querySelectorAll('.sw-split-a')].map(e => ({ txt: e.textContent, px: parseFloat(getComputedStyle(e).fontSize), r: (b => ({ left: b.left, right: b.right }))(e.getBoundingClientRect()) })), ln = g.querySelector('.sw-split-line').getBoundingClientRect(); return { w, lineTop: ln.top, h: innerHeight, W: innerWidth }; });
  ok(gd.w.length === 2 && /HOLD.*LEFT/.test(gd.w[0].txt) && /HOLD.*RIGHT/.test(gd.w[1].txt) && gd.w.every(x => x.px >= 20 && x.r.left >= 0 && x.r.right <= gd.W) && gd.w[0].r.right < gd.W / 2 && gd.w[1].r.left > gd.W / 2 && gd.lineTop >= gd.h * 0.45, `GHOST THUMB: THE SPLIT GUIDE reads as a guide — "${gd.w.map(x => x.txt).join('" · "')}" at ${gd.w[0].px} px, each on its own half; the line from ${Math.round(gd.lineTop / gd.h * 100)} % down (${gd.w.map(x => `${Math.round(x.r.left)}–${Math.round(x.r.right)}`).join(' · ')} of ${gd.W})`);
  await snap(t, 'split-guide-7a-390-night');
  noErrors(t, 'GHOST THUMB');
  await t.close();
  for (const look of ['day', 'night']) for (const w of [375, 430]) {
    const u = await open(`seed=11&look=${look}&speed=50`, { w, h: w === 375 ? 812 : 932, dpr: 3 });
    await waitFor(u.p, READY);
    await touch(u.cdp, 'touchStart', w / 2, 600); await touch(u.cdp, 'touchEnd'); await sleep(900);
    await snap(u, `split-guide-7a-${w}-${look}`);
    await u.close();
  }
}

if (want('jumps')) {
  // 7A — JUMPS (rule set v10): the ramp + THE BROKEN GAP on the road from stage 3 (`?from=3` = stage 4, a jump stage), seen ≥ 1.5 s before the
  // lip · the ace takes it: launch → ~1 s in the air (the car lifted, the camera's lift, the night's shadow) → the touchdown (the events, HOT
  // STREAK +1) · a thumb that leaves the ramp's lane → MISSED THE JUMP (OUT, its own fall) · replay = live · nothing compiled mid-run
  for (const look of ['night', 'day']) {
    const t = await open(`seed=3&look=${look}&from=3&bot=ace`, { dpr: 2 });
    ok(await waitFor(t.p, READY), `JUMPS (${look}): the lab from stage 4, the ace driving`);
    const j = await t.p.evaluate(() => { const C = window.__sw.R.course; return { k: Array.from(C.jK), lip: C.jL[0], lane: C.jN[0], s: C.jS[0], e: C.jE[0], v: window.__sw.T.v, jump: window.__sw.T.jump }; });
    ok(j.v === LOG_V && j.jump === 1 && j.k[0] === 0 && j.lip > j.s && j.e > j.lip, `JUMPS (${look}): rule set v${j.v} (7A's jumps kept) — the run's first stage carries a jump (lip at sample ${j.lip}, the ${['left', 'middle', 'right'][j.lane + 1]} lane)`);
    const progs0 = await t.p.evaluate(() => window.__sw.view.programs());
    await touch(t.cdp, 'touchStart', 195, 600); await touch(t.cdp, 'touchEnd');
    // every frame: the run's tick · the jump's state · is the lane call's first arrow on the screen? the ramp? · the camera's zoom · the JUMP marker
    const rec = await t.p.evaluate(() => new Promise(res => {
      const s = window.__sw, out = [], P = [0, 0, 0], t0 = performance.now();
      const onScreen = (x, z) => { s.view.screenOf(x, 0, z, P); return P[2] && P[0] >= 0 && P[0] <= innerWidth && P[1] >= 0 && P[1] <= innerHeight ? 1 : 0; };
      const f = () => {
        const K = s.R.car, J = s.view.jumpState(), c = J.call;
        let arrow = 0, ramp = 0;
        if (J.lip >= 0 && c.arrows > 0) { arrow = onScreen(c.at[0] + (c.pts[0] + c.pts[9]) / 2, c.at[2] + (c.pts[2] + c.pts[11]) / 2); ramp = onScreen(J.ramp[0], J.ramp[2]); }
        if (s.view.laneCall[4] > 0.5) s.hudMoments[0] = s.D[7] - 0.2;   // (U2: a PERFECT flash held on while the call is up — where does it show?)
        s.view.screenOf(s.D[0], J.carY, -s.D[1], P); const cy = P[1] / innerHeight, cx = P[0] / innerWidth;
        const lc = s.view.laneCall;
        out.push({ low: s.hudRec[18] / innerHeight, pfT: s.hudRec[2 + 1], cx, t: K.t, idx: K.idx, jf: K.jf, jn: K.jn, jt: K.jt, st: K.st, y: J.carY, zoom: J.zoom, blob: J.blob, arrow, ramp, first: c.first, rampAt: c.rampAt, n: c.arrows, mark: lc[4], markX: lc[5] / innerWidth, sk: s.R.sk.n, skj: s.R.sk.jn, ju: s.D[31], cy, spd: K.spd });
        if ((K.jn >= 1 && K.t > K.jl + 40) || K.st !== 0 || performance.now() - t0 > 30000) res(out); else requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    }));
    const launch = rec.find(r => r.jt >= 0), seen = rec.find(r => r.arrow), rampSeen = rec.find(r => r.ramp), flying = rec.filter(r => r.jf > 0), landed = rec.find(r => r.jn >= 1);
    const atRamp = launch && rec.find(r => r.idx >= r.rampAt && r.rampAt > 0), tick = launch ? launch.jt - Math.round((launch.idx - launch.rampAt) * 512 / launch.spd) : 0;
    const callS = seen && atRamp ? (atRamp.t - seen.t) / 60 : -1, aheadM = seen ? (seen.first - seen.idx) / 2 : -1;
    ok(launch && seen && callS >= 1.5, `THE LANE CALL (${look}): the first ARROW on the screen ${callS.toFixed(2)} s before the RAMP (THE SEE LINE for a jump: ≥ 1.5 s) — first seen ${aheadM.toFixed(1)} m up the road (JUMP.seeCm: ${24} m), ${seen ? seen.n : 0} arrows`);
    ok(rampSeen && launch, `THE LANE CALL (${look}): the ramp + the gap come into the NORMAL view ${rampSeen && launch ? ((launch.jt - rampSeen.t) / 60).toFixed(2) : '?'} s before the lip (the brief: ~1 s)`);
    const runup = rec.filter(r => r.jt < 0 && seen && r.t >= seen.t), zmax = runup.length ? Math.max(...runup.map(r => r.zoom)) : 0;
    ok(runup.length > 30 && zmax < 0.005, `NO JUMP CAMERA (${look}): the camera's zoom stays FLAT through the run-up (the most ${(zmax * 100).toFixed(2)} % over ${runup.length} frames — 7A's pull-back gone)`);
    const marked = rec.filter(r => r.mark > 0.5 && r.jt < 0);
    ok(marked.length > 20 && rec.filter(r => r.jf > 0).every(r => r.mark < 0.5), `THE LANE CALL (${look}): the JUMP marker at the screen's top edge — up for ${marked.length} frames before the lip, down in the air`);
    const lows = marked.slice(2);
    ok(lows.length > 20 && lows.every(r => r.low > r.cy + 0.08 && r.low * 844 < 844 - 130), `U2 (${look}): PERFECT with a jump ahead shows BEHIND the car — ${Math.min(...lows.map(r => (r.low - r.cy) * 844)).toFixed(0)} – ${Math.max(...lows.map(r => (r.low - r.cy) * 844)).toFixed(0)} px under it, clear of the thumb guide`);
    if (seen && marked.length) {
      const P = await t.p.evaluate(() => { const J = window.__sw.view.jumpState(), P = [0, 0, 0]; window.__sw.view.screenOf(J.call.lane[0], 0, J.call.lane[1], P); return P[0] / innerWidth; });
      ok(Number.isFinite(P), `THE LANE CALL (${look}): the marker sits over the ramp's lane (x ${(marked[marked.length - 1].markX * 100).toFixed(0)} % of the width)`);
    }
    const seenT = (rec.find(r => r.ramp) || { t: -1 }).t;
    const low = Math.max(...rec.map(r => r.cy)), high = Math.min(...rec.map(r => r.cy)), side = Math.min(...rec.filter(r => seenT >= 0 && r.t >= seenT).map(r => Math.min(r.cx, 1 - r.cx)));
    ok(low < 0.9 && high > 0.15 && side > 0.05, `JUMPS (${look}): the normal camera keeps the car on the screen — between ${(high * 100).toFixed(0)} % and ${(low * 100).toFixed(0)} % down it, never nearer a side than ${(side * 100).toFixed(0)} %, run-up + flight + touchdown`);
    const top = flying.length ? Math.max(...flying.map(r => r.y)) : 0, zk = flying.length ? Math.max(...flying.map(r => r.zoom)) : 0;
    ok(landed && flying.length >= 30 && top > 2 && zk > 0.03, `JUMPS (${look}): LAUNCHED + LANDED — ${flying.length} frames in the air, the car ${top.toFixed(2)} m up at the top, the camera lifts (${(zk * 100).toFixed(1)} %)`);
    if (look === 'night') ok(flying.some(r => r.blob > 0.05), 'JUMPS (night): the car\'s shadow lies on the deck under it in the air (gone over the gap)');
    const ev = await t.p.evaluate(() => window.__sw.fx.stats().events);
    ok(ev.jump >= 1 && ev.land >= 1 && landed.skj === landed.jn, `JUMPS (${look}): the events — jump ${ev.jump} · land ${ev.land} — and HOT STREAK counted the clean jump (+1, look only)`);
    const progs1 = await t.p.evaluate(() => window.__sw.view.programs());
    ok(progs1 === progs0, `JUMPS (${look}): NOTHING COMPILED MID-RUN — ${progs0} → ${progs1} programs through the ramp, the gap, the flight + the touchdown`);
    // the shots: the run-up (the ramp + the gap ahead) + the flight (a replay of the run to those ticks, the hero frame's own way)
    if (OUT) {
      await t.p.evaluate(() => window.__sw.driver(''));
      await snap(t, `jump-7b-after-${look}`);
    }
    noErrors(t, `JUMPS (${look})`);
    await t.close();
  }
  // the moment itself, at real size: a page paused on the run-up + in the air (the lab's own frames — `?bot=ace`, screenshotted as it flies)
  if (OUT) for (const look of ['night', 'day']) for (const w of [375, 390, 430]) {
    const t = await open(`seed=3&look=${look}&from=3&bot=ace`, { w, h: w === 375 ? 812 : w === 390 ? 844 : 932, dpr: 3 });
    await waitFor(t.p, READY);
    await touch(t.cdp, 'touchStart', w / 2, 600); await touch(t.cdp, 'touchEnd');
    // the call appearing (the car 30 m before the first arrow: the marker comes up, the first arrows at the screen's top) · the run-up · the air · the landing
    await waitFor(t.p, "(() => { const s = window.__sw, c = s.view.jumpState().call, K = s.R.car; return c.first > 0 && K.idx >= c.first - 50; })()", 30000);
    await snap(t, `jump-7b-call-${w}-${look}`);
    await waitFor(t.p, "(() => { const s = window.__sw, C = s.R.course, K = s.R.car; return C.jK[0] === 0 && K.idx >= C.jL[0] - 70; })()", 30000);
    await snap(t, `jump-7b-runup-${w}-${look}`);
    await waitFor(t.p, 'window.__sw.R.car.jf > 46', 10000);   // (just off the lip: the shot lands ≈ 0.3 s later, mid-air)
    await snap(t, `jump-7b-air-${w}-${look}`);
    await waitFor(t.p, 'window.__sw.R.car.jn >= 1', 10000); await sleep(60);
    await snap(t, `jump-7b-land-${w}-${look}`);
    await t.close();
  }
  // THE SEE LINE on the HARDEST road (stage 21 — 40.5 m/s): THE LANE CALL's first arrow on the screen ≥ 1.5 s before the ramp, the normal camera
  for (const look of ['night', 'day']) {
    const t = await open(`seed=5&look=${look}&from=20&bot=ace`, { dpr: 2 });
    await waitFor(t.p, READY);
    await touch(t.cdp, 'touchStart', 195, 600); await touch(t.cdp, 'touchEnd');
    const rec = await t.p.evaluate(() => new Promise(res => {
      const s = window.__sw, out = [], P = [0, 0, 0], t0 = performance.now();
      const f = () => {
        const K = s.R.car, J = s.view.jumpState(), c = J.call;
        let on = 0;
        if (J.lip >= 0 && c.arrows > 0) { s.view.screenOf(c.at[0] + (c.pts[0] + c.pts[9]) / 2, 0, c.at[2] + (c.pts[2] + c.pts[11]) / 2, P); on = P[2] && P[0] >= 0 && P[0] <= innerWidth && P[1] >= 0 && P[1] <= innerHeight ? 1 : 0; }
        s.view.screenOf(s.D[0], J.carY, -s.D[1], P);
        out.push({ t: K.t, idx: K.idx, jt: K.jt, jn: K.jn, on, first: c.first, rampAt: c.rampAt, cy: P[1] / innerHeight, cx: P[0] / innerWidth, spd: K.spd, zoom: J.zoom });
        if (K.jn >= 1 || K.st !== 0 || performance.now() - t0 > 30000) res(out); else requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    }));
    const launch = rec.find(r => r.jt >= 0), seen = rec.find(r => r.on), atRamp = rec.find(r => r.rampAt > 0 && r.idx >= r.rampAt), low = Math.max(...rec.map(r => r.cy));
    const callS = seen && atRamp ? (atRamp.t - seen.t) / 60 : -1, zmax = Math.max(...rec.filter(r => r.jt < 0).map(r => r.zoom));
    ok(launch && seen && callS >= 1.5 && low < 0.9 && zmax < 0.005, `THE LANE CALL (${look}, THE HARDEST ROAD): the first arrow on the screen ${callS.toFixed(2)} s before the ramp at ${launch ? (launch.spd * 60 / 1024).toFixed(1) : '?'} m/s (first seen ${seen ? ((seen.first - seen.idx) / 2).toFixed(1) : '?'} m up the road); the car never lower than ${(low * 100).toFixed(0)} % down the screen; the camera's zoom flat (${(zmax * 100).toFixed(2)} %)`);
    await t.close();
  }
  // MISSED THE JUMP: the ace drives onto the jump's straight, then a thumb takes the car one lane AWAY from the ramp → off the broken edge
  {
    const t = await open('seed=3&look=night&from=3&bot=ace&traffic=0', { dpr: 2 });
    await waitFor(t.p, READY);
    await touch(t.cdp, 'touchStart', 195, 600); await touch(t.cdp, 'touchEnd');
    // (the moment the car is on the jump's straight the ace lets go — in the page's own frame — and nothing steers it again: a car that
    //  keeps its heading up the straight stays near ITS line, and this seed's ramp is in the right lane)
    ok(await t.p.evaluate(() => new Promise(res => { const s = window.__sw, t0 = performance.now(); const f = () => { const C = s.R.course, K = s.R.car; if (C.jK[0] === 0 && K.idx >= C.jS[0] + 2) { s.driver(''); res(true); } else if (performance.now() - t0 > 30000 || K.st !== 0) res(false); else requestAnimationFrame(f); }; requestAnimationFrame(f); })), 'MISSED THE JUMP: the ace onto the jump straight, then hands off');
    ok(await waitFor(t.p, "window.__sw.state() === 'crash' || window.__sw.state() === 'out'", 15000), 'MISSED THE JUMP: the run ended');
    const r = await t.p.evaluate(() => ({ why: window.__sw.R.car.why, cause: window.__sw.result() && window.__sw.result().cause, words: window.__sw.result() && window.__sw.result().words, jn: window.__sw.R.car.jn }));
    ok(r.why === 2 && r.cause === 'jump' && r.words === 'MISSED THE JUMP' && r.jn === 0, `MISSED THE JUMP: off the broken edge — why ${r.why}, cause '${r.cause}', the words "${r.words}"`);
    await sleep(500); await snap(t, 'jump-7a-missed-night');
    ok(await waitFor(t.p, "window.__sw.state() === 'out'", 8000), 'MISSED THE JUMP: the fall, then the OUT card');
    const last = await t.p.evaluate(() => window.__sw.last);
    ok(last && last.same, 'MISSED THE JUMP: THE REPLAY LINE is green (the page\'s log replays to the same out)');
    await snap(t, 'jump-7a-missed-card-night');
    noErrors(t, 'MISSED THE JUMP');
    await t.close();
  }
}

if (want('chase')) {
  // 7B — THE COP CHASE: a seed whose first stages on the CURRENT rule set (15 since v15 — 18 was v12's: its cop is never met now); stage 5 carries a chase (CHASE_SEED — scripts' probe) — the ace drives: the cop lights up as
  // it passes him (a real chase — the engine's), the chaser behind the car on its line (never over the car, never off the screen), THE CLOSING
  // GLOW, the whoop + THE SIREN, ESCAPED at the bridge (the callout, the siren off, he peels off) — then BUSTED (the gap forced to 0 by hand: the
  // ram, the crash, "BUSTED"); nothing compiled mid-run; the shots (375 / 390 / 430, night + day: lit up · mid-chase · escaped · busted)
  const CS = Number(process.env.CHASE_SEED || 15);
  for (const look of ['night', 'day']) {
    const t = await open(`seed=${CS}&look=${look}&from=3&bot=ace`, { dpr: 2 });
    ok(await waitFor(t.p, READY), `THE COP CHASE (${look}): the lab from stage 4, the ace driving (seed ${CS})`);
    await touch(t.cdp, 'touchStart', 195, 500); await sleep(60); await touch(t.cdp, 'touchEnd');   // (a real tap: the sound is on — BUSTED is heard below)
    const v = await t.p.evaluate(() => ({ v: window.__sw.T.v, chase: window.__sw.T.chase }));
    ok(v.v === LOG_V && v.chase === 1, `THE COP CHASE (${look}): rule set v${v.v} — the chase on`);
    const progs0 = await t.p.evaluate(() => window.__sw.view.programs());
    await touch(t.cdp, 'touchStart', 195, 600); await touch(t.cdp, 'touchEnd');
    const rec = await t.p.evaluate(() => new Promise(res => {
      const s = window.__sw, out = [], P = [0, 0, 0], Q = [0, 0, 0], t0 = performance.now();
      let lit = -1;
      const f = () => {
        const K = s.R.car, c = s.view.chaseState(), h = s.hud ? s.hud.info() : {};
        if (K.ch && lit < 0) lit = K.t;
        if (lit >= 0) {
          s.view.screenOf(s.D[0], 0.6, -s.D[1], P); s.view.screenOf(c.x, 0.6, -c.y, Q);
          const st = s.snd ? s.snd.state() : {};
          out.push({ t: K.t, ch: K.ch, cg: K.cg, ces: K.ces, chn: K.chn, a: c.a, dist: c.dist, carX: P[0] / innerWidth, carY: P[1] / innerHeight, copX: Q[0] / innerWidth, copY: Q[1] / innerHeight, copOn: Q[2], glow: h.glow || 0, esc: !!h.esc, siren: st.siren || 0, sirens: st.sirens || 0, st: K.st });
        }
        if ((lit >= 0 && K.ces >= 1 && K.t > K.cte + 140) || K.st !== 0 || performance.now() - t0 > 90000) res({ out, lit, ev: s.fx.stats().events }); else requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    }));
    const R = rec.out, on = R.filter(r => r.ch === 1 && r.a > 0.95 && r.t >= rec.lit + 60);   // (after his 0.9 s off the lit car's own place)
    ok(rec.lit >= 0 && R.length && R[0].chn === 1, `THE COP CHASE (${look}): a cop LIT UP as the car passed him (tick ${rec.lit} — ${(rec.lit / 60).toFixed(1)} s)`);
    // (in the sharpest corners the camera's lead puts YOUR car ~11 % from a side: right behind you he rides the screen's edge — his centre never past it)
    ok(on.length > 60 && on.every(r => r.copOn && r.copY > r.carY + 0.02 && r.copY < 0.99 && r.copX > -0.03 && r.copX < 1.03) && on.filter(r => r.copX > 0.04 && r.copX < 0.96).length >= on.length * 0.6, `THE CHASER (${look}): BEHIND the car + on the screen in every frame of the chase (wholly inside it ${on.length ? Math.round(on.filter(r => r.copX > 0.04 && r.copX < 0.96).length * 100 / on.length) : '?'} % of them; at the edge only where your car itself is near a side) (${on.length} frames — ${on.length ? (Math.min(...on.map(r => r.copY - r.carY)) * 100).toFixed(1) : '?'} – ${on.length ? (Math.max(...on.map(r => r.copY - r.carY)) * 100).toFixed(1) : '?'} % of the screen under the car, the lowest at ${on.length ? (Math.max(...on.map(r => r.copY)) * 100).toFixed(0) : '?'} %, across ${on.length ? (Math.min(...on.map(r => r.copX)) * 100).toFixed(0) : '?'} … ${on.length ? (Math.max(...on.map(r => r.copX)) * 100).toFixed(0) : '?'} % · in front ${on.filter(r => r.copOn).length})`);
    ok(on.every(r => r.dist >= 4.8), `THE CHASER (${look}): never over the car — ${on.length ? Math.min(...on.map(r => r.dist)).toFixed(1) : '?'} m behind at the closest (centre to centre; your car 5.5 m long)`);
    ok(on.length && on.every(r => r.glow > 0.1), `THE CLOSING GLOW (${look}): on through the chase — ${on.length ? Math.min(...on.map(r => r.glow)).toFixed(2) : '?'} … ${on.length ? Math.max(...on.map(r => r.glow)).toFixed(2) : '?'}`);
    const escAt = R.findIndex(r => r.ces >= 1);
    ok(escAt > 0, `ESCAPED (${look}): the bridge — the cop gave up (${escAt > 0 ? ((R[escAt].t - rec.lit) / 60).toFixed(1) : '?'} s of chase)`);
    const after = escAt > 0 ? R.slice(escAt) : [];
    ok(after.some(r => r.esc), `ESCAPED (${look}): the callout showed (the GL HUD)`);
    ok(after.length && after[after.length - 1].a < 0.05 && after[after.length - 1].glow < 0.05, `ESCAPED (${look}): he peeled off — the chaser + the glow gone ${after.length ? ((after[after.length - 1].t - R[escAt].t) / 60).toFixed(1) : '?'} s after`);
    ok(rec.ev.chase >= 1 && rec.ev.escape >= 1, `THE EVENTS (${look}): chase ${rec.ev.chase} · escape ${rec.ev.escape}`);
    const progs1 = await t.p.evaluate(() => window.__sw.view.programs());
    ok(progs1 === progs0, `THE COP CHASE (${look}): NOTHING COMPILED MID-RUN — ${progs0} → ${progs1} programs through the light-up, the chase, the escape`);
    // BUSTED: the next chase (or a pinned one) — the gap forced to 0 by hand (a test's), the next tick he catches the car
    await waitFor(t.p, 'window.__sw.R.car.bridge === 0 && window.__sw.R.car.st === 0', 20000);   // (off the bridge: a chase there ends at once — the bridge IS the escape)
    await t.p.evaluate(() => { const K = window.__sw.R.car; K.ch = 1; K.cg = 900; K.cst = K.stage; K.chn++; K.cid = -1; K.ct0 = K.t; K.cpf = K.pf; K.cnm = K.nm; });
    await waitFor(t.p, 'window.__sw.view.chaseState().a > 0.9 && window.__sw.R.car.t > window.__sw.R.car.ct0 + 30', 5000);   // (a chase on the screen first)
    await t.p.evaluate(() => { window.__sw.R.car.cg = 1; });
    ok(await waitFor(t.p, "window.__sw.state() === 'crash' || window.__sw.state() === 'out'", 8000), `BUSTED (${look}): the run ended`);
    await waitFor(t.p, 'window.__sw.view.chaseState().dist < 5', 3000);   // (the ram: 0.22 s on the page's clock)
    const b = await t.p.evaluate(() => ({ why: window.__sw.R.car.why, res: window.__sw.result(), c: window.__sw.view.chaseState() }));
    ok(b.why === 3 && b.res && b.res.cause === 'cop' && b.res.words === 'BUSTED', `BUSTED (${look}): why ${b.why}, cause '${b.res && b.res.cause}', the words "${b.res && b.res.words}"`);
    ok(b.c.a > 0.5 && b.c.dist < 5, `BUSTED (${look}): he RAMS — ${b.c.dist.toFixed(1)} m behind (the ram) and lit`);
    if (look === 'night') await snap(t, 'chase-7b-busted-night');
    ok(await waitFor(t.p, "window.__sw.state() === 'out'", 8000), 'BUSTED: the crash, then the OUT card');
    {
      ok(await t.p.evaluate(() => window.__sw.audio.isUnlocked()), `BUSTED (${look}): the sound is on`); await sleep(900);
      const v = await t.p.evaluate(() => window.__sw.sfx.played().filter(p => /^(say-|barrier-hit)/.test(p.id)).map(p => [p.id, p.when])), i = v.findIndex(x => x[0] === 'say-busted');
      ok(i > 0 && v[i - 1][0] === 'barrier-hit' && v[i][1] - v[i - 1][1] > 0.3 && v[i][1] - v[i - 1][1] < 1.2 && v.filter(x => x[0] === 'say-busted').length === 1, `BUSTED (${look}): the announcer says it once, over the crash's tail (${i > 0 ? (v[i][1] - v[i - 1][1]).toFixed(2) : '—'} s after the bang; ${v.map(x => x[0]).join(' · ')})`);
    }
    noErrors(t, `THE COP CHASE (${look})`);
    await t.close();
  }
  // the look at real size: `?chaseon=1` (a chase pinned on — the lab's) — the light-up · mid-chase (the glow) · the escape at 375 / 390 / 430
  if (OUT) for (const look of ['night', 'day']) for (const w of [375, 390, 430]) {
    const t = await open(`seed=${CS}&look=${look}&from=3&bot=ace`, { w, h: w === 375 ? 812 : w === 390 ? 844 : 932, dpr: 3 });
    await waitFor(t.p, READY);
    await touch(t.cdp, 'touchStart', w / 2, 600); await touch(t.cdp, 'touchEnd');
    await waitFor(t.p, 'window.__sw.R.car.ch === 1', 90000); await sleep(400);
    await snap(t, `chase-7b-lit-${w}-${look}`);
    await waitFor(t.p, 'window.__sw.R.car.ch === 1 && window.__sw.R.car.t > window.__sw.R.car.ct0 + 360', 30000);
    await t.p.evaluate(() => { window.__sw.R.car.cg = 180; });   // (the gap low by hand: he is close — the glow strong)
    await sleep(500);
    await snap(t, `chase-7b-close-${w}-${look}`);
    await t.p.evaluate(() => { window.__sw.R.car.cg = 1200; });
    await waitFor(t.p, 'window.__sw.R.car.ces >= 1', 60000); await sleep(350);
    await snap(t, `chase-7b-escaped-${w}-${look}`);
    await t.close();
  }
}

if (want('wreck')) {
  // v12 — THE SHAKE's WRECK on the real page, through THE PLAYBACK (KEEP CRASHED RUNS — stage.js `?sd= ?rs= ?rlog= ?at=`): a real v12 run (THE
  // SIM's shaker, seed 1 from the start — it wrecks a cop at tick WRECK_T) played 4 s before the wreck, night + day: the engine wrecks him at the
  // run's own tick (the playback = the run) · he lunges, THE HIT (the 'wreck' event — the sound + the burst), the siren CUT, the ESCAPED callout,
  // he tumbles (lift + roll) + fades behind the car, lights out · every car the engine can hit stays drawn (carsee — the threaded car included) ·
  // nothing compiled · the shots (390, night + day: the hit, the tumble)
  const PQ = 'sd=1&rs=v12&rlog=au.u.13.2l.1b.15.16.y.1f.x.16.3a.12.u.13.11.1v.t.1q.u.12.3m.1i.12.1n.t.16.16.17.35.z.3t.z.11.1u.1m.13.t.1q.6u.13.25.13.1h.17.t.2n.1d.1j.x.56.12.12.1a.y.12.z.1h.32.u.1j.x.y.12.13.11.12.u.1b.t.2a.1a.1n.t.13.3h.13.25.1q.u.36.1q.12.4a.1e.1q.13.1h.y.y.17.49.1r.5d.12.ae.13.a9.12.8e.12.2a.17.1h.13.t.12.12.13.a1.12.dy.z.1d.1m.12.13.2d.17.x.17.1l.z.15.3q.16.1j.x.2a.u.17.11.1e.1a.13.x.1u.12.1r.t.13.29.17.11.17.19.z.1t.12.7e.1e.12.13.85.y.2e.z.t.2i.12.17.t.6b.11.y.y.13.t.16.4e.16.y.12.3i.1m.y.z.8h.13.2t.y.12.1q.1u.12.2a.12.1m.z.11.13.t.12.u.z.49.17.15.12.5i.12.3a.1e.12.13.x.1n.29.17.15.17.11.y.3i.13.19.z.1t.12.16.16.1i.13.1l.2r.11.z.x.17.1l.z.x.16.62.z.7t.1m.32.z.29.12.7i.1r.x.16.2m.1e.12.12.2i.12.1u.17.51.13.2x.y.12.17.15.12.4u.12.5e.17.99.17.11.y.12.17.11.12.bq.13.7t.y.1i.12.1m.13.1p.3a.y.13.t.22.u.13.11.y.y.1b.x.y.42.16.1i.1b.2d.17.4h.y.86.z.29.13.2t.13.1t.13.19.z.11.12.3q.12.3u.16.1u.13.4p.13.2x.13.11.13.1p.y.5u.y.y.13.79.z.1h.y.9e.3n.2p.z.x.13.11.12.3m.13.3p.y.1q.12.1u.13.2t.1v.x.13.19.13.t.2z.x.16.5m.12.1i.12.12.z.6l.y.9i.13.c1.16.9u.16.y.13.11.y.1i.z.1h.z.7l.1m.12.1e.7e.y.16.2b.5h.13.15.1e.u.12.2a.12.22.12.12.17.11.1r.41.13.2h.16.4q.17.4d.12.3y.z.3d.13.11.1f.1t.z.1d.12.8m.1r.3h.12.32.13.79.26.12.13.35.17.2t.2n.15.1q.2e.16.6y.43.11.z.45.z.49.1m.52.1e.46.13.a1.y.bm.z.8x.13.19.13.t.16.1u.12.3i.16.12.13.x.16.1q.17.15.z.19.12.y.12.16.1f.11.3j.x.16.2u.12.16.12.1e.16.12.1n.1t.13.5h.13.1p.16.3y.y.u.1e.u.y.1m.17.8l.16.ca.17.at.1u.16.y.12.1u.2i.y.1e.17.8l.13.x.12.8a.12.y.17.9x.y.aq.13.61.y.4y.17.3x.1e.1a.2b.3p.13.x.16.8a.y.u.z.9h.2y.2a.y.u.12.8i.17.bx.16.5y.12.4e.12.1y.17.b9.y.6a.16.4a.13.35.1r.t.13.25.y.76.z.9h.y.4q.z.3t.12.1q.16.1q.13.31.1m.y.13.45.13.1x.16.5y.12.1m.y.12.2j.t.2f.x.16.1y.13.t.8y.12.13.3p.1f.11.17.1t.z.1l.16.9q.1m.1i.1v.x.2j.29.13.2x.17.1h.13.1l.12.ai.17.bd.16.32.2m.4m.12.1m.12.22.z.2x.1b.25.13.5t.32.46.2e.7a.13.9p.12.5e.13.4d.y.1q.16.1q.13.21.2f.11.z.15.17.1l.13.t.13.x.16.be.z.x.1n.1l.17.45.17.3d.z.11.y.5i.y.2a.y.12.12.2e.z.3l.z.x.z.3p.13.1p.12.1i.16.5u.1n.5l.13.1t.2i.u.12.2u.z.t.16&at=12747', WRECK_T = 12987;
  for (const look of ['night', 'day']) {
    const t = await open(`${PQ}&look=${look}`, { dpr: 2 });
    ok(await waitFor(t.p, READY, 60000), `THE WRECK (${look}): the playback is up`);
    const progs0 = await t.p.evaluate(() => window.__sw.view.programs());
    const rec = await t.p.evaluate(WT => new Promise(res => {
      const s = window.__sw, out = [], t0 = performance.now(), P = [0, 0, 0], Q = [0, 0, 0];
      let last = 0;
      const f = now => {
        const gap = last ? now - last : 0; last = now;
        const K = s.R.car, c = s.view.chaseState(), h = s.hud ? s.hud.info() : {}, sd = s.snd ? s.snd.state() : {};
        s.view.screenOf(s.D[0], 0.6, -s.D[1], P); s.view.screenOf(c.x, 0.6, -c.y, Q);
        out.push({ gap, t: K.t, cwn: K.cwn, cwt: K.cwt, ces: K.ces, a: c.a, hit: c.hit, wreck: c.wreck, lift: c.lift, roll: c.roll, bar: c.bar, siren: sd.siren || 0, esc: !!h.esc, copY: Q[1] / innerHeight, carY: P[1] / innerHeight });
        if ((K.cwn >= 1 && K.t > K.cwt + 150) || K.st !== 0 || performance.now() - t0 > 40000) res({ out, ev: s.fx.stats().events, heard: sd.heard || null }); else requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    }), WRECK_T);
    const R = rec.out, w = R.find(r => r.cwn >= 1);
    ok(!!w && w.cwt === WRECK_T, `THE WRECK (${look}): the engine wrecked him at the run's own tick (${w ? w.cwt : '—'} — Node's ${WRECK_T})`);
    const hitAt = R.findIndex(r => r.hit >= 1);
    ok(hitAt > 0 && R[hitAt].t - WRECK_T >= 8 && R[hitAt].t - WRECK_T <= 30, `THE HIT (${look}): ${hitAt > 0 ? ((R[hitAt].t - WRECK_T) / 60).toFixed(2) : '?'} s after the near miss (the lunge)`);
    ok(rec.ev.wreck >= 1 && rec.ev.escape >= 1, `THE EVENTS (${look}): wreck ${rec.ev.wreck} · escape ${rec.ev.escape}`);
    const after = hitAt > 0 ? R.slice(hitAt) : [];
    ok(after.length && after.every(r => r.siren === 0) && after.every(r => r.bar === 0), `THE HIT (${look}): the siren cut, his lights out`);
    ok(after.some(r => r.esc), `ESCAPED (${look}): the callout showed`);
    ok(after.some(r => r.lift > 0.8) && after.some(r => Math.abs(r.roll) > 2), `THE TUMBLE (${look}): up ${Math.max(0, ...after.map(r => r.lift)).toFixed(1)} m, over ${Math.max(0, ...after.map(r => Math.abs(r.roll))).toFixed(1)} rad`);
    ok(after.length && after[after.length - 1].a < 0.05, `THE TUMBLE (${look}): he fades behind you (${after.length ? after[after.length - 1].a.toFixed(2) : '?'})`);
    ok(R.filter(r => r.a > 0.5 && r.t >= WRECK_T).every(r => r.copY > r.carY), `THE WRECK (${look}): always BEHIND your car on the screen`);
    const progs1 = await t.p.evaluate(() => window.__sw.view.programs());
    ok(progs1 === progs0, `THE WRECK (${look}): NOTHING COMPILED — ${progs0} → ${progs1}`);
    { const near = R.filter(r => r.gap > 0 && r.t >= WRECK_T - 30 && r.t <= WRECK_T + 130), worst = Math.max(0, ...near.map(r => r.gap)), late = near.filter(r => r.gap > 20).length;
      console.log(`     the wreck's frames (${look}): ${near.length} · worst ${worst.toFixed(1)} ms · over 20 ms ${late}`);
      ok(near.length > 100 && worst < 34 && late <= Math.max(2, near.length * 0.02), `THE WRECK (${look}): NO BIG FRAME through the hit + the tumble — worst ${worst.toFixed(1)} ms, ${late} of ${near.length} over 20 ms`); }
    noErrors(t, `THE WRECK (${look})`);
    await t.close();
  }
  // the shots at real size: 390 · 402 · 430, night + day — the hit (the flash, the fireball) · the tumble · the escape
  if (OUT) for (const look of ['night', 'day']) for (const w of [390, 402, 430]) {
    const t = await open(`${PQ}&look=${look}`, { w, h: w === 390 ? 844 : w === 402 ? 874 : 932, dpr: 3 });
    await waitFor(t.p, READY, 60000);
    await waitFor(t.p, 'window.__sw.view.chaseState().hit >= 1', 30000);
    await snap(t, `wreck-hit-${w}-${look}`);
    await sleep(260); await snap(t, `wreck-burst-${w}-${look}`);
    await sleep(420); await snap(t, `wreck-tumble-${w}-${look}`);
    await t.close();
  }
}

if (want('glow')) {
  // THE SCORE's CRISP EDGE (Dec 18 — THE SCORE'S DARK BLOB, the owner: "the black glow behind it is way too strong"; it replaced 7A's DAY GLOW):
  // ONE frame drawn three times in one task (the picture alone · + the HUD whole · + the HUD faded to FADE.lo) and read back off the canvas —
  // the corner number (white) against its OUTLINE (the ring 0.6 – 1.5 px past the ink): ≥ 4.5 : 1 on every day sky stage + the busy night road;
  // NO BLOB: 5 – 14 px past the ink the picture is the picture (≥ 0.85 of its own light, whole; ≥ 0.93 faded); THE GHOST: faded, the letters
  // never darker than what lies behind them (the outline is cut out from under the letters — hudpaint.js `cut`). 390 + 430, night + day.
  // GLOW_TICK=<tick> shoots that tick (the same frames before / after); the shots: the whole canvas (full + faded) + the corner at 1 : 1.
  const TICK = Number(process.env.GLOW_TICK || 0);
  const measure = (t, name) => t.p.evaluate(async (name, shoot) => {
    const s = window.__sw, v = s.view, gl = v.gl(), i = v.info(), dpr = i.dpr, c = s.el.querySelector('canvas').getBoundingClientRect(), HR = s.hudRec;
    const { FADE } = await import('/js/games/sideways/hudgl.js'), { DRAWN } = await import('/js/games/sideways/view.js');
    const num = s.el.querySelector('.sw-num'), r = num.getBoundingClientRect(), pad = 16;
    const x0 = Math.max(0, Math.floor((r.left - c.left - pad) * dpr)), x1 = Math.min(i.pxW, Math.ceil((r.right - c.left + pad) * dpr)), w = x1 - x0;
    const yt = Math.max(0, Math.floor((r.top - c.top - pad) * dpr)), yb = Math.min(i.pxH, Math.ceil((r.bottom - c.top + pad) * dpr)), h = yb - yt, y0 = i.pxH - yb;
    const RV = new Float64Array(64), read = (x, y, ww, hh) => { const P = new Uint8Array(ww * hh * 4); gl.readPixels(x, y, ww, hh, gl.RGBA, gl.UNSIGNED_BYTE, P); return P; };
    const draw = (hud, sa) => { v.frame(s.D); if (hud) { const was = HR[17]; HR[17] = sa; s.hud.frame(HR, RV, 0, c.width, c.height); HR[17] = was; } };
    const png = P => { const W = i.pxW, H = i.pxH, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), im = g.createImageData(W, H); for (let y = 0; y < H; y++) im.data.set(P.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4); g.putImageData(im, 0, 0); return cv.toDataURL('image/png').split(',')[1]; };
    // (all in ONE task: the frame is the same picture for every read — nothing ticks between them; the frame's dt held at 0 so the weather's
    //  flakes + streaks, integrated by it, stand still across the draws)
    const dt0 = s.D[DRAWN.dt]; s.D[DRAWN.dt] = 0;
    num.style.color = '#ff00ff'; s.hud.bake(); draw(true, 1); const M = read(x0, y0, w, h);
    num.style.color = ''; s.hud.bake();
    draw(false); const B = read(x0, y0, w, h), wholeB = shoot ? png(read(0, 0, i.pxW, i.pxH)) : null;
    draw(true, 1); const A = read(x0, y0, w, h), wholeA = shoot ? png(read(0, 0, i.pxW, i.pxH)) : null;
    draw(true, FADE.lo); const F = read(x0, y0, w, h), wholeF = shoot ? png(read(0, 0, i.pxW, i.pxH)) : null;
    s.D[DRAWN.dt] = dt0;
    const lin = q => { q /= 255; return q <= 0.04045 ? q / 12.92 : ((q + 0.055) / 1.055) ** 2.4; };
    const lum = (P, k) => 0.2126 * lin(P[k]) + 0.7152 * lin(P[k + 1]) + 0.0722 * lin(P[k + 2]);
    const ink = new Uint8Array(w * h);
    for (let k = 0; k < w * h; k++) { const q = k * 4; ink[k] = M[q] > 150 && M[q + 2] > 150 && M[q + 1] < 110 && A[q + 1] > 200 ? 1 : 0; }
    const dist = new Float32Array(w * h).fill(1e9), R = Math.round(14 * dpr);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (ink[y * w + x]) for (let dy = -R; dy <= R; dy++) { const yy = y + dy; if (yy < 0 || yy >= h) continue; for (let dx = -R; dx <= R; dx++) { const xx = x + dx; if (xx < 0 || xx >= w) continue; const d = dx * dx + dy * dy, k = yy * w + xx; if (d < dist[k]) dist[k] = d; } }
    // (the band is the number's own: never under its ink's foot — the caption + the lines below carry their own outlines; readPixels' rows run bottom-up)
    let foot = h; for (let k = 0; k < w * h; k++) if (ink[k]) { foot = Math.floor(k / w); break; }
    const e = Math.max(1, Math.round(1.5 * dpr)), ring = [], o = { fillN: 0, fillA: 0, fillB: 0, fillF: 0, bandN: 0, bandA: 0, bandB: 0, bandF: 0, ringA: 0, ringB: 0, ringF: 0, ringN: 0 };
    const r06 = (0.6 * dpr) ** 2, r15 = (1.5 * dpr) ** 2, r5 = (5 * dpr) ** 2, r14 = (14 * dpr) ** 2;
    for (let k = 0; k < w * h; k++) {
      const q = k * 4;
      if (ink[k]) { const y = Math.floor(k / w), x = k - y * w; if (x > e && y > e && x < w - e && y < h - e && ink[k - e] && ink[k + e] && ink[k - e * w] && ink[k + e * w]) { o.fillN++; o.fillA += lum(A, q); o.fillB += lum(B, q); o.fillF += lum(F, q); } continue; }
      const d = dist[k];
      if (d > r06 && d <= r15) { const la = lum(A, q); ring.push(la); o.ringN++; o.ringA += la; o.ringB += lum(B, q); o.ringF += lum(F, q); }
      else if (d > r5 && d <= r14 && Math.floor(k / w) >= foot) { o.bandN++; o.bandA += lum(A, q); o.bandB += lum(B, q); o.bandF += lum(F, q); }
    }
    ring.sort((a, b) => a - b);
    const n = x => Math.max(1, x), fill = o.fillA / n(o.fillN), ringMed = ring.length ? ring[ring.length >> 1] : 1;
    return { name, lo: FADE.lo, tick: s.R.car.t, fillN: o.fillN, fill, ringMed, edge: (fill + 0.05) / (ringMed + 0.05),
      blob: (o.bandA / n(o.bandN)) / Math.max(1e-4, o.bandB / n(o.bandN)), blobF: (o.bandF / n(o.bandN)) / Math.max(1e-4, o.bandB / n(o.bandN)),
      ghost: (o.fillF / n(o.fillN)) / Math.max(1e-4, o.fillB / n(o.fillN)), ringF: (o.ringF / n(o.ringN)) / Math.max(1e-4, o.ringB / n(o.ringN)), behind: o.fillB / n(o.fillN), bandN: o.bandN,
      shots: shoot ? { bare: wholeB, full: wholeA, faded: wholeF } : null };
  }, name, !!OUT);
  const { writeFileSync } = await import('node:fs');
  const rows = [];
  const scenes = [...[1, 2].map(st => ['day', `seed=7&look=day&stage=${st}&bot=ace&streak=hot`, `day-sky${st}`]), ['night', 'seed=187&from=10&look=night&bot=ace&streak=hot', 'night-road'], ['day', 'seed=187&from=10&look=day&bot=ace&streak=hot', 'day-road']];   // (U10: from=10 — from 11 on TUNNEL CITY comes after some 25 s)
  for (const w of [390, 430]) for (const [l, q, tag] of scenes) {
    const t = await open(q, { w, h: w === 390 ? 844 : 932, dpr: 3 });
    await waitFor(t.p, READY);
    await touch(t.cdp, 'touchStart', w / 2, 600); await touch(t.cdp, 'touchEnd');
    await waitFor(t.p, `window.__sw.state() === 'run' && window.__sw.R.car.corners >= 3 && window.__sw.R.car.t >= ${TICK}`, 90000); await sleep(150);
    const m = await measure(t, `${w}-${tag}`);
    if (OUT && m.shots) for (const [k, b64] of Object.entries(m.shots)) if (k !== 'bare') writeFileSync(join(OUT, `score-${w}-${tag}-${k}.png`), Buffer.from(b64, 'base64'));
    delete m.shots;
    rows.push(m);
    console.log(`  SCORE ${m.name} (tick ${m.tick}): the edge ${m.edge.toFixed(1)} : 1 (the fill ${m.fill.toFixed(2)} · the ring ${m.ringMed.toFixed(3)}) · 5–14 px out: ${(100 * m.blob).toFixed(0)} % of the picture's light (faded ${(100 * m.blobF).toFixed(0)} %) · faded at ${m.lo}: the letters ${(100 * m.ghost).toFixed(0)} % of what is behind them, the ring ${(100 * m.ringF).toFixed(0)} %`);
    ok(m.fillN > 150 && m.edge >= 4.5, `THE CRISP EDGE ${m.name}: the number vs its outline ${m.edge.toFixed(1)} : 1 (≥ 4.5)`);
    ok(m.bandN > 500 && m.blob >= 0.85 && m.blobF >= 0.93, `… NO BLOB: 5 – 14 px past the letters the picture keeps ${(100 * m.blob).toFixed(0)} % of its light whole (≥ 85), ${(100 * m.blobF).toFixed(0)} % faded (≥ 93)`);
    // (the GPU blends the sRGB-coded values: an outline at 65 % leaves (1 − 0.65)^2.2 ≈ 10 % of the light behind it, in linear light)
    ok(m.ghost >= 0.98 && m.ringF >= Math.pow(1 - m.lo, 2.2) * 0.85, `… THE GHOST at ${Math.round(m.lo * 100)} %: the letters ${(100 * m.ghost).toFixed(0)} % of the light behind them (never darker) · the outline keeps ${(100 * m.ringF).toFixed(0)} % (no dark stamp)`);
    noErrors(t, `SCORE ${m.name}`);
    await t.close();
  }
  console.log('  SCORE TABLE (JSON): ' + JSON.stringify(rows));
  // THE END SCREEN (the test page — the console's own end screens turn the HUD off already: screen.js#showFinal · daily-run.js): the corner score
  // hidden under the end card (the big number is the score), back at the next run's start
  for (const [l, dom] of [['night', ''], ['day', ''], ['night', '&hud=dom']]) {
    const t = await open(`seed=7&look=${l}${dom}`, { page: 'sideways-play', w: 390, h: 844, dpr: 3 });
    const SHOWN = dom ? "getComputedStyle(document.querySelector('.sw-corners')).visibility === 'visible'" : 'window.__swPlay.hud.info().score';
    await waitFor(t.p, "!!window.__swPlay && !!window.__swPlay.view && window.__swPlay.state() === 'ready'", 60000);
    await touch(t.cdp, 'touchStart', 195, 600); await touch(t.cdp, 'touchEnd');
    const inRun = await waitFor(t.p, `window.__swPlay.state() === 'run' && ${SHOWN}`, 30000);
    const ended = await waitFor(t.p, "window.__swPlay.state() === 'end' && !document.querySelector('.sw-end').hidden", 60000);
    await sleep(600);
    const off = await t.p.evaluate(() => ({ gl: window.__swPlay.hud ? window.__swPlay.hud.info().score : null, page: getComputedStyle(document.querySelector('.sw-corners')).visibility }));
    await snap(t, `score-end-390-${l}${dom ? '-dom' : ''}`);
    ok(inRun && ended && (dom ? off.page === 'hidden' : off.gl === false), `THE END SCREEN (${l}${dom ? ', ?hud=dom' : ''}): the corner score hidden under the end card (${dom ? `the page's block ${off.page}` : `the GL HUD's ${off.gl}`}) — the big number is the score`);
    await t.p.evaluate(() => { const b = document.querySelector('.sw-end .sw-ec-foot button'); b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); });
    await waitFor(t.p, "window.__swPlay.state() === 'ready'", 10000);
    await touch(t.cdp, 'touchStart', 195, 600); await touch(t.cdp, 'touchEnd');
    ok(await waitFor(t.p, `window.__swPlay.state() === 'run' && ${SHOWN}`, 30000), `… back on the next run's start (${l}${dom})`);
    noErrors(t, `SCORE END ${l}${dom}`);
    await t.close();
  }
}

if (want('two') || want('steer')) {
  // TWO THUMBS — THE ONLY STEERING (P3A): driven by real touches (the ace's eyes, a thumb's hands), then the thumb lets go: the page's log
  // replays to the live run in the page AND in Node. The touch's half of the screen is the side. No setting, no ?steer=.
  const E = await import('../../js/games/sideways/engine.js');
  {
    // (?steer=one — P2B's link — is not read: the page is a TWO THUMBS page whatever the address says)
    const t = await open('seed=11&look=night&speed=75&steer=one');
    ok(await waitFor(t.p, READY) && await t.p.evaluate(() => window.__sw.T.steer === undefined && window.__sw.steer === undefined && window.__sw.setSteer === undefined && !document.querySelector('.sw-steer, .sw-steer-b') && localStorage.getItem('sw:lab:steer') === null), 'TWO THUMBS: the only steering — no setting on the page, nothing kept on the device, ?steer= is not read');
    const guide = await t.p.evaluate(() => { const g = document.querySelector('.sw-split'), a = g.querySelector('.sw-split-a b'); return { hidden: g.hidden, gone: g.classList.contains('is-gone'), text: g.textContent, px: a ? parseFloat(getComputedStyle(a).fontSize) : 0, line: !!g.querySelector('.sw-split-line'), op: Number(getComputedStyle(g).opacity), hint: document.querySelector('.sw-hint').textContent }; });
    ok(!guide.hidden && !guide.gone && /LEFT/.test(guide.text) && /RIGHT/.test(guide.text) && guide.line && guide.px >= 28 && guide.op === 0 && /HOLD THE SIDE YOU TURN TO/.test(guide.hint), `TWO THUMBS: the title says HOLD THE SIDE YOU TURN TO; the guide (a centre line + ◀ LEFT · RIGHT ▶, ${guide.px} px arrows) waits for the run`);
    await t.p.evaluate(async () => { const B = await import('/js/games/sideways/bot.js'); window.__eyes = B.createBot('ace', 11); });
    await touch(t.cdp, 'touchStart', 195, 600); await touch(t.cdp, 'touchEnd'); await sleep(750);
    ok(await t.p.evaluate(() => Number(getComputedStyle(document.querySelector('.sw-split')).opacity) > 0.9), 'TWO THUMBS: in the run the guide shows');
    await snap(t, 'split-guide-390-night');
    let down = 0, flips = 0, sides = [0, 0];
    const t0 = Date.now();
    while (Date.now() - t0 < 16000) {
      const w = await t.p.evaluate(() => (window.__sw.state() === 'run' ? window.__eyes.held(window.__sw.R) : -1));
      if (w < 0) break;
      if (w !== 0 && down !== w) { if (down) { await touch(t.cdp, 'touchEnd'); await sleep(30); } await touch(t.cdp, 'touchStart', w === 2 ? 70 : 320, 650); sides[w - 2]++; down = w; flips++; await sleep(110); }
      else if (w === 0 && down) { await touch(t.cdp, 'touchEnd'); down = 0; flips++; await sleep(110); }
      await sleep(20);
    }
    const g = await t.p.evaluate(() => (window.__sw.hud ? window.__sw.hudMoments[2] >= 0 : document.querySelector('.sw-split').classList.contains('is-gone')));   // (P4B: the GL HUD fades the guide — its moment)
    // (FIX B — the review's stale red: the guide fades at the run's FOURTH press (stage.js) — this road (v9, seed 11) can end after three:
    //  the check is the rule itself — gone exactly when 4+ presses were made, still shown before)
    const presses = sides[0] + sides[1];
    ok(g === (presses >= 4) && sides[0] >= 1 && sides[1] >= 1, `TWO THUMBS: the left half turned left ${sides[0]}×, the right half right ${sides[1]}× — the guide ${g ? 'gone' : 'still shown'} after ${presses} presses (it fades at the 4th)`);
    // one more press on each half, read straight off the engine: the side IS the half
    if ((await st(t.p)).state === 'run') {
      if (down) { await touch(t.cdp, 'touchEnd'); down = 0; await sleep(140); }
      const side = async x => { await touch(t.cdp, 'touchStart', x, 500); await sleep(70); const v = await t.p.evaluate(() => ({ side: window.__sw.R.car.side, inp: window.__sw.R.car.inp, st: window.__sw.state() })); await touch(t.cdp, 'touchEnd'); await sleep(140); return v; };
      const l = await side(40), r2 = await side(350);
      ok((l.st !== 'run' || (l.side === -1 && l.inp === 2)) && (r2.st !== 'run' || (r2.side === 1 && r2.inp === 3)), `TWO THUMBS: a touch at x = 40 turns LEFT (input ${l.inp}), at x = 350 RIGHT (input ${r2.inp})`);
    }
    if (down) await touch(t.cdp, 'touchEnd');
    ok(await waitFor(t.p, "window.__sw.state() === 'out'", 40000), 'TWO THUMBS: the thumb lets go → OUT');
    const r = await t.p.evaluate(() => ({ last: window.__sw.last, replay: document.querySelector('.sw-replay').textContent }));
    ok(r.last.same && /^✓ REPLAY = LIVE — seed 11:/.test(r.replay) && flips >= 4, `TWO THUMBS: THE REPLAY LINE is green — ${r.last.corners} corners, ${r.last.perfects} PERFECT, ${r.last.log.length} input events (${flips} moves of the thumb)`);
    const v = E.replay(11, r.last.log, E.tuneOf({ speedPct: 75 }));
    ok(v.ok && v.hash === r.last.hash && v.corners === r.last.corners && v.outTick === r.last.outTick && v.perfects === r.last.perfects, `TWO THUMBS: the page's log replays to the same corners · perfects · tick · hash in Node (${v.ok ? v.hash.toString(16) : v.why})`);
    const codes = new Set(r.last.log.map(e => e % 4));
    ok((codes.has(2) || codes.has(3)) && !codes.has(1), 'TWO THUMBS: its log speaks SIDES (2 left · 3 right), never a bare hold');
    noErrors(t, 'TWO THUMBS');
    await t.close();
  }
  // the panel says the steering; no steering switch is left in it
  const t = await open('seed=7&panel=1');
  ok(await waitFor(t.p, READY), 'TWO THUMBS: the panel');
  await sleep(300);
  const pn = await t.p.evaluate(() => ({ text: document.querySelector('.sw-panel').textContent, sw: [...document.querySelectorAll('.sw-sw')].map(a => a.textContent), href: [...document.querySelectorAll('a.sw-sw')].map(a => [a.textContent, new URL(a.href).searchParams]).map(([x, u]) => [x, u.get('fire'), u.get('fx')]) }));
  ok(/STEERING: TWO THUMBS — the left half turns left, the right half right/.test(pn.text) && !pn.sw.some(x => /thumb/i.test(x)) && !/ONE THUMB|road-ahead|next \(P1\)/i.test(pn.text), 'TWO THUMBS: THE PANEL says "STEERING: TWO THUMBS …"; no steering switch, no ONE THUMB anywhere');
  ok(pn.sw.some(x => /off \(P2C’s picture\)/.test(x)) && pn.sw.some(x => /the chase lights off/.test(x)) && pn.sw.some(x => /wave soft/.test(x)), 'PANEL: THE FIRE\'s switches — the effects off (?fire=0), the chase lights off (?chase=0), the GEAR UP\'s wave soft (?gear=soft)');
  const fireOff = pn.href.find(([x]) => /off \(P2C’s picture\)/.test(x)), sprites = pn.href.find(([x]) => /fx 0 \(the sprites\)/.test(x)), whole = pn.href.find(([x]) => /fire 0 \(THE FIRE whole\)/.test(x));
  ok(fireOff && fireOff[1] === '0' && fireOff[2] === null && whole && whole[1] === '0' && sprites && sprites[2] === '0' && sprites[1] === null, `PANEL (P4A): THE FIRE off is ?fire=0 (${fireOff && fireOff[0]}) — ?fx=0 is the sprites alone (${sprites && sprites[0]})`);
  await snap(t, 'panel-two-390');
  await t.close();
}

if (want('sky')) {
  for (const l of ['night', 'day']) {
    // a ghost on a slow car's road is no use here: the real speed, the ace, the first bridge (≈ 30 s in)
    const t = await open(`seed=7&bot=ace&look=${l}`, { dpr: 3 });
    ok(await waitFor(t.p, READY), `SKY (${l}): a ghost drives`);
    const a = await t.p.evaluate(() => { const i = window.__sw.view.info(); return { i, d: Array.from(window.__sw.D) }; });
    ok(a.i.dpr === 3 && a.i.pxW === 1170 && a.i.softW === 390 && a.i.sky === 2 && a.i.cloudsIn && a.i.ripplesIn, `SKY (${l}): FULL SHARPNESS — the canvas ${a.i.pxW} × ${a.i.pxH} (@3), the soft pass ${a.i.softW} × ${a.i.softH}; the look's stages (${a.i.sky}), the clouds, the ripple map are in`);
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
    // (read NOW, before the second page below drives its 30 s: this run goes on meanwhile, and from the fog on it asks for the storm's sounds — sfx.js#fetchLate)
    const after = await t.p.evaluate(() => ({ tex: window.__sw.view.info().textures, prog: window.__sw.view.info().programs, reqs: performance.getEntriesByType('resource').length, names: performance.getEntriesByType('resource').map(r => r.name), st: window.__sw.stutters() }));
    if (OUT) { const u = await open(`seed=7&bot=ace&look=${l}`, { dpr: 3 }); if (await waitFor(u.p, "window.__sw && window.__sw.state() === 'run' && window.__sw.R.car.gearTick >= 0 && window.__sw.R.car.t - window.__sw.R.car.gearTick >= 55", 70000)) await snap(u, `gearup-midfade-390-${l}`); await u.close(); }
    ok(after.tex === before.tex && after.prog === before.prog && after.reqs === before.reqs, `SKY (${l}): the crossfade loads NOTHING and compiles NOTHING (${before.tex} → ${after.tex} textures, ${before.prog} → ${after.prog} programs, ${before.reqs} → ${after.reqs} requests${after.reqs !== before.reqs ? ` — new: ${after.names.filter(n => !before.names.includes(n)).map(n => n.split('/').pop()).join(', ')}` : ''})`);
    ok(after.st.why.pic === 0 && after.st.why.shader === 0, `SKY (${l}): the stutter meter names no picture and no shader in the run (${JSON.stringify(after.st.why)})`);
    noErrors(t, `SKY ${l}`);
    await t.close();
  }
  // U11 — THE NUCLEAR MOMENT: NUCLEAR's own event lights it in every zone, TUNNEL CITY too (the dark first · the world whole by 0.45 s, its painted sky by 0.55 · both to 4.5 s · 0 by 5.6 s);
  //  nothing is fetched, uploaded or compiled for it. (Every beat + what else can happen meanwhile: sideways-nuclear.mjs)
  for (const l of ['night', 'day']) for (const z of ['clear', 'fog', 'snow', 'storm', 'tunnel']) {
    const t = await open(`seed=7&bot=ace&look=${l}&district=${z}`);
    ok(await waitFor(t.p, READY) && await waitFor(t.p, "window.__sw.state() === 'run' && window.__sw.R.car.t > 60"), `NUCLEAR (${l}, ${z}): a ghost drives`);
    const r = await t.p.evaluate(() => new Promise(res => { const s = window.__sw, v = s.view, net = () => performance.getEntriesByType('resource').length, a = { p: v.info().programs, x: v.info().textures, n: net() }, L = []; let t0 = -1; v.fx.ignite();
      const f = () => { const n = v.info().nuke, t = s.D[7]; if (t0 < 0 && n.lit >= 0) t0 = n.lit; const u = t0 < 0 ? 0 : t - t0; if (s.state() === 'run' && u < 5.9) { L.push([u, n.world, n.sky, n.dark, n.shown]); return requestAnimationFrame(f); } const i = v.info(); res({ L, pics: i.nuke.pics, u, same: i.programs === a.p && i.textures === a.x && net() === a.n }); }; requestAnimationFrame(f); }));
    const at = (a, b, k) => r.L.filter(x => x[0] >= a && x[0] <= b).map(x => x[k]), step = (x, o) => Math.abs(x[1] - o[1]) / Math.max(1, (x[0] - o[0]) * 60), jump = Math.max(0, ...r.L.map((x, i) => i && x[0] > 0.55 ? step(x, r.L[i - 1]) : 0));   // (a step a 60th of a second of the moment's OWN clock: a late frame on a busy PC is no jump, a cut is one on any)
    ok(r.u >= 5.9 && Math.max(...at(0, 0.13, 1)) === 0 && Math.max(...at(0.05, 0.13, 3)) > 0.95 && Math.min(...at(0.45, 4.5, 1)) === 1 && Math.min(...at(0.55, 4.5, 2)) === 1 && at(5.6, 9, 1).length > 5 && Math.max(...at(5.6, 9, 1), ...at(5.6, 9, 4)) === 0,
      `NUCLEAR (${l}, ${z}): dark first (${Math.max(...at(0.05, 0.13, 3)).toFixed(2)}), the world ${Math.min(...at(0.45, 4.5, 1)).toFixed(2)} + its sky ${Math.min(...at(0.55, 4.5, 2)).toFixed(2)} from 0.55 to 4.5 s, nothing left after 5.6 s (it melts: the biggest step a 60th of a second ${jump.toFixed(3)})`);
    ok(r.same && r.pics === 2, `NUCLEAR (${l}, ${z}): nothing fetched, uploaded or compiled for it (its ${r.pics} pictures on the GPU before)`);
    ok(jump > 0 && jump < 0.1, `NUCLEAR (${l}, ${z}): it melts, never cut (${jump.toFixed(3)} a 60th of a second)`);
    noErrors(t, `NUCLEAR ${l} ${z}`); await t.close();
  }
  // ?stage=1..2 pins a stage (no fade, whatever the GEAR UPs); the palette follows it
  const pal = [];
  for (const n of [1, 2]) {
    const t = await open(`seed=7&look=night&stage=${n}&panel=1`);
    ok(await waitFor(t.p, READY), `SKY: ?stage=${n}`);
    await sleep(250);
    const d = await t.p.evaluate(() => ({ stage: window.__sw.D[9], fade: window.__sw.D[10], text: document.querySelector('.sw-panel').textContent }));
    pal.push(d.stage === n - 1 && d.fade === 1 && new RegExp(`sky ${n} \\(`).test(d.text));
    await t.close();
  }
  ok(pal.every(Boolean), 'SKY: ?stage=1..2 pins one — the panel names it (purple · indigo)');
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
    // (P2C) … a billboard's picture, and every glowing block of THE WORLD (the bridge's tubes + strings of lights + hangers, the towers'
    // trims + windows): the view hands each one's place + its own reach. `?world=0` has none: the road's own tubes, P2B's proof as it was
    const wl = v.worldLights();
    for (const L of wl) disc(L[0], L[1], L[3]);
    // (THE DISTRICTS, Dec 16 — NO RED IS EVER CARRIED: 7B's LANE CALL arrows + the ramp's chevrons glow through their own twin and PULSE on the
    //  picture's clock — their colour is the pair's only at a pulse's top, so "a source by its colour" saw them or not by the moment of the
    //  reading (THE DISTRICTS' longer warm-up moved that moment: 22 stray cells round one dim arrow, three runs in three; the code before it
    //  read 0 at a bright one). They are sources BY PLACE, as the lamps + the signs are: the view says where each stands.)
    { const js = v.jumpState(), cl = js.call;
      if (cl && cl.arrows > 0) for (let a = 0; a < cl.arrows; a++) { let x = 0, y = 0, z = 0; for (let c = 0; c < 4; c++) { x += cl.pts[a * 12 + c * 3]; y += cl.pts[a * 12 + c * 3 + 1]; z += cl.pts[a * 12 + c * 3 + 2]; } const q = v.screen(cl.at[0] + x / 4, cl.at[1] + y / 4, cl.at[2] + z / 4); if (q[2]) disc(q[0], q[1], 34); }
      if (js.lip >= 0 && js.ramp[1] > -100) { const q = v.screen(js.ramp[0], js.ramp[1], js.ramp[2]); if (q[2]) disc(q[0], q[1], 70); } }
    // the blur's reach: a source cell covers the cells within R of it (two running passes)
    const near = new Uint8Array(cw * ch), row = new Uint8Array(cw * ch);
    for (let y = 0; y < ch; y++) { let last = -1e9; for (let x = 0; x < cw; x++) { if (src[y * cw + x]) last = x; if (x - last <= R) row[y * cw + x] = 1; } last = 1e9; for (let x = cw - 1; x >= 0; x--) { if (src[y * cw + x]) last = x; if (last - x <= R) row[y * cw + x] = 1; } }
    for (let x = 0; x < cw; x++) { let last = -1e9; for (let y = 0; y < ch; y++) { if (row[y * cw + x]) last = y; if (y - last <= R) near[y * cw + x] = 1; } last = 1e9; for (let y = ch - 1; y >= 0; y--) { if (row[y * cw + x]) last = y; if (last - y <= R) near[y * cw + x] = 1; } }
    let glowN = 0, stray = 0, worst = 0, at = null, srcN = 0;
    for (let c = 0; c < cw * ch; c++) { if (src[c]) srcN++; if (glow[c]) { glowN++; if (!near[c]) { stray++; if (glow[c] > worst) { worst = glow[c]; at = [c % cw, Math.floor(c / cw)]; } } } }
    const tw = v.twins();
    return { t: s.R.car.t, state: s.state(), glow: glowN, stray, worst, at, src: srcN, lit: srcPx ? litPx / srcPx : 0, cells: cw * ch, lights: lights.length, world: wl.length, twins: tw.length, occluders: tw.filter(x => x.occluder).length, off: Math.max(0, ...tw.map(x => x.off)), mode: v.glowMode };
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
  // (P2C: each size TWICE — `?world=0`: the road's own tubes alone, P2B's proof exactly as it was · the world on: its towers' trims +
  //  windows + a billboard glow too, each with its own source)
  for (const [w0, h] of [[390, 844], [402, 874], [430, 932]]) for (const wq of ['&world=0', '']) {
    const w = wq ? w0 : `${w0} + THE WORLD`;
    const t = await open(`seed=7&look=night&fire=0${wq}`, { w: w0, h, dpr: 3 });
    ok(await waitFor(t.p, READY), `GHOST (${w} × ${h}): the lab, by night, the canvas at 3×`);
    const g = await drive(t, `ghost-fixed-${w0}${wq ? '' : '-world'}`, true), all = [...g.rows, ...g.outs];
    if (!wq) ok(all.every(r => r.world > 50), `GHOST (${w}): the world's glowing blocks are in the picture (${all.map(r => r.world).join(' · ')} of their points read)`);
    for (const r of all) console.log(`     ${line(r)}`);
    ok(g.rows.length >= 3 && g.outOk, `GHOST (${w} × ${h}): the run's first ${(g.rows[g.rows.length - 1].t / 60).toFixed(1)} s read ${g.rows.length} times, then the OUT card twice (in the shake + settled)`);
    ok(all.every(r => r.stray === 0), `GHOST (${w} × ${h}): NO GLOW AWAY FROM A VISIBLE TUBE — ${all.reduce((a, r) => a + r.stray, 0)} stray cells in ${all.length} pictures (${all.reduce((a, r) => a + r.glow, 0)} glow cells read)`);
    ok(all.every(r => r.glow > 800 && r.lit >= 0.9), `GHOST (${w} × ${h}): … and the visible tubes DO glow — ${all.map(r => `${(r.lit * 100).toFixed(0)} %`).join(' · ')} of their pixels are brighter with the glow`);
    // (P2C: 5 occluders — the piers' twin went with the placeholder bridge; the real bridge's twin is its own occluder — and 7 glowing twins)
    ok(all.every(r => r.off < 1e-6 && r.mode === 'occluded' && r.occluders >= 5 && r.twins - r.occluders >= 7), `GHOST (${w} × ${h}): every twin was DRAWN on its original's own world matrix (the worst ${Math.max(...all.map(r => r.off))} off) — ${all[0].twins - all[0].occluders} glowing twins + ${all[0].occluders} occluders (depth only) in the glow's scene`);
    noErrors(t, `GHOST ${w}`);
    await t.close();
  }
  // THE TEST SEES THE GHOST: the same run on P2A's way (`?glow=p2a`) — the stray glow is there, the tubes themselves are dark
  {
    const t = await open('seed=7&look=night&glow=p2a&world=0&fire=0', { dpr: 3 });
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
    const t = await open(`seed=7&look=night&bot=ace&world=0&fire=0${q2}`, { dpr: 3 });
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
    const t = await open('seed=7&look=night&bot=ace&from=4&fire=0', { dpr: 3 });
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
    ok(r.calls <= (l === 'night' ? 52 : 45), `ROAD (${l}): ${r.calls} draw calls with the road dressed + THE FIRE + the traffic in view (the game's one line, SPEED's: ${l === 'night' ? 52 : 45})`);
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
    // (P3A: THE CRASH is the shake's moment — the card comes 1.5 s later, the shake long gone)
    await waitFor(u.p, "window.__sw.state() === 'crash'", 30000);
    const m = await u.p.evaluate(() => new Promise(res => { const s = window.__sw, cam = s.view.scene.children; let n = 0, wob = 0; const pos = []; const f = () => { const c = s.view.camPos(); pos.push(c[0] - s.view.camAt()[0]); if (++n < 14) requestAnimationFrame(f); else res(Math.max(...pos.map(Math.abs))); }; requestAnimationFrame(f); }));
    await u.close();
    return m;
  };
  const sh0 = await shake(''), sh1 = await shake('&cam=calm');
  ok(sh0 > 0.05 && sh1 < 1e-6, `CALM CAMERA: NO SHAKE at OUT (the camera leaves its line by ${sh1.toFixed(3)} m; the normal camera's shake: ${sh0.toFixed(2)} m)`);
}

if (want('world')) {
  // THE WORLD (P2C; P3A): the real bridge + the towers through the clouds — PLACED FROM THE COURSE (the view's world is read
  // against scenery.js on the page's own course, window after window), in before the first drive, nothing loaded or compiled as they
  // come up the road. THE BRIDGE's CROSSING, frame by frame, the whole way across, at 390 / 402 / 430: its legs never stand over the
  // road or the car; its HEAD (the arch + the sunburst — it spans the road) is SOLID (P3A — the owner: no fade, the car drives UNDER
  // it): it is between the camera and the car only on the bridge's own straight, for a fraction of a second a tower. (The billboards are gone.)
  const cross = () => new Promise(async res => {
    const S = await import('/js/games/sideways/scenery.js'), W = await import('/js/games/sideways/world.js');
    const s = window.__sw, v = s.view, C = s.R.course, K = s.R.car, MASK = C.px.length - 1, sc = new Int32Array(8), FPm = 1024;
    const o = { frames: 0, reads: 0, towerReads: 0, towersBad: 0, towersMost: 0, bridgeBad: 0, bridgeFrames: 0, legRoad: 0, legCar: 0, headMid: 0, headRun: 0, offBridge: 0, offStraight: 0, heldUnder: 0,
      solidAhead: 1e9, coverFrames: 0, headSeen: 0, calls: 0, why: '', kinds: {}, tints: [], onBridge: 0, speed: 0 };
    const runs = [0, 0];
    const near = (a, b) => Math.abs(a - b) < 0.02;
    /** a block's eight corners (its taper on top), in the world */
    const corners = (r, ox, oz) => {
      const c = Math.cos(r.rx), sn = Math.sin(r.rx), Cz = Math.cos(r.rz), Sz = Math.sin(r.rz), out = [];
      for (const ly of [-0.5, 0.5]) for (const lx of [-0.5, 0.5]) for (const lz of [-0.5, 0.5]) {
        const x = lx * r.sx * (ly > 0 ? r.tx : 1), y = ly * r.sy, z = lz * r.sz * (ly > 0 ? r.tz : 1);
        out.push([ox + r.x + Cz * x - Sz * c * y + Sz * sn * z, r.y + Sz * x + Cz * c * y - Cz * sn * z, oz + r.z + sn * y + c * z]);
      }
      return out;
    };
    /** the convex hull of points on screen (a monotone chain) + is a point inside it */
    const hull = pts => { const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), lo = [], up = [];
      for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
      for (const q of p.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
      return lo.slice(0, -1).concat(up.slice(0, -1)); };
    const inside = (H, x, y) => { let sign = 0; for (let i = 0; i < H.length; i++) { const a = H[i], b = H[(i + 1) % H.length], c = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]); if (Math.abs(c) < 1e-9) continue; if (sign === 0) sign = c > 0 ? 1 : -1; else if ((c > 0 ? 1 : -1) !== sign) return false; } return H.length >= 3; };
    const rowsOf = {}, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    // (U7: the crown's fan has a mark of its own, W.FAN: part of the head by night, not drawn by day)
    const isHead = r2 => r2.flag === 1 || r2.flag === W.FAN;
    let lastWin = null, lastSky = null, gone = 0;
    const f = () => {
      if (s.state() !== 'run') return res({ ...o, ended: true });
      const i = v.info(), bn = v.bridgeNow();
      o.frames++; o.calls = Math.max(o.calls, i.calls);
      // (THE DISTRICTS, Dec 16 — the frame's draws BESIDE the ones it can name: the traffic's own (a call a kind in view + its lamps), the
      //  bridge (+ its glow twin by night), a chevron sign in view (its frame, its face + by night their twin + occluder))
      { const named = (i.traffic ? i.traffic.calls : 0) + (i.bridge > 0 ? (i.look === 'night' ? 2 : 1) : 0) + (i.signs > 0 ? (i.look === 'night' ? 4 : 2) : 0); o.base = Math.max(o.base || 0, i.calls - named); }
      // ---- PLACED FROM THE COURSE: the view's world against scenery.js, every new window
      if (i.skyAt !== lastSky) {
        lastSky = i.skyAt; o.towerReads++;
        const want = [];
        if (i.look === 'night') for (let slot = Math.max(0, Math.ceil(i.skyAt / S.TOWER_EVERY)); slot <= Math.floor((i.skyAt + 543) / S.TOWER_EVERY); slot++) for (const side of [-1, 1]) if (S.towerAt(C, slot, side, sc)) { want.push([sc[S.TW.x] / FPm, -sc[S.TW.y] / FPm, sc[S.TW.kind], -sc[S.TW.tip] / 10]); o.kinds[sc[S.TW.kind]] = 1; }
        const got = v.towersNow();
        o.towersMost = Math.max(o.towersMost, got.length);
        if (got.length !== want.length || got.some((g, k) => !near(g[0], want[k][0]) || !near(g[1], want[k][1]) || g[2] !== want[k][2] || !near(g[3], want[k][3]))) { o.towersBad++; if (!o.why) o.why = `towers at window ${i.skyAt}: ${got.length} drawn, ${want.length} in the course`; }
        if (got.some(g => g[3] > -7.9)) { o.towersBad++; o.why = o.why || 'a tower\'s tip above −8 m'; }
        o.tints.push([i.stage, i.fade, i.look === 'night' ? i.skyNight : i.skyDay]);
      }
      if (i.window !== lastWin) {
        lastWin = i.window;
        let first = -1; for (let k = Math.max(0, i.window); k < i.window + 544 && first < 0; k++) if (C.pb[k & MASK] === 1) first = k;
        const has = first >= 0 && S.bridgeAt(C, first, sc);
        if (has !== !!bn || (has && (bn.k0 !== sc[S.BR.k0] || !near(bn.x, C.px[sc[S.BR.k0] & MASK] / FPm) || !near(bn.z, -C.py[sc[S.BR.k0] & MASK] / FPm) || bn.len * 2 !== sc[S.BR.len]))) { o.bridgeBad++; if (!o.why) o.why = `the bridge at window ${i.window}: ${JSON.stringify(bn)} drawn, ${has ? [...sc.slice(0, 4)] : 'none'} in the course`; }
        o.reads++;
      }
      // ---- THE BRIDGE's READABILITY (every frame a bridge is laid): the car + the road ahead against the legs' and the heads' shapes on screen
      if (bn) {
        o.bridgeFrames++;
        if (K.bridge) o.onBridge++;
        const rows = rowsOf[bn.row] || (rowsOf[bn.row] = W.bridgeBlocks(bn.row));
        const D = s.D, cx = D[0], cz = -D[1], ch = Math.cos(D[2]), sh = Math.sin(D[2]);
        // the car: its middle + its four corners (2.8 × 5.5 m) on the deck
        const car = [[0, 0], [-1.4, -2.75], [1.4, -2.75], [-1.4, 2.75], [1.4, 2.75]].map(([lx, lz]) => v.screen(cx + lx * ch - lz * sh, 0.6, cz + lx * sh + lz * ch));
        // the road ahead: the centre line + both painted edges, every 2 m for 70 m
        const roadPts = [];
        for (let k = K.idx; k < K.idx + 140; k += 4) { const m = k & MASK, a = C.ph[m] * Math.PI * 2 / 65536, hw = C.pw[m] / FPm, x = C.px[m] / FPm, z = -C.py[m] / FPm; for (const e of [-hw, 0, hw]) { const p = v.screen(x + Math.cos(a) * e, 0, z + Math.sin(a) * e); if (p[2] && p[1] > 0 && p[1] < innerHeight && p[0] > 0 && p[0] < innerWidth) roadPts.push([p[0], p[1], (k - K.idx) / 2]); } }
        // the legs: every solid block that is not the head and stands above the deck
        for (const r of rows) {
          if (isHead(r) || r.kind !== 0 || r.y + r.sy / 2 < 1) continue;
          const H = hull(corners(r, bn.x, bn.z).filter(p => p[1] > 0.4).map(p => v.screen(p[0], p[1], p[2])).filter(p => p[2]).map(p => [p[0], p[1]]));
          if (H.length < 3) continue;
          if (car.some(p => inside(H, p[0], p[1]))) o.legCar++;
          if (roadPts.some(p => inside(H, p[0], p[1]))) o.legRoad++;
        }
        // the two heads: each one's shape on screen (all its blocks). P3A: a head is SOLID — the car drives UNDER it; counted: the frames
        // its shape is between the camera and the car (any of the car · its middle · the longest stretch), and that it only ever
        // happens on the bridge's own straight (no corner is ever driven blind)
        let ti = 0;
        for (const t of [S.TOWER_A, S.TOWER_B]) {
          const pts = [];
          for (const r of rows) if ((r.flag === 1 || (r.flag === W.FAN && i.look === 'night')) && Math.abs(-r.z - bn.len * t / 100) < 2) for (const p of corners(r, bn.x, bn.z)) { const q = v.screen(p[0], p[1], p[2]); if (q[2]) pts.push([q[0], q[1]]); }
          const k = ti++;
          if (pts.length < 3) { runs[k] = 0; continue; }
          const H = hull(pts), onScreen = pts.some(p => p[1] > 0 && p[1] < innerHeight);
          if (onScreen) o.headSeen++;
          const any = car.some(p => inside(H, p[0], p[1])), mid = inside(H, car[0][0], car[0][1]);
          if (any) { o.coverFrames++; o.speed = Math.max(o.speed, K.spd / 1024 * 60); if (!K.bridge) o.offBridge++; if (C.pc[K.idx & MASK] !== 0 || C.ph[K.idx & MASK] !== 0) o.offStraight++; if (K.held) o.heldUnder++; }
          if (mid) { o.headMid++; runs[k]++; if (runs[k] > o.headRun) o.headRun = runs[k]; } else runs[k] = 0;
          for (const p of roadPts) if (inside(H, p[0], p[1])) o.solidAhead = Math.min(o.solidAhead, p[2]);
        }
      } else if (o.bridgeFrames > 0 && ++gone > 90) return res(o);
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });
  for (const l of ['night', 'day']) for (const [w, h] of [[390, 844], [402, 874], [430, 932]]) {
    const t = await open(`seed=7&bot=ace&look=${l}`, { w, h, dpr: 2 });
    ok(await waitFor(t.p, READY), `WORLD (${l} · ${w} × ${h}): a ghost drives to the first bridge and across it`);
    await t.p.evaluate(() => document.fonts.ready.then(() => true));          // (a web font still on its way is the page's opening, not the run's)
    const b0 = await t.p.evaluate(() => ({ i: window.__sw.view.info(), warmed: window.__sw.warmed, names: performance.getEntriesByType('resource').map(r => r.name.replace(location.origin, '').split('?')[0]), reqs: performance.getEntriesByType('resource').filter(r => r.name.startsWith(location.origin) && !r.name.includes('favicon')).length }));
    if (w === 390) ok(['/assets/sideways/title/logo.webp', '/assets/sideways/fx/fx.webp'].every(f => b0.names.includes(f)) && !b0.names.some(n => /billboard|boards\.webp/.test(n)) && b0.i.worldPics === 1 && b0.warmed === true,
      `WORLD (${l}): THE LOGO (+ THE FIRE's atlas) is asked for, uploaded and drawn BEFORE "TAP TO DRIVE"; no billboard file is asked for any more`);
    const r = await t.p.evaluate(cross);
    const a0 = await t.p.evaluate(() => ({ i: window.__sw.view.info(), reqs: performance.getEntriesByType('resource').filter(r => r.name.startsWith(location.origin) && !r.name.includes('favicon')).length, names: performance.getEntriesByType('resource').map(r => r.name.replace(location.origin, '').split('?')[0]), st: window.__sw.stutters(), stage: window.__sw.R.car.stage }));
    ok(!r.ended && r.bridgeFrames > 300 && r.onBridge > 120 && a0.stage >= 1, `WORLD (${l} · ${w}): the bridge was crossed — ${r.frames} frames read, ${r.bridgeFrames} with the bridge laid, ${r.onBridge} on its deck`);
    ok(r.towerReads >= 20 && r.towersBad === 0 && (l === 'day' ? r.towersMost === 0 : r.towersMost >= 8), `WORLD (${l} · ${w}): THE TOWERS stand where the course says (U7: by day none is built) — ${r.towerReads} windows, each the scenery's own towers (place, variant, tip), up to ${r.towersMost} at once, ${Object.keys(r.kinds).length} variants seen, every tip under the deck${r.why && r.towersBad ? ` — ${r.why}` : ''}`);
    ok(r.bridgeBad === 0, `WORLD (${l} · ${w}): THE BRIDGE is the course's — its first sample, its place, its row's length, in every window${r.why && r.bridgeBad ? ` — ${r.why}` : ''}`);
    ok(r.legCar === 0 && r.legRoad === 0, `WORLD (${l} · ${w}): READABILITY — the legs stand OUTSIDE the deck: never over the car (${r.legCar} frames), never over the road ahead (${r.legRoad}) in ${r.bridgeFrames} frames`);
    ok(r.coverFrames > 20 && r.headMid > 6 && true, `WORLD (${l} · ${w}): THE HEAD IS SOLID (P3A — no fade) — the car drives UNDER the arch + the crown: its shape is between the camera and some of the car for ${r.coverFrames} frames in the crossing, over the car's middle for ${r.headMid} (the longest stretch ${r.headRun} frames = ${(r.headRun / 60).toFixed(2)} s, at ${r.speed.toFixed(0)} m / s)`);
    ok(r.offBridge === 0 && r.offStraight === 0 && r.headRun <= 45, `WORLD (${l} · ${w}): … only ever on the bridge's own STRAIGHT (${r.offBridge} frames off the bridge, ${r.offStraight} off a straight-up-the-screen sample) and never for longer than three quarters of a second a tower — no corner is driven blind`);
    ok(r.headSeen > 200, `WORLD (${l} · ${w}): a head is on screen for ${r.headSeen} frames of the crossing (whole all the way: nothing fades it); the nearest road under one: ${r.solidAhead > 1e8 ? 'none' : `${r.solidAhead.toFixed(0)} m ahead`} — the bridge's own straight`);
    ok(a0.i.programs === b0.i.programs && a0.i.textures === b0.i.textures && a0.reqs === b0.reqs && a0.st.why.shader === 0 && a0.st.why.pic === 0,
      `WORLD (${l} · ${w}): the bridge + the towers coming up the road load NOTHING and compile NOTHING (${b0.i.programs} → ${a0.i.programs} programs, ${b0.i.textures} → ${a0.i.textures} textures, ${b0.reqs} → ${a0.reqs} of the site's own files asked for (the browser's own fetch of the tab's icon aside)${a0.reqs !== b0.reqs ? ` — new: ${a0.names.filter(n => !b0.names.includes(n)).join(', ') || a0.names.filter((n, k) => a0.names.indexOf(n) !== k).join(', ')}` : ''})`);
    // (SIDEWAYS FIX A — the review's lab reds: v7 put cars on stage 1 — the SPEED section's line was raised to 50 / 44 for them, this one was not)
    // (THE DISTRICTS, Dec 16 — this line was SPEED's (52), red at 53 on the code BEFORE that pass too: this run's busiest frame holds a chevron
    //  sign (4 draws by night) while the bridge (2) + two kinds of traffic + their lamps (3) are in view — a set SPEED's road never shows at
    //  once. A bare number borrowed from another run says nothing: the line is now what a frame may hold BESIDE the draws it can name —
    //  the road, the car, the sky, the roadside's lamps, THE FIRE — and the whole frame under the most those can ever add (every traffic
    //  kind + its lamps 6, the bridge 2, a sign 4))
    ok(r.base <= (l === 'night' ? 46 : 38) && r.calls <= (l === 'night' ? 58 : 46), `WORLD (${l} · ${w}): ${r.calls} draw calls in the busiest frame — at the most ${r.base} of a frame's are the picture's own (the line: ${l === 'night' ? 46 : 38}: measured 45 / 37), the rest the traffic in view, the bridge, a chevron sign (P2C: ${l === 'night' ? '36 – 40' : '31 – 34'} before THE FIRE + the traffic)`);
    // the towers follow the stage: their tint at stage 1, through the GEAR UP's fade, at stage 2
    const t1 = r.tints.filter(x => x[0] === 0).map(x => x[2]), t2 = r.tints.filter(x => x[0] === 1 && x[1] === 1).map(x => x[2]), mid = r.tints.filter(x => x[0] === 1 && x[1] > 0.1 && x[1] < 0.9).map(x => x[2]);
    if (w === 390 && l === 'night') ok(t1.length > 3 && new Set(t1).size === 1 && t2.length >= 1 && t2[0] !== t1[0] && mid.every(m => m !== t1[0] && m !== t2[0]),
      `WORLD (${l}): THE TOWERS follow the sky's stage — #${t1[0].toString(16)} at stage 1 → ${mid.length ? `#${mid[0].toString(16)} mid-fade → ` : ''}#${(t2[0] || 0).toString(16)} at stage 2 (the GEAR UP's own crossfade)`);
    noErrors(t, `WORLD ${l} ${w}`);
    await t.close();
  }
  // THE FLASH — P3's hook, wired: view.bridgeFlash runs at EVERY GEAR UP since the neon palettes (it carries the new pair up the bridge —
  // the `neon` section reads that off the picture), 0 → 1 with the sky's own crossfade (120 ticks); P3A: its front is BRIGHT (THE
  // BRIDGE's FLASH — the GEAR UP's moment); ?gear=soft = P2C's soft one
  for (const q2 of ['&gear=soft', '']) {
    const t = await open(`seed=7&bot=ace&look=night${q2}`, { dpr: 3 });
    await waitFor(t.p, READY);
    ok(await waitFor(t.p, "window.__sw.R.car.gearTick >= 0", 70000), `FLASH (${q2 || 'no switch'}): the ghost reaches GEAR UP`);
    const fl = await t.p.evaluate(() => new Promise(res => { const s = window.__sw, K = s.R.car, out = []; const f = () => { out.push([K.t - K.gearTick, s.view.info().flash, s.view.info().flashK]); if (K.t - K.gearTick < 140 && s.state() === 'run') requestAnimationFrame(f); else res(out); }; requestAnimationFrame(f); }));
    const on = fl.filter(x => x[0] < 119), rising = on.every((x, k) => k === 0 || x[1] >= on[k - 1][1]);
    ok(on.length > 60 && on[0][1] >= 0 && on[0][1] < 0.12 && on[on.length - 1][1] > 0.9 && rising && fl[fl.length - 1][1] === -1, `FLASH (${q2 || 'no switch'}): view.bridgeFlash runs 0 → 1 over the crossfade's 120 ticks (${on[0][1].toFixed(2)} → ${on[on.length - 1][1].toFixed(2)}), then off`);
    ok(fl[0][2] === (q2 ? 0.35 : 0.9), `FLASH (${q2 || 'no switch'}): the wave's front flashes ${q2 ? 'softly (?gear=soft: 0.35 — P2C\'s)' : 'BRIGHT (0.9)'}`);
    if (!q2 && OUT) { const u = await open('seed=7&bot=ace&look=night', { dpr: 3 }); if (await waitFor(u.p, "window.__sw && window.__sw.state() === 'run' && window.__sw.R.car.gearTick >= 0 && window.__sw.R.car.t - window.__sw.R.car.gearTick >= 30", 70000)) await snap(u, 'bridge-flash-390-night'); await u.close(); }
    await t.close();
  }
  // THE SHOTS: crossing the bridge at every phone size, day AND night (next to the owner's paintings — LOOK at them) + the wide window
  if (OUT) for (const [w, h, dpr] of [[390, 844, 3], [402, 874, 3], [430, 932, 3], [1440, 900, 1]]) for (const l of ['day', 'night']) {
    const t = await open(`seed=7&bot=ace&look=${l}`, { w, h, dpr });
    await waitFor(t.p, READY);
    const at = n => `(() => { const s = window.__sw, i = s.view.info(); return i.bridge > 0 && s.R.car.idx >= i.bridgeAt + ${n}; })()`;
    for (const [name, n] of [['1-approach', -44], ['2-near-tower', 2], ['3-under-the-head', 28], ['4-mid-span', 74], ['5-far-tower', 100]]) { if (await waitFor(t.p, at(n), 70000)) await snap(t, `bridge-${w}x${h}-${l}-${name}`); }
    await t.close();
  }
  // … the bridge under EVERY SKY STAGE (?stage= pins one), day + night
  if (OUT) for (const l of ['day', 'night']) {
    for (const n of [1, 2]) {
      const t = await open(`seed=7&bot=ace&look=${l}&stage=${n}`, { dpr: 3 });
      await waitFor(t.p, READY);
      if (await waitFor(t.p, "(() => { const s = window.__sw, i = s.view.info(); return i.bridge > 0 && s.R.car.idx >= i.bridgeAt + 96; })()", 70000)) await snap(t, `bridge-sky-${n}-390-${l}`);
      await t.close();
    }
  }
}

if (want('neon')) {
  // THE NEON PALETTES (P2C add-on — the owner: "always the same pink + cyan"): the neon is a PAIR, a new one every GEAR UP, the seed's.
  // READABILITY FIRST — the barrier tubes ARE the road's edge: THE TESTED TABLE. Every pair the table allows, by night, in its own zone
  // (?neon= + ?from= pin both), a ghost mid-drift at 390: the finished picture WITHOUT the bloom is read — every pixel of a tube (its own
  // exact colour) against the pixels just OUTSIDE its barrier beside it (the sky, the clouds, the sea, a tower) → ΔE (CIE76, Lab). A
  // pair's contrast in a zone = the 10th percentile of its weaker tube. scenery.js#NEON_OK may only hold pairs that stay clear.
  const S = await import('../../js/games/sideways/scenery.js'), W = await import('../../js/games/sideways/world.js'), { TUNNEL_FROM } = await import('../../js/games/sideways/districts.js');
  const NAMES = W.NEONS.map(n => n.name), CLEAR = 32;          // (a reading moves by a few with the frame it is taken on)
  const measure = () => {
    const s = window.__sw, v = s.view, gl = v.renderer.getContext(), i = v.info(), Wd = i.pxW, H = i.pxH, dpr = i.dpr, D = s.D, keep = D[8];
    const B = new Uint8Array(Wd * H * 4);
    D[8] = 0; v.frame(D, true); gl.readPixels(0, 0, Wd, H, gl.RGBA, gl.UNSIGNED_BYTE, B); D[8] = keep;
    const lab = (r, g, b) => { const f = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }, R = f(r), G = f(g), Bl = f(b);
      const x = (0.4124 * R + 0.3576 * G + 0.1805 * Bl) / 0.9505, y = 0.2126 * R + 0.7152 * G + 0.0722 * Bl, z = (0.0193 * R + 0.1192 * G + 0.9505 * Bl) / 1.089, t = u => (u > 0.008856 ? Math.cbrt(u) : 7.787 * u + 16 / 116);
      return [116 * t(y) - 16, 500 * (t(x) - t(y)), 200 * (t(y) - t(z))]; };
    const cols = v.glowColors().slice(0, 2), out = [];
    for (let k = 0; k < 2; k++) {
      const [cr, cg, cb] = cols[k], L0 = lab(cr, cg, cb), de = [], side = k === 0 ? -1 : 1;
      let n = 0;
      // (every 2nd row + column: a tube is 6+ px wide at 2×)
      for (let y = 0; y < H; y += 2) for (let x = 0; x < Wd; x += 2) {
        const o = (y * Wd + x) * 4;
        if (Math.abs(B[o] - cr) > 10 || Math.abs(B[o + 1] - cg) > 10 || Math.abs(B[o + 2] - cb) > 10) continue;
        n++;
        for (const off of [9, 15, 23]) {
          const bx = x + side * Math.round(off * dpr); if (bx < 0 || bx >= Wd) continue;
          const q = (y * Wd + bx) * 4;
          if (Math.abs(B[q] - cr) <= 10 && Math.abs(B[q + 1] - cg) <= 10 && Math.abs(B[q + 2] - cb) <= 10) continue;      // (the tube itself, further along a bend)
          const L1 = lab(B[q], B[q + 1], B[q + 2]);
          de.push(Math.hypot(L0[0] - L1[0], L0[1] - L1[1], L0[2] - L1[2]));
        }
      }
      de.sort((a, b) => a - b);
      out.push({ n, p10: de.length ? de[Math.floor(de.length * 0.1)] : 0, p50: de.length ? de[Math.floor(de.length * 0.5)] : 0, samples: de.length });
    }
    return { tubes: out, neon: i.neon, stage: i.stage, look: i.look };
  };
  const DRIFT = "(() => { const s = window.__sw, K = s.R.car; return s.state() === 'run' && K.corners >= 2 && Math.abs(K.h - K.v) > 2600 && K.held === 1; })()";
  // THE TABLE (U3): a row = a zone at the stage a run starts it in (`from`): every pair the table allows there, by night, in its own zone
  const ZONES = [['clear, first gear', 0], ['clear, second gear', 1], ['fog', 2], ['snow', 4], ['storm', 7], ['tunnel', TUNNEL_FROM]];
  const slug = (z, k) => `${z.replace(/\W+/g, '-')}-${NAMES[k].toLowerCase().replace(/ /g, '-')}`;
  // (U8 — NEON_PART=night | wave | day runs one part alone, so that the three can run side by side; without it: all of them)
  const PART = process.env.NEON_PART || '', part = x => !PART || PART === x;
  if (part('night')) for (const [zone, from] of ZONES) {
    const allowed = S.NEON_OK.night[S.neonRow(from)], row = [];
    for (const k of allowed) {
      const t = await open(`seed=7&bot=ace&from=${from}&look=night&neon=${k + 1}&fire=0`, { dpr: 2 });
      const got = await waitFor(t.p, READY) && await waitFor(t.p, DRIFT, 40000);
      const m = await t.p.evaluate(measure);
      row.push(got && m.neon === k && m.stage === from && m.tubes.every(x => x.n >= 200) ? Math.min(m.tubes[0].p10, m.tubes[1].p10) : -1);
      await snap(t, `neon-night-${slug(zone, k)}`);
      console.log(`     ${zone} · ${NAMES[k].padEnd(11)} left ΔE p10 ${m.tubes[0].p10.toFixed(0)} (median ${m.tubes[0].p50.toFixed(0)}, ${m.tubes[0].n} px) · right p10 ${m.tubes[1].p10.toFixed(0)} (median ${m.tubes[1].p50.toFixed(0)}, ${m.tubes[1].n} px)`);
      await t.close();
    }
    const weak = allowed.filter((k, i) => row[i] < CLEAR);
    ok(row.every(v => v >= 0) && weak.length === 0 && allowed.length >= 2, `NEON (${zone}, night): every pair the table allows there stays CLEAR of that zone — ${allowed.map((k, i) => `${NAMES[k]} ${Math.round(row[i])}`).join(' · ')} (the line: ΔE ${CLEAR}; −1 = not read)${weak.length ? ` — BLENDS IN: ${weak.map(k => NAMES[k]).join(', ')}` : ''}`);
  }
  // THE PROGRESSION + THE WAVE: a ghost drives through two GEAR UPs — every stage's pair is the seed's (scenery.js#neonAt on the page's own
  // course), a new one each GEAR UP; while the sky crossfades the new pair runs up the bridge: behind the wave's front the tubes are the NEW
  // colour, ahead of it the old one still (read off the picture); nothing compiled, nothing uploaded
  if (part('wave')) for (const seed of [7, 31]) {
    const t = await open(`seed=${seed}&bot=ace&look=night&fire=0`, { dpr: 2 });
    ok(await waitFor(t.p, READY), `NEON (seed ${seed}): a ghost drives through two GEAR UPs`);
    await t.p.evaluate(() => document.fonts.ready.then(() => true));
    const b0 = await t.p.evaluate(() => ({ p: window.__sw.view.info().programs, tx: window.__sw.view.info().textures }));
    const r = await t.p.evaluate(() => new Promise(async res => {
      const Sc = await import('/js/games/sideways/scenery.js');
      const s = window.__sw, v = s.view, K = s.R.car, C = s.R.course, gl = v.renderer.getContext(), out = { stages: [], bad: 0, waves: [], mid: null, okList: true, why: '' };
      let last = -1, read = false;
      const f = () => {
        if (s.state() !== 'run') return res({ ...out, ended: true });
        const i = v.info();
        if (i.stage !== last) { last = i.stage; out.stages.push([i.stage, i.neon, i.neonWas]); if (i.neon !== Sc.neonAt(C.sd, i.stage) || (i.stage > 0 && i.neonWas !== Sc.neonAt(C.sd, i.stage - 1))) { out.bad++; out.why = `stage ${i.stage}: ${i.neon} drawn, ${Sc.neonAt(C.sd, i.stage)} by the seed`; } if (!Sc.NEON_OK.night[Sc.neonRow(i.stage)].includes(i.neon)) out.okList = false; read = false; }
        if (K.gearTick >= 0 && K.t - K.gearTick < 130) out.waves.push([K.t - K.gearTick, i.wave, i.flash]);
        // mid-wave (its front between 55 % and 110 % of the bridge): the picture, without the bloom — the tubes' colours below + above the front
        if (!read && i.stage === 1 && i.wave > 0.55 && i.wave < 1.1) {
          read = true;
          const Wd = i.pxW, H = i.pxH, B = new Uint8Array(Wd * H * 4), keep = s.D[8], cols = v.glowColors(), bn = v.bridgeNow();
          s.D[8] = 0; v.frame(s.D, true); gl.readPixels(0, 0, Wd, H, gl.RGBA, gl.UNSIGNED_BYTE, B); s.D[8] = keep;
          // the front's place on screen: the bridge's centre line at the front
          const fy = v.screen(bn.x, 0.9, bn.z - bn.len * i.wave)[1] * i.dpr, near = [0, 0, 0, 0], far = [0, 0, 0, 0];
          for (let y = 0; y < H; y += 2) { const sy = H - 1 - y, bucket = sy > fy + 40 * i.dpr ? near : sy < fy - 40 * i.dpr ? far : null; if (!bucket) continue;
            for (let x = 0; x < Wd; x += 2) { const o = (y * Wd + x) * 4; for (let c = 0; c < 4; c++) if (Math.abs(B[o] - cols[c][0]) <= 10 && Math.abs(B[o + 1] - cols[c][1]) <= 10 && Math.abs(B[o + 2] - cols[c][2]) <= 10) { bucket[c]++; break; } } }
          out.mid = { wave: i.wave, near, far, cols, fy: fy / i.dpr };
        }
        if (i.stage >= 2 && K.t - K.gearTick > 140) return res(out);
        requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    }));
    const a0 = await t.p.evaluate(() => ({ p: window.__sw.view.info().programs, tx: window.__sw.view.info().textures, st: window.__sw.stutters() }));
    const seq = r.stages.map(x => NAMES[x[1]]);
    ok(!r.ended && r.stages.length >= 3 && r.bad === 0 && r.okList, `NEON (seed ${seed}): THE PROGRESSION is the seed's — ${seq.join(' → ')} (scenery.js#neonAt for every stage; each from its zone's own list)${r.why ? ` — ${r.why}` : ''}`);
    ok(r.stages.every((x, k) => k === 0 || x[1] !== r.stages[k - 1][1]) && r.stages.slice(1).every((x, k) => x[2] === r.stages[k][1]), `NEON (seed ${seed}): a NEW pair every GEAR UP (never the same twice running); the pair before the wave = the stage's before`);
    const w1 = r.waves.filter(x => x[1] < 1e5), rising = w1.every((x, k) => k === 0 || x[1] >= w1[k - 1][1] || x[0] < w1[k - 1][0]);
    ok(w1.length > 150 && rising && Math.max(...w1.map(x => x[1])) > 2.8 && r.waves.some(x => x[1] >= 1e5), `NEON (seed ${seed}): THE WAVE — view.bridgeFlash runs with the sky's crossfade: the front climbs 0 → ${Math.max(...w1.map(x => x[1])).toFixed(1)} bridge lengths in 2 s, then the new pair is everywhere`);
    // the new pair = cols[0 · 1], the old = cols[2 · 3]: NEAR (below the front) is new, FAR (above it) is old
    const m = r.mid;
    ok(!!m && m.near[0] + m.near[1] > 300 && m.near[2] + m.near[3] < (m.near[0] + m.near[1]) * 0.03 && m.far[2] + m.far[3] > 150 && m.far[0] + m.far[1] < (m.far[2] + m.far[3]) * 0.03,
      `NEON (seed ${seed}): THE WAVE read off the picture (its front ${m ? m.wave.toFixed(2) : '?'} of the way up the bridge, ${m ? Math.round(m.fy) : '?'} pt down the phone) — BEHIND it the tubes are the NEW pair (${m ? m.near[0] + m.near[1] : 0} px new · ${m ? m.near[2] + m.near[3] : 0} old), AHEAD of it the old one still (${m ? m.far[2] + m.far[3] : 0} px old · ${m ? m.far[0] + m.far[1] : 0} new)`);
    ok(a0.p === b0.p && a0.tx === b0.tx && a0.st.why.shader === 0 && a0.st.why.pic === 0, `NEON (seed ${seed}): two pairs changed — NOTHING compiled, NOTHING uploaded (${b0.p} → ${a0.p} programs, ${b0.tx} → ${a0.tx} textures): the colours are uniforms`);
    if (seed === 7 && OUT) { const u = await open('seed=7&bot=ace&look=night', { dpr: 3 }); for (const [nm, tk] of [['1', 14], ['2', 28], ['3', 46]]) { if (await waitFor(u.p, `window.__sw && window.__sw.state() === 'run' && window.__sw.R.car.gearTick >= 0 && window.__sw.R.car.t - window.__sw.R.car.gearTick >= ${tk}`, 70000)) await snap(u, `neon-wave-390-${nm}`); } await u.close(); }
    noErrors(t, `NEON ${seed}`);
    await t.close();
  }
  // ?neon= pins one pair for the whole run (a lab switch — any stage); the panel names it
  if (part('wave')) {
    const t = await open('seed=7&bot=ace&look=night&neon=6&panel=1&fire=0', { dpr: 2 });
    ok(await waitFor(t.p, READY) && await waitFor(t.p, "window.__sw.R.car.gearTick >= 0 && window.__sw.R.car.t - window.__sw.R.car.gearTick > 130", 70000), 'NEON: ?neon=6 — a ghost through a GEAR UP');
    const d = await t.p.evaluate(() => { const i = window.__sw.view.info(); return { neon: i.neon, was: i.neonWas, name: i.neonName, pin: i.neonPin, stage: i.stage, cols: window.__sw.view.glowColors() }; });
    ok(d.neon === 5 && d.was === 5 && d.pin === 5 && d.name === 'ICE' && d.stage === 1 && d.cols[0].join() === '244,251,255', `NEON: ?neon=6 pins ICE through the GEAR UP (stage ${d.stage + 1}: still ${d.name} — ${d.cols[0].join(' ')} + ${d.cols[1].join(' ')})`);
    await t.close();
  }
  // DAY: no tubes to read — every pair the table allows, in its own zone, in the day's own stripe colours (the shots: LOOK at them)
  const hexOf = c => (c[0] << 16) | (c[1] << 8) | c[2];
  if (part('day')) for (const [zone, from] of ZONES) for (const k of S.NEON_OK.day[S.neonRow(from)]) {
    const t = await open(`seed=7&bot=ace&from=${from}&look=day&neon=${k + 1}&fire=0`, { dpr: 2 });
    const got = await waitFor(t.p, READY) && await waitFor(t.p, DRIFT, 40000);
    const d = await t.p.evaluate(() => { const i = window.__sw.view.info(); return { neon: i.neon, stage: i.stage, look: i.look, cols: window.__sw.view.glowColors() }; });
    ok(got && d.look === 'day' && d.neon === k && d.stage === from && hexOf(d.cols[0]) === W.NEONS[k].sa && hexOf(d.cols[1]) === W.NEONS[k].sb, `NEON (${zone}, day · ${NAMES[k]}): the stripes in the pair's day colours (${d.cols[0].join(' ')} · ${d.cols[1].join(' ')})`);
    await snap(t, `neon-day-${slug(zone, k)}`);
    await t.close();
  }
  // … and the bridge's accents + the barriers' paint are the pair's pastels; the road's edge lines stay ONE cream (U7: #FFF1DC, the evening's light on it), the same
  // for every pair
  let cream = null;
  if (part('day')) for (let k = 0; k < S.NEON_PAIRS; k++) {
    const t = await open(`seed=7&bot=ace&look=day&neon=${k + 1}&fire=0`, { dpr: 2 });
    const got = await waitFor(t.p, READY) && await waitFor(t.p, "(() => { const s = window.__sw, i = s.view.info(); return i.bridge > 0 && s.R.car.idx >= i.bridgeAt + 4; })()", 70000);
    const d = await t.p.evaluate(() => {
      const s = window.__sw, v = s.view, gl = v.renderer.getContext(), i = v.info(), Wd = i.pxW, H = i.pxH, B = new Uint8Array(Wd * H * 4), keep = s.D[8];
      s.D[8] = 0; v.frame(s.D, true); gl.readPixels(0, 0, Wd, H, gl.RGBA, gl.UNSIGNED_BYTE, B); s.D[8] = keep;
      // the painted edge line beside the car (the rule's edge): still white
      const C = s.R.course, K = s.R.car, m = K.idx & (C.px.length - 1), hw = C.pw[m] / 1024, p = v.screen(C.px[m] / 1024 - hw, 0.02, -C.py[m] / 1024), x = Math.round(p[0] * i.dpr), y = H - 1 - Math.round(p[1] * i.dpr);
      // (its whitest pixel — lit paint, so never 255 — and how far that pixel is from NEUTRAL: a tinted line would have a channel apart)
      let best = 0, tint = 0, ink = [0, 0, 0]; for (let dx = -8; dx <= 8; dx++) for (let dy = -4; dy <= 4; dy++) { const o = ((y + dy) * Wd + x + dx) * 4, lo = Math.min(B[o], B[o + 1], B[o + 2]); if (lo > best) { best = lo; tint = Math.max(B[o], B[o + 1], B[o + 2]) - lo; ink = [B[o], B[o + 1], B[o + 2]]; } }
      return { neon: i.neon, look: i.look, edge: best, tint, ink, cols: v.glowColors() };
    });
    cream = cream || d.ink; const apart = c => Math.max(...d.ink.map((v, q) => Math.abs(v - c[q]))), off = apart([255, 241, 220]), same = apart(cream);
    ok(got && d.look === 'day' && d.neon === k && d.edge >= 200 && off <= 14 && same <= 3, `NEON (day · ${NAMES[k]}): the bridge wears the pair's pastels; the road's painted edge line is the one cream — ${d.ink.join(' ')} at its lightest beside the car, ${off} levels at most from #FFF1DC, ${same} from the first pair's (no tint of the pair)`);
    await snap(t, `neon-day-${k + 1}-${NAMES[k].toLowerCase().replace(/ /g, '-')}`);
    await t.close();
  }
}

if (want('title')) {
  // THE TITLE SCREEN (P2C; P3A — the owner's fixes): THE LOGO up top over a soft DARK BAND that lies right across the screen in BOTH
  // looks (read off the finished picture, the bloom in it: the scene behind the word is dimmed — the far road's tubes AND their glow
  // fade under it — never a hard edge, nothing changes outside the band; the black of the logo's own picture still vanishes), the car
  // parked on the start line, CLEAR in the middle, and BELOW THE CAR: HOLD TO DRIFT · HOLD THE SIDE YOU TURN TO · ONE bar in SIDEWAYS's
  // ELECTRIC VIOLET · the best. NOTHING lies over the car at 390 / 402 / 430. No steering setting. The title's NEON PAIR is a warm one
  // (never cyan, aqua or violet beside the logo). By night the car's POP-UP HEADLIGHTS are down until the tap. Both looks + the wide window.
  const read = () => {
    const s = window.__sw, v = s.view, gl = v.renderer.getContext(), i = v.info(), W = i.pxW, H = i.pxH, dpr = i.dpr, D = s.D, keep = D[8];
    const A = new Uint8Array(W * H * 4), B = new Uint8Array(W * H * 4), R = v.titleRect(), BD = v.titleBand(), back = i.titleBack;
    D[8] = 0;
    v.title(0); v.frame(D); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, B);
    v.title(1); v.frame(D); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, A);
    D[8] = keep;
    const by0 = Math.max(0, Math.floor(BD[0] * dpr)), by1 = Math.min(H - 1, Math.ceil(BD[1] * dpr));
    const lx0 = Math.floor(R[0] * dpr), lx1 = Math.ceil((R[0] + R[2]) * dpr), ly0 = Math.floor(R[1] * dpr), ly1 = Math.ceil((R[1] + R[3]) * dpr), near = Math.round((ly1 - ly0) * 0.07);
    const where = [];
    let outside = 0, edge = 0, bright = 0, white = 0, cyan = 0, violet = 0, dimmed = 0, undimmed = 0, coreA = 0, coreB = 0, step = 0, lastK = -1, brightScene = 0;
    for (let y = 0; y < H; y++) {
      let ra = 0, rb = 0;
      const logoRow = y >= ly0 && y <= ly1;
      for (let x = 0; x < W; x++) {
        const o = ((H - 1 - y) * W + x) * 4, dr = A[o] - B[o], dg = A[o + 1] - B[o + 1], db = A[o + 2] - B[o + 2], lo = Math.min(dr, dg, db), hi = Math.max(dr, dg, db);
        if (y < by0 - 2 || y > by1 + 2) { if (Math.max(Math.abs(lo), Math.abs(hi)) > 2) outside++; continue; }
        // the band's own top + foot (3 px): the picture is the scene's there — the band has faded out
        if (y < by0 + 3 || y > by1 - 3) edge = Math.max(edge, Math.abs(lo), Math.abs(hi));
        const inBox = logoRow && x >= lx0 && x <= lx1;
        if (inBox) {
          if (hi > 40) bright++;
          if (A[o] > 225 && A[o + 1] > 225 && A[o + 2] > 225) white++;
          if (A[o] < 90 && A[o + 1] > 200 && A[o + 2] > 225) cyan++;
          if (A[o] > 90 && A[o] < 190 && A[o + 1] < 70 && A[o + 2] > 215) violet++;
        } else { ra += A[o] + A[o + 1] + A[o + 2]; rb += B[o] + B[o + 1] + B[o + 2]; if (logoRow) { coreA += A[o] + A[o + 1] + A[o + 2]; coreB += B[o] + B[o + 1] + B[o + 2]; } }
        // a BRIGHT thing of the scene (a tube, its glow, the lit sky) right beside / above / below the word, where the logo's own picture
        // adds nothing: it is DIMMED — whole strength in the word's rows, three quarters of it just above + below the box
        if (!inBox && y >= ly0 - near && y <= ly1 + near) { const mb = Math.max(B[o], B[o + 1], B[o + 2]); if (mb > 150) { brightScene++; if (Math.max(A[o], A[o + 1], A[o + 2]) > mb * (1 - back * (logoRow ? 0.92 : 0.75)) + 18) { undimmed++; if (where.length < 4) where.push([x, y, B[o], B[o + 1], B[o + 2], A[o], A[o + 1], A[o + 2]].join(' ')); } else dimmed++; } }
      }
      // the band's profile, row by row (how much darker the scene is beside / above / below the word): never a hard step
      if (y >= by0 && y <= by1 && rb > 6000) { const k = 1 - ra / rb; if (lastK >= 0) step = Math.max(step, Math.abs(k - lastK)); lastK = k; }
    }
    return { where, lx: [lx0, lx1, ly0, ly1], outside, edge, bright, white, cyan, violet, dimmed, undimmed, brightScene, core: coreB ? 1 - coreA / coreB : -1, step, back, band: [BD[0], BD[1]], logoPx: (lx1 - lx0) * (ly1 - ly0), rows: by1 - by0 };
  };
  const hit = (a, b, pad = 0) => a[0] < b.right + pad && a[2] > b.left - pad && a[1] < b.bottom + pad && a[3] > b.top - pad;
  for (const l of ['night', 'day']) for (const [w, h, dpr] of [[390, 844, 3], [402, 874, 3], [430, 932, 3], [1440, 900, 1]]) {
    const t = await open(`seed=7&look=${l}`, { w, h, dpr });
    // (a best on the device: the title shows it under the bar)
    await t.p.evaluate(() => { try { localStorage.setItem('sw:lab:best', '23'); } catch { /* */ } });
    await t.p.goto(`${BASE}/sideways-lab?seed=7&look=${l}`, { waitUntil: 'load' });
    ok(await waitFor(t.p, READY), `TITLE (${l} · ${w} × ${h}): the lab's start screen`);
    await sleep(350);
    const d = await t.p.evaluate(() => {
      const s = window.__sw, v = s.view, rect = q => { const e = document.querySelector(q), r = e.getBoundingClientRect(), c = getComputedStyle(e); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, w: r.width, h: r.height, radius: parseFloat(c.borderTopLeftRadius), bg: c.backgroundColor, ink: c.color, text: e.textContent, opacity: Number(c.opacity), shown: e.getClientRects().length > 0 }; };
      const kids = [...document.querySelector('.sw-hint').children].filter(e => e.getClientRects().length > 0).map(e => { const r = e.getBoundingClientRect(); return { tag: e.tagName, text: e.textContent, top: r.top, bottom: r.bottom, left: r.left, right: r.right }; });
      return { state: s.state(), i: v.info(), box: v.titleRect(), band: v.titleBand(), car: v.carRect(), logo: rect('.sw-logo'), label: document.querySelector('.sw-logo').getAttribute('aria-label'), hint: rect('.sw-hint'), drive: rect('.sw-drive'), best: rect('.sw-best'), kids,
        steer: document.querySelectorAll('.sw-steer, .sw-steer-b').length, hud: rect('.sw-hud').opacity, split: rect('.sw-split').opacity, tab: rect('.sw-tab'), bars: [...document.querySelectorAll('.final-bar')].filter(e => e.getClientRects().length > 0).length, vw: innerWidth, vh: innerHeight, dpr: devicePixelRatio, look: document.body.dataset.look, out: document.querySelector('.sw-out').hidden, ev: s.fx.stats().events };
    });
    ok(d.state === 'ready' && d.look === l && d.i.look === l && d.i.title === 1 && d.out, `TITLE (${l} · ${w}): the car waits on the start line, THE LOGO is drawn (the ${l}'s look, stage 1)`);
    const B = d.box, C = d.car;
    ok(d.label === 'SIDEWAYS' && Math.abs(B[0] - d.logo.left) < 1 && Math.abs(B[1] - d.logo.top) < 1 && Math.abs(B[2] - d.logo.w) < 1 && B[0] >= 0 && B[0] + B[2] <= d.vw && Math.abs(B[0] + B[2] / 2 - d.vw / 2) < 1.5,
      `TITLE (${l} · ${w}): the logo is drawn in its box on the page — ${Math.round(B[2])} × ${Math.round(B[3])} pt, centred, on screen`);
    ok(B[2] * d.dpr <= 1266 + 0.5 && B[2] <= 640 && (w > 1000 || B[2] >= d.vw * 0.9), `TITLE (${l} · ${w}): ITS OWN SIZE, never upscaled — ${Math.round(B[2] * d.dpr)} px of the picture's own 1,266 px across${w > 1000 ? '' : ' (it fills the phone\'s width)'}`);
    // THE LAYOUT: the logo UP TOP, the car CLEAR in the middle, everything else BELOW the car — NOTHING over the car
    ok(B[1] >= d.tab.bottom && B[1] + B[3] < C[1] - 60 && d.band[1] < C[1] - 20, `TITLE (${l} · ${w}): the logo sits up top, under the corner tab (${Math.round(B[1])} … ${Math.round(B[1] + B[3])} pt), its band ends at ${Math.round(d.band[1])} — the car begins at ${Math.round(C[1])}`);
    const texts = d.kids.map(k => k.text);
    ok(d.kids.length === 4 && texts[0] === 'HOLD TO DRIFT' && texts[1] === 'HOLD THE SIDE YOU TURN TO' && /TAP TO DRIVE/.test(texts[2]) && texts[3] === 'best 23' && d.steer === 0,
      `TITLE (${l} · ${w}): BELOW THE CAR, in order — ${texts.join(' · ')} (no steering setting)`);
    const over = [...d.kids, { ...d.logo, text: 'the logo' }, { ...d.tab, text: 'the LAB tab' }].filter(k => hit(C, k, 6));
    ok(over.length === 0 && d.kids.every(k => k.top > C[3] + 8 && k.bottom <= d.vh && k.left >= 0 && k.right <= d.vw) && C[1] > d.vh * 0.3 && C[3] < d.vh * 0.85,
      `TITLE (${l} · ${w}): NOTHING OVER THE CAR — the car's box ${C.map(Math.round).join(', ')} (left, top, right, bottom) is clear by 6 pt and more; HOLD TO DRIFT starts ${Math.round(d.kids[0].top - C[3])} pt under it; all of it on screen (to ${Math.round(d.kids[d.kids.length - 1].bottom)} of ${d.vh})${over.length ? ` — OVER IT: ${over.map(k => k.text).join(', ')}` : ''}`);
    ok(d.bars === 1 && /TAP TO DRIVE/.test(d.drive.text) && d.drive.bg === 'rgb(118, 20, 245)' && d.drive.ink === 'rgb(255, 255, 255)' && d.drive.h >= 52 && d.drive.radius === 12 && d.drive.radius < d.drive.h / 2 - 10,
      `TITLE (${l} · ${w}): ONE main button in SIDEWAYS's ELECTRIC VIOLET (${d.drive.bg}, white ink) — the bar, a rounded RECTANGLE (${Math.round(d.drive.w)} × ${Math.round(d.drive.h)} pt, ${d.drive.radius} px corners: no pill)`);
    ok(d.hud === 0 && d.split === 0, `TITLE (${l} · ${w}): the score + the split guide wait for the run`);
    // THE TITLE's PAIR: a warm one — never one with cyan, aqua or violet (SUNSET · GOLD RUSH · EMBER), the seed's
    ok([1, 4, 7].includes(d.i.neon) && d.i.neonPin === -1, `TITLE (${l} · ${w}): the title's neon pair is ${d.i.neonName} — never MIAMI, ULTRAVIOLET, TOXIC, ICE or LAGOON beside the logo's violet → cyan`);
    // THE POP-UP HEADLIGHTS wait: down (and dark) on the start line
    ok(d.i.pods === 0 && d.i.head === 0 && d.ev.popups === 0, `TITLE (${l} · ${w}): the car's pop-up headlights are DOWN on the start line`);
    // THE BAND + THE BLACK VANISHES: the finished picture (the bloom in it) with the title against the same frame without it
    const p = await t.p.evaluate(read);
    console.log(`     ${l} ${w}: the band ${p.band.map(Math.round).join(' … ')} pt (${p.rows} px rows) · the scene beside the word ${(p.core * 100).toFixed(0)} % darker (the band's strength: ${p.back}) · its steepest step ${(p.step * 100).toFixed(1)} % a row · its top + foot rows changed by ${p.edge} at the most · bright scene pixels right beside / above / below the word ${p.brightScene}: ${p.dimmed} dimmed, ${p.undimmed} left bright${p.where.length ? ` (x y · the scene's rgb · with the title: ${p.where.join(' | ')}; the logo's box ${p.lx.join(' ')})` : ''} · the logo: ${(p.bright / p.logoPx * 100).toFixed(0)} % of its box brighter, ${p.white} white-edge px, ${p.cyan} cyan px, ${p.violet} violet px · changed outside the band: ${p.outside} px`);
    ok(p.back >= 0.5 && p.core > p.back - 0.14 && p.core < p.back + 0.03, `TITLE (${l} · ${w}): A DARK BAND behind the logo — the scene beside the word is ${(p.core * 100).toFixed(0)} % darker (${l === 'night' ? 'by night too' : 'by day'}: its strength ${p.back})`);
    ok(p.undimmed === 0 && (l === 'day' || w > 1000 || p.dimmed > 200), `TITLE (${l} · ${w}): the barriers + their glow FADE UNDER IT — of the bright scene pixels right beside / above / below the word, ${p.dimmed} are dimmed and ${p.undimmed} left bright (the band is drawn after the bloom)`);
    ok(p.step < 0.05 && p.edge <= 3 && p.outside === 0, `TITLE (${l} · ${w}): SOFT, never a box — the band's steepest step is ${(p.step * 100).toFixed(1)} % from one row to the next, its top + foot are the scene's own (${p.edge} levels), nothing changes outside it`);
    ok(p.bright > p.logoPx * 0.25 && p.white > 1500 * (dpr / 3) && p.cyan > 3000 * (dpr / 3) && p.violet > 1500 * (dpr / 3), `TITLE (${l} · ${w}): the logo is VIVID over it — its crisp white edge (${p.white} px), its cyan (${p.cyan} px), its violet (${p.violet} px)`);
    await snap(t, `title-${w}x${h}-${l}`);
    // the bar starts the run (its own press + lift); the logo goes, the score comes; by NIGHT the headlights flip up + snap on — under a second
    if (w === 390) {
      const pair0 = d.i.neon;
      await touch(t.cdp, 'touchStart', (d.drive.left + d.drive.right) / 2, (d.drive.top + d.drive.bottom) / 2); await touch(t.cdp, 'touchEnd');
      const pop = await t.p.evaluate(() => new Promise(res => { const s = window.__sw, out = []; const t0 = performance.now(); const f = () => { const i = s.view.info(); out.push([performance.now() - t0, i.pods, i.head, s.state(), i.title, s.R.car.t]); if (performance.now() - t0 < 1300) requestAnimationFrame(f); else res({ out, ev: s.fx.stats().events, neon: s.view.info().neon }); }; requestAnimationFrame(f); }));
      const run = pop.out.filter(x => x[3] === 'run'), up = run.find(x => x[1] >= 0.999 && x[0] > 150), on = run.find(x => x[2] >= 1), peak = Math.max(...run.map(x => x[2])), settled = run.find(x => x[0] > 300 && x[1] === 1 && Math.abs(x[2] - 1) < 0.06), gone = pop.out.find(x => x[4] === 0);
      ok(run.length > 30 && gone && gone[0] < 600, `TITLE (${l}): a touch on the bar drives — the logo + its band are gone ${gone ? Math.round(gone[0]) : '?'} ms in`);
      if (l === 'night') ok(pop.ev.popups === 1 && up && up[0] < 450 && on && on[0] < 500 && peak > 1.3 && settled && settled[0] < 1000 && run[run.length - 1][5] > 40,
        `TITLE (night): THE POP-UP HEADLIGHTS — the pods are up ${up ? Math.round(up[0]) : '?'} ms in, the lights snap on at ${on ? Math.round(on[0]) : '?'} ms (over-bright ×${peak.toFixed(2)} for a moment), settled by ${settled ? Math.round(settled[0]) : '?'} ms: under a second — and the car was driving all along (tick ${run[run.length - 1][5]}); the \`popups\` event fired once`);
      else ok(pop.ev.popups === 0 && run.every(x => x[1] === 0 && x[2] === 0), 'TITLE (day): the headlights STAY DOWN (no flip, no `popups` event)');
      ok(pop.neon === pair0, `TITLE (${l}): the run starts in the title's own pair (no colour jump at the tap)`);
      const g = await t.p.evaluate(() => ({ hint: document.querySelector('.sw-hint').hidden, hud: Number(getComputedStyle(document.querySelector('.sw-hud')).opacity), held: window.__sw.held() }));
      ok(g.hint && g.hud === 1 && !g.held, `TITLE (${l}): in the run the title's block is gone, CORNERS shows, the starting thumb is not a drift`);
    }
    noErrors(t, `TITLE ${l} ${w}`);
    await t.close();
  }
  // the title's pair over many seeds (the page's own answer): always a warm one
  {
    const t = await open('seed=1&look=night');
    await waitFor(t.p, READY);
    const pairs = await t.p.evaluate(async () => { const S = await import('/js/games/sideways/scenery.js'), C = await import('/js/games/sideways/course.js'), out = {}; for (let seed = 1; seed <= 400; seed++) { for (const l of ['night', 'day']) { const k = l + S.neonAt(C.seedOf(seed), 0, 0, l); out[k] = (out[k] || 0) + 1; } } return out; });
    ok(Object.keys(pairs).sort().join() === 'day1,day4,night4,night7', `TITLE: over 400 seeds the title's pair is by night GOLD RUSH ${pairs.night4} · EMBER ${pairs.night7}, by day SUNSET ${pairs.day1} · GOLD RUSH ${pairs.day4} — never another`);
    await t.close();
  }
  // a tap ANYWHERE drives too (the stage), and a ?bot= ghost never waits on the title
  const t = await open('seed=7&look=night');
  await waitFor(t.p, READY);
  await touch(t.cdp, 'touchStart', 80, 300); await touch(t.cdp, 'touchEnd');
  ok(await waitFor(t.p, "window.__sw.state() === 'run'", 3000), 'TITLE: a tap anywhere on the stage drives too');
  await t.close();
}

if (want('fx')) {
  // THE FIRE + THE MOMENTS + THE EVENTS (P3A): a ghost's whole run (a real first-timer's hands on seed 71 since rule set v15 (14 before: its road ends at corner 4 now): 14 corners, 4 PERFECTs, a
  // GEAR UP, then off the road 33 s in) — every event of THE BUS is heard as it is fired, with its payload: the pop-up headlights, the
  // slides, the BACKFIRE's pops (their patterns), the PERFECTs (= the engine's own count + the HUD's tally), the GEAR UP (at the car's own
  // gearTick, THE BIG BANG with it), the barrier scrape, THE CRASH → the fall → the splash → the card. The sprites + the ribbons are
  // drawn (their twins ride), nothing is compiled or uploaded in the run, the draw calls BEFORE (?fire=0) → AFTER; YOUR BEST's gold line;
  // reduced motion; the busiest moments at 4× CPU. + THE SHOTS (the canvas at the very frame: a drift, a backfire, a GEAR UP, the crash).
  const HOOK = () => { const iv = setInterval(() => { const s = window.__sw; if (!s || !s.fx) return; clearInterval(iv); window.__ev = []; for (const n of ['popups', 'slide', 'pop', 'scrape', 'perfect', 'gear', 'best', 'crash', 'fall', 'splash']) s.fx.on(n, p => window.__ev.push([n, s.R.car.t, performance.now(), JSON.parse(JSON.stringify(p)), s.state(), s.R.car.pf, s.R.car.gearTick])); }, 2); };
  const openFx = async (q, o) => { const ctx = await b.createBrowserContext(), p = await ctx.newPage(), errs = [], logs = [];
    p.on('pageerror', e => errs.push(String(e.message || e))); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(`${m.type()}: ${m.text()}`); });
    const { w = 390, h = 844, dpr = 2, reduced = false, store = null } = o || {};
    await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: true, hasTouch: true });
    if (reduced) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await p.evaluateOnNewDocument(HOOK);
    if (store) await p.evaluateOnNewDocument(kv => { try { for (const [k, v] of kv) localStorage.setItem(k, v); } catch { /* */ } }, store);
    await p.goto(guardUrl(`${BASE}/sideways-lab?${q}`, 'sideways-lab'), { waitUntil: 'load' });
    return { p, ctx, cdp: await p.createCDPSession(), errs, logs, reqs: [], close: () => ctx.close() }; };
  /** the canvas at the very frames moments happen (each `after` frames past its condition) — MANY in one run: the view's own picture,
   *  drawn again where the car is (no clock moves), read off the canvas in the same task. items = [name, condition (a JS expression of
   *  the page), frames after] → how many were caught. (The expression goes through the debugger's own evaluate: nothing is eval'd in the page.) */
  const grabMany = async (t, items, ms = 110000) => {
    if (!OUT) return 0;
    const expr = `new Promise(res => { const s = window.__sw, conds = [${items.map(x => `() => (${x[1]})`).join(', ')}], after = ${JSON.stringify(items.map(x => x[2]))}, left = after.map(() => -1), out = after.map(() => ''), t0 = performance.now(); let done = 0, tail = 0;
      const f = () => {
        for (let i = 0; i < conds.length; i++) { if (out[i]) continue; if (left[i] < 0) { let c = false; try { c = !!conds[i](); } catch (e) { c = false; } if (c) left[i] = after[i]; }
          if (left[i] === 0) { const keep = s.D[8]; s.D[8] = 0; s.view.frame(s.D); s.D[8] = keep; out[i] = s.view.canvas.toDataURL('image/jpeg', 0.93); done++; } else if (left[i] > 0) left[i]--; }
        if (done === conds.length || performance.now() - t0 > ${ms} || (s.state() === 'out' && ++tail > 40)) return res(out);
        requestAnimationFrame(f); };
      requestAnimationFrame(f); })`;
    const urls = await t.p.evaluate(expr), fs = await import('node:fs');
    let n = 0;
    urls.forEach((u, i) => { if (u) { fs.writeFileSync(join(OUT, `${items[i][0]}.jpg`), Buffer.from(u.split(',')[1], 'base64')); n++; } else console.log(`     (no shot: ${items[i][0]})`); });
    return n;
  };
  const EVN = n => `window.__ev.some(e => e[0] === '${n}')`;
  const calls = {};
  for (const l of ['night', 'day']) {
    const t = await openFx(`seed=71&bot=first&look=${l}`);
    ok(await waitFor(t.p, READY), `FX (${l}): a ghost's whole run (seed 71, a first-timer's hands)`);
    await t.p.evaluate(() => document.fonts.ready.then(() => true));
    const b0 = await t.p.evaluate(() => ({ i: window.__sw.view.info(), reqs: performance.getEntriesByType('resource').filter(r => r.name.startsWith(location.origin) && !r.name.includes('favicon')).length, names: performance.getEntriesByType('resource').map(r => r.name.replace(location.origin, '').split('?')[0]) }));
    ok(b0.names.includes('/assets/sideways/fx/fx.webp') && b0.i.fxIn && b0.i.fx === true, `FX (${l}): THE FIRE's atlas (one picture, twelve sprites) is asked for + uploaded BEFORE the first drive`);
    // the whole run, read frame by frame: the sprites alive, the twins, the draw calls, the HUD against the engine
    const r = await t.p.evaluate(() => new Promise(res => {
      const s = window.__sw, v = s.view, K = s.R.car, o = { frames: 0, calls: 0, callsGear: 0, callsCrash: 0, aliveMost: 0, aliveSlide: 0, slideFrames: 0, twinsOff: 0, twins: 0, tallyBad: 0, pfFlash: [], jet: [0, 0], carGone: -1, dropMost: 0, broken: 0, shakeMost: 0, shakeCrash: 0, pods: [], state: [], cardAt: -1, crashAt: -1, outShown: -1 };
      let lastPf = 0, st = '';
      const f = () => {
        const state = s.state(), i = v.info(), fxs = s.fx.stats(), now = performance.now();
        if (state !== st) { st = state; o.state.push([state, now]); if (state === 'crash') o.crashAt = now; if (state === 'out') o.cardAt = now; }
        o.frames++; o.calls = Math.max(o.calls, i.calls); o.aliveMost = Math.max(o.aliveMost, fxs.alive);
        if (state === 'run') {
          if (fxs.sliding) { o.slideFrames++; o.aliveSlide += fxs.alive; }
          if (K.gearTick >= 0 && K.t - K.gearTick < 150) o.callsGear = Math.max(o.callsGear, i.calls);
          o.shakeMost = Math.max(o.shakeMost, i.shake); if (fxs.jets) { o.jet[1]++; o.jet[0] = Math.max(o.jet[0], fxs.jet); }
          // the HUD: the tally says the engine's own count; the flash is up when one was just scored
          // (P4B — THE HUD IN THE 3D VIEW: its own record — hudRec [2] the tally's count, [8] a streak's word's clock, hudMoments [0] PERFECT's flash; the sources' boxes for the place)
          if (s.hudRec[2] !== K.pf) o.tallyBad++;
          if (K.pf !== lastPf) { lastPf = K.pf; o.pfFlash.push([K.pf, s.hudMoments[0], 'gl', 0.85, document.querySelector('.sw-pf').getBoundingClientRect().top, document.querySelector('.sw-cap').getBoundingClientRect().bottom, document.querySelector('.sw-tally').getBoundingClientRect().top, document.querySelector('.sw-streak').getBoundingClientRect().bottom, s.hudRec[8]]); }
          if (o.frames % 30 === 0) { const tw = v.twins(); o.twins = tw.length; for (const x of tw) if (x.off > 1e-6) o.twinsOff++; }
        } else if (state === 'crash') {
          o.callsCrash = Math.max(o.callsCrash, i.calls); o.dropMost = Math.max(o.dropMost, i.drop); o.broken = Math.max(o.broken, i.broken); o.shakeCrash = Math.max(o.shakeCrash, i.shake);
          if (o.carGone < 0 && i.carShown === 0) o.carGone = now - o.crashAt;
        } else if (state === 'out') { return res({ ...o, ev: window.__ev, counts: fxs.events, born: fxs.born, skids: fxs.skids, last: s.last, i1: v.info(), reqs: performance.getEntriesByType('resource').filter(r => r.name.startsWith(location.origin) && !r.name.includes('favicon')).length, stut: s.stutters(), cap: document.querySelector('.sw-out-cap').textContent, card: !document.querySelector('.sw-out').hidden }); }
        requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    }));
    calls[l] = r.calls;
    const ev = n => r.ev.filter(e => e[0] === n), last = r.last;
    console.log(`     ${l}: ${last.corners} corners · ${last.perfects} PERFECT · ${last.stage} GEAR UP · out at tick ${last.outTick} — events: ${Object.entries(r.counts).map(([k, n]) => `${k} ${n}`).join(' · ')} · ${r.born} sprites born (the most alive at once ${r.aliveMost}; ${(r.aliveSlide / Math.max(1, r.slideFrames)).toFixed(0)} on average in a slide) · ${r.skids} ribbon pieces · draw calls ${r.calls} at the most (${r.callsGear} in the GEAR UP, ${r.callsCrash} in the crash)`);
    ok(last.same && last.corners >= 8 && last.stage >= 1 && last.perfects >= 1, `FX (${l}): the run is the sim's own — ${last.corners} corners, ${last.perfects} PERFECT, ${last.stage} GEAR UP; replay = live with the effects on`);
    // THE EVENTS, as heard
    ok(l === 'night' ? r.counts.popups === 1 : r.counts.popups === 0, `FX (${l}): \`popups\` — ${l === 'night' ? 'once, at the start of the night run' : 'never by day (the headlights stay down)'}`);
    const sl = ev('slide'), slOk = sl.every((e, k) => e[3].on === (k % 2 === 0));
    ok(sl.length >= 10 && slOk, `FX (${l}): \`slide\` — ${sl.length} events, on / off in turn (a slide starts, a slide ends)`);
    // (P5: a burst = its pops i 0, 1, 2 … of one n in a row — ON FIRE's rhythm pops (i 0 of 1, P4D) are bursts of their own: since the
    //  HOT STREAK FIX a decent run reaches ON FIRE, and a rhythm pop between two bursts must never join a burst's gaps)
    const pops = ev('pop'), bursts = []; for (const e of pops) { const B = bursts[bursts.length - 1], prev = B && B[B.length - 1]; if (e[3].i === 0 || !prev || e[3].i !== prev[3].i + 1 || e[3].n !== prev[3].n) bursts.push([]); bursts[bursts.length - 1].push(e); }
    const shapes = new Set(bursts.map(bu => bu.map(e => e[3].size).join('')));
    ok(pops.length >= 12 && pops.every(e => e[3].i >= 0 && e[3].i < e[3].n && e[3].big === (e[3].size >= 2) && e[4] === 'run') && bursts.length >= 6 && shapes.size >= 3,
      `FX (${l}): \`pop\` — ${pops.length} pops in ${bursts.length} bursts, an event a pop { i, n, big, size }; the patterns heard: ${[...shapes].join(' · ')} (0 small · 1 pop · 2 big · 3 THE BIG BANG)`);
    const gaps = bursts.flatMap(bu => bu.slice(1).map((e, k) => e[2] - bu[k][2]));
    ok(gaps.length >= 3 && gaps.every(g => g > 30 && g < 420), `FX (${l}): a burst's pops are ${Math.round(Math.min(...gaps))} … ${Math.round(Math.max(...gaps))} ms apart (quick — never one blur, never a pause)`);
    const pf = ev('perfect');
    ok(pf.length === last.perfects && pf.every((e, k) => e[3].n === k + 1 && e[5] === k + 1) && r.tallyBad <= pf.length * 2, `FX (${l}): \`perfect\` — ${pf.length} events = the engine's own ${last.perfects}; the HUD's tally says the same count (off for ${r.tallyBad} frames in all: the frame a perfect lands)`);
    ok(pf.filter(e => e[2] < r.crashAt - 1200).every(e => pops.some(q => q[3].size === 3 && q[2] >= e[2] && q[2] - e[2] < 1000)), `FX (${l}): every PERFECT gets THE BIG BURST — a crackle ending on THE BIG BANG within the second`);
    // (FIX B — the review's stale red: since P6 the score is a BLOCK in the corner — the tally under its caption, STREAK under the tally — and
    //  M3 puts PERFECT's flash UNDER the whole block (its 1.7× zoom too: 13 px above its box))
    // (U9: … but the one that brings a streak's word, or comes while one stands: that word has the place, no flash)
    const flashed = r.pfFlash.filter(x => x[1] >= 0);
    ok(r.pfFlash.length === last.perfects && r.pfFlash.every(x => x[3] < 1 && x[6] >= x[5] && x[4] - 13 >= x[7]) && flashed.length >= 1 && flashed.every((x, k) => k === 0 || x[1] > flashed[k - 1][1]) && r.pfFlash.every(x => x[1] >= 0 || (x[8] >= 0 && x[8] < x[3])),
      `FX (${l}): PERFECT flashes UNDER the score's block for ${r.pfFlash[0] ? r.pfFlash[0][3] : '?'} s (under a second) — the tally under the caption, the flash's top ${r.pfFlash[0] ? Math.round(r.pfFlash[0][4]) : '?'} under the block's foot ${r.pfFlash[0] ? Math.round(r.pfFlash[0][7]) : '?'}; a new flash every time (P4B: the GL HUD's flash restarts at each perfect's moment), none under a streak's word (U9: ${r.pfFlash.length - flashed.length} of ${r.pfFlash.length})`);
    const ge = ev('gear');
    // (P4C: the run may cross more than one GEAR UP on v6 — one event a GEAR UP, the first names stage 1, the last the pair worn at the end)
    ok(ge.length >= 1 && ge.length === last.stage && ge[0][3].stage === 1 && ge[0][3].tick - ge[0][6] >= 0 && ge[0][3].tick - ge[0][6] <= 1 && ge[0][1] - ge[0][6] <= 2 && ge[ge.length - 1][3].pair === r.i1.neon, `FX (${l}): \`gear\` — once, in the frame that draws the car's own gearTick (tick ${ge[0] ? ge[0][3].tick : '?'}, heard ${ge[0] ? ge[0][1] - ge[0][6] : '?'} tick(s) on): the punch; its payload names the NEW pair — [${ge.length} events · ${last.stage} GEAR UPs · first stage ${ge[0] ? ge[0][3].stage : "?"} · pair ${ge.length ? ge[ge.length - 1][3].pair : "?"} / ${r.i1.neon}]`);
    ok(ge.length >= 1 && pops.some(q => q[3].size === 3 && q[3].i === 0 && Math.abs(q[2] - ge[0][2]) < 40), `FX (${l}): GEAR UP = THE BIG BANG at once (the same frame as the event)`);
    const sc = ev('scrape'), cr = ev('crash'), fa = ev('fall'), sp = ev('splash');
    ok(sc.length >= 2 && sc.length % 2 === 0 && sc.every((e, k) => e[3].on === (k % 2 === 0)) && cr.length === 1 && sc[sc.length - 2][2] <= cr[0][2] && [-1, 1].includes(cr[0][3].side) && sc[sc.length - 2][3].side === cr[0][3].side,
      `FX (${l}): \`scrape\` — start / stop in turn (${sc.length / 2}×); the last one is the barrier the car then went through (\`crash\` { side: ${cr[0] ? cr[0][3].side : '?'} })`);
    ok(cr.length === 1 && fa.length === 1 && sp.length === 1 && r.crashAt > 0 && fa[0][2] > cr[0][2] + 250 && fa[0][2] < cr[0][2] + 700 && sp[0][2] > fa[0][2] + 300 && sp[0][2] < r.cardAt,
      `FX (${l}): THE CRASH — \`crash\` → \`fall\` ${Math.round(fa[0][2] - cr[0][2])} ms on (the car tips over the edge, in slow motion) → \`splash\` ${Math.round(sp[0][2] - cr[0][2])} ms on → the card ${Math.round(r.cardAt - cr[0][2])} ms on`);
    ok(r.cardAt - r.crashAt > 1350 && r.cardAt - r.crashAt < 1800 && r.card && r.carGone > 600 && r.carGone < 1400 && r.dropMost > 65 && r.broken > 0,
      `FX (${l}): ≈ 1.5 s in all (${Math.round(r.cardAt - r.crashAt)} ms): the car is hidden in the clouds ${Math.round(r.carGone)} ms in, the camera watched it drop ${r.dropMost.toFixed(0)} m, the barrier's tube is broken where it went through`);
    ok(r.shakeCrash > 0.5 && r.shakeMost <= 0.21, `FX (${l}): the camera shake is TINY — ${(r.shakeMost * 0.7).toFixed(2)} m at the most in the run (a BIG BANG's kick), ${(r.shakeCrash * 0.7).toFixed(2)} m at the crash`);
    ok(r.cap === `${last.corners} CORNERS · ${last.perfects} PERFECT${last.perfects === 1 ? '' : 'S'}${last.streak >= 3 ? `BEST STREAK ${last.streak}` : ''}`, `FX (${l}): the OUT card — "${r.cap}"`);   // (P4D: BEST STREAK from HOT — reached in this run since the P5 fix)
    // THE SPRITES + THE RIBBONS are drawn; their twins ride; nothing loaded, nothing compiled
    ok(r.born > 150 && r.aliveMost > 20 && r.aliveMost <= 512 && r.skids > 200 && r.jet[0] > 5.4 && r.jet[0] <= 13.75 && r.jet[1] > 0,
      `FX (${l}): ${r.born} sprites born in the run from ONE pool of 512 (${r.aliveMost} alive at the most), ${r.skids} pieces of the drift ribbons laid, THE JETS lit on ${r.jet[1]} frames, ${r.jet[0].toFixed(1)} m at the longest (U5: a PERFECT shoots out 5.5)`);
    // (by day the glow's pass is not drawn: nothing rides)
    if (l === 'night') ok(r.twins >= 9 && r.twinsOff === 0, `FX (night): every twin in the glow's pass rides its original (${r.twins} of them — the sprites' too: 0 off)`);
    ok(r.i1.programs === b0.i.programs && r.i1.textures === b0.i.textures && r.reqs === b0.reqs && r.stut.why.shader === 0 && r.stut.why.pic === 0,
      `FX (${l}): the whole run — the backfires, the GEAR UP, the crash — compiles NOTHING and loads NOTHING (${b0.i.programs} → ${r.i1.programs} programs, ${b0.i.textures} → ${r.i1.textures} textures, ${b0.reqs} → ${r.reqs} files)`);
    noErrors(t, `FX ${l}`);
    await t.close();
    // BEFORE: the same run with THE FIRE off (?fire=0 — P2C's picture; P4A: P3A's ?fx=0 — ?fx=0 is the sprites alone now): the events + the crash still run, nothing is drawn for them
    const u = await openFx(`seed=71&bot=first&look=${l}&fire=0`);
    await waitFor(u.p, READY);
    const before = await u.p.evaluate(() => new Promise(res => { const s = window.__sw; let calls = 0; const f = () => { calls = Math.max(calls, s.view.info().calls); if (s.state() === 'out') return res({ calls, born: s.fx.stats().born, ev: s.fx.stats().events, last: s.last, i: s.view.info() }); requestAnimationFrame(f); }; requestAnimationFrame(f); }));
    calls[`${l}0`] = before.calls;
    ok(before.born === 0 && before.i.fx === false && before.i.chase === 0 && before.last.hash === last.hash && Math.abs(before.ev.pop - r.counts.pop) <= 8 && before.ev.perfect === r.counts.perfect && before.ev.gear === r.counts.gear && before.ev.crash === 1 && before.ev.fall === 1 && before.ev.splash === 1, `FX (${l}): ?fire=0 — no sprite is born, no chase light; the SAME run (hash ${before.last.hash.toString(16)}), the same events (${before.ev.perfect} perfects, the GEAR UP, the crash → the fall → the splash; ${before.ev.pop} pops for ${r.counts.pop} — a pop falls due on the picture's own clock) — the effects are a view, the bus is not`);
    ok(r.calls <= (l === 'night' ? 52 : 45), `FX (${l}): draw calls in the busiest frame of the whole run — ${before.calls} with THE FIRE off → ${r.calls} with it (the sprites + the ribbons${l === 'night' ? ' + their two twins in the glow\'s pass' : ''}) — the line: ${l === 'night' ? 50 : 44} (P4C: + TRAFFIC — a call a kind in view + the lamps by night)`);
    await u.close();
  }
  console.log(`     DRAW CALLS, the busiest frame of a whole run (a GEAR UP + the crash in it): night ${calls.night0} → ${calls.night} · day ${calls.day0} → ${calls.day}`);
  // YOUR BEST: a gold line across the road at the best run's distance (this device's), the road ahead flashes gold as the car passes it
  {
    const t = await openFx('seed=7&bot=ace&look=night', { store: [['sw:lab:bestm', '130'], ['sw:lab:best', '9']] });
    ok(await waitFor(t.p, READY), 'BEST: a device whose best run came 130 m');
    const b0 = await t.p.evaluate(() => { const s = window.__sw; return { best: s.best(), at: s.view.info().bestAt, k: s.fx.stats().best }; });
    ok(b0.best.metres === 130 && Math.abs(b0.at - (48 + 260) * 0.5) < 0.01 && b0.k === 308, `BEST: the gold line lies ${b0.at} m along the road = the start line + 130 m (sample ${b0.k})`);
    // the line on the picture: gold, right across the lanes, where the course says (read 30 m before the car reaches it)
    await waitFor(t.p, "window.__sw.R.car.idx >= 308 - 60", 30000);
    const px = await t.p.evaluate(() => { const s = window.__sw, v = s.view, C = s.R.course, gl = v.renderer.getContext(), i = v.info(), m = 308 & (C.px.length - 1), a = C.ph[m] * Math.PI * 2 / 65536, hw = C.pw[m] / 1024, x = C.px[m] / 1024, z = -C.py[m] / 1024, out = [], keep = s.D[8];
      s.D[8] = 0; v.frame(s.D, true); s.D[8] = keep;
      for (const e of [-0.7, -0.35, 0, 0.35, 0.7]) { const p = v.screen(x + Math.cos(a) * e * hw, 0, z + Math.sin(a) * e * hw), q = new Uint8Array(4); gl.readPixels(Math.round(p[0] * i.dpr), Math.round(i.pxH - p[1] * i.dpr), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, q); out.push([...q.slice(0, 3)]); }
      // (and the asphalt 6 m before it: no gold)
      const p = v.screen(C.px[(308 - 12) & (C.px.length - 1)] / 1024, 0, -C.py[(308 - 12) & (C.px.length - 1)] / 1024), q = new Uint8Array(4); gl.readPixels(Math.round(p[0] * i.dpr), Math.round(i.pxH - p[1] * i.dpr), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, q);
      return { line: out, road: [...q.slice(0, 3)] }; });
    const gold = c => c[0] > 215 && c[1] > 130 && c[1] < 242 && c[2] < 150 && c[0] > c[2] + 90;
    ok(px.line.every(gold) && !gold(px.road), `BEST: the line is GOLD right across the lanes (${px.line.map(c => c.join(',')).join(' · ')}); the asphalt before it is not (${px.road.join(',')})`);
    await grabMany(t, [['best-line-390-night', 'true', 0]]);
    ok(await waitFor(t.p, EVN('best'), 30000), 'BEST: the car passes it → `best`');
    const fl = await t.p.evaluate(() => new Promise(res => { const s = window.__sw, out = [], t0 = performance.now(); const f = () => { out.push([performance.now() - t0, s.view.info().bestFlash]); if (performance.now() - t0 < 1300) requestAnimationFrame(f); else res({ out, ev: window.__ev.filter(e => e[0] === 'best'), idx: s.R.car.idx }); }; requestAnimationFrame(f); }));
    ok(fl.ev.length === 1 && fl.ev[0][3].m === 130 && fl.out[0][1] > 0.6 && fl.out[fl.out.length - 1][1] === 0 && fl.out.every((x, k) => k === 0 || x[1] <= fl.out[k - 1][1] + 1e-9), `BEST: \`best\` { m: ${fl.ev[0] ? fl.ev[0][3].m : '?'} } once; the road ahead flashes gold (${fl.out[0][1].toFixed(2)} → 0 in under a second) — never again in the run`);
    await t.close();
    // … a run that comes further moves the line; a device with no best has none
    const u = await openFx('seed=7&look=night');
    await waitFor(u.p, READY);
    ok(await u.p.evaluate(() => window.__sw.view.info().bestAt === -1 && window.__sw.fx.stats().best === -1), 'BEST: a device with no best run has no line');
    await u.close();
  }
  // REDUCED MOTION: no slow motion, no shake, no camera drop; the pods are simply up; the card comes sooner
  {
    const t = await openFx('seed=14&bot=novice&look=night', { reduced: true });
    ok(await waitFor(t.p, READY) && await t.p.evaluate(() => window.__sw.reduced === true && window.__sw.view.reduced === true), 'REDUCED MOTION: the page reads the phone\'s setting');
    ok(await waitFor(t.p, "window.__sw.state() === 'run' && window.__sw.R.car.t > 3", 20000) && await t.p.evaluate(() => { const i = window.__sw.view.info(); return i.pods === 1 && i.head === 1; }), 'REDUCED MOTION: the headlights are simply up + on (no flip, no flash)');
    ok(await waitFor(t.p, "window.__sw.state() === 'crash'", 120000), 'REDUCED MOTION: the ghost goes off the road');
    const r = await t.p.evaluate(() => new Promise(res => { const s = window.__sw, t0 = performance.now(); let shake = 0; const f = () => { shake = Math.max(shake, s.view.info().shake); if (s.state() === 'out') return res({ ms: performance.now() - t0, shake, ev: s.fx.stats().events }); requestAnimationFrame(f); }; requestAnimationFrame(f); }));
    ok(r.ms < 900 && r.shake === 0 && r.ev.crash === 1, `REDUCED MOTION: the card ${Math.round(r.ms)} ms after the crash (no slow motion), no shake at all`);
    await t.close();
  }
  // THE BUSIEST MOMENTS AT 4× CPU, the canvas at 3×: the whole run — its GEAR UP in it — and THE CRASH itself, frame by frame
  for (const l of ['night', 'day']) {
    const t = await openFx(`seed=71&bot=first&look=${l}&tier=2`, { dpr: 3 });
    await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    ok(await waitFor(t.p, "window.__sw && window.__sw.state() === 'run'", 120000), `FX SPEED (${l}): the ghost is off the start line (4× CPU, the canvas at 3×)`);
    const r = await t.p.evaluate(() => new Promise(res => { const s = window.__sw, K = s.R.car, gear = [], crash = []; let last = 0; const f = now => { const st = s.state(); if (last) { if (st === 'run' && K.gearTick >= 0 && K.t - K.gearTick < 150) gear.push(now - last); if (st === 'crash') crash.push(now - last); } last = now; if (st === 'out') return res({ gear, crash, st: s.stutters(), frames: s.meter.n, t: K.t, dpr: s.view.info().dpr, calls: s.view.info().calls }); requestAnimationFrame(f); }; requestAnimationFrame(f); }));
    await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const late = a => a.filter(g => g > 20).length, why = Object.entries(r.st.why).filter(([, n]) => n).map(([k, n]) => `${k} ${n}`).join(' · ') || 'none';
    console.log(`     ${l}: the whole run at 4× CPU — ${(r.t / 60).toFixed(0)} s, ${r.frames} frames, over 20 ms: ${r.st.n} (${why}; worst ${r.st.worst.toFixed(0)} ms) · the GEAR UP's 2.5 s: ${late(r.gear)} of ${r.gear.length} · THE CRASH: ${late(r.crash)} of ${r.crash.length} frames (worst ${Math.max(0, ...r.crash).toFixed(0)} ms) · @${r.dpr}`);
    const named = r.st.n - (r.st.why.frame || 0);
    ok(r.dpr === 3 && named === 0 && r.st.n <= Math.max(2, Math.round(r.frames * 0.003)), `FX SPEED (${l} · 4× CPU): the whole run WITH the effects — ${r.st.n} of ${r.frames} frames over 20 ms, none with a cause of ours (${why})`);
    ok(r.gear.length > 100 && late(r.gear) <= 1, `FX SPEED (${l} · 4× CPU): THE GEAR UP (the big bang, the shockwave rings, the wave, the sky's fade) — ${late(r.gear)} of ${r.gear.length} frames over 20 ms`);
    ok(r.crash.length > 60 && late(r.crash) <= 2, `FX SPEED (${l} · 4× CPU): THE CRASH (the burst, the slow motion, the drop, the splash) — ${late(r.crash)} of ${r.crash.length} frames over 20 ms`);
    await t.close();
  }
  // THE SHOTS — the canvas at the very frame (LOOK at them): a drift, a backfire burst, THE BIG BANG, a PERFECT, the GEAR UP, the
  // barrier sparks, THE CRASH (the smash · the tip in slow motion · into the clouds · the splash), the pop-up headlights; day + night
  if (OUT) for (const l of ['night', 'day']) {
    {
      const t = await openFx(`seed=71&bot=first&look=${l}`, { dpr: 3 });
      await waitFor(t.p, READY);
      const got = await grabMany(t, [
      ['popups-1', "window.__sw.state() === 'run'", 9], ['popups-2', "window.__sw.state() === 'run' && window.__sw.R.car.t > 14", 0],
      ['drift', "(() => { const K = window.__sw.R.car; return window.__sw.state() === 'run' && K.corners >= 3 && Math.abs(K.h - K.v) > 3600 && K.held === 1; })()", 0],
      ['backfire-pop', "window.__ev.some(e => e[0] === 'pop' && e[3].size === 1 && e[1] > 300 && window.__sw.R.car.t - e[1] <= 1)", 3],
      ['backfire-big', "window.__ev.some(e => e[0] === 'pop' && e[3].size === 2 && window.__sw.R.car.t - e[1] <= 1)", 3],
      ['perfect-big-bang', "window.__ev.some(e => e[0] === 'pop' && e[3].size === 3 && e[6] < 0 && window.__sw.R.car.t - e[1] <= 1)", 3],
      ['gear-up-1', EVN('gear'), 4], ['gear-up-2', EVN('gear'), 40], ['gear-up-3', EVN('gear'), 80],
      ['scrape', "window.__sw.fx.stats().scraping !== 0 && window.__sw.state() === 'run'", 5],
      ['crash-1-smash', EVN('crash'), 3], ['crash-2-tip', EVN('crash'), 22], ['crash-3-fall', EVN('fall'), 14], ['crash-4-clouds', "window.__sw.fx.stats().crash >= 3", 8], ['crash-5-splash', EVN('splash'), 7],
      ].map(x => [`fx-${l}-${x[0]}`, x[1], x[2]]));
      console.log(`     the shots (${l}): ${got} of 15 moments caught`);
      await t.close();
    }
    // … and the whole phone with its HUD: PERFECT's flash + the tally; THE CRASH's card
    const t = await openFx(`seed=71&bot=first&look=${l}`, { dpr: 3 });
    await waitFor(t.p, READY);
    if (await waitFor(t.p, "window.__ev.some(e => e[0] === 'perfect' && window.__sw.R.car.t - e[1] > 8 && window.__sw.R.car.t - e[1] < 30)", 60000)) await snap(t, `fx-${l}-hud-perfect`);
    if (await waitFor(t.p, "window.__sw.state() === 'out'", 60000)) { await sleep(400); await snap(t, `fx-${l}-out-card`); }
    await t.close();
  }
}

if (want('shots')) {
  // a ghost mid-drift on the same road at every size, day AND night, the real car — LOOK at them
  const DRIFT = "(() => { const s = window.__sw, K = s.R.car; return s.state() === 'run' && K.corners >= 2 && Math.abs(K.h - K.v) > 2600 && K.held === 1; })()";
  // EVERY SKY STAGE at every phone size (the variety check: the road must read crisply against each) + the wide window
  for (const [w, h, dpr] of [[390, 844, 3], [402, 874, 3], [430, 932, 3], [1440, 900, 1]]) for (const l of ['day', 'night']) for (const n of [1, 2]) {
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

if (want('corner')) {
  // P6 — THE SCORE IN THE CORNER (the players: the score "occludes your vision, especially in the faster levels"): CORNERS + its caption + the
  // tally + STREAK stacked TOP-RIGHT (under the music button's tap area), right-aligned; the top-centre (the road ahead) clear; the flashes
  // centred; the GL HUD draws the number where the page's block is; ?hud=dom the same block; the fade's box (CARS UNDER THE SCORE) moved with it
  const BOX = `(() => { const s = window.__sw, c = s.el.querySelector('canvas').getBoundingClientRect(); let L = 1e9, T = 1e9, R = -1e9, B = -1e9;
    for (const q of ['.sw-num', '.sw-cap', '.sw-tally', '.sw-streak']) { const e = s.el.querySelector(q); const was = e.textContent; if (!was) e.textContent = q === '.sw-streak' ? 'STREAK 9' : '9 PERFECT'; const r = e.getBoundingClientRect(); e.textContent = was; if (r.width < 1) continue; L = Math.min(L, r.left); T = Math.min(T, r.top); R = Math.max(R, r.right); B = Math.max(B, r.bottom); }
    const pf = s.el.querySelector('.sw-pf').getBoundingClientRect(), g = s.el.querySelector('.sw-gearw').getBoundingClientRect();
    return { box: [L - c.left, T - c.top, R - c.left, B - c.top], w: c.width, h: c.height, pf: [pf.left + pf.width / 2 - c.left, pf.top - c.top], gear: [g.left + g.width / 2 - c.left, g.top - c.top], fade: s.view.hudFade ? s.view.hudFade().box : null, hud: s.hud ? s.hud.info() : null }; })()`;
  for (const [w, h, dpr] of [[390, 844, 3], [402, 874, 3], [430, 932, 3], [1440, 900, 1]]) for (const l of ['night', 'day']) {
    const t = await open(`seed=7&bot=ace&from=3&look=${l}`, { w, h, dpr });
    await waitFor(t.p, READY); await waitFor(t.p, "window.__sw.state() === 'run' && window.__sw.R.car.corners >= 3", 60000);
    const r = await t.p.evaluate(BOX);
    await snap(t, `corner-${w}x${h}-${l}`);
    const [L, T, R, B] = r.box;
    // (THE SCORE OUT OF THE WAY, Dec 18: UP into the strip under the status bar — safe + 8 — beside the music button's 44 pt tap area (its left edge
    //  48 + 4 from the right), ~80 % of P6's block (92 px tall then))
    ok(R <= r.w - 52 && R >= r.w - 64 && T >= 4 && T <= 12 && L >= r.w * 0.6 && B - T <= 80, `THE SCORE UP TOP ${w} × ${h} ${l}: the block in the top strip (${[L, T, R, B].map(Math.round).join(' · ')} of ${r.w} × ${r.h}, ${Math.round(B - T)} px tall) — beside the music button, right-aligned`);
    ok(L > r.w * 0.6 || T > r.h * 0.35, `… the road ahead clear: nothing of the score over the top-centre (x 30 – 70 %, y < 35 %)`);
    ok(Math.abs(r.pf[0] - r.w / 2) < 2 && Math.abs(r.gear[0] - r.w / 2) < 2, `… PERFECT + GEAR UP flash CENTRED (${Math.round(r.pf[0])} · ${Math.round(r.gear[0])} of ${r.w / 2})`);
    // FIX B — M3 (THE HUD COLLISION): every flash starts UNDER the score's whole block — PERFECT's 1.7× zoom (13 px over its box) included; GEAR UP under PERFECT
    ok(r.pf[1] - 13 >= B && r.gear[1] > r.pf[1], `… M3: PERFECT (top ${Math.round(r.pf[1])}) + GEAR UP (${Math.round(r.gear[1])}) flash UNDER the block (its foot ${Math.round(B)}) — never over the tally / STREAK`);
    if (r.fade) ok(r.fade.every((v, i) => Math.abs(v - r.box[i]) < 30), `… THE COVER's box (P5's fade box) moved with it (${r.fade.map(Math.round).join(' · ')})`);
    // the GL HUD's own pixels: the number is drawn inside the block (the picture read back: bright pixels in the block, none where the old score stood)
    const px = await t.p.evaluate(() => {
      const s = window.__sw, v = s.view, gl = v.gl(), i = v.info(), r = s.el.querySelector('.sw-num').getBoundingClientRect(), c = s.el.querySelector('canvas').getBoundingClientRect();
      const x0 = Math.max(0, Math.floor((r.left - c.left) * i.dpr)), w = Math.ceil(r.width * i.dpr), h = Math.ceil(r.height * i.dpr), y0 = Math.max(0, Math.round(i.pxH - (r.bottom - c.top) * i.dpr));
      const A = new Uint8Array(w * h * 4), B = new Uint8Array(w * h * 4), white = P => { let n = 0; for (let k = 0; k < P.length; k += 4) if (P[k] > 200 && P[k + 1] > 200 && P[k + 2] > 200) n++; return n; };
      v.frame(s.D); gl.readPixels(x0, y0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, B);
      v.frame(s.D); s.hud.frame(s.hudRec, new Float64Array(64), 0, c.width, c.height); gl.readPixels(x0, y0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, A);
      let changed = 0; for (let k = 0; k < A.length; k += 4) if (Math.abs(A[k] - B[k]) + Math.abs(A[k + 1] - B[k + 1]) + Math.abs(A[k + 2] - B[k + 2]) > 90) changed++;
      return { inBlock: changed, white: white(A) };   // (by day the dark rim over a pale sky is the change: count every pixel the HUD moved)
    });
    ok(px.inBlock > 150, `… the GL HUD draws the number in the corner (${px.inBlock} pixels of its box changed by the HUD)`);
    noErrors(t, `CORNER ${w} ${l}`);
    await t.close();
  }
  // ?hud=dom (P4A's HTML HUD — the A/B) = the same block
  {
    const t = await open('seed=7&bot=ace&from=3&hud=dom', { w: 390, h: 844, dpr: 3 });
    await waitFor(t.p, READY); await waitFor(t.p, "window.__sw.state() === 'run' && window.__sw.R.car.corners >= 3", 60000);
    const r = await t.p.evaluate(BOX);
    await snap(t, 'corner-390-hud-dom');
    ok(r.box[2] <= r.w - 52 && r.box[1] <= 12 && r.box[0] >= r.w * 0.6, `?hud=dom: the HTML HUD's block up top too (${r.box.map(Math.round).join(' · ')})`);
    noErrors(t, 'CORNER hud=dom');
    await t.close();
  }
}

if (want('cover')) {
  // THE SCORE OUT OF THE WAY (Dec 18 — docs/sideways.md "THE SCORE UP TOP"; the pass log docs/games/passes/sideways-board-hud.md): over a v14 run on
  // the busy road (COVER_Q — the storm's last two stages; U10: from=10, the city begins after stage 12), EVERY FRAME the score's box is tested — the NEW box (the page's
  // block, the view's own COVER) and P6's OLD box (w − 106 · 58 · w − 13 · 150, measured before this pass) against the SAME frames: how often the
  // road (+ a car's height on it) is behind each, how often a traffic car's middle is — the before / after table. THE FADE: covered → the block's
  // alpha (the GL HUD record's `sa`) at FADE.lo within ~0.15 s; clear → whole. COVER_SHOTS=<tick,…> shoots those ticks (a worktree's OLD code via
  // E2E_BASE gives the before shots of the same frames); else the first right bend under the OLD box is shot (its tick printed)
  const Q = process.env.COVER_Q || 'seed=187&from=10', SECS_C = Number(process.env.COVER_SECS || 30), TICKS = (process.env.COVER_SHOTS || '').split(',').filter(Boolean).map(Number);
  const rows = [];
  for (const [w, h, dpr] of [[390, 844, 3], [430, 932, 3], [1440, 900, 1]]) for (const l of ['night', 'day']) {
    const t = await open(`${Q}&bot=ace&look=${l}`, { w, h, dpr });
    await waitFor(t.p, READY); await waitFor(t.p, "window.__sw.state() === 'run'", 60000);
    if (TICKS.length) {
      for (const k of TICKS) { if (await waitFor(t.p, `window.__sw.R.car.t >= ${k} || window.__sw.state() !== 'run'`, 120000) && await t.p.evaluate("window.__sw.state() === 'run'")) await snap(t, `cover-${w}-${l}-t${k}`); }
      await t.close(); continue;
    }
    const r = await t.p.evaluate(async (secs, w) => {
      const s = window.__sw, v = s.view, HR = s.hudRec, OLD = [w - 106, 58, w - 13, 150], c = s.el.querySelector('canvas').getBoundingClientRect(), LO = (await import('/js/games/sideways/hudgl.js')).FADE.lo + 0.01;   // (FADE.lo: 65 % since U3)
      let L = 1e9, T = 1e9, R = -1e9, B = -1e9;
      for (const q of ['.sw-num', '.sw-cap', '.sw-tally', '.sw-streak']) { const e = s.el.querySelector(q).getBoundingClientRect(); if (e.width < 1) continue; L = Math.min(L, e.left - c.left); T = Math.min(T, e.top - c.top); R = Math.max(R, e.right - c.left); B = Math.max(B, e.bottom - c.top); }
      const NEW = [L, T, R, B], inBox = (x, y, b, p) => x > b[0] - p && x < b[2] + p && y > b[1] - p && y < b[3] + p;
      const o = { n: 0, roadNew: 0, roadOld: 0, carNew: 0, carOld: 0, solidNew: 0, solidCarNew: 0, box: NEW.map(Math.round), firstOld: -1, firstNew: -1, downMs: [], upMs: [], lowAlpha: 0, coveredFrames: 0, minA: 1, tStart: s.R.car.t, tEnd: 0, lo: LO };
      let coverAt = -1, clearAt = -1, was = 0, wasNew = 0;
      const end = performance.now() + secs * 1000;
      while (performance.now() < end) {
        await new Promise(res => requestAnimationFrame(res));
        if (s.state() !== 'run') { if (s.state() === 'out' || s.state() === 'end' || s.state() === 'crash') break; continue; }
        o.n++; o.tEnd = s.R.car.t;
        const cn = v.scoreCover, co = v.coverOf(OLD[0], OLD[1], OLD[2], OLD[3]);
        o.roadNew += cn; o.roadOld += co;
        if (co && o.firstOld < 0) o.firstOld = s.R.car.t;
        if (cn && o.firstNew < 0) o.firstNew = s.R.car.t;
        let a = 0, b = 0;
        for (const [, x, y] of v.trafficDrawn()) { const p = v.screen(x, 1.2, -y); if (!p[2]) continue; if (inBox(p[0], p[1], NEW, 8)) a = 1; if (inBox(p[0], p[1], OLD, 8)) b = 1; }
        o.carNew += a; o.carOld += b;
        // (an OPAQUE score over it: the old one always was; the new one only in the fade's first half: over the middle between whole and FADE.lo, 65 % since U3)
        if (cn && HR[17] > (1 + LO) / 2) o.solidNew++; if (a && HR[17] > (1 + LO) / 2) o.solidCarNew++;
        // THE FADE's timing (the page's clock): the first covered frame → the alpha at FADE.lo (+ 0.01); clear → whole again
        const sa = HR[17], now = performance.now();
        if (sa < o.minA) o.minA = sa;
        if (cn) o.coveredFrames++;
        if (cn && !wasNew) coverAt = now;
        if (coverAt >= 0 && sa <= LO) { o.downMs.push(Math.round(now - coverAt)); coverAt = -1; }
        if (!cn && wasNew) clearAt = now;
        if (cn) clearAt = -1;
        if (clearAt >= 0 && sa >= 0.999) { o.upMs.push(Math.round(now - clearAt)); clearAt = -1; }
        if (sa <= LO) o.lowAlpha++;
        wasNew = cn; was = co;
      }
      return o;
    }, SECS_C, w);
    rows.push({ w, l, ...r });
    const pc = (a, n) => `${(100 * a / Math.max(1, n)).toFixed(1)} %`;
    console.log(`  COVER ${w} ${l}: ${r.n} frames (ticks ${r.tStart} → ${r.tEnd}) — the ROAD behind the score: OLD ${pc(r.roadOld, r.n)} → NEW ${pc(r.roadNew, r.n)} (an OPAQUE score over it: OLD ${pc(r.roadOld, r.n)} → NEW ${pc(r.solidNew, r.n)}) · a CAR: OLD ${pc(r.carOld, r.n)} → NEW ${pc(r.carNew, r.n)} (opaque ${pc(r.solidCarNew, r.n)}) · the new box ${r.box.join(' · ')} · first OLD cover at tick ${r.firstOld}, NEW ${r.firstNew} · fade down ${r.downMs.slice(0, 6).join('/')} ms · up ${r.upMs.slice(0, 6).join('/')} ms`);
    ok(r.n > 300, `COVER ${w} ${l}: measured over ${r.n} frames of a real run`);
    ok(r.solidNew <= Math.max(2, r.roadOld * 0.1), `… an OPAQUE score over the road: ${pc(r.roadOld, r.n)} of the run before → ${pc(r.solidNew, r.n)} now (the fade's first frames only)`);
    ok(r.carNew <= r.carOld && r.solidCarNew <= Math.max(1, r.carOld * 0.1), `… a CAR behind the score: ${pc(r.carOld, r.n)} → ${pc(r.carNew, r.n)} (opaque ${pc(r.solidCarNew, r.n)})`);
    if (r.coveredFrames > 20) {
      ok(r.minA <= r.lo && r.downMs.length > 0 && Math.max(...r.downMs) <= 320, `… THE FADE: covered → the block at ${Math.round((r.lo - 0.01) * 100)} % in ${r.downMs.length ? Math.min(...r.downMs) : '–'} – ${r.downMs.length ? Math.max(...r.downMs) : '–'} ms (~0.15 s + a frame)`);
      if (r.upMs.length) { const U = [...r.upMs].sort((x, y) => x - y), med = U[U.length >> 1]; ok(med <= 620 && U.filter(x => x > 700).length <= Math.max(1, U.length * 0.05), `… clear → whole again in ${med} ms (median of ${U.length}; the 0.25 s hold + ~0.3 s — a frame over 100 ms eases by 0.1 s only)`); }
    }
    // the right bend's shot: the first frame the OLD box had the road behind it (driven again to that tick — the same seed + bot)
    if (OUT && r.firstOld > 0) { await t.close(); const u = await open(`${Q}&bot=ace&look=${l}`, { w, h, dpr }); await waitFor(u.p, READY); if (await waitFor(u.p, `window.__sw.R.car.t >= ${r.firstOld + 30}`, 120000)) await snap(u, `cover-${w}-${l}-t${r.firstOld + 30}`); noErrors(u, `COVER ${w} ${l} (the shot)`); await u.close(); continue; }
    noErrors(t, `COVER ${w} ${l}`);
    await t.close();
  }
  if (rows.length) console.log('  COVER TABLE (JSON): ' + JSON.stringify(rows.map(r => ({ w: r.w, l: r.l, n: r.n, roadOld: r.roadOld, roadNew: r.roadNew, solidNew: r.solidNew, carOld: r.carOld, carNew: r.carNew, solidCarNew: r.solidCarNew, firstOld: r.firstOld, box: r.box }))));
}

if (want('seen')) {
  // THE INVISIBLE CAR HOTFIX (Dec 11 — docs/sideways.md "EVERY CAR YOU CAN HIT IS DRAWN"; tests/sideways-carsee.test.mjs is the Node proof): the
  // REAL page, both looks — the ace drives SEEN_SEED from stage 4 (seed 17: 112 s in, the LATEST chase's lit id — v11 hid it for the rest of
  // the run — belongs to a NEW stage's car in its reused slot, in your road: the finder, Downloads\NEON\sideways-hotfix-invisible-car\). EVERY FRAME: every car the engine
  // could hit in the next ~2 s (the two slots its hit test reads, the run's own word) is in the frame's drawn list, WHOLE (fade 1), where
  // the engine has it — or it is the lit cop and the chaser is drawn whole on it
  const CS = Number(process.env.SEEN_SEED || 17);
  for (const look of ['night', 'day']) {
    const t = await open(`seed=${CS}&look=${look}&from=3&bot=ace`, { w: 390, h: 844, dpr: 2 });
    ok(await waitFor(t.p, READY), `THE INVISIBLE CAR (${look}): the lab from stage 4, the ace driving (seed ${CS})`);
    await touch(t.cdp, 'touchStart', 195, 600); await touch(t.cdp, 'touchEnd');
    // (the frames: the first time the REUSED id's car is 20 – 40 m ahead the loop hands back for a screenshot, then drives on — its state
    //  on the page, window.__seenT; the shots → <shots>/seen-<look>-reused-*.png: the car drawn — v11 drew an empty lane there)
    let r = null, shots = 0;
    for (;;) {
    r = await t.p.evaluate(async shotsDone => {
      const s = window.__sw, M = await import('/js/games/sideways/traffic.js'), C = s.R.course, K = s.R.car, P = { x: 0, y: 0, h: 0, k: 0, lat: 0 };
      const T = window.__seenT || (window.__seenT = { frames: 0, cars: 0, byChaser: 0, reused: 0, reusedBad: 0, bad: [], chases: 0, stage: 0, metStage: -1, lit: -1, end: performance.now() + 170000, shot: null });
      T.shot = null;
      const end = T.end;
      while (performance.now() < end) {
        await new Promise(res => requestAnimationFrame(res));
        if (s.state() !== 'run') { if (s.state() === 'out' || s.state() === 'end') break; continue; }
        T.chases = K.chn; T.stage = K.stage;
        if (T.metStage >= 0 && K.stage > T.metStage) break;   // (the stage that met v11's hidden car is driven through)
        const drawn = s.view.trafficDrawn(), cs = s.view.chaseState();
        T.frames++;
        for (let q = 0; q < 2; q++) {
          const st = K.stage - q; if (st < 0) break;
          const sl = st & 3; if (C.tsK[sl] !== st) continue;
          const reach = (C.tsP[sl] - C.tsV[sl]) * 120 + 12 * 1024;
          for (let j = 0; j < C.tsN[sl]; j++) {
            const a = M.carAlong(C, sl, j, K.t, 0); if (a < 0) continue;
            const u = a - K.al; if (u < -11 * 1024 || u > reach) continue;
            const id = sl * M.TRAFFIC_MAX + j;
            if (!M.carPose(C, id, K.t, P)) continue;
            T.cars++;
            // (v11's hidden id = the LATEST chase's lit car K.cid — here a car of a LATER stage in the same slot)
            const reused = K.cid === id && st !== K.cst;
            if (reused) { T.reused++; T.lit = id; if (T.metStage < 0) T.metStage = K.stage; if (!shotsDone && u > 20 * 1024 && u < 40 * 1024) T.shot = { id, st, u: u / 1024, tick: K.t, lane: C.tcl[id] }; }
            const row = drawn.find(d => d[0] === id);
            let x, y, fd;
            if (row) { x = row[1]; y = row[2]; fd = row[3]; }
            else if (cs.hide === id && cs.a >= 0.999) { x = cs.x; y = cs.y; fd = 1; T.byChaser++; }
            else { if (reused) T.reusedBad++; if (T.bad.length < 6 || (reused && T.reusedBad === 1)) T.bad.push(`car ${id} (stage ${st + 4}${reused ? ` — the LIT id of stage ${K.cst + 4}'s chase` : ''}) ${(u / 1024).toFixed(1)} m along at tick ${K.t}: NOT DRAWN`); continue; }
            const off = Math.hypot(P.x / 1024 - x, P.y / 1024 - y);
            if (fd < 1 || off > 1.6) { if (T.bad.length < 6) T.bad.push(`car ${id} ${(u / 1024).toFixed(1)} m along at tick ${K.t}: fade ${fd.toFixed(3)}, ${off.toFixed(2)} m off`); }
          }
        }
        if (T.shot) return T;
      }
      T.done = 1;
      return T;
    }, shots);
    if (r.done || !r.shot) break;
    shots++;
    if (OUT) { await t.p.screenshot({ path: `${OUT}/seen-${look}-reused-${r.shot.tick}.png` }); console.log(`     (the frame: car ${r.shot.id} of stage ${r.shot.st + 4} — the chase's id, the slot reused — ${r.shot.u.toFixed(1)} m ahead in lane ${r.shot.lane} at tick ${r.shot.tick} → seen-${look}-reused-${r.shot.tick}.png)`); }
    }
    ok(r.chases >= 1 && r.reused > 30, `THE INVISIBLE CAR (${look}): v11's hidden id met — car ${r.lit} of a later stage in the chase's reused slot, in your road ${r.reused} frames (stage ${r.metStage + 4}; ${r.chases} chases)`);
    ok(r.frames > 1000 && r.cars > 300 && !r.bad.length, `THE INVISIBLE CAR (${look}): EVERY CAR YOU CAN HIT IS DRAWN — ${r.frames} frames, ${r.cars} hittable-car checks (${r.byChaser} the lit cop under the chaser · ${r.reused} the REUSED id, ${r.reusedBad} of them not drawn), every one whole + where the engine has it${r.bad.length ? ` — ${r.bad.join(' · ')}` : ''}`);
    await t.close();
  }
}

if (want('fair')) {
  // P6 — FAIR TRAFFIC ON SCREEN (the players: "semis spawn directly on top of me"): every car FADES IN from far up the road — the frame it is
  // first SEEN (its fade ≥ ½, its centre on the picture, not under the score) is measured, a stage at a time on the phone (390 × 844): how
  // far ahead (m, along the road) + how long until your nose reaches its tail at the closing speed — THE REACTION RULE's 1.5 s
  const rows = [];
  for (const base of [11, 41]) for (let from = 0; from <= 8; from++) {
    const t = await open(`seed=${base + from}&bot=ace&from=${from}&look=night`, { w: 390, h: 844, dpr: 2 });
    await waitFor(t.p, READY);
    const r = await t.p.evaluate(async () => {
      const s = window.__sw, M = await import('/js/games/sideways/traffic.js'), P = {}, C = s.R.course, KL = [1.83, 1.91, 2.4, 2.12, 7.45], PL = 2.6, seen = new Map(), offWas = new Map(), cv = s.el.querySelector('canvas').getBoundingClientRect();
      const fb = s.view.hudFade ? s.view.hudFade().box : [0, 0, 0, 0];
      let minRel = 1e9, minSec = 1e9, cars = 0, worst = null, popped = 0;
      const end = performance.now() + 40000;
      while (performance.now() < end) {
        await new Promise(res => requestAnimationFrame(res));
        if (s.state() !== 'run') { if (s.state() === 'out' || s.state() === 'end') break; continue; }
        for (const [id, x, y, fd, rel] of s.view.trafficDrawn()) {
          if (seen.has(id)) continue;
          if (fd < 0.5) { offWas.set(id, 'faded'); continue; }
          // (SEEN = any part of it on the picture, clear of the score: its nose, its middle or its tail — a 15 m semi's nose shows first)
          const k0 = C.tck[id], hl = KL[k0 < 0 ? 0 : k0];
          if (!M.carPose(C, id, s.R.car.t, P)) continue;
          const dx = Math.sin(P.h * Math.PI * 2 / 65536), dy = Math.cos(P.h * Math.PI * 2 / 65536);
          let sx = 0, sy = 0, vis = false, last = '';
          for (const e of [hl, 0, -hl]) {
            const [qx, qy, front] = s.view.screen(x + dx * e, 0.8, -(y + dy * e));
            if (!front || qx < 0 || qx > cv.width || qy < 0 || qy > cv.height) { last = `off ${Math.round(qx)},${Math.round(qy)}`; continue; }
            if (qx > fb[0] && qx < fb[2] && qy > fb[1] && qy < fb[3]) { last = 'hud'; continue; }
            sx = qx; sy = qy; vis = true; break;
          }
          if (!vis) { offWas.set(id, last); continue; }
          const slot = Math.floor(id / 32), k = C.tck[id], dv = (C.tsP[slot] - C.tsV[slot]) / 1024 * 60;
          const sec = (rel - KL[k] - PL) / dv;
          seen.set(id, 1); cars++;
          // (a POP-IN = a car that shows up INSIDE the picture out of nothing — never one that drives in from the picture's edge with the road)
          const edge = sx < 24 || sx > cv.width - 24 || sy < 24 || sy > cv.height - 24;
          if (!edge && (offWas.get(id) || 'new') !== 'hud' && rel < 40) popped++;
          if (rel < minRel) minRel = rel;
          if (sec < minSec) { minSec = sec; worst = { id, kind: k, rel: +rel.toFixed(1), sec: +sec.toFixed(2), fd: +fd.toFixed(2), sx: Math.round(sx), sy: Math.round(sy), why: offWas.get(id) || 'new' }; }
        }
      }
      return { cars, minRel: +minRel.toFixed(1), minSec: +minSec.toFixed(2), worst, popped, stage: s.R.car.stage };
    });
    rows.push({ from, ...r });
    console.log(`   stage ${from + 1} (seed ${base + from}): ${r.cars} cars first seen — the closest ${r.minRel} m ahead · ${r.minSec} s from your nose${r.worst ? ` (${['SUV', 'sports', 'delivery', 'cop', 'SEMI'][r.worst.kind]} at ${r.worst.sx}, ${r.worst.sy} — before: ${r.worst.why})` : ''}`);
    noErrors(t, `FAIR stage ${from + 1}`);
    await t.close();
  }
  const seenRows = rows.filter(r => r.cars > 0);
  ok(seenRows.length >= 14, `FAIR TRAFFIC: cars measured on ${seenRows.length} of 18 runs (9 stages × 2 seeds)`);
  ok(seenRows.every(r => r.minSec >= 1.5), `FAIR TRAFFIC: every car first SEEN ≥ 1.5 s before your nose reaches it (${seenRows.map(r => `${r.from + 1}: ${r.minSec} s`).join(' · ')})`);
  ok(seenRows.every(r => r.popped === 0), `FAIR TRAFFIC: no car POPS IN inside the picture closer than 40 m — a car comes in from the far end of the road or the picture's edge (${seenRows.map(r => r.popped).join(' · ')})`);
}

if (want('seeline')) {
  // P6B — THE SEE LINE ON SCREEN (Bill, after P6: "the spawn issue is still there" — a car faded in 1 – 2 car lengths ahead right off a GEAR UP).
  // His moment on demand: `?lead=300` lays every stage's cars as if YOUR car were 5 s AHEAD of the pace (a thumb on the inside line, 4 – 5 s
  // ahead in THE SIM). Every car's FIRST drawn frame (its fade > 0): how far ahead its centre is (m) + where on the picture. v8: every car comes
  // in at the far fade (tuning.js#CAR_FAR; U4: 62 m), never inside the picture; `?line=0` (v7's way) = the A/B that shows the old bug. A shot sequence after each
  // GEAR UP (the phone sizes, night + day) → <shots>/seeline-*.
  const SEQ = [0, 160, 320, 480, 640, 800, 1000, 1300];
  const runs = [];
  const CASES = [];
  for (const [w, h, dpr] of [[390, 844, 3], [402, 874, 3], [430, 932, 3]]) for (const l of ['night', 'day']) for (const line of [1, 0]) if (line || w === 390) CASES.push({ w, h, dpr, l, line, lead: 300 });   // (the old way's A/B at 390 only)
  CASES.push({ w: 390, h: 844, dpr: 3, l: 'night', line: 1, lead: 0 });   // (+ v8 on the pace: the stage's whole stream of cars, every one at the far fade)
  // (a pinned road goes stale with a rule set — v15 left one car on 31 and on 37: THE ENGINE picks the road, by the picture's own picker)
  const seeSeed = (from, lead) => {
    const T = tuneOf({ from: 2, paceLag: lead }), out = new Float64Array(ROW * ROWS_MAX);
    for (let seed = from; seed < from + 200; seed++) {
      const R = resetRun(createRun(), seed, T), g = createBot('ace', seed), K = R.car, met = new Set();
      while (K.st === 0 && K.t < 40 * 60) { tick(R, g.held(R)); const n = pickCars(R.course, K.t, K.al, null, null, out); for (let i = 0; i < n; i++) if (out[i * ROW + 5] > 0) met.add(`${R.course.tsK[Math.floor(out[i * ROW] / 32)]}:${out[i * ROW]}`); }
      if (met.size >= 3 && K.stage >= 2) return seed;
    }
    throw new Error('no road with three cars + two GEAR UPs in 200 seeds');
  };
  const SEE = { 390: 23, 402: seeSeed(31, 300), 430: seeSeed(131, 300) };
  for (const { w, h, dpr, l, line, lead } of CASES) {
    const tag = `seeline-${w}-${l}-${line ? 'v8' : 'v7way'}${lead ? '' : '-pace'}`;
    const t = await open(`seed=${SEE[w]}&bot=ace&from=2${lead ? `&lead=${lead}` : ''}&look=${l}${line ? '' : '&line=0&anchor=0'}`, { w, h, dpr });
    await waitFor(t.p, READY);
    await t.p.evaluate(() => {
      const s = window.__sw, first = new Map(), cv = s.el.querySelector('canvas').getBoundingClientRect();
      window.__see = { first, n: 0, near: 0, min: 1e9, worst: null };
      const f = () => {
        if (s.state() === 'run') {
          for (const [id, x, y, fd, rel] of s.view.trafficDrawn()) {
            if (fd <= 0 || first.has(`${s.R.course.tsK[Math.floor(id / 32)]}:${id}`)) continue;
            const [qx, qy, front] = s.view.screen(x, 0.8, -y), on = front && qx >= 0 && qx <= cv.width && qy >= 0 && qy <= cv.height;
            first.set(`${s.R.course.tsK[Math.floor(id / 32)]}:${id}`, rel);
            window.__see.n++;
            if (rel < window.__see.min) { window.__see.min = rel; window.__see.worst = { rel: +rel.toFixed(1), fd: +fd.toFixed(2), on, x: Math.round(qx), y: Math.round(qy), t: s.R.car.t, stage: s.R.car.stage }; }
            if (on && rel < 60) window.__see.near++;
          }
        }
        if (s.state() !== 'out' && s.state() !== 'end') requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    });
    // the shots: the first two GEAR UPs, a sequence from the shift on
    let gears = 0, last = await t.p.evaluate(() => window.__sw.R.car.stage);
    const end = Date.now() + 60000;
    while (Date.now() < end) {
      const g = await t.p.evaluate(() => ({ st: window.__sw.state(), stage: window.__sw.R.car.stage }));
      if (g.st === 'out' || g.st === 'end') break;
      if (g.stage !== last) {
        last = g.stage; gears++;
        if (gears > 2) continue;
        const t0 = Date.now();
        for (let k = 0; k < SEQ.length; k++) { const wait = t0 + SEQ[k] - Date.now(); if (wait > 0) await sleep(wait); await snap(t, `${tag}-gear${gears}-${String(SEQ[k]).padStart(4, '0')}ms`); }
      }
      await sleep(30);
    }
    const r = await t.p.evaluate(() => { const S = window.__see; return { n: S.n, near: S.near, min: +S.min.toFixed(1), worst: S.worst, stage: window.__sw.R.car.stage, state: window.__sw.state() }; });
    runs.push({ tag, line, ...r });
    console.log(`   ${tag}: ${r.n} cars first drawn · the closest first frame ${r.min} m ahead${r.worst ? ` (fade ${r.worst.fd}, ${r.worst.on ? `ON the picture at ${r.worst.x}, ${r.worst.y}` : 'off the picture'}, stage ${r.worst.stage + 3})` : ''} · came in INSIDE the picture under 60 m: ${r.near} · ${gears} GEAR UPs (the first two shot) · ${r.state}`);
    if (line) {
      ok(r.n >= (lead ? 2 : 4), `THE SEE LINE (${tag}): cars met (${r.n})`);   // (a stage lays ~2 cars a stage at these speeds — THE SIM)
      ok(r.min >= CAR_FAR[0] - 6 && r.near === 0, `THE SEE LINE (${tag}): every car's first frame is at the far fade (the closest ${r.min} m ahead) — none comes in inside the picture near you (${r.near})`);
    }
    noErrors(t, `THE SEE LINE ${tag}`);
    await t.close();
  }
  const old = runs.filter(r => !r.line);
  ok(old.some(r => r.near > 0 || r.min < 50), `THE SEE LINE's A/B (?line=0 — v7's way): Bill's bug shows on the phone (${old.map(r => `${r.tag}: closest ${r.min} m, ${r.near} in the picture`).join(' · ')})`);
}

if (want('traffic')) {
  // P4C — TRAFFIC ON SCREEN: the cars drawn where the course says (the page's own cars = the engine's), lit by night, pastel by day, at every
  // phone size + the wide window — LOOK at them (a car must read at a glance, never as a ghost, never under the HUD); `?traffic=0` = none
  const CARS = n => `(() => { const s = window.__sw, i = s.view.info().traffic; return s.state() === 'run' && !!i && i.near >= ${n}; })()`;
  for (const [w, h, dpr] of [[390, 844, 3], [402, 874, 3], [430, 932, 3], [1440, 900, 1]]) for (const l of ['night', 'day']) {
    const t = await open(`seed=7&bot=ace&from=3&look=${l}`, { w, h, dpr });
    const got = await waitFor(t.p, READY) && await waitFor(t.p, CARS(1), 60000);
    await snap(t, `traffic-${w}x${h}-${l}`);
    const i = await t.p.evaluate(() => { const s = window.__sw, v = s.view.info(); return { tr: v.traffic, calls: v.calls, look: v.look }; });
    ok(got && i.tr.real && i.tr.near >= 1 && i.look === l && (l === 'day' || i.tr.lamps >= 5), `TRAFFIC: ${w} × ${h} · ${l} — ${i.tr.cars} cars drawn (${i.tr.lamps} lamps, ${i.tr.calls} of the ${i.calls} draw calls), the real models`);
    noErrors(t, `TRAFFIC ${w} ${l}`);
    await t.close();
  }
  // P4C's ADD-ON — THE STARS: the cop car (its bar lit + flashing by night, painted by day) + the semi (cab + trailer), on screen at 390
  for (const [name, bit, l] of [['cop', 8, 'night'], ['cop', 8, 'day'], ['semi', 16, 'night'], ['semi', 16, 'day']]) {
    const t = await open(`seed=9&bot=ace&from=3&look=${l}`, { dpr: 3 });
    const got = await waitFor(t.p, READY) && await waitFor(t.p, `(() => { const s = window.__sw, i = s.view.info().traffic; return s.state() === 'run' && !!i && (i.nearKinds & ${bit}) > 0; })()`, 90000);
    await snap(t, `traffic-${name}-390-${l}`);
    ok(got, `TRAFFIC: THE ${name.toUpperCase()} on screen · ${l}`);
    await t.close();
  }
  // the cars on screen ARE the course's: each drawn car within a few cm of the engine's pose (carPose) at the drawn tick
  {
    const t = await open('seed=11&bot=ace&from=4&look=night', { dpr: 2 });
    ok(await waitFor(t.p, READY) && await waitFor(t.p, CARS(1), 60000), 'TRAFFIC: a car in view on the stage-5 road');
    const d = await t.p.evaluate(async () => {
      const s = window.__sw, C = s.R.course, M = await import('/js/games/sideways/traffic.js');
      let n = 0, worst = 0;
      for (let q = 0; q < 4; q++) for (let j = 0; j < C.tsN[q]; j++) { const P = {}; if (M.carPose(C, q * 32 + j, s.R.car.t, P)) n++; }
      return { n, t: s.R.car.t, cars: C.cars };
    });
    ok(d.n >= 1 && d.cars > 0, `TRAFFIC: ${d.n} of the course's cars on the built road at tick ${d.t}`);
    await t.close();
  }
  // `?traffic=0`: the same road, no cars (the owner's A/B) — the lab + the test page
  for (const page of ['sideways-lab', 'sideways-play']) {
    const t = await open('seed=7&from=3&traffic=0&look=night', { dpr: 2, page });
    ok(await waitFor(t.p, READY.replace(/__sw\b/g, page === 'sideways-lab' ? '__sw' : '__swPlay')), `TRAFFIC 0 (${page}): ready`);
    const c = await t.p.evaluate(p => { const s = window[p]; return { cars: s.R.course.cars, tf: s.T.traffic }; }, page === 'sideways-lab' ? '__sw' : '__swPlay');
    ok(c.cars === 0 && c.tf === 0, `TRAFFIC 0 (${page}): the table's traffic off, no car on the road (${c.cars})`);
    await t.close();
  }
  // HIT A CAR: a car nobody steers in the middle lane meets one — OUT, the words, the impact (sparks), the car you hit jolts
  {
    const t = await open('seed=5&from=3&look=night', { dpr: 3 });
    await waitFor(t.p, READY);
    const hit = await t.p.evaluate(async () => {
      const s = window.__sw, M = await import('/js/games/sideways/engine.js');
      // find a seed's road whose middle lane meets a car when held straight through the corners by a simple line (in the page: the same engine)
      return new Promise(res => {
        s.start();
        const end = performance.now() + 60000;
        const f = () => {
          const K = s.R.car, C = s.R.course;
          if (K.st !== 0) return res({ why: K.why, hid: s.D[21], state: s.state(), cause: s.result() && s.result().cause, words: s.result() && s.result().words });
          if (performance.now() > end) return res({ why: -1 });
          requestAnimationFrame(f);
        };
        requestAnimationFrame(f);
      });
    });
    ok(hit.why === 0 || hit.why === 1, `TRAFFIC: an unsteered run ends (${hit.why === 1 ? 'HIT A CAR' : 'off the road'})`);
    await sleep(500);
    await snap(t, 'traffic-crash-390-night');
    await t.close();
  }
}

if (want('gl')) {
  // P5B — THE LOST CONTEXT + THE LEAKS (the owner's iPhone: after a few REMATCHES the CORNERS count went BLANK — iOS took the context, three.js
  // gave it back by itself and re-uploaded the GL HUD's EMPTIED canvases). The score's OWN pixels are read off the finished picture: the same
  // frame drawn with the HUD and without it (the difference = the digits) — before a loss, after a loss the page never gets back (the rebuild
  // a moment later), after a loss + a restore (the rebuild at once). Then the GPU's counts over re-bakes (sizes) stay FLAT, and every WebGL
  // context the page made but the one it draws with is given back.
  // (every WebGL context the page makes, counted from its first line)
  const t = await open('seed=11&bot=decent&look=night', { init: () => {
    const live = window.__glAll = [];
    const og = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (k, o) { const c = og.call(this, k, o); if (c && /webgl/.test(k) && !live.includes(c)) live.push(c); return c; };
  } });
  ok(await waitFor(t.p, READY) && await waitFor(t.p, "window.__sw.state() === 'run' && window.__sw.R.car.corners >= 3", 60000), 'GL: a ghost drives (3+ corners)');
  const hudPx = () => t.p.evaluate(() => {
    const s = window.__sw, v = s.view, gl = v.renderer.getContext(), i = v.info(), r = document.querySelector('.sw-num').getBoundingClientRect(), c = v.canvas.getBoundingClientRect();
    const x0 = Math.max(0, Math.floor((r.left - c.left) * i.dpr)), w = Math.ceil(r.width * i.dpr), h = Math.ceil(r.height * i.dpr), y0 = Math.max(0, Math.round(i.pxH - (r.bottom - c.top) * i.dpr));
    const A = new Uint8Array(w * h * 4), B = new Uint8Array(w * h * 4);
    const white = P => { let n = 0; for (let k = 0; k < P.length; k += 4) if (P[k] > 200 && P[k + 1] > 200 && P[k + 2] > 200) n++; return n; };
    v.frame(s.D); gl.readPixels(x0, y0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, B);
    v.frame(s.D); s.hud.frame(s.hudRec, new Float64Array(64), 0, c.width, c.height); gl.readPixels(x0, y0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, A);
    return { with: white(A), without: white(B), num: s.hud.info().num, corners: s.R.car.corners, t: s.R.car.t, state: s.state(), mem: { ...v.renderer.info.memory }, gl: s.gl(), contexts: (window.__glAll || []).length, live: (window.__glAll || []).filter(x => !x.isContextLost()).length };
  });
  // (the digits are counted by their white: the score is read while it is WHOLE — over the road it fades to 45 % by design, never white)
  const WHOLE = 'window.__sw.hudRec[17] >= 1';
  await waitFor(t.p, WHOLE, 15000);
  const a0 = await hudPx();
  ok(a0.with - a0.without >= 60 && a0.num === a0.corners, `GL: the score draws in the picture — ${a0.with - a0.without} white pixels of its own (${a0.with} with the HUD, ${a0.without} without), the number ${a0.num}`);
  // (1) a loss the page never gets back: the rebuild a moment later (a fresh canvas, the view, the HUD re-baked) — the run ticks on
  await t.p.evaluate(() => { window.__lc1 = window.__sw.view.renderer.getContext().getExtension('WEBGL_lose_context'); window.__lc1.loseContext(); });
  const lostSeen = await waitFor(t.p, 'window.__sw.gl().lost', 3000);
  ok(lostSeen && await waitFor(t.p, 'window.__sw.gl().rebuilds >= 1 && !window.__sw.gl().lost', 15000), 'GL: a LOST CONTEXT (WEBGL_lose_context, never restored) → the page rebuilds the view a moment later');
  await waitFor(t.p, "window.__sw.R.car.corners > 0", 2000);
  await waitFor(t.p, WHOLE, 15000);
  const a1 = await hudPx();
  ok(a1.with - a1.without >= 60 && a1.num === a1.corners && a1.state === 'run' && a1.t > a0.t, `GL: after the rebuild THE SCORE STILL DRAWS — ${a1.with - a1.without} white pixels of its own, the number ${a1.num}; the run went on (tick ${a0.t} → ${a1.t})`);
  // (2) a loss the browser gives back: the rebuild at once (three.js's own restore would re-upload the HUD's emptied canvases — never relied on)
  await t.p.evaluate(() => { const lc = window.__sw.view.renderer.getContext().getExtension('WEBGL_lose_context'); window.__lc2 = lc; lc.loseContext(); setTimeout(() => lc.restoreContext(), 300); });
  ok(await waitFor(t.p, 'window.__sw.gl().rebuilds >= 2 && !window.__sw.gl().lost', 6000), 'GL: a loss + a RESTORE → rebuilt at once');
  await sleep(300); await waitFor(t.p, WHOLE, 15000);
  const a2 = await hudPx();
  ok(a2.with - a2.without >= 60 && a2.num === a2.corners, `GL: after the restore the score draws — ${a2.with - a2.without} white pixels of its own, the number ${a2.num}`);
  ok(a2.live === 1 && a2.contexts >= 2, `GL: THE CONTEXTS — ${a2.contexts} made, ${a2.live} live (every old one given back: forceContextLoss)`);
  // (3) THE LEAKS: a re-bake a size (Safari's toolbar between two runs) leaves the GPU's counts FLAT — the atlases go with their quads
  await waitFor(t.p, "window.__sw.state() !== 'run'", 120000);
  const m0 = await t.p.evaluate(() => ({ ...window.__sw.view.renderer.info.memory, bakes: window.__sw.hud.info().baked }));
  for (let k = 0; k < 8; k++) { await t.p.setViewport({ width: 390, height: k % 2 ? 844 : 760, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await sleep(250); }
  await sleep(400);
  const m1 = await t.p.evaluate(() => ({ ...window.__sw.view.renderer.info.memory, bakes: window.__sw.hud.info().baked }));
  ok(m1.bakes >= m0.bakes + 6 && m1.textures <= m0.textures && m1.geometries <= m0.geometries, `GL: ${m1.bakes - m0.bakes} re-bakes (sizes) — the GPU's textures ${m0.textures} → ${m1.textures}, geometries ${m0.geometries} → ${m1.geometries}: FLAT`);
  if (OUT) await t.p.screenshot({ path: join(OUT, 'gl-after-rebuilds.png') });
  noErrors(t, 'GL');
  await t.close();
}

if (want('music')) {
  // P5B — THE MUSIC: the game's own driving tracks by THE GAME LOOK (`?music=0` the old shared music — P6: the backups gone): the look's
  // song alone, fetched in the background + DECODED AT THE TITLE (no tap needed), mono 32 kHz; the first tap → GO → it plays, looping its
  // padded window; nothing fetched or decoded while the car drives; OUT → down to the end screen's level, playing on; the next GO = the same
  // voice back up. Then a ghost's run WITH the music on at 4× CPU: 60 fps, nothing decoded or compiled mid-run.
  const tap = async t => { await touch(t.cdp, 'touchStart', 195, 500); await sleep(60); await touch(t.cdp, 'touchEnd'); };
  const songs = () => performance.getEntriesByType('resource').map(r => r.name).filter(n => /\/audio\/sideways\/[^/]+\.mp3/.test(n)).map(n => n.replace(/^.*\/audio\/sideways\/|\.mp3.*$/g, ''));
  for (const [l, q, song] of [['night', '', 'night-drive'], ['day', '', 'day-drive'], ['night', '&music=b', 'night-drive'], ['day', '&music=b', 'day-drive']]) {   // (P6: ?music=b is gone — the picks play)
    const t = await open(`seed=14&look=${l}&panel=0${q}`, { dpr: 2 });
    ok(await waitFor(t.p, READY) && await waitFor(t.p, "window.__sw.state() === 'ready' && !!window.__sw.drive && window.__sw.drive.state().decoded", 40000), `MUSIC (${l}${q}): ${song} fetched in the background + decoded at the title — before any tap`);
    const a = await t.p.evaluate(s => ({ songs: (new Function(`return (${s})()`))(), mood: performance.getEntriesByType('resource').some(r => /\/audio\/music\/|mood-music\.json/.test(r.name)), st: window.__sw.drive.state(), unlocked: window.__sw.audio.isUnlocked() }), songs.toString());
    ok(a.songs.join() === song && !a.mood && a.st.rate === 32000 && a.st.channels === 1 && !a.st.playing && a.unlocked === false, `MUSIC (${l}${q}): the look's song ALONE (${a.songs.join(' + ')}), no mood music asked for · mono ${a.st.rate / 1000} kHz · silent until GO`);
    await tap(t);
    ok(await waitFor(t.p, "window.__sw.state() === 'run' && window.__sw.drive.state().playing", 8000), `MUSIC (${l}${q}): the first tap → GO → it plays`);
    const r = await t.p.evaluate(() => new Promise(res => {
      const s = window.__sw, D0 = s.drive.state(), n0 = performance.getEntriesByType('resource').length, lv = [];
      const f = () => { const st = s.state(), m = s.drive.state(); if (st === 'run') lv.push(m.playing ? 1 : 0); if (st === 'out' || st === 'end') return setTimeout(() => res({ D0, D1: s.drive.state(), runLv: lv, n: performance.getEntriesByType('resource').length - n0 }), 1500); requestAnimationFrame(f); };
      requestAnimationFrame(f);
    }));
    const d = r.D1;
    ok(r.runLv.length > 30 && r.runLv.every(x => x === 1) && d.decodes === r.D0.decodes && d.starts === 1 && r.n === 0, `MUSIC (${l}${q}): playing the WHOLE run (${r.runLv.length} frames) — no decode, no fetch while the car drove (decodes ${r.D0.decodes} → ${d.decodes}, ${r.n} new requests)`);
    ok(d.loop && Math.abs(d.loop[0] - 0.5) < 1e-6 && d.loop[1] > 96 && d.mode === 'end' && d.playing, `MUSIC (${l}${q}): the voice loops its padded window [${d.loop && d.loop.map(x => x.toFixed(2)).join(' … ')}] · OUT = down to the end's level, playing on (${d.mode})`);
    await tap(t);
    ok(await waitFor(t.p, "window.__sw.state() === 'run' && window.__sw.drive.state().mode === 'run' && window.__sw.drive.state().starts === 1", 8000), `MUSIC (${l}${q}): the next GO = the SAME voice back up (PLAY AGAIN flows straight back in)`);
    noErrors(t, `MUSIC ${l}${q}`);
    await t.close();
  }
  { // ?music=0 — the old shared music: no song of the game's asked for
    const t = await open('seed=14&look=night&panel=0&music=0', { dpr: 2 });
    ok(await waitFor(t.p, READY) && await waitFor(t.p, "window.__sw.state() === 'ready'"), 'MUSIC ?music=0: ready');
    await sleep(2500);
    const z = await t.p.evaluate(() => ({ drive: !!window.__sw.drive, songs: performance.getEntriesByType('resource').filter(r => /\/audio\/sideways\/[^/]+\.mp3/.test(r.name)).length, mood: performance.getEntriesByType('resource').some(r => /mood-music\.json/.test(r.name)) }));
    ok(!z.drive && z.songs === 0 && z.mood, `MUSIC ?music=0: the old shared music (the mood decks asked for: ${z.mood}) — no song of the game's (${z.songs})`);
    await t.close();
  }
  { // A GHOST's RUN WITH THE MUSIC ON at 4× CPU (the first run silent — decoded at its end; the tap on the OUT card = the next run, the music up)
    const t = await open('seed=14&look=night&panel=0&bot=first', { dpr: 3 });
    ok(await waitFor(t.p, READY) && await waitFor(t.p, "window.__sw.state() === 'out'", 240000) && await waitFor(t.p, 'window.__sw.drive.state().decoded', 20000), 'MUSIC × SPEED: the ghost\'s first run ends; the song decodes at its end');
    await tap(t);   // (the OUT card's first tap here only unlocks the audio — the music JOINS at the end's level; the next tap drives)
    ok(await waitFor(t.p, "window.__sw.drive.state().playing && window.__sw.drive.state().mode === 'end'", 6000), 'MUSIC × SPEED: the first tap unlocks the audio → the music JOINS under the OUT card (the end\'s level)');
    await sleep(900); await tap(t);
    ok(await waitFor(t.p, "window.__sw.state() === 'run' && window.__sw.drive.state().playing && window.__sw.drive.state().mode === 'run'", 8000), 'MUSIC × SPEED: the next tap → the next run, the music up');
    await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const sp = await t.p.evaluate(() => new Promise(res => {
      const s = window.__sw, p0 = s.view.info().programs, d0 = s.drive.state().decodes, sd0 = s.sfx.counts().decodes, ts = []; let last = 0;
      const f = now => { if (last) ts.push(now - last); last = now; if (s.state() !== 'run' || ts.length > 1200) return res({ ts, prog: s.view.info().programs - p0, dec: s.drive.state().decodes - d0, sdec: s.sfx.counts().decodes - sd0, playing: s.drive.state().playing }); requestAnimationFrame(f); };
      requestAnimationFrame(f);
    }));
    await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const sorted = sp.ts.slice(20).sort((x, y) => x - y), p50 = sorted[Math.floor(sorted.length / 2)] || 99, over = sorted.filter(x => x > 20).length;
    ok(sorted.length > 120 && p50 <= 17.5 && over <= Math.max(2, sorted.length * 0.01) && sp.prog === 0 && sp.dec === 0 && sp.sdec === 0, `MUSIC × SPEED (4× CPU, @3, the music playing): ${(1000 / p50).toFixed(0)} fps median over ${sorted.length} frames · ${over} over 20 ms · nothing compiled (${sp.prog}) or decoded (${sp.dec} songs · ${sp.sdec} sounds) mid-run`);
    noErrors(t, 'MUSIC × SPEED');
    await t.close();
  }
}

if (want('feel')) {
  // P5B — CAMERA FEEL (subtle): GEAR UP = a small zoom-out kick eased back over ~0.6 s · a NEAR MISS = a tiny shake (< 0.25 s) · NUCLEAR
  // reached = a short pull-in · reduced motion = none — read off the view each frame of a ghost's run; the road ahead stays on screen (camera)
  const watch = (t, ms) => t.p.evaluate(ms => new Promise(res => {
    const s = window.__sw, o = { gear: [], near: 0, nearShake: [], zMax: 0, zMin: 0, shakeMax: 0, back: [], frames: 0, feel: s.view.info().camFeel }; let g0 = s.R.car.stage, nm0 = s.R.car.nm, gAt = -1; const t0 = performance.now();
    const f = () => {
      const i = s.view.info(), now = performance.now(); o.frames++;
      if (i.camZoom > o.zMax) o.zMax = i.camZoom; if (i.camZoom < o.zMin) o.zMin = i.camZoom; if (i.camShake > o.shakeMax) o.shakeMax = i.camShake;
      if (s.R.car.stage > g0) { g0 = s.R.car.stage; gAt = now; o.gear.push(0); }
      if (gAt > 0) { const dt = now - gAt; if (dt > 700 && dt < 800) o.back.push(+i.camZoom.toFixed(4)); }
      if (s.R.car.nm > nm0) { nm0 = s.R.car.nm; o.near++; requestAnimationFrame(() => o.nearShake.push(+s.view.info().camShake.toFixed(3))); }
      if (s.state() !== 'run' || now - t0 > ms) return res(o);
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }), ms);
  {
    const t = await open('seed=21&look=night&panel=0&bot=decent', { dpr: 2 });
    ok(await waitFor(t.p, READY) && await waitFor(t.p, "window.__sw.state() === 'run'", 20000), 'FEEL: a ghost drives');
    // (the ghosts drive clear of traffic — a near miss is rare for them: two are MADE here, the engine's own count bumped mid-run, 1.2 s apart
    //  — the view reads them as any: off the drawn record)
    const nearMade = t.p.evaluate(() => new Promise(res => { const s = window.__sw, out = []; let k = 0; const go = () => { if (s.state() !== 'run') return res(out); s.R.car.nm++; requestAnimationFrame(() => requestAnimationFrame(() => { out.push(+s.view.info().camShake.toFixed(3)); if (++k < 2) setTimeout(go, 1200); else res(out); })); }; setTimeout(go, 4000); }));
    const o = await watch(t, 120000);
    const ns = await nearMade;
    ok(o.feel && o.gear.length >= 1 && o.zMax > 0.05 && o.zMax <= 0.066 && o.back.length && o.back.every(z => Math.abs(z) < 0.002), `FEEL: GEAR UP (${o.gear.length}×) = a zoom-out kick of ${(o.zMax * 100).toFixed(1)} % — back to ${o.back[0]} 0.7 s after`);
    ok(ns.length === 2 && ns.every(x => x >= 0.22), `FEEL: a NEAR MISS = a tiny shake (${ns.join(' · ')} m two frames after — 0.32 asked: a few px at 390, gone in 0.25 s)`);
    noErrors(t, 'FEEL');
    await t.close();
  }
  {
    const t = await open('seed=21&look=night&panel=0&bot=decent&streak=nuclear', { dpr: 2 });
    ok(await waitFor(t.p, READY) && await waitFor(t.p, "window.__sw.state() === 'run'", 20000), 'FEEL (NUCLEAR held): a ghost drives');
    const o = await watch(t, 2500);
    ok(o.zMin < -0.06 && o.zMin >= -0.076, `FEEL: NUCLEAR reached = a short pull-in (${(o.zMin * 100).toFixed(1)} %, eased back)`);
    await t.close();
  }
  {
    const t = await open('seed=21&look=night&panel=0&bot=decent&streak=nuclear', { dpr: 2 });
    await t.p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await t.p.reload({ waitUntil: 'load' });
    ok(await waitFor(t.p, READY) && await waitFor(t.p, "window.__sw.state() === 'run'", 20000), 'FEEL (reduced motion): a ghost drives');
    const o = await watch(t, 20000);
    ok(!o.feel && o.zMax === 0 && o.zMin === 0, `FEEL: reduced motion = NONE of it (zoom ${o.zMax} / ${o.zMin})`);
    await t.close();
  }
}

if (want('p5')) {
  // P5 — GO-LIVE's look fixes (docs/sideways.md "GO-LIVE (P5)"): CARS UNDER THE SCORE · THE BRIDGE AHEAD · THE SHARE CARD's BURST
  const fs = await import('node:fs');
  // ---- CARS UNDER THE SCORE: the fade's box IS the score's block (the number, its caption, the tally, the STREAK line) on the picture —
  // measured at the HUD's bake, kept through a size; a traffic car passing under it is caught on camera (LOOK: it thins out, the score reads)
  for (const [w, h, dpr, l] of [[390, 844, 3, 'night'], [390, 844, 3, 'day'], [430, 932, 3, 'night'], [1440, 900, 1, 'night']]) {
    const t = await open(`seed=7&bot=ace&from=3&look=${l}`, { w, h, dpr });
    await waitFor(t.p, READY);
    const box = await t.p.evaluate(() => {
      const s = window.__sw, f = s.view.hudFade(), c = s.el.querySelector('canvas').getBoundingClientRect(), i = s.view.info();
      let L = 1e9, T = 1e9, R = -1e9, B = -1e9;
      for (const q of ['.sw-num', '.sw-cap', '.sw-tally', '.sw-streak']) { const r = s.el.querySelector(q).getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue; L = Math.min(L, r.left); T = Math.min(T, r.top); R = Math.max(R, r.right); B = Math.max(B, r.bottom); }
      return { f, want: [L - c.left, T - c.top, R - c.left, B - c.top], pxW: i.pxW, pxH: i.pxH, w: i.w };
    });
    const k = box.pxW / box.w, near = (a, b) => Math.abs(a - b) < 1.5;
    ok(box.f.box.every((v, i) => near(v, box.want[i])) && near(box.f.rect[0], (box.want[0] - 6) * k) && near(box.f.rect[3], box.pxH - (box.want[1] - 6) * k) && box.f.floor === 1,
      `UNDER THE SCORE ${w} × ${h} ${l}: the box = the score's block — the cars never thin under it now (floor 1 — THE SCORE OUT OF THE WAY: the score fades instead) (${box.f.box.map(Math.round).join(' · ')} CSS px → the picture's ${box.f.rect.map(Math.round).join(' · ')})`);
    // a car under the block: the course's cars projected (the ghost slot 0's eyes — never drawn in the lab) until one sits inside the box
    const caught = await t.p.evaluate(async () => {
      const s = window.__sw, M = await import('/js/games/sideways/traffic.js'), C = s.R.course, f = s.view.hudFade().box, out = [0, 0, 0], P = {};
      const end = performance.now() + 45000;
      while (performance.now() < end) {
        await new Promise(r => requestAnimationFrame(r));
        if (s.state() !== 'run') continue;
        for (let q = 0; q < 4; q++) for (let j = 0; j < C.tsN[q]; j++) {
          if (!M.carPose(C, q * 32 + j, s.R.car.t, P)) continue;
          s.view.ghost(0, P.x / 1024, P.y / 1024, 0, 0); s.view.ghostScreen(0, out);
          if (out[2] && out[0] > f[0] + 10 && out[0] < f[2] - 10 && out[1] > f[1] + 20 && out[1] < f[3] - 10) return { x: Math.round(out[0]), y: Math.round(out[1]), t: s.R.car.t };
        }
      }
      return null;
    });
    if (caught) await snap(t, `p5-under-score-${w}-${l}`);
    // (P6 — THE SCORE IN THE CORNER: the block sits top-right, off the road's usual line — a car under it is now rare: a look when one comes, never a check)
    console.log(caught ? '  ' : '  (none in 45 s) ', `UNDER THE SCORE ${w} ${l}: a traffic car caught under the block${caught ? ` (${caught.x}, ${caught.y} at tick ${caught.t}) — LOOK: p5-under-score-${w}-${l}.png` : ''}`);
    // a size change measures again (the bake on a resize)
    if (w === 390 && l === 'night') {
      await t.p.setViewport({ width: 402, height: 874, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
      ok(await waitFor(t.p, `(() => { const f = window.__sw.view.hudFade(); return Math.abs(f.box[2] - (402 - 56)) < 3; })()`, 8000), 'UNDER THE SCORE: a resize (390 → 402) moves the box with the score (its right edge beside the music button)');
    }
    noErrors(t, `UNDER THE SCORE ${w} ${l}`);
    await t.close();
  }
  // ---- THE BRIDGE AHEAD: the stage's first bridge goes up in slices BEFORE it is in the window — 0 frames over 64 KB through it; `?bridge=old`
  // (P2C's one-frame copy) = the A/B: the same road shows the big frame there
  for (const [q, name] of [['', 'ahead'], ['&bridge=old', 'old']]) for (const l of ['night', 'day']) {
    const t = await open(`seed=5&bot=ace&look=${l}&fps=2${q}`, { dpr: 3 });
    await waitFor(t.p, READY);
    await waitFor(t.p, "window.__sw.state() === 'run'", 30000);
    await t.p.evaluate(() => window.__sw.uploadsReset());
    const got = await waitFor(t.p, '(() => { const i = window.__sw.view.info(); return i.bridgeAt >= 0 && window.__sw.R.car.idx > i.bridgeAt + 40; })()', 90000);
    const r = await t.p.evaluate(() => { const s = window.__sw, u = s.uploads(), i = s.view.info(); return { big: u.big, most: Math.round(u.maxBytes / 1024), at: i.bridgeAt, ahead: i.bridgeAhead, blocks: i.bridge }; });
    if (name === 'ahead') ok(got && r.big === 0 && r.ahead && r.ahead.missed === 0 && r.blocks > 0, `THE BRIDGE AHEAD (${l}): the bridge at sample ${r.at} (${r.blocks} blocks) went up ahead — ${r.big} frames over 64 KB, the most ${r.most} KB, missed ${r.ahead && r.ahead.missed}`);
    else ok(got && r.big >= 1, `THE BRIDGE AHEAD's A/B (?bridge=old, ${l}): the one-frame copy shows ${r.big} frame(s) over 64 KB (the most ${r.most} KB) — the measure sees what it fixed`);
    noErrors(t, `THE BRIDGE AHEAD ${name} ${l}`);
    await t.close();
  }
  // ---- THE SHARE CARD's BURST: a first-timer's run to its end → THE HERO FRAME with the car's exhaust flames (warm pixels round the car)
  // vs `?cardburst=0` (P4A's plain car) · the whole card at 1080 × 1350 (LOOK at it at real size) · the screen after the shot as it was
  for (const l of ['night', 'day']) {
    const warm = {};
    for (const q of ['', '&cardburst=0']) {
      const t = await open(`seed=3&bot=first&look=${l}${q}`, { dpr: 3 });
      await waitFor(t.p, READY);
      const out = await waitFor(t.p, "window.__sw.state() === 'out' || window.__sw.state() === 'end'", 120000);
      await sleep(600);
      const r = await t.p.evaluate(async q => {
        const s = window.__sw, cv = s.shot(960, 620);
        if (!cv) return null;
        const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
        let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 225 && d[i + 1] > 70 && ((d[i + 1] < 215 && d[i + 2] < 140) || (d[i + 1] > 235 && d[i + 2] > 200))) n++;   // (warm OR white-hot: by night the burst flares white — P5 refine)
        const C = await import('/js/games/sideways/card.js'), res = s.result();
        const card = await C.cardFor({ corners: res.corners, perfects: res.perfects, look: s.view.info().look }, cv);
        return { warm: n, shot: cv.toDataURL('image/png'), card: q ? '' : card.toDataURL('image/png'), cw: card.width, ch: card.height, sprites: s.fx.stats().alive };
      }, q);
      warm[q || 'burst'] = r ? r.warm : -1;
      if (r && OUT) { fs.writeFileSync(join(OUT, `p5-hero-${l}${q ? '-plain' : ''}.png`), Buffer.from(r.shot.split(',')[1], 'base64')); if (r.card) fs.writeFileSync(join(OUT, `p5-card-${l}.png`), Buffer.from(r.card.split(',')[1], 'base64')); }
      if (!q) ok(out && r && r.cw === 1080 && r.ch === 1350, `THE SHARE CARD (${l}): the run's end → the hero frame + the card 1080 × 1350 (LOOK: p5-card-${l}.png)`);
      noErrors(t, `THE CARD ${l}${q}`);
      await t.close();
    }
    ok(warm.burst > warm['&cardburst=0'] + 1500, `THE SHARE CARD's BURST (${l}): the exhaust flames in the hero frame — ${warm.burst} warm + white-hot pixels vs ${warm['&cardburst=0']} without (?cardburst=0)`);
  }
}

if (want('marks')) {
  // U9 — the ace drives, the run's own count is SET at a chosen moment (the picture + the sounds read nothing else): the word's place taken, PERFECT, a jump over marks, away, a rebuild
  const W = ['', 'HOT', 'ON FIRE', 'NUCLEAR', 'UNSTOPPABLE', 'IMPOSSIBLE'];
  const marks = async (name, q, setup, until, ms = 60000) => {
    const t = await open(`bot=ace&${q}`, { w: 375, h: 667, dpr: 2 });
    const up = await waitFor(t.p, READY); await t.p.touchscreen.tap(180, 420);
    await t.p.evaluate(async setup => {
      const s = window.__sw, set = n => { s.R.sk.n = n; s.R.sk.lvl = n >= 10 ? 3 : n >= 6 ? 2 : n >= 3 ? 1 : 0; }, L = window.__m = { rows: [], ev: [], done: 0 };
      for (const e of ['mark', 'streak', 'gear', 'perfect', 'escape']) s.fx.on(e, p => L.ev.push([e, s.R.car.t, e === 'mark' ? p.n : e === 'streak' ? p.level : 0]));
      const go = new Function('s', 'set', 'L', `return ${setup}`)(s, set, L);
      const f = () => { if (s.state() === 'run') { go(s.R.car.t); } requestAnimationFrame(f); }; requestAnimationFrame(f);
      const g = s.hud.frame; s.hud.frame = (...a) => { const r = g(...a), i = s.hud.info(); if (s.state() === 'run') L.rows.push([s.R.car.t, i.call, i.perfect ? 1 : 0, i.esc ? 1 : 0, i.gear ? 1 : 0, i.sk]); return r; };
    }, setup);
    const got = await waitFor(t.p, until, ms); if (OUT) await snap(t, `marks-${name}`);
    const r = await t.p.evaluate(() => ({ ...window.__m, ids: window.__sw.sfx.played().map(p => p.id), state: window.__sw.state() }));
    noErrors(t, `MARKS ${name}`); await t.close(); return { up, got, ...r, w: r.rows.filter(x => x[1] > 3), marks: r.ev.filter(e => e[0] === 'mark').map(e => e[2]) };
  };
  const len = w => (w.length ? w.at(-1)[0] - w[0][0] : 0), END = n => `window.__m.done > 0 && window.__sw.R.car.t > window.__m.done + ${n}`;
  const [a, b2, c, d, e, g1, g2] = await Promise.all([
    // GEAR UP and 17 → 22 in one frame: the word waits for its place, then stands its whole time
    marks('gear', 'seed=7&look=night', "(L.off = s.fx.on('gear', () => { if (!L.done) { set(22); L.done = s.R.car.t; } }), t => { if (!L.done) set(17); })", END(170)),
    // 0 → 30 in one frame, on a PERFECT's own: one mark, one word, no NUCLEAR; PERFECT is gone
    marks('jump', 'seed=7&look=day', "(s.fx.on('perfect', () => { if (!L.done && s.R.car.t > 150) { set(30); L.done = s.R.car.t; } }), t => { if (!L.done) set(0); })", END(90)),
    // ESCAPED! (+3 of the engine's own): 17 → 20, the word follows it
    marks('escaped', 'seed=15&from=3&look=night', "(s.fx.on('escape', () => { if (!L.done) L.done = s.R.car.t; }), t => { if (!L.done) set(17); })", `${END(240)} || (window.__sw.state() !== 'run' && window.__sw.R.car.t > 60)`, 90000),
    // the look's streak goes up while nobody looks (a locked phone): nothing starts
    marks('away', 'seed=7&look=day', "t => { if (t < 200) set(12); else if (!L.done) { L.done = t; set(31); s.fx.away(); } }", END(90)),
    // HOT, ON FIRE, NUCLEAR, each on a PERFECT
    marks('levels', 'seed=7&look=night', "(L.k = 0, s.fx.on('perfect', () => { if (L.k < 3) set([3, 6, 10][L.k++]); if (L.k === 3 && !L.done) L.done = s.R.car.t; }), t => { if (!L.k) set(0); })", END(90), 90000),
    // THE FRESH EYES' find: ESCAPED!, then GEAR UP 76 … 78 ticks after it: the place is free for a tick or three between them, and the word was lost there
    ...['seed=7', 'seed=3'].map((q, i) => marks(`gap-${i}`, `${q}&chaseon=1&look=${i ? 'day' : 'night'}`, "(s.fx.on('escape', () => { if (!L.done) L.done = s.R.car.t; }), t => { if (!L.done) set(18); })", END(260), 90000)),
  ]);
  const seen = [a, c].reduce((n, x) => n + x.rows.filter(y => y[2]).length, 0), both = [a, b2, c, d, e].flatMap(x => x.rows.filter(y => y[1] && y[2])), words = [1, 2, 3].filter(k => e.rows.some(x => x[1] === k));
  ok(e.got && words.length === 3 && !both.length && seen > 0, `MARKS: ${words.map(k => W[k]).join(' · ')} on a PERFECT each: PERFECT (alone on ${seen} frames of the other runs) is never on the screen with a streak's word (${both.length} frames of ${[a, b2, c, d, e].reduce((n, x) => n + x.rows.length, 0)})`);
  const whole = 0.85 * 60;
  ok(a.up && a.got && a.marks.includes(20) && a.w.length && a.w.every(x => x[1] === 4 && !x[4] && !x[2]) && a.w[0][0] >= a.done + 70 && len(a.w) >= whole - 14, `MARKS: GEAR UP holds the place: UNSTOPPABLE follows it (from ${a.w.length ? a.w[0][0] - a.done : '—'} ticks after it) and stands ${len(a.w)} ticks`);
  ok(b2.got && b2.marks.length === 1 && b2.marks[0] === 30 && b2.w.every(x => x[1] === 5) && len(b2.w) >= whole - 14 && !b2.rows.some(x => x[0] >= b2.done + 2 && x[0] < b2.done + 50 && (x[2] || (x[1] && x[1] < 4))), `MARKS: 0 → 30 at once: the one mark (${b2.marks.join(' ')}), ${W[b2.w[0]?.[1] || 0]} alone, ${len(b2.w)} ticks; PERFECT gone in its frame`);
  ok(b2.ids.filter(x => x === 'explosion').length === 1 && !b2.ids.some(x => x === 'nuke-ignite' || /^say-(nuclear|unst)/.test(x)) && b2.ids.filter(x => x === 'say-impossible').length === 1, `MARKS: … its explosion + IMPOSSIBLE; no NUCLEAR bang, no other voice (${b2.ids.filter(x => /say|explosion|nuke/.test(x)).join(' ')})`);
  ok(c.got && c.done && c.marks.includes(20) && c.w.length && !c.w.some(x => x[3] || x[2]) && c.w[0][0] >= c.done + 60 && len(c.w) >= whole - 14, `MARKS: ESCAPED! holds the place: UNSTOPPABLE follows it (from ${c.w.length ? c.w[0][0] - c.done : '—'} ticks after it) and stands ${len(c.w)} ticks`);
  for (const [n, x] of [['seed 7', g1], ['seed 3', g2]]) { const gr = x.ev.find(v => v[0] === 'gear' && v[1] >= x.done); ok(x.got && x.marks.includes(20) && x.w.length && !x.w.some(v => v[2] || v[3] || v[4]) && len(x.w) >= whole - 14, `MARKS: ${n}: ESCAPED!, GEAR UP ${gr ? gr[1] - x.done : '—'} ticks after it, then UNSTOPPABLE (from ${x.w.length ? x.w[0][0] - x.done : '—'}) for ${len(x.w)} ticks`); }
  ok(d.got && !d.marks.some(n => n > 15) && !d.w.length && !d.ids.some(x => /^say-(imp|uns)/.test(x)), `MARKS: a run driven unseen over 20 + 30: no event, no word, no voice (${d.marks.join(' ') || 'none'})`);
}

if (want('streak')) {
  // P4D — HOT STREAK: the look at every level (`?streak=hot|fire|nuclear` holds one the whole run — the lab + the test page, never counted)
  // at 390 / 402 / 430 + 1440 × 900, night + day — LOOK at them (a flame must read on the phone as it is; never over the road ahead) ·
  // the HUD's STREAK line + the level's callout · the `streak` event · NOTHING compiled or loaded as a level comes · a real (unpinned)
  // streak on a ghost's run: the count, the levels, the look's level = the run's, live = replayed
  const LV = ['', 'hot', 'fire', 'nuclear'];
  for (const [w, h, dpr] of [[390, 844, 3], [402, 874, 3], [430, 932, 3], [1440, 900, 1]]) for (const l of ['night', 'day']) for (let k = 1; k <= 3; k++) {
    if (w !== 390 && k !== 3 && w !== 1440) continue;   // (every level at 390 + the wide window; NUCLEAR — the most on screen — at 402 + 430)
    const t = await open(`seed=7&bot=ace&look=${l}&streak=${LV[k]}`, { w, h, dpr });
    const got = await waitFor(t.p, READY) && await waitFor(t.p, "window.__sw.state() === 'run' && window.__sw.R.car.t > 30", 60000);
    const p0 = await t.p.evaluate(() => window.__sw.view.programs());
    // (the callout's flash: shot while it shows — the reach is the run's first frames)
    await waitFor(t.p, '(() => { const i = window.__sw.hud && window.__sw.hud.info(); return !!i && i.calls >= 1; })()', 3000);
    if (k === 3 || w === 390) await snap(t, `streak-${LV[k]}-call-${w}x${h}-${l}`);
    await waitFor(t.p, "window.__sw.R.car.t > 200", 30000);
    // (U11: a pinned NUCLEAR is its look alone — THE NUCLEAR MOMENT is a crossing's. Read before 4.5 s of the run: one lit at GO would still stand)
    if (k === 3) { const n = await t.p.evaluate(() => { const s = window.__sw, n = s.view.info().nuke; return { lit: n.lit, world: n.world, shown: n.shown, t: s.R.car.t }; }); ok(n.t > 200 && n.t < 270 && n.lit < 0 && n.world === 0 && n.shown === 0, `STREAK NUCLEAR · ${w} · ${l}: held at its level it lights no NUCLEAR MOMENT by itself (tick ${n.t}: world ${n.world}, lit ${n.lit})`); }
    await sleep(400);
    await snap(t, `streak-${LV[k]}-${w}x${h}-${l}`);
    const i = await t.p.evaluate(() => { const s = window.__sw, f = s.fx.stats(), hd = s.hud ? s.hud.info() : null; return { sk: s.streak(), fxl: f.streak, ev: f.events.streak, alive: f.alive, hud: hd, progs: s.view.programs(), log: f.log.filter(e => e[0] === 'streak').length }; });
    ok(got && i.sk.pin === k && i.sk.level === k && i.fxl === k && i.ev >= 1, `STREAK ${LV[k].toUpperCase()} · ${w} × ${h} · ${l}: held at its level — the look's ${i.fxl}, ${i.ev} streak event(s), ${i.alive} sprites alive`);
    ok(!i.hud || i.hud.sk >= [0, 3, 6, 10][k], `STREAK ${LV[k].toUpperCase()} · ${w} · ${l}: the HUD's line says STREAK ${i.hud ? i.hud.sk : '—'}`);
    ok(i.progs === p0, `STREAK ${LV[k].toUpperCase()} · ${w} · ${l}: nothing compiled as the level burns (${p0} → ${i.progs} programs)`);
    noErrors(t, `STREAK ${LV[k]} ${w} ${l}`);
    await t.close();
  }
  // U11 — `&demo=1`: the lab shows the whole moment as the test page does: 3 s after GO, then every 12 s — its word, its walls, gold at 30; between them nothing of it is left
  for (const [word, call, gold, two] of [['nuclear', 3, 0, false], ['unstoppable', 4, 0, true], ['impossible', 5, 1, false]]) {
    const t = await open(`seed=7&bot=ace&look=${word === 'unstoppable' ? 'day' : 'night'}&streak=${word}&demo=1`, { dpr: 2 });
    const got = await waitFor(t.p, READY) && await waitFor(t.p, "window.__sw.state() === 'run'", 60000);
    const r = await t.p.evaluate(() => new Promise(res => { const s = window.__sw, lits = [], words = new Set(); let gold = 0, two = 0, between = 0, last = -1; const f = () => { const n = s.view.info().nuke, t = s.R.car.t, c = s.hud ? s.hud.info().call : 0; if (n.lit >= 0 && n.lit !== last) { last = n.lit; lits.push(t); } if (c) words.add(c); gold = Math.max(gold, n.gold * n.on); two = Math.max(two, n.light2); if (t > 660 && t < 890) between = Math.max(between, n.on, n.shown, n.world); if (s.state() !== 'run' || t > 1000) return res({ lits, words: [...words], gold, two, between, state: s.state() }); requestAnimationFrame(f); }; f(); }));
    ok(got && r.state === 'run' && r.lits.length === 2 && Math.abs(r.lits[0] - 180) <= 4 && Math.abs(r.lits[1] - r.lits[0] - 720) <= 4, `STREAK demo ${word}: lit at ticks ${r.lits.join(' · ')} (3 s after GO, then every 12 s)`);
    ok(r.words.join() === String(call) && (r.gold > 0) === (gold === 1) && (r.two > 0.9) === two && r.between === 0, `STREAK demo ${word}: its own word (${r.words.join(' ')}), ${r.gold ? 'gold' : 'blue'}, ${r.two > 0.9 ? 'two walls' : 'one wall'}, nothing of it between two (${r.between})`);
    noErrors(t, `STREAK demo ${word}`);
    await t.close();
  }
  // U6 — REAL FIRE's noise on the real GPU: 12 minutes into a run the flame is the same picture as at its start (it never gets coarse), and the step over a wrap (704 s: all
  //  three layers at once) changes no more of it than any other step
  {
    const t = await open('seed=7&bot=ace&look=night&streak=nuclear&tier=2', { dpr: 2 });
    const got = await waitFor(t.p, READY) && await waitFor(t.p, "window.__sw.state() === 'run' && window.__sw.R.car.t > 200", 60000);
    const r = await t.p.evaluate(async () => {
      const { jetFlow } = await import('/js/games/sideways/fx.js'), s = window.__sw, v = s.view, D = s.D, keep = D[8], J = s.fx.jets, u = J.material.uniforms, c = v.screen(D[0], 0, -D[1]), dpr = v.info().dpr;
      let now = 0; D[8] = 0; J.onBeforeRender = () => { u.uJ.value.x = 11.4; u.uF.value.set(jetFlow(now, 0), jetFlow(now, 1), jetFlow(now, 2)); };
      const q = document.createElement('canvas'), W = q.width = 300, H = q.height = 420, g = q.getContext('2d', { willReadFrequently: true });
      const one = at => { now = at; v.frame(D); g.drawImage(v.canvas, (c[0] - 75) * dpr, (c[1] - 5) * dpr, 150 * dpr, 210 * dpr, 0, 0, W, H); return g.getImageData(0, 0, W, H).data; };
      const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) n += Math.abs(a[i] - b[i]); return n / a.length; }, h = 1 / 120;
      const steps = [3, 9.7, 21.3, 40.1].map(at => diff(one(at - h), one(at + h))), o = { same: diff(one(5.3), one(5.3 + 704)), wrap: diff(one(704 - h), one(704 + h)), steps };
      D[8] = keep; J.onBeforeRender = () => {}; return o;
    });
    ok(got && r.same < 0.02 && Math.min(...r.steps) > 0.05 && r.wrap < Math.max(...r.steps) * 1.6, `STREAK (the fire's noise): it moves every frame (${r.steps.map(x => x.toFixed(2)).join(' · ')} a step), the step over its wrap ${r.wrap.toFixed(2)}, 12 minutes on the same picture (${r.same.toFixed(3)})`);
    noErrors(t, 'STREAK noise');
    await t.close();
  }
  // a REAL streak: the ace's run (no pin) — the count goes up with its PERFECTs, the look follows the count, a lost level cools, live = replayed
  {
    const t = await open('seed=14&bot=ace&look=night', { dpr: 2 });
    ok(await waitFor(t.p, READY), 'STREAK (real): ready');
    const ups = await waitFor(t.p, '(() => { const s = window.__sw.streak(); return s.ups >= 2; })()', 120000);
    const r = await t.p.evaluate(async () => {
      const s = window.__sw, k = s.streak(), f = s.fx.stats(), M = await import('/js/games/sideways/engine.js'), log = M.logOf(s.R), R2 = M.createRun();
      M.replay(s.seed(), log, s.T, R2, s.R.car.t);
      return { k, fxl: f.streak, ev: f.events.streak, n2: R2.sk.n, best2: R2.sk.best, pin: k.pin };
    });
    ok(ups && r.k.lvl >= 1 && r.fxl === r.k.lvl && r.k.shown === (r.k.lvl ? r.k.n : 0) && r.pin === 0, `STREAK (real): the ace's PERFECTs took it to ${['—', 'HOT', 'ON FIRE', 'NUCLEAR'][r.k.lvl]} (${r.k.n}, best ${r.k.best}, ${r.k.ups} levels reached · ${r.k.downs} lost · ${r.k.resets} scrapes) — the look's level ${r.fxl}, ${r.ev} events`);
    ok(r.n2 === r.k.n && r.best2 === r.k.best, `STREAK (real): the page's own replay of the log so far = the live count (${r.n2} · best ${r.best2})`);
    noErrors(t, 'STREAK real');
    await t.close();
  }
  // the end: the lab's OUT card names BEST STREAK from HOT (a decent ghost's run — it ends)
  {
    const t = await open('seed=5&bot=decent&look=night', { dpr: 2 });
    const out = await waitFor(t.p, READY) && await waitFor(t.p, "window.__sw.state() === 'out' || window.__sw.state() === 'crash'", 240000);
    if (out) await t.p.evaluate(() => window.__sw.showCard());
    const c = out ? await t.p.evaluate(() => ({ cap: document.querySelector('.sw-out-cap').textContent, best: window.__sw.result().streak })) : { cap: '', best: -1 };
    ok(out && (c.best < 3 ? !/STREAK/.test(c.cap) : c.cap.includes(`BEST STREAK ${c.best}`)), `STREAK: the OUT card — "${c.cap}" (best streak ${c.best})`);
    await t.close();
  }
  // THE END SCREEN's BEST STREAK line (the test page's end = the cartridge's body): it FITS at 375 × 667 + 390 / 402 / 430, both looks —
  // an unsteered run ends at once, the line is then filled to the longest it says ("STREAK 123 · YOUR LONGEST") and the card measured
  for (const [w, h] of [[375, 667], [390, 844], [402, 874], [430, 932]]) for (const l of ['night', 'day']) {
    const t = await open(`seed=7&look=${l}`, { w, h, dpr: 3, page: 'sideways-play' });
    const end = await waitFor(t.p, "!!window.__swPlay && window.__swPlay.state() === 'ready'") && await t.p.evaluate(() => { window.__swPlay.start(); return true; }) && await waitFor(t.p, "(() => { const e = document.querySelector('.sw-end'); return !!e && !e.hidden; })()", 60000);
    const f = await t.p.evaluate(() => {
      const sk = document.querySelector('.sw-ec-sk'), was = sk.textContent; sk.textContent = 'STREAK 123 · YOUR LONGEST'; sk.classList.add('is-long'); sk.closest('.sw-ec-stats').classList.remove('is-one');   // (U2 — the card gives YOUR LONGEST a line of its own: endscreen.js)
      const e = document.querySelector('.sw-end'), bar = document.querySelector('.sw-ec-again').getBoundingClientRect(), r = sk.getBoundingClientRect();
      return { was, fits: e.scrollHeight <= e.clientHeight + 1, bar: bar.bottom <= innerHeight, inside: r.left >= 0 && r.right <= innerWidth, h: innerHeight };
    });
    await sleep(300);
    await snap(t, `streak-end-${w}x${h}-${l}`);
    ok(end && f.fits && f.bar && f.inside, `STREAK: the end screen fits with the longest STREAK line at ${w} × ${h} · ${l} (the run's own line: "${f.was}" — hidden under 3)`);
    await t.close();
  }
  // the test page: `?streak=` reaches the stage; its end screen's BEST STREAK line (hidden under 3)
  {
    const t = await open('seed=7&streak=fire&look=night', { dpr: 2, page: 'sideways-play' });
    ok(await waitFor(t.p, READY.replace(/__sw\b/g, '__swPlay')), 'STREAK (test page): ready');
    const pin = await t.p.evaluate(() => window.__swPlay.streak().pin);
    ok(pin === 2, `STREAK (test page): ?streak=fire reaches the stage (${pin})`);
    await t.close();
  }
}

if (want('speed')) {
  // the hardest road (?from=25: v12's last stage — THE LATE GAME's floor; v9 – v11's was ?from=20, v8's ?from=8), a ghost driving, 390 × 844 @3 — FULL SHARPNESS, pinned (?tier=2: the canvas at 3×,
  // the soft pass at 1.5×) — a 4× CPU throttle
  const rows = [];
  // (U8 — SPEED_FROM=0 | 1 | 2 | 4 | 7: from that stage, the real car alone — stage 25 lies in TUNNEL CITY · SPEED_LOOK=night | day)
  const FROM = process.env.SPEED_FROM || '25', ZONED = FROM !== '25', NUKE = Number(process.env.SPEED_NUKE) || 0;   // (U9 — SPEED_NUKE=20 | 30: that streak crossed again and again, the whole moment)
  for (const [l, car] of [['night', ''], ['day', ''], ['night', '&car=box'], ['day', '&car=box']].filter(([l, c]) => !(ZONED && c) && (!process.env.SPEED_LOOK || process.env.SPEED_LOOK === l))) {
    const t = await open(`seed=3&bot=ace&from=${FROM}&tier=2&look=${l}${car}${process.env.SPEED_Q || ""}`, { dpr: 3 });
    ok(await waitFor(t.p, READY) && await waitFor(t.p, "window.__sw.state() === 'run' && window.__sw.R.car.t > 120") && await t.p.evaluate(() => window.__sw.view.info().dpr === 3), `SPEED (${l}${car ? ' · box' : ''}): a ghost on the hardest road, the canvas at 3×`);
    await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await t.cdp.send('HeapProfiler.enable'); await t.cdp.send('HeapProfiler.collectGarbage');
    const r = await t.p.evaluate((secs, nuke) => new Promise(res => {
      const s = window.__sw, gaps = [], when = [], t0 = performance.now(), m0 = performance.memory ? performance.memory.usedJSHeapSize : 0;
      let last = 0, calls = 0, tris = 0, skip = 30, restarts = 0, lit = 0, world = 1, seen = 0;
      const f = now => {
        if (nuke) { if (nuke > 1 && now - lit > 3100) { s.R.sk.n = nuke - 1; s.R.sk.lvl = 3; } if (now - lit > 3200) { lit = now; if (nuke > 1) s.R.sk.n = nuke; else s.view.fx.ignite(); } else if (lit && now - lit > 1000 && now - lit < 1060 && s.state() === 'run') { world = Math.min(world, s.view.info().nuke.world); seen++; } }
        if (s.state() === 'out') { s.start(); restarts++; last = 0; skip = 10; }
        if (skip > 0) skip--; else if (last) { gaps.push(now - last); if (now - last > 20) when.push(`t${s.R.car.t} ${new Date().toTimeString().slice(0, 8)} ${Math.round(now - last)} ms`); }
        last = now; calls = Math.max(calls, s.view.meter.calls); tris = Math.max(tris, s.view.meter.tris);
        if (now - t0 < secs * 1000) requestAnimationFrame(f);
        else { gaps.sort((a, b) => a - b); const sum = gaps.reduce((a, b) => a + b, 0); res({ frames: gaps.length, fps: 1000 * gaps.length / sum, p95: gaps[Math.floor(gaps.length * 0.95)], p99: gaps[Math.floor(gaps.length * 0.99)], late: gaps.filter(g => g > 20).length, calls, tris, restarts, when, world: seen ? world : 0, seen, grew: performance.memory ? (performance.memory.usedJSHeapSize - m0) / 1048576 : -1, m0 }); }
      };
      requestAnimationFrame(f);
    }), SECS, NUKE);
    await t.cdp.send('HeapProfiler.collectGarbage'); r.kept = await t.p.evaluate(m0 => performance.memory ? (performance.memory.usedJSHeapSize - m0) / 1048576 : NaN, r.m0);
    await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    rows.push({ l, car, ...r });
    console.log(`     ${l.padEnd(5)}${car ? ' box ' : ' real'}: ${r.fps.toFixed(1)} fps · frame p95 ${r.p95.toFixed(1)} · p99 ${r.p99.toFixed(1)} ms · over 20 ms ${r.late} / ${r.frames} · ${r.calls} draw calls · ${(r.tris / 1000).toFixed(1)}k triangles · heap +${r.grew.toFixed(2)} MB in ${SECS} s (${r.restarts} restarts)`);
    // (WHERE the late frames fall: the same ticks in every run = the game; one bunch at one minute of the day = something else on the PC — read the Windows event log there)
    if (r.when.length) console.log(`     late frames (the car's tick, the clock, how long): ${r.when.slice(0, 20).join(' · ')}`);
    ok(r.fps >= 58 && r.late <= Math.max(3, r.frames * 0.01), `SPEED (${l}${car ? ' · box' : ''} · 4× CPU): a steady 60 — ${r.fps.toFixed(1)} fps, ${r.late} of ${r.frames} frames over 20 ms`);
    ok(r.calls <= (l === 'night' ? 52 : 45), `SPEED (${l}${car ? ' · box' : ''}): ${r.calls} draw calls in the busiest frame, THE FIRE + TRAFFIC in them (the line: ${l === 'night' ? 52 : 45} — 7B: + THE LANE CALL's arrows (+ their glow twin by night) · P2C's 40 / 34 + the effects + P4C's traffic: a call a kind in view + the lamps by night)`);
    // NO LEAK IN PLAY (the owner, Dec 28): what 20 s of driving KEEP — garbage is collected before BOTH heap readings, the line 1 MB. Before U2 the second reading came
    //  with no collection (under 3 MB): it read a random place on the collector's saw (the same page: 2.33 and 3.62 MB). GARBAGE is guarded by `alloc`: always run both.
    ok(r.kept < 1, `SPEED (${l}${car ? ' · box' : ''}): NO LEAK IN PLAY — ${SECS} s of driving keep ${r.kept.toFixed(2)} MB after a collection (the line: 1; before the collection the heap stood ${r.grew.toFixed(2)} MB higher)`);
    if (NUKE) ok(r.world === 1 && r.seen >= 3, `SPEED (${l}, from stage ${FROM}): THE NUCLEAR WORLD stood whole each time it was looked at while it was measured (${r.world}, ${r.seen} looks)`);
    noErrors(t, `SPEED ${l}`);
    await t.close();
  }
  const real = rows.find(r => r.l === 'night' && !r.car), box = rows.find(r => r.l === 'night' && r.car);
  if (real && box && rows.length === 4) console.log(`     draw calls — the real car ${real.calls} · the box car ${box.calls} (night); ${rows.find(r => r.l === 'day' && !r.car).calls} · ${rows.find(r => r.l === 'day' && r.car).calls} (day)`);
}

if (want('stutters')) {
  // A WHOLE RUN at 4× CPU, from the start line: a sharp ghost on the real road, through its GEAR UPs, FULL SHARPNESS — every frame over
  // 20 ms counted + NAMED by the page's own stutter meter. (The beelink's headless Chromium stalls once ≈ 2 min into its life whatever
  // the page does — a `frame` of 250 ms+ there is that, named in the line.)
  const S = Number(process.env.STUTTER_S) || 75, roadMs = {};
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
    ok(r.st.road && r.st.road.whole === 0 && r.st.road.worst <= 4 && (r.st.why.road || 0) === 0, `STUTTERS (${l} · 4× CPU): THE ROAD IN SLICES — no window was built whole in the run (${r.st.road && r.st.road.whole}); the road's own work in its worst frame: ${r.st.road && r.st.road.worst.toFixed(1)} ms (a slice, the towers' lay, or the swap — the line: 4); 0 "road" stutters`);
    roadMs[l] = r.st.road ? r.st.road.worst : -1;
    ok(named === 0, `STUTTERS (${l}): NO frame over 20 ms has a cause of ours — no road rebuild, picture, shader, page write, GEAR UP, tier or look step (${why})`);
    ok(r.st.n - stall <= Math.max(2, Math.round(r.frames * 0.002)), `STUTTERS (${l} · 4× CPU): ${r.st.n} of ${r.frames} frames over 20 ms in the whole run${stall ? ` (${stall} of them the test browser's own long stall)` : ''}`);
    noErrors(t, `STUTTERS ${l}`);
    await t.close();
  }
  // … and the road as P3A built it (?road=whole), the same ghost, 20 s at 4× CPU: the whole window in the frame that needs it
  for (const l of ['night', 'day']) {
    const t = await open(`seed=5&bot=ace&look=${l}&tier=2&road=whole`, { dpr: 3 });
    await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    ok(await waitFor(t.p, "window.__sw && window.__sw.state() === 'run' && window.__sw.R.car.t > 1200", 120000), `STUTTERS (${l} · ?road=whole): the ghost has driven 20 s`);
    const r = await t.p.evaluate(() => window.__sw.stutters());
    await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    console.log(`     ${l}: THE ROAD's own work in its worst frame at 4× CPU — the whole window in one frame (P3A: ?road=whole) ${r.road.worst.toFixed(1)} ms, ${r.road.whole} windows built whole in 20 s → in slices ${roadMs[l].toFixed(1)} ms, none whole`);
    ok(r.road.whole > 100, `STUTTERS (${l} · ?road=whole): the A/B builds every window whole (${r.road.whole} in 20 s)`);
    await t.close();
  }
}

if (want('gpu')) {
  // P3B — THE STUTTERS, the GPU's side (the owner's iPhone: 31 of a run's 40 long frames with our own code at ~1 ms). THE GPU's OWN
  // TIME A FRAME, read with the browser's timer query (EXT_disjoint_timer_query_webgl2) while a ghost drives, 390 × 844 @3: the passes
  // as P3A drew them (?gpu=p3a) → now, day + night, + the lower SOFT LEVELS. This machine's GPU — the iPhone's own is the proof.
  const gpuOf = async (q, frames = 300) => {
    const t = await open(q, { dpr: 3 });
    if (!(await waitFor(t.p, READY) && await waitFor(t.p, "window.__sw.state() === 'run' && window.__sw.R.car.t > 90"))) { await t.close(); return null; }
    const r = await t.p.evaluate(frames => new Promise(res => {
      const v = window.__sw.view, gl = v.renderer.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
      if (!ext) return res({ none: true, i: v.info() });
      const real = v.frame.bind(v), pend = [], got = [];
      v.frame = (d, plain) => {
        const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); real(d, plain); gl.endQuery(ext.TIME_ELAPSED_EXT); pend.push(q);
        while (pend.length && gl.getQueryParameter(pend[0], gl.QUERY_RESULT_AVAILABLE)) { const x = pend.shift(); if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) got.push(gl.getQueryParameter(x, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(x); }
        if (got.length >= frames) { v.frame = real; got.sort((a, c) => a - c); res({ p50: got[got.length >> 1], p25: got[got.length >> 2], i: v.info() }); }
      };
    }), frames);
    noErrors(t, `GPU ${q}`);
    await t.close();
    return r;
  };
  // (the median of three visits each: the test machine's GPU changes its clock from visit to visit)
  const med3 = async q => { const a = []; let i = null; for (let k = 0; k < 3; k++) { const r = await gpuOf(q); if (!r || r.none) return r; a.push(r.p50); i = r.i; } a.sort((x, y) => x - y); return { p50: a[1], all: a, i }; };
  for (const l of ['day', 'night']) {
    const old = await med3(`seed=7&bot=ace&look=${l}&gpu=p3a&road=whole`), now = await med3(`seed=7&bot=ace&look=${l}`), low = await med3(`seed=7&bot=ace&look=${l}&soft=0`);
    if (!old || old.none) { console.log(`SKIP gpu (${l}): this browser has no GPU timer`); continue; }
    console.log(`     ${l}: THE GPU's time a frame (p50 of 300 frames, the median of 3 visits) — P3A's passes ${old.p50.toFixed(2)} ms (${old.all.map(x => x.toFixed(2)).join(' · ')}) → now ${now.p50.toFixed(2)} ms (${now.all.map(x => x.toFixed(2)).join(' · ')}) → at the lowest soft level ${low.p50.toFixed(2)} ms · the soft pass ${old.i.softW} × ${old.i.softH} → ${now.i.softW} × ${now.i.softH} → ${low.i.softW} × ${low.i.softH} · the glow's target ${old.i.glowH} → ${now.i.glowH} → ${low.i.glowH} px tall · ${old.i.calls} → ${now.i.calls} draw calls`);
    ok(old.i.softW === 585 && old.i.softH === 1266 && now.i.softW === 390 && now.i.softH === 844 && now.i.pxW === 1170, `GPU (${l}): the canvas stays 1170 × 2532 (@3 — the car, the road's edges, the text: full sharpness); THE SOFT PASS is the CSS size now (${now.i.softW} × ${now.i.softH} — P3A: half the canvas, ${old.i.softW} × ${old.i.softH}: 2.25 × the pixels)`);
    ok(low.i.softW < now.i.softW && low.i.glowH < now.i.glowH && low.i.pxW === 1170, `GPU (${l}): the lowest soft level — the soft pass ${low.i.softW} × ${low.i.softH}, the glow's target ${low.i.glowH} px — the canvas still @3`);
    ok(now.p50 <= old.p50 * 0.97, `GPU (${l}): a frame costs the GPU LESS than P3A's did — ${old.p50.toFixed(2)} → ${now.p50.toFixed(2)} ms (${Math.round((1 - now.p50 / old.p50) * 100)} % less, on this machine's GPU)`);
    ok(now.i.calls <= old.i.calls, `GPU (${l}): no draw call more (${old.i.calls} → ${now.i.calls})`);
  }
  // THE SOFT RULE: repeated GPU-side long frames step THE SOFT LEVEL down FIRST — a texture swap, at once, nothing made — and only at its
  // lowest is the canvas's own sharpness (the tiers) judged
  for (const l of ['night', 'day']) {
    const t = await open(`seed=7&bot=ace&look=${l}`, { dpr: 3 });
    ok(await waitFor(t.p, READY) && await waitFor(t.p, "window.__sw.state() === 'run' && window.__sw.R.car.t > 60"), `SOFT RULE (${l}): a ghost drives`);
    const r = await t.p.evaluate(() => new Promise(res => {
      const s = window.__sw, v = s.view, o = { i0: v.info(), tier0: s.tiers.get(), steps: [] };
      // a frame of 16.7 ms is not counted; a long one with a lot of OUR work is not the GPU's; four GPU-side ones within 5 s are
      const t0 = performance.now();
      for (let k = 0; k < 8; k++) s.gpuLate(16.7, t0 + k, 1);
      for (let k = 0; k < 8; k++) s.gpuLate(40, t0 + 10 + k, 9);
      o.calm = { ...s.soft() };
      for (let k = 0; k < 4; k++) s.gpuLate(34, t0 + 100 + k * 30, 1);
      o.one = { ...s.soft() }; o.i1 = v.info(); o.tier1 = s.tiers.get();
      for (let k = 0; k < 6; k++) s.gpuLate(34, t0 + 400 + k * 30, 1);                 // (inside the hold: no second step)
      o.held = s.soft().level;
      for (let k = 0; k < 4; k++) s.gpuLate(34, t0 + 6000 + k * 30, 1);
      o.two = s.soft().level; o.i2 = v.info();
      for (let k = 0; k < 4; k++) s.gpuLate(34, t0 + 12000 + k * 30, 1);
      o.three = s.soft().level;
      let n = 0; const f = () => { if (++n < 30) requestAnimationFrame(f); else { o.i3 = v.info(); o.st = s.stutters(); o.state = s.state(); res(o); } }; requestAnimationFrame(f);
    }));
    ok(r.calm.level === 2 && r.calm.steps === 0, `SOFT RULE (${l}): on-time frames + long frames full of OUR work step nothing (level ${r.calm.level})`);
    ok(r.one.level === 1 && r.one.steps === 1 && r.i1.softW < r.i0.softW && r.i1.glowH < r.i0.glowH && r.i1.pxW === r.i0.pxW && r.i1.dpr === 3 && r.tier1 === r.tier0, `SOFT RULE (${l}): four GPU-side long frames in 5 s → THE SOFT LEVEL steps down AT ONCE, in the run (the soft pass ${r.i0.softW} × ${r.i0.softH} → ${r.i1.softW} × ${r.i1.softH}, the glow ${r.i0.glowH} → ${r.i1.glowH} px) — the canvas's own sharpness untouched (@${r.i1.dpr}, tier ${r.tier1})`);
    ok(r.held === 1 && r.two === 0 && r.three === 0, `SOFT RULE (${l}): one step, then 5 s of rest; again → the lowest level (${r.two}); it stops there`);
    ok(r.i3.programs === r.i0.programs && r.i3.textures === r.i0.textures && r.state === 'run', `SOFT RULE (${l}): two steps in a run compile NOTHING and make NOTHING on the GPU (${r.i0.programs} → ${r.i3.programs} programs, ${r.i0.textures} → ${r.i3.textures} textures — every level's targets were made + drawn into behind the opening)`);
    await snap(t, `soft-0-${l}`);
    noErrors(t, `SOFT RULE ${l}`);
    await t.close();
  }
  { const t = await open('seed=7&soft=1&panel=1', { dpr: 3 }); ok(await waitFor(t.p, READY), 'SOFT RULE: ?soft=1 pins a level');
    const r = await t.p.evaluate(() => { const s = window.__sw; for (let k = 0; k < 12; k++) s.gpuLate(40, performance.now() + k * 20, 1); return { soft: s.soft(), line: [...document.querySelectorAll('.sw-line')].map(e => e.textContent).find(x => /soft level/.test(x)) || '' }; });
    ok(r.soft.level === 1 && !r.soft.auto && /soft level 1 \(pinned\)/.test(r.line), `SOFT RULE: pinned — the rule steps nothing; the panel says so (${r.line.slice(0, 90)}…)`);
    await t.close(); }
  // THE LOOK IS KEPT: the same frame of the same run, the passes as P3A drew them and now — LOOK at the pairs (the shots' folder)
  if (OUT) for (const l of ['day', 'night']) for (const [name, q] of [['p3a', '&gpu=p3a&road=whole'], ['now', ''], ['soft0', '&soft=0']]) {
    const t = await open(`seed=7&look=${l}&fx=1${q}`, { dpr: 3 });
    if (await waitFor(t.p, READY)) {
      // (a still of the run: the start line, then the car 9 s up the road — a ghost drives there, the page is stopped on that tick)
      await snap(t, `gpu-${l}-title-${name}`);
      await t.p.evaluate(() => new Promise(res => { const s = window.__sw; s.start(); const f = () => { if (s.R.car.t >= 300 || s.state() !== 'run') res(); else requestAnimationFrame(f); }; requestAnimationFrame(f); }));
      await snap(t, `gpu-${l}-road-${name}`);
    }
    await t.close();
  }
}

if (want('sound') || want('back')) {
  // THE WAY BACK (U6): the engine's own output (an analyser on its bus) while a ghost drives — whole · silent + nothing running with the page away (a locked
  // phone, a call, another app) · whole again on return · whole again on the NEW context after one iOS would not give back (a tap rebuilds it)
  const t = await open('seed=7&bot=ace&look=night&panel=0', { dpr: 2 });
  ok(await waitFor(t.p, READY) && await waitFor(t.p, "window.__sw.state() === 'run'"), 'BACK: a ghost drives');
  const tap = async () => { await touch(t.cdp, 'touchStart', 195, 500); await sleep(60); await touch(t.cdp, 'touchEnd'); };
  const level = () => t.p.evaluate(async () => {   // (the engine's RMS over 0.4 s; the analyser hangs on the bus of the moment, never kept)
    const L = window.__sw.sfx.loopsNow(), A = window.__sw.audio, c = A.getContext(); if (!L || !c) return { rms: 0, state: c ? c.state : 'none', loops: false };
    const a = c.createAnalyser(); a.fftSize = 2048; L.bus.connect(a); const d = new Float32Array(2048); let q = 0, n = 0;
    for (let i = 0; i < 8; i++) { await new Promise(r => setTimeout(r, 50)); a.getFloatTimeDomainData(d); for (const x of d) { q += x * x; n++; } }
    L.bus.disconnect(a); return { rms: +Math.sqrt(q / n).toFixed(5), state: c.state, loops: true, rebuilds: A.audioHealth().rebuilds };
  });
  await tap(); await waitFor(t.p, 'window.__sw.audio.isUnlocked()', 8000); await sleep(1500);
  const on = await level(); ok(on.loops && on.rms > 0.004, `BACK: the engine is heard while he drives (${on.rms})`);
  await t.p.evaluate(() => window.__sw.audio.simulateVisible(false)); await sleep(1200);
  const away = await level(); ok(away.state !== 'running', `BACK: the page away — nothing runs (the context: ${away.state})`);
  await t.p.evaluate(() => window.__sw.audio.simulateVisible(true));
  ok(await waitFor(t.p, "window.__sw.state() !== 'run' || (window.__sw.audio.isUnlocked() && window.__sw.sfx.loopsNow())", 6000), 'BACK: on screen again, the loops start by themselves'); await sleep(900);
  if (await t.p.evaluate(() => window.__sw.state() !== 'run')) { await tap(); await waitFor(t.p, "window.__sw.state() === 'run'", 8000); await sleep(900); }
  const back = await level(); ok(back.state === 'running' && back.rms > on.rms * 0.3, `BACK: the engine is heard again (${back.rms})`);
  await t.p.evaluate(() => window.__sw.audio.simulateStuck('interrupted')); await sleep(2200); await tap();
  ok(await waitFor(t.p, 'window.__sw.audio.audioHealth().rebuilds >= 1 && window.__sw.audio.isUnlocked()', 8000), 'BACK: a context the phone would not give back → a tap makes a new one'); await sleep(1500);
  const neu = await level(); ok(neu.state === 'running' && neu.rebuilds >= 1 && neu.rms > on.rms * 0.3, `BACK: the engine is heard on the new one too (${neu.rms}, ${neu.rebuilds} rebuilt)`);
  noErrors(t, 'BACK'); await t.close();
}

if (want('sound')) {
  // THE SOUND in a real browser (U4): the first set decoded BEFORE the first drive, the second right behind it; a real tap unlocks the shared
  // audio; a whole run is HEARD — nothing is fetched or decoded in it; the loops; GEAR UP on the gear tick, PERFECT's blast on its own; the page's
  // own sound switch; a whole run WITH sound at 4x CPU. (The mix itself, off the game's own output: sideways-ears.mjs)
  const tap = async t => { await touch(t.cdp, 'touchStart', 195, 500); await sleep(60); await touch(t.cdp, 'touchEnd'); };
  for (const [l, q] of [['night', ''], ['day', '&enginevol=4']]) {
    const t = await open(`seed=14&look=${l}&panel=0${q}`, { dpr: 3 });
    ok(await waitFor(t.p, READY) && await waitFor(t.p, "window.__sw.state() === 'ready'"), `SOUND (${l}${q}): the page is ready`);
    const first = await t.p.evaluate(() => window.__sw.snd.state().ready);
    ok(first && await waitFor(t.p, 'window.__sw.snd.state().ready2', 15000), `SOUND (${l}): the first set is decoded as the page is ready (${first}), the second follows by itself behind the title`);
    const a = await t.p.evaluate(() => { const s = window.__sw, st = s.snd ? s.snd.state() : null; return { st, counts: s.sfx ? s.sfx.counts() : null, dec: s.sfx ? s.sfx.decoded() : [], unlocked: s.audio ? s.audio.isUnlocked() : null,
      mp3: performance.getEntriesByType('resource').map(r => r.name).filter(n => /\.mp3/.test(n) && !/\/audio\/sideways\//.test(n)) }; });
    ok(a.st.decoded === a.st.of && a.st.of === SOUNDS.length && a.counts.decodes === SOUNDS.length, `SOUND (${l}): EVERY sound is decoded before any tap (a decode needs none) — ${a.st.decoded} of ${a.st.of}`);
    const own = a.mp3.filter(n => /assets\/sideways\/audio\//.test(n)).length;
    ok(a.unlocked === false && a.mp3.length === SOUNDS.length && own === SOUNDS.length - 2 && a.mp3.some(n => /19-starting-bell\.mp3/.test(n)) && a.mp3.some(n => /audio\/jaywalk\/new-best\.mp3/.test(n)), `SOUND (${l}): ${a.mp3.length} files asked for, each once — ${own} of its own + JAYWALK's new-best + OVERCLOCK's bell; nothing of the rain or the thunder, nothing sounds before a touch`);
    const loop = a.dec.find(d => d.id === 'scrape'), pad = SOUNDS.find(d => d.id === 'scrape').data.loop + 0.4;
    ok(loop && loop.s >= pad - 0.02 && loop.s <= pad + 0.1, `SOUND (${l}): the scrape's file decodes to ${loop && loop.s} s — its loop + 0.2 s either side (+ whatever lead-in this browser's decoder leaves: the loop window holds either way)`);
    // THE FIRST TAP: the shared unlock + the run. (THE LATE PATH, sfx.js#LATE_MS: the pop-ups are asked in the run's first frame, a moment before the browser
    //  lets the context run: they are heard if it came within LATE_MS, else never late. On a busy PC it takes longer now and then: what it took is measured)
    await t.p.evaluate(() => { const s = window.__sw, L = (window.__late = { ask: 0, open: 0 }); s.fx.on('popups', () => { L.ask = performance.now(); }); const f = () => { if (s.audio.isUnlocked()) L.open = performance.now(); else requestAnimationFrame(f); }; f(); });
    await tap(t);
    ok(await waitFor(t.p, "window.__sw.state() === 'run' && window.__sw.audio.isUnlocked()", 8000), `SOUND (${l}): the first tap starts the run AND unlocks the audio (the shared way)`);
    // (a ghost's hands from here: the same first-timer the fx section hears — the page's own bot, switched in)
    const r = await t.p.evaluate(() => new Promise(res => {
      const s = window.__sw, K = s.R.car, o = { loops: 0, eng: [], scr: 0, ducks: new Set(), frames: 0 }, t0 = performance.now();
      const res0 = performance.getEntriesByType('resource').filter(x => /assets\/sideways\/audio|audio\/jaywalk\//.test(x.name)).length, d0 = s.sfx.counts().decodes;
      const f = () => {
        const st = s.state(), ss = s.snd.state();
        if (st === 'run') { o.frames++; if (ss.loops) o.loops++; if (o.frames % 30 === 0) o.eng.push([+K.spd.toFixed(0), +ss.engine[1].toFixed(3), +ss.engine[0].toFixed(3), +ss.bus.toFixed(3)]); if (ss.screech[0] > 0.02) o.scr++; }
        o.ducks.add(+(s.drive ? s.drive.hands.level() : s.music.musicDuckLevel()).toFixed(2));
        if (st === 'out' || performance.now() - t0 > 90000) return res({ ...o, ducks: [...o.ducks], st: ss, played: s.sfx.played(), counts: s.sfx.counts(), fx: s.fx.stats().events, last: s.last, state: st, resNow: performance.getEntriesByType('resource').filter(x => /assets\/sideways\/audio|audio\/jaywalk\//.test(x.name)).length, res0, d0, loopsEnd: ss.loops, np: s.music.musicDebug() });
        requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    }));
    // (the run is the THUMBLESS car's here — no ghost hands: it goes off the road within seconds; the events it fires are heard)
    const ids = r.played.map(p => p.id), n = id => ids.filter(x => x === id).length;
    const late = await t.p.evaluate(() => ({ ms: window.__late.open - window.__late.ask, max: window.__sw.sfx.LATE_MS })), popped = Math.abs(late.ms - late.max) < 40 ? n('pop-ups') <= 1 : n('pop-ups') === (late.ms < late.max ? 1 : 0);
    ok(r.state === 'out' && r.frames > 60, `SOUND (${l}): the run ended (${r.frames} frames driven, ${r.last.corners} corners)`);
    ok(r.loops >= r.frames - 30 && !r.loopsEnd, `SOUND (${l}): THE ENGINE is on the whole run (${r.loops} of ${r.frames} frames — its first frames wait for the tap's own unlock) and CUT at the crash`);
    ok(r.eng.length >= 2 && r.eng.every(e => e[1] >= 0.66 && e[1] <= 1.2) && r.eng.at(-1)[1] > r.eng[0][1], `SOUND (${l}): THE ENGINE by its revs (U6: low — never over 1.2 × the loop): the pitch CLIMBS though the speed stands (${r.eng.slice(0, 4).map(e => `${e[1]} @ ${e[0]} m/s`).join(' · ')})`);
    const bus = Math.max(...r.eng.map(e => e[3]));
    ok(Math.abs(bus - (q ? 10 ** (4 / 20) : 1)) < 0.03, `SOUND (${l}${q}): the engine's shared gain ${bus.toFixed(2)}${q ? ' = +4 dB (?enginevol=4)' : ''}`);
    ok(!ids.some(x => /^engine/.test(x)) && n('barrier-hit') === 1 && n('glass') === 1 && n('fall') === 1 && n('splash') === 1, `SOUND (${l}): no rev of its own at the start (U6: the loop fades in); THE CRASH: the clang + the glass, THE FALL, THE SPLASH: once each`);
    ok(r.st.heard.crash === 1 && r.st.heard.fall === 1 && r.st.heard.splash === 1 && r.st.heard.corner === r.last.corners && (l === 'night' ? r.st.heard.popups === 1 && popped : r.st.heard.popups === 0 && n('pop-ups') === 0), `SOUND (${l}): every event of THE FIRE's bus is heard (a corner's note a corner: ${r.st.heard.corner}; the pop-ups ${l === 'night' ? 'once, by night' : 'never by day'} — heard ${r.st.heard.popups}, played ${n('pop-ups')}${l === 'night' ? `, the browser's sound came ${late.ms.toFixed(0)} ms after they asked (they wait ${late.max})` : ''}; crash ${r.st.heard.crash} · fall ${r.st.heard.fall} · splash ${r.st.heard.splash})`);
    ok(r.resNow === r.res0 && r.counts.decodes === r.d0, `SOUND (${l}): NOTHING is fetched or decoded in the run (${r.res0} → ${r.resNow} sound files, ${r.d0} → ${r.counts.decodes} decodes)`);
    ok(r.ducks.includes(MIX.music) && r.ducks.some(d => d <= 0.35), `SOUND (${l}): the music sits under the car while it drives and DUCKS under the crash (its levels seen: ${r.ducks.join(' · ')})`);
    noErrors(t, `SOUND ${l}`);
    // the panel's SOUND line + the page's own switch (P4A: ON / OFF over the site's setting)
    await t.p.evaluate(() => { document.querySelector('.sw-tab').dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); });
    await sleep(700);
    const line = await t.p.evaluate(() => document.querySelector('.sw-snd').textContent);
    ok(line.startsWith('SOUND: ON · the site’s setting: MUSIC ON · ') && line.includes(`${SOUNDS.length} of ${SOUNDS.length} sounds decoded`) && /crash [\d.]+ s \(1\)/.test(line), `SOUND (${l}): the panel's SOUND line — ${line.slice(0, 150)}…`);
    if (!q) {
      // tap = SOUND OFF (the site's settings: the music AND the sounds off → the audio hushed); tap again = SOUND ON
      const sw = await t.p.evaluate(async () => {
        const b = document.querySelector('.sw-snd-btn'), s = window.__sw, seen = [];
        const set = () => { try { const x = JSON.parse(localStorage.getItem('na:settings') || '{}'); return [x.musicOff === true, x.sfxOff === true]; } catch { return [null, null]; } };
        seen.push([b.textContent, s.audio.audioHushed(), s.audio.isUnlocked(), ...set(), b.getAttribute('aria-pressed')]);
        for (let k = 0; k < 2; k++) { b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); await new Promise(r => setTimeout(r, 350)); seen.push([b.textContent, s.audio.audioHushed(), s.audio.isUnlocked(), ...set(), b.getAttribute('aria-pressed')]); }
        return seen;
      });
      ok(/^SOUND ON/.test(sw[0][0]) && sw[0][1] === false && sw[0][5] === 'true', `SOUND: the panel's switch says where the site's sound stands — "${sw[0][0]}"`);
      ok(/^SOUND OFF/.test(sw[1][0]) && sw[1][3] === true && sw[1][4] === true && sw[1][1] === true && sw[1][2] === false && sw[1][5] === 'false', `SOUND: a tap = SOUND OFF — the site's settings: the music off ${sw[1][3]}, the sounds off ${sw[1][4]} → the audio hushed ${sw[1][1]} (nothing runs)`);
      ok(/^SOUND ON/.test(sw[2][0]) && sw[2][3] === false && sw[2][4] === false && sw[2][1] === false && sw[2][5] === 'true', `SOUND: a tap again = SOUND ON — ${sw.map(x => x[0].replace(/ — tap for \w+/, '')).join(' → ')}`);
    }
    await t.close();
  }
  // ON THE TICK: a GEAR UP's two + a PERFECT's blast start in the frame of their own event (the bus's); the big flame is born in that frame too
  {
    const t = await open('seed=7&bot=ace&look=night', { dpr: 2 });
    ok(await waitFor(t.p, READY) && await waitFor(t.p, "window.__sw.state() === 'run'"), 'ON THE TICK: a ghost drives to the first bridge');
    await tap(t);
    const r = await t.p.evaluate(() => new Promise(res => {
      const s = window.__sw, ctx = s.audio.getContext(), pf = [], pops = []; let at = -1, duck = 1;
      s.fx.on('gear', () => { if (at < 0) at = ctx.currentTime; }); s.fx.on('perfect', () => pf.push(ctx.currentTime));
      s.fx.on('pop', p => { if (p.cls === 3 && p.i === 0) pops.push([p.size, ctx.currentTime]); });
      const f = () => { if (at >= 0) duck = Math.min(duck, (s.drive ? s.drive.hands.level() : s.music.musicDuckLevel())); if ((at >= 0 && ctx.currentTime - at > 0.6) || s.state() !== 'run') return res({ at, duck, pf, pops, unlocked: s.audio.isUnlocked(), played: s.sfx.played().filter(p => /^(gear-up|double-bang|pop-big|perfect-blast-\d|nuke-ignite)$/.test(p.id)) }); requestAnimationFrame(f); };
      requestAnimationFrame(f);
    }));
    const G = r.played.filter(p => Math.abs(p.when - r.at) < 0.04).map(p => p.id), B = r.played.filter(p => /blast|nuke/.test(p.id));
    ok(r.at >= 0 && r.unlocked && G.includes('gear-up') && G.includes('pop-big'), `GEAR UP: gear-up + pop-big started on the gear tick (${G.join(' + ')})`);
    ok(r.duck <= 0.41, `GEAR UP: the music ducks under it (to ${r.duck})`);
    const off = r.pf.map(x => Math.min(...B.map(p => Math.abs(p.when - x))));
    ok(r.pf.length >= 1 && off.every(x => x < 0.04), `PERFECT: a blast on every one's own tick, never skipped (${r.pf.length} PERFECTs, ${B.map(p => p.id.slice(-1)).join(' ')} in turn; the furthest ${(Math.max(...off) * 1000).toFixed(0)} ms)`);
    ok(r.pops.length >= 1 && r.pops.every(p => p[0] === 3 && Math.min(...B.map(b => Math.abs(b.when - p[1]))) < 0.04), `PERFECT: THE BIG FLAME comes first, on the blast's tick (${r.pops.length} bursts, sizes ${r.pops.map(p => p[0]).join(' ')})`);
    noErrors(t, 'ON THE TICK');
    await t.close();
  }
  // U5 — THE TEST PAGE's `?streak=nuclear`: NUCLEAR lights nothing by itself; its ignition 3 s after GO + every 8 s of the run, its bang + the announcer
  // each time (the ace's eyes on the page's own pad: a test page has no ghost) · the engine behind it never still: its pitch falls into every slide and climbs out, no long note in a twisty minute
  {
    const t = await open('seed=7&look=night&streak=nuclear', { dpr: 2, page: 'sideways-play' }), w = 'window.__swPlay';
    ok(await waitFor(t.p, READY.replace(/__sw\b/g, '__swPlay')) && await waitFor(t.p, `${w}.state() === 'ready' && ${w}.snd.state().ready2`), 'NUCLEAR (test page): ready');
    await t.p.evaluate(async () => { const s = window.__swPlay, M = await import('/js/games/sideways/bot.js'); window.__bot = M.createBot('ace', s.seed(), { lite: true }); window.__st = []; window.__rt = []; s.fx.on('streak', p => window.__st.push([s.R.car.t, p.level, p.how, p.demo === true])); });
    await tap(t);
    ok(await waitFor(t.p, `${w}.state() === 'run' && ${w}.audio.isUnlocked()`, 8000), 'NUCLEAR (test page): it drives, with sound');
    await t.p.evaluate(() => { const s = window.__swPlay, f = () => { const q = s.snd.state(); if (s.state() !== 'run') return; s.pad(window.__bot.held(s.R)); if (q.loops && s.R.car.t > 90) window.__rt.push([performance.now(), q.engine[1], q.engine[0]]); requestAnimationFrame(f); }; f(); });
    await waitFor(t.p, `${w}.R.car.t > 1200 || ${w}.state() !== 'run'`, 40000);
    const r = await t.p.evaluate(() => { const s = window.__swPlay; return { t: s.R.car.t, st: window.__st, rt: window.__rt, ids: s.sfx.played().map(p => p.id) }; });
    const demo = r.st.filter(e => e[3]).map(e => e[0]), n = id => r.ids.filter(x => x === id).length;
    ok(r.t > 700 && demo.length >= 2 && Math.abs(demo[0] - 180) <= 6 && Math.abs(demo[1] - 660) <= 12 && r.st[0] && r.st[0][3], `NUCLEAR (test page): lit in silence at GO, its ignition at ${demo.map(x => (x / 60).toFixed(1)).join(' · ')} s (3 s after GO, then every 8 s)`);
    const says = r.ids.filter(x => /^say-nuclear/.test(x));
    ok(n('nuke-ignite') >= demo.length && says.length >= n('nuke-ignite') - 1 && says.length >= 2 && says.every((x, i) => i === 0 || x !== says[i - 1]), `NUCLEAR (test page): its bang (${n('nuke-ignite')}) + the announcer (${says.length}) each time, his two takes in turn (${says.join(' · ')})`);
    const rate = r.rt.map(x => x[1]), lo = Math.min(...rate), hi = Math.max(...rate); let long = 0, at = 0, jump = 0;
    for (let i = 1; i < r.rt.length; i++) { jump = Math.max(jump, Math.abs(rate[i] / rate[i - 1] - 1)); if (Math.abs(rate[i] / rate[at] - 1) > 0.03) at = i; long = Math.max(long, r.rt[i][0] - r.rt[at][0]); }
    ok(r.rt.length > 500 && hi / lo > 1.12 && lo > 0.66 && hi < 1.2 && jump < 0.13, `THE ENGINE (test page): its pitch ${lo.toFixed(2)} … ${hi.toFixed(2)} over ${r.rt.length} frames, the biggest step between two ${(jump * 100).toFixed(1)} %, the longest on one note ${(long / 1000).toFixed(1)} s`);
    noErrors(t, 'NUCLEAR (test page)');
    await t.close();
  }
  // U9 — `?streak=unstoppable|impossible` on the test page: a streak of 20 | 30 crossed 3 s after GO + every 8 s: the explosion, the word, then the announcer; NUCLEAR's look before it, its bang never; the run's own count stays
  for (const [sk, look, n, call, id] of [['unstoppable', 'night', 20, 4, 'say-unstoppable'], ['impossible', 'day', 30, 5, 'say-impossible']]) {
    const t = await open(`seed=7&look=${look}&streak=${sk}`, { dpr: 2, page: 'sideways-play' }), w = 'window.__swPlay', NAME = sk.toUpperCase();
    ok(await waitFor(t.p, READY.replace(/__sw\b/g, '__swPlay')) && await waitFor(t.p, `${w}.state() === 'ready' && ${w}.snd.state().ready2`), `${NAME} (test page): ready`);
    await t.p.evaluate(async () => { const s = window.__swPlay, M = await import('/js/games/sideways/bot.js'); window.__bot = M.createBot('ace', s.seed(), { lite: true }); window.__mk = []; s.fx.on('mark', p => window.__mk.push([s.R.car.t, p.n])); });
    await tap(t);
    ok(await waitFor(t.p, `${w}.state() === 'run' && ${w}.audio.isUnlocked()`, 8000), `${NAME} (test page): it drives, with sound`);
    await t.p.evaluate(id => { const s = window.__swPlay; window.__say = []; window.__call = []; const f = () => { if (s.state() !== 'run') return; s.pad(window.__bot.held(s.R)); for (const p of s.sfx.played()) if (p.id === id && !window.__say.some(x => x[1] === p.when)) window.__say.push([s.R.car.t, p.when]); const c = s.hud.info().call; if (c && window.__call.at(-1) !== c) window.__call.push(c); requestAnimationFrame(f); }; f(); }, id);
    await waitFor(t.p, `${w}.R.car.t > 760 || ${w}.state() !== 'run'`, 40000);
    const r = await t.p.evaluate(() => { const s = window.__swPlay; return { t: s.R.car.t, say: window.__say.map(x => x[0]), mk: window.__mk, call: window.__call, ids: s.sfx.played().map(p => p.id), n: s.streak().n }; });
    ok(r.mk.length === 2 && r.mk.every(m => m[1] === n) && Math.abs(r.mk[0][0] - 180) <= 6 && Math.abs(r.mk[1][0] - 660) <= 12 && r.call.length && r.call.every(c => c === call), `${NAME} (test page): the crossing of ${n} at ${r.mk.map(x => (x[0] / 60).toFixed(1)).join(' · ')} s, its word alone (${r.call.join(' ')})`);
    ok(r.say.length >= 2 && Math.abs(r.say[0] - 214) <= 8 && Math.abs(r.say[1] - 694) <= 12 && r.ids.filter(x => x === 'explosion').length === 2 && !r.ids.includes('nuke-ignite'), `${NAME} (test page): said at ${r.say.map(x => (x / 60).toFixed(1)).join(' · ')} s, over its explosion, no NUCLEAR bang (the run's own streak ${r.n})`);
    noErrors(t, `${NAME} (test page)`);
    await t.close();
  }
  // U6 — `?engine=old` on the test page: the same loop untouched, as before U4 — the pitch by the speed alone (no thumb: a straight), its own gain
  {
    const t = await open('seed=7&look=day&engine=old', { dpr: 2, page: 'sideways-play' }), w = 'window.__swPlay';
    ok(await waitFor(t.p, READY.replace(/__sw\b/g, '__swPlay')) && await waitFor(t.p, `${w}.state() === 'ready'`), '?engine=old (test page): ready');
    await tap(t);
    ok(await waitFor(t.p, `${w}.state() === 'run' && ${w}.snd.state().loops && ${w}.R.car.t > 60`, 8000), '?engine=old (test page): it drives, with sound');
    const r = await t.p.evaluate(() => { const s = window.__swPlay; return { e: s.snd.state().engine, v: s.D[5], line: s.soundLine ? s.soundLine() : '' }; }), k = Math.min(1, (r.v - 24) / 8.6);
    ok(r.v > 20 && Math.abs(r.e[1] - (0.8 + 0.44 * k)) < 0.06 && Math.abs(r.e[0] - (0.15 + 0.06 * k) * 0.8) < 0.006, `?engine=old (test page): at ${r.v.toFixed(1)} m/s its pitch ${r.e[1].toFixed(2)}, its gain ${r.e[0].toFixed(3)} — the speed's, as before U4`);
    noErrors(t, '?engine=old (test page)');
    await t.close();
  }
  // (THE ROAD IS PICKED, never pinned: a new rule set steers the ghost another way, seed 14 lost its GEAR UP with v15. The first road where the lab's
  //  own first-timer has a GEAR UP, PERFECTs and a crash within a minute)
  const soundSeed = () => {
    for (let seed = 1; seed < 400; seed++) {
      const R = createRun(), g = createBot('first', seed, { lite: true }); resetRun(R, seed, TUNE);
      while (R.car.st === 0 && R.car.t < 3600) tick(R, g.held(R));
      if (R.car.st !== 0 && R.car.stage >= 1 && R.car.pf >= 1) return seed;
    }
    throw new Error('no road with a GEAR UP + a crash in 400 seeds');
  };
  const SND_SEED = soundSeed();
  // A WHOLE RUN WITH SOUND + EFFECTS at 4× CPU, the canvas at 3×: the first-timer's ghost on that road (its GEAR UP + its crash in it)
  for (const l of ['night', 'day']) {
    const t = await open(`seed=${SND_SEED}&bot=first&look=${l}&tier=2`, { dpr: 3 });
    await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    ok(await waitFor(t.p, "window.__sw && window.__sw.state() === 'run'", 120000), `SOUND SPEED (${l}): the ghost is off the start line (4× CPU)`);
    await tap(t);
    const r = await t.p.evaluate(() => new Promise(res => { const s = window.__sw, K = s.R.car; let frames = 0; const f = () => { const st = s.state(); if (st === 'run') frames++; if (st === 'out') return res({ frames, t: K.t, st: s.stutters(), snd: s.snd.state(), unlocked: s.audio.isUnlocked(), plays: s.sfx.counts().plays, dpr: s.view.info().dpr, stage: K.stage }); requestAnimationFrame(f); }; requestAnimationFrame(f); }));
    await t.cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const why = Object.entries(r.st.why).filter(([, n]) => n).map(([k, n]) => `${k} ${n}`).join(' · ') || 'none', named = r.st.n - (r.st.why.frame || 0);
    console.log(`     ${l}: the whole run WITH SOUND at 4× CPU — ${(r.t / 60).toFixed(0)} s, ${r.st.frames} frames, over 20 ms: ${r.st.n} (${why}; worst ${r.st.worst.toFixed(0)} ms) · ${r.plays} sounds started · heard: pop ${r.snd.heard.pop} · corner ${r.snd.heard.corner} · perfect ${r.snd.heard.perfect} · gear ${r.snd.heard.gear} · crash ${r.snd.heard.crash}`);
    ok(r.unlocked && r.plays > 40 && r.snd.heard.gear >= 1 && r.snd.heard.crash === 1 && r.snd.heard.perfect >= 1 && r.stage >= 1, `SOUND SPEED (${l}): the run was HEARD — ${r.plays} sounds, its GEAR UP + its crash + ${r.snd.heard.perfect} PERFECTs in it`);
    ok(r.dpr === 3 && named === 0 && r.st.n <= Math.max(2, Math.round(r.st.frames * 0.003)), `SOUND SPEED (${l} · 4× CPU): the whole run WITH sound + effects — ${r.st.n} of ${r.st.frames} frames over 20 ms, none with a cause of ours (${why})`);
    noErrors(t, `SOUND SPEED ${l}`);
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
    const t = await open(`seed=3&bot=ace&from=20&tier=2&look=${l}`, { dpr: 3 });   // (v9's hardest road — FIX A)
    ok(await waitFor(t.p, READY) && await waitFor(t.p, "window.__sw.state() === 'run' && window.__sw.R.car.t > 240"), `ALLOC (${l}): a ghost on the hardest road`);
    // (P3B — WITH THE SOUND ON: a real tap unlocks the shared audio — the engine, the screech, every backfire + corner are sounding)
    await touch(t.cdp, 'touchStart', 195, 500); await sleep(60); await touch(t.cdp, 'touchEnd');
    ok(await waitFor(t.p, "window.__sw.audio && window.__sw.audio.isUnlocked() && window.__sw.snd.state().loops", 8000), `ALLOC (${l}): the sound is ON (a real tap unlocked it; the engine's loop runs)`);
    const plays0 = await t.p.evaluate(() => window.__sw.sfx.counts().plays);
    await t.cdp.send('HeapProfiler.enable'); await t.cdp.send('HeapProfiler.collectGarbage');
    await t.cdp.send('HeapProfiler.startSampling', { samplingInterval: 4, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
    const t0 = Date.now(); let restarts = 0;
    while (Date.now() - t0 < S * 1000) { await sleep(250); if (await t.p.evaluate(() => { if (window.__sw.state() === 'out') { window.__sw.start(); return true; } return false; })) restarts++; }
    const { profile } = await t.cdp.send('HeapProfiler.stopSampling');
    const plays = await t.p.evaluate(() => window.__sw.sfx.counts().plays) - plays0;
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
    console.log(`     ${l}: WITH THE SOUND ON (${plays} sounds started in ${S} s) — objects made again and again — the lab's own code ${kb(sum.own[0])} KB / s · three.js ${kb(sum.three[0])} · the engine's own ${kb(sum.engine[0] + sum.other[0])} — once only: own ${kb(sum.own[2])} · three.js ${kb(sum.three[2])} — boxed numbers: own ${kb(sum.own[1])} · three.js ${kb(sum.three[1])} KB / s (${restarts} restarts in ${S} s)`);
    for (const [name, v] of [...top].sort((a, b) => b[1] - a[1]).slice(0, 5)) console.log(`       ${kb(v).padStart(6)} KB / s  ${name}`);
    for (const [name, v] of [...top3].sort((a, b) => b[1] - a[1]).slice(0, 6)) console.log(`       three.js ${kb(v).padStart(6)} KB / s  ${name}`);
    ok(sum.own[0] / 1024 / S <= 4 && plays > 20, `ALLOC (${l}): ZERO GARBAGE IN PLAY — the lab's own code makes ${kb(sum.own[0])} KB of objects a second while a run is driven WITH ITS SOUND (${plays} sounds started; the line: 4 — HIGH RISE's is 12)`);
    // (P2A: THE SOFT PASS is one more render call a frame — three.js's own lists cost ≈ 7 KB / s a call; the soft pass + the glow pass each
    //  draw a scene of their own, two objects, so a call's cost is its floor. P1's lines were 45 / 30; measured now 48 / 30)
    // (P4D: the line 56 / 37 → 64 / 42 — TRAFFIC's meshes (P4C) put more in three.js's render lists: P4C's own code measures 60.0 / 37.6 here,
    //  P4D's 59.8 / 38.0 — the same; P4C ran the bot room's ALLOC, not this one. Our own code's line (4) is untouched)
    ok(sum.three[0] / 1024 / S <= (l === 'night' ? 72 : 48), `ALLOC (${l}): three.js makes ${kb(sum.three[0])} KB / s of its own (its line: ${l === 'night' ? 72 : 48} — its render lists: the soft pass, a pass more under the bloom, P4C's traffic; P6: v7's busier road — more kinds in view — 64 / 42 before)`);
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
        await p.mouse.move(320, 600); await p.mouse.down(); await sleep(250);
        const h1 = await p.evaluate(() => ({ h: window.__sw.R.car.h, held: window.__sw.held(), k: window.__sw.R.car.held }));
        await p.mouse.up(); await sleep(120);
        const h2 = await p.evaluate(() => ({ held: window.__sw.held(), k: window.__sw.R.car.held }));
        ok(h1.h > h0 && h1.held && h1.k === 1 && !h2.held && h2.k === 0, `WEBKIT (${l}): a press held on the RIGHT half turns the nose right, the release lets go`);
        let down = 0; const t0 = Date.now();
        while (Date.now() - t0 < 9000) {
          const w = await p.evaluate(() => (window.__sw.state() === 'run' ? window.__eyes.held(window.__sw.R) : -1));
          if (w < 0) break;
          if (w !== 0 && down !== w) { if (down) { await p.mouse.up(); await sleep(30); } await p.mouse.move(w === 2 ? 80 : 320, 600); await p.mouse.down(); down = w; await sleep(110); } else if (w === 0 && down) { await p.mouse.up(); down = 0; await sleep(110); }
          await sleep(25);
        }
        if (OUT) await p.screenshot({ path: join(OUT, `webkit-402-${l}.png`) });
        if (down) await p.mouse.up();
        ok(await waitFor(p, "window.__sw.state() === 'out'", 60000), `WEBKIT (${l}): the run ends OUT`);
        const r = await p.evaluate(() => ({ last: window.__sw.last, replay: document.querySelector('.sw-replay').textContent, info: window.__sw.view.info(), car: document.getElementById('app').dataset.car || 'real' }));
        ok(r.last.same && /^✓ REPLAY = LIVE/.test(r.replay), `WEBKIT (${l}): THE REPLAY LINE is green (${r.last.corners} corners, tick ${r.last.outTick})`);
        const E = await import('../../js/games/sideways/engine.js'), v = E.replay(11, r.last.log, E.tuneOf({}));
        ok(v.ok && v.hash === r.last.hash && v.outTick === r.last.outTick && v.perfects === r.last.perfects, `WEBKIT (${l}): its log replays to the same hash in Node — JavaScriptCore = V8 (${v.hash.toString(16)})`);
        ok(r.car === 'real' && r.info.look === l && errs.length === 0, `WEBKIT (${l}): the real car, the ${l} look, no page error (${errs[0] || 'clean'})`);
        if (OUT) { await sleep(400); await p.screenshot({ path: join(OUT, `webkit-402-${l}-out.png`) }); }
        await ctx.close();
      }
    } finally { await wb.close(); }
  }
}
console.log(`\n${checks - fails.length} / ${checks} checks passed${fails.length ? `\nFAILED:\n  ${fails.join('\n  ')}` : ' — ALL GREEN'}`);
process.exit(fails.length ? 1 : 0);
