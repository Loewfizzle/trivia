// THE ALIEN RUNNER — THE MOON (R3 — docs/alienrun.md "THE MOON"): the sky with the Earth in it, the silver ground with its dark road, the scenery beside it (first the wild moon with
// its glowing purple crystals, then the moon base). All of it a VIEW: placed by the meter, the same every time; nothing stands nearer than 4.6 m to the road's middle.
import * as THREE from 'three';
import { v3, own, CEL, U, celMat, many, still, light, over } from './look.js';
import { forge, box, tube, ball, ring, boulder, crystal, lathe, hash } from './forge.js';

/** THE STARS + THE EARTH, one copy for the moon's sky and the flight's (flight.js): the globe hands over at the end of the moon without a jump.
 *  arEarth: P = points of the screen, E = its middle + radius, L = where its sun stands, M = (maps there, turn, drift), Z = (how fine the maps are read, 1 = the thin air line of the flight,
 *  nothing is lit below this height of the screen, 1 = town lights). Three reads of the maps. Returns how much of the pixel is globe. */
export const SKY_LIB = `uniform sampler2D uDay; uniform sampler2D uCl; uniform sampler2D uN;
float h21(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float stars(vec2 p, float s, float many) { vec2 c = floor(p / s), f = fract(p / s) - 0.5; float h = h21(c); if (h > many) return 0.0; vec2 o = (vec2(h21(c + 7.1), h21(c + 3.7)) - 0.5) * 0.6; float r = (0.45 + 1.15 * pow(h21(c + 1.3), 3.0)); return (1.0 - smoothstep(r - 0.4, r + 0.4, length(f - o) * s)) * (0.35 + 0.65 * h21(c + 9.9)); }
vec3 rx(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z); }
vec3 rz(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x - s * p.y, s * p.x + c * p.y, p.z); }
float arEarth(inout vec3 c, inout float g, vec2 P, vec3 E, vec3 L, vec3 M, vec4 Z) {
  vec2 q = (P - E.xy) / E.z; q.y = -q.y; float d = length(q); if (d >= 1.5) return 0.0;
  float side = dot(q / max(d, 1e-3), normalize(L.xy)), px = 1.0 / E.z, low = 1.0 - smoothstep(Z.z - 70.0, Z.z, P.y), off = (d - 1.0) * E.z;
  float halo = exp(-max(0.0, d - 1.0) * mix(11.0, max(11.0, E.z / 13.0), Z.y)) * smoothstep(-0.75, 0.6, side); c = mix(c, vec3(0.345, 0.722, 1.0), halo * 0.62 * step(1.0 - px, d));
  float in1 = 1.0 - smoothstep(1.0 - px * 0.8, 1.0 + px * 0.4, d);
  if (in1 > 0.0) {
    vec3 n = vec3(q, sqrt(max(0.0, 1.0 - d * d))); vec3 p = rx(rz(n, 0.32), -0.5); float lon = atan(p.x, p.z), lat = asin(clamp(p.y, -1.0, 1.0));
    vec2 uv = vec2(lon / 6.2831853 + 0.5 + M.y, 0.5 + lat / 3.14159265); vec3 sea = vec3(0.10, 0.44, 0.93), e = sea; float land = -1.0, town = 0.0;
    if (M.x > 0.5) { vec3 m = textureLod(uDay, uv, Z.x).rgb; float lum = dot(m, vec3(0.33)), w = 0.02; land = m.r * 1.15 - m.b;
      e = mix(sea, vec3(0.16, 0.56, 0.97), smoothstep(0.24, 0.30, m.b) * step(land, 0.0)); vec3 k = mix(vec3(0.20, 0.72, 0.33), vec3(0.62, 0.83, 0.36), smoothstep(0.33, 0.37, lum)); k = mix(k, vec3(0.94, 0.98, 1.0), smoothstep(0.76, 0.8, lum)); e = mix(e, k, smoothstep(-w, w, land - 0.012)); }
    float day = dot(n, L), w1 = 0.012; float s1 = smoothstep(-w1, w1, day - 0.02) * low, s2 = smoothstep(-w1, w1, day - 0.52); vec3 night = mix(vec3(0.035, 0.07, 0.20), e * vec3(0.10, 0.16, 0.34) + vec3(0.02, 0.04, 0.12), 0.7);
    if (Z.y > 0.0) { float lw = fwidth(land), on = smoothstep(-lw, lw, land - 0.012), line = M.x * (1.0 - smoothstep(1.6, 2.8, abs(land - 0.012) / max(lw, 1e-4))) * (1.0 - smoothstep(0.02, 0.05, lw)); night = mix(night, mix(mix(vec3(0.039, 0.078, 0.212), vec3(0.102, 0.173, 0.361), on), vec3(0.204, 0.314, 0.549), line), Z.y); }   // (sea, land, the coast a line of 1.5 points)
    if (Z.w > 0.0) { vec2 k = uv * vec2(76.0, 38.0), i = floor(k); float h = h21(i + 3.0); if (h < 0.80) { // (a town: twenty to forty points wide, its lamps two or three points each, thinner to its edge)
      vec2 o = k - i - 0.5 - 0.3 * (vec2(h21(i + 1.7), h21(i + 5.1)) - 0.5); float R = (0.27 + 0.17 * h21(i + 8.0)) * (0.8 + 0.2 * sin(atan(o.y, o.x) * 3.0 + h * 40.0)), q = length(o) / R; vec2 m = o * 13.0, j = floor(m); float n = h21(j + i * 7.0); if (q < 1.15 && n > 0.22 + 0.6 * q) { float l = length(m - j - 0.3 - 0.4 * vec2(h21(j + 2.3 + i), h21(j + 6.1 + i))) * E.z * 0.0827 / 13.0 / (1.15 + 0.4 * n);
        town = ((1.0 - smoothstep(0.75, 1.15, l)) + 0.35 * exp(-l * l * 0.35)) * smoothstep(0.0, 0.02, land) * Z.w; night = mix(night, vec3(1.0, 0.914, 0.627), min(1.0, town)); } } }
    if (M.x > 0.5) { float cl = textureLod(uCl, uv + vec2(M.z, 0.0), Z.x + 1.0).r * 0.6 + textureLod(uCl, uv + vec2(M.z, 0.0), Z.x + 2.3).r * 0.4, cw = 0.03; float a = smoothstep(-cw, cw, cl - 0.42), a2 = smoothstep(-cw, cw, cl - 0.34); e = mix(e, e * vec3(0.72, 0.8, 0.9), a2 * (1.0 - a) * 0.6); e = mix(e, vec3(0.97, 0.99, 1.0), a); }
    vec3 lit = mix(e * vec3(0.55, 0.62, 0.80), e, s2); vec3 b = mix(night, lit, s1); float rim = smoothstep(0.7, 1.0, d) * smoothstep(-0.05, 0.4, dot(n, L)) * (1.0 - Z.y); b = mix(b, vec3(0.345, 0.722, 1.0), 0.5 * rim); b = mix(b, vec3(0.62, 0.86, 1.0), smoothstep(0.945, 0.955, d) * smoothstep(-0.1, 0.35, dot(n, L)) * 0.8 * (1.0 - Z.y));
    c = mix(c, b, in1); g = in1 * (s1 * 0.1 + town * 0.3); }
  if (Z.y > 0.0) { float a = smoothstep(-4.6, -3.6, off) * (1.0 - smoothstep(-0.4, 0.6, off)) * smoothstep(-0.6, 0.35, side) * low * Z.y; c = mix(c, vec3(0.373, 0.769, 1.0), a); g = max(g, a * 0.35); }
  return in1; }`;
