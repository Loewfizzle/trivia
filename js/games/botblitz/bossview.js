// BOT BLITZ — THE BOSS, the picture (P3F, docs/botblitz.md "THE BOSS"): he hangs in the SKY, never over the road: his place is said in the page's own px (under the score, above the crest), so he is as big for
// one bot as for five hundred. His four parts on their pivots (assets/botblitz/models/boss.glb), steel shutters built here, a light outline all round him; what flies up there (blasts, smoke, pieces, the beams on
// their way down) is one mesh of flat quads in px; the red lanes, the gap + his shadow are one strip on the causeway. DECORATION: fight.js says when, engine.js who is hit. No purple, no pink.
import * as THREE from 'three';
import { geoOf, standIn, standEdge, dot } from './model.js';
import { ADDITIVE, BEND, still, instanced, upload } from './glsl.js';
import { CAM } from './look.js';
import { FP, BS } from './tuning.js';
import { createRay } from './ray.js';
import { ENTER, CLAWS, CORE, DYING, LEAVING, GONE, LEFT, RIGHT, HEART, isOpen, cwarnOf } from './fight.js';

const NAMES = ['hull', 'claw_L', 'claw_R', 'core'], FAR = 150, TANV = Math.tan(CAM.fov * Math.PI / 360), MOST = 150, MAXQ = MOST + 20, clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v), soft = v => { const t = clamp(v); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
/** his size on the page: how wide (px on a page 390 wide), his own size in the model's units with the claws open · where the sky begins + ends for him (px under the score · over the crest) */
export const BOSS_W = 300, UNDER = 56, OVER = 22, BARE_TOP = 60;   // (BARE_TOP, P3G: with his claws gone his head stays this far under the notch: clear of the score)
/** THE ENTRANCE (ticks of 150): the shadow runs · he rises · his claws snap open + his word · THE END (ticks of 162): blasts until STILL, then nothing moves, then the FLASH */
export const COME = Object.freeze({ shade: 8, rise: 62, up: 102, snap: 106 }), FALL = Object.freeze({ still: 60, flash: 90 });
/** how he hangs: tipped towards you, his claws turned out (yaw), down (pitch) + over (roll); `y` = the model's own middle */
export const POSE = { rx: 0.8, yaw: 0.85, shut: -0.25, pitch: 0.22, roll: 0, y: 1.9, span: 15.6, tall: 6.5 };
/** THE TROPHY: its size, its turn (x, y, z), where it lies from the leader (across, up, towards you) · its shadow (wide, deep, across, towards you) */
export const CLAW = Object.freeze({ size: 0.32, turn: [-0.5, -1.57, 0.06], at: [2.98, 0.22, 0.95], shade: [3.6, 1.5, 2.95, 0.85], crack: 0.3 });
/** THE LEADER in a laser (P4D): the sparks + the glow of it go out this near him (px at 390) */
export const HIM_R = 60;
const HOT = [1, 0.36, 0.14], RED = [1, 0.1, 0.13], PALE = [1, 0.86, 0.72], SMOKE = [0.3, 0.29, 0.31], CHAR = [0.24, 0.25, 0.3], CRIMSON = [0.83, 0.14, 0.22], WHITE = [1, 1, 1], SPIT = [1, 0.66, 0.26];

/** WHERE HIS FOUR PARTS HANG + his bare head's outermost corners (up, towards you), out of his own file (tests/botblitz-start.test.mjs holds them against it): his lasers aim from there, his numbers hang there — also while
 *  his model is still on its way, or never comes (P4E) */
export const HANGS = Object.freeze([[0, 2.4, 0], [2.1, 2.2, -2], [-2.1, 2.2, -2], [0, 2.95, 1.6]]), BARE = 0.32;
export const RIM = Object.freeze([[2.948, -2.281], [2.913, 0.19], [2.569, 1.472], [2.569, 1.472], [2.569, 1.472], [-1.021, 3.339], [-1.021, 3.339], [-1.021, 3.339], [-1.063, 3.319], [-1.063, 3.319], [-1.063, 3.319], [-1.622, 1.689], [-1.852, -0.45], [-1.852, -0.45], [-0.18, -3.558], [-0.18, -3.558], [1.617, -5.291], [2.215, -5.587], [2.215, -5.587], [2.215, -5.587], [2.215, -5.587], [2.215, -5.587], [2.626, -5.093], [2.708, -4.8]]);

/** … everything but his body is here from the first moment: the lanes, the beams, the steel over his core. fill(g, pics) = his body (view.js#land) */
export function createBoss(S) {
  const map = { value: dot(255, true) }, light = { value: dot(0, true) }, geo0 = standIn(true), edge0 = standEdge(true), mine = [map.value, light.value, geo0, edge0], skin = [], ink = [], one = [], oneInk = [], M = NAMES.map(() => new THREE.Matrix4()), pivot = HANGS; let has = false;
  // ---- HIM. A cel shader of his own: each part has its brightness, its glow, its cracks, its white
  const f4 = (...a) => ({ value: new Float32Array(a) }), U = { uPart: { value: M }, tT: map, tG: light, uLit: f4(1, 1, 1, 1), uLamp: f4(1, 1, 1, 0), uCrack: f4(0, 0, 0, 0), uWhite: f4(0, 0, 0, 0), uDark: { value: 0 }, uTime: S.uTime };
  const VS = 'attribute float aPart; uniform mat4 uPart[4]; varying vec2 vUv; varying vec3 vN, vP; varying float vK; void main() { mat4 m = uPart[int(aPart + 0.5)]; vUv = uv; vP = position; vK = aPart; vN = normalize(mat3(modelViewMatrix) * mat3(m) * normal); gl_Position = projectionMatrix * modelViewMatrix * m * vec4(position, 1.0); }';
  const pick = n => `(vK < 0.5 ? ${n}[0] : vK < 1.5 ? ${n}[1] : vK < 2.5 ? ${n}[2] : ${n}[3])`;
  const FS = glow => `precision highp float; uniform sampler2D tT, tG; uniform float uLit[4], uLamp[4], uCrack[4], uWhite[4], uDark, uTime; varying vec2 vUv; varying vec3 vN, vP; varying float vK;
    float cell(vec3 p) { vec3 i = floor(p), f = fract(p); float a = 9.0, b = 9.0; for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) for (int z = -1; z < 2; z++) { vec3 o = vec3(float(x), float(y), float(z)), h = fract(sin((i + o) * mat3(127.1, 311.7, 74.7, 269.5, 183.3, 246.1, 113.5, 271.9, 124.6)) * 43758.5453), d = o + h - f; float q = dot(d, d); if (q < a) { b = a; a = q; } else if (q < b) b = q; } return sqrt(b) - sqrt(a); }
    void main() { float lit = ${pick('uLit')}, lamp = ${pick('uLamp')}, ck = ${pick('uCrack')}, wh = ${pick('uWhite')}; vec3 n = normalize(vN); n = gl_FrontFacing ? n : -n; vec3 G = texture2D(tG, vUv).rgb; float on = smoothstep(0.12, 0.4, max(G.r, G.g));
      float cr = 0.0; if (ck > 0.01) { float e = cell(vP * 0.95); cr = 1.0 - smoothstep(0.015 + 0.03 * ck, 0.05 + 0.06 * ck, e); }
      ${glow ? 'vec3 c = G * on * lamp * 0.8 + vec3(1.0, 0.42, 0.12) * cr * 0.75 * ck + wh * vec3(0.5, 0.42, 0.36); gl_FragColor = vec4(c * (1.0 - uDark), 1.0);' : `vec3 a = pow(texture2D(tT, vUv).rgb, vec3(0.4545)); float d = dot(n, normalize(vec3(-0.35, 0.8, 0.52))); vec3 c = a * (d > 0.5 ? 1.35 : d > 0.02 ? 0.98 : 0.6);
      float r = 1.0 - clamp(n.z, 0.0, 1.0); c += (vK > 0.5 && vK < 2.5 ? vec3(1.0, 0.42, 0.36) : vec3(1.0, 0.12, 0.14)) * smoothstep(0.62, 0.7, r) * 0.75 * smoothstep(-0.5, 0.1, n.y);
      c *= lit; c = mix(c, mix(vec3(0.16, 0.05, 0.05), pow(G, vec3(0.7)) * 1.1, min(1.0, lamp)), on); c = mix(c, mix(vec3(1.0, 0.4, 0.08), vec3(1.0, 0.93, 0.7), smoothstep(0.35, 0.9, cr)), cr * min(1.0, ck * 1.6)); c = mix(c, vec3(1.0, 0.97, 0.93), wh); gl_FragColor = vec4(mix(c, vec3(0.0), uDark), 1.0);`} }`;
  // (THE BARE HEAD's size + place, P3G: his claws gone, his chin up, he fits between `t0` and `y1` on the page — his real outermost corners, as the lens draws them: what is nearer to you stands higher)
  const bareAt = { key: '', s: 1, y: 0 }, fitBare = (most, t0, t1) => {
    const key = `${H} ${t0} ${t1} ${most}`; if (key === bareAt.key) return bareAt; let b = most, Y = (t0 + t1) / 2; const upx = H / (2 * FAR * TANV);
    for (let n = 0; n < 8; n++) { let hi = 1e9, lo = -1e9; for (const [y, z] of RIM) { const e = 0.14, q = v => H / 2 - (H / 2 - Y + v * b) * FAR / (FAR - z * b / upx); hi = Math.min(hi, q(y + e)); lo = Math.max(lo, q(y - e)); } b = Math.min(most, b * (t1 - t0) / (lo - hi)); Y += (t0 - hi + t1 - lo) / 2; }
    bareAt.key = key; bareAt.s = b; bareAt.y = Y; return bareAt; };
  const group = new THREE.Group(), glow = new THREE.Group(), root = new THREE.Group(), rootG = new THREE.Group(); root.matrixAutoUpdate = rootG.matrixAutoUpdate = false; group.add(root); glow.add(rootG);
  const add = (to, geo, m, order) => { const o = new THREE.Mesh(geo, m); o.frustumCulled = false; o.renderOrder = order; o.matrixAutoUpdate = false; to.add(o); for (const [q, L] of [[geo0, skin], [edge0, ink]]) if (geo === q) (to === trophy || to === trophyG ? (L === skin ? one : oneInk) : L).push(o); return o; }, trophy = new THREE.Group(), trophyG = new THREE.Group();
  const uEdge = { value: new THREE.Vector3(1, 0.9, 0.84) }, line = add(root, edge0, new THREE.ShaderMaterial({ uniforms: { uPart: U.uPart, uEdge }, vertexShader: 'attribute float aPart; uniform mat4 uPart[4]; void main() { gl_Position = projectionMatrix * modelViewMatrix * uPart[int(aPart + 0.5)] * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uEdge; void main() { gl_FragColor = vec4(uEdge, 1.0); }', depthWrite: false }), 1.9);   // (drawn first + without depth: only the line AROUND him stays, none inside)
  add(root, geo0, new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: FS(0), side: THREE.DoubleSide }), 2); add(rootG, geo0, new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: FS(1), side: THREE.DoubleSide }), 2);
  // ---- THE TROPHY (P3G, the owner): his broken claw on the road beside the leader's wreck — the same corners, the same shader, its light out, its cracks still hot. Only on the BOSS DESTROYED card
  const cU = { ...U, uPart: { value: NAMES.map(() => new THREE.Matrix4()) }, uLit: f4(1, 1.12, 1, 1), uLamp: f4(0, 0.1, 0, 0), uCrack: f4(0, CLAW.crack, 0, 0), uWhite: f4(0, 0, 0, 0), uDark: { value: 0 } };
  add(trophy, edge0, new THREE.ShaderMaterial({ uniforms: { uPart: cU.uPart, uEdge: { value: new THREE.Vector3(1, 0.86, 0.8) } }, vertexShader: line.material.vertexShader, fragmentShader: line.material.fragmentShader, depthWrite: false }), 3.6);
  add(trophy, geo0, new THREE.ShaderMaterial({ uniforms: cU, vertexShader: VS, fragmentShader: FS(0), side: THREE.DoubleSide }), 3.7); add(trophyG, geo0, new THREE.ShaderMaterial({ uniforms: cU, vertexShader: VS, fragmentShader: FS(1), side: THREE.DoubleSide }), 3.7);
  const shade = add(trophy, new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: { uK: S.uShadow }, ...ADDITIVE, side: THREE.DoubleSide, vertexShader: 'varying vec2 vQ; void main() { vQ = position.xy * 2.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'precision highp float; uniform float uK; varying vec2 vQ; void main() { gl_FragColor = vec4(0.0, 0.01, 0.05, 1.0) * (uK * 1.2 * (1.0 - smoothstep(0.35, 1.0, length(vQ)))); }' }), 2.1);
  // ---- THE SHUTTERS over the core: four steel slats, two go up, two go down (gray = nothing gets through)
  const wide = [1.35, 2.15, 2.25, 1.55], slatK = { value: 1 }, slatH = { value: 0 }, slat = new THREE.BoxGeometry(1, 0.6, 0.3), rib = new THREE.BoxGeometry(1, 0.74, 0.28), slats = [0, 1, 2, 3].map(i => { const L = [add(root, rib, new THREE.ShaderMaterial({ vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'void main() { gl_FragColor = vec4(0.05, 0.05, 0.07, 1.0); }' }), 2), add(root, slat, new THREE.ShaderMaterial({ uniforms: { uK: slatK, uH: slatH }, vertexShader: 'varying vec3 vP, vN; void main() { vP = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uK, uH; varying vec3 vP, vN; void main() { vec3 c = vec3(0.6, 0.64, 0.7) * (vN.y > 0.5 ? 1.3 : vP.y > 0.12 ? 1.18 : vP.y < -0.16 ? 0.62 : 0.92); if (abs(abs(vP.x) - 0.4) < 0.035 && abs(vP.y) < 0.12) c = vec3(0.16, 0.17, 0.2); c = mix(c * uK, vec3(1.0, 0.5, 0.16) + vec3(0.0, 0.4, 0.5) * smoothstep(0.1, 0.3, abs(vP.y)), uH); gl_FragColor = vec4(c, 1.0); }' }), 2)]; const black = add(rootG, slat, new THREE.MeshBasicMaterial({ color: 0 }), 2); return { L, black, i }; });
  // ---- WHAT FLIES UP THERE: quads in px of the page. aA: x0, y0, x1, y1 (a beam) or x, y, turn, - · aB: size at both ends, kind (0 beam · 1 light · 2 smoke · 3 a piece), life · aC: colour + alpha
  const uV = { value: new THREE.Vector2(1, 1) }, uHim = { value: new THREE.Vector3() }, { geo: sg, a: sa } = instanced(new THREE.PlaneGeometry(1, 1), MAXQ, { aA: 4, aB: 4, aC: 4 }), A = sa.aA.array, B4 = sa.aB.array, C4 = sa.aC.array;
  const skyM = k => still(new THREE.Mesh(sg, new THREE.ShaderMaterial({ uniforms: { uV, uTime: S.uTime, uHim }, ...ADDITIVE, depthTest: false, side: THREE.DoubleSide,
    vertexShader: 'uniform vec2 uV; attribute vec4 aA, aB, aC; varying vec2 vQ, vAt; varying vec4 vC; varying float vK, vL; void main() { vQ = position.xy * 2.0; vC = aC; vK = aB.z; vL = aB.w; vec2 p; if (aB.z < 0.5) { vec2 d = aA.zw - aA.xy, n = normalize(vec2(-d.y, d.x)); float t = position.y + 0.5; p = aA.xy + d * t + n * position.x * mix(aB.x, aB.y, t); } else { float c = cos(aA.z), s = sin(aA.z); vec2 q = position.xy * aB.xy; p = aA.xy + vec2(c * q.x - s * q.y, s * q.x + c * q.y); } vAt = p; gl_Position = vec4(p.x * uV.x - 1.0, 1.0 - p.y * uV.y, 0.0, 1.0); }',
    fragmentShader: `precision highp float; uniform float uTime; uniform vec3 uHim; varying vec2 vQ, vAt; varying vec4 vC; varying float vK, vL; void main() { float d = length(vQ), a, w = 0.0; vec3 c = vC.rgb;
      if (vK < 0.5) { float x = abs(vQ.x); a = 1.0 - smoothstep(0.72, 1.0, x); w = 1.0 - smoothstep(0.2, 0.42, x + 0.07 * sin(vQ.y * 9.0 - uTime * 40.0)); }
      else if (vK < 1.5) { a = (1.0 - smoothstep(0.1, 1.0, d)); a *= a; w = 1.0 - smoothstep(0.12, 0.5, d); a = max(a, w); }
      else if (vK < 2.5) { a = 1.0 - smoothstep(0.5, 0.95, d + 0.1 * sin(atan(vQ.y, vQ.x) * 5.0 + vL * 9.0)); c *= 1.0 + 0.25 * vQ.y; ${k ? 'discard;' : 'gl_FragColor = vec4(c, 1.0) * a * vC.a; return;'} }
      else { vec2 q = abs(vQ); float e = max(max(q.x, q.y), (q.x + q.y) * 0.68 + 0.12 * vQ.x); if (e > 0.94) discard; ${k ? 'discard;' : 'c = mix(c * (vQ.y < 0.1 ? 1.2 : 0.7), vec3(1.0, 0.88, 0.8), step(0.7, e)); gl_FragColor = vec4(c, 1.0) * vC.a; return;'} }
      a *= vC.a * smoothstep(0.35, 1.0, length(vAt - uHim.xy) / max(1.0, uHim.z)); if (a < 0.004) discard; c = mix(c, vec3(1.0, 0.97, 0.92), w); gl_FragColor = vec4(c * a * ${k ? '0.7' : '1.0'}, ${k ? '0.0' : 'a * 0.75'}); }` })));
  const sky = skyM(0), skyG = skyM(1); sky.renderOrder = skyG.renderOrder = 6.55; group.add(sky); glow.add(skyG); let n = 0;
  const quad = (x0, y0, x1, y1, w0, w1, k, l, c, al) => { if (n >= MAXQ || al < 0.004) return; const o = n++ * 4; A[o] = x0; A[o + 1] = y0; A[o + 2] = x1; A[o + 3] = y1; B4[o] = w0; B4[o + 1] = w1; B4[o + 2] = k; B4[o + 3] = l; C4[o] = c[0]; C4[o + 1] = c[1]; C4[o + 2] = c[2]; C4[o + 3] = al; };
  // ---- THE ROAD: a claw's lane · the flood with its gap · his shadow. Once under the crowd, once thin over it (a warning is seen through five hundred bots; of THE GAP only its two light edges, P4D: its blue chevrons tinted the bots)
  const rg = new THREE.PlaneGeometry(1, 1, 1, 60), rU = { uBend: S.uBend, uTime: S.uTime, uKind: { value: 0 }, uX: { value: 0 }, uP: { value: 0 }, uBurn: { value: 0 }, uA: { value: 1 }, uShade: { value: -99 } }, R0 = -7, R1 = 57;
  const road = (over, k) => still(new THREE.Mesh(rg, new THREE.ShaderMaterial({ uniforms: rU, ...ADDITIVE, side: THREE.DoubleSide, depthTest: !over, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, vertexShader: `${BEND} varying vec2 vP; void main() { float f = mix(${R0.toFixed(1)}, ${R1.toFixed(1)}, position.y + 0.5); vP = vec2(position.x * 8.96, f); gl_Position = projectionMatrix * viewMatrix * vec4(vP.x, 0.035 - drop(f), -f, 1.0); }`,
    fragmentShader: `precision highp float; uniform float uTime, uKind, uX, uP, uBurn, uA, uShade; varying vec2 vP;
      void main() { float x = vP.x, f = vP.y, d = abs(x - uX), ax = fwidth(x) + 0.004, ay = fwidth(f) + 0.01; vec4 o = vec4(0.0);
        if (uShade > -50.0) { float q = (f - uShade) / 9.0, w = 1.0 - 0.25 * cos(x * 0.7); float s = 1.0 - smoothstep(0.55, 1.0, max(abs(q), abs(x) / (4.6 * w))); s = max(s, (1.0 - smoothstep(0.6, 0.9, abs(q + 0.5))) * smoothstep(1.4, 1.9, abs(x)) * (1.0 - smoothstep(3.6, 4.2, abs(x)))); o = vec4(0.0, 0.0, 0.0, 0.97 * s); }
        if (uKind > 0.5 && uKind < 1.5 && uBurn < 0.5 && d < 1.5) { float e = 1.5 - d, front = mix(${R1.toFixed(1)}, ${R0.toFixed(1)}, uP), full = smoothstep(front - ay, front + ay, f), rim = 1.0 - smoothstep(0.15, 0.15 + ax, e);
          vec3 c = mix(vec3(0.3, 0.0, 0.025), vec3(0.52, 0.0, 0.04), full); c = mix(c, vec3(1.0, 0.3, 0.22), full * (1.0 - smoothstep(0.5, 2.6, f - front))); c = mix(c, vec3(1.0, 0.86, 0.78), full * (1.0 - smoothstep(0.35, 0.8, f - front))); c = mix(c, vec3(0.1, 0.0, 0.012), rim);
          o = vec4(c, 1.0) * uA * ${over ? 'mix(0.2, 0.85, max(rim, full * (1.0 - smoothstep(0.5, 1.6, f - front))))' : '0.94'}; }
        if (uKind > 1.5) { float into = 1.5 - d; if (into > 0.0) { float ch = step(0.5, fract((f - abs(x - uX) * 0.9) * 0.42 - uTime * 1.3)) * step(abs(x - uX), 1.12), rim = 1.0 - smoothstep(0.17, 0.17 + ax, into); vec3 c = mix(vec3(0.012, 0.03, 0.12), vec3(0.16, 0.5, 1.0), ch * 0.95); c = mix(c, vec3(0.62, 0.88, 1.0), rim); o = vec4(c, 1.0) * uA * ${over ? 'rim * 0.95' : '0.96'}; }
          else { float side = x < uX ? (x + 4.48) / max(0.02, uX - 1.5 + 4.48) : (4.48 - x) / max(0.02, 4.48 - uX - 1.5), full = 1.0 - smoothstep(uP - 0.02, uP + 0.02, side); vec3 c = mix(vec3(0.3, 0.0, 0.025), vec3(0.52, 0.0, 0.04), full); c = mix(c, vec3(1.0, 0.78, 0.7), full * smoothstep(uP - 0.13, uP - 0.03, side)); c = mix(c, vec3(0.1, 0.0, 0.012), (1.0 - smoothstep(0.13, 0.13 + ax, -into)));
            o = vec4(c, 1.0) * uA * ${over ? '0.2' : '0.94'} * (1.0 - uBurn); } }
        // (HE BURNS, P4C: his beam flies through the air — ray.js; the road only takes its dim red light, never in the gap)
        ${over ? '' : 'if (uBurn > 0.5 && uKind > 0.5 && !(uKind > 1.5 && d < 1.5)) { float g = uKind > 1.5 ? 0.3 : 0.62 * exp(-max(0.0, d - 1.2) * 0.75); g *= (1.0 - smoothstep(3.0, 26.0, f)) * (0.88 + 0.12 * sin(uTime * 61.0)); o = vec4(0.5, 0.0, 0.03, 0.62) * g; }'}
        o *= smoothstep(${R0.toFixed(1)}, ${(R0 + 1.5).toFixed(1)}, f); if (o.a < 0.004) discard; ${k ? 'gl_FragColor = vec4(o.rgb * 0.18, 0.0);' : 'gl_FragColor = o;'} }` })));
  const under = road(0, 0), over = road(1, 0), roadG = road(0, 1); under.renderOrder = 1.6; over.renderOrder = 6.2; roadG.renderOrder = 1.6; group.add(under, over); glow.add(roadG); const ray = createRay(S); group.add(ray.mesh); glow.add(ray.glow);

  // ---- the state of the picture
  const P = Array.from({ length: MOST }, () => ({ t: 9, l: 0, x: 0, y: 0, u: 0, v: 0, g: 0, s: 0, k: 1, c: WHITE, r: 0, w: 0, suck: 0 })); let pi = 0, seed = 4711, time = 0, side = 0, target = 0, W = 390, H = 844, y0 = 60, y1 = 190, horizon = 215, px = 1, cx = 195, cy = 125, holeX = 195, holeY = 136, wasOpen = 0, bare = 0, hintT = -1, sparkT = 0, smoke = [0, 0, 0, 0], quake = 0, k390 = 1, boomN = 0, wall = null, knock = false, knockT = 0, back = -1, spitT = 0; const wallAt = [0, 0, 0], slatY = [0, 0, 0, 0];
  const hurt = [0, 0, 0, 0], broke = [0, 0, 0, 0], aimOn = [0, 0, 0, 0], tip = [[0, 0], [0, 0], [0, 0], [0, 0]], mouth = [[0, 0], [0, 0], [0, 0], [0, 0]], e3 = new THREE.Euler(), m4 = new THREE.Matrix4(), v3 = new THREE.Vector3(), pos = new THREE.Vector3(), base = new THREE.Matrix4(), q3 = new THREE.Vector3(), rnd = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
  const spawn = (x, y, u, v, l, s, k, c, o = {}) => { const p = P[pi]; pi = (pi + 1) % MOST; p.t = -(o.wait || 0); p.l = l; p.x = x; p.y = y; p.u = u; p.v = v; p.g = o.g || 0; p.s = s; p.k = k; p.c = c; p.r = rnd() * 6.3; p.w = (rnd() - 0.5) * (o.spin || 0); p.suck = o.suck || 0; };
  /** a blast up there: light, fire, smoke, `m` pieces */
  function blast(x, y, s, m = 6, wait = 0) { const z = s * k390; spawn(x, y, 0, 0, 0.26, z * 2.1, 1, WHITE, { wait }); spawn(x, y, 0, 0, 0.42, z * 1.5, 1, HOT, { wait }); for (let i = 0; i < 5; i++) { const a = rnd() * 6.3, v = z * (0.8 + rnd()); spawn(x, y, Math.cos(a) * v, Math.sin(a) * v, 0.5 + 0.3 * rnd(), z * (0.5 + 0.3 * rnd()), i < 3 ? 1 : 2, i < 3 ? HOT : SMOKE, { wait }); } for (let i = 0; i < m; i++) { const a = rnd() * 6.3, v = z * (2 + 2.4 * rnd()); spawn(x, y, Math.cos(a) * v, Math.sin(a) * v - z, 0.8 + 0.5 * rnd(), (5 + 8 * rnd()) * k390, 3, i & 1 ? CHAR : CRIMSON, { wait, g: 260, spin: 18 }); } }
  const part = (i, rx, ry, rz, dx = 0, dy = 0, dz = 0) => { const p = pivot[i]; e3.set(rx, ry, rz, 'YXZ'); M[i].makeRotationFromEuler(e3); M[i].setPosition(p[0] + dx, p[1] + dy, p[2] + dz); };
  /** a point of a part → px */
  const place = (i, x, y, z, out) => { q3.set(x, y, z).applyMatrix4(M[i]).applyMatrix4(base); out[0] = cx + q3.x * px; out[1] = cy - q3.y * px; return out; };
  /** … a point of his own body (the model's units) → px, exactly as the lens sees it (what is nearer to you stands higher) */
  const raw = (x, y, z, out) => { q3.set(x, y, z).applyMatrix4(base); const k = FAR / (FAR - q3.z * px * 2 * FAR * TANV / H); out[0] = W / 2 + (cx - W / 2 + q3.x * px) * k; out[1] = H / 2 - (H / 2 - cy + q3.y * px) * k; return out; };
  const api = {
    group, glow, trophy, trophyG, pose: POSE, tris: 0, tip, mouth, has: () => has,
    /** his model is here: { tex, draw, on } */
    fill(g, [m, l]) {
      if (g.nodes.map(n => n.name).join() !== NAMES.join()) return null; const all = geoOf({ position: [g.position, 3], normal: [g.normal, 3], uv: [g.uv, 2], aPart: [g.aPart, 1] }, g.index), rim = geoOf({ position: [g.edge, 3], aPart: [g.edgePart, 1] }), claw = geoOf(Object.fromEntries(Object.entries(all.attributes).map(([k, a]) => [k, [a]])), g.one), clawE = geoOf(Object.fromEntries(Object.entries(rim.attributes).map(([k, a]) => [k, [a]])), g.edgeOne); mine.push(all, rim, claw, clawE, m, l);
      return { tex: [m, l], draw: [[all, skin[0].material], [rim, line.material], [claw, one[0].material], [clawE, oneInk[0].material]], on() { for (const [L, q] of [[skin, all], [ink, rim], [one, claw], [oneInk, clawE]]) for (const o of L) o.geometry = q; map.value = m; light.value = l; api.tris = g.index.length / 3; has = true; seen(); } };
    },
    size(w, h, safeT) { W = w; H = h; k390 = Math.min(1.25, w / 390); uV.value.set(2 / w, 2 / h); ray.size(w, h); api.top = safeT; },
    clear() { for (const p of P) p.t = p.l = 9; for (const L of [hurt, broke, smoke, aimOn]) L.fill(0); hintT = -1; wall = null; knock = false; knockT = 0; back = -1; ray.clear(); wasOpen = bare = 0; boomN = 0; quake = 0; target = 0; rU.uShade.value = -99; },
    /** THE ARMY SAVES YOU (P4B): his beam ends at the wall before the leader at `x` (units) · null = it runs through */
    shield(x) { wall = x; },
    /** HIS LAST OPENING (P4C): from here on he pulls back into the sky, a little at a time */
    pull() { if (back < 0) back = 0; },
    /** THE SHUT CORE (P4C): your bolts are flying at it — they bounce off its shutters (a picture: nothing is hit) → where they aim (px) */
    knock(on) { knock = on; return mouth[3]; }, ray,
    /** THE TROPHY lies beside the leader's place `x` (units), or is gone */
    claw(on, x = 0) { trophy.visible = trophyG.visible = on; if (on) lay(x, CLAW.size); },
    /** THE HINT: a minute before, his dark shape glides once across the bright ring */
    hint() { hintT = 0; },
    /** where the guns aim (px) or null · how much the picture shakes (it is taken) */
    aim: () => (target ? mouth[target === LEFT ? 2 : target === RIGHT ? 1 : 3] : null), shake() { const q = quake; quake = 0; return q; }, target: () => target,
    event(e) {
      const i = e.q === LEFT ? 2 : e.q === RIGHT ? 1 : 3;   // (the model faces you: his claw_R is the one on YOUR left)
      if (e.k === 'bhit') { hurt[i] = 1; if (sparkT <= 0) { sparkT = 0.05; const m = mouth[i]; for (let j = 0; j < 2; j++) { const a = rnd() * 6.3, v = (50 + 90 * rnd()) * k390; spawn(m[0] + (rnd() - 0.5) * 34 * k390, m[1] + (rnd() - 0.5) * 22 * k390, Math.cos(a) * v, Math.sin(a) * v, 0.22, (15 + 9 * rnd()) * k390, 1, i === 3 ? WHITE : PALE); } } }
      else if (e.k === 'claw') { broke[i] = 0.0001; blast(mouth[i][0], mouth[i][1], 46, 14); quake = Math.max(quake, 1); }
      else if (e.k === 'boom') { const m = mouth[target ? (target === LEFT ? 2 : target === RIGHT ? 1 : 3) : 3]; blast(m[0] + (rnd() - 0.5) * 30, m[1] + (rnd() - 0.5) * 16, 24, 2); }
      else if (e.k === 'bossdown') { boomN = 0; quake = 1; }
      else if (e.k === 'beam') { quake = Math.max(quake, e.mega ? 0.9 : 0.6); }
    },
    /** ONE FRAME: the run, `a` = the part of the tick gone by, `cam`, the crest's row (px), the sky's own numbers, `spot(x, y, f, out)` → px, `labels`, `x` = the leader's place */
    frame(run, a, dt, cam, crest, skyU, spot, labels, x, live) {
      time += dt; const B = run.boss, on = !!B && B.ph !== GONE && !(B.ph === DYING && B.pt > 160), hint = hintT >= 0; n = 0; sparkT -= dt; horizon = crest * H; const E = [0, 0], F = [0, 0];
      holeX = W * (0.5 + (0.503 - skyU.uPan.value) / skyU.uWide.value); holeY = horizon * (1 - (1 - 0.336 / 0.53) / Math.max(0.4, skyU.uTall.value));
      root.visible = rootG.visible = on || hint; target = 0; let kind = 0; rU.uShade.value = -99;
      if (on || hint) {
        const pt = on ? B.pt - 1 + a : 0, ph = on ? B.ph : -1, enter = ph === ENTER, die = ph === DYING, off = ph === LEAVING, fight = ph === CLAWS || ph === CORE; y0 = (api.top || 0) + UNDER; y1 = horizon - OVER;
        let s = Math.min(BOSS_W / 390 * Math.min(W, 520) / POSE.span, (y1 - y0) / POSE.tall), X = W / 2 + 5 * Math.sin(time * 0.9), Y = (y0 + y1) / 2 + 3 * Math.sin(time * 1.7), rx = POSE.rx, ry = 0.05 * Math.sin(time * 0.7) + x * 0.025, rz = 0.025 * Math.sin(time * 1.1), open = 1, dark = 0, size = 1, mid = (y0 + y1) / 2 + 3;
        // (his claws gone or dead: he comes nearer + lifts his chin, the core looks at you)
        const near = on && (B.ph === CORE || ((die || off) && B.L <= 0 && B.R <= 0)) ? 1 : 0; bare += (near - bare) * Math.min(1, dt * 5); if (bare > 0.001 && !(on && (B.L > 0 || B.R > 0))) { const q = fitBare(s * 1.3, (api.top || 0) + BARE_TOP * k390, y1); s = mix(s, q.s, bare); Y = mix(Y, q.y + Math.sin(time * 1.7), bare); mid = mix(mid, q.y, bare); } rx = mix(rx, BARE, bare);
        // ---- HE ARRIVES: the shadow runs down the road, he rises out of the black hole, his claws snap open
        if (enter) { if (pt > COME.shade && pt < COME.rise + 12) rU.uShade.value = mix(60, -16, (pt - COME.shade) / (COME.rise + 4 - COME.shade)); const u = clamp((pt - COME.rise) / (COME.up - COME.rise)), e = 1 - (1 - u) ** 3; size = 0.1 + 0.9 * e; X = mix(holeX, X, e); Y = mix(holeY + 6, Y, e) - 16 * Math.sin(u * 3.14) * k390; dark = 1 - soft((u - 0.3) / 0.6); open = u < 1 ? 0 : 0; const t = (pt - COME.snap) / 60; open = t <= 0 ? 0 : 1 - Math.exp(-t * 13) * Math.cos(t * 24); root.visible = rootG.visible = u > 0; rx = mix(0.05, POSE.rx, e); }
        else if (die) { const w = soft((pt - FALL.flash - 6) / 58); size = 1 - 0.96 * w; X = mix(X, holeX, w) + (pt < FALL.still ? 5 * Math.sin(time * 71) * k390 : 0); Y = mix(Y, holeY, w) + 26 * Math.sin(w * 3.14); rz = w * 5.5 + (pt < FALL.still ? 0.05 * Math.sin(time * 53) : 0.09); rx += w * 1.5; if (pt > FALL.still && pt < FALL.flash) { X = W / 2; Y = mid; } }
        else if (off) { const w = clamp(pt / 150); Y -= w * w * 330 * k390; X += Math.sin(w * 5) * 16; rz = 0.14 * Math.sin(w * 9); size = 1 + 0.12 * w; }
        else if (hint) { hintT += dt; const w = hintT / 3.4; if (w >= 1) hintT = -1; size = 0.6; X = mix(-110, W + 110, w); Y = holeY + 4 + 8 * Math.sin(w * 6); dark = 1; open = 1; root.visible = true; rootG.visible = false; }
        if (back >= 0 && fight) { back += dt; const w = soft(back / 4.5); size *= 1 - 0.14 * w; Y -= 9 * w * k390; X += 3 * w * Math.sin(back * 7); }
        s *= size; cx = X; cy = Y; px = s; U.uDark.value = dark; uEdge.value.set(1 - dark, 0.9 * (1 - dark), 0.84 * (1 - dark)); line.visible = has && dark < 0.98; if (enter && dark > 0.02) uEdge.value.set(1, 0.9, 0.84).multiplyScalar(0.25 + 0.75 * (1 - dark)); if (hint) { line.visible = has; uEdge.value.set(0.42, 0.07, 0.05); }
        // ---- his place in the world: FAR ahead of the lens, on that px
        const upx = H / (2 * FAR * TANV); e3.set(rx, ry, rz); base.makeRotationFromEuler(e3); m4.makeTranslation(0, -POSE.y, 0); base.multiply(m4);
        m4.makeScale(s / upx, s / upx, s / upx); m4.multiply(base); m4.elements[12] += (cx - W / 2) / upx; m4.elements[13] += (H / 2 - cy) / upx; m4.elements[14] -= FAR; root.matrix.multiplyMatrices(cam.matrixWorld, m4); rootG.matrix.copy(root.matrix); root.matrixWorldNeedsUpdate = rootG.matrixWorldNeedsUpdate = true;
        // ---- THE CLAWS: turned out to the sides; hurt = cracks, then it droops + smokes, then it breaks off + falls beside the road
        target = on && live ? run.boss && fight ? tOf(run) : 0 : 0; part(0, 0, 0, 0);
        for (const i of [1, 2]) {
          const d = i === 1 ? 1 : -1, hp = on ? (i === 1 ? B.R : B.L) : BS.claw, share = hp / BS.claw, mine = target === (i === 1 ? RIGHT : LEFT), gone = on && hp <= 0, dead = fight && B.ph === CORE || die || off; let droop = share <= 0.334 ? 0.34 : 0; if (dead) droop = 0.75; aimOn[i] += ((mine ? 1 : 0) - aimOn[i]) * Math.min(1, dt * 16);
          const swing = 0.07 * Math.sin(time * 2.3 + d) + (droop ? 0.05 * Math.sin(time * 9) : 0), fire = fight && B.lz && B.lk === 1 && (B.ls > 0) === (d > 0) ? (B.lz === 2 ? 1 : B.lt / B.lw) : 0; let fall = 0;
          if (gone) { broke[i] = broke[i] ? broke[i] + dt : 9; fall = broke[i]; }
          part(i, POSE.pitch + droop * 0.9 + swing - 0.35 * fire + fall * 3.1, d * (POSE.shut + (POSE.yaw - POSE.shut) * open), d * (POSE.roll * open + droop * -0.5 - fall * 2.6), d * fall * 15, 0.6 * fall - 26 * fall * fall, 0); if (gone && fall > 1.5) M[i].makeScale(0, 0, 0);
          U.uLit.value[i] = fight && B.ph === CLAWS ? mix(0.42, 1.22, aimOn[i]) : dead ? 0.36 : 1; U.uLamp.value[i] = dead ? 0 : fight ? mix(0.25, 1.15 + 0.2 * Math.sin(time * 12), aimOn[i]) + fire : 1; U.uCrack.value[i] = share <= 0.334 ? 1 : share <= 0.667 ? 0.5 : 0; U.uWhite.value[i] = Math.max(0, hurt[i] * 0.2, fire * 0.18); hurt[i] = Math.max(0, hurt[i] - dt * 9);
          place(i, d * 0.25, 0.1, 3.6, mouth[i]); place(i, d * -0.1, 0, 7.5, tip[i]);
          if ((droop && !gone) || (gone && on && !die)) { smoke[i] += dt; if (smoke[i] > 0.07) { smoke[i] = 0; const m = gone ? place(0, d * 2.2, -0.2, 0.5, E) : mouth[i]; spawn(m[0] + (rnd() - 0.5) * 12, m[1], (rnd() - 0.5) * 14, -36 * k390, 0.9, (13 + 9 * rnd()) * k390, 2, SMOKE); } }
        }
        // ---- THE CORE + its shutters
        const o = on && B.ph === CORE && isOpen(B) ? 1 : die || off ? 0.55 : 0; wasOpen += (o - wasOpen) * Math.min(1, dt * 14); const mega = fight && B.lz && B.lk === 2 ? (B.lz === 2 ? 1 : B.lt / B.lw) : 0, low = on ? B.C / BS.core : 1;
        part(3, 0, 0, 0); place(0, 0, 0.55 + 0.35 * bare, 2.6, mouth[3]); tip[3][0] = mouth[3][0]; tip[3][1] = mouth[3][1]; const core = on && B.ph === CORE || die || off;
        U.uLit.value[0] = fight && B.ph === CLAWS ? 0.86 : 1; U.uLamp.value[0] = 0.8 + mega * 0.6; U.uLamp.value[3] = 0.25 + wasOpen + mega; U.uCrack.value[0] = core ? (die ? 1 : low <= 0.334 ? 1 : low <= 0.667 ? 0.55 : 0) : 0; U.uWhite.value[3] = Math.max(hurt[3] * 0.3, wasOpen * 0.25); U.uWhite.value[0] = die ? clamp((pt - FALL.still) / 30) * (pt < FALL.flash ? 0.35 : Math.max(0, 1 - (pt - FALL.flash) / 30)) : 0; hurt[3] = Math.max(0, hurt[3] - dt * 9);
        const gap = Math.max(wasOpen, mega * 0.45);
        // (half a second before they open they glow; your bolts bounce off them while they are shut)
        const lit = on && B.ph === CORE ? cwarnOf(B.rd) + BS.cbeam : 0; slatH.value = lit && !isOpen(B) && B.pt < lit + 1 ? 0.85 * soft((B.pt + a - lit + 30) / 30) : wasOpen * 0.55; slatK.value = 1 + knockT * 0.22; knockT = Math.max(0, knockT - dt * 9);
        if (knock && fight && (smoke[3] += dt) > 0.075) { smoke[3] = 0; const q = Math.floor(rnd() * 4), m = raw((rnd() - 0.5) * wide[q] * 0.9, 2.95 + (1.5 - q) * 0.6, 3.3, F); knockT = 1; spawn(m[0], m[1], 0, 0, 0.12, (26 + 12 * rnd()) * k390, 1, WHITE); for (let i = 0; i < 4; i++) { const an = 0.5 + rnd() * 2.1 + (rnd() > 0.72 ? 3.1 : 0), v = (240 + 260 * rnd()) * k390; spawn(m[0], m[1], Math.cos(an) * v, Math.sin(an) * v, 0.24 + 0.1 * rnd(), (2.6 + 1.6 * rnd()) * k390, 4, WHITE, { g: 420 * k390 }); } } else if (!knock) smoke[3] = -0.28;
        for (const q of slats) { const up = q.i < 2 ? 1 : -1, y = 2.95 + (1.5 - q.i) * 0.6 + up * gap * (q.i === 0 || q.i === 3 ? 0.16 : 0.72); slatY[q.i] = y; m4.makeRotationX(q.i < 2 ? -0.16 : 0.12); { const e = m4.elements, w0 = wide[q.i]; e[0] = w0; } m4.setPosition(0, y, 3.05 - gap * 0.35 - (q.i < 2 ? 0.1 : 0)); for (const mm of [...q.L, q.black]) { mm.matrix.copy(m4); if (mm === q.L[0]) mm.matrix.elements[0] += 0.14; mm.matrixWorldNeedsUpdate = true; mm.visible = dark < 0.6 && size > 0.5; } }
        if (core && wasOpen > 0.1) { const z = 150 * k390 * wasOpen * (0.94 + 0.06 * Math.sin(time * 23)); quad(mouth[3][0], mouth[3][1], 0, 0, z, z, 1, 0, HOT, 0.75 * wasOpen); }
        // ---- HIS LASERS: the light in his claws as he charges, the beams on their way down, the road
        if (fight && B.lz) { kind = B.lk; const p = clamp((B.lt - 1 + a) / (B.lz === 1 ? B.lw : 1)), burn = B.lz === 2 ? 1 : 0; rU.uKind.value = kind; rU.uX.value = B.lx / FP; rU.uP.value = burn ? 1 : p; rU.uBurn.value = burn; rU.uA.value = 1; spot(x, 0.7, 0, E); uHim.value.set(E[0], E[1], burn ? HIM_R * k390 : 0); ray.him.value.copy(uHim.value); beams(B, p, burn, spot, E, F, 1); if (burn) { let W4 = null; if (wall != null) { spot(wall, 0, 4.6, E); spot(wall - 2.3, 0, 1.35, F); wallAt[0] = E[0]; wallAt[1] = E[0] - F[0]; wallAt[2] = E[1]; W4 = wallAt; } ray.burn(kind, B.lx, kind === 1 ? tip[B.ls > 0 ? 1 : 2] : mouth[3], k390, spot, W4);
          // (sparks fly from the pool, right across the deadly width: orange-white, never red — red turns pink over blue bots)
          for (spitT += dt; spitT > 0.022; spitT = Math.min(0.05, spitT - 0.022)) for (const q of ray.rays()) { const v = (ray.end() - q[1]) / (q[4] - q[1]), u = (rnd() * 2 - 1) * 0.94, h = mix(q[2], q[5], v); spawn(mix(q[0], q[3], v) + u * h, ray.end() - (6 + 14 * rnd()) * k390, (u * 60 + (rnd() - 0.5) * 120) * k390, -(130 + 260 * rnd()) * k390, 0.24 + 0.2 * rnd(), (2.6 + 2.4 * rnd()) * k390, 4, SPIT, { g: 700 * k390 }); } } }
        // (THE ENTRANCE's word, his blows)
        if (enter && pt >= COME.snap && pt - dt * 60 < COME.snap) quake = Math.max(quake, 1.3);
        if (die) { const t = [0, 13, 25, 37, 48]; while (boomN < 5 && pt >= t[boomN]) { blast(cx + (rnd() - 0.5) * 170 * k390, cy + (rnd() - 0.5) * 60 * k390, 34 + 6 * boomN, 7); quake = 0.7; boomN++; } if (boomN === 5 && pt >= FALL.flash) { boomN = 6; quake = 1.7; spawn(W / 2, cy, 0, 0, 0.42, W * 1.9, 1, WHITE); spawn(W / 2, cy, 0, 0, 0.7, W * 1.1, 1, HOT); for (let i = 0; i < 34; i++) { const an = rnd() * 6.3, v = (90 + 190 * rnd()) * k390; spawn(cx, cy, Math.cos(an) * v, Math.sin(an) * v * 0.7, 1.15, (6 + 12 * rnd()) * k390, i % 4 ? 3 : 1, i % 4 ? (i & 1 ? CHAR : CRIMSON) : HOT, { spin: 16, suck: 1 }); } } }
        if (off) { smoke[0] += dt; if (smoke[0] > 0.035) { smoke[0] = 0; spawn(cx + (rnd() - 0.5) * 70 * k390, cy + 12, (rnd() - 0.5) * 30, 30, 1.1, (20 + 16 * rnd()) * k390, 2, SMOKE); if (rnd() > 0.7) spawn(cx + (rnd() - 0.5) * 90, cy, 0, 0, 0.3, 40 * k390, 1, HOT); } }
        // ---- THE NUMBERS: what is left of each claw, the one you shoot bigger; the core's while it is open
        if (fight && live) { if (B.ph === CLAWS) for (const i of [1, 2]) { const hp = i === 1 ? B.R : B.L; if (hp > 0) { const z = aimOn[i], cap = mix(34, 46, z) * Math.max(0.94, Math.min(1.1, k390)); labels.num(hp, cx + (i === 1 ? 1 : -1) * 4.15 * px, Math.min(horizon - OVER - cap / 2 + 2, mouth[i][1] + 30 * k390), cap * (1 + 0.1 * hurt[i]), z > 0.5 ? [0.36, 0, 0.03] : [0.05, 0.05, 0.07], mix(0.72, 1, z), -1, z > 0.5 ? WHITE : [0.66, 0.68, 0.73]); } } else if (wasOpen > 0.5) labels.num(B.C, cx, horizon - OVER - 18, 40 * (1 + 0.08 * hurt[3]), [0.36, 0, 0.03]); }
      }
      // (a beam that is over goes out as a thin white thread — ray.js; nothing of it stays on the road)
      if (!kind) { rU.uKind.value = 0; uHim.value.z = ray.him.value.z = 0; } if (!kind || rU.uBurn.value < 0.5) { if (on && B.ph !== DYING) ray.rest(dt); else ray.clear(); }
      for (const p of P) { if (p.t >= p.l) continue; p.t += dt; if (p.t < 0) continue; const t = p.t / p.l; if (p.suck && t > 0.3) { const k = Math.min(1, dt * (2 + 9 * t)); p.x += (holeX - p.x) * k; p.y += (holeY - p.y) * k; } p.x += p.u * dt; p.y += p.v * dt; p.v += p.g * dt; p.u *= 1 - dt * (p.suck ? 3 : 0.8); if (p.suck) p.v *= 1 - dt * 3; const z = p.k === 3 ? p.s * (p.suck ? 1 - 0.85 * t : 1) : p.k === 2 ? p.s * (0.6 + 1.3 * t) : p.s * (0.6 + 0.4 * Math.min(1, t * 5)); if (p.k === 4) { if (p.t < p.l) quad(p.x, p.y, p.x - p.u * 0.05, p.y - p.v * 0.05, p.s, p.s * 0.4, 0, 0, p.c, 1 - t * t); } else if (p.t < p.l) quad(p.x, p.y, p.r + p.w * p.t, 0, z, p.k === 3 ? z * 0.7 : z, p.k, p.r, p.c, p.k === 3 ? Math.min(1, (1 - t) * 4) : p.k === 2 ? (1 - t) * 0.75 : (1 - t) * (1 - t * 0.3)); }
      const vis = rU.uKind.value > 0 || rU.uShade.value > -50; under.visible = roadG.visible = vis; over.visible = rU.uKind.value > 0; sg.instanceCount = n; sky.visible = skyG.visible = n > 0; if (n) for (const k of ['aA', 'aB', 'aC']) upload(sa[k], n * 4);
    },
    warm() { seen(true); root.visible = rootG.visible = trophy.visible = trophyG.visible = true; lay(0, 0.01); for (let i = 0; i < 4; i++) part(i, 0, 0, 0); m4.makeScale(0.01, 0.01, 0.01); m4.setPosition(0, 0, -20); root.matrix.copy(m4); rootG.matrix.copy(m4); quad(0, 0, 1, 1, 1, 1, 1, 0, WHITE, 0.01); sg.instanceCount = 1; sky.visible = skyG.visible = under.visible = over.visible = roadG.visible = true; rU.uKind.value = 2; const ro = ray.warm(); return () => { seen(); ro(); trophy.visible = trophyG.visible = root.visible = rootG.visible = sky.visible = skyG.visible = under.visible = over.visible = roadG.visible = false; rU.uKind.value = 0; }; },
    dispose() { ray.dispose(); for (const o of [...mine, shade.geometry, slat, rib, sg, rg]) o.dispose(); for (const t of [group, glow, trophy, trophyG]) t.traverse(o => { if (o.material) o.material.dispose(); }); },
  };
  for (const o of [root, rootG, sky, skyG, under, over, roadG, trophy, trophyG]) o.visible = false; seen();
  /** his body is drawn only once it is his own (`all`: the warm-up) */
  function seen(all = false) { for (const L of [skin, ink, one, oneInk]) for (const o of L) o.visible = all || has; }
  function lay(x, k) { e3.set(CLAW.turn[0], CLAW.turn[1], CLAW.turn[2], 'YXZ'); m4.makeRotationFromEuler(e3); m4.scale(q3.set(k, k, k)); m4.setPosition(x + CLAW.at[0], CLAW.at[1], CLAW.at[2]); for (const t of [trophy, trophyG]) for (const o of t.children) { if (o === shade) { o.matrix.makeRotationX(-Math.PI / 2); o.matrix.scale(q3.set(CLAW.shade[0], CLAW.shade[1], 1)); o.matrix.setPosition(x + CLAW.shade[2], 0.02, CLAW.shade[3]); } else o.matrix.copy(m4); o.matrixWorldNeedsUpdate = true; } }
  /** what the leader faces (fight.js#targetOf, but a lit pair in between does not count here: the claw stays the one he faces) */
  function tOf(run) { const B = run.boss; if (B.ph === CLAWS) { const r = run.cx > 0; return r ? (B.R > 0 ? RIGHT : LEFT) : B.L > 0 ? LEFT : RIGHT; } return isOpen(B) ? HEART : 0; }
  /** the light he gathers: a claw's grows at its tip, a thin line aims from there straight at the army · the MEGA LASER's comes out of his own body — the gaps between his shutters + the two stumps — into the core. (The beam itself: ray.js) */
  function beams(B, p, burn, spot, E, F) {
    const flick = 0.9 + 0.1 * Math.sin(time * 70);
    if (B.lk === 1) { const m = tip[B.ls > 0 ? 1 : 2]; if (burn) { const z = 62 * k390 * flick; quad(m[0], m[1], time * 9, 0, z, z, 1, 0, HOT, 1); return; } spot(B.lx / FP, 0.3, 0.6, E); quad(m[0], m[1], E[0], E[1], 1.6 + p, 2.4 + 2 * p, 0, 0, RED, 0.45 + 0.45 * p); const z = (16 + 46 * p) * k390 * flick; quad(m[0], m[1], time * 5, 0, z, z, 1, 0, RED, 0.6 + 0.4 * p); return; }
    const c = mouth[3], z = (burn ? 104 : 24 + 66 * p) * k390 * flick, w = burn ? 1 : soft(p * 1.6);
    for (let j = 0; j < 3; j++) { const y = (slatY[j] + slatY[j + 1]) / 2, h = (0.42 + 0.08 * Math.sin(time * (17 + 5 * j) + j * 2)) * wide[j] * w; raw(-h, y, 3.2, E); raw(h, y, 3.2, F); quad(E[0], E[1], F[0], F[1], (2.5 + 5 * p) * k390, (2.5 + 5 * p) * k390, 0, 0, HOT, 0.35 + 0.65 * p); }
    for (const d of [-1, 1]) { place(0, d * 2.2, -0.2, 0.9, E); const q = (18 + 26 * p) * k390 * (0.88 + 0.12 * Math.sin(time * 47 + d)); quad(E[0], E[1], mix(E[0], c[0], w), mix(E[1], c[1], w), (2 + 4 * p) * k390, (4 + 7 * p) * k390, 0, 0, RED, 0.9); quad(E[0], E[1], time * 4, 0, q, q, 1, 0, HOT, 1); }
    quad(c[0], c[1], time * 3, 0, z, z, 1, 0, burn ? WHITE : HOT, 0.35 + 0.65 * p);
  }
  return api;
}
