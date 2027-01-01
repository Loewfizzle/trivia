// THE ALIEN RUNNER — THE DRONE (R9 — docs/alienrun.md "THE DRONE"): a flat racing quadcopter in hot pink, its nose tipped down toward him, so its four rotors show as open rings. No crate, no legs: a crate made it a box.
// THE WHITE EDGE is its own front lip: the front of both front rings + the bumper that joins them. Its colors: colors.js#CITIES (drone…). How it moves: places.js#droneAt. Its hit box: tuning.js.
import * as THREE from 'three';
import { forge, box, tube, ball } from './forge.js';
import { hx, own, CEL, over, celMat } from './look.js';
import { WHITE } from './colors.js';

const H = Math.PI / 2, glsl = h => `vec3(${hx(h).map(v => v.toFixed(4)).join(', ')})`;
/** the four rings (their middles), how big, how thick; half of the white lip's thickness */
const RX = 0.425, RZ = 0.5, R = 0.42, TUBE = 0.065, LIP = 0.1;
const four = f => [-1, 1].flatMap(x => [-1, 1].map(z => f(x, z)));
/** a piece of a ring lying flat: `a` = the middle of it (0 = toward him), `wide` = how far round */
const bow = (r, wide, n, m, a = 0) => { const g = new THREE.TorusGeometry(R, r, m, n, wide); g.rotateX(H); g.rotateY(-H + wide / 2 + a); return g; };
/** flat on the ground plane first, its nose at +z: tipped by the view. `body` = the owner's model (its body + its arms, scripts/build-alienrun-assets.py#drone); without it the same in plain shapes */
export const droneShape = (L, body) => forge([
  ...(body ? [[body, L.drone]] : [[ball(1, 14, 9), L.drone, { at: [0, 0.03, -0.02], size: [0.30, 0.17, 0.72] }], ...four((x, z) => [box(0.09, 0.06, 0.72, 0.01), L.droneS, { at: [x * RX * 0.72, -0.01, z * RZ * 0.78], turn: [0, x * z * 0.70, 0] }])]),
  ...four((x, z) => [bow(TUBE, Math.PI * 2, 22, 6), L.drone, { at: [x * RX, 0, z * RZ] }]),
  [ball(1, 10, 6), L.droneS, { at: [0, 0.13, -0.3], size: [0.15, 0.13, 0.34] }],
  [ball(0.17, 12, 8), L.lens, { at: [0, 0.10, 0.40] }], [ball(0.045, 6, 5), L.blur, { at: [-0.06, 0.245, 0.475] }],
  ...four((x, z) => [tube(0.085, 0.10, 0.15, 8), L.hub, { at: [x * RX, 0.03, z * RZ] }]),
  [box(0.16, 0.08, 0.3, 0.01), L.droneS, { at: [0, -0.01, 0.76] }]]);
export const lipShape = () => forge([...[-1, 1].map(x => [bow(LIP, 1.75, 12, 7, x * 0.72), WHITE, { at: [x * RX, 0, RZ] }]), [tube(LIP, LIP, RX * 2 + 0.06, 8), WHITE, { at: [0, 0, RZ + R], turn: [0, 0, H] }]]);
/** where the four rotors turn, in the drone's own frame */
export const ROTORS = four((x, z) => [x * RX, 0.045, z * RZ]), ROTOR_R = R - TUBE * 0.5;
export const droneMat = L => celMat({ shade: [L.drone, L.droneS] });
/** the blades: a pale blur, two soft streaks turning in it */
export const rotorMat = L => over(new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'varying vec2 vQ; varying float vD; varying float vI; void main() { vQ = uv * 2.0 - 1.0; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vI = instanceMatrix[3].x * 9.0; vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; }', uniforms: own(), fragmentShader: `${CEL} varying vec2 vQ; varying float vD; varying float vI; void main() { float d = length(vQ), w = fwidth(d) + 0.02, a = mod(atan(vQ.y, vQ.x) + uT * 23.0 + vI, 3.14159), b = 1.0 - smoothstep(0.0, 1.3, a); gl_FragColor = vec4(arFog(${glsl(L.blur)}, vD), (0.22 + 0.14 * b) * (1.0 - smoothstep(1.0 - w, 1.0, d))); }` }));
