// SIDEWAYS — THE HUD IN THE 3D VIEW (P4B — docs/sideways.md "THE HUD"; FREEFALL FIX D's hudgl.js is the way): the owner's iPhone hitch hunt
// after P4A — only `?hud=0` helped (1.7 % → 1.1 % of frames over 20 ms) — so the run's HUD is drawn INSIDE the WebGL picture, the frame's last …
import * as THREE from 'three';
import { bakeEl, glyphSet, nm } from '../kit/hudpaint.js';

/** the per-frame record the stage fills (ONE Float64Array, for ever) */
export const HUD = Object.freeze({ on: 0, num: 1, pf: 2, pfT: 3, gearT: 4, split: 5, clock: 6, sk: 7, skT: 8, skL: 9, jA: 10, jX: 11, cg: 12, escT: 13, clk: 14, dT: 15, dI: 16, sa: 17, low: 18, lowL: 19, lowR: 20, lowS: 21, n: 22 });   // (THE SCORE OUT OF THE WAY: sa the score block's alpha — FADE.lo … 1; 0 = 1)   // (THE DISTRICTS: dT the name's clock · dI which district, 1 … 4)   // (P4D: sk the STREAK shown (0 = none) · skT its callout's clock · skL the callout's level · 7B: jA jX THE LANE CALL's JUMP marker (alpha, x px) · cg THE CLOSING GLOW (0 none … 1 he is on you) · escT ESCAPED!'s clock · clk the page's clock, s)
/** a rival's slot in the rivals' record (8 numbers each): its tag's place + alpha, its edge marker (side −1 ahead · 1 behind · 0 none), the gap */
export const RIV = Object.freeze({ x: 0, y: 1, a: 2, side: 3, mx: 4, gap: 5, n: 8 });
export const RIVALS_MAX = 7;
/** PERFECT's flash (css: sw-pf 0.85 s ease-out) + GEAR UP's (sw-gearw 1.4 s ease-out) — the same keyframes, number for number */
export const PF_S = 0.85, GEAR_S = 1.4;
export const PF_FRAMES = [{ at: 0, o: 0, s: 1.7 }, { at: 0.14, o: 1, s: 1 }, { at: 0.7, o: 1, s: 1 }, { at: 1, o: 0, s: 0.96 }];
export const GEAR_FRAMES = [{ at: 0, o: 0, s: 1.9 }, { at: 0.12, o: 1, s: 1 }, { at: 0.78, o: 1, s: 1 }, { at: 1, o: 0, s: 1.04 }];
export const CALL_S = PF_S;
/** U2 — A JUMP AHEAD: PERFECT + the callouts + ESCAPED! show BEHIND the car — its lowest place on the screen (64 % down) + `under` px (H[low] = their middle, px; 0 = the usual place).
 *  U3 — BESIDE its flames, never on them: `tail` m of road behind it (U5 — a burst of the jets reaches 13.75), `half` px of flame either side, `gap` px clear (H[lowL] · H[lowR] = the free edges, px;
 *  H[lowS] = the side with more road, −1 | 1 — where a word finds `fit` px of the screen, else the roomier side); `edge` px from the screen's side, always whole:
 *  a word too wide for its side is drawn smaller */
export const LOW = Object.freeze({ car: 0.64, under: 100, tail: 14, half: 26, gap: 12, edge: 8, fit: 150 });
export function lowNow(H, D, jr, ju) {
  const p = H[HUD.pfT], s = H[HUD.skT], e = H[HUD.escT];
  return ((p >= 0 && p < PF_S) || (s >= 0 && s < CALL_S) || (e >= 0 && e < ESC_S)) && (H[HUD.low] > 0 || H[HUD.jA] > 0.004 || D[jr] >= 0 || D[ju] >= 0);
}
/** 7B — ESCAPED! (the streak callout's style, a little longer) · THE JUMP marker's room from the corner buttons (px) */
export const ESC_S = 1.25, JUMP_EDGE = 58;
/** THE DISTRICTS — THE MOMENT: a district's NAME shows this long on its bridge (in GEAR UP's place, over every other flash) */
export const DIST_S = 2.6, DIST_FRAMES = [{ at: 0, o: 0, s: 1.22 }, { at: 0.1, o: 1, s: 1 }, { at: 0.84, o: 1, s: 1 }, { at: 1, o: 0, s: 1.03 }];
/** U9 — is the callouts' place taken: a zone's name, GEAR UP or ESCAPED! stands (they win over a streak's word) */
export const heldBy = H => (H[HUD.dT] >= 0 && H[HUD.dT] < DIST_S) || (H[HUD.gearT] >= 0 && H[HUD.gearT] < GEAR_S) || (H[HUD.escT] >= 0 && H[HUD.escT] < ESC_S);
/** UNSTOPPABLE + IMPOSSIBLE: whole, this far from the screen's sides (px), also as they pop in */
export const WORD_EDGE = 16;
/** 7B — THE CLOSING GLOW. U5: a flat wedge out of each lower corner, red left, blue right — `lo` … `hi` px high at the screen's side as he closes in, `wide` px along the
 *  bottom (never past `half` of the screen) · two hard steps (`k`: the inner, `in` of its size · the outer) · in turn, `hz`; `rest` = its strength while the other flashes */
