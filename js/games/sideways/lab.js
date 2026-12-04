// SIDEWAYS — THE FEEL LAB (P1 — /sideways-lab; docs/sideways.md "THE LAB"): OPEN, unlisted (noindex, linked from nowhere), ZERO SERVER
// WRITES — no Firebase, no /api: the run lives on this phone and is gone with the tab (the best score: this browser's localStorage).
// Fun on the iPhone in five minutes, or nothing else gets built.
//   THE INPUT   hold ANYWHERE. pointerdown sets held, up / cancel / leave clear it; the press counts at the NEXT tick, and the car is DRAWN
//               turning in the next frame: the picture = the latest tick + the part of the next tick that has already passed, played with
//               the thumb AS IT IS NOW (the engine's own step on a spare car — a look ahead, never a delay). Only the camera is smoothed.
//   THE HUD     CORNERS (big, top) · OUT → the score + TAP TO DRIVE AGAIN (the one pink tube).
//   THE PANEL   (the LAB tab, a corner — closed by default) THE FEEL METER: fps, frame time p95 / p99, spikes over 20 ms, PRESS → DRAWN
//               (frames + ms, p50 / p95 — the page's own stopwatch, LIGHTS OUT P7's way: the press heard → the frame that drew the turn was
//               handed to the GPU; + the same from the touch event's own stamp) · the seed · the switches · THE REPLAY LINE after every run (replay(seed, log) = the live run).
//   SWITCHES    ?seed=N · ?look=day|night · ?car=box · ?paint=<hex> · ?turn=N · ?grip=N · ?assist=N · ?speed=<percent> · ?from=<metres> ·
//               ?bot=ace|sharp|decent|casual|rookie (a ghost drives — the tests' + the speed check's driver) · ?panel=1 · ?dpr=N · ?aa=0|1
import { h } from '../../ui/dom.js';
import { tubeButton } from '../../ui/components.js';
import { createRun, resetRun, tick, step, copyCar, createCar, replay, resultOf, logOf, tuneOf, ST_RUN } from './engine.js';
import { createBot, SKILLS } from './bot.js';
import { createView, DRAWN } from './view.js';
import { loadCar, boxCar } from './car.js';
import { FP, A16, TICK_HZ, START_AT } from './tuning.js';
import { currentLook, resolveLook, sunUpNow, LOOK_EVENT } from '../kit/look.js';

const TICK_MS = 1000 / TICK_HZ, RAD_A = Math.PI * 2 / A16;
const q = new URLSearchParams(location.search);
const int = (k, d) => { const v = q.get(k); return v != null && /^\d{1,6}$/.test(v) ? Number(v) : d; };
const app = document.getElementById('app');

// ---- the switches (whole numbers only; anything else = the table's)
const over = {};
for (const [k, key] of [['turn', 'turn'], ['grip', 'grip'], ['assist', 'assist'], ['speed', 'speedPct'], ['from', 'from']]) { const v = int(k, -1); if (v >= 0) over[key] = v; }
const T = tuneOf(over);
const fixedSeed = q.get('seed') != null && /^\d{1,9}$/.test(q.get('seed'));
let seed = fixedSeed ? Number(q.get('seed')) : 1 + Math.floor(Math.random() * 99999);   // (the lab picks a road — never the engine)
const forcedLook = q.get('look') === 'day' || q.get('look') === 'night' ? q.get('look') : '';
const botName = SKILLS[q.get('bot')] ? q.get('bot') : '';
const paint = /^[0-9a-f]{6}$/i.test(q.get('paint') || '') ? `#${q.get('paint')}` : '#ff2fa0';

