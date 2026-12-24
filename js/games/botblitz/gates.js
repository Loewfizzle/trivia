// BOT BLITZ — THE GATES (P1 — docs/botblitz.md "THE GATES"): a pair fills the lane, half each. Good = GOLD, bad = hot RED — and never by colour alone: + a plain
// thick frame · × a DOUBLE frame · ÷ a SPLIT frame (its two halves apart) · − a JAGGED one. Cel bars with an inverted-hull outline; the numerals are one
// quad a sign from one atlas (white, a dark outline), big enough to read two seconds out. Passed: the taken one pops + flashes white, the other goes.
import * as THREE from 'three';
import { BEND, ADDITIVE, instanced, still, hull, upload } from './glsl.js';
import { ADD, SUB, MUL, DIV, isGood } from './tuning.js';
import { GOLD, RED } from './look.js';

export const ROWS = 5, MAXQ = ROWS * 2 * 5;
/** a panel: its half width + height (units), how far its top leans away, so its face looks up at the camera (rad), the numerals' cap height */
export const GATE = Object.freeze({ half: 2.1, h: 2.9, lean: 0.36, cap: 2.2, mid: 2.25, pop: 0.34 });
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
  [MUL]: () => [ring(-W - 0.06, -0.06, W + 0.06, H + 0.12, 0.34, 0.15), ring(-W + 0.22, 0.22, W - 0.22, H - 0.16, 0.24, 0.13)],
  [DIV]: () => { const d = 0.17, y = H / 2, U = [[-W, y + d + 0.14], [-W + B, y + d], [-W + B, H - B], [W - B, H - B], [W - B, y + d + 0.14], [W, y + d], [W, H - 0.3], [W - 0.3, H], [-W + 0.3, H], [-W, H - 0.3]];
    return [poly(U), poly(U.map(([a, b]) => [-a, H - b]))]; },
  [SUB]: saw,
};
function frameGeo(op) {
  const g = new THREE.ExtrudeGeometry(SHAPES[op](), { depth: 0.2, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 1, steps: 1 });
  g.translate(0, 0, -0.1);
  // the outline (kind 1) + the frame (kind 0) as ONE geometry: one draw a kind of gate
  const o = hull(g, 0.075), f = g.index ? g.toNonIndexed() : g, n = o.attributes.position.count + f.attributes.position.count, P = new Float32Array(n * 3), N = new Float32Array(n * 3), K = new Float32Array(n);
  P.set(o.attributes.position.array, 0); N.set(o.attributes.normal.array, 0); K.fill(1, 0, o.attributes.position.count);
  P.set(f.attributes.position.array, o.attributes.position.array.length); N.set(f.attributes.normal.array, o.attributes.position.array.length);
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(P, 3)); r.setAttribute('normal', new THREE.BufferAttribute(N, 3)); r.setAttribute('aK', new THREE.BufferAttribute(K, 1));
  return r;
}
/** a gate's place: aG = its middle x, ahead, size, the white flash · aH = how much of it is there (1 … 0), its rise, −, − */
const PLACE = /* glsl */`
attribute vec4 aG, aH; ${BEND}
vec3 gateAt(vec3 p) { float cl = ${Math.cos(GATE.lean).toFixed(5)}, sl = ${Math.sin(GATE.lean).toFixed(5)};
  p.y -= ${(H / 2).toFixed(4)}; p.xy *= aG.z; p.y += ${(H / 2).toFixed(4)} + aH.y; p = vec3(p.x, p.y * cl + p.z * sl, p.z * cl - p.y * sl);
  return vec3(p.x + aG.x, p.y + 0.14 - drop(aG.y), p.z - aG.y); }`;

// ---- the numerals' atlas: every sign in one row, R = the letter, G = the letter with its outline
export const SIGNS = '0123456789+−×÷';
const CW = 128, CH = 192;
export async function signAtlas() {
  try { await Promise.race([document.fonts.load('700 100px "Chakra Petch"', SIGNS), new Promise(r => setTimeout(r, 2500))]); } catch { /* the phone's own bold */ }
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512;
  const c = cv.getContext('2d', { willReadFrequently: true }), adv = [];
  c.fillStyle = '#000'; c.fillRect(0, 0, 1024, 512); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  c.font = '700 176px "Chakra Petch", "Arial Narrow", sans-serif'; c.globalCompositeOperation = 'lighter';
  const cap = c.measureText('0').actualBoundingBoxAscent || 123, sy = 128 / cap;
  [...SIGNS].forEach((ch, i) => {
    const x = (i % 8) * CW + CW / 2, y = Math.floor(i / 8) * (CH + 32) + 32 + 128 + 16, w = c.measureText(ch).width, big = i < 10 ? 1 : i === 12 ? 1.3 : 1.12, sx = Math.min(0.98 * big, 94 / w);
    const put = (style, line) => { c.save(); c.translate(x, y - (big - 1) * 0.5 * 128 * -1 * (i < 10 ? 0 : 0.62) - (i < 10 ? 0 : 6)); c.scale(sx, sy * big); c.strokeStyle = c.fillStyle = style; if (line) { c.lineWidth = line; c.strokeText(ch, 0, 0); } c.fillText(ch, 0, 0); c.restore(); };
    put('#0f0', 34); put('#f00', 5);
    adv.push(w * sx);
  });
  const t = new THREE.CanvasTexture(cv); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.colorSpace = THREE.NoColorSpace;
  return { t, adv, cell: i => [(i % 8) * CW / 1024, (Math.floor(i / 8) * (CH + 32) + 16) / 512, CW / 1024, CH / 512] };
}