export const GLOW = Object.freeze({ lo: 20, hi: 70, wide: 186, half: 0.48, in: 0.6, k: Object.freeze([0.45, 0.2]), rest: 0.55, hz: 2.6 });
const GLOW_V = /* glsl */`varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }`;
const GLOW_F = /* glsl */`
uniform float uK, uT, uH, uSteady; uniform vec2 uS;
varying vec2 vUv;
void main() {
  if (vUv.y > uH) discard;
  // (q: 0 in the corner … 1 on the wedge's slope)
  float side = step(0.5, vUv.x), q = min(vUv.x, 1.0 - vUv.x) / uS.x + vUv.y / uH, px = length(vec2(uS.y, 1.0 / uH) * vec2(dFdx(vUv.x), dFdy(vUv.y))) * 0.7;
  float a = mix(${GLOW.k[1].toFixed(2)}, ${GLOW.k[0].toFixed(2)}, 1.0 - smoothstep(-px, px, q - ${GLOW.in.toFixed(2)})) * (1.0 - smoothstep(-px, px, q - 1.0 + px));
  if (a < 0.002) discard;
  float ph = fract(uT), red = uSteady > 0.5 ? 0.7 : smoothstep(0.0, 0.08, ph) * (1.0 - smoothstep(0.38, 0.5, ph)), blue = uSteady > 0.5 ? 0.7 : smoothstep(0.5, 0.58, ph) * (1.0 - smoothstep(0.88, 1.0, ph));
  a *= uK * mix(${GLOW.rest.toFixed(2)}, 1.0, mix(red, blue, side));
  gl_FragColor = vec4(mix(vec3(1.0, 0.165, 0.31), vec3(0.184, 0.482, 1.0), side) * a, a);
}`;
export const FADE = Object.freeze({ lo: 0.65, down: 0.15, up: 0.3, hold: 0.25 });
/** THE EDGE MARKERS stack this far apart (px), at most this many each way */
export const MARK_GAP = 22, MARKS_EACH = 3;

// CSS's ease-out (cubic-bezier(0, 0, 0.58, 1)), applied to EACH keyframe segment — as the browser does
function easeOut(t) {
  if (t <= 0) return 0; if (t >= 1) return 1;
  const x2 = 0.58, ax = 1 - 3 * x2, bx = 3 * x2, ay = -2, by = 3;
  let u = t;
  for (let i = 0; i < 8; i++) { const x = ((ax * u + bx) * u) * u - t, d = (3 * ax * u + 2 * bx) * u; if (Math.abs(x) < 1e-5 || Math.abs(d) < 1e-6) break; u -= x / d; }
  u = Math.min(1, Math.max(0, u));
  return ((ay * u + by) * u) * u;
}
const KF = { o: 1, s: 1 };
export function keyframe(F, p) {
  let i = 0;
  while (i < F.length - 2 && p > F[i + 1].at) i++;
  const a = F[i], b = F[i + 1], span = b.at - a.at, u = easeOut(span > 0 ? Math.min(1, Math.max(0, (p - a.at) / span)) : 1);
  KF.o = a.o + (b.o - a.o) * u; KF.s = a.s + (b.s - a.s) * u;
  return KF;
}

const QV = /* glsl */`
attribute vec4 aR, aU;
attribute float aK;
uniform vec2 uView, uO;
uniform vec3 uXf;
varying vec2 vUv; varying float vK;
void main() {
  vec2 k = vec2(position.x + 0.5, 0.5 - position.y);
  vec2 p = uO + (aR.xy + k * aR.zw - uO) * uXf.x + uXf.yz;
  vUv = mix(aU.xy, aU.zw, k); vK = aK;
  gl_Position = vec4(p.x * uView.x - 1.0, 1.0 - p.y * uView.y, 0.0, 1.0);
}`;
const QF = /* glsl */`
uniform sampler2D tT;
uniform float uA;
varying vec2 vUv; varying float vK;
void main() { vec4 c = texture2D(tT, vUv) * (uA * vK); if (c.a < 0.002) discard; gl_FragColor = c; }`;
const BLEND = { transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };

/**
 * createHud({ renderer, src, reduced }) — src = the page's sources { root, num, cap, pf, tally, gear, split, clock, tag, mark, streak, calls }: the stage's own
 * elements (`root` = the stage: the canvas covers it). → { bake(), rivals(list), frame(H, RV, w, h), baked, dispose() }
 */
export function createHud({ renderer, src, reduced = false }) {
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), uView = { value: new THREE.Vector2(1, 1) };
  scene.matrixAutoUpdate = false; scene.matrixWorldAutoUpdate = false;
  const QG = new THREE.PlaneGeometry(1, 1);
  let order = 0, ox = 0, oy = 0, dpr = 1, baked = 0, rivalNames = [], parts = null;
  const all = [];
  function quads(n) {
    const g = new THREE.InstancedBufferGeometry();
    g.index = QG.index; g.setAttribute('position', QG.getAttribute('position'));
    const aR = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), aU = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), aK = new THREE.InstancedBufferAttribute(new Float32Array(n).fill(1), 1);
    for (const a of [aR, aU, aK]) a.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aR', aR); g.setAttribute('aU', aU); g.setAttribute('aK', aK); g.instanceCount = 0;
    const U = { tT: { value: null }, uA: { value: 1 }, uXf: { value: new THREE.Vector3(1, 0, 0) }, uO: { value: new THREE.Vector2() }, uView };
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: QV, fragmentShader: QF, uniforms: U, ...BLEND }));
    m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; m.renderOrder = order++;
    const Q = { m, U, n, k: 0, own: null, r: aR.array, u: aU.array,
      put(i, x, y, w, h, u0, v0, u1, v1) { const j = i * 4, r = Q.r, u = Q.u; r[j] = x; r[j + 1] = y; r[j + 2] = w; r[j + 3] = h; u[j] = u0; u[j + 1] = v0; u[j + 2] = u1; u[j + 3] = v1; },
      done(k) { Q.k = k; g.instanceCount = k; aR.needsUpdate = true; aU.needsUpdate = true; },
      show(on, a = 1, s = 1, tx = 0, ty = 0) { m.visible = on && a > 0.002 && Q.k > 0; U.uA.value = a; U.uXf.value.set(s, tx, ty); },
      dispose() { g.dispose(); m.material.dispose(); if (Q.own) Q.own.dispose(); } };
    scene.add(m); all.push(Q);
    return Q;
  }
  // (the canvas is EMPTIED once uploaded — iOS counts every canvas's pixels: the texture is the only copy. P5B — so a context that is lost
  // can NEVER be given back by three.js's own restore: it would re-upload an empty canvas (the owner's BLANK SCORE). The stage rebuilds a
  // lost context WHOLE instead — a new renderer, a new HUD, baked again from the page's sources (stage.js#rebuild).)
  function tex(cv) {
    const t = new THREE.Texture(cv);
    t.flipY = false; t.premultiplyAlpha = true; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
    try { renderer.initTexture(t); cv.width = cv.height = 0; } catch { /* uploaded at its first draw */ }
    return t;
  }
  // 7B — THE CLOSING GLOW: one quad over the whole canvas (the shader keeps its bottom band), drawn FIRST (under the HUD's words)
  const glowU = { uK: { value: 0 }, uT: { value: 0 }, uH: { value: 0.2 }, uS: { value: new THREE.Vector2(0.48, 2) }, uSteady: { value: reduced ? 1 : 0 } };
  const glowM = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ vertexShader: GLOW_V, fragmentShader: GLOW_F, uniforms: glowU, ...BLEND }));
  glowM.frustumCulled = false; glowM.matrixAutoUpdate = false; glowM.visible = false; glowM.renderOrder = -10; scene.add(glowM);
  /** an element → a SPRITE: its baked layers, one quad each, at its own place; `cx, cy` = its middle (a flash scales about it) */
  function sprite(el, keep) {
    const r = el.getBoundingClientRect(), L = bakeEl(el, keep);
    const S = { q: L.map(b => { const Q = quads(1); Q.own = tex(b.cv); Q.U.tT.value = Q.own; Q.put(0, b.x - ox, b.y - oy, b.w, b.h, 0, 0, 1, 1); Q.done(1); return Q; }), cx: r.left - ox + r.width / 2, cy: r.top - oy + r.height / 2, l: r.left - ox, t: r.top - oy, w: r.width, h: r.height };
    return S;
  }
  // (index loops: a for…of makes an iterator object a call in code the optimizer has not reached — ZERO GARBAGE in a frame)
  const showS = (S, on, a = 1, s = 1, tx = 0, ty = 0) => { if (!S) return; const L = S.q; for (let i = 0; i < L.length; i++) { L[i].show(on, a, s, tx, ty); L[i].U.uO.value.set(S.cx, S.cy); } };
  /** a text style → a CODE TABLE: its glyph atlas (one texture) + for every character of `chars` its cells (a layer each) + its advance */
  function codes(el, chars, tabular = false, cut = false) {
    const set = glyphSet(el, chars, cut), t = tex(set.cv), adv = new Float64Array(chars.length), off = new Float64Array(chars.length), cells = [];
    let most = 0;
    for (let i = 0; i < chars.length; i++) { adv[i] = set.m.measureText(chars[i]).width; if (adv[i] > most && chars[i] >= '0' && chars[i] <= '9') most = adv[i]; cells.push(set.map.get(chars[i]) || []); }
    // (TABULAR figures — the number's own CSS: every digit one width, each centred in it)
    if (tabular) for (let i = 0; i < chars.length; i++) if (chars[i] >= '0' && chars[i] <= '9') { off[i] = (most - adv[i]) / 2; adv[i] = most; }
    return { set, t, adv, off, cells, chars, ls: set.ls, fa: set.fa, fd: set.fd, ready: set.ready, layers: set.layers.length };
  }
  /** a run of codes (`C.chars` indexes) laid on ONE quad mesh: its first glyph's pen at x (a tabular digit centred in its cell), the baseline y */
  function layCodes(Q, C, arr, n, x, y) {
    Q.U.tT.value = C.t;
    let k = 0;
    for (let li = 0; li < C.layers; li++) {
      let px = x;
      for (let i = 0; i < n; i++) {
        const c = arr[i], cell = C.cells[c][li];
        if (cell) { const gx = Math.round((px + C.off[c]) * dpr) / dpr, gy = Math.round(y * dpr) / dpr; if (k < Q.n) Q.put(k++, gx - cell.bx, gy - cell.by, cell.w, cell.h, cell.u0, cell.v0, cell.u1, cell.v1); }
        px += C.adv[c] + C.ls;
      }
    }
    Q.done(k);
  }
  const spanOf = (C, arr, n) => { let w = 0; for (let i = 0; i < n; i++) w += C.adv[arr[i]] + C.ls; return w - C.ls; };
  /** a whole number → its digit codes (the table's '0' … '9' are its first ten), into `arr` from `at` → the new length. No string */
  function digits(v, arr, at) {
    let n = Math.max(0, Math.floor(v)), k = 0;
    const tmp = DG;
    do { tmp[k++] = n % 10; n = Math.floor(n / 10); } while (n > 0 && k < 9);
    for (let i = k - 1; i >= 0; i--) arr[at++] = tmp[i];
    return at;
  }
  /** a flash of the callouts' kind (`f` its keyframe): in its own place — or low, beside the flames, where it pops UP to its size (never wider than its side) */
  function flash(S, f, H, w, edge = LOW.edge) {
    if (!(H[HUD.low] > 0)) { const s = reduced ? 1 : f.s; showS(S, true, f.o, edge > LOW.edge ? Math.min(s, (w - 2 * edge) / S.w) : s); return; }
    const sd = H[HUD.lowS], room = sd > 0 ? w - edge - H[HUD.lowR] : H[HUD.lowL] - edge, k = Math.max(0.5, Math.min(1, room / S.w)), hw = S.w * k / 2;
    showS(S, true, f.o, k * (reduced ? 1 : f.s > 1 ? 2 - f.s : f.s), Math.max(edge + hw, Math.min(w - edge - hw, sd > 0 ? H[HUD.lowR] + hw : H[HUD.lowL] - hw)) - S.cx, H[HUD.low] - S.cy);
  }
  /** U10 — the words on the picture now: [l, t, r, b] CSS px, r < l = none (in TUNNEL CITY the rings + the signs fade out behind them) */
  const WB = new Float64Array(4);
  const wordBox = S => { if (!S || !S.q.length || !S.q[0].m.visible) return; const v = S.q[0].U.uXf.value, hw = S.w * v.x / 2, hh = S.h * v.x / 2, x = S.cx + v.y, y = S.cy + v.z; if (x - hw < WB[0]) WB[0] = x - hw; if (y - hh < WB[1]) WB[1] = y - hh; if (x + hw > WB[2]) WB[2] = x + hw; if (y + hh > WB[3]) WB[3] = y + hh; };
  const NONE = [], DG = new Uint8Array(10), A1 = new Uint8Array(32), A2 = new Uint8Array(32), A3 = new Uint8Array(16), A4 = new Uint8Array(32);
  // the page → canvas px; a text's baseline (its text node's own top + the font's ascent)
  const textTop = el => { for (const n of el.childNodes) if (n.nodeType === 3 && n.data.trim()) { const rg = document.createRange(); rg.selectNodeContents(n); const q = rg.getClientRects(); if (q.length) return q[0].top - oy; } return null; };
  function anchor(el, sample, C) {
    // (the GL HUD's sources already hold their sample — nothing is written; a source that does not is put back as it was)
    const keep = el.textContent, w = keep !== sample;
    if (w) el.textContent = sample;
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el), t = textTop(el);
    if (w) el.textContent = keep;
    const cl = r.left - ox + nm(cs.borderLeftWidth) + nm(cs.paddingLeft), cr = r.right - ox - nm(cs.borderRightWidth) - nm(cs.paddingRight);
    return { cx: (cl + cr) / 2, bcx: r.left - ox + r.width / 2, l: cl, r: cr, base: (t == null ? r.top - oy : t) + C.fa, h: r.height, bottom: r.bottom - oy };
  }
  const state = { num: -1, pf: -1, sk: -1, clock: -999, gaps: new Int32Array(RIVALS_MAX).fill(-99999), sides: new Int8Array(RIVALS_MAX) };

  function dropCodes() {
    if (!parts) return;
    for (const k of ['numC', 'tallyC', 'clockC', 'markC', 'skC']) { const C = parts[k]; if (C && C.t) { try { C.t.dispose(); } catch { /* fine */ } C.t = null; } }
  }
  function bake() {
    for (const Q of all) { scene.remove(Q.m); Q.dispose(); }
    dropCodes();
    all.length = 0; order = 0;
    const cr = src.root.getBoundingClientRect();
    ox = cr.left; oy = cr.top; dpr = Math.min(window.devicePixelRatio || 1, 3);
    const P = {};
    P.numC = codes(src.num, '0123456789', true, true); P.numA = anchor(src.num, '0', P.numC);
    // (the number's box is FIXED (min-width 3ch, its own height): its middle is its anchor whatever the digits)
    P.numQ = quads(12);
    P.cap = sprite(src.cap);
    P.pf = sprite(src.pf);
    P.tallyC = codes(src.tally, '0123456789 PERFECT', false, true); P.tallyA = anchor(src.tally, '0 PERFECT', P.tallyC); P.tallyQ = quads(48);
    P.gear = sprite(src.gear);
    P.split = src.split ? sprite(src.split) : null;
    P.clockC = codes(src.clock, '0123456789:'); P.clockA = anchor(src.clock, '0:00', P.clockC); P.clockQ = quads(16);
    P.markC = codes(src.mark, '0123456789+−'); P.markA = anchor(src.mark, '+0', P.markC);
    P.markQ = Array.from({ length: RIVALS_MAX }, () => quads(16));
    // the suffix " PERFECT" as codes (its letters' own pens: measured whole once — the kerning kept)
    P.sfx = new Uint8Array(8); for (let i = 0; i < 8; i++) P.sfx[i] = P.tallyC.chars.indexOf(' PERFECT'[i]);
    // P4D — HOT STREAK: "STREAK n" under the tally (its prefix as codes) + the three callouts (a sprite each, PERFECT's flash)
    if (src.streak) { P.skC = codes(src.streak, '0123456789 STREAK', false, true); P.skA = anchor(src.streak, 'STREAK 0', P.skC); P.skQ = quads(48); P.skPre = new Uint8Array(7); for (let i = 0; i < 7; i++) P.skPre[i] = P.skC.chars.indexOf('STREAK '[i]); }
    P.calls = src.calls ? src.calls.map(el => sprite(el)) : [];
    // 7B — THE LANE CALL's JUMP marker (the screen's top edge — moved across to the ramp's lane) · ESCAPED! (in the callouts' place)
    P.jump = src.jump ? sprite(src.jump) : null;
    // (THE SCORE OUT OF THE WAY: the score's block, measured here — the JUMP marker shares the top strip with it now)
    P.blk = [1e9, 1e9, -1e9, -1e9];
    for (const el of [src.num, src.cap, src.tally, src.streak]) { if (!el) continue; const q = el.getBoundingClientRect(); if (q.width < 1 || q.height < 1) continue; P.blk[0] = Math.min(P.blk[0], q.left - ox); P.blk[1] = Math.min(P.blk[1], q.top - oy); P.blk[2] = Math.max(P.blk[2], q.right - ox); P.blk[3] = Math.max(P.blk[3], q.bottom - oy); }
    P.esc = src.esc ? sprite(src.esc) : null;
    P.dist = src.dist ? src.dist.map(el => sprite(el)) : [];   // (THE DISTRICTS: a name a district)
    let flashFoot = P.gear.t + P.gear.h; for (const S of P.calls) flashFoot = Math.max(flashFoot, S.t + S.h);
    if (P.esc) flashFoot = Math.max(flashFoot, P.esc.t + P.esc.h);
    for (const S of P.dist) flashFoot = Math.max(flashFoot, S.t + S.h);
    P.markTop = Math.max(MARK_TOP, Math.ceil(Math.max(P.tallyA.bottom, P.skA ? P.skA.bottom : 0)) + 12, Math.ceil(flashFoot) + 8);
    parts = P; baked++;
    state.num = -1; state.pf = -1; state.sk = -1; state.clock = -999; state.gaps.fill(-99999);
    bakeTags();
    const fonts = [P.numC, P.tallyC, P.clockC, P.markC, P.skC].filter(C => C && !C.ready).map(C => C.set.font);
    return fonts;
  }
  /** THE MATCH's name tags: ONE sprite a rival (its name, its own paint colour), baked from the page's tag source */
  function bakeTags() {
    if (!parts) return;
    if (parts.tags) for (const S of parts.tags) for (const Q of S.q) { scene.remove(Q.m); Q.dispose(); all.splice(all.indexOf(Q), 1); }
    parts.tags = [];
    const T = src.tag, keepT = T.textContent, keepC = T.style.getPropertyValue('--c');
    T.hidden = false;
    for (const r of rivalNames) { T.textContent = r.name; T.style.setProperty('--c', r.hex); parts.tags.push(sprite(T)); }
    T.textContent = keepT; if (keepC) T.style.setProperty('--c', keepC); else T.style.removeProperty('--c');
    T.hidden = true;
  }
  /** the rivals' list ([{ name, hex }] — at the match's start, never in a run): their tags are baked */
  function rivals(list) { rivalNames = (list || []).slice(0, RIVALS_MAX).map(r => ({ name: String(r.name || '').toUpperCase(), hex: r.hex || '#ffffff' })); bakeTags(); }

  /**
   * ONE FRAME (after the picture): H = the stage's record (HUD), RV = the rivals' (RIV × RIVALS_MAX), w × h = the canvas (CSS px). Writes no
   * page, allocates nothing; a piece whose value did not change re-lays nothing.
   */
  function frame(H, RV, nRiv, w, h) {
    if (!parts) return;
    const P = parts, on = H[HUD.on] > 0.5;
    uView.value.set(2 / w, 2 / h);
    // CORNERS: the digits (tabular, centred in the number's fixed box) — re-laid on a change only
    const num = H[HUD.num] | 0;
    // (P6 — THE SCORE IN THE CORNER: RIGHT-ALIGNED, as the page's own text — the last digit's advance ends the trailing letter-spacing short of the box's right)
    if (num !== state.num) { state.num = num; const n = digits(num, A1, 0), W = spanOf(P.numC, A1, n); layCodes(P.numQ, P.numC, A1, n, P.numA.r - P.numC.ls - W, P.numA.base); }
    // (THE SCORE OUT OF THE WAY: the block — the number, its caption, the tally, STREAK — at the stage's eased alpha; the flashes never fade)
    const sa = H[HUD.sa] > 0 ? H[HUD.sa] : 1, blk = on && H[HUD.sa] >= 0;   // (sa < 0: the end card's — the block hidden)
    P.numQ.show(blk, sa);
    showS(P.cap, blk, sa);
    // PERFECT: the flash (its keyframes; reduce motion: a plain fade) + the tally that stays
    const pfT = H[HUD.pfT];
    if (on && pfT >= 0 && pfT < PF_S) flash(P.pf, keyframe(PF_FRAMES, pfT / PF_S), H, w); else showS(P.pf, false);
    const pf = H[HUD.pf] | 0;
    if (pf !== state.pf) { state.pf = pf; if (pf > 0) { let n = digits(pf, A2, 0); for (let i = 0; i < 8; i++) A2[n++] = P.sfx[i]; const W = spanOf(P.tallyC, A2, n); layCodes(P.tallyQ, P.tallyC, A2, n, P.tallyA.r - P.tallyC.ls - W, P.tallyA.base); } else P.tallyQ.done(0); }
    P.tallyQ.show(blk && pf > 0, sa);
    // GEAR UP: its flash
    // (THE DISTRICTS — THE MOMENT: the district's name takes GEAR UP's place on that bridge — and every other flash waits for it)
    const dT = H[HUD.dT], dI = H[HUD.dI] | 0, distOn = on && dT >= 0 && dT < DIST_S, dists = P.dist || NONE;
    for (let i = 0; i < dists.length; i++) { if (distOn && dI === i + 1) { const f = keyframe(DIST_FRAMES, dT / DIST_S); showS(dists[i], true, f.o, reduced ? 1 : f.s); } else showS(dists[i], false); }
    const gT = H[HUD.gearT], gearOn = distOn || (on && gT >= 0 && gT < GEAR_S);
    if (gearOn && !distOn) { const f = keyframe(GEAR_FRAMES, gT / GEAR_S); showS(P.gear, true, f.o, reduced ? 1 : f.s); } else showS(P.gear, false);
    // P4D — HOT STREAK: "STREAK n" (re-laid on a change only; 0 = hidden) + the level's callout as it is REACHED (never over GEAR UP's word)
    if (P.skQ) {
      const sk = H[HUD.sk] | 0;
      if (sk !== state.sk) { state.sk = sk; if (sk > 0) { let n = 0; for (let i = 0; i < 7; i++) A4[n++] = P.skPre[i]; n = digits(sk, A4, n); const W = spanOf(P.skC, A4, n); layCodes(P.skQ, P.skC, A4, n, P.skA.r - P.skC.ls - W, P.skA.base); } else P.skQ.done(0); }
      P.skQ.show(blk && sk > 0, Math.min(1, sa + 0.2));   // (U3: its orange fades less — at the block's 65 % it read weaker than the white)
    }
    // 7B — ESCAPED! (the cop gave up at the bridge): the callouts' place; it wins over a level's callout (the same moment: +3), GEAR UP's word wins over it
    const eT = H[HUD.escT], escOn = on && !gearOn && eT >= 0 && eT < ESC_S;
    if (P.esc) { if (escOn) flash(P.esc, keyframe(PF_FRAMES, eT / ESC_S), H, w); else showS(P.esc, false); }
    const cT = H[HUD.skT], cL = H[HUD.skL] | 0, calls = P.calls || NONE;
    for (let i = 0; i < calls.length; i++) {
      if (on && !gearOn && !escOn && cL === i + 1 && cT >= 0 && cT < CALL_S) flash(calls[i], keyframe(PF_FRAMES, cT / CALL_S), H, w, i > 2 ? WORD_EDGE : LOW.edge); else showS(calls[i], false);
    }
    if (P.jump) { const a = H[HUD.jA]; if (on && a > 0.004) { const hw = P.jump.w / 2, x = Math.max(JUMP_EDGE + hw, Math.min(w - JUMP_EDGE - hw, H[HUD.jX])), B = P.blk, meet = x + hw > B[0] - 6 && x - hw < B[2] + 6 && P.jump.t < B[3] + 6 && P.jump.t + P.jump.h > B[1] - 6; showS(P.jump, true, a, 1, x - P.jump.cx, meet ? B[3] + 6 - P.jump.t : 0); } else showS(P.jump, false); }
    // 7B — THE CLOSING GLOW (the cop chase)
    { const k = on ? H[HUD.cg] : 0; glowM.visible = k > 0.004; if (glowM.visible) { glowU.uK.value = Math.min(1, k * 4); glowU.uH.value = (GLOW.lo + (GLOW.hi - GLOW.lo) * k) / h; const s = Math.min(GLOW.half, GLOW.wide / w); glowU.uS.value.set(s, 1 / s); glowU.uT.value = H[HUD.clk] * GLOW.hz / 2; } }
    // TWO THUMBS' guide: fades after the run's fourth press
    if (P.split) showS(P.split, on && H[HUD.split] > 0.002, H[HUD.split]);
    // THE MATCH's clock (the last 30 s): m:ss
    const ck = H[HUD.clock];
    const cs = ck >= 0 ? Math.ceil(ck) : -1;
    if (cs !== state.clock) { state.clock = cs; if (cs >= 0) { let n = digits(Math.floor(cs / 60), A3, 0); A3[n++] = 10; if (cs % 60 < 10) A3[n++] = 0; n = digits(cs % 60, A3, n); layCodes(P.clockQ, P.clockC, A3, n, P.clockA.l, P.clockA.base); } else P.clockQ.done(0); }
    P.clockQ.show(on && cs >= 0);
    // THE RIVALS: a tag over each ghost (its own alpha — faint near my car = none) · an EDGE MARKER for one off screen: its tag at the edge + the gap
    const tags = P.tags || NONE;
    let up = 0, down = 0;
    for (let i = 0; i < tags.length; i++) {
      const o = i * RIV.n, S = tags[i];
      if (i >= nRiv) { showS(S, false); P.markQ[i].show(false); continue; }
      const side = RV[o + RIV.side];
      if (side !== 0) {
        const slot = side < 0 ? up++ : down++;
        if (slot >= MARKS_EACH) { showS(S, false); P.markQ[i].show(false); continue; }
        const gap = RV[o + RIV.gap] | 0, mw = S.w + 8 + 30, mx = Math.max(10, Math.min(w - 10 - mw, RV[o + RIV.mx] - mw / 2));
        const my = side < 0 ? P.markTop + slot * MARK_GAP : h - MARK_FOOT - slot * MARK_GAP;
        showS(S, on, 1, 1, mx - S.l, my - S.t);
        if (gap !== state.gaps[i] || side !== state.sides[i]) {
          state.gaps[i] = gap; state.sides[i] = side;
          A3[0] = gap < 0 ? 11 : 10; const n = digits(gap < 0 ? -gap : gap, A3, 1);
          layCodes(P.markQ[i], P.markC, A3, n, 0, P.markC.fa);
        }
        P.markQ[i].show(on, 1, 1, mx + S.w + 8, my + (S.h - P.markC.fa - P.markC.fd) / 2);
      } else {
        P.markQ[i].show(false);
        const a = RV[o + RIV.a];
        showS(S, on && a > 0.002, a, 1, RV[o + RIV.x] - S.w / 2 - S.l, RV[o + RIV.y] - S.h - S.t);
      }
    }
    WB[0] = WB[1] = 1e5; WB[2] = WB[3] = -1e5; wordBox(P.pf); wordBox(P.gear); wordBox(P.esc); for (let i = 0; i < calls.length; i++) wordBox(calls[i]); for (let i = 0; i < dists.length; i++) wordBox(dists[i]);
    let any = false;
    for (let i = 0; i < all.length && !any; i++) if (all[i].m.visible) any = true;
    if (glowM.visible) any = true;
    if (!any) return;
    const auto = renderer.autoClear;
    renderer.autoClear = false; renderer.render(scene, cam); renderer.autoClear = auto;
  }
  return {
    bake, rivals, frame, scene, words: WB,
    get baked() { return baked; },
    /** the AHEAD markers' first row (px — under the score's block + the flashes' column: FIX B M3); a rival's tag lives under it */
    get markTop() { return parts ? parts.markTop : MARK_TOP; },
    /** the tests' eyes: what each piece shows (no page) */
    info: () => ({ baked, glow: glowM.visible ? glowU.uK.value : 0, glowH: glowU.uH.value, jump: !!(parts && parts.jump && parts.jump.q.some(Q => Q.m.visible)), esc: !!(parts && parts.esc && parts.esc.q.some(Q => Q.m.visible)), gear: !!(parts && parts.gear.q.some(Q => Q.m.visible)), num: state.num, score: !!(parts && parts.numQ.m.visible), pf: state.pf, sk: state.sk, calls: parts && parts.calls ? parts.calls.filter(S => S.q.some(Q => Q.m.visible)).length : 0, call: parts && parts.calls ? parts.calls.findIndex(S => S.q.some(Q => Q.m.visible)) + 1 : 0, perfect: !!(parts && parts.pf.q.some(Q => Q.m.visible)), clock: state.clock, quads: all.length, visible: all.filter(Q => Q.m.visible).length, tags: parts && parts.tags ? parts.tags.length : 0 }),
    dispose() { for (const Q of all) { scene.remove(Q.m); Q.dispose(); } all.length = 0; dropCodes(); parts = null; QG.dispose(); glowM.geometry.dispose(); glowM.material.dispose(); },
  };
}
/** THE EDGE MARKERS' rows: ahead = under the score's block (px from the top) · behind = above the foot */
export const MARK_TOP = 168, MARK_FOOT = 96;
