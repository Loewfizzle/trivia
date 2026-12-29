// SIDEWAYS — THE CAR (docs/sideways.md "THE NEW CAR", U2: car-e.glb) + the placeholder box. Its pop-up headlights are cut from "80s Car" by
// Nick Ladd (CC BY 3.0 — assets/sideways/models/CREDITS.md; the lab's panel carries the credit).
import * as THREE from 'three';
import { LIGHT_GLSL } from './light.js';

/** the box car's own units → metres (the lamp's, the sign's + the box's: car-e.glb is in metres) */
export const CAR_SCALE = 3.6;
export function reader(buf) {
  const dv = new DataView(buf);
  if (dv.getUint32(0, true) !== 0x46546c67) throw new Error('not a GLB');
  const jl = dv.getUint32(12, true), json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jl))), bin = 20 + jl + 8;
  const N = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
  const acc = i => {
    const a = json.accessors[i], bv = json.bufferViews[a.bufferView], n = N[a.type], at = bin + (bv.byteOffset || 0) + (a.byteOffset || 0);
    const f = a.componentType === 5126, w = f ? 4 : a.componentType === 5125 ? 4 : a.componentType === 5123 ? 2 : 1, stride = bv.byteStride || w * n;
    const out = f ? new Float32Array(a.count * n) : new Uint32Array(a.count * n);
    for (let v = 0; v < a.count; v++) for (let c = 0; c < n; c++) {
      const o = at + v * stride + c * w;
      out[v * n + c] = f ? dv.getFloat32(o, true) : w === 4 ? dv.getUint32(o, true) : w === 2 ? dv.getUint16(o, true) : dv.getUint8(o);
    }
    return out;
  };
  return { json, acc };
}

/** a pile of primitives → ONE indexed geometry (position · normal · colour) */
function pile() {
  const pos = [], nor = [], col = [], idx = [];
  return {
    add(P, Nn, I, t, rgb) {
      const base = pos.length / 3;
      for (let v = 0; v < P.length; v += 3) { pos.push(P[v] + t[0], P[v + 1] + t[1], P[v + 2] + t[2]); nor.push(Nn[v], Nn[v + 1], Nn[v + 2]); col.push(rgb[0], rgb[1], rgb[2]); }
      for (let k = 0; k < I.length; k++) idx.push(base + I[k]);
    },
    tris: () => idx.length / 3,
    geo() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3));
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3));
      g.setIndex(pos.length / 3 > 65535 ? new THREE.BufferAttribute(new Uint32Array(idx), 1) : new THREE.BufferAttribute(new Uint16Array(idx), 1));
      g.computeBoundingSphere();
      return g;
    },
  };
}

/** THE PODS, down: how far the group turns about its hinge (radians — the front drops into the hood's line) */
export const POD_DOWN = -0.36;
/** the box's pieces → the answer every car gives: { group, paint (the material), lampMat, rear [[x, z] × 2] (the rear wheels on the ground, m, car space),
 *  head [[x, y, z] × 2], tail [[x, y, z] × 2], half [w, l] (m), tris, meshes, pods (the hinged group), podGlass (its glass mesh), glassMat } */
function assemble({ paintG, restG, lampG, hubs, head, tail, half, tris, podG, glassG, hinge }) {
  const group = new THREE.Group();
  const paint = new THREE.MeshLambertMaterial({ color: 0xff2fa0 });
  const body = new THREE.MeshLambertMaterial({ vertexColors: true });
  const lampMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  const add = (g, m) => { const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; group.add(mesh); return mesh; };
  const meshes = [add(paintG, paint), add(restG, body)];
  const lamps = new THREE.Mesh(lampG, lampMat); lamps.frustumCulled = false; group.add(lamps);
  // THE POP-UP HEADLIGHTS: the pods' group, hinged (its two meshes are drawn round the hinge)
  const pods = new THREE.Group(), glassMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  pods.position.set(0, hinge[0], hinge[1]);
  const podPaint = new THREE.Mesh(podG, paint), podGlass = new THREE.Mesh(glassG, glassMat);
  podPaint.frustumCulled = false; podGlass.frustumCulled = false; pods.add(podPaint, podGlass); group.add(pods);
  group.scale.setScalar(CAR_SCALE);
  const S = CAR_SCALE;
  return {
    group, paint, lampMat, lamps, meshes, tris, pods, podGlass, glassMat,
    rear: [[hubs[2][0] * S, hubs[2][2] * S], [hubs[3][0] * S, hubs[3][2] * S]],
    head: head.map(p => p.map(v => v * S)), tail: tail.map(p => p.map(v => v * S)), half: [half[0] * S, half[1] * S],
  };
}

