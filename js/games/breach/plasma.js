// BREACH — THE ENGRAVINGS RUN ON PLASMA (P3c — the owner, Dec 19 1:00 pm; docs/breach.md "THE PLASMA"): the etched signs round the monitor
// (the two side columns + the band under the glass) glow as if POWERED — yellow · orange · hot pink · purple · electric blue flowing through
// the grooves, slowly shifting and travelling along the carvings, brightest at each groove's core, a soft bloom on the metal round it.
//   THE MASK   the RENDERED lit-signs layers (frames.js room.signs — the same scene, camera + seed): each one's BRIGHTNESS (its light, its
//              alpha) is the mask — drawn ONCE, at load, into two small textures: the CORE (sharp: the cut) + the BLOOM (the same blurred:
//              the glow on the metal) — a channel per group of signs (they wake in pairs: room.js#SIGN_GROUPS). Nothing over a key's glass
//              or the tube's glass (both cut out of the bloom).
//   THE FIELD  an animated colour field (WebGL — one quad, one draw a frame, the page's ONE frame loop calls `frame`), at REDUCED
//              resolution (the glow — a canvas a little over 1 px a css px): the five colours in a slow cycle, travelling along the
//              grooves + a soft swirl. Time runs at the stage's speed (integrated: a change of speed never jumps the picture).
//   THE STAGES (the room's): off at LAYER 01–02 · waking at 03 (each pair as it lights, a 0.75 s fade like the signs') · brighter + faster
//              deeper (7 · 10 · 13) · a SURGE when the carved eye opens (13 — it swells in the breath before the code and is gone when the
//              code plays). FAIR: it never flashes or pulses with the code — a slow flow on its own clock, and it DIMS a little while the
//              code plays (a lit key is always the brightest thing on the screen). A loss: off with the power. ACCESS GRANTED: full.
//   REDUCED MOTION  a slow STATIC colour gradient (no flow, no surge; the stages still come as calm fades).
//   NO WEBGL / A LOST CONTEXT  the rendered green signs as P3b had them (`onLost`) — polish, never a dependency.
// No layout read, no timer, no frame loop of its own, no fetch: the page sizes it at a resize and calls `frame(now, play)` from its loop.

/** the owner's five colours, in the order they flow (yellow → orange → hot pink → purple → electric blue → back to yellow) */
export const COLOURS = Object.freeze([[1.0, 0.86, 0.12], [1.0, 0.46, 0.04], [1.0, 0.1, 0.58], [0.6, 0.14, 1.0], [0.12, 0.56, 1.0]]);
/** by the room's stage (room.js STAGES: 0 quiet · 1 signs · 2 sparks · 3 fail · 4 eye): its brightness + how fast the colours flow. A
 *  groove's core peaks at the gain (the bloom only fills round it), so the deepest stage stays under a lit key's glass (measured at 390 pt —
 *  docs/breach.md "THE PLASMA"); ACCESS GRANTED (no key to read any more) burns at FULL_GAIN */
export const STAGE_GAIN = Object.freeze([0, 0.5, 0.57, 0.63, 0.7]);
export const FULL_GAIN = 0.85;
export const STAGE_SPEED = Object.freeze([0, 0.5, 0.7, 0.9, 1.15]);
/** while the code PLAYS: dimmed a little (never off) — the keys stay the only cues */
export const PLAY_DIM = 0.7;
/** THE SURGE (the eye opens): + gain + speed, swelling in over `SURGE.rise` ms and gone by `SURGE.ms` — and always `SURGE.clear` ms
 *  BEFORE the code plays (the room tells it how long that is: the eye opens in the breath, 2.5 s ahead, or with the line, 1.8 s) */
export const SURGE = Object.freeze({ gain: 0.5, speed: 1.6, rise: 450, ms: 2300, clear: 150 });
/** the fades (ms — exponential easing toward the target): a pair waking · the brightness · the playback's dim · the speed */
const EASE = Object.freeze({ on: 750, gain: 900, dim: 350, speed: 1200 });
const MASK = 0.55;            // the mask's texels a master px (the grooves are 5–9 px wide: they keep their shape)
const PAD = 44;               // master px round the signs' union: room for the bloom
const BLUR = 10;              // the bloom's radius, in mask texels (≈ 18 master px)
const RES = 0.62;             // the canvas's px a DEVICE px (capped at 2x): the glow at reduced resolution — `quality('low')` halves it

