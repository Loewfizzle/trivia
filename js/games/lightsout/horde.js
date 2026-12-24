// LIGHTS OUT P3 — DRAWING THE HORDE (a VIEW only: the engine, the lockstep and the net never import it — docs/lightsout.md "DRAWING THE HORDE").
// · POSE-TEXTURE SKINNED INSTANCING (JAYWALK's method, grown up for real skins): ONE draw call per enemy type however many are on screen.
//   The packer baked every kept clip into a texture (a row a frame, a bone = 2 texels: its skin rotation as a quaternion + its translation);
//   each INSTANCE carries `aAnim` = (the current clip's row + its fraction · the old clip's row · the old clip's weight while a cross-fade
//   runs · the hit FLASH) and the vertex shader skins every vertex by its 4 bones from those rows. No bone objects, no mixer, no per-instance
//   upload but 16 floats of matrix + 4 of animation + 4 of tint.
// · THE TROOPERS ride the same path (one draw for the four, the player's colour on the armour through `aTint` × THE PAINT) — their
//   Revive → Idle blend + the aim-while-moving clips are the same cross-fade.
// · THE NIGHT GLOW: every kind has a TWIN on layer 1 (the same geometry + the same instance buffers, an emissive-only material — black where
//   nothing glows, so a body in front blocks the glow behind it); the bloom renders layer 1 alone at half size, blurs it, adds it back.
// · THE DEATH BURST: Kenney's Particle Pack (CC0) sprites in a GPU particle pool made ONCE (a ring; a spawn writes a few floats; the shader
//   moves them) — PRE-WARMED (its program compiled + drawn once at the start).
// ZERO GARBAGE IN A FRAME (HIGH RISE's LAG RULES): `update` / `place` / `spawn` / `bloom.prepare` make no object — typed arrays made once.
import * as THREE from 'three';
import { clipRow } from './models.js';

// ---------------------------------------------------------------- THE SKIN (GLSL, shared by the lit material + the glow twin)
export const SKIN_GLSL = `
uniform highp sampler2D uPose;
attribute vec4 aJ;
attribute vec4 aW;
attribute vec4 aAnim;
attribute vec4 aTint;
attribute float paint;
#ifdef LO_TWIST
attribute float aTwist;
#endif
#ifdef LO_ARM
uniform vec2 uArmB; uniform vec3 uArmP;
#endif
vec3 loRot(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void loPose(float row, int b, out vec4 q, out vec3 t) {
  float r = floor(row); float f = row - r;
  ivec2 c = ivec2(b * 2, int(r));
  vec4 q0 = texelFetch(uPose, c, 0); vec4 q1 = texelFetch(uPose, c + ivec2(0, 1), 0);
  vec3 t0 = texelFetch(uPose, c + ivec2(1, 0), 0).xyz; vec3 t1 = texelFetch(uPose, c + ivec2(1, 1), 0).xyz;
  if (dot(q0, q1) < 0.0) q1 = -q1;
  q = normalize(mix(q0, q1, f)); t = mix(t0, t1, f);
}
void loBone(float bone, out vec4 q, out vec3 t) {
  int b = int(bone + 0.5);
  loPose(aAnim.x, b, q, t);
  if (aAnim.z > 0.001) {
    vec4 q2; vec3 t2; loPose(aAnim.y, b, q2, t2);
    if (dot(q, q2) < 0.0) q2 = -q2;
    q = normalize(mix(q, q2, aAnim.z)); t = mix(t, t2, aAnim.z);
  }
}
void loSkin(vec3 p, vec3 n, out vec3 op, out vec3 on) {
  vec4 q; vec3 t;
  loBone(aJ.x, q, t); op = aW.x * (loRot(q, p) + t); on = aW.x * loRot(q, n);
  if (aW.y > 0.0) { loBone(aJ.y, q, t); op += aW.y * (loRot(q, p) + t); on += aW.y * loRot(q, n); }
  if (aW.z > 0.0) { loBone(aJ.z, q, t); op += aW.z * (loRot(q, p) + t); on += aW.z * loRot(q, n); }
  if (aW.w > 0.0) { loBone(aJ.w, q, t); op += aW.w * (loRot(q, p) + t); on += aW.w * loRot(q, n); }
#ifdef LO_ARM
  // P8 — THE CANNON POINTS DOWN AT ITS SPOT: its arm turns, one solid piece, about its posed shoulder by aTint.y (createKind's mouth: the same in numbers)
  vec4 la = aW * (step(abs(aJ - uArmB.x), vec4(0.5)) + step(abs(aJ - uArmB.y), vec4(0.5))); float lr = aTint.y * min(1.0, la.x + la.y + la.z + la.w);
  if (lr != 0.0) {
    loBone(uArmB.x, q, t); vec3 lh = loRot(q, uArmP) + t; float ac = cos(lr); float as = sin(lr); vec3 ld = op - lh;
    op = lh + vec3(ld.x, ac * ld.y - as * ld.z, as * ld.y + ac * ld.z); on = vec3(on.x, ac * on.y - as * on.z, as * on.y + ac * on.z);
  }
#endif
#ifdef LO_TWIST
  // P7 — THE UPPER BODY SWINGS TO THE AIM: everything above the belt (by its height in the bind pose, eased over the waist) turns about
  // the body's own upright by aTwist — the legs keep facing the way they run
  float lk = aTwist * smoothstep(0.86, 1.22, p.y); float lc = cos(lk); float ls = sin(lk);
  op = vec3(lc * op.x + ls * op.z, op.y, lc * op.z - ls * op.x); on = vec3(lc * on.x + ls * on.z, on.y, lc * on.z - ls * on.x);
#endif
}
`;
const VARY = 'varying float vLoFlash; varying vec4 vLoTint; varying float vLoPaint;';

