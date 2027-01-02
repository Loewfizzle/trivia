// PINBALL — THE LIGHT (docs/pinball.md "THE LIGHT"): one picture of a dark hangar with six bright strips (drawn in code) that every metal here mirrors, the one shader for steel, paint, plastic and glass,
// pure light (lines of light, lamps), and the output: the picture, then the glow of what is LIT, nothing else. No light here casts a live shadow: shadows are baked in the floor's own light picture.
// HOW MUCH A SPOT GLOWS rides in the picture's alpha (as in the alien runner): a solid thing writes it, a see-through one leaves it alone, pure light adds to it.
import * as THREE from 'three';

export const W = 457, H = 1120, NF = 4;   // (the table in mm · how many quick lights there are)
export const lin = hex => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/** everything the materials share. uRoom = how bright the table's own light is (1 = play) · uWash = a color over the whole table · uBeam = the tractor beam's light · uF* = the quick lights: a place + a reach, a color */
export const U = {
  uEnv: { value: null }, uPaint: { value: null }, uLight: { value: null }, uBeamT: { value: null }, uStreak: { value: null }, uEye: { value: V3() }, uT: { value: 0 }, uRoom: { value: 1 }, uWash: { value: V3() }, uBeam: { value: 0 }, uCheap: { value: 0 }, uSweep: { value: 0 },
  uFP: { value: Array.from({ length: NF }, () => new THREE.Vector4(0, 0, 0, 1)) }, uFC: { value: Array.from({ length: NF }, () => V3()) },
};
export const own = (o = {}) => ({ ...U, ...o });

