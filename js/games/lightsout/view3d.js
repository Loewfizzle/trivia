// LIGHTS OUT P6 — THE GAME's VIEW (docs/lightsout.md "THE WORLD" · "THE GAME's VIEW"): the real run drawn in 3D — THE WORLD (world.js: the
// rooftop, the sky, the streets) + THE CAST (P3's horde.js: one instanced draw a kind) + THE MARKS (everything the gray box drew as
// circles and lines — the troopers' rings + health, every TELEGRAPH, the shots, the blasts, the zaps — as ONE instanced mesh INSIDE the 3D
// picture: nothing over the canvas changes while a wave is on, FREEFALL's GL-HUD lesson). It only READS the engine's state; the same
// interface as the gray box (lab-view.js#createView) so the lab swaps one for the other (`?view=2d`).
// THE CAMERA stays at 50° (the plan's), FIXED on the whole roof: the skyline fills the band beyond the far railing, the streets show below
// the near one. Characters + effects are P7's polish: this pass gives them their world and a plain, readable placing.
// ZERO GARBAGE IN A FRAME (HIGH RISE's LAG RULES): `draw` + everything it calls write numbers into typed arrays + uniforms made once.
import * as THREE from 'three';
import { FP, ARENA, WRECK, BEAMS, TROOPER, ALIEN, SHOT, WALKER, SWARMER, BRUTE, OVERLORD, GUNS, CRASH, TICK_MS, TICK_HZ, FX, GADGETS } from './tuning.js';
import { UP, DOWNED, OUT, K_WALKER, K_SWARMER, K_BRUTE, K_OVERLORD, A_DROP, A_MOVE, A_WIND, A_DASH, A_REC, A_WIND2, NGD, G_DRONE, X_GREN, X_HOLE, X_BOOM, X_RING, dronePos } from './engine.js';
import { createEase, createOwn } from './feel.js';
import { loadModel, loaded, rateFor } from './models.js';
import { createKind, createMarks, createBurst, createBloom } from './horde.js';
import { createOverlord, createShip } from './bosses.js';
import { createWorld, PT_PER_M, LOWER_Y, floorY, LAYER_GLOW, LAYER_BG } from './world.js';
import { skyOf, skyRow, firstFiles, LATER_FILES } from './look.js';
import { createTiers } from '../kit/tiers.js';

/** THE CAMERA (the plan's 50°; a tuning number): fixed on the whole roof — where the far edge + the near edge sit on the screen (NDC y) */
export const CAM = Object.freeze({ tilt: 50, fov: 30, top: 0.5, topWide: 0.56, side: 0.965, bottom: -0.9 });
/** the four players' colours (red = danger only, no gold): CYAN · BLUE · VIOLET · WHITE — linear RGB */
export const PLAYER_RGB = Object.freeze([[0.05, 0.85, 1.0], [0.16, 0.36, 1.0], [0.55, 0.22, 1.0], [0.92, 0.94, 1.0]]);
const ASSET = new URL('../../../assets/lightsout/', import.meta.url);
const NA = ALIEN.max, NT = 4, MARKS = 512, TAU = 6.2832;
const KRAD = Object.freeze([WALKER.r, SWARMER.r, BRUTE.r, OVERLORD.r]);
// the marks' shapes (the shader's `aS.x`)
const M_RING = 0, M_DISC = 1, M_ARC = 2, M_LINE = 3, M_FAN = 4, M_DASH = 5, M_RECT = 6;
const RED = [1.0, 0.1, 0.16], WHITE = [1, 1, 1], GREEN = [0.25, 1.0, 0.45], BURN = [0.5, 0.95, 1.0], VIOLET = [0.62, 0.3, 1.0], HOLE = [0.02, 0.0, 0.06];

const MARK_V = `attribute vec4 aC; attribute vec4 aS; varying vec2 vP; varying vec4 vC; varying vec4 vS;
void main() { vP = position.xz * 2.0; vC = aC; vS = aS; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.0); }`;
const MARK_F = `varying vec2 vP; varying vec4 vC; varying vec4 vS;
void main() {
  float d = length(vP), w = max(fwidth(d) * 1.4, 0.004), a = 0.0; int t = int(vS.x + 0.5);
  float ang = atan(vP.x, -vP.y) / 6.2832; ang += step(ang, 0.0);
  float ring = smoothstep(vS.y - w, vS.y, d) * (1.0 - smoothstep(1.0 - w, 1.0, d));
  if (t == 0) a = ring;
  else if (t == 1) a = 1.0 - smoothstep(1.0 - max(w, vS.y), 1.0, d);
  else if (t == 2) a = ring * step(ang, vS.z);
  else if (t == 3) a = (1.0 - smoothstep(1.0 - max(vS.y, 0.05), 1.0, abs(vP.y))) * (1.0 - smoothstep(0.96, 1.0, abs(vP.x)));
  else if (t == 4) { float k = vP.x * 0.5 + 0.5; a = step(abs(vP.y), k) * (1.0 - 0.7 * k) * step(0.0, k); }
  else if (t == 5) a = ring * step(0.5, fract(ang * 12.0));
  else { float e = max(abs(vP.x), abs(vP.y)); a = mix(vS.z, 1.0, step(1.0 - vS.y, e)); }
  a *= vC.a;
  gl_FragColor = vec4(vC.rgb * a, a * (1.0 - vS.w));
}`;

