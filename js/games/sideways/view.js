// SIDEWAYS — THE VIEW (P1 + P2A — docs/sideways.md "THE VIEW" · "THE SKY"): three.js (0.160, the READABLE build — the page's import map), a
// VIEW only: it reads the engine's road (the ring's integers) + the drawn car the lab hands it, and decides nothing.
//   THE CAMERA   angled overhead (58° down), FIXED orientation — IT NEVER TURNS — it follows the car and LEADS toward where the road goes;
//                only the camera is smoothed — the car is drawn where the latest tick put it.
//   THE ROAD     an elevated deck: ONE ribbon rebuilt from the road's samples every 4 m of driving (into buffers made once) — the surface
//                (P2B: real ASPHALT — colour + normal + roughness, tiled in the world — with THE PAINT drawn over it by the shader: the
//                two white edge lines = the rule's edge, at any width, + the lane dashes), the CONCRETE barriers + flanks, the barrier
//                tops (paint by day, NEON TUBES by night), piers that sink into the clouds. ALWAYS CRISP: the phone's own pixels.
//   NIGHT GLOSS  (P2B) by night the asphalt reads slightly WET: the tubes' colours lie along the road's edges and the car's lamps streak
//                on it — a term of the surface's own shader, shaped by its roughness + bumps. No second render. By day: dry, sunlit.
//   THE ROADSIDE (P2B) STREET LAMPS along the barriers (ONE instanced mesh; by night their glass glows + a soft pool lies on the road —
//                a glow quad + the bloom, never a real light) · THE CHEVRONS on the OUTSIDE of sharp corners + hairpins (the course's
//                own `pt` samples: the same for every player) — the sign's frame instanced, its face a plane the game draws.
//   THE BRIDGE   (P2A: a PLACEHOLDER — P2B builds the real one) where the road's samples say "bridge": two plain towers either side of the
//                deck + straight cable lines.
//   THE SKY      ONE BACKDROP up the screen (the camera never turns: never a wrap) — a band across the top of the view, drawn at FULL
//                sharpness, with mipmaps: the picture ACROSS THE SCREEN (a phone shows it at its real size, the whole sky; a wide window
//                shows its lower rows — the sun + the skyline — the band never taller than BAND_MAX of the screen). 4 stages a look; a
//                GEAR UP crossfades to the next (two pictures mixed — nothing is loaded then).
//   THE WATER    far below: a plane with FREEFALL's ripple map, REFLECTING THE SKY's CURRENT STAGE (the sky's own picture, flipped about
//                the horizon + rippled — no second render of the scene) with the sun's glitter path. It follows the crossfade.
//   THE CLOUDS   below the deck: three drifting layers of camera-facing quads (ONE instanced draw), tinted by the look + the stage.
//   FULL SHARPNESS  the road, the car, the sky band = the canvas at the phone's own pixel ratio; THE SOFT PASS (the water + the clouds) is
//                drawn at HALF size into its own target, and the night's bloom at CSS size — FREEFALL's split.
//   DAY          a real sun + its shadow map (the car, the barriers).   NIGHT   neon: the glowing barrier tubes, the car's lamps + their
//                glows + an underglow on the deck, a bloom (a glow layer of TWINS → blurred → added).
//   ZERO GARBAGE IN PLAY: every buffer, vector and matrix is made at the start; a frame allocates nothing.
// createView({ canvas, car, props }) → { size, warm, setLook, setPaint, setCar, reset, frame, info, work, dispose }
import * as THREE from 'three';
import { MASK, stageRow } from './course.js';
import { FP, A16, DS, PER_M, COL } from './tuning.js';
import { SKY, SKY_W, SKY_H, CLOUD_ATLAS } from './sky-data.js';
import { LAMP_HEAD, FACE, SIGN_SCALE } from './props.js';

const TAU = Math.PI * 2, RAD_A = TAU / A16, STEP_M = DS / FP;
const BACK = 96, FRONT = 448, NS = BACK + FRONT, CHUNK = 8;          // the ribbon's window: 48 m behind … 224 m ahead; rebuilt every 4 m
const SHOULDER = 1.6, WALL_H = 0.95, WALL_T = 0.55, DECK_T = 2.2;     // metres: the edge line → the barrier; the barrier; the deck
const WATER_Y = -70, PIER_EVERY = 64, MAX_PIERS = 24, MAX_PARTS = MAX_PIERS * 2 + 24;
const PIER_FOOT = -44;                                                // (a pier's foot: deep in the clouds — it fades out long before)
const TOWER_H = 12, TOWER_W = 2.4, CABLE_T = 0.5;                     // THE PLACEHOLDER BRIDGE: its towers above the deck, its cables
const SKY_URL = 'assets/sideways/sky/', WATER_URL = 'assets/freefall/fx/water-normal.webp', ART_REV = 1;
const ROAD_URL = 'assets/sideways/road/', ROAD_REV = 1;
/** a tile of the asphalt · of the concrete, metres (real-world scale: the pictures are a few metres of ground) */
const TILE_A = 5, TILE_C = 3;
/** THE STREET LAMPS: one a side every LAMP_EVERY samples (48 m), the two sides staggered · THE SIGNS: its foot below the deck's line, metres */
const LAMP_EVERY = 96, MAX_LAMPS = 16, MAX_SIGNS = 40, SIGN_Y = -0.6, SIGN_HALF = SIGN_SCALE / 2, POOL_R = 5.5;
/** a sign faces the oncoming car — but only this share of the road's heading: the rest of the way it turns to the camera (which never turns), so its arrows read */
const SIGN_YAW = 0.4;
const V_TOP = (DECK_T + WALL_H) / TILE_C, V_T = WALL_T / TILE_C, V_IN = WALL_H / TILE_C;      // (the walls' own v, in tiles)
/** the most of the screen's height the sky band may take (an upright phone's is ≈ a fifth — the picture at its real size across the screen) */
const BAND_MAX = 0.26;
/** the drawn car's record (a Float64Array of DRAWN.n): where each number sits */
export const DRAWN = Object.freeze({ x: 0, y: 1, h: 2, v: 3, idx: 4, spd: 5, out: 6, t: 7, dt: 8, stage: 9, fade: 10, n: 11 });
const SKID = 320;                                                     // skid pieces kept a wheel
const PINK = 0xff3fc0, CYAN = 0x2fe9ff, AMBER = 0xffc12a, HOT = 0xff3355, LAMPLIGHT = 0xffdc9c;

const LOOKS = {
  day: {
    hemiSky: 0xfff4ec, hemiGround: 0x8f879c, hemi: 1.55, sun: 2.9, sunColor: 0xfff1d6,
    road: 0xaeb0bf, wall: 0xdad6de, pier: 0xd9d2de, tower: 0xf3ead8, cable: 0x5a5468,
    asK: 1.15, concK: 1.75, pole: 0x8d8c9a, glass: 0xf4efe2, dark: 0x1c1d26,
  },
  night: {
    hemiSky: 0x7a76d6, hemiGround: 0x2a1a4a, hemi: 2.1, sun: 0.9, sunColor: 0x9aa6ff,
    road: 0x8d88bd, wall: 0x5a5590, pier: 0x3d3868, tower: 0x6f66c4, cable: 0xff5fd0,
    asK: 1.25, concK: 1.7, pole: 0x4a4580, glass: LAMPLIGHT, dark: 0x0b0a14,
  },
};

// ---- THE ROAD's SURFACE (P2B): three.js's own Lambert (the sun, its shadow map, the fog) with three pieces added —
//   THE PAINT   the two edge lines (pure white, ON the rule's edge whatever the deck's width: `vLane` = metres from the centre line ·
//               the rule's half width · metres along) + the lane dashes (4 m on, 4 m off), antialiased by the pixel's own size
//   THE ASPHALT its colour tiled in the WORLD (the mesh's uv), its normal map bending the light, its ROUGHNESS in the colour's alpha
//   NIGHT GLOSS a slightly WET deck: the tubes' colours lie along the edges (a band that fades into the road), the headlights' lane ahead
//               of the car, the tail lamps' red behind it — all broken up by the roughness + the bumps, in patches. No second render.
const ROAD_PARS = `varying vec3 vLane; varying vec3 vRW;
uniform float uNight; uniform float uGloss; uniform float uAsK; uniform vec2 uCar; uniform vec2 uCarF; uniform vec3 uPink; uniform vec3 uCyan; uniform vec3 uHead; uniform vec3 uTail;
float swPaint = 0.0; float swRough = 0.7;`;
const ROAD_PAINT = `
#ifdef USE_MAP
  swRough = sampledDiffuseColor.a;
#endif
diffuseColor.a = 1.0; diffuseColor.rgb *= uAsK;
{
  float ad = abs(vLane.x), hw = vLane.y, aa = fwidth(vLane.x) * 1.1 + 0.008;
  diffuseColor.rgb *= mix(1.0, 0.6, smoothstep(hw + 0.2, hw + 0.2 + aa * 2.0, ad));                       // the shoulders: a shade darker
  float edge = 1.0 - smoothstep(0.21 - aa, 0.21 + aa, abs(ad - hw));                                          // THE EDGE LINES = the rule's edge
  float dash = (1.0 - smoothstep(0.125 - aa, 0.125 + aa, abs(ad - hw / 3.0))) * step(fract(vLane.z / 8.0), 0.5);
  swPaint = max(edge, dash * 0.9);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuse, swPaint);
}`;
const ROAD_GLOSS = `
if (uNight > 0.5) {
  float foot = vLane.y + ${SHOULDER.toFixed(1)};
  float patchy = texture2D(map, vMapUv * 0.19 + 0.37).g;                       // (the asphalt's own picture, read large: the wet patches)
  vec2 wob = texture2D(normalMap, vNormalMapUv * 0.5).xy * 2.0 - 1.0;         // (… its bumps break the streaks up)
  float wet = (0.5 + 1.0 * smoothstep(0.36, 0.6, patchy)) * (1.0 + 2.4 * (0.7 - swRough)) * (0.85 + 0.7 * wob.y);
  vec3 g = uPink * exp(-(vLane.x + foot) / 2.3) + uCyan * exp(-(foot - vLane.x) / 2.3);
  vec2 rel = vRW.xz - uCar; float ah = dot(rel, uCarF), sd = dot(rel, vec2(-uCarF.y, uCarF.x));
  float fw = max(ah, 0.0);                                                    // (ahead of the car only: behind it the lane's own width would go negative — a NaN, a black wedge)
  float head = smoothstep(1.0, 6.0, ah) * exp(-fw / 24.0) * exp(-sd * sd / (1.6 + fw * 0.45));
  float tail = (1.0 - smoothstep(-3.4, -1.8, ah)) * exp(min(ah + 3.4, 0.0) / 4.5) * exp(-sd * sd / 3.0);
  g += uHead * head + uTail * tail;
  totalEmissiveRadiance += g * wet * uGloss * (1.0 - 0.6 * swPaint);
}`;

