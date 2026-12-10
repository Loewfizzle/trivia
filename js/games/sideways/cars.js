// SIDEWAYS — THE TRAFFIC ON SCREEN (P4C — docs/sideways.md "TRAFFIC"): the cars the course carries (traffic.js), drawn. P4C's ADD-ON (the
// owner: "the truck with the trailer + the cop cars look the best in JAYWALK"): JAYWALK's KENNEY CAR KIT (assets/jaywalk/variety/ — CC0,
// already credited): THE STARS = semi.glb (cab + trailer) + police.glb (THE COP CAR: a red / blue light bar flashing on its roof by night)
// · the fill = suv.glb · sports.glb · delivery.glb — each kind ONE InstancedMesh (5 draw calls, + 1 for the lamps by night), its geometry fitted ONCE to the box the rules use (tuning.js#KINDS — the
// drawn car a little bigger than its box: a squeeze that looks clean is clean). A frame writes the matrices of the cars in view + their
// fade (no allocation, ranged uploads); the programs compile behind the opening (prime). SOLID + its own kinds + smaller than yours —
// never confused with a ghost (see-through, your own car, your paints).
//   NIGHT  each car LIT: two headlight flares + a beam on the deck ahead + two red tail lamps (additive quads — no real light)
//   DAY    the fill in pastel paints (a few a kind, from the car's id: the same on every phone) — the cop car + the semi in their own
//          colours (the bar painted, unlit); no shadow (the brief's "only if free": they were not)
//   FADE   a car comes onto the road past its stage's bridge + leaves before the next (traffic.js): it fades in / out there — a screen-door
//          dither (an opaque car never sorts)
//   THE HIT  the car you hit jolts (a shove away from you + a twist, easing out)
//   loadTraffic() · boxTraffic() · createTraffic(scene) → { frame(C, D, night), prime(on), info(), dispose() }
import * as THREE from 'three';
import { parseGlb } from '../jaywalk/models.js';
import { FP, DS, RING, KINDS, A16, CAR_FAR } from './tuning.js';
import { TRAFFIC_SLOTS, TRAFFIC_MAX } from './traffic.js';
import { ranged } from './ranges.js';

const DIR = new URL('../../../assets/jaywalk/variety/', import.meta.url);
/** a kind = its file (tuning.js#KINDS's order): 0 SUV · 1 sports · 2 delivery · 3 THE COP CAR · 4 THE SEMI */
export const TRAFFIC_FILES = Object.freeze(['suv', 'sports', 'delivery', 'police', 'semi']);
/** = JAYWALK's variety.js#VARIETY_REV (the files' own version — tests/sideways-traffic.test.mjs holds the two equal) */
export const TRAFFIC_REV = 3;
/** THE COP CAR's light bar (night): red then blue, each a soft pulse — TWO flashes a second in all (never a strobe); steady with reduced motion */
const BAR_HZ = 2, BAR = Object.freeze({ size: 2.1, k: 2.3, base: 0.32, fwd: 0.16 });
const RED = new THREE.Color(1, 0.08, 0.1), BLUE = new THREE.Color(0.15, 0.35, 1);
/** 7B — THE CHASER's light bar (BOTH looks): red · blue in turn, HARD (on / off, a short ease) `hz` times a second, bigger quads + a spill of
 *  each colour on the deck round him; reduced motion = both steady. A ghost's chaser (THE MATCH): its bar only, faint */
export const CHASER_BAR = Object.freeze({ hz: 2.6, size: 4.6, k: 5, day: 2.4, spill: 13, spillK: 0.8, ghost: 0.45, back: 9 });
/** 7B — the chase record the view writes a frame (CH — ONE Float64Array): [0] the chaser's alpha (0 none) · [1] x · [2] y (m, the engine's
 *  axes) · [3] his heading (rad, the engine's) · [4] the bar's strength · [5] the lit pattern car (hidden: he IS the chaser now — −1 none) ·
 *  [6 … 9] each slot's CHASE COP j (drawn as the cop car whatever it was laid as — −1 none) · [10] the ghosts' chasers · [11 …] x, y, h, a each */
