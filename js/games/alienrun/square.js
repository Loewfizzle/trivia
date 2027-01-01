// THE ALIEN RUNNER — TIMES SQUARE (R9 — docs/alienrun.md "TIMES SQUARE"): the giant screen at its end + the screens beside the road, which show HIM, live; the crowd; the red steps; the beam.
// A VIEW by meters like the city round it (city.js draws the sky, the ground, the walls, the props). What stands where: places.js#squarePlan. Every color: colors.js#SQUARES.
// THE LIVE PICTURE: he alone, once more, from the front, into one small picture every second frame; every screen reads it. The score is numbers read from one small picture of digits: nothing is painted in a run.
import * as THREE from 'three';
import { SQUARES } from './colors.js';
import { SQUARE, giantAt, giantOn, squarePlan, LIFT } from './places.js';
import { hx, v3, own, CEL, U, many, still, over, celMat } from './look.js';
import { forge, box, tube, ball } from './forge.js';

const H = Math.PI / 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), smooth = x => { const u = clamp(x); return u * u * (3 - 2 * u); }, mix = (a, b, k) => a + (b - a) * k;
const glsl = h => `vec3(${hx(h).map(v => v.toFixed(4)).join(', ')})`;
/** the live picture: its pixels, how far before him its camera stands · the giant screen (m) · a side screen: wide, tall, its foot, how far it is turned toward him, where its middle stands */
const PIC = [256, 320], FRONT = 4.2, GIANT = { w: 17.5, h: 22, top: 27.5 }, SIDE = { w: 7, h: 9, y: 5, turn: 35 * Math.PI / 180, x: 9, see: 74 };
const GLYPHS = '0123456789BEST+ ', BLANK = 15, ROW = 7, LINE = 11;

/** the color of the sky behind a place of the screen: what comes out of the distance comes out of it (city.js sets the three) */
export const SKY = { uSkyH: { value: new THREE.Vector2(844, 281) }, uTop: { value: new THREE.Vector3() }, uHaze: { value: new THREE.Vector3() } };
export const SKY_AT = 'uniform vec2 uSkyH; uniform vec3 uTop; uniform vec3 uHaze; vec3 skyAt(float px) { float y = uSkyH.x - gl_FragCoord.y / px; return mix(uHaze, uTop, smoothstep(0.02, 0.95, clamp((uSkyH.y - y) / uSkyH.y, 0.0, 1.0))); }';

