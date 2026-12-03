// LIGHTS OUT P3 — THE BIG ONES (a VIEW only — docs/lightsout.md "DRAWING THE HORDE"): THE OVERLORD (not rigged: its float, bob, tilt,
// landing, slam + cast are CODE motion; its CAPE sways in the vertex shader by the packer's per-vertex `sway` weight), THE MOTHERSHIP
// (Quaternius "Pancake") + THE SCOUT SHIP (Quaternius "Striker", ~0.5×): their palette colours RE-TINTED IN CODE — the greys → gunmetal,
// the accent (the Pancake's orange, the Striker's blue) → teal / green that GLOWS by night (the palette rule: no orange, no gold, red =
// danger only). Each has a glow TWIN on layer 1 (the bloom's), black where nothing glows. ZERO GARBAGE in `frame`.
import * as THREE from 'three';

const SWAY_GLSL = `uniform float uTime; attribute float sway;
vec3 loSway(vec3 p) { float w = sway * sway; float ph = uTime * 1.6 + p.y * 0.9 + p.x * 0.7;
  return vec3(sin(ph * 0.8 + 1.3) * 0.10, 0.0, -0.18 - sin(ph) * 0.16 - sin(ph * 2.3) * 0.05) * w; }`;

/** THE OVERLORD: 5.55 m, hovering — the lit mesh (its brain + trim glow hard) + its glow twin */
export function createOverlord(model) {
  const T = { value: 0 };
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, map: model.map, roughness: 0.55, metalness: 0.1, emissiveMap: model.glow, emissive: new THREE.Color(0xffffff), emissiveIntensity: 2.2, side: model.double ? THREE.DoubleSide : THREE.FrontSide });
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = T;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${SWAY_GLSL}`).replace('#include <begin_vertex>', 'vec3 transformed = position + loSway(position);');
  };
  m.customProgramCacheKey = () => 'lo-overlord';
  const mesh = new THREE.Mesh(model.geo, m); mesh.layers.set(0);
  const tm = new THREE.ShaderMaterial({
    uniforms: { uTime: T, uGlow: { value: model.glow }, uK: { value: 3.0 } },
    vertexShader: `${SWAY_GLSL}\nvarying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position + loSway(position), 1.0); }`,
    fragmentShader: 'uniform sampler2D uGlow; uniform float uK; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(uGlow, vUv).rgb * uK, 1.0); }',
    side: model.double ? THREE.DoubleSide : THREE.FrontSide,
  });
  const twin = new THREE.Mesh(model.geo, tm); twin.layers.set(1);
  const root = new THREE.Group(); root.add(mesh, twin);
  // the code motion: a state + its start (s): 'hover' · 'land' (descends 1.6 s onto the pad) · 'slam' (rise, then drive down 0.9 s) · 'cast' (arms of light: a lean back + a shiver, 1.2 s)
  let mode = 'hover', since = 0, x = 0, z = 0, yaw = 0, hoverY = 1.4;
  const O = {
    root, mesh, twin, U: { glow: m, twinK: tm.uniforms.uK },
    at(px, pz, pyaw) { x = px; z = pz; yaw = pyaw; },
    act(what, now) { mode = what; since = now; },
    get mode() { return mode; },
    /** where it is this frame: nothing made (ZERO GARBAGE) */
    frame(now) {
      T.value = now;
      const t = now - since;
      let y = hoverY + Math.sin(now * 1.3) * 0.18, tilt = Math.sin(now * 0.9) * 0.05, lean = Math.sin(now * 0.7) * 0.04, s = 1;
      if (mode === 'land') { const k = Math.min(1, t / 1.6), e = 1 - (1 - k) * (1 - k) * (1 - k); y = 6 + (0.05 - 6) * e; tilt = (1 - k) * 0.12; if (k >= 1) y = 0.05 + Math.max(0, 0.25 - t + 1.6) * 0.2; }
      else if (mode === 'slam') { if (t < 0.5) { y = hoverY + t * 2.2; lean = -t * 0.35; } else if (t < 0.75) { const k = (t - 0.5) / 0.25; y = hoverY + 1.1 - (hoverY + 1.05) * k * k; lean = -0.17 + 0.4 * k; } else { const k = Math.min(1, (t - 0.75) / 0.6); y = 0.05 + (hoverY - 0.05) * k * k; lean = 0.23 * (1 - k); s = 1 + 0.04 * Math.max(0, 1 - (t - 0.75) * 6); if (k >= 1) mode = 'hover'; } }
      else if (mode === 'cast') { const k = Math.min(1, t / 1.2); lean = -Math.sin(k * Math.PI) * 0.2; tilt += Math.sin(t * 40) * 0.012 * Math.sin(k * Math.PI); y += Math.sin(k * Math.PI) * 0.5; O.U.glow.emissiveIntensity = 2.2 + 3 * Math.sin(k * Math.PI); if (k >= 1) { mode = 'hover'; O.U.glow.emissiveIntensity = 2.2; } }
      root.position.set(x, y, z); root.rotation.set(lean, yaw, tilt, 'YXZ'); root.scale.setScalar(s);
    },
  };
  return O;
}

const SHIP_TINT = `
  { float l = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)); float mx = max(max(diffuseColor.r, diffuseColor.g), diffuseColor.b), mn = min(min(diffuseColor.r, diffuseColor.g), diffuseColor.b);
    float sat = (mx - mn) / (mx + 0.0001); float acc = smoothstep(0.35, 0.55, sat);
    vec3 metal = uMetal * (0.18 + 1.9 * l); diffuseColor.rgb = mix(metal, uAccent * (0.25 + 2.0 * l), acc); vLoAcc = acc; }`;
/** a ship: the lit mesh (flat-shaded, re-tinted) + its glow twin (the accent parts glow) */
export function createShip(model, { metal = [0.62, 0.7, 0.8], accent = [0.1, 0.95, 0.85], glow = 1.2 } = {}) {
  const U = { uMetal: { value: new THREE.Color().fromArray(metal) }, uAccent: { value: new THREE.Color().fromArray(accent) }, uGlowK: { value: glow } };
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, flatShading: true, roughness: 0.38, metalness: 0.55, side: model.double ? THREE.DoubleSide : THREE.FrontSide });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uMetal; uniform vec3 uAccent; uniform float uGlowK; float vLoAcc;')
      .replace('#include <color_fragment>', `#include <color_fragment>\n${SHIP_TINT}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += uAccent * vLoAcc * uGlowK * 0.6;');
  };
  m.customProgramCacheKey = () => 'lo-ship';
  const mesh = new THREE.Mesh(model.geo, m); mesh.layers.set(0);
  const tm = new THREE.ShaderMaterial({
    uniforms: { uAccent: U.uAccent, uK: U.uGlowK },
    vertexShader: 'attribute vec3 color; varying vec3 vC; void main() { vC = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 uAccent; uniform float uK; varying vec3 vC;
void main() { float mx = max(max(vC.r, vC.g), vC.b), mn = min(min(vC.r, vC.g), vC.b); float acc = smoothstep(0.35, 0.55, (mx - mn) / (mx + 0.0001)); gl_FragColor = vec4(uAccent * acc * uK, 1.0); }`,
    side: model.double ? THREE.DoubleSide : THREE.FrontSide,
  });
  const twin = new THREE.Mesh(model.geo, tm); twin.layers.set(1);
  const root = new THREE.Group(); root.add(mesh, twin);
  return { root, mesh, twin, U };
}
