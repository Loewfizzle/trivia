// BOT BLITZ — THE COUNT + THE SPECIAL's TAG, IN THE GL PICTURE (docs/botblitz.md "THE COUNT"): the frame's last pass, at the phone's own 3× — FREEFALL's + SIDEWAYS's way: the
// numerals are painted from their PAGE SOURCE (a hidden element with the game's css — kit/hudpaint.js#glyphSet), laid from digits, no page write in a
// frame. Its frame = an angled tag with a pointer UP to the army it hangs under (a shader's edges: sharp at every size). Never a pill. Beside it, while a
// special runs, a smaller one: its icon + a bar that drains.
import * as THREE from 'three';
import { ADDITIVE, still, instanced, upload } from './glsl.js';
import { glyphSet } from '../kit/hudpaint.js';
import { COUNT_MAX } from './tuning.js';

const PAD = 17, TAG_H = 56, MAXQ = 24;
/** the special's tag: its width */
export const SP_W = 66;
const TAG_F = /* glsl */`
precision highp float; uniform vec2 uSize; uniform vec3 uEdge, uInk; uniform float uA, uTip, uBar, uBroke, uGold, uPop, uPlate; varying vec2 vUv;
float seg(vec2 p, vec2 n, float d) { return dot(p, n) - d; }
void main() {
  vec2 p = (vUv - 0.5) * (uSize + vec2(24.0, 40.0)); p.y = -p.y; vec2 h = uSize * 0.5;
  // a slab leaning right, two opposite corners cut + a pointer under it (px from the middle, y down)
  float lean = p.x + p.y * 0.22, d = max(abs(lean) - h.x, abs(p.y) - h.y);
  d = max(d, seg(vec2(-lean, -p.y), normalize(vec2(1.0, 1.0)), (h.x + h.y - 13.0) * 0.70711)); d = max(d, seg(vec2(lean, p.y), normalize(vec2(1.0, 1.0)), (h.x + h.y - 13.0) * 0.70711));
  if (uBar < 0.0) { vec2 t = vec2(abs(p.x - uTip), -p.y - h.y + 1.0); d = min(d, max((t.x + t.y * 0.95 - 11.0) * 0.72, -t.y)); }
  float fill = 1.0 - smoothstep(-0.5, 0.5, d), edge = (1.0 - smoothstep(-0.4, 0.6, d)) * smoothstep(-3.1, -2.1, d), out1 = (1.0 - smoothstep(1.4, 2.6, d));
  float bar = 0.0, bar2 = 0.0, lit = 0.0;
  if (uBar < 0.0) { bar = (1.0 - smoothstep(-0.5, 0.5, abs(lean + h.x - 8.0) - 1.6)) * step(abs(p.y), h.y - 11.0); bar2 = (1.0 - smoothstep(-0.5, 0.5, abs(lean - h.x + 8.0) - 1.6)) * step(abs(p.y), h.y - 11.0); }
  else { float in1 = step(abs(lean), h.x - 9.0) * step(abs(p.y - h.y + 11.5), 4.0); lit = in1 * (1.0 + step((lean + h.x - 9.0) / (2.0 * h.x - 18.0), uBar)); }
  // (CRACKED: the frame has two gaps, its pieces stand a little out of line, and a jagged split runs in from each)
  float cr = 0.0; if (uBroke > 0.5) { float zig = abs(fract(p.y * 0.105) - 0.5) * 9.0, a1 = p.x - h.x * 0.36 - zig, a2 = p.x + h.x * 0.44 - zig, k1 = step(p.y, -h.y * 0.35), k2 = step(h.y * 0.3, p.y);
    float g1 = (1.0 - smoothstep(2.4, 3.6, abs(a1))) * k1, g2 = (1.0 - smoothstep(2.4, 3.6, abs(a2))) * k2, g3 = (1.0 - smoothstep(4.0, 5.2, abs(p.y + 4.0 + abs(fract(lean * 0.12) - 0.5) * 7.0))) * step(h.x - 9.0, abs(lean)) * step(0.0, lean); cr = max(g1, max(g2, g3)); }
  vec4 c = vec4(uInk, 1.0) * out1 * 0.9; c = mix(c, vec4(uInk * 1.3, 1.0) * uPlate, fill); c = mix(c, vec4(uEdge, 1.0), max(edge, max(bar, bar2))); if (lit > 0.5) c = lit > 1.5 ? vec4(1.0) : vec4(uEdge * 0.28, 1.0);
  c = mix(c, vec4(uInk * 0.5, 1.0), cr * out1);   // (P4C: the cracks are filled dark, no bot shows through them)
  // THE STREAK (P3E): the frame fills in SEVEN GOLD pieces, clockwise from the count's bottom left corner — whole, and over a cracked red frame just the same; in RAMPAGE they drain as its timer (uGold: how many, uPop: the newest one flashes)
  if (uGold > 0.001) { float hx = h.x, hy = h.y, B = 7.0, H = 2.0 * (hy - B), W = 2.0 * (hx - B), dx = hx - abs(lean), dy = hy - abs(p.y), X = max(0.0, dx - B), Y = max(0.0, dy - B), s;
    if (p.y < 0.0) s = lean < 0.0 ? H + X - Y : H + W + Y - X; else if (lean > 0.0) s = 2.0 * H + W + X - Y; else { s = Y - X + (min(dy, B) - min(dx, B)) * (1.0 - smoothstep(B, B * 3.0, max(dx, dy))); if (s < 0.0) s += 2.0 * (H + W); }   // (round the cut corners without a jump: every notch is there at every width)
    float u = clamp(s / (2.0 * (H + W)), 0.0, 0.9999) * 7.0, k = floor(u), px = 2.0 * (H + W) / 7.0, gap = min(fract(u), 1.0 - fract(u)) * px, on = step(u, uGold) * smoothstep(1.2, 2.2, gap), band = smoothstep(-6.6, -5.6, d) * (1.0 - smoothstep(1.2, 2.2, d)), ink = smoothstep(-8.4, -7.4, d) * (1.0 - smoothstep(2.2, 3.4, d)) * step(k, uGold - 0.001);
    float core = smoothstep(-3.6, -2.4, d) * (1.0 - smoothstep(-1.4, -0.2, d)), new1 = step(uGold - 1.01, k) * uPop; vec3 g = mix(vec3(1.0, 0.72, 0.08), vec3(1.0, 0.95, 0.68), core); g = mix(g, vec3(1.0), clamp(new1, 0.0, 1.0));
    c = mix(c, vec4(uInk * 0.6, 1.0), ink * 0.9); c = mix(c, vec4(g, 1.0), band * on); }
  gl_FragColor = c * uA; }`;

