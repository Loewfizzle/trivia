// THE TWO GIFTS PASS (Dec 10 2026) — the stall-graffiti card's moving pieces as PURE paths (no canvas, no DOM): js/fx/gift.js draws them, the unit test
// (tests/two-gifts.test.mjs) walks them. Every position is in ART pixels (the picture's own — gift.js maps them like the CSS crop).
//   darkAt(t, L)     THE STALL LIGHT — how dark the stall is at t: 0 lit … 1 out (a fluorescent tube: it stutters, CUTS OUT ~a second, buzzes back)
//   bubblesAt(L, t)  THE GREEN GAS BUBBLES alive at t (each rises up ITS LANE, wobbling, and POPS at its height — the lanes never meet his face:
//                    the owner, "have his face visible"; the test samples every bubble against L.no)
//   dripsAt(L, t)    THE PINK DRIPS at t — paint: a drop swells at a letter's foot, stretches, lets go + runs, then dries away; one at a time, in turn
export const hash = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); };
const sm = (a, b, v) => { const u = Math.min(1, Math.max(0, (v - a) / (b - a))); return u * u * (3 - 2 * u); };
const mod = (v, p) => ((v % p) + p) % p;

// ---- THE STALL LIGHT: { period, cut (s into the period the tube starts to fail), back (s it buzzes back on) }
//      lit → a stutter (off · on · off · a flicker) → OUT → back on with a blink — the bubbles + the paint glow like blacklight in the dark
const STUTTER = [[0, 0.07, 1], [0.07, 0.15, 0], [0.15, 0.27, 1], [0.27, 0.33, 0.25], [0.33, 0.4, 1], [0.4, 0.45, 0.5]];
const BUZZ = [[0, 0.06, 0], [0.06, 0.13, 1], [0.13, 0.18, 0], [0.18, 0.22, 0.7]];
export function darkAt(t, L) {
  const u = mod(t + (L.phase || 0), L.period);
  if (u < L.cut) return 0;
  if (u < L.back) { const v = u - L.cut; for (const [a, z, d] of STUTTER) if (v >= a && v < z) return d; return 1; }
  const w = u - L.back; for (const [a, z, d] of BUZZ) if (w >= a && w < z) return d;
  return 0;
}
/** seconds since the stall went fully dark in this period (for the blacklight's warm-up) — or -1 */
export function darkFor(t, L) {
  const u = mod(t + (L.phase || 0), L.period), v = u - L.cut - 0.45;
  return u < L.back && v >= 0 ? v : -1;
}

// ---- THE BUBBLES: { lanes: [{ x: [x0, x1] (the CENTRE's range, wobble inside it), y0 (starts — below the picture), pop: [lo, hi] (pops at a
//      height in this range), side: ±1 (the cyan light hits its right / left), w (how often) }], groups: [{ n, r: [lo, hi], v: [lo, hi] (art px/s),
//      a, depth: 'near'|'mid'|'far', pause: [lo, hi] }], cluster: { period, n, lanes: [i…], r, v, spread: [dx, dt] } — a bunch rising together }
export const POP_S = 0.34;   // (a pop's life: the ring + the droplets)
export const RING = 1.65;    // (a pop's ring reaches 1.65 r — the lanes keep it off him)
function lanePick(lanes, h) {
  let W = 0; for (const l of lanes) W += l.w || 1;
  let x = h * W; for (const l of lanes) { x -= l.w || 1; if (x < 0) return l; }
  return lanes[lanes.length - 1];
}
/** one bubble's state u s into its rise (or null: popped + gone) */
function riser(ln, seed, k, u, r0, v, a, depth, at) {
  const r = Math.min(r0, ln.rMax || r0);   // (a narrow lane takes small ones only)
  // (the lane is where the WHOLE bubble stays — its body, its wobble and its pop: the centre keeps r to the open side, the pop's reach to the
  //  side he is on (`side`: +1 = he is to its right))
  const A = 3 + r * 0.3, padL = A + r * (ln.side > 0 ? 1 : RING), padR = A + r * (ln.side > 0 ? RING : 1);
  const lo = ln.x[0] + padL, hi = ln.x[1] - padR, x0 = hi <= lo ? (ln.x[0] + ln.x[1]) / 2 : at != null ? Math.min(hi, Math.max(lo, at)) : lo + hash(seed, k * 3 + 2) * (hi - lo);
  const pop = ln.pop[0] + hash(seed, k * 3 + 1) * (ln.pop[1] - ln.pop[0]);
  const D = (ln.y0 - pop) / v, om = 1.6 + hash(seed, 5) * 1.8, ph = hash(seed, k + 6) * 6.283;
  const xAt = w => x0 + A * Math.sin(om * w + ph);
  if (u < 0) return null;
  if (u < D) return { x: xAt(u), y: ln.y0 - v * u, r, a, depth, side: ln.side || 1, pop: -1, w: om * u + ph };
  if (u < D + POP_S) return { x: xAt(D), y: pop, r, a, depth, side: ln.side || 1, pop: (u - D) / POP_S, w: 0, seed: seed * 31 + k };
  return null;
}
export function bubblesAt(L, t) {
  const out = [], lanes = L.lanes, span = Math.max(...lanes.map(l => l.y0 - l.pop[0]));
  let id = 0;
  for (const g of L.groups) for (let j = 0; j < g.n; j++, id++) {
    const v = g.v[0] + hash(id, 1) * (g.v[1] - g.v[0]), r = g.r[0] + hash(id, 2) * (g.r[1] - g.r[0]);
    const T = span / v + POP_S + g.pause[0] + hash(id, 3) * (g.pause[1] - g.pause[0]);
    const tt = t + hash(id, 4) * T, k = Math.floor(tt / T), u = tt - k * T;
    const b = riser(lanePick(lanes, hash(id + 17, k)), id, k, u, r, v, g.a, g.depth);
    if (b) out.push(b);
  }
  const C = L.cluster;
  if (C) {   // (the cluster: every period a bunch rising together from one spot — the bubbles a breath apart)
    const k = Math.floor(t / C.period), u0 = t - k * C.period, ln = lanes[C.lanes[k % C.lanes.length]];
    const cx = ln.x[0] + (0.25 + 0.5 * hash(k, 9)) * (ln.x[1] - ln.x[0]);
    for (let j = 0; j < C.n; j++) {
      const s = 1000 + k * 13 + j, r = C.r[0] + hash(s, 6) * (C.r[1] - C.r[0]), v = C.v[0] + hash(s, 7) * (C.v[1] - C.v[0]);
      const b = riser(ln, s, 0, u0 - hash(s, 5) * C.spread[1], r, v, C.a, j % 3 ? 'mid' : 'near', cx + (hash(s, 8) - 0.5) * 2 * C.spread[0]);
      if (b) out.push(b);
    }
  }
  return out;
}

