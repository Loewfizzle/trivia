// SIDEWAYS — THE FEEL LAB (P1 + P2A + P3A — /sideways-lab; docs/sideways.md "THE LAB"): OPEN, unlisted (noindex, linked from nowhere), ZERO SERVER
// WRITES — no Firebase, no /api: the run lives on this phone and is gone with the tab (the best score + distance: this browser's localStorage).
//   THE INPUT   TWO THUMBS — the only steering (P3A: the owner's decision; ONE THUMB + the setting are gone): hold the half of the screen
//               you turn to. pointerdown sets held, up / cancel / leave clear it; the press counts at the NEXT tick, and the car is DRAWN
//               turning in the next frame: the picture = the latest tick + the part of the next tick that has already passed, played with
//               the thumb AS IT IS NOW (the engine's own step on a spare car — a look ahead, never a delay). Only the camera is smoothed.
//               A faint centre line + two arrows until the run's first presses.
//   THE HUD     CORNERS (big, top) · PERFECT (P3A: a flash under the score for under a second + a small tally) · OUT → THE CRASH (1.5 s —
//               a tap skips it), then the card: N CORNERS · M PERFECTS + DRIVE AGAIN (ONE bar in SIDEWAYS's ELECTRIC VIOLET — the
//               shell's end-screen bar: a rounded rectangle, never a pill).
//   THE FIRE    (P3A — fx.js through the view) the effects + THE EVENT BUS: window.__sw.fx.on('pop', …) — 3B's sounds hang on it.
//   THE PANEL   (the LAB tab, a corner — closed by default) THE FEEL METER: fps, frame time p95 / p99, spikes over 20 ms, PRESS → DRAWN
//               (frames + ms, p50 / p95 — the page's own stopwatch, LIGHTS OUT P7's way: the press heard → the frame that drew the turn was
//               handed to the GPU; + the same from the touch event's own stamp) · THE STUTTER METER (P2A — FREEFALL's: every frame over
//               20 ms NAMED by what landed just before it: road · pic · shader · dom · gear · tier · look · frame) · the stage,
//               the quality · the seed · the switches · THE REPLAY LINE after every run (replay(seed, log) = the live run).
//   SWITCHES    ?seed=N · ?look=day|night · ?cam=calm (THE CALM CAMERA) · ?stage=1..4 (pins a sky stage) · ?from=N (start N stages up) ·
//               ?car=box · ?paint=<hex> · ?turn=N · ?grip=N · ?assist=N · ?speed=<percent> · ?tier=0|1|2 · ?dpr=N · ?aa=0|1 ·
//               ?glow=p2a (THE GHOSTING as P2A shipped it) · ?glow=flat (the glow with no occluders) — P2B's A/B ·
//               ?world=0 (P2C's A/B: no bridge, no towers) · ?gear=soft (the GEAR UP wave's front as soft as P2C had it) ·
//               ?fx=0 (THE FIRE off — P3A's A/B: P2C's picture) · ?chase=0 (the chase lights alone off) ·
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
import { FP, A16, TICK_HZ, START_AT, PER_M, IN_NONE, IN_LEFT, IN_RIGHT } from './tuning.js';
import { MASK } from './course.js';
import { SKY } from './sky-data.js';
import { NEONS } from './world.js';
import { CRASH, crashScale } from './fx.js';
import { musicFor, HEARD } from './sounds.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { currentLook, resolveLook, sunUpNow, LOOK_EVENT } from '../kit/look.js';
import { createTiers } from '../kit/tiers.js';

const TICK_MS = 1000 / TICK_HZ, RAD_A = Math.PI * 2 / A16;
/** THE CROSSFADE: a GEAR UP fades the sky into the next stage over this many ticks (2 s — the rest of the bridge) */
const FADE_TICKS = 2 * TICK_HZ;
/** THE QUALITY TIERS: the canvas's pixel ratio (never more than the phone's own) — 2 = FULL SHARPNESS; it steps down only if the phone can't hold 60 */
const TIER_DPR = [1.5, 2, 3];
const q = new URLSearchParams(location.search);
// THE DOOR (P3B — HIGH RISE's + FREEFALL's test pages'): ZERO SERVER CALLS. The page now runs the site's shared audio engine (the
// unlock at the first tap, the sound setting, the music), and a shared module may call the server from wherever it runs (the engine
// COUNTS a leave once, site-wide — one anonymous beacon to /api/log; it reports a cut on a link that says &debug=1): on THIS page
// every request to /api/ stops here, before it leaves the phone — and the debug flag is dropped from the address before the engine
// is ever asked for.
if (q.has('debug')) { try { q.delete('debug'); history.replaceState(null, '', `${location.pathname}${q.toString() ? `?${q}` : ''}`); } catch { /* fine */ } }
const toApi = u => { try { return new URL(String((u && u.url) || u), location.href).pathname.startsWith('/api/'); } catch { return false; } };
const pageFetch = window.fetch.bind(window), pageBeacon = navigator.sendBeacon ? navigator.sendBeacon.bind(navigator) : null;
window.fetch = (u, o) => (toApi(u) ? Promise.reject(new TypeError('this page never calls the server')) : pageFetch(u, o));
if (pageBeacon) navigator.sendBeacon = (u, d) => (toApi(u) ? true : pageBeacon(u, d));
const int = (k, d) => { const v = q.get(k); return v != null && /^\d{1,6}$/.test(v) ? Number(v) : d; };
const app = document.getElementById('app');

