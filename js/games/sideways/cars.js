// SIDEWAYS — THE TRAFFIC ON SCREEN (docs/sideways.md "TRAFFIC"): the cars the course carries (traffic.js), drawn where carsee.js says —
// JAYWALK's KENNEY CAR KIT (assets/jaywalk/variety/, CC0): THE SEMI + THE COP CAR the stars, SUV · sports · delivery the fill; each kind ONE
// InstancedMesh fitted ONCE to its rules box (a squeeze that looks clean is clean) + ONE instanced additive quad mesh for every lamp: NIGHT's
// head + tail flares + beams, the cop's light bar, THE STORM's spray, v13's SIGNALS (both looks). DAY: pastel paints. THE HIT: a jolt.
// Zero garbage (ranged uploads); the programs compile behind the opening (prime). Never confused with a ghost (see-through, your paints).
//   loadTraffic() · boxTraffic() · createTraffic(scene) → { frame(C, D, night), prime(on), info(), dispose() }
import * as THREE from 'three';
import { parseGlb } from '../jaywalk/models.js';
import { KINDS, DS, FP, A16, RING, K_COP } from './tuning.js';
import { MASK } from './course.js';
import { pickCars, PER_KIND, ROW, ROWS_MAX, CH_N, CH_LIFT, CH_ROLL, CH_PITCH } from './carsee.js';
import { ranged } from './ranges.js';
import { LIGHT_GLSL, SHADOW, SHADOW_GLSL, carShadowAt } from './light.js';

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
 *  each colour on the deck beside him (U5: a flat ellipse, `spill` m across · along = 50 × 28 pt at 390, `spillX` m out, POOL_STEPS; `spillLow` its strength
 *  while the other colour flashes); reduced motion = both steady. A ghost's chaser (THE MATCH): its bar only, faint */
export const CHASER_BAR = Object.freeze({ hz: 2.6, size: 5.6, k: 5, day: 2.4, spill: Object.freeze([3.3, 2.2]), spillLow: 0.3, spillX: 2.2, spillDay: 1, ghost: 0.45, back: 9 });
/** U5 — A LIGHT ON THE ROAD (the chaser's two, the braking semi's): a flat ellipse of two hard steps — the middle · the rim (`in` = the middle's share of the
 *  radius) —, crisp edges, no gradient: a soft one looked like fog. = the player's own (view.js#TAIL_POOL) */
export const POOL_STEPS = Object.freeze({ k: Object.freeze([0.35, 0.15]), in: 0.62 });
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
const LAMPS_PER = 17, LAMP_MAX = PER_KIND * 5 * LAMPS_PER + 1;   // (THE WEATHER ZONES: + a car's tire spray in THE STORM · + your own car's · U6: + its shadow)
/** U3 — THE PAINTS (a fill car's own from its id): nothing pink, yellow or orange (you, the gem, the blinkers), nothing grey (it sinks into the road) · the
 *  semi: its cab, its trailer · by night × 0.75, the trailer's stripe × 0.6 (only lamps + signals may be near white); the cop keeps his own colours */
export const PAINTS = Object.freeze([0xdce6f2, 0x6fb7e8, 0x5cc9a0, 0xb9a3f0]);
export const SEMI = Object.freeze({ cab: 0xc93a4b, trailer: 0xdce6f2, night: 0x9c98c0, slate: 0x5a6b8c });   // (`night`: U5 — the trailer's own by night)
export const NIGHT_K = Object.freeze([0.75, 0.6]);
const dim = k => Math.pow(k, 2.2);   // (a share of the screen's own colour, in the light's numbers)
const HEAD = new THREE.Color(1, 0.92, 0.72), TAIL = new THREE.Color(1, 0.1, 0.06), CREAM = { r: 1, g: 0.965, b: 0.878 }, COLD = { r: 0.867, g: 0.922, b: 1 };   // (U3 — the beams: cream · the cop's #DDEBFF, the screen's own)
/** the quads' sizes (m): a head / a tail lamp's flare (its core is a seventh of it — the rest is halo) */
export const FLARE = Object.freeze({ head: 1.5, tail: 1.5 });
/** U3 — THE COMIC BEAMS of the traffic + the cop (by night): both cones in ONE quad, from the lamps' own height down to the road `len` m on (50 pt); `k` = its
 *  one flat step (60 % of your own beams' bright one), `sig` × it while the car signals (the amber is the brightest thing on it) · `lamp` = where the lamps lie across the quad (0 … 1) */
export const CAR_BEAM = Object.freeze({ len: 4.6, k: 0.18, sig: 0.5, lamp: 0.42 });
/** THE WEATHER ZONES (Dec 17 — docs/sideways.md): THE STORM's TIRE SPRAY (a pale plume on the deck behind a car: length m · width in car
 *  widths · light [night, day] · your own car's a touch longer) · NEON FOG: the lamps BLOOM (a wider quad + more halo, the core unchanged)
 *  and are ON by day too (`day` of their night strength, no beams) */
