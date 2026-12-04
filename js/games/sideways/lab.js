// SIDEWAYS — THE FEEL LAB (P1 + P2A — /sideways-lab; docs/sideways.md "THE LAB"): OPEN, unlisted (noindex, linked from nowhere), ZERO SERVER
// WRITES — no Firebase, no /api: the run lives on this phone and is gone with the tab (the best score: this browser's localStorage).
//   THE INPUT   hold ANYWHERE. pointerdown sets held, up / cancel / leave clear it; the press counts at the NEXT tick, and the car is DRAWN
//               turning in the next frame: the picture = the latest tick + the part of the next tick that has already passed, played with
//               the thumb AS IT IS NOW (the engine's own step on a spare car — a look ahead, never a delay). Only the camera is smoothed.
//   THE STEERING (P2A; a PLAYER SETTING since P2B) TWO THUMBS (the default — SPLIT: the half of the screen the thumb is on; a faint centre
//               line + two arrows until the first presses) · ONE THUMB (ROAD-AHEAD: hold anywhere, a press turns toward where the road
//               goes). A two-choice control on the start line + the OUT card, REMEMBERED on this device; `?steer=one|two` = this visit's.
//   THE HUD     CORNERS (big, top) · OUT → the score + DRIVE AGAIN (ONE pink bar — the shell's end-screen bar: a rounded rectangle, never a pill).
//   THE PANEL   (the LAB tab, a corner — closed by default) THE FEEL METER: fps, frame time p95 / p99, spikes over 20 ms, PRESS → DRAWN
//               (frames + ms, p50 / p95 — the page's own stopwatch, LIGHTS OUT P7's way: the press heard → the frame that drew the turn was
//               handed to the GPU; + the same from the touch event's own stamp) · THE STUTTER METER (P2A — FREEFALL's: every frame over
//               20 ms NAMED by what landed just before it: road · pic · shader · dom · gear · tier · look · frame) · the steering, the stage,
//               the quality · the seed · the switches · THE REPLAY LINE after every run (replay(seed, log) = the live run).
//   SWITCHES    ?seed=N · ?look=day|night · ?steer=one|two · ?cam=calm (THE CALM CAMERA) · ?stage=1..4 (pins a sky stage) · ?from=N (start N stages up) ·
//               ?car=box · ?paint=<hex> · ?turn=N · ?grip=N · ?assist=N · ?speed=<percent> · ?tier=0|1|2 · ?dpr=N · ?aa=0|1 ·
//               ?glow=p2a (THE GHOSTING as P2A shipped it) · ?glow=flat (the glow with no occluders) — P2B's A/B ·
//               ?world=0 (P2C's A/B: no bridge, no towers, no billboards) · ?gear=flash (the wave's front flashes BRIGHT — P3's hook) ·
//               ?neon=1..8 (THE NEON PALETTES: pins one pair — MIAMI · SUNSET · ULTRAVIOLET · TOXIC · GOLD RUSH · ICE · LAGOON · EMBER;
//               without it every GEAR UP switches to the seed's next pair) ·
//               ?bot=ace|great|decent|first|novice (a ghost drives — the tests' + the speed check's driver) · ?panel=1 · ?live=1 (the
//               panel repaints WHILE the car is driven — off by default: THE PAGE IS NOT WRITTEN IN A RUN, the meter must not be the stutter)
import { h } from '../../ui/dom.js';
import { createRun, resetRun, tick, step, copyCar, createCar, replay, resultOf, logOf, tuneOf, inputOf, ST_RUN } from './engine.js';
import { createBot, SKILLS } from './bot.js';
import { createView, DRAWN, LOGO } from './view.js';
import { loadCar, boxCar } from './car.js';
import { loadProps, boxProps } from './props.js';
import { FP, A16, TICK_HZ, START_AT, STEERS, STEER_TWO, TUNE, IN_NONE, IN_HOLD, IN_LEFT, IN_RIGHT } from './tuning.js';
import { SKY } from './sky-data.js';
import { NEONS } from './world.js';
import { currentLook, resolveLook, sunUpNow, LOOK_EVENT } from '../kit/look.js';
import { createTiers } from '../kit/tiers.js';

const TICK_MS = 1000 / TICK_HZ, RAD_A = Math.PI * 2 / A16;
/** THE CROSSFADE: a GEAR UP fades the sky into the next stage over this many ticks (2 s — the rest of the bridge) */
const FADE_TICKS = 2 * TICK_HZ;
/** THE QUALITY TIERS: the canvas's pixel ratio (never more than the phone's own) — 2 = FULL SHARPNESS; it steps down only if the phone can't hold 60 */
const TIER_DPR = [1.5, 2, 3];
const q = new URLSearchParams(location.search);
const int = (k, d) => { const v = q.get(k); return v != null && /^\d{1,6}$/.test(v) ? Number(v) : d; };
const app = document.getElementById('app');