// ---- the switches (whole numbers only; anything else = the table's)
const over = {};
for (const [k, key] of [['turn', 'turn'], ['grip', 'grip'], ['assist', 'assist'], ['speed', 'speedPct'], ['from', 'from']]) { const v = int(k, -1); if (v >= 0) over[key] = v; }
// THE STEERING IS TWO THUMBS (P3A — the owner's decision: ONE THUMB / ROAD-AHEAD and the setting are gone; `?steer=` is not read)
const T = tuneOf(over);
const fixedSeed = q.get('seed') != null && /^\d{1,9}$/.test(q.get('seed'));
let seed = fixedSeed ? Number(q.get('seed')) : 1 + Math.floor(Math.random() * 99999);   // (the lab picks a road — never the engine)
const forcedLook = q.get('look') === 'day' || q.get('look') === 'night' ? q.get('look') : '';
const botName = SKILLS[q.get('bot')] ? q.get('bot') : '';
const paint = /^[0-9a-f]{6}$/i.test(q.get('paint') || '') ? `#${q.get('paint')}` : '#ff2fa0';
const pinStage = /^[1-4]$/.test(q.get('stage') || '') ? Number(q.get('stage')) - 1 : -1;
const pinTier = /^[0-2]$/.test(q.get('tier') || '') ? Number(q.get('tier')) : -1, pinDpr = int('dpr', 0), LIVE = q.get('live') === '1';
// P3B — THE STUTTERS' switches: `?soft=0|1|2` pins THE SOFT LEVEL (the soft pass's + the glow's size; without it AUTO: it steps DOWN on
// repeated GPU-side long frames — before the canvas's own sharpness is ever touched) · `?gpu=p3a` the passes as P3A drew them ·
// `?road=whole` the road as P3A built it (the whole window in the frame that needs it) — the A/B of every number of the pass
const pinSoft = /^[0-2]$/.test(q.get('soft') || '') ? Number(q.get('soft')) : -1, GPU_OLD = q.get('gpu') === 'p3a', ROAD_WHOLE = q.get('road') === 'whole';
// P3B — THE SOUND's switches: `?gear=rev` GEAR UP plays its REVERSED take, started early — its end's punch lands on the shift (the
// default: gear-up.mp3, its punch on the shift) · `?crash=b` the crash's glass = sfx-crash's (the default: FREEFALL's shatter)
const GEAR_REV = q.get('gear') === 'rev', CRASH_B = q.get('crash') === 'b';

