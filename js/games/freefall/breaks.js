// FREEFALL — THE BREAKTHROUGHS (F3B — docs/freefall.md "THE … breaks.js#1
import * as THREE from 'three';
import { HIT_TICKS, CRACK, BURST_V, BURST_F, FRACT_V, GLASS_F, FRAME_V, FRAME_F, DECK_V, DECK_F, WATER_V, WATER_F, SEABED_V, SEABED_F, CHUNK_F, ROCK_V, ROCK_F, RSHADOW_V, RSHADOW_F, RAYS_V, RAYS_F } from './break-fx.js';

/** the three breakthroughs' floors (tuning.js#AREAS' starts: THE OFFICES · UNDER THE HARBOR · THE BOTTOM) */
export const BREAK_FLOORS = Object.freeze({ skylight: 40, splash: 120, bottom: 200, magma: 250 });   // (MAGMA B: + THE CRUST over THE MAGMA CORE)
/** the sprites' FIXED pool · how much of a burst each tier sheds (tier 0 · 1 · 2) */
export const BURSTS = 176, BURST_K = Object.freeze([0.45, 0.7, 1]);
// F5B — THE PLUNGE's CROWN: its … breaks.js#35
/** … and its ring of foam (seven large puffs — by night they ADD: the near-white cloud of the plunge) */
export const FOAM_RING = Object.freeze({ day: Object.freeze([0.26, 0.5, 0.62]), night: Object.freeze([0.1, 0.28, 0.34]) });
export const CROWN = Object.freeze({ day: Object.freeze([0.34, 0.62, 0.74]), night: Object.freeze([0.16, 0.4, 0.48]) });   // (night: they ADD + bloom — held well under white)
// the skylight: its glass's half size (the ring is 1 wide: it … breaks.js#2
export const SKYLIGHT = Object.freeze({ half: 1.25, up: 0.4, bar: 0.07 });
// the water: how far above floor 120 the surface lies · THE … breaks.js#3
export const WATER = Object.freeze({ up: 0.45, lineAt: 0.05, lineFor: 0.3 });   // breaks.js#40
// the seabed: how far under floor 200's top it lies in SOLO … breaks.js#4
export const SEABED = Object.freeze({ down: 0.26, half: 3.3, mouth: 1.14 }); // breaks#5
// a break is only PLAYED when its moment is fresh: an event … breaks.js#6
const STALE = 90;

// the pieces a square pane breaks into: triangles laid out … breaks.js#7
export function fractureGeo(half, ix, iz, sectors, rings, seed, throwK = 1, up = 0.2, spinK = 1) {
  let s = seed >>> 0;
  const rnd = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  const ang = [];
  for (let j = 0; j < sectors; j++) ang.push((j + 0.5 + (rnd() - 0.5) * 0.5) * 2 * Math.PI / sectors);
  // (the four corners' own directions replace the rays nearest them)
  for (const [cx, cz] of [[half, half], [half, -half], [-half, -half], [-half, half]]) {
    const a = (Math.atan2(cx - ix, cz - iz) + 2 * Math.PI) % (2 * Math.PI);
    let best = 0, bd = 9;
    for (let j = 0; j < sectors; j++) { let d = Math.abs(ang[j] - a); if (d > Math.PI) d = 2 * Math.PI - d; if (d < bd) { bd = d; best = j; } }
    ang[best] = a;
  }
  ang.sort((a, b) => a - b);
  const edge = a => { const dx = Math.sin(a), dz = Math.cos(a), tx = Math.abs(dx) < 1e-9 ? 1e9 : ((dx > 0 ? half : -half) - ix) / dx, tz = Math.abs(dz) < 1e-9 ? 1e9 : ((dz > 0 ? half : -half) - iz) / dz; return Math.min(tx, tz); };
  const P = [];   // P[j][r] = [x, z]
  for (let j = 0; j < sectors; j++) {
    const row = [], rho = edge(ang[j]);
    for (let r = 0; r < rings.length; r++) {
      const last = r === rings.length - 1, f = last ? 1 : rings[r] * (0.8 + 0.4 * rnd()), a = ang[j] + (last ? 0 : (rnd() - 0.5) * 0.16);
      const rr = last ? rho : Math.min(edge(a), rho) * f;
      row.push([ix + Math.sin(a) * rr, iz + Math.cos(a) * rr]);
    }
    P.push(row);
  }
  const tris = [];
  for (let j = 0; j < sectors; j++) {
    const k = (j + 1) % sectors;
    tris.push([[ix, iz], P[j][0], P[k][0]]);
    for (let r = 0; r + 1 < rings.length; r++) {
      if ((j + r) & 1) { tris.push([P[j][r], P[j][r + 1], P[k][r + 1]]); tris.push([P[j][r], P[k][r + 1], P[k][r]]); }
      else { tris.push([P[j][r], P[j][r + 1], P[k][r]]); tris.push([P[j][r + 1], P[k][r + 1], P[k][r]]); }
    }
  }
  const n = tris.length, g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3));
  g.setAttribute('aB', new THREE.Float32BufferAttribute([1, 0, 0, 0, 1, 0, 0, 0, 1], 3));
  const a0 = new Float32Array(n * 3), a1 = new Float32Array(n * 3), a2 = new Float32Array(n * 3), aV = new Float32Array(n * 3), aR = new Float32Array(n * 4), aD = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const [A, B, C] = tris[i], cx = (A[0] + B[0] + C[0]) / 3, cz = (A[1] + B[1] + C[1]) / 3, dx = cx - ix, dz = cz - iz, d = Math.hypot(dx, dz) || 1e-3;
    a0.set([A[0], 0, A[1]], i * 3); a1.set([B[0], 0, B[1]], i * 3); a2.set([C[0], 0, C[1]], i * 3);
    // its throw: out from the impact … breaks.js#41
    const out = (0.5 + 1.4 * rnd()) / (0.6 + d) * throwK;
    aV.set([dx / d * out + (rnd() - 0.5) * 0.5 * throwK, up + rnd() * 1.1 * throwK - d * 0.25 * throwK, dz / d * out + (rnd() - 0.5) * 0.5 * throwK], i * 3);
    aR.set([rnd() - 0.5, (rnd() - 0.5) * 0.5, rnd() - 0.5, (rnd() < 0.5 ? -1 : 1) * (3 + rnd() * 8) * spinK], i * 4);
    aD.set([d / CRACK + rnd() * 0.03, rnd()], i * 2);
  }
  const put = (name, arr, size) => g.setAttribute(name, new THREE.InstancedBufferAttribute(arr, size));
  put('aP0', a0, 3); put('aP1', a1, 3); put('aP2', a2, 3); put('aV', aV, 3); put('aR', aR, 4); put('aD', aD, 2);
  g.instanceCount = n;
  return g;
}

