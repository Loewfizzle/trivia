// THE ALIEN RUNNER — NEW YORK (R8 — docs/alienrun.md "NEW YORK"): out of the barn into a wide avenue at night, over an empty cross street into a narrow, tall one, into the warm haze of Times Square (still
// blocks). All of it a VIEW, placed by the METER from New York's start (below 0 = still in the barn), whatever the stage says: nothing switches in front of him. Every color: colors.js#CITIES.
// What stands where (the lots of the wrecking balls, the cross street) is read from the run's own track. Nothing beside the road stands nearer than 3.9 m to its middle. The hit boxes are tuning.js#KINDS.
import * as THREE from 'three';
import { M, LANE, NY, TS, BEAM, KINDS, SEEN, J, D } from './tuning.js';
import { SEG, TRIP_LEN } from './course.js';
import { CITIES, WHITE } from './colors.js';
import { hx, v3, own, CEL, U, celMat, edgeMat, many, still, over, light } from './look.js';
import { forge, box, tube, ball, ring, lathe, hash } from './forge.js';
import { BARN } from './farm.js';

const H = Math.PI / 2, LM = LANE / 1000, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), smooth = x => { const u = clamp(x); return u * u * (3 - 2 * u); }, mix = (a, b, k) => a + (b - a) * k;
const glsl = h => `vec3(${hx(h).map(v => v.toFixed(4)).join(', ')})`;
const LEN = SEG[NY].len / M, END = (SEG[BEAM].to - SEG[NY].from) / M, OUT = 20, INSIDE = OUT - BARN.len + 9;   // (meters into New York: its length, all of it with Times Square + the beam, the barn's back door; from INSIDE on the camera stands under the barn's roof)
/** the walls: how far from the middle, in the avenue, the street, Times Square; the end of the haze */
export const WALL = Object.freeze({ avenue: 7.5, street: 5.2, ts: 5.6 }), SIGHT = 156, GAP_PT = 37, PIVOT = 14;
const LOT = 5, CROSS = 24, BEFORE = 4;   // (an empty lot reaches this far to both sides of its ball; the cross street, its end before the second half's first row)

// ---------------------------------------------------------------- THE SKY: haze, a few stars, the tower at the end of the street: the only big light in it. In points of the screen, over the whole picture or through the barn's door
const skyF = L => `uniform vec4 uSky; uniform vec4 uTw; uniform vec3 uHaze; uniform float uPx;
float h21(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float bar(float v, float w) { return 1.0 - smoothstep(w - 0.45, w + 0.45, abs(v)); } float under(float y, float top) { return 1.0 - smoothstep(top - 0.45, top + 0.45, y); }
void main() { // uSky = (the screen's height, the horizon, its middle, how much the far roofs moved) · uTw = (how tall, how wide, how much of it is there, how much of the picture is haze)
  vec2 P = vec2(gl_FragCoord.x / uPx, uSky.x - gl_FragCoord.y / uPx); float y = uSky.y - P.y, up = clamp(y / uSky.y, 0.0, 1.0), x = P.x - uSky.z, g = 0.0; vec3 c = mix(uHaze, ${glsl(L.top)}, smoothstep(0.02, 0.95, up));
  { vec2 k = P / 31.0, i = floor(k), f = k - i - 0.5; float h = h21(i); vec2 o = (vec2(h21(i + 7.1), h21(i + 3.7)) - 0.5) * 0.6; float r = 0.5 + 0.7 * h21(i + 1.3); c += ${glsl(L.star)} * step(h, 0.16) * (1.0 - smoothstep(r - 0.4, r + 0.4, length(f - o) * 31.0)) * smoothstep(0.35, 0.7, up) * 0.55; }
  // (far roofs: one flat row in the haze)
  { float q = (x + uSky.w) / 17.0, i = floor(q), h = h21(vec2(i, 5.0)), top = 9.0 + 26.0 * h * h + 9.0 * step(0.5, h21(vec2(i, 9.0))) * step(abs(q - i - 0.5), 0.26); c = mix(c, mix(uHaze, ${glsl(L.far)}, 0.25 + 0.5 * smoothstep(0.0, 26.0, y)), under(y, top)); }
  // THE TOWER: three shoulders, five fins, a crown of light, a short needle
  vec2 t = vec2(x / uTw.y, y / uTw.x); float a = abs(t.x), w1 = step(t.y, 76.0) * 32.0, w = max(w1, max(step(t.y, 101.0) * 25.0, step(t.y, 120.0) * 17.5)), in1 = max(under(t.y, 76.0) * bar(t.x, 32.0), max(under(t.y, 101.0) * bar(t.x, 25.0), under(t.y, 120.0) * bar(t.x, 17.5)));
  float cr = max(under(t.y, 127.5) * bar(t.x, 12.5), max(under(t.y, 133.0) * bar(t.x, 8.5), under(t.y, 137.0) * bar(t.x, 4.5))) * (1.0 - in1), nd = under(t.y, 150.0) * bar(t.x, 0.75) * smoothstep(135.0, 137.0, t.y);
  float hd = length(vec2(t.x, (t.y - 126.0) * 0.85)) / 62.0, hl = max(0.0, 1.0 - hd); c += ${glsl(L.halo)} * hl * hl * 0.62 * uTw.z * (1.0 - in1);
  vec3 b = ${glsl(L.tower)}; float fin = 0.0; for (int i = -2; i < 3; i++) { float fx = float(i) * 10.0; fin = max(fin, bar(t.x - fx, 1.5) * step(abs(fx) + 2.0, w)); } b = mix(b, ${glsl(L.towerLit)}, max(fin * 0.85, smoothstep(w - 6.5, w - 5.5, t.x))); b = mix(b, ${glsl(L.near)}, (smoothstep(w - 3.4, w - 2.4, -t.x)) * 0.7);
  { vec2 k = vec2(t.x / 3.333 + 0.5, t.y / 5.2), i = floor(k), f = k - i - 0.5; float on = step(0.80, h21(i + 40.0)) * step(0.34, h21(vec2(i.y, 3.0))) * (1.0 - smoothstep(0.16, 0.34, abs(f.x))) * (1.0 - smoothstep(0.16, 0.32, abs(f.y))) * (1.0 - fin) * step(a + 2.5, w); b = mix(b, ${glsl(L.win)}, on * 0.72); g += on * 0.08 * in1; }
  float sh = smoothstep(2.6, 0.6, min(min(abs(t.y - 74.5), abs(t.y - 99.5)), abs(t.y - 118.5))); b = mix(b, ${glsl(L.towerLit)}, sh * 0.75);
  b = mix(uHaze, b, smoothstep(2.0, 62.0, t.y) * 0.92 + 0.03); c = mix(c, b, in1 * uTw.z);
  vec3 k2 = ${glsl(L.crown)} * (0.80 + 0.20 * step(0.5, fract(t.x / 4.2 + 0.25))); c = mix(c, k2, cr * uTw.z); c = mix(c, ${glsl(L.crown)}, nd * uTw.z); g = (g + cr * 0.62 + nd * 0.5) * uTw.z; gl_FragColor = vec4(mix(c, uHaze, uTw.w), g * (1.0 - uTw.w)); }`;

