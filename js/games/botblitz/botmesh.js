// BOT BLITZ — THE BOT, BUILT IN CODE (P1 — docs/botblitz.md "THE BOT"; the owner's concept sheet is the reference): a round glossy body, the glowing band, one
// big glowing eye, stub feet, an antenna with a glowing tip. ONE geometry (≈ 800 triangles), drawn once for the whole army: every bot's place, phase,
// turn and flash are its instance's; the run (bob · roll · the feet) is the vertex shader's. Its shadow and its glow's twin share the same numbers.
import * as THREE from 'three';
import { BEND, SRGB, instanced, still, ADDITIVE } from './glsl.js';

/** the bot's size: the model is 0.82 wide × 1.2 tall; on the causeway it is this much of it (0.44 units wide; a small army's stand bigger: swarm.js#BIG) */
export const BOT_K = 0.54;
const COL = { body: 0x0c98fb, low: 0x0870d8, dark: 0x0a48a8, glow: 0x9ff6ff };
/** pieces merged into one geometry: position · normal · color · aBit (x: the glow 0 / 1 · y: the part 0 body · 1 left foot · 2 right foot · 3 antenna) */
function merge(parts) {
  let n = 0;
  const G = parts.map(p => { const g = p.g.index ? p.g.toNonIndexed() : p.g; n += g.attributes.position.count; return { ...p, g }; });
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), B = new Float32Array(n * 2), k = new THREE.Color();
  let o = 0;
  for (const { g, c, c2, glow = 0, part = 0 } of G) {
    const p = g.attributes.position, m = g.attributes.normal;
    for (let i = 0; i < p.count; i++, o++) {
      P.set([p.getX(i), p.getY(i), p.getZ(i)], o * 3); N.set([m.getX(i), m.getY(i), m.getZ(i)], o * 3);
      k.setHex(c2 != null && p.getY(i) < 0.5 ? c2 : c); C.set([k.r, k.g, k.b], o * 3); B.set([glow, part], o * 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('aBit', new THREE.BufferAttribute(B, 2));
  return g;
}
export function botGeometry() {
  const R = 0.41, Y = 0.57, at = (g, x, y, z) => g.translate(x, y, z);
  const foot = s => { const g = new THREE.SphereGeometry(0.17, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(0.9, 1.05, 1.25); return at(g, 0.19 * s, 0.0, 0.03); };
  const eye = new THREE.SphereGeometry(0.15, 12, 4, 0, Math.PI * 2, 0, Math.PI / 2); eye.scale(1, 0.45, 1); eye.rotateX(Math.PI / 2); at(eye, 0, Y + 0.01, R - 0.045);
  const lid = new THREE.CylinderGeometry(0.17, 0.215, 0.12, 14, 1, true); lid.rotateX(Math.PI / 2); at(lid, 0, Y + 0.01, R - 0.05);
  return merge([
    { g: at(new THREE.SphereGeometry(R, 20, 13), 0, Y, 0), c: COL.body, c2: COL.low },
    { g: at(new THREE.CylinderGeometry(R + 0.006, R + 0.014, 0.125, 20, 1, true), 0, Y + 0.02, 0), c: COL.glow, glow: 1 },
    { g: lid, c: COL.dark }, { g: eye, c: COL.glow, glow: 1 },
    { g: at(new THREE.CylinderGeometry(0.03, 0.075, 0.18, 7, 1, true), 0, Y + R + 0.06, 0), c: COL.dark, part: 3 },
    { g: at(new THREE.SphereGeometry(0.1, 9, 7), 0, Y + R + 0.2, 0), c: COL.glow, glow: 1, part: 3 },
    { g: foot(-1), c: COL.dark, part: 1 }, { g: foot(1), c: COL.dark, part: 2 },
  ]);
}

/** a bot's own numbers → its vertex, in the world (x across · y up · z = −ahead). aP = x, y, ahead, phase · aF = turn, size, flash, tumble */
const XF = /* glsl */`
attribute vec4 aP; attribute vec4 aF; attribute vec2 aBit;
uniform float uTime, uRun, uSmall;
${BEND}
varying float vGlow, vFlash, vLow;
void botAt(inout vec3 p, inout vec3 n) {
  vLow = smoothstep(0.05, 0.92, p.y);   // (the crowd's own shade: a bot is darker towards its feet — each stands apart from the next)
  float ph = uTime * 12.5 + aP.w, s = sin(ph), run = uRun * step(aF.w * aF.w, 0.0001);
  // the feet: one ahead + down while the other is back + up · small on screen: the feet + the antenna give their room to the body
  if (aBit.y > 0.5 && aBit.y < 2.5) { float w = aBit.y < 1.5 ? 1.0 : -1.0; p.z += w * s * 0.17 * run; p.y += max(0.0, w * cos(ph)) * 0.11 * run; }
  else {
    float hop = abs(s) * 0.085 * run + (1.0 - uRun) * 0.02 * sin(uTime * 3.0 + aP.w);
    p.y += hop;
    if (aBit.y > 2.5) { p.xz += vec2(sin(ph * 0.5), 0.6 * s) * 0.09 * run * (p.y - 0.95) * 4.0; }
    float r = s * 0.13 * run, cr = cos(r), sr = sin(r);                       // the roll, about the feet
    p.xy = vec2(cr * p.x - sr * p.y, sr * p.x + cr * p.y); n.xy = vec2(cr * n.x - sr * n.y, sr * n.x + cr * n.y);
    float l = 0.16 * run, cl = cos(l), sl = sin(l);                            // the lean, forward
    p.yz = vec2(cl * p.y - sl * p.z, sl * p.y + cl * p.z); n.yz = vec2(cl * n.y - sl * n.z, sl * n.y + cl * n.z);
  }
  p.xz *= 1.0 + 0.06 * uSmall;
  if (abs(aF.w) > 0.01) { float ct = cos(aF.w), st = sin(aF.w); p.y -= 0.57; p.xy = vec2(ct * p.x - st * p.y, st * p.x + ct * p.y); n.xy = vec2(ct * n.x - st * n.y, st * n.x + ct * n.y); p.y += 0.57; }
  float cy = cos(aF.x), sy = sin(aF.x);
  p.xz = vec2(cy * p.x + sy * p.z, -sy * p.x + cy * p.z); n.xz = vec2(cy * n.x + sy * n.z, -sy * n.x + cy * n.z);
  p = p * aF.y + vec3(aP.x, aP.y - drop(aP.z), -aP.z);
  vGlow = aBit.x; vFlash = aF.z;
}`;

/** THE CEL SHADE (the army + the hero): three hard steps of light, one hard highlight, the team-cyan rim — on three.js's own toon material */
export function gradientMap() {
  const t = new THREE.DataTexture(new Uint8Array([92, 178, 255]), 3, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true;
  return t;
}
export function celMaterial(U, { xf = null, glowMap = null, ...opt } = {}) {
  const m = new THREE.MeshToonMaterial({ gradientMap: gradientMap(), ...opt });
  m.toneMapped = false;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); if (glowMap) s.uniforms.tGlow = { value: glowMap };
    s.vertexShader = (xf ? `${xf}\n` : `${BEND}\nuniform float uAhead;\n`) + s.vertexShader;
    if (xf) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normal, bbP = position; botAt(bbP, objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed = bbP;');
    s.fragmentShader = `${SRGB}\nuniform vec3 uRim, uGlowC, uKeyV; uniform float uRimK, uWhite; ${xf ? 'varying float vGlow, vFlash, vLow;' : 'uniform sampler2D tGlow;'}\n${s.fragmentShader}`
      .replace('#include <opaque_fragment>', `
        vec3 bbV = normalize(vViewPosition); float bbN = clamp(dot(normal, bbV), 0.0, 1.0);
        ${xf ? 'float bbG = vGlow, bbF = vFlash; outgoingLight *= (vLow > 0.62 ? 1.04 : vLow > 0.3 ? 0.6 : 0.3) * (bbN > 0.6 ? 1.0 : bbN > 0.34 ? 0.62 : 0.3);' : 'float bbG = smoothstep(0.16, 0.42, texture2D(tGlow, vMapUv).g), bbF = 0.0;'}
        outgoingLight += uRim * uRimK * ${xf ? '0.85 * smoothstep(0.56, 0.6, 1.0 - bbN) * (1.0 - smoothstep(0.74, 0.78, 1.0 - bbN)) * smoothstep(0.42, 0.5, normal.y - normal.x * 0.45)' : 'smoothstep(0.58, 0.64, 1.0 - bbN) * smoothstep(-0.12, 0.1, normal.y)'};
        outgoingLight = mix(outgoingLight, vec3(0.72, 0.93, 1.0), ${xf ? '0.8 * smoothstep(0.962, 0.974,' : '0.8 * smoothstep(0.972, 0.984,'} dot(normal, normalize(uKeyV + bbV))));
        outgoingLight = mix(outgoingLight, mix(uGlowC, vec3(1.0), 0.12 + 0.88 * bbF), bbG);
        outgoingLight = mix(outgoingLight, vec3(1.0), uWhite) + uRim * bbF * 0.1;
        #include <opaque_fragment>`)
      .replace('#include <colorspace_fragment>', 'gl_FragColor.rgb = bbShow(gl_FragColor.rgb);');
  };
  m.customProgramCacheKey = () => `bb-cel-${xf ? 'army' : 'one'}`;
  return m;
}

/** THE ARMY's MESHES on one set of numbers: { body, shadow, glow, set(i, …), done(n) } — body + shadow for the picture, glow for the bloom's scene */
export function createBots(cap, S) {
  const { geo, a } = instanced(botGeometry(), cap, { aP: 4, aF: 4 }), P = a.aP.array, F = a.aF.array;
  const U = { uTime: S.uTime, uBend: S.uBend, uRun: { value: 0 }, uSmall: { value: 0 }, uRim: S.uRim, uRimK: S.uRimK, uGlowC: S.uGlowC, uKeyV: S.uKeyV, uWhite: { value: 0 } };
  const body = still(new THREE.Mesh(geo, celMaterial(U, { xf: XF, vertexColors: true })));
  // the glow's twin: the solid parts BLACK (they hide what is behind them), the lights lit
  const glow = still(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { ...U }, vertexShader: `${XF}\nvoid main() { vec3 p = position, n = normal; botAt(p, n); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: 'uniform vec3 uGlowC; varying float vGlow, vFlash, vLow; void main() { gl_FragColor = vec4(uGlowC * vGlow * (0.42 + 0.9 * vFlash), 1.0); }' })));
  const sg = new THREE.InstancedBufferGeometry(), plane = new THREE.PlaneGeometry(1, 1);
  sg.index = plane.index; sg.setAttribute('position', plane.attributes.position); sg.setAttribute('aP', a.aP); sg.setAttribute('aF', a.aF); sg.instanceCount = 0;
  const shadow = still(new THREE.Mesh(sg, new THREE.ShaderMaterial({ uniforms: { uBend: S.uBend, uK: S.uShadow }, ...ADDITIVE, vertexShader: /* glsl */`
    attribute vec4 aP; attribute vec4 aF; ${BEND} varying vec2 vQ; varying float vA;
    void main() { vQ = position.xy * 2.0; float up = clamp(aP.y, 0.0, 3.0); vA = (1.0 - up / 3.0) * step(0.02, aF.y) * step(-0.2, aP.y);
      vec2 q = position.xy * aF.y * 1.28 * (1.0 - 0.2 * up); gl_Position = projectionMatrix * viewMatrix * vec4(aP.x + q.x + 0.05, 0.012 - drop(aP.z), -aP.z + q.y * 0.86 + 0.05, 1.0); }`,
    fragmentShader: 'uniform float uK; varying vec2 vQ; varying float vA; void main() { float d = length(vQ); if (d > 1.0) discard; gl_FragColor = vec4(0.0, 0.01, 0.05, 1.0) * (uK * vA * (1.0 - smoothstep(0.62, 0.95, d))); }' })));
  shadow.renderOrder = 2; body.renderOrder = 4;
  return { body, glow, shadow, U, tris: geo.attributes.position.count / 3, P, F,
    done(n) { geo.instanceCount = sg.instanceCount = n; body.visible = glow.visible = shadow.visible = n > 0; if (n > 0) { upload4(a.aP, n); upload4(a.aF, n); } } };
}
const upload4 = (at, n) => { const u = at._updateRange; if (u) { u.offset = 0; u.count = n * 4; } at.needsUpdate = true; };
