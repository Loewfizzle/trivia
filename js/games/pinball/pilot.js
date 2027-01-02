// PINBALL — THE PILOT (docs/pinball.md "THE PILOT"): the small green alien in the captured ship, under its glass dome. The model is the alien runner's (assets/alienrun/models/alien.glb), his body made smaller under
// the same head, his legs cut; one draw. No clips, nothing made in a frame: a pose = a few places and directions (where each hand is, which way its fingers and its palm look, how he leans, where he looks), every pose is a mix of those, so
// nothing can pop; the arms find their own elbows. Eyes, lids, mouth and nostrils are drawn by the shader on the face as it was built (the model's own units: his head is 0.54 wide, his chin at 1.28).
import * as THREE from 'three';
import { U, own, LIT, still, lin } from './kit.js';
import { parse } from '../alienrun/files.js';

const FILE = new URL('../../../assets/alienrun/models/alien.glb?v=6', import.meta.url), MM = 77.2;      // (the same address as the alien runner's: one copy in the cache · mm a unit: the head 42 mm wide)
const SMALL = { Head: 1, Neck: 0.8, LeftArm: 0.95, RightArm: 0.95, LeftForeArm: 0.95, RightForeArm: 0.95, LeftHand: 0.9, RightHand: 0.9 }, BODY = 0.8, CUT = 0.7, SEAT = -6;   // (each part's size beside the head · where he is cut · how high his hips are)
/** THE ROOM he has: the glass is half an egg on the rim: RIM mm up, R wide, TALL high (measured from the rim); everything of him stays over 1 mm inside it */
export const DOME = Object.freeze({ rim: 14, r: 47, tall: 82 });
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), smooth = x => { const u = clamp(x, 0, 1); return u * u * (3 - 2 * u); }, hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); }, DEG = Math.PI / 180;

/** the model, read; throws when it can't be had */
export async function loadPilot() {
  const r = await fetch(FILE); if (!r.ok) throw new Error(`alien: ${r.status}`); const m = parse(await r.arrayBuffer()), X = m.json.extras; return { geo: m.meshes.alien, bones: X.bones, parents: X.parents, joints: X.joints };
}

/** HIS HANDS, made here: the model's fingers are grown together, and it is his hands on the glass that are seen. A palm, three fingers and a thumb, each a turned body with a round tip. Places in mm from the wrist: along the
 *  fingers, toward the thumb (then out of the palm) */
