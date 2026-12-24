// BOT BLITZ — THE MOTHERSHIP + THE RIDE, the picture (docs/botblitz.md "THE STOPS"): the ship that sweeps in over the causeway, its light, the warp between two zones.
// DECORATION: the rules know only how many ticks a stop takes (tuning.js#DOCK). Where everything is when: pose.js.
import * as THREE from 'three';
import { ADDITIVE, BEND, QUAD_V, still } from './glsl.js';
import { loadModel } from './model.js';

export function createShip(S, reduced = false) {
  const group = new THREE.Group(), glow = new THREE.Group();
  // THE LIGHT: a cone from its belly to the army + the pool on the causeway, one mesh (kind 0 / 1)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0, -1, -1, 1, 1, -1, 1, -1, 1, 1, 1, 1, 1], 3)); g.setIndex([0, 1, 2, 1, 3, 2, 4, 5, 6, 5, 7, 6]);
  const U = { uBend: S.uBend, uTime: S.uTime, uA: { value: new THREE.Vector4() }, uB: { value: new THREE.Vector4() }, uNight: S.uNight };
  const V = `${BEND}\nuniform vec4 uA, uB; varying vec2 vQ; varying float vK, vX;
    void main() { vK = position.z; vQ = position.xy; vec3 p = vK < 0.5 ? mix(vec3(uB.x + position.x * uB.z, 0.05, -uB.y), vec3(uA.x + position.x * 0.95, uA.y - 0.4, -uA.z), position.y) : vec3(uB.x + position.x * uB.z * 1.12, 0.05, -uB.y - position.y * uB.w * 1.12); vX = p.x;
      gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`;
  const F = k => `precision highp float; uniform vec4 uA; uniform float uTime, uNight; varying vec2 vQ; varying float vK, vX;
    void main() { float a; if (vK < 0.5) { float d = abs(vQ.x); a = smoothstep(0.0, 0.5, vQ.y) * (1.0 - smoothstep(0.7, 1.0, d)) * (0.3 + 0.34 * vQ.y + 0.1 * step(0.5, fract(vQ.y * 5.0 - uTime * 1.6)) + 0.16 * smoothstep(0.62, 0.72, d) * (1.0 - smoothstep(0.8, 0.9, d))); }
      else { float d = length(vQ); a = 0.3 * (1.0 - smoothstep(0.86, 0.9, d)) + 0.75 * smoothstep(0.84, 0.87, d) * (1.0 - smoothstep(0.95, 0.99, d)); a *= 1.0 - smoothstep(4.3, 4.42, abs(vX)); }   // (it stays on the causeway)
      a *= uA.w; gl_FragColor = vec4(mix(vec3(0.35, 0.86, 1.0), vec3(1.0), 0.35) * a * ${k ? '0.4' : '1.0'}, a * mix(0.75, 0.35, uNight)); }`;
  const light = still(new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: V, fragmentShader: F(0), side: THREE.DoubleSide, ...ADDITIVE }))), lightG = still(new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: V, fragmentShader: F(1), side: THREE.DoubleSide, ...ADDITIVE })));
  light.renderOrder = 7.5; light.visible = lightG.visible = false; group.add(light); glow.add(lightG);
  // THE WARP: long streaks out of one point, over the whole picture (the count + the score stay on top). A streak is longer than its step from one frame to the next: it flows, it never flickers
  const wU = { uTime: S.uTime, uW: { value: 0 }, uAsp: { value: 0.46 }, uCalm: { value: reduced ? 1 : 0 } };
  const warp = still(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: wU, vertexShader: QUAD_V, depthTest: false, depthWrite: false, ...ADDITIVE, fragmentShader: `precision highp float; uniform float uTime, uW, uAsp, uCalm; varying vec2 vUv;
    float h1(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
    void main() { vec2 p = (vUv - vec2(0.5, 0.62)) * vec2(uAsp, 1.0) * 2.0; float r = length(p), an = atan(p.y, p.x) / 6.28318 + 0.5, L = log(max(r, 0.02));
      vec3 c = mix(vec3(0.02, 0.05, 0.2), vec3(0.05, 0.16, 0.5), smoothstep(1.3, 0.0, r)); float s = 0.0;
      for (int i = 0; i < 2; i++) { float n = i == 0 ? 46.0 : 78.0, q = an * n, id = floor(q), h = h1(id + float(i) * 101.0), w = abs(fract(q) - 0.5), z = fract(L * 0.42 + h * 7.0 - uTime * (1.1 + 0.5 * h));
        s += step(0.3, h) * (1.0 - smoothstep(0.1 + 0.16 * h, 0.2 + 0.2 * h, w)) * smoothstep(0.0, 0.5, z) * (1.0 - smoothstep(0.86, 1.0, z)) * smoothstep(0.05, 0.4, r); }
      s *= 1.0 - uCalm; c += mix(vec3(0.3, 0.75, 1.0), vec3(1.0), 0.45) * min(1.0, s) * 0.85 + vec3(0.35, 0.7, 1.0) * 0.42 * exp(-r * r * 9.0);
      float a = clamp(uW * 2.2 - (1.25 - min(r, 1.25)) * 0.96, 0.0, 1.0); gl_FragColor = vec4(c * a, a); }` })));
  warp.renderOrder = 30; warp.visible = false; group.add(warp);
  let ship = null, gone = false;
  const ready = loadModel('mothership', S, 1, { rim: [0.45, 0.95, 1], outline: 0.035, shine: 0.18 }).then(L => { if (!L) return; if (gone) { L.dispose(); return; } ship = L; L[0].white(0.05); for (const m of L[0].group.children) { m.material.transparent = true; m.renderOrder = 8; } group.add(L[0].group);   // (over the gates' numbers, which are drawn last)
    glow.add(L[0].glow); }, () => {});
  return {
    group, glow, ready, tris: () => (ship ? ship.tris : 0),
    /** THIS FRAME: the pose (poseOf) · over the army's middle `x`, how wide + long its light is · off = none of it */
    frame(P, x, half, long, time, asp) {
      const on = !!P; if (ship) ship[0].show(on && P.warp < 1);
      light.visible = lightG.visible = on && P.light > 0.01; warp.visible = on && P.warp > 0.001; if (!on) return;
      const sx = x * 0.7 + P.x, bob = Math.sin(time * 2.4) * 0.07;
      if (ship) ship[0].place(sx, P.y + bob, P.f, time * 0.5, SIZE, 0, 0.1);
      U.uA.value.set(sx, P.y + bob, P.f, P.light); U.uB.value.set(x, 0, half, long); wU.uW.value = P.warp; wU.uAsp.value = asp;
    },
    /** the warm-up: all of it, once → put away again */
    warm() { if (ship) { ship[0].show(true); ship[0].place(0, 6, 0, 0, 0.01); } light.visible = lightG.visible = warp.visible = true; wU.uW.value = 0.01; return () => { if (ship) ship[0].show(false); light.visible = lightG.visible = warp.visible = false; }; },
    dispose() { gone = true; g.dispose(); for (const m of [light, lightG, warp]) m.material.dispose(); warp.geometry.dispose(); if (ship) ship.dispose(); },
  };
}
/** its size: ~6 units across */
const SIZE = 0.6;
