// LIGHTS OUT P6 — THE GAME's VIEW (docs/lightsout.md "THE WORLD" · "THE GAME's VIEW"): the real run drawn in 3D — THE WORLD (world.js: the
// rooftop, the sky, the streets) + THE CAST (P3's horde.js: one instanced draw a kind) + THE MARKS (everything the gray box drew as
// circles and lines — the troopers' rings + health, every TELEGRAPH, the shots, the blasts, the zaps — as ONE instanced mesh INSIDE the 3D
// picture: nothing over the canvas changes while a wave is on, FREEFALL's GL-HUD lesson). It only READS the engine's state; the same
// interface as the gray box (lab-view.js#createView) so the lab swaps one for the other (`?view=2d`).
// THE CAMERA stays at 50° (the plan's). P7 — FEEL (THE CAMERA RULE: "characters must be big enough to FEEL on an upright iPhone"): it
// FOLLOWS the own trooper, close (the trooper CAM.tall pt high on an upright phone — P6's whole-roof camera, ~42 pt, was too far; the lab's
// `?cam=roof` keeps it for the A/B); the skyline still fills the band beyond the far railing, the streets show below the near one.
// P7 — FACING: a trooper's body + legs face THE THUMB at once; only its upper body + gun swing to the auto-aim (horde.js's twist) —
// `?face=aim` = P6's way. P7 — BASIC JUICE: the hit's shake, the hurt edge, the muzzle flash, the hit sparks, a kill's ring (`?juice=0`).
// ZERO GARBAGE IN A FRAME (HIGH RISE's LAG RULES): `draw` + everything it calls write numbers into typed arrays + uniforms made once.
import * as THREE from 'three';
import { FP, ARENA, WRECK, BEAMS, TROOPER, ALIEN, SHOT, WALKER, SWARMER, BRUTE, OVERLORD, GUNS, CRASH, TICK_MS, TICK_HZ, FX, GADGETS } from './tuning.js';
import { UP, DOWNED, OUT, K_WALKER, K_SWARMER, K_BRUTE, K_OVERLORD, A_DROP, A_MOVE, A_WIND, A_DASH, A_REC, A_WIND2, NGD, G_DRONE, X_GREN, X_HOLE, X_BOOM, X_RING, dronePos, MOVES, MAGS, MVX, MVY } from './engine.js';
import { createEase, createOwn } from './feel.js';
import { loadModel, loaded, rateFor, boneAt } from './models.js';
import { createKind, createMarks, createBurst, createBloom, SURFACE_LOOK } from './horde.js';
import { createOverlord, createShip } from './bosses.js';
import { createWorld, PT_PER_M, LOWER_Y, floorY, LAYER_GLOW, LAYER_BG } from './world.js';
import { skyOf, skyRow, firstFiles, LATER_FILES } from './look.js';
import { createTiers } from '../kit/tiers.js';

/**
 * THE CAMERA (the plan's 50°; tuning numbers). P6's fit (`?cam=roof`): fixed on the whole roof — where the far edge + the near edge sit
 * on the screen (NDC y: top · topWide · side · bottom). P7 — IT FOLLOWS THE OWN TROOPER:
 *   tall      the trooper's height on an upright phone (pt at 844 pt of screen height; the lab's `?tall=N`) — P6's whole roof = ~42
 *   own       where the trooper stands on the screen (NDC y: a little under the middle — more of the roof AHEAD of it than behind)
 *   follow    how fast the camera closes on it (1 / s): the trooper answers at once, the camera glides after it
 *   farLine   the far railing never sits lower than this (NDC y): the skyline band keeps its place beyond it
 *   nearLine  the near edge never sits higher than this: the streets below stay a band, not half the screen
 *   sideM     how far past a side railing the picture may look (m) · minH the screen height the size is worked out for at least (a phone held sideways)
 */
export const CAM = Object.freeze({ tilt: 50, fov: 30, top: 0.5, topWide: 0.56, side: 0.965, bottom: -0.9, tall: 72, own: -0.12, follow: 7, farLine: 0.45, nearLine: -0.7, sideM: 0.9, minH: 560 });
/** P7 — BASIC JUICE (view only; never with reduced motion where it MOVES the picture): the shake's size (m) + how fast it dies · what adds to it */
export const JUICE = Object.freeze({ shakeX: 0.11, shakeY: 0.14, die: 2.4, hurt: 0.45, brute: 0.3, slam: 0.7, land: 0.9, edge: 0.8, low: 0.34, pops: 16, popS: 0.2, sparks: 6 });
/** P8 — THE BRUTE in the picture (view only; seconds + metres): the charge's rise (a power of the warning's progress) · the blast's glow dying (1 / s) · the bolt + its flash (s) · the hit's
 *  ring (s) · how it turns: heavy on its feet, but under its warning the barrel is on its spot after `aim` s (its line: full within line[0] of it, none past line[1], rad), then `follow`s (1 / s); it aims `body` m above the spot, never steeper than `down` (rad) · the hop of its stomp · its fall: how many at once, the whole of it, the sink at its end */