// ---- the switches (whole numbers only; anything else = the table's)
const over = {};
for (const [k, key] of [['turn', 'turn'], ['grip', 'grip'], ['assist', 'assist'], ['speed', 'speedPct'], ['from', 'from']]) { const v = int(k, -1); if (v >= 0) over[key] = v; }
// THE STEERING — A PLAYER SETTING (P2B): TWO THUMBS (the default) or ONE THUMB. `?steer=one|two` is this visit's (never saved); with no
// link the device's own choice (the control on the start line + the OUT card saves it); with neither, the table's default.
const STEER_KEY = 'sw:lab:steer', linkSteer = STEERS.includes(q.get('steer')) ? q.get('steer') : '';
let savedSteer = '';
try { savedSteer = localStorage.getItem(STEER_KEY) || ''; } catch { /* private mode */ }
let steerName = linkSteer || (STEERS.includes(savedSteer) ? savedSteer : STEERS[TUNE.steer]);
let T = tuneOf({ ...over, steer: STEERS.indexOf(steerName) }), SPLIT = T.steer === STEER_TWO;
const STEER_SAYS = { one: 'ONE THUMB — hold anywhere: a press turns toward where the road goes', two: 'TWO THUMBS — the left half turns left, the right half right' };
const STEER_LABEL = { one: 'ONE THUMB', two: 'TWO THUMBS' }, STEER_HINT = { one: 'hold anywhere · release to straighten', two: 'hold the side you turn to' };
const fixedSeed = q.get('seed') != null && /^\d{1,9}$/.test(q.get('seed'));
let seed = fixedSeed ? Number(q.get('seed')) : 1 + Math.floor(Math.random() * 99999);   // (the lab picks a road — never the engine)
const forcedLook = q.get('look') === 'day' || q.get('look') === 'night' ? q.get('look') : '';
const botName = SKILLS[q.get('bot')] ? q.get('bot') : '';
const paint = /^[0-9a-f]{6}$/i.test(q.get('paint') || '') ? `#${q.get('paint')}` : '#ff2fa0';
const pinStage = /^[1-4]$/.test(q.get('stage') || '') ? Number(q.get('stage')) - 1 : -1;
const pinTier = /^[0-2]$/.test(q.get('tier') || '') ? Number(q.get('tier')) : -1, pinDpr = int('dpr', 0), LIVE = q.get('live') === '1';

// ---- the page
const canvas = h('canvas.sw-canvas');
const numEl = h('b.sw-num', '0'), bestEl = h('span.sw-best', '');
const hud = h('div.sw-hud', h('div.sw-corners', numEl, h('span.sw-cap', 'CORNERS')));
// THE STEERING's control: two plain rectangles (NO PILLS), the one in force MARKED (● + its frame — never the colour alone); one on the
// start line, one on the OUT card — both the same setting
const steerBtns = [];
const steerCtl = () => h('div.sw-steer', { role: 'group', 'aria-label': 'Steering' }, h('span.sw-steer-h', 'STEERING'),
  ...['two', 'one'].map(name => { const b = h('button.sw-steer-b', { type: 'button', 'data-steer': name }, STEER_LABEL[name]); steerBtns.push(b); return b; }));
