// PINBALL — THE VIEW (docs/pinball.md "THE VIEW"): three.js. It reads the game, it never changes it. One fixed camera, the whole table on the screen, mm everywhere:
// x = across the table from its middle, y = up, z = toward the player, 0 at the table's near edge. Everything you see is made from table.js SHAPES; a look can change without moving a wall.
import * as THREE from 'three';
import { FINE, TURN } from './num.js';
import { TABLE, FLIP, RAMP, GIVE, FREED, BUNKER } from './tuning.js';
import { SHAPES, PIVOT, RAIL_LINES, TOPLANES, LANE, LEFT, RIGHT, RAILS, HELD, FOOT, CREST, FLOOR, POCKET, HOLE, CLAMPS_AT, onBow, rampHigh } from './table.js';
import { EV, READY, PULLING, PLAY, WAIT, BEAM, LIFT, SUPER, ESCAPE, IN_BEAM, IN_HOLE, IN_SUPER, IN_SHIP, needs, saveLeft, powerOf } from './engine.js';
import { COLOR, PAINT } from './look.js';

/** THE CAMERA (the owner's numbers): `down` degrees below level, `fov` up and down on a screen FULL points high, `back` mm in front of the near edge, `up` mm over the floor */
export const CAMERA = Object.freeze({ down: 53, fov: 18.2, back: 1512, up: 2719, wide: 390, full: 844, top: 95, bottom: 789 });
/** a ball's streak: from this speed (m/s), full at that one, never stronger than `most` */
export const STREAK = Object.freeze({ from: 1, full: 2.4, most: 0.42 });
const W = TABLE.w, H = TABLE.h, R = TABLE.ball, DEG = Math.PI / 180, mm = v => v / 1000, px = v => v * W / 100, py = v => v * H / 100;

