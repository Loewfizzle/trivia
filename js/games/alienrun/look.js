// THE ALIEN RUNNER — THE LOOK KIT (R3 — docs/alienrun.md "THE LOOK"): comic light in three steps, the dark outline, the soft glow, the one output every stage goes through.
// The scene's target holds DISPLAY colors (0 … 1 as the screen shows them): every color here is written the way it is seen, nothing is converted twice.
// THE GLOW rides in the picture's own alpha: a pixel says how much it glows (0 = nothing), so what stands before a light hides its glow too, without a second drawing.
import * as THREE from 'three';

export const hx = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
export const v3 = h => new THREE.Vector3(...hx(h));
export const DARK = 0x0b1028, SKY_RIM = 0x6f8fd8;
/** what every material here shares: the sun (from the upper right; moon.js#LIGHT is the same direction on the ground: change both), the haze, the outline's width (meters per meter
 *  of distance), the pixels of a point, the clock */
export const U = { uSun: { value: new THREE.Vector3(0.72, 0.62, 0.31).normalize() }, uFogC: { value: new THREE.Vector3() }, uFog: { value: new THREE.Vector2(85, 150) }, uPt: { value: 0.003 }, uPx: { value: 3 }, uT: { value: 0 }, uEye: { value: new THREE.Vector3() }, uLine: { value: 1 } };   // (uLine: 0 = the outline stays dark before the sky too: in the beam, on the screens)
export const own = (o = {}) => ({ ...U, ...o });

export const SHOW = `vec3 arShow(vec3 c) { c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(0.41666)) - 0.055, step(0.0031308, c)); }`;
export const CEL = `uniform vec3 uSun; uniform vec3 uFogC; uniform vec2 uFog; uniform float uT;
vec3 arCel(vec3 c, float l) { float w = fwidth(l) + 0.012, a = smoothstep(-w, w, l - 0.04), b = smoothstep(-w, w, l - 0.56); return mix(mix(c * vec3(0.45, 0.48, 0.72) + vec3(0.0, 0.004, 0.03), c * 0.93, a), c * 1.08 + 0.045, b); }
vec3 arFog(vec3 c, float d) { return mix(c, uFogC, smoothstep(uFog.x, uFog.y, d)); }`;

