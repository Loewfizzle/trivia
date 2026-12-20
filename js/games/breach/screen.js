// BREACH — THE SCREEN (P2 PLAYABLE, P3 THE ENDINGS — docs/breach.md "THE SCREEN"): the tube's text drawn LIVE on a canvas over the empty
// plate (assets/breach/empty.webp): P1's mint green in the 5 × 7 dot font, a phosphor glow, scanlines. It is redrawn ONLY when what it
// says changes (a tap, a layer, a typed letter, the warning's stutter, the countdown's second) — never every frame; the flicker is the
// canvas's OPACITY (css).
//   "BREACHING" / "LAYER 07" · the bar = THIS round's taps only (never a total — the code's length is never shown) · one status line,
//   TYPED between rounds (the LINE phase), still while the code plays and you tap.
//   THE BOOT    a run's start: the tube comes on (a line opens into the glass, a flash of static) before LAYER 01's line types.
//   THE LOSS    (P3b — the owner: one idea a screen) TWO STAGES: (1) red ACCESS DENIED FILLS the glass and FLASHES (on / off, torn as it
//               comes on); (2) THE LOCKED SCREEN, three tiers only — LOCKED OUT · the result (LAYER NN · NN POINTS — never the taps: taps +
//               points together give the code's length away) · THE COUNTDOWN, the biggest thing on the glass, under a tiny NEXT BREACH.
//               The locked screen is drawn from a SAVED result; a tap on a dead key flickers LOCKED on the glass.
//   THE WIN     ACCESS GRANTED (green) here; the file itself is win.js's (full screen). THE LOCKED WIN = the file kept ON THE GLASS: the
//               picture across most of the glass (cut to the tube's own shape), ONE line under it (the coordinates; FILE n / 6 in the
//               picture's corner), the countdown as big as the loss's — where the line can not be read (`COORD_MIN`), the countdown wins
//               and the line is left out (the coordinates stay one tap away, full screen).
//   THE PLAYTEST (P3c — /breach-test, the owner's friends): after ACCESS DENIED, the RESULT on the glass for a SCREENSHOT — LAYER NN +
//               NN POINTS as big as they read, a small PLAYTEST mark (a screenshot is never mistaken for the real daily) — or, a full
//               crack, ACCESS GRANTED · 100 POINTS · A FILE WOULD UNLOCK HERE (never a file). The page lays PLAY AGAIN in the band left
//               free under it (`TEST_BUTTON`). No countdown, nothing saved.
import { glyph, noise, ADVANCE, GLYPH_H } from './font.js';
import { wrap, fitWidth } from './status.js';

/** where the text may be drawn: inside the tube's glass, in the master's pixels (the glass runs ~x 632–1470, y 538–1166) */
export const SCREEN = Object.freeze({ x: 656, y: 562, w: 790, h: 586 });
const GREEN = { core: '#c4ffd9', glow: 'rgba(46, 255, 128, 0.95)', dim: '#7fe8a8' };
const RED = { core: '#ff4a38', glow: 'rgba(255, 16, 8, 0.95)', dim: '#ff8a78' };
const AMBER = { core: '#ffd27a', glow: 'rgba(255, 150, 20, 0.95)', dim: '#e8b860' };   // THE TAP CLOCK's warning (the reviewer: green flicker alone did not read as a timer)
const DIM = 'rgba(196, 255, 217, 0.30)';            // the bar's frame while the code PLAYS: it lights up the moment it is YOUR TURN
export const STATUS_W = 20;                    // the status line's letters a row (a long line takes two rows)
const widthOf = (n, p) => (n * ADVANCE - 1) * p;
/** the smallest dot (css px) one line of coordinates may have on the glass and still be READ on a phone — the status line's own size at
 *  390 pt; smaller, the countdown wins and the line is left out */
export const COORD_MIN = 1.6;
/** THE COUNTDOWN's place (the loss AND the locked win): eight characters across the glass — the biggest thing on it — a tiny label over it */
export function countLayout(W, H, n = 8) {
  const p = W * 0.88 / widthOf(Math.max(8, n), 1), pt = p * 0.32, y = H * 0.94 - GLYPH_H * p;
  return { p, y, pt, yt: y - H * 0.028 - GLYPH_H * pt };
}
/** THE LOCKED WIN's layout on a W × H glass (`dot` = css px one unit of W is — it decides whether the coordinates can be read): the
 *  picture's box, the coordinates' line (null = left out: the countdown wins), the countdown. PURE: the screen draws with it, the page
 *  lays the copy area over the line with it */