// ---- the page
const canvas = h('canvas.sw-canvas');
const numEl = h('b.sw-num', '0'), bestEl = h('span.sw-best', '');
const hud = h('div.sw-hud', h('div.sw-corners', numEl, h('span.sw-cap', 'CORNERS')));
const hint = h('div.sw-hint', h('b', 'HOLD TO DRIFT'), h('span', 'release to straighten'), h('em.sw-go', 'TAP TO DRIVE'), bestEl);
const outNum = h('b.sw-out-num', '0'), outSub = h('span.sw-out-sub', '');
const again = tubeButton('TAP TO DRIVE AGAIN', { kind: 'main', block: true, cls: 'sw-again' });
const outCard = h('div.sw-out', { hidden: true }, h('h2.sw-out-h', 'OUT'), outNum, h('span.sw-out-cap', 'CORNERS CLEARED'), outSub, again);
const tab = h('button.sw-tab', { type: 'button', 'aria-expanded': 'false', 'aria-controls': 'sw-panel' }, h('span', 'LAB'));
const mFps = h('p.sw-line'), mPress = h('p.sw-line'), mGpu = h('p.sw-line'), mSeed = h('p.sw-line'), mReplay = h('p.sw-line.sw-replay', 'THE REPLAY LINE: after a run');
// a switch = a link to this page with one thing changed; the one that is ON now says so (a mark + its frame — never the colour alone)
const link = (label, params) => {
  const u = new URLSearchParams(location.search);
  let on = true;
  for (const [k, v] of Object.entries(params)) { if ((q.get(k) ?? null) !== (v == null ? null : String(v))) on = false; if (v == null) u.delete(k); else u.set(k, v); }
  u.set('panel', '1');
  return h(`a.sw-sw${on ? '.is-on' : ''}`, { href: `?${u}`, 'aria-current': on ? 'true' : null }, on ? `● ${label}` : label);
};
const switches = h('div.sw-sws',
  h('span.sw-sw-h', 'LOOK'), link('auto', { look: null }), link('day', { look: 'day' }), link('night', { look: 'night' }),
  h('span.sw-sw-h', 'CAR'), link('real', { car: null }), link('box', { car: 'box' }),
  h('span.sw-sw-h', 'PAINT'), link('pink', { paint: null }), link('cyan', { paint: '19e3ff' }), link('gold', { paint: 'ffc233' }), link('white', { paint: 'f4f1ea' }),
  h('span.sw-sw-h', `TURN ${T.turn}`), link('slower', { turn: Math.round(T.turn * 0.85) }), link('table', { turn: null }), link('faster', { turn: Math.round(T.turn * 1.15) }),
  h('span.sw-sw-h', `GRIP ${T.grip}`), link('looser', { grip: Math.max(4, T.grip - 3) }), link('table', { grip: null }), link('tighter', { grip: T.grip + 4 }),
  h('span.sw-sw-h', `STRAIGHTEN ${T.assist ? 'ON' : 'OFF'}`), link('on', { assist: null }), link('off', { assist: 0 }),
  h('span.sw-sw-h', `SPEED ${T.speedPct} %`), link('85', { speed: 85 }), link('100', { speed: null }), link('115', { speed: 115 }),
  h('span.sw-sw-h', `FROM ${T.from} m`), link('the start', { from: null }), link('1 km', { from: 1000 }), link('3.7 km', { from: 3700 }), link('7 km', { from: 7000 }),
  h('span.sw-sw-h', 'SEED'), link('a new road each run', { seed: null }), link('keep this road', { seed: String(seed) }),
);
// THE CAR's CREDIT, on the page that serves the car (CC BY: the attribution goes where the work goes — assets/…/CREDITS.md is the repo's copy,
// and a .md never ships: .vercelignore)
const ext = (href, label) => h('a.sw-ext', { href, target: '_blank', rel: 'noopener noreferrer' }, label);
const credit = h('p.sw-credit', 'THE CAR: ', ext('https://poly.pizza/m/7tPSW5UYD20', '“80s Car” by Nick Ladd'), ', licensed under ', ext('https://creativecommons.org/licenses/by/3.0/', 'CC BY 3.0'), ', via Poly Pizza — recoloured, scaled, its lamps lit.');
const panel = h('div.sw-panel', { id: 'sw-panel', hidden: true }, h('h3.sw-panel-h', 'THE FEEL METER'), mFps, mPress, mGpu, mSeed, mReplay, switches, credit);
const stage = h('div.sw-stage', canvas);
app.replaceChildren(stage, hud, hint, outCard, tab, panel);

// ---- the run
const R = createRun(), K = R.car, S = createCar();
const D = new Float64Array(DRAWN.n), X = DRAWN.x, Y = DRAWN.y, H = DRAWN.h, V = DRAWN.v;   // the drawn car (the view's input — ONE typed record, for ever)
D[DRAWN.idx] = START_AT;
let state = 'ready', armed = false, downs = 0, keyDown = false, frameNo = 0, shown = -1;
// (ZERO GARBAGE IN PLAY: the clocks are floats that change every frame — in a typed array, never a variable a closure holds: that is a new
//  box on the heap a write)  N: [0] the tick time owed · [1] the last frame's time · [2] the picture's clock, s · [3] when the car was out · [4] the panel's last paint
const N = new Float64Array(5), ACC = 0, LAST = 1, CLOCK = 2, OUT_AT = 3, PANEL_AT = 4;
let bot = null, view = null, raf = 0, best = 0;
try { best = Number(localStorage.getItem('sw:lab:best')) || 0; } catch { /* private mode */ }
// the crash's coast (a picture only: the engine stopped at the tick the car was out)
const coast = { x: 0, y: 0, h: 0, v: 0, vx: 0, vy: 0, spin: 0 };