export const SPRAY = Object.freeze({ len: 13, w: 2.0, k: [0.85, 0.7], own: 1.1, brake: 0.5 });   // (`brake`: U5 — the semi's while he brakes: his red shows through it)
export const FOG_LAMP = Object.freeze({ bloom: 0.85, halo: 0.8, day: 0.8 });
const SPRAYC = new THREE.Color(0.66, 0.76, 0.94);
/** v13 — SMART TRAFFIC's SIGNALS (BOTH looks — carsee.js's row [8]): THE BLINKER (amber, the turning side's front + rear corners, `hz` soft blinks a
 *  second) · THE SEMI's CAUTION (its four corners blinking together + two amber beacons on the cab's roof, in turn) · its BRAKE LIGHTS (big red
 *  flares at the tail; U4: a tight pair on his two lamps, and no amber any more: amber = about to, red = now — + the glow on the road behind him:
 *  `pool` its strength [night, day] (POOL_STEPS) · `poolW` · `poolL` its size, m: 50 × 24 pt). Soft quads (THE SOFT LIGHTS); by day `day` × brighter; reduced motion: steady */
export const SIG = Object.freeze({ hz: 1.6, size: 5.4, base: 0.12, k: 1.6, day: 2.6, beacon: 4.6, brake: 2.6, brakeK: 0.8, pool: Object.freeze([1, 0.72]), poolW: 3.3, poolL: 1.9 });
const AMBER = new THREE.Color(1, 0.58, 0.06), BRAKE = { r: 1, g: 0.165, b: 0.165 };   // (#FF2A2A, the screen's own)
/** U4 — THE SEMI's REAR (m, by place on his doors; 1 pt = 0.066 m across, 0.192 m up when he stands level with you): grey doors split by a dark line · two
 *  square lamps in the lower corners — DRIVING `off` (6 × 4.5 pt, dull) · BRAKING `on` (10 × 7, red, a pale `core` of 4 × 3) + a red `bar` (3) along the top, 3 pt of grey between them (U5: they melted into one arch).
 *  Nothing lights the doors: no wall of red */
export const REAR = Object.freeze({ x: 1.21, y0: 1.13, y1: 3.62, line: 0.05, off: Object.freeze([0.4, 0.87]), on: Object.freeze([0.665, 1.35]), core: Object.freeze([0.267, 0.55]), bar: 0.58, day: 0x9a97b5, night: 0x5a5670, ink: 0x241d33, dull: 0xa81e2c, red: 0xff2a2a, pale: 0xffd0c8 });

/** THE OUTLINE's width in the picture (pt × 0.002375 — 1.25 pt) + how much smaller the body is for it, a side (m): body + outline = the size it always had */
const EDGE = 0.00297, EDGE_M = 0.09;
/** U3 — a vertex's kind (`aT`): 0 its own colour (or the car's paint: `paint`) · 1 THE OUTLINE (the hull, inside out) · 2 a tail light · 3 the semi's body (its
 *  roof lines, stripe, windscreen + tail lights are drawn by place, in the shader) */
const GLASS = new THREE.Color(0x241d33), INK = new THREE.Color(0x1c1428), TRIM = new THREE.Color(0x3b3150), LENS = new THREE.Color(0xfff1dc), REDL = new THREE.Color(0xff2a2a), CAB = new THREE.Color(SEMI.cab);
/**
 * JAYWALK's model (its file never touched) → SIDEWAYS's: fitted to the kind's box (centred, on the ground, its nose +Z) less the outline, its colours sorted
 * by what each corner IS — glass + lights found by their colour BEFORE the paint flag (sports.glb's tail lights carry it) — + its outline's hull in the same
 * mesh. `userData.head` / `.tail` = where its own lamps are [x, y, z] (m; null = none of its own)
 */
