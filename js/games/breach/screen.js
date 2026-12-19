// BREACH — THE SCREEN (P2 PLAYABLE, P3 THE ENDINGS — docs/breach.md "THE SCREEN"): the tube's text drawn LIVE on a canvas over the empty
// plate (assets/breach/empty.webp): P1's mint green in the 5 × 7 dot font, a phosphor glow, scanlines. It is redrawn ONLY when what it
// says changes (a tap, a layer, a typed letter, the warning's stutter, the countdown's second) — never every frame; the flicker is the
// canvas's OPACITY (css).
//   "BREACHING" / "LAYER 07" · the bar = THIS round's taps only (never a total — the code's length is never shown) · one status line,
//   TYPED between rounds (the LINE phase), still while the code plays and you tap.
//   THE BOOT    a run's start: the tube comes on (a line opens into the glass, a flash of static) before LAYER 01's line types.
//   THE LOSS    big red ACCESS DENIED (torn for a moment) -> LOCKED OUT -> the result (LAYER NN · NN POINTS — never the taps: taps + points
//               together give the code's length away) -> NEXT BREACH + the live countdown. THE LOCKED SCREEN = its last stage, from a
//               SAVED result; a tap on a dead key flickers LOCKED on the glass.
//   THE WIN     ACCESS GRANTED (green) here; the file itself is win.js's (full screen). THE LOCKED WIN = the file kept ON THE GLASS: the
//               picture, the coordinates, FILE n / 6, 100 POINTS + the countdown.
import { glyph, noise, ADVANCE, GLYPH_H } from './font.js';
import { wrap, fitWidth } from './status.js';

