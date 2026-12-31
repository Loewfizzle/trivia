// THE ALIEN RUNNER — THE GRAY-BLOCK VIEW (R1 + R2 — docs/alienrun.md "THE VIEW"): three.js, plain shapes, no textures. It reads the run, it never changes it.
// He stands at z = 0, the road comes along −z. Everything is made once; a frame writes matrices only (no garbage).
import * as THREE from 'three';
import { loadModel } from '../lightsout/models.js';
import { createKind } from '../lightsout/horde.js';
import { M, HZ, LANE, MOON, FLIGHT, CRASH, FARM, NY, TS, BEAM, KINDS, CAM, SHIP, DUCK_T, JUMP, MUGGER, SEEN } from './tuning.js';
import { SEG, TRIP_LEN, poseOf } from './course.js';
import { RUN, JUMPING, DUCKING, BOUNCING, SLAMMING, CLIMB, DIVE, flying } from './engine.js';
import { build, SHAPES, SAUCER } from './shapes.js';
import { COLOR, LOOK, EDGES, EDGE_PT, CYAN } from './colors.js';
import { REAL_SHAPES, CANISTER } from './real.js';

const LM = LANE / 1000, FAR = 150, DEG = Math.PI / 180;
const hash = n => { let t = Math.imul(n ^ 0x5bd1e995, 0x27d4eb2d); t ^= t >>> 15; t = Math.imul(t, 0x165667b1); return ((t ^ (t >>> 13)) >>> 0) / 4294967296; };
const ease = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), smooth = x => { const u = clamp(x, 0, 1); return u * u * (3 - 2 * u); };

