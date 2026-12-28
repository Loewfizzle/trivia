// SIDEWAYS — GOLD GEMS ON SCREEN (v13; U1 — THE LEMON GEM: docs/sideways.md "v15 — FAIR GEMS"). LOOK ONLY: the course lays the gems (course.js),
// the engine grabs them (engine.js#gemStep); this draws each where the rules have it, THE SIZE IT COUNTS: never wider than GEM.touchCm. U2 — THE 3D GEM:
// six big sides in four flat golds, a dark outline (its own mesh — no draw call more), a soft lemon halo, a shine that sweeps over it. THE GRAB: gone
// on that very tick — `onGrab` (fx.gem's burst + the chime) + a "+1" from the spot. Nothing allocated in a frame.
import { FP, DS, RING, A16, GEMS, GEM } from './tuning.js';

const MAX = 4, MASK = RING - 1, RAD_A = Math.PI * 2 / A16, TAU = Math.PI * 2;
/** the look (m · s): the girdle's radius, the crown's + the pavilion's height, how high it hovers, its bob, its spin (rad / s), the halo's + the
 *  pool's size, the window drawn (behind · ahead of your car), THE GRAB's "+1" (its life, its rise, its size) */
/** (`tilt` — its axis tipped up the screen, square to the camera's look — the camera never turns: the gem shows its PROFILE, crown + point, as it spins)
 *  (THE GRAB's "+1" rides with YOUR car — `plusUp` m over it, `plusAhead` m up the road — so it stays on the picture as you drive on) */
export const GEM_LOOK = Object.freeze({ r: GEM.touchCm / 100, z: 0.68, rt: 0.6, top: 0.78, bottom: 1.75, y: 1.4, bob: 0.1, spin: TAU / 2.4, halo: 7, pool: 5.4, back: 30, ahead: 210, plus: 1.05, rise: 3, plusW: 6.5, plusUp: 3.4, plusAhead: 4, tilt: -0.8 });

/** U2 — THE CUT: six big sides, a flat top, a crown, a deep point; longer one way than the other, so it is SEEN to turn. Its longest corner = GEM.touchCm.
 *  `aB` the distance to a side's own edges (never a triangle's diagonal) · `aF` 0 | 1 the side's step (every second one darker) · 2 the flat top · −1 the hull */
export function gemGeometry(THREE) {
  const n = 6, L = GEM_LOOK, R = L.r / Math.hypot(Math.cos(TAU / 12), Math.sin(TAU / 12) * L.z), P = [], F = [], B = [], H = [];
  const at = (k, y, i) => { const a = (i + 0.5) / n * TAU; return [Math.cos(a) * R * k, y, Math.sin(a) * R * k * L.z]; };
  // (e: which corners' opposite edges are real)
  const tri = (a, b, c, e, f) => {
    const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), nn = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    if (nn[0] * (a[0] + b[0] + c[0]) + nn[1] * (a[1] + b[1] + c[1]) + nn[2] * (a[2] + b[2] + c[2]) < 0) { [b, c] = [c, b]; e = [e[0], e[2], e[1]]; }
    P.push(...a, ...b, ...c); H.push(...a, ...c, ...b); F.push(f, f, f);
    for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) B.push((k === j ? 1 : 0) + (e[j] ? 0 : 9));
  };
  for (let i = 0; i < n; i++) {
    const a = at(L.rt, L.top, i), b = at(L.rt, L.top, i + 1), c = at(1, 0, i), d = at(1, 0, i + 1);
    tri([0, L.top, 0], a, b, [1, 0, 0], 2);
    tri(a, c, d, [1, 0, 1], i & 1); tri(a, d, b, [1, 1, 0], i & 1);
    tri(c, d, [0, -L.bottom, 0], [1, 1, 1], 1 - (i & 1));
  }
  P.push(...H); for (let i = H.length / 3; i > 0; i--) { F.push(-1); B.push(9, 9, 9); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('aB', new THREE.Float32BufferAttribute(B, 3));
  g.setAttribute('aF', new THREE.Float32BufferAttribute(F, 1));
  g.computeVertexNormals();
  return g;
}

/** THE LIGHT: one, fixed, upper left (it never turns with the gem) · the steps: an even side is amber | gold | pale, an odd one a step darker (shade | amber):
 *  two neighbours never share a tone, at most two sides are pale, an amber one shows at every angle (tests/sideways-gem.test.mjs counts them) */
