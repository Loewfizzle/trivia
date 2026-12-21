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
//   (the preview's fake; default THE API JUDGE — judge.js) · window.__coastclear = the test hook (the preview + the E2E)
import { h, clear, reducedMotion } from '../../ui/dom.js';
import { PING_MS, SURF_MS, DIAG_N, diagLine, digOnOf, downAct } from './logic.js';
import { foldAnswer, emptyView, clockMs, fmtClock, buoysLeft, chordTargets, nbOf, headline, endLineNb, finalMs, endMap, shareLine, shareInputs, MAX_SPOTS, W, H, LIGHTS, SPOT_S } from './logic.js';
import { retryable, recordFinish, tickTurn, endActions, endShare, NOT_RECORDED } from '../../daily/end.js';
import { runDayKey } from '../../daily/clock.js';
import { createApiJudge } from './judge.js';
import { ccSfx, ccSfxBytes } from './sfx.js';
import { lazyImport } from '../../ui/lazy-import.js';
import { ccEndResult } from './end-card.js';   // (FIXES R2: THE END SCREEN's result — ONE builder, shared with TAP A TICKET's sheet)
import { createScene } from './scene.js';      // (THE RADAR — the painted console)
import { fitOf, wellOf, topRect, LOOKS } from './fit.js';
import { PICS } from './art.js';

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
const svg = (vb, cls, inner) => { const s = document.createElementNS(SVGNS, 'svg'); s.setAttribute('viewBox', vb); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', cls); s.innerHTML = inner; return s; };
/** THE BEACON (THE RADAR — was the buoy; the id stays 'buoy' inside): an orange ring + its core (the core pulses gently — css) */
const BUOY = '<circle class="cc-bu-ring" cx="12" cy="12" r="8.6"/><circle class="cc-bu-core" cx="12" cy="12" r="3.9"/>';
/** THE SPOTTED CELL (THE RADAR): the patrol's red contact — a cross-hair (its shape says it without the colour) + a hot core */
const BURST = '<g class="cc-lt-rays"><path d="M12 1.8V7 M12 17V22.2 M1.8 12H7 M17 12H22.2"/></g><circle class="cc-lt-glow" cx="12" cy="12" r="6.6"/><circle class="cc-lt-core" cx="12" cy="12" r="3.2"/>';

export { PING_MS, SURF_MS, DIAG_N, diagLine };

export function createView() {
  let root = null, st = null, judge = null, gone = false;
  let view = emptyView(), om = new Map(), ls = new Set(), ready = false, mode = 'dig', day = null, doneScore = null, finished = null, ended = false;
  let buoys = new Set(), pending = new Set(), inflight = new Map(), seq = 0, offset = 0, bestRtt = Infinity, net = false;
  let queue = [], flying = false, calls = 0;   // DFIX3 — the taps waiting for the next call; one coalesced call in flight at a time; the calls made
  const taps = [];                             // the dev-only timing: { cell, ms: the tap → its number on screen, server: Server-Timing's phases }
  let owner = false, pings = 0, downs = 0, touches = 0, touched = 0;   // (DAILY A — the moves fired on a DOWN; the touches THE TOUCH GUARD let go; the pulses)                // DFIX5 — the owner's readout on (the server's `start` says so — never the phone); the rings sent
  const digMs = [];                            // DFIX5 — the owner's readout: the last DIAG_N digs (release → the number painted)
  let timers = [], tickT = 0, netT = 0, clockT = 0, press = null;
  const landing = new Set();      // CC2: lights the server has named whose beam is still on its way (painted lit when it lands)
  let beams = 0;                  // beams in flight (the hook + the E2E)
  const rtts = [];
  const els = {}, cells = [];
  const later = (fn, ms) => { const t = setTimeout(() => { timers = timers.filter(x => x !== t); if (!gone) fn(); }, ms); timers.push(t); return t; };
  const wait = ms => new Promise(res => later(res, ms));
  const serverNow = () => Date.now() + offset;
  /** the view + its two lookups (the opened cells, the spotted lights) — always replaced together, never mutated */
  const setView = v => { view = v; om = new Map(v.open); ls = new Set(v.lit); };
  /** the spots the screen SHOWS (a light whose beam hasn't landed yet isn't counted on screen — the clock + the lamps jump when it lands) */
  const shownSpots = () => Math.max(0, view.spots - [...landing].filter(c => ls.has(c)).length);

  function build() {
    // THE RADAR (the owner, Dec 20): Grok's painted console fills the screen (scene.js); the game draws only the live pieces into its painted
    // shapes, where THE FIT (fit.js — a ResizeObserver, never a read in play) puts them: the board on the screen face, the time in the LED window,
    // the beacons left in the counter window, the three warning lamps (the -lit painting's domes), DIG / BEACON as backlit glass in the wells
    scene = createScene({ onShown: () => { if (root) root.classList.remove('cc-bare'); } });
    els.safe = h('i.cc-safe', { 'aria-hidden': 'true' });
    els.sign = h('h1.cc-sign.cc-sr', 'COAST CLEAR');   // (painted on the name plate — said to a screen reader only)
    els.head = h('header.cc-head', els.sign);
    // the time (red LED digits) + the beacons left (amber) — one per look: each painting's windows sit in their own places
    els.leds = Object.fromEntries(LOOKS.map(k => [k, h('div.cc-led', { dataset: { k } }, h('span.cc-time', '0:00'))]));
    els.ctrs = Object.fromEntries(LOOKS.map(k => [k, h('div.cc-ctr', { dataset: { k } }, h('span.cc-left', String(LIGHTS)))]));
    els.time = els.leds.night.firstChild; els.left = els.ctrs.night.firstChild;
    els.spots = Array.from({ length: MAX_SPOTS }, () => h('i.cc-spot'));
    els.status = h('div.cc-status', { role: 'status' }, ...LOOKS.map(k => els.leds[k]), ...LOOKS.map(k => els.ctrs[k]),
      h('div.cc-st-spots.cc-sr', { 'aria-label': 'spotted' }, ...els.spots));
    els.board = h('div.cc-board', { role: 'grid', 'aria-label': 'the harbor' });
    els.board.style.setProperty('--cc-cols', String(view.w || W));
    els.water = h('div.cc-water', { 'aria-hidden': 'true' });
    for (let i = 0; i < (view.w || W) * (view.h || H); i++) {
      const c = h('div.cc-cell', { role: 'gridcell', 'data-i': String(i) }, h('span.cc-n'));
      cells.push(c); els.board.append(c);
    }
    els.note = h('div.cc-note', { role: 'status', 'aria-live': 'polite' });
    // DFIX3 — THE ONE-TIME HINT (state.hint — the DAILY screen hands it in on a player's first COAST CLEAR): one calm line across the screen's
    // foot (never a tap taken), gone once the first dig reveals a number (the run host then marks it seen on the server — never again)
    els.hint = h('p.cc-hint', { hidden: !(st && st.hint) }, st && st.hint ? String(st.hint) : '');
    // DFIX5 — THE OWNER'S DIG READOUT (owner only — `start` says so): "DIG 148 MS · SERVER 9 MS · NET 139 MS · MEDIAN 152 MS" at the screen's top
    els.diag = h('p.cc-diag', { hidden: true, 'aria-hidden': 'true' });
    // the radar's own light: the slow sweep turning across the screen + the faint scanlines (static) + the screen's red pulse (CAUGHT) + the
    // green COAST CLEAR wash (WIN) — every one on the GPU (transform / opacity)
    els.sweep = h('i.cc-sweep', { 'aria-hidden': 'true' });
    els.scan = h('i.cc-scanl', { 'aria-hidden': 'true' });
    els.red = h('i.cc-red', { 'aria-hidden': 'true' });
    els.wash = h('i.cc-wash', { 'aria-hidden': 'true' }, h('i.cc-wash-band'), h('b.cc-wash-t', 'COAST CLEAR'));
    els.face = h('div.cc-face', els.water, els.board, els.sweep, els.scan, els.red, els.wash, els.hint, els.diag);
    // DIG / BEACON: backlit glass set INTO the two painted wells (the traced openings — one glass per look, the look on screen shows); the tap
    // area = the whole well
    els.dig = h('button.cc-mode-b', { type: 'button', 'data-m': 'dig', 'aria-label': 'DIG', onclick: () => pickMode('dig') });
    els.buoy = h('button.cc-mode-b', { type: 'button', 'data-m': 'buoy', 'aria-label': 'BEACON', onclick: () => pickMode('buoy') });
    for (const [b, side, word] of [[els.dig, 'left', 'DIG'], [els.buoy, 'right', 'BEACON']]) {
      b.dataset.side = side;
      for (const k of LOOKS) {
        const path = document.createElementNS(SVGNS, 'path'), rim = document.createElementNS(SVGNS, 'path');
        path.setAttribute('class', 'cc-gl-face'); rim.setAttribute('class', 'cc-gl-rim');
        const sv = document.createElementNS(SVGNS, 'svg'); sv.setAttribute('class', 'cc-gl-svg'); sv.setAttribute('aria-hidden', 'true');
        sv.append(path, rim);
        b.append(h('span.cc-glass', { dataset: { k } }, sv, h('span.cc-gl-t', word)));
      }
    }
    els.mode = h('div.cc-mode', { role: 'radiogroup', 'aria-label': 'what a tap does' }, els.dig, els.buoy);
    els.end = h('div.cc-end', { role: 'dialog', 'aria-label': 'the result', hidden: true });
    els.play = h('div.cc-play', els.status, els.face);
    // the light show's own layer over everything (the drone's spotlight, the pools, the "+30 s") — never takes a tap
    els.fx = h('div.cc-fx', { 'aria-hidden': 'true' });
    root.classList.add('cc-screen', 'cc-bare');   // (the pieces wait for the painting's first frame — NEVER REVEAL UNBAKED)
    root.append(scene.el, els.safe, els.head, els.play, els.note, els.mode, els.end, els.fx);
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

  // ---- THE FIT (THE RADAR — fit.js): the screen's size → the painted console's place → every live piece, in px. ONE ResizeObserver (a
  // resize, a turn, the safe areas) — never a read in a frame loop. The squares come from the fit (THE SQUARE RULE: never under today's).
  let fitRO = null, fit = null, scene = null, lookMo = null;
  function watchFit() {
    if (typeof ResizeObserver !== 'function') return;
    fitRO = new ResizeObserver(([e]) => layout(e.contentRect.width, e.contentRect.height));
    fitRO.observe(root);
  }
  const px = v => `${v.toFixed(2)}px`;
  function layout(Wd, Hd) {
    if (!root || !(Wd > 0) || !(Hd > 0)) return;
    const cs = getComputedStyle(els.safe);
    fit = fitOf({ W: Wd, H: Hd, safeT: parseFloat(cs.paddingTop) || 0, safeB: parseFloat(cs.paddingBottom) || 0 });
    const { face: f, board: b, s } = fit;
    root.style.setProperty('--u', String(s));
    root.style.setProperty('--cc-cell', px(b.c));
    root.style.setProperty('--cc-gap', px(b.g));
    scene.layout(fit);
    Object.assign(els.face.style, { left: px(f.x), top: px(f.y), width: px(f.w), height: px(f.h) });
    Object.assign(els.board.style, { left: px(b.x - f.x), top: px(b.y - f.y), width: px(b.w), height: px(b.h) });
    Object.assign(els.water.style, { left: px(b.x - f.x), top: px(b.y - f.y), width: px(b.w), height: px(b.h) });
    for (const k of LOOKS) {
      const p = PICS[k];
      for (const [el, box] of [[els.leds[k], p.led], [els.ctrs[k], p.ctr]]) {
        const r = topRect(fit, box);
        Object.assign(el.style, { left: px(r.x), top: px(r.y), width: px(r.w), height: px(r.h), fontSize: px(r.h * 0.66) });
      }
    }
    // the glass in each well (the look's own outline), the button = the union of both looks' wells (+ the lip) — the whole well taps
    for (const b2 of [els.dig, els.buoy]) {
      const side = b2.dataset.side, g = Object.fromEntries(LOOKS.map(k => [k, wellOf(fit, k, side)]));
      const pad = 6 * s, x0 = Math.min(...LOOKS.map(k => g[k].x)) - pad, y0 = Math.min(...LOOKS.map(k => g[k].y)) - pad;
      const x1 = Math.max(...LOOKS.map(k => g[k].x + g[k].w)) + pad, y1 = Math.max(...LOOKS.map(k => g[k].y + g[k].h)) + pad;
      Object.assign(b2.style, { left: px(x0), top: px(y0), width: px(x1 - x0), height: px(y1 - y0) });
      for (const gl of b2.querySelectorAll('.cc-glass')) {
        const q = g[gl.dataset.k], sv = gl.firstChild;
        Object.assign(gl.style, { left: px(q.x - x0), top: px(q.y - y0), width: px(q.w), height: px(q.h), fontSize: px(Math.max(15, Math.min(q.h * 0.3, 23 * s))) });
        sv.setAttribute('viewBox', `0 0 ${q.w.toFixed(2)} ${q.h.toFixed(2)}`);
        sv.setAttribute('width', q.w.toFixed(2)); sv.setAttribute('height', q.h.toFixed(2));
        for (const p of sv.children) p.setAttribute('d', q.d);
      }
    }
    // the end screen's two places: the result on the face; SHARE then BACK TO THE DAILIES (THIS WEEK's foot — stacked, one width) over the
    // button panel down to the wells' foot — on a short screen the foot rises over the face's own foot (the result then centres above it)
    const wellsFoot = Math.max(...LOOKS.flatMap(k => ['left', 'right'].map(sd => { const q = wellOf(fit, k, sd); return q.y + q.h; }))) + 4 * s;
    const footBot = Math.min(fit.H - fit.mB, wellsFoot), FOOT_H = 2 * 48 + 10 + 16;
    const footTop = Math.min(f.y + f.h + 8 * s, footBot - FOOT_H);
    for (const [k, v] of [['--cc-face-x', f.x], ['--cc-face-y', f.y], ['--cc-face-w', f.w], ['--cc-face-h', f.h], ['--cc-foot-y', footTop], ['--cc-foot-h', footBot - footTop], ['--cc-end-pb', Math.max(0, f.y + f.h - footTop + 6)]]) root.style.setProperty(k, px(v));
    fitted = { cell: b.c, gap: b.g, s, give: fit.give, board: { x: b.x, y: b.y, w: b.w, h: b.h } };
  }
  let fitted = null;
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
    c.dataset.n = n != null ? String(n) : '';
    const num = c.firstChild;
    num.textContent = n > 0 ? String(n) : '';
    // the buoy + the light are drawn objects inside the cell (made on demand, kept)
    let bu = c.querySelector('.cc-buoy');
    if (b && !bu) { bu = svg('0 0 24 24', 'cc-buoy', BUOY); c.append(bu); }
    if (!b && bu) bu.remove();
    let lt = c.querySelector('.cc-light');
    if (lit && !lt) { lt = svg('0 0 24 24', 'cc-light', BURST); c.append(lt); if (burst && !reducedMotion()) { const ring = h('i.cc-ring'); c.append(ring); later(() => ring.remove(), 900); } }
    if (surf && !reducedMotion()) {
      // DFIX5 — THE NUMBER SURFACES: the tapped cell's own number rises into place the moment its answer lands (never waits for the rings)
      c.classList.remove('is-pop', 'is-surf'); void c.offsetWidth; c.classList.add('is-surf');
      later(() => c.classList.remove('is-surf'), SURF_MS + 80);
    } else if (pop && !reducedMotion()) {
      c.style.setProperty('--d', `${delay}ms`);
      c.classList.remove('is-pop'); void c.offsetWidth; c.classList.add('is-pop');
      later(() => c.classList.remove('is-pop'), delay + 420);
    }
    c.setAttribute('aria-label', lit ? 'a searchlight' : n != null ? (n ? `${n}` : 'calm water') : b ? 'a beacon' : 'water');
  }
  function paintAll() { for (let i = 0; i < cells.length; i++) paintCell(i); paintStatus(); }
  function paintStatus() {
    const shown = shownSpots();
    els.spots.forEach((s, k) => s.classList.toggle('is-on', k < shown));
    if (scene) scene.lit(shown);   // (the warning lamps: the next one lights as a spot lands)
    const left = String(Math.max(0, buoysLeft(view, [...buoys].filter(i => !om.has(i) && !ls.has(i)).length)));
    for (const k of LOOKS) { const t = els.ctrs[k].firstChild; if (t.textContent !== left) t.textContent = left; }
    paintTime();
  }
  function paintTime() {
    const t = fmtClock(ready ? clockMs({ ...view, spots: shownSpots() }, serverNow()) : 0);
    for (const k of LOOKS) { const e = els.leds[k].firstChild; if (e.textContent !== t) e.textContent = t; }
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
  /** where a cell's centre is, in the screen's own px (read ONCE per beam — never in a frame loop) */
  function spotGeo(i) {
    const r = root.getBoundingClientRect(), c = cells[i].getBoundingClientRect();
    return { W: r.width, H: r.height, x: c.left - r.left + c.width / 2, y: c.top - r.top + c.height / 2, s: c.width };
  }
  /**
   * ONE BEAM: a long soft cone pivoting on an off-screen lamp at `from` ({ x, y } in screen px) that sweeps in (`swing` degrees short of the
   * cell) and lands on the cell's centre, holds, fades. transform + opacity only (WAAPI on the compositor); resolves when it LANDS.
   */
  function beam(g, from, { delay = 0, swing = 38, travel = SWEEP.travel } = {}) {
    const dx = g.x - from.x, dy = g.y - from.y;
    const len = Math.hypot(dx, dy) + g.s * 0.9, ang = Math.atan2(dy, dx) * 180 / Math.PI;
    const spread = g.s * 3.2;
    const start = ang + (from.x > g.W / 2 ? swing : -swing) * (from.y > g.H ? -1 : 1);
    const el = h('i.cc-beam', { style: { left: `${from.x}px`, top: `${from.y - spread / 2}px`, width: `${len}px`, height: `${spread}px` } }, h('i.cc-beam-l', h('i.cc-beam-h')));
    els.fx.append(el);
    beams++;
    const light = el.firstChild;
    el.animate([{ transform: `rotate(${start}deg)` }, { transform: `rotate(${ang}deg)` }], { duration: travel, delay, easing: 'cubic-bezier(0.33, 0.05, 0.22, 1)', fill: 'both' });
    light.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 1 }], { duration: travel, delay, easing: 'linear', fill: 'both' });
    return new Promise(res => later(() => {
      light.animate([{ opacity: 1 }, { opacity: 0 }], { duration: SWEEP.fade, delay: SWEEP.hold, easing: 'ease-out', fill: 'both' });
      later(() => { el.remove(); beams--; }, SWEEP.hold + SWEEP.fade + 40);
      res();
    }, delay + travel));
  }
  /** the pool of light on the cell + "+30 s" floating up from it (when the beam lands) */
  function landFx(g, caught) {
    const pool = h('i.cc-pool', { style: { left: `${g.x}px`, top: `${g.y}px`, width: `${g.s * 2.6}px`, height: `${g.s * 2.6}px` } });
    els.fx.append(pool);
    pool.animate([{ opacity: 0, transform: 'translate(-50%, -50%) scale(0.4)' }, { opacity: 1, transform: 'translate(-50%, -50%) scale(1)', offset: 0.35 }, { opacity: 0, transform: 'translate(-50%, -50%) scale(1.15)' }], { duration: SWEEP.hold + SWEEP.fade + 200, easing: 'ease-out', fill: 'both' });
    later(() => pool.remove(), SWEEP.hold + SWEEP.fade + 260);
    if (caught) return;
    const f = h('i.cc-float', { style: { left: `${g.x}px`, top: `${g.y - g.s * 0.55}px` } }, `+${SPOT_S} s`);
    els.fx.append(f);
    f.animate([{ opacity: 0, transform: 'translate(-50%, 6px)' }, { opacity: 1, transform: 'translate(-50%, -6px)', offset: 0.18 }, { opacity: 1, transform: 'translate(-50%, -22px)', offset: 0.7 }, { opacity: 0, transform: 'translate(-50%, -34px)' }], { duration: 1250, easing: 'ease-out', fill: 'both' });
    later(() => f.remove(), 1300);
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
    if (resp && typeof resp.now === 'number' && rtt <= bestRtt) { bestRtt = rtt; offset = resp.now - (d0 + d1) / 2; }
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
        resync();   // out of step (finished, a refused chord, a cell the server says is shut): the server's record is the truth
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
    if (owner && m.a === 'dig') {
      // (the frame after the number lands = painted; a page with no frames coming — a hidden pane — falls back to a timer)
      let once = false; const go = () => { if (!once) { once = true; diag(m, server); } };
      requestAnimationFrame(go); setTimeout(go, 100);
    }
  }
  /** DFIX5 — THE OWNER'S DIG READOUT: the last dig (the finger lifted → its number painted — measured at the frame after it lands), the
   *  server's own total (Server-Timing), the rest = the network; + the median of the last DIAG_N. Owner only (the server's `start` says so). */
  function diag(m, server) {
    if (gone || !els.diag) return;
    const ms = Math.round(performance.now() - m.at);
    digMs.push(ms); if (digMs.length > DIAG_N) digMs.shift();
    const sv = server && Number.isFinite(Number(server.total)) ? Math.round(Number(server.total)) : null;
    els.diag.textContent = diagLine(ms, sv, digMs);
    els.diag.hidden = false;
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
    els.hint.classList.add('is-gone');
    later(() => { if (els.hint) els.hint.hidden = true; }, reducedMotion() ? 0 : 700);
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
    const bu = cells[i].querySelector('.cc-buoy');
    if (bu && !reducedMotion()) { bu.classList.remove('is-new'); void bu.offsetWidth; bu.classList.add('is-new'); }
    paintStatus(); saveBuoys();
  }
  function nudge(i) {
    const c = cells[i];
    if (!c || reducedMotion()) return;
    c.classList.remove('is-nudge'); void c.offsetWidth; c.classList.add('is-nudge');
    later(() => c.classList.remove('is-nudge'), 400);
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
    const el = h(`i.cc-touch${reducedMotion() ? '.is-still' : ''}`, { 'aria-hidden': 'true' });
    c.append(el);
    touched++;
    later(() => el.remove(), TOUCH_MS + 40);
  }
  /** DFIX5 — two quick sonar rings out of the cell (one element, its two rings in CSS — transform + opacity on the compositor); reduced
   *  motion = one soft flash. Gone after PING_MS. Never waits for anything, never holds the number back. */
  function ping(i) {
    const c = cells[i];
    if (!c) return null;
    const el = h(`i.cc-ping${reducedMotion() ? '.is-flash' : ''}`, { 'aria-hidden': 'true' });
    c.append(el); c.classList.add('is-ping');   // (the cell over its neighbours while it rings — css z-index, no layout)
    pings++;
    later(() => { el.remove(); if (!c.querySelector('.cc-ping')) c.classList.remove('is-ping'); }, PING_MS + 40);
    return el;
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
  const buoyKey = () => `cc:buoys:${day || 'today'}:${(st && st.uid) || ''}`;
  function saveBuoys() { try { localStorage.setItem(buoyKey(), [...buoys].join(',')); } catch { /* fine */ } }
  function loadBuoys() { try { const s = localStorage.getItem(buoyKey()); buoys = new Set(s ? s.split(',').map(Number).filter(Number.isInteger) : []); } catch { buoys = new Set(); } }

  // ---- the run from the server (a mount, a resume, an out-of-step answer) --------------------------------------------------------
  async function resync() {
    let r;
    const d0 = Date.now();
    try { r = await judge.start(); } catch (e) {
      if (gone) return false;
      if (retryable(e)) { els.note.textContent = 'RECONNECTING'; els.note.classList.add('is-on'); await wait(1500); return resync(); }
      return false;
    }
    if (gone) return false;
    sample(r, d0, Date.now());
    els.note.textContent = ''; els.note.classList.remove('is-on'); net = false;
    const first = !ready;
    day = r.day || day;
    owner = !!r.owner;   // (DFIX5 — the owner's dig readout: the server's word, never the phone's)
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
    const { el: result } = ccEndResult(view, [...buoys]);
    const acts = endActions('cc', { onShare: () => share(), onBack: st && st.onBack, rec: finished === 'FAILED' ? NOT_RECORDED : '' });   // (DM1 — THE DAILY KIT)
    sharer().warm();   // (PFIX-3 — S11: the card is built NOW, as the end screen shows — the tap only sends it)
    const next = acts.next;
    els.rec = acts.rec;
    // THE RADAR: the result + the countdown on the screen face (a phosphor read-out); SHARE + BACK TO THE DAILIES over the button panel
    els.end.append(h('div.cc-end-face', result, next, acts.rec), h('div.cc-end-foot', acts.el));
    fitEndLine(els.end.querySelector('.cc-end-line'));
    tickClock(next);
  }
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
  /** "NEXT HARBOR IN 13:06:44" — to the next 4 am Eastern, ticking (the server's clock); a run that crossed the turn (DFIX1): today's is open */
  function tickClock(el) {
    clearInterval(clockT);
    clockT = tickTurn(el, { now: serverNow, day: dayKey, open: 'TODAY’S HARBOR IS OPEN', next: 'NEXT HARBOR IN', alive: () => !gone });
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
      build();
      paintAll();
      ccSfxBytes();   // (the sounds' bytes now; they decode once the audio is unlocked — never a wait, never a throw)
      tickT = setInterval(() => { if (gone) clearInterval(tickT); else if (ready && !ended) paintTime(); }, 250);
      resync();
      window.__coastclear = {
        view: () => view, buoys: () => [...buoys], pending: () => [...pending], mode: () => mode, ready: () => ready, finished: () => finished, score: () => doneScore,
        setMode, tap, long: i => toggleBuoy(i), resync, share, rtts: () => rtts.slice(), offset: () => offset, inflight: () => inflight.size, beams: () => beams,
        queued: () => queue.length, calls: () => calls, taps: () => taps.slice(),   // (DFIX3 — the coalescing + the timing)
        fit: () => fitted, fitAll: () => fit, pic: () => (scene ? scene.name() : ''), sceneReady: () => (scene ? scene.ready().then(() => true) : Promise.resolve(false)),
        digOn: () => digOn(), downs: () => downs, guarded: () => touches, touched: () => touched,   // (DAILY A)
        pings: () => pings, diag: () => (els.diag && !els.diag.hidden ? els.diag.textContent : ''), owner: () => owner,   // (DFIX5)
        // (CITY A — item 32: the end line for a made-up result (spots / pauses), painted + fitted as the end screen does — the e2e's wrap check)
        endLineFor: (v) => new Promise(res => { const el = els.end && els.end.querySelector('.cc-end-line'); if (!el) { res(null); return; } el.style.letterSpacing = ''; el.textContent = endLineNb({ ...view, ...v }); fitEndLine(el); requestAnimationFrame(() => requestAnimationFrame(() => res({ text: el.textContent, ls: el.dataset.ls }))); }),
        shareInputs: () => shareInputs(view, dayKey()), shareLine: () => shareLine(view, dayKey()),
        state: () => ({ ready, done: view.done, out: view.out, spots: view.spots, shown: shownSpots(), open: view.open.length, lit: view.lit.length, buoys: buoys.size, pending: pending.size, inflight: inflight.size, queued: queue.length, calls, beams, landing: landing.size, mode, note: els.note.textContent, end: ended && els.end.classList.contains('is-in'), clock: els.time.textContent, paused: !!view.paused, pauses: view.pauses, hint: !!(els.hint && !els.hint.hidden && !hintGone) }),
      };
    },
    update(state) { st = state; },
    unmount() {
      gone = true;
      for (const t of timers) clearTimeout(t);
      timers = [];
      clearInterval(tickT); clearInterval(netT); clearInterval(clockT);
      if (fitRO) { fitRO.disconnect(); fitRO = null; } fitted = null; fit = null;
      if (lookMo) { lookMo.disconnect(); lookMo = null; }
      if (scene) { scene.destroy(); scene = null; }
      if (press) clearTimeout(press.t);
      if (root) { clear(root); root.classList.remove('cc-screen', 'is-end', 'is-leaving', 'is-wash', 'cc-bare'); delete root.dataset.ready; delete root.dataset.mode; delete root.dataset.out; for (const v of ['--u', '--cc-cell', '--cc-gap', '--cc-face-x', '--cc-face-y', '--cc-face-w', '--cc-face-h', '--cc-foot-y', '--cc-foot-h', '--cc-end-pb']) root.style.removeProperty(v); }
      delete window.__coastclear;
      root = null; cells.length = 0; press = null; pending = new Set(); inflight = new Map(); landing.clear(); beams = 0; queue = []; flying = false; taps.length = 0;
      digMs.length = 0; owner = false; pings = 0; downs = 0; touches = 0; touched = 0;
    },
  };
  return api;
}
