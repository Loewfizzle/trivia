// BOT BLITZ — MEGA BOT, the picture (docs/botblitz.md "MEGA BOT"): his seven parts on their pivots (assets/botblitz/models/megabot.glb), posed here: the walk, the
// cannon's kick, the join + the last second's glow. One geometry, one set of seven matrices, three draws. DECORATION: the rules know only how wide he is.
import * as THREE from 'three';
import { loadParts } from './model.js';
import { ADDITIVE, still } from './glsl.js';

/** his size on the causeway (4.79 → 3.75 units tall: P3A, the owner — a quarter bigger) · the arms turned in, so he LOOKS as narrow as the rules say */
export const MEGA_SIZE = 0.78, TUCK = 0.36;
/** the cannon's mouth from his middle (units: across, up, ahead) once he runs away from you */
export const MUZZLE = Object.freeze([0.9, 3.34, 0.9]);
const NAMES = ['torso', 'head', 'arm_L', 'arm_R', 'leg_L', 'leg_R', 'cannon'];

/** → null when the file can't be had: the army then stays drawn as it is, only narrow */
export async function createMega(S) {
  const g = await loadParts('megabot', S, NAMES, 0.03); if (!g) return null;
  const { M, pivot, group, glow } = g, root = new THREE.Matrix4(), a = new THREE.Matrix4(), b = new THREE.Matrix4(), e = new THREE.Euler();
  const shadow = still(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: { uAt: { value: new THREE.Vector4() }, uK: S.uShadow }, ...ADDITIVE, side: THREE.DoubleSide, vertexShader: 'uniform vec4 uAt; varying vec2 vQ; void main() { vQ = position.xy * 2.0; gl_Position = projectionMatrix * viewMatrix * vec4(uAt.x + position.x * uAt.z, 0.014, -uAt.y + position.y * uAt.w, 1.0); }',
    fragmentShader: 'uniform float uK; varying vec2 vQ; void main() { float d = length(vQ); if (d > 1.0) discard; gl_FragColor = vec4(0.0, 0.01, 0.05, 1.0) * (uK * 1.2 * (1.0 - smoothstep(0.6, 0.98, d))); }' })));
  shadow.renderOrder = 2; group.add(shadow);
  /** a part = its parent's place, its own pivot, its turn (and a slide along z) */
  const put = (i, on, rx, ry, rz, dz = 0) => { const p = pivot[i]; e.set(rx, ry, rz); a.makeRotationFromEuler(e); a.setPosition(p[0], p[1], p[2] + dz); M[i].multiplyMatrices(on, a); };
  return {
    group, glow, tris: g.tris,
    show(on) { group.visible = glow.visible = on; }, white(v) { g.U.uWhite.value = v; },
    /** at (x, f), `step` = the steps so far (a whole number = a foot lands), `fire` 0 … 1 = the cannon's kick, `lean` = how hard he steers, `size` × his own */
    place(x, f, step, fire, lean, size = 1, up = 0) {
      const w = step * Math.PI, sw = Math.cos(w), lift = Math.abs(Math.sin(w)), s = MEGA_SIZE * size;
      e.set(0.1, sw * 0.1, sw * 0.045 + lean * 0.1); root.makeRotationFromEuler(e); root.setPosition(0, lift * 0.16, 0);
      put(0, root, 0, 0, 0); put(1, root, 0.12, -sw * 0.1, 0);
      put(2, root, sw * 0.42 - 0.12, 0, -TUCK); put(3, root, -sw * 0.42 - 0.12, 0, TUCK);
      put(6, root, -0.1, -sw * 0.1, 0, -0.3 * fire);
      b.identity(); b.setPosition(0, Math.max(0, sw) * lift * 0.3, 0); put(4, b, -sw * 0.62, 0, 0); b.setPosition(0, Math.max(0, -sw) * lift * 0.3, 0); put(5, b, sw * 0.62, 0, 0);
      for (const o of [group, glow]) { o.position.set(x, up, -f); o.rotation.set(0, Math.PI - lean * 0.22, 0); o.scale.setScalar(s); }
      shadow.material.uniforms.uAt.value.set(x, f, 3.85 * size, 2.9 * size);
    },
    dispose() { shadow.geometry.dispose(); shadow.material.dispose(); g.dispose(); },
  };
}
