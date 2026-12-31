// BOT BLITZ — THE GIANT, the picture (P4L — docs/botblitz.md "THE GIANT"; giant.js has his rules): black, one big round red eye, taller than the screen. His eye's place is said in the page's own px (under the score + the big words), his feet stand at both rails, 8 units
// ahead: his legs find their own bend between the two. Ten parts (assets/botblitz/models/giant.glb): the body, thigh + shin + foot of three legs, every bone hanging straight down from its pivot. No picture in the file: a corner keeps only which of five tones it is.
// Here too: his shadow, the red half, the shock wave, the blue plate, the ice. DECORATION: it reads run.gi, it never writes it. No purple.
import * as THREE from 'three';
import { geoOf, standIn, standEdge } from './model.js';
import { ADDITIVE, BEND, SRGB, still } from './glsl.js';
import { FP, GI, LANE_HALF } from './tuning.js';
import { RISE, FIGHT, FROZEN, FALLEN, DEAD, LEAVE, warnOf, landOf, pieceOf, needOf } from './giant.js';

const NAMES = ['body', 'thigh_L', 'shin_L', 'foot_L', 'thigh_R', 'shin_R', 'foot_R', 'thigh_B', 'shin_B', 'foot_B'], N = NAMES.length, FAR = GI.f / FP, RAIL = LANE_HALF / FP;
/** the bones as they were packed (manifest.json): thigh, shin, how high the ankle stands · a hip off his middle: out, down · where a leg stands about him (0 = towards you) */
const BONE = [[0.801, 1.2097, 0.4246], [0.9614, 1.215, 0.4345], [0.9946, 1.2254, 0.4311]], HIP = [0.7, -0.44], AZ = [-1.12, 1.12, Math.PI];
/** where his eye stands on the page: px under the score's line on a tall page · on a low one (under 740 px) · how much lower after each lost piece (a share of the page) · as he lies there */
export const EYE = Object.freeze({ tall: 160, low: 150, step: [0, 0.066, 0.132, 0.215], down: 0.4, r: 0.235 });
/** how big his body is against his height (the delivery's own = 1): a giant is mostly body, seen from down here · how thick his legs are against it */
const BULK = 1.32, LEG = 0.84, FOOT = 1.45;
/** where his knees stand: out from the middle (units) · how far up between foot and hip */
const KNEE = { x: 4.7, y: 0.84 };
const mix = (a, b, t) => a + (b - a) * t, clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v), soft = v => { const t = clamp(v); return t * t * (3 - 2 * t); };

export function createGiant(S, fx) {
  const M = NAMES.map(() => new THREE.Matrix4()), uPart = { value: M }, uState = { value: NAMES.map(() => new THREE.Vector4()) }, U = { uPart, uState, uKeyV: S.uKeyV, uIce: { value: 0 }, uWhite: { value: 0 }, uTime: S.uTime };
  const stand = standIn(true), standE = standEdge(true), group = new THREE.Group(), glow = new THREE.Group(), mine = [stand, standE];
  const HEAD = `attribute float aPart; uniform mat4 uPart[${N}]; uniform vec4 uState[${N}];`, AT = 'int k = int(aPart + 0.5); vec4 w = uPart[k] * vec4(position, 1.0); gl_Position = projectionMatrix * viewMatrix * w;';
  const TONES = 'float t = floor(vT * 8.0); vec3 c = t < 0.5 ? vec3(0.052, 0.056, 0.072) : t < 1.5 ? vec3(0.092, 0.099, 0.122) : t < 2.5 ? vec3(0.150, 0.162, 0.196) : t < 3.5 ? vec3(1.0, 0.13, 0.06) : vec3(0.10, 0.0, 0.01);';
  // (three hard steps of light, the pale edge from above, his red joints · frozen: ice blue, the light on it hard + white · the piece to shoot burns red to white)
  const body = still(new THREE.Mesh(stand, new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: `${HEAD} varying float vT, vH, vD; varying vec3 vN, vV; void main() { ${AT} vT = uv.x; vH = uState[k].x; vD = uState[k].y; vN = mat3(viewMatrix) * (mat3(uPart[k]) * normal); vV = -(viewMatrix * w).xyz; }`,
    fragmentShader: `precision highp float; uniform vec3 uKeyV; uniform float uIce, uWhite, uTime; varying float vT, vH, vD; varying vec3 vN, vV; void main() { ${TONES} vec3 n = normalize(vN), v = normalize(vV); if (dot(n, v) < 0.0) n = -n;
      float l = dot(n, uKeyV), e = 1.0 - dot(n, v), lamp = step(2.5, t) * step(t, 3.5) * (1.0 - vD), k = l > 0.42 ? 1.75 : l > -0.05 ? 1.0 : 0.5, rim = smoothstep(0.56, 0.62, e) * smoothstep(-0.1, 0.2, n.y), hi = smoothstep(0.974, 0.98, dot(n, normalize(uKeyV + v)));
      if (t > 2.5 && t < 3.5) c = mix(c, vec3(0.03), vD); vec3 o = mix(c * k, c, lamp); o += vec3(0.30, 0.37, 0.46) * rim * (1.0 - lamp); o = mix(o, vec3(0.62, 0.70, 0.80), hi * 0.8 * (1.0 - lamp));
      vec3 ice = (l > 0.42 ? vec3(0.80, 0.95, 1.0) : l > -0.05 ? vec3(0.42, 0.74, 0.98) : vec3(0.20, 0.46, 0.80)) * (t < 0.5 ? 0.86 : t < 1.5 ? 0.94 : 1.05) + 0.25 * rim; o = mix(o, ice, uIce * 0.9);
      float b = 0.5 + 0.5 * sin(uTime * 15.0); o = mix(o, mix(vec3(1.0, 0.10, 0.04), vec3(1.0, 0.86, 0.62), clamp(0.25 + 0.75 * l, 0.0, 1.0) * (0.45 + 0.55 * b)), vH); gl_FragColor = vec4(mix(o, vec3(1.0), uWhite), 1.0); }` })));
  const line = still(new THREE.Mesh(standE, new THREE.ShaderMaterial({ uniforms: { ...U }, vertexShader: `${HEAD} varying float vH; void main() { ${AT} vH = uState[k].x; }`, fragmentShader: 'uniform float uIce; varying float vH; void main() { gl_FragColor = vec4(mix(mix(vec3(0.70, 0.79, 0.90), vec3(0.93, 0.99, 1.0), uIce), vec3(1.0, 0.95, 0.80), vH), 1.0); }' })));
  const lit = still(new THREE.Mesh(stand, new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: `${HEAD} varying float vT, vH, vD; void main() { ${AT} vT = uv.x; vH = uState[k].x; vD = uState[k].y; }`, fragmentShader: 'uniform float uIce, uWhite; varying float vT, vH, vD; void main() { float t = floor(vT * 8.0), a = step(2.5, t) * step(t, 3.5) * (1.0 - vD) * (1.0 - uIce); gl_FragColor = vec4(vec3(1.0, 0.10, 0.04) * a + vec3(1.0, 0.24, 0.10) * vH * 0.55 + vec3(0.10, 0.22, 0.32) * uIce * 0.5 + uWhite * 0.5, 1.0); }' })));
  // ---- THE EYE: one round light that faces you — white-hot in the middle, then red, a dark ring round it
  const eU = { uAt: { value: new THREE.Vector4() }, uK: { value: new THREE.Vector4(1, 0, 0, 0) }, uTime: S.uTime }, eV = 'uniform vec4 uAt; varying vec2 vQ; void main() { vQ = position.xy * 2.0; vec4 p = viewMatrix * vec4(uAt.xyz, 1.0); p.xy += vQ * uAt.w * 1.2; gl_Position = projectionMatrix * p; }', quad = new THREE.PlaneGeometry(1, 1); mine.push(quad);
  const eye = (g) => still(new THREE.Mesh(quad, new THREE.ShaderMaterial({ uniforms: eU, ...ADDITIVE, vertexShader: eV, fragmentShader: `precision highp float; uniform vec4 uK; uniform float uTime; varying vec2 vQ; void main() { float r = length(vQ) * 1.2, w = fwidth(r) * 1.2; if (r > 1.2) discard; vec2 q = vQ * 1.2 - uK.zw * 0.16; float d = length(q), p = 0.02 * sin(uTime * 5.0), core = 0.36 + p + 0.24 * uK.y;
      vec3 red = mix(vec3(1.0, 0.07, 0.03), vec3(0.72, 0.0, 0.015), smoothstep(0.55, 0.92, r)), c = mix(vec3(1.0, 0.98, 0.90), mix(vec3(1.0, 0.45, 0.16), red, smoothstep(core + 0.06, core + 0.24, d)), smoothstep(core - 0.05, core + 0.07, d)); c *= uK.x;
      ${g ? 'float a = 1.0 - smoothstep(0.86, 0.94, r); gl_FragColor = vec4(c * a * 0.95, a);' : 'float in1 = 1.0 - smoothstep(0.92 - w, 0.92, r), a = 1.0 - smoothstep(1.16 - w, 1.16, r); c = mix(mix(vec3(0.025, 0.0, 0.004), vec3(0.75, 0.83, 0.92), smoothstep(1.06 - w, 1.06, r)), c, in1); gl_FragColor = vec4(c * a, a);'} }` })));
  const eyeB = eye(0), eyeG = eye(1);
  // ---- ON THE ROAD: his shadow · the red half · the plate — flat pieces that follow the bend; the wave: a wall of light right across one half
  const strip = new THREE.PlaneGeometry(1, 1, 1, 24); mine.push(strip); const flat = (frag, order, more = {}) => { const u = { uBend: S.uBend, uTime: S.uTime, uAt: { value: new THREE.Vector4() }, uK: { value: new THREE.Vector4() } }, m = still(new THREE.Mesh(strip, new THREE.ShaderMaterial({ uniforms: u, ...ADDITIVE, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: `${BEND} uniform vec4 uAt, uK; varying vec2 vQ; varying float vF; void main() { vQ = position.xy * 2.0; float f = uAt.y + position.y * uAt.w; vF = f; gl_Position = projectionMatrix * viewMatrix * vec4(uAt.x + position.x * uAt.z, ${(more.up || 0.035).toFixed(3)} + uK.w - drop(f), -f, 1.0); }`, fragmentShader: `precision highp float; uniform vec4 uK, uAt; uniform float uTime; varying vec2 vQ; varying float vF; void main() { ${frag} }` }))); m.renderOrder = order; m.visible = false; m.u = u; return m; };
  const shade = flat('float d = length(vQ); gl_FragColor = vec4(0.0, 0.0, 0.02, 1.0) * (0.62 * uK.x * (1.0 - smoothstep(0.35, 1.0, d)));', 2.1);
  // (the red half: solid + even, a bright edge all round, slanted bars that run at you; it only ever gets brighter until the foot lands)
  const RED = `vec2 e = (1.0 - abs(vQ)) * uAt.zw * 0.5; float ed = min(e.x, e.y), b = 1.0 - step(0.16, ed), bar = step(0.5, fract((vF + vQ.x * uAt.z * 0.5) * 0.36 + uTime * 1.7)), a = mix(0.50 + 0.14 * bar + 0.16 * uK.y, 1.0, b) * uK.x;`;
  const red = flat(`${RED} vec3 c = mix(mix(vec3(0.92, 0.03, 0.05), vec3(0.62, 0.0, 0.03), bar), vec3(1.0, 0.62, 0.55), b); gl_FragColor = vec4(c * a, a);`, 3.1), redG = flat(`${RED} gl_FragColor = vec4(vec3(1.0, 0.05, 0.05) * a * (0.16 + 0.4 * b), 0.0);`, 3.1);
  // (THE PLATE: a bright blue slab with a white edge + an ice star on it, a beam of light standing on it: seen over the crowd + the bolts)
  const PL = `vec2 q = abs(vQ), h = uAt.zw * 0.5, d2 = (1.0 - q) * h; float ed = min(min(d2.x, d2.y), (d2.x + d2.y) * 0.72 - 0.10), in1 = step(0.0, ed); if (in1 < 0.5) discard; float b = 1.0 - step(0.13, ed), pu = 0.5 + 0.5 * sin(uTime * 13.0); vec2 s = vQ * vec2(1.0, uAt.w / uAt.z * 0.86); float rr = length(s), an = mod(atan(s.y, s.x) + 0.5236, 1.0472) - 0.5236, ch = step(rr, 0.74) * max(step(abs(sin(an)) * rr, 0.075), step(abs(cos(an) * rr - 0.44 - abs(sin(an)) * rr * 0.9), 0.07) * step(abs(sin(an)) * rr, 0.24));`;
  const plate = flat(`${PL} vec3 c = mix(mix(vec3(0.02, 0.36, 1.0), vec3(0.10, 0.62, 1.0), pu), vec3(1.0), max(b, ch)); gl_FragColor = vec4(c, 1.0) * uK.x;`, 3.6, { up: 0.07 }), plateG = flat(`${PL} gl_FragColor = vec4(mix(vec3(0.0, 0.42, 1.0), vec3(0.7, 0.92, 1.0), max(b, ch)) * (0.55 + 0.25 * pu) * uK.x, 1.0);`, 3.6, { up: 0.07 });
  for (const m of [plate, plateG]) { m.material.depthTest = false; m.renderOrder = 4.3; }   // (over the crowd, never under it: who stands right before it saw nothing but his own front row)
  const ray = still(new THREE.Mesh(quad, new THREE.ShaderMaterial({ uniforms: plateG.u, ...ADDITIVE, side: THREE.DoubleSide, vertexShader: `${BEND} uniform vec4 uAt; varying vec2 vQ; void main() { vQ = vec2(position.x * 2.0, position.y + 0.5); gl_Position = projectionMatrix * viewMatrix * vec4(uAt.x + position.x * uAt.z, vQ.y * 3.4 - drop(uAt.y), -uAt.y, 1.0); }`, fragmentShader: 'precision highp float; uniform float uTime; uniform vec4 uK; varying vec2 vQ; void main() { float u = 1.0 - vQ.y, a = u * u * (0.5 + 0.3 * step(0.86, abs(vQ.x)) + 0.12 * sin(uTime * 13.0)) * uK.x; gl_FragColor = vec4(mix(vec3(0.06, 0.45, 1.0), vec3(0.75, 0.95, 1.0), u * 0.35) * a, a * 0.35); }' }))); ray.renderOrder = 6.2; ray.visible = false;
  const wallG = new THREE.PlaneGeometry(1, 1, 18, 1); mine.push(wallG); const wU = { uBend: S.uBend, uTime: S.uTime, uAt: { value: new THREE.Vector4() } }, crest = k => { const m = still(new THREE.Mesh(wallG, new THREE.ShaderMaterial({ uniforms: wU, ...ADDITIVE, side: THREE.DoubleSide, vertexShader: `${BEND} uniform vec4 uAt; varying vec2 vQ; void main() { vQ = vec2(position.x, position.y + 0.5); float f = uAt.y + 1.2 * position.x * position.x * 4.0 - 0.4 * vQ.y; gl_Position = projectionMatrix * viewMatrix * vec4(uAt.x + position.x * ${(RAIL).toFixed(2)}, vQ.y * uAt.z - drop(f), -f, 1.0); }`, fragmentShader: `precision highp float; uniform vec4 uAt; uniform float uTime; varying vec2 vQ; void main() { float t = 0.70 + 0.18 * sin(vQ.x * 21.0 + uTime * 23.0) + 0.12 * sin(vQ.x * 47.0 - uTime * 31.0), y = vQ.y / t; if (y > 1.0) discard; float top = smoothstep(0.58, 0.8, y), a = (0.5 + 0.5 * top) * uAt.w; vec3 c = mix(vec3(1.0, 0.20, 0.12), vec3(1.0, 0.94, 0.86), max(top, 1.0 - smoothstep(0.0, 0.2, y))); gl_FragColor = vec4(c * a${k ? ' * 0.5, 0.0' : ', a * 0.9'}); }` }))); m.renderOrder = 6.3; m.visible = false; return m; }, wave = crest(0), waveG = crest(1);
  body.renderOrder = line.renderOrder = lit.renderOrder = 5; eyeB.renderOrder = eyeG.renderOrder = 5.2; group.add(ray, shade, red, plate, line, body, eyeB, wave); glow.add(redG, plateG, lit, eyeG, waveG);
  const solids = [line, body, eyeB, lit, eyeG, shade]; for (const m of solids) m.visible = false;

  // ---- posing
  const V = () => new THREE.Vector3(), H = V(), A = V(), K = V(), u = V(), w = V(), x = V(), y = V(), z = V(), O = V(), E = V(), q2 = [0, 0], rot = new THREE.Matrix4(), eul = new THREE.Euler(), NONE = new THREE.Matrix4().makeScale(0, 0, 0);
  const drop = f => (f > 0 ? f * f * S.uBend.value : 0);
  /** a bone from P to Q: it hangs along −y, its outside is +z */
  function bone(m, P, Q, out, thick, len) {
    u.subVectors(Q, P); const L = Math.max(0.01, u.length()); u.multiplyScalar(1 / L); w.copy(out).addScaledVector(u, -out.dot(u)); if (w.lengthSq() < 1e-6) w.set(0, 0, 1); w.normalize(); y.copy(u).negate(); x.crossVectors(y, w); const s = L / len;
    m.set(x.x * thick, y.x * s, w.x * thick, P.x, x.y * thick, y.y * s, w.y * thick, P.y, x.z * thick, y.z * s, w.z * thick, P.z, 0, 0, 0, 1);
  }
  /** the height (units) `f` ahead that stands at `py` of the page */
  function atPage(py, f, place) { let a = 0, b = 6; place(0, a, f, q2); let ya = q2[1]; place(0, b, f, q2); let yb = q2[1]; for (let i = 0; i < 5; i++) { const t = b + (py - yb) * (b - a) / (yb - ya || 1); a = b; ya = yb; b = t; place(0, b, f, q2); yb = q2[1]; } return b; }

  // his own memory (nothing of it is a rule): how low he stands, where each foot is, how iced he is
  const feet = [0, 1, 2].map(() => ({ x: 0, f: FAR, up: 0, p: 0 })), mem = { of: -1, low: 0, ice: 0, lean: 0, gone: 0, burst: 0, kick: 0, white: 0, n: 0, px: 0, bob: 0 }, at = { on: false, above: 1.2, x: 0, y: 0, f: FAR, eye: [0, 0], er: 20, piece: [0, 0, 0], shake: 0 };
  let has = false, vh = 844, vw = 390, top = 0; const tris = { n: 0 };
  function clear() { mem.of = -1; at.on = false; at.shake = 0; for (const m of [...solids, red, redG, plate, plateG, ray, wave, waveG]) m.visible = false; }
  const part = (leg, k) => 1 + leg * 3 + k;
  /** the leg a side stands on: 0 = left (x < 0), 1 = right */
  const legOf = sd => (sd > 0 ? 1 : 0);

  return {
    group, glow, clear, at, tris: () => tris.n, has: () => has, size(W, h, t) { vw = W; vh = h; top = t; },
    fill(g) { if (g.nodes.map(n => n.name).join() !== NAMES.join()) return null; const geo = geoOf({ position: [g.position, 3], normal: [g.normal, 3], uv: [g.uv, 2], aPart: [g.aPart, 1] }, g.index), edge = geoOf({ position: [g.edge, 3], aPart: [g.edgePart, 1] }); mine.push(geo, edge); return { tex: [], draw: [[geo, body.material], [edge, line.material]], on() { body.geometry = lit.geometry = geo; line.geometry = edge; tris.n = g.index.length / 3; has = true; } }; },
    /** the shake he gives the picture, once */
    shake() { const s = at.shake; at.shake = 0; return s; },
    /** ONE FRAME: `y0` the army's distance, `a` the part of a tick · `place(x, y, f, out)` = the page · `cx` the leader (units) */
    frame(run, y0, a, dt, time, place, cx, calm) {
      const G = run.gi, on = !!G && G.ph >= RISE && G.ph <= LEAVE; if (!on) { if (mem.of !== -1) clear(); return; }
      const fresh = mem.of !== G.i; if (fresh) { mem.of = G.i; mem.low = G.n; mem.ice = G.ph === FROZEN ? 1 : 0; mem.lean = mem.kick = mem.white = 0; mem.n = G.n; feet.forEach((F, i) => { F.x = i > 1 ? 0 : (i ? 1 : -1) * GI.foot / FP; F.f = FAR + (i > 1 ? 3.4 : 0); F.up = 0; F.p = i * 0.37; }); }
      const t = G.t + a, k = Math.min(1, dt * 9), P = pieceOf(G), ph = G.ph, land = landOf(G), warn = warnOf(G), frozen = ph === FROZEN, down = ph === FALLEN || ph === DEAD;
      if (G.n !== mem.n) { mem.n = G.n; mem.kick = 1; mem.white = 1; } mem.kick = Math.max(0, mem.kick - dt * 2.4); mem.white = Math.max(0, mem.white - dt * 6);
      mem.low += (Math.min(3, G.n) - mem.low) * Math.min(1, dt * 7); mem.ice += ((frozen ? 1 : 0) - mem.ice) * Math.min(1, dt * (frozen ? 16 : 9));
      // ---- how high he stands: a place on the PAGE for his eye
      const line0 = top + (vh < 740 ? EYE.low : EYE.tall), i0 = Math.min(2, Math.floor(mem.low)), st = EYE.step, low = mix(st[i0], st[i0 + 1], mem.low - i0), fall = down ? (ph === FALLEN ? soft(t / GI.crash) : 1) : 0;
      let f = FAR, eyeY = line0 + low * vh, rise = 0; eyeY = mix(eyeY, vh * EYE.down, fall * fall);
      if (ph === RISE) { rise = 1 - soft(t / (GI.rise * 0.8)); f = FAR + 9 * rise; }
      let out = 0; if (ph === LEAVE) { out = clamp(t / GI.leave); f = FAR - 26 * out * out; }
      const bodyF = f + 0.5, Hy = atPage(eyeY, FAR, place), size = atPage(line0, FAR, place) / 2.77 * BULK, thick = size * LEG, h0 = Hy + 0.03 * size + 0.05 * size * Math.sin(time * 2.1) * (1 - mem.ice) * (1 - fall) - 15 * rise * rise + (down ? 0 : 3.5 * out);
      // ---- his feet: they step with the road; the one that will stomp hangs over its half, then comes down
      let sway = 0;
      for (let i = 0; i < 3; i++) {
        const F = feet[i], sd = i > 1 ? 0 : i ? 1 : -1, homeX = sd * GI.foot / FP, homeF = f + (i > 1 ? 3.4 : 0); let tx = homeX, tf = homeF, up = 0;
        if (ph === FIGHT && !frozen && !calm) { F.p = (F.p + dt * 1.5) % 1; const s = F.p; if (s < 0.62) tf = homeF + 0.9 - 1.8 * s / 0.62; else { const v = (s - 0.62) / 0.38; tf = homeF - 0.9 + 1.8 * soft(v); up = 0.9 * Math.sin(v * Math.PI); } }
        if (warn > 0 && sd === G.sd) { const left = land - t, over = soft((warn - left) / Math.min(20, warn * 0.45)), hit = left < 7 ? 1 - Math.max(0, left) / 7 : 0; tx = mix(homeX, sd * RAIL / 2, over); tf = mix(homeF, FAR - 3.6, over); up = mix(up, 5.2, over) * (1 - hit * hit); sway = sd * over * (1 - hit); }
        else if (ph === FIGHT && sd === G.sd && t >= land && t < land + 22) { const b = soft((t - land - 8) / 14); tx = mix(sd * RAIL / 2, homeX, b); tf = mix(FAR - 3.6, tf, b); up = 1.1 * Math.sin(b * Math.PI); }
        if (ph === LEAVE) { const s = (out * 2.4 + i * 0.5) % 1; up = 3 * Math.sin(s * Math.PI); tf = homeF - 3 * s; } if (down) { tx = homeX * 1.12; tf = homeF - 0.4; }
        const q = fresh || (warn > 0 && sd === G.sd) || ph === RISE || ph === LEAVE ? 1 : Math.min(1, dt * 22); F.x += (tx - F.x) * q; F.f += (tf - F.f) * q; F.up += (up - F.up) * q;
      }
      const tilt = G.n === 1 ? (G.a > 0 ? -0.11 : 0.11) : 0; mem.lean += (sway * 0.07 + tilt - mem.lean) * k; const jolt = mem.kick * 0.16 * Math.sin(time * 46), look = clamp((cx + 4) / 8) * 2 - 1, bx = sway * -0.5 + (frozen && !calm ? 0.03 * Math.sin(time * 60) : 0);
      // the body: his eye is what is placed, the rest hangs on it
      eul.set(0.12 + 0.34 * fall + 0.1 * mem.kick, look * 0.10 * (1 - fall), mem.lean + jolt * 0.4); rot.makeRotationFromEuler(eul); O.set(bx, h0 - drop(FAR), -bodyF); const e = rot.elements; M[0].copy(rot).scale(x.set(size, size, size)); M[0].setPosition(O);
      const turn = (v, X, Y, Z) => v.set(O.x + size * (e[0] * X + e[4] * Y + e[8] * Z), O.y + size * (e[1] * X + e[5] * Y + e[9] * Z), O.z + size * (e[2] * X + e[6] * Y + e[10] * Z));
      // (his eye stands exactly there, however his head hangs)
      if (rise === 0 && out === 0) { turn(E, 0, -0.03, 0.70); O.y += atPage(eyeY, -E.z, place) - (E.y + drop(-E.z)); M[0].setPosition(O); }
      for (const v of uState.value) v.set(0, 0, 0, 0);
      for (let i = 0; i < 3; i++) {
        const F = feet[i], B = BONE[i], az = AZ[i], no = i < 2 && ((G.n >= 1 && i === legOf(G.a)) || (G.n >= 2 && i === legOf(-G.a))), knee = G.n >= 3 && i === legOf(G.a), ank = no ? 0.1 : B[2] * thick * FOOT;
        turn(H, Math.sin(az) * HIP[0], HIP[1], Math.cos(az) * HIP[0]); A.set(F.x, F.up + ank - drop(F.f), -F.f);
        z.set(Math.sin(az), 0.18, i > 1 ? -0.5 : 0.55).normalize();
        // (his knees stand out beside his body, high up, always inside the page: the bones give a little)
        K.set(i > 1 ? 0.9 : O.x * 0.5 + (i ? 1 : -1) * KNEE.x, mix(A.y - F.up, H.y, KNEE.y) + 0.45 * F.up, i > 1 ? H.z - 2.4 : mix(H.z, A.z, 0.5) + 0.6);
        bone(M[part(i, 0)], H, K, z, thick * 1.12, B[0]); if (knee) M[part(i, 1)].copy(NONE); else bone(M[part(i, 1)], K, A, z, thick * 1.12, B[1]); if (no) M[part(i, 2)].copy(NONE); else { eul.set(0.3 * Math.min(1, F.up / 3), az * (i > 1 ? 1 : 0.55), 0); M[part(i, 2)].makeRotationFromEuler(eul).scale(x.setScalar(thick * FOOT)); M[part(i, 2)].setPosition(A); }
        if (no) uState.value[part(i, 1)].y = uState.value[part(i, 0)].y = 1;
        if (P.k < 3 && i === legOf(P.sd)) { const v = P.k === 2 ? K : A; at.piece[0] = v.x; at.piece[1] = v.y + drop(-v.z) + (P.k === 2 ? 0 : 0.2); at.piece[2] = -v.z; }
      }
      turn(E, 0, -0.03, 0.70); const need = needOf(G), hot = need ? 0.62 + 0.38 * Math.sin(time * 15) : 0; if (need && P.k < 3) uState.value[part(legOf(P.sd), P.k === 2 ? 1 : 2)].x = hot * (frozen ? 0.9 : 0.45); if (P.k === 3) { at.piece[0] = E.x; at.piece[1] = E.y + drop(-E.z); at.piece[2] = -E.z; }
      U.uIce.value = mem.ice; U.uWhite.value = Math.min(0.8, mem.white * 0.55 + (ph === DEAD ? clamp(t / 20) : 0)); eU.uAt.value.set(E.x, E.y, E.z, size * EYE.r * (1 + 0.12 * fall)); eU.uK.value.set(mix(1, 0.72, mem.ice) * (ph === LEAVE ? 0.8 : 1), (P.k === 3 && need ? 0.6 + 0.4 * Math.sin(time * 15) : 0) + (warn > 0 ? 0.35 : 0), look, 0.35);
      const seen = has && !(ph === DEAD && t > 9); for (const m of solids) m.visible = seen; shade.u.uAt.value.set(0, f + 0.6, 9.4, 7.5); shade.u.uK.value.set((1 - rise) * (1 - out), 0, 0, 0);
      at.on = seen; at.x = E.x; at.y = E.y + drop(-E.z); at.f = -E.z; place(at.x, at.y, at.f, at.eye); at.above = P.k === 3 ? size * EYE.r * 1.5 : P.k === 2 ? 0.9 : 1.5; at.need = need;
      // ---- the road's own signs
      const rOn = ph === FIGHT && warn > 0; red.visible = redG.visible = rOn; if (rOn) { const q = 1 - (land - t) / warn; for (const m of [red, redG]) { m.u.uAt.value.set(G.sd * RAIL / 2, 3.2, RAIL - 0.08, 12.6); m.u.uK.value.set(Math.min(1, q * warn / 5), q, 0, 0); } }
      const wt = t - land, wOn = ph === FIGHT && warn === 0 && G.sd && wt >= 0 && wt < 20; wave.visible = waveG.visible = !!wOn; if (wOn) wU.uAt.value.set(G.sd * RAIL / 2, FAR - 3.6 - wt * 0.62, 1.7 * (1 - wt / 34), 1 - wt / 26);
      const pOn = G.pl > 0 && G.pl < 3; plate.visible = plateG.visible = ray.visible = pOn; if (pOn) { const dy = G.pl === 1 ? GI.pd / FP : G.py / FP - y0, fallIn = G.pl === 1 ? Math.max(0, 1 - (G.pt + a) / 9) : 0; for (const m of [plate, plateG]) { m.u.uAt.value.set(G.px / FP, dy, GI.pw * 2 / FP, 1.8); m.u.uK.value.set(1, 0, 0, 4 * fallIn * fallIn); } }
    },
    warm() { for (const m of [...solids, red, redG, plate, plateG, ray, wave, waveG]) m.visible = true; for (const m of M) m.makeScale(0.001, 0.001, 0.001).setPosition(0, 0, -6); eU.uAt.value.set(0, 0, -6, 0.001); for (const m of [shade, red, redG, plate, plateG]) m.u.uAt.value.set(0, 6, 0.01, 0.01); wU.uAt.value.set(0, 6, 0.001, 0.01); return clear; },
    dispose() { for (const o of mine) o.dispose(); for (const g of [group, glow]) for (const m of g.children) m.material.dispose(); },
  };
}
