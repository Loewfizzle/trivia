// SIDEWAYS — THE TRAFFIC ON SCREEN (docs/sideways.md "TRAFFIC"): the cars the course carries (traffic.js), drawn where carsee.js says —
// JAYWALK's KENNEY CAR KIT (assets/jaywalk/variety/, CC0): THE SEMI + THE COP CAR the stars, SUV · sports · delivery the fill; each kind ONE
// InstancedMesh fitted ONCE to its rules box (a squeeze that looks clean is clean) + ONE instanced additive quad mesh for every lamp: NIGHT's
// head + tail flares + beams, the cop's light bar, THE STORM's spray, v13's SIGNALS (both looks). DAY: pastel paints. THE HIT: a jolt.
// Zero garbage (ranged uploads); the programs compile behind the opening (prime). Never confused with a ghost (see-through, your paints).
//   loadTraffic() · boxTraffic() · createTraffic(scene) → { frame(C, D, night), prime(on), info(), dispose() }
import * as THREE from 'three';
import { parseGlb } from '../jaywalk/models.js';
import { KINDS, DS, K_COP } from './tuning.js';
import { pickCars, PER_KIND, ROW, ROWS_MAX, CH_N, CH_LIFT, CH_ROLL, CH_PITCH } from './carsee.js';
import { ranged } from './ranges.js';

const DIR = new URL('../../../assets/jaywalk/variety/', import.meta.url);
/** a kind = its file (tuning.js#KINDS's order): 0 SUV · 1 sports · 2 delivery · 3 THE COP CAR · 4 THE SEMI */
export const TRAFFIC_FILES = Object.freeze(['suv', 'sports', 'delivery', 'police', 'semi']);
/** = JAYWALK's variety.js#VARIETY_REV (the files' own version — tests/sideways-traffic.test.mjs holds the two equal) */
export const TRAFFIC_REV = 3;
/** U2 — THE NEW COP: his own file (scripts/build-sideways-cop.mjs: in metres, THE EDGE's hull in the same piece); police.glb = the fallback */
const COP_URL = new URL('../../../assets/sideways/models/cop.glb', import.meta.url);
export const COP_REV = 1;
/** THE COP CAR's light bar (night): red then blue, each a soft pulse — TWO flashes a second in all (never a strobe); steady with reduced motion */
const BAR_HZ = 2, BAR = Object.freeze({ size: 4.6, k: 2.3, base: 0.32, fwd: 0.16, copFwd: -0.065 });   // (`copFwd`: the new cop's bar stands a touch behind his middle)
const RED = new THREE.Color(1, 0.12, 0.12), BLUE = new THREE.Color(0.15, 0.35, 1);
/** 7B — THE CHASER's light bar (BOTH looks): red · blue in turn, HARD (on / off, a short ease) `hz` times a second, bigger quads + a spill of
 *  each colour on the deck beside him (U2: `spillX` m out + softer by day — his own black + white must read through it); reduced motion = both steady. A ghost's chaser (THE MATCH): its bar only, faint */
export const CHASER_BAR = Object.freeze({ hz: 2.6, size: 8, k: 5, day: 2.4, spill: 21, spillK: 0.8, spillX: 3.2, spillDay: 1.15, ghost: 0.45, back: 9 });
/** the bar's hard flash over half a beat (made ONCE: a closure made in the frame was 28 bytes of garbage a frame — the lab's `alloc` red) */
const hard = w => (w < 0.08 ? w / 0.08 : w < 0.42 ? 1 : w < 0.5 ? (0.5 - w) / 0.08 : 0);
/** 7B — the chase record the view writes a frame (CH — ONE Float64Array): [0] the chaser's alpha (0 none) · [1] x · [2] y (m, the engine's
 *  axes) · [3] his heading (rad, the engine's) · [4] the bar's strength · [5] the lit pattern car (he IS the chaser now — −1 none) ·
 *  [6 … 9] each slot's CHASE COP j (drawn as the cop car whatever it was laid as — −1 none) · [10] the ghosts' chasers · [11 …] x, y, h, a each
 *  · [CH_STAGE] the lit car's STAGE (THE INVISIBLE CAR HOTFIX: its id is a slot's — reused every 4 stages; carsee.js hides only HIS stage's car,
 *  and only while the chaser covers it or it is out of reach) */
export { CH_N };
/** the DRAWN car = its box + this much a side (m) / an end (m) — tuning.js#KINDS is the box, a touch inside the model */
const PAD_W = 0.1, PAD_L = 0.15;
/** the lamps a car (PER_KIND — how many of a kind at once — + WHICH cars, where, how solid: carsee.js, THE INVISIBLE CAR HOTFIX) */
const LAMPS_PER = 16, LAMP_MAX = PER_KIND * 5 * LAMPS_PER + 1;   // (THE WEATHER ZONES: + a car's tire spray in THE STORM · + your own car's)
/** THE FADE: over the first metres past the bridge a car comes onto, the last before its exit. P6B — v8 (THE SEE LINE, `T.line`): NO fade
 *  past the bridge — a car is on this run's road only once it came on beyond THE SEE LINE (72 m from your nose), so it is never drawn near you
 *  on its first frame: it comes in with the FAR FADE alone, out at the far end of the road (the dithered see-through car near you is gone) */
