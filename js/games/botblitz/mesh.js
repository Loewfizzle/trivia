// BOT BLITZ — THE MODELS' MATHS (P4E — docs/botblitz.md "THE FIRST START"): a packed model's bytes → plain arrays: its corners, its outline, the parts that are drawn on their own. No three.js in here: a worker
// does it off the page's own thread (mesh-worker.js), so a model that lands in the middle of a run costs no frame. The same numbers model.js always made.
const T = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, N = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

/** the file's bytes → { position, normal, uv, aPart (which node a corner is of; null = one part), index, images: [{ type, bytes }], nodes: [{ name, at }] } — its parts merged into one (they share one material) */
export function readGlb(buf) {
  const d = new DataView(buf);
  if (d.getUint32(0, true) !== 0x46546c67) throw new Error('not a glb');
  const jl = d.getUint32(12, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jl))), at = 28 + jl, L = [], nodes = []; let n = 0, ni = 0;
  for (const nd of J.nodes) { if (nd.mesh == null) continue; nodes.push({ name: nd.name, at: nd.translation || [0, 0, 0] }); for (const p of J.meshes[nd.mesh].primitives) { const c = J.accessors[p.attributes.POSITION].count, i = J.accessors[p.indices].count; L.push({ p, k: nodes.length - 1, s: (nd.scale && nd.scale[0]) || 1, n, ni }); n += c; ni += i; } }
  /** one accessor's numbers into `out` from `o` on (`s` = the node's own size, `add` = where its corners start) */
  const read = (i, out, o, s = 1, add = 0) => {
    const a = J.accessors[i], v = J.bufferViews[a.bufferView], A = T[a.componentType], e = N[a.type], st = (v.byteStride || e * A.BYTES_PER_ELEMENT) / A.BYTES_PER_ELEMENT, src = new A(buf, at + (v.byteOffset || 0) + (a.byteOffset || 0), (a.count - 1) * st + e);
    const k = a.normalized ? 1 / (A === Int8Array ? 127 : A === Uint8Array ? 255 : A === Int16Array ? 32767 : 65535) : 1, f = Math.fround;
    for (let c = 0; c < a.count; c++) for (let q = 0; q < e; q++) out[o + c * e + q] = s === 1 ? src[c * st + q] * k + add : f(src[c * st + q] * k) * s;
  };
  const position = new Float32Array(n * 3), normal = new Float32Array(n * 3), uv = new Float32Array(n * 2), index = new (n > 65535 ? Uint32Array : Uint16Array)(ni), parts = nodes.some(q => q.at.some(v => v)) ? new Float32Array(n) : null;
  for (const { p, k, s, n: o, ni: oi } of L) { read(p.attributes.POSITION, position, o * 3, s); read(p.attributes.NORMAL, normal, o * 3); read(p.attributes.TEXCOORD_0, uv, o * 2); read(p.indices, index, oi, 1, o); if (parts) parts.fill(k, o, o + J.accessors[p.attributes.POSITION].count); }
  return { position, normal, uv, aPart: parts, index, nodes, images: (J.images || []).map(m => { const v = J.bufferViews[m.bufferView]; return { type: m.mimeType, bytes: new Uint8Array(buf.slice(at + (v.byteOffset || 0), at + (v.byteOffset || 0) + v.byteLength)) }; }) };
}

