// SIDEWAYS U2 — THE NEW PLAYER CAR (docs/sideways.md "THE NEW CAR"): the owner's Meshy model E (6,000 triangles, a 4096 picture — both the
// picture + its texture coordinates are thrown away) + today's POP-UP HEADLIGHTS (car.glb: Nick Ladd, CC BY 3.0) → assets/sideways/models/
// car-e.glb, GAME-READY: metres, the nose −Z, the wheels on y 0, today's place over the rules' box. Every triangle takes flat texture coordinates from the
// side it faces, into ONE 1024 picture (build-sideways-car-paint.py: alpha 255 = the texel's own colour · 128 = PAINT).
//   node scripts/build-sideways-car.mjs [model-E.glb] [--out=car-e.glb]
// meshes: body (POSITION f32 · NORMAL i8 · TEXCOORD_0 u16) · hull (the outline: the body inside out — its
// NORMAL = the way to push it out; only the faces that draw the car's edge) · pods + glass (round the hinge) · tail
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url))), arg = k => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').split('=')[1];
const SRC = process.argv.slice(2).find(a => !a.startsWith('--')) || path.join(os.homedir(), 'Downloads', 'grok', 'sideways', 'for-claude', 'player-car-E-written-prompt.glb');
const OLD = path.join(process.env.NS_ART_SRC || 'C:/Users/benja/Downloads/NEON/art-src', 'sideways/car.glb'), OUT = arg('out') || path.join(ROOT, 'assets/sideways/models/car-e.glb');
/** the drawn size (m) + where today's car lies about its origin (its nose −3.10, its tail +2.40): the new one takes the same place */
const LEN = 5.5, WIDE = 2.78, NOSE = -3.1026, D = 150, N = 1024;

function glb(file) {
  const b = fs.readFileSync(file), jl = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + jl)), bin = b.subarray(28 + jl);
  const acc = i => {
    const a = j.accessors[i], v = j.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type], T = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array }[a.componentType];
    const st = v.byteStride || n * T.BYTES_PER_ELEMENT, at = (v.byteOffset || 0) + (a.byteOffset || 0), out = [], get = { 5126: 'readFloatLE', 5125: 'readUInt32LE', 5123: 'readUInt16LE' }[a.componentType];
    for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) out.push(bin[get](at + k * st + c * T.BYTES_PER_ELEMENT));
    return out;
  };
  return { j, acc };
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(...a), unit = a => { const l = len(a) || 1; return a.map(v => v / l); };