// ---------------------------------------------------------------- THE SCREENS: one draw. aQ = (what it shows: 0 the giant one, 1 2 3 him in three crops, 4 5 a wave · its own number · how much of it is there · 0)
const SCREEN_V = 'attribute vec4 aQ; varying vec4 vQ; varying vec2 vP; varying vec2 vS; varying float vD; void main() { vQ = aQ; vS = vec2(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz)); vP = (position.xy + 0.5) * vS; vec4 v = viewMatrix * instanceMatrix * vec4(position, 1.0); vD = -v.z; gl_Position = projectionMatrix * v; }';
const screenF = L => `${CEL} ${SKY_AT} uniform sampler2D tHim; uniform sampler2D tNum; uniform float uPx; uniform float uRow[${ROW}]; uniform float uBest[${LINE}]; uniform vec4 uN; varying vec4 vQ; varying vec2 vP; varying vec2 vS; varying float vD;
// uN = (how many digits the score has, how many signs the line under it, the + 500, all screens show him)
float sign1(float g, vec2 q) { return texture2D(tNum, vec2((g + clamp(q.x, 0.02, 0.98)) / 16.0, q.y)).r; }
vec4 him(vec2 q) { return q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0 ? vec4(0.0, 0.0, 0.0, 1.0) : texture2D(tHim, q); }
void main() {
  vec2 p = vP, q = p / vS; float px = fwidth(p.y) + 1e-4, kind = vQ.x; vec3 c;
  float band = 0.5 + 0.5 * sin(q.y * (kind < 0.5 ? 9.0 : 6.5) - uT * 0.8 + q.x * 1.2 + vQ.y), bw = fwidth(band) + 0.03; vec3 back = mix(${glsl(L.bandLow)}, ${glsl(L.band)}, (smoothstep(0.30 - bw, 0.30 + bw, band) + smoothstep(0.66 - bw, 0.66 + bw, band)) * 0.5 * (0.45 + 0.55 * smoothstep(1.0, 0.1, q.y)));
  float g = 0.10, pic = max(uN.w, step(kind, 3.5));
  if (kind < 0.5) { // THE GIANT ONE: his score, his best, him
    float y = vS.y - p.y - vQ.w * 7.0, x = p.x - vS.x * 0.5; c = back; float a = uN.z; vec2 h = vec2(x / 11.2 + 0.5, (p.y - 0.1) / mix(14.0, 12.0, a)); vec4 m = him(h); c = mix(m.rgb + c * m.a, c, smoothstep(0.0, 0.12, vQ.w));   // (vQ.w: his ship comes: the score + the 500 move down from under it, and he leaves this one screen, or he would rise in front of himself)
   
    vec2 k = vec2(x / 2.95 + uN.x * 0.5, 1.0 - (y - 0.95) / 4.95); if (k.x > 0.0 && k.x < uN.x && k.y > 0.0 && k.y < 1.0) { int i = int(floor(k.x)); float t = sign1(uRow[i], vec2(fract(k.x), k.y)); c = mix(c, ${glsl(L.digit)}, t); g += t * 0.16; }
    k = vec2(x / 1.36 + uN.y * 0.5, 1.0 - (y - 6.35) / 2.3); if (a < 0.5 && k.x > 0.0 && k.x < uN.y && k.y > 0.0 && k.y < 1.0) { int i = int(floor(k.x)); float t = sign1(uBest[i], vec2(fract(k.x), k.y)); c = mix(c, ${glsl(L.best)}, t); }
    if (a > 0.0) { float z = mix(0.6, 1.0, a); k = vec2(x / (2.75 * z) + 2.0, 1.0 - (y - 6.2) / (4.5 * z)); if (k.x > 0.0 && k.x < 4.0 && k.y > 0.0 && k.y < 1.0) { float n = floor(k.x), t = sign1(n < 0.5 ? 14.0 : n < 1.5 ? 5.0 : 0.0, vec2(fract(k.x), k.y)); c = mix(c, ${glsl(L.plus)}, t * smoothstep(0.0, 0.3, a)); g += t * 0.3 * a; } }
  } else if (pic > 0.5) { // him: his face · down to his belt · a little from below, larger than the screen
    vec2 h = (q - 0.5) * vec2(vS.x / vS.y * 1.25, 1.0); float w = kind > 3.5 ? kind - 3.0 : kind; h = w < 1.5 ? h * 0.50 + vec2(0.5, 0.66) : w < 2.5 ? h * 0.80 + vec2(0.5, 0.56) : vec2(-h.x, h.y) * 0.62 + vec2(0.46, 0.64); vec4 m = him(h); c = m.rgb + back * m.a; }
  else { float w = sin(q.y * 5.0 + sin(q.x * 3.2 + uT * 0.55 + vQ.y) * 1.3 - uT * 0.7), w2 = sin(q.x * 3.5 - q.y * 2.5 + uT * 0.5 + vQ.y * 2.0), e = fwidth(w) + 0.02, e2 = fwidth(w2) + 0.02; c = mix(${glsl(L.bandLow)}, ${glsl(L.wave3)}, smoothstep(-0.5 - e, -0.5 + e, w)); c = mix(c, ${glsl(L.wave)}, smoothstep(0.1 - e, 0.1 + e, w)); c = mix(c, ${glsl(L.wave2)}, smoothstep(0.35 - e2, 0.35 + e2, w2) * smoothstep(-0.5 - e, -0.5 + e, w) * 0.85); }
  // the frame; it comes out of the haze, then it lights up
  vec2 d = min(p, vS - p); float b = kind < 0.5 ? 0.42 : 0.26, f = 1.0 - smoothstep(b - px, b + px, min(d.x, d.y)); g *= (1.0 - f) * smoothstep(0.5, 1.0, vQ.z); c = mix(c * smoothstep(0.35, 1.0, vQ.z), ${glsl(L.frame)}, f);
  float here = smoothstep(0.0, 0.55, vQ.z); gl_FragColor = vec4(mix(skyAt(uPx), c, here), g * here); }`;

