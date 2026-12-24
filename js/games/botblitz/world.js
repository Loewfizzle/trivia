// BOT BLITZ — THE WORLD (P1 — docs/botblitz.md "THE WORLD"): the painted sky behind a crest, the space causeway (one bent strip: its panels, joints and light
// seams are its shader's, so it never ends and never loads), the glowing rails, the pylons that stream past. One causeway, two looks.
import * as THREE from 'three';
import { BEND, QUAD_V, instanced, still, upload } from './glsl.js';

const DIR = new URL('../../../assets/botblitz/sky/', import.meta.url);
/** a sky replaced → bump */
export const SKY_REV = 1;
export const SKY_URL = f => new URL(`${f}?v=${SKY_REV}`, DIR).href;
/** the ground's pattern repeats every ROLL units (its shader is handed the army's distance modulo this: no far-out float ever reaches a phone) */
export const ROLL = 36;
const BACK = 15, PYLON = 6;

const strip = (x0, x1, rows, cols = 1) => { const g = new THREE.PlaneGeometry(1, 1, cols, rows), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, x0 + (p.getX(i) + 0.5) * (x1 - x0), p.getY(i) + 0.5, 0); return g; };

const GROUND = /* glsl */`
precision highp float;
uniform float uRoll, uCrest, uGlow, uPulse; uniform vec3 uA, uB, uC, uD, uSeam, uMid, uHaze;
varying vec2 vP;
float h1(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float ln(float d, float w, float a) { return 1.0 - smoothstep(w, w + a, abs(d)); }
void main() {
  float x = vP.x, f = vP.y, y = f + uRoll, ay = fwidth(y) * 1.1 + 0.002, ax = fwidth(x) * 1.1 + 0.002, far = clamp(f / uCrest, 0.0, 1.0);
  // the panels: 4 across × 3 long, every other row shifted by half a panel; two metals, hard edges (cel: no gradients)
  float row = floor(y / 3.0), px = (x + 4.5) / 2.25 + 0.5 * mod(row, 2.0), col = floor(px);
  vec2 q = vec2(fract(px) * 2.25, fract(y / 3.0) * 3.0);
  float r = h1(vec2(col, mod(row, 12.0)));
  vec3 c = mix(uA, uB, step(0.52, r));
  float near = 1.0 - smoothstep(0.28, 0.75, far);
  // a lit edge up-left, a dark joint, a plate inset on some, bolts of light on a few
  c = mix(c, uC, 0.75 * near * max(ln(q.y - 2.86, 0.035, ay), ln(q.x - 0.13, 0.03, ax)));
  c = mix(c, uD, 0.9 * near * max(max(ln(q.y, 0.05, ay), ln(q.y - 3.0, 0.05, ay)), max(ln(q.x, 0.04, ax), ln(q.x - 2.25, 0.04, ax))));
  vec2 in2 = abs(q - vec2(1.125, 1.5)) - vec2(0.62, 0.95);
  float ins = max(in2.x, in2.y);
  c = mix(c, mix(uB, uD, 0.3), 0.55 * near * step(0.74, r) * (1.0 - smoothstep(0.0, ay, ins)));
  // THE LIGHT: a bar across every 9 units, a dash down the middle (which half you are in), ticks along the rails that stream past
  float bar = ln(mod(y + 4.5, 9.0) - 4.5, 0.075, ay), dash = step(mod(y, 3.0), 1.7) * ln(x, 0.05, ax);
  float tick = step(mod(y, 1.5), 0.62) * (ln(abs(x) - 4.08, 0.085, ax));
  float run = 0.55 + 0.45 * step(0.5, fract((y - uPulse) / 9.0));
  c = mix(c, uSeam, clamp(0.62 * bar * step(abs(x), 3.7) + tick * run, 0.0, 1.0) * mix(1.0, 0.35, far));
  c = mix(c, uMid, 0.8 * dash * mix(1.0, 0.3, far));
  // the edges' shade (the rails' foot) + the haze where it goes over the crest
  c *= 1.0 - 0.3 * smoothstep(4.15, 4.5, abs(x));
  c = mix(c, uHaze, smoothstep(0.35, 1.02, far) * 0.92);
  gl_FragColor = vec4(mix(c, vec3(0.0), uGlow) + uGlow * uSeam * 0.5 * (tick * run + 0.7 * bar * step(abs(x), 3.7)) * (1.0 - far), 1.0);
}`;
const BACKDROP = /* glsl */`
precision highp float;
uniform sampler2D tSky; uniform float uHave, uTop, uRow, uPan, uWide, uTall, uRoll, uNight; uniform vec3 uHaze, uBelow;
varying vec2 vUv;
float h1(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
void main() {
  float s = 1.0 - vUv.y, u = uPan + (vUv.x - 0.5) * uWide, up = step(s, uTop), k = clamp((s - uTop) / (1.0 - uTop), 0.0, 1.0);
  // above the crest: the painting, its own shape · under it: what lies far below the causeway (the painting's lower half, drawn out)
  float v = mix(uRow + (1.0 - uRow) * pow(k, 0.72) * 0.94, uRow * (1.0 - (1.0 - s / uTop) * uTall), up);
  vec3 c = mix(uBelow, texture2D(tSky, vec2(clamp(u, 0.002, 0.998), 1.0 - v)).rgb, uHave);
  c = mix(c, uBelow, (1.0 - up) * mix(0.45, 0.85, uNight) * smoothstep(0.0, 0.35, k));
  // by night, stars under the causeway drift back (two depths): the army MOVES over deep space
  if (uNight > 0.5) for (int i = 0; i < 2; i++) {
    float z = i == 0 ? 26.0 : 44.0; vec2 p = vec2((vUv.x - 0.5) / (0.35 + k) * z * 0.8, log(0.12 + k) * z * 0.5 + uRoll * (i == 0 ? 0.55 : 0.3)), id = floor(p);
    float r = h1(mod(id, 97.0)); vec2 d = fract(p) - 0.5;
    c += (1.0 - up) * step(0.93, r) * (1.0 - smoothstep(0.05, 0.16, length(d))) * vec3(0.55, 0.75, 1.0) * smoothstep(0.0, 0.1, k);
  }
  c += uHaze * exp(-abs(s - uTop) * mix(16.0, 26.0, uNight)) * mix(0.12, 0.55, uNight);
  gl_FragColor = vec4(c, 1.0);
}`;