const PARTS = [[0, 0, 0, [[-5.5, 0], [-5, 2], [-3, 3.6], [0, 4], [3, 5], [6.5, 6], [9.5, 5.6], [12, 3.8], [13, 0]], 0.52], ...[[10, -4, -25, 10.2], [11.4, 0, -2, 11.4], [10, 4, 21, 10.4], [3.4, 3.4, 54, 9.4]].map(([y, x, a, l]) => [y, x, a, [[-1.5, 1.7], [0, 2], [l * 0.55, 1.6], [l - 2.6, 2], [l - 1.2, 2.25], [l + 0.2, 1.95], [l + 1.1, 1.1], [l + 1.4, 0]], 0.9])];
function hand(out, at, side, bone) {
  const f = [0.6 * side, -0.8, 0], n = [-0.8 * side, -0.6, 0], K = 9, go = (y, x, z) => [f[0] * y + n[0] * z, f[1] * y + n[1] * z, x];
  for (const [y0, x0, a, L, flat] of PARTS) { const c = Math.cos(a * DEG), s = Math.sin(a * DEG), from = out.p.length / 3; L.forEach(([l, r], i) => { const p = L[Math.max(0, i - 1)], q = L[Math.min(L.length - 1, i + 1)], dl = q[0] - p[0], dr = q[1] - p[1], m = Math.hypot(dl, dr);
    for (let k = 0; k < K; k++) { const u = k / K * Math.PI * 2, x = Math.cos(u), z = Math.sin(u), nx = x * dl / m, nz = z * dl / m / flat, nl = -dr / m, h = Math.hypot(nx, nz, nl) || 1, P = go(y0 + l * c - x * r * s, x0 + l * s + x * r * c, z * r * flat), N = go((nl * c - nx * s) / h, (nl * s + nx * c) / h, nz / h); for (let j = 0; j < 3; j++) { out.p.push(at[j] + P[j]); out.n.push(N[j]); } out.b.push(bone); } });
    for (let i = 1; i < L.length; i++) for (let k = 0; k < K; k++) { const A = from + (i - 1) * K + k, B = from + (i - 1) * K + (k + 1) % K, C = A + K, D = B + K; if (side > 0) out.i.push(A, B, D, A, D, C); else out.i.push(A, D, B, A, C, D); } }
}
/** the body made smaller part by part, in mm, the hips at 0; the legs' triangles left out */
function fit(file) {
  const { geo, bones, parents, joints: J } = file, NB = bones.length, s = bones.map(n => (SMALL[n] || BODY) * MM), D = [], Q = [];
  for (let i = 0; i < NB; i++) { const p = parents[i]; D.push(p < 0 ? [0, 0, 0] : J[i].map((v, k) => (v - J[p][k]) * s[p])); Q.push(p < 0 ? [0, 0, 0] : D[i].map((v, k) => v + Q[p][k])); }
  const P = geo.attributes.position.array, jn = geo.attributes.aJ.array, wt = geo.attributes.aW.array, n = P.length / 3, pos = new Float32Array(n * 3), rest = new Float32Array(n * 4), HEAD = bones.indexOf('Head');
  for (let i = 0; i < n; i++) { let sum = 0; for (let k = 0; k < 4; k++) sum += wt[i * 4 + k]; for (let k = 0; k < 4; k++) { const b = jn[i * 4 + k], w = wt[i * 4 + k] / sum; if (!w) continue; for (let a = 0; a < 3; a++) pos[i * 3 + a] += w * (Q[b][a] + s[b] * (P[i * 3 + a] - J[b][a])); if (b === HEAD) rest[i * 4 + 3] += w; } for (let a = 0; a < 3; a++) rest[i * 4 + a] = P[i * 3 + a]; }
  // (the skull's corners are few and their normals lumpy: it mirrors as the egg it is)
  const nor = Float32Array.from(geo.attributes.normal.array); for (let i = 0; i < n; i++) { const o = i * 3, k = 0.85 * smooth((P[o + 1] - 1.44) / 0.14) * rest[i * 4 + 3]; if (k <= 0) continue; const e = [P[o] / 0.0729, (P[o + 1] - 1.61) / 0.0841, P[o + 2] / 0.0729], l = Math.hypot(...e); for (let a = 0; a < 3; a++) nor[o + a] += (e[a] / l - nor[o + a]) * k; }
  const I = geo.index.array, keep = [], palm = ['LeftHand', 'RightHand'].map(b => bones.indexOf(b)), past = v => (Math.abs(P[v * 3]) - 0.52) * 0.77 - (P[v * 3 + 1] - 0.883) * 0.64 + 0.01;
  // (the arms get slimmer toward the wrist; what lies past it is drawn together into the palm: a closed end)
  for (let i = 0; i < n; i++) { const k = smooth((past(i) + 0.16) / 0.13); if (!k || Math.abs(P[i * 3]) < 0.3) continue; const o = i * 3, sg = P[o] < 0 ? -1 : 1, w = Q[palm[sg < 0 ? 1 : 0]], d = [pos[o] - w[0], pos[o + 1] - w[1], pos[o + 2] - w[2]], l = past(i) > 0 ? 0 : d[0] * 0.77 * sg - d[1] * 0.64, r = past(i) > 0 ? 0 : 1 - 0.34 * k, ax = [0.77 * sg * l, -0.64 * l, 0]; for (let a = 0; a < 3; a++) pos[o + a] = w[a] + ax[a] + (d[a] - ax[a]) * r; } for (let i = 0; i < I.length; i += 3) if (Math.min(past(I[i]), past(I[i + 1]), past(I[i + 2])) < 0 && (Math.abs(P[I[i] * 3]) > 0.42 || Math.max(P[I[i] * 3 + 1], P[I[i + 1] * 3 + 1], P[I[i + 2] * 3 + 1]) > CUT)) keep.push(I[i], I[i + 1], I[i + 2]);
  const H = { p: [], n: [], b: [], i: [] }; palm.forEach((b, s) => hand(H, Q[b], s ? -1 : 1, b)); const both = (T, a, b) => { const o = new T(a.length + b.length); o.set(a); o.set(b, a.length); return o; }; for (const v of H.i) keep.push(n + v);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(both(Float32Array, pos, H.p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(both(Float32Array, nor, H.n), 3)); g.setAttribute('aJ', new THREE.BufferAttribute(both(Uint8Array, jn, H.b.flatMap(b => [b, 0, 0, 0])), 4)); g.setAttribute('aW', new THREE.BufferAttribute(both(Uint8Array, wt, H.b.flatMap(() => [255, 0, 0, 0])), 4, true)); g.setAttribute('aR', new THREE.BufferAttribute(both(Float32Array, rest, H.b.flatMap(() => [0, 0, 0, 0])), 4)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(keep), 1)); return { g, D, Q };
}

