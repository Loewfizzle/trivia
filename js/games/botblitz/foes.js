// BOT BLITZ — WHAT STANDS ON THE CAUSEWAY (docs/botblitz.md "THE ENEMIES" · "THE PODS"): the pictures of engine.js's things — the jelly (one instanced draw), the
// UFO + the brute (posed in hunters.js), the beam, the rogues (their own spiky shape), the rolling rocks (one instanced draw), the pods, the shield's dome. DECORATION: it reads the run,
// it never writes it. Places: x across, f ahead of the army's centre (units); every number over a thing goes through labels.js.
import * as THREE from 'three';
import { BEND, ADDITIVE, instanced, still, hull, upload } from './glsl.js';
import { createBots, BOT_K, MAGENTA, spikeGeometry } from './botmesh.js';
import { packSlots } from './swarm.js';
import { halfWidth } from './army.js';
import { isMega, doorUp, raging } from './engine.js';
import { createPods, sizeOf as podSize, GLASS, SIDE } from './pods.js';
import { createUfo, createBrutes, DUST } from './hunters.js';
import { createFloodView, BODIES } from './floodview.js';
import { createStreamView } from './streamview.js';
import { createBarrierView } from './barrierview.js';
import { veiled } from './ambush.js';
import { FOE, BLUE } from './look.js';
import { FP, BLOB, UFO, BRUTE, ROGUES, ROCK, ROCK_W, ROCK_V, STEEL, POD, STRAY, LASER, UF, BLOB_D, WALL, MEGA } from './tuning.js';

const JELLY = 260, ROG = 80, RIVALS = 240, BOULDERS = 16, PLATED = 48, GATE_H = 3.05;
const WALL_R = 1.13;   // (THE WALL, P3G: its four rocks a little bigger than one on its own: they touch each other + both rails)
const c3 = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
const POD_INK = c3(0x061f86);
const INK = { [BLOB]: c3(0x04330f), [UFO]: c3(0x02330f), [BRUTE]: c3(0x3a1200), [ROGUES]: c3(0x44052f), [ROCK]: c3(0x2a170c), [POD]: c3(0x10142c) };

/** a jelly: a dome that sits flat on the causeway */
function jellyGeo() {
  const g = new THREE.SphereGeometry(0.5, 16, 10), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { let y = p.getY(i); if (y < -0.2) y = -0.2 + (y + 0.2) * 0.25; const k = y < 0 ? 1.1 : 1.1 - 0.22 * y; p.setXYZ(i, p.getX(i) * k, (y + 0.275) * 1.02, p.getZ(i) * k); }
  g.computeVertexNormals(); return g;
}
/** a rock: a lumpy ball with flat faces (built in code; its cracks are the shader's) */
function rockGeo() {
  const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.13 * Math.sin(x * 3.1 + 1.7) * Math.sin(y * 2.7 + 0.4) + 0.1 * Math.sin(z * 4.3 + x * 2.2) + 0.06 * Math.sin(y * 7.0 + z * 5.0); p.setXYZ(i, x * k, y * k, z * k); }
  g.computeVertexNormals(); return g;
}

/** GRAY STEEL (P3B): a heavy rounded block, flat where the plates are, so it is told from the lumpy stone by its shape alone */
function plateGeo() {
  const g = new THREE.SphereGeometry(1, 28, 20), p = g.attributes.position, k = 4;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), w = 1.06 / (Math.abs(x) ** k + Math.abs(y) ** k + Math.abs(z) ** k) ** (1 / k); p.setXYZ(i, x * w, y * w, z * w); }
  g.computeVertexNormals(); return spiked(g);
}
/** SPIKES (P4F, the owner: spikes = dodge, a number = shoot): where the bolts sat — two rings of eight at x ±0.44, straight out of the roll, never sideways (the drum is not a hair wider: the hit is the same).
 *  `aT`: 0 = the drum · 1 … 2 = a spike, from its foot to its tip */
const SPIKE = { x: 0.44, r: 0.17, out: 0.4, sink: 0.07, sides: 4 };
function spiked(g) {
  const P = [...g.attributes.position.array], N = [...g.attributes.normal.array], T = new Array(P.length / 3).fill(0), I = [...g.index.array];
  for (const x of [-SPIKE.x, SPIKE.x]) for (let i = 0; i < 8; i++) {
    const a = (i + 0.5) * Math.PI / 4, c = Math.cos(a), s = Math.sin(a), R = (1.06 ** 4 - x ** 4) ** 0.25 / (c ** 4 + s ** 4) ** 0.25, at = (h, u, w) => [x + u, h * c - w * s, h * s + w * c], foot = R - SPIKE.sink, tip = at(R + SPIKE.out, 0, 0);
    for (let k = 0; k < SPIKE.sides; k++) {
      const p = [k, k + 1].map(j => at(foot, SPIKE.r * Math.cos(j * 2 * Math.PI / SPIKE.sides), SPIKE.r * Math.sin(j * 2 * Math.PI / SPIKE.sides))), m = (k + 0.5) * 2 * Math.PI / SPIKE.sides, n0 = at(0.4, Math.cos(m), Math.sin(m)), n = [n0[0] - x, n0[1], n0[2]], l = Math.hypot(...n), o = P.length / 3;
      for (const [v, t] of [[p[0], 1], [p[1], 1], [tip, 2]]) { P.push(...v); N.push(...n.map(q => q / l)); T.push(t); } I.push(o, o + 2, o + 1);
    }
  }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); out.setAttribute('aT', new THREE.Float32BufferAttribute(T, 1)); out.setIndex(I); return out;
}

