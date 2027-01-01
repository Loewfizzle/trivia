// THE ALIEN RUNNER — THE MOON'S PROPS (R3 — docs/alienrun.md "THE PROPS"): the real things in the same hit boxes (never more than 6 cm wider or 12 cm higher than the sight check's box;
// only the astronaut's arms, and the slim boom high over the road that holds the dish, reach past it). The flat, straight, pure white bar is the view's alone (R6: the astronaut's suit is white, with red bands + a flag). + the fuel cells.
import * as THREE from 'three';
import { celMat, edgeMat, many, own, CEL } from './look.js';
import { forge, box, tube, ball, ring, lathe, stone, hash } from './forge.js';

const H = Math.PI / 2, INK = 0x18203a, GOLD = 0xffd43b, GOLD2 = 0xf2b92c, SHADE = 0xa8791a, BLUE = 0x5aa3f5, BLUE2 = 0x2f6fd0, BLUE3 = 0x1d4796, IRON = 0x33406a, VISOR = 0x101a3c;
const ROCK = [[stone([[0, 0.63, 0.5], [0.24, 0.65, 0.53], [0.52, 0.63, 0.51], [0.7, 0.62, 0.49], [0.71, 0.6, 0.47]], 9, 4, 0.06), 0x262f4b, { at: [0, 0, -0.53], tone: 0.34 }], [stone([[0, 0.27, 0.2], [0.17, 0.26, 0.2], [0.29, 0.17, 0.13]], 7, 8, 0.14), 0x3a4668, { at: [0.42, 0, -0.14], tone: 0.3 }], [stone([[0, 0.2, 0.16], [0.12, 0.2, 0.16], [0.2, 0.12, 0.1]], 6, 13, 0.14), 0x46537a, { at: [-0.45, 0, -0.12], tone: 0.3 }], [stone([[0, 0.6, 0.47], [0.025, 0.57, 0.44]], 9, 4, 0.06), 0x64739c, { at: [0, 0.71, -0.53] }]];
const LEG = (x, z) => [[tube(0.045, 0.06, 1.12, 8), INK, { at: [x * 0.52, 0.52, -0.75 + z * 0.5], turn: [z * 0.3, 0, x * 0.3] }], [tube(0.03, 0.03, 0.8, 6), IRON, { at: [x * 0.46, 0.36, -0.75 + z * 0.4], turn: [z * 0.95, 0, x * 0.9] }], [tube(0.12, 0.17, 0.09, 12), INK, { at: [x * 0.53, 0.05, -0.75 + z * 0.57] }]];
const LANDER = [
  [lathe([[0.34, 0.34], [0.6, 0.5], [0.66, 0.62], [0.66, 1.18], [0.58, 1.32], [0, 1.32]], 8), GOLD, { at: [0, 0, -0.75], turn: [0, H / 4, 0], flat: 1, tone: 0.14 }], [lathe([[0.67, 0.84], [0.69, 0.87], [0.69, 0.97], [0.67, 1.0]], 8), SHADE, { at: [0, 0, -0.75], turn: [0, H / 4, 0], flat: 1 }], [tube(0.2, 0.34, 0.34, 14), INK, { at: [0, 0.22, -0.75] }],
  [box(0.34, 0.95, 0.05, 0.02), SHADE, { at: [0, 0.8, -0.1] }], ...[0.45, 0.65, 0.85, 1.05, 1.22].map(y => [box(0.28, 0.045, 0.06, 0), INK, { at: [0, y, -0.08] }]), ...[-1, 1].flatMap(x => [-1, 1].flatMap(z => LEG(x, z))),
  // (one wide window up high + a hatch low on one side: it must read as a cabin, never as a face)
  [box(1.06, 0.98, 0.9, 0.16), GOLD, { at: [0, 1.86, -0.8] }], [box(0.84, 0.34, 0.1, 0.05), SHADE, { at: [0, 2.08, -0.36] }], [box(0.74, 0.24, 0.1, 0.04), INK, { at: [0, 2.08, -0.335] }], [box(0.1, 0.2, 0.02, 0), 0x5f7fc4, { at: [-0.2, 2.08, -0.28], turn: [0, 0, -0.35] }],
  [box(0.4, 0.46, 0.08, 0.05), GOLD2, { at: [0.22, 1.62, -0.35] }], [box(0.06, 0.14, 0.08, 0.01), INK, { at: [0.1, 1.6, -0.32] }], ...[1.5, 1.62, 1.74].map(y => [box(0.34, 0.035, 0.05, 0), SHADE, { at: [-0.26, y, -0.35] }]),
  ...[-1, 1].flatMap(x => [[box(0.18, 0.24, 0.24, 0.04), SHADE, { at: [x * 0.57, 1.98, -0.78] }], [tube(0.02, 0.07, 0.12, 8), INK, { at: [x * 0.6, 2.14, -0.78] }]]), [box(0.7, 0.2, 0.62, 0.08), SHADE, { at: [0, 2.42, -0.78] }], [tube(0.05, 0.05, 0.2, 8), INK, { at: [-0.18, 2.6, -0.78] }], [lathe([[0, 0], [0.12, 0.03], [0.22, 0.12], [0.2, 0.12], [0.1, 0.05], [0, 0.03]], 14), GOLD, { at: [-0.18, 2.66, -0.78], turn: [0.7, 0, 0.3] }], [tube(0.018, 0.018, 0.34, 6), INK, { at: [0.22, 2.68, -0.8] }]];