const VERT = 'attribute vec2 p; varying vec2 v; void main() { v = p * 0.5 + 0.5; v.y = 1.0 - v.y; gl_Position = vec4(p, 0.0, 1.0); }';
const FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;
uniform sampler2D uCore, uBloom;
uniform vec4 uOn;
uniform float uT, uGain, uAsp;
uniform vec3 c0, c1, c2, c3, c4;
vec3 pal(float t) {
  t = fract(t) * 5.0; float i = floor(t), f = smoothstep(0.0, 1.0, fract(t));
  vec3 a = i < 0.5 ? c0 : i < 1.5 ? c1 : i < 2.5 ? c2 : i < 3.5 ? c3 : c4;
  vec3 b = i < 0.5 ? c1 : i < 1.5 ? c2 : i < 2.5 ? c3 : i < 3.5 ? c4 : c0;
  return mix(a, b, f);
}
void main() {
  float core = clamp(dot(texture2D(uCore, v), uOn), 0.0, 1.0), bloom = clamp(dot(texture2D(uBloom, v), uOn), 0.0, 1.0);
  if (core + bloom < 0.004) { gl_FragColor = vec4(0.0); return; }
  vec2 q = vec2(v.x * uAsp, v.y) * 3.0;
  float ph = (q.x * 0.55 + q.y * 0.8) * 0.5 - uT * 0.11
    + 0.16 * sin(q.x * 5.3 + uT * 0.53) * sin(q.y * 4.1 - uT * 0.41)
    + 0.09 * sin(length(q - vec2(1.6 + sin(uT * 0.21), 1.4 + cos(uT * 0.17))) * 7.0 - uT * 0.7);
  vec3 c = pal(ph), cb = pal(ph + 0.09);
  float hot = smoothstep(0.5, 1.0, core);
  vec3 rgb = (mix(c, vec3(1.0, 0.96, 0.9), hot * 0.2) * core + cb * bloom * 0.5 * (1.0 - core)) * uGain;
  rgb = min(rgb, vec3(1.0));
  gl_FragColor = vec4(rgb, max(rgb.r, max(rgb.g, rgb.b)));      // (valid PREMULTIPLIED output: alpha >= every channel)
}`;

/** the union of the signs' boxes (master px) + room for the bloom, inside the master */
export function plasmaBox(F) {
  const S = F.room.signs, x0 = Math.min(...S.map(s => s.x)) - PAD, y0 = Math.min(...S.map(s => s.y)) - PAD;
  const x1 = Math.max(...S.map(s => s.x + s.w)) + PAD, y1 = Math.max(...S.map(s => s.y + s.h)) + PAD;
  const x = Math.max(0, x0), y = Math.max(0, y0);
  return { x, y, w: Math.min(F.w, x1) - x, h: Math.min(F.h, y1) - y };
}

/** a box blur of one channel (`r` texels, three passes ≈ a Gaussian) — at load only */
function blur(src, w, h, r) {
  let a = src, b = new Float32Array(w * h);
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let x = -r; x <= r; x++) s += a[o + Math.min(w - 1, Math.max(0, x))]; for (let x = 0; x < w; x++) { b[o + x] = s / (2 * r + 1); s += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; } }
    [a, b] = [b, a];
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += a[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = 0; y < h; y++) { b[y * w + x] = s / (2 * r + 1); s += a[Math.min(h - 1, y + r + 1) * w + x] - a[Math.max(0, y - r) * w + x]; } }
    [a, b] = [b, a];
  }
  return a;
}

/** THE MASKS from the decoded sign pictures (img elements in frames.js room.signs' order, each `dataset.id`): the core + the bloom, a
 *  channel per group, as two RGBA arrays (w × h). `keepOut` = master-px rectangles the bloom never lies on (the tube's glass, the keys') */
export function buildMasks(F, imgs, groups, keepOut) {
  const B = plasmaBox(F), w = Math.max(2, Math.round(B.w * MASK)), h = Math.max(2, Math.round(B.h * MASK));
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  const core = new Uint8Array(w * h * 4), bloom = new Uint8Array(w * h * 4);
  groups.forEach((ids, g) => {
    cx.clearRect(0, 0, w, h);
    for (const img of imgs) {
      if (!ids.includes(img.dataset.id)) continue;
      const s = F.room.signs.find(z => z.id === img.dataset.id);
      cx.drawImage(img, (s.x - B.x) * MASK, (s.y - B.y) * MASK, s.w * MASK, s.h * MASK);
    }
    const d = cx.getImageData(0, 0, w, h).data, m = new Float32Array(w * h);
    let top = 0;
    for (let i = 0; i < w * h; i++) { const v = Math.max(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) / 255 * (d[i * 4 + 3] / 255); m[i] = v; if (v > top) top = v; }
    // the core: the groove's own light, its brightest = 1 (a soft knee: the cut bright, the pool round it faint)
    const n = top > 0 ? 1 / top : 0, sharp = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) { const v = m[i] * n; sharp[i] = v * v * (3 - 2 * v); core[i * 4 + g] = Math.round(sharp[i] * 255); }
    const bl = blur(sharp, w, h, BLUR);
    let bt = 0; for (let i = 0; i < w * h; i++) if (bl[i] > bt) bt = bl[i];
    const bn = bt > 0 ? 1 / bt : 0;
    for (let i = 0; i < w * h; i++) bloom[i * 4 + g] = Math.round(Math.min(1, bl[i] * bn) * 255);
  });
  // nothing over a key's glass or the tube's glass: the bloom is cut out there (the core never reaches them: the signs lie beside them)
  for (const r of keepOut) {
    const x0 = Math.max(0, Math.floor((r.x - B.x) * MASK)), y0 = Math.max(0, Math.floor((r.y - B.y) * MASK));
    const x1 = Math.min(w, Math.ceil((r.x + r.w - B.x) * MASK)), y1 = Math.min(h, Math.ceil((r.y + r.h - B.y) * MASK));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * w + x) * 4; for (let c = 0; c < 4; c++) { bloom[i + c] = 0; core[i + c] = 0; } }
  }
  return { w, h, core, bloom, box: B };
}

/** the plasma's own easing (pure — the checks hold it): `x` moves toward `to` over about `ms` (exponential), for a step of `dt` ms */
export const ease = (x, to, dt, ms) => to + (x - to) * Math.exp(-Math.max(0, dt) / ms);
/** how long a surge lasts when the code plays `msToPlay` ms after the eye begins to open: never past SURGE.clear ms before it */
export const surgeLen = msToPlay => Math.max(SURGE.rise + 200, Math.min(SURGE.ms, (Number.isFinite(msToPlay) ? msToPlay : SURGE.ms + SURGE.clear) - SURGE.clear));
/** THE SURGE's envelope at `ms` after the eye began to open: swells in, then gone by `len` ms (0 outside) */
export function surgeAt(ms, len = SURGE.ms) {
  if (!(ms >= 0) || ms >= len) return 0;
  if (ms < SURGE.rise) { const t = ms / SURGE.rise; return t * t * (3 - 2 * t); }
  const t = (ms - SURGE.rise) / (len - SURGE.rise); return 1 - t * t * (3 - 2 * t);
}

export function createPlasma(F, { calm = () => false, onLost = () => {} } = {}) {
  const B = plasmaBox(F), canvas = document.createElement('canvas');
  canvas.className = 'br-rm-plasma'; canvas.setAttribute('aria-hidden', 'true');
  canvas.style.left = `${(B.x / F.w * 100).toFixed(4)}%`; canvas.style.top = `${(B.y / F.h * 100).toFixed(4)}%`;
  canvas.style.width = `${(B.w / F.w * 100).toFixed(4)}%`; canvas.style.height = `${(B.h / F.h * 100).toFixed(4)}%`;
  let gl = null, prog = null, tex = [], U = {}, masks = null, alive = false, lowQ = false, cssK = 0.3, dpr = 1;
  // the state the page + the room tell it; the eased values it draws with
  const want = { on: [0, 0, 0, 0], stage: 0, full: false, surgeAt: -1e12, surge: false, surgeLen: SURGE.ms };
  const now_ = { on: [0, 0, 0, 0], gain: 0, dim: 1, speed: 0, t: 0, last: 0, drawn: '' };
  function gpu() {
    try { gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: 'low-power' }); } catch { gl = null; }
    if (!gl) return false;
    // (CITY FIX PASS 1 — THE LOST CONTEXT: a restore that meets a lost context again makes nothing — never a null into shaderSource / attachShader)
    if (typeof gl.isContextLost === 'function' && gl.isContextLost()) return false;
    const sh = (type, src) => { const s = gl.createShader(type); if (!s) return null; gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
    const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return false;
    prog = gl.createProgram(); if (!prog) return false; gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['uCore', 'uBloom', 'uOn', 'uT', 'uGain', 'uAsp', 'c0', 'c1', 'c2', 'c3', 'c4']) U[n] = gl.getUniformLocation(prog, n);
    COLOURS.forEach((c, i) => gl.uniform3f(U[`c${i}`], c[0], c[1], c[2]));
    gl.uniform1i(U.uCore, 0); gl.uniform1i(U.uBloom, 1); gl.uniform1f(U.uAsp, B.w / B.h);
    tex = [0, 1].map(i => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      return t; });
    if (masks) upload();
    return true;
  }
  function upload() {
    [masks.core, masks.bloom].forEach((d, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, masks.w, masks.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); });
  }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); alive = false; onLost(true); });
  canvas.addEventListener('webglcontextrestored', () => { alive = gpu(); now_.drawn = ''; onLost(!alive); });
  /** at load (the sign pictures decoded): the masks + the GPU program (compiled BEFORE the stage answers — no compile in play) */
  function build(imgs, groups, keepOut) {
    masks = buildMasks(F, imgs, groups, keepOut);
    alive = gpu();
    if (!alive) onLost(true);
    size(cssK, dpr);
    return alive;
  }
  /** a resize: `k` css px a master px, the screen's dpr */
  function size(k, d) {
    cssK = k; dpr = d || 1;
    const r = Math.min(2, dpr) * RES * (lowQ ? 0.5 : 1), w = Math.max(2, Math.round(B.w * k * r)), h = Math.max(2, Math.round(B.h * k * r));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; now_.drawn = ''; }
  }
  /** what the room says (its look): `on` = how many groups of signs are lit, `stage`, `full` (ACCESS GRANTED) */
  function look({ on = 0, stage = 0, full = false }) { for (let g = 0; g < 4; g++) want.on[g] = g < on ? 1 : 0; want.stage = stage; want.full = full; }
  /** THE SURGE: the carved eye begins to open (between rounds only — room.js), the code playing `msToPlay` ms later: it starts at the next
   *  frame's time and is over before the code plays */
  function surge(msToPlay) { if (!calm()) { want.surge = true; want.surgeLen = surgeLen(msToPlay); } }
  /** a reload / a new code: the eased values jump to where they should stand (no fade from nothing) */
  function settleNow() { for (let g = 0; g < 4; g++) now_.on[g] = want.on[g]; now_.gain = targetGain(); now_.dim = 1; now_.speed = targetSpeed(); want.surgeAt = -1e12; want.surge = false; }
  const targetGain = () => (want.full ? FULL_GAIN : STAGE_GAIN[Math.min(4, want.stage)]);
  const targetSpeed = () => (want.full ? STAGE_SPEED[3] : STAGE_SPEED[Math.min(4, want.stage)]);
  function quality(q) { lowQ = q === 'low'; size(cssK, dpr); }
  /** THE WARM-UP (the page's — before the stage answers): one draw with every group on, then clear — the driver's first-draw work done unseen */
  function warm() {
    if (!alive) return;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform4f(U.uOn, 1, 1, 1, 1); gl.uniform1f(U.uT, 0); gl.uniform1f(U.uGain, 0.004); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    now_.drawn = '';
  }
  /** ONE step a frame (the page's loop): the eased values + one draw — skipped when nothing is lit and nothing changes */
  function frame(now, play) {
    if (!alive || !masks) return false;
    const dt = now_.last ? Math.min(100, now - now_.last) : 0; now_.last = now;
    const still = calm();
    if (want.surge) { want.surge = false; want.surgeAt = now; }
    for (let g = 0; g < 4; g++) now_.on[g] = ease(now_.on[g], want.on[g], dt, EASE.on);
    now_.gain = ease(now_.gain, targetGain(), dt, EASE.gain);
    now_.dim = ease(now_.dim, play ? PLAY_DIM : 1, dt, EASE.dim);
    const sg = still ? 0 : surgeAt(now - want.surgeAt, want.surgeLen);
    now_.speed = ease(now_.speed, still ? 0 : targetSpeed(), dt, EASE.speed);
    now_.t += dt / 1000 * (now_.speed + sg * SURGE.speed);           // (integrated: a new speed never jumps the colours)
    const gain = Math.min(1.5, now_.gain * now_.dim + sg * SURGE.gain), lit = now_.on.some(v => v > 0.002) && gain > 0.002;
    const key = !lit ? 'dark' : still ? `still ${now_.on.map(v => v.toFixed(3)).join(' ')} ${gain.toFixed(3)}` : '';
    if (key && now_.drawn === key) return false;                   // (dark and cleared, or still and unchanged — reduced motion: no draw at all)
    now_.drawn = key;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (lit) {
      gl.uniform4f(U.uOn, now_.on[0], now_.on[1], now_.on[2], now_.on[3]);
      gl.uniform1f(U.uT, still ? 7.3 : now_.t); gl.uniform1f(U.uGain, gain);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    return true;
  }
  /** the masks at a master px (the checks: nothing over a key's glass or the tube) — [core × 4, bloom × 4], 0 … 255 */
  function probe(x, y) {
    if (!masks) return null;
    const mx = Math.floor((x - B.x) * MASK), my = Math.floor((y - B.y) * MASK);
    if (mx < 0 || my < 0 || mx >= masks.w || my >= masks.h) return [0, 0, 0, 0, 0, 0, 0, 0];
    const i = (my * masks.w + mx) * 4; return [...masks.core.slice(i, i + 4), ...masks.bloom.slice(i, i + 4)];
  }
  /** P4b — the daily's view unmounts: its GPU context goes back at once (a phone keeps only a few alive) */
  function destroy() { try { const x = gl && gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch { /* gone already */ } alive = false; gl = null; }
  return { el: canvas, build, size, look, surge, settleNow, quality, warm, frame, probe, box: B, destroy,
    state: () => ({ alive, on: now_.on.slice(), gain: now_.gain, dim: now_.dim, speed: now_.speed, t: now_.t, want: { ...want, on: want.on.slice() } }) };
}
