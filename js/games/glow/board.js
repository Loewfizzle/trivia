// GLOW WORDS — THE BOARD (DAILY B — docs/glow.md "THE PLAY SCREEN"; THE PAD MACHINE, Dec 21: the 16 pads are PAINTED — machine.js — and this
// board lies exactly over them: 4 equal pitches each way, each pad's box = its pitch less half a gap round it — fit.js#board): the letters on
// the pads, the swipe, the path BENEATH the letters, every moment, in both looks (css/glow.css). A lit pad = its backlight from inside (night
// pink · day orange — `.gl-tint`), sitting ~2 pt pressed. THE 60 FPS RULE: everything that moves is opacity / transform on the compositor (the
// pads lighting, the flashes, the sputter, the pulse); the path's GLOW is ONE canvas at the board's CSS size (1× — soft), its core + the
// moment's flash their own canvases at the device's pixels (sharp at 3× — THE PAD MACHINE: an SVG polyline's new points laid it out), the letters DOM text set once a grid (their lit ink a second layer, opacity only). Nothing is redrawn in a frame unless
// the path changed; the board box is read once a swipe (its pointerdown), never in a frame. Taps = pointer events (THE TAP WATCH), never `click`.
// THE HIT ZONES (play.js) are unchanged: grid units over the board's own box.
//   createBoard(parent, { look, onStep(path, added), onTrace(path) → { v, w, p } | null }) → { setGrid, setLive, setCount, layout, moment, lit, el, test }
import { h } from '../../ui/dom.js';
import { TILES, SIZE, tileText } from './rules.js';
import { hitTile, tilesAlong, stepPath, momentOf } from './play.js';

const REDUCED = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** the path's colours by look (the canvas glow + the SVG core) — night: a pink neon tube · day: an orange line of light (THE PAD MACHINE —
 *  was sky blue) */
export const PATH_INK = Object.freeze({
  night: { glow: '255, 79, 216', tube: '#ff4fd8', core: '#ffe0f5' },
  day: { glow: '255, 122, 26', tube: '#ff7a1a', core: '#fff4e6' },
});
/** the flash's ink: a valid word bright · 6+ letters THE TICKET GREEN (both looks: its night + day ink) · a wrong word dies in its own ink */
const FLASH = { night: { good: '#fff3fb', green: '#9cff7a', die: '#ff4fd8' }, day: { good: '#fffaf2', green: '#22b02a', die: '#ff7a1a' } };
/** the first press takes a tile anywhere on its face (a start near an edge isn't lost); the swipe's later tiles need THE INNER ZONE */
const START_INNER = 0.92;