// ---- THE FEEL METER (buffers made once)
const FR = 600, ft = new Float32Array(FR), sorted = new Float32Array(FR), PR = 64, prMs = new Float32Array(PR), prEv = new Float32Array(PR), prFr = new Float32Array(PR), prSort = new Float32Array(PR);
const meter = { n: 0, spikes: 0, runSpikes: 0, pn: 0, pressAt: 0, pressEv: 0, pressFrame: 0, pending: false, fps: 0, p95: 0, p99: 0, pressP50: 0, pressP95: 0, evP50: 0, evP95: 0, frP50: 0, frP95: 0 };
function pctOf(src, n, into, p) { if (!n) return 0; for (let i = 0; i < n; i++) into[i] = src[i]; const a = into.subarray(0, n); a.sort(); return a[Math.min(n - 1, Math.floor(n * p))]; }
function readMeter() {
  const n = Math.min(meter.n, FR);
  let sum = 0; for (let i = 0; i < n; i++) sum += ft[i];
  meter.fps = sum ? 1000 * n / sum : 0; meter.p95 = pctOf(ft, n, sorted, 0.95); meter.p99 = pctOf(ft, n, sorted, 0.99);
  const pn = Math.min(meter.pn, PR);
  meter.pressP50 = pctOf(prMs, pn, prSort, 0.5); meter.pressP95 = pctOf(prMs, pn, prSort, 0.95); meter.evP50 = pctOf(prEv, pn, prSort, 0.5); meter.evP95 = pctOf(prEv, pn, prSort, 0.95); meter.frP50 = pctOf(prFr, pn, prSort, 0.5); meter.frP95 = pctOf(prFr, pn, prSort, 0.95);
  return meter;
}
function paintPanel() {
  const m = readMeter(), i = view ? view.info() : null;
  mFps.textContent = `fps ${m.fps.toFixed(1)} · frame p95 ${m.p95.toFixed(1)} · p99 ${m.p99.toFixed(1)} ms · over 20 ms: ${m.runSpikes} this run`;
  mPress.textContent = m.pn ? `PRESS → DRAWN  p50 ${m.frP50} fr / ${m.pressP50.toFixed(0)} ms · p95 ${m.frP95} fr / ${m.pressP95.toFixed(0)} ms (${Math.min(m.pn, PR)} presses) · from the touch's own stamp: p50 ${m.evP50.toFixed(0)} · p95 ${m.evP95.toFixed(0)} ms` : 'PRESS → DRAWN  (hold to drift: it is timed)';
  if (i) mGpu.textContent = `${i.calls} draw calls · ${(i.tris / 1000).toFixed(1)}k triangles · ${i.w} × ${i.h} @${i.dpr} · ${i.look}${q.get('car') === 'box' ? ' · box car' : ''}`;
  mSeed.textContent = `seed ${seed}${fixedSeed ? ' (?seed=)' : ''} · turn ${T.turn} · grip ${T.grip} · straighten ${T.assist} · speed ${T.speedPct} %${T.from ? ` · from ${T.from} m` : ''}${botName ? ` · bot: ${botName}` : ''}`;
}

function begin() {
  resetRun(R, seed, T);
  bot = botName ? createBot(botName, seed) : null;
  N[ACC] = 0; shown = -1; meter.runSpikes = 0; meter.pending = false;
  if (view) view.reset(R.course);
  D[DRAWN.out] = 0;
}
function start() {
  if (state === 'out') { if (!fixedSeed) seed++; begin(); }
  state = 'run'; armed = false; N[LAST] = 0; meter.n = 0;      // (the meter's frames are THIS run's: never the page's first second)
  hint.hidden = true; outCard.hidden = true; app.dataset.state = 'run';
}
function onOut() {
  state = 'out'; N[OUT_AT] = performance.now();
  const r = resultOf(R), log = logOf(R), v = replay(seed, log, T);
  const same = v.ok && v.corners === r.corners && v.outTick === r.outTick && v.hash === r.hash && v.distance === r.distance;
  // (COLOUR-BLIND: the words + the mark say it, the colour only agrees)
  mReplay.textContent = same
    ? `✓ REPLAY = LIVE — seed ${seed}: ${r.corners} corners · ${r.distance} m · out at tick ${r.outTick} · ${log.length} flips · hash ${r.hash.toString(16)}`
    : `✕ REPLAY ≠ LIVE — seed ${seed}: live ${r.corners} / ${r.outTick} / ${r.hash.toString(16)} · replay ${v.ok ? `${v.corners} / ${v.outTick} / ${v.hash.toString(16)}` : `refused (${v.why})`}`;
  mReplay.classList.toggle('is-same', same); mReplay.classList.toggle('is-diff', !same);
  if (!same) { panel.hidden = false; tab.setAttribute('aria-expanded', 'true'); }
  if (r.corners > best) { best = r.corners; try { localStorage.setItem('sw:lab:best', String(best)); } catch { /* private mode */ } }
  outNum.textContent = String(r.corners);
  outSub.textContent = `${(r.outTick / TICK_HZ).toFixed(1)} s · ${r.distance} m · best ${best}`;
  outCard.hidden = false; app.dataset.state = 'out';
  // the coast: the car carries on off the deck's line for a moment, spinning out
  const sp = K.spd / FP * TICK_HZ;
  coast.x = D[X]; coast.y = D[Y]; coast.h = D[H]; coast.v = D[V]; coast.vx = Math.sin(D[V]) * sp; coast.vy = Math.cos(D[V]) * sp; coast.spin = (D[H] - D[V]) * 3 + K.outSide * 0.6;
  if (view) view.bump();
  window.__sw.last = { seed, ...r, log, same };
}

