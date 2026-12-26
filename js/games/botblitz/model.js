// BOT BLITZ — THE PACKED MODELS (docs/botblitz.md "THE HERO" · "THE MODELS"): assets/botblitz/models/ (scripts/build-botblitz-assets.py writes them, this reads
// exactly that): the hero bot = bot number one, MEGA BOT's seven parts (mega.js poses them), THE UFO + THE BRUTE in theirs (hunters.js does). The army is botmesh.js's. What a phone can't fetch it plays without. Their maths: mesh.js.
import * as THREE from 'three';
import { ADDITIVE } from './glsl.js';
import { celMaterial } from './botmesh.js';
import { modelUrl, HERO_URL } from './needs.js';

export { modelUrl, HERO_URL };
/** plain arrays (mesh.js) → a geometry: `k` = which of them, `index` = which corners */
export function geoOf(k, index = null) { const g = new THREE.BufferGeometry(); for (const [n, [a, size]] of Object.entries(k)) if (a) g.setAttribute(n, a.isBufferAttribute ? a : new THREE.BufferAttribute(a, size)); if (index) g.setIndex(new THREE.BufferAttribute(index, 1)); return g; }
const bodyOf = g => geoOf({ position: [g.position, 3], normal: [g.normal, 3], uv: [g.uv, 2], aPart: [g.aPart, 1] }, g.index), edgeOf = g => geoOf({ position: [g.edge, 3], aPart: [g.edgePart, 1] });
/** one of a model's pictures ({ type, bytes }), decoded off the page's thread */
export async function picture({ type, bytes }, colour) {
  const blob = new Blob([bytes], { type }); let img;
  try { img = await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); } catch { try { img = await createImageBitmap(blob); } catch { const url = URL.createObjectURL(blob); img = new Image(); img.src = url; try { await img.decode(); } finally { URL.revokeObjectURL(url); } } }
  const t = new THREE.Texture(img); t.flipY = false; t.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
