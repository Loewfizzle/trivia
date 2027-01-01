import { DISTRICT_SKY, DISTRICT_REV } from './district-data.js';
import { districtOf, FOG, SNOW, STORM, TUNNEL, TUNNEL_FROM as TF, TUNNEL_LIGHTS, CITY_STREET, CITY_ROOF, MOUTH, mouthAt, surgeAt, SURGE, boltAt, boltLight, CALM, DST } from './districts.js';
import { NUKE, NUKE_GLSL } from './nuke.js';
import { cityPairAt, CITY_INK, CITY_GLSL, CITY_SKY, CITY_WATER, CITY_V, CITY_F } from './world.js';

const SKY_URL = 'assets/sideways/sky/', IDS = ['', 'fog', 'snow', 'storm'];
/** a zone beside its sky: the clouds' share · the snowfield · rain · fog · snow — [the night, the day (THE SUNSET: clouds in the storm alone, fewer than by night)] */
const LOOK = [[[1, 0, 0, 0, 0], [0.5, 0, 0, 1, 0], [0, 1, 0, 0, 1], [1, 0, 1, 0, 0], [0, 0, 0, 0, 0]],
  [[0, 0, 0, 0, 0], [0, 0, 0, 1, 0], [0, 1, 0, 0, 1], [0.6, 0, 1, 0, 0], [0, 0, 0, 0, 0]]];
/** by day: the fog bank's shade (its body = the fog sky's `sea`) + its lit crests · the storm's clouds: their bodies · their undersides, lit by the red strip ·
 *  the snowfield's shade + the pink light on it · HEADLIGHTS BY DAY: the beams' share of the night's in [clear, fog, snow, storm, the tunnel] */
export const DAY_ZONES = Object.freeze({ bankShade: 0xd9988c, bankLit: 0xfbd2b4, storm: 0x4a3f6e, under: 0xc8483a, snowShade: 0x9c92da, snowLit: 0xffd3e6, bankNight: 0xb45ee6, nightShade: 0x2a5cae, nightLit: 0x78b4f0, head: Object.freeze([0, 0.75, 0.75, 0.95, 1]) });
/** the snowfield by night, all of it 15 % darker on the screen than in U9 (a share of the light: linear): the road is seen first */
export const SNOW_NIGHT = 0.7;
export { DST };
/** TUNNEL CITY (m): THE RINGS' height · `th` how thick: over the road + at the sides (slim over the road, thick beside it) · the most of them · THE MOUTH's samples past the bridge · THE
 *  MOUTH's one big ring, as a share of the others: across, up, down */
export const TUN = Object.freeze({ ringH: 12.5, th: Object.freeze([0.34, 1.5]), rings: 12, portal: 40, mouth: Object.freeze([1.72, 1.35, -1]) });
/** THE RAIN: streaks a soft level (the lowest drops them first) · box (m) · length + width · fall (m/s) · light [night, day] */
export const RAIN = Object.freeze({ n: [140, 260, 440], box: [52, 30, 70], len: 3.4, w: 0.13, fall: [-6, -34, 5], a: [0.4, 0.3] });
/** THE SNOW: flakes a soft level · box · radius · fall + drift · streak (s of its own path drawn) · light · lane: the share kept over
 *  the lane ahead · laneR: that strip's half width (of the picture's height) · laneM: its reach (m) · beam: the headlights' (m) */
export const SNOWFALL = Object.freeze({ n: [170, 320, 540], box: [64, 46, 96], r: 0.2, fall: [2.6, -4.2, 1.2], streak: 0.018, a: [0.92, 0.95], lane: 0.3, laneR: [0.05, 0.12], laneM: 60, beam: 10 });
/** THE BANK + THE MIST: the bank's height + alpha · the mist's height, its second layer's, its wind (m/s) · road: its alpha over the
 *  road band, floor … ceiling (a third at the very most) · its sheet's size + lead (m) · dim: the pair's light in the fog by night */
export const MIST = Object.freeze({ bankY: -7, bank: [0.8, 0.98], y: 1.6, hi: 11, wind: [5.5, 2.4], road: Object.freeze({ night: [0.02, 0.3], day: [0.02, 0.26] }), size: [640, 760], ahead: 96, dim: 0.6 });
/** THE FLASH: the most light a bolt adds to a pixel [night, day] · its colour · the sky's own lift */
export const FLASH = Object.freeze({ k: [0.26, 0.15], c: [0.72, 0.82, 1], hemi: 0.5 });