/** the marks: ONE instanced mesh, premultiplied (vS.w = how ADDITIVE a mark is: 1 = pure light) — on the bloom's layer too */
function createMarkPool(max) {
  const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2);
  const col = new Float32Array(max * 4), shp = new Float32Array(max * 4);
  const aC = new THREE.InstancedBufferAttribute(col, 4).setUsage(THREE.DynamicDrawUsage), aS = new THREE.InstancedBufferAttribute(shp, 4).setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('aC', aC); g.setAttribute('aS', aS);
  const m = new THREE.ShaderMaterial({ vertexShader: MARK_V, fragmentShader: MARK_F, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide });
  const mesh = new THREE.InstancedMesh(g, m, max);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false; mesh.count = 0; mesh.renderOrder = 4; mesh.layers.set(0);
  // (THE BLOOM PASS DRAWS TWINS — HIGH RISE's LAG RULE 2: a material drawn to the screen AND into a render target is re-keyed by three at
  //  every switch, megabytes of garbage a second. The twin = the same geometry + instance buffer, its OWN material, on the glow's layer only)
  const m2 = new THREE.ShaderMaterial({ vertexShader: MARK_V, fragmentShader: MARK_F, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide });
  const twin = new THREE.InstancedMesh(g, m2, max);
  twin.instanceMatrix = mesh.instanceMatrix; twin.frustumCulled = false; twin.count = 0; twin.renderOrder = 4; twin.layers.set(LAYER_GLOW);
  const A = mesh.instanceMatrix.array;
  let n = 0;
  const P = {
    mesh, twin,
    begin() { n = 0; },
    /** a mark: its middle, its two half-axes on the ground as vectors (ux, uz) + (vx, vz) — a circle: (d, 0) + (0, d) — its colour, its shape + numbers */
    put(x, y, z, ux, uz, vx, vz, c, a, type, p1, p2, add) {
      if (n >= max) return;
      const o = n * 16, q = n * 4;
      A[o] = ux; A[o + 1] = 0; A[o + 2] = uz; A[o + 3] = 0; A[o + 4] = 0; A[o + 5] = 1; A[o + 6] = 0; A[o + 7] = 0;
      A[o + 8] = vx; A[o + 9] = 0; A[o + 10] = vz; A[o + 11] = 0; A[o + 12] = x; A[o + 13] = y; A[o + 14] = z; A[o + 15] = 1;
      col[q] = c[0]; col[q + 1] = c[1]; col[q + 2] = c[2]; col[q + 3] = a;
      shp[q] = type; shp[q + 1] = p1; shp[q + 2] = p2; shp[q + 3] = add;
      n++;
    },
    /** a circle-shaped mark of radius r (m) */
    circle(x, y, z, r, c, a, type, p1, p2, add) { P.put(x, y, z, r * 2, 0, 0, r * 2, c, a, type, p1, p2, add); },
    /** a line from a to b on a height, `w` m wide */
    line(ax, az, bx, bz, y, w, c, a, add) {
      const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
      if (L < 1e-4) return;
      P.put((ax + bx) / 2, y, (az + bz) / 2, dx, dz, -dz / L * w, dx / L * w, c, a, M_LINE, 0.6, 0, add);
    },
    end() { mesh.count = n; twin.count = n; mesh.instanceMatrix.needsUpdate = true; aC.needsUpdate = true; aS.needsUpdate = true; },
    dispose() { g.dispose(); m.dispose(); m2.dispose(); },
  };
  return P;
}

/** a picture off the frame → a texture (decoded by createImageBitmap; null when it can't be had: the view draws without it) */
async function picture(file, { repeat = false, srgb = true } = {}) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(new URL(file, ASSET));
      if (r.ok) {
        const b = await r.blob(); loaded.bytes += b.size; loaded.files++;
        const t = new THREE.Texture(await createImageBitmap(b));
        if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
        if (srgb) t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4; t.needsUpdate = true;
        return t;
      }
    } catch { /* the next try */ }
    await new Promise(res => setTimeout(res, 400 * (i + 1)));
  }
  return null;
}