/** which of a model's two pictures are colours (its skin · its lamps) */
export const COLOURS = Object.freeze({ megabot: [true, false] });
// THE STAND-INS (P4E — docs/botblitz.md "THE FIRST START"): every model is there from the first moment, in everything but its shape: its materials (so every shader is compiled before the first frame), one tiny
// triangle with the same data in a corner, a picture of one dot. `fill(g, pics)` hands over the real thing → { tex: its pictures, draw: [[geometry, material]], on() }: view.js#land puts them on the graphics
// chip one a frame, then calls on(). Until then — or for ever, on a phone that can't have the file — the game goes on without its picture, as it always did.
export const standIn = part => geoOf({ position: [new Float32Array([0, 0, 0, 0.1, 0, 0, 0, 0.1, 0]), 3], normal: [new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]), 3], uv: [new Float32Array(6), 2], aPart: [part ? new Float32Array(3) : null, 1] }, new Uint16Array([0, 1, 2]));
export const standEdge = part => geoOf({ position: [new Float32Array([0, 0, 0, 0, 0.1, 0, 0.1, 0, 0]), 3], aPart: [part ? new Float32Array(3) : null, 1] });
export const dot = (v, colour) => { const t = new THREE.DataTexture(new Uint8Array([v, v, v, 255]), 1, 1); t.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.needsUpdate = true; return t; };
/** is this file the model it should be? */
const same = (g, names) => !names || g.nodes.map(n => n.name).join() === names.join();
/** a model in PARTS, each on its own pivot (the file's nodes, in `names`' order): one geometry, a matrix a part → { M: [Matrix4], pivot, U, group, glow, tris, dispose } or null */
export function rigParts(S, names) {
  const map = dot(255, true), light = { value: dot(0, false) }, M = names.map(() => new THREE.Matrix4()), uPart = { value: M }, stand = standIn(true), standE = standEdge(true), mine = [stand, standE, map, light.value];
  const U = { uBend: S.uBend, uAhead: { value: 0 }, uRim: S.uRim, uRimK: S.uRimK, uGlowC: S.uGlowC, uKeyV: S.uKeyV, uWhite: { value: 0 }, uPart }, vs = v => `attribute float aPart; uniform mat4 uPart[${names.length}]; ${v}`, at = 'gl_Position = projectionMatrix * modelViewMatrix * uPart[int(aPart + 0.5)] * vec4(position, 1.0);';
  const body = new THREE.Mesh(stand, celMaterial(U, { parts: names.length, glowMap: light, map, side: THREE.DoubleSide }));
  const line = new THREE.Mesh(standE, new THREE.ShaderMaterial({ uniforms: { uInk: S.uInk, uPart }, vertexShader: vs(`void main() { ${at} }`), fragmentShader: 'uniform vec3 uInk; void main() { gl_FragColor = vec4(uInk, 1.0); }' }));
  const lit = new THREE.Mesh(stand, new THREE.ShaderMaterial({ uniforms: { tG: light, uGlowC: S.uGlowC, uWhite: U.uWhite, uPart }, side: THREE.DoubleSide, vertexShader: vs(`varying vec2 vUv; void main() { vUv = uv; ${at} }`), fragmentShader: 'uniform sampler2D tG; uniform vec3 uGlowC; uniform float uWhite; varying vec2 vUv; void main() { gl_FragColor = vec4(uGlowC * (smoothstep(0.3, 0.7, texture2D(tG, vUv).g) * 0.42 + uWhite * 0.5), 1.0); }' }));
  const group = new THREE.Group(), glow = new THREE.Group(), pivot = names.map(() => [0, 0, 0]);
  for (const m of [body, line, lit]) { m.frustumCulled = false; m.renderOrder = 5; }
  group.add(line, body); glow.add(lit); group.visible = glow.visible = false;
  const api = { M, pivot, U, group, glow, tris: 0,
    fill(g, [m, l]) {
      if (!same(g, names)) return null; const geo = bodyOf(g), edge = edgeOf(g); mine.push(geo, edge, m, l);
      return { tex: [m, l], draw: [[geo, body.material], [edge, line.material]], on() { body.geometry = lit.geometry = geo; line.geometry = edge; body.material.map = m; light.value = l; g.nodes.forEach((q, i) => { pivot[i] = q.at; }); api.tris = g.index.length / 3; } };
    },
    dispose() { for (const o of mine) o.dispose(); for (const o of [body, line, lit]) o.material.dispose(); } };
  return api;
}
/** THE HUNTERS (hunters.js): a model in parts, up to `n` of it at once, in its own colours — its lamps shine as they are painted, its outline is the zone's ink or its own `edge` (`neon` = how much of that line glows). `glass` = a part drawn see-through that lights up
 *  from inside (`lit`) · `bones` = a frame of plain bars on its parts, seen through a black body when lightning goes through it → [{ M, pivot, group, glow, show, white, lit, bones }] + fill, tris, dispose */