// ---- the page
const canvas = h('canvas.sw-canvas');
const numEl = h('b.sw-num', '0'), bestEl = h('span.sw-best', '');
// PERFECT (P3A): the word flashes under the score for under a second; a small tally stays under it
const pfEl = h('b.sw-pf', { 'aria-hidden': 'true' }, 'PERFECT'), tallyEl = h('span.sw-tally', { 'aria-live': 'off' }, '');
const hud = h('div.sw-hud', h('div.sw-corners', numEl, h('span.sw-cap', 'CORNERS'), pfEl, tallyEl));
// THE TITLE SCREEN (P2C; laid out again in P3A): THE LOGO up top (the view draws it over its dark band — this is its place on the
// page + its name for a reader), the car parked on the start line, clear in the middle, and BELOW THE CAR: how to play (two lines), ONE
// bar in SIDEWAYS's ELECTRIC VIOLET (the shell's end-screen bar — a rounded rectangle, never a pill; a tap anywhere drives too), the
// best. NOTHING lies over the car (the E2E measures it at 390 / 402 / 430).
const logoEl = h('h1.sw-logo', { 'aria-label': 'SIDEWAYS' });
const drive = h('button.final-bar.sw-drive', { type: 'button' }, h('span.final-bar-t', 'TAP TO DRIVE'));
const hint = h('div.sw-hint', { hidden: true }, h('b', 'HOLD TO DRIFT'), h('span', 'HOLD THE SIDE YOU TURN TO'), drive, bestEl);
// the guide: a faint centre line + the two arrows at the bottom — gone after the run's first few presses
const splitEl = h('div.sw-split', { 'aria-hidden': 'true' }, h('i.sw-split-line'), h('span.sw-split-a.is-l', h('b', '◀'), 'LEFT'), h('span.sw-split-a.is-r', 'RIGHT', h('b', '▶')));
const outNum = h('b.sw-out-num', '0'), outSub = h('span.sw-out-sub', ''), outCap = h('span.sw-out-cap', '0 CORNERS · 0 PERFECTS');
// (NO PILLS: the shell's end-screen BAR — css/components.css .final-bar: a rounded rectangle, the page's ONE main, in SIDEWAYS's ELECTRIC VIOLET)
const again = h('button.final-bar.sw-again', { type: 'button' }, h('span.final-bar-t', 'DRIVE AGAIN'));
const outCard = h('div.sw-out', { hidden: true }, h('h2.sw-out-h', 'OUT'), outNum, outCap, outSub, again);
const tab = h('button.sw-tab', { type: 'button', 'aria-expanded': 'false', 'aria-controls': 'sw-panel' }, h('span', 'LAB'));
const mSound = h('p.sw-line.sw-snd', 'SOUND: opening'), soundBtn = h('button.sw-sw.sw-snd-btn', { type: 'button' }, 'SOUND: the site’s setting — tap to change');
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
  h('span.sw-sw-h', 'GEAR UP (its sound)'), link('gear-up.mp3', { gear: null }), link('reversed (its punch lands on the shift)', { gear: 'rev' }),
  h('span.sw-sw-h', 'THE CRASH (its glass)'), link('FREEFALL’s shatter', { crash: null }), link('sfx-crash', { crash: 'b' }),
  h('span.sw-sw-h', 'CAMERA'), link('normal', { cam: null }), link('calm', { cam: 'calm' }),
  h('span.sw-sw-h', 'GLOW'), link('fixed', { glow: null }), link('P2A (the ghosting)', { glow: 'p2a' }),
  h('span.sw-sw-h', 'NEON (the pair of colours)'), link('the seed’s own: a new pair a GEAR UP', { neon: null }), ...NEONS.map((n, i) => link(n.name.toLowerCase(), { neon: i + 1 })),
  h('span.sw-sw-h', 'THE FIRE (the effects)'), link('on', { fx: null }), link('off (P2C’s picture)', { fx: 0 }), link('the chase lights off', { chase: 0 }),
  h('span.sw-sw-h', 'THE WORLD'), link('on', { world: null }), link('off (P2B’s roadside)', { world: 0 }), link('the GEAR UP’s wave soft (P2C’s)', { gear: 'soft' }),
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
  h('span.sw-sw-h', 'THE SOFT PASS + THE GLOW (their size)'), link('auto', { soft: null }), link('full', { soft: 2 }), link('lower', { soft: 1 }), link('lowest', { soft: 0 }),
  h('span.sw-sw-h', 'THE STUTTERS (the A/B)'), link('now', { gpu: null, road: null }), link('the passes as P3A drew them', { gpu: 'p3a', road: null }), link('the road as P3A built it', { road: 'whole', gpu: null }), link('both as P3A', { gpu: 'p3a', road: 'whole' }),
  h('span.sw-sw-h', 'SEED'), link('a new road each run', { seed: null }), link('keep this road', { seed: String(seed) }),
);
// THE CAR's CREDIT, on the page that serves the car (CC BY: the attribution goes where the work goes — assets/…/CREDITS.md is the repo's copy,
// and a .md never ships: .vercelignore)
const ext = (href, label) => h('a.sw-ext', { href, target: '_blank', rel: 'noopener noreferrer' }, label);
const credit = h('p.sw-credit', 'THE CAR: ', ext('https://poly.pizza/m/7tPSW5UYD20', '“80s Car” by Nick Ladd'), ', licensed under ', ext('https://creativecommons.org/licenses/by/3.0/', 'CC BY 3.0'), ', via Poly Pizza — recoloured, scaled, its lamps lit. THE SKIES + THE CLOUDS: made with Grok for this game. THE ROAD: Asphalt 023 S + Concrete 034 by ambientCG.com (CC0). THE LAMPS + THE SIGNS’ FRAMES: Kenney (www.kenney.nl), CC0 — the chevrons are the game’s own. THE FIRE’s SPRITES: Particle Pack by Kenney (www.kenney.nl), CC0. THE TITLE: made with Grok for this game. THE BRIDGE + THE TOWERS: built in code to the owner’s paintings (bridge concept art made with Grok for this game).');
// THE SOUNDS' CREDITS (P3B — two are CC BY 4.0: the attribution goes where the sound goes; assets/sideways/audio/CREDITS.md is the repo's copy)
const BY4 = 'https://creativecommons.org/licenses/by/4.0/';
const credit2 = h('p.sw-credit', 'THE SOUNDS: THE POP-UP HEADLIGHTS — ', ext('https://freesound.org/people/TurboTheSergal/sounds/523355/', '“Pop up headlights.mp3” by TurboTheSergal'), ', licensed under ', ext(BY4, 'CC BY 4.0'), ' — trimmed, levelled. A BACKFIRE POP — ',
  ext('https://freesound.org/people/klankbeeld/sounds/873008/', '“car pass by - afterfire crackle-tune crackle map anti-lag street - Chr. Huygensweg ‘s-Hertogenbosch -Netherlands 1025 am 261002_00036” by klankbeeld'), ', licensed under ', ext(BY4, 'CC BY 4.0'), ' — cut to one pop, levelled. ',
  'CC0 (Freesound): the engine — “car rev.wav” by erik90 · the tyre squeal — “Chrysler LHS tire squeal 04” by audible-edge · the grip chirp — “tire_skid_02” by loganzsound · the backfires — “S012_Engine_Backfire_Mono.wav” by Pól, “BACKFIRE.ogg” by CeebFrack, “Car Antilag (No cleanup, 32float)” by modusmogulus · the scrape + the rail hit — “S023_Metal_Rail_Scrape_Mono.wav” + “S021_Metal_Impact_Mono.wav” by Pól · the fall — “FallingWhoosh3” by Huglex · the splash — “Big Water Splash” by qubodup · the crash’s other glass — “car crash long 1” by Logicogonist. GEAR UP + the corner’s note: made for this game. The crash’s glass + YOUR BEST: FREEFALL’s + JAYWALK’s own sounds (their credits ride with those games).');
const panel = h('div.sw-panel', { id: 'sw-panel', hidden: true }, h('h3.sw-panel-h', 'THE FEEL METER'), mFps, mPress, mStut, mSound, soundBtn, mGpu, mMode, mSeed, mReplay, switches, credit, credit2);
const stage = h('div.sw-stage', canvas);
app.replaceChildren(stage, logoEl, hud, splitEl, hint, outCard, tab, panel);

