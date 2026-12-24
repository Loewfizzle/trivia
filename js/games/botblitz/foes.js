// BOT BLITZ — WHAT STANDS ON THE CAUSEWAY (docs/botblitz.md "THE ENEMIES" · "THE PODS"): the pictures of engine.js's things — the jelly (one instanced draw), the
// saucer + its beam, the walker, the rival bots (the army's own mesh in magenta), the vault's walls, the pods, the shield's dome. DECORATION: it reads the run,
// it never writes it. Places: x across, f ahead of the army's centre (units); every number over a thing goes through labels.js.
import * as THREE from 'three';
import { BEND, ADDITIVE, instanced, still, hull, upload } from './glsl.js';
import { createBots, BOT_K, MAGENTA } from './botmesh.js';
import { packSlots } from './swarm.js';
import { halfWidth, hpOf } from './engine.js';
import { loadModel } from './model.js';
import { FOE, BLUE } from './look.js';
import { FP, BLOB, SNATCHER, TRIPOD, ROGUES, WALL, POD, STRAY, SN, TR, BLOB_D } from './tuning.js';

const JELLY = 200, RIVALS = 190, WALLS = 3, W_H = 1.75, GATE_H = 3.05;
/** where the saucer hovers + the walker stands on screen (their rules' distance less what their height already looks ahead) */
const SAUCER = { back: 5.1, y: 3.35, size: 0.92 }, WALKER = { back: 1.8, size: 1.12 }, POD_S = 1.4;
const c3 = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
const INK = { [BLOB]: c3(0x04330f), [SNATCHER]: c3(0x3a0530), [TRIPOD]: c3(0x260842), [ROGUES]: c3(0x44052f), [WALL]: c3(0x1a1408), [POD]: c3(0x10142c) };

/** a jelly: a dome that sits flat on the causeway */
function jellyGeo() {
  const g = new THREE.SphereGeometry(0.5, 16, 10), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { let y = p.getY(i); if (y < -0.2) y = -0.2 + (y + 0.2) * 0.25; const k = y < 0 ? 1.1 : 1.1 - 0.22 * y; p.setXYZ(i, p.getX(i) * k, (y + 0.275) * 1.02, p.getZ(i) * k); }
  g.computeVertexNormals(); return g;
}
/** a vault's wall: a slab of plates, a round door in it, a lit rail on top */
function wallGeo() {
  const parts = [], add = (g, col, glow = 0) => { const q = g.index ? g.toNonIndexed() : g; q.computeVertexNormals(); parts.push([q, col, glow]); }, box = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return g; };
  add(box(4.3, W_H, 0.5, 0, W_H / 2, 0), 0xb7bfd6); add(box(4.44, 0.26, 0.66, 0, 0.13, 0), 0x6c7596); add(box(4.44, 0.3, 0.66, 0, W_H - 0.02, 0), 0x6c7596); add(box(4.2, 0.13, 0.5, 0, W_H + 0.19, 0), 0xffb52e, 1);
  for (const s of [-1, 1]) { add(box(0.34, W_H, 0.7, 2.04 * s, W_H / 2, 0), 0x6c7596); add(box(0.62, 0.95, 0.12, 1.5 * s, W_H / 2, 0.28), 0x9aa3bf); }
  const all = [parts.map(p => p[0]), parts], n = parts.reduce((m, p) => m + p[0].attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), K = new Float32Array(n); let o = 0;
  for (const [g, col, glow] of all[1]) { const q = c3(col); for (let i = 0; i < g.attributes.position.count; i++, o++) { P.set([g.attributes.position.getX(i), g.attributes.position.getY(i), g.attributes.position.getZ(i)], o * 3); N.set([g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i)], o * 3); C.set(q, o * 3); K[o] = glow; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  const h = hull(g, 0.06), m = h.attributes.position.count, P2 = new Float32Array((m + n) * 3), N2 = new Float32Array((m + n) * 3), C2 = new Float32Array((m + n) * 3), K2 = new Float32Array(m + n);
  P2.set(h.attributes.position.array, 0); K2.fill(2, 0, m); P2.set(P, m * 3); N2.set(N, m * 3); C2.set(C, m * 3); K2.set(K, m);
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(P2, 3)); r.setAttribute('normal', new THREE.BufferAttribute(N2, 3)); r.setAttribute('aCol', new THREE.BufferAttribute(C2, 3)); r.setAttribute('aK', new THREE.BufferAttribute(K2, 1));
  return r;
}