export function fileLayout(W, H, dot, coordsLen, hasCount) {
  const C = hasCount ? countLayout(W, H) : null, foot = C ? C.yt - H * 0.052 : H * 0.90;
  const px = Math.min(W * 0.96 / widthOf(coordsLen, 1), W * 0.88 / widthOf(8, 1) * 0.42), show = px * dot >= COORD_MIN;
  const line = show ? { p: px, x: (W - widthOf(coordsLen, px)) / 2, y: foot - GLYPH_H * px, w: widthOf(coordsLen, px), h: GLYPH_H * px } : null;
  const top = H * 0.022, bottom = (line ? line.y - H * 0.026 : foot);
  return { photo: { x: W * 0.025, y: top, w: W * 0.95, h: bottom - top }, line, count: C };
}
/** THE PLAYTEST's PLAY AGAIN: the band of the glass it lies in (fractions of the glass's height) — the result is laid out above it */
export const TEST_BUTTON = Object.freeze({ y: 0.72, h: 0.2 });
/** THE PLAYTEST RESULT's layout on a W × H glass (PURE — the checks read it): the PLAYTEST mark (top left, small) + the rows, each as big
 *  as it may be — the whole block fitted between the mark and PLAY AGAIN's band */
export function testLayout(W, H, m) {
  const won = m.end === 'granted', pad2 = n => String(n).padStart(2, '0');
  const rows = won
    ? [{ text: 'ACCESS GRANTED', share: 0.84 }, { text: `${m.points} POINTS`, share: 0.86 }, { text: 'A FILE WOULD', share: 0.6, dim: true }, { text: 'UNLOCK HERE', share: 0.6 * 11 / 12, dim: true }]
    : [{ text: `LAYER ${pad2(m.layer)}`, share: 0.86 }, { text: `${m.points} POINTS`, share: 0.86 }];
  if (!won) { const n = Math.max(...rows.map(r => r.text.length)); for (const r of rows) r.share = 0.86 * r.text.length / n; }      // (the loss's two rows at ONE size)
  const mark = { text: 'PLAYTEST', p: W * 0.34 / widthOf(8, 1), x: W * 0.075, y: H * 0.075 };      // (8 px letters even on a 375 x 548 Safari glass)
  for (const r of rows) r.p = W * r.share / widthOf(r.text.length, 1);
  const top = mark.y + GLYPH_H * mark.p + H * 0.05, bottom = H * TEST_BUTTON.y - H * 0.04;
  const gapOf = (a, b) => (b.dim === a.dim ? 0.45 : 0.8) * GLYPH_H * Math.min(a.p, b.p);
  let total = rows.reduce((n, r, i) => n + GLYPH_H * r.p + (i ? gapOf(rows[i - 1], r) : 0), 0);
  const fit = Math.min(1, (bottom - top) / total);
  if (fit < 1) { for (const r of rows) r.p *= fit; total *= fit; }
  let y = top + (bottom - top - total) / 2;
  rows.forEach((r, i) => { if (i) y += gapOf(rows[i - 1], r); r.y = y; r.x = (W - widthOf(r.text.length, r.p)) / 2; y += GLYPH_H * r.p; });
  return { mark, rows, button: { y: H * TEST_BUTTON.y, h: H * TEST_BUTTON.h } };
}
/** the tube's glass as a path (the picture is cut to it: the glass's corners are round) — a superellipse, the rig's own (br_scene.py#sup) */
function glassPath(c, W, H) {
  const a = W * 0.522, b = H * 0.528, n = 5;
  c.beginPath();
  for (let i = 0; i <= 72; i++) { const t = i / 72 * Math.PI * 2, ct = Math.cos(t), st = Math.sin(t); c.lineTo(W / 2 + a * Math.sign(ct) * Math.abs(ct) ** (2 / n), H / 2 + b * Math.sign(st) * Math.abs(st) ** (2 / n)); }
  c.closePath();
}

