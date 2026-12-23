// LIGHTS OUT P8 — THE RIG's MEASURE (docs/lightsout.md "THE BRUTE's RIG"): a packed model read as bytes, every row of every clip skinned on the
// CPU exactly as horde.js's shader does it, every edge's length against the mesh at rest. The unit test (tests/lightsout-rig.test.mjs) + the
// table by hand:   node tests/fixtures/lightsout-rig.mjs <file.glb> [--parts-from=<a file with parts>]
import { readFileSync } from 'node:fs';

const half = h => { const s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 31, f = h & 1023; return e === 0 ? s * f * 2 ** -24 : e === 31 ? NaN : s * (1 + f / 1024) * 2 ** (e - 15); };
/** a packed GLB → { X, P (the rest positions), F, J, W, part, uv, pose(row, bone) …, n } */
export function readRig(file) {
  const b = readFileSync(file), jl = b.readUInt32LE(12), json = JSON.parse(b.subarray(20, 20 + jl).toString('utf8')), bin = 20 + jl + 8;
  const X = json.extras.lo, node = json.nodes[0], pr = json.meshes[0].primitives[0], A = pr.attributes, s = node.scale[0];
  const at = i => { const a = json.accessors[i], v = json.bufferViews[a.bufferView]; return { n: a.count, off: bin + (v.byteOffset || 0) + (a.byteOffset || 0), st: v.byteStride || 0, ct: a.componentType }; };
  const p = at(A.POSITION), n = p.n, P = new Float64Array(n * 3), J = new Uint8Array(n * 4), W = new Float64Array(n * 4), part = new Uint8Array(n);
  for (let v = 0; v < n; v++) for (let k = 0; k < 3; k++) P[v * 3 + k] = b.readInt16LE(p.off + v * 8 + k * 2) * s;
  if (A.JOINTS_0 != null) { const a = at(A.JOINTS_0), w = at(A.WEIGHTS_0); for (let q = 0; q < n * 4; q++) { J[q] = b[a.off + q]; W[q] = b[w.off + q] / 255; } }
  if (A._PART != null) { const a = at(A._PART); for (let v = 0; v < n; v++) part[v] = b[a.off + v * (a.st || 4)]; }
  const ix = at(pr.indices), F = new Uint32Array(ix.n); for (let q = 0; q < ix.n; q++) F[q] = ix.ct === 5125 ? b.readUInt32LE(ix.off + q * 4) : b.readUInt16LE(ix.off + q * 2);
  const pv = X.pose && json.bufferViews[X.pose.bufferView], po = pv && bin + (pv.byteOffset || 0);
  const pose = pv ? (r, bone) => { const o = po + (r * X.pose.w + bone * 2) * 8, f = i => half(b.readUInt16LE(o + i * 2)), q = [f(0), f(1), f(2), f(3)], L = Math.hypot(...q); return [q[0] / L, q[1] / L, q[2] / L, q[3] / L, f(4), f(5), f(6)]; } : null;
  return { X, n, P, J, W, part, F, pose, tris: ix.n / 3, bytes: b.length };
}
/** the mesh at a row (the shader's own sum) → out (n × 3) */
export function skinRow(R, row, out = new Float64Array(R.n * 3)) {
  const B = []; for (let b = 0; b < R.X.bones; b++) B.push(R.pose(row, b));
  for (let v = 0; v < R.n; v++) {
    let x = 0, y = 0, z = 0; const px = R.P[v * 3], py = R.P[v * 3 + 1], pz = R.P[v * 3 + 2];
    for (let c = 0; c < 4; c++) { const w = R.W[v * 4 + c]; if (!w) continue; const [qx, qy, qz, qw, tx, ty, tz] = B[R.J[v * 4 + c]];
      const ax = qy * pz - qz * py + qw * px, ay = qz * px - qx * pz + qw * py, az = qx * py - qy * px + qw * pz;
      x += w * (px + 2 * (qy * az - qz * ay) + tx); y += w * (py + 2 * (qz * ax - qx * az) + ty); z += w * (pz + 2 * (qx * ay - qy * ax) + tz); }
    out[v * 3] = x; out[v * 3 + 1] = y; out[v * 3 + 2] = z;
  }
  return out;
}
/** the mesh's edges once each: [a, b, the length at rest] */
export function edgesOf(R) {
  const seen = new Set(), E = [];
  for (let f = 0; f < R.F.length; f += 3) for (let k = 0; k < 3; k++) { const a = R.F[f + k], b = R.F[f + (k + 1) % 3], key = a < b ? a * 1e6 + b : b * 1e6 + a; if (seen.has(key)) continue; seen.add(key);
    const L = Math.hypot(R.P[a * 3] - R.P[b * 3], R.P[a * 3 + 1] - R.P[b * 3 + 1], R.P[a * 3 + 2] - R.P[b * 3 + 2]); if (L > 0.004) E.push([a, b, L]); }
  return E;
}
/** another file's parts put on this one by the nearest vertex at rest (the BEFORE numbers: the old file knew no parts) */
export function partsFrom(R, S) {
  const cell = new Map(), key = (x, y, z) => `${Math.round(x * 50)},${Math.round(y * 50)},${Math.round(z * 50)}`;
  for (let v = 0; v < S.n; v++) { const k = key(S.P[v * 3], S.P[v * 3 + 1], S.P[v * 3 + 2]); (cell.get(k) || cell.set(k, []).get(k)).push(v); }
  R.part = new Uint8Array(R.n); R.X.parts = S.X.parts;
  for (let v = 0; v < R.n; v++) { let best = 1e9, at = -1; const cx = Math.round(R.P[v * 3] * 50), cy = Math.round(R.P[v * 3 + 1] * 50), cz = Math.round(R.P[v * 3 + 2] * 50);
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) for (const q of cell.get(`${cx + i},${cy + j},${cz + k}`) || []) { const d = (S.P[q * 3] - R.P[v * 3]) ** 2 + (S.P[q * 3 + 1] - R.P[v * 3 + 1]) ** 2 + (S.P[q * 3 + 2] - R.P[v * 3 + 2]) ** 2; if (d < best) { best = d; at = q; } }
    if (at >= 0) R.part[v] = S.part[at]; }
}
/** every row of every clip → { parts: { name: { edges, worst (the largest |stretch|), over2 (edges past 2 % in some frame) } }, soft: the free edges' worst, where } */
export function stretchOf(R) {
  const E = edgesOf(R), names = R.X.parts || [], out = new Float64Array(R.n * 3), worst = new Float64Array(E.length), grow = new Float64Array(E.length), clips = {};
  for (const [c, C] of Object.entries(R.X.clips)) { let cw = 0;
    for (let r = C.row; r < C.row + C.frames; r++) { skinRow(R, r, out);
      E.forEach(([a, b, L], i) => { const l = Math.hypot(out[a * 3] - out[b * 3], out[a * 3 + 1] - out[b * 3 + 1], out[a * 3 + 2] - out[b * 3 + 2]), d = Math.abs(l / L - 1); if (d > worst[i]) worst[i] = d; if (l - L > grow[i]) grow[i] = l - L; if (R.part[a] && R.part[a] === R.part[b] && d > cw) cw = d; }); }
    clips[c] = cw; }
  const parts = {}, soft = { edges: 0, worst: 0, over50: 0, grow: 0 };
  E.forEach(([a, b], i) => { const p = R.part[a] === R.part[b] ? R.part[a] : 0;
    if (!p) { soft.edges++; if (worst[i] > soft.worst) soft.worst = worst[i]; if (worst[i] > 0.5) soft.over50++; if (grow[i] > soft.grow) soft.grow = grow[i]; return; }
    const o = parts[names[p - 1]] || (parts[names[p - 1]] = { edges: 0, worst: 0, over2: 0 }); o.edges++; if (worst[i] > o.worst) o.worst = worst[i]; if (worst[i] > 0.02) o.over2++; });
  return { parts, soft, clips };
}
/** THE FOOT SLIDE of a walk (m/s): the ground points of each foot, frame to frame, against the ground moving back under the body at the clip's speed */
export function footSlide(R, clip = 'walk') {
  const C = R.X.clips[clip], names = R.X.parts || [], res = {};
  if (!C) return res;
  for (const f of ['footL', 'footR']) { const id = names.indexOf(f) + 1; if (!id) continue;
    let prev = null, worst = 0, down = 0, low = 1e9;
    for (let r = C.row; r <= C.row + C.frames; r++) { const o = skinRow(R, r), dt = C.len / C.frames; let sx = 0, sz = 0, k = 0, my = 1e9;
      for (let v = 0; v < R.n; v++) if (R.part[v] === id) my = Math.min(my, o[v * 3 + 1]);
      low = Math.min(low, my);
      if (prev && my < 0.02 && prev.my < 0.02) { for (let v = 0; v < R.n; v++) if (R.part[v] === id && o[v * 3 + 1] < 0.05 && prev.o[v * 3 + 1] < 0.05) { sx += o[v * 3] - prev.o[v * 3]; sz += o[v * 3 + 2] - prev.o[v * 3 + 2]; k++; } if (k) { down++; worst = Math.max(worst, Math.hypot(sx / k / dt, sz / k / dt + (C.speed || 0))); } }
      prev = { o, my }; }
    res[f] = { slide: worst, downFrames: down, of: C.frames, lowest: low }; }
  return res;
}
if (process.argv[1] && import.meta.url.endsWith('/' + process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  const R = readRig(process.argv[2]), pf = (process.argv.find(a => a.startsWith('--parts-from=')) || '').slice(13);
  if (pf) partsFrom(R, readRig(pf));
  const S = stretchOf(R), pc = x => `${(x * 100).toFixed(2)} %`;
  console.log(`${R.tris} tris · ${R.n} verts · ${R.X.bones} bones · ${R.X.rows} rows · ${(R.bytes / 1024).toFixed(0)} KB · muzzle ${JSON.stringify(R.X.muzzle)}`);
  console.log('clips', Object.entries(R.X.clips).map(([k, c]) => `${k} ${c.len}s${c.loop ? ' loop' : ''}${c.speed ? ` ${c.speed} m/s` : ''} (rigid worst ${pc(S.clips[k])})`).join(' · '));
  console.log('| part | edges | worst stretch | edges past 2 % |\n| --- | --- | --- | --- |'); for (const [k, o] of Object.entries(S.parts)) console.log(`| ${k} | ${o.edges} | ${pc(o.worst)} | ${o.over2} |`);
  console.log(`soft: ${S.soft.edges} edges, worst ${pc(S.soft.worst)}, ${S.soft.over50} past 50 %, the longest pull ${(S.soft.grow * 100).toFixed(1)} cm`); console.log('foot slide', JSON.stringify(footSlide(R)));
}
