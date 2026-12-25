// BOT BLITZ — THE PACKED MODELS (docs/botblitz.md "THE HERO" · "THE MODELS"): assets/botblitz/models/ (scripts/build-botblitz-assets.py writes them, this reads
// exactly that): the hero bot = bot number one, the supply pod, MEGA BOT's seven parts (mega.js poses them), THE UFO + THE BRUTE in theirs (hunters.js does). The army is botmesh.js's. What a phone can't fetch it plays without.
import * as THREE from 'three';
import { hull, ADDITIVE } from './glsl.js';
import { celMaterial } from './botmesh.js';

export const HERO_REV = 1;
export const modelUrl = f => new URL(`../../../assets/botblitz/models/${f}.glb?v=${HERO_REV}`, import.meta.url).href;
export const HERO_URL = modelUrl('hero-bot');
const T = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, N = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

/** the file's bytes → { geo, images: [Blob], nodes: [{ name, at }] } — its parts merged into one geometry (they share one material); `aPart` = which node a vertex is of */
export function readGlb(buf) {
  const d = new DataView(buf);
  if (d.getUint32(0, true) !== 0x46546c67) throw new Error('not a glb');
  const jl = d.getUint32(12, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jl))), at = 28 + jl;
  const read = i => {
    const a = J.accessors[i], v = J.bufferViews[a.bufferView], A = T[a.componentType], n = N[a.type], st = (v.byteStride || n * A.BYTES_PER_ELEMENT) / A.BYTES_PER_ELEMENT, src = new A(buf, at + (v.byteOffset || 0) + (a.byteOffset || 0), (a.count - 1) * st + n);
    const k = a.normalized ? 1 / (A === Int8Array ? 127 : A === Uint8Array ? 255 : A === Int16Array ? 32767 : 65535) : 1, out = new Float32Array(a.count * n);
    for (let c = 0; c < a.count; c++) for (let e = 0; e < n; e++) out[c * n + e] = Math.max(-1e9, src[c * st + e] * k);
    return out;
  };
  const P = [], Q = [], U = [], I = [], W = [], nodes = []; let base = 0;
  for (const nd of J.nodes) {
    if (nd.mesh == null) continue;
    const s = (nd.scale && nd.scale[0]) || 1; nodes.push({ name: nd.name, at: nd.translation || [0, 0, 0] });
    for (const p of J.meshes[nd.mesh].primitives) {
      const pos = read(p.attributes.POSITION), nor = read(p.attributes.NORMAL), uv = read(p.attributes.TEXCOORD_0), idx = read(p.indices);
      for (const v of pos) P.push(v * s); for (const v of nor) Q.push(v); for (const v of uv) U.push(v); for (const v of idx) I.push(v + base);
      for (let i = 0; i < pos.length / 3; i++) W.push(nodes.length - 1);
      base += pos.length / 3;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(Q, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setIndex(I);
  if (nodes.some(n => n.at.some(v => v))) geo.setAttribute('aPart', new THREE.Float32BufferAttribute(W, 1));
  const images = J.images.map(m => { const v = J.bufferViews[m.bufferView]; return new Blob([new Uint8Array(buf, at + (v.byteOffset || 0), v.byteLength)], { type: m.mimeType }); });
  return { geo, images, nodes };
}
export const picture = async (blob, colour) => {
  const url = URL.createObjectURL(blob), img = new Image(); img.src = url;
  try { await img.decode(); } finally { URL.revokeObjectURL(url); }
  const t = new THREE.Texture(img); t.flipY = false; t.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; t.needsUpdate = true;
  return t;
};
/** a model in PARTS, each on its own pivot (the file's nodes, in `names`' order): one geometry, a matrix a part → { M: [Matrix4], pivot, U, group, glow, tris, dispose } or null */
export async function loadParts(file, S, names, outline) {
  let g;
  try { const r = await fetch(modelUrl(file)); if (!r.ok) return null; g = readGlb(await r.arrayBuffer()); } catch { return null; }
  if (g.nodes.map(n => n.name).join() !== names.join()) return null;
  const [map, light] = await Promise.all([picture(g.images[0], true), picture(g.images[1], false)]), M = names.map(() => new THREE.Matrix4()), uPart = { value: M };
  const U = { uBend: S.uBend, uAhead: { value: 0 }, uRim: S.uRim, uRimK: S.uRimK, uGlowC: S.uGlowC, uKeyV: S.uKeyV, uWhite: { value: 0 }, uPart }, vs = v => `attribute float aPart; uniform mat4 uPart[${names.length}]; ${v}`, at = 'gl_Position = projectionMatrix * modelViewMatrix * uPart[int(aPart + 0.5)] * vec4(position, 1.0);';
  const edge = hull(g.geo, outline), flat = g.geo.toNonIndexed(); edge.setAttribute('aPart', flat.attributes.aPart);
  const body = new THREE.Mesh(g.geo, celMaterial(U, { parts: names.length, glowMap: light, map, side: THREE.DoubleSide }));
  const line = new THREE.Mesh(edge, new THREE.ShaderMaterial({ uniforms: { uInk: S.uInk, uPart }, vertexShader: vs(`void main() { ${at} }`), fragmentShader: 'uniform vec3 uInk; void main() { gl_FragColor = vec4(uInk, 1.0); }' }));
  const lit = new THREE.Mesh(g.geo, new THREE.ShaderMaterial({ uniforms: { tG: { value: light }, uGlowC: S.uGlowC, uWhite: U.uWhite, uPart }, side: THREE.DoubleSide, vertexShader: vs(`varying vec2 vUv; void main() { vUv = uv; ${at} }`), fragmentShader: 'uniform sampler2D tG; uniform vec3 uGlowC; uniform float uWhite; varying vec2 vUv; void main() { gl_FragColor = vec4(uGlowC * (smoothstep(0.3, 0.7, texture2D(tG, vUv).g) * 0.42 + uWhite * 0.5), 1.0); }' }));
  const group = new THREE.Group(), glow = new THREE.Group();
  for (const m of [body, line, lit]) { m.frustumCulled = false; m.renderOrder = 5; }
  group.add(line, body); glow.add(lit); group.visible = glow.visible = false;
  return { M, pivot: g.nodes.map(n => n.at), U, group, glow, tris: g.geo.index.count / 3, dispose() { g.geo.dispose(); edge.dispose(); map.dispose(); light.dispose(); } };
}
/** THE HUNTERS (hunters.js): a model in parts, up to `n` of it at once, in its own colours — its lamps shine as they are painted, its outline is the zone's ink or its own `edge` (`neon` = how much of that line glows). `glass` = a part drawn see-through that lights up
 *  from inside (`lit`) · `bones` = a frame of plain bars on its parts, seen through a black body when lightning goes through it → [{ M, pivot, group, glow, show, white, lit, bones }] or null */
export async function loadUnits(file, S, names, n, { rim, outline = 0.05, shine = 0.8, edge: pale = null, neon = 0, glass = -1, bones = null } = {}) {
  let g;
  try { const r = await fetch(modelUrl(file)); if (!r.ok) return null; g = readGlb(await r.arrayBuffer()); } catch { return null; }
  if (g.nodes.map(q => q.name).join() !== names.join()) return null;
  const [map, light] = await Promise.all([picture(g.images[0], true), picture(g.images[1], true)]), P = g.geo.attributes.aPart, all = Array.from(g.geo.index.array), some = on => { const o = new THREE.BufferGeometry(), I = []; for (const k of Object.keys(g.geo.attributes)) o.setAttribute(k, g.geo.attributes[k]); for (let i = 0; i < all.length; i += 3) if ((P.getX(all[i]) === glass) === on) I.push(all[i], all[i + 1], all[i + 2]); o.setIndex(I); return o; };
  const solid = some(false), pane = glass >= 0 ? some(true) : null, edge = hull(solid, outline); edge.setAttribute('aPart', solid.toNonIndexed().attributes.aPart); const frame = bones ? barsOf(bones) : null, uRim = { value: new THREE.Vector3(...rim) }, L = [], geos = [g.geo, solid, pane, edge, frame];
  for (let i = 0; i < n; i++) {
    const M = names.map(() => new THREE.Matrix4()), uPart = { value: M }, uLit = { value: 0 }, uB = { value: 0 }, uWhite = { value: 0 }, U = { uBend: S.uBend, uAhead: { value: 0 }, uRim, uRimK: S.uRimK, uGlowC: S.uGlowC, uKeyV: S.uKeyV, uWhite, uPart };
    const head = `attribute float aPart; uniform mat4 uPart[${names.length}];`, at = 'gl_Position = projectionMatrix * modelViewMatrix * uPart[int(aPart + 0.5)] * vec4(position, 1.0);', plain = `${head} void main() { ${at} }`, group = new THREE.Group(), glow = new THREE.Group();
    const add = (to, geo, m, order) => { const o = new THREE.Mesh(geo, m); o.frustumCulled = false; o.renderOrder = order; to.add(o); return o; };
    const ink = pale ? { value: new THREE.Vector3(...pale) } : S.uInk, flat = (c, k) => new THREE.ShaderMaterial({ uniforms: { uInk: c }, vertexShader: plain, fragmentShader: `uniform vec3 uInk; void main() { gl_FragColor = vec4(uInk * ${k.toFixed(2)}, 1.0); }` });
    add(group, edge, flat(ink, 1), 5); if (neon) add(glow, edge, flat(ink, neon), 5);
    const body = add(group, solid, celMaterial(U, { parts: names.length, glowMap: light, own: true, shine, map, side: THREE.DoubleSide }), 5);
    add(glow, solid, new THREE.ShaderMaterial({ uniforms: { tG: { value: light }, uWhite, uPart }, side: THREE.DoubleSide, vertexShader: `${head} varying vec2 vUv; void main() { vUv = uv; ${at} }`, fragmentShader: 'uniform sampler2D tG; uniform float uWhite; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(tG, vUv).rgb * 0.7 + uWhite * 0.3, 1.0); }' }), 5);
    if (pane) for (const [to, k] of [[group, 1], [glow, 0.55]]) add(to, pane, new THREE.ShaderMaterial({ uniforms: { uPart, uLit, uTime: S.uTime }, ...ADDITIVE, side: THREE.DoubleSide, vertexShader: `${head} varying vec3 vP; void main() { vP = position; ${at} }`, fragmentShader: `precision highp float; uniform float uLit, uTime; varying vec3 vP; void main() { float s = 0.5 + 0.5 * sin(vP.y * 16.0 - uTime * 6.0), a = mix(0.17, 0.3 + 0.1 * s, uLit); vec3 c = mix(vec3(0.1, 0.8, 0.25), vec3(0.45, 1.0, 0.55), uLit); gl_FragColor = vec4(c * a * ${k === 1 ? '1.0' : '(0.15 + 0.55 * uLit)'}, a * ${k === 1 ? '0.6' : '0.0'}); }` }), 5.3);
    const dark = frame && add(group, solid, new THREE.ShaderMaterial({ uniforms: { uPart, uB }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: plain, fragmentShader: 'uniform float uB; void main() { gl_FragColor = vec4(0.01, 0.06, 0.16, 0.86 * uB); }' }), 5.4), bars = frame && [group, glow].map(to => add(to, frame, new THREE.ShaderMaterial({ uniforms: { uPart, uB }, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, vertexShader: plain, fragmentShader: 'uniform float uB; void main() { gl_FragColor = vec4(0.72, 0.97, 1.0, uB); }' }), 5.5));
    if (dark) { dark.visible = false; for (const b of bars) b.visible = false; } group.visible = glow.visible = false; void body;
    L.push({ M, pivot: g.nodes.map(q => q.at), group, glow, show(on) { group.visible = glow.visible = on; }, white(v) { uWhite.value = v; }, lit(v) { uLit.value = v; }, bones(v) { if (!dark) return; uB.value = Math.min(1, v); dark.visible = v > 0.02; for (const b of bars) b.visible = v > 0.02; } });
  }
  L.tris = g.geo.index.count / 3; L.dispose = () => { for (const o of geos) if (o) o.dispose(); map.dispose(); light.dispose(); };
  return L;
}
/** flat bars [part, wide, tall, x, y] → one geometry */
function barsOf(bones) {
  const P = [], W = []; for (const [k, w, h, x, y] of bones) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { P.push(x + a * w / 2, y + b * h / 2, 0); W.push(k); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aPart', new THREE.Float32BufferAttribute(W, 1)); return g;
}
/** a model drawn up to `n` times: [{ group, glow, show, place, white }] — its lamps shine in their own colours; `rim` = the edge light's. null = not to be had */
export async function loadModel(file, S, n, { rim, outline = 0.05, shine = 0.8, edge: pale = null, paint = '' }) {
  let g;
  try { const r = await fetch(modelUrl(file)); if (!r.ok) return null; g = readGlb(await r.arrayBuffer()); } catch { return null; }
  const [map, light] = await Promise.all([picture(g.images[0], true), picture(g.images[1], true)]), edge = hull(g.geo, outline), uRim = { value: new THREE.Vector3(...rim) }, L = [];
  for (let i = 0; i < n; i++) {
    const U = { uBend: S.uBend, uAhead: { value: 0 }, uRim, uRimK: S.uRimK, uGlowC: S.uGlowC, uKeyV: S.uKeyV, uWhite: { value: 0 } };
    const body = new THREE.Mesh(g.geo, celMaterial(U, { glowMap: light, own: true, shine, paint, map, side: THREE.DoubleSide }));
    const line = new THREE.Mesh(edge, new THREE.ShaderMaterial({ uniforms: { uInk: pale ? { value: new THREE.Vector3(...pale) } : S.uInk }, vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uInk; void main() { gl_FragColor = vec4(uInk, 1.0); }' }));
    const lit = new THREE.Mesh(g.geo, new THREE.ShaderMaterial({ uniforms: { tG: { value: light } }, side: THREE.DoubleSide, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform sampler2D tG; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(tG, vUv).rgb * 0.75, 1.0); }' }));
    const group = new THREE.Group(), glow = new THREE.Group();
    for (const m of [body, line, lit]) { m.frustumCulled = false; m.renderOrder = 5; }
    group.add(line, body); glow.add(lit); group.visible = glow.visible = false;
    L.push({ group, glow, used: false,
      show(on) { group.visible = glow.visible = on; }, white(v) { U.uWhite.value = v; },
      place(x, y, f, turn, size, roll = 0, pitch = 0) { const d = f > 0 ? f * f * S.uBend.value : 0; for (const o of [group, glow]) { o.position.set(x, y - d, -f); o.rotation.set(pitch, turn, roll); o.scale.setScalar(size); } } });
  }
  L.tris = g.geo.index.count / 3;
  L.dispose = () => { g.geo.dispose(); edge.dispose(); map.dispose(); light.dispose(); };
  return L;
}
