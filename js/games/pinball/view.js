// PINBALL — THE VIEW (docs/pinball.md "THE VIEW"): three.js. It reads the game, it never changes it. One fixed camera, the whole table on the screen, mm everywhere:
// x = across the table from its middle, y = up, z = toward the player, 0 at the table's near edge. Everything you see is made from table.js SHAPES; a look can change without moving a wall.
import * as THREE from 'three';
import { FINE, TURN } from './num.js';
import { TABLE, FLIP, RAMP } from './tuning.js';
import { SHAPES, PIVOT, RAIL_LINES, TOPLANES, LANE, LEFT, RIGHT, RAILS, FOOT, CREST, FLOOR, onBow, rampHigh } from './table.js';
import { EV, READY, PULLING, PLAY, powerOf } from './engine.js';
import { COLOR, PAINT } from './look.js';

/** THE CAMERA (the owner's numbers): `down` degrees below level, `fov` up and down on a screen FULL points high, `back` mm in front of the near edge, `up` mm over the floor */
export const CAMERA = Object.freeze({ down: 53, fov: 18.2, back: 1512, up: 2719, wide: 390, full: 844, top: 95, bottom: 789 });
/** a ball's streak: from this speed (m/s), full at that one, never stronger than `most` */
export const STREAK = Object.freeze({ from: 1, full: 2.4, most: 0.42 });
const W = TABLE.w, H = TABLE.h, R = TABLE.ball, DEG = Math.PI / 180, mm = v => v / 1000, px = v => v * W / 100, py = v => v * H / 100;

/** PURE: how the picture lies on a screen w × h (points), `notch` of them taken at the top → { s: its size (1 = 390 wide), x, y: where the 390 × 844 picture's corner is, top: the numbers' line } */
export function layout(w, h, notch = 0) {
  const tall = h >= 760, up = tall ? Math.max(CAMERA.top, notch + 44) : 50 + notch, low = tall ? CAMERA.full - CAMERA.bottom : 34, s = Math.min(w / CAMERA.wide, (h - up - low) / (CAMERA.bottom - CAMERA.top));
  const room = h - up - low - s * (CAMERA.bottom - CAMERA.top); return { s, x: (w - CAMERA.wide * s) / 2, y: up + room / 2 - CAMERA.top * s, hud: tall ? Math.max(52, notch + 4) : 9 + notch };
}
/** PURE: a place on the table (mm, mm up) → points on the screen */
export function spotOf(L, x, y, up = 0) {
  const a = CAMERA.down * DEG, dy = CAMERA.up - up, dz = CAMERA.back + H - y, far = dz * Math.cos(a) + dy * Math.sin(a), low = dy * Math.cos(a) - dz * Math.sin(a), f = CAMERA.full / 2 / Math.tan(CAMERA.fov * DEG / 2);
  return [L.x + L.s * (CAMERA.wide / 2 + f * (x - W / 2) / far), L.y + L.s * (CAMERA.full / 2 + f * low / far), L.s * f / far];
}

