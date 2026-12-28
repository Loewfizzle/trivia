// SIDEWAYS U2 — THE COP CAR, REPACKED: node scripts/build-sideways-cop.mjs [cop-car.glb]
// The owner's cop-car.glb (Meshy, from a Grok picture: eleven pieces, 11 flat colours, no vertex colours, drawn double-sided) → ONE piece the
// traffic's own reader takes (jaywalk/models.js#parseGlb) in assets/sideways/models/cop.glb: POSITION i16 · NORMAL i8 · COLOR_0 u8, in METRES
// (one uniform node scale), centred, on the ground, his nose +Z. THE BODY (alpha 255 = its own colour, never "paint"): every triangle turned to face
// OUT, the ones no eye ever sees dropped (both found by drawing him from every side), the normals smoothed below CREASE. THE EDGE (alpha 0):
// the same shell welded, thinned + turned INSIDE OUT, its normals the way it grows — cars.js draws it 1.5 pt wide, in the same draw call.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './art-src.mjs';

const SRC = process.argv[2] || 'C:/Users/benja/Downloads/grok/sideways/for-claude/cop-car.glb';
const OUT = path.join(ROOT, 'assets/sideways/models/cop.glb');
/** his size (m), THE EDGE (EDGE a side) included · below CREASE two sides are one smooth panel · the grids (m) the body (≈ a phone's pixel) + the edge are welded on · TARGET triangles are plenty for a car 72 pt long */
const WIDTH = 2.2, LENGTH = 4.9, EDGE = 0.11, CREASE = 38, FINE = 0.026, TARGET = 2600, GRID = 0.06;
/** the file's flat colours → the game's (sRGB): the blacks lifted to a blue black, so the road never swallows them */
const COLORS = {
  body: '#2c3248', white: '#f4f5fb', red: '#ff2b35', blue: '#2f74ff', glass: '#0f1220', tire: '#14131c', rim: '#8d90a6', amber: '#ffb03a',
  lightbar_grey: '#e8ebf6', trim: '#0d0c14', headlight: '#fff0cf',
};
const EDGE_COLOR = '#C9D4FF';
const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };

// ---- read: every primitive's triangles + its material's colour
const buf = fs.readFileSync(SRC), jl = buf.readUInt32LE(12), json = JSON.parse(buf.subarray(20, 20 + jl)), bin = 28 + jl;
function read(i) {
  const a = json.accessors[i], v = json.bufferViews[a.bufferView], n = { SCALAR: 1, VEC3: 3 }[a.type], w = { 5126: 4, 5125: 4, 5123: 2 }[a.componentType], st = v.byteStride || n * w, o = bin + (v.byteOffset || 0) + (a.byteOffset || 0);
  const get = { 5126: 'readFloatLE', 5125: 'readUInt32LE', 5123: 'readUInt16LE' }[a.componentType];
  return Array.from({ length: a.count }, (_, k) => Array.from({ length: n }, (_, c) => buf[get](o + k * st + c * w)));
}
let tris = [];
for (const pr of json.meshes[0].primitives) {
  const P = read(pr.attributes.POSITION), I = read(pr.indices).flat(), name = json.materials[pr.material].name;
  if (!COLORS[name]) throw new Error(`a colour without a row: ${name}`);
  for (let k = 0; k < I.length; k += 3) tris.push({ p: [P[I[k]], P[I[k + 1]], P[I[k + 2]]], m: name });
}
const read0 = tris.length;

// ---- his size: centred, on the ground
const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
for (const t of tris) for (const p of t.p) for (let c = 0; c < 3; c++) { lo[c] = Math.min(lo[c], p[c]); hi[c] = Math.max(hi[c], p[c]); }
const sx = (WIDTH - 2 * EDGE) / (hi[0] - lo[0]), sz = (LENGTH - 2 * EDGE) / (hi[2] - lo[2]), sy = (sx + sz) / 2;
for (const t of tris) t.p = t.p.map(p => [(p[0] - (lo[0] + hi[0]) / 2) * sx, (p[1] - lo[1]) * sy, (p[2] - (lo[2] + hi[2]) / 2) * sz]);
// (welded on FINE: a rim's hundreds of slivers are under a pixel)
{ const w = new Map(), kf = p => p.map(v => Math.round(v / FINE)).join(); for (const t of tris) for (const p of t.p) { const k = kf(p), g = w.get(k) || w.set(k, [0, 0, 0, 0]).get(k); g[0] += p[0]; g[1] += p[1]; g[2] += p[2]; g[3]++; } for (const t of tris) t.p = t.p.map(p => { const g = w.get(kf(p)); return [g[0] / g[3], g[1] / g[3], g[2] / g[3]]; }); }
tris = tris.filter(t => Math.hypot(...cross(sub(t.p[1], t.p[0]), sub(t.p[2], t.p[0]))) > 1e-7);