//  (the numbers + THE RULE — never a fade inside the hittable zone: carsee.js)
/** P6 — FAR FADE (FAIR TRAFFIC — the players: "semis spawn directly on top of me"): a car fades in from FAR UP THE ROAD — invisible from
 *  FAR_IN metres ahead of your car (along the road), whole by FAR_IN − FAR_D — never a pop close by. Whole before THE REACTION RULE's SEE
 *  (tuning.js#TRAFFIC.seeCm, 46 m): sideways-lab.mjs --only=fair measures the first-seen distance a stage on the phone */
//  (P6B: the numbers live in tuning.js#CAR_FAR — THE SEE LINE is proven against them in Node; carsee.js reads them)
/** DAY: the pastels (a fill car's own from its id) — the cop car + the semi keep their own colours (their models carry no paint) */
const PASTELS = [0xf4a7b9, 0x9fd3f2, 0xb7e4c7, 0xfde2a4, 0xcdb9f2, 0xf8c49e, 0xe9eaf0, 0xa8e0dc];
/** NIGHT: the body's paint a touch deeper, and SELF-LIT (`EMIT` of its own colour — the deck's neon is everywhere: an unlit car vanished into it) */
const NIGHT_K = 0.92, EMIT = 0.42;
const HEAD = new THREE.Color(1, 0.92, 0.72), TAIL = new THREE.Color(1, 0.1, 0.06), BEAM = new THREE.Color(1, 0.86, 0.6);
/** THE SOFT LIGHTS — the quads' sizes (m): a head / a tail lamp's flare (its core is a seventh of it — the rest is halo) · a beam: where its
 *  middle lies past the nose, its width (car widths), its length (it begins 1.6 m BEHIND the lamps: it swells in) */
export const FLARE = Object.freeze({ head: 3.1, tail: 2.75, beamAt: 4.9, beamW: 2.1, beamL: 13 });
/** THE WEATHER ZONES (Dec 17 — docs/sideways.md): THE STORM's TIRE SPRAY (a pale plume on the deck behind a car: length m · width in car
 *  widths · light [night, day] · your own car's a touch longer) · NEON FOG: the lamps BLOOM (a wider quad + more halo, the core unchanged)
 *  and are ON by day too (`day` of their night strength, no beams) */
export const SPRAY = Object.freeze({ len: 13, w: 2.0, k: [0.85, 1.0], own: 1.1 });
export const FOG_LAMP = Object.freeze({ bloom: 0.85, halo: 2.2, day: 0.8 });
const SPRAYC = new THREE.Color(0.66, 0.76, 0.94);
/** v13 — SMART TRAFFIC's SIGNALS (BOTH looks — carsee.js's row [8]): THE BLINKER (amber, the turning side's front + rear corners, `hz` soft blinks a
 *  second) · THE SEMI's CAUTION (its four corners blinking together + two amber beacons on the cab's roof, in turn) · its BRAKE LIGHTS (big red
 *  flares at the tail + a red pool behind it by night). Soft quads (THE SOFT LIGHTS); by day `day` × brighter; reduced motion: steady */
export const SIG = Object.freeze({ hz: 1.6, size: 5.4, base: 0.12, k: 1.6, day: 2.6, beacon: 4.6, brake: 6, brakeK: 1.4 });
const AMBER = new THREE.Color(1, 0.58, 0.06), BRAKE = new THREE.Color(1, 0.06, 0.04);

/** a geometry fitted to a kind's box: centred, on the ground, its nose +Z (JAYWALK's models' own), `w` × `l` metres */
function fit(g, k) {
  g.computeBoundingBox();
  const b = g.boundingBox, w = (KINDS[k][1] / 100 + PAD_W) * 2, l = (KINDS[k][0] / 100 + PAD_L) * 2;
  const sx = w / (b.max.x - b.min.x), sz = l / (b.max.z - b.min.z), sy = (sx + sz) / 2;
  g.translate(-(b.max.x + b.min.x) / 2, -b.min.y, -(b.max.z + b.min.z) / 2);
  g.scale(sx, sy, sz);
  g.computeBoundingBox(); g.computeBoundingSphere();
  if (!g.attributes.paint) g.setAttribute('paint', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count), 1));
  return g;
}
/** the five kinds' geometries (JAYWALK's car kit) — a file that will not load is a box (the rules never wait on art) */
export async function loadTraffic() {
  const load = u => fetch(u).then(r => (r.ok ? r.arrayBuffer() : null)).then(b => (b ? parseGlb(b) : null)).catch(() => null), kit = n => load(new URL(`${n}.glb?v=${TRAFFIC_REV}`, DIR));
  let cop = true, real = 0;
  const out = await Promise.all(TRAFFIC_FILES.map((n, k) => (k === K_COP ? load(`${COP_URL}?v=${COP_REV}`).then(g => { cop = !!g; return g || kit(n); }) : kit(n))));
  const geos = out.map((g, k) => { if (g) { real++; return k === K_COP && cop ? g : fit(g, k); } return fit(boxGeo(), k); });
  return { geos, real: real === TRAFFIC_FILES.length, cop };
}
function boxGeo() {
  const g = new THREE.BoxGeometry(1, 0.7, 2).toNonIndexed(), n = g.attributes.position.count, col = new Float32Array(n * 3), paint = new Float32Array(n).fill(1);
  col.fill(0.6); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('paint', new THREE.BufferAttribute(paint, 1));
  return g;
}
/** the boxes alone (`?car=box`'s way: the page drives with no model at all) */
export function boxTraffic() { return { geos: [0, 1, 2, 3, 4].map(k => fit(boxGeo(), k)), real: false }; }

