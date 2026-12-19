// BREACH — THE WIN (P3 — docs/breach.md "THE WIN"; the owner's design document's section 3B + his prototype): THE FILE, full screen —
// the monitor fills the phone (lab.js zooms the machine in under a black fade), then, on the black:
//   a blinking cursor -> the run's own symbols TYPE THEMSELVES (K1 blips — as if someone else is at the keyboard) -> they SCRAMBLE into
//   the coordinates (K1) -> ENTER (K1's "verified") -> the picture LOADS LINE BY LINE from the top (green, grainy, an old satellite feed;
//   data-load) in its corner brackets, the coordinates under it, the cursor still blinking, "FILE n / 6" small at the bottom right.
//   NO NAME, NO EXPLANATION, EVER. A tap on the coordinates copies them (a small COPIED on the screen).
//   CLOSE FILE (P3b — the owner: a way out): once the picture has LOADED a small square-cornered CLOSE FILE shows under it — it, or a
//   tap anywhere, goes back to THE LOCKED WIN (the page's: `onClose`). The same from the file opened again off the locked screen.
// The look is MADE HERE (the pictures ship plain): the picture's light -> the tube's green, a fixed grain, scanlines — computed ONCE when the
// file opens (never while a code plays). Two canvases: the PICTURE (rows drawn as they load — nothing redrawn) + the TEXT (redrawn only
// when it changes: a typed symbol, a scramble step, the cursor's blink).
import { glyph, ADVANCE, GLYPH_H, SYM } from './font.js';
import { copyText } from './files.js';

/** copy the coordinates as one line: the clipboard, or a hidden field's copy on an old phone → true when copied */
export async function copyCoords(coords) {
  const s = copyText(coords);
  try { await navigator.clipboard.writeText(s); return true; } catch {
    const ta = document.createElement('textarea'); ta.value = s; ta.setAttribute('readonly', ''); ta.className = 'br-copy-field'; document.body.append(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove(); return ok;
  }
}
/** THE TIMELINE (ms from the black screen) — the lab's own clock drives it (win.frame(now)) */
export const WIN = Object.freeze({ cursorMs: 800, symMs: 75, pauseMs: 450, scrambleMs: 1000, stepMs: 70, enterMs: 450, revealMs: 3400 });
const GREEN = { core: '#c4ffd9', glow: 'rgba(46, 255, 128, 0.9)', dim: '#7fe8a8' };
const POOL = '0123456789°\'"NSEW' + SYM.join('');

/** the timeline of a file with `syms` symbols: when each part starts (ms from the black) */
export function timeline(syms) {
  const type = WIN.cursorMs, scramble = type + syms * WIN.symMs + WIN.pauseMs, enter = scramble + WIN.scrambleMs + WIN.pauseMs;
  const reveal = enter + WIN.enterMs;
  return { type, scramble, enter, reveal, done: reveal + WIN.revealMs };
}
/** the picture in the tube's green: its light stretched, mapped onto dark -> mint, a fixed grain, a scanline every third row */
export function greenify(img, side) {
  const c = document.createElement('canvas'); c.width = c.height = side;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, side, side);
  const d = g.getImageData(0, 0, side, side), p = d.data, n = side * side, L = new Float32Array(n), hist = new Uint32Array(256);
  for (let i = 0; i < n; i++) { const l = 0.299 * p[i * 4] + 0.587 * p[i * 4 + 1] + 0.114 * p[i * 4 + 2]; L[i] = l; hist[l | 0]++; }
  const at = q => { let s = 0; for (let v = 0; v < 256; v++) { s += hist[v]; if (s >= n * q) return v; } return 255; };
  const lo = at(0.02), hi = Math.max(lo + 1, at(0.985));
  let a = 0x1f2e3d4c;
  for (let i = 0; i < n; i++) {
    a = Math.imul(a ^ (a >>> 15), 0x2c1b3c6d) >>> 0;
    const y = (i / side) | 0, x = i - y * side, dx = x / side - 0.5, dy = y / side - 0.5;
    let l = Math.min(1, Math.max(0, (L[i] - lo) / (hi - lo))) ** 1.3;   // (midtones down: a dim feed, never a white sheet)
    l = l * (1 - 0.35 * (dx * dx + dy * dy)) + ((a & 255) / 255 - 0.5) * 0.11;
    if (y % 3 === 2) l *= 0.8;
    l = Math.min(1, Math.max(0, l));
    p[i * 4] = 4 + 96 * l; p[i * 4 + 1] = 18 + 214 * l; p[i * 4 + 2] = 10 + 118 * l; p[i * 4 + 3] = 255;
  }
  g.putImageData(d, 0, 0);
  return c;
}