// createBreaks(X) — X = the scene's … breaks.js#36
export function createBreaks(X) {
  const { scene, twin, G, SHAPE, ROOF } = X;
  // (its own dice: where a spark … breaks.js#42
  let dice = 0x3c6ef372;
  const rnd = () => { dice ^= dice << 13; dice >>>= 0; dice ^= dice >>> 17; dice ^= dice << 5; dice >>>= 0; return dice / 4294967296; };
  const meshes = [];
  const add = (mesh, order, mat) => { mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = order; scene.add(mesh); twin(mesh, mat); meshes.push(mesh); return mesh; };
  const blend = { transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
  const derivs = { derivatives: true };
  const plane = size => { const g = new THREE.PlaneGeometry(size, size); g.rotateX(-Math.PI / 2); return g; };
  const out = new Float64Array(6);

  // ---- THE SPRITES (a fixed pool)
  const bGeo = new THREE.InstancedBufferGeometry(), q0 = new THREE.PlaneGeometry(1, 1);
  bGeo.index = q0.index; bGeo.setAttribute('position', q0.getAttribute('position'));
  const inst = (g, name, n, size) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * size), size); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, a); return a; };
  const bO = inst(bGeo, 'aO', BURSTS, 3), bV = inst(bGeo, 'aV', BURSTS, 3), bT = inst(bGeo, 'aT', BURSTS, 4), bK = inst(bGeo, 'aK', BURSTS, 4), bC = inst(bGeo, 'aC', BURSTS, 4), bM = inst(bGeo, 'aM', BURSTS, 2);
  for (let i = 0; i < BURSTS; i++) { bT.array[i * 4] = -100; bT.array[i * 4 + 1] = 1; }
  bGeo.instanceCount = BURSTS;
  const burstU = { uTime: G.uTime, uBloom: G.uBloom, uCover: G.uCover, tFx: { value: null }, uHave: { value: 0 }, uFlip: { value: 0 } };
  const burstMat = new THREE.ShaderMaterial({ vertexShader: BURST_V, fragmentShader: BURST_F, uniforms: burstU, depthWrite: false, ...blend });
  const bursts = add(new THREE.Mesh(bGeo, burstMat), 6.5, burstMat);
  let burstN = 0, burstDirty = false, burstUntil = -1, time = 0, tierK = 1, day = false, fxHave = -1;
  // one sprite into the pool: its start, its throw, its life, … breaks.js#8
  function puff(x, y, z, vx, vy, vz, life, s0, s1, cell, grav, drag, swirl, spin, r, g, b, cover) {
    const i = burstN++ % BURSTS, i3 = i * 3, i4 = i * 4;
    bO.array[i3] = x; bO.array[i3 + 1] = y; bO.array[i3 + 2] = z;
    bV.array[i3] = vx; bV.array[i3 + 1] = vy; bV.array[i3 + 2] = vz;
    bT.array[i4] = time; bT.array[i4 + 1] = life; bT.array[i4 + 2] = s0; bT.array[i4 + 3] = s1;
    bK.array[i4] = cell; bK.array[i4 + 1] = grav; bK.array[i4 + 2] = drag; bK.array[i4 + 3] = rnd();
    bC.array[i4] = r; bC.array[i4 + 1] = g; bC.array[i4 + 2] = b; bC.array[i4 + 3] = cover;
    bM.array[i * 2] = swirl; bM.array[i * 2 + 1] = spin;
    burstDirty = true;
    if (time + life > burstUntil) burstUntil = time + life;
  }
  /** how many of `n` this tier sheds (never none) */
  const share = n => { const k = Math.round(n * tierK); return k < 1 ? 1 : k; };

  // ---- THE SKYLIGHT: the deck round it (the roof's own … breaks.js#9
  const skyY = -BREAK_FLOORS.skylight * SHAPE.H + SKYLIGHT.up, H = SKYLIGHT.half;
  const breakT = { value: 1e9 };
  const deckU = { tRoof: { value: null }, tGrain: { value: null }, uHaveG: { value: 0 }, uHaveR: { value: 0 }, uFlipR: { value: 0 }, uDay: G.uDay, uBloom: G.uBloom, uNear: { value: 0 }, uHalf: { value: H + 0.07 }, uWide: { value: 2 * (H + 0.07) / (2 * ROOF.sky) }, uTime: G.uTime, uBreakT: breakT, uRoof: { value: new THREE.Vector2(ROOF.cx, ROOF.cy) } };
  const deckMat = new THREE.ShaderMaterial({ vertexShader: DECK_V, fragmentShader: DECK_F, uniforms: deckU, ...blend });
  const deckGeo = plane(9); deckGeo.translate(0, -0.05, 0);
  const deck = add(new THREE.Mesh(deckGeo, deckMat), 1.5, deckMat);
  // (the frame: four outer bars · the glazing bars — 5 each … breaks.js#10
  const boxes = [];
  const bar = 0.07, tube = 0.035;
  for (const [x, z, sx, sz] of [[0, H + bar / 2, 2 * H + 2 * bar, bar], [0, -H - bar / 2, 2 * H + 2 * bar, bar], [H + bar / 2, 0, bar, 2 * H], [-H - bar / 2, 0, bar, 2 * H]]) boxes.push([x, 0, z, sx, 0.09, sz, 0, 0, rnd()]);
  // (each glazing bar in three lengths: … breaks.js#43
  for (let k = 1; k < 6; k++) for (let j = 0; j < 3; j++) { const o = -H + k * 2 * H / 6, m = (j - 1) * 2 * H / 3, len = 2 * H / 3; boxes.push([o, 0.01, m, 0.022, 0.05, len, 1, 0, rnd()]); boxes.push([m, 0.01, o, len, 0.05, 0.022, 1, 0, rnd()]); }
  // (the tubes go round the frame … breaks.js#44
  const T = H + bar + tube, L = H + bar;
  [[-L / 2, T, L, 0], [L / 2, T, L, 0], [T, L / 2, 0, L], [T, -L / 2, 0, L], [L / 2, -T, L, 0], [-L / 2, -T, L, 0], [-T, -L / 2, 0, L], [-T, L / 2, 0, L]].forEach(([x, z, lx, lz], i) => boxes.push([x, 0.06, z, lx ? lx - 0.06 : tube, tube, lz ? lz - 0.06 : tube, 2, i, rnd()]));
  const fGeo = new THREE.InstancedBufferGeometry(), box0 = new THREE.BoxGeometry(1, 1, 1);
  fGeo.index = box0.index; fGeo.setAttribute('position', box0.getAttribute('position')); fGeo.setAttribute('normal', box0.getAttribute('normal'));
  const fP = new Float32Array(boxes.length * 3), fS = new Float32Array(boxes.length * 3), fQ = new Float32Array(boxes.length * 3);
  boxes.forEach((b, i) => { fP.set([b[0], b[1], b[2]], i * 3); fS.set([b[3], b[4], b[5]], i * 3); fQ.set([b[6], b[7], b[8]], i * 3); });
  fGeo.setAttribute('aP', new THREE.InstancedBufferAttribute(fP, 3)); fGeo.setAttribute('aS', new THREE.InstancedBufferAttribute(fS, 3)); fGeo.setAttribute('aQ', new THREE.InstancedBufferAttribute(fQ, 3));
  fGeo.instanceCount = boxes.length;
  // (THE ROOF's PLANE — night.js's own matrix, set every frame: … breaks.js#11
  const roofM = { value: X.roofM };
  const frameMat = new THREE.ShaderMaterial({ vertexShader: FRAME_V, fragmentShader: FRAME_F, uniforms: { uTime: G.uTime, uBreakT: breakT, uM: roofM, uDay: G.uDay, uBloom: G.uBloom }, ...blend });
  const frame = add(new THREE.Mesh(fGeo, frameMat), 1.6, frameMat);
  const glassU = { tPano: { value: null }, uHaveP: { value: 0 }, uFlipP: { value: 0 }, uTime: G.uTime, uBreakT: breakT, uGrav: { value: -5.2 }, uLife: { value: 1.0 }, uM: roofM, uDay: G.uDay, uBloom: G.uBloom, uCrack: { value: CRACK * 1.25 }, uHalf: { value: H }, uImpact: { value: new THREE.Vector2(0, SHAPE.RB) } };
  const glassMat = new THREE.ShaderMaterial({ vertexShader: FRACT_V, fragmentShader: GLASS_F, uniforms: glassU, extensions: derivs, side: THREE.DoubleSide, ...blend });
  deckMat.extensions = derivs;
  const glass = add(new THREE.Mesh(fractureGeo(H, 0, SHAPE.RB, 12, [0.2, 0.55, 1], 0x51f15e, 1.7), glassMat), 1.7, glassMat);

  // ---- THE WATER
  const waterY = -BREAK_FLOORS.splash * SHAPE.H + WATER.up;
  const W = X.wallU;
  // (F5A — THE WATER SURFACE: worked out in its shader — the … breaks.js#12
  const waterU = { tWall: W.tA, uHaveW: W.uHaveA, uTileW: W.uTileA, uTime: G.uTime, uDay: G.uDay, uBloom: G.uBloom, uRW: { value: SHAPE.RW }, uRP: { value: SHAPE.RI },
    uSplashT: { value: 1e9 }, uLine: { value: -2 }, uBall: { value: new THREE.Vector3() }, uImpact: { value: new THREE.Vector2(0, SHAPE.RB) }, uRO: { value: SHAPE.RO },
    tRip: { value: null }, uHaveR: { value: 0 } };   // breaks.js#45
  const waterMat = new THREE.ShaderMaterial({ vertexShader: WATER_V, fragmentShader: WATER_F, uniforms: waterU, extensions: derivs, ...blend });
  const water = add(new THREE.Mesh(plane(22), waterMat), 1.5, waterMat);
  water.position.set(0, waterY, 0);

  // ---- THE SEABED: the plane (outside … breaks.js#46
  const bedOrigin = { value: new THREE.Vector3(0, 0, 0) }, bedBreak = { value: 1e9 }, bedM = { value: new THREE.Matrix4() };
  const sandU = () => ({ tSand: { value: null }, tSandN: { value: null }, uHaveS: { value: 0 }, uFlipS: { value: 0 }, uHaveSN: { value: 0 }, uFlipSN: { value: 0 }, uTime: G.uTime, uDay: G.uDay, uBloom: G.uBloom, uImpT: bedImp, uRW: { value: SHAPE.RW }, uRimC: bedRim, uBall: waterU.uBall, uImpact: { value: new THREE.Vector2(0, SHAPE.RB) }, uHole: bedHole, uCrisp: bedCrisp, uMag: bedMag });
  const bedImp = { value: 1e9 }, bedRim = { value: new THREE.Vector3() }, bedHole = { value: 0 }, bedCrisp = { value: 0 }, bedMag = { value: 0 };   // breaks.js#47
  const bedU = { ...sandU(), uHalf: { value: SEABED.half }, uOuter: { value: 1 } };
  const bedMat = new THREE.ShaderMaterial({ vertexShader: SEABED_V, fragmentShader: SEABED_F, uniforms: bedU, ...blend });
  const bed = add(new THREE.Mesh(plane(22), bedMat), 1.5, bedMat);
  const chunkU = { ...sandU(), uBreakT: bedBreak, uGrav: { value: -3.4 }, uLife: { value: 1.5 }, uM: bedM, uCrack: { value: CRACK } };
  const chunkMat = new THREE.ShaderMaterial({ vertexShader: FRACT_V, fragmentShader: CHUNK_F, uniforms: chunkU, extensions: derivs, side: THREE.DoubleSide, ...blend });
  const chunks = add(new THREE.Mesh(fractureGeo(SEABED.half, 0, SHAPE.RB, 12, [0.15, 0.45, 1], 0x5eabed, 0.35, -0.6, 0.22), chunkMat), 1.52, chunkMat);
  // (… + FRONT_ROCKS more in front of the ball, a FINISH's only … breaks.js#13
  const FRONT_ROCKS = 5, rockN = 9 + FRONT_ROCKS, rGeo = new THREE.InstancedBufferGeometry(), ico = new THREE.IcosahedronGeometry(1, 3);
  { // breaks#14
    // lump): a finer ball pushed about by a SLOW noise of its … breaks.js#15
    const p = ico.getAttribute('position'), nn = ico.getAttribute('normal');
    const push = (x, y, z) => 0.84 + 0.17 * Math.sin(2.3 * x + 1.1 * y + 0.7) + 0.13 * Math.sin(3.1 * z - 1.9 * x + 2.0) + 0.1 * Math.sin(2.7 * y + 1.4 * z + 4.0) + 0.045 * Math.sin(6.1 * x + 5.3 * y + 4.7 * z);
    const at = (x, y, z, o, i) => { const l = Math.hypot(x, y, z) || 1, k = push(x / l, y / l, z / l); o[i] = x / l * k; o[i + 1] = y / l * k * 0.62; o[i + 2] = z / l * k; };
    const q = new Float64Array(9), e = 0.02;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      // two directions across the surface here: … breaks.js#48
      let t1x = -z, t1y = 0, t1z = x;
      if (Math.abs(y) > 0.95) { t1x = 0; t1y = -z; t1z = y; }
      const tl = Math.hypot(t1x, t1y, t1z) || 1; t1x /= tl; t1y /= tl; t1z /= tl;
      const t2x = y * t1z - z * t1y, t2y = z * t1x - x * t1z, t2z = x * t1y - y * t1x;
      at(x, y, z, q, 0); at(x + e * t1x, y + e * t1y, z + e * t1z, q, 3); at(x + e * t2x, y + e * t2y, z + e * t2z, q, 6);
      const ax = q[3] - q[0], ay = q[4] - q[1], az = q[5] - q[2], bx = q[6] - q[0], by = q[7] - q[1], bz = q[8] - q[2];
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
      if (nx * x + ny * y + nz * z < 0) { nx = -nx; ny = -ny; nz = -nz; }
      const nl = Math.hypot(nx, ny, nz) || 1;
      p.setXYZ(i, q[0], q[1], q[2]); nn.setXYZ(i, nx / nl, ny / nl, nz / nl);
    }
  }
  rGeo.setAttribute('position', ico.getAttribute('position')); rGeo.setAttribute('normal', ico.getAttribute('normal'));
  const rP = new Float32Array(rockN * 4), rS = new Float32Array(rockN * 3);
  for (let i = 0; i < rockN; i++) {
    // (round the tower's foot, behind + … breaks.js#49
    const back = rockN - FRONT_ROCKS, a = (0.2 + 0.6 * (i + 0.5 * rnd()) / back) * 2 * Math.PI + Math.PI * 0.8, r = 1.3 + rnd() * 0.65, size = 0.1 + rnd() * 0.17;
    if (i >= back) { const j = i - back, fx = (j & 1 ? 1 : -1) * (0.35 + rnd() * 0.75) + (j === 4 ? 0.2 : 0), fz = SHAPE.RB + 0.75 + j * 0.42 + rnd() * 0.2, fs = 0.09 + rnd() * 0.13; rP.set([fx, fs * 0.3, fz, fs], i * 4); rS.set([0.8 + rnd() * 0.5, 0.7 + rnd() * 0.4, rnd() * 6.2832], i * 3); continue; }
    // (… and never in THE TRENCH's MOUTH — the cleft that runs … breaks.js#16
    let x = Math.sin(a) * r;
    const z = Math.cos(a) * r;
    if (z > -SEABED.mouth && Math.abs(x) < SEABED.mouth + 0.42) x = (x < 0 ? -1 : 1) * (SEABED.mouth + 0.42 + rnd() * 0.5);
    rP.set([x, size * 0.3, z, size], i * 4); rS.set([0.8 + rnd() * 0.5, 0.7 + rnd() * 0.4, rnd() * 6.2832], i * 3);
  }
  rGeo.setAttribute('aP', new THREE.InstancedBufferAttribute(rP, 4)); rGeo.setAttribute('aS', new THREE.InstancedBufferAttribute(rS, 3));
  rGeo.instanceCount = rockN;
  const rockMat = new THREE.ShaderMaterial({ vertexShader: ROCK_V, fragmentShader: ROCK_F, uniforms: { uOrigin: bedOrigin, uTime: G.uTime, uBreakT: bedBreak, uDay: G.uDay, uBloom: G.uBloom, uRimC: bedRim }, ...blend });
  const rocks = add(new THREE.Mesh(rGeo, rockMat), 1.55, rockMat);
  // (F5A — each rock's soft SHADOW … breaks.js#50
  const shGeo = new THREE.InstancedBufferGeometry(), shQuad = plane(1);
  shGeo.index = shQuad.index; shGeo.setAttribute('position', shQuad.getAttribute('position'));
  shGeo.setAttribute('aP', rGeo.getAttribute('aP')); shGeo.setAttribute('aS', rGeo.getAttribute('aS')); shGeo.instanceCount = rockN;
  const shMat = new THREE.ShaderMaterial({ vertexShader: RSHADOW_V, fragmentShader: RSHADOW_F, uniforms: { uOrigin: bedOrigin, uTime: G.uTime, uBreakT: bedBreak, uDay: G.uDay, uBloom: G.uBloom }, depthWrite: false, transparent: true });
  const rockSh = add(new THREE.Mesh(shGeo, shMat), 1.54, shMat);
  // (F5A — THE DAY CELEBRATION's sun … breaks.js#51
  const raysU = { uTime: G.uTime, uBloom: G.uBloom, uT0: { value: -100 }, uO: { value: new THREE.Vector3() } };
  const raysMat = new THREE.ShaderMaterial({ vertexShader: RAYS_V, fragmentShader: RAYS_F, uniforms: raysU, depthWrite: false, ...blend });
  const rays = add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), raysMat), 5.5, raysMat);

  // ---- the state (numbers only): each breakthrough's stage · … breaks.js#17
  let fin = -1;
  let skSt = 0, skHit = -1, skT = 1e9;                       // THE SKYLIGHT: 0 whole · 1 breaking · 2 gone
  let spSt = 0, spHit = -1, spT = 1e9, spBub = 0, spWake = 0; // breaks.js#52
  let boSt = 0, boHit = -1, boT = 1e9, boCrack = -1, boCT = 1e9, fwAt = 1e9, fwN = 0;   // THE BOTTOM: 0 · 1 hit · 2 cracking open · 3 gone
  let bedY = 0, played = 0;
  // MAGMA B — THE CRUST (floor 250 — the seabed's OWN bed + pieces, laid again under floor 250 once THE BOTTOM is gone): 0 whole · 1 cracking
  // open · 2 gone. A VIEW only, once a run: the ball reaches floor 250, the crust cracks open under it, its pieces fall into the chamber
  let mgSt = 0, mgHit = -1, mgT = 1e9;
  const MAGMA_Y = -BREAK_FLOORS.magma * SHAPE.H - SEABED.down;
  function crustOn(on) {
    if (bedMag.value === (on ? 1 : 0)) return;
    bedMag.value = on ? 1 : 0;
    const y = on ? MAGMA_Y : bedY;
    bed.position.set(0, y, 0); bed.updateMatrix(); bed.matrixWorld.copy(bed.matrix);
    bedOrigin.value.set(0, y, 0); bedM.value.makeTranslation(0, y, 0);
    if (on) { bedHole.value = SEABED.mouth; bedImp.value = 1e9; bedBreak.value = 1e9; bedU.uOuter.value = 1; }
    setLook(day);
  }

  function reset(run) {
    const M = run.R.modes[run.mode];
    fin = M.finish == null ? -1 : M.finish;
    skSt = 0; skHit = -1; skT = 1e9; spSt = 0; spHit = -1; spT = 1e9; spBub = 0; spWake = 0;
    boSt = 0; boHit = -1; boT = 1e9; boCrack = -1; boCT = 1e9; fwAt = 1e9; fwN = 0; played = 0; mgSt = fin < 0 ? 0 : 2; mgHit = -1; mgT = 1e9; bedMag.value = 0; setLook(day); raysUntil = -1; raysU.uT0.value = -100;
    breakT.value = 1e9; waterU.uSplashT.value = 1e9; waterU.uLine.value = -2; bedImp.value = 1e9; bedBreak.value = 1e9; bedU.uOuter.value = 1;
    rGeo.instanceCount = shGeo.instanceCount = fin === BREAK_FLOORS.bottom ? rockN : rockN - FRONT_ROCKS;
    bedHole.value = fin === BREAK_FLOORS.bottom ? 0 : SEABED.mouth; // breaks#18
    bedY = -BREAK_FLOORS.bottom * SHAPE.H - (fin === BREAK_FLOORS.bottom ? 0 : SEABED.down);
    bed.position.set(0, bedY, 0); bed.updateMatrix(); bed.matrixWorld.copy(bed.matrix);
    bedOrigin.value.set(0, bedY, 0); bedM.value.makeTranslation(0, bedY, 0);
    for (let i = 0; i < BURSTS; i++) bT.array[i * 4] = -100;
    bT.needsUpdate = true; burstUntil = -1;
    out[0] = 0; out[1] = 1; out[2] = -1000; out[3] = 1; out[4] = fin === BREAK_FLOORS.bottom ? 1 : 0;
  }
  // an event of the run (engine.js) at the run's clock `tau`: … breaks.js#19
  function feed(e, tau) {
    if (e.e === 'area') {
      const fresh = tau - e.t < STALE;
      if (e.floor === BREAK_FLOORS.skylight && skSt === 0) { if (fresh) skHit = e.t + HIT_TICKS; else skSt = 2; }
      else if (e.floor === BREAK_FLOORS.splash && spSt === 0) { if (fresh) spHit = e.t + HIT_TICKS; else spSt = 2; }
      else if (e.floor === BREAK_FLOORS.bottom && boSt === 0) { if (fresh) boHit = e.t + X.FALL; else boSt = fin < 0 ? 3 : 1; }
    } else if (e.e === 'fall' && e.floor === BREAK_FLOORS.bottom + 1 && boSt < 2) { if (tau - e.t < STALE) boCrack = e.t + 3; else boSt = 3; }
    else if (e.e === 'fall' && e.floor === BREAK_FLOORS.magma && mgSt === 0 && !X.noCrust) { if (tau - e.t < STALE) mgHit = e.t + (e.od ? 2 : X.FALL); else mgSt = 2; }
  }

  // ---- the moments (each called ONCE, … breaks.js#53
  function breakSkylight() {
    skSt = 1; skT = time; breakT.value = time; played++;
    out[0] = 1; out[2] = time + 0.12;
    const y = skyY, n = X.reduce ? 6 : share(46);
    // the impact: a white burst + glints where the ball went through
    puff(0, y + 0.05, SHAPE.RB, 0, 0.2, 0, 0.2, 0.3, 1.3, 6, 0, 0, 0, 0, 0.85, 0.85, 0.85, 0);
    for (let k = 0; k < share(6); k++) puff((rnd() - 0.5) * 0.7, y + 0.1 + rnd() * 0.3, SHAPE.RB + (rnd() - 0.5) * 0.6, (rnd() - 0.5) * 1.2, 0.6 + rnd(), (rnd() - 0.5) * 1.2, 0.3 + rnd() * 0.3, 0.05, 0.26, 5, -2, 0, 0, 3, 1, 1, 1, 0);
    // a puff of glass dust
    for (let k = 0; k < share(5); k++) puff((rnd() - 0.5) * 1.2, y, SHAPE.RB * 0.5 + (rnd() - 0.5) * 1.2, (rnd() - 0.5) * 0.6, -0.4 - rnd() * 0.6, (rnd() - 0.5) * 0.6, 0.28 + rnd() * 0.14, 0.2, 0.6, 1, -0.3, 1.2, 0.05, 0.6, day ? 0.42 : 0.3, day ? 0.45 : 0.27, day ? 0.5 : 0.42, day ? 0.3 : 0.25);   // breaks.js#54
    // THE SHORT (night): the neon tubes throw a shower of sparks … breaks.js#20
    for (let k = 0; k < n; k++) {
      const side = k & 3, u = (rnd() - 0.5) * 2 * H, e = H + 0.12, x = side === 0 ? u : side === 1 ? e : side === 2 ? u : -e, z = side === 0 ? e : side === 1 ? u : side === 2 ? -e : u;
      const hot = rnd() < 0.5, v = 1.2 + rnd() * 2.6, a = rnd() * 6.2832;
      if (day) X.spark(x * 0.6, y + 0.05, z * 0.6, Math.cos(a) * v * 0.6, 0.4 + rnd() * 1.6, Math.sin(a) * v * 0.6, 0.3 + rnd() * 0.4, 0.008 + rnd() * 0.008, 0.9, 0.97, 1);
      else X.spark(x, y + 0.08, z, Math.cos(a) * v * 0.7 + x * 0.5, 1 + rnd() * 2.8, Math.sin(a) * v * 0.7 + z * 0.5, 0.35 + rnd() * 0.6, 0.009 + rnd() * 0.011, hot ? 1 : 0.6, hot ? 0.55 : 0.82, hot ? 0.16 : 1);
      if (day && k > n / 3) break;
    }
    X.sparksDirty();
    X.flashFloors(BREAK_FLOORS.skylight - 1, BREAK_FLOORS.skylight + 3, 0.9);
    X.kick(0.24, 1);
  }
  function splash(bx, bz) {
    spSt = 1; spT = time; waterU.uSplashT.value = time; played++; spBub = time + 0.16; spWake = time + 3.2;
    const y = waterY;
    // the crown: drops thrown up + … breaks.js#55
    for (let k = 0; k < (X.reduce ? 6 : share(22)); k++) { const a = rnd() * 6.2832, o = 0.5 + rnd() * 1.5, up = 1.8 + rnd() * 2.6; X.spark(bx + Math.cos(a) * 0.12, y + 0.04, bz + Math.sin(a) * 0.12, Math.cos(a) * o, up, Math.sin(a) * o * 0.8, 0.45 + rnd() * 0.45, 0.007 + rnd() * 0.007, day ? 0.5 : 0.6, day ? 0.64 : 0.54, day ? 0.68 : 0.42); } // breaks#21
    X.sparksDirty();
    for (let k = 0; k < share(6); k++) { const a = k / 6 * 6.2832 + rnd() * 0.6, o = 0.6 + rnd() * 1.1; puff(bx + Math.cos(a) * 0.24, y + 0.12, bz + Math.sin(a) * 0.15, Math.cos(a) * o, 1.6 + rnd() * 1.6, Math.sin(a) * o, 0.3 + rnd() * 0.12, 0.07, 0.24, 4, -5.5, 0, 0, 2, day ? CROWN.day[0] : CROWN.night[0], day ? CROWN.day[1] : CROWN.night[1], day ? CROWN.day[2] : CROWN.night[2], 0.3); } // breaks#22
    for (let k = 0; k < share(7); k++) { const a = k / 7 * 6.2832 + rnd() * 0.5, o = 0.7 + rnd() * 0.6; puff(bx + Math.cos(a) * 0.25, y + 0.05, bz + Math.sin(a) * 0.25, Math.cos(a) * o, 0.2 + rnd() * 0.3, Math.sin(a) * o, 0.3 + rnd() * 0.12, 0.14, 0.46, k & 1, -0.4, 1.5, 0, 0.5, day ? FOAM_RING.day[0] : FOAM_RING.night[0], day ? FOAM_RING.day[1] : FOAM_RING.night[1], day ? FOAM_RING.day[2] : FOAM_RING.night[2], 0.28); } // breaks#23
    X.kick(0.32, 0.5);
  }
  // SOLO: a place on the bed's … breaks.js#37
  let sx = 0, sz = 0, svx = 0, svz = 0;
  function shelf(k) {
    if (k % 3 === 2) { sx = (rnd() - 0.5) * 2.6; sz = -1.5 - rnd() * 0.7; svx = sx * 0.4; svz = -0.6 - rnd() * 0.5; return; }
    const side = k & 1 ? 1 : -1;
    sx = side * (SEABED.mouth + 0.5 + rnd() * 0.7); sz = -1.1 + rnd() * 2.4; svx = side * (0.5 + rnd() * 0.8); svz = (rnd() - 0.6) * 0.5;
  }
  function hitBottom(bx, bz) {
    boSt = 1; boT = time; bedImp.value = time; played++;
    const y = bedY, n = X.reduce ? 4 : share(16), solo = fin < 0;
    // the dust cloud: sand lifted off the bed, rolling out + up, … breaks.js#24
    for (let k = 0; k < n; k++) {
      const a = k / n * 6.2832 + rnd() * 0.6, o = 0.8 + rnd() * 1.1, c = 0.85 + rnd() * 0.3;
      if (solo) shelf(k); else { sx = bx + Math.cos(a) * 0.3; sz = bz + Math.sin(a) * 0.3; svx = Math.cos(a) * o; svz = Math.sin(a) * o; }
      // (F5A — SOFT: many thin veils of lifted sand in the sand's … breaks.js#25
      puff(sx, y + 0.16, sz, svx, 0.35 + rnd() * 0.7, svz, 1.5 + rnd() * 0.9, 0.3, solo ? 0.82 : 1.0, k & 1, -0.12, 2.2, 0.05, 0.4, (day ? 0.075 : 0.04) * c, (day ? 0.07 : 0.036) * c, (day ? 0.055 : 0.07) * c, day ? -0.3 : -0.42);
    }
    for (let k = 0; k < share(7); k++) {
      const a = rnd() * 6.2832, o = 0.6 + rnd() * 1.2;
      if (solo) shelf(k); else { sx = bx + Math.cos(a) * 0.2; sz = bz + Math.sin(a) * 0.2; svx = Math.cos(a) * o; svz = Math.sin(a) * o; }
      puff(sx, y + 0.08, sz, svx, 1 + rnd() * 1.4, svz, 0.7 + rnd() * 0.4, 0.1, 0.28, 4, -2.6, 1, 0, 2, day ? 0.5 : 0.36, day ? 0.47 : 0.3, day ? 0.38 : 0.5, 0.6);
    }
    // by night: GLOWING SEDIMENT drifts up out of the ring of light
    if (!day) for (let k = 0; k < share(22); k++) { const a = rnd() * 6.2832, r = 0.3 + rnd() * 1.4, cy = rnd() < 0.55; puff(bx + Math.cos(a) * r, y + 0.1, bz + Math.sin(a) * r, Math.cos(a) * 0.5, 0.25 + rnd() * 0.55, Math.sin(a) * 0.5, 2 + rnd() * 1.1, 0.07, 0.022, 2, 0.05, 1.2, 0.28, 0, cy ? 0.3 : 0.75, cy ? 0.95 : 0.4, 1, 0); }
    X.kick(0.3, 1);
    X.flashFloors(BREAK_FLOORS.bottom - 2, BREAK_FLOORS.bottom, 0.6);
    // a FINISH: the celebration comes right after — by night the … breaks.js#26
    if (fin === BREAK_FLOORS.bottom && !X.reduce) { fwAt = time + 0.9; fwN = 0; }
  }
  // one firework-style burst: glowing stars thrown out all … breaks.js#27
  function firework(x, y, z, r, g, b) {
    played++;
    // (the fresh-eyes review: its heart is … breaks.js#56
    puff(x, y, z, 0, 0, 0, 0.3, 0.16, 0.72, 5, 0, 0, 0, 1.2, r * 0.9 + 0.15, g * 0.9 + 0.15, b * 0.9 + 0.15, 0);
    puff(x, y, z, 0, 0, 0, 0.55, 0.35, 1.2, 2, 0, 0, 0, 0, r * 0.45, g * 0.45, b * 0.45, 0);
    for (let k = 0; k < share(30); k++) {
      const u = rnd() * 2 - 1, a = rnd() * 6.2832, s = Math.sqrt(1 - u * u), v = 1.9 + rnd() * 1.1;   // breaks.js#57
      puff(x, y, z, Math.cos(a) * s * v, u * v, Math.sin(a) * s * v * 0.6, 1.1 + rnd() * 0.5, 0.12, 0.035, 2, -0.9, 2.2, 0.03, 0, r * 1.15, g * 1.15, b * 1.15, 0);   // breaks.js#58
    }
    for (let k = 0; k < share(18); k++) { const a = rnd() * 6.2832, v = 1.3 + rnd() * 1.6; X.spark(x, y, z, Math.cos(a) * v, Math.sin(a) * v + 0.8, (rnd() - 0.5) * v * 0.6, 0.45 + rnd() * 0.45, 0.011 + rnd() * 0.01, r, g, b); }
    X.sparksDirty();
  }
  // F5A — THE DAY CELEBRATION's burst: … breaks.js#38
  function bubbles(x, y, z) {
    played++;
    puff(x, y, z, 0, 0, 0, 0.3, 0.14, 0.5, 5, 0, 0, 0, 1.2, 1, 1, 0.92, 0);   // breaks.js#59
    for (let k = 0; k < share(24); k++) {
      const u = rnd() * 2 - 1, a = rnd() * 6.2832, s = Math.sqrt(1 - u * u), v = 1.5 + rnd() * 1.3, big = rnd();
      puff(x, y, z, Math.cos(a) * s * v, u * v + 0.5, Math.sin(a) * s * v * 0.6, 1.3 + rnd() * 0.8, 0.035 + big * 0.05, 0.07 + big * 0.1, 3, 0.55, 2.1, 0.07, 0, 0.88, 1, 1, 0.12);
    }
    // (the shimmer: glints of sun that … breaks.js#60
    for (let k = 0; k < share(9); k++) {
      const u = rnd() * 2 - 1, a = rnd() * 6.2832, s = Math.sqrt(1 - u * u), v = 0.9 + rnd() * 1.1;
      puff(x + Math.cos(a) * s * 0.2, y + u * 0.2, z, Math.cos(a) * s * v, u * v + 0.6, Math.sin(a) * s * v * 0.5, 0.5 + rnd() * 0.6, 0.02, 0.16, 5, 0.3, 2, 0.05, 2.5, 1, 1, 0.9, 0);
    }
  }
  function crackOpen(bx, bz) {
    boSt = 2; boCT = time; bedBreak.value = time; played++;
    for (let k = 0; k < share(10); k++) { shelf(k); puff(sx, bedY + 0.12, sz, svx * 0.6, 0.3 + rnd() * 0.6, svz * 0.6, 1.1 + rnd() * 0.7, 0.3, 0.82, k & 1, -0.2, 1.8, 0.05, 0.4, day ? 0.075 : 0.04, day ? 0.07 : 0.036, day ? 0.055 : 0.07, day ? -0.3 : -0.42); }
    X.kick(0.16, 0.7);
  }

  // MAGMA B — THE CRUST cracks open under the ball (floor 250): the lava's light flares up through the net of seams, its pieces fall into the
  // chamber, EMBERS + sparks rise out of it, a camera kick (the drop into THE MAGMA CORE); the seabed-crack sound is the cues' (sounds.js)
  function crustOpen(bx, bz) {
    mgSt = 1; mgT = time; bedImp.value = time; bedBreak.value = time + 0.1; played++;
    const y = MAGMA_Y, n = X.reduce ? 6 : share(30);
    puff(bx, y + 0.2, bz, 0, 0, 0, 0.5, 0.4, 1.8, 5, 0, 0, 0, 1.2, 1, 0.55, 0.12, 0);   // (the lava's flash at the impact)
    puff(bx, y + 0.1, bz, 0, 0.3, 0, 1.2, 0.6, 2.4, 2, 0, 0, 0, 0, 0.7, 0.28, 0.04, 0);   // (… and its glow, slower)
    for (let k = 0; k < n; k++) { const a = rnd() * 6.2832, r = 0.25 + rnd() * 1.8; puff(bx + Math.cos(a) * r, y + 0.06, bz + Math.sin(a) * r, Math.cos(a) * 0.35, 0.9 + rnd() * 1.8, Math.sin(a) * 0.35, 2 + rnd() * 1.6, 0.08, 0.03, 2, 0.35, 1.1, 0.3, 0, 1, 0.5 + rnd() * 0.25, 0.1, 0); }
    X.flashFloors(BREAK_FLOORS.magma - 1, BREAK_FLOORS.magma + 1, 0.45);
    for (let k = 0; k < share(8); k++) { const a = rnd() * 6.2832; puff(bx + Math.cos(a) * 0.4, y + 0.1, bz + Math.sin(a) * 0.4, Math.cos(a) * 0.9, 0.4 + rnd() * 0.6, Math.sin(a) * 0.9, 1 + rnd() * 0.6, 0.3, 0.9, k & 1, -0.15, 1.8, 0.05, 0.4, day ? 0.06 : 0.035, day ? 0.045 : 0.025, day ? 0.04 : 0.022, day ? -0.3 : -0.42); }
    for (let k = 0; k < share(20); k++) { const a = rnd() * 6.2832, v = 1.2 + rnd() * 1.8; X.spark(bx, y + 0.1, bz, Math.cos(a) * v, 1.4 + rnd() * 1.6, Math.sin(a) * v * 0.6, 0.5 + rnd() * 0.5, 0.012 + rnd() * 0.01, 1, 0.55, 0.12); }
    X.sparksDirty();
    X.kick(0.28, 1);
  }
  /** the look turned: the colours the water + the bed mirror (MAGMA B: THE CRUST's = the lava's) */
  function setLook(d) {
    day = !!d;
    const dp = X.PAL[4];
    const b = bedMag.value ? [1, 0.42, 0.06] : X.lin(day ? dp.dayRim : dp.rim); bedRim.value.set(b[0], b[1], b[2]);
  }

  // one frame: the run, its clock … breaks.js#39
  function update(run, tau, now, sec, camY, bx, by, bz, tier) {
    time = now; tierK = BURST_K[tier];
    const pics = X.pics;
    // a run that jumped past a … breaks.js#61
    if (skSt === 0 && skHit < 0 && run.floor >= BREAK_FLOORS.skylight) skSt = 2;
    if (spSt === 0 && spHit < 0 && run.floor >= BREAK_FLOORS.splash) spSt = 2;
    if (boSt === 0 && boHit < 0 && run.floor > BREAK_FLOORS.bottom) boSt = 3;
    if (fxHave !== pics.burst.have) { fxHave = pics.burst.have; burstU.tFx.value = pics.burst.tex; burstU.uHave.value = pics.burst.have; burstU.uFlip.value = pics.burst.flip; }

    // ---- THE SKYLIGHT
    if (skSt === 0 && skHit >= 0 && tau >= skHit) breakSkylight();
    const skNear = skSt < 2 && camY < 46.5;   // breaks.js#62
    if (skSt === 1 && camY >= 46.5) skSt = 2;
    // (F4B — THE FRAME BAR: once the pane breaks nothing of the … breaks.js#28
    deck.visible = skNear && (skSt === 0 || now - skT < 0.3); frame.visible = skNear && (skSt === 0 || now - skT < 0.8); glass.visible = skNear && (skSt === 0 || now - skT < 2.2);
    if (skNear) {
      deck.matrixWorld.copy(X.roofM);
      const near = (X.roofM.elements[0] - 0.3) / 0.5; deckU.uNear.value = near <= 0 ? 0 : near >= 1 ? 1 : near;
      const r = pics.roof(), p = pics.pano();
      deckU.tRoof.value = r.tex; deckU.uHaveR.value = r.have; deckU.uFlipR.value = r.flip; deckU.tGrain.value = pics.grain.tex; deckU.uHaveG.value = pics.grain.have;
      glassU.tPano.value = p.tex; glassU.uHaveP.value = p.have; glassU.uFlipP.value = p.flip;
    }
    out[0] = skSt > 0 ? 1 : 0;
    out[1] = skSt > 0 ? 0 : 1;
    if (skSt === 2 && now - skT > 30) out[2] = -1000;
    else if (skSt === 2 && skT > 1e8) out[2] = -1000;

    // ---- THE SPLASHDOWN
    if (spSt === 0 && spHit >= 0 && tau >= spHit) splash(bx, bz);
    if (spSt === 1) {
      const k = (now - spT - WATER.lineAt) / WATER.lineFor;
      waterU.uLine.value = k <= 0 ? -2 : -1.15 + 2.4 * (k >= 1 ? 1 : k * k * (3 - 2 * k));
      if (k >= 1) spSt = 2;
      // the bubbles burst up from where it went in — once, just after
      if (spBub > 0 && now >= spBub) {
        spBub = 0;
        for (let i = 0; i < share(16); i++) { const a = rnd() * 6.2832, o = 0.2 + rnd() * 0.6; puff(bx + Math.cos(a) * 0.15, by + (rnd() - 0.3) * 0.5, bz + Math.sin(a) * 0.15, Math.cos(a) * o, 0.7 + rnd() * 1.3, Math.sin(a) * o, 1 + rnd() * 0.7, 0.035, 0.08, 3, 0.5, 0.8, 0.06, 0, 0.8, 1, 1, 0.12); }
      }
    }
    const spNear = spSt < 2 && camY > 104 && camY < 128; // breaks#29
    water.visible = spNear;
    if (spNear) { waterU.uBall.value.set(bx, by, bz); if (waterU.uHaveR.value !== pics.rip.have) { waterU.tRip.value = pics.rip.tex; waterU.uHaveR.value = pics.rip.have; } }
    // THE WAKE under the surface: by night glowing cyan PLANKTON … breaks.js#30
    if (spSt > 0 && now < spWake && !X.reduce) {
      const rate = (day ? 14 : 26) * tierK * (now < spT + 1.6 || !day ? 1 : 0);
      spWakeOwed += sec * rate;
      if (spWakeOwed >= 1) {
        spWakeOwed -= 1;
        if (day) puff(bx + (rnd() - 0.5) * 0.3, by + rnd() * 0.3, bz + (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.3, 0.5 + rnd() * 0.8, (rnd() - 0.5) * 0.3, 0.9 + rnd() * 0.6, 0.02, 0.05, 3, 0.4, 0.6, 0.05, 0, 0.85, 1, 1, 0.1);
        else puff(bx + (rnd() - 0.5) * 0.4, by + rnd() * 0.5, bz + (rnd() - 0.5) * 0.4, (rnd() - 0.5) * 0.4, 0.15 + rnd() * 0.5, (rnd() - 0.5) * 0.4, 1.3 + rnd() * 0.8, 0.05, 0.016, 2, 0.02, 1, 0.22, 0, 0.2, 1, 0.88, 0);
        if (spWakeOwed > 3) spWakeOwed = 0;
      }
    }
    // (the light shafts under the surface fade in after the plunge)
    const sh = spSt === 0 ? 0 : spT > 1e8 ? 1 : (now - spT - 0.5) / 1.5;
    out[3] = run.floor < BREAK_FLOORS.splash - 12 ? 1 : sh < 0 ? 0 : sh > 1 ? 1 : sh;

    // ---- THE BOTTOM
    if (boSt === 0 && boHit >= 0 && tau >= boHit) hitBottom(bx, bz);
    if (boSt === 1 && boCrack >= 0 && tau >= boCrack) crackOpen(bx, bz);
    if (boSt === 0 && boCrack >= 0 && tau >= boCrack + 30) boSt = 3;
    if (now >= fwAt) {
      // (the fresh-eyes review: ROUND THE BALL — over the sand, … breaks.js#31
      if (fwN === 0) { if (day) { bubbles(bx - 0.48, by + 0.42, bz - 0.25); raysU.uT0.value = now; raysU.uO.value.set(bx, bedY, bz - 0.28); raysUntil = now + 3.5; } else firework(bx - 0.48, by + 0.42, bz - 0.25, 1, 0.76, 0.22); fwN = 1; fwAt = now + 0.3; }
      else if (fwN === 1) { if (day) bubbles(bx + 0.52, by + 0.62, bz - 0.35); else firework(bx + 0.52, by + 0.62, bz - 0.35, 0.25, 0.92, 1); fwN = 2; fwAt = now + 0.34; }
      else { if (day) bubbles(bx + 0.02, by + 0.95, bz - 0.6); else firework(bx + 0.02, by + 0.95, bz - 0.6, 1, 0.84, 0.36); fwAt = 1e9; }
    }
    if (boSt === 2) {
      const k = (now - boCT - 0.2) / 0.5;
      bedU.uOuter.value = k <= 0 ? 1 : k >= 1 ? 0 : 1 - k;
      if (now - boCT > 1.7) boSt = 3;
    }
    const boNear = boSt < 3 && camY > 184 && camY < 207;
    // ---- MAGMA B — THE CRUST (floor 250)
    if (mgSt === 0 && mgHit < 0 && run.floor > BREAK_FLOORS.magma) mgSt = 2;
    const mgNear = mgSt < 2 && boSt === 3 && camY > 226 && camY < 257;
    if (mgNear !== (bedMag.value > 0)) crustOn(mgNear);
    if (mgSt === 0 && mgHit >= 0 && tau >= mgHit) crustOpen(bx, bz);
    if (mgSt === 1) { const k = (now - mgT - 0.25) / 0.5; bedU.uOuter.value = k <= 0 ? 1 : k >= 1 ? 0 : 1 - k; if (now - mgT > 1.9) mgSt = 2; }
    const bedOn = boNear || mgNear;
    bed.visible = bedOn && bedU.uOuter.value > 0.003; chunks.visible = bedOn; rocks.visible = boNear; rockSh.visible = boNear; rays.visible = boNear && now < raysUntil;
    if (bedOn) {
      const s = pics.sand, sn = pics.sandN;
      if (bedU.tSand.value !== s.tex || bedU.tSandN.value !== sn.tex) {
        bedU.tSand.value = s.tex; bedU.uHaveS.value = s.have; bedU.uFlipS.value = s.flip; bedU.tSandN.value = sn.tex; bedU.uHaveSN.value = sn.have; bedU.uFlipSN.value = sn.flip;
        chunkU.tSand.value = s.tex; chunkU.uHaveS.value = s.have; chunkU.uFlipS.value = s.flip; chunkU.tSandN.value = sn.tex; chunkU.uHaveSN.value = sn.have; chunkU.uFlipSN.value = sn.flip;
      }
      waterU.uBall.value.set(bx, by, bz);
    }

    // the sprites: drawn only while one is alive
    bursts.visible = now < burstUntil && !quiet;
    if (forced) for (let i = 0; i < meshes.length; i++) meshes[i].visible = true;
    if (burstDirty) { burstDirty = false; bO.needsUpdate = bV.needsUpdate = bT.needsUpdate = bK.needsUpdate = bC.needsUpdate = bM.needsUpdate = true; }
  }
  let spWakeOwed = 0, forced = false, raysUntil = -1, quiet = false;

  // THE WARM FRAME's share: every piece drawn once (their … breaks.js#32
  function force(on) { forced = !!on; for (let i = 0; i < meshes.length; i++) meshes[i].visible = forced; }
  reset({ R: { modes: { solo: { finish: null } } }, mode: 'solo' });
  return {
    reset, feed, update, setLook, out, meshes, force,
    // (F5A — THE SHARE CARD's staged frame of THE BOTTOM: the … breaks.js#33
    quiet(on) { quiet = !!on; },
    // F5B — THE BOTTOM's SHARE PICTURE (night.js#shot): the gold … breaks.js#34
    crisp(on) { bedCrisp.value = on ? 1 : 0; },
    /** the seabed's height (a finish: the ball comes to rest on it) */
    bedY: () => bedY,
    info: () => ({ skylight: skSt, splash: spSt, bottom: boSt, crust: mgSt, played, mouth: bedHole.value, rocks: rGeo.instanceCount, line: waterU.uLine.value, sprites: bursts.visible ? BURSTS : 0, deck: deck.visible, frame: frame.visible, glass: glass.visible, water: water.visible, bed: bed.visible || chunks.visible, pieces: [glass.geometry.instanceCount, chunks.geometry.instanceCount] }),
  };
}