const SKY_F = `uniform vec4 uSky; uniform vec3 uTop; uniform vec3 uLow; uniform vec4 uE; uniform vec3 uMaps; uniform float uT; varying vec2 vP; ${SKY_LIB}
void main() { // vP: points of the screen, from its upper left corner
  float up = clamp(1.0 - vP.y / uSky.y, 0.0, 1.0); vec3 c = mix(uLow, uTop, smoothstep(0.0, 0.85, up)); float g = 0.0;
  if (uSky.z > 0.0) c = mix(c, vec3(0.169, 0.192, 0.376), 0.85 * exp(-max(0.0, uSky.y - vP.y) / 9.0) * uSky.z);   // (a thin haze where the ground ends: no ruler line)
  if (uSky.z > 0.0 && vP.y < uSky.y + 4.0) { float s = max(stars(vP, 23.0, 0.42), stars(vP + 71.0, 41.0, 0.5)); c += vec3(0.86, 0.92, 1.0) * s * uSky.z * smoothstep(0.0, 0.25, up); }
  if (uE.w > 0.0) arEarth(c, g, vP, uE.xyz, normalize(vec3(0.62, 0.52, 0.5)), uMaps, vec4(2.0, 0.0, 1e5, 0.0));
  gl_FragColor = vec4(c, g); }`;
