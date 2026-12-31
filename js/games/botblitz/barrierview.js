// BOT BLITZ — NO WAY BACK, THE PICTURE (P4J; docs/botblitz.md "NO WAY BACK"; barrier.js has its rules): a big red + white block, then a painted concrete barrier down the middle of the road, the same pink squad in both halves, its number over each. The concrete is one bent strip
// (P4K: painted all over, a piece red, a piece white; a joint every three units, a short shadow, no glow); the robots stand in the rogues' own mesh (one draw with THE HORDE's + THE STREAM's). They stand still until he has picked; then the squad of his half runs at him
// + falls from the front as the rules count it down, the other one stays where it is and goes by behind the concrete. DECORATION: it reads the run, it never writes it.
import * as THREE from 'three';
import { FP, BAR, LANE_HALF } from './tuning.js';
import { packRow, packY, packFront, packLeft } from './barrier.js';
import { div } from './army.js';
import { BEND, ADDITIVE, still, hull } from './glsl.js';
import { FOE } from './look.js';
import { POP, HIT_W } from './floodview.js';

/** how high the wall is (P4K: 0.45 until then: he missed it) · THE BIG BLOCK before the gates: half as wide, how high, how deep · so far behind him the picture keeps it all: it never vanishes on the screen */
export const HIGH = 0.8, BLOCK = Object.freeze({ half: BAR.block / FP, high: 1.1, long: BAR.long / FP }), KEEP = 14, IN = BAR.half / FP + 0.36, OUT = LANE_HALF / FP - 0.34, MID = (BAR.half + LANE_HALF) / 2 / FP;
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