/** where the text may be drawn: inside the tube's glass, in the master's pixels (the glass runs ~x 632–1470, y 538–1166) */
export const SCREEN = Object.freeze({ x: 656, y: 562, w: 790, h: 586 });
const GREEN = { core: '#c4ffd9', glow: 'rgba(46, 255, 128, 0.95)', dim: '#7fe8a8' };
const RED = { core: '#ff4a38', glow: 'rgba(255, 16, 8, 0.95)', dim: '#ff8a78' };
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
  /** draw the model (skipped when nothing changed). model: { kind: idle | boot | run | end | granted | file, … } (the photo of a
   *  'file' model is passed beside it — `photo` — and named by `m.pid`, so the change check stays a string) */
  function draw(m, photo) {
    const key = JSON.stringify(m);
    if (key === last || !W) return false;
    last = key;
    b.clearRect(0, 0, W, H);
    const x0 = W * 0.07, cw = W * 0.86, p1 = cw / widthOf(9, 1), p2 = cw / widthOf(STATUS_W, 1);
    const tone = m.kind === 'end' ? RED : m.kind === 'run' && m.stutter >= 0 ? AMBER : GREEN;
    b.fillStyle = tone.core;
    const big = (s, row, p = p1) => text(s, x0, H * 0.075 + row * (GLYPH_H + 2.4) * p1, p);
    let glow = p1 * 1.6;
    if (m.kind === 'idle') {
      big('SYSTEM', 0); big('LOCKED', 1);
      bar(0, 1, x0, cw, false);
      status('> TOUCH TO BEGIN' + (m.cursor ? '_' : ' '), [], 0, -1);
    } else if (m.kind === 'boot') {
      // THE BOOT: a bright line across the middle opening into the glass, then a breath of static (six steps over bootMs)
      const s = m.step, h = [0.012, 0.04, 0.2, 0.55, 0.9, 1][Math.min(5, s)];
      b.globalAlpha = s < 4 ? 0.9 : 0.35;
      b.fillRect(W * 0.04, H * (0.5 - h / 2), W * 0.92, Math.max(2, H * h));
      if (s >= 3) { b.globalAlpha = 1; b.fillStyle = '#000'; b.fillRect(W * 0.04, H * (0.5 - h / 2) + 2, W * 0.92, Math.max(0, H * h - 4)); b.fillStyle = tone.core; for (let i = 0; i < 260; i++) { const n = (i * 2654435761 + s * 97) >>> 0; b.fillRect((n % 997) / 997 * W * 0.9 + W * 0.05, ((n >>> 10) % 991) / 991 * H * h + H * (0.5 - h / 2), p1 * 0.6, p1 * 0.6); } }
      b.globalAlpha = 1;
      glow = p1 * 2.4;
    } else if (m.kind === 'run') {
      big('BREACHING', 0); big(`LAYER ${String(m.layer).padStart(2, '0')}`, 1);
      if (m.play || m.typing) b.fillStyle = DIM;
      bar(m.full ? m.n : m.idx, m.n, x0, cw, m.full);
      b.fillStyle = tone.core;
      status('> ' + m.text + (m.cursor ? '_' : ' '), m.stuck.map(i => i + 2), m.glitch, m.stutter, m.tick, '> ' + (m.whole || m.text) + '_');
    } else if (m.kind === 'granted') {
      big('ACCESS', 0); big('GRANTED', 1);
      bar(1, 1, x0, cw, true);
      glow = p1 * 2;
    } else if (m.kind === 'end') {
      if (m.flick) {                                  // a tap on a DEAD key: LOCKED flickers over the glass
        const p = cw / widthOf(6, 1); text('LOCKED', x0, H * 0.36, p);
      } else {
        const tear = m.tear ? i => (i % 2 ? noise(i * 13 + m.tear) : null) : null;
        text('ACCESS', x0 + (m.tear ? p1 * 1.3 : 0), H * 0.075, p1, tear); text('DENIED', x0 - (m.tear ? p1 * 0.9 : 0), H * 0.075 + (GLYPH_H + 2.4) * p1, p1, tear);
        if (m.stage >= 2) { const p = cw / widthOf(10, 1) * 0.78; text('LOCKED OUT', x0, H * 0.505, p); }
        b.fillStyle = tone.dim;
        if (m.stage >= 3) { const s = `LAYER ${String(m.layer).padStart(2, '0')} · ${m.points} POINTS`; text(s, x0, H * 0.665, Math.min(p2 * 1.1, cw / widthOf(s.length, 1))); }
        if (m.stage >= 4 && m.count) { b.fillStyle = tone.dim; text('NEXT BREACH', x0, H * 0.79, p2 * 0.86); b.fillStyle = tone.core; text(m.count, x0 + widthOf(12, p2 * 0.86), H * 0.79, p2 * 0.86); }
      }
    } else if (m.kind === 'file') {
      // THE LOCKED WIN: the file kept on the glass — the picture left, the coordinates + FILE n / 6 + 100 POINTS + the countdown right
      if (m.flick) { const p = cw / widthOf(6, 1); text('LOCKED', x0, H * 0.36, p); }
      else {
        const side = H * 0.66, px = W * 0.045, py = H * 0.17, tx = px + side + W * 0.04, tw = W - tx - W * 0.025;
        if (photo) { b.drawImage(photo, px, py, side, side); b.fillStyle = 'rgba(0, 0, 0, 0)'; }
        const pc = tw / widthOf(11, 1);
        b.fillStyle = tone.core;
        corners(px - 3, py - 3, side + 6, side + 6, Math.max(2, pc * 0.6));
        text(m.coords[0], tx, py - pc * 4, pc); text(m.coords[1], tx, py + pc * 5, pc);
        b.fillStyle = tone.dim; text(`FILE ${m.n} / ${m.of}`, tx, py + pc * 17, pc * 0.9);
        b.fillStyle = tone.core; text('100 POINTS', tx, py + pc * 27, pc * 0.9);
        if (m.count) { b.fillStyle = tone.dim; text('NEXT BREACH', tx, py + pc * 37, Math.min(pc * 0.9, tw / widthOf(11, 1))); b.fillStyle = tone.core; text(m.count, tx, py + pc * 46, Math.min(pc * 0.9, tw / widthOf(m.count.length, 1))); }
        if (m.copied) { b.fillStyle = tone.core; text('COPIED', tx, py + pc * 56, pc * 0.9); }
      }
      glow = p1 * 1.1;
    }
    // the phosphor: the dots drawn once with a glow round them, once more on top crisp; then the scanlines across what is lit
    ctx.clearRect(0, 0, W, H);
    ctx.save(); ctx.shadowColor = tone.glow; ctx.shadowBlur = glow; ctx.globalAlpha = 0.9; ctx.drawImage(buf, 0, 0); ctx.restore();
    ctx.drawImage(buf, 0, 0);
    ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = 'rgba(0, 12, 4, 0.30)';
    const step = Math.max(3, Math.round(H / 150));
    for (let y = 0; y < H; y += step) ctx.fillRect(0, y, W, Math.max(1, Math.round(step * 0.42)));
    ctx.restore();
    return true;

    function corners(x, y, w, h, t) {
      const l = Math.min(w, h) * 0.14;
      for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) {
        b.fillRect(sx > 0 ? cx : cx - l, sy > 0 ? cy : cy - t, l, t); b.fillRect(sx > 0 ? cx : cx - t, sy > 0 ? cy : cy - l, t, l);
      }
    }
    function bar(fill, n, x, w, full) {
      const y = H * 0.515, h = H * 0.125, t = Math.max(2, p1 * 0.62), pad = t * 1.9;
      b.fillRect(x, y, w, t); b.fillRect(x, y + h - t, w, t); b.fillRect(x, y, t, h); b.fillRect(x + w - t, y, t, h);
      if (!fill) return;
      const inner = w - 2 * pad, gap = Math.max(1, inner * 0.012), cell = (inner - gap * (n - 1)) / n;
      for (let i = 0; i < fill; i++) b.fillRect(x + pad + i * (cell + gap), y + pad, cell, h - 2 * pad);
      if (full) b.fillRect(x + pad, y + pad, inner, h - 2 * pad);
    }
    /** the status line; while it TYPES its font is the one the WHOLE line takes (`whole`), so the letters never change size */
    function status(line, stuck, glitch, stutter, tick = 0, whole = line) {
      let s = line;
      const width = fitWidth(whole, STATUS_W, STATUS_W + 6), p = cw / widthOf(width, 1);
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