export const GEM_LIGHT = Object.freeze({ dir: Object.freeze([-0.627, 0.477, 0.615]), lo: -0.45, lo2: 0.49, hi: 0.685 });
/** a side's tone (0 #993C00 · 1 #E68000 · 2 #FFCC17 · 3 #FFE98A) — `k` = its normal · the light, `point` = it runs to the point (GEM_V says the same) */
export const toneOf = (f, k, point) => (f > 1.5 ? 3 : f > 0.5 ? (k < GEM_LIGHT.lo2 ? 0 : 1) : k < GEM_LIGHT.lo ? 1 : point && k > GEM_LIGHT.hi ? 3 : 2);
const gl = x => x.toFixed(3);
// (THE OUTLINE — `aF` −1: its hull keeps the circle's full size; the gem inside it is drawn 2 pt smaller, at any distance)
const GEM_V = `attribute float aF; attribute vec3 aB; varying vec3 vB; varying vec3 vW; varying float vT;
void main() {
  mat4 m = modelMatrix * instanceMatrix; vec4 q = projectionMatrix * viewMatrix * (m * vec4(0.0, 0.0, 0.0, 1.0));
  float o = aF < 0.0 ? 0.0 : min(0.34, 0.0050 * q.w / projectionMatrix[1][1]), k = dot(normalize(mat3(m) * normal), vec3(${GEM_LIGHT.dir.map(gl).join(', ')}));
  vB = aB; vT = aF < 0.0 ? -1.0 : aF > 1.5 ? 3.0 : aF > 0.5 ? step(${gl(GEM_LIGHT.lo2)}, k) : k < ${gl(GEM_LIGHT.lo)} ? 1.0 : normal.y < 0.0 && k > ${gl(GEM_LIGHT.hi)} ? 3.0 : 2.0;
  vec4 w = m * vec4(position - normalize(position) * o, 1.0); vW = w.xyz - m[3].xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
// four flat tones, a thin pale edge between the sides, a white shine that crosses it in under 0.4 s every 2 s; the glow twin: the same tones, faint + tight
const GEM_F = `uniform float uT; uniform float uNight; uniform float uGlow; varying vec3 vB; varying vec3 vW; varying float vT;
void main() {
  if (vT < -0.5) { gl_FragColor = vec4(uGlow > 0.5 ? vec3(0.0) : vec3(0.165, 0.094, 0.22), 1.0); return; }
  vec3 c = vT < 0.5 ? vec3(0.6, 0.235, 0.0) : vT < 1.5 ? vec3(0.902, 0.502, 0.0) : vT < 2.5 ? vec3(1.0, 0.8, 0.09) : vec3(1.0, 0.914, 0.541);
  float m = min(vB.x, min(vB.y, vB.z)), w = fwidth(m), e = 1.0 - smoothstep(w * 0.7, w * 1.7, m), s = dot(vW, vec3(0.75, 0.15, 0.6)) - fract(uT * 0.5) * 26.0 + 2.6, sh = exp(-s * s * 7.0);
  if (uGlow > 0.5) { gl_FragColor = vec4(c * mix(0.03, 0.1, uNight) + vec3(1.0, 0.9, 0.6) * sh * mix(0.2, 0.35, uNight), 1.0); return; }
  c = mix(c, vec3(1.0, 0.94, 0.66), e * 0.62); gl_FragColor = vec4(mix(c, vec3(1.0, 1.0, 0.94), sh * 0.8), 1.0);
}`;
// a billboard round the instance's place (its spin never turns it): THE HALO + its turning star · THE "+1"
const BB_V = `uniform float uSize; varying vec2 vUv; void main() { vUv = uv; vec4 c = viewMatrix * modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.xy += position.xy * uSize; gl_Position = projectionMatrix * c; }`;
const HALO_F = `uniform float uT; uniform float uNight; varying vec2 vUv;
void main() {
  vec2 p = vUv * 2.0 - 1.0, q = p - vec2(-0.16, 0.2); float d = length(p);
  float f = uT > 0.0 ? pow(max(0.0, sin(uT * 3.14159)), 10.0) : 0.35;
  float star = (exp(-abs(q.x) * 42.0) * exp(-abs(q.y) * 6.0) + exp(-abs(q.y) * 42.0) * exp(-abs(q.x) * 6.0)) * f;
  float k = exp(-d * d * mix(7.0, 11.0, uNight)) * mix(0.16, 0.2, uNight) * (1.0 - smoothstep(0.65, 1.0, d));
  vec3 col = vec3(1.0, 0.93, 0.36) * k + vec3(1.0) * star;
  if (k + star < 0.004) discard;
  gl_FragColor = vec4(col, 1.0);
}`;
const PLUS_F = `uniform sampler2D tP; uniform float uA; varying vec2 vUv; void main() { vec4 c = texture2D(tP, vUv); if (c.a * uA < 0.01) discard; gl_FragColor = vec4(c.rgb, c.a * uA); }`;
const POOL_V = `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }`;
const POOL_F = `uniform float uNight; varying vec2 vUv; void main() { float d = length(vUv * 2.0 - 1.0), k = exp(-d * d * 4.5) * (1.0 - smoothstep(0.7, 1.0, d));
  gl_FragColor = uNight > 0.5 ? vec4(1.0, 0.88, 0.28, k * 0.4) : vec4(0.1, 0.06, 0.12, k * 0.42); }`;

/** the "+1" picture (canvas — made behind the opening: the display font is in by then) */
function plusTexture(THREE) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 160;
  const x = cv.getContext('2d');
  x.font = '900 128px Orbitron, "Chakra Petch", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  x.lineWidth = 16; x.strokeStyle = 'rgba(40, 16, 0, 0.9)'; x.strokeText('+1', 128, 84);
  const gr = x.createLinearGradient(0, 30, 0, 140); gr.addColorStop(0, '#fff6d0'); gr.addColorStop(0.45, '#ffd04a'); gr.addColorStop(1, '#ff9a10');
  x.fillStyle = gr; x.fillText('+1', 128, 84);
  return new THREE.CanvasTexture(cv);   // (raw: the view's own shaders write their colours as they are)
}

export function createGems(THREE, { scene, ride, nightU, reduced = false, onGrab = null }) {
  const geo = gemGeometry(THREE), tU = { value: 0 };
  const mat = glow => new THREE.ShaderMaterial({ vertexShader: GEM_V, fragmentShader: GEM_F, uniforms: { uT: tU, uNight: nightU, uGlow: { value: glow } } });
  const gem = new THREE.InstancedMesh(geo, mat(0), MAX), gemGlow = new THREE.InstancedMesh(geo, mat(1), MAX);
  gemGlow.instanceMatrix = gem.instanceMatrix;
  const quad = new THREE.PlaneGeometry(1, 1);
  const haloM = new THREE.ShaderMaterial({ vertexShader: BB_V, fragmentShader: HALO_F, uniforms: { uT: tU, uNight: nightU, uSize: { value: GEM_LOOK.halo } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const halo = new THREE.InstancedMesh(quad, haloM, MAX);   // (no twin in the glow's pass: the gem's own blooms)
  halo.instanceMatrix = gem.instanceMatrix;
  const pool = new THREE.InstancedMesh(new THREE.PlaneGeometry(GEM_LOOK.pool, GEM_LOOK.pool).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ vertexShader: POOL_V, fragmentShader: POOL_F, uniforms: { uNight: nightU }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), MAX);
  const plusU = { tP: { value: null }, uA: { value: 0 }, uSize: { value: GEM_LOOK.plusW } };
  const plus = new THREE.InstancedMesh(quad, new THREE.ShaderMaterial({ vertexShader: BB_V, fragmentShader: PLUS_F, uniforms: plusU, transparent: true, depthWrite: false, depthTest: false }), 1);
  for (const m of [gem, halo, pool, plus]) { m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); }
  gem.renderOrder = 3; halo.renderOrder = 6; pool.renderOrder = 3; plus.renderOrder = 9;
  ride(gemGlow, gem, false);
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1);
  /** GR: the gems grabbed (their indices — a small ring) · ST: [0] the grabs seen · [1] the "+1"'s start (s, −1 none) · [2..4] its place · [5] drawn */
  const GR = new Int32Array(8).fill(-1), ST = new Float64Array(6), PW = new Float64Array(3);
  let grN = 0;
  ST[1] = -1;
  /** gem g's place (three's axes) → PW; false = not on the built road */
  function placeOf(C, g) {
    const s = g & (GEMS - 1), a = C.gA[s], i = Math.floor(a / DS);
    if (i + 1 >= C.n || i <= C.n - RING) return false;
    const m = i & MASK, m1 = (i + 1) & MASK, f = (a - i * DS) / DS, h = (C.ph[m] + C.pc[m] * f) * RAD_A, lat = C.gL[s] / FP;
    PW[0] = (C.px[m] + (C.px[m1] - C.px[m]) * f) / FP + lat * Math.cos(h); PW[2] = -((C.py[m] + (C.py[m1] - C.py[m]) * f) / FP - lat * Math.sin(h));
    return true;
  }
  const grabbed = g => { for (let i = 0; i < GR.length; i++) if (GR[i] === g) return true; return false; };
  return {
    /** ONE FRAME: the course drawn (`C`), the drawn record `d` (its `X` map: your car's sample · the grabs · the latest grabbed gem), the clock (s) */
    frame(C, d, X, now) {
      tU.value = reduced ? 0 : now;
      let n = 0;
      if (C && C.gA && C.T && C.T.gem) {
        const gm = d[X.gm] || 0;
        if (gm < ST[0]) { GR.fill(-1); grN = 0; ST[1] = -1; }
        if (gm > ST[0]) {
          const g = d[X.gg] | 0;
          GR[grN++ & 7] = g;
          ST[1] = now;
          if (placeOf(C, g) && onGrab) onGrab(PW[0], GEM_LOOK.y, PW[2]);
        }
        ST[0] = gm;
        const you = d[X.idx] * DS, lo = you - GEM_LOOK.back * FP, hi = you + GEM_LOOK.ahead * FP;
        for (let g = C.gN > GEMS ? C.gN - GEMS : 0; g < C.gN && n < MAX; g++) {
          const a = C.gA[g & (GEMS - 1)];
          if (a < lo || a > hi || grabbed(g) || !placeOf(C, g)) continue;
          const y = GEM_LOOK.y + (reduced ? 0 : GEM_LOOK.bob * Math.sin(now * 2.2 + g * 1.7));
          V.set(PW[0], y, PW[2]); E.set(GEM_LOOK.tilt, (reduced ? 0.4 : GEM_LOOK.spin) * now + g * 1.3, 0); Q.setFromEuler(E); M4.compose(V, Q, S1); gem.setMatrixAt(n, M4);
          V.set(PW[0], 0.05, PW[2]); M4.compose(V, Q.identity(), S1); pool.setMatrixAt(n, M4);
          n++;
        }
      }
      gem.count = n; gemGlow.count = n; halo.count = n; pool.count = n; ST[5] = n;
      if (n) { gem.instanceMatrix.needsUpdate = true; pool.instanceMatrix.needsUpdate = true; }
      // THE GRAB's "+1": over YOUR car, a little ahead (it rides with you), rising (still under reduced motion), fading out over its last half
      const u = ST[1] >= 0 ? (now - ST[1]) / GEM_LOOK.plus : 2;
      if (u >= 0 && u < 1 && plusU.tP.value) {
        const hh = d[X.h], up = GEM_LOOK.plusUp + (reduced ? 0 : GEM_LOOK.rise * (1 - (1 - u) * (1 - u)));
        V.set(d[X.x] + Math.sin(hh) * GEM_LOOK.plusAhead, up, -(d[X.y] + Math.cos(hh) * GEM_LOOK.plusAhead)); M4.compose(V, Q.identity(), S1); plus.setMatrixAt(0, M4);
        plus.instanceMatrix.needsUpdate = true; plus.count = 1; plusU.uA.value = u < 0.5 ? 1 : 1 - (u - 0.5) * 2; plusU.uSize.value = GEM_LOOK.plusW * (reduced ? 1 : 0.7 + 0.3 * Math.min(1, u * 6));
      } else plus.count = 0;
    },
    /** EVERY PROGRAM COMPILED BEHIND THE OPENING: a gem + its halo, pool + a "+1" stand in front of the start line for the warm frames */
    prime(on, x, z) {
      if (on && !plusU.tP.value) plusU.tP.value = plusTexture(THREE);
      const k = on ? 1 : 0;
      if (on) { V.set(x, GEM_LOOK.y, z - 16); M4.compose(V, Q.identity(), S1); gem.setMatrixAt(0, M4); pool.setMatrixAt(0, M4); plus.setMatrixAt(0, M4); gem.instanceMatrix.needsUpdate = true; pool.instanceMatrix.needsUpdate = true; plus.instanceMatrix.needsUpdate = true; plusU.uA.value = 1; }
      gem.count = k; gemGlow.count = k; halo.count = k; pool.count = k; plus.count = k;
    },
    reset() { GR.fill(-1); grN = 0; ST.fill(0); ST[1] = -1; gem.count = 0; gemGlow.count = 0; halo.count = 0; pool.count = 0; plus.count = 0; },
    /** the tests' eyes: gems drawn · the grabs seen · the "+1"'s start */
    state: () => ({ drawn: ST[5], grabs: ST[0], plus: ST[1] }),
  };
}
