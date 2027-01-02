// PINBALL — WHAT MOVES ON THE TABLE (docs/pinball.md "WHAT STANDS WHERE"): flippers, bumpers, slingshots, the three targets, the spinner, the plunger, the steel door of the beam's pocket. The game moves them, nothing here decides.
import * as THREE from 'three';
import { TURN } from './num.js';
import { FLIP, TABLE } from './tuning.js';
import { SHAPES, PIVOT, LANE } from './table.js';
import { solid, glass, still, over, W, H } from './kit.js';
import { builder, lights, lineOf, round, hull, fat, X, Z, PX, PZ } from './shapes.js';
import { G } from './build.js';

const DEG = Math.PI / 180, mm = v => v / 1000;
/** how long a thing shows a hit (s): a bumper's ring is down in 60 ms, its flash lasts 90; a slingshot's arm is out in 40 and back in 80 */
export const HIT = Object.freeze({ bumper: 0.15, sling: 0.12, target: 0.18, ring: 0.06, flash: 0.09, out: 0.04 });

export function createMoving(scene, L, C) {
  const mat = solid(), add = (b, x = 0, y = 0, z = 0, m = mat) => { const e = still(new THREE.Mesh(b.geo(), m)); e.position.set(x, y, z); scene.add(e); return e; };
  // ---- THE FLIPPERS: a dark rubber ring as wide as the rules say, a white top, a steel bolt; a soft shadow goes with each
  const flipB = builder(), shadow = []; { const b = FLIP.base, t = FLIP.tip, len = FLIP.len, out = hull([...round(0, 0, b, 28), ...round(len, 0, t, 20)]), inn = hull([...round(0, 0, b - 3.1, 28), ...round(len, 0, t - 2.7, 20)]); flipB.block(out, 2, 15, 'rubber', 'rubber', 1.6, { edge: [0x3b454e, 0, 0.35, 0, 0] }); flipB.block(inn, 14, 22, 'white', 'white', 2, { edge: 'white' }); flipB.block(hull([...round(7, 0, b - 6, 14), ...round(len - 3, 0, t - 4.2, 12)]), 21.5, 22.5, [0xb9c6cf, 0, 0.3, 0, 0], [0xf4f8fb, 0, 0.2, 0, 0], 0.7); flipB.lathe([[6, 21], [6, 23.6], [4.6, 25], [0, 25.2]], [0, 0, 0], 'bolt', 18); flipB.box([0, 25, 0], [7, 0.5, 1.3], 'black', { e: 0.1 }); shadow.push(...out); }
  const flipGeo = flipB.geo(), shGeo = new THREE.ShapeGeometry(new THREE.Shape(fat(shadow, 2.5, 8).map(p => new THREE.Vector2(p[0], -p[1])))).rotateX(-Math.PI / 2), shMat = over(new THREE.MeshBasicMaterial({ color: 0x020507, opacity: 0.55 }));
  const flips = PIVOT.map((p, k) => { const o = new THREE.Group(), m = still(new THREE.Mesh(flipGeo, mat)), s = still(new THREE.Mesh(shGeo, shMat)), q = new THREE.Group(); if (k) m.rotation.y = s.rotation.y = Math.PI; o.add(m); q.add(s); s.renderOrder = 1.9; o.position.set(X(p[0]), 0, Z(p[1])); q.position.set(X(p[0]) + 5, 0.9, Z(p[1]) + 6); scene.add(o, q); return { o, q }; });

  // ---- THE BUMPERS: a wide foot with a ring of light, a chrome body, a red mushroom cap with a pale ring; the cap comes down
  const bumpers = SHAPES.filter(s => s.bumper != null).map((s, k) => {
    const x = X(s.line[0][0]), z = Z(s.line[0][1]), r = mm(s.r), b = builder(), c = builder(); b.lathe([[r - 0.6, 0], [r - 0.6, 3], [r - 2.4, 4.6], [r * 0.62, 5]], [0, 0, 0], [0x3a0c0d, 0, 0.25, 0, 0], 32); b.lathe([[r * 0.56, 4], [r * 0.5, 7], [r * 0.5, 27]], [0, 0, 0], 'chrome', 28);
    c.lathe([[r * 0.5, 21.5], [r * 0.9, 22.5], [r + 0.4, 24.6], [r * 0.99, 27], [r * 0.9, 31], [r * 0.74, 34.6], [r * 0.52, 37.4], [r * 0.26, 39], [0, 39.4]], [0, 0, 0], 'red', 36); c.lathe([[5.4, 38.7], [5.2, 40.2], [3.2, 41.4], [0, 41.8]], [0, 0, 0], 'chrome', 18); for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2; c.lathe([[2, 0], [1.6, 1.3], [0, 1.8]], [Math.cos(a) * r * 0.76, 33.6, Math.sin(a) * r * 0.76], 'chrome', 8); }
    add(b, x, 0, z); L.ring(x, 1.6, z, r + 2.6, 6, 0xff5a4e, G.bump + k, 40); const m = solid(); return { cap: add(c, x, 0, z, m), m, x, z };
  });

  // ---- THE SLINGSHOTS: a lit triangle under clear plastic, a white rubber ring round three chrome posts; the arm behind the face kicks
  const slings = SHAPES.filter(s => s.sling != null).map((s, k) => {
    const T = lineOf(s), b = builder(), ring = fat(T, 3), cx = (T[0][0] + T[1][0] + T[2][0]) / 3, cz = (T[0][1] + T[1][1] + T[2][1]) / 3, shrink = (q, f) => [cx + (q[0] - cx) * f, cz + (q[1] - cz) * f];
    b.block(ring, 0, 3.5, 'gun', 'paint', 1, { edge: 'satin' }); b.block(ring, 9, 13.5, [0xd8e0e5, 0, 0.5, 0, 0], null, 1, { edge: [0xe9eef2, 0, 0.4, 0, 0] }); for (const p of T) b.lathe([[2.6, 0], [2.6, 20.5]], [p[0], 0, p[1]], 'chrome', 12); add(b);
    for (const [f, w] of [[0.66, 5]]) L.line([...T.map(p => shrink(p, f)), shrink(T[0], f)].map(p => [p[0], 4.4, p[1]]), w, 0x9ff0ff, G.sling + k, true); L.line([...T.map(p => shrink(p, 0.3)), shrink(T[0], 0.3)].map(p => [p[0], 4.4, p[1]]), 4, 0x9ff0ff, G.sling + k, true);
    b.lid(ring.map(q => shrink(q, 0.84)), 3.9, [0x0c3a47, 0.2, 0.25, 0.12, 0]); L.line([...fat(T, 9), fat(T, 9)[0]].map(p => [p[0], 1.4, p[1]]), 7, 0x2fd0e6, G.sling + k, true); const gl = [0xbfe8f2, 0.03, 0.5, 0, 0], I = fat(T, 2.9); C.block(I, 17.5, 21.5, [0xd8f6fb, 0.3, 0.5, 0, 0], gl, 1.5, { edge: [0xe6fbff, 0.5, 0.5, 0, 0] }); for (const p of T) b.bolt(p[0], 21.5, p[1], 3.1, 'chrome', 1.8);
    { const q = builder(); for (const p of T) q.lathe([[3.6, 21.5], [3.4, 23], [2, 24], [0, 24.2]], [p[0], 0, p[1]], 'chrome', 12); add(q); }
    const [a, c] = [T[2], T[0]], l = Math.hypot(c[0] - a[0], c[1] - a[1]), arm = builder(); arm.box([0, 5, 0], [l * 0.62, 9, 3.4], 'white', { e: 1.2 }); const m = add(arm, (a[0] + c[0]) / 2, 0, (a[1] + c[1]) / 2), s0 = s.sling ? -1 : 1; m.rotation.y = -Math.atan2(c[1] - a[1], c[0] - a[0]); return { m, x: m.position.x, z: m.position.z, nx: s0 * 0.94, nz: -0.34 };
  });

  // ---- THE THREE TARGETS: red steel plates with a white bar, they drop into the floor
  const targets = SHAPES.filter(s => s.target != null).map(s => { const T = lineOf(s), r = mm(s.r), w = T[1][0] - T[0][0] + 2 * r, b = builder(); b.box([0, 0, 0], [w - 0.6, 26, 2 * r], 'redSteel', { e: 1.4, edge: [0xff5a50, 0.2, 0.25, 0, 0] }); b.flat([-w / 2 + 2, 14, r + 0.25], [w / 2 - 2, 14, r + 0.25], [w / 2 - 2, 19, r + 0.25], [-w / 2 + 2, 19, r + 0.25], [0xf2f6f8, 0, 0.3, 0.12, 0]); b.flat([-w / 2 + 2, 7, r + 0.25], [w / 2 - 2, 7, r + 0.25], [w / 2 - 2, 8.6, r + 0.25], [-w / 2 + 2, 8.6, r + 0.25], [0x3a0508, 0, 0.3, 0, 0]); const m = solid(); return { o: add(b, (T[0][0] + T[1][0]) / 2, 0, T[0][1], m), m, z: T[0][1], up: 1 }; });

  // ---- THE DOOR of the beam's pocket: a steel face with hazard stripes + the cover behind it; both sink when the beam is open. In the pocket: lines of light round its edge
  const door = builder(), dl = lineOf(SHAPES.find(s => s.lid)), dr = mm(SHAPES.find(s => s.lid).r), dx0 = dl[0][0] - dr, dx1 = dl[1][0] + dr, dz = dl[0][1]; door.box([(dx0 + dx1) / 2, 0, dz], [dx1 - dx0, 20, 2 * dr], 'dark', { e: 1.4, edge: 'satin' });
  for (let x = dx0 + 3; x < dx1 - 8; x += 10) door.flat([x, 4, dz + dr + 0.3], [x + 5, 4, dz + dr + 0.3], [x + 9, 15, dz + dr + 0.3], [x + 4, 15, dz + dr + 0.3], [0xb58d12, 0, 0.5, 0, 0]);
  const pocket = [[54.6, 41], [56, 36.5], [66, 36.5], [67.4, 41]].map(([x, y]) => [PX(x), PZ(y)]); door.block(pocket, 0, 19.8, 'dark', 'gun', 0.8, { edge: 'dark' }); { const zz = PZ(38.7); for (const q of [-15, 0, 15]) door.box([(dx0 + dx1) / 2 + q, 19.8, zz], [9, 1.2, 30], 'dark', { e: 0.6, edge: 'satin' }); }
  const lid = add(door); L.line([pocket[3], pocket[2], pocket[1], pocket[0]].map(p => [p[0], 20.8, p[1]]), 5.5, 0x45e6ff, G.pocket);

  // ---- THE SPINNER: a steel plate on a wire across the right loop
  const sp = builder(), sw = W * 0.072; sp.box([0, -11, 0], [sw, 22, 1.8], 'satin', { e: 0.6, edge: 'chrome' }); for (const s of [1, -1]) { const z = s * 1.2; sp.flat(...(s > 0 ? [[-sw / 2 + 4, -3, z], [sw / 2 - 4, -3, z], [sw / 2 - 4, 3, z], [-sw / 2 + 4, 3, z]] : [[sw / 2 - 4, -3, z], [-sw / 2 + 4, -3, z], [-sw / 2 + 4, 3, z], [sw / 2 - 4, 3, z]]), s > 0 ? 'red' : 'white'); } const plate = add(sp, PX(87), 20, PZ(39)); { const w = builder(); w.tube([[PX(83) - 2, 20, PZ(39)], [PX(91) + 2, 20, PZ(39)]], 1.2, 'chrome', 6); for (const x of [PX(83) - 1, PX(91) + 2]) w.lathe([[2.6, 20], [2.6, 24], [0, 25]], [x, 0, PZ(39)], 'chrome', 10); add(w); }

  // ---- THE PLUNGER: a chrome rod with a rubber tip, a spring that is pressed together, a knob
  const rodB = builder(), R = TABLE.ball; rodB.tube([[0, 9, -2], [0, 9, 74]], 3, 'chrome', 10); rodB.lathe([[6, 0], [6, 6], [4, 7]], [0, 0, 0], 'rubber', 14); rodB.bend(rodB.size - 14 * 4, p => p); rodB.box([0, 2, 2], [13, 13, 5], 'rubber', { e: 1.6 }); rodB.box([0, 3, 8], [10, 11, 3], 'satin', { e: 1 }); const rod = add(rodB, X(LANE.x), 0, 0);
  const coil = builder(), TURNS = 11; coil.tube(Array.from({ length: 17 }, (_, i) => [Math.cos(i / 16 * Math.PI * 2) * 6.6, 9 + Math.sin(i / 16 * Math.PI * 2) * 6.6, (i / 16 - 0.5) * 5]), 1.25, 'chrome', 6, false); const spring = still(new THREE.InstancedMesh(coil.geo(), solid(), TURNS)), SM = new THREE.Matrix4(); spring.position.x = X(LANE.x); scene.add(spring); let was = -1; const rest = PZ(90) + R + 1, end = PZ(97.2);

  const hot = { bumper: new Float32Array(3), sling: new Float32Array(2), target: new Float32Array(3) };
  return { mat, hot, bumpers, slings, targets, flips, lid, plate, rod,
    hit(k, i) { hot[k][i] = HIT[k]; },
    /** dt = seconds; g = the game; A = the view's own eased numbers */
    update(g, dt, glowOf, door01, pull) {
      for (const k in hot) for (let i = 0; i < hot[k].length; i++) hot[k][i] = Math.max(0, hot[k][i] - dt);
      for (let k = 0; k < 2; k++) { const a = (k ? -1 : 1) * g.flip[k].a / TURN * DEG; flips[k].o.rotation.y = flips[k].q.rotation.y = a; }
      for (let k = 0; k < 3; k++) { const t = HIT.bumper - hot.bumper[k], on = hot.bumper[k] > 0, down = on ? (t < 0.02 ? t / 0.02 : Math.max(0, 1 - (t - HIT.ring) / 0.05)) : 0, f = on ? Math.max(0, 1 - t / HIT.flash) : 0, b = bumpers[k]; b.cap.position.y = -6 * Math.min(1, down); b.m.uniforms.uHot.value.set(1.5 * f, 0.5 * f, 0.4 * f); glowOf(G.bump + k, 0.5 + 1.7 * f);
        const T = targets[k], q = hot.target[k] / HIT.target; T.up += (((g.down >> k) & 1 ? 0 : 1) - T.up) * Math.min(1, dt / 0.045); T.o.position.y = -26.6 * (1 - T.up); T.o.position.z = T.z - 2.5 * q; T.m.uniforms.uHot.value.set(1.1 * q, 0.55 * q, 0.5 * q); }
      for (let k = 0; k < 2; k++) { const t = HIT.sling - hot.sling[k], on = hot.sling[k] > 0, o = on ? (t < HIT.out ? Math.min(1, t / 0.016) : 1 - (t - HIT.out) / (HIT.sling - HIT.out)) : 0, s = slings[k]; s.m.position.x = s.x + s.nx * 7 * o; s.m.position.z = s.z + s.nz * 7 * o; glowOf(G.sling + k, 0.5 + 1.6 * (on ? 1 - t / HIT.sling : 0)); }
      lid.position.y = -21.4 * door01; lid.visible = door01 < 0.98; plate.rotation.x = g.spinA / 1e6 * Math.PI * 2; const z = rest + pull * 26; if (z !== was) { was = z; rod.position.z = z; spring.position.z = z + 13; for (let i = 0; i < TURNS; i++) spring.setMatrixAt(i, SM.makeTranslation(0, 0, (end - z - 15) * i / (TURNS - 1))); spring.instanceMatrix.needsUpdate = true; }
    } };
}