// ---------------------------------------------------------------- THE SURFACE (P8 — the brute alone)
// · THE BENT NORMAL: the packer's map in the frame this shader builds from the screen's derivatives (three's own `getTangentFrame`, word for word: build-lightsout-assets.py
//   `bake_surface` solves for exactly this frame)
// · THE SHEEN: a sky, a floor + one soft lamp by the camera's shoulder, as numbers (no picture of a room)
// · THE EYES (the smoothest thing on it: under 0.36 rough, dark) = black glass with a hard highlight · THE EDGE LIGHT by the view's angle: dark armour on a dark roof
// · THE CHARGE rides in aTint (no paint on a textured kind: a spare attribute): x = the charge (0 … 1, a blast 2), y = how far the cannon's arm is turned down
// (THE EYES = two balls, measured on the mesh: the way from a ball's middle is smooth across the facets, so the glint is round)
const RICH_V = 'uniform vec3 uMouth; attribute float aPad; varying float vLoMuz; varying float vLoHead; varying float vLoPad; varying float vLoRim; varying float vLoNeck; varying vec3 vLoBall; varying vec3 vLoGlint;';
const RICH_VS = `vec3 transformed = loP; vLoMuz = 1.0 - smoothstep(0.04, 0.62, distance(position, uMouth)); vLoHead = smoothstep(2.0, 2.08, position.y);
  vLoNeck = (1.0 - smoothstep(0.19, 0.25, length(position.xz - vec2(0.067, 0.02)))) * smoothstep(1.72, 1.8, position.y);   // (THE THROAT inside the collar: dark cloth, nothing shines in there)
  vLoPad = aPad; vLoRim = aPad * (1.0 - smoothstep(1.7, 1.83, position.y)); vLoBall = vec3(0.0, 0.0, 1.0); vLoGlint = vLoBall;
  if (vLoHead > 0.0) {
    float sd = position.x > 0.067 ? 1.0 : -1.0; mat3 vm = mat3(viewMatrix) * mat3(modelMatrix) * mat3(instanceMatrix); vec3 op, on;
    loSkin(position, position - vec3(0.067 + 0.129 * sd, 2.232, 0.337), op, on); vLoBall = vm * on;
    loSkin(position, vec3(0.62 * sd, 0.3, 0.7), op, on); vLoGlint = vm * on;
  }`;
const RICH_F = `
uniform sampler2D uNrm; uniform sampler2D uRough; uniform vec3 uSky; uniform vec3 uLow; uniform vec3 uLamp; uniform vec3 uRim; uniform float uLit; varying float vLoMuz; varying float vLoHead; varying float vLoPad; varying float vLoRim; varying float vLoNeck; varying vec3 vLoBall; varying vec3 vLoGlint;
float loEye; float loNeck; uniform float uLip;
vec3 loBent(vec3 p, vec3 n, vec2 uv) {
  vec2 m = vec2(texture2D(uNrm, vec2(uv.x * 0.5, uv.y)).g, texture2D(uNrm, vec2(uv.x * 0.5 + 0.5, uv.y)).g) * 2.0 - 1.0;
  vec3 q0 = dFdx(p), q1 = dFdy(p); vec2 s0 = dFdx(uv), s1 = dFdy(uv);
  vec3 a = cross(q1, n), b = cross(n, q0), T = a * s0.x + b * s1.x, B = a * s0.y + b * s1.y;
  float d = max(dot(T, T), dot(B, B)), k = d == 0.0 ? 0.0 : inversesqrt(d);
  return normalize((T * m.x + B * m.y) * k + n * sqrt(max(0.05, 1.0 - dot(m, m))));
}`;
const RICH_SHEEN = `#include <lights_fragment_end>
  {
    vec3 V = normalize(vViewPosition), up = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz, R = reflect(-V, normal);
    float nv = clamp(dot(normal, V), 0.0, 1.0), f = pow(1.0 - nv, 4.0), lum = dot(diffuseColor.rgb, vec3(0.333)), skin = smoothstep(0.12, 0.3, lum), g = 1.0 - smoothstep(0.44, 0.7, roughnessFactor);
    float deep = smoothstep(0.006, 0.06, lum);   // (a painted crack, the undersuit in a joint: nothing is mirrored in there)
    float lamp = smoothstep(0.3, 1.0, dot(R, normalize(vec3(-0.45, 0.62, 0.64))));
    vec3 env = mix(uLow, uSky, smoothstep(-0.5, 0.8, dot(R, up))) + uLamp * lamp * lamp * (1.0 - 0.35 * vLoPad);
    vec3 add = env * (0.035 + 0.3 * f) * (0.3 + 0.7 * g) * deep * (1.0 - 0.8 * skin) * (1.0 - loEye);
    // (black glass: ONE soft round spot by the ball's upper outer edge)
    float gl = dot(normal, normalize(normalize(vLoGlint) + 0.2 * V));
    add += loEye * (uLamp * 0.05 * smoothstep(0.93, 0.995, gl) + env * (0.006 + 0.16 * f));
    // (the edge light: from above + behind — never under a chin, never the whole of a plate)
    add += uRim * pow(1.0 - nv, 2.8) * smoothstep(-0.35, 0.55, dot(normal, up)) * (0.35 + 0.65 * deep) * (1.0 - 0.7 * skin) * (1.0 - loEye);
    reflectedLight.indirectSpecular += min(add, vec3(0.32)) * uLit;
    reflectedLight.directSpecular = min(reflectedLight.directSpecular * (1.0 - 0.9 * loEye) * (1.0 - 0.35 * vLoPad), vec3(0.45));   // (a sliver of a plate edge-on never sparks white)
  }`;
