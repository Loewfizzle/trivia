// BOT BLITZ — THE LEADER, the picture (docs/botblitz.md "THE LEADER"): the first bot is YOU. The hero's model in the shader's own colours: a WHITE head, one bold BLUE band, four white
// armour plates over a dark navy body, a thick outline, the gun he has in his right hand, a bright ring at his feet = the exact centre the rules judge. CRACKED: the plates are gone, the navy
// body stands in a thick near-white line with a small red core beating in its back. DECORATION: engine.js decides when he is hit; this only shows it.
// One geometry of twelve parts (the head in two, the body in three, four plates, three guns), a matrix each: whole they move as one, at the run's end they fly apart.
import * as THREE from 'three';
import { ADDITIVE, hull, still } from './glsl.js';
import { geoOf } from './model.js';
import { readGlb } from './mesh.js';
import { BOT_K } from './botmesh.js';
import { SAVE_C } from './look.js';
import { MINI } from './goldgun.js';

/** his size: this many times a drone's (the owner: 2.2 to 2.5) · the hole he stands in (units: across, along): no drone comes nearer */
export const LEAD_X = 2.35, LEAD_K = BOT_K * LEAD_X, HOLE = Object.freeze([0.88, 0.84]);
/** the mouth of his gun from his middle (units: across, up, ahead) once he runs away from you, by the gun */
export const HAND = Object.freeze([[0.74, 0.82, 1.0], [0.74, 0.82, 1.35], [0.8, 0.82, 1.35]].map(Object.freeze));
const TILT = 0.7, MID = 0.6, R = 0.411, PARTS = 12, PLATE0 = 5, GUN0 = 9;
/** his line: how thick (his own units) · in one of THE BOSS's lasers it is NAVY, whole or cracked, + so much thicker: his white shell never melts into the beam's white core (P4D) */
const EDGE = 0.036, BURN_X = 1.5, NAVY = Object.freeze([0.025, 0.05, 0.19]);
/** THE REPAIR: a plate starts every … s, its flight takes … */
const SNAP = 0.085, FLY = 0.17;
/** THE WRECK (P3F, the end card's picture): where each piece lies, from the middle of the heap (its own units): across, up, towards you, turned (x, y, z). His head lies there tipped over, cracked down the middle, the eye looks at you */
const WRECK = [[0.12, 0.49, 0.22, -0.35, 0.22, 0.55], [-0.28, 0.31, 0.38, -0.35, 0.22, 0.45], [0.02, 0.17, 0.72, 1.25, 0.2, 0.3], [0.86, 0.19, -0.05, 0.5, 0.8, 1.3], [-0.9, 0.18, 0.3, 0.3, -0.6, -1.2], [1.12, 0.1, 0.58, 1.5, 0.3, 0.4], [-1.2, 0.1, -0.25, 1.4, 0.9, -0.3], [0.62, 0.09, 0.95, -1.4, 0.2, 0.2], [-0.55, 0.1, 0.95, 1.6, -0.5, 0.1], [0.62, 0.13, 0.42, 0, 1.15, 1.45]];