// ---- the run
const R = createRun(), K = R.car, S = createCar();
const CALM = q.get('cam') === 'calm';
const D = new Float64Array(DRAWN.n), X = DRAWN.x, Y = DRAWN.y, H = DRAWN.h, V = DRAWN.v;   // the drawn car (the view's input — ONE typed record, for ever)
D[DRAWN.idx] = START_AT; D[DRAWN.fade] = 1; D[DRAWN.stage] = pinStage >= 0 ? pinStage : T.from;
let state = 'load', armed = false, frameNo = 0, shown = -1, shownPf = 0, splitN = 0, progs = 0;
// (ZERO GARBAGE IN PLAY: the clocks are floats that change every frame — in a typed array, never a variable a closure holds: that is a new
//  box on the heap a write)  N: [0] the tick time owed · [1] the last frame's time · [2] the picture's clock, s · [3] when the car was out ·
//  [4] the panel's last paint · [5] this frame's own work, ms · [6] the last write to the page (the HUD's number, a class, the panel) ·
//  [7] the last tier step · [8] the last look change
//  · [9] how much of THE TITLE's logo shows (1 on the start line; it fades out as the run starts)
//  · [10] the picture's clock when the car was out (THE CRASH's clock runs from it) · [11] when the OUT card came up
//  · [12] the phone's own cadence (a slow average of its frame times, ms) · [13] THE SOFT RULE's last step
const N = new Float64Array(14), ACC = 0, LAST = 1, CLOCK = 2, OUT_AT = 3, PANEL_AT = 4, WORK = 5, DOM_AT = 6, TIER_AT = 7, LOOK_AT = 8, TITLE_A = 9, CLOCK_OUT = 10, CARD_AT = 11, CAD = 12, SOFT_AT = 13;
N[TIER_AT] = -1e9; N[LOOK_AT] = -1e9; N[DOM_AT] = -1e9; N[CAD] = TICK_MS; N[SOFT_AT] = -1e9;
let bot = null, view = null, raf = 0, best = 0, bestM = 0, stageW = 1, stageH = 1, settled = false;
// THE SOUND (P3B — sfx.js on the site's shared audio engine; sound is POLISH: every one of these may stay null and the page drives)
let snd = null, AE = null, SF = null, MU = null, MO = null, SS = null, ST = null;
/** `?gear=soft` — the GEAR UP wave's front as soft as P2C had it (P3A: the bridge's flash is bright by default) */
const SOFT = q.get('gear') === 'soft';
/** everything respects the phone's "reduce motion": no slow motion, no shake, no camera drop; the pods are simply up */
const REDUCED = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** YOUR BEST's line is drawn for a best run of at least this many metres (never on the opening straight) */
const BEST_MIN = 90, BEST_KEY = 'sw:lab:bestm';
/** `?neon=1..N` — THE NEON PALETTES: one pair pinned for the whole run (−1: the seed's own progression) */
const pinNeon = /^[1-9]$/.test(q.get('neon') || '') && Number(q.get('neon')) <= NEONS.length ? Number(q.get('neon')) - 1 : -1;
try { best = Number(localStorage.getItem('sw:lab:best')) || 0; bestM = Math.floor(Number(localStorage.getItem(BEST_KEY)) || 0); } catch { /* private mode */ }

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
const stut = { n: 0, worst: 0, worstWhy: 0, worstTick: 0, js: 0, frames: 0 };
/** a long frame is the ROAD's when a window was built whole just before it — or the road's own slice / swap took this long (ms) */
const ROAD_MS = 1.5;
// THE SOFT RULE (P3B — the owner's iPhone: 31 of a run's 40 long frames with our own code at ~1 ms = the GPU): a long frame — against
// the phone's OWN cadence, so a 30 Hz Low Power cap counts none — whose frame before held little of OUR work is the GPU's. SOFT_N of
// them within SOFT_SPAN ms → THE SOFT LEVEL steps down (the soft pass + the glow get smaller: a texture swap, nothing allocated — so it
// is made AT ONCE, in the run), then SOFT_HOLD ms of rest. Only at level 0 does the canvas's own sharpness (the tiers) get judged.
const SOFT_N = 4, SOFT_SPAN = 5000, SOFT_HOLD = 5000, GPU_JS = 5, gAt = new Float64Array(SOFT_N), softI = new Int32Array(2);   // softI: [0] GPU-side long frames this page · [1] the steps made
const softAuto = pinSoft < 0 && !GPU_OLD;
function gpuLate(dt, now, prevWork) {
  if (dt <= 20 || dt <= N[CAD] * 1.5 || prevWork >= GPU_JS) return;
  gAt[softI[0] % SOFT_N] = now; softI[0]++;
  if (softAuto && softI[0] >= SOFT_N && now - gAt[softI[0] % SOFT_N] <= SOFT_SPAN && now - N[SOFT_AT] > SOFT_HOLD && view.soft() > 0) { view.soft(view.soft() - 1); N[SOFT_AT] = now; softI[1]++; }
}
function stutterNow(dt, now, prevWork) {
  const from = now - dt - 3, vw = view.work, p = view.programs();
  const why = now - N[TIER_AT] < 600 ? W_TIER : now - N[LOOK_AT] < 600 ? W_LOOK : vw[1] >= from ? W_PIC : p !== progs ? W_SHADER : vw[0] >= from || vw[3] >= ROAD_MS ? W_ROAD : N[DOM_AT] >= from ? W_DOM : K.gearTick >= 0 && K.t - K.gearTick < 12 ? W_GEAR : W_FRAME;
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
  const vw = view ? view.work : null;
  return `STUTTERS (frames over 20 ms, named) ${stut.n} of ${stut.frames.toLocaleString('en-US')} this run${by}${stut.n ? ` · worst ${stut.worst.toFixed(0)} ms (${WHY[stut.worstWhy]} @t${stut.worstTick}) · last: ${last}` : ''}${vw ? ` · the road’s own work, its worst frame: ${vw[4].toFixed(1)} ms${ROAD_WHOLE ? ' (?road=whole)' : ''}${vw[5] ? ` · ${vw[5]} window${vw[5] === 1 ? '' : 's'} built whole` : ''}` : ''}`;
}
/** THE SOUND LINE: on / off (the site's own setting), what is decoded, GEAR UP's take, each event's last play */
function soundLine() {
  if (!snd) return 'SOUND: none (the sounds did not load — the game drives silent)';
  const st = snd.state(), row = SS && ST ? SS.soundRow(ST.settings).name : '?', np = MU ? MU.nowPlaying() : null;
  let ev = '';
  for (let i = 0; i < HEARD.length; i++) { const n = HEARD[i]; ev += `${i ? ' · ' : ''}${n} ${st.last[n] < 0 ? '—' : `${st.last[n].toFixed(1)} s`} (${st.heard[n]})`; }
  return `SOUND: ${st.unlocked ? 'ON' : AE && AE.audioHushed() ? 'OFF (the site’s sound is off)' : 'waiting for the first tap'} · the site’s setting: ${row} · ${st.decoded} of ${st.of} sounds decoded · GEAR UP: ${GEAR_REV ? `reversed (?gear=rev)${Number.isFinite(st.gearErr) ? ` — its punch landed ${Math.abs(st.gearErr).toFixed(0)} ms ${st.gearErr >= 0 ? 'before' : 'after'} the shift` : ''}` : 'gear-up.mp3'} · the crash’s glass: ${CRASH_B ? 'sfx-crash (?crash=b)' : 'FREEFALL’s shatter'} · music: ${np ? np.id : 'none sounding'} (${musicFor(lookNow || 'night')[0]}) · each event’s last play (the picture’s clock · times): ${ev}`;
}
function paintPanel() {
  const m = readMeter(), i = view ? view.info() : null;
  mFps.textContent = `fps ${m.fps.toFixed(1)} · frame p95 ${m.p95.toFixed(1)} · p99 ${m.p99.toFixed(1)} ms · over 20 ms: ${m.runSpikes} this run`;
  mPress.textContent = m.pn ? `PRESS → DRAWN  p50 ${m.frP50} fr / ${m.pressP50.toFixed(0)} ms · p95 ${m.frP95} fr / ${m.pressP95.toFixed(0)} ms (${Math.min(m.pn, PR)} presses) · from the touch's own stamp: p50 ${m.evP50.toFixed(0)} · p95 ${m.evP95.toFixed(0)} ms` : 'PRESS → DRAWN  (hold to drift: it is timed)';
  mStut.textContent = stutterLine();
  mSound.textContent = soundLine();
  if (i) mGpu.textContent = `${i.calls} draw calls · ${(i.tris / 1000).toFixed(1)}k triangles · ${i.w} × ${i.h} @${i.dpr} (the soft pass ${i.softW} × ${i.softH}) · sharpness ${pinDpr ? `?dpr=${pinDpr}` : `tier ${tiers.get()}${pinTier >= 0 ? ' (pinned)' : ' (auto)'}`} · soft level ${i.soft}${GPU_OLD ? ' (?gpu=p3a)' : pinSoft >= 0 ? ' (pinned)' : ` (auto${softI[1] ? `: ${softI[1]} step${softI[1] === 1 ? '' : 's'} down` : ''})`} · ${i.look}${q.get('car') === 'box' ? ' · box car' : ''}`;
  const sky = SKY[i ? i.look : 'night'][(((D[DRAWN.stage] % 4) + 4) % 4)];
  mMode.textContent = `STEERING: TWO THUMBS — the left half turns left, the right half right · stage ${K.stage + T.from + 1}${K.bridge ? ' · ON A BRIDGE' : ''} · GEAR UPs ${K.stage} · sky ${(((D[DRAWN.stage] % 4) + 4) % 4) + 1} (${sky.name})${pinStage >= 0 ? ' (?stage=)' : ''}${i ? ` · neon ${i.neonName}${pinNeon >= 0 ? ' (?neon=)' : ' (the seed’s)'}` : ''}`;
  mSeed.textContent = `seed ${seed}${fixedSeed ? ' (?seed=)' : ''} · turn ${T.turn} · grip ${T.grip} · straighten ${T.assist} · speed ${T.speedPct} %${T.from ? ` · from stage ${T.from + 1}` : ''}${botName ? ` · bot: ${botName}` : ''}`;
  N[DOM_AT] = performance.now();
}