// ---- U2 — THE NEW CAR (scripts/build-sideways-car.mjs → car-e.glb: metres, the nose −Z): the body + its outline = ONE mesh, one picture, flat light
export const CAR_E_URL = new URL('../../../assets/sideways/models/car-e.glb', import.meta.url);
export const CAR_E_REV = 1;
/** THE PICTURE's reading (the car + the rivals): alpha 128 = PAINT (rgb 0) · 255 = its own colour · uWing = the wing's pale edge (a pale tint of the
 *  paint: pink gives #FF9AD0) · uTail = the tail light. `p` = the paint, sRGB; → rgb, a = 1 where it is lit by itself · U6: `n` `w` `y` `nt` = THE LIGHT's
 *  (light.js: four flat steps, darker toward the wheels, one streak of gloss) */
export const CAR_GLSL = `uniform sampler2D uMap; uniform vec4 uWing; uniform vec4 uTail;
${LIGHT_GLSL}
float swIn(vec2 u, vec4 r) { return step(r.x, u.x) * step(r.y, u.y) * step(u.x, r.z) * step(u.y, r.w); }
vec3 swPale(vec3 p) { return mix(p, vec3(1.0), 0.514); }
vec4 swCar(vec2 u, vec3 p, vec3 n, vec3 w0, float y, float nt) {
  vec4 c = texture2D(uMap, u); float w = clamp((1.0 - c.a) * 2.008, 0.0, 1.0), red = swIn(u, uTail) * step(0.8, c.r) * step(c.g, 0.3);
  vec3 col = mix(c.rgb + p * w, swPale(p), swIn(u, uWing));
  return vec4(mix(mix(swLit(col, n, y, nt), vec3(1.0, 0.98, 0.99), swGloss(w0, n, nt) * mix(0.45, 1.0, smoothstep(0.2, 0.7, col.r))), col, red), max(red, w * 0.5)); }`;
/** U3 — THE COMIC BEAMS, from the LAMPS (they are the glass's own mesh, so no draw of their own): two cones, ONE shape — it starts at the pods' discs, at
 *  their height, and slopes down to the road `len` m on (the shader, in the world: at any slide, in a jump too). m: `x` a lamp off the middle · `w0` → `w1`
 *  half wide · the bright step inside = `inner` of that · `a` the two flat steps · `melt` where the far end starts to go · `gone` it ends before the barrier */
export const BEAM = Object.freeze({ x: 0.88, w0: 0.2, w1: 1.1, len: 10.2, inner: 0.56, a: [0.14, 0.3], melt: 0.56, side: 2.4, gone: 0.8, z: 2.643 });
const f2 = v => v.toFixed(2);
const GLASS_V = `attribute float aO; varying vec2 vUv; varying vec3 vC; varying float vO;
void main() { vUv = uv; vC = color; vO = aO; vec4 w = modelMatrix * vec4(position, 1.0);
  if (aO > 3.5) { vec4 l = modelMatrix * vec4(0.0, -0.03, -0.5, 1.0); vec2 f = -normalize(modelMatrix[2].xz); w.xz = l.xz + f * uv.y * ${f2(BEAM.len)} + vec2(-f.y, f.x) * (uv.x * 2.0 - 1.0) * ${f2(BEAM.side)}; w.y = mix(l.y, 0.05, uv.y); }
  gl_Position = projectionMatrix * viewMatrix * w; }`;