/** the pieces as one: position · normal · aK (the part, what it is: 0 his body · 1 a plate · 2 the gun's steel · 3 its dark parts) · aE (a plate: how far from its edge) */
function build(glb) {
  const L = [], add = (g, part, kind) => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') q.deleteAttribute(k); L.push({ g: q, part, kind }); };
  add(glb, -1, 0);
  for (let i = 0; i < 4; i++) { const g = new THREE.SphereGeometry(0.447, 9, 6, i * Math.PI / 2 + 0.07, Math.PI / 2 - 0.14, 1.9, 0.86); g.rotateX(TILT); g.translate(0, MID, 0); add(g, PLATE0 + i, 1); }
  // THE GUNS, along +z (his front), on the side that is your right as he runs
  const X = -0.505, Y = 0.56, box = (w, h, d, y, z, k, n, x = 0) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(X + x, Y + y, z); add(g, GUN0 + n, k); }, rod = (r, d, y, z, k, n, x = 0, s = 10) => { const g = new THREE.CylinderGeometry(r, r, d, s); g.rotateX(Math.PI / 2); g.translate(X + x, Y + y, z); add(g, GUN0 + n, k); };
  box(0.15, 0.17, 0.34, 0.02, 0.2, 2, 0); rod(0.062, 0.3, 0.05, 0.5, 3, 0); box(0.11, 0.2, 0.12, -0.13, 0.12, 3, 0); box(0.05, 0.05, 0.12, 0.13, 0.26, 3, 0); box(0.2, 0.09, 0.12, 0, 0.14, 3, 0, 0.12);
  box(0.16, 0.19, 0.56, 0.02, 0.26, 2, 1); rod(0.056, 0.44, 0.05, 0.74, 3, 1); rod(0.085, 0.12, 0.05, 0.86, 2, 1); box(0.1, 0.24, 0.14, -0.17, 0.32, 3, 1); box(0.07, 0.09, 0.26, 0.15, 0.24, 3, 1); box(0.15, 0.14, 0.18, -0.01, -0.1, 3, 1); box(0.2, 0.09, 0.12, 0, 0.16, 3, 1, 0.12);
  for (const [t, ...q] of MINI) if (t === 'rod') rod(q[0], q[1], q[2], q[3], q[4], 2, q[5], q[6]); else box(q[0], q[1], q[2], q[3], q[4], q[5], 2, q[6]);   // (the minigun: the pieces the gold gun is painted from too)
  let n = 0; for (const p of L) n += p.g.attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), K = new Float32Array(n * 2), E = new Float32Array(n).fill(1), cut = Math.cos(TILT), sit = Math.sin(TILT); let o = 0;
  for (const { g, part, kind } of L) {
    const p = g.attributes.position, m = g.attributes.normal, u = g.attributes.uv; P.set(p.array.subarray(0, p.count * 3), o * 3); N.set(m.array.subarray(0, p.count * 3), o * 3);
    for (let i = 0; i < p.count; i += 3) {
      let q = part; if (q < 0) { const x = p.getX(i) + p.getX(i + 1) + p.getX(i + 2), y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3 - MID, z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3; q = y * cut + z * sit > -0.1 ? (x > 0 ? 0 : 1) : z > 0.1 ? 2 : x > 0 ? 3 : 4; }
      for (let e = 0; e < 3; e++) { K[(o + i + e) * 2] = q; K[(o + i + e) * 2 + 1] = kind; if (kind === 1) E[o + i + e] = Math.min(u.getX(i + e), 1 - u.getX(i + e), u.getY(i + e), 1 - u.getY(i + e)); }
    }
    o += p.count;
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N, 3)); geo.setAttribute('aK', new THREE.BufferAttribute(K, 2)); geo.setAttribute('aE', new THREE.BufferAttribute(E, 1));
  // (the thick line round him: every closed piece but the plates, which draw their own edge)
  const line = hull(geo, EDGE), ln = line.attributes.position, more = hull(geo, EDGE * BURN_X).attributes.position; line.setAttribute('aK', geo.attributes.aK); for (let i = 0; i < n; i++) { more.setXYZ(i, more.getX(i) - ln.getX(i), more.getY(i) - ln.getY(i), more.getZ(i) - ln.getZ(i)); if (K[i * 2 + 1] === 1) { ln.setXYZ(i, 0, MID, 0); more.setXYZ(i, 0, 0, 0); } }
  line.setAttribute('aO', more);   // (P4D: how much further out it stands while a laser burns)
  return { geo, line, tris: n / 3 };
}