// ---- THE MODEL, welded, in "the owner's metres" (his mockup's: the nose +Z, 5.5 m long, the ground y 0) — the paint sheets' own frame
const { j, acc } = glb(SRC), prim = j.meshes[0].primitives[0], P0 = acc(prim.attributes.POSITION), I0 = acc(prim.indices);
const lo = [9, 9, 9], hi = [-9, -9, -9];
for (let i = 0; i < P0.length; i++) { lo[i % 3] = Math.min(lo[i % 3], P0[i]); hi[i % 3] = Math.max(hi[i % 3], P0[i]); }
const K = LEN / (hi[2] - lo[2]), mid = c => (lo[c] + hi[c]) / 2, V = [], ids = new Map(), of = [];
for (let i = 0; i < P0.length; i += 3) {
  const key = [0, 1, 2].map(c => Math.round(P0[i + c] * 2000)).join();
  if (!ids.has(key)) { ids.set(key, V.length); V.push([(P0[i] - mid(0)) * K, (P0[i + 1] - lo[1]) * K, (P0[i + 2] - mid(2)) * K]); }
  of.push(ids.get(key));
}
let F = [];
for (let i = 0; i < I0.length; i += 3) { const t = [of[I0[i]], of[I0[i + 1]], of[I0[i + 2]]]; if (new Set(t).size === 3) F.push(t); }
const edgesOf = () => { const E = new Map(); F.forEach((t, f) => { for (let e = 0; e < 3; e++) { const a = t[e], b = t[(e + 1) % 3], k = a < b ? a * 1e5 + b : b * 1e5 + a; if (!E.has(k)) E.set(k, []); E.get(k).push([f, a < b ? 1 : -1]); } }); return E; };
/** THE WAY THEY FACE: neighbours turned alike, then each closed piece turned out (its volume > 0) */
{
  const E = edgesOf(), nb = F.map(() => []), seen = new Int8Array(F.length); let turned = 0;
  for (const l of E.values()) for (const [a, da] of l) for (const [b, db] of l) if (a !== b) nb[a].push([b, da === db ? -1 : 1]);
  for (let s = 0; s < F.length; s++) {
    if (seen[s]) continue;
    const q = [s]; seen[s] = 1;
    for (let k = 0; k < q.length; k++) for (const [b, d] of nb[q[k]]) if (!seen[b]) { seen[b] = seen[q[k]] * d; q.push(b); }
    let vol = 0; for (const f of q) { const [a, b, c] = F[f].map(v => V[v]); vol += seen[f] * dot(a, cross(b, c)); }
    for (const f of q) if (seen[f] * Math.sign(vol || 1) < 0) { F[f].reverse(); turned++; }
  }
  console.log(`${F.length} triangles, ${V.length} points · turned round: ${turned}`);
}
const faceN = F.map(t => cross(sub(V[t[1]], V[t[0]]), sub(V[t[2]], V[t[0]]))), area = faceN.map(n => len(n) / 2), mean = F.map(t => [0, 1, 2].map(c => (V[t[0]][c] + V[t[1]][c] + V[t[2]][c]) / 3));

// ---- THE PANELS: faces that lie nearly in one plane = ONE panel with ONE normal — two flat steps of light, never a speckle
const pan = new Int32Array(F.length).fill(-1), PN = [], adj = F.map(() => []);
for (const l of edgesOf().values()) if (l.length === 2) { const e = [l[0][0], l[1][0]]; adj[e[0]].push(e[1]); adj[e[1]].push(e[0]); }
const COS = Math.cos(19 * Math.PI / 180);
for (const s of [...F.keys()].sort((a, b) => area[b] - area[a])) {
  if (pan[s] >= 0) continue;
  const id = PN.length, sum = [...faceN[s]], q = [s]; pan[s] = id;
  for (let k = 0; k < q.length; k++) for (const b of adj[q[k]]) if (pan[b] < 0 && (area[b] < 1e-7 || dot(unit(faceN[b]), unit(sum)) > COS)) { pan[b] = id; q.push(b); for (let c = 0; c < 3; c++) sum[c] += faceN[b][c]; }
  PN.push(sum);
}
// (a crumb of a panel joins the neighbour it shares the most with)
for (let round = 0; round < 6; round++) {
  const A = PN.map(() => 0); F.forEach((_, f) => { A[pan[f]] += area[f]; });
  const into = new Map();
  F.forEach((_, f) => { if (A[pan[f]] > 0.006) return; for (const b of adj[f]) if (pan[b] !== pan[f]) { const m = into.get(pan[f]) || into.set(pan[f], new Map()).get(pan[f]); m.set(pan[b], (m.get(pan[b]) || 0) + (A[pan[b]] > A[pan[f]] ? 1 : 0.01) * Math.max(0.05, dot(unit(PN[pan[b]]), unit(PN[pan[f]])))); } });
  if (!into.size) break;
  const to = new Map([...into].map(([a, m]) => [a, [...m].sort((x, y) => y[1] - x[1])[0][0]]));
  F.forEach((_, f) => { if (to.has(pan[f])) pan[f] = to.get(pan[f]); });
  PN.forEach(n => n.fill(0)); F.forEach((_, f) => { for (let c = 0; c < 3; c++) PN[pan[f]][c] += faceN[f][c]; });
}
// (fine relief — the shoulders' louvres, the headlight slots, the windscreen's frame + wiper — takes ONE light: its zone's own)
for (const [x0, x1, y0, z0, z1, both] of [[0.69, 1.25, 1.36, -1.84, -0.58, 0], [0, 1.05, 1.3, 0.28, 1.36, 1], [0, 1.05, 0.8, 1.37, 2.56, 1], [0, 0.69, 1.5, -1.84, -0.62, 1]]) for (const s of both ? [0] : [-1, 1]) {
  const id = PN.length, sum = [0, 0, 0];
  F.forEach((_, f) => { const [x, y, z] = mean[f]; if (Math.abs(x) < x0 || Math.abs(x) > x1 || (s && x * s < 0) || y < y0 || y > 1.9 || z < z0 || z > z1) return; pan[f] = id; for (let c = 0; c < 3; c++) sum[c] += faceN[f][c]; });
  PN.push(sum);
}
const normal = PN.map(unit);