export const CH_N = 11 + 7 * 4;
const RAD_A = Math.PI * 2 / A16, MASK = RING - 1;
/** the DRAWN car = its box + this much a side (m) / an end (m) — tuning.js#KINDS is the box, a touch inside the model */
const PAD_W = 0.1, PAD_L = 0.15;
/** how many of a kind can be on screen at once (a stage holds ≤ TRAFFIC_MAX; the view shows ~a dozen) */
const PER_KIND = 24, LAMPS_PER = 7, LAMP_MAX = PER_KIND * 5 * LAMPS_PER;
/** the cars drawn: from this far behind your car to this far ahead (m) */
const VIEW_BACK = 45, VIEW_AHEAD = 170;
/** THE FADE: over the first metres past the bridge a car comes onto, the last before its exit. P6B — v8 (THE SEE LINE, `T.line`): NO fade
 *  past the bridge — a car is on this run's road only once it came on beyond THE SEE LINE (72 m from your nose), so it is never drawn near you
 *  on its first frame: it comes in with the FAR FADE alone, out at the far end of the road (the dithered see-through car near you is gone) */
const FADE_IN = 22, FADE_OUT = 16;
/** P6 — FAR FADE (FAIR TRAFFIC — the players: "semis spawn directly on top of me"): a car fades in from FAR UP THE ROAD — invisible from
 *  FAR_IN metres ahead of your car (along the road), whole by FAR_IN − FAR_D — never a pop close by. Whole before THE REACTION RULE's SEE
 *  (tuning.js#TRAFFIC.seeCm, 46 m): sideways-lab.mjs --only=fair measures the first-seen distance a stage on the phone */
export const FAR_IN = CAR_FAR[0], FAR_D = CAR_FAR[1];   // (P6B: the numbers live in tuning.js#CAR_FAR — THE SEE LINE is proven against them in Node)
/** DAY: the pastels (a fill car's own from its id) — the cop car + the semi keep their own colours (their models carry no paint) */
const PASTELS = [0xf4a7b9, 0x9fd3f2, 0xb7e4c7, 0xfde2a4, 0xcdb9f2, 0xf8c49e, 0xe9eaf0, 0xa8e0dc];
/** NIGHT: the body's paint a touch deeper, and SELF-LIT (`EMIT` of its own colour — the deck's neon is everywhere: an unlit car vanished into it) */
const NIGHT_K = 0.92, EMIT = 0.42;
const HEAD = new THREE.Color(1, 0.92, 0.72), TAIL = new THREE.Color(1, 0.1, 0.06), BEAM = new THREE.Color(1, 0.86, 0.6);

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
  const out = await Promise.all(TRAFFIC_FILES.map(n => fetch(new URL(`${n}.glb?v=${TRAFFIC_REV}`, DIR)).then(r => (r.ok ? r.arrayBuffer() : null)).then(b => (b ? parseGlb(b) : null)).catch(() => null)));
  let real = 0;
  const geos = out.map((g, k) => { if (g) { real++; return fit(g, k); } return fit(boxGeo(), k); });
  return { geos, real: real === TRAFFIC_FILES.length };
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
const LAMP_V = /* glsl */`
attribute vec4 aL;
varying vec2 vUv; varying vec4 vL;
void main() { vUv = uv; vL = aL; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }`;
const LAMP_F = /* glsl */`
varying vec2 vUv; varying vec4 vL;
${HUD_GLSL}
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float d = vL.a > 1.5 ? length(vec2(p.x, (p.y + 1.0) * 0.5)) : length(p);   // (a beam: brightest at the lamps, fading up the road)
  float k = vL.a > 1.5 ? (1.0 - smoothstep(0.0, 1.0, d)) * 0.55 : pow(max(0.0, 1.0 - d), 1.8);
  if (k < 0.004) discard;
  gl_FragColor = vec4(vL.rgb * k * min(vL.a, 1.4) * swHud(), 1.0);
}`;

