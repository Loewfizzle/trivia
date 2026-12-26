// BOT BLITZ — THE WORLD (P1 — docs/botblitz.md "THE WORLD"): the painted sky behind a crest, the space causeway (one bent strip: its panels, joints and light
// seams are its shader's, so it never ends and never loads), the glowing rails, the pylons that stream past. One causeway, seven looks (look.js#ZONES); on two of them it snows or rains (one draw, placed by its shader).
import * as THREE from 'three';
import { BEND, ADDITIVE, QUAD_V, instanced, still, upload } from './glsl.js';
import { createStorm, FOOT } from './strike.js';
import { feed } from './feed.js';

/** the ground's pattern repeats every ROLL units (its shader is handed the army's distance modulo this: no far-out float ever reaches a phone) */
export const ROLL = 36;
const BACK = 15, PYLON = 6;

const strip = (x0, x1, rows, cols = 1) => { const g = new THREE.PlaneGeometry(1, 1, cols, rows), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, x0 + (p.getX(i) + 0.5) * (x1 - x0), p.getY(i) + 0.5, 0); return g; };

const GROUND = /* glsl */`
precision highp float;
uniform float uRoll, uCrest, uGlow, uPulse, uStreak, uRush, uSnow; uniform vec3 uA, uB, uC, uD, uSeam, uMid, uHaze;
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
  float run = 0.55 + 0.45 * step(0.5, fract((y - uPulse) / 9.0)), st = 0.0;
  c = mix(c, uSeam, clamp(0.62 * bar * step(abs(x), 3.7) + tick * run, 0.0, 1.0) * mix(1.0, 0.35, far));
  c = mix(c, uMid, 0.8 * dash * mix(1.0, 0.3, far));
  // THE WARP TUNNEL: long white streaks race past in the glass (each ~8 units long: many times its own step a frame, so it flows and never flickers)
  if (uStreak > 0.0) { float ln2 = floor(x * 2.4), hs = h1(vec2(ln2, 7.0)), sy = fract((y + uRush * (0.8 + 0.4 * step(0.5, hs))) / 18.0 + hs * 5.0), sx = abs(fract(x * 2.4) - 0.5);
    st = uStreak * step(0.3, hs) * (1.0 - smoothstep(0.05, 0.05 + ax * 2.4 + 0.03, sx)) * smoothstep(0.0, 0.32, sy) * (1.0 - smoothstep(0.42, 0.46, sy)) * step(abs(x), 4.1); c = mix(c, uSeam, 0.5 * st * mix(1.0, 0.4, far)); }
  // the edges' shade (the rails' foot) + the haze where it goes over the crest
  c *= 1.0 - 0.3 * smoothstep(4.15, 4.5, abs(x));
  // FROZEN MOON: snow piled along the rails (its edge in slow waves), a blue shade at its foot — never out on the road itself
  if (uSnow > 0.0) { float edge = 4.02 + 0.13 * sin(y * 0.698) + 0.09 * sin(y * 1.745 + sign(x) * 1.3), s = smoothstep(edge - ax, edge + ax, abs(x)); c = mix(c, mix(vec3(0.55, 0.69, 0.83), vec3(0.88, 0.95, 1.0), smoothstep(edge, edge + 0.2, abs(x))), s * uSnow); }
  c = mix(c, uHaze, smoothstep(0.35, 1.02, far) * 0.92);
  gl_FragColor = vec4(mix(c, vec3(0.0), uGlow) + uGlow * uSeam * 0.5 * (tick * run + 0.7 * bar * step(abs(x), 3.7) + 0.35 * st) * (1.0 - far), 1.0);
}`;
const BACKDROP = /* glsl */`
precision highp float;
uniform sampler2D tSky; uniform float uHave, uTop, uRow, uPan, uWide, uTall, uRoll, uNight, uStar, uStreak, uTime, uAsp; uniform vec3 uHaze, uBelow; uniform sampler2D tBolt; uniform vec4 uStrike, uCloud;
varying vec2 vUv;
float h1(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
void main() {
  float s = 1.0 - vUv.y, u = uPan + (vUv.x - 0.5) * uWide, up = step(s, uTop), k = clamp((s - uTop) / (1.0 - uTop), 0.0, 1.0);
  // above the crest: the painting, its own shape · under it: what lies far below the causeway (the painting's lower half, drawn out)
  float v = mix(uRow + (1.0 - uRow) * pow(k, 0.72) * 0.94, uRow * (1.0 - (1.0 - s / uTop) * uTall), up);
  vec3 c = mix(uBelow, texture2D(tSky, vec2(clamp(u, 0.002, 0.998), v)).rgb, uHave);
  c = mix(c, uBelow, (1.0 - up) * mix(0.45, 0.85, uNight) * smoothstep(0.0, 0.35, k));
  // by night, stars under the causeway drift back (two depths): the army MOVES over deep space
  if (uStar > 0.5) for (int i = 0; i < 2; i++) {
    float z = i == 0 ? 26.0 : 44.0; vec2 p = vec2((vUv.x - 0.5) / (0.35 + k) * z * 0.8, log(0.12 + k) * z * 0.5 + uRoll * (i == 0 ? 0.55 : 0.3)), id = floor(p);
    float r = h1(mod(id, 97.0)); vec2 d = fract(p) - 0.5;
    c += (1.0 - up) * step(0.93, r) * (1.0 - smoothstep(0.05, 0.16, length(d))) * vec3(0.55, 0.75, 1.0) * smoothstep(0.0, 0.1, k);
  }
  // THE WARP TUNNEL: streaks out of the crest's middle, past you (long, soft at both ends: they flow)
  if (uStreak > 0.0) { vec2 w = vec2((vUv.x - 0.5) * uAsp, uTop - s); float r = length(w), an = (atan(w.y, w.x) / 6.28318 + 0.5) * 60.0, id = floor(an), h = h1(vec2(id, 3.0)), z = fract(log(max(r, 0.01)) * 0.5 + h * 7.0 - uTime * (0.7 + 0.35 * h));
    c += uStreak * step(0.45, h) * (1.0 - smoothstep(0.08, 0.22, abs(fract(an) - 0.5))) * smoothstep(0.0, 0.55, z) * (1.0 - smoothstep(0.8, 1.0, z)) * smoothstep(0.04, 0.3, r) * vec3(0.62, 0.66, 0.74) * mix(0.75, 0.5, up); }
  // STORM WORLD's LIGHTNING (P4C, strike.js): uStrike = where across, which bolt, mirrored (−1), how bright · uCloud = the light in the clouds, where across, where it comes down, the bolts are here
  if (uCloud.x > 0.0) {
    // the clouds light up from INSIDE, their bright edges most · the water under it, for a moment
    vec2 w = vec2((vUv.x - uCloud.y) * uAsp, (s / uTop - 0.5) * uTop); float in2 = exp(-dot(w, w) * 95.0), e = smoothstep(0.1, 0.62, c.g);
    c += up * uCloud.x * in2 * vec3(0.42, 0.92, 0.88) * (0.07 + 1.05 * e);
    float d = (vUv.x - uCloud.z) * uAsp / (0.55 + 2.2 * k); c += (1.0 - up) * uCloud.x * vec3(0.3, 0.72, 0.68) * exp(-d * d * 900.0) * exp(-k * 9.0) * (0.35 + 2.4 * c.g);
  }
  if (uCloud.w > 0.5) {
    // the bolt: out of the clouds down to the horizon, its top lost in the cloud (its black falls away: the light is added)
    float t = (s / uTop - 0.34) / 0.66, bx = (vUv.x - uStrike.x) * uAsp / (uTop * 0.66 * 0.4583) * uStrike.z + 0.5;
    float b = texture2D(tBolt, vec2((clamp(bx, 0.01, 0.99) + uStrike.y) / 3.0, clamp(t, 0.0, 1.0) * 0.984)).r * up * step(0.0, t) * step(abs(bx - 0.5), 0.49) * uStrike.w;
    c += (vec3(0.24, 0.72, 0.68) * smoothstep(0.02, 0.5, b) + vec3(0.76, 0.5, 0.5) * smoothstep(0.42, 0.85, b)) * smoothstep(0.0, 0.34, t);
  }
  c += uHaze * exp(-abs(s - uTop) * mix(16.0, 26.0, uNight)) * mix(0.12, 0.55, uNight);
  gl_FragColor = vec4(c, 1.0);
}`;