export function createFoes(S, fx, labels) {
  const group = new THREE.Group(), glow = new THREE.Group(), V3 = a => ({ value: new THREE.Vector3(...a) });
  // ---- the jelly
  const J = instanced(jellyGeo(), JELLY, { aP: 4, aS: 4 }), jv = /* glsl */`
    attribute vec4 aP, aS; ${BEND} uniform float uTime; varying vec3 vN; varying float vY, vW;
    void main() { vec3 p = position; float t = uTime * 5.5 + aP.w, q = 0.09 * sin(t); p.y *= 1.0 + q; p.xz *= 1.0 - q * 0.6; p.x += 0.1 * sin(t * 0.7 + 1.0) * p.y; vN = normalize(normalMatrix * normal); vY = position.y; vW = aS.y;
      p = p * aS.x; gl_Position = projectionMatrix * viewMatrix * vec4(p.x + aP.x, p.y + aP.y - drop(aP.z), p.z - aP.z, 1.0); }`;
  const jelly = still(new THREE.Mesh(J.geo, new THREE.ShaderMaterial({ uniforms: { uBend: S.uBend, uTime: S.uTime }, vertexShader: jv, fragmentShader: /* glsl */`precision highp float; varying vec3 vN; varying float vY, vW;
    void main() { vec3 n = normalize(vN); float l = dot(n, normalize(vec3(-0.5, 0.75, 0.45))), e = n.z;
      vec3 c = l > 0.45 ? vec3(0.36, 1.0, 0.32) : l > -0.05 ? vec3(0.13, 0.82, 0.25) : vec3(0.03, 0.5, 0.2);
      c = mix(c, vec3(0.0, 0.09, 0.05), step(0.972, max(dot(n, normalize(vec3(-0.36, 0.2, 1.0))), dot(n, normalize(vec3(0.36, 0.2, 1.0))))));   // (two big dark eyes)
      c = mix(c, vec3(0.93, 1.0, 0.8), step(0.93, dot(n, normalize(vec3(-0.42, 0.66, 0.62)))));                // (one hard highlight)
      c = mix(c, vec3(0.01, 0.17, 0.09), step(e, 0.3)); c *= vY < 0.1 ? 0.55 : 1.0;                             // (its own dark edge)
      gl_FragColor = vec4(mix(c, vec3(1.0), vW), 1.0); }` })));
  const jellyG = still(new THREE.Mesh(J.geo, new THREE.ShaderMaterial({ uniforms: { uBend: S.uBend, uTime: S.uTime }, vertexShader: jv, fragmentShader: 'precision highp float; varying vec3 vN; varying float vY, vW; void main() { gl_FragColor = vec4(vec3(0.05, 0.3, 0.06) * step(0.0, normalize(vN).y) + vW, 1.0); }' })));
  jelly.renderOrder = 4; group.add(jelly); glow.add(jellyG);
  // ---- the rogues: the army's mesh in magenta
  const rogue = createBots(RIVALS, S, { colours: MAGENTA, uGlowC: V3([1, 0.72, 0.95]), uRim: V3([1, 0.55, 0.9]), tilt: -0.55 });
  rogue.U.uRun.value = 1; group.add(rogue.shadow, rogue.body); glow.add(rogue.glow);
  const RS = packSlots(RIVALS), ROG = 110, rogR = halfWidth(ROG) / FP;
  // ---- the walls
  const Q = instanced(wallGeo(), WALLS, { aP: 4 }), wv = `attribute vec3 aCol; attribute float aK; attribute vec4 aP; ${BEND} varying vec3 vC, vQ; varying float vK, vL, vW, vH;
    void main() { vC = aCol; vK = aK; vW = aP.z; vH = aP.w; vQ = position; vL = normal.y > 0.5 ? 1.0 : normal.z > 0.5 ? 0.86 : 0.55; vec3 p = position; p.yz = vec2(p.y * 0.94 + p.z * 0.33, p.z * 0.94 - p.y * 0.33); gl_Position = projectionMatrix * viewMatrix * vec4(p.x + aP.x, p.y - drop(aP.y), p.z - aP.y, 1.0); }`;
  const walls = still(new THREE.Mesh(Q.geo, new THREE.ShaderMaterial({ uniforms: { uBend: S.uBend, uInk: S.uInk }, vertexShader: wv, fragmentShader: /* glsl */`precision highp float; uniform vec3 uInk; varying vec3 vC, vQ; varying float vK, vL, vW, vH;
    float h1(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
    void main() { if (vK > 1.5) { gl_FragColor = vec4(uInk, 1.0); return; }
      vec3 c = vK > 0.5 ? mix(vC, vec3(1.0), 0.35) : vC * vL; vec2 p = vQ.xy;
      if (vK < 0.5) { c = mix(c, vec3(1.0, 0.71, 0.18) * vL, step(abs(p.y - 0.13), 0.09) * step(0.5, fract((p.x + p.y) * 1.6)));   // (the foot's stripes)
        // THE CRACKS open as it takes hits: jagged dark lines from the middle outward
        float a = atan(p.y - 0.85, p.x * 0.6), r = length(vec2(p.x * 0.6, p.y - 0.85)), k = floor(a * 2.4), j = abs(fract(a * 2.4) - 0.5 + 0.22 * sin(r * 13.0 + k * 2.0)); c = mix(c, uInk, step(j, 0.09) * step(r, (1.0 - vH) * 1.7 * (0.5 + h1(vec2(k, 3.0)))) * 0.9); }
      gl_FragColor = vec4(mix(c, vec3(1.0), vW), 1.0); }` })));
  const wallsG = still(new THREE.Mesh(Q.geo, new THREE.ShaderMaterial({ uniforms: { uBend: S.uBend }, vertexShader: wv, fragmentShader: 'precision highp float; varying vec3 vC, vQ; varying float vK, vL, vW, vH; void main() { gl_FragColor = vec4(vC * step(0.5, vK) * step(vK, 1.5) * 0.7 + vW * 0.5, 1.0); }' })));
  walls.renderOrder = 4; group.add(walls); glow.add(wallsG);
  // ---- the beam (two saucers at most), the dome
  const bg = new THREE.CylinderGeometry(0.36, 1, 1, 28, 1, true); bg.translate(0, 0.5, 0);
  const BE = instanced(bg, 2, { aP: 4, aS: 4 }), beam = k => still(new THREE.Mesh(BE.geo, new THREE.ShaderMaterial({ uniforms: { uTime: S.uTime, uK: { value: k }, uC: V3(FOE.green), uNight: S.uNight }, ...ADDITIVE, side: THREE.DoubleSide,
    vertexShader: 'attribute vec4 aP, aS; varying float vY, vA; varying vec3 vN; void main() { vY = position.y; vA = aS.w; float r = aS.x; vec3 p = vec3(position.x * r + mix(aP.z, aP.x, position.y), position.y * aS.y, position.z * r - mix(aP.w, aP.y, position.y)); vN = normalize(normalMatrix * vec3(normal.x, 0.0, normal.z)); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }',
    fragmentShader: 'precision highp float; uniform float uTime, uK, uNight; uniform vec3 uC; varying float vY, vA; varying vec3 vN; void main() { float b = step(0.5, fract(vY * 5.0 - uTime * 2.6)), e = 1.0 - abs(vN.z); float a = (0.24 + 0.2 * b + 0.5 * e * e) * vA; vec3 c = mix(uC, vec3(1.0), 0.35 * b + 0.3 * e); gl_FragColor = vec4(c * a * uK, a * mix(0.95, 0.5, uNight)); }' })));
  const beamM = beam(1), beamG = beam(0.8); beamM.renderOrder = 7; beamG.renderOrder = 7; group.add(beamM); glow.add(beamG);
  const dU = { uTime: S.uTime, uAt: { value: new THREE.Vector4() }, uA: { value: 0 }, uNight: S.uNight }, dome = still(new THREE.Mesh(new THREE.SphereGeometry(1, 36, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.ShaderMaterial({ uniforms: dU, ...ADDITIVE,
    vertexShader: 'uniform vec4 uAt; varying vec3 vN, vP; void main() { vP = position; vec3 p = position * vec3(uAt.z, uAt.z * 0.62, uAt.w); vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * viewMatrix * vec4(p.x + uAt.x, p.y, p.z - uAt.y, 1.0); }',
    fragmentShader: 'precision highp float; uniform float uTime, uA, uNight; varying vec3 vN, vP; void main() { float e = 1.0 - abs(normalize(vN).z), h = step(0.86, max(fract(vP.x * 4.0 + vP.z * 2.3), fract(vP.z * 4.6))), s = smoothstep(0.1, 0.0, abs(fract(vP.y - uTime * 0.6) - 0.5)); float a = (0.07 + 0.85 * pow(e, 2.6) + 0.13 * h + 0.16 * s) * uA; gl_FragColor = vec4(mix(vec3(0.25, 0.85, 1.0), vec3(1.0), e * 0.6) * a, a * mix(0.9, 0.4, uNight)); }' })));
  dome.renderOrder = 9; dome.visible = false; group.add(dome);
  // ---- the models: they arrive when they arrive (a thing without its model still has its number + its ring)
  const M = {}, gone = { v: false };
  const ready = Promise.all([['saucer', SNATCHER, 2, [1, 0.6, 0.95]], ['stomper', TRIPOD, 2, [0.9, 0.6, 1]], ['supply-pod', POD, 4, [0.7, 0.95, 1]]].map(async ([f, k, n, rim]) => {
    const L = await loadModel(f, S, n, { rim, outline: k === POD ? 0.045 : k === TRIPOD ? 0.085 : 0.06 }); if (!L) return; if (gone.v) { L.dispose(); return; }
    M[k] = L; for (const o of L) { group.add(o.group); glow.add(o.glow); }
  }));

  // ---- a thing's own picture: its smoothed place, the light of a hit, how many of its bodies stood at the start
  const seen = new Map();
  let jn = 0, rn = 0, wn = 0, bn = 0, tick = 0;
  const vis = T => {
    let v = seen.get(T.id); if (!v) { v = { x: T.x / FP, f: 0, hp: T.hp, hit: 0, n0: 0, alive: 0, spots: null, r: 0, on: 0, t: 0, see: 0, now: 0 }; seen.set(T.id, v); }
    v.on = tick; return v;
  };
  /** a jelly crowd's places: spread over its patch, the nearest to the army LAST (the first to go) */
  function spots(T) {
    const w = T.w / FP, d = BLOB_D / FP, n = Math.min(hpOf(T), Math.max(6, Math.min(64, Math.round(w * d * 4 / 0.2)))), L = [], wall = w > 3;
    for (let i = 0; i < n; i++) { let a = (0.5 + i * 0.7548777) % 1 * 2 - 1, b = (0.5 + i * 0.5698403) % 1 * 2 - 1; if (!wall) { const r = Math.sqrt((i + 0.5) / n), g = i * 2.39996; a = Math.cos(g) * r; b = Math.sin(g) * r; } L.push([a * (w - 0.2), b * (d + 0.1), 0.86 + (i * 0.618 % 1) * 0.36]); }
    return L.sort((p, q) => q[1] - p[1]);
  }
  const numCap = f => Math.max(19, Math.min(33, 36 - f * 0.55));
  const at = new Float32Array(2), gs = new Float32Array(16), us = new Float32Array(24); let gn = 0, un = 0;
  /** TWO NUMBERS NEVER STACK, and the gate's wins: a thing's own number fades while it would lie on a pair's sign → how much of it shows */
  function see(v, y, cap, dt) {
    let cov = 0; for (let i = 0; i < gn; i++) if (y > gs[i * 2] - cap * 0.5 && y < gs[i * 2 + 1] + cap * 0.3) cov = 1;
    if (v.now !== tick) { v.now = tick; v.see += ((cov ? 0 : 1) - v.see) * Math.min(1, dt * 14); } return v.see;
  }
  /** ONE FRAME: the run, `y` = the army's distance, `a` = the part of a tick gone by, `place(x, y, f, out)` → css px, `army` = { x, half (units), kin }, `strays` ← the idle bots */
  function frame(run, y, dt, time, a, place, army, strays, left = 1) {
    tick++; jn = rn = wn = bn = 0; let sN = 0;
    for (const k of [SNATCHER, TRIPOD, POD]) if (M[k]) for (const o of M[k]) o.used = false;
    const model = k => { if (M[k]) for (const o of M[k]) if (!o.used) { o.used = true; return o; } return null; };
    gn = un = 0; for (const r of run.rows) { const f = r.y / FP - y; if (!r.l || f < 0 || f > 46 || gn > 7) continue; place(0, GATE_H, f, at); gs[gn * 2] = at[1]; place(0, 0, f, at); gs[gn * 2 + 1] = at[1]; gn++; }   // (the gates' signs on the screen)
    for (const T of run.things) {
      let f = T.y / FP - y; if (f > 46 || f < -9) continue;
      const v = vis(T), hp = hpOf(T), fresh = v.on === tick && !v.t; v.t += dt;
      if (T.hp < v.hp) { v.hit = 1; v.hp = T.hp; } else v.hit = Math.max(0, v.hit - dt * 7);
      v.x = fresh ? T.x / FP : v.x + (T.x / FP - v.x) * Math.min(1, dt * 16);
      let come = Math.min(1, (44 - f) / 5) * left; if (left <= 0) continue; const cap = numCap(Math.max(0, f)), white = v.hit > 0 ? 0.18 + 0.22 * (0.5 + 0.5 * Math.sin(time * 60)) * v.hit : 0;
      let al = Math.min(1, come * 1.4) * left, ly = T.k === BLOB ? 1.35 : 0.95, lf = f, lx = v.x, tag = hp > 0 && T.st < 9;
      if (T.k === BLOB) {
        if (!v.spots) { v.spots = spots(T); v.n0 = Math.max(1, hp); v.alive = v.spots.length; }
        const live = Math.max(hp > 0 ? 1 : 0, Math.ceil(v.spots.length * Math.min(1, hp / v.n0)));
        for (; v.alive > live; v.alive--) { const s = v.spots[v.alive - 1]; fx.sparks(4, v.x + s[0], 0.4, f + s[1], 3, FOE.green, { up: 3.4, life: 0.4 }); }
        const k0 = (T.w > 3000 ? 0.92 : 0.8) * Math.min(1.1, 0.55 + 6 / v.spots.length) * 1.02;
        for (let i = 0; i < live && jn < JELLY; i++, jn++) { const s = v.spots[i], o = jn * 4; J.a.aP.array.set([v.x + s[0], 0, f + s[1], i * 2.1], o); J.a.aS.array.set([k0 * s[2] * come, white * 0.4, 0, 0], o); }
      } else if (T.k === ROGUES) {
        const n = Math.min(ROG, hp), big = hp > ROG ? halfWidth(hp) / FP / rogR : 1 + 0.3 * (1 - Math.sqrt(hp / ROG)); v.r += (big - v.r) * (fresh ? 1 : Math.min(1, dt * 5));
        if (!v.alive) v.alive = n; for (let k = 0; v.alive > n; v.alive--, k++) if (k < 5) fx.sparks(3, v.x + RS[v.alive * 2] * v.r, 0.5, f - 0.6, 3.4, FOE.magenta, { up: 3.6, life: 0.4 });
        v.alive = n;
        for (let i = 0; i < n && rn < RIVALS; i++, rn++) { const o = rn * 4; rogue.P[o] = v.x + RS[i * 2] * v.r; rogue.P[o + 1] = 0; rogue.P[o + 2] = f + RS[i * 2 + 1] * v.r; rogue.P[o + 3] = i * 1.7; rogue.F[o] = 0; rogue.F[o + 1] = BOT_K * v.r * (0.94 + (i * 0.618 % 1) * 0.12) * come; rogue.F[o + 2] = white; rogue.F[o + 3] = 0; }
        ly = 1.05;
      } else if (T.k === SNATCHER) {
        const o = model(SNATCHER), hover = T.st > 0 && T.st < 9, sf = Math.max(SN.f / FP, f) - SAUCER.back, sy = SAUCER.y + (hover ? 0 : Math.min(5, Math.max(0, f - SN.f / FP) * 0.35)) + Math.sin(time * 2.3) * 0.1;
        if (o) { o.show(true); o.place(v.x, sy - 0.55, sf, time * 0.9, SAUCER.size * come, Math.max(-0.35, Math.min(0.35, (T.x / FP - v.x) * -0.5)), 0.12); o.white(white * 0.5); }
        const ax = T.ax / FP, r = SN.beam / FP;
        if (T.st === 2) fx.zone(ax, 0.3, r, T.tm / SN.warn, FOE.green, 0.75 + 0.25 * Math.sin(time * 22));
        if (T.st === 3) { fx.zone(ax, 0.3, r, 0.99, FOE.green, 0.8); if (bn < 2) { const q = bn * 4, on = Math.min(1, T.tm / 6, (SN.on - T.tm) / 6); BE.a.aP.array.set([v.x, sf, ax, 0.3], q); BE.a.aS.array.set([r, sy - 0.3, 0, on], q); bn++; } }
        lf = sf; ly = sy + 1.0;
        if (T.got && tag) { place(lx, ly, lf, at); labels.num(T.got, at[0], at[1] - cap * 2.1, cap * 0.62, INK[SNATCHER], al * see(v, at[1] - cap, cap * 1.6, dt), 10, FOE.green); }
      } else if (T.k === TRIPOD) {
        const o = model(TRIPOD); let tf = Math.max(TR.f / FP, f) - WALKER.back, ty = 0, tx = v.x, sq = 0;
        const ax = T.ax / FP, near = T.st === 2 ? Math.max(0, (T.tm + a - (TR.warn - 16)) / 16) : T.st === 3 ? Math.max(0, 1 - Math.max(0, T.tm + a - 4) / (TR.land - 4)) : 0;
        // (the blow: it leaps onto the ring + back)
        if (near > 0) { const e = T.st === 2 ? near * near : near; tf += (0.9 - tf) * e; tx += (ax - tx) * e; ty = Math.sin(Math.min(1, near) * Math.PI) * 2.2; sq = T.st === 3 && T.tm < 5 ? 0.14 : 0; }
        else ty = Math.abs(Math.sin(time * 5)) * 0.14;
        if (T.st === 2) fx.zone(ax, 0, TR.ring / FP, T.tm / TR.warn, FOE.purple, 0.8 + 0.2 * Math.sin(time * 24));
        if (o) { o.show(true); o.place(tx, ty, tf, Math.sin(time * 2.5) * 0.12, WALKER.size * come * (1 - sq), near > 0 ? 0 : Math.sin(time * 5) * 0.07); o.white(white * 0.5); }
        lx = tx; ly = ty + 3.9; lf = tf;
      } else if (T.k === WALL) {
        if (wn < WALLS) { if (!v.n0) v.n0 = Math.max(1, T.hp); Q.a.aP.array.set([T.x / FP, f, white * 0.8, T.hp / v.n0], wn * 4); wn++; }
        ly = 0.95; lx = T.x / FP;
      } else if (T.k === POD) {
        if (!T.st) { const o = model(POD); if (f < -0.2) { const left = Math.max(0, 1 + (f + 0.2) / 0.7); come = Math.min(come, left); al *= left; }   // (one that was not opened in time is swept away)
          if (o) { o.show(true); o.place(v.x, 0.05 + Math.abs(Math.sin(time * 3)) * 0.06, f, 0.25 + Math.sin(time * 1.1) * 0.12, POD_S * come, 0, 0); o.white(white * 0.5); }
          place(lx, 2.45, f, at); labels.icon(T.v, at[0], at[1] - cap * 0.75, cap * 1.7, BLUE, al * see(v, at[1] - cap * 0.75, cap * 1.7, dt)); ly = 0.8;
        } else {
          // (what came out of it: the icon, turning up + down over a ring on the causeway, waiting to be touched)
          tag = false; fx.zone(v.x, f, 0.85, 0.01, [0.3, 0.92, 1], 0.9); place(v.x, 1.05 + Math.sin(time * 4) * 0.14, f, at); labels.icon(T.v, at[0], at[1], 52, BLUE, 1);
        }
      } else if (T.k === STRAY) {
        const G = strays[sN] || (strays[sN] = {}); sN++; G.x = v.x; G.f = f; G.n = Math.min(12, T.v); G.t = time; G.id = T.id % 7; G.s = Math.max(1.05, army.kin * 0.95) * come;
        tag = false; place(v.x, 1.5, f, at); labels.num(T.v, at[0], at[1] - 4, cap * 0.8, BLUE, al * see(v, at[1] - 4, cap, dt), 10);
      }
      if (tag) {
        // (the number stands over its enemy's head)
        const lift = T.k === WALL || T.k === POD ? 0 : cap * 0.5; place(lx, ly, lf, at); at[1] -= lift;
        for (let i = 0; i < un; i++) if (Math.abs(us[i * 2] - at[0]) < cap * 1.7 && Math.abs(us[i * 2 + 1] - at[1]) < cap) at[1] = us[i * 2 + 1] - cap * 1.08;   // (two enemies side by side: one number over the other)
        if (un < 12) { us[un * 2] = at[0]; us[un * 2 + 1] = at[1]; un++; }
        labels.num(hp, at[0], at[1], cap * (T.k === WALL ? 1.15 : 1) * (1 + 0.1 * v.hit), INK[T.k], al * see(v, at[1], cap, dt));
      }
    }
    strays.length = sN;
    for (const k of [SNATCHER, TRIPOD, POD]) if (M[k]) for (const o of M[k]) if (!o.used) o.show(false);
    if (tick % 60 === 0) for (const [id, v] of seen) if (v.on < tick - 30) seen.delete(id);
    J.geo.instanceCount = jn; jelly.visible = jellyG.visible = jn > 0; if (jn) { upload(J.a.aP, jn * 4); upload(J.a.aS, jn * 4); }
    rogue.done(rn);
    Q.geo.instanceCount = wn; walls.visible = wallsG.visible = wn > 0; if (wn) upload(Q.a.aP, wn * 4);
    BE.geo.instanceCount = bn; beamM.visible = beamG.visible = bn > 0; if (bn) { upload(BE.a.aP, bn * 4); upload(BE.a.aS, bn * 4); }
  }
  return {
    group, glow, ready, frame, INK, clear() { seen.clear(); },
    /** the shield's dome over the army (its middle, how wide + how long), `k` 0 … 1 */
    shield(k, x, f, w, l) { dome.visible = k > 0.01; if (k > 0.01) { dU.uAt.value.set(x, f, w, l); dU.uA.value = k; } },
    /** where a thing is on the screen's world: [x, y, f] (the arc + the rockets go there) */
    spot(T, y, out) { const v = seen.get(T.id), f = T.y / FP - y; out[0] = v ? v.x : T.x / FP; out[1] = T.k === SNATCHER ? SAUCER.y : T.k === TRIPOD ? 1.9 : 0.6; out[2] = T.k === SNATCHER ? f - SAUCER.back : T.k === TRIPOD ? f - WALKER.back : f; return out; },
    tris: () => ({ jelly: J.geo.index ? J.geo.index.count / 3 : 0, models: Object.fromEntries(Object.entries(M).map(([k, L]) => [k, L.tris])) }),
    dispose() { gone.v = true; for (const L of Object.values(M)) L.dispose(); for (const g of [J.geo, Q.geo, BE.geo, dome.geometry]) g.dispose(); },
  };
}
