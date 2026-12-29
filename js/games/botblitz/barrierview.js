// BOT BLITZ — NO WAY BACK, THE PICTURE (P4J; docs/botblitz.md "NO WAY BACK"; barrier.js has its rules): a low concrete barrier down the middle of the road, the same pink squad in both halves, its number over each. The concrete is one bent strip
// (cool gray, matt, red + white blocks on top, a joint every three units, a short shadow, no glow); the robots stand in the rogues' own mesh (one draw with THE HORDE's + THE STREAM's). They stand still until he has picked; then the squad of his half runs at him
// + falls from the front as the rules count it down, the other one stays where it is and goes by behind the concrete. DECORATION: it reads the run, it never writes it.
import * as THREE from 'three';
import { FP, BAR, LANE_HALF } from './tuning.js';
import { packRow, packY, packFront, packLeft } from './barrier.js';
import { div } from './army.js';
import { BEND, ADDITIVE, still } from './glsl.js';
import { FOE } from './look.js';

export const HIGH = 0.45, IN = BAR.half / FP + 0.36, OUT = LANE_HALF / FP - 0.34, MID = (BAR.half + LANE_HALF) / 2 / FP;
/** the bodies of a row at most, in two loose lines · all of them */
export const ROW_N = 18, BODIES = 2 * BAR.rows * ROW_N;
const SIZE = 1.02, FALLS = 150, FALL_S = 0.26, INK = [0.27, 0.02, 0.18], SEGS = 44, PAT = 5.4, V = BAR.v * 60 / FP;
/** a chance of its own: 0 … 1 (decoration: the same on every phone, no rule) */
const dice = (a, b) => { let q = Math.imul(a * 7919 + b * 104729 + 77, 2654435761); q = Math.imul(q ^ q >>> 15, 2246822519); return ((q ^ q >>> 13) >>> 0) / 4294967296; };
/** where robot `m` of row `j`, half `r` stands: [x, how far behind the row's line, its phase, its size] — any first few of a row are spread over the whole half */
const PLACES = [0, 1].map(r => Array.from({ length: BAR.rows }, (_, j) => Array.from({ length: ROW_N }, (_, m) => {
  const u = ((m + 0.5) * 0.6180339 + j * 0.37 + r * 0.21) % 1, x = IN + u * (OUT - IN); return [r ? x : -x, (m & 1) * 0.3 + 0.16 * dice(j * 20 + m, r), dice(m, j + 9 * r) * 9, 0.9 + 0.22 * dice(m + 50, j + 9 * r)];
})));
/** how many robots row `j` of a squad of `n0` has */
const rowOf = (n0, j) => div(n0 * (j + 1), BAR.rows) - div(n0 * j, BAR.rows);