// ---- which triangles are SEEN, and from which side: him drawn from every side (an id a pixel)
const DIRS = 180, N = 420, seen = tris.map(() => [0, 0]);
for (let d = 0; d < DIRS; d++) {
  const y = 1 - 2 * (d + 0.5) / DIRS, r = Math.sqrt(1 - y * y), a = d * Math.PI * (3 - Math.sqrt(5)), dir = [Math.cos(a) * r, y, Math.sin(a) * r];
  const u = unit(cross(Math.abs(dir[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], dir)), v = cross(dir, u), z = new Float64Array(N * N).fill(-1e9), id = new Int32Array(N * N).fill(-1), k = N / 5.6;
  tris.forEach((t, i) => {
    const q = t.p.map(p => { const c = [p[0], p[1] - 0.75, p[2]]; return [dot(c, u) * k + N / 2, dot(c, v) * k + N / 2, dot(c, dir)]; });
    const A = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]);
    if (Math.abs(A) < 1e-9) return;
    const x0 = Math.max(0, Math.ceil(Math.min(q[0][0], q[1][0], q[2][0]))), x1 = Math.min(N - 1, Math.floor(Math.max(q[0][0], q[1][0], q[2][0]))), y0 = Math.max(0, Math.ceil(Math.min(q[0][1], q[1][1], q[2][1]))), y1 = Math.min(N - 1, Math.floor(Math.max(q[0][1], q[1][1], q[2][1])));
    for (let Y = y0; Y <= y1; Y++) for (let X = x0; X <= x1; X++) {
      const b = ((X - q[0][0]) * (q[2][1] - q[0][1]) - (Y - q[0][1]) * (q[2][0] - q[0][0])) / A, c = ((q[1][0] - q[0][0]) * (Y - q[0][1]) - (q[1][1] - q[0][1]) * (X - q[0][0])) / A;
      if (b < 0 || c < 0 || b + c > 1) continue;
      const D = q[0][2] + b * (q[1][2] - q[0][2]) + c * (q[2][2] - q[0][2]), o = Y * N + X;
      if (D > z[o]) { z[o] = D; id[o] = A > 0 ? i * 2 : i * 2 + 1; }
    }
  });
  for (const w of id) if (w >= 0) seen[w >> 1][w & 1]++;
}
let turned = 0;
const shown = tris.filter((t, i) => { const [f, b] = seen[i]; if (b > f) { t.p.reverse(); turned++; } return f + b > 0; });