// ---- THE HANGAR: 256 × 128, all directions round a spot; its smaller copies are blurred on purpose: the rougher a metal, the smaller the copy it mirrors
const STRIPS = [[-3.6, 0.3], [-2.05, 0.2], [-1.16, 0.15], [0.1, 0.14], [1.15, 0.17], [2.7, 0.28]], TURNED = 0.3;
function hangarAt(x, y, z) {
  // (the ceiling 1 up: six strips across it, turned a little; walls: dark steel with a pale band of far light; below: what a floor in the dark gives back)
  let r = 0.05, g = 0.068, b = 0.085; const far = Math.exp(-(((y - 0.16) / 0.1) ** 2)); r += far * 0.2; g += far * 0.25; b += far * 0.3;
  if (y > 0.02) {
    const px = x / y, pz = z / y, u = px * Math.cos(TURNED) + pz * Math.sin(TURNED), v = -px * Math.sin(TURNED) + pz * Math.cos(TURNED), fade = 1 / (1 + (u * u + v * v) * 0.02); r += 0.05 * y; g += 0.06 * y; b += 0.07 * y;
    for (const [c, w] of STRIPS) { const d = Math.abs(v - c), k = Math.max(0, Math.min(1, (w * 0.5 - d) / 0.05 + 0.5)), ends = Math.max(0, Math.min(1, (5.2 - Math.abs(u)) / 0.4)), halo = Math.exp(-d * d / (w * w * 3)) * 0.35; const e = (k * 7.5 + halo) * ends * fade; r += e * 0.93; g += e * 0.98; b += e; }
  } else { const k = Math.min(1, -y * 1.4); r = r * (1 - k) + 0.05 * k; g = g * (1 - k) + 0.085 * k; b = b * (1 - k) + 0.1 * k; }
  return [r, g, b];
}
export function hangar() {
  const w = 256, h = 128, F = [], dirs = (i, j, W2, H2) => { const a = ((i + 0.5) / W2 - 0.5) * Math.PI * 2, e = ((j + 0.5) / H2 - 0.5) * Math.PI, c = Math.cos(e); return [Math.cos(a) * c, Math.sin(e), Math.sin(a) * c]; };
  const top = new Float32Array(w * h * 3); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let c = [0, 0, 0]; for (const [u, v] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) hangarAt(...dirs(i + u, j + v, w, h)).forEach((q, k) => { c[k] += q / 4; }); top.set(c, (j * w + i) * 3); } F.push([w, h, top]);
  // (the blurred copies, each from the half-size picture: every direction weighed by how near it lies)
  const half = (() => { const W2 = 64, H2 = 32, o = new Float32Array(W2 * H2 * 3), D = []; for (let j = 0; j < H2; j++) for (let i = 0; i < W2; i++) { const d = dirs(i, j, W2, H2), a = Math.sqrt(1 - d[1] * d[1]); D.push([...d, a]); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) for (let k = 0; k < 3; k++) o[(j * W2 + i) * 3 + k] += top[((j * 4 + y) * w + i * 4 + x) * 3 + k] / 16; } return { o, D }; })();
  const sharp = [0, 420, 90, 26, 9, 3.4, 1.8, 1.2, 1];
  for (let l = 1, W2 = w / 2, H2 = h / 2; ; l++) { const o = new Float32Array(W2 * H2 * 3), p = sharp[l]; for (let j = 0; j < H2; j++) for (let i = 0; i < W2; i++) { const d = dirs(i, j, W2, H2); let s = 0, r = 0, g = 0, b = 0; for (let n = 0; n < half.D.length; n++) { const q = half.D[n], c = d[0] * q[0] + d[1] * q[1] + d[2] * q[2]; if (c < 0.2 && l < 5) continue; const t = Math.exp(p * (c - 1)) * q[3]; if (t < 1e-4) continue; s += t; r += half.o[n * 3] * t; g += half.o[n * 3 + 1] * t; b += half.o[n * 3 + 2] * t; } o[(j * W2 + i) * 3] = r / s; o[(j * W2 + i) * 3 + 1] = g / s; o[(j * W2 + i) * 3 + 2] = b / s; } F.push([W2, H2, o]); if (W2 === 1 && H2 === 1) break; W2 = Math.max(1, W2 >> 1); H2 = Math.max(1, H2 >> 1); }
  const pack = ([W2, H2, a]) => { const d = new Uint16Array(W2 * H2 * 4); for (let i = 0; i < W2 * H2; i++) { for (let k = 0; k < 3; k++) d[i * 4 + k] = THREE.DataUtils.toHalfFloat(a[i * 3 + k]); d[i * 4 + 3] = 15360; } return { data: d, width: W2, height: H2 }; }, M = F.map(pack);
  const t = new THREE.DataTexture(M[0].data, w, h, THREE.RGBAFormat, THREE.HalfFloatType); t.mipmaps = M; t.generateMipmaps = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; return t;
}
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
/** the fine lines brushed into steel: a small gray picture, long one way */
export function brushed() {
  const n = 256, d = new Uint8Array(n * n * 4); for (let j = 0; j < n; j++) { let v = 0.5; for (let i = 0; i < n * 2; i++) { const k = i % n; if (i % 64 === 0) v = v * 0.55 + 0.45 * hash(j * 31 + (i / 64 % 4) * 7); const a = hash(j * 31 + (Math.floor(k / 64)) * 7), b = hash(j * 31 + ((Math.floor(k / 64) + 1) % 4) * 7), t = (k % 64) / 64, s = t * t * (3 - 2 * t); v = a + (b - a) * s; const q = Math.round(255 * (0.2 + 0.6 * v + 0.2 * hash(k * 13 + j * 977))); d.set([q, q, q, 255], (j * n + k) * 4); } }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t;
}

