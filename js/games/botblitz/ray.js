// BOT BLITZ — HIS LASERS, the picture (P4C, docs/botblitz.md "THE BOSS'S BEAMS"): ONE straight, round beam ON THE SCREEN, from the tip of his claw (or out of his core) to the army — through the air, no bend at
// the horizon, nothing painted on the road. Its place is said in the page's own px, row by row: `half` px wide each way at the tip, the RULES' OWN WIDTH in the army's row, straight on from there to its end just
// behind the round crowd. A claw = one beam over its lane; the MEGA LASER = two fans, left + right of the gap. DECORATION: fight.js says when, engine.js who is hit. No purple, no pink.
import * as THREE from 'three';
import { ADDITIVE, still, instanced, upload } from './glsl.js';
import { raysOf, RAY } from './look.js';

export function createRay(S) {
  const { geo, a } = instanced(new THREE.PlaneGeometry(1, 1), 2, { aT: 4, aA: 4 }), T = a.aT.array, A = a.aA.array, U = { uV: { value: new THREE.Vector2(1, 1) }, uTime: S.uTime, uEnd: { value: 0 }, uGrow: { value: 1 }, uThin: { value: 0 }, uWall: { value: new THREE.Vector4(0, 0, 0, 0) }, uHim: { value: new THREE.Vector3(0, 0, 0) } }, L = [];   // (uHim: where THE LEADER stands, px + how far round him the light dims, P4D)
  const V = 'uniform vec2 uV; uniform float uEnd; attribute vec4 aT, aA; varying vec2 vP; varying vec4 vT, vA; void main() { vT = aT; vA = aA; float y = mix(aT.y, uEnd + 6.0, position.y + 0.5), s = (y - aT.y) / (aA.y - aT.y), c = mix(aT.x, aA.x, s), h = mix(aT.z, aA.z, s) + 2.0; vP = vec2(c + position.x * 2.0 * h, y); gl_Position = vec4(vP.x * uV.x - 1.0, 1.0 - vP.y * uV.y, 0.0, 1.0); }';
  const mk = glow => still(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, ...ADDITIVE, depthTest: false, side: THREE.DoubleSide, vertexShader: V, fragmentShader: `precision highp float; uniform float uTime, uEnd, uGrow, uThin; uniform vec4 uWall; uniform vec3 uHim; varying vec2 vP; varying vec4 vT, vA;
    void main() { float s = (vP.y - vT.y) / (vA.y - vT.y), full = mix(vT.z, vA.z, s), h = full * uGrow, x = vP.x - mix(vT.x, vA.x, s), t = uTime;
      // (it goes out as a thin white thread)
      if (uThin > 0.0) { float d = abs(x) / (0.6 + 2.6 * uThin), a = (1.0 - smoothstep(0.55, 1.0, d)) * min(1.0, uThin * 3.0) * step(vP.y, uEnd); if (a < 0.01) discard; gl_FragColor = vec4(vec3(1.0, 0.95, 0.9) * a, ${glow ? '0.0' : 'a'}); return; }
      float u = x / h, q = 1.0 - u * u; if (q <= 0.0) discard; float r = sqrt(q), edge = (1.0 - abs(u)) * h, e = uEnd - min(h * 0.24, 24.0) * (1.0 - r) - vP.y;
      // (HIS ARMY SAVES HIM: the light ends at the wall of bots, white where it breaks on it)
      if (uWall.w > 0.5) { float w = (vP.x - uWall.x) / uWall.y, y1 = vP.y - uWall.z, side1 = 1.0 + 0.16 * max(0.0, y1 / uWall.y - 0.9); if (abs(w) < 1.0) e = min(e, uWall.y * 0.95 * (1.0 - sqrt(1.0 - w * w)) - y1); else if (y1 > uWall.y * 0.9) e = min(e, (abs(w) - side1) * uWall.y * 1.6 + 1.0); }   // (round, as a shield: it runs off to both sides)
      if (e < 0.0) discard;
      // (rings + threads that race towards you: far apart near you, close together at him)
      float run = 2.6 / (s + 0.16) + t * 13.0, bow = r * min(0.9, h / 60.0), ring = fract(run * 0.5 + bow * 0.55), band = smoothstep(0.0, 0.1, ring) * (1.0 - smoothstep(0.14, 0.34, ring)), thr = smoothstep(0.9, 1.0, sin(u * 5.0 + run * 1.1)) + smoothstep(0.93, 1.0, sin(u * 8.0 - run * 1.7 + 2.0));
      float side = x < 0.0 ? 0.0 : 2.4, wob = min(1.0, h / 34.0) * (2.2 + 1.5 * sin(vP.y * 0.085 - t * 41.0 + side) + 1.1 * sin(vP.y * 0.19 - t * 57.0 + side * 2.0)), rim = min(h * 0.16, 3.0) + wob * 0.8;
      float wh = min(h * 0.32, ${RAY.white.toFixed(1)}) * (0.9 + 0.1 * sin(vP.y * 0.06 - t * 37.0 + side)), in1 = 1.0 - smoothstep(wh * 0.72, wh, abs(x)), near = 1.0 - smoothstep(wh, wh + min(16.0, h * 0.3), abs(x));
      vec3 c = mix(vec3(0.66, 0.0, 0.035), vec3(1.0, 0.09, 0.075), smoothstep(0.25, 0.95, r)); c = mix(c, vec3(1.0, 0.33, 0.13), 0.8 * band); c = mix(c, vec3(1.0, 0.5, 0.2), 0.5 * min(1.0, thr)); c = mix(c, vec3(1.0, 0.45, 0.2), 0.75 * near);
      c = mix(vec3(0.13, 0.0, 0.012), c, smoothstep(rim - 1.0, rim + 0.8, edge)); c = mix(c, vec3(1.0, 0.98, 0.94), in1);
      // (WHERE IT HITS: a white-hot pool with flames standing on it, right across the deadly width)
      float n = sin(x * 0.21 + t * 23.0) * sin(x * 0.083 - t * 17.0) + 0.6 * sin(x * 0.47 - t * 31.0), lick = 15.0 + 9.0 * n, k = min(1.0, h / 40.0), pool = 1.0 - smoothstep(5.0 * k, (lick + 4.0) * k, e), fire = 1.0 - smoothstep(lick * k, (lick * 2.1 + 12.0) * k, e);
      c = mix(c, vec3(1.0, 0.56, 0.16), fire * 0.9); c = mix(c, vec3(1.0, 0.97, 0.88), pool); c = mix(vec3(0.13, 0.0, 0.012), c, smoothstep(0.4, 2.2, edge));
      ${glow ? 'gl_FragColor = vec4(c * c * (0.16 + 0.3 * max(in1, pool)) * smoothstep(0.35, 1.0, length(vP - uHim.xy) / max(1.0, uHim.z)), 0.0);' : 'float a = 0.95 * smoothstep(0.0, 1.2, edge) * smoothstep(0.0, 2.0, e); gl_FragColor = vec4(c, 1.0) * a;'} }` })));
  const mesh = mk(0), glow = mk(1); mesh.renderOrder = glow.renderOrder = 4.05; mesh.visible = glow.visible = false; geo.instanceCount = 0; let gone = 0, grow = 0.4, n = 0, w = 390, h = 844;
  return {
    mesh, glow, him: U.uHim, rays: () => L.slice(0, n), end: () => U.uEnd.value, size(W, H) { w = W; h = H; U.uV.value.set(2 / W, 2 / H); }, clear() { gone = n = 0; mesh.visible = glow.visible = false; },
    /** ONE FRAME of a burn (its full width from the third frame on, also while the world stands still for a breath as it hits him): `wall` = [x, half, y] px where the army stops it, or null */
    burn(kind, lx, from, k, spot, wall) { n = raysOf(kind, lx, from, k, spot, L); if (gone !== RAY.thread) grow = 0.4; U.uGrow.value = grow; grow = Math.min(1, grow + 0.3); U.uThin.value = 0; U.uEnd.value = h * RAY.end; if (wall) U.uWall.value.set(wall[0], wall[1], wall[2], 1); else U.uWall.value.w = 0; gone = RAY.thread; put(); },
    /** … and after it: the thread, thinner + thinner */
    rest(dt) { if (gone <= 0) { mesh.visible = glow.visible = false; return; } gone -= dt; U.uThin.value = Math.max(0.001, gone / RAY.thread); put(); },
    warm() { L[0] = [0, 0, 1, 0, 1, 1]; n = 1; put(); return () => { mesh.visible = glow.visible = false; n = 0; }; },
    dispose() { geo.dispose(); mesh.material.dispose(); glow.material.dispose(); },
  };
  function put() { for (let i = 0; i < n; i++) { const q = L[i], o = i * 4; T[o] = q[0]; T[o + 1] = q[1]; T[o + 2] = q[2]; A[o] = q[3]; A[o + 1] = q[4]; A[o + 2] = q[5]; } upload(a.aT, n * 4); upload(a.aA, n * 4); geo.instanceCount = n; mesh.visible = glow.visible = n > 0; }
}