// ---- THE INPUT: hold anywhere
const held = () => armed && (downs > 0 || keyDown);
function press(e) {
  if (state === 'ready') { start(); return; }
  if (state === 'out') { if (performance.now() - N[OUT_AT] > 450) start(); return; }
  if (!armed) armed = true;
  if (!meter.pending && !bot) {
    // PRESS → DRAWN: two stopwatches — from the moment the page HEARD the press (what the page can answer for), and from the press
    // EVENT's own stamp (the browser's time of the touch: it adds the browser's own queue — a phone's is short, a headless test's is long)
    const now = performance.now(), ts = e && e.timeStamp > 0 && e.timeStamp <= now && now - e.timeStamp < 250 ? e.timeStamp : now;
    meter.pending = true; meter.pressAt = now; meter.pressEv = ts; meter.pressFrame = frameNo;
  }
}
stage.addEventListener('pointerdown', e => { e.preventDefault(); downs++; press(e); try { stage.setPointerCapture(e.pointerId); } catch { /* an old pointer */ } }, { passive: false });
const lift = e => { e.preventDefault(); if (downs > 0) downs--; if (downs === 0 && state === 'run') armed = true; };
stage.addEventListener('pointerup', lift, { passive: false });
stage.addEventListener('pointercancel', lift, { passive: false });
stage.addEventListener('lostpointercapture', () => { /* (up / cancel already counted it) */ });
// iOS: no long-press callout, no magnifier, no scroll, no double-tap zoom — the touch is the game's (the CSS says the same)
for (const ev of ['touchstart', 'touchmove', 'touchend', 'contextmenu', 'selectstart', 'dblclick', 'gesturestart']) stage.addEventListener(ev, e => e.preventDefault(), { passive: false });
window.addEventListener('blur', () => { downs = 0; keyDown = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden) { downs = 0; keyDown = false; N[LAST] = 0; } });
// a keyboard too (desktop comes free): any of space / the arrows / enter holds
const KEYS = new Set([' ', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);
window.addEventListener('keydown', e => { if (!KEYS.has(e.key) || e.repeat) return; e.preventDefault(); if (!keyDown) { keyDown = true; press(e); } });
window.addEventListener('keyup', e => { if (!KEYS.has(e.key)) return; keyDown = false; if (state === 'run') armed = true; });
// the out card's tube + the LAB tab act on their own press + lift (the stage under them never hears it)
again.addEventListener('pointerdown', e => { e.stopPropagation(); });
again.addEventListener('pointerup', e => { e.stopPropagation(); if (state === 'out' && performance.now() - N[OUT_AT] > 450) start(); });
const toggle = open => { panel.hidden = !open; tab.setAttribute('aria-expanded', String(open)); if (open) paintPanel(); };
tab.addEventListener('pointerdown', e => e.stopPropagation());
tab.addEventListener('pointerup', e => { e.stopPropagation(); toggle(panel.hidden); });
tab.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); e.preventDefault(); toggle(panel.hidden); } });
panel.addEventListener('pointerdown', e => e.stopPropagation());

// ---- THE LOOK: the phone's GAME LOOK, live (`?look=` forces one)
let sunUp = true;
function paintLook() {
  const l = forcedLook || resolveLook(currentLook(), sunUp);
  document.body.dataset.look = l;
  if (view) view.setLook(l);
}
async function readSun() { if (!forcedLook) { sunUp = await sunUpNow(Date.now()); paintLook(); } }
window.addEventListener(LOOK_EVENT, paintLook);
window.addEventListener('storage', paintLook);
setInterval(readSun, 60000);