/** THE CONCRETE's cross-section, left to right: [x, how high, 1: the top begins or ends here] — broad flanks the eye sees from above */
const W = BAR.half / FP, TOP = 0.14, PROF = [[-W, 0, 0], [-W, 0.16, 0], [-TOP, HIGH, 0], [TOP, HIGH, 1], [W, 0.16, 0], [W, 0, 0]];
function concreteGeo() {
  const P = [], N = [], K = [], I = [];
  for (let i = 0; i < PROF.length - 1; i++) {
    const [x0, y0, k0] = PROF[i], [x1, y1, k1] = PROF[i + 1]; if (x0 === x1 && y0 === y1) continue; const l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l, ny = (x1 - x0) / l, b = P.length / 3;
    for (let s = 0; s <= SEGS; s++) for (const [x, y] of [[x0, y0], [x1, y1]]) { P.push(x, y, s / SEGS); N.push(nx, ny, 0); K.push(y0 === HIGH && y1 === HIGH ? 1 : 0); }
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
  float side = step(vN.z, 0.5), l = vN.z > 0.5 ? 0.62 : vN.y > 0.9 ? 1.06 : vN.x < 0.0 ? 0.92 : 0.62;
  float g = 0.95 + 0.1 * h1(floor(vec2(vQ.x * 14.0 + vQ.y * 31.0, y * 9.0))); g *= mix(1.0, 0.8, near * step(0.93, h1(floor(vec2(vQ.x * 9.0 + vQ.y * 17.0, y * 4.0) + 7.0))));   // (pores, a few stains)
  // (P4K, the owner missed it: the WHOLE wall is painted, a piece 2.7 long all red, the next all white; no bare gray anywhere)
  vec3 c = (y > 2.7 ? vec3(0.97, 0.98, 1.0) : vec3(0.93, 0.07, 0.12)) * g * (1.0 + 0.06 * vK);
  c *= mix(1.0, l, 0.75); float d = abs(mod(y + 1.35, 2.7) - 1.35); c *= 1.0 - 0.55 * near * (1.0 - smoothstep(0.05, 0.05 + ay, d)) * side; c *= mix(0.74, 1.0, smoothstep(0.0, 0.12, vQ.y));   // (the joint between two pieces · dirt at its foot)
  c = mix(c, uHaze, smoothstep(0.35, 1.02, far) * 0.9); gl_FragColor = vec4(c, 1.0); }`;

/** THE BIG BLOCK: a heavy one, a little narrower at its top, red + white slanted bars all round, a dark line about it (kind 1) */
function blockGeo() {
  const { half: w, high: h, long: l } = BLOCK, box = new THREE.BoxGeometry(2 * w, h, l), p = box.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * 0.82); p.setZ(i, p.getZ(i) * 0.86); }
  box.translate(0, h / 2, -l / 2); box.computeVertexNormals(); const o = hull(box, 0.07), f = box.toNonIndexed(), a = o.attributes.position.array, c = f.attributes.position.array, g = new THREE.BufferGeometry(), P = new Float32Array(a.length + c.length), N = new Float32Array(P.length), K = new Float32Array(P.length / 3);
  P.set(a, 0); P.set(c, a.length); N.set(o.attributes.normal.array, 0); N.set(f.attributes.normal.array, a.length); K.fill(1, 0, a.length / 3); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('aK', new THREE.BufferAttribute(K, 1)); return g;
}
const BVERT = `${BEND} uniform vec2 uSpan; attribute float aK; varying vec3 vN, vQ; varying float vK, vF; void main() { vN = normal; vQ = position; vK = aK; vF = uSpan.x - position.z; gl_Position = projectionMatrix * viewMatrix * vec4(position.x, position.y - drop(vF), -vF, 1.0); }`;
const BFRAG = `precision highp float; uniform float uCrest; uniform vec3 uHaze; varying vec3 vN, vQ; varying float vK, vF;
void main() { float s = abs(vN.x) > 0.5 ? vQ.z : vQ.x, q = fract((s + vQ.y * 0.8) / 0.86 + 0.2), a = fwidth((s + vQ.y * 0.8) / 0.86) + 0.002; vec3 c = mix(vec3(0.95, 0.06, 0.11), vec3(1.0), smoothstep(0.5 - a, 0.5 + a, q) * (1.0 - smoothstep(1.0 - a, 1.0, q)));
  c *= vN.y > 0.6 ? 1.0 : vN.z > 0.5 ? 0.94 : vN.x < 0.0 ? 0.8 : 0.6; if (vK > 0.5) c = vec3(0.05, 0.02, 0.05); c = mix(c, uHaze, smoothstep(0.5, 1.02, clamp(vF / uCrest, 0.0, 1.0)) * 0.7); gl_FragColor = vec4(c, 1.0); }`;

/** `tall` = how big a robot of size 1 is (botmesh.js#BOT_K) · `stain` = what falls here leaves its mark (streamview.js) */
export function createBarrierView(rogue, cap, fx, labels, S, tall = 1, stain = null) {
  const group = new THREE.Group(), glow = new THREE.Group(), geo = concreteGeo(), U = { uBend: S.uBend, uCrest: S.uCrest, uHaze: S.uHaze, uRoll: { value: 0 }, uSpan: { value: new THREE.Vector2(9, 9.01) }, uUp: { value: 1 } };
  const wall = still(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide }))); wall.renderOrder = 1.2;
  const sg = new THREE.PlaneGeometry(1, 1, 1, SEGS), shade = still(new THREE.Mesh(sg, new THREE.ShaderMaterial({ uniforms: { ...U, uShadow: S.uShadow }, side: THREE.DoubleSide, ...ADDITIVE,
    vertexShader: `${BEND} uniform vec2 uSpan; varying vec2 vP; void main() { vP = position.xy + 0.5; float f = mix(uSpan.x - 0.1, uSpan.y, vP.y); gl_Position = projectionMatrix * viewMatrix * vec4(mix(-0.36, 0.86, vP.x), 0.014 - drop(f), -f, 1.0); }`,
    fragmentShader: 'precision highp float; uniform float uShadow; varying vec2 vP; void main() { float a = (0.42 + 0.4 * uShadow) * smoothstep(0.0, 0.06, vP.x) * (1.0 - smoothstep(0.82, 1.0, vP.x)); gl_FragColor = vec4(0.0, 0.0, 0.02 * a, a); }' }))); shade.renderOrder = 1.1; const bg = blockGeo(), HU = { ...U, uSpan: { value: new THREE.Vector2(9, 0) } }, block = still(new THREE.Mesh(bg, new THREE.ShaderMaterial({ uniforms: HU, vertexShader: BVERT, fragmentShader: BFRAG }))); block.renderOrder = 1.3; group.add(shade, wall, block);
  const dark = still(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: 'void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); }', side: THREE.DoubleSide }))); const darkB = still(new THREE.Mesh(bg, new THREE.ShaderMaterial({ uniforms: HU, vertexShader: BVERT, fragmentShader: 'varying vec3 vN, vQ; varying float vK, vF; void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); }' }))); glow.add(dark, darkB);   // (it never glows: in the light it is black)
  group.visible = glow.visible = false;
  /** where the concrete is now, `y` = the army's distance */
  function span(B, y) { const f0 = (B.y - BAR.front0) / FP - y, end = B.e / FP - y, show = f0 < 47 && end > -KEEP; group.visible = glow.visible = show; if (!show) return false; U.uSpan.value.set(Math.max(-KEEP, f0 + BLOCK.long * 0.9), Math.max(0.1 - KEEP, Math.min(end, S.uCrest.value * 1.1))); U.uRoll.value = y % PAT; HU.uSpan.value.x = f0; block.visible = darkB.visible = f0 > -9; return true; }
  let last = null, of = null, n0 = -1, alive = null, k = 0, drawn = 0; const falls = [], num = [{ v: 0, was: 0 }, { v: 0, was: 0 }], eye = [{ see: 1, now: 0 }, { see: 1, now: 0 }], at = [0, 0], b2 = [0, 0];
  /** how many of row `j`, half `r` stand, by the rules' own count (before the number is set: a full squad far away) */
  const standing = (B, r, j) => { const all = B.n0 ? Math.min(ROW_N, rowOf(B.n0, j)) : ROW_N, his = B.sd === (r ? 1 : -1); return !his ? all : j < B.r ? 0 : Math.min(all, Math.ceil(all * packRow(B, j) / Math.max(1, rowOf(B.n0, j)))); };
  const fall = (p, y, t) => { if (falls.length < FALLS) falls.push({ x: p[0], y, t, z: p[2], s: p[3] }); };
  return {
    group, glow, clear() { of = last = null; n0 = -1; falls.length = 0; k = 0; group.visible = glow.visible = false; }, bodies: () => drawn,
    /** ONE FRAME: `rn` bodies of the rogues' mesh are taken already → how many now · `y` = the army's distance, `a` the part of a tick, `see(v, y, cap, dt)` = how much of a number shows beside the gates' signs (foes.js) */
    frame(run, y, dt, a, place, rn, see) {
      const B = run.nb, body = (x, f, ph, s, pitch, up = 0, runs = 1, white = 0) => { if (rn >= cap || s <= 0) return; const o = rn * 4; rn++; rogue.P[o] = x; rogue.P[o + 1] = up; rogue.P[o + 2] = f; rogue.P[o + 3] = ph; rogue.F[o] = 0; rogue.F[o + 1] = tall * SIZE * s; rogue.F[o + 2] = white; rogue.F[o + 3] = pitch ? 10 + pitch : runs ? 0 : 0.0101; }; drawn = rn;
      if (B) {
        // (met for the first time, or in the middle of it after a refresh: the rows as they are, nothing falls for it · the number is set: so many stand there)
        if (of !== B.i) { of = B.i; n0 = B.n0; k = 0; eye[0].see = eye[1].see = 1; num[0].was = num[1].was = 0; alive = [0, 1].map(r => Array.from({ length: BAR.rows }, (_, j) => standing(B, r, j))); }
        else if (n0 !== B.n0) { n0 = B.n0; alive = [0, 1].map(r => Array.from({ length: BAR.rows }, (_, j) => standing(B, r, j))); }
        last = B.sd ? { y: B.y, e: B.e } : null; span(B, y);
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
      } else { of = null; if (last) { if (!span(last, y)) last = null; } else if (group.visible) group.visible = glow.visible = false; }   // (P4K, a bug: the rules are done with it just behind its end — it is still on the screen, and stays until it has gone by)
      for (let i = falls.length - 1, burst = 0; i >= 0; i--) {
        const g = falls[i]; g.t += dt; const u = Math.max(0, g.t / FALL_S), f = g.y - y; g.y -= V * 0.4 * dt; if (u >= 1) { if (burst++ < 7) fx.sparks(3, g.x, 0.4, f, 3.6, FOE.magenta, { up: 3.6, life: 0.38, chunk: i & 1 ? 0.2 : 0 }); if (stain) stain(g.x, g.y); falls[i] = falls[falls.length - 1]; falls.pop(); continue; }
        body(g.x, f - 0.5 * u, g.z, g.s * (1 + POP * Math.sin(Math.min(1, u * 1.6) * 3.14)), 1.45 * u * u + 0.001, (0.12 + POP) * Math.sin(u * 3.14), 1, g.t >= 0 && u < 0.4 ? HIT_W : 0);   // (P4L: white + up a little, like all the pink)
      }
      drawn = rn - drawn; return rn;
    },
    warm() { group.visible = glow.visible = true; return () => { group.visible = glow.visible = false; }; },
    dispose() { geo.dispose(); sg.dispose(); bg.dispose(); for (const m of [wall, shade, dark, block, darkB]) m.material.dispose(); },
  };
}