const hintSub = h('span', STEER_HINT[steerName]);
// THE TITLE SCREEN (P2C — the lab's start screen): THE LOGO over the scene (the view draws it — its black vanishes; this is its place on
// the page + its name for a reader), the car parked on the start line with the world behind it, and UNDER the car: how to play, ONE
// pink BAR (the shell's end-screen bar — a rounded rectangle, never a pill; a tap anywhere drives too), THE STEERING's setting.
const logoEl = h('h1.sw-logo', { 'aria-label': 'SIDEWAYS' });
const drive = h('button.final-bar.sw-drive', { type: 'button' }, h('span.final-bar-t', 'TAP TO DRIVE'));
const steerTop = steerCtl(); steerTop.classList.add('is-start');
const hint = h('div.sw-hint', { hidden: true }, h('b', 'HOLD TO DRIFT'), hintSub, drive, steerTop, bestEl);
// SPLIT's guide: a faint centre line + the two arrows at the bottom — gone after the run's first few presses
const splitEl = h('div.sw-split', { hidden: !SPLIT, 'aria-hidden': 'true' }, h('i.sw-split-line'), h('span.sw-split-a.is-l', h('b', '◀'), 'LEFT'), h('span.sw-split-a.is-r', 'RIGHT', h('b', '▶')));
const outNum = h('b.sw-out-num', '0'), outSub = h('span.sw-out-sub', '');
// (NO PILLS: the shell's end-screen BAR — css/components.css .final-bar: a rounded rectangle, the page's ONE pink main)
const again = h('button.final-bar.sw-again', { type: 'button' }, h('span.final-bar-t', 'DRIVE AGAIN'));
const outCard = h('div.sw-out', { hidden: true }, h('h2.sw-out-h', 'OUT'), outNum, h('span.sw-out-cap', 'CORNERS CLEARED'), outSub, again, steerCtl());
const tab = h('button.sw-tab', { type: 'button', 'aria-expanded': 'false', 'aria-controls': 'sw-panel' }, h('span', 'LAB'));
const mFps = h('p.sw-line'), mPress = h('p.sw-line'), mStut = h('p.sw-line.sw-stut'), mGpu = h('p.sw-line'), mMode = h('p.sw-line'), mSeed = h('p.sw-line'), mReplay = h('p.sw-line.sw-replay', 'THE REPLAY LINE: after a run');
// a switch = a link to this page with one thing changed; the one that is ON now says so (a mark + its frame — never the colour alone)
const link = (label, params) => {
  const u = new URLSearchParams(location.search);
  let on = true;
  for (const [k, v] of Object.entries(params)) { if ((q.get(k) ?? null) !== (v == null ? null : String(v))) on = false; if (v == null) u.delete(k); else u.set(k, v); }
  u.set('panel', '1');
  return h(`a.sw-sw${on ? '.is-on' : ''}`, { href: `?${u}`, 'aria-current': on ? 'true' : null }, on ? `● ${label}` : label);
};
const switches = h('div.sw-sws',
  h('span.sw-sw-h', 'STEERING (this visit)'), link('the device\u2019s own', { steer: null }), link('two thumbs', { steer: 'two' }), link('one thumb', { steer: 'one' }),
  h('span.sw-sw-h', 'CAMERA'), link('normal', { cam: null }), link('calm', { cam: 'calm' }),
  h('span.sw-sw-h', 'GLOW'), link('fixed', { glow: null }), link('P2A (the ghosting)', { glow: 'p2a' }),
  h('span.sw-sw-h', 'NEON (the pair of colours)'), link('the seed’s own: a new pair a GEAR UP', { neon: null }), ...NEONS.map((n, i) => link(n.name.toLowerCase(), { neon: i + 1 })),
  h('span.sw-sw-h', 'THE WORLD'), link('on', { world: null }), link('off (P2B’s roadside)', { world: 0 }), link('a bright flash on the GEAR UP’s wave', { gear: 'flash' }),
  h('span.sw-sw-h', 'LOOK'), link('auto', { look: null }), link('day', { look: 'day' }), link('night', { look: 'night' }),
  h('span.sw-sw-h', 'SKY STAGE'), link('by GEAR UP', { stage: null }), link('1', { stage: 1 }), link('2', { stage: 2 }), link('3', { stage: 3 }), link('4', { stage: 4 }),
  h('span.sw-sw-h', `FROM stage ${T.from + 1}`), link('the start', { from: null }), link('stage 3', { from: 2 }), link('stage 5', { from: 4 }), link('stage 9 (the hardest)', { from: 8 }),
  h('span.sw-sw-h', 'CAR'), link('real', { car: null }), link('box', { car: 'box' }),
  h('span.sw-sw-h', 'PAINT'), link('pink', { paint: null }), link('cyan', { paint: '19e3ff' }), link('gold', { paint: 'ffc233' }), link('white', { paint: 'f4f1ea' }),
  h('span.sw-sw-h', `TURN ${T.turn}`), link('slower', { turn: Math.round(T.turn * 0.85) }), link('table', { turn: null }), link('faster', { turn: Math.round(T.turn * 1.15) }),
  h('span.sw-sw-h', `GRIP ${T.grip}`), link('looser', { grip: Math.max(4, T.grip - 3) }), link('table', { grip: null }), link('tighter', { grip: T.grip + 4 }),
  h('span.sw-sw-h', `STRAIGHTEN ${T.assist ? 'ON' : 'OFF'}`), link('on', { assist: null }), link('off', { assist: 0 }),
  h('span.sw-sw-h', `SPEED ${T.speedPct} %`), link('85', { speed: 85 }), link('100', { speed: null }), link('115', { speed: 115 }),
  h('span.sw-sw-h', 'SHARPNESS'), link('auto', { tier: null }), link('full', { tier: 2 }), link('2×', { tier: 1 }), link('1.5×', { tier: 0 }),
  h('span.sw-sw-h', 'SEED'), link('a new road each run', { seed: null }), link('keep this road', { seed: String(seed) }),
);
// THE CAR's CREDIT, on the page that serves the car (CC BY: the attribution goes where the work goes — assets/…/CREDITS.md is the repo's copy,
// and a .md never ships: .vercelignore)
const ext = (href, label) => h('a.sw-ext', { href, target: '_blank', rel: 'noopener noreferrer' }, label);
const credit = h('p.sw-credit', 'THE CAR: ', ext('https://poly.pizza/m/7tPSW5UYD20', '“80s Car” by Nick Ladd'), ', licensed under ', ext('https://creativecommons.org/licenses/by/3.0/', 'CC BY 3.0'), ', via Poly Pizza — recoloured, scaled, its lamps lit. THE SKIES + THE CLOUDS: made with Grok for this game. THE ROAD: Asphalt 023 S + Concrete 034 by ambientCG.com (CC0). THE LAMPS + THE SIGNS’ + THE BILLBOARDS’ FRAMES: Kenney (www.kenney.nl), CC0 — the chevrons are the game’s own. THE TITLE + THE BILLBOARDS’ PICTURES: made with Grok for this game. THE BRIDGE + THE TOWERS: built in code to the owner’s paintings (bridge concept art made with Grok for this game).');
const panel = h('div.sw-panel', { id: 'sw-panel', hidden: true }, h('h3.sw-panel-h', 'THE FEEL METER'), mFps, mPress, mStut, mGpu, mMode, mSeed, mReplay, switches, credit);
const stage = h('div.sw-stage', canvas);
app.replaceChildren(stage, logoEl, hud, splitEl, hint, outCard, tab, panel);

