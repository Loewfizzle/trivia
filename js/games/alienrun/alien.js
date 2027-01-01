// THE ALIEN RUNNER — HIM (R3 — docs/alienrun.md "HIM"): the owner's model, its poses baked into rows (30 a second), one skinned draw + his outline that follows the pose.
// The game moves him, never a clip. WHAT HE SHOWS = the engine's tick (`run.at`), so a swipe interrupts any pose at once; every change of pose starts from the pose he was SEEN in
// (never from a clip's), so nothing can pop. Nothing is made in a frame. The slide, the somersault + the star (R4) are joint turns written here, not clips.
import * as THREE from 'three';
import { v3, own, CEL, edgeMat, edged, still, celMat } from './look.js';
import { forge, ball, hash } from './forge.js';

/** where in the run clip (shares of it) a foot comes down: the left one, the right one; the moon's floaty strides put them down a little sooner */
export const FEET = Object.freeze({ moon: [0.155, 0.665], earth: [0.215, 0.73] }), FOOT_AHEAD = 0.025;   // (handed over this much before (s): a step's sound needs that long to its loudest moment)
export const TALL = 1.8, SEAT = 0.66;      // how tall he is drawn (m) · how much smaller he sits in his ship
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), smooth = x => { const u = clamp(x, 0, 1); return u * u * (3 - 2 * u); }, mix = (a, b, k) => a + (b - a) * k;
const SKIN = `uniform float uCut; uniform vec4 uB[NB]; attribute vec4 aJ; attribute vec4 aW; vec3 arRot(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void arBone(float j, float w, vec3 p, vec3 n, inout vec3 op, inout vec3 on) { if (w <= 0.0) return; int b = int(j + 0.5) * 2; vec4 q = uB[b]; op += w * (arRot(q, p) + uB[b + 1].xyz); on += w * arRot(q, n); }
void arSkin(inout vec3 p, inout vec3 n) { if (p.y < uCut) p = vec3(0.0, uCut, -0.03); vec3 a = vec3(0.0), b = vec3(0.0); arBone(aJ.x, aW.x, p, n, a, b); arBone(aJ.y, aW.y, p, n, a, b); arBone(aJ.z, aW.z, p, n, a, b); arBone(aJ.w, aW.w, p, n, a, b); p = a; n = b; }`;
const V = `${SKIN} varying vec3 vN; varying vec3 vW; varying vec3 vR; varying float vD; varying float vF;
void main() { vec3 p = position, n = normal; vR = position; vF = normal.z; arSkin(p, n); vec4 w = modelMatrix * vec4(p, 1.0); vW = w.xyz; vN = mat3(modelMatrix) * n; vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; }`;
const F = `${CEL} varying vec3 vN; varying vec3 vW; varying vec3 vR; varying float vD; varying float vF; uniform vec3 uEye; uniform sampler2D uEyes; uniform vec4 uBox; uniform float uWhite; uniform vec3 uGlow; uniform vec3 uLo; uniform vec3 uMid; uniform vec3 uHi; uniform vec3 uRimC; uniform float uPx;
void main() { vec3 n = normalize(vN), v = normalize(uEye - vW); float l = dot(n, uSun), w = fwidth(l) + 0.012; vec3 c = mix(mix(uLo, uMid, smoothstep(-w, w, l - 0.02)), uHi, smoothstep(-w, w, l - 0.5));
  float q = max(dot(n, v), 0.0), gq = length(vec2(dFdx(q), dFdy(q))) + 1e-4, away = q / (2.0 * gq), wide = 2.0 * uPx; c = mix(c, uRimC, (1.0 - smoothstep(wide - 0.8, wide + 0.8, away)) * (1.0 - smoothstep(0.55, 0.7, q)) * smoothstep(0.05, 0.3, n.x * 0.85 + n.y * 0.55) * (1.0 - smoothstep(0.42, 0.46, abs(vR.x))));   // (THE RIM, 2 points wide on the side of the light: q / (2 × its slope) = how far a pixel is from where he ends; not on his hands: pale slivers that flicker at his hip)
  vec2 e = (vR.xy - uBox.xy) / (uBox.zw - uBox.xy); if (vF > 0.0 && e.x > 0.0 && e.x < 1.0 && e.y > 0.0 && e.y < 1.0) { float k = texture2D(uEyes, e).r, kw = fwidth(k) + 0.02; vec3 h = normalize(uSun + v); float s = dot(n, h); c = mix(c, mix(vec3(0.02, 0.03, 0.06), vec3(0.95, 1.0, 1.0), smoothstep(0.93, 0.95, s)), smoothstep(0.5 - kw, 0.5 + kw, k)); }
  c = mix(c, vec3(1.0, 1.0, 0.94), uWhite) + uGlow * (0.35 + 0.65 * smoothstep(-0.2, 0.6, -n.y + 0.3)); gl_FragColor = vec4(mix(c, uFogC, smoothstep(uFog.x, uFog.y, vD)), 0.0); }`;

