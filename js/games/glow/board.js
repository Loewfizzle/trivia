// GLOW WORDS — THE BOARD (DAILY B — docs/glow.md "THE PLAY SCREEN"): the 4 × 4 tiles, the swipe, the path, the timer and every moment, in both
// looks (css/glow.css). THE 60 FPS RULE: everything that moves is opacity / transform on the compositor (the tiles lighting, the flashes, the
// shake, the surge, the timer's drain); the path's GLOW is ONE canvas at the board's CSS size (1× — the glow is soft, it needs no 3×), its core an
// SVG polyline (vector — sharp at 3×), the letters DOM text (sharp at any size). Nothing is redrawn in a frame unless the path changed; the board
// box is read once a swipe (its pointerdown), never in a frame. Taps = pointer events (THE TAP WATCH), never `click`.
//   createBoard(parent, { look, onStep(path, added), onTrace(path) → { v, w, p } | null }) → { setGrid, setLive, setTimer, setCount, moment, lit, el, test }
import { h } from '../../ui/dom.js';
import { TILES, SIZE, tileText } from './rules.js';
import { hitTile, tilesAlong, stepPath, momentOf } from './play.js';

const SVGNS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, attrs = {}) => { const e = document.createElementNS(SVGNS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };
const REDUCED = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** the path's colours by look (the canvas glow + the SVG core) — night: a pink neon tube · day: a sky-blue line of light */
export const PATH_INK = Object.freeze({
  night: { glow: '255, 79, 216', tube: '#ff4fd8', core: '#ffe0f5' },
  day: { glow: '91, 184, 255', tube: '#5bb8ff', core: '#ffffff' },
});
/** the flash's ink: a valid word bright · 6+ letters THE TICKET GREEN (both looks: its night + day ink) · a wrong word dies in its own ink */
const FLASH = { night: { good: '#fff3fb', green: '#9cff7a', die: '#ff4fd8' }, day: { good: '#ffffff', green: '#2e9a2a', die: '#9aa7b8' } };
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
  const pathSvg = svgEl('svg', { class: 'gl-path', viewBox: '0 0 400 400', 'aria-hidden': 'true' });
  const p1 = svgEl('polyline', { class: 'gl-p1' }), p2 = svgEl('polyline', { class: 'gl-p2' });
  pathSvg.append(p1, p2);
  const flashSvg = svgEl('svg', { class: 'gl-flash', viewBox: '0 0 400 400', 'aria-hidden': 'true' });
  const f1 = svgEl('polyline', { class: 'gl-f1' }), f2 = svgEl('polyline', { class: 'gl-f2' });
  flashSvg.append(f1, f2);
  const segs = ['t', 'r', 'b', 'l'].map(k => h(`span.gl-seg.gl-seg-${k}`));
  const frame = h('div.gl-frame', { 'aria-hidden': 'true' }, ...segs);
  const surge = h('div.gl-surge', { 'aria-hidden': 'true' });
  const count = h('div.gl-count', { 'aria-live': 'polite' });
  const board = h('div.gl-board', { role: 'grid', 'aria-label': 'the letter grid — swipe through touching letters' }, facesEl, glow, pathSvg, flashSvg, lettersEl, surge, frame, count);
  const barFill = h('span.gl-bar-fill');
  const bar = h('div.gl-bar', { 'aria-hidden': 'true' }, barFill);
  const el = h('div.gl-boardwrap', bar, board);
  parent.append(el);

  let grid = '', live = false, path = [], swipe = null, size = 0;
  // ---- the glow canvas at the board's CSS size (1×): sized by a ResizeObserver — never read in a frame
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(es => { for (const e of es) { const w = Math.round(e.contentRect.width); if (w && w !== size) { size = w; glow.width = glow.height = w; drawPath(); } } }) : null;
  if (ro) ro.observe(board);
  // (a sunrise / sunset mid-run: the glow's ink follows the look — the canvas is redrawn once, on the change)
  const mo = typeof MutationObserver === 'function' ? new MutationObserver(() => drawPath()) : null;
  if (mo && document.body) mo.observe(document.body, { attributes: true, attributeFilter: ['data-look'] });
  const ctr = i => [((i % SIZE) + 0.5) * 100, (Math.floor(i / SIZE) + 0.5) * 100];
  const pts = p => p.map(i => ctr(i).join(',')).join(' ');
  function drawPath() {
    const s = pts(path);
    p1.setAttribute('points', s); p2.setAttribute('points', s);
    const c = glow.getContext && glow.getContext('2d');
    if (!c || !size) return;
    c.clearRect(0, 0, size, size);
    if (path.length < 1) return;
    const k = size / 400, ink = PATH_INK[look() === 'day' ? 'day' : 'night'];
    c.lineCap = c.lineJoin = 'round';
    c.beginPath();
    path.forEach((i, n) => { const [x, y] = ctr(i); if (n) c.lineTo(x * k, y * k); else c.moveTo(x * k, y * k); });
    if (path.length === 1) { const [x, y] = ctr(path[0]); c.lineTo(x * k + 0.01, y * k); }
    for (const [w, a] of [[size * 0.13, 0.1], [size * 0.085, 0.16], [size * 0.05, 0.26]]) { c.lineWidth = w; c.strokeStyle = `rgba(${ink.glow}, ${a})`; c.stroke(); }
  }
  /** the lit tiles = the path (night: a tube buzzes on with a tiny flicker · day: the tile presses in + tints blue — css) */
  function lit(p, added = -1) {
    const on = new Set(p);
    for (let i = 0; i < TILES; i++) { const v = on.has(i); faces[i].classList.toggle('is-on', v); cells[i].classList.toggle('is-on', v); }
    if (added >= 0 && look() !== 'day' && !REDUCED()) {
      const o = cells[added].lastChild;
      if (o.animate) o.animate([{ opacity: 0 }, { opacity: 0.9, offset: 0.3 }, { opacity: 0.3, offset: 0.55 }, { opacity: 1 }], { duration: 170, easing: 'linear' });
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
    if (cancel) { clearPath(); return; }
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
    const s = pts(p);
    f1.setAttribute('points', s); f2.setAttribute('points', s);
    flashSvg.style.setProperty('--fl', ink);
    if (REDUCED() || !flashSvg.animate) return;
    flashSvg.animate(keys, { duration: ms, easing: 'ease-out' });
  }
  /** the swiped letters stay lit while the flash fades (never a bright flash under unlit glass) */
  let litT = 0;
  function holdLit(p, ms) { clearTimeout(litT); lit(p); litT = setTimeout(() => { if (!swipe && !path.length) lit([]); }, ms); }
  function moment(r, p) {
    const L = look() === 'day' ? 'day' : 'night', F = FLASH[L];
    if (r.v === 'good') {
      const m = momentOf(r.w.length);
      flashOf(p, m === 'plain' ? F.good : F.green, [{ opacity: 1 }, { opacity: 0.9, offset: 0.25 }, { opacity: 0 }], m === 'plain' ? 420 : 640);
      clearPath();
      if (!REDUCED()) holdLit(p, m === 'plain' ? 380 : 560);
      if (m === 'grid' && !REDUCED()) {
        if (board.animate) board.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.035)', offset: 0.35 }, { transform: 'scale(1)' }], { duration: 520, easing: 'ease-out' });
        if (surge.animate) surge.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], { duration: 720, easing: 'ease-out' });
      }
      return;
    }
    if (r.v === 'again') { flashOf(p, F.good, [{ opacity: 0.55 }, { opacity: 0.15, offset: 0.3 }, { opacity: 0.45, offset: 0.55 }, { opacity: 0 }], 460); clearPath(); return; }
    // a WRONG word — night: the tube sputters and dies (the path + its lit letters flicker out) · day: a soft shake
    if (L === 'night') {
      flashOf(p, F.die, [{ opacity: 1 }, { opacity: 0.12, offset: 0.14 }, { opacity: 0.85, offset: 0.26 }, { opacity: 0.05, offset: 0.42 }, { opacity: 0.55, offset: 0.55 }, { opacity: 0 }], 440);
      if (!REDUCED()) for (const i of p) { const o = cells[i].lastChild; if (o.animate) o.animate([{ opacity: 1 }, { opacity: 0.15, offset: 0.2 }, { opacity: 0.8, offset: 0.35 }, { opacity: 0 }], { duration: 400, easing: 'linear' }); }
    } else if (!REDUCED() && board.animate) {
      flashOf(p, F.die, [{ opacity: 0.6 }, { opacity: 0 }], 300);
      board.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(2px)' }, { transform: 'translateX(0)' }], { duration: 320, easing: 'ease-out' });
    }
    clearPath();
  }

  // ---- THE TIMER — night: the green tube round the grid DRAINING (four sides, each a scale on its own origin: the left side goes first) ·
  //      day: the sky-blue bar. The last 10 s flicker faster (css .is-last). Written only when a value changes.
  let lastFrac = -1, lastLast = null;
  function setTimer(frac, last10) {
    const f = Math.max(0, Math.min(1, frac));
    if (Math.abs(f - lastFrac) >= 0.0005 || f === 0) {
      lastFrac = f;
      const L = f * 4;
      segs[0].style.transform = `scaleX(${Math.max(0, Math.min(1, L))})`;
      segs[1].style.transform = `scaleY(${Math.max(0, Math.min(1, L - 1))})`;
      segs[2].style.transform = `scaleX(${Math.max(0, Math.min(1, L - 2))})`;
      segs[3].style.transform = `scaleY(${Math.max(0, Math.min(1, L - 3))})`;
      barFill.style.transform = `scaleX(${f})`;
    }
    if (last10 !== lastLast) { lastLast = last10; el.classList.toggle('is-last', !!last10); }
  }
  return {
    el, board,
    setGrid(g) {
      grid = String(g || '');
      for (let i = 0; i < TILES; i++) { const t = tileText(grid[i] || ' '), [a, b] = cells[i].children; a.textContent = t; b.textContent = t; cells[i].classList.toggle('is-qu', t.length > 1); }
    },
    setLive(v) { live = !!v; if (!live) { swipe = null; clearPath(); } el.classList.toggle('is-live', live); },
    setTimer,
    /** the 3 · 2 · 1 over the grid ('' = none) */
    setCount(t) { if (count.textContent !== t) { count.textContent = t; count.classList.toggle('is-word', t.length > 1); } el.classList.toggle('is-count', !!t); },
    moment, lit,
    /** the E2E's swipe without a finger: the same path through the same verdict + moment */
    test: { trace: p => { if (!live) return null; setPath(p, p[p.length - 1]); return finish(p); }, hold: p => { setPath(p, p[p.length - 1]); onStep(path, p[p.length - 1]); }, path: () => path.slice(), grid: () => grid, live: () => live },
    destroy() { if (ro) ro.disconnect(); if (mo) mo.disconnect(); el.remove(); },
  };
}