// ---- THE SIDE EACH FACE IS PAINTED FROM → its texture coordinates (build-sideways-car-paint.py's sheets, texels)
const WHEELS = [[1.30, 0.525], [-1.65, 0.525]];
function sheetOf(f) {
  const [x, y, z] = mean[f], n = normal[pan[f]], ax = Math.abs(x), own = unit(faceN[f]);
  if (z < -1.95 && y > 1.6) return own[1] > 0.5 ? 'wing' : 'ink';
  if (z < -2.0 && y > 1.45 && ax < 0.97 && ax > 0.68 && own[1] < 0.6) return 'ink';      // the wing's posts
  if (ax > 0.8) for (const [wz, wy] of WHEELS) if (Math.hypot(z - wz, y - wy) < 0.535 && (ax > 1.38 || Math.hypot(z - wz, y - wy) < 0.5)) return ax > 1.3 && Math.abs(own[0]) > 0.7 ? 'wheel' : 'tyre';
  if (own[1] < -0.55 && y < 0.6) return 'under';
  if (z < -2.42 && own[2] < -0.5 && y < 1.45) return 'rear';
  if (z > 2.56 && n[2] > 0.72) return 'nose';
  if (ax > 1.0 && y > 0.8 && y < 1.3 && z > -0.98 && z < -0.36) return 'side';            // the scoop, its walls too
  if (y > 1.4 || (n[1] > 0.42 && y > 0.75)) return 'top';
  return 'side';
}
const uvOf = {
  top: ([x, , z]) => [8 + 217.5 - x * D, 8 + 420 - z * D], side: ([, y, z]) => [467 + y * D, 8 + 420 - z * D],
  rear: ([x, y]) => [716 + y * D, 8 + 217.5 - x * D], nose: ([x, y]) => [716 + y * D, 467 + 190.5 + x * D],
  wing: ([x, , z]) => [8 + 206 - x * D, 872 + (-1.98 - z) * D], wheel: ([, y, z]) => { const [wz, wy] = z > 0 ? WHEELS[0] : WHEELS[1]; return [444 + 60 + (z - wz) * 100, 872 + 60 + (y - wy) * 100]; },
  ink: () => [600, 892], under: () => [644, 892], tyre: () => [688, 892],
};

// ---- INTO THE GAME's FRAME: a half turn, the width, today's place
// (THE OUTLINE COUNTS, 11 cm a side + an end: with it the car is 3.0 x 5.5 m — exactly today's length over the rules' box)
const EDGE = 0.11, SX = Math.min(1, WIDE / ((hi[0] - lo[0]) * K)), SZ = (LEN - 2 * EDGE) / LEN, DZ = NOSE + LEN / 2, game = ([x, y, z]) => [-x * SX, y, -z * SZ + DZ], gameN = ([x, y, z]) => unit([-x / SX, y, -z / SZ]);
console.log(`width x ${SX.toFixed(3)}`);

