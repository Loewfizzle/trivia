// BOT BLITZ — MEGA BOT's LASER, the picture (docs/botblitz.md "MEGA BOT'S LASER"): a THICK ROUND BEAM IN THE AIR (P3D, the owner: a beam, never a lane painted on the road). It
// leaves the cannon over his shoulder, comes down to chest height and ENDS where the rules' reach ends (tuning.js#BEAM.far: about 3/4 of the way up the road you see), in a ragged
// burning tip. From this camera it runs straight up the screen and hides its own gap, so four things tell that it hangs + is round: rings of light racing along it (their lower half
// goes behind it), arcs that leap past its edges down to the road, two edges that wobble each on their own, and a dark rim between it and the wide dim light it throws on the road.
// A strip, the rings, the light on the road: three draws (+ the glow's twins); the arcs are fx.js's. DECORATION: engine.js#laserOf decides what it breaks.
import * as THREE from 'three';
import { BEND, ADDITIVE, still } from './glsl.js';
import { BEAM, FP } from './tuning.js';

const ROWS = 40, HALF = BEAM.half / FP, RINGS = 6;
/** where it ends (units ahead: the rules' own reach) · how high it hangs · how far its strip reaches past the end, for the sparks' own light */
export const TIP = BEAM.far / FP, HANG = 1.3;
/** the line it flies on: from the mouth uM (x, y, f) down to (uX, HANG); `k` = how far down it is */
const LINE = `uniform vec3 uM; uniform float uX; float kOf(float f) { return smoothstep(uM.z, 5.4, f); } vec2 lineAt(float f) { float k = kOf(f); return vec2(mix(uM.x, uX, k), mix(uM.y, ${HANG.toFixed(2)}, sqrt(k))); }`;
const NOISE = `float h1(float n) { return fract(sin(n * 12.9898) * 43758.5453); } float n1(float x) { float i = floor(x), t = fract(x); return mix(h1(i), h1(i + 1.0), t * t * (3.0 - 2.0 * t)); }`;

