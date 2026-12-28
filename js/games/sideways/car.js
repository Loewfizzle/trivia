// SIDEWAYS — THE CAR (docs/sideways.md "THE NEW CAR", U2: car-e.glb, loadNew below). `?car=old` (P1 — "THE CAR"): "80s Car" by Nick Ladd (CC BY 3.0 — assets/sideways/models/CREDITS.md), the
// owner's file as it came (assets/sideways/models/car.glb: 55 nodes, 51 meshes, 9 flat-colour materials, no textures). Our own small …
import * as THREE from 'three';

export const CAR_URL = new URL('../../../assets/sideways/models/car.glb', import.meta.url);
export const CAR_REV = 1;
/** the model is ≈ 0.79 × 0.49 × 1.53 units: × 3.6 = 2.8 m wide, 5.5 m long — ARCADE size (a real 4.3 m car is 44 pt on a 390 pt phone:
 *  too small to feel). Fitted to the road: a fifth of its 15 m. */
export const CAR_SCALE = 3.6;
const HEAD = 'mat25', TAIL = ['mat14', 'mat8'];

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

/** a pile of primitives → ONE indexed geometry (position · normal · colour), moved by `off` */
function pile() {
  const pos = [], nor = [], col = [], idx = [], hub = [];
  return {
    /** another pile taken in, standing round its hub (THE WHEELS: `aHub` = the hub + 1) */
    take(p, h) {
      const base = pos.length / 3, q = p.raw; while (hub.length < base * 4) hub.push(0);
      for (let v = 0; v < q.pos.length; v += 3) { pos.push(q.pos[v] + h[0], q.pos[v + 1] + h[1], q.pos[v + 2] + h[2]); hub.push(h[0], h[1], h[2], 1); }
      for (const n of q.nor) nor.push(n); for (const c of q.col) col.push(c); for (const i of q.idx) idx.push(base + i);
    },
    raw: { pos, nor, col, idx },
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
      if (hub.length) g.setAttribute('aHub', new THREE.BufferAttribute(new Float32Array(hub), 4));
      g.setIndex(pos.length / 3 > 65535 ? new THREE.BufferAttribute(new Uint32Array(idx), 1) : new THREE.BufferAttribute(new Uint16Array(idx), 1));
      g.computeBoundingSphere();
      return g;
    },
  };
}

/** THE PODS, down: how far the group turns about its hinge (radians — the front drops into the hood's line) */
export const POD_DOWN = -0.36;
/** the pieces → the answer every car gives: { group, paint (the material), lampMat, spin (THE WHEELS' roll, radians — a uniform: they are one mesh with the body), radius (a wheel's, m), rear [[x, z] × 2]
 *  (the rear wheels on the ground, m, car space), head [[x, y, z] × 2], tail [[x, y, z] × 2], half [w, l] (m), tris, meshes,
 *  pods (the hinged group), podGlass (its glass mesh), glassMat } */
function assemble({ paintG, restG, lampG, hubs, radius, head, tail, half, tris, podG, glassG, hinge }) {
  const group = new THREE.Group();
  const paint = new THREE.MeshLambertMaterial({ color: 0xff2fa0 });
  // (U1 — THE WHEELS + THE BODY = ONE MESH: four wheels were four draws, eight by day; each vertex of a wheel turns round its own hub here)
  const body = new THREE.MeshLambertMaterial({ vertexColors: true }), spin = { value: 0 };
  body.onBeforeCompile = s => {
    s.uniforms.uSpin = spin;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aHub; uniform float uSpin;\nvec3 rolled(vec3 p) { float c = cos(uSpin), s = sin(uSpin); return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z); }')
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nif (aHub.w > 0.5) objectNormal = rolled(objectNormal);')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nif (aHub.w > 0.5) transformed = aHub.xyz + rolled(transformed - aHub.xyz);');
  };
  const lampMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  const add = (g, m) => { const mesh = new THREE.Mesh(g, m); mesh.castShadow = true; mesh.frustumCulled = false; group.add(mesh); return mesh; };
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
    group, paint, lampMat, lamps, spin, meshes, radius: radius * S, tris, pods, podGlass, glassMat,
    rear: [[hubs[2][0] * S, hubs[2][2] * S], [hubs[3][0] * S, hubs[3][2] * S]],
    head: head.map(p => p.map(v => v * S)), tail: tail.map(p => p.map(v => v * S)), half: [half[0] * S, half[1] * S],
  };
}