/** THE OUTLINE: every triangle again, turned inside out + `w` further out along the corners' common direction → its corners (three a triangle) */
export function hullOf({ position: P, normal: Q, index: I }, w) {
  const n = I ? I.length : P.length / 3, of = I ? i => I[i] : i => i, M = P.length / 3, id = new Int32Array(M).fill(-1), size = 1 << Math.ceil(Math.log2(M * 2 + 2)), slot = new Int32Array(size).fill(-1), K = new Int32Array(M * 3), used = new Uint8Array(M);
  for (let i = 0; i < n; i++) used[of(i)] = 1;
  // (corners at the same place, to a 20,000th, are one corner)
  for (let v = 0; v < M; v++) {
    if (!used[v]) continue; const x = K[v * 3] = Math.round(P[v * 3] * 2e4), y = K[v * 3 + 1] = Math.round(P[v * 3 + 1] * 2e4), z = K[v * 3 + 2] = Math.round(P[v * 3 + 2] * 2e4); let q = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & (size - 1);
    for (;;) { const o = slot[q]; if (o < 0) { slot[q] = v; id[v] = v; break; } if (K[o * 3] === x && K[o * 3 + 1] === y && K[o * 3 + 2] === z) { id[v] = o; break; } q = (q + 1) & (size - 1); }
  }
  const S = new Float64Array(M * 3); for (let i = 0; i < n; i++) { const v = of(i), o = id[v] * 3; S[o] += Q[v * 3]; S[o + 1] += Q[v * 3 + 1]; S[o + 2] += Q[v * 3 + 2]; }
  for (let v = 0; v < M; v++) if (id[v] === v) { const o = v * 3, l = 1 / (Math.sqrt(S[o] * S[o] + S[o + 1] * S[o + 1] + S[o + 2] * S[o + 2]) || 1); S[o] *= l; S[o + 1] *= l; S[o + 2] *= l; }
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const v = of(i) * 3, o = id[of(i)] * 3, r = i % 3, j = (i - r + 2 - r) * 3; out[j] = P[v] + S[o] * w; out[j + 1] = P[v + 1] + S[o + 1] * w; out[j + 2] = P[v + 2] + S[o + 2] * w; }
  return out;
}
/** the corners of one part alone (`on`), or of all the others */
const part = (g, k, on) => { const I = g.index, out = new I.constructor(I.length); let n = 0; for (let i = 0; i < I.length; i += 3) if ((g.aPart[I[i]] === k) === on) { out[n++] = I[i]; out[n++] = I[i + 1]; out[n++] = I[i + 2]; } return out.slice(0, n); };

/** WHAT EACH MODEL IS MADE OF: its outline's width · `glass` = the part drawn see-through (its outline leaves it out) · `one` = a part that is also shown alone, with its own outline */
export const COOK = Object.freeze({ mothership: { outline: 0.035 }, megabot: { outline: 0.03 }, ufo: { outline: 0.115, glass: 5 }, brute: { outline: 0.07 }, boss: { outline: 0.14, one: 1 }, giant: { outline: 0.019 } });
/** a model's bytes → all its arrays: { position, normal, uv, aPart, index, nodes, images, solid + pane (indices, `glass`), edge, edgePart, one + edgeOne (indices, `one`) } */
export function cook(name, buf) {
  const o = COOK[name], g = readGlb(buf), body = o.glass != null ? { ...g, index: part(g, o.glass, false) } : g, edge = hullOf(body, o.outline);
  if (o.glass != null) { g.solid = body.index; g.pane = part(g, o.glass, true); }
  // (the outline is every triangle by itself: a corner's part is that of the corner it came from — a triangle is all of one part)
  if (g.aPart) { g.edgePart = new Float32Array(body.index.length); for (let i = 0; i < body.index.length; i++) g.edgePart[i] = g.aPart[body.index[i]]; }
  if (o.one != null) { g.one = part(g, o.one, true); const L = []; for (let i = 0; i < g.edgePart.length; i++) if (g.edgePart[i] === o.one) L.push(i); g.edgeOne = Uint16Array.from(L); if (g.edgePart.length > 65535) g.edgeOne = Uint32Array.from(L); }
  g.edge = edge; return g;
}
/** what of it can be handed over without a copy */
export const partsOf = g => [...new Set(Object.values(g).filter(v => ArrayBuffer.isView(v)).map(v => v.buffer)), ...g.images.map(m => m.bytes.buffer)];

/** THE BOSS's bare head (his claws gone, his chin up by `a`): his real outermost corners round his own middle, 24 ways → [[up, towards you]] */
export function rimOf(g, a, mid) {
  const c = Math.cos(a), s = Math.sin(a), best = new Float32Array(24).fill(-99), rim = [], P = g.position;
  for (let i = 0; i < g.aPart.length; i++) { const q = g.aPart[i]; if (q === 1 || q === 2) continue; const v = P[i * 3 + 1] + g.nodes[q].at[1] - mid, w = P[i * 3 + 2] + g.nodes[q].at[2], y = v * c - w * s, z = v * s + w * c; for (let k = 0; k < 24; k++) { const d = y * Math.cos(k * 0.2618) + z * Math.sin(k * 0.2618); if (d > best[k]) { best[k] = d; rim[k] = [y, z]; } } }
  return rim;
}
