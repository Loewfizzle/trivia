// BOT BLITZ — THE PODS (P4B — docs/botblitz.md "THE PODS"): an upright SIX-SIDED CANISTER of blue glass with a cyan glow, white caps, a thick navy outline, built in code (gray steel lies on
// its side + has a red seam: nobody mixes the two up). What it holds (a white icon) + its hits stand on the glass: labels.js's signs, foes.js lays them. One instanced draw.
import * as THREE from 'three';
import { BEND, instanced, still, hull, upload } from './glsl.js';
import { MEGA } from './tuning.js';

/** where its glass starts + ends (units, before its size) · how far its front stands before its middle · its size, MEGA BOT's is 1.4 × as big */
export const GLASS = Object.freeze([0.3, 2.35]), SIDE = 0.74, POD_K = 1, sizeOf = v => POD_K * (v === MEGA ? 1.4 : 1);
const MOST = 6, R = 0.84;

/** the canister: its glass + its two caps, flat sides (aK: 0 the glass · 1 a cap · 2 the dark lip under a cap) */
function geometry() {
  const L = [], add = (g, k) => { const q = g.toNonIndexed(); q.computeVertexNormals(); L.push([q, k]); }, hex = (r0, r1, h, y) => { const g = new THREE.CylinderGeometry(r0, r1, h, 6, 1); g.rotateY(Math.PI / 6); g.translate(0, y + h / 2, 0); return g; };
  add(hex(R, R, GLASS[1] - GLASS[0], GLASS[0]), 0);
  add(hex(R * 0.92, R * 1.08, 0.2, GLASS[1] + 0.07), 1); add(hex(R * 1.02, R * 1.02, 0.08, GLASS[1]), 2);
  add(hex(R * 1.08, R * 1.12, 0.22, 0), 1); add(hex(R * 1.02, R * 1.02, 0.09, 0.21), 2);
  let n = 0; for (const [g] of L) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), K = new Float32Array(n); let o = 0;
  for (const [g, k] of L) { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); K.fill(k, o, o + g.attributes.position.count); o += g.attributes.position.count; g.dispose(); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N, 3)); geo.setAttribute('aK', new THREE.BufferAttribute(K, 1));
  return geo;
}

export function createPods(S) {
  const base = geometry(), edge = hull(base, 0.085), Q = instanced(base, MOST, { aP: 4, aS: 4 }), E = new THREE.InstancedBufferGeometry();
  for (const k of ['position', 'normal']) E.setAttribute(k, edge.attributes[k]); for (const k of ['aP', 'aS']) E.setAttribute(k, Q.a[k]); E.instanceCount = 0;
  const U = { uBend: S.uBend, uTime: S.uTime }, at = 'float c = cos(aP.w), s = sin(aP.w); vec3 p = position * aS.x, n = normal; p.xz = vec2(c * p.x + s * p.z, -s * p.x + c * p.z); n.xz = vec2(c * n.x + s * n.z, -s * n.x + c * n.z); p += vec3(aP.x, aP.y - drop(aP.z), -aP.z);';
  const vs = `attribute vec4 aP, aS; attribute float aK; ${BEND} varying vec3 vN, vQ, vV; varying float vK, vW; void main() { ${at} vQ = position; vK = aK; vW = aS.y; vN = n; vec4 m = viewMatrix * vec4(p, 1.0); vV = cameraPosition - p; gl_Position = projectionMatrix * m; }`;
  const body = still(new THREE.Mesh(Q.geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: `precision highp float; uniform float uTime; varying vec3 vN, vQ, vV; varying float vK, vW;
    void main() { vec3 n = normalize(vN); float l = dot(n, normalize(vec3(-0.45, 0.75, 0.5))), a = atan(vQ.x, vQ.z) * 0.95493, side = abs(fract(a) - 0.5) * 2.0, h = (vQ.y - ${GLASS[0].toFixed(2)}) / ${(GLASS[1] - GLASS[0]).toFixed(2)}; vec3 c;
      if (vK > 1.5) c = vec3(0.02, 0.05, 0.2);
      else if (vK > 0.5) c = l > 0.55 ? vec3(1.0) : l > 0.2 ? vec3(0.86, 0.93, 1.0) : vec3(0.62, 0.77, 0.97);
      else { // (the glass, #1f7bff: one flat colour a side, its edges lit cyan, a hard streak of light down the left of each)
        c = l > 0.42 ? vec3(0.13, 0.5, 1.0) : l > 0.1 ? vec3(0.09, 0.4, 0.93) : vec3(0.05, 0.27, 0.74); c = mix(c, vec3(0.25, 0.62, 1.0), 0.35 * smoothstep(0.55, 1.0, h)); c = mix(c * 0.8, c, smoothstep(0.0, 0.16, h));
        c = mix(c, vec3(0.42, 0.95, 1.0), smoothstep(0.86, 0.93, side)); float x = fract(a); c = mix(c, vec3(0.72, 0.93, 1.0), step(0.1, x) * step(x, 0.17) * step(0.2, h) * step(h, 0.86)); }
      gl_FragColor = vec4(mix(c, vec3(1.0), vW), 1.0); }` })));
  const line = still(new THREE.Mesh(E, new THREE.ShaderMaterial({ uniforms: U, vertexShader: `attribute vec4 aP, aS; ${BEND} void main() { ${at} gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`, fragmentShader: 'void main() { gl_FragColor = vec4(0.03, 0.06, 0.24, 1.0); }' })));
  const lit = still(new THREE.Mesh(Q.geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: `precision highp float; uniform float uTime; varying vec3 vN, vQ, vV; varying float vK, vW;
    void main() { float side = abs(fract(atan(vQ.x, vQ.z) * 0.95493) - 0.5) * 2.0; vec3 c = vK > 0.5 ? vec3(0.04, 0.12, 0.2) : vec3(0.02, 0.2, 0.42) + vec3(0.1, 0.62, 0.8) * smoothstep(0.8, 0.95, side); gl_FragColor = vec4(c * (0.85 + 0.15 * sin(uTime * 3.4)) + vW * 0.4, 1.0); }` })));
  line.renderOrder = 3.9; body.renderOrder = 4; const group = new THREE.Group(), glow = new THREE.Group(); group.add(line, body); glow.add(lit); let n = 0;
  const show = k => { n = k; Q.geo.instanceCount = E.instanceCount = k; group.visible = glow.visible = k > 0; if (k) { upload(Q.a.aP, k * 4); upload(Q.a.aS, k * 4); } }; show(0);
  return {
    group, glow, begin() { n = 0; },
    /** one of them this frame: across, up, ahead, turned, its size, the white of a hit */
    put(x, y, f, turn, s, white) { if (n >= MOST || s < 0.01) return; const o = n * 4, P = Q.a.aP.array, A = Q.a.aS.array; P[o] = x; P[o + 1] = y; P[o + 2] = f; P[o + 3] = turn; A[o] = s; A[o + 1] = white; n++; },
    end() { show(n); }, warm() { n = 0; this.put(0, 0, 6, 0, 0.02, 0); show(1); }, tris: base.attributes.position.count / 3,
    dispose() { base.dispose(); edge.dispose(); Q.geo.dispose(); E.dispose(); for (const m of [body, line, lit]) m.material.dispose(); },
  };
}
