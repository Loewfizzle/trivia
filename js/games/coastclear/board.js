// COAST CLEAR — THE RADAR: THE BOARD CANVAS (docs/coastclear.md "THE RADAR" — ZERO LAYOUT + ZERO DECODE IN PLAY, few layers). The 9 × 12 squares
// are DRAWN on ONE canvas over the static shimmer (the DOM squares stay as the tap targets + the state the tests + a screen reader read — they
// draw nothing). Every piece is a sprite drawn ONCE at the fit's size (a resize only): the green scan square (translucent — the shimmer shows
// through it), the cleared water, the beacon's ring, the patrol's red contact, the digits (glyphs.js). A move marks its square dirty; a frame
// redraws only the dirty + animating squares (canvas → canvas copies: no text, no image decode, no layout). The motion here: the flood's pop
// (the face fades in, the digit springs up — the ring's delay), THE NUMBER SURFACING, the press, THE DIGGING STATE's shimmer, the nudge, the
// beacon's drop, the contact's burst — each a short curve in the frame loop, which stops when nothing moves.
//   createBoardCanvas({ cols, rows, stateOf }) → { el, layout({ c, g, w, h, dpr, digits }), mark(i), all(), pop(i, delay), surf(i), burst(i),
//     bob(i), nudge(i), destroy() }      stateOf(i) → { open, n, lit, buoy, wait, press }
import { h, reducedMotion } from '../../ui/dom.js';

const ease = { out: t => 1 - (1 - t) ** 3, back: t => { const c = 2.2; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; } };
const clamp01 = t => Math.max(0, Math.min(1, t));