export function createScreen(canvas) {
  const ctx = canvas.getContext('2d'), buf = document.createElement('canvas'), b = buf.getContext('2d');
  // THE GLOW AT HALF SIZE (P3b — the PERF check's A / B at the deepest stage: a blur costs its AREA, and the full-size one was the
  // frames dropped between rounds on a slow phone — each typed or glitched letter redraws the glass): the dots are blurred on a canvas
  // half as wide + half as tall, laid back under the crisp dots at full size
  const half = document.createElement('canvas'), hx = half.getContext('2d');
  let W = 0, H = 0, K = 1, last = '';
  function size(cssW, cssH, dpr) {
    const k = Math.min(dpr || 1, 2);                   // (2x is sharp for chunky dot letters; the glow's cost grows with the area)
    W = Math.max(2, Math.round(cssW * k)); H = Math.max(2, Math.round(cssH * k)); K = k;
    canvas.width = W; canvas.height = H; buf.width = W; buf.height = H; half.width = Math.ceil(W / 2); half.height = Math.ceil(H / 2); last = '';
  }
  /** one line of dot letters; `alt(i)` may give a CORRUPTED letter's dots instead */
  function text(str, x, y, p, alt) {
    const d = p * 0.84;
    for (let i = 0; i < str.length; i++) {
      const g = (alt && alt(i)) || glyph(str[i]), cx = x + i * ADVANCE * p;
      for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) if (g[r * 5 + c]) b.fillRect(cx + c * p, y + r * p, d, d);
    }
  }
  const mid = (str, y, p, alt) => text(str, (W - widthOf(str.length, p)) / 2, y, p, alt);
  /** draw the model (skipped when nothing changed). model: { kind: idle | boot | run | end | granted | file, … } (the photo of a
   *  'file' model is passed beside it — `photo` — and named by `m.pid`, so the change check stays a string) */
  function draw(m, photo) {
    const key = JSON.stringify(m);
    if (key === last || !W) return false;
    last = key;
    b.clearRect(0, 0, W, H);
    const x0 = W * 0.07, cw = W * 0.86, p1 = cw / widthOf(9, 1), p2 = cw / widthOf(STATUS_W, 1);
    const tone = m.kind === 'end' || (m.kind === 'test' && m.end !== 'granted') ? RED : (m.kind === 'run' && m.stutter >= 0) || m.kind === 'signal' ? AMBER : GREEN;
    b.fillStyle = tone.core;
    const big = (s, row, p = p1) => text(s, x0, H * 0.075 + row * (GLYPH_H + 2.4) * p1, p);
    let glow = p1 * 1.6;
    if (m.kind === 'idle') {
      big('SYSTEM', 0); big('LOCKED', 1);
      bar(0, 1, x0, cw, false);
      status(`> ${m.note || 'TOUCH TO BEGIN'}` + (m.cursor ? '_' : ' '), [], 0, -1);   // (P4b — the daily's GO: CONNECTING · NO SIGNAL. TOUCH AGAIN)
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
      } else if (m.stage === 1) {
        // STAGE 1 — ACCESS DENIED FILLS THE GLASS (two rows, as big as they fit) and FLASHES: `on` false = the glass dark between two flashes
        if (m.on) {
          const p = W * 0.90 / widthOf(6, 1), gap = 2.6 * p, y = (H - (2 * GLYPH_H * p + gap)) / 2;
          const tear = m.tear ? i => (i % 2 ? noise(i * 13 + m.tear) : null) : null, dx = m.tear ? p * 0.9 : 0;
          text('ACCESS', (W - widthOf(6, p)) / 2 + dx, y, p, tear); text('DENIED', (W - widthOf(6, p)) / 2 - dx * 0.7, y + GLYPH_H * p + gap, p, tear);
        }
        glow = p1 * 2.2;
      } else {
        // STAGE 2 — THE LOCKED SCREEN, three tiers only: LOCKED OUT (medium) · LAYER NN · NN POINTS (smaller) · THE COUNTDOWN (the
        // biggest thing on the glass) under a tiny NEXT BREACH. No countdown (the day is over) = the two lines alone, in the middle
        const C = m.count ? countLayout(W, H, m.count.length) : null, pl = W * 0.80 / widthOf(10, 1);
        const res = `LAYER ${String(m.layer).padStart(2, '0')} · ${m.points} POINTS`, pr = Math.min(W * 0.88 / widthOf(res.length, 1), pl * 0.62);
        const block = GLYPH_H * pl + H * 0.06 + GLYPH_H * pr, room = (C ? C.yt - H * 0.06 : H * 0.94) - H * 0.07, y = H * 0.07 + Math.max(0, (room - block) / 2);
        mid('LOCKED OUT', y, pl);
        b.fillStyle = tone.dim; mid(res, y + GLYPH_H * pl + H * 0.06, pr);
        if (C) { mid('NEXT BREACH', C.yt, C.pt); b.fillStyle = tone.core; mid(m.count, C.y, C.p); }
      }
    } else if (m.kind === 'won') {
      // P4b — THE DAILY's LOCKED WIN WITHOUT ITS FILE (no key on the server yet, or the run is HELD for review): the loss's three tiers in
      // green — ACCESS GRANTED · 100 POINTS · a calm note (FILE UNAVAILABLE / FILE UNDER REVIEW) · the countdown. Never an error screen.
      if (m.flick) { const p = cw / widthOf(6, 1); text('LOCKED', x0, H * 0.36, p); }
      else {
        const C = m.count ? countLayout(W, H, m.count.length) : null, pl = W * 0.84 / widthOf(14, 1);
        const res = `${m.points} POINTS`, pr = Math.min(W * 0.88 / widthOf(res.length, 1), pl * 0.9), pn = Math.min(W * 0.86 / widthOf(m.note.length, 1), pr * 0.62);
        const block = GLYPH_H * pl + H * 0.05 + GLYPH_H * pr + H * 0.05 + GLYPH_H * pn, room = (C ? C.yt - H * 0.06 : H * 0.94) - H * 0.07, y = H * 0.07 + Math.max(0, (room - block) / 2);
        mid('ACCESS GRANTED', y, pl);
        mid(res, y + GLYPH_H * pl + H * 0.05, pr);
        b.fillStyle = tone.dim; mid(m.note, y + GLYPH_H * pl + H * 0.10 + GLYPH_H * pr, pn);
        if (C) { mid('NEXT BREACH', C.yt, C.pt); b.fillStyle = tone.core; mid(m.count, C.y, C.p); }
      }
      glow = p1 * 1.6;
    } else if (m.kind === 'signal') {
      // P4b — THE SIGNAL GATE: the server didn't hear the cleared layer before the next code would play — the run is AWAY (the engine's
      // leave: the round replays once the signal is back — THE FREE RETURN)
      big('SIGNAL', 0); big('LOST', 1);
      bar(0, 1, x0, cw, false);
      status('> RECONNECTING' + (m.cursor ? '_' : ' '), [], 0, -1);
    } else if (m.kind === 'unlocked') {
      // P4b — A RELEASED FILE's one-time moment (the owner released a held crack): FILE UNLOCKED, then the file opens by itself
      big('FILE', 0); big('UNLOCKED', 1);
      bar(1, 1, x0, cw, true);
      status('> OPENING' + (m.cursor ? '_' : ' '), [], 0, -1);
      glow = p1 * 2;
    } else if (m.kind === 'test') {
      // THE PLAYTEST RESULT (P3c): the mark + the rows (a loss red, a full crack green) — PLAY AGAIN is the page's, in the band under them
      const L = testLayout(W, H, m);
      b.fillStyle = tone.dim; text(L.mark.text, L.mark.x, L.mark.y, L.mark.p);
      for (const r of L.rows) { b.fillStyle = r.dim ? tone.dim : tone.core; text(r.text, r.x, r.y, r.p); }
      glow = p1 * 1.5;
    } else if (m.kind === 'file') {
      // THE LOCKED WIN: the file kept on the glass — the picture across most of it (cut to the glass's own shape), ONE line under it
      // (the coordinates — left out where they could not be read: the countdown wins), FILE n / 6 in the picture's corner, the countdown
      if (m.flick) { const p = cw / widthOf(6, 1); text('LOCKED', x0, H * 0.36, p); }
      else {
        const line0 = m.coords.join(' '), L = fileLayout(W, H, m.k ? m.k * SCREEN.w / W : 1 / K, line0.length, !!m.count), P = L.photo;      // (`m.k`: css px a master px on THE LOCKED SCREEN — the machine is moved + scaled there: the page's copy area uses the same)
        if (photo) {
          // (the picture is a square: its middle band fills the box — the whole of it is one tap away)
          const sh = photo.height * Math.min(1, P.h / P.w), sy = (photo.height - sh) / 2;
          b.save(); glassPath(b, W, H); b.clip(); b.drawImage(photo, 0, sy, photo.width, sh, P.x, P.y, P.w, P.h); b.restore();
        }
        const tag = `FILE ${m.n} / ${m.of}`, pf = (L.count ? L.count.pt : W * 0.006) * 1.08, tw = widthOf(tag.length, pf), th = GLYPH_H * pf;
        const tx = P.x + P.w - tw - pf * 6, ty = P.y + P.h - th - pf * 5;
        b.fillStyle = 'rgba(0, 10, 4, 0.82)'; b.fillRect(tx - pf * 3, ty - pf * 3, tw + pf * 6, th + pf * 6);
        b.fillStyle = tone.core; text(tag, tx, ty, pf);
        if (L.line) { b.fillStyle = tone.core; if (m.copied) mid('COPIED', L.line.y, L.line.p); else text(line0, L.line.x, L.line.y, L.line.p); }
        if (L.count) { b.fillStyle = tone.dim; mid('NEXT BREACH', L.count.yt, L.count.pt); b.fillStyle = tone.core; mid(m.count, L.count.y, L.count.p); }
      }
      glow = p1 * 1.1;
    }
    // the phosphor: the dots drawn once with a glow round them, once more on top crisp; then the scanlines across what is lit
    hx.clearRect(0, 0, half.width, half.height); hx.save(); hx.shadowColor = tone.glow; hx.shadowBlur = glow / 2; hx.drawImage(buf, 0, 0, half.width, half.height); hx.restore();
    ctx.clearRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = 0.9; ctx.drawImage(half, 0, 0, W, H); ctx.restore();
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