export function createFoes(S, fx, labels, target) {
  const group = new THREE.Group(), glow = new THREE.Group(), V3 = a => ({ value: new THREE.Vector3(...a) });
  // ---- the jelly
  const J = instanced(jellyGeo(), JELLY, { aP: 4, aS: 4 }), jv = /* glsl */`
    attribute vec4 aP, aS; ${BEND} uniform float uTime; varying vec3 vN; varying float vY, vW;
    void main() { vec3 p = position; float t = uTime * 5.5 + aP.w, q = 0.09 * sin(t); p.y *= 1.0 + q; p.xz *= 1.0 - q * 0.6; p.x += 0.1 * sin(t * 0.7 + 1.0) * p.y; vN = normalize(normalMatrix * normal); vY = position.y; vW = aS.y;
      p = p * aS.x; gl_Position = projectionMatrix * viewMatrix * vec4(p.x + aP.x, p.y + aP.y - drop(aP.z), p.z - aP.z, 1.0); }`;
  const jelly = still(new THREE.Mesh(J.geo, new THREE.ShaderMaterial({ uniforms: { uBend: S.uBend, uTime: S.uTime }, vertexShader: jv, fragmentShader: /* glsl */`precision highp float; varying vec3 vN; varying float vY, vW;
    void main() { vec3 n = normalize(vN); float l = dot(n, normalize(vec3(-0.5, 0.75, 0.45))), e = n.z;
      vec3 c = l > 0.45 ? vec3(0.36, 1.0, 0.32) : l > -0.05 ? vec3(0.13, 0.82, 0.25) : vec3(0.03, 0.5, 0.2);
      c = mix(c, vec3(0.0, 0.09, 0.05), step(0.972, max(dot(n, normalize(vec3(-0.36, 0.2, 1.0))), dot(n, normalize(vec3(0.36, 0.2, 1.0))))));   // (two big dark eyes)
      c = mix(c, vec3(0.93, 1.0, 0.8), step(0.93, dot(n, normalize(vec3(-0.42, 0.66, 0.62)))));                // (one hard highlight)
      c = mix(c, vec3(0.01, 0.17, 0.09), step(e, 0.3)); c *= vY < 0.1 ? 0.55 : 1.0;                             // (its own dark edge)
      gl_FragColor = vec4(mix(c, vec3(1.0), vW), 1.0); }` })));
  const jellyG = still(new THREE.Mesh(J.geo, new THREE.ShaderMaterial({ uniforms: { uBend: S.uBend, uTime: S.uTime }, vertexShader: jv, fragmentShader: 'precision highp float; varying vec3 vN; varying float vY, vW; void main() { gl_FragColor = vec4(vec3(0.05, 0.3, 0.06) * step(0.0, normalize(vN).y) + vW, 1.0); }' })));
  jelly.renderOrder = 4; group.add(jelly); glow.add(jellyG);
  // ---- the rogues: their OWN shape, spikes and edges — never the army's in another colour
  const rogue = createBots(RIVALS + BODIES, S, { colours: MAGENTA, geometry: spikeGeometry(), uGlowC: V3([1, 0.86, 0.97]), uRim: V3([1, 0.55, 0.9]) });
  rogue.U.uRun.value = 1; group.add(rogue.shadow, rogue.body); glow.add(rogue.glow);
  const RS = packSlots(RIVALS, 0.6, 0.62);
  // ---- the rocks (P3C): plain matte sandstone, dark cracks that glow WHITE as it breaks; about one in five is a PRIZE: solid polished gold, whole, with a glint — the only gold rock
  const Q = instanced(rockGeo(), BOULDERS, { aP: 4, aS: 4 }), wv = `attribute vec4 aP, aS; ${BEND} varying vec3 vN, vQ, vV; varying vec4 vS;
    void main() { float c = cos(aP.w), s = sin(aP.w); vec3 p = position, n = normal; vQ = position; p.yz = vec2(c * p.y - s * p.z, s * p.y + c * p.z); n.yz = vec2(c * n.y - s * n.z, s * n.y + c * n.z); vN = normalize(normalMatrix * n); vS = aS;
      p = p * aS.x + vec3(aP.x, aP.y - drop(aP.z), -aP.z); vec4 m = viewMatrix * vec4(p, 1.0); vV = -m.xyz; gl_Position = projectionMatrix * m; }`, crack = `
    float h3(vec3 p) { p = fract(p * vec3(0.1031, 0.1130, 0.0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
    vec3 cell(vec3 i) { return vec3(h3(i), h3(i + 17.0), h3(i + 41.0)); }
    // (the edges between the cells of the stone: how far this point is from one)
    float edge(vec3 x) { vec3 n = floor(x), f = fract(x); float a = 9.0, b = 9.0; for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec3 g = vec3(float(i), float(j), float(k)), r = g + 0.15 + 0.7 * cell(n + g) - f; float d = dot(r, r); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return sqrt(b) - sqrt(a); }`;
  // (aS: size · the hit's white · how much of it is left (1 … 0) · gold)
  const rockU = { uBend: S.uBend, uTime: S.uTime }, rocks = still(new THREE.Mesh(Q.geo, new THREE.ShaderMaterial({ uniforms: rockU, vertexShader: wv, fragmentShader: `precision highp float; uniform float uTime; varying vec3 vN, vQ, vV; varying vec4 vS; ${crack}
    void main() { vec3 n = normalize(vN), Q = normalize(vQ); float l = dot(n, normalize(vec3(-0.45, 0.8, 0.4))), e = dot(n, normalize(vV)), d = edge(Q * 1.55 + 3.0), weak = 1.0 - vS.z, w = 0.075 + 0.1 * weak; vec3 c, V = normalize(vV);
      if (vS.w > 0.5) { // (gold: smooth, mirror-bright, two hard glints; its cracks stay thin + dark)
        float s = dot(n, normalize(normalize(vec3(-0.45, 0.8, 0.4)) + V)), b = sin(n.y * 7.0 + n.x * 3.0); c = l > 0.45 ? vec3(1.0, 0.86, 0.26) : l > 0.05 ? vec3(1.0, 0.7, 0.07) : vec3(0.76, 0.42, 0.02); c = mix(c, vec3(1.0, 0.94, 0.55), 0.55 * smoothstep(0.8, 0.95, b)); c = mix(c, vec3(1.0, 1.0, 0.92), step(0.93, s)); c = mix(vec3(0.42, 0.2, 0.0), c, smoothstep(w * 0.35, w * 0.5, d)); }
      else { // (sandstone, #b08a63: matte, no glint)
        float g = 0.94 + 0.12 * h3(floor(Q * 9.0)); c = (l > 0.45 ? vec3(0.79, 0.64, 0.47) : l > 0.0 ? vec3(0.66, 0.51, 0.36) : vec3(0.43, 0.32, 0.23)) * g; c = mix(c * 0.62, c, smoothstep(w, w + 0.08, d)); vec3 in2 = mix(vec3(0.17, 0.11, 0.08), vec3(1.0), smoothstep(0.12, 0.6, weak + vS.y * 0.5)); c = mix(in2, c, smoothstep(w * 0.72, w * 0.95, d)); }
      c = mix(c, vec3(0.06, 0.035, 0.025), step(e, 0.3)); gl_FragColor = vec4(mix(c, vec3(1.0, 0.86, 0.66), vS.y), 1.0); }` })));   // (a hit lights it up warm: never gray)
  const rocksG = still(new THREE.Mesh(Q.geo, new THREE.ShaderMaterial({ uniforms: rockU, vertexShader: wv, fragmentShader: `precision highp float; varying vec3 vN, vQ; varying vec4 vS; ${crack} void main() { float w = 0.075 + 0.1 * (1.0 - vS.z), d = edge(normalize(vQ) * 1.55 + 3.0); gl_FragColor = vec4(vec3(0.85, 0.92, 1.0) * (1.0 - smoothstep(w * 0.4, w * 0.8, d)) * smoothstep(0.2, 0.7, 1.0 - vS.z) * 0.75 * (1.0 - vS.w) + vec3(0.62, 0.42, 0.05) * vS.w * 0.55 + vS.y * 0.35, 1.0); }` })));
  rocks.renderOrder = 4; group.add(rocks); glow.add(rocksG);
  // ---- GRAY STEEL: the gates' own bright steel, bolted; ONE seam glows red all round its middle (locked + bad). Never a number, never a crack
  const Pq = instanced(plateGeo(), PLATED, { aP: 4, aS: 4 }), pv = wv.replace('attribute vec4 aP, aS;', 'attribute vec4 aP, aS; attribute float aT; varying float vT;').replace('vec3 p = position, n = normal;', 'vec3 p = position, n = normal; vT = aT; if (aT > 0.5 && aS.w > 0.5) p *= 0.5;'), seam = `
    float ring(vec3 q) { return abs(q.x); }`, steelU = { uBend: S.uBend, uTime: S.uTime };
  const plates = still(new THREE.Mesh(Pq.geo, new THREE.ShaderMaterial({ uniforms: steelU, vertexShader: pv, fragmentShader: `precision highp float; uniform float uTime; varying vec3 vN, vQ, vV; varying vec4 vS; varying float vT; ${seam}
    void main() { vec3 n = normalize(vN); float l = dot(n, normalize(vec3(-0.45, 0.8, 0.4))), e = dot(n, normalize(vV)), x = ring(vQ), an = atan(vQ.z, vQ.y) * 1.27324, near = abs(fract(an) - 0.5);
      float g = l > 0.62 ? 0.84 : l > 0.2 ? 0.68 : l > -0.15 ? 0.48 : 0.32; g += 0.05 * sin(vQ.x * 60.0) * step(0.2, l);
      g = mix(g * 0.42, g, smoothstep(0.03, 0.06, abs(x - 0.66)));                                     // (the plates' edge)
      g = mix(g * 0.42, g, max(smoothstep(0.03, 0.055, 0.5 - near), 1.0 - smoothstep(0.24, 0.26, x) * (1.0 - smoothstep(0.64, 0.66, x))));   // (… and between two of them)
      float rad = length(vQ.yz), b = length(vec2((fract(an) - 0.5) * 0.7854 * rad, x - 0.44)); if (vS.w < 0.5) g *= mix(0.45, 1.0, smoothstep(0.15, 0.27, b));   // (the shade round the foot of every spike)
      vec3 c = vec3(0.95, 0.975, 1.0) * g; float sm = step(1.5, vS.z); c = mix(mix(vec3(0.13, 0.02, 0.05), vec3(1.0, 0.16, 0.22), sm * (0.45 + 0.35 * sin(an * 9.0 + uTime * 40.0))), c, smoothstep(0.2 + 0.03 * sm, 0.225 + 0.12 * sm, x)); c = mix(vec3(1.0, 0.13, 0.2), c, smoothstep(0.145, 0.165, x)); c = mix(vec3(1.0, 0.74, 0.7), c, smoothstep(0.035, 0.06, x));
      c = mix(c, vec3(0.03, 0.035, 0.06), step(e, 0.2));
      if (vT > 0.5) c = vT > 1.64 ? (l > 0.0 ? vec3(1.0, 0.13, 0.22) : vec3(0.66, 0.03, 0.1)) : l > 0.0 ? vec3(0.902, 0.929, 0.969) : vec3(0.353, 0.392, 0.47);   // (P4F: bright steel, its shaded side, the top third red)
      gl_FragColor = vec4(mix(c, vec3(1.0), vS.y), 1.0); }` })));
  const platesG = still(new THREE.Mesh(Pq.geo, new THREE.ShaderMaterial({ uniforms: steelU, vertexShader: pv, fragmentShader: `precision highp float; varying vec3 vN, vQ; varying vec4 vS; ${seam} void main() { gl_FragColor = vec4(vec3(1.0, 0.1, 0.16) * (1.0 - smoothstep(0.13, 0.2 + 0.1 * step(1.5, vS.z), ring(vQ))) * 1.1 + vS.y * 0.4, 1.0); }` })));
  plates.renderOrder = 4; group.add(plates); glow.add(platesG);
  // (RAMPAGE, P3E: gray steel once more OVER the army's gold shots — what can end you is never hidden behind them)
  const over = plates.material.clone(); over.transparent = true; over.uniforms = steelU; const platesO = still(new THREE.Mesh(Pq.geo, over)); platesO.renderOrder = 6.8; platesO.visible = false; group.add(platesO);
  // ---- the beam, the dome
  const bg = new THREE.CylinderGeometry(0.36, 1, 1, 28, 1, true); bg.translate(0, 0.5, 0);
  const BE = instanced(bg, 2, { aP: 4, aS: 4 }), beam = k => still(new THREE.Mesh(BE.geo, new THREE.ShaderMaterial({ uniforms: { uTime: S.uTime, uK: { value: k }, uC: V3(FOE.green), uNight: S.uNight }, ...ADDITIVE, side: THREE.DoubleSide,
    vertexShader: 'attribute vec4 aP, aS; varying float vY, vA; varying vec3 vN; void main() { vY = position.y; vA = aS.w; float r = aS.x; vec3 p = vec3(position.x * r + mix(aP.z, aP.x, position.y), position.y * aS.y, position.z * r - mix(aP.w, aP.y, position.y)); vN = normalize(normalMatrix * vec3(normal.x, 0.0, normal.z)); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }',
    fragmentShader: 'precision highp float; uniform float uTime, uK, uNight; uniform vec3 uC; varying float vY, vA; varying vec3 vN; void main() { float b = step(0.5, fract(vY * 5.0 - uTime * 2.6)), e = 1.0 - abs(vN.z); float a = (0.24 + 0.2 * b + 0.5 * e * e) * vA; vec3 c = mix(uC, vec3(1.0), 0.35 * b + 0.3 * e); gl_FragColor = vec4(c * a * uK, a * mix(0.95, 0.5, uNight)); }' })));
  const beamM = beam(1), beamG = beam(0.8); beamM.renderOrder = 7; beamG.renderOrder = 7; group.add(beamM); glow.add(beamG);
  const dU = { uTime: S.uTime, uAt: { value: new THREE.Vector4() }, uA: { value: 0 }, uNight: S.uNight }, dome = still(new THREE.Mesh(new THREE.SphereGeometry(1, 36, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.ShaderMaterial({ uniforms: dU, ...ADDITIVE,
    vertexShader: 'uniform vec4 uAt; varying vec3 vN, vP; void main() { vP = position; vec3 p = position * vec3(uAt.z, uAt.z * 0.62, uAt.w); vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * viewMatrix * vec4(p.x + uAt.x, p.y, p.z - uAt.y, 1.0); }',
    fragmentShader: 'precision highp float; uniform float uTime, uA, uNight; varying vec3 vN, vP; void main() { float e = 1.0 - abs(normalize(vN).z), h = step(0.86, max(fract(vP.x * 4.0 + vP.z * 2.3), fract(vP.z * 4.6))), s = smoothstep(0.1, 0.0, abs(fract(vP.y - uTime * 0.6) - 0.5)); float a = (0.07 + 0.85 * pow(e, 2.6) + 0.13 * h + 0.16 * s) * uA; gl_FragColor = vec4(mix(vec3(0.25, 0.85, 1.0), vec3(1.0), e * 0.6) * a, a * mix(0.9, 0.4, uNight)); }' })));
  dome.renderOrder = 9; dome.visible = false; group.add(dome);
  // ---- the pods (P4B: pods.js) · the models: they arrive when they arrive (a thing without its model still has its number + its ring)
  const pods = createPods(S), ship = createUfo(S, fx, target), men = createBrutes(S, fx), stream = createStreamView(rogue, RIVALS + BODIES, fx, labels, S, BOT_K), flood = createFloodView(rogue, RIVALS + BODIES, fx, BOT_K, stream.stain), bar = createBarrierView(rogue, RIVALS + BODIES, fx, labels, S, BOT_K, stream.stain); group.add(stream.mesh, bar.group); glow.add(bar.glow); group.add(pods.group, ship.group, men.group); glow.add(pods.glow, ship.glow, men.glow);

  // ---- a thing's own picture: its smoothed place, the light of a hit, how many of its bodies stood at the start
  const idle = [], seen = new Map(), dying = [], thrown = [], held = [];
  let jn = 0, rn = 0, wn = 0, sn = 0, bn = 0, tick = 0;
  const vis = T => {
    let v = seen.get(T.id); if (!v) { v = { x: T.x / FP, f: 0, hp: T.hp, hit: 0, n0: 0, alive: 0, spots: null, r: 0, on: 0, t: 0, see: 0, now: 0 }; seen.set(T.id, v); }
    v.on = tick; return v;
  };
  /** a jelly crowd's places: spread over its patch, the nearest to the army LAST (the first to go) */
  function spots(T) {
    const w = T.w / FP, d = BLOB_D / FP, n = Math.min(T.hp, Math.max(6, Math.min(64, Math.round(w * d * 4 / 0.2)))), L = [], wall = w > 3;
    for (let i = 0; i < n; i++) { let a = (0.5 + i * 0.7548777) % 1 * 2 - 1, b = (0.5 + i * 0.5698403) % 1 * 2 - 1; if (!wall) { const r = Math.sqrt((i + 0.5) / n), g = i * 2.39996; a = Math.cos(g) * r; b = Math.sin(g) * r; } L.push([a * (w - 0.2), b * (d + 0.1), 0.86 + (i * 0.618 % 1) * 0.36]); }
    return L.sort((p, q) => q[1] - p[1]);
  }
  const STARS = [1, 0.93, 0.62], near = [], two = [], man = [0, 0, -9];   // (the three nearest under MEGA BOT · where a brute's number stood)
  const numCap = f => Math.max(19, Math.min(33, 36 - f * 0.55));
  const at = new Float32Array(2), gs = new Float32Array(16), us = new Float32Array(24); let gn = 0, un = 0;
  /** TWO NUMBERS NEVER STACK, and the gate's wins: a thing's own number fades while it would lie on a pair's sign → how much of it shows (`y2`: what reaches down to there — a pod's icon + its number go together) */
  function see(v, y, cap, dt, y2 = y) {
    let cov = 0; for (let i = 0; i < gn; i++) if (y2 > gs[i * 2] - cap * 0.5 && y < gs[i * 2 + 1] + cap * 0.3) cov = 1;
    if (v.now !== tick) { v.now = tick; v.see += ((cov ? 0 : 1) - v.see) * Math.min(1, dt * 14); } return v.see;
  }
  /** ONE FRAME: the run, `y` = the army's distance, `a` = the part of a tick gone by, `place(x, y, f, out)` → css px, `army` = { x, half (units), kin }, `strays` ← the idle bots */
  function frame(run, y, dt, time, a, place, army, strays, left = 1, zapped = null) {
    army.y = y;
    tick++; jn = rn = wn = sn = bn = 0; let sN = 0;
    pods.begin(); ship.begin(); men.begin(); const lit = !!run.aims || run.rows.some(r => r.l && r.y > run.y);   // (`aims`: the lab's ?show=target, a road without pairs)
    gn = un = 0; const veil = veiled(run); for (const r of run.rows) { const f = r.y / FP - y; if (!r.l || r.i === veil || f < 0 || f > 46 || gn > 7) continue; place(0, GATE_H, f, at); gs[gn * 2] = at[1]; place(0, 0, f, at); gs[gn * 2 + 1] = at[1]; gn++; }   // (the gates' signs on the screen)
    // (MEGA BOT breaks a dozen things a second: only the three nearest say their numbers, the rest are just hit)
    near.length = 0; if (isMega(run)) for (const T of run.things) if (T.st < 9 && T.hp > 0 && T.y > run.y && (T.k === BLOB || T.k === ROGUES || T.k === BRUTE || T.k === ROCK)) { near.push(T.y); near.sort((p, q) => p - q); if (near.length > 3) near.length = 3; }
    // (P3E: round a brute only the two nearest crowds say theirs — six numbers of one size told nothing)
    two.length = 0; if (run.things.some(T => T.k === BRUTE && T.st < 9 && T.y - run.y < 24000)) for (const T of run.things) if (T.k === BLOB && T.st < 9 && T.hp > 0 && T.y > run.y - 300) { two.push(T.y); two.sort((p, q) => p - q); if (two.length > 2) two.length = 2; }
    // (THE WALL, P3G: while it stands before you, only ITS numbers: what rolls behind it says its own once the wall is here)
    let wallY = run.wl && run.wl.k === 1 ? run.wl.y : 1e12; for (const T of run.things) if (T.k === ROCK && T.r && T.y - run.y > 2500 && T.y < wallY) wallY = T.y;
    for (const T of run.things) {
      if (T.st >= 10 || T.k === LASER) continue;   // (it broke this tick)
      let f = T.y / FP - y; if (f > 46 || f < -9) continue;
      const v = vis(T), hp = T.hp; v.ly = T.y / FP; const fresh = v.on === tick && !v.t; if (fresh) v.pop = f < 36 ? 0 : 1; v.t += dt; v.pop = Math.min(1, v.pop + dt * 5);
      if (T.hp < v.hp) { v.hit = 1; v.hp = T.hp; } else v.hit = Math.max(0, v.hit - dt * 7);
      v.x = fresh ? T.x / FP : v.x + (T.x / FP - v.x) * Math.min(1, dt * 16);
      let come = Math.min(1, (44 - f) / 5) * left * v.pop * (2 - v.pop);   // (what comes to life in sight — MEGA BOT's waves — springs up, never blinks in)
      if (left <= 0) continue; const cap = numCap(Math.max(0, f)), white = v.hit > 0 ? 0.18 + 0.22 * (0.5 + 0.5 * Math.sin(time * 60)) * v.hit : 0;
      let al = Math.min(1, come * 1.4) * left, ly = T.k === BLOB ? 1.35 : 0.95, lf = f, lx = v.x, tag = hp > 0 && T.st < 9, shown = hp;
      if (T.k === BLOB) {
        if (!v.spots) { v.spots = spots(T); v.n0 = Math.max(1, hp); v.alive = v.spots.length; }
        const live = Math.max(hp > 0 ? 1 : 0, Math.ceil(v.spots.length * Math.min(1, hp / v.n0)));
        for (; v.alive > live; v.alive--) { const s = v.spots[v.alive - 1]; fx.sparks(4, v.x + s[0], 0.4, f + s[1], 3, FOE.green, { up: 3.4, life: 0.4 }); }
        const k0 = (T.w > 3000 ? 0.92 : 0.8) * Math.min(1.1, 0.55 + 6 / v.spots.length) * 1.02;
        for (let i = 0; i < live && jn < JELLY; i++, jn++) { const s = v.spots[i], o = jn * 4; J.a.aP.array.set([v.x + s[0], 0, f + s[1], i * 2.1], o); J.a.aS.array.set([k0 * s[2] * come, white * 0.4, 0, 0], o); }
      } else if (T.k === ROGUES) {
        if (v.m !== T.m) { v.m = T.m; v.spots = null; v.hp = hp; v.hit = 0; }   // (P4I-2: the rules made it fit his army, far away: a smaller squad, not a hit one)
        // (PINK SHRINKS, P4F: at most ROG of them are drawn, so above that a drawn one stands for several — as many as its health at first sight says. The FRONT row falls first, bursts, the rest closes up to where the rules have the
        //  group's front; the group is as wide as the rules have it, a body is as big as it was)
        if (!v.spots) { const m = Math.max(hp, T.m || 0), n = Math.min(ROG, m), L = []; for (let i = 0; i < n; i++) L.push([RS[i * 2], RS[i * 2 + 1]]); v.spots = L.sort((p, q) => q[1] - p[1]); v.n0 = Math.max(1, m); v.big = m > n ? halfWidth(m) / halfWidth(n) : 1 + 0.3 * (1 - Math.sqrt(m / ROG)); v.reach = halfWidth(m) / FP; v.alive = Math.ceil(n * Math.min(1, hp / v.n0)); v.r = 1; v.up = 0; }
        const n = Math.max(hp > 0 ? 1 : 0, Math.ceil(v.spots.length * Math.min(1, hp / v.n0))), wide = Math.max(0.25, halfWidth(Math.max(1, hp)) / FP / v.reach), S0 = v.spots; v.r += (wide - v.r) * (fresh ? 1 : Math.min(1, dt * 5));
        for (let k = 0; v.alive > n; v.alive--) if (k++ < 6) { const s = S0[v.alive - 1]; stream.fall(v.x + s[0] * v.big * v.r, y + f + s[1] * v.big + v.up, 0, 0, v.alive, 1.5 * v.big); }   // (P4L: it flashes white, pops up a little, then bursts: a kill is seen)
        const front = n ? S0[n - 1][1] * v.big : 0, up = S0.length > 8 ? Math.min(0, -v.reach * wide - front) : 0; v.up += (up - v.up) * (fresh ? 1 : Math.min(1, dt * 7));
        for (let i = 0; i < n && rn < RIVALS; i++, rn++) { const o = rn * 4; rogue.P[o] = v.x + S0[i][0] * v.big * v.r; rogue.P[o + 1] = 0; rogue.P[o + 2] = f + S0[i][1] * v.big + v.up; rogue.P[o + 3] = i * 1.7; rogue.F[o] = 0; rogue.F[o + 1] = BOT_K * 1.5 * v.big * (0.94 + (i * 0.618 % 1) * 0.12) * come; rogue.F[o + 2] = white * 0.5; rogue.F[o + 3] = 0; }   // (half the light of any other hit, P4G: the bodies that fall are seen)
        ly = 1.3;
      } else if (T.k === UFO) {
        // THE VILLAIN: while he hunts he hangs high up the page, out of reach, no number; in the swoop his number is ALWAYS his health — what he stole is in his tank
        const p = ship.frame(T, v, a, dt, time, place, army, lit, white * 0.3, left); v.tx = p.x; v.ty = p.y; v.tz = p.f; v.ts = p.s; v.got = T.got;
        if (T.st === 3 && bn < 2) { const q = bn * 4, on = Math.min(1, T.tm / 8, (UF.on - T.tm) / 6), r = UF.beam / FP; fx.zone(p.x, 0.3, r, 0.012, FOE.green, 0.75 * on); BE.a.aP.array.set([p.x, p.f, p.x, 0.3], q); BE.a.aS.array.set([r, p.y - 0.95 * p.s, 0, on], q); bn++; }
        lx = p.x; ly = p.y + 0.95 * p.s; lf = p.f; tag = T.st === 3 || T.st === 2 && T.tm > UF.down * 0.6; al = 1;
      } else if (T.k === BRUTE) {
        const p = men.frame(T, v, a, dt, time, f, white * 0.3, zapped && zapped.k > 0 && zapped.ids.includes(T.id) ? zapped.k : 0, come, run.t + a); v.tx = p.x; v.ty = p.y; v.tz = p.f; v.ts = p.s; v.r2 = T.r;
        if (p.walks && p.foot && p.f < 30) { fx.puffs(2, p.x, 0.1, p.f - 0.3, 1.6, DUST, { wide: 1.8, up: 0.5, life: 0.45, size: 0.7, cold: true }); fx.ring(p.x, p.f, 3.2, 0.28, DUST); if (p.f < 17) army.stomp = 1; }
        if (v.push > 0.25 && p.walks && dt > 0 && (v.sk = (v.sk || 0) + dt) > 0.05) { v.sk = 0; fx.puffs(1, p.x + (tick & 1 ? 0.55 : -0.55), 0.05, p.f - 0.5, 1, DUST, { wide: 0.3, up: 0.6, life: 0.35, size: 0.6, cold: true }); if (run.mini > 0) fx.sparks(3, p.x, 1.5, p.f - 0.8, 6, [1, 0.8, 0.45], { wide: 1.3, up: 3.5, life: 0.35 }); }
        if (T.st === 4 && v.dizzy > 0.3) for (let i = 0; i < 3; i++) { const an = time * 4.6 + i * 2.0944; fx.star(p.x + Math.cos(an) * 1.25, p.y + 2.6 * p.s + 0.28 * Math.sin(an * 2), p.f + Math.sin(an) * 0.5, 1.3 * v.dizzy, Math.sin(time * 5 + i) * 0.4, STARS); }   // (stunned: stars round his head)
        // (P3E: his number stands OVER his head, never on what you shoot at: he leans + sways, it goes with him)
        lx = p.x; ly = (v.door ? 1.7 : T.st === 4 ? 3.8 : 3.5) * p.s + p.y; lf = p.f - 0.85 * p.s; tag = hp > 0 && T.st < 9;
        if (v.door) { v.ox = (v.ox || 0) + ((p.open || 0) - (v.ox || 0)) * (fresh ? 1 : Math.min(1, dt * 12)); v.oy = (v.oy || 0) + ((T.st > 2 ? 0 : doorUp(T) ? 1.75 : 1) - (v.oy || 0)) * (fresh ? 1 : Math.min(1, dt * 12)); lx += v.ox * 1.05 * p.s; ly += v.oy * 2.55 * p.s; if (T.st === 3) ly = 3.4 * p.s; if (T.st === 4) ly = 3.8 * p.s; }   // (THE DOOR, P3E: the number stands over the half you can hit, never on it; over the door while it is up — in the charge over his head: nothing hurts him)
      } else if (T.k === ROCK) {
        // (it rolls: as far as it went, less the ground's own way; its number faces you on its front)
        // (THE WALL, P3G: four in a row, slower, side by side one wall across the road; no number before the rules have set them)
        const wl = T.r > 0, r = wl ? WALL_R : ROCK_W / FP, roll = wl ? WALL.v : ROCK_V, told = !wl || run.wi === Math.floor(T.id / 16); if (told && v.told !== told) { v.told = told; v.n0 = Math.max(1, T.n0); v.hp = hp; v.num = null; v.sg = 0; v.hit = 0; }
        if (!v.n0) v.n0 = Math.max(1, T.n0); const turn = (T.tm + (T.tm ? a : 0)) * roll / FP / r;
        if (wn < BOULDERS) { Q.a.aP.array.set([T.x / FP + (wl ? 0.05 * v.hit * Math.sin(time * 71) : 0), r * 0.94, f - (T.tm ? a * roll / FP : 0), turn + T.id % 7], wn * 4); Q.a.aS.array.set([r * 1.02 * come, white * 0.8, hp / v.n0, T.v ? 1 : 0], wn * 4); wn++; }
        // (a hit takes several off: the number whirs down through what is between)
        v.num = fresh || v.num == null ? hp : Math.max(hp, v.num - Math.max(12, (v.num - hp) * 13) * dt); shown = Math.ceil(v.num);
        const near = Math.max(0, Math.min(1, 1 - f / 9)); lx = T.x / FP; ly = r * (1.05 + 0.75 * near); lf = f - r * (0.9 - 0.45 * near); if (!told) tag = false;   // (seen from above as it comes near: the number stays on its middle)
      } else if (T.k === STEEL) {
        const r = ROCK_W / FP, V = T.v || ROCK_V, on = T.tm ? a * V / FP : 0, turn = (T.tm + (T.tm ? a : 0)) * V / FP / r, fast = T.v ? 2 : 1; tag = false;
        // (THE AVALANCHE, P4I: three times as fast — its red seam smears, dust + sparks fly behind it, the road jumps a little as each row goes by)
        if (T.v && T.tm && dt > 0) { const g = f - on; if (g < 34 && g > -3 && (v.dust = (v.dust || 0) + dt) > 0.06) { v.dust = 0; fx.puffs(1, T.x / FP + (tick % 5 - 2) * 0.3, 0.15, g + 0.9, 1.1, DUST, { wide: 0.9, up: 1.3, life: 0.42, size: 0.95, cold: true }); fx.sparks(1, T.x / FP + (tick % 3 - 1) * 0.6, 0.12, g + 0.4, 3.4, [1, 0.16, 0.22], { wide: 0.5, up: 2.2, life: 0.3 }); } if (g < 0 && !v.by0) { v.by0 = 1; army.stomp = 1.6; } }
        if (sn < PLATED) { Pq.a.aP.array.set([T.x / FP, r * 0.98, f - on, turn + T.id % 7], sn * 4); Pq.a.aS.array.set([r * come, 0, fast, 0], sn * 4); sn++; }
        // (P3E: two that touch are ONE roller: a third drum fills the gap between them, so a row reads as one wall with one open half)
        for (const O of run.things) if (O.k === STEEL && O.st < 9 && O.x > T.x && O.x - T.x < 2.6 * T.w && Math.abs(O.y - T.y) < 60 && sn < PLATED) { Pq.a.aP.array.set([(T.x + O.x) / 2 / FP, r * 0.98, f - on, turn + T.id % 7], sn * 4); Pq.a.aS.array.set([r * 0.8 * come, 0, fast, 1], sn * 4); sn++; break; }
      } else if (T.k === POD) {
        if (!T.st) {
          if (f < -0.2) { const left = Math.max(0, 1 + (f + 0.2) / 0.7); come = Math.min(come, left); al *= left; }   // (one that was not opened in time is swept away)
          // (what it holds on the upper half of its glass, its hits on the lower one: as big as the glass is on the page, never too small to read)
          const s = podSize(T.v), up = 0.04 + Math.abs(Math.sin(time * 3)) * 0.05; pods.put(v.x, up, f, 0.1 * Math.sin(time * 1.1), s * come, white * 0.5);
          const ff = f - SIDE * s; place(lx, up + GLASS[0] * s, ff, at); const low = at[1]; if (T.y > wallY) continue; place(lx, up + GLASS[1] * s, ff, at); const H = Math.max(34, low - at[1]), mid = low - (low - at[1]) / 2, see1 = al * see(v, mid - H / 2, cap, dt, low), big = T.v === MEGA, c = Math.max(16, Math.min(33, H * (big ? 0.27 : 0.32)));
          labels.icon(T.v, at[0], mid - H * (big ? 0.17 : 0.2), Math.max(26, H * (big ? 0.7 : 0.56)), POD_INK, see1); labels.num(shown, at[0], mid + H * (big ? 0.31 : 0.27), c * (1 + 0.1 * v.hit), POD_INK, see1); continue;
        } else {
          // (what came out of it: the icon, turning up + down over a ring on the causeway, waiting to be touched)
          tag = false; fx.zone(v.x, f, 0.85, 0.01, [0.3, 0.92, 1], 0.9); place(v.x, 1.05 + Math.sin(time * 4) * 0.14, f, at); labels.icon(T.v, at[0], at[1], 52, BLUE, 1);
        }
      } else if (T.k === STRAY) {
        const G = idle[sN] || (idle[sN] = {}); strays[sN] = G; sN++; G.x = v.x; G.f = f; G.n = Math.min(12, T.v); G.t = time; G.id = T.id % 7; G.s = Math.max(1.05, army.kin * 0.95) * come;
        tag = false; place(v.x, 1.5, f, at); labels.num(T.v, at[0], at[1] - 4, cap * 0.8, BLUE, al * see(v, at[1] - 4, cap, dt), 10);
      }
      if (tag && T.k === ROCK && f > 15) for (const O of run.things) if (O.k === ROCK && O !== T && O.st < 9 && O.y < T.y && T.y - O.y < 9 * FP && Math.abs(O.x - T.x) < ROCK_W) { al *= Math.max(0, 1 - (f - 15) / 3); break; }   // (two in a row far away: the near one's number only)
      if (tag) { v.bw = (v.bw ?? (T.y > wallY + 500 ? 1 : 0)) + ((T.y > wallY + 500 ? 1 : 0) - (v.bw ?? 0)) * Math.min(1, dt * 10); al *= 1 - v.bw; if (al < 0.05) continue; }
      if (tag && f < -1) al *= Math.max(0, 1 + (f + 1) / 1.2);   // (it is past the leader: its number never lies on the army's own count)
      if (tag && near.length === 3 && T.k !== UFO) { v.far = (v.far ?? 0) + ((T.y > near[2] ? 1 : 0) - (v.far ?? 0)) * Math.min(1, dt * 12); al *= 1 - v.far; if (al < 0.05) continue; }
      if (tag && two.length === 2 && T.k === BLOB) { v.far = (v.far ?? 0) + ((T.y > two[1] ? 1 : 0) - (v.far ?? 0)) * Math.min(1, dt * 12); al *= 1 - v.far; if (al < 0.05) continue; }
      if (tag) {
        // (the number stands over its enemy's head)
        const lift = T.k === ROCK || T.k === POD || T.k === UFO || T.k === BRUTE ? 0 : cap * 0.5; place(lx, ly, lf, at); at[1] -= lift;
        // (the brute's own number wins: what stands beside him says nothing while it would lie on him)
        if (T.k === BRUTE) { man[0] = at[0]; man[1] = at[1]; man[2] = tick; } else if (tick - man[2] < 3 && T.k !== UFO) { v.by = (v.by || 0) + ((Math.abs(at[0] - man[0]) < cap * 2.1 && at[1] < man[1] + cap * 0.5 + 25 && at[1] > man[1] - cap * 2.9 ? 1 : 0) - (v.by || 0)) * Math.min(1, dt * 14); al *= 1 - v.by; if (al < 0.05) continue; }
        // (THE WALL: four numbers side by side; where they would touch, every second one stands a line higher)
        if (T.k === ROCK && T.r) { const x0 = at[0], y0 = at[1], c = cap * 0.92; place(lx + 2.25, ly, lf, at); const want = (v.wide || c * 1.6) + 9 > at[0] - x0 ? 1 : 0; at[0] = x0; at[1] = y0; v.sg = v.t < 0.1 ? want : (v.sg || 0) + (want - (v.sg || 0)) * Math.min(1, dt * 9); if (T.x === -1125 || T.x === 3375) at[1] -= v.sg * c * 1.16; v.wide = labels.num(shown, at[0], at[1], c * (1 + 0.1 * v.hit), INK[ROCK], al * see(v, at[1], cap, dt)); continue; }
        if (T.k !== BRUTE) for (let i = 0; i < un; i++) if (Math.abs(us[i * 2] - at[0]) < cap * (shown > 99 ? 2.4 : 1.7) && Math.abs(us[i * 2 + 1] - at[1]) < cap) at[1] = us[i * 2 + 1] - cap * 1.08;   // (two enemies side by side: one number over the other)
        if (un < 12) { us[un * 2] = at[0]; us[un * 2 + 1] = at[1]; un++; }
        labels.num(shown, at[0], at[1], (T.k === BRUTE ? 1.4 * Math.max(29, cap * 1.08) : T.k === UFO ? Math.max(29, cap * 1.08) : cap) * (T.k === ROCK ? 0.92 : 1) * (1 + 0.1 * v.hit), INK[T.k], al * see(v, at[1], cap, dt));
      }
    }
    strays.length = sN; rn = flood.frame(run, y, dt, a, rn, army.x, army.half); rn = stream.frame(run, y, dt, a, place, rn, army.x, army.half); rn = bar.frame(run, y, dt, a, place, rn, see);
    // (shot down: he falls first — the UFO spins on to the road, the brute goes down on his knees; the burst is view.js's)
    for (let i = dying.length - 1; i >= 0; i--) { const g = dying[i]; g.t += dt / g.d; g.f -= (y - g.y0) * 0.6; g.y0 = y; if (g.t >= 1) { dying.splice(i, 1); continue; } if (g.k === UFO) ship.fall(g, g.t, time); else if (g.fly) men.toss(g, g.t); else men.fall(g, g.t, time); }
    // (THE SLAM threw them, P3E: rocks, gray steel + jelly fly up and over the rail)
    for (let i = thrown.length - 1; i >= 0; i--) {
      const g = thrown[i]; g.t += dt; if (g.t > 1.1) { thrown.splice(i, 1); continue; } g.f -= (y - g.y0) * 0.5; g.y0 = y; const px = g.x + g.vx * g.t, py = Math.max(-9, g.vy * g.t - 11 * g.t * g.t), r = ROCK_W / FP, sp = g.r + g.t * 9;
      if (g.k === STEEL && sn < PLATED) { Pq.a.aP.array.set([px, r + py, g.f + g.t * 2, sp], sn * 4); Pq.a.aS.array.set([r, Math.max(0, 0.7 - g.t * 5), 1, 0], sn * 4); sn++; }
      else if (g.k === ROCK && wn < BOULDERS) { Q.a.aP.array.set([px, r + py, g.f + g.t * 2, sp], wn * 4); Q.a.aS.array.set([r, Math.max(0, 0.7 - g.t * 5), 0.4, g.g], wn * 4); wn++; }
      else if (g.k === BLOB && jn < JELLY) { J.a.aP.array.set([px, py, g.f + g.t * 2, sp], jn * 4); J.a.aS.array.set([g.s, Math.max(0, 0.6 - g.t * 5), 0, 0], jn * 4); jn++; }
    }
    // (THE ARMY SAVES YOU, P4B: what came at him is still seen until its blow lands — pushed back a step by the bots that jump in)
    for (const g of held) { g.f -= y - g.y0; g.y0 = y; const r = ROCK_W / FP * (g.w ? WALL_R : 1), px = g.x, pf = g.f; if (g.k === STEEL && sn < PLATED) { Pq.a.aP.array.set([px, r * 0.98, pf, g.r], sn * 4); Pq.a.aS.array.set([r, 0, 1, 0], sn * 4); sn++; } else if (g.k === ROCK && wn < BOULDERS) { Q.a.aP.array.set([px, r * 0.94, pf, g.r], wn * 4); Q.a.aS.array.set([r * 1.02, 0, 0.7, 0], wn * 4); wn++; } }
    pods.end(); ship.end(); men.end(dt);
    if (tick % 60 === 0) for (const [id, v] of seen) if (v.on < tick - 30) seen.delete(id);
    J.geo.instanceCount = jn; jelly.visible = jellyG.visible = jn > 0; if (jn) { upload(J.a.aP, jn * 4); upload(J.a.aS, jn * 4); }
    rogue.done(rn);
    Q.geo.instanceCount = wn; rocks.visible = rocksG.visible = wn > 0; if (wn) { upload(Q.a.aP, wn * 4); upload(Q.a.aS, wn * 4); }
    Pq.geo.instanceCount = sn; plates.visible = platesG.visible = sn > 0; platesO.visible = sn > 0 && raging(run); if (sn) { upload(Pq.a.aP, sn * 4); upload(Pq.a.aS, sn * 4); }
    BE.geo.instanceCount = bn; beamM.visible = beamG.visible = bn > 0; if (bn) { upload(BE.a.aP, bn * 4); upload(BE.a.aS, bn * 4); }
  }
  return {
    group, glow, frame, INK, ufo: ship, brute: men, flooded: () => flood.drawn(), stream, clear() { seen.clear(); flood.clear(); stream.clear(); bar.clear(); dying.length = thrown.length = held.length = 0; },
    /** THE ARMY SAVES YOU: these stay where they are (`k` at [x …], f ahead) … · … pushed back to `f` · the blow has landed: they are gone → where they were */
    hold(k, xs, f, y, w = 0) { held.length = 0; for (const x of xs) held.push({ k, x, f, y0: y, r: 0.4, w }); }, push(f) { for (const g of held) if (g.f < f) g.f = f; }, letGo() { const out = held.slice(); held.length = 0; return out; },
    /** THE SLAM threw it: `k` at (x, f), `m` bodies of it */
    fling(k, x, f, y, m = 1, gold = 0) { for (let i = 0; i < m && thrown.length < 26; i++) { const d = (x + (i % 3 - 1) * 0.5) > 0 ? 1 : -1, z = (thrown.length * 0.618) % 1; thrown.push({ k, x: x + (m > 1 ? (i / m - 0.5) * 2.4 : 0), f: f + (m > 1 ? z - 0.5 : 0), vx: d * (3.5 + 3.5 * z), vy: 8.5 + 2.5 * z, t: 0, y0: y, r: z * 6, g: gold ? 1 : 0, s: 0.8 + 0.3 * z }); } },
    /** one of the two hunters is shot down: he takes `d` s to fall → where he stands [x, y, f], or null when he was never drawn (then he bursts at once) */
    fall(id, k, d, y, fly = 0) { const v = seen.get(id); if (!v || v.tx == null) return null; dying.push({ k, x: v.tx, y: v.ty, f: v.tz, s: v.ts, roll: v.roll || 0, dir: v.tx > 0 ? -1 : 1, v, got: v.got || 0, r: v.r2 || 0, t: 0, d, y0: y, fly }); return [v.tx, v.ty, v.tz]; },
    /** the shield's dome over the army (its middle, how wide + how long), `k` 0 … 1 */
    shield(k, x, f, w, l) { dome.visible = k > 0.01; if (k > 0.01) { dU.uAt.value.set(x, f, w, l); dU.uA.value = k; } },
    /** where a thing is on the screen's world: [x, y, f] (the arc + the rockets go there) */
    spot(T, y, out) { const v = seen.get(T.id), f = T.y / FP - y; if (v && v.tx != null) { out[0] = v.tx; out[1] = T.k === BRUTE ? 1.7 : v.ty; out[2] = v.tz; return out; } out[0] = v ? v.x : T.x / FP; out[1] = 0.6; out[2] = f; return out; },
    /** … or where one that is gone now stood (a strike's last target) */
    last(id, y, out) { const v = seen.get(id); if (!v || v.ly == null) return false; if (v.tx != null) { out[0] = v.tx; out[1] = 1.6; out[2] = v.tz; return true; } out[0] = v.x; out[1] = 0.6; out[2] = v.ly - y; return true; },
    /** THE WARM-UP: one of everything drawn once before a run (its picture, its numbers + its program are on the GPU then) → a function that puts it all away */
    warm() {
      const on = [jelly, jellyG, rocks, rocksG, plates, platesG, platesO, beamM, beamG, dome, rogue.body, rogue.shadow, rogue.glow], was = on.map(m => m.visible); for (const m of on) m.visible = true;
      for (const g of [J.geo, Q.geo, Pq.geo, BE.geo]) g.instanceCount = 1; rogue.done(1); pods.warm(); ship.warm(); men.warm(); const cool = stream.warm(), cold = bar.warm();
      return () => { cool(); cold(); on.forEach((m, i) => { m.visible = was[i]; }); for (const g of [J.geo, Q.geo, Pq.geo, BE.geo]) g.instanceCount = 0; rogue.done(0); pods.begin(); pods.end(); ship.cool(); men.cool(); };
    },
    tris: () => ({ jelly: J.geo.index ? J.geo.index.count / 3 : 0, models: { [POD]: pods.tris, [UFO]: ship.tris(), [BRUTE]: men.tris() } }),
    dispose() { pods.dispose(); ship.dispose(); men.dispose(); stream.dispose(); bar.dispose(); for (const g of [J.geo, Q.geo, Pq.geo, BE.geo, dome.geometry]) g.dispose(); },
  };
}