// ---------------------------------------------------------------- THE GROUND: one sheet, painted by its place along the way: wet asphalt, the lanes, the curb, the sidewalk; where the barn's planks end, its dust
const groundF = L => `${CEL} varying vec3 vW; varying float vD; uniform vec4 uG;
float h2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
void main() { // uG = (the meter he stands at, the cross street from + to, how wide the sidewalk is)
  float s = uG.x - vW.z, x = vW.x, ax = abs(x), near = 1.0 - smoothstep(14.0, 42.0, vD), rw = fwidth(ax) + 0.004, sw = fwidth(s) + 0.004; vec2 p = vec2(x, s); if (s < ${OUT.toFixed(1)} - 0.75 * vn(vec2(x * 2.1, 7.0)) * step(ax, 4.0)) discard;
  float n = vn(p * vec2(0.55, 0.13) + 3.0) * 0.68 + vn(p * vec2(1.6, 0.5) + 17.0) * 0.32, w = fwidth(n) + 0.008; vec3 r = ${glsl(L.road)} * (0.95 + 0.09 * vn(p * vec2(1.1, 0.4) + 40.0)); r = mix(r, ${glsl(L.wet)}, smoothstep(-w, w, n - 0.56)); r = mix(r, ${glsl(L.wet)} * 1.16, smoothstep(-w, w, n - 0.66) * 0.7);
  { vec2 k = p * vec2(2.6, 1.7), i = floor(k), f = k - i - 0.5; f += (vec2(h2(i + 4.0), h2(i + 6.0)) - 0.5) * 0.6; float d = length(f * vec2(0.65, 1.0)), z = 0.03 + 0.06 * h2(i + 5.0), dw = fwidth(d) + 0.004; r *= 1.0 + (h2(i) > 0.5 ? 0.16 : -0.14) * (1.0 - smoothstep(z - dw, z + dw, d)) * step(0.55, h2(i + 11.0)) * near; }   // (small round stones)
  // (the lanes: short dashes between them, long ones outside)
  { float q = abs(ax - ${(LM * 0.5).toFixed(3)}), on = (1.0 - smoothstep(0.05 - rw, 0.05 + rw, q)) * (1.0 - smoothstep(1.05 - sw, 1.05 + sw, abs(fract(s / 5.0) * 5.0 - 2.5))); q = abs(ax - ${(LM * 1.5).toFixed(3)}); on = max(on, (1.0 - smoothstep(0.035 - rw, 0.035 + rw, q)) * (1.0 - smoothstep(4.3 - sw, 4.3 + sw, abs(fract(s / 10.0) * 10.0 - 5.0)))); r = mix(r, ${glsl(L.dash)}, on * (0.72 + 0.28 * smoothstep(0.35, 0.6, vn(p * vec2(5.0, 2.0)))) * smoothstep(${(OUT + 3).toFixed(1)}, ${(OUT + 6).toFixed(1)}, s)); }
  // the sidewalk: slabs, a pale curb; none where the other street crosses
  float walk = smoothstep(3.34 - rw, 3.34 + rw, ax), gap = step(uG.y, s) * step(s, uG.z); vec3 c = ${glsl(L.walk)} * (0.95 + 0.1 * h2(floor(vec2(ax * 0.62, s * 0.5))));
  { vec2 k = vec2(ax * 0.62, s * 0.5), f = abs(fract(k) - 0.5), fw = fwidth(k) + 0.004; c = mix(c, ${glsl(L.joint)}, max(smoothstep(0.485 - fw.x, 0.49, f.x), smoothstep(0.485 - fw.y, 0.49, f.y)) * 0.7 * near); } c = mix(c, ${glsl(L.lot)}, smoothstep(uG.w, uG.w + 0.5, ax));
  float cb = smoothstep(3.10 - rw, 3.10 + rw, ax) * (1.0 - walk); c = mix(r, c, walk); c = mix(c, ${glsl(L.curb)}, cb); c = mix(c, ${glsl(L.joint)}, (1.0 - smoothstep(0.0, 0.07 + rw, abs(ax - 3.06))) * 0.8); c = mix(c, r, gap);
  { float e = s - ${OUT.toFixed(1)}, q = vn(p * vec2(2.6, 1.5)) * 0.7 + vn(p * vec2(7.0, 5.0)) * 0.3, dw = fwidth(q) + 0.01; c = mix(c, ${glsl(L.dust)}, smoothstep(-dw, dw, q - 0.12 - e * 0.21) * (1.0 - smoothstep(2.5, 4.6, e)) * 0.72); }
  gl_FragColor = vec4(arFog(c, vD), 0.0); }`;