/** his stand-in: one tiny triangle with everything his shaders read */
function stand() {
  const f = (n, k) => new THREE.BufferAttribute(new Float32Array(n * k), k), geo = new THREE.BufferGeometry(), line = new THREE.BufferGeometry(), P = new THREE.BufferAttribute(new Float32Array([0, 0, 0, 0.1, 0, 0, 0, 0.1, 0]), 3);
  geo.setAttribute('position', P); geo.setAttribute('normal', f(3, 3)); geo.setAttribute('aK', f(3, 2)); geo.setAttribute('aE', f(3, 1)); line.setAttribute('position', P); line.setAttribute('normal', f(3, 3)); line.setAttribute('aK', geo.attributes.aK); line.setAttribute('aO', f(3, 3)); return { geo, line, tris: 0 };
}
/** (P4E) he is there at once in everything but his shape: his shaders are compiled while his file is still on its way; fill(its bytes) → { tex, draw, on } gives it to him (model.js — THE STAND-INS) */
export function createLeader(S) {
  let G = stand();
  const M = Array.from({ length: PARTS }, () => new THREE.Matrix4()), fl = new Float32Array(PARTS), U = { uM: { value: M }, uFl: { value: fl }, uKeyW: { value: new THREE.Vector3(-0.62, 0.77, 0.1).normalize() }, uTime: S.uTime, uCr: { value: 0 }, uCore: { value: 0 }, uWhite: { value: 0 }, uPh: { value: 0 }, uRun: { value: 0 }, uNear: { value: 1.15 }, uDead: { value: 0 }, uEdge: { value: new THREE.Vector3() }, uFat: { value: 0 } };
  // (HE IS NEVER COVERED: his depth is that of a body a good step nearer, so no drone behind him + no gun's light draws over him)
  const V = `attribute vec2 aK; uniform mat4 uM[${PARTS}]; uniform float uNear, uPh, uRun; varying vec3 vP, vN; varying float vK, vF; varying vec3 vE; uniform float uFl[${PARTS}];
    vec4 leadAt(vec3 p) { int i = int(aK.x + 0.5); vK = aK.y; vF = uFl[i]; if (aK.y < 0.5) { float w = smoothstep(0.24, 0.12, p.y), s = sin(uPh) * (p.x > 0.0 ? 1.0 : -1.0); p.z += w * s * 0.17 * uRun; p.y += w * max(0.0, cos(uPh) * (p.x > 0.0 ? 1.0 : -1.0)) * 0.1 * uRun; }
      vec4 m = viewMatrix * uM[i] * vec4(p, 1.0), q = projectionMatrix * m, k = projectionMatrix * vec4(m.xy, min(m.z + uNear, -0.7), 1.0); vE = -m.xyz; q.z = k.z / k.w * q.w; return q; }`;
  const F = `precision highp float; uniform float uTime, uCr, uCore, uWhite, uDead; uniform vec3 uKeyW; varying vec3 vP, vN, vE; varying float vK, vF;
    /** where on him a point is: x = up the tilted axis (over 0.26 the head, under -0.26 the body, between them the band) */
    float lat(vec3 p) { vec3 q = (p - vec3(0.0, ${MID.toFixed(1)}, 0.0)) / ${R.toFixed(3)}; return (q.y * ${Math.cos(TILT).toFixed(4)} + q.z * ${Math.sin(TILT).toFixed(4)}) / max(0.2, length(q)); }`;
  const body = still(new THREE.Mesh(G.geo, new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: `${V} attribute float aE; varying float vEd; void main() { vP = position; vEd = aE; gl_Position = leadAt(position); vN = mat3(uM[int(aK.x + 0.5)]) * normal; }`, fragmentShader: `${F} varying float vEd;
    void main() { vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; float l = dot(n, uKeyW), e = dot(normalize(mat3(viewMatrix) * n), normalize(vE)), hi = step(0.955, dot(normalize(uKeyW + vec3(0.0, 0.5, 0.75)), n)); vec3 c;
      vec3 white = l > 0.3 ? vec3(1.0) : l > -0.12 ? vec3(0.83, 0.91, 1.0) : vec3(0.6, 0.76, 0.98), navy = l > 0.45 ? vec3(0.13, 0.22, 0.5) : l > 0.0 ? vec3(0.07, 0.13, 0.34) : vec3(0.035, 0.07, 0.21), blue = l > 0.25 ? vec3(0.1, 0.44, 1.0) : l > -0.2 ? vec3(0.05, 0.34, 0.9) : vec3(0.03, 0.22, 0.66);
      if (vK > 2.5) c = l > 0.3 ? vec3(0.27, 0.32, 0.44) : vec3(0.14, 0.17, 0.27);
      else if (vK > 1.5) c = l > 0.4 ? vec3(0.8, 0.86, 0.95) : l > 0.0 ? vec3(0.56, 0.63, 0.76) : vec3(0.34, 0.4, 0.54);
      else if (vK > 0.5) { c = gl_FrontFacing ? white : navy; c = mix(vec3(0.04, 0.09, 0.28), c, step(0.045, vEd)); }
      else { float d = lat(vP), out1 = length(vP - vec3(0.0, ${MID.toFixed(1)}, 0.0)); vec2 eye = vP.xy - vec2(0.0, 0.565);
        c = d > 0.0 ? white : navy;
        if (vP.y < 0.24 && out1 > 0.43) c = mix(blue, navy, uCr);                                                   // (his feet)
        else if (vP.y > 0.98) c = vP.y > 1.09 ? mix(vec3(0.12, 0.5, 1.0) * (0.7 + 0.3 * step(0.0, l)), vec3(0.3, 0.05, 0.12), uCr) : navy;   // (the antenna)
        else if (abs(d) < 0.3) { float g = abs(d); c = g > 0.245 ? vec3(0.03, 0.07, 0.24) : mix(blue, navy * 0.8, uCr); }   // (THE BAND between its two grooves)
        if (vP.z > 0.28 && length(eye) < 0.215 && vP.y < 0.8) { float r = length(eye); c = r > 0.15 ? vec3(0.03, 0.07, 0.24) : r > 0.075 ? vec3(0.2, 0.75, 1.0) : vec3(0.92, 1.0, 1.0); }
        // (THE CORE: small, red, beating — in the middle of his back, where you look at him)
        if (uCr > 0.5 && uDead < 0.5 && d > 0.3 && vP.y < 0.98) { float y = vP.y * 9.0 - vP.z * 7.0, zz = abs(fract(y * 0.5) - 0.5) * 0.2 - 0.05, q = abs(vP.x + 0.15 + zz), w = 0.026 + 0.02 * sin(y * 1.7), q2 = abs(vP.x - 0.17 - zz * 0.8 - (vP.y - 0.8) * 0.5); c = mix(c, vec3(0.02, 0.04, 0.14), step(min(q - w, q2 - 0.014), 0.0)); }   // (P4B: his white head is cracked too: seen at play size)
        vec2 b = vec2(vP.x, lat(vP) * 0.41); if (uCr > 0.5 && uDead < 0.5 && vP.z < 0.0 && vP.y > 0.3) { float r = length(b); c = mix(c, vec3(0.9, 0.93, 1.0), step(r, 0.168)); c = mix(c, vec3(0.2, 0.0, 0.03), step(r, 0.142)); c = mix(c, mix(vec3(0.75, 0.03, 0.08), vec3(1.0, 0.35, 0.32), uCore), step(r, 0.07 + 0.05 * uCore)); hi = 0.0; } }
      c = mix(c, vec3(1.0), 0.75 * hi * step(vK, 0.5)); c *= 1.0 - 0.12 * uDead * step(vK, 0.5); c = mix(c, vec3(1.0), clamp(uWhite + vF, 0.0, 1.0)); gl_FragColor = vec4(c, 1.0); }` })));
  const line = still(new THREE.Mesh(G.line, new THREE.ShaderMaterial({ uniforms: U, vertexShader: `${V} attribute vec3 aO; uniform float uFat; void main() { vP = vN = vec3(0.0); gl_Position = leadAt(position + aO * uFat); }`, fragmentShader: 'uniform vec3 uEdge; void main() { gl_FragColor = vec4(uEdge, 1.0); }' })));
  const lit = still(new THREE.Mesh(G.geo, new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: `${V} void main() { vP = position; vN = vec3(0.0); gl_Position = leadAt(position); }`, fragmentShader: `${F}
    void main() { vec3 c = vec3(0.0); if (vK < 0.5) { if (vP.z > 0.28 && length(vP.xy - vec2(0.0, 0.565)) < 0.15) c = vec3(0.2, 0.7, 1.0) * 0.7 * (1.0 - uDead * (0.45 + 0.35 * step(0.3, sin(uTime * 17.0) * sin(uTime * 5.3)))); else if (vP.y > 1.09) c = vec3(0.1, 0.4, 0.9) * 0.6 * (1.0 - uCr); else if (uCr > 0.5 && uDead < 0.5 && vP.z < 0.0 && vP.y > 0.3 && length(vec2(vP.x, lat(vP) * 0.41)) < 0.13) c = vec3(1.0, 0.1, 0.12) * (0.35 + 0.75 * uCore); }
      gl_FragColor = vec4(c + vec3(0.6) * clamp(uWhite + vF, 0.0, 1.0), 1.0); }` })));
  // THE RING at his feet: the exact centre, and his own width the rules judge · his shadow
  const flat = f => still(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: { ...U, uAt: { value: new THREE.Vector4() }, uBend: S.uBend, uK: S.uShadow, uNight: S.uNight, uTop: { value: 0 }, uC: { value: new THREE.Vector4(1, 1, 1, 1) } }, ...ADDITIVE, side: THREE.DoubleSide, vertexShader: 'uniform vec4 uAt; uniform float uNear, uTop; varying vec2 vQ; void main() { vQ = position.xy * 2.0; vec4 m = viewMatrix * vec4(uAt.x + position.x * uAt.z, 0.02, -uAt.y + position.y * uAt.w, 1.0), k = projectionMatrix * vec4(m.xy, min(m.z + uNear * 0.6, -0.7), 1.0); gl_Position = projectionMatrix * m; gl_Position.z = (uTop > 0.5 ? -0.98 : k.z / k.w) * gl_Position.w; }', fragmentShader: `precision highp float; uniform vec4 uC; uniform float uK, uNight; varying vec2 vQ; void main() { float d = length(vQ); if (d > 1.0) discard; ${f} }` })));
  const shadow = flat('gl_FragColor = vec4(0.0, 0.01, 0.05, 1.0) * (uK * 1.15 * uC.a * (1.0 - smoothstep(0.55, 0.98, d)));'), ring = flat('float a = smoothstep(0.76, 0.785, d) * (1.0 - smoothstep(0.965, 0.99, d)), w = smoothstep(0.82, 0.835, d) * (1.0 - smoothstep(0.915, 0.93, d)); gl_FragColor = vec4(mix(vec3(0.02, 0.05, 0.2), uC.rgb, w), 1.0) * a * uC.a;'), ringG = flat('float w = smoothstep(0.8, 0.84, d) * (1.0 - smoothstep(0.91, 0.95, d)); gl_FragColor = vec4(uC.rgb * 0.5 * w * uC.a, 0.0);');
  // (P4C: a hit would end the run — each beat of his heart runs out from the ring; the ring itself keeps the size the rules judge)
  const echo = flat('float w = smoothstep(0.8, 0.84, d) * (1.0 - smoothstep(0.95, 0.99, d)); gl_FragColor = vec4(uC.rgb, 1.0) * w * uC.a;'); echo.renderOrder = 4.1; echo.visible = false;
  ringG.material.uniforms = ring.material.uniforms; shadow.renderOrder = 2.1; ring.renderOrder = 4.2; line.renderOrder = body.renderOrder = 4.5;
  // (AGAIN, over the guns' flashes + the enemies' target spots: the same pieces at the same depth, so whatever really stands before him still covers him)
  // (… and over HIS LASERS, P4C: drawn with what is see-through, so nothing that burns ever hides him)
  const copies = [], twins = [], over = m => { const M = m.material.clone(); copies.push(M); M.uniforms = m.material.uniforms; M.transparent = m !== lit; const o = still(new THREE.Mesh(m.geometry, M)); o.renderOrder = 6.6; twins.push([o, m]); return o; };
  const group = new THREE.Group(), glow = new THREE.Group(); group.add(shadow, echo, ring, line, body, over(line), over(body)); glow.add(ringG, lit, over(lit)); group.visible = glow.visible = false;

  // ---- the parts' own motion: 0 in place · 1 thrown · 2 gone · 3 on its way back. o = its offset, v = its speed, a = its turn
  const at = Array.from({ length: PARTS }, () => ({ m: 0, o: new THREE.Vector3(), v: new THREE.Vector3(), a: new THREE.Vector3(), w: new THREE.Vector3(), t: 0, k: 1 }));
  const mid = Array.from({ length: PARTS }, (_, i) => { const p = i - PLATE0; if (i < 2) return new THREE.Vector3(i ? -0.2 : 0.2, 0.8, 0.05); if (i < 5) return new THREE.Vector3(i === 3 ? 0.2 : i === 4 ? -0.2 : 0, 0.35, i === 2 ? 0.2 : -0.15); if (p < 4) { const a = (p + 0.5) * Math.PI / 2; return new THREE.Vector3(-Math.cos(a) * 0.33, 0.42, Math.sin(a) * 0.33); } return new THREE.Vector3(-0.5, 0.56, 0.3); });
  const root = new THREE.Matrix4(), E = new THREE.Euler(), q0 = new THREE.Matrix4(), q1 = new THREE.Matrix4(), OFF = new THREE.Matrix4().makeScale(0, 0, 0), dir = new THREE.Vector3();
  let seed = 4711, cracked = false, core = 0, white = 0, mending = 0, ended = 0, laid = 0, gunN = 0, kick = 0, hurt = 0; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const put = (i, m) => { const p = at[i]; p.m = m; p.t = 0; p.k = 1; p.o.set(0, 0, 0); p.a.set(0, 0, 0); fl[i] = 0; };
  /** a part is thrown off him: outwards from where it sits, up, turning */
  function fling(i, hard, side) { put(i, 1); const p = at[i]; dir.copy(mid[i]).setY(0).transformDirection(root); p.v.set(dir.x * hard * (1.2 + rnd()) + side * hard * 0.5, hard * (0.9 + 0.7 * rnd()), dir.z * hard * (0.8 + 0.6 * rnd())); p.w.set((rnd() - 0.5) * 22, (rnd() - 0.5) * 18, (rnd() - 0.5) * 22); }
  const api = {
    fill(buf) {
      let N; try { const g = readGlb(buf), q = geoOf({ position: [g.position, 3], normal: [g.normal, 3], uv: [g.uv, 2] }, g.index); N = build(q); q.dispose(); } catch { return null; }
      return { tex: [], draw: [[N.geo, body.material], [N.line, line.material]], on() { const was = G; G = N; body.geometry = lit.geometry = G.geo; line.geometry = G.line; for (const [o, m] of twins) o.geometry = m.geometry; was.geo.dispose(); was.line.dispose(); } };
    },
    group, glow, get tris() { return G.tris; }, cracked: () => cracked, gone: () => ended > 0,
    show(on) { group.visible = glow.visible = on; },
    reset(cr = false) { cracked = !!cr; laid = mending = ended = white = kick = hurt = 0; for (let i = 0; i < PARTS; i++) put(i, i >= PLATE0 && i < GUN0 && cr ? 2 : 0); },
    /** THE CRACK: four white plates fly off, away from the side it came from */
    crack(side = 0) { cracked = true; mending = 0; white = 0.25; hurt = 0.5; for (let i = 0; i < 4; i++) fling(PLATE0 + i, 3.6, side); },
    /** THE REPAIR: they snap back one by one, then one white flash → how long it takes (s) */
    repair() { if (!cracked) return 0; mending = 1e-4; for (let i = 0; i < 4; i++) { put(PLATE0 + i, 3); at[PLATE0 + i].t = -i * SNAP; } return 3 * SNAP + FLY; },
    /** THE END: he breaks apart */
    end(side = 0) { if (ended) return; ended = 1e-4; white = 0.6; hurt = 9; for (let i = 0; i < PARTS; i++) if (at[i].m !== 2) fling(i, i < 2 ? 2.3 : 4.2, side * 0.8); },
    /** THE WRECK: the pieces lie where the end card shows them */
    wreck() { ended = Math.max(ended, 1); laid = 1; white = hurt = 0; }, laid: () => laid > 0,
    kick() { kick = 1; }, /** (his army leaps before him: he is seen in front of the blow) */ brace() { hurt = 0.5; white = 0.15; },
    /** ONE FRAME: his place (x, up, ahead), his turn, size, roll + pitch; `s` = { gun 0 – 2, run 0 – 1, roll: how far the ground came back, blink 0 – 1, ring 0 – 1, warn (danger.js): 1 a hit ends the run — the ring is RED + beats · 2 his army would save him — BLUE, beat 0 – 1, burn: one of THE BOSS's lasers burns } → 1 the frame the last plate is back */
    frame(dt, x, y, f, turn, size, roll, pitch, s) {
      const k = size, time = S.uTime.value; let done = 0; kick = Math.max(0, kick - dt * 11); white = Math.max(0, white - dt * 4.5); hurt = Math.max(0, hurt - dt); U.uNear.value = hurt > 0 ? 3.4 : 1.15;   // (in the blow, and as he breaks, he stands before the very thing that hit him)
      gunN = s.gun; core = 0.5 + 0.5 * Math.sin(time * 9); U.uCore.value = core;
      E.set(pitch, turn, roll, 'YXZ'); root.makeRotationFromEuler(E); root.scale(dir.set(k, k, k)); root.setPosition(x, y, -f); if (laid) root.makeScale(k, k, k).setPosition(x, 0, -f); if (ended) ended += dt;
      if (mending) { mending += dt; if (mending >= 3 * SNAP + FLY) { mending = 0; cracked = false; white = 1; done = 1; } }
      for (let i = 0; i < PARTS; i++) {
        const p = at[i]; fl[i] = Math.max(0, fl[i] - dt * 6);
        if (laid) { if (i >= GUN0 ? i - GUN0 !== gunN : i >= PLATE0 && cracked) { M[i].copy(OFF); continue; } const w = WRECK[Math.min(i, GUN0)]; fl[i] = 0; E.set(w[3], w[4], w[5]); q0.makeRotationFromEuler(E); q0.setPosition(w[0], w[1], w[2]); q1.makeTranslation(-mid[i].x, -mid[i].y, -mid[i].z); M[i].multiplyMatrices(root, q0).multiply(q1); continue; }
        if (i >= GUN0 && i - GUN0 !== gunN || p.m === 2) { M[i].copy(OFF); continue; }
        if (p.m === 0) { M[i].copy(root); if (i >= GUN0 && kick > 0) { q0.makeTranslation(0, 0, -0.07 * kick); M[i].multiply(q0); } continue; }
        p.t += dt;
        if (p.m === 3) {
          const t = Math.max(0, Math.min(1, p.t / FLY)), e = 1 - t * t; if (p.t < 0) { M[i].copy(OFF); continue; }
          q0.makeTranslation(mid[i].x * 5 * e, 1.1 * e, mid[i].z * 5 * e); M[i].multiplyMatrices(root, q0); if (t >= 1) { put(i, 0); fl[i] = 1; } continue;
        }
        // (thrown: it falls, bounces once, rolls back with the causeway)
        p.v.y -= 12 * dt; p.o.addScaledVector(p.v, dt); p.o.z += s.roll; p.a.addScaledVector(p.w, dt); const low = -(y + mid[i].y * k) + 0.12; if (p.o.y < low && p.v.y < 0 && Math.abs(x + p.o.x) < 4.6) { p.o.y = low; p.v.y *= -0.42; p.v.x *= 0.7; p.v.z *= 0.7; p.w.multiplyScalar(0.6); }
        if (!ended && p.t > 0.75) p.k = Math.max(0, 1 - (p.t - 0.75) * 4); if (p.k <= 0) { p.m = 2; M[i].copy(OFF); continue; }
        E.set(p.a.x, p.a.y, p.a.z); q0.makeRotationFromEuler(E); q0.scale(dir.set(p.k, p.k, p.k)); q0.setPosition(mid[i].x, mid[i].y, mid[i].z); q1.makeTranslation(-mid[i].x, -mid[i].y, -mid[i].z); q0.multiply(q1); M[i].multiplyMatrices(root, q0); q1.makeTranslation(p.o.x, p.o.y, p.o.z); M[i].premultiply(q1);
      }
      U.uCr.value = cracked ? 1 : 0; U.uWhite.value = Math.max(white, s.blink || 0); U.uDead.value = laid; U.uPh.value = time * 11; U.uRun.value = ended ? 0 : s.run;
      const o = laid ? [0.42, 0.6, 0.95] : s.burn ? NAVY : cracked ? [0.9, 0.95, 1] : NAVY; U.uFat.value = s.burn && !laid ? 1 : 0; U.uEdge.value.set(o[0], o[1], o[2]);
      const h = Math.max(0, 1 - y / 3); shadow.material.uniforms.uAt.value.set(x + 0.08, f - 0.06, (laid ? 3 : 1.25) * k, (laid ? 2.4 : 1.05) * k); shadow.material.uniforms.uC.value.w = h * (laid ? 0.8 : ended ? Math.max(0, 1 - ended * 3) : 1);
      const bt = s.warn === 1 ? s.beat || 0 : 0; ring.material.uniforms.uAt.value.set(x, f, 1.62, 1.62); const c = ring.material.uniforms.uC.value; if (s.warn === 2) c.set(SAVE_C[0], SAVE_C[1], SAVE_C[2], 1); else if (s.warn === 1) c.set(1, 0.16 + 0.42 * bt, 0.2 + 0.4 * bt, 1); else c.set(0.55, 0.97, 1, 1); c.w = (s.ring == null ? 1 : s.ring) * (ended ? Math.max(0, 1 - ended * 4) : 1) * (s.aim ? 0.15 : 1); /* (inside THE UFO's red target his own ring steps back: one red thing at a time, P4G) */ ring.visible = ringG.visible = c.w > 0.01; ring.material.uniforms.uTop.value = s.warn ? 1 : 0; echo.material.uniforms.uTop.value = 1; echo.visible = bt > 0.02 && ring.visible; if (echo.visible) { const r = 1.62 * (2.1 - 1.0 * bt); echo.material.uniforms.uAt.value.set(x, f, r, r); echo.material.uniforms.uC.value.set(1, 0.14, 0.2, Math.min(1, bt * 1.5) * c.w); }
      return done;
    },
    dispose() { G.geo.dispose(); G.line.dispose(); for (const m of [body, line, lit, shadow, ring, ringG, echo]) m.material.dispose(); for (const M of copies) M.dispose(); for (const m of [shadow, ring, ringG, echo]) m.geometry.dispose(); },
  };
  api.reset(); return api;
}