/** the welded normal (each corner by its angle): the outline's hull has no gap */
const hull = V.map(() => [0, 0, 0]);
F.forEach((t, f) => { const n = unit(faceN[f]); for (let k = 0; k < 3; k++) { const a = unit(sub(V[t[(k + 1) % 3]], V[t[k]])), b = unit(sub(V[t[(k + 2) % 3]], V[t[k]])), w = Math.acos(Math.max(-1, Math.min(1, dot(a, b)))) || 0; for (let c = 0; c < 3; c++) hull[t[k]][c] += n[c] * w; } });
const body = { p: [], n: [], uv: [], i: [] }, seen = new Map(), count = {};
F.forEach((t, f) => {
  const s = sheetOf(f); count[s] = (count[s] || 0) + 1;
  if (area[f] < 1e-8) return;
  for (const v of t) {
    const uv = uvOf[s](V[v]).map(q => Math.max(0, Math.min(65535, Math.round(q / N * 65535)))), key = `${v}|${pan[f]}|${uv}`;
    if (!seen.has(key)) { seen.set(key, body.p.length / 3); body.p.push(...game(V[v])); body.n.push(...gameN(normal[pan[f]])); body.uv.push(...uv); }
    body.i.push(seen.get(key));
  }
});
// ---- THE OUTLINE's HULL: the body turned inside out, but only the faces that ever draw the car's EDGE — a louver's, a window frame's, the wiper's
// back face would draw a line across the car (by night a pale scribble). Measured: the game's camera round the car, the hull drawn over the body
const HOFF = 0.11, HP = V.map((v, i) => { const h = unit(hull[i]); return v.map((q, c) => q + h[c] * HOFF); }), good = new Float64Array(F.length), bad = new Float64Array(F.length);
for (const [el, nY] of [[58, 24], [40, 10], [76, 8]]) for (let a = 0; a < nY; a++) {
  const PX = 45, W = 320, e = el * Math.PI / 180, y = (a + 0.5) / nY * Math.PI * 2, back = [Math.cos(e) * Math.sin(y), Math.sin(e), Math.cos(e) * Math.cos(y)], right = [Math.cos(y), 0, -Math.sin(y)], up = cross(back, right);
  const proj = p => { const q = [p[0], p[1] - 0.8, p[2]]; return [W / 2 + dot(q, right) * PX, W / 2 - dot(q, up) * PX, dot(q, back)]; };
  const Z = new Float32Array(W * W).fill(-1e9), HZB = new Float32Array(W * W).fill(-1e9), HF = new Int32Array(W * W).fill(-1);
  const fill = (A, B, C, on) => {
    const d = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]); if (Math.abs(d) < 1e-9) return;
    for (let j2 = Math.max(0, Math.ceil(Math.min(A[1], B[1], C[1]))); j2 <= Math.min(W - 1, Math.max(A[1], B[1], C[1])); j2++) for (let i2 = Math.max(0, Math.ceil(Math.min(A[0], B[0], C[0]))); i2 <= Math.min(W - 1, Math.max(A[0], B[0], C[0])); i2++) {
      const u = ((i2 - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (j2 - A[1])) / d, v = ((B[0] - A[0]) * (j2 - A[1]) - (i2 - A[0]) * (B[1] - A[1])) / d;
      if (u >= 0 && v >= 0 && u + v <= 1) on(j2 * W + i2, A[2] + u * (B[2] - A[2]) + v * (C[2] - A[2]));
    }
  };
  const P = V.map(proj), H = HP.map(proj);
  F.forEach((t, f) => {
    if (dot(faceN[f], back) > 0) fill(P[t[0]], P[t[1]], P[t[2]], (o, z) => { if (z > Z[o]) Z[o] = z; });
    const [A, B, C] = t.map(v => HP[v]); if (dot(cross(sub(B, A), sub(C, A)), back) < 0) fill(H[t[0]], H[t[1]], H[t[2]], (o, z) => { if (z > HZB[o]) { HZB[o] = z; HF[o] = f; } });
  });
  for (let o = 0; o < W * W; o++) if (HF[o] >= 0 && HZB[o] > Z[o]) (Z[o] < -1e8 ? good : bad)[HF[o]]++;
}
// (the wing's end plates always, the slot under the tail light never: it would poke through the red)
const plate = f => mean[f][2] < -1.9 && mean[f][1] > 1.6 && Math.abs(mean[f][0]) > 1.1, slot = f => mean[f][2] < -2.42 && mean[f][1] > 0.86 && mean[f][1] < 1.38 && Math.abs(mean[f][0]) < 1.12;
const keepH = F.map((_, f) => plate(f) || (!slot(f) && good[f] > 0 && good[f] > bad[f] * 0.5)), shell = { p: [], n: [], i: [] }, hs = new Map();
F.forEach((t, f) => { if (!keepH[f]) return; for (const v of [t[0], t[2], t[1]]) { if (!hs.has(v)) { hs.set(v, shell.p.length / 3); shell.p.push(...game(V[v])); shell.n.push(...gameN(unit(hull[v]))); } shell.i.push(hs.get(v)); } });
{ const sum = (l, k) => l.reduce((a, v, f) => a + (k(f) ? v : 0), 0); console.log(`hull: ${shell.i.length / 3} of ${F.length} faces · its edge kept ${(100 * sum(good, f => keepH[f]) / sum(good, () => true)).toFixed(1)} % · lines across the car ${sum(bad, () => true)} -> ${sum(bad, f => keepH[f])} px`); }
console.log('sheets', JSON.stringify(count), 'panels', new Set(pan).size, 'corners', body.p.length / 3);

