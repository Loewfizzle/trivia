// BOT BLITZ — THE GROUND SLAM, the picture (P3E, docs/botblitz.md "MEGA BOT'S THREE WEAPONS"): the cracks that glow in the slabs where his fists came down + the wave that rolls over the
// whole road from there. Two cracked patches (one slam is not cold yet when the next one lands) + one crest, made once; a frame only moves them. DECORATION: the rules' own wave is engine.js#waveOf.
import * as THREE from 'three';
import { BEND, ADDITIVE, still } from './glsl.js';

/** how long the slabs glow (s) · the patch: behind him + ahead of him (units) */
const COOL = 1.15, BACK = 4.4, AHEAD = 11.4, HALF = 4.45;

export function createQuake(S) {
  const group = new THREE.Group(), glow = new THREE.Group(), geo = new THREE.PlaneGeometry(1, 1, 1, 26), wall = new THREE.PlaneGeometry(1, 1, 36, 1);
  const V = `${BEND} uniform vec4 uAt; varying vec2 vP; void main() { float x = position.x * ${(HALF * 2).toFixed(2)}, k = position.y + 0.5, f = uAt.y + mix(${(-BACK).toFixed(2)}, ${AHEAD.toFixed(2)}, k); vP = vec2(x - uAt.x, f - uAt.y); gl_Position = projectionMatrix * viewMatrix * vec4(x, 0.03 - drop(f), -f, 1.0); }`;
  // (jagged spokes out of the place he hit, twice as many further out, two broken rings between them: a dark gap with white-blue light in it)
  const CRACK = (k) => `precision highp float; uniform vec4 uAt; varying vec2 vP;
    float spokes(float r, float an, float n, float s) { float j = (abs(fract(r * 0.42 + s) - 0.5) - 0.25) * 1.5 + (abs(fract(r * 1.05 + s * 2.3) - 0.5) - 0.25) * 0.55, q = an * n * 0.159155 + s + j / max(1.2, r) * n * 0.159155; float c = floor(q), w = fract(sin((c + s) * 91.7) * 437.5); return abs(fract(q) - 0.5) * 6.28318 * r / n + 0.3 * smoothstep(1.8 + 7.0 * w, 4.4 + 8.0 * w, r) + step(4.4 + 8.0 * w, r) * 9.0; }
    float arc(float v, float a) { return 0.3 * (1.0 - smoothstep(a, a + 0.14, v)) + 0.3 * smoothstep(0.86, 1.0, v); }
    void main() { float r = length(vP), an = atan(vP.x, vP.y); if (r > uAt.w) discard;
      float d = min(spokes(r, an, 9.0, 0.3), spokes(r, an, 17.0, 0.7) + step(r, 2.6) * 9.0), z = 0.28 * sin(an * 5.0 + 1.0) + 0.2 * sin(an * 11.0);
      d = min(d, min(abs(r - 2.3 - z) + arc(fract(an * 0.8 + 0.2), 0.6), abs(r - 5.4 - z * 1.7) + arc(fract(an * 0.95), 0.55)));
      d += 0.32 * (1.0 - smoothstep(0.0, 1.5, min(4.45 - abs(vP.x + uAt.x), min(vP.y + 4.40, 11.40 - vP.y))));   // (every crack runs out thin before the patch ends)
      float w = 0.17 * (1.0 - 0.05 * r) * (0.55 + 0.45 * uAt.z), dark = 1.0 - smoothstep(w * 1.6, w * 2.0, d), lit = 1.0 - smoothstep(w * 0.75, w, d), hot = 1.0 - smoothstep(w * 0.2, w * 0.45, d); vec3 c = mix(vec3(0.1, 0.72, 1.0), vec3(1.0), hot);
      ${k ? 'gl_FragColor = vec4(c * lit * uAt.z * 0.8, 0.0);' : 'float a = max(dark * 0.85 * min(1.0, uAt.z * 2.0), 0.0); vec3 o = mix(vec3(0.01, 0.02, 0.06), c, lit * uAt.z); gl_FragColor = vec4(o * a, a);'} }`;
  const P = [0, 1].map(() => {
    const U = { uBend: S.uBend, uAt: { value: new THREE.Vector4() } }, mk = k => still(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, ...ADDITIVE, side: THREE.DoubleSide, vertexShader: V, fragmentShader: CRACK(k), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })));
    const m = mk(0), g = mk(1); m.renderOrder = 3.2; m.visible = g.visible = false; group.add(m); glow.add(g); return { U, m, g, y: 0, x: 0, t: 9 };
  });
  // THE CREST: a wall of white + blue light + dust right across the road, its top in teeth that run
  const wU = { uBend: S.uBend, uTime: S.uTime, uAt: { value: new THREE.Vector4() } }, crest = k => still(new THREE.Mesh(wall, new THREE.ShaderMaterial({ uniforms: wU, ...ADDITIVE, side: THREE.DoubleSide,
    vertexShader: `${BEND} uniform vec4 uAt; varying vec2 vQ; void main() { vQ = vec2(position.x * ${(HALF * 2).toFixed(2)}, position.y + 0.5); float d = vQ.x - uAt.x, f = uAt.y - 0.02 * d * d - 0.5 * vQ.y; gl_Position = projectionMatrix * viewMatrix * vec4(vQ.x, vQ.y * uAt.z - drop(f), -f, 1.0); }`,
    fragmentShader: `precision highp float; uniform vec4 uAt; uniform float uTime; varying vec2 vQ; void main() { float t = 0.72 + 0.16 * sin(vQ.x * 3.1 + uTime * 21.0) + 0.12 * sin(vQ.x * 7.3 - uTime * 33.0), y = vQ.y / t; if (y > 1.0) discard; float top = smoothstep(0.62, 0.8, y), a = (0.42 + 0.58 * top) * uAt.w; vec3 c = mix(vec3(0.16, 0.7, 1.0), vec3(1.0), max(top, 1.0 - smoothstep(0.0, 0.2, y))); gl_FragColor = vec4(c * a${k ? ' * 0.6, 0.0' : ', a * 0.9'}); }` })));
  const W = crest(0), WG = crest(1); W.renderOrder = 6.3; W.visible = WG.visible = false; group.add(W); glow.add(WG); let n = 0;
  return {
    group, glow,
    /** his fists land at `x`, `y` of the run (units) */
    hit(x, y) { const p = P[n = 1 - n]; p.x = x; p.y = y; p.t = 0; },
    /** ONE FRAME: the army's distance, `front` = how far ahead the wave is now (units; under 0: there is none), `k` 0 … 1 its strength */
    frame(dt, dist, x, front, k) {
      for (const p of P) { p.t += dt; const on = p.t < COOL; p.m.visible = p.g.visible = on; if (on) p.U.uAt.value.set(p.x, p.y - dist, Math.min(1, (1 - p.t / COOL) * 1.5), 1 + p.t * 60); }
      const on = front >= 0 && k > 0.01; W.visible = WG.visible = on; if (on) wU.uAt.value.set(x, front, 2.5 - 0.07 * front, k);
    },
    clear() { for (const p of P) { p.t = 9; p.m.visible = p.g.visible = false; } W.visible = WG.visible = false; },
    warm() { for (const p of P) { p.m.visible = p.g.visible = true; p.U.uAt.value.set(0, 6, 0.01, 0.1); } W.visible = WG.visible = true; wU.uAt.value.set(0, 6, 0.01, 0.01); return () => this.clear(); },
    dispose() { geo.dispose(); wall.dispose(); for (const g of [group, glow]) for (const m of g.children) m.material.dispose(); },
  };
}