// ---------------------------------------------------------------- THE WALLS: five shapes of one meter each (x away from the road, z back), drawn to their size. The shader knows the meters: windows in clusters, whole dark floors between,
// another width + height in every house; far away a cluster is one soft fleck. Far houses keep away from the middle, so the sky over the street is never narrower than GAP_PT to each side
const WALL_V = `attribute vec4 aC; attribute vec4 aS; uniform float uPt; uniform vec3 uEye; varying vec3 vL; varying vec3 vN; varying vec3 vZ; varying vec4 vS; varying float vT; varying float vD;
void main() { mat4 M = modelMatrix * instanceMatrix; vec4 w = M * vec4(position, 1.0); vZ = vec3(length(M[0].xyz), length(M[1].xyz), length(M[2].xyz)); vL = position * vZ; vN = normalize(mat3(M) * (normal / (vZ * vZ))); vS = aS; vT = aC.r; float d = uEye.z - w.z, side = sign(M[3].x); w.x += side * max(0.0, ${GAP_PT.toFixed(1)} * uPt * d - abs(M[3].x)); vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; }`;
const wallF = L => `${CEL} varying vec3 vL; varying vec3 vN; varying vec3 vZ; varying vec4 vS; varying float vT; varying float vD;
float h2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
void main() { // vS = (the house's own number, its color: 0 blue, 1 plum, 2 brick, 3 a block of Times Square, how many of its windows are lit, 0)
  float side = step(0.5, abs(vN.x)), u = mix(abs(vL.x), abs(vL.z), side), len = mix(vZ.x, vZ.z, side), v = vL.y, up = step(0.5, vN.y); vec3 c0 = vS.y < 0.5 ? ${glsl(L.near)} : vS.y < 1.5 ? ${glsl(L.plum)} : vS.y < 2.5 ? ${glsl(L.brick)} : ${glsl(L.block)};
  vec3 c = mix(c0, mix(${glsl(L.mid)}, c0, 0.22), smoothstep(20.0, 55.0, vD)); c = mix(c, ${glsl(L.far)}, smoothstep(52.0, 105.0, vD) * (1.0 - 0.6 * step(2.5, vS.y)));
  c *= mix(1.10, vN.x > 0.0 ? 1.16 : 0.86, side); c *= 1.0 + 0.5 * up; c *= vT; c *= 0.94 + 0.12 * h2(vec2(vS.x, 2.0));
  float fh = 3.0 + 0.9 * h2(vec2(vS.x, 11.0)), cw = 1.25 + 0.75 * h2(vec2(vS.x, 12.0)); vec2 g = vec2(u / cw, (v - 4.6) / fh), i = floor(g), f = g - i, fw = vec2(fwidth(g.x), fwidth(g.y)) + 0.003;
  // (stone: a ledge over the ground floor, a fine one every few floors, upright piers: only where he can see them)
  { float fine = 1.0 - smoothstep(26.0, 60.0, vD), l = abs(v - 4.3), lw = fwidth(v) + 0.01; c *= 1.0 + 0.28 * (1.0 - smoothstep(0.16, 0.16 + lw, l)) * (1.0 - up); c *= 1.0 - 0.16 * fine * (1.0 - smoothstep(0.06, 0.07 + fw.y, f.y)) * step(0.0, g.y); c *= 1.0 - 0.10 * fine * (1.0 - smoothstep(0.05, 0.06 + fw.x, abs(fract(u / (cw * 3.0)) - 0.5))); c *= mix(0.74, 1.0, smoothstep(0.0, 3.2, v)); }
  // (near him: the dark windows too, hardly lighter than the wall; on the ground floor wide dark doors)
  float wall = smoothstep(0.35, 0.6, u) * smoothstep(0.35, 0.6, len - u) * (1.0 - up), close1 = 1.0 - smoothstep(24.0, 52.0, vD);
  { float pn = (1.0 - smoothstep(0.30, 0.30 + fw.x, abs(f.x - 0.5))) * (1.0 - smoothstep(0.25, 0.25 + fw.y, abs(f.y - 0.52))), rim = (1.0 - smoothstep(0.36, 0.36 + fw.x, abs(f.x - 0.5))) * (1.0 - smoothstep(0.045, 0.045 + fw.y, abs(f.y - 0.22))), ok = step(0.0, i.y) * step(v, vZ.y * 0.985 - 0.9) * wall * close1 * step(vT, 1.01) * step(vS.y, 2.5); c = mix(c, c * 0.62 + vec3(0.0, 0.004, 0.022), pn * ok * 0.85); c = mix(c, c * 1.34, rim * ok * 0.7);
    float dg = u / (2.6 + 1.4 * h2(vec2(vS.x, 21.0))), di = floor(dg), df = abs(dg - di - 0.5), dw = fwidth(dg) + 0.004, door = (1.0 - smoothstep(0.34, 0.34 + dw, df)) * (1.0 - smoothstep(2.9, 2.94, v)) * step(0.3, h2(vec2(di, vS.x))) * wall * (1.0 - smoothstep(30.0, 64.0, vD)); c = mix(c, c * 0.58 + vec3(0.0, 0.003, 0.018), door); c = mix(c, c * 1.5, door * (1.0 - smoothstep(0.03, 0.05 + fwidth(v), abs(v - 2.5)))); }
  // the windows: runs of 2 to 7 on a floor, many floors dark
  float off = floor(h2(vec2(vS.x, i.y + 30.0)) * 9.0), q = g.x + off, b = floor(q / 9.0), k = q - b * 9.0, h = h2(vec2(b + vS.x * 3.0, i.y + 7.0)), st = floor(h * 3.0), n = 2.0 + floor(fract(h * 23.7) * 5.99), on = step(0.36, h2(vec2(i.y, vS.x))) * step(h2(vec2(vS.x + b, i.y * 3.0 + 1.0)), vS.z);
  on *= step(0.0, i.y) * step(v, vZ.y * 0.985 - 0.9) * smoothstep(0.35, 0.6, u) * smoothstep(0.35, 0.6, len - u) * (1.0 - up) * step(vT, 1.01);
  float run = smoothstep(st - fw.x, st + fw.x, k) * (1.0 - smoothstep(st + n - fw.x, st + n + fw.x, k)), one = h2(vec2(i.x + vS.x * 7.0, i.y)), pane = (1.0 - smoothstep(0.32, 0.32 + fw.x, abs(f.x - 0.5))) * (1.0 - smoothstep(0.27, 0.27 + fw.y, abs(f.y - 0.52))) * step(0.13, one), soft = smoothstep(0.20, 0.55, max(fw.x, fw.y));
  float lit = on * mix(run * pane, run * 0.42 * (1.0 - smoothstep(0.22, 0.42 + fw.y, abs(f.y - 0.52))), soft); vec3 glow = mix(${glsl(L.win)}, ${glsl(L.win2)}, step(0.86, h2(vec2(b + 3.0, i.y + vS.x)))); glow *= 0.78 + 0.22 * fract(one * 7.0); c = mix(c, glow, lit * (0.92 - 0.25 * smoothstep(60.0, 120.0, vD)));
  float fog = smoothstep(uFog.x, uFog.y, vD), low = 0.5 * smoothstep(30.0, 95.0, vD) * (1.0 - smoothstep(0.0, 13.0, v)); fog = max(fog, low); gl_FragColor = vec4(mix(c, uFogC, fog), lit * 0.2 * (1.0 - fog)); }`;
const B = (x0, x1, y0, y1, z0, z1, tone = 1) => [box(x1 - x0, y1 - y0, z1 - z0, 0), 0xffffff, { at: [(x0 + x1) / 2, (y0 + y1) / 2, -(z0 + z1) / 2], k: tone }];
/** flat with a cornice · one setback · two · a corner tower · a low block */
const SHAPES = [
  [B(0, 1, 0, 0.955, 0, 1), B(-0.03, 1, 0.955, 1, -0.02, 1, 1.35)],
  [B(0, 1, 0, 0.64, 0, 1), B(-0.02, 1, 0.64, 0.66, -0.01, 1, 1.35), B(0.17, 1, 0.66, 0.975, 0.11, 0.89), B(0.155, 1, 0.975, 1, 0.1, 0.9, 1.35)],
  [B(0, 1, 0, 0.5, 0, 1), B(-0.02, 1, 0.5, 0.515, -0.01, 1, 1.35), B(0.13, 1, 0.515, 0.76, 0.09, 0.91), B(0.12, 1, 0.76, 0.775, 0.08, 0.92, 1.35), B(0.27, 1, 0.775, 0.98, 0.2, 0.8), B(0.26, 1, 0.98, 1, 0.19, 0.81, 1.35)],
  [B(0, 1, 0, 0.78, 0, 1), B(-0.02, 1, 0.78, 0.8, -0.01, 1, 1.35), B(0, 0.46, 0.8, 0.925, 0, 0.52), B(-0.02, 0.48, 0.925, 0.945, -0.01, 0.53, 1.35), B(0.09, 0.37, 0.945, 0.985, 0.1, 0.42), B(0.16, 0.3, 0.985, 1.03, 0.19, 0.33, 1.2)],
  [B(0, 1, 0, 0.93, 0, 1), B(-0.025, 1, 0.93, 1, -0.02, 1, 1.25), B(0.3, 0.7, 1, 1.16, 0.25, 0.6, 1.05)]];
/** forge writes colors; these want a tone (it may be over 1) */
function wallGeo(parts) { const g = forge(parts), c = g.attributes.aC, k = g.attributes.aK; for (let i = 0; i < c.count; i++) c.setXYZW(i, k.getX(i), 0, 0, 0); g.deleteAttribute('aK'); return g; }