// ---- THE CHEVRONS' picture (made once): four faces in one — the top row by day (black on yellow · white on red for a hairpin), the
// bottom row by night (amber neon · hot red neon on near-black). TWO bold arrows pointing RIGHT (a left corner mirrors the picture).
function signTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 640;
  const g = c.getContext('2d'), CW = 512, CH = 320;
  const cell = (cx, cy, bg, ink, rim) => {
    g.fillStyle = rim; g.fillRect(cx, cy, CW, CH);
    g.fillStyle = bg; g.fillRect(cx + 16, cy + 16, CW - 32, CH - 32);
    g.fillStyle = ink;
    for (let i = 0; i < 2; i++) {
      const x = cx + 62 + i * 200, y = cy + CH / 2, w = 190, h = 236, t = 100;
      g.beginPath(); g.moveTo(x, y - h / 2); g.lineTo(x + t, y - h / 2); g.lineTo(x + w, y); g.lineTo(x + t, y + h / 2); g.lineTo(x, y + h / 2); g.lineTo(x + w - t, y); g.closePath(); g.fill();
    }
  };
  cell(0, 0, '#ffd21f', '#0c0c10', '#0c0c10'); cell(CW, 0, '#e3242f', '#ffffff', '#ffffff');
  cell(0, CH, '#0b0a14', '#ffc12a', '#2a2238'); cell(CW, CH, '#0b0a14', '#ff3355', '#2a2238');
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4;
  return t;
}

/** a picture, decoded OFF the frame (the upload is the warm-up's: view.warm) */
function loadPicture(url) {
  return new Promise((res, rej) => {
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => { if (im.decode) im.decode().then(() => res(im), () => res(im)); else res(im); };
    im.onerror = () => rej(new Error(`picture: ${url}`));
    im.src = url;
  });
}

// ---- the bloom: the glow layer at half size → blurred at a quarter → added over the picture
const QUAD_V = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const BLUR_F = `uniform sampler2D tMap; uniform vec2 uStep; varying vec2 vUv;
void main() { vec3 c = texture2D(tMap, vUv).rgb * 0.227; c += (texture2D(tMap, vUv + uStep * 1.385).rgb + texture2D(tMap, vUv - uStep * 1.385).rgb) * 0.316;
  c += (texture2D(tMap, vUv + uStep * 3.231).rgb + texture2D(tMap, vUv - uStep * 3.231).rgb) * 0.07; gl_FragColor = vec4(c, 1.0); }`;
function createBloom(renderer) {
  const opt = { depthBuffer: false, stencilBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: THREE.HalfFloatType };
  // (P2B — THE GHOSTING: the glow's own target HAS A DEPTH BUFFER — the occluders are drawn into it first, colour off, so a glow is hidden
  //  exactly where its tube is hidden in the main picture)
  const a = new THREE.WebGLRenderTarget(4, 4, { ...opt, depthBuffer: true }), b = new THREE.WebGLRenderTarget(4, 4, opt), c = new THREE.WebGLRenderTarget(4, 4, opt);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.Camera();
  quad.frustumCulled = false; qs.add(quad);
  const blur = new THREE.ShaderMaterial({ vertexShader: QUAD_V, fragmentShader: BLUR_F, uniforms: { tMap: { value: null }, uStep: { value: new THREE.Vector2() } }, depthTest: false, depthWrite: false });
  const add = new THREE.ShaderMaterial({ vertexShader: QUAD_V, fragmentShader: 'uniform sampler2D tMap; uniform float uK; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(tMap, vUv).rgb * uK, 1.0); }',
    uniforms: { tMap: { value: null }, uK: { value: 1.25 } }, depthTest: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending });
  const black = new THREE.Color(0x000000), keep = new THREE.Color();
  return {
    size(w, h) { a.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1)); b.setSize(Math.max(2, w >> 2), Math.max(2, h >> 2)); c.setSize(Math.max(2, w >> 2), Math.max(2, h >> 2)); },
    /** the offscreen passes BEFORE the main picture (JAYWALK's BLOOM SPLIT: a tiled GPU never breaks its canvas pass off). `scene` = the
     *  glow's own scene: the OCCLUDERS (depth only) + the TWINS */
    prepare(scene, cam) {
      const auto = renderer.autoClear;
      renderer.getClearColor(keep); const alpha = renderer.getClearAlpha();
      renderer.setClearColor(black, 1);
      renderer.setRenderTarget(a); renderer.clear();
      renderer.render(scene, cam);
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

// ---- THE SKY: the two stages' pictures, mixed. `uv` = across the picture · rows from its top; `soft` = how much smaller a copy of it
// to read (a mipmap: the water's mirror is softer than the sky).
const SKY_FN = `uniform sampler2D tA; uniform sampler2D tB; uniform float uFade;
vec3 skyAt(vec2 uv, float soft) {
  vec2 c = vec2(clamp(uv.x, 0.002, 0.998), 1.0 - uv.y);
  return mix(texture2D(tA, c, soft).rgb, texture2D(tB, c, soft).rgb, uFade);
}`;
// THE BACKDROP (the main picture's first draw, the whole screen): above the horizon line THE SKY BAND — the picture at full sharpness;
// below it THE SOFT PASS (the water + the clouds, drawn at half size). A grain of ± 1 level: a gradient never bands.
const BACK_V = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }';
const BACK_F = `${SKY_FN}
uniform sampler2D tSoft; uniform float uBand; uniform float uHRow; uniform float uTop; uniform vec3 uHaze; varying vec2 vUv;
float grain(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  float top = 1.0 - vUv.y;
  vec3 sky = skyAt(vec2(vUv.x, uTop + min(top / uBand, 1.0) * (uHRow - uTop)), 0.0);        // (the band: the picture's rows uTop … the horizon)
  vec3 soft = texture2D(tSoft, vUv).rgb;
  // the horizon: the sky runs into the water over a short haze (the clouds dissolve into it — they never cover the sky)
  float k = smoothstep(uBand - 0.012, uBand + 0.02, top);
  vec3 c = mix(sky, soft, k);
  c += uHaze * exp(-abs(top - uBand) * 46.0) * 0.16;
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
  gl_FragColor.rgb += (grain(gl_FragCoord.xy) - 0.5) * (2.0 / 255.0);
}`;