// ---- THE LOOP
function frame(now) {
  raf = requestAnimationFrame(frame);
  const dt = N[LAST] ? Math.min(100, now - N[LAST]) : TICK_MS; N[LAST] = now; frameNo++;
  ft[meter.n % FR] = dt; meter.n++; if (dt > 20 && state === 'run') { meter.spikes++; meter.runSpikes++; }
  N[CLOCK] += dt / 1000;
  let turned = false;
  if (state === 'run') {
    N[ACC] += dt;
    let n = 0;
    while (N[ACC] >= TICK_MS && n < 4 && K.st === ST_RUN) {
      const hNow = bot ? bot.held(R) : (held() ? 1 : 0);
      tick(R, hNow); N[ACC] -= TICK_MS; n++;
      if (hNow) turned = true;
    }
    if (N[ACC] >= TICK_MS) N[ACC] = 0;                       // (a long stall: the time is dropped — never a burst of ticks)
    if (K.corners !== shown) { shown = K.corners; numEl.textContent = String(shown); }
    if (K.st !== ST_RUN) onOut();
  }
  if (state === 'run') {
    // THE DRAWN CAR = the latest tick + the part of the next tick already passed, with the thumb as it is NOW
    const a = N[ACC] / TICK_MS, hNow = bot ? K.held : (held() ? 1 : 0);
    copyCar(S, K); step(S, R.course, hNow);
    D[X] = (K.x + (S.x - K.x) * a) / FP; D[Y] = (K.y + (S.y - K.y) * a) / FP; D[H] = (K.h + (S.h - K.h) * a) * RAD_A; D[V] = (K.v + (S.v - K.v) * a) * RAD_A;
    D[DRAWN.idx] = K.idx; D[DRAWN.spd] = K.spd / FP * TICK_HZ; D[DRAWN.out] = 0;
    if (hNow && a > 0.02) turned = true;
  } else if (state === 'out') {
    const s = Math.min(1.2, (now - N[OUT_AT]) / 1000), e = (1 - Math.exp(-3.2 * s)) / 3.2;
    D[X] = coast.x + coast.vx * e; D[Y] = coast.y + coast.vy * e; D[H] = coast.h + coast.spin * e; D[V] = coast.v; D[DRAWN.spd] = Math.hypot(coast.vx, coast.vy) * Math.exp(-3.2 * s); D[DRAWN.out] = 1;
  } else {
    D[X] = K.x / FP; D[Y] = K.y / FP; D[H] = K.h * RAD_A; D[V] = K.v * RAD_A; D[DRAWN.idx] = K.idx; D[DRAWN.spd] = 0; D[DRAWN.out] = 0;
  }
  D[DRAWN.t] = N[CLOCK]; D[DRAWN.dt] = dt / 1000;
  view.frame(D);
  if (meter.pending && turned) {
    // the frame that DREW the turn has been handed to the GPU: stop the stopwatch
    const i = meter.pn % PR, end = performance.now(); prMs[i] = end - meter.pressAt; prEv[i] = end - meter.pressEv; prFr[i] = frameNo - meter.pressFrame; meter.pn++; meter.pending = false;
  } else if (meter.pending && state !== 'run') meter.pending = false;
  if (!panel.hidden && now - N[PANEL_AT] > 500) { N[PANEL_AT] = now; paintPanel(); }
}

// ---- open
window.__sw = { R, T, D, meter, readMeter, state: () => state, seed: () => seed, held, start, last: null, view: null };
(async () => {
  let car;
  try { car = q.get('car') === 'box' ? boxCar() : await loadCar(); } catch { car = boxCar(); app.dataset.car = 'box'; }
  try { view = createView({ canvas, car, antialias: q.get('aa') == null ? null : q.get('aa') === '1' }); }
  catch { app.replaceChildren(h('p.sw-nogl', 'This browser can’t draw the lab (no WebGL).')); return; }
  view.setPaint(paint);
  window.__sw.view = view;
  const fit = () => view.size(stage.clientWidth, stage.clientHeight, int('dpr', 2) || 2);
  new ResizeObserver(fit).observe(stage); fit();
  paintLook(); readSun();
  begin();
  if (best) bestEl.textContent = `best ${best}`;
  if (q.get('panel') === '1') toggle(true);
  app.dataset.state = 'ready';
  if (botName) start();
  raf = requestAnimationFrame(frame);
})();