export function createGates(S) {
  const group = new THREE.Group(), glow = new THREE.Group(), K = {}, OPS = [ADD, SUB, MUL, DIV], N = ROWS * 2;
  const colOf = op => new THREE.Vector3(...(isGood(op) ? GOLD : RED));
  for (const op of OPS) {
    const { geo, a } = instanced(frameGeo(op), N, { aG: 4, aH: 4 }), U = { uBend: S.uBend, uCrest: S.uCrest, uHaze: S.uHaze, uInk: S.uInk, uCol: { value: colOf(op) }, uNight: S.uNight };
    const v = `${PLACE}\nattribute float aK; varying float vK, vL, vW, vA, vF;\nvoid main() { vK = aK; vW = aG.w; vA = aH.x; vF = aG.y; float up = normal.y * 0.94; vL = up > 0.45 ? 1.0 : normal.z > 0.5 ? 0.86 : up < -0.3 ? 0.5 : 0.62; gl_Position = projectionMatrix * viewMatrix * vec4(gateAt(position), 1.0); }`;
    // (a gate that goes thins out in a fine screen of holes — never a blended frame: the bars stay solid + in order)
    const m = still(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: v, fragmentShader: `precision highp float; uniform vec3 uCol, uInk, uHaze; uniform float uCrest; varying float vK, vL, vW, vA, vF;
      void main() { if (vA < 0.99 && fract(dot(floor(gl_FragCoord.xy), vec2(0.7548777, 0.5698403))) > vA) discard; vec3 c = vK > 0.5 ? uInk : mix(uCol * vL, vec3(1.0), 0.28 * step(0.95, vL)); c = mix(c, vec3(1.0), vW * (1.0 - 0.7 * vK)); gl_FragColor = vec4(mix(c, uHaze, smoothstep(0.55, 1.05, vF / uCrest) * 0.8), 1.0); }` })));
    m.renderOrder = 5; group.add(m);
    const g2 = still(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: v, fragmentShader: 'precision highp float; uniform vec3 uCol; uniform float uCrest; varying float vK, vL, vW, vA, vF; void main() { gl_FragColor = vec4(uCol * (1.0 - vK) * (0.4 + 0.8 * vW) * vA * (1.0 - 0.6 * clamp(vF / uCrest, 0.0, 1.0)), 1.0); }' })));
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
  const nums = still(new THREE.Mesh(nq.geo, new THREE.ShaderMaterial({ uniforms: nU, ...ADDITIVE, side: THREE.DoubleSide, vertexShader: `${PLACE}\nattribute vec4 aN, aT; varying vec2 vUv; varying float vW, vA;\nvoid main() { vUv = aT.xy + vec2(uv.x, 1.0 - uv.y) * aT.zw; vW = aG.w; vA = aH.x; vec3 p = vec3(aN.xy + position.xy * aN.zw, 0.2); gl_Position = projectionMatrix * viewMatrix * vec4(gateAt(p), 1.0); }`,
    fragmentShader: `precision highp float; uniform sampler2D tT; uniform vec3 uInk; varying vec2 vUv; varying float vW, vA;
      void main() { vec4 t = texture2D(tT, vUv); float o = smoothstep(0.35, 0.6, t.g), l = smoothstep(0.35, 0.62, t.r); if (o * vA < 0.004) discard; gl_FragColor = vec4(mix(uInk, vec3(1.0), l), 1.0) * o * vA; }` })));
  nums.renderOrder = 7; group.add(nums);
  let atlas = null;
  signAtlas().then(A => { atlas = A; nU.tT.value = A.t; });

  // ---- the rows on the causeway: each remembers when it was passed
  const R = Array.from({ length: ROWS }, () => ({ i: -1, y: 0, l: null, r: null, at: 0, side: -1 }));
  const chars = new Int8Array(6), FAR = (a, b) => b.y - a.y;
  let numsN = 0;
  function put(op, n, x, f, s, w, a, up) {
    const k = K[op], o = k.n * 4, G = k.a.aG.array, Q = k.a.aH.array;
    G[o] = x; G[o + 1] = f; G[o + 2] = s; G[o + 3] = w; Q[o] = a; Q[o + 1] = up; k.n++;
    const p = pane.userData.n++ * 4, col = isGood(op) ? GOLD : RED, C = pn.a.aC.array;
    pn.a.aG.array.set(G.subarray(o, o + 4), p); pn.a.aH.array.set(Q.subarray(o, o + 4), p); C[p] = col[0]; C[p + 1] = col[1]; C[p + 2] = col[2]; C[p + 3] = isGood(op) ? 1 : -1;
    if (!atlas) return;
    // the number: its sign, its digits — as tall as the frame allows, squeezed only when it is long
    let m = 0, v = n;
    do { chars[m++] = v % 10; v = Math.floor(v / 10); } while (v > 0 && m < 5);
    chars[m++] = op === ADD ? 10 : op === SUB ? 11 : op === MUL ? 12 : 13;
    let wide = 0; for (let j = 0; j < m; j++) wide += atlas.adv[chars[j]];
    const u = GATE.cap / 128, room = 2 * W - 0.42, sq = Math.min(1, room / (wide * u));
    let px = -wide * u * sq / 2;
    for (let j = m - 1; j >= 0 && numsN < MAXQ; j--) {
      const c = chars[j], ad = atlas.adv[c] * u * sq, q = numsN * 4, ce = atlas.cell(c), T = nq.a.aT.array, A = nq.a.aN.array;
      nq.a.aG.array.set(G.subarray(o, o + 4), q); nq.a.aH.array.set(Q.subarray(o, o + 4), q);
      A[q] = px + ad / 2; A[q + 1] = H / 2; A[q + 2] = CW * u * sq; A[q + 3] = CH * u; T[q] = ce[0]; T[q + 1] = ce[1]; T[q + 2] = ce[2]; T[q + 3] = ce[3];
      px += ad; numsN++;
    }
  }
  return {
    group, glow, ready: () => !!atlas,
    clear() { for (const r of R) r.i = -1; },
    /** the row ahead of the army + the ones after it: `rowAt(i)` = the course's */
    keep(first, rowAt, reach, y) {
      for (let i = first; i < first + ROWS - 1; i++) {
        let have = false; for (const r of R) if (r.i === i) have = true;
        if (have) continue;
        const row = rowAt(i); if (row.y / 1000 - y > reach) break;
        let slot = null; for (const r of R) if (r.i < 0 || (r.side >= 0 && r.y - y < -12)) { slot = r; break; }
        if (!slot) break;
        slot.i = i; slot.y = row.y / 1000; slot.l = row.l; slot.r = row.r; slot.side = -1; slot.at = 0;
      }
    },
    passed(i, side, time) { for (const r of R) if (r.i === i) { r.side = side; r.at = time; } },
    /** ONE FRAME: y = the army's distance (units), time = the view's clock (s), `big` = the numerals' lift with the zoom */
    frame(y, time, reach = 46) {
      for (const op of OPS) K[op].n = 0;
      pane.userData.n = 0; numsN = 0;
      // (the farthest first: glass + numerals are laid over what stands behind them)
      R.sort(FAR);
      for (const r of R) {
        if (r.i < 0) continue;
        const f = r.y - y;
        if (f < -13) { r.i = -1; continue; }
        const come = Math.min(1, (reach - f) / 5);   // (a far pair comes up over the crest: two at most are read at once)
        if (come <= 0) continue;
        for (let s = 0; s < 2; s++) {
          const g = s ? r.r : r.l, x = s ? GATE.mid : -GATE.mid;
          if (r.side < 0) { put(g[0], g[1], x, f, 1, 0, come, 0); continue; }
          const t = (time - r.at) / GATE.pop;
          if (s === r.side) { if (t < 1) { const e = 1 - (1 - t) * (1 - t); put(g[0], g[1], x, f, 1 + 0.3 * e, Math.max(0, 1 - t * 1.5), t < 0.2 ? 1 : 1 - (t - 0.2) / 0.8, 0.9 * e); } }
          else if (t < 0.6) put(g[0], g[1], x, f, 1 - 0.12 * t, 0, Math.max(0, 0.7 - t * 1.15), 0);
        }
      }
      for (const op of OPS) { const k = K[op]; k.geo.instanceCount = k.n; k.m.visible = k.g2.visible = k.n > 0; if (k.n) { upload(k.a.aG, k.n * 4); upload(k.a.aH, k.n * 4); } }
      const p = pane.userData.n; pn.geo.instanceCount = p; pane.visible = p > 0; if (p) for (const k of ['aG', 'aH', 'aC']) upload(pn.a[k], p * 4);
      nq.geo.instanceCount = numsN; nums.visible = numsN > 0; if (numsN) for (const k of ['aG', 'aH', 'aN', 'aT']) upload(nq.a[k], numsN * 4);
    },
    dispose() { for (const op of OPS) K[op].geo.dispose(); pn.geo.dispose(); nq.geo.dispose(); if (atlas) atlas.t.dispose(); },
  };
}
