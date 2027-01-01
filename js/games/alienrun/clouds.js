// THE ALIEN RUNNER — THE CLOUDS (R7 — docs/alienrun.md "THE CLOUDS"): one small picture with four clouds + their mirror images, made at load; the sheet under him in the re-entry (flight.js)
// and the fall through it (view.js) are painted with it, in the same three tones. No picture file, no library but three.js.
import * as THREE from 'three';
import { hx, own, over } from './look.js';
import { hash } from './forge.js';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), glsl = h => `vec3(${hx(h).map(v => v.toFixed(4)).join(', ')})`;
/** top, body, underside, the lit line along the upper edge; under the lanes everything is one step darker (deep = the step below the underside); gap = what lies between, soft = the dim layer that fills most of it */
export const CLOUD = Object.freeze({ lit: 0xb9b4f0, mid: 0x7c77c4, low: 0x3e3a7a, edge: 0xdcd9ff, deep: 0x322e6c, gap: 0x171a42, soft: 0x2a2860 });

// ---------------------------------------------------------------- THE PICTURE: r = how far to the edge · g = the line between top + body · b = the line between body + underside · a = how much the edge looks up
const TW = 128, TH = 64, R = 0.62;
// each cloud: its balls [x, y, radius] (the first few are the big ones: they alone make the tones, so no ring of small bows runs inside) + its flat foot [from, to, y, half its height]
const SHAPES = [
  { big: 2, balls: [[-0.26, 0.02, 0.35], [0.24, -0.05, 0.29], [-0.62, -0.13, 0.20], [0.55, -0.12, 0.22], [0.78, -0.20, 0.12]], foot: [-0.66, 0.74, -0.215, 0.115] },
  { big: 3, balls: [[-0.06, 0.03, 0.27], [0.34, -0.01, 0.23], [-0.44, -0.03, 0.21], [0.66, -0.10, 0.15], [-0.72, -0.12, 0.13]], foot: [-0.80, 0.76, -0.14, 0.11] },
  { big: 2, balls: [[0.15, 0.08, 0.36], [-0.25, -0.06, 0.28], [0.50, -0.13, 0.20], [-0.52, -0.18, 0.14]], foot: [-0.54, 0.56, -0.235, 0.115] },
  { big: 2, balls: [[0.34, 0.03, 0.34], [-0.08, -0.07, 0.25], [-0.42, -0.14, 0.17], [0.70, -0.11, 0.20], [-0.72, -0.19, 0.10]], foot: [-0.80, 0.78, -0.205, 0.105] }];
let made = null;
export function cloudMap() {
  if (made) return made; const W = TW * 4, D = new Uint8Array(W * TH * 2 * 4), q = d => Math.round(255 * clamp(0.5 - d / R));
  SHAPES.forEach(({ big, balls, foot }, v) => {
    const sd = (x, y) => { let m = 9; for (const [a, b, r] of balls) { const d = Math.sqrt((x - a) * (x - a) + (y - b) * (y - b)) - r; if (d < m) m = d; } const fx = Math.max(foot[0] - x, 0, x - foot[1]), fy = y - foot[2] + (y < foot[2] ? 0.022 * Math.sin(x * 8.5 + v * 2) + 0.012 * Math.sin(x * 17 + v) : 0), d = Math.sqrt(fx * fx + fy * fy) - foot[3];   // (its lower side is a little wavy: a ruler's line looks cut)
      return Math.min(m, d); };
    // (the tones: the big balls melted into one soft shape)
    const melt = (x, y) => { let s = 0; for (let i = 0; i < big; i++) { const [a, b, r] = balls[i]; s += Math.exp(-(Math.sqrt((x - a) * (x - a) + (y - b) * (y - b) * 1.25) - r) * 9); } return -Math.log(s) / 9; };
    for (let flip = 0; flip < 2; flip++) for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
      const X0 = ((x + 0.5) / TW - 0.5) * 2, X = flip ? -X0 : X0, Y = (y + 0.5) / TH - 0.5, o = ((y + flip * TH) * W + x + v * TW) * 4, e = 0.02, f = flip ? -1 : 1, gx = (sd(X + e, Y) - sd(X - e, Y)) * f, gy = sd(X, Y + e) - sd(X, Y - e), l = Math.sqrt(gx * gx + gy * gy) || 1;
      D[o] = q(sd(X, Y)); D[o + 1] = q(melt(X - 0.10 * f, Y - 0.21) + 0.02); D[o + 2] = q(Y + 0.155 - 0.045 * Math.sin(X0 * 4.2 + v * 1.9) - 0.03 * Math.sin(X0 * 8.3 + v)); D[o + 3] = Math.round(255 * (0.5 + 0.5 * (gx * 0.45 + gy * 0.89) / l)); }
  });
  made = new THREE.DataTexture(D, W, TH * 2); made.magFilter = made.minFilter = THREE.LinearFilter; made.needsUpdate = true; return made;
}
/** in a vertex shader: corner (−0.5 … 0.5) + which cloud (0 … 7) → its place in the picture */
const UVS = 'vec2 tile(vec2 p, float k) { return ((p + 0.5) * 0.984 + 0.008 + vec2(mod(k, 4.0), floor(k * 0.25))) * vec2(0.25, 0.5); }';
/** in a fragment shader: the cloud's color, `dark` = one step darker (0 … 1), `rim` = how much of the lit line; a = is there cloud. px = a pixel, pt = a point, both in its own units */
const PAINT = `uniform sampler2D uC; vec3 cloud(vec2 uv, float px, float pt, float dark, float rim, out float a) { vec4 m = texture2D(uC, uv); vec3 d = (0.5 - m.rgb) * ${R.toFixed(2)}; a = 1.0 - smoothstep(-px * 0.7, px * 0.7, d.x); float w = max(px, 0.006);
  float top = 1.0 - smoothstep(-w, w, d.y), low = 1.0 - smoothstep(-w, w, d.z); top *= 1.0 - low;
  vec3 c = mix(mix(${glsl(CLOUD.mid)}, ${glsl(CLOUD.low)}, low), ${glsl(CLOUD.lit)}, top), k = mix(mix(${glsl(CLOUD.low)}, ${glsl(CLOUD.deep)}, low), ${glsl(CLOUD.mid)}, top);
  c = mix(c, k, dark); float e = smoothstep(-3.0 * pt - px, -3.0 * pt + px, d.x) * smoothstep(0.75, 0.85, m.a); return mix(c, ${glsl(CLOUD.edge)}, e * rim); }`;
