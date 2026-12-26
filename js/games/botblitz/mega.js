// BOT BLITZ — MEGA BOT, the picture (docs/botblitz.md "MEGA BOT"): his seven parts on their pivots (assets/botblitz/models/megabot.glb), posed here: the walk, the
// cannon's kick, THE GROUND SLAM's jump, THE MISSILE STORM's two launchers (built here: his shoulders can't open), the join + the last second's glow. One geometry, one set of seven matrices, three draws. DECORATION: the rules know only how wide he is.
import * as THREE from 'three';
import { rigParts } from './model.js';
import { ADDITIVE, still, hull } from './glsl.js';
import { WAVES } from './tuning.js';

/** his size on the causeway (4.79 → 3.75 units tall: P3A, the owner — a quarter bigger) · the arms turned in, so he LOOKS as narrow as the rules say */
export const MEGA_SIZE = 0.78, TUCK = 0.36;
/** the cannon's mouth from his middle (units: across, up, ahead) once he runs away from you */
export const MUZZLE = Object.freeze([0.9, 3.34, 0.9]);
/** the launchers' mouths from his middle (units: across, up, behind him) */
export const RACK = Object.freeze([1.2, 4.15, 0.75]);
const smooth = t => { const u = t < 0 ? 0 : t > 1 ? 1 : t; return u * u * (3 - 2 * u); }, mix = (a, b, t) => a + (b - a) * t;
/** THE JUMP by the tick `p` of a slam (tuning.js#WAVES[1]): he crouches, goes up with both fists over his head, comes down on them at `land`, stays pressed, stands up → { h: how high (units), sq: pressed 0 … 1, arms, torso, tuck, busy } */
export function slamPose(p, o = {}) {
  const L = WAVES[1].land, u = Math.max(0, Math.min(1, (p - 9) / (L - 9))), down = p >= L ? Math.exp(-(p - L) / 5.5) : 0, crouch = smooth((p - 2) / 6) * (1 - smooth((p - 8) / 3)), A = smooth((p - 6) / 8), D = smooth((p - L + 5) / 5), R = smooth((p - L - 8) / 12);
  o.h = 2.35 * Math.sin(Math.PI * Math.pow(u, 0.8)); o.sq = Math.max(down, crouch * 0.6); o.long = u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0;
  o.arms = mix(mix(mix(-0.12, -2.95, A), -1.0, D), -0.12, R); o.torso = mix(mix(0.1, -0.24, A), 0.6, D) * (1 - R) + 0.1 * R; o.tuck = o.long; o.busy = smooth((p - 1) / 3) * (1 - R); return o;
}
const NAMES = ['torso', 'head', 'arm_L', 'arm_R', 'leg_L', 'leg_R', 'cannon'];