const V = `uniform vec4 uB[NB]; attribute vec4 aJ; attribute vec4 aW; attribute vec4 aR; varying vec3 vN; varying vec3 vP; varying vec3 vL; varying vec3 vM; varying vec4 vR; varying vec3 vF;
vec3 rot(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void bone(float j, float w, inout vec3 p, inout vec3 n) { if (w <= 0.0) return; int b = int(j + 0.5) * 2; p += w * (rot(uB[b], position) + uB[b + 1].xyz); n += w * rot(uB[b], normal); }
void main() { vec3 p = vec3(0.0), n = vec3(0.0); bone(aJ.x, aW.x, p, n); bone(aJ.y, aW.y, p, n); bone(aJ.z, aW.z, p, n); bone(aJ.w, aW.w, p, n); float s = aW.x + aW.y + aW.z + aW.w; p /= s;
  vL = p; vM = n; vR = aR; vF = normal; vec4 w = modelMatrix * vec4(p, 1.0); vP = w.xyz; vN = mat3(modelMatrix) * n; gl_Position = projectionMatrix * viewMatrix * w; }`;
// (uFace: how far the lids are shut, how far the lower ones are up (he laughs), the smile (-1 … 1), how open the mouth is · uHead: the head's turn · uBall: the middle of his head, for its shade on the body)
const F = `${LIT} uniform mat4 modelMatrix; uniform vec4 uFace; uniform vec4 uHead; uniform vec3 uBall; uniform vec2 uGaze; uniform vec3 uFlash; uniform vec3 uLo; uniform vec3 uMid; uniform vec3 uHi;
varying vec3 vN; varying vec3 vP; varying vec3 vL; varying vec3 vM; varying vec4 vR; varying vec3 vF;
vec3 rot(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
float edge(float d) { float w = fwidth(d) * 0.75 + 1e-5; return 1.0 - smoothstep(-w, w, d); }
void main() { if (vL.y < 0.0) discard; vec3 n = normalize(vN), v = normalize(uEye - vP); float nv = max(dot(n, v), 0.0), on = step(0.6, vR.w), wet = 0.0;
  vec3 b = uBall - vL; float d = length(b), shade = (1.0 - on) * clamp(380.0 / (d * d) * max(dot(normalize(vM), b / d) + 0.25, 0.0), 0.0, 0.75), deep = smoothstep(-4.0, 24.0, vL.y), ao = (1.0 - shade) * (0.4 + 0.6 * deep);
  vec3 skin = mix(uLo, uMid, smoothstep(-0.5, 0.45, n.y) * (0.35 + 0.65 * ao)); skin = mix(skin, uHi, smoothstep(0.45, 1.0, n.y) * 0.4 * ao);
  vec3 c = pnLit(vP, n, skin, 0.0, 0.36, 0.8) * (0.35 + 0.65 * ao); c += skin * (0.04 + 0.07 * uRoom) * ao; float key = max(dot(n, normalize(normalize(vec3(-0.5, 0.72, 0.48)) + v)), 0.0); c += vec3(0.8, 1.0, 0.75) * (pow(key, 90.0) * 0.55 + pow(key, 14.0) * 0.05) * ao * (0.3 + 0.7 * uRoom); c += uHi * pow(1.0 - nv, 2.6) * 0.34 * ao * (0.3 + 0.7 * uRoom);
  c *= 0.5 + 0.56 * smoothstep(-0.75, 0.85, dot(n, vec3(-0.42, 0.68, 0.6)));
  if (on > 0.5 && vR.z > -0.06) { vec2 q = vec2(abs(atan(vR.x, max(vR.z, 0.0) + 0.02)) * 0.235, vR.y); float side = vR.x < 0.0 ? -1.0 : 1.0;
    // THE EYES: an almond, its outer end high. u along it, w across it
    vec2 e = q - vec2(0.132, 1.492), a = vec2(0.866, 0.5); float u = dot(e, a) / 0.116, w = dot(e, vec2(-a.y, a.x)) / (0.083 * (1.0 + 0.24 * u)), r = length(vec2(u, w)) - 1.0, in1 = edge(r);
    c *= 1.0 - 0.45 * (1.0 - smoothstep(0.0, 0.3, r)) * (1.0 - in1);
    if (in1 > 0.0) { float top = mix(1.25, -1.3, uFace.x) - u * (0.1 + 1.1 * max(0.0, -uFace.z)), low = mix(-1.25, -0.1, uFace.y) - u * u * 0.35 * uFace.y; float open = edge(w - top) * edge(low - w);
      vec3 f = normalize(vF + vec3(side * (a.x * u * 0.55 - a.y * w * 0.5), a.y * u * 0.55 + a.x * w * 0.5, 0.0)), m = normalize(mat3(modelMatrix) * rot(uHead, f)), k = reflect(-v, m); float fr = 0.06 + 0.7 * pow(1.0 - max(dot(m, v), 0.0), 4.0);
      vec3 ink = vec3(0.004, 0.007, 0.010) + min(pnEnv(k, 0.6), vec3(5.0)) * fr * 0.85 * (0.3 + 0.7 * uRoom); ink += vec3(0.01, 0.05, 0.045) * smoothstep(0.1, -0.9, w) * (0.4 + 0.6 * uRoom);
      vec2 g = e - vec2(side * (0.012 - uGaze.x), 0.026 + uGaze.y); float dot1 = length(g) - 0.0205, dot2 = length(e - vec2(-side * (0.030 + uGaze.x), -0.034 + uGaze.y)) - 0.0095; ink = mix(ink, vec3(2.6), edge(dot1)); ink = mix(ink, vec3(0.9, 1.15, 1.1), edge(dot2) * 0.8);
      ink += uFlash * (0.02 + fr * 0.6); float lash = (1.0 - smoothstep(0.0, 0.16, abs(w - top))) * step(0.02, uFace.x) + (1.0 - smoothstep(0.0, 0.12, abs(w - low))) * step(0.1, uFace.y); c = mix(c, mix(c * (1.0 - 0.6 * min(lash, 1.0)), ink, open), in1); wet = in1 * open; }
    // THE MOUTH: a line that bends, or a hole between two of them
    float x = vR.x / 0.08, xx = x * x; if (xx < 1.0 && vR.y < 1.43) { float line = 1.358 + uFace.z * 0.036 * (xx - 0.35) + 0.012 * uFace.w, gape = uFace.w * 0.062 * (1.0 - xx), th = 0.011 * sqrt(1.0 - xx), mid = line - gape * 0.5, m = abs(vR.y - mid) - gape * 0.5 - th; float in2 = edge(m);
      vec3 hole = mix(vec3(0.004, 0.018, 0.012), vec3(0.34, 0.03, 0.035), smoothstep(0.25, 0.5, uFace.w) * edge(length(vec2(vR.x, (vR.y - line + gape + 0.004) * 1.25)) - 0.032)); c *= 1.0 + 0.25 * edge(abs(vR.y - (line - gape - 0.026)) - 0.006) * (1.0 - xx); c = mix(c, hole, in2); }
    c = mix(c, uLo * 0.12, edge(length((q - vec2(0.017, 1.412)) * vec2(1.0, 0.8)) - 0.0075) * 0.85); }
  float face = 0.3 + 0.7 * max(dot(n, normalize(v + vec3(0.0, -0.8, 0.2))), 0.0); c += uFlash * ((skin + 0.05) * face * 1.1 + pow(1.0 - nv, 3.0) * 0.3) * (1.0 - wet); gl_FragColor = vec4(pnScreen(c), 0.0); }`;