// ---- thinned to TARGET triangles: the cheapest corner folded into its neighbour first (quadrics; a seam between two colours holds its line)
function thin(list, target) {
  const V = [], id = new Map(), of = p => { const k = p.map(v => v.toFixed(5)).join(); if (!id.has(k)) { id.set(k, V.length); V.push({ p, q: new Float64Array(10), t: new Set() }); } return id.get(k); };
  const T = list.map(t => ({ v: t.p.map(of), m: t.m, live: true }));
  const plane = (v, n, p, w) => { const d = -dot(n, p), a = [...n, d]; let o = 0; for (let i = 0; i < 4; i++) for (let j = i; j < 4; j++) V[v].q[o++] += a[i] * a[j] * w; };
  const cost = (q, p) => { const a = [...p, 1]; let o = 0, s = 0; for (let i = 0; i < 4; i++) for (let j = i; j < 4; j++) s += q[o++] * a[i] * a[j] * (i === j ? 1 : 2); return s; };
  const nrm = t => cross(sub(V[t.v[1]].p, V[t.v[0]].p), sub(V[t.v[2]].p, V[t.v[0]].p)), sides = new Map();
  T.forEach((t, i) => { if (new Set(t.v).size < 3) { t.live = false; return; } const c = nrm(t), n = unit(c), w = Math.hypot(...c) / 2; t.v.forEach((v, k) => { V[v].t.add(i); plane(v, n, V[v].p, w); const u = t.v[(k + 1) % 3], e = v < u ? `${v},${u}` : `${u},${v}`; (sides.get(e) || sides.set(e, []).get(e)).push(i); }); });
  for (const [e, l] of sides) { const [a, b] = e.split(',').map(Number); if (l.length === 2 && T[l[0]].m === T[l[1]].m) continue; const d = sub(V[b].p, V[a].p), n = unit(cross(unit(d), unit(nrm(T[l[0]])))), w = dot(d, d) * 3; plane(a, n, V[a].p, w); plane(b, n, V[b].p, w); }
  let live = T.filter(t => t.live).length;
  const fold = (a, b) => { const q = V[a].q.map((v, i) => v + V[b].q[i]); return cost(q, V[b].p) + 1e-9 * dot(sub(V[a].p, V[b].p), sub(V[a].p, V[b].p)); };
  const bad = (a, b) => { for (const i of V[a].t) { const t = T[i]; if (t.v.includes(b)) continue; const n0 = nrm(t), k = t.v.indexOf(a); t.v[k] = b; const n1 = nrm(t); t.v[k] = a; if (dot(unit(n0), unit(n1)) < 0.5 || Math.hypot(...n1) < 1e-7) return true; } return false; };
  while (live > target) {
    const all = [];
    V.forEach((x, a) => { let best = 1e9, to = -1; const near = new Set(); for (const i of x.t) for (const v of T[i].v) if (v !== a) near.add(v); for (const b of near) { const c = fold(a, b); if (c < best && !bad(a, b)) { best = c; to = b; } } if (to >= 0) all.push([best, a, to]); });
    all.sort((x, y) => x[0] - y[0]);
    const busy = new Set(); let done = 0;
    for (const [, a, b] of all.slice(0, Math.max(20, all.length >> 4))) {
      if (busy.has(a) || busy.has(b) || live <= target) continue;
      for (const i of [...V[a].t]) for (const v of T[i].v) busy.add(v);
      for (const i of [...V[a].t]) { const t = T[i]; if (t.v.includes(b)) { t.live = false; live--; for (const v of t.v) V[v].t.delete(i); } else { t.v[t.v.indexOf(a)] = b; V[b].t.add(i); } }
      V[a].t.clear(); for (let i = 0; i < 10; i++) V[b].q[i] += V[a].q[i]; done++;
    }
    if (!done) break;
  }
  return T.filter(t => t.live).map(t => ({ p: t.v.map(v => V[v].p), m: t.m }));
}
const seenN = shown.length, body = thin(shown, TARGET);

// ---- the body's normals: smooth inside a panel, hard past CREASE
const key = p => p.map(v => Math.round(v * 500)).join(), at = new Map();
for (const t of body) { t.c = cross(sub(t.p[1], t.p[0]), sub(t.p[2], t.p[0])); t.n = unit(t.c); for (const p of t.p) { const k = key(p); at.has(k) ? at.get(k).push(t) : at.set(k, [t]); } }
const cosC = Math.cos(CREASE * Math.PI / 180), verts = [], index = [], ids = new Map();
const put = (p, n, c) => { const q = [...p.map(v => Math.round(v / (LENGTH / 2) * 32767)), ...n.map(v => Math.round(v * 127)), ...c], k = q.join(); if (!ids.has(k)) { ids.set(k, verts.length); verts.push(q); } return ids.get(k); };
for (const t of body) {
  const c = [...hex(COLORS[t.m]), 255];
  for (const p of t.p) { const n = [0, 0, 0]; for (const o of at.get(key(p))) if (dot(o.n, t.n) > cosC) for (let i = 0; i < 3; i++) n[i] += o.c[i]; index.push(put(p, unit(n), c)); }
}
const bodyV = verts.length, bodyI = index.length;