// ---------------------------------------------------------------- BESIDE THE ROAD
const lamp = L => [[tube(0.055, 0.09, 5.3, 8), L.post, { at: [0, 2.65, 0] }], [tube(0.13, 0.17, 0.5, 8), L.post, { at: [0, 0.25, 0] }], [tube(0.04, 0.04, 0.5, 6), L.post, { at: [0, 5.4, 0] }], [tube(0.17, 0.10, 0.10, 8), L.post, { at: [0, 5.5, 0] }], [tube(0.16, 0.115, 0.46, 8), L.lamp, { at: [0, 5.78, 0], glow: 0.8 }], [tube(0.02, 0.22, 0.2, 8), L.post, { at: [0, 6.11, 0] }]];
function tree(L, seed) { // (bare: a trunk, forks, twigs; no wider than 1.5 m to a side)
  const out = [], limb = (x, y, z, l, a, b, r, deep) => { const dx = Math.sin(a) * Math.cos(b), dy = Math.cos(a), dz = Math.sin(a) * Math.sin(b); const g = new THREE.CylinderGeometry(r * 0.55, r, l, deep > 1 ? 3 : 5, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz))); out.push([g, L.tree, { at: [x + dx * l / 2, y + dy * l / 2, z + dz * l / 2] }]); if (deep > 2) return; const X = x + dx * l, Y = y + dy * l, Z = z + dz * l, n = deep ? 2 : 4; for (let i = 0; i < n; i++) { const h = hash(seed * 77 + deep * 31 + i * 7 + Math.round(X * 90)); limb(X, Y, Z, l * (deep ? 0.68 : 0.62), clamp(a * 0.6 + 0.38 + h * 0.3, 0, 0.95), b + i * (deep ? 2.6 : 1.57) + h, r * 0.6, deep + 1); } };
  limb(0, 0, 0, 1.9, 0.03, 0, 0.11, 0); return out; }
const tank = L => [...[-0.8, 0.8].flatMap(x => [-0.8, 0.8].map(z => [box(0.12, 1.5, 0.12, 0), L.tank, { at: [x, 0.75, z] }])), [box(2.1, 0.14, 2.1, 0), L.tank, { at: [0, 1.5, 0] }], [tube(1.1, 1.15, 2.3, 12), L.tankLit, { at: [0, 2.7, 0] }], ...[2.0, 2.7, 3.4].map(y => [tube(1.17, 1.17, 0.09, 12, true), L.tank, { at: [0, y, 0] }]), [tube(0.02, 1.3, 0.95, 12), L.tank, { at: [0, 4.3, 0] }]];
/** one floor of a fire escape on the right wall (its rail toward the road, its stair): the left ones are turned round */
const escape = L => [[box(0.84, 0.07, 3.2, 0), L.escape, { at: [-0.42, 0, 0] }], [box(0.05, 0.05, 3.2, 0), L.escapeLit, { at: [-0.84, 0.95, 0] }], [box(0.05, 0.05, 3.2, 0), L.escape, { at: [-0.84, 0.5, 0] }], ...[-1.55, -0.8, 0, 0.8, 1.55].map(z => [box(0.045, 0.95, 0.045, 0), L.escape, { at: [-0.84, 0.48, z] }]), [box(0.46, 0.09, 3.3, 0), L.escape, { at: [-0.4, -1.62, 0], turn: [1.19, 0, 0] }], [box(0.05, 0.05, 3.3, 0), L.escapeLit, { at: [-0.64, -1.3, 0.1], turn: [1.19, 0, 0] }]];
/** the crane: a lattice mast, 1 m of its arm (drawn to its length along −x), its foot at 0 */
function mast(L) { const out = [], W = 0.5, S = 1.75, n = 9, T = n * S; for (const x of [-1, 1]) for (const z of [-1, 1]) out.push([box(0.13, T, 0.13, 0), z > 0 ? L.craneLit : L.crane, { at: [x * W, T / 2, z * W] }]); for (let i = 0; i < n; i++) { const y = i * S, a = Math.atan2(S, 2 * W), l = Math.hypot(S, 2 * W), e = i % 2 ? 1 : -1; out.push([box(2 * W, 0.07, 0.07, 0), L.crane, { at: [0, y + S, W] }], [box(l, 0.07, 0.07, 0), L.craneLit, { at: [0, y + S / 2, W], turn: [0, 0, e * a] }]); for (const x of [-W, W]) out.push([box(0.07, 0.07, l, 0), L.crane, { at: [x, y + S / 2, 0], turn: [e * a, 0, 0] }]); } out.push([box(1.5, 0.5, 1.5, 0.05), L.crane, { at: [0, 0.25, 0] }], [box(1.25, 1.15, 1.2, 0.06), L.crane, { at: [0.1, PIVOT - 0.9, 0.75] }], [box(0.95, 0.5, 0.04, 0), L.craneLit, { at: [0.1, PIVOT - 0.75, 1.37] }], [box(1.2, 0.9, 1.1, 0.05), L.crane, { at: [1.1, PIVOT + 0.3, 0] }], [tube(0.05, 0.09, 1.5, 6), L.crane, { at: [0, T + 0.6, 0] }]); return out; }
const arm = L => [[box(1, 0.13, 0.13, 0), L.craneLit, { at: [-0.5, 0.8, 0] }], ...[-0.38, 0.38].map(z => [box(1, 0.12, 0.12, 0), L.crane, { at: [-0.5, 0, z] }]), ...Array.from({ length: 8 }, (_, i) => [box(0.012, 0.9, 0.07, 0), i & 1 ? L.craneLit : L.crane, { at: [-(i + 0.5) / 8, 0.4, 0.36] , turn: [-0.42, 0, 0] }])];
const link = L => { const g = new THREE.TorusGeometry(0.17, 0.062, 5, 9); g.scale(0.86, 1.5, 1); return [[g, L.link]]; };

// ---------------------------------------------------------------- THE PROPS made in code (their near face at z = 0)
const BAR_Y = 1.05, CRATE_Y = 1.24;
const stripeOf = (x, w, h, lean) => { const s = new THREE.Shape([[x - w / 2 - lean, -h / 2], [x + w / 2 - lean, -h / 2], [x + w / 2 + lean, h / 2], [x - w / 2 + lean, h / 2]].map(q => new THREE.Vector2(...q))), g = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false }); return g; };
/** a road barrier: two A-frames, the red plank with its dark stripes; the white top plank is drawn apart (as thick as it has to be) */
const barricade = L => [...[-0.68, 0.68].flatMap(x => [[box(0.1, 1.06, 0.07, 0.01), L.leg, { at: [x, 0.52, -0.02], turn: [-0.15, 0, 0] }], [box(0.1, 1.06, 0.07, 0.01), L.leg, { at: [x, 0.52, -0.30], turn: [0.15, 0, 0] }]]), [box(1.72, 0.36, 0.07, 0.015), L.barricade, { at: [0, 0.48, 0.0] }], ...[-0.62, -0.21, 0.20, 0.61].map(x => [stripeOf(x, 0.17, 0.35, 0.11), L.stripe, { at: [0, 0.48, 0.034] }])];
const plank = L => [[box(0.84, 0.17, 0.07, 0.015), L.barricade], ...[-0.2, 0.2].map(x => [stripeOf(x, 0.14, 0.165, 0.06), L.stripe, { at: [0, 0, 0.034] }])];
/** the ball about its own middle: steel, a dark seam round it, one thin light rim down its right side */
const BR = 0.95, wrecker = L => { const arc = new THREE.TorusGeometry(BR * 0.955, 0.034, 5, 16, 1.35); arc.rotateZ(-0.98); return [[ball(BR, 26, 18), L.ball], [lathe([[BR - 0.02, -0.11], [BR + 0.022, -0.1], [BR + 0.022, 0.1], [BR - 0.02, 0.11]], 26), L.ballS], [arc, L.ballRim, { at: [0, 0, 0.3] }], [tube(0.2, 0.3, 0.24, 10), L.ballS, { at: [0, BR + 0.04, 0] }]]; };
const drone = L => [[box(1.07, 0.78, 0.78, 0.03), L.crate, { at: [0, CRATE_Y + 0.41, -0.42] }], [box(0.15, 0.785, 0.80, 0), L.strap, { at: [0, CRATE_Y + 0.415, -0.42] }], [box(0.62, 0.22, 0.66, 0.06), L.drone, { at: [0, 2.20, -0.42] }], [box(0.3, 0.08, 0.02, 0), L.blade, { at: [0, 2.2, -0.085] }], ...[-1, 1].map(s => [box(1.55, 0.075, 0.09, 0), L.drone, { at: [0, 2.28, -0.42], turn: [0, s * 0.72, 0] }]), ...[-1, 1].flatMap(x => [-1, 1].map(z => [tube(0.07, 0.08, 0.16, 7), L.drone, { at: [x * 0.56, 2.33, -0.42 + z * 0.49] }]))];