async function loadOld() {
  const res = await fetch(`${CAR_URL}?v=${CAR_REV}`);
  if (!res.ok) throw new Error(`car.glb: ${res.status}`);
  const { json, acc } = reader(await res.arrayBuffer());
  const parent = new Map();
  json.nodes.forEach((n, i) => (n.children || []).forEach(c => parent.set(c, i)));
  const hubOf = name => json.nodes.find(n => n.name === name).translation;
  const names = ['Wheel_FL', 'Wheel_FR', 'Wheel_RL', 'Wheel_RR'];
  // the origin: the middle of the wheelbase, the wheels' lowest point on the ground
  const hubs0 = names.map(hubOf);
  let low = Infinity, minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  const prims = [];
  json.nodes.forEach((n, i) => {
    if (n.mesh == null) return;
    // (a wheel's pieces sit under their hub's empty: each keeps its own offset from the hub — the file's are −hub, their points are the car's)
    const p = parent.has(i) ? json.nodes[parent.get(i)] : null, wheel = p ? names.indexOf(p.name) : -1, own = n.translation || [0, 0, 0], pt = p && p.translation ? p.translation : [0, 0, 0];
    const t = [own[0] + pt[0], own[1] + pt[1], own[2] + pt[2]];
    for (const pr of json.meshes[n.mesh].primitives) {
      const P = acc(pr.attributes.POSITION), Nn = acc(pr.attributes.NORMAL), I = acc(pr.indices), mat = json.materials[pr.material];
      for (let v = 0; v < P.length; v += 3) { const x = P[v] + t[0], y = P[v + 1] + t[1], z = P[v + 2] + t[2]; if (y < low) low = y; if (x < minX) minX = x; if (x > maxX) maxX = x; if (z < minZ) minZ = z; if (z > maxZ) maxZ = z; }
      prims.push({ P, Nn, I, wheel, t, own, name: mat.name, rgb: mat.pbrMetallicRoughness.baseColorFactor });
    }
  });
  const cx = (minX + maxX) / 2, cz = (hubs0[0][2] + hubs0[1][2] + hubs0[2][2] + hubs0[3][2]) / 4, off = [-cx, -low, -cz];
  const paintP = pile(), restP = pile(), lampP = pile(), wheelP = names.map(() => pile()), podP = pile(), glassP = pile();
  const boxes = { head: [], tail: [] };
  let radius = 0;
  // THE PODS: a headlight's housing = the small "Paint" box right behind its glass (the glass sits on its front face). Found by its
  // shape (the model's node names are anonymous): a Paint piece of a dozen triangles at the most whose width is the glass's own
  const box = pr => { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let v = 0; v < pr.P.length; v += 3) for (let c = 0; c < 3; c++) { const x = pr.P[v + c] + pr.t[c]; if (x < b[c]) b[c] = x; if (x > b[c + 3]) b[c + 3] = x; } return b; };
  const glass = prims.filter(pr => pr.wheel < 0 && pr.name === HEAD).map(box), housing = new Set();
  for (const pr of prims) {
    if (pr.wheel >= 0 || pr.name !== 'Paint' || pr.I.length > 36) continue;
    const b = box(pr);
    if (glass.some(g => Math.min(b[3], g[3]) - Math.max(b[0], g[0]) > 0.5 * (g[3] - g[0]) && Math.abs(b[2] - g[2]) < 0.06)) housing.add(pr);
  }
  // the hinge: the housings' rear lower edge (the same line for both pods)
  let hy = 0, hz = 0;
  for (const pr of housing) { const b = box(pr); hy += b[1] / housing.size; hz += b[5] / housing.size; }
  const hinge = housing.size ? [hy + off[1], hz + off[2]] : [0.3, -0.4];
  for (const pr of prims) {
    if (pr.wheel >= 0) {
      wheelP[pr.wheel].add(pr.P, pr.Nn, pr.I, pr.own, pr.rgb);                 // around its hub
      for (let v = 1; v < pr.P.length; v += 3) radius = Math.max(radius, Math.abs(pr.P[v] + pr.own[1]));
      continue;
    }
    const lamp = pr.name === HEAD ? 'head' : TAIL.includes(pr.name) ? 'tail' : '';
    if (lamp) {
      // (the lamps are drawn unlit: the head glass a warm white, the tails their own reds — the night's emissive)
      const o = [off[0] + pr.t[0], off[1] + pr.t[1], off[2] + pr.t[2]];
      if (lamp === 'head') glassP.add(pr.P, pr.Nn, pr.I, [o[0], o[1] - hinge[0], o[2] - hinge[1]], [1, 0.93, 0.74]);
      else lampP.add(pr.P, pr.Nn, pr.I, o, [1, 0.06, 0.03]);
      let x = 0, y = 0, z = 0; const n = pr.P.length / 3;
      for (let v = 0; v < pr.P.length; v += 3) { x += pr.P[v]; y += pr.P[v + 1]; z += pr.P[v + 2]; }
      boxes[lamp].push([x / n + o[0], y / n + o[1], z / n + o[2]]);
    } else if (housing.has(pr)) podP.add(pr.P, pr.Nn, pr.I, [off[0] + pr.t[0], off[1] + pr.t[1] - hinge[0], off[2] + pr.t[2] - hinge[1]], [1, 1, 1]);
    else if (pr.name === 'Paint') paintP.add(pr.P, pr.Nn, pr.I, [off[0] + pr.t[0], off[1] + pr.t[1], off[2] + pr.t[2]], [1, 1, 1]);
    else restP.add(pr.P, pr.Nn, pr.I, [off[0] + pr.t[0], off[1] + pr.t[1], off[2] + pr.t[2]], pr.rgb);
  }
  // a lamp a side: the middle of that side's pieces
  const side = (list, s) => { const L = list.filter(p => p[0] * s > 0); return L.length ? [0, 1, 2].map(k => L.reduce((a, p) => a + p[k], 0) / L.length) : [s * 0.22, 0.25, 0]; };
  const hubs = hubs0.map(h => [h[0] + off[0], h[1] + off[1], h[2] + off[2]]), tris = paintP.tris() + restP.tris() + lampP.tris() + podP.tris() + glassP.tris() + wheelP.reduce((a, p) => a + p.tris(), 0);
  wheelP.forEach((p, i) => restP.take(p, hubs[i]));
  return assemble({
    paintG: paintP.geo(), restG: restP.geo(), lampG: lampP.geo(), podG: podP.geo(), glassG: glassP.geo(), hinge, hubs, radius,
    head: [side(boxes.head, -1), side(boxes.head, 1)], tail: [side(boxes.tail, -1), side(boxes.tail, 1)],
    half: [(maxX - minX) / 2, (maxZ - minZ) / 2],
    tris,
  });
}

