// BOT BLITZ — THE GATES (docs/botblitz.md "THE GATES"): a pair fills the lane, half each. Good = ELECTRIC BLUE, bad = hot RED — and never by colour alone: + a
// plain thick frame · × a DOUBLE frame · ÷ a SPLIT frame (its two halves apart) · − a JAGGED one · a GUN gate an ARMOURED frame with the gun + its name. Cel bars
// with an inverted-hull outline; the numerals = one quad a sign (atlas.js), read two seconds out. THE METER stands over a gate that is being shot up; full =
// the gate jumps a level with a white flash. Passed: the taken one pops + flashes white, the other goes.
import * as THREE from 'three';
import { BEND, ADDITIVE, instanced, still, hull, upload } from './glsl.js';
import { ADD, SUB, MUL, DIV, GUN, isGood } from './tuning.js';
import { BLUE, RED } from './look.js';
import { LOCK, signAtlas, cardCell, CW, CH } from './atlas.js';

export const ROWS = 6, MAXQ = ROWS * 2 * 5;
/** a panel: its half width + height (units), how far its top leans away, so its face looks up at the camera (rad), the numerals' cap height */
export const GATE = Object.freeze({ half: 2.1, h: 2.9, lean: 0.36, cap: 2.2, mid: 2.25, pop: 0.17 });
const W = GATE.half, H = GATE.h, B = 0.21;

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
  [MUL]: () => [ring(-W - 0.08, -0.08, W + 0.08, H + 0.14, 0.36, 0.12), ring(-W + 0.32, 0.32, W - 0.32, H - 0.26, 0.22, 0.13)],
  [DIV]: () => { const d = 0.27, y = H / 2, U = [[-W, y + d + 0.14], [-W + B, y + d], [-W + B, H - B], [W - B, H - B], [W - B, y + d + 0.14], [W, y + d], [W, H - 0.3], [W - 0.3, H], [-W + 0.3, H], [-W, H - 0.3]];
    return [poly(U), poly(U.map(([a, b]) => [-a, H - b]))]; },
  [SUB]: saw,
  // (armour: a heavy frame, deep-cut corners, a lug on each side)
  [GUN]: () => { const c = 0.62, o = [[-W - 0.06 + c, -0.04], [W + 0.06 - c, -0.04], [W + 0.06, c], [W + 0.06, H * 0.36], [W + 0.2, H * 0.42], [W + 0.2, H * 0.6], [W + 0.06, H * 0.66], [W + 0.06, H + 0.1 - c], [W + 0.06 - c, H + 0.1], [-W - 0.06 + c, H + 0.1], [-W - 0.06, H + 0.1 - c], [-W - 0.06, H * 0.66], [-W - 0.2, H * 0.6], [-W - 0.2, H * 0.42], [-W - 0.06, H * 0.36], [-W - 0.06, c]];
    const s = poly(o); s.holes.push(poly(cut(-W + 0.16, 0.18, W - 0.16, H - 0.12, 0.5))); return [s]; },
};
function frameGeo(op) {
  const g = new THREE.ExtrudeGeometry(SHAPES[op](), { depth: 0.2, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 1, steps: 1 });
  g.translate(0, 0, -0.1);
  // the outline (kind 1) + the frame (kind 0) as ONE geometry: one draw a kind of gate
  const o = hull(g, 0.075), f = g.index ? g.toNonIndexed() : g, n = o.attributes.position.count + f.attributes.position.count, P = new Float32Array(n * 3), N = new Float32Array(n * 3), K = new Float32Array(n);
  P.set(o.attributes.position.array, 0); N.set(o.attributes.normal.array, 0); K.fill(1, 0, o.attributes.position.count);
  // (×: the inner of its two frames is lit)
  if (op === MUL) for (let i = 0, q = f.attributes.position; i < q.count; i++) if (Math.abs(q.getX(i)) < W - 0.2 && q.getY(i) > 0.2 && q.getY(i) < H - 0.15) K[o.attributes.position.count + i] = 0.5;
  P.set(f.attributes.position.array, o.attributes.position.array.length); N.set(f.attributes.normal.array, o.attributes.position.array.length);
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(P, 3)); r.setAttribute('normal', new THREE.BufferAttribute(N, 3)); r.setAttribute('aK', new THREE.BufferAttribute(K, 1));
  return r;
}
/** a gate's place: aG = its middle x, ahead, size, the white flash · aH = how much of it is there (1 … 0), its rise, the meter (0 … 1), shut behind a vault's wall (0 / 1) */
const PLACE = /* glsl */`
attribute vec4 aG, aH; ${BEND}
vec3 gateAt(vec3 p) { float cl = ${Math.cos(GATE.lean).toFixed(5)}, sl = ${Math.sin(GATE.lean).toFixed(5)};
  p.y -= ${(H / 2).toFixed(4)}; p.xy *= aG.z; p.y += ${(H / 2).toFixed(4)} + aH.y; p = vec3(p.x, p.y * cl + p.z * sl, p.z * cl - p.y * sl);
  return vec3(p.x + aG.x, p.y + 0.14 - drop(aG.y), p.z - aG.y); }`;