// ---- the run
const R = createRun(), K = R.car, S = createCar();
const CALM = q.get('cam') === 'calm';
const D = new Float64Array(DRAWN.n), X = DRAWN.x, Y = DRAWN.y, H = DRAWN.h, V = DRAWN.v;   // the drawn car (the view's input — ONE typed record, for ever)
D[DRAWN.idx] = START_AT; D[DRAWN.fade] = 1; D[DRAWN.stage] = pinStage >= 0 ? pinStage : T.from;
let state = 'load', armed = false, frameNo = 0, shown = -1, splitN = 0, progs = 0;
// (ZERO GARBAGE IN PLAY: the clocks are floats that change every frame — in a typed array, never a variable a closure holds: that is a new
//  box on the heap a write)  N: [0] the tick time owed · [1] the last frame's time · [2] the picture's clock, s · [3] when the car was out ·
//  [4] the panel's last paint · [5] this frame's own work, ms · [6] the last write to the page (the HUD's number, a class, the panel) ·
//  [7] the last tier step · [8] the last look change
//  · [9] how much of THE TITLE's logo shows (1 on the start line; it fades out as the run starts)
const N = new Float64Array(10), ACC = 0, LAST = 1, CLOCK = 2, OUT_AT = 3, PANEL_AT = 4, WORK = 5, DOM_AT = 6, TIER_AT = 7, LOOK_AT = 8, TITLE_A = 9;
N[TIER_AT] = -1e9; N[LOOK_AT] = -1e9; N[DOM_AT] = -1e9;
let bot = null, view = null, raf = 0, best = 0, stageW = 1, stageH = 1, settled = false;
/** `?gear=flash` — P3's hook, a simple version: at GEAR UP the bridge's neon runs along it once (view.bridgeFlash) over this many ticks */
const FLASH = q.get('gear') === 'flash';
/** `?neon=1..N` — THE NEON PALETTES: one pair pinned for the whole run (−1: the seed's own progression) */
const pinNeon = /^[1-9]$/.test(q.get('neon') || '') && Number(q.get('neon')) <= NEONS.length ? Number(q.get('neon')) - 1 : -1;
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

// ---- THE STUTTER METER (FREEFALL's hitch log): every frame of a run over 20 ms is NAMED by the one-off work that landed just before it
//   road    the road's window was rebuilt (every 4 m)          pic     a picture was uploaded to the GPU
//   shader  a program was compiled                              dom     the page was written (the HUD's number, a class, the panel)
//   gear    a GEAR UP's first frames (the crossfade starts)     tier    a quality step (the canvas is re-made)
//   look    the look turned (day ↔ night)                       frame   none of those — the browser's own (a collection, the compositor)
const WHY = ['frame', 'road', 'pic', 'shader', 'dom', 'gear', 'tier', 'look'], W_FRAME = 0, W_ROAD = 1, W_PIC = 2, W_SHADER = 3, W_DOM = 4, W_GEAR = 5, W_TIER = 6, W_LOOK = 7;
const HLOG = 32, hMs = new Float32Array(HLOG), hJs = new Float32Array(HLOG), hTick = new Int32Array(HLOG), hWhy = new Uint8Array(HLOG), cN = new Uint16Array(WHY.length);
const stut = { n: 0, worst: 0, worstWhy: 0, worstTick: 0, js: 0 };
function stutterNow(dt, now, prevWork) {
  const from = now - dt - 3, vw = view.work, p = view.programs();
  const why = now - N[TIER_AT] < 600 ? W_TIER : now - N[LOOK_AT] < 600 ? W_LOOK : vw[1] >= from ? W_PIC : p !== progs ? W_SHADER : vw[0] >= from ? W_ROAD : N[DOM_AT] >= from ? W_DOM : K.gearTick >= 0 && K.t - K.gearTick < 12 ? W_GEAR : W_FRAME;
  const i = stut.n % HLOG;
  hMs[i] = dt; hJs[i] = prevWork; hTick[i] = K.t; hWhy[i] = why; cN[why]++; stut.n++; stut.js += prevWork;
  if (dt > stut.worst) { stut.worst = dt; stut.worstWhy = why; stut.worstTick = K.t; }
}
function stutterLine() {
  let by = '';
  for (let k = 1; k < WHY.length; k++) if (cN[k]) by += ` · ${WHY[k]} ${cN[k]}`;
  if (cN[0]) by += ` · frame ${cN[0]}`;
  let last = '';
  for (let k = 1; k <= Math.min(3, stut.n); k++) { const i = (stut.n - k) % HLOG; last += `${k > 1 ? ', ' : ''}${WHY[hWhy[i]]} ${hMs[i].toFixed(0)} ms @t${hTick[i]} (ours ${hJs[i].toFixed(1)})`; }
  return `STUTTERS (frames over 20 ms, named) ${stut.n} this run${by}${stut.n ? ` · worst ${stut.worst.toFixed(0)} ms (${WHY[stut.worstWhy]} @t${stut.worstTick}) · last: ${last}` : ''}`;
}
function paintPanel() {
  const m = readMeter(), i = view ? view.info() : null;
  mFps.textContent = `fps ${m.fps.toFixed(1)} · frame p95 ${m.p95.toFixed(1)} · p99 ${m.p99.toFixed(1)} ms · over 20 ms: ${m.runSpikes} this run`;
  mPress.textContent = m.pn ? `PRESS → DRAWN  p50 ${m.frP50} fr / ${m.pressP50.toFixed(0)} ms · p95 ${m.frP95} fr / ${m.pressP95.toFixed(0)} ms (${Math.min(m.pn, PR)} presses) · from the touch's own stamp: p50 ${m.evP50.toFixed(0)} · p95 ${m.evP95.toFixed(0)} ms` : 'PRESS → DRAWN  (hold to drift: it is timed)';
  mStut.textContent = stutterLine();
  if (i) mGpu.textContent = `${i.calls} draw calls · ${(i.tris / 1000).toFixed(1)}k triangles · ${i.w} × ${i.h} @${i.dpr} (the soft pass ${i.softW} × ${i.softH}) · sharpness ${pinDpr ? `?dpr=${pinDpr}` : `tier ${tiers.get()}${pinTier >= 0 ? ' (pinned)' : ' (auto)'}`} · ${i.look}${q.get('car') === 'box' ? ' · box car' : ''}`;
  const sky = SKY[i ? i.look : 'night'][(((D[DRAWN.stage] % 4) + 4) % 4)];
  mMode.textContent = `STEERING: ${STEER_SAYS[steerName]} · stage ${K.stage + T.from + 1}${K.bridge ? ' · ON A BRIDGE' : ''} · GEAR UPs ${K.stage} · sky ${(((D[DRAWN.stage] % 4) + 4) % 4) + 1} (${sky.name})${pinStage >= 0 ? ' (?stage=)' : ''}${i ? ` · neon ${i.neonName}${pinNeon >= 0 ? ' (?neon=)' : ' (the seed’s)'}` : ''}`;
  mSeed.textContent = `seed ${seed}${fixedSeed ? ' (?seed=)' : ''} · turn ${T.turn} · grip ${T.grip} · straighten ${T.assist} · speed ${T.speedPct} %${T.from ? ` · from stage ${T.from + 1}` : ''}${botName ? ` · bot: ${botName}` : ''}`;
  N[DOM_AT] = performance.now();
}