/** how the surface is lit (linear RGB): the sky + the floor it mirrors, the lamp, the edge light — a look each */
export const SURFACE_LOOK = Object.freeze({
  day: { sky: [1.5, 1.6, 1.7], low: [0.35, 0.33, 0.3], lamp: [3.4, 3.3, 3.1], rim: [0.2, 0.23, 0.24], lip: 0.24 },
  night: { sky: [0.75, 1.05, 1.4], low: [0.04, 0.07, 0.1], lamp: [2.2, 2.7, 3.2], rim: [0.22, 0.5, 0.56], lip: 0.1 },   // (lip = the charge on the muzzle's own edge)
});

/** the lit material of a skinned kind: three's standard material + the skin in its vertex stage + THE PAINT's tint + the flash */
export function skinMaterial(model, { rough = 0.62, metal = 0.08, glow = 1, twist = false } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: rough, metalness: metal, vertexColors: true, flatShading: model.flat, side: model.double ? THREE.DoubleSide : THREE.FrontSide });
  if (twist) m.defines = { ...(m.defines || {}), LO_TWIST: '' };
  const arm = model.muzzle && model.muzzle.arm; if (arm) m.defines = { ...(m.defines || {}), LO_ARM: '' };
  if (model.map) m.map = model.map;
  if (model.glow) { m.emissiveMap = model.glow; m.emissive = new THREE.Color(0xffffff); m.emissiveIntensity = glow; }
  const U = { uPose: { value: model.pose } }, rich = !!model.surf;
  if (rich) {
    U.uNrm = { value: model.surf.nrm }; U.uRough = { value: model.surf.rough }; U.uLit = { value: 1 }; U.uLip = { value: 0.2 };
    U.uMouth = { value: new THREE.Vector3().fromArray(model.muzzle ? model.muzzle.p : [0, -99, 0]) };
    for (const k of ['uSky', 'uLow', 'uLamp', 'uRim']) U[k] = { value: new THREE.Color() };
  }
  if (arm) { U.uArmB = { value: new THREE.Vector2(arm.bone, model.muzzle.bone) }; U.uArmP = { value: new THREE.Vector3().fromArray(arm.p) }; }
  m.userData.U = U;
  m.onBeforeCompile = sh => {
    sh.uniforms.uPose = U.uPose; if (arm) { sh.uniforms.uArmB = U.uArmB; sh.uniforms.uArmP = U.uArmP; }
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\n${SKIN_GLSL}\n${VARY}`)
      .replace('#include <beginnormal_vertex>', 'vec3 loP; vec3 loN; loSkin(position, normal, loP, loN);\nvec3 objectNormal = loN;\nvLoFlash = aAnim.w; vLoTint = aTint; vLoPaint = paint;')
      .replace('#include <begin_vertex>', 'vec3 transformed = loP;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\n${VARY}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n  diffuseColor.rgb = mix(diffuseColor.rgb, vLoTint.rgb * (0.3 + 2.2 * dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114))), vLoPaint * vLoTint.a);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += vec3(vLoFlash) * 1.6;');
    if (rich) {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${RICH_V}`).replace('vec3 transformed = loP;', RICH_VS);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${RICH_F}`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = texture2D(uRough, vMapUv).g; loEye = vLoHead * smoothstep(0.12, 0.2, roughnessFactor) * (1.0 - smoothstep(0.33, 0.4, roughnessFactor)) * (1.0 - smoothstep(0.02, 0.06, dot(diffuseColor.rgb, vec3(0.333)))); diffuseColor.rgb *= (1.0 - 0.6 * loEye) * (1.0 - 0.55 * vLoRim); roughnessFactor = min(1.0, roughnessFactor + 0.15 * vLoPad); loNeck = vLoNeck * (1.0 - smoothstep(0.12, 0.24, dot(diffuseColor.rgb, vec3(0.333)))); diffuseColor.rgb *= 1.0 - 0.75 * loNeck; roughnessFactor = mix(roughnessFactor, 0.95, loNeck);')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = 0.3 * (1.0 - smoothstep(0.08, 0.22, dot(diffuseColor.rgb, vec3(0.333)))) * (1.0 - smoothstep(0.52, 0.62, roughnessFactor)) * (1.0 - loEye);')
        .replace('#include <normal_fragment_maps>', `
  // (the armour keeps its FACETS: the flat side mixed into the map's softer one, most on the shoulder pads)
  { vec3 fl = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))), bn = loBent(-vViewPosition, normal, vMapUv); float lm = dot(diffuseColor.rgb, vec3(0.333));
    fl *= dot(fl, normal) < 0.0 ? -1.0 : 1.0;
    normal = normalize(mix(mix(bn, fl, (0.2 + 0.36 * vLoPad) * (1.0 - loNeck) * (1.0 - smoothstep(0.14, 0.26, lm))), normalize(vLoBall), loEye)); }`)
        .replace('#include <lights_fragment_end>', RICH_SHEEN)
        // (a HIT lights its edges + lifts the plates' own shades: never a white statue under a beam)
        .replace('totalEmissiveRadiance += vec3(vLoFlash) * 1.6;', '{ float q = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0); totalEmissiveRadiance += vec3(0.8, 1.0, 0.86) * vLoFlash * (1.7 * q * q + 2.2 * diffuseColor.rgb); }')
        // (THE CHARGE: the cannon's lights + its core go white-hot; the plates round the mouth catch the green)
        .replace('#include <lights_physical_fragment>', `
  { float c = vLoTint.x, e = dot(totalEmissiveRadiance, vec3(0.2, 0.7, 0.1));
    totalEmissiveRadiance = totalEmissiveRadiance * (1.0 + 1.6 * c) + vec3(0.62, 1.0, 0.6) * e * c * c * 1.4 + vec3(0.12, 1.0, 0.28) * vLoMuz * vLoMuz * c * c * (0.02 + 1.1 * diffuseColor.rgb) + vec3(0.3, 1.0, 0.42) * min(c, 1.3) * c * uLip * smoothstep(0.74, 0.92, vLoMuz); }