function begin() {
  resetRun(R, seed, T);
  bot = botName ? createBot(botName, seed) : null;
  N[ACC] = 0; shown = -1; meter.runSpikes = 0; meter.pending = false;
  stut.n = 0; stut.worst = 0; stut.js = 0; stut.frames = 0; cN.fill(0);
  if (view) { view.reset(R.course); view.settle(K.idx, settled ? 2 : 60); settled = true; view.best(bestM >= BEST_MIN ? START_AT + bestM * PER_M : -1); }
  D[DRAWN.out] = 0; D[DRAWN.fade] = 1; D[DRAWN.stage] = pinStage >= 0 ? pinStage : T.from;
  D[DRAWN.run] = 0; D[DRAWN.held] = 0; D[DRAWN.pf] = 0; D[DRAWN.gears] = 0; D[DRAWN.ot] = 0; D[DRAWN.tick] = 0; D[DRAWN.lat] = 0; D[DRAWN.hw] = R.course.pw[K.idx & MASK] / FP;
}
function start() {
  if (state === 'out' || state === 'crash') { if (!fixedSeed) seed++; begin(); }
  state = 'run'; armed = false; N[LAST] = 0; meter.n = 0;      // (the meter's frames are THIS run's: never the page's first second)
  hint.hidden = true; outCard.hidden = true; app.dataset.state = 'run';
  splitN = 0; splitEl.classList.remove('is-gone');
  shownPf = 0; tallyEl.textContent = ''; delete pfEl.dataset.k;
  if (view) progs = view.programs();
  // (THE PAGE IS NOT WRITTEN IN A RUN: an open panel says so once, here, and paints the run's numbers at OUT)
  if (!panel.hidden && !LIVE) mFps.textContent = 'driving — the numbers paint at OUT (the page is not written while the car is driven; ?live=1 paints them live)';
  if (pinTier < 0 && !pinDpr) tiers.flush(performance.now());   // (a quality step that was waiting: made at the start line, never in the run)
}
/** THE OUT CARD comes up: after THE CRASH (1.5 s) — or at once, when a tap skips it */
function showCard() {
  if (state !== 'crash') return;
  state = 'out'; N[CARD_AT] = performance.now();
  outCard.hidden = false; app.dataset.state = 'out'; N[DOM_AT] = N[CARD_AT];
  paintPanel();
}
function onOut() {
  // THE CRASH (P3A): the engine has stopped; the picture carries on for a second and a half — through the barrier, a breath of slow
  // motion as the car tips over the edge, the drop through the clouds, the splash — then the card (a tap skips to it)
  state = 'crash'; N[OUT_AT] = performance.now(); N[CLOCK_OUT] = N[CLOCK]; app.dataset.state = 'crash';
  const r = resultOf(R), log = logOf(R), v = replay(seed, log, T);
  const same = v.ok && v.corners === r.corners && v.outTick === r.outTick && v.hash === r.hash && v.distance === r.distance && v.stage === r.stage && v.perfects === r.perfects;
  // (COLOUR-BLIND: the words + the mark say it, the colour only agrees)
  mReplay.textContent = same
    ? `✓ REPLAY = LIVE — seed ${seed}: ${r.corners} corners · ${r.perfects} PERFECT · ${r.distance} m · ${r.stage} GEAR UP${r.stage === 1 ? '' : 'S'} · out at tick ${r.outTick} · ${log.length} input events · hash ${r.hash.toString(16)}`
    : `✕ REPLAY ≠ LIVE — seed ${seed}: live ${r.corners} / ${r.perfects} / ${r.outTick} / ${r.hash.toString(16)} · replay ${v.ok ? `${v.corners} / ${v.perfects} / ${v.outTick} / ${v.hash.toString(16)}` : `refused (${v.why})`}`;
  mReplay.classList.toggle('is-same', same); mReplay.classList.toggle('is-diff', !same);
  if (!same) { panel.hidden = false; tab.setAttribute('aria-expanded', 'true'); }
  if (r.corners > best) { best = r.corners; try { localStorage.setItem('sw:lab:best', String(best)); } catch { /* private mode */ } }
  // YOUR BEST (per device for now): the furthest a run has come, metres — the next run's gold line
  if (r.distance > bestM) { bestM = r.distance; try { localStorage.setItem(BEST_KEY, String(bestM)); } catch { /* private mode */ } }
  outNum.textContent = String(r.corners);
  outCap.textContent = `${r.corners} CORNER${r.corners === 1 ? '' : 'S'} · ${r.perfects} PERFECT${r.perfects === 1 ? '' : 'S'}`;
  outSub.textContent = `${(r.outTick / TICK_HZ).toFixed(1)} s · ${r.distance} m · best ${best}`;
  D[DRAWN.side] = K.outSide; D[DRAWN.out] = 1; D[DRAWN.run] = 2; D[DRAWN.ot] = 0; D[DRAWN.held] = 0;
  window.__sw.last = { seed, ...r, log, same, stutters: stut.n, why: Object.fromEntries(WHY.map((n, i) => [n, cN[i]])) };
}