/** in the city what stands over the road (the rings, the signs) fades out behind the score + the words: their two boxes on the picture (px) · uHk: this target's scale · the soft edge · 0 = off, 1 … 2 = on + how far the words' box counts */
export const FADE_GLSL = `uniform vec4 uHudR; uniform vec4 uWordR; uniform vec3 uHk; float swBox(vec4 r) { vec2 g = gl_FragCoord.xy * uHk.x, d = max(r.xy - g, g - r.zw); return smoothstep(0.0, uHk.y, max(d.x, d.y)); }
float swFade() { return uHk.z < 0.5 ? 1.0 : mix(0.06, 1.0, min(swBox(uHudR), mix(1.0, swBox(uWordR), uHk.z - 1.0))); }`;
// ---- THE RINGS over the road: light added; slim + at most half as bright as the barriers over the road, thick at both sides. aSide: 0 | 1 the pair's colour, + 2 = THE MOUTH's big one (it
// burns before the city does). One that reaches the car is gone, and they fade out behind the score + the words. SW_GLOW = the glow twin (its own size of picture: uHk).
const RING_V = 'attribute float aSide; uniform vec4 uCarR; varying float vV; varying float vS; varying float vC; varying float vK; varying vec2 vP; void main() { vV = uv.y; vS = mod(aSide, 2.0); vC = abs(position.x); vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vP = w.xz; float ah = dot(instanceMatrix[3].xz - uCarR.xy, uCarR.zw); vK = aSide > 1.5 ? smoothstep(-2.0, 1.0, ah) : -smoothstep(2.0, 15.0, ah) * smoothstep(-0.2, 2.6, position.y); gl_Position = projectionMatrix * viewMatrix * w; }';
const RING_F = `uniform vec3 uA; uniform vec3 uB; uniform float uSolid; varying float vV; varying float vS; varying float vC; varying float vK; varying vec2 vP;
${CITY_GLSL}
${FADE_GLSL}
void main() { float e = 1.0 - abs(vV * 2.0 - 1.0), a = smoothstep(0.0, 0.7, e) * mix(0.34, 0.95, smoothstep(0.5, 0.93, vC)) * (vK < 0.0 ? -vK * min(swLit(vP), 1.6) : vK) * swFade();
  gl_FragColor = vec4(mix(uA, uB, vS) * a, a * uSolid);
  #include <colorspace_fragment>
}`;
// ---- THE MOUTH from outside (the soft pass): behind it the storm's land is dark already — a wide dark opening, by day too
const GATE_V = 'varying float vZ; void main() { vZ = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const GATE_F = `varying float vZ; uniform vec3 uC; void main() { gl_FragColor = vec4(uC, smoothstep(0.0, 9.0, vZ));
  #include <colorspace_fragment>
}`;
// ---- THE WEATHER STOPS DEAD AT THE MOUTH: uClip = its plane (xz normal · its offset · on) — a streak / a flake past it is not drawn
const CLIP_GLSL = 'uniform vec4 uClip; float swOut(vec3 p) { return uClip.w > 0.5 && uClip.x * p.x + uClip.y * p.z + uClip.z > 0.0 ? 0.0 : 1.0; }';
// THE RAIN: a thin quad along the fall, wrapped round the camera's target
const RAIN_V = `attribute vec4 aBase; uniform vec3 uCam; uniform float uT; uniform vec3 uFall; uniform vec3 uBox; uniform vec2 uSize; varying vec2 vQ; varying float vK;
${CLIP_GLSL}
void main() {
  vec3 p = aBase.xyz + uFall * (uT * aBase.w);
  p.xz = mod(p.xz - uCam.xz + 0.5 * uBox.xz, uBox.xz) - 0.5 * uBox.xz + uCam.xz; p.y = mod(p.y, uBox.y);
  vec3 w = p - normalize(uFall) * (uv.y * uSize.x * aBase.w) + vec3(position.x * uSize.y, 0.0, 0.0);
  vQ = uv; vK = swOut(p); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
const RAIN_F = 'uniform vec3 uC; uniform float uA; varying vec2 vQ; varying float vK; void main() { gl_FragColor = vec4(uC * (uA * vK * (1.0 - vQ.y) * (1.0 - abs(vQ.x * 2.0 - 1.0))), 1.0); }';
const seg = 'float swSeg(vec2 p, vec2 a, vec2 b) { vec2 ab = b - a; float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0); return length(p - a - ab * t); }';
const SNOW_V = `attribute vec4 aBase; uniform vec3 uCam; uniform float uT; uniform vec3 uFall; uniform vec3 uVel; uniform vec3 uBox; uniform vec2 uSize; uniform float uAsp;
uniform vec4 uLane; uniform vec4 uBeam; uniform vec3 uThin; uniform float uGlit;
varying vec2 vQ; varying float vA; varying float vG;
${CLIP_GLSL}
${seg}
void main() {
  float h1 = fract(aBase.w * 7.31), h2 = fract(aBase.w * 91.7);
  vec3 p = aBase.xyz + uFall * (uT * (0.7 + 0.6 * h1));
  p.x += sin(uT * 0.9 + h2 * 40.0) * 0.7;
  p.xz = mod(p.xz - uCam.xz + 0.5 * uBox.xz, uBox.xz) - 0.5 * uBox.xz + uCam.xz; p.y = mod(p.y, uBox.y);
  vec3 rel = uFall - uVel;
  vec4 c0 = projectionMatrix * viewMatrix * vec4(p, 1.0), c1 = projectionMatrix * viewMatrix * vec4(p - rel * uSize.y, 1.0);
  vec2 s0 = c0.xy / c0.w, s1 = c1.xy / max(c1.w, 0.01);
  vec2 dir = (s1 - s0) * vec2(uAsp, 1.0); float len = length(dir); dir = len > 1e-5 ? dir / len : vec2(0.0, 1.0);
  vec2 nrm = vec2(-dir.y, dir.x);
  float r = uSize.x * aBase.w * (0.5 + 1.15 * h1 * h1) * projectionMatrix[1][1] / c0.w;   // (most of them small, a few big ones)
  vec2 q = mix(s0, s1, uv.y) * vec2(uAsp, 1.0) + nrm * (position.x * 2.0 * r) + dir * ((uv.y * 2.0 - 1.0) * r);
  // the lane ahead: thin (a flake's own number against the share kept there)
  vec2 sp = (s0 + s1) * 0.5 * vec2(uAsp, 1.0);   // (the streak's own middle)
  float lane = smoothstep(uThin.x, uThin.y, swSeg(sp, uLane.xy, uLane.zw)), keep = mix(uThin.z, 1.0, lane);
  vA = clamp((keep - h2) * 10.0 + 1.0, 0.0, 1.0) * swOut(p) * step(0.0, c0.w);
  vG = uGlit * (1.0 - smoothstep(uThin.x, uThin.y * 1.5, swSeg(sp, uBeam.xy, uBeam.zw))) * (0.35 + 0.65 * pow(0.5 + 0.5 * sin(uT * (5.0 + 4.0 * h1) + h2 * 60.0), 3.0));
  vQ = vec2(position.x + 0.5, uv.y);
  gl_Position = vec4(q / vec2(uAsp, 1.0) * c0.w, c0.z, c0.w);
}`;
const SNOW_F = `uniform vec3 uC; uniform float uA; varying vec2 vQ; varying float vA; varying float vG;
void main() { float e = 1.0 - abs(vQ.x * 2.0 - 1.0), a = uA * vA * smoothstep(0.0, 0.7, e) * smoothstep(0.0, 0.5, vQ.y) * (1.0 - smoothstep(0.5, 1.0, vQ.y));
  if (a < 0.004) discard;
  // (the colour in the picture's own space BEFORE its alpha)
  gl_FragColor = vec4(linearToOutputTexel(vec4(uC, 1.0)).rgb * a + vec3(1.0, 0.96, 0.84) * (a * vG * 1.6), a);
}`;
// ---- NEON FOG. THE BANK (the soft pass, under the deck): slow billows — the city glowing up through it by night, milk by day.
const FOG_V = 'varying vec3 vW; varying float vD; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mv = viewMatrix * w; vD = -mv.z; gl_Position = projectionMatrix * mv; }';
const BANK_F = `uniform sampler2D tB; uniform sampler2D tF; uniform float uT; uniform float uK; uniform vec3 uShade; uniform vec3 uLit; uniform vec3 uBase; uniform vec3 uA; uniform vec3 uB; uniform vec3 uHaze; uniform vec2 uFog; uniform float uNight; uniform vec2 uWind; uniform vec2 uBody;
varying vec3 vW; varying float vD;
void main() {
  vec2 p = vW.xz;
  // (the billows · their detail · the big zones the colours live in)
  vec3 n1 = texture2D(tF, p * 0.0058 + uWind * (uT * 0.0011)).rgb;
  vec3 n2 = texture2D(tF, p * 0.0173 - uWind.yx * (uT * 0.0021) + n1.gb * 0.06).rgb;
  vec3 n0 = texture2D(tF, p * 0.0017 + uWind * (uT * 0.0002) + 0.31).rgb;
  float bank = smoothstep(0.3, 0.72, n1.r * 0.66 + n2.g * 0.34);
  vec3 pair = mix(uA, uB, smoothstep(0.42, 0.58, n0.b));
  float pool = smoothstep(0.42, 0.8, n0.r * 0.62 + n1.g * 0.46);
  // NIGHT: a dark body + pools of the pair's colours · DAY: warm peach, its shade + its lit crests — never a grey, never the pair's
  // (the pools are the pair's colours seen THROUGH the violet: a green over it would turn grey)
  pair = mix(pair, uLit, 0.62);
  vec3 night = uBase * (0.45 + 1.25 * bank) + pair * pool * (0.1 + 0.52 * bank + 0.2 * n2.r);
  // (the painted strokes lie in the fog too, faint: the sky's own marks, a sharp read over a soft one, still)
  if (uNight > 0.5) { vec2 q = vec2(0.2, 0.4) + (abs(fract(p * vec2(0.0021, 0.0033)) * 2.0 - 1.0) + n1.gb * 0.05) * vec2(0.55, 0.5); vec3 w = vec3(0.3, 0.5, 0.2);
    night *= mix(1.0, clamp(dot(texture2D(tB, q, -0.5).rgb, w) / max(dot(texture2D(tB, q, 4.0).rgb, w), 0.004), 0.5, 1.9), 0.55 * (1.0 - smoothstep(uFog.x, uFog.y, vD))); }
  float crest = n1.r * 0.66 + n2.g * 0.34;
  vec3 day = mix(mix(uShade, uBase, smoothstep(0.38, 0.58, crest)), uLit, 0.85 * smoothstep(0.58, 0.76, crest));
  vec3 c = mix(mix(day, night, uNight), uHaze, 0.8 * smoothstep(uFog.x, uFog.y, vD));
  gl_FragColor = vec4(c, uK * mix(uBody.x, uBody.y, bank));
  #include <colorspace_fragment>
}`;
const MIST_F = `uniform sampler2D tF; uniform float uT; uniform float uK; uniform vec3 uTint; uniform vec3 uA; uniform vec3 uB; uniform float uNight; uniform vec2 uWind; uniform vec2 uRoad; uniform vec3 uEye; uniform vec2 uHi;
varying vec3 vW; varying float vD;
void main() {
  vec2 p = vW.xz;
  vec3 n1 = texture2D(tF, p * 0.0095 + uWind * (uT * 0.0032)).rgb;
  float d = n1.r;
  vec3 n2 = n1.gbr;
  if (uHi.y > 0.5) { n2 = texture2D(tF, (p + (uEye.xz - p) * uHi.x) * 0.0041 - uWind.yx * (uT * 0.0015) + 0.37).rgb; d = n1.r * 0.5 + n2.g * 0.62 + (n1.b - 0.5) * 0.22; }
  d = smoothstep(0.5, 0.76, d);   // (WISPS, with clear road between them: most of the band is at the floor)
  float a = uK * mix(uRoad.x, uRoad.y, d) * (1.0 - smoothstep(230.0, 330.0, vD));
  vec3 c = mix(uTint, mix(uA, uB, smoothstep(0.35, 0.65, n2.b)), 0.24 * uNight) * (0.86 + 0.28 * d);
  gl_FragColor = vec4(linearToOutputTexel(vec4(c, 1.0)).rgb * a, a);   // (its colour in the picture's own space BEFORE the alpha: the veil is exactly its alpha)
}`;
// THE FLASH: one soft sheet of light ADDED over the picture, brightest toward the bolt's side
const FLASH_V = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const FLASH_F = 'uniform vec3 uC; uniform vec2 uF; varying vec2 vUv; void main() { gl_FragColor = vec4(uC * (uF.x * (0.62 + 0.38 * exp(-pow((vUv.x - uF.y) / 0.6, 2.0))) * (0.8 + 0.2 * vUv.y)), 1.0); }';

/** the backdrop's extra lines (view.js#BACK_F): the lightning in the sky's band · uGap: a jump's gap, or THE MOUTH (its middle on the
 *  picture, 0 … 1 · its half size) */
export const BACK_PARS = 'uniform vec2 uFlash; uniform vec4 uGap; uniform float uAsp; uniform float uDim;';
export const BACK_SKY = `
  { float fl = uFlash.x * exp(-pow((vUv.x - uFlash.y) / 0.5, 2.0)); sky = sky * (1.0 + 2.2 * fl) + vec3(0.42, 0.52, 0.7) * fl * 0.55; soft *= 1.0 + 0.8 * uFlash.x; }`;
/** … TUNNEL CITY's backdrop + its streets are programs of their OWN: a chip works out both sides of an `if` this size on every pixel, in every zone (measured: + 27 … 40 % of a frame) */
export const CITY_BACK_F = `uniform sampler2D tSoft; uniform float uBand; uniform float uPtB; uniform float uSkyS; varying vec2 vUv; ${BACK_PARS}
${CITY_GLSL}
${CITY_SKY}
${NUKE_GLSL}
float grain(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() { float top = 1.0 - vUv.y; float aa = fwidth(top); vec3 c = mix(swCity(min(top, uBand)), texture2D(tSoft, vUv).rgb, smoothstep(uBand - aa, uBand + aa, top));
    if (uGap.z > 0.0) { vec2 q = (vUv - uGap.xy) / uGap.zw; c *= mix(0.3, 1.0, smoothstep(0.55, 1.5, length(q))); }
    if (uNa.z + uNb.w > 0.0) c = swLight(c * mix(1.0, ${Math.pow(NUKE.k[1], 2.2).toFixed(4)}, uNb.w * (1.0 - swIn(top))), top);   // (NUCLEAR: the dark beat + the wall; its own lights surge)
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
    gl_FragColor.rgb = gl_FragColor.rgb * uDim + (grain(gl_FragCoord.xy) - 0.5) * (2.0 / 255.0) * step(0.02, uDim); }`;
export const CITY_WATER_F = `uniform vec2 uRes; uniform float uBand; uniform vec3 uStreet; varying vec3 vW;
${CITY_GLSL}
void main() { float top = 1.0 - gl_FragCoord.y / uRes.y;${CITY_WATER}
}`;
/** the water's extra lines (view.js#WATER_F): THE SNOWFIELD ("cloud or snow?": no noise, no billow): one flat solid colour, and on it a few LONG, LOW DRIFTS that lie still in the
 *  world, all in the wind's one direction, all lit from the same side: a smooth lit top that rises to ONE crisp crest, its shade behind it. SNOW_DRIFT (m): a drift's row · its cell along the
 *  row · the lit top's reach · the shade's */
export const SNOW_DRIFT = Object.freeze({ row: 34, cell: 96, top: 12, lee: 5 });
export const WATER_PARS = `uniform vec4 uDry; uniform vec3 uDryS; uniform vec3 uDryL;
float swH(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }`;
export const WATER_DRY = `
  if (uDry.a > 0.004) {
    vec2 p = vec2(vW.x * 0.94 + vW.z * 0.34, vW.z * 0.94 - vW.x * 0.34) / vec2(${SNOW_DRIFT.cell}.0, ${SNOW_DRIFT.row}.0); float row = floor(p.y), h0 = swH(vec2(row, 7.0));
    p.x += h0 * 7.0; float cell = floor(p.x), h1 = swH(vec2(cell, row)), h2 = swH(vec2(cell + 31.0, row + 5.0));
    // (x: −1 … 1 along the drift, its ends run out to nothing · d: m behind its crest, a long shallow bow; never out of its own row)
    float x = (p.x - cell - 0.5 - (h2 - 0.5) * 0.12) / (0.27 + 0.17 * h1), k = max(1.0 - x * x, 0.0), d = (p.y - row - 0.42 + (h1 - 0.5) * 0.08 - 0.26 * k * h2 + 0.05 * x) * ${SNOW_DRIFT.row}.0;
    float aa = max(fwidth(d), 0.02), far = 1.0 - smoothstep(1.2, 5.0, aa), lee = smoothstep(-aa, aa, d) * (1.0 - smoothstep(0.0, ${SNOW_DRIFT.lee}.0 * k + 0.01, d)), top = (1.0 - smoothstep(-aa, aa, d)) * smoothstep(-${SNOW_DRIFT.top}.0 * k - 0.01, 0.0, d);
    // (the wind's fine ripples run along the lit top: thin lines that fade out before they could shimmer)
    top *= 1.0 - 0.3 * smoothstep(0.45, 0.95, sin(d * 3.4 + 1.6 * sin(x * 9.0 + h1 * 6.0))) * (1.0 - smoothstep(0.12, 0.34, aa));
    // (by night the drifts carry the field alone: their lit tops wider, their light and shade whole)
    float deep = 0.85 + 0.15 * uNight; top = mix(top, sqrt(top), uNight);
    c = mix(c, mix(mix(uDry.rgb, uDryL, deep * top * k * far), uDryS, deep * lee * sqrt(k) * far), uDry.a); }`;

/** THE NOISE the fog reads: a small picture made HERE (never loaded) that TILES — r · g · b = three layers of billows, each its whole range */
export function fogNoise(n = 128) {
  const px = new Uint8Array(n * n * 4), f = new Float32Array(n * n);
  const hash = (x, y, s) => { let h = (Math.imul(x, 0x27d4eb2d) ^ Math.imul(y, 0x165667b1) ^ Math.imul(s, 0x9e3779b1)) >>> 0; h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0; h ^= h >>> 12; return (h >>> 0) / 4294967296; };
  const sm = t => t * t * (3 - 2 * t);
  for (let ch = 0; ch < 3; ch++) {
    let lo = 1e9, hi = -1e9;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      let v = 0, amp = 0.5;
      for (let o = 0, cells = 4; o < 4; o++, cells *= 2, amp *= 0.5) {
        const gx = x / n * cells, gy = y / n * cells, x0 = Math.floor(gx), y0 = Math.floor(gy), tx = sm(gx - x0), ty = sm(gy - y0), x1 = (x0 + 1) % cells, y1 = (y0 + 1) % cells, s = ch * 17 + o * 5 + 1;
        v += amp * ((hash(x0, y0, s) * (1 - tx) + hash(x1, y0, s) * tx) * (1 - ty) + (hash(x0, y1, s) * (1 - tx) + hash(x1, y1, s) * tx) * ty);
      }
      f[y * n + x] = v; if (v < lo) lo = v; if (v > hi) hi = v;
    }
    for (let i = 0; i < n * n; i++) px[i * 4 + ch] = Math.round((f[i] - lo) / (hi - lo) * 255);
  }
  for (let i = 0; i < n * n; i++) px[i * 4 + 3] = 255;
  return px;
}