/** PURE: how the picture lies on a screen w × h (points), `notch` of them taken at the top → { s: its size (1 = 390 wide), x, y: where the 390 × 844 picture's corner is, top: the numbers' line } */
export function layout(w, h, notch = 0) {
  const tall = h >= 760, up = tall ? Math.max(CAMERA.top, notch + 44) : 50 + notch, low = tall ? CAMERA.full - CAMERA.bottom : 34, s = Math.min(w / CAMERA.wide, (h - up - low) / (CAMERA.bottom - CAMERA.top));
  const room = h - up - low - s * (CAMERA.bottom - CAMERA.top); return { s, x: (w - CAMERA.wide * s) / 2, y: up + room / 2 - CAMERA.top * s, hud: tall ? Math.max(46, notch + 2) : 4 + notch };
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

/** PURE: where a ball that is held is seen → [x, y (mm on the table), how high its bottom is] or null (it is inside the ship). The beam carries it up, the ship lowers it where it comes out */
const UNDER = [64 * 4.57, 29 * 11.2, 66];
export function heldAt(b) {
  const at = p => [p[0] / 1000, p[1] / 1000], t = b.ht / 480, go = (a, c, k) => { k = Math.max(0, Math.min(1, k)); k = k * k * (3 - 2 * k); return [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k, (a[2] || 0) + ((c[2] || 0) - (a[2] || 0)) * k]; }, here = [b.x / FINE / 1000, b.y / FINE / 1000, 0], out = [...at(POCKET.out), 0];
  if (b.hk === IN_BEAM) { const u = GIVE.lift - t; return u < 0.75 ? go(here, UNDER, u / 0.75) : t > 0.3 ? null : go(UNDER, out, 1 - t / 0.3); }
  if (b.hk === IN_SHIP) return t > 0.3 ? null : go(UNDER, out, 1 - t / 0.3);
  if (b.hk === IN_SUPER) { const u = FREED.fly + FREED.land - t, up = [out[0], out[1] - 30, 46]; return t > 0.35 ? go(here, up, u / 0.4) : go(up, out, 1 - t / 0.35); }
  if (b.hk === IN_HOLE) { const u = BUNKER.hold - t, low = [...at(HOLE.mid), -15]; return t > 0.12 ? go(here, low, u / 0.14) : go(low, [...at(HOLE.out), 0], 1 - t / 0.12); }
  return here;
}
/** THE WORDS that lie on the floor for a moment: one or two lines, and how much each matters (a smaller one never covers a bigger one) */
export const WORDS = Object.freeze({ saved: ['BALL SAVED', 1], cut2: ['CLAMP CUT|2 TO GO', 2], cut1: ['CLAMP CUT|1 TO GO', 2], cut0: ['CLAMP CUT|SHOOT THE BEAM', 3], crack: ['CLAMP CRACKED|HIT IT AGAIN', 2], multi: ['MULTIBALL', 4], jackpot: ['JACKPOT', 4], super: ['SUPER|JACKPOT', 5], free: ['HE’S FREE', 5], lock: ['LOCKED AGAIN|HIT THE ARROW', 3], ship: ['NEXT SHIP|2 HITS A CLAMP', 3] });
/** which of them an event says, or '' */
export const wordOf = ([w, a, b, c]) => (w === EV.CLAMP ? (b ? `cut${c}` : 'crack') : w === EV.MULTI ? 'multi' : w === EV.JACKPOT ? 'jackpot' : w === EV.SUPER ? 'super' : w === EV.FREE ? 'free' : w === EV.LOCK ? 'lock' : w === EV.LAND ? 'ship' : w === EV.SAVED ? 'saved' : '');
const WORD = { y: 59.6, wide: 352, line: 47, long: 0.8 };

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
    if (s.see === '' || s.lid || s.gate || s.bumper != null || s.target != null || s.layer !== FLOOR || s.see === 'plunger') continue;
    if (s.sling != null) { B.block(fat(lineOf(s), r), lo, hi, COLOR.sling, COLOR.sling); continue; }
    if (s.form === 'post') { B.block(round(X(s.line[0][0]), Z(s.line[0][1]), r), lo, hi, t, d); continue; }
    const L = lineOf(s); if (s.form === 'solid') B.block(L, lo, hi, t, d); else if (s.out) B.block(band(L, 9), lo, hi, COLOR.wall, COLOR.side); 
    else for (let i = 1; i < L.length; i++) B.block(hull([...round(L[i - 1][0], L[i - 1][1], r), ...round(L[i][0], L[i][1], r)]), lo, hi, s.mat === 'metal' ? COLOR.guide : t, s.mat === 'metal' ? COLOR.guide : d);
  }
  // the apron a lost ball rolls under, the closed hole (a stand-in), the ship: a see-only hull over its base
  B.block([[px(2) - W / 2, py(94.5) - H], [px(30) - W / 2, py(93.2) - H], [px(40) - W / 2, py(96) - H], [px(53) - W / 2, py(96) - H], [px(63) - W / 2, py(93.2) - H], [px(91) - W / 2, py(94.5) - H], [px(91) - W / 2, 0], [px(2) - W / 2, 0]], 0, 32, COLOR.apron, COLOR.apron);
  B.block([[2, 62.5], [7.6, 59.6], [8, 58.6], [8, 54.4], [7.6, 53.4], [2, 50]].map(([x, y]) => [px(x) - W / 2, py(y) - H]), 0, 19, COLOR.block, COLOR.side);   // (the dent of the outside wall is solid, as on the right)
  B.block(round(px(49) - W / 2, py(40.1) - H, 17, 28), 0, 0.5, COLOR.rim, COLOR.rim); B.block(round(px(49) - W / 2, py(40.1) - H, 14, 28), 0, 0.9, COLOR.hole, COLOR.hole);
  add(B.geo(), lit);
  // (the gates are wires: a ball that goes under one is seen whole)
  const wires = builder(); for (const s of SHAPES) if (s.gate) wires.block(band(lineOf(s), 1.6), 12, s.z[1], COLOR.gate, COLOR.gate); add(wires.geo(), new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false })).renderOrder = 2.5;
  const lidS = SHAPES.find(s => s.lid), lidL = lineOf(lidS), lid = add(new THREE.BoxGeometry(lidL[1][0] - lidL[0][0] + 2 * mm(lidS.r), 20, 2 * mm(lidS.r)), plain(COLOR.rubber), (lidL[0][0] + lidL[1][0]) / 2, 10, lidL[0][1]);
  // (closed, the pocket behind it is covered: the cover sinks with the face)
  const cover = (() => { const c = builder(); c.block([[54.6, 41], [56, 36.5], [66, 36.5], [67.4, 41]].map(([x, y]) => [px(x) - W / 2, py(y) - H]), -1, 19.6, COLOR.block, COLOR.side); return add(c.geo(), lit); })();
  const sx = px(64.5) - W / 2, sz = py(22.5) - H, half = px(17.5);
  const hullShape = [[px(13.5), 20], [px(13.5), 42], [half * 0.72, 56], [half, 68], [half, 73], [half * 0.62, 88], [half * 0.52, 90]], domeShape = Array.from({ length: 11 }, (_, i) => [47 * Math.cos(i / 10 * Math.PI / 2), 86 + 76 * Math.sin(i / 10 * Math.PI / 2)]);
  // ---- THE SHIP: a hull, a clear dome, the head under it. It rises a little with every jackpot, drops back, flies off; a ball is always drawn over it
  const ship = new THREE.Group(), lathe = (A, hex, o = {}) => { const m = new THREE.MeshLambertMaterial({ color: hex, side: THREE.DoubleSide, transparent: true, ...o }), e = new THREE.Mesh(new THREE.LatheGeometry(A.map(p => new THREE.Vector2(p[0], p[1])), 40), m); ship.add(e); return e; }; ship.position.set(sx, 0, sz); scene.add(ship);
  const hull3 = lathe(hullShape, COLOR.hull), dome = lathe(domeShape, COLOR.dome, { opacity: 0.3, depthWrite: false }); hull3.renderOrder = 3; dome.renderOrder = 3.3;
  const head = new THREE.Group(), face = new THREE.Mesh(new THREE.SphereGeometry(25, 26, 18), new THREE.MeshLambertMaterial({ color: COLOR.head, transparent: true })); face.scale.set(1, 1.08, 1); face.renderOrder = 3.1; head.add(face); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(7.4, 14, 10), new THREE.MeshBasicMaterial({ color: COLOR.eye, transparent: true })); e.scale.set(0.95, 1.35, 0.6); e.position.set(s * 10.5, 5, 21.5); e.rotation.z = -s * 0.35; e.renderOrder = 3.2; head.add(e); } head.position.set(0, 112, 0); ship.add(head);
  // ---- THE THREE CLAMPS: big yellow blocks on its rim; a hit one shows a crack, a cut one leaves a dark stub
  const clampAt = CLAMPS_AT.map(([x, y]) => [px(x) - W / 2, py(y) - H]), yellow = () => new THREE.MeshLambertMaterial({ color: COLOR.clamp, transparent: true }), clamps = clampAt.map(([x, z], k) => {
    const o = new THREE.Group(), w = k === 2 ? 40 : 35, d = k === 2 ? 30 : 42, top = new THREE.Mesh(new THREE.BoxGeometry(w, k === 2 ? 62 : 46, d), yellow()); top.position.y = k === 2 ? 55 : 84; top.renderOrder = 3.4; o.add(top); const bars = [[-0.24, 0.5, 0.5], [0.02, -0.55, 0.5], [0.26, 0.5, 0.5]].map(([u, r, l]) => { const c = new THREE.Mesh(new THREE.BoxGeometry(w * l, 7, d + 1.5), new THREE.MeshBasicMaterial({ color: COLOR.crack, transparent: true })); c.position.set(u * w, top.position.y + (k === 2 ? 4 : 5), 0.4); c.rotation.z = r; c.renderOrder = 3.5; o.add(c); const t = new THREE.Mesh(new THREE.BoxGeometry(w * l, 1.5, 6), c.material); t.position.set(u * w, top.position.y + (k === 2 ? 31.5 : 23.5), 0); t.rotation.y = r; t.renderOrder = 3.5; o.add(t); return [c, t]; }).flat();
    o.position.set(x, 0, z); scene.add(o); const stub = add(new THREE.BoxGeometry(w * 0.8, 8, d * 0.6), plain(COLOR.stub), x, 24, z + (k === 2 ? 0 : 0)); return { o, top, bars, stub, hot: 0, gone: 0, was: 1, y: top.position.y };
  });
  // ---- THE LASER (from a ramp's crest, or from beside the targets) · THE BEAM leaning from the ship onto its pad
  const light = (hex, r, order) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 10, 1, true), new THREE.MeshBasicMaterial({ color: hex, transparent: true, depthTest: false, depthWrite: false })); m.renderOrder = order; m.visible = false; scene.add(m); return m; }, laser = [light(COLOR.laser, 4.6, 3.8), light(COLOR.laserCore, 1.7, 3.9)], LASER = [[19, 33.6, 72], [74, 33.6, 72], [31.2, 40.6, 24]].map(([x, y, h]) => new THREE.Vector3(px(x) - W / 2, h, py(y) - H)), up1 = new THREE.Vector3(0, 1, 0), v1 = new THREE.Vector3(); let laserT = 0;
  const fire = k => { const a = LASER[k], c = clamps[k], b = v1.set(c.o.position.x, c.y, c.o.position.z), l = a.distanceTo(b); for (const m of laser) { m.scale.set(1, l, 1); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(up1, b.clone().sub(a).normalize()); } laserT = 0.35; };
  const beam = (() => { const n = 28, P = [], I = [], top = [px(63.6) - W / 2, 52, py(29.5) - H, 15], low = [px(61) - W / 2, 1.5, py(39.6) - H, 23]; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; for (const q of [top, low]) P.push(q[0] + q[3] * Math.cos(a), q[1], q[2] + q[3] * Math.sin(a) * (q === low ? 0.95 : 1)); if (i < n) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const m = add(g, new THREE.MeshBasicMaterial({ color: COLOR.beam, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 3.6; m.visible = false; return m; })();
  const pad = add(new THREE.CircleGeometry(24, 30).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: COLOR.beam, transparent: true, opacity: 0.5, depthWrite: false }), px(61) - W / 2, 1, py(39.4) - H); pad.renderOrder = 1.2; pad.visible = false;
  // ---- THE SPINNER: a plate across the right loop
  const plate = add(new THREE.BoxGeometry(px(7.2), 24, 1.6), new THREE.MeshLambertMaterial({ color: COLOR.spinner, transparent: true, depthWrite: false }), px(87) - W / 2, 20, py(39) - H); plate.renderOrder = 4;
  // ---- THE WORDS on the floor: drawn once at the start, always under the balls
  const words = {}; let word = null, wordT = 0, wordW = 0; const wordMesh = add(new THREE.PlaneGeometry(WORD.wide, WORD.line * 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: COLOR.word, transparent: true, depthWrite: false }), px(46.5) - W / 2, 1.2, py(WORD.y) - H); wordMesh.renderOrder = 1.6; wordMesh.visible = false;
  function letters() {
    for (const k in WORDS) { const c = document.createElement('canvas'), x = c.getContext('2d'), L = WORDS[k][0].split('|'), n = 1024 / WORD.wide; c.width = 1024; c.height = Math.round(WORD.line * 2 * n); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; L.forEach((t, i) => { const size = 30 / 0.786 * n, y = c.height / 2 + (i - (L.length - 1) / 2) * WORD.line * n; x.font = `900 ${size}px Orbitron, "Chakra Petch", sans-serif`; const s = Math.min(1, 1000 / (x.measureText(t).width + 14)); x.save(); x.translate(512, y); x.scale(s, 1.24 * (0.5 + 0.5 * s)); x.lineWidth = 15; x.strokeStyle = 'rgba(8,10,15,0.9)'; x.strokeText(t, 0, 0); x.fillStyle = '#fff'; x.fillText(t, 0, 0); x.restore(); });
      const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 4; words[k]?.dispose(); words[k] = T; renderer.initTexture(T); }
    wordMesh.material.map = words.saved; wordMesh.material.needsUpdate = true;
  }
  const speak = k => { const w = WORDS[k][1]; if (wordT > 0 && w < wordW) return; word = k; wordW = w; wordT = WORD.long; wordMesh.material.map = words[k]; };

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

  // ---- the six arrows on the floor: dark, every needed one lit: white, the beam's own cyan
  const arrowGeo = (() => { const s = new THREE.Shape(); [[0, 28.5], [17, 6], [7.5, 6], [7.5, -28.5], [-7.5, -28.5], [-7.5, 6], [-17, 6]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); return g; })();
  /** left ramp, right loop, left loop, right ramp, the targets, the beam (the bits of engine.js's needs()): x, y in percent */
  const ARROWS = [[19, 50.3], [86.6, 43], [7, 43], [74, 50.3], [37, 46], [61, 46]], arrows = ARROWS.map(([x, y]) => { const m = add(arrowGeo, flat(COLOR.arrow), px(x) - W / 2, 0.8, py(y) - H); m.renderOrder = 1; return m; });
  // ---- the top lanes' lights, the kickback, the ball-saver's light between the flippers
  const lanes = [0, 1, 2].map(k => add(new THREE.PlaneGeometry(16, 30).rotateX(-Math.PI / 2), flat(COLOR.laneOff), (X(TOPLANES.x[k]) + X(TOPLANES.x[k + 1])) / 2, 0.8, py(13) - H)), kick = add(new THREE.BoxGeometry(20, 10, 9), plain(COLOR.kick), px(5.5) - W / 2, 5, py(91.5) - H), save = add(new THREE.CircleGeometry(9, 24).rotateX(-Math.PI / 2), flat(COLOR.kickOff), px(46.5) - W / 2, 0.8, py(91.6) - H);

  // ---- what moves: flippers, bumpers, slingshots, targets, the plunger
  const flipGeo = (() => { const n = 12, L = FLIP.len, b = FLIP.base, t = FLIP.tip, tilt = Math.asin((b - t) / L), A = []; for (let i = 0; i <= n; i++) { const a = Math.PI / 2 - tilt + (Math.PI + 2 * tilt) * i / n; A.push([b * Math.cos(a), -b * Math.sin(a)]); } for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 - (-tilt) + (Math.PI - 2 * tilt) * i / n; A.push([L + t * Math.cos(a), -t * Math.sin(a)]); } const g = builder(); g.block(hull(A), 3, 21, COLOR.flipper, COLOR.flipper); g.block(round(0, 0, 4.4), 20, 23, COLOR.pivot, COLOR.pivot); return g.geo(); })();
  const flips = PIVOT.map((p, k) => { const o = new THREE.Group(), m = new THREE.Mesh(flipGeo, lit); if (k) m.rotation.y = Math.PI; o.add(m); o.position.set(X(p[0]), 0, Z(p[1])); scene.add(o); return o; });
  const bumpers = SHAPES.filter(s => s.bumper != null).map(s => { const x = X(s.line[0][0]), z = Z(s.line[0][1]), r = mm(s.r); add(new THREE.CylinderGeometry(r * 0.72, r * 0.72, 22, 28), plain(COLOR.skirt), x, 11, z); const g = new THREE.CylinderGeometry(r * 0.8, r, 12, 32); return add(g, plain(COLOR.bumper), x, 28, z); });
  const slings = SHAPES.filter(s => s.sling != null).map(s => { const L = lineOf(s), [a, b] = [L[2], L[0]], l = Math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2), m = add(new THREE.BoxGeometry(l, 12, 5), plain(COLOR.slingFace), (a[0] + b[0]) / 2, 15, (a[1] + b[1]) / 2); m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); const s0 = s.sling ? -1 : 1; m.userData = { x: m.position.x + s0 * 2, z: m.position.z - 1, nx: s0 * 0.94, nz: -0.34 }; m.position.x = m.userData.x; m.position.z = m.userData.z; return m; });
  const targets = SHAPES.filter(s => s.target != null).map(s => { const L = lineOf(s), r = mm(s.r), m = add(new THREE.BoxGeometry(L[1][0] - L[0][0] + 2 * r, 26, 2 * r), plain(COLOR.target), (L[0][0] + L[1][0]) / 2, 13, L[0][1]); m.userData.z = m.position.z; m.userData.up = 1; return m; });
  const rod = add(new THREE.BoxGeometry(22, 14, 30), plain(COLOR.plunger), X(LANE.x), 8, 0);

  // ---- the balls: white with a dark rim, a soft shadow on the floor under each
  const ballMat = new THREE.ShaderMaterial({ transparent: true, depthFunc: THREE.AlwaysDepth, uniforms: { uC: { value: new THREE.Color(COLOR.ball) }, uR: { value: new THREE.Color(COLOR.ballRim) } }, vertexShader: 'varying vec3 vN; varying vec3 vE; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vE = -p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform vec3 uC; uniform vec3 uR; varying vec3 vN; varying vec3 vE; void main() { vec3 n = normalize(vN); float d = dot(n, normalize(vE)); float k = smoothstep(0.42, 0.56, d); vec3 c = uC * (0.8 + 0.2 * clamp(n.y * 0.6 - n.x * 0.3 + 0.4, 0.0, 1.0)); gl_FragColor = vec4(mix(uR, c, k), 1.0);\n#include <colorspace_fragment>\n}' });
  const shadeMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uC: { value: new THREE.Color(COLOR.shadow) }, uA: { value: 0.62 } }, vertexShader: 'varying vec2 vQ; void main() { vQ = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uC; uniform float uA; varying vec2 vQ; void main() { float d = length(vQ); gl_FragColor = vec4(uC, uA * (1.0 - smoothstep(0.35, 1.0, d))); }' });
  const underMat = ballMat.clone(); underMat.depthFunc = THREE.LessEqualDepth;   // (only a lost ball goes under something: the apron)
  const ballGeo = new THREE.SphereGeometry(R, 28, 20), shadeGeo = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), balls = [0, 1].map(() => { const b = add(ballGeo, ballMat), s = add(shadeGeo, shadeMat); b.renderOrder = 4.5; s.renderOrder = 2; b.visible = s.visible = false; return { b, s, up: 0, was: [] }; });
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
  const HOT = { bumper: 0.11, sling: 0.09, target: 0.16 }, c1 = new THREE.Color(), c2 = new THREE.Color(), mix = (m, a, b, k) => m.material.color.copy(c1.setHex(a)).lerp(c2.setHex(b), k);
  const shapesHot = { bumper: new Float32Array(3), sling: new Float32Array(2), target: new Float32Array(3) }, ease = (v, to, k) => v + (to - v) * Math.min(1, k), A = { lift: 0, lid: 0, jump: 0, yaw: 0, pitch: 0, bump: 0, last: -1 };

  /** what just happened (a step's ev) */
  function hear(ev) { for (const e of ev) { const [w, a, b] = e, t = wordOf(e); if (t) speak(t); if (w === EV.CLAMP) { clamps[a].hot = 0.34; if (b) clamps[a].gone = 0.42; fire(a); A.jump = 0.5; } else if (w === EV.LAND || w === EV.LOCK) { A.bump = 0.25; if (w === EV.LOCK) clamps[2].hot = 0.3; } else if (w === EV.MULTI || w === EV.SUPER) A.jump = 0.5; if (w === EV.BUMPER) shapesHot.bumper[a] = HOT.bumper; else if (w === EV.SLING) shapesHot.sling[a] = HOT.sling; else if (w === EV.TARGET) shapesHot.target[a] = HOT.target; } }
  /** how high the bottom of a ball is (mm) */
  function highOf(b) { if (b.lay === RAILS) { const P = RAIL_LINES[b.side]; let i = 0; const s = b.s / 480; while (i < P.length - 2 && P[i + 1][3] <= s) i++; const k = (s - P[i][3]) / (P[i + 1][3] - P[i][3]); return mm(P[i][2] + (P[i + 1][2] - P[i][2]) * Math.max(0, Math.min(1, k))); } return b.lay === LEFT || b.lay === RIGHT ? mm(rampHigh(b.y / FINE)) : 0; }

  /** the ship and everything of the story: read from the game, so a game that is laid down anywhere shows it right */
  function story(g, dt, beat) {
    const open = g.mode === BEAM || g.mode === SUPER, on = open || g.mode === LIFT || (g.mode === ESCAPE && g.et < 480 * FREED.door), et = g.et / 480, esc = g.mode === ESCAPE;
    // the lid, the beam
    A.lid = ease(A.lid, g.pocket ? 1 : 0, dt / 0.07); lid.position.y = 10 - 21 * A.lid; cover.position.y = -21 * A.lid; cover.visible = A.lid < 0.98; beam.visible = on; pad.visible = on || (esc && g.balls.some(b => b.hk)); if (pad.visible) { beam.material.opacity = 0.3 + 0.1 * beat; pad.material.opacity = 0.42 + 0.25 * beat; }
    // the ship: up a little with every jackpot, away, the next one down
    A.lift = esc ? 0 : ease(A.lift, 15 * g.jack, dt / (g.jack ? 0.16 : 0.06)); A.bump = Math.max(0, A.bump - dt); const S3 = ship.position;
    if (esc && et < FREED.fly) { const u = Math.max(0, (et - FREED.door) / (FREED.fly - FREED.door)), k = u * u; S3.set(sx - 40 * k, 45 * Math.min(1, et / 0.3) + 2300 * k, sz + 1560 * k); ship.rotation.z = 0.22 * Math.sin(u * 5); ship.visible = u < 0.97; }
    else if (esc) { const u = Math.min(1, (et - FREED.fly) / (FREED.land - 0.05)), k = (1 - u) * (1 - u); S3.set(sx, 1000 * k, sz - 300 * k); ship.rotation.z = 0; ship.visible = true; }
    else { S3.set(sx, A.lift - (calm ? 0 : 7 * Math.sin(A.bump / 0.25 * Math.PI)), sz); ship.rotation.z = 0; ship.visible = true; }
    const o = esc && et < FREED.fly ? Math.min(1, et / FREED.door) : 0; dome.rotation.x = -1.5 * o; dome.position.set(0, 86 * o * 0.9, -44 * o); 
    // the head looks at the ball (the lowest one), jumps when a clamp goes
    let b = null; for (const q of g.balls) if (q.ph === PLAY && (!b || q.y > b.y)) b = q; const tx = b ? mm(b.x / FINE) - W / 2 - sx : 0, tz = b ? mm(b.y / FINE) - H - sz : 300, d = Math.sqrt(tx * tx + tz * tz) || 1; A.yaw = ease(A.yaw, Math.max(-1.15, Math.min(1.15, Math.atan2(tx, Math.max(40, tz + 80)))), dt / 0.12); A.pitch = ease(A.pitch, d < 260 ? 0.15 : 0.02, dt / 0.15); head.rotation.set(-0.42 + A.pitch * 2, A.yaw, 0, 'YXZ'); A.jump = Math.max(0, A.jump - dt); head.position.y = 112 + (calm ? 0 : 20 * Math.abs(Math.sin(A.jump / 0.5 * Math.PI * 2)) * Math.min(1, A.jump * 4)) + (esc && et < FREED.fly ? 16 * o : 0);
    // the clamps
    for (let k = 0; k < 3; k++) { const c = clamps[k], n = esc ? 0 : g.clamp[k], holds = n > 0; c.hot = Math.max(0, c.hot - dt); c.gone = holds ? 0 : Math.max(0, c.gone - dt); const q = c.gone / 0.42; c.o.visible = holds || c.gone > 0; c.stub.visible = !holds; for (const e of c.bars) e.visible = holds && g.ship > 1 && n === 1 && !(k === 2 && g.one); if (!c.o.visible) continue;
      c.top.material.color.copy(c1.setHex(COLOR.clamp)).lerp(c2.setHex(COLOR.clampHot), c.hot > 0 && Math.floor(c.hot * 22) % 2 ? 1 : 0); c.o.position.y = holds ? 0 : 46 * (1 - q); c.top.rotation.z = holds ? 0 : (k === 0 ? 1.1 : -1.1) * (1 - q); c.top.material.opacity = holds ? 1 : Math.min(1, q * 1.6); }
    laserT = Math.max(0, laserT - dt); for (const m of laser) { m.visible = laserT > 0; if (m.visible) { const t = Math.min(1, laserT / 0.12); m.scale.x = m.scale.z = 0.35 + 0.65 * t; m.material.opacity = m === laser[1] ? t : 0.9 * t; } }
    plate.rotation.x = g.spinA / 1e6 * Math.PI * 2; 
    wordT = Math.max(0, wordT - dt); wordMesh.visible = wordT > 0; if (wordT > 0) wordMesh.material.opacity = Math.min(1, wordT / 0.14, (WORD.long - wordT) / 0.05 + 0.3);
  }

  /** one picture: everything at its newest place; dt = seconds since the last one */
  function draw(g, dt) {
    S.t += dt; for (const k in shapesHot) { const A = shapesHot[k]; for (let i = 0; i < A.length; i++) A[i] = Math.max(0, A[i] - dt); }
    for (let k = 0; k < 2; k++) flips[k].rotation.y = (k ? -1 : 1) * g.flip[k].a / TURN * DEG;
    for (let k = 0; k < 3; k++) { const h = shapesHot.bumper[k] / HOT.bumper, m = bumpers[k]; mix(m, COLOR.bumper, COLOR.bumperHot, h); m.position.y = 28 - 5 * h; const q = shapesHot.target[k] / HOT.target; mix(targets[k], COLOR.target, COLOR.targetHot, q); const T = targets[k].userData; T.up = ease(T.up, (g.down >> k) & 1 ? 0 : 1, dt / 0.045); targets[k].position.z = T.z - 2.5 * q; targets[k].position.y = 13 - 26.5 * (1 - T.up); lanes[k].material.color.setHex(g.skillOn && g.skill === k && !g.over ? COLOR.laneOn : COLOR.laneOff); }
    for (let k = 0; k < 2; k++) { const h = shapesHot.sling[k] / HOT.sling, m = slings[k], u = m.userData; mix(m, COLOR.slingFace, COLOR.slingHot, h); m.position.x = u.x + u.nx * 6 * h; m.position.z = u.z + u.nz * 6 * h; }
    const beat = calm ? 1 : 0.5 + 0.5 * Math.cos(S.t * 7.5); const N = g.over ? 0 : needs(g); for (let k = 0; k < 6; k++) { const m = arrows[k]; if ((N >> k) & 1) m.material.color.copy(c1.setHex(k === 5 ? COLOR.beamLow : COLOR.litLow)).lerp(c2.setHex(k === 5 ? COLOR.beamArrow : COLOR.lit), k === 5 ? 0.45 + 0.55 * beat : 0.25 + 0.75 * beat); else m.material.color.setHex(COLOR.arrow); }
    story(g, dt, beat);
    kick.material.color.setHex(g.kickback ? COLOR.kick : COLOR.kickOff); kick.position.y = g.kickback ? 5 : 1; const left = g.phase === READY || g.phase === PULLING || g.balls.some(b => b.lane && !b.saved) ? 9 : saveLeft(g) / 480; save.material.color.setHex(left > 3 || (left > 0 && Math.floor(S.t * 6) % 2 === 0) ? COLOR.save : COLOR.kickOff);
    const pw = powerOf(g) / 1000, over = g.phase === READY || g.phase === PULLING; rod.position.z = py(90) - H + R + 15 + (over ? pw * 26 : 0);
    for (let i = 0; i < 2; i++) { const b = g.balls.find(q => q.id === i + 1), o = balls[i], first = !!b && (b.ph !== WAIT || g.balls.find(q => q.ph === WAIT) === b), at = b && b.ph === PLAY && b.lay === HELD ? heldAt(b) : undefined; o.b.visible = o.s.visible = !!b && !g.over && first && at !== null; if (!b || !o.b.visible) { o.k.visible = false; o.was.length = 0; continue; } if (b.lay === RAILS || (at && at[2] < 0)) o.s.visible = false; const t = at ? at[2] : highOf(b); o.up = t >= o.up || b.lay !== FLOOR ? t : Math.max(t, o.up - dt * 260); const x = (at ? at[0] : mm(b.x / FINE)) - W / 2, z = (at ? at[1] : mm(b.y / FINE)) - H; o.b.material = z > py(93) - H && x < px(91) - W / 2 ? underMat : ballMat; const r = R * (1.25 + o.up / 90); o.b.position.set(x, o.up + R, z + (over ? pw * 26 : 0)); o.s.position.set(x + 3 + o.up * 0.25, 1.1, z + 3 + (over ? pw * 26 : 0)); o.s.scale.set(r, 1, r); if (dt > 0) streak(o, x, o.up + R, z, (b.lay === RAILS ? b.sv : Math.sqrt(b.vx * b.vx + b.vy * b.vy)) / 1e6, b.ph === PLAY && !at); }
    renderer.render(scene, cam);
  }
  /** everything drawn once, unseen, so no program is left for a game */
  function warm(g) { letters(); for (const m of [wordMesh, beam, pad, ...laser]) m.visible = true; for (const c of clamps) for (const e of c.bars) e.visible = true; for (const o of balls) o.b.visible = o.s.visible = o.k.visible = true; renderer.compile(scene, cam); renderer.render(scene, cam); draw(g, 0); }
  return { renderer, resize, draw, hear, warm, letters, speak, S, arrows: ARROWS, camera: cam };
}