/** `reduced` = reduced motion · `every` = the lab: a strike every so many s */
export function createWorld(S, chip, reduced = false, every = 0) {
  const group = new THREE.Group(), glow = new THREE.Group();
  const skyU = { tSky: { value: null }, uHave: { value: 0 }, uTop: { value: 0.25 }, uRow: { value: 0.5 }, uPan: { value: 0.3 }, uWide: { value: 0.46 }, uTall: { value: 1 }, uRoll: { value: 0 }, uNight: { value: 1 }, uStar: { value: 1 }, uStreak: { value: 0 }, uAsp: { value: 0.46 }, uTime: S.uTime, uHaze: S.uHaze, tBolt: { value: null }, uStrike: { value: new THREE.Vector4(0, 0, 1, 0) }, uCloud: { value: new THREE.Vector4() }, uBelow: { value: new THREE.Vector3() } };
  const sky = still(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: QUAD_V, fragmentShader: BACKDROP, uniforms: skyU, depthTest: false, depthWrite: false })));
  sky.renderOrder = -10; group.add(sky);

  // THE CAUSEWAY: one strip from behind the army to past the crest
  const gU = { uBend: S.uBend, uCrest: S.uCrest, uRoll: { value: 0 }, uGlow: { value: 0 }, uPulse: { value: 0 }, uStreak: skyU.uStreak, uRush: { value: 0 }, uSnow: { value: 0 }, uStorm: { value: 0 }, uThin: { value: 0 }, uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() }, uC: { value: new THREE.Vector3() }, uD: { value: new THREE.Vector3() }, uSeam: { value: new THREE.Vector3() }, uMid: { value: new THREE.Vector3() }, uHaze: S.uHaze };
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
  const rf = /* glsl */`precision highp float; uniform float uRoll, uCrest, uGlow, uThin, uSnow, uStorm; uniform vec3 uRail, uTube, uHaze; varying float vK, vF, vX;
    void main() { float far = clamp(vF / uCrest, 0.0, 1.0), y = vF + uRoll, lit = step(0.6, vK) * step(vK, 1.6) * step(abs(abs(vX) - 4.64), mix(1.0, 0.03, uThin)), gap = step(0.14, mod(y, 6.0));
      vec3 c = uRail * (vK < 0.6 ? 0.62 : vK < 2.5 ? 1.0 : 0.45); c *= 1.0 - 0.35 * step(mod(y, 1.5), 0.16) * (1.0 - lit) * (1.0 - far);
      c = mix(c, vec3(0.93, 0.97, 1.0), uSnow * step(0.6, vK) * (1.0 - lit * gap) * step(0.0, sin(y * 0.698) + 0.75));
      if (uStorm != 0.0) c += vec3(0.2, 0.46, 0.44) * abs(uStorm) * step(0.0, vX * uStorm) * step(0.6, vK) * smoothstep(0.02, 0.5, far);   // (P4C: a strike's faint light on the rail of its side)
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

  // WHAT FALLS (P3E): 40 soft flakes or 46 thin slanted streaks, placed over the screen by the shader alone — one draw, nothing sent, behind every number
  const FALL = 46, { geo: fg, a: fa } = instanced(new THREE.PlaneGeometry(2, 2), FALL, { aS: 4 }); for (let i = 0; i < FALL; i++) { const r = k => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }; fa.aS.array.set([r(1), r(2), r(3), r(4)], i * 4); } fa.aS.needsUpdate = true;
  const fU = { uTime: S.uTime, uAsp: skyU.uAsp, uRain: { value: 0 } }, fallM = still(new THREE.Mesh(fg, new THREE.ShaderMaterial({ ...ADDITIVE, depthTest: false, uniforms: fU,
    vertexShader: `attribute vec4 aS; uniform float uTime, uAsp, uRain; varying vec2 vQ; varying float vA;
