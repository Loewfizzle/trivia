// COAST CLEAR — THE SCREEN (CC1 + CC2 — docs/coastclear.md "The screen"). Renders purely from the RUN the server hands back (judge.start → the
// opening + the record so far; every dig / chord answer folded in with logic.js#foldAnswer): the sign, the status row (the TIME in plain neon
// type, THREE drawn searchlights — lit = spotted —, a drawn buoy + the buoys left), the 9 × 12 harbor, the DIG / BUOY switch in the thumb zone.
// THE INSTANT FEEL: a tap presses the tile down AT ONCE (+ a soft pending shimmer) and its request fires at once; the number pops in the moment
// its answer lands; a flood ripples outward from the tapped cell; buoys are the phone's own (instant, kept per device for the day). DFIX3 —
// COALESCED MOVES: taps made while an answer is in flight QUEUE and go out TOGETHER in the next call (judge.moves — one invocation answers several
// cells; nothing waits on purpose: the first tap always fires at once; the answers fold in in order). A dropped connection → the call retries (a
// repeat is free on the server); a quiet RECONNECTING line only past ~2 s. The clock = SERVER time (the start's + every answer's `now`), the
// pauses stopped, + 30 s a spot. `&debug=1` logs every tap → number time + the server's Server-Timing phases (the hook: __coastclear.taps()).
// CC2: GETTING SPOTTED (a white searchlight BEAM sweeps in from off-screen and lands on the cell — the gold burst, the siren blip, "+30 s"
// floating up, a status lamp lights; play never stops) · CAUGHT (three beams converge on the last cell, one red pulse, the firmer siren) ·
// THE END SCREENS (the board + the switch leave: COAST CLEAR with the lighthouse sweep · CAUGHT in red; the finished harbor shrunk; SHARE;
// NEXT HARBOR IN) · THE DAY LOOK (css/coastclear.css retokens under body[data-look] — the game draws no switch, it re-themes live) · the sounds.
//   createView() → { mount(el, state), update(state), unmount() }   state.game = the run shell (daily.create / start) · state.judge = a judge
//   (the preview's fake; default THE API JUDGE — judge.js) · state.any = COAST CLEAR ANY TIME (js/games/ccsolo/view.js — its beacons' key, its end; the
//   daily never has it) · window.__coastclear = the test hook (the preview + the E2E)
import { h, clear, reducedMotion } from '../../ui/dom.js';
import { PING_MS, SURF_MS, digOnOf, downAct } from './logic.js';
import { foldAnswer, emptyView, clockMs, finalMs, fmtClock, buoysLeft, chordTargets, nbOf, endLineNb, shareLine, shareInputs, MAX_SPOTS, W, H, LIGHTS, SPOT_S } from './logic.js';
import { retryable, recordFinish, tickBack, endShare, NOT_RECORDED } from '../../daily/end.js';
import { endKeys, tapGuard } from '../../daily/end-keys.js';   // (THE END KEYS: SHARE + BACK as parts of the machine; no accidental tap)
import { runDayKey } from '../../daily/clock.js';
import { keepFoot, footColour } from '../../daily/foot.js';   // (NOTHING CUT OFF: only the height the phone really shows + the strip's colour)
import { createApiJudge } from './judge.js';
import { ccSfx, ccSfxBytes, ccSfxStop } from './sfx.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { ccEndResult } from './end-card.js';   // (FIXES R2: THE END SCREEN's result — ONE builder, shared with TAP A TICKET's sheet)
import { createScene } from './scene.js';      // (THE RADAR — the painted console)
import { fitOf, wellOf, topRect, endFitOf, LOOKS } from './fit.js';
import { PICS, PX_PT } from './art.js';
import { sheet, drawRow, segSheet, drawSeg, ledTime, ledCount, LED_INK, LED_GHOST, LED_DH, LED_CX } from './glyphs.js';
import { createBoardCanvas } from './board.js';   // (THE RADAR — the squares DRAWN on one canvas: zero layout, zero decode, few layers)   // (ZERO LAYOUT + ZERO DECODE IN PLAY: the digits + the LED glyphs drawn once, copied canvas → canvas)

export const LONG_MS = 380;           // a long-press = a buoy (in DIG mode — CC_DIG_ON 'up' only)
export const TOUCH_MS = 260;          // DAILY A — the touched tile's pulse (the ticket's colour)
export const RIPPLE_MS = 30;          // the flood: one ring outward every 30 ms
export const SLOW_MS = 2000;          // an answer this late → the quiet RECONNECTING line
// CC2 — GETTING SPOTTED's beats: the beam's sweep in (it lands on the cell), its hold on the cell, its fade; CAUGHT's converge + pulse
export const SWEEP = Object.freeze({ travel: 700, hold: 280, fade: 420, stagger: 90, pulse: 620, caughtEnd: 1500 });
export const LEAVE_MS = 320;          // the board + the switch animate out before the end screen comes in
export const WASH_MS = 1100;          // THE RADAR — WIN: the green COAST CLEAR wash across the board before the end screen
export const MAX_BATCH = 12;          // DFIX3 — the most queued taps one coalesced call carries (api/daily.js#MAX_BATCH)
const MOVE_PX = 12;                   // a finger that slides this far is not a tap

const SVGNS = 'http://www.w3.org/2000/svg';
// THE RADAR — ZERO LAYOUT IN PLAY (THE PASSWORD's bar): every square is built ONCE with all its pieces (the cleared face, the digit, the BEACON —
// an orange ring + its core, the SPOTTED contact — a red cross-hair, the sonar ping's two rings, the touch pulse) and a move only flips classes
// / a data attribute (a paint) or runs a Web Animation on transform + opacity — never an element added, never a text changed, never a read.
const DIGITS = '12345678';
const DIGIT_INK = ['#4fd8ff', '#5ef08a', '#ff5ac0', '#ffe14d', '#ff9a4d', '#c49bff', '#ff6464', '#ffffff'];   // (1 cyan · 2 green · 3 pink · 4 yellow · 5+ — today's order, phosphor-bright)
// THE LED WINDOWS (RADAR POLISH — the owner, Dec 20 late): real 7-segment digits, DRAWN (glyphs.js#segSheet) — the time red, the beacons left
// amber; every digit POSITION always there (its unlit segments a faint ghost — "88:88", "88"); the digit's height a share of its window's
const MONO = H => `700 ${Math.round(H * 0.66)}px "JetBrains Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace`;
const anim = (el, kf, o) => { try { return el && el.animate ? el.animate(kf, o) : null; } catch { return null; } };

export { PING_MS, SURF_MS };

