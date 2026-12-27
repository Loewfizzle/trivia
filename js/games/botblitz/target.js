// BOT BLITZ — WHAT IS DRAWN ON THE ROAD FOR YOU TO READ (P4G — docs/botblitz.md "THE UFO", "THE HORDE"): THE UFO's TARGET — pure white + turning while it follows, a thick RED one that stands still from the lock
// on (the one red thing on the road that means: get out) —, the scorch where his missile hit, THE HORDE's thin white line. One mesh, a handful of quads. Lines keep their width in PHONE pixels, however far away.
import * as THREE from 'three';
import { BEND, ADDITIVE, instanced, still, upload } from './glsl.js';
import { UF, FP } from './tuning.js';

const N = 16, WHITE = 0, RED = 1, SCORCH = 2, LINE = 3, SCORCHES = 3, SCORCH_S = 1.5, LINES = 11, SEG = 3.2;
/** the missile's own reach (units) · while it follows the ring is this much wider: the lock is a snap · a quad's half side, in reaches */
const R = UF.blast / FP, WIDE = 1.32, REACH = 1.62;
const V = `attribute vec4 aP, aS; ${BEND} varying vec2 vP; varying vec4 vS;
  void main() { vP = position.xy * aP.zw; vS = aS; vec3 at = vec3(aP.x + vP.x, 0.03, -(aP.y + vP.y)); at.y -= drop(aP.y + vP.y); gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0); if (aS.x < 1.5) gl_Position.z = -0.98 * gl_Position.w; }`;   // (the target shines through the bots over it; the leader + the count are drawn after it)
const F = `precision highp float; uniform float uPx; varying vec2 vP; varying vec4 vS;
  vec4 over(vec4 a, vec3 c, float k) { return vec4(mix(a.rgb, c, k), mix(a.a, 1.0, k)); }
  void main() { float r = length(vP), px = max(1e-4, fwidth(r)) * uPx, R = ${R.toFixed(3)}; vec4 c = vec4(0.0); vec3 navy = vec3(0.02, 0.04, 0.16);
    if (vS.x < 0.5) { // (IT FOLLOWS: four broken arcs, a crosshair tick in every gap, white, 3 px, a navy edge)
      R *= ${WIDE.toFixed(2)}; float an = fract((atan(vP.y, vP.x) + vS.y) / 1.570796) - 0.5, d = abs(r - R) / px, side = abs(sin(an * 1.570796)) * r / px, tick = max(side, (abs(r - R) - 0.24 * R) / px + 1.5), arc = max(d, (0.13 - abs(an)) * 1.570796 * R / px + 1.5), q = min(arc, tick);
      c = over(c, navy, 1.0 - smoothstep(4.2, 5.2, q)); c = over(c, vec3(1.0), 1.0 - smoothstep(1.2, 2.0, q)); }
    else if (vS.x < 1.5) { // (LOCKED: thick + red, a dark edge, its thin inner line flashes, four corner marks, a light red fill that grows until the landing)
      R *= 1.0 + vS.w; float d = (r - R) / px; vec2 m = abs(vP); float p = max(m.x, m.y), o = min(m.x, m.y), S = R * 1.3, k = max(abs(p - S) / px, (S * 0.6 - o) / px + 2.5); vec3 red = vec3(1.0, 0.122, 0.18);
      c = over(c, vec3(1.0, 0.3, 0.34), 0.25 * (1.0 - smoothstep(vS.y * R - px, vS.y * R + px, r))); c = over(c, vec3(1.0), fract(vS.z) * (1.0 - smoothstep(R - px, R, r)));
      c = over(c, vec3(0.13, 0.0, 0.03), max(1.0 - smoothstep(6.6, 7.6, abs(d)), 1.0 - smoothstep(5.0, 6.0, k))); c = over(c, red, max(1.0 - smoothstep(2.8, 3.6, abs(d)), 1.0 - smoothstep(2.2, 3.0, k)));
      if (vS.z >= 1.0) c = over(c, vec3(1.0), 1.0 - smoothstep(0.7, 1.5, abs(d + 5.0))); }
    else if (vS.x < 2.5) { float an = atan(vP.y, vP.x), q = r / (R * 1.15) * (1.0 + 0.1 * sin(an * 5.0 + vS.z) + 0.07 * sin(an * 11.0 - vS.z)); c = over(c, vec3(0.03, 0.035, 0.05), 0.72 * vS.y * (1.0 - smoothstep(0.55, 1.0, q))); c = over(c, vec3(0.35, 0.95, 0.4), 0.5 * max(0.0, vS.y * 2.0 - 1.4) * smoothstep(0.55, 0.7, q) * (1.0 - smoothstep(0.8, 1.0, q))); }
    else { float d = abs(vP.x) / (max(1e-4, fwidth(vP.x)) * uPx); c = over(c, navy, 0.55 * (1.0 - smoothstep(1.6, 2.6, d))); c = over(c, vec3(1.0), 1.0 - smoothstep(0.6, 1.4, d)); c *= vS.y; }
    if (vS.x < 0.5) c *= min(1.0, vS.z); if (c.a < 0.004) discard; gl_FragColor = c; }`;