export function createGates(S) {
  const group = new THREE.Group(), glow = new THREE.Group(), K = {}, OPS = [ADD, SUB, MUL, DIV, GUN], N = ROWS * 2;
  const colOf = op => new THREE.Vector3(...(isGood(op) ? BLUE : RED));
  for (const op of OPS) {
    const { geo, a } = instanced(frameGeo(op), N, { aG: 4, aH: 4 }), U = { uBend: S.uBend, uCrest: S.uCrest, uHaze: S.uHaze, uInk: S.uInk, uCol: { value: colOf(op) }, uNight: S.uNight };
    const v = `${PLACE}\nattribute float aK; varying float vK, vL, vW, vA, vF, vS;\nvoid main() { vK = aK; vS = aH.w; vW = aG.w; vA = aH.x; vF = aG.y; float up = normal.y * 0.94; vL = up > 0.45 ? 1.0 : normal.z > 0.5 ? 0.97 : up < -0.3 ? 0.5 : 0.62; gl_Position = projectionMatrix * viewMatrix * vec4(gateAt(position), 1.0); }`;
    // (a gate that comes or goes changes its SIZE — never blended, never a screen of holes: gold over the army's cyan is green, an enemy's colour)
    const m = still(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: v, fragmentShader: `precision highp float; uniform vec3 uCol, uInk, uHaze; uniform float uCrest; varying float vK, vL, vW, vA, vF, vS;
      void main() { vec3 c = vK > 0.7 ? uInk : vK > 0.3 ? mix(uCol, vec3(0.75, 0.92, 1.0), 0.75) * (0.4 + 0.6 * vL) : mix(uCol * vL, vec3(1.0), 0.3 * step(0.985, vL)); c = mix(c, vec3(dot(c, vec3(0.33))) * 0.8, vS * 0.85); c = mix(c, vec3(1.0), vW * (1.0 - 0.7 * step(0.7, vK))); gl_FragColor = vec4(mix(c, uHaze, smoothstep(0.55, 1.05, vF / uCrest) * 0.8), 1.0); }` })));
    m.renderOrder = 5; group.add(m);
    const g2 = still(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: v, fragmentShader: 'precision highp float; uniform vec3 uCol; uniform float uCrest; varying float vK, vL, vW, vA, vF, vS; void main() { gl_FragColor = vec4(uCol * (1.0 - vK) * (1.0 - vS) * (0.55 + 0.8 * vW) * vA * (1.0 - 0.6 * clamp(vF / uCrest, 0.0, 1.0)), 1.0); }' })));
    glow.add(g2);
    K[op] = { m, g2, geo, a, n: 0 };
  }
  // THE PANELS: tinted glass with slow scan bands (− and ÷ bands fall, + and × rise)
  const quad = new THREE.PlaneGeometry(2 * W - 0.2, H - 0.2); quad.translate(0, H / 2, 0);
  const pn = instanced(quad, N, { aG: 4, aH: 4, aC: 4 }), pU = { uBend: S.uBend, uTime: S.uTime, uK: S.uPanel };
  const pane = still(new THREE.Mesh(pn.geo, new THREE.ShaderMaterial({ uniforms: pU, ...ADDITIVE, side: THREE.DoubleSide, vertexShader: `${PLACE}\nattribute vec4 aC; varying vec2 vUv; varying vec4 vC; varying float vW, vA;\nvoid main() { vUv = uv; vC = aC; vW = aG.w; vA = aH.x; gl_Position = projectionMatrix * viewMatrix * vec4(gateAt(position), 1.0); }`,
    fragmentShader: `precision highp float; uniform float uTime, uK; varying vec2 vUv; varying vec4 vC; varying float vW, vA;
      void main() { float b = step(0.5, fract(vUv.y * 5.0 - uTime * 0.55 * vC.w)), e = smoothstep(0.32, 0.5, max(abs(vUv.x - 0.5), abs(vUv.y - 0.5))); float a = clamp(uK * (0.8 + 0.22 * b) + 0.28 * e + vW * 0.6, 0.0, 0.94) * vA; vec3 c = mix(vC.rgb * (0.42 + 0.14 * b + 0.3 * e), vec3(1.0), vW * 0.85); gl_FragColor = vec4(c * a, a); }` })));
  pane.renderOrder = 6; group.add(pane);
  // THE NUMERALS
  const one = new THREE.PlaneGeometry(1, 1), nq = instanced(one, MAXQ, { aG: 4, aH: 4, aN: 4, aT: 4 }), nU = { uBend: S.uBend, tT: { value: null }, uInk: S.uInk };
  // THE METER over a gate: a thick bar in a dark case, filling from its left; white-hot, its case in the gate's colour
  const bar = new THREE.PlaneGeometry(2 * W - 0.1, 0.62); bar.translate(0, H + 0.62, 0.1);
  const bq = instanced(bar, N, { aG: 4, aH: 4, aC: 4 });
  const bars = still(new THREE.Mesh(bq.geo, new THREE.ShaderMaterial({ uniforms: { uBend: S.uBend, uInk: S.uInk }, ...ADDITIVE, side: THREE.DoubleSide, vertexShader: `${PLACE}\nattribute vec4 aC; varying vec2 vUv; varying vec4 vC; varying float vW, vM;\nvoid main() { vUv = uv; vC = aC; vW = aG.w; vM = aH.z; gl_Position = projectionMatrix * viewMatrix * vec4(gateAt(position), 1.0); }`,
    fragmentShader: `precision highp float; uniform vec3 uInk; varying vec2 vUv; varying vec4 vC; varying float vW, vM;
      void main() { vec2 p = (vUv - 0.5) * vec2(${(2 * W - 0.1).toFixed(3)}, 0.62), h = vec2(${(W - 0.05).toFixed(3)}, 0.31); float d = max(abs(p.x - p.y * 0.55) - h.x + 0.17, abs(p.y) - h.y);
        if (d > 0.0) discard; float x = (p.x - p.y * 0.55 + h.x - 0.3) / (2.0 * h.x - 0.6);
        vec3 c = uInk; c = mix(c, mix(vC.rgb, vec3(1.0), 0.25), step(-0.115, d) * step(d, -0.05)); if (d < -0.13) c = x < vM ? mix(vec3(1.0), vC.rgb, 0.22 * step(p.y, -0.06)) : uInk * 0.6 + vC.rgb * 0.16;
        gl_FragColor = vec4(mix(c, vec3(1.0), vW), 1.0); }` })));
  bars.renderOrder = 7; bars.userData.n = 0; group.add(bars);
  const nums = still(new THREE.Mesh(nq.geo, new THREE.ShaderMaterial({ uniforms: nU, ...ADDITIVE, side: THREE.DoubleSide, vertexShader: `${PLACE}\nattribute vec4 aN, aT; varying vec2 vUv; varying float vW, vA, vD;\nvoid main() { vD = aH.w; vUv = aT.xy + vec2(uv.x, 1.0 - uv.y) * aT.zw; vW = aG.w; vA = aH.x; vec3 p = vec3(aN.xy + position.xy * aN.zw, 0.2); gl_Position = projectionMatrix * viewMatrix * vec4(gateAt(p), 1.0); }`,
    fragmentShader: `precision highp float; uniform sampler2D tT; uniform vec3 uInk; varying vec2 vUv; varying float vW, vA, vD;
      void main() { vec4 t = texture2D(tT, vUv); float o = smoothstep(0.35, 0.6, t.g), l = smoothstep(0.35, 0.62, t.r); if (o * vA < 0.004) discard; gl_FragColor = vec4(mix(uInk, vec3(1.0 - 0.58 * vD), l), 1.0) * o * vA; }` })));
  nums.renderOrder = 7; group.add(nums);
  let atlas = null;
  signAtlas().then(A => { atlas = A; nU.tT.value = A.t; });

  // ---- what is drawn: the run's own rows (engine.js: each gate { op, n, need, fill, done, shut }) + the ones just passed
  const gone = [], ups = [], chars = new Int8Array(7);
  let numsN = 0;
  const quad4 = (o, x, y, w, h, u) => { const q = numsN * 4, T = nq.a.aT.array, A = nq.a.aN.array; nq.a.aG.array.set(o.G, q); nq.a.aH.array.set(o.H, q); A[q] = x; A[q + 1] = y; A[q + 2] = w; A[q + 3] = h; T[q] = u[0]; T[q + 1] = u[1]; T[q + 2] = u[2]; T[q + 3] = u[3]; numsN++; };
  const O = { G: new Float32Array(4), H: new Float32Array(4) };
  function put(g, x, f, s, w, up, meter = false) {
    const op = g.op, k = K[op], o = k.n * 4, good = isGood(op), col = good ? BLUE : RED, shut = g.shut ? 1 : 0;
    if (k.n >= N) return;
    O.G[0] = x; O.G[1] = f; O.G[2] = s; O.G[3] = w; O.H[0] = 1; O.H[1] = up; O.H[2] = g.need ? g.fill / g.need : 0; O.H[3] = shut;
    k.a.aG.array.set(O.G, o); k.a.aH.array.set(O.H, o); k.n++;
    const p = pane.userData.n++ * 4, C = pn.a.aC.array;
    pn.a.aG.array.set(O.G, p); pn.a.aH.array.set(O.H, p); C[p] = col[0]; C[p + 1] = col[1]; C[p + 2] = col[2]; C[p + 3] = good ? 1 : -1;
    if (meter) { const b = bars.userData.n++ * 4, D = bq.a.aC.array; bq.a.aG.array.set(O.G, b); bq.a.aH.array.set(O.H, b); D[b] = col[0]; D[b + 1] = col[1]; D[b + 2] = col[2]; D[b + 3] = 1; }
    if (!atlas) return;
    if (op === GUN) { quad4(O, 0, H / 2 + 0.03, 3.72, 2.48, cardCell(g.n)); return; }
    // the number: its sign, its digits — as tall as the frame allows, squeezed only when it is long
    let m = 0, v = g.n;
    do { chars[m++] = v % 10; v = Math.floor(v / 10); } while (v > 0 && m < 5);
    chars[m++] = op === ADD ? 10 : op === SUB ? 11 : op === MUL ? 12 : 13;
    // (behind a vault's wall: the number is out, a lit lock hangs before it)
    if (shut) chars[m++] = LOCK;
    let wide = 0; for (let j = 0; j < m; j++) wide += atlas.adv[chars[j]];
    const u = GATE.cap / 128, room = 2 * W - 0.74, sq = Math.min(1, room / (wide * u));
    let px = -wide * u * sq / 2;
    for (let j = m - 1; j >= 0 && numsN < MAXQ; j--) { const c = chars[j], ad = atlas.adv[c] * u * sq; O.H[3] = c === LOCK ? 0 : shut; quad4(O, px + ad / 2, H / 2, CW * u * sq, CH * u, atlas.cell(c)); px += ad; }
  }
  return {
    group, glow, ready: () => !!atlas,
    clear() { gone.length = ups.length = 0; },
    /** a pair was passed on `side` (its two gates as they stood) · a gate was shot up a level */
    passed(l, r, y, side, time) { gone.push({ l: { ...l }, r: { ...r }, y, side, at: time }); if (gone.length > 2) gone.shift(); },
    up(i, side, time) { ups.push({ i, side, at: time }); if (ups.length > 6) ups.shift(); },
    /** ONE FRAME: the run's rows, y = the army's distance (units), time = the view's clock (s), `reach` = how far a pair is seen, `fire` = how near its meter shows */
    frame(rows, y, time, reach = 46, fire = 17) {
      for (const op of OPS) K[op].n = 0;
      pane.userData.n = bars.userData.n = 0; numsN = 0;
      // (the farthest first: glass + numerals are laid over what stands behind them)
      for (let i = rows.length - 1; i >= 0; i--) {
        const r = rows[i], f = r.y / 1000 - y, come = Math.min(1, (reach - f) / 5);   // (a far pair comes up over the crest: two at most are read at once)
        if (!r.l || come <= 0) continue;
        for (let s = 0; s < 2; s++) {
          const g = s ? r.r : r.l; let pop = 0;
          for (const u of ups) if (u.i === r.i && u.side === s) pop = Math.max(0, 1 - (time - u.at) / 0.5);
          put(g, s ? GATE.mid : -GATE.mid, f, (0.3 + 0.7 * come * (2 - come)) * (1 + 0.34 * pop * pop), Math.min(1, pop * 1.9), 0.35 * Math.sin(pop * 3.14), g.need > 0 && f < fire && (!g.done || pop > 0));
        }
      }
      for (const r of gone) {
        const f = r.y / 1000 - y, t = (time - r.at) / GATE.pop;
        for (let s = 0; s < 2; s++) {
          const g = s ? r.r : r.l, x = s ? GATE.mid : -GATE.mid;
          if (s === r.side) { if (t < 0.85) { const e = Math.max(0, t - 0.3) / 0.7; put(g, x, f, (1 + 0.5 * Math.min(1, t / 0.3) * 0.3) * (1 - e * e), g.shut ? 0 : 1, 1.6 * e); } }
          else if (t < 0.57) put(g, x, f, 1 - (t / 0.7) * (t / 0.7), 0, -0.8 * t);
        }
      }
      for (const op of OPS) { const k = K[op]; k.geo.instanceCount = k.n; k.m.visible = k.g2.visible = k.n > 0; if (k.n) { upload(k.a.aG, k.n * 4); upload(k.a.aH, k.n * 4); } }
      const p = pane.userData.n; pn.geo.instanceCount = p; pane.visible = p > 0; if (p) for (const k of ['aG', 'aH', 'aC']) upload(pn.a[k], p * 4);
      const b = bars.userData.n; bq.geo.instanceCount = b; bars.visible = b > 0; if (b) for (const k of ['aG', 'aH', 'aC']) upload(bq.a[k], b * 4);
      nq.geo.instanceCount = numsN; nums.visible = numsN > 0; if (numsN) for (const k of ['aG', 'aH', 'aN', 'aT']) upload(nq.a[k], numsN * 4);
    },
    dispose() { for (const op of OPS) K[op].geo.dispose(); pn.geo.dispose(); bq.geo.dispose(); nq.geo.dispose(); },
  };
}
