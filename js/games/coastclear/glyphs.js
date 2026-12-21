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