/** a material of three.js (the blocks of the other stages): its colors as the screen shows them, no glow */
export function shown(mat) {
  mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${SHOW}`).replace('#include <colorspace_fragment>', `gl_FragColor.rgb = arShow(gl_FragColor.rgb);${mat.transparent ? '' : ' gl_FragColor.a = 0.0;'}`); };
  mat.customProgramCacheKey = () => `ar${mat.transparent ? 1 : 0}`; if (mat.transparent) over(mat); return mat;
}
/** see-through, but the glow under it stays as it is */
export const over = m => Object.assign(m, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
/** the same with the color already multiplied (alpha 0 = pure light) */
export const light = m => Object.assign(over(m), { blendSrc: THREE.OneFactor });

const CEL_V = `attribute vec4 aC; varying vec4 vC; varying vec3 vN; varying vec3 vW; varying float vD; uniform float uT;
#ifdef ARMS
attribute float aK;
#endif
#ifdef HEAD
attribute float aK; attribute float aH;
#endif
void main() {
  vec3 p = position, n = normal;
  #ifdef ARMS
  { // (no rig: a mask says how much of a corner is arm; each arm swings about its own shoulder)
    float r = step(127.5, aK), k = (aK - r * 128.0) / 127.0, s = r > 0.5 ? -1.0 : 1.0, ph = uT * 11.0 + r * 2.1 + instanceMatrix[3].x;
    float a = k * s * (0.55 + 0.75 * sin(ph)), c = cos(a), q = sin(a); vec3 o = vec3(0.27 * s, 1.36, -0.42); p -= o; p.xy = mat2(c, q, -q, c) * p.xy; n.xy = mat2(c, q, -q, c) * n.xy; p.z += k * 0.12 * cos(ph); p += o; }
  #endif
  #ifdef HEAD
  { float a = aK / 255.0 * aH, c = cos(a), q = sin(a); p.z -= HEAD; p.xz = mat2(c, -q, q, c) * p.xz; n.xz = mat2(c, -q, q, c) * n.xz; p.z += HEAD; }   // (her head + neck turn about the foot of the neck)
  #endif
  #ifdef USE_INSTANCING
  mat4 M = modelMatrix * instanceMatrix;
  #else
  mat4 M = modelMatrix;
  #endif
  vec4 w = M * vec4(p, 1.0); vW = w.xyz; vec3 sx = vec3(dot(M[0].xyz, M[0].xyz), dot(M[1].xyz, M[1].xyz), dot(M[2].xyz, M[2].xyz)); vN = mat3(M) * (n / sx); vC = aC; vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; }`;
const CEL_F = `${CEL} varying vec4 vC; varying vec3 vN; varying vec3 vW; varying float vD; uniform vec3 uRim; uniform float uFlash; uniform vec3 uEye; uniform vec3 uShade;
void main() { vec3 n = normalize(vN), v = normalize(uEye - vW); float g = vC.a > 1.5 ? smoothstep(0.2, 0.9, sin(uT * 2.4 + floor(vW.x * 0.2) * 2.0)) * 0.9 + 0.05 : vC.a; vec3 c = mix(arCel(vC.rgb, dot(n, uSun)), vC.rgb * (vC.a > 1.5 ? 0.4 + 0.6 * g : 1.0), step(0.02, vC.a));
  #ifdef SHADED
  { float l = dot(n, uSun), w = fwidth(l) + 0.012; c = mix(vC.rgb * uShade + vec3(0.0, 0.004, 0.02), c, max(smoothstep(-w, w, l - 0.04), step(0.02, vC.a))); }
  #endif
  #ifdef RIM
  { float r = 1.0 - max(dot(n, v), 0.0), w = fwidth(r) + 0.01; c = mix(c, uRim, smoothstep(-w, w, r - 0.66) * step(vC.a, 0.02) * smoothstep(-0.1, 0.2, n.y + n.x * 0.6)); }
  #endif
  c = mix(c, vec3(1.0), uFlash); float f = smoothstep(uFog.x, uFog.y, vD); gl_FragColor = vec4(mix(c, uFogC, f), g * (1.0 - f)); }`;
/** comic light: a corner's color + how much it glows (`aC`; 2 = it blinks slowly); `shade` = [its color, the same in the shade]: a thing whose shade has a color of its own; `head` = where a neck turns (`aH` = how far) */
export const celMat = ({ rim = 0, arms = false, both = false, shade = null, head = 0 } = {}) => new THREE.ShaderMaterial({ vertexShader: CEL_V, fragmentShader: CEL_F, uniforms: own({ uRim: { value: v3(rim || 0xffffff) }, uFlash: { value: 0 }, ...(shade ? { uShade: { value: new THREE.Vector3(...hx(shade[1]).map((v, i) => v / Math.max(0.04, hx(shade[0])[i]))) } } : {}) }), defines: { ...(rim ? { RIM: 1 } : {}), ...(arms ? { ARMS: 1 } : {}), ...(shade ? { SHADED: 1 } : {}), ...(head ? { HEAD: head.toFixed(3) } : {}) }, side: both ? THREE.DoubleSide : THREE.FrontSide });

/** THE OUTLINE: the shape once more, inside out, pushed along its normals (averaged by place): ~2 points near, thinner far away; against the sky it turns mid-blue */
export const EDGE_V = (body, pt = 2, most = 0.05) => `attribute vec3 aE; uniform float uPt; uniform vec3 uEye; uniform float uT; varying float vS; varying float vD;
${body.head || ''}
void main() { vec3 p = position, n = aE; ${body.main || ''}
  #ifdef USE_INSTANCING
  mat4 M = modelMatrix * instanceMatrix;
  #else
  mat4 M = modelMatrix;
  #endif
  vec4 w = M * vec4(p, 1.0); vec3 q = mat3(M) * n; float l = length(q), d = distance(w.xyz, uEye); w.xyz += q / max(l, 1e-5) * min(uPt * d * ${pt.toFixed(1)}, ${most.toFixed(3)}); vS = (w.y - uEye.y) / d; vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; ${body.back ? `vec4 b = projectionMatrix * vec4(v.xy, v.z - ${body.back.toFixed(2)}, 1.0); gl_Position.z = b.z / b.w * gl_Position.w;` : ''} }`;   // (`back`: the line lies this much deeper than it stands: a wide one pokes through a suit's folds, black scratches)
const EDGE_F = sky => `uniform vec3 uFogC; uniform vec2 uFog; uniform float uLine; varying float vS; varying float vD;
void main() { vec3 c = ${sky ? 'mix(vec3(0.043, 0.063, 0.157), vec3(0.435, 0.561, 0.847), smoothstep(-0.002, 0.008, vS) * uLine)' : 'vec3(0.039, 0.063, 0.125)'}; gl_FragColor = vec4(mix(c, uFogC, smoothstep(uFog.x * 0.5, uFog.y * 0.8, vD)), 0.0); }`;
const ARMS_E = { back: 0.3, head: 'attribute float aK;', main: `{ float r = step(127.5, aK), k = (aK - r * 128.0) / 127.0, s = r > 0.5 ? -1.0 : 1.0, ph = uT * 11.0 + r * 2.1 + instanceMatrix[3].x; float a = k * s * (0.55 + 0.75 * sin(ph)), c = cos(a), q = sin(a); vec3 o = vec3(0.27 * s, 1.36, -0.42); p -= o; p.xy = mat2(c, q, -q, c) * p.xy; n.xy = mat2(c, q, -q, c) * n.xy; p.z += k * 0.12 * cos(ph); p += o; }` };
export const headEdge = z => ({ head: 'attribute float aK; attribute float aH;', main: `{ float a = aK / 255.0 * aH, c = cos(a), q = sin(a); p.z -= ${z.toFixed(3)}; p.xz = mat2(c, -q, q, c) * p.xz; n.xz = mat2(c, -q, q, c) * n.xz; p.z += ${z.toFixed(3)}; }` });
/** `pt` = how wide in points, `most` = never wider than this in meters (what must keep its line far away gets more), `sky` false = dark against the sky too */
export const edgeMat = (body, uniforms = {}, pt = 2, most = 0.05, sky = true) => new THREE.ShaderMaterial({ vertexShader: EDGE_V(body === 'arms' ? ARMS_E : body || {}, pt, most), fragmentShader: EDGE_F(sky), uniforms: own(uniforms), side: THREE.BackSide });
/** gives a geometry its outline's normals (`aE`): one a place, every face there counts */
export function edged(geo) {
  const P = geo.attributes.position, N = geo.attributes.normal, m = new Map(), id = new Int32Array(P.count), S = [];
  for (let i = 0; i < P.count; i++) { const k = `${Math.round(P.getX(i) * 2e3)},${Math.round(P.getY(i) * 2e3)},${Math.round(P.getZ(i) * 2e3)}`; let q = m.get(k); if (q === undefined) { q = S.length / 3; m.set(k, q); S.push(0, 0, 0); } id[i] = q; S[q * 3] += N.getX(i); S[q * 3 + 1] += N.getY(i); S[q * 3 + 2] += N.getZ(i); }
  const E = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const q = id[i] * 3, l = Math.hypot(S[q], S[q + 1], S[q + 2]) || 1; E[i * 3] = S[q] / l; E[i * 3 + 1] = S[q + 1] / l; E[i * 3 + 2] = S[q + 2] / l; }
  geo.setAttribute('aE', new THREE.BufferAttribute(E, 3)); return geo;
}
export const still = m => { m.frustumCulled = false; return m; };
/** `max` copies of a shape in one draw, + (with `edge`) their outlines in a second one: the outlines are the first `near` of them */
export function many(scene, geo, mat, max, edge = null) {
  const m = still(new THREE.InstancedMesh(geo, mat, max)); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.count = 0; scene.add(m); let e = null;
  if (edge) { edged(geo); e = still(new THREE.InstancedMesh(geo, edge, max)); e.instanceMatrix = m.instanceMatrix; e.count = 0; scene.add(e); }
  return { m, e, a: m.instanceMatrix.array, max, n: 0, near: 0, done() { m.count = this.n; m.visible = this.n > 0; if (this.n) m.instanceMatrix.needsUpdate = true; if (e) { e.count = this.near; e.visible = this.near > 0; } this.n = this.near = 0; } };
}

const QUAD_V = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const PICK_F = 'uniform sampler2D tMap; uniform vec2 uStep; varying vec2 vUv; vec3 g(vec2 o) { vec4 c = texture2D(tMap, vUv + o * uStep); return c.rgb * c.a; } void main() { gl_FragColor = vec4((g(vec2(-1.0, -1.0)) + g(vec2(1.0, -1.0)) + g(vec2(-1.0, 1.0)) + g(vec2(1.0, 1.0))) * 0.25, 1.0); }';
const BLUR_F = 'uniform sampler2D tMap; uniform vec2 uStep; varying vec2 vUv; void main() { vec3 c = texture2D(tMap, vUv).rgb * 0.227; c += (texture2D(tMap, vUv + uStep * 1.385).rgb + texture2D(tMap, vUv - uStep * 1.385).rgb) * 0.316; c += (texture2D(tMap, vUv + uStep * 3.231).rgb + texture2D(tMap, vUv - uStep * 3.231).rgb) * 0.07; gl_FragColor = vec4(c, 1.0); }';
const OUT_F = 'uniform sampler2D tMap; uniform sampler2D tA; uniform sampler2D tB; uniform float uB; varying vec2 vUv; void main() { vec3 c = texture2D(tMap, vUv).rgb; if (uB > 0.0) { vec3 b = (texture2D(tA, vUv).rgb * 0.75 + texture2D(tB, vUv).rgb * 0.95) * uB; c += b * (1.0 - c * 0.6); } gl_FragColor = vec4(c, 1.0); }';
/** THE OUTPUT: the picture (four samples a pixel) → its glow (a quarter, an eighth) → the screen */
export function createOutput(renderer) {
  const small = { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: THREE.HalfFloatType }, T = o => new THREE.WebGLRenderTarget(4, 4, o);
  const main = T({ samples: 4, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }), a = T(small), a2 = T(small), b = T(small), b2 = T(small); main.texture.generateMipmaps = false;
  const mat = (f, u) => new THREE.ShaderMaterial({ vertexShader: QUAD_V, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false }), step = () => ({ tMap: { value: null }, uStep: { value: new THREE.Vector2() } });
  const pick = mat(PICK_F, step()), blur = mat(BLUR_F, step()), out = mat(OUT_F, { tMap: { value: main.texture }, tA: { value: a.texture }, tB: { value: b.texture }, uB: { value: 1 } });
  const quad = still(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blur)), qs = new THREE.Scene(), qc = new THREE.Camera(); qs.add(quad);
  const pass = (m, from, to, x, y) => { quad.material = m; m.uniforms.tMap.value = from.texture; m.uniforms.uStep.value.set(x, y); renderer.setRenderTarget(to); renderer.render(qs, qc); };
  return {
    main, mats: [pick, blur, out], quad, qs, qc,
    size(w, h) { main.setSize(w, h); const q = n => [Math.max(2, Math.round(w / n)), Math.max(2, Math.round(h / n))]; a.setSize(...q(4)); a2.setSize(...q(4)); b.setSize(...q(10)); b2.setSize(...q(10)); },
    draw(scene, cam, glow) {
      renderer.setRenderTarget(main); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, cam);
      if (glow) { pass(pick, main, a, 1 / main.width, 1 / main.height); pass(blur, a, a2, 1 / a.width, 0); pass(blur, a2, a, 0, 1 / a.height); pass(blur, a, b2, 1.4 / b.width, 0); pass(blur, b2, b, 0, 1.4 / b.height); }
      quad.material = out; out.uniforms.uB.value = glow ? 1 : 0; renderer.setRenderTarget(null); renderer.render(qs, qc);
    },
  };
}