/** THE CONCRETE's cross-section, left to right: [x, how high, what it is: 0 a side · 1 the blocks on top] — broad flanks the eye sees from above, the blocks along its back */
const W = BAR.half / FP, TOP = 0.115, PROF = [[-W, 0, 0], [-W, 0.1, 0], [-TOP - 0.03, HIGH - 0.13, 0], [-TOP, HIGH - 0.13, 1], [-TOP, HIGH, 1], [TOP, HIGH, 1], [TOP, HIGH - 0.13, 1], [TOP + 0.03, HIGH - 0.13, 0], [W, 0.1, 0], [W, 0, 0]];
function concreteGeo() {
  const P = [], N = [], K = [], I = [];
  for (let i = 0; i < PROF.length - 1; i++) {
    const [x0, y0, k0] = PROF[i], [x1, y1, k1] = PROF[i + 1]; if (x0 === x1 && y0 === y1) continue; const l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l, ny = (x1 - x0) / l, b = P.length / 3;
    for (let s = 0; s <= SEGS; s++) for (const [x, y] of [[x0, y0], [x1, y1]]) { P.push(x, y, s / SEGS); N.push(nx, ny, 0); K.push(Math.max(k0, k1) && Math.max(y0, y1) > HIGH - 0.12 ? 1 : 0); }
    for (let s = 0; s < SEGS; s++) { const a = b + s * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  // (its near end: what he sees first)
  const b = P.length / 3; for (const [x, y, k] of PROF) { P.push(x, y, 0); N.push(0, 0, 1); K.push(k); } for (let i = 1; i < PROF.length - 1; i++) I.push(b, b + i, b + i + 1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 1)); g.setIndex(I); return g;
}
const VERT = `${BEND} uniform vec2 uSpan; uniform float uUp; attribute float aK; varying vec3 vN, vQ; varying float vK;
void main() { float f = mix(uSpan.x, uSpan.y, position.z); vN = normal; vK = aK; vQ = vec3(position.xy, f); gl_Position = projectionMatrix * viewMatrix * vec4(position.x, position.y * uUp - drop(f), -f, 1.0); }`;
const FRAG = `precision highp float; uniform float uRoll, uCrest; uniform vec3 uHaze; varying vec3 vN, vQ; varying float vK;
float h1(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
void main() { float y = mod(vQ.z + uRoll, ${PAT.toFixed(1)}), far = clamp(vQ.z / uCrest, 0.0, 1.0), ay = fwidth(vQ.z) * 1.1 + 0.002, near = 1.0 - smoothstep(0.35, 0.8, far);
  float side = step(vN.z, 0.5), l = vN.z > 0.5 ? 0.62 : vN.y > 0.9 ? 1.0 : vN.x < 0.0 ? 0.88 : 0.56;
  float g = 0.95 + 0.1 * h1(floor(vec2(vQ.x * 14.0 + vQ.y * 31.0, y * 9.0))); g *= mix(1.0, 0.8, near * step(0.93, h1(floor(vec2(vQ.x * 9.0 + vQ.y * 17.0, y * 4.0) + 7.0))));   // (pores, a few stains)
  // (a piece is 2.7 long: one block on it, a red one, a white one …; bare concrete between them)
  vec3 c = vec3(0.77, 0.81, 0.86) * g; float q = mod(y, 2.7), on = step(0.62, q) * step(q, 2.08) * step(vN.z, 0.5); if (vK > 0.5) { c = mix(c * 0.72, y > 2.7 ? vec3(0.95, 0.96, 0.97) : vec3(0.87, 0.1, 0.13), on); c *= 1.0 - 0.45 * near * side * (step(abs(q - 0.66), 0.05) + step(abs(q - 2.04), 0.05)); }
  c *= l; float d = abs(mod(y + 1.35, 2.7) - 1.35); c *= 1.0 - 0.55 * near * (1.0 - smoothstep(0.05, 0.05 + ay, d)) * side; c *= mix(0.74, 1.0, smoothstep(0.0, 0.12, vQ.y));   // (the joint between two pieces · dirt at its foot)
  c = mix(c, uHaze, smoothstep(0.35, 1.02, far) * 0.9); gl_FragColor = vec4(c, 1.0); }`;

/** `tall` = how big a robot of size 1 is (botmesh.js#BOT_K) · `stain` = what falls here leaves its mark (streamview.js) */
export function createBarrierView(rogue, cap, fx, labels, S, tall = 1, stain = null) {
  const group = new THREE.Group(), glow = new THREE.Group(), geo = concreteGeo(), U = { uBend: S.uBend, uCrest: S.uCrest, uHaze: S.uHaze, uRoll: { value: 0 }, uSpan: { value: new THREE.Vector2(9, 9.01) }, uUp: { value: 1 } };
  const wall = still(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide }))); wall.renderOrder = 1.2;
  const sg = new THREE.PlaneGeometry(1, 1, 1, SEGS), shade = still(new THREE.Mesh(sg, new THREE.ShaderMaterial({ uniforms: { ...U, uShadow: S.uShadow }, side: THREE.DoubleSide, ...ADDITIVE,
    vertexShader: `${BEND} uniform vec2 uSpan; varying vec2 vP; void main() { vP = position.xy + 0.5; float f = mix(uSpan.x - 0.1, uSpan.y, vP.y); gl_Position = projectionMatrix * viewMatrix * vec4(mix(-0.36, 0.86, vP.x), 0.014 - drop(f), -f, 1.0); }`,
    fragmentShader: 'precision highp float; uniform float uShadow; varying vec2 vP; void main() { float a = (0.42 + 0.4 * uShadow) * smoothstep(0.0, 0.06, vP.x) * (1.0 - smoothstep(0.82, 1.0, vP.x)); gl_FragColor = vec4(0.0, 0.0, 0.02 * a, a); }' }))); shade.renderOrder = 1.1; group.add(shade, wall);
  const dark = still(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: 'void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); }', side: THREE.DoubleSide }))); glow.add(dark);   // (it never glows: in the light it is black)
  group.visible = glow.visible = false;
  let of = null, n0 = -1, alive = null, k = 0, drawn = 0; const falls = [], num = [{ v: 0, was: 0 }, { v: 0, was: 0 }], eye = [{ see: 1, now: 0 }, { see: 1, now: 0 }], at = [0, 0], b2 = [0, 0];
  /** how many of row `j`, half `r` stand, by the rules' own count (before the number is set: a full squad far away) */
  const standing = (B, r, j) => { const all = B.n0 ? Math.min(ROW_N, rowOf(B.n0, j)) : ROW_N, his = B.sd === (r ? 1 : -1); return !his ? all : j < B.r ? 0 : Math.min(all, Math.ceil(all * packRow(B, j) / Math.max(1, rowOf(B.n0, j)))); };
  const fall = (p, y, t) => { if (falls.length < FALLS) falls.push({ x: p[0], y, t, z: p[2], s: p[3] }); };
  return {
    group, glow, clear() { of = null; n0 = -1; falls.length = 0; k = 0; group.visible = glow.visible = false; }, bodies: () => drawn,
    /** ONE FRAME: `rn` bodies of the rogues' mesh are taken already → how many now · `y` = the army's distance, `a` the part of a tick, `see(v, y, cap, dt)` = how much of a number shows beside the gates' signs (foes.js) */
    frame(run, y, dt, a, place, rn, see) {
      const B = run.nb, body = (x, f, ph, s, pitch, up = 0, runs = 1) => { if (rn >= cap || s <= 0) return; const o = rn * 4; rn++; rogue.P[o] = x; rogue.P[o + 1] = up; rogue.P[o + 2] = f; rogue.P[o + 3] = ph; rogue.F[o] = 0; rogue.F[o + 1] = tall * SIZE * s; rogue.F[o + 2] = 0; rogue.F[o + 3] = pitch ? 10 + pitch : runs ? 0 : 0.0101; }; drawn = rn;
      if (B) {
        // (met for the first time, or in the middle of it after a refresh: the rows as they are, nothing falls for it · the number is set: so many stand there)
        if (of !== B.i) { of = B.i; n0 = B.n0; k = 0; eye[0].see = eye[1].see = 1; num[0].was = num[1].was = 0; alive = [0, 1].map(r => Array.from({ length: BAR.rows }, (_, j) => standing(B, r, j))); }
        else if (n0 !== B.n0) { n0 = B.n0; alive = [0, 1].map(r => Array.from({ length: BAR.rows }, (_, j) => standing(B, r, j))); }
        const f0 = B.y / FP - y, end = B.e / FP - y, show = f0 < 47 && end > -14; group.visible = glow.visible = show;
        if (show) { U.uSpan.value.set(Math.max(-14, f0), Math.max(-13.9, Math.min(end, S.uCrest.value * 1.1))); U.uRoll.value = y % PAT; }
        for (let r = 0; r < 2; r++) {
          const his = B.sd === (r ? 1 : -1), on = his && B.k > 0;
          for (let j = 0; j < BAR.rows; j++) {
            const f = on ? packY(B, j) / FP - BAR.v * a / FP - y : (B.y + B.u + j * BAR.gap) / FP - y, live = standing(B, r, j), L = PLACES[r][j]; if (f > 47 || f < -9) { alive[r][j] = live; continue; }
            // (the last of a row fall first: any that are left are still spread over the half. A row that met his army bursts as it reaches him)
            for (; alive[r][j] > live; alive[r][j]--) { const p = L[alive[r][j] - 1]; fall(p, f + p[1] + y, j < B.r ? FALL_S * 0.45 : -0.05 * dice(alive[r][j], j)); }
            for (let m = 0; m < live; m++) { const p = L[m], q = f + p[1]; body(p[0], q, p[2], p[3] * Math.min(1, (47 - q) / 6), 0, 0, on ? 1 : 0); }
          }
          // ITS NUMBER, over its front row: the same in both halves until he picks; then the other one's fades
          const j = on ? packFront(B) : 0, left = on ? packLeft(B) : B.n0, M = num[r]; if (!left || j < 0 || !B.n0) continue; const f = (on ? packY(B, j) / FP : (B.y + B.u) / FP) - y; if (f < -0.5 || f > 46) continue;
          M.v = Math.max(0, M.v - dt * 7); if (M.was > left) M.v = 1; if (!M.was) M.k = 0; M.was = left; M.k = Math.max(0, Math.min(1, (M.k || 0) + (B.sd && !his ? -5 : 5) * dt));
          const x = r ? MID : -MID; place(x, 1.75, Math.max(1.3, f), at); place(x + (LANE_HALF - BAR.half) / 2 / FP, 0, Math.max(1.3, f), b2); const wide = 1.7 * Math.abs(b2[0] - at[0]), c = Math.min(Math.max(24, Math.min(40, 46 - f * 0.9)), wide / Math.max(1.4, 0.72 * String(left).length)) * (1 + 0.07 * M.v);
          labels.num(left, at[0], at[1] - c * 0.45, c, INK, M.k * see(eye[r], at[1] - c * 0.45, c, dt));
        }
      } else if (of !== null) { of = null; group.visible = glow.visible = false; }
      for (let i = falls.length - 1, burst = 0; i >= 0; i--) {
        const g = falls[i]; g.t += dt; const u = Math.max(0, g.t / FALL_S), f = g.y - y; g.y -= V * 0.4 * dt; if (u >= 1) { if (burst++ < 7) fx.sparks(3, g.x, 0.4, f, 3.6, FOE.magenta, { up: 3.6, life: 0.38, chunk: i & 1 ? 0.2 : 0 }); if (stain) stain(g.x, g.y); falls[i] = falls[falls.length - 1]; falls.pop(); continue; }
        body(g.x, f - 0.5 * u, g.z, g.s, 1.45 * u * u + 0.001, 0.12 * Math.sin(u * 3.14));
      }
      drawn = rn - drawn; return rn;
    },
    warm() { group.visible = glow.visible = true; return () => { group.visible = glow.visible = false; }; },
    dispose() { geo.dispose(); sg.dispose(); for (const m of [wall, shade, dark]) m.material.dispose(); },
  };
}
