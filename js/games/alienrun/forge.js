// THE ALIEN RUNNER — THE FORGE (R3): shapes made in code, for the comic light. A part = [shape, color, { at, turn, size, glow, flat, k }] → one geometry: position, normal,
// aC (the color as it is seen + how much it glows; 2 = it blinks), aK (a part's number, when asked for). Every prop stands with its near face at z = 0 and reaches back to −z.
import * as THREE from 'three';
import { hx } from './look.js';

export const hash = n => { let t = Math.imul(n ^ 0x5bd1e995, 0x27d4eb2d); t ^= t >>> 15; t = Math.imul(t, 0x165667b1); return ((t ^ (t >>> 13)) >>> 0) / 4294967296; };
/** a box with its edges cut off by `b` */
export function box(w, h, d, b = 0.04) {
  const X = w / 2, Y = h / 2, Z = d / 2, P = [], c = (x, y, z, k) => [x * (k === 0 ? X : X - b), y * (k === 1 ? Y : Y - b), z * (k === 2 ? Z : Z - b)], tri = (...q) => { const [a, e, f] = q, u = [e[0] - a[0], e[1] - a[1], e[2] - a[2]], v = [f[0] - a[0], f[1] - a[1], f[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (n[0] * (a[0] + e[0] + f[0]) + n[1] * (a[1] + e[1] + f[1]) + n[2] * (a[2] + e[2] + f[2]) < 0) P.push(...a, ...f, ...e); else P.push(...a, ...e, ...f); }, quad = (a, e, f, g) => { tri(a, e, f); tri(a, f, g); };
  for (const s of [-1, 1]) { quad(c(s, -1, -1, 0), c(s, 1, -1, 0), c(s, 1, 1, 0), c(s, -1, 1, 0)); quad(c(-1, s, -1, 1), c(1, s, -1, 1), c(1, s, 1, 1), c(-1, s, 1, 1)); quad(c(-1, -1, s, 2), c(1, -1, s, 2), c(1, 1, s, 2), c(-1, 1, s, 2)); }
  if (b > 0) for (const s of [-1, 1]) for (const t of [-1, 1]) { quad(c(s, t, -1, 0), c(s, t, 1, 0), c(s, t, 1, 1), c(s, t, -1, 1)); quad(c(s, -1, t, 0), c(s, 1, t, 0), c(s, 1, t, 2), c(s, -1, t, 2)); quad(c(-1, s, t, 1), c(1, s, t, 1), c(1, s, t, 2), c(-1, s, t, 2)); for (const u of [-1, 1]) tri(c(s, t, u, 0), c(s, t, u, 1), c(s, t, u, 2)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
}
export const tube = (r0, r1, h, n = 14, open = false) => new THREE.CylinderGeometry(r0, r1, h, n, 1, open);
export const ball = (r, w = 14, h = 10, half = false) => new THREE.SphereGeometry(r, w, h, 0, Math.PI * 2, 0, half ? Math.PI / 2 : Math.PI);
export const ring = (R, r, n = 26, m = 8) => new THREE.TorusGeometry(R, r, m, n);
/** a turned shape: [r, y] from the bottom up */
export const lathe = (pts, n = 18) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n);
/** a boulder: a ball of 80 faces, dented; `flat` cuts its foot off */
export function boulder(seed, dent = 0.28, detail = 1) {
  const g = new THREE.IcosahedronGeometry(1, detail), P = g.attributes.position; const k = (x, y, z) => hash(Math.round(x * 97) * 7919 + Math.round(y * 97) * 104729 + Math.round(z * 97) * 1299709 + seed * 15485863);
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), r = 1 - dent * k(x, y, z); P.setXYZ(i, x * r, Math.max(-0.3, y * r), z * r); } g.computeVertexNormals(); return g;
}
/** stacked rings with corners of their own: [y, half as wide, half as deep] → a chunky stone with a flat top */
export function stone(rings, n, seed, rough = 0.1) {
  const P = [], at = (i, k) => { const [y, w, d] = rings[i], a = (k % n) / n * Math.PI * 2 + 0.3 * (hash(seed + (k % n) * 31) - 0.5), r = 1 - rough * hash(seed * 7 + i * 131 + (k % n) * 17); return [Math.cos(a) * w * r, y, Math.sin(a) * d * r]; };
  for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < n; k++) { const a = at(i, k), b = at(i, k + 1), c = at(i + 1, k + 1), d = at(i + 1, k); if ((i + k) & 1) P.push(...a, ...c, ...b, ...a, ...d, ...c); else P.push(...a, ...d, ...b, ...b, ...d, ...c); }
  const T = rings.length - 1; for (let k = 0; k < n; k++) P.push(0, rings[T][0], 0, ...at(T, k + 1), ...at(T, k));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
}
/** a crystal: six sides, a point */
export function crystal(r, h) { const P = [], c = (k, y, q = 1) => [Math.cos(k * Math.PI / 3) * r * q, y, Math.sin(k * Math.PI / 3) * r * q]; for (let k = 0; k < 6; k++) { const a = c(k, 0, 0.8), b = c(k + 1, 0, 0.8), d = c(k + 1, h * 0.72), e = c(k, h * 0.72); P.push(...a, ...d, ...b, ...a, ...e, ...d, ...e, 0, h, 0, ...d); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; }

export function forge(parts) {
  const P = [], N = [], C = [], K = []; let kk = false; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (const [shape, color, o = {}] of parts) {
    let g = shape.index ? shape.toNonIndexed() : shape.clone(); const [x, y, z] = o.at || [0, 0, 0], s = o.size || [1, 1, 1]; q.setFromEuler(e.set(...(o.turn || [0, 0, 0]))); m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(...(Array.isArray(s) ? s : [s, s, s]))); g.applyMatrix4(m); if (o.flat) { g.deleteAttribute('normal'); g.computeVertexNormals(); }
    const p = g.attributes.position.array, n = g.attributes.normal.array, c = hx(color); for (let i = 0; i < p.length; i += 3) { P.push(p[i], p[i + 1], p[i + 2]); N.push(n[i], n[i + 1], n[i + 2]); let t = c; if (o.tone) { const f = Math.floor(i / 9), u = 1 + (hash(f * 13 + 5) - 0.5) * o.tone; t = c.map(v => Math.min(1, v * u)); } if (o.tip) { const u = Math.min(1, Math.max(0, (p[i + 1] - y) / o.tip[1])), w = hx(o.tip[0]); t = c.map((v, j) => v + (w[j] - v) * u); } C.push(...t, o.glow || 0); K.push(o.k || 0); } if (o.k) kk = true;
  }
  const g = new THREE.BufferGeometry(), A = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); A('position', P, 3); A('normal', N, 3); A('aC', C, 4); if (kk) A('aK', K, 1); return g;
}
