// THE ALIEN RUNNER — THE FLIGHT (R4 — docs/alienrun.md "THE FLIGHT"): three looks in one stage: open space with broken satellites and the Earth growing ahead, straight through the space
// station, re-entry with the force field round the ship. All of it a VIEW: placed by the track's rows + the meters, never by a clock. Nothing big stands nearer than 4.6 m to the middle
// but the station's walls. The hit boxes are tuning.js#KINDS; every prop here stays inside them.
import * as THREE from 'three';
import { M, FLIGHT } from './tuning.js';
import { SEG, TRIP_LEN } from './course.js';
import { hx, v3, own, CEL, U, celMat, edgeMat, many, still, light, over } from './look.js';
import { forge, box, tube, ball, lathe, hash } from './forge.js';
import { SKY_LIB, SKY_V } from './moon.js';

/** where purple is allowed in the flight: the station's strips + its mouth, the nebula, the sky of the re-entry. Never on a prop (tests/alienrun-lab.test.mjs) */
const VIOLET = { strip: 0x9a5cff, mouth: 0xb79cff, nebula: 0x3a1f6b, reentry: 0x3b1d6e };
/** the clouds under him in the re-entry, seen from above: three flat steps, a pale edge on the near ones, the dark between them */
const DECK = { lit: 0xa9a6e0, mid: 0x6f6cb4, low: 0x413f78, edge: 0xc4c1f2, gap: 0x0c0f2c };
const H = Math.PI / 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), smooth = x => { const u = clamp(x); return u * u * (3 - 2 * u); }, mix = (a, b, k) => a + (b - a) * k;
const glsl = c => `vec3(${hx(c).map(v => v.toFixed(3)).join(', ')})`;