// ---- THE INPUT: TWO THUMBS. Every thumb on the glass is remembered with its HALF of the screen: the newest thumb speaks. Four slots,
// made once.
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
/** THE INPUT now: 0 · a side (2 left · 3 right — a thumb's half, an arrow key) */
const inputNow = () => (!armed ? IN_NONE : newest >= 0 ? PSIDE[newest] : keyInp);
const held = () => inputOf(inputNow()) !== IN_NONE;
/** a tap on the OUT card's side of things: DRIVE AGAIN — but not in the card's first 450 ms (a thumb still on the glass) */
const again0 = () => { if (state === 'out' && performance.now() - N[CARD_AT] > 450) start(); };
function press(e) {
  if (state === 'load') return;
  if (state === 'ready') { start(); return; }
  if (state === 'crash') { if (performance.now() - N[OUT_AT] > 250) showCard(); return; }     // (a tap skips THE CRASH: the card, now)
  if (state === 'out') { again0(); return; }
  if (!armed) armed = true;
  if (splitN < 4 && ++splitN === 4) { splitEl.classList.add('is-gone'); N[DOM_AT] = performance.now(); }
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
// a keyboard too (desktop comes free): the left + right arrows (A + D) hold their side; space / enter start a run
const KEYS = new Map([[' ', IN_NONE], ['Enter', IN_NONE], ['ArrowLeft', IN_LEFT], ['ArrowRight', IN_RIGHT], ['a', IN_LEFT], ['d', IN_RIGHT]]);
window.addEventListener('keydown', e => { if (!KEYS.has(e.key) || e.repeat) return; e.preventDefault(); const was = keyInp; keyInp = KEYS.get(e.key); if (was === IN_NONE) press(e); });
window.addEventListener('keyup', e => { if (!KEYS.has(e.key)) return; keyInp = IN_NONE; if (state === 'run') armed = true; });
// the out card's bar + the LAB tab act on their own press + lift (the stage under them never hears it)
again.addEventListener('pointerdown', e => { e.stopPropagation(); });
again.addEventListener('pointerup', e => { e.stopPropagation(); again0(); });
again.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); e.preventDefault(); again0(); } });
// THE TITLE's bar: its own press + lift start the run (a tap anywhere else on the stage does too)
drive.addEventListener('pointerdown', e => { e.stopPropagation(); });
drive.addEventListener('pointerup', e => { e.stopPropagation(); if (state === 'ready') start(); });
drive.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); e.preventDefault(); if (state === 'ready') start(); } });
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
let sunUp = true, lookNow = '', moodsIn = false;
const wantLook = () => forcedLook || resolveLook(currentLook(), sunUp);
function paintLook() {
  const l = wantLook();
  if (l === lookNow || !view) return;
  lookNow = l;
  view.warm(l).then(() => { if (lookNow !== l) return; document.body.dataset.look = l; N[LOOK_AT] = performance.now(); view.setLook(l); });
  if (MU && moodsIn) MU.playMusic(musicFor(l)[0]);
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
  if (state === 'run' && K.t > 20) {
    stut.frames++;
    if (dt > 20) { meter.spikes++; meter.runSpikes++; stutterNow(dt, now, prevWork); }
    gpuLate(dt, now, prevWork);
    if (dt < 60) N[CAD] += (dt - N[CAD]) * 0.04;
  }
  progs = view.programs();
  // the picture's clock (THE CRASH: a breath of slow motion as the car tips over the edge — the whole picture's, its fire + its smoke too)
  N[CLOCK] += dt / 1000 * (state === 'crash' && !REDUCED ? crashScale((now - N[OUT_AT]) / 1000) : 1);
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
    // PERFECT: the word flashes under the score (its animation alone — the two names take turns, so a new one always starts), the tally counts
    if (K.pf !== shownPf) { shownPf = K.pf; tallyEl.textContent = String(shownPf) + ' PERFECT'; pfEl.dataset.k = shownPf & 1 ? 'a' : 'b'; N[DOM_AT] = performance.now(); }
    if (K.st !== ST_RUN) onOut();
  }
  if (state === 'run') {
    // THE DRAWN CAR = the latest tick + the part of the next tick already passed, with the thumb as it is NOW
    const a = N[ACC] / TICK_MS, hNow = bot ? K.inp : inputOf(inputNow());
    copyCar(S, K); step(S, R.course, hNow);
    D[X] = (K.x + (S.x - K.x) * a) / FP; D[Y] = (K.y + (S.y - K.y) * a) / FP; D[H] = (K.h + (S.h - K.h) * a) * RAD_A; D[V] = (K.v + (S.v - K.v) * a) * RAD_A;
    D[DRAWN.idx] = K.idx; D[DRAWN.spd] = K.spd / FP * TICK_HZ; D[DRAWN.out] = 0;
    // THE FIRE's numbers: the thumb as it is drawn, where the car is across the road, the engine's own counts
    D[DRAWN.run] = 1; D[DRAWN.held] = hNow ? 1 : 0; D[DRAWN.lat] = (K.lat + (S.lat - K.lat) * a) / FP; D[DRAWN.hw] = R.course.pw[K.idx & MASK] / FP; D[DRAWN.tick] = K.t; D[DRAWN.pf] = K.pf; D[DRAWN.gears] = K.stage;
    // THE SKY's stage: the GEAR UPs behind the car; a GEAR UP fades into it over the rest of the bridge
    if (pinStage < 0) { D[DRAWN.stage] = K.stage + T.from; D[DRAWN.fade] = K.gearTick < 0 ? 1 : Math.min(1, (K.t - K.gearTick + a) / FADE_TICKS); }
    if (hNow && a > 0.02) turned = true;
  } else if (state === 'out' || state === 'crash') {
    // THE CRASH: the drawn car stays where it was out — the view's crash pose carries it on (D.ot: THE CRASH's own clock, slow motion and all)
    D[DRAWN.ot] = N[CLOCK] - N[CLOCK_OUT];
    if (state === 'crash' && now - N[OUT_AT] >= (REDUCED ? 600 : CRASH.card * 1000)) showCard();
  } else {
    D[X] = K.x / FP; D[Y] = K.y / FP; D[H] = K.h * RAD_A; D[V] = K.v * RAD_A; D[DRAWN.idx] = K.idx; D[DRAWN.spd] = 0; D[DRAWN.out] = 0; D[DRAWN.run] = 0;
  }
  D[DRAWN.t] = N[CLOCK]; D[DRAWN.dt] = dt / 1000;
  // THE TITLE's logo: whole on the start line, gone a quarter of a second into the run (and on the OUT card)
  if (state === 'ready') { if (N[TITLE_A] !== 1) { N[TITLE_A] = 1; view.title(1); } }
  else if (N[TITLE_A] > 0) { N[TITLE_A] = Math.max(0, N[TITLE_A] - dt / 250); view.title(N[TITLE_A]); }
  // THE WAVE: at every GEAR UP the new neon pair runs up the bridge while the sky crossfades (the same two seconds) — view.bridgeFlash
  view.bridgeFlash(state === 'run' && K.gearTick >= 0 ? (K.t - K.gearTick) / FADE_TICKS : -1);
  view.frame(D);
  if (snd) snd.frame(D, K, R.course);
  if (meter.pending && turned) {
    // the frame that DREW the turn has been handed to the GPU: stop the stopwatch
    const i = meter.pn % PR, end = performance.now(); prMs[i] = end - meter.pressAt; prEv[i] = end - meter.pressEv; prFr[i] = frameNo - meter.pressFrame; meter.pn++; meter.pending = false;
  } else if (meter.pending && state !== 'run') meter.pending = false;
  if (!panel.hidden && now - N[PANEL_AT] > 500 && (LIVE || state !== 'run')) { N[PANEL_AT] = now; paintPanel(); }
  N[WORK] = performance.now() - w0;
  // (THE SOFT LEVEL FIRST: the canvas's own sharpness is judged only once the soft pass + the glow are at their lowest — or pinned)
  if (pinTier < 0 && !pinDpr) { tiers.sample(now, N[WORK]); if (!softAuto || view.soft() === 0) tiers.tick(now); }
}

