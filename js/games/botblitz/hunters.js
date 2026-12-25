// BOT BLITZ — THE HUNTERS, the pictures (docs/botblitz.md "THE UFO" · "THE BRUTE"): the black villain ship with his missiles, his eye + his tank, and the orange bruiser with his lane.
// Both are models in parts (model.js#loadUnits), posed here every frame out of the run's own numbers. DECORATION: it reads the run, it never writes it.
import * as THREE from 'three';
import { BEND, ADDITIVE, still, hull } from './glsl.js';
import { loadUnits } from './model.js';
import { createBots } from './botmesh.js';
import { FOE } from './look.js';
import { HOP, LAND, RUSH } from './ears.js';
import { FP, UF, BR, BD } from './tuning.js';

/** he hovers at this height of the PAGE, this wide, this far up the road · he hangs here once he came down · the brute's size far + near */
export const HOVERS = Object.freeze({ y: 124, w: 92, f: 17 }), LOW = Object.freeze({ f: 5.3, y: 3.0, size: 1.32 }), BRUTE_S = Object.freeze({ far: 1.16, near: 1.0 });
const UFO_PARTS = ['body', 'eye', 'launcher_L', 'launcher_R', 'tank', 'glass'], BRUTE_PARTS = ['body', 'eyes', 'arm_L', 'arm_R', 'leg_L', 'leg_R', 'plate_L', 'plate_R', 'door'], DOOR = Object.freeze({ s: 1.16, x: 0.8, y: 1.3, z: 1.28, mid: 0.75 });   // (THE DOOR, P3E: a bit bigger than it was made, its middle that far to the side · up · before him; its own middle over its pivot)
const smooth = t => { const u = t < 0 ? 0 : t > 1 ? 1 : t; return u * u * (3 - 2 * u); }, clamp = (v, k) => (v > k ? k : v < -k ? -k : v), PALE = [0.66, 1, 0.7], CHAR = [0.13, 0.14, 0.17], DUST = [0.8, 0.72, 0.62];

/** posing: a part = its parent's matrix × its pivot × its own turn */
function poser() {
  const e = new THREE.Euler(), a = new THREE.Matrix4();
  return (out, on, p, rx = 0, ry = 0, rz = 0, dx = 0, dy = 0, dz = 0) => { e.set(rx, ry, rz); a.makeRotationFromEuler(e); a.setPosition(p[0] + dx, p[1] + dy, p[2] + dz); return out.multiplyMatrices(on, a); };
}