export function rigUnits(S, names, n, { rim, outline = 0.05, shine = 0.8, edge: pale = null, neon = 0, glass = -1, bones = null } = {}) {
  const map = dot(255, true), light = { value: dot(0, true) }, solid = standIn(true), pane = glass >= 0 ? standIn(true) : null, edge = standEdge(true), frame = bones ? barsOf(bones) : null, uRim = { value: new THREE.Vector3(...rim) }, L = [], mine = [map, light.value, solid, pane, edge, frame], on = { solid: [], pane: [], edge: [] }, pivot = names.map(() => [0, 0, 0]), skins = [];
  for (let i = 0; i < n; i++) {
    const M = names.map(() => new THREE.Matrix4()), uPart = { value: M }, uLit = { value: 0 }, uB = { value: 0 }, uWhite = { value: 0 }, U = { uBend: S.uBend, uAhead: { value: 0 }, uRim, uRimK: S.uRimK, uGlowC: S.uGlowC, uKeyV: S.uKeyV, uWhite, uPart };
    const head = `attribute float aPart; uniform mat4 uPart[${names.length}];`, at = 'gl_Position = projectionMatrix * modelViewMatrix * uPart[int(aPart + 0.5)] * vec4(position, 1.0);', plain = `${head} void main() { ${at} }`, group = new THREE.Group(), glow = new THREE.Group();
    const add = (to, geo, m, order) => { const o = new THREE.Mesh(geo, m); o.frustumCulled = false; o.renderOrder = order; to.add(o); for (const [k, q] of [['solid', solid], ['pane', pane], ['edge', edge]]) if (geo === q) on[k].push(o); return o; };
    const ink = pale ? { value: new THREE.Vector3(...pale) } : S.uInk, flat = (c, k) => new THREE.ShaderMaterial({ uniforms: { uInk: c }, vertexShader: plain, fragmentShader: `uniform vec3 uInk; void main() { gl_FragColor = vec4(uInk * ${k.toFixed(2)}, 1.0); }` });
    add(group, edge, flat(ink, 1), 5); if (neon) add(glow, edge, flat(ink, neon), 5);
    const body = add(group, solid, celMaterial(U, { parts: names.length, glowMap: light, own: true, shine, map, side: THREE.DoubleSide }), 5);
    add(glow, solid, new THREE.ShaderMaterial({ uniforms: { tG: light, uWhite, uPart }, side: THREE.DoubleSide, vertexShader: `${head} varying vec2 vUv; void main() { vUv = uv; ${at} }`, fragmentShader: 'uniform sampler2D tG; uniform float uWhite; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(tG, vUv).rgb * 0.7 + uWhite * 0.3, 1.0); }' }), 5);
    if (pane) for (const [to, k] of [[group, 1], [glow, 0.55]]) add(to, pane, new THREE.ShaderMaterial({ uniforms: { uPart, uLit, uTime: S.uTime }, ...ADDITIVE, side: THREE.DoubleSide, vertexShader: `${head} varying vec3 vP; void main() { vP = position; ${at} }`, fragmentShader: `precision highp float; uniform float uLit, uTime; varying vec3 vP; void main() { float s = 0.5 + 0.5 * sin(vP.y * 16.0 - uTime * 6.0), a = mix(0.17, 0.3 + 0.1 * s, uLit); vec3 c = mix(vec3(0.1, 0.8, 0.25), vec3(0.45, 1.0, 0.55), uLit); gl_FragColor = vec4(c * a * ${k === 1 ? '1.0' : '(0.15 + 0.55 * uLit)'}, a * ${k === 1 ? '0.6' : '0.0'}); }` }), 5.3);
    const dark = frame && add(group, solid, new THREE.ShaderMaterial({ uniforms: { uPart, uB }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: plain, fragmentShader: 'uniform float uB; void main() { gl_FragColor = vec4(0.01, 0.06, 0.16, 0.86 * uB); }' }), 5.4), bars = frame && [group, glow].map(to => add(to, frame, new THREE.ShaderMaterial({ uniforms: { uPart, uB }, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, vertexShader: plain, fragmentShader: 'uniform float uB; void main() { gl_FragColor = vec4(0.72, 0.97, 1.0, uB); }' }), 5.5));
    if (dark) { dark.visible = false; for (const b of bars) b.visible = false; } group.visible = glow.visible = false; skins.push(body.material);
    L.push({ M, pivot, group, glow, show(on) { group.visible = glow.visible = on; }, white(v) { uWhite.value = v; }, lit(v) { uLit.value = v; }, bones(v) { if (!dark) return; uB.value = Math.min(1, v); dark.visible = v > 0.02; for (const b of bars) b.visible = v > 0.02; } });
  }
  L.tris = 0; L.dispose = () => { for (const o of mine) if (o) o.dispose(); for (const u of L) for (const q of [u.group, u.glow]) for (const o of q.children) o.material.dispose(); };
  L.fill = (g, [m, l]) => {
    if (!same(g, names)) return null; const all = bodyOf(g), A = all.attributes, of = I => { const o = new THREE.BufferGeometry(); for (const k of Object.keys(A)) o.setAttribute(k, A[k]); o.setIndex(new THREE.BufferAttribute(I, 1)); return o; }, real = { solid: g.solid ? of(g.solid) : all, pane: g.pane ? of(g.pane) : null, edge: edgeOf(g) }; mine.push(all, real.solid, real.pane, real.edge, m, l);
    return { tex: [m, l], draw: Object.keys(real).filter(k => real[k] && on[k].length).map(k => [real[k], on[k][0].material]), on() { for (const k of Object.keys(on)) for (const o of on[k]) o.geometry = real[k]; for (const s of skins) s.map = m; light.value = l; g.nodes.forEach((q, i) => { pivot[i] = q.at; }); L.tris = g.index.length / 3; } };
  };
  return L;
}
/** flat bars [part, wide, tall, x, y] → one geometry */
function barsOf(bones) {
  const P = [], W = []; for (const [k, w, h, x, y] of bones) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { P.push(x + a * w / 2, y + b * h / 2, 0); W.push(k); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aPart', new THREE.Float32BufferAttribute(W, 1)); return g;
}
/** a model drawn up to `n` times: [{ group, glow, show, place, white }] — its lamps shine in their own colours; `rim` = the edge light's. + fill, tris, dispose */
export function rigModel(S, n, { rim, outline = 0.05, shine = 0.8, edge: pale = null, paint = '' }) {
  const map = dot(255, true), light = { value: dot(0, true) }, stand = standIn(false), standE = standEdge(false), uRim = { value: new THREE.Vector3(...rim) }, L = [], mine = [map, light.value, stand, standE], all = [];
  for (let i = 0; i < n; i++) {
    const U = { uBend: S.uBend, uAhead: { value: 0 }, uRim, uRimK: S.uRimK, uGlowC: S.uGlowC, uKeyV: S.uKeyV, uWhite: { value: 0 } };
    const body = new THREE.Mesh(stand, celMaterial(U, { glowMap: light, own: true, shine, paint, map, side: THREE.DoubleSide }));
    const line = new THREE.Mesh(standE, new THREE.ShaderMaterial({ uniforms: { uInk: pale ? { value: new THREE.Vector3(...pale) } : S.uInk }, vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uInk; void main() { gl_FragColor = vec4(uInk, 1.0); }' }));
    const lit = new THREE.Mesh(stand, new THREE.ShaderMaterial({ uniforms: { tG: light }, side: THREE.DoubleSide, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform sampler2D tG; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(tG, vUv).rgb * 0.75, 1.0); }' }));
    const group = new THREE.Group(), glow = new THREE.Group();
    for (const m of [body, line, lit]) { m.frustumCulled = false; m.renderOrder = 5; }
    group.add(line, body); glow.add(lit); group.visible = glow.visible = false; all.push([body, line, lit]);
    L.push({ group, glow, used: false,
      show(on) { group.visible = glow.visible = on; }, white(v) { U.uWhite.value = v; },
      place(x, y, f, turn, size, roll = 0, pitch = 0) { const d = f > 0 ? f * f * S.uBend.value : 0; for (const o of [group, glow]) { o.position.set(x, y - d, -f); o.rotation.set(pitch, turn, roll); o.scale.setScalar(size); } } });
  }
  L.tris = 0;
  L.dispose = () => { for (const o of mine) o.dispose(); for (const q of all) for (const o of q) o.material.dispose(); };
  L.fill = (g, [m, l]) => { const geo = bodyOf(g), edge = edgeOf(g); mine.push(geo, edge, m, l); return { tex: [m, l], draw: [[geo, all[0][0].material], [edge, all[0][1].material]], on() { for (const [body, line, lit] of all) { body.geometry = lit.geometry = geo; line.geometry = edge; body.material.map = m; } light.value = l; L.tris = g.index.length / 3; } }; };
  return L;
}