export function createWin(host, { k1, onCopied, onClose } = {}) {
  const el = document.createElement('div'); el.className = 'br-win'; el.setAttribute('aria-hidden', 'true');
  const pic = document.createElement('canvas'); pic.className = 'br-win-pic';
  const scan = document.createElement('i'); scan.className = 'br-win-scan';
  const txt = document.createElement('canvas'); txt.className = 'br-win-txt';
  const copy = document.createElement('button'); copy.type = 'button'; copy.className = 'br-copy'; copy.setAttribute('aria-label', 'Copy the coordinates');
  const close = document.createElement('button'); close.type = 'button'; close.className = 'br-close'; close.textContent = 'CLOSE FILE'; close.hidden = true;
  el.append(pic, scan, txt, copy, close); host.append(el);
  const tc = txt.getContext('2d'), tb = document.createElement('canvas'), b = tb.getContext('2d'), pc = pic.getContext('2d');
  let imgOf = '', vw = 0, vh = 0, k = 1, L = null, file = null, code = [], green = null, T = null, t0 = 0, shown = 0, last = '', copiedAt = -1e9, final = false, clock = 0;

  function size(w, h, dpr) {
    vw = w; vh = h; k = Math.min(dpr || 1, 2);
    const S = Math.round(Math.min(w * 0.86, h * 0.5)), cell = S * 0.7 / ((11 * ADVANCE - 1));
    const block = S + cell * (GLYPH_H + 3) * 3.6, top = Math.max(h * 0.08, (h - block) * 0.42);
    L = { S, x: Math.round((w - S) / 2), y: Math.round(top), cell, tx: Math.round((w - S) / 2) + S * 0.02, ty: top + S + cell * 5 };
    txt.width = Math.round(w * k); txt.height = Math.round(h * k); tb.width = txt.width; tb.height = txt.height;
    Object.assign(pic.style, { left: `${L.x}px`, top: `${L.y}px`, width: `${S}px`, height: `${S}px` });
    Object.assign(scan.style, { left: `${L.x}px`, top: `${L.y}px`, width: `${S}px` });
    const rowH = L.cell * (GLYPH_H + 3);
    Object.assign(copy.style, { left: `${L.tx - 8}px`, top: `${L.ty - 8}px`, width: `${L.cell * 11 * ADVANCE + 16}px`, height: `${rowH * 2 + 16}px` });
    close.style.top = `${Math.round(L.ty + rowH * 2 + L.cell * 9 + 22)}px`;
    const px = Math.round(S * k); if (pic.width !== px) { pic.width = pic.height = px; shown = 0; }
    last = '';
  }
  /** open a file: `f` = { n, of, img, coords } (files.js), `syms` = the run's symbols (key numbers), `now` = the black's start. `done` =
   *  already seen (the locked win zoomed in again): the final picture at once, no typing */
  function show(f, syms, now, done = false, lead = 0) {
    file = f; code = syms.slice(); t0 = now; T = timeline(code.length); green = null; shown = 0; last = ''; final = !!done;
    pc.clearRect(0, 0, pic.width, pic.height); el.classList.add('is-on'); scan.classList.remove('is-on'); close.hidden = true;
    const im = new Image(); im.decoding = 'async'; im.src = f.img;
    const ready = (im.decode ? im.decode() : new Promise((ok, no) => { im.onload = ok; im.onerror = no; })).then(() => { green = greenify(im, pic.width); }, () => { green = null; });
    if (!done && k1) {                                  // K1: the symbols' blips, then the scramble's (no "verified" until the Enter)
      const at = code.map((_, i) => T.type + i * WIN.symMs), sc = [];
      for (let t = 0; t < WIN.scrambleMs; t += WIN.stepMs) sc.push(T.scramble + t);
      k1('X'.repeat(at.length + sc.length), [...at, ...sc].map(v => v + lead), -1);   // (`lead` = ms until the black's start: the blips land WITH their glyphs)
    }
    return ready;
  }
  function hide() { el.classList.remove('is-on'); close.hidden = true; if (file) imgOf = file.img; file = null; }
  const isOn = () => !!file;
  /** the coordinates' rows at `ms`: the symbols typing, the scramble resolving left to right, then the coordinates */
  function rows(ms) {
    const c = file.coords;
    if (final || ms >= T.scramble + WIN.scrambleMs) return c.slice();
    if (ms < T.type) return ['', ''];
    if (ms < T.scramble) {
      const n = Math.min(code.length, Math.floor((ms - T.type) / WIN.symMs) + 1), s = code.slice(0, n).map(i => SYM[i]).join('');
      return [s.slice(0, 9), s.slice(9)];
    }
    const u = (ms - T.scramble) / WIN.scrambleMs, step = Math.floor((ms - T.scramble) / WIN.stepMs);
    return c.map((r, ri) => [...r].map((ch, i) => {
      const lock = (i + ri * 4) / (r.length + 4);
      if (u >= lock) return ch;
      return POOL[((i * 7 + ri * 13 + step * 11) * 2654435761 >>> 0) % POOL.length];
    }).join(''));
  }
  /** one frame of the file (cheap: the text only when it changed, the picture only the newly loaded rows) */
  function frame(now) {
    if (!file || !L) return false;
    clock = now;
    const ms = final ? T.done + (now - t0) : now - t0;
    // the picture: rows loaded so far (the scan bar at the front)
    if (green && ms >= T.reveal) {
      const H = pic.width, upto = final ? H : Math.min(H, Math.floor((ms - T.reveal) / WIN.revealMs * H / 3) * 3);
      if (upto > shown) { pc.drawImage(green, 0, shown, H, upto - shown, 0, shown, H, upto - shown); shown = upto; }
      const on = upto < H;
      scan.classList.toggle('is-on', on);
      if (on) scan.style.transform = `translate3d(0, ${(upto / H * L.S).toFixed(1)}px, 0)`;
    }
    if (close.hidden && ms >= T.done) close.hidden = false;             // CLOSE FILE: only once the picture has loaded
    const blink = Math.floor(now / 500) % 2 === 0, r = rows(ms), brackets = ms >= T.enter, fileLine = ms >= T.done ? `FILE ${file.n} / ${file.of}` : '', copied = now - copiedAt < 1400;
    const key = `${r.join('|')}|${blink}|${brackets}|${fileLine}|${copied}|${vw}x${vh}`;
    if (key === last) return true;
    last = key;
    b.clearRect(0, 0, tb.width, tb.height); b.save(); b.scale(k, k); b.fillStyle = GREEN.core;
    if (brackets) corners(L.x - 6, L.y - 6, L.S + 12, L.S + 12, Math.max(2, L.cell * 0.55));
    const rowH = L.cell * (GLYPH_H + 3);
    r.forEach((s, i) => text(s, L.tx, L.ty + i * rowH, L.cell));
    const cy = L.ty + rowH * 2 + L.cell * 2;
    if (blink) b.fillRect(L.tx, cy, L.cell * 3.6, L.cell * 7);
    b.fillStyle = GREEN.dim;
    if (fileLine) { const p = L.cell * 0.62; text(fileLine, L.x + L.S - (fileLine.length * ADVANCE - 1) * p, cy + L.cell * 2.4, p); }
    if (copied) { b.fillStyle = GREEN.core; text('COPIED', L.tx + L.cell * 6, cy + L.cell * 2.4, L.cell * 0.62); }
    b.restore();
    tc.clearRect(0, 0, txt.width, txt.height);
    tc.save(); tc.shadowColor = GREEN.glow; tc.shadowBlur = L.cell * k * 1.4; tc.globalAlpha = 0.85; tc.drawImage(tb, 0, 0); tc.restore();
    tc.drawImage(tb, 0, 0);
    return true;
  }
  function text(str, x, y, p) {
    const d = p * 0.84;
    for (let i = 0; i < str.length; i++) {
      const g = glyph(str[i]), cx = x + i * ADVANCE * p;
      for (let rr = 0; rr < 7; rr++) for (let c = 0; c < 5; c++) if (g[rr * 5 + c]) b.fillRect(cx + c * p, y + rr * p, d, d);
    }
  }
  function corners(x, y, w, h, t) {
    const l = Math.min(w, h) * 0.07;
    for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) {
      b.fillRect(sx > 0 ? cx : cx - l, sy > 0 ? cy : cy - t, l, t); b.fillRect(sx > 0 ? cx : cx - t, sy > 0 ? cy : cy - l, t, l);
    }
  }
  /** a tap on the coordinates: copy them */
  async function doCopy() {
    if (!file) return false;
    const s = copyText(file.coords), ok = await copyCoords(file.coords);
    copiedAt = clock; last = '';
    if (onCopied) onCopied(ok, s);
    return ok;
  }
  copy.addEventListener('pointerup', e => { e.stopPropagation(); doCopy(); });
  copy.addEventListener('pointerdown', e => e.stopPropagation());
  copy.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); doCopy(); } });
  // CLOSE FILE: a touch on it is a tap ANYWHERE (the page's own: it closes the file on the press); the keyboard's Enter / Space is its click
  close.addEventListener('click', () => { if (file && onClose) onClose(); });
  return { el, size, show, hide, isOn, fileImg: () => (file ? file.img : imgOf),  frame, timeline: () => T, at: now => (file ? (final ? T.done + (now - t0) : now - t0) : -1), copy: doCopy, greenOf: () => green };
}