/** the sprites at one square's size (device px) */
function sprites(S, u) {
  const mk = draw => { const cv = document.createElement('canvas'); cv.width = S; cv.height = S; draw(cv.getContext('2d')); return cv; };
  const r = Math.max(1, S * 0.055), line = Math.max(1, Math.round(0.67 * u));
  const rr = (g, x, y, w, hh, rad) => { g.beginPath(); g.moveTo(x + rad, y); g.arcTo(x + w, y, x + w, y + hh, rad); g.arcTo(x + w, y + hh, x, y + hh, rad); g.arcTo(x, y + hh, x, y, rad); g.arcTo(x, y, x + w, y, rad); g.closePath(); };
  const scan = (g, ink) => { const p = 2 * u, d = Math.max(1, 0.65 * u); g.fillStyle = ink; for (let y = 1.35 * u; y < S; y += p) g.fillRect(0, Math.round(y), S, Math.round(d)); };
  return {
    // THE GREEN SCAN SQUARE: a translucent face (the shimmer shows through), its own scanlines, its bright edge
    hidden: mk(g => { rr(g, 0, 0, S, S, r); g.save(); g.clip(); g.fillStyle = 'rgba(31, 78, 52, 0.74)'; g.fillRect(0, 0, S, S); scan(g, 'rgba(4, 14, 9, 0.6)'); g.restore(); rr(g, line / 2, line / 2, S - line, S - line, r); g.lineWidth = line; g.strokeStyle = '#4fc07c'; g.stroke(); }),
    // THE CLEARED WATER: dark, still, a faint edge + faint scanlines
    open: mk(g => { rr(g, 0, 0, S, S, r); g.save(); g.clip(); g.fillStyle = '#060c09'; g.fillRect(0, 0, S, S); scan(g, 'rgba(20, 60, 38, 0.16)'); g.restore(); rr(g, line / 2, line / 2, S - line, S - line, r); g.lineWidth = line; g.strokeStyle = 'rgba(52, 140, 88, 0.3)'; g.stroke(); }),
    // THE BEACON's ring (its core pulses on its own layer — view.js#cores)
    ring: mk(g => { const c = S / 2, R = S * 0.31; g.beginPath(); g.arc(c, c, R, 0, Math.PI * 2); g.fillStyle = 'rgba(255, 140, 30, 0.12)'; g.fill(); g.lineWidth = Math.max(1, 1.3 * u); g.strokeStyle = '#ffa53a'; g.stroke(); }),
    // THE CONTACT: a red cross-hair (its shape says it, never the colour alone) + a hot core + its glow, on a red-lit face
    contact: mk(g => { const c = S / 2; rr(g, 0, 0, S, S, r); g.save(); g.clip(); const gr = g.createRadialGradient(c, c, 0, c, c, S * 0.5); gr.addColorStop(0, 'rgba(255, 60, 60, 0.42)'); gr.addColorStop(1, 'rgba(255, 60, 60, 0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); g.restore();
      rr(g, line / 2, line / 2, S - line, S - line, r); g.lineWidth = line; g.strokeStyle = '#ff4a4a'; g.stroke();
      g.strokeStyle = '#ff4a4a'; g.lineWidth = Math.max(1, 1.6 * u); g.lineCap = 'round'; const a = S * 0.1, b = S * 0.3; g.beginPath(); for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { g.moveTo(c + dx * a * 1.4, c + dy * a * 1.4); g.lineTo(c + dx * (a + b), c + dy * (a + b)); } g.stroke();
      g.beginPath(); g.arc(c, c, S * 0.17, 0, Math.PI * 2); g.fillStyle = 'rgba(255, 70, 70, 0.35)'; g.fill(); g.beginPath(); g.arc(c, c, S * 0.085, 0, Math.PI * 2); g.fillStyle = '#ffe2e2'; g.fill(); g.lineWidth = Math.max(1, 1.3 * u); g.strokeStyle = '#ff4a4a'; g.stroke(); }),
  };
}

export function createBoardCanvas({ cols = 9, rows = 12, stateOf }) {
  const el = h('canvas.cc-bc', { 'aria-hidden': 'true' });
  const N = cols * rows;
  let g = null, dpr = 1, c = 0, gap = 0, S = 0, sp = null, digits = null, raf = 0, gone = false;
  const dirty = new Set(), anims = new Map();   // i → { kind → { t0, dur, delay } }
  const pressK = new Float32Array(N);           // the press, eased (0 → 1 = scale 0.88)
  const xy = i => [Math.round((i % cols) * (c + gap) * dpr), Math.round(Math.floor(i / cols) * (c + gap) * dpr)];
  function add(i, kind, dur, delay = 0) {
    if (reducedMotion()) { dirty.add(i); kick(); return; }
    let m = anims.get(i); if (!m) anims.set(i, m = {});
    m[kind] = { t0: performance.now(), dur, delay };
    dirty.add(i); kick();
  }
  function kick() { if (!raf && !gone) raf = requestAnimationFrame(frame); }
  function drawCell(i, now) {
    const [x, y] = xy(i), st = stateOf(i), m = anims.get(i) || {};
    g.clearRect(x, y, S, S);
    // the press: eased toward its target (70 ms)
    const want = st.press ? 1 : 0;
    const k = pressK[i] + (want - pressK[i]) * (reducedMotion() ? 1 : 0.45);
    pressK[i] = Math.abs(k - want) < 0.02 ? want : k;
    let scale = 1 - 0.12 * pressK[i], dx = 0;
    const p = (a, t) => { if (!a) return null; const v = (t - a.t0 - a.delay) / a.dur; return v; };
    const nud = p(m.nudge, now); if (nud != null && nud >= 0 && nud < 1) dx = Math.sin(nud * Math.PI * 2) * 2 * dpr;
    g.save();
    g.translate(x + S / 2 + dx, y + S / 2); g.scale(scale, scale); g.translate(-S / 2, -S / 2);
    const dark = st.open || st.buoy || st.lit;
    // the face: the scan square, or the cleared water fading in (the pop / the surfacing)
    let face = 1;
    const pp = p(m.pop, now), sf = p(m.surf, now);
    if (dark && pp != null && pp < 1) face = clamp01(pp * (320 / 240));
    if (dark && sf != null && sf < 1) face = clamp01(sf);
    if (!dark || face < 1) g.drawImage(sp.hidden, 0, 0);
    if (dark) { g.globalAlpha = face; g.drawImage(st.lit ? sp.open : sp.open, 0, 0); g.globalAlpha = 1; }
    if (st.lit) {
      const b = p(m.burst, now); let s2 = 1, a2 = 1;
      if (b != null && b < 1) { const e = ease.out(clamp01(b)); s2 = 2.2 - 1.2 * e; a2 = clamp01(b * 1.6); }
      g.save(); g.globalAlpha = a2; g.beginPath(); g.rect(0, 0, S, S); g.clip(); g.translate(S / 2, S / 2); g.scale(s2, s2); g.drawImage(sp.contact, -S / 2, -S / 2); g.restore();
    }
    if (st.buoy && !st.open && !st.lit) {
      const b = p(m.bob, now); let s3 = 1, a3 = 1, ty = 0;
      if (b != null && b < 1) { const e = ease.back(clamp01(b)); s3 = 0.3 + 0.7 * e; a3 = clamp01(b * 2); ty = (1 - clamp01(b)) * S * 0.3; }
      g.save(); g.globalAlpha = a3; g.translate(S / 2, S / 2 + ty); g.scale(s3, s3); g.drawImage(sp.ring, -S / 2, -S / 2); g.restore();
    }
    // the digit (the sheet's frame — glyphs.js): popping up with the ring's delay, or SURFACING
    if (st.open && st.n > 0 && digits) {
      let s4 = 1, a4 = 1, ty = 0;
      if (pp != null && pp < 1) { const v = clamp01(pp); s4 = 0.4 + 0.6 * ease.back(v); a4 = clamp01(v * 2.5); }
      if (sf != null && sf < 1) { const v = clamp01(sf), e = ease.out(v); s4 = 1.22 - 0.22 * e; a4 = v; ty = (1 - e) * S * 0.26; }
      if (pp == null || pp >= 0) {
        const fi = digits.chars.indexOf(String(st.n));
        g.save(); g.globalAlpha = a4; g.translate(S / 2, S / 2 + ty); g.scale(s4, s4);
        g.drawImage(digits.cv, fi * digits.fw, 0, digits.fw, digits.fh, -digits.fw / 2, -digits.fh / 2, digits.fw, digits.fh);
        g.restore();
      }
    }
    // the press + THE DIGGING STATE's shimmer
    if (st.wait || pressK[i] > 0.01) {
      const w = st.wait ? 0.35 + 0.55 * (0.5 - 0.5 * Math.cos(((now % 1800) / 1800) * Math.PI * 2)) : 0.8 * pressK[i];
      g.globalAlpha = w; g.fillStyle = 'rgba(170, 255, 205, 0.3)'; g.fillRect(0, 0, S, S); g.globalAlpha = 1;
    }
    g.restore();
    // still moving? (the next frame redraws it)
    let live = st.wait || pressK[i] !== want;
    for (const [kind, a] of Object.entries(m)) { if ((now - a.t0 - a.delay) / a.dur < 1) live = true; else delete m[kind]; }
    if (!Object.keys(m).length) anims.delete(i);
    return live;
  }
  function frame(now) {
    raf = 0;
    if (gone || !g || !sp) return;
    const todo = new Set([...dirty, ...anims.keys()]);
    dirty.clear();
    let more = false;
    for (const i of todo) if (drawCell(i, now)) { dirty.add(i); more = true; }
    if (more) kick();
  }
  return {
    el,
    /** the fit (a resize only): the canvas's size, the sprites at the square's size, every square drawn */
    layout(o) {
      c = o.c; gap = o.g; dpr = o.dpr; digits = o.digits || digits;
      const W = Math.round(o.w * dpr), H = Math.round(o.h * dpr);
      if (el.width !== W || el.height !== H) { el.width = W; el.height = H; }
      Object.assign(el.style, { width: `${o.w}px`, height: `${o.h}px` });
      S = Math.floor(c * dpr);
      sp = sprites(S, dpr);
      g = el.getContext('2d');
      // the gaps: the screen's dark (drawn once; a square never draws outside its own box)
      g.clearRect(0, 0, W, H);
      g.fillStyle = '#040806';
      // (each gap from the squares' own rounded edges — a square's clear never bites a gap pixel, no seam ever shows the shimmer)
      for (let col = 1; col < cols; col++) { const x0 = xy(col - 1)[0] + S, x1 = xy(col)[0]; g.fillRect(x0, 0, x1 - x0, H); }
      for (let row = 1; row < rows; row++) { const y0 = xy((row - 1) * cols)[1] + S, y1 = xy(row * cols)[1]; g.fillRect(0, y0, W, y1 - y0); }
      for (let i = 0; i < N; i++) dirty.add(i);
      frame(performance.now());
    },
    setDigits(d) { digits = d; for (let i = 0; i < N; i++) dirty.add(i); kick(); },
    mark(i) { dirty.add(i); kick(); },
    all() { for (let i = 0; i < N; i++) dirty.add(i); kick(); },
    pop: (i, delay = 0) => add(i, 'pop', 320, delay),
    surf: i => add(i, 'surf', 120),
    burst: i => add(i, 'burst', 420),
    bob: i => add(i, 'bob', 300),
    nudge: i => add(i, 'nudge', 320),
    destroy() { gone = true; if (raf) cancelAnimationFrame(raf); el.remove(); },
  };
}