// ================================================================ THE UFO
export function createUfo(S, fx) {
  const group = new THREE.Group(), glow = new THREE.Group(), put = poser(), I = new THREE.Matrix4(), hit = [0, 0], up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();
  let U = null, gone = false, tick = 0, last = null;
  const ready = loadUnits('ufo', S, UFO_PARTS, 1, { rim: [0.3, 1, 0.42], outline: 0.115, edge: [0.24, 1, 0.34], neon: 0.7, shine: 0.55, glass: 5 }).then(L => { if (!L) return; if (gone) { L.dispose(); return; } U = L; group.add(L[0].group); glow.add(L[0].glow); });
  // (what he stole: little blue bots of the army's own shape, behind the glass)
  const caged = createBots(6, S); caged.U.uRun.value = 1; group.add(caged.body); glow.add(caged.glow);
  // ---- THE MISSILE: a fat dark dart, green nose + fins, a green-white flame
  const G = missileGeo(), mv = 'attribute vec3 color; varying vec3 vC, vN; void main() { vC = color; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  const shell = new THREE.Mesh(G, new THREE.ShaderMaterial({ vertexShader: mv, fragmentShader: 'precision highp float; varying vec3 vC, vN; void main() { float l = dot(normalize(vN), normalize(vec3(-0.4, 0.8, 0.45))), g = step(0.6, vC.g); gl_FragColor = vec4(vC * mix(l > 0.4 ? 1.25 : l > -0.1 ? 0.85 : 0.5, 1.0, g), 1.0); }' }));
  const edge = new THREE.Mesh(hull(G, 0.07), new THREE.ShaderMaterial({ vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'void main() { gl_FragColor = vec4(0.75, 1.0, 0.78, 1.0); }' }));
  const hot = new THREE.Mesh(G, new THREE.ShaderMaterial({ vertexShader: mv, fragmentShader: 'precision highp float; varying vec3 vC, vN; void main() { gl_FragColor = vec4(vC * step(0.6, vC.g) * 0.8, 1.0); }' }));
  const dart = new THREE.Group(), dartG = new THREE.Group(); for (const m of [shell, edge, hot]) { m.frustumCulled = false; m.renderOrder = 6; } dart.add(edge, shell); dartG.add(hot); group.add(dart); glow.add(dartG); dart.visible = dartG.visible = false;
  let trail = 0, puffT = 0;

  /** the ship's own matrices; `kick` = the launchers' recoil, `look` = where his eye goes, `got` = what is in his tank */
  function pose(x, y, f, size, roll, pitch, yaw, v, look, got, time, white) {
    const u = U[0], M = u.M, p = u.pivot, d = f > 0 ? f * f * S.uBend.value : 0;
    put(M[0], I, p[0]); put(M[1], I, p[1], look[1], look[0], 0, look[0] * 0.05, 0, 0.03); put(M[2], I, p[2], 0.06 * Math.sin(time * 3), 0, 0, 0, 0.12 * v.k0, -0.34 * v.k0); put(M[3], I, p[3], 0.06 * Math.sin(time * 3 + 1), 0, 0, 0, 0.12 * v.k1, -0.34 * v.k1); put(M[4], I, p[4]); put(M[5], I, p[5]);
    for (const o of [u.group, u.glow]) { o.position.set(x, y - d, -f); o.rotation.set(pitch, yaw, roll); o.scale.setScalar(size); }
    u.show(true); u.white(white); v.lit += ((got > 0 ? 1 : 0) - v.lit) * 0.16; u.lit(v.lit * (0.85 + 0.15 * Math.sin(time * 9)));
    // (his prisoners: one more a few stolen, they hop behind the glass)
    const n = got > 0 ? Math.min(6, 1 + Math.floor(got / 5)) : 0, cr = Math.cos(roll), sr = Math.sin(roll);
    for (let i = 0; i < n; i++) { const o = i * 4, bx = ((i % 3) - 1) * 0.27 * size, by = (-1.02 + (i > 2 ? 0.3 : 0) + 0.07 * Math.abs(Math.sin(time * 7 + i * 1.9))) * size; caged.P[o] = x + cr * bx - sr * by; caged.P[o + 1] = y + sr * bx + cr * by; caged.P[o + 2] = f - (i > 2 ? -0.08 : 0.1) * size; caged.P[o + 3] = i * 1.7; caged.F[o] = 0.3 * Math.sin(time * 4 + i); caged.F[o + 1] = 0.36 * size; caged.F[o + 2] = 0; caged.F[o + 3] = 0; }
    caged.done(n);
  }
  /** the height (units) at which a thing `f` ahead stands at `y` px of the page, + its px a unit there */
  function atPage(px, f, place, out) { place(0, 0, f, hit); let y0 = 0, a = hit[1]; place(0, 4, f, hit); let y1 = 4, b = hit[1]; for (let i = 0; i < 2; i++) { const y = y1 + (px - b) * (y1 - y0) / (b - a || 1); y0 = y1; a = b; y1 = y; place(0, y, f, hit); b = hit[1]; } const h = hit[0]; place(1, y1, f, hit); out[0] = y1; out[1] = Math.max(4, hit[0] - h); return out; }
  const A = [0, 0], look = [0, 0], at = { x: 0, y: 0, f: 0 };

  return {
    group, glow, ready, begin() { tick++; },
    /** ONE FRAME of him: `T` his numbers, `v` his picture's own memory, `a` the part of a tick, `lit` = a pair stands lit ahead → { x, y, f } where he is drawn */
    frame(T, v, a, dt, time, place, army, lit, white, left) {
      if (v.k0 == null) { v.k0 = v.k1 = v.lit = 0; v.roll = 0; v.px = T.x / FP; v.yw = 0; v.far = 1; v.fly = 0; } last = tick;
      const f0 = T.y / FP - army.y; atPage(HOVERS.y, HOVERS.f, place, A); const hs = HOVERS.w / (3.234 * A[1]), hy = A[0] + 0.12 * Math.sin(time * 1.9), tm = T.tm + a;
      let x = v.x, y = hy, f = HOVERS.f, s = hs, pitch = -0.2, bank = 0;
      if (T.st === 0) { v.far = Math.max(0, Math.min(1, (f0 - UF.hi / FP) / 9)); const e = v.far * v.far; atPage(HOVERS.y - 260 * e, HOVERS.f, place, A); y = A[0]; x += Math.sin(v.far * 5) * 2.2; bank = Math.cos(v.far * 5) * 0.5 * v.far; pitch = 0.25 * v.far - 0.2; }
      else if (T.st === 2) { const u = Math.min(1, tm / UF.down), e = smooth(u), side = v.x > 0 ? -1 : 1, w = Math.sin(u * Math.PI); f += (LOW.f - f) * e; y += (LOW.y - y) * smooth(u * 1.18) - 0.55 * w * u; s += (LOW.size - s) * e; x += side * 1.7 * w; bank = side * 0.75 * Math.cos(u * Math.PI) * (1 - u * u) + 0; pitch = -0.2 + 0.62 * w; }
      else if (T.st === 3) { const on = Math.min(1, tm / 10); f = LOW.f + 0.12 * Math.sin(time * 1.7); y = LOW.y + 0.14 * Math.sin(time * 2.6) - 0.12 * Math.sin(on * Math.PI); s = LOW.size; pitch = -0.24; }
      else if (T.st === 9) { const u = tm / 48, e = u * u, side = v.x > 0 ? 1 : -1; f = LOW.f + 17 * e; y = LOW.y - 0.35 * Math.sin(Math.min(1, u * 2.5) * Math.PI) + 11 * e; x += side * 4.5 * e; s = LOW.size; bank = -side * Math.min(0.8, u * 1.6); pitch = -0.2 - 0.5 * Math.min(1, u * 2); }
      // (he banks INTO his way: as hard as he goes across)
      const vx = dt > 0 ? (x - v.px) / dt : 0; v.px = x; v.roll += (clamp(vx * -0.13, 0.6) + bank - v.roll) * Math.min(1, dt * 9); v.yw += (clamp(vx * 0.1, 0.5) - v.yw) * Math.min(1, dt * 7); v.k0 = Math.max(0, v.k0 - dt * 4); v.k1 = Math.max(0, v.k1 - dt * 4);
      look[0] = clamp((army.x - x) * 0.16, 0.5); look[1] = 0.22; at.x = x; at.y = y; at.f = f; at.s = s;
      if (U) pose(x, y, f, s * left, v.roll, pitch, v.yw, v, look, T.got, time, white);
      // ---- the ring + the missile
      if (T.st === 1) {
        if (!T.tm) { if (lit && T.turn < UF.shots) { v.ring = Math.min(1, (v.ring || 0) + dt * 5); fx.zone(army.x, 0, UF.blast / FP * (1.62 + 0.1 * Math.sin(time * 9)), 0.012, FOE.green, 0.62 * v.ring); } else v.ring = 0; }
        else {
          const snap = Math.max(0, 1 - tm / 7), u = Math.min(1, tm / UF.fall); fx.zone(T.ax / FP, 0, UF.blast / FP * (1 + 0.62 * snap * snap), u, FOE.green, 1);
          if (v.shot !== T.turn) { v.shot = T.turn; v.sd = T.turn & 1 ? 1 : -1; if (v.sd > 0) v.k0 = 1; else v.k1 = 1; v.sx = x + v.sd * 0.92 * s; v.sy = y - 0.31 * s; v.sf = f - 0.3; fx.flash(v.sx, v.sy, v.sf - 0.3, 3.4, PALE); }
          fly(v, u, T.ax / FP, dt); v.fly = tick;
        }
      }
      return at;
    },
    /** shot down: he spins down on to the road (`t` 0 … 1), smoking */
    fall(g, t, time) { if (!U || last === tick) return; g.v.k0 = g.v.k1 = 0; look[0] = 0; look[1] = 0.4; pose(g.x + g.dir * 0.9 * t, g.y * (1 - t * t) + 0.5, g.f, g.s, g.roll + g.dir * 2.6 * t * t, -0.2 + 0.7 * t, 0.8 * t, g.v, look, g.got, time, 0.22 * (1 - t)); last = tick; },
    end() { if (U && last !== tick) { U[0].show(false); caged.done(0); } if (trail !== tick) dart.visible = dartG.visible = false; },
    warm() { if (U) { U[0].show(true); U[0].lit(0.01); pose(0, 0, 6, 0.01, 0, 0, 0, { k0: 0, k1: 0, lit: 1 }, look, 30, 0, 0); } dart.visible = dartG.visible = true; dart.scale.setScalar(0.01); dartG.scale.setScalar(0.01); },
    cool() { if (U) U[0].show(false); caged.done(0); dart.visible = dartG.visible = false; dart.scale.setScalar(1); dartG.scale.setScalar(1); },
    tris: () => (U ? U.tris : 0), dispose() { gone = true; if (U) U.dispose(); G.dispose(); edge.geometry.dispose(); },
  };
  /** the missile on its way: out of the launcher, up over a small hump, then down into the ring; it leaves a green-white trail */
  function way(v, u, ax, out) { const e = Math.pow(u, 1.25); out[0] = v.sx + (ax - v.sx) * smooth(u * 1.05) + v.sd * 1.5 * Math.sin(Math.min(1, u * 1.5) * Math.PI) * (1 - u); out[1] = v.sy + (0.15 - v.sy) * e * e + 1.5 * Math.sin(u * Math.PI); out[2] = v.sf * (1 - e); return out; }
  function fly(v, u, ax, dt) {
    const p = way(v, u, ax, P0), q = way(v, Math.min(1, u + 0.02), ax, P1), B = S.uBend.value, d0 = p[2] > 0 ? p[2] * p[2] * B : 0, d1 = q[2] > 0 ? q[2] * q[2] * B : 0; if (u > 0.985) { q[0] = p[0]; q[1] = p[1] - 1; q[2] = p[2] - 0.2; }
    dir.set(q[0] - p[0], q[1] - d1 - p[1] + d0, p[2] - q[2]).normalize(); trail = tick; dart.visible = dartG.visible = true;
    for (const o of [dart, dartG]) { o.position.set(p[0], p[1] - d0, -p[2]); o.quaternion.setFromUnitVectors(up, dir); }
    puffT += dt; for (let k = 0; puffT > 0.012 && k < 3; k++) { puffT -= 0.012; fx.puffs(1, p[0] - dir.x * 0.9, p[1] - dir.y * 0.9, p[2] + dir.z * 0.9, 0.25, k & 1 ? [1, 1, 1] : PALE, { wide: 0.12, up: 0.2, life: 0.42, size: 0.62 }); }
  }
}
const P0 = [0, 0, 0], P1 = [0, 0, 0];
/** the dart, its nose up the y axis */
function missileGeo() {
  const add = (g, c, x = 0, y = 0, z = 0) => { g = g.index ? g.toNonIndexed() : g; g.translate(x, y, z); return { g, c }; }, D = [0.07, 0.08, 0.1], N = [0.22, 1, 0.32], W = [0.85, 1, 0.86];
  const fin = r => { const g = new THREE.BoxGeometry(0.62, 0.42, 0.06); g.translate(0.28, 0, 0); g.rotateY(r); return g; };
  const L = [add(new THREE.CylinderGeometry(0.27, 0.27, 0.95, 10), D), add(new THREE.CylinderGeometry(0.29, 0.29, 0.16, 10), N, 0, 0.22), add(new THREE.ConeGeometry(0.27, 0.5, 10), N, 0, 0.72), ...[0, 1, 2, 3].map(i => add(fin(i * Math.PI / 2 + 0.4), N, 0, -0.38)), add(new THREE.ConeGeometry(0.2, 0.85, 8).rotateX(Math.PI), W, 0, -0.9)];
  let n = 0; for (const l of L) n += l.g.attributes.position.count; const P = new Float32Array(n * 3), Q = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
  for (const l of L) { P.set(l.g.attributes.position.array, o * 3); Q.set(l.g.attributes.normal.array, o * 3); for (let i = 0; i < l.g.attributes.position.count; i++) C.set(l.c, (o + i) * 3); o += l.g.attributes.position.count; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Q, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return g;
}

// ================================================================ THE BRUTE
/** his frame, seen when the lightning goes through him: [part, how wide, how tall, across, up] off the part's own pivot */
const BONES = [[0, 0.2, 1.35, 0, 0.62], [0, 1.25, 0.13, 0, 1.12], [0, 1.1, 0.13, 0, 0.86], [0, 0.9, 0.13, 0, 0.6], [0, 0.75, 0.2, 0, 0.05], [0, 0.5, 0.42, 0, 1.5], ...[2, 3].flatMap(p => [[p, 0.17, 0.8, 0, -0.42], [p, 0.3, 0.17, 0, -0.9], [p, 0.12, 0.62, -0.11, -1.26], [p, 0.12, 0.62, 0.11, -1.26], [p, 0.46, 0.22, 0, -1.68]]), ...[4, 5].flatMap(p => [[p, 0.19, 0.42, 0, -0.2], [p, 0.28, 0.17, 0, -0.46], [p, 0.15, 0.36, 0, -0.7], [p, 0.46, 0.15, 0, -0.9]])];
export function createBrutes(S, fx) {
  const group = new THREE.Group(), glow = new THREE.Group(), put = poser(), root = new THREE.Matrix4(), hip = new THREE.Matrix4(), back = new THREE.Matrix4(), e = new THREE.Euler(), NONE = new THREE.Matrix4().makeScale(0, 0, 0);
  let U = null, gone = false, used = 0;
  const ready = loadUnits('brute', S, BRUTE_PARTS, 2, { rim: [1, 0.72, 0.4], outline: 0.07, shine: 0.35, bones: BONES }).then(L => { if (!L) return; if (gone) { L.dispose(); return; } U = L; for (const u of L) { group.add(u.group); glow.add(u.glow); } });
  // ---- THE LANE he will charge down: one solid orange strip on the road with thick dark edges, exactly as wide as he is; dark arrows point + race down it at you (it lies ON the road: what stands there stands on it)
  const lg = new THREE.PlaneGeometry(1, 1, 1, 28), lU = { uBend: S.uBend, uAt: { value: new THREE.Vector4() }, uT: S.uTime, uA: { value: 0 }, uG: { value: 0 } };
  const lane = still(new THREE.Mesh(lg, new THREE.ShaderMaterial({ uniforms: lU, ...ADDITIVE, side: THREE.DoubleSide, vertexShader: `${BEND} uniform vec4 uAt; varying vec2 vQ; varying float vF; void main() { vQ = vec2(position.x * 2.0, position.y + 0.5); float f = mix(uAt.y, uAt.z, vQ.y); vF = f; gl_Position = projectionMatrix * viewMatrix * vec4(uAt.x + position.x * uAt.w, 0.05 - drop(f), -f, 1.0); }`, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    fragmentShader: 'precision highp float; uniform float uT, uA; varying vec2 vQ; varying float vF; void main() { float q = abs(vQ.x), ch = step(0.62, fract((vF - q * 0.9) * 0.42 + uT * 2.6)); vec3 c = mix(vec3(1.0, 0.4, 0.03), vec3(0.42, 0.11, 0.0), ch); float ink = step(0.84, q); c = mix(c, vec3(0.1, 0.03, 0.0), ink); float a = mix(0.72, 0.95, max(ink, ch * 0.6)) * uA * smoothstep(0.0, 0.05, vQ.y); gl_FragColor = vec4(c * a, a); }' })));
  lane.renderOrder = 3.4; lane.visible = false; group.add(lane);
  let laneA = 0, laneOn = false;
  /** where the door is, this frame: { on, x, y, z, rx, ry, rz } in his own units */
  const D = { on: 0, x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, up: 0 };
  function door(T, a, time) {
    D.on = 0; D.up = 0; D.rx = D.ry = D.rz = 0; if (!T.dr) return; D.on = 1; const p = (T.tm + a) % BD.swap, up = T.st === 1 ? (T.tm < BD.swap - BD.lift ? 0 : p >= BD.swap - BD.lift ? smooth((p - BD.swap + BD.lift) / 7) : 1 - smooth(p / 8)) : 0; D.up = up;
    // (at his side in front of one half of him · over his head with both hands · in the charge right across him: nothing hurts him then)
    const run = T.st === 3 ? 1 : T.st === 2 ? smooth((T.tm + a - BR.roar + 10) / 10) : 0; D.x = T.dr * DOOR.x * (1 - up) * (1 - run); D.y = DOOR.y + 2.55 * up - 0.1 * run; D.z = DOOR.z - 0.75 * up + 0.25 * run; D.rx = -0.12 - 0.5 * up + 0.3 * run; D.rz = -T.dr * 0.05 + 0.03 * Math.sin(time * 9);
  }
  const dm = new THREE.Matrix4(), dq = new THREE.Matrix4();
  /** `w` = the body's own turn about his hips [x, y, z], arms [L x, L z, R x, R z], legs [L, R], lifted `up`, the whole man turned (rx, ry, rz) about his feet */
  function pose(u, x, y, f, size, w, arms, legs, up, rx, ry, rz, parts, white, zap, dr = 0) {
    const M = u.M, p = u.pivot, d = f > 0 ? f * f * S.uBend.value : 0; root.identity(); root.setPosition(0, up, 0);
    e.set(w[0], w[1], w[2]); back.makeTranslation(-p[0][0], -p[0][1], -p[0][2]); hip.makeRotationFromEuler(e); hip.setPosition(p[0][0], p[0][1] + up, p[0][2]); hip.multiply(back);
    put(M[0], hip, p[0]); put(M[1], hip, p[1]); put(M[2], hip, p[2], arms[0], 0, arms[1]); if (parts > 1) M[3].copy(NONE); else put(M[3], hip, p[3], arms[2], 0, arms[3]); put(M[4], root, p[4], legs[0]); put(M[5], root, p[5], legs[1]);
    if (parts > 0) { M[6].copy(NONE); M[7].copy(NONE); } else { put(M[6], hip, p[6], arms[0] * 0.35, 0, arms[1] * 0.4); put(M[7], hip, p[7], arms[2] * 0.35, 0, arms[3] * 0.4); }
    if (dr) { e.set(D.rx, D.ry, D.rz); dm.makeRotationFromEuler(e); dm.scale(sc3.set(DOOR.s, DOOR.s, DOOR.s)); dm.setPosition(D.x, D.y + up, D.z); dq.makeTranslation(0, -DOOR.mid, 0); M[8].multiplyMatrices(dm, dq); } else M[8].copy(NONE);
    for (const o of [u.group, u.glow]) { o.position.set(x, y - d, -f); o.rotation.set(rx, ry, rz); o.scale.setScalar(size); }
    u.show(true); u.white(white); u.bones(zap);
  }
  const sc3 = new THREE.Vector3(), W = [0, 0, 0], ARM = [0, 0, 0, 0], LEG = [0, 0], at = { x: 0, y: 0, f: 0, s: 1, foot: false }, set = (o, ...v) => { for (let i = 0; i < v.length; i++) o[i] = v[i]; };
  return {
    group, glow, ready, begin() { used = 0; laneOn = false; },
    /** ONE FRAME of one: → where he is drawn; `foot` = a foot came down in this frame */
    frame(T, v, a, dt, time, f, white, zap, left, beat) {
      const u = U && used < U.length ? U[used++] : null, tm = T.tm + a;
      if (v.tf == null) { v.tf = f; v.push = 0; v.hpS = T.hp; v.ph = 0; v.x1 = T.x / FP; }
      if (T.hp < v.hpS) { v.push = Math.min(1, v.push + (v.hpS - T.hp) / Math.max(6, T.m) * 7 + 0.12); v.hpS = T.hp; } v.push = Math.max(0, v.push - dt * 3.4);   // (every hit shoves him)
      const walks = T.st < 2, pace = T.st === 0 || T.st > 8 ? f : T.acc / FP; v.tf = T.st === 0 || T.st > 8 ? f : v.tf + (pace - v.tf) * Math.min(1, dt * (T.st === 3 ? 60 : 13)); v.x1 += (T.x / FP - v.x1) * Math.min(1, dt * 14);
      // (his feet keep the run's own time: the sound's steps are the same ones — ears.js)
      const was = Math.floor(v.ph); v.ph = walks ? (beat - LAND) / HOP + 0.5 + 1 / HOP : tm / RUSH + 0.5; at.foot = walks && Math.floor(v.ph) !== was;
      const w = (v.ph - 0.5) * Math.PI, sw = Math.cos(w), lift = Math.abs(Math.sin(w)), limp = T.r > 1 ? 1 : 0, near = Math.max(0, Math.min(1, (13 - v.tf) / 7)), size = (BRUTE_S.far + (BRUTE_S.near - BRUTE_S.far) * near) * left, pu = v.push;
      let x = v.x1, y = 0, F = v.tf, up = 0, rx = 0, ry = 0, rz = 0;
      if (walks) { // he stomps: the whole body drops on each foot + rolls over it; shoved, he is thrown back on his heels
        const land = Math.pow(1 - lift, 3); up = 0.2 * lift - 0.09 * land; set(W, 0.2 - 0.5 * pu, sw * 0.24, sw * 0.12 + limp * 0.14 * lift); set(ARM, -sw * 0.75 - 0.5 * pu, 0.12, sw * 0.75 - 0.5 * pu, -0.12); set(LEG, sw * 0.62, -sw * 0.62 * (1 - 0.5 * limp)); rz = sw * 0.035; F += 0.35 * pu;
      } else if (T.st === 2) { // THE ROAR: he rears up, both fists over his head, shaking — then leans in
        const q = Math.min(1, tm / 9), g = smooth((tm - 28) / 14), sh = Math.sin(time * 70) * 0.05 * (1 - g); up = 0.1 * q; set(W, -0.42 * q + 0.95 * g, sh, sh); set(ARM, -2.5 * q + 3.3 * g, 0.55 * q - 0.3 * g, -2.5 * q + 3.3 * g, -0.55 * q + 0.3 * g); set(LEG, -0.25 * q + 0.5 * g, 0.2 * q - 0.6 * g); F += 0.7 * g; laneOn = true;
      } else if (T.st === 3) { set(W, 0.62, sw * 0.1, 0); set(ARM, 0.9 + 0.3 * sw, 0.35, 0.9 - 0.3 * sw, -0.35); set(LEG, sw * 1.05, -sw * 1.05); up = 0.12 * lift; laneOn = true; v.dir = T.ax > 0 ? 1 : -1; v.over = true; }
      else if (T.st === 4) { // in the rail: thrown over it, his arms hang, his head swims
        const q = smooth(tm / 8), d = T.dir || 1, sway = Math.sin(time * 5) * 0.09, end = smooth((tm - BR.stun + 14) / 14); v.over = false; v.dir = d; set(W, 0.5 * q + sway - 0.3 * pu, d * 0.3 * q, 0); set(ARM, -0.7 * q + sway, 0.5 * q, -0.4 * q - sway, -0.5 * q); set(LEG, -0.9 * q, -0.5 * q); up = -0.34 * q; rz = -d * (0.3 * q + 0.35 * end); ry = -d * 0.35 * q; x -= d * 0.45 * q * (1 - end); v.dizzy = q * (1 - end);
      } else { // off the road: over the rail + down — or, when he ran right over you, on past you
        if (v.over) { set(W, 0.6, 0, 0); set(ARM, 0.9 + 0.3 * sw, 0.3, 0.9 - 0.3 * sw, -0.3); set(LEG, sw, -sw); F -= tm * 0.12; }
        else { const q = tm / 34, d = v.dir || (T.x > 0 ? 1 : -1); x += d * 4.4 * q; y = 1.3 * Math.sin(Math.min(1, q * 1.4) * Math.PI) - 13 * Math.max(0, q - 0.55) ** 2 * 2.4; rz = -d * (0.65 + 3.2 * q); set(W, 0.3, 0, 0); set(ARM, -1.9, 0.7, -1.9, -0.7); set(LEG, -0.8, 0.5); }
      }
      at.x = x; at.y = y; at.f = F; at.s = size; at.walks = walks; at.w0 = W[0]; at.u = u;
      // THE DOOR BRUTE (P3E): the arm on the door's side holds it, both hold it up; it is knocked out of his hand by the crash: it flies over the rail, turning. He keeps his arms
      door(T, a, time); if (T.dr) { v.door = 1; const h = 1 - D.up, L = T.dr > 0 ? 0 : 2; ARM[L] += (-1.25 - ARM[L]) * h; if (T.st === 3) { ARM[0] = ARM[2] = -1.3; ARM[1] = 0.15; ARM[3] = -0.15; } else for (const i of [0, 2]) ARM[i] += (-2.75 - ARM[i]) * D.up; W[1] *= 0.4; W[2] *= 0.5; at.open = -T.dr * h * (T.st === 3 ? 0 : 1); }
      else { at.open = 0; if (v.door && T.st === 4 && tm < 46) { const q = tm / 46, d = T.dir || 1; D.on = 1; D.x = -d * (0.4 + 5.4 * q); D.y = 1.4 + 5.2 * q - 7.5 * q * q; D.z = 1 + 1.2 * q; D.rx = 9 * q; D.rz = -d * 7 * q; D.ry = 2 * q; } }
      if (u) pose(u, x, y, F, size, W, ARM, LEG, up, rx, ry, rz, v.door ? Math.min(1, T.r) : T.r, white, zap, D.on);
      if (laneOn && T.st > 1 && T.st < 4) { const open = T.st === 2 ? smooth(tm / 9) : 1, far = Math.max(1, F - 0.4); lU.uAt.value.set(T.ax / FP, far + (-5 - far) * open, far, 2 * BR.w / FP); laneA = 1; }
      return at;
    },
    /** MEGA BOT's slam threw him (P3E, `t` 0 … 1): up + off the road, head over heels */
    toss(g, t) { const u = U && used < U.length ? U[used++] : null; if (!u) return; const d = g.x > 0 ? 1 : -1; set(W, 0.3, 0, 0); set(ARM, -2.2, 0.8, -1.6, -0.9); set(LEG, -0.9, 0.7); pose(u, g.x + d * 6.5 * t, 5.6 * t - 6.4 * t * t, g.f + 2.4 * t, g.s, W, ARM, LEG, 0, -4.2 * t, 0, -d * 3.4 * t, g.r, 0.25 * (1 - t), 0); },
    /** brought down (`t` 0 … 1): he drops to his knees, his chest + face still up to you, his arms hanging — and only then he bursts */
    fall(g, t, time) { const u = U && used < U.length ? U[used++] : null; if (!u) return; const q = smooth(t * 2.6), z = Math.sin(time * 60) * 0.05 * t; set(W, -0.34 * q + z, 0, z); set(ARM, -0.2 * q, 0.5 * q, -0.2 * q, -0.5 * q); set(LEG, 1.5 * q, 1.5 * q); pose(u, g.x, 0, g.f, g.s, W, ARM, LEG, -0.7 * q, 0, 0, 0, g.r, Math.max(0, t - 0.8) * 4, 0); },
    end(dt) { if (U) for (let i = used; i < U.length; i++) U[i].show(false); if (!laneOn) laneA = Math.max(0, laneA - dt * 6); lane.visible = laneA > 0.01; lU.uA.value = laneA; },
    warm() { if (U) for (const u of U) { set(W, 0, 0, 0); pose(u, 0, 0, 6, 0.01, W, ARM, LEG, 0, 0, 0, 0, 0, 0, 1); } lane.visible = true; lU.uA.value = 0.01; },
    cool() { if (U) for (const u of U) { u.bones(0); u.show(false); } lane.visible = false; laneA = 0; },
    tris: () => (U ? U.tris : 0), dispose() { gone = true; if (U) U.dispose(); lg.dispose(); lane.material.dispose(); },
  };
}
export { CHAR, DUST };