const DISH = [
  [lathe([[0, 0], [0.2, 0.015], [0.42, 0.07], [0.6, 0.16], [0.73, 0.28], [0.73, 0.33], [0.7, 0.33], [0.56, 0.2], [0.4, 0.12], [0.2, 0.065], [0, 0.05]], 26), BLUE, { at: [0, 2.26, -0.4], turn: [H, 0, 0] }], [ring(0.71, 0.035, 26, 6), BLUE2, { at: [0, 2.26, -0.09] }], [ring(0.4, 0.022, 22, 5), BLUE2, { at: [0, 2.26, -0.27] }],
  // (one plain feed in the middle: three struts read as an arrow that points up)
  [tube(0.03, 0.045, 0.4, 8), BLUE3, { at: [0, 2.26, -0.16], turn: [H, 0, 0] }], [ball(0.1, 12, 8), 0x9cc6ff, { at: [0, 2.26, 0.04] }], [tube(0.2, 0.28, 0.24, 14), BLUE3, { at: [0, 2.26, -0.48], turn: [H, 0, 0] }],
  ...[-1, 1].flatMap(x => [[box(0.1, 2.0, 0.14, 0.03), BLUE3, { at: [x * 0.7, 2.28, -0.36] }], [box(0.16, 0.2, 0.2, 0.04), BLUE2, { at: [x * 0.68, 2.26, -0.36] }]]), [box(1.5, 0.15, 0.18, 0.04), BLUE2, { at: [0, 1.33, -0.34] }], [box(1.5, 0.15, 0.2, 0.04), BLUE2, { at: [0, 3.25, -0.36] }]];
// (a slim arm, one meter long, drawn to its length; the post it hangs from stands beside the road)
const BOOM = [[box(1, 0.09, 0.09, 0.01), BLUE3, { at: [0.5, 3.36, -0.36] }], [box(1, 0.05, 0.05, 0), BLUE2, { at: [0.5, 3.2, -0.36] }]], POST = [[tube(0.13, 0.17, 3.5, 10), BLUE3, { at: [0, 1.75, -0.36] }], [box(0.7, 0.24, 0.7, 0.06), IRON, { at: [0, 0.12, -0.36] }], [box(0.4, 0.34, 0.4, 0.06), BLUE2, { at: [0, 3.36, -0.36] }]];
const WHEEL = [[lathe([[0.2, -0.13], [0.33, -0.135], [0.4, -0.09], [0.4, 0.09], [0.33, 0.135], [0.2, 0.13]], 16), 0x1b2238, { turn: [0, 0, H] }], ...Array.from({ length: 10 }, (_, i) => [box(0.25, 0.07, 0.09, 0.01), 0x2b3552, { at: [0, Math.cos(i * 0.6283) * 0.4, Math.sin(i * 0.6283) * 0.4], turn: [i * 0.6283, 0, 0] }]), [tube(0.2, 0.2, 0.2, 12), 0x8ea6dc, { turn: [0, 0, H] }], ...[0, 1, 2].map(i => [box(0.22, 0.06, 0.36, 0), 0x33406a, { turn: [i * 1.0472, 0, 0] }])];
const CELL = (r, h, big, n = big ? 14 : 8) => [[tube(r, r, h, n, true), 0x35e9ff, { glow: 0.34 }], [tube(r * 1.03, r * 1.03, h * 0.24, n, true), 0xc9faff, { glow: 0.5 }], ...[-1, 1].flatMap(s => [[tube(s > 0 ? r * 0.62 : r * 1.1, s > 0 ? r * 1.1 : r * 0.62, h * 0.2, n), 0x1389b8, { at: [0, s * h * 0.55, 0], glow: 0.05 }]]), ...(big ? [[ring(r * 1.75, r * 0.13, 30, 7), 0x35e9ff, { glow: 0.4, turn: [H, 0, 0] }]] : [])];

export function createProps(scene, models) {
  const mat = celMat(), ed = edgeMat(), P = {};
  const add = (id, geo, n, m = mat, e = ed) => { P[id] = many(scene, geo, m, n, e); };
  add('rock', forge(ROCK), 48); add('lander', forge(LANDER), 24); add('dish', forge(DISH), 18); add('boom', forge(BOOM), 12); add('post', forge(POST), 12); add('wheel', forge(WHEEL), 48);
  if (models) { add('buggy', models.buggy, 12); add('astronaut', models.astronaut, 14, celMat({ arms: true, shade: [0xd3d7e2, 0x8e9ccb] }), edgeMat('arms', {}, 3, 0.14, false)); }
  const E = new THREE.Euler(), Q = new THREE.Quaternion(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), M = new THREE.Matrix4();
  function put(id, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) { const k = P[id]; if (!k || k.n >= k.max) return false; M.compose(V1.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), V2.set(sx, sy, sz)); M.toArray(k.a, k.n * 16); if (z > -52 && k.near === k.n) k.near++; k.n++; return true; }
  return {
    P, has: id => !!P[id], put,
    /** a dish on its boom: the arm comes from the side it swings in from */
    boom(x, y, z, side) { const post = side * 5.0; if (side > 0) put('boom', x, y, z, 0, 0, 0, post - x, 1, 1); else put('boom', post, y, z, 0, 0, 0, x - post, 1, 1); put('post', post, y, z); },
    wheels(x, z, yaw, roll) { const c = Math.cos(yaw), s = Math.sin(yaw); for (const a of [-0.56, 0.56]) for (const b of [-0.46, -1.88]) { put('wheel', x + a * c + (b + 1.2) * s, 0.41, z - 1.2 - a * s + (b + 1.2) * c, roll, yaw, 0); } },
    done() { for (const k in P) P[k].done(); }, warm() { for (const k in P) { put(k, 0, -40, -20); P[k].done(); } },
  };
}
export const cellShape = () => forge(CELL(0.19, 0.5, false)), bigShape = () => forge(CELL(0.4, 0.98, true));
