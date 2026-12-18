// BREACH — THE SCREEN (P2 PLAYABLE — docs/breach.md "THE SCREEN"): the tube's text drawn LIVE on a canvas over the empty plate
// (assets/breach/empty.webp): P1's mint green in the 5 × 7 dot font, a phosphor glow, scanlines. It is redrawn ONLY when what it says
// changes (a tap, a layer, a line, the warning's stutter) — never every frame; the flicker is the canvas's OPACITY (css).
//   "BREACHING" / "LAYER 07" · the bar = THIS round's taps only (never a total — the code's length is never shown) · one status line.
//   The endings (placeholders: P3 makes the real ones): big red ACCESS DENIED + LOCKED OUT, or ACCESS GRANTED; under it the taps + points.
import { glyph, noise, ADVANCE, GLYPH_H } from './font.js';
import { wrap, fitWidth } from './status.js';

/** where the text may be drawn: inside the tube's glass, in the master's pixels (the glass runs ~x 632–1470, y 538–1166) */
export const SCREEN = Object.freeze({ x: 656, y: 562, w: 790, h: 586 });
const GREEN = { core: '#c4ffd9', glow: 'rgba(46, 255, 128, 0.95)', dim: '#7fe8a8' };
const RED = { core: '#ff6f5a', glow: 'rgba(255, 24, 12, 0.95)', dim: '#ff8a78' };
const AMBER = { core: '#ffd27a', glow: 'rgba(255, 150, 20, 0.95)', dim: '#e8b860' };   // THE TAP CLOCK's warning (the reviewer: green flicker alone did not read as a timer)
const DIM = 'rgba(196, 255, 217, 0.30)';            // the bar's frame while the code PLAYS: it lights up the moment it is YOUR TURN
export const STATUS_W = 20;                    // the status line's letters a row (a long line takes two rows)

