// PINBALL — SHAPES INTO TRIANGLES (docs/pinball.md "THE VIEW"). Everything made in code goes through here: a list of corners with place, normal, color and what it is made of; the view draws whole groups in one go.
// World: x across from the table's middle, y up, z toward the player (0 = the near edge), mm. A ring = [[x, z]].
import * as THREE from 'three';
import { TURN } from './num.js';
import { onBow } from './table.js';
import { W, H, lin } from './kit.js';

export const X = v => v / 1000 - W / 2, Z = v => v / 1000 - H, PX = p => p * W / 100 - W / 2, PZ = p => p * H / 100 - H;
/** what a thing is made of: color, metal, rough, glow, brushed */
export const MAT = Object.freeze({
  steel: [0xaab4be, 1, 0.3, 0, 1], rim: [0x6f7c87, 1, 0.24, 0, 0.5], wire: [0x8d9aa5, 1, 0.1, 0, 0], plate: [0x2e3841, 1, 0.38, 0, 0.9], deck: [0x1b2229, 1, 0.42, 0, 0.6], dark: [0x4a545e, 1, 0.36, 0, 1], chrome: [0xdde4ea, 1, 0.06, 0, 0], satin: [0xc2cad2, 1, 0.22, 0, 0.5], gun: [0x2a323a, 1, 0.42, 0, 0.6], paint: [0x1a242c, 0.25, 0.42, 0, 0], black: [0x0b0f13, 0, 0.5, 0, 0], rubber: [0x14181c, 0, 0.6, 0, 0], white: [0xe9eef2, 0, 0.25, 0, 0], red: [0xc01218, 0, 0.14, 0, 0], redSteel: [0xb0141a, 0.3, 0.3, 0, 0.3], yellow: [0xf2b705, 0.1, 0.3, 0, 0], bolt: [0xb9c2ca, 1, 0.2, 0, 0], concrete: [0x22343b, 0, 0.8, 0, 0],
});