// ---- THE EDGE: the shell welded on a grid (a cell's points → their middle), its normals the whole corner's, turned inside out
const cells = new Map(), cell = p => p.map(v => Math.round(v / GRID)).join();
for (const t of body) for (const p of t.p) { const k = cell(p), g = cells.get(k) || cells.set(k, { s: [0, 0, 0], k: 0, n: [0, 0, 0] }).get(k); for (let i = 0; i < 3; i++) g.s[i] += p[i]; g.k++; }
const shell = new Map();
for (const t of body) {
  const g = t.p.map(p => cell(p));
  if (new Set(g).size < 3) continue;
  const q = g.map(k => cells.get(k).s.map(v => v / cells.get(k).k)), c = cross(sub(q[1], q[0]), sub(q[2], q[0]));
  if (Math.hypot(...c) < 1e-6) continue;
  for (const k of g) for (let i = 0; i < 3; i++) cells.get(k).n[i] += c[i];
  shell.set([...g].sort().join('|'), g);
}
const ec = [...hex(EDGE_COLOR), 0], vOf = k => { const g = cells.get(k); return put(g.s.map(v => v / g.k), unit(g.n), ec); };
for (const g of shell.values()) index.push(vOf(g[0]), vOf(g[2]), vOf(g[1]));

// ---- write
const S = LENGTH / 2, vb = Buffer.alloc(verts.length * 16), ib = Buffer.alloc(Math.ceil(index.length / 2) * 4), mn = [9, 9, 9], mx = [-9, -9, -9];
verts.forEach((q, i) => { for (let c = 0; c < 3; c++) { vb.writeInt16LE(q[c], i * 16 + c * 2); vb.writeInt8(q[3 + c], i * 16 + 8 + c); mn[c] = Math.min(mn[c], q[c] / 32767); mx[c] = Math.max(mx[c], q[c] / 32767); } for (let c = 0; c < 4; c++) vb.writeUInt8(q[6 + c], i * 16 + 12 + c); });
index.forEach((v, i) => ib.writeUInt16LE(v, i * 2));
if (verts.length > 65535) throw new Error('too many corners for a 16-bit index');
const out = {
  asset: { version: '2.0', generator: 'NEON SPEAKEASY scripts/build-sideways-cop.mjs' }, extensionsUsed: ['KHR_mesh_quantization'], extensionsRequired: ['KHR_mesh_quantization'], scene: 0, scenes: [{ nodes: [0] }],
  nodes: [{ name: 'cop', mesh: 0, scale: [S, S, S] }], meshes: [{ name: 'cop', primitives: [{ attributes: { POSITION: 0, NORMAL: 1, COLOR_0: 2 }, indices: 3, material: 0 }] }], materials: [{ name: 'vertex-colour' }],
  buffers: [{ byteLength: vb.length + ib.length }], bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: vb.length, byteStride: 16, target: 34962 }, { buffer: 0, byteOffset: vb.length, byteLength: index.length * 2, target: 34963 }],
  accessors: [{ bufferView: 0, byteOffset: 0, componentType: 5122, normalized: true, count: verts.length, type: 'VEC3', min: mn, max: mx }, { bufferView: 0, byteOffset: 8, componentType: 5120, normalized: true, count: verts.length, type: 'VEC3' }, { bufferView: 0, byteOffset: 12, componentType: 5121, normalized: true, count: verts.length, type: 'VEC4' }, { bufferView: 1, byteOffset: 0, componentType: 5123, count: index.length, type: 'SCALAR' }],
};
let js = Buffer.from(JSON.stringify(out)); js = Buffer.concat([js, Buffer.alloc((4 - js.length % 4) % 4, 32)]);
const head = Buffer.alloc(20), bh = Buffer.alloc(8), total = 28 + js.length + vb.length + ib.length;
head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(total, 8); head.writeUInt32LE(js.length, 12); head.writeUInt32LE(0x4e4f534a, 16);
bh.writeUInt32LE(vb.length + ib.length, 0); bh.writeUInt32LE(0x004e4942, 4);
fs.writeFileSync(OUT, Buffer.concat([head, js, bh, vb, ib]));
console.log(`cop.glb ${total} bytes · ${read0} triangles read, ${seenN} seen, ${body.length} kept (${turned} turned round) · body ${bodyV} corners · edge ${verts.length - bodyV} corners, ${(index.length - bodyI) / 3} triangles · scale ${[sx, sy, sz].map(v => v.toFixed(3))} · size ${[0, 1, 2].map(c => ((mx[c] - mn[c]) * S).toFixed(2))} m`);
