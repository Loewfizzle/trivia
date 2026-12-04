// SIDEWAYS — THE VIEW (P1, THE FEEL LAB — docs/sideways.md "THE VIEW"): three.js (0.160, the READABLE build — the page's import map), a VIEW
// only: it reads the engine's road (the ring's integers) + the drawn car the lab hands it, and decides nothing.
//   THE CAMERA   angled overhead (58° down), FIXED orientation, it follows the car and LEADS toward where the road goes (the next corner is
//                on screen at 390 pt upright); only the camera is smoothed — the car is drawn where the latest tick put it.
//   THE ROAD     an elevated deck: ONE ribbon rebuilt from the road's samples every 4 m of driving (into buffers made once) — the surface
//                (a painted texture: asphalt, lane dashes, the edge lines = the rule's edge), the side barriers + the deck's flanks, the
//                barrier tops (paint by day, NEON TUBES by night), piers down to the harbor water, a skyline of blocks around it.
//   DAY          sunlit: a real sun + its shadow map (the car, the barriers).   NIGHT   neon: the glowing barrier tubes, the car's lamps
//                + their glows + an underglow on the deck, lit windows, a half-resolution bloom (the other games' recipe: a glow layer of
//                TWINS → blurred at a quarter → added).
//   ZERO GARBAGE IN PLAY: every buffer, vector and matrix is made at the start; a frame allocates nothing.
// createView({ canvas, car }) → { size, setLook, setPaint, setCar, reset, frame, info, dispose }
import * as THREE from 'three';
import { MASK } from './course.js';
import { FP, A16, DS } from './tuning.js';

const TAU = Math.PI * 2, RAD_A = TAU / A16, STEP_M = DS / FP;
const BACK = 96, FRONT = 448, NS = BACK + FRONT, CHUNK = 8;          // the ribbon's window: 48 m behind … 224 m ahead; rebuilt every 4 m
const SHOULDER = 1.6, WALL_H = 0.95, WALL_T = 0.55, DECK_T = 2.2;     // metres: the edge line → the barrier; the barrier; the deck
const WATER_Y = -24, PIER_EVERY = 64, BLOCK_EVERY = 36, MAX_BLOCKS = 96, MAX_PIERS = 24;
const LAYER_GLOW = 1;
/** the drawn car's record (a Float64Array of DRAWN.n): where each number sits */
export const DRAWN = Object.freeze({ x: 0, y: 1, h: 2, v: 3, idx: 4, spd: 5, out: 6, t: 7, dt: 8, n: 9 });
const SKID = 320;                                                     // skid pieces kept a wheel
const PINK = 0xff3fc0, CYAN = 0x2fe9ff;

const LOOKS = {
  day: {
    bg: 0x9fd4ee, haze: 0xb9e2f2, hemiSky: 0xdff3ff, hemiGround: 0x6b7f8a, hemi: 1.5, sun: 3.0, sunColor: 0xfff1d6,
    road: 0xd9dbe2, wall: 0xc9ccd4, water: 0x2a86b8, water2: 0x7fd0e8, tops: 0xf2efe6, exposure: 1,
  },
  night: {
    bg: 0x0a0618, haze: 0x150a2e, hemiSky: 0x7a76d6, hemiGround: 0x2a1a4a, hemi: 2.1, sun: 0.9, sunColor: 0x9aa6ff,
    road: 0x8d88bd, wall: 0x5a5590, water: 0x070a1e, water2: 0x1b1040, tops: 0xffffff, exposure: 1,
  },
};

// ---- the road's painted texture (made once: asphalt + lane dashes + the two edge lines — the rule's edge)
function roadTexture(halfW) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const g = c.getContext('2d'), full = (halfW + SHOULDER) * 2, px = m => m / full * c.width;
  g.fillStyle = '#8b8d97'; g.fillRect(0, 0, c.width, c.height);
  let s = 12345;
  const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; };
  for (let i = 0; i < 5200; i++) { const v = 118 + Math.floor(rnd() * 44); g.fillStyle = `rgba(${v},${v},${v + 8},0.35)`; g.fillRect(rnd() * c.width, rnd() * c.height, 1 + rnd() * 2, 1 + rnd() * 3); }
  // the shoulders: a shade darker
  g.fillStyle = 'rgba(40,42,54,0.34)'; g.fillRect(0, 0, px(SHOULDER), c.height); g.fillRect(c.width - px(SHOULDER), 0, px(SHOULDER), c.height);
  // the edge lines (solid) + the lane dashes (4 m on, 4 m off — the texture is 8 m of road)
  g.fillStyle = '#ffffff';
  const lw = Math.max(3, px(0.34));
  g.fillRect(px(SHOULDER) - lw / 2, 0, lw, c.height); g.fillRect(c.width - px(SHOULDER) - lw / 2, 0, lw, c.height);
  g.fillStyle = 'rgba(255,255,255,0.86)';
  const dw = Math.max(2, px(0.22));
  for (const lane of [-halfW / 3, halfW / 3]) g.fillRect(c.width / 2 + px(lane) - dw / 2, 0, dw, c.height / 2);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