export function createCity(scene, models, { look = 'night' } = {}) {
  const L = CITIES[look], HAZE = hx(L.haze), WARM = hx(L.warm), P = {}, K = {}, loose = [], FC = { value: v3(L.haze) }, FR = { value: new THREE.Vector2(72, 150) }, mine = m => { if (m && m.uniforms) { m.uniforms.uFogC = FC; m.uniforms.uFog = FR; } return m; }, F = { on: false, tier: 2, s: 0, sink: 0, full: false };
  const mesh = (geo, mat, order) => { const m = still(new THREE.Mesh(geo, mine(mat))); m.visible = false; m.renderOrder = order; scene.add(m); loose.push(m); return m; };
  // ---- the sky: over everything, or a piece as big as the barn's back door, seen through it from outside
  const door = new THREE.PlaneGeometry(2, 2), sky = mesh(door, new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, vertexShader: 'uniform vec3 uDoor; void main() { if (uDoor.x > 0.5) gl_Position = vec4(position.xy, 0.99999, 1.0); else gl_Position = projectionMatrix * viewMatrix * vec4(position.x * 4.0, uDoor.y + (position.y * 0.5 + 0.5) * 6.45, uDoor.z, 1.0); }', fragmentShader: skyF(L), uniforms: { uSky: { value: new THREE.Vector4() }, uTw: { value: new THREE.Vector4(1, 1, 1, 0) }, uHaze: { value: v3(L.haze) }, uPx: U.uPx, uDoor: { value: new THREE.Vector3() } } }), -7.6), SK = sky.material.uniforms;
  const sheet = new THREE.PlaneGeometry(1, 1); sheet.rotateX(-H); sheet.translate(0, 0, -0.5); sheet.scale(300, 1, 200); sheet.translate(0, 0, 30);
  const ground = mesh(sheet, new THREE.ShaderMaterial({ vertexShader: 'varying vec3 vW; varying float vD; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; }', fragmentShader: groundF(L), uniforms: own({ uG: { value: new THREE.Vector4() } }) }), -7.4), G = ground.material.uniforms.uG.value;
  // ---- the walls
  const wallM = new THREE.ShaderMaterial({ vertexShader: WALL_V, fragmentShader: wallF(L), uniforms: own() }); mine(wallM); const W = SHAPES.map(s => { const g = wallGeo(s), a = new THREE.InstancedBufferAttribute(new Float32Array(44 * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aS', a); const k = many(scene, g, wallM, 44); k.own = a; return k; });
  // ---- beside the road
  const cel = celMat(), add = (id, geo, n, m = cel, e = null) => { K[id] = many(scene, geo, mine(m), n, e); return K[id]; };
  add('lamp', forge(lamp(L)), 16); add('tree', forge(tree(L, 3)), 16); add('tank', forge(tank(L)), 14); add('escape', forge(escape(L)), 90); add('mast', forge(mast(L)), 6); add('arm', forge(arm(L)), 6); add('link', forge(link(L)), 150, celMat({ shade: [L.link, L.linkS] }));
  const flat = new THREE.PlaneGeometry(1, 1); flat.rotateX(-H); flat.translate(0, 0, 0.5); const FLAT_V = 'varying vec2 vQ; varying vec3 vW; varying float vD; varying float vA; void main() { vQ = vec2(position.x * 2.0, position.z); vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = w.xyz; vA = length(instanceMatrix[1].xyz); vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; }';
  // (a lamp's light on the wet stone beside the road: a soft pool at its foot, a broken streak toward him; nothing of it in a lane)
  const NOISE = 'float h1(float n) { return fract(sin(n * 127.1) * 43758.5); } float br(float s) { float i = floor(s), f = s - i; return mix(h1(i), h1(i + 1.0), f * f * (3.0 - 2.0 * f)); }';
  add('pool', flat, 16, light(new THREE.ShaderMaterial({ vertexShader: FLAT_V, uniforms: own({ uS: { value: 0 } }), fragmentShader: `${CEL} ${NOISE} uniform float uS; varying vec2 vQ; varying vec3 vW; varying float vD; void main() { float s = uS - vW.z, p = max(0.0, 1.0 - length(vec2(vQ.x * 1.1, (vQ.y - 0.24) * 4.4))), t = (1.0 - smoothstep(0.05, 0.30, abs(vQ.x + 0.12 + 0.05 * sin(s * 2.1)))) * smoothstep(0.42, 0.6, br(s * 1.7)) * smoothstep(0.16, 0.30, vQ.y) * (1.0 - smoothstep(0.45, 1.0, vQ.y)); float a = (p * p * 0.26 + t * 0.22) * smoothstep(2.98, 3.3, abs(vW.x)); gl_FragColor = vec4(${glsl(L.lamp)} * a * (1.0 - smoothstep(uFog.x, uFog.y, vD)), 0.0); }` }))).m.renderOrder = -1.5;
  // (a car's headlights: two soft cones in its own lane + their two broken streaks; feathered to nothing on every side)
  add('cone', flat, 30, light(new THREE.ShaderMaterial({ vertexShader: FLAT_V, uniforms: own({ uS: { value: 0 } }), fragmentShader: `${CEL} ${NOISE} uniform float uS; varying vec2 vQ; varying vec3 vW; varying float vD; varying float vA; void main() { float y = vQ.y, e = max(0.0, 1.0 - vQ.x * vQ.x), wide = 0.16 + 0.42 * y, q = max(0.0, 1.0 - pow(min(abs(abs(vQ.x) - 0.56) / wide, 1.0), 2.0)), s = uS - vW.z; float a = q * q * smoothstep(0.0, 0.10, y) * (1.0 - smoothstep(0.12, 1.0, y)) * e * 0.52, t = (1.0 - smoothstep(0.03, 0.15, abs(abs(vQ.x) - 0.60 + 0.03 * sin(s * 3.0)))) * smoothstep(0.45, 0.62, br(s * 2.3 + 9.0)) * (1.0 - smoothstep(0.1, 0.75, y)) * smoothstep(0.0, 0.05, y) * 0.24; gl_FragColor = vec4(${glsl(L.headlight)} * (a + t) * vA * (1.0 - smoothstep(uFog.x, uFog.y, vD)), 0.0); }` }))).m.renderOrder = -1;
  add('steam', new THREE.PlaneGeometry(2, 2), 40, over(new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vQ; varying float vY; varying float vD; void main() { vQ = uv * 2.0 - 1.0; vec4 w = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); vY = w.y; vec4 v = viewMatrix * w; v.xy += position.xy * vec2(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz)); vD = -v.z; gl_Position = projectionMatrix * v; }', uniforms: own(), fragmentShader: `${CEL} varying vec2 vQ; varying float vY; varying float vD; void main() { float d = length(vQ), a = max(0.0, 1.0 - d * d); gl_FragColor = vec4(mix(${glsl(L.steam)}, uFogC, smoothstep(40.0, 120.0, vD)), a * a * 0.34 * smoothstep(0.1, 0.9, vY) * (1.0 - smoothstep(1.7, 3.5, vY)) * smoothstep(8.0, 15.0, vD)); }` }))).m.renderOrder = 2;
  add('rotor', (() => { const g = new THREE.PlaneGeometry(2, 2); g.rotateX(-H); return g; })(), 56, over(new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'varying vec2 vQ; varying float vD; varying float vI; void main() { vQ = uv * 2.0 - 1.0; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vI = instanceMatrix[3].x * 9.0; vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; }', uniforms: own(), fragmentShader: `${CEL} varying vec2 vQ; varying float vD; varying float vI; void main() { float d = length(vQ), w = fwidth(d) + 0.02, a = mod(atan(vQ.y, vQ.x) + uT * 23.0 + vI, 3.14159), b = 1.0 - smoothstep(0.0, 1.5, a), r = smoothstep(0.80 - w, 0.84, d); gl_FragColor = vec4(arFog(mix(${glsl(L.rotor)}, ${glsl(L.blade)}, max(r * 0.55, b * 0.30)), vD), (0.42 + 0.3 * b + 0.25 * r) * (1.0 - smoothstep(1.0 - w, 1.0, d))); }` }))).m.renderOrder = 3;
  // ---- the props: a thing + its dark line
  const ed = mine(edgeMat()), prop = (id, geo, n, m, e = ed) => { P[id] = many(scene, geo, mine(m), n, e); return P[id]; }, lamps = g => { const c = g.attributes.aC, k = hx(L.headlight); for (let i = 0; i < c.count; i++) if (Math.abs(c.getX(i) - k[0]) + Math.abs(c.getY(i) - k[1]) + Math.abs(c.getZ(i) - k[2]) < 0.02) c.setW(i, 0.7); return g; };
  if (models && models.taxi) prop('taxi', lamps(models.taxi), 26, celMat({ shade: [L.taxi, L.taxiS] })); if (models && models.bus) prop('bus', lamps(models.bus), 8, celMat({ shade: [L.bus, L.busS] }));
  prop('barricade', forge(barricade(L)), 30, celMat({ shade: [L.barricade, L.barricadeS] })); prop('plank', forge(plank(L)), 16, P.barricade.m.material); prop('ball', forge(wrecker(L)), 8, celMat({ shade: [L.ball, L.ballS] })); prop('drone', forge(drone(L)), 14, celMat({ shade: [L.crate, L.crateS] }));
  prop('white', box(1, 1, 1, 0), 60, new THREE.ShaderMaterial({ uniforms: own(), vertexShader: 'varying float vD; varying float vU; void main() { vU = normal.y; vec4 v = viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); vD = -v.z; gl_Position = projectionMatrix * v; }', fragmentShader: `${CEL} varying float vD; varying float vU; void main() { gl_FragColor = vec4(arFog(${glsl(WHITE)} * (1.0 - 0.1 * step(0.5, vU)), vD), 0.0); }` }));   // (THE WHITE: the barricade's top plank, the lowest strip of the crate)

  const E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3(), MX = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0), Q2 = new THREE.Quaternion(), Q3 = new THREE.Quaternion().setFromAxisAngle(UP, H);
  function put(k, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) { if (!k || k.n >= k.max) return -1; MX.compose(V1.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), V2.set(sx, sy, sz)); MX.toArray(k.a, k.n * 16); if (k.e && z > -58 && k.near === k.n) k.near++; return k.n++; }

  // ---------------------------------------------------------------- THE PLAN: what stands where in this run, read from its track once
  const PL = { course: null, c0: 0, c1: 0, walls: [], things: [], lots: [] };
  function plan(course) {
    if (PL.course === course) return PL; PL.course = course; const at = d => (d % TRIP_LEN - SEG[NY].from) / M, lots = PL.lots = [], walls = PL.walls = [], things = PL.things = []; let first = -1;
    for (const r of course.rows || []) if (r.s === NY && String(r.piece)[1] === '1') { first = at(r.d); break; }
    PL.c1 = (first < 0 ? LEN * 0.478 : first) - BEFORE; PL.c0 = PL.c1 - CROSS;
    for (const o of course.obs || []) if (KINDS[o.k].id === 'ball') { const m = at(o.d); if (m > 0 && m < END) lots.push({ side: o.x0 === o.x ? 1 : Math.sign(o.x0 - o.x), from: m - LOT + 0.6, to: m + LOT + 0.6, m }); }
    const clear = (side, m, room = 0) => (m < PL.c0 - room || m > PL.c1 + room) && !lots.some(l => l.side === side && m > l.from - room && m < l.to + room);
    for (const side of [-1, 1]) {
      const no = [[PL.c0, PL.c1], ...lots.filter(l => l.side === side).map(l => [l.from, l.to])].sort((a, b) => a[0] - b[0]), h = (i, q) => hash(i * 61 + (side > 0 ? 7 : 0) + q * 17 + 9001); let m = OUT + 0.4, i = 0, corner = false, was = -1;
      while (m < END + 150 && i < 400) {
        const hole = no.find(n => m >= n[0] - 0.01 && m < n[1]); if (hole) { m = hole[1]; continue; } const ts = m >= LEN, street = m >= PL.c1, lim = Math.min(...no.filter(n => n[0] > m).map(n => n[0]), ts ? 1e9 : LEN); let len = (street ? 8 : 9) + h(i, 1) * (street ? 6.5 : 7.5); if (lim - m - len < 5) len = Math.min(lim - m, 17); i++;
        if (len < 0.8) { m += len; continue; } let shape = Math.floor(h(i, 2) * 5); if (shape === was) shape = (shape + 1 + Math.floor(h(i, 3) * 3)) % 5; if (street && shape === 4) shape = 1; if (street && !corner) { shape = 3; corner = true; } was = shape;
        const near = ts ? WALL.ts : street ? WALL.street : WALL.avenue, tall = ts ? 9 + h(i, 4) * 18 : street ? 30 + h(i, 4) * 25 : shape === 4 ? 14 + h(i, 4) * 5 : 16 + h(i, 4) * 14, col = ts ? 3 : street ? (h(i, 5) < 0.42 ? 1 : h(i, 5) < 0.78 ? 2 : 0) : h(i, 5) < 0.12 ? 1 : 0;
        walls.push({ m, len, side, x: near + (ts ? 0 : h(i, 6) * 0.35), h: tall, deep: 9 + h(i, 7) * 7, shape: ts ? 0 : shape, id: i * 2 + (side > 0 ? 1 : 0) + 3, col, lit: ts ? 0 : 0.95 * smooth((LEN - m) / 60) });
        if (!street && !ts && h(i, 8) < 0.7) walls.push({ m: m + 1, len: len * 0.8, side, x: 21 + h(i, 9) * 6, h: 24 + h(i, 10) * 20, deep: 12, shape: Math.floor(h(i, 11) * 3), id: i * 2 + 900, col: 0, lit: 0.8 });
        if (!street && !ts && (shape === 0 || shape === 4) && tall < 27 && h(i, 12) < 0.75) things.push({ k: 'tank', m: m + len * (0.35 + 0.3 * h(i, 13)), x: side * (near + 3.2), y: tall, r: h(i, 14) * 3 });
        if (street && !ts && len > 6.5 && h(i, 15) < 0.42) things.push({ k: 'escape', m: m + len * (0.4 + 0.2 * h(i, 16)), x: side * (near + 0.35), side, n: 3 + Math.floor(h(i, 17) * 4) });
        m += len;
      }
      for (let j = 0; j < 90; j++) { const a = OUT + 7 + j * 23 + (side > 0 ? 11.5 : 0) + h(j, 21) * 2; if (a > LEN + 20) break; const street = a > PL.c0; if (clear(side, a, 2.2)) things.push({ k: 'lamp', m: a, x: side * (street ? 4.25 : 4.45) }); const b = a + 11 + h(j, 22) * 3; if (b < PL.c0 - 3) { things.push({ k: 'tree', m: b, x: side * 5.75, r: h(j, 23) * 6.28, q: 0.92 + 0.2 * h(j, 24) }); } if (h(j, 25) < 0.5 && clear(side, b + 3, 3) && b + 3 < LEN) things.push({ k: 'steam', m: b + 3, x: side * 4.9, r: h(j, 26) * 9 }); }
    }
    walls.sort((a, b) => a.m - b.m); things.sort((a, b) => a.m - b.m); return PL;
  }

  // ---- the pieces of a broken barricade: six planks, one of them white
  const BN = 12, bits = new Float32Array(BN * 11); let bn = 0;
  return {
    F, P, K, W, sky, ground, FOGC: [0, 0, 0], FOGR: [72, 150], plan, has: id => !!P[id], tier(t) { F.tier = t; }, OUT, INSIDE,
    /** the meter of New York a place lies at (`at` = 1/60 mm into the trip): below 0 = still in the farm */
    where: at => (at - SEG[NY].from) / M,
    /** THE PICTURE round the road. s = the meter he stands at · sink = how far below him it all lies · side = where the camera stands beside the middle */
    draw(course, s, sink, t, w, h, hor, side) {
      F.on = true; F.s = s; F.sink = sink; const p = plan(course), full = s > INSIDE, warm = smooth((s + 45 - (LEN - 60)) / 75), grow = smooth(s / LEN); F.full = full;
      for (let i = 0; i < 3; i++) this.FOGC[i] = mix(HAZE[i], WARM[i], warm); SK.uHaze.value.set(this.FOGC[0], this.FOGC[1], this.FOGC[2]); FC.value.copy(SK.uHaze.value); SK.uSky.value.set(h, hor, w / 2 - side * 2.2, side * 4); const fit = Math.min(1.12, hor / 281); SK.uTw.value.set(mix(1, 1.3, grow) * fit, mix(1, 1.05, grow) * fit, 1 - smooth((s - LEN - 35) / 25), 0); SK.uDoor.value.set(full ? 1 : 0, -sink, s - OUT);
      sky.visible = true; sky.renderOrder = full ? -9 : -7.6; ground.visible = true;   // (over everything: behind the barn's floor too; through the door: over the farm's sky)
      ground.position.y = 0.005 - sink; G.set(s, p.c0, p.c1, s > p.c1 - 30 ? WALL.street : WALL.avenue);
      K.pool.m.material.uniforms.uS.value = K.cone.m.material.uniforms.uS.value = s % 997;
      for (const q of p.walls) { const z = s - q.m; if (z < -SIGHT) break; if (z - q.len > 14) continue; if (!full && q.x > 12) continue; const k = W[q.shape]; if (k.n >= k.max) continue; const tall = full ? q.h : Math.min(q.h, 5.3 + (8.3 - z) * 0.042), a = k.own.array, o = k.n * 4; a[o] = q.id; a[o + 1] = q.col; a[o + 2] = q.lit; a[o + 3] = 0; if (q.side > 0) put(k, q.x, -sink, z, 0, 0, 0, q.deep, tall, q.len); else put(k, -q.x, -sink, z - q.len, 0, Math.PI, 0, q.deep, tall, q.len); }   // (from outside the barn the houses behind it stay under its roof)
      for (const q of p.things) { const z = s - q.m; if (z < -150) break; if (z > 12) continue;
        if (q.k === 'lamp') { put(K.lamp, q.x, -sink, z); if (z > -75) put(K.pool, q.x * 0.945, 0.02 - sink, z - 2, 0, 0, 0, 2.3, 1, 8.5); }
        else if (q.k === 'tree') put(K.tree, q.x, -sink, z, 0, q.r, 0, q.q);
        else if (q.k === 'tank') { if (full) put(K.tank, q.x, q.y - sink, z, 0, q.r, 0, 1); }
        else if (q.k === 'escape') { for (let i = 0; i < q.n; i++) put(K.escape, q.x, 5.4 + i * 3.3 - sink, z, 0, q.side > 0 ? 0 : Math.PI, 0); }
        else if (F.tier > 0 && z > -95) for (let i = 0; i < 5; i++) { const u = (t * 0.27 + i * 0.2 + q.r) % 1, r = 0.28 + 0.5 * u; put(K.steam, q.x + Math.sign(q.x) * (0.25 * u + 0.1 * Math.sin(t * 1.3 + i * 2 + q.r)), u * 3.5 - sink, z, 0, 0, 0, r, r * 1.15, 1); } }
    },
    /** one prop. dist = 1/60 mm to him · hx1 = where he is · O, i = the track's things (a car's light ends before the next one in its lane) · down = the ground's depth · fx = the sparks */
    prop(o, i, id, x, y, z, dist, t, hx1, O, side, fx, dt) {
      const sink = F.sink;
      if (id === 'taxi' || id === 'bus') {
        const off = o.hit ? Math.max(0, z + 1.4) : 0, e = Math.sign(x - hx1 || x || 1), slide = side < 1000 ? clamp((o.x0 - o.x) / 9000, -0.3, 0.3) * Math.sin(Math.PI * side / 1000) : 0, yaw = slide + e * Math.min(0.42, off * 0.12); x += e * off * 0.9;
        put(P[id], x, y + (id === 'taxi' ? 0.012 * Math.sin(t * 17 + i) : 0) - sink, z, 0, yaw, 0);   // (one he ran into swerves off: it never drives over the camera)
        if (z > -120 && z < 1 && !o.hit) { let room = id === 'bus' ? 8.5 : 7.5; for (let j = i - 1; j >= 0 && j > i - 9; j--) { const q = O[j]; if (Math.abs(q.x - o.x) < q.hw + 700 && q.d < o.d) { const r = KINDS[q.k].rule, g = -z - (q.d - (o.d - dist)) / M - 0.5; if (g > 0 && (r === J || r === D || q.d > o.d - dist)) room = Math.min(room, g); } } if (Math.abs(hx1 - x) < 1.1) room = Math.min(room, -z - 2.2); const a = smooth((room - 1.6) / 3); if (a > 0.01) put(K.cone, x, 0.03 - sink, z + 0.05, 0, 0, 0, 1.72, a, room); }   // (its own lane only; it fades before what stands there, before him too)
      } else if (id === 'barricade') { const T = clamp(4 * U.uPt.value * (Math.min(-z, o.v * SEEN / 1000) + 8.3), 0.17, 0.38); put(P.barricade, x, -sink, z - 0.02); put(P.white, x, BAR_Y - T / 2 - sink, z + 0.01, 0, 0, 0, 1.76, T, 0.09); }
      else if (id === 'drone') {
        const T = clamp(4 * U.uPt.value * (Math.min(-z, o.v * SEEN / 1000) + 8.3), 0.17, 0.38), away = Math.max(0, z + 0.9), sw = Math.sin(t * 2.3 + i * 1.7), tilt = 0.035 * Math.sin(t * 3.1 + i) + away * 0.10 * Math.sin(t * 21), e = i % 2 ? 1 : -1; x += sw * 0.035 + e * away * away * 0.10; y = 0.03 * Math.sin(t * 5 + i) + away * 0.34 - sink;
        if (put(P.drone, x, y, z, away * 0.05, 0, tilt) < 0) return; const c = Math.cos(tilt), s = Math.sin(tilt); put(P.white, x - s * (CRATE_Y + T / 2), y + c * (CRATE_Y + T / 2), z - 0.415, away * 0.05, 0, tilt, 1.1, T, 0.83);
        for (const a of [-1, 1]) for (const b of [-1, 1]) put(K.rotor, x + c * a * 0.56 - s * 2.43, y + s * a * 0.56 + c * 2.43, z - 0.42 + b * 0.49, 0, 0, tilt, 0.38);
      } else if (id === 'ball') {
        const from = o.x0 === o.x ? 1 : Math.sign(o.x0 - o.x), u = 1 - side / 1000, cz = z - 0.7, px = o.x / 1000 + from * (o.x0 === o.x ? 0 : Math.abs(o.x0 - o.x) / 2000), top = y + BR * 2 + 0.04 - sink, mx = from * ((o.d % TRIP_LEN - SEG[NY].from) / M > LEN ? 6.6 : 6.25);
        put(P.ball, x, y + BR - sink, cz, 0.12 * Math.sin(t * 1.3 + i), 0, -from * u * 0.30);
        if (side > 0 && side < 1000 && y < 0.05 && z > -60 && dt > 0 && fx.rnd() < dt * 34) fx.sparks(2, x + from * 0.3, 0.06 - sink, cz + 0.5, from * 0.7, 0.3, 0.42);
        // (the chain: from the arm down to it, leaning as it swings; the arm reaches out of the lot)
        V3.set(x - px, top - (PIVOT - sink - 0.25), 0); const l = V3.length(), n = Math.min(40, Math.round(l / 0.44)); Q2.setFromUnitVectors(UP, V3.normalize()); const k = K.link; for (let j = 0; j < n && k.n < k.max; j++) { const q = (j + 0.5) / n * l; Q.copy(Q2); if (j & 1) Q.multiply(Q3); MX.compose(V1.set(px + V3.x * q, PIVOT - sink - 0.25 + V3.y * q, cz), Q, V2.set(1, 1, 1)); MX.toArray(k.a, k.n * 16); k.n++; }
        const dx = mx - px, dz = 3.9, a = Math.atan2(dz, Math.abs(dx)), r = Math.hypot(dx, dz) * 1.12; put(K.mast, mx, -sink, cz - dz, 0, from > 0 ? 0 : Math.PI, 0); put(K.arm, mx, PIVOT - sink, cz - dz, 0, from > 0 ? a : Math.PI - a, 0, r, 1, 1);
      }
    },
    /** he ran into a barricade: six planks */
    smash(x, z, dx, rnd) { for (let i = 0; i < 6; i++) { const o = (bn++ % BN) * 11; bits[o] = x + (i % 2 ? 0.42 : -0.42); bits[o + 1] = i < 2 ? 0.92 : i < 4 ? 0.5 : 0.25; bits[o + 2] = z - 0.1; bits[o + 3] = (i % 2 ? 1.5 : -1.5) + dx * 1.6 + (rnd() - 0.5) * 2.4; bits[o + 4] = 1.7 + rnd() * 2.3; bits[o + 5] = -3 - rnd() * 4.5; bits[o + 6] = (rnd() - 0.5) * 0.6; bits[o + 7] = (rnd() - 0.5) * 15; bits[o + 8] = 0; bits[o + 9] = 1.1; bits[o + 10] = i < 2 ? 1 : 0; } },
    /** one frame of what flies + the counts of everything */
    done(dt, v) {
      for (let i = 0; i < BN; i++) { const o = i * 11; if (bits[o + 9] <= 0) continue; bits[o + 9] -= dt; bits[o] += bits[o + 3] * dt; bits[o + 1] += bits[o + 4] * dt; bits[o + 2] += (bits[o + 5] + v) * dt; bits[o + 4] -= 15 * dt; bits[o + 6] += bits[o + 7] * dt; bits[o + 8] += bits[o + 7] * 0.6 * dt; if (bits[o + 1] < 0.08 && bits[o + 4] < 0) { bits[o + 1] = 0.08; bits[o + 4] *= -0.35; bits[o + 3] *= 0.6; bits[o + 5] *= 0.4; bits[o + 7] *= 0.5; } if (bits[o + 2] < 6) { const q = Math.min(1, bits[o + 9] * 5); if (bits[o + 10]) put(P.white, bits[o], bits[o + 1], bits[o + 2], 0, bits[o + 8] * 0.5, bits[o + 6], 0.84 * q, 0.17 * q, 0.08 * q); else put(P.plank, bits[o], bits[o + 1], bits[o + 2], 0, bits[o + 8] * 0.5, bits[o + 6], q); } }
      for (const k in P) P[k].done(); for (const k in K) K[k].done(); for (const k of W) { if (k.n) k.own.needsUpdate = true; k.done(); }
    },
    hide() { if (!F.on) return; F.on = false; for (const m of loose) m.visible = false; for (const q of [P, K, W]) for (const k in q) { q[k].n = q[k].near = 0; q[k].m.visible = false; if (q[k].e) q[k].e.visible = false; } },
    warm() { for (const q of [P, K, W]) for (const k in q) { put(q[k], 0, -40, -20); q[k].done(); } for (const m of loose) m.visible = true; },
    reset() { for (let i = 0; i < BN; i++) bits[i * 11 + 9] = 0; F.on = true; this.hide(); },
  };
}