const blend = m => Object.assign(m, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
/** drawn among the solid things, before the ship + what stands on the ground, in the order sheet, fall: see-through things come last + would cover them */
const solidFirst = m => Object.assign(m, { transparent: false });

// ---------------------------------------------------------------- THE SHEET UNDER HIM
/** the places of the clouds: [across, along (a share of its own stretch), how wide, which shape] + [the stretch, how far away it has grown]; one grid a level, every cloud a little off its cell */
export function deckGeo() {
  const g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(1, 1), a = [], k = []; g.index = b.index; g.setAttribute('position', b.attributes.position); let s = 11; const r = () => hash(s++);
  for (const [cx, cz, half, per, far] of [[6.4, 5.5, 26, 77, 66], [5.6, 6.3, 15, 44.1, 34], [3.0, 2.6, 8, 26, 17], [2.5, 1.9, 5.5, 15.2, 7]]) for (let z = 0; z < Math.round(per / cz); z++) for (let x = -Math.ceil(half / cx); x <= half / cx; x++) { a.push((x + (z & 1) * 0.5 + (r() - 0.5) * 0.45) * cx, (z + (r() - 0.5) * 0.5) * cz / per, 1.3 + 0.85 * r(), Math.floor(r() * 8)); k.push(per, far); }
  const n = k.length / 2, A0 = new Float32Array(a), K0 = new Float32Array(k), aD = new THREE.InstancedBufferAttribute(new Float32Array(a), 4), aL = new THREE.InstancedBufferAttribute(new Float32Array(k), 2), order = new Uint16Array(n).map((_, i) => i), z = new Float32Array(n); aD.setUsage(THREE.DynamicDrawUsage); aL.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('aD', aD); g.setAttribute('aL', aL); g.instanceCount = n;
  /** far to near, every picture (almost in order already: an insertion sort): else a near cloud's soft edge shuts out the one behind it, a dark hairline */
  g.sort = at => { for (let i = 0; i < n; i++) { const t = A0[i * 4 + 1] - at / K0[i * 2]; z[i] = K0[i * 2] * (t - Math.floor(t)); } for (let i = 1; i < n; i++) { const q = order[i], zq = z[q]; let j = i - 1; while (j >= 0 && z[order[j]] < zq) { order[j + 1] = order[j]; j--; } order[j + 1] = q; } for (let i = 0; i < n; i++) { const q = order[i]; for (let c = 0; c < 4; c++) aD.array[i * 4 + c] = A0[q * 4 + c]; aL.array[i * 2] = K0[q * 2]; aL.array[i * 2 + 1] = K0[q * 2 + 1]; } aD.needsUpdate = aL.needsUpdate = true; };
  return g;
}
/** uA = (how much of it is there, the horizon, the screen's height, the lanes' width a point under the horizon) */
export const deckMat = () => solidFirst(blend(new THREE.ShaderMaterial({ uniforms: own({ uC: { value: cloudMap() }, uAt: { value: 0 }, uA: { value: new THREE.Vector4(0, 281, 844, 0.64) }, uMid: { value: 195 }, uHz: { value: new THREE.Vector3() } }),
  vertexShader: `attribute vec4 aD; attribute vec2 aL; varying vec2 vQ; varying vec2 vU; varying vec2 vF; uniform float uAt; uniform float uPt; ${UVS} void main() { float z = 8.5 - aL.x * fract(aD.y - uAt / aL.x), grow = smoothstep(-aL.y, -aL.y * 0.78, z); vec4 v = viewMatrix * vec4(aD.x, 0.0, z, 1.0); float w = max(aD.z * (1.0 + 0.7 * smoothstep(18.0, 60.0, -z)), (60.0 + 16.0 * fract(aD.w * 7.3 + aD.y * 5.0)) * uPt * -v.z) * step(0.001, grow); vF = vec2(grow, 1.0 - smoothstep(16.0, 26.0, -z)); v.xy += position.xy * vec2(w, w * 0.5); vQ = position.xy * vec2(2.0, 1.0); vU = tile(position.xy, aD.w); gl_Position = projectionMatrix * v; gl_Position.z = (0.9980 + 0.00001 * -v.z) * gl_Position.w; }`,
  fragmentShader: `uniform vec4 uA; uniform vec3 uHz; uniform float uPx; uniform float uMid; varying vec2 vQ; varying vec2 vU; varying vec2 vF; ${PAINT}
void main() { float px = fwidth(vQ.x) + 1e-5, a; vec2 P = vec2(gl_FragCoord.x / uPx, uA.z - gl_FragCoord.y / uPx); float below = P.y - uA.y, lane = (1.0 - smoothstep(-4.0, 8.0, abs(P.x - uMid) - below * uA.w)) * smoothstep(26.0, 96.0, below);   // (under the lanes one step darker; not where they meet: a pale cone stood there)
  vec3 c = cloud(vU, px, px * uPx, lane, max(1.0 - lane, smoothstep(110.0, 190.0, below)) * vF.y, a); if (a < 0.02) discard;   // (no thin rim on the far ones)
  gl_FragColor = vec4(mix(uHz, c, 0.66 + 0.34 * smoothstep(20.0, 120.0, below)), a * uA.x * vF.x); }` })));

// ---------------------------------------------------------------- THE FALL: whole clouds rush up past him, the small ones behind, the big ones before them. Each comes once; the last one has left when he sees the ground
const SPEED = 1900, FAR_N = 24, NEAR_N = 24, ALL = FAR_N + NEAR_N;
/** seconds before he falls out of the cloud (T = 0) until the first comes + after it until the last has gone */
export const FALL = Object.freeze({ from: -1.2, to: 0.64 });
export function createFall(scene) {
  const g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(1, 1), a = new Float32Array(ALL * 4), c = new Float32Array(ALL * 2); g.index = b.index; g.setAttribute('position', b.attributes.position);
  for (let i = 0; i < ALL; i++) {
    const near = i >= FAR_N, k = near ? i - FAR_N : i, n = near ? NEAR_N : FAR_N, r = q => hash(i * 13 + q * 7 + 5), size = near ? 1 + 0.6 * r(1) : 0.6 + 0.35 * r(1), pace = near ? 1 : 0.72, last = FALL.to - 0.02 - (844 + size * 300) / (SPEED * pace), first = near ? -0.98 : FALL.from;
    a[i * 4] = ((k * 0.618 + 0.2 * r(2)) % 1) * 1.2 - 0.1; a[i * 4 + 1] = first + (last - first) * ((k + 0.5 * r(3)) / (n - 0.5)); a[i * 4 + 2] = size; a[i * 4 + 3] = (k * 3 + Math.floor(r(4) * 2) * 4) % 8; c[i * 2] = pace; c[i * 2 + 1] = near ? 0 : 1; }
  g.setAttribute('aD', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('aL', new THREE.InstancedBufferAttribute(c, 2)); g.instanceCount = ALL;
  const m = blend(new THREE.ShaderMaterial({ depthTest: false, uniforms: own({ uC: { value: cloudMap() }, uS: { value: new THREE.Vector3(390, 844, -9) } }),
    vertexShader: `attribute vec4 aD; attribute vec2 aL; varying vec2 vQ; varying vec2 vU; varying float vK; uniform vec3 uS; ${UVS}
void main() { float w = aD.z * 300.0 * max(1.0, uS.x / 390.0), t = uS.z - aD.y, y = uS.y + w * 0.25 - t * ${SPEED.toFixed(1)} * aL.x * uS.y / 844.0; vec2 p = vec2(aD.x * uS.x, y) + position.xy * vec2(w, -w * 0.5); vQ = position.xy * vec2(2.0, 1.0); vU = tile(position.xy, aD.w); vK = aL.y; gl_Position = vec4(p.x / uS.x * 2.0 - 1.0, 1.0 - p.y / uS.y * 2.0, 0.0, 1.0); }`,
    fragmentShader: `uniform float uPx; varying vec2 vQ; varying vec2 vU; varying float vK; ${PAINT} void main() { float px = fwidth(vQ.x) + 1e-5, a; vec3 c = cloud(vU, px, px * uPx, vK, 1.0 - vK, a); if (a < 0.02) discard; gl_FragColor = vec4(c, a); }` }));
  solidFirst(m);
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = -0.5; mesh.visible = false; scene.add(mesh);
  return { mesh, /** T = seconds until he is out of the cloud (below 0), then since */ draw(w, h, T) { mesh.visible = T > FALL.from && T < FALL.to; if (mesh.visible) m.uniforms.uS.value.set(w, h, T); }, hide() { mesh.visible = false; } };
}
