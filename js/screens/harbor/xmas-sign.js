// THE CHRISTMAS SIGN (the owner, Nov 29 2026 — docs/harbor.md "THE CHRISTMAS SIGN"): Grok's real fir greenery as a SOLID BANK behind the WHOLE neon
// sign (NEON + SPEAKEASY), glass C9 bulbs scattered through it, a Santa hat WORN by the first N. The leaves' twin (leafbank.js — its halo + tube
// paths shared, never copied). In LOGO UNITS (ui/logo.js: the letters in 0..332 × 0..100, y down). Lazy: loaded in the season / by the force.
//   THE LAYOUT   ONE seeded layout (PURE — the same on every phone): firLayout() the pieces, back to front: the tips + sprigs pointing OUT past the
//                soft rounded shape (SHAPE — never a clean outline, never a ring), the runs laid in overlapping rows (solid), the curves +
//                sprigs over them; bulbLayout() ~20 bulbs in the OPEN greenery (clear of the tubes, SPEAKEASY + the hat), no two
//                neighbours one colour, each with its place in the lighting order (far apart first)
//   THE BAKE     each look drawn ONCE (safeCtx), a little a frame (the steps below), then swapped in: NIGHT (the greenery darkened, the tubes' light on the
//                near needles — signdress.js#lightField —, the halo round the tubes + under SPEAKEASY, the lit bulbs' POOLS on the needles, the bulbs), DARK
//                (the same with nothing lit: what a dim / a blackout shows), DAY (natural colours, lit glass only — no pools)
//   THE LAYERS   a box at z −1 in the logo's wrap (behind the tubes + their glow), SPEAKEASY lifted above it; the hat's BACK in that box, its
//                FRONT in a box at z 2: the tube runs between them. Everything fades with the wrap (the sign's own dims)
//   THE TWINKLE  a few small baked glows on lit bulbs (SPARKS, spread out; none at tier 0), their opacity breathing on the compositor (WAAPI — no script a frame); none with reduced motion
import { safeCtx, freeCanvases } from '../../ui/canvas-safe.js';
import { rngFrom, hashString } from '../../core/rng.js';
import { knob } from '../../core/harbor-schedule.js';
import { LOGO_LETTERS, LOGO_TUBE } from '../../ui/logo.js';
import { lightField } from './signdress.js';
import { tubePaths, paintHalo } from './leafbank.js';

const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2, RAD = Math.PI / 180;
const VB = { x: -26, y: -30, w: 384 };
const ART = '/assets/city/christmas/';
/** the bank's own box (logo units): the leaves' BANK_BOX, narrower at the sides, WIDENED at the foot (138 → 178): this bank stands behind SPEAKEASY */
export const XBOX = Object.freeze({ x0: -72, y0: -62, x1: 404, y1: 178 });
/** the bank's soft rounded shape (a superellipse) */
export const SHAPE = Object.freeze({ cx: 166, cy: 56, ax: 204, up: 94, down: 102, p: 3 });
/** SPEAKEASY (+ its ornaments) in logo units, measured at 390 */
export const WORD = Object.freeze({ x0: -4, x1: 338, y0: 129, y1: 150 });
/** the pieces: [their cell, long side (logo units), the way the tip points in the art (deg, y down)] */
export const PIECES = Object.freeze({ run: [150, 180], curve: [150, 180], deep: [136, 180], branch: [84, 180], bunch: [82, 190], tip: [64, 180], 'tip-a': [54, 211], 'tip-b': [54, 239], 'tip-c': [54, 236] });
const ASPECT = { run: 0.243, curve: 0.255, deep: 0.416, branch: 0.658, bunch: 0.625, tip: 0.372, 'tip-a': 0.833, 'tip-b': 1.23, 'tip-c': 1.255 };
export const BULB_N = 20;
/** a bulb's height (logo units: ~23 pt at 390) + its half width (the glass 170 of the cell's 410) */
export const BULB_H = 30, BULB_R = BULB_H * 0.21;
export const BULB_COLS = Object.freeze({ red: [255, 48, 40], green: [60, 255, 90], blue: [60, 130, 255], amber: [255, 170, 50], white: [255, 214, 170] });
const CKEYS = Object.keys(BULB_COLS);
/** how far a bulb keeps from a tube's centreline: the tube's half, the halo's dark core, its own half */
export const BULB_CLEAR = LOGO_TUBE / 2 + 4 + BULB_R;
/** the hat on the first N: the top end of its left upright, read from the letter's own path (the topmost point of the polyline's left bend) */
const TOP = (() => { const x0 = LOGO_LETTERS[0].x; let b = null; for (const q of tubePaths()[0]) if (q[0] < x0 + 20 && (!b || q[1] < b[1])) b = q; return { x: b[0], y: b[1] }; })();
/** the opening's width ≈ 3.6 tubes (Grok's note) + a little: the N's bend goes in whole; how deep the tube's end sits inside (logo units) */
export const HAT = Object.freeze({ open: LOGO_TUBE * 4.1, sink: 13 });