const FADE_GLSL = 'float swHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }';
/** P5 — CARS UNDER THE SCORE (the owner: "cars far up the road fade under the score's block"): the score's box on the picture (uHudR — the
 *  picture's pixels, gl_FragCoord's frame: x0 y0 x1 y1; far off = none) + uHudF (x the soft edge in px, y how much is left deep under it).
 *  swHud() = 1 outside, easing down to uHudF.y inside — per pixel: a car half under it is half faded, never a hard pop. The score reads first */
export const HUD_GLSL = 'uniform vec4 uHudR; uniform vec2 uHudF; float swHud() { vec2 d = max(uHudR.xy - gl_FragCoord.xy, gl_FragCoord.xy - uHudR.zw); return mix(uHudF.y, 1.0, smoothstep(-uHudF.x, 0.0, max(d.x, d.y))); }';
/** the score's box uniforms (the view owns them; none = far off the picture) */
export const hudUniforms = T => ({ uHudR: { value: new T.Vector4(-1e5, -1e5, -1e5, -1e5) }, uHudF: { value: new T.Vector2(1, 1) } });
/** the kinds' material: three's Lambert (the scene's hemi + sun, the day's shadows) — the vertex colour where the model is not PAINT, the
 *  car's own paint where it is (an instance colour), and THE FADE (an instance number) as a screen-door dither */
function carMaterial(emit, hud) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  // (THE FAIRNESS RULE: a car's own pixels are marked — the view's stencil, its second value: the fog's mist is never drawn over a car)
  m.stencilWrite = true; m.stencilRef = 2; m.stencilFunc = THREE.AlwaysStencilFunc; m.stencilZPass = THREE.ReplaceStencilOp;
  m.onBeforeCompile = sh => {
    sh.uniforms.uEmit = emit; sh.uniforms.uHudR = hud.uHudR; sh.uniforms.uHudF = hud.uHudF;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float paint; attribute float aF; varying float vF;')
      .replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nvColor.rgb = mix(color.rgb, instanceColor.rgb, paint);\n#endif\nvF = aF;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying float vF; uniform float uEmit;\n${FADE_GLSL}\n${HUD_GLSL}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += vColor.rgb * uEmit;')
      .replace('void main() {', 'void main() {\n  float swF = vF * swHud();\n  if (swF < 0.995 && swHash(floor(gl_FragCoord.xy)) > swF) discard;');
  };
  m.customProgramCacheKey = () => 'sw-traffic-3';
  return m;
}
/** U2 — THE COP's material: two flat steps of light (one fixed sun, upper left), no gradient; by night his whites sink (a roof already white drowned the lights) · THE EDGE (`paint` 1: the hull, inside out)
 *  grown EDGE_PT wide at any distance · the kinds' own fade, score box + stencil */