/** does this browser have what the 3D view needs? (WebGL 2: the pose textures) — else the lab keeps the gray box */
export function can3D() {
  try { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch { return false; }
}

/**
 * createView3D(canvas, { seed, tier, bg, look }) → the gray box's interface (toWorld · scale · size · ease · own · at · hold · stepped ·
 * draw · close) + `meter` (fps · calls · tris · the tier) + `ready` (the first models are in) + `sky` (what this match looks like).
 *   seed   the match's seed: THE LOOK rides in it (look.js#skyOf) — the same sky on every phone
 *   tier   pin a tier (0 · 1 · 2), else the kit's rule
 *   bg     'full' = the background at the canvas's own resolution (the A/B); else at half
 */
export function createView3D(canvas, { seed = 0, tier: pin = null, bg: bgMode = 'half', reduce = false, aa = null } = {}) {
  const sky = skyOf(seed), row = skyRow(seed), night = !!sky.night;
  // (NO MSAA ON A SHARP SCREEN — the site's 3D games' rule: a 2× / 3× phone's own pixels are the antialiasing; 4× MSAA on top was the whole
  //  GPU cost of the busiest frame at 3×. A 1× desktop keeps it. `aa` = the lab's A/B)
  const devDpr = globalThis.devicePixelRatio || 1;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: aa == null ? devDpr < 2 : !!aa, powerPreference: 'high-performance', alpha: false });
  renderer.info.autoReset = false; renderer.setClearColor(new THREE.Color().setRGB(row.haze[0], row.haze[1], row.haze[2]), 1);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(CAM.fov, 390 / 844, 4, 1100);
  scene.add(cam);
  const bloom = createBloom(renderer);
  // (a 1 × 1 stand-in until the roof's concrete has loaded: the floor is never black)
  const grey = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255]), 1, 1); grey.needsUpdate = true;
  const world = createWorld({ night, row, detail: grey });
  scene.add(world.root, world.bg); cam.add(world.skyMesh);
  // the cast's own lights (the world's shaders carry theirs): a sky light, the sun / the moon, a cool fill from the camera's side by night
  const hemi = new THREE.HemisphereLight(new THREE.Color().fromArray(row.hemi.sky), new THREE.Color().fromArray(row.hemi.ground), row.hemi.k);
  const sun = new THREE.DirectionalLight(new THREE.Color().fromArray(row.sun.c), row.sun.k), fill = new THREE.DirectionalLight(0x7fe8ff, night ? 0.9 : 0);
  sun.position.set(row.sun.dir[0] * 20, row.sun.dir[1] * 20, row.sun.dir[2] * 20); fill.position.set(4, 6, 14);
  scene.add(hemi, sun, sun.target, fill, fill.target);
  // (THE LIGHTS ARE ON EVERY LAYER: three counts a pass's lights by the camera's layers — the glow pass + the background pass saw NONE, so
  //  its lights' version changed twice a frame and EVERY lit material was re-keyed twice a frame: 1 MB of garbage a second, found by the sampler)
  hemi.layers.enableAll(); sun.layers.enableAll(); fill.layers.enableAll();
  const blobs = createMarks('blob', NT + NA), marks = createMarkPool(MARKS);
  scene.add(blobs.mesh, marks.mesh, marks.twin);
  // the background, drawn apart at half the resolution (its own target, shown as the scene's backdrop) — "full" = with the main picture
  const bgT = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: true, stencilBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: THREE.HalfFloatType });
  const bgHalf = bgMode !== 'full';

  // ---- THE CAST (loaded behind the first frame: what is in is drawn; an alien whose model is not in yet is a plain green mark)
  const K = [null, null, null], KMAX = [NA, NA, 24];   // walkers · swarmers · brutes
  let TR = null, OV = null, MS = null, SC = null, burst = null, firstIn = false, laterAll = null;
  const emis = [0.7, 1.4, 1.6];
  function addKind(kd, model) {
    if (!model) return;
    const k = createKind(model, { max: KMAX[kd], glow: emis[kd] });
    K[kd] = k; scene.add(k.mesh, k.twin);
    k.twin.visible = !!model.glow;   // (no glow map = nothing to add to the glow pass: its twin is not drawn — the walkers' 65k triangles a frame saved)
    try { renderer.compile(scene, cam); } catch { /* compiled at its first draw instead */ }
  }
  const ready = (async () => {
    // (THE FIRST WAVE's files — look.js#firstFiles: four models, the burst's sprites, the roof's concrete, THIS look's skyline)
    const F = firstFiles(night), model = f => loadModel(f.slice(7, -4));
    const first = await Promise.all([model(F[0]), model(F[1]), model(F[2]), model(F[3]), picture(F[4], { srgb: false }), picture(F[5], { repeat: true }), picture(F[6])]);
    if (closed) return;
    if (first[0]) { TR = createKind(first[0], { max: NT, rough: 0.55, metal: 0.15 }); scene.add(TR.mesh, TR.twin); TR.twin.visible = false; TR.count = NT; for (let i = 0; i < NT; i++) { const c = PLAYER_RGB[i]; TR.tint(i, c[0], c[1], c[2], 1); TR.place(i, 0, -60, 0, 0, 0.001); } }
    addKind(K_WALKER, first[1]); addKind(K_SWARMER, first[2]);
    if (first[3]) { MS = createShip(first[3], { metal: [0.5, 0.58, 0.68], accent: [0.08, 0.95, 0.85], glow: night ? 0.9 : 0.4 }); scene.add(MS.root); }
    if (first[4]) { first[4].flipY = false; burst = createBurst(first[4], { max: 512 }); burst.setCap(tier === 0 ? 256 : 512); scene.add(burst.points, burst.twin); burst.spawn(0, -80, 0, false, -10); world.emitter(burst); }
    if (first[5]) world.setDetail(first[5]);
    if (first[6]) world.setSky(first[6]);
    world.ships(MS, SC);
    try { renderer.compile(scene, cam); } catch { /* at the first draw */ }
    firstIn = true;
    // (the later waves' models, behind the run: the brute from wave 5, the scout for the crash at 7, the overlord at 10)
    laterAll = Promise.all([model(LATER_FILES[0]).then(m => { if (!closed) addKind(K_BRUTE, m); }),
      model(LATER_FILES[1]).then(m => { if (closed || !m) return; SC = createShip(m, { metal: [0.42, 0.46, 0.52], accent: [0.35, 1.0, 0.42], glow: night ? 1.8 : 0.6 }); scene.add(SC.root); world.ships(MS, SC); }),
      model(LATER_FILES[2]).then(m => { if (closed || !m) return; OV = createOverlord(m); OV.root.visible = false; scene.add(OV.root); })]);
  })();

  // ---- the size, the tiers, THE CAMERA's fit
  let w = 390, h = 844, dprNow = 1, tier = pin == null ? 2 : pin, closed = false, tanV = Math.tan(CAM.fov * Math.PI / 360), camD = 45, camZ = 0, pxPerM = 38, lineY = 0.5;
  const ST = Math.sin(CAM.tilt * Math.PI / 180), CT = Math.cos(CAM.tilt * Math.PI / 180), HWm = ARENA.w / 2 / PT_PER_M, Zf = -ARENA.h / 2 / PT_PER_M, Zn = ARENA.h / 2 / PT_PER_M;
  const camPos = new THREE.Vector3(), camTo = new THREE.Vector3(), buf = new THREE.Vector2();
  /** a point's screen place for a camera `d` away from (0, 0, zT) → its NDC x (with the aspect) or y */
  const ndcY = (d, zT, y, z) => { const ry = y - d * ST, rz = z - (zT + d * CT), dep = -ry * ST - rz * CT; return (ry * CT - rz * ST) / (dep * tanV); };
  const ndcX = (d, zT, x, y, z, asp) => { const ry = y - d * ST, rz = z - (zT + d * CT), dep = -ry * ST - rz * CT; return x / (dep * tanV * asp); };
  function fitCam() {
    const asp = w / h, top = asp > 0.8 ? CAM.topWide : CAM.top;
    // (for a distance: the target that puts the far edge on its line — then: does the near edge fit the width + the height?)
    const zFor = d => { let lo = -30, hi = 30; for (let i = 0; i < 28; i++) { const m = (lo + hi) / 2; if (ndcY(d, m, 0, Zf) > top) hi = m; else lo = m; } return (lo + hi) / 2; };
    let lo = 12, hi = 260;
    for (let i = 0; i < 30; i++) {
      const d = (lo + hi) / 2, zT = zFor(d);
      const fits = Math.abs(ndcX(d, zT, HWm + 0.5, LOWER_Y, Zn + 0.45, asp)) <= CAM.side && ndcY(d, zT, LOWER_Y, Zn + 0.45) >= CAM.bottom;
      if (fits) hi = d; else lo = d;
    }
    camD = hi; camZ = zFor(camD);
    cam.aspect = asp; cam.fov = CAM.fov; cam.updateProjectionMatrix();
    camPos.set(0, camD * ST, camZ + camD * CT); camTo.set(0, 0, camZ);
    cam.position.copy(camPos); cam.lookAt(camTo); cam.updateMatrixWorld();
    lineY = ndcY(camD, camZ, 1.06, Zf - 0.12);
    world.place(cam, tanV, asp, lineY);
    pxPerM = h / (2 * tanV * camD);
  }
  function applySize() {
    const cap = tier === 2 ? 3 : tier === 1 ? 2 : 1.5;
    dprNow = Math.min(globalThis.devicePixelRatio || 1, cap);
    renderer.setPixelRatio(dprNow); renderer.setSize(w, h, false);
    renderer.getDrawingBufferSize(buf); bloom.size(buf.x, buf.y); bgT.setSize(Math.max(2, buf.x >> 1), Math.max(2, buf.y >> 1));
    fitCam();
  }
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(es => { const r = es[0].contentRect; if (r.width > 0 && r.height > 0) { w = Math.round(r.width); h = Math.round(r.height); applySize(); } }) : null;
  if (ro) ro.observe(canvas);
  const tiers = createTiers({ apply: t => { tier = t; applySize(); if (burst) burst.setCap(t === 0 ? 256 : 512); }, initial: tier, stutter: true });
  applySize();

  // ---- the blend's memory (the gray box's, word for word: the last tick's places; an alien's slot checked by its serial) + THE EASE
  const ptx = new Float64Array(NT), pty = new Float64Array(NT), pax = new Float64Array(NA), pay = new Float64Array(NA), pas = new Int32Array(NA);
  const ttx = new Float64Array(NT), tty = new Float64Array(NT), tax = new Float64Array(NA), tay = new Float64Array(NA), tas = new Int32Array(NA);
  let stepAt = 0, lastTick = -1, heldTick = -1, lastDraw = 0, drawnTick = -1, frameNo = 0;
  const ease = createEase(NT + NA), eas = new Int32Array(NA), own = createOwn();
  // ---- the view's own memory of the cast (never the world's): an alien's instance by its slot, its serial, where it was drawn, its health, its state
  const inst = new Int16Array(NA).fill(-1), vsr = new Int32Array(NA), vkd = new Int8Array(NA), vx = new Float32Array(NA), vz = new Float32Array(NA), vyaw = new Float32Array(NA), vhp = new Int32Array(NA), vst = new Int8Array(NA).fill(-1);
  const free = [new Int16Array(NA), new Int16Array(NA), new Int16Array(24)], nfree = new Int32Array(3), top = new Int32Array(3);
  for (let k = 0; k < 3; k++) { for (let i = 0; i < KMAX[k]; i++) free[k][i] = KMAX[k] - 1 - i; nfree[k] = KMAX[k]; }
  const tyaw = new Float32Array(NT), tlx = new Float32Array(NT), tlz = new Float32Array(NT), tmv = new Float32Array(NT), DP = [0, 0];
  let ovState = -1, ovSerial = 0;
  const meter = { fps: 0, low: 0, calls: 0, tris: 0, callsMax: 0, trisMax: 0, tier, mb: 0, work: 0, frames: 0, night, variant: sky.variant, sky: row.id, bg: bgHalf ? 'half' : 'full' };
  const RING = 300, fts = new Float32Array(RING), scratch = new Float32Array(RING);
  let fN = 0, fH = 0, lastMs = 0, lastMeter = 0;

  const X = sx => (sx / FP - ARENA.w / 2) / PT_PER_M, Z = sy => (sy / FP - ARENA.h / 2) / PT_PER_M, M = pt => pt / PT_PER_M, MS_ = sub => sub / FP / PT_PER_M;
  const yawTo = (dx, dz) => Math.atan2(dx, dz);

  function placeAliens(S, a, now, dt, big) {
    for (let k = 0; k < 3; k++) top[k] = 0;
    let boss = -1;
    for (let i = 0; i < NA; i++) {
      const on = S.aon[i], sr = on ? S.asr[i] : 0;
      if (vsr[i] !== sr) {
        // (the slot changed hands: what stood there is gone — its burst where it was last drawn; its instance goes back)
        if (vsr[i] !== 0) {
          const kd = vkd[i];
          if (burst && !big && kd <= K_OVERLORD) burst.spawn(vx[i], floorY(vz[i]) + (kd === K_BRUTE ? 0.7 : kd === K_OVERLORD ? 1.6 : 0.35), vz[i], kd >= K_BRUTE, now);
          if (kd < 3 && inst[i] >= 0) { if (K[kd]) K[kd].place(inst[i], 0, -80, 0, 0, 0.001); free[kd][nfree[kd]++] = inst[i]; }
          inst[i] = -1;
        }
        vsr[i] = sr; vst[i] = -1;
        if (on) { vkd[i] = S.akd[i]; vhp[i] = S.ahp[i]; const kd = S.akd[i]; if (kd < 3 && nfree[kd] > 0) inst[i] = free[kd][--nfree[kd]]; ease.drop(NT + i); eas[i] = sr; }
      }
      if (!on) continue;
      const kd = S.akd[i], st = S.ast[i], from = pas[i] === sr;
      const x = X((from ? pax[i] + (S.ax[i] - pax[i]) * a : S.ax[i]) + ease.ox[NT + i]), z = Z((from ? pay[i] + (S.ay[i] - pay[i]) * a : S.ay[i]) + ease.oy[NT + i]);
      // (it faces where it goes; standing, its trooper — turning at most so fast)
      let want = vyaw[i];
      if (S.avx[i] || S.avy[i]) want = yawTo(S.avx[i], S.avy[i]);
      else if (st === A_WIND && kd === K_BRUTE) want = yawTo(S.apx[i] - S.ax[i], S.apy[i] - S.ay[i]);
      else if ((st === A_WIND || st === A_DASH) && kd === K_SWARMER) want = yawTo(S.apx[i], S.apy[i]);
      else if (S.atg[i] >= 0) want = yawTo(S.tx[S.atg[i]] - S.ax[i], S.ty[S.atg[i]] - S.ay[i]);
      let dy = want - vyaw[i]; dy -= Math.round(dy / TAU) * TAU;
      vyaw[i] = vst[i] < 0 ? want : vyaw[i] + dy * Math.min(1, dt * 12);
      vx[i] = x; vz[i] = z;
      const hit = S.ahp[i] < vhp[i]; vhp[i] = S.ahp[i];
      const fy = floorY(z);
      // (the drop down its beam: from 7 m up, growing as it lands — and the beam's column flares)
      let y = fy, sc = 1, pitch = 0, squash = 1;
      if (st === A_DROP) {
        const f = 1 - S.atm[i] / (kd === K_OVERLORD ? OVERLORD.land : ALIEN.drop);
        y = fy + (1 - f) * (1 - f) * 7; sc = 0.55 + 0.45 * f;
        if (vst[i] !== A_DROP) { let bq = 0, bd = 1e9; for (let q = 0; q < BEAMS.length; q++) { const ddx = S.ax[i] / FP - BEAMS[q][0], ddz = S.ay[i] / FP - BEAMS[q][1], d2 = ddx * ddx + ddz * ddz; if (d2 < bd) { bd = d2; bq = q; } } world.beam(bq); }
      }
      if (kd === K_OVERLORD) { boss = i; vst[i] = st; continue; }
      const Kk = K[kd], n = inst[i];
      if (!Kk || n < 0) { marks.circle(x, fy + 0.05, z, M(KRAD[kd]), GREEN, 0.85, M_DISC, 0.25, 0, 0.3); vst[i] = st; continue; }
      if (n + 1 > top[kd]) top[kd] = n + 1;
      if (hit) Kk.flash[n] = Math.max(Kk.flash[n], kd === K_BRUTE ? 0.2 : 0.5); else if (Kk.flash[n] > 0) Kk.flash[n] = Math.max(0, Kk.flash[n] - dt * 9);
      const sp = Math.hypot(S.avx[i], S.avy[i]) / FP / PT_PER_M * TICK_HZ;
      if (kd === K_WALKER) {
        if (st === A_WIND || st === A_REC) { if (vst[i] !== A_WIND && vst[i] !== A_REC) { Kk.play(n, Kk.ids.attack, 0.08, 0.35); Kk.rate[n] = 2.4; } }
        else { Kk.play(n, Kk.ids.walk, 0.15); Kk.rate[n] = sp > 0.05 ? rateFor(Kk.list[Kk.ids.walk], sp) : 0.35; }
      } else if (kd === K_SWARMER) {
        Kk.rate[n] = st === A_DASH ? 2.2 : sp > 0.05 ? rateFor(Kk.list[Kk.ids.run], sp) : 0.3;
        if (st === A_WIND) { const f = 1 - S.atm[i] / SWARMER.wind; pitch = -0.18 * f; squash = 1 - 0.22 * f; }      // (the crouch before the lunge)
        else if (st === A_DASH) { pitch = 0.42; y += 0.08; }
      } else {
        if (st === A_WIND) { if (vst[i] !== A_WIND) { Kk.play(n, Kk.ids.aim, 0.25); Kk.rate[n] = 1; } }
        else { Kk.play(n, Kk.ids.walk, 0.25); Kk.rate[n] = sp > 0.05 ? rateFor(Kk.list[Kk.ids.walk], sp) : 0.3; if (st === A_WIND2) { const f = 1 - S.atm[i] / BRUTE.stompWind; squash = 1 - 0.12 * Math.sin(f * 3.1416); y += 0.25 * Math.sin(f * 3.1416); } }
      }
      Kk.place(n, x, y, z, vyaw[i], sc, pitch, squash);
      blobs.put(nb++, x, z, M(KRAD[kd]) * 1.5, 0, 0, 0, st === A_DROP ? 0.2 : shadowA);
      vst[i] = st;
    }
    for (let k = 0; k < 3; k++) if (K[k]) K[k].count = top[k];
    // THE OVERLORD (not rigged: its float, landing, slam + cast are code — bosses.js)
    if (OV) {
      OV.root.visible = boss >= 0;
      if (boss >= 0) {
        const st = S.ast[boss], sr = S.asr[boss];
        OV.at(vx[boss], vz[boss], vyaw[boss]);
        if (sr !== ovSerial) { ovSerial = sr; ovState = -1; }
        if (st !== ovState) {
          if (st === A_DROP) OV.act('land', now - (1 - S.atm[boss] / OVERLORD.land) * 1.6);
          else if (st === A_WIND2) OV.act('cast', now);
          else if (st !== A_WIND) OV.act('hover', now);
          ovState = st;
        }
        if (st === A_WIND && S.atm[boss] <= 15 && OV.mode === 'hover') OV.act('slam', now);   // (the drive-down lands as the ring fires)
        OV.frame(now);
        blobs.put(nb++, vx[boss], vz[boss], M(OVERLORD.r) * 1.5, 0, 0, 0, shadowA);
      }
    }
  }
  let nb = 0, shadowA = 0.45;

  const V = {
    kind: '3d', ready, meter,
    /** every model is in (the first wave's + the ones that load behind the run) — the measure's */
    all: () => ready.then(() => laterAll), sky: { night, variant: sky.variant, id: row.id, name: row.name }, ease, own, world,
    /** screen (CSS px inside the canvas) → the world (sub-units): the ray onto the roof it lands on */
    toWorld(px, py) {
      const nx = (px / w) * 2 - 1, ny = 1 - (py / h) * 2, asp = w / h;
      // the ray in the world: forward + right·nx + up·ny (the camera's own axes: tilt only, no yaw)
      const dx = nx * tanV * asp, dy = -ST + ny * tanV * CT, dz = -CT - ny * tanV * ST;
      let t = -camPos.y / dy, z = camPos.z + dz * t;
      const fy = floorY(z);
      if (fy !== 0) { t = (fy - camPos.y) / dy; z = camPos.z + dz * t; }
      const x = camPos.x + dx * t;
      return [(x * PT_PER_M + ARENA.w / 2) * FP, (z * PT_PER_M + ARENA.h / 2) * FP];
    },
    /** the world (sub-units) → the screen (CSS px inside the canvas): where that spot of the roof is drawn */
    toScreen(sx, sy) {
      const x = X(sx), z = Z(sy), ry = floorY(z) - camPos.y, rz = z - camPos.z, dep = -ry * ST - rz * CT;
      return [((x - camPos.x) / (dep * tanV * (w / h)) + 1) / 2 * w, (1 - (ry * CT - rz * ST) / (dep * tanV)) / 2 * h];
    },
    scale: () => pxPerM / PT_PER_M,
    size: () => [w, h],
    at(S, i, a, out) { out[0] = ptx[i] + (S.tx[i] - ptx[i]) * a; out[1] = pty[i] + (S.ty[i] - pty[i]) * a; return out; },
    hold(S) {
      heldTick = S.tick;
      for (let i = 0; i < S.n; i++) { ttx[i] = S.tx[i]; tty[i] = S.ty[i]; }
      for (let a = 0; a < NA; a++) { tax[a] = S.ax[a]; tay[a] = S.ay[a]; tas[a] = S.aon[a] ? S.asr[a] : 0; }
    },
    stepped(S, now, L = null, me = -1) {
      if (S.tick !== heldTick) { ptx.set(ttx); pty.set(tty); pax.set(tax); pay.set(tay); pas.set(tas); stepAt = now; lastTick = S.tick; }
      if (!L || !L.fix) return;
      for (let i = 0; i < S.n; i++) {
        const cx = L.ctx[i], cy = L.cty[i];
        if (cx === 0 && cy === 0) continue;
        ptx[i] -= cx; pty[i] -= cy;
        if (i !== me) ease.push(i, cx, cy, now);
      }
      for (let a = 0; a < NA; a++) {
        const cx = L.cax[a], cy = L.cay[a];
        if (cx === 0 && cy === 0) continue;
        pax[a] -= cx; pay[a] -= cy;
        if (eas[a] !== S.asr[a]) { ease.drop(NT + a); eas[a] = S.asr[a]; }
        ease.push(NT + a, cx, cy, now);
      }
      L.taken();
    },
    /** the frame: `o.a` the blend · `o.own` draw the own trooper at view.own · `o.stick` the thumb · `o.me` this phone's seat */
    draw(S, o) {
      const me = o.me, nowMs = o.now, now = nowMs / 1000, t0 = performance.now();
      const a = o.a >= 0 ? o.a : lastTick === S.tick ? Math.max(0, Math.min(1, (nowMs - stepAt) / TICK_MS)) : 1;
      if (lastDraw) ease.tick(lastDraw, nowMs);
      const dt = lastDraw ? Math.min(0.05, (nowMs - lastDraw) / 1000) : 0.016;
      // (a jump — the first frame, a refresh's catch-up: nothing eases, nothing bursts: the state as it is)
      const big = drawnTick < 0 || Math.abs(S.tick - drawnTick) > 12;
      if (lastMs) { fts[fH] = nowMs - lastMs; fH = (fH + 1) % RING; if (fN < RING) fN++; }
      lastMs = nowMs; lastDraw = nowMs; drawnTick = S.tick;
      const mine = o.own && me >= 0, pulse = 0.5 + 0.5 * Math.sin(nowMs / 90), dark = world.U.uDark.value;
      marks.begin(); nb = 0; shadowA = (night ? 0.5 : 0.42) * (1 - dark * 0.6);

      // THE CRASH's warning: the corner glows red (danger: get out), the falling ship's shadow closes in
      if (S.crash > 0) {
        const x0 = X(WRECK[0] * FP), z0 = Z(WRECK[1] * FP), ww = M(WRECK[2]), hh = M(WRECK[3]), f = S.crash / CRASH.warn;
        marks.put(x0 + ww / 2, 0.04, z0 + hh / 2, ww, 0, 0, hh, RED, 0.75, M_RECT, 0.07, 0.25 + 0.3 * pulse, 0);
        marks.circle(x0 + ww / 2, 0.05, z0 + hh / 2, M(10 + 60 * f), RED, 0.8, M_RING, 0.9, 0, 0);
      }
      // THE TELEGRAPHS (red = where an attack is about to land) — on the floor, under the bodies
      for (let i = 0; i < NA; i++) {
        if (!S.aon[i]) continue;
        const st = S.ast[i], kd = S.akd[i];
        if (st !== A_WIND && st !== A_WIND2 && st !== A_DASH && !(st === A_DROP && kd === K_OVERLORD)) continue;
        const x = X(S.ax[i]), z = Z(S.ay[i]), y = floorY(z) + 0.04;
        if (kd === K_WALKER) marks.circle(x, y, z, M(WALKER.hit), RED, 0.6, M_RING, 0.88, 0, 0);
        else if (kd === K_SWARMER) { const k = SWARMER.dash * (st === A_DASH ? S.atm[i] / SWARMER.dash : 1); marks.line(x, z, x + MS_(S.apx[i]) * k, z + MS_(S.apy[i]) * k, y, 0.16, RED, st === A_DASH ? 0.9 : 0.6, 0); }
        else if (kd === K_BRUTE) {
          if (st === A_WIND2) marks.circle(x, y, z, M(BRUTE.stompHit), RED, 0.3 + 0.4 * (1 - S.atm[i] / BRUTE.stompWind), M_DISC, 0.04, 0, 0);
          else {
            // THE BRUTE'S WARNING: the thin aim line + the blast's circle — fainter while it follows, solid once it HOLDS; the muzzle charging brighter
            const px = X(S.apx[i]), pz = Z(S.apy[i]), held = S.atm[i] <= BRUTE.lock, ch = 1 - S.atm[i] / (BRUTE.track + BRUTE.lock);
            marks.line(x, z, px, pz, y + 0.02, 0.07, RED, held ? 0.95 : 0.5, 0);
            marks.circle(px, floorY(pz) + 0.04, pz, M(BRUTE.blastR), RED, held ? 0.95 : 0.55, M_RING, 0.86, 0, 0);
            if (held) marks.circle(px, floorY(pz) + 0.035, pz, M(BRUTE.blastR), RED, 0.2 + 0.32 * ch, M_DISC, 0.04, 0, 0);
            marks.circle(x + Math.sin(vyaw[i]) * 0.7, y + 1.45, z + Math.cos(vyaw[i]) * 0.7, 0.1 + 0.3 * ch, WHITE, 0.9, M_DISC, 0.6, 0, 1);
          }
        } else if (st === A_DROP) { marks.circle(x, y, z, M(OVERLORD.landR), RED, 0.25 + 0.3 * (1 - S.atm[i] / OVERLORD.land), M_DISC, 0.03, 0, 0); marks.circle(x, y + 0.01, z, M(OVERLORD.landR), RED, 0.85, M_RING, 0.93, 0, 0); }
        else if (st === A_WIND) { marks.circle(x, y, z, M(OVERLORD.slamR), RED, 0.14 + 0.3 * (1 - S.atm[i] / OVERLORD.slamWind), M_DISC, 0.03, 0, 0); marks.circle(x, y + 0.01, z, M(OVERLORD.slamR), RED, 0.9, M_RING, 0.95, 0, 0); }
        else marks.circle(x, y, z, M(OVERLORD.r + 10 + 14 * (1 - S.atm[i] / OVERLORD.castT)), GREEN, 0.4 + 0.5 * pulse, M_RING, 0.88, 0, 0.5);
      }
      // THE BLASTS (the deck's): a grenade on its way (its ring closing in), the flash, a shockwave's ring, a black hole
      for (let c = 0; c < FX.blasts; c++) {
        const kd = S.p.xk[c];
        if (!kd) continue;
        const x = X(S.p.xx[c]), z = Z(S.p.xy[c]), y = floorY(z) + 0.05, r = MS_(S.p.xr[c]), f = S.p.xm[c] > 0 ? S.p.xt[c] / S.p.xm[c] : 0;
        if (kd === X_GREN) { marks.circle(x, y, z, r * (0.35 + 0.65 * f), WHITE, 0.7, M_RING, 0.9, 0, 0); marks.circle(x, y, z, 0.1, WHITE, 1, M_DISC, 0.3, 0, 0.5); }
        else if (kd === X_BOOM) marks.circle(x, y, z, r * (1.1 - 0.5 * f), BURN, 0.85 * f, M_RING, 0.8, 0, 0.7);
        else if (kd === X_RING) marks.circle(x, y, z, r * (1 - 0.6 * f), WHITE, 0.8 * f, M_RING, 0.88, 0, 0.6);
        else if (kd === X_HOLE) { marks.circle(x, y, z, r, VIOLET, 0.8, M_RING, 0.93, 0, 0.4); marks.circle(x, y + 0.01, z, r * 0.45, VIOLET, 0.9, M_ARC, 0.8, 0.4, 0.4); marks.circle(x, y + 0.02, z, 0.42, HOLE, 0.95, M_DISC, 0.25, 0, 0); }
      }

      // THE TROOPERS: where each is drawn (the own one: the INSTANT own trooper), its facing, its clip — then its ring, its health, its shots
      const lock = me >= 0 ? S.tls[me] : -1;
      const leadX = mine ? own.x - (ptx[me] + (S.tx[me] - ptx[me]) * a) : 0, leadY = mine ? own.y - (pty[me] + (S.ty[me] - pty[me]) * a) : 0, ttl0 = mine ? Math.max(1, Math.ceil(S.trng[me] * TICK_HZ / SHOT.speed)) : 1;
      for (let i = 0; i < NT; i++) {
        if (i >= S.n || S.tst[i] === OUT) { if (TR) TR.place(i, 0, -80, 0, 0, 0.001); world.torch(i, 0, 0, 0, 1, 0); continue; }
        const self = mine && i === me, st = S.tst[i], c = PLAYER_RGB[i], away = S.taw[i] === 1;
        const x = X(self ? own.x : ptx[i] + (S.tx[i] - ptx[i]) * a + ease.ox[i]), z = Z(self ? own.y : pty[i] + (S.ty[i] - pty[i]) * a + ease.oy[i]), fy = floorY(z), y = fy + 0.045;
        // its speed (m/s, smoothed) from where it was drawn last frame; its facing: its target while it fires, else the way it walks
        const mvx = big ? 0 : (x - tlx[i]) / Math.max(dt, 1e-3), mvz = big ? 0 : (z - tlz[i]) / Math.max(dt, 1e-3), spd = Math.hypot(mvx, mvz);
        tmv[i] = big ? 0 : tmv[i] + (spd - tmv[i]) * Math.min(1, dt * 14); tlx[i] = x; tlz[i] = z;
        const tg = S.tat[i];
        let want = tyaw[i];
        if (st === UP && tg >= 0 && S.aon[tg]) want = yawTo(S.ax[tg] / FP / PT_PER_M - (x + ARENA.w / 2 / PT_PER_M), S.ay[tg] / FP / PT_PER_M - (z + ARENA.h / 2 / PT_PER_M));
        else if (tmv[i] > 0.4) want = yawTo(mvx, mvz);
        let dyaw = want - tyaw[i]; dyaw -= Math.round(dyaw / TAU) * TAU;
        tyaw[i] = big ? want : tyaw[i] + dyaw * Math.min(1, dt * 16);
        if (TR) {
          if (st === DOWNED) {
            if (S.trv[i] > 0) TR.hold(i, TR.ids.revive, S.trv[i] / TROOPER.revive * TR.lenOf(TR.ids.revive));
            else if (big) TR.play(i, TR.ids.downed, 0, 9); else TR.play(i, TR.ids.downed, 0.1);
          } else if (tmv[i] > 0.5) {
            // AIM WHILE MOVING: the clip by the angle between the move + the aim (it faces its target)
            const cy = Math.cos(tyaw[i]), sy = Math.sin(tyaw[i]), lx = mvx * cy - mvz * sy, lz = mvx * sy + mvz * cy;
            const clip = tg < 0 ? TR.ids.run : Math.abs(lz) >= Math.abs(lx) ? (lz >= 0 ? TR.ids.runShoot : TR.ids.runBack) : (lx > 0 ? TR.ids.runLeft : TR.ids.runRight);
            TR.play(i, clip, 0.15); TR.rate[i] = rateFor(TR.list[clip], tmv[i]);
          } else { TR.play(i, TR.ids.idle, 0.2); TR.rate[i] = 1; }
          if (TR.flash[i] > 0) TR.flash[i] = Math.max(0, TR.flash[i] - dt * 6);
          if (S.tick - S.tht[i] <= 1) TR.flash[i] = 0.7;
          TR.place(i, x, fy, z, tyaw[i], 1);
        }
        blobs.put(nb++, x, z, 0.55, 0, 0, 0, shadowA);
        // THE FLASHLIGHT (the blackout): its cone where it faces
        world.torch(i, x, z, Math.sin(tyaw[i]), Math.cos(tyaw[i]), st === UP ? 1 : 0.25);
        // its shots: the laser's beam / the minigun's tracer (+ a split beam), the shotgun's cone, the railgun's muzzle flash
        if (st === UP && S.tick - S.tft[i] <= 2 && S.tgun[i] >= 0) {
          const kind = GUNS[S.tgun[i]].shot, ex = X(S.tex[i]), ez = Z(S.tey[i]), gy = fy + 1.12;
          if (kind === 0 || kind === 2) {
            marks.line(x, z, ex, ez, gy, kind ? 0.05 : 0.11, c, 0.9, 0.8);
            if (S.d.tsx[i] || S.d.tsy[i]) marks.line(x, z, X(S.d.tsx[i]), Z(S.d.tsy[i]), gy, 0.09, c, 0.9, 0.8);
          } else if (kind === 3) { const sp = GUNS[3].fan / 1000, dx = ex - x, dz = ez - z; marks.put(x + dx / 2, gy, z + dz / 2, dx, dz, -dz * sp * 2, dx * sp * 2, c, 0.35, M_FAN, 0, 0, 0.7); }
          else marks.circle(x + Math.sin(tyaw[i]) * 0.5, gy, z + Math.cos(tyaw[i]) * 0.5, 0.22, WHITE, 0.95, M_DISC, 0.5, 0, 1);
        }
        // its ring (its colour; DOWNED = red; away = dashed + dim), its health as an arc, a hit, the shield
        const rc = st === DOWNED ? RED : c, rr = M(TROOPER.r) + 0.12;
        marks.circle(x, y, z, rr, rc, away ? 0.5 : 1, away ? M_DASH : M_RING, i === me ? 0.7 : 0.8, 0, st === DOWNED ? 0 : night ? 0.3 : 0.0);
        if (S.tick - S.tht[i] <= 3) marks.circle(x, y + 0.005, z, rr + 0.1, RED, 0.9, M_RING, 0.84, 0, 0);
        if (st === UP && S.d.tsh[i] > 0) marks.circle(x, y, z, rr + 0.3, WHITE, 0.7, M_RING, 0.93, 0, 0.5);
        if (st === UP) { const hp = S.tmhp[i] > 0 ? S.thp[i] / S.tmhp[i] : 0; marks.circle(x, y + 0.005, z, rr + 0.17, hp < 0.34 ? RED : WHITE, 0.95, M_ARC, 0.86, hp, 0); }
        else {
          marks.circle(x, y + 0.005, z, rr + 0.17, RED, 0.95, M_ARC, 0.86, 1 - S.tbl[i] / TROOPER.bleed, 0);
          const rev = S.trv[i] / TROOPER.revive; if (rev > 0) marks.circle(x, y + 0.01, z, rr + 0.3, WHITE, 1, M_ARC, 0.86, rev, 0);
        }
        // THE TURRET + THE DRONES (the deck's — plain marks: their look is P7's)
        if (S.d.ton[i]) { const ux = X(S.d.tux[i]), uz = Z(S.d.tuy[i]); marks.put(ux, floorY(uz) + 0.05, uz, 0.42, 0, 0, 0.42, c, 0.95, M_RECT, 0.3, 0.25, 0.3); }
        const dl = S.d.tgl[i * NGD + G_DRONE];
        if (dl > 0 && st === UP) for (let q = 0; q < GADGETS[G_DRONE].n[dl - 1]; q++) { dronePos(S, i, q, DP); marks.circle(X(DP[0]), fy + 1.3, Z(DP[1]), 0.13, c, 1, M_DISC, 0.4, 0, 0.6); }
        // (the own lock-on's aim line)
        if (self && lock >= 0 && S.aon[lock] && st === UP) marks.line(x, z, X(S.ax[lock]), Z(S.ay[lock]), fy + 0.06, 0.04, WHITE, 0.35, 0);
      }
      // the railgun's slugs (the own ones start from the DRAWN trooper and fly into their true line)
      for (let s = 0; s < SHOT.max; s++) {
        if (!S.son[s]) continue;
        const f = mine && S.sow[s] === me ? Math.min(1, S.stl[s] / ttl0) : 0;
        const sxx = S.sx[s] - S.svx[s] * SHOT.sub * (1 - a) + leadX * f, syy = S.sy[s] - S.svy[s] * SHOT.sub * (1 - a) + leadY * f, x = X(sxx), z = Z(syy);
        marks.line(x, z, x - MS_(S.svx[s] * SHOT.sub) * 0.8, z - MS_(S.svy[s] * SHOT.sub) * 0.8, floorY(z) + 1.1, 0.12, WHITE, 1, 0.85);
      }
      // THE ZAPS (a bounce, an arc, a drone's / a turret's shot: the owner's colour, fading over 4 ticks)
      for (let c = 0; c < FX.zaps; c++) {
        if (S.p.zt[c] <= 0) continue;
        const z0 = Z(S.p.zy0[c]);
        marks.line(X(S.p.zx0[c]), z0, X(S.p.zx1[c]), Z(S.p.zy1[c]), floorY(z0) + 0.9, 0.07, PLAYER_RGB[S.p.zo[c] & 3], S.p.zt[c] / 4, 0.8);
      }

      // THE CAST: the aliens (their bursts, their flashes, their clips), the overlord
      placeAliens(S, a, now, dt, big);
      // the aliens' green glow on the floor (night; stronger in THE BLACKOUT — by day only there) · a burning alien's cyan flicker (alien fire is never orange) · the own lock's ring · a brute's health
      const under = (night ? 0.2 : 0) + dark * (night ? 0.3 : 0.4);
      for (let i = 0; i < NA; i++) {
        if (!S.aon[i]) continue;
        const kd = S.akd[i], x = vx[i], z = vz[i], y = floorY(z) + 0.05, r = M(KRAD[kd]);
        if (under > 0.01 && S.ast[i] !== A_DROP) marks.circle(x, y - 0.02, z, r * 2.1 + 0.25, GREEN, under, M_DISC, 0.9, 0, 0.85);
        if (S.d.abn[i] > 0) marks.circle(x, y, z, r + 0.12, BURN, 0.5 + 0.5 * pulse, M_RING, 0.72, 0, 0.7);
        if (i === lock) marks.circle(x, y, z, r + 0.2, WHITE, 0.95, M_DASH, 0.86, 0, 0);
        if (kd === K_BRUTE && S.ahp[i] < S.amx[i]) marks.circle(x, y, z, r + 0.3, GREEN, 0.95, M_ARC, 0.88, S.ahp[i] / S.amx[i], 0.4);
      }
      // the floating stick (where the thumb went down) — two marks laid flat on the camera's own plane would need a second pass: it is the lab's DOM pair instead (moved on a touch, never in a frame)
      marks.end(); blobs.count = nb; blobs.flush();
      if (TR) TR.update(dt);
      for (let k = 0; k < 3; k++) if (K[k]) K[k].update(dt);

      // THE WORLD's moments from the state; the cast's lights follow it (the blackout dims them — the aliens' glow is what is left)
      world.frame(S, now, dt, big, cam);
      const L = world.light;
      hemi.intensity = L.hemi; sun.intensity = L.sun; fill.intensity = L.fill;
      for (let k = 0; k < 3; k++) if (K[k] && K[k].mesh.material.emissiveMap) K[k].mesh.material.emissiveIntensity = emis[k] * (night ? 1.3 : 0.6) * L.glow;
      if (OV && OV.mode !== 'cast') OV.U.glow.emissiveIntensity = (night ? 2.6 : 1.2) * (0.6 + 0.4 * L.glow);
      // the hit's short screen shake (never with reduced motion)
      if (!reduce && (world.shake.x || world.shake.y)) { cam.position.set(camPos.x + world.shake.x, camPos.y + world.shake.y * CT, camPos.z - world.shake.y * ST); } else cam.position.copy(camPos);
      cam.updateMatrixWorld();
      if (burst) burst.frame(now, canvas.height / (2 * tanV));

      // ---- the passes: the glow (layer 1, half size — tier 2, by night) · the background (half size) · the picture · the glow added back
      renderer.info.reset();
      const glowOn = tier === 2 && night;
      if (glowOn) bloom.prepare(scene, cam);
      if (bgHalf) {
        cam.layers.set(LAYER_BG); scene.background = null;
        renderer.setRenderTarget(bgT); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(null);
        scene.background = bgT.texture; cam.layers.set(0);
      } else { cam.layers.set(0); cam.layers.enable(LAYER_BG); }
      renderer.render(scene, cam);
      if (glowOn) bloom.composite();
      frameNo++;
      meter.calls = renderer.info.render.calls; meter.tris = renderer.info.render.triangles; meter.frames = frameNo;
      if (frameNo > 30) { if (meter.calls > meter.callsMax) meter.callsMax = meter.calls; if (meter.tris > meter.trisMax) meter.trisMax = meter.tris; }
      meter.work = performance.now() - t0;
      if (pin == null && firstIn) { tiers.sample(nowMs, meter.work); if (frameNo % 10 === 0) tiers.tick(nowMs); }
      if (nowMs - lastMeter > 500) {
        lastMeter = nowMs; meter.tier = tier; meter.mb = loaded.bytes / 1048576;
        let n = 0, sum = 0;
        for (let k = 1; k <= fN && sum < 5000; k++) { const v = fts[(fH - k + RING) % RING]; scratch[n++] = v; sum += v; }
        if (n) { for (let i = 1; i < n; i++) { const v = scratch[i]; let j = i - 1; while (j >= 0 && scratch[j] > v) { scratch[j + 1] = scratch[j]; j--; } scratch[j + 1] = v; } meter.fps = 1000 * n / sum; meter.low = 1000 / scratch[Math.min(n - 1, Math.floor(n * 0.99))]; }
      }
    },
    /** the busiest frame's counters start again (the measure's) */
    resetMax() { meter.callsMax = 0; meter.trisMax = 0; },
    setTier(t) { tiers.set(t); },
    close() {
      closed = true;
      if (ro) ro.disconnect();
      for (const k of K) if (k) k.dispose();
      if (TR) TR.dispose();
      marks.dispose(); bloom.dispose(); bgT.dispose(); world.dispose(); renderer.dispose();
      try { renderer.forceContextLoss(); } catch { /* the context is gone already */ }   // (the GPU's memory back at once, not at a collection)
    },
  };
  return V;
}