/** THE STEERING is chosen (the control: `save` — or the page's opening). Never in a run: its table is part of the run. */
function setSteer(name, save) {
  if (!STEERS.includes(name) || state === 'run') return;
  if (save) { try { localStorage.setItem(STEER_KEY, name); } catch { /* private mode */ } }
  const turned = name !== steerName;
  steerName = name; T = tuneOf({ ...over, steer: STEERS.indexOf(name) }); SPLIT = T.steer === STEER_TWO;
  for (const b of steerBtns) { const on = b.dataset.steer === name; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); b.textContent = `${on ? '● ' : ''}${STEER_LABEL[b.dataset.steer]}`; }
  hintSub.textContent = STEER_HINT[name]; splitEl.hidden = !SPLIT; splitEl.classList.remove('is-gone');
  app.dataset.steer = name; N[DOM_AT] = performance.now();
  if (turned && state === 'ready') begin();                  // (the same road, the other rule; after OUT the next start begins it)
  if (!panel.hidden) paintPanel();
}
function begin() {
  resetRun(R, seed, T);
  bot = botName ? createBot(botName, seed) : null;
  N[ACC] = 0; shown = -1; meter.runSpikes = 0; meter.pending = false;
  stut.n = 0; stut.worst = 0; stut.js = 0; cN.fill(0);
  if (view) { view.reset(R.course); view.settle(K.idx, settled ? 2 : 60); settled = true; }
  D[DRAWN.out] = 0; D[DRAWN.fade] = 1; D[DRAWN.stage] = pinStage >= 0 ? pinStage : T.from;
}
function start() {
  if (state === 'out') { if (!fixedSeed) seed++; begin(); }
  state = 'run'; armed = false; N[LAST] = 0; meter.n = 0;      // (the meter's frames are THIS run's: never the page's first second)
  hint.hidden = true; outCard.hidden = true; app.dataset.state = 'run';
  if (SPLIT) { splitN = 0; splitEl.classList.remove('is-gone'); }
  if (view) progs = view.programs();
  // (THE PAGE IS NOT WRITTEN IN A RUN: an open panel says so once, here, and paints the run's numbers at OUT)
  if (!panel.hidden && !LIVE) mFps.textContent = 'driving — the numbers paint at OUT (the page is not written while the car is driven; ?live=1 paints them live)';
  if (pinTier < 0 && !pinDpr) tiers.flush(performance.now());   // (a quality step that was waiting: made at the start line, never in the run)
}
function onOut() {
  state = 'out'; N[OUT_AT] = performance.now();
  const r = resultOf(R), log = logOf(R), v = replay(seed, log, T);
  const same = v.ok && v.corners === r.corners && v.outTick === r.outTick && v.hash === r.hash && v.distance === r.distance && v.stage === r.stage;
  // (COLOUR-BLIND: the words + the mark say it, the colour only agrees)
  mReplay.textContent = same
    ? `✓ REPLAY = LIVE — seed ${seed} · ${steerName}: ${r.corners} corners · ${r.distance} m · ${r.stage} GEAR UP${r.stage === 1 ? '' : 'S'} · out at tick ${r.outTick} · ${log.length} input events · hash ${r.hash.toString(16)}`
    : `✕ REPLAY ≠ LIVE — seed ${seed} · ${steerName}: live ${r.corners} / ${r.outTick} / ${r.hash.toString(16)} · replay ${v.ok ? `${v.corners} / ${v.outTick} / ${v.hash.toString(16)}` : `refused (${v.why})`}`;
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
  window.__sw.last = { seed, steer: steerName, ...r, log, same, stutters: stut.n, why: Object.fromEntries(WHY.map((n, i) => [n, cN[i]])) };
  paintPanel();
}

