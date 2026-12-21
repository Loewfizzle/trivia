// COAST CLEAR — THE RADAR: THE GLYPH SHEETS (docs/coastclear.md "THE RADAR" — ZERO LAYOUT + ZERO DECODE IN PLAY). The board's phosphor digits,
// the red LED time + the amber beacon count are never TEXT on screen (a text change = a layout) and never an IMAGE (a repaint = a decode): each
// glyph is drawn ONCE onto an in-memory canvas strip at the fit's size (a resize only — never in play), and a square / a window is its own small
// <canvas> that a move redraws from the strip (drawImage canvas → canvas: no decode, no layout — THE PASSWORD's letters work the same way).
//   sheet({ chars, colors, font, glow, w, h, dpr, dy }) → { cv, fw, fh, chars }   (frame i = chars[i]; fw × fh device px)
//   drawGlyph(canvas, sheet, ch)           one glyph, centred (a blank clears it)
//   drawRow(canvas, sheet, str, { narrow }) a string centred in the canvas (`narrow`: the chars drawn at that share of a frame's width — the colon)

export function sheet({ chars, colors, font, glow = 0, w, h, dpr = 1, dy = 0 }) {
  const fw = Math.max(1, Math.round(w * dpr)), fh = Math.max(1, Math.round(h * dpr));
  const cv = document.createElement('canvas');
  cv.width = fw * chars.length; cv.height = fh;
  const g = cv.getContext('2d');
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = font(fh);
  [...chars].forEach((ch, i) => {
    const col = Array.isArray(colors) ? colors[i] : colors;
    const x = fw * i + fw / 2, y = fh / 2 + dy * fh;
    if (glow) { g.save(); g.shadowColor = col; g.shadowBlur = glow * fh; g.globalAlpha = 0.85; g.fillStyle = col; g.fillText(ch, x, y); g.restore(); }
    g.fillStyle = col; g.fillText(ch, x, y);
  });
  return { cv, fw, fh, chars };
}

