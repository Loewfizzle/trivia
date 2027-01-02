// PINBALL — THE BALLS (docs/pinball.md "THE BALL"): bright chrome. It mirrors the hangar's strips above and the floor it rolls over below, has a white rim and a black shadow where it touches: the brightest
// thing that moves, never dark. Drawn after everything but the sparks over the upper half, whatever stands before it: a ball is never covered.
import * as THREE from 'three';
import { LIT, own, still, over, W, H } from './kit.js';
import { TABLE } from './tuning.js';
import { STREAK } from './frame.js';

const R = TABLE.ball;
export function createBalls(scene) {
  const uSpin = { value: 0 }, V = 'varying vec3 vN; varying vec3 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }';
  const F = `${LIT} uniform sampler2D uPaint; uniform float uSpin; varying vec3 vN; varying vec3 vP;
void main() { vec3 n = normalize(vN), v = normalize(uEye - vP), r = reflect(-v, n); float nv = clamp(dot(n, v), 0.0, 1.0); float cs = cos(uSpin), sn = sin(uSpin); vec3 rs = vec3(r.x * cs - r.y * sn, r.x * sn + r.y * cs, r.z);
  vec3 up = pnEnv(rs, 0.6); up = up / (1.0 + up * 0.16); vec2 at = pnAt(vP + r * (vP.y + 2.0) / max(0.16, -r.y)); vec3 low = textureLod(uPaint, clamp(at, 0.0, 1.0), 4.2).rgb; low = low * low * texture2D(uLight, clamp(at, 0.0, 1.0)).rgb * 15.0 + vec3(0.05, 0.075, 0.085);
  vec3 sky = vec3(0.13, 0.17, 0.2) + vec3(0.24, 0.28, 0.3) * smoothstep(0.05, 1.0, rs.y); vec3 c = mix(up * 1.05 + sky, low, smoothstep(0.03, -0.05, rs.y)) * (1.0 - 0.72 * exp(-pow((rs.y - 0.015) / 0.075, 2.0)));
  for (int i = 0; i < 4; i++) { vec3 d = uFP[i].xyz - vP; float q = dot(d, d) / (uFP[i].w * uFP[i].w); c += uFC[i] / (1.0 + 4.0 * q * q) * (0.15 + pow(max(dot(r, normalize(d)), 0.0), 14.0) * 2.0); } c += uWash * 0.5 + vec3(0.1, 0.9, 1.0) * uBeam * texture2D(uBeamT, pnAt(vP)).r * (0.3 + 0.7 * (1.0 - nv));
  float rim = smoothstep(0.43, 0.3, nv); c = mix(c, vec3(1.5, 1.6, 1.65), rim * 0.92); gl_FragColor = vec4(pnScreen(c * 1.25), 0.06 * rim + 0.1 * smoothstep(1.5, 5.0, up.g)); }`;
  const mat = new THREE.ShaderMaterial({ transparent: true, blending: THREE.NoBlending, depthFunc: THREE.AlwaysDepth, uniforms: own({ uSpin }), vertexShader: V, fragmentShader: F }), under = mat.clone(); under.uniforms = mat.uniforms; under.depthFunc = THREE.LessEqualDepth;   // (only a lost ball goes under something: the apron)
  const shade = over(new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vQ; void main() { vQ = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', uniforms: { uA: { value: 1 } }, fragmentShader: 'varying vec2 vQ; void main() { float d = length(vQ); gl_FragColor = vec4(0.005, 0.01, 0.015, 0.92 * (1.0 - smoothstep(0.42, 1.0, d))); }' }));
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
