// LIGHTS OUT P3 — THE MODELS LAB (/lightsout-models — noindex, linked from nowhere, no server calls: docs/lightsout.md "THE MODELS LAB").
// ROUGH LIGHTING ONLY (the real looks are P6 / P7). Two scenes on the TILTED game camera:
//   LINEUP — every character at REAL size (the trooper about a thumb-width tall on an upright phone — CAM.thumbPt), a PLAY button a clip,
//            day + night (simple lights + the night glow on layer 1), THE BRUTE's AIM big (`?view=brute`), THE OVERLORD (`?view=overlord`)
//   STRESS — 64 aliens (walkers + swarmers) + 4 troopers + a brute + the overlord hovering + the mothership overhead, all animating, hits +
//            deaths firing (a view-only sim on the page's own clock — not the engine)
// The panel (fits 390 px): fps (avg + 1 % low) · draw calls · triangles · MB loaded · the tier.
// Switches: ?panel=0 (the allocation guard's) · ?night=1 · ?stress=1 · ?count=N (aliens, 0 … 128; 64 unless asked — HORDE) · ?tier=0|1|2 (pinned) · ?cam=deg (the tilt, 50) ·
//           ?view=brute|overlord · ?orbit=0 (the close views hold still) · ?yaw=deg (a still close view from another side — the look for holes) ·
//           ?zoom=1 (STRESS on the thumb camera — its default fits the whole arena)
import * as THREE from 'three';
import { loadModel, loaded, rateFor } from './models.js';
import { createKind, createMarks, createBurst, createBloom, SURFACE_LOOK } from './horde.js';
import { createOverlord, createShip } from './bosses.js';
import { createTiers } from '../kit/tiers.js';
import { ARENA, BEAMS } from './tuning.js';

const Q = new URLSearchParams(location.search);
const num = (k, d) => (Q.has(k) && Number.isFinite(Number(Q.get(k))) ? Number(Q.get(k)) : d);
/** THE CAMERA (a tuning number — the final tune is the look passes'): tilted, the trooper ≈ a thumb-width tall on an upright phone */
export const CAM = Object.freeze({ tilt: 50, fov: 30, thumbPt: 100 });
/** the engine's points → metres (the trooper's 11-pt body ≈ 0.3 m: the arena 360 × 640 pt = 10 × 17.8 m) */
export const PT_PER_M = 36;
const AW = ARENA.w / PT_PER_M, AH = ARENA.h / PT_PER_M;
/** the four players' colours on the armour (red = danger only, no gold): CYAN · BLUE · VIOLET · WHITE */
export const PLAYER_RGB = Object.freeze([[0.05, 0.85, 1.0], [0.12, 0.32, 1.0], [0.5, 0.18, 1.0], [0.9, 0.93, 1.0]]);
/** THE STRESS SCENE's horde (the lab's own numbers — a view-only toy, not the engine's pool): 64 unless asked, `?count=` up to 128 (P4: where the frame rate breaks) */
export const HORDE = Object.freeze({ count: 64, max: 128 });

const PANEL = Q.get('panel') !== '0';   // (?panel=0: the panel's words stop — THE ALLOCATION GUARD's own switch: the text is the lab's, not the horde's)
const STRESS = Q.get('stress') === '1', VIEW = Q.get('view') || '', ORBIT = Q.get('orbit') !== '0';
const COUNT = Math.max(0, Math.min(HORDE.max, Math.round(num('count', HORDE.count))));   // (every pool below is sized from it ONCE, at the start)
const YAW = Q.has('yaw') ? num('yaw', 0) * Math.PI / 180 : null;
const PIN = Q.has('tier') ? Math.max(0, Math.min(2, num('tier', 2))) : null;
let night = Q.get('night') === '1';
const tilt = num('cam', CAM.tilt) * Math.PI / 180;