// ---- shapes → triangles, all in one draw: a list of corners with a normal + a color
function builder() {
  const P = [], N = [], C = [], c = new THREE.Color(); const col = hex => { c.setHex(hex); return [c.r, c.g, c.b]; };
  const tri = (a, b, d, n, k) => { for (const p of [a, b, d]) { P.push(p[0], p[1], p[2]); N.push(n[0], n[1], n[2]); C.push(k[0], k[1], k[2]); } };
  const quad = (a, b, d, e, n, k) => { tri(a, b, d, n, k); tri(a, d, e, n, k); };
  const geo = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g; };
  /** a closed ring [[x, z]] stood up between two heights */
  const block = (ring, lo, hi, topHex, sideHex) => {
    const pts = ring.map(p => new THREE.Vector2(p[0], p[1])); if (THREE.ShapeUtils.isClockWise(pts)) { pts.reverse(); } const k = col(topHex), s = col(sideHex), n = pts.length;
    for (const f of THREE.ShapeUtils.triangulateShape(pts, [])) { const [a, b, d] = f.map(i => [pts[i].x, hi, pts[i].y]); tri(a, d, b, [0, 1, 0], k); }
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], dx = b.x - a.x, dz = b.y - a.y, l = Math.sqrt(dx * dx + dz * dz) || 1; quad([a.x, lo, a.y], [a.x, hi, a.y], [b.x, hi, b.y], [b.x, lo, b.y], [dz / l, 0, -dx / l], s); }
  };
  return { tri, quad, block, geo, col };
}
/** a shape's line as places in mm, [x, z]; a bow in small pieces */
function lineOf(s, step = 4) {
  const out = [], put = p => { const q = [mm(p[0]) - W / 2, mm(p[1]) - H], l = out[out.length - 1]; if (!l || Math.abs(l[0] - q[0]) + Math.abs(l[1] - q[1]) > 0.05) out.push(q); };
  for (const e of s.line) { if (e.mat) continue; if (!e.c) { put(e); continue; } const n = Math.max(2, Math.ceil(Math.abs(e.to - e.from) / TURN / step)); for (let i = 0; i <= n; i++) put(onBow(e, Math.round(e.from + (e.to - e.from) * i / n))); } return out;
}
const round = (x, z, r, n = 14) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(i / n * Math.PI * 2), z + r * Math.sin(i / n * Math.PI * 2)]);
/** the outline of everything within r of a closed line whose corners all point outward */
function fat(ring, r) { const A = ring.flatMap(([x, z]) => round(x, z, r, 20)); return hull(A); }
function hull(A) { const p = [...A].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = L => { const o = []; for (const q of L) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (q[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (q[0] - o[o.length - 2][0]) <= 0) o.pop(); o.push(q); } o.pop(); return o; }; return [...half(p), ...half([...p].reverse())]; }
/** a line given a width on one side (t > 0 = to its left as it runs) → a ring */
function band(L, t) { const off = L.map((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.sqrt(dx * dx + dz * dz) || 1; return [p[0] + dz / l * t, p[1] - dx / l * t]; }); return [...L, ...off.reverse()]; }