// ---- THE TAIL LIGHT: three lamps, 1 cm behind the paint (unlit + its glow's twin)
const LAMPS = [[104, 300], [314, 586], [600, 796]].map(([a, b]) => [(450 - b) * 3.7674 / 900, (450 - a) * 3.7674 / 900]), LY = [1.7 - 200 / 430 * 1.8, 1.7 - 94 / 430 * 1.8];
const tail = { p: [], n: [], i: [] }, back = V.filter(v => v[2] < -2.55 && Math.abs(v[0]) < 1.3), far = y => back.reduce((m, v) => (Math.abs(v[1] - y) < 0.09 ? Math.min(m, v[2]) : m), 9);
{
  // (smooth quads over the lamp's own relief: the slot in the old bumper would cut the red with ragged lines)
  const YS = [0, 1 / 3, 2 / 3, 1].map(k => LY[0] + (LY[1] - LY[0]) * k), wide = back.reduce((m, v) => (v[2] < -2.66 && v[1] > LY[0] && v[1] < LY[1] ? Math.max(m, Math.abs(v[0])) : m), 0) - 0.05;
  console.log(`the tail light: ${(wide * 2 * SX).toFixed(2)} m across`);
  for (const [a, b] of LAMPS) {
    const x0 = Math.max(a, -wide), x1 = Math.min(b, wide), base = tail.p.length / 3;
    for (const y of YS) for (const x of [x0, x1]) { tail.p.push(...game([x, y, far(y) - 0.012])); tail.n.push(0, 0, 1); }
    for (let k = 0; k < 3; k++) { const o = base + k * 2; tail.i.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); }
  }
}
// ---- THE POP-UP HEADLIGHTS: today's housings (nodes 1 + 2) + their glass (5 + 6), one on each dark box of the bonnet. Down (POD_DOWN) their
// lids lie 2 cm under the bonnet's own slope; up they stand out of it, the glass ahead
const POD_DOWN = -0.36, BOX = { x: 0.905, z: 2.27, w: 0.38, l: 0.36 }, topAt = z => { let y = 0; F.forEach(t => { const [a, b, c] = t.map(v => V[v]); for (const x of [BOX.x, -BOX.x]) { const d = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]); if (Math.abs(d) < 1e-9) continue; const u = ((x - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (z - a[2])) / d, v = ((b[0] - a[0]) * (z - a[2]) - (x - a[0]) * (b[2] - a[2])) / d; if (u >= 0 && v >= 0 && u + v <= 1) y = Math.max(y, a[1] + u * (b[1] - a[1]) + v * (c[1] - a[1])); } }); return y; };
const z0 = BOX.z - BOX.l / 2, z1 = BOX.z + BOX.l / 2, HZ = z0 - 0.30, y0 = topAt(z0), y1 = topAt(z1), slope = (y0 - y1) / BOX.l, hinge = [y0 + slope * (z0 - HZ) - 0.02, -HZ + DZ];
const rise = Math.tan(-POD_DOWN) - slope, old = glb(OLD), pods = { p: [], n: [], i: [] }, glass = { p: [], n: [], i: [] }, head = [];
for (const [pod, gl] of [[1, 5], [2, 6]]) {
  const read = k => { const n = old.j.nodes[k], pr = old.j.meshes[n.mesh].primitives[0], t = n.translation || [0, 0, 0], q = old.acc(pr.attributes.POSITION); return { p: Array.from({ length: q.length / 3 }, (_, v) => [0, 1, 2].map(c => (q[v * 3 + c] + t[c]) * 3.6)), i: old.acc(pr.indices) }; };
  const a = read(pod), g = read(gl), b = [0, 1, 2].map(c => [Math.min(...a.p.map(p => p[c])), Math.max(...a.p.map(p => p[c]))]), side = Math.sign(b[0][0] + b[0][1]), cx = (b[0][0] + b[0][1]) / 2, gx = g.p.reduce((s, p) => s + p[0], 0) / g.p.length;
  const kx = BOX.w / (b[0][1] - b[0][0]), kz = BOX.l / (b[2][1] - b[2][0]), at = (p, c) => { const f = (b[2][1] - p[2]) * kz + (z0 - HZ); return [side * BOX.x * SX + (p[0] - c) * kx, (p[1] - b[1][1]) * 1.15 + f * rise, -f]; };
  for (const [src, to, c] of [[a, pods, cx], [g, glass, gx]]) {
    const q = src.p.map(p => at(p, c)), mid3 = [0, 1, 2].map(k => q.reduce((s, p) => s + p[k], 0) / q.length);
    for (let k = 0; k < src.i.length; k += 3) { let t = [0, 1, 2].map(e => q[src.i[k + e]]), n = cross(sub(t[1], t[0]), sub(t[2], t[0])); if (len(n) < 1e-9) continue; if (dot(n, sub(t[0], mid3)) < 0) { t.reverse(); n = n.map(v => -v); } const base = to.p.length / 3; for (const v of t) { to.p.push(...v); to.n.push(...unit(n)); } to.i.push(base, base + 1, base + 2); }
    if (to === glass) head.push([mid3[0], mid3[1] + hinge[0], mid3[2] + hinge[1]]);
  }
}
head.sort((a, b) => a[0] - b[0]);
const boxOf = p => { const m = [9, 9, 9, -9, -9, -9]; p.forEach((v, i) => { m[i % 3] = Math.min(m[i % 3], v); m[3 + i % 3] = Math.max(m[3 + i % 3], v); }); return m; };
const bb = boxOf(body.p), r3 = v => Math.round(v * 1000) / 1000, tz = boxOf(tail.p)[5], R = n => n.map(r3);
const extras = {
  hinge: R(hinge), head: head.map(R), tail: [-1, 1].map(s => R([s * 0.72, (LY[0] + LY[1]) / 2, tz])), pipes: [-1, 1].map(s => R([s * 0.5023 * SX, 0.57, bb[5]])),
  rear: [-1, 1].map(s => R([s * 1.145 * SX, 1.65 + DZ])), front: [-1, 1].map(s => R([s * 1.145 * SX, -1.30 + DZ])), radius: 0.525, half: R([(bb[3] - bb[0]) / 2, (bb[5] - bb[2]) / 2]), box: R(bb),
  tris: (body.i.length + shell.i.length + tail.i.length + pods.i.length + glass.i.length) / 3,
  // (the picture's own places, 0 … 1 [u0, v0, u1, v1]: the tail light's red — self-lit · the wing's edge — on a rival mix(his paint, white, 0.514): for #FF2FA0 that IS #FF9AD0)
  uv: { tail: [716 + LY[0] * D, 8 + 217.5 - LAMPS[0][1] * D, 716 + LY[1] * D, 8 + 217.5 - LAMPS[2][0] * D].map(v => r3(v / N)), wing: [0, (872 + 0.50 * D) / N, 420 / N, 984 / N].map(r3) },
};

