// THE ALIEN RUNNER — THE VIEW (docs/alienrun.md "THE VIEW"): three.js. It reads the run, it never changes it. He stands at z = 0, the road comes along −z.
// The moon, the flight, him, his ship + the effects are real (moon.js · flight.js · props.js · alien.js · ship.js · fx.js, all through look.js); the farm too (farm.js); New York + Times Square are still plain blocks, through the same
// output. Everything is made once, before the first run; a frame writes numbers only (no garbage).
import * as THREE from 'three';
import { createTiers } from '../kit/tiers.js';
import { M, HZ, LANE, MOON, FLIGHT, CRASH, FARM, NY, TS, BEAM, KINDS, CAM, SHIP, DUCK_T, JUMP, BOUNCE, SEEN, COW } from './tuning.js';
import { SEG, TRIP_LEN, poseOf } from './course.js';
import { RUN, JUMPING, DUCKING, BOUNCING, CLIMB, DIVE, flying } from './engine.js';
import { build, SHAPES, SAUCER } from './shapes.js';
import { COLOR, LOOK, REAL, EDGES, EDGE_PT, CYAN, FARMS } from './colors.js';
import { REAL_SHAPES } from './real.js';
import { U, hx, shown, over, own, still, many, celMat, createOutput } from './look.js';
import { hash } from './forge.js';
import { loadFiles } from './files.js';
import { createAlien, SEAT } from './alien.js';
import { createMoon } from './moon.js';
import { createProps, cellShape, bigShape } from './props.js';
import { createShip } from './ship.js';
import { createFlight } from './flight.js';
import { createFarm, BARN, COW_BIG } from './farm.js';
import { createFall } from './clouds.js';
import { createFx } from './fx.js';
import { DOWN, OUT, CLOSE } from './places.js';

const LM = LANE / 1000, FAR = 150, DEG = Math.PI / 180;
const ease = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), smooth = x => { const u = clamp(x, 0, 1); return u * u * (3 - 2 * u); }, mix2 = (a, b, k) => a + (b - a) * k;