// ---- U2 — THE NEW CAR (scripts/build-sideways-car.mjs → car-e.glb: metres, the nose −Z): the body + its outline = ONE mesh, one picture, flat light
export const CAR_E_URL = new URL('../../../assets/sideways/models/car-e.glb', import.meta.url);
export const CAR_E_REV = 1;
/** THE PICTURE's reading (the car + the rivals): alpha 128 = PAINT (rgb 0) · 255 = its own colour · uWing = the wing's pale edge (a pale tint of the
 *  paint: pink gives #FF9AD0) · uTail = the tail light. `p` = the paint, sRGB; → rgb, a = 1 where it is lit by itself */
export const CAR_GLSL = `uniform sampler2D uMap; uniform vec4 uWing; uniform vec4 uTail; uniform vec3 uSun;
float swIn(vec2 u, vec4 r) { return step(r.x, u.x) * step(r.y, u.y) * step(u.x, r.z) * step(u.y, r.w); }
vec3 swPale(vec3 p) { return mix(p, vec3(1.0), 0.514); }
vec4 swCar(vec2 u, vec3 p, vec3 n) {
  vec4 c = texture2D(uMap, u); float w = clamp((1.0 - c.a) * 2.008, 0.0, 1.0), red = swIn(u, uTail) * step(0.8, c.r) * step(c.g, 0.3);
  vec3 col = mix(c.rgb + p * w, swPale(p), swIn(u, uWing));
  return vec4(col * mix(mix(vec3(0.68, 0.6, 0.74), vec3(1.0), step(0.42, dot(normalize(n), uSun))), vec3(1.0), red), max(red, w * 0.5)); }`;