// ---- THE WATER (the soft pass): a plane far below; its ripples live in the WORLD (they slide under the road as the car drives), its
// picture is the SKY's, mirrored about the horizon line of the screen and stretched as it nears the camera.
const WATER_V = 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const WATER_F = `${SKY_FN}
uniform sampler2D tN; uniform float uBand; uniform float uHRow; uniform float uT; uniform float uNight;
uniform vec2 uRes; uniform vec3 uSea; uniform vec3 uSun; varying vec3 vW;
void main() {
  vec2 sc = gl_FragCoord.xy / uRes; float top = 1.0 - sc.y;
  float t = max(top - uBand, 0.0) / uBand;                         // band heights below the horizon
  // (FREEFALL's ripple map — its slopes are stored × 10; two layers that drift across each other)
  vec2 n1 = texture2D(tN, vW.xz * 0.0125 + vec2(uT * 0.011, uT * 0.006)).xy * 2.0 - 1.0;
  vec2 n2 = texture2D(tN, vW.xz * 0.031 + vec2(-uT * 0.009, uT * 0.014)).xy * 2.0 - 1.0;
  vec2 n = n1 + n2 * 0.7;
  float up = 1.0 - exp(-t * 0.62);                                 // how far up the picture the mirror has climbed
  vec2 uv = vec2(sc.x + n.x * 0.03, clamp((1.0 - up) * uHRow - n.y * (0.035 + 0.03 * up) - 0.004, 0.01, uHRow));
  vec3 refl = skyAt(uv, 1.2 + t * 0.8);
  vec3 c = mix(refl, uSea, 0.22 + 0.38 * up) * (0.95 - 0.2 * up) * (1.0 + n.y * 0.1 + n1.x * 0.05);          // (the ripples catch the light)
  // the sun's glitter path: a lane under the sun, widening toward the camera — sparks where two ripples cross
  float lane = exp(-pow((sc.x - 0.5) / (0.035 + 0.11 * t), 2.0));
  float spark = smoothstep(0.3, 0.7, n1.x * n2.y + n1.y * n2.x + 0.55 * n.y);
  float sheen = 0.5 + 0.5 * n.y;
  c += uSun * lane * (spark * 1.5 + sheen * 0.2) * (mix(0.85, 0.7, uNight) / (1.0 + t * 0.5));
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

// ---- THE CLOUDS (the soft pass, over the water): camera-facing quads (the camera never turns: they all face one way), ONE instanced
// draw, far layer first. A cloud lives in a tile of the world that wraps around the camera (it fades at the wrap — never a pop).
const CLOUD_V = `attribute vec3 aBase; attribute vec4 aInfo; attribute vec4 aCell;
uniform vec3 uCam; uniform vec3 uUp; uniform vec2 uTile; uniform float uT;
varying vec2 vUv; varying vec2 vQ; varying float vA;
void main() {
  vec2 rel = mod(aBase.xz + vec2(aInfo.z * uT, aInfo.z * uT * 0.3) - uCam.xz + 0.5 * uTile, uTile) - 0.5 * uTile;
  vec3 mid = vec3(uCam.x + rel.x, aBase.y, uCam.z + rel.y);
  vec3 w = mid + vec3(position.x * aInfo.x, 0.0, 0.0) + uUp * (position.y * aInfo.y);
  vec2 e = 1.0 - smoothstep(0.4, 0.5, abs(rel) / uTile);
  vA = e.x * e.y * aInfo.w;
  vQ = uv; vUv = aCell.xy + uv * aCell.zw;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
const CLOUD_F = `uniform sampler2D tC; uniform vec3 uLit; uniform vec3 uShade; uniform vec3 uGlow; uniform float uNight;
varying vec2 vUv; varying vec2 vQ; varying float vA;
void main() {
  float a = texture2D(tC, vUv).r;
  float alpha = smoothstep(0.02, 0.42, a) * vA;
  float lit = smoothstep(0.3, 0.95, a);
  // DAY: pastel bodies, their tops lit gold · NIGHT: dark bodies lit pink / violet FROM BELOW by the city
  vec3 day = mix(uShade, uLit, clamp(0.18 + 0.82 * vQ.y, 0.0, 1.0) * (0.62 + 0.38 * lit));
  vec3 night = mix(uShade * (0.75 + 0.35 * lit), uGlow, (1.0 - smoothstep(0.0, 0.5, vQ.y)) * (0.25 + 0.4 * lit));
  gl_FragColor = vec4(mix(day, night, uNight), alpha);
  #include <colorspace_fragment>
}`;

// ---- the piers + THE PLACEHOLDER BRIDGE's towers + cables: ONE instanced box. A pier sinks into the clouds (it fades with its depth).
const PART_V = `attribute float aKind; uniform vec3 uSunDir;
varying float vY; varying float vLight; varying float vKind; varying vec2 vCu;
void main() { vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vY = w.y; vKind = aKind; vCu = vec2(w.x + w.z, w.y) / ${TILE_C.toFixed(1)};
  vec3 n = normalize(mat3(modelMatrix * instanceMatrix) * normal); vLight = 0.5 + 0.5 * max(dot(n, uSunDir), 0.0) + 0.12 * n.y;
  gl_Position = projectionMatrix * viewMatrix * w; }`;
const PART_F = `uniform vec3 uPier; uniform vec3 uTower; uniform vec3 uCable; uniform vec3 uHaze; uniform float uNight; uniform sampler2D tConc;
varying float vY; varying float vLight; varying float vKind; varying vec2 vCu;
void main() {
  float a = smoothstep(-34.0, -9.0, vY);
  float conc = 0.4 + 0.85 * texture2D(tConc, vCu).g;                         // (the concrete's own picture on the piers + the towers)
  // 0 a pier · 1 a tower (lit like the deck's walls) · 2 a cable (by night a neon line: unlit)
  vec3 c = vKind < 0.5 ? uPier * vLight * conc : vKind < 1.5 ? uTower * vLight * conc : uCable * mix(vLight, 1.0, uNight);
  c = mix(uHaze, c, a * 0.7 + 0.3);
  gl_FragColor = vec4(c, a);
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

// ---- THE ROADSIDE (P2B): the lamps + the signs' frames (ONE material: a piece's `aTone` — 0 the pole / posts, lit · 1 the lamp's glass,
// unlit · 2 the sign's own panel, dark) · the glow's twin of the lamps (the glass alone: the pole is black — it hides what is behind it) ·
// the lamps' pools on the road · the chevrons' faces
const PROP_V = `attribute float aTone; uniform vec3 uSunDir; varying float vL; varying float vT;
void main() { mat4 m = modelMatrix * instanceMatrix; vec3 n = normalize(mat3(m) * normal); vL = 0.42 + 0.58 * max(dot(n, uSunDir), 0.0) + 0.1 * n.y; vT = aTone;
  gl_Position = projectionMatrix * viewMatrix * m * vec4(position, 1.0); }`;
const PROP_F = `uniform vec3 uPole; uniform vec3 uGlass; uniform vec3 uDark; varying float vL; varying float vT;
void main() { vec3 c = vT < 0.5 ? uPole * vL : vT < 1.5 ? uGlass : uDark * vL; gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;
const PROP_GLOW_F = `uniform vec3 uGlass; varying float vL; varying float vT;
void main() { gl_FragColor = vec4(vT > 0.5 && vT < 1.5 ? uGlass : vec3(0.0), 1.0);
  #include <colorspace_fragment>
}`;
const POOL_V = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }';
const POOL_F = `uniform vec3 uCol; varying vec2 vUv;
void main() { float r = length(vUv * 2.0 - 1.0);
  float deck = smoothstep(-1.25, -0.75, (vUv.y * 2.0 - 1.0) * ${POOL_R.toFixed(1)});      // (on the DECK only: nothing lit past the barrier's foot)
  gl_FragColor = vec4(uCol * pow(max(1.0 - r, 0.0), 1.7) * deck, 1.0);
  #include <colorspace_fragment>
}`;
// (a face: column = sharp | hairpin, row = night | day; a corner that bends LEFT mirrors the arrows)
const FACE_V = `attribute float aDir; uniform float uNight; varying vec2 vUv;
void main() { float u = aDir < 0.0 ? 1.0 - uv.x : uv.x; vUv = vec2((u + step(1.5, abs(aDir))) * 0.5, (uv.y + 1.0 - uNight) * 0.5);
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }`;
const FACE_F = `uniform sampler2D tSign; uniform float uK; varying vec2 vUv;
void main() { gl_FragColor = vec4(texture2D(tSign, vUv).rgb * uK, 1.0);
  #include <colorspace_fragment>
}`;

/** THE CLOUDS' three layers: [depth (m, below the deck's 0), how many, width least … most (m), drift (m / s), opacity, wisps (0 … 1: the share)] — far first */
// (the tile is sized for a wide desktop window; an upright phone sees a twentieth of it — so the field is DENSE: about a third of the
//  view is cloud, the water shows through the rest)
const CLOUD_LAYERS = [[-54, 6, 80, 120, 0.5, 0.74, 0.55], [-33, 11, 48, 76, 0.9, 0.88, 0.3], [-16, 22, 26, 44, 1.5, 0.95, 0.15]];
const CLOUD_N = CLOUD_LAYERS.reduce((a, l) => a + l[1], 0), TILE_X = 300, TILE_Z = 380;

export function createView({ canvas, car: car0, props, antialias = null, glow: glowMode = '', calm = false }) {
  /** THE CALM CAMERA (P2B — `?cam=calm`, a lab switch to test the owner's possible motion sickness; the normal camera is unchanged):
   *  HALF the sideways lead (× 0.36, ± 5.5 m — normal × 0.62, ± 11 m) · the lead itself EASES IN (4.5 a second, on top of the
   *  camera's own follow — normal: none, the lead jumps with the road) · NO SHAKE at OUT · the car's body does not roll in a slide */
  const CALM = !!calm, LEAD_K = CALM ? 0.36 : 0.62, LEAD_MAX = CALM ? 5.5 : 11, LEAD_EASE = 4.5;
  /** `?glow=p2a` — THE GHOSTING as P2A shipped it (the lab's A/B + the proof that the ghost test SEES it): the twins' places left to three.js, no occluders */
  const GLOW_OLD = glowMode === 'p2a', GLOW_FLAT = GLOW_OLD || glowMode === 'flat';      // (`?glow=flat` = the twins in place, no occluders: the depth pre-pass's A/B)
  const devDpr = Math.min(window.devicePixelRatio || 1, 3);
  // (NO MSAA ON A SHARP SCREEN — the site's 3D games' rule: a 2× / 3× phone's own pixels are the antialiasing)
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: antialias == null ? devDpr < 2 : !!antialias, powerPreference: 'high-performance', alpha: false });
  renderer.info.autoReset = false;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;            // (a frame is three passes now: the sun's map is drawn ONCE, for the main picture)
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x000000, 150, 340);
  const cam = new THREE.PerspectiveCamera(46, 1, 4, 900);
  const PITCH = 58 * Math.PI / 180;
  let camDist = 76, look = 'night', L = LOOKS.night, w = 1, h = 1, dpr = 1, pxW = 1, pxH = 1;

  // ---- the lights (on every layer: a pass that saw no lights would re-key every material — the other games' rule)
  const hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight();
  const SUN_DIR = new THREE.Vector3(-0.45, 0.78, 0.42).normalize();
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.near = 10; sun.shadow.camera.far = 160; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
  const sc = sun.shadow.camera; sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; sc.updateProjectionMatrix();
  hemi.layers.enableAll(); sun.layers.enableAll();
  scene.add(hemi, sun, sun.target);

  // ---- THE SKY: the stages' pictures (a look's four — asked for by warm(), uploaded there: nothing is decoded or uploaded in a run)
  const skyTex = { night: [null, null, null, null], day: [null, null, null, null] };
  const blank = new THREE.DataTexture(new Uint8Array([20, 12, 40, 255]), 1, 1); blank.colorSpace = THREE.SRGBColorSpace; blank.needsUpdate = true;
  const flat = new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1); flat.needsUpdate = true;
  const skyU = { tA: { value: blank }, tB: { value: blank }, uFade: { value: 1 }, uBand: { value: 0.2 }, uHRow: { value: 0.76 }, uTop: { value: 0 } };
  const nightU = { value: 1 }, hazeU = { value: new THREE.Color() }, timeU = { value: 0 }, camU = { value: new THREE.Vector3() };
  const softRT = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, stencilBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, colorSpace: THREE.SRGBColorSpace });
  const backM = new THREE.ShaderMaterial({ vertexShader: BACK_V, fragmentShader: BACK_F, depthTest: false, depthWrite: false, fog: false,
    uniforms: { ...skyU, tSoft: { value: softRT.texture }, uHaze: hazeU } });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), backM);
  back.frustumCulled = false; back.renderOrder = -100; scene.add(back);
  // ---- THE WATER
  const waterU = { ...skyU, tN: { value: flat }, uT: timeU, uNight: nightU, uRes: { value: new THREE.Vector2(4, 4) }, uSea: { value: new THREE.Color() }, uSun: { value: new THREE.Color() } };
  const water = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ vertexShader: WATER_V, fragmentShader: WATER_F, uniforms: waterU, depthTest: false, depthWrite: false }));
  // THE SOFT PASS's own scene: the water + the clouds, nothing else (no light, no walk through the road's objects — a pass's own cost
  // in three.js is paid per object it has to look at)
  const soft = new THREE.Scene();
  water.position.y = WATER_Y; water.frustumCulled = false; water.renderOrder = -10; soft.add(water);
  // ---- THE CLOUDS
  const cloudG = new THREE.InstancedBufferGeometry();
  { const q = new THREE.PlaneGeometry(1, 1); cloudG.index = q.index; cloudG.setAttribute('position', q.attributes.position); cloudG.setAttribute('uv', q.attributes.uv); }
  const cBase = new Float32Array(CLOUD_N * 3), cInfo = new Float32Array(CLOUD_N * 4), cCell = new Float32Array(CLOUD_N * 4);
  {
    let s = 9001, i = 0;
    const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; };
    const cells = CLOUD_ATLAS.cells, puffs = [], wisps = [];
    cells.forEach((c, k) => (c[2] ? wisps : puffs).push(k));
    for (const [y, n, w0, w1, drift, alpha, wispy] of CLOUD_LAYERS) for (let k = 0; k < n; k++, i++) {
      const list = rnd() < wispy ? wisps : puffs, cell = list[Math.floor(rnd() * list.length)], c = cells[cell];
      // (spread through the tile on a loose grid: never all in one corner, never in rows)
      const across = n > 12 ? 4 : 3, gx = (k % across + 0.1 + rnd() * 0.8) / across, gz = (Math.floor(k / across) + 0.1 + rnd() * 0.8) / Math.ceil(n / across);
      const wide = w0 + rnd() * (w1 - w0), tall = wide * 0.5 * c[1] / c[0];        // (a cell is 2 : 1 — the cloud keeps its own shape)
      cBase[i * 3] = gx * TILE_X; cBase[i * 3 + 1] = y - rnd() * 5; cBase[i * 3 + 2] = gz * TILE_Z;
      cInfo[i * 4] = wide; cInfo[i * 4 + 1] = tall; cInfo[i * 4 + 2] = drift * (0.7 + rnd() * 0.6); cInfo[i * 4 + 3] = alpha;
      // the cloud's own box inside its cell (its cell is mostly empty: the quad is the cloud, never the cell)
      const cw = 1 / CLOUD_ATLAS.cols, ch = 1 / CLOUD_ATLAS.rows, col = cell % CLOUD_ATLAS.cols, row = Math.floor(cell / CLOUD_ATLAS.cols);
      cCell[i * 4] = (col + (1 - c[0]) / 2) * cw; cCell[i * 4 + 1] = 1 - (row + (1 + c[1]) / 2) * ch; cCell[i * 4 + 2] = c[0] * cw; cCell[i * 4 + 3] = c[1] * ch;
    }
  }
  cloudG.setAttribute('aBase', new THREE.InstancedBufferAttribute(cBase, 3)); cloudG.setAttribute('aInfo', new THREE.InstancedBufferAttribute(cInfo, 4)); cloudG.setAttribute('aCell', new THREE.InstancedBufferAttribute(cCell, 4));
  cloudG.instanceCount = CLOUD_N;
  const cloudU = { tC: { value: blank }, uCam: camU, uUp: { value: new THREE.Vector3(0, Math.cos(PITCH), -Math.sin(PITCH)) }, uTile: { value: new THREE.Vector2(TILE_X, TILE_Z) }, uT: timeU, uNight: nightU,
    uLit: { value: new THREE.Color() }, uShade: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() } };
  const clouds = new THREE.Mesh(cloudG, new THREE.ShaderMaterial({ vertexShader: CLOUD_V, fragmentShader: CLOUD_F, uniforms: cloudU, transparent: true, depthTest: false, depthWrite: false }));
  clouds.frustumCulled = false; clouds.renderOrder = -5; soft.add(clouds);
  let cloudTex = null, rippleTex = null;

  // ---- THE ROAD: one window of samples, buffers made once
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
  const surfG = mk(2, true, false), wallG = mk(10, true, false), topG = mk(4, false, true);
  surfG.setAttribute('aLane', new THREE.BufferAttribute(new Float32Array(NS * 2 * 3), 3).setUsage(THREE.DynamicDrawUsage));
  // (plain stand-ins until the pictures are in — the SAME programs: a picture swapped in compiles nothing)
  const px1 = (r, g, b, a, srgb) => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, a]), 1, 1); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t; };
  const grey1 = px1(122, 121, 113, 178, true), conc1 = px1(184, 184, 184, 255, true), flat1 = px1(128, 128, 255, 255, false), flat2 = px1(128, 128, 255, 255, false);
  const roadU = { uNight: { value: 1 }, uGloss: { value: 1 }, uAsK: { value: 1 }, uCar: { value: new THREE.Vector2() }, uCarF: { value: new THREE.Vector2(0, -1) },
    uPink: { value: new THREE.Color(PINK).multiplyScalar(0.5) }, uCyan: { value: new THREE.Color(CYAN).multiplyScalar(0.5) }, uHead: { value: new THREE.Color(1, 0.9, 0.66).multiplyScalar(0.22) }, uTail: { value: new THREE.Color(1, 0.08, 0.05).multiplyScalar(0.5) } };
  const surfM = new THREE.MeshLambertMaterial({ map: grey1, normalMap: flat1 });
  surfM.normalScale.set(0.7, 0.7);
  surfM.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, roadU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aLane; varying vec3 vLane; varying vec3 vRW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLane = aLane; vRW = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${ROAD_PARS}`).replace('#include <map_fragment>', `#include <map_fragment>\n${ROAD_PAINT}`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${ROAD_GLOSS}`);
  };
  const wallM = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, map: conc1, normalMap: flat2 });
  wallM.normalScale.set(0.6, 0.6);
  const topDayM = new THREE.MeshLambertMaterial({ color: 0xfff6e6 });
  const topNightM = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  const topGlowM = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });      // (THE BLOOM PASS DRAWS TWINS: its own material)
  const road = new THREE.Group();
  const surf = new THREE.Mesh(surfG, surfM), wall = new THREE.Mesh(wallG, wallM), topDay = new THREE.Mesh(topG, topDayM), topNight = new THREE.Mesh(topG, topNightM), topGlow = new THREE.Mesh(topG, topGlowM);
  surf.receiveShadow = true; wall.castShadow = true; wall.receiveShadow = true;
  for (const m of [surf, wall, topDay, topNight]) { m.frustumCulled = false; road.add(m); }
  scene.add(road);
  // THE GLOW's own scene (the bloom's first pass): the TWINS only — the tubes' twin + the lamps' twin, each riding its original's place
  // (its world matrix is copied, never worked out). A pass that walks two objects, not the world.
  // THE GHOSTING (P2B — the owner's screenshots: glowing tube lines across the road + the sky, worst in a run's first seconds). THE CAUSE:
  // a twin's world matrix was COPIED from its original, but three.js (0.160) works a child's world matrix out again whenever its parent
  // was just updated — and a Scene with matrixAutoUpdate on is "just updated" every render (Object3D.updateMatrix sets
  // matrixWorldNeedsUpdate; updateMatrixWorld then FORCES every child, whatever its matrixWorldAutoUpdate says). So the glow was drawn with
  // the twin's own matrix — the identity: the tubes' glow WITHOUT THE ROAD WINDOW's PLACE (shifted by the window's origin: 24 m at the
  // start line, 0 at 24 m, then growing with every metre until it left the screen for good), the lamps' glow at the world's origin.
  // THE FIX: (1) the glow scene never works a matrix out (its own matrixWorldAutoUpdate off — the renderer checks it) and a twin carries
  // its original's world matrix in BOTH its matrices (a forced update gives the same answer); (2) the glow target has a DEPTH BUFFER and
  // the OCCLUDERS (the deck, the walls, the car's body, the bridge's towers, the lamp posts + signs) are drawn into it first, colour off:
  // no glow where the real tube is hidden. `?glow=p2a` = the old way.
  const glowScene = new THREE.Scene();
  if (!GLOW_OLD) { glowScene.matrixAutoUpdate = false; glowScene.matrixWorldAutoUpdate = false; }
  const occM = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, fog: false });
  // (ONE MATERIAL NEVER SERVES BOTH an instanced mesh and a plain one: three.js re-keys the material at every switch between the two —
  //  3 KB of garbage a switch, a megabyte a second. The instanced occluders have their own; so do the instanced shadow casters.)
  const occMI = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, fog: false });
  /** the twins (made once) + their originals: TW[i] rides TO[i] — its world matrix, this frame's, copied */
  const TW = [], TO = [];
  /** a twin in the glow's scene: an EMITTER (its own unlit material) or an OCCLUDER (occM: depth only, drawn first) */
  function ride(m, orig, occluder) {
    m.frustumCulled = false; m.matrixAutoUpdate = false; m.matrixWorldAutoUpdate = false; m.renderOrder = occluder ? -1 : 0;
    if (occluder && GLOW_FLAT) return m;
    glowScene.add(m); TW.push(m); TO.push(orig);
    return m;
  }
  function unride(m) { const i = TW.indexOf(m); if (i >= 0) { TW.splice(i, 1); TO.splice(i, 1); } glowScene.remove(m); }
  ride(topGlow, road, false);
  ride(new THREE.Mesh(surfG, occM), road, true); ride(new THREE.Mesh(wallG, occM), road, true);
  // the tubes' colours: pink on the left, cyan on the right (set once: the window only moves the positions)
  { const col = topG.attributes.color.array, P = new THREE.Color(PINK), C2 = new THREE.Color(CYAN);
    for (let s = 0; s < NS; s++) for (let v = 0; v < 4; v++) { const c = v < 2 ? P : C2, o = (s * 4 + v) * 3; col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b; } }

  // ---- the piers + the placeholder bridge's parts (a column, a cap, a tower leg, a cable — ONE instanced box)
  const partG = new THREE.BoxGeometry(1, 1, 1);
  const partKind = new Float32Array(MAX_PARTS);
  partG.setAttribute('aKind', new THREE.InstancedBufferAttribute(partKind, 1).setUsage(THREE.DynamicDrawUsage));
  const partU = { uSunDir: { value: SUN_DIR }, uPier: { value: new THREE.Color() }, uTower: { value: new THREE.Color() }, uCable: { value: new THREE.Color() }, uHaze: hazeU, uNight: nightU, tConc: { value: conc1 } };
  const parts = new THREE.InstancedMesh(partG, new THREE.ShaderMaterial({ vertexShader: PART_V, fragmentShader: PART_F, uniforms: partU, transparent: true }), MAX_PARTS);
  parts.frustumCulled = false; parts.count = 0; scene.add(parts);
  // (the towers hide a tube behind them: the parts' twin in the glow's depth — the SAME instance matrices, shared)
  const partsOcc = new THREE.InstancedMesh(partG, occMI, MAX_PARTS);
  partsOcc.instanceMatrix = parts.instanceMatrix; partsOcc.count = 0; ride(partsOcc, parts, true);

  // ---- THE ROADSIDE (P2B): the lamps, their pools, the signs' frames, the chevrons' faces — FOUR instanced meshes, placed by the road's
  // rebuild from the course's own samples; + their twins in the glow's scene (the same instance matrices, shared)
  const propU = { uSunDir: { value: SUN_DIR }, uPole: { value: new THREE.Color() }, uGlass: { value: new THREE.Color() }, uDark: { value: new THREE.Color() } };
  const propM = new THREE.ShaderMaterial({ vertexShader: PROP_V, fragmentShader: PROP_F, uniforms: propU });
  const lamps = new THREE.InstancedMesh(props.lamp, propM, MAX_LAMPS), signs = new THREE.InstancedMesh(props.sign, propM, MAX_SIGNS);
  const signTex = signTexture(), faceU = { tSign: { value: signTex }, uNight: nightU, uK: { value: 1 } };
  const signDir = new Float32Array(MAX_SIGNS);
  props.face.setAttribute('aDir', new THREE.InstancedBufferAttribute(signDir, 1).setUsage(THREE.DynamicDrawUsage));
  const faceM = new THREE.ShaderMaterial({ vertexShader: FACE_V, fragmentShader: FACE_F, uniforms: faceU, side: THREE.DoubleSide });
  const faces = new THREE.InstancedMesh(props.face, faceM, MAX_SIGNS);
  faces.instanceMatrix = signs.instanceMatrix;
  const poolU = { uCol: { value: new THREE.Color(0xffc478).multiplyScalar(0.2) } };
  const pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(POOL_R * 2, POOL_R * 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ vertexShader: POOL_V, fragmentShader: POOL_F, uniforms: poolU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), MAX_LAMPS);
  pools.renderOrder = 2;
  for (const m of [lamps, signs, faces, pools]) { m.frustumCulled = false; m.count = 0; scene.add(m); }
  lamps.castShadow = true; signs.castShadow = true;                          // (by day: a real shadow on the deck)
  lamps.customDepthMaterial = signs.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });   // (their own: see occMI)
  const lampsGlow = new THREE.InstancedMesh(props.lamp, new THREE.ShaderMaterial({ vertexShader: PROP_V, fragmentShader: PROP_GLOW_F, uniforms: propU }), MAX_LAMPS);
  lampsGlow.instanceMatrix = lamps.instanceMatrix; lampsGlow.count = 0; ride(lampsGlow, lamps, false);
  // (THE BLOOM PASS DRAWS TWINS — a twin has ITS OWN material: one drawn to the canvas AND into the glow's target is re-keyed twice a frame,
  //  the two have different output colour spaces)
  const facesGlow = new THREE.InstancedMesh(props.face, new THREE.ShaderMaterial({ vertexShader: FACE_V, fragmentShader: FACE_F, uniforms: faceU, side: THREE.DoubleSide }), MAX_SIGNS);
  facesGlow.instanceMatrix = signs.instanceMatrix; facesGlow.count = 0; ride(facesGlow, faces, false);
  const signsOcc = new THREE.InstancedMesh(props.sign, occMI, MAX_SIGNS);
  signsOcc.instanceMatrix = signs.instanceMatrix; signsOcc.count = 0; ride(signsOcc, signs, true);
  /** where the roadside's lights are (the ghost test's eyes): the lamps' glass, then the signs' faces — x, y, z a light */
  const LP = new Float32Array((MAX_LAMPS + MAX_SIGNS) * 3), ONE3 = new THREE.Vector3(1, 1, 1);

  // ---- the skid trails
  const skidG = new THREE.BufferGeometry();
  const skP = new Float32Array(SKID * 2 * 4 * 3), skT = new Float32Array(SKID * 2 * 4).fill(-100);
  skidG.setAttribute('position', new THREE.BufferAttribute(skP, 3).setUsage(THREE.DynamicDrawUsage));
  skidG.setAttribute('aT', new THREE.BufferAttribute(skT, 1).setUsage(THREE.DynamicDrawUsage));
  { const idx = new Uint16Array(SKID * 2 * 6); for (let q = 0; q < SKID * 2; q++) { const a = q * 4, o = q * 6; idx[o] = a; idx[o + 1] = a + 2; idx[o + 2] = a + 1; idx[o + 3] = a + 1; idx[o + 4] = a + 2; idx[o + 5] = a + 3; } skidG.setIndex(new THREE.BufferAttribute(idx, 1)); }
  const skidU = { uT: timeU, uNight: nightU, uPaint: { value: new THREE.Color(0xff2fa0) } };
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
  const lampGlowM = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }), carOcc = [];
  function setCar(c) {
    if (car) { scene.remove(car.group); if (lampGlow) unride(lampGlow); for (const m of carOcc) unride(m); carOcc.length = 0; }
    car = c; car.group.rotation.order = 'YXZ';
    car.paint.color.copy(paintC);
    lampGlow = ride(new THREE.Mesh(car.lamps.geometry, lampGlowM), car.lamps, false);
    // (the car's body hides the tube it is in front of — at the wall, and when it leaves the deck over it)
    for (let i = 0; i < 2; i++) carOcc.push(ride(new THREE.Mesh(car.meshes[i].geometry, occM), car.meshes[i], true));
    scene.add(car.group);
    applyLook();
  }
  function setPaint(hex) { paintC.set(hex); skidU.uPaint.value.copy(paintC); if (car) { car.paint.color.copy(paintC); car.paint.emissive.copy(paintC).multiplyScalar(look === 'night' ? 0.42 : 0); } setGlowCol(6, paintC, 0.5); }

  const bloom = createBloom(renderer);
  // (the stage the palette was last painted for: [0] the stage, [1] the fade — a frame repaints it only when one moved)
  const PAL = new Float64Array([-1, -1]);
  function applyLook() {
    L = LOOKS[look];
    const night = look === 'night';
    hemi.color.set(L.hemiSky); hemi.groundColor.set(L.hemiGround); hemi.intensity = L.hemi;
    sun.color.set(L.sunColor); sun.intensity = L.sun; sun.castShadow = !night;
    renderer.shadowMap.enabled = !night;
    surfM.color.set(L.road); wallM.color.set(L.wall).multiplyScalar(L.concK); partU.uPier.value.set(L.pier); partU.uTower.value.set(L.tower); partU.uCable.value.set(L.cable);
    roadU.uNight.value = night ? 1 : 0; roadU.uAsK.value = L.asK;
    propU.uPole.value.set(L.pole); propU.uGlass.value.set(L.glass); propU.uDark.value.set(L.dark); pools.visible = night;
    topDay.visible = !night; topNight.visible = night; topGlow.visible = night; glow.visible = night;
    nightU.value = night ? 1 : 0;
    if (car) { car.lampMat.color.setScalar(night ? 1 : 0.62); if (lampGlow) lampGlow.visible = night; car.paint.emissive.copy(paintC).multiplyScalar(night ? 0.42 : 0); }
    setGlowCol(0, HEADC, 1); setGlowCol(1, HEADC, 1); setGlowCol(2, TAILC, 1); setGlowCol(3, TAILC, 1); setGlowCol(4, HEADC, 0.34); setGlowCol(5, HEADC, 0.34); setGlowCol(6, paintC, 0.5);
    PAL[0] = -1; layoutSky();
    // (a look change re-keys the lit materials once — never in a frame of play)
    scene.traverse(o => { if (o.material && o.material.isMaterial) o.material.needsUpdate = true; });
  }
  setCar(car0);

  // ---- THE SKY's place on the screen: the picture ACROSS the screen; the band = its rows down to the horizon. An upright phone shows
  // the whole sky at the picture's real size (1170 px of its 1280: never upscaled); where that would be taller than BAND_MAX of the
  // screen (a wide window), the band keeps to BAND_MAX and shows the picture's LOWER rows — the sun + the skyline. (The water's mirror
  // still climbs the whole picture.)
  function layoutSky() {
    const hRow = SKY[look][0].horizon / SKY_H, scale = pxW / SKY_W, whole = hRow * SKY_H * scale, band = Math.min(whole, BAND_MAX * pxH);
    skyU.uHRow.value = hRow; skyU.uBand.value = band / pxH; skyU.uTop.value = hRow * (1 - band / whole);
  }
  // ---- THE STAGE's PALETTE (sky-data.js — measured off each picture): the haze, the water's own colour, the sun's glitter, the clouds
  const cA = new THREE.Color(), cB = new THREE.Color(), WHITE = new THREE.Color(0xffffff);
  function paintStage(stage, fade) {
    const S = SKY[look], a = S[(((stage - 1) % 4) + 4) % 4], b = S[((stage % 4) + 4) % 4], T = skyTex[look], night = look === 'night';
    skyU.tA.value = T[(((stage - 1) % 4) + 4) % 4] || blank; skyU.tB.value = T[((stage % 4) + 4) % 4] || blank; skyU.uFade.value = fade;
    hazeU.value.copy(cA.set(a.hor)).lerp(cB.set(b.hor), fade); scene.fog.color.copy(hazeU.value);
    waterU.uSea.value.copy(cA.set(a.sea)).lerp(cB.set(b.sea), fade);
    waterU.uSun.value.copy(cA.set(a.sun)).lerp(cB.set(b.sun), fade);
    // the clouds: DAY — pastel bodies (the upper sky, lightened), tops lit by the sun's own colour · NIGHT — dark bodies (the upper sky),
    // lit from below by the colour of the sky at the horizon (the city's glow)
    cloudU.uShade.value.copy(cA.set(a.top)).lerp(cB.set(b.top), fade);
    cloudU.uLit.value.copy(cA.set(a.sun)).lerp(cB.set(b.sun), fade);
    cloudU.uGlow.value.copy(cA.set(a.hor)).lerp(cB.set(b.hor), fade);
    if (night) { cloudU.uShade.value.lerp(cA.set(a.mid), 0.3).multiplyScalar(0.8); cloudU.uGlow.value.lerp(WHITE, 0.1); }
    else { cloudU.uShade.value.lerp(cA.set(a.mid), 0.5).lerp(WHITE, 0.3); cloudU.uLit.value.lerp(WHITE, 0.55); }
  }

  // ---- the window: the road's samples → the ribbon, the piers, the bridge
  let C = null, base = -1e9, origin = new THREE.Vector3();
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S3 = new THREE.Vector3(), YUP = new THREE.Vector3(0, 1, 0), XAX = new THREE.Vector3(1, 0, 0);
  // a sample → its place (metres, three's axes: x right, z = −up-the-screen), its heading, its half width; before the road's first sample: straight back
  // (ZERO GARBAGE: every number that changes in a frame lives in a typed array or a local — a float written to a closure's variable or a
  //  fresh object's field is a new box on the heap, 20 KB a frame before this)
  const SM = new Float64Array(4), NUM = new Float64Array(2);          // SM: x, z, heading, half width · NUM: [0] the shake · [1] the calm camera's eased lead
  /** THE STUTTER METER's clocks (the lab reads them): [0] when the road's window was last rebuilt · [1] when a picture was last uploaded (ms) */
  const WORK = new Float64Array(2);
  function sample(k) {
    if (k < 0) { SM[0] = C.px[0] / FP; SM[1] = -(C.py[0] / FP + k * STEP_M); SM[2] = 0; SM[3] = C.pw[0] / FP; return; }
    const m = k & MASK; SM[0] = C.px[m] / FP; SM[1] = -C.py[m] / FP; SM[2] = C.ph[m] * RAD_A; SM[3] = C.pw[m] / FP;
  }
  // (the ribbon's writers — made once: a rebuild allocates nothing)
  function put(P, N, q, x, y, z, nx, ny, nz) { P[q] = x; P[q + 1] = y; P[q + 2] = z; N[q] = nx; N[q + 1] = ny; N[q + 2] = nz; }
  /** one box of the parts' mesh: its middle, its size, its turn about X (a cable's slope), its kind (0 a pier · 1 a tower · 2 a cable) */
  function part(i, x, y, z, sx, sy, sz, tilt, kind) {
    Q.setFromAxisAngle(XAX, tilt);
    M4.compose(V.set(x, y, z), Q, S3.set(sx, sy, sz)); parts.setMatrixAt(i, M4); partKind[i] = kind;
  }
  function rebuild(k0) {
    sample(k0); origin.set(SM[0], 0, SM[1]); road.position.copy(origin);
    const ox = SM[0], oz = SM[1];
    const sp = surfG.attributes.position.array, sn = surfG.attributes.normal.array, su = surfG.attributes.uv.array;
    const wp = wallG.attributes.position.array, wn = wallG.attributes.normal.array, tp = topG.attributes.position.array, tn = topG.attributes.normal.array;
    const sl = surfG.attributes.aLane.array, wu = wallG.attributes.uv.array, reach = LAMP_HEAD.reach, headY = LAMP_HEAD.y;
    let np = 0, bridge = -1, nl = 0, ng = 0;
    for (let s = 0; s < NS; s++) {
      const k = k0 + s; sample(k);
      const sx = SM[0], sz = SM[1], sa = SM[2], rx = Math.cos(sa), rz = Math.sin(sa), x = sx - ox, z = sz - oz, e = SM[3] + SHOULDER, o = e + WALL_T;
      // the surface: left edge, right edge
      let i = s * 6;
      sp[i] = x - rx * e; sp[i + 1] = 0; sp[i + 2] = z - rz * e; sp[i + 3] = x + rx * e; sp[i + 4] = 0; sp[i + 5] = z + rz * e;
      sn[i] = 0; sn[i + 1] = 1; sn[i + 2] = 0; sn[i + 3] = 0; sn[i + 4] = 1; sn[i + 5] = 0;
      // the asphalt tiles in the WORLD (it never bends with the road); THE PAINT rides its own numbers: metres from the centre line ·
      // the rule's half width · metres along
      su[s * 4] = (sx - rx * e) / TILE_A; su[s * 4 + 1] = (sz - rz * e) / TILE_A; su[s * 4 + 2] = (sx + rx * e) / TILE_A; su[s * 4 + 3] = (sz + rz * e) / TILE_A;
      sl[i] = -e; sl[i + 1] = SM[3]; sl[i + 2] = k * STEP_M; sl[i + 3] = e; sl[i + 4] = SM[3]; sl[i + 5] = k * STEP_M;
      // the walls: [left outer: bottom, top] [left inner: top, bottom] [right inner: bottom, top] [right outer: top, bottom] [underside: left, right]
      i = s * 30;
      put(wp, wn, i, x - rx * o, -DECK_T, z - rz * o, -rx, 0, -rz); put(wp, wn, i + 3, x - rx * o, WALL_H, z - rz * o, -rx, 0, -rz);
      put(wp, wn, i + 6, x - rx * e, WALL_H, z - rz * e, rx, 0, rz); put(wp, wn, i + 9, x - rx * e, 0, z - rz * e, rx, 0, rz);
      put(wp, wn, i + 12, x + rx * e, 0, z + rz * e, -rx, 0, -rz); put(wp, wn, i + 15, x + rx * e, WALL_H, z + rz * e, -rx, 0, -rz);
      put(wp, wn, i + 18, x + rx * o, WALL_H, z + rz * o, rx, 0, rz); put(wp, wn, i + 21, x + rx * o, -DECK_T, z + rz * o, rx, 0, rz);
      put(wp, wn, i + 24, x - rx * o, -DECK_T, z - rz * o, 0, -1, 0); put(wp, wn, i + 27, x + rx * o, -DECK_T, z + rz * o, 0, -1, 0);
      // (the concrete: along the road · up the wall — in tiles)
      const ua = k * STEP_M / TILE_C, j = s * 20;
      wu[j] = ua; wu[j + 1] = 0; wu[j + 2] = ua; wu[j + 3] = V_TOP; wu[j + 4] = ua; wu[j + 5] = V_TOP + V_T; wu[j + 6] = ua; wu[j + 7] = V_TOP + V_T + V_IN; wu[j + 8] = ua; wu[j + 9] = 0;
      wu[j + 10] = ua; wu[j + 11] = V_IN; wu[j + 12] = ua; wu[j + 13] = V_IN + V_T; wu[j + 14] = ua; wu[j + 15] = V_IN + V_T + V_TOP; wu[j + 16] = ua; wu[j + 17] = 0; wu[j + 18] = ua; wu[j + 19] = (o + o) / TILE_C;
      // the barrier tops: left (outer, inner), right (inner, outer)
      i = s * 12;
      const ty = WALL_H + 0.02;
      put(tp, tn, i, x - rx * o, ty, z - rz * o, 0, 1, 0); put(tp, tn, i + 3, x - rx * e, ty, z - rz * e, 0, 1, 0); put(tp, tn, i + 6, x + rx * e, ty, z + rz * e, 0, 1, 0); put(tp, tn, i + 9, x + rx * o, ty, z + rz * o, 0, 1, 0);
      const onBridge = k >= 0 && k < C.n && C.pb[k & MASK] === 1;
      if (onBridge && bridge < 0) bridge = k;
      if (k >= 0 && k < C.n) {
        // THE CHEVRONS (the course's own `pt`: the same for every player): a sign on the OUTSIDE of the corner, facing the oncoming car
        const pt = C.pt[k & MASK];
        if (pt !== 0 && ng < MAX_SIGNS) {
          const d = (o - 0.6 + SIGN_HALF) * (pt > 0 ? -1 : 1), gx = sx + rx * d, gz = sz + rz * d;
          Q.setFromAxisAngle(YUP, Math.PI / 2 - sa * SIGN_YAW);
          M4.compose(V.set(gx, SIGN_Y, gz), Q, ONE3); signs.setMatrixAt(ng, M4); signDir[ng] = pt;
          LP[(MAX_LAMPS + ng) * 3] = gx; LP[(MAX_LAMPS + ng) * 3 + 1] = SIGN_Y + FACE.y; LP[(MAX_LAMPS + ng) * 3 + 2] = gz;
          ng++;
        }
        // THE STREET LAMPS: one a side every 48 m, the two sides staggered (none on a bridge: it has its towers); its arm over the edge line
        const lm = k % LAMP_EVERY;
        if (!onBridge && (lm === 0 || lm === LAMP_EVERY / 2) && nl < MAX_LAMPS) {
          const sd = lm === 0 ? -1 : 1, d = (e + WALL_T / 2) * sd, lx = sx + rx * d, lz = sz + rz * d, hx = lx - rx * sd * reach, hz = lz - rz * sd * reach;
          Q.setFromAxisAngle(YUP, Math.atan2(rx * sd, rz * sd));
          M4.compose(V.set(lx, WALL_H, lz), Q, ONE3); lamps.setMatrixAt(nl, M4);
          M4.compose(V.set(hx, 0.05, hz), Q, ONE3); pools.setMatrixAt(nl, M4);
          LP[nl * 3] = hx; LP[nl * 3 + 1] = WALL_H + headY; LP[nl * 3 + 2] = hz;
          nl++;
        }
      }
      // a pier under the deck every 32 m: a column + a cap beam across (a bridge hangs: none under it)
      if (!onBridge && ((k % PIER_EVERY) + PIER_EVERY) % PIER_EVERY === 0 && np < MAX_PIERS * 2) {
        Q.setFromAxisAngle(YUP, -sa);
        M4.compose(V.set(sx, (PIER_FOOT - DECK_T) / 2 - 1, sz), Q, S3.set(3.2, -PIER_FOOT - DECK_T + 2, 3.2)); parts.setMatrixAt(np, M4); partKind[np] = 0;
        M4.compose(V.set(sx, -DECK_T - 0.9, sz), Q, S3.set(o * 2 - 1.5, 1.8, 2.6)); parts.setMatrixAt(np + 1, M4); partKind[np + 1] = 0;
        np += 2;
      }
    }
    // THE PLACEHOLDER BRIDGE (the first bridge in the window): it runs straight up the screen (the course's rule), so its whole length
    // is known from its first sample + its stage's row — two towers (a leg either side of the deck), the main cables between them,
    // the back stays down to the deck at both ends. Plain boxes: P2B builds the real one.
    if (bridge >= 0 && np + 12 <= MAX_PARTS) {
      let b0 = bridge;
      for (let g = 0; g < 320 && b0 > 0 && C.pb[(b0 - 1) & MASK] === 1; g++) b0--;
      const len = stageRow(C.pg[b0 & MASK] + C.T.from)[COL.b] * PER_M * STEP_M, m = b0 & MASK, bx = C.px[m] / FP, bz = -C.py[m] / FP;
      const side = C.pw[m] / FP + SHOULDER + WALL_T + TOWER_W / 2 + 0.4, zA = bz - len * 0.22, zB = bz - len * 0.78, top = TOWER_H - CABLE_T;
      const stay = len * 0.22, slope = Math.atan2(top, stay), stayLen = Math.hypot(top, stay);
      for (let sd = -1; sd <= 1; sd += 2) {
        const x = bx + sd * side;
        part(np++, x, (TOWER_H + PIER_FOOT) / 2, zA, TOWER_W, TOWER_H - PIER_FOOT, TOWER_W, 0, 1);
        part(np++, x, (TOWER_H + PIER_FOOT) / 2, zB, TOWER_W, TOWER_H - PIER_FOOT, TOWER_W, 0, 1);
        part(np++, x, top, (zA + zB) / 2, CABLE_T, CABLE_T, zA - zB, 0, 2);                                // the main cable, tower to tower
        part(np++, x, top / 2, bz - stay / 2, CABLE_T, CABLE_T, stayLen, slope, 2);                        // the near stay
        part(np++, x, top / 2, bz - len + stay / 2, CABLE_T, CABLE_T, stayLen, -slope, 2);                 // the far stay
      }
    }
    surfG.attributes.position.needsUpdate = true; surfG.attributes.normal.needsUpdate = true; wallG.attributes.position.needsUpdate = true; wallG.attributes.normal.needsUpdate = true; topG.attributes.position.needsUpdate = true; topG.attributes.normal.needsUpdate = true;
    surfG.attributes.uv.needsUpdate = true; surfG.attributes.aLane.needsUpdate = true; wallG.attributes.uv.needsUpdate = true;
    lamps.count = nl; pools.count = nl; lampsGlow.count = nl; signs.count = ng; faces.count = ng; facesGlow.count = ng; signsOcc.count = ng;
    lamps.instanceMatrix.needsUpdate = true; pools.instanceMatrix.needsUpdate = true; signs.instanceMatrix.needsUpdate = true; props.face.attributes.aDir.needsUpdate = true;
    parts.count = np; parts.instanceMatrix.needsUpdate = true; partG.attributes.aKind.needsUpdate = true;
    WORK[0] = performance.now();
  }

  // ---- the camera: fixed orientation; its target is smoothed, the car never is
  const tgt = new THREE.Vector3(), want = new THREE.Vector3();
  let tgtSet = false;
  cam.rotation.order = 'YXZ'; cam.rotation.set(-PITCH, 0, 0);
  function fit() {
    const t = Math.tan(cam.fov * Math.PI / 360), aspect = w / h;
    // 30 m of road across on an upright phone; never less than 52 m up the screen on a wide one
    camDist = Math.max(30 / (2 * t * aspect), 52 / (2 * t));
    cam.aspect = aspect; cam.far = camDist + 900; cam.updateProjectionMatrix();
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
  /** a picture → a texture ON THE GPU (uploaded now: the warm-up's work, never a frame's) */
  function upload(im, srgb, repeat, mips, aniso = 1) {
    const t = new THREE.Texture(im);
    t.anisotropy = Math.min(aniso, renderer.capabilities.getMaxAnisotropy());
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.wrapS = t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    t.generateMipmaps = mips; t.minFilter = mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.magFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    renderer.initTexture(t);
    WORK[1] = performance.now();
    return t;
  }
  const meter = { calls: 0, tris: 0 };
  let testBox = null, roadIn = false, roadPics = 0;
  const view = {
    canvas, renderer, scene,
    size(W, H, capDpr = 3) {
      w = Math.max(1, W); h = Math.max(1, H); dpr = Math.min(devDpr, capDpr);
      renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
      pxW = Math.round(w * dpr); pxH = Math.round(h * dpr);
      // THE SOFT PASS at half the canvas · the bloom's targets at CSS size (never the phone's 3×: a blur has no use for it)
      softRT.setSize(Math.max(2, pxW >> 1), Math.max(2, pxH >> 1)); waterU.uRes.value.set(softRT.width, softRT.height);
      const gd = Math.min(dpr, 2);
      bloom.size(Math.round(w * gd), Math.round(h * gd));
      fit(); layoutSky();
    },
    /**
     * EVERYTHING BUILT + UPLOADED BEHIND THE OPENING (FREEFALL's rule): the look's four sky stages, the clouds' atlas, the ripple map —
     * decoded off the frame, uploaded here. The lab then draws a frame of every pass before the first drive (its programs compile there).
     * A picture that will not load leaves its plain stand-in (the page still drives).
     */
    async warm(l = look) {
      const jobs = [];
      for (let i = 0; i < 4; i++) if (!skyTex[l][i]) jobs.push(loadPicture(`${SKY_URL}${SKY[l][i].file}?v=${ART_REV}`).then(im => { skyTex[l][i] = upload(im, true, false, true); }, () => {}));
      if (!cloudTex) jobs.push(loadPicture(`${SKY_URL}${CLOUD_ATLAS.file}?v=${ART_REV}`).then(im => { cloudTex = upload(im, false, false, true); cloudU.tC.value = cloudTex; }, () => {}));
      if (!rippleTex) jobs.push(loadPicture(`${WATER_URL}?v=${ART_REV}`).then(im => { rippleTex = upload(im, false, true, true); waterU.tN.value = rippleTex; }, () => {}));
      // THE ROAD's pictures (P2B): the asphalt (its colour + its roughness in the alpha), its normal map, the concrete + its normal map
      // — and the chevrons' own picture, uploaded here too. A picture that will not load leaves its plain stand-in.
      if (!roadIn) {
        const one = (file, srgb, set) => loadPicture(`${ROAD_URL}${file}?v=${ROAD_REV}`).then(im => { set(upload(im, srgb, true, true, 8)); roadPics++; }, () => {});
        jobs.push(one('asphalt.webp', true, t => { surfM.map = t; }), one('asphalt-normal.webp', false, t => { surfM.normalMap = t; }), one('concrete.webp', true, t => { wallM.map = t; partU.tConc.value = t; }), one('concrete-normal.webp', false, t => { wallM.normalMap = t; }));
        renderer.initTexture(signTex); WORK[1] = performance.now();
        roadIn = true;
      }
      await Promise.all(jobs);
      PAL[0] = -1;
      return skyTex[l].every(Boolean) && !!cloudTex && !!rippleTex && roadPics === 4;
    },
    setLook(l) { if (l !== look && LOOKS[l]) { look = l; applyLook(); } },
    look: () => look,
    setPaint, setCar,
    /** a new run: its road */
    reset(course) { C = course; base = -1e9; tgtSet = false; NUM[0] = 0; NUM[1] = 0; skT.fill(-100); skidG.attributes.aT.needsUpdate = true; skOn = false; },
    /** the car is out: a short shake */
    bump() { if (!CALM) NUM[0] = 1; },
    /**
     * ONE FRAME. d = the drawn car, a typed record (DRAWN — the lab writes it, never a new object): x, y (metres, the engine's axes), h, v
     * (radians, clockwise from up), idx (its sample), spd (m / s), out (0 | 1), t (seconds — the picture's clock), dt (seconds since the
     * last frame), stage (the sky's stage: GEAR UPs behind the car), fade (0 … 1: how far the crossfade INTO that stage has come).
     */
    frame(d, plain = false) {
      renderer.info.reset();
      const dx0 = d[DRAWN.x], dy0 = d[DRAWN.y], dh = d[DRAWN.h], dv = d[DRAWN.v], didx = d[DRAWN.idx], dspd = d[DRAWN.spd], dout = d[DRAWN.out], dt0 = d[DRAWN.t], dt = d[DRAWN.dt];
      const dstage = d[DRAWN.stage], dfade = d[DRAWN.fade];
      const k0 = Math.floor(didx / CHUNK) * CHUNK - BACK;
      if (k0 !== base) { base = k0; rebuild(k0); }
      if (dstage !== PAL[0] || dfade !== PAL[1]) { PAL[0] = dstage; PAL[1] = dfade; paintStage(dstage, dfade); }
      // the car — where the latest tick put it, never smoothed
      const cx = dx0, cz = -dy0, slip = dh - dv;
      car.group.position.set(cx, 0, cz); car.group.rotation.set(0, -dh, CALM ? 0 : Math.max(-0.09, Math.min(0.09, slip * 0.16)));
      const roll = dspd * dt / car.radius;
      for (let i = 0; i < 4; i++) car.wheels[i].rotation.x -= roll;
      // the camera: ahead of the car up the screen, leaning to where the road goes (the sample ~26 m on), eased
      sample(didx + 52);
      const leadNow = Math.max(-LEAD_MAX, Math.min(LEAD_MAX, (SM[0] - cx) * LEAD_K));
      if (CALM) NUM[1] = tgtSet ? NUM[1] + (leadNow - NUM[1]) * (1 - Math.exp(-dt * LEAD_EASE)) : leadNow;
      const lead = CALM ? NUM[1] : leadNow;
      want.set(cx + lead, 0, cz - camDist * 0.14);
      if (!tgtSet) { tgt.copy(want); tgtSet = true; }
      else { const k = 1 - Math.exp(-dt * 5.5); tgt.x += (want.x - tgt.x) * k; tgt.z += (want.z - tgt.z) * (1 - Math.exp(-dt * 14)); }
      NUM[0] *= Math.exp(-dt * 9);
      const sh = NUM[0] * 0.7;
      cam.position.set(tgt.x + Math.sin(dt0 * 71) * sh, Math.sin(PITCH) * camDist, tgt.z + Math.cos(PITCH) * camDist + Math.cos(dt0 * 53) * sh);
      camU.value.copy(tgt); timeU.value = dt0;
      water.position.x = Math.round(tgt.x / 40) * 40; water.position.z = Math.round(tgt.z / 40) * 40;
      // the sun rides with the car (its shadow map covers the road around it)
      if (look === 'day') { sun.target.position.set(cx, 0, cz); sun.position.set(cx + SUN_DIR.x * 80, SUN_DIR.y * 80, cz + SUN_DIR.z * 80); }
      else { sun.position.copy(SUN_DIR).multiplyScalar(80); }
      // the skid trails: a quad a frame from each rear wheel while the car slides (its REAL wheels: the model's hubs, turned by the heading)
      const ch = Math.cos(dh), shh = Math.sin(dh), sliding = (slip > 0.1 || slip < -0.1) && !dout;
      roadU.uCar.value.set(cx, cz); roadU.uCarF.value.set(shh, -ch);            // (NIGHT GLOSS: where the car's lamps lie on the wet deck)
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
      // THE SOFT PASS — the water + the clouds, at half size (before the main picture: a tiled GPU never breaks its canvas pass off)
      renderer.setRenderTarget(softRT); renderer.render(soft, cam); renderer.setRenderTarget(null);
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
        // the twins ride their originals (the car's lamps, the road's tubes): this frame's world matrices, copied
        car.group.updateMatrixWorld(); road.updateMatrixWorld();
        for (let i = 0; i < TW.length; i++) { TW[i].matrixWorld.copy(TO[i].matrixWorld); if (!GLOW_OLD) TW[i].matrix.copy(TO[i].matrixWorld); }
        partsOcc.count = parts.count;
        bloom.prepare(glowScene, cam);
      } else renderer.shadowMap.needsUpdate = true;                                // (the sun's map: once, in the main picture's render)
      renderer.render(scene, cam);
      if (look === 'night' && !plain) bloom.composite();
      meter.calls = renderer.info.render.calls; meter.tris = renderer.info.render.triangles;
    },
    meter,
    /** THE STUTTER METER's eyes: when the road was last rebuilt · when a picture was last uploaded (ms) · the programs compiled so far */
    work: WORK,
    programs: () => (renderer.info.programs ? renderer.info.programs.length : 0),
    info: () => ({ look, dpr, w, h, pxW, pxH, softW: softRT.width, softH: softRT.height, camDist, calls: meter.calls, tris: meter.tris, carTris: car.tris, parts: parts.count,
      band: skyU.uBand.value, skyTop: skyU.uTop.value, skyScale: pxW / SKY_W, fade: skyU.uFade.value, stage: PAL[0], clouds: CLOUD_N, lamps: lamps.count, signs: signs.count, roadPics, props: !!props.real, sky: skyTex[look].filter(Boolean).length, cloudsIn: !!cloudTex, ripplesIn: !!rippleTex, programs: renderer.info.programs ? renderer.info.programs.length : 0, textures: renderer.info.memory.textures }),
    /** THE GHOST TEST's eyes: how far each twin's world matrix (as the glow pass DREW it) is from its original's — 0 = it rides it;
     *  + the colours that glow (sRGB 0 … 255: what a visible glow source looks like in the picture) */
    twins: () => TW.map((m, i) => { let d = 0; const a = m.matrixWorld.elements, b = TO[i].matrixWorld.elements; for (let k = 0; k < 16; k++) d = Math.max(d, Math.abs(a[k] - b[k])); return { occluder: m.material === occM || m.material === occMI, off: d }; }),
    glowColors: () => [[PINK >> 16, (PINK >> 8) & 255, PINK & 255], [CYAN >> 16, (CYAN >> 8) & 255, CYAN & 255]],
    /** … and where the roadside's small lights stand on screen (px): the lamps' glass, the chevrons' faces — [x, y, 0 a lamp | the sign's `pt`] */
    lights: () => { const out = []; for (let i = 0; i < MAX_LAMPS + MAX_SIGNS; i++) { if (i < MAX_LAMPS ? i >= lamps.count : i - MAX_LAMPS >= signs.count) continue; V.set(LP[i * 3], LP[i * 3 + 1], LP[i * 3 + 2]).project(cam); if (V.z < 1) out.push([(V.x + 1) / 2 * w, (1 - V.y) / 2 * h, i < MAX_LAMPS ? 0 : signDir[i - MAX_LAMPS]]); } return out; },
    signTex,
    glowMode: GLOW_OLD ? 'p2a' : GLOW_FLAT ? 'flat' : 'occluded', calm: CALM,
    /** the camera's target on the ground (metres: x right, z = −up the screen) — the camera test's eyes */
    camAt: () => [tgt.x, tgt.z],
    /** … and where the camera itself stands (x, z) — its shake is its distance from its own line */
    camPos: () => [cam.position.x, cam.position.z],
    /** THE GHOST TEST's wall: a tall dark box across the road at (x, z) — it hides a stretch of both tubes in the main picture; with
     *  the occluders in, their glow is hidden with them (a test's prop: never in a run) */
    testWall(x, z) {
      if (!testBox) { testBox = new THREE.Mesh(new THREE.BoxGeometry(44, 9, 1.5), new THREE.MeshBasicMaterial({ color: 0x0c0c14, fog: false })); testBox.frustumCulled = false; scene.add(testBox); ride(new THREE.Mesh(testBox.geometry, occM), testBox, true); }
      testBox.position.set(x, 4.5, z); testBox.updateMatrixWorld();
    },
    /** where a point of the road lands on screen (px) — the E2E's eyes: is the next corner on screen? */
    project(xm, ym) { V.set(xm, 0, -ym).project(cam); return { x: (V.x + 1) / 2 * w, y: (1 - V.y) / 2 * h, z: V.z }; },
    dispose() { bloom.dispose(); softRT.dispose(); renderer.dispose(); },
  };
  return view;
}