// ---- THE DRIPS: { pts: [[x, y, len, w]…] (a letter's foot, how far it runs, its width), gap (s between two drips), swell, stretch, run (s for
//      40 art px), hold, dry } — one drip at a time in a fixed shuffled order; at most a few in different stages, never all at once
function order(n) {
  const p = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(hash(i, 77) * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  return p;
}
const ORD = new Map();
export function dripLife(L, len) { return L.swell + L.stretch + L.run * Math.max(0.7, len / 40) + L.hold + L.dry; }
export function dripsAt(L, t) {
  const n = L.pts.length, key = n + ':' + L.pts[0].join(','), out = [];
  if (!ORD.has(key)) ORD.set(key, order(n));
  const ord = ORD.get(key), maxLife = Math.max(...L.pts.map(p => dripLife(L, p[2])));
  for (let e = Math.floor((t - maxLife) / L.gap); e <= Math.floor(t / L.gap); e++) {
    const age = t - e * L.gap; if (age < 0) continue;
    const [x, y, len, w] = L.pts[ord[mod(e, n)]], life = dripLife(L, len); if (age >= life) continue;
    let s = age, d = { x, y, w, len, a: 1, trail: 0, hx: x, hy: y, rx: 0, ry: 0, neck: 0 };
    if (s < L.swell) {   // (a drop SWELLS at the letter's foot)
      const p = sm(0, 1, s / L.swell); d.rx = w * (0.3 + 0.36 * p); d.ry = d.rx * (1 + 0.35 * p); d.hy = y + d.ry * 0.75;
    } else if ((s -= L.swell) < L.stretch) {   // (it STRETCHES — a neck, the drop sagging)
      const p = s / L.stretch; d.rx = w * (0.62 - 0.1 * p); d.ry = w * (0.81 + 0.5 * p); d.hy = y + d.ry * 0.75 + w * 1.1 * p * p; d.neck = p;
    } else if ((s -= L.stretch) < L.run * Math.max(0.7, len / 40)) {   // (it LETS GO + RUNS — fast, then slowing as the paint runs out)
      const p = s / (L.run * Math.max(0.7, len / 40)), q = 1 - (1 - p) * (1 - p) * (1 - p);
      d.trail = len * q; d.rx = w * (0.52 - 0.14 * q); d.ry = w * (0.95 - 0.3 * q); d.hy = y + w * 1.4 + d.trail; d.neck = 1;
    } else {   // (it HOLDS, then DRIES away into the wall)
      s -= L.run * Math.max(0.7, len / 40);
      d.trail = len; d.rx = w * 0.38; d.ry = w * 0.62; d.hy = y + w * 1.4 + len; d.neck = 1; d.a = s < L.hold ? 1 : 1 - sm(0, 1, (s - L.hold) / L.dry);
    }
    out.push(d);
  }
  return out;
}

// ---- the face rule's geometry (the test + the spec's own check): is a circle clear of every no-go polygon?
function inPoly(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function segDist(px, py, [x0, y0], [x1, y1]) {
  const dx = x1 - x0, dy = y1 - y0, u = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - x0 - u * dx, py - y0 - u * dy);
}
/** the circle (x, y, r) touches none of the polygons */
export function clearOf(x, y, r, polys) {
  for (const poly of polys) {
    if (inPoly(x, y, poly)) return false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) if (segDist(x, y, poly[j], poly[i]) < r) return false;
  }
  return true;
}
/** a pop's pieces at its moment p (0..1): the ring's radius + the droplets thrown AWAY from his face (up + to the open side) and falling */
export function popBits(b) {
  const p = b.pop, e = 1 - (1 - p) * (1 - p), drops = [], nd = b.depth === 'far' ? 2 : 4;
  for (let i = 0; i < nd; i++) {
    const an = -Math.PI / 2 - (b.side || 1) * (hash(b.seed, i * 2 + 1) * 1.95 - 0.35), sp = 0.7 + hash(b.seed, i * 2 + 2) * 0.5, d = b.r * (1 + 1.1 * sp * e);
    drops.push({ x: b.x + Math.cos(an) * d, y: b.y + Math.sin(an) * d + b.r * 1.1 * p * p, s: b.r * 0.3 * (1 - 0.4 * p) });
  }
  return { ring: b.r * (1.05 + 0.6 * e), drops };
}