export function createTraffic(scene, kit, reduced = false, hud = hudUniforms(THREE)) {
  const geos = kit.geos, meshes = [], aFs = [], counts = new Int32Array(5), rM = [], rC = [], rF = [], emitU = { value: 0 };
  for (let k = 0; k < 5; k++) {
    const g = geos[k].clone(), aF = new THREE.InstancedBufferAttribute(new Float32Array(PER_KIND), 1);
    aF.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aF', aF);
    const m = new THREE.InstancedMesh(g, carMaterial(emitU, hud), PER_KIND);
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
  const lamps = new THREE.InstancedMesh(lampG, new THREE.ShaderMaterial({ vertexShader: LAMP_V, fragmentShader: LAMP_F, uniforms: { uHudR: hud.uHudR, uHudF: hud.uHudF }, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, fog: false }), LAMP_MAX);
  lamps.instanceMatrix.setUsage(THREE.DynamicDrawUsage); lamps.frustumCulled = false; lamps.count = 0; lamps.visible = false; lamps.renderOrder = 5;
  scene.add(lamps);
  const rLM = ranged(lamps.instanceMatrix, 1), rLA = ranged(aL, 1);
  // the lamps' places a kind (the fitted box: x half spread, y height, z the nose / the tail)
  const LP = geos.map(g => { const b = g.boundingBox; return { hx: (b.max.x - b.min.x) * 0.32, hy: Math.min(1.1, (b.max.y - b.min.y) * 0.42), zf: b.max.z, zr: b.min.z, w: b.max.x - b.min.x, top: b.max.y + 0.06 }; });
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), P = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1), SL = new THREE.Vector3(), COL = new THREE.Color();
  /** P6 — THE FAIR TEST's eyes (sideways-lab.mjs --only=fair): every car drawn the last frame — its id, x, y (m), fade, metres ahead of you */
  const DRW = new Float64Array(PER_KIND * 5 * 5);
  let drwN = 0;
  const N = new Float64Array(5);   // [0] cars drawn · [1] lamps drawn · [2] frames · [3] cars NEAR your car (−12 … +40 m: on a phone's screen)
  let primeOn = false;

  /** a lamp quad: centre (x, y, z three's), its heading θ (three's rotation.y), its size along (len) × across (wid), colour + kind */
  function lamp(i, x, y, z, th, wid, len, c, a) {
    P.set(x, y, z); E.set(0, th, 0); Q.setFromEuler(E); SL.set(wid, 1, len); M4.compose(P, Q, SL); lamps.setMatrixAt(i, M4);
    const o = i * 4; aL.array[o] = c.r; aL.array[o + 1] = c.g; aL.array[o + 2] = c.b; aL.array[o + 3] = a;
  }

  return {
    /**
     * ONE FRAME: the course `C`, the drawn record `D` (its fractional tick `ft` — the world's clock for the cars —, your car's sample, the
     * car you hit + when), the look. Writes the instances; nothing allocated.
     */
    frame(C, D, night, X, CH = null) {
      if (primeOn) return;                     // (the warm frames draw the primed cars)
      emitU.value = night ? EMIT : 0;
      for (let k = 0; k < 5; k++) counts[k] = 0;
      let nl = 0, near = 0, kinds = 0;
      drwN = 0;
      if (C && C.tsK) {
        const ft = D[X.ft], youA = D[X.idx] * DS, hitId = D[X.hid], hitAge = (ft - D[X.otick]) / 60, line = C.T && C.T.line ? 1 : 0;
        // THE COP CAR's bar: red, then blue — a soft pulse each (u: 0 … 2 over a second)
        const u = (D[X.t] * BAR_HZ) % 2, kR = reduced ? 0.6 : u < 1 ? Math.sin(Math.PI * u) : 0, kB = reduced ? 0.6 : u >= 1 ? Math.sin(Math.PI * (u - 1)) : 0;
        for (let s = 0; s < TRAFFIC_SLOTS; s++) {
          if (C.tsK[s] < 0) continue;
          const A = C.tsA[s] * DS, E0 = C.tsE[s], V = C.tsV[s], T0 = C.tsT[s], L = C.tsL[s], base = s * TRAFFIC_MAX;
          const cj = CH ? CH[6 + s] : -1;
          for (let j = 0; j < C.tsN[s]; j++) {
            let kind = C.tck[base + j];
            if (kind < 0) continue;
            if (CH && base + j === CH[5]) continue;   // (7B — the lit cop is the CHASER now: drawn by himself, behind you)
            if (j === cj && kind !== 4) kind = 3;     // (7B — the stage's CHASE COP looks like the cop car before he lights up)
            if (line && C.tlv[base + j] !== 1) continue;   // (P6B — THE SEE LINE: only the cars your own car saw come on far up the road)
            const a = A + C.tco[base + j] + V * (ft - T0);
            if (a < A || a > E0) continue;
            const rel = (a - youA) / FP;
            if (rel < -VIEW_BACK || rel > VIEW_AHEAD) continue;
            const i = Math.floor(a / DS);
            if (i + 1 >= C.n || i <= C.n - RING) continue;
            if (counts[kind] >= PER_KIND) continue;
            if (rel > -12 && rel < 40) { near++; kinds |= 1 << kind; }
            const m = i & MASK, m1 = (i + 1) & MASK, f = (a - i * DS) / DS;
            const h = (C.ph[m] + C.pc[m] * f) * RAD_A, sn = Math.sin(h), cs = Math.cos(h);
            let lat = C.tcl[base + j] * L / FP, yaw = 0;
            const id = base + j;
            if (id === hitId && hitAge >= 0) {
              // THE HIT: shoved away from you, a twist — easing out over a second
              const side = D[X.side] < 0 ? -1 : 1, e = (1 - Math.exp(-hitAge * 9)) * Math.exp(-hitAge * 0.9);
              lat -= side * 1.1 * e; yaw = side * 0.32 * e * Math.exp(-hitAge * 2);
            }
            const x = (C.px[m] + (C.px[m1] - C.px[m]) * f) / FP + lat * cs, y = (C.py[m] + (C.py[m1] - C.py[m]) * f) / FP - lat * sn;
            const th = Math.PI - h + yaw;
            const n = counts[kind]++, mesh = meshes[kind];
            P.set(x, 0, -y); E.set(0, th, 0); Q.setFromEuler(E); M4.compose(P, Q, S1); mesh.setMatrixAt(n, M4);
            const into = line ? FADE_IN : (a - A) / FP, left = (E0 - a) / FP, fd = Math.max(0, Math.min(1, into / FADE_IN, left / FADE_OUT, (FAR_IN - rel) / FAR_D));
            aFs[kind].array[n] = primeOn ? 1 : fd;
            { const q = drwN++ * 5; DRW[q] = id; DRW[q + 1] = x; DRW[q + 2] = y; DRW[q + 3] = fd; DRW[q + 4] = rel; }
            const hex = kind >= 3 ? 0xffffff : PASTELS[(id * 7 + kind * 3) % PASTELS.length];
            COL.setHex(hex);
            if (night) COL.multiplyScalar(NIGHT_K);
            mesh.setColorAt(n, COL);
            if (night && nl + LAMPS_PER <= LAMP_MAX && fd > 0.05) {
              const lp = LP[kind], fx = Math.sin(th), fz = Math.cos(th), rx = fz, rz = -fx, k1 = fd;
              for (let sd = -1; sd <= 1; sd += 2) {
                lamp(nl++, x * 1 + rx * sd * lp.hx + fx * lp.zf, lp.hy, -y + rz * sd * lp.hx + fz * lp.zf, th, 1.25, 1.25, HEAD, 1.35 * k1);
                lamp(nl++, x * 1 + rx * sd * lp.hx + fx * lp.zr, lp.hy, -y + rz * sd * lp.hx + fz * lp.zr, th, 1.1, 1.1, TAIL, 1.3 * k1);
              }
              lamp(nl++, x + fx * (lp.zf + 5), 0.06, -y + fz * (lp.zf + 5), th, lp.w * 1.35, 10, BEAM, 2);
              if (kind === 3) {
                // the light bar: red on its left, blue on its right, on the roof
                const bx = rx * lp.w * 0.22, bz = rz * lp.w * 0.22;
                const bf = lp.zf * BAR.fwd;
                lamp(nl++, x - bx + fx * bf, lp.top, -y - bz + fz * bf, th, BAR.size, BAR.size, RED, (BAR.base + BAR.k * kR) * k1);
                lamp(nl++, x + bx + fx * bf, lp.top, -y + bz + fz * bf, th, BAR.size, BAR.size, BLUE, (BAR.base + BAR.k * kB) * k1);
              }
            }
          }
        }
      }
      // 7B — THE CHASER: the cop car on your line behind you, lit (both looks) · the ghosts' chasers: their bars only, faint
      if (CH && !primeOn) {
        const u = (D[X.t] * CHASER_BAR.hz) % 2, hard = w => (w < 0.08 ? w / 0.08 : w < 0.42 ? 1 : w < 0.5 ? (0.5 - w) / 0.08 : 0);
        const kR = reduced ? 0.6 : hard(u < 1 ? u : u - 1) * (u < 1 ? 1 : 0), kB = reduced ? 0.6 : hard(u >= 1 ? u - 1 : u) * (u >= 1 ? 1 : 0), dayK = night ? 1 : CHASER_BAR.day;
        const a = CH[0];
        if (a > 0.01 && counts[3] < PER_KIND) {
          const h = CH[3], x = CH[1], y = CH[2], th = Math.PI - h, n = counts[3]++, mesh = meshes[3];
          P.set(x, 0, -y); E.set(0, th, 0); Q.setFromEuler(E); M4.compose(P, Q, S1); mesh.setMatrixAt(n, M4);
          aFs[3].array[n] = a; COL.setHex(0xffffff); if (night) COL.multiplyScalar(NIGHT_K); mesh.setColorAt(n, COL);
          const lp = LP[3], fx = Math.sin(th), fz = Math.cos(th), rx = fz, rz = -fx, bk = CH[4] * a;
          if (nl + LAMPS_PER + 2 <= LAMP_MAX) {
            if (night) for (let sd = -1; sd <= 1; sd += 2) lamp(nl++, x + rx * sd * lp.hx + fx * lp.zf, lp.hy, -y + rz * sd * lp.hx + fz * lp.zf, th, 1.25, 1.25, HEAD, 1.35 * a);
            const bx = rx * lp.w * 0.22, bz = rz * lp.w * 0.22, bf = lp.zf * BAR.fwd;
            lamp(nl++, x - bx + fx * bf, lp.top, -y - bz + fz * bf, th, CHASER_BAR.size, CHASER_BAR.size, RED, (BAR.base + CHASER_BAR.k * kR) * bk * dayK);
            lamp(nl++, x + bx + fx * bf, lp.top, -y + bz + fz * bf, th, CHASER_BAR.size, CHASER_BAR.size, BLUE, (BAR.base + CHASER_BAR.k * kB) * bk * dayK);
            // the spill on the deck: each colour's own side, as it flashes
            lamp(nl++, x - rx * 1.6, 0.06, -y - rz * 1.6, th, CHASER_BAR.spill, CHASER_BAR.spill, RED, CHASER_BAR.spillK * (0.25 + kR) * bk * dayK);
            lamp(nl++, x + rx * 1.6, 0.06, -y + rz * 1.6, th, CHASER_BAR.spill, CHASER_BAR.spill, BLUE, CHASER_BAR.spillK * (0.25 + kB) * bk * dayK);
          }
        }
        for (let g = 0; g < CH[10] && nl + 2 <= LAMP_MAX; g++) {
          const o = 11 + g * 4, ga = CH[o + 3] * CHASER_BAR.ghost * dayK;
          if (ga < 0.01) continue;
          const th = Math.PI - CH[o + 2], fx = Math.sin(th), fz = Math.cos(th), rx = fz * 0.5, rz = -fx * 0.5;
          const x = CH[o] - Math.sin(CH[o + 2]) * CHASER_BAR.back, y = CH[o + 1] - Math.cos(CH[o + 2]) * CHASER_BAR.back;
          lamp(nl++, x - rx, 1.6, -y - rz, th, CHASER_BAR.size, CHASER_BAR.size, RED, (BAR.base + CHASER_BAR.k * kR) * ga);
          lamp(nl++, x + rx, 1.6, -y + rz, th, CHASER_BAR.size, CHASER_BAR.size, BLUE, (BAR.base + CHASER_BAR.k * kB) * ga);
        }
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
      if (on) { lamp(0, x, 0.6, -y - 14, Math.PI, 1, 1, HEAD, 1.3); lamp(1, x, 0.06, -y - 20, Math.PI, 3, 10, BEAM, 2); lamps.count = 2; lamps.visible = true; rLM.whole(); rLA.whole(); }
      else { lamps.count = 0; lamps.visible = false; }
    },
    /** the tests' eyes: cars + lamps drawn the last frame, the draw calls it costs, whether the real models are in */
    drawn: () => Array.from({ length: drwN }, (_, i) => Array.from(DRW.subarray(i * 5, i * 5 + 5))),
    info: () => ({ cars: N[0], near: N[3], nearKinds: N[4], lamps: N[1], bar: BAR_HZ, calls: meshes.reduce((a, m) => a + (m.visible ? 1 : 0), 0) + (lamps.visible ? 1 : 0), real: !!kit.real, frames: N[2] }),
    meshes, lamps,
    dispose() { for (const m of meshes) { m.geometry.dispose(); m.material.dispose(); } lampG.dispose(); lamps.material.dispose(); },
  };
}