function fit(g, k) {
  if (k === 4 && g.index) { g = g.toNonIndexed(); g.computeVertexNormals(); }   // (the semi's file rounds its corners' light: his faces are flat)
  g.computeBoundingBox();
  const b = g.boundingBox, w = (KINDS[k][1] / 100 + PAD_W - EDGE_M) * 2, l = (KINDS[k][0] / 100 + PAD_L - EDGE_M) * 2;
  const sx = w / (b.max.x - b.min.x), sz = l / (b.max.z - b.min.z), sy = (sx + sz) / 2;
  g.translate(-(b.max.x + b.min.x) / 2, -b.min.y, -(b.max.z + b.min.z) / 2);
  g.scale(sx, sy, sz);
  const P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array, F = g.attributes.paint ? g.attributes.paint.array : new Float32Array(P.length / 3), n = P.length / 3, ix = g.index ? g.index.array : Array.from({ length: n }, (_, i) => i);
  const top = (b.max.y - b.min.y) * sy * 0.5, p = Array.from(P), m = Array.from(N), c = [], f = [], t = [], at = [[0, 0, 0, 0], [0, 0, 0, 0]];
  const put = (col, paint, tag) => { c.push(col.r, col.g, col.b); f.push(paint); t.push(tag); };
  for (let v = 0; v < n; v++) {
    const r = C[v * 3], gr = C[v * 3 + 1], bl = C[v * 3 + 2], lamp = q => { const s = at[q]; s[0] += Math.abs(P[v * 3]); s[1] += P[v * 3 + 1]; s[2] += P[v * 3 + 2]; s[3]++; };
    if (k === 4 && r > 0.6 && gr > 0.6) put(INK, 1, 3);                                   // the trailer
    else if (k === 4 && r > 0.6) put(CAB, 0, 3);                                          // the cab
    else if (bl > 0.99 && gr > r) put(GLASS, 0, 0);
    else if (r > 0.99 && gr > 0.5 && bl < 0.1) { put(LENS, 0, 0); lamp(0); }
    else if (r > 0.6 && gr < 0.14 && bl < 0.055) { put(REDL, 0, 2); lamp(1); }
    else if (F[v] > 0.5 || (k === 2 && r > 0.55) || (k === 0 && r > 0.09 && P[v * 3 + 1] > top)) put(INK, 1, 0);   // the paint (+ the van's cab, white in the file · the SUV's roof: black on white was the cop's)
    else put(r < 0.09 ? INK : TRIM, 0, 0);
  }
  // the hull: every place once, pushed out along the middle of its faces' ways
  const seen = new Map(), hull = ix.length, I = Array.from(ix), to = new Array(n);
  for (let v = 0; v < n; v++) {
    const key = `${Math.round(P[v * 3] * 500)},${Math.round(P[v * 3 + 1] * 500)},${Math.round(P[v * 3 + 2] * 500)}`;
    let h = seen.get(key);
    if (h === undefined) { h = p.length / 3; seen.set(key, h); p.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); m.push(0, 0, 0); put(INK, 1, 1); }
    for (let q = 0; q < 3; q++) m[h * 3 + q] += N[v * 3 + q];
    to[v] = h;
  }
  for (let h = n; h < p.length / 3; h++) { const d = Math.hypot(m[h * 3], m[h * 3 + 1], m[h * 3 + 2]) || 1; for (let q = 0; q < 3; q++) m[h * 3 + q] /= d; }
  for (let i = 0; i < hull; i += 3) I.push(to[ix[i]], to[ix[i + 2]], to[ix[i + 1]]);
  const o = new THREE.BufferGeometry(), F3 = (a, s) => new THREE.Float32BufferAttribute(a, s);
  o.setAttribute('position', F3(p, 3)); o.setAttribute('normal', F3(m, 3)); o.setAttribute('color', F3(c, 3)); o.setAttribute('paint', F3(f, 1)); o.setAttribute('aT', F3(t, 1)); o.setIndex(new THREE.Uint16BufferAttribute(I, 1));
  o.computeBoundingBox(); o.boundingBox.min.x -= EDGE_M; o.boundingBox.max.x += EDGE_M; o.boundingBox.min.z -= EDGE_M; o.boundingBox.max.z += EDGE_M; o.computeBoundingSphere();
  [o.userData.head, o.userData.tail] = at.map(s => (s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3]] : null));
  return o;
}
/** the five kinds' geometries (JAYWALK's car kit) — a file that will not load is a box (the rules never wait on art) */
export async function loadTraffic() {
  const load = u => fetch(u).then(r => (r.ok ? r.arrayBuffer() : null)).then(b => (b ? parseGlb(b) : null)).catch(() => null), kit = n => load(new URL(`${n}.glb?v=${TRAFFIC_REV}`, DIR));
  let cop = true, real = 0;
  const out = await Promise.all(TRAFFIC_FILES.map((n, k) => (k === K_COP ? load(`${COP_URL}?v=${COP_REV}`).then(g => { cop = !!g; return g || kit(n); }) : kit(n))));
  const geos = out.map((g, k) => { if (g) { real++; return k === K_COP && cop ? edged(g) : fit(g, k); } return fit(boxGeo(), k); });
  return { geos, real: real === TRAFFIC_FILES.length, cop };
}
/** the new cop's file: its `paint` flag means THE OUTLINE — here every kind says so with `aT` */
function edged(g) { g.setAttribute('aT', g.attributes.paint); g.setAttribute('paint', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count), 1)); return g; }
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
const COP_LIT = Object.freeze({ day: 1, night: 0.8, edge: 0.5, white: 0.88, form: 2.6 });   // (U6 — `white`: what his white paint keeps, so its bright step is still seen · `form`: his flat hood, roof + trunk lean this much more in THE LIGHT)
/** U3 — ONE material for every kind (the cop's of U2, grown): your own car's drawing — U6: THE LIGHT's four flat steps (light.js — worked out in the screen's own
 *  colours, as your car's), darker toward the road, no gradient, an
 *  outline grown to 1.25 pt at any distance (the cop's 1.5) — dark by day, by night a pale tint of the car's own paint. `aF` = THE FADE (0 … 1) as a screen-door
 *  dither, + 2 = the semi is braking: his rear's lamps are lit. THE FAIRNESS RULE: a car's own pixels are marked (the stencil's second value) */