// ---------------------------------------------------------------- THE CROWD: one body, three builds (tall, broad, small); aP = (its own number, its build, how far its arms are up, blue or violet)
const person = () => { const out = [], add = (g, k, at, o = {}) => out.push([g, 0xffffff, { at, k, ...o }]);
  add(ball(0.155, 7, 5), 4, [0, 1.58, 0]); add(ball(0.17, 6, 4), 3, [0, 1.63, -0.05], { size: [1.1, 0.95, 1.1] }); add(ball(1, 7, 5), 5, [0, 1.17, 0], { size: [0.265, 0.34, 0.17] }); add(tube(0.185, 0.175, 0.34, 6, true), 5, [0, 0.84, 0], { size: [1.1, 1, 0.85] });
  for (const s of [-1, 1]) { add(tube(0.1, 0.08, 0.78, 5, true), 5, [s * 0.1, 0.39, 0]); add(tube(0.066, 0.052, 0.56, 5, true), s < 0 ? 1 : 2, [s * 0.285, 1.1, 0]); add(ball(0.065, 4, 3), s < 0 ? 1 : 2, [s * 0.285, 0.8, 0]); }
  const g = forge(out); g.deleteAttribute('aC'); return g; };
const CROWD_V = `attribute float aK; attribute vec4 aP; uniform float uT; varying vec3 vN; varying vec3 vW; varying float vD; varying float vB; varying float vY;
void main() { vec3 p = position, n = normal; float b = aP.y, wide = b < 0.5 ? 0.94 : b < 1.5 ? 1.32 : 1.0, head = b < 0.5 ? 0.95 : b < 1.5 ? 1.0 : 1.22, up = aP.z, t = uT * (5.5 + aP.x * 2.5) + aP.x * 40.0;
  if (aK > 0.5 && aK < 2.5) { float s = aK < 1.5 ? -1.0 : 1.0, a = s * up * (2.55 + 0.32 * sin(t + s)), c = cos(a), q = sin(a); vec2 o = vec2(0.25 * s, 1.37); p.xy -= o; p.xy = mat2(c, q, -q, c) * p.xy; n.xy = mat2(c, q, -q, c) * n.xy; p.xy += o; p.x += s * (wide - 1.0) * 0.2; }
  else if (aK > 2.5 && aK < 4.5) { if (aK < 3.5 && fract(aP.x * 7.0) < 0.45) p = vec3(0.0, 1.5, 0.0); p.y -= 1.45; p *= head; p.y += 1.45; } else p.xz *= wide;
  p.y += up * 0.09 * abs(sin(t * 0.5)); vec4 w = instanceMatrix * vec4(p, 1.0); vW = w.xyz; vN = mat3(instanceMatrix) * n; vB = aP.w; vY = position.y; vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; }`;
const crowdF = L => `${CEL} uniform vec3 uEye; varying vec3 vN; varying vec3 vW; varying float vD; varying float vB; varying float vY;
void main() { vec3 n = normalize(vN), v = normalize(uEye - vW); float r = 1.0 - max(dot(n, v), 0.0), w = fwidth(r) + 0.02, side = -sign(vW.x), lit = n.x * side * 0.55 + n.y * 0.75 + 0.15; vec3 rim = mix(${glsl(L.rim)}, ${glsl(L.rim2)}, vB), c = ${glsl(L.crowd)}; c = mix(c, rim * 0.34 + c * 0.6, smoothstep(0.30, 0.36, lit) * 0.75 * smoothstep(0.2, 1.1, vY)); c = mix(c, rim, smoothstep(0.52 - w, 0.52 + w, r) * smoothstep(0.02, 0.22, lit) * smoothstep(0.25, 1.0, vY)); gl_FragColor = vec4(mix(c, uFogC, 0.75 * smoothstep(uFog.x * 0.5, uFog.y, vD)), 0.0); }`;