#include <lights_physical_fragment>`);
    }
  };
  const key = `lo-skin-${model.double ? 1 : 0}-${model.flat ? 1 : 0}-${model.map ? 1 : 0}-${model.glow ? 1 : 0}-${twist ? 1 : 0}${rich ? '-s' : ''}`;   // (made ONCE: three asks for it at every draw)
  m.customProgramCacheKey = () => key;
  return m;
}

/** the glow TWIN's material (layer 1): the same skin, only what glows (the glow map × k, the flash) — black elsewhere: an occluder */
export function skinGlowMaterial(model) {
  const arm = model.muzzle && model.muzzle.arm, rich = !!model.surf;   // (P8 — THE CHARGE: the brute's twin takes it too, so the bloom grows with it)
  return new THREE.ShaderMaterial({
    defines: arm ? { LO_ARM: '' } : {},
    uniforms: { uPose: { value: model.pose }, uGlow: { value: model.glow }, uK: { value: model.glow ? 1 : 0 }, ...(arm ? { uArmB: { value: new THREE.Vector2(arm.bone, model.muzzle.bone) }, uArmP: { value: new THREE.Vector3().fromArray(arm.p) } } : {}) },
    vertexShader: `${SKIN_GLSL}
varying vec2 vUv; varying float vF;${rich ? ' varying float vC;' : ''}
void main() { vec3 p; vec3 n; loSkin(position, normal, p, n); vUv = uv; vF = aAnim.w;${rich ? ' vC = aTint.x;' : ''}
  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform sampler2D uGlow; uniform float uK; varying vec2 vUv; varying float vF;${rich ? ' varying float vC;' : ''}
void main() { vec3 g = uK > 0.0 ? texture2D(uGlow, vUv).rgb * uK : vec3(0.0);${rich ? ' g = g * (1.0 + 2.2 * vC) + vec3(0.5, 1.0, 0.55) * dot(g, vec3(0.2, 0.7, 0.1)) * vC * vC * 2.0;' : ''} gl_FragColor = vec4(g + vec3(0.55, 1.0, 0.7) * vF * 0.7, 1.0); }`,
    side: model.double ? THREE.DoubleSide : THREE.FrontSide,
  });
}

// (P8 — a bone's row in plain numbers: the shader's `loPose` + `loRot`)
function unitQ(q) { const l = 1 / Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]); q[0] *= l; q[1] *= l; q[2] *= l; q[3] *= l; }
function blendRow(R, row, out) {
  const r = Math.floor(row), f = row - r, a = r * 7, b = Math.min(R.length - 7, a + 7), s = R[a] * R[b] + R[a + 1] * R[b + 1] + R[a + 2] * R[b + 2] + R[a + 3] * R[b + 3] < 0 ? -1 : 1;
  for (let k = 0; k < 4; k++) out[k] = R[a + k] + (R[b + k] * s - R[a + k]) * f;
  for (let k = 4; k < 7; k++) out[k] = R[a + k] + (R[b + k] - R[a + k]) * f;
  unitQ(out);
}
function turn(q, v, i, out, o) {
  const x = v[i], y = v[i + 1], z = v[i + 2], ax = q[1] * z - q[2] * y + q[3] * x, ay = q[2] * x - q[0] * z + q[3] * y, az = q[0] * y - q[1] * x + q[3] * z;
  out[o] = x + 2 * (q[1] * az - q[2] * ay); out[o + 1] = y + 2 * (q[2] * ax - q[0] * az); out[o + 2] = z + 2 * (q[0] * ay - q[1] * ax);
}