const v3 = h => `vec3(${new THREE.Color(h).toArray().map(v => v.toFixed(4)).join(', ')})`, f3 = v => v.toFixed(3);
/** U4 — his rear in the shader: q = how far in from the nearer lower corner (m); the pale core sits in the middle of the lit square */
const REAR_GLSL = `vec3 semiRear(vec3 p, float nt, float on) {
  vec2 q = vec2(${f3(REAR.x)} - abs(p.x), p.y - ${f3(REAR.y0)}), s = mix(vec2(${REAR.off.map(f3)}), vec2(${REAR.on.map(f3)}), on), d = abs(q - s * 0.5);
  if (q.x < s.x && q.y < s.y) return on < 0.5 ? ${v3(REAR.dull)} : d.x < ${f3(REAR.core[0] / 2)} && d.y < ${f3(REAR.core[1] / 2)} ? ${v3(REAR.pale)} : ${v3(REAR.red)};
  if (on > 0.5 && p.y > ${f3(REAR.y1 - REAR.bar)}) return ${v3(REAR.red)};
  return abs(p.x) < ${f3(REAR.line)} ? ${v3(REAR.ink)} : mix(${v3(REAR.day)}, ${v3(REAR.night)}, nt);
}`;
const DIM_P = dim(NIGHT_K[0]);
/** U6 — THE LIGHT on a car of the road: a light-space colour → the screen's own → lit → back. The semi (kind 3) is twice as high: his height counts half */
const FORM_GLSL = `vec3 swForm(vec3 c, float nt) {
  c = sRGBTransferOETF(vec4(max(c, vec3(0.0)), 1.0)).rgb; vec3 n = normalize(vCn); bool cop = uCop > 0.5, semi = vE > 2.5;
  if (cop) { c *= mix(1.0, ${f3(COP_LIT.white)}, smoothstep(0.5, 0.9, c.g)); if (n.y > 0.85) n.xz *= ${f3(COP_LIT.form)}; }
  c = swLit(c, n, vP.y * (semi ? 0.45 : 1.0), nt); c = mix(c, vec3(1.0), swGloss(vW * (semi ? 0.4 : 1.0), n, nt) * 0.6);
  return mix(pow((c + 0.055) / 1.055, vec3(2.4)), c / 12.92, vec3(lessThanEqual(c, vec3(0.04045))));
}`;
function carMaterial(emit, hud, cop) {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true });
  m.stencilWrite = true; m.stencilRef = 2; m.stencilFunc = THREE.AlwaysStencilFunc; m.stencilZPass = THREE.ReplaceStencilOp;
  m.onBeforeCompile = sh => {
    sh.uniforms.uEmit = emit; sh.uniforms.uHudR = hud.uHudR; sh.uniforms.uHudF = hud.uHudF; sh.uniforms.uCop = { value: cop ? 1 : 0 };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float paint; attribute float aT; attribute float aF; uniform float uCop; varying float vF; varying float vE; varying float vPa; varying vec3 vCn; varying vec3 vP; varying vec3 vW;')
      .replace('#include <color_vertex>', 'vColor = mix(color, instanceColor, paint); vF = aF; vE = aT; vPa = paint; vP = position; vW = mat3(modelMatrix) * mat3(instanceMatrix) * position; vCn = mat3(modelMatrix) * mat3(instanceMatrix) * normal;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nbool hull = abs(aT - 1.0) < 0.5; if (hull) { vec4 q = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); transformed += normal * min(0.3, mix(${EDGE.toFixed(5)}, 0.00356, uCop) * q.w / projectionMatrix[1][1]); }`)
      .replace('#include <project_vertex>', '#include <project_vertex>\nif (hull) { vec4 b = projectionMatrix * vec4(mvPosition.xy, mvPosition.z - 0.3, 1.0); gl_Position.z = b.z / b.w * gl_Position.w; }');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying float vF; varying float vE; varying float vPa; varying vec3 vCn; varying vec3 vP; varying vec3 vW; uniform float uEmit; uniform float uCop;\n${FADE_GLSL}\n${HUD_GLSL}\n${REAR_GLSL}\n${LIGHT_GLSL}\n${FORM_GLSL}`)
      .replace('#include <color_fragment>', `float nt = step(0.01, uEmit);
  vec3 c = vColor;
  if (uCop > 0.5) c = vE > 0.5 ? c * mix(1.0, ${COP_LIT.edge.toFixed(2)}, nt) : swForm(c * mix(${COP_LIT.day.toFixed(2)}, ${COP_LIT.night.toFixed(2)} / (1.0 + 0.8 * c.g), nt), nt);
  else if (abs(vE - 1.0) < 0.5) c = mix(vec3(0.0103, 0.0048, 0.0176), mix(c / ${dim(NIGHT_K[0]).toFixed(3)}, vec3(1.0), 0.45) * ${dim(0.6).toFixed(3)}, nt);
  else if (abs(vE - 2.0) > 0.5) {
    bool rear = false;
    if (vE > 2.5) {
      // THE SEMI, by place (m): the trailer's roof — two dark lines across, one slate stripe along · the cab's windscreen + its roof's edge · U4: his rear's
      // doors + lamps (REAR)
      bool top = vCn.y > 0.7; float x = abs(vP.x);
      if (vPa > 0.5) {
        if (top && x < 0.24) c = vec3(${new THREE.Color(SEMI.slate).toArray().map(v => v.toFixed(4)).join(', ')}) * mix(1.0, ${dim(NIGHT_K[1]).toFixed(3)}, nt);
        if (top && min(abs(vP.z + 0.6), abs(vP.z + 4.2)) < 0.13) c = vec3(0.018, 0.012, 0.033);
        rear = vP.z < -7.5 && !top;
      } else if (vP.z > 6.3) c = vec3(${GLASS.toArray().map(v => v.toFixed(4)).join(', ')});
    }
    c = rear ? semiRear(vP, nt, step(1.5, vF)) : swForm(c * (vPa > 0.5 ? 1.0 : mix(1.0, ${dim(NIGHT_K[0]).toFixed(3)}, nt)), nt);
  }
  diffuseColor.rgb = c;`)
      .replace('void main() {', 'void main() {\n  float swF = (vF > 1.5 ? vF - 2.0 : vF) * swHud();\n  if (swF < 0.995 && swHash(floor(gl_FragCoord.xy)) > swF) discard;');
  };
  m.customProgramCacheKey = () => 'sw-cel-3';
  return m;
}
const LAMP_V = /* glsl */`
attribute vec4 aL;
varying vec2 vUv; varying vec4 vL;
void main() { vUv = uv; vL = aL; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0);
  if ((aL.a >= 0.0 && aL.a < 8.0) || (aL.a >= 16.0 && aL.a < 32.0)) gl_Position.z = -0.999 * gl_Position.w; }`;   // (a cop's spill, U3: every BEAM + U6: every SHADOW lie on the road, UNDER cars + gems; every other light is pulled to the front: never clipped)
export const LAMP = Object.freeze({ beam: -1, pool: 8, spray: 16, shade: 32, flare: 1.4 });
const SHADE_INK = `vec3(${[16, 8, 0].map(s => ((SHADOW.ink >> s & 255) / 255).toFixed(4)).join(', ')})`;   // (the shadow's own colour, the screen's numbers)
const LAMP_F = /* glsl */`
uniform float uHalo; uniform float uFs; uniform float uT;
varying vec2 vUv; varying vec4 vL;
${HUD_GLSL}
${SHADOW_GLSL}
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  if (vL.a >= 32.0) { float k = (vL.a - 32.0) * swShade(p * (vL.rg + 1.0), vL.rg) * swHud(); gl_FragColor = vec4(${SHADE_INK} * k, k); return; }   // U6 — A CAR's SHADOW (rg: its half size, m)
  float d = length(p), edge = 1.0 - smoothstep(0.55, 1.0, d), a = abs(vL.a), k;
  if (vL.a < 0.0) {
    // THE BEAMS: two cones, one shape (mirrored: never doubled), crisp sides, one flat step, only the far end melts
    float y = 1.0 - vUv.y, x = abs(p.x), px = max(fwidth(x), 0.004);
    k = (1.0 - smoothstep(-px, px, abs(x - ${CAR_BEAM.lamp.toFixed(2)}) - mix(0.09, 0.3, y))) * (1.0 - smoothstep(0.5, 1.0, y));
    gl_FragColor = vec4(vL.rgb * k * a * swHud(), 0.0); return;
  } else if (a >= 16.0) {
    // TIRE SPRAY: from the car's tail (uv.y 0) back down the road — it widens + thins as it trails, churning slowly
    a -= 16.0; float s = vUv.y, wd = 0.34 + 0.66 * s;
    k = exp(-pow(p.x / wd, 2.0) * 2.2) * (1.0 - smoothstep(0.75, 1.0, abs(p.x))) * smoothstep(0.0, 0.06, s) * pow(1.0 - s, 1.3) * (0.7 + 0.3 * sin(s * 19.0 - uT * 13.0 + p.x * 4.0)) * 0.76;
  } else if (a >= 8.0) {
    // A LIGHT ON THE ROAD: two flat steps (POOL_STEPS)
    a -= 8.0; float px = max(fwidth(d), 0.004) * 0.75;
    k = mix(${POOL_STEPS.k[1].toFixed(2)}, ${POOL_STEPS.k[0].toFixed(2)}, 1.0 - smoothstep(-px, px, d - ${POOL_STEPS.in.toFixed(2)})) * (1.0 - smoothstep(-px, px, d - 1.0 + px));
  }
  else k = pow(max(0.0, 1.0 - d * 2.5 * uFs), 1.8) + 0.13 * uHalo * exp(-d * d * 4.4) * edge;   // A FLARE: its core (the lamp itself: two fifths of the quad) + the soft HALO that blooms round it
  k *= min(a, 1.4);
  if (k < 0.003) discard;
  gl_FragColor = vec4(vL.rgb * k * swHud(), 0.0);
}`;

export function createTraffic(scene, kit, reduced = false, hud = hudUniforms(THREE)) {
  const geos = kit.geos, meshes = [], aFs = [], counts = new Int32Array(5), rM = [], rC = [], rF = [], emitU = { value: 0 };
  for (let k = 0; k < 5; k++) {
    const g = geos[k].clone(), aF = new THREE.InstancedBufferAttribute(new Float32Array(PER_KIND), 1);
    aF.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aF', aF);
    const m = new THREE.InstancedMesh(g, carMaterial(emitU, hud, k === K_COP && kit.cop), PER_KIND);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.setColorAt(0, new THREE.Color(1, 1, 1)); m.instanceColor.setUsage(THREE.DynamicDrawUsage);
    // (no shadow: the brief's "only if they're free" — they were not: a depth program compiled mid-run + a shadow-pass draw a kind)
    m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; m.count = 0; m.visible = false; m.renderOrder = 2;
    scene.add(m); meshes.push(m); aFs.push(aF);
    rM.push(ranged(m.instanceMatrix, 1)); rC.push(ranged(m.instanceColor, 1)); rF.push(ranged(aF, 1));   // (THE UPLOAD RANGES: only the cars drawn, zero garbage)
  }
  // THE LAMPS (night) + U6 — THE SHADOWS (both looks): ONE instanced quad, blended ONE · 1 − a: a light adds (a 0), a shadow takes away (its ink, a its strength)
  const lampG = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
  const aL = new THREE.InstancedBufferAttribute(new Float32Array(LAMP_MAX * 4), 4);
  aL.setUsage(THREE.DynamicDrawUsage); lampG.setAttribute('aL', aL);
  const lamps = new THREE.InstancedMesh(lampG, new THREE.ShaderMaterial({ vertexShader: LAMP_V, fragmentShader: LAMP_F, uniforms: { uHudR: hud.uHudR, uHudF: hud.uHudF, uHalo: { value: 1 }, uFs: { value: 1 }, uT: { value: 0 } }, transparent: true, depthWrite: false, depthTest: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, fog: false,
    // (never over the road's own edge — the barrier's tubes / paint — nor the player's car: the view's stencil; view.js "THE SOFT LIGHTS")
    stencilWrite: true, stencilFunc: THREE.NotEqualStencilFunc, stencilRef: 1, stencilWriteMask: 0 }), LAMP_MAX);
  const haloU = lamps.material.uniforms.uHalo, fsU = lamps.material.uniforms.uFs, lampT = lamps.material.uniforms.uT;
  lamps.instanceMatrix.setUsage(THREE.DynamicDrawUsage); lamps.frustumCulled = false; lamps.count = 0; lamps.visible = false; lamps.renderOrder = 5;
  scene.add(lamps);
  const rLM = ranged(lamps.instanceMatrix, 1), rLA = ranged(aL, 1);
  // the lamps' places a kind (the fitted box: x half spread, y height, z the nose / the tail)
  const LP = geos.map(g => { const b = g.boundingBox, { head: H, tail: T } = g.userData, o = { hx: (b.max.x - b.min.x) * 0.32, hy: Math.min(1.1, (b.max.y - b.min.y) * 0.42), zf: b.max.z, zr: b.min.z, tx: 0, ty: 0, tz: 0, w: b.max.x - b.min.x, top: b.max.y + 0.06 }; o.tx = T ? T[0] : o.hx; o.ty = T ? T[1] : o.hy; o.tz = T ? T[2] - 0.08 : o.zr; if (H) { o.hx = H[0]; o.hy = H[1]; } return o; });   // (U3: a model's own lamps, where it has them)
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

  /** U6 — a car's SHADOW: the soft patch on the road under it, away from THE LIGHT (`up` m in the air: further, paler) */
  const SHS = [true, false].map(day => { const a = carShadowAt(0, day), b = carShadowAt(1, day); return [a[0], a[1], b[0] - a[0], b[1] - a[1]]; }), SHC = { r: 0, g: 0, b: 0 };
  let SH = SHS[1];   // (the look's: U7 — by day they fall another way)
  function shade(i, x, z, th, kind, up, k) {
    const b = geos[kind].boundingBox, w = (b.max.x - b.min.x) / 2 - 0.12, l = (b.max.z - b.min.z) / 2, tall = kind === 4 ? 1.2 : 1;   // (U7: the semi's 1.6 → 1.2 — it lay on the lane line)
    SHC.r = w; SHC.g = l;
    lamp(i, x + SH[0] * tall + SH[2] * up, 0.055, z + SH[1] * tall + SH[3] * up, th, (w + 1) * 2, (l + 1) * 2, SHC, LAMP.shade + k * Math.max(0, 1 - up * SHADOW.fade));
  }
  /** U7 — how much of a car's shadow the deck carries at (x, y) m, near sample `idx`: 1 = road all round · 0 = over a jump's gap or past the barriers (nothing under him) */
  function deck(C, idx, x, y) {
    let j = idx, lat = 0;
    for (let n = 0; n < 4; n++) {
      if (j < 0 || j >= C.n || j <= C.n - RING) return 1;
      const m = j & MASK, h = C.ph[m] * (Math.PI * 2 / A16), dx = x - C.px[m] / FP, dy = y - C.py[m] / FP; lat = Math.abs(dx * Math.cos(h) - dy * Math.sin(h));
      const on = Math.round((dx * Math.sin(h) + dy * Math.cos(h)) * FP / DS); if (!on) break; j += on;
    }
    let near = 9;
    for (let q = -8; q <= 8; q++) { const s = j + q; if (s >= 0 && s < C.n && s > C.n - RING && C.pj[s & MASK] === 2 && Math.abs(q) < near) near = Math.abs(q); }
    return Math.max(0, Math.min(1, (near - 4) / 4)) * Math.max(0, Math.min(1, C.pw[Math.max(0, j) & MASK] / FP + 2.4 - lat));
  }
  /** U3 — a car's two beams, one quad: from the lamps (`lz` m ahead of his middle, `lp.hy` high) down to the road, sloping — the far edge lies on it */
  function beams(i, x, z, th, lp, c, k) {
    const L = CAR_BEAM.len, up = lp.hy - 0.06, at = lp.zf - 0.15 + L / 2;
    P.set(x + Math.sin(th) * at, 0.06 + up / 2, z + Math.cos(th) * at); E.set(Math.atan2(up, L), th, 0); Q.setFromEuler(E); SL.set(lp.hx * 2 / CAR_BEAM.lamp, 1, Math.hypot(up, L)); M4.compose(P, Q, SL); lamps.setMatrixAt(i, M4);
    const o = i * 4; aL.array[o] = c.r; aL.array[o + 1] = c.g; aL.array[o + 2] = c.b; aL.array[o + 3] = LAMP.beam * k;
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
      const wet = WX ? WX[0] : 0, fog = WX ? WX[1] : 0, fs = 1 + FOG_LAMP.bloom * fog, shK = SHADOW.road[night ? 1 : 0] * (1 - (1 - (night ? SHADOW.fogNight : SHADOW.fog)) * fog), lk = night ? 1 : fog * FOG_LAMP.day, lit = lk > 0.04, sk = SPRAY.k[night ? 0 : 1] * wet;
      fsU.value = fs; lampT.value = reduced ? 0 : D[X.t];
      emitU.value = night ? 1 : 0; haloU.value = (night ? 1 : 0.34 + 0.66 * fog) * (soft <= 0 ? 0 : soft === 1 ? 0.6 : 1) * (1 + FOG_LAMP.halo * fog);   // (THE SOFT LIGHTS: night = a big soft bloom · day = subtle — the lowest soft level drops the halos first)
      for (let k = 0; k < 5; k++) counts[k] = 0;
      let nl = 0, near = 0, kinds = 0; SH = SHS[night ? 1 : 0];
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
          aFs[kind].array[n] = PK[o + 8] === 3 ? 2 + fd : fd;
          if (drwN < PER_KIND * 5) { const q = drwN++ * 5; DRW[q] = id; DRW[q + 1] = x; DRW[q + 2] = y; DRW[q + 3] = fd; DRW[q + 4] = rel; }
          COL.setHex(kind === K_COP ? 0xffffff : kind === 4 ? (night ? SEMI.night : SEMI.trailer) : PAINTS[(id * 7 + kind * 3) & 3]);
          if (night && kind < K_COP) COL.multiplyScalar(DIM_P);
          mesh.setColorAt(n, COL);
          if (nl < LAMP_MAX && fd > 0.05) shade(nl++, x, -y, th, kind, 0, shK * fd);
          // (THE STORM: its tires' spray — a plume on the deck behind it; never past THE PORTAL)
          if (sk > 0.01 && nl < LAMP_MAX && fd > 0.05 && (!outside || outside(x, -y))) {
            const lp = LP[kind], fx = Math.sin(th), fz = Math.cos(th);
            lamp(nl++, x + fx * (lp.zr - SPRAY.len / 2 + 0.6), 0.07, -y + fz * (lp.zr - SPRAY.len / 2 + 0.6), th, lp.w * SPRAY.w, SPRAY.len, SPRAYC, LAMP.spray + sk * fd * (PK[o + 8] === 3 ? SPRAY.brake : 1));
          }
          if (lit && nl + LAMPS_PER <= LAMP_MAX && fd > 0.05) {
            const lp = LP[kind], fx = Math.sin(th), fz = Math.cos(th), rx = fz, rz = -fx, k1 = fd * lk;
            for (let sd = -1; sd <= 1; sd += 2) {
              lamp(nl++, x * 1 + rx * sd * lp.hx + fx * lp.zf, lp.hy, -y + rz * sd * lp.hx + fz * lp.zf, th, FLARE.head * fs, FLARE.head * fs, HEAD, 0.95 * k1);
              if (kind !== 4) lamp(nl++, x * 1 + rx * sd * lp.tx + fx * lp.tz, lp.ty, -y + rz * sd * lp.tx + fz * lp.tz, th, FLARE.tail * fs, FLARE.tail * fs, TAIL, 1.3 * k1);   // (U4: the semi's are painted on his doors — a halo would wash them)
            }
            if (night) beams(nl++, x, -y, th, lp, kind === 3 ? COLD : CREAM, CAR_BEAM.k * k1 * (PK[o + 8] !== 0 ? CAR_BEAM.sig : 1));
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
          if (sg === 3 && fd > 0.05 && nl + 3 <= LAMP_MAX) {
            // U4 — HE BRAKES: red alone. A tight flare on each lit lamp + the glow on the road behind him (both looks); on at once, steady
            const lp = LP[4], fx = Math.sin(th), fz = Math.cos(th), hx = REAR.x - REAR.on[0] / 2, z1 = lp.zr - 0.05, zp = lp.zr - 0.4;
            for (let sd = -1; sd <= 1; sd += 2) lamp(nl++, x + fz * sd * hx + fx * z1, REAR.y0 + REAR.on[1] / 2, -y - fx * sd * hx + fz * z1, th, SIG.brake, SIG.brake, BRAKE, SIG.brakeK * fd);
            lamp(nl++, x + fx * zp, 0.06, -y + fz * zp, th, SIG.poolW, SIG.poolL, BRAKE, LAMP.pool + SIG.pool[night ? 0 : 1] * fd);
          } else if (sg !== 0 && fd > 0.05 && nl + 8 <= LAMP_MAX) {
            // v13 — THE SIGNAL (both looks): sd +1 = the car's LEFT here (cars.js's own axes) — the blinker's side is the row's −sg
            const lp = LP[kind], fx = Math.sin(th), fz = Math.cos(th), rx = fz, rz = -fx, ks = fd * sdk, z0 = lp.zf * 0.94, z1 = lp.zr * 0.96, sz = SIG.size;
            const kk = Math.min(LAMP.flare, (SIG.base + SIG.k * kb) * ks);
            for (let sd = -1; sd <= 1; sd += 2) {
              if (sg < 2 && sd !== -sg) continue;
              const ax = rx * sd * lp.hx * 1.2, az = rz * sd * lp.hx * 1.2;
              lamp(nl++, x + ax + fx * z0, lp.hy, -y + az + fz * z0, th, sz, sz, AMBER, kk);
              lamp(nl++, x + ax + fx * z1, lp.hy, -y + az + fz * z1, th, sz, sz, AMBER, kk);
              if (sg < 2) lamp(nl++, x + ax * 1.08, lp.hy, -y + az * 1.08, th, sz * 0.8, sz * 0.8, AMBER, kk);   // (+ the side repeater: three amber beats along the turning side)
            }
            if (sg >= 2) {
              // the semi's CAUTION: the cab's two beacons (in turn — red / blue's beat)
              const bx = rx * lp.w * 0.3, bz = rz * lp.w * 0.3, bf = lp.zf * 0.82, bs = SIG.beacon;
              lamp(nl++, x - bx + fx * bf, lp.top, -y - bz + fz * bf, th, bs, bs, AMBER, Math.min(LAMP.flare, (SIG.base + SIG.k * kR) * ks));
              lamp(nl++, x + bx + fx * bf, lp.top, -y + bz + fz * bf, th, bs, bs, AMBER, Math.min(LAMP.flare, (SIG.base + SIG.k * kB) * ks));
            }
          }
        }
      }
      // 7B — THE CHASER: the cop car on your line behind you, lit (both looks) · the ghosts' chasers: their bars only, faint
      if (CH && !primeOn) {
        const u = (D[X.t] * CHASER_BAR.hz) % 2;
        const kR = reduced ? 0.6 : hard(u < 1 ? u : u - 1) * (u < 1 ? 1 : 0), kB = reduced ? 0.6 : hard(u >= 1 ? u - 1 : u) * (u >= 1 ? 1 : 0), dayK = night ? 1 : CHASER_BAR.day, lo = CHASER_BAR.spillLow, spK = night ? 1 : CHASER_BAR.spillDay, spW = CHASER_BAR.spill[0], spL = CHASER_BAR.spill[1];
        const a = CH[0];
        if (a > 0.01 && counts[3] < PER_KIND) {
          const h = CH[3], x = CH[1], y = CH[2], th = Math.PI - h, n = counts[3]++, mesh = meshes[3];
          // (v12 — THE WRECK: he leaves the deck, rolls + pitches off behind you — the view's pose; 0 · 0 · 0 while he drives)
          P.set(x, CH[CH_LIFT], -y); E.set(CH[CH_PITCH], th, CH[CH_ROLL]); Q.setFromEuler(E); M4.compose(P, Q, S1); mesh.setMatrixAt(n, M4);
          aFs[3].array[n] = a; mesh.setColorAt(n, COL.setHex(0xffffff));
          const lp = LP[3], fx = Math.sin(th), fz = Math.cos(th), rx = fz, rz = -fx, bk = CH[4] * a;
          { const dk = C ? deck(C, D[X.idx], x, y) : 1; if (nl < LAMP_MAX && dk > 0.01) shade(nl++, x, -y, th, 3, Math.max(0, CH[CH_LIFT]), shK * a * dk); }   // (U7: none over a gap — it lay on the clouds)
          if (CH[4] > 0 && nl + LAMPS_PER + 2 <= LAMP_MAX) {   // (v12 — a wrecked cop's lights are out)
            if (night) { beams(nl++, x, -y, th, lp, COLD, CAR_BEAM.k * a); for (let sd = -1; sd <= 1; sd += 2) lamp(nl++, x + rx * sd * lp.hx + fx * lp.zf, lp.hy, -y + rz * sd * lp.hx + fz * lp.zf, th, FLARE.head * fs, FLARE.head * fs, HEAD, 0.95 * a); }   // (U3: his two beams, as every car's — the white blob on his nose is gone)
            const bx = rx * lp.w * 0.22 * barS, bz = rz * lp.w * 0.22 * barS, bf = lp.zf * barF;
            lamp(nl++, x - bx + fx * bf, lp.top, -y - bz + fz * bf, th, CHASER_BAR.size * fs, CHASER_BAR.size * fs, RED, Math.min(LAMP.flare, (BAR.base + CHASER_BAR.k * kR * dayK) * bk));
            lamp(nl++, x + bx + fx * bf, lp.top, -y + bz + fz * bf, th, CHASER_BAR.size * fs, CHASER_BAR.size * fs, BLUE, Math.min(LAMP.flare, (BAR.base + CHASER_BAR.k * kB * dayK) * bk));
            // the spill on the deck: each colour's own side, as it flashes
            lamp(nl++, x - rx * CHASER_BAR.spillX * barS, 0.06, -y - rz * CHASER_BAR.spillX * barS, th, spW, spL, RED, LAMP.pool + spK * (lo + (1 - lo) * kR) * bk);
            lamp(nl++, x + rx * CHASER_BAR.spillX * barS, 0.06, -y + rz * CHASER_BAR.spillX * barS, th, spW, spL, BLUE, LAMP.pool + spK * (lo + (1 - lo) * kB) * bk);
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
        if (on) { P.set(x + (k - 2) * 3, 0, -y - 14); E.set(0, Math.PI, 0); Q.setFromEuler(E); M4.compose(P, Q, S1); m.setMatrixAt(0, M4); aFs[k].array[0] = 1; m.setColorAt(0, COL.setHex(0xffffff)); m.count = 1; m.visible = true; rM[k].whole(); rC[k].whole(); rF[k].whole(); }
        else { m.count = 0; m.visible = false; }
      }
      if (on) { lamp(0, x, 0.6, -y - 14, Math.PI, 1, 1, HEAD, 1.3); beams(1, x, -y - 14, Math.PI, LP[0], CREAM, 1); lamps.count = 2; lamps.visible = true; rLM.whole(); rLA.whole(); }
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
