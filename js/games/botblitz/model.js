// BOT BLITZ — THE HERO BOT (P1 — docs/botblitz.md "THE HERO"): the packed model (assets/botblitz/models/hero-bot.glb — scripts/build-botblitz-assets.py writes
// it, this reads exactly that) — the opening pose, close to the camera; the army is botmesh.js's. A phone that can't fetch it shows the army alone.
import * as THREE from 'three';
import { hull } from './glsl.js';
import { celMaterial } from './botmesh.js';

export const HERO_REV = 1;
export const HERO_URL = new URL(`../../../assets/botblitz/models/hero-bot.glb?v=${HERO_REV}`, import.meta.url).href;
const T = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, N = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

/** the file's bytes → { geo, images: [Blob] } — its four parts merged into one geometry (they share one material) */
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
  const P = [], Q = [], U = [], I = []; let base = 0;
  for (const nd of J.nodes) {
    if (nd.mesh == null) continue;
    const s = (nd.scale && nd.scale[0]) || 1;
    for (const p of J.meshes[nd.mesh].primitives) {
      const pos = read(p.attributes.POSITION), nor = read(p.attributes.NORMAL), uv = read(p.attributes.TEXCOORD_0), idx = read(p.indices);
      for (const v of pos) P.push(v * s); for (const v of nor) Q.push(v); for (const v of uv) U.push(v); for (const v of idx) I.push(v + base);
      base += pos.length / 3;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(Q, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setIndex(I);
  const images = J.images.map(m => { const v = J.bufferViews[m.bufferView]; return new Blob([new Uint8Array(buf, at + (v.byteOffset || 0), v.byteLength)], { type: m.mimeType }); });
  return { geo, images };
}
const picture = async (blob, colour) => {
  const url = URL.createObjectURL(blob), img = new Image(); img.src = url;
  try { await img.decode(); } finally { URL.revokeObjectURL(url); }
  const t = new THREE.Texture(img); t.flipY = false; t.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; t.needsUpdate = true;
  return t;
};
/** the hero: { group, glow, place(x, y, f, turn, size, bob) } — or null when it can't be had */
export async function loadHero(S) {
  let g;
  try { const r = await fetch(HERO_URL); if (!r.ok) return null; g = readGlb(await r.arrayBuffer()); } catch { return null; }
  const [map, light] = await Promise.all([picture(g.images[0], true), picture(g.images[1], false)]);
  const U = { uBend: S.uBend, uAhead: { value: 0 }, uRim: S.uRim, uRimK: S.uRimK, uGlowC: S.uGlowC, uKeyV: S.uKeyV, uWhite: { value: 0 } };
  const body = new THREE.Mesh(g.geo, celMaterial(U, { glowMap: light, map, side: THREE.DoubleSide }));
  const line = new THREE.Mesh(hull(g.geo, 0.011), new THREE.ShaderMaterial({ uniforms: { uInk: S.uInk }, vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uInk; void main() { gl_FragColor = vec4(uInk, 1.0); }' }));
  const lit = new THREE.Mesh(g.geo, new THREE.ShaderMaterial({ uniforms: { tG: { value: light }, uGlowC: S.uGlowC }, side: THREE.DoubleSide, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform sampler2D tG; uniform vec3 uGlowC; varying vec2 vUv; void main() { gl_FragColor = vec4(uGlowC * smoothstep(0.3, 0.7, texture2D(tG, vUv).g) * 0.42, 1.0); }' }));
  const group = new THREE.Group(), glow = new THREE.Group();
  for (const m of [body, line, lit]) { m.frustumCulled = false; m.renderOrder = 4; }
  group.add(line, body); glow.add(lit); group.visible = glow.visible = false;
  return {
    group, glow, tris: g.geo.index.count / 3,
    show(on) { group.visible = glow.visible = on; },
    place(x, y, f, turn, size, roll) { for (const o of [group, glow]) { o.position.set(x, y, -f); o.rotation.set(0, turn, roll); o.scale.setScalar(size); } },
    dispose() { g.geo.dispose(); map.dispose(); light.dispose(); },
  };
}