export function createWorld(S) {
  const group = new THREE.Group(), glow = new THREE.Group();
  const skyU = { tSky: { value: null }, uHave: { value: 0 }, uTop: { value: 0.25 }, uRow: { value: 0.5 }, uPan: { value: 0.3 }, uWide: { value: 0.46 }, uTall: { value: 1 }, uRoll: { value: 0 }, uNight: { value: 1 }, uHaze: S.uHaze, uBelow: { value: new THREE.Vector3() } };
  const sky = still(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: QUAD_V, fragmentShader: BACKDROP, uniforms: skyU, depthTest: false, depthWrite: false })));
  sky.renderOrder = -10; group.add(sky);

  // THE CAUSEWAY: one strip from behind the army to past the crest
  const gU = { uBend: S.uBend, uCrest: S.uCrest, uRoll: { value: 0 }, uGlow: { value: 0 }, uPulse: { value: 0 }, uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() }, uC: { value: new THREE.Vector3() }, uD: { value: new THREE.Vector3() }, uSeam: { value: new THREE.Vector3() }, uMid: { value: new THREE.Vector3() }, uHaze: S.uHaze };
  const gv = `${BEND}\nuniform float uCrest; varying vec2 vP;\nvoid main() { float f = mix(-${BACK}.0, uCrest * 1.12, position.y); vP = vec2(position.x, f); gl_Position = projectionMatrix * viewMatrix * vec4(position.x, -drop(f), -f, 1.0); }`;
  const ggeo = strip(-4.62, 4.62, 80), gmat = new THREE.ShaderMaterial({ vertexShader: gv, fragmentShader: GROUND, uniforms: gU });
  const ground = still(new THREE.Mesh(ggeo, gmat)); ground.renderOrder = 0; group.add(ground);
  const groundG = still(new THREE.Mesh(ggeo, new THREE.ShaderMaterial({ vertexShader: gv, fragmentShader: GROUND, uniforms: { ...gU, uGlow: { value: 1 } } }))); glow.add(groundG);

  // THE RAILS: a bent bar a side — its dark inner wall, its top, the light tube along it
  const rail = [];
  { const ROWS = 80, prof = [[4.5, 0, 0], [4.5, 0.34, 0], [4.58, 0.42, 1], [4.7, 0.42, 1], [4.78, 0.34, 2], [4.92, 0.3, 2], [4.92, -0.7, 3]], pos = [], kind = [], idx = [];
    for (const side of [-1, 1]) { const base = pos.length / 3; for (let r = 0; r <= ROWS; r++) for (const [px, py, k] of prof) { pos.push(px * side, r / ROWS, py); kind.push(k); }
      const W = prof.length; for (let r = 0; r < ROWS; r++) for (let i = 0; i < W - 1; i++) { const a = base + r * W + i, b = a + 1, c = a + W, d = c + 1; if (side > 0) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(kind, 1)); g.setIndex(idx); rail.push(g); }
  const rU = { ...gU, uRail: { value: new THREE.Vector3() }, uTube: { value: new THREE.Vector3() }, uGlow: { value: 0 } };
  const rv = `${BEND}\nuniform float uCrest; attribute float aK; varying float vK, vF, vX;\nvoid main() { float f = mix(-${BACK}.0, uCrest * 1.12, position.y); vK = aK; vF = f; vX = position.x; gl_Position = projectionMatrix * viewMatrix * vec4(position.x, position.z - drop(f), -f, 1.0); }`;
  const rf = /* glsl */`precision highp float; uniform float uRoll, uCrest, uGlow; uniform vec3 uRail, uTube, uHaze; varying float vK, vF, vX;
    void main() { float far = clamp(vF / uCrest, 0.0, 1.0), y = vF + uRoll, lit = step(0.6, vK) * step(vK, 1.6), gap = step(0.14, mod(y, 6.0));
      vec3 c = uRail * (vK < 0.6 ? 0.62 : vK < 2.5 ? 1.0 : 0.45); c *= 1.0 - 0.35 * step(mod(y, 1.5), 0.16) * (1.0 - lit) * (1.0 - far);
      c = mix(c, mix(uTube, vec3(1.0), 0.45), lit * gap); c = mix(c, uHaze, smoothstep(0.4, 1.02, far) * 0.9);
      gl_FragColor = vec4(mix(c, uTube * lit * gap * 0.62 * (1.0 - 0.7 * far), uGlow), 1.0); }`;
  const rails = still(new THREE.Mesh(rail[0], new THREE.ShaderMaterial({ vertexShader: rv, fragmentShader: rf, uniforms: rU, side: THREE.DoubleSide }))); rails.renderOrder = 1; group.add(rails);
  glow.add(still(new THREE.Mesh(rail[0], new THREE.ShaderMaterial({ vertexShader: rv, fragmentShader: rf, uniforms: { ...rU, uGlow: { value: 1 } }, side: THREE.DoubleSide }))));

  // THE PYLONS: a slanted fin a side every PYLON units, outside the rails, a lamp on its tip — the speed at the screen's edge
  const N = 26, fin = new THREE.BoxGeometry(0.2, 1, 0.55), fp = fin.attributes.position; for (let i = 0; i < fp.count; i++) { const h = fp.getY(i) + 0.5; fp.setX(i, fp.getX(i) + h * 0.42); fp.setZ(i, fp.getZ(i) * (1 - 0.45 * h) - h * 0.25); } fin.computeVertexNormals();
  const { geo: pg, a: pa } = instanced(fin, N, { aO: 3 });
  const pU = { uBend: S.uBend, uCrest: S.uCrest, uRail: rU.uRail, uTube: rU.uTube, uHaze: S.uHaze, uGlow: { value: 0 } };
  const pv = `${BEND}\nattribute vec3 aO; varying float vH, vF, vN;\nvoid main() { vec3 p = position; p.y += 0.5; vH = p.y; vF = aO.y; vN = normal.y * 0.5 + abs(normal.z) * 0.3 + 0.5; p.y *= 1.15; p.x = (p.x + 5.02) * aO.x; gl_Position = projectionMatrix * viewMatrix * vec4(p.x, p.y - 0.25 - drop(aO.y), p.z - aO.y, 1.0); }`;
  const pf = `precision highp float; uniform vec3 uRail, uTube, uHaze; uniform float uCrest, uGlow; varying float vH, vF, vN; void main() { float lit = step(0.8, vH), far = clamp(vF / uCrest, 0.0, 1.0); vec3 c = mix(uRail * (vN > 0.7 ? 1.25 : 0.8), mix(uTube, vec3(1.0), 0.4), lit); c = mix(c, uHaze, smoothstep(0.4, 1.02, far) * 0.9); gl_FragColor = vec4(mix(c, uTube * lit * 0.6 * (1.0 - far), uGlow), 1.0); }`;
  const pyl = still(new THREE.Mesh(pg, new THREE.ShaderMaterial({ vertexShader: pv, fragmentShader: pf, uniforms: pU, side: THREE.DoubleSide }))); pyl.renderOrder = 1; group.add(pyl);
  glow.add(still(new THREE.Mesh(pg, new THREE.ShaderMaterial({ vertexShader: pv, fragmentShader: pf, uniforms: { ...pU, uGlow: { value: 1 } }, side: THREE.DoubleSide }))));

  const v3 = (u, a) => u.value.set(a[0], a[1], a[2]);
  let L = null, tex = null, want = '';
  return {
    group, glow, skyU,
    /** a look: its colours at once, its painting when it is here (only the ACTIVE look's file is ever asked for) → a promise */
    look(l) {
      L = l; v3(gU.uA, l.road[0]); v3(gU.uB, l.road[1]); v3(gU.uC, l.road[2]); v3(gU.uD, l.road[3]); v3(gU.uSeam, l.seam); v3(gU.uMid, l.mid); v3(rU.uRail, l.rail); v3(rU.uTube, l.railGlow); v3(skyU.uBelow, l.below); skyU.uRow.value = l.row; skyU.uNight.value = l.glow ? 1 : 0;
      if (want === l.sky) return Promise.resolve();
      want = l.sky; skyU.uHave.value = 0;
      return new Promise(res => new THREE.TextureLoader().load(SKY_URL(l.sky), t => {
        if (want !== l.sky) { t.dispose(); res(); return; }
        if (tex) tex.dispose();
        tex = t; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.colorSpace = THREE.NoColorSpace; skyU.tSky.value = t; skyU.uHave.value = 1; res(t);
      }, undefined, () => res(null)));
    },
    /** the crest's row on screen (`top` = the share of the height above it) + the painting's shape for this screen */
    frameSky(top, w, h) { skyU.uTop.value = top; const wide = w / (h * top / L.row * 2); skyU.uWide.value = Math.min(0.96, wide); skyU.uTall.value = Math.min(1, 0.96 / wide); },   // (a wide screen: the whole width, less of its top — never stretched)
    /** ONE FRAME: the army's distance (units), its centre, the clock */
    frame(dist, cx, time) {
      const r = dist % ROLL; gU.uRoll.value = r; skyU.uRoll.value = dist % 970; gU.uPulse.value = (time * 14) % 9;
      const half = skyU.uWide.value / 2; skyU.uPan.value = Math.max(half + 0.01, Math.min(0.99 - half, L.pan + cx * 0.0065));
      const o = pa.aO.array, off = dist % PYLON; let k = 0;
      for (let i = 0; i < N / 2; i++) { const f = (i - 1) * PYLON - off; for (let s = -1; s <= 1; s += 2) { o[k++] = s; o[k++] = f; o[k++] = 0; } }
      upload(pa.aO, k); pg.instanceCount = N;
    },
    dispose() { if (tex) tex.dispose(); for (const g of [ggeo, rail[0], pg, sky.geometry]) g.dispose(); },
  };
}