/** the stand-in (his file never came): a capsule with a ball for a head */
function plain(scene) {
  const g = forge([[new THREE.CapsuleGeometry(0.24, 0.72, 6, 14), 0x8fe830, { at: [0, 0.72, 0] }], [ball(0.32, 20, 14), 0xa6ff2e, { at: [0, 1.5, 0] }]]), m = still(new THREE.Mesh(edged(g), celMat({ rim: 0xf0ffc8 }))), e = still(new THREE.Mesh(g, edgeMat())), man = new THREE.Group(); man.add(m, e); scene.add(man);
  return { real: false, m, e, man, white(k) { m.material.uniforms.uFlash.value = k * 0.6; }, pose(S) { const l = S.st === 2 ? 0.5 : 1; m.scale.set(1, l, 1).multiplyScalar(S.size); m.position.set(S.x, S.y + (S.st === 0 && !S.idle ? Math.abs(Math.sin(S.t * 11)) * 0.06 : 0), S.z || 0); m.rotation.set(S.fall ? 1.4 * smooth(S.fall * 1.6) : S.st === 2 ? -0.5 : 0, 0, -S.lean * 0.26); e.position.copy(m.position); e.rotation.copy(m.rotation); e.scale.copy(m.scale); } };
}

export function createAlien(scene, file) {
  if (!file) return plain(scene);
  const NB = file.bones.length, R = file.rows, C = file.clips, ix = n => file.bones.indexOf(n), HEAD = ix('Head'), HIPS = ix('Hips'), SPINE = ix('Spine1'), NECK = ix('Neck'), LEGS = [ix('LeftUpLeg'), ix('RightUpLeg'), ix('LeftLeg'), ix('RightLeg')], ARMS = [ix('LeftArm'), ix('RightArm'), ix('LeftForeArm'), ix('RightForeArm')], J = file.joints, K = TALL / 1.9;
  const uB = Array.from({ length: NB * 2 }, () => new THREE.Vector4(0, 0, 0, 1)), twin = file.bones.map(n => ix(n.startsWith('Left') ? n.replace('Left', 'Right') : n.replace('Right', 'Left'))), upper = file.bones.map(n => (/Spine|Neck|Head|Shoulder|Arm|Hand/.test(n) ? 1 : 0));
  const uCut = { value: -9 };   // (in the ship his legs are not drawn)
  const mat = new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F, defines: { NB: NB * 2 }, uniforms: own({ uCut, uB: { value: uB }, uEyes: { value: file.eyes }, uBox: { value: new THREE.Vector4(...file.eye) }, uWhite: { value: 0 }, uGlow: { value: new THREE.Vector3() }, uLo: { value: v3(0x3fa51e) }, uMid: { value: v3(0x7cd926) }, uHi: { value: v3(0xa6ff2e) }, uRimC: { value: v3(0xf4ffd8) } }) });
  const em = edgeMat({ head: SKIN, main: 'arSkin(p, n);' }, { uCut, uB: { value: uB } }); em.defines = { NB: NB * 2 }; em.vertexShader = em.vertexShader.replace(/\}\s*$/, '{ vec4 b = projectionMatrix * vec4(v.xy, v.z - 0.07, 1.0); gl_Position.z = b.z / b.w * gl_Position.w; } }');   // (a hand's breadth behind him: round him it shows, in the folds of his skin it doesn't)
  const g = file.geo; g.setAttribute('aE', g.attributes.normal); const m = still(new THREE.Mesh(g, mat)), e = still(new THREE.Mesh(g, em)), man = new THREE.Group(); man.add(m, e); scene.add(man); m.matrixAutoUpdate = e.matrixAutoUpdate = false;

  // ---- poses: each bone's turn against its parent (4 numbers) + the hips' place (3). Two poses mixed this way stay one body: from the hips outwards every joint hangs on the one before it
  const NQ = NB * 4, NW = NQ + 3, P = () => new Float32Array(NW), A = P(), B = P(), T = P(), O = P(), from = P(), up = { from: 0 }, PA = file.parents, RP = new Float32Array(file.rows.length / (NB * 8) * NW), G = new Float32Array(NQ), GP = new Float32Array(NB * 3);
  const q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), eu = new THREE.Euler(), v = new THREE.Vector3();
  for (let r = 0; r * NB * 8 < R.length; r++) { const o = r * NB * 8, w = r * NW; for (let i = 0; i < NB; i++) { const a = o + i * 8; q.set(R[a], R[a + 1], R[a + 2], R[a + 3]).normalize(); if (PA[i] < 0) { v.set(...J[i]).applyQuaternion(q); RP[w + NQ] = v.x + R[a + 4]; RP[w + NQ + 1] = v.y + R[a + 5]; RP[w + NQ + 2] = v.z + R[a + 6]; } else { const b = o + PA[i] * 8; q2.set(R[b], R[b + 1], R[b + 2], R[b + 3]).normalize().invert(); q.premultiply(q2); } RP[w + i * 4] = q.x; RP[w + i * 4 + 1] = q.y; RP[w + i * 4 + 2] = q.z; RP[w + i * 4 + 3] = q.w; } }
  /** out = x[a …] → y[b …] by w (`part`: only his upper body) */
  function lerp(out, x, a, y, b, w, part) {
    for (let i = 0; i < NQ; i += 4) { const k = part && !upper[i >> 2] ? 0 : w, a0 = x[a + i], a1 = x[a + i + 1], a2 = x[a + i + 2], a3 = x[a + i + 3], b0 = y[b + i], b1 = y[b + i + 1], b2 = y[b + i + 2], b3 = y[b + i + 3], s = a0 * b0 + a1 * b1 + a2 * b2 + a3 * b3 < 0 ? -k : k, h = 1 - k, c0 = a0 * h + b0 * s, c1 = a1 * h + b1 * s, c2 = a2 * h + b2 * s, c3 = a3 * h + b3 * s, l = 1 / (Math.sqrt(c0 * c0 + c1 * c1 + c2 * c2 + c3 * c3) || 1); out[i] = c0 * l; out[i + 1] = c1 * l; out[i + 2] = c2 * l; out[i + 3] = c3 * l; }
    const k = part ? 0 : w; for (let i = NQ; i < NW; i++) out[i] = x[a + i] * (1 - k) + y[b + i] * k;
  }
  const blend = (out, x, y, w, part) => lerp(out, x, 0, y, 0, w, part);
  /** clip `c` at frame `f` → the pose; returns the lowest place of his skin in it */
  function take(out, c, f) { const k = C[c]; f = k.loop ? ((f % k.frames) + k.frames) % k.frames : clamp(f, 0, k.frames - 1); const r = Math.floor(f), w = f - r; lerp(out, RP, (k.row + r) * NW, RP, (k.row + r + 1) * NW, w); return file.low[k.row + r] * (1 - w) + file.low[k.row + r + 1] * w; }
  /** left and right swapped */
  function mirror(out, a) { for (let i = 0; i < NB; i++) { const o = twin[i] * 4, n = i * 4; out[o] = a[n]; out[o + 1] = -a[n + 1]; out[o + 2] = -a[n + 2]; out[o + 3] = a[n + 3]; } out[NQ] = -a[NQ]; out[NQ + 1] = a[NQ + 1]; out[NQ + 2] = a[NQ + 2]; }
  /** one joint turned a little more (x to his left, y up, z the way he looks); all that hangs on it goes along */
  function turn(o, b, rx, ry, rz) { const i = b * 4; q.setFromEuler(eu.set(rx, ry, rz, 'XYZ')).multiply(q2.set(o[i], o[i + 1], o[i + 2], o[i + 3])); o[i] = q.x; o[i + 1] = q.y; o[i + 2] = q.z; o[i + 3] = q.w; }
  /** the pose → the skin's numbers, from the hips outwards */
  function body(o) {
    for (let i = 0; i < NB; i++) { const n = i * 4, p = PA[i], j = J[i]; q2.set(o[n], o[n + 1], o[n + 2], o[n + 3]); if (p < 0) { v.set(o[NQ], o[NQ + 1], o[NQ + 2]); } else { const m2 = p * 4, k = J[p]; q.set(G[m2], G[m2 + 1], G[m2 + 2], G[m2 + 3]); v.set(j[0] - k[0], j[1] - k[1], j[2] - k[2]).applyQuaternion(q); v.x += GP[p * 3]; v.y += GP[p * 3 + 1]; v.z += GP[p * 3 + 2]; q2.premultiply(q); }
      G[n] = q2.x; G[n + 1] = q2.y; G[n + 2] = q2.z; G[n + 3] = q2.w; GP[i * 3] = v.x; GP[i * 3 + 1] = v.y; GP[i * 3 + 2] = v.z; uB[i * 2].set(q2.x, q2.y, q2.z, q2.w); const x = v.x, y = v.y, z = v.z; v.set(j[0], j[1], j[2]).applyQuaternion(q2); uB[i * 2 + 1].set(x - v.x, y - v.y, z - v.z, 0); }
  }

  const M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), q3 = new THREE.Quaternion(), v2 = new THREE.Vector3(), v4 = new THREE.Vector3(), st = { key: '', at: 0, ph: 0, head: 0, lift: 0, hit: 9, sq: 0, b: 0, yaw: 0, jump: -1, spin: 0 }; let first = true;
  // ---- the poses made here (R4): joint turns from the way he was built (upright, arms a little out). `hip` = how high his hips are, set by hand
  const pose = (hip, ...turns) => { const o = P(); for (let i = 0; i < NB; i++) o[i * 4 + 3] = 1; o[NQ] = J[0][0]; o[NQ + 1] = hip; o[NQ + 2] = J[0][2]; for (const [b, x, y, z] of turns) turn(o, b, x, y, z); return o; };
  // THE SLIDE: feet first, leaning back, his left leg out ahead, the right one bent, the right hand on the ground behind him, the left one up, his head up
  const SLIDE = pose(0.13, [HIPS, -1.02, 0, 0], [NECK, 0.3, 0, 0], [HEAD, 0.26, 0, 0], [LEGS[0], -0.52, 0, 0.42], [LEGS[1], -1.3, 0, 0], [LEGS[3], 2.0, 0, 0], [ARMS[0], -0.7, -0.75, 0.1], [ARMS[2], 0, 0, 0.4], [ARMS[1], 0, -0.62, -0.86]);
  // THE SOMERSAULT's ball + THE STAR (his feet 1.2 m apart, his arms a V)
  const BALL = pose(J[0][1], [LEGS[0], -2.15, 0, 0.1], [LEGS[1], -2.15, 0, -0.1], [LEGS[2], 2.3, 0, 0], [LEGS[3], 2.3, 0, 0], [SPINE, 0.5, 0, 0], [NECK, 0.1, 0, 0], [HEAD, 0.1, 0, 0], [ARMS[0], 0.1, -1.35, 0], [ARMS[1], 0.1, 1.35, 0], [ARMS[2], 0, -0.7, 0], [ARMS[3], 0, 0.7, 0]);
  const STAR = pose(J[0][1], [LEGS[0], 0, 0, 0.74], [LEGS[1], 0, 0, -0.74], [ARMS[0], 0, 0, 1.62], [ARMS[1], 0, 0, -1.62], [SPINE, -0.08, 0, 0], [HEAD, -0.12, 0, 0]);
  const LEAP = 0, TUCK = 1, FLIP = 2, STARRY = 3, ON_MOON = [LEAP, FLIP, STARRY], ON_EARTH = [LEAP, TUCK], TURN = Math.PI * 2, PIVOT = [0.3, 0.1];
  /** which jump: the run's tick says, never the same one twice in a row */
  function pick(S) { if (S.board) return LEAP; const L = S.moon ? ON_MOON : ON_EARTH, n = Math.floor(hash((S.tick | 0) + 77) * L.length) % L.length; return L[n] === st.jump ? L[(n + 1) % L.length] : L[n]; }
  take(O, 'fall', 0);
  return {
    real: true, m, e, man, tris: g.index.count / 3, onStep: null, get phase() { return st.ph; },
    white(k) { mat.uniforms.uWhite.value = k; }, glow(r, gg, b) { mat.uniforms.uGlow.value.set(r, gg, b); },
    hit() { st.hit = 0; }, land(hard) { st.sq = hard ? 1.35 : 1; }, reset() { st.hit = 9; st.sq = 0; st.head = 0; st.spin = 0; st.jump = -1; },
    /** S: { x, y, z, st, at, T (how long this move takes, ticks), moon, v, lean, idle, seat, fall (0 … 1), size, dt, t, tick (when this move began), board (the leap into the ship), px (pixels a point) } */
    pose(S) {
      uCut.value = S.seat ? 0.6 : -9; const dt = S.dt, key = S.fall ? 'fall' : S.rise ? 'rise' : S.idle ? 'idle' : S.seat ? 'seat' : S.st === 2 ? 'slide' : S.st === 1 ? 'jump' : S.st === 3 ? 'bounce' : S.st === 4 ? 'slam' : 'run', q1 = S.T ? clamp(S.at / S.T, 0, 1) : 0; let low = 0, bob = 0, pitch = 0;
      // (a jump out of a jump is a new pose too: its tick starts again)
      if (key !== st.key || (S.at < st.at - 2 && key !== 'run')) { from.set(O); up.from = st.lift; st.b = 0; st.key = key; if (key === 'jump') st.jump = pick(S); } st.at = S.at; st.b += dt; st.hit += dt;
      if (key === 'fall') low = take(T, 'fall', S.fall * (C.fall.frames - 1));
      else if (key === 'rise') { take(A, 'fall', 0); blend(T, A, STAR, 0.5 + 0.06 * Math.sin(S.t * 3.1)); turn(T, HEAD, -0.3, 0, 0); turn(T, SPINE, -0.06, 0.1 * Math.sin(S.t * 1.7), 0); }   // (in the beam: his arms + legs a little open, he looks up at his ship)
      else if (key === 'idle' || key === 'seat') { low = take(T, 'fall', 0); const b = Math.sin(S.t * 2.1); turn(T, SPINE, 0.035 * b + (S.seat ? 0.1 : 0.05), 0.05 * Math.sin(S.t * 0.7), 0); turn(T, HEAD, -0.03 * b - (S.seat ? 0.04 : 0), 0.16 * Math.sin(S.t * 0.55), 0); bob = S.seat ? 0 : 0.012 * b; }
      else if (key === 'run') {
        // THE MOON: long, floaty strides (a hang in every step, the legs far apart in it); ON EARTH quicker + lower. A step = half the clip.
        const hz = S.moon ? 1.42 + (S.v - 15) * 0.045 : 1.62 + clamp((S.v - 15) / 30, 0, 1) * 0.6; const p0 = st.ph + hz * FOOT_AHEAD; st.ph = (st.ph + dt * hz) % 1; if (dt > 0 && st.b > 0.1 && st.hit > 0.35 && this.onStep) for (const f of S.moon ? FEET.moon : FEET.earth) { const a = (p0 - f + 2) % 1; if (a + dt * hz >= 1) this.onStep(!!S.moon); } const step = (st.ph * 2 + 0.72) % 1, hang = S.moon ? Math.sin(Math.PI * step) : 0, warp = S.moon ? 0.055 * Math.sin(2 * Math.PI * (st.ph * 2 + 0.72)) : 0;
        low = take(A, 'run', (st.ph + warp) * C.run.frames);
        if (S.moon) { const right = (st.ph * 2 + 0.72) % 2 < 1; take(B, 'leap', 8); if (right) { mirror(T, B); blend(T, A, T, 0.5 * hang * hang); } else blend(T, A, B, 0.5 * hang * hang); lerp(T, T, 0, A, 0, 0.8, true); bob = 0.2 * hang; low = -0.05; }   // (the leap lends its legs, not its arms: they would point sideways twice a stride)
        else { T.set(A); low = 0.0; bob = -0.05; } pitch = S.moon ? 0.05 : 0.13;
      } else if (key === 'jump' && st.jump === LEAP) { const f = q1 < 0.16 ? q1 / 0.16 * 5.5 : q1 < 0.72 ? 5.5 + (q1 - 0.16) / 0.56 * 5 : 10.5 + (q1 - 0.72) / 0.28 * 6.5; take(T, 'leap', f); low = 0.05; pitch = 0.12 - 0.2 * q1; }
      else if (key === 'jump' && st.jump !== TUCK) {   // (the somersault: tight from 18 %, upside down at the top, open by 75 % · the star: open from 32 to 66 % = 0.3 s and a bit)
        const f = st.jump === FLIP, k = f ? smooth((q1 - 0.08) / 0.14) * (1 - smooth((q1 - 0.6) / 0.15)) : smooth((q1 - 0.14) / 0.18) * (1 - smooth((q1 - 0.66) / 0.22)); take(A, 'leap', q1 < 0.5 ? 5 * smooth(q1 / 0.2) : 11 + (q1 - 0.5) * 12); if (f && q1 >= 0.5) { take(B, 'fall', 0); blend(A, A, B, 0.7); } blend(T, A, f ? BALL : STAR, k); low = 0.05 * (1 - k); pitch = f ? 0 : 0.04;
        if (f) st.spin = TURN * smooth(Math.pow(clamp((q1 - 0.12) / 0.63, 0, 1), 1.37));
      } else if (key === 'jump' || key === 'bounce') { const k = Math.sin(Math.PI * q1), tuck = key === 'jump' ? smooth(k * 1.3) * 0.9 : smooth((q1 - 0.34) / 0.12) * (1 - smooth((q1 - 0.62) / 0.14)); take(A, 'leap', key === 'jump' ? 4 + q1 * 12 : q1 < 0.7 ? 7.5 : 7.5 + (q1 - 0.7) / 0.3 * 9); take(B, 'fall', 0); lerp(B, B, 0, A, 0, 1, true); turn(B, LEGS[0], -1.75, 0, 0.12); turn(B, LEGS[1], -1.75, 0, -0.12); turn(B, LEGS[2], 1.9, 0, 0); turn(B, LEGS[3], 1.9, 0, 0); turn(B, SPINE, 0.45, 0, 0); if (key === 'bounce') blend(A, A, STAR, smooth((q1 - 0.02) / 0.1) * (1 - smooth((q1 - 0.26) / 0.1))); blend(T, A, B, tuck); low = 0.05; pitch = key === 'jump' ? 0.22 : 0.3 * tuck; }   // (off the cow: wide open, then the tuck)
      else if (key === 'slam') { take(T, 'leap', 15); low = -0.04; pitch = -0.08; }
      else if (key === 'slide') { T.set(SLIDE); const b = Math.sin(S.t * 31); turn(T, ARMS[0], 0.05 * b, 0, 0.04 * b); turn(T, HEAD, 0.02 * b, 0, 0); const b2 = Math.sin(S.t * 13); turn(T, ARMS[1], 0.05 * b2, 0, 0.16 * b2); turn(T, LEGS[0], 0.05 * b2, 0, 0.03 * b); turn(T, SPINE, 0.05 * b2, 0, 0); if (S.T - S.at < 4.2) { take(A, 'run', st.ph * C.run.frames); blend(T, T, A, smooth(1 - (S.T - S.at) / 4.2)); } }
      // A HIT: a stumble through the slow-down, all of him on the ground, his upper body only in a jump or a slide
      if (st.hit < 0.42 && !S.fall && !S.seat) { const l2 = take(A, 'hit', st.hit / 0.4 * (C.hit.frames - 1)), w = smooth(st.hit / 0.05) * (1 - smooth((st.hit - 0.32) / 0.1)), part = key !== 'run'; blend(T, T, A, w * (part ? 0.75 : 1), part); if (!part) { low = mix(low, l2, w); bob *= 1 - w; } }
      const w = first ? 1 : smooth(st.b / (key === 'slide' ? 0.07 : key === 'run' ? 0.1 : 0.075)); first = false; blend(O, from, T, w); const lift = mix(up.from, bob - low, w); st.lift = lift;
      // a lane change: he leans into it, his head a touch late
      st.head += (S.lean - st.head) * (1 - Math.exp(-dt * 9)); const late = S.lean - st.head;
      // (THE TURN lies on top of the pose: whatever stops the jump, it goes on FORWARD to its end within a tenth of a second)
      if (st.spin > 0 && !(key === 'jump' && st.jump === FLIP)) { st.spin += (st.spin < 0.6 ? -1 : 1) * dt * 45; if (st.spin <= 0 || st.spin >= TURN) st.spin = 0; }
      const spin = st.spin > 0 && st.spin < TURN; if ((Math.abs(late) > 0.01 && !S.fall) || spin) { T.set(O); if (Math.abs(late) > 0.01 && !S.fall) turn(T, HEAD, 0, late * 0.5, -late * 0.3); if (spin) { turn(T, HIPS, st.spin, 0, 0); const c = Math.cos(st.spin), s = Math.sin(st.spin), [py, pz] = PIVOT; T[NQ + 1] += py - (py * c - pz * s); T[NQ + 2] += pz - (py * s + pz * c); } body(T); } else body(O);
      st.sq = Math.max(0, st.sq - dt / 0.12); const sq = key === 'slide' || S.fall ? 0 : 0.15 * Math.min(1.3, st.sq) * smooth(st.sq * 3), s = K * S.size; v2.set(s * (1 + sq * 0.5), s * (1 - sq), s * (1 + sq * 0.5));
      // (he looks down the road, −z: turned round once, then the lean about his feet)
      q3.setFromEuler(eu.set(S.seat ? S.rx || 0 : -pitch, 0, -S.lean * (S.seat ? 0.42 : 0.36), 'ZXY')); st.yaw += ((key === 'slide' && S.T - S.at > 3 ? 0.6 : 0) - st.yaw) * (1 - Math.exp(-dt * 34));   // (in the slide he is turned by about 30 degrees: the leg he stretches out shows beside him)
      M.compose(v4.set(S.x + st.yaw * 0.12, S.y + lift * s, (S.z || 0) + st.yaw * 0.2), q3, v2); M2.makeRotationY(Math.PI + st.yaw); M.multiply(M2); m.matrix.copy(M); e.matrix.copy(M); m.matrixWorldNeedsUpdate = e.matrixWorldNeedsUpdate = true;
    },
  };
}