export const BRUTE_FX = Object.freeze({ rise: 1.7, die: 16, bolt: 0.09, flash: 0.1, ring: 0.3, turn: 3.2, aim: 0.19, line: [0.1, 0.28], follow: 30, kick: 14, body: 0.9, down: [-0.45, 0.305], hop: 0.42, falls: 3, fall: 1, sink: 0.14 });
/** P8 — THE BARREL ON ITS SPOT (pure): the yaw that lays the barrel's line through a spot (dx, dz) from the body — it points (bx, bz) in the body's own space (a unit) + runs `off` m beside its middle */
export function yawGun(dx, dz, bx, bz, off) {
  const D = Math.hypot(dx, dz), m = 0.85 * D, o = off > m ? m : off < -m ? -m : off, s = Math.sqrt(D * D - o * o);
  return Math.atan2(dx, dz) - Math.atan2(s * bx + o * bz, s * bz - o * bx);
}
/** the four players' colours (red = danger only, no gold): CYAN · BLUE · VIOLET · WHITE — linear RGB */
export const PLAYER_RGB = Object.freeze([[0.05, 0.85, 1.0], [0.16, 0.36, 1.0], [0.55, 0.22, 1.0], [0.92, 0.94, 1.0]]);
const ASSET = new URL('../../../assets/lightsout/', import.meta.url);
const NA = ALIEN.max, NT = 4, MARKS = 512, TAU = 6.2832, TROOPER_M = 1.85;   // (the trooper as packed: 1.85 m)
const KRAD = Object.freeze([WALKER.r, SWARMER.r, BRUTE.r, OVERLORD.r]);
// the marks' shapes (the shader's `aS.x`)
const M_RING = 0, M_DISC = 1, M_ARC = 2, M_LINE = 3, M_FAN = 4, M_DASH = 5, M_RECT = 6;
const RED = [1.0, 0.1, 0.16], WHITE = [1, 1, 1], GREEN = [0.25, 1.0, 0.45], BURN = [0.5, 0.95, 1.0], VIOLET = [0.62, 0.3, 1.0], CORE = [0.82, 1.0, 0.86], HOLE = [0.02, 0.0, 0.06], INK = [0, 0, 0];
const SOLE = [[0.68, 0, 0.33], [-0.54, 0, -0.03]];   // (P8 — the brute's feet, the middle of each sole at rest)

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
    /** a soft disc, its numbers in a list: v = [x, y, z, its size, how dark] (a number with a fraction handed to a call = a new object each time) */
    pad(v, c) {
      if (n >= max) return;
      const o = n * 16, q = n * 4, d = v[3];
      A[o] = d; A[o + 1] = A[o + 2] = A[o + 3] = A[o + 4] = 0; A[o + 5] = 1; A[o + 6] = A[o + 7] = A[o + 8] = A[o + 9] = 0; A[o + 10] = d; A[o + 11] = 0; A[o + 12] = v[0]; A[o + 13] = v[1]; A[o + 14] = v[2]; A[o + 15] = 1;
      col[q] = c[0]; col[q + 1] = c[1]; col[q + 2] = c[2]; col[q + 3] = v[4]; shp[q] = M_DISC; shp[q + 1] = 0.85; shp[q + 2] = 0; shp[q + 3] = 0;
      n++;
    },
    /** a line from a to b on a height, `w` m wide */
    line(ax, az, bx, bz, y, w, c, a, add) {
      const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
      if (L < 1e-4) return;
      P.put((ax + bx) / 2, y, (az + bz) / 2, dx, dz, -dz / L * w, dx / L * w, c, a, M_LINE, 0.6, 0, add);
    },
    /** P8 — a beam through the AIR from a to b, `w` m wide, its flat side to the camera (sx, sy, sz = the way to the camera) */
    beam(ax, ay, az, bx, by, bz, w, c, a, add, soft, sx, sy, sz) {
      if (n >= max) return;
      const dx = bx - ax, dy = by - ay, dz = bz - az, ux = dy * sz - dz * sy, uy = dz * sx - dx * sz, uz = dx * sy - dy * sx, L = Math.hypot(ux, uy, uz);
      if (L < 1e-4) return;
      const o = n * 16, k = w / L;
      P.put((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, dx, dz, ux * k, uz * k, c, a, M_LINE, soft, 0, add);
      A[o + 1] = dy; A[o + 9] = uy * k;
    },
    /** P8 — a disc in the air that faces the camera (cy, cz = the camera's own up) */
    glow(x, y, z, r, c, a, soft, add, cy, cz) {
      if (n >= max) return;
      const o = n * 16;
      P.put(x, y, z, r * 2, 0, 0, -cz * r * 2, c, a, M_DISC, soft, 0, add); A[o + 9] = -cy * r * 2;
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
export function createView3D(canvas, { seed = 0, tier: pin = null, bg: bgMode = 'half', reduce = false, aa = null, cam: camMode = 'follow', tall = 0, face = 'thumb', juice = true } = {}) {
  const roofCam = camMode === 'roof', TALL = tall > 0 ? tall : CAM.tall, faceAim = face === 'aim';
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
  const blobs = createMarks('blob', NT + NA + BRUTE_FX.falls), marks = createMarkPool(MARKS);
  scene.add(blobs.mesh, marks.mesh, marks.twin);
  // the background, drawn apart at half the resolution (its own target, shown as the scene's backdrop) — "full" = with the main picture
  const bgT = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: true, stencilBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: THREE.HalfFloatType });
  const bgHalf = bgMode !== 'full';

  // ---- THE CAST (loaded behind the first frame: what is in is drawn; an alien whose model is not in yet is a plain green mark)
  const K = [null, null, null], KMAX = [NA, NA, 24];   // walkers · swarmers · brutes
  let TR = null, OV = null, MS = null, SC = null, burst = null, firstIn = false, laterAll = null;
  const emis = [0.7, 1.4, 1.6];
  const BR = { walk: 0, idle: 0, aim: 0, fire: 0, death: -1, gun: false, dx: 0, dz: 1, off: 0, fx: 0, fy: 1, fz: 0, sh: new Float32Array(4) };
  function addKind(kd, model) {
    if (!model) return;
    const k = createKind(model, { max: KMAX[kd], glow: emis[kd] });
    K[kd] = k; scene.add(k.mesh, k.twin);
    if (kd === K_BRUTE) {
      k.look(night ? SURFACE_LOOK.night : SURFACE_LOOK.day);
      const id = k.ids, c = id.walk; BR.walk = c; BR.idle = id.idle ?? c; BR.aim = id.aim ?? c; BR.fire = id.fire ?? BR.aim; BR.death = id.death ?? -1; BR.gun = !!model.muzzle;
      // (THE BARREL's LINE in the body's own space at the end of its aim: how far beside the body it runs + where it points)
      if (BR.gun) { const m = k.mouthAt(BR.aim, k.lenOf(BR.aim)), l = Math.hypot(m[3], m[5]) || 1; BR.dx = m[3] / l; BR.dz = m[5] / l; BR.off = m[0] * BR.dz - m[2] * BR.dx; }
    }
    if (kd === K_BRUTE && model.clips.death) { const c = model.clips.death, e = boneAt(model, 'Chest', c.row + c.frames - 1, [0, 1.5, 0]); if (e) { BR.fx = e[0]; BR.fy = e[1] + 0.2; BR.fz = e[2]; }   // (where its chest ends up: the burst goes off THERE)
      // (its SHADOW, a row: the middle between feet + head, half the way from one to the other)
      const foot = [boneAt(model, 'FootL', 0, [0, 0, 0]), boneAt(model, 'FootR', 0, [0, 0, 0]), boneAt(model, 'Head', 0, [0, 0, 0])];
      if (foot.every(Boolean)) { BR.sh = new Float32Array(c.frames * 4);
        for (let q = 0; q < c.frames; q++) { const l = boneAt(model, 'FootL', c.row + q, [0.3, 0.1, 0]), r = boneAt(model, 'FootR', c.row + q, [-0.3, 0.1, 0]), h = boneAt(model, 'Head', c.row + q, [0.07, 2.4, 0.1]), x = (l[0] + r[0]) / 2, z = (l[2] + r[2]) / 2; BR.sh.set([(x + h[0]) / 2, (z + h[2]) / 2, (h[0] - x) / 2, (h[2] - z) / 2], q * 4); } } }
    k.twin.visible = !!model.glow;   // (no glow map = nothing to add to the glow pass: its twin is not drawn — the walkers' 65k triangles a frame saved)
    try { renderer.compile(scene, cam); } catch { /* compiled at its first draw instead */ }
  }
  const ready = (async () => {
    // (THE FIRST WAVE's files — look.js#firstFiles: four models, the burst's sprites, the roof's concrete, THIS look's skyline)
    const F = firstFiles(night), model = f => loadModel(f.slice(7, -4));
    const first = await Promise.all([model(F[0]), model(F[1]), model(F[2]), model(F[3]), picture(F[4], { srgb: false }), picture(F[5], { repeat: true }), picture(F[6])]);
    if (closed) return;
    if (first[0]) { TR = createKind(first[0], { max: NT, rough: 0.55, metal: 0.15, twist: true }); scene.add(TR.mesh, TR.twin); TR.twin.visible = false; TR.count = NT; for (let i = 0; i < NT; i++) { const c = PLAYER_RGB[i]; TR.tint(i, c[0], c[1], c[2], 1); TR.place(i, 0, -60, 0, 0, 0.001); } }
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
  // (P7 — the camera that follows: where it looks (camX, camZ), how far it may go, how far ahead of the trooper it looks, the sky band's fixed half height)
  let camX = 0, xMax = 0, zMin = 0, zMax = 0, ahead = 0, bandH = 0, snapCam = true;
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
    camD = hi; camZ = zFor(camD); camX = 0;
    cam.aspect = asp; cam.fov = CAM.fov; cam.updateProjectionMatrix();
    if (!roofCam) {
      // P7 — THE CAMERA FOLLOWS, CLOSE: the distance that draws the trooper CAM.tall pt high (never further than the whole-roof fit) …
      const ref = Math.max(h, CAM.minH), d = TROOPER_M * CT * h / (2 * tanV * (TALL * ref / 844));
      if (d < camD) camD = d;
      // … and how far it may go: the far railing never under its line, the near edge never over its own, a side railing just in the picture
      let lo2 = -40, hi2 = 40;
      for (let i = 0; i < 28; i++) { const m = (lo2 + hi2) / 2; if (ndcY(camD, m, 1.06, Zf - 0.12) >= CAM.farLine) hi2 = m; else lo2 = m; }
      zMin = hi2; lo2 = -40; hi2 = 40;
      for (let i = 0; i < 28; i++) { const m = (lo2 + hi2) / 2; if (ndcY(camD, m, LOWER_Y, Zn + 0.45) <= CAM.nearLine) lo2 = m; else hi2 = m; }
      zMax = lo2;
      if (zMin > zMax) zMin = zMax = (zMin + zMax) / 2;
      xMax = Math.max(0, HWm + CAM.sideM - tanV * asp * camD);
      ahead = -CAM.own * tanV * camD / ST;
      bandH = (1 - (CAM.farLine - 0.16)) / 2;
      camZ = Math.max(zMin, Math.min(zMax, camZ)); snapCam = true;
    }
    camPos.set(camX, camD * ST, camZ + camD * CT); camTo.set(camX, 0, camZ);
    cam.position.copy(camPos); cam.lookAt(camTo); cam.updateMatrixWorld();
    lineY = ndcY(camD, camZ, 1.06, Zf - 0.12);
    world.place(cam, tanV, asp, lineY, roofCam ? 0 : bandH);
    pxPerM = h / (2 * tanV * camD);
  }
  /** P7 — once a frame: the camera glides after (fx, fz) — the own trooper as it is DRAWN (m) — inside its limits; `snap` = at once */
  function followCam(fx, fz, dt, snap) {
    const wx = fx < -xMax ? -xMax : fx > xMax ? xMax : fx, z0 = fz - ahead, wz = z0 < zMin ? zMin : z0 > zMax ? zMax : z0;
    const k = snap || snapCam ? 1 : 1 - Math.exp(-dt * CAM.follow);
    camX += (wx - camX) * k; camZ += (wz - camZ) * k; snapCam = false;
    camPos.set(camX, camD * ST, camZ + camD * CT);
    lineY = ndcY(camD, camZ, 1.06, Zf - 0.12);
    world.place(null, tanV, w / h, lineY, bandH);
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
  // P8 — THE BRUTE's FALL: a few view-only bodies · the tick of a slot's last blast · the mouth
  const fIn = new Int16Array(BRUTE_FX.falls).fill(-1), fSr = new Int32Array(BRUTE_FX.falls), fX = new Float32Array(BRUTE_FX.falls), fZ = new Float32Array(BRUTE_FX.falls), fYaw = new Float32Array(BRUTE_FX.falls), fAt = new Float32Array(BRUTE_FX.falls), vbl = new Int32Array(NA).fill(-1000), MO = new Float32Array(6), HG = new Float32Array(3);
  // P8 — THE TURN, a slot: on (2 = at once: a jump) · since when · from which yaw · how far · the spot, followed · how far off · the glow's place (the checks')
  const wOn = new Uint8Array(NA), wAt = new Float64Array(NA), wY0 = new Float32Array(NA), wD = new Float32Array(NA), wX = new Float32Array(NA), wZ = new Float32Array(NA), wOff = new Float32Array(NA), wY = new Float32Array(NA).fill(-9), FT = new Float32Array(5), wG = new Float32Array(NA * 4);
  const tyaw = new Float32Array(NT), tlx = new Float32Array(NT), tlz = new Float32Array(NT), tmv = new Float32Array(NT), DP = [0, 0];
  // (P7 — FACING: tyaw = the BODY's yaw (the legs: where the thumb says) · tgy = the GUN's (the upper body: its aim) · tback = it runs backwards (the aim is behind the run))
  const tgy = new Float32Array(NT), tback = new Uint8Array(NT);
  // (P7 — JUICE: the shake's charge · the hurt edge · the last own hit seen · a kill's rings (where + when) · the sparks left this frame)
  let trauma = 0, hurtK = 0, hurtSeen = -1000, popN = 0, sparkLeft = 0, lowK = 0;
  const popX = new Float32Array(JUICE.pops), popZ = new Float32Array(JUICE.pops), popT = new Float32Array(JUICE.pops).fill(-9), popR = new Float32Array(JUICE.pops);
  const edgeU = { uK: { value: 0 } };
  const edge = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: edgeU, depthTest: false, depthWrite: false, transparent: true,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform float uK; varying vec2 vUv; void main() { vec2 p = (vUv - 0.5) * 2.0; float d = max(abs(p.x), abs(p.y)) * 0.7 + length(p) * 0.3; float a = smoothstep(0.74, 1.04, d); a = a * a * uK; gl_FragColor = vec4(1.0, 0.06, 0.12, a); }' }));
  edge.frustumCulled = false; edge.renderOrder = 50; edge.visible = false; scene.add(edge);
  let ovState = -1, ovSerial = 0;
  const meter = { fps: 0, low: 0, calls: 0, tris: 0, callsMax: 0, trisMax: 0, tier, mb: 0, work: 0, frames: 0, night, variant: sky.variant, sky: row.id, bg: bgHalf ? 'half' : 'full' };
  const RING = 300, fts = new Float32Array(RING), scratch = new Float32Array(RING);
  let fN = 0, fH = 0, lastMs = 0, lastMeter = 0;

  const X = sx => (sx / FP - ARENA.w / 2) / PT_PER_M, Z = sy => (sy / FP - ARENA.h / 2) / PT_PER_M, M = pt => pt / PT_PER_M, MS_ = sub => sub / FP / PT_PER_M;
  const yawTo = (dx, dz) => Math.atan2(dx, dz);

  /** P8 — THE WHOLE BODY TURNS TO THE TARGET: the barrel is read AS POSED in this frame, the body turned so that it lies on the line to the spot; `wOff` = how far off it still is */
  function bruteAim(S, now, dt, big) {
    const Kk = K[K_BRUTE];
    if (!Kk || !BR.gun) return;
    for (let i = 0; i < NA; i++) {
      if (!S.aon[i] || S.akd[i] !== K_BRUTE || S.ast[i] !== A_WIND || inst[i] < 0) { wOn[i] = 0; continue; }
      const px = X(S.apx[i]), pz = Z(S.apy[i]), n = inst[i], fresh = wOn[i] === 0, k = fresh || big ? 1 : Math.min(1, dt * BRUTE_FX.follow);
      if (fresh) { wOn[i] = big ? 2 : 1; wAt[i] = now - dt; wY0[i] = vyaw[i]; wD[i] = 0; } else if (big) wOn[i] = 2;
      wX[i] += (px - wX[i]) * k; wZ[i] += (pz - wZ[i]) * k; if (k === 1) { wX[i] = px; wZ[i] = pz; }
      const u = wOn[i] === 2 ? 1 : Math.min(1, (now - wAt[i]) / BRUTE_FX.aim), e = u * u * (3 - 2 * u);
      // (UP + DOWN too, at the BODY over the spot: the same sum in the upright plane about the shoulder — ONE line on the screen as well)
      if (Kk.model.muzzle.arm) {
        Kk.lower(n, 0); Kk.mouth(n, MO); Kk.hinge(n, HG);
        const c = Math.cos(vyaw[i]), s = Math.sin(vyaw[i]), y0 = floorY(vz[i]), fw = s * MO[3] + c * MO[5], l = Math.hypot(fw, MO[4]), D = Math.hypot(wX[i] - vx[i], wZ[i] - vz[i]), F = Math.sqrt(Math.max(0.6, D * D - BR.off * BR.off)) - HG[2];
        if (l > 0.12) { const bd = -MO[4] / l, bf = fw / l, md = HG[1] - (MO[1] - y0), mf = s * (MO[0] - vx[i]) + c * (MO[2] - vz[i]) - HG[2], v = yawGun(y0 + HG[1] - floorY(wZ[i]) - BRUTE_FX.body, F, bd, bf, md * bf - mf * bd); Kk.lower(n, e * Math.max(BRUTE_FX.down[0], Math.min(BRUTE_FX.down[1] - Math.atan2(bd, bf), v))); }
      }
      Kk.mouth(n, MO);
      const c = Math.cos(vyaw[i]), s = Math.sin(vyaw[i]), rx = MO[0] - vx[i], rz = MO[2] - vz[i], l = Math.hypot(MO[3], MO[5]);
      let bx = BR.dx, bz = BR.dz, off = BR.off;
      if (l > 0.12) { bx = (c * MO[3] - s * MO[5]) / l; bz = (s * MO[3] + c * MO[5]) / l; off = (c * rx - s * rz) * bz - (s * rx + c * rz) * bx; }
      // (it keeps the side it started on: a target straight behind never makes it swing back)
      let d = yawGun(wX[i] - vx[i], wZ[i] - vz[i], bx, bz, off) - wY0[i]; d -= Math.round((d - wD[i]) / TAU) * TAU; if (fresh) d -= Math.round(d / TAU) * TAU;
      wD[i] = d;
      vyaw[i] = wY0[i] + d * e; wOff[i] = Math.abs(d) * (1 - e);
      Kk.place(n, vx[i], floorY(vz[i]), vz[i], vyaw[i], 1);
    }
  }
  /** P8 — a brute's body goes back to the pool; `q` = which fall */
  function endFall(q) { const Kk = K[K_BRUTE], n = fIn[q]; if (Kk && n >= 0) { Kk.place(n, 0, -80, 0, 0, 0.001); Kk.charge(n, 0); Kk.lower(n, 0); free[K_BRUTE][nfree[K_BRUTE]++] = n; } fIn[q] = -1; }
  const mixSh = (p, q, w) => BR.sh[p] + (BR.sh[q] - BR.sh[p]) * w;
  /** P8 — THE BRUTE's FALL: its death clip where it stood, then it sinks away in THE GREEN BURST (≤ 1 s in all) */
  function drawFalls(now, big) {
    const Kk = K[K_BRUTE];
    if (!Kk) return;
    for (let q = 0; q < BRUTE_FX.falls; q++) {
      const n = fIn[q];
      if (n < 0) continue;
      const t = now - fAt[q], at = BRUTE_FX.fall - BRUTE_FX.sink, y = floorY(fZ[q]);
      if (big || t >= BRUTE_FX.fall || t < 0) { endFall(q); continue; }
      if (t >= at && fSr[q] !== 0) { fSr[q] = 0; if (burst) { const c = Math.cos(fYaw[q]), s = Math.sin(fYaw[q]); burst.spawn(fX[q] + c * BR.fx + s * BR.fz, y + BR.fy, fZ[q] - s * BR.fx + c * BR.fz, true, now, night ? 0.5 : 1); } }
      const k = t > at ? (t - at) / BRUTE_FX.sink : 0, L = Kk.lenOf(BR.death);
      Kk.hold(n, BR.death, t * L / at, 0.1); Kk.charge(n, -0.55 * Math.min(1, t * 3)); Kk.lower(n, Math.abs(Kk.lowered(n)) < 0.002 ? 0 : Kk.lowered(n) * Math.max(0, 1 - dt0 * 9));
      if (Kk.flash[n] > 0) Kk.flash[n] = Math.max(0, Kk.flash[n] - dt0 * 6);
      Kk.place(n, fX[q], y - 0.9 * k * k, fZ[q], fYaw[q], 1);
      if (n + 1 > top[K_BRUTE]) top[K_BRUTE] = n + 1;
      // (its shadow: from the feet out to the head as it goes down)
      const fr = Math.min(1, t / at) * (BR.sh.length / 4 - 1), f0 = Math.floor(fr) * 4, f1 = Math.min(BR.sh.length - 4, f0 + 4), w = fr - Math.floor(fr);
      const sx = mixSh(f0, f1, w), sz = mixSh(f0 + 1, f1 + 1, w), hx = mixSh(f0 + 2, f1 + 2, w), hz = mixSh(f0 + 3, f1 + 3, w), hl = Math.hypot(hx, hz), c = Math.cos(fYaw[q]), s = Math.sin(fYaw[q]), r = M(BRUTE.r) * (1.55 + 0.6 * Math.min(1, hl));
      blobs.long(nb++, fX[q] + c * sx + s * sz, y, fZ[q] - s * sx + c * sz, r, Math.max(r, hl * 1.35 + 0.45), fYaw[q] + (hl > 0.05 ? Math.atan2(hx, hz) : 0), Math.min(0.8, shadowA * (1 + 0.8 * Math.min(1, hl))) * (1 - k));
    }
  }
  /** P8 — THE CONTACT: a small dark patch under each PLANTED foot (in the marks' own draw, over the night's green pool — not one draw more) */
  function bruteFeet(S) {
    const Kk = K[K_BRUTE], dark = night ? 0.75 : 0.58;
    if (!Kk || !BR.gun || !Kk.model.muzzle.feet) return;
    for (let i = 0; i < NA; i++) {
      if (!S.aon[i] || S.akd[i] !== K_BRUTE || inst[i] < 0) continue;
      for (let q = 0; q < 2; q++) {
        Kk.foot(inst[i], q, SOLE[q], FT);
        const y = floorY(FT[2]), h = FT[1] - y, k = 1 - Math.max(0, h - 0.03) / 0.14;
        if (k > 0.02) { FT[1] = y + 0.045; FT[2] -= 0.03; FT[3] = 0.88; FT[4] = dark * Math.min(1, k); marks.pad(FT, INK); }
      }
    }
  }
  /** P8 — ONE POINT, the barrel's mouth: the charge, the aim line, the blast's bolt, its flash + its hit */
  function bruteFire(S, a, now) {
    const Kk = K[K_BRUTE], hot = night ? 0.4 : 1;   // (by night the bloom adds its own: the green stays green)
    if (!Kk || !BR.gun) return;
    for (let i = 0; i < NA; i++) {
      if (!S.aon[i] || S.akd[i] !== K_BRUTE || inst[i] < 0) continue;
      const st = S.ast[i], blast = st === A_REC && S.acd[i] === BRUTE.walk;
      if (st !== A_WIND && !blast) continue;
      const px = X(S.apx[i]), pz = Z(S.apy[i]), py = floorY(pz) + 0.06;
      if (st === A_WIND) {
        const held = S.atm[i] <= BRUTE.lock, f = (BRUTE.track + BRUTE.lock - S.atm[i] + a) / (BRUTE.track + BRUTE.lock), ch = Math.pow(f < 0 ? 0 : f > 1 ? 1 : f, BRUTE_FX.rise), fl = 1 + 0.12 * ch * Math.sin(now * 70);
        Kk.mouth(inst[i], MO);
        const mx = MO[0] + MO[3] * 0.05, my = MO[1] + MO[4] * 0.05 + ST * 0.05, mz = MO[2] + MO[5] * 0.05 + CT * 0.05, q = (BRUTE_FX.line[1] - wOff[i]) / (BRUTE_FX.line[1] - BRUTE_FX.line[0]), on = q > 1 ? 1 : q < 0 ? 0 : q;
        // (the line ends over the spot, at the height the barrel points to there: the one straight line)
        const ty = MO[1] + MO[4] * Math.hypot(wX[i] - MO[0], wZ[i] - MO[2]) / Math.max(0.2, Math.hypot(MO[3], MO[5])); wY[i] = Math.max(py, Math.min(py + 1.2, ty));
        if (on > 0) marks.beam(MO[0], MO[1], MO[2], wX[i], wY[i], wZ[i], held ? 0.085 : 0.06, RED, (held ? 0.95 : 0.5) * on, 0, 0.6, 0, ST, CT);   // (the line comes in as the barrel arrives)
        wG[i * 4] = mx; wG[i * 4 + 1] = my; wG[i * 4 + 2] = mz; wG[i * 4 + 3] = on;
        marks.glow(mx, my, mz, (0.16 + 0.42 * ch) * fl, GREEN, on * (0.25 + 0.6 * ch) * (0.4 + 0.6 * hot), 1, 0.9, CT, -ST);   // (no glow on a barrel that is not on its line yet)
        marks.glow(mx, my, mz, (0.05 + 0.15 * ch) * fl, CORE, on * (0.5 + 0.5 * ch) * hot, 0.7, 1, CT, -ST);
      } else {
        const t = (BRUTE.rec - S.atm[i] + a) / TICK_HZ;
        if (t < BRUTE_FX.flash) {
          const f = t / BRUTE_FX.flash, b = t / BRUTE_FX.bolt;
          Kk.mouth(inst[i], MO);
          if (b < 1) {
            const k = 1 - b * b, by = wY[i] > py - 0.1 && wY[i] < py + 1.3 ? wY[i] : py + BRUTE_FX.body;
            marks.beam(MO[0], MO[1], MO[2], px, by, pz, 0.62 * (0.5 + 0.5 * k), GREEN, 0.95 * k * (0.35 + 0.65 * hot), night ? 1 : 0.35, 0.75, 0, ST, CT);
            marks.beam(MO[0], MO[1], MO[2], px, by + 0.01, pz, 0.24 * (0.4 + 0.6 * k), CORE, k * hot, 0.5, 0.9, 0, ST, CT);
          }
          const mx = MO[0] + MO[3] * 0.12, my = MO[1] + MO[4] * 0.12 + ST * 0.08, mz = MO[2] + MO[5] * 0.12 + CT * 0.08;
          marks.glow(mx, my, mz, 0.4 + 0.55 * f, GREEN, 0.9 * (1 - f) * hot, 1, 0.9, CT, -ST); marks.glow(mx, my, mz, 0.26 * (1 - 0.5 * f), CORE, (1 - f) * hot, 0.6, 1, CT, -ST);
        }
        if (t < BRUTE_FX.ring) {
          const f = t / BRUTE_FX.ring, r = M(BRUTE.blastR);
          marks.circle(px, py, pz, r * (0.55 + 0.5 * f), GREEN, 0.95 * (1 - f) * (0.4 + 0.6 * hot), M_RING, 0.72 + 0.2 * f, 0, night ? 0.7 : 0.1);
          marks.circle(px, py + 0.01, pz, r * (0.9 - 0.35 * f), night ? GREEN : CORE, 0.8 * (1 - f) * (1 - f) * hot, M_DISC, 0.9, 0, 0.8);
        }
      }
    }
  }
  /** P8 — the blast's HIT: sparks thrown up from the circle, a few soft lumps, a dark-green puff */
  function blastHit(x, z, seed, now) {
    const y = floorY(z) + 0.12;
    for (let s = 0; s < 14; s++) {
      const q = Math.sin(seed * 12.9898 + s * 78.233) * 43758.5453, r1 = q - Math.floor(q), r2 = q * 1.7 - Math.floor(q * 1.7), an = (s + r1) * 0.449, sp = 1.6 + 2.6 * r2;
      if (s < 10) burst.emit(x, y, z, Math.cos(an) * sp, 2.4 + 2.6 * r1, Math.sin(an) * sp, 0.3 + 0.25 * r2, 0.26, 1, 0.7, 1.0, 0.75, now);
      else burst.emit(x + Math.cos(an) * 0.25, y, z + Math.sin(an) * 0.25, Math.cos(an) * 0.7, 0.7, Math.sin(an) * 0.7, 0.55, 1.1, s < 12 ? 0 : 3, s < 12 ? 0.12 : 0.08, s < 12 ? 0.55 : 0.26, s < 12 ? 0.22 : 0.14, now);
    }
    if (night) burst.emit(x, y + 0.2, z, 0, 0.3, 0, 0.18, 1.5, 0, 0.14, 0.42, 0.2, now); else burst.emit(x, y + 0.2, z, 0, 0.3, 0, 0.2, 2.2, 0, 0.6, 1.0, 0.7, now);
  }

  function placeAliens(S, a, now, dt, big) {
    for (let k = 0; k < 3; k++) top[k] = 0;
    dt0 = dt;
    let boss = -1;
    for (let i = 0; i < NA; i++) {
      const on = S.aon[i], sr = on ? S.asr[i] : 0;
      if (vsr[i] !== sr) {
        // (the slot changed hands: what stood there is gone — its burst where it was last drawn; its instance goes back)
        if (vsr[i] !== 0) {
          const kd = vkd[i];
          // (P8 — THE BRUTE FALLS: its instance goes to a view-only body, the burst at its end. No room / a jump: the burst at once)
          let fall = -1;
          if (kd === K_BRUTE && !big && K[kd] && BR.death >= 0 && inst[i] >= 0) for (let q = 0; q < BRUTE_FX.falls && fall < 0; q++) if (fIn[q] < 0) fall = q;
          if (fall >= 0) { fIn[fall] = inst[i]; fSr[fall] = vsr[i]; fX[fall] = vx[i]; fZ[fall] = vz[i]; fYaw[fall] = vyaw[i]; fAt[fall] = now; inst[i] = -1; }
          if (fall < 0 && burst && !big && kd <= K_OVERLORD) burst.spawn(vx[i], floorY(vz[i]) + (kd === K_BRUTE ? 0.7 : kd === K_OVERLORD ? 1.6 : 0.35), vz[i], kd >= K_BRUTE, now);
          // (P7 — a kill's RING: a quick white ring where it stood, growing out — a kill reads at a glance)
          if (juice && !big) { popX[popN] = vx[i]; popZ[popN] = vz[i]; popT[popN] = now; popR[popN] = M(KRAD[kd]); popN = (popN + 1) % JUICE.pops; }
          if (kd < 3 && inst[i] >= 0) { if (K[kd]) { K[kd].place(inst[i], 0, -80, 0, 0, 0.001); if (kd === K_BRUTE) K[kd].lower(inst[i], 0); } free[kd][nfree[kd]++] = inst[i]; }
          inst[i] = -1;
        }
        vsr[i] = sr; vst[i] = -1;
        if (on) { vkd[i] = S.akd[i]; vhp[i] = S.ahp[i]; const kd = S.akd[i]; 
          // (P8 — a death the picture's world had only GUESSED (a rollback): the one that stands again gets its own body back)
          if (kd === K_BRUTE) for (let q = 0; q < BRUTE_FX.falls; q++) if (fIn[q] >= 0 && fSr[q] === sr) endFall(q);
          if (kd < 3 && nfree[kd] > 0) inst[i] = free[kd][--nfree[kd]];
          vbl[i] = -1000;  ease.drop(NT + i); eas[i] = sr; }
      }
      if (!on) continue;
      const kd = S.akd[i], st = S.ast[i], from = pas[i] === sr;
      const x = X((from ? pax[i] + (S.ax[i] - pax[i]) * a : S.ax[i]) + ease.ox[NT + i]), z = Z((from ? pay[i] + (S.ay[i] - pay[i]) * a : S.ay[i]) + ease.oy[NT + i]);
      // (it faces where it goes; standing, its trooper — turning at most so fast)
      let want = vyaw[i];
      if (S.avx[i] || S.avy[i]) want = yawTo(S.avx[i], S.avy[i]);
      else if (kd === K_BRUTE && (st === A_WIND || (st === A_REC && S.acd[i] === BRUTE.walk && S.atm[i] > BRUTE.rec - BRUTE_FX.kick))) want = vst[i] < 0 ? yawGun(X(S.apx[i]) - x, Z(S.apy[i]) - z, BR.dx, BR.dz, BR.off) : vyaw[i];   // (P8: `bruteAim` turns it; the kick holds it)
      else if ((st === A_WIND || st === A_DASH) && kd === K_SWARMER) want = yawTo(S.apx[i], S.apy[i]);
      else if (S.atg[i] >= 0) want = yawTo(S.tx[S.atg[i]] - S.ax[i], S.ty[S.atg[i]] - S.ay[i]);
      let dy = want - vyaw[i]; dy -= Math.round(dy / TAU) * TAU;
      const tk = kd !== K_BRUTE ? 12 : BRUTE_FX.turn;   // (P8 — THE BRUTE turns heavily)
      vyaw[i] = vst[i] < 0 ? want : vyaw[i] + dy * Math.min(1, dt * tk);
      vx[i] = x; vz[i] = z;
      const hit = S.ahp[i] < vhp[i]; vhp[i] = S.ahp[i];
      const fy = floorY(z);
      // (P7 — a hit's SPARKS: two quick sprites off the body, a few a frame at most — and THE BRUTE's blast going off shakes the picture)
      if (hit && juice && burst && sparkLeft > 0 && !big) {
        sparkLeft--;
        const q = Math.sin(i * 12.9898 + frameNo * 78.233) * 43758.5453, r1 = q - Math.floor(q), r2 = q * 1.7 - Math.floor(q * 1.7), hy = fy + (kd === K_BRUTE ? 1.3 : kd === K_OVERLORD ? 2.4 : kd === K_SWARMER ? 0.45 : 0.9);
        burst.emit(x, hy, z, (r1 - 0.5) * 3.4, 1.4 + r2 * 1.6, (r2 - 0.5) * 3.4, 0.2, 0.2, 1, 0.75, 1.0, 0.8, now);
        burst.emit(x, hy, z, (r2 - 0.5) * 2.2, 0.6, (r1 - 0.5) * 2.2, 0.12, 0.34, 0, 0.8, 1.0, 0.85, now);
      }
      if (kd === K_BRUTE && vst[i] === A_WIND && st === A_REC && !big && S.tick - vbl[i] > BRUTE.lock) {   // (a re-run of the same ticks never fires it again)
        vbl[i] = S.tick;
        if (juice) trauma += JUICE.brute;
        if (burst) blastHit(X(S.apx[i]), Z(S.apy[i]), i + S.tick, now);
      }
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
        // P8 — THE BRUTE: every clip from the STATE (a refresh lands on the same frame, a re-run never starts one over)
        const ag = (BRUTE.rec - S.atm[i] + a) / TICK_HZ, shot = st === A_REC && S.acd[i] === BRUTE.walk;   // (its cooldown is full only after a blast: a stomp's rest is not one)
        let ch = 0;
        if (st === A_WIND) {
          const f = (BRUTE.track + BRUTE.lock - S.atm[i] + a) / (BRUTE.track + BRUTE.lock), k = f < 0 ? 0 : f > 1 ? 1 : f;
          Kk.hold(n, BR.aim, k * Kk.lenOf(BR.aim), big ? 0 : 0.2); ch = Math.pow(k, BRUTE_FX.rise) * (1 + 0.1 * k * Math.sin(now * 70));
        } else if (shot && ag < Kk.lenOf(BR.fire)) { Kk.hold(n, BR.fire, ag, big ? 0 : 0.04); ch = 2 * Math.exp(-ag * BRUTE_FX.die); }
        else if (sp > 0.05) { Kk.play(n, BR.walk, 0.22); Kk.rate[n] = rateFor(Kk.list[BR.walk], sp); }
        else { Kk.play(n, BR.idle, 0.22); Kk.rate[n] = BR.idle === BR.walk ? 0.3 : 1; }
        Kk.charge(n, ch); if (st !== A_WIND && Kk.lowered(n) !== 0) { const l = big ? 0 : Kk.lowered(n) * Math.max(0, 1 - dt * (shot ? 40 : 6)); Kk.lower(n, Math.abs(l) < 0.002 ? 0 : l); }   // (the blast lets the pitch go AT ONCE: the barrel jumps up)
        if (st === A_WIND2) { const f = 1 - (S.atm[i] - a) / BRUTE.stompWind; y += BRUTE_FX.hop * (f < 0.62 ? Math.sin(f * 2.5335) : Math.max(0, Math.cos((f - 0.62) * 4.1337))); }   // (THE STOMP: the whole of it hops and drops)
      }
      Kk.place(n, x, y, z, vyaw[i], sc, pitch, squash);
      blobs.put(nb++, x, z, M(KRAD[kd]) * 1.5, 0, 0, 0, st === A_DROP ? 0.2 : shadowA);
      vst[i] = st;
    }
    drawFalls(now, big);
    for (let k = 0; k < 3; k++) if (K[k]) K[k].count = top[k];
    // THE OVERLORD (not rigged: its float, landing, slam + cast are code — bosses.js)
    if (OV) {
      OV.root.visible = boss >= 0;
      if (boss >= 0) {
        const st = S.ast[boss], sr = S.asr[boss];
        OV.at(vx[boss], vz[boss], vyaw[boss]);
        if (sr !== ovSerial) { ovSerial = sr; ovState = -1; }
        if (st !== ovState) {
          // (P7 — its landing + its SLAM going off shake the picture)
          if (juice && !big && ovState === A_DROP) trauma += JUICE.land; else if (juice && !big && ovState === A_WIND && st !== A_WIND) trauma += JUICE.slam;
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
  let nb = 0, shadowA = 0.45, dt0 = 0.016;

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
    /** a trooper's pose as it is drawn (the checks' — it allocates: never in a frame): the body's yaw, the gun's, the upper body's twist, running backwards, its clip */
    pose: i => ({ body: tyaw[i], gun: tgy[i], back: tback[i], twist: TR && TR.twist ? TR.twist[i] : 0, clip: TR ? Object.keys(TR.ids).find(k => TR.ids[k] === TR.cur[i]) : '' }),
    /** P8 — a brute as it is drawn (the checks' — it allocates: never in a frame); `miss` = how far the barrel's line passes the spot (m, on the ground) */
    brute(S, i) {
      const Kk = K[K_BRUTE], n = inst[i];
      if (!Kk || n < 0) return null;
      const o = new Float32Array(6); if (BR.gun) Kk.mouth(n, o);
      const px = X(S.apx[i]), pz = Z(S.apy[i]), l = Math.hypot(o[3], o[5]) || 1, scr = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; };
      return { st: S.ast[i], atm: S.atm[i], mouth: [...o.slice(0, 3)], dir: [...o.slice(3)], miss: ((px - o[0]) * o[5] - (pz - o[2]) * o[3]) / l, clip: Object.keys(Kk.ids).find(k => Kk.ids[k] === Kk.cur[n]), at: [vx[i], vz[i]], screen: scr(vx[i], floorY(vz[i]) + 1.2, vz[i]), mouthAt: scr(o[0], o[1], o[2]), tipAt: scr(o[0] + o[3] * 0.4, o[1] + o[4] * 0.4, o[2] + o[5] * 0.4), spot: [px, pz], spotAt: scr(wX[i], wY[i], wZ[i]), pitch: Math.asin(o[4] / Math.hypot(o[3], o[4], o[5])) * 57.2958, inside: Math.hypot(wX[i] - px, wZ[i] - pz + (wY[i] - floorY(pz)) * -CT / ST) / M(BRUTE.blastR), line: [wX[i], wZ[i]], on: wG[i * 4 + 3], glow: [...wG.slice(i * 4, i * 4 + 3)], glowAt: scr(wG[i * 4], wG[i * 4 + 1], wG[i * 4 + 2]), off0: Math.abs(wD[i]) * 57.2958, charge: Kk.mesh.geometry.attributes.aTint.array[n * 4] };
    },
    /** P8 — turn a body (the checks' only) */
    face(i, yaw) { vyaw[i] = yaw; },
    falls: () => { const v = new THREE.Vector3(); return [...fIn].map((n, q) => (n < 0 ? null : (v.set(fX[q], floorY(fZ[q]) + 0.8, fZ[q]).project(cam), { n, t: lastDraw / 1000 - fAt[q], at: [fX[q], fZ[q]], screen: [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h] }))); },
    /** the camera as it is (the checks': how it follows) */
    camera: () => ({ x: camX, z: camZ, d: camD, xMax, zMin, zMax, roof: roofCam, tall: TROOPER_M * CT * pxPerM, trauma, edge: edgeU.uK.value }),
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
            if (!BR.gun) marks.line(x, z, px, pz, y + 0.02, 0.07, RED, held ? 0.95 : 0.5, 0);   // (P8: the line, the charge + the blast start in the barrel's mouth — `bruteFire`)
            marks.circle(px, floorY(pz) + 0.04, pz, M(BRUTE.blastR), RED, held ? 0.95 : 0.55, M_RING, 0.86, 0, 0);
            if (held) marks.circle(px, floorY(pz) + 0.035, pz, M(BRUTE.blastR), RED, 0.2 + 0.32 * ch, M_DISC, 0.04, 0, 0);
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
        tmv[i] = big ? 0 : tmv[i] + (spd - tmv[i]) * Math.min(1, dt * (faceAim ? 14 : 30)); tlx[i] = x; tlz[i] = z;
        const tg = S.tat[i], aiming = st === UP && tg >= 0 && S.aon[tg] === 1;
        const aimYaw = aiming ? yawTo(S.ax[tg] / FP / PT_PER_M - (x + ARENA.w / 2 / PT_PER_M), S.ay[tg] / FP / PT_PER_M - (z + ARENA.h / 2 / PT_PER_M)) : 0;
        let want = tyaw[i], go = false, twist = 0;
        if (faceAim) {
          // (`?face=aim` — P6's way: the whole body turns to its target while it fires, else the way it walks)
          if (aiming) want = aimYaw; else if (tmv[i] > 0.4) want = yawTo(mvx, mvz);
          let dyaw = want - tyaw[i]; dyaw -= Math.round(dyaw / TAU) * TAU;
          tyaw[i] = big ? want : tyaw[i] + dyaw * Math.min(1, dt * 16); tgy[i] = tyaw[i];
        } else {
          // P7 — FACING: the body + the legs face THE THUMB at once (the own trooper's = the thumb NOW; another's = the world's own move,
          // one of the 64); only the upper body + the gun swing to the aim. The aim behind the run = it runs BACKWARDS (never an owl).
          let gx = 0, gz = 0;
          if (st === UP) {
            if (self && o.thumb) { go = o.mvx !== 0 || o.mvy !== 0; gx = o.mvx; gz = o.mvy; }
            else if (S.tmv[i] < MOVES) { const d = (S.tmv[i] / MAGS) | 0; go = true; gx = MVX[d]; gz = MVY[d]; }
            else go = !self && tmv[i] > 0.6;
            if (go && gx === 0 && gz === 0) { gx = mvx; gz = mvz; }
          }
          if (go) {
            const moveYaw = yawTo(gx, gz);
            let rel = aiming ? aimYaw - moveYaw : 0; rel -= Math.round(rel / TAU) * TAU;
            tback[i] = aiming && Math.abs(rel) > (tback[i] ? 1.45 : 1.95) ? 1 : 0;   // (≈ 83° back in · 112° out: it never flickers on the line)
            want = tback[i] ? moveYaw + Math.PI : moveYaw;
          } else { tback[i] = 0; if (aiming) want = aimYaw; }
          let dyaw = want - tyaw[i]; dyaw -= Math.round(dyaw / TAU) * TAU;
          tyaw[i] = big ? want : tyaw[i] + dyaw * Math.min(1, dt * (go ? 40 : 16));
          const gw = aiming ? aimYaw : tyaw[i];
          let dg = gw - tgy[i]; dg -= Math.round(dg / TAU) * TAU;
          tgy[i] = big ? gw : tgy[i] + dg * Math.min(1, dt * 20);
          twist = tgy[i] - tyaw[i]; twist -= Math.round(twist / TAU) * TAU;
          if (twist > 2.2) twist = 2.2; else if (twist < -2.2) twist = -2.2;
          if (st !== UP) twist = 0;
        }
        if (TR) {
          if (TR.twist) TR.twist[i] = twist;
          if (st === DOWNED) {
            if (S.trv[i] > 0) TR.hold(i, TR.ids.revive, S.trv[i] / TROOPER.revive * TR.lenOf(TR.ids.revive));
            else if (big) TR.play(i, TR.ids.downed, 0, 9); else TR.play(i, TR.ids.downed, 0.1);
          } else if (!faceAim) {
            // (THE RUN STARTS + STOPS WITH THE THUMB — the clip at once, its speed the speed it really moves: no foot slide)
            if (go) { const clip = tback[i] ? TR.ids.runBack : aiming ? TR.ids.runShoot : TR.ids.run; TR.play(i, clip, 0.08); TR.rate[i] = rateFor(TR.list[clip], Math.max(tmv[i], 1.1)); }
            else { TR.play(i, TR.ids.idle, 0.12); TR.rate[i] = 1; }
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
        // THE FLASHLIGHT (the blackout): its cone where its gun points
        world.torch(i, x, z, Math.sin(tgy[i]), Math.cos(tgy[i]), st === UP ? 1 : 0.25);
        // (P7 — the own trooper is HIT: the picture shakes, the screen's edge flashes red; low on health it stays, pulsing)
        if (self && juice) {
          if (S.tht[i] > hurtSeen) { if (!big && S.tick - S.tht[i] <= 2) { trauma += JUICE.hurt; hurtK = 1; } hurtSeen = S.tht[i]; } else if (S.tht[i] < hurtSeen - 40) hurtSeen = S.tht[i];
          lowK = st === UP && S.tmhp[i] > 0 && S.thp[i] < S.tmhp[i] * JUICE.low ? 1 : 0;
        }
        // its shots: the laser's beam / the minigun's tracer (+ a split beam), the shotgun's cone, the railgun's muzzle flash
        if (st === UP && S.tick - S.tft[i] <= 2 && S.tgun[i] >= 0) {
          const kind = GUNS[S.tgun[i]].shot, ex = X(S.tex[i]), ez = Z(S.tey[i]), gy = fy + 1.12;
          if (kind === 0 || kind === 2) {
            marks.line(x, z, ex, ez, gy, kind ? 0.05 : 0.11, c, 0.9, 0.8);
            if (S.d.tsx[i] || S.d.tsy[i]) marks.line(x, z, X(S.d.tsx[i]), Z(S.d.tsy[i]), gy, 0.09, c, 0.9, 0.8);
          } else if (kind === 3) { const sp = GUNS[3].fan / 1000, dx = ex - x, dz = ez - z; marks.put(x + dx / 2, gy, z + dz / 2, dx, dz, -dz * sp * 2, dx * sp * 2, c, 0.35, M_FAN, 0, 0, 0.7); }
          else marks.circle(x + Math.sin(tgy[i]) * 0.5, gy, z + Math.cos(tgy[i]) * 0.5, 0.22, WHITE, 0.95, M_DISC, 0.5, 0, 1);
          // (P7 — THE MUZZLE FLASH, every gun, on the tick it fires: a white-hot disc + a ring in the player's colour at the barrel)
          if (juice && S.tick - S.tft[i] <= 1) { const mx = x + Math.sin(tgy[i]) * 0.62, mz = z + Math.cos(tgy[i]) * 0.62; marks.circle(mx, gy, mz, kind === 1 || kind === 3 ? 0.17 : 0.1, WHITE, 0.95, M_DISC, 0.4, 0, 1); marks.circle(mx, gy, mz, kind === 1 || kind === 3 ? 0.27 : 0.16, c, 0.6, M_DISC, 0.15, 0, 1); }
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
      sparkLeft = JUICE.sparks;
      placeAliens(S, a, now, dt, big);
      // (P7 — a kill's rings: white, growing out + fading over a fifth of a second)
      if (juice) for (let q = 0; q < JUICE.pops; q++) { const f = (now - popT[q]) / JUICE.popS; if (f >= 0 && f < 1) marks.circle(popX[q], floorY(popZ[q]) + 0.06, popZ[q], popR[q] * (1.1 + 2.2 * f), WHITE, 0.8 * (1 - f) * (1 - f), M_RING, 0.84, 0, 0.8); }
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
      if (TR) TR.update(dt);
      for (let k = 0; k < 3; k++) if (K[k]) K[k].update(dt);
      bruteAim(S, now, dt, big); bruteFeet(S); bruteFire(S, a, now);   // (its turn + its marks need this frame's poses)
      marks.end(); blobs.count = nb; blobs.flush();

      // P7 — THE CAMERA FOLLOWS the own trooper as it is DRAWN (a watcher / a trooper that is out: the middle of those still in the run)
      if (!roofCam) {
        let fx = 0, fz = 0, fn = 0;
        if (mine && S.tst[me] !== OUT) { fx = X(own.x); fz = Z(own.y); fn = 1; }
        else for (let i = 0; i < S.n; i++) if (S.tst[i] !== OUT) { fx += tlx[i]; fz += tlz[i]; fn++; }
        if (fn > 0) followCam(fx / fn, fz / fn, dt, big);
        cam.position.copy(camPos); cam.updateMatrixWorld();
      }
      // THE WORLD's moments from the state; the cast's lights follow it (the blackout dims them — the aliens' glow is what is left)
      world.frame(S, now, dt, big, cam);
      const L = world.light;
      hemi.intensity = L.hemi; sun.intensity = L.sun; fill.intensity = L.fill;
      for (let k = 0; k < 3; k++) if (K[k] && K[k].mesh.material.emissiveMap) K[k].mesh.material.emissiveIntensity = emis[k] * (night ? 1.3 : 0.6) * L.glow;
      if (K[K_BRUTE]) K[K_BRUTE].lit(L.hemi / row.hemi.k);   // (THE BLACKOUT takes its sheen + its edge light too)
      if (OV && OV.mode !== 'cast') OV.U.glow.emissiveIntensity = (night ? 2.6 : 1.2) * (0.6 + 0.4 * L.glow);
      // the hit's short screen shake (never with reduced motion) — the crash's (the world's) + P7's own: a hit on you, a brute's blast, the overlord's slam + landing
      if (trauma > 1) trauma = 1;
      const tq = trauma * trauma, shX = world.shake.x + (tq > 0.0004 ? Math.sin(now * 83) * JUICE.shakeX * tq : 0), shY = world.shake.y + (tq > 0.0004 ? Math.cos(now * 97) * JUICE.shakeY * tq : 0);
      trauma = big ? 0 : Math.max(0, trauma - dt * JUICE.die);
      if (!reduce && (shX || shY)) { cam.position.set(camPos.x + shX, camPos.y + shY * CT, camPos.z - shY * ST); } else cam.position.copy(camPos);
      cam.updateMatrixWorld();
      // (P7 — THE HURT EDGE: the screen's edge flashes red on a hit and stays, pulsing, while the own trooper is low — one quad, drawn only then)
      hurtK = big ? 0 : Math.max(0, hurtK - dt * 2.6);
      edgeU.uK.value = juice ? Math.min(1, hurtK * JUICE.edge + lowK * (0.3 + 0.15 * pulse)) : 0; edge.visible = edgeU.uK.value > 0.004;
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
      marks.dispose(); bloom.dispose(); bgT.dispose(); world.dispose(); edge.geometry.dispose(); edge.material.dispose(); renderer.dispose();
      try { renderer.forceContextLoss(); } catch { /* the context is gone already */ }   // (the GPU's memory back at once, not at a collection)
    },
  };
  return V;
}