// ---- THE SHADER
export const LIT = `
uniform sampler2D uEnv; uniform sampler2D uLight; uniform sampler2D uBeamT; uniform vec3 uEye; uniform float uT; uniform float uRoom; uniform vec3 uWash; uniform float uBeam; uniform float uCheap; uniform vec4 uFP[${NF}]; uniform vec3 uFC[${NF}];
vec3 pnEnv(vec3 d, float lod) { return textureLod(uEnv, vec2(atan(d.z, d.x) * 0.15915494 + 0.5, asin(clamp(d.y, -1.0, 1.0)) * 0.31830989 + 0.5), lod).rgb; }
vec2 pnAt(vec3 p) { return vec2(p.x / ${W}.0 + 0.5, -p.z / ${H}.0); }
vec3 pnScreen(vec3 c) { c = max(c, 0.0); c = clamp((c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(0.41666)) - 0.055, step(0.0031308, c)); }
/** light on a thing: its color, how much of a metal it is, how rough, how strongly it mirrors */
vec3 pnLit(vec3 p, vec3 n, vec3 col, float metal, float rough, float mirror) {
  vec3 v = normalize(uEye - p), r = reflect(-v, n); float nv = max(dot(n, v), 0.02); vec2 at = pnAt(p); vec3 L = texture2D(uLight, at).rgb * 2.0 * uRoom; float B = texture2D(uBeamT, at).r * uBeam;
  vec3 f0 = mix(vec3(0.045), col, metal), F = f0 + (max(vec3(1.0 - rough), f0) - f0) * pow(1.0 - nv, 5.0);
  vec3 c = col * (1.0 - metal) * (uCheap > 0.5 ? vec3(0.5, 0.56, 0.6) * (0.62 + 0.38 * n.y) : pnEnv(n, 6.0)) * (0.25 + 0.75 * L) * 1.15;
  c += pnEnv(r, uCheap > 0.5 ? 3.0 + rough * 3.0 : rough * 6.0) * F * (0.3 + 0.7 * L) * mirror;
  vec3 body = col * (1.0 - metal) + col * metal * 0.3; c += body * uWash * (0.25 + 0.55 * max(n.y, 0.0)) + F * uWash * 0.1; c += (body + F * 0.35) * B * vec3(0.1, 0.9, 1.1) * (0.4 + 0.6 * max(n.y, 0.0)) * 1.6;
  for (int i = 0; i < ${NF}; i++) { vec3 d = uFP[i].xyz - p; float q = dot(d, d) / (uFP[i].w * uFP[i].w); if (q > 9.0) continue; vec3 l = normalize(d), h = normalize(l + v); float a = 1.0 / (1.0 + 4.0 * q * q) * smoothstep(9.0, 4.0, q), nl = max(dot(n, l) * 0.85 + 0.15, 0.0); c += uFC[i] * a * (body * nl + F * pow(max(dot(n, h), 0.0), mix(90.0, 10.0, rough)) * 2.5); }
  return c; }
`;
/** see-through: what glows under it goes on glowing */
export const over = m => Object.assign(m, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
/** pure light: added to the picture and to its glow */
export const glowing = m => Object.assign(m, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor });
export const still = m => { m.frustumCulled = false; return m; };

const SOLID_V = `attribute vec4 aM; attribute vec2 aB; varying vec3 vC; varying vec4 vM; varying vec3 vN; varying vec3 vP; varying vec2 vB;
void main() { vC = color; vM = aM; vB = aB; mat4 M = modelMatrix;
  #ifdef USE_INSTANCING
  M = modelMatrix * instanceMatrix;
  #endif
  vec4 w = M * vec4(position, 1.0); vP = w.xyz; vN = mat3(M) * normal; gl_Position = projectionMatrix * viewMatrix * w; }`;