// ---- THE POSES. One = 28 numbers: his body (aside, up, ahead: mm · leaning ahead, turned, tipped: radians), his head (pitch + = down, yaw, roll), his shoulders; then each hand, left (+x) first: the wrist (mm), where the
// fingers point, where the palm looks, each 3
const N = 28, HAND = 10, pose = () => new Float32Array(N), put = (o, i, a, b, c) => { o[i] = a; o[i + 1] = b; o[i + 2] = c; };
const mixin = (o, p, k) => { if (k) for (let i = 0; i < N; i++) o[i] += (p[i] - o[i]) * k; };
/** both hands from the left one's three places (the right one mirrored) */
const hands = (o, W, Fi, Pa) => { put(o, HAND, ...W); put(o, HAND + 3, ...Fi); put(o, HAND + 6, ...Pa); for (let i = 0; i < 9; i++) o[HAND + 9 + i] = o[HAND + i] * (i % 3 ? 1 : -1); return o; };
const egg = y => DOME.r * Math.sqrt(Math.max(0, 1 - (Math.max(0, y - DOME.rim) / DOME.tall) ** 2));
/** a hand flat on the glass: `a` = where round it (0 = ahead, + = his left), `y` = how high its middle is, `off` = how far it is lifted off, `out` = its fingers tipped outward */
function onGlass(o, h, a, y, off, out) {
  const r = egg(y), s = Math.sin(a), c = Math.cos(a), k = Math.max(0, y - DOME.rim) / (DOME.tall * DOME.tall) * r * r / r, l = Math.hypot(1, k), nx = s / l, ny = k / l, nz = c / l, i = HAND + h * 9, t = out * (h ? -1 : 1); let fx = -s * ny + c * Math.sin(t), fy = 1, fz = -c * ny - s * Math.sin(t); const f = Math.hypot(fx, fy, fz); fx /= f; fy /= f; fz /= f;
  const d = 5.6 + off; put(o, i, s * r - nx * d - fx * 10, y - ny * d - fy * 10, c * r - nz * d - fz * 10); put(o, i + 3, fx, fy, fz); put(o, i + 6, nx, ny, nz);
}

