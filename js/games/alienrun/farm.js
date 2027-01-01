// THE ALIEN RUNNER — THE FARM (R5 — docs/alienrun.md "THE FARM"): a night farm under the moon he came from: the pasture, the corn, the barn, its five props. All of it a VIEW, placed by the METER from the start
// of the crash to 35 m into New York, whatever the stage says: nothing switches in front of him. Every color comes from colors.js#FARMS (a day version = a second table).
// Nothing beside the road stands nearer than 3.9 m to its middle. The hit boxes are tuning.js#KINDS; every prop stays inside them (+ 6 cm wide, + 12 cm high).
import * as THREE from 'three';
import { M, HZ, LANE, CRASH, FARM, NY, KINDS, LANDED, SEEN } from './tuning.js';
import { SEG, TRIP_LEN } from './course.js';
import { FARMS, LOOK, EDGE_PT } from './colors.js';
import { hx, v3, own, CEL, U, celMat, edgeMat, headEdge, many, still, over, light } from './look.js';
import { forge, box, tube, ball, ring, lathe, boulder, hash } from './forge.js';
import { LIGHT, SKY_V } from './moon.js';

const H = Math.PI / 2, LM = LANE / 1000, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), smooth = x => { const u = clamp(x); return u * u * (3 - 2 * u); }, mix = (a, b, k) => a + (b - a) * k;
const C0 = SEG[CRASH].from, END = (SEG[FARM].to - C0) / M, WRECK = (SEG[CRASH].len / M) * 0.4;   // (meters from the start of the crash: where the farm ends, where he leaps out)
export const BARN = Object.freeze({ from: END - 26, to: END + 20, len: 46, wall: 3.9, roof: 6.2 }), LAST = END + 35;
/** she is drawn this much bigger than her hit box; view.js lifts him by what her back stands higher */
export const COW_BIG = 1.25;
const HOUSE = WRECK + 142, NECK = -0.563, PLANE_LEVEL = 71;   // (a plane whose row stands nearer than this to the farm's end comes in level, through the barn)
const glsl = h => `vec3(${hx(h).map(v => v.toFixed(4)).join(', ')})`;

// ---------------------------------------------------------------- THE SKY: the moon he came from, stars, two far rows of hills with mist between them
const skyF = L => `uniform vec4 uSky; uniform vec4 uK; uniform vec3 uCity; uniform vec3 uVeil; uniform float uT; uniform sampler2D uMoon; varying vec2 vP;
float h21(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float stars(vec2 p, float s, float many) { vec2 c = floor(p / s), f = fract(p / s) - 0.5; float h = h21(c); if (h > many) return 0.0; vec2 o = (vec2(h21(c + 7.1), h21(c + 3.7)) - 0.5) * 0.6; float r = (0.45 + 1.15 * pow(h21(c + 1.3), 3.0)); return (1.0 - smoothstep(r - 0.4, r + 0.4, length(f - o) * s)) * (0.35 + 0.65 * h21(c + 9.9)); }
float ridge(float x, float a, float b) { return sin(x * 0.011 + a) * 0.5 + sin(x * 0.027 + b) * 0.3 + sin(x * 0.061 + a * 3.0) * 0.12; }
void main() { // vP: points of the screen from its upper left corner; uSky = (height, horizon, the moon's middle) · uK = (its radius, how far to New York, the hills' shift, how far out of the cloud)
  float up = clamp(1.0 - vP.y / uSky.y, 0.0, 1.0), s = vP.x + uK.z; vec3 c = mix(${glsl(L.low)}, ${glsl(L.top)}, smoothstep(0.0, 0.82, up)); float g = 0.0;
  c += ${glsl(L.star)} * max(stars(vP, 23.0, 0.42), stars(vP + 71.0, 41.0, 0.5)) * smoothstep(0.12, 0.4, up) * 0.9;
  vec2 q = (vP - uSky.zw) / uK.x; float d = length(q), px = 1.0 / uK.x, out1 = max(0.0, (d - 1.0) * uK.x), ring = max(0.0, 1.0 - out1 / 18.0); c += ${glsl(L.halo)} * ring * ring * 0.62 * step(1.0 - px, d);   // (the halo: 18 points, soft)
  float disc = 1.0 - smoothstep(1.0 - px, 1.0 + px * 0.6, d);
  vec2 z = vec2(clamp(q.x * 0.25 + 0.25, 0.002, 0.498), clamp(0.5 - q.y * 0.5, 0.0, 1.0)); float b = texture2D(uMoon, z).r, r = texture2D(uMoon, z + vec2(0.5, 0.0)).r, bw = fwidth(b) * 0.7 + 0.004, rw = fwidth(r) * 0.7 + 0.004;   // (read outside the branch: a slope asked for inside one is undefined on some phones)
  if (disc > 0.0) { // THE MOON (R6, NASA's CGI Moon Kit): left half of the picture = how bright its ground is, right half = the light on its relief; three hard steps, the craters' shadows, one shade on the left that fades in over 20 points
    vec3 m = mix(${glsl(L.sea)}, ${glsl(L.moonMid)}, smoothstep(-bw, bw, b - 0.36)); m = mix(m, ${glsl(L.moon)}, smoothstep(-bw, bw, b - 0.60)); m = mix(m, ${glsl(L.crater)}, 1.0 - smoothstep(-rw, rw, r - 0.16)); m *= mix(vec3(1.0), vec3(0.80, 0.84, 0.94), smoothstep(0.0, 20.0 * px, length(q - vec2(0.30, 0.0)) - 1.0)); c = mix(c, m, disc); }
  // (the far hills: each a flat shape, the valley before it full of haze)
  float y = uSky.y - vP.y, w = 0.8, h1 = 15.0 + 10.0 * ridge(s * 0.6, 1.0, 2.0), a1 = 1.0 - smoothstep(h1 - w, h1 + w, y); c = mix(c, mix(${glsl(L.haze)}, ${glsl(L.far)}, smoothstep(0.0, 16.0, y)), a1); g *= 1.0 - a1;
  float h2 = 7.0 + 7.0 * ridge(s + 300.0, 4.0, 0.5), a2 = 1.0 - smoothstep(h2 - w, h2 + w, y); c = mix(c, mix(${glsl(L.haze)}, ${glsl(L.mid)}, smoothstep(-2.0, 9.0, y)), a2); g *= 1.0 - a2;
  c = mix(c, uCity, uK.y); g *= 1.0 - uK.y; c = mix(uVeil, c, uK.w); g *= uK.w; gl_FragColor = vec4(c, g); }`;

