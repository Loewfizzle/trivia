// THE BORDER LASER (the legendary's mark — the owner, Nov 2 3:52 pm: "a bright LASER / comet of light RACING ROUND THE BORDER"): a
// white-hot head with a coloured tail tracing the slot's rounded edge, one lap every ~3.4 s, plus the edge's own faint neon. Drawn
// 'lighter' just inside + over the edge (its glow bleeds a few px past it). Reduced motion: the edge lit, the comet parked top-right.
import { glow, stamp } from './kit.js';
import { fxDiag, fxTier, slotStill } from './renderer.js';

/** a point on a rounded rect's perimeter at distance s (clockwise from the top-left corner's end) */
export function along(w, h, r, s) {
  const L = [w - 2 * r, (Math.PI / 2) * r, h - 2 * r, (Math.PI / 2) * r, w - 2 * r, (Math.PI / 2) * r, h - 2 * r, (Math.PI / 2) * r];
  return alongL(L, L.reduce((a, b) => a + b, 0), w, h, r, s);
}
// (SPEED PASS B — A3: the edge's 8 lengths computed once a draw, not per point — 62 points a pass, two passes, every strip, every frame)
function alongL(L, P, w, h, r, s) { walk(L, P, w, h, r, s); return [PT[0], PT[1]]; }
const PT = new Float64Array(2), LS = new Float64Array(8);
/** … written into PT (the soft comet's ~160 points a frame: nothing allocated) */
function walk(L, P, w, h, r, s) {
  s = ((s % P) + P) % P;
  let i = 0; while (s > L[i]) { s -= L[i]; i = (i + 1) % 8; }
  const u = L[i] ? s / L[i] : 0;
  switch (i) {
    case 0: PT[0] = r + s; PT[1] = 0; return;
    case 1: { const a = -Math.PI / 2 + u * Math.PI / 2; PT[0] = w - r + Math.cos(a) * r; PT[1] = r + Math.sin(a) * r; return; }
    case 2: PT[0] = w; PT[1] = r + s; return;
    case 3: { const a = u * Math.PI / 2; PT[0] = w - r + Math.cos(a) * r; PT[1] = h - r + Math.sin(a) * r; return; }
    case 4: PT[0] = w - r - s; PT[1] = h; return;
    case 5: { const a = Math.PI / 2 + u * Math.PI / 2; PT[0] = r + Math.cos(a) * r; PT[1] = h - r + Math.sin(a) * r; return; }
    case 6: PT[0] = 0; PT[1] = h - r - s; return;
    default: { const a = Math.PI + u * Math.PI / 2; PT[0] = r + Math.cos(a) * r; PT[1] = r + Math.sin(a) * r; return; }
  }
}
/** THE VAULT 2B — a two-colour laser (the DEV cards: gold into red, green into magenta): the head's colour into rgb2 down the tail */
const mixRgb = (a, b, u) => { const A = a.split(',').map(Number), B = b.split(',').map(Number); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * u)).join(',')})`; };
// SPEED PASS B — A3 (review-6.md: the laser was 2/3 of a legendary strip's cost; its colours re-built as strings per segment per frame,
// re-parsed by the GL painter): each laser's stroke colours made ONCE per (colour, second colour, segments) — the same strings every frame;
// FEWER SEGMENTS at tier ≤ 1 (the renderer's guard stepped down: 18, not 30 — the tail's fade reads the same at strip size)
const styles = new Map();
function tailStyles(rgb, rgb2, N) {
  const k = `${rgb}|${rgb2 || ''}|${N}`;
  let st = styles.get(k);
  if (!st) { st = []; for (let k2 = 1; k2 <= N; k2++) st.push(rgb2 ? mixRgb(rgb, rgb2, k2 / N) : `rgb(${rgb})`); if (styles.size > 64) styles.clear(); styles.set(k, st); }
  return st;
}
export const perimeter = (w, h, r) => 2 * (w - 2 * r) + 2 * (h - 2 * r) + 2 * Math.PI * r;

/** THE SOFT COMET (END OF THE LINE — SIDEWAYS, THE CARDS MOVE): the same lap, its tail ONE line of light — small glows laid closer than they are wide, so it
 *  bends with the corner + fades to nothing (the segments above overlap at their round ends: a faint bead at each joint, a chord across a corner).
 *  o.ramp = the tail's colours, head → end. */
export function drawComet(c, w, h, t, o) {
  if (!fxDiag.laser) return;
  const i = 1.2, r = (o.radius || 12) - 0.6, W = w - 2 * i, H = h - 2 * i, P = perimeter(W, H, r), R = o.ramp, len = P * o.tail, n = Math.round(len / (fxTier() <= 1 ? 3.2 : 2.2));
  const head = W - r + (o.still ? 0 : ((t - slotStill) / o.lap) * P);
  LS[0] = LS[4] = W - 2 * r; LS[2] = LS[6] = H - 2 * r; LS[1] = LS[3] = LS[5] = LS[7] = (Math.PI / 2) * r;
  c.save(); c.translate(i, i); c.globalCompositeOperation = 'lighter'; let at = -1, g = null;
  for (let k = n; k >= 0; k--) {
    const u = k / n, f = 1 - u, q = Math.min(R.length - 1, Math.floor(u * R.length)), d = 5.5 + 4.5 * f; walk(LS, P, W, H, r, head - u * len);
    if (q !== at) { at = q; g = glow(R[q], 0.2); }
    stamp(c, g, PT[0], PT[1], d, 0.8 * Math.min(1, 1.9 * f));
    if (k === 0) { stamp(c, glow(R[1], 0.12), PT[0], PT[1], 34, 0.85); stamp(c, glow('255,255,255', 0.3), PT[0], PT[1], 9, 1); }
  }
  c.restore();
}


/** draw the comet on a slot of w × h (inset i) — rgb its colour, lap its seconds a lap */
export function drawLaser(c, w, h, t, o = {}) {
  if (!fxDiag.laser) return;
  const i = o.inset != null ? o.inset : 1.2, r = (o.radius || 12) - i * 0.5, W = w - 2 * i, H = h - 2 * i, rgb = o.rgb || '120,255,190';
  const P = perimeter(W, H, r), lap = o.lap || 3.4, still = !!o.still;
  const head = W - r + (still ? 0 : ((t - slotStill) / lap) * P);
  c.save(); c.translate(i, i); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  // the tail: segments fading back along the edge (wide glow pass, then the bright core)
  const N = fxTier() <= 1 ? 18 : 30, len = P * (o.tail || 0.32), ds = len / N, ST = tailStyles(rgb, o.rgb2, N);
  const L = [W - 2 * r, (Math.PI / 2) * r, H - 2 * r, (Math.PI / 2) * r, W - 2 * r, (Math.PI / 2) * r, H - 2 * r, (Math.PI / 2) * r];
  const pts = []; for (let k = 0; k <= N; k++) pts.push(alongL(L, P, W, H, r, head - k * ds));
  for (const pass of [0, 1]) {
    let [px, py] = pts[0];
    for (let k = 1; k <= N; k++) {
      const [x, y] = pts[k], f = 1 - k / N;
      c.globalAlpha = (pass ? 0.95 : 0.22) * Math.pow(f, 1.5);
      c.lineWidth = pass ? 0.8 + 1.8 * f : 3.5 + 5 * f;
      c.strokeStyle = pass && f > 0.82 ? 'rgb(255,255,255)' : ST[k - 1];
      if (c.fxLine) c.fxLine(px, py, x, y); else { c.beginPath(); c.moveTo(px, py); c.lineTo(x, y); c.stroke(); }   // (fxLine: the GPU path's own — gl.js)
      px = x; py = y;
    }
  }
  // the head: a white-hot point in its own glow
  const [hx, hy] = pts[0];
  stamp(c, glow(rgb, 0.12), hx, hy, 34, 0.85);
  stamp(c, glow('255,255,255', 0.3), hx, hy, 9, 1);
  c.restore();
}

export default {
  id: 'laser', tier: 'legendary', bleed: 10, stillT: 0,
  draw(c, s, t, Q) { drawLaser(c, s.w, s.h, t, { rgb: s.opts.laser || s.opts.tint || '120,255,190', still: Q.still, radius: s.opts.radius }); },
};