export function createBeam(S) {
  const strip = () => { const P = new Float32Array((ROWS + 1) * 2 * 3), I = []; for (let i = 0; i <= ROWS; i++) for (let s = 0; s < 2; s++) { const o = (i * 2 + s) * 3; P[o] = s * 2 - 1; P[o + 1] = i / ROWS; } for (let i = 0; i < ROWS; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(I); return g; };
  const geo = strip(), U = { uBend: S.uBend, uTime: S.uTime, uNight: S.uNight, uA: { value: 0 }, uM: { value: new THREE.Vector3() }, uX: { value: 0 } };
  const T = TIP.toFixed(2);
  // ---- THE BEAM: 2.1 units each way, its own edges are the fragment's (vQ: units from its middle, units ahead)
  const V = `${BEND} ${LINE} varying vec2 vQ; varying float vK; void main() { float f = mix(uM.z, ${T}, position.y); vec2 at = lineAt(f); vK = kOf(f); vQ = vec2(position.x * 2.1, f);
    gl_Position = projectionMatrix * viewMatrix * vec4(at.x + vQ.x, at.y - drop(f), -f, 1.0); }`;
  const mk = g => still(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, ...ADDITIVE, side: THREE.DoubleSide, vertexShader: V, fragmentShader: `precision highp float; uniform float uTime, uNight, uA; varying vec2 vQ; varying float vK; ${NOISE}
    void main() { float f = vQ.y, t = uTime, L = ${T};
      // (two edges, each with a life of its own: they lean, they bulge, they are never parallel to the rails)
      float mid = 0.13 * sin(f * 0.62 - t * 11.0), x = vQ.x - mid * vK, s = x < 0.0 ? 0.0 : 1.0;
      float bulge = 0.17 * sin(f * (0.86 + 0.2 * s) - t * (15.0 + 4.0 * s) + s * 2.1) + 0.13 * sin(f * (2.1 - 0.5 * s) - t * 27.0 + s * 4.4) + 0.2 * (n1(f * 1.7 - t * 21.0 + s * 57.0) - 0.5), grow = mix(0.42, 1.0, vK);
      float edge = (1.16 + bulge) * grow, d = abs(x) / edge;
      // (the tip: tongues of it burn out at different lengths, the middle ones reach furthest; hot white where they tear)
      float tongue = n1(vQ.x * 2.6 + 3.0 + floor(t * 17.0) * 1.7) * 0.6 + n1(vQ.x * 5.3 - floor(t * 23.0) * 2.3) * 0.4, end = L - 0.15 - 3.4 * tongue * (0.45 + 0.55 * min(1.0, d)) - 1.1 * d * d, tear = end - f; if (tear < 0.0 || d > 1.34) discard;
      float hot = 1.0 - smoothstep(0.0, 1.5, tear), core = 1.0 - smoothstep(0.33, 0.4, d * (1.0 + 0.12 * sin(f * 1.9 - t * 33.0)) - 0.12 * hot), body = 1.0 - smoothstep(0.93, 0.97, d), rim = smoothstep(0.93, 0.97, d) * (1.0 - smoothstep(1.24, 1.34, d));
      // (round: bright along its back, deep blue where it turns away; threads of light twist round it)
      vec3 c = mix(vec3(0.5, 0.95, 1.0), vec3(0.02, 0.34, 0.95), smoothstep(0.55, 0.95, d));
      float twist = fract(asin(clamp(x / edge, -1.0, 1.0)) * 0.6 + f * 0.17 - t * 3.1), thread = smoothstep(0.7, 0.86, twist) * (1.0 - smoothstep(0.92, 1.0, twist)); c = mix(c, vec3(0.8, 1.0, 1.0), 0.8 * thread * body);
      c = mix(c, vec3(1.0), core); c = mix(c, vec3(1.0, 0.98, 0.86), hot * 0.85 * body);
      ${g ? 'float a = uA * body * 0.34; gl_FragColor = vec4(mix(vec3(0.02, 0.32, 0.95), vec3(0.45, 0.85, 1.0), max(core * 0.7, hot)) * a, 0.0);' : 'c = mix(c, vec3(0.01, 0.05, 0.2), rim); float a = uA * max(body * 0.97, rim * 0.72); gl_FragColor = vec4(c * a, a);'} }` })));
  const mesh = mk(0), glow = mk(1); mesh.renderOrder = 5.6; glow.renderOrder = 5.6; mesh.visible = glow.visible = false;   // (under the gates' glass + their numbers: a sum is always read)
  // ---- THE ROAD UNDER IT: a wide dim light on both sides, darker right under the beam (it hangs over it), gone a little before the tip
  const halo = still(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, ...ADDITIVE, side: THREE.DoubleSide, vertexShader: `${BEND} ${LINE} varying vec2 vQ; void main() { float f = mix(uM.z, ${T} + 1.5, position.y); vQ = vec2(position.x * 4.3, f); gl_Position = projectionMatrix * viewMatrix * vec4(lineAt(f).x + vQ.x, 0.05 - drop(f), -f, 1.0); }`, fragmentShader: `precision highp float; uniform float uTime, uNight, uA; varying vec2 vQ; ${NOISE}
    void main() { float x = abs(vQ.x), f = vQ.y, l = 1.0 - smoothstep(1.2, 4.2, x), a = l * l * (0.5 + 0.2 * n1(f * 1.3 - uTime * 16.0)) * uA * smoothstep(0.9, 4.0, f) * (1.0 - smoothstep(${T} - 3.0, ${T} + 1.4, f)), under = 1.0 - smoothstep(1.35, 1.75, x);
      gl_FragColor = vec4(vec3(0.05, 0.42, 0.95) * a * (1.0 - 0.8 * under), max(a * mix(0.6, 0.0, uNight), under * 0.6 * uA * smoothstep(1.5, 5.0, f) * (1.0 - smoothstep(${T} - 4.0, ${T}, f)))); }` }))); halo.renderOrder = 2.2; halo.visible = false; mesh.add(halo);
  // ---- THE RINGS: upright round its line, racing to the tip; over the core their upper half is in front, the lower half is behind it
  const rg = new THREE.BufferGeometry(), rp = new Float32Array(RINGS * 12), ri = []; for (let i = 0; i < RINGS; i++) { [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, y], j) => rp.set([x, y, i / RINGS], (i * 4 + j) * 3)); ri.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2); } rg.setAttribute('position', new THREE.BufferAttribute(rp, 3)); rg.setIndex(ri);
  const mkR = g => still(new THREE.Mesh(rg, new THREE.ShaderMaterial({ uniforms: U, ...ADDITIVE, side: THREE.DoubleSide, vertexShader: `${BEND} ${LINE} uniform float uTime; varying vec2 vQ; varying float vA, vR; void main() { float go = fract(position.z + uTime * 1.35), f = mix(2.2, ${T} - 1.2, go), id = position.z * 40.0; vec2 at = lineAt(f); vR = (1.42 + 0.27 * sin(id * 2.7 + uTime * 9.0)) * mix(0.55, 1.0, kOf(f)); vQ = position.xy; vA = smoothstep(0.0, 0.12, go) * (1.0 - smoothstep(0.86, 1.0, go));
      vec2 q = position.xy * vR * 1.12, l = vec2(q.x + 0.2 * q.y * sin(id), q.y); gl_Position = projectionMatrix * viewMatrix * vec4(at.x + l.x, at.y + l.y - drop(f), -f - 0.35 * q.x * sin(id * 1.3), 1.0); }`, fragmentShader: `precision highp float; uniform float uNight, uA; varying vec2 vQ; varying float vA, vR;
    void main() { float d = length(vQ) * 1.12, b = 1.0 - smoothstep(0.075, 0.095, abs(d - 1.0)), w = 1.0 - smoothstep(0.03, 0.05, abs(d - 1.0)); float behind = vQ.y < 0.12 ? 1.0 - smoothstep(0.86, 0.94, abs(vQ.x) * 1.12 * vR / 1.16) : 0.0;
      float a = b * vA * uA * (1.0 - behind); if (a < 0.01) discard; vec3 c = mix(vec3(0.0, 0.16, 0.62), vec3(0.62, 0.97, 1.0), w); ${g ? 'gl_FragColor = vec4(vec3(0.1, 0.6, 1.0) * a * w * 0.7, 0.0);' : 'gl_FragColor = vec4(c * a, a);'} }` })));
  const rings = mkR(0), ringsG = mkR(1); rings.renderOrder = ringsG.renderOrder = 5.7; rings.visible = ringsG.visible = false; mesh.add(rings); glow.add(ringsG);
  const all = [mesh, glow, halo, rings, ringsG];
  return {
    mesh, glow,
    /** THIS FRAME: from (x, y, f) = his cannon's mouth, along the road at `at`, `a` 0 … 1 (0 = it is off) */
    frame(x, y, f, at, a) { for (const m of all) m.visible = a > 0.01; U.uA.value = a; U.uM.value.set(x, y, f); U.uX.value = at; },
    warm() { for (const m of all) m.visible = true; U.uA.value = 0.01; return () => { for (const m of all) m.visible = false; }; },
    dispose() { geo.dispose(); rg.dispose(); for (const m of all) m.material.dispose(); },
  };
}
/** the half width the rules cut (units): the arcs + the light fill it */
export const CUT = HALF;