// (blended ONE · 1 − a: the glass + the discs cover (a 1), the beams only add light (a 0) — the screen's own colours)
const GLASS_F = `uniform vec3 uCol; uniform vec3 uBeam; varying vec2 vUv; varying vec3 vC; varying float vO;
void main() {
  if (vO < 3.5) { gl_FragColor = sRGBTransferOETF(vec4(vC * uCol, 1.0)); return; }
  float x = abs(vUv.x * 2.0 - 1.0) * ${f2(BEAM.side)}, t = vUv.y, hw = mix(${f2(BEAM.w0)}, ${f2(BEAM.w1)}, t), e = abs(x - ${f2(BEAM.x)}), px = max(fwidth(x), 0.004);
  float b = mix(${f2(BEAM.a[0])}, ${f2(BEAM.a[1])}, 1.0 - smoothstep(-px, px, e - hw * ${f2(BEAM.inner)})) * (1.0 - smoothstep(-px, px, e - hw));
  b *= (1.0 - smoothstep(${f2(BEAM.melt)}, 1.0, t)) * (1.0 - smoothstep(uBeam.y - ${f2(BEAM.gone)}, uBeam.y, t * ${f2(BEAM.len)})) * uBeam.x;
  gl_FragColor = vec4(vec3(1.0, 0.965, 0.878) * b, b * uBeam.z);   // (U7: uBeam.z 1 = by day, a pale cover — light added to a bright picture is not seen)
}`;
const CEL_V = `attribute float aO; varying vec2 vUv; varying vec3 vN; varying float vO; varying vec3 vW; varying float vY;
void main() { vUv = uv; vO = aO; vN = mat3(modelMatrix) * normal; vW = mat3(modelMatrix) * position; vY = position.y + (aO > 1.5 ? 1.25 : 0.0); vec4 q = projectionMatrix * modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * (abs(aO - 1.0) < 0.5 ? min(0.16, 0.00356 * q.w / projectionMatrix[1][1]) : 0.0), 1.0); }`;
const CEL_F = `uniform vec3 uPaint; uniform float uNight; uniform float uSlide; varying vec2 vUv; varying vec3 vN; varying float vO; varying vec3 vW; varying float vY;
${CAR_GLSL}
void main() {
  vec3 p = sRGBTransferOETF(vec4(uPaint, 1.0)).rgb;
  if (abs(vO - 1.0) < 0.5) { gl_FragColor = vec4(mix(vec3(0.102, 0.059, 0.141), swPale(p), uNight), 1.0); return; }
  vec4 c = vO > 1.5 ? vec4(swLit(p, vN, vY, uNight), 0.5) : swCar(vUv, p, vN, vW, vY, uNight);
  gl_FragColor = vec4(min(c.rgb * mix(1.0, c.a > 0.75 ? 1.0 + 0.4 * uSlide : c.a > 0.25 ? 1.0 : 0.86, uNight), vec3(1.0)), 1.0);
}`;
export async function loadCar() {
  const res = await fetch(`${CAR_E_URL}?v=${CAR_E_REV}`);
  if (!res.ok) throw new Error(`car-e.glb: ${res.status}`);
  const buf = await res.arrayBuffer(), dv = new DataView(buf), jl = dv.getUint32(12, true), json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jl))), bin = 28 + jl;
  const KIND = { 5120: [Int8Array, 127], 5121: [Uint8Array, 255], 5123: [Uint16Array, 65535], 5126: [Float32Array, 1] }, W = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
  /** an accessor → its first `n` numbers a vertex, as floats (normalised where the file says so) */
  const read = (i, n) => { const a = json.accessors[i], v = json.bufferViews[a.bufferView], [A, k] = KIND[a.componentType], st = (v.byteStride || W[a.type] * A.BYTES_PER_ELEMENT) / A.BYTES_PER_ELEMENT, at = bin + (v.byteOffset || 0) + (a.byteOffset || 0), s = new A(buf.slice(at, at + a.count * st * A.BYTES_PER_ELEMENT)), o = new Float32Array(a.count * n); for (let q = 0; q < a.count; q++) for (let c = 0; c < n; c++) o[q * n + c] = s[q * st + c] / (a.normalized ? k : 1); return o; };
  /** meshes → ONE geometry · `tags` = each one's aO: 0 the picture · 1 the outline's hull · 2 plain paint */
  const geo = (names, tags) => {
    const P = [], N = [], U = [], O = [], I = [];
    names.forEach((name, m) => {
      const pr = json.meshes.find(x => x.name === name).primitives[0], at = pr.attributes, p = read(at.POSITION, 3), base = P.length / 3, c = p.length / 3;
      for (const x of p) P.push(x); for (const x of read(at.NORMAL, 3)) N.push(x);
      if (at.TEXCOORD_0 != null) for (const x of read(at.TEXCOORD_0, 2)) U.push(x); else for (let q = 0; q < c * 2; q++) U.push(0);
      for (let q = 0; q < c; q++) O.push(tags[m]); for (const x of read(pr.indices, 1)) I.push(base + x);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('aO', new THREE.Float32BufferAttribute(O, 1));
    g.setIndex(new THREE.Uint16BufferAttribute(I, 1)); g.computeBoundingSphere();
    return g;
  };
  const tint = (g, c) => { const n = g.attributes.position.count, C = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) C[i] = c[i % 3]; g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return g; };
  const im = json.images[0], iv = json.bufferViews[im.bufferView], blob = new Blob([new Uint8Array(buf, bin + (iv.byteOffset || 0), iv.byteLength)], { type: im.mimeType }), E = json.asset.extras;
  const pic = await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).catch(() => createImageBitmap(blob));   // (paint = rgb 0: a picture read premultiplied is the same picture)
  const map = new THREE.Texture(pic); map.flipY = false; map.anisotropy = 4; map.colorSpace = THREE.NoColorSpace; map.needsUpdate = true;
  const paint = new THREE.ShaderMaterial({ vertexShader: CEL_V, fragmentShader: CEL_F, uniforms: { uPaint: { value: new THREE.Color(0xff2fa0) }, uNight: { value: 0 }, uSlide: { value: 0 }, uMap: { value: map }, uWing: { value: new THREE.Vector4(...E.uv.wing) }, uTail: { value: new THREE.Vector4(...E.uv.tail) } } });
  paint.color = paint.uniforms.uPaint.value; paint.emissive = new THREE.Color();   // (the view's own way to paint a car)
  const glassMat = new THREE.ShaderMaterial({ vertexShader: GLASS_V, fragmentShader: GLASS_F, uniforms: { uCol: { value: new THREE.Color(1, 1, 1) }, uBeam: { value: new THREE.Vector3(0, 99, 0) } }, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  glassMat.color = glassMat.uniforms.uCol.value;
  const group = new THREE.Group(), lampMat = new THREE.MeshBasicMaterial({ vertexColors: true }), pods = new THREE.Group();
  const add = (to, g, m) => { const x = new THREE.Mesh(g, m); x.frustumCulled = false; to.add(x); return x; };
  const body = add(group, geo(['body', 'hull'], [0, 1]), paint), lamps = add(group, tint(geo(['tail'], [2]), [1, 0.024, 0.024]), lampMat);
  pods.position.set(0, E.hinge[0], E.hinge[1]); add(pods, geo(['pods'], [2]), paint); const podGlass = add(pods, tint(lampDiscs(geo(['glass'], [2])), [1, 0.965, 0.807]), glassMat); podGlass.renderOrder = 3; group.add(pods);
  return { group, paint, lampMat, lamps, meshes: [body], beam: glassMat.uniforms.uBeam.value, tris: E.tris, pods, podGlass, glassMat, rear: E.rear, head: E.head, tail: E.tail, half: E.half, pipes: E.pipes, glassN: podGlass.geometry.index.count - 78, cel: paint.uniforms };
}

/** U2 — the lamps as the player sees them (from behind, above): a round light, 5 pt on the phone, on top of each pod's front (#FFFBE8). In: the glass's
 *  geometry (in the pods' own frame: they go down with them) → the same + the two discs (aO 3) + U3: THE BEAMS' quad (aO 4) — by night only: `glassN` = the indices without them, `userData.solid` = without the beams */
function lampDiscs(g) {
  const p = [...g.attributes.position.array], n = [...g.attributes.normal.array], u = [...g.attributes.uv.array], o = [...g.attributes.aO.array], ix = [...g.index.array], R = 0.2, S = 12;
  for (const x of [-0.881, 0.881]) {
    const b = p.length / 3;
    for (let i = 0; i <= S; i++) { const a = i / S * Math.PI * 2, r = i === S ? 0 : R; p.push(x + Math.cos(a) * r, -0.03 + Math.sin(a) * r * 0.5, -0.5 - Math.sin(a) * r * 0.87); n.push(0, 0.87, 0.5); u.push(0, 0); o.push(3); }
    for (let i = 0; i < S; i++) ix.push(b + S, b + i, b + (i + 1) % S);
  }
  g.userData.solid = ix.length; const b = p.length / 3; for (let i = 0; i < 4; i++) { p.push(0, 0, 0); n.push(0, 1, 0); u.push(i & 1, i >> 1); o.push(4); } ix.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('aO', new THREE.Float32BufferAttribute(o, 1)); g.setIndex(ix);
  return g;
}

/** THE PLACEHOLDER (`?car=box`): a box wedge of the same size — a low nose, a cabin, four drums */
export function boxCar() {
  const u = 1 / CAR_SCALE, W = 2.8 * u, L = 5.5 * u, paintP = pile(), restP = pile(), lampP = pile(), podP = pile(), glassP = pile();
  const hinge = [0.1, -L * 0.3];
  const put = (p, g, t, rgb) => { const n = g.index ? g.toNonIndexed() : g; const P = n.attributes.position.array, I = new Uint32Array(P.length / 3); for (let k = 0; k < I.length; k++) I[k] = k; p.add(P, n.attributes.normal.array, I, t, rgb); };
  const wedge = new THREE.BoxGeometry(W, 0.16, L), wp = wedge.attributes.position;
  for (let i = 0; i < wp.count; i++) if (wp.getZ(i) < 0 && wp.getY(i) > 0) wp.setY(i, -0.02);   // the nose drops: a wedge
  wedge.computeVertexNormals();
  put(paintP, wedge, [0, 0.16, 0], [1, 1, 1]);
  put(restP, new THREE.BoxGeometry(W * 0.78, 0.1, L * 0.36), [0, 0.28, L * 0.08], [0.02, 0.02, 0.03]);
  put(paintP, new THREE.BoxGeometry(W, 0.03, L * 0.08), [0, 0.36, L * 0.46], [1, 1, 1]);          // the wing
  for (const s of [-1, 1]) {
    // (its pods: a small paint box a side, the glass on its front — hinged at its rear lower edge, as the real car's)
    put(podP, new THREE.BoxGeometry(0.12, 0.05, 0.16), [s * W * 0.32, 0.025, -0.08], [1, 1, 1]);
    put(glassP, new THREE.BoxGeometry(0.1, 0.04, 0.02), [s * W * 0.32, 0.025, -0.17], [1, 0.93, 0.74]);
    put(lampP, new THREE.BoxGeometry(0.14, 0.05, 0.03), [s * W * 0.3, 0.2, L / 2], [1, 0.06, 0.03]);
  }
  const hubs = [[-W * 0.42, 0.105, -L * 0.3], [W * 0.42, 0.105, -L * 0.3], [-W * 0.42, 0.105, L * 0.3], [W * 0.42, 0.105, L * 0.3]];
  for (const at of hubs) { const g = new THREE.CylinderGeometry(0.105, 0.105, 0.07, 10); g.rotateZ(Math.PI / 2); put(restP, g, at, [0.015, 0.015, 0.02]); put(restP, new THREE.BoxGeometry(0.075, 0.03, 0.15), at, [0.5, 0.5, 0.55]); }
  return assemble({
    paintG: paintP.geo(), restG: restP.geo(), lampG: lampP.geo(), hubs, podG: podP.geo(), glassG: glassP.geo(), hinge,
    head: [[-W * 0.32, hinge[0] + 0.025, hinge[1] - 0.17], [W * 0.32, hinge[0] + 0.025, hinge[1] - 0.17]], tail: [[-W * 0.3, 0.2, L / 2], [W * 0.3, 0.2, L / 2]], half: [W / 2, L / 2],
    tris: paintP.tris() + restP.tris() + lampP.tris(),
  });
}
