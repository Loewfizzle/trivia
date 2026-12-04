// SIDEWAYS — THE CAR (P1 — docs/sideways.md "THE CAR"): "80s Car" by Nick Ladd (CC BY 3.0 — assets/sideways/models/CREDITS.md), the
// owner's file as it came (assets/sideways/models/car.glb: 55 nodes, 51 meshes, 9 flat-colour materials, no textures). Our own small
// reader (JAYWALK's way — no GLTFLoader): the 51 meshes become SEVEN pieces —
//   paint   every "Paint" primitive → ONE mesh whose material colour IS the car's colour (`?paint=<hex>`; later: each ghost its own)
//   rest    everything else of the body (glass, trim, black) → ONE mesh, vertex colours
//   lamps   the four tail lamps → ONE unlit mesh (bright by night: the emissive; plain by day)
//   pods    (P3A — THE POP-UP HEADLIGHTS) the two light pods on the hood ARE separate pieces of the model: each a small "Paint" box
//           (its housing) with the headlight glass on its front. They become ONE group hinged on the pods' rear lower edge — its two
//           meshes: the housings (the car's paint) + the glass (unlit, its own material: dark until the lights snap on). The view
//           turns the group: DOWN (flush with the hood — by day, and on the start line) … UP (the model's own pose).
//   wheels  Wheel_FL / FR / RL / RR → four meshes, each around its own hub: spun about X by the car's speed
// The model's nose is −Z (three's "into the screen") — so heading 0 = up the screen needs NO half turn (the notes' 180° is for a +Z game).
// Its origin is moved to the middle of the wheelbase, on the ground. `boxCar()` = the box-wedge placeholder behind `?car=box`: the same
// shape of answer, so the view never asks which one it holds.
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
/** the pieces → the answer every car gives: { group, paint (the material), lampMat, wheels [4 meshes], radius (a wheel's, m), rear [[x, z] × 2]
 *  (the rear wheels on the ground, m, car space), head [[x, y, z] × 2], tail [[x, y, z] × 2], half [w, l] (m), tris, meshes,
 *  pods (the hinged group), podGlass (its glass mesh), glassMat } */
function assemble({ paintG, restG, lampG, wheelG, hubs, radius, head, tail, half, tris, podG, glassG, hinge }) {
  const group = new THREE.Group();
  const paint = new THREE.MeshLambertMaterial({ color: 0xff2fa0 });
  const body = new THREE.MeshLambertMaterial({ vertexColors: true });
  const lampMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  const add = (g, m) => { const mesh = new THREE.Mesh(g, m); mesh.castShadow = true; mesh.frustumCulled = false; group.add(mesh); return mesh; };
  const meshes = [add(paintG, paint), add(restG, body)];
  const lamps = new THREE.Mesh(lampG, lampMat); lamps.frustumCulled = false; group.add(lamps);
  // THE POP-UP HEADLIGHTS: the pods' group, hinged (its two meshes are drawn round the hinge)
  const pods = new THREE.Group(), glassMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  pods.position.set(0, hinge[0], hinge[1]);
  const podPaint = new THREE.Mesh(podG, paint), podGlass = new THREE.Mesh(glassG, glassMat);
  podPaint.frustumCulled = false; podGlass.frustumCulled = false; pods.add(podPaint, podGlass); group.add(pods);
  const wheels = wheelG.map((g, i) => { const w = add(g, body); w.position.set(hubs[i][0], hubs[i][1], hubs[i][2]); return w; });
  group.scale.setScalar(CAR_SCALE);
  const S = CAR_SCALE;
  return {
    group, paint, lampMat, lamps, wheels, meshes: [...meshes, ...wheels], radius: radius * S, tris, pods, podGlass, glassMat,
    rear: [[hubs[2][0] * S, hubs[2][2] * S], [hubs[3][0] * S, hubs[3][2] * S]],
    head: head.map(p => p.map(v => v * S)), tail: tail.map(p => p.map(v => v * S)), half: [half[0] * S, half[1] * S],
  };
}

export async function loadCar(url = CAR_URL) {
  const res = await fetch(`${url}?v=${CAR_REV}`);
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
  return assemble({
    paintG: paintP.geo(), restG: restP.geo(), lampG: lampP.geo(), wheelG: wheelP.map(p => p.geo()), podG: podP.geo(), glassG: glassP.geo(), hinge,
    hubs: hubs0.map(h => [h[0] + off[0], h[1] + off[1], h[2] + off[2]]), radius,
    head: [side(boxes.head, -1), side(boxes.head, 1)], tail: [side(boxes.tail, -1), side(boxes.tail, 1)],
    half: [(maxX - minX) / 2, (maxZ - minZ) / 2],
    tris: paintP.tris() + restP.tris() + lampP.tris() + podP.tris() + glassP.tris() + wheelP.reduce((a, p) => a + p.tris(), 0),
  });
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
  const wheelG = hubs.map(() => { const p = pile(), g = new THREE.CylinderGeometry(0.105, 0.105, 0.07, 10); g.rotateZ(Math.PI / 2); put(p, g, [0, 0, 0], [0.015, 0.015, 0.02]); put(p, new THREE.BoxGeometry(0.075, 0.03, 0.15), [0, 0, 0], [0.5, 0.5, 0.55]); return p.geo(); });
  return assemble({
    paintG: paintP.geo(), restG: restP.geo(), lampG: lampP.geo(), wheelG, hubs, radius: 0.105, podG: podP.geo(), glassG: glassP.geo(), hinge,
    head: [[-W * 0.32, hinge[0] + 0.025, hinge[1] - 0.17], [W * 0.32, hinge[0] + 0.025, hinge[1] - 0.17]], tail: [[-W * 0.3, 0.2, L / 2], [W * 0.3, 0.2, L / 2]], half: [W / 2, L / 2],
    tris: paintP.tris() + restP.tris() + lampP.tris() + 4 * 32,
  });
}