// ---- THE INPUT: hold anywhere. Every thumb on the glass is remembered with its HALF of the screen (SPLIT's side; the other modes only
// hear "held"): the newest thumb speaks. Four slots, made once.
const PID = new Int32Array(4).fill(-1), PSIDE = new Uint8Array(4);
let newest = -1, keyInp = IN_NONE;
function thumbDown(e) {
  let s = -1;
  for (let i = 0; i < 4; i++) if (PID[i] === e.pointerId) s = i;
  if (s < 0) for (let i = 0; i < 4 && s < 0; i++) if (PID[i] < 0) s = i;
  if (s < 0) s = 0;
  PID[s] = e.pointerId; PSIDE[s] = e.clientX < stageW / 2 ? IN_LEFT : IN_RIGHT; newest = s;
}
function thumbUp(e) {
  for (let i = 0; i < 4; i++) if (PID[i] === e.pointerId) PID[i] = -1;
  if (newest >= 0 && PID[newest] < 0) { newest = -1; for (let i = 0; i < 4; i++) if (PID[i] >= 0) newest = i; }
}
function letGo() { PID.fill(-1); newest = -1; keyInp = IN_NONE; }
/** THE INPUT now: 0 · a side (2 left · 3 right — a thumb's half, an arrow key) · 1 (a key with no side); the engine reads it as its steering does */
const inputNow = () => (!armed ? IN_NONE : newest >= 0 ? PSIDE[newest] : keyInp);
const held = () => inputOf(T, inputNow()) !== IN_NONE;
function press(e) {
  if (state === 'load') return;
  if (state === 'ready') { start(); return; }
  if (state === 'out') { if (performance.now() - N[OUT_AT] > 450) start(); return; }
  if (!armed) armed = true;
  if (SPLIT && splitN < 4 && ++splitN === 4) { splitEl.classList.add('is-gone'); N[DOM_AT] = performance.now(); }
  if (!meter.pending && !bot) {
    // PRESS → DRAWN: two stopwatches — from the moment the page HEARD the press (what the page can answer for), and from the press
    // EVENT's own stamp (the browser's time of the touch: it adds the browser's own queue — a phone's is short, a headless test's is long)
    const now = performance.now(), ts = e && e.timeStamp > 0 && e.timeStamp <= now && now - e.timeStamp < 250 ? e.timeStamp : now;
    meter.pending = true; meter.pressAt = now; meter.pressEv = ts; meter.pressFrame = frameNo;
  }
}
stage.addEventListener('pointerdown', e => { e.preventDefault(); thumbDown(e); press(e); try { stage.setPointerCapture(e.pointerId); } catch { /* an old pointer */ } }, { passive: false });
const lift = e => { e.preventDefault(); thumbUp(e); if (newest < 0 && state === 'run') armed = true; };
stage.addEventListener('pointerup', lift, { passive: false });
stage.addEventListener('pointercancel', lift, { passive: false });
stage.addEventListener('lostpointercapture', () => { /* (up / cancel already counted it) */ });
// iOS: no long-press callout, no magnifier, no scroll, no double-tap zoom — the touch is the game's (the CSS says the same)
for (const ev of ['touchstart', 'touchmove', 'touchend', 'contextmenu', 'selectstart', 'dblclick', 'gesturestart']) stage.addEventListener(ev, e => e.preventDefault(), { passive: false });
window.addEventListener('blur', () => { letGo(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { letGo(); N[LAST] = 0; } });
// a keyboard too (desktop comes free): space / enter / up / down hold; the left + right arrows hold with their side (SPLIT's two halves)
const KEYS = new Map([[' ', IN_HOLD], ['Enter', IN_HOLD], ['ArrowUp', IN_HOLD], ['ArrowDown', IN_HOLD], ['ArrowLeft', IN_LEFT], ['ArrowRight', IN_RIGHT]]);
window.addEventListener('keydown', e => { if (!KEYS.has(e.key) || e.repeat) return; e.preventDefault(); const was = keyInp; keyInp = KEYS.get(e.key); if (was === IN_NONE) press(e); });
window.addEventListener('keyup', e => { if (!KEYS.has(e.key)) return; keyInp = IN_NONE; if (state === 'run') armed = true; });
// the out card's bar + the LAB tab act on their own press + lift (the stage under them never hears it)
again.addEventListener('pointerdown', e => { e.stopPropagation(); });
again.addEventListener('pointerup', e => { e.stopPropagation(); if (state === 'out' && performance.now() - N[OUT_AT] > 450) start(); });
again.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); e.preventDefault(); if (state === 'out' && performance.now() - N[OUT_AT] > 450) start(); } });
// THE TITLE's bar: its own press + lift start the run (a tap anywhere else on the stage does too)
drive.addEventListener('pointerdown', e => { e.stopPropagation(); });
drive.addEventListener('pointerup', e => { e.stopPropagation(); if (state === 'ready') start(); });
drive.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); e.preventDefault(); if (state === 'ready') start(); } });
// THE STEERING's two buttons: their own press + lift (the stage never hears it — no run starts, no drift)
for (const b of steerBtns) {
  b.addEventListener('pointerdown', e => e.stopPropagation());
  b.addEventListener('pointerup', e => { e.stopPropagation(); setSteer(b.dataset.steer, true); });
  b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); e.preventDefault(); setSteer(b.dataset.steer, true); } });
}
const toggle = open => { panel.hidden = !open; tab.setAttribute('aria-expanded', String(open)); N[DOM_AT] = performance.now(); if (open) paintPanel(); };
tab.addEventListener('pointerdown', e => e.stopPropagation());
tab.addEventListener('pointerup', e => { e.stopPropagation(); toggle(panel.hidden); });
tab.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); e.preventDefault(); toggle(panel.hidden); } });
panel.addEventListener('pointerdown', e => e.stopPropagation());

