// BOT BLITZ — THE SHARED SHADER PIECES + THE BLOOM (P1 — docs/botblitz.md "THE PICTURE"): the bend (one crest for everything), the small additive
// quads, the bloom of TWINS with its occluders (SIDEWAYS P2B's fix: the glow's own scene draws the solid things black first).
import * as THREE from 'three';

/** THE BEND: a point `f` ahead of the army drops f² × uBend (behind it: nothing) — every vertex on the causeway goes through this one line */
export const BEND = /* glsl */`
uniform float uBend;
float drop(float f) { return f > 0.0 ? f * f * uBend : 0.0; }`;
/** linear → what the screen shows (the scene's target holds display colours: 8 bits, no banding, blends as a canvas does) */
export const SRGB = /* glsl */`
vec3 bbShow(vec3 c) { c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(0.41666)) - 0.055, step(0.0031308, c)); }`;
export const ADDITIVE = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
export const QUAD_V = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
/** `cnt` floats of an attribute from its start → the GPU at the next draw (only what is used goes up) */
export const upload = (a, cnt) => { const u = a._updateRange; if (u) { u.offset = 0; u.count = cnt; } a.needsUpdate = true; };
/** a geometry drawn n times with its own attributes ({ name: itemSize }) → { geo, a: { name: attribute } } */
export function instanced(base, n, names) {
  const g = new THREE.InstancedBufferGeometry(), a = {};
  g.index = base.index;
  for (const k of Object.keys(base.attributes)) g.setAttribute(k, base.attributes[k]);
  for (const k of Object.keys(names)) { a[k] = new THREE.InstancedBufferAttribute(new Float32Array(n * names[k]), names[k]); a[k].setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a[k]); }
  g.instanceCount = 0;
  return { geo: g, a };
}
export const still = m => { m.frustumCulled = false; m.matrixAutoUpdate = false; return m; };

/** THE INVERTED HULL (outlines — the hero + the gates): the shape pushed `w` out along its normals (averaged by place: no cracks), inside out */
export function hull(geo, w) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(), P = g.attributes.position, N = g.attributes.normal, map = new Map(), key = i => `${Math.round(P.getX(i) * 2e4)},${Math.round(P.getY(i) * 2e4)},${Math.round(P.getZ(i) * 2e4)}`;
  for (let i = 0; i < P.count; i++) { const k = key(i), v = map.get(k) || map.set(k, new THREE.Vector3()).get(k); v.x += N.getX(i); v.y += N.getY(i); v.z += N.getZ(i); }
  for (const v of map.values()) v.normalize();
  const out = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) { const v = map.get(key(i)), j = (i - (i % 3)) + (2 - (i % 3)); out[j * 3] = P.getX(i) + v.x * w; out[j * 3 + 1] = P.getY(i) + v.y * w; out[j * 3 + 2] = P.getZ(i) + v.z * w; }
  const h = new THREE.BufferGeometry();
  h.setAttribute('position', new THREE.BufferAttribute(out, 3)); h.computeVertexNormals();
  return h;
}

const BLUR_F = `precision highp float; uniform sampler2D tMap; uniform vec2 uStep; varying vec2 vUv;
void main() { vec3 c = texture2D(tMap, vUv).rgb * 0.227; c += (texture2D(tMap, vUv + uStep * 1.385).rgb + texture2D(tMap, vUv - uStep * 1.385).rgb) * 0.316;
  c += (texture2D(tMap, vUv + uStep * 3.231).rgb + texture2D(tMap, vUv - uStep * 3.231).rgb) * 0.07; gl_FragColor = vec4(c, 1.0); }`;
/** THE BLOOM: `prepare` BEFORE the main picture (a tiled GPU never breaks its pass off); the caller lays `texture()` in with its last quad */
export function createBloom(renderer) {
  const opt = { depthBuffer: false, stencilBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: THREE.HalfFloatType };
  const a = new THREE.WebGLRenderTarget(4, 4, { ...opt, depthBuffer: true }), b = new THREE.WebGLRenderTarget(4, 4, opt), d = new THREE.WebGLRenderTarget(4, 4, opt);
  const blur = new THREE.ShaderMaterial({ vertexShader: QUAD_V, fragmentShader: BLUR_F, uniforms: { tMap: { value: null }, uStep: { value: new THREE.Vector2() } }, depthTest: false, depthWrite: false });
  const quad = still(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blur)), qs = new THREE.Scene(), qc = new THREE.Camera(), U = blur.uniforms;
  qs.add(quad);
  return {
    size(w, h) { a.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1)); b.setSize(Math.max(2, w >> 2), Math.max(2, h >> 2)); d.setSize(Math.max(2, w >> 2), Math.max(2, h >> 2)); },
    prepare(scene, cam) {
      renderer.setRenderTarget(a); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, cam);
      U.tMap.value = a.texture; U.uStep.value.set(1 / b.width, 0); renderer.setRenderTarget(b); renderer.render(qs, qc);
      U.tMap.value = b.texture; U.uStep.value.set(0, 1 / d.height); renderer.setRenderTarget(d); renderer.render(qs, qc);
      renderer.setRenderTarget(null);
    },
    texture: () => d.texture,
    dispose() { a.dispose(); b.dispose(); d.dispose(); quad.geometry.dispose(); blur.dispose(); },
  };
}