export function createDistricts(THREE, { scene, soft, ride, timeU, nightU, hazeU, camU, neon, SKY, skyU, skyTex, loadPicture, upload, hudR, reduced = false }) {
  const S = new Float64Array(DST.n), W = new Float64Array(5), BO = new Float64Array(4), tex = { night: [null, null, null, null], day: [null, null, null, null] };
  // (I: [0] the bolt whose thunder was called · [1] the tunnel's first sample (−1 unknown) · [2] THE MOUTH's plane known · [3] the stage painted · [4] night · [5] the city's pair, −1 none yet)
  const I = new Int32Array([-1, -1, 0, -1, 1, -1]), asked = { night: [null, null, null, null], day: [null, null, null, null] };
  // (K: the levels as painted — [0] fog · [1] snow · [2] rain)
  const K = new Float64Array(3), PL = new Float64Array(4);   // (PL: THE MOUTH's place x, z + the road's way on there x, z)
  const OUT = { rec: null, tex: null, haze: 0 };
  // (TUNNEL CITY's clock: [0] the car crossed THE MOUTH at (s; −1 not) · [1] in the city (0 | 1) · [2 … 4] mouthAt: the black · the lights' reach · their light · [5] NUCLEAR's at · [6] the pair's fade 0 … 1 · [7] this frame's t · [8] the words' fade · [9] words on the picture · [10] this run was seen outside the city: only then is THE MOUTH crossed, never again by a view built anew in it)
  const CT = new Float64Array(11), MO = new Float64Array(3); CT[0] = -1; CT[5] = -1e9; CT[6] = 1;
  let primed = false, was = -1;
  const cA = new THREE.Color(), cB = new THREE.Color();
  // ---- the uniforms the view's own shaders read (the backdrop, the water, the clouds)
  const U = { uFlash: { value: new THREE.Vector2(0, 0.5) }, uCity: { value: 0 }, uPtB: { value: 170 }, uSkyS: { value: 0 }, uGap: { value: new THREE.Vector4(0, 0, 0, 0) }, uLit: { value: new THREE.Vector2(0, 0) }, uSurge: { value: new THREE.Vector2(0, 0) }, uAt: { value: new THREE.Vector2(0, 0) }, uStreet: { value: new THREE.Color() },
    uAsp: { value: 0.46 }, uDry: { value: new THREE.Vector4(0.8, 0.6, 0.4, 0) }, uDryS: { value: new THREE.Color(DAY_ZONES.snowShade) }, uDryL: { value: new THREE.Color(DAY_ZONES.snowLit) }, uK: { value: 1 }, uDim: { value: 1 } };   // (uDim: U5 — THE DIM, the view's a frame)
  const clipU = { value: new THREE.Vector4(0, -1, 0, 0) }, velU = { value: new THREE.Vector3() }, eyeU = { value: new THREE.Vector3(0, 64, 40) }, windU = { value: new THREE.Vector2(...MIST.wind) };
  // ---- TUNNEL CITY: the pair now (TA · TB), THE RINGS, the towers' material (view.js lays them), THE MOUTH's dark
  const TA = new THREE.Color(), TB = new THREE.Color(), five = () => Array.from({ length: 5 }, () => new THREE.Color()), P0 = five(), P1 = five(), PN = five(); PN[0] = TA; PN[1] = TB; PN[2] = U.uStreet.value;   // (the pair: its two colours · the streets' · the roofs' two — before · after · now)
  const fogU = { value: new THREE.Vector2(140, 360) };
  const litU = { uLit: U.uLit, uSurge: U.uSurge, uAt: U.uAt };
  const cityM = new THREE.ShaderMaterial({ vertexShader: CITY_V, fragmentShader: CITY_F, uniforms: { uA: { value: PN[3] }, uB: { value: PN[4] }, uStreet: U.uStreet, uBand: skyU.uBand, uRes: U.uRes = { value: new THREE.Vector2(4, 4) }, ...litU }, fog: false });
  const ringG = new THREE.InstancedBufferGeometry();
  { const N = 40, P = new Float32Array((N + 1) * 6), UV = new Float32Array((N + 1) * 4), ix = [];
    for (let i = 0; i <= N; i++) {
      const t = Math.PI * i / N, c = -Math.cos(t), s = Math.sin(t), th = TUN.th[0] + (TUN.th[1] - TUN.th[0]) * Math.pow(Math.abs(c), 2.2);
      P.set([c, s * TUN.ringH, 0, c * (1 + th / 9), s * (TUN.ringH + th), 0], i * 6); UV.set([i / N, 0, i / N, 1], i * 4);
      if (i < N) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    ringG.setAttribute('position', new THREE.BufferAttribute(P, 3)); ringG.setAttribute('uv', new THREE.BufferAttribute(UV, 2)); ringG.setIndex(ix); }
  const ringSide = new Float32Array(TUN.rings), ringSideA = new THREE.InstancedBufferAttribute(ringSide, 1).setUsage(THREE.DynamicDrawUsage);
  ringG.setAttribute('aSide', ringSideA);
  const wordR = { value: new THREE.Vector4(-1e5, -1e5, -1e5, -1e5) }, carR = { value: new THREE.Vector4(0, 0, 0, -1) };
  const ringMat = hk => new THREE.ShaderMaterial({ vertexShader: RING_V, fragmentShader: RING_F, uniforms: { uA: { value: TA }, uB: { value: TB }, uSolid: { value: 0.75 }, uHudR: hudR, uWordR: wordR, uCarR: carR, uHk: hk, ...litU }, side: THREE.DoubleSide, transparent: true, depthWrite: false, fog: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
  const hk0 = { value: new THREE.Vector3(1, 30, 0) }, hk1 = { value: new THREE.Vector3(2, 30, 0) };
  const rings = new THREE.InstancedMesh(ringG, ringMat(hk0), TUN.rings);
  rings.frustumCulled = false; rings.count = 0; rings.renderOrder = 4; rings.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(rings);
  const ringsGlow = new THREE.InstancedMesh(ringG, ringMat(hk1), TUN.rings);
  ringsGlow.instanceMatrix = rings.instanceMatrix; ringsGlow.count = 0; ride(ringsGlow, rings, false);
  const gate = new THREE.Mesh(new THREE.PlaneGeometry(1400, 700).translate(0, 350, 0), new THREE.ShaderMaterial({ vertexShader: GATE_V, fragmentShader: GATE_F, uniforms: { uC: { value: new THREE.Color(0x0c0620) } }, transparent: true, depthTest: false, depthWrite: false, fog: false }));
  gate.rotation.order = 'YXZ'; gate.frustumCulled = false; gate.renderOrder = -1; gate.visible = false; soft.add(gate);
  // ---- THE RAIN + THE SNOW: ONE instanced draw each (its count = the soft level's; 0 = not drawn)
  const PRE = { transparent: true, depthWrite: false, depthTest: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
  const drops = (n, box, seed) => {
    const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1), b = new Float32Array(n * 4);
    g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
    let s = seed; const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; };
    for (let i = 0; i < n; i++) { b[i * 4] = rnd() * box[0]; b[i * 4 + 1] = rnd() * box[1]; b[i * 4 + 2] = rnd() * box[2]; b[i * 4 + 3] = 0.75 + rnd() * 0.5; }
    g.setAttribute('aBase', new THREE.InstancedBufferAttribute(b, 4)); g.instanceCount = 0;
    return g;
  };
  const rainG = drops(RAIN.n[2], RAIN.box, 4711);
  const rainU = { uCam: camU, uT: timeU, uFall: { value: new THREE.Vector3(...RAIN.fall) }, uBox: { value: new THREE.Vector3(...RAIN.box) }, uSize: { value: new THREE.Vector2(RAIN.len, RAIN.w) }, uC: { value: new THREE.Color(0.72, 0.82, 1) }, uA: { value: 0 }, uClip: clipU };
  const rain = new THREE.Mesh(rainG, new THREE.ShaderMaterial({ vertexShader: RAIN_V, fragmentShader: RAIN_F, uniforms: rainU, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false }));
  rain.frustumCulled = false; rain.renderOrder = 6; rain.visible = false; scene.add(rain);
  const snowG = drops(SNOWFALL.n[2], SNOWFALL.box, 90210);
  const snowU = { uCam: camU, uT: timeU, uFall: { value: new THREE.Vector3(...SNOWFALL.fall) }, uVel: velU, uBox: { value: new THREE.Vector3(...SNOWFALL.box) }, uSize: { value: new THREE.Vector2(SNOWFALL.r, reduced ? 0 : SNOWFALL.streak) }, uAsp: U.uAsp,
    uLane: { value: new THREE.Vector4(0, -9, 0, -9) }, uBeam: { value: new THREE.Vector4(0, -9, 0, -9) }, uThin: { value: new THREE.Vector3(SNOWFALL.laneR[0] * 2, SNOWFALL.laneR[1] * 2, SNOWFALL.lane) }, uGlit: { value: 0 },
    uC: { value: new THREE.Color(1, 1, 1) }, uA: { value: 0 }, uClip: clipU };
  const snow = new THREE.Mesh(snowG, new THREE.ShaderMaterial({ vertexShader: SNOW_V, fragmentShader: SNOW_F, uniforms: snowU, side: THREE.DoubleSide, ...PRE }));   // (a quad laid on the picture has no facing)
  snow.frustumCulled = false; snow.renderOrder = 6; snow.visible = false; scene.add(snow);
  // ---- NEON FOG: the noise, THE BANK (the soft pass), THE MIST (the main picture, cut out of the cars)
  const noise = new THREE.DataTexture(fogNoise(128), 128, 128, THREE.RGBAFormat);
  noise.wrapS = noise.wrapT = THREE.RepeatWrapping; noise.magFilter = THREE.LinearFilter; noise.minFilter = THREE.LinearMipmapLinearFilter; noise.generateMipmaps = true; noise.needsUpdate = true;
  const fogA = new THREE.Color(), fogB = new THREE.Color(), pairA = { value: fogA }, pairB = { value: fogB };
  const bankU = { tB: skyU.tB, tF: { value: noise }, uT: timeU, uK: { value: 0 }, uBase: { value: new THREE.Color() }, uShade: { value: new THREE.Color(DAY_ZONES.bankShade) }, uLit: { value: new THREE.Color(DAY_ZONES.bankLit) }, uA: pairA, uB: pairB, uHaze: hazeU, uFog: fogU, uNight: nightU, uWind: windU, uBody: { value: new THREE.Vector2(...MIST.bank) } };
  const bank = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ vertexShader: FOG_V, fragmentShader: BANK_F, uniforms: bankU, transparent: true, depthWrite: false, depthTest: true, fog: false }));
  bank.position.y = MIST.bankY; bank.frustumCulled = false; bank.renderOrder = -2; bank.visible = false; soft.add(bank);
  const mistU = { tF: { value: noise }, uT: timeU, uK: { value: 0 }, uTint: { value: new THREE.Color() }, uA: pairA, uB: pairB, uNight: nightU, uWind: windU, uRoad: { value: new THREE.Vector2(...MIST.road.night) }, uEye: eyeU, uHi: { value: new THREE.Vector2(0, 1) } };
  const mist = new THREE.Mesh(new THREE.PlaneGeometry(MIST.size[0], MIST.size[1]).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ vertexShader: FOG_V, fragmentShader: MIST_F, uniforms: mistU, ...PRE,
    // (THE FAIRNESS RULE: only where NOTHING wrote the view's stencil — never a car, the road's edge, the ramp's chevrons, the lane call)
    stencilWrite: true, stencilFunc: THREE.EqualStencilFunc, stencilRef: 0, stencilWriteMask: 0 }));
  mist.position.y = MIST.y; mist.frustumCulled = false; mist.renderOrder = 1.5; mist.visible = false; scene.add(mist);
  // ---- THE FLASH: the lightning's light on the whole screen (drawn only while a bolt is alight)
  const flashU = { uC: { value: new THREE.Color(...FLASH.c) }, uF: { value: new THREE.Vector2(0, 0.5) } };
  const flash = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: FLASH_V, fragmentShader: FLASH_F, uniforms: flashU, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false }));
  flash.frustumCulled = false; flash.renderOrder = 7; flash.visible = false; scene.add(flash);

  /** a zone's sky of a look → fetched, decoded, on the GPU when it lands (behind the opening) */
  function ask(look, d) {
    if (!asked[look][d]) asked[look][d] = loadPicture(`${SKY_URL}${DISTRICT_SKY[IDS[d]][look].file}?v=${DISTRICT_REV}`).then(im => { tex[look][d] = upload(im, true, false, true); }, () => { asked[look][d] = null; });
    return asked[look][d];
  }
  const D = {
    S, U, W, TA, TB, rings, ringsGlow, rain, snow, bank, mist, flash, cityM, gate, ringSideA, ringSide, cityMeshes: [], fade: { uHudR: hudR, uWordR: wordR, uHk: hk0 }, fadeGlow: hk1,
    /** the sky a stage wears → OUT.rec (its palette + horizon) · OUT.tex (null = not on the GPU yet) · OUT.haze (the fog's colour) */
    sky(look, stage) {
      const d = districtOf(stage);
      if (d === 0 || d === TUNNEL) { const L = SKY[look].length, i = d ? L - 1 : ((stage % L) + L) % L; OUT.rec = SKY[look][i]; OUT.tex = skyTex[look][i]; }
      else { OUT.rec = DISTRICT_SKY[IDS[d]][look]; OUT.tex = tex[look][d]; }
      OUT.haze = d === TUNNEL ? CITY_INK.haze : OUT.rec.hor;
      return OUT;
    },
    /** behind the opening: the look's three zone skies (→ the promises the view's warm awaits — NOTHING is loaded in a run) */
    warm(look) { return [1, 2, 3].map(d => ask(look, d)); },
    /** how bright the player's beams are by DAY now (the zone's own share: 0 under a clear sky) */
    headDay: () => { let s = 0; for (let i = 1; i < 5; i++) s += W[i] * DAY_ZONES.head[i]; return s; },
    /** THE STAGE's PAINT: the weights, the clouds, the snowfield, the weather's levels, the tunnel's lights */
    paint(look, stage, fade, rec) {
      const a = districtOf(stage - 1), b = districtOf(stage), night = look === 'night', n = night ? 0 : 1;
      W.fill(0); W[a] += 1 - fade; W[b] += fade; I[3] = stage; I[4] = night ? 1 : 0; S[DST.d] = b;
      const La = LOOK[n][a], Lb = LOOK[n][b], mix = i => La[i] + (Lb[i] - La[i]) * fade;
      U.uK.value = mix(0); U.uDry.value.w = mix(1); K[2] = mix(2); K[0] = mix(3); K[1] = mix(4);
      // THE SNOWFIELD's colour (its share fades, never the colour) · NEON FOG's bank + mist tint · the pair: the neon by night, its pastels by day
      const nk = night ? SNOW_NIGHT : 1; cA.set(DISTRICT_SKY.snow[look].sea).multiplyScalar(nk); U.uDry.value.set(cA.r, cA.g, cA.b, U.uDry.value.w);
      U.uDryS.value.set(night ? DAY_ZONES.nightShade : DAY_ZONES.snowShade).multiplyScalar(nk); U.uDryL.value.set(night ? DAY_ZONES.nightLit : DAY_ZONES.snowLit).multiplyScalar(nk);
      bankU.uBase.value.set(DISTRICT_SKY.fog[look].sea); bankU.uLit.value.set(night ? DAY_ZONES.bankNight : DAY_ZONES.bankLit);
      if (night) mistU.uTint.value.set(DISTRICT_SKY.fog.night.mid).lerp(cA.set(0xffffff), 0.3); else mistU.uTint.value.set(DISTRICT_SKY.fog.day.hor);
      // (by night the fog is DARKER than the tubes: the road's edge stands out of it)
      fogA.copy(night ? neon.a : neon.da).multiplyScalar(night ? MIST.dim : 1); fogB.copy(night ? neon.b : neon.db).multiplyScalar(night ? MIST.dim : 1);
      { const R = MIST.road[look]; mistU.uRoad.value.set(R[0], R[1]); }
      snowU.uC.value.setRGB(night ? 0.86 : 1, night ? 0.92 : 1, 1); rainU.uC.value.setRGB(night ? 0.72 : 0.84, night ? 0.82 : 0.9, 1);
    },
    /** how far INSIDE the city the look is, 0 … 1: at once behind THE MOUTH (its clock starts here, the frame the car crosses it: S[mouth]) */
    enter(stage, idx, from, t) {
      if (CT[1] === 0 && (stage > TF || (stage === TF && (from >= TF || (I[1] >= 0 && idx >= I[1]))))) { CT[1] = 1; if (from < TF && CT[10] === 1) { CT[0] = t; S[DST.mouth]++; } }
      if (CT[1] === 0) CT[10] = 1;
      const u = CT[0] < 0 ? 9 : t - CT[0]; CT[7] = t;
      if (CT[1] === 1) mouthAt(u, reduced, MO); else { MO[0] = 0; MO[1] = 0; MO[2] = 0; }
      return (S[DST.inside] = CT[1] === 0 ? 0 : Math.min(1, u / 0.25));
    },
    /** in the city (its towers may show: behind THE MOUTH the black must be whole first) · how black the sides are now */
    city: () => CT[1] === 1 && (CT[0] < 0 || CT[7] - CT[0] > (reduced ? MOUTH.dark * 0.8 : MOUTH.in)),
    black: () => MO[0],
    /** the stage's pair (paint asks when the stage changes): the new one comes in half a second, softly */
    pair(sd, stage, first) {
      const n = cityPairAt(sd, stage, first), L = TUNNEL_LIGHTS[n]; U.uSkyS.value = (sd >>> 0) % 97 * 0.7;   // (each road its own skyline)
      if (n === I[5]) return;
      for (let i = 0; i < 5; i++) P0[i].copy(PN[i]);
      P1[0].set(L.a); P1[1].set(L.b); P1[2].set(CITY_STREET[n] ? L.b : L.a); P1[3].set(CITY_ROOF[n].a); P1[4].set(CITY_ROOF[n].b); CT[6] = I[5] < 0 ? 1 : 0; I[5] = n; if (CT[6] === 1) for (let i = 0; i < 5; i++) PN[i].copy(P1[i]);
    },
    /** NUCLEAR in the city (10 · 20 · 30) */
    surge(t) { CT[5] = t; },
    /** the words' box on the picture (px, y up; the rings + the signs fade behind it) */
    word(on, k, l, b, r, t) { CT[9] = on ? 1 : 0; if (on) wordR.value.set(l * k, b * k, r * k, t * k); },
    /** the tunnel's first sample · −1: none known */
    tunnelAt(k) { I[1] = k; },
    tunnelFrom: () => I[1],
    portalAt(x, z, fx, fz) { PL[0] = x; PL[1] = z; PL[2] = fx; PL[3] = fz; I[2] = 1; gate.position.set(x, -2.5, z); gate.rotation.set(-Math.PI / 2, Math.atan2(-fx, -fz), 0); clipU.value.set(fx, fz, -(fx * x + fz * z), 1); },
    /** is (x, z) out in the weather? (the cars' spray asks) */
    outside: (x, z) => I[2] === 0 || I[3] > TF || PL[2] * (x - PL[0]) + PL[3] * (z - PL[1]) <= 0,
    /** is the road's sample k inside the city? */
    wallsAt: (k, stage, from) => stage > TF || (stage === TF && (from >= TF || (I[1] >= 0 && k >= I[1]))),
    frame(d, DR, night, seed, cx, cz, fx, fz, headK, CH, softL, softOn, X) {
      const t = d[DR.t], dt = d[DR.dt], idx = d[DR.idx], lv = softL < 0 ? 0 : softL > 2 ? 2 : softL, run = d[DR.run] === 1;
      const known = I[2] === 1 && I[3] <= TF, entering = known && I[3] === TF, under = CT[1] === 1;
      const rainK = entering ? Math.max(0, Math.min(1, 1 - (idx - I[1]) / 10)) : K[2];   // (past THE MOUTH it ends within a car's length)
      S[DST.rain] = under ? 0 : rainK; S[DST.fog] = K[0]; S[DST.snow] = K[1];
      clipU.value.w = known ? 1 : 0;
      rain.visible = rainK > 0.02 && softOn;
      if (rain.visible) { rainG.instanceCount = Math.round(RAIN.n[lv] * (reduced ? 0.5 : 1)); rainU.uA.value = RAIN.a[night ? 0 : 1] * rainK; }
      // THE SNOW
      snow.visible = K[1] > 0.02 && softOn;
      if (snow.visible) {
        snowG.instanceCount = Math.round(SNOWFALL.n[lv] * (reduced ? 0.5 : 1)); snowU.uA.value = SNOWFALL.a[night ? 0 : 1] * K[1];
        velU.value.set(X[3], 0, X[4]);
        snowU.uLane.value.set(X[5], X[6], X[7], X[8]); snowU.uBeam.value.set(X[5], X[6], X[9], X[10]); snowU.uGlit.value = night ? Math.min(1, headK) : 0;
      }
      // NEON FOG (the mist's second layer dropped at the lowest soft level — the fairness rule never)
      bank.visible = K[0] > 0.02; mist.visible = K[0] * X[11] > 0.02 && softOn;
      if (bank.visible) {
        bankU.uK.value = K[0]; mistU.uK.value = K[0] * X[11];   // (X[11]: NUCLEAR clears the road)
        bank.position.x = Math.round(camU.value.x / 40) * 40; bank.position.z = Math.round(camU.value.z / 40) * 40;
        mist.position.x = camU.value.x; mist.position.z = camU.value.z - MIST.ahead;
        eyeU.value.set(X[0], X[1], X[2]); mistU.uHi.value.set((MIST.hi - MIST.y) / Math.max(1, X[1] - MIST.y), lv > 0 ? 1 : 0);
        windU.value.set(MIST.wind[0] * (reduced ? 0.4 : 1), MIST.wind[1] * (reduced ? 0.4 : 1));
      }
      // THE LIGHTNING + its thunder's cue — never under the tunnel's roof
      let fl = 0;
      if (rainK > 0.5 && run && !under) {
        boltAt(t, seed, BO);
        const dtb = t - BO[0], win = Math.floor(t / 9);
        fl = boltLight(dtb) * BO[3] * (reduced ? 0.25 : 1);
        // (none in the last second before THE MOUTH)
        if (known && I[1] >= 0) { const m = (I[1] - idx) * 0.5 / Math.max(8, d[DR.spd]); fl *= Math.max(0, Math.min(1, (m - MOUTH.bolt) * 4)); }
        U.uFlash.value.y = BO[1];
        if (dtb >= BO[2] && dtb < BO[2] + 0.5 && I[0] !== win) { I[0] = win; S[DST.thunders]++; S[DST.thK] = BO[3]; S[DST.thPan] = BO[1] * 2 - 1; }
      }
      S[DST.flash] = fl; U.uFlash.value.x = fl;
      // … on the whole screen (drawn only while a bolt is alight)
      flash.visible = fl > 0.004 && softOn;
      if (flash.visible) flashU.uF.value.set(fl * FLASH.k[night ? 0 : 1], BO[1]);
      // TUNNEL CITY: its lights' reach (THE MOUTH, NUCLEAR's surge: both from the car outward), the new pair's fade
      U.uCity.value = D.city() ? 1 : 0; CT[8] += ((CT[9] > 0 ? 1 : 0) - CT[8]) * Math.min(1, dt * 14); hk0.value.z = hk1.value.z = CT[1] ? 1 + CT[8] : 0; U.uLit.value.set(MO[1], MO[2]); U.uAt.value.set(cx, cz); carR.value.set(cx, cz, fx, fz);
      { const u = t - CT[5], k = CT[1] === 1 ? surgeAt(u, reduced) : 0; U.uSurge.value.set(reduced ? 1e6 : (u - SURGE.from) * SURGE.v, k); }
      if (CT[6] < 1) { CT[6] = Math.min(1, CT[6] + dt * 2); const q = CT[6] * CT[6] * (3 - 2 * CT[6]); for (let i = 0; i < 5; i++) PN[i].copy(P0[i]).lerp(P1[i], q); }
      gate.visible = known && (CT[1] === 0 || (MO[0] < 1 && !D.city()));   // (… until the black is whole: the storm's sky never comes back for a frame)
      rings.visible = rings.count > 0; ringsGlow.visible = rings.visible && night && softL > 0;
      // (the warm frames: every weather mesh is DRAWN, at nothing — its program + the noise are the GPU's before the first drive)
      if (primed) {
        if (!rain.visible) { rain.visible = true; rainG.instanceCount = 1; rainU.uA.value = 0; }
        if (!snow.visible) { snow.visible = true; snowG.instanceCount = 1; snowU.uA.value = 0; }
        if (!bank.visible) { bank.visible = true; bankU.uK.value = 0; mistU.uK.value = 0; }
        mist.visible = true;
        if (!flash.visible) { flash.visible = true; flashU.uF.value.x = 0; }
        // (… TUNNEL CITY's rings + its mouth too: what compiles there costs 50 – 80 ms in the middle of a run)
        if (was < 0) was = rings.count > 0 ? 1 : 0;
        gate.visible = true;
        if (!rings.count) rings.count = ringsGlow.count = 1;
        rings.visible = true; ringsGlow.visible = night && softL > 0;
      }
    },
    primed: () => primed,
    /** the warm frames (the view's prime): on = every weather mesh drawn at nothing; off = as the zone says */
    prime(on) {
      primed = !!on;
      if (!on && was >= 0) { if (!was) { rings.count = ringsGlow.count = 0; rings.visible = ringsGlow.visible = false; } was = -1; }
    },
    /** the fog's noise (the view puts it on the GPU behind the opening) */
    noise,
    /** the levels now: [0] fog · [1] snow · [2] the storm's weight */
    levels: K,
    /** the warm frames are being drawn (every program compiles) */
    primed: () => primed,
    /** the rain where the CARS are (their spray) */
    wet: () => (I[3] === TF && I[2] === 1 ? 1 : K[2]),
    /** (the band's height in points · the pictures' sizes: the glow's own · the soft pass's own) */
    size(w, h, pxH, glowH, softW, softH) { U.uAsp.value = w / h; U.uPtB.value = skyU.uBand.value * h; const e = 26 * pxH / h; hk0.value.set(1, e, hk0.value.z); hk1.value.set(pxH / Math.max(1, glowH), e, hk1.value.z); U.uRes.value.set(softW, softH); },
    fog(near, far) { fogU.value.set(near, far); },
    /** another car is watched: the city's clock as at a run's start (reset's own) */
    anew() { CT[0] = -1; CT[1] = 0; CT[10] = 0; },
    /** THE SHARE PICTURE is drawn from its own place on the road: the city not known yet, no mouth, no surge, its lights at once → what puts everything back as it was */
    apart() {
      const c = CT.slice(), m = MO.slice(), s = S.slice(), i = I[5], q = [...P0, ...P1, ...PN], k = q.map(x => x.clone());
      D.anew(); CT[5] = -1e9; I[5] = -1;
      return () => { CT.set(c); MO.set(m); S.set(s); I[5] = i; q.forEach((x, n) => x.copy(k[n])); };
    },
    reset() { D.anew(); I[0] = -1; I[1] = -1; I[2] = 0; clipU.value.w = 0; I[5] = -1; CT[5] = -1e9; MO.fill(0); U.uCity.value = 0; gate.visible = false; S[DST.mouth] = 0; S[DST.thunders] = 0; S[DST.inside] = 0; S[DST.flash] = 0; U.uFlash.value.x = 0; rings.count = 0; ringsGlow.count = 0; flash.visible = false; },
    info: () => ({ district: S[DST.d], weights: Array.from(W), rain: rain.visible ? rainG.instanceCount : 0, snow: snow.visible ? snowG.instanceCount : 0, fog: K[0], mist: mist.visible, bank: bank.visible, flakes: K[1], rainK: S[DST.rain],
      flash: S[DST.flash], flashOn: flash.visible, thunders: S[DST.thunders], inside: S[DST.inside], tunnelAt: I[1], clip: clipU.value.w, portalKnown: I[2], rings: rings.count, 
      city: { on: D.city() ? 1 : 0, lit: MO[1] >= MOUTH.reach ? MO[2] : 0, reach: MO[1], black: MO[0], pair: I[5] < 0 ? null : [TUNNEL_LIGHTS[I[5]].a, TUNNEL_LIGHTS[I[5]].b], surge: U.uSurge.value.y, night: CT[1] },
      ground: U.uDry.value.w, cloud: U.uK.value, mistRoad: [mistU.uRoad.value.x, mistU.uRoad.value.y], lane: [snowU.uLane.value.x, snowU.uLane.value.y, snowU.uLane.value.z, snowU.uLane.value.w],
      skies: { night: tex.night.filter(Boolean).length, day: tex.day.filter(Boolean).length } }),
    dispose() { ringG.dispose(); rainG.dispose(); snowG.dispose(); noise.dispose(); cityM.dispose(); gate.geometry.dispose(); gate.material.dispose(); rings.material.dispose(); ringsGlow.material.dispose(); rain.material.dispose(); snow.material.dispose();
      bank.geometry.dispose(); bank.material.dispose(); mist.geometry.dispose(); mist.material.dispose(); flash.geometry.dispose(); flash.material.dispose(); for (const l of ['night', 'day']) for (const t of tex[l]) if (t) t.dispose(); },
  };
  return D;
}