void main() { vQ = position.xy; float z = 0.45 + 0.55 * aS.z; vec2 p;
  if (uRain > 0.5) { float y = fract(aS.y - uTime * (1.5 + 0.9 * z)); p = vec2(fract(aS.x + y * 0.16) * 2.3 - 1.15, y * 2.4 - 1.2); vec2 along = normalize(vec2(-0.16, 1.0)); p += (along * position.y * 0.085 * z + vec2(position.x * 0.0021 * (0.7 + z), 0.0)) * vec2(1.0 / uAsp, 1.0); vA = 0.25 * (0.6 + 0.4 * z); }
  else { float y = fract(aS.y - uTime * (0.045 + 0.06 * z)); p = vec2(fract(aS.x + 0.03 * sin(uTime * (0.5 + aS.w) + aS.w * 6.3) + uTime * 0.008) * 2.2 - 1.1, y * 2.3 - 1.15); p += position.xy * (0.0055 + 0.0105 * z * z) * vec2(1.0 / uAsp, 1.0); vA = 0.42 + 0.4 * z; }
  gl_Position = vec4(p, 0.0, 1.0); }`,
    fragmentShader: `precision highp float; uniform float uRain; varying vec2 vQ; varying float vA; void main() { float a = uRain > 0.5 ? (1.0 - abs(vQ.x)) * (1.0 - vQ.y * vQ.y) * 1.3 : 1.0 - smoothstep(0.35, 1.0, length(vQ)); a = clamp(a * vA, 0.0, 1.0); gl_FragColor = vec4((uRain > 0.5 ? vec3(0.8, 0.95, 0.95) : vec3(0.94, 0.98, 1.0)) * a, a); }` }))); fallM.renderOrder = 4; fallM.visible = false; group.add(fallM);

  const v3 = (u, a) => u.value.set(a[0], a[1], a[2]);
  let L = null, tex = null, want = '', next = null;
  /** a painting: fetched (feed.js) + decoded off the page's own thread, so putting it on the GPU is all a frame ever pays (`chip` = view.js: one thing a frame) (an old phone: a plain picture) */
  async function load(file, small = false) {
    const buf = await feed.get(`sky/${file}`); if (!buf || gone) return null; const blob = new Blob([buf], { type: 'image/webp' }); let img;
    try { img = await createImageBitmap(blob); } catch { const url = URL.createObjectURL(blob); img = new Image(); img.src = url; try { await img.decode(); } catch { return null; } finally { URL.revokeObjectURL(url); } }
    const t = new THREE.Texture(img); t.flipY = false; t.generateMipmaps = small; t.magFilter = THREE.LinearFilter; t.minFilter = small ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true;
    await chip(t); if (img.close) img.close(); if (gone) { t.dispose(); return null; } return t;
  }
  let gone = false; const drop = t => { if (t) { t.dispose(); if (t.bolts) t.bolts.dispose(); } };
  /** a zone's painting — and with STORM WORLD's its three bolts: fetched, shown and freed together (no bolts = the clouds alone) */
  const paint = l => (l.fall !== 2 ? load(l.sky) : Promise.all([load(l.sky), load('bolts.webp', true)]).then(([t, b]) => { if (t) t.bolts = b; else drop(b); return t; }));
  const storm = createStorm({ every, soft: reduced }); let strikeU = 0;
  return {
    group, glow, skyU, storm,
    /** (warm: what falls is drawn once, hidden or not) */
    warm(on) { fallM.visible = on || !!(L && L.fall); },
    /** a look: its colours at once, its painting at once too when it was made ready (ready) — else when it is here; the old one is freed → a promise */
    look(l) {
      L = l; v3(gU.uA, l.road[0]); v3(gU.uB, l.road[1]); v3(gU.uC, l.road[2]); v3(gU.uD, l.road[3]); v3(gU.uSeam, l.seam); v3(gU.uMid, l.mid); v3(rU.uRail, l.rail); v3(rU.uTube, l.railGlow); v3(skyU.uBelow, l.below);
      skyU.uRow.value = l.row; skyU.uNight.value = l.glow ? 1 : 0; skyU.uStar.value = l.star; skyU.uStreak.value = l.streak; gU.uThin.value = l.thin; gU.uSnow.value = l.fall === 1 ? 1 : 0; fU.uRain.value = l.fall === 2 ? 1 : 0; fg.instanceCount = l.fall === 1 ? 40 : FALL; fallM.visible = !!l.fall; skyU.uCloud.value.set(0, 0, 0, 0); gU.uStorm.value = 0;
      if (want === l.sky) return Promise.resolve();
      want = l.sky; skyU.uHave.value = 0;
      const mine = next && next.sky === l.sky && !next.bad ? next : { sky: l.sky, p: paint(l), t: null }; if (next && next !== mine) next.p.then(drop); next = null;
      const put = t => { if (want !== l.sky || gone) { drop(t); return; } if (!t) return; const old = tex; tex = t; skyU.tSky.value = t; skyU.tBolt.value = t.bolts || null; skyU.uHave.value = 1; if (old && old !== t) drop(old); };
      if (mine.t) { put(mine.t); return Promise.resolve(); }
      return mine.p.then(put);
    },
    /** THE NEXT ZONE's painting, made ready while this one is played (only these two are ever on the phone; one that failed is asked for again at the change) */
    ready(l) { if (!l || l.sky === want) return Promise.resolve(true); if (next && next.sky === l.sky && !next.bad) return next.p; if (next) next.p.then(drop); const n = next = { sky: l.sky, p: null, t: null }; return n.p = paint(l).then(t => { n.bad = !t; return (n.t = t); }); },
    has: () => [want, next && next.t ? next.sky : ''],
    /** the crest's row on screen (`top` = the share of the height above it) + the painting's shape for this screen */
    frameSky(top, w, h) { skyU.uTop.value = top; skyU.uAsp.value = w / h; const wide = w / (h * top / L.row * 2); skyU.uWide.value = Math.min(0.96, wide); skyU.uTall.value = Math.min(1, 0.96 / wide); },   // (a wide screen: the whole width, less of its top — never stretched)
    /** ONE FRAME: the army's distance (units), its centre, the clock, the run is over (no bolt behind its end card) */
    frame(dist, cx, time, over = false) {
      const r = dist % ROLL; gU.uRoll.value = r; skyU.uRoll.value = dist % 970; gU.uPulse.value = (time * 14) % 9; gU.uRush.value = (time * 26) % 90;
      const half = skyU.uWide.value / 2; skyU.uPan.value = Math.max(half + 0.01, Math.min(0.99 - half, L.pan + cx * 0.0065));
      // (a strike stands still in the SKY, not on the page: it moves with the clouds when he steers)
      if (L.fall === 2 && skyU.uHave.value) { const K = storm.frame(time, over), wide = skyU.uWide.value; if (K.fresh) strikeU = skyU.uPan.value + (K.x - 0.5) * wide; const x = 0.5 + (strikeU - skyU.uPan.value) / wide, m = K.flip ? -1 : 1, foot = x + (K.kind < 0 ? 0 : m * FOOT[K.kind] * skyU.uTop.value * 0.66 * 0.4583 / skyU.uAsp.value);
        skyU.uCloud.value.set(K.cloud * (K.kind < 0 ? 0.8 : 1), x, foot, K.bolt > 0 && tex && tex.bolts ? 1 : 0); skyU.uStrike.value.set(x, Math.max(0, K.kind), m, K.bolt); gU.uStorm.value = (x < 0.5 ? -1 : 1) * K.cloud; }
      const o = pa.aO.array, off = dist % PYLON; let k = 0;
      for (let i = 0; i < N / 2; i++) { const f = (i - 1) * PYLON - off; for (let s = -1; s <= 1; s += 2) { o[k++] = s; o[k++] = f; o[k++] = 0; } }
      upload(pa.aO, k); pg.instanceCount = N;
    },
    dispose() { gone = true; drop(tex); if (next) next.p.then(drop); for (const g of [ggeo, rail[0], pg, fg, sky.geometry]) g.dispose(); },
  };
}
