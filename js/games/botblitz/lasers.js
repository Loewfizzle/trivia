// BOT BLITZ — THE LASER GATES, the picture (docs/botblitz.md "THE LASER GATES"): emitter posts at the rails, two low red beams a side, ONE gap between two bright
// posts with a lit floor. It cuts the drones as it meets them; its beams stay lit until the leader himself is through (P3C), then they go out. Built, not a model: boxes, one instanced draw (+ its glow's twin). DECORATION: engine.js decides who is cut, this draws where.
import * as THREE from 'three';
import { BEND, instanced, still, upload } from './glsl.js';
import { FP, LASER, LANE_HALF } from './tuning.js';
import { RED, BLUE } from './look.js';

const MOSTQ = 3 * 14, RAIL = LANE_HALF / FP + 0.05, STEEL = [0.2, 0.24, 0.4], DEEP = [0.36, 0.02, 0.1], EDGE = [0.5, 0.8, 1], dark = new Map();
/** the beams' heights: low, so they never lie over a pair's numbers behind them */
export const BEAMS = Object.freeze([0.36, 1.02]);
export function createLasers(S) {
  const { geo, a } = instanced(new THREE.BoxGeometry(1, 1, 1), MOSTQ, { aP: 4, aS: 4, aC: 4 }), P = a.aP.array, Z = a.aS.array, C = a.aC.array;
  // (aP: x, its middle's height, ahead, the kind: 0 a post · 1 a beam · 2 the floor · aS: its size + how much of it is there)
  const v = `attribute vec4 aP, aS, aC; ${BEND} varying vec3 vP, vS, vC, vN; varying float vK;
    void main() { vP = position * 2.0; vS = aS.xyz; vC = aC.rgb; vK = aP.w; vN = normal; vec3 p = position * aS.xyz * vec3(1.0, aS.w, aS.w) + vec3(aP.x, aP.y * aS.w - drop(aP.z), -aP.z); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`;
  const mk = f => still(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { uBend: S.uBend, uInk: S.uInk, uTime: S.uTime }, vertexShader: v, fragmentShader: `precision highp float; uniform vec3 uInk; uniform float uTime; varying vec3 vP, vS, vC, vN; varying float vK; void main() { ${f} }` })));
  const mesh = mk(`vec3 q = abs(vP), d = (1.0 - q) * vS * 0.5, n = abs(vN); float e = n.x > 0.5 ? min(d.y, d.z) : n.y > 0.5 ? min(d.x, d.z) : min(d.x, d.y); vec3 c;
      if (vK < 0.5) { c = vC * (vN.y > 0.5 ? 1.15 : n.x > 0.5 ? 0.6 : 0.9); c = mix(uInk, c, step(vC.g > 0.6 ? 0.06 : 0.045, e)); }
      else if (vK < 1.5) { float m = n.y > 0.5 ? q.z : q.y; c = mix(vec3(1.0, 0.9, 0.86), vC, smoothstep(0.16, 0.42, m + 0.06 * sin(uTime * 9.0 + vP.x * 3.0))); c = mix(c, vC * 0.45, step(0.86, m)); }
      else { c = vC; if (vC.b > 0.5) { float s = step(0.5, fract((vP.z * vS.z * 0.5 - abs(vP.x) * vS.x * 0.35) * 0.9 + uTime * 1.6)); c = mix(c, vec3(0.55, 0.85, 1.0), 0.75 * s); } c = mix(uInk, c, step(0.04, e)); }
      gl_FragColor = vec4(c, 1.0);`);
  const glow = mk('gl_FragColor = vec4(vK > 0.5 && vK < 1.5 ? vC * 0.75 : vK > 1.5 ? vC * 0.2 : vC.g > 0.6 ? vC * 0.5 : vec3(0.0), 1.0);');
  mesh.renderOrder = 4; mesh.visible = glow.visible = false; let n = 0;
  const box = (x, y, f, w, h, d, k, c, on) => { if (n >= MOSTQ || w <= 0.02) return; const o = n * 4; P[o] = x; P[o + 1] = y; P[o + 2] = f; P[o + 3] = k; Z[o] = w; Z[o + 1] = h; Z[o + 2] = d; Z[o + 3] = on; C[o] = c[0]; C[o + 1] = c[1]; C[o + 2] = c[2]; n++; };
  return {
    mesh, glow,
    /** ONE FRAME: the run, `y` = the army's distance, `a` = the part of a tick gone by, `left` = what the run's end leaves of it */
    frame(run, y, a_, time, left = 1) {
      n = 0;
      for (const T of run.things) {
        if (T.k !== LASER) continue; const f = T.y / FP - y; if (f > 46 || f < -7) continue;
        const on = Math.max(0, Math.min(1, (44 - f) / 5)) * left; if (on <= 0) continue;
        const x = T.x / FP + (T.v && f < 41 ? (a_ - 1) * T.dir * T.v / FP : 0), w = T.w / FP, l = x - w, r = x + w;
        const past = T.st >= 2, off = past ? (dark.has(T.id) ? dark.get(T.id) : (dark.size > 20 && dark.clear(), dark.set(T.id, time), time)) : 0, lit = past ? Math.max(0, 1 - (time - off) * 7) : 1;
        for (const [p, q] of [[-RAIL, l], [r, RAIL]]) {
          box((p + q) / 2, 0.02, f, q - p, 0.04, 0.62, 2, DEEP, on); for (const h of BEAMS) if (lit > 0) box((p + q) / 2, h, f, q - p, 0.25 * lit, 0.25 * lit, 1, RED, on);
        }
        box(x, 0.02, f, r - l, 0.04, 2.6, 2, BLUE, on);
        for (const p of [-RAIL, RAIL]) box(p, 0.72, f, 0.42, 1.44, 0.5, 0, STEEL, on);
        for (const [p, s] of [[l, -1], [r, 1]]) box(p + s * 0.19, 0.95, f, 0.38, 1.9, 0.46, 0, EDGE, on);
      }
      geo.instanceCount = n; mesh.visible = glow.visible = n > 0; if (n) for (const k of ['aP', 'aS', 'aC']) upload(a[k], n * 4);
    },
    clear() { dark.clear(); },
    warm() { geo.instanceCount = 1; mesh.visible = glow.visible = true; return () => { geo.instanceCount = 0; mesh.visible = glow.visible = false; }; },
    dispose() { geo.dispose(); mesh.material.dispose(); glow.material.dispose(); },
  };
}