export function createHud({ src }) {
  const scene = new THREE.Scene(), cam = new THREE.Camera(), uView = { value: new THREE.Vector2(1, 1) };
  const place = 'uniform vec2 uView; vec4 bbAt(vec2 p) { return vec4(p.x * uView.x - 1.0, 1.0 - p.y * uView.y, 0.0, 1.0); }';
  const tU = { uView, uAt: { value: new THREE.Vector3() }, uSize: { value: new THREE.Vector2() }, uEdge: { value: new THREE.Vector3() }, uInk: { value: new THREE.Vector3(0.02, 0.03, 0.09) }, uA: { value: 1 }, uTip: { value: 0 }, uBar: { value: -1 }, uBroke: { value: 0 }, uGold: { value: 0 }, uPop: { value: 0 }, uPlate: { value: 0.86 } };
  const mkTag = uniforms => still(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms, ...ADDITIVE, depthTest: false, vertexShader: `${place} uniform vec3 uAt; uniform vec2 uSize; varying vec2 vUv; void main() { vUv = uv; gl_Position = bbAt(uAt.xy + vec2(position.x, -position.y) * (uSize + vec2(24.0, 40.0)) * uAt.z); }`, fragmentShader: TAG_F })));
  const tag = mkTag(tU), sU = { uView, uAt: { value: new THREE.Vector3() }, uSize: { value: new THREE.Vector2(SP_W, TAG_H) }, uEdge: { value: new THREE.Vector3(0.22, 0.9, 1) }, uInk: tU.uInk, uA: { value: 1 }, uTip: { value: 0 }, uBar: { value: 1 }, uBroke: { value: 0 }, uGold: { value: 0 }, uPop: { value: 0 }, uPlate: { value: 0.86 } }, sp = mkTag(sU);
  tag.renderOrder = sp.renderOrder = 0; sp.visible = false; scene.add(tag, sp);
  const q = instanced(new THREE.PlaneGeometry(1, 1), MAXQ, { aR: 4, aU: 4 }), nU = { uView, uAt: tU.uAt, tT: { value: null }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uA: tU.uA };
  const nums = still(new THREE.Mesh(q.geo, new THREE.ShaderMaterial({ uniforms: nU, ...ADDITIVE, depthTest: false, vertexShader: `${place} uniform vec3 uAt; attribute vec4 aR, aU; varying vec2 vUv; void main() { vec2 k = vec2(position.x + 0.5, 0.5 - position.y); vUv = mix(aU.xy, aU.zw, k); gl_Position = bbAt(uAt.xy + (aR.xy + k * aR.zw) * uAt.z); }`,
    fragmentShader: 'uniform sampler2D tT; uniform vec3 uTint; uniform float uA; varying vec2 vUv; void main() { vec4 c = texture2D(tT, vUv); if (c.a < 0.004) discard; gl_FragColor = vec4(c.rgb * uTint, c.a) * uA; }' })));
  nums.renderOrder = 1; scene.add(nums);
  let G = null, tex = null, shown = -1, wide = 0, vw = 1, vh = 1;
  const codes = new Uint8Array(8);
  function bake() {
    G = glyphSet(src, '0123456789,MAX'); if (tex) tex.dispose();
    tex = new THREE.CanvasTexture(G.cv); tex.flipY = false; tex.generateMipmaps = false; tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.premultiplyAlpha = true; tex.colorSpace = THREE.NoColorSpace; nU.tT.value = tex; shown = -1;
    G.cells = [...G.chars].map(ch => ({ per: G.map.get(ch), adv: G.m.measureText(ch).width }));
    const z = G.map.get('0'); G.up = z[z.length - 1].a;
  }
  // the number → its cells (1,204: a comma from a thousand on; at the most there can be it says MAX); every layer of the style under the next one's
  function lay(v) {
    let n = 0, k = v;
    if (v >= COUNT_MAX) { codes[n++] = 13; codes[n++] = 12; codes[n++] = 11; } else do { if (n === 3) codes[n++] = 10; codes[n++] = k % 10; k = Math.floor(k / 10); } while (k > 0);
    let w = 0; for (let i = 0; i < n; i++) w += G.cells[codes[i]].adv + G.ls; w -= G.ls;
    let j = 0;
    for (let L = 0; L < G.layers.length; L++) { let x = -w / 2; for (let i = n - 1; i >= 0; i--) { const c = G.cells[codes[i]], p = c.per[L]; if (p && j < MAXQ) { const o = j * 4, R = q.a.aR.array, U = q.a.aU.array; R[o] = x - p.bx; R[o + 1] = G.up / 2 - p.by; R[o + 2] = p.w; R[o + 3] = p.h; U[o] = p.u0; U[o + 1] = p.v0; U[o + 2] = p.u1; U[o + 3] = p.v1; j++; } x += c.adv + G.ls; } }
    q.geo.instanceCount = j; upload(q.a.aR, j * 4); upload(q.a.aU, j * 4); wide = w;
  }
  return {
    scene, cam, bake, tagH: TAG_H, uView, digits: () => tex,
    /** the special's tag at (x, y), `left` 0 … 1 of its time · not called = not there */
    special(on, x = 0, y = 0, left = 0, s = 1, a = 1) { sp.visible = on; if (on) { sU.uAt.value.set(x, y, s); sU.uBar.value = Math.max(0, left); sU.uA.value = a; } },
    size(w, h) { vw = w; vh = h; uView.value.set(2 / w, 2 / h); },
    /** half the tag's width for the count `v` (laid now: the special's tag stands beside the number shown THIS frame) */
    half(v) { if (G && v !== shown) { shown = v; lay(v); } return wide / 2 + PAD + 8; },
    /** the count `v` in its tag, its middle at (x, y) css px, `tip` = the pointer's place from the middle, `s` its punch, `a` its alpha, `broke` = the leader's armour is cracked: its frame is broken · `gold` = how many of its seven pieces are gold (THE STREAK), `pop` = the newest one's flash · `plate` = how solid its dark plate is (P4B: over the army's tail it hides what is behind it) */
    frame(v, x, y, tip, s, a, edge, tint, broke = false, gold = 0, pop = 0, plate = 0.86) {
      if (!G) return false;
      if (v !== shown) { shown = v; lay(v); }
      tU.uAt.value.set(x, y, s); tU.uSize.value.set(wide + PAD * 2, TAG_H); tU.uTip.value = tip; tU.uA.value = a; tU.uBroke.value = broke ? 1 : 0; tU.uGold.value = gold; tU.uPop.value = pop; tU.uPlate.value = plate; tU.uEdge.value.set(edge[0], edge[1], edge[2]); nU.uTint.value.set(tint[0], tint[1], tint[2]);
      tag.visible = nums.visible = a > 0.01;
      return a > 0.01;
    },
    hide() { tag.visible = nums.visible = false; },
    ink(c) { tU.uInk.value.set(c[0], c[1], c[2]); },
    capPt: () => (G ? G.up : 0),
    dispose() { if (tex) tex.dispose(); tag.geometry.dispose(); q.geo.dispose(); },
  };
}
