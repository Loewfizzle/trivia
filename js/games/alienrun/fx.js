// THE ALIEN RUNNER — THE EFFECTS (R3 — docs/alienrun.md "THE EFFECTS"): ONE pool, one draw + its glow. Sparks are real things in space: they fly away from where the blow came from,
// arc, fall, bounce on the road, stretch with their speed and cool from white to pale gold. Dust, chunks, a shield's glass, a ring on the ground, a short light on the road.
// They fly BACK and SIDEWAYS; nothing solid rises above his knees; dust is gone in 0.35 s. The road runs under them: what lies on it goes with it.
import * as THREE from 'three';
import { hx, own, CEL, light, still } from './look.js';

export const SPARK = 0, DUST = 1, CHUNK = 2, RING = 3, POOL = 4, POP = 5;
const N = 220, G = 14;
const V = `attribute vec4 aP; attribute vec4 aV; attribute vec4 aC; attribute vec2 aK; varying vec2 vQ; varying vec4 vC; varying vec2 vK; varying float vD;
void main() { vQ = position.xy * 2.0; vC = aC; vK = aK; vec4 v = viewMatrix * vec4(aP.xyz, 1.0); float s = aP.w, k = aK.x;
  if (k < 0.5) { vec4 b = viewMatrix * vec4(aP.xyz - aV.xyz * 0.032, 1.0); vec2 d = v.xy / -v.z - b.xy / -b.z; float l = length(d); d = l > 1e-5 ? d / l : vec2(0.0, 1.0); vec4 c = mix(b, v, position.y + 0.5); c.xy += (vec2(-d.y, d.x) * position.x * (0.35 + 0.65 * (position.y + 0.5)) + d * position.y) * s; v = c; }
  else if (k > 2.5 && k < 4.5) { v = viewMatrix * vec4(aP.x + position.x * 2.0 * s, aP.y, aP.z - position.y * 2.0 * s, 1.0); }
  else { float a = aV.w, c = cos(a), q = sin(a); v.xy += mat2(c, q, -q, c) * position.xy * 2.0 * s; }
  vD = -v.z; gl_Position = projectionMatrix * v; }`;
const F = glow => `${CEL} varying vec2 vQ; varying vec4 vC; varying vec2 vK; varying float vD;
void main() { float k = vK.x, d = length(vQ), w = fwidth(d) + 0.01, a = 0.0, g = 0.0; vec3 c = vC.rgb;
  if (k < 0.5) { float e = 1.0 - smoothstep(0.55, 1.0, abs(vQ.x)); a = e * smoothstep(-1.0, 0.2, vQ.y); c = mix(c, vec3(1.0), 0.6 * e * smoothstep(0.0, 1.0, vQ.y)); g = a * 0.9; a *= vC.a; }
  else if (k < 1.5) { float n = sin(atan(vQ.y, vQ.x) * 5.0 + vK.y * 40.0) * 0.09, r = d + n; a = (1.0 - smoothstep(0.86 - w, 0.86 + w, r)) * vC.a; c = mix(c, c * 1.16, step(0.1, vQ.y + vQ.x * 0.5)); }
  else if (k < 2.5) { float s = 3.0 + floor(vK.y * 3.0), t = atan(vQ.y, vQ.x), p = 6.2832 / s, r = cos(floor(0.5 + t / p) * p - t) * d * 1.9, e = fwidth(r) + 0.01; a = 1.0 - smoothstep(1.0 - e, 1.0 + e, r); c = mix(c * (vQ.x + vQ.y > 0.1 ? 1.45 : 1.0), vec3(0.043, 0.063, 0.157), smoothstep(0.82, 0.9, r) * step(vC.a, 0.99)); a *= step(0.02, vC.a); if (vC.a > 0.99) g = 0.3 * a; }
  else if (k < 3.5) { a = smoothstep(vK.y - w, vK.y + w, d) * (1.0 - smoothstep(1.0 - w * 2.0, 1.0, d)) * vC.a; }
  else if (k < 4.5) { float q = max(0.0, 1.0 - d); gl_FragColor = vec4(c * q * q * vC.a, 0.0); ${glow ? 'discard;' : 'return;'} }
  else { float r = smoothstep(vK.y - w, vK.y + w, d) * (1.0 - smoothstep(1.0 - w * 2.0, 1.0, d)); a = r * vC.a; g = a; }
  ${glow ? 'if (g < 0.01) discard; gl_FragColor = vec4(0.0, 0.0, 0.0, g);' : 'if (a < 0.004) discard; gl_FragColor = vec4(c * a, a);'} }`;