export function builder() {
  const P = [], N = [], C = [], M = [], B = [], memo = new Map(), of = m => { if (typeof m === 'string') m = MAT[m]; let v = memo.get(m); if (!v) { v = [...lin(m[0]), m[1], m[2], m[3], m[4]]; memo.set(m, v); } return v; };
  const put = (p, n, m, u = 0, v = 0) => { P.push(p[0], p[1], p[2]); N.push(n[0], n[1], n[2]); C.push(m[0], m[1], m[2]); M.push(m[3], m[4], m[5], m[6]); B.push(u, v); };
  const o = {
    get size() { return P.length / 9; },
    tri(a, b, c, na, nb, nc, m, ua = [0, 0], ub = [0, 0], uc = [0, 0]) { m = of(m); put(a, na, m, ...ua); put(b, nb, m, ...ub); put(c, nc, m, ...uc); return o; },
    quad(a, b, c, d, na, nb, nc, nd, m, ua, ub, uc, ud) { o.tri(a, b, c, na, nb, nc, m, ua, ub, uc); o.tri(a, c, d, na, nc, nd, m, ua, uc, ud); return o; },
    /** a flat quad with one normal */
    flat(a, b, c, d, m) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; n.forEach((q, i) => { n[i] = q / l; }); const w = Math.hypot(...u), h = Math.hypot(...v); return o.quad(a, b, c, d, n, n, n, n, m, [0, 0], [w, 0], [w, h], [0, h]); },
    /** a ring stood up between two heights with a rounded upper edge `e` mm wide. top = null: no lid (the caller paints it: `o.lid`) */
    block(ring, lo, hi, side, top = side, e = 1.6, { edge = side, smooth = 0.7 } = {}) {
      let R = ring.map(p => [p[0], p[1]]); if (THREE.ShapeUtils.area(R.map(p => new THREE.Vector2(p[0], p[1]))) < 0) R.reverse(); const n = R.length, E = R.map((a, i) => { const b = R[(i + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [dz / l, -dx / l, l]; });
      const at = (i, j) => { const a = E[i], b = E[j]; return a[0] * b[0] + a[1] * b[1] > smooth ? (l => [(a[0] + b[0]) / l, 0, (a[1] + b[1]) / l])(Math.hypot(a[0] + b[0], a[1] + b[1]) || 1) : [a[0], 0, a[1]]; };
      const I = R.map((p, i) => { const a = E[(i + n - 1) % n], b = E[i], x = a[0] + b[0], z = a[1] + b[1], k = Math.max(0.35, (x * b[0] + z * b[1]) / (Math.hypot(x, z) || 1)), l = Math.hypot(x, z) || 1; return [p[0] - x / l * e / k, p[1] - z / l * e / k]; }), up = [0, 1, 0]; let s = 0;
      for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = R[i], b = R[j], na = at(i, (i + n - 1) % n), nb = at(i, j), l = E[i][2]; if (l < 0.01) continue; const sa = [s, lo], sb = [s + l, lo];
        o.quad([a[0], lo, a[1]], [a[0], hi - e, a[1]], [b[0], hi - e, b[1]], [b[0], lo, b[1]], na, na, nb, nb, side, sa, [s, hi], [s + l, hi], sb);
        if (e > 0) o.quad([a[0], hi - e, a[1]], [I[i][0], hi, I[i][1]], [I[j][0], hi, I[j][1]], [b[0], hi - e, b[1]], na, up, up, nb, edge, [s, 0], [s, e], [s + l, e], [s + l, 0]); s += l; }
      if (top) o.lid(I, hi, top); return I;
    },
    lid(ring, y, m) { const V = ring.map(p => new THREE.Vector2(p[0], p[1])), up = [0, 1, 0]; for (const f of THREE.ShapeUtils.triangulateShape(V, [])) { let [a, b, c] = f.map(i => ring[i]); if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) [b, c] = [c, b]; o.tri([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], up, up, up, m, a, b, c); } return o; },
    /** a body turned round an axis: L = [[radius, height]], from below outside to the top; at [x, y, z] */
    lathe(L, [x, y, z], m, n = 24, { smooth = 0.6, squash = 1 } = {}) {
      const D = L.slice(1).map((p, i) => { const dr = p[0] - L[i][0], dy = p[1] - L[i][1], l = Math.hypot(dr, dy) || 1; return [dy / l, -dr / l]; }), nor = (i, j) => { const a = D[i], b = D[j]; if (!b || a[0] * b[0] + a[1] * b[1] < smooth) return a; const l = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1; return [(a[0] + b[0]) / l, (a[1] + b[1]) / l]; };
      for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], na = nor(i - 1, i - 2), nb = nor(i - 1, i), mt = Array.isArray(m) && Array.isArray(m[0]) ? m[i - 1] : m; for (let k = 0; k < n; k++) { const t0 = k / n * Math.PI * 2, t1 = (k + 1) / n * Math.PI * 2, c0 = Math.cos(t0), s0 = Math.sin(t0), c1 = Math.cos(t1), s1 = Math.sin(t1), p = (q, c, s) => [x + q[0] * c, y + q[1], z + q[0] * s * squash], v = (q, c, s) => [q[0] * c, q[1], q[0] * s]; const ua = [t0 * 20, a[0]], ub = [t1 * 20, b[0]]; if (a[0] > 1e-3) o.tri(p(a, c0, s0), p(b, c0, s0), p(a, c1, s1), v(na, c0, s0), v(nb, c0, s0), v(na, c1, s1), mt, ua, ub, ua); if (b[0] > 1e-3) o.tri(p(b, c0, s0), p(b, c1, s1), p(a, c1, s1), v(nb, c0, s0), v(nb, c1, s1), v(na, c1, s1), mt, ub, ub, ua); } } return o;
    },
    /** a round wire along places [[x, y, z]] */
    tube(L, r, m, n = 7, caps = true) {
      const F = L.map((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...t) || 1; t.forEach((q, k) => { t[k] = q / l; }); let s = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]; let u = [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]]; const q = Math.hypot(...u) || 1; u = u.map(v => v / q); return [u, [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]], t]; });
      const at = (i, k) => { const a = k / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), [u, v] = F[i], d = [u[0] * c + v[0] * s, u[1] * c + v[1] * s, u[2] * c + v[2] * s], p = L[i]; return [[p[0] + d[0] * r, p[1] + d[1] * r, p[2] + d[2] * r], d]; };
      for (let i = 1; i < L.length; i++) for (let k = 0; k < n; k++) { const [a, na] = at(i - 1, k), [b, nb] = at(i - 1, k + 1), [c, nc] = at(i, k + 1), [d, nd] = at(i, k); o.quad(a, b, c, d, na, nb, nc, nd, m); }
      if (caps) for (const [i, s] of [[0, -1], [L.length - 1, 1]]) { const t = F[i][2].map(q => q * s); for (let k = 0; k < n; k++) { const [a] = at(i, k), [b] = at(i, k + 1); o.tri(L[i], a, b, t, t, t, m); } } return o;
    },
    /** a box with a rounded upper edge, turned by `a` about the up axis */
    box([x, y, z], [w, h, d], m, { a = 0, e = 1.2, top = m, edge = m } = {}) { const c = Math.cos(a), s = Math.sin(a), q = (u, v) => [x + u * c + v * s, z - u * s + v * c]; o.block([q(-w / 2, -d / 2), q(w / 2, -d / 2), q(w / 2, d / 2), q(-w / 2, d / 2)], y, y + h, m, top, e, { edge }); return o; },
    /** a side view [[x, y]] given a depth: from z0 to z1, its front edge rounded, both ends closed */
    slab(prof, z0, z1, m, e = 1.6, edge = m) { const from = o.size, r = prof.map(p => [p[0], -p[1]]), I = o.block(r, z0, z1, m, m, e, { edge }); void I; const V = r.map(p => new THREE.Vector2(p[0], p[1])); for (const f of THREE.ShapeUtils.triangulateShape(V, [])) { let [a, b, c] = f.map(i => r[i]); if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0) [b, c] = [c, b]; o.tri([a[0], z0, a[1]], [b[0], z0, b[1]], [c[0], z0, c[1]], [0, -1, 0], [0, -1, 0], [0, -1, 0], m); } return o.bend(from, p => [p[0], -p[2], p[1]], n => [n[0], -n[2], n[1]]); },
    /** a six-sided bolt head with a flat top */
    bolt(x, y, z, r = 3, m = 'bolt', h = 2.2) { o.lathe([[r, 0], [r, h * 0.6], [r * 0.72, h], [0, h]], [x, y, z], m, 6, { smooth: 0.95 }); return o; },
    /** everything put in so far from corner `from` on, moved by f([x, y, z]) → [x, y, z] (and its normals by g) */
    bend(from, f, g = v => v) { for (let i = from * 9; i < P.length; i += 3) { const p = f([P[i], P[i + 1], P[i + 2]]), n = g([N[i], N[i + 1], N[i + 2]]); for (let k = 0; k < 3; k++) { P[i + k] = p[k]; N[i + k] = n[k]; } } return o; },
    geo() { const g = new THREE.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); f('position', P, 3); f('normal', N, 3); f('color', C, 3); f('aM', M, 4); f('aB', B, 2); return g; },
  };
  return o;
}

/** LINES OF LIGHT: flat bands that carry their own soft edge (kit.js#lineMat). L = [[x, y, z]], w = half as wide as the whole band (its core is a quarter of that) */
export function lights() {
  const P = [], C = [], A = []; const o = {
    line(L, w, hex, group = 0, closed = false) {
      const c = lin(hex), n = L.length, s = [0]; for (let i = 1; i < n; i++) s.push(s[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][2] - L[i - 1][2])); const all = s[n - 1] || 1;
      const side = L.map((p, i) => { const a = L[closed ? (i + n - 2) % (n - 1) : Math.max(0, i - 1)], b = L[closed ? (i + 1) % (n - 1) : Math.min(n - 1, i + 1)], d1 = [p[0] - a[0], p[2] - a[2]], d2 = [b[0] - p[0], b[2] - p[2]], u = q => { const l = Math.hypot(...q); return l > 1e-6 ? [q[1] / l, -q[0] / l] : null; }, m = u(d1) || u(d2) || [1, 0], k = u(d2) || m, x = m[0] + k[0], z = m[1] + k[1], l = Math.hypot(x, z) || 1, f = 1 / Math.max(0.5, (x * m[0] + z * m[1]) / l); return [x / l * f, z / l * f]; });
      for (let i = 1; i < n; i++) { const q = [[i - 1, -1], [i - 1, 1], [i, 1], [i - 1, -1], [i, 1], [i, -1]]; for (const [k, e] of q) { P.push(L[k][0] + side[k][0] * w * e, L[k][1], L[k][2] + side[k][1] * w * e); C.push(...c); A.push(group, s[k] / all, e); } } return o;
    },
    ring(x, y, z, r, w, hex, group = 0, n = 40, squash = 1) { return o.line(Array.from({ length: n + 1 }, (_, i) => [x + r * Math.cos(i / n * Math.PI * 2), y, z + r * Math.sin(i / n * Math.PI * 2) * squash]), w, hex, group, true); },
    geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aL', new THREE.Float32BufferAttribute(A, 3)); return g; },
  }; return o;
}

/** a shape's line as places in mm, [x, z]; a bow in small pieces */
export function lineOf(s, step = 4) {
  const out = [], put = p => { const q = [X(p[0]), Z(p[1])], l = out[out.length - 1]; if (!l || Math.abs(l[0] - q[0]) + Math.abs(l[1] - q[1]) > 0.05) out.push(q); };
  for (const e of s.line) { if (e.mat) continue; if (!e.c) { put(e); continue; } const n = Math.max(2, Math.ceil(Math.abs(e.to - e.from) / TURN / step)); for (let i = 0; i <= n; i++) put(onBow(e, Math.round(e.from + (e.to - e.from) * i / n))); } return out;
}
export const round = (x, z, r, n = 20) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(i / n * Math.PI * 2), z + r * Math.sin(i / n * Math.PI * 2)]);
export function hull(A) { const p = [...A].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = L => { const o = []; for (const q of L) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (q[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (q[0] - o[o.length - 2][0]) <= 0) o.pop(); o.push(q); } o.pop(); return o; }; return [...half(p), ...half([...p].reverse())]; }
/** the outline of everything within r of a closed line whose corners all point outward */
export const fat = (ring, r, n = 20) => hull(ring.flatMap(([x, z]) => round(x, z, r, n)));
/** a line moved to one side (t > 0 = to its left as it runs) */
export const beside = (L, t) => L.map((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], u = (q, r) => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]); return l > 1e-6 ? [(r[1] - q[1]) / l, -(r[0] - q[0]) / l] : null; }, m = u(a, p) || u(p, b), k = u(p, b) || m, x = m[0] + k[0], z = m[1] + k[1], l = Math.hypot(x, z) || 1, f = 1 / Math.max(0.5, (x * m[0] + z * m[1]) / l); return [p[0] + x / l * f * t, p[1] + z / l * f * t]; });
/** … and the band between the two → a ring */
export const band = (L, t, from = 0) => [...(from ? beside(L, from) : L), ...beside(L, t).reverse()];
