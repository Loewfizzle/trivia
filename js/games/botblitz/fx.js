// BOT BLITZ — THE EFFECTS (P1 — docs/botblitz.md "THE EFFECTS"): the bolts, the × burst's shockwave, the sparks, the aim's mark — every one a quad of ONE mesh
// (one draw + its glow's twin). Pools made once, a frame makes nothing. Places: x across, y up, f ahead of the army's centre (units).
import * as THREE from 'three';
import { BEND, ADDITIVE, instanced, still, upload } from './glsl.js';
import { BOLTS } from './swarm.js';

const SPARKS = 110, RINGS = 4, N = BOLTS * 2 + SPARKS + RINGS + 4;
/** a bolt: its speed, how far it goes, its size */
export const BOLT = Object.freeze({ v: 25, reach: 11.5, w: 0.32, l: 1.9 });
const KIND = { bolt: 0, spark: 1, ring: 2, centre: 2.25, aim: 3, flash: 4 };
const V = /* glsl */`
attribute vec4 aP, aS, aC; ${BEND}
varying vec2 vQ; varying vec4 vC; varying float vK;
void main() { vQ = position.xy * 2.0; vC = aC; vK = aS.z;
  vec3 at = vec3(aP.x, aP.y - drop(aP.z), -aP.z); float c = cos(aP.w), s = sin(aP.w); vec2 q = position.xy * aS.xy;
  // (flat on the causeway: bolts, rings, the aim · facing the eye: sparks, the flash)
  if (aS.w < 0.5) at += vec3(c * q.x - s * q.y, 0.0, -(s * q.x + c * q.y));
  else at += (vec4(c * q.x - s * q.y, s * q.x + c * q.y, 0.0, 0.0) * viewMatrix).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0);
  if (aS.z > 2.1 && aS.z < 2.4) gl_Position.z = -0.98 * gl_Position.w; }`;   // (the centre's ring lies on the causeway but shines through the crowd over it)
const F = /* glsl */`
precision highp float; uniform float uNight, uGlow; varying vec2 vQ; varying vec4 vC; varying float vK;
void main() { vec3 vC2 = vC.rgb; float a = 0.0, w = 0.0, k = 0.0; vec2 q = abs(vQ);
  if (vK < 0.5) { float d = q.x * (1.0 + 1.1 * max(0.0, -vQ.y)) + 0.16 * q.y * q.y * q.y; a = 1.0 - smoothstep(mix(0.76, 0.45, uNight), 0.85, d); a *= smoothstep(-1.0, -0.2, vQ.y) * (1.0 - smoothstep(0.88, 1.0, vQ.y)); w = 1.0 - smoothstep(0.16, 0.26, d); k = smoothstep(0.5, 0.56, d); }
  else if (vK < 1.5) { float d = q.x + q.y; a = 1.0 - smoothstep(0.75, 1.0, d); w = 1.0 - smoothstep(0.3, 0.4, d); k = smoothstep(0.62, 0.7, d); }
  else if (vK < 2.5) { float d = length(vQ); a = smoothstep(0.835, 0.85, d) * (1.0 - smoothstep(0.985, 1.0, d)); w = smoothstep(0.89, 0.9, d) * (1.0 - smoothstep(0.94, 0.95, d)); k = 1.0 - smoothstep(0.855, 0.87, d) * (1.0 - smoothstep(0.965, 0.98, d)); }
  else if (vK < 3.5) { float y = vQ.y * 0.5 + 0.5, k = fract(y * 3.0), d = abs(k - 0.62 + q.x * 0.34); a = (1.0 - smoothstep(0.1, 0.17, d)) * (1.0 - smoothstep(0.86, 0.98, q.x)) * (1.0 - 0.75 * floor(y * 3.0) / 3.0); w = 0.25; }
  else { float d = length(vQ), r = min(q.x, q.y); a = (1.0 - smoothstep(0.0, 1.0, d)) * 0.5 + (1.0 - smoothstep(0.0, 0.09, r * (1.0 + d))) * (1.0 - smoothstep(0.4, 1.0, d)); w = 1.0 - smoothstep(0.05, 0.4, d); }
  a = clamp(a, 0.0, 1.0) * vC.a; if (a < 0.004) discard;
  vec3 c = mix(vC2, vec3(1.0), w * mix(vK < 2.5 ? 1.0 : 0.6, 0.85, uNight));
  if (vK < 2.5) c = mix(c, vec3(0.06, 0.08, 0.2), k * (1.0 - uNight));   // (by day light can't add up: a white core, a hard navy edge, and it covers)
  gl_FragColor = vec4(c * a * (1.0 + 0.4 * uGlow), a * mix(1.0, 0.45, uNight)); }`;