/** (until his file is here — or for ever, when it can't be had — the army stays drawn as it is, only narrow: view.js) */
export function createMega(S) {
  const g = rigParts(S, NAMES);
  const { M, pivot, group, glow } = g, root = new THREE.Matrix4(), hip = new THREE.Vector3(), a = new THREE.Matrix4(), b = new THREE.Matrix4(), e = new THREE.Euler();
  const shadow = still(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: { uAt: { value: new THREE.Vector4() }, uK: S.uShadow }, ...ADDITIVE, side: THREE.DoubleSide, vertexShader: 'uniform vec4 uAt; varying vec2 vQ; void main() { vQ = position.xy * 2.0; gl_Position = projectionMatrix * viewMatrix * vec4(uAt.x + position.x * uAt.z, 0.014, -uAt.y + position.y * uAt.w, 1.0); }',
    fragmentShader: 'uniform float uK; varying vec2 vQ; void main() { float d = length(vQ); if (d > 1.0) discard; gl_FragColor = vec4(0.0, 0.01, 0.05, 1.0) * (uK * 1.2 * (1.0 - smoothstep(0.6, 0.98, d))); }' })));
  shadow.renderOrder = 2; group.add(shadow);
  /** a part = its parent's place, its own pivot, its turn (and a slide along z) */
  const put = (i, on, rx, ry, rz, dz = 0) => { const p = pivot[i]; e.set(rx, ry, rz); a.makeRotationFromEuler(e); a.setPosition(p[0], p[1], p[2] + dz); M[i].multiplyMatrices(on, a); };
  // ---- THE LAUNCHERS: a white-edged navy box behind each shoulder, six dark mouths with a blue ring on its top, tilted ahead
  const rack = rackGeo(), rackM = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uWhite: g.U.uWhite }, vertexShader: 'attribute vec3 color; varying vec3 vC, vN; void main() { vC = color; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'precision highp float; uniform float uWhite; varying vec3 vC, vN; void main() { float l = dot(normalize(vN), vec3(-0.55, 0.78, 0.28)); gl_FragColor = vec4(mix(vC * (l > 0.45 ? 1.12 : l > 0.0 ? 0.88 : 0.6), vec3(1.0), uWhite), 1.0); }' });
  const rackE = hull(rack, 0.05), racks = [-1, 1].map(s => { const o = new THREE.Group(); for (const [q, m] of [[rackE, new THREE.ShaderMaterial({ uniforms: { uInk: S.uInk }, vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uInk; void main() { gl_FragColor = vec4(uInk, 1.0); }' })], [rack, rackM]]) { const e2 = new THREE.Mesh(q, m); e2.frustumCulled = false; e2.renderOrder = 5; o.add(e2); } o.visible = false; o.userData.s = s; group.add(o); return o; });
  const J = {};
  return {
    group, glow, get tris() { return g.tris; }, fill: g.fill,
    show(on) { group.visible = glow.visible = on; }, white(v) { g.U.uWhite.value = v; },
    /** at (x, f), `step` = the steps so far (a whole number = a foot lands), `fire` 0 … 1 = the cannon's kick, `lean` = how hard he steers, `size` × his own · THE WEAPON (P3E): `wp` 1 = the slam, `p` = its tick · 2 = the missiles, `p` = how far the launchers are up, 0 … 1 */
    place(x, f, step, fire, lean, size = 1, up = 0, wp = 0, p = 0) {
      const w = step * Math.PI, sw = Math.cos(w), lift = Math.abs(Math.sin(w)), s = MEGA_SIZE * size;
      const slam = wp === 1, q = slam ? slamPose(p, J) : null, b1 = slam ? q.busy : 0, k = 1 - b1, st = wp === 2 ? p : 0;
      e.set(slam ? q.torso : 0.1 + 0.16 * st, sw * 0.1 * k, sw * 0.045 * k + lean * 0.1); root.makeRotationFromEuler(e); root.setPosition(0, lift * 0.16 * k, 0);
      if (slam) { const hy = (pivot[4][1] + pivot[5][1]) / 2; hip.set(0, hy, 0).applyMatrix4(root); root.elements[12] -= hip.x * b1; root.elements[13] += (hy - hip.y - 0.22 * q.sq) * b1; root.elements[14] -= hip.z * b1; }   // (he bends at the hips: his body stays on his legs)
      put(0, root, 0, 0, 0); put(1, root, 0.12, -sw * 0.1, 0);
      put(2, root, slam ? mix(sw * 0.42 - 0.12, q.arms, b1) : sw * 0.42 * (1 - 0.7 * st) - 0.12 - 0.5 * st, 0, -TUCK * (1 - 0.6 * b1)); put(3, root, slam ? mix(-sw * 0.42 - 0.12, q.arms, b1) : -sw * 0.42 * (1 - 0.7 * st) - 0.12 - 0.5 * st, 0, TUCK * (1 - 0.6 * b1));
      put(6, root, -0.1, -sw * 0.1, 0, -0.3 * fire);
      b.identity(); b.setPosition(0, Math.max(0, sw) * lift * 0.3 * k, 0); put(4, b, -sw * 0.62 * k - (slam ? 1.05 * q.tuck + 0.5 * q.sq * b1 : 0), 0, 0); b.setPosition(0, Math.max(0, -sw) * lift * 0.3 * k, 0); put(5, b, sw * 0.62 * k - (slam ? 0.75 * q.tuck - 0.45 * q.sq * b1 : 0), 0, 0);
      for (const o of [group, glow]) { o.position.set(x, up + (slam ? q.h * size : 0), -f); o.rotation.set(0, Math.PI - lean * 0.22, 0); if (slam) o.scale.set(s * (1 + 0.2 * q.sq - 0.05 * q.long), s * (1 - 0.3 * q.sq + 0.1 * q.long), s * (1 + 0.2 * q.sq - 0.05 * q.long)); else o.scale.setScalar(s); }
      for (const o of racks) { o.visible = st > 0.02; if (o.visible) { o.position.set(o.userData.s * 1.5, 3.1 + 1.75 * st + lift * 0.16, -0.95); o.rotation.set(0.42, 0, o.userData.s * -0.16); o.scale.setScalar(0.5 + 0.5 * Math.min(1, st * 1.6)); } }
      shadow.material.uniforms.uAt.value.set(x, f, 3.85 * size * (slam ? 1 - 0.16 * q.h : 1), 2.9 * size * (slam ? 1 - 0.16 * q.h : 1));
    },
    dispose() { rack.dispose(); rackE.dispose(); rackM.dispose(); shadow.geometry.dispose(); shadow.material.dispose(); g.dispose(); },
  };
}
/** one launcher: a box with a white lid + six mouths, its middle at 0 (his own units) */
function rackGeo() {
  const L = [], add = (g, c, x, y, z) => { const q = g.index ? g.toNonIndexed() : g; q.translate(x, y, z); L.push({ g: q, c }); }, NAVY = [0.09, 0.16, 0.42], WHITE = [0.93, 0.96, 1], DARK = [0.02, 0.03, 0.08], BLUE = [0.25, 0.88, 1];
  add(new THREE.BoxGeometry(1.5, 1.1, 1.15), NAVY, 0, 0, 0); add(new THREE.BoxGeometry(1.62, 0.2, 1.27), WHITE, 0, 0.55, 0); add(new THREE.BoxGeometry(1.1, 0.26, 0.06), BLUE, 0, -0.05, -0.6); add(new THREE.BoxGeometry(0.5, 1.3, 0.5), DARK, 0, -0.9, 0.1);
  for (let i = 0; i < 6; i++) { const x = (i % 3 - 1) * 0.48, z = (i > 2 ? 0.29 : -0.29); add(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 12), BLUE, x, 0.67, z); add(new THREE.CylinderGeometry(0.155, 0.155, 0.07, 12), DARK, x, 0.68, z); }
  let n = 0; for (const l of L) n += l.g.attributes.position.count; const P = new Float32Array(n * 3), Q = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
  for (const l of L) { P.set(l.g.attributes.position.array, o * 3); Q.set(l.g.attributes.normal.array, o * 3); for (let i = 0; i < l.g.attributes.position.count; i++) C.set(l.c, (o + i) * 3); o += l.g.attributes.position.count; l.g.dispose(); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(Q, 3)); G.setAttribute('color', new THREE.BufferAttribute(C, 3)); return G;
}