export function createFx(scene) {
  const g = new THREE.InstancedBufferGeometry(), base = new THREE.PlaneGeometry(1, 1); g.index = base.index; g.setAttribute('position', base.attributes.position);
  const A = (n, s) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; }, aP = A('aP', 4), aV = A('aV', 4), aC = A('aC', 4), aK = A('aK', 2); g.instanceCount = 0;
  const m = still(new THREE.Mesh(g, light(new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F(false), uniforms: own(), side: THREE.DoubleSide }))));
  const gm = over2(new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F(true), uniforms: own(), side: THREE.DoubleSide })), glow = still(new THREE.Mesh(g, gm)); m.renderOrder = 8; glow.renderOrder = 9; scene.add(m, glow);
  // x y z · vx vy vz · age life · size grow · r g b a · kind extra · angle spin
  const W = 18, D = new Float32Array(N * W), on = new Uint8Array(N); let at = 0, dice = 9, few = 1; const rnd = () => { dice = (dice * 48271) % 2147483647; return dice / 2147483647; }, sway = () => rnd() * 2 - 1;
  function add(kind, x, y, z, vx, vy, vz, life, size, grow, rgb, a, extra = rnd(), spin = 0) { const o = at * W; on[at] = 1; D[o] = x; D[o + 1] = y; D[o + 2] = z; D[o + 3] = vx; D[o + 4] = vy; D[o + 5] = vz; D[o + 6] = 0; D[o + 7] = life; D[o + 8] = size; D[o + 9] = grow; D[o + 10] = rgb[0]; D[o + 11] = rgb[1]; D[o + 12] = rgb[2]; D[o + 13] = a; D[o + 14] = kind; D[o + 15] = extra; D[o + 16] = rnd() * 6; D[o + 17] = spin; at = (at + 1) % N; }
  const GOLD = hx(0xffe9a0), GLASS = hx(0xbfe6ff), n = k => Math.max(1, Math.round(k * few));
  return {
    m, glow, rnd, sway, tier(t) { glow.visible = t > 0; few = t > 1 ? 1 : t > 0 ? 0.7 : 0.45; },
    /** `k` sparks from a place, away along (dx, dz), `f` = how hard */
    sparks(k, x, y, z, dx, dz, f = 1) { for (let i = n(k); i > 0; i--) { const s = (3 + rnd() * 6.5) * f; add(SPARK, x + sway() * 0.08, y + sway() * 0.1, z, dx * s + sway() * 2.4 * f, (1.2 + rnd() * 4.6) * f, dz * s * 0.8 + rnd() * 2.5 * f, 0.34 + rnd() * 0.4, 0.045 + rnd() * 0.035, 0, GOLD, 1); } },
    dust(k, x, z, rgb, f = 1) { for (let i = n(k); i > 0; i--) { const a = i / n(k) * 6.283 + rnd(), s = (1.5 + rnd() * 1.4) * f; add(DUST, x + Math.cos(a) * 0.16, 0.07 + rnd() * 0.07, z + Math.sin(a) * 0.12, Math.cos(a) * s, 0.35 + rnd() * 0.5, Math.sin(a) * s * 0.7, 0.24 + rnd() * 0.11, 0.09 + rnd() * 0.06, 0.55, rgb, 0.92, rnd(), sway() * 2); } },
    ring(x, y, z, rgb, r, life = 0.3, a = 0.85) { add(RING, x, y, z, 0, 0, 0, life, 0.25, r / life, rgb, a, 0.72); },
    /** pieces of what he ran into: low, back + sideways */
    chunks(k, x, y, z, dx, rgb) { for (let i = n(k); i > 0; i--) { const u = 0.7 + rnd() * 0.5; add(CHUNK, x + sway() * 0.35, y * rnd(), z, dx * 2 + sway() * 4.2, 0.8 + rnd() * 2.1, 1 + rnd() * 4, 0.5 + rnd() * 0.25, 0.07 + rnd() * 0.09, 0, [rgb[0] * u, rgb[1] * u, rgb[2] * u], 0.9, rnd(), sway() * 14); } },
    glass(k, x, y, z, dx) { for (let i = n(k); i > 0; i--) add(CHUNK, x + sway() * 0.4, y + sway() * 0.5, z + 0.1, dx * 2 + sway() * 5, rnd() * 2.4, 1.5 + rnd() * 4, 0.3 + rnd() * 0.24, 0.05 + rnd() * 0.07, 0, GLASS, 1, rnd(), sway() * 16); },
    pool(x, y, z, rgb, r, life, a = 1) { add(POOL, x, y, z, 0, 0, 0, life, r, 0, rgb, a); },
    pop(x, y, z, rgb, big) { add(POP, x, y, z, 0, 0, 0, big ? 0.22 : 0.18, big ? 0.3 : 0.12, big ? 4.2 : 2.6, rgb, big ? 0.7 : 0.7, 0.8); for (let i = big ? n(9) : 3; i > 0; i--) { const a = rnd() * 6.283, s = (big ? 4 : 2.6) * (0.6 + rnd() * 0.6); add(SPARK, x, y, z, Math.cos(a) * s, Math.sin(a) * s, rnd() * 2, 0.14 + rnd() * 0.1, big ? 0.05 : 0.035, 0, rgb, 1); } },
    clear() { on.fill(0); },
    /** one frame: `v` = how fast the road runs (m/s), `ground` = where it lies (null: there is none) */
    step(dt, v, ground) {
      let c = 0; const p = aP.array, q = aV.array, r = aC.array, e = aK.array;
      for (let i = 0; i < N; i++) {
        if (!on[i]) continue; const o = i * W; D[o + 6] += dt; const t = D[o + 6] / D[o + 7]; if (t >= 1) { on[i] = 0; continue; } const kind = D[o + 14];
        D[o] += D[o + 3] * dt; D[o + 1] += D[o + 4] * dt; D[o + 2] += D[o + 5] * dt; D[o + 16] += D[o + 17] * dt; D[o + 8] += D[o + 9] * dt;
        if (kind === SPARK || kind === CHUNK) { D[o + 4] -= G * dt; if (ground != null && D[o + 1] < ground + 0.03 && D[o + 4] < 0) { D[o + 1] = ground + 0.03; D[o + 4] *= -0.46; D[o + 3] *= 0.7; D[o + 5] += (v * 0.55 - D[o + 5]) * 0.5; D[o + 17] *= 0.6; } }
        else if (kind === DUST) { D[o + 3] *= Math.exp(-dt * 5); D[o + 5] += (v * 0.28 - D[o + 5]) * Math.min(1, dt * 5); } else if (kind === RING || kind === POOL) D[o + 2] += v * dt * (kind === RING ? 0.35 : 0.1);
        const a = c * 4, k = c * 2, fade = kind === SPARK ? 1 - t * t : kind === CHUNK ? 1 : kind === DUST ? 1 - smooth(t) : 1 - t; p[a] = D[o]; p[a + 1] = D[o + 1]; p[a + 2] = D[o + 2]; p[a + 3] = kind === CHUNK || kind === SPARK ? D[o + 8] * Math.min(1, (1 - t) * 4) : D[o + 8]; q[a] = D[o + 3]; q[a + 1] = D[o + 4]; q[a + 2] = D[o + 5]; q[a + 3] = D[o + 16];
        const hot = kind === SPARK ? Math.max(0, 1 - t * 2.2) : 0; r[a] = D[o + 10] + (1 - D[o + 10]) * hot; r[a + 1] = D[o + 11] + (1 - D[o + 11]) * hot; r[a + 2] = D[o + 12] + (1 - D[o + 12]) * hot; r[a + 3] = kind === CHUNK ? D[o + 13] : D[o + 13] * fade; e[k] = kind; e[k + 1] = kind === RING || kind === POP ? D[o + 15] + (0.97 - D[o + 15]) * t : D[o + 15]; c++;
      }
      g.instanceCount = c; m.visible = c > 0; glow.visible = c > 0 && few > 0.5; if (c) for (const a of [aP, aV, aC, aK]) a.needsUpdate = true;
    },
    /** one of everything, at its real size in front of the camera (an effect too small to see warms nothing: the first real one then cost two frames) */
    warm(on2, x = 0, y = 0, z = 0) { this.clear(); if (on2) { this.sparks(12, x, y, z, 0, 0, 0.2); this.dust(6, x, z, GLASS, 0.3); this.ring(x, y, z, GLASS, 2); this.chunks(6, x, y, z, 0, GLASS); this.glass(6, x, y, z, 0); this.pool(x, y, z, GLASS, 2, 1); this.pop(x, y, z, GLASS, true); } this.step(0.03, 0, null); },
  };
}
const smooth = x => x * x * (3 - 2 * x);
const over2 = m => Object.assign(m, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor });
