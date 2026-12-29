// BOT BLITZ — THE GATES (docs/botblitz.md "THE GATES"): a pair fills the lane, half each. Good = ELECTRIC BLUE, bad = hot RED — and never by colour alone: + a
// plain frame · × a HEAVY frame · ÷ a heavy SPLIT frame (its two halves apart) · − a JAGGED one · a GUN gate an ARMOURED frame with the gun + its name. Cel bars
// with an inverted-hull outline; the numerals = one quad a sign (atlas.js), read two seconds out, over everything on the causeway. TWO MATERIALS (the owner's add-on):
// + and − are GLOWING GLASS, the whole panel blue or red, and count as they are shot (fixed-width digits, redrawn ten times a second at most, each one pops); × ÷ are LOCKED
// (P3A, the owner): thick plates of BRIGHT GRAY STEEL with a bolt in each corner + a dark number — only the frame has a colour; shots spark off + leave dents. Gray = locked,
// colour = shoot it: so nothing is ever dimmed to gray. A gun's is the same steel in a GOLD armoured frame (P3C: gold = a prize) with a thick navy outline: the gun's dark shape + its name. Exactly 0 = white. The pair in range is LIT: the gate the centre faces brightens, the other's PANEL goes a little darker — its number stays pure white. Passed: the taken one pops + flashes white, the other goes.
import * as THREE from 'three';
import { BEND, ADDITIVE, instanced, still, hull, upload } from './glsl.js';
import { ADD, SUB, MUL, DIV, GUN, isGood } from './tuning.js';
import { isLive } from './army.js';
import { BLUE, RED, PRIZE } from './look.js';
import { signAtlas, cardCell, CW, CH, ASK } from './atlas.js';

const WHITE = [0.93, 0.96, 1];
export const ROWS = 6, MAXQ = ROWS * 2 * 5;
/** a panel: its half width + height (units), how far its top leans away, so its face looks up at the camera (rad), the numerals' cap height */
export const GATE = Object.freeze({ half: 2.1, h: 2.9, lean: 0.36, cap: 2.2, mid: 2.25, pop: 0.17 });
const W = GATE.half, H = GATE.h, B = 0.21, HB = 0.36;

// ---- the four frames: closed outlines (front view: x across, y up), extruded
const poly = pts => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
const cut = (x0, y0, x1, y1, c) => [[x0 + c, y0], [x1 - c, y0], [x1, y0 + c], [x1, y1 - c], [x1 - c, y1], [x0 + c, y1], [x0, y1 - c], [x0, y0 + c]];
const ring = (x0, y0, x1, y1, c, b) => { const s = poly(cut(x0, y0, x1, y1, c)); s.holes.push(poly(cut(x0 + b, y0 + b, x1 - b, y1 - b, Math.max(0.02, c - b * 0.4)))); return s; };
function saw() {
  const out = [], inn = [], n = 9, x0 = -W, x1 = W, t = 0.24;
  for (let i = 0; i <= n; i++) out.push([x0 + (x1 - x0) * i / n, i & 1 ? t : -0.02]);
  for (let i = 1; i <= 5; i++) out.push([i & 1 ? x1 - t * 0.8 : x1 + 0.02, H * i / 6]);
  for (let i = n; i >= 0; i--) out.push([x0 + (x1 - x0) * i / n, i & 1 ? H - t : H + 0.1]);
  for (let i = 5; i >= 1; i--) out.push([i & 1 ? x0 + t * 0.8 : x0 - 0.02, H * i / 6]);
  const b = 0.42; inn.push([x0 + b, b], [x1 - b, b], [x1 - b, H - b], [x0 + b, H - b]);
  const s = poly(out); s.holes.push(poly(inn)); return [s];
}
const SHAPES = {
  [ADD]: () => [ring(-W, 0, W, H, 0.3, B)],
  [MUL]: () => [ring(-W - 0.06, -0.06, W + 0.06, H + 0.1, 0.34, HB)],
  [DIV]: () => { const d = 0.3, y = H / 2, U = [[-W - 0.06, y + d + 0.2], [-W + HB, y + d - 0.06], [-W + HB, H - HB + 0.06], [W - HB, H - HB + 0.06], [W - HB, y + d + 0.2], [W + 0.06, y + d - 0.06], [W + 0.06, H - 0.24], [W - 0.28, H + 0.1], [-W + 0.28, H + 0.1], [-W - 0.06, H - 0.24]];
    return [poly(U), poly(U.map(([a, b]) => [-a, H - b]))]; },
  [SUB]: saw,
  // (armour: a heavy frame, deep-cut corners, a lug on each side)
  [GUN]: () => { const c = 0.62, o = [[-W - 0.06 + c, -0.04], [W + 0.06 - c, -0.04], [W + 0.06, c], [W + 0.06, H * 0.36], [W + 0.2, H * 0.42], [W + 0.2, H * 0.6], [W + 0.06, H * 0.66], [W + 0.06, H + 0.1 - c], [W + 0.06 - c, H + 0.1], [-W - 0.06 + c, H + 0.1], [-W - 0.06, H + 0.1 - c], [-W - 0.06, H * 0.66], [-W - 0.2, H * 0.6], [-W - 0.2, H * 0.42], [-W - 0.06, H * 0.36], [-W - 0.06, c]];
    const s = poly(o); s.holes.push(poly(cut(-W + 0.16, 0.18, W - 0.16, H - 0.12, 0.5))); return [s]; },
};
function frameGeo(op) {
  const g = new THREE.ExtrudeGeometry(SHAPES[op](), { depth: op === MUL || op === DIV ? 0.34 : 0.2, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 1, steps: 1 });
  g.translate(0, 0, -0.1);
  // the outline (kind 1) + the frame (kind 0) as ONE geometry: one draw a kind of gate
  const o = hull(g, op === GUN ? 0.12 : 0.075), f = g.index ? g.toNonIndexed() : g, n = o.attributes.position.count + f.attributes.position.count, P = new Float32Array(n * 3), N = new Float32Array(n * 3), K = new Float32Array(n);
  P.set(o.attributes.position.array, 0); N.set(o.attributes.normal.array, 0); K.fill(1, 0, o.attributes.position.count);
  P.set(f.attributes.position.array, o.attributes.position.array.length); N.set(f.attributes.normal.array, o.attributes.position.array.length);
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(P, 3)); r.setAttribute('normal', new THREE.BufferAttribute(N, 3)); r.setAttribute('aK', new THREE.BufferAttribute(K, 1));
  return r;
}
/** a gate's place: aG = its middle x, ahead, size, the white flash · aH = how much of it is there (1 … 0), its rise, white (0 / 1: it stands at exactly 0), its light (−1 dimmed … 0 … 1 the lit pair's faced one) */
const PLACE = /* glsl */`
attribute vec4 aG, aH; ${BEND}
vec3 gateAt(vec3 p) { float cl = ${Math.cos(GATE.lean).toFixed(5)}, sl = ${Math.sin(GATE.lean).toFixed(5)};
  p.y -= ${(H / 2).toFixed(4)}; p.xy *= aG.z; p.y += ${(H / 2).toFixed(4)} + aH.y; p = vec3(p.x, p.y * cl + p.z * sl, p.z * cl - p.y * sl);
  return vec3(p.x + aG.x, p.y + 0.14 - drop(aG.y), p.z - aG.y); }
/** (P3E) the gate that was just passed pops BEHIND the leader: its depth is that of a gate three units further on — it never flashes over him just as a missile locks */
vec4 gateSeen(vec3 p) { vec3 at = gateAt(p); vec4 q = projectionMatrix * viewMatrix * vec4(at, 1.0); if (aG.w > 0.95) { vec4 b = projectionMatrix * viewMatrix * vec4(at.x, at.y, min(at.z, 0.0) - 3.0, 1.0); q.z = b.z / b.w * q.w; } return q; }`;

export function createGates(S) {
  const group = new THREE.Group(), glow = new THREE.Group(), K = {}, OPS = [ADD, SUB, MUL, DIV, GUN], N = ROWS * 2;
  const colOf = op => new THREE.Vector3(...(op === GUN ? PRIZE : isGood(op) ? BLUE : RED));   // (P3C: a weapon is a PRIZE: gold)
  for (const op of OPS) {
    const { geo, a } = instanced(frameGeo(op), N, { aG: 4, aH: 4 }), U = { uBend: S.uBend, uCrest: S.uCrest, uHaze: S.uHaze, uInk: S.uInk, uCol: { value: colOf(op) }, uNight: S.uNight };
    const v = `${PLACE}\nattribute float aK; varying float vK, vL, vW, vA, vF, vS, vZ;\nvoid main() { vK = aK; vS = aH.w; vZ = aH.z; vW = aG.w; vA = aH.x; vF = aG.y; float up = normal.y * 0.94; vL = up > 0.45 ? 1.0 : normal.z > 0.5 ? 0.97 : up < -0.3 ? 0.5 : 0.62; gl_Position = gateSeen(position); }`;
    // (a gate that comes or goes changes its SIZE — never blended, never a screen of holes: gold over the army's cyan is green, an enemy's colour)
    const m = still(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: v, fragmentShader: `precision highp float; uniform vec3 uCol, uInk, uHaze; uniform float uCrest; varying float vK, vL, vW, vA, vF, vS, vZ;
      void main() { vec3 c = vK > 0.7 ? uInk : mix(uCol * vL, vec3(1.0), 0.3 * step(0.985, vL)); if (vK < 0.7) { c = mix(c, vec3(0.93, 0.96, 1.0) * (0.55 + 0.45 * vL), vZ); c *= 1.0 - 0.2 * max(0.0, -vS); c = mix(c * (1.0 + ${op === GUN ? '0.04' : '0.3'} * max(0.0, vS)), vec3(1.0), 0.08 * max(0.0, vS)); } c = mix(c, vec3(1.0), vW * (1.0 - 0.7 * step(0.7, vK))); gl_FragColor = vec4(mix(c, uHaze, smoothstep(0.55, 1.05, vF / uCrest) * 0.8), 1.0); }` })));
    m.renderOrder = 5; group.add(m);
    const g2 = still(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: v, fragmentShader: `precision highp float; uniform vec3 uCol; uniform float uCrest; varying float vK, vL, vW, vA, vF, vS, vZ; void main() { gl_FragColor = vec4(mix(uCol, vec3(0.8), vZ) * (1.0 - vK) * (1.0 + 0.6 * vS) * (0.55 + 0.8 * vW) * vA * (1.0 - 0.6 * clamp(vF / uCrest, 0.0, 1.0))${op === GUN ? ' * 0.12' : ''}, 1.0); }` })));   // (no glow on the gold: it is calm)
    glow.add(g2);
    K[op] = { m, g2, geo, a, n: 0 };
  }
  // THE PANELS. + − = glass full of light, slow scan bands (− bands fall, + rise), a hot rim · × ÷ = a thick plate of bright brushed steel: a pressed edge, four big bolts, a glint, the last eight dents
  // (aC: how many, where they start, how long ago the last one)
  const quad = new THREE.PlaneGeometry(2 * W - 0.2, H - 0.2); quad.translate(0, H / 2, 0);
  const pn = instanced(quad, N, { aG: 4, aH: 4, aC: 4 }), pU = { uBend: S.uBend, uTime: S.uTime, uK: S.uPanel };
  const pane = still(new THREE.Mesh(pn.geo, new THREE.ShaderMaterial({ uniforms: pU, ...ADDITIVE, side: THREE.DoubleSide, vertexShader: `${PLACE}\nattribute vec4 aC; varying vec2 vUv; varying vec4 vC; varying float vW, vA, vS;\nvoid main() { vUv = uv; vC = aC; vW = aG.w; vA = aH.x; vS = aH.w; gl_Position = gateSeen(position); }`,
    fragmentShader: `precision highp float; uniform float uTime, uK; varying vec2 vUv; varying vec4 vC; varying float vW, vA, vS;
      float h1(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
      void main() { vec2 q = abs(vUv - 0.5), p = (vUv - 0.5) * vec2(${(2 * W - 0.2).toFixed(2)}, ${(H - 0.2).toFixed(2)}); float dim = 1.0 - 0.26 * max(0.0, -vS), lit = max(0.0, vS), kind = abs(vC.w);
        if (kind > 1.5) {
          if (kind > 2.5 && abs(p.x) + abs(p.y) > ${(W + H / 2 - 0.62).toFixed(2)}) discard;
          // STEEL: neutral gray, lighter at the top; brushed across; the glint is a slanted band
          vec2 b = abs(p) - vec2(${(W - 0.68).toFixed(2)}, ${(H / 2 - 0.65).toFixed(2)}); float br = length(b), hy = p.y < 0.0 ? -1.0 : 1.0;
          float hair = (h1(floor(vUv.y * 110.0)) - 0.5) * 0.055, band = 1.0 - smoothstep(0.0, 0.2, abs(vUv.x * 0.8 + vUv.y * 0.5 - 0.78)), band2 = 1.0 - smoothstep(0.0, 0.06, abs(vUv.x * 0.8 + vUv.y * 0.5 - 0.44));
          float g = 0.6 + 0.16 * vUv.y + hair + 0.17 * band + 0.1 * band2;
          vec2 in2 = abs(p) - vec2(${(W - 0.46).toFixed(2)}, ${(H / 2 - 0.42).toFixed(2)}); float e = max(in2.x, in2.y); g = mix(g, 0.3, smoothstep(-0.05, -0.02, e) * (1.0 - smoothstep(0.02, 0.05, e)));
          for (int i = 0; i < 8; i++) { float f = float(i); if (f >= vC.x) break; float id = vC.y + f; vec2 at = vec2((h1(id) - 0.5) * 2.7, (h1(id + 51.0) - 0.5) * 1.7), d = p - at; float r = 0.1 + 0.07 * h1(id + 9.0), l = length(d) / r;
            if (l < 1.25) { g = mix(g, d.y > 0.0 ? 0.36 : 0.95, (1.0 - smoothstep(0.75, 1.2, l)) * 0.75); if (f > vC.x - 1.5) g += 0.35 * max(0.0, 1.0 - vC.z * 5.0); } }
          g = mix(g, 0.24, 1.0 - smoothstep(0.23, 0.255, br)); g = mix(g, 0.62 + 0.3 * smoothstep(-0.1, 0.12, b.y * hy), 1.0 - smoothstep(0.18, 0.2, br)); g = mix(g, 0.3, (1.0 - smoothstep(0.02, 0.035, abs(b.x + b.y * hy * 0.6))) * step(br, 0.135));
          vec3 m = vec3(0.97, 0.985, 1.0) * g * dim * (1.0 + 0.1 * lit); gl_FragColor = vec4(mix(m, vec3(1.0), vW * 0.85), 1.0) * vA; return; }
        float b = step(0.5, fract(vUv.y * 5.0 - uTime * 0.55 * vC.w)), e = smoothstep(0.3, 0.5, max(q.x, q.y)), sh = 1.0 - smoothstep(0.0, 0.05, abs(vUv.x * 0.8 + vUv.y * 0.5 - 0.95));
        float a = clamp(uK + 0.05 * b + 0.14 * e + vW * 0.4, 0.0, 0.97) * vA; vec3 c = vC.rgb * (0.7 + 0.1 * b + 0.3 * e + 0.12 * lit) + vec3(0.1) * e + 0.16 * sh; c = mix(c, vec3(1.0), vW * 0.85) * dim; gl_FragColor = vec4(c * a, a); }` })));
  pane.renderOrder = 6; group.add(pane);
  // (a plate is SOLID: what is behind it is hidden — only its depth is written, before the shots are drawn)
  const solid = still(new THREE.Mesh(pn.geo, new THREE.ShaderMaterial({ uniforms: pU, colorWrite: false, side: THREE.DoubleSide, vertexShader: `${PLACE}\nattribute vec4 aC; varying float vN; varying vec2 vP;\nvoid main() { vN = abs(aC.w); vP = abs(position.xy - vec2(0.0, ${(H / 2).toFixed(2)})); gl_Position = gateSeen(position); }`, fragmentShader: 'varying float vN; varying vec2 vP; void main() { if (vN < 1.5 || (vN > 2.5 && vP.x + vP.y > ' + (W + H / 2 - 0.62).toFixed(2) + ')) discard; gl_FragColor = vec4(0.0); }' })));
  solid.renderOrder = 6.2; group.add(solid);
  // (and in the glow it is black: the light of what is behind a plate never bleaches its number)
  const shade = still(new THREE.Mesh(pn.geo, solid.material.clone())); shade.material.colorWrite = true; shade.material.uniforms = pU; glow.add(shade);
  // THE NUMERALS
  const one = new THREE.PlaneGeometry(1, 1), nq = instanced(one, MAXQ, { aG: 4, aH: 4, aN: 4, aT: 4 }), nU = { uBend: S.uBend, tT: { value: null }, uInk: S.uInk };
  const nums = still(new THREE.Mesh(nq.geo, new THREE.ShaderMaterial({ uniforms: nU, ...ADDITIVE, side: THREE.DoubleSide, depthTest: false, vertexShader: `${PLACE}\nattribute vec4 aN, aT; varying vec2 vUv; varying float vW, vA, vM;\nvoid main() { vM = step(1.5, aH.z); vUv = aT.xy + vec2(uv.x, 1.0 - uv.y) * aT.zw; vW = aG.w; vA = aH.x; vec3 p = vec3(aN.xy + position.xy * aN.zw, 0.2); gl_Position = projectionMatrix * viewMatrix * vec4(gateAt(p), 1.0); }`,
    fragmentShader: `precision highp float; uniform sampler2D tT; uniform vec3 uInk; varying vec2 vUv; varying float vW, vA, vM;
      void main() { vec4 t = texture2D(tT, vUv); float l = smoothstep(0.35, 0.62, t.r), o = smoothstep(0.35, 0.6, mix(t.g, t.b, vM)); if (o * vA < 0.004) discard; vec3 hi = vec3(1.0); gl_FragColor = vec4(mix(mix(uInk, vec3(0.8, 0.82, 0.85), vM), mix(hi, vec3(0.02, 0.028, 0.06), vM), l), 1.0) * o * vA; }` })));
  nums.renderOrder = 7; group.add(nums);
  let atlas = null;
  signAtlas().then(A => { atlas = A; nU.tT.value = A.t; });

  // ---- what is drawn: the run's own rows (engine.js: each gate its live { op, n }) + the ones just passed. `seen` = what a live gate SHOWS (it follows the rules' ten times a second)
  const dents = new Map(), gone = [], flips = [], chars = new Int8Array(7), seen = new Map(), STEP = 0.1;
  let numsN = 0, clock = 0, fell = null;
  const quad4 = (o, x, y, w, h, u) => { const q = numsN * 4, T = nq.a.aT.array, A = nq.a.aN.array; nq.a.aG.array.set(o.G, q); nq.a.aH.array.set(o.H, q); A[q] = x; A[q + 1] = y; A[q + 2] = w; A[q + 3] = h; T[q] = u[0]; T[q + 1] = u[1]; T[q + 2] = u[2]; T[q + 3] = u[3]; numsN++; };
  const O = { G: new Float32Array(4), H: new Float32Array(4) };
  /** a gate as it is SHOWN now: { op, n, bump } */
  function shown(id, g, mute) {
    let v = seen.get(id); if (!v) { v = { op: g.op, n: g.n, at: -9, bump: 0, on: 0 }; seen.set(id, v); }
    if (mute) { v.mute = 1; v.n = g.n; v.op = g.op; } else if (v.mute) { v.mute = 0; v.n = g.n; v.op = g.op; v.at = clock; v.bump = 1.5; }   // (… and there it is: it pops)
    if ((v.n !== g.n || v.op !== g.op) && clock - v.at >= STEP - 0.004) { if (isLive(g.op) && isLive(v.op)) v.bump = 1; v.op = g.op; v.n = g.n; v.at = clock; }
    v.on = clock; return v;
  }
  function put(g, x, f, s, w, up, light = 0, bump = 0, id = -1, high = 0, bare = 0, mute = false) {
    const op = g.op, k = K[op], o = k.n * 4, good = isGood(op), live = isLive(op), zero = live && g.n === 0 && !mute, col = zero ? WHITE : good ? BLUE : RED;
    if (k.n >= N) return;
    O.G[0] = x; O.G[1] = f; O.G[2] = s; O.G[3] = w; O.H[0] = 1; O.H[1] = up; O.H[2] = zero ? 1 : 0; O.H[3] = light;
    k.a.aG.array.set(O.G, o); k.a.aH.array.set(O.H, o); k.n++;
    const p = pane.userData.n++ * 4, C = pn.a.aC.array;
    pn.a.aG.array.set(O.G, p); pn.a.aH.array.set(O.H, p); C[p + 3] = (good ? 1 : -1) * (live ? 1 : op === GUN ? 3 : 2);   // (3: a gun's plate has its frame's cut corners)
    if (live) { C[p] = col[0]; C[p + 1] = col[1]; C[p + 2] = col[2]; } else { const D = dents.get(id); C[p] = D ? Math.min(8, D.n) : 0; C[p + 1] = D ? D.n - C[p] + id % 40 * 7 : 0; C[p + 2] = D ? clock - D.at : 9; O.H[2] = 2; }
    if (!atlas || bare) return;   // (bare: a gate that was passed — its number would lie over the leader)
    if (op === GUN) { quad4(O, 0, H / 2 + 0.02, 3.3, 2.2, cardCell(g.n)); return; }
    // the number: its sign, its digits — as tall as the frame allows, lower + squeezed only when it is long (the panel's colour stays round it); a gate that counts keeps every digit as wide as the widest (it never jiggles)
    let m = 0, v = g.n;
    if (!mute) do { chars[m++] = v % 10; v = Math.floor(v / 10); } while (v > 0 && m < 5); else chars[m++] = ASK;   // (P4K: its number is not set yet: "+?", "−?")
    if (!zero) chars[m++] = op === ADD ? 10 : op === SUB ? 11 : op === MUL ? 12 : 13;
    const adv = c => (live && c < 10 ? atlas.wide : atlas.adv[c]);
    let wide = 0; for (let j = 0; j < m; j++) wide += adv(chars[j]);
    const u0 = GATE.cap * (high ? 0.42 : live ? 1 : 0.9) / 128, mid = H * (high ? 0.77 : 0.5), room = 2 * W - (live ? 0.86 : 1.45), fit = Math.min(1, room / (wide * u0)), u = u0 * Math.max(0.74, Math.sqrt(fit)), sq = Math.min(1, room / (wide * u)), big = 1 + 0.2 * bump * bump;
    let px = -wide * u * sq * big / 2;
    for (let j = m - 1; j >= 0 && numsN < MAXQ; j--) { const c = chars[j], ad = adv(c) * u * sq * big; quad4(O, px + ad / 2, mid, CW * u * sq * big, CH * u * big, atlas.cell(c)); px += ad; }
  }
  return {
    group, glow, ready: () => !!atlas,
    clear() { gone.length = flips.length = 0; fell = null; seen.clear(); dents.clear(); },
    /** a shot hit the steel of the gate `side` of pair `i`: one dent more (the last eight are seen) */
    dent(i, side) { const k = i * 2 + side; let D = dents.get(k); if (!D) { if (dents.size > 12) dents.clear(); dents.set(k, D = { n: 0, at: -9 }); } if (clock - D.at < 0.09) return; D.n++; D.at = clock; },
    /** THE RUN ENDED AT THIS PAIR (P3B): both gates stay up, lit; the other one's own sign goes up small when `room` is asked for (the words under it are the page's) */
    fall(l, r, y, side, time, i, room) { fell = { i, l: { op: l.op, n: l.n }, r: { op: r.op, n: r.n }, y, side, at: time, room }; },
    /** a pair was passed on `side` (its two gates as they stood) · a gate went through 0 */
    passed(l, r, y, side, time, i = 0) { gone.push({ i, l: { op: l.op, n: l.n }, r: { op: r.op, n: r.n }, y, side, at: time }); if (gone.length > 2) gone.shift(); },
    flip(i, side, time) { flips.push({ i, side, at: time }); if (flips.length > 6) flips.shift(); const v = seen.get(i * 2 + side); if (v) v.at = -9; },
    /** ONE FRAME: the run's rows, y = the army's distance (units), time = the view's clock (s), `reach` = how far a pair is seen, `lit` = how near the nearest pair lights up,
     *  `face` = the side the centre is on (−1 / 1) · `veil` = the beat of a pair that is not shown yet (P4I-2: the two behind THE AMBUSH's wall) · `untold(r, g)` = this gate's number is not set yet (it shows its sign + a ?, P4K) */
    frame(rows, y, time, reach = 46, lit = 14.4, face = 1, veil = -1, untold = null) {
      clock = time; let near = null; for (const r of rows) if (r.l) { near = r; break; }
      for (const op of OPS) K[op].n = 0;
      pane.userData.n = 0; numsN = 0;
      // (the farthest first: glass + numerals are laid over what stands behind them)
      for (let i = rows.length - 1; i >= 0; i--) {
        const r = rows[i], f = r.y / 1000 - y, come = fell || r.i === veil ? 0 : Math.min(1, (reach - f) / 5);   // (a far pair comes up over the crest: two at most are read at once)
        if (!r.l || come <= 0) continue;
        const on = r === near ? Math.max(0, Math.min(1, (lit - f) / 1.2)) : 0;
        for (let s = 0; s < 2; s++) {
          const g = s ? r.r : r.l, mute = !!untold && untold(r, g), v = shown(r.i * 2 + s, g, mute); let pop = 0;
          for (const u of flips) if (u.i === r.i && u.side === s) pop = Math.max(0, 1 - (time - u.at) / 0.32);
          v.bump = Math.max(0, v.bump - 0.12);
          const grow = 0.4 + 0.6 * come * (2 - come);
          put(v, (s ? GATE.mid : -GATE.mid) * grow, f, grow * (1 + 0.16 * pop * pop), pop > 0.8 ? 0.85 : pop * 0.3, 0, on * ((s ? 1 : -1) === face ? 1 : -1), v.bump, r.i * 2 + s, 0, 0, mute);
        }
      }
      for (const r of gone) {
        const f = r.y / 1000 - y, t = (time - r.at) / GATE.pop;
        for (let s = 0; s < 2; s++) {
          const g = s ? r.r : r.l, x = s ? GATE.mid : -GATE.mid;
          if (s === r.side) { if (t < 0.85) { const e = Math.max(0, t - 0.3) / 0.7; put(g, x, f, (1 + 0.5 * Math.min(1, t / 0.3) * 0.3) * (1 - e * e), 1, 1.6 * e, 0, 0, r.i * 2 + s, 0, 1); } }
          else if (t < 0.57) put(g, x, f, 1 - (t / 0.7) * (t / 0.7), 0, -0.8 * t, -1, 0, r.i * 2 + s);
        }
      }
      if (fell) {
        const f = fell.y / 1000 - y, t = Math.min(1, (time - fell.at) / 0.22);
        for (let s = 0; s < 2; s++) { const own = s === fell.side; put(s ? fell.r : fell.l, s ? GATE.mid : -GATE.mid, f, own ? 1 + 0.1 * (1 - t) : 1 + 0.05 * t, own ? 0.9 * (1 - t) : 0.35 * (1 - t), 0, own ? 0 : 1, 0, fell.i * 2 + s, own || !fell.room ? 0 : 1); }
      }
      if (seen.size > 24) for (const [k, v] of seen) if (v.on < time - 1) seen.delete(k);
      for (const op of OPS) { const k = K[op]; k.geo.instanceCount = k.n; k.m.visible = k.g2.visible = k.n > 0; if (k.n) { upload(k.a.aG, k.n * 4); upload(k.a.aH, k.n * 4); } }
      const p = pane.userData.n; pn.geo.instanceCount = p; pane.visible = solid.visible = p > 0; if (p) for (const k of ['aG', 'aH', 'aC']) upload(pn.a[k], p * 4);
      nq.geo.instanceCount = numsN; nums.visible = numsN > 0; if (numsN) for (const k of ['aG', 'aH', 'aN', 'aT']) upload(nq.a[k], numsN * 4);
    },
    dispose() { for (const op of OPS) K[op].geo.dispose(); pn.geo.dispose(); nq.geo.dispose(); },
  };
}