/** the shape's own "radius" of a point (1 = on its edge) */
export function shapeE(x, y) { const ay = y < SHAPE.cy ? SHAPE.up : SHAPE.down; return (Math.abs(x - SHAPE.cx) / SHAPE.ax) ** SHAPE.p + (Math.abs(y - SHAPE.cy) / ay) ** SHAPE.p; }
/** a point of the shape's edge at angle a, at share k of the way out + the outward direction (deg) */
function edgeAt(a, k = 1) {
  const c = Math.cos(a), s = Math.sin(a), ay = s < 0 ? SHAPE.up : SHAPE.down, e = (Math.abs(c) / SHAPE.ax) ** SHAPE.p + (Math.abs(s) / ay) ** SHAPE.p, r = k / e ** (1 / SHAPE.p), x = c * r, y = s * r;
  const nx = Math.sign(x) * (Math.abs(x) / SHAPE.ax) ** (SHAPE.p - 1) / SHAPE.ax, ny = Math.sign(y) * (Math.abs(y) / ay) ** (SHAPE.p - 1) / ay;
  return { x: SHAPE.cx + x, y: SHAPE.cy + y, out: Math.atan2(ny, nx) / RAD };
}
/** a piece's turned half-extents */
export function extents(o) { const [L] = PIECES[o.k], s = L * (o.s || 1), A = ASPECT[o.k], w = A > 1 ? s / A : s, h = A > 1 ? s : s * A, c = Math.abs(Math.cos(o.rot)), n = Math.abs(Math.sin(o.rot)); return { hx: (w * c + h * n) / 2, hy: (w * n + h * c) / 2, w, h }; }

/** PURE — the fir pieces, back to front: [{ k (cell), x, y, rot (rad), flip (±1), s, band: 0 the edge · 1 the rows · 2 over them · 3 the top tips }] */
export function firLayout() {
  const R = rngFrom(hashString('xmas|fir-bank|1')), out = [], pick = a => a[Math.floor(R() * a.length)];
  // (a piece pointing at `dir` deg: its own art direction turned; a mirrored one points the mirrored way)
  const put = (k, x, y, dir, band, s = 1, flip = R() < 0.5 ? 1 : -1) => {
    const o = { k, x, y, rot: (dir - flip * PIECES[k][1]) * RAD, flip, s, band };
    const e = extents(o), y0 = XBOX.y0 + 1, y1 = XBOX.y1 - 4;
    o.y = Math.max(y0 + e.hy, Math.min(y1 - e.hy, o.y)); o.x = Math.max(XBOX.x0 + e.hx, Math.min(XBOX.x1 - e.hx, o.x));
    out.push(o);
  };
  // 0: THE EDGE — round the whole shape, pointing out (± 30°), each at its own depth: a broken, feathery outline
  const N0 = 62;
  for (let i = 0; i < N0; i++) {
    const a = (i + R() * 0.8) / N0 * TAU, E = edgeAt(a, 0.86 + R() * 0.13), k = pick(['tip', 'tip-a', 'tip-b', 'tip-c', 'tip', 'branch', 'bunch']);
    put(k, E.x, E.y, E.out + (R() * 2 - 1) * 30, 0, 0.72 + R() * 0.34);
  }
  // 1: THE ROWS — the runs laid across, overlapping (solid), each a little turned
  for (let r = 0; r < 8; r++) {
    const y = -20 + r * 23, half = SHAPE.ax * (1 - (Math.abs(y - SHAPE.cy) / (y < SHAPE.cy ? SHAPE.up : SHAPE.down)) ** SHAPE.p) ** (1 / SHAPE.p) * 0.95 - 62, n = 5;
    for (let i = 0; i < n; i++) put(R() < 0.6 ? 'run' : 'curve', SHAPE.cx + (n > 1 ? -half + 2 * half * (i + (r % 2 ? 0.25 : -0.05) + R() * 0.2) / (n - 1) : 0), y + (R() - 0.5) * 10, 180 * Math.round(R()) + (R() * 2 - 1) * 20, 1, 0.82 + R() * 0.2);
  }
  // 2: OVER THEM — curves, deep Us + sprigs at every angle, spread evenly (the farthest of a few tries)
  const mid = [];
  for (let i = 0; i < 30; i++) {
    let b = null, bd = -1; for (let t = 0; t < 16; t++) { const x = SHAPE.cx + (R() * 2 - 1) * SHAPE.ax, y = SHAPE.cy + (R() * 2 - 1) * SHAPE.down; if (shapeE(x, y) > 0.62) continue; let d = 1e9; for (const m of mid) d = Math.min(d, Math.hypot(m[0] - x, (m[1] - y) * 1.4)); if (d > bd) { bd = d; b = [x, y]; } }
    if (!b) continue; mid.push(b);
    put(i % 5 === 0 ? 'deep' : pick(['curve', 'run', 'branch', 'bunch', 'bunch', 'tip-a', 'tip-c']), b[0], b[1], R() * 360, 2, 0.72 + R() * 0.26);
  }
  // 3: THE TOP — loose tips over the rim (some pointing out past it) + a few across the face
  for (let i = 0; i < 26; i++) { const E = edgeAt((i + R()) / 26 * TAU, 0.8 + R() * 0.14); put(pick(['tip', 'tip-a', 'tip-b', 'tip-c']), E.x, E.y, E.out + (R() * 2 - 1) * 50, 3, 0.6 + R() * 0.25); }
  return out;
}

