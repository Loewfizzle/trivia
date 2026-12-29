// BOT BLITZ — THE BOT, BUILT IN CODE (P1 — docs/botblitz.md "THE BOT"; the owner's concept sheet is the reference): a round glossy body, the glowing band, one
// big glowing eye, stub feet, an antenna with a glowing tip. ONE geometry (≈ 600 triangles), drawn once for the whole army: every bot's place, phase,
// turn and flash are its instance's; the run (bob · roll · the feet) is the vertex shader's. Its shadow and its glow's twin share the same numbers.
import * as THREE from 'three';
import { BEND, SRGB, instanced, still, ADDITIVE } from './glsl.js';

/** the bot's size: the model is 0.82 wide × 1.2 tall; on the causeway it is this much of it (0.48 units wide; a lone one stands bigger: swarm.js#ONE) */
export const BOT_K = 0.62;
/** the concept sheet's blue, brighter: the ball, its feet (a shade deeper: they stand off from it), the grooves, the white of the band */
const CYAN = { body: 0x22a8ff, low: 0x0a7cf2, foot: 0x1590fa, dark: 0x04246e, glow: 0xf2ffff };
/** THE ROGUES (the owner: MAGENTA) */
export const MAGENTA = { body: 0xff4fc0, low: 0xb80c7c, dark: 0x3a0436, glow: 0xffd9f4 };
/** pieces merged into one geometry: position · normal · color · aBit (x: the glow 0 / 1 · y: the part 0 body · 1 left foot · 2 right foot · 3 antenna) */
function merge(parts) {
  let n = 0;
  const G = parts.map(p => { const g = p.g.index ? p.g.toNonIndexed() : p.g; n += g.attributes.position.count; return { ...p, g }; });
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), B = new Float32Array(n * 2), k = new THREE.Color();
  let o = 0;
  for (const { g, c, glow = 0, part = 0 } of G) {
    const p = g.attributes.position, m = g.attributes.normal;
    for (let i = 0; i < p.count; i++, o++) {
      P.set([p.getX(i), p.getY(i), p.getZ(i)], o * 3); N.set([m.getX(i), m.getY(i), m.getZ(i)], o * 3);
      k.setHex(c); C.set([k.r, k.g, k.b], o * 3); B.set([glow, part], o * 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('aBit', new THREE.BufferAttribute(B, 2));
  return g;
}
/** `tilt` = the band's axis: towards the camera for a bot seen from behind */
export function botGeometry(COL = CYAN, tilt = 0.7) {
  // (smaller than its place in the pack: clear gaps · the ball sits high, on two big feet that stand out behind + beside it: that is what a camera up there sees of them)
  const R = 0.41, Y = 0.6, at = (g, x, y, z) => g.translate(x, y, z);
  const foot = s => { const g = new THREE.SphereGeometry(0.21, 9, 3, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(0.95, 1.15, 1.45); return at(g, 0.21 * s, 0.0, -0.1); };
  const eye = new THREE.SphereGeometry(0.15, 10, 2, 0, Math.PI * 2, 0, Math.PI / 2); eye.scale(1, 0.45, 1); eye.rotateX(Math.PI / 2); at(eye, 0, Y + 0.01, R - 0.045);
  const lid = new THREE.CylinderGeometry(0.17, 0.215, 0.12, 10, 1, true); lid.rotateX(Math.PI / 2); at(lid, 0, Y + 0.01, R - 0.05);
  // (the ball in slices about an axis TILTED to the camera behind + above it: the blue helmet · ONE BOLD WHITE BAND straight across what you see of a bot,
  //  in its dark groove · the blue belly — a level band reads as a ring from up there, and an army of rings as a carpet)
  const slice = (r, from, to, rows) => at(new THREE.SphereGeometry(r, 16, rows, 0, Math.PI * 2, from, to - from).rotateX(tilt), 0, Y, 0);
  return merge([
    { g: slice(R, 0, 1.25, 5), c: COL.body }, { g: slice(R + 0.002, 1.23, 1.89, 2), c: COL.dark }, { g: slice(R + 0.024, 1.34, 1.78, 1), c: COL.glow, glow: 1 }, { g: slice(R, 1.87, Math.PI, 4), c: COL.low },
    { g: lid, c: COL.dark }, { g: eye, c: COL.glow, glow: 1 },
    { g: at(new THREE.CylinderGeometry(0.04, 0.085, 0.16, 7, 1, true), 0, Y + R + 0.05, 0), c: COL.dark, part: 3 },
    { g: at(new THREE.SphereGeometry(0.105, 8, 5), 0, Y + R + 0.17, 0), c: COL.glow, glow: 1, part: 3 },
    { g: foot(-1), c: COL.foot, part: 1 }, { g: foot(1), c: COL.foot, part: 2 },
  ]);
}
/** A ROGUE: a dart of hard edges — two pyramids base to base, a crest and four thorns, one slit of light, two spikes for legs (≈ 70 triangles); it faces you */
export function spikeGeometry(COL = MAGENTA) {
  const spike = (r, l, sides, x, y, z, rx, rz) => { const g = new THREE.ConeGeometry(r, l, sides); g.translate(0, l / 2, 0); g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); return g.toNonIndexed(); };
  const flat = g => { const q = g.index ? g.toNonIndexed() : g; q.computeVertexNormals(); return q; };
  const top = spike(0.4, 0.62, 4, 0, 0.6, 0, 0, 0), low = spike(0.4, 0.46, 4, 0, 0.6, 0, Math.PI, 0), slit = new THREE.BoxGeometry(0.42, 0.11, 0.1); slit.translate(0, 0.7, 0.27);
  return merge([
    { g: flat(top), c: COL.body }, { g: flat(low), c: COL.low }, { g: flat(slit), c: COL.glow, glow: 1 },
    ...[[-1, -0.95], [1, 0.95]].map(([s, a]) => ({ g: flat(spike(0.13, 0.5, 4, -s * 0.22, 0.66, 0, 0, a)), c: COL.body })), ...[[-1, -2.1], [1, 2.1]].map(([s, a]) => ({ g: flat(spike(0.11, 0.42, 4, -s * 0.2, 0.52, 0, 0, a)), c: COL.low })),
    { g: flat(spike(0.12, 0.42, 4, 0, 0.98, -0.1, -0.7, 0)), c: COL.dark },
    { g: flat(spike(0.1, 0.4, 3, -0.17, 0.4, 0, Math.PI, 0)), c: COL.dark, part: 1 }, { g: flat(spike(0.1, 0.4, 3, 0.17, 0.4, 0, Math.PI, 0)), c: COL.dark, part: 2 },
  ]);
}

/** (uOff: 0 … 1 = powered down)  a bot's own numbers → its vertex, in the world (x across · y up · z = −ahead). aP = x, y, ahead, phase · aF = turn, size, flash, tumble */
const XF = /* glsl */`
attribute vec4 aP; attribute vec4 aF; attribute vec2 aBit;
uniform float uTime, uRun, uSmall, uOff;
${BEND}
varying float vGlow, vFlash, vLow, vCut;
void botAt(inout vec3 p, inout vec3 n) {
  vLow = smoothstep(0.05, 0.92, p.y);   // (the crowd's own shade: a bot is darker towards its feet — each stands apart from the next)
  float ph = uTime * 12.5 + aP.w, s = sin(ph), run = uRun * step(aF.w * aF.w, 0.0001);
  // the feet: one ahead + down while the other is back + up · small on screen: the antenna is drawn bolder
  if (aBit.y > 0.5 && aBit.y < 2.5) { vLow = 0.4; float w = aBit.y < 1.5 ? 1.0 : -1.0; p.z += w * s * 0.17 * run; p.y += max(0.0, w * cos(ph)) * 0.11 * run; }
  else {
    float hop = abs(s) * 0.085 * run + (1.0 - uRun) * 0.02 * sin(uTime * 3.0 + aP.w);
    // (in a crowd every bot wears its band at its own slant: in step they join into lines across the army)
    if (aBit.y < 0.5) { float q = 0.24 * uSmall * sin(aP.w * 9.7), cq = cos(q), sq = sin(q); p.y -= 0.6; p.xy = vec2(cq * p.x - sq * p.y, sq * p.x + cq * p.y); n.xy = vec2(cq * n.x - sq * n.y, sq * n.x + cq * n.y); p.y += 0.6; }
    p.y += hop;
    if (aBit.y > 2.5) { p.xz *= 1.0 + 0.35 * uSmall; p.xz += vec2(sin(ph * 0.5), 0.6 * s) * 0.09 * run * (p.y - 0.95) * 4.0; }
    float r = s * 0.13 * run, cr = cos(r), sr = sin(r);                       // the roll, about the feet
    p.xy = vec2(cr * p.x - sr * p.y, sr * p.x + cr * p.y); n.xy = vec2(cr * n.x - sr * n.y, sr * n.x + cr * n.y);
    float l = 0.16 * run, cl = cos(l), sl = sin(l);                            // the lean, forward
    p.yz = vec2(cl * p.y - sl * p.z, sl * p.y + cl * p.z); n.yz = vec2(cl * n.y - sl * n.z, sl * n.y + cl * n.z);
  }
  p.xz *= 1.0 - 0.07 * uSmall; p.y *= 1.0 + 0.12 * uSmall;
  // (THE RUN's END: who is left powers down — it sinks on its feet, its head hangs, its light is out)
  if (uOff > 0.0) { p.y *= 1.0 - 0.16 * uOff; p.z += 0.22 * uOff * p.y; }
  // (who is shot, P4G: 10 + an angle = it topples forwards, towards you, about its feet)
  if (aF.w > 9.0) { float a = aF.w - 10.0, c1 = cos(a), s1 = sin(a); p.yz = vec2(c1 * p.y - s1 * p.z, s1 * p.y + c1 * p.z); n.yz = vec2(c1 * n.y - s1 * n.z, s1 * n.y + c1 * n.z); }
  else if (abs(aF.w) > 0.01) { float ct = cos(aF.w), st = sin(aF.w); p.y -= 0.57; p.xy = vec2(ct * p.x - st * p.y, st * p.x + ct * p.y); n.xy = vec2(ct * n.x - st * n.y, st * n.x + ct * n.y); p.y += 0.57; }
  float cy = cos(aF.x), sy = sin(aF.x);
  p.xz = vec2(cy * p.x + sy * p.z, -sy * p.x + cy * p.z); n.xz = vec2(cy * n.x + sy * n.z, -sy * n.x + cy * n.z);
  p = p * aF.y + vec3(aP.x, aP.y - drop(aP.z), -aP.z);
  vGlow = aBit.x; vFlash = aF.z > 1.5 ? aF.z - 2.0 : max(0.0, aF.z); vCut = step(aF.z, -0.5) - step(1.5, aF.z);
}`;

/** THE CEL SHADE (the army + the hero): three hard steps of light, one hard highlight, the team-cyan rim — on three.js's own toon material */
export function gradientMap() {
  const t = new THREE.DataTexture(new Uint8Array([92, 178, 255]), 3, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true;
  return t;
}
export function celMaterial(U, { xf = null, glowMap = null, own = false, parts = 0, shine = 0.8, paint = '', ...opt } = {}) {
  const m = new THREE.MeshToonMaterial({ gradientMap: gradientMap(), ...opt });
  m.toneMapped = false;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); if (glowMap) s.uniforms.tGlow = glowMap;
    s.vertexShader = (xf ? `${xf}\n` : `${BEND}\nuniform float uAhead;\n`) + s.vertexShader;
    if (xf) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normal, bbP = position; botAt(bbP, objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed = bbP;');
    if (paint) s.vertexShader = `varying vec3 bbQ, bbM;\n${s.vertexShader}`.replace('#include <begin_vertex>', 'vec3 transformed = vec3(position); bbQ = position; bbM = normal;');
    if (parts) s.vertexShader = `attribute float aPart; uniform mat4 uPart[${parts}];\n${s.vertexShader}`.replace('#include <beginnormal_vertex>', 'mat4 bbM = uPart[int(aPart + 0.5)]; vec3 objectNormal = mat3(bbM) * normal;').replace('#include <begin_vertex>', 'vec3 transformed = (bbM * vec4(position, 1.0)).xyz;');
    s.fragmentShader = `${SRGB}\n${paint ? 'varying vec3 bbQ, bbM;' : ''}uniform vec3 uRim, uGlowC, uKeyV; uniform float uRimK, uWhite; ${xf ? 'uniform float uOff; uniform vec3 uDeep; varying float vGlow, vFlash, vLow, vCut;' : 'uniform sampler2D tGlow;'}\n${s.fragmentShader}`
      .replace('#include <opaque_fragment>', `
        vec3 bbV = normalize(vViewPosition); float bbN = clamp(dot(normal, bbV), 0.0, 1.0);
        ${xf ? 'float bbG = vGlow * step(0.5, bbN), bbF = vFlash; outgoingLight *= (vLow > 0.5 ? vec3(1.04) : vLow > 0.25 ? uDeep + 0.3 : uDeep) * (bbN > 0.56 ? vec3(1.0) : uDeep * 0.22);' : `vec3 bbL = texture2D(tGlow, vMapUv).rgb; float bbG = ${own ? 'smoothstep(0.1, 0.35, max(bbL.r, max(bbL.g, bbL.b)))' : 'smoothstep(0.16, 0.42, bbL.g)'}, bbF = 0.0;${own && parts ? ' outgoingLight = max(vec3(0.0), mix(vec3(dot(outgoingLight, vec3(0.3, 0.5, 0.2))), outgoingLight, 1.06));' : own ? ' outgoingLight = max(vec3(0.0), mix(vec3(dot(outgoingLight, vec3(0.3, 0.5, 0.2))), outgoingLight, 1.75)) * 0.92;' : parts ? ' outgoingLight = max(vec3(0.0), mix(vec3(dot(outgoingLight, vec3(0.3, 0.5, 0.2))), outgoingLight, 1.3)) * 1.08 + vec3(0.03, 0.12, 0.2) * step(0.3, normal.y) * step(0.3, bbN);' : ' outgoingLight += vec3(0.2, 0.46, 0.5) * step(0.12, normal.y) * step(0.3, bbN);'}`}
        outgoingLight += uRim * uRimK * ${xf ? '0.7 * smoothstep(0.3, 0.34, 1.0 - bbN) * (1.0 - smoothstep(0.42, 0.46, 1.0 - bbN)) * smoothstep(0.42, 0.5, normal.y - normal.x * 0.45)' : 'smoothstep(0.58, 0.64, 1.0 - bbN) * smoothstep(-0.12, 0.1, normal.y)'};
        outgoingLight = mix(outgoingLight, vec3(0.72, 0.93, 1.0), ${xf ? '0.8 * smoothstep(0.962, 0.974,' : `${shine.toFixed(2)} * smoothstep(0.972, 0.984,`} dot(normal, normalize(uKeyV + bbV))));
        outgoingLight = mix(outgoingLight, mix(${own ? 'bbL' : 'uGlowC'}, vec3(1.0), 0.12 + 0.88 * bbF), bbG);
        outgoingLight = mix(outgoingLight, vec3(1.0), uWhite) + uRim * bbF * 0.1;${xf ? ' outgoingLight = mix(outgoingLight, vec3(1.0, 0.018, 0.035) * (bbN > 0.5 ? 1.0 : 0.3), max(0.0, vCut) * 0.94); outgoingLight = mix(outgoingLight, vec3(0.006, 0.105, 1.0) * (bbN > 0.5 ? 1.0 : 0.25) + vec3(0.25, 0.5, 0.4) * vGlow, max(0.0, -vCut) * 0.72); outgoingLight = mix(outgoingLight, vec3(1.0, 0.95, 0.86) * (bbN > 0.5 ? 1.0 : 0.62), clamp((vFlash - 1.6) * 3.0, 0.0, 1.0)); outgoingLight *= 1.0 - uOff * (0.6 + 0.3 * vGlow);' : ''}
        ${paint ? `${paint} outgoingLight = pow(mix(bbPaint, vec3(1.0), uWhite), vec3(2.2));` : ''}   // (its colour is said as the screen shows it)
        #include <opaque_fragment>`)
      .replace('#include <colorspace_fragment>', 'gl_FragColor.rgb = bbShow(gl_FragColor.rgb);');
  };
  m.customProgramCacheKey = () => `bb-cel-${xf ? 'army' : paint ? 'painted' : own ? `own${shine}p${parts}` : parts ? `parts${parts}` : 'one'}`;
  return m;
}

/** THE ARMY's MESHES on one set of numbers: { body, shadow, glow, set(i, …), done(n) } — body + shadow for the picture, glow for the bloom's scene */
export function createBots(cap, S, { colours = CYAN, geometry = null, uGlowC = S.uGlowC, uRim = S.uRim, tilt = 0.7 } = {}) {
  const { geo, a } = instanced(geometry || botGeometry(colours, tilt), cap, { aP: 4, aF: 4 }), P = a.aP.array, F = a.aF.array;
  const U = { uTime: S.uTime, uBend: S.uBend, uRun: { value: 0 }, uSmall: { value: 0 }, uRim, uRimK: S.uRimK, uGlowC, uKeyV: S.uKeyV, uWhite: { value: 0 }, uOff: { value: 0 }, uDeep: { value: colours === CYAN ? new THREE.Vector3(0.1, 0.26, 0.6) : new THREE.Vector3(0.42, 0.1, 0.4) } };
  const body = still(new THREE.Mesh(geo, celMaterial(U, { xf: XF, vertexColors: true })));
  // the glow's twin: the solid parts BLACK (they hide what is behind them), the lights lit
  const glow = still(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { ...U }, vertexShader: `${XF}\nvoid main() { vec3 p = position, n = normal; botAt(p, n); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: 'uniform vec3 uGlowC; uniform float uOff; varying float vGlow, vFlash, vLow, vCut; void main() { gl_FragColor = vec4(uGlowC * vGlow * (0.42 + 0.9 * vFlash) * (1.0 - uOff), 1.0); }' })));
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