/** the red steps, their foot at z = 0, the landing behind them */
const stepsShape = L => { const S = SQUARE, d = S.run / S.n, h = S.rise / S.n, W = S.half * 2, P = (w, hh, dd, c, at, glow = 0) => [box(w, hh, dd, 0), c, { at, glow }], out = [];
  // (lit in the middle, a step darker toward each side: close up they would be flat stripes)
  const dark = (c, k) => [16, 8, 0].reduce((v, b) => v | Math.round((c >> b & 255) * k) << b, 0), BANDS = [[0, 4.2, 1], [-3.05, 1.9, 0.8], [3.05, 1.9, 0.8], [-5, 2, 0.62], [5, 2, 0.62]];
  for (let i = 0; i < S.n; i++) for (const [x, w, k] of BANDS) { const y = h * (i + 1), z = -i * d; out.push(P(w, y - 0.03, d, dark(L.riser, k), [x, (y - 0.03) / 2, z - d / 2], 0.02), P(w, 0.03, d, dark(L.step, k), [x, y - 0.015, z - d / 2], 0.1 * k), P(w, 0.055, 0.075, dark(L.lip, k), [x, y - 0.02, z - 0.03], 0.12 * k)); }
  out.push(P(W, S.rise - 0.02, S.deep, L.riser, [0, S.rise / 2 - 0.01, -S.run - S.deep / 2], 0.02), P(W, 0.02, S.deep, L.landing, [0, S.rise - 0.01, -S.run - S.deep / 2], 0.02));
  for (let i = 1; i < 5; i++) out.push(P(W, 0.022, 0.05, L.landingS, [0, S.rise - 0.009, -S.run - i * 3.2], 0.02)); for (const x of [-4, -2, 0, 2, 4]) out.push(P(0.05, 0.022, S.deep, L.landingS, [x, S.rise - 0.009, -S.run - S.deep / 2], 0.02)); return out; };

/** the digits + BEST, drawn once, before the first run, after their font is there */
async function signs() {
  const c = document.createElement('canvas'), W = 64, T = 104; c.width = W * 16; c.height = T; const x = c.getContext('2d'), font = getComputedStyle(document.documentElement).getPropertyValue('--font-num').trim() || 'sans-serif', f = s => `700 ${s}px ${font}`;
  try { await Promise.race([document.fonts.load(f(100), GLYPHS), new Promise(r => setTimeout(r, 3000))]); } catch { /* the next font in the list */ }
  x.fillStyle = '#000'; x.fillRect(0, 0, c.width, T); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = f(100); const m = x.measureText('0'), tall = m.actualBoundingBoxAscent || 70, size = 100 * (T - 10) / tall; x.font = f(size);
  for (let i = 0; i < 15; i++) { const w = x.measureText(GLYPHS[i]).width, k = Math.min(1, (W - 4) / w); x.setTransform(k, 0, 0, 1, W * (i + 0.5), T - 5); x.fillText(GLYPHS[i], 0, 0); } x.setTransform(1, 0, 0, 1, 0, 0);
  const t = new THREE.CanvasTexture(c); t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t;
}