const bulbAxis = o => { const c = Math.cos(o.rot), s = Math.sin(o.rot), P = []; for (let i = 0; i < 5; i++) { const t = (i / 4 - 0.5) * BULB_H * 0.8; P.push([o.x - s * t, o.y + c * t]); } return P; };
/** PURE — a bulb's clearance from the tubes' centrelines (logo units) */
export function tubeClear(o) {
  let m = 1e9; const A = bulbAxis(o);
  for (const P of tubePaths()) for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    for (const [x, y] of A) { const t = clamp01(((x - ax) * dx + (y - ay) * dy) / l2), d = Math.hypot(x - ax - dx * t, y - ay - dy * t); if (d < m) m = d; } }
  return m;
}
/** PURE — the bulbs: [{ x, y (the glass's middle), rot (rad; 0 = hanging straight down), c (colour key), order (0..n−1: when it lights) }] */
export function bulbLayout(n = BULB_N) { const G = bulbSteps(n); let s = G.next(); while (!s.done) s = G.next(); return s.value; }
/** … one bulb a step (THE BOOT CLEANUP: the whole search in one frame, just after the reveal, was 80 ms at 4× CPU) */
export function* bulbSteps(n = BULB_N) {
  const R = rngFrom(hashString('xmas|c9|1')), out = [];
  const open = o => {
    if (shapeE(o.x, o.y) > 0.9 || (o.x > TOP.x - 30 && o.x < TOP.x + 48 && o.y < 30)) return false;
    for (const [x, y] of bulbAxis(o)) if (x > WORD.x0 - BULB_R && x < WORD.x1 + BULB_R && y > WORD.y0 - BULB_R && y < WORD.y1 + BULB_R) return false;
    if (o.y + BULB_H * 0.5 > XBOX.y1 - 12) return false;
    return tubeClear(o) >= BULB_CLEAR;
  };
  for (let i = 0; i < n; i++) {
    let b = null, bd = -1;
    for (let t = 0; t < 200; t++) {
      const o = { x: SHAPE.cx + (R() * 2 - 1) * SHAPE.ax, y: SHAPE.cy - SHAPE.up + R() * (SHAPE.up + SHAPE.down), rot: (R() * 2 - 1) * (t % 2 ? 50 : 82) * RAD };
      let d = 1e9; for (const q of out) d = Math.min(d, Math.hypot(q.x - o.x, q.y - o.y));
      if (d > bd && d > 31 && open(o)) { bd = d; b = o; }
    }
    if (b) out.push(b);
    yield i;
  }
  // the colours: the least used one no neighbour wears
  const used = Object.fromEntries(CKEYS.map(k => [k, 0]));
  for (const o of out) { const near = out.filter(q => q.c && Math.hypot(q.x - o.x, q.y - o.y) < 82).map(q => q.c); const free = CKEYS.filter(k => !near.includes(k)); const L = (free.length ? free : CKEYS.filter(k => { const c = out.filter(q => q.c).sort((a, z) => Math.hypot(a.x - o.x, a.y - o.y) - Math.hypot(z.x - o.x, z.y - o.y))[0]; return c.c !== k; })).sort((a, z) => used[a] - used[z]); o.c = L[0]; used[o.c]++; }
  // the order: each next one the farthest from those lit (the first nights already reach across the whole sign)
  const left = out.slice(), lit = []; left.sort((a, z) => a.x - z.x);
  while (left.length) { let bi = 0, bd = -1; left.forEach((o, i) => { let d = lit.length ? 1e9 : -Math.abs(o.x - 90); for (const q of lit) d = Math.min(d, Math.hypot(q.x - o.x, q.y - o.y)); if (d > bd || !i) { bd = d; bi = i; } }); const o = left.splice(bi, 1)[0]; o.order = lit.length; lit.push(o); }
  return out;
}
/** PURE — how many bulbs are lit at a share */
export const litCount = (n, share) => Math.round(n * clamp01(share));

// ---- the art, decoded off the frame
let artP = null;
function loadArt() {
  if (artP) return artP;
  artP = (async () => {
    const j = await fetch(`${ART}sign.json`).then(r => (r.ok ? r.json() : Promise.reject(new Error(`sign.json ${r.status}`))));
    const pic = async f => {
      const b = await fetch(`${ART}${f}`).then(r => (r.ok ? r.blob() : Promise.reject(new Error(`${f} ${r.status}`))));
      if (typeof createImageBitmap === 'function') { try { return await createImageBitmap(b); } catch { /* the image way */ } }
      const u = URL.createObjectURL(b), i = new Image(); i.src = u; await i.decode(); URL.revokeObjectURL(u); return i;
    };
    const [sign, hat] = await Promise.all([pic('sign.webp'), pic('hat.webp')]);
    return { sign, hat, rects: j.rects, H: j.hat };
  })();
  artP.catch(() => { artP = null; });
  return artP;
}
/** THE TWINKLE's sprites: the first few bulbs in the lighting order (far apart — the whole sign breathes); every one more is a compositor layer (measured:
 *  19 of them cost a throttled phone ~5 ms a frame; six nothing above the noise) */
const SPARKS = 6;
/** the halo's strength (night / day): the look's constants, measured (docs/harbor/passes/xmas-sign.md) */
const HALO = { night: 1, day: 0.5 };
/** wider than the leaves' (green needles, pink tubes: the letters must keep a plain night's contrast) */
const HALO_FIR = [[32, 10, 0.9], [24, 7, 1], [14, 4, 1]];
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

