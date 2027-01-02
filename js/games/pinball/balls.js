// PINBALL — THE BALLS (docs/pinball.md "THE BALL"): bright chrome. It mirrors the hangar's strips above and the floor it rolls over below, has a white rim and a black shadow where it touches: the brightest
// thing that moves, never dark. Drawn after everything but the sparks over the upper half, whatever stands before it: a ball is never covered.
import * as THREE from 'three';
import { LIT, own, still, over, W, H } from './kit.js';
import { TABLE } from './tuning.js';
import { STREAK } from './frame.js';
import { PX, PZ } from './shapes.js';

const R = TABLE.ball, BUMP = [[19.5, 25], [40, 25], [29.5, 31.5]].map(p => `vec2(${PX(p[0]).toFixed(1)}, ${PZ(p[1]).toFixed(1)})`);
export function createBalls(scene) {
  const uSpin = { value: 0 }, V = 'varying vec3 vN; varying vec3 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }';
  const F = `${LIT} uniform sampler2D uPaint; uniform float uSpin; varying vec3 vN; varying vec3 vP;
void main() { vec3 n = normalize(vN), v = normalize(uEye - vP), r = reflect(-v, n); float nv = clamp(dot(n, v), 0.0, 1.0), cs = cos(uSpin), sn = sin(uSpin); vec3 e = mat3(viewMatrix) * n; vec2 q = vec2(e.x * cs - e.y * sn, e.x * sn + e.y * cs);
  // (what it mirrors stands still on its face, so it never looks painted on: a pale ceiling, a thin dark line of far walls, the real floor under it, one small hot spot)
  float h = q.y + 0.2 * q.x * q.x; vec2 at = clamp(pnAt(vP + r * (vP.y + 2.0) / max(0.2, -r.y)), 0.0, 1.0); vec3 low = textureLod(uPaint, at, 4.4).rgb; low = vec3(0.045, 0.125, 0.15) * (0.6 + 2.6 * smoothstep(-0.2, -0.85, h)) + low * low * texture2D(uLight, at).rgb * 7.0;
  vec3 top = mix(vec3(0.1, 0.125, 0.145), vec3(0.62, 0.68, 0.72), smoothstep(0.0, 0.7, h)) + vec3(0.5, 0.54, 0.56) * smoothstep(0.14, 0.18, h - 0.2 * q.x) * smoothstep(0.42, 0.38, h - 0.2 * q.x) + pnEnv(r, 4.0) * 0.05; vec3 c = mix(low, top, smoothstep(-0.16, 0.04, h)); c *= 1.0 - 0.8 * exp(-pow((h + 0.1) / 0.2, 2.0)); c += vec3(0.1, 0.5, 0.6) * exp(-pow((h + 0.44) / 0.05, 2.0)) * smoothstep(0.75, 0.1, abs(q.x + 0.1)) * 0.8;
  for (int i = 0; i < 3; i++) { vec2 b = (i == 0 ? ${BUMP[0]} : i == 1 ? ${BUMP[1]} : ${BUMP[2]}) - vP.xz; float far = length(b); vec2 m = q - normalize(vec2(b.x, -b.y)) * 0.66; c = mix(c, vec3(0.75, 0.05, 0.05), exp(-dot(m, m) / 0.045) * smoothstep(190.0, 50.0, far) * 0.85); } vec2 s = q - vec2(-0.24, 0.42); c += vec3(3.2) * exp(-dot(s, s) / 0.014);
  for (int i = 0; i < 4; i++) { vec3 d = uFP[i].xyz - vP; float q2 = dot(d, d) / (uFP[i].w * uFP[i].w); c += uFC[i] / (1.0 + 4.0 * q2 * q2) * (0.08 + pow(max(dot(r, normalize(d)), 0.0), 14.0) * 1.4); } c += uWash * 0.06 + vec3(0.06, 0.5, 0.6) * uBeam * texture2D(uBeamT, pnAt(vP)).r * (0.15 + 0.85 * (1.0 - nv));
  float rim = smoothstep(0.42, 0.28, nv) * (0.42 + 0.58 * smoothstep(-0.75, 0.35, q.y - q.x * 0.8)); c = mix(c, vec3(1.6, 1.68, 1.72), rim * 0.94); gl_FragColor = vec4(pnScreen(c * 1.25), 0.07 * rim + 0.16 * exp(-dot(s, s) / 0.02)); }`;
  const mat = new THREE.ShaderMaterial({ transparent: true, blending: THREE.NoBlending, depthFunc: THREE.AlwaysDepth, uniforms: own({ uSpin }), vertexShader: V, fragmentShader: F }), under = mat.clone(); under.uniforms = mat.uniforms; under.depthFunc = THREE.LessEqualDepth;   // (only a lost ball goes under something: the apron)
  const shade = over(new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vQ; void main() { vQ = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', uniforms: { uA: { value: 1 } }, fragmentShader: 'varying vec2 vQ; void main() { float d = length(vQ); gl_FragColor = vec4(0.005, 0.01, 0.015, 0.92 * (1.0 - smoothstep(0.36, 1.0, d))); }' }));
  const streakMat = over(new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'attribute vec2 k; varying vec2 vK; void main() { vK = k; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 vK; void main() { gl_FragColor = vec4(0.86, 0.95, 1.0, vK.y * (1.0 - vK.x * vK.x)); }' }));
  const ballGeo = new THREE.SphereGeometry(R, 32, 24), shadeGeo = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), add = (g, m, o) => { const e = still(new THREE.Mesh(g, m)); e.renderOrder = o; e.visible = false; scene.add(e); return e; };
  const balls = [0, 1].map(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(18), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('k', new THREE.BufferAttribute(new Float32Array(12), 2).setUsage(THREE.DynamicDrawUsage)); g.setIndex([0, 1, 3, 0, 3, 2, 2, 3, 5, 2, 5, 4]); return { b: add(ballGeo, mat, 4.5), s: add(shadeGeo, shade, 2), k: add(g, streakMat, 3), up: 0, was: [] }; });
  /** THE STREAK: a fast ball's own last two pictures, soft and pale */
  function streak(o, x, y, z, v, on) {
    const W2 = o.was, far = W2.length && Math.abs(W2[0][0] - x) + Math.abs(W2[0][2] - z) > 190; if (!on || far) { W2.length = 0; o.k.visible = false; if (!on) return; }
    const a = Math.max(0, Math.min(1, (v - STREAK.from) / (STREAK.full - STREAK.from))) * STREAK.most; o.k.visible = a > 0 && W2.length === 2;
    if (o.k.visible) { const A = o.k.geometry.attributes, q = A.position.array, k = A.k.array; for (let i = 0; i < 3; i++) { const c = i ? W2[i - 1] : null, cx = c ? c[0] : x, cy = c ? c[1] : y, cz = c ? c[2] : z, s = i > 1 ? W2[0] : null, sx = s ? s[0] : x, sz = s ? s[2] : z, e = i === 0 ? W2[0] : W2[1], dx = e[0] - sx, dz = e[2] - sz, l = Math.sqrt(dx * dx + dz * dz) || 1, w = R * (0.96 - 0.2 * i); for (let j = 0; j < 2; j++) { const u = j ? -1 : 1, n = i * 2 + j; q[n * 3] = cx + u * w * dz / l; q[n * 3 + 1] = cy; q[n * 3 + 2] = cz - u * w * dx / l; k[n * 2] = u; k[n * 2 + 1] = a * (1 - i / 2); } } A.position.needsUpdate = A.k.needsUpdate = true; }
    const p = W2.length === 2 ? W2.pop() : [0, 0, 0]; p[0] = x; p[1] = y; p[2] = z; W2.unshift(p);
  }
  return { balls, mat, under, streak, spin: uSpin, R };
}