export function createPilot(file) {
  const { g, D, Q } = fit(file), NB = file.bones.length, PA = file.parents, ix = n => file.bones.indexOf(n), HEAD = ix('Head'), NECK = ix('Neck'), SPINE = [ix('Hips'), ix('Spine'), ix('Spine1'), ix('Spine2')], SHARE = [0.3, 0.2, 0.2, 0.3], SIDE = ['Left', 'Right'].map(s => [ix(`${s}Shoulder`), ix(`${s}Arm`), ix(`${s}ForeArm`), ix(`${s}Hand`)]), LEGS = file.bones.map((n, i) => (/Leg|Foot|Toe/.test(n) ? i : -1)).filter(i => i >= 0);
  const uB = Array.from({ length: NB * 2 }, () => new THREE.Vector4(0, 0, 0, 1)), flash = new THREE.Vector3(), face = new THREE.Vector4(0, 0, 0.7, 0), gaze = new THREE.Vector2(), V3 = a => new THREE.Vector3(...a), ball = V3([0, 50, 0]), headQ = new THREE.Vector4(0, 0, 0, 1);
  // (the floor's light and the beam's are painted for the floor; he sits over the ship's own shadow: for him both are one even value)
  const even = v => { const t = new THREE.DataTexture(new Uint8Array([v, v, v, 255]), 1, 1); t.needsUpdate = true; return t; };
  const mat = new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F, defines: { NB: NB * 2 }, uniforms: own({ uLight: { value: even(128) }, uBeamT: { value: even(0) }, uB: { value: uB }, uFlash: { value: flash }, uFace: { value: face }, uGaze: { value: gaze }, uHead: { value: headQ }, uBall: { value: ball }, uLo: { value: V3(lin(0x1f7a10)) }, uMid: { value: V3(lin(0x58c820)) }, uHi: { value: V3(lin(0x9be93a)) } }) });
  const mesh = still(new THREE.Mesh(g, mat)), group = new THREE.Group(); group.add(mesh);

  const q = Array.from({ length: NB }, () => new THREE.Quaternion()), p = Array.from({ length: NB }, () => new THREE.Vector3()), dv = D.map(V3), rest = Q.map(V3), t1 = new THREE.Quaternion(), eu = new THREE.Euler(), a = V3([0, 0, 0]), b = V3([0, 0, 0]), c = V3([0, 0, 0]), e = V3([0, 0, 0]), fi = V3([0, 0, 0]), pa = V3([0, 0, 0]), th = V3([0, 0, 0]), m4 = new THREE.Matrix4();
  // (how each hand was built: fingers down + out, the palm down + in, the thumb ahead)
  const HAND0 = [1, -1].map(s => { const f = V3([0.6 * s, -0.8, 0]), n = V3([-0.8 * s, -0.6, 0]), t = new THREE.Vector3().crossVectors(f, n); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(f, n, t)).invert(); }), PALM0 = [1, -1].map(s => V3([-0.64 * s, -0.77, 0]));
  const hang = i => { p[i].copy(dv[i]).applyQuaternion(q[PA[i]]).add(p[PA[i]]); };
  function arm(o, s) {
    const [SH, UP, FO, HA] = SIDE[s], i = HAND + s * 9, sg = s ? -1 : 1; q[SH].copy(q[SPINE[3]]).multiply(t1.setFromEuler(eu.set(0, 0, o[9] * sg, 'XYZ'))); hang(SH); hang(UP); const S = p[UP], l1 = dv[FO].length(), l2 = dv[HA].length();
    fi.set(o[i + 3], o[i + 4], o[i + 5]).normalize(); pa.set(o[i + 6], o[i + 7], o[i + 8]); pa.addScaledVector(fi, -pa.dot(fi)).normalize(); a.set(o[i], o[i + 1], o[i + 2]);
    // (the finger tips stay inside the glass, whatever is mixed)
    th.crossVectors(fi, pa); for (let k = 0; k < 4; k++) { const in1 = k ? 2.8 : 4.4; b.copy(a).addScaledVector(fi, k ? 21 : 9); if (k > 1) b.addScaledVector(th, k > 2 ? 9 : -9).addScaledVector(fi, -2); const y = Math.max(0, b.y - DOME.rim) / (DOME.tall - in1), r = Math.hypot(b.x, b.z) / (DOME.r - in1), l = Math.hypot(y, r); if (l > 1) { b.y = Math.max(0, b.y - DOME.rim); a.addScaledVector(b, 1 / l - 1); } }
    b.copy(a).sub(S); let d = b.length(); const far = (l1 + l2) * 0.985; if (d > far) { b.multiplyScalar(far / d); d = far; } const near = Math.abs(l1 - l2) + 2; if (d < near) d = near; b.normalize();
    // (the elbow: out and down)
    c.set(0.45 * sg, -0.7, -0.55).applyQuaternion(q[SPINE[3]]); c.addScaledVector(b, -c.dot(b)).normalize(); const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); e.copy(b).multiplyScalar(x).addScaledVector(c, h); b.multiplyScalar(d).sub(e).normalize(); e.normalize();
    a.copy(dv[FO]).normalize().applyQuaternion(q[SH]); q[UP].copy(t1.setFromUnitVectors(a, e)).multiply(q[SH]); hang(FO); a.copy(dv[HA]).normalize().applyQuaternion(q[UP]); q[FO].copy(t1.setFromUnitVectors(a, b)).multiply(q[UP]); hang(HA);
    q[HA].setFromRotationMatrix(m4.makeBasis(fi, pa, th)).multiply(HAND0[s]);
    // (the forearm takes half of the hand's turn: no wrung wrist)
    a.copy(PALM0[s]).applyQuaternion(q[FO]); a.addScaledVector(b, -a.dot(b)).normalize(); c.copy(PALM0[s]).applyQuaternion(q[HA]); c.addScaledVector(b, -c.dot(b)); if (c.lengthSq() > 0.02) { c.normalize(); e.crossVectors(a, c); q[FO].premultiply(t1.setFromAxisAngle(b, 0.5 * Math.atan2(e.dot(b), a.dot(c)))); }
  }
  function build(o) {
    p[SPINE[0]].set(o[0], SEAT + o[1], o[2]); for (let i = 0; i < 4; i++) { const k = SHARE[i], n = SPINE[i]; t1.setFromEuler(eu.set(o[3] * k, o[4] * k, o[5] * k, 'YXZ')); if (i) { q[n].copy(q[PA[n]]).multiply(t1); hang(n); } else q[n].copy(t1); }
    q[HEAD].setFromEuler(eu.set(o[6], o[7], o[8], 'YXZ')); q[NECK].copy(q[SPINE[3]]).slerp(q[HEAD], 0.5); hang(NECK); hang(HEAD); arm(o, 0); arm(o, 1); for (const i of LEGS) { q[i].copy(q[PA[i]]); hang(i); }
    for (let i = 0; i < NB; i++) { const u = q[i]; uB[i * 2].set(u.x, u.y, u.z, u.w); a.copy(rest[i]).applyQuaternion(u); uB[i * 2 + 1].set(p[i].x - a.x, p[i].y - a.y, p[i].z - a.z, 0); } headQ.copy(uB[HEAD * 2]); ball.set(0, 24, 1).applyQuaternion(q[HEAD]).add(p[HEAD]);
  }

  // ---- WHAT HE DOES. A strength is a spring: quick in, slow out, a little over the top
  const inv = new THREE.Matrix4(), cam = V3([0, 0, 0]), O = pose(), T = pose(), st = { duck: [0, 0], cheer: [0, 0], slump: [0, 0], glass: [0, 0], wave: [0, 0], yaw: [0, 0], pitch: [0, 0], near: [0, 0] };
  const spring = (s, to, w, z, dt) => { const n = Math.max(1, Math.ceil(dt * w / 0.25)), h = dt / n; for (let i = 0; i < n; i++) { s[1] += ((to - s[0]) * w * w - 2 * z * w * s[1]) * h; s[0] += s[1] * h; } return s[0]; };
  const go = (k, to, win, zin, wout, dt) => { to = clamp(to || 0, 0, 1); return to > st[k][0] ? spring(st[k], to, win, zin, dt) : spring(st[k], to, wout, 1, dt); };
  function update(dt, S) {
    dt = clamp(dt || 0, 0, 0.1); const t = S.t || 0, L = S.look, live = S.calm ? 0 : 1, sin = Math.sin;
    // (the player looks down at him: he holds his face up to them, the more the steeper they look)
    cam.copy(U.uEye.value).applyMatrix4(inv.copy(group.matrixWorld).invert()); const steep = clamp(Math.atan2(cam.y, Math.hypot(cam.x, cam.z)), 0, 1.45), up = -Math.min(0.78, 0.19 + 0.5 * steep * steep);
    // (behind him he turns as far as he can and looks up; straight behind him he lets go: no flip from one side to the other)
    const lx = L[0], ly = L[1] - 48, lz = L[2], far = Math.hypot(lx, lz) + 30, turn = clamp(Math.atan2(lx, Math.abs(lz) * 0.9 + 30), -1.15, 1.15), down = clamp(Math.atan2(-ly, far) * 0.5 + (lz < 0 ? -0.14 * clamp(-lz / 60, 0, 1) : 0), -0.3, 0.35) + up;
        const yaw = spring(st.yaw, turn, 15, 0.85, dt), pitch = spring(st.pitch, down, 15, 0.9, dt), duck = go('duck', S.duck, 52, 0.85, 9, dt), cheer = go('cheer', S.cheer, 34, 0.62, 11, dt), slump = go('slump', S.slump, 9, 0.9, 8, dt), glass = go('glass', S.glass, 16, 0.75, 9, dt), wave = go('wave', S.wave, 14, 0.65, 8, dt);
    const br = sin(t * 2.2) * live, sway = sin(t * 0.73) * live;
    // SITTING: his hands on the glass beside him. Every few seconds the one on the ball's side moves toward the ball
    const slot = t / 3.4, n = Math.floor(slot), k = slot - n, step = hash(n) > 0.35 ? 1 : 0, near = spring(st.near, live && Math.abs(yaw) > 0.18 ? step * (yaw > 0 ? 1 : -1) : 0, 11, 0.9, dt), lift = Math.min(6, Math.abs(st.near[1]) * 1.3);
    put(O, 0, yaw * 2 + sway * 0.8, br * 0.5, 2); put(O, 3, 0.1 + br * 0.015, yaw * 0.3, -yaw * 0.06 + sway * 0.03); put(O, 6, pitch + br * 0.02, yaw, -yaw * 0.1 + sin(t * 0.9) * 0.045 * live); O[9] = 0.05 + br * 0.03;
    const lo = Math.max(0, near), ro = Math.max(0, -near), body = yaw * 0.3, tap = Math.max(0, sin(t * 5.1)) * smooth(sin(t * 0.61) * 4 - 2.6) * 2.2 * live;
    onGlass(O, 0, 0.98 + body - lo * 0.34, 35 + lo * 7 + sin(t * 1.3) * 0.8 * live, lo > 0.01 ? lift : 0, 0.3 - lo * 0.2); onGlass(O, 1, -0.98 + body + ro * 0.34, 35 + ro * 7 + sin(t * 1.3 + 2) * 0.8 * live, (ro > 0.01 ? lift : 0) + tap, 0.3 - ro * 0.2);
    if (glass > 0.001) { put(T, 0, yaw * 7, 1, 9); put(T, 3, 0.3, yaw * 0.55, -yaw * 0.12); put(T, 6, pitch + 0.02, yaw * 1.02, yaw * -0.06 + 0.05 * sway); T[9] = 0.2; const m = clamp(yaw * 0.75, -0.8, 0.8); onGlass(T, 0, m + 0.72, 39, 0, 0.16); onGlass(T, 1, m - 0.72, 39, 0, 0.16); mixin(O, T, glass); }
    if (slump > 0.001) { put(T, 0, yaw * 2, -6, 0); put(T, 3, 0.26 + br * 0.03, yaw * 0.25, 0.05); put(T, 6, 0.2 + up * 0.8 + br * 0.03, yaw * 0.45, 0.2); T[9] = -0.28; onGlass(T, 0, 0.74 + body, 28, 4.5, 0.1); onGlass(T, 1, -0.74 + body, 26, 4.5, 0.1); mixin(O, T, slump); }
    if (wave > 0.001) { const w = sin(t * 7.5) * live; put(T, 0, w * 1.2, 2, -3); put(T, 3, -0.12, yaw * 0.2, w * 0.05); put(T, 6, -0.3 + Math.min(0, Math.max(-0.45, up) + 0.3), yaw * 0.5, w * 0.08); T[9] = 0.35; hands(T, [32, 37, 5], [0.46, 0.89, -0.06], [0, 0.1, 1]); T[HAND + 3] += w * 0.3; T[HAND + 12] += w * 0.3; T[HAND] += w * 1.5; T[HAND + 9] += w * 1.5; mixin(O, T, wave); }
    if (cheer > 0.001) { const h = t * 13, u = Math.abs(sin(h)) * live, w = sin(h) * live; put(T, 0, w * 1.5, u * 5, 1); put(T, 3, 0, yaw * 0.25, w * 0.07); put(T, 6, pitch - 0.16 + u * 0.06, yaw * 0.6, w * 0.1); T[9] = 0.4; hands(T, [29, 45, 6], [0.1, 0.99, -0.05], [-0.1, 0.05, 1]); T[HAND + 1] += w * 4; T[HAND + 10] -= w * 4; mixin(O, T, cheer); }
    if (duck > 0.001) { const w = sin(t * 47) * 0.25 * live; put(T, 0, yaw * 1.5 + w, -19, -3); put(T, 3, 0.22, yaw * 0.2, 0); put(T, 6, 0.42 + up * 0.4, yaw * 0.35, w * 0.05); T[9] = 0.5; hands(T, [23, 36, 10], [-0.62, 0.72, -0.1], [-0.72, -0.62, -0.25]); mixin(O, T, duck); }
    build(O);
    // HIS FACE: a blink every few seconds (sometimes two)
    const bs = t / 2.7, bn = Math.floor(bs), at = (bs - bn) * 2.7 - 0.4 - hash(bn + 91) * 1.6, two = hash(bn + 7) > 0.72, blink = Math.max(1 - Math.abs(at - 0.07) / 0.085, two ? 1 - Math.abs(at - 0.3) / 0.085 : 0), happy = Math.max(cheer, wave);
    face.set(clamp(Math.max(smooth(blink * 1.5), 0.42 * slump, 0.95 * duck * smooth(duck * 1.5)), 0, 1), clamp(0.5 * happy + 0.1 * glass - slump, 0, 1), clamp(0.75 + 0.25 * happy - 1.6 * slump - 1.1 * duck, -1, 1), clamp(Math.max(happy * (0.9 + 0.1 * sin(t * 13) * live), glass * 0.18, duck * 0.2), 0, 1)); gaze.set(yaw * 0.012, -pitch * 0.02);
  }
  update(0, { look: [0, 0, 400], t: 0 });
  return { group, update, flash, mesh, tris: g.index.count / 3 };
}
