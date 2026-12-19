// THE GL HUD's PAINTER (SIDEWAYS P4B — moved VERBATIM out of js/games/freefall/hudgl.js, FREEFALL FIX D's; SIDEWAYS's hudgl.js shares it):
// an element's computed look → canvas pictures — bakeEl (a subtree as layers: box · glow · sharp) + glyphSet (a text style's letters as ONE
// atlas, the glows at 1×, the letters + their tight edges at the device's own). Reads the page at a BAKE (a look, a size) — never in a frame.
export const BIG_BLUR = 12;
const OFF = 10000;
export const MAXW = 2048, NIL = [];
export const nm = v => parseFloat(v) || 0;
export const devS = () => Math.min(window.devicePixelRatio || 1, 3);
export const fontOf = cs => `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
const fontReady = f => { try { return !document.fonts || !document.fonts.check || document.fonts.check(f); } catch { return true; } };
const splitTop = s => { const out = []; let d = 0, cur = ''; for (const ch of s) { if (ch === '(') d++; else if (ch === ')') d--; if (ch === ',' && !d) { out.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim()) out.push(cur.trim()); return out; };
const COL = /(?:rgba?|hsla?|hwb|color|lab|lch|oklab|oklch)\([^)]*\)|#[0-9a-f]{3,8}\b|\b(?!inset\b)[a-z]+\b/i;
// "rgb(255, 0, 0) 0px 0px 14px 2px, … hudgl.js#2
export function parseShadows(s) {
  if (!s || s === 'none') return [];
  return splitTop(s).map(t => { const m = t.match(COL), n = (m ? t.replace(m[0], '') : t).replace(/\binset\b/, '').trim().split(/\s+/).map(parseFloat).filter(Number.isFinite); return { color: m ? m[0] : 'transparent', x: n[0] || 0, y: n[1] || 0, blur: n[2] || 0, spread: n[3] || 0, inset: /\binset\b/.test(t) }; });
}
export const reach = L => L.reduce((m, s) => (s.inset ? m : Math.max(m, s.blur * 1.25 + Math.max(Math.abs(s.x), Math.abs(s.y)) + Math.max(0, s.spread))), 0);
// in PAINT order (the list's last first): … hudgl.js#3
const lastBig = D => { let k = -1; for (let i = 0; i < D.length; i++) if (D[i].blur >= BIG_BLUR) k = i; return k; };
export const clear = c => !c || c === 'transparent' || /^rgba\(.*,\s*0\)$/.test(c);
const path = (c, x, y, w, h, r) => { if (r > 0 && c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); };

// ---- THE PAINTER (an element's subtree, as … hudgl.js#4
let SC = 1;
function shadowed(c, s, draw) {
  if (!s.blur) { c.fillStyle = s.color; draw(s.x, s.y); return; }
  c.save(); c.shadowColor = s.color; c.shadowBlur = s.blur * SC; c.shadowOffsetX = (s.x + OFF) * SC; c.shadowOffsetY = s.y * SC; c.fillStyle = '#000'; draw(-OFF, 0); c.restore();
}
const isPx = v => /px$/.test(v);
function pseudo(el, w, pcs, r, L) {
  const cs = getComputedStyle(el, w);
  if (!cs || cs.content === 'none' || cs.content === 'normal' || cs.display === 'none' || cs.position !== 'absolute') return;
  const bl = nm(pcs.borderLeftWidth), bt = nm(pcs.borderTopWidth), W = r.width - bl - nm(pcs.borderRightWidth), H = r.height - bt - nm(pcs.borderBottomWidth);
  const lf = isPx(cs.left) ? nm(cs.left) : W - nm(cs.right) - nm(cs.width), tp = isPx(cs.top) ? nm(cs.top) : H - nm(cs.bottom) - nm(cs.height);
  const ww = isPx(cs.width) ? nm(cs.width) : W - lf - nm(cs.right), hh = isPx(cs.height) ? nm(cs.height) : H - tp - nm(cs.bottom);
  let xf = null;
  if (cs.transform && cs.transform !== 'none') { const v = cs.transform.slice(cs.transform.indexOf('(') + 1).split(',').map(parseFloat), q = cs.transformOrigin.split(' ').map(nm); xf = [v.length === 16 ? [v[0], v[1], v[4], v[5], v[12], v[13]] : v, q[0], q[1]]; }
  L.push({ cs, r: [r.left + bl + lf + nm(cs.marginLeft), r.top + bt + tp + nm(cs.marginTop), ww, hh], xf });
}
// the subtree → its paint ops in … hudgl.js#5
function collect(root, keep) {
  const L = [];
  const walk = el => {
    if (el.hidden) return;
    const cs = getComputedStyle(el);
    if (cs.display === 'none') return;
    const r = el.getBoundingClientRect();
    L.push({ cs, r: [r.left, r.top, r.width, r.height], xf: null });
    pseudo(el, '::before', cs, r, L);
    for (const n of el.childNodes) {
      if (n.nodeType === 3) { const t = n.data.replace(/\s+/g, ' ').trim(); if (!t) continue; const rg = document.createRange(); rg.selectNodeContents(n); const q = rg.getClientRects(); if (q.length) L.push({ cs, t, x: q[0].left, y: q[0].top, mid: r.top + r.height / 2 }); }
      else if (n.nodeType === 1 && (!keep || keep(n))) walk(n);
    }
    pseudo(el, '::after', cs, r, L);
  };
  walk(root);
  return L;
}
const len = (v, L) => (v === 'center' || v == null ? L / 2 : v === 'left' || v === 'top' ? 0 : v === 'right' || v === 'bottom' ? L : v.endsWith('%') ? nm(v) / 100 * L : nm(v));
function stops(g, list, L) {
  const P = list.map(t => { const m = t.match(COL), rest = m ? t.slice(m.index + m[0].length).trim() : ''; return [m ? m[0] : 'transparent', rest ? (rest.endsWith('%') ? nm(rest) / 100 : nm(rest) / L) : NaN]; });
  if (!Number.isFinite(P[0][1])) P[0][1] = 0;
  if (!Number.isFinite(P[P.length - 1][1])) P[P.length - 1][1] = 1;
  for (let i = 1; i < P.length - 1; i++) if (!Number.isFinite(P[i][1])) { let j = i; while (!Number.isFinite(P[j][1])) j++; for (let k = i; k < j; k++) P[k][1] = P[i - 1][1] + (P[j][1] - P[i - 1][1]) * (k - i + 1) / (j - i + 1); }
  let at = 0;
  for (const [col, p] of P) { at = Math.max(at, Math.min(1, Math.max(0, p))); g.addColorStop(at, col); }
}
const SIDES = { 'to top': 0, 'to right': 90, 'to bottom': 180, 'to left': 270 };
// a computed linear- / radial-gradient → { … hudgl.js#6
function grad(c, s, x, y, w, h) {
  const m = s.match(/^(linear|radial)-gradient\((.*)\)$/);
  if (!m) return null;
  const P = splitTop(m[2]);
  if (m[1] === 'linear') {
    let ang = 180, st = P;
    if (/^to\s|deg$|turn$/.test(P[0])) { st = P.slice(1); ang = P[0] in SIDES ? SIDES[P[0]] : parseFloat(P[0]) * (/turn$/.test(P[0]) ? 360 : 1); }
    const a = ang * Math.PI / 180, sx = Math.sin(a), sy = -Math.cos(a), L = Math.abs(w * sx) + Math.abs(h * sy), cx = x + w / 2, cy = y + h / 2;
    const g = c.createLinearGradient(cx - sx * L / 2, cy - sy * L / 2, cx + sx * L / 2, cy + sy * L / 2);
    stops(g, st, L);
    return { f: g, k: 1 };
  }
  let cx = x + w / 2, cy = y + h / 2, sz = '', st = P;
  if (/^(circle|ellipse|closest-|farthest-|at\s|-?\d)/.test(P[0])) {
    st = P.slice(1); const k = P[0].indexOf('at ');
    sz = (k < 0 ? P[0] : P[0].slice(0, k)).replace(/\b(ellipse|circle)\b/g, '').trim();
    if (k >= 0) { const q = P[0].slice(k + 3).trim().split(/\s+/); cx = x + len(q[0], w); cy = y + len(q[1], h); }
  }
  const dx = cx - x, dy = cy - y;
  let rx, ry;
  if (/closest-side/.test(sz)) { rx = Math.min(dx, w - dx); ry = Math.min(dy, h - dy); }
  else if (/\d/.test(sz)) { const v = sz.split(/\s+/); rx = len(v[0], w); ry = len(v[1] || v[0], h); }
  else { rx = Math.max(dx, w - dx) * Math.SQRT2; ry = Math.max(dy, h - dy) * Math.SQRT2; }   // (farthest-corner)
  rx = Math.max(rx, 0.01); ry = Math.max(ry, 0.01);
  const k = ry / rx, g = c.createRadialGradient(cx, cy / k, 0, cx, cy / k, rx);
  stops(g, st, rx);
  return { f: g, k };
}
function paintBox(c, { cs, r: [x, y, w, h], xf }) {
  c.save();
  if (xf) { const [m, ox, oy] = xf; c.translate(x + ox, y + oy); c.transform(m[0], m[1], m[2], m[3], m[4], m[5]); c.translate(-x - ox, -y - oy); }
  const rd = cs.borderTopLeftRadius, rad = Math.max(0, Math.min(rd.includes('%') ? nm(rd) / 100 * Math.min(w, h) : nm(rd), w / 2, h / 2));
  const sh = parseShadows(cs.boxShadow).filter(s => !s.inset);
  if (sh.length) {   // hudgl.js#30
    c.save(); c.beginPath(); c.rect(x - 999, y - 999, w + 1998, h + 1998); path(c, x, y, w, h, rad); c.clip('evenodd');
    for (let i = sh.length - 1; i >= 0; i--) { const s = sh[i], p = s.spread; shadowed(c, s, (dx, dy) => { c.beginPath(); path(c, x + dx - p, y + dy - p, w + 2 * p, h + 2 * p, rad > 0 ? Math.max(0, rad + p) : 0); c.fill(); }); }
    c.restore();
  }
  if (!clear(cs.backgroundColor)) { c.fillStyle = cs.backgroundColor; c.beginPath(); path(c, x, y, w, h, rad); c.fill(); }
  const g = cs.backgroundImage && cs.backgroundImage !== 'none' ? grad(c, cs.backgroundImage, x, y, w, h) : null;
  if (g) { c.save(); c.scale(1, g.k); c.fillStyle = g.f; c.beginPath(); path(c, x, y / g.k, w, h / g.k, rad); c.fill(); c.restore(); }
  const side = k => (/none|hidden/.test(cs[`border${k}Style`]) ? 0 : nm(cs[`border${k}Width`]));
  const T = side('Top'), B = side('Bottom'), Lw = side('Left'), Rw = side('Right');
  if (T) { c.fillStyle = cs.borderTopColor; c.fillRect(x, y, w, T); }
  if (B) { c.fillStyle = cs.borderBottomColor; c.fillRect(x, y + h - B, w, B); }
  if (Lw) { c.fillStyle = cs.borderLeftColor; c.fillRect(x, y, Lw, h); }
  if (Rw) { c.fillStyle = cs.borderRightColor; c.fillRect(x + w - Rw, y, Rw, h); }
  c.restore();
}
// the pen x of each letter: the … hudgl.js#7
export function pens(c, ch, ls) { const out = new Float64Array(ch.length); let s = ''; for (let i = 0; i < ch.length; i++) { out[i] = (i ? c.measureText(s).width : 0) + i * ls; s += ch[i]; } return out; }
// the alphabetic baseline's drop below a MIDDLE … hudgl.js#31
export const midDrop = c => { const a = c.measureText('F').actualBoundingBoxAscent; c.textBaseline = 'middle'; const b = c.measureText('F').actualBoundingBoxAscent; c.textBaseline = 'alphabetic'; return a - b; };
const ascOf = (c, cs) => c.measureText('0').fontBoundingBoxAscent || nm(cs.fontSize) * 0.95;
function paintText(c, { cs, t, x, y, mid: m }, glow, sharp, mid) {
  c.font = fontOf(cs); c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  const ch = Array.from(t), xs = pens(c, ch, nm(cs.letterSpacing)), base = mid ? m + midDrop(c) : y + ascOf(c, cs);
  const D = parseShadows(cs.textShadow).reverse(), K = lastBig(D);
  const put = (dx, dy) => { for (let i = 0; i < ch.length; i++) c.fillText(ch[i], x + xs[i] + dx, base + dy); };
  for (let i = 0; i < D.length; i++) if (i <= K ? glow : sharp) shadowed(c, D[i], put);
  if (sharp) { c.fillStyle = cs.color; put(0, 0); }
}
let MC0 = null;
const mctx = () => (MC0 ||= document.createElement('canvas').getContext('2d'));
const painted = cs => parseShadows(cs.boxShadow).length || !clear(cs.backgroundColor) || cs.backgroundImage !== 'none' || nm(cs.borderTopWidth) || nm(cs.borderBottomWidth) || nm(cs.borderLeftWidth) || nm(cs.borderRightWidth);
// the ops' named parts (box · glow … hudgl.js#8
function paint(ops, part, s) {
  const c0 = mctx(), use = [];
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const op of ops) {
    if (op.t == null) {
      if (!part.box || !painted(op.cs)) continue;
      const e = reach(parseShadows(op.cs.boxShadow)) + (op.xf ? Math.max(op.r[2], op.r[3]) : 0), [x, y, w, h] = op.r;
      x0 = Math.min(x0, x - e); y0 = Math.min(y0, y - e); x1 = Math.max(x1, x + w + e); y1 = Math.max(y1, y + h + e);
    } else {
      const D = parseShadows(op.cs.textShadow).reverse(), K = lastBig(D), sh = D.filter((_, i) => (i <= K ? part.glow : part.sharp));
      if (!sh.length && !part.sharp) continue;
      c0.font = fontOf(op.cs);
      const fs = nm(op.cs.fontSize), w = c0.measureText(op.t).width + nm(op.cs.letterSpacing) * op.t.length, e = reach(sh) + fs * 0.2;
      x0 = Math.min(x0, op.x - e); y0 = Math.min(y0, op.y - e); x1 = Math.max(x1, op.x + w + e); y1 = Math.max(y1, op.y + fs * 1.4 + e);
    }
    use.push(op);
  }
  if (!use.length) return null;
  x0 = Math.floor(x0 * s) / s; y0 = Math.floor(y0 * s) / s;
  const cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.ceil((x1 - x0) * s)); cv.height = Math.max(1, Math.ceil((y1 - y0) * s));
  const c = cv.getContext('2d');
  SC = s; c.setTransform(s, 0, 0, s, -x0 * s, -y0 * s);
  for (const op of use) if (op.t == null) paintBox(c, op); else paintText(c, op, part.glow, part.sharp, part.mid);
  return { cv, x: x0, y: y0, w: cv.width / s, h: cv.height / s };
}
// an element → its layers [{ cv, … hudgl.js#9
export function bakeEl(root, keep, mid) {
  const ops = collect(root, keep), S = devS();
  const big = ops.some(op => op.t != null && lastBig(parseShadows(op.cs.textShadow).reverse()) >= 0);
  return (big ? [[{ box: 1 }, S], [{ glow: 1 }, 1], [{ sharp: 1 }, S]] : [[{ box: 1, glow: 1, sharp: 1 }, S]]).map(([p, s]) => paint(ops, { ...p, mid }, s)).filter(Boolean);
}

// ---- THE GLYPH ATLAS: a style's letters, … hudgl.js#10
const CHARS = ' 0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ·+:-–—…!?\'.,&#/';
function pack(set) {
  const c0 = set.m, cells = [];
  set.map.clear();
  for (const ch of set.chars) {
    const m = c0.measureText(ch), l = m.actualBoundingBoxLeft || 0, r = m.actualBoundingBoxRight || 0, a = m.actualBoundingBoxAscent || 0, d = m.actualBoundingBoxDescent || 0, per = [];
    if (l + r > 0 && a + d > 0) set.layers.forEach(L => { const pad = (L.sh ? reach(L.sh) : 0) + 1, bx = Math.ceil((pad + l) * L.s) / L.s, by = Math.ceil((pad + a) * L.s) / L.s, w = bx + r + pad, h = by + d + pad, q = { ch, L, pad, l, a, bx, by, w, h, dw: Math.ceil(w * L.s) + 1, dh: Math.ceil(h * L.s) + 1 }; cells.push(q); per.push(q); });
    set.map.set(ch, per);
  }
  let x = 0, y = 0, rowH = 0, W = 1;
  for (const q of cells) { if (x + q.dw > MAXW) { x = 0; y += rowH; rowH = 0; } q.px = x; q.py = y; x += q.dw; rowH = Math.max(rowH, q.dh); W = Math.max(W, x); }
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = Math.max(1, y + rowH);
  const c = cv.getContext('2d');
  for (const q of cells) {
    c.save(); c.setTransform(q.L.s, 0, 0, q.L.s, q.px, q.py); SC = q.L.s;
    c.beginPath(); c.rect(0, 0, q.w, q.h); c.clip();   // hudgl.js#32
    c.font = set.font; c.textBaseline = 'alphabetic';
    const px = q.bx, py = q.by, put = (dx, dy) => c.fillText(q.ch, px + dx, py + dy);
    if (q.L.sh) { for (const s of q.L.sh) shadowed(c, s, put); if (q.L.cut) { c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; put(0, 0); } } else { c.fillStyle = q.L.fill; put(0, 0); }
    c.restore();
    q.u0 = q.px / cv.width; q.v0 = q.py / cv.height; q.u1 = (q.px + q.w * q.L.s) / cv.width; q.v1 = (q.py + q.h * q.L.s) / cv.height;
  }
  set.cv = cv; set.ver++;
}
// a text style (an element's computed text: … hudgl.js#33
// (`cut` — SIDEWAYS's score, THE CRISP EDGE: the sharp edges' layer has the letters themselves cut out of it, so a layer faded with the
//  letters never lays its dark under them — the faded ghost stays as light as the picture behind it; FREEFALL's sets are as they were)
export function glyphSet(el, chars = CHARS, cut = false) {
  const cs = getComputedStyle(el), font = fontOf(cs), D = parseShadows(cs.textShadow).reverse(), K = lastBig(D), S = devS(), layers = [];
  if (K >= 0) layers.push({ sh: D.slice(0, K + 1), s: 1 });
  if (K + 1 < D.length) layers.push({ sh: D.slice(K + 1), s: S, cut });
  layers.push({ sh: null, fill: cs.color, s: S });
  const m = document.createElement('canvas').getContext('2d');
  m.font = font;
  const z = m.measureText('0'), fs = nm(cs.fontSize);
  const set = { font, fs, ls: nm(cs.letterSpacing), indent: nm(cs.textIndent), lh: nm(cs.lineHeight) || fs * 1.2, fa: z.fontBoundingBoxAscent || fs * 0.95, fd: z.fontBoundingBoxDescent || fs * 0.25, layers, m, chars: '', map: new Map(), cv: null, ver: 0, ready: fontReady(font),
    // the letters of `str` not in the … hudgl.js#34
    add(str) { let n = ''; for (const ch of str) if (!set.chars.includes(ch) && !n.includes(ch)) n += ch; if (!n) return false; set.chars += n; pack(set); return true; },
    width(t) { return t ? m.measureText(t).width + set.ls * Array.from(t).length : 0; } };
  set.add(chars);
  return set;
}