// ---------------------------------------------------------------- ONE KIND = one instanced mesh (+ its glow twin)
/** a model + how many at most → the kind: its meshes, its per-instance state (typed arrays), `place` + `update` (zero garbage) */
export function createKind(model, { max, glow = 1, rough, metal, twist = false } = {}) {
  const geo = model.geo;
  const anim = new Float32Array(max * 4), tint = new Float32Array(max * 4);
  const aAnim = new THREE.InstancedBufferAttribute(anim, 4).setUsage(THREE.DynamicDrawUsage);
  const aTint = new THREE.InstancedBufferAttribute(tint, 4).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aAnim', aAnim); geo.setAttribute('aTint', aTint);
  // (P7 — `twist`: an upper-body turn an instance (the troopers': the gun swings to its aim while the legs run where the thumb says))
  const tw = twist ? new Float32Array(max) : null, aTwist = twist ? new THREE.InstancedBufferAttribute(tw, 1).setUsage(THREE.DynamicDrawUsage) : null;
  if (aTwist) geo.setAttribute('aTwist', aTwist);
  const mat = skinMaterial(model, { glow, rough, metal, twist });
  const mesh = new THREE.InstancedMesh(geo, mat, max);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false; mesh.count = 0; mesh.layers.set(0);
  const twinMat = skinGlowMaterial(model);
  const twin = new THREE.InstancedMesh(geo, twinMat, max);
  twin.instanceMatrix = mesh.instanceMatrix; twin.frustumCulled = false; twin.count = 0; twin.layers.set(1);
  // the clips by number (a frame never looks one up by name)
  const list = Object.keys(model.clips).map(k => model.clips[k]);
  const ids = {}; Object.keys(model.clips).forEach((k, i) => { ids[k] = i; });
  const cur = new Int16Array(max), old = new Int16Array(max), curT = new Float32Array(max), oldT = new Float32Array(max);
  const rate = new Float32Array(max).fill(1), fade = new Float32Array(max), fadeDur = new Float32Array(max), flash = new Float32Array(max), scrub = new Uint8Array(max);
  const Q1 = new Float32Array(7), Q2 = new Float32Array(7);
  const HG = new Float32Array(3);
  /** a bone's rows → Q1 = its row of instance i as drawn this frame (its two clips blended) */
  const posed = (r, i) => {
    const w = anim[i * 4 + 2];
    blendRow(r, anim[i * 4], Q1);
    if (w <= 0.001) return;
    blendRow(r, anim[i * 4 + 1], Q2);
    const s = Q1[0] * Q2[0] + Q1[1] * Q2[1] + Q1[2] * Q2[2] + Q1[3] * Q2[3] < 0 ? -1 : 1;
    for (let k = 0; k < 4; k++) Q1[k] += (Q2[k] * s - Q1[k]) * w;
    for (let k = 4; k < 7; k++) Q1[k] += (Q2[k] - Q1[k]) * w;
    unitQ(Q1);
  };
  const K = {
    model, mesh, twin, max, ids, list, rate, flash, curT, cur, twist: tw,
    get count() { return mesh.count; },
    set count(n) { mesh.count = n; twin.count = n; },
    /** a clip by its number; `fade` s of cross-fade from what played (the same clip again: nothing changes) */
    play(i, clip, fadeS = 0.12, from = 0) {
      if (cur[i] === clip && !scrub[i]) return;
      old[i] = cur[i]; oldT[i] = curT[i]; cur[i] = clip; curT[i] = from; scrub[i] = 0;
      fade[i] = fadeDur[i] = fadeS;
    },
    /** hold a clip at a time (s) — a scrub (THE REVIVE, THE BRUTE's warning + its blast play by their progress); `fadeS` s of cross-fade from what played */
    hold(i, clip, t, fadeS = 0.12) { if (cur[i] !== clip) { old[i] = cur[i]; oldT[i] = curT[i]; fade[i] = fadeDur[i] = fadeS; cur[i] = clip; } curT[i] = t; scrub[i] = 1; },
    /** the player's colour on THE PAINT (a = how much) */
    tint(i, r, g, b, a = 1) { tint[i * 4] = r; tint[i * 4 + 1] = g; tint[i * 4 + 2] = b; tint[i * 4 + 3] = a; aTint.needsUpdate = true; },
    /** P8 — THE CHARGE: 0 … 1 as the warning runs, up to 2 on the blast */
    charge(i, c) { if (tint[i * 4] === c) return; tint[i * 4] = c; aTint.needsUpdate = true; },
    /** P8 — THE MOUTH of the barrel as POSED + PLACED this frame (after `update`): out = its place + the barrel's direction in the world; the shader's own blend, in numbers */
    mouth(i, out) {
      const m = model.muzzle, A = mesh.instanceMatrix.array, o = i * 16, l = tint[i * 4 + 1];
      posed(m.rows, i); turn(Q1, m.p, 0, out, 0); turn(Q1, m.d, 0, out, 3);
      let x = out[0] + Q1[4], y = out[1] + Q1[5], z = out[2] + Q1[6], a = out[3], b = out[4], c = out[5];
      if (l !== 0) {
        K.hinge(i, HG); const cl = Math.cos(l), sl = Math.sin(l), dy = y - HG[1], dz = z - HG[2], b0 = b;
        y = HG[1] + cl * dy - sl * dz; z = HG[2] + sl * dy + cl * dz; b = cl * b0 - sl * c; c = sl * b0 + cl * c;
      }
      out[0] = A[o] * x + A[o + 4] * y + A[o + 8] * z + A[o + 12]; out[1] = A[o + 1] * x + A[o + 5] * y + A[o + 9] * z + A[o + 13]; out[2] = A[o + 2] * x + A[o + 6] * y + A[o + 10] * z + A[o + 14];
      out[3] = A[o] * a + A[o + 4] * b + A[o + 8] * c; out[4] = A[o + 1] * a + A[o + 5] * b + A[o + 9] * c; out[5] = A[o + 2] * a + A[o + 6] * b + A[o + 10] * c;
    },
    /** P8 — the cannon arm's shoulder as posed, in the BODY's own space */
    hinge(i, out) { const a = model.muzzle.arm; posed(a.rows, i); turn(Q1, a.p, 0, out, 0); out[0] += Q1[4]; out[1] += Q1[5]; out[2] += Q1[6]; },
    /** P8 — a point of a foot (0 left · 1 right; `p` at rest) as posed + placed this frame, in the world */
    foot(i, q, p, out) { const A = mesh.instanceMatrix.array, o = i * 16; posed(model.muzzle.feet[q], i); turn(Q1, p, 0, HG, 0); const x = HG[0] + Q1[4], y = HG[1] + Q1[5], z = HG[2] + Q1[6]; for (let k = 0; k < 3; k++) out[k] = A[o + k] * x + A[o + 4 + k] * y + A[o + 8 + k] * z + A[o + 12 + k]; },
    /** P8 — how far that arm is turned down (rad; 0 = as the clip has it) */
    lower(i, v) { if (tint[i * 4 + 1] === v) return; tint[i * 4 + 1] = v; aTint.needsUpdate = true; },
    lowered: i => tint[i * 4 + 1],
    /** P8 — the mouth in the BODY's own space at a clip's time (a set-up's ask, never a frame's): [x, y, z, dx, dy, dz] */
    mouthAt(clip, t) { const o = new Float32Array(6), m = model.muzzle; blendRow(m.rows, clipRow(list[clip], t), Q1); turn(Q1, m.p, 0, o, 0); turn(Q1, m.d, 0, o, 3); o[0] += Q1[4]; o[1] += Q1[5]; o[2] += Q1[6]; return o; },
    /** P8 — THE SURFACE's light: a row of SURFACE_LOOK */
    look(L) { const U = mat.userData.U; if (!U.uSky) return; U.uSky.value.fromArray(L.sky); U.uLow.value.fromArray(L.low); U.uLamp.value.fromArray(L.lamp); U.uRim.value.fromArray(L.rim); U.uLip.value = L.lip; },
    lit(k) { const U = mat.userData.U; if (U.uLit) U.uLit.value = k; },
    /** where it stands: x, y (up), z, its yaw (+z = 0), a scale; pitch (a lunge, a collapse), and a squash along its up (a collapse) */
    place(i, x, y, z, yaw, s, pitch = 0, squash = 1) {
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), a = mesh.instanceMatrix.array, o = i * 16, u = s * squash;
      // R = Ry(yaw) · Rx(pitch), then the scale (x, z by s; y by s × squash)
      a[o] = cy * s; a[o + 1] = 0; a[o + 2] = -sy * s; a[o + 3] = 0;
      a[o + 4] = sy * sp * u; a[o + 5] = cp * u; a[o + 6] = cy * sp * u; a[o + 7] = 0;
      a[o + 8] = sy * cp * s; a[o + 9] = -sp * s; a[o + 10] = cy * cp * s; a[o + 11] = 0;
      a[o + 12] = x; a[o + 13] = y; a[o + 14] = z; a[o + 15] = 1;
    },
    /** advance every clip by dt (s) × its rate and write the rows (ZERO GARBAGE) */
    update(dt) {
      const n = mesh.count;
      for (let i = 0; i < n; i++) {
        const c = list[cur[i]];
        if (!scrub[i]) curT[i] += dt * rate[i];
        let w = 0;
        if (fade[i] > 0) { fade[i] -= dt; oldT[i] += dt * rate[i]; w = fade[i] > 0 ? fade[i] / fadeDur[i] : 0; }
        anim[i * 4] = clipRow(c, curT[i]);
        anim[i * 4 + 1] = w > 0 ? clipRow(list[old[i]], oldT[i]) : 0;
        anim[i * 4 + 2] = w;
        anim[i * 4 + 3] = flash[i];
      }
      aAnim.needsUpdate = true; mesh.instanceMatrix.needsUpdate = true; if (aTwist) aTwist.needsUpdate = true;
    },
    /** a one-shot's end (s) — the view knows when a death has fallen */
    lenOf: clip => list[clip].len,
    dispose() { mat.dispose(); twinMat.dispose(); },
  };
  K.look(SURFACE_LOOK.day);
  return K;
}