// ---------------------------------------------------------------- THE GROUND: one sheet, painted by its place along the way
const groundF = L => `${CEL} varying vec3 vW; varying float vD; uniform vec4 uG;
float h2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
void main() { // uG = (the meter he stands at, where the corn begins, where the barn begins + ends)
  float s = uG.x - vW.z, x = vW.x, ax = abs(x), near = 1.0 - smoothstep(14.0, 40.0, vD), rw = fwidth(ax) + 0.004; if (s > uG.w) discard; vec2 p = vec2(x, s);
  // the grass: broad waves of light over the meadow, tufts near him
  float n = vn(p * vec2(0.11, 0.07)) * 0.7 + vn(p * vec2(0.5, 0.22) + 9.0) * 0.3, w = fwidth(n) + 0.012; vec3 c = mix(${glsl(L.grass)}, ${glsl(L.grassLit)}, smoothstep(-w, w, n - 0.54)); c = mix(c, ${glsl(L.grassS)}, (1.0 - smoothstep(0.34 - w, 0.34 + w, n)) * 0.75);
  { vec2 k = p * vec2(2.3, 1.5), i = floor(k), f = k - i - 0.5; float h = h2(i + 3.0); f += (vec2(h2(i + 1.0), h2(i + 2.0)) - 0.5) * 0.5; float b = abs(f.x) * 3.2 + f.y * 1.4, fw = fwidth(b) + 0.01; c = mix(c, h > 0.5 ? ${glsl(L.grassLit)} * 1.14 : ${glsl(L.grassS)}, (1.0 - smoothstep(0.34 - fw, 0.34 + fw, b)) * step(-0.28, f.y) * step(0.62, h2(i + 8.0)) * near * 0.6); }
  c = mix(c, ${glsl(L.gap)}, smoothstep(uG.y - 3.0, uG.y + 3.0, s) * smoothstep(3.5, 4.1, ax) * 0.85);
  // the dirt road: two worn tracks a lane, small stones, a pale lip where the grass begins
  float edge = 3.06 + (vn(vec2(s * 0.55, sign(x) * 9.0)) - 0.5) * 0.3, road = 1.0 - smoothstep(edge - rw, edge + rw, ax); vec3 r = ${glsl(L.road)};
  { float m = vn(p * vec2(0.8, 0.35)); r *= 0.955 + 0.05 * smoothstep(0.5, 0.54, m); float wob = (vn(vec2(s * 0.16, 3.0)) - 0.5) * 0.24, lx = x - wob, lane = clamp(floor(lx / 1.9 + 0.5), -1.0, 1.0), q = abs(lx - lane * 1.9) - 0.42, tw = fwidth(q) + 0.004, wd = 0.19 + 0.05 * (vn(vec2(s * 0.9, lane * 7.0)) - 0.5); r = mix(r, ${glsl(L.rut)}, (1.0 - smoothstep(wd - tw, wd + tw, abs(q))) * 0.88);
    { float e = abs(abs(lx) - 0.95), g = vn(vec2(s * 0.9, sign(lx) * 5.0)), t = abs(fract(s * 2.6 + 0.2 * sin(s * 3.0 + lx)) - 0.5), b = (0.17 - 0.13 * t * (1.0 - smoothstep(12.0, 26.0, vD))) * smoothstep(0.1, 0.42, g), gw = fwidth(e) + 0.004; r = mix(r, mix(${glsl(L.grassLit)} * 0.88, ${glsl(L.grass)}, smoothstep(b * 0.42 - gw, b * 0.42 + gw, abs(e - 0.02))), (1.0 - smoothstep(b - gw, b + gw, e)) * 0.85); }   // (grass between the lanes: where one ends)
    vec2 k = p * vec2(1.9, 1.1), i = floor(k), f = k - i - 0.5; float h = h2(i + 11.0); f += (vec2(h2(i + 4.0), h2(i + 6.0)) - 0.5) * 0.6; float d = length(f * vec2(0.62, 1.0)) , sz = 0.05 + 0.07 * h2(i + 5.0), dw = fwidth(d) + 0.004; r = mix(r, h2(i) > 0.45 ? ${glsl(L.lip)} * 0.9 : ${glsl(L.rut)} * 0.86, (1.0 - smoothstep(sz - dw, sz + dw, d)) * step(0.76, h) * near); }
  { float e = ax - edge; r = mix(r, ${glsl(L.rut)}, (1.0 - smoothstep(0.0, 0.16 + rw, abs(e + 0.09))) * 0.8); c = mix(c, ${glsl(L.lip)}, 1.0 - smoothstep(0.09, 0.14 + rw, abs(e - 0.07))); c = mix(c, r, road); }
  // in the barn: planks that run along the lanes, the moonlight between the boards of the wall lies along them too (across it would look like something to jump)
  if (s > uG.z && ax < 4.3) { float b = fract(x / 0.475), bw = fwidth(x / 0.475) + 0.01; vec3 f = ${glsl(L.inside)} * (0.92 + 0.16 * h2(vec2(floor(x / 0.475), 3.0))); f = mix(f, ${glsl(L.tile)}, 1.0 - smoothstep(0.03, 0.05 + bw, min(b, 1.0 - b)));
    float q = min(abs(ax - 0.95), abs(ax - 2.85)), sw = fwidth(q) + 0.004; f = mix(f, ${glsl(L.stripe)}, (1.0 - smoothstep(0.085 - sw, 0.085 + sw, q)) * 0.62); f += ${glsl(L.lamp)} * 0.2 * exp(-pow((abs(fract((s - uG.z) / 11.5) - 0.5) - 0.0) * 11.5 / 2.6, 2.0)) * smoothstep(1.2, 3.8, ax); c = mix(c, f, smoothstep(uG.z, uG.z + 0.06, s)); }
  gl_FragColor = vec4(arFog(c, vD), 0.0); }`;

// ---------------------------------------------------------------- THE CORN: solid leaves; it sways, bows away from him as he runs by, toward him under the plane. No leaf comes nearer than 3.9 m
const CORN_V = `attribute vec4 aC; attribute float aB; uniform float uT; uniform vec4 uW; uniform float uC; varying vec3 vC; varying vec3 vN; varying float vD; varying float vH;
void main() { mat4 M = modelMatrix * instanceMatrix; vec4 w = M * vec4(position, 1.0), o = M[3]; float sd = sign(w.x), s = uW.x - o.z, b = aB;
  float sway = sin(uT * 1.5 + s * 0.35 + o.x) * 0.10 + sin(uT * 2.7 + s * 0.9) * 0.05; float b1 = (w.z - 0.6) / 4.2, b2 = (w.z - uW.z) / 8.0, by = exp(-b1 * b1) * uW.y, gust = exp(-b2 * b2) * uW.w;
  w.x += b * (sway + sd * by * 0.75 + sd * gust * 0.5); w.z += b * (by * 0.35 + gust * 2.1); w.y -= b * (by * 0.22 + gust * 0.9); if (b > 0.0) w.x = sd * max(abs(w.x), 3.95);
  float young = clamp((uW.x - w.z - uC) / 26.0, 0.0, 1.0); float g = 0.03 + 0.97 * young * (2.0 - young); if (abs(o.x) < 0.01) w.y = min(w.y, 1.9) * g + max(0.0, w.y - 1.9) * g * smoothstep(12.0, 34.0, uW.x - w.z - uC); else w.y *= g;   // (it grows out of the meadow)
  vec3 n = normal; vN = mat3(M) * n; vC = aC.rgb; vH = aC.a; vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; }`;