export function createView(host, { calm = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, stencil: false, powerPreference: 'high-performance' }); renderer.setClearColor(COLOR.back); host.appendChild(renderer.domElement); renderer.domElement.className = 'pn-canvas';
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(CAMERA.fov, CAMERA.wide / CAMERA.full, 1200, 5200); cam.position.set(0, CAMERA.up, CAMERA.back); cam.rotation.x = -CAMERA.down * DEG;
  const sun = new THREE.DirectionalLight(0xffffff, 1.9); sun.position.set(-900, 1800, 500); scene.add(new THREE.HemisphereLight(0xffffff, 0x59616d, 1.9), sun);
  const lit = new THREE.MeshLambertMaterial({ vertexColors: true }), plain = hex => new THREE.MeshLambertMaterial({ color: hex }), flat = (hex, o = {}) => new THREE.MeshBasicMaterial({ color: hex, ...o });
  const add = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); scene.add(m); return m; }, X = v => mm(v) - W / 2, Z = v => mm(v) - H;

  // ---- what never moves: one draw
  const B = builder();
  B.block([...lineOf(SHAPES.find(s => s.out)), [px(99.5) - W / 2, 0]], -12, 0, COLOR.floor, COLOR.wall);
  for (const s of SHAPES) {
    const [lo, hi] = s.z, [t, d] = (PAINT[s.mat] || PAINT.metal).map(k => COLOR[k]), r = mm(s.r);
    if (s.see === '' || s.bumper != null || s.target != null || s.layer !== FLOOR || s.see === 'plunger') continue;
    if (s.sling != null) { B.block(fat(lineOf(s), r), lo, hi, COLOR.sling, COLOR.sling); continue; }
    if (s.form === 'post') { B.block(round(X(s.line[0][0]), Z(s.line[0][1]), r), lo, hi, t, d); continue; }
    const L = lineOf(s); if (s.form === 'solid') B.block(L, lo, hi, t, d); else if (s.out) B.block(band(L, 9), lo, hi, COLOR.wall, COLOR.side); else if (s.gate) B.block(band(L, 1.6), 12, hi, t, d);
    else for (let i = 1; i < L.length; i++) B.block(hull([...round(L[i - 1][0], L[i - 1][1], r), ...round(L[i][0], L[i][1], r)]), lo, hi, s.mat === 'metal' ? COLOR.guide : t, s.mat === 'metal' ? COLOR.guide : d);
  }
  // the apron a lost ball rolls under, the closed hole (a stand-in), the ship: a see-only hull over its base
  B.block([[px(2) - W / 2, py(94.5) - H], [px(30) - W / 2, py(93.2) - H], [px(40) - W / 2, py(96) - H], [px(53) - W / 2, py(96) - H], [px(63) - W / 2, py(93.2) - H], [px(91) - W / 2, py(94.5) - H], [px(91) - W / 2, 0], [px(2) - W / 2, 0]], 0, 32, COLOR.apron, COLOR.apron);
  B.block([[2, 62.5], [7.6, 59.6], [8, 58.6], [8, 54.4], [7.6, 53.4], [2, 50]].map(([x, y]) => [px(x) - W / 2, py(y) - H]), 0, 19, COLOR.block, COLOR.side);   // (the dent of the outside wall is solid, as on the right)
  B.block(round(px(49) - W / 2, py(40.1) - H, 17, 28), 0, 0.5, COLOR.rim, COLOR.rim); B.block(round(px(49) - W / 2, py(40.1) - H, 14, 28), 0, 0.9, COLOR.hole, COLOR.hole);
  add(B.geo(), lit); const sx = px(64.5) - W / 2, sz = py(22.5) - H, half = px(20);
  const hullShape = [[px(13.5), 20], [px(13.5), 42], [half * 0.72, 56], [half, 68], [half, 73], [half * 0.62, 88], [half * 0.52, 90]], domeShape = Array.from({ length: 9 }, (_, i) => [half * 0.52 * Math.cos(i / 8 * Math.PI / 2), 90 + 60 * Math.sin(i / 8 * Math.PI / 2)]);
  const lathe = (A, hex) => { const m = plain(hex); m.side = THREE.DoubleSide; return add(new THREE.LatheGeometry(A.map(p => new THREE.Vector2(p[0], p[1])), 40), m, sx, 0, sz); }; lathe(hullShape, COLOR.hull); lathe(domeShape, COLOR.dome);

  // ---- the ramps: a see-through bed with two low walls; the wire rails (thin + half see-through: a ball in a loop's lane under them is seen whole)
  const wire = new THREE.MeshLambertMaterial({ color: COLOR.rail, transparent: true, opacity: 0.5, depthWrite: false });
  const beds = builder();
  for (const side of [0, 1]) {
    const f = side ? v => 93 - v : v => v, x0 = px(side ? f(23.9) : 14.1) - W / 2, x1 = px(side ? f(14.1) : 23.9) - W / 2, y = [FOOT, CREST], a = [x0, 1, Z(y[0])], b = [x1, 1, Z(y[0])], c = [x1, RAMP.high, Z(y[1])], d = [x0, RAMP.high, Z(y[1])], k = beds.col(COLOR.ramp), e = py(31.6) - H, n = [0, 0.92, 0.39];
    beds.quad(a, b, c, d, n, k); beds.quad(d, c, [x1, RAMP.high, e], [x0, RAMP.high, e], [0, 1, 0], k);
    for (const x of [x0, x1]) { const s = x === x0 ? 1 : -1; beds.quad([x, 1, Z(y[0])], [x, 15, Z(y[0])], [x, RAMP.high + 14, Z(y[1])], [x, RAMP.high, Z(y[1])], [s, 0.4, 0], k); if (x === x1) beds.quad([x, RAMP.high, Z(y[1])], [x, RAMP.high + 14, Z(y[1])], [x, RAMP.high + 14, e], [x, RAMP.high, e], [s, 0.4, 0], k); }
    beds.quad([x0, RAMP.high, e], [x0, RAMP.high + 14, e], [x1, RAMP.high + 14, e], [x1, RAMP.high, e], [0, 0.4, 1], k);
    // (a bright lip where the ball goes up)
    beds.quad([x0, 1.4, Z(y[0]) + 3], [x1, 1.4, Z(y[0]) + 3], [x1, 3, Z(y[0]) - 3], [x0, 3, Z(y[0]) - 3], [0, 1, 0], k);
    const P = RAIL_LINES[side], ways = [[], []]; for (let i = 4; i < P.length; i += 2) { const p = P[i], q = P[Math.min(P.length - 1, i + 1)], o = P[i - 1], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.sqrt(dx * dx + dy * dy) || 1; for (const [j, s] of [[0, 1], [1, -1]]) ways[j].push(new THREE.Vector3(X(p[0]) + s * dy / l * 10.5, mm(p[2]) + 3.5, Z(p[1]) - s * dx / l * 10.5)); }
    for (const w of ways) add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(w), 90, 1.5, 6), wire).renderOrder = 5;
    for (let i = 4; i < ways[0].length - 1; i += 7) { const a1 = ways[0][i], b1 = ways[1][i], m = add(new THREE.CylinderGeometry(1.2, 1.2, a1.distanceTo(b1), 5), wire); m.renderOrder = 5; m.position.copy(a1).add(b1).multiplyScalar(0.5); m.position.y -= 2.5; m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b1.clone().sub(a1).normalize()); }
  }
  const bedMat = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide }), ramps = add(beds.geo(), bedMat); ramps.renderOrder = 4;

  // ---- the four arrows on the floor: dark, the lit one white
  const arrowGeo = (() => { const s = new THREE.Shape(); [[0, 28.5], [17, 6], [7.5, 6], [7.5, -28.5], [-7.5, -28.5], [-7.5, 6], [-17, 6]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); return g; })();
  /** left ramp, right loop, left loop, right ramp (engine.js's order): x, y in percent */
  const ARROWS = [[19, 50.3], [86.6, 43], [7, 43], [74, 50.3]], arrows = ARROWS.map(([x, y]) => { const m = add(arrowGeo, flat(COLOR.arrow), px(x) - W / 2, 0.8, py(y) - H); m.renderOrder = 1; return m; });
  // ---- the top lanes' lights, the kickback, the ball-saver's light between the flippers
  const lanes = [0, 1, 2].map(k => add(new THREE.PlaneGeometry(16, 30).rotateX(-Math.PI / 2), flat(COLOR.laneOff), (X(TOPLANES.x[k]) + X(TOPLANES.x[k + 1])) / 2, 0.8, py(13) - H)), kick = add(new THREE.BoxGeometry(20, 10, 9), plain(COLOR.kick), px(5.5) - W / 2, 5, py(91.5) - H), save = add(new THREE.CircleGeometry(9, 24).rotateX(-Math.PI / 2), flat(COLOR.kickOff), px(46.5) - W / 2, 0.8, py(91.6) - H);

  // ---- what moves: flippers, bumpers, slingshots, targets, the plunger
  const flipGeo = (() => { const n = 12, L = FLIP.len, b = FLIP.base, t = FLIP.tip, tilt = Math.asin((b - t) / L), A = []; for (let i = 0; i <= n; i++) { const a = Math.PI / 2 - tilt + (Math.PI + 2 * tilt) * i / n; A.push([b * Math.cos(a), -b * Math.sin(a)]); } for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 - (-tilt) + (Math.PI - 2 * tilt) * i / n; A.push([L + t * Math.cos(a), -t * Math.sin(a)]); } const g = builder(); g.block(hull(A), 3, 21, COLOR.flipper, COLOR.flipper); g.block(round(0, 0, 4.4), 20, 23, COLOR.pivot, COLOR.pivot); return g.geo(); })();
  const flips = PIVOT.map((p, k) => { const o = new THREE.Group(), m = new THREE.Mesh(flipGeo, lit); if (k) m.rotation.y = Math.PI; o.add(m); o.position.set(X(p[0]), 0, Z(p[1])); scene.add(o); return o; });
  const bumpers = SHAPES.filter(s => s.bumper != null).map(s => { const x = X(s.line[0][0]), z = Z(s.line[0][1]), r = mm(s.r); add(new THREE.CylinderGeometry(r * 0.72, r * 0.72, 22, 28), plain(COLOR.skirt), x, 11, z); const g = new THREE.CylinderGeometry(r * 0.8, r, 12, 32); return add(g, plain(COLOR.bumper), x, 28, z); });
  const slings = SHAPES.filter(s => s.sling != null).map(s => { const L = lineOf(s), [a, b] = [L[2], L[0]], l = Math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2), m = add(new THREE.BoxGeometry(l, 12, 5), plain(COLOR.slingFace), (a[0] + b[0]) / 2, 15, (a[1] + b[1]) / 2); m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); const s0 = s.sling ? -1 : 1; m.userData = { x: m.position.x + s0 * 2, z: m.position.z - 1, nx: s0 * 0.94, nz: -0.34 }; m.position.x = m.userData.x; m.position.z = m.userData.z; return m; });
  const targets = SHAPES.filter(s => s.target != null).map(s => { const L = lineOf(s), r = mm(s.r), m = add(new THREE.BoxGeometry(L[1][0] - L[0][0] + 2 * r, 26, 2 * r), plain(COLOR.target), (L[0][0] + L[1][0]) / 2, 13, L[0][1]); m.userData.z = m.position.z; return m; });
  const rod = add(new THREE.BoxGeometry(22, 14, 30), plain(COLOR.plunger), X(LANE.x), 8, 0);

  // ---- the balls: white with a dark rim, a soft shadow on the floor under each
  const ballMat = new THREE.ShaderMaterial({ uniforms: { uC: { value: new THREE.Color(COLOR.ball) }, uR: { value: new THREE.Color(COLOR.ballRim) } }, vertexShader: 'varying vec3 vN; varying vec3 vE; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vE = -p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform vec3 uC; uniform vec3 uR; varying vec3 vN; varying vec3 vE; void main() { vec3 n = normalize(vN); float d = dot(n, normalize(vE)); float k = smoothstep(0.42, 0.56, d); vec3 c = uC * (0.8 + 0.2 * clamp(n.y * 0.6 - n.x * 0.3 + 0.4, 0.0, 1.0)); gl_FragColor = vec4(mix(uR, c, k), 1.0);\n#include <colorspace_fragment>\n}' });
  const shadeMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uC: { value: new THREE.Color(COLOR.shadow) }, uA: { value: 0.62 } }, vertexShader: 'varying vec2 vQ; void main() { vQ = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uC; uniform float uA; varying vec2 vQ; void main() { float d = length(vQ); gl_FragColor = vec4(uC, uA * (1.0 - smoothstep(0.35, 1.0, d))); }' });
  const ballGeo = new THREE.SphereGeometry(R, 28, 20), shadeGeo = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), balls = [0, 1, 2].map(() => { const b = add(ballGeo, ballMat), s = add(shadeGeo, shadeMat); s.renderOrder = 2; b.visible = s.visible = false; return { b, s, up: 0, was: [] }; });
  // ---- THE STREAK: a fast ball's own last two pictures, soft and pale; nothing else ever trails it
  const streakMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uC: { value: new THREE.Color(COLOR.streak) } }, vertexShader: 'attribute vec2 k; varying vec2 vK; void main() { vK = k; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uC; varying vec2 vK; void main() { gl_FragColor = vec4(uC, vK.y * (1.0 - vK.x * vK.x));\n#include <colorspace_fragment>\n}' });
  for (const o of balls) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(18), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('k', new THREE.BufferAttribute(new Float32Array(12), 2).setUsage(THREE.DynamicDrawUsage)); g.setIndex([0, 1, 3, 0, 3, 2, 2, 3, 5, 2, 5, 4]); o.k = add(g, streakMat); o.k.frustumCulled = false; o.k.renderOrder = 3; o.k.visible = false; }
  function streak(o, x, y, z, v, on) {
    const W2 = o.was, far = W2.length && Math.abs(W2[0][0] - x) + Math.abs(W2[0][2] - z) > 190; if (!on || far) { W2.length = 0; o.k.visible = false; if (!on) return; }
    const a = Math.max(0, Math.min(1, (v - STREAK.from) / (STREAK.full - STREAK.from))) * STREAK.most; o.k.visible = a > 0 && W2.length === 2;
    if (o.k.visible) { const A = o.k.geometry.attributes, q = A.position.array, k = A.k.array, L = [[x, y, z], W2[0], W2[1]]; for (let i = 0; i < 3; i++) { const s = L[Math.max(0, i - 1)], e = L[Math.min(2, i + 1)], dx = e[0] - s[0], dz = e[2] - s[2], l = Math.sqrt(dx * dx + dz * dz) || 1, w = R * (0.96 - 0.2 * i), c = L[i]; for (let j = 0; j < 2; j++) { const u = j ? -1 : 1, n = i * 2 + j; q[n * 3] = c[0] + u * w * dz / l; q[n * 3 + 1] = c[1]; q[n * 3 + 2] = c[2] - u * w * dx / l; k[n * 2] = u; k[n * 2 + 1] = a * (1 - i / 2); } } A.position.needsUpdate = A.k.needsUpdate = true; }
    const p = W2.length === 2 ? W2.pop() : [0, 0, 0]; p[0] = x; p[1] = y; p[2] = z; W2.unshift(p);
  }

  // ---- the screen
  const S = { L: layout(390, 844), w: 390, h: 844, t: 0 };
  let notch = 0;
  function resize(top = notch) {
    notch = top; const w = host.clientWidth || 390, h = host.clientHeight || 844, dpr = Math.min(3, window.devicePixelRatio || 1), L = layout(w, h, notch); S.w = w; S.h = h; S.L = L; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    cam.aspect = CAMERA.wide / CAMERA.full; cam.setViewOffset(CAMERA.wide * L.s, CAMERA.full * L.s, -L.x, -L.y, w, h); cam.updateProjectionMatrix(); return L;
  }
  resize();
  const HOT = { bumper: 0.11, sling: 0.09, target: 0.16, shot: 0.9 }, c1 = new THREE.Color(), c2 = new THREE.Color(), mix = (m, a, b, k) => m.material.color.copy(c1.setHex(a)).lerp(c2.setHex(b), k);
  const shapesHot = { bumper: new Float32Array(3), sling: new Float32Array(2), target: new Float32Array(3), shot: new Float32Array(4) };

  /** what just happened (a step's ev) */
  function hear(ev) { for (const [w, a] of ev) { if (w === EV.BUMPER) shapesHot.bumper[a] = HOT.bumper; else if (w === EV.SLING) shapesHot.sling[a] = HOT.sling; else if (w === EV.TARGET) shapesHot.target[a] = HOT.target; else if (w === EV.SHOT) shapesHot.shot[a] = HOT.shot; } }
  /** how high the bottom of a ball is (mm) */
  function highOf(b) { if (b.lay === RAILS) { const P = RAIL_LINES[b.side]; let i = 0; const s = b.s / 480; while (i < P.length - 2 && P[i + 1][3] <= s) i++; const k = (s - P[i][3]) / (P[i + 1][3] - P[i][3]); return mm(P[i][2] + (P[i + 1][2] - P[i][2]) * Math.max(0, Math.min(1, k))); } return b.lay === LEFT || b.lay === RIGHT ? mm(rampHigh(b.y / FINE)) : 0; }

  /** one picture: everything at its newest place; dt = seconds since the last one */
  function draw(g, dt) {
    S.t += dt; for (const k in shapesHot) { const A = shapesHot[k]; for (let i = 0; i < A.length; i++) A[i] = Math.max(0, A[i] - dt); }
    for (let k = 0; k < 2; k++) flips[k].rotation.y = (k ? -1 : 1) * g.flip[k].a / TURN * DEG;
    for (let k = 0; k < 3; k++) { const h = shapesHot.bumper[k] / HOT.bumper, m = bumpers[k]; mix(m, COLOR.bumper, COLOR.bumperHot, h); m.position.y = 28 - 5 * h; const q = shapesHot.target[k] / HOT.target; mix(targets[k], COLOR.target, COLOR.targetHot, q); targets[k].position.z = targets[k].userData.z - 2.5 * q; lanes[k].material.color.setHex(g.skillOn && g.skill === k && !g.over ? COLOR.laneOn : COLOR.laneOff); }
    for (let k = 0; k < 2; k++) { const h = shapesHot.sling[k] / HOT.sling, m = slings[k], u = m.userData; mix(m, COLOR.slingFace, COLOR.slingHot, h); m.position.x = u.x + u.nx * 6 * h; m.position.z = u.z + u.nz * 6 * h; }
    const beat = calm ? 1 : 0.5 + 0.5 * Math.cos(S.t * 7.5); for (let k = 0; k < 4; k++) { const on = k === g.lit && !g.over, h = shapesHot.shot[k], m = arrows[k]; if (h > 0) m.material.color.setHex(Math.floor(h * 9) % 2 ? COLOR.lit : COLOR.arrow); else if (on) m.material.color.copy(c1.setHex(COLOR.litLow)).lerp(c2.setHex(COLOR.lit), 0.25 + 0.75 * beat); else m.material.color.setHex(COLOR.arrow); }
    kick.material.color.setHex(g.kickback ? COLOR.kick : COLOR.kickOff); kick.position.y = g.kickback ? 5 : 1; const left = g.phase === READY || g.phase === PULLING ? 1 : g.saveTo < 0 ? (g.phase === PLAY ? 1 : 0) : g.saved ? 0 : (g.saveTo - g.t) / 480; save.material.color.setHex(left > 3 || (left > 0 && Math.floor(S.t * 6) % 2 === 0) ? COLOR.save : COLOR.kickOff);
    const pw = powerOf(g) / 1000, over = g.phase === READY || g.phase === PULLING; rod.position.z = py(90) - H + R + 15 + (over ? pw * 26 : 0);
    for (let i = 0; i < 3; i++) { const b = g.balls[i], o = balls[i]; o.b.visible = o.s.visible = !!b && !g.over; if (!b) { o.k.visible = false; o.was.length = 0; continue; } if (b.lay === RAILS) o.s.visible = false; const t = highOf(b); o.up = t >= o.up || b.lay !== FLOOR ? t : Math.max(t, o.up - dt * 260); const x = mm(b.x / FINE) - W / 2, z = mm(b.y / FINE) - H, r = R * (1.25 + o.up / 90); o.b.position.set(x, o.up + R, z + (over && i === 0 ? pw * 26 : 0)); o.s.position.set(x + 3 + o.up * 0.25, 1.1, z + 3 + (over ? pw * 26 : 0)); o.s.scale.set(r, 1, r); if (dt > 0) streak(o, x, o.up + R, z, (b.lay === RAILS ? b.sv : Math.sqrt(b.vx * b.vx + b.vy * b.vy)) / 1e6, g.phase === PLAY); }
    renderer.render(scene, cam);
  }
  /** everything drawn once, unseen, so no program is left for a game */
  function warm(g) { for (const o of balls) o.b.visible = o.s.visible = o.k.visible = true; renderer.compile(scene, cam); renderer.render(scene, cam); draw(g, 0); }
  return { renderer, resize, draw, hear, warm, S, arrows: ARROWS, camera: cam };
}