export function createTarget(S) {
  const { geo, a } = instanced(new THREE.PlaneGeometry(1, 1), N, { aP: 4, aS: 4 }), U = { uBend: S.uBend, uPx: { value: 2 } }, mesh = still(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: V, fragmentShader: F, side: THREE.DoubleSide, ...ADDITIVE })));
  mesh.renderOrder = 6.55; mesh.visible = false; let n = 0; const burnt = Array.from({ length: SCORCHES }, () => ({ t: 9, x: 0, y: 0, s: 0 })); let bi = 0;
  const put = (x, f, w, l, s0, s1, s2, s3) => { if (n >= N) return; const i = n * 4, P = a.aP.array, Q = a.aS.array; n++; P[i] = x; P[i + 1] = f; P[i + 2] = w; P[i + 3] = l; Q[i] = s0; Q[i + 1] = s1; Q[i + 2] = s2; Q[i + 3] = s3; };
  return {
    mesh, /** how many of the picture's own pixels a phone pixel is */ px(k) { U.uPx.value = k; },
    begin() { n = 0; },
    /** it follows him: `turn` (radians), `al` how much of it is there */
    white(x, turn, al) { const w = R * WIDE * 2.6; put(x, 0, w, w, WHITE, turn, al, 0); },
    /** locked at `x`: `tm` ticks ago, of UF.fall — it snaps in, one white flash, then only its inner line flashes (2.5 times a second) */
    red(x, tm) { const s = Math.max(0, 1 - tm / 6), w = R * 2 * REACH; put(x, 0, w * (1 + 0.32 * s * s), w * (1 + 0.32 * s * s), RED, Math.min(1, tm / UF.fall), (tm > 8 && (tm - 8) % 24 < 11 ? 1 : 0) + 0.85 * Math.max(0, 1 - Math.max(0, tm - 2) / 7) * 0.99, 0.32 * s * s); },
    /** the road is burnt here (y = how far along the run) */
    scorch(x, y) { const b = burnt[bi]; bi = (bi + 1) % SCORCHES; b.t = 0; b.x = x; b.y = y; b.s = x * 7 + y; },
    /** THE HORDE's line down its empty middle, from `f0` to `f1` ahead */
    line(f0, f1, al) { const k = Math.min(LINES, Math.ceil((f1 - f0) / SEG)); for (let i = 0; i < k; i++) { const b = f0 + (i + 0.5) * (f1 - f0) / k; put(0, b, 0.4, (f1 - f0) / k, LINE, al * Math.min(1, Math.max(0, (42 - b) / 8)), 0, 0); } },
    end(dt, y) { for (const b of burnt) if (b.t < SCORCH_S) { b.t += dt; if (b.y - y > -8) put(b.x, b.y - y, R * 2.6, R * 2.6, SCORCH, Math.max(0, 1 - b.t / SCORCH_S), b.s, 0); } geo.instanceCount = n; mesh.visible = n > 0; if (n) { upload(a.aP, n * 4); upload(a.aS, n * 4); } },
    clear() { for (const b of burnt) b.t = 9; },
    warm() { n = 0; for (const m of [WHITE, RED, SCORCH, LINE]) put(0, 8, 0.01, 0.01, m, 0.5, 0.5, 0); geo.instanceCount = n; mesh.visible = true; upload(a.aP, n * 4); upload(a.aS, n * 4); return () => { geo.instanceCount = 0; mesh.visible = false; }; },
    dispose() { geo.dispose(); mesh.material.dispose(); },
  };
}