/** a full picture behind everything, in points of the screen */
export const SKY_V = 'uniform vec4 uSky; varying vec2 vP; uniform float uW; void main() { vP = vec2((position.x + 1.0) * 0.5 * uW, (1.0 - position.y) * 0.5 * uSky.x); gl_Position = vec4(position.xy, 0.99999, 1.0); }';

/** where the light comes from, along the ground (x to the right, z to the camera): the same direction as look.js#uSun. The craters and every shadow on the ground take it from here */
export const LIGHT = [0.918, 0.396];
const GROUND_F = `${CEL} varying vec3 vW; varying float vD; uniform vec4 uG; uniform vec3 uDeep;
float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); } float h2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
const vec3 HI = vec3(0.447, 0.486, 0.624), MID = vec3(0.361, 0.392, 0.518), LO = vec3(0.110, 0.129, 0.282); const vec2 SUN = vec2(LIGHT_X, -LIGHT_Z);
// a crater: (how dark, how light)
vec2 crater(vec2 at, vec2 off, float cell, float many, float r0, float r1, float clear) { vec2 p = at + off; vec2 i = floor(p / cell), f = p - (i + 0.5) * cell; float h = h2(i + 17.0); if (h > many) return vec2(0.0); float r = mix(r0, r1, h2(i + 5.0)); vec2 o = (vec2(h2(i + 1.0), h2(i + 2.0)) - 0.5) * (cell - 2.4 * r); float cx = (i.x + 0.5) * cell + o.x - off.x; if (abs(cx) - r * 1.2 < clear) return vec2(0.0);
  vec2 v = (f - o) / r; float d = length(v), w = min(fwidth(d) + 0.01, 0.5), in1 = 1.0 - smoothstep(1.0 - w, 1.0 + w, d); float sh = in1 * smoothstep(-w, w, length(v + SUN * 0.42) - 0.96), li = in1 * smoothstep(-w, w, length(v - SUN * 0.3) - 1.02);
  float rim = (1.0 - in1) * (1.0 - smoothstep(1.17 - w, 1.17 + w, d + 0.1 * dot(v, SUN) / max(d, 0.1))); return vec2(max(sh, in1 * 0.34), max(li, rim)); }
void main() { float s = uG.x - vW.z, x = vW.x, ax = abs(x), far = 1.0 - smoothstep(34.0, 95.0, vD), base = smoothstep(-6.0, 6.0, s - uG.y); vec2 p = vec2(x, s);
  // beside the road: silver, big soft patches with hard edges, craters
  float n = vn(p * 0.16) * 0.65 + vn(p * 0.45 + 9.0) * 0.35, w = fwidth(n) + 0.012; vec3 c = mix(MID, HI, smoothstep(-w, w, n - 0.47)); c = mix(c, MID * 0.86, (1.0 - smoothstep(0.30 - w, 0.30 + w, n)));
  vec2 k = crater(p, vec2(0.0), 11.0, 0.62, 1.5, 3.6, 3.7); if (max(k.x, k.y) < 0.01) k = crater(p, vec2(40.0, 13.0), 4.3, 0.5, 0.28, 0.85, 3.5) * far; c = mix(c, LO, k.x * 0.9); c = mix(c, vec3(0.66, 0.70, 0.82), k.y * 0.8);
  // the road: one dark band, three worn wheel tracks in it (wavy in the wild, straight at the base)
  float wob = (vn(vec2(s * 0.22, 3.0)) - 0.5) * 0.34 * (1.0 - base), edge = 3.02 + (vn(vec2(s * 0.7, sign(x) * 9.0)) - 0.5) * 0.3 * (1.0 - base), rw = fwidth(ax) + 0.004, road = 1.0 - smoothstep(edge - rw, edge + rw, ax);
  vec3 r = vec3(0.290, 0.325, 0.447); { float m = vn(p * vec2(0.9, 0.5)); r *= 0.965 + 0.05 * step(0.52, m); float lx = x - wob * 0.35, lane = clamp(floor(lx / 1.9 + 0.5), -1.0, 1.0), q = abs(lx - lane * 1.9), tw = fwidth(q) + 0.004; float rut = smoothstep(0.20 - tw, 0.20 + tw, q) * (1.0 - smoothstep(0.54 - tw, 0.54 + tw, q));
    float bar = fract(s / 0.62 + q * 0.75), bw = fwidth(s / 0.62) + 0.02, tr = smoothstep(0.0, bw, bar) * (1.0 - smoothstep(0.58, 0.58 + bw, bar)), near = 1.0 - smoothstep(16.0, 42.0, vD); r = mix(r, vec3(0.322, 0.361, 0.490), rut); r = mix(r, vec3(0.345, 0.386, 0.518), rut * tr * near * 0.6); r = mix(r, vec3(0.278, 0.312, 0.431), rut * (1.0 - tr) * near * 0.4); }   // (R6: calm: what he has to read stands on it)
  // its rim: a pale lip where the ground begins, a dark line under it
  { float e = ax - edge; r = mix(r, vec3(0.20, 0.23, 0.35), 1.0 - smoothstep(0.0, 0.16 + rw, abs(e + 0.08))); c = mix(c, vec3(0.596, 0.643, 0.769), 1.0 - smoothstep(0.1, 0.16 + rw, abs(e - 0.1))); }
  { // the base: pale plates with seams along the road
    float pl = base * smoothstep(3.3, 3.3 + rw, ax) * (1.0 - smoothstep(4.5, 4.5 + rw, ax)); float sw = fwidth(s) + 0.004, seam = 1.0 - smoothstep(0.03, 0.05 + sw, abs(fract(s / 3.0) - 0.5) * 3.0); vec3 t = mix(vec3(0.43, 0.48, 0.63), vec3(0.22, 0.26, 0.42), max(seam, 1.0 - smoothstep(0.04, 0.07 + rw, abs(ax - 4.42)))); c = mix(c, t, pl); }
  c = mix(c, r, road); gl_FragColor = vec4(arFog(mix(c, uDeep, uG.z), vD), 0.0); }`;