export function createXmasSign() {
  let host = null, box = null, front = null, tw = null, ro = null, wpx = 0, lifted = [], art = null, loading = false, failed = 0;
  let FIR = null, BULBS = null, seek = null, layers = [], hats = [], job = null, curKey = '', hatKey = '', twKey = '', sparks = [];
  let litOnce = false, ops = NaN, K = { which: -1 }, hatDue = true, lastT = 0, twOn = null, twLit = -1, twO = null, bakes = 0, bakeMs = 0, worstStep = 0, worstAt = '', steps = 0;

  function setHost(el) {
    if (el === host && box && box.isConnected) return;
    detach();
    host = el; if (!host || typeof document === 'undefined') return;
    const mkBox = (cls, z) => { const d = document.createElement('div'); d.className = cls; d.setAttribute('aria-hidden', 'true'); Object.assign(d.style, { position: 'absolute', pointerEvents: 'none', left: '0px', top: '0px', zIndex: String(z) }); return d; };
    box = mkBox('nd-xbank', -1); front = mkBox('nd-xhat', 2); tw = mkBox('nd-xtw', 0);
    host.prepend(box); host.append(front);
    if (typeof ResizeObserver === 'function') { ro = new ResizeObserver(es => { const w = es[0] && es[0].contentRect.width; if (w && Math.abs(w - wpx) > 0.25) { wpx = w; curKey = hatKey = ''; hatDue = true; } }); ro.observe(host); }
    wpx = host.clientWidth || 0;            // (once, at attach — never in the frame loop)
    curKey = hatKey = '';
  }
  /** SPEAKEASY + the tagline above the bank (the wrap stands over them — title.css z 1 for the spiders): lifted only while the bank is up */
  function liftWord(on) {
    const L = on && host && host.parentElement ? [...host.parentElement.querySelectorAll('.nd-word, .nd-tag')] : [];
    for (const w of lifted) if (!L.includes(w)) { w.style.position = ''; w.style.zIndex = ''; }
    for (const w of L) if (!lifted.includes(w)) { w.style.position = 'relative'; w.style.zIndex = '2'; }
    lifted = L;
  }
  const free = list => { for (const l of list) { freeCanvases(l.cv); l.cv.remove(); } };
  function dropJob() { if (job) { freeCanvases(...job.scratch()); job = null; } }
  function clearSparks() { for (const s of sparks) { if (s.an) s.an.cancel(); freeCanvases(s.cv); s.cv.remove(); } sparks = []; twKey = ''; }
  function clear() { dropJob(); free(layers); layers = []; free(hats); hats = []; clearSparks(); curKey = hatKey = ''; ops = NaN; K = { which: -1 }; hatDue = true; twOn = null; liftWord(false); }
  function detach() { if (ro) { ro.disconnect(); ro = null; } clear(); for (const b of [box, front, tw]) if (b) b.remove(); box = front = tw = null; host = null; }

  const place = (cv, x0, y0, kk, dpr) => Object.assign(cv.style, { position: 'absolute', left: `${((x0 - VB.x) * kk).toFixed(2)}px`, top: `${((y0 - VB.y) * kk).toFixed(2)}px`, width: `${(cv.width / dpr).toFixed(2)}px`, height: `${(cv.height / dpr).toFixed(2)}px`, opacity: '0', willChange: 'opacity' });

  // ---------------------------------------------------------------- THE BAKE: a list of small steps, a few a frame
  function makeJob(key, looks, nLit, o) {
    const kk = wpx / VB.w, sc = kk * o.dpr, PW = Math.ceil((XBOX.x1 - XBOX.x0) * sc), PH = Math.ceil((XBOX.y1 - XBOX.y0) * sc);
    const T = [], made = [], scratch = [], cv = (w = PW, h = PH) => { const c = mk(w, h); scratch.push(c); return c; };
    const logo = x => { x.setTransform(sc, 0, 0, sc, -XBOX.x0 * sc, -XBOX.y0 * sc); return x; };
    const px = x => { x.setTransform(1, 0, 0, 1, 0, 0); return x; };
    const cell = (x, name, cx, cy, w, h) => { const r = art.rects[name]; x.drawImage(art.sign, r[0], r[1], r[2], r[3], cx - w / 2, cy - h / 2, w, h); };
    const night = looks.includes('night');
    let G = null, gray = null, M1 = null, M2 = null, L = null, gx = null;
    // 1 — THE GREENERY once (natural colours), back to front, each band darkened under the next (depth) + a soft shadow under each piece
    
    // (the deep shade inside the bank: a dark green under everything, well inside its edge — never a hole of sky between two pieces)
    T.push(() => { G = cv(); gx = safeCtx(G); if (!gx) return; logo(gx); gx.fillStyle = '#0c2013'; gx.beginPath(); for (let i = 0; i <= 96; i++) { const E = edgeAt(i / 96 * TAU, 0.87 + 0.03 * Math.sin(i * 2.3)); if (i) gx.lineTo(E.x, E.y); else gx.moveTo(E.x, E.y); } gx.fill(); });
    const N = (FIR = FIR || firLayout()).length;
    // (each piece with its soft shadow as ONE tile — baked once a kind: a blur a piece, 158 times, was one 55 ms flush)
    const tile = {};
    for (const k of Object.keys(PIECES)) T.push(() => { const e = extents({ k, rot: 0, s: 1 }), pad = 5, t = tile[k] = cv((e.w + pad * 2) * sc, (e.h + pad * 2) * sc), x = safeCtx(t); if (!x) return; x.setTransform(sc, 0, 0, sc, t.width / 2, t.height / 2); x.imageSmoothingQuality = 'high'; x.shadowColor = 'rgba(0,10,4,0.6)'; x.shadowBlur = 5 * sc; cell(x, k, 0, 0, e.w, e.h); });
    const shade = (a, c = '4,14,8') => { if (!gx) return; px(gx); gx.globalCompositeOperation = 'source-atop'; gx.fillStyle = `rgba(${c},${a})`; gx.fillRect(0, 0, PW, PH); gx.globalCompositeOperation = 'source-over'; logo(gx); };
    let probe = null, px1 = null;   // (a 1-px read of the picture so far every few pieces: the browser paints what it has queued — never all of it at once)
    for (let i = 0; i < N; i += 2) T.push(() => {
      if (!gx) return;
      if (i % 12 === 0 && i) { if (!probe) { probe = cv(1, 1); px1 = safeCtx(probe); } if (px1) px1.drawImage(G, 0, 0, 1, 1, 0, 0, 1, 1); }
      for (const p of FIR.slice(i, i + 2)) {
        const j = FIR.indexOf(p); if (j && FIR[j - 1].band !== p.band) shade(p.band === 1 ? 0.24 : 0.25);
        gx.save(); gx.translate(p.x, p.y); gx.rotate(p.rot); gx.scale(1, p.flip);
        const t = tile[p.k], z = p.s || 1; gx.drawImage(t, -t.width / 2 / sc * z, -t.height / 2 / sc * z, t.width / sc * z, t.height / sc * z); gx.restore();
      }
    });
    if (night) {
      // 2 — the needles as light catchers: the greenery in grey, lifted (a pool's colour shows on them, not a green × red = black)
      T.push(() => { gray = cv(); const x = safeCtx(gray); if (!x) return; x.fillStyle = '#000'; x.fillRect(0, 0, PW, PH); x.drawImage(G, 0, 0); x.globalCompositeOperation = 'saturation'; x.fillStyle = '#808080'; x.fillRect(0, 0, PW, PH); x.globalCompositeOperation = 'lighter'; x.drawImage(gray, 0, 0); });
      // 3 — the tubes' light over the bank (the sign's own light field, every 8 units, a slice a frame)
      const S = 8, w = Math.ceil((XBOX.x1 - XBOX.x0) / S), h = Math.ceil((XBOX.y1 - XBOX.y0) / S);
      T.push(() => { M1 = cv(w, h); L = safeCtx(M1); if (L) { L.fillStyle = '#000'; L.fillRect(0, 0, w, h); } if (!o.light) o.light = lightField(o.cols); });
      for (let j = 0; j < h; j++) for (const half of [0, 1, 2, 3]) T.push(() => { if (!L) return; for (let i = Math.floor(w * half / 4); i < Math.floor(w * (half + 1) / 4); i++) { const q = o.light.at(XBOX.x0 + (i + 0.5) * S, XBOX.y0 + (j + 0.5) * S), t = Math.min(1, q.i * 0.9); if (t < 0.01) continue; L.fillStyle = `rgb(${Math.round((q.r * 0.8 + 50) * t)},${Math.round((q.g * 0.8 + 50) * t)},${Math.round((q.b * 0.8 + 40) * t)})`; L.fillRect(i, j, 1, 1); } });
      // 4 — the lit bulbs' pools (half resolution: soft), additive
      T.push(() => { M2 = cv(PW / 2, PH / 2); const x = safeCtx(M2); if (!x) return; x.fillStyle = '#000'; x.fillRect(0, 0, M2.width, M2.height); x.setTransform(sc / 2, 0, 0, sc / 2, -XBOX.x0 * sc / 2, -XBOX.y0 * sc / 2); x.globalCompositeOperation = 'lighter';
        for (const b of BULBS) if (b.order < nLit) { const c = BULB_COLS[b.c], r = BULB_H * 1.55, g = x.createRadialGradient(b.x, b.y, 0, b.x, b.y, r); g.addColorStop(0, rgba(c, 1)); g.addColorStop(0.35, rgba(c, 0.62)); g.addColorStop(0.7, rgba(c, 0.18)); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; x.fillRect(b.x - r, b.y - r, r * 2, r * 2); } });
    }
    // 5 — the soft masks: the halo round the tubes (leafbank.js#paintHalo, one pass a step) + the dark behind SPEAKEASY
    const q3 = sc / 3, low = x => { x.setTransform(q3, 0, 0, q3, -XBOX.x0 * q3, -XBOX.y0 * q3); return x; };
    let halo = null, wordM = null;
    T.push(() => { halo = cv(PW / 3, PH / 3); wordM = cv(PW / 3, PH / 3); });
    for (const P of HALO_FIR) T.push(() => { const x = safeCtx(halo); if (x) paintHalo(low(x), q3, [2, 6, 5], 1, [P], 'source-over'); });
    T.push(() => { const x = safeCtx(wordM); if (!x) return; low(x); x.shadowColor = 'rgba(1,5,4,0.95)'; x.shadowBlur = 13 * q3; x.shadowOffsetX = 4000 * q3; x.fillStyle = '#000'; for (let i = 0; i < 2; i++) { x.beginPath(); x.rect(WORD.x0 - 4 - 4000, WORD.y0 + 0.5, WORD.x1 - WORD.x0 + 8, WORD.y1 - WORD.y0 - 1); x.fill(); } });
    // 6 — the looks
    for (const look of looks) {
      let C = null, x = null, t = null, tx = null;
      const lit = look !== 'dark', isDay = look === 'day';
      T.push(() => { C = mk(PW, PH); place(C, XBOX.x0, XBOX.y0, kk, o.dpr); made.push({ cv: C, look }); x = safeCtx(C); if (!x) return; x.fillStyle = isDay ? '#14301c' : '#040a07'; x.fillRect(0, 0, PW, PH); x.drawImage(G, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = isDay ? 'rgb(255,253,246)' : look === 'dark' ? 'rgb(88,98,108)' : 'rgb(146,158,160)'; x.fillRect(0, 0, PW, PH); if (isDay) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = 0.28; x.drawImage(G, 0, 0); x.globalAlpha = 1; } x.globalCompositeOperation = 'source-over'; });
      if (look === 'night') {
        const add = (src, map, a) => { if (!x) return; if (!t) { t = cv(); tx = safeCtx(t); } if (!tx) return; tx.globalCompositeOperation = 'copy'; tx.drawImage(src, 0, 0); tx.globalCompositeOperation = 'multiply'; tx.imageSmoothingQuality = 'high'; tx.drawImage(map, 0, 0, PW, PH); x.globalCompositeOperation = 'lighter'; x.globalAlpha = a; x.drawImage(t, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; };
        T.push(() => add(G, M1, 0.62)); T.push(() => add(gray, M1, 0.18));
      }
      // the pools on the needles — UNDER the halo (a bulb's light stays off the letters)
      if (look === 'night') T.push(() => { if (!x || !tx) return; tx.globalCompositeOperation = 'copy'; tx.drawImage(gray, 0, 0); tx.globalCompositeOperation = 'multiply'; tx.drawImage(M2, 0, 0, PW, PH); px(x); x.globalCompositeOperation = 'lighter'; x.globalAlpha = 0.95; x.drawImage(t, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; });
      // the halo hugging the tubes + a soft darkening behind SPEAKEASY (the masks, painted once — a third of the size: they are soft)
      T.push(() => { if (!x) return; px(x); x.imageSmoothingQuality = 'high'; x.globalAlpha = isDay ? HALO.day : HALO.night; x.drawImage(halo, 0, 0, PW, PH); x.globalAlpha = isDay ? 0.85 : 0.95; x.drawImage(wordM, 0, 0, PW, PH); x.globalAlpha = 1; });
      // the bank's own silhouette back (the light only on the needles, never in the open sky)
      T.push(() => { if (!x) return; px(x); x.globalCompositeOperation = 'destination-in'; x.drawImage(G, 0, 0); x.globalCompositeOperation = 'source-over'; });
      // THE BULBS: a bit of wire behind the socket, a soft shadow on the needles, the glass
      const TS = BULB_H * 1.5, btile = {};
      const bulbTile = (c, on) => {
        const id = c + on; if (btile[id]) return btile[id];
        const t = btile[id] = cv(TS * sc, TS * sc), x = safeCtx(t), col = BULB_COLS[c]; if (!x) return t;
        x.setTransform(sc, 0, 0, sc, t.width / 2, t.height / 2); x.imageSmoothingQuality = 'high';
        if (on && !isDay) { const r = BULB_H * 0.62, g = x.createRadialGradient(0, 3, 0, 0, 3, r); g.addColorStop(0, rgba(col, 0.5)); g.addColorStop(0.55, rgba(col, 0.2)); g.addColorStop(1, rgba(col, 0)); x.fillStyle = g; x.fillRect(-r, 3 - r, r * 2, r * 2); }
        x.shadowColor = on && !isDay ? rgba(col, 0.5) : 'rgba(0,8,4,0.6)'; x.shadowBlur = (on && !isDay ? 6 : 4) * sc; x.shadowOffsetY = (on && !isDay ? 0 : 1.6) * sc;
        cell(x, `${c}-${on ? 'on' : 'off'}`, 0, 0, BULB_H * 51 / 104, BULB_H);
        x.shadowColor = 'rgba(0,0,0,0)'; x.shadowBlur = 0; x.shadowOffsetY = 0;
        if (!on && !isDay) { x.globalCompositeOperation = 'source-atop'; x.globalAlpha = look === 'dark' ? 0.55 : 0.36; x.fillStyle = '#05070c'; x.beginPath(); x.ellipse(0, 1.8, BULB_R + 0.4, BULB_H * 0.42, 0, 0, TAU); x.fill(); x.fillRect(-3.8, -BULB_H / 2, 7.6, 7.4); }
        if (on) { x.globalCompositeOperation = 'lighter'; const r = BULB_H * 0.3, g = x.createRadialGradient(0, 2, 0, 0, 2, r); g.addColorStop(0, rgba([255, 246, 232], isDay ? 0.4 : 0.75)); g.addColorStop(0.3, rgba(col, isDay ? 0.3 : 0.5)); g.addColorStop(1, rgba(col, 0)); x.fillStyle = g; x.beginPath(); x.ellipse(0, 2, BULB_R, BULB_H * 0.36, 0, 0, TAU); x.fill(); }
        return t;
      };
      BULBS.forEach((b, i) => T.push(() => {
        if (!x) return; logo(x); x.save(); x.translate(b.x, b.y); x.rotate(b.rot);
        x.save(); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = isDay ? 1 : 0.85; x.translate(0, -BULB_H * 0.46); x.rotate(1.35 * (i % 2 ? 1 : -1)); cell(x, i % 2 ? 'wire-a' : 'wire-b', 0, 0, 30, i % 2 ? 1.5 : 2.6); x.restore();
        x.drawImage(bulbTile(b.c, lit && b.order < nLit), -TS / 2, -TS / 2, TS, TS); x.restore();
      }));
    }
    return { key, T, n: 0, t0: performance.now(), looks, nLit, made, scratch: () => [...scratch, ...made.filter(m => !m.cv.isConnected).map(m => m.cv)], done: () => freeCanvases(...scratch) };
  }

  // ---------------------------------------------------------------- THE HAT
  function bakeHat(looks, nLit, o) {
    const kk = wpx / VB.w, sc = kk * o.dpr, H = art.H, s = HAT.open / H.open.w, x0 = TOP.x - H.open.x * s, y0 = TOP.y + HAT.sink - H.open.y * s;
    const W = H.w * s, HH = H.h * s, pad = 4, out = [];
    const toks = (x, name, dy, h) => { const r = H.rects[name]; x.drawImage(art.hat, r[0], r[1], r[2], r[3], x0, y0 + dy, W, h); };
    for (const look of looks) for (const part of ['back', 'front']) {
      const c = mk((W + pad * 2) * sc, (HH + pad * 2) * sc); place(c, x0 - pad, y0 - pad, kk, o.dpr);
      const x = safeCtx(c); out.push({ cv: c, look, part }); if (!x) continue;
      const tf = y => y.setTransform(sc, 0, 0, sc, -(x0 - pad) * sc, -(y0 - pad) * sc); tf(x); x.imageSmoothingQuality = 'high';
      const dy = part === 'back' ? H.backY * s : 0, h = part === 'back' ? HH - H.backY * s : HH, art1 = y => toks(y, `${part}-${look}`, dy, h);
      if (part === 'front') {
        // the contact shadow: the near brim's own shape, dropped down onto the tube + the dark inside — only inside the opening (never on the sky)
        x.save(); x.beginPath();
        const P = H.hem.map(([px, py]) => [x0 + px * s, y0 + py * s]);
        P.forEach(([px, py], i) => (i ? x.lineTo(px, py - 1) : x.moveTo(px, py - 1)));
        for (let i = P.length - 1; i >= 0; i--) { const u = i / (P.length - 1); x.lineTo(P[i][0], P[i][1] + 5.5 * Math.sin(Math.PI * clamp01(u * 0.9 + 0.05)) + 0.2); }
        x.closePath(); x.clip();
        x.shadowColor = look === 'day' ? 'rgba(40,6,10,0.75)' : 'rgba(24,0,12,0.9)'; x.shadowBlur = 3.2 * sc; x.shadowOffsetY = 2.6 * sc; art1(x); x.restore();
      }
      art1(x);
      if (look === 'night') {
        // the nearest lit bulbs' colours on it: the hat's own picture × their pools, added (white fur takes the colour, velvet hardly) — a touch
        const near = BULBS.filter(b => b.order < nLit).map(b => ({ b, d: Math.hypot(b.x - (x0 + W / 2), b.y - (y0 + HH * 0.62)) })).sort((a, z) => a.d - z.d).slice(0, 3).filter(q => q.d < 120);
        if (near.length) {
          const t = mk(c.width, c.height), y = safeCtx(t);
          if (y) {
            tf(y); art1(y); y.globalCompositeOperation = 'multiply'; y.fillStyle = '#000';
            const m = mk(c.width / 2, c.height / 2), z = safeCtx(m);
            if (z) { z.fillStyle = '#000'; z.fillRect(0, 0, m.width, m.height); z.setTransform(sc / 2, 0, 0, sc / 2, -(x0 - pad) * sc / 2, -(y0 - pad) * sc / 2); z.globalCompositeOperation = 'lighter';
              for (const { b } of near) { const cc = BULB_COLS[b.c], r = 78, g = z.createRadialGradient(b.x, b.y, 4, b.x, b.y, r); g.addColorStop(0, rgba(cc, 1)); g.addColorStop(0.5, rgba(cc, 0.5)); g.addColorStop(1, rgba(cc, 0)); z.fillStyle = g; z.fillRect(b.x - r, b.y - r, r * 2, r * 2); } }
            y.setTransform(1, 0, 0, 1, 0, 0); y.drawImage(m, 0, 0, t.width, t.height);
            y.globalCompositeOperation = 'destination-in'; tf(y); art1(y);
            x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'lighter'; x.globalAlpha = 0.7; x.drawImage(t, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
            freeCanvases(t, m);
          }
        }
      }
    }
    return out;
  }

  // ---------------------------------------------------------------- THE TWINKLE
  function setSparks(nLit, o, on) {
    const key = on ? `${nLit}|${wpx.toFixed(1)}|${o.dpr}|${o.motion}|${o.still}` : '';
    if (key === twKey) return;
    clearSparks(); twKey = key;
    if (!on || o.still) return;
    const kk = wpx / VB.w, r = BULB_H * 0.95, res = Math.min(1.5, o.dpr), R = rngFrom(hashString('xmas|twinkle'));
    for (const b of BULBS) {
      const per = 3400 + R() * 3600, at = R();
      if (b.order >= nLit || b.order >= SPARKS) continue;
      const cv = mk(r * 2 * kk * res, r * 2 * kk * res), x = safeCtx(cv), c = BULB_COLS[b.c], q = cv.width / 2;
      place(cv, b.x - r, b.y - r, kk, res);
      if (x) { const g = x.createRadialGradient(q, q, 0, q, q, q); g.addColorStop(0, rgba(c, 0.5)); g.addColorStop(0.3, rgba(c, 0.3)); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; x.fillRect(0, 0, cv.width, cv.height); }
      cv.style.opacity = '0.35'; tw.append(cv);
      const an = o.motion && cv.animate ? cv.animate([{ opacity: 0.08 }, { opacity: 0.62 }], { duration: per, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }) : null;
      if (an) an.currentTime = at * per * 2;
      sparks.push({ cv, an });
    }
  }

  /** once a frame (scene-holiday.js#xsignTick): { up, share (0..1 of the bulbs lit), hat, day (0..1), lit (the sign's level), cols, dpr, motion } */
  function frame(env) {
    if (!host || !box) return;
    if (!env.up) { if (layers.length || job || hats.length) clear(); return; }
    if (!art) { if (!loading && failed < 3) { loading = true; loadArt().then(a => { art = a; loading = false; }).catch(e => { loading = false; failed++; console.warn('[harbor] christmas sign art', e && e.message); }); } return; }
    if (!wpx) return;
    if (!BULBS) { seek = seek || bulbSteps(); const t0 = performance.now(); let r; do r = seek.next(); while (!r.done && performance.now() - t0 < 3); if (!r.done) return; BULBS = r.value; seek = null; }   // (the bulbs' places, 3 ms a frame)
    const day = clamp01(env.day || 0), dpr = Math.max(1, Math.min(env.dpr || 2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1)), nLit = litCount(BULBS.length, env.share);
    // (what the picture depends on, as plain values — nothing allocated while nothing changes)
    const which = (day < 0.98 ? 1 : 0) + (day > 0.02 ? 2 : 0), changed = which !== K.which || nLit !== K.nLit || env.cols !== K.cols || wpx !== K.wpx || dpr !== K.dpr || (env.motion !== false) !== K.motion || !!env.still !== K.still || env.hat !== K.hat;
    if (changed) { K = { which, nLit, cols: env.cols, wpx, dpr, motion: env.motion !== false, still: !!env.still, hat: env.hat, key: `${nLit}|${which}|${env.cols.join('|')}|${wpx.toFixed(1)}|${dpr}`, looks: [...(which & 1 ? ['dark', 'night'] : []), ...(which & 2 ? ['day'] : [])], o: { dpr, cols: env.cols, motion: env.motion !== false, still: !!env.still, light: null } }; hatDue = true; }
    const key = K.key, looks = K.looks, o = K.o;
    if (key !== curKey && (!job || job.key !== key)) { dropJob(); job = makeJob(key, looks, nLit, o); }
    if (job) {
      // (3 ms of a frame; a share of a slow one — never a stall, never a minute; THE BOOT CLEANUP — the season's FIRST bank, just after the reveal: twice that, so
      //  by day it comes in with the load and not seconds after it (6 s at 4× CPU))
      const now = performance.now(), first = !layers.length, until = now + (first ? Math.max(6, Math.min(22, (now - lastT) * 0.22)) : Math.max(3, Math.min(12, (now - lastT) * 0.12))); let n = 0;
      do { const t0 = performance.now(); job.T[job.n++](); steps++; const d = performance.now() - t0; if (d > worstStep) { worstStep = +d.toFixed(1); worstAt = `${job.n - 1}/${job.T.length} ${job.looks.join('+')}`; } n++; } while (job.n < job.T.length && n < (first ? 24 : 12) && performance.now() < until);
      if (job.n >= job.T.length) {
        // the new picture over the old (a new night's bulbs fade; a size / look change swaps), then the old freed
        const old = layers, fade = env.motion !== false && (!old.length || old[0].nLit !== job.nLit) ? knob('xmas.sign').fadeS * 1000 : 0;
        for (const l of job.made) { l.nLit = job.nLit; box.append(l.cv); }
        for (const h of hats) if (h.part === 'back') box.append(h.cv);      // (the hat's back over every bank)
        box.insertBefore(tw, hats.find(h => h.part === 'back') ? hats.find(h => h.part === 'back').cv : null);
        layers = job.made; job.done(); bakeMs = Math.round(performance.now() - job.t0); curKey = job.key; job = null; bakes++; ops = NaN; hatDue = true;
        liftWord(true);
        setOps(day, env.lit, fade);
        if (old.length) { if (fade) setTimeout(() => free(old), fade + 200); else free(old); }
      }
    }
    lastT = performance.now();
    if (!layers.length) return;
    // the hat (after the bank's first bake: its bulbs' light needs the layout)
    if (hatDue && !job) {
      hatDue = false;
      const hl = looks.filter(l => l !== 'dark'), hk = env.hat ? `${hl.join('+')}|${nLit}|${wpx.toFixed(1)}|${dpr}` : '';
      if (hk !== hatKey) { free(hats); hats = env.hat ? bakeHat(hl, nLit, o) : []; for (const h of hats) (h.part === 'back' ? box : front).append(h.cv); hatKey = hk; ops = NaN; }
    }
    if (twOn !== (day < 0.6) || twLit !== nLit || twO !== o) { twOn = day < 0.6; twLit = nLit; twO = o; setSparks(nLit, o, twOn); }
    setOps(day, env.lit, 0);
  }
  function setOps(day, lit, fadeMs) {
    const d = Math.round(day * 50) / 50, l = Math.round(clamp01(lit == null ? 1 : lit) * 20) / 20;
    if (l >= 0.98) litOnce = true;
    const k = d * 1e4 + l * 100 + (litOnce ? 1 : 0);
    if (k === ops) return;
    ops = k;
    const nights = layers.some(o => o.look === 'night'), nk = litOnce ? 1 : l * l;      // (the sign leads: CITY H1 — nothing before the letters)
    const put = (cv, op) => { cv.style.transition = fadeMs ? `opacity ${fadeMs}ms ease-in-out` : 'none'; if (fadeMs) void cv.offsetWidth; cv.style.opacity = op.toFixed(3); };
    for (const L of layers) {
      const op = L.look === 'day' ? (nights ? Math.max(d, 0) : 1) : L.look === 'dark' ? nk : litOnce ? l : l * l;
      put(L.cv, op);
      if (L.look === 'dark') L.cv.style.visibility = l >= 0.98 && !fadeMs ? 'hidden' : '';   // (under a fully lit night: never composited)
    }
    for (const h of hats) { const n = hats.some(q => q.look === 'night'); put(h.cv, h.look === 'day' ? (n ? d : 1) : nk); }
    if (tw) tw.style.opacity = String(+((litOnce ? l : l * l) * (1 - d)).toFixed(3));
  }

  return {
    setHost, frame, destroy: detach,
    /** the weather's overlay on the tubes (glasswx.js — the snow, the wet highlights) never over the hat: its front cut out of that layer. x: the
     *  overlay's context in page CSS px; nr: the sign's rect (title.js#logoRect: the SVG's box inset 7 % / 18 %) */
    cutHat(x, nr) {
      const h = hats.find(q => q.part === 'front'); if (!h || !nr || !h.cv.width) return;
      const k = nr.w / 0.86 / VB.w, l = nr.x - nr.w / 0.86 * 0.07, t = nr.y - nr.h / 0.64 * 0.18, f = wpx / VB.w;
      x.save(); x.globalCompositeOperation = 'destination-out'; x.drawImage(h.cv, l + parseFloat(h.cv.style.left) / f * k, t + parseFloat(h.cv.style.top) / f * k, parseFloat(h.cv.style.width) / f * k, parseFloat(h.cv.style.height) / f * k); x.restore();
    },
    debug: () => ({ on: layers.length > 0, litOnce, layers: layers.map(l => ({ look: l.look, lit: l.nLit, w: l.cv.width, h: l.cv.height, op: l.cv.style.opacity })), hat: hats.map(h => `${h.part}-${h.look}`), sparks: sparks.length, bulbs: BULBS ? BULBS.length : 0, pieces: FIR ? FIR.length : 0, art: !!art, failed, bakes, bakeMs, worstStep, worstAt, steps, baking: !!job }),
  };
}
