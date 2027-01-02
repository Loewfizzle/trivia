// PINBALL — THE DOT DISPLAY (docs/pinball.md "THE SCREEN"): the letters of an old machine: five by seven lit dots, made here (no font file). The score + the goal line over the table, the big words on the floor, the cards' headlines.
const ROWS = {
  A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110', C: '01110 10001 10000 10000 10000 10001 01110', D: '11110 10001 10001 10001 10001 10001 11110', E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000',
  G: '01110 10001 10000 10111 10001 10001 01110', H: '10001 10001 10001 11111 10001 10001 10001', I: '01110 00100 00100 00100 00100 00100 01110', J: '00111 00010 00010 00010 00010 10010 01100', K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111',
  M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 11001 11001 10101 10011 10011 10001', O: '01110 10001 10001 10001 10001 10001 01110', P: '11110 10001 10001 11110 10000 10000 10000', Q: '01110 10001 10001 10001 10101 10010 01101', R: '11110 10001 10001 11110 10100 10010 10001',
  S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100', U: '10001 10001 10001 10001 10001 10001 01110', V: '10001 10001 10001 10001 10001 01010 00100', W: '10001 10001 10001 10101 10101 11011 10001', X: '10001 10001 01010 00100 01010 10001 10001', Y: '10001 10001 01010 00100 00100 00100 00100', Z: '11111 00001 00010 00100 01000 10000 11111',
  0: '01110 10001 10001 10001 10001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110', 2: '01110 10001 00001 00110 01000 10000 11111', 3: '11110 00001 00001 01110 00001 00001 11110', 4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110', 6: '00110 01000 10000 11110 10001 10001 01110', 7: '11111 00001 00010 00100 01000 01000 01000', 8: '01110 10001 10001 01110 10001 10001 01110', 9: '01110 10001 10001 01111 00001 00010 01100',
  ',': '00 00 00 00 11 01 10', '.': '00 00 00 00 00 11 11', ':': '00 11 11 00 11 11 00', '+': '00000 00100 00100 11111 00100 00100 00000', '-': '00000 00000 00000 11111 00000 00000 00000', '’': '11 01 10 00 00 00 00', "'": '11 01 10 00 00 00 00', '!': '1 1 1 1 1 0 1', '/': '00001 00010 00010 00100 01000 01000 10000', ' ': '000 000 000 000 000 000 000',
};
const GLYPH = Object.fromEntries(Object.entries(ROWS).map(([k, v]) => [k, v.split(' ')])), of = c => GLYPH[c] || GLYPH[c.toUpperCase()] || GLYPH[' '];
/** how many columns a line takes, one free column between two letters */
const one = text => [...text].reduce((n, c) => n + of(c)[0].length + 1, -1);
/** THE BIG LETTERS: the same ones with twice as many dots, three thick â†’ the places of their dots in half steps */
export const wide = text => [...text].reduce((n, c) => n + of(c)[0].length * 2 + 4, -3);
export function eachBig(text, f) { let x = 0; for (const c of text) { const g = of(c), w = g[0].length, on = (i, j) => i >= 0 && j >= 0 && i < w && j < 7 && g[j][i] === '1'; for (let r = 0; r < 15; r++) for (let i = 0; i <= w * 2; i++) { const a = i >> 1, b = r >> 1, u = i & 1 ? a : a - 1, v = r & 1 ? b : b - 1; if (on(a, b) || on(u, b) || on(a, v) || on(u, v)) f(x + i, r); } x += w * 2 + 4; } }
/** every lit dot of a line: f(column, row) */
export function eachDot(text, f) { let x = 0; for (const c of text) { const g = of(c); for (let r = 0; r < 7; r++) for (let i = 0; i < g[r].length; i++) if (g[r][i] === '1') f(x + i, r); x += g[0].length + 1; } }
/** a line into a canvas: its left upper corner, the distance between two dots, how big a dot is of that (1 = they touch) */
export function paintDots(ctx, text, x, y, step, { size = 0.94, color = '#eafcff', big = false } = {}) { ctx.fillStyle = color; const d = step * size, o = (step - d) / 2, r = d * 0.34; ctx.beginPath(); (big ? eachBig : eachDot)(text, (i, j) => { const u = x + i * step + o, v = y + j * step + o; if (ctx.roundRect) ctx.roundRect(u, v, d, d, r); else ctx.rect(u, v, d, d); }); ctx.fill(); }

/** ONE LINE OF THE DISPLAY as an element: `step` = points between two dots. It is drawn again only when its words change; `full` = the dark dots behind, over its whole width */
export function dotLine(cls, step, { color = '#eafcff', full = 0, align = 'left', big = false } = {}) {
  const columns = big ? wide : t => one(t), rows = big ? 15 : 7;
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.className = `pn-dots ${cls}`; c.setAttribute('aria-hidden', 'true'); let text = null, w = 0, tone = color;
  const draw = () => { const k = Math.min(3, window.devicePixelRatio || 1), cols = Math.max(full ? Math.floor(full / step) : 0, columns(text || ' ')), pw = Math.ceil(cols * step * k), ph = Math.ceil(rows * step * k); if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; c.style.width = `${pw / k}px`; c.style.height = `${ph / k}px`; } else x.clearRect(0, 0, pw, ph); const s = step * k;
    if (full) { x.fillStyle = 'rgba(70, 150, 170, 0.13)'; x.beginPath(); for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) x.rect(i * s + s * 0.16, j * s + s * 0.16, s * 0.68, s * 0.68); x.fill(); }
    if (text) { const at = align === 'left' ? 0 : align === 'right' ? cols - columns(text) : Math.floor((cols - columns(text)) / 2); paintDots(x, text, at * s, 0, s, { color: tone, big }); } w = pw; };
  return { el: c, set(t, hue = color) { if (t === text && hue === tone) return; text = t; tone = hue; draw(); }, get width() { return w; } };
}