export function createView() {
  let root = null, st = null, judge = null, gone = false, foot = null;
  let view = emptyView(), om = new Map(), ls = new Set(), ready = false, mode = 'dig', day = null, doneScore = null, finished = null, ended = false;
  let buoys = new Set(), pending = new Set(), inflight = new Map(), seq = 0, offset = 0, bestRtt = Infinity, net = false;
  let queue = [], flying = false, calls = 0;   // DFIX3 — the taps waiting for the next call; one coalesced call in flight at a time; the calls made
  const taps = [];                             // the dev-only timing: { cell, ms: the tap → its number on screen, server: Server-Timing's phases }
  let pings = 0, downs = 0, touches = 0, touched = 0;   // (DAILY A — the moves fired on a DOWN; the touches THE TOUCH GUARD let go; the pulses)
  let timers = [], tickT = 0, netT = 0, clockT = 0, press = null;
  const landing = new Set();      // CC2: lights the server has named whose beam is still on its way (painted lit when it lands)
  let beams = 0;                  // beams in flight (the hook + the E2E)
  const rtts = [];
  const els = {}, cells = [];
  const later = (fn, ms) => { const t = setTimeout(() => { timers = timers.filter(x => x !== t); if (!gone) fn(); }, ms); timers.push(t); return t; };
  const wait = ms => new Promise(res => later(res, ms));
  const serverNow = () => Date.now() + offset;
  /** COAST CLEAR ANY TIME's own parts (ccsolo/view.js) | null: the daily */
  const any = () => (st && st.any) || null;
  /** the view + its two lookups (the opened cells, the spotted lights) — always replaced together, never mutated */
  const setView = v => { view = v; om = new Map(v.open); ls = new Set(v.lit); };
  /** the spots the screen SHOWS (a light whose beam hasn't landed yet isn't counted on screen — the clock + the lamps jump when it lands) */
  const shownSpots = () => Math.max(0, view.spots - [...landing].filter(c => ls.has(c)).length);

  function build() {
    // THE RADAR (the owner, Dec 20): Grok's painted console fills the screen (scene.js); the game draws only the live pieces into its painted
    // shapes, where THE FIT (fit.js — a ResizeObserver, never a read in play) puts them: the board on the screen face, the time in the LED window,
    // the beacons left in the counter window, the three warning lamps (the -lit painting's domes), DIG / BEACON as backlit glass in the wells
    scene = createScene({ onShown: () => { if (root) root.classList.remove('cc-bare'); paintFoot(); if (any()) any().onShown(); } });
    els.safe = h('i.cc-safe', { 'aria-hidden': 'true' });
    els.sign = h('h1.cc-sign.cc-sr', 'COAST CLEAR');   // (painted on the name plate — said to a screen reader only)
    els.head = h('header.cc-head', els.sign);
    // the time (red LED digits) + the beacons left (amber) — one per look: each painting's windows sit in their own places
    // (each a row of glyph slots — ZERO LAYOUT: a tick sets the slots' frames, never a text)
    els.leds = Object.fromEntries(LOOKS.map(k => [k, h('div.cc-led', { dataset: { k }, role: 'timer', 'aria-label': 'the time' }, h('canvas.cc-lc'))]));
    els.ctrs = Object.fromEntries(LOOKS.map(k => [k, h('div.cc-ctr', { dataset: { k }, 'aria-label': 'beacons left' }, h('canvas.cc-lc'))]));
    els.spots = Array.from({ length: MAX_SPOTS }, () => h('i.cc-spot'));
    els.status = h('div.cc-status', { role: 'status' }, ...LOOKS.map(k => els.leds[k]), ...LOOKS.map(k => els.ctrs[k]),
      h('div.cc-st-spots.cc-sr', { 'aria-label': 'spotted' }, ...els.spots));
    els.board = h('div.cc-board', { role: 'grid', 'aria-label': 'the harbor' });
    els.board.style.setProperty('--cc-cols', String(view.w || W));
    els.water = h('div.cc-water', { 'aria-hidden': 'true' });
    for (let i = 0; i < (view.w || W) * (view.h || H); i++) {
      const c = h('div.cc-cell', { role: 'gridcell', 'data-i': String(i) });   // (a tap target + the state a test / a screen reader reads — the canvas draws it)
      cells.push(c); els.board.append(c);
    }
    els.note = h('div.cc-note', { role: 'status', 'aria-live': 'polite' });
    // DFIX3 — THE ONE-TIME HINT (state.hint — the DAILY screen hands it in on a player's first COAST CLEAR): one calm line across the screen's
    // foot (never a tap taken), gone once the first dig reveals a number (the run host then marks it seen on the server — never again)
    els.hint = h('p.cc-hint', { hidden: !(st && st.hint) }, st && st.hint ? String(st.hint) : '');
    // the radar's own light: the slow sweep turning across the screen + the faint scanlines (static) + the screen's red pulse (CAUGHT) + the
    // green COAST CLEAR wash (WIN) — every one on the GPU (transform / opacity)
    els.sweep = h('i.cc-sweep', { 'aria-hidden': 'true' });
    els.scan = h('i.cc-scanl', { 'aria-hidden': 'true' });
    els.red = h('i.cc-red', { 'aria-hidden': 'true' });
    els.wash = h('i.cc-wash', { 'aria-hidden': 'true' }, h('i.cc-wash-band'), h('b.cc-wash-t', 'COAST CLEAR'));
    // THE BOARD CANVAS (board.js) under the tap targets; over it the beacons' pulsing cores, the sonar pings + the touch pulses — a few pieces
    // built once, moved by transform (each its own small layer)
    bc = createBoardCanvas({ cols: view.w || W, rows: view.h || H, stateOf });
    els.cores = Array.from({ length: view.lights || LIGHTS }, () => h('i.cc-core', h('i.cc-core-d')));
    els.pings = Array.from({ length: 3 }, () => h('i.cc-pg', h('i.cc-pa'), h('i.cc-pb')));
    els.touches = Array.from({ length: 3 }, () => h('i.cc-tc'));
    els.over = h('div.cc-over', { 'aria-hidden': 'true' }, ...els.cores, ...els.pings, ...els.touches);
    els.face = h('div.cc-face', els.water, bc.el, els.over, els.board, els.sweep, els.scan, els.red, els.wash, els.hint);
    // DIG / BEACON: backlit glass set INTO the two painted wells (the traced openings — one glass per look, the look on screen shows); the tap
    // area = the whole well
    els.dig = h('button.cc-mode-b', { type: 'button', 'data-m': 'dig', 'aria-label': 'DIG', onclick: () => pickMode('dig') });
    els.buoy = h('button.cc-mode-b', { type: 'button', 'data-m': 'buoy', 'aria-label': 'BEACON', onclick: () => pickMode('buoy') });
    glassIn(els.dig, 'left', ['DIG']); glassIn(els.buoy, 'right', ['BEACON']);
    els.mode = h('div.cc-mode', { role: 'radiogroup', 'aria-label': 'what a tap does' }, els.dig, els.buoy);
    els.end = h('div.cc-end', { role: 'dialog', 'aria-label': 'the result', hidden: true });
    els.play = h('div.cc-play', els.face);   // (THE RADAR: the LED + the counter stay lit on the end screens — the status sits outside the play)
    // the light show's own layer over everything (the drone's spotlight, the pools, the "+30 s") — never takes a tap
    els.fx = h('div.cc-fx', { 'aria-hidden': 'true' });
    // THE DRONE's SPOTLIGHT rigs (three — CAUGHT converges three), the pool on the cell, "+30 s": built once, moved by transform
    els.beams = Array.from({ length: 3 }, () => h('i.cc-beam', h('i.cc-beam-l', h('i.cc-beam-h'))));
    els.pool = h('i.cc-pool'); els.float = h('i.cc-float', `+${SPOT_S} s`);
    els.fx.append(...els.beams, els.pool, els.float);
    root.classList.add('cc-screen', 'cc-bare');   // (the pieces wait for the painting's first frame — NEVER REVEAL UNBAKED)
    root.append(scene.el, els.safe, els.head, els.status, els.play, els.note, els.mode, els.end, els.fx);
    guard = tapGuard(els.end);   // (from the mount: a finger may be down as the run ends)
    watchFit();
    els.board.addEventListener('pointerdown', onDown);
    els.board.addEventListener('pointermove', onMove);
    els.board.addEventListener('pointerup', onUp);
    els.board.addEventListener('pointercancel', onCancel);
    els.board.addEventListener('contextmenu', e => e.preventDefault());
    setMode(mode);
    // the console's look (body[data-look]) → the painting (a crossfade once decoded); the other look fetched early (never shown by that)
    scene.set(lookNow());
    lookMo = new MutationObserver(() => { if (scene) scene.set(lookNow()); });
    lookMo.observe(document.body, { attributes: true, attributeFilter: ['data-look'] });
    later(() => { if (scene) scene.preload(lookNow() === 'day' ? 'night' : 'day'); }, 1500);
  }

  /** THE GLASS (THE RADAR): a backlit glass set INTO a painted well (`side`) — one per look, each a dark + a lit layer (an svg in the well's traced
   *  outline + its word, one line or two). DIG / BEACON in play; SHARE / BACK TO THE DAILIES on the end screen: the same parts */
  function glassIn(b, side, lines) {
    b.dataset.side = side; b.dataset.lines = String(lines.length);
    for (const k of LOOKS) {
      const layer = lit => {
        const path = document.createElementNS(SVGNS, 'path'), rim = document.createElementNS(SVGNS, 'path');
        path.setAttribute('class', 'cc-gl-face'); rim.setAttribute('class', 'cc-gl-rim');
        const sv = document.createElementNS(SVGNS, 'svg'); sv.setAttribute('class', 'cc-gl-svg'); sv.setAttribute('aria-hidden', 'true'); sv.append(path, rim);
        return h(`span.cc-gl${lit ? '.cc-gl-lit' : '.cc-gl-dark'}`, sv, h('span.cc-gl-t', lines.length > 1 ? lines.map(t => h('span.cc-gl-l', t)) : lines[0]));
      };
      b.append(h('span.cc-glass', { dataset: { k } }, layer(false), layer(true)));
    }
    return b;
  }
  /** its place at THE FIT: the glass = the look's own outline, the button = the union of both looks' wells (+ the lip) — the whole well taps */
  function placeGlass(b2) {
    const s = fit.s, side = b2.dataset.side, g = Object.fromEntries(LOOKS.map(k => [k, wellOf(fit, k, side)])), two = b2.dataset.lines === '2';
    const pad = 6 * s, x0 = Math.min(...LOOKS.map(k => g[k].x)) - pad, y0 = Math.min(...LOOKS.map(k => g[k].y)) - pad;
    const x1 = Math.max(...LOOKS.map(k => g[k].x + g[k].w)) + pad, y1 = Math.max(...LOOKS.map(k => g[k].y + g[k].h)) + pad;
    Object.assign(b2.style, { left: px(x0), top: px(y0), width: px(x1 - x0), height: px(y1 - y0) });
    for (const gl of b2.querySelectorAll('.cc-glass')) {
      const q = g[gl.dataset.k], one = Math.max(15, Math.min(q.h * 0.3, 18.5 * s));
      Object.assign(gl.style, { left: px(q.x - x0), top: px(q.y - y0), width: px(q.w), height: px(q.h), fontSize: px(two ? Math.max(14, Math.min(one, q.h * 0.27, q.w * 0.125)) : one) });
      for (const sv of gl.querySelectorAll('svg')) {
        sv.setAttribute('viewBox', `0 0 ${q.w.toFixed(2)} ${q.h.toFixed(2)}`);
        sv.setAttribute('width', q.w.toFixed(2)); sv.setAttribute('height', q.h.toFixed(2));
        for (const p of sv.children) p.setAttribute('d', q.d);
      }
    }
  }

  // ---- THE FIT (THE RADAR — fit.js): the screen's size → the painted console's place → every live piece, in px. ONE ResizeObserver (a
  // resize, a turn, the safe areas) — never a read in a frame loop. The squares come from the fit (THE SQUARE RULE: never under today's).
  let fitRO = null, fit = null, scene = null, lookMo = null, bc = null;
  function watchFit() {
    if (typeof ResizeObserver !== 'function') return;
    fitRO = new ResizeObserver(([e]) => layout(e.contentRect.width, e.contentRect.height));
    fitRO.observe(root);
  }
  const px = v => `${v.toFixed(2)}px`;
  /** the strip under the page (an iPhone's short one): the painting's own colour where the screen cuts it */
  const paintFoot = () => { if (foot && fit && scene) { const k = scene.name(); foot.paint(footColour('coastclear', k, (fit.H - fit.bot[k].y) / fit.s)); } };
  function layout(Wd, Hd) {
    if (!root || !(Wd > 0) || !(Hd > 0)) return;
    const cs = getComputedStyle(els.safe);
    fit = fitOf({ W: Wd, H: Hd, safeT: parseFloat(cs.paddingTop) || 0, safeB: parseFloat(cs.paddingBottom) || 0 });
    const { face: f, board: b, s } = fit;
    root.style.setProperty('--u', String(s));
    root.style.setProperty('--cc-cell', px(b.c));
    root.style.setProperty('--cc-gap', px(b.g));
    scene.layout(fit); paintFoot();
    Object.assign(els.face.style, { left: px(f.x), top: px(f.y), width: px(f.w), height: px(f.h) });
    Object.assign(els.board.style, { left: px(b.x - f.x), top: px(b.y - f.y), width: px(b.w), height: px(b.h) });
    Object.assign(els.water.style, { left: px(b.x - f.x), top: px(b.y - f.y), width: px(b.w), height: px(b.h) });
    Object.assign(bc.el.style, { left: px(b.x - f.x), top: px(b.y - f.y) });
    Object.assign(els.over.style, { left: px(b.x - f.x), top: px(b.y - f.y), width: px(b.w), height: px(b.h) });
    for (const e of [...els.cores, ...els.pings, ...els.touches]) Object.assign(e.style, { width: px(b.c), height: px(b.c) });
    for (const [i, k] of coreOf) placeAt(els.cores[k], i);
    bc.layout({ c: b.c, g: b.g, w: b.w, h: b.h, dpr: Math.min(3, globalThis.devicePixelRatio || 1), digits: null });
    for (const k of LOOKS) {
      const p = PICS[k];
      for (const [el, box, w] of [[els.leds[k], p.led, 'led'], [els.ctrs[k], p.ctr, 'ctr']]) {
        const r = topRect(fit, box);
        r.x = fit.ox + LED_CX[k][w] * (s / PX_PT) - r.w / 2;   // (RADAR POLISH: centred on the painted glass, not the trace's box)
        Object.assign(el.style, { left: px(r.x), top: px(r.y), width: px(r.w), height: px(r.h), fontSize: px(r.h * 0.66) });
      }
    }
    // the glass in each well (the look's own outline), the button = the union of both looks' wells (+ the lip) — the whole well taps
    for (const b2 of [els.dig, els.buoy, ...(els.endKeys || [])]) placeGlass(b2);
    // the end screen: the result on the whole screen face (THE END STACK, fit.js#endFitOf: centred, the harbor's squares as big as it gives); SHARE +
    // BACK TO THE DAILIES = the two wells' own glass (placed above)
    const ef = endFitOf(fit), efr = endFitOf(fit, { rec: true }), efa = endFitOf(fit, { any: true });
    for (const [k, v] of [['--cc-face-x', f.x], ['--cc-face-y', f.y], ['--cc-face-w', f.w], ['--cc-face-h', f.h],
      ['--cc-end-pt', ef.top - f.y], ['--cc-end-pb', f.y + f.h - ef.bot], ['--cc-end-cell', ef.cell], ['--cc-end-cell-rec', efr.cell], ['--cc-end-cell-any', efa.cell], ['--cc-end-gap', ef.gap]]) root.style.setProperty(k, px(v));
    endFit = { cell: ef.cell, cellRec: efr.cell, stack: ef.h, room: ef.bot - ef.top };
    fitted = { cell: b.c, gap: b.g, s, give: fit.give, board: { x: b.x, y: b.y, w: b.w, h: b.h } };
    // THE SPOTLIGHT rigs (one size: the screen's diagonal long, three squares wide), the pool (two and a half squares)
    const BW = Math.hypot(fit.W, fit.H) * 1.5, BH = b.c * 3.2, PS = b.c * 2.6;
    els.fx.dataset.bw = String(BW); els.fx.dataset.bh = String(BH); els.fx.dataset.pool = String(PS);
    for (const r of els.beams) Object.assign(r.style, { width: px(BW), height: px(BH) });
    Object.assign(els.pool.style, { width: px(PS), height: px(PS) });
    glyphSheets();
  }
  /** THE GLYPH SHEETS (a resize only): the board's digits at the square's size, each look's LED + counter at its window's height — decoded
   *  before they're shown (every box shows frame 0, the blank, from the start: nothing decodes in play) */
  let sheetN = 0;
  let digS = null;
  const ledS = {}, ctrS = {};
  async function glyphSheets() {
    const my = ++sheetN, dpr = Math.min(3, globalThis.devicePixelRatio || 1), b = fit.board;
    try { if (document.fonts && document.fonts.load) await Promise.race([document.fonts.load(MONO(64)), new Promise(r => setTimeout(r, 1200))]); } catch { /* the fallback mono */ }
    if (my !== sheetN || gone) return;
    digS = sheet({ chars: DIGITS, colors: DIGIT_INK, font: MONO, glow: 0.1, w: b.c, h: b.c, dpr, dy: 0.04 });
    bc.setDigits(digS);
    for (const k of LOOKS) {
      const p = PICS[k];
      for (const [box, rect, ink, S] of [[els.leds[k], topRect(fit, p.led), LED_INK.time, ledS], [els.ctrs[k], topRect(fit, p.ctr), LED_INK.count, ctrS]]) {
        S[k] = segSheet({ ink, ghost: LED_GHOST[k], h: rect.h * LED_DH, dpr });
        const cv = box.firstChild, W2 = Math.round(rect.w * dpr), H2 = Math.round(rect.h * dpr);
        if (cv.width !== W2 || cv.height !== H2) { cv.width = W2; cv.height = H2; }
      }
    }
    clockText = ''; leftText = ''; paintAll();
    nextSheet();
  }
  let fitted = null, endFit = null, guard = null;
  const lookNow = () => (document.body.dataset.look === 'day' ? 'day' : 'night');

  // ---- painting ----------------------------------------------------------------------------------------------------------------------
  /** one cell from the view (opts.delay: the ripple's wait before it pops; opts.pop: animate it in) */
  function paintCell(i, { pop = false, delay = 0, burst = false, surf = false } = {}) {
    const c = cells[i];
    if (!c) return;
    const n = om.get(i), coming = landing.has(i), lit = ls.has(i) && !coming, b = buoys.has(i) && n == null && !ls.has(i);
    // (DAILY A — THE DIGGING STATE: a cell the server is answering, or — 'up' — a finger still down on it that will dig on the lift)
    const waiting = (pending.has(i) && n == null && !ls.has(i)) || coming || (press?.i === i && press.dig && n == null && !ls.has(i));
    c.classList.toggle('is-open', n != null);
    c.classList.toggle('is-lit', lit);
    c.classList.toggle('is-buoy', b);
    c.classList.toggle('is-wait', waiting);
    if (!waiting && press?.i !== i) c.classList.remove('is-press');
    const nv = n != null ? String(n) : '';
    if (c.dataset.n !== nv) c.dataset.n = nv;
    if (bc) {
      bc.mark(i);
      if (lit && burst) bc.burst(i);
      if (surf && n != null) bc.surf(i);   // (DFIX5 — THE NUMBER SURFACES: the tapped cell's own number rises the moment its answer lands)
      else if (pop && n != null) bc.pop(i, delay);
    }
    core(i, b);
    c.setAttribute('aria-label', lit ? 'a searchlight' : n != null ? (n ? `${n}` : 'calm water') : b ? 'a beacon' : 'water');
  }
  function paintAll() { for (let i = 0; i < cells.length; i++) paintCell(i); paintStatus(); }
  /** what the canvas draws for a square (board.js reads it each time it redraws one) */
  function stateOf(i) {
    const n = om.get(i), lit = ls.has(i) && !landing.has(i), c = cells[i];
    const wait = (pending.has(i) && n == null && !ls.has(i)) || landing.has(i) || (press?.i === i && press.dig && n == null && !ls.has(i));
    return { open: n != null, n, lit, buoy: buoys.has(i) && n == null && !ls.has(i), wait, press: !!c && c.classList.contains('is-press') };
  }
  /** a beacon's core (pulsing on its own layer over the canvas): one of the harbor's lights, given to a beaconed square, moved there by transform */
  const coreOf = new Map();
  function core(i, on) {
    const k = coreOf.get(i);
    if (on && k == null) {
      const used = new Set(coreOf.values()), free = els.cores.findIndex((_, j) => !used.has(j));
      if (free < 0) return;
      coreOf.set(i, free); placeAt(els.cores[free], i); els.cores[free].classList.add('is-on');
    } else if (!on && k != null) { coreOf.delete(i); els.cores[k].classList.remove('is-on'); }
  }
  /** a piece over a square: translate to its top-left (THE FIT — never a read) */
  function placeAt(el, i) {
    if (!fit) return;
    const b = fit.board, w = view.w || W, x = (i % w) * (b.c + b.g), y = Math.floor(i / w) * (b.c + b.g);
    el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    el.dataset.i = String(i);
  }
  function paintStatus() {
    const shown = shownSpots();
    els.spots.forEach((s, k) => s.classList.toggle('is-on', k < shown));
    if (scene) scene.lit(shown);   // (the warning lamps: the next one lights as a spot lands)
    const left = String(Math.max(0, buoysLeft(view, [...buoys].filter(i => !om.has(i) && !ls.has(i)).length)));
    if (left !== leftText) { leftText = left; for (const k of LOOKS) drawSeg(els.ctrs[k].firstChild, ctrS[k], ledCount(+left)); }
    paintTime();
  }
  let clockText = '', leftText = '';
  function paintTime() {
    // THE TWO CLOCKS (Dec 23): a run that is OVER shows the result's own time (finalMs — to the nearest second); the running clock rounds down
    const v = { ...view, spots: shownSpots() }, t = fmtClock(!ready ? 0 : view.done && view.finishedAt ? finalMs(v) : clockMs(v, serverNow()));
    if (t === clockText) return;
    clockText = t;
    for (const k of LOOKS) { drawSeg(els.leds[k].firstChild, ledS[k], ledTime(t)); els.leds[k].setAttribute('aria-label', `the time ${t}`); }
  }

  function setMode(m) {
    mode = m === 'buoy' ? 'buoy' : 'dig';
    for (const b of [els.dig, els.buoy]) { const on = b.dataset.m === mode; b.classList.toggle('is-on', on); b.setAttribute('aria-checked', String(on)); b.setAttribute('role', 'radio'); }
    if (root) root.dataset.mode = mode;
  }
  /** the player flips the switch (the click: a sound) */
  function pickMode(m) { if (m !== mode) ccSfx('mode'); setMode(m); }
  const ring = (a, b) => Math.max(Math.abs((a % view.w) - (b % view.w)), Math.abs(Math.floor(a / view.w) - Math.floor(b / view.w)));

  // ---- CC2: GETTING SPOTTED — the beam sweeps in from off-screen and lands on the cell ---------------------------------------------
  /** where a cell's centre is, in the screen's own px — from THE FIT (never a read) */
  function spotGeo(i) {
    const b = fit.board, w = view.w || W, col = i % w, row = Math.floor(i / w);
    return { W: fit.W, H: fit.H, x: b.x + col * (b.c + b.g) + b.c / 2, y: b.y + row * (b.c + b.g) + b.c / 2, s: b.c };
  }
  /**
   * ONE BEAM — THE DRONE's SPOTLIGHT (a rig built once, sized at THE FIT): a long soft cone pivoting on an off-screen lamp at `from` ({ x, y } in
   * screen px) that sweeps in (`swing` degrees short of the cell) and lands on the cell's centre, holds, fades. transform + opacity only (WAAPI on
   * the compositor); resolves when it LANDS.
   */
  let rig = 0;
  function beam(g, from, { delay = 0, swing = 38, travel = SWEEP.travel } = {}) {
    const dx = g.x - from.x, dy = g.y - from.y;
    const len = Math.hypot(dx, dy) + g.s * 0.9, ang = Math.atan2(dy, dx) * 180 / Math.PI;
    const BW = Number(els.fx.dataset.bw) || 1, BH = Number(els.fx.dataset.bh) || 1;
    const start = ang + (from.x > g.W / 2 ? swing : -swing) * (from.y > g.H ? -1 : 1);
    const el = els.beams[rig++ % els.beams.length], light = el.firstChild;
    const at = a => `translate3d(${from.x.toFixed(1)}px, ${(from.y - BH / 2).toFixed(1)}px, 0) rotate(${a.toFixed(2)}deg) scaleX(${(len / BW).toFixed(4)})`;
    beams++;
    anim(el, [{ transform: at(start) }, { transform: at(ang) }], { duration: travel, delay, easing: 'cubic-bezier(0.33, 0.05, 0.22, 1)', fill: 'both' });
    anim(light, [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 1 }], { duration: travel, delay, easing: 'linear', fill: 'both' });
    return new Promise(res => later(() => {
      anim(light, [{ opacity: 1 }, { opacity: 0 }], { duration: SWEEP.fade, delay: SWEEP.hold, easing: 'ease-out', fill: 'both' });
      later(() => { beams--; }, SWEEP.hold + SWEEP.fade + 40);
      res();
    }, delay + travel));
  }
  /** the pool of light on the cell + "+30 s" floating up from it (when the beam lands) — both built once, moved by transform */
  function landFx(g, caught) {
    const k = g.s * 2.6 / (Number(els.fx.dataset.pool) || 1), T = `translate3d(${g.x.toFixed(1)}px, ${g.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
    anim(els.pool, [{ opacity: 0, transform: `${T} scale(${0.4 * k})` }, { opacity: 1, transform: `${T} scale(${k})`, offset: 0.35 }, { opacity: 0, transform: `${T} scale(${1.15 * k})` }], { duration: SWEEP.hold + SWEEP.fade + 200, easing: 'ease-out', fill: 'both' });
    if (caught) return;
    const F = (y) => `translate3d(${g.x.toFixed(1)}px, ${(g.y - g.s * 0.55 + y).toFixed(1)}px, 0) translate(-50%, 0)`;
    anim(els.float, [{ opacity: 0, transform: F(6) }, { opacity: 1, transform: F(-6), offset: 0.18 }, { opacity: 1, transform: F(-22), offset: 0.7 }, { opacity: 0, transform: F(-34) }], { duration: 1250, easing: 'ease-out', fill: 'both' });
  }
  /** a light found you: the sweep (one beam — three on the CAUGHT spot), then the cell lights; play never stops meanwhile */
  async function spotted(i, caught) {
    if (reducedMotion() || !root) { landing.delete(i); paintCell(i); paintStatus(); ccSfx(caught ? 'caught' : 'spotted'); return; }
    const g = spotGeo(i);
    landing.add(i); paintCell(i); paintStatus();
    ccSfx(caught ? 'caught' : 'spotted');
    const left = { x: -0.2 * g.W, y: -0.08 * g.H }, right = { x: 1.2 * g.W, y: -0.08 * g.H }, low = { x: 0.5 * g.W + (g.x < g.W / 2 ? 0.45 : -0.45) * g.W, y: 1.1 * g.H };
    if (caught) {
      // THE CATCH: three beams converge on the last cell (left, right, from below), one red pulse over the screen
      await Promise.all([beam(g, left), beam(g, right, { delay: SWEEP.stagger }), beam(g, low, { delay: SWEEP.stagger * 2, swing: 30 })]);
      if (gone) return;
      els.red.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], { duration: SWEEP.pulse, easing: 'ease-out' });
    } else {
      await beam(g, g.x < g.W / 2 ? right : left);   // (from the far side, so it sweeps in ACROSS the harbor)
      if (gone) return;
    }
    landing.delete(i);
    paintCell(i, { burst: true });
    landFx(g, caught);
    paintStatus();
  }

  // ---- the network (DFIX3 — COALESCED MOVES): the first tap fires AT ONCE; taps made while its answer is in flight queue and go out together
  // in the next call (judge.moves); a judge without `moves` pipelines singles. A lost answer retries (a repeat is free on the server) -------
  const DEBUG = typeof location !== 'undefined' && /[?&]debug=1/.test(location.search);
  function sample(resp, d0, d1) {
    const rtt = d1 - d0;
    rtts.push(rtt); if (rtts.length > 400) rtts.shift();
    // (BEN'S ANSWERS, Dec 21: a START's `now` = the moment it was ANSWERED, `took` = the server's own work before it — only the rest is the line; the clock on screen)
    const line = Math.max(0, rtt - (Number(resp && resp.took) || 0));
    if (resp && typeof resp.now === 'number' && line <= bestRtt) { bestRtt = line; offset = resp.now - (d1 - line / 2); }
  }
  function watchNet() {
    const slow = [...inflight.values()].some(t => Date.now() - t >= SLOW_MS);
    if (slow !== net) { net = slow; els.note.textContent = slow ? 'RECONNECTING' : ''; els.note.classList.toggle('is-on', slow); }
    clearInterval(netT);
    if (inflight.size) netT = setInterval(() => { if (gone) clearInterval(netT); else watchNet(); }, 400);
  }
  /** a move the player made: { a: 'dig' | 'chord', cell, buoys?, cellsOf, origin, at } → the queue → the next call */
  function enqueue(mv) { queue.push(mv); pump(); }
  function pump() {
    if (gone || !queue.length) return;
    if (typeof judge.moves !== 'function') { while (queue.length) fire([queue.shift()]); return; }   // (the old fake: singles, pipelined)
    if (flying) return;
    fire(queue.splice(0, MAX_BATCH));
  }
  async function fire(batch) {
    const id = ++seq;
    flying = true; calls++;
    inflight.set(id, Date.now()); watchNet();
    const one = batch.length === 1 ? batch[0] : null;
    const call = () => (one ? (one.a === 'dig' ? judge.dig(one.cell) : judge.chord(one.cell, one.buoys))
      : judge.moves(batch.map(m => ({ a: m.a, cell: m.cell, ...(m.a === 'chord' ? { buoys: m.buoys } : {}) }))));
    for (let tries = 0; !gone; tries++) {
      const d0 = Date.now();
      try {
        const resp = await call();
        if (gone) return;
        sample(resp, d0, Date.now());
        inflight.delete(id); watchNet();
        const answers = one ? [resp] : (resp.answers || []).map(a => (a ? { ...a, now: resp.now } : null));
        let bad = false;
        batch.forEach((m, k) => {
          const a = answers[k];
          if (!a || a.refused) { bad = true; for (const c of m.cellsOf) { pending.delete(c); paintCell(c); } return; }
          land(a, m.origin, m.cellsOf);
          timed(m);
        });
        if (bad && !view.done) resync();   // out of step (a refused chord, a cell the server says is shut): the server's record is the truth
        break;
      } catch (e) {
        if (gone) return;
        if (retryable(e)) { await wait(Math.min(1500, 250 * 2 ** Math.min(tries, 3))); continue; }
        inflight.delete(id); watchNet();
        for (const m of batch) for (const c of m.cellsOf) { pending.delete(c); paintCell(c); }
        if (!view.done) resync();   // out of step (finished, a refused chord, a cell the server says is shut): the server's record is the truth
        break;
      }
    }
    flying = false;
    pump();
  }
  /** DFIX3 — the dev-only timing: the tap → its number on screen (+ the server's Server-Timing phases of the newest answer) */
  function timed(m) {
    const ms = Math.round(performance.now() - m.at), server = serverTimingNow();
    taps.push({ cell: m.cell, ms, server });
    if (taps.length > 400) taps.shift();
    if (DEBUG) console.info(`[cc] tap → number ${ms} ms`, server ? Object.entries(server).map(([k, v]) => `${k} ${v}`).join(' · ') : '');
  }
  /** the newest /api/daily answer's Server-Timing (same origin: the browser hands the phases to the resource entries) → { phase: ms, phase_: desc } */
  function serverTimingNow() {
    try {
      const es = performance.getEntriesByType('resource').filter(e => /\/api\/daily(\?|$)/.test(e.name));
      const e = es[es.length - 1];
      if (!e || !e.serverTiming || !e.serverTiming.length) return null;
      const o = {};
      for (const t of e.serverTiming) { o[t.name] = t.duration; if (t.description) o[`${t.name}_`] = t.description; }   // (tx_ = the attempts, region_)
      return o;
    } catch { return null; }
  }
  /** an answer lands: the opened cells pop in (a ripple outward from the tapped cell), a light → THE SWEEP (CC2) */
  function land(resp, origin, cellsOf) {
    const before = om, litBefore = ls;
    landed++;
    const wasDone = view.done;
    setView(foldAnswer(view, resp));
    for (const c of cellsOf) pending.delete(c);
    let far = 0, fresh = 0, calm = false, numbered = false;
    for (const [c, n] of resp.cells || []) {
      if (before.has(c)) { paintCell(c); continue; }
      buoys.delete(c);
      fresh++; if (n === 0) calm = true; else numbered = true;
      const d = reducedMotion() ? 0 : Math.min(14, ring(c, origin)) * RIPPLE_MS;
      far = Math.max(far, d);
      paintCell(c, c === origin ? { surf: true } : { pop: true, delay: d });   // (DFIX5 — the tapped cell's number SURFACES; the flood ripples as before)
    }
    const caughtNow = view.done && !wasDone && view.out === 'caught';
    const lights = (resp.lit || []).filter(c => !litBefore.has(c));
    lights.forEach((c, k) => { buoys.delete(c); spotted(c, caughtNow && k === lights.length - 1); });
    if (fresh && !lights.length) ccSfx(calm && fresh > 1 ? 'flood' : 'dig');
    if (numbered) hintDone();
    for (const c of cellsOf) paintCell(c);
    paintStatus(); saveBuoys();
    if (view.done && !wasDone) later(() => end(false), caughtNow && !reducedMotion() ? SWEEP.caughtEnd : far + (lights.length ? SWEEP.travel + 500 : 450));
  }

  /** THE ONE-TIME HINT goes (a soft fade; reduced motion = at once) and the run host hears it (state.onHint — the server flag) */
  let hintGone = false;
  function hintDone() {
    if (hintGone || !els.hint || els.hint.hidden) return;
    hintGone = true;
    els.hint.classList.add('is-gone');   // (an opacity fade — it stays laid out: ZERO LAYOUT in play)
    if (st && typeof st.onHint === 'function') { try { st.onHint(); } catch (e) { console.warn('[cc] hint', e); } }
  }

  // ---- the moves ---------------------------------------------------------------------------------------------------------------------
  function tap(i) {
    if (!ready || view.done || ended || i == null) return;
    if (ls.has(i)) return;
    if (om.has(i)) { chord(i); return; }
    if (pending.has(i)) return;
    if (mode === 'buoy') { toggleBuoy(i); return; }
    if (buoys.has(i)) return;                              // a tap on a buoyed cell does nothing
    pending.add(i); paintCell(i);
    enqueue({ a: 'dig', cell: i, cellsOf: [i], origin: i, at: performance.now() });
  }
  function chord(i) {
    const t = chordTargets(view, i, buoys);
    if (!t || t.some(j => pending.has(j))) { nudge(i); return; }
    const nb = nbOf(view.w, view.h)[i].filter(j => buoys.has(j));
    for (const j of t) { pending.add(j); paintCell(j); }
    enqueue({ a: 'chord', cell: i, buoys: nb, cellsOf: t, origin: i, at: performance.now() });
  }
  function toggleBuoy(i) {
    if (!ready || view.done || ended) return;
    if (om.has(i) || ls.has(i) || pending.has(i)) return;
    const on = !buoys.has(i);
    if (on) buoys.add(i); else buoys.delete(i);
    ccSfx(on ? 'buoy' : 'unbuoy');
    paintCell(i);
    if (on && !reducedMotion()) { if (bc) bc.bob(i); const k = coreOf.get(i); if (k != null) anim(els.cores[k].firstChild, [{ transform: 'scale(0.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 0.999 }], { duration: 300, easing: 'cubic-bezier(0.2, 1.6, 0.4, 1)' }); }
    paintStatus(); saveBuoys();
  }
  function nudge(i) {
    if (!cells[i] || reducedMotion() || !bc) return;
    bc.nudge(i);
  }

  // ---- the finger (DAILY A — CC_DIG_ON, logic.js): the tile reacts AT ONCE on the down (presses in + a pulse in the ticket's colour + its
  // digging state). 'down' = the move fires on the down (DIG mode digs, BUOY mode lays its buoy, an open number chords) — no long-press;
  // 'up' = DFIX5's path (the dig on the lift; a long press = a buoy, which lets the digging state go cleanly; a slide = nothing).
  // THE TOUCH GUARD: one finger at a time — a second finger (not the primary pointer, or any pointer while a press is held) never digs.
  const digOn = () => digOnOf(st && st.digOn);
  const cellAt = e => { const c = e.target && e.target.closest ? e.target.closest('.cc-cell') : null; return c ? Number(c.dataset.i) : null; };
  function onDown(e) {
    if (e.button > 0) return;
    if ((e.isTrusted && e.isPrimary === false) || (press && press.id !== e.pointerId)) { touches++; return; }   // (THE TOUCH GUARD)
    const i = cellAt(e);
    if (i == null || !ready || view.done || ended) return;
    cancelPress();
    const c = cells[i];
    const diggable = !om.has(i) && !ls.has(i), fresh = diggable && !pending.has(i);
    const digs = fresh && mode === 'dig' && !buoys.has(i);
    if (fresh) { c.classList.add('is-press'); touch(i); }
    // DFIX5 — THE SONAR PING: at once, on the DOWN
    const pingEl = digs ? ping(i) : null;
    if (digOn() === 'down') {
      // the move fires NOW (tap() is the one rule for what a touch on that cell does); the lift only lets the press go
      const act = downAct('down', { mode, open: om.has(i), lit: ls.has(i), pending: pending.has(i), buoyed: buoys.has(i) });
      press = { i, x: e.clientX, y: e.clientY, id: e.pointerId, done: true, dig: false, t: 0 };
      if (act) { downs++; tap(i); }
      return;
    }
    press = { i, x: e.clientX, y: e.clientY, id: e.pointerId, done: false, dig: digs, t: setTimeout(() => {
      if (!press || press.i !== i) return;
      press.done = true; press.dig = false;
      if (pingEl) pingEl.remove();   // (DFIX5 — the long-press is a BUOY: the ping gives way to the buoy's own drop — no dig)
      if (diggable && !pending.has(i)) { toggleBuoy(i); try { navigator.vibrate && navigator.vibrate(12); } catch { /* fine */ } }
      c.classList.remove('is-press');
      paintCell(i);                  // (the digging state goes with it — cleanly into the buoy)
    }, LONG_MS) };
    if (digs) paintCell(i);          // ('up': the digging state from the down)
  }
  /** DAILY A — THE TOUCH PULSE: one soft glow out of the touched tile in the ticket's colour (css .cc-touch — transform + opacity; reduced motion
   *  = a still flash). Gone after TOUCH_MS. */
  function touch(i) {
    const c = cells[i];
    if (!c) return;
    const el = els.touches[touched % els.touches.length];   // (one of three pulses — built once, moved there; WAAPI)
    placeAt(el, i);
    touched++;
    if (reducedMotion()) anim(el, [{ opacity: 0 }, { opacity: 0.32, offset: 0.35 }, { opacity: 0 }], { duration: 200, easing: 'ease-out' });
    else anim(el, [{ opacity: 0.95, transform: 'scale(0.9)' }, { opacity: 0, transform: 'scale(1.14)' }], { duration: TOUCH_MS, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)' });
  }
  /** DFIX5 — two quick sonar rings out of the cell (one element, its two rings in CSS — transform + opacity on the compositor); reduced
   *  motion = one soft flash. Gone after PING_MS. Never waits for anything, never holds the number back. */
  function ping(i) {
    const c = cells[i];
    if (!c) return null;
    const el = els.pings[pings % els.pings.length], [a, b] = el.children;   // (one of three ring pairs — built once, moved there; WAAPI on the compositor)
    placeAt(el, i);
    c.classList.add('is-ping');   // (the state a test reads — the rings are drawn over the canvas)
    pings++;
    const run = reducedMotion()
      ? [anim(a, [{ opacity: 0 }, { opacity: 0.32, offset: 0.35 }, { opacity: 0 }], { duration: 190, easing: 'ease-out' })]
      : [anim(a, [{ opacity: 1, transform: 'scale(0.3)' }, { opacity: 0.85, offset: 0.55 }, { opacity: 0, transform: 'scale(1.15)' }], { duration: 140, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)' }),
        anim(b, [{ opacity: 1, transform: 'scale(0.3)' }, { opacity: 0.85, offset: 0.55 }, { opacity: 0, transform: 'scale(1.15)' }], { duration: 140, delay: 45, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)', fill: 'backwards' })];
    const t = later(() => c.classList.remove('is-ping'), PING_MS + 40);
    return { remove() { for (const x of run) if (x) x.cancel(); clearTimeout(t); c.classList.remove('is-ping'); } };
  }
  function onMove(e) {
    if (!press || e.pointerId !== press.id || press.done) return;
    if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > MOVE_PX) cancelPress();
  }
  function onUp(e) {
    if (!press || e.pointerId !== press.id) return;
    const p = press; press = null;
    clearTimeout(p.t);
    if (!p.done) tap(p.i);
    if (!pending.has(p.i)) cells[p.i].classList.remove('is-press');
    paintCell(p.i);
  }
  function onCancel(e) { if (!press || !e || e.pointerId === press.id) cancelPress(); }
  function cancelPress() {
    if (!press) return;
    clearTimeout(press.t);
    const i = press.i; press = null;
    if (!pending.has(i)) cells[i].classList.remove('is-press');
    paintCell(i);
  }

  // ---- buoys: the phone's own, kept per device for the day -------------------------------------------------------------------------
  const buoyKey = () => (any() ? any().buoys : `cc:buoys:${day || 'today'}:${(st && st.uid) || ''}`);
  function saveBuoys() { try { localStorage.setItem(buoyKey(), [...buoys].join(',')); } catch { /* fine */ } }
  function loadBuoys() { try { const s = localStorage.getItem(buoyKey()); buoys = new Set(s ? s.split(',').map(Number).filter(Number.isInteger) : []); } catch { buoys = new Set(); } }

  // ---- the run from the server (a mount, a resume, an out-of-step answer) --------------------------------------------------------
  let landed = 0;   // (the moves landed — an older START's answer is asked again, never painted over them)
  async function resync() {
    let r;
    const d0 = Date.now(), n = landed;
    try { r = await judge.start(); } catch (e) {
      if (gone) return false;
      if (retryable(e)) { els.note.textContent = 'RECONNECTING'; els.note.classList.add('is-on'); await wait(1500); return resync(); }
      if (!ready) { els.note.textContent = 'COULDN’T OPEN · GO BACK'; els.note.classList.add('is-on'); }   // (THE BUG HUNT, Dec 21: a REFUSED start — the day turned under the ticket, the card gone — was a dead board with no word)
      return false;
    }
    if (gone) return false;
    sample(r, d0, Date.now());
    if (n !== landed) return resync();   // (THE BUG HUNT, Dec 21: a move landed since this was asked — the answer is older than the screen)
    els.note.textContent = ''; els.note.classList.remove('is-on'); net = false;
    const first = !ready;
    day = r.day || day;
    doneScore = r.done != null ? r.done : null;
    if (doneScore != null) finished = 'RECORDED';
    setView({ ...emptyView(), ...r.run, startedAt: (r.run && r.run.startedAt) || r.startedAt });
    landing.clear();
    if (first) loadBuoys();
    for (const i of [...buoys]) if (om.has(i) || ls.has(i)) buoys.delete(i);
    pending = new Set([...pending].filter(i => !om.has(i) && !ls.has(i)));
    ready = true;
    if (root) root.dataset.ready = '1';
    paintAll();
    // the first mount of a fresh run: the opening ripples open from its heart (the server lists it from there)
    if (first && !reducedMotion() && view.open.length && view.open.length <= 20 && !view.lit.length && !view.done) {
      const o = view.open[0][0];
      for (const [c] of view.open) paintCell(c, { pop: true, delay: Math.min(14, ring(c, o)) * RIPPLE_MS });
    }
    // back on the screen after a pause (the room played a game): the clock goes on
    if (view.paused && !view.done) {
      try { const p = await judge.resume(); if (!gone && p) { setView({ ...view, paused: !!p.paused, pausedMs: p.pausedMs ?? view.pausedMs, pauses: p.pauses ?? view.pauses, pausedAt: null }); paintStatus(); } } catch { /* the next move resumes it too */ }
    }
    if (view.done) end(true);
    return true;
  }

  // ---- CC2: THE END SCREENS — the board + the switch leave; COAST CLEAR (the lighthouse sweep) or CAUGHT; the finished harbor; SHARE ------
  const dayKey = () => runDayKey(day, view.startedAt, Date.now());   // (DFIX1 — the run's own day; DM1 — THE DAILY KIT)
  // (the finished harbor, shrunk: end-card.js#endHarbor — FIXES R2's ONE builder)
  function end(still) {
    if (ended) { paintEnd(still); return; }
    ended = true;
    landing.clear();
    // a CLEAR: every cell still shut must be a light — the phone buoys them all (deduced, never told)
    if (view.out === 'clear') { for (let i = 0; i < cells.length; i++) if (!om.has(i) && !ls.has(i)) buoys.add(i); saveBuoys(); }
    paintAll();
    root.classList.add('is-end');
    root.dataset.out = view.out || '';
    const show = () => {
      if (gone) return;
      els.play.hidden = true; els.mode.hidden = true;
      paintEnd(still);
      els.end.hidden = false;
      if (still || reducedMotion()) els.end.classList.add('is-in', 'is-still');
      else { void els.end.offsetWidth; els.end.classList.add('is-in'); }
      guard.arm(els.endFoot);
    };
    if (!still && view.out === 'clear') ccSfx('win');   // (the win sting by the look — with THE WASH)
    if (still || reducedMotion()) show();
    else if (view.out === 'clear') {
      // THE RADAR — WIN: a green COAST CLEAR wash sweeps across the board (css .cc-wash — transform + opacity), then the board + the glass leave
      root.classList.add('is-wash');
      later(() => { root.classList.add('is-leaving'); later(show, LEAVE_MS); }, WASH_MS);
    } else { root.classList.add('is-leaving'); later(show, LEAVE_MS); }
    if (doneScore == null) record();
  }
  function paintEnd() {
    clear(els.end);
    els.end.dataset.out = view.out || '';
    if (any()) { paintAnyEnd(any()); return; }
    const { el: result } = ccEndResult(view, [...buoys]);
    // SHARE + BACK TO THE DAILIES = the machine's two glass buttons, in DIG's + BEACON's own wells (the owner, Dec 24): SHARE left, unlit; BACK right, lit
    const acts = endKeys('cc', { onShare: () => share(), onBack: st && st.onBack, rec: finished === 'FAILED' ? NOT_RECORDED : '',
      make: (a, w) => (w === 'share' ? glassIn(h('button.cc-mode-b', { ...a, 'data-m': 'dig' }), 'left', ['SHARE']) : glassIn(h('button.cc-mode-b.is-on', { ...a, 'data-m': 'buoy' }), 'right', ['BACK TO', 'THE DAILIES'])) });
    els.endKeys = [acts.share, acts.back].filter(Boolean);
    if (fit) els.endKeys.forEach(placeGlass);
    sharer().warm();   // (PFIX-3 — S11: the card is built NOW, as the end screen shows — the tap only sends it)
    const next = acts.next;
    els.rec = acts.rec;
    // RADAR POLISH — THE COUNTDOWN DRAWN (Layout 0 on the end screen, the lamps breathing): its text never changes on screen — each second's
    // "NEXT HARBOR IN 3:49:24" copied from a glyph strip onto its canvas (the LED's way); the words for a screen reader in its aria-label
    nextCv = h('canvas.cc-end-nc', { 'aria-hidden': 'true' });
    next.setAttribute('role', 'timer'); next.append(nextCv); nextText = '';
    // THE RADAR: the result + the countdown on the screen face (a phosphor read-out)
    els.endFoot = h('div.cc-end-keys', els.endKeys);
    els.end.append(h('div.cc-end-face', result, next, acts.rec), els.endFoot);
    fitEndLine(els.end.querySelector('.cc-end-line'));
    nextSheet();
    tickClock({ set textContent(t) { if (t === nextText) return; nextText = t; next.setAttribute('aria-label', t); drawNext(); } });
  }
  /** COAST CLEAR ANY TIME's end (docs/coastclear.md "ANY TIME"): the same result + harbor, the level on its line, THE BEST + THE XP LINE where the daily has its
   *  countdown (both empty until the server answered, their room kept), BACK TO LEVELS + PLAY AGAIN (lit) in the two wells. No SHARE, no next harbor */
  function paintAnyEnd(A) {
    els.end.classList.add('is-any');
    const { el: result } = ccEndResult(view, [...buoys], { lead: A.level });
    const key2 = (id, label, lines, side, lit, act) => glassIn(h(`button.cc-mode-b${lit ? '.is-on' : ''}`, { type: 'button', 'data-m': lit ? 'buoy' : 'dig', 'data-end': id, 'data-press': true, 'aria-label': label, onclick: act }), side, lines);
    els.endKeys = [key2('levels', 'BACK TO LEVELS', ['BACK TO', 'LEVELS'], 'left', false, () => A.levels()), key2('again', 'PLAY AGAIN', ['PLAY AGAIN'], 'right', true, () => A.again())];
    if (fit) els.endKeys.forEach(placeGlass);
    els.best = h('div.cc-end-best', { 'aria-live': 'polite' }); els.rec = h('div.cc-end-xp', { 'aria-live': 'polite' });
    els.endFoot = h('div.cc-end-keys', els.endKeys);
    els.end.append(h('div.cc-end-face', result, els.best, els.rec), els.endFoot);
    fitEndLine(els.end.querySelector('.cc-end-line'));
    endLines(A.lines());
  }
  const endLines = ({ best, xp }) => { if (!els.best) return; if (els.best.textContent !== best) els.best.textContent = best; if (els.rec.textContent !== xp) els.rec.textContent = xp; };
  const NEXT_CH = ' ABDEHINOPRSTXY’0123456789:';
  let nextCv = null, nextS = null, nextText = '';
  /** the countdown's strip + its canvas at THE FIT's size (the end's paint + a resize — never a tick) */
  function nextSheet() {
    if (!nextCv || !fit) return;
    const dpr = Math.min(3, globalThis.devicePixelRatio || 1), fs = 11 * fit.s, adv = fs * 0.74;   // (the radar's mono at 11 × u, letter-spacing 0.14 em)
    nextS = sheet({ chars: NEXT_CH, colors: '#79c99a', font: H => `700 ${H}px "JetBrains Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace`, w: adv, h: fs, dpr });
    const W2 = Math.round(adv * 26 * dpr), H2 = Math.round(fs * dpr);
    if (nextCv.width !== W2 || nextCv.height !== H2) { nextCv.width = W2; nextCv.height = H2; }
    Object.assign(nextCv.style, { width: px(W2 / dpr), height: px(H2 / dpr) });
    drawNext();
  }
  const drawNext = () => { if (nextCv && nextS) drawRow(nextCv, nextS, nextText); };
  /** CITY A — item 32: the letter-spacing tightens a touch BEFORE the line wraps (0.2 → 0.16 → 0.12 em) — read once, as the end screen paints */
  function fitEndLine(el) {
    if (!el) return;
    requestAnimationFrame(() => {
      if (!el.isConnected) return;
      const one = parseFloat(getComputedStyle(el).fontSize) * 1.5;
      for (const ls of ['0.2em', '0.16em', '0.12em']) { el.style.letterSpacing = ls; if (el.getBoundingClientRect().height <= one) { el.dataset.ls = ls; return; } }
      el.dataset.ls = 'wrap';
    });
  }
  /** "NEXT HARBOR: SATURDAY" — it takes turns with GLOW WORDS: the day it is really back, from the run's own day; TODAY'S HARBOR IS OPEN only on a day it plays */
  function tickClock(el) {
    clearInterval(clockT);
    clockT = tickBack(el, { id: 'coastclear', now: serverNow, day: dayKey, open: 'TODAY’S HARBOR IS OPEN', next: 'NEXT HARBOR', alive: () => !gone });
  }
  async function record() {
    const r = await recordFinish(() => judge.finish(), { wait, alive: () => !gone });   // (DM1 — THE DAILY KIT: retried, backed off)
    if (gone) return;
    if (r.ok) { doneScore = r.resp.score; finished = 'RECORDED'; return; }
    if (doneScore == null) { finished = 'FAILED'; if (els.rec) els.rec.textContent = NOT_RECORDED; }
  }
  /** SHARE (CC2 — share.js, lazy): an image with NO BOARD + the one line, through the share sheet. PFIX-3 — S11: the card + its file are made
   *  when the end screen shows (the kit's endShare), so the tap reaches the share sheet at once */
  let shareH = null;
  const sharer = () => (shareH ||= endShare(async () => {
    const S = await lazyImport(import('./share.js'), './share.js');
    return { cv: S.renderShare({ inputs: shareInputs(view, dayKey()), look: lookNow() }), name: 'coast-clear.png', line: shareLine(view, dayKey()) };
  }, () => shareLine(view, dayKey()), lookNow));
  const share = () => sharer().send();

  const api = {
    mount(el, state) {
      root = el; st = state; gone = false;
      judge = (state && state.judge) || createApiJudge();
      const g = state && state.game;
      if (g && g.run) setView({ ...emptyView(), ...g.run });
      foot = keepFoot(root);   // (before the first fit)
      build();
      paintAll();
      ccSfxBytes();   // (the sounds' bytes now; they decode once the audio is unlocked — never a wait, never a throw)
      tickT = setInterval(() => { if (gone) clearInterval(tickT); else if (ready && !ended) paintTime(); }, 250);
      resync();
      window.__coastclear = {
        view: () => view, buoys: () => [...buoys], pending: () => [...pending], mode: () => mode, ready: () => ready, finished: () => finished, score: () => doneScore,
        setMode, tap, long: i => toggleBuoy(i), resync, share, rtts: () => rtts.slice(), offset: () => offset, inflight: () => inflight.size, beams: () => beams,
        queued: () => queue.length, calls: () => calls, taps: () => taps.slice(),   // (DFIX3 — the coalescing + the timing)
        fit: () => fitted, fitAll: () => fit, endFit: () => endFit, breath: () => (scene ? scene.breath() : null), pic: () => (scene ? scene.name() : ''), sceneReady: () => (scene ? scene.ready().then(() => true) : Promise.resolve(false)),
        digOn: () => digOn(), downs: () => downs, guarded: () => touches, touched: () => touched,   // (DAILY A)
        pings: () => pings,   // (DFIX5)
        // (CITY A — item 32: the end line for a made-up result (spots / pauses), painted + fitted as the end screen does — the e2e's wrap check)
        endLineFor: (v) => new Promise(res => { const el = els.end && els.end.querySelector('.cc-end-line'); if (!el) { res(null); return; } el.style.letterSpacing = ''; el.textContent = endLineNb({ ...view, ...v }); fitEndLine(el); requestAnimationFrame(() => requestAnimationFrame(() => res({ text: el.textContent, ls: el.dataset.ls }))); }),
        shareInputs: () => shareInputs(view, dayKey()), shareLine: () => shareLine(view, dayKey()),
        state: () => ({ ready, done: view.done, out: view.out, spots: view.spots, shown: shownSpots(), open: view.open.length, lit: view.lit.length, buoys: buoys.size, pending: pending.size, inflight: inflight.size, queued: queue.length, calls, beams, landing: landing.size, mode, note: els.note.textContent, end: ended && els.end.classList.contains('is-in'), clock: clockText, paused: !!view.paused, pauses: view.pauses, hint: !!(els.hint && !els.hint.hidden && !hintGone) }),
      };
    },
    update(state) { st = state; },
    endLines,   // (ANY TIME: the server's answer landed while the end screen is up)
    unmount() {
      gone = true; ccSfxStop();
      for (const t of timers) clearTimeout(t);
      timers = [];
      clearInterval(tickT); clearInterval(netT); clearInterval(clockT);
      if (fitRO) { fitRO.disconnect(); fitRO = null; } fitted = null; fit = null;
      if (lookMo) { lookMo.disconnect(); lookMo = null; }
      if (scene) { scene.destroy(); scene = null; }
      if (bc) { bc.destroy(); bc = null; } coreOf.clear();
      if (press) clearTimeout(press.t);
      if (root) { clear(root); root.classList.remove('cc-screen', 'is-end', 'is-leaving', 'is-wash', 'cc-bare'); delete root.dataset.ready; delete root.dataset.mode; delete root.dataset.out; for (const v of ['--u', '--cc-cell', '--cc-gap', '--cc-face-x', '--cc-face-y', '--cc-face-w', '--cc-face-h', '--cc-foot-y', '--cc-foot-h', '--cc-end-pt', '--cc-end-pb', '--cc-end-cell', '--cc-end-cell-rec', '--cc-end-gap']) root.style.removeProperty(v); }
      if (foot) { foot.off(); foot = null; }
      if (guard) { guard.off(); guard = null; }
      delete window.__coastclear;
      root = null; cells.length = 0; press = null; pending = new Set(); inflight = new Map(); landing.clear(); beams = 0; queue = []; flying = false; taps.length = 0;
      pings = 0; downs = 0; touches = 0; touched = 0;
    },
  };
  return api;
}