const COP_LIT = Object.freeze({ day: 1, night: 0.8, edge: 0.5 });
function copMaterial(emit, hud) {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true });
  m.stencilWrite = true; m.stencilRef = 2; m.stencilFunc = THREE.AlwaysStencilFunc; m.stencilZPass = THREE.ReplaceStencilOp;
  m.onBeforeCompile = sh => {
    sh.uniforms.uEmit = emit; sh.uniforms.uHudR = hud.uHudR; sh.uniforms.uHudF = hud.uHudF;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float paint; attribute float aF; varying float vF; varying float vE; varying vec3 vCn;')
      .replace('#include <color_vertex>', 'vColor = color; vF = aF; vE = paint; vCn = mat3(modelMatrix) * mat3(instanceMatrix) * normal;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nif (paint > 0.5) { vec4 q = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); transformed += normal * min(0.3, 0.00356 * q.w / projectionMatrix[1][1]); }')
      .replace('#include <project_vertex>', '#include <project_vertex>\nif (paint > 0.5) { vec4 b = projectionMatrix * vec4(mvPosition.xy, mvPosition.z - 0.3, 1.0); gl_Position.z = b.z / b.w * gl_Position.w; }');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying float vF; varying float vE; varying vec3 vCn; uniform float uEmit;\n${FADE_GLSL}\n${HUD_GLSL}`)
      .replace('#include <color_fragment>', `float nt = step(0.01, uEmit), lit = step(0.45, dot(normalize(vCn), vec3(-0.45, 0.8, 0.4)));
  diffuseColor.rgb = vColor * (vE > 0.5 ? mix(1.0, ${COP_LIT.edge.toFixed(2)}, nt) : mix(${COP_LIT.day.toFixed(2)}, ${COP_LIT.night.toFixed(2)} / (1.0 + 0.8 * vColor.g), nt)) * (vE > 0.5 || lit > 0.5 ? vec3(1.0) : vec3(0.47, 0.4, 0.56));`)
      .replace('void main() {', 'void main() {\n  float swF = vF * swHud();\n  if (swF < 0.995 && swHash(floor(gl_FragCoord.xy)) > swF) discard;');
  };
  m.customProgramCacheKey = () => 'sw-cop-1';
  return m;
}
const LAMP_V = /* glsl */`
attribute vec4 aL;
varying vec2 vUv; varying vec4 vL;
void main() { vUv = uv; vL = aL; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0);
  if (aL.a < 8.0 || aL.a >= 16.0) gl_Position.z = -0.999 * gl_Position.w; }`;   // (U2: a cop's spill lies ON the road, under the cars — his black + white stay his; every other light is pulled to the front: never clipped)
// THE SOFT LIGHTS (Dec 16 — the owner: "they're cut off like by a horizontal line — it needs to diffuse more"). THE CAUSE: a quad's SHAPE …
/** a lamp quad's kind, carried in `a` beside its brightness: a FLARE (a bright core + its halo) · a BEAM on the deck (−) · a POOL of spill (+ 8) ·
 *  a plume of tire SPRAY on the deck (+ 16 — THE STORM) */
export const LAMP = Object.freeze({ beam: -1, pool: 8, spray: 16, top: 1.5, flare: 1.4 });
const LAMP_F = /* glsl */`
uniform float uHalo; uniform float uFs; uniform float uT;
varying vec2 vUv; varying vec4 vL;
${HUD_GLSL}
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float d = length(p), edge = 1.0 - smoothstep(0.55, 1.0, d), a = abs(vL.a), k;
  if (vL.a < 0.0) {
    // A BEAM: from behind the lamps (y 0) up the road (1) — it swells in from nothing, is widest + brightest a little past the lamps, and is
    // gone before the quad's far end + both its sides
    float y = 1.0 - vUv.y, w = 0.24 + 0.6 * y;
    k = exp(-pow(p.x / w, 2.0) * 2.6) * (1.0 - smoothstep(0.7, 1.0, abs(p.x))) * smoothstep(0.0, 0.26, y) * pow(1.0 - y, 1.5) * 1.1;
  } else if (a >= 16.0) {
    // TIRE SPRAY: from the car's tail (uv.y 0) back down the road — it widens + thins as it trails, churning slowly
    a -= 16.0; float s = vUv.y, wd = 0.34 + 0.66 * s;
    k = exp(-pow(p.x / wd, 2.0) * 2.2) * (1.0 - smoothstep(0.75, 1.0, abs(p.x))) * smoothstep(0.0, 0.06, s) * pow(1.0 - s, 1.3) * (0.7 + 0.3 * sin(s * 19.0 - uT * 13.0 + p.x * 4.0)) * 0.76;
  } else if (a >= 8.0) { a -= 8.0; k = exp(-d * d * 3.4) * edge; }           // A POOL of spill on the deck: wide + soft, no core
  else k = pow(max(0.0, 1.0 - d * 2.5 * uFs), 1.8) + 0.13 * uHalo * exp(-d * d * 4.4) * edge;   // A FLARE: its core (the lamp itself: two fifths of the quad) + the soft HALO that blooms round it
  k *= min(a, 1.4);
  if (k < 0.003) discard;
  gl_FragColor = vec4(vL.rgb * k * swHud(), 1.0);
}`;

export function createTraffic(scene, kit, reduced = false, hud = hudUniforms(THREE)) {
  const geos = kit.geos, meshes = [], aFs = [], counts = new Int32Array(5), rM = [], rC = [], rF = [], emitU = { value: 0 };
  for (let k = 0; k < 5; k++) {
    const g = geos[k].clone(), aF = new THREE.InstancedBufferAttribute(new Float32Array(PER_KIND), 1);
    aF.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aF', aF);
    const m = new THREE.InstancedMesh(g, k === K_COP && kit.cop ? copMaterial(emitU, hud) : carMaterial(emitU, hud), PER_KIND);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.setColorAt(0, new THREE.Color(1, 1, 1)); m.instanceColor.setUsage(THREE.DynamicDrawUsage);
    // (no shadow: the brief's "only if they're free" — they were not: a depth program compiled mid-run + a shadow-pass draw a kind)
    m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; m.count = 0; m.visible = false; m.renderOrder = 2;
    scene.add(m); meshes.push(m); aFs.push(aF);
    rM.push(ranged(m.instanceMatrix, 1)); rC.push(ranged(m.instanceColor, 1)); rF.push(ranged(aF, 1));   // (THE UPLOAD RANGES: only the cars drawn, zero garbage)
  }
  // THE LAMPS (night): ONE instanced quad, additive — flares (a ≤ 1.4) + beams (a = 2)
  const lampG = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
  const aL = new THREE.InstancedBufferAttribute(new Float32Array(LAMP_MAX * 4), 4);
  aL.setUsage(THREE.DynamicDrawUsage); lampG.setAttribute('aL', aL);
  const lamps = new THREE.InstancedMesh(lampG, new THREE.ShaderMaterial({ vertexShader: LAMP_V, fragmentShader: LAMP_F, uniforms: { uHudR: hud.uHudR, uHudF: hud.uHudF, uHalo: { value: 1 }, uFs: { value: 1 }, uT: { value: 0 } }, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, fog: false,
    // (never over the road's own edge — the barrier's tubes / paint — nor the player's car: the view's stencil; view.js "THE SOFT LIGHTS")
    stencilWrite: true, stencilFunc: THREE.NotEqualStencilFunc, stencilRef: 1, stencilWriteMask: 0 }), LAMP_MAX);
  const haloU = lamps.material.uniforms.uHalo, fsU = lamps.material.uniforms.uFs, lampT = lamps.material.uniforms.uT;
  lamps.instanceMatrix.setUsage(THREE.DynamicDrawUsage); lamps.frustumCulled = false; lamps.count = 0; lamps.visible = false; lamps.renderOrder = 5;
  scene.add(lamps);
  const rLM = ranged(lamps.instanceMatrix, 1), rLA = ranged(aL, 1);
  // the lamps' places a kind (the fitted box: x half spread, y height, z the nose / the tail)
  const LP = geos.map(g => { const b = g.boundingBox; return { hx: (b.max.x - b.min.x) * 0.32, hy: Math.min(1.1, (b.max.y - b.min.y) * 0.42), zf: b.max.z, zr: b.min.z, w: b.max.x - b.min.x, top: b.max.y + 0.06 }; });
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), P = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1), SL = new THREE.Vector3(), COL = new THREE.Color();
  /** P6 — THE FAIR TEST's eyes (sideways-lab.mjs --only=fair): every car drawn the last frame — its id, x, y (m), fade, metres ahead of you */
  const DRW = new Float64Array(PER_KIND * 5 * 5), PK = new Float64Array(ROWS_MAX * ROW), HIT = new Float64Array(3);
  let drwN = 0;
  const N = new Float64Array(5);   // [0] cars drawn · [1] lamps drawn · [2] frames · [3] cars NEAR your car (−12 … +40 m: on a phone's screen)
  let primeOn = false;
  const BRK = new Int32Array(ROWS_MAX + 4 * 32);   // (v13 — the brakes heard: a car id's latest signal tick + 1)

  const barF = kit.cop ? BAR.copFwd : BAR.fwd, barS = kit.cop ? -1 : 1;   // (the bar's place along him · red on his left, as his glass is)
  /** a lamp quad: centre (x, y, z three's), its heading θ (three's rotation.y), its size along (len) × across (wid), colour + kind */
  function lamp(i, x, y, z, th, wid, len, c, a) {
    P.set(x, y, z); E.set(0, th, 0); Q.setFromEuler(E); SL.set(wid, 1, len); M4.compose(P, Q, SL); lamps.setMatrixAt(i, M4);
    const o = i * 4; aL.array[o] = c.r; aL.array[o + 1] = c.g; aL.array[o + 2] = c.b; aL.array[o + 3] = a;
  }

  const api = {
    /** v13 — the view's hand for SMART TRAFFIC's AIR BRAKE (fx.brake) */
    onBrake: null,
    /**
     * ONE FRAME: the course `C`, the drawn record `D` (its fractional tick `ft` — the world's clock for the cars —, your car's sample, the
     * car you hit + when), the look. Writes the instances; nothing allocated.
     */
    frame(C, D, night, X, CH = null, soft = 2, WX = null, outside = null) {
      if (primeOn) return;                     // (the warm frames draw the primed cars)
      // (WX — the view's: [0] the rain where the cars drive · [1] the fog · [2 … 5] your own car's place + forward · [6] its spray)
      const wet = WX ? WX[0] : 0, fog = WX ? WX[1] : 0, fs = 1 + FOG_LAMP.bloom * fog, lk = night ? 1 : fog * FOG_LAMP.day, lit = lk > 0.04, sk = SPRAY.k[night ? 0 : 1] * wet;
      fsU.value = fs; lampT.value = reduced ? 0 : D[X.t];
      emitU.value = night ? EMIT : 0; haloU.value = (night ? 1 : 0.34 + 0.66 * fog) * (soft <= 0 ? 0 : soft === 1 ? 0.6 : 1) * (1 + FOG_LAMP.halo * fog);   // (THE SOFT LIGHTS: night = a big soft bloom · day = subtle — the lowest soft level drops the halos first)
      for (let k = 0; k < 5; k++) counts[k] = 0;
      let nl = 0, near = 0, kinds = 0;
      drwN = 0;
      if (C && C.tsK) {
        const ft = D[X.ft];
        HIT[0] = D[X.hid]; HIT[1] = (ft - D[X.otick]) / 60; HIT[2] = D[X.side];
        // THE COP CAR's bar: red, then blue — a soft pulse each (u: 0 … 2 over a second)
        const u = (D[X.t] * BAR_HZ) % 2, kR = reduced ? 0.6 : u < 1 ? Math.sin(Math.PI * u) : 0, kB = reduced ? 0.6 : u >= 1 ? Math.sin(Math.PI * (u - 1)) : 0;
        const ub = (D[X.t] * SIG.hz) % 1, kb = reduced ? 0.75 : ub < 0.55 ? Math.sin(Math.PI * ub / 0.55) : 0, sdk = night ? 1 : SIG.day;   // (v13 — the blinkers' beat)
        // THE INVISIBLE CAR HOTFIX: WHICH cars, where, how solid = carsee.js (every car the engine can hit: drawn, whole, where it is)
        const np = pickCars(C, ft, D[X.idx] * DS, CH, HIT, PK);
        for (let r = 0; r < np; r++) {
          const o = r * ROW, id = PK[o], kind = PK[o + 1], x = PK[o + 2], y = PK[o + 3], th = PK[o + 4], fd = PK[o + 5], rel = PK[o + 6];
          if (rel > -12 && rel < 40) { near++; kinds |= 1 << kind; }
          const n = counts[kind]++, mesh = meshes[kind];
          P.set(x, 0, -y); E.set(0, th, 0); Q.setFromEuler(E); M4.compose(P, Q, S1); mesh.setMatrixAt(n, M4);
          aFs[kind].array[n] = fd;
          if (drwN < PER_KIND * 5) { const q = drwN++ * 5; DRW[q] = id; DRW[q + 1] = x; DRW[q + 2] = y; DRW[q + 3] = fd; DRW[q + 4] = rel; }
          const hex = kind >= 3 ? 0xffffff : PASTELS[(id * 7 + kind * 3) % PASTELS.length];
          COL.setHex(hex);
          if (night) COL.multiplyScalar(NIGHT_K);
          mesh.setColorAt(n, COL);
          // (THE STORM: its tires' spray — a plume on the deck behind it; never past THE PORTAL)
          if (sk > 0.01 && nl < LAMP_MAX && fd > 0.05 && (!outside || outside(x, -y))) {
            const lp = LP[kind], fx = Math.sin(th), fz = Math.cos(th);
            lamp(nl++, x + fx * (lp.zr - SPRAY.len / 2 + 0.6), 0.07, -y + fz * (lp.zr - SPRAY.len / 2 + 0.6), th, lp.w * SPRAY.w, SPRAY.len, SPRAYC, LAMP.spray + sk * fd);
          }
          if (lit && nl + LAMPS_PER <= LAMP_MAX && fd > 0.05) {
            const lp = LP[kind], fx = Math.sin(th), fz = Math.cos(th), rx = fz, rz = -fx, k1 = fd * lk;
            for (let sd = -1; sd <= 1; sd += 2) {
              lamp(nl++, x * 1 + rx * sd * lp.hx + fx * lp.zf, lp.hy, -y + rz * sd * lp.hx + fz * lp.zf, th, FLARE.head * fs, FLARE.head * fs, HEAD, 1.35 * k1);
              lamp(nl++, x * 1 + rx * sd * lp.hx + fx * lp.zr, lp.hy, -y + rz * sd * lp.hx + fz * lp.zr, th, FLARE.tail * fs, FLARE.tail * fs, TAIL, 1.3 * k1);
            }
            if (night) lamp(nl++, x + fx * (lp.zf + FLARE.beamAt), 0.06, -y + fz * (lp.zf + FLARE.beamAt), th, lp.w * FLARE.beamW, FLARE.beamL, BEAM, LAMP.beam * 0.78 * k1);
            if (kind === 3 && night) {
              // the light bar: red on its left, blue on its right, on the roof
              const bx = rx * lp.w * 0.22 * barS, bz = rz * lp.w * 0.22 * barS;
              const bf = lp.zf * barF;
              lamp(nl++, x - bx + fx * bf, lp.top, -y - bz + fz * bf, th, BAR.size * fs, BAR.size * fs, RED, Math.min(LAMP.flare, (BAR.base + BAR.k * kR) * k1));
              lamp(nl++, x + bx + fx * bf, lp.top, -y + bz + fz * bf, th, BAR.size * fs, BAR.size * fs, BLUE, Math.min(LAMP.flare, (BAR.base + BAR.k * kB) * k1));
            }
          }
          const sg = PK[o + 8];
          // (v13 — a semi STARTS to brake, near enough to hear: the event — once a brake: its signal tick, kept by the car's id)
          if (sg === 3 && BRK[id] !== C.tbt[id] + 1) { BRK[id] = C.tbt[id] + 1; if (rel > -6 && rel < 90 && api.onBrake) api.onBrake(); }
          if (sg !== 0 && fd > 0.05 && nl + 8 <= LAMP_MAX) {
            // v13 — THE SIGNAL (both looks): sd +1 = the car's LEFT here (cars.js's own axes) — the blinker's side is the row's −sg
            const lp = LP[kind], fx = Math.sin(th), fz = Math.cos(th), rx = fz, rz = -fx, ks = fd * sdk, z0 = lp.zf * 0.94, z1 = lp.zr * 0.96, sz = SIG.size * fs;
            const kk = Math.min(LAMP.flare, (SIG.base + SIG.k * kb) * ks);
            for (let sd = -1; sd <= 1; sd += 2) {
              if (sg < 2 && sd !== -sg) continue;
              const ax = rx * sd * lp.hx * 1.2, az = rz * sd * lp.hx * 1.2;
              lamp(nl++, x + ax + fx * z0, lp.hy, -y + az + fz * z0, th, sz, sz, AMBER, kk);
              lamp(nl++, x + ax + fx * z1, lp.hy, -y + az + fz * z1, th, sz, sz, AMBER, kk);
              if (sg < 2) lamp(nl++, x + ax * 1.08, lp.hy, -y + az * 1.08, th, sz * 0.8, sz * 0.8, AMBER, kk);   // (+ the side repeater: three amber beats along the turning side)
            }
            if (sg >= 2) {
              // the cab's two beacons (in turn — red / blue's beat) · braking: the big red flares at the tail + the pool behind it
              const bx = rx * lp.w * 0.3, bz = rz * lp.w * 0.3, bf = lp.zf * 0.82, bs = SIG.beacon * fs;
              lamp(nl++, x - bx + fx * bf, lp.top, -y - bz + fz * bf, th, bs, bs, AMBER, Math.min(LAMP.flare, (SIG.base + SIG.k * kR) * ks));
              lamp(nl++, x + bx + fx * bf, lp.top, -y + bz + fz * bf, th, bs, bs, AMBER, Math.min(LAMP.flare, (SIG.base + SIG.k * kB) * ks));
              if (sg === 3) {
                for (let sd = -1; sd <= 1; sd += 2) lamp(nl++, x + rx * sd * lp.hx + fx * z1, lp.hy, -y + rz * sd * lp.hx + fz * z1, th, SIG.brake * fs, SIG.brake * fs, BRAKE, Math.min(LAMP.flare, SIG.brakeK * ks));
                if (night) lamp(nl++, x + fx * (z1 - 3), 0.06, -y + fz * (z1 - 3), th, lp.w * 2.2, 7, BRAKE, LAMP.pool + Math.min(LAMP.top, 0.7 * ks));
              }
            }
          }
        }
      }
      // 7B — THE CHASER: the cop car on your line behind you, lit (both looks) · the ghosts' chasers: their bars only, faint
      if (CH && !primeOn) {
        const u = (D[X.t] * CHASER_BAR.hz) % 2;
        const kR = reduced ? 0.6 : hard(u < 1 ? u : u - 1) * (u < 1 ? 1 : 0), kB = reduced ? 0.6 : hard(u >= 1 ? u - 1 : u) * (u >= 1 ? 1 : 0), dayK = night ? 1 : CHASER_BAR.day, spK = CHASER_BAR.spillK * (night ? 1 : CHASER_BAR.spillDay);
        const a = CH[0];
        if (a > 0.01 && counts[3] < PER_KIND) {
          const h = CH[3], x = CH[1], y = CH[2], th = Math.PI - h, n = counts[3]++, mesh = meshes[3];
          // (v12 — THE WRECK: he leaves the deck, rolls + pitches off behind you — the view's pose; 0 · 0 · 0 while he drives)
          P.set(x, CH[CH_LIFT], -y); E.set(CH[CH_PITCH], th, CH[CH_ROLL], 'YXZ'); Q.setFromEuler(E); E.order = 'XYZ'; M4.compose(P, Q, S1); mesh.setMatrixAt(n, M4);
          aFs[3].array[n] = a; COL.setHex(0xffffff); if (night) COL.multiplyScalar(NIGHT_K); mesh.setColorAt(n, COL);
          const lp = LP[3], fx = Math.sin(th), fz = Math.cos(th), rx = fz, rz = -fx, bk = CH[4] * a;
          if (CH[4] > 0 && nl + LAMPS_PER + 2 <= LAMP_MAX) {   // (v12 — a wrecked cop's lights are out)
            if (night) for (let sd = -1; sd <= 1; sd += 2) lamp(nl++, x + rx * sd * lp.hx + fx * lp.zf, lp.hy, -y + rz * sd * lp.hx + fz * lp.zf, th, FLARE.head * fs, FLARE.head * fs, HEAD, 1.35 * a);
            const bx = rx * lp.w * 0.22 * barS, bz = rz * lp.w * 0.22 * barS, bf = lp.zf * barF;
            lamp(nl++, x - bx + fx * bf, lp.top, -y - bz + fz * bf, th, CHASER_BAR.size * fs, CHASER_BAR.size * fs, RED, Math.min(LAMP.flare, (BAR.base + CHASER_BAR.k * kR * dayK) * bk));
            lamp(nl++, x + bx + fx * bf, lp.top, -y + bz + fz * bf, th, CHASER_BAR.size * fs, CHASER_BAR.size * fs, BLUE, Math.min(LAMP.flare, (BAR.base + CHASER_BAR.k * kB * dayK) * bk));
            // the spill on the deck: each colour's own side, as it flashes
            lamp(nl++, x - rx * CHASER_BAR.spillX * barS, 0.06, -y - rz * CHASER_BAR.spillX * barS, th, CHASER_BAR.spill, CHASER_BAR.spill, RED, LAMP.pool + Math.min(LAMP.top, spK * (0.25 + kR) * bk));
            lamp(nl++, x + rx * CHASER_BAR.spillX * barS, 0.06, -y + rz * CHASER_BAR.spillX * barS, th, CHASER_BAR.spill, CHASER_BAR.spill, BLUE, LAMP.pool + Math.min(LAMP.top, spK * (0.25 + kB) * bk));
          }
        }
        for (let g = 0; g < CH[10] && nl + 2 <= LAMP_MAX; g++) {
          const o = 11 + g * 4, ga = CH[o + 3] * CHASER_BAR.ghost * dayK;
          if (ga < 0.01) continue;
          const th = Math.PI - CH[o + 2], fx = Math.sin(th), fz = Math.cos(th), rx = fz * 0.5 * barS, rz = -fx * 0.5 * barS;
          const x = CH[o] - Math.sin(CH[o + 2]) * CHASER_BAR.back, y = CH[o + 1] - Math.cos(CH[o + 2]) * CHASER_BAR.back;
          lamp(nl++, x - rx, 1.6, -y - rz, th, CHASER_BAR.size * fs, CHASER_BAR.size * fs, RED, Math.min(LAMP.flare, (BAR.base + CHASER_BAR.k * kR) * ga));
          lamp(nl++, x + rx, 1.6, -y + rz, th, CHASER_BAR.size * fs, CHASER_BAR.size * fs, BLUE, Math.min(LAMP.flare, (BAR.base + CHASER_BAR.k * kB) * ga));
        }
      }
      // (THE STORM: your own car's spray — the same plume, a touch longer: it is the fastest car on the road)
      if (WX && sk > 0.01 && WX[6] > 0.05 && nl < LAMP_MAX && (!outside || outside(WX[2], WX[3]))) {
        const fx = WX[4], fz = WX[5], L = SPRAY.len * SPRAY.own;
        lamp(nl++, WX[2] - fx * (1.9 + L / 2), 0.07, WX[3] - fz * (1.9 + L / 2), Math.atan2(fx, fz), 1.9 * SPRAY.w, L, SPRAYC, LAMP.spray + sk * WX[6]);
      }
      let drawn = 0;
      for (let k = 0; k < 5; k++) {
        const m = meshes[k], n = counts[k];
        m.count = n; m.visible = n > 0; drawn += n;
        if (n) { rM[k].list.length = 0; rM[k].add(0, n * 16); rC[k].list.length = 0; rC[k].add(0, n * 3); rF[k].list.length = 0; rF[k].add(0, n); }
      }
      lamps.count = nl; lamps.visible = nl > 0;
      if (nl) { rLM.list.length = 0; rLM.add(0, nl * 16); rLA.list.length = 0; rLA.add(0, nl * 4); }
      N[0] = drawn; N[1] = nl; N[2]++; N[3] = near; N[4] = kinds;
    },
    /** EVERY PROGRAM COMPILED BEHIND THE OPENING: one car of every kind (+ its lamps) stands in front of the start line for the warm frames */
    prime(on, x, y) {
      primeOn = !!on;
      for (let k = 0; k < 5; k++) {
        const m = meshes[k];
        if (on) { P.set(x + (k - 2) * 3, 0, -y - 14); E.set(0, Math.PI, 0); Q.setFromEuler(E); M4.compose(P, Q, S1); m.setMatrixAt(0, M4); aFs[k].array[0] = 1; m.setColorAt(0, COL.setHex(PASTELS[k])); m.count = 1; m.visible = true; rM[k].whole(); rC[k].whole(); rF[k].whole(); }
        else { m.count = 0; m.visible = false; }
      }
      if (on) { lamp(0, x, 0.6, -y - 14, Math.PI, 1, 1, HEAD, 1.3); lamp(1, x, 0.06, -y - 20, Math.PI, 3, 10, BEAM, LAMP.beam); lamps.count = 2; lamps.visible = true; rLM.whole(); rLA.whole(); }
      else { lamps.count = 0; lamps.visible = false; }
    },
    /** the tests' eyes: cars + lamps drawn the last frame, the draw calls it costs, whether the real models are in */
    drawn: () => Array.from({ length: drwN }, (_, i) => Array.from(DRW.subarray(i * 5, i * 5 + 5))),
    info: () => ({ cars: N[0], near: N[3], nearKinds: N[4], lamps: N[1], bar: BAR_HZ, calls: meshes.reduce((a, m) => a + (m.visible ? 1 : 0), 0) + (lamps.visible ? 1 : 0), real: !!kit.real, frames: N[2] }),
    meshes, lamps,
    dispose() { for (const m of meshes) { m.geometry.dispose(); m.material.dispose(); } lampG.dispose(); lamps.material.dispose(); },
  };
  return api;
}