// ---- THE QUALITY TIERS (the match kit's rule — kit/tiers.js: a step only at a quiet moment, never in a run; a capped phone is not a slow one)
// THE LOGO's place: the page lays its box out (CSS: under the corner tab, in the sky), the view draws the picture there — never wider than
// the picture's own pixels on this screen (its own size: never upscaled). Read here, at a resize — never in a frame.
const fit = () => {
  if (!view) return;
  view.size(stageW, stageH, pinDpr || TIER_DPR[tiers.get()]);
  logoEl.style.setProperty('--sw-logo-w', `${Math.floor(Math.min(LOGO.most, LOGO.w / view.info().dpr))}px`);
  view.titleBox(logoEl.offsetLeft + logoEl.offsetWidth / 2, logoEl.offsetTop, logoEl.offsetWidth);
};
const tiers = createTiers({ apply: () => { N[TIER_AT] = performance.now(); fit(); }, initial: pinTier >= 0 ? pinTier : 2, max: 2, stutter: true, quiet: () => state !== 'run' });

// ---- THE LOOK: the phone's GAME LOOK, live (`?look=` forces one). A look's pictures are asked for + uploaded BEFORE it is shown.
let sunUp = true, lookNow = '';
const wantLook = () => forcedLook || resolveLook(currentLook(), sunUp);
function paintLook() {
  const l = wantLook();
  if (l === lookNow || !view) return;
  lookNow = l;
  view.warm(l).then(() => { if (lookNow !== l) return; document.body.dataset.look = l; N[LOOK_AT] = performance.now(); view.setLook(l); });
}
async function readSun() { if (!forcedLook) { try { sunUp = await sunUpNow(Date.now()); } catch { /* the phone's own clock decides */ } paintLook(); } }
window.addEventListener(LOOK_EVENT, paintLook);
window.addEventListener('storage', paintLook);
setInterval(readSun, 60000);

// ---- THE LOOP
function frame(now) {
  raf = requestAnimationFrame(frame);
  const w0 = performance.now(), prevWork = N[WORK];
  const dt = N[LAST] ? Math.min(100, now - N[LAST]) : TICK_MS; N[LAST] = now; frameNo++;
  ft[meter.n % FR] = dt; meter.n++;
  if (dt > 20 && state === 'run' && K.t > 20) { meter.spikes++; meter.runSpikes++; stutterNow(dt, now, prevWork); }
  progs = view.programs();
  N[CLOCK] += dt / 1000;
  let turned = false;
  if (state === 'run') {
    N[ACC] += dt;
    let n = 0;
    while (N[ACC] >= TICK_MS && n < 4 && K.st === ST_RUN) {
      const hNow = bot ? bot.held(R) : inputNow();
      tick(R, hNow); N[ACC] -= TICK_MS; n++;
      if (K.held) turned = true;
    }
    if (N[ACC] >= TICK_MS) N[ACC] = 0;                       // (a long stall: the time is dropped — never a burst of ticks)
    if (K.corners !== shown) { shown = K.corners; numEl.textContent = String(shown); N[DOM_AT] = performance.now(); }
    if (K.st !== ST_RUN) onOut();
  }
  if (state === 'run') {
    // THE DRAWN CAR = the latest tick + the part of the next tick already passed, with the thumb as it is NOW
    const a = N[ACC] / TICK_MS, hNow = bot ? K.inp : inputOf(T, inputNow());
    copyCar(S, K); step(S, R.course, hNow);
    D[X] = (K.x + (S.x - K.x) * a) / FP; D[Y] = (K.y + (S.y - K.y) * a) / FP; D[H] = (K.h + (S.h - K.h) * a) * RAD_A; D[V] = (K.v + (S.v - K.v) * a) * RAD_A;
    D[DRAWN.idx] = K.idx; D[DRAWN.spd] = K.spd / FP * TICK_HZ; D[DRAWN.out] = 0;
    // THE SKY's stage: the GEAR UPs behind the car; a GEAR UP fades into it over the rest of the bridge
    if (pinStage < 0) { D[DRAWN.stage] = K.stage + T.from; D[DRAWN.fade] = K.gearTick < 0 ? 1 : Math.min(1, (K.t - K.gearTick + a) / FADE_TICKS); }
    if (hNow && a > 0.02) turned = true;
  } else if (state === 'out') {
    const s = Math.min(1.2, (now - N[OUT_AT]) / 1000), e = (1 - Math.exp(-3.2 * s)) / 3.2;
    D[X] = coast.x + coast.vx * e; D[Y] = coast.y + coast.vy * e; D[H] = coast.h + coast.spin * e; D[V] = coast.v; D[DRAWN.spd] = Math.hypot(coast.vx, coast.vy) * Math.exp(-3.2 * s); D[DRAWN.out] = 1;
  } else {
    D[X] = K.x / FP; D[Y] = K.y / FP; D[H] = K.h * RAD_A; D[V] = K.v * RAD_A; D[DRAWN.idx] = K.idx; D[DRAWN.spd] = 0; D[DRAWN.out] = 0;
  }
  D[DRAWN.t] = N[CLOCK]; D[DRAWN.dt] = dt / 1000;
  // THE TITLE's logo: whole on the start line, gone a quarter of a second into the run (and on the OUT card)
  if (state === 'ready') { if (N[TITLE_A] !== 1) { N[TITLE_A] = 1; view.title(1); } }
  else if (N[TITLE_A] > 0) { N[TITLE_A] = Math.max(0, N[TITLE_A] - dt / 250); view.title(N[TITLE_A]); }
  // THE WAVE: at every GEAR UP the new neon pair runs up the bridge while the sky crossfades (the same two seconds) — view.bridgeFlash
  view.bridgeFlash(state === 'run' && K.gearTick >= 0 ? (K.t - K.gearTick) / FADE_TICKS : -1);
  view.frame(D);
  if (meter.pending && turned) {
    // the frame that DREW the turn has been handed to the GPU: stop the stopwatch
    const i = meter.pn % PR, end = performance.now(); prMs[i] = end - meter.pressAt; prEv[i] = end - meter.pressEv; prFr[i] = frameNo - meter.pressFrame; meter.pn++; meter.pending = false;
  } else if (meter.pending && state !== 'run') meter.pending = false;
  if (!panel.hidden && now - N[PANEL_AT] > 500 && (LIVE || state !== 'run')) { N[PANEL_AT] = now; paintPanel(); }
  N[WORK] = performance.now() - w0;
  if (pinTier < 0 && !pinDpr) { tiers.sample(now, N[WORK]); tiers.tick(now); }
}