const cornF = L => `${CEL} varying vec3 vC; varying vec3 vN; varying float vD; varying float vH;
void main() { vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0); float l = dot(n, uSun), w = fwidth(l) + 0.012; vec3 c = mix(mix(vC * ${glsl(L.leafS)} / ${glsl(L.leaf)}, vC, smoothstep(-w, w, l + 0.05)), vC * ${glsl(L.leafLit)} / ${glsl(L.leaf)}, smoothstep(-w, w, l - 0.46)); c = mix(${glsl(L.gap)}, c, vH); gl_FragColor = vec4(arFog(c, vD), 0.0); }`;
/** triangles → a geometry for it: [x, y, z] corners, a color, how much they bend, how much light reaches them */
function cornGeo(tris) { const P = [], C = [], B = []; for (const [pts, color, bend, lit] of tris) pts.forEach((p, i) => { P.push(...p); C.push(...hx(color), lit(p)); B.push(bend(p)); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aC', new THREE.Float32BufferAttribute(C, 4)); g.setAttribute('aB', new THREE.Float32BufferAttribute(B, 1)); g.computeVertexNormals(); return g; }
const TALL = 4.75;   // a stalk; it stands on the bank, its tassel ends 6.5 m over the road
function stalk(L, seed) {
  const T = [], bend = p => 0.0001 + (Math.max(0, p[1]) / TALL) ** 2, lit = p => smooth((p[1] - 0.5) / 1.9), tri = (a, b, c, k = L.leaf) => T.push([[a, b, c], k, bend, lit]), straw = new THREE.Color().setRGB(...hx(L.tassel).map((v, i) => v * hx(L.leaf)[i] / hx(L.leafLit)[i] * 1.08)).getHex(THREE.LinearSRGBColorSpace);
  for (let k = 0; k < 3; k++) { const a = k * 2.094, b = a + 2.094, r0 = 0.075, r1 = 0.035; const A = [Math.cos(a) * r0, 0, Math.sin(a) * r0], B = [Math.cos(b) * r0, 0, Math.sin(b) * r0], C = [Math.cos(b) * r1, 3.9, Math.sin(b) * r1], D = [Math.cos(a) * r1, 3.9, Math.sin(a) * r1]; tri(A, C, B); tri(A, D, C); }
  // seven long leaves: up, over, down: a fold along the middle, a point
  for (let i = 0; i < 7; i++) { const a = i * 2.4 + seed, y = 0.95 + i * 0.44, l = (1.02 - Math.abs(i - 3) * 0.07) * (0.9 + 0.2 * hash(seed * 31 + i)), c = Math.cos(a), s = Math.sin(a), at = (u, side, dy) => [c * u * l - s * side, y + dy, s * u * l + c * side], W = 0.125;
    const q = [[0.02, 0.03, 0], [0.42, W, 0.52], [0.8, W * 0.8, 0.44], [1.12, 0, -0.08]]; for (let k = 0; k < 3; k++) { const [u0, w0, d0] = q[k], [u1, w1, d1] = q[k + 1], m0 = at(u0, 0, d0 - w0 * 0.5), m1 = at(u1, 0, d1 - w1 * 0.5); for (const e of [-1, 1]) { const A = at(u0, e * w0, d0), B = at(u1, e * w1, d1); if (w1 > 0) { tri(m0, A, B); tri(m0, B, m1); } else tri(m0, A, m1); } } }
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + seed, r = i ? 0.24 : 0.04, top = [Math.cos(a) * r, TALL - (i ? 0.12 : 0), Math.sin(a) * r], u = [Math.cos(a + 1.57) * 0.05, 0, Math.sin(a + 1.57) * 0.05], lo = [0, 3.82, 0], m = [top[0] * 0.5, 4.3, top[2] * 0.5]; tri([m[0] + u[0], m[1], m[2] + u[2]], top, [m[0] - u[0], m[1], m[2] - u[2]], straw); tri(lo, [m[0] + u[0], m[1], m[2] + u[2]], [m[0] - u[0], m[1], m[2] - u[2]], straw); }
  return cornGeo(T);
}
/** seven meters of the bank + the jagged wall behind the stalks (for the right side; the left one is turned round) */
const WALL = 7;
function cornWall(L) {
  const T = [], none = () => 0, tri = (a, b, c, k, bend, lit) => T.push([[a, b, c], k, bend, lit]), quad = (a, b, c, d, k, lit) => { tri(a, b, c, k, none, lit); tri(a, c, d, k, none, lit); }, prof = [[3.5, -0.05], [3.95, 0.62], [4.5, 1.5], [5.1, 1.8], [7.2, 1.9]];
  for (let i = 0; i < 4; i++) { const [x0, y0] = prof[i], [x1, y1] = prof[i + 1]; quad([x0, y0, 0], [x0, y0, -WALL], [x1, y1, -WALL], [x1, y1, 0], i < 2 ? L.bank : L.gap, p => (i < 1 ? 1 : i < 2 ? (p[1] > 1 ? 0.15 : 1) : 0)); }
  // three rows of teeth, one behind the other, each taller: leaves that stand up, straw on the last ones
  for (let row = 0; row < 3; row++) { const n = 9, x = 5.5 + row * 0.55; for (let k = 0; k < n; k++) { const z = -(k + 0.5 + (row % 2) * 0.5) * WALL / n, h = hash(k * 7 + row * 131), t = 3.9 + row * 0.95 + h * 0.75, w = 0.62, lo = 1.5, lit = p => 0.25 + 0.75 * smooth((p[1] - 2.4) / 2.6), b = p => (p[1] > 3.5 ? 0.5 : 0);
    tri([x, lo, z + w], [x - 0.22, lo, z], [x - 0.1, t, z - 0.12 + h * 0.3], L.leaf, b, lit); tri([x - 0.22, lo, z], [x, lo, z - w], [x - 0.1, t, z - 0.12 + h * 0.3], L.leaf, b, lit); if (row === 2 && k % 2) tri([x - 0.2, t - 0.9, z + 0.13], [x - 0.2, t - 0.9, z - 0.13], [x - 0.2, Math.min(6.45, t + 0.3), z], L.straw, b, () => 1); } }
  quad([6.7, 1.5, 0], [6.7, 1.5, -WALL], [6.7, 4.9, -WALL], [6.7, 4.9, 0], L.gap, () => 0); return cornGeo(T);
}

// ---------------------------------------------------------------- THE PROPS made in code (their near face at z = 0)
const fence = L => [...[-0.84, 0, 0.84].map((x, i) => [box(0.15, 0.98 - (i === 1 ? 0.06 : 0), 0.14, 0.02), L.fence, { at: [x, 0.49 - (i === 1 ? 0.03 : 0), -0.14], tone: 0 }]), [box(1.9, 0.16, 0.08, 0.02), L.fence, { at: [0, 0.84, -0.05] }], [box(1.9, 0.16, 0.08, 0.02), L.fence, { at: [0, 0.43, -0.05] }]];
function spiral(r, turns, w) { const P = [], n = 40, at = (i, s) => { const t = i / n, a = t * turns * Math.PI * 2, q = r * (0.1 + 0.82 * t) + s * w * (0.4 + 0.6 * t); return [0, Math.cos(a) * q, Math.sin(a) * q]; }; for (let i = 0; i < n; i++) { const a = at(i, -0.5), b = at(i, 0.5), c = at(i + 1, 0.5), d = at(i + 1, -0.5); P.push(...a, ...b, ...c, ...a, ...c, ...d); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; }
/** a big round bale about its own middle, its axis along x: its round end looks at him (a little turned: the side shows too), so it is a round thing from far away; the spiral on both ends, two dark bands round it, the sunny straw on top */
const BR = 0.54, BW = 0.78;
const bale = L => { const s = spiral(BR - 0.05, 2.1, 0.085), back = s.clone(); back.scale(-1, 1, -1); const skin = lathe([[0, -BW / 2], [BR - 0.05, -BW / 2], [BR, -BW / 2 + 0.05], [BR, BW / 2 - 0.05], [BR - 0.05, BW / 2], [0, BW / 2]], 28), ring1 = lathe([[BR - 0.02, -0.035], [BR + 0.008, -0.035], [BR + 0.008, 0.035], [BR - 0.02, 0.035]], 28);
  return [[skin, L.bale, { turn: [0, 0, H] }], ...[-0.17, 0.17].map(x => [ring1.clone(), L.band, { at: [x, 0, 0], turn: [0, 0, H] }]), [s, L.band, { at: [BW / 2 + 0.008, 0, 0] }], [back, L.band, { at: [-BW / 2 - 0.008, 0, 0] }]]; };
/** the colors of a made bale: everything on its round side that looks up = sunny straw */
function sunny(g, hex) { const c = g.attributes.aC, n = g.attributes.normal, p = g.attributes.position, k = hx(hex); for (let i = 0; i < c.count; i++) if (n.getY(i) > 0.62 && Math.abs(n.getX(i)) < 0.5 && Math.hypot(p.getY(i), p.getZ(i)) < BR + 0.004) c.setXYZ(i, k[0], k[1], k[2]); return g; }
/** THE BALE'S CROWN (R7): a pure white rim along the upper bow of its round end, a part of the bale, not a bar over it. position = (the bow, −1 … 1; which edge: 0 = the outer one, 1 = the white's lower one, 2 = the dark line's; 0);
 *  the shader makes it as thick as it has to be from where he stands (never under EDGE_PT points, tuning.js#SEEN) */
/** the lower wing + its body a step darker than the upper one: the white edge stands out, in gray too (once a page: the model is kept) */
function shaded(g) { const c = g.attributes.aC, p = g.attributes.position, n = g.attributes.normal; if (g.userData.shaded || !c) return; g.userData.shaded = true; for (let i = 0; i < p.count; i++) if (p.getY(i) < 2.06 && Math.abs(p.getX(i)) > 0.55 && n.getZ(i) > -0.9) c.setXYZ(i, c.getX(i) * 0.78, c.getY(i) * 0.70, c.getZ(i) * 0.5); }
function crown() { const P = [], ix = [], N = 20; for (let i = 0; i <= N; i++) for (let k = 0; k < 3; k++) P.push(i / N * 2 - 1, k, 0); for (let i = 0; i < N; i++) for (let k = 0; k < 2; k++) { const o = i * 3 + k; ix.push(o, o + 1, o + 4, o, o + 4, o + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(ix); return g; }
/** THE PLANE'S WHITE EDGE (R7): the front of the lower wing itself. Its leading edge is read from the model, one place every 15 cm: [x, its lower side, its front]; the white grows upward from the lower side, as thick as EDGE_PT points need */
const PROP_Y = 2.43, PROP_R = 0.58, NOSE_Y = 2.24, NOSE_R = 0.5;   // (far away it stands a little high, so its lowest point stays over the white edge, which is 0.25 m thick there; near him the edge is thinner + the hub sits on the nose)
function wingEdge(geo) {
  const p = geo.attributes.position, ix = geo.index, n = ix ? ix.count : p.count, at = i => (ix ? ix.getX(i) : i), S = []; for (let q = 0; q < 50; q++) S.push([-3.58 + q * 7.16 / 49, 9, -9]);
  const hit = f => { for (let t = 0; t < n; t += 3) { const v = [0, 1, 2].map(k => at(t + k)); for (let k = 0; k < 3; k++) { const a = v[k], b = v[(k + 1) % 3], xa = p.getX(a), xb = p.getX(b); if (xa === xb) continue; for (const s of S) { const u = (s[0] - xa) / (xb - xa); if (u < 0 || u > 1) continue; f(s, p.getY(a) + (p.getY(b) - p.getY(a)) * u, p.getZ(a) + (p.getZ(b) - p.getZ(a)) * u); } } } };
  hit((s, y, z) => { if (y < 2.02 && Math.abs(s[0]) > 0.5) s[2] = Math.max(s[2], z); }); hit((s, y, z) => { if (y < 2.02 && z > s[2] - 0.3) s[1] = Math.min(s[1], y); });
  const wing = S.filter(s => s[2] > -9 && s[1] < 9), P = [], I = []; if (!wing.length) return null; const inner = wing.filter(s => Math.abs(s[0]) > 0.5).sort((a, b) => Math.abs(a[0]) - Math.abs(b[0]))[0]; for (const s of S) if (s[2] <= -9 || s[1] >= 9) { s[1] = inner[1]; s[2] = inner[2]; }   // (through the body it goes straight on: the round nose stands before it)
  const low = wing.map(s => s[1]).sort((a, b) => a - b)[wing.length >> 1];   // (one clean line, thinner at the round tips)
  for (const [x, y, z] of S) { P.push(x, low, z + 0.03, x, low + 1, z + 0.03); } for (let i = 0; i + 1 < S.length; i++) { const o = i * 2; I.push(o, o + 2, o + 3, o, o + 3, o + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(S.flatMap(s => [0, 1 - 0.9 * smooth((Math.abs(s[0]) - 3.3) / 0.28)]), 1)); g.setIndex(I); return g;
}
const CROWN_V = `uniform float uPt; uniform vec3 uEye; uniform float uReach; varying float vH; varying float vL; varying float vD;
void main() { mat4 M = modelMatrix * instanceMatrix; float far = min(distance(M[3].xyz, uEye), uReach), a = position.x * 1.32, k = sqrt(max(0.0, 1.0 - position.x * position.x)), T = clamp(${EDGE_PT.toFixed(1)} * uPt * far * 1.25, 0.13, 0.34) * mix(0.5, 1.0, smoothstep(9.0, uReach * 0.85, distance(M[3].xyz, uEye))) * (0.25 + 0.75 * k), line = 1.5 * uPt * far, r = ${(0.555).toFixed(3)} - (position.y > 0.5 ? T : 0.0) - (position.y > 1.5 ? line : 0.0); vH = ${(0.555).toFixed(3)} - r; vL = T; vec3 p = vec3(${(0.39 + 0.02).toFixed(3)}, cos(a) * r, sin(a) * r); vec4 v = viewMatrix * M * vec4(p, 1.0); vD = -v.z; gl_Position = projectionMatrix * v; }`;
const CROWN_F = `${CEL} varying float vH; varying float vL; varying float vD; void main() { float w = fwidth(vH) + 1e-4; gl_FragColor = vec4(arFog(mix(vec3(1.0), vec3(0.20, 0.15, 0.10), smoothstep(-w, w, vH - vL)), vD), 0.0); }`;
const WING_V = `attribute float aT; uniform float uPt; uniform vec3 uEye; uniform float uReach; varying float vD; void main() { mat4 M = modelMatrix * instanceMatrix; float far = min(distance(M[3].xyz, uEye), uReach), T = clamp(${EDGE_PT.toFixed(1)} * uPt * far, 0.24, 0.42); vec4 v = viewMatrix * M * vec4(position.x, position.y + (aT > 0.01 ? T * aT - 1.0 : 0.0), position.z, 1.0); vD = -v.z; gl_Position = projectionMatrix * v; }`;
const WING_F = `${CEL} varying float vD; void main() { gl_FragColor = vec4(arFog(vec3(1.0), vD), 0.0); }`;
/** the combine: two lanes wide, a wall of red with a dark cab high up; the reel turns on its own (REEL) */
const combine = L => [
  [box(3.5, 0.2, 1.0, 0.04), L.iron, { at: [0, 0.16, -0.72] }], ...Array.from({ length: 11 }, (_, i) => [tube(0.0, 0.055, 0.34, 4), L.steel, { at: [-1.6 + i * 0.32, 0.14, -0.1], turn: [H, 0, 0] }]), ...[-1, 1].flatMap(x => [[box(0.12, 1.1, 1.35, 0.04), L.combine, { at: [x * 1.7, 0.66, -0.74] }], [box(0.13, 0.16, 1.37, 0.03), L.iron, { at: [x * 1.7, 0.2, -0.74] }]]), [box(3.4, 0.9, 0.16, 0.03), L.combine, { at: [0, 0.72, -1.38] }], [box(3.4, 0.12, 0.2, 0.02), L.combineS, { at: [0, 1.2, -1.36] }],
  [box(1.1, 0.7, 1.2, 0.06), L.iron, { at: [0, 0.75, -1.9] }],
  [box(3.0, 1.35, 3.1, 0.12), L.combine, { at: [0, 1.72, -3.75] }], [box(3.04, 0.2, 3.0, 0.03), L.combineS, { at: [0, 1.28, -3.75] }], [box(2.7, 0.5, 2.1, 0.1), L.combine, { at: [0, 2.62, -4.2] }], [box(2.2, 0.14, 1.7, 0.03), L.bale, { at: [0, 2.92, -4.2] }],
  // (the cab: one wide dark window, a roof, two posts)
  [box(1.9, 1.3, 1.2, 0.1), L.glass, { at: [0, 2.36, -2.3] }], [box(2.06, 0.18, 1.44, 0.06), L.combine, { at: [0, 3.08, -2.28] }], [box(2.0, 0.16, 1.3, 0.04), L.combine, { at: [0, 1.74, -2.3] }], ...[-0.93, 0.93].map(x => [box(0.1, 1.24, 0.1, 0.01), L.combine, { at: [x, 2.4, -1.72] }]), [box(0.5, 0.09, 0.02, 0), L.glint, { at: [-0.45, 2.66, -1.69], turn: [0, 0, 0.5] }],
  [box(3.0, 0.34, 0.14, 0.03), L.combineS, { at: [0, 2.06, -1.66 - 0.5] }], ...[-1, 1].flatMap(x => [[box(0.5, 0.44, 0.3, 0.05), L.iron, { at: [x * 1.28, 1.95, -2.12] }], [tube(0.23, 0.23, 0.1, 16), L.lamp, { at: [x * 1.28, 1.95, -1.95], turn: [H, 0, 0], glow: 0.75 }]]),
  ...[-1, 1].flatMap(x => [[tube(0.82, 0.82, 0.56, 16), L.iron, { at: [x * 1.42, 0.82, -2.75], turn: [0, 0, H] }], [tube(0.36, 0.36, 0.6, 12), L.steel, { at: [x * 1.42, 0.82, -2.75], turn: [0, 0, H] }], [tube(0.5, 0.5, 0.4, 14), L.iron, { at: [x * 1.3, 0.5, -4.85], turn: [0, 0, H] }]]), [tube(0.13, 0.13, 2.3, 8), L.combine, { at: [1.5, 2.85, -3.9], turn: [1.3, 0, 0] }]];
const reel = L => [...Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3; return [box(3.22, 0.13, 0.13, 0.02), i % 2 ? L.steel : L.combine, { at: [0, Math.cos(a) * 0.5, Math.sin(a) * 0.5], turn: [a, 0, 0] }]; }), ...[-1.5, 0, 1.5].flatMap(x => [0, 1, 2].map(i => [box(0.07, 1.0, 0.07, 0), L.combineS, { at: [x, 0, 0], turn: [i * Math.PI / 3, 0, 0] }])), [tube(0.08, 0.08, 3.3, 8), L.iron, { turn: [0, 0, H] }]];

// ---------------------------------------------------------------- BESIDE THE ROAD
/** the farmhouse, its silo + the hill they stand on: outlines against the moon, their windows lit */
const homestead = L => {
  const win = (x, y, z, w = 0.9, h = 1.3) => [[box(w + 0.3, h + 0.3, 0.1, 0), L.roof, { at: [x, y, z] }], [box(w, h, 0.14, 0), L.lamp, { at: [x, y, z + 0.02], glow: 0.5 }], [box(0.1, h, 0.18, 0), L.roof, { at: [x, y, z + 0.02] }]], Y = 4.6;
  const roof = (w, d, h) => { const g = new THREE.CylinderGeometry(0.01, 1, 1, 4, 1); g.rotateY(Math.PI / 4); g.scale(w / 1.414, h, d / 1.414); return g; }, gable = (w, h, d) => { const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]), g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; };
  return [[boulder(5, 0.1, 3), L.mound, { at: [1, -1.2, 0], size: [14, 7.0, 18] }], [boulder(8, 0.1, 2), L.mound, { at: [17, -1.2, 2], size: [17, 6.6, 16] }],
    [box(9, 5.4, 7, 0.05), L.house, { at: [0, Y + 2.7, 0] }], [gable(10.4, 4.4, 8.4), L.roof, { at: [0, Y + 5.3, 0] }], [box(1.1, 3.4, 1.1, 0), L.roof, { at: [2.6, Y + 8.6, -1] }], [box(5, 5.4, 5.4, 0.05), L.house, { at: [-6.6, Y + 0.7, 0.4] }], [roof(6.4, 6.8, 2.2), L.roof, { at: [-6.6, Y + 4.4, 0.4] }],
    ...win(-2.4, Y + 1.9, 3.5), ...win(2.4, Y + 1.9, 3.5), ...win(0, Y + 6.6, 4.2, 1.1, 1.2), ...win(-6.6, Y + 1.8, 3.1), [box(1.1, 2.2, 0.16, 0), L.roof, { at: [0, Y + 1.1, 3.5] }],
    [tube(2.5, 2.5, 13, 18), L.house, { at: [8.6, Y + 5.6, -1] }], [ball(2.55, 18, 8, true), L.roof, { at: [8.6, Y + 12.1, -1] }], ...[1.5, 4.5, 7.5, 10.5].map(y => [ring(2.52, 0.09, 20, 4), L.roof, { at: [8.6, Y + y, -1], turn: [H, 0, 0] }]), [tube(0.07, 0.07, 1.4, 5), L.roof, { at: [8.6, Y + 15.1, -1] }]];
};
const tree = L => [[tube(0.16, 0.26, 2.0, 7), L.trunk, { at: [0, 1, 0] }], ...[[0, 3.1, 0, 1.45], [1.05, 2.6, 0.3, 0.95], [-1.0, 2.75, -0.1, 1.0], [0.25, 4.15, 0.1, 1.05], [-0.65, 3.85, 0.3, 0.8]].map(([x, y, z, r]) => [ball(r, 10, 7), L.tree, { at: [x, y, z], size: [1, 0.88, 1] }])];
const POLE = 26, pole = L => [[tube(0.09, 0.15, 8.2, 7), L.pole, { at: [0, 4.1, 0] }], [box(2.2, 0.14, 0.14, 0), L.pole, { at: [0, 7.5, 0] }], ...[-0.95, 0.95].flatMap(x => [[box(0.1, 0.24, 0.1, 0), L.steel, { at: [x, 7.68, 0] }], ...[0, 1, 2, 3].map(i => { const y = k => 7.78 - 0.9 * 4 * (k / 4) * (1 - k / 4), a = y(i), b = y(i + 1), l = POLE / 4; return [box(0.045, 0.045, Math.hypot(l, b - a), 0), L.wire, { at: [x, (a + b) / 2, -(i + 0.5) * l], turn: [Math.atan2(b - a, l), 0, 0] }]; })])];

// ---------------------------------------------------------------- THE BARN: one piece, 46 m, both ends wide open
function barn(L) {
  const N = BARN.len, W = 6.9, EAVE = 6.5, TOP = 11.6, out = [], tilt = Math.atan2(TOP - EAVE, W + 0.5), slope = Math.hypot(TOP - EAVE, W + 0.5) + 0.3, gable = d => { const s = new THREE.Shape([new THREE.Vector2(-W, 0), new THREE.Vector2(W, 0), new THREE.Vector2(0, TOP - EAVE + 0.1)]), g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); return g; };
  const add = (g, c, at, turn, o = {}) => out.push([g, c, { at, ...(turn ? { turn } : {}), ...o }]);
  for (const s of [-1, 1]) {
    add(box(0.3, EAVE, N, 0), L.inside, [s * 4.06, EAVE / 2, -N / 2]); add(box(0.2, EAVE, N, 0), L.barn, [s * W, EAVE / 2, -N / 2]); add(box(W - 3.9, EAVE, 0.3, 0), L.barn, [s * (W + 3.9) / 2, EAVE / 2, -0.15]); add(box(W - 3.9, EAVE, 0.3, 0), L.inside, [s * (W + 3.9) / 2, EAVE / 2, -N + 0.15]);
    add(box(slope, 0.3, N + 1.4, 0), L.roof, [s * (W + 0.5) / 2, (EAVE + TOP) / 2 + 0.18, -N / 2], [0, 0, -s * tilt]); add(box(slope, 0.12, N + 1.2, 0), L.inside, [s * (W + 0.5) / 2, (EAVE + TOP) / 2 - 0.05, -N / 2], [0, 0, -s * tilt]); add(box(slope, 0.36, 0.14, 0), L.trim, [s * (W + 0.5) / 2, (EAVE + TOP) / 2 + 0.08, 0.72], [0, 0, -s * tilt]);
    // (the doors stand open, flat against the front: a frame + a cross)
    { const x = s * 5.35, d = Math.atan2(4.9, 2.1), l = Math.hypot(4.9, 2.1); add(box(2.5, 5.5, 0.12, 0), L.barnS, [x, 2.85, 0.07]); for (const e of [-1, 1]) { add(box(0.2, 5.5, 0.12, 0), L.trim, [x + e * 1.15, 2.85, 0.16]); add(box(2.5, 0.2, 0.12, 0), L.trim, [x, 2.85 + e * 2.65, 0.16]); add(box(l, 0.17, 0.1, 0), L.trim, [x, 2.85, 0.15], [0, 0, e * d]); } }
    add(box(0.22, 6.3, 0.16, 0), L.trim, [s * 4.01, 3.15, 0.1]);
    for (let i = 0; i <= 8; i++) { const z = -0.7 - i * (N - 1.4) / 8; add(box(0.3, EAVE, 0.36, 0), L.beam, [s * 4.06, EAVE / 2, z]); if (i < 8) { add(box(0.34, 0.2, 5.2, 0), L.beam, [s * 4.05, 1.1, z - 2.8]); add(box(0.34, 0.2, 5.2, 0), L.beam, [s * 4.05, 3.9, z - 2.8]); } }
    // (the moon between the boards of the right wall, thin upright lines, never on the road) + the lamps
    for (let i = 0; i < 24; i++) add(box(0.04, 4.6, 0.07, 0), s < 0 ? L.stripe : L.tile, [s * 3.92, 2.9, -1.5 - i * 1.87]);
    for (let i = 0; i < 4; i++) { const z = -5.75 - i * 11.5; add(box(0.7, 0.07, 0.07, 0), L.steel, [s * 3.65, 5.55, z]); add(tube(0.1, 0.26, 0.2, 10), L.steel, [s * 3.34, 5.42, z]); add(ball(0.17, 10, 8), L.lamp, [s * 3.34, 5.26, z], null, { glow: 0.85 }); }
  }
  add(gable(0.3), L.barn, [0, EAVE, -0.3]); add(gable(0.3), L.inside, [0, EAVE, -N]); add(box(8.3, 0.24, 0.16, 0), L.trim, [0, 6.42, 0.1]); add(box(1.7, 1.9, 0.1, 0), L.trim, [0, 8.5, 0.06]); add(box(1.36, 1.56, 0.14, 0), L.lamp, [0, 8.5, 0.08], null, { glow: 0.4 }); add(box(0.12, 1.6, 0.18, 0), L.barnS, [0, 8.5, 0.09]);
  for (let i = 0; i <= 8; i++) { const z = -0.7 - i * (N - 1.4) / 8; add(box(8.2, 0.32, 0.36, 0), L.beam, [0, 6.5, z]); for (const s of [-1, 1]) add(box(0.22, 4.4, 0.24, 0), L.beam, [s * 1.5, 8.5, z], [0, 0, s * 0.62]); }
  return forge(out);
}

export function createFarm(scene, models, { look = 'night', moon = null } = {}) {
  const blank = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); blank.needsUpdate = true;   // (without its picture: a plain bright moon)
  const L = FARMS[look], VEIL = hx(L.veil), HAZE = hx(L.haze), CITY = hx(LOOK[NY].sky), P = {}, K = {}, loose = [], F = { on: false, tier: 2, s: 0, v: 20, gust: 0, gustZ: -999, cut: 1e9 };
  const mesh = (geo, mat, order) => { const m = still(new THREE.Mesh(geo, mat)); m.visible = false; if (order != null) m.renderOrder = order; scene.add(m); loose.push(m); return m; };
  const sheet = new THREE.PlaneGeometry(1, 1); sheet.rotateX(-H); sheet.translate(0, 0, -0.5); sheet.scale(300, 1, 190); sheet.translate(0, 0, 30);
  const sky = mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: SKY_V, fragmentShader: skyF(L), depthWrite: false, depthTest: false, uniforms: { uSky: { value: new THREE.Vector4() }, uW: { value: 390 }, uK: { value: new THREE.Vector4(85, 0, 0, 1) }, uCity: { value: v3(LOOK[NY].sky) }, uVeil: { value: v3(L.veil) }, uMoon: { value: moon || blank }, uT: U.uT } }), -10), SK = sky.material.uniforms;
  const ground = mesh(sheet, new THREE.ShaderMaterial({ vertexShader: 'varying vec3 vW; varying float vD; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; }', fragmentShader: groundF(L), uniforms: own({ uG: { value: new THREE.Vector4() } }) }), -8), G = ground.material.uniforms.uG.value;
  // ---- beside the road
  const cel = celMat(), add = (id, geo, n, m = cel, e = null) => { K[id] = many(scene, geo, m, n, e); return K[id]; };
  add('hill', forge([[ball(1, 22, 9, true), L.grass]]), 26); add('tree', forge(tree(L)), 40); add('pole', forge(pole(L)), 9); const farCel = celMat(); farCel.uniforms.uFog = { value: new THREE.Vector2(190, 320) }; const house = mesh(forge(homestead(L)), farCel), barnM = mesh(barn(L), cel);
  const cornM = new THREE.ShaderMaterial({ vertexShader: CORN_V, fragmentShader: cornF(L), side: THREE.DoubleSide, uniforms: own({ uW: { value: new THREE.Vector4() }, uC: { value: 0 } }) }), CW = cornM.uniforms.uW.value; add('stalk', stalk(L, 1), 200, cornM); add('wall', cornWall(L), 56, cornM);
  // ---- the long blue shadows + the mist in the valleys: flat, soft
  const flat = new THREE.PlaneGeometry(2, 2); flat.rotateX(-H); const up = new THREE.PlaneGeometry(2, 2), FV = 'varying vec2 vQ; varying float vX; varying float vD; void main() { vQ = uv * 2.0 - 1.0; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vX = w.x; vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; }';
  add('shade', flat, 90, over(new THREE.ShaderMaterial({ vertexShader: FV, uniforms: own(), fragmentShader: `${CEL} varying vec2 vQ; varying float vX; varying float vD; void main() { float d = length(vQ), w = fwidth(d) + 0.02; gl_FragColor = vec4(${glsl(L.grassS)} * 0.8, 0.72 * (1.0 - smoothstep(0.9 - w, 0.9 + w, d)) * smoothstep(3.1, 3.5, abs(vX)) * (1.0 - smoothstep(uFog.x * 0.6, uFog.y * 0.8, vD))); }` }))).m.renderOrder = -6;
  add('mist', up, 14, over(new THREE.ShaderMaterial({ vertexShader: FV, uniforms: own(), fragmentShader: `${CEL} varying vec2 vQ; varying float vX; varying float vD; void main() { float q = 1.0 - smoothstep(0.15, 1.0, length(vQ)); gl_FragColor = vec4(${glsl(L.mist)}, 0.42 * q * smoothstep(5.5, 11.0, abs(vX)) * smoothstep(16.0, 40.0, vD)); }` }))).m.renderOrder = -2;
  // the combine's light on the road: one soft pool that fades out (at most 6 m, only in its own two lanes) · the furrow the ship leaves
  const beamG = (() => { const g = new THREE.PlaneGeometry(1, 1, 1, 1); g.rotateX(-H); g.translate(0, 0, 0.5); return g; })(); add('beam', beamG, 8, light(new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vQ; varying float vD; void main() { vQ = vec2(position.x * 2.0, position.z); vec4 v = viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); vD = -v.z; gl_Position = projectionMatrix * v; }', uniforms: own(), fragmentShader: `${CEL} varying vec2 vQ; varying float vD; void main() { vec2 q = vec2(vQ.x, max(0.0, vQ.y * 1.15 - 0.15)); float a = max(0.0, 1.0 - dot(q, q)); gl_FragColor = vec4(${glsl(L.lamp)} * a * a * 0.25 * smoothstep(0.0, 0.1, vQ.y) * (1.0 - smoothstep(uFog.x, uFog.y, vD)), 0.0); }` }))).m.renderOrder = -1;
  const FN = 72, fur = { s0: 0, x: new Float32Array(FN).fill(99), n: 0 }, fp = new Float32Array(FN * 6), fa = new Float32Array(FN * 4), fg = new THREE.BufferGeometry(); { const ix = []; for (let i = 0; i < FN - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } fg.setIndex(ix); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3).setUsage(THREE.DynamicDrawUsage)); fg.setAttribute('aU', new THREE.BufferAttribute(fa, 2).setUsage(THREE.DynamicDrawUsage)); }
  const furrow = mesh(fg, over(new THREE.ShaderMaterial({ vertexShader: 'attribute vec2 aU; varying vec2 vU; varying vec3 vW; varying float vD; void main() { vU = aU; vW = position; vec4 v = viewMatrix * modelMatrix * vec4(position, 1.0); vD = -v.z; gl_Position = projectionMatrix * v; }', side: THREE.DoubleSide, uniforms: own({ uS: { value: 0 } }), fragmentShader: `${CEL} varying vec2 vU; varying vec3 vW; varying float vD; uniform float uS; void main() { float s = uS - vW.z, r = sin(s * 5.3) * 0.05 + sin(s * 11.7 + vU.x * 2.0) * 0.04, a = abs(vU.x) + r, w = fwidth(a) + 0.01; vec3 c = mix(${glsl(L.furrow)}, ${glsl(L.dirt)}, smoothstep(0.66 - w, 0.66 + w, a)); c = mix(c, ${glsl(L.furrow)} * 0.72, (1.0 - smoothstep(0.26 - w, 0.26 + w, a))); gl_FragColor = vec4(c, (1.0 - smoothstep(0.9 - w, 0.9 + w, a)) * vU.y); }` })), -5);
  // ---- the props: a thing + its dark line
  const ed = edgeMat(), prop = (id, geo, n, m, e = ed) => { P[id] = many(scene, geo, m, n, e); return P[id]; };
  prop('fence', forge(fence(L)), 40, celMat({ shade: [L.fence, L.fenceS] })); prop('plank', forge([[box(0.95, 0.16, 0.09, 0.02), L.fence]]), 24, P.fence.m.material); prop('bale', sunny(forge(bale(L)), L.baleTop), 24, celMat({ shade: [L.bale, L.baleS] })); const real = models && models.combine; if (real) { const c = real.attributes.aC, g = hx(L.headlight); for (let i = 0; i < c.count; i++) if (Math.abs(c.getX(i) - g[0]) + Math.abs(c.getY(i) - g[1]) + Math.abs(c.getZ(i) - g[2]) < 0.02) c.setW(i, 0.7); }   // (R7: the owner's model; its lamps are light. Without the file: the one made in code)
  prop('combine', real || forge(combine(L)), 8, celMat({ shade: [L.combine, L.combineS] })); prop('reel', forge(reel(L)), 8, P.combine.m.material);
  prop('crown', crown(), 24, new THREE.ShaderMaterial({ vertexShader: CROWN_V, fragmentShader: CROWN_F, side: THREE.DoubleSide, uniforms: own({ uReach: { value: 36 } }) }), null);
  // (the plane's round nose light: 14 points on the screen however far away it is)
  add('nose', new THREE.PlaneGeometry(2, 2), 6, over(new THREE.ShaderMaterial({ uniforms: own(), vertexShader: 'uniform float uPt; varying vec2 vQ; void main() { vQ = position.xy * 1.15; vec4 v = viewMatrix * modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); v.xy += vQ * clamp(4.0 * uPt * -v.z, 0.09, 0.21) * length(instanceMatrix[0].xyz); gl_Position = projectionMatrix * v; }', fragmentShader: `varying vec2 vQ; void main() { float d = length(vQ), w = fwidth(d); gl_FragColor = vec4(mix(vec3(1.0), ${glsl(L.lamp)}, smoothstep(0.35, 0.6, d)), 1.0 - smoothstep(1.0 - w, 1.0, d)); }` }))).m.renderOrder = 5;
  const turn = models && models.cow ? new THREE.InstancedBufferAttribute(new Float32Array(24), 1).setUsage(THREE.DynamicDrawUsage) : null;
  if (turn) { models.cow.setAttribute('aH', turn); prop('cow', models.cow, 24, celMat({ rim: L.cowRim, shade: [L.cow, L.cowS], head: NECK }), edgeMat(headEdge(NECK))); }
  if (models && models.cropduster) {
    const pm = celMat({ shade: [L.duster, L.dusterS] }); pm.uniforms.uFog = { value: new THREE.Vector2(105, 165) }; shaded(models.cropduster); prop('duster', models.cropduster, 6, pm); const wg = wingEdge(models.cropduster); if (wg) prop('wing', wg, 6, new THREE.ShaderMaterial({ vertexShader: WING_V, fragmentShader: WING_F, side: THREE.DoubleSide, uniforms: own({ uReach: { value: 60 } }) }), null);
    // THE PROPELLER (Ben's add-on): two wide red blades with pale tips, a dark hub; each blade drags a blur as long as one picture's turn, so it never flickers + never seems to run backwards (25 degrees a picture, far under the quarter turn where that starts).
    // Small, it is a red disc with a pale ring. It ends above the wing's white edge. A depth of 2 = the silhouette over the moon: always its blades, slower.
    add('disc', new THREE.PlaneGeometry(2, 2), 6, over(new THREE.ShaderMaterial({ uniforms: own({ uFog: pm.uniforms.uFog }), side: THREE.DoubleSide, vertexShader: 'varying vec2 vQ; varying float vD; varying vec2 vS; uniform float uPt; void main() { vQ = uv * 2.0 - 1.0; vec4 v = viewMatrix * modelMatrix * instanceMatrix * vec4(position.xy, 0.0, 1.0); vD = -v.z; float far = step(1.5, length(instanceMatrix[2].xyz)); vS = vec2(max(far, smoothstep(7.5, 9.5, length(instanceMatrix[0].xyz) / (uPt * vD))), mix(26.0, 13.0, far)); gl_Position = projectionMatrix * v; }',
      fragmentShader: `${CEL} varying vec2 vQ; varying float vD; varying vec2 vS; void main() { float d = length(vQ), w = fwidth(d) + 0.01, a = mod(atan(vQ.y, vQ.x) + uT * vS.y, 3.14159265), e = 0.52 * (1.0 - 0.35 * d); float off = min(a, 3.14159265 - a), lead = 1.0 - smoothstep(e - w / max(d, 0.1), e, off), drag = (1.0 - smoothstep(e, e + 0.55, a)) * 0.7;
  float blade = max(lead, drag), tip = smoothstep(0.74 - w, 0.74 + w, d); vec3 c = mix(${glsl(L.propR)}, ${glsl(L.propT)}, tip); float k = mix(mix(0.94, 0.80, tip), max(blade, 0.22), vS.x); float hub = 1.0 - smoothstep(0.24 - w, 0.24, d); c = mix(c, ${glsl(L.hub)}, hub); k = max(k, hub); gl_FragColor = vec4(arFog(c, vD), k * (1.0 - smoothstep(1.0 - w, 1.0, d))); }` }))).m.renderOrder = 4;
  }
  for (const k of [...Object.values(P), K.hill, K.tree, K.pole]) { k.m.renderOrder = -1; if (k.e) k.e.renderOrder = -1; } house.renderOrder = barnM.renderOrder = -1;   // (before the clouds he falls through: clouds.js)
  const E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3(), MX = new THREE.Matrix4();
  function put(k, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) { if (!k || k.n >= k.max || z < -F.cut) return -1; MX.compose(V1.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), V2.set(sx, sy, sz)); MX.toArray(k.a, k.n * 16); if (k.e && z > -56 && k.near === k.n) k.near++; return k.n++; }
  const spin = (rx, ry, q, depth) => put(K.disc, V3.x, V3.y, V3.z, rx, ry, 0, PROP_R * q, PROP_R * q, depth);   // (the propeller stands at V3, the plane's nose)
  const [LX, LZ] = LIGHT, SH = Math.atan2(-LX, -LZ), cast = (x, z, w, l, sink) => F.s > F.v * 0.5 && put(K.shade, x - LX * l * 0.72, 0.013 - sink, z - LZ * l * 0.72, 0, SH, 0, w, 1, l);
  // ---- where this run's corn begins: behind its last fence or cow, read from the track (without rows, an empty road: half way)
  const CO = { course: null, from: 0 }; function corn(course) { if (CO.course === course) return CO.from; CO.course = course; let m = -1; for (const r of course.rows || []) if (r.s === FARM && /[fc]/.test(r.l)) m = Math.max(m, (r.end || r.d) % TRIP_LEN); CO.from = m < 0 ? (SEG[FARM].from - C0 + SEG[FARM].len * 0.5) / M : Math.min((m - C0) / M + 9, BARN.from - 60); return CO.from; }
  // ---- the pieces of a broken fence: six big ones
  const BN = 18, bits = new Float32Array(BN * 12); let bn = 0;
  const hills = []; for (let k = -2; k < 90; k++) for (const s of [-1, 1]) { const h = q => hash(k * 91 + (s > 0 ? 7 : 0) + q * 13 + 77), r = 15 + h(1) * 15; hills.push([k * 11.5 + h(2) * 5, s * (13.5 + r + h(3) * h(3) * 40), r, 4.2 + h(4) * 4.2 + r * 0.1, h(5) * 6.28]); }

  return {
    F, P, K, sky, ground, house, barn: barnM, FOGC: [0, 0, 0], FOGR: [85, 150], corn, has: id => !!P[id], tier(t) { F.tier = t; },
    /** is he in the farm's stretch? (`at` = 1/60 mm into the trip) → meters from the start of the crash, or −1 */
    where: at => { const s = (at - C0) / M; return s >= 0 && s <= LAST ? s : -1; },
    /** THE PICTURE round the road. s = the meter he stands at · sink = how far below him it all lies · side = where the camera stands beside the middle */
    draw(course, s, sink, t, w, h, hor, v, side, px, running) {
      F.on = true; F.s = s; F.v = v; F.sink = sink; const c0 = corn(course), city = smooth((s - END + 22) / 36), clear = smooth(s / (v * 0.2)); sky.visible = true; ground.visible = s < BARN.to + 9;
      SK.uSky.value.set(h, hor, w * 0.7487 - side * 1.5, hor * 0.587); SK.uW.value = w; SK.uK.value.set(w * 0.218, city, side * 4 + s * 0.05, smooth((clear - 0.45) / 0.55));
      for (let i = 0; i < 3; i++) this.FOGC[i] = mix(VEIL[i], mix(HAZE[i], CITY[i], city), clear); const q = clear * clear; this.FOGR[0] = mix(11, 85, q); this.FOGR[1] = mix(17, 150, q); farCel.uniforms.uFog.value.set(mix(11, 190, q), mix(17, 320, q)); F.cut = clear < 0.6 ? 0 : clear < 1 ? this.FOGR[1] : 1e9;   // (in the cloud: what it hides is not drawn, else it would stand before them)
      ground.position.y = -sink; G.set(s, c0, BARN.from, BARN.to);
      barnM.visible = s > BARN.from - 160 && s < BARN.to + 12; barnM.position.set(0, -sink, s - BARN.from); house.visible = clear > 0.9 && s > HOUSE - 290 && s < HOUSE + 34; house.position.set(22, -sink, s - HOUSE); house.scale.setScalar(1.3);
      // ---- the hills: on both sides, thinner once the corn stands before them
      for (const [pos, x, r, y, a] of hills) { const z = s - pos; if (z > r + 4 || z < -165 || pos > BARN.from - 20 || (x > 0 && pos > HOUSE - 95 && pos < HOUSE + 26) || (pos > c0 + 30 && z > -30)) continue; put(K.hill, x, -0.9 - sink, z, 0, a, 0, r, y, r * 0.8); }
      // ---- the pasture: trees + the power line (they pass quickly: what tells the speed)
      const m0 = Math.floor(s / 9) - 1; for (let k = m0; k < m0 + 18; k++) for (const e of [-1, 1]) { const g = q => hash(k * 57 + (e > 0 ? 3 : 0) + q * 19 + 4001), pos = k * 9 + g(1) * 5, z = s - pos; if (pos > c0 - 6 || pos < 4) continue; const open = e > 0 && pos > WRECK && pos < HOUSE + 4; if (g(2) < (open ? 0.2 : 0.62)) { const x = e * (open ? 30 + g(3) * 16 : 7.6 + g(3) * g(3) * 20), q = 0.75 + g(4) * 0.65; put(K.tree, x, -sink - 0.05, z, 0, g(5) * 6.28, 0, q, q * (0.9 + g(6) * 0.3), q); cast(x, z, 1.5 * q, 3.6 * q, sink); } }
      const p0 = Math.floor((s - 12) / POLE); for (let k = p0; k < p0 + 7; k++) { const pos = k * POLE + 14; if (pos > c0 - 8 || pos < 0) continue; put(K.pole, -6.1, -sink, s - pos); cast(-6.1, s - pos, 0.2, 5, sink); }
      if (F.tier > 0 && s > v * 0.62) {   // (nothing see-through before the clouds he falls out of: they come last)
        const q0 = Math.floor(s / 24); for (let k = q0 + 1; k < q0 + 8; k++) { const e = k & 1 ? 1 : -1, pos = k * 24, g = hash(k * 77 + 5); if (pos > c0 + 4) continue; put(K.mist, e * (21 + g * 10), 1.3 - sink, s - pos, 0, 0, 0, 13 + g * 7, 1.9 + g, 1); } }
      // ---- the corn: a jagged wall a side on its bank, real stalks before it out to 45 m (its first 26 m, the edge he runs at: from 120 m on)
      if (s > c0 - 155) {
        const e1 = BARN.from - 1, i0 = Math.max(0, Math.floor((s - 12 - c0) / WALL)); for (let i = i0; i < i0 + 27; i++) { const pos = c0 + i * WALL; if (pos + WALL > e1 || s - pos < -160) break; const z = s - pos; put(K.wall, 0, -sink, z); put(K.wall, 0, -sink, z - WALL, 0, Math.PI, 0); }
        const far = F.tier > 1 ? 45 : F.tier > 0 ? 36 : 26; for (let row = 0; row < 2; row++) { const step = row ? 1.3 : 0.86, k0 = Math.ceil((s - 7) / step), to = Math.max(s + far, Math.min(s + 120, c0 + 26)); for (let k = k0; k * step < to; k++) { const pos = k * step; if (pos < c0 + 1 || pos > e1 - 1) continue; const z = s - pos, in1 = smooth((z + far) / 9) * 0.35 + 0.65; for (const e of [-1, 1]) { const g = q => hash(k * 131 + (e > 0 ? 17 : 0) + row * 5003 + q * 29), q = (0.9 + g(1) * 0.1) * in1; put(K.stalk, e * (row ? 5.6 + g(2) * 0.5 : 4.66 + g(2) * 0.4), (row ? 1.72 : 1.54) - sink, z + g(3) * 0.4, 0, g(4) * 6.28, 0, 1, q, 1); } } }
      }
      F.gust = Math.max(0, F.gust - 0); cornM.uniforms.uC.value = c0; CW.set(s, running ? 1 : 0, F.gustZ, F.gust); F.gust = 0; F.gustZ = -999;
      if (fur.n > 1) { const a = fg.attributes.position.array, u = fg.attributes.aU.array; furrow.visible = s - fur.s0 < fur.n + 14; if (furrow.visible) { for (let i = 0; i < FN; i++) { const j = Math.min(i, fur.n - 1), x = fur.x[j], z = s - fur.s0 - j, k = Math.min(1, j / 2, (fur.n - 1 - j) / 2); for (let e = 0; e < 2; e++) { const o = (i * 2 + e) * 3; a[o] = x + (e ? 0.92 : -0.92) * (0.7 + 0.3 * k); a[o + 1] = 0.016 - sink; a[o + 2] = z; u[(i * 2 + e) * 2] = e ? 1 : -1; u[(i * 2 + e) * 2 + 1] = k; } } fg.attributes.position.needsUpdate = fg.attributes.aU.needsUpdate = true; furrow.material.uniforms.uS.value = s % 1000; } } else furrow.visible = false;
    },
    /** the ship lies at (x, z) on the ground: the furrow reaches as far as there */
    plough(x, z) { const s = F.s - z; if (!fur.n) { fur.s0 = Math.floor(s); fur.x[0] = x; fur.n = 1; } const i = Math.min(FN - 1, Math.floor(s - fur.s0)); while (fur.n <= i) { fur.x[fur.n] = x; fur.n++; } },
    /** one prop. dist = 1/60 mm to him · hx1 = where he is · back = seconds since he bounced on her (−1: not on this one) → how high the white edge hangs more (the plane), or 0 */
    prop(o, i, id, x, y, z, dist, t, hx1, back) {
      if (id === 'fence') put(P.fence, x, y, z);
      else if (id === 'bale') { const yaw = -1.12 - 0.10 * hash(i * 7); P.crown.m.material.uniforms.uReach.value = o.v * SEEN * 0.00125 + 8.6; put(P.bale, x, y + 0.54, z - 0.6, 0, yaw, 0); put(P.crown, x, y + 0.54, z - 0.6, 0, yaw, 0); }   // (its round end looks at him + a little to the light)
      else if (id === 'cow') {
        const yaw = (i % 2 ? 1 : -1) * (0.1 + 0.1 * hash(i * 7)), sq = back >= 0 ? 1 - 0.42 * Math.min(1, back / 0.06) * Math.exp(-back * 4) * Math.cos(back * 11) : 1, k = put(P.cow, x + Math.sin(yaw) * 1.1 * COW_BIG, y, z, 0, yaw, 0, (1 + (1 - sq) * 0.3) * COW_BIG, sq * COW_BIG, COW_BIG);
        if (k >= 0) turn.array[k] = clamp(Math.atan2(hx1 - x, Math.max(0.6, -z + 0.3)) * 1.0 + Math.sin(t * 0.9 + i) * 0.05, -0.75, 0.75) - yaw + (back >= 0 ? Math.sin(back * 38) * 0.5 * Math.exp(-back * 2.2) * smooth(back * 25) : 0);
      } else if (id === 'combine') { const wide = ((o.n - 1) * LM + 1.5) / 3.4, off = o.hit ? Math.max(0, z + 1.2) : 0, e = Math.sign(x || 1), yaw = e * Math.min(0.5, off * 0.12); x += e * off * 1.15; put(P.combine, x, y, z, 0, yaw, 0, wide, 1, 1); put(P.reel, x - Math.sin(yaw) * (real ? 0.56 : 0.62), y + (real ? 0.66 : 0.76), z - (real ? 0.56 : 0.62), t * 5.2, yaw, 0, wide * (real ? 0.97 : 1), real ? 0.66 : 1, real ? 0.66 : 1);   // (one he ran into swerves off into the corn: it never drives over the camera)
        if (z > -70 && z < 5) put(K.beam, x, y + 0.05, z, 0, 0, 0, 3.4 * wide, 1, 6); }
      else if (id === 'duster') {
        const d = dist / M, level = o.v * LANDED / 1000, pitch = d > level ? 0.3 * smooth((d - level) / 9) : 0, bank = Math.sin(t * 2.1 + i) * 0.03 * smooth((d - level) / 12); if (put(P.duster, x, y, z, pitch, 0, bank) >= 0) { const up = smooth((d - 10) / 14); V3.set(0, mix(NOSE_Y, PROP_Y, up), 0.1).applyMatrix4(MX); if (P.wing) { P.wing.m.material.uniforms.uReach.value = o.v * SEEN * 0.0025 + 8.6; put(P.wing, x, y, z, pitch, 0, bank); } spin(pitch, 0, mix(NOSE_R / PROP_R, 1, up), 1); const on = smooth((o.v * 2.5 / 1000 - d) / (o.v * 0.00015)); if (on > 0.01) put(K.nose, V3.x, V3.y, V3.z + 0.1, 0, 0, 0, on); }
        if (z > -130) { F.gust = smooth((z + 130) / 50) * (z > 4 ? Math.max(0, 1 - (z - 4) / 14) : 1); F.gustZ = z; }
      }
    },
    /** THE PLANE before its path begins: from `dist` = 125 m short of his meeting it, it crosses the moon, dark, then turns toward him + is where its path begins. far = where it is drawn first */
    cross(o, dist, far) {
      if (!P.duster) return; const d = dist / M, from = 128, to = far / 2.5; if (d > from || d <= to) return; const k = (from - d) / (from - to), e = smooth(k), turnIn = smooth((k - 0.62) / 0.38), zz = -mix(215, far, e), y1 = Math.max(0, (to * 1000 - o.v * LANDED) * 0.8 / 1000), q = mix(3.1, 1, turnIn);
      if (put(P.duster, mix(78, 0, 1 - (1 - k) ** 1.5), mix(40, y1, smooth(k * 1.05)), zz, 0.3 * turnIn, -H * (1 - turnIn) - 0.12, 0.5 * Math.sin(Math.PI * clamp((k - 0.35) / 0.65)), q) >= 0) { V3.set(0, PROP_Y, 0.1).applyMatrix4(MX); spin(0.3 * turnIn, Math.max(-0.95, -H * (1 - turnIn) - 0.12), q * mix(1.5, 1, turnIn), turnIn < 0.9 ? 2 : 1); }   // (from the side a propeller is a line: it is turned a little to him, so he sees it spin)
    },
    /** is this plane's row so near the farm's end that it has to come through the barn? */
    level: o => (o.d % TRIP_LEN) > SEG[FARM].to - PLANE_LEVEL * M,
    /** he ran into a fence: six big pieces of it */
    smash(x, z, dx, rnd) { for (let i = 0; i < 6; i++) { const o = (bn++ % BN) * 12, post = i > 3; bits[o] = x + (post ? (i - 4.5) * 1.5 : (i % 2 ? 0.48 : -0.48)); bits[o + 1] = post ? 0.5 : i < 2 ? 0.84 : 0.43; bits[o + 2] = z - 0.1; bits[o + 3] = (bits[o] - x) * 3.4 + dx * 1.6 + (rnd() - 0.5) * 2; bits[o + 4] = 1.6 + rnd() * 2.2; bits[o + 5] = -3 - rnd() * 4.5; bits[o + 6] = post ? H : 0; bits[o + 7] = 0; bits[o + 8] = (rnd() - 0.5) * 15; bits[o + 9] = (rnd() - 0.5) * 17; bits[o + 10] = 1.1; bits[o + 11] = post ? 0.9 : 1; } },
    /** one frame of what flies + the counts of everything */
    done(dt, v) {
      for (let i = 0; i < BN; i++) { const o = i * 12; if (bits[o + 10] <= 0) continue; bits[o + 10] -= dt; bits[o] += bits[o + 3] * dt; bits[o + 1] += bits[o + 4] * dt; bits[o + 2] += (bits[o + 5] + v) * dt; bits[o + 4] -= 15 * dt; bits[o + 6] += bits[o + 8] * dt; bits[o + 7] += bits[o + 9] * dt; if (bits[o + 1] < 0.08 && bits[o + 4] < 0) { bits[o + 1] = 0.08; bits[o + 4] *= -0.35; bits[o + 3] *= 0.6; bits[o + 5] *= 0.4; bits[o + 8] *= 0.5; bits[o + 9] *= 0.5; } if (bits[o + 2] < 6) put(P.plank, bits[o], bits[o + 1], bits[o + 2], bits[o + 9] * 0.1, bits[o + 7] * 0.35, bits[o + 6], bits[o + 11] * Math.min(1, bits[o + 10] * 5)); }
      for (const k in P) P[k].done(); for (const k in K) K[k].done(); if (turn) turn.needsUpdate = true;
    },
    /** R9: she alone, on the landing of the red steps (after hide(): nothing of the farm is there). `head` = how far she turns it → false: her file never came */
    lone(x, y, z, yaw, size, head) { if (!turn) return false; const k = put(P.cow, x, y, z, 0, yaw, 0, size); if (k >= 0) { turn.array[k] = head; turn.needsUpdate = true; } P.cow.done(); return true; },
    alone() { if (turn && !F.on && P.cow.m.visible) P.cow.done(); },
    hide() { if (!F.on) return; F.on = false; F.cut = 1e9; for (const m of loose) m.visible = false; for (const q of [P, K]) for (const k in q) { q[k].n = q[k].near = 0; q[k].m.visible = false; if (q[k].e) q[k].e.visible = false; } },
    warm() { for (const q of [P, K]) for (const k in q) { put(q[k], k === 'stalk' || k === 'wall' ? 0.1 : 0, -40, -20); q[k].done(); } for (const m of loose) m.visible = true; },
    reset() { fur.n = 0; F.cut = 1e9; for (let i = 0; i < BN; i++) bits[i * 12 + 10] = 0; F.on = true; this.hide(); },
  };
}