/** THE NOISE: one small picture made at load, it repeats without a seam. r = soft clouds · g = finer ones · b = small spots · a = long threads */
function noise(n = 128) {
  const D = new Uint8Array(n * n * 4), oct = (x, y, p, s) => { const X = x * p / n, Y = y * p / n, i = Math.floor(X), j = Math.floor(Y), u = smooth(X - i), v = smooth(Y - j), h = (a, b) => hash(((a % p) + p) % p * 7919 + ((b % p) + p) % p * 104729 + s * 15485863); return mix(mix(h(i, j), h(i + 1, j), u), mix(h(i, j + 1), h(i + 1, j + 1), u), v); };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const o = (y * n + x) * 4; D[o] = 255 * (oct(x, y, 4, 1) * 0.52 + oct(x, y, 8, 2) * 0.28 + oct(x, y, 16, 3) * 0.14 + oct(x, y, 32, 4) * 0.06); D[o + 1] = 255 * (oct(x, y, 8, 5) * 0.55 + oct(x, y, 16, 6) * 0.3 + oct(x, y, 32, 7) * 0.15);
    D[o + 2] = 255 * oct(x, y, 32, 8); D[o + 3] = 255 * (oct(x, y, 32, 9) * 0.6 + oct(x, y, 64, 10) * 0.4);
  }
  const t = new THREE.DataTexture(D, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

// THE SKY, one draw. uSky = (height, horizon, stars, veil) · uE = the Earth on the screen · uMaps = (maps, turn, drift) · uZ = (how fine, the thin air line, how much nebula, town lights on the globe)
// uD = (the sheet of the clouds: depth a point, meters flown, meters across a point, how far the camera stands beside the middle)
// uR = (how far into the re-entry sky, heat, meters flown, the burst at the station's exit) · uV = (the road's middle on the screen, how fast the road widens under the horizon, how far below the clouds lie, the towns)
const SKY_F = `uniform vec4 uSky; uniform vec3 uTop; uniform vec3 uLow; uniform vec3 uHaze; uniform vec4 uE; uniform vec3 uL; uniform vec3 uMaps; uniform vec4 uZ; uniform vec4 uR; uniform vec4 uV; uniform vec4 uD; uniform float uT; uniform float uW; varying vec2 vP; ${SKY_LIB}
/** the puffs of a cloud, one before another: -1 = none here, else how light (three steps, the light on their tops); their edge is scalloped, each column stands a little off the next */
float puffs(vec2 p, float s) { float bx = floor(p.x - 0.5), top = -1.0, c = -1.0; for (int k = 0; k < 4; k++) { float x = bx + mod(float(k), 2.0), y = p.y + 0.9 * h21(vec2(x, s)); vec2 i = vec2(x, floor(y - 0.5) + floor(float(k) * 0.5)); float h = h21(i + s); if (h < 0.22 || h < top) continue;
  float r = 0.40 + 0.38 * h21(i + s + 8.0); vec2 q = (vec2(p.x, y) - i - 0.5 - (0.96 - r - 0.18) * 0.6 * (vec2(h21(i + s + 1.7), h21(i + s + 5.1)) - 0.5)) / r; float n = 7.0 + floor(4.0 * h), d = length(q), b = 0.84 + 0.16 * sqrt(abs(sin(atan(q.y, q.x) * n * 0.5 + h * 6.0))); if (d > b) continue;
  top = h; c = length(q - vec2(-0.10, 0.34)) > 0.95 * b ? 0.95 : length(q - vec2(-0.04, 0.66)) > mix(0.86, 0.92 * b, smoothstep(0.45, 0.8, d)) ? 0.48 : 0.12; } return c; }
/** the far bank: one row of scallops, 30 to 60 points wide; how far under its top edge a point lies (y up) */
float bank(vec2 p, float s, float w) { p.y += 5.0 * sin(p.x * 0.021 + s * 2.1) + 3.0 * sin(p.x * 0.047 + s); float i = floor(p.x / w), t = -5.0; for (int k = -1; k < 2; k++) { float j = i + float(k), h = h21(vec2(j, s)), h2 = h21(vec2(j, s + 4.0)), r = w * (0.60 + 0.28 * h), x = p.x - (j + 0.5 + 0.4 * (h2 - 0.5)) * w; if (abs(x) < r) t = max(t, sqrt(r * r - x * x) * (0.8 + 0.2 * h2) - r * 0.68 + 7.0 * (h2 - 0.3)); } return t - p.y; }
void main() {
  float hor = uSky.y, up = clamp(1.0 - vP.y / hor, 0.0, 1.0), below = vP.y - hor, g = 0.0; vec3 c = mix(uLow, uTop, smoothstep(0.0, 0.85, up));
  float q = uE.w > 0.0 ? length((vP - uE.xy) / uE.z) : 2.0;
  if (below < 0.0 || uR.x <= 0.0) {
    if (below > 0.0) c = mix(uHaze, uLow * 0.45, smoothstep(0.0, 260.0, below) * uZ.y); else c = mix(c, uHaze, 0.85 * exp(min(below, 0.0) / 9.0));
    if (q > 1.0) {
      if (uZ.z > 0.0 && below < 0.0) { vec2 p = (vP - vec2(uW * 0.5, hor)) * 0.0021; float a = texture2D(uN, p * 0.8 + vec2(0.13, 0.4)).r, b = texture2D(uN, p * vec2(1.5, 2.1) + a * 0.5).g; float band = 1.0 - abs(p.x * 0.75 + p.y + 0.36) * 2.4; float n = smoothstep(0.42, 0.95, a * 0.75 + b * 0.35 + band * 0.22) * smoothstep(0.0, 0.16, up);
        c = mix(c, ${glsl(0x18275f)}, smoothstep(0.30, 0.75, a) * 0.5 * uZ.z * smoothstep(0.0, 0.2, up)); c = mix(c, ${glsl(VIOLET.nebula)}, n * uZ.z); }
      float s = max(stars(vP, 23.0, 0.42), stars(vP + 71.0, 41.0, 0.5)); c += vec3(0.86, 0.92, 1.0) * s * uSky.z * (below > 0.0 ? 0.5 : smoothstep(0.0, 0.25, up + (1.0 - uZ.y) * 0.0)); }
    if (uE.w > 0.0) arEarth(c, g, vP, uE.xyz, uL, uMaps, vec4(uZ.x, uZ.y, hor + 2.0 + (1.0 - uZ.y) * 900.0, uZ.w * smoothstep(4.0, 30.0, abs(vP.x - uV.x) - max(below, 0.0) * uV.y)));
  }
  if (uR.x > 0.0) {
    if (below >= 0.0) { // THE CLOUD DECK: a flat sheet far below, it runs under him; small towns between the clouds, never behind the lanes
      vec3 e = ${glsl(DECK.gap)}; float z = uD.x / (below + 1.0) + uD.y, x = uD.w + (vP.x - uV.x) * uD.z / (below + 1.0);   // (meters on the sheet below him: it runs as fast as the road)
      if (below > 30.0) { float s = 0.62; vec2 i = floor(vec2(x, z) * s); float h = h21(i + 3.0); if (h < 0.5 * smoothstep(30.0, 95.0, below)) { vec2 o = (i + 0.3 + 0.4 * vec2(h21(i + 1.7), h21(i + 5.1))) / s; float ty = uD.x / max(0.5, o.y - uD.y) - 1.0, tx = uV.x + (o.x - uD.w) * (ty + 1.0) / uD.z, r = length(vec2(tx, hor + ty) - vP) / (1.0 + 0.5 * h21(i + 8.0)); float out1 = smoothstep(6.0, 26.0, abs(vP.x - uV.x) - below * uV.y);
        float l = ((1.0 - smoothstep(0.8, 1.2, r)) + 0.3 * exp(-r * r * 0.3)) * out1 * uV.w; e = mix(e, ${glsl(0xffe9a0)}, min(1.0, l)); g += l * 0.3; } }
      c = mix(c, mix(uHaze, e, smoothstep(2.0, 70.0, below)), uR.x); }
    else { float n = exp(min(below, 0.0) / 46.0), m = exp(min(below, 0.0) / 9.0); { vec2 q2 = vec2((vP.x - uW * 0.5) * 0.0011, below * 0.0052 + uT * 0.004); float a = texture2D(uN, q2 + 0.2).r, b = texture2D(uN, q2 * vec2(2.3, 2.0) + 0.6).g, k = a * 0.7 + b * 0.3; c = mix(c, mix(${glsl(0x1c2a78)}, ${glsl(0x6a2a80)}, uR.y), smoothstep(0.50, 0.54, k) * 0.34 * uR.x * smoothstep(0.0, -30.0, below) * smoothstep(-281.0, -120.0, below)); } c = mix(c, mix(${glsl(0x5b2f9a)}, ${glsl(0xc22a72)}, uR.y * 0.8), n * uR.x * (0.30 + 0.32 * uR.y)); c = mix(c, mix(${glsl(0x5fc4ff)}, ${glsl(0xff7fb8)}, smoothstep(0.1, 0.7, uR.y)), m * uR.x * 0.5); }
  }
  if (uR.x > 0.0 && below > -44.0 && below < 118.0) { // THE FAR BANK (R6): all the far clouds are one, in four rows, the first stands before the horizon's line; under the lanes only the two darker steps
    float lane = 1.0 - smoothstep(-4.0, 10.0, abs(vP.x - uV.x) - max(below, 0.0) * uV.y), k = smoothstep(0.35, 0.9, uR.x); vec3 lo = ${glsl(DECK.low)}, mi = ${glsl(DECK.mid)}, li = mix(${glsl(DECK.lit)}, mi, lane);
    for (int i = 0; i < 4; i++) { float q = float(i), w = 38.0 + 5.0 * q; vec2 p = vec2(vP.x + uD.w * (3.0 + 5.0 * q) + q * 17.0 + uT * (1.2 + q), -below - (i == 0 ? 11.0 : 5.0) + q * (12.0 + 2.5 * q)); float t = bank(p, q + 3.0, w), t2 = bank(p + vec2(-5.0, 8.0 + q), q + 3.0, w), t3 = bank(p * vec2(0.8, 1.0) + vec2(-9.0, 22.0), q + 8.0, w);
      if (t > -1.0) { vec3 b = mix(li, mi, smoothstep(-0.7, 0.7, t2)); b = mix(b, lo, smoothstep(-0.7, 0.7, t3)); b = mix(b, uHaze, 0.34 - 0.10 * q); float a = smoothstep(-0.7, 0.7, t) * k * (1.0 - smoothstep(58.0, 116.0, below)); c = mix(c, b, a); g *= 1.0 - a; } } }
  if (uSky.w > 0.0) { // THROUGH THE CLOUDS: they fly up past him
    vec3 e = ${glsl(0x241f52)}; float n = 0.1, b0 = puffs(vec2(vP.x / 96.0 + 0.3, vP.y / 90.0 + uR.z * 7.0), 3.0), b1 = puffs(vec2(vP.x / 205.0 + 0.1, vP.y / 180.0 + uR.z * 7.6), 9.0);
    if (b0 >= 0.0) { n = 0.55; e = mix(${glsl(0x322c68)}, ${glsl(0x463f88)}, b0); } if (b1 >= 0.0) { n = 1.0; e = mix(${glsl(0x4c4590)}, ${glsl(0x8a82d4)}, b1); } c = mix(c, e, smoothstep(0.0, 0.25, uSky.w - (1.0 - n) * 0.5)); g *= 1.0 - uSky.w; }
  c = mix(c, vec3(1.0), uR.w); gl_FragColor = vec4(c, g); }`;

// ---------------------------------------------------------------- THE SATELLITES: two of them, broken; body in the middle, a panel above + below: no gap a ship fits through (all of it within 0.68 m, under 4.7 m)
const GOLD = 0xffd43b, GOLD2 = 0xf0c02c, SHADE = 0xa98718, PANEL = 0x2f6be0, PANEL2 = 0x2558c4, FRAME = 0xa9c4f2, INK = 0x18203a, IRON = 0x4a5a8c, Z = -0.7;
/** a sun panel standing up from its foot at (0, y): `l` long, bent by `a` at the foot; `torn` = a corner is gone */
function panel(y, l, up, a = 0, torn = false) {
  const s = up ? 1 : -1, c = Math.cos(a), k = Math.sin(a), on = (px, py, pz, w, h, d, col, turn = 0) => [box(w, h, d, 0.015), col, { at: [px, y + s * (py * c - pz * s * k), Z + py * k * -1 * s * s + pz * c], turn: [-a * s, 0, turn] }], out = [];
  out.push(on(-0.56, l / 2, 0, 0.12, l, 0.12, FRAME), on(0.56, torn ? l * 0.36 : l / 2, 0, 0.12, torn ? l * 0.72 : l, 0.12, FRAME), on(0, 0.06, 0, 1.1, 0.12, 0.12, FRAME));
  if (!torn) out.push(on(0, l - 0.06, 0, 1.1, 0.12, 0.12, FRAME)); else out.push(on(-0.24, l - 0.06, 0, 0.6, 0.12, 0.12, FRAME), on(0.3, l * 0.79, 0, 0.62, 0.12, 0.12, FRAME, s * -0.62));
  const rows = 3, hh = (l - 0.2) / rows; for (let i = 0; i < rows; i++) for (const x of [-0.26, 0.26]) { if (torn && i === rows - 1 && x > 0) continue; out.push(on(x, 0.12 + hh * (i + 0.5), 0, 0.46, hh - 0.05, 0.07, (i + (x > 0)) % 2 ? PANEL2 : PANEL)); }
  out.push(on(0, l / 2, -0.05, 1.04, l - 0.14, 0.03, INK)); return out;
}
const hinge = (y, r = 0.13) => [[tube(r, r, 0.86, 12), INK, { at: [0, y, Z], turn: [0, 0, H] }], ...[-0.3, 0.3].map(x => [tube(r * 1.25, r * 1.25, 0.14, 12), IRON, { at: [x, y, Z], turn: [0, 0, H] }])];
const SAT_A = [
  [box(1.12, 1.44, 1.06, 0.12), GOLD, { at: [0, 2.32, Z] }], [box(1.16, 0.16, 1.1, 0.03), SHADE, { at: [0, 1.86, Z] }], [box(1.16, 0.16, 1.1, 0.03), SHADE, { at: [0, 2.8, Z] }], [box(0.16, 0.9, 0.06, 0.02), SHADE, { at: [-0.46, 2.32, -0.15] }],
  [lathe([[0, 0], [0.16, 0.02], [0.32, 0.09], [0.4, 0.19], [0.36, 0.19], [0.2, 0.09], [0, 0.06]], 20), GOLD2, { at: [0.06, 2.33, -0.17], turn: [H, 0, 0] }], [tube(0.03, 0.04, 0.2, 8), INK, { at: [0.06, 2.33, -0.05], turn: [H, 0, 0] }], [ball(0.075, 10, 8), INK, { at: [0.06, 2.33, 0.05] }],
  ...hinge(3.14, 0.15), ...panel(3.2, 1.62, true, 0.61, true), ...hinge(1.5), ...panel(1.46, 1.42, false),
  [tube(0.03, 0.03, 0.5, 6), INK, { at: [0.36, 3.36, -0.42], turn: [0.7, 0, -0.5] }]];
const SAT_B = [
  [tube(0.56, 0.56, 1.3, 10), GOLD, { at: [0, 2.32, Z], flat: 1 }], [tube(0.6, 0.6, 0.18, 10), SHADE, { at: [0, 1.78, Z], flat: 1 }], [tube(0.6, 0.6, 0.18, 10), SHADE, { at: [0, 2.86, Z], flat: 1 }], [box(0.52, 0.44, 0.1, 0.04), SHADE, { at: [0, 2.34, -0.14] }], [box(0.36, 0.28, 0.1, 0.03), INK, { at: [0, 2.34, -0.11] }],
  ...[-1, 1].map(s => [tube(0.1, 0.15, 0.24, 10), INK, { at: [s * 0.36, 1.62, -0.34] }]), ...hinge(3.06), ...panel(3.1, 1.52, true), ...hinge(1.52, 0.15), ...panel(1.46, 1.68, false, 0.61, true)];
// ---------------------------------------------------------------- THE DOORS: thick plates, two panel lines (the side door: one seam), no white on them: the white edge is the view's
const DOOR = 0x8794aa, DOOR2 = 0x5a6780, DOOR3 = 0x9aa6bb, DW = 1.8;
const LOW = [[box(DW, 3.02, 0.56, 0.07), DOOR, { at: [0, 1.5, -0.3] }], [box(DW - 0.36, 0.17, 0.06, 0.02), DOOR2, { at: [0, 0.95, -0.01] }], [box(DW - 0.36, 0.17, 0.06, 0.02), DOOR2, { at: [0, 1.85, -0.01] }], [box(DW - 0.12, 0.2, 0.6, 0.04), DOOR3, { at: [0, 2.72, -0.3] }]];
const HIGH = [[box(DW, 5.7, 0.56, 0.07), DOOR, { at: [0, 4.3, -0.3] }], [box(DW - 0.36, 0.17, 0.06, 0.02), DOOR2, { at: [0, 2.5, -0.01] }], [box(DW - 0.36, 0.17, 0.06, 0.02), DOOR2, { at: [0, 3.5, -0.01] }], [box(DW - 0.12, 0.2, 0.6, 0.04), DOOR3, { at: [0, 1.72, -0.3] }]];
const SIDE = [[box(DW, 7.2, 0.56, 0.07), DOOR, { at: [0, 3.55, -0.3] }], [box(0.17, 6.9, 0.05, 0.01), 0x232c44, { at: [0, 3.5, 0] }], ...[-1, 1].map(s => [box(0.1, 6.8, 0.05, 0.02), DOOR3, { at: [s * 0.74, 3.5, -0.01] }])];

// ---------------------------------------------------------------- THE STATION: the hull he flies at, the corridor in pieces of ~12 m (walls with open windows, a roof the last ones don't have)
const WALL = 0x141b38, RIB = 0x222c55, TRIM = 0x33406f, FLOOR = 0x10162f, SHELL = 0x8391c0, SHELL2 = 0x6473a6, PALE = 0x9fadd6, NAVY = 0x25305a, WIN = 0xffe9a8, WX = 3.5, TOP = 7.05, BAY = 12;
const BAY_P = [[box(2 * WX + 0.4, 0.3, BAY, 0), FLOOR, { at: [0, -0.24, -BAY / 2] }], [box(2 * WX, 0.05, 0.3, 0), 0x171e3e, { at: [0, -0.09, -0.5] }], ...[-1, 1].flatMap(s => [[box(0.34, 0.06, BAY, 0), 0x2a2f66, { at: [s * 3.12, -0.08, -BAY / 2] }], [box(0.05, 0.05, BAY, 0), 0x0a0f22, { at: [s * 1.9, -0.085, -BAY / 2] }]]), [box(0.05, 0.05, BAY, 0), 0x0a0f22, { at: [0, -0.085, -BAY / 2] }], ...[-1, 1].flatMap(s => [
  [box(0.36, 2.3, BAY, 0), WALL, { at: [s * (WX + 0.18), 0.95, -BAY / 2] }], [box(0.36, 1.2, BAY, 0), WALL, { at: [s * (WX + 0.18), 6.5, -BAY / 2] }], [box(0.36, 3.9, 2.2, 0), WALL, { at: [s * (WX + 0.18), 4.0, -1.1] }], [box(0.36, 3.9, 0.5, 0), WALL, { at: [s * (WX + 0.18), 4.0, -6.9] }],
  [box(0.5, 7.4, 0.62, 0.08), RIB, { at: [s * (WX + 0.02), 3.5, -0.5] }],
  ...[[-4.45, 4.5], [-9.6, 4.8]].flatMap(([z, l]) => [[box(0.14, 0.16, l, 0.02), TRIM, { at: [s * (WX + 0.02), 2.16, z] }], [box(0.14, 0.16, l, 0.02), TRIM, { at: [s * (WX + 0.02), 5.84, z] }]]), ...[-2.26, -6.62, -7.2].map(z => [box(0.14, 3.7, 0.14, 0.02), TRIM, { at: [s * (WX + 0.02), 4.0, z] }]),
  [box(0.1, 0.17, BAY, 0), VIOLET.strip, { at: [s * (WX - 0.04), 1.32, -BAY / 2], glow: 0.55 }], [box(0.1, 0.12, BAY, 0), VIOLET.strip, { at: [s * (WX - 0.04), 6.45, -BAY / 2], glow: 0.5 }],
  [tube(0.11, 0.11, BAY, 8), TRIM, { at: [s * (WX - 0.16), 0.62, -BAY / 2], turn: [H, 0, 0] }], [tube(0.07, 0.07, BAY, 6), SHELL2, { at: [s * (WX - 0.12), 0.36, -BAY / 2], turn: [H, 0, 0] }]])];
const ROOF_P = [[box(2 * WX + 0.7, 0.3, BAY, 0), WALL, { at: [0, TOP + 0.15, -BAY / 2] }], [box(2 * WX, 0.42, 0.62, 0.08), RIB, { at: [0, TOP - 0.16, -0.5] }], [box(1.7, 0.16, BAY, 0.03), RIB, { at: [0, TOP - 0.05, -BAY / 2] }], ...[-1, 1].map(s => [tube(0.13, 0.13, BAY, 8), TRIM, { at: [s * 1.5, TOP - 0.16, -BAY / 2], turn: [H, 0, 0] }])];
/** a window of the hull: a frame + a warm pane, on a face that looks at him */
const pane = (x, y, z, w, h) => [[box(w + 0.22, h + 0.22, 0.12, 0.03), NAVY, { at: [x, y, z] }], [box(w, h, 0.16, 0.02), WIN, { at: [x, y, z + 0.02], glow: 0.5 }]];
const HULL_P = (() => {
  const P = [], y0 = 3.3, wing = s => { const out = [[tube(0.16, 0.16, 20, 8), PALE, { at: [s * 21, 4.4, -5], turn: [0, 0, H] }]]; for (let i = 0; i < 5; i++) { const x = s * (14 + i * 3.9); for (const v of [-1, 1]) { const y = 4.4 + v * 3.9; out.push([box(3.5, 6.6, 0.14, 0.03), 0x5b6fae, { at: [x, y, -5] }]); for (let k = 0; k < 3; k++) for (const u of [-1, 1]) out.push([box(1.5, 1.95, 0.1, 0.01), (k + i + (u > 0)) % 2 ? 0x1b3478 : 0x22408c, { at: [x + u * 0.83, y + (k - 1) * 2.12, -4.93] }]); } } out.push([ball(0.32, 10, 8), 0xff4a5a, { at: [s * 32, 4.4, -4.8], glow: 2 }]); return out; };
  // the collar round the mouth: eight plates, the mouth lit violet inside it
  for (const s of [-1, 1]) { P.push([box(1.5, 9.4, 4, 0.3), SHELL, { at: [s * 5.1, y0, -2] }], [box(0.5, 7.4, 1.2, 0.05), VIOLET.mouth, { at: [s * 4.02, y0, -0.35], glow: 0.3 }], [box(0.34, 7.0, 2.6, 0.03), VIOLET.strip, { at: [s * 3.68, y0, -2.2], glow: 0.4 }], [box(0.7, 2.2, 0.3, 0.06), SHELL2, { at: [s * 5.1, y0 + 2.6, 0.05] }], [box(0.7, 2.2, 0.3, 0.06), SHELL2, { at: [s * 5.1, y0 - 2.6, 0.05] }]);
    P.push([tube(3.1, 3.1, 7.2, 20), SHELL, { at: [s * 9.2, y0 + 0.5, -5.2], turn: [0, 0, H] }], ...[6.1, 9.2, 12.4].map(x => [tube(3.28, 3.28, 0.5, 20), SHELL2, { at: [s * x, y0 + 0.5, -5.2], turn: [0, 0, H] }]), [tube(2.2, 2.9, 0.9, 20), NAVY, { at: [s * 13.1, y0 + 0.5, -5.2], turn: [0, 0, s * -H] }]);
    for (const x of [7.05, 8.25, 10.15, 11.35]) P.push(...pane(s * x, y0 + 1.1, -2.17, 0.74, 0.74)); P.push([ball(0.26, 10, 8), 0xff4a5a, { at: [s * 6.0, 8.6, -1.6], glow: 2 }], ...wing(s)); }
  P.push([box(11.7, 1.5, 4, 0.3), SHELL, { at: [0, 8.1, -2] }], [box(11.7, 1.5, 4, 0.3), SHELL2, { at: [0, -1.5, -2] }], [box(8.5, 0.5, 1.2, 0.05), VIOLET.mouth, { at: [0, 7.2, -0.35], glow: 0.3 }], [box(8.5, 0.4, 1.2, 0.05), VIOLET.mouth, { at: [0, -0.5, -0.35], glow: 0.3 }]);
  P.push([box(6.4, 3.0, 5, 0.6), PALE, { at: [0, 10.2, -4.2] }], [tube(1.5, 2.1, 2.2, 16), SHELL, { at: [0, 12.7, -4.4] }], [tube(0.08, 0.1, 5, 8), PALE, { at: [0, 16.0, -4.4] }], [ball(0.36, 10, 8), 0xff4a5a, { at: [0, 18.6, -4.4], glow: 2 }]); for (const x of [-2.1, -0.7, 0.7, 2.1]) P.push(...pane(x, 10.3, -1.64, 0.8, 0.9));
  P.push([lathe([[0, 0], [0.7, 0.08], [1.3, 0.36], [1.7, 0.8], [1.55, 0.8], [1.2, 0.5], [0, 0.2]], 24), PALE, { at: [5.4, 12.4, -3.6], turn: [1.1, 0, -0.5] }], [tube(0.12, 0.16, 3.2, 8), SHELL2, { at: [5.0, 10.6, -4] }]); return P;
})();

// ---------------------------------------------------------------- THE BURNING ROCKS: dark, their front on fire, three wide cracks, a crimson rim; the tail + the embers are shaders of their own
const HOT = 0xffe68a, CRIMSON = 0xe0183c, PINK = 0xff4fa3, CORE = 0x1a1024;
const ROCK_V = 'varying vec3 vO; varying vec3 vN; varying float vD; varying float vS; void main() { vO = position; mat4 X = modelMatrix * instanceMatrix; vec4 w = X * vec4(position, 1.0); vN = mat3(X) * normal; vS = instanceMatrix[3].x; vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; }';
const ROCK_F = `${CEL} varying vec3 vO; varying vec3 vN; varying float vD; varying float vS;
void main() { vec3 n = normalize(vN); float f = dot(n, normalize(vec3(0.0, -0.80, 0.60))) + 0.05 * sin(vO.x * 9.0 + uT * 7.0) * sin(vO.y * 7.0 - uT * 9.0), w = fwidth(f) + 0.012; vec3 c = arCel(${glsl(CORE)} * 1.9, dot(n, uSun)); float g = 0.0;
  // (three cracks run up from the fire: a fan, never two dots + a line: it must not read as a face)
  float k = 9.0, zig = 0.05 * sin(vO.y * 11.0); k = min(k, abs(vO.x + zig + 0.02 - vO.y * 0.10)); k = min(k, abs(vO.x - 0.27 + zig - vO.y * 0.26)); k = min(k, abs(vO.x + 0.31 + zig + vO.y * 0.22)); k += 0.10 * smoothstep(0.45, 1.0, vO.y);
  float kw = fwidth(k) + 0.008, in1 = 1.0 - smoothstep(0.036 - kw, 0.036 + kw, k), out1 = 1.0 - smoothstep(0.082 - kw, 0.082 + kw, k); c = mix(c, ${glsl(CRIMSON)}, out1); c = mix(c, ${glsl(HOT)}, in1); g = in1 * 0.4;
  float rim = smoothstep(-w, w, f - 0.33), hot = smoothstep(-w, w, f - 0.55); c = mix(c, ${glsl(CRIMSON)}, rim); c = mix(c, ${glsl(HOT)}, hot); g = max(g * (1.0 - rim), hot * 0.34); float q = smoothstep(uFog.x, uFog.y, vD) * 0.55; gl_FragColor = vec4(mix(c, uFogC, q), g * (1.0 - q)); }`;
const TAIL_V = 'varying vec2 vQ; varying float vS; varying float vD; varying float vY; void main() { vQ = uv; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vY = position.y; vS = instanceMatrix[3].x * 0.31 + instanceMatrix[3].z * 0.0; vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; }';
const TAIL_F = `${CEL} uniform sampler2D uN; varying vec2 vQ; varying float vS; varying float vD; varying float vY;
void main() { float x = vQ.x * 2.0 - 1.0, h = vQ.y; float a = texture2D(uN, vec2(x * 0.16 + vS, h * 0.55 - uT * 1.15)).g, b = texture2D(uN, vec2(x * 0.36 + vS + 0.4, h * 1.2 - uT * 2.1)).g; float e = 0.93 * (1.0 - pow(h, 0.95)) + (a - 0.5) * 0.75 * smoothstep(0.0, 0.3, h) + (b - 0.5) * 0.45 * smoothstep(0.1, 0.5, h) - abs(x) - 0.4 * (1.0 - smoothstep(0.0, 0.10, h));
  float w = fwidth(e) + 0.01; float k = smoothstep(-w, w, e) * (1.0 - smoothstep(0.92, 1.0, abs(x))); vec3 c = mix(${glsl(CRIMSON)}, ${glsl(PINK)}, smoothstep(0.20 - w, 0.20 + w, e)); c = mix(c, ${glsl(HOT)}, smoothstep(0.62 - w, 0.62 + w, e + 0.10 * (1.0 - h)));
  k *= mix(0.94, 0.34 * (1.0 - smoothstep(4.8, 7.2, vY)), smoothstep(2.9, 5.2, vY)); k *= 1.0 - smoothstep(uFog.x, uFog.y, vD) * 0.6; gl_FragColor = vec4(c * k, k); }`;
const EMBER_V = `attribute vec3 aQ; varying vec2 vQ; varying float vA; uniform float uT; void main() { float t = fract(uT * (0.7 + aQ.y * 0.7) + aQ.x), s = (0.055 + 0.05 * aQ.z) * (1.0 - t * 0.7); vec4 o = modelMatrix * instanceMatrix * vec4((aQ.z - 0.5) * 1.1 + 0.16 * sin(t * 9.0 + aQ.x * 6.0), 1.6 + t * (3.2 + aQ.y * 2.4), -0.5 - t * 1.6, 1.0); vec4 v = viewMatrix * o; v.xy += position.xy * s * 2.0; vQ = position.xy * 2.0; vA = 1.0 - t; gl_Position = projectionMatrix * v; }`;
const EMBER_F = `varying vec2 vQ; varying float vA; void main() { float d = abs(vQ.x) + abs(vQ.y); float a = (1.0 - smoothstep(0.7, 1.0, d)) * min(1.0, vA * 2.0); gl_FragColor = vec4(mix(${glsl(PINK)}, ${glsl(HOT)}, step(0.45, vA)) * a, a); }`;

// THE BUBBLE: uF = (how far it is up, the wave's age 0 … 1, the heat, pixels a point) · uHit = the side the wave starts from · vS = half its size in points
export const BUBBLE_F = `varying vec2 vQ; varying vec2 vS; uniform vec4 uF; uniform vec2 uHit;
float arc(vec2 p, float a, float r, float half1, float thick) { float an = atan(p.y, p.x) - a; an = abs(mod(an + 3.14159, 6.28318) - 3.14159); float l = length(p), u = clamp(an / half1, 0.0, 1.0); return 1.0 - smoothstep(thick * sqrt(1.0 - u * u) - 0.5, thick * sqrt(1.0 - u * u) + 0.5, abs(l - r)) - step(1.0, u); }
void main() { float d = length(vQ); vec2 P = vQ * vS; float off = (1.0 - d) * length(P) / max(d, 1e-4); if (off < -7.0) discard;   // (points inside the rim)
  float cut = smoothstep(-0.6, 0.6, off), rim = 1.0 - smoothstep(0.0, 9.0, off), a = (0.06 + 0.10 * smoothstep(0.55, 1.0, d) + 0.54 * rim * rim) * cut + (1.0 - cut) * 0.22 * exp(min(off, 0.0) / 2.2); vec3 c = vec3(0.490, 1.0, 0.118);
  a = mix(a, a * 1.15 + 0.03, uF.z);
  if (uF.y < 1.0 && d < 1.0) { // the hexagons, drawn round the ball: 14 points each
    vec2 p = P * (1.0 + 0.45 * d * d) / 14.0, r = vec2(1.0, 1.7320508), h = r * 0.5, A = mod(p, r) - h, B = mod(p - h, r) - h, q = dot(A, A) < dot(B, B) ? A : B, id = (p - q) * 14.0 / vS; q = abs(q); float e = 0.5 - max(dot(q, vec2(0.5, 0.8660254)), q.x);
    float far = length(id / (1.0 + 0.45 * dot(id, id) * 0.5) - uHit), t = uF.y * 2.9, k = smoothstep(t - 1.25, t - 0.1, far) * (1.0 - smoothstep(t - 0.1, t + 0.15, far)) * (1.0 - 0.55 * uF.y), ln = 1.0 - smoothstep(0.055, 0.12, e), hx = k * (0.30 + 0.62 * ln);
    c = mix(c, vec3(0.894, 1.0, 0.816), clamp(hx * 1.2, 0.0, 1.0) * (0.35 + 0.65 * ln)); a = max(a, min(0.95, hx * cut + a * 0.9)); }
  float hi; { vec2 n = vec2(P.x / vS.x * vS.y, P.y); hi = max(arc(n, 0.86, vS.y * 0.80, 0.34, 2.3), 0.65 * arc(n, 3.92, vS.y * 0.82, 0.13, 1.7)); hi = clamp(hi, 0.0, 1.0); }
  c = mix(c, vec3(0.894, 1.0, 0.816), hi); a = max(a, hi * 0.9); a = clamp(a * uF.x, 0.0, 1.0); gl_FragColor = vec4(c * a, a); }`;   // (R6: inside the bubble exp(off / 2.2) grows to 1e11; an iPhone's `cut` is a hair under 1 there: green speckles)
// THE CLOUDS SEEN FROM ABOVE: four shapes in one small picture made at load. r = how far to the edge · g = the same, moved to the light · b = moved away from it · a = how much the edge looks at the light
const CW = 128, CH = 64, CR = 0.62;
function puffs() {
  const D = new Uint8Array(CW * 2 * CH * 2 * 4), LXY = [0.72, 0.69];
  for (let v = 0; v < 4; v++) {
    const C = [[0, -0.02, 0.33], [-0.33, 0.0, 0.27], [0.34, -0.03, 0.26]], n = 9; for (let i = 0; i < n; i++) { const a = (i + 0.5 * hash(v * 97 + i)) / n * Math.PI * 2, r = 0.15 + 0.10 * hash(v * 31 + i * 7 + 2); C.push([Math.cos(a) * (0.70 - 0.4 * (r - 0.15)), Math.sin(a) * (0.245 - 0.3 * (r - 0.15)), r]); }
    const sd = (x, y) => { let m = 9; for (const [a, b, r] of C) m = Math.min(m, Math.hypot(x - a, y - b) - r); return m; }, q = d => Math.round(255 * clamp(0.5 - d / CR));
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const X = ((x + 0.5) / CW - 0.5) * 2, Y = (y + 0.5) / CH - 0.5, o = ((y + (v >> 1) * CH) * CW * 2 + x + (v & 1) * CW) * 4, e = 0.02, gx = sd(X + e, Y) - sd(X - e, Y), gy = sd(X, Y + e) - sd(X, Y - e), l = Math.hypot(gx, gy) || 1; D[o] = q(sd(X, Y)); D[o + 1] = q(sd(X - 0.07, Y - 0.10)); D[o + 2] = q(sd(X + 0.10, Y + 0.13)); D[o + 3] = Math.round(255 * (0.5 + 0.5 * (gx * LXY[0] + gy * LXY[1]) / l)); }
  }
  const t = new THREE.DataTexture(D, CW * 2, CH * 2); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
/** the places of the clouds: [across, along (a share of its own stretch), how wide, which shape] + [the stretch, how far away it has grown]; one grid a level, every cloud a little off its cell */
function deckGeo() {
  const g = new THREE.InstancedBufferGeometry(), b = quad(1, 1), a = [], k = []; g.index = b.index; g.setAttribute('position', b.attributes.position); let s = 11; const r = () => hash(s++);
  for (const [cx, cz, half, per, far] of [[6.4, 5.5, 26, 77, 66], [5.6, 6.3, 15, 44.1, 34], [3.0, 2.6, 8, 26, 17], [2.5, 1.9, 5.5, 15.2, 7]]) for (let z = 0; z < Math.round(per / cz); z++) for (let x = -Math.ceil(half / cx); x <= half / cx; x++) { a.push((x + (z & 1) * 0.5 + (r() - 0.5) * 0.45) * cx, (z + (r() - 0.5) * 0.5) * cz / per, 1.3 + 0.85 * r(), Math.floor(r() * 4)); k.push(per, far); }
  const n = k.length / 2, A0 = new Float32Array(a), K0 = new Float32Array(k), aD = new THREE.InstancedBufferAttribute(new Float32Array(a), 4), aL = new THREE.InstancedBufferAttribute(new Float32Array(k), 2), order = new Uint16Array(n).map((_, i) => i), z = new Float32Array(n); aD.setUsage(THREE.DynamicDrawUsage); aL.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('aD', aD); g.setAttribute('aL', aL); g.instanceCount = n;
  /** far to near, every picture (almost in order already: an insertion sort): else a near cloud's soft edge shuts out the one behind it, a dark hairline */
  g.sort = at => { for (let i = 0; i < n; i++) { const t = A0[i * 4 + 1] - at / K0[i * 2]; z[i] = K0[i * 2] * (t - Math.floor(t)); } for (let i = 1; i < n; i++) { const q = order[i], zq = z[q]; let j = i - 1; while (j >= 0 && z[order[j]] < zq) { order[j + 1] = order[j]; j--; } order[j + 1] = q; } for (let i = 0; i < n; i++) { const q = order[i]; for (let c = 0; c < 4; c++) aD.array[i * 4 + c] = A0[q * 4 + c]; aL.array[i * 2] = K0[q * 2]; aL.array[i * 2 + 1] = K0[q * 2 + 1]; } aD.needsUpdate = aL.needsUpdate = true; };
  return g;
}
/** uA = (how much of it is there, the horizon, the screen's height, the lanes' width a point under the horizon) */
const deckMat = () => Object.assign(new THREE.ShaderMaterial({ uniforms: own({ uC: { value: puffs() }, uAt: { value: 0 }, uA: { value: new THREE.Vector4(0, 281, 844, 0.64) }, uMid: { value: 195 }, uHz: { value: new THREE.Vector3() } }),
  vertexShader: 'attribute vec4 aD; attribute vec2 aL; varying vec2 vQ; varying vec2 vU; varying vec2 vF; uniform float uAt; uniform float uPt; void main() { float z = 8.5 - aL.x * fract(aD.y - uAt / aL.x), grow = smoothstep(-aL.y, -aL.y * 0.78, z); vec4 v = viewMatrix * vec4(aD.x, 0.0, z, 1.0); float w = max(aD.z * (1.0 + 0.7 * smoothstep(18.0, 60.0, -z)), (60.0 + 16.0 * fract(aD.w * 7.3 + aD.y * 5.0)) * uPt * -v.z) * step(0.001, grow); vF = vec2(grow, 1.0 - smoothstep(16.0, 26.0, -z)); v.xy += position.xy * vec2(w, w * 0.5); vQ = position.xy * vec2(2.0, 1.0); vU = (position.xy + 0.5) * 0.984 + 0.008; vU = (vU + vec2(mod(aD.w, 2.0), floor(aD.w * 0.5))) * 0.5; gl_Position = projectionMatrix * v; gl_Position.z = (0.9980 + 0.00001 * -v.z) * gl_Position.w; }',
  fragmentShader: `uniform sampler2D uC; uniform vec4 uA; uniform vec3 uHz; uniform float uPx; uniform float uMid; varying vec2 vQ; varying vec2 vU; varying vec2 vF;
void main() { vec4 m = texture2D(uC, vU); vec3 d = (0.5 - m.rgb) * ${CR.toFixed(2)}; float px = fwidth(vQ.x) + 1e-5, pt = px * uPx, a = 1.0 - smoothstep(-px * 0.7, px * 0.7, d.x); if (a < 0.02) discard;
  vec2 P = vec2(gl_FragCoord.x / uPx, uA.z - gl_FragCoord.y / uPx); float below = P.y - uA.y, lane = 1.0 - smoothstep(-4.0, 8.0, abs(P.x - uMid) - below * uA.w);   // (under the lanes: only the two darker steps)
  vec3 mid = ${glsl(DECK.mid)}, c = mix(mid, ${glsl(DECK.low)}, smoothstep(-px, px, d.y)); c = mix(c, mix(${glsl(DECK.lit)}, mid, lane), smoothstep(-px, px, d.z) * (1.0 - smoothstep(-px, px, d.y)));
  float e = smoothstep(-3.0 * pt - px, -3.0 * pt + px, d.x) * smoothstep(0.62, 0.70, m.a); c = mix(c, ${glsl(DECK.edge)}, e * (1.0 - lane) * vF.y);   // (no thin rim on the far ones)
  gl_FragColor = vec4(mix(uHz, c, 0.66 + 0.34 * smoothstep(20.0, 120.0, below)), a * uA.x * vF.x); }` }), { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });

const quad = (w, h) => new THREE.PlaneGeometry(w, h), FLATV = 'varying vec2 vQ; void main() { vQ = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';

export function createFlight(scene, files) {
  const tex = noise(), blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true; const maps = files.day && files.clouds ? 1 : 0, N = { value: tex };
  // ---- the sky
  const V4 = (...a) => ({ value: new THREE.Vector4(...a) }), K = { uSky: V4(844, 281, 1, 0), uW: { value: 390 }, uTop: { value: v3(0x050716) }, uLow: { value: v3(0x18204a) }, uHaze: { value: v3(0x0a1636) }, uE: V4(300, 150, 60, 1), uL: { value: new THREE.Vector3(0.62, 0.52, 0.5) }, uDay: { value: files.day || blank }, uCl: { value: files.clouds || blank }, uN: N, uMaps: { value: new THREE.Vector3(maps, 0, 0) }, uZ: V4(2, 0, 0, 0), uR: V4(0, 0, 0, 0), uV: V4(195, 0.6, 300, 1), uD: V4(3370, 0, 5, 0), uT: U.uT };
  const sky = still(new THREE.Mesh(quad(2, 2), new THREE.ShaderMaterial({ vertexShader: SKY_V, fragmentShader: SKY_F, depthWrite: false, depthTest: false, uniforms: K }))); sky.renderOrder = -10; scene.add(sky);

  // ---- the props + the station: one draw a kind, + the dark line round the props
  const cel = celMat(), line = edgeMat(null, {}, 3, 0.16, false), thin = edgeMat(null, {}, 2.2, 0.09, false), P = {}, add = (id, geo, n, m, e) => { P[id] = many(scene, geo, m, n, e); };
  add('sat0', forge(SAT_A), 18, cel, thin); add('sat1', forge(SAT_B), 18, cel, thin); add('doorlow', forge(LOW), 16, cel, line); add('doorhigh', forge(HIGH), 16, cel, line); add('doorside', forge(SIDE), 12, cel, line);
  const inside = celMat(), outside = celMat(); outside.uniforms.uFog = { value: new THREE.Vector2(100, 190) }; add('bay', forge(BAY_P), 16, inside); add('roof', forge(ROOF_P), 16, inside); add('hull', forge(HULL_P), 1, outside);
  const rockG = new THREE.IcosahedronGeometry(1, 2); { const p = rockG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = hash(Math.round(x * 97) * 7919 + Math.round(y * 97) * 104729 + Math.round(z * 97) * 1299709), r = 1 - 0.1 * k - 0.13 * Math.max(0, Math.sin(x * 4 + 1) * Math.sin(y * 3.4) * Math.cos(z * 3)); p.setXYZ(i, x * r * 0.69, y * r * (y < 0 ? 1.2 : 1.05), z * r * 0.66); } } rockG.computeVertexNormals(); add('rock', rockG, 26, new THREE.ShaderMaterial({ vertexShader: ROCK_V, fragmentShader: ROCK_F, uniforms: own() }), thin);
  const tailG = quad(1.34, 6.3); tailG.translate(0, 4.35, -0.75); { const p = tailG.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -0.75 - (p.getY(i) - 1.2) * 0.3); } add('tail', tailG, 26, light(new THREE.ShaderMaterial({ vertexShader: TAIL_V, fragmentShader: TAIL_F, uniforms: own({ uN: N }), side: THREE.DoubleSide }))); P.tail.m.renderOrder = 3;
  { const E = 9, g = new THREE.BufferGeometry(), pos = [], q = [], ix = []; for (let i = 0; i < E; i++) { for (const [x, y] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) { pos.push(x, y, 0); q.push(hash(i * 31 + 1), hash(i * 31 + 2), hash(i * 31 + 3)); } ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); } g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(q, 3)); g.setIndex(ix);
    add('ember', g, 26, light(new THREE.ShaderMaterial({ vertexShader: EMBER_V, fragmentShader: EMBER_F, uniforms: own() }))); P.ember.m.renderOrder = 4; }

  // ---- the light in a prop's lane (R6): a soft round glow without an edge, one lane wide, pure light; [its color in the middle, how strong] a copy; a rock's turns pink outward
  const flatG = quad(1.9, 7); flatG.rotateX(-H); const lane = many(scene, flatG, light(new THREE.ShaderMaterial({ uniforms: own(), vertexShader: 'attribute vec4 aT; varying vec4 vT; varying vec2 vQ; varying float vD; void main() { vT = aT; vQ = uv * 2.0 - 1.0; vec4 v = viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); vD = -v.z; gl_Position = projectionMatrix * v; }', fragmentShader: `${CEL} varying vec4 vT; varying vec2 vQ; varying float vD; void main() { float q = max(0.0, 1.0 - dot(vQ, vQ)), red = step(vT.b * 1.5, vT.r), a = q * q * vT.a * (1.0 - 0.75 * smoothstep(uFog.x, uFog.y, vD)) * mix(1.0, smoothstep(3.0, 13.0, vD) * 0.55 + 0.45, red); vec3 c = mix(mix(vT.rgb, ${glsl(0xff4fae)}, red), vT.rgb, smoothstep(0.05, 0.5, q)); gl_FragColor = vec4(c * a, 0.0); }` })), 44), tint = new THREE.InstancedBufferAttribute(new Float32Array(44 * 4), 4); tint.setUsage(THREE.DynamicDrawUsage); flatG.setAttribute('aT', tint); lane.m.renderOrder = -3;
  // ---- the four dashed lane borders
  const LX = [-2.85, -0.95, 0.95, 2.85], linesG = new THREE.BufferGeometry(); { const p = [], c = [], ix = []; LX.forEach((x, i) => { for (const [s, z] of [[-1, 9], [1, 9], [1, -150], [-1, -150]]) { p.push(x + s * 0.16, 0.012, z); c.push(s * 0.16); } const o = i * 4; ix.push(o, o + 1, o + 2, o, o + 2, o + 3); }); linesG.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); linesG.setAttribute('aX', new THREE.Float32BufferAttribute(c, 1)); linesG.setIndex(ix); }
  const linesM = over(new THREE.ShaderMaterial({ uniforms: own({ uS: { value: 0 }, uA: { value: 0.45 } }), vertexShader: 'attribute float aX; varying float vX; varying float vZ; varying float vD; void main() { vX = aX; vZ = position.z; vec4 v = viewMatrix * vec4(position, 1.0); vD = -v.z; gl_Position = projectionMatrix * v; }', fragmentShader: `${CEL} varying float vX; varying float vZ; varying float vD; uniform float uS; uniform float uA; void main() { float w = fwidth(vX), half1 = max(0.0145, w * 0.55), a = 1.0 - smoothstep(half1 - w * 0.5, half1 + w * 0.5, abs(vX)); float s = fract((uS - vZ) / 5.0), sw = min(0.4, fwidth(vZ) / 5.0); a *= smoothstep(0.0, sw, s) * (1.0 - smoothstep(0.62, 0.62 + sw, s)); gl_FragColor = vec4(0.435, 0.561, 0.812, a * uA * (1.0 - smoothstep(uFog.x * 0.8, uFog.y, vD))); }` })), lines = still(new THREE.Mesh(linesG, linesM)); lines.renderOrder = -4; scene.add(lines);
  // ---- the space dust: 90 thin streaks beside the way, the card moves them (their place = the meters flown)
  const DN = 90, dustG = new THREE.InstancedBufferGeometry(), base = quad(1, 1); dustG.index = base.index; dustG.setAttribute('position', base.attributes.position); { const a = new Float32Array(DN * 4); for (let i = 0; i < DN; i++) { const s = i & 1 ? 1 : -1, r = hash(i * 7 + 1); a[i * 4] = s * (4.9 + r * r * 26); a[i * 4 + 1] = -9 + hash(i * 7 + 2) * 26; a[i * 4 + 2] = hash(i * 7 + 3); a[i * 4 + 3] = 0.6 + 0.8 * hash(i * 7 + 4); } dustG.setAttribute('aD', new THREE.InstancedBufferAttribute(a, 4)); } dustG.instanceCount = DN;
  const dustM = light(new THREE.ShaderMaterial({ uniforms: own({ uS: { value: 0 }, uLen: { value: 1.2 }, uB: { value: 0.59 }, uOut: { value: 1 }, uC: V4(0.62, 0.72, 1, 0.8) }), vertexShader: 'attribute vec4 aD; varying vec2 vQ; varying float vA; uniform float uS; uniform float uLen; uniform float uPt; uniform float uB; uniform float uOut; void main() { float z = 8.0 - 130.0 * fract(aD.z - uS / 130.0), l = uLen * aD.w; vec4 a = viewMatrix * vec4(aD.xy, z, 1.0), b = viewMatrix * vec4(aD.xy, z - l, 1.0); vA = smoothstep(0.0, 26.0, z + 122.0) * smoothstep(-0.6, -3.0, a.z); vec4 e = projectionMatrix * a; vA *= mix(1.0, smoothstep(uB - 0.02, uB + 0.06, abs(e.x / e.w)), uOut); vec4 v = mix(b, a, position.y + 0.5); vec2 d = a.xy / min(a.z, -0.4) - b.xy / b.z; d /= max(length(d), 1e-5); float w = max(0.022 * aD.w, uPt * -v.z * 0.7); v.xy += vec2(-d.y, d.x) * position.x * 2.0 * w; vQ = position.xy * 2.0; gl_Position = projectionMatrix * v; }', fragmentShader: 'varying vec2 vQ; varying float vA; uniform vec4 uC; void main() { float a = (1.0 - abs(vQ.x)) * smoothstep(-1.0, 0.6, vQ.y) * (1.0 - smoothstep(0.85, 1.0, vQ.y)) * vA * uC.a; gl_FragColor = vec4(uC.rgb * a, a * 0.5); }' })), dust = still(new THREE.Mesh(dustG, dustM)); dust.renderOrder = 2; scene.add(dust);
  // ---- the hot pink air: only the outer 40 points of each side, never over the lanes
  const airM = light(new THREE.ShaderMaterial({ uniforms: own({ uN: N, uW: K.uW, uH: V4(844, 281, 0, 0), uB: { value: new THREE.Vector2(0, 0.6) } }), depthTest: false, vertexShader: 'uniform float uW; uniform vec4 uH; varying vec2 vP; varying float vE; void main() { float s = sign(position.x), e = position.x * s - 1.0; vE = e; float x = 1.0 - (1.0 - e) * 120.0 / uW; gl_Position = vec4(s * x, position.y, 0.0, 1.0); vP = vec2((s * x + 1.0) * 0.5 * uW, (1.0 - position.y) * 0.5 * uH.x); }', fragmentShader: `${CEL} uniform sampler2D uN; uniform vec4 uH; uniform vec2 uB; uniform float uW; varying vec2 vP; varying float vE; void main() { // (R6: a few smooth streaks that fly past him, 4 to 8 points wide, in the outer 40 points)
  vec2 p = vP - vec2(uW * 0.5, uH.y); float l = length(p), an = atan(p.y, abs(p.x)), side = step(0.0, p.x) * 31.0, k = 0.0; for (int i = 0; i < 2; i++) { float n = 0.21 - 0.05 * float(i), id = floor(an / n), h = fract(sin(id * 12.99 + side + float(i) * 5.7) * 437.58), h2 = fract(h * 91.7); if (h < 0.42) continue; float t = (id + 0.3 + 0.4 * h2) * n, w = 2.0 + 2.0 * h2, d = abs(l * (an - t)), s = fract(l / (230.0 + 120.0 * h2) - uH.w * (0.030 + 0.014 * h) + h * 7.0), v = smoothstep(0.0, 0.34, s) * (1.0 - smoothstep(0.52, 0.62, s)); k = max(k, (1.0 - smoothstep(w * 0.45, w, d)) * v); }
  k *= 0.55 * uH.z * smoothstep(0.667, 0.80, vE) * smoothstep(2.0, 26.0, abs(p.x + max(p.y, 0.0) * uB.x) - max(p.y, 0.0) * uB.y); vec3 c = ${glsl(PINK)}; gl_FragColor = vec4(c * k, k); }` })), airG = new THREE.BufferGeometry(); { const p = [], ix = []; [-1, 1].forEach((s, i) => { p.push(s, -1, 0, 2 * s, -1, 0, 2 * s, 1, 0, s, 1, 0); const o = i * 4; ix.push(...(s > 0 ? [o, o + 1, o + 2, o, o + 2, o + 3] : [o, o + 2, o + 1, o, o + 3, o + 2])); }); airG.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); airG.setIndex(ix); } const air = still(new THREE.Mesh(airG, airM)); air.renderOrder = 10; scene.add(air);
  // ---- THE CLOUDS UNDER HIM (the re-entry): cartoon puffs on a sheet below, twice as wide as high at every distance, fixed to the way; the far ones are few, more grow as they come near
  const deckM = deckMat(), deck = still(new THREE.Mesh(deckGeo(), deckM)), uvy = eye => 2.9 / eye; deck.renderOrder = -9; scene.add(deck);
  // ---- THE FORCE FIELD: a bubble of clear green: nearly nothing in its middle, a soft rim of 6 points, two highlights; hexagons run over it from the side where a rock goes by or hits
  const shellM = light(new THREE.ShaderMaterial({ uniforms: own({ uF: V4(0, 1, 0, 3), uHit: { value: new THREE.Vector2(1, 0) }, uSz: { value: new THREE.Vector2(1, 1) } }), depthTest: false, vertexShader: 'varying vec2 vQ; varying vec2 vS; uniform vec2 uSz; uniform float uPt; void main() { vec4 v = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); vS = uSz / (uPt * -v.z); v.xy += position.xy * uSz * 1.14; vQ = position.xy * 1.14; gl_Position = projectionMatrix * v; }', fragmentShader: BUBBLE_F })), shell = still(new THREE.Mesh(quad(2, 2), shellM)); shell.renderOrder = 7; scene.add(shell);
  // ---- the two short green trails of a lane change
  const TN = 12, trailG = new THREE.BufferGeometry(), tp = new THREE.BufferAttribute(new Float32Array(TN * 4 * 3), 3), ta = new THREE.BufferAttribute(new Float32Array(TN * 4 * 2), 2); tp.setUsage(THREE.DynamicDrawUsage); ta.setUsage(THREE.DynamicDrawUsage); trailG.setAttribute('position', tp); trailG.setAttribute('aS', ta); const tb = new THREE.BufferAttribute(new Float32Array(TN * 4 * 3), 3); tb.setUsage(THREE.DynamicDrawUsage); trailG.setAttribute('aB', tb); { const ix = []; for (let s = 0; s < 2; s++) for (let i = 0; i + 1 < TN; i++) { const o = (s * TN + i) * 2; ix.push(o, o + 1, o + 3, o, o + 3, o + 2); } trailG.setIndex(ix); }
  const trailM = light(new THREE.ShaderMaterial({ uniforms: own(), side: THREE.DoubleSide, vertexShader: 'attribute vec2 aS; attribute vec3 aB; varying vec2 vQ; uniform float uPt; void main() { vQ = aS; vec4 v = viewMatrix * vec4(position, 1.0), b = viewMatrix * vec4(aB, 1.0); vec2 d = b.xy / min(b.z, -0.3) - v.xy / v.z; float l = length(d); d = l > 1e-6 ? d / l : vec2(0.0, 1.0); v.xy += vec2(-d.y, d.x) * aS.x * uPt * -v.z * 1.9; gl_Position = projectionMatrix * v; }', fragmentShader: 'varying vec2 vQ; void main() { float a = (1.0 - smoothstep(0.55, 1.0, abs(vQ.x))) * vQ.y; gl_FragColor = vec4(mix(vec3(0.28, 0.95, 0.30), vec3(0.80, 1.0, 0.55), a) * a, a * 0.6); }' })), trail = still(new THREE.Mesh(trailG, trailM)); trail.renderOrder = 2; scene.add(trail);
  const hist = new Float32Array(TN * 5); let hn = 0;   // (age, x, y, turn, strength), the newest first

  const E = new THREE.Euler(), Q = new THREE.Quaternion(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), MX = new THREE.Matrix4();
  function put(id, x, y, z, rx = 0, ry = 0, rz = 0, sz = 1, s = 1) { const k = P[id]; if (k.n >= k.max) return; MX.compose(V1.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), V2.set(s, s, sz)); MX.toArray(k.a, k.n * 16); if (z > -75 && k.near === k.n) k.near++; k.n++; }
  const all = Object.values(P), loose = [sky, lines, dust, air, shell, trail, deck], F = { lit: 0, field: 0, flare: 0, age: 1, heat: 0, tier: 2, on: false, pulse: 0 }, ST = { course: null, m0: 0, m1: 0 }, rgb = new Float32Array(9), C = h => hx(h);
  // the sky's colors along the way: [top, low (at the horizon), the haze = what lies just under the horizon]
  const LOOKS = [[0x050716, 0x18204a, 0x2b3160], [0x03050f, 0x0d1740, 0x0a1636], [0x04061a, 0x101a4e, 0x0a1230], [0x0b1450, 0x1f2370, 0x141844], [VIOLET.reentry, 0x5a2384, 0x2a1c58]].map(l => l.map(C)), blend = (a, b, k) => { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) rgb[i * 3 + j] = mix(LOOKS[a][i][j], LOOKS[b][i][j], k); };
  const SUN0 = new THREE.Vector3(0.62, 0.52, 0.5).normalize(), SUN1 = new THREE.Vector3(0.16, 0.36, -0.93).normalize(), SUN2 = new THREE.Vector3(0.2, 0.52, -0.83).normalize(), LANE_BLUE = C(0x8fb4ff), LANE_RED = C(CRIMSON), len = SEG[FLIGHT].len / M;

  /** the station's place, in meters into the stage: its mouth just behind the last satellite, its exit just behind the last door (without rows, an empty road: where they would be) */
  function station(course) {
    if (ST.course === course) return ST; ST.course = course; let s = -1, d = -1; for (const r of course.rows || []) if (r.s === FLIGHT) { const m = ((r.d % TRIP_LEN) - SEG[FLIGHT].from) / M; if (/[sS]/.test(r.l)) s = m; else if (/[lhm]/.test(r.l)) d = m; }
    ST.m0 = (s < 0 ? len * 0.285 : s) + 9; ST.m1 = Math.max(ST.m0 + 60, (d < 0 ? len * 0.53 : d) + 3); return ST;
  }
  return {
    P, sky, F, station, has: id => id === 'satellite' || id === 'fire' || id.startsWith('door'),
    /** the quality steps: the pink air goes first, then the dust */
    tier(t) { F.tier = t; },
    /** where the haze ends up: the view writes it into look.js#U every frame */
    haze: rgb,
    /** THE SKY + everything that is not a prop. at = meters into the stage · w, h = the screen · hor = the horizon (points) · v = m/s · eye, side = the camera's height + how far it stands beside the middle */
    draw(course, at, t, w, h, hor, v, eye, side, calm, fov = 66) {
      const S = station(course), re = smooth((at - S.m1 + 26) / 60), hot = clamp((at - S.m1) / (len - S.m1)), left = (len - at) / v; F.on = true; F.heat = hot; F.at = at; sky.visible = lines.visible = true;
      if (at < 90) blend(0, 1, smooth(at / 90)); else if (at < S.m1 - 26) blend(1, 2, smooth((at - S.m0) / 60)); else if (hot < 0.45) blend(2, 3, smooth((at - S.m1 + 26) / (len * 0.45 * 0.45 + 26))); else blend(3, 4, smooth((hot - 0.45) / 0.5));
      K.uTop.value.set(rgb[0], rgb[1], rgb[2]); K.uLow.value.set(rgb[3], rgb[4], rgb[5]); K.uHaze.value.set(rgb[6], rgb[7], rgb[8]); K.uW.value = w;
      // THE EARTH: from where the moon leaves it (view.js: the same numbers) to a wide edge at the station, then down to the horizon
      const u = clamp(at / S.m0), s0 = u * smooth(u * 5), g = 1 - Math.pow(1 - s0, 2.4), r0 = w * 0.333, r1 = Math.max(h * 1.12, w), r = r0 * Math.pow(r1 / r0, g), top0 = hor * 0.43 - r0, top = mix(mix(top0, h * 0.215, smooth(u * 1.05)), hor + 6, re); K.uE.value.set(mix(w * 0.83, w * 0.46, smooth(u)), top + r, r, re < 1 ? 1 : 0);
      K.uL.value.copy(SUN0).lerp(SUN1, smooth(u * 1.1)).lerp(SUN2, smooth((at - S.m0 + 12) / 30)).normalize();   // (inside the station more of the day side shows: it is what the windows look at)
      K.uMaps.value.set(maps, -0.212 + t * 0.0004 - 0.05 * smooth(u) - at * 0.00006, 0.385 + t * 0.0011); K.uZ.value.set(Math.max(0, 2 - Math.log2(r / r0)), smooth(at / 45), smooth((at - 40) / 160) * (1 - re), smooth((at - 30) / 50) * (1 - re));
      const veil = clamp(1.25 - left * 1.05), out1 = Math.abs(at - S.m1 - 2) / (0.125 * v), burst = out1 < 1 ? (1 - out1) * (calm ? 0.2 : 0.5) : 0;
      K.uSky.value.set(h, hor, 1 - 0.85 * re, veil); K.uR.value.set(re, hot, at * 0.045, burst); K.uV.value.set(w / 2, 4 / eye, 330, re); { const F = h * 0.5 / Math.tan(fov * H / 180), t = (h * 0.5 - hor) / F; K.uD.value.set(eye * F * (1 + t * t), at, eye * Math.sqrt(1 + t * t), side); deck.visible = re > 0.01 && veil < 1; if (deck.visible) { deckM.uniforms.uAt.value = at; deck.geometry.sort(at); deckM.uniforms.uMid.value = w / 2; deckM.uniforms.uA.value.set(re * smooth((at - S.m1 + 30) / 40) * (1 - smooth(veil * 1.3)), hor, h, uvy(eye)); deckM.uniforms.uHz.value.set(rgb[6], rgb[7], rgb[8]); } } inside.uniforms.uFlash.value = burst; F.burst = burst;
      linesM.uniforms.uS.value = at % 1000; linesM.uniforms.uA.value = 0.45 * smooth(at / 30) * clamp(1 - veil * 2.2);
      const dusty = F.tier > 0 && (at < S.m0 - 4 || at > S.m1); dust.visible = dusty; if (dusty) { dustM.uniforms.uS.value = at % 1300; dustM.uniforms.uLen.value = 0.35 + v * 0.055; dustM.uniforms.uB.value = 1 - 160 / w; dustM.uniforms.uOut.value = at < S.m0 ? 1 : 0; const k = smooth(at / 40) * clamp(1 - veil * 2.2), p = re; dustM.uniforms.uC.value.set(mix(0.373, 1.0, p), mix(0.471, 0.52, p), mix(0.722, 0.74, p), 0.95 * k); }
      air.visible = F.tier > 1 && hot > 0 && at > S.m1 && veil < 1; if (air.visible) airM.uniforms.uH.value.set(h, hor, smooth(hot / 0.12) * (0.4 + 0.6 * hot) * (1 - veil), at), airM.uniforms.uB.value.set(side / eye, 2.95 / eye);
      // THE STATION
      const zm = -(S.m0 - at); if (zm < 14) { const far = -zm; put('hull', 0, 0, far > 125 ? -125 - (far - 125) * 0.45 : zm); }
      const n = Math.max(3, Math.round((S.m1 - S.m0) / BAY)), step = (S.m1 - S.m0) / n; for (let i = Math.max(0, Math.floor((at - S.m0 - 12) / step)); i < n; i++) { const z = -(S.m0 + i * step - at); if (z < -150) break; put('bay', 0, 0, z, 0, 0, 0, step / BAY); if (S.m1 - (S.m0 + (i + 1) * step) > 20) put('roof', 0, 0, z, 0, 0, 0, step / BAY); }
    },
    /** THE LIGHT IN A LANE under a prop; `k` = how strong */
    glow(x, z, k, hot) { if (lane.n >= lane.max) return; const o = lane.n * 4, c = hot ? LANE_RED : LANE_BLUE, a = tint.array; a[o] = c[0]; a[o + 1] = c[1]; a[o + 2] = c[2]; a[o + 3] = (hot ? 0.66 : 0.62) * k; const m = lane.a, q = lane.n * 16; m.fill(0, q, q + 16); m[q] = m[q + 5] = m[q + 10] = m[q + 15] = 1; m[q + 12] = x; m[q + 13] = 0.03; m[q + 14] = z; lane.n++; },
    /** how far a door has to go yet: 0 = it stands (1.65 s before he is there), 1 = still away. By the distance, never by a clock */
    shut: (o, dist) => 1 - smooth((o.v * 2.7 - dist / 60) / (o.v * 1.05)),
    /** one prop of the flight; `gone` = how far a door is away (shut) */
    prop(o, i, id, x, y, z, t, side, gone) {
      if (id === 'satellite') { const v = i % 2, a = i * 2.4; put(v ? 'sat1' : 'sat0', x, 0, z, Math.sin(a + t * 0.5) * 0.025, Math.sin(a * 1.7 + t * 0.62) * 0.12, Math.sin(a + t * 0.4) * 0.012); return; }
      if (id === 'fire') { const lean = clamp((o.x0 - o.x) / 9000, -0.3, 0.3) * (1 - side), spin = Math.sin(t * 1.1 + i) * 0.12; put('rock', x, y + 1.7, z - 0.68, 0, spin, lean); put('tail', x, y, z, 0, 0, -lean); put('ember', x, y, z, 0, 0, -lean); return; }
      if (gone < 0.995) put(id, x, id === 'doorlow' ? -3.3 * gone : 6.2 * gone, z);
    },
    /** THE FORCE FIELD round the ship: `on` = it is up; it flares by `flare()` */
    field(dt, x, y, z, on, calm, heat = 0) {
      F.field += ((on ? 1 : 0) - F.field) * (1 - Math.exp(-dt * (on ? 9 : 14))); F.age = Math.min(1, F.age + dt / 0.35); shell.visible = F.field > 0.02; if (!shell.visible) return; const k = F.field, b = 1 + (1 - k) * 0.35 + (calm ? 0 : Math.sin(Math.PI * F.age) * 0.035);
      shell.position.set(x, y + 0.11, z); shellM.uniforms.uSz.value.set(0.9 * b, 0.747 * b); shellM.uniforms.uF.value.set(k, F.age, heat * heat, U.uPx.value);
    },
    /** (sx, sy) = the side the blow or the rock comes from: the wave starts there */
    flare(sx = 0, sy = 1) { F.age = 0; const l = Math.hypot(sx, sy) || 1; shellM.uniforms.uHit.value.set(sx / l, sy / l); },
    /** the trails: where the ship is, how it is turned, how hard it is pushed (0 … 1) */
    trails(dt, x, y, rz, push) {
      if (dt > 0) { for (let i = Math.min(hn, TN - 1); i > 0; i--) hist.copyWithin(i * 5, (i - 1) * 5, i * 5); if (hn < TN) hn++; for (let i = 1; i < hn; i++) hist[i * 5] += dt; hist[0] = 0; hist[1] = x; hist[2] = y; hist[3] = rz; hist[4] = push; }
      let any = 0; const p = tp.array, a = ta.array; for (let s = 0; s < 2; s++) for (let i = 0; i < TN; i++) { const j = Math.min(i, Math.max(0, hn - 1)) * 5, o = (s * TN + i) * 2, u = (s ? 1 : -1) * 0.62, age = hist[j], k = Math.max(0, 1 - age / 0.3) * hist[j + 4] * (i ? 1 : 0.7); any = Math.max(any, k); for (let e = 0; e < 2; e++) { const q = (o + e) * 3; p[q] = hist[j + 1] + u * Math.cos(hist[j + 3]); p[q + 1] = hist[j + 2] - 0.2 + u * Math.sin(hist[j + 3]); p[q + 2] = 0.3 + age * 11; a[(o + e) * 2] = e ? 1 : -1; a[(o + e) * 2 + 1] = k; } }
      { const b = tb.array, W = TN * 6; for (let i = 0; i < p.length; i++) { const last = Math.floor((i % W) / 6) === TN - 1; b[i] = last ? 2 * p[i] - p[i - 6] : p[i + 6]; } }
      trail.visible = any > 0.02; if (trail.visible) { tp.needsUpdate = ta.needsUpdate = tb.needsUpdate = true; }
    },
    done() { for (const k of all) k.done(); if (lane.n) tint.needsUpdate = true; lane.done(); },
    /** not in the flight: nothing of it is drawn */
    hide() { if (!F.on && !shell.visible && !trail.visible) return; F.on = false; for (const m of loose) m.visible = false; hn = 0; F.field = 0; for (const k of all) { k.n = k.near = 0; k.m.visible = false; if (k.e) k.e.visible = false; } lane.n = 0; lane.m.visible = false; F.burst = 0; },
    reset() { hn = 0; F.field = 0; F.age = 1; F.on = true; this.hide(); },
    /** one of everything, so that it is drawn once before the first tap: every branch of the sky too (view.js#make draws it twice) */
    warm(re) { for (const id in P) { put(id, 0, -40, -20); P[id].done(); } this.glow(0, -20, 1, false); tint.needsUpdate = true; lane.done(); for (const m of loose) m.visible = true; K.uR.value.set(re ? 1 : 0, 0.5, 1, 0.1); K.uSky.value.w = re ? 0.5 : 0; K.uE.value.set(195, 400, 300, 1); K.uZ.value.set(1, 1, 1, 1); shellM.uniforms.uF.value.set(0.01, 0.5, 0, 3); deckM.uniforms.uA.value.set(0.02, 281, 844, 0.8); airM.uniforms.uH.value.z = 0.02; },
  };
}