// ---- the bloom: the glow layer at half size → blurred at a quarter → added over the picture
const QUAD_V = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const BLUR_F = `uniform sampler2D tMap; uniform vec2 uStep; varying vec2 vUv;
void main() { vec3 c = texture2D(tMap, vUv).rgb * 0.227; c += (texture2D(tMap, vUv + uStep * 1.385).rgb + texture2D(tMap, vUv - uStep * 1.385).rgb) * 0.316;
  c += (texture2D(tMap, vUv + uStep * 3.231).rgb + texture2D(tMap, vUv - uStep * 3.231).rgb) * 0.07; gl_FragColor = vec4(c, 1.0); }`;
function createBloom(renderer) {
  const opt = { depthBuffer: false, stencilBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: THREE.HalfFloatType };
  const a = new THREE.WebGLRenderTarget(4, 4, opt), b = new THREE.WebGLRenderTarget(4, 4, opt), c = new THREE.WebGLRenderTarget(4, 4, opt);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.Camera();
  quad.frustumCulled = false; qs.add(quad);
  const blur = new THREE.ShaderMaterial({ vertexShader: QUAD_V, fragmentShader: BLUR_F, uniforms: { tMap: { value: null }, uStep: { value: new THREE.Vector2() } }, depthTest: false, depthWrite: false });
  const add = new THREE.ShaderMaterial({ vertexShader: QUAD_V, fragmentShader: 'uniform sampler2D tMap; uniform float uK; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(tMap, vUv).rgb * uK, 1.0); }',
    uniforms: { tMap: { value: null }, uK: { value: 1.25 } }, depthTest: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending });
  const black = new THREE.Color(0x000000), keep = new THREE.Color();
  return {
    size(w, h) { a.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1)); b.setSize(Math.max(2, w >> 2), Math.max(2, h >> 2)); c.setSize(Math.max(2, w >> 2), Math.max(2, h >> 2)); },
    /** the offscreen passes BEFORE the main picture (JAYWALK's BLOOM SPLIT: a tiled GPU never breaks its canvas pass off) */
    prepare(scene, cam) {
      const bg = scene.background, fog = scene.fog, auto = renderer.autoClear;
      renderer.getClearColor(keep); const alpha = renderer.getClearAlpha();
      scene.background = null; scene.fog = null; renderer.setClearColor(black, 1);
      renderer.setRenderTarget(a); renderer.clear();
      cam.layers.set(LAYER_GLOW); renderer.render(scene, cam); cam.layers.set(0);
      scene.background = bg; scene.fog = fog;
      quad.material = blur;
      blur.uniforms.tMap.value = a.texture; blur.uniforms.uStep.value.set(1 / b.width, 0); renderer.setRenderTarget(b); renderer.render(qs, qc);
      blur.uniforms.tMap.value = b.texture; blur.uniforms.uStep.value.set(0, 1 / c.height); renderer.setRenderTarget(c); renderer.render(qs, qc);
      renderer.setRenderTarget(null); renderer.setClearColor(keep, alpha); renderer.autoClear = auto;
    },
    composite() {
      const auto = renderer.autoClear;
      quad.material = add; add.uniforms.tMap.value = c.texture;
      renderer.autoClear = false; renderer.render(qs, qc); renderer.autoClear = auto;
    },
    dispose() { a.dispose(); b.dispose(); c.dispose(); quad.geometry.dispose(); blur.dispose(); add.dispose(); },
  };
}

// ---- the skyline's blocks: ONE instanced box, its windows drawn by its shader (lit by night, glass by day)
const BLOCK_V = `attribute vec3 aTint; attribute float aSeed; uniform vec3 uCam;
varying vec3 vW; varying vec3 vN; varying vec3 vTint; varying float vSeed; varying float vDist;
void main() { vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix * instanceMatrix) * normal);
  vTint = aTint; vSeed = aSeed; vDist = length(w.xz - uCam.xz); gl_Position = projectionMatrix * viewMatrix * w; }`;