// ---- THE FILE
const tmp = path.join(os.tmpdir(), `car-e-${process.pid}.webp`);
execFileSync('python', ['-P', '-E', path.join(ROOT, 'scripts/build-sideways-car-paint.py'), tmp], { stdio: 'inherit' });
const pic = fs.readFileSync(tmp); fs.unlinkSync(tmp);
const parts = [], views = [], accessors = []; let at = 0;
const view = (buf, target) => { const pad = (4 - at % 4) % 4; if (pad) { parts.push(Buffer.alloc(pad)); at += pad; } views.push({ buffer: 0, byteOffset: at, byteLength: buf.length, ...(target ? { target } : {}) }); parts.push(buf); at += buf.length; return views.length - 1; };
const put = (T, list, type, ct, norm) => { const a = T.from(list), n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[type]; accessors.push({ bufferView: view(Buffer.from(a.buffer), type === 'SCALAR' ? 34963 : 34962), componentType: ct, count: list.length / n, type, ...(norm ? { normalized: true } : {}) }); return accessors.length - 1; };
const i8 = l => { const o = []; for (let k = 0; k < l.length; k += 3) o.push(...unit(l.slice(k, k + 3)).map(v => Math.round(v * 127)), 0); return o; };
const meshes = Object.entries({ body, hull: shell, pods, glass, tail }).map(([name, m]) => {
  const pos = put(Float32Array, m.p, 'VEC3', 5126), bx = boxOf(m.p); Object.assign(accessors[pos], { min: bx.slice(0, 3), max: bx.slice(3) });
  const attributes = { POSITION: pos, NORMAL: put(Int8Array, i8(m.n), 'VEC4', 5120, true) };
  if (m.uv) attributes.TEXCOORD_0 = put(Uint16Array, m.uv, 'VEC2', 5123, true);
  return { name, primitives: [{ attributes, indices: put(Uint16Array, m.i, 'SCALAR', 5123) }] };
});
const image = view(pic), json = {
  asset: { version: '2.0', generator: 'scripts/build-sideways-car.mjs', extras }, scene: 0, scenes: [{ nodes: meshes.map((_, i) => i) }], nodes: meshes.map((m, mesh) => ({ name: m.name, mesh })), meshes, accessors, bufferViews: views,
  images: [{ mimeType: 'image/webp', bufferView: image }], buffers: [{ byteLength: 0 }],
};
const bin = Buffer.concat([...parts, Buffer.alloc((4 - at % 4) % 4)]); json.buffers[0].byteLength = bin.length;
let js = Buffer.from(JSON.stringify(json)); js = Buffer.concat([js, Buffer.alloc((4 - js.length % 4) % 4, 32)]);
const u32 = (...n) => { const b = Buffer.alloc(n.length * 4); n.forEach((v, i) => b.writeUInt32LE(v, i * 4)); return b; };
fs.writeFileSync(OUT, Buffer.concat([u32(0x46546c67, 2, 28 + js.length + bin.length, js.length, 0x4e4f534a), js, u32(bin.length, 0x004e4942), bin]));
console.log(`${OUT}: ${fs.statSync(OUT).size} bytes (the picture ${pic.length})\n${JSON.stringify(extras)}`);
