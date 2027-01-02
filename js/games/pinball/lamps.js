// PINBALL — THE FLOOR'S LIGHT (docs/pinball.md "THE FLOOR"): the painted floor + the tops of the blocks (one picture, one light picture, the beam's light), and every lamp in them: the dark inserts are painted,
// a lamp here only ADDS its light to its insert. All in one draw. A bulb: on in 20 ms, out over 120.
import * as THREE from 'three';
import { U, LIT, own, glowing, still, lin, W, H } from './kit.js';
import { LAMPS, LAMP, ARROW_AT, ARROW, LANE_LAMPS, RADAR } from './places.js';
import { PAD_LAMPS } from './pad-lamps.js';
import { APRON } from './build.js';

/** the floor: its picture times its light, the clear coat on it, the radar's slow sweep, what the quick lights + the beam throw on it */
export const paintMat = () => new THREE.ShaderMaterial({ uniforms: own(), vertexShader: 'varying vec3 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `${LIT} uniform sampler2D uPaint; uniform float uSweep; varying vec3 vP;
void main() { vec2 at = pnAt(vP); vec3 a = texture2D(uPaint, at).rgb, L = texture2D(uLight, at).rgb * 2.0; float B = texture2D(uBeamT, at).r * uBeam; vec3 v = normalize(uEye - vP); a = max(mix(vec3(dot(a, vec3(0.3, 0.55, 0.15))), a, 1.18), 0.0); vec3 c = a * L * uRoom * 1.06; float y = dot(a, vec3(0.3, 0.55, 0.15)), tint = min(1.0, uWash.b * 1.6 + B * 1.5); c = mix(c, dot(c, vec3(0.3, 0.55, 0.15)) * vec3(0.25, 1.05, 1.3), tint * 0.9) * (1.0 - 0.45 * min(1.0, uWash.b * 1.6 + B));
  vec2 q = vP.xz - vec2(${(RADAR.x - W / 2).toFixed(1)}, ${(RADAR.y - H).toFixed(1)}); float d = length(q); if (d < ${RADAR.r}.0 && vP.y < 10.0) { float k = fract((atan(q.y, q.x) - uSweep) * 0.15915494); c += vec3(0.02, 0.16, 0.17) * pow(k, 7.0) * uRoom * (0.5 + 0.5 * smoothstep(${RADAR.r}.0, ${RADAR.r - 4}.0, d)); }
  vec3 r = reflect(-v, vec3(0.0, 1.0, 0.0)); c += pnEnv(r, uCheap > 0.5 ? 4.0 : 2.0) * 0.016 * uRoom * L;
  c += (y * 1.5 + 0.035) * uWash + (y * 2.4 + vec3(0.02, 0.05, 0.05)) * vec3(0.16, 0.95, 1.1) * B;
  for (int i = 0; i < 4; i++) { vec3 e = uFP[i].xyz - vP; float s = dot(e, e) / (uFP[i].w * uFP[i].w); if (s > 9.0) continue; float nl = max(normalize(e).y * 0.8 + 0.2, 0.0), w2 = 1.0 / (1.0 + 4.0 * s * s) * smoothstep(9.0, 4.0, s); c += uFC[i] * w2 * nl * (y * 2.0 + 0.06); }
  gl_FragColor = vec4(c / (1.0 + max(max(c.r, max(c.g, c.b)) - 0.75, 0.0)), 0.0); }` });

const WHITE = lin(0xffffff), CYAN = lin(0x3fe4ff), PALE = lin(0xbfe9f2), GREEN = lin(0x5dff6a);
const KIND = { round: 0, arrow: 1, lane: 2, pad: 3, window: 4 };
const poly = ARROW.map(p => `vec2(${p[0].toFixed(1)}, ${p[1].toFixed(1)})`).join(', ');

export function createLamps() {
  const list = []; const add = (kind, x, y, a, w, h, up = 0.7) => { list.push({ kind, x: x - W / 2, z: y - H, a, w, h, up }); return list.length - 1; };
  const run = LAMPS.map(l => add(KIND.round, l.x, l.y, l.a, 21, 21)), arrow = ARROW_AT.map(p => add(KIND.arrow, p.x, p.y, p.a, 34, 46)), lane = LANE_LAMPS.map(p => add(KIND.lane, p.x, p.y, 0, 20, 27)), pad = PAD_LAMPS.map(p => add(KIND.pad, p[0], p[1], 0, 11, 11, 20.6));
  const save = add(KIND.window, 46.5 * 4.57, 97.6 * 11.2, 0, 40, 22, APRON.y + 1.8), kick = [11.5, 81.5].map(x => add(KIND.window, x * 4.57, 97.6 * 11.2, 0, 40, 22, APRON.y + 1.8)), N = list.length;
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3)); g.setIndex([0, 2, 1, 0, 3, 2]); g.instanceCount = N;
  const A = new Float32Array(N * 4), D = new Float32Array(N * 4), K = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage); list.forEach((l, i) => { A.set([l.x, l.up, l.z, l.a], i * 4); D.set([l.w, l.h, l.kind, 0], i * 4); });
  g.setAttribute('aA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('aD', new THREE.InstancedBufferAttribute(D, 4)); g.setAttribute('aK', K);
  const mat = glowing(new THREE.ShaderMaterial({ vertexShader: `attribute vec4 aA; attribute vec4 aD; attribute vec4 aK; varying vec2 vQ; varying vec4 vK; varying float vT; void main() { vQ = position.xz * aD.xy; float c = cos(aA.w), s = sin(aA.w); vec3 p = vec3(aA.x + vQ.x * c - vQ.y * s, aA.y, aA.z + vQ.x * s + vQ.y * c); vK = aK; vT = aD.z; gl_Position = aK.w <= 0.004 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `varying vec2 vQ; varying vec4 vK; varying float vT;
float arrow(vec2 p) { vec2 v[7]; v[0] = ${ARROW.map(p => `vec2(${p[0].toFixed(1)}, ${p[1].toFixed(1)})`).join(`; v[#] = `)}; float d = dot(p - v[0], p - v[0]), s = 1.0; int j = 6; for (int i = 0; i < 7; i++) { vec2 e = v[j] - v[i], w = p - v[i], b = w - e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0); d = min(d, dot(b, b)); bvec3 c = bvec3(p.y >= v[i].y, p.y < v[j].y, e.x * w.y > e.y * w.x); if (all(c) || all(not(c))) s = -s; j = i; } return s * sqrt(d); }
void main() { float d, far, k = vK.w; vec2 q = vQ;
  if (vT < 0.5) { d = length(q) - ${LAMP.r.toFixed(1)}; far = 13.0; } else if (vT < 1.5) { d = arrow(q); far = 15.0; } else if (vT < 2.5) { vec2 b = abs(q) - vec2(5.0, 12.0); d = length(max(b, 0.0)) + min(max(b.x, b.y), 0.0) - 3.0; far = 11.0; } else if (vT < 3.5) { d = length(q) - 2.6; far = 7.5; } else { vec2 b = abs(q) - vec2(26.0, 8.0); d = length(max(b, 0.0)) + min(max(b.x, b.y), 0.0) - 2.0; far = 11.0; }
  // (the lens: bright over its bulb, cut in fine facets, a thin dark line before its steel rim; round it a soft spill on the lacquer)
  float lens = 1.0 - smoothstep(-0.5, 0.3, d), hot = vT > 3.5 ? 0.06 + 0.6 * exp(-dot(q, q) / 190.0) : vT < 0.5 || vT > 2.5 ? exp(-dot(q, q) / 16.0) : vT < 1.5 ? exp(-pow((q.y + 8.0) / 17.0, 2.0)) * (0.65 + 0.35 * exp(-q.x * q.x / 30.0)) : exp(-dot(q, q) / 130.0);
  float facet = vT > 3.5 ? 1.0 : 0.9 + 0.1 * sin(q.x * 2.6) * sin(q.y * 2.6); float spill = pow(clamp(1.0 - max(d, 0.0) / far, 0.0, 1.0), 3.0) * 0.22; vec3 c = vK.rgb * lens * (0.5 + 0.5 * hot) * facet + vec3(0.35) * lens * hot * hot; c = c * k + vK.rgb * spill * k * (1.0 - lens); gl_FragColor = vec4(c, k * (lens * (0.28 + 0.3 * hot) + spill * 0.12)); }` }));
  let n = 0; mat.fragmentShader = mat.fragmentShader.replace(/v\[#\]/g, () => `v[${++n}]`);
  const mesh = still(new THREE.Mesh(g, mat)), now = new Float32Array(N), want = new Float32Array(N), col = new Float32Array(N * 3).fill(1); mesh.renderOrder = 1.2;
  const set = (i, k, c) => { want[i] = k; if (c) { col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2]; } };
  return { mesh, run, arrow, lane, pad, save, kick, set, now, WHITE, CYAN, PALE, GREEN,
    /** every bulb a step nearer to what it should be; `all` = how bright the lamps are as a whole */
    update(dt, all = 1) { const a = K.array, up = dt ? 1 - Math.exp(-dt / 0.008) : 1, down = dt ? 1 - Math.exp(-dt / 0.045) : 1; for (let i = 0; i < N; i++) { now[i] += (want[i] - now[i]) * (want[i] > now[i] ? up : down); a[i * 4] = col[i * 3]; a[i * 4 + 1] = col[i * 3 + 1]; a[i * 4 + 2] = col[i * 3 + 2]; a[i * 4 + 3] = now[i] * all; } K.needsUpdate = true; } };
}