export async function createSquare(scene, { look = 'night' } = {}) {
  const L = SQUARES[look], F = { on: false, n: 0, all: 0, plus: 0, slide: 0, score: -1, best: -1 };
  const pic = new THREE.WebGLRenderTarget(PIC[0], PIC[1], { samples: 4, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); pic.texture.generateMipmaps = false; const eye = new THREE.PerspectiveCamera(20.5, PIC[0] / PIC[1], 0.4, 12), sunny = new THREE.Vector3(-0.42, 0.62, -0.66).normalize();
  const num = await signs(), uRow = { value: new Float32Array(ROW).fill(BLANK) }, uBest = { value: new Float32Array(LINE).fill(BLANK) }, uN = { value: new THREE.Vector4() };
  const attr = (geo, name, n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); geo.setAttribute(name, a); return a; };
  const sg = new THREE.PlaneGeometry(1, 1), aQ = attr(sg, 'aQ', 14), screens = many(scene, sg, new THREE.ShaderMaterial({ vertexShader: SCREEN_V, fragmentShader: screenF(L), uniforms: own({ ...SKY, tHim: { value: pic.texture }, tNum: { value: num }, uRow, uBest, uN }) }), 14);
  const cg = person(), aP = attr(cg, 'aP', 180), crowd = many(scene, cg, new THREE.ShaderMaterial({ vertexShader: CROWD_V, fragmentShader: crowdF(L), uniforms: own() }), 180);
  const steps = still(new THREE.Mesh(forge(stepsShape(L)), celMat({ shade: [L.landing, L.landingS] }))); scene.add(steps);
  // THE BEAM: the back half of a cone, behind him + the cow (so both keep their own color + their dark line) + the light on the landing; brighter toward its soft edges, thin slow streaks going up
  const beamM = (f, cone) => over(new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: own({ uK: { value: new THREE.Vector4() } }), vertexShader: `uniform vec4 uK; varying vec2 vQ; void main() { vec3 p = position; vQ = uv * 2.0 - 1.0; ${cone ? 'vQ.x = p.x; p.xz *= mix(1.0, uK.y, uv.y);' : ''} gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`, fragmentShader: `uniform vec4 uK; uniform float uT; varying vec2 vQ; float h1(float n) { return fract(sin(n * 127.1) * 43758.5); } void main() { ${f} }` }));
  const sheet = still(new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 32, 1, true, H, Math.PI), beamM(`float u = vQ.y * 0.5 + 0.5, x = vQ.x, a = abs(x); if (a >= 1.0) discard; float in1 = 1.0 - smoothstep(0.80, 1.0, a), e = smoothstep(0.35, 0.84, a), k = (x + 1.0) * 9.0, i = floor(k), s = fract(u * 0.7 - uT * (0.5 + 0.5 * h1(i)) + h1(i + 9.0)), t = smoothstep(0.90, 0.98, s) * (1.0 - smoothstep(0.98, 1.0, s)) * (1.0 - smoothstep(0.02, 0.10, abs(fract(k) - 0.5))); float down = smoothstep(1.0 - uK.z * 1.15, 1.15 - uK.z * 1.15, u); gl_FragColor = vec4(${glsl(L.beam)}, clamp((0.30 + 0.34 * e) * in1 + t * 0.35 * in1, 0.0, 0.8) * uK.x * down);`, true)));
  const pg = new THREE.PlaneGeometry(2, 2); pg.rotateX(-H); const pool = still(new THREE.Mesh(pg, beamM(`float d = length(vQ) * 2.1; gl_FragColor = vec4(${glsl(L.beam)}, ((0.26 + 0.34 * smoothstep(0.5, 0.86, d)) * (1.0 - smoothstep(0.88, 1.0, d)) + 0.20 * smoothstep(0.88, 1.0, d) * (1.0 - smoothstep(0.9, 2.1, d))) * uK.x * smoothstep(0.7, 1.0, uK.z));`))); sheet.renderOrder = -2; pool.renderOrder = -3.5; scene.add(sheet, pool);
  const loose = [steps, sheet, pool]; for (const m of loose) m.visible = false;

  const E = new THREE.Euler(), Q = new THREE.Quaternion(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), MX = new THREE.Matrix4(), put = (k, x, y, z, ry, sx, sy, sz) => { MX.compose(V1.set(x, y, z), Q.setFromEuler(E.set(0, ry, 0)), V2.set(sx, sy, sz)); MX.toArray(k.a, k.n * 16); return k.n++; };
  const PL = { course: null }, plan = course => { if (PL.course !== course) Object.assign(PL, squarePlan(course), { course }); return PL; };
  const digits = (out, from, v) => { let n = 1, q = v; while (q > 9) { q = Math.floor(q / 10); n++; } for (let i = n - 1, r = v; i >= 0; i--) { if (from + i < out.length) out[from + i] = r % 10; r = Math.floor(r / 10); } return n; };
  const wasSun = new THREE.Vector3(), wasEye = new THREE.Vector3(), cam = { y: 1.16, x: 0 };
  return {
    F, pic, screens, crowd, steps, plan,
    /** the score + the best on the giant screen; plus = the + 500 (0 … 1) · slide = his ship is coming (0 … 1) */
    say(score, best, plus, slide = 0) { uN.value.z = plus; F.slide = slide; if (score !== F.score) { F.score = score; uN.value.x = digits(uRow.value, 0, score); } if (best !== F.best) { F.best = best; const l = uBest.value; if (best > 0) { l[0] = 10; l[1] = 11; l[2] = 12; l[3] = 13; l[4] = BLANK; uN.value.y = 5 + digits(l, 5, best); } else uN.value.y = 0; } },
    /** s = the meter he stands at (New York's) · low = he slides · lift = he rises in the beam */
    draw(course, s, t, dt, beam) {
      F.on = true; const p = plan(course), S = SQUARE, on = giantOn(s), D = giantAt(s); F.all = s >= S.calm ? 1 : 0; uN.value.w = F.all;
      if (on > 0.004) { const k = put(screens, 0, GIANT.top - GIANT.h / 2, -D, 0, GIANT.w, GIANT.h, 1) * 4; aQ.array[k] = 0; aQ.array[k + 1] = 0; aQ.array[k + 2] = on; aQ.array[k + 3] = F.slide; }
      for (const q of p.screens) { const z = s - q.m; if (z < -SIDE.see) break; if (z > 2 || screens.n >= screens.max) continue; const k = put(screens, q.side * SIDE.x, SIDE.y + SIDE.h / 2, z, -q.side * (H - SIDE.turn), SIDE.w, SIDE.h, 1) * 4; aQ.array[k] = q.kind; aQ.array[k + 1] = q.m * 0.37; aQ.array[k + 2] = smooth((z + SIDE.see) / 12); aQ.array[k + 3] = 0; }
      for (const q of p.crowd) { const z = s - q.m; if (z < -72) break; if (z > -1 || crowd.n >= crowd.max) continue; const up = beam ? 1 : smooth((q.when + F.all * 12 + z) / 3.2), k = put(crowd, q.x, 0, z, -q.side * (1.05 + q.r * 0.35), q.tall * (q.body === 2 ? 0.78 : 1), q.tall * (q.body === 2 ? 0.78 : q.body === 1 ? 0.97 : 1.04), q.tall * (q.body === 2 ? 0.78 : 1)) * 4; aP.array[k] = q.r; aP.array[k + 1] = q.body; aP.array[k + 2] = up; aP.array[k + 3] = q.blue; }
      if (screens.n) aQ.needsUpdate = true; if (crowd.n) aP.needsUpdate = true; screens.done(); crowd.done(); steps.visible = s > S.foot - 110; steps.position.set(0, 0, s - S.foot);
    },
    /** the light from the ship: k = how strong, down = how far it has come down, rim = the ship's half width, z = where it stands, y = its foot + its top */
    beam(k, down, rim, z, y0, y1) { sheet.visible = pool.visible = k > 0.01; if (!sheet.visible) return; sheet.position.set(0, (y0 + y1) / 2, z); sheet.scale.set(LIFT.wide, y1 - y0, LIFT.wide * 0.8); sheet.material.uniforms.uK.value.set(k, rim / LIFT.wide, down, 0); pool.position.set(0, y0 + 0.03, z); pool.scale.set(LIFT.wide * 2.1, 1, LIFT.wide * 0.8 * 2.1); pool.material.uniforms.uK.value.set(k, 0, down, 0); },
    /** THE LIVE PICTURE: him alone, from the front (`man` = his group; x, y, z = where he is, floor = how high the ground (or the beam) has lifted him: followed at once, a jump a touch late; low = how deep he slides, size) */
    live(renderer, man, x, y, z, floor, low, size, dt) {
      const k = dt > 0 ? 1 - Math.exp(-dt * 22) : 1; cam.x = mix(cam.x, x, k); cam.y = mix(cam.y, y - floor + mix(1.16, 0.6, low) * size, k); if (dt > 0 && F.n++ & 1) return; eye.position.set(cam.x, floor + cam.y, z - FRONT * size); eye.rotation.set(0, Math.PI, 0); eye.updateMatrixWorld();
      wasSun.copy(U.uSun.value); wasEye.copy(U.uEye.value); const px = U.uPx.value, pt = U.uPt.value, fx = U.uFog.value.x, fy = U.uFog.value.y, ln = U.uLine.value; U.uLine.value = 0; U.uSun.value.copy(sunny); U.uEye.value.copy(eye.position); U.uPx.value = 1; U.uPt.value = 0.0021; U.uFog.value.set(85, 150);
      renderer.setRenderTarget(pic); renderer.setClearColor(0, 1); renderer.clear(); renderer.render(man, eye); renderer.setClearColor(0, 0); renderer.setRenderTarget(null); U.uSun.value.copy(wasSun); U.uEye.value.copy(wasEye); U.uPx.value = px; U.uPt.value = pt; U.uFog.value.set(fx, fy); U.uLine.value = ln;
    },
    hide() { if (!F.on) return; F.on = false; for (const m of loose) m.visible = false; screens.done(); crowd.done(); },
    warm() { put(screens, 0, -40, -20, 0, 1, 1, 1); screens.done(); put(crowd, 0, -40, -20, 0, 1, 1, 1); crowd.done(); for (const m of loose) { m.visible = true; m.position.y = -40; } },
    reset() { F.on = true; F.n = 0; F.score = F.best = -1; this.hide(); cam.x = 0; cam.y = 1.16; },
  };
}
