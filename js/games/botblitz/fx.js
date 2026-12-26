// BOT BLITZ — THE EFFECTS (docs/botblitz.md "THE EFFECTS"): the bolts of the three guns, the rockets, the arc, the shockwaves, the sparks, the aim's mark, the
// enemies' telegraphs — every one a quad of ONE mesh
// (one draw + its glow's twin). Pools made once, a frame makes nothing. Places: x across, y up, f ahead of the army's centre (units).
import * as THREE from 'three';
import { BEND, ADDITIVE, instanced, still, upload } from './glsl.js';
import { BOLTS, FIRE } from './swarm.js';
import { PRIZE } from './look.js';

const STEEL = [0.8, 0.88, 1];
const SPARKS = 420, RINGS = 8, FLASHES = 5, ROCKS = 24, LINKS = 36, N = BOLTS * 2 + 12 + SPARKS + RINGS + FLASHES + ROCKS * 4 + LINKS + 12;
/** a bolt: its speed, how far it goes, its size */
export const BOLT = Object.freeze({ v: 34, reach: 16, w: 0.4, l: 2.1 });
const KIND = { bolt: 0, spark: 1, chunk: 1.3, ring: 2, aim: 3, flash: 4, star: 4.5, zone: 5, line: 6, smoke: 7, timer: 8, missile: 9.5 };
const V = /* glsl */`
attribute vec4 aP, aS, aC; ${BEND}
varying vec2 vQ; varying vec4 vC; varying float vK;
void main() { vQ = position.xy * 2.0; vC = aC; vK = aS.z;
  vec3 at = vec3(aP.x, aP.y - drop(aP.z), -aP.z); float c = cos(aP.w), s = sin(aP.w); vec2 q = position.xy * aS.xy;
  // (flat on the causeway: bolts, rings, the aim · facing the eye: sparks, the flash)
  if (aS.w < 0.5) at += vec3(c * q.x - s * q.y, 0.0, -(s * q.x + c * q.y));
  else at += (vec4(c * q.x - s * q.y, s * q.x + c * q.y, 0.0, 0.0) * viewMatrix).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0);
  if ((aS.z > 4.9 && aS.z < 5.95) || aS.z > 7.95) gl_Position.z = -0.98 * gl_Position.w; }`;   // (a warning + the time's ring lie on the causeway but shine through the crowd over them)