/** THE ONE SOLID: a corner's color + aM: metal, rough, glow, how strongly it is brushed (aB: along + across the brushing, mm). `uHot` = a color added to the whole piece, `uTint` = its color turned to this one */
export const solid = (o = {}, more = {}) => new THREE.ShaderMaterial({ vertexColors: true, vertexShader: SOLID_V, uniforms: own({ uHot: { value: V3() }, uTint: { value: new THREE.Vector4(1, 1, 1, 0) }, uGlowK: { value: 1 }, ...more }), fragmentShader: `${LIT} uniform sampler2D uStreak; uniform vec3 uHot; uniform vec4 uTint; uniform float uGlowK; varying vec3 vC; varying vec4 vM; varying vec3 vN; varying vec3 vP; varying vec2 vB;
void main() { vec3 n = normalize(vN); float k = 1.0, g = vM.z * uGlowK; if (vM.w > 0.0) { float s = texture2D(uStreak, vec2(vB.x * 0.004, vB.y * 0.11)).r; k = 1.0 + (s - 0.5) * 1.5 * vM.w; } vec3 col = mix(vC, uTint.rgb, uTint.a); vec3 c = pnLit(vP, n, col * mix(1.0, k, 0.5), vM.x, clamp(vM.y + (k - 1.0) * 0.12, 0.03, 1.0), k); c += col * g * 2.2 + uHot * (0.25 + col); gl_FragColor = vec4(pnScreen(c), min(1.0, g + dot(uHot, vec3(0.12)))); }`, ...o });

/** GLASS + clear plastic: nearly nothing where you look through it, bright where it bends: vertex color, aM.x = how much of it is always there, aM.y = how strong its edge is */
export const glass = (o = {}) => over(new THREE.ShaderMaterial({ vertexColors: true, vertexShader: SOLID_V, uniforms: own(), side: THREE.DoubleSide, fragmentShader: `${LIT} varying vec3 vC; varying vec4 vM; varying vec3 vN; varying vec3 vP; varying vec2 vB;
void main() { vec3 n = normalize(vN), v = normalize(uEye - vP); if (dot(n, v) < 0.0) n = -n; float f = pow(1.0 - dot(n, v), 3.0); vec3 r = pnEnv(reflect(-v, n), 1.0); r = min(r, vec3(0.5, 0.62, 0.68)); float s = max(r.r, r.b); float a = clamp(vM.x + vM.y * f + 0.06 * s * vM.x * 5.0, 0.0, 0.9); vec3 c = vC * (0.35 + 0.65 * uRoom) + r * 0.25 + uWash * 0.4; for (int i = 0; i < ${NF}; i++) { vec3 d = uFP[i].xyz - vP; float q = dot(d, d) / (uFP[i].w * uFP[i].w); c += uFC[i] / (1.0 + 6.0 * q * q) * 0.5; } gl_FragColor = vec4(pnScreen(c), a); }`, ...o }));