// ---- open: EVERYTHING BUILT + WARMED BEHIND THE OPENING (FREEFALL's rule) — the look's pictures uploaded, a frame of every pass drawn
// (its programs compiled), then TAP TO DRIVE. Nothing is decoded, uploaded or compiled in a run.
window.__sw = { R, get T() { return T; }, D, meter, readMeter, state: () => state, seed: () => seed, held, input: inputNow, start, last: null, view: null, tiers, get steer() { return steerName; }, setSteer, calm: CALM,
  stutters: () => ({ n: stut.n, worst: stut.worst, why: Object.fromEntries(WHY.map((n, i) => [n, cN[i]])), list: Array.from({ length: Math.min(stut.n, HLOG) }, (_, k) => { const i = (stut.n - 1 - k) % HLOG; return { ms: hMs[i], js: hJs[i], tick: hTick[i], why: WHY[hWhy[i]] }; }) }) };
(async () => {
  let car, props;
  try { car = q.get('car') === 'box' ? boxCar() : await loadCar(); } catch { car = boxCar(); app.dataset.car = 'box'; }
  // THE ROADSIDE's models (the lamp, the sign's frame): plain stand-ins if they will not load — never a dead page
  try { props = await loadProps(); } catch { props = boxProps(); app.dataset.props = 'box'; }
  try { view = createView({ canvas, car, props, antialias: q.get('aa') == null ? null : q.get('aa') === '1', glow: q.get('glow') === 'p2a' || q.get('glow') === 'flat' ? q.get('glow') : '', calm: CALM, world: q.get('world') !== '0', neon: pinNeon, flash: FLASH ? 1 : 0.35 }); }
  catch { app.replaceChildren(h('p.sw-nogl', 'This browser can’t draw the lab (no WebGL).')); return; }
  view.setPaint(paint);
  window.__sw.view = view;
  new ResizeObserver(() => { stageW = stage.clientWidth; stageH = stage.clientHeight; fit(); }).observe(stage);
  stageW = stage.clientWidth; stageH = stage.clientHeight; fit();
  // the look first (the sun's answer, a moment at most), then ITS pictures
  if (!forcedLook) { try { sunUp = await Promise.race([sunUpNow(Date.now()), new Promise(r => setTimeout(() => r(sunUp), 1500))]); } catch { /* the phone's own clock */ } }
  lookNow = wantLook(); document.body.dataset.look = lookNow;
  window.__sw.warmed = await view.warm(lookNow);
  view.setLook(lookNow);
  begin();
  // THE WARM FRAMES: every pass drawn twice before the first drive (the programs compile + link in the first, the GPU has them by the second)
  // — with THE TITLE's logo on (its program + its picture are in before the page says TAP TO DRIVE)
  D[X] = K.x / FP; D[Y] = K.y / FP; D[DRAWN.t] = 0; D[DRAWN.dt] = 1 / 60;
  fit(); view.title(1); N[TITLE_A] = 1; view.prime(true, K.idx);
  view.frame(D);
  await new Promise(r => requestAnimationFrame(r));
  view.frame(D);
  await new Promise(r => requestAnimationFrame(r));
  view.prime(false, K.idx);
  progs = view.programs();
  if (best) bestEl.textContent = `best ${best}`;
  setSteer(steerName, false);
  if (q.get('panel') === '1') toggle(true);
  state = 'ready'; hint.hidden = false; app.dataset.state = 'ready'; fit();
  if (botName) start();
  raf = requestAnimationFrame(frame);
})();