export function createView(host, { calm = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.info.autoReset = true; host.appendChild(renderer.domElement); renderer.domElement.className = 'ar-canvas';
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(66, 390 / 844, 0.5, 320);
  scene.fog = new THREE.Fog(0x000000, 85, FAR); scene.background = new THREE.Color(0);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x8a8f9a, 2.1), sun = new THREE.DirectionalLight(0xffffff, 1.9); sun.position.set(-3, 8, 6); scene.add(hemi, sun);
  const lit = new THREE.MeshLambertMaterial({ vertexColors: true }), flat = c => new THREE.MeshBasicMaterial({ color: c });

  // ---- the camera: he is 14.5 % of the screen's height, his feet a quarter up from the bottom, the horizon a third down from the top; the wider the view the nearer it stands
  const rig = { h: CAM.h / 1000, z: CAM.z / 1000, x: 0, y: 0, fov: 66, kick: 0, lift: 0 };
  function aim(fov) {
    const f = 0.5 / Math.tan(fov * DEG / 2), p = Math.atan(0.167 / f), A = Math.tan(p + Math.atan(0.25 / f)), B = Math.tan(p + Math.atan(0.105 / f));
    rig.z = 1.8 / (A - B); rig.h = A * rig.z; rig.pitch = p; if (Math.abs(cam.fov - fov) > 0.02) { cam.fov = fov; cam.updateProjectionMatrix(); }
  }

  // ---- the ground: two lengths of road (this stage's + the next one's), the lane dashes, the blocks beside it
  const plane = new THREE.PlaneGeometry(1, 1); plane.rotateX(-Math.PI / 2); plane.translate(0, 0, -0.5);
  const strip = [0, 1].map(() => { const road = new THREE.Mesh(plane, flat(0)), side = new THREE.Mesh(plane, flat(0)); road.frustumCulled = side.frustumCulled = false; scene.add(side, road); return { road, side }; });
  const inst = (geo, mat, max) => { const m = new THREE.InstancedMesh(geo, mat, max); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; scene.add(m); return m; };
  const cube = new THREE.BoxGeometry(1, 1, 1), tint = new THREE.Color();
  const DASH = 5, dashes = inst(cube, new THREE.MeshBasicMaterial({ color: 0xffffff }), 150), blocks = inst(cube, new THREE.MeshLambertMaterial({ color: 0xffffff }), 260);
  const put = (m, i, x, y, z, sx, sy, sz) => { const a = m.instanceMatrix.array, o = i * 16; a[o] = sx; a[o + 1] = a[o + 2] = a[o + 3] = a[o + 4] = 0; a[o + 5] = sy; a[o + 6] = a[o + 7] = a[o + 8] = a[o + 9] = 0; a[o + 10] = sz; a[o + 11] = 0; a[o + 12] = x; a[o + 13] = y; a[o + 14] = z; a[o + 15] = 1; };
  /** the same with a turn about x (roll), then y */
  const putR = (m, i, x, y, z, s, rx, ry, rz = 0, sy = 1) => { E.set(rx, ry, rz); Q4.setFromEuler(E); V1.set(x, y, z); V2.set(s, s * sy, s); MX.compose(V1, Q4, V2); MX.toArray(m.instanceMatrix.array, i * 16); };
  const E = new THREE.Euler(), Q4 = new THREE.Quaternion(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), MX = new THREE.Matrix4();
  blocks.setColorAt(0, tint.setHex(0xffffff));

  // ---- the props: one draw a kind
  const kinds = {}, test = {}, real = {}; for (const [id, [rule, parts]] of Object.entries(SHAPES)) { test[id] = build(rule, parts); real[id] = build(...REAL_SHAPES[id]); kinds[id] = inst(real[id], lit, id === 'fence' || id === 'barricade' || id === 'rock' ? 40 : 24); }
  // THE WHITE EDGE (real colors only): one flat bar a lane, on top of what he jumps, under what he ducks (colors.js#EDGES)
  const edges = inst(cube, new THREE.MeshBasicMaterial({ color: 0xffffff }), 110);
  // THE BIG CELLS: a canister (high up it stands, low on the ground it lies)
  const bigs = inst(build(0, CANISTER), new THREE.MeshLambertMaterial({ vertexColors: true, color: CYAN, emissive: 0x0b5c68 }), 24);
  const cellGeo = (() => { const g = new THREE.OctahedronGeometry(0.3, 0); g.scale(0.85, 1.25, 0.85); return g; })(), cells = inst(cellGeo, new THREE.MeshLambertMaterial({ color: COLOR.cell, emissive: 0x9fa6b0 }), 160);
  const disc = new THREE.CircleGeometry(1, 24); disc.rotateX(-Math.PI / 2);
  const shades = inst(disc, new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.55, depthWrite: false }), 40), warns = inst(disc, new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.86, depthWrite: false }), 12);
  const bits = inst(cube, new THREE.MeshBasicMaterial({ color: 0xffffff }), 90); bits.setColorAt(0, tint);
  // (in space no shadow is seen: a dark red patch says which lane a thing is in, a pale one where he flies)
  const patch = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.8, depthWrite: false }), marks = inst(disc, patch(0x5c1512), 40), under = new THREE.Mesh(disc, patch(0x2f3b4c)); under.scale.set(0.8, 1, 0.8); under.visible = false; scene.add(under);
  // the steps + the beam at the end of Times Square, the ship that waits on the moon
  const stepsOf = (a, b, c, e) => build(0, Array.from({ length: 12 }, (_, i) => ['box', [7, 0.24 * (i + 1), 0.7], [0, 0.12 * (i + 1), -0.35 - i * 0.7], a]).concat(Array.from({ length: 12 }, (_, i) => ['box', [7, 0.07, 0.08], [0, 0.24 * (i + 1) - 0.02, 0.02 - i * 0.7], b]), [-0.95, 0.95].map(q => ['box', [0.1, 0.04, 14], [q, 2.89, -15.4], c]), [['box', [7, 2.88, 14], [0, 1.44, -15.4], e]]));
  const stepsTest = stepsOf(0x55575f, 0x9da0aa, 0x8b8e98, 0x5a5c64), stepsReal = stepsOf(0x8f1f22, 0xb04a48, 0xa04a4a, 0x7d2023), steps = new THREE.Mesh(stepsReal, lit); steps.visible = false; scene.add(steps);
  const stepCow = new THREE.Mesh(kinds.cow.geometry, lit); stepCow.visible = false; scene.add(stepCow);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.35, 60, 28, 1, true), new THREE.MeshBasicMaterial({ color: 0xc8ff9a, transparent: true, opacity: 0.36, depthWrite: false, side: THREE.DoubleSide, fog: false })); beam.visible = false; scene.add(beam);
  const ship = new THREE.Group(), hull = new THREE.Mesh(build(0, SAUCER), lit); ship.add(hull); scene.add(ship);
  const limeLit = new THREE.MeshLambertMaterial({ color: COLOR.lime, emissive: 0x1c4a05 }), glass = new THREE.MeshLambertMaterial({ color: 0xdfe8ee, transparent: true, opacity: 0.28, depthWrite: false });
  const pilot = new THREE.Mesh(new THREE.SphereGeometry(0.27, 18, 14), limeLit), dome = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), glass); pilot.position.y = 0.38; dome.position.y = 0.2; dome.scale.y = 1.15; ship.add(pilot, dome); ship.scale.setScalar(0.86);

  // ---- him: the LIGHTS OUT trooper in lime with a big ball for a head; until he is there (or never), a capsule with the same head
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.3, 22, 16), limeLit), body = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.72, 6, 14), limeLit); scene.add(ball, body);
  let man = null, headAt = null;
  loadModel('trooper').then(md => {
    if (!md) return;
    try {
      const g = md.geo, pos = g.attributes.position, J = g.attributes.aJ, W = g.attributes.aW, R = md.boneNames.indexOf('Wrist.R'), L = md.boneNames.indexOf('Wrist.L'), hd = md.boneNames.indexOf('Head');
      const own = v => { let b = 0; for (let k = 1; k < 4; k++) if (W.getComponent(v, k) > W.getComponent(v, b)) b = k; return J.getComponent(v, b); };
      // (the gun hangs on the right hand: whatever has no twin on the left one is the gun)
      const key = (x, y, z) => `${Math.round(x * 100)},${Math.round(y * 100)},${Math.round(z * 100)}`, left = new Set(); for (let v = 0; v < pos.count; v++) if (own(v) === L) for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) for (const c of [-1, 0, 1]) left.add(key(-pos.getX(v) + a / 100, pos.getY(v) + b / 100, pos.getZ(v) + c / 100));
      const gone = new Uint8Array(pos.count); for (let v = 0; v < pos.count; v++) { const b = own(v); if (b === hd || (b === R && !left.has(key(pos.getX(v), pos.getY(v), pos.getZ(v))))) gone[v] = 1; }
      const I = g.index.array, keep = []; for (let i = 0; i < I.length; i += 3) if (!(gone[I[i]] || gone[I[i + 1]] || gone[I[i + 2]])) keep.push(I[i], I[i + 1], I[i + 2]); g.setIndex(keep);
      const col = g.attributes.color.array; for (let i = 0; i < col.length; i += 3) { const l = 0.32 + 0.35 * (0.3 * col[i] + 0.59 * col[i + 1] + 0.11 * col[i + 2]); col[i] = col[i + 1] = col[i + 2] = l; } g.attributes.paint.array.fill(1);
      // his neck in every frame of the run (the ball sits on it)
      const c = md.clips.run, D = md.pose.image.data, w = md.pose.image.width; headAt = [];
      for (let f = 0; f <= c.frames; f++) { const at = ((c.row + (f % c.frames)) * w + hd * 2) * 4, h = k => THREE.DataUtils.fromHalfFloat(D[at + k]); V1.set(0, 1.62, 0.02).applyQuaternion(Q4.set(h(0), h(1), h(2), h(3))); headAt.push([V1.x + h(4), V1.y + h(5), V1.z + h(6)]); }
      const k = createKind(md, { max: 1, rough: 0.6, metal: 0 }); k.count = 1; k.twin.visible = false; tint.setHex(COLOR.lime); k.tint(0, tint.r, tint.g, tint.b, 1); k.play(0, k.ids.run, 0); scene.add(k.mesh); man = k; man.clip = c;
    } catch (e) { console.warn('the stand-in stays a capsule', e); }
  });

  // ---- little pieces: dust, sparks, a shield's glass
  const BN = 90, bp = new Float32Array(BN * 7); let bi = 0;
  const bit = (x, y, z, vx, vy, vz, life, hex, size) => { const o = bi * 7; bp[o] = x; bp[o + 1] = y; bp[o + 2] = z; bp[o + 3] = vx; bp[o + 4] = vy; bp[o + 5] = vz; bp[o + 6] = life; bs[bi] = size; bits.setColorAt(bi, tint.setHex(hex)); bits.instanceColor.needsUpdate = true; bi = (bi + 1) % BN; };
  const bs = new Float32Array(BN);
  let dice = 7; const rnd = () => { dice = (dice * 48271) % 2147483647; return dice / 2147483647; }, sway = () => rnd() * 2 - 1;

  const S = { t: 0, lean: 0, sq: 1, look: -1, d: 0, x: 0, y: 0, mugX: 0, mugRun: 0, spin: 0, low: 0, real: true }, P = { x: 0, y: 0, r: 0, side: 0 }, count = {};
  function resize() { const w = host.clientWidth || 390, h = host.clientHeight || 844; renderer.setPixelRatio(Math.min(3, window.devicePixelRatio || 1)); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  resize(); aim(66);

  /** REAL COLORS (true) or the old test colors: every shape is there already, only the pointers change */
  function look(on) {
    S.real = !!on; for (const id in kinds) kinds[id].geometry = on ? real[id] : test[id]; stepCow.geometry = kinds.cow.geometry; steps.geometry = on ? stepsReal : stepsTest; edges.visible = !!on;
    cells.material.color.setHex(on ? CYAN : COLOR.cell); cells.material.emissive.setHex(on ? 0x0f7f90 : 0x9fa6b0); bigs.material.color.setHex(on ? CYAN : COLOR.cell); bigs.material.emissive.setHex(on ? 0x0b5c68 : 0x6b7078); marks.material.color.setHex(on ? 0x8791a3 : 0x5c1512);
  }
  look(true);

  /** the road's looks at a stage */
  const paint = st => { const L = LOOK[st]; scene.background.setHex(L.sky); scene.fog.color.setHex(L.sky); };

  /** one picture: `a` (0 … 1) between the tick before (px, py, pd) and now; dt = seconds since the last one */
  function draw(run, prev, a, dt) {
    S.t += dt; const d = prev.d + (run.d - prev.d) * a, x = (prev.x + (run.x - prev.x) * a) / 1000, y = (prev.y + (run.y - prev.y) * a) / 1000;
    const base = Math.floor(d / TRIP_LEN) * TRIP_LEN, at = d - base; let st = 0; while (st < 6 && at >= SEG[st].to) st++;
    const seg = SEG[st], v = run.v || 15000, inTo = (at - seg.from) / M, left = (seg.to - at) / M, air = flying(run), p = (at - seg.from) / seg.len;
    if (S.look !== st) { S.look = st; paint(st); }
    // ---- how far below the ground lies: the ship takes off, falls out of the sky; the beam lifts him
    let sink = 0; if (st === FLIGHT) sink = inTo < 45 ? smooth(inTo / 45) * 70 : 999; else if (st === CRASH) sink = p < 0.4 ? 46 * (1 - p / 0.4) : 0; else if (st === BEAM) sink = smooth((p - 0.12) / 0.8) * 26;
    const next = st === FARM || st === NY || st === CRASH ? st + 1 : st === TS ? TS : -1;
    strip.forEach((s, i) => {
      const L = LOOK[i ? next : st], on = i ? next >= 0 && left < FAR : sink < 900; s.road.visible = s.side.visible = !!on && !!L; if (!on || !L) return;
      const z0 = i ? -left : 30, len = i ? 320 : left < FAR && next >= 0 ? left + 30 : 330; s.road.material.color.setHex(L.road); s.side.material.color.setHex(L.side);
      s.road.position.set(0, -sink, z0); s.road.scale.set(3 * LM + 0.3, 1, len); s.side.position.set(0, -sink - 0.05, z0); s.side.scale.set(260, 1, len);
    });
    // ---- the lane lines
    let n = 0; const m0 = Math.floor(at / M / DASH) - 2; dashes.material.color.setHex(LOOK[st].line);
    for (let k = m0; k < m0 + 34 && n < 146; k++) { const z = -(k * DASH - at / M); for (const lx of [-1.5, -0.5, 0.5, 1.5]) { if (Math.abs(lx) > 1 && (k & 1) && st !== FLIGHT) continue; put(dashes, n++, lx * LM, (st === FLIGHT ? 0 : -sink) + 0.012, z, Math.abs(lx) > 1 ? 0.06 : 0.1, 0.012, Math.abs(lx) > 1 ? 4.2 : 2.1); } }
    dashes.count = n; dashes.instanceMatrix.needsUpdate = true;
    // ---- the blocks beside the road (plain gray, never a prop): what tells the speed
    n = 0; const step = st === FLIGHT ? 9 : 7, b0 = Math.floor(at / M / step) - 1;
    for (let k = b0; k < b0 + 24 && n < 250; k++) {
      const pos = k * step, z = -(pos - at / M), u = pos * M; let s2 = st; while (s2 < 6 && u >= SEG[s2].to) s2++; while (s2 > 0 && u < SEG[s2].from) s2--; const q = (u - SEG[s2].from) / SEG[s2].len; if (u < 0) continue;
      if (s2 !== st && (next < 0 || s2 !== next)) continue;
      const L = LOOK[s2], c = L.block, one = (bx, by, bz, sx, sy, sz, hex) => { put(blocks, n, bx, by - (s2 === FLIGHT ? 0 : sink), bz, sx, sy, sz); blocks.setColorAt(n, tint.setHex(hex)); n++; };
      const barn = s2 === FARM ? SEG[FARM].to - u < 26 * M : s2 === NY && u - SEG[NY].from < 20 * M;
      if (barn) { one(-3.5, 2.6, z, 0.5, 5.2, step, 0x4a4038); one(3.5, 2.6, z, 0.5, 5.2, step, 0x4a4038); one(0, 5.4, z, 7.5, 0.4, step, 0x3b332d); one(0, 5.1, z, 7, 0.4, 0.5, 0x5f544a); continue; }
      for (const s of [-1, 1]) {
        const r = hash(k * 2 + (s > 0 ? 1 : 0) + s2 * 977);
        if (s2 === MOON) { if (r < 0.6) one(s * (4.6 + r * 14), 0.2 + r * 0.5, z + r * 3, 1 + r * 3, 0.6 + r * 1.8, 1.2 + r * 3, c); }
        else if (s2 === FLIGHT) {
          if (q > 0.27 && q < 0.53) { one(s * 3.6, 3.2, z, 0.5, 7.6, 1.1, c); if (s > 0) { one(0, 6.9, z, 7.4, 0.5, 1.1, c); one(0, -0.5, z, 7.4, 0.3, 1.1, 0x23272e); } one(s * 4.1, 3.2, z - 3, 0.3, 7.6, step, 0x171a20); }
          else one(s * (7 + r * 38), -14 + hash(k * 7 + s) * 34, z, 0.16, 0.16, q > 0.53 ? 5 : 0.6, 0x9aa3b0);
        } else if (s2 === FARM || s2 === CRASH) { if (q > 0.47 && s2 === FARM) { one(s * (3.7 + r * 0.3), 1.2, z, 0.9, 2.3 + r * 0.5, step - 0.7, c); one(s * 5.4, 1.3, z + 2, 1.6, 2.7, step, 0x151b10); } else if (r < 0.35) one(s * (7 + r * 30), 0.5, z, 1.2 + r * 4, 1 + r * 3, 2 + r * 3, 0x2a2017); }
        else { const hi = s2 === NY ? 7 + r * 20 : 9 + r * 16; one(s * (5.4 + 3), hi / 2, z, 5.6, hi, step - 0.9, r > 0.5 ? c : L.side + 0x080808); one(s * 3.35, 0.09, z, 0.9, 0.18, step, L.side + 0x101010); if (s2 >= TS && r < 0.7) one(s * 5.5, 4.2 + r * 2, z, 0.2, 3.2, 4.4, 0x5d6170); }
      }
    }
    blocks.count = n; blocks.instanceMatrix.needsUpdate = true; if (blocks.instanceColor) blocks.instanceColor.needsUpdate = true;

    // ---- the props
    for (const k in kinds) count[k] = 0; let en = 0; const ptAt = host.clientHeight * 0.5 / Math.tan(cam.fov * DEG / 2); let sh = 0, wn = 0, mk = 0; S.spin += dt;
    const O = run.course.obs, sameTrip = run.trip === Math.floor(d / TRIP_LEN);
    for (let i = run.o0; sameTrip && i < O.length; i++) {
      const o = O[i], dist = o.d - d; if (dist > 118 * M) break;
      const K = KINDS[o.k], id = K.id, m = kinds[id];  
      if (o.k === MUGGER && run.done[i] && run.mugs) continue;   // (he is off with the cells: drawn below)
      poseOf(o, Math.round(dist), P); const z = -P.r / 1000, len = K.len / 1000; if (z > (len > 3 ? 9 + len : 2.4) || z < -FAR) continue;   // (a small thing behind him never stands before the camera)
      const px = P.x / 1000, py = P.y / 1000, w = id === 'combine' || id === 'duster' ? 1 : o.n;
      if (o.hit && (K.rule === 1 || id === 'drone' || id === 'mugger' || id === 'astronaut') && z > -0.5) continue;   // (what he broke is gone)
      for (let q = 0; q < w; q++) {
        const xx = px + (q - (w - 1) / 2) * LM, j = count[id]; if (j >= m.instanceMatrix.count) break; count[id]++;
        if (id === 'bale') putR(m, j, xx, 0.55, z - 0.45, 1, -P.r / 550 * 1.6, 0);
        else if (id === 'fire') putR(m, j, xx, py, z, 1, 0, 0, clamp((o.x0 - o.x) / 9000, -0.3, 0.3) * (1 - P.side / 1000));
        else if (id === 'satellite') putR(m, j, xx, 0, z, 1, 0, Math.sin(i * 7 + S.t * 0.6) * 0.12, Math.sin(i * 3 + S.t * 0.8) * 0.09);
        else if (id === 'astronaut') putR(m, j, xx, py + 0.1, z, 1, 0, 0, clamp((o.x - P.x) / 9000, -0.3, 0.3));
        else if (id === 'buggy') putR(m, j, xx, 0, z, 1, 0, P.side < 1000 ? clamp((o.x0 - o.x) / 6000, -0.4, 0.4) : 0);
        else if (id === 'dish') putR(m, j, xx, 0, z, 1, 0, P.side < 1000 ? 0.35 * Math.sign(o.x0 - o.x || 1) * (1 - P.side / 1000) : 0);
        else if (id === 'drone') put(m, j, xx, Math.sin(S.t * 5 + i) * 0.05, z, 1, 1, 1);
        else if (id === 'cow') putR(m, j, xx - 0.35, 0, z, 1, 0, -0.42, 0, i === S.cow ? 1 - 0.35 * Math.max(0, 1 - (S.t - S.cowT) / 0.25) : 1);
        else put(m, j, xx, py, z, 1, 1, 1);
      }
      // the white edge: never thinner than EDGE_PT points from the moment he has to read it (SEEN); farther away it shrinks with the road
      const ed = S.real && EDGES[id];
      if (ed) {
        const far = Math.min(-z, o.v * SEEN / 1000 * (100 + (K.k || 0)) / 100) + rig.z, T = Math.max(0.09, EDGE_PT * far / ptAt), y = ed[1] + (ed[0] === 1 ? -0.25 : 0.3) * T + (id === 'drone' ? Math.sin(S.t * 5 + i) * 0.05 : py), wide = id === 'duster' ? ed[2] : ed[2] + (o.n - 1) * LM;
        if (en < 108) put(edges, en++, px, y, z + ed[3] + 0.05, wide, T, 0.12);
      }
      // the shadows that warn: the ball's on its lane 1.5 s ahead, the plane's coming up the road 2 s ahead
      if (K.mv === 'swing' && dist < 1.55 * v * HZ && wn < 11) put(warns, wn++, o.x / 1000, 0.03, -dist / M - 0.8, 0.95, 1, 1.5);
      else if (id === 'duster' && dist < 2.2 * v * HZ && wn < 11) put(warns, wn++, 0, 0.03, z - 1.4, 3.3, 1, 1.6);
      else if (st === FLIGHT || id === 'fire') { if (K.rule === 3 && mk < 38 && z > -90) put(marks, mk++, o.x / 1000, 0.03, -dist / M - len / 2, 0.85, 1, 1.5); }
      else if (sh < 38 && z > -70) put(shades, sh++, px, 0.02, z - len / 2, (o.hw + 180) / 1000, 1, len * 0.5 + 0.35);
    }
    // the mugger on the run: ahead of him with the cells, the backpack glowing (test colors: all white); how far he is caught = the page's bar
    const mg = run.mug;
    if (mg) {
      S.mugX = mg.t < 2 ? mg.x / 1000 : ease(S.mugX, mg.x / 1000, 1 - Math.exp(-dt * 22)); S.mugRun = Math.min(1, mg.t / 26); const z = -7 * smooth(S.mugRun), j = count.thief++, hop = Math.abs(Math.sin(S.t * 11));
      let up = 0; for (let i = run.o0; i < O.length; i++) { const q = O[i], r = (q.d - d) / M + z; if (r > 6) break; if (KINDS[q.k].rule === 1 && Math.abs(q.x / 1000 - S.mugX) < 1) up = Math.max(up, 1.45 * (1 - (r / 3.4) * (r / 3.4))); }
      putR(kinds.thief, j, S.mugX, up + hop * 0.12, z, 1, S.real ? 0.16 : -0.22, S.real ? Math.PI : 0, 0); if (sh < 38) put(shades, sh++, S.mugX, 0.02, z - 0.3, 0.5, 1, 0.5);
    }
    edges.count = en; edges.instanceMatrix.needsUpdate = true;
    for (const k in kinds) { kinds[k].count = count[k]; if (count[k]) kinds[k].instanceMatrix.needsUpdate = true; }
    // ---- the cells
    n = 0; let bn = 0; const C = run.course.cells, turn = S.t * 3.2;
    for (let i = run.c0; sameTrip && i < C.length && n < 158; i++) { const q = C[i], z = -(q.d - d) / M; if (z < -105) break; if (run.taken[i] || z > 4) continue;
      if (q.big) { if (bn < 23) { const lies = q.y < 1000; putR(bigs, bn++, q.x / 1000, q.y / 1000 + (lies ? 0 : Math.sin(turn + i) * 0.06), z * q.far / 100, lies ? 0.7 : 1, 0, lies ? Math.sin(turn * 0.5) * 0.2 : turn * 0.6, lies ? Math.PI / 2 : 0.16, lies ? 1.3 : 1); } continue; }
      putR(cells, n++, q.x / 1000, q.y / 1000 + Math.sin(turn + i) * 0.05, z, 1, 0, turn + i * 0.5); }
    cells.count = n; cells.instanceMatrix.needsUpdate = true; bigs.count = bn; bigs.instanceMatrix.needsUpdate = true;

    // ---- the ends of the stages
    const toShip = st === MOON ? left : 99; steps.visible = stepCow.visible = (st === TS && left < FAR) || st === BEAM;
    if (steps.visible) { const z = st === TS ? -(left - 8.4) : 8.4 + inTo; steps.position.set(0, -sink, z); stepCow.position.set(2.5, 2.88 - sink, z - 13); }
    beam.visible = (st === TS && left < 90) || st === BEAM; if (beam.visible) { beam.position.set(st === BEAM || left < 12 ? x : 0, 30, st === TS ? -left - 2 : Math.min(0, -2 + inTo)); beam.material.opacity = 0.34 + 0.06 * Math.sin(S.t * 9); }

    // ---- him
    const vx = (run.x - prev.x) / 1000, lean = clamp(vx / 0.2375, -1, 1); S.lean = ease(S.lean, lean, 1 - Math.exp(-dt * 24));
    let up = y, sq = 1, pitch = 0.12, rate = Math.min(1.8, v / 10000);
    const last = Math.min(1, left / (v / 1000 * 0.42));
    if (st === MOON && toShip < v / 1000 * 0.42 && run.st !== JUMPING) up = Math.max(up, SHIP.y / 1000 * smooth(1 - last));   // (the jump into the ship)
    if (st === TS && left < 8.4) up += (1 - left / 8.4) * 2.88; else if (st === BEAM) { up += Math.max(0, 2.88 - sink); pitch = 0; rate = 0.5; }
    if (run.st === JUMPING || run.st === BOUNCING) { const T = run.st === JUMPING ? (run.stage === MOON ? JUMP.moon.t : JUMP.earth.t) : 72, q = (run.at + a) / T; sq = 1 + 0.2 * Math.exp(-q * 7) - 0.04; pitch = 0.3 - 0.35 * q; rate = 0.35; }
    else if (run.st === SLAMMING) { sq = 1.15; pitch = 0; rate = 0.2; }
    S.low = ease(S.low, run.st === DUCKING && run.at < DUCK_T - 4 ? 1 : 0, 1 - Math.exp(-dt * 34)); pitch = ease(pitch, 1.18, S.low); rate *= 1 - 0.6 * S.low;
    S.sq = ease(S.sq, sq, 1 - Math.exp(-dt * 26)); const blink = run.safe > 0 && !run.over && run.safe < 80 && (run.safe >> 2) & 1, me = !blink;
    ship.visible = (air && me) || (st === MOON && left < FAR); ball.visible = !air && me; body.visible = !air && !man && me; if (man) man.mesh.visible = !air && me;
    if (st === MOON) { ship.position.set(ease(0, x, smooth(1 - left / 30)), SHIP.y / 1000 - 0.35 + Math.sin(S.t * 2) * 0.08, -left - 0.2); ship.rotation.set(0, S.t * 0.6, 0); pilot.visible = false; }
    else if (air) { pilot.visible = true; const dip = st === CRASH ? 0.35 : 0; ship.position.set(x, (st === CRASH ? SHIP.y / 1000 * (1 - smooth(p / 0.4)) + 0.4 : y) + Math.sin(S.t * 3.1) * 0.05, 0); ship.rotation.set((run.st === CLIMB ? 0.3 : run.st === DIVE ? -0.3 : 0) * (run.st === RUN ? 0 : Math.max(0, 1 - run.at / 14)) - dip, 0, -S.lean * 0.42); }
    if (!air) {
      const s = 0.86, q = S.sq, sp = Math.sin(pitch), cp = Math.cos(pitch);
      let hx = 0, hy = 1.62, hz = 0;
      if (man) { man.rate[0] = rate * 1.0; man.place(0, x, up, 0, Math.PI, s, pitch, q); man.update(dt); let f = man.curT[0] / man.clip.len; f = (f - Math.floor(f)) * man.clip.frames; const i = Math.floor(f), A = headAt[i], B = headAt[i + 1], w = f - i; hx = -(A[0] + (B[0] - A[0]) * w) * 0.5; hy = (A[1] + (B[1] - A[1]) * w) * 0.89; hz = (A[2] + (B[2] - A[2]) * w) * s; }
      else { body.position.set(x, up + 0.72 * q * cp, -0.7 * sp); body.rotation.set(-pitch, 0, -S.lean * 0.25); body.scale.y = q; hy = 1.44 + Math.abs(Math.sin(S.t * 11)) * 0.05; }
      ball.position.set(x + hx - S.lean * -0.12, up + hy * q * cp - hz * sp + 0.04, -(hy * q * sp + hz * cp)); ball.scale.set(1, 1.08, 1);
    }
    if (sink < 1 && !(st === MOON && toShip < 3)) put(shades, sh++, x, 0.025, air ? 0 : -0.1, clamp(0.5 - up * 0.05, 0.3, 0.6), 1, clamp(0.42 - up * 0.04, 0.26, 0.5));
    shades.count = sh; shades.instanceMatrix.needsUpdate = true; warns.count = wn; warns.instanceMatrix.needsUpdate = true; marks.count = mk; marks.instanceMatrix.needsUpdate = true; under.visible = st === FLIGHT; under.position.set(x, 0.02, 0);
    // ---- the little pieces
    n = 0; const vz = v / 1000; for (let i = 0; i < BN; i++) { const o = i * 7; if (bp[o + 6] <= 0) { put(bits, i, 0, -50, 0, 0.001, 0.001, 0.001); continue; } bp[o + 6] -= dt; bp[o] += bp[o + 3] * dt; bp[o + 1] = Math.max(0.03, bp[o + 1] + bp[o + 4] * dt); bp[o + 2] += (bp[o + 5] + vz * 0.5) * dt; bp[o + 4] -= 12 * dt; const k = bs[i] * Math.min(1, bp[o + 6] * 5); put(bits, i, bp[o], bp[o + 1], bp[o + 2], k, k, k); n = i + 1; } bits.count = n; bits.instanceMatrix.needsUpdate = true;

    // ---- the camera: 60 % of a lane change, 25 % of a jump, smoothly, never tilted; a little wider as it gets faster
    const wide = 65 + clamp((v / 1000 - 15) / 30, 0, 1) * 6; rig.fov = ease(rig.fov, wide, 1 - Math.exp(-dt * 2)); aim(rig.fov);
    rig.x = ease(rig.x, x * CAM.lane, 1 - Math.exp(-dt * 11)); rig.y = ease(rig.y, (air ? y - SHIP.y / 1000 : up) * CAM.jump, 1 - Math.exp(-dt * 9)); rig.kick *= Math.exp(-dt * 11);
    cam.position.set(rig.x + (calm ? 0 : rig.kick * 0.5), rig.h + rig.y, rig.z - (calm ? 0 : Math.abs(rig.kick) * 0.6)); cam.rotation.set(-rig.pitch, 0, 0);
    renderer.render(scene, cam); S.x = x; S.y = up;
  }
  const spray = (n, x, y, z, hex, vx, vy, size, life) => { for (let i = 0; i < n; i++) bit(x + sway() * 0.3, y + rnd() * 0.2, z + sway() * 0.3, sway() * vx, rnd() * vy, sway() * 2, life * (0.6 + rnd() * 0.6), hex, size * (0.6 + rnd() * 0.8)); };
  return {
    /** how far through its stage a place lies (0 … 1) */
    part: d => { const at = d % TRIP_LEN; let i = 0; while (at >= SEG[i].to) i++; return (at - SEG[i].from) / SEG[i].len; },
    draw, resize, renderer, cam, scene, look,
    dust: hard => spray(hard ? 12 : 7, S.x, 0.05, 0.1, 0x8d9098, 3.4, 1.8, 0.11, 0.35),
    shards: () => { spray(18, S.x, 1.1, 0, 0xdff2ff, 6, 6, 0.15, 0.6); if (!calm) rig.kick = 1; },
    /** a near miss: sparks where the prop is (1 left · 2 right · 3 under him · 4 over him); the camera stays still */
    sparks(side) {
      const sx = side === 1 ? -1 : side === 2 ? 1 : 0, px = S.x + sx * 0.55, py = side === 3 ? S.y + 0.05 : side === 4 ? S.y + 1.15 : S.y + 0.9;
      for (let i = 0; i < 9; i++) bit(px + sway() * 0.12, py + sway() * (sx ? 0.45 : 0.08), -0.2 + sway() * 0.3, sx ? sx * (0.6 + rnd() * 2.4) : sway() * 4, side === 3 ? rnd() * 1.2 : 1 + rnd() * 3, rnd() * 3, 0.22 + rnd() * 0.16, 0xffe9a0, 0.05 + rnd() * 0.04);
    },
    cell: big => { const c = S.real ? CYAN : 0xaeb8c6; if (big) spray(16, S.x, S.y + 1.2, -0.3, c, 5, 5, 0.09, 0.42); else spray(4, S.x, S.y + 1.1, -0.3, c, 2.5, 3, 0.035, 0.22); },
    cow(i) { S.cow = i; S.cowT = S.t; this.dust(true); },
    hasMan: () => !!man, screen: (x, y, z) => { V1.set(x, y, z).project(cam); return [(V1.x + 1) / 2, (1 - V1.y) / 2]; },
    reset() { rig.x = rig.y = rig.kick = 0; S.lean = 0; S.low = 0; S.look = -1; S.cow = -1; bp.fill(0); },
  };
}