const F = /* glsl */`
precision highp float; uniform float uNight, uGlow; varying vec2 vQ; varying vec4 vC; varying float vK;
void main() { vec3 vC2 = vC.rgb; float a = 0.0, w = 0.0, k = 0.0; vec2 q = abs(vQ);
  if (vK < 0.5) { float d = q.x * (1.0 + 1.1 * max(0.0, -vQ.y)) + 0.16 * q.y * q.y * q.y; a = 1.0 - smoothstep(mix(0.76, 0.45, uNight), 0.85, d); a *= smoothstep(-1.0, -0.2, vQ.y) * (1.0 - smoothstep(0.88, 1.0, vQ.y)); w = 1.0 - smoothstep(mix(0.16, 0.1, uNight), mix(0.26, 0.3, uNight), d); k = smoothstep(0.62, 0.68, d); }
  // (A CHUNK of what broke: a solid cut plate, lit from above, a dark edge)
  else if (vK > 1.2 && vK < 1.5) { float d = max(max(q.x, q.y), (q.x + q.y) * 0.68 + 0.12 * vQ.x); if (d > 0.92) discard; vec3 c = vC2 * (vQ.y + vQ.x * 0.4 > 0.05 ? 1.15 : 0.62); c = mix(c, vec3(0.03, 0.035, 0.06), step(0.72, d)); gl_FragColor = vec4(c * (1.0 - uGlow), 1.0) * vC.a; return; }
  else if (vK < 1.5) { float d = q.x + q.y; a = 1.0 - smoothstep(0.75, 1.0, d); w = 1.0 - smoothstep(0.3, 0.4, d); k = smoothstep(0.62, 0.7, d); }
  else if (vK < 2.5) { float d = length(vQ); a = smoothstep(0.835, 0.85, d) * (1.0 - smoothstep(0.985, 1.0, d)); w = smoothstep(0.89, 0.9, d) * (1.0 - smoothstep(0.94, 0.95, d)); k = 1.0 - smoothstep(0.855, 0.87, d) * (1.0 - smoothstep(0.965, 0.98, d)); }
  else if (vK < 3.5) { float y = vQ.y * 0.5 + 0.5, k = fract(y * 3.0), d = abs(k - 0.62 + q.x * 0.34); a = (1.0 - smoothstep(0.1, 0.17, d)) * (1.0 - smoothstep(0.86, 0.98, q.x)) * (1.0 - 0.75 * floor(y * 3.0) / 3.0); w = 0.25; }
  // (A TELEGRAPH: a thick ring, a disc that fills from its middle to the edge as the blow comes, turning ticks)
  else if (vK > 4.9 && vK < 5.95) { float t = (vK - 5.0) / 0.9, big = t > 0.02 ? 1.42 : 1.0, d = length(vQ) * big, an = atan(vQ.y, vQ.x); a = smoothstep(0.72, 0.74, d) * (1.0 - smoothstep(0.98, 1.0, d)); a = max(a, 0.62 * (1.0 - smoothstep(t * 0.8 - 0.02, t * 0.8, d)));
    a = max(a, step(0.55, fract(an * 1.90986 + t * 2.0)) * step(0.6, d) * step(d, 0.67)); w = 0.0; k = max(smoothstep(0.93, 0.95, d), (1.0 - smoothstep(0.765, 0.785, d)) * smoothstep(0.72, 0.74, d));
    // (LOCKED — its clock runs: four wedges point in on it, a crosshair and not only a smaller ring)
    if (big > 1.0) { vec2 m = q * big; float p = max(m.x, m.y), o = min(m.x, m.y), e = (p - 1.02) * 0.95 - o; if (e > 0.0 && p < 1.4) { a = 1.0; k = max(1.0 - smoothstep(0.045, 0.065, e), smoothstep(1.31, 1.33, p)); } } }
  else if (vK > 5.95 && vK < 6.5) { a = (1.0 - smoothstep(0.55, 1.0, q.x)) * (1.0 - smoothstep(0.94, 1.0, q.y)); w = 1.0 - smoothstep(0.34, 0.5, q.x); }
  // (THE MINIGUN's TIME: a ring under the army that drains, clockwise from the top)
  // (HIS MISSILES, P3E: a white body with a blue nose + fins, a hard dark outline — a thing that flies, not a streak of light)
  else if (vK > 9.2) { float y = vQ.y, b = y > 0.38 ? 0.4 * sqrt(max(0.0, 1.0 - (y - 0.38) / 0.58)) : 0.4, r = b + (y < -0.3 ? min(0.5, (-0.3 - y) * 1.1) : 0.0); if (y < -0.92 || r - q.x < 0.0) discard; float in1 = min((r - q.x) * 1.0, y + 0.92); vec3 c = y > 0.36 || q.x > 0.42 ? vec3(0.1, 0.36, 1.0) : y < -0.62 ? vec3(0.24, 0.85, 1.0) : vec3(0.96, 0.98, 1.0) * (vQ.x > 0.14 ? 0.74 : 1.0); c = mix(vec3(0.02, 0.04, 0.12), c, step(0.13, in1)); gl_FragColor = vec4(c * (1.0 - 0.75 * uGlow), 1.0) * vC.a; return; }
  else if (vK > 7.95) { float d = length(vQ), t = vK - 8.0, an = fract(atan(vQ.x, vQ.y) / 6.28318 + 1.0); float r = smoothstep(0.905, 0.915, d) * (1.0 - smoothstep(0.985, 1.0, d)); a = r * (an < t ? 1.0 : 0.3); w = an < t ? 0.75 * smoothstep(0.925, 0.935, d) * (1.0 - smoothstep(0.96, 0.97, d)) * uNight : 0.0; k = an < t ? 1.0 - smoothstep(0.92, 0.93, d) * (1.0 - smoothstep(0.968, 0.978, d)) : 0.8; }
  // (COLD SMOKE: matte, it covers what is under it + gives no light)
  else if (vK > 7.6) { float d = length(vQ); a = (1.0 - smoothstep(0.45, 0.95, d)) * vC.a; if (a < 0.004) discard; gl_FragColor = vec4(vC2 * (1.0 + 0.12 * vQ.y) * (1.0 - uGlow), 1.0) * a; return; }
  else if (vK > 6.5) { float an = atan(vQ.y, vQ.x), d = length(vQ) * (1.06 + 0.13 * sin(an * 5.0 + vC.a * 7.0) + 0.09 * sin(an * 8.0 - vC.a * 11.0)); a = 1.0 - smoothstep(0.7, 0.95, d); w = (1.0 - smoothstep(0.3, 0.6, d)) * step(vK, 7.2); }
  // (A STAR, five points, a hard dark edge: his head swims)
  else if (vK > 4.4 && vK < 4.6) { float n = abs(fract(atan(vQ.x, vQ.y) * 0.795775) - 0.5) * 2.0, d = length(vQ) / mix(0.44, 0.96, n * n * 0.6 + n * 0.4); if (d > 1.0) discard; vec3 c = mix(vC2, vec3(0.1, 0.03, 0.0), step(0.76, d)); gl_FragColor = vec4(c * (1.0 - 0.55 * uGlow), 1.0) * vC.a; return; }
  else { float d = length(vQ), r = min(q.x, q.y); a = (1.0 - smoothstep(0.1, 0.9, d)) * 0.7 + (1.0 - smoothstep(0.03, 0.13, r * (1.0 + d))) * (1.0 - smoothstep(0.4, 1.0, d)); w = 1.0 - smoothstep(0.16, 0.42, d);
    if (uNight < 0.5) { float e = d * (1.2 + 0.4 * cos(atan(vQ.y, vQ.x) * 8.0)); a = max(a * 0.5, 1.0 - smoothstep(0.66, 0.72, e)); w = 1.0 - smoothstep(0.36, 0.42, e); } }
  a = clamp(a, 0.0, 1.0) * vC.a; if (a < 0.004) discard;
  vec3 c = mix(vC2, vec3(1.0), w * mix(vK < 2.5 ? 1.0 : 0.6, 0.85, uNight));
  if (vK < 2.5 || vK > 7.95) c = mix(c, vec3(0.06, 0.08, 0.2), k * (1.0 - uNight));   // (by day light can't add up: a white core, a hard navy edge, and it covers)
  if (vK > 4.9 && vK < 5.95) c = mix(c, vec3(0.04, 0.03, 0.12), k * 0.85 * (1.0 - uGlow));   // (a telegraph: the enemy's own colour between two dark edges, never washed white)
  gl_FragColor = vec4(c * a * (vK > 4.9 && vK < 5.95 ? 1.0 - 0.7 * uGlow : 1.0 + 0.4 * uGlow), a * (vK > 4.9 && vK < 5.95 ? 1.0 : mix(1.0, vK < 0.5 ? 0.8 : 0.45, uNight))); }`   // (a telegraph covers what is under it in both zones: a warning is never washed out by the crowd);