export function createFx(S) {
  const { geo, a } = instanced(new THREE.PlaneGeometry(1, 1), N, { aP: 4, aS: 4, aC: 4 }), P = a.aP.array, Z = a.aS.array, C = a.aC.array;
  const mk = g => still(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { uBend: S.uBend, uNight: S.uNight, uGlow: { value: g } }, vertexShader: V, fragmentShader: F, side: THREE.DoubleSide, ...ADDITIVE })));
  const mesh = mk(0), glow = mk(1); mesh.renderOrder = 8; glow.renderOrder = 8;
  const bx = new Float32Array(BOLTS), bf = new Float32Array(BOLTS), b0 = new Float32Array(BOLTS), bk = new Float32Array(BOLTS), bon = new Uint8Array(BOLTS);
  const sx = new Float32Array(SPARKS * 8), sc = new Float32Array(SPARKS * 3);   // x y f vx vy vf age life
  const rx = new Float32Array(RINGS * 6), rc = new Float32Array(RINGS * 3);     // x f age life size −
  const flash = new Float32Array(5), fc = new Float32Array(3); let bi = 0, si = 0, ri = 0, n = 0, seed = 777, live = 0;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < SPARKS; i++) sx[i * 8 + 7] = 0;
  const put = (x, y, f, rot, w, l, k, face, r, g, b, al) => { const o = n * 4; P[o] = x; P[o + 1] = y; P[o + 2] = f; P[o + 3] = rot; Z[o] = w; Z[o + 1] = l; Z[o + 2] = k; Z[o + 3] = face; C[o] = r; C[o + 1] = g; C[o + 2] = b; C[o + 3] = al; n++; };
  let bolt = [0.5, 0.95, 1], night = true;
  return {
    mesh, glow,
    look(l) { bolt = l.bolt; night = l.glow; },
    clear() { bon.fill(0); for (let i = 0; i < SPARKS; i++) sx[i * 8 + 7] = 0; for (let i = 0; i < RINGS; i++) rx[i * 6 + 3] = 0; flash[1] = 0; },
    /** a shot from (x, f) */
    shot(x, f, k = 1) { const i = bi; bi = (bi + 1) % BOLTS; bx[i] = x; bf[i] = b0[i] = f; bk[i] = k; bon[i] = 1; },
    /** `m` sparks from (x, y, f), thrown `v` hard, sideways to `side`, in the colour `c` */
    sparks(m, x, y, f, v, c, { side = 0, wide = 0.3, up = 3, life = 0.6 } = {}) {
      for (let k = 0; k < m; k++) {
        const i = si, o = i * 8; si = (si + 1) % SPARKS;
        const an = rnd() * 6.283, q = v * (0.35 + 0.65 * rnd());
        sx[o] = x + (rnd() - 0.5) * wide; sx[o + 1] = y + rnd() * 0.3; sx[o + 2] = f + (rnd() - 0.5) * 0.2; sx[o + 3] = Math.cos(an) * q + side * v * 0.8; sx[o + 4] = up * (0.4 + rnd()); sx[o + 5] = Math.sin(an) * q * 0.7; sx[o + 6] = 0; sx[o + 7] = life * (0.6 + 0.6 * rnd());
        sc[i * 3] = c[0]; sc[i * 3 + 1] = c[1]; sc[i * 3 + 2] = c[2];
      }
    },
    /** a shockwave on the causeway from (x, f), out to `size` units across in `life` s */
    ring(x, f, size, life, c) { const i = ri, o = i * 6; ri = (ri + 1) % RINGS; rx[o] = x; rx[o + 1] = f; rx[o + 2] = 0; rx[o + 3] = life; rx[o + 4] = size; rc[i * 3] = c[0]; rc[i * 3 + 1] = c[1]; rc[i * 3 + 2] = c[2]; },
    /** a burst of light at (x, y, f) */
    flash(x, y, f, size, c) { flash[0] = 0; flash[1] = size; flash[2] = x; flash[3] = y; flash[4] = f; fc[0] = c[0]; fc[1] = c[1]; fc[2] = c[2]; },
    /** ONE FRAME: `roll` = how far the ground came back · `aim` = the centre's mark { x, f, a } (a = how strong) */
    frame(dt, roll, ax, af, aa) {
      n = 0; live = 0;
      // (the pair is decided by the army's CENTRE: the owner's glowing ring marks it)
      if (aa > 0.01) put(ax, 0.03, 0, 0, night ? 1.5 : 2.1, night ? 1.5 : 2.1, KIND.centre, 0, bolt[0], bolt[1], bolt[2], 0.85 * aa);
      if (aa > 0.01) put(ax, 0.03, af + 0.75, 0, 0.62, 1.35, KIND.aim, 0, bolt[0], bolt[1], bolt[2], 0.75 * aa);
      for (let i = 0; i < RINGS; i++) { const o = i * 6; if (rx[o + 2] >= rx[o + 3]) continue; rx[o + 2] += dt; rx[o + 1] -= roll * 0.35; const t = Math.min(1, rx[o + 2] / rx[o + 3]), e = 1 - (1 - t) * (1 - t) * (1 - t), s = rx[o + 4] * (0.08 + 0.92 * e); put(rx[o], 0.035, rx[o + 1], 0, s, s, KIND.ring, 0, rc[i * 3], rc[i * 3 + 1], rc[i * 3 + 2], (1 - t) * (1 - t * 0.4)); }
      for (let i = 0; i < BOLTS; i++) {
        if (!bon[i]) continue;
        bf[i] += BOLT.v * dt; const q = (bf[i] - b0[i]) / BOLT.reach;
        if (q >= 1) { bon[i] = 0; continue; }
        live++; if (q < 0.12) put(bx[i], 0.42, b0[i] + 0.15, bx[i] * 7, 0.8 * bk[i], 0.8 * bk[i], KIND.flash, 1, bolt[0], bolt[1], bolt[2], 1 - q * 5);   // (the muzzle's flash)
        put(bx[i], 0.3, bf[i], 0, (night ? BOLT.w : BOLT.w * 1.5) * bk[i], BOLT.l * (0.6 + 0.4 * Math.min(1, q * 6)), KIND.bolt, 0, bolt[0], bolt[1], bolt[2], (night ? (1 - q * q) * bk[i] : Math.min(1, (1 - q) * 4)));
      }
      for (let i = 0; i < SPARKS; i++) {
        const o = i * 8; if (sx[o + 6] >= sx[o + 7]) continue;
        sx[o + 6] += dt; sx[o + 4] -= 11 * dt; sx[o] += sx[o + 3] * dt; sx[o + 1] += sx[o + 4] * dt; sx[o + 2] += sx[o + 5] * dt - roll * 0.4;
        if (sx[o + 1] < 0.05 && sx[o + 4] < 0 && Math.abs(sx[o]) < 4.6) { sx[o + 1] = 0.05; sx[o + 4] *= -0.45; }
        const t = sx[o + 6] / sx[o + 7], s = 0.42 * (1 - t * 0.7); put(sx[o], sx[o + 1], sx[o + 2], sx[o + 6] * 7, s, s, KIND.spark, 1, sc[i * 3], sc[i * 3 + 1], sc[i * 3 + 2], 1 - t * t);
      }
      if (flash[1] > 0) { flash[0] += dt / 0.3; if (flash[0] >= 1) flash[1] = 0; else { const s = flash[1] * (0.7 + 0.5 * flash[0]); put(flash[2], flash[3], flash[4] - 0.1, flash[0] * 0.5, s, s, KIND.flash, 1, fc[0], fc[1], fc[2], (1 - flash[0]) * 0.9); } }
      geo.instanceCount = n; mesh.visible = glow.visible = n > 0;
      if (n) { upload(a.aP, n * 4); upload(a.aS, n * 4); upload(a.aC, n * 4); }
    },
    bolts: () => live,
    dispose() { geo.dispose(); mesh.material.dispose(); glow.material.dispose(); },
  };
}