// ---------------------------------------------------------------- the floor marks: the troopers' RINGS (they glow) + every BLOB shadow
const MARK_V = `attribute vec4 aC; varying vec2 vUv; varying vec4 vC;
void main() { vUv = uv; vC = aC; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`;
/** kind 'ring' (additive, layers 0 + 1) or 'blob' (a soft dark pool) */
export function createMarks(kind, max) {
  const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2);
  const col = new Float32Array(max * 4), aC = new THREE.InstancedBufferAttribute(col, 4).setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('aC', aC);
  const ring = kind === 'ring';
  const m = new THREE.ShaderMaterial({
    vertexShader: MARK_V,
    fragmentShader: ring
      ? 'varying vec2 vUv; varying vec4 vC; void main() { float d = length(vUv - 0.5) * 2.0; float a = smoothstep(0.62, 0.8, d) * (1.0 - smoothstep(0.86, 1.0, d)) + 0.25 * (1.0 - smoothstep(0.0, 0.8, d)) * step(d, 0.8); gl_FragColor = vec4(vC.rgb * a * vC.a, 1.0); }'
      : 'varying vec2 vUv; varying vec4 vC; void main() { float d = length(vUv - 0.5) * 2.0; float a = (1.0 - smoothstep(0.2, 1.0, d)) * vC.a; gl_FragColor = vec4(0.0, 0.0, 0.0, a); }',
    transparent: true, depthWrite: false, blending: ring ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  const mesh = new THREE.InstancedMesh(g, m, max);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false; mesh.count = 0; mesh.renderOrder = ring ? 2 : 1;
  if (ring) mesh.layers.enable(1);
  return {
    mesh,
    set count(n) { mesh.count = n; }, get count() { return mesh.count; },
    put(i, x, z, r, cr, cg, cb, a) {
      const A = mesh.instanceMatrix.array, o = i * 16;
      A[o] = r * 2; A[o + 1] = 0; A[o + 2] = 0; A[o + 3] = 0; A[o + 4] = 0; A[o + 5] = 1; A[o + 6] = 0; A[o + 7] = 0;
      A[o + 8] = 0; A[o + 9] = 0; A[o + 10] = r * 2; A[o + 11] = 0; A[o + 12] = x; A[o + 13] = ring ? 0.02 : 0.01; A[o + 14] = z; A[o + 15] = 1;
      col[i * 4] = cr; col[i * 4 + 1] = cg; col[i * 4 + 2] = cb; col[i * 4 + 3] = a;
    },
    /** P8 — a LONG pool (a lying body's): rx along `yaw`'s own x, rz along its z, at a height */
    long(i, x, y, z, rx, rz, yaw, a) {
      const A = mesh.instanceMatrix.array, o = i * 16, c = Math.cos(yaw) * 2, s = Math.sin(yaw) * 2;
      A[o] = c * rx; A[o + 1] = 0; A[o + 2] = -s * rx; A[o + 3] = 0; A[o + 4] = 0; A[o + 5] = 1; A[o + 6] = 0; A[o + 7] = 0;
      A[o + 8] = s * rz; A[o + 9] = 0; A[o + 10] = c * rz; A[o + 11] = 0; A[o + 12] = x; A[o + 13] = y + 0.012; A[o + 14] = z; A[o + 15] = 1;
      col[i * 4] = 0; col[i * 4 + 1] = 0; col[i * 4 + 2] = 0; col[i * 4 + 3] = a;
    },
    flush() { mesh.instanceMatrix.needsUpdate = true; aC.needsUpdate = true; },
  };
}

// ---------------------------------------------------------------- THE DEATH BURST (GPU particles, one pool made once)
const BURST_V = `uniform float uTime; uniform float uScale; attribute vec3 aV; attribute vec4 aT; attribute vec3 aC;
varying float vA; varying float vCell; varying vec3 vC;
void main() {
  float age = uTime - aT.x; float k = age / aT.y;
  if (age < 0.0 || k > 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; vA = 0.0; return; }
  float drag = 1.0 - 0.45 * k;
  vec3 p = position + aV * age * drag + vec3(0.0, -3.2 * step(0.5, mod(aT.w, 2.0)) + 0.6 * step(2.5, aT.w), 0.0) * age * age * 0.5;
  vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
  gl_PointSize = aT.z * (0.7 + 0.8 * k) * uScale / max(0.5, -mv.z);
  vA = (1.0 - k) * (1.0 - k * 0.4); vCell = aT.w; vC = aC;
}`;
const BURST_F = `uniform sampler2D uAtlas; varying float vA; varying float vCell; varying vec3 vC;
void main() { vec2 uv = (gl_PointCoord + vec2(mod(vCell, 2.0), floor(vCell / 2.0))) * 0.5; float a = texture2D(uAtlas, uv).a * vA; gl_FragColor = vec4(vC * a, a); }`;
/** the pool: `spawn(x, y, z, big)` writes ~24 particles (a soft core, sparks, stars, a puff) into the ring; the time is the page's (s) */
export function createBurst(atlas, { max = 512 } = {}) {
  const g = new THREE.BufferGeometry();
  const P = new Float32Array(max * 3), V = new Float32Array(max * 3), T = new Float32Array(max * 4), C = new Float32Array(max * 3);
  for (let i = 0; i < max; i++) T[i * 4] = -999;   // (born long ago, dead)
  const aP = new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage), aV = new THREE.BufferAttribute(V, 3).setUsage(THREE.DynamicDrawUsage);
  const aT = new THREE.BufferAttribute(T, 4).setUsage(THREE.DynamicDrawUsage), aC = new THREE.BufferAttribute(C, 3).setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('position', aP); g.setAttribute('aV', aV); g.setAttribute('aT', aT); g.setAttribute('aC', aC);
  const U = { uTime: { value: 0 }, uScale: { value: 400 }, uAtlas: { value: atlas } };
  const m = new THREE.ShaderMaterial({ uniforms: U, vertexShader: BURST_V, fragmentShader: BURST_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 5; pts.layers.set(0);
  // (P6 — THE BLOOM PASS DRAWS TWINS, HIGH RISE's LAG RULE 2: the same points + the same uniforms through a material of their own, on layer 1 only —
  //  one material drawn to the screen AND into the glow's target was re-keyed by three at every switch)
  const m2 = new THREE.ShaderMaterial({ uniforms: U, vertexShader: BURST_V, fragmentShader: BURST_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const twin = new THREE.Points(g, m2); twin.frustumCulled = false; twin.renderOrder = 5; twin.layers.set(1);
  let head = 0, dirty = false, seed = 0x2545f491, cap = max;
  const rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 4294967296; };
  const one = (x, y, z, vx, vy, vz, life, size, cell, r, gg, b, now) => {
    const i = head; head = (head + 1) % cap;
    P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; V[i * 3] = vx; V[i * 3 + 1] = vy; V[i * 3 + 2] = vz;
    T[i * 4] = now; T[i * 4 + 1] = life; T[i * 4 + 2] = size; T[i * 4 + 3] = cell; C[i * 3] = r; C[i * 3 + 1] = gg; C[i * 3 + 2] = b;
  };
  return {
    points: pts, twin, U,
    /** the tiers trim the COUNT, never the look (FREEFALL's rule): tier 0 → half the pool */
    setCap(n) { cap = Math.max(32, Math.min(max, n)); head %= cap; },
    /** a death's burst: the green family — a white-hot core, green, cyan edges (never orange / red) */
    spawn(x, y, z, big, now, core = 1) {   // (core = how strong its white-hot middle is)
      const k = big ? 1.6 : 1, w = Math.sqrt(core);
      one(x, y, z, 0, 0.4, 0, 0.32, 1.5 * k * w, 0, 0.75 * core * core, core, 0.8 * core * core, now);              // the flash (circle_05)
      one(x, y, z, 0, 0.25, 0, 0.55, 1.1 * k * w, 0, 0.25 * core, core, 0.45 * core, now);
      for (let s = 0; s < 12; s++) { const a = rnd() * 6.283, e = 0.3 + rnd() * 0.9, sp = (2.4 + rnd() * 2.6) * k;
        one(x, y, z, Math.cos(a) * sp * Math.cos(e), Math.sin(e) * sp, Math.sin(a) * sp * Math.cos(e), 0.35 + rnd() * 0.3, 0.22 * k, 1, 0.45, 1.0, 0.55 + rnd() * 0.4, now); }   // sparks (spark_04)
      for (let s = 0; s < 6; s++) { const a = rnd() * 6.283, sp = (0.8 + rnd() * 1.4) * k;
        one(x, y + 0.2, z, Math.cos(a) * sp, 0.6 + rnd() * 1.2, Math.sin(a) * sp, 0.5 + rnd() * 0.3, 0.32 * k, 2, 0.3, 0.95, 1.0, now); }   // stars (star_06) — the cyan edge
      for (let s = 0; s < 3; s++) { const a = rnd() * 6.283;
        one(x + Math.cos(a) * 0.2, y + 0.1, z + Math.sin(a) * 0.2, Math.cos(a) * 0.3, 0.5, Math.sin(a) * 0.3, 0.9, 1.0 * k, 3, 0.06, 0.22, 0.12, now); }   // a dark-green puff (smoke_04)
      dirty = true;
    },
    /** ONE sprite into the ring (P6 — the wreck's alien fire, a trail): where · its velocity · its life (s) · its size · its cell (0 soft · 1 spark · 2 star · 3 smoke) · its colour */
    emit(x, y, z, vx, vy, vz, life, size, cell, r, g, b, now) { one(x, y, z, vx, vy, vz, life, size, cell, r, g, b, now); dirty = true; },
    /** once a frame: the clock + the upload when something spawned */
    frame(now, scale) { U.uTime.value = now; U.uScale.value = scale; if (dirty) { aP.needsUpdate = aV.needsUpdate = aT.needsUpdate = aC.needsUpdate = true; dirty = false; } },
  };
}

// ---------------------------------------------------------------- THE BLOOM (layer 1 → half size → blurred at a quarter → added back)
const QUAD_V = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const BLUR_F = `uniform sampler2D tMap; uniform vec2 uStep; varying vec2 vUv;
void main() { vec3 c = texture2D(tMap, vUv).rgb * 0.227; c += (texture2D(tMap, vUv + uStep * 1.385).rgb + texture2D(tMap, vUv - uStep * 1.385).rgb) * 0.316;
  c += (texture2D(tMap, vUv + uStep * 3.231).rgb + texture2D(tMap, vUv - uStep * 3.231).rgb) * 0.07; gl_FragColor = vec4(c, 1.0); }`;
export function createBloom(renderer) {
  const opt = { depthBuffer: true, stencilBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: THREE.HalfFloatType };
  const a = new THREE.WebGLRenderTarget(4, 4, opt), b = new THREE.WebGLRenderTarget(4, 4, { ...opt, depthBuffer: false }), c = new THREE.WebGLRenderTarget(4, 4, { ...opt, depthBuffer: false });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.Camera();
  quad.frustumCulled = false; qs.add(quad);
  const blur = new THREE.ShaderMaterial({ vertexShader: QUAD_V, fragmentShader: BLUR_F, uniforms: { tMap: { value: null }, uStep: { value: new THREE.Vector2() } }, depthTest: false, depthWrite: false });
  const add = new THREE.ShaderMaterial({ vertexShader: QUAD_V, fragmentShader: 'uniform sampler2D tMap; uniform float uK; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(tMap, vUv).rgb * uK, 1.0); }',
    uniforms: { tMap: { value: null }, uK: { value: 1.1 } }, depthTest: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending });
  const black = new THREE.Color(0x000000), keep = new THREE.Color();
  return {
    k: add.uniforms.uK,
    size(w, h) { a.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1)); b.setSize(Math.max(2, w >> 2), Math.max(2, h >> 2)); c.setSize(Math.max(2, w >> 2), Math.max(2, h >> 2)); },
    /** the offscreen passes BEFORE the main picture (a tiled GPU never breaks its canvas pass off — JAYWALK's BLOOM SPLIT) */
    prepare(scene, cam) {
      const bg = scene.background, auto = renderer.autoClear;
      renderer.getClearColor(keep); const alpha = renderer.getClearAlpha();
      scene.background = null; renderer.setClearColor(black, 1);
      renderer.setRenderTarget(a); renderer.clear();
      cam.layers.set(1); renderer.render(scene, cam); cam.layers.set(0);
      scene.background = bg;
      quad.material = blur;
      blur.uniforms.tMap.value = a.texture; blur.uniforms.uStep.value.set(1 / b.width, 0); renderer.setRenderTarget(b); renderer.render(qs, qc);
      blur.uniforms.tMap.value = b.texture; blur.uniforms.uStep.value.set(0, 1 / c.height); renderer.setRenderTarget(c); renderer.render(qs, qc);
      renderer.setRenderTarget(null); renderer.setClearColor(keep, alpha); renderer.autoClear = auto;
    },
    /** the blurred lights ADDED over the canvas, right after the main picture */
    composite() {
      const auto = renderer.autoClear;
      quad.material = add; add.uniforms.tMap.value = c.texture;
      renderer.autoClear = false; renderer.render(qs, qc); renderer.autoClear = auto;
    },
    dispose() { a.dispose(); b.dispose(); c.dispose(); quad.geometry.dispose(); blur.dispose(); add.dispose(); },
  };
}