export function createFx(S, onMetal = null) {
  const { geo, a } = instanced(new THREE.PlaneGeometry(1, 1), N, { aP: 4, aS: 4, aC: 4 }), P = a.aP.array, Z = a.aS.array, C = a.aC.array;
  const mk = g => still(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { uBend: S.uBend, uNight: S.uNight, uGlow: { value: g } }, vertexShader: V, fragmentShader: F, side: THREE.DoubleSide, ...ADDITIVE })));
  const mesh = mk(0), glow = mk(1); mesh.renderOrder = 6.5; glow.renderOrder = 6.5;   // (over the gates' glass, UNDER their numbers: a volley never hides what a gate says)
  const bx = new Float32Array(BOLTS), bf = new Float32Array(BOLTS), b0 = new Float32Array(BOLTS), bk = new Float32Array(BOLTS), br = new Float32Array(BOLTS), by = new Float32Array(BOLTS), bs = new Float32Array(BOLTS), bon = new Uint8Array(BOLTS), bo = new Float32Array(BOLTS), bg = new Uint8Array(BOLTS), bm = new Uint8Array(BOLTS), bt = new Float32Array(BOLTS), bu = new Float32Array(BOLTS), bc = new Uint8Array(BOLTS), RAGE = [1, 0.9, 0.55];   // (bt: how far to the side it flies · bc: RAMPAGE's, thick + gold-white)
  const rk = new Float32Array(ROCKS * 9), rh = new Float32Array(ROCKS), zones = [], stars = [], links = [];   // rockets: x0 f0 x1 y1 f1 age life bend on
  const sx = new Float32Array(SPARKS * 8), sc = new Float32Array(SPARKS * 3), sz = new Float32Array(SPARKS), sp = new Uint8Array(SPARKS);   // x y f vx vy vf age life · its size (under 0: a chunk's)
  const rx = new Float32Array(RINGS * 6), rc = new Float32Array(RINGS * 3);     // x f age life size −
  const flash = new Float32Array(FLASHES * 5), fc = new Float32Array(FLASHES * 3); let fi = 0, ki = 0, zn = 0, stn = 0, ln = 0, bi = 0, si = 0, ri = 0, n = 0, seed = 777, live = 0;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < SPARKS; i++) sx[i * 8 + 7] = 0;
  const A = [0, 0, 0];
  const put = (x, y, f, rot, w, l, k, face, r, g, b, al) => { if (n >= N) return; const o = n * 4; P[o] = x; P[o + 1] = y; P[o + 2] = f; P[o + 3] = rot; Z[o] = w; Z[o + 1] = l; Z[o + 2] = k; Z[o + 3] = face; C[o] = r; C[o + 1] = g; C[o + 2] = b; C[o + 3] = al; n++; };
  // (a strike keeps its shape while it lives: it never shimmers)
  let bent = 1; const jag = (i, k) => { const v = Math.sin(bent * 12.9 + i * 78.2 + k * 37.7) * 43758.5; return v - Math.floor(v); };
  let himX = 0, himR = 0; const clearOf = o => (himR ? Math.max(0, Math.min(1, Math.hypot(sx[o] - himX, sx[o + 1] - 0.7, sx[o + 2] * 0.6) / himR * 1.5 - 0.5)) : 1);
  let bolt = [0.5, 0.95, 1], drain = [1, 0.95, 0.75], night = true, lastA = 0;
  return {
    mesh, glow,
    /** THE LEADER in one of THE BOSS's lasers (P4D): sparks go out within `r` units of him (0 = nothing does) */
    him(x, r) { himX = x; himR = r; },
    look(l) { bolt = l.bolt; drain = l.drain; night = l.glow; },
    clear() { bon.fill(0); for (let i = 0; i < SPARKS; i++) sx[i * 8 + 7] = 0; for (let i = 0; i < RINGS; i++) rx[i * 6 + 3] = 0; for (let i = 0; i < FLASHES; i++) flash[i * 5 + 1] = 0; for (let i = 0; i < ROCKS; i++) rk[i * 9 + 8] = 0; zn = ln = 0; },
    /** a shot from (x, f) of the gun `g`, that ends `far` units ahead of the centre (a target there: it sparks), `s` = the bots' size, `y` = how high its light is (0: a drone's own) · RAMPAGE (P3E): `to` = how far to the side its target is, `rage` = gold-white + thick · THE BOSS (P3F): `up` = how high its target hangs, over a road that never bends (it flies `far` units then, twice as fast) */
    shot(x, f, k = 1, far = 16, g = 1, s = 1, metal = 0, y = 0, to = 0, rage = 0, up = 0) { const i = bi; bt[i] = to; bu[i] = up; bc[i] = rage; by[i] = y; bi = (bi + 1) % BOLTS; bx[i] = x; bf[i] = b0[i] = f; bk[i] = k; br[i] = up ? far - f : Math.max(0.8, Math.min(BOLT.reach, far - f)); bs[i] = far < 15.9 ? s : -s; bg[i] = g; bon[i] = 1; bo[i] = 0; bm[i] = metal; },
    /** a rocket from (x, f) to (x1, y1, f1) in `life` s · `h` = from how high (his launchers: THE MISSILE STORM, white-blue — his own colour) */
    rocket(x, f, x1, y1, f1, life, bend, h = 0) { rh[ki] = h; const o = ki * 9; ki = (ki + 1) % ROCKS; rk[o] = x; rk[o + 1] = f; rk[o + 2] = x1; rk[o + 3] = y1; rk[o + 4] = f1; rk[o + 5] = 0; rk[o + 6] = life; rk[o + 7] = bend; rk[o + 8] = 1; },
    /** THIS FRAME's telegraph (a ring on the causeway, `t` 0 … 1 = how near the blow is) · a link of the arc between two points (`up` = how high it arches: his laser's arcs, down to the road) */
    zone(x, f, r, t, c, al = 1) { if (zn < 8) { const z = zones[zn] || (zones[zn] = {}); zn++; z.x = x; z.f = f; z.r = r; z.t = t; z.c = c; z.al = al; } },
    link(x0, y0, f0, x1, y1, f1, w, al = 1, up = 0) { if (ln < 4) { const z = links[ln] || (links[ln] = {}); ln++; z.x0 = x0; z.y0 = y0; z.f0 = f0; z.x1 = x1; z.y1 = y1; z.f1 = f1; z.w = w; z.al = al; z.up = up; } },
    /** THIS FRAME's ring under the army (its middle, how wide + how long), `t` 1 … 0 of the minigun's time left */
    timer(x, f, w, l, t, al) { put(x, 0.03, f, 0, w * 2, l * 2, KIND.timer + 0.999 * Math.max(0, Math.min(1, t)), 0, drain[0], drain[1], drain[2], al); },
    /** THIS FRAME's light at a point (his cannon's mouth, a cut in his laser): steady, it never flickers */
    light(x, y, f, size, t, al) { put(x, y, f, t * 2, size, size, KIND.flash, 1, 0.3, 0.9, 1, al); },
    /** PUFFS (`m` of them, `size` across): the smoke that trails a cracked leader (`cold`), the fire of what his laser blows up. They rise, spread + thin out; no light, no flash */
    puffs(m, x, y, f, v, c, { wide = 0.3, up = 1.2, life = 0.8, size = 0.5, cold = false } = {}) {
      for (let k = 0; k < m; k++) { const i = si, o = i * 8, an = rnd() * 6.283, q = v * (0.3 + 0.7 * rnd()); si = (si + 1) % SPARKS; sx[o] = x + (rnd() - 0.5) * wide; sx[o + 1] = y + rnd() * 0.2; sx[o + 2] = f + (rnd() - 0.5) * wide * 0.6; sx[o + 3] = Math.cos(an) * q; sx[o + 4] = up * (0.6 + 0.7 * rnd()); sx[o + 5] = Math.sin(an) * q * 0.7; sx[o + 6] = 0; sx[o + 7] = life * (0.7 + 0.5 * rnd()); sc[i * 3] = c[0]; sc[i * 3 + 1] = c[1]; sc[i * 3 + 2] = c[2]; sz[i] = size * (0.7 + 0.6 * rnd()); sp[i] = cold ? 2 : 1; }
    },
    strike() { bent = (bent + 1) % 97; },
    /** `m` sparks from (x, y, f), thrown `v` hard, sideways to `side`, in the colour `c` */
    sparks(m, x, y, f, v, c, { side = 0, wide = 0.3, up = 3, life = 0.6, chunk = 0 } = {}) {
      for (let k = 0; k < m; k++) {
        const i = si, o = i * 8; si = (si + 1) % SPARKS;
        const an = rnd() * 6.283, q = v * (0.35 + 0.65 * rnd());
        sx[o] = x + (rnd() - 0.5) * wide; sx[o + 1] = y + rnd() * 0.3; sx[o + 2] = f + (rnd() - 0.5) * 0.2; sx[o + 3] = Math.cos(an) * q + side * v * 0.8; sx[o + 4] = up * (0.4 + rnd()); sx[o + 5] = Math.sin(an) * q * 0.7; sx[o + 6] = 0; sx[o + 7] = life * (0.6 + 0.6 * rnd());
        sc[i * 3] = c[0]; sc[i * 3 + 1] = c[1]; sc[i * 3 + 2] = c[2]; sz[i] = chunk ? -chunk * (0.55 + 0.75 * rnd()) : 0.42; sp[i] = 0;
      }
    },
    /** a shockwave on the causeway from (x, f), out to `size` units across in `life` s (a `size` under 0: from there INTO the point) */
    ring(x, f, size, life, c) { const i = ri, o = i * 6; ri = (ri + 1) % RINGS; rx[o] = x; rx[o + 1] = f; rx[o + 2] = 0; rx[o + 3] = life; rx[o + 4] = size; rc[i * 3] = c[0]; rc[i * 3 + 1] = c[1]; rc[i * 3 + 2] = c[2]; },
    /** a burst of light at (x, y, f) */
    flash(x, y, f, size, c) { const o = fi * 5, q = fi * 3; fi = (fi + 1) % FLASHES; flash[o] = 0; flash[o + 1] = size; flash[o + 2] = x; flash[o + 3] = y; flash[o + 4] = f; fc[q] = c[0]; fc[q + 1] = c[1]; fc[q + 2] = c[2]; },
    /** a star, this frame only (`a` = its turn) */
    star(x, y, f, s, a, c) { if (stn < 6) { const z = stars[stn] || (stars[stn] = {}); stn++; z.x = x; z.y = y; z.f = f; z.s = s; z.a = a; z.c = c; } },
    /** ONE FRAME: `roll` = how far the ground came back · the aim's mark ahead of the front (`aa` = how strong; the exact centre is the ring at the leader's feet: leader.js) */
    frame(dt, roll, ax, af, aa) {
      live = 0; const dx = Math.abs(ax - lastA) < 1 ? ax - lastA : 0; lastA = ax;
      // (while a blow is on its way its telegraph is the only ring on the causeway)
      for (let i = 0; i < zn; i++) if (zones[i].t > 0.02) aa *= 0.12;
      if (aa > 0.01) put(ax, 0.03, af + 0.75, 0, 0.62, 1.35, KIND.aim, 0, bolt[0], bolt[1], bolt[2], 0.75 * aa);
      for (let i = 0; i < RINGS; i++) { const o = i * 6; if (rx[o + 2] >= rx[o + 3]) continue; rx[o + 2] += dt; rx[o + 1] -= roll * 0.35; const t = Math.min(1, rx[o + 2] / rx[o + 3]), e = 1 - (1 - t) * (1 - t) * (1 - t), into = rx[o + 4] < 0, s = into ? -rx[o + 4] * (1 - 0.9 * t) : rx[o + 4] * (0.08 + 0.92 * e); put(rx[o], 0.035, rx[o + 1], 0, s, s, KIND.ring, 0, rc[i * 3], rc[i * 3 + 1], rc[i * 3 + 2], into ? 0.8 * Math.sin(t * 3.1416) : (1 - t) * (1 - t * 0.4)); }
      for (let i = 0; i < zn; i++) { const z = zones[i]; put(z.x, 0.04, z.f, 0, z.r * (z.t > 0.02 ? 2.84 : 2), z.r * (z.t > 0.02 ? 2.84 : 2), KIND.zone + 0.9 * Math.min(0.99, z.t), 0, z.c[0], z.c[1], z.c[2], z.al); }
      zn = 0;
      for (let i = 0; i < stn; i++) { const z = stars[i]; put(z.x, z.y, z.f, z.a, z.s, z.s, KIND.star, 1, z.c[0], z.c[1], z.c[2], 1); } stn = 0;
      for (let i = 0; i < BOLTS; i++) {
        if (!bon[i]) continue;
        const G = FIRE[bg[i]], s = Math.abs(bs[i]);
        bf[i] += BOLT.v * dt * (bu[i] ? 2.1 : 1); const go = bf[i] - b0[i], q = go / br[i], hot = bc[i], K = hot ? RAGE : bolt, hx = bx[i] + bt[i] * Math.min(1, q);
        if (q >= 1) { bon[i] = 0; if (bs[i] > 0 && !bu[i]) { put(hx, bm[i] ? 0.2 : 0.5, b0[i] + br[i], bx[i] * 5 + bf[i], bm[i] ? 0.5 : hot ? 1.5 : 1.0, bm[i] ? 0.5 : hot ? 1.5 : 1.0, KIND.flash, 1, K[0], K[1], K[2], bm[i] ? 0.06 : 1); if (bm[i]) { const d = bm[i] === 2; this.sparks(d ? 4 : 3, hx, d ? 0.75 : 0.2, b0[i] + br[i] - (d ? 2.1 : 0.45), 7, STEEL, { wide: 0.5, up: d ? 2.6 : 1.4, life: d ? 0.36 : 0.3 });   // (2 = a drum: they fly off its FRONT, P4F: behind it nobody saw that a shot does nothing)
          if (onMetal && bm[i] < 2) onMetal(hx); } } continue; }   // (it lands: a splash of light — on a metal gate it sparks off)
        live++; bo[i] += dx; if (go < 5.6) { const z = 1.7 * G.k * bk[i] * Math.min(1.35, s) * (1 - go * 0.09); put(bx[i] + bo[i], by[i] || 0.5 * s, b0[i] + 0.25, bx[i] * 7, z, z, KIND.flash, 1, K[0], K[1], K[2], Math.min(1, 1.5 - go * 0.22)); }   // (the muzzle's flash)
        put(hx, 0.3 + bu[i] * q, bf[i], bt[i] ? Math.atan2(-bt[i], br[i]) : 0, (night ? BOLT.w : BOLT.w * 1.35) * G.w * bk[i] * Math.min(1.5, s) * (hot ? 1.75 : 1), BOLT.l * G.l * Math.min(1.4, s) * (0.6 + 0.4 * Math.min(1, go)) * (hot ? 1.25 : 1), KIND.bolt, 0, hot ? PRIZE[0] : K[0], hot ? PRIZE[1] : K[1], hot ? PRIZE[2] : K[2], night ? 1 : Math.min(1, (16.5 - go) * 0.5));
      }
      for (let i = 0; i < ROCKS; i++) {
        const o = i * 9; if (!rk[o + 8]) continue;
        rk[o + 5] += dt; const t = rk[o + 5] / rk[o + 6]; if (t >= 1) { rk[o + 8] = 0; continue; } const h = rh[i];
        const at = q => { const u = q < 0 ? 0 : q; A[0] = rk[o] + (rk[o + 2] - rk[o]) * u + rk[o + 7] * Math.sin(u * 3.1416); A[1] = (h || 0.5) + (rk[o + 3] - (h || 0.5)) * (h ? u * u : u) + 1.5 * Math.sin(u * 3.1416); A[2] = rk[o + 1] + (rk[o + 4] - rk[o + 1]) * u * (0.55 + 0.45 * u); };
        for (let k = 3; k >= 1; k--) { at(t - k * (h ? 0.055 : 0.09)); if (h) put(A[0], A[1], A[2], k * 2, 0.62 - k * 0.12, 0.62 - k * 0.12, KIND.smoke + (k > 1 ? 0.7 : 0.4), 1, k > 1 ? 0.86 : 1, k > 1 ? 0.92 : 0.6, k > 1 ? 1 : 0.12, 0.95 - k * 0.2); else put(A[0], A[1], A[2], 0, 1.0 - k * 0.16, 1.0 - k * 0.16, KIND.smoke, 1, 1, 0.5, 0.08, 0.95 - k * 0.18); }
        at(t); const x = A[0], y = A[1], f = A[2]; at(t + 0.02); put(x, y, f, Math.atan2(-(A[0] - x), A[2] - f), h ? 1.05 : 1.1, h ? 1.9 : 2.7, h ? KIND.missile : KIND.bolt, 0, h ? 0.3 : 1, h ? 0.85 : 0.56, h ? 1 : 0.1, 1);
      }
      // THE ARC = CHAIN LIGHTNING: a thick jagged bolt a link (a white core in a cyan sheath), a burst where it strikes; it dies away before the next one
      for (let i = 0; i < ln; i++) {
        const z = links[i], S = 7, arch = z.up; let px = z.x0, pf = z.f0, py = z.y0;
        for (let k = 1; k <= S; k++) { const u = k / S, j = k < S ? 1.15 : 0, x = z.x0 + (z.x1 - z.x0) * u + (jag(i, k) - 0.5) * j, f = z.f0 + (z.f1 - z.f0) * u + (jag(i, k + 9) - 0.5) * j, y = z.y0 + (z.y1 - z.y0) * u + arch * Math.sin(u * 3.1416), dx = x - px, df = f - pf;
          put((x + px) / 2, (y + py) / 2, (f + pf) / 2, Math.atan2(-dx, df), z.w, Math.sqrt(dx * dx + df * df) + 0.22, KIND.line, 0, 0.3, 0.92, 1, z.al); px = x; pf = f; py = y; }
        put(z.x1, z.y1, z.f1, 0.6 * i, (arch ? 1.2 : 2.6) * z.al, (arch ? 1.2 : 2.6) * z.al, KIND.flash, 1, 0.3, 0.92, 1, z.al);
      }
      ln = 0;
      for (let i = 0; i < SPARKS; i++) {
        const o = i * 8; if (sx[o + 6] >= sx[o + 7]) continue;
        if (sp[i]) { sx[o + 6] += dt; const d = 1 - 2.2 * dt; sx[o + 3] *= d; sx[o + 5] *= d; sx[o] += sx[o + 3] * dt; sx[o + 1] += sx[o + 4] * dt; sx[o + 2] += sx[o + 5] * dt - (sp[i] > 1 ? 0 : roll * 0.55); const t = sx[o + 6] / sx[o + 7], s = sz[i] * (0.55 + 0.9 * t); put(sx[o], sx[o + 1], sx[o + 2], i, s, s, KIND.smoke + (sp[i] > 1 ? 0.7 : 0.4), 1, sc[i * 3], sc[i * 3 + 1], sc[i * 3 + 2], (1 - t) * Math.min(1, t * 9) * (sp[i] > 1 ? 1 : 0.8)); continue; }
        sx[o + 6] += dt; sx[o + 4] -= 11 * dt; sx[o] += sx[o + 3] * dt; sx[o + 1] += sx[o + 4] * dt; sx[o + 2] += sx[o + 5] * dt - roll * 0.4;
        if (sx[o + 1] < 0.05 && sx[o + 4] < 0 && Math.abs(sx[o]) < 4.6) { sx[o + 1] = 0.05; sx[o + 4] *= -0.45; }
        const t = sx[o + 6] / sx[o + 7], big = sz[i] < 0, s = big ? -sz[i] * (t > 0.75 ? (1 - t) * 4 : 1) : 0.42 * (1 - t * 0.7); put(sx[o], sx[o + 1] + (big ? s * 0.3 : 0), sx[o + 2], sx[o + 6] * (big ? 5 + i % 5 : 7) * (i & 1 ? 1 : -1), s, big ? s * 0.8 : s, big ? KIND.chunk : KIND.spark, 1, sc[i * 3], sc[i * 3 + 1], sc[i * 3 + 2], (big ? 1 : 1 - t * t) * clearOf(o));
      }
      for (let i = 0; i < FLASHES; i++) { const o = i * 5, q = i * 3; if (flash[o + 1] <= 0) continue; flash[o] += dt / 0.3; if (flash[o] >= 1) { flash[o + 1] = 0; continue; } const s = flash[o + 1] * (0.7 + 0.5 * flash[o]); put(flash[o + 2], flash[o + 3], flash[o + 4] - 0.1, flash[o] * 0.5, s, s, KIND.flash, 1, fc[q], fc[q + 1], fc[q + 2], (1 - flash[o]) * 0.9); }
      geo.instanceCount = n; mesh.visible = glow.visible = n > 0;
      if (n) { upload(a.aP, n * 4); upload(a.aS, n * 4); upload(a.aC, n * 4); } n = 0;
    },
    /** the warm-up: one quad, once */
    warm() { geo.instanceCount = 1; mesh.visible = glow.visible = true; },
    bolts: () => live,
    dispose() { geo.dispose(); mesh.material.dispose(); glow.material.dispose(); },
  };
}