const PALE = 0xaebddd, SHELL = 0x95a6cf, TRIM = 0x6c7fb0, WARM = 0xffe9a8, NAVY = 0x25305a, PANEL = 0x3f4f82;

export function createMoon(scene, files) {
  // ---- the sky: one picture behind everything (every stage's: the others show it plain)
  const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true; const maps = files.day && files.clouds ? 1 : 0;
  const sky = still(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: SKY_V, fragmentShader: SKY_F, depthWrite: false, depthTest: false,
    uniforms: { uSky: { value: new THREE.Vector4(844, 281, 1, 0) }, uW: { value: 390 }, uTop: { value: v3(0x050716) }, uLow: { value: v3(0x18204a) }, uE: { value: new THREE.Vector4(300, 150, 60, 1) }, uDay: { value: files.day || blank }, uCl: { value: files.clouds || blank }, uN: { value: blank }, uMaps: { value: new THREE.Vector3(maps, 0, 0) }, uT: U.uT } }))); sky.renderOrder = -10; scene.add(sky); const K = sky.material.uniforms;
  // ---- the ground: one big sheet, painted by its place along the way
  const sheet = new THREE.PlaneGeometry(1, 1); sheet.rotateX(-Math.PI / 2); sheet.translate(0, 0, -0.5); sheet.scale(300, 1, 330); sheet.translate(0, 0, 30);
  const ground = still(new THREE.Mesh(sheet, new THREE.ShaderMaterial({ vertexShader: 'varying vec3 vW; varying float vD; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; }', fragmentShader: GROUND_F.replace('LIGHT_X', LIGHT[0].toFixed(3)).replace('LIGHT_Z', LIGHT[1].toFixed(3)), uniforms: own({ uG: { value: new THREE.Vector4() }, uDeep: { value: v3(0x050716) } }) }))); scene.add(ground); const G = ground.material.uniforms.uG.value;

  // ---- the scenery: one draw a kind
  const cel = celMat(), ROCKC = 0x9aa5c2;
  const rocks = [1, 2].map(s => many(scene, forge([[boulder(s, 0.34), ROCKC, { tone: 0.12 }]]), cel, 60)), hills = many(scene, forge([[boulder(5, 0.2, 2), 0x8691b2, { tone: 0.05 }]]), cel, 30);
  const cl = [[0, 0, 0, 1, 0, 0], [0.42, 0, 0.1, 0.66, 0.1, -0.42], [-0.4, 0, 0.08, 0.74, 0.12, 0.44], [0.12, 0, 0.42, 0.52, 0.55, -0.1], [-0.14, 0, -0.4, 0.6, -0.5, 0.12], [0.66, 0, -0.26, 0.38, -0.3, -0.7], [-0.68, 0, -0.2, 0.42, -0.2, 0.72]];
  const crystals = many(scene, forge([...cl.map(([x, y, z, h, a, b], i) => [crystal(0.17 + h * 0.13, h * 2.1), [0x8b5cff, 0x7a48f5, 0x9a70ff][i % 3], { at: [x, y, z], turn: [a, i, b], tip: [0xd9c8ff, h * 3.4], glow: 0.42, tone: 0.42 }]), [boulder(9, 0.4), 0x55608c, { size: [1.0, 0.3, 0.8], tone: 0.15 }]]), cel, 40);
  // the base: a round house with a tunnel, a long house, a mast, a row of sun panels, pipes
  const round = [[lathe([[2.62, 0], [2.6, 0.5], [2.5, 0.62], [2.5, 1.0]], 22), TRIM], [lathe([[2.42, 0.95], [2.36, 1.5], [2.12, 2.15], [1.7, 2.7], [1.1, 3.1], [0.5, 3.28], [0, 3.32]], 22), PALE], [tube(0.5, 0.62, 0.34, 14), TRIM, { at: [0, 3.4, 0] }], [tube(0.06, 0.06, 1.3, 6), TRIM, { at: [0, 4.1, 0] }], [ball(0.13, 8, 6), 0xff4a5a, { at: [0, 4.8, 0], glow: 2 }], [ring(2.44, 0.09, 22, 3), SHELL, { at: [0, 1.02, 0], turn: [Math.PI / 2, 0, 0] }]];
  const face = (x, y, z, r, yaw, pitch = 0) => { const o = { at: [x, y, z], turn: [Math.PI / 2 - pitch, 0, 0] }, a = Math.sin(yaw), b = Math.cos(yaw), p = [x * b + z * a, y, -x * a + z * b]; const q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...o.turn)))), t = [q.x, q.y, q.z], out = [a, b]; return [[tube(r * 1.32, r * 1.32, 0.16, 9), TRIM, { at: p, turn: t }], [new THREE.CircleGeometry(r, 12).rotateX(-Math.PI / 2).translate(0, 0.11, 0), WARM, { at: [p[0] + out[0] * 0.02, p[1], p[2] + out[1] * 0.02], turn: t, glow: 0.5 }]]; };
  for (let i = 0; i < 9; i++) round.push(...face(0, 1.62, 2.32, 0.34, i * Math.PI * 2 / 9, 0.18));
  const domes = many(scene, forge(round), cel, 10);
  const long = [[new THREE.CylinderGeometry(1.35, 1.35, 7, 18, 1, false, 0, Math.PI * 2), PALE, { at: [0, 1.4, 0], turn: [Math.PI / 2, 0, 0] }], ...[-3.4, -1.15, 1.15, 3.4].map(z => [ring(1.38, 0.12, 16, 3), TRIM, { at: [0, 1.4, z] }]), [box(2.2, 0.5, 6.6, 0.08), NAVY, { at: [0, 0.22, 0] }], [box(0.9, 0.5, 1.4, 0.1), SHELL, { at: [0, 2.85, 0.4] }]];
  for (const s of [-1, 1]) for (const z of [-2.3, 0, 2.3]) { const f = face(0, 1.65, 1.3, 0.36, s * Math.PI / 2, 0.2); f.forEach(p => { p[2].at[2] += z; }); long.push(...f); } { const f = face(0, 1.5, 3.5, 0.5, 0); long.push(...f); }
  const houses = many(scene, forge(long), cel, 10);
  const mast = [[box(1.3, 0.3, 1.3, 0.06), TRIM, { at: [0, 0.15, 0] }], ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => [tube(0.05, 0.07, 7.4, 6), PALE, { at: [x * 0.24, 3.9, z * 0.24], turn: [z * -0.045, 0, x * 0.045] }]), ...[1.2, 2.4, 3.6, 4.8, 6.0].map((y, i) => [box(0.86 - i * 0.11, 0.07, 0.86 - i * 0.11, 0.01), SHELL, { at: [0, y, 0] }]), [tube(0.55, 0.12, 0.3, 16), PALE, { at: [0.3, 5.4, 0.4], turn: [1.2, 0, -0.4] }], [ball(0.2, 10, 8), 0xff4a5a, { at: [0, 7.75, 0], glow: 2 }]], masts = many(scene, forge(mast), cel, 12);
  const sun = [[tube(0.09, 0.12, 1.3, 8), TRIM, { at: [0, 0.65, 0] }], [box(3.0, 0.1, 1.7, 0.02), SHELL, { at: [0, 1.5, 0], turn: [0.62, 0, 0] }], ...[-0.98, 0, 0.98].flatMap(x => [-0.4, 0.4].map(z => [box(0.86, 0.04, 0.72, 0.01), PANEL, { at: [x, 1.5 + 0.07 - z * 0.58, z * 0.81 + 0.045], turn: [0.62, 0, 0] }]))], suns = many(scene, forge(sun), cel, 16);
  const pipe = [[tube(0.17, 0.17, 7, 10), SHELL, { at: [0, 0.46, 0], turn: [Math.PI / 2, 0, 0] }], [tube(0.12, 0.12, 7, 8), TRIM, { at: [0.34, 0.36, 0], turn: [Math.PI / 2, 0, 0] }], ...[-2.6, 0.9].flatMap(z => [[box(0.72, 0.5, 0.22, 0.03), NAVY, { at: [0.12, 0.25, z] }], [tube(0.23, 0.23, 0.26, 10), TRIM, { at: [0, 0.46, z + 0.5], turn: [Math.PI / 2, 0, 0] }]])], pipes = many(scene, forge(pipe), cel, 24);
  // the long blue shadows of all that, and the violet light round the crystals: flat things on the ground
  const flat = new THREE.PlaneGeometry(2, 2); flat.rotateX(-Math.PI / 2); const FV = 'varying vec2 vQ; varying float vX; varying float vD; void main() { vQ = uv * 2.0 - 1.0; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vX = w.x; vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; }';
  const shade = many(scene, flat, over(new THREE.ShaderMaterial({ vertexShader: FV, uniforms: own(), fragmentShader: `${CEL} varying vec2 vQ; varying float vX; varying float vD; void main() { float d = length(vQ), w = fwidth(d) + 0.01; gl_FragColor = vec4(0.110, 0.129, 0.282, 0.82 * (1.0 - smoothstep(0.94 - w, 0.94 + w, d)) * smoothstep(3.1, 3.3, abs(vX)) * (1.0 - smoothstep(uFog.x * 0.6, uFog.y * 0.8, vD))); }` })), 150);
  const pools = many(scene, flat, light(new THREE.ShaderMaterial({ vertexShader: FV, uniforms: own(), fragmentShader: `${CEL} varying vec2 vQ; varying float vX; varying float vD; void main() { float q = max(0.0, 1.0 - length(vQ)); gl_FragColor = vec4(vec3(0.36, 0.16, 0.92) * q * q * 0.95 * (1.0 - smoothstep(uFog.x, uFog.y, vD)), 0.0); }` })), 40); shade.m.renderOrder = -6; pools.m.renderOrder = -5; ground.renderOrder = -8;
  const all = [...rocks, hills, crystals, domes, houses, masts, suns, pipes, shade, pools];
  function put(k, x, y, z, sx, sy, sz, yaw) { if (k.n >= k.max) return; const o = k.n++ * 16, a = k.a, c = Math.cos(yaw), s = Math.sin(yaw); a[o] = c * sx; a[o + 1] = 0; a[o + 2] = -s * sx; a[o + 3] = 0; a[o + 4] = 0; a[o + 5] = sy; a[o + 6] = 0; a[o + 7] = 0; a[o + 8] = s * sz; a[o + 9] = 0; a[o + 10] = c * sz; a[o + 11] = 0; a[o + 12] = x; a[o + 13] = y; a[o + 14] = z; a[o + 15] = 1; }
  const [LX, LZ] = LIGHT, SH = Math.atan2(-LX, -LZ);
  /** a shadow: away from the sun, `l` long */
  const cast = (x, z, w, l, sink) => put(shade, x - LX * l * 0.72, 0.012 - sink, z - LZ * l * 0.72, w, 1, l, SH);

  return {
    sky, ground, all, tris: 0,
    /** the sky of a stage: how many stars, its two colors, the Earth's place on the screen in points (r 0: none) */
    sky2(top, low, stars, ex, ey, er, turn, drift, w, h, hor) { K.uTop.value.set(top[0], top[1], top[2]); K.uLow.value.set(low[0], low[1], low[2]); K.uSky.value.set(h, hor, stars, 0); K.uW.value = w; K.uE.value.set(ex, ey, er || 1, er > 0 ? 1 : 0); K.uMaps.value.set(maps, turn, drift); },
    /** `at` = meters into the stage, `half` = where the base begins, `end` = where the moon ends (the ship), `sink` = how far it all lies below, `gone` = how much of it has gone dark */
    draw(at, half, end, sink, gone) {
      ground.visible = true; ground.position.y = -sink; G.set(at % 4096, half, gone, 0);
      const step = 7, b0 = Math.floor(at / step) - 2;
      for (let k = b0; k < b0 + 24; k++) { if (k < -2) continue; const pos = k * step, z = at - pos, wild = pos < half - 8, camp = pos > half + 4; if (z < -150) break;
        for (const s of [-1, 1]) { const i = k * 2 + (s > 0 ? 1 : 0) + 4000, h = q => hash(i * 13 + q);
          // stones everywhere, fewer at the base
          for (let j = 0; j < (wild ? 3 : 1); j++) { const r = h(j * 5 + 1), big = j === 0 && h(2) < 0.42 ? 1.1 + h(3) * 1.3 : 0.2 + h(j + 4) * 0.42, x = s * Math.max(4.8 + big, 4.8 + big + r * r * 15), zz = z + h(j + 8) * 6; put(rocks[j & 1], x, big * 0.1 - sink, zz, big, big * (0.62 + h(j + 11) * 0.4), big * 0.95, h(j + 14) * 6.28); if (big > 0.3) cast(x, zz, big * 0.85, big * 2.2, sink); }
          if (k % 2 === (s > 0 ? 0 : 1)) { const x = s * (24 + h(20) * h(20) * 46), r = 9 + h(21) * 13; put(hills, x + s * r * 0.4, -1.2 - sink, z, r, (wild ? 2.6 : 2) + h(22) * (4 + r * 0.16), r * 0.8, h(23) * 6.28); }
          if (wild && (k * 2 + (s > 0 ? 1 : 0)) % 5 === 0) { const x = s * (5.7 + h(30) * 1.9), q = 0.78 + h(31) * 0.5, zz = z + h(32) * 3; put(crystals, x, -sink, zz, q, q * 1.05, q, h(33) * 6.28); put(pools, x, 0.02 - sink, zz, q * 3.6, 1, q * 3.2, 0); }
          if (wild && h(34) < 0.16) { const x = s * (11 + h(35) * 9), q = 1.1 + h(36) * 0.9; put(crystals, x, -sink, z + 2, q, q, q, h(37) * 6.28); put(pools, x, 0.02 - sink, z + 2, q * 3.4, 1, q * 3.2, 0); }
          if (camp && pos < end + 60) {
            // (the crystals grow at the base too, by the pipes: 2 m tall, one every 14 m on each side, so there is always one in view)
            if ((((k + (s > 0 ? 2 : 0)) % 2) + 2) % 2 === 1) { const x = s * (5.95 + h(50) * 0.25), q = 0.94 + h(51) * 0.24, zz = z + 3.9; put(crystals, x, -sink, zz, q, q, q, h(52) * 6.28); put(pools, x, 0.02 - sink, zz, q * 3.4, 1, q * 3.2, 0); }
            put(pipes, s * 5.0, -sink, z - 3.5, 1, 1, 1, s > 0 ? 0 : Math.PI); const c = ((k + (s > 0 ? 2 : 0)) % 4 + 4) % 4;
            if (c === 0) { put(domes, s * (9.6 + h(40)), -sink, z, 1, 1, 1, h(41) * 6.28); cast(s * 9.8, z, 2.4, 5.2, sink); } else if (c === 1) { put(suns, s * 7.4, -sink, z + 1.4, 1, 1, 1, s * 0.25); put(suns, s * 7.4, -sink, z - 2, 1, 1, 1, s * 0.25); cast(s * 7.4, z + 1.4, 1.3, 1.9, sink); cast(s * 7.4, z - 2, 1.3, 1.9, sink); }
            else if (c === 2) { put(houses, s * (9.2 + h(42) * 1.4), -sink, z, 1, 1, 1, s * (0.5 + h(43) * 0.5)); cast(s * 9.4, z, 2.0, 5.0, sink); } else { put(masts, s * (6.6 + h(44)), -sink, z, 1, 1, 1, h(45)); cast(s * 6.8, z, 0.34, 6, sink); } }
        } }
      for (const k of all) k.done();
    },
    hide() { ground.visible = false; for (const k of all) { k.m.visible = false; k.n = 0; } },
    warm() { ground.visible = true; for (const k of all) { put(k, 0, -40, -60, 1, 1, 1, 0); k.done(); } },
  };
}