export function createView(host, { calm = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  renderer.info.autoReset = false; host.appendChild(renderer.domElement); renderer.domElement.className = 'ar-canvas';
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(66, 390 / 844, 0.5, 320);
  scene.fog = new THREE.Fog(0x000000, 85, FAR); const out = createOutput(renderer);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x8a8f9a, 2.1), sun = new THREE.DirectionalLight(0xffffff, 1.9); sun.position.set(-3, 8, 6); scene.add(hemi, sun);
  const lit = shown(new THREE.MeshLambertMaterial({ vertexColors: true })), flat = c => shown(new THREE.MeshBasicMaterial({ color: c }));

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
  const DASH = 5, dashes = inst(cube, flat(0xffffff), 150), blocks = inst(cube, shown(new THREE.MeshLambertMaterial({ color: 0xffffff })), 260);
  const put = (m, i, x, y, z, sx, sy, sz) => { const a = m.instanceMatrix.array, o = i * 16; a[o] = sx; a[o + 1] = a[o + 2] = a[o + 3] = a[o + 4] = 0; a[o + 5] = sy; a[o + 6] = a[o + 7] = a[o + 8] = a[o + 9] = 0; a[o + 10] = sz; a[o + 11] = 0; a[o + 12] = x; a[o + 13] = y; a[o + 14] = z; a[o + 15] = 1; };
  /** the same with a turn about x (roll), then y */
  const putR = (m, i, x, y, z, s, rx, ry, rz = 0, sy = 1) => { E.set(rx, ry, rz); Q4.setFromEuler(E); V1.set(x, y, z); V2.set(s, s * sy, s); MX.compose(V1, Q4, V2); MX.toArray(m.instanceMatrix.array, i * 16); };
  const E = new THREE.Euler(), Q4 = new THREE.Quaternion(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), MX = new THREE.Matrix4();
  blocks.setColorAt(0, tint.setHex(0xffffff));

  // ---- the props: one draw a kind
  const kinds = {}, test = {}, real = {}; for (const [id, [rule, parts]] of Object.entries(SHAPES)) { test[id] = build(rule, parts); real[id] = build(...REAL_SHAPES[id]); kinds[id] = inst(real[id], lit, id === 'fence' || id === 'barricade' || id === 'rock' ? 40 : 24); }
  // THE WHITE EDGE (real colors only): one flat bar a lane, on top of what he jumps, under what he ducks (colors.js#EDGES), a thin dark line round it (it stands on pale ground too)
  const edges = inst(cube, flat(0xffffff), 110), lines = inst(cube, flat(0x0b1028), 110);
  // THE CELLS: small glowing canisters; the big one with its ring (with the test colors on: R2's white ones)
  const cells = many(scene, cellShape(), celMat(), 160), bigs = many(scene, bigShape(), celMat(), 24), oldCell = (() => { const g = new THREE.OctahedronGeometry(0.3, 0); g.scale(0.85, 1.25, 0.85); return g; })(), cells0 = inst(oldCell, shown(new THREE.MeshLambertMaterial({ color: COLOR.cell, emissive: 0x9fa6b0 })), 160);
  const disc = new THREE.PlaneGeometry(2, 2); disc.rotateX(-Math.PI / 2);
  // (soft round shadows: under what moves, under what stands in the road, the dark ones that warn)
  const soft = (hex, a, hard) => over(new THREE.ShaderMaterial({ uniforms: own({ uC: { value: new THREE.Vector4(...hx(hex), a) } }), vertexShader: 'varying vec2 vQ; void main() { vQ = uv * 2.0 - 1.0; vec4 p = vec4(position, 1.0);\n#ifdef USE_INSTANCING\np = instanceMatrix * p;\n#endif\ngl_Position = projectionMatrix * modelViewMatrix * p; }', fragmentShader: `varying vec2 vQ; uniform vec4 uC; void main() { float d = length(vQ); gl_FragColor = vec4(uC.rgb, uC.a * (1.0 - smoothstep(${hard}, 1.0, d))); }` }));
  const shades = inst(disc, soft(0x0b1230, 0.8, '0.5'), 42), warns = inst(disc, soft(0x060815, 0.84, '0.5'), 12); shades.renderOrder = -3; warns.renderOrder = -3;
  // the steps + the beam at the end of Times Square, the ship that waits on the moon
  const stepsOf = (a, b, c, e) => build(0, Array.from({ length: 12 }, (_, i) => ['box', [7, 0.24 * (i + 1), 0.7], [0, 0.12 * (i + 1), -0.35 - i * 0.7], a]).concat(Array.from({ length: 12 }, (_, i) => ['box', [7, 0.07, 0.08], [0, 0.24 * (i + 1) - 0.02, 0.02 - i * 0.7], b]), [-0.95, 0.95].map(q => ['box', [0.1, 0.04, 14], [q, 2.89, -15.4], c]), [['box', [7, 2.88, 14], [0, 1.44, -15.4], e]]));
  const stepsTest = stepsOf(0x55575f, 0x9da0aa, 0x8b8e98, 0x5a5c64), stepsReal = stepsOf(0x8f1f22, 0xb04a48, 0xa04a4a, 0x7d2023), steps = new THREE.Mesh(stepsReal, lit); steps.visible = false; scene.add(steps);
  const stepCow = new THREE.Mesh(kinds.cow.geometry, lit); stepCow.visible = false; scene.add(stepCow);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.35, 60, 28, 1, true), shown(new THREE.MeshBasicMaterial({ color: 0xc8ff9a, transparent: true, opacity: 0.36, depthWrite: false, side: THREE.DoubleSide, fog: false }))); beam.visible = false; scene.add(beam);

  // ---- what comes from the files (or its stand-in): made when they are there, before the first run can start
  const front = new THREE.Vector3(); let him = null, moon = null, MP = null, FL = null, FR = null, fall = null, ship = null, fx = null, ready = false; const FOG = hx(0x2b3160), PALE = hx(0xcfd8ea), sky0 = hx(0x050716), sky1 = hx(0x18204a), tmp = [0, 0, 0];
  const tiers = createTiers({ stutter: true, apply: t => { tier = t; if (fx) fx.tier(t); if (FL) FL.tier(t); if (FR) FR.tier(t); } }); let tier = 2;
  async function make() {
    const f = await loadFiles(); moon = createMoon(scene, f); FL = createFlight(scene, f); FL.tier(tier); MP = createProps(scene, f.props); FR = createFarm(scene, f.props, { moon: f.moon }); FR.tier(tier); fall = createFall(scene); const saucer = () => { const g = build(0, SAUCER), c = g.attributes.color, a = new Float32Array(c.count * 4), t = new THREE.Color(); for (let i = 0; i < c.count; i++) { t.setRGB(c.getX(i), c.getY(i), c.getZ(i)).convertLinearToSRGB(); a[i * 4] = t.r; a[i * 4 + 1] = t.g; a[i * 4 + 2] = t.b; } g.setAttribute('aC', new THREE.BufferAttribute(a, 4)); return g; };
    ship = createShip(scene, f.props && f.props.ufo, f.props ? null : saucer()); him = createAlien(scene, f.alien); him.onStep = moon => { if (S.onStep && S.ko < 0) S.onStep(moon); }; fx = createFx(scene); fx.tier(tier); have.alien = !!f.alien; have.props = !!f.props; have.earth = !!(f.day && f.clouds); have.moon = !!f.moon;
    // (everything is drawn once, unseen, so no program and no picture is left for a run)
    const was = []; scene.traverse(o => { if (o.isMesh) { was.push([o, o.visible, o.count]); o.visible = true; if (o.isInstancedMesh && !o.count) o.count = 1; } }); moon.warm(); MP.warm(); FR.warm(); FL.warm(false); cam.updateMatrixWorld(); cam.getWorldDirection(front).multiplyScalar(9).add(cam.position); fx.warm(true, front.x, front.y, front.z); renderer.setRenderTarget(out.main); try { if (renderer.compileAsync) await Promise.race([renderer.compileAsync(scene, cam), new Promise(r => setTimeout(r, 6000))]); } catch { /* the first draw compiles */ }
    out.draw(scene, cam, true); FL.warm(true); out.draw(scene, cam, true); for (const [o, v, n] of was) { o.visible = v; if (o.isInstancedMesh) o.count = n; } moon.hide(); FL.reset(); FR.reset(); fx.warm(false); ready = true; return true;
  }
  const have = { alien: false, props: false, earth: false, moon: false }, whenReady = make().catch(e => { console.warn('the picture', e); return false; });

  const S = { t: 0, lean: 0, look: -1, x: 0, y: 0, real: true, idle: false, w: 390, h: 844, ko: -1, koY: 0, koShip: false, leap: -1, bank: 0, hitG: 0, sx: null, sy: 0, went: null, passed: null, flash: 0, lid: 0, hot: 0, puff: 0, dirt: 0, wide: 0, ground: 0, v: 15 }, A = { x: 0, y: 0, z: 0, st: 0, at: 0, T: 0, moon: true, v: 15, lean: 0, idle: false, seat: false, fall: 0, size: 1, dt: 0, t: 0, tick: 0, board: false }, wasUp = new Float32Array(512), P = { x: 0, y: 0, r: 0, side: 0 }, count = {};
  function resize() { const w = host.clientWidth || 390, h = host.clientHeight || 844, dpr = Math.min(3, window.devicePixelRatio || 1); S.w = w; S.h = h; U.uPx.value = dpr; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); out.size(Math.floor(w * dpr), Math.floor(h * dpr)); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  resize(); aim(66);

  /** REAL COLORS (true) or the old test colors: every shape is there already, only the pointers change */
  function look(on) {
    S.real = !!on; for (const id in kinds) kinds[id].geometry = on ? real[id] : test[id]; stepCow.geometry = kinds.cow.geometry; steps.geometry = on ? stepsReal : stepsTest; edges.visible = lines.visible = !!on; cells0.visible = !on;
  }
  look(true);

  /** the road's looks at a stage */
  const paint = st => { const c = st === MOON ? FOG : hx(LOOK[st].sky); scene.fog.color.setRGB(c[0], c[1], c[2]); U.uFogC.value.set(c[0], c[1], c[2]); scene.fog.near = st === MOON ? 74 : 85; U.uFog.value.set(scene.fog.near, FAR); };

  /** one picture: `a` (0 … 1) between the tick before (px, py, pd) and now; dt = seconds since the last one */
  function draw(run, prev, a, dt) {
    if (!ready) return; const t0 = performance.now(); S.t += dt; U.uT.value = S.t % 1000; const d = prev.d + (run.d - prev.d) * a, x = (prev.x + (run.x - prev.x) * a) / 1000, y = (prev.y + (run.y - prev.y) * a) / 1000;
    const base = Math.floor(d / TRIP_LEN) * TRIP_LEN, at = d - base; let st = 0; while (st < 6 && at >= SEG[st].to) st++;
    const seg = SEG[st], v = run.v || 15000, wild = st === MOON, inTo = (at - seg.from) / M, left = (seg.to - at) / M, air = flying(run), p = (at - seg.from) / seg.len;
    const fm = FR.where(at), farm = fm >= 0, key = farm ? -2 : st; if (S.look !== key) { S.look = key; paint(st); }   // (the farm goes by meters: from the start of the crash to 35 m into New York)
    // ---- how far below the ground lies: the ship takes off, falls out of the sky; the beam lifts him
    let sink = 0; if (st === FLIGHT) sink = inTo < 60 ? 90 * (inTo / 60) * (inTo / 60) : 999; else if (st === CRASH) sink = p < DOWN ? 15 * (1 - p / DOWN) : 0; else if (st === BEAM) sink = smooth((p - 0.12) / 0.8) * 26;
    const next = st === FARM || st === NY || st === CRASH ? st + 1 : st === TS ? TS : -1;
    strip.forEach((s, i) => {
      const L = LOOK[i ? next : st], on = i ? next >= 0 && left < FAR : sink < 900; s.road.visible = s.side.visible = !!on && !!L && !wild && st !== FLIGHT && !(farm && (i ? next : st) < NY); if (!s.road.visible) return;
      const z0 = farm ? Math.min(30, fm - BARN.to) : i ? -left : 30, len = i ? 320 : left < FAR && next >= 0 ? left + 30 : 330; s.road.material.color.setHex(L.road); s.side.material.color.setHex(L.side);
      s.road.position.set(0, -sink, z0); s.road.scale.set(3 * LM + 0.3, 1, len); s.side.position.set(0, -sink - 0.05, z0); s.side.scale.set(260, 1, len);
    });
    // ---- the sky of every stage; the moon: its ground + all that stands beside the road (it drops away under the ship as the flight begins)
    moon.sky.visible = st !== FLIGHT && !farm;
    if (st === FLIGHT) { FL.draw(run.course, inTo, S.t, S.w, S.h, S.h * 0.333, v / 1000, rig.h + rig.y, rig.x, calm, cam.fov); const c = FL.haze; U.uFogC.value.set(c[6], c[7], c[8]); scene.fog.color.setRGB(c[6], c[7], c[8]); }   // (its haze follows its sky)
    else if (farm) { FL.hide(); FR.draw(run.course, fm, sink, S.t, S.w, S.h, S.h * 0.333, v / 1000, rig.x, x, S.ko < 0); const c = FR.FOGC; U.uFogC.value.set(c[0], c[1], c[2]); scene.fog.color.setRGB(c[0], c[1], c[2]); scene.fog.near = FR.FOGR[0]; scene.fog.far = FR.FOGR[1]; U.uFog.value.set(FR.FOGR[0], FR.FOGR[1]); }
    else { FL.hide(); const L = hx3(LOOK[st].sky); moon.sky2(wild ? sky0 : L, wild ? sky1 : L, wild ? 1 : 0, S.w * (0.85 - 0.02 * p), S.h * 0.333 * (0.5 - 0.07 * p), wild ? S.w * (0.168 + 0.165 * p) : 0, -0.262 - 0.05 + p * 0.1 + S.t * 0.0004, 0.385 + S.t * 0.0011, S.w, S.h, S.h * 0.333); }
    if (wild) moon.draw(inTo, seg.len / M / 2, seg.len / M, 0, 0); else if (st === FLIGHT && inTo < 58) moon.draw(SEG[MOON].len / M + inTo, SEG[MOON].len / M / 2, SEG[MOON].len / M, sink, smooth((inTo - 26) / 30)); else moon.hide(); if (!farm) FR.hide(); if (fall) fall.draw(S.w, S.h, st === FLIGHT ? -(seg.len / M - inTo) / (v / 1000) : farm ? fm / (v / 1000) : 9);
    // ---- the lane lines
    let n = 0; const m0 = Math.floor(at / M / DASH) - 2; dashes.material.color.setHex(LOOK[farm ? NY : st].line); const from = farm ? SEG[NY].from + 20 * M : 0;
    for (let k = m0; !wild && st !== FLIGHT && k < m0 + 34 && n < 146; k++) { const z = -(k * DASH - at / M); if (k * DASH * M < from) continue; for (const lx of [-1.5, -0.5, 0.5, 1.5]) { if (Math.abs(lx) > 1 && (k & 1)) continue; put(dashes, n++, lx * LM, -sink + 0.012, z, Math.abs(lx) > 1 ? 0.06 : 0.1, 0.012, Math.abs(lx) > 1 ? 4.2 : 2.1); } }
    dashes.count = n; dashes.instanceMatrix.needsUpdate = true;
    // ---- the blocks beside the road (plain gray, never a prop): what tells the speed
    n = 0; const step = 7, b0 = Math.floor(at / M / step) - 1;
    for (let k = b0; !wild && st !== FLIGHT && k < b0 + 24 && n < 250; k++) {
      const pos = k * step, z = -(pos - at / M), u = pos * M; let s2 = st; while (s2 < 6 && u >= SEG[s2].to) s2++; while (s2 > 0 && u < SEG[s2].from) s2--; if (u < 0 || u < from || s2 === CRASH || s2 === FARM) continue;
      if (s2 !== st && (next < 0 || s2 !== next)) continue;
      const L = LOOK[s2], c = L.block, one = (bx, by, bz, sx, sy, sz, hex) => { put(blocks, n, bx, by - sink, bz, sx, sy, sz); blocks.setColorAt(n, tint.setHex(hex)); n++; };
      for (const s of [-1, 1]) {
        const r = hash(k * 2 + (s > 0 ? 1 : 0) + s2 * 977);
        if (s2 === MOON || s2 === FLIGHT) continue;
        { const hi = farm && fm < BARN.from + 9 ? 7.5 : s2 === NY ? 7 + r * 20 : 9 + r * 16; one(s * (5.4 + 3), hi / 2, z, 5.6, hi, step - 0.9, r > 0.5 ? c : L.side + 0x080808); one(s * 3.35, 0.09, z, 0.9, 0.18, step, L.side + 0x101010); if (s2 >= TS && r < 0.7) one(s * 5.5, 4.2 + r * 2, z, 0.2, 3.2, 4.4, 0x5d6170); }
      }
    }
    blocks.count = n; blocks.instanceMatrix.needsUpdate = true; if (blocks.instanceColor) blocks.instanceColor.needsUpdate = true;

    // ---- the props
    for (const k in kinds) count[k] = 0; let en = 0; const ptAt = S.h * 0.5 / Math.tan(cam.fov * DEG / 2), seenTo = wild ? 148 : st === FLIGHT ? 140 : farm ? 130 : 118, low = st === CRASH ? sink : 0; U.uPt.value = 1 / ptAt; let sh = 0, wn = 0;
    const O = run.course.obs, sameTrip = run.trip === Math.floor(d / TRIP_LEN); if (S.went !== run.course) { S.went = run.course; S.passed = new Uint8Array(O.length); } const was = st === FLIGHT ? S.passed : null;
    for (let i = run.o0; sameTrip && i < O.length; i++) {
      const o = O[i], dist = o.d - d; if (dist > seenTo * M) break;
      const K = KINDS[o.k], id = K.id, m = kinds[id], fly = FL.has(id), ours = S.real && K_FARM.has(id) && FR.has(id), mine = ours || (S.real && (fly || (wild && MP.has(id)))); if (st === FLIGHT ? !fly : fly && wild) continue;   // (the flight's things wait until he flies, the farm's until he is through the clouds)
      poseOf(o, Math.round(dist), P); const z = -P.r / 1000, len = K.len / 1000, plane = ours && id === 'duster'; if (plane && z < -FAR && !FR.level(o)) FR.cross(o, dist, FAR); if (z > (len > 3 ? 9 + len : ours && i === S.cow ? 5.2 : 2.4) || z < -FAR) continue;   // (a small thing behind him never stands before the camera)
      const px = P.x / 1000, py = (plane && FR.level(o) ? 0 : P.y / 1000) - low, w = id === 'combine' || id === 'duster' ? 1 : o.n, gone = K.rule !== 0 && id.startsWith('door') ? FL.shut(o, dist) : 0;
      if (o.hit && (K.rule === 1 || id === 'drone' || id === 'astronaut') && z > -0.5 && !(ours && id === 'fence')) continue;   // (what he broke is gone)
      for (let q = 0; q < w; q++) {
        const xx = px + (q - (w - 1) / 2) * LM; if (o.hit && ours && id === 'fence' && Math.abs(xx - S.broke) < 1) continue;   // (only his section breaks)
        if (fly && z > -138 && z < 1) FL.glow(xx, z - len / 2 + 1.2, id === 'fire' ? 0.55 + 0.45 * P.side / 1000 : 1, id === 'fire'); if (fly && mine) { FL.prop(o, i, id, xx, py, z, S.t, P.side / 1000, gone); if (id === 'satellite' && dt > 0 && z > -46 && z < -3 && fx.rnd() < dt * 1.6) fx.sparks(3, xx + 0.2, i % 2 ? 1.5 : 3.14, z - 0.4, fx.sway() * 0.5, 0.4, 0.5); continue; } if (ours) { FR.prop(o, i, id, xx, py, z, dist, S.t, x, i === S.cow ? S.t - S.cowT : -1); if (dt > 0) farmFx(id, i, xx, z, dt); continue; } if (mine) { realProp(o, i, id, xx, py, z, dt, v); continue; } const j = count[id]; if (j >= m.instanceMatrix.count) break; count[id]++;
        if (id === 'bale') putR(m, j, xx, 0.55, z - 0.45, 1, -P.r / 550 * 1.6, 0);
        else if (id === 'fire') putR(m, j, xx, py, z, 1, 0, 0, clamp((o.x0 - o.x) / 9000, -0.3, 0.3) * (1 - P.side / 1000));
        else if (id === 'astronaut') putR(m, j, xx, py + 0.1, z, 1, 0, 0, clamp((o.x - P.x) / 9000, -0.3, 0.3));
        else if (id === 'buggy') putR(m, j, xx, 0, z, 1, 0, P.side < 1000 ? clamp((o.x0 - o.x) / 6000, -0.4, 0.4) : 0);
        else if (id === 'dish') putR(m, j, xx, 0, z, 1, 0, P.side < 1000 ? 0.35 * Math.sign(o.x0 - o.x || 1) * (1 - P.side / 1000) : 0);
        else if (id === 'drone') put(m, j, xx, Math.sin(S.t * 5 + i) * 0.05, z, 1, 1, 1);
        else if (id === 'cow') putR(m, j, xx - 0.35, 0, z, 1, 0, -0.42, 0, i === S.cow ? 1 - 0.35 * Math.max(0, 1 - (S.t - S.cowT) / 0.25) : 1);
        else put(m, j, xx, py, z, 1, 1, 1);
      }
      // the white edge: never thinner than EDGE_PT points from the moment he has to read it (SEEN); farther away it shrinks with the road
      if (id === 'fire' && was && was[i] > 0 && dist <= 0 && !o.hit && Math.abs(o.x / 1000 - x) < CLOSE && S.ko < 0) FL.flare(o.x / 1000 - x, 0.35); if (was) was[i] = dist > 0 ? 1 : 0;   // (a rock goes by one lane away: the field flares)
      // (a 1 behind an edge = the thing carries its white itself; the stand-in of a file that failed does not: it gets the bar)
      const ed = S.real && !(o.hit && z > -0.5) && EDGES[id];
      if (ed && !(ed[4] && FR.has(id === 'duster' ? 'wing' : id)) && gone < 0.6 && z > -FR.F.cut) {
        const far = Math.min(-z, o.v * SEEN / 1000 * (100 + (K.k || 0)) / 100) + rig.z, T = Math.max(0.09, EDGE_PT * far / ptAt), y = ed[1] + (ed[0] === 1 ? -0.25 : 0.3) * T + (id === 'drone' ? Math.sin(S.t * 5 + i) * 0.05 : py) + (id === 'doorlow' ? -3.3 : 6.2) * gone, wide = ed[2] + (o.n - 1) * LM, L = (fly ? 3 : 1.3) * far / ptAt;
        if (en < 108) { put(lines, en, px, y, z + ed[3] + 0.03, wide + 2 * L, T + 2 * L, 0.12); put(edges, en++, px, y, z + ed[3] + 0.05, wide, T, 0.12); }
      }
      // the shadows that warn: the ball's on its lane 1.5 s ahead, the plane's coming up the road 2 s ahead
      if (K.mv === 'swing' && dist < 1.55 * v * HZ && wn < 11) put(warns, wn++, o.x / 1000, 0.03, -dist / M - 0.8, 0.95, 1, 1.5);
      else if (id === 'duster') { if (dist < 2.9 * v * HZ && wn < 11) { const q = Math.min(z - 1.4 + Math.max(0, py) * 0.9, -2); put(warns, wn++, 0, 0.03, q, 3.4, 1, clamp(-q * 0.075, 1.8, 4.2)); } }   // (it races up the road before the plane)
      else if (!fly && sh < 38 && z > -90 && !o.hit) put(shades, sh++, px, 0.02 - low, z - len / 2, (o.hw + 180) / 1000, 1, len * 0.5 + 0.35);
    }
    edges.count = lines.count = en; edges.instanceMatrix.needsUpdate = lines.instanceMatrix.needsUpdate = true; MP.done(); if (st === FLIGHT) FL.done(); if (farm) FR.done(dt, S.ko >= 0 ? 0 : v / 1000);
    for (const k in kinds) { kinds[k].count = count[k]; if (count[k]) kinds[k].instanceMatrix.needsUpdate = true; }
    // ---- the cells
    n = 0; const C = run.course.cells, turn = S.t * 3.2;
    for (let i = run.c0; sameTrip && i < C.length && n < 158; i++) { const q = C[i], z = -(q.d - d) / M; if (z < (wild ? -146 : -105)) break; if (run.taken[i] || z > 4 || (st === FLIGHT && -z > left)) continue; const y = q.y / 1000 - low, x = q.x / 1000;
      if (q.big) { const lies = q.y < 1000, k = bigs.n; if (k < 23) { putR(bigs.m, k, x, y + (lies ? 0.02 : Math.sin(turn + i) * 0.06), z * q.far / 100, lies ? 0.7 : 1, lies ? 0 : 0.2, lies ? Math.sin(turn * 0.5) * 0.2 : turn * 0.6, lies ? Math.PI / 2 : 0.2); bigs.n++; } continue; }
      if (S.real) { putR(cells.m, n++, x, y + Math.sin(turn + i) * 0.05, z, 1, 0.16, turn + i * 0.5, 0.24); cells.n = n; } else putR(cells0, n++, x, y + Math.sin(turn + i) * 0.05, z, 1, 0, turn + i * 0.5); }
    cells0.count = S.real ? 0 : n; cells0.instanceMatrix.needsUpdate = true; cells.done(); bigs.done();

    // ---- the ends of the stages
    steps.visible = stepCow.visible = (st === TS && left < FAR) || st === BEAM;
    if (steps.visible) { const z = st === TS ? -(left - 8.4) : 8.4 + inTo; steps.position.set(0, -sink, z); stepCow.position.set(2.5, 2.88 - sink, z - 13); }
    beam.visible = (st === TS && left < 90) || st === BEAM; if (beam.visible) { beam.position.set(st === BEAM || left < 12 ? x : 0, 30, st === TS ? -left - 2 : Math.min(0, -2 + inTo)); beam.material.opacity = 0.34 + 0.06 * Math.sin(S.t * 9); }
    const toShip = wild ? left / (v / 1000) : 99;

    // ---- him: what he does is the engine's; how it looks is alien.js
    const lean = clamp((run.x - prev.x) / 237.5, -1, 1); S.lean = ease(S.lean, S.ko < 0 && dt > 0 ? lean : 0, 1 - Math.exp(-dt * 20)); S.v = v / 1000;
    let up = y; if (run.st === BOUNCING) up += KINDS[COW].h1 / 1000 * (COW_BIG - 1) * smooth(1 - (run.at + a) / (0.15 * HZ));   // (she is drawn bigger than she is: he starts from her back, a moment later he is where the rules say)
    if (st === TS && left < 8.4) up += (1 - left / 8.4) * 2.88; else if (st === BEAM) up += Math.max(0, 2.88 - sink);
    const mid = SHIP.y / 1000, seat = -0.4; A.dt = dt; A.t = S.t; A.x = x; A.z = 0; A.lean = S.lean; A.v = S.v; A.moon = wild; A.idle = S.idle || st === BEAM; A.fall = 0; A.seat = air; A.size = air ? SEAT : 1; A.st = run.st; A.at = run.at + a; A.tick = run.t - run.at; A.board = false; A.T = run.st === JUMPING ? (wild ? JUMP.moon.t : JUMP.earth.t) : run.st === BOUNCING ? BOUNCE.t : run.st === DUCKING ? DUCK_T : 0;
    // THE LEAP INTO THE SHIP: 0.4 s before the line, from whatever height he has; at the line he sits in it
    if (run.st === DUCKING && !air && S.ko < 0 && y < 0.05 && dt > 0) { S.dirt += dt; if (S.dirt > 0.045) { S.dirt = 0; fx.dust(2, x - 0.42, -0.4, DUSTS[st] || PALE, 0.55); } }
    if (toShip < 0.4 && S.ko < 0) { if (S.leap < 0) { S.leap = up; fx.dust(8, x, 0.1, PALE, 1); } const k = smooth(1 - toShip / 0.4); up = S.leap + (mid + seat - S.leap) * k + Math.sin(Math.PI * k) * 0.55 * (1 - S.leap / 4); A.size = 1 + (SEAT - 1) * smooth((k - 0.4) / 0.6); A.st = JUMPING; A.T = 1; A.at = 0.1 + 0.62 * k; A.moon = A.board = true; } else if (!wild) S.leap = -1;
    // THE KNOCKOUT: the fall at full speed; in the air he drops to the ground first (within the fall); the ship spins down with sparks
    if (S.ko >= 0) { S.ko += dt; A.fall = Math.min(1, 0.02 + S.ko / 0.8); A.idle = false; if (!S.koShip) { up = Math.max(st === TS || st === BEAM ? up - y : 0, S.koY - 17 * S.ko * S.ko); A.seat = false; A.size = 1; A.z = 0.55 * smooth(S.ko / 0.5); } }
    A.y = air ? up + seat : up; const blink = run.safe > 0 && !run.over && run.safe < 62 ? 0.36 * (0.5 + 0.5 * Math.sin(S.t * 19)) : 0; him.white(blink); S.hot = Math.max(0, S.hot - dt * 5); if (him.glow) him.glow(S.hot * 0.5, S.hot * 0.46, S.hot * 0.3);
    S.flash = Math.max(0, S.flash - dt * 3.2);
    S.gk = 0;
    if (wild && left < FAR + 10) { S.lid = 0; const quick = toShip < 1.5 ? 1 - toShip / 1.5 : 0; ship.draw(dt, ease(0, x, smooth((3 - toShip) / 2)), mid + Math.sin(S.t * 2) * 0.07 * smooth(toShip), -left, 0, 0, 0, 3 + quick * 24, 0, 0.75 + 0.25 * Math.sin(S.t * (3 + quick * 14)), 0, 0); }
    else if (air) { S.lid = Math.min(1, S.lid + dt * 7); const crash = st === CRASH, k = run.st === RUN ? 0 : Math.max(0, 1 - run.at / 16), nose = run.st === CLIMB ? 0.34 * k : run.st === DIVE ? -0.34 * k : 0; S.bank = ease(S.bank, -S.lean * 0.78, 1 - Math.exp(-dt * 16));
      // (THE CRASH: down to the ground at 15 % of the stage, two small hops, a skid with sparks + dirt until he leaps out; a climb still lifts him a little)
      const down = crash ? smooth(p / DOWN) : 0, skid = crash ? clamp((p - DOWN) / (OUT - DOWN), 0, 1) : 0; let sy = crash ? mix2(mid, 0.36, down) + Math.abs(Math.sin(skid * Math.PI * 2)) * 0.3 * (1 - skid) + (y - mid) * (0.4 + 0.6 * (1 - down)) * (y > mid ? 1 : 1 - down) : y + Math.sin(S.t * 3.1) * 0.04, rz = S.bank + (skid > 0 ? Math.sin(skid * 13) * 0.12 * (1 - skid) : 0), rx = nose - (crash ? 0.3 * (1 - down) - 0.1 * down : 0), ry = 0;
      if (crash && p > DOWN * 0.9) FR.plough(x, 0.5); if (skid > 0 && S.ko < 0 && dt > 0) { S.dirt += dt; if (!S.hitG) { S.hitG = 1; S.dirt = 1; fx.dust(20, x, 0.2, DUSTS[CRASH], 2); fx.ring(x, 0.05, 0.2, DUSTS[CRASH], 2.4, 0.4, 0.8); fx.sparks(26, x, 0.2, 0.1, 0, 1, 1.1); fx.pool(x, 0.05, 0, WARM, 4, 0.35, 0.9); if (!calm) rig.kick = 0.6; } if (S.dirt > 0.03) { S.dirt = 0; fx.sparks(4, x + fx.sway() * 0.6, 0.12, 0.3, fx.sway() * 0.5, 1, 0.75); fx.dust(3, x + fx.sway() * 0.6, 0.5, DUSTS[CRASH], 1.25); } }
      if (S.ko >= 0) { ry = S.ko * 11; rz += Math.sin(S.ko * 9) * 0.5; rx -= S.ko * 0.7; sy -= 5.5 * S.ko * S.ko; if (S.ko < 0.75) fx.sparks(2, x, sy + 0.1, 0.2, Math.sin(S.ko * 40), 0.7, 0.8); }
      if (crash) { S.gk = down; S.gx = x; S.gz = 0.1; S.lid = Math.min(S.lid, clamp((OUT - p) * seg.len / v / HZ / 0.16 - 0.3, 0, 1)); }   // (the dome is off before he leaps)
      ship.draw(dt, x, sy, 0, rx, ry, rz, 5, S.lid, 0, 0, S.flash * 0.5); A.y = sy + seat; A.rx = rx; S.sx = x; S.sy = sy; FL.trails(dt, x, sy, rz, S.ko < 0 && !crash ? Math.min(1, Math.abs(S.lean) * 1.5) : 0); FL.field(dt, x, sy, 0, !crash && S.ko < 0 && inTo > FL.station(run.course).m1 + 4, calm, FL.F.heat); }
    else if (st === CRASH && S.sx != null) { // HE LEAPS OUT: the ship slides on beside him, turns, stays behind; he comes down running
      FL.field(dt, 0, 0, 0, false, calm); const q = (p - OUT) * seg.len / v / HZ; if (q < 1.4) { const s = S.sx > 0.5 ? 1 : S.sx < -0.5 ? -1 : 1, e = smooth(q / 0.55); if (q < 0.9) FR.plough(S.sx + (s * 3.7 - S.sx) * e, q * q * 11); S.gk = 1; S.gx = S.sx + (s * 3.7 - S.sx) * e; S.gz = q * q * 11; ship.draw(dt, S.sx + (s * 3.7 - S.sx) * e, 0.36, q * q * 11, 0.1, s * q * 2.6, -s * 0.16, 5, 0, 0, 0, 0); if (S.ko < 0 && dt > 0) { S.dirt += dt; if (S.dirt > 0.05 && q < 0.5) { S.dirt = 0; fx.dust(2, S.sx + (s * 3.7 - S.sx) * e, 0.4, DUSTS[CRASH], 1.1); fx.sparks(2, S.sx + (s * 3.7 - S.sx) * e, 0.12, 0.4, s * 0.4, 1, 0.6); } } } else ship.show(false);
      if (q < 0.42 && S.ko < 0) { const e = q / 0.42; A.y = Math.max(up, (1 - e) * 0.25 + Math.sin(Math.PI * e) * 0.95); A.size = SEAT + (1 - SEAT) * smooth(e * 1.8); A.st = JUMPING; A.T = 1; A.at = 0.1 + 0.75 * e; A.board = true; up = A.y; } else if (S.sx != null && S.ko < 0) { S.sx = q < 1.4 ? S.sx : null; } }
    else { ship.show(false); FL.field(dt, 0, 0, 0, false, calm); }
    him.pose(A); S.ground = st === FLIGHT ? null : 0;
    if (sink < 1 && !(toShip < 0.3)) S.wide += ((run.st === DUCKING && !air ? 1 : 0) - S.wide) * (1 - Math.exp(-dt * 30)), put(shades, sh++, x, 0.026, A.z - 0.05, clamp(0.56 - up * 0.05, 0.3, 0.6) + 0.3 * S.wide, 1, clamp(0.44 - up * 0.04, 0.26, 0.5));
    if (S.gk > 0.05) put(shades, sh++, S.gx, 0.024, S.gz, 0.5 + 0.55 * S.gk, 1, 0.35 + 0.4 * S.gk);   // (the ship's own, as it comes down)
    shades.count = sh; shades.instanceMatrix.needsUpdate = true; warns.count = wn; warns.instanceMatrix.needsUpdate = true;
    fx.step(dt, S.ko >= 0 ? 0 : S.v, S.ground);

    // ---- the camera: 60 % of a lane change, 25 % of a jump, smoothly, never tilted; a little wider as it gets faster
    const shake = st === FLIGHT ? FL.F.heat * 0.012 : 0, wide = 65 + clamp((v / 1000 - 15) / 30, 0, 1) * 6; rig.fov = ease(rig.fov, wide, 1 - Math.exp(-dt * 2)); aim(rig.fov);
    rig.x = ease(rig.x, x * CAM.lane, 1 - Math.exp(-dt * 11)); rig.y = ease(rig.y, (air ? y - SHIP.y / 1000 : toShip < 0.4 ? 0 : S.ko >= 0 ? S.koY * 0.4 : up) * CAM.jump, 1 - Math.exp(-dt * 9)); rig.kick *= Math.exp(-dt * 11);
    cam.position.set(rig.x + (calm ? 0 : rig.kick * 0.5 + shake * Math.sin(S.t * 47)), rig.h + rig.y + (calm ? 0 : shake * Math.sin(S.t * 61 + 1)), rig.z - (calm ? 0 : Math.abs(rig.kick) * 0.6)); cam.rotation.set(-rig.pitch, 0, 0);
    U.uEye.value.copy(cam.position); cam.updateMatrixWorld(); renderer.info.reset(); out.draw(scene, cam, tier > 0); S.x = x; S.y = up; S.stage = st;
    if (dt > 0) { tiers.sample(t0, performance.now() - t0); tiers.tick(t0); }
  }
  /** one of the moon's real props */
  function realProp(o, i, id, x, y, z, dt, v) {
    const side = P.side < 1000 ? 1 - P.side / 1000 : 0;
    if (id === 'rock') MP.put('rock', x, 0, z); else if (id === 'lander') MP.put('lander', x, 0, z);
    else if (id === 'dish') { const from = Math.sign(o.x0 - o.x) || (i & 1 ? 1 : -1); MP.put('dish', x, 0, z, 0, 0.35 * from * side, 0); MP.boom(x, 0, z, from); }
    else if (id === 'buggy') { const yaw = side > 0 ? clamp((o.x0 - o.x) / 6000, -0.4, 0.4) : 0; MP.put('buggy', x, 0, z, 0, yaw, 0); MP.wheels(x, z, yaw, S.t * v / 1000 * 0.5); S.puff += dt; if (S.puff > 0.07 && z > -48 && z < -2 && dt > 0) { S.puff = 0; fx.dust(2, x, z - 2.5, PALE, 0.8); } }
    else { const k = i & 511; if (dt > 0) { if (wasUp[k] > 0.12 && y <= 0.12 && z > -60) fx.dust(6, x, z - 0.2, PALE, 1.1); wasUp[k] = y; } MP.put('astronaut', x, y, z, 0, 0, clamp((o.x - P.x) / 9000, -0.2, 0.2) * side, 0.96, 1, 1); }
  }
  /** what the farm's props stir up: chaff on the corn's side of the combine (never in the open lane), the gust as the plane passes over him, dust under a rolling bale */
  function farmFx(id, i, x, z, dt) {
    if (id === 'combine') { S.puff += dt; if (tier > 0 && S.puff > 0.05 && z > -60 && z < 2) { S.puff = 0; fx.dust(2, x + Math.sign(x || 1) * 1.95, z - 1, CHAFF, 1); } }
    else if (id === 'bale') { S.puff += dt; if (S.puff > 0.12 && z > -40 && z < 0) { S.puff = 0; fx.dust(1, x, z - 0.6, DUSTS[FARM], 0.7); } }
    else if (id === 'duster' && S.gust !== i && z > 0 && z < 9) { S.gust = i; if (!calm) rig.kick = 0.45; for (const s of [-1, 1]) fx.dust(7, S.x + s * 1.1, -0.6, DUSTS[FARM], 1.9); }
  }
  const HXS = new Map(), hx3 = h => { let c = HXS.get(h); if (!c) HXS.set(h, c = hx(h)); return c; };
  const DUSTS = { [MOON]: PALE, [FARM]: hx(FARMS.night.dirt), [CRASH]: hx(FARMS.night.dirt) }, CHAFF = hx(FARMS.night.chaff), K_FARM = new Set(Object.keys(REAL).filter(k => REAL[k].at === FARM)), WARM = hx(0xffe2a0), CELLC = hx(CYAN), GREEN = hx(0x4dff8a);
  return {
    /** how far through its stage a place lies (0 … 1) */
    part: d => { const at = d % TRIP_LEN; let i = 0; while (at >= SEG[i].to) i++; return (at - SEG[i].from) / SEG[i].len; },
    draw, resize, renderer, cam, scene, look, ready: whenReady, have, tiers, state: S, get fl() { return FL; }, get fr() { return FR; },
    /** he lands: a squash, a ring of dust; a slam: harder */
    dust(hard) { const c = DUSTS[S.stage] || hx3(0x9aa0ac); him.land && him.land(hard); fx.dust(hard ? 16 : 11, S.x, 0.05, c, hard ? 1.7 : 1.15); if (hard) fx.ring(S.x, 0.05, 0, c, 1.5, 0.26, 0.8); },
    /** A HIT: he ran into `k`. Sparks away from the blow, pieces of it, his shield's glass, a short light; `over` = the last one */
    hit(run, k, over2) {
      const id = KINDS[k].id; let o = null; for (let i = run.o0; i < run.course.obs.length && run.course.obs[i].d - run.d < 9 * M; i++) if (run.course.obs[i].hit) o = run.course.obs[i];
      const ox = o ? o.x / 1000 : S.x, dx = clamp((S.x - ox) * 1.4, -1, 1), cx = clamp(ox, S.x - 0.35, S.x + 0.35), air = flying(run), low = KINDS[k].h1 < 1000, cy = air ? S.y : low ? Math.min(S.y, 0.7) + 0.25 : S.y + 0.8, col = hx3(id === 'rock' ? 0x7f8fbb : REAL[id].c); if (air) FL.flare(-dx, Math.abs(dx) < 0.3 ? 1 : 0.35);
      fx.sparks(over2 ? 30 : 20, cx, cy, -0.25, dx, 1, over2 ? 1.15 : 1); if (id === 'fence' && FR.has('fence')) { for (let q = 0; q < (o ? o.n : 1); q++) { const fx1 = o ? ox + (q - (o.n - 1) / 2) * LM : ox; if (Math.abs(fx1 - S.x) < 1.3) { S.broke = fx1; FR.smash(fx1, -0.3, dx, fx.rnd); break; } } } else fx.chunks(over2 ? 16 : 11, cx, air ? 0.3 : 0.55, -0.3, dx, col); fx.glass(over2 ? 14 : 9, S.x, S.y + 0.8, 0, dx); fx.pop(cx, cy, 0.1, WARM, false); if (!air) fx.pool(S.x, 0.05, 0, WARM, 3.2, 0.28, 0.9); S.hot = 1; him.hit && him.hit(); if (!calm) rig.kick = 1;
    },
    /** the last hit: he falls (or his ship does) */
    knock(run) { S.ko = 0; S.koY = S.y; S.koShip = flying(run); },
    /** a near miss: sparks where the prop is (1 left · 2 right · 3 under him · 4 over him); the camera stays still */
    sparks(side) { const sx = side === 1 ? -1 : side === 2 ? 1 : 0; fx.sparks(9, S.x + sx * 0.5, side === 3 ? S.y + 0.08 : side === 4 ? S.y + 1.0 : S.y + 0.8, -0.1, sx * 0.45, 0.9, 0.62); },
    /** a cell: a small cyan pop at him, gone in a quarter second */
    cell(big) { fx.pop(S.x, S.y + 0.95, -0.7, CELLC, !!big); },
    cow(i) { S.cow = i; S.cowT = S.t; this.dust(true); },
    /** he is in: the lid shuts, a green flash, the engine kicks */
    board() { S.flash = 1; S.lid = 0; fx.pop(S.x, S.y + 0.4, 0.4, GREEN, true); },
    idle(on) { S.idle = on; }, hasMan: () => ready, screen: (x, y, z) => { V1.set(x, y, z).project(cam); return [(V1.x + 1) / 2, (1 - V1.y) / 2]; },
    reset() { rig.x = rig.y = rig.kick = 0; S.lean = 0; S.look = -1; S.cow = -1; S.ko = -1; S.leap = -1; S.bank = 0; S.hitG = 0; S.sx = null; if (FL) FL.reset(); if (FR) FR.reset(); S.gust = -1; S.flash = 0; S.hot = 0; S.idle = false; wasUp.fill(0); if (fx) fx.clear(); if (him && him.reset) him.reset(); },
  };
}