export function createBoard(parent, { look = () => 'night', onStep = () => {}, onTrace = () => null } = {}) {
  const faces = [], cells = [];
  const facesEl = h('div.gl-faces'), lettersEl = h('div.gl-letters', { 'aria-hidden': 'true' });
  for (let i = 0; i < TILES; i++) {
    const f = h('div.gl-face', h('span.gl-tint'));
    const c = h('div.gl-cell', h('span.gl-off'), h('span.gl-on'));
    faces.push(f); cells.push(c); facesEl.append(f); lettersEl.append(c);
  }
  const glow = h('canvas.gl-glow', { 'aria-hidden': 'true' });
  const core = h('canvas.gl-path', { 'aria-hidden': 'true' });
  const flashC = h('canvas.gl-flash', { 'aria-hidden': 'true' });
  const count = h('div.gl-count', { 'aria-live': 'polite' });
  const board = h('div.gl-board', { role: 'grid', 'aria-label': 'the letter grid — swipe through touching letters' }, facesEl, glow, core, flashC, lettersEl, count);
  const el = h('div.gl-boardwrap', board);
  parent.append(el);

  let grid = '', live = false, path = [], swipe = null, size = 0, dpr = 1;
  // ---- the glow canvas at the board's CSS size (1×): sized by a ResizeObserver — never read in a frame
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(es => { for (const e of es) { const w = Math.round(e.contentRect.width); if (w && w !== size) { size = w; dpr = Math.min(3, globalThis.devicePixelRatio || 1); glow.width = glow.height = Math.round(w * Math.min(2, dpr)); core.width = core.height = flashC.width = flashC.height = Math.round(w * dpr); drawPath(); } } }) : null;
  if (ro) ro.observe(board);
  // (a sunrise / sunset mid-run: the glow's ink follows the look — the canvas is redrawn once, on the change)
  const mo = typeof MutationObserver === 'function' ? new MutationObserver(() => drawPath()) : null;
  if (mo && document.body) mo.observe(document.body, { attributes: true, attributeFilter: ['data-look'] });
  const ctr = i => [((i % SIZE) + 0.5) * 100, (Math.floor(i / SIZE) + 0.5) * 100];
  /** a path's line on a canvas (px per board unit k): each [width (/400 of the board), ink] stroked in turn */
  function stroke(c, p, k, layers) {
    c.lineCap = c.lineJoin = 'round';
    c.beginPath();
    p.forEach((i, n) => { const [x, y] = ctr(i); if (n) c.lineTo(x * k, y * k); else c.moveTo(x * k, y * k); });
    if (p.length === 1) { const [x, y] = ctr(p[0]); c.lineTo(x * k + 0.01, y * k); }
    for (const [w, ink, a = 1] of layers) { c.globalAlpha = a; c.lineWidth = w * k; c.strokeStyle = ink; c.stroke(); }
    c.globalAlpha = 1;
  }
  function drawPath() {
    const cc = core.getContext && core.getContext('2d');
    if (cc && size) {
      cc.clearRect(0, 0, core.width, core.height);
      const ink = PATH_INK[look() === 'day' ? 'day' : 'night'];
      if (path.length) stroke(cc, path, core.width / 400, [[11, ink.tube, look() === 'day' ? 0.7 : 0.65], [5.4, ink.core]]);
    }
    const c = glow.getContext && glow.getContext('2d');
    if (!c || !size) return;
    c.clearRect(0, 0, glow.width, glow.height);
    if (path.length < 1) return;
    // the soft glow hugging the tube (the review: a wide 1× band showed as a blocky stripe in the gutters beside the line)
    const ink = PATH_INK[look() === 'day' ? 'day' : 'night'];
    // (six thin steps, each a little narrower + adding a little light: a smooth falloff — two wide translucent strokes read as hard bands)
    stroke(c, path, glow.width / 400, [36, 30, 25, 20, 16, 12].map(w => [w, `rgba(${ink.glow}, 0.07)`]));
  }
  /** the lit pads = the path (the backlight comes on from inside with a tiny flicker + the pad presses ~2 pt — css) */
  function lit(p, added = -1) {
    const on = new Set(p);
    for (let i = 0; i < TILES; i++) { const v = on.has(i); faces[i].classList.toggle('is-on', v); cells[i].classList.toggle('is-on', v); }
    if (added >= 0 && !REDUCED()) {
      const o = faces[added].firstChild;
      if (o.animate) o.animate([{ opacity: 0.2 }, { opacity: 1, offset: 0.3 }, { opacity: 0.55, offset: 0.55 }, { opacity: 1 }], { duration: 170, easing: 'linear' });
    }
  }
  function setPath(p, added = -1) { path = p; lit(p, added); drawPath(); }

  // ---- THE SWIPE (pointer events; the board's box read ONCE, at the press)
  const toGrid = (e, box) => [((e.clientX - box.left) / box.width) * SIZE, ((e.clientY - box.top) / box.height) * SIZE];
  board.addEventListener('pointerdown', e => {
    if (!live || swipe) return;
    const box = board.getBoundingClientRect(), [gx, gy] = toGrid(e, box), t = hitTile(gx, gy, START_INNER);
    if (t < 0) return;
    e.preventDefault();
    try { board.setPointerCapture(e.pointerId); } catch { /* fine */ }
    swipe = { id: e.pointerId, box, gx, gy };
    setPath([t], t);
    onStep(path, t);
  });
  board.addEventListener('pointermove', e => {
    if (!swipe || e.pointerId !== swipe.id) return;
    const [gx, gy] = toGrid(e, swipe.box);
    for (const t of tilesAlong(swipe.gx, swipe.gy, gx, gy)) {
      const q = stepPath(path, t);
      if (q === path) continue;
      const added = q.length > path.length ? t : -1;
      setPath(q, added);
      onStep(q, added);
    }
    swipe.gx = gx; swipe.gy = gy;
  });
  const end = (e, cancel) => {
    if (!swipe || (e && e.pointerId !== swipe.id)) return;
    swipe = null;
    if (cancel) { clearPath(); onStep([], -1); return; }   // (the half-built word off the LCD too)
    finish(path);
  };
  board.addEventListener('pointerup', e => end(e, false));
  board.addEventListener('pointercancel', e => end(e, true));
  board.addEventListener('lostpointercapture', e => { if (swipe && e.pointerId === swipe.id) end(e, false); });
  function clearPath() { setPath([]); }
  /** a finished swipe → the run's verdict → its moment */
  function finish(p) {
    const r = p.length ? onTrace(p.slice()) : null;
    if (!r || r.v === 'short') { clearPath(); return r; }
    moment(r, p);
    return r;
  }

  // ---- THE MOMENTS (opacity / transform only — WAAPI; reduced motion: the path simply clears)
  function flashOf(p, ink, keys, ms) {
    const c = flashC.getContext && flashC.getContext('2d');
    if (!c || !size) return;
    c.clearRect(0, 0, flashC.width, flashC.height);
    if (REDUCED() || !flashC.animate) return;
    stroke(c, p, flashC.width / 400, [[22, ink, 0.35], [12, ink, 0.6], [5.5, ink]]);
    flashC.animate(keys, { duration: ms, easing: 'ease-out' });
  }
  /** the swiped letters stay lit while the flash fades (never a bright flash under unlit glass) */
  let litT = 0;
  function holdLit(p, ms) { clearTimeout(litT); lit(p); litT = setTimeout(() => { if (!swipe && !path.length) lit([]); }, ms); }
  function moment(r, p) {
    const L = look() === 'day' ? 'day' : 'night', F = FLASH[L];
    if (r.v === 'good') {
      const m = momentOf(r.w.length);
      flashOf(p, m === 'plain' ? F.good : F.green, m === 'plain' ? [{ opacity: 1 }, { opacity: 0.9, offset: 0.25 }, { opacity: 0 }] : [{ opacity: 1 }, { opacity: 1, offset: 0.45 }, { opacity: 0 }], m === 'plain' ? 420 : m === 'grid' ? 1000 : 700);   // (6+ / 8+: the green line held bright, then fading)
      clearPath();
      if (!REDUCED()) holdLit(p, m === 'plain' ? 380 : m === 'grid' ? 900 : 600);
      // 8+ letters: EVERY pad pulses once — a quick bright wave from the top-left corner across the OTHER pads (the word's own stay lit,
      // standing out — the review); opacity only
      if (m === 'grid' && !REDUCED()) { const own = new Set(p); faces.forEach((f, i) => { const t = f.firstChild; if (!own.has(i) && t.animate) t.animate([{ opacity: 0 }, { opacity: 0.85, offset: 0.25 }, { opacity: 0 }], { duration: 420, delay: 80 + ((i % SIZE) + Math.floor(i / SIZE)) * 38, easing: 'ease-out' }); }); }
      return;
    }
    if (r.v === 'again') {
      flashOf(p, F.good, [{ opacity: 0.55 }, { opacity: 0.15, offset: 0.3 }, { opacity: 0.45, offset: 0.55 }, { opacity: 0 }], 460);
      if (!REDUCED()) for (const i of p) { const t = faces[i].firstChild; if (t.animate) t.animate([{ opacity: 0.7 }, { opacity: 0.25, offset: 0.3 }, { opacity: 0.6, offset: 0.55 }, { opacity: 0 }], { duration: 460, easing: 'linear' }); }
      clearPath(); return;
    }
    // a WRONG word (both looks): the lit pads SPUTTER OUT — a flicker, then dark — and the path dies in its own ink
    flashOf(p, F.die, [{ opacity: 1 }, { opacity: 0.12, offset: 0.14 }, { opacity: 0.85, offset: 0.26 }, { opacity: 0.05, offset: 0.42 }, { opacity: 0.55, offset: 0.55 }, { opacity: 0 }], 440);
    if (!REDUCED()) for (const i of p) {
      const t = faces[i].firstChild, o = cells[i].lastChild;
      const K = [{ opacity: 1 }, { opacity: 0.12, offset: 0.16 }, { opacity: 0.9, offset: 0.3 }, { opacity: 0.05, offset: 0.46 }, { opacity: 0.6, offset: 0.6 }, { opacity: 0 }];
      if (t.animate) t.animate(K, { duration: 440, easing: 'linear' });
      if (o.animate) o.animate(K, { duration: 440, easing: 'linear' });
    }
    clearPath();
  }

  return {
    el, board,
    setGrid(g) {
      grid = String(g || '');
      for (let i = 0; i < TILES; i++) { const t = tileText(grid[i] || ' '), [a, b] = cells[i].children, shown = t.length > 1 ? 'Qu' : t; a.textContent = shown; b.textContent = shown; cells[i].classList.toggle('is-qu', t.length > 1); }   // (the pad shows Qu — the stills; the word spells QU)
    },
    setLive(v) { live = !!v; if (!live) { swipe = null; clearPath(); } el.classList.toggle('is-live', live); },
    /** the 3 · 2 · 1 (shown on the LCD — machine.js; here the pads stay dark, no letters, until GO) — '' = none; kept for a screen reader */
    setCount(t) { if (count.textContent !== t) count.textContent = t; el.classList.toggle('is-count', !!t); },
    /** THE FIT: the board's box over the painted pads (px) — static styles, a resize only */
    layout({ x, y, w, h: hh, pad, gap }) {
      Object.assign(el.style, { left: `${x.toFixed(2)}px`, top: `${y.toFixed(2)}px`, width: `${w.toFixed(2)}px`, height: `${hh.toFixed(2)}px` });
      el.style.setProperty('--gs', `${w.toFixed(2)}px`);
      el.style.setProperty('--gm', `${(gap / 2).toFixed(3)}px`);
      el.style.setProperty('--pz', `${pad.toFixed(2)}px`);
    },
    moment, lit,
    /** the E2E's swipe without a finger: the same path through the same verdict + moment */
    test: { trace: p => { if (!live) return null; setPath(p, p[p.length - 1]); return finish(p); }, hold: p => { setPath(p, p[p.length - 1]); onStep(path, p[p.length - 1]); }, path: () => path.slice(), grid: () => grid, live: () => live },
    destroy() { if (ro) ro.disconnect(); if (mo) mo.disconnect(); el.remove(); },
  };
}