const CEL_V = `attribute float aO; varying vec2 vUv; varying vec3 vN; varying float vO;
void main() { vUv = uv; vO = aO; vN = mat3(modelMatrix) * normal; vec4 q = projectionMatrix * modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * (abs(aO - 1.0) < 0.5 ? min(0.16, 0.00356 * q.w / projectionMatrix[1][1]) : 0.0), 1.0); }`;
const CEL_F = `uniform vec3 uPaint; uniform float uNight; uniform float uSlide; varying vec2 vUv; varying vec3 vN; varying float vO;
${CAR_GLSL}
void main() {
  vec3 p = sRGBTransferOETF(vec4(uPaint, 1.0)).rgb;
  if (abs(vO - 1.0) < 0.5) { gl_FragColor = vec4(mix(vec3(0.102, 0.059, 0.141), swPale(p), uNight), 1.0); return; }
  vec4 c = vO > 1.5 ? vec4(p * mix(vec3(0.68, 0.6, 0.74), vec3(1.0), step(0.42, dot(normalize(vN), uSun))), 0.5) : swCar(vUv, p, vN);
  gl_FragColor = vec4(min(c.rgb * mix(1.0, c.a > 0.75 ? 1.0 + 0.4 * uSlide : c.a > 0.25 ? 0.95 : 0.8, uNight), vec3(1.0)), 1.0);
}`;
async function loadNew() {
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
  const paint = new THREE.ShaderMaterial({ vertexShader: CEL_V, fragmentShader: CEL_F, uniforms: { uPaint: { value: new THREE.Color(0xff2fa0) }, uNight: { value: 0 }, uSlide: { value: 0 }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uMap: { value: map }, uWing: { value: new THREE.Vector4(...E.uv.wing) }, uTail: { value: new THREE.Vector4(...E.uv.tail) } } });
  paint.color = paint.uniforms.uPaint.value; paint.emissive = new THREE.Color();   // (the view's own way to paint a car)
  const group = new THREE.Group(), lampMat = new THREE.MeshBasicMaterial({ vertexColors: true }), glassMat = new THREE.MeshBasicMaterial({ vertexColors: true }), pods = new THREE.Group();
  const add = (to, g, m) => { const x = new THREE.Mesh(g, m); x.frustumCulled = false; to.add(x); return x; };
  const body = add(group, geo(['body', 'hull'], [0, 1]), paint), lamps = add(group, tint(geo(['tail'], [2]), [1, 0.024, 0.024]), lampMat);
  body.castShadow = true;
  pods.position.set(0, E.hinge[0], E.hinge[1]); add(pods, geo(['pods'], [2]), paint); const podGlass = add(pods, tint(lampDiscs(geo(['glass'], [2])), [1, 0.965, 0.807]), glassMat); group.add(pods);
  return { group, paint, lampMat, lamps, spin: { value: 0 }, meshes: [body], radius: E.radius, tris: E.tris, pods, podGlass, glassMat, rear: E.rear, head: E.head, tail: E.tail, half: E.half, pipes: E.pipes, glassN: podGlass.geometry.index.count - 72, cel: paint.uniforms };
}

/** U2 — the lamps as the player sees them (from behind, above): a round light, 5 pt on the phone, on top of each pod's front (#FFFBE8). In: the glass's
 *  geometry (in the pods' own frame: they go down with them) → the same + the two discs (aO 3 — by night only: `glassN` = the indices without them) */
function lampDiscs(g) {
  const p = [...g.attributes.position.array], n = [...g.attributes.normal.array], u = [...g.attributes.uv.array], o = [...g.attributes.aO.array], ix = [...g.index.array], R = 0.2, S = 12;
  for (const x of [-0.881, 0.881]) {
    const b = p.length / 3;
    for (let i = 0; i <= S; i++) { const a = i / S * Math.PI * 2, r = i === S ? 0 : R; p.push(x + Math.cos(a) * r, -0.03 + Math.sin(a) * r * 0.5, -0.5 - Math.sin(a) * r * 0.87); n.push(0, 0.87, 0.5); u.push(0, 0); o.push(3); }
    for (let i = 0; i < S; i++) ix.push(b + S, b + i, b + (i + 1) % S);
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('aO', new THREE.Float32BufferAttribute(o, 1)); g.setIndex(ix);
  return g;
}

/** THE CAR (`old` = the one before U2 — `?car=old`): one file fetched, never both */
export const loadCar = old => (old ? loadOld() : loadNew());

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
  for (const at of hubs) { const p = pile(), g = new THREE.CylinderGeometry(0.105, 0.105, 0.07, 10); g.rotateZ(Math.PI / 2); put(p, g, [0, 0, 0], [0.015, 0.015, 0.02]); put(p, new THREE.BoxGeometry(0.075, 0.03, 0.15), [0, 0, 0], [0.5, 0.5, 0.55]); restP.take(p, at); }
  return assemble({
    paintG: paintP.geo(), restG: restP.geo(), lampG: lampP.geo(), hubs, radius: 0.105, podG: podP.geo(), glassG: glassP.geo(), hinge,
    head: [[-W * 0.32, hinge[0] + 0.025, hinge[1] - 0.17], [W * 0.32, hinge[0] + 0.025, hinge[1] - 0.17]], tail: [[-W * 0.3, 0.2, L / 2], [W * 0.3, 0.2, L / 2]], half: [W / 2, L / 2],
    tris: paintP.tris() + restP.tris() + lampP.tris(),
  });
}