// (the whole lab inside ONE async start — no top-level await: iOS 14 / Safari 14 must still parse every module, tests/safari-floor.test.mjs)
async function boot() {
  const app = document.getElementById('app');
  app.textContent = '';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const stage = el('div', 'lom-stage'), panel = el('div', 'lom-panel'), bar = el('div', 'lom-bar'), dock = el('div', 'lom-dock');
  const L1 = el('div', 'lom-l'), L2 = el('div', 'lom-l'), L3 = el('div', 'lom-l lom-dim');
  panel.append(L1, L2, L3);
  app.append(stage, panel, bar, dock);

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); if (!renderer.capabilities.isWebGL2) throw new Error('WebGL 2'); }
  catch {   // (no WebGL 2 — the pose textures need it: the page says so and stops; nothing throws)
    app.textContent = ''; app.append(el('p', 'lom-wait is-nogl', 'This browser has no WebGL 2 — the models lab needs it.'));
    return;   // (the lab stops here, quietly: no page error)
  }
  renderer.info.autoReset = false;
  stage.appendChild(renderer.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(CAM.fov, 390 / 844, 0.5, 260);
  cam.layers.set(0);
  const bloom = createBloom(renderer);

  // ---- the lights (rough: a sky light + a sun / a moon) + the floor (the roof's concrete, the arena's glowing edge)
  const hemi = new THREE.HemisphereLight(0xffffff, 0x404858, 1), sun = new THREE.DirectionalLight(0xffffff, 2), fill = new THREE.DirectionalLight(0x7fe8ff, 0);
  sun.position.set(-6, 14, 8); fill.position.set(4, 6, 14); scene.add(hemi, sun, sun.target, fill, fill.target);
  hemi.layers.enableAll(); sun.layers.enableAll(); fill.layers.enableAll();   // (P6: the glow pass must see the same lights — else three re-keys every lit material twice a frame)
  const floorMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(AW + 0.6, AH + 0.6), floorMat); floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const below = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), new THREE.MeshBasicMaterial({ color: 0x0b0d16 })); below.rotation.x = -Math.PI / 2; below.position.y = -6; scene.add(below);
  const edgeMat = new THREE.MeshBasicMaterial({ color: 0x24e8ff });
  const edges = new THREE.Group();
  for (const [w, d, x, z] of [[AW + 0.6, 0.06, 0, -(AH + 0.6) / 2], [AW + 0.6, 0.06, 0, (AH + 0.6) / 2], [0.06, AH + 0.6, -(AW + 0.6) / 2, 0], [0.06, AH + 0.6, (AW + 0.6) / 2, 0]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.35, d), edgeMat); m.position.set(x, 0.175, z); m.layers.enable(1); edges.add(m);
  }
  scene.add(edges);
  fetch(new URL('../../../assets/lightsout/lab/roof.webp', import.meta.url)).then(r => (r.ok ? r.blob() : null)).then(b => (b ? createImageBitmap(b) : null)).then(img => {
    if (!img) return;
    const t = new THREE.Texture(img); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(AW / 3, AH / 3); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true;
    floorMat.map = t; floorMat.needsUpdate = true;
  }).catch(() => {});

  // ---- the cast
  L1.textContent = 'Loading the models…';
  const names = ['trooper', 'walker', 'swarmer', 'brute', 'overlord', 'mothership', 'scout'];
  const got = await Promise.all(names.map(loadModel));
  const MD = Object.fromEntries(names.map((n, i) => [n, got[i]]));
  const atlasImg = await fetch(new URL('../../../assets/lightsout/fx/burst.webp', import.meta.url)).then(r => { loaded.bytes += Number(r.headers.get('content-length')) || 0; return r.blob(); }).then(b => createImageBitmap(b)).catch(() => null);
  const atlas = atlasImg ? new THREE.Texture(atlasImg) : new THREE.Texture();
  atlas.flipY = false; atlas.needsUpdate = !!atlasImg;
  const missing = names.filter(n => !MD[n]);

  const NT = STRESS ? 4 : 1, NW = STRESS ? Math.round(COUNT * 0.6) : 1, NS = STRESS ? COUNT - Math.round(COUNT * 0.6) : 1;
  const TR = MD.trooper && createKind(MD.trooper, { max: 4, rough: 0.55, metal: 0.15 });
  const WK = MD.walker && createKind(MD.walker, { max: Math.max(1, NW) });
  const SW = MD.swarmer && createKind(MD.swarmer, { max: Math.max(1, NS), glow: 1.4 });
  const BR = MD.brute && createKind(MD.brute, { max: 1, glow: 1.6 });
  for (const K of [TR, WK, SW, BR]) if (K) scene.add(K.mesh, K.twin);
  const OV = MD.overlord && createOverlord(MD.overlord);
  const MS = MD.mothership && createShip(MD.mothership, { metal: [0.5, 0.58, 0.68], accent: [0.08, 0.95, 0.85], glow: 1.4 });
  const SC = MD.scout && createShip(MD.scout, { metal: [0.42, 0.46, 0.52], accent: [0.35, 1.0, 0.42], glow: 1.6 });
  if (OV) scene.add(OV.root);
  if (MS) { MS.root.scale.setScalar(1.6); scene.add(MS.root); }
  if (SC) { SC.root.scale.setScalar(0.5); scene.add(SC.root); }
  const NB = NT + NW + NS + 1;
  const blobs = createMarks('blob', NB), rings = createMarks('ring', 4);
  scene.add(blobs.mesh, rings.mesh);
  const burst = createBurst(atlas, { max: 512 });
  scene.add(burst.points, burst.twin);

  // (P8 — THE BRUTE's clips: `aim` = the 1 s warning, `fire` = the kick after it — one-shots; `idle` = it stands. The charge runs as the game drives it — view3d.js BRUTE_FX)
  const BC = { walk: 0, idle: 0, aim: 0, fire: 0, death: 0 };
  if (BR) { const d = BR.ids; BC.walk = d.walk; BC.idle = d.idle ?? d.walk; BC.aim = d.aim; BC.fire = d.fire ?? d.aim; BC.death = d.death; }
  function chargeOf(id, t) { return id === BC.fire && BC.fire !== BC.aim ? 2 * Math.exp(-t * 7) : id === BC.aim ? Math.pow(Math.min(1, t / BR.lenOf(BC.aim)), 1.7) : 0; }

  // ---- the look: day / night (rough)
  function setLook(n) {
    night = n;
    scene.background = new THREE.Color(night ? 0x05030d : 0xa9c4dc);
    hemi.color.set(night ? 0x6a7cc8 : 0xf2f6ff); hemi.groundColor.set(night ? 0x141626 : 0x59606c); hemi.intensity = night ? 1.25 : 1.25;
    sun.color.set(night ? 0xa9bcff : 0xfff3e0); sun.intensity = night ? 1.3 : 2.4; fill.intensity = night ? 0.9 : 0;
    floorMat.color.set(night ? 0x8a90a8 : 0xd8dbe2);
    edgeMat.color.set(night ? 0x1fc8e0 : 0x1fb8d0);
    for (const K of [WK, SW, BR]) if (K) K.mesh.material.emissiveIntensity = night ? (K === BR ? 2.2 : 1.8) : 0.7;
    if (BR) BR.look(night ? SURFACE_LOOK.night : SURFACE_LOOK.day);
    if (OV) OV.U.glow.emissiveIntensity = night ? 2.6 : 1.2;
    if (MS) MS.U.uGlowK.value = night ? 1.6 : 0.5;
    if (SC) SC.U.uGlowK.value = night ? 1.8 : 0.6;
    document.body.classList.toggle('lom-night', night);
  }
  setLook(night);

  // ---- THE CAMERA: tilted; LINEUP = the thumb camera; STRESS = the whole arena (or ?zoom=1 the thumb); the close views
  let vw = 390, vh = 844, dpr = Math.min(3, window.devicePixelRatio || 1), tier = PIN == null ? 2 : PIN;
  const target = new THREE.Vector3(0, 0.9, 0);
  let dist = 18, camTilt = tilt, camYaw = 0;
  function frameCam() {
    cam.aspect = vw / vh; cam.fov = CAM.fov; cam.updateProjectionMatrix();
    const tv = Math.tan(CAM.fov * Math.PI / 360);
    if (VIEW === 'brute') { target.set(0.0, 1.3, -1.1); dist = 10.5; camTilt = 14 * Math.PI / 180; }
    else if (VIEW === 'overlord') { target.set(0, 3.6, -3.6); dist = 17; camTilt = 20 * Math.PI / 180; }
    else if (STRESS && Q.get('zoom') !== '1') { target.set(0, 0, -1.4); const th = Math.atan(tv * cam.aspect); dist = (AW / 2 + 0.6) / Math.tan(th); camTilt = tilt; }
    else { target.set(0, 0.9, STRESS ? 0 : -0.5); dist = 1.85 * Math.cos(tilt) * vh / (2 * tv * CAM.thumbPt); camTilt = tilt; }
  }
  function placeCam() {
    cam.position.set(target.x + Math.sin(camYaw) * Math.cos(camTilt) * dist, target.y + Math.sin(camTilt) * dist, target.z + Math.cos(camYaw) * Math.cos(camTilt) * dist);
    cam.lookAt(target);
  }
  function applySize() {
    const cap = tier === 2 ? 3 : tier === 1 ? 2 : 1.5;
    renderer.setPixelRatio(Math.min(dpr, cap)); renderer.setSize(vw, vh, false);
    renderer.domElement.style.width = `${vw}px`; renderer.domElement.style.height = `${vh}px`;
    const b = new THREE.Vector2(); renderer.getDrawingBufferSize(b); bloom.size(b.x, b.y);
    frameCam();
  }
  new ResizeObserver(es => { const r = es[0].contentRect; if (r.width > 0 && r.height > 0) { vw = Math.round(r.width); vh = Math.round(r.height); applySize(); } }).observe(stage);
  const tiers = createTiers({ apply: t => { tier = t; applySize(); burst.setCap(t === 0 ? 256 : 512); }, initial: tier, stutter: true });
  applySize();

  // ---------------------------------------------------------------- THE SCENES' STATE (typed arrays, made once)
  const NA = NW + NS;
  const AX = new Float32Array(NA), AZ = new Float32Array(NA), AYAW = new Float32Array(NA), AHP = new Int8Array(NA), AST = new Uint8Array(NA), ATM = new Float32Array(NA);
  const AR = new Float32Array(NA);   // (each alien's own stand-off: the horde spreads round the troopers instead of one heap)
  const AKX = new Float32Array(Math.max(2, NA)), AKZ = new Float32Array(Math.max(2, NA)), ACD = new Float32Array(NA), ABURST = new Uint8Array(NA);
  const LB = new Uint8Array(4);   // (the lineup's bursts: swarmer · walker · brute — once a death)
  const TX = new Float32Array(4), TZ = new Float32Array(4), TYAW = new Float32Array(4), TCD = new Float32Array(4), TPH = new Float32Array(4);
  const ST = { walk: 0, attack: 1, lunge: 2, dying: 3, gone: 4, hold: 5 };
  let rngS = 0x9e3779b9;
  const rnd = () => { rngS ^= rngS << 13; rngS ^= rngS >>> 17; rngS ^= rngS << 5; return (rngS >>> 0) / 4294967296; };
  const beamX = k => (BEAMS[k][0] - ARENA.w / 2) / PT_PER_M, beamZ = k => (BEAMS[k][1] - ARENA.h / 2) / PT_PER_M;
  const isW = a => a < NW, slotOf = a => (a < NW ? a : a - NW), kindOf = a => (a < NW ? WK : SW);
  const SPEED = { walker: 1.3, swarmer: 2.6, trooper: 3.1, brute: 0.83 };
  let brX = 0, brZ = -3, brYaw = 0, brT = 0, brDo = 0;   // (brDo: 0 it walks · 1 the warning · 2 the kick, then it stands)

  function spawnAlien(a) {
    const k = a % 3; AX[a] = beamX(k) + (rnd() - 0.5) * 1.2; AZ[a] = beamZ(k) + (rnd() - 0.5) * 1.2;
    AR[a] = 0.9 + rnd() * rnd() * 4.2; AHP[a] = isW(a) ? 3 : 2; AST[a] = ST.walk; ATM[a] = 0; AKX[a] = AKZ[a] = 0; ACD[a] = rnd() * 0.5; ABURST[a] = 0;
    const K = kindOf(a); if (K) { const s = slotOf(a); K.play(s, isW(a) ? K.ids.walk : K.ids.run, 0); K.curT[s] = rnd() * 3; K.flash[s] = 0; }
  }

  // ---- LINEUP: where each stands (metres; facing the camera)
  const LINE = { trooper: [-1.6, 1.15], swarmer: [0.15, 1.5], walker: [1.7, 1.1], brute: [0.1, -1.1], overlord: [-0.3, -4.4], scout: [2.6, -2.6], mothership: [0, -17] };
  let trooperColor = 0, sel = VIEW === 'overlord' ? 'boss' : VIEW === 'brute' ? 'brute' : 'trooper';
  const LS = { sw: 'run', swT: 0, wk: 'walk', wkT: 0, br: VIEW === 'brute' ? 'aim' : 'walk', brT: 0, tr: 'idle', trT: 0, revive: -1 };

  function setupLineup() {
    if (TR) { TR.count = 1; TR.play(0, TR.ids.idle, 0); const c = PLAYER_RGB[trooperColor]; TR.tint(0, c[0], c[1], c[2], 1); }
    if (WK) { WK.count = 1; WK.play(0, WK.ids.walk, 0); }
    if (SW) { SW.count = 1; SW.play(0, SW.ids.run, 0); }
    if (BR) { BR.count = 1; BR.play(0, VIEW === 'brute' ? BC.aim : BC.walk, 0); }
    if (OV) OV.at(LINE.overlord[0], LINE.overlord[1], 0);
    if (SC) { SC.root.position.set(LINE.scout[0], 1.1, LINE.scout[1]); SC.root.rotation.set(0, -0.6, 0.12); }
    if (MS) MS.root.position.set(0, 9, LINE.mothership[1]);
    blobs.count = 4; rings.count = 1;
    if (VIEW) {   // (a close view: the one character alone)
      if (TR) TR.count = 0; if (WK) WK.count = 0; if (SW) SW.count = 0; if (VIEW !== 'brute' && BR) BR.count = 0; rings.count = 0;
      if (VIEW !== 'overlord' && OV) OV.root.visible = false; if (SC) SC.root.visible = false; if (MS) MS.root.visible = VIEW === 'overlord';
    }
  }
  function setupStress() {
    if (TR) { TR.count = NT; for (let i = 0; i < NT; i++) { const c = PLAYER_RGB[i]; TR.tint(i, c[0], c[1], c[2], 1); TR.play(i, TR.ids.runShoot, 0); TPH[i] = i * Math.PI / 2; TCD[i] = i * 0.06; } }
    if (WK) WK.count = NW; if (SW) SW.count = NS; if (BR) { BR.count = 1; BR.play(0, BC.walk, 0); }
    for (let a = 0; a < NA; a++) { spawnAlien(a); const d = 2.5 + rnd() * 5, an = rnd() * 6.283; AX[a] = Math.max(-AW / 2 + 0.4, Math.min(AW / 2 - 0.4, Math.cos(an) * d)); AZ[a] = Math.max(-AH / 2 + 0.4, Math.min(AH / 2 - 0.4, Math.sin(an) * d * 1.6)); }
    if (OV) OV.at(0, -AH / 2 + 1.8, 0);
    if (MS) MS.root.position.set(0, 7.5, -AH / 2 - 4.5);
    if (SC) { SC.root.position.set(AW / 2 - 1.2, 1.2, AH / 2 - 2.2); SC.root.rotation.set(0.1, -2.2, 0.3); }
    blobs.count = NB; rings.count = NT;
  }
  if (STRESS) setupStress(); else setupLineup();

  // ---------------------------------------------------------------- the frame's own work (ZERO GARBAGE: numbers + typed arrays only)
  let simT = 0;
  function hitAlien(a, fx, fz, now) {
    const s = slotOf(a), K = kindOf(a); if (!K) return;
    K.flash[s] = 1; AKX[a] = fx * 2.6; AKZ[a] = fz * 2.6;
    if (--AHP[a] <= 0) {
      AST[a] = ST.dying; ATM[a] = 0;
      if (isW(a)) K.play(s, K.ids.death, 0.08);
    }
    void now;
  }
  function stressStep(dt, now) {
    // the troopers: a slow circle round the middle, facing their target; the clip by the angle between the move + the aim
    for (let i = 0; i < NT; i++) {
      TPH[i] += dt * 0.55;
      const r = 1.5, px = TX[i], pz = TZ[i];
      TX[i] = Math.cos(TPH[i]) * r + (i & 1 ? 0.5 : -0.5); TZ[i] = Math.sin(TPH[i]) * r * 1.2 + (i & 2 ? 0.6 : -0.6);
      const mx = (TX[i] - px) / Math.max(dt, 1e-4), mz = (TZ[i] - pz) / Math.max(dt, 1e-4), sp = Math.hypot(mx, mz);
      let best = -1, bd = 49;
      for (let a = 0; a < NA; a++) { if (AST[a] >= ST.dying) continue; const dx = AX[a] - TX[i], dz = AZ[a] - TZ[i], d = dx * dx + dz * dz; if (d < bd) { bd = d; best = a; } }
      if (best >= 0) TYAW[i] = Math.atan2(AX[best] - TX[i], AZ[best] - TZ[i]);
      TCD[i] -= dt;
      if (best >= 0 && TCD[i] <= 0) { TCD[i] = 0.25; const d = Math.sqrt(bd) || 1; hitAlien(best, (AX[best] - TX[i]) / d, (AZ[best] - TZ[i]) / d, now); }
      if (TR) {
        const c = Math.cos(TYAW[i]), s = Math.sin(TYAW[i]), lx = mx * c - mz * s, lz = mx * s + mz * c;
        const clip = Math.abs(lz) >= Math.abs(lx) ? (lz >= 0 ? TR.ids.runShoot : TR.ids.runBack) : (lx > 0 ? TR.ids.runLeft : TR.ids.runRight);
        TR.play(i, clip, 0.15); TR.rate[i] = rateFor(TR.list[clip], sp);
        TR.place(i, TX[i], 0, TZ[i], TYAW[i], 1);
      }
    }
    // the aliens
    for (let a = 0; a < NA; a++) {
      const K = kindOf(a), s = slotOf(a), w = isW(a);
      if (!K) continue;
      if (K.flash[s] > 0) K.flash[s] = Math.max(0, K.flash[s] - dt * 7);
      AX[a] += AKX[a] * dt; AZ[a] += AKZ[a] * dt; const kd = Math.exp(-11 * dt); AKX[a] *= kd; AKZ[a] *= kd;
      ATM[a] += dt;
      if (AST[a] === ST.gone) { K.place(s, 0, -40, 0, 0, 0.001); if (ATM[a] > 0.9) spawnAlien(a); continue; }
      if (AST[a] === ST.dying) {
        if (w) {
          const len = K.lenOf(K.ids.death);
          if (ATM[a] >= len && !ABURST[a]) { ABURST[a] = 1; burst.spawn(AX[a], 0.35, AZ[a], false, now); }
          const sink = Math.max(0, ATM[a] - len) * 1.6;
          K.place(s, AX[a], -sink, AZ[a], AYAW[a], 1);
          if (ATM[a] > len + 0.3) { AST[a] = ST.gone; ATM[a] = 0; }
        } else {   // THE SWARMER NEVER STANDS UP: a short low collapse (pitch, squash, sink) + the burst
          const k = Math.min(1, ATM[a] / 0.32);
          if (ATM[a] >= 0.16 && !ABURST[a]) { ABURST[a] = 1; burst.spawn(AX[a], 0.25, AZ[a], false, now); }
          K.place(s, AX[a], -0.12 * k, AZ[a], AYAW[a], 1, 0.35 * k, 1 - 0.6 * k);
          if (k >= 1) { AST[a] = ST.gone; ATM[a] = 0; }
        }
        continue;
      }
      // the nearest trooper
      let bd = 1e9, tx = 0, tz = 0;
      for (let i = 0; i < NT; i++) { const dx = TX[i] - AX[a], dz = TZ[i] - AZ[a], d = dx * dx + dz * dz; if (d < bd) { bd = d; tx = TX[i]; tz = TZ[i]; } }
      const d = Math.sqrt(bd), ux = (tx - AX[a]) / (d || 1), uz = (tz - AZ[a]) / (d || 1);
      AYAW[a] = Math.atan2(ux, uz);
      ACD[a] -= dt;
      if (AST[a] === ST.lunge) {   // THE LUNGE (code): pitch forward + a root dash, 0.4 s
        const k = ATM[a] / 0.4, p = Math.sin(Math.min(1, k) * Math.PI);
        if (k < 0.55) { AX[a] += ux * 2.4 * dt; AZ[a] += uz * 2.4 * dt; }
        K.place(s, AX[a], 0.08 * p, AZ[a], AYAW[a], 1, 0.42 * p, 1);
        if (k >= 1) { AST[a] = ST.walk; ATM[a] = 0; ACD[a] = 0.8; }
        continue;
      }
      if (AST[a] === ST.attack) {
        if (ATM[a] >= K.lenOf(K.ids.attack) / 1.6) { AST[a] = ST.walk; ATM[a] = 0; ACD[a] = 0.6; K.play(s, K.ids.walk, 0.15); }
        K.place(s, AX[a], 0, AZ[a], AYAW[a], 1); continue;
      }
      const reach = w ? 0.95 : 1.4;
      if (d <= reach && ACD[a] <= 0) {
        AST[a] = w ? ST.attack : ST.lunge; ATM[a] = 0;
        if (w) { K.play(s, K.ids.attack, 0.1); K.rate[s] = 1.6; }
      } else if (d > AR[a]) {
        const sp = w ? SPEED.walker : SPEED.swarmer;
        AX[a] += ux * sp * dt; AZ[a] += uz * sp * dt;
        K.rate[s] = rateFor(K.list[w ? K.ids.walk : K.ids.run], sp);
      } else {   // (at its own distance: it circles, slower — the clip slows with it: no foot slide)
        const sp = (w ? SPEED.walker : SPEED.swarmer) * 0.45, sg = a & 1 ? 1 : -1;
        AX[a] += -uz * sg * sp * dt; AZ[a] += ux * sg * sp * dt; AYAW[a] = Math.atan2(-uz * sg, ux * sg);
        K.rate[s] = rateFor(K.list[w ? K.ids.walk : K.ids.run], sp);
        if (ACD[a] <= 0 && rnd() < dt * 0.25) AR[a] = 0.9;   // (now and then one closes in)
      }
      AX[a] = Math.max(-AW / 2 + 0.3, Math.min(AW / 2 - 0.3, AX[a])); AZ[a] = Math.max(-AH / 2 + 0.3, Math.min(AH / 2 - 0.3, AZ[a]));
      K.place(s, AX[a], 0, AZ[a], AYAW[a], 1);
    }
    // the brute: a slow stomp, then its warning (1 s), its blast, a breath — the game's own order
    if (BR) {
      brT += dt;
      if (brDo === 0 && brT > 4) { brDo = 1; brT = 0; BR.play(0, BC.aim, 0.2); BR.rate[0] = 1; }
      else if (brDo === 1 && brT > 1) { brDo = 2; brT = 0; BR.play(0, BC.fire, 0.04); }
      else if (brDo === 2 && brT > 1.5) { brDo = 0; brT = 0; BR.play(0, BC.walk, 0.22); }
      else if (brDo === 2 && brT > BR.lenOf(BC.fire)) BR.play(0, BC.idle, 0.22);
      BR.charge(0, chargeOf(BR.cur[0], BR.curT[0]));
      if (brDo === 0) { brZ += SPEED.brute * dt * Math.cos(brYaw); brX += SPEED.brute * dt * Math.sin(brYaw); BR.rate[0] = rateFor(BR.list[BC.walk], SPEED.brute); if (Math.abs(brZ) > 5 || Math.abs(brX) > 3) brYaw += Math.PI; brZ = Math.max(-5, Math.min(5, brZ)); brX = Math.max(-3, Math.min(3, brX)); }
      else brYaw = Math.atan2(TX[0] - brX, TZ[0] - brZ);
      BR.place(0, brX, 0, brZ, brYaw, 1);
    }
    if (OV && OV.mode === 'hover' && (simT % 8) < dt) OV.act((simT % 16) < 8 ? 'cast' : 'slam', now);
    // the floor marks
    let b = 0;
    for (let i = 0; i < NT; i++) { blobs.put(b++, TX[i], TZ[i], 0.55, 0, 0, 0, 0.5); const c = PLAYER_RGB[i]; rings.put(i, TX[i], TZ[i], 0.6, c[0], c[1], c[2], night ? 1.1 : 0.6); }
    for (let a = 0; a < NA; a++) blobs.put(b++, AST[a] === ST.gone ? 0 : AX[a], AST[a] === ST.gone ? -99 : AZ[a], isW(a) ? 0.45 : 0.55, 0, 0, 0, AST[a] === ST.dying ? 0.25 : 0.45);
    blobs.put(b, brX, brZ, 1.15, 0, 0, 0, 0.5);
    blobs.flush(); rings.flush();
  }

  function lineupStep(dt, now) {
    const tx = LINE.trooper[0], tz = LINE.trooper[1];
    if (TR) {
      if (LS.revive >= 0) {   // THE REVIVE plays BY ITS PROGRESS (a scrub over 3 s), then cross-fades into the gun-pointing idle (0.2 s)
        LS.revive += dt; const len = TR.lenOf(TR.ids.revive);
        if (LS.revive < len) TR.hold(0, TR.ids.revive, LS.revive); else { LS.revive = -1; TR.play(0, TR.ids.idle, 0.2); }
      }
      TR.place(0, tx, 0, tz, 0, 1);
    }
    if (WK) { if (WK.flash[0] > 0) WK.flash[0] = Math.max(0, WK.flash[0] - dt * 7); WK.place(0, LINE.walker[0] + AKX[0], 0, LINE.walker[1], 0, 1); }
    if (SW) {
      if (SW.flash[0] > 0) SW.flash[0] = Math.max(0, SW.flash[0] - dt * 7);
      LS.swT += dt;
      let pitch = 0, squash = 1, y = 0, dz = 0;
      if (LS.sw === 'lunge') { const k = LS.swT / 0.4, p = Math.sin(Math.min(1, k) * Math.PI); pitch = 0.42 * p; y = 0.08 * p; dz = 0.8 * p; if (k >= 1) LS.sw = 'run'; }
      else if (LS.sw === 'death') { const k = Math.min(1, LS.swT / 0.32); pitch = 0.35 * k; squash = 1 - 0.6 * k; y = -0.12 * k; if (LS.swT >= 0.16 && !LB[0]) { LB[0] = 1; burst.spawn(LINE.swarmer[0], 0.25, LINE.swarmer[1], false, now); } if (LS.swT > 1.4) { LS.sw = 'run'; LB[0] = 0; } }
      if (LS.sw === 'death' && LS.swT > 0.32) y = -40;
      SW.place(0, LINE.swarmer[0], y, LINE.swarmer[1] + dz + AKZ[1], 0, 1, pitch, squash);
    }
    if (WK && LS.wk === 'death') { LS.wkT += dt; const len = WK.lenOf(WK.ids.death); if (LS.wkT >= len && !LB[1]) { LB[1] = 1; burst.spawn(LINE.walker[0], 0.35, LINE.walker[1], false, now); } if (LS.wkT > len + 1.2) { LS.wk = 'walk'; LB[1] = 0; WK.play(0, WK.ids.walk, 0.2); } }
    if (BR && LS.br === 'fire') { LS.brT += dt; if (LS.brT >= BR.lenOf(BC.fire)) { LS.br = 'idle'; BR.play(0, BC.idle, 0.22); } }
    if (BR) BR.charge(0, chargeOf(BR.cur[0], BR.curT[0]));
    if (BR && LS.br === 'death') { LS.brT += dt; const len = BR.lenOf(BC.death); if (LS.brT >= len && !LB[2]) { LB[2] = 1; burst.spawn(LINE.brute[0], 0.6, LINE.brute[1], true, now); } if (LS.brT > len + 1.4) { LS.br = 'walk'; LB[2] = 0; BR.play(0, BC.walk, 0.25); } }
    if (BR) { if (BR.flash[0] > 0) BR.flash[0] = Math.max(0, BR.flash[0] - dt * 7); BR.place(0, LINE.brute[0], 0, LINE.brute[1], 0, 1); }
    AKX[0] *= Math.exp(-11 * dt); AKZ[1] *= Math.exp(-11 * dt);
    const sa = VIEW ? 0 : 1;   // (a close view: only the brute keeps its shadow)
    blobs.put(0, tx, tz, 0.55, 0, 0, 0, 0.5 * sa); blobs.put(1, LINE.walker[0], LINE.walker[1], 0.45, 0, 0, 0, 0.45 * sa); blobs.put(2, LINE.swarmer[0], LINE.swarmer[1], 0.6, 0, 0, 0, 0.45 * sa); blobs.put(3, LINE.brute[0], LINE.brute[1], 1.15, 0, 0, 0, VIEW === 'overlord' ? 0 : 0.5);
    const c = PLAYER_RGB[trooperColor]; rings.put(0, tx, tz, 0.6, c[0], c[1], c[2], night ? 1.1 : 0.6);
    blobs.flush(); rings.flush();
  }

  // ---------------------------------------------------------------- THE METER (made once: a ring of frame times + a scratch to sort)
  const RING = 600, frames = new Float32Array(RING), scratch = new Float32Array(RING);
  let fN = 0, fH = 0, last = 0, lastPanel = 0, calls = 0, tris = 0, callsMax = 0, trisMax = 0, work = 0, fpsAvg = 0, fpsLow = 0;
  const meter = { fps: 0, low: 0, calls: 0, tris: 0, callsMax: 0, trisMax: 0, mb: 0, tier: 0, frames: 0, work: 0 };
  function measure() {
    let n = 0, sum = 0;
    for (let k = 1; k <= fN && sum < 5000; k++) { const v = frames[(fH - k + RING) % RING]; scratch[n++] = v; sum += v; }
    if (!n) return;
    // (in place, rising — an insertion sort of ≤ 600 numbers twice a second: no view, no builtin's work list — the kit's way)
    for (let i = 1; i < n; i++) { const v = scratch[i]; let j = i - 1; while (j >= 0 && scratch[j] > v) { scratch[j + 1] = scratch[j]; j--; } scratch[j + 1] = v; }
    fpsAvg = 1000 * n / sum; fpsLow = 1000 / scratch[Math.min(n - 1, Math.floor(n * 0.99))];
  }
  function panelText() {
    meter.fps = fpsAvg; meter.low = fpsLow; meter.calls = calls; meter.tris = tris; meter.mb = loaded.bytes / 1048576; meter.tier = tier; meter.work = work;
    L1.textContent = `${fpsAvg.toFixed(1)} fps · 1% low ${fpsLow.toFixed(1)} · tier ${tier}${PIN != null ? ' (pinned)' : ''}`;
    L2.textContent = `calls ${calls} (max ${callsMax}) · tris ${(tris / 1000).toFixed(0)}k · ${meter.mb.toFixed(2)} MB`;
    L3.textContent = STRESS ? `STRESS · ${NW} walkers + ${NS} swarmers · 4 troopers · brute · overlord · mothership${missing.length ? ` · MISSING ${missing.join(' ')}` : ''}` : `LINEUP · ${VIEW ? `${VIEW.toUpperCase()} · ` : ''}${night ? 'NIGHT' : 'DAY'}${missing.length ? ` · MISSING ${missing.join(' ')}` : ''}`;
  }

  // ---------------------------------------------------------------- THE FRAME
  const clock0 = performance.now();
  let frameNo = 0;
  function frame(nowMs) {
    requestAnimationFrame(frame);
    const t0 = performance.now();
    if (last) { frames[fH] = nowMs - last; fH = (fH + 1) % RING; if (fN < RING) fN++; }
    const dt = last ? Math.min(0.05, (nowMs - last) / 1000) : 0.016; last = nowMs;
    const now = (nowMs - clock0) / 1000;
    simT += dt;
    if (STRESS) stressStep(dt, now); else lineupStep(dt, now);
    for (let k = 0; k < KINDS.length; k++) KINDS[k].update(dt);
    if (OV) OV.frame(now);
    if (MS) MS.root.rotation.y = now * 0.08;
    if ((VIEW === 'brute' || VIEW === 'overlord') && ORBIT) camYaw = (VIEW === 'brute' ? -0.9 : 0) + Math.sin(now * 0.35) * 0.7; else if (YAW != null) camYaw = YAW; else if (VIEW === 'brute') camYaw = -1.25;   // (from its right: the cannon arm in profile, the barrel across the screen) else camYaw = 0;
    placeCam();
    burst.frame(now, renderer.domElement.height / (2 * Math.tan(CAM.fov * Math.PI / 360)));
    renderer.info.reset();
    const glow = night && tier === 2;
    if (glow) bloom.prepare(scene, cam);
    renderer.render(scene, cam);
    if (glow) bloom.composite();
    calls = renderer.info.render.calls; tris = renderer.info.render.triangles;
    if (frameNo > 30) { if (calls > callsMax) callsMax = calls; if (tris > trisMax) trisMax = tris; }
    meter.callsMax = callsMax; meter.trisMax = trisMax; meter.frames = ++frameNo;
    work = performance.now() - t0;
    if (PIN == null) { tiers.sample(nowMs, work); if (frameNo % 10 === 0) tiers.tick(nowMs); }
    if (nowMs - lastPanel > 500) { lastPanel = nowMs; measure(); if (PANEL) panelText(); }
  }
  const KINDS = [TR, WK, SW, BR].filter(Boolean);

  // ---- pre-warm: every program compiled + one burst drawn before the first frame (NOTHING STARTS COLD)
  renderer.compile(scene, cam);
  burst.spawn(0, -50, 0, false, -10);

  // ---------------------------------------------------------------- the buttons (DOM over the canvas; every tap on its press + lift)
  const btn = (label, fn, cls = '') => { const b = el('button', `lom-b ${cls}`, label); b.type = 'button'; b.addEventListener('click', fn); return b; };
  function linkTo(params) { const u = new URLSearchParams(location.search); for (const [k, v] of Object.entries(params)) { if (v == null) u.delete(k); else u.set(k, v); } location.search = u.toString(); }
  bar.append(
    btn(STRESS ? 'LINEUP' : 'STRESS', () => linkTo({ stress: STRESS ? null : '1', view: null })),
    btn(night ? 'DAY' : 'NIGHT', e => { setLook(!night); e.target.textContent = night ? 'DAY' : 'NIGHT'; }),
    btn(`TIER ${PIN == null ? 'AUTO' : PIN}`, () => linkTo({ tier: PIN == null ? '2' : PIN === 0 ? null : String(PIN - 1) })),
  );
  const brDoes = (what, fade) => { LS.br = what; LS.brT = 0; LB[2] = 0; if (BR.cur[0] === BC[what]) BR.curT[0] = 0; else BR.play(0, BC[what], fade); };   // (the same button again: from its start)
  const CLIPS = {
    trooper: [['IDLE', () => TR.play(0, TR.ids.idle, 0.2)], ['RUN', () => TR.play(0, TR.ids.run, 0.15)], ['RUN+SHOOT', () => TR.play(0, TR.ids.runShoot, 0.15)], ['BACK', () => TR.play(0, TR.ids.runBack, 0.15)],
      ['LEFT', () => TR.play(0, TR.ids.runLeft, 0.15)], ['RIGHT', () => TR.play(0, TR.ids.runRight, 0.15)], ['DOWNED', () => { LS.revive = -1; TR.play(0, TR.ids.downed, 0.1); }], ['REVIVE', () => { TR.play(0, TR.ids.downed, 0, 9); LS.revive = 0; }],
      ['COLOUR', () => { trooperColor = (trooperColor + 1) % 4; const c = PLAYER_RGB[trooperColor]; TR.tint(0, c[0], c[1], c[2], 1); }]],
    walker: [['WALK', () => { LS.wk = 'walk'; WK.play(0, WK.ids.walk, 0.2); }], ['ATTACK', () => { LS.wk = 'attack'; WK.play(0, WK.ids.attack, 0.1, 0); }], ['DEATH', () => { LS.wk = 'death'; LS.wkT = 0; LB[1] = 0; WK.play(0, WK.ids.death, 0.08, 0); }], ['HIT', () => { WK.flash[0] = 1; AKX[0] = 0.25; }]],
    swarmer: [['RUN', () => { LS.sw = 'run'; }], ['LUNGE', () => { LS.sw = 'lunge'; LS.swT = 0; }], ['HIT', () => { SW.flash[0] = 1; AKZ[1] = -0.25; }], ['DEATH', () => { LS.sw = 'death'; LS.swT = 0; LB[0] = 0; }]],
    brute: [['WALK', () => brDoes('walk', 0.22)], ['IDLE', () => brDoes('idle', 0.22)], ['AIM', () => brDoes('aim', 0.2)], ['FIRE', () => brDoes('fire', LS.br === 'aim' ? 0.04 : 0.12)], ['DEATH', () => brDoes('death', 0.1)], ['HIT', () => { BR.flash[0] = 1; }],
      [VIEW === 'brute' ? 'BACK' : 'AIM BIG', () => linkTo({ view: VIEW === 'brute' ? null : 'brute' })]],
    boss: [['HOVER', () => OV.act('hover', (performance.now() - clock0) / 1000)], ['LAND', () => OV.act('land', (performance.now() - clock0) / 1000)], ['SLAM', () => OV.act('slam', (performance.now() - clock0) / 1000)], ['CAST', () => OV.act('cast', (performance.now() - clock0) / 1000)],
      [VIEW === 'overlord' ? 'BACK' : 'BIG', () => linkTo({ view: VIEW === 'overlord' ? null : 'overlord' })]],
  };
  const chips = el('div', 'lom-chips'), clipRow = el('div', 'lom-clips');
  function showClips() {
    clipRow.textContent = '';
    for (const [label, fn] of CLIPS[sel]) clipRow.append(btn(label, () => { try { fn(); } catch { /* a missing model: nothing */ } }));
    for (const c of chips.children) c.classList.toggle('is-on', c.dataset.k === sel);
  }
  if (!STRESS) {
    for (const [k, label] of [['trooper', 'TROOPER'], ['walker', 'WALKER'], ['swarmer', 'SWARMER'], ['brute', 'BRUTE'], ['boss', 'OVERLORD']]) { const b = btn(label, () => { sel = k; showClips(); }, 'lom-chip'); b.dataset.k = k; chips.append(b); }
    dock.append(chips, clipRow); showClips();
  }

  window.__lom = { ready: true, meter, missing, scene, tier: () => tier, setTier: t => tiers.set(t), counts: () => ({ troopers: TR ? TR.count : 0, walkers: WK ? WK.count : 0, swarmers: SW ? SW.count : 0 }), sizes: () => Object.fromEntries(names.map(n => [n, MD[n] ? { tris: MD[n].tris, size: MD[n].size, clips: MD[n].clips } : null])), act: (k, i) => CLIPS[k][i][1]() };
  requestAnimationFrame(frame);
}
boot();