// ---- THE LED DIGITS (RADAR POLISH — the owner, Dec 20 late: "real 7-segment digits, drawn, not a font"): each digit position DRAWN from its
// seven bevelled segments, slanted ~6°, the lit ones in the ink + a tight glow, the unlit ones a faint ghost of the same ink (the "88:88" every
// real LED shows through its smoked glass). Drawn ONCE per fit into a strip (frames '0'–'9', ' ' = the ghost alone, ':' = the colon's two
// dots); a tick copies frames canvas → canvas (no text, no decode, no layout). THE GLOW at a third of the resolution (shadowBlur on a small
// canvas, stretched under the segments — soft), the segments themselves at the full device resolution (sharp).
//   segSheet({ ink, ghost, glow, h, dpr }) → { cv, fw, fh, chars, dh }   h = the digit's height in CSS px (dh = in device px)
//   drawSeg(canvas, sheet, str)            the string's frames side by side (segRow — pure), centred in the canvas
export const SEGS = Object.freeze({ 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' });
export const SEG_SLANT = Math.tan(6 * Math.PI / 180);   // the italic lean (the top to the right)
export const SEG = Object.freeze({ w: 0.54, t: 0.13, gap: 0.026, adv: 0.77, colon: 0.32, dot: 0.13 });   // × the digit's height
/** the polygons of one digit's segments (unslanted, digit box 0..w × 0..h) — pure (tests/cc-radar.test.mjs) */
export function segPolys(h) {
  const w = SEG.w * h, t = SEG.t * h, g = SEG.gap * h, ht = t / 2;
  const hz = (y, x0, x1) => [[x0, y], [x0 + ht, y - ht], [x1 - ht, y - ht], [x1, y], [x1 - ht, y + ht], [x0 + ht, y + ht]];
  const vt = (x, y0, y1) => [[x, y0], [x + ht, y0 + ht], [x + ht, y1 - ht], [x, y1], [x - ht, y1 - ht], [x - ht, y0 + ht]];
  const xl = ht, xr = w - ht, yt = ht, ym = h / 2, yb = h - ht;
  return {
    a: hz(yt, xl + g, xr - g), g: hz(ym, xl + g, xr - g), d: hz(yb, xl + g, xr - g),
    f: vt(xl, yt + g, ym - g), b: vt(xr, yt + g, ym - g), e: vt(xl, ym + g, yb - g), c: vt(xr, ym + g, yb - g),
  };
}
// the time red, the beacons left amber; the unlit segments a faint ghost (hardware, never clutter — a touch lower by day); the digit's height ÷ its window's
export const LED_INK = Object.freeze({ time: '#ff3b2f', count: '#ffab2e' });
export const LED_GHOST = Object.freeze({ night: 0.085, day: 0.075 });   // (the unlit segments — hardware, never clutter; a touch lower by day)
export const LED_DH = 0.48;                                             // the digit's height ÷ its window's
// each window's digits centred on its PAINTED GLASS (picture px — the dark glass measured across the window's middle rows): the night time
// window's trace stops at its inner bevel's shadow (x 397) while the glass runs on to 429 — centred on the trace, its digits sat 5 pt left
export const LED_CX = Object.freeze({ night: Object.freeze({ led: 257.5, ctr: 1073 }), day: Object.freeze({ led: 288.5, ctr: 1073 }) });
/** the time's four digit positions + the colon (minutes ≥ 100 show 99:59 — never a fifth digit) — " 1:35", "12:05" */
export const ledTime = t => { const m = /^(\d+):(\d\d)$/.exec(t); if (!m) return ' 0:00'; const mm = Math.min(99, +m[1]), ss = +m[1] > 99 ? '59' : m[2]; return `${String(mm).padStart(2, ' ')}:${ss}`; };
/** the beacons left in two positions — " 7", "13" */
export const ledCount = n => String(Math.max(0, Math.min(99, n | 0))).padStart(2, ' ');
export function segSheet({ ink, ghost = 0.1, glow = 0.55, h, dpr = 1 }) {
  const dh = Math.max(4, h * dpr), pad = Math.ceil(dh * 0.32);
  const dw = SEG.w * dh, lean = SEG_SLANT * dh;
  const fw = Math.ceil(dw + lean + pad * 2), fh = Math.ceil(dh + pad * 2);
  const chars = '0123456789 :';
  const cv = document.createElement('canvas');
  cv.width = fw * chars.length; cv.height = fh;
  const g = cv.getContext('2d');
  const P = segPolys(dh);
  // the slant about the digit's middle: x' = x + (dh/2 − y)·k (the top leans right), the frame's left = pad + lean/2 of room each side
  const ox = pad + lean / 2, oy = pad;
  const path = (c, x0, pts, sc = 1) => { c.beginPath(); pts.forEach(([x, y], j) => { const X = (x0 + ox + x + (dh / 2 - y) * SEG_SLANT) * sc, Y = (oy + y) * sc; if (j) c.lineTo(X, Y); else c.moveTo(X, Y); }); c.closePath(); };
  const lit = ch => (ch === ':' ? [] : ch === ' ' ? [] : [...SEGS[ch]]);
  const dots = () => { const r = SEG.dot * dh / 2, cx = dw / 2; return [dh * 0.32, dh * 0.68].map(y => [[cx - r, y - r], [cx + r, y - r], [cx + r, y + r], [cx - r, y + r]]); };
  // THE GLOW: a third of the resolution, shadowBlur'd, then stretched under the frames (soft by construction)
  const q = 3, gl = document.createElement('canvas');
  gl.width = Math.ceil(cv.width / q); gl.height = Math.ceil(fh / q);
  const gg = gl.getContext('2d');
  gg.fillStyle = ink; gg.shadowColor = ink; gg.shadowBlur = Math.max(1, dh * 0.16 / q);
  [...chars].forEach((ch, i) => {
    const polys = ch === ':' ? dots() : lit(ch).map(k => P[k]);
    for (const pts of polys) { path(gg, fw * i, pts, 1 / q); gg.fill(); }
  });
  [...chars].forEach((ch, i) => {
    const x0 = fw * i;
    if (ch !== ':') {   // THE GHOST — every segment, faint (the colon has none: its dots are always lit)
      g.save(); g.globalAlpha = ghost; g.fillStyle = ink;
      for (const k of 'abcdefg') { path(g, x0, P[k]); g.fill(); }
      g.restore();
    }
  });
  g.save(); g.globalAlpha = glow; g.imageSmoothingEnabled = true; g.drawImage(gl, 0, 0, gl.width, gl.height, 0, 0, gl.width * q, gl.height * q); g.restore();
  [...chars].forEach((ch, i) => {
    const polys = ch === ':' ? dots() : lit(ch).map(k => P[k]);
    g.fillStyle = ink;
    for (const pts of polys) { path(g, fw * i, pts); g.fill(); }
  });
  return { cv, fw, fh, chars, dh };
}
export function drawSeg(canvas, s, str) {
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, canvas.width, canvas.height);
  if (!s) return;
  const { x0s, total } = segRow(s.dh, str);
  const left = (canvas.width - total) / 2, top = Math.round((canvas.height - s.fh) / 2), pad = (s.fw - (SEG.w + SEG_SLANT) * s.dh) / 2;
  [...str].forEach((ch, k) => {
    const i = s.chars.indexOf(ch);
    if (i >= 0) g.drawImage(s.cv, i * s.fw, 0, s.fw, s.fh, Math.round(left + x0s[k] - pad), top, s.fw, s.fh);
  });
}
/** a row's layout (pure): each char's visible box left (a digit's box = its width + its lean; the colon's two dots centred in their own
 *  narrow advance) + the row's total visible width — the row is centred on that, so "88:88" sits in the middle of its window */
export function segRow(dh, str) {
  const dw = SEG.w * dh, box = dw + SEG_SLANT * dh, gapD = (SEG.adv - SEG.w - SEG_SLANT) * dh, colA = SEG.colon * dh;
  const x0s = []; let x = 0;
  [...str].forEach((ch, k) => {
    if (k) x += gapD;
    if (ch === ':') { x0s.push(x + colA / 2 - box / 2); x += colA; } else { x0s.push(x); x += box; }
  });
  return { x0s, total: x };
}

export function drawGlyph(canvas, s, ch) {
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, canvas.width, canvas.height);
  const i = s ? s.chars.indexOf(ch) : -1;
  if (i < 0) return;
  g.drawImage(s.cv, i * s.fw, 0, s.fw, s.fh, (canvas.width - s.fw) / 2, (canvas.height - s.fh) / 2, s.fw, s.fh);
}

export function drawRow(canvas, s, str, { narrow = {} } = {}) {
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, canvas.width, canvas.height);
  if (!s) return;
  const ws = [...str].map(ch => s.fw * (narrow[ch] || 1)), total = ws.reduce((a, b) => a + b, 0);
  let x = (canvas.width - total) / 2;
  [...str].forEach((ch, k) => {
    const i = s.chars.indexOf(ch);
    if (i >= 0) g.drawImage(s.cv, i * s.fw, 0, s.fw, s.fh, Math.round(x - (s.fw - ws[k]) / 2), Math.round((canvas.height - s.fh) / 2), s.fw, s.fh);
    x += ws[k];
  });
}