// ---- open: EVERYTHING BUILT + WARMED BEHIND THE OPENING (FREEFALL's rule) — the look's pictures uploaded, a frame of every pass drawn
// (its programs compiled), then TAP TO DRIVE. Nothing is decoded, uploaded or compiled in a run.
window.__sw = { R, T, D, meter, readMeter, state: () => state, seed: () => seed, held, input: inputNow, start, showCard, last: null, view: null, fx: null, snd: null, sfx: null, tiers, calm: CALM, reduced: REDUCED, best: () => ({ corners: best, metres: bestM }),
  soft: () => ({ level: view ? view.soft() : -1, auto: softAuto, late: softI[0], steps: softI[1], cadence: N[CAD] }), gpuLate,
  stutters: () => ({ n: stut.n, frames: stut.frames, road: view ? { worst: view.work[4], whole: view.work[5] } : null, worst: stut.worst, why: Object.fromEntries(WHY.map((n, i) => [n, cN[i]])), list: Array.from({ length: Math.min(stut.n, HLOG) }, (_, k) => { const i = (stut.n - 1 - k) % HLOG; return { ms: hMs[i], js: hJs[i], tick: hTick[i], why: WHY[hWhy[i]] }; }) }) };
// the panel's sound switch = THE SITE's sound setting (the three-way rule: sound on → the music off → all off)
soundBtn.addEventListener('pointerdown', e => e.stopPropagation());
soundBtn.addEventListener('pointerup', e => { e.stopPropagation(); if (!SS || !ST) return; const t = SS.soundTap(ST.settings); ST.updateSettings(t.patch); soundBtn.textContent = `SOUND: ${t.say} — tap to change`; paintPanel(); });
(async () => {
  let car, props;
  // THE SOUND (P3B): the shared engine, the game's sounds + the music are asked for AT ONCE (beside the pictures); the bytes are
  // fetched + DECODED behind the opening — nothing is fetched, decoded or loaded in a run. Any of it failing = a silent game.
  const sounds = Promise.all([lazyImport(import('../../audio/engine.js'), '../../audio/engine.js'), lazyImport(import('./sfx.js'), './sfx.js'), lazyImport(import('../../audio/music.js'), '../../audio/music.js'), lazyImport(import('../../audio/mood.js'), '../../audio/mood.js'), lazyImport(import('../../audio/sound-state.js'), '../../audio/sound-state.js'), lazyImport(import('../../audio/settings.js'), '../../audio/settings.js')])
    .then(m => { [AE, SF, MU, MO, SS, ST] = m; AE.installAudio(); SF.fetchSounds(); return true; }, () => false);
  try { car = q.get('car') === 'box' ? boxCar() : await loadCar(); } catch { car = boxCar(); app.dataset.car = 'box'; }
  // THE ROADSIDE's models (the lamp, the sign's frame): plain stand-ins if they will not load — never a dead page
  try { props = await loadProps(); } catch { props = boxProps(); app.dataset.props = 'box'; }
  try { view = createView({ canvas, car, props, antialias: q.get('aa') == null ? null : q.get('aa') === '1', glow: q.get('glow') === 'p2a' || q.get('glow') === 'flat' ? q.get('glow') : '', calm: CALM, world: q.get('world') !== '0', neon: pinNeon, flash: SOFT ? 0.35 : 0.9, fx: q.get('fx') !== '0', chase: q.get('chase') !== '0', reduced: REDUCED, road: ROAD_WHOLE ? 'whole' : '', gpu: GPU_OLD ? 'p3a' : '', soft: pinSoft }); }
  catch { app.replaceChildren(h('p.sw-nogl', 'This browser can’t draw the lab (no WebGL).')); return; }
  view.setPaint(paint);
  window.__sw.view = view; window.__sw.fx = view.fx;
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
  // P3B — THE ROAD's OTHER SET of buffers + EVERY SOFT LEVEL's targets are drawn into here, behind the opening: the first swap of a
  // run and a step of the soft rule then hand the GPU nothing new
  // (a frame of the page between them: the GPU takes each in turn — five pictures handed over in one go would still be in its queue
  //  when the run starts)
  view.frame(D);
  await new Promise(r => requestAnimationFrame(r));
  view.flip(); view.frame(D);
  await new Promise(r => requestAnimationFrame(r));
  for (let l = 0; l < 3; l++) { view.warmSoft(D, l); await new Promise(r => requestAnimationFrame(r)); }
  await new Promise(r => requestAnimationFrame(r));
  progs = view.programs();
  if (await sounds) {
    try {
      await SF.whenReady(1500);
      snd = SF.createSound({ fx: view.fx, D: DRAWN, rev: GEAR_REV, crashB: CRASH_B, music: { duck: MU.duckMusic, level: MU.musicDuckLevel } });
      window.__sw.snd = snd; window.__sw.sfx = SF; window.__sw.audio = AE; window.__sw.music = MU;
      // THE MUSIC by THE GAME LOOK (the shared music system's mood decks — sounds.js#MUSIC: day = DAY, night = LATE NIGHT); it starts
      // with the first tap (the shared unlock), under the car's sounds
      MO.loadMoodMusic().then(d => {
        if (!d) return;
        // (a song's file by its id — the app's own registration: app.js, /board)
        MU.registerTracks(Object.fromEntries(Object.keys(d.songs).map(id => [`m:${id}`, id])));
        for (const md of ['day', 'late']) MU.setListProvider(`mood:${md}`, prev => { const id = MO.nextForDevice(md, prev && prev.replace(/^m:/, '')); return id ? `m:${id}` : null; });
        moodsIn = true; const l = lookNow || 'night'; MU.playMusic(musicFor(l)[0]);
      }, () => { /* silent: music is polish */ });
    } catch { snd = null; }
  }
  if (best) bestEl.textContent = `best ${best}`;
  if (q.get('panel') === '1') toggle(true);
  state = 'ready'; hint.hidden = false; app.dataset.state = 'ready'; fit();
  if (botName) start();
  raf = requestAnimationFrame(frame);
})();