const BLOCK_F = `uniform float uNight; uniform vec3 uHaze; uniform vec3 uSun;
varying vec3 vW; varying vec3 vN; varying vec3 vTint; varying float vSeed; varying float vDist;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7)) + vSeed * 17.0) * 43758.5453); }
void main() {
  vec3 n = normalize(vN); float roof = step(0.5, n.y);
  float side = abs(n.x) > abs(n.z) ? vW.z : vW.x;
  vec2 cell = vec2(side / 3.4, (vW.y + 40.0) / 3.6), f = fract(cell), id = floor(cell);
  float win = step(0.2, f.x) * step(f.x, 0.8) * step(0.26, f.y) * step(f.y, 0.78) * (1.0 - roof);
  float lit = step(0.62, hash(id));
  float light = 0.42 + 0.58 * max(dot(n, uSun), 0.0);
  vec3 day = mix(vTint * light, vec3(0.16, 0.26, 0.36) * (0.7 + 0.5 * light), win * 0.85);
  day = mix(day, vTint * 0.78 * light + 0.06, roof * 0.6);
  vec3 warm = mix(vec3(1.0, 0.72, 0.38), mix(vec3(1.0, 0.25, 0.75), vec3(0.3, 0.9, 1.0), step(0.5, hash(id + 7.0))), step(0.8, hash(id + 3.0)));
  vec3 night = vTint * (0.05 + 0.05 * roof) + vec3(0.02, 0.012, 0.05);
  night = mix(night, warm * (0.55 + 0.6 * hash(id + 11.0)), win * lit);
  vec3 c = mix(day, night, uNight);
  c = mix(c, uHaze, smoothstep(110.0, 300.0, vDist) * 0.9);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

// ---- the harbor water: one big plane under everything
const WATER_V = 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const WATER_F = `uniform vec3 uA; uniform vec3 uB; uniform vec3 uHaze; uniform vec3 uCam; uniform float uT; uniform float uNight; varying vec3 vW;
void main() {
  vec2 p = vW.xz * 0.5;
  float swell = 0.5 + 0.5 * sin(p.x * 0.16 + sin(p.y * 0.11 + uT * 0.2) * 1.7);
  float line = sin(p.y * 1.9 + sin(p.x * 0.8 + uT * 0.55) * 2.3 + uT * 0.7);
  // (thin crests, in loose patches — never a wallpaper of the same squiggle)
  float crest = smoothstep(0.5, 0.95, (0.5 + 0.5 * sin(p.x * 0.21 + 2.0 * sin(p.y * 0.13 + uT * 0.07))) * (0.6 + 0.4 * sin(p.y * 0.17 - 1.3 * sin(p.x * 0.09))));
  float glint = smoothstep(0.93, 1.0, line) * crest;
  vec3 c = mix(uA, uB, 0.12 + 0.2 * swell) + max(glint, 0.0) * mix(vec3(0.5, 0.62, 0.66), vec3(0.3, 0.13, 0.46), uNight) * 0.2 * (0.4 + 0.6 * swell);
  c = mix(c, uHaze, smoothstep(120.0, 330.0, length(vW.xz - uCam.xz)) * 0.92);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

// ---- the glows (night): additive quads — the lamps' flares, the headlights' pools on the deck, the underglow
const GLOW_V = 'attribute vec3 aCol; attribute float aKind; varying vec2 vUv; varying vec3 vCol; varying float vKind; void main() { vUv = uv; vCol = aCol; vKind = aKind; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const GLOW_F = `varying vec2 vUv; varying vec3 vCol; varying float vKind;
void main() {
  vec2 d = vUv * 2.0 - 1.0; float r = length(d);
  float flare = pow(max(1.0 - r, 0.0), 2.2);
  float beam = pow(max(1.0 - abs(d.x) / (0.25 + 0.75 * vUv.y), 0.0), 1.6) * pow(1.0 - vUv.y, 1.3) * smoothstep(0.0, 0.06, vUv.y);
  float a = vKind < 0.5 ? flare : vKind < 1.5 ? beam : pow(max(1.0 - r, 0.0), 1.4);
  gl_FragColor = vec4(vCol * a, 1.0);
  #include <colorspace_fragment>
}`;

// ---- the skid trails: quads from the rear wheels' real positions, fading with their age (a faint ember of the paint by night)
const SKID_V = 'attribute float aT; uniform float uT; varying float vAge; void main() { vAge = uT - aT; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const SKID_F = `uniform float uNight; uniform vec3 uPaint; varying float vAge;
void main() {
  float a = clamp(1.0 - vAge / 7.0, 0.0, 1.0) * 0.62;
  float young = clamp(1.0 - vAge / 1.6, 0.0, 1.0); vec3 ember = uPaint * uNight * 0.5 * young * young;
  gl_FragColor = vec4(vec3(0.02, 0.02, 0.03) * a + ember, a);
  #include <colorspace_fragment>
}`;

export function createView({ canvas, car: car0, antialias = null }) {
  const devDpr = Math.min(window.devicePixelRatio || 1, 3);
  // (NO MSAA ON A SHARP SCREEN — the site's 3D games' rule: a 2× / 3× phone's own pixels are the antialiasing)
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: antialias == null ? devDpr < 2 : !!antialias, powerPreference: 'high-performance', alpha: false });
  renderer.info.autoReset = false;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(); scene.fog = new THREE.Fog(0x000000, 150, 340);
  const cam = new THREE.PerspectiveCamera(46, 1, 4, 700);
  const PITCH = 58 * Math.PI / 180;
  let camDist = 76, look = 'night', L = LOOKS.night, w = 1, h = 1, dpr = 1;

  // ---- the lights (on every layer: a pass that saw no lights would re-key every material — the other games' rule)
  const hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight();
  const SUN_DIR = new THREE.Vector3(-0.45, 0.78, 0.42).normalize();
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.near = 10; sun.shadow.camera.far = 160; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
  const sc = sun.shadow.camera; sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; sc.updateProjectionMatrix();
  hemi.layers.enableAll(); sun.layers.enableAll();
  scene.add(hemi, sun, sun.target);

  // ---- THE ROAD: one window of samples, buffers made once
  const tex = roadTexture(7.5);
  const mk = (verts, withUv, withCol) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NS * verts * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(NS * verts * 3), 3).setUsage(THREE.DynamicDrawUsage));
    if (withUv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(NS * verts * 2), 2).setUsage(THREE.DynamicDrawUsage));
    if (withCol) g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(NS * verts * 3), 3));
    // strips of quads: each pair of neighbours in the cross-section's list, sample to sample
    const idx = new Uint32Array((NS - 1) * (verts / 2) * 6);
    let o = 0;
    for (let s = 0; s < NS - 1; s++) for (let p = 0; p < verts; p += 2) {
      const a = s * verts + p, b = a + 1, c = a + verts, d = c + 1;
      idx[o++] = a; idx[o++] = b; idx[o++] = c; idx[o++] = b; idx[o++] = d; idx[o++] = c;
    }
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    return g;
  };
  const surfG = mk(2, true, false), wallG = mk(10, false, false), topG = mk(4, false, true);
  const surfM = new THREE.MeshLambertMaterial({ map: tex });
  const wallM = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  const topDayM = new THREE.MeshLambertMaterial({ color: 0xf2efe6 });
  const topNightM = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  const topGlowM = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });      // (THE BLOOM PASS DRAWS TWINS: its own material)
  const road = new THREE.Group();
  const surf = new THREE.Mesh(surfG, surfM), wall = new THREE.Mesh(wallG, wallM), topDay = new THREE.Mesh(topG, topDayM), topNight = new THREE.Mesh(topG, topNightM), topGlow = new THREE.Mesh(topG, topGlowM);
  surf.receiveShadow = true; wall.castShadow = true; wall.receiveShadow = true; topGlow.layers.set(LAYER_GLOW);
  for (const m of [surf, wall, topDay, topNight, topGlow]) { m.frustumCulled = false; road.add(m); }
  scene.add(road);
  // the tubes' colours: pink on the left, cyan on the right (set once: the window only moves the positions)
  { const col = topG.attributes.color.array, P = new THREE.Color(PINK), C2 = new THREE.Color(CYAN);
    for (let s = 0; s < NS; s++) for (let v = 0; v < 4; v++) { const c = v < 2 ? P : C2, o = (s * 4 + v) * 3; col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b; } }

  // ---- the piers (a column + a cap, instanced) and the skyline's blocks
  const pierM = new THREE.MeshLambertMaterial({ color: 0xb9bcc6 });
  const piers = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), pierM, MAX_PIERS * 2);
  piers.frustumCulled = false; piers.count = 0; scene.add(piers);
  const blockG = new THREE.BoxGeometry(1, 1, 1); blockG.translate(0, 0.5, 0);
  blockG.setAttribute('aTint', new THREE.InstancedBufferAttribute(new Float32Array(MAX_BLOCKS * 3), 3));
  blockG.setAttribute('aSeed', new THREE.InstancedBufferAttribute(new Float32Array(MAX_BLOCKS), 1));
  const blockU = { uNight: { value: 1 }, uHaze: { value: new THREE.Color() }, uSun: { value: SUN_DIR }, uCam: { value: new THREE.Vector3() } };
  const blocks = new THREE.InstancedMesh(blockG, new THREE.ShaderMaterial({ vertexShader: BLOCK_V, fragmentShader: BLOCK_F, uniforms: blockU }), MAX_BLOCKS);
  blocks.frustumCulled = false; blocks.count = 0; scene.add(blocks);
  const waterU = { uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uHaze: blockU.uHaze, uCam: blockU.uCam, uT: { value: 0 }, uNight: blockU.uNight };
  const water = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ vertexShader: WATER_V, fragmentShader: WATER_F, uniforms: waterU }));
  water.position.y = WATER_Y; water.frustumCulled = false; scene.add(water);

  // ---- the skid trails
  const skidG = new THREE.BufferGeometry();
  const skP = new Float32Array(SKID * 2 * 4 * 3), skT = new Float32Array(SKID * 2 * 4).fill(-100);
  skidG.setAttribute('position', new THREE.BufferAttribute(skP, 3).setUsage(THREE.DynamicDrawUsage));
  skidG.setAttribute('aT', new THREE.BufferAttribute(skT, 1).setUsage(THREE.DynamicDrawUsage));
  { const idx = new Uint16Array(SKID * 2 * 6); for (let q = 0; q < SKID * 2; q++) { const a = q * 4, o = q * 6; idx[o] = a; idx[o + 1] = a + 2; idx[o + 2] = a + 1; idx[o + 3] = a + 1; idx[o + 4] = a + 2; idx[o + 5] = a + 3; } skidG.setIndex(new THREE.BufferAttribute(idx, 1)); }
  const skidU = { uT: { value: 0 }, uNight: blockU.uNight, uPaint: { value: new THREE.Color(0xff2fa0) } };
  const skid = new THREE.Mesh(skidG, new THREE.ShaderMaterial({ vertexShader: SKID_V, fragmentShader: SKID_F, uniforms: skidU, transparent: true, depthWrite: false,
    side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  skid.frustumCulled = false; skid.renderOrder = 2; scene.add(skid);
  let skAt = 0;
  const skLast = [0, 0, 0, 0]; let skOn = false;

  // ---- the glows (7 quads: 2 head flares, 2 tail flares, 2 headlight pools, the underglow)
  const GQ = 7, glowG = new THREE.BufferGeometry(), glP = new Float32Array(GQ * 4 * 3), glC = new Float32Array(GQ * 4 * 3), glK = new Float32Array(GQ * 4), glUv = new Float32Array(GQ * 4 * 2);
  for (let q = 0; q < GQ; q++) { const u = [0, 0, 1, 0, 0, 1, 1, 1]; glUv.set(u, q * 8); const k = q < 4 ? 0 : q < 6 ? 1 : 2; for (let v = 0; v < 4; v++) glK[q * 4 + v] = k; }
  glowG.setAttribute('position', new THREE.BufferAttribute(glP, 3).setUsage(THREE.DynamicDrawUsage));
  glowG.setAttribute('aCol', new THREE.BufferAttribute(glC, 3)); glowG.setAttribute('aKind', new THREE.BufferAttribute(glK, 1)); glowG.setAttribute('uv', new THREE.BufferAttribute(glUv, 2));
  { const idx = new Uint16Array(GQ * 6); for (let q = 0; q < GQ; q++) { const a = q * 4, o = q * 6; idx[o] = a; idx[o + 1] = a + 2; idx[o + 2] = a + 1; idx[o + 3] = a + 1; idx[o + 4] = a + 2; idx[o + 5] = a + 3; } glowG.setIndex(new THREE.BufferAttribute(idx, 1)); }
  const glow = new THREE.Mesh(glowG, new THREE.ShaderMaterial({ vertexShader: GLOW_V, fragmentShader: GLOW_F, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  glow.frustumCulled = false; glow.renderOrder = 3; scene.add(glow);
  const setGlowCol = (q, c, k) => { for (let v = 0; v < 4; v++) { const o = (q * 4 + v) * 3; glC[o] = c.r * k; glC[o + 1] = c.g * k; glC[o + 2] = c.b * k; } glowG.attributes.aCol.needsUpdate = true; };
  const HEADC = new THREE.Color(1, 0.9, 0.66), TAILC = new THREE.Color(1, 0.08, 0.05), paintC = new THREE.Color(0xff2fa0);

  // ---- THE CAR
  let car = null, lampGlow = null;
  const lampGlowM = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  function setCar(c) {
    if (car) { scene.remove(car.group); if (lampGlow) car.group.remove(lampGlow); }
    car = c; car.group.rotation.order = 'YXZ';
    car.paint.color.copy(paintC);
    lampGlow = new THREE.Mesh(car.lamps.geometry, lampGlowM); lampGlow.frustumCulled = false; lampGlow.layers.set(LAYER_GLOW); car.group.add(lampGlow);
    scene.add(car.group);
    applyLook();
  }
  function setPaint(hex) { paintC.set(hex); skidU.uPaint.value.copy(paintC); if (car) { car.paint.color.copy(paintC); car.paint.emissive.copy(paintC).multiplyScalar(look === 'night' ? 0.42 : 0); } setGlowCol(6, paintC, 0.5); }

  const bloom = createBloom(renderer);
  function applyLook() {
    L = LOOKS[look];
    const night = look === 'night';
    scene.background.set(L.bg); scene.fog.color.set(L.haze);
    hemi.color.set(L.hemiSky); hemi.groundColor.set(L.hemiGround); hemi.intensity = L.hemi;
    sun.color.set(L.sunColor); sun.intensity = L.sun; sun.castShadow = !night;
    renderer.shadowMap.enabled = !night;
    surfM.color.set(L.road); wallM.color.set(L.wall); pierM.color.set(night ? 0x3b3760 : 0xb9bcc6);
    topDay.visible = !night; topNight.visible = night; topGlow.visible = night; glow.visible = night;
    blockU.uNight.value = night ? 1 : 0; blockU.uHaze.value.set(L.haze); waterU.uA.value.set(L.water); waterU.uB.value.set(L.water2);
    if (car) { car.lampMat.color.setScalar(night ? 1 : 0.62); if (lampGlow) lampGlow.visible = night; car.paint.emissive.copy(paintC).multiplyScalar(night ? 0.42 : 0); }
    setGlowCol(0, HEADC, 1); setGlowCol(1, HEADC, 1); setGlowCol(2, TAILC, 1); setGlowCol(3, TAILC, 1); setGlowCol(4, HEADC, 0.34); setGlowCol(5, HEADC, 0.34); setGlowCol(6, paintC, 0.5);
    // (a look change re-keys the lit materials once — never in a frame of play)
    scene.traverse(o => { if (o.material && o.material.isMaterial) o.material.needsUpdate = true; });
  }
  setCar(car0);

  // ---- the window: the road's samples → the ribbon, the piers, the blocks
  let C = null, base = -1e9, origin = new THREE.Vector3();
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S3 = new THREE.Vector3(), YUP = new THREE.Vector3(0, 1, 0);
  const TINTS = [[0.96, 0.78, 0.74], [0.74, 0.9, 0.92], [0.98, 0.9, 0.7], [0.86, 0.8, 0.95], [0.95, 0.95, 0.92], [0.7, 0.86, 0.8]];
  const hash = (a, b) => { let x = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15, 0xc2b2ae35); x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); return ((x ^ (x >>> 13)) >>> 0) / 4294967296; };
  // a sample → its place (metres, three's axes: x right, z = −up-the-screen), its heading, its half width; before the road's first sample: straight back
  // (ZERO GARBAGE: every number that changes in a frame lives in a typed array or a local — a float written to a closure's variable or a
  //  fresh object's field is a new box on the heap, 20 KB a frame before this)
  const SM = new Float64Array(4), NUM = new Float64Array(2);          // SM: x, z, heading, half width · NUM: [0] the shake
  function sample(k) {
    if (k < 0) { SM[0] = C.px[0] / FP; SM[1] = -(C.py[0] / FP + k * STEP_M); SM[2] = 0; SM[3] = C.pw[0] / FP; return; }
    const m = k & MASK; SM[0] = C.px[m] / FP; SM[1] = -C.py[m] / FP; SM[2] = C.ph[m] * RAD_A; SM[3] = C.pw[m] / FP;
  }
  // (the ribbon's writers — made once: a rebuild allocates nothing)
  function put(P, N, q, x, y, z, nx, ny, nz) { P[q] = x; P[q + 1] = y; P[q + 2] = z; N[q] = nx; N[q + 1] = ny; N[q + 2] = nz; }
  function rebuild(k0) {
    sample(k0); origin.set(SM[0], 0, SM[1]); road.position.copy(origin);
    const ox = SM[0], oz = SM[1];
    const sp = surfG.attributes.position.array, sn = surfG.attributes.normal.array, su = surfG.attributes.uv.array;
    const wp = wallG.attributes.position.array, wn = wallG.attributes.normal.array, tp = topG.attributes.position.array, tn = topG.attributes.normal.array;
    let np = 0, nb = 0;
    for (let s = 0; s < NS; s++) {
      const k = k0 + s; sample(k);
      const sx = SM[0], sz = SM[1], sa = SM[2], rx = Math.cos(sa), rz = Math.sin(sa), x = sx - ox, z = sz - oz, e = SM[3] + SHOULDER, o = e + WALL_T;
      // the surface: left edge, right edge
      let i = s * 6;
      sp[i] = x - rx * e; sp[i + 1] = 0; sp[i + 2] = z - rz * e; sp[i + 3] = x + rx * e; sp[i + 4] = 0; sp[i + 5] = z + rz * e;
      sn[i] = 0; sn[i + 1] = 1; sn[i + 2] = 0; sn[i + 3] = 0; sn[i + 4] = 1; sn[i + 5] = 0;
      su[s * 4] = 0; su[s * 4 + 1] = k * STEP_M / 8; su[s * 4 + 2] = 1; su[s * 4 + 3] = k * STEP_M / 8;
      // the walls: [left outer: bottom, top] [left inner: top, bottom] [right inner: bottom, top] [right outer: top, bottom] [underside: left, right]
      i = s * 30;
      put(wp, wn, i, x - rx * o, -DECK_T, z - rz * o, -rx, 0, -rz); put(wp, wn, i + 3, x - rx * o, WALL_H, z - rz * o, -rx, 0, -rz);
      put(wp, wn, i + 6, x - rx * e, WALL_H, z - rz * e, rx, 0, rz); put(wp, wn, i + 9, x - rx * e, 0, z - rz * e, rx, 0, rz);
      put(wp, wn, i + 12, x + rx * e, 0, z + rz * e, -rx, 0, -rz); put(wp, wn, i + 15, x + rx * e, WALL_H, z + rz * e, -rx, 0, -rz);
      put(wp, wn, i + 18, x + rx * o, WALL_H, z + rz * o, rx, 0, rz); put(wp, wn, i + 21, x + rx * o, -DECK_T, z + rz * o, rx, 0, rz);
      put(wp, wn, i + 24, x - rx * o, -DECK_T, z - rz * o, 0, -1, 0); put(wp, wn, i + 27, x + rx * o, -DECK_T, z + rz * o, 0, -1, 0);
      // the barrier tops: left (outer, inner), right (inner, outer)
      i = s * 12;
      const ty = WALL_H + 0.02;
      put(tp, tn, i, x - rx * o, ty, z - rz * o, 0, 1, 0); put(tp, tn, i + 3, x - rx * e, ty, z - rz * e, 0, 1, 0); put(tp, tn, i + 6, x + rx * e, ty, z + rz * e, 0, 1, 0); put(tp, tn, i + 9, x + rx * o, ty, z + rz * o, 0, 1, 0);
      // a pier under the deck every 32 m: a column + a cap beam across
      if (((k % PIER_EVERY) + PIER_EVERY) % PIER_EVERY === 0 && np < MAX_PIERS) {
        Q.setFromAxisAngle(YUP, -sa);
        M4.compose(V.set(sx, (WATER_Y - DECK_T) / 2 - 1, sz), Q, S3.set(3.2, -WATER_Y - DECK_T + 2, 3.2)); piers.setMatrixAt(np * 2, M4);
        M4.compose(V.set(sx, -DECK_T - 0.9, sz), Q, S3.set(o * 2 - 1.5, 1.8, 2.6)); piers.setMatrixAt(np * 2 + 1, M4);
        np++;
      }
      // the skyline: a block either side of the road every 18 m, set back from it (dropped when the road swings into it)
      if (((k % BLOCK_EVERY) + BLOCK_EVERY) % BLOCK_EVERY === 0) for (let sd = -1; sd <= 1 && nb < MAX_BLOCKS; sd += 2) {
        const id = Math.floor(k / BLOCK_EVERY) * 2 + (sd > 0 ? 1 : 0), r1 = hash(id, 1), r2 = hash(id, 2), r3 = hash(id, 3), r4 = hash(id, 4);
        const far = 30 + r1 * 62, bw = 13 + r2 * 20, bd = 13 + r3 * 22, bx = sx + rx * far * sd, bz = sz + rz * far * sd;
        let clear = true;
        for (let j = Math.max(0, k - 360); j <= k + 360 && clear; j += 12) { const m = j & MASK; if (j < C.n) { const dx = C.px[m] / FP - bx, dz = -C.py[m] / FP - bz; if (dx * dx + dz * dz < (C.pw[m] / FP + 14 + bw * 0.75) * (C.pw[m] / FP + 14 + bw * 0.75)) clear = false; } }
        if (!clear) continue;
        const top2 = -17 + r4 * 15;
        Q.setFromAxisAngle(YUP, (hash(id, 5) - 0.5) * 0.5);
        M4.compose(V.set(bx, WATER_Y - 1, bz), Q, S3.set(bw, top2 - WATER_Y + 1, bd)); blocks.setMatrixAt(nb, M4);
        const t = TINTS[Math.floor(hash(id, 6) * TINTS.length)], ta = blockG.attributes.aTint.array;
        ta[nb * 3] = t[0]; ta[nb * 3 + 1] = t[1]; ta[nb * 3 + 2] = t[2]; blockG.attributes.aSeed.array[nb] = hash(id, 7);
        nb++;
      }
    }
    for (const g of [surfG, wallG, topG]) { g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; }
    surfG.attributes.uv.needsUpdate = true;
    piers.count = np * 2; piers.instanceMatrix.needsUpdate = true;
    blocks.count = nb; blocks.instanceMatrix.needsUpdate = true; blockG.attributes.aTint.needsUpdate = true; blockG.attributes.aSeed.needsUpdate = true;
  }

  // ---- the camera: fixed orientation; its target is smoothed, the car never is
  const tgt = new THREE.Vector3(), want = new THREE.Vector3();
  let tgtSet = false;
  cam.rotation.order = 'YXZ'; cam.rotation.set(-PITCH, 0, 0);
  function fit() {
    const t = Math.tan(cam.fov * Math.PI / 360), aspect = w / h;
    // 30 m of road across on an upright phone; never less than 52 m up the screen on a wide one
    camDist = Math.max(30 / (2 * t * aspect), 52 / (2 * t));
    cam.aspect = aspect; cam.far = camDist + 520; cam.updateProjectionMatrix();
    scene.fog.near = camDist + 70; scene.fog.far = camDist + 290;
  }

  // a glow quad: its middle + its two half axes come through GV (nine floats handed as arguments are nine boxes at a call the engine's
  // optimizer has not folded in)
  const GV = new Float64Array(9);
  function quad(q) {
    const o = q * 12, mx = GV[0], my = GV[1], mz = GV[2], ax = GV[3], ay = GV[4], az = GV[5], bx = GV[6], by = GV[7], bz = GV[8];
    glP[o] = mx - ax - bx; glP[o + 1] = my - ay - by; glP[o + 2] = mz - az - bz; glP[o + 3] = mx + ax - bx; glP[o + 4] = my + ay - by; glP[o + 5] = mz + az - bz;
    glP[o + 6] = mx - ax + bx; glP[o + 7] = my - ay + by; glP[o + 8] = mz - az + bz; glP[o + 9] = mx + ax + bx; glP[o + 10] = my + ay + by; glP[o + 11] = mz + az + bz;
  }
  const meter = { calls: 0, tris: 0 };
  const view = {
    canvas, renderer,
    size(W, H, capDpr = 2) {
      w = Math.max(1, W); h = Math.max(1, H); dpr = Math.min(devDpr, capDpr);
      renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
      bloom.size(Math.round(w * dpr), Math.round(h * dpr));
      fit();
    },
    setLook(l) { if (l !== look && LOOKS[l]) { look = l; applyLook(); } },
    look: () => look,
    setPaint, setCar,
    /** a new run: its road */
    reset(course) { C = course; base = -1e9; tgtSet = false; NUM[0] = 0; skT.fill(-100); skidG.attributes.aT.needsUpdate = true; skOn = false; },
    /** the car is out: a short shake */
    bump() { NUM[0] = 1; },
    /**
     * ONE FRAME. d = the drawn car, a typed record (DRAWN — the lab writes it, never a new object): x, y (metres, the engine's axes), h, v
     * (radians, clockwise from up), idx (its sample), spd (m / s), out (0 | 1), t (seconds — the picture's clock), dt (seconds since the last frame).
     */
    frame(d) {
      renderer.info.reset();
      const dx0 = d[DRAWN.x], dy0 = d[DRAWN.y], dh = d[DRAWN.h], dv = d[DRAWN.v], didx = d[DRAWN.idx], dspd = d[DRAWN.spd], dout = d[DRAWN.out], dt0 = d[DRAWN.t], dt = d[DRAWN.dt];
      const k0 = Math.floor(didx / CHUNK) * CHUNK - BACK;
      if (k0 !== base) { base = k0; rebuild(k0); }
      // the car — where the latest tick put it, never smoothed
      const cx = dx0, cz = -dy0, slip = dh - dv;
      car.group.position.set(cx, 0, cz); car.group.rotation.set(0, -dh, Math.max(-0.09, Math.min(0.09, slip * 0.16)));
      const roll = dspd * dt / car.radius;
      for (let i = 0; i < 4; i++) car.wheels[i].rotation.x -= roll;
      // the camera: ahead of the car up the screen, leaning to where the road goes (the sample ~26 m on), eased
      sample(didx + 52);
      const lead = Math.max(-11, Math.min(11, (SM[0] - cx) * 0.62));
      want.set(cx + lead, 0, cz - camDist * 0.14);
      if (!tgtSet) { tgt.copy(want); tgtSet = true; }
      else { const k = 1 - Math.exp(-dt * 5.5); tgt.x += (want.x - tgt.x) * k; tgt.z += (want.z - tgt.z) * (1 - Math.exp(-dt * 14)); }
      NUM[0] *= Math.exp(-dt * 9);
      const sh = NUM[0] * 0.7;
      cam.position.set(tgt.x + Math.sin(dt0 * 71) * sh, Math.sin(PITCH) * camDist, tgt.z + Math.cos(PITCH) * camDist + Math.cos(dt0 * 53) * sh);
      blockU.uCam.value.copy(tgt); waterU.uT.value = dt0; skidU.uT.value = dt0;
      water.position.x = Math.round(tgt.x / 40) * 40; water.position.z = Math.round(tgt.z / 40) * 40;
      // the sun rides with the car (its shadow map covers the road around it)
      if (look === 'day') { sun.target.position.set(cx, 0, cz); sun.position.set(cx + SUN_DIR.x * 80, SUN_DIR.y * 80, cz + SUN_DIR.z * 80); }
      else { sun.position.copy(SUN_DIR).multiplyScalar(80); }
      // the skid trails: a quad a frame from each rear wheel while the car slides (its REAL wheels: the model's hubs, turned by the heading)
      const ch = Math.cos(dh), shh = Math.sin(dh), sliding = (slip > 0.1 || slip < -0.1) && !dout;
      for (let r = 0; r < 2; r++) {
        const lx = car.rear[r][0], lz = car.rear[r][1], wx = cx + lx * ch - lz * shh, wz = cz + lx * shh + lz * ch;
        if (sliding && skOn) {
          const px = skLast[r * 2], pz = skLast[r * 2 + 1], dx = wx - px, dz = wz - pz, len = Math.hypot(dx, dz) || 1, nx = -dz / len * 0.34, nz = dx / len * 0.34;
          const q = ((skAt % SKID) * 2 + r) * 4, o = q * 3;
          skP[o] = px - nx; skP[o + 1] = 0.03; skP[o + 2] = pz - nz; skP[o + 3] = px + nx; skP[o + 4] = 0.03; skP[o + 5] = pz + nz;
          skP[o + 6] = wx - nx; skP[o + 7] = 0.03; skP[o + 8] = wz - nz; skP[o + 9] = wx + nx; skP[o + 10] = 0.03; skP[o + 11] = wz + nz;
          skT[q] = skT[q + 1] = skT[q + 2] = skT[q + 3] = dt0;
        }
        skLast[r * 2] = wx; skLast[r * 2 + 1] = wz;
      }
      if (sliding && skOn) { skAt++; skidG.attributes.position.needsUpdate = true; skidG.attributes.aT.needsUpdate = true; }
      skOn = sliding;
      // the glows (night)
      if (look === 'night') {
        const cu = Math.cos(PITCH), su2 = Math.sin(PITCH);
        for (let i = 0; i < 4; i++) {
          const p = i < 2 ? car.head[i] : car.tail[i - 2], r = i < 2 ? 1.25 : 1.05, wx = cx + p[0] * ch - p[2] * shh, wz = cz + p[0] * shh + p[2] * ch;
          GV[0] = wx; GV[1] = p[1] + 0.12; GV[2] = wz; GV[3] = r; GV[4] = 0; GV[5] = 0; GV[6] = 0; GV[7] = r * cu; GV[8] = -r * su2; quad(i);   // facing the camera (its pitch is fixed)
        }
        const fx = shh, fz = -ch;                                                  // the car's forward on the ground
        for (let i = 0; i < 2; i++) {
          const p = car.head[i], wx = cx + p[0] * ch - p[2] * shh, wz = cz + p[0] * shh + p[2] * ch, len = 17, wide = 5.2;
          GV[0] = wx + fx * len / 2; GV[1] = 0.05; GV[2] = wz + fz * len / 2; GV[3] = ch * wide / 2; GV[4] = 0; GV[5] = shh * wide / 2; GV[6] = fx * len / 2; GV[7] = 0; GV[8] = fz * len / 2; quad(4 + i);
        }
        GV[0] = cx; GV[1] = 0.045; GV[2] = cz; GV[3] = ch * 3.4; GV[4] = 0; GV[5] = shh * 3.4; GV[6] = fx * 5.2; GV[7] = 0; GV[8] = fz * 5.2; quad(6);
        glowG.attributes.position.needsUpdate = true;
        bloom.prepare(scene, cam);
      }
      renderer.render(scene, cam);
      if (look === 'night') bloom.composite();
      meter.calls = renderer.info.render.calls; meter.tris = renderer.info.render.triangles;
    },
    meter,
    info: () => ({ look, dpr, w, h, camDist, calls: meter.calls, tris: meter.tris, carTris: car.tris, blocks: blocks.count, piers: piers.count / 2 }),
    /** where a point of the road lands on screen (px) — the E2E's eyes: is the next corner on screen? */
    project(xm, ym) { V.set(xm, 0, -ym).project(cam); return { x: (V.x + 1) / 2 * w, y: (1 - V.y) / 2 * h, z: V.z }; },
    dispose() { bloom.dispose(); renderer.dispose(); },
  };
  return view;
}