export function createScreen(canvas) {
  const ctx = canvas.getContext('2d'), buf = document.createElement('canvas'), b = buf.getContext('2d');
  let W = 0, H = 0, last = '';
  function size(cssW, cssH, dpr) {
    const k = Math.min(dpr || 1, 2);                   // (2x is sharp for chunky dot letters; the glow's cost grows with the area)
    W = Math.max(2, Math.round(cssW * k)); H = Math.max(2, Math.round(cssH * k));
    canvas.width = W; canvas.height = H; buf.width = W; buf.height = H; last = '';
  }
  /** one line of dot letters; `alt(i)` may give a CORRUPTED letter's dots instead */
  function text(str, x, y, p, alt) {
    const d = p * 0.84;
    for (let i = 0; i < str.length; i++) {
      const g = (alt && alt(i)) || glyph(str[i]), cx = x + i * ADVANCE * p;
      for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) if (g[r * 5 + c]) b.fillRect(cx + c * p, y + r * p, d, d);
    }
  }
  const widthOf = (n, p) => (n * ADVANCE - 1) * p;
  /** draw the model (skipped when nothing changed). model: { kind: idle | run | end, layer, n, idx, full, line, glitch, tick, stutter,
   *  cursor, end, taps, points, again } */
  function draw(m) {
    const key = JSON.stringify(m);
    if (key === last || !W) return false;
    last = key;
    b.clearRect(0, 0, W, H);
    const x0 = W * 0.07, cw = W * 0.86, p1 = cw / widthOf(9, 1), p2 = cw / widthOf(STATUS_W, 1);
    const tone = m.kind === 'end' && m.end !== 'granted' ? RED : m.kind === 'run' && m.stutter >= 0 ? AMBER : GREEN;
    b.fillStyle = tone.core;
    const big = (s, row) => text(s, x0, H * 0.075 + row * (GLYPH_H + 2.4) * p1, p1);
    if (m.kind === 'idle') {
      big('SYSTEM', 0); big('LOCKED', 1);
      bar(0, 1, x0, cw, false);
      status('> TOUCH TO BEGIN' + (m.cursor ? '_' : ' '), [], 0, -1);
    } else if (m.kind === 'run') {
      big('BREACHING', 0); big(`LAYER ${String(m.layer).padStart(2, '0')}`, 1);
      if (m.play) b.fillStyle = DIM;
      bar(m.full ? m.n : m.idx, m.n, x0, cw, m.full);
      b.fillStyle = tone.core;
      status('> ' + m.line.text + (m.cursor ? '_' : ' '), m.line.stuck.map(i => i + 2), m.glitch, m.stutter, m.tick);
    } else {
      if (m.end === 'granted') { big('ACCESS', 0); big('GRANTED', 1); }
      else { big('ACCESS', 0); big('DENIED', 1); const p = cw / widthOf(10, 1) * 0.78; text('LOCKED OUT', x0, H * 0.505, p); }
      b.fillStyle = tone.dim;
      const tail = `${m.taps} TAPS · ${m.points} POINTS`;
      text(tail, x0, H * 0.70, Math.min(p2 * 1.1, cw / widthOf(tail.length, 1)));
      if (m.again) { b.fillStyle = GREEN.dim; text('TOUCH FOR A NEW CODE' + (m.cursor ? '_' : ''), x0, H * 0.84, p2 * 0.9); }
    }
    // the phosphor: the dots drawn once with a glow round them, once more on top crisp; then the scanlines across what is lit
    ctx.clearRect(0, 0, W, H);
    ctx.save(); ctx.shadowColor = tone.glow; ctx.shadowBlur = p1 * 1.6; ctx.globalAlpha = 0.9; ctx.drawImage(buf, 0, 0); ctx.restore();
    ctx.drawImage(buf, 0, 0);
    ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = 'rgba(0, 12, 4, 0.30)';
    const step = Math.max(3, Math.round(H / 150));
    for (let y = 0; y < H; y += step) ctx.fillRect(0, y, W, Math.max(1, Math.round(step * 0.42)));
    ctx.restore();
    return true;

    function bar(fill, n, x, w, full) {
      const y = H * 0.515, h = H * 0.125, t = Math.max(2, p1 * 0.62), pad = t * 1.9;
      b.fillRect(x, y, w, t); b.fillRect(x, y + h - t, w, t); b.fillRect(x, y, t, h); b.fillRect(x + w - t, y, t, h);
      if (!fill) return;
      const inner = w - 2 * pad, gap = Math.max(1, inner * 0.012), cell = (inner - gap * (n - 1)) / n;
      for (let i = 0; i < fill; i++) b.fillRect(x + pad + i * (cell + gap), y + pad, cell, h - 2 * pad);
      if (full) b.fillRect(x + pad, y + pad, inner, h - 2 * pad);
    }
    function status(line, stuck, glitch, stutter, tick = 0) {
      let s = line;
      const width = fitWidth(line, STATUS_W, STATUS_W + 6), p = cw / widthOf(width, 1);
      if (stutter >= 0) {                                     // THE WARNING: the line stutters (a letter run repeats, it jumps)
        const at = 2 + (stutter * 7) % Math.max(1, s.length - 3);
        s = (s.slice(0, at) + s.slice(at - 2)).slice(0, line.length + 2);
      }
      const rows = wrap(s, width).slice(0, 2), y = H * 0.73, jx = stutter >= 0 ? ((stutter % 3) - 1) * p * 1.2 : 0;
      let off = 0;
      rows.forEach((r, ri) => {
        const base = off; off += r.length + 1;
        text(r.slice(0, width), x0 + jx, y + ri * (GLYPH_H + 2.2) * p, p, i => {
          const at = base + i;
          if (stuck.includes(at)) return noise(at * 31 + (tick % 2));
          if (glitch && r[i] !== ' ' && ((at * 7 + tick * 13) % 9) < glitch * 3) return noise(at + tick * 5);
          return null;
        });
      });
    }
  }
  return { size, draw };
}