/** LINES OF LIGHT (walls, ramps' edges, rings, slingshots), all in one draw: color · aL = which group (its strength: uG), how far along (0 … 1), across (-1 … 1). A light that runs along a group: uRun (0 … 1, over 1 = none) */
export const GROUPS = 16;
export const lineMat = () => glowing(new THREE.ShaderMaterial({ vertexColors: true, side: THREE.DoubleSide, uniforms: { uG: { value: new Float32Array(GROUPS).fill(1) }, uRun: { value: new Float32Array(GROUPS).fill(9) }, uRoom: U.uRoom },
  vertexShader: `attribute vec3 aL; uniform float uG[${GROUPS}]; uniform float uRun[${GROUPS}]; varying vec3 vC; varying vec3 vL; varying float vR; void main() { int i = int(aL.x + 0.5); vC = color; vL = vec3(uG[i], aL.y, aL.z); vR = uRun[i]; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `varying vec3 vC; varying vec3 vL; varying float vR; void main() { float d = abs(vL.z), core = 1.0 - smoothstep(0.16, 0.34, d), soft = pow(1.0 - d, 2.5); float run = exp(-pow((vL.y - vR) * 11.0, 2.0)); float s = vL.x + run * 1.7; vec3 c = vC * (core * 0.95 + soft * 0.4) * s + vec3(core * max(0.0, s - 0.55) * 0.6); gl_FragColor = vec4(c, clamp((core * 0.55 + soft * 0.1) * s, 0.0, 1.0)); }` }));

// ---- THE OUTPUT
const QV = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const PICK = 'uniform sampler2D tMap; uniform vec2 uStep; varying vec2 vUv; vec3 g(vec2 o) { vec4 c = texture2D(tMap, vUv + o * uStep); return c.rgb * c.a; } void main() { gl_FragColor = vec4((g(vec2(-1.0, -1.0)) + g(vec2(1.0, -1.0)) + g(vec2(-1.0, 1.0)) + g(vec2(1.0, 1.0))) * 0.25, 1.0); }';
const BLUR = 'uniform sampler2D tMap; uniform vec2 uStep; varying vec2 vUv; void main() { vec3 c = texture2D(tMap, vUv).rgb * 0.227; c += (texture2D(tMap, vUv + uStep * 1.385).rgb + texture2D(tMap, vUv - uStep * 1.385).rgb) * 0.316; c += (texture2D(tMap, vUv + uStep * 3.231).rgb + texture2D(tMap, vUv - uStep * 3.231).rgb) * 0.07; gl_FragColor = vec4(c, 1.0); }';
const OUT = 'uniform sampler2D tMap; uniform sampler2D tA; uniform sampler2D tB; uniform vec2 uB; varying vec2 vUv; void main() { vec3 c = texture2D(tMap, vUv).rgb, b = texture2D(tA, vUv).rgb * uB.x; if (uB.y > 0.0) b += texture2D(tB, vUv).rgb * uB.y; gl_FragColor = vec4(c + b * (1.0 - c * 0.55), 1.0); }';
/** the picture (four samples a pixel) → its glow (a quarter of its size, then a tenth) → the screen. glow: 2 = both, 1 = the small one only */
export function createOutput(renderer) {
  const small = { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: THREE.HalfFloatType }, T = o => new THREE.WebGLRenderTarget(4, 4, o), main = T({ samples: 4, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }), a = T(small), a2 = T(small), b = T(small), b2 = T(small); main.texture.generateMipmaps = false;
  const mat = (f, u) => new THREE.ShaderMaterial({ vertexShader: QV, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false }), step = () => ({ tMap: { value: null }, uStep: { value: new THREE.Vector2() } }), pick = mat(PICK, step()), blur = mat(BLUR, step()), out = mat(OUT, { tMap: { value: main.texture }, tA: { value: a.texture }, tB: { value: b.texture }, uB: { value: new THREE.Vector2() } });
  const quad = still(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blur)), qs = new THREE.Scene(), qc = new THREE.Camera(); qs.add(quad); const pass = (m, from, to, x, y) => { quad.material = m; m.uniforms.tMap.value = from.texture; m.uniforms.uStep.value.set(x, y); renderer.setRenderTarget(to); renderer.render(qs, qc); };
  return { main, calls: 0, tris: 0,
    size(w, h) { main.setSize(w, h); const q = n => [Math.max(2, Math.round(w / n)), Math.max(2, Math.round(h / n))]; a.setSize(...q(5)); a2.setSize(...q(5)); b.setSize(...q(14)); b2.setSize(...q(14)); },
    draw(scene, cam, glow, back) {
      renderer.info.autoReset = false; renderer.info.reset(); renderer.setRenderTarget(main); renderer.setClearColor(back, 0); renderer.clear(); renderer.render(scene, cam); this.calls = renderer.info.render.calls; this.tris = renderer.info.render.triangles;
      pass(pick, main, a, 1.5 / main.width, 1.5 / main.height); pass(blur, a, a2, 1 / a.width, 0); pass(blur, a2, a, 0, 1 / a.height); if (glow > 1) { pass(blur, a, b2, 1.3 / b.width, 0); pass(blur, b2, b, 0, 1.3 / b.height); }
      quad.material = out; out.uniforms.uB.value.set(glow > 1 ? 0.8 : 1, glow > 1 ? 0.9 : 0); renderer.setRenderTarget(null); renderer.render(qs, qc);
    } };
}
