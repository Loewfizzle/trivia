// BOT BLITZ — MEGA BOT's LASER, the picture (docs/botblitz.md "MEGA BOT'S LASER"): ONE beam from the cannon over his shoulder, down onto the causeway and on to the horizon, over the
// crest with it. It stops at nothing. As wide as the rules cut (tuning.js#BEAM.half), a white core in a cyan sheath, light racing up it; every few metres it swells a little.
// One strip bent along the road, one draw (+ its glow's twin). DECORATION: engine.js#laserOf decides what it breaks, and only within BEAM.far; the rest of it is only seen.
import * as THREE from 'three';
import { BEND, ADDITIVE, still } from './glsl.js';
import { BEAM, FP } from './tuning.js';

const ROWS = 56, FAR = 78, HALF = BEAM.half / FP;
export function createBeam(S) {
  const P = new Float32Array((ROWS + 1) * 2 * 3), I = [];
  for (let i = 0; i <= ROWS; i++) for (let s = 0; s < 2; s++) { const o = (i * 2 + s) * 3; P[o] = s * 2 - 1; P[o + 1] = i / ROWS; }
  for (let i = 0; i < ROWS; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setIndex(I);
  const U = { uBend: S.uBend, uTime: S.uTime, uNight: S.uNight, uA: { value: 0 }, uM: { value: new THREE.Vector3() }, uX: { value: 0 } };
  // (near him it is narrow and comes down from the cannon's mouth; from ~6 units on it lies over the road at a crowd's height)
  const V = `${BEND} uniform vec3 uM; uniform float uX; varying vec2 vQ; void main() { float t = position.y, f = uM.z + (${FAR.toFixed(1)} - uM.z) * t * t, k = smoothstep(uM.z, 6.4, f), y = mix(uM.y, 0.75, sqrt(k)), w = mix(0.5, ${HALF.toFixed(3)}, k); vQ = vec2(position.x, f);
    vec4 m = viewMatrix * vec4(mix(uM.x, uX, k) + position.x * w * 1.1, y - drop(f), -f, 1.0); gl_Position = projectionMatrix * m; }`;
  const mk = g => still(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, ...ADDITIVE, side: THREE.DoubleSide, vertexShader: V, fragmentShader: `precision highp float; uniform float uTime, uNight, uA; varying vec2 vQ;
    float h1(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
    void main() { float x = abs(vQ.x), f = vQ.y, sw = 0.93 + 0.05 * sin(f * 1.1 - uTime * 26.0) + 0.03 * sin(f * 2.7 - uTime * 41.0), d = x / sw;
      // (threads of light in the sheath, longer than their step from one frame to the next: they run, they never flicker)
      float id = floor(vQ.x * 7.0), run = fract(f * 0.09 - uTime * (2.0 + 1.2 * h1(id)) + h1(id + 7.0)), thread = smoothstep(0.55, 0.95, run) * (1.0 - smoothstep(0.95, 1.0, run)) * (1.0 - smoothstep(0.3, 0.48, abs(fract(vQ.x * 7.0) - 0.5)));
      float core = 1.0 - smoothstep(0.36, 0.44, d), rim = 1.0 - smoothstep(0.84, 0.92, d), edge = smoothstep(0.8, 0.86, d) * (1.0 - smoothstep(0.93, 1.0, d));
      vec3 c = mix(vec3(0.06, 0.62, 1.0), vec3(0.45, 0.95, 1.0), smoothstep(0.85, 0.4, d)); c = mix(c, vec3(0.85, 1.0, 1.0), 0.75 * thread); c = mix(c, vec3(1.0), core);
      float a = max(core * 0.95, rim * mix(0.86, 0.72, uNight)); c = mix(c, vec3(0.02, 0.16, 0.55), edge * (1.0 - 0.6 * uNight)); a = max(a, edge * 0.8);
      a *= uA * smoothstep(${FAR.toFixed(1)}, 60.0, f); ${g ? 'gl_FragColor = vec4(mix(vec3(0.05, 0.45, 0.9), vec3(0.7, 0.95, 1.0), core) * a * 0.55, 0.0);' : 'gl_FragColor = vec4(c * a, a);'} }` })));
  const mesh = mk(0), glow = mk(1); mesh.renderOrder = 5.6; glow.renderOrder = 5.6; mesh.visible = glow.visible = false;
  // (THE ROAD UNDER IT, lit wide on both sides: his laser is the brightest thing there is)
  const halo = still(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, ...ADDITIVE, side: THREE.DoubleSide, vertexShader: V.replace('* w * 1.1', '* w * 2.7').replace('0.75, sqrt(k)', '0.05, sqrt(k)').replace('uM.y, 0.05', '0.05, 0.05'), fragmentShader: `precision highp float; uniform float uTime, uNight, uA; varying vec2 vQ;
    void main() { float x = 1.0 - abs(vQ.x), a = x * x * (0.62 + 0.16 * sin(vQ.y * 0.9 - uTime * 24.0)) * uA * smoothstep(${FAR.toFixed(1)}, 50.0, vQ.y); gl_FragColor = vec4(vec3(0.08, 0.5, 1.0) * a, a * mix(0.6, 0.0, uNight)); }` }))); halo.renderOrder = 2.2; halo.visible = false; mesh.add(halo);
  // (under the gates' glass + their numbers: a sum is always read)
  return {
    mesh, glow,
    /** THIS FRAME: from (x, y, f) = his cannon's mouth, along the road at `at`, `a` 0 … 1 (0 = it is off) */
    frame(x, y, f, at, a) { mesh.visible = glow.visible = halo.visible = a > 0.01; U.uA.value = a; U.uM.value.set(x, y, f); U.uX.value = at; },
    warm() { mesh.visible = glow.visible = halo.visible = true; U.uA.value = 0.01; return () => { mesh.visible = glow.visible = halo.visible = false; }; },
    dispose() { geo.dispose(); for (const m of [mesh, glow, halo]) m.material.dispose(); },
  };
}
