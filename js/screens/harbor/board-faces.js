// CITY PASS 2 — THE ROOF BOARD's FACES (the owner's APPROVED LOOKS, Dec 20 11:47 am — the inbox; docs/harbor.md "THE TRI-VISION"): every face the
// tri-vision turns to is drawn HERE, in code — the game's NAME in its own style + two-tone colours (js/games/metas.js NEON's), or THE WEEKLY
// CHAMPION's CONGRATS + name in one of five styles. No pictures, no COMING SOON / OPEN NOW, no mark. SELF-LIT, the SAME by day + night (THE LED
// BILLBOARD EXCEPTION — signs.js paints no sun wash / no lamp pools over it).
//   THE SIZE RULE (the owner: "take advantage of the whole space"): the NAME fills the face — ~90 % of its width and as tall as it goes; a long
//   name shrinks only enough to fit; EVERY glyph + its glow stays INSIDE the face (the glow's reach is reserved inside the frame, then clipped).
//   THE FONTS: self-hosted, subset (scripts/build-board-fonts.py → assets/fonts/board/), loaded by warmFaces BEFORE a face first shows — never a
//   fallback font on the board (a face is never painted until its fonts are in; a failed load = onFail, the scene retries).
//   BAKED ONCE: a face is drawn once per pixel size into its own canvas (FACE_CACHE) — the board's sprite, the crisp copy and the slats only
//   copy it (drawImage); nothing is drawn per frame.
// LAZY (after the reveal, or before it for the face the board opens on — scene.js); never in the boot graph.
import { safeCtx } from '../../ui/canvas-safe.js';
import { isChampId, CHAMP_PRE, setBoardChamp } from '../../core/harbor-trivision.js';

const URL0 = f => new URL(`../../../assets/fonts/board/${f}.woff2`, import.meta.url).href;
/** the self-hosted families (family → its file) — tests/trivision.test.mjs checks every face draws only with these */
export const FACE_FONTS = Object.freeze({
  'NSB Racing': 'racing', 'NSB Block': 'block', 'NSB Deco': 'deco', 'NSB Heavy': 'heavy', 'NSB Western': 'western',
  'NSB Sleek': 'sleek', 'NSB Round': 'round', 'NSB Inline': 'inline', 'NSB Techno': 'techno', 'NSB Stencil': 'stencil',
});
const GAME_FAM = ['NSB Racing', 'NSB Block', 'NSB Deco', 'NSB Heavy', 'NSB Western'];
const CHAMP_FAM = ['NSB Block', 'NSB Sleek', 'NSB Round', 'NSB Inline', 'NSB Techno', 'NSB Racing', 'NSB Stencil'];
const F = (fam, px) => `400 ${Math.max(1, px).toFixed(2)}px "${fam}"`;

// ---- THE FONTS: one FontFace per family, loaded once; EVERY waiting caller answered (the city is rebuilt on every game start / return)
const loaded = new Set(), loading = new Map();
let tries = 0;
function loadFam(fam) {
  if (loaded.has(fam)) return Promise.resolve();
  if (loading.has(fam)) return loading.get(fam);
  const fonts = typeof document !== 'undefined' && document.fonts;
  if (!fonts || typeof FontFace !== 'function') return Promise.reject(new Error('no FontFace'));
  // (a retry asks a NEW address — Safari keeps a failed fetch: the iPhone fix pass's rule)
  const p = new FontFace(fam, `url(${URL0(FACE_FONTS[fam])}${tries ? `?retry=${tries}` : ''}) format("woff2")`, { display: 'block' }).load()
    .then(ff => { fonts.add(ff); loaded.add(fam); loading.delete(fam); }, e => { loading.delete(fam); throw e; });
  loading.set(fam, p);
  return p;
}
const loadAll = fams => Promise.all(fams.map(loadFam)).catch(e => { tries++; throw e; });
/** the game faces' fonts → onReady (they are in) | onFail(why) (the scene retries on its backoff — the board waits; never a fallback) */
export function warmFaces(onReady, onFail) {
  loadAll(GAME_FAM).then(() => { if (onReady) onReady(); }, e => { if (onFail) onFail(`the board's fonts failed (${(e && e.message) || e})`); });
}
export const facesReady = () => GAME_FAM.every(f => loaded.has(f));
/** THE WEEKLY CHAMPION: `today`'s champ record (the dock's own call — js/daily/today.js) → its five styles' fonts → the record handed to the core
 *  (core/harbor-trivision.js#setBoardChamp — the face joins the rotation only once it can be drawn). rec null / no name = no face. */
export function feedChamp(rec) {
  if (!rec || !rec.n) { setBoardChamp(null); return; }
  loadAll(CHAMP_FAM).then(() => setBoardChamp(rec), () => { /* no fonts, no face: the next `today` answer tries again */ });
}
let champRec = null;
/** the champion's record for the painter (the core keeps the week rule; this keeps the name the face draws) */
export function champFor(rec) { champRec = rec && rec.n ? rec : null; feedChamp(champRec); }

/** THE NAME ON THE BOARD (PURE): a username folded to the letters the champion's fonts carry — accents dropped, upper case, A–Z 0–9 + ASCII
 *  punctuation; anything else (an emoji) leaves; nothing left → CHAMPION. Usernames are ≤ 12 characters (config.js#NAME_MAX). */
export function champName(n) {
  const s = String(n || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9 !"#$%&'()*+,\-./:;=?@[\]^_{|}~]/g, '').replace(/\s+/g, ' ').trim();
  return s || 'CHAMPION';
}

// ---- THE LOOKS (the owner's approved list — each game its own style; the colours = metas.js NEON's)
/** a text run's actual ink box at px (the glyphs' own bounds — never the em box) */
function ink(x, font, text) {
  x.font = font; const m = x.measureText(text);
  const l = m.actualBoundingBoxLeft || 0, r = m.actualBoundingBoxRight || m.width, a = m.actualBoundingBoxAscent || 0, d = m.actualBoundingBoxDescent || 0;
  return { w: l + r, l, a, d, h: a + d };
}
/** the px at which `text` in `fam` fills maxW × maxH (its ink; `slant` adds the skew's reach) */
function fitPx(x, fam, text, maxW, maxH, slant = 0) {
  const m = ink(x, F(fam, 100), text), w = m.w + slant * m.h;
  return Math.max(1, Math.min((maxW / Math.max(1, w)) * 100, (maxH / Math.max(1, m.h)) * 100));
}
/** one neon run: a soft glow (its colour, blurred — `down` pushes it downward: the champion's name), the body, a hot core; (cx, base) = the
 *  ink box's centre-x + its baseline */
function neon(x, fam, px, text, cx, base, col, glow, o = {}) {
  const font = F(fam, px), m = ink(x, font, text), left = cx - m.w / 2 + m.l, blur = o.blur != null ? o.blur : px * 0.16;
  x.save();
  if (o.slant) { x.translate(left, base); x.transform(1, 0, -o.slant, 1, 0, 0); x.translate(-left, -base); }
  if (o.sy && o.sy !== 1) { x.translate(0, base); x.scale(1, o.sy); x.translate(0, -base); }
  if (o.sx && o.sx !== 1) { x.translate(cx, 0); x.scale(o.sx, 1); x.translate(-cx, 0); }   // (a stacked name the height limits: stretched WIDER into ~90 % of the width)   // (THE SIZE RULE: a one-line name stretched up to SY_MAX to fill the height)
  x.font = font; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  x.shadowColor = glow; x.shadowBlur = blur; x.shadowOffsetY = o.down ? blur * 0.9 : 0; x.fillStyle = glow;
  x.fillText(text, left, base);
  if (!o.down) x.fillText(text, left, base);
  x.shadowColor = 'transparent'; x.shadowBlur = 0; x.shadowOffsetY = 0;
  if (o.edge) { x.lineJoin = 'round'; x.strokeStyle = o.edge; x.lineWidth = Math.max(1, px * 0.05); x.strokeText(text, left, base); }
  x.fillStyle = col; x.fillText(text, left, base);
  if (o.bold) { x.lineJoin = 'round'; x.strokeStyle = col; x.lineWidth = px * o.bold; x.strokeText(text, left, base); }   // (a thin face thickened, its style kept)
  if (o.core) { x.fillStyle = o.core; x.fillText(text, left, base); }
  x.restore();
  return m;
}
/** a run's ink width at px (+ its slant's reach) */
const runW = (x, fam, px, text, slant = 0) => { const m = ink(x, F(fam, px), text); return m.w + slant * m.h; };
const field = (x, w, h, top, mid) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(0.5, mid); g.addColorStop(1, top); x.fillStyle = g; x.fillRect(0, 0, w, h); };
/** the face's own frame inside its edge (a thin neon line — the champion's faces) */
function frame(x, w, h, col, t) {
  x.save(); x.shadowColor = col; x.shadowBlur = t * 2.2; x.strokeStyle = col; x.lineWidth = t; x.strokeRect(t * 1.6, t * 1.6, w - t * 3.2, h - t * 3.2); x.restore();
  x.strokeStyle = 'rgba(255,255,255,0.55)'; x.lineWidth = Math.max(0.5, t * 0.35); x.strokeRect(t * 1.6, t * 1.6, w - t * 3.2, h - t * 3.2);
}
/** two words stacked (A over B), ONE size: as big as 90 % of the width + the height allow (`step`: B's letters stepping down, a share of px) */
function stacked(x, w, h, fam, A, B, ca, ga, cb, gb, o = {}) {
  const padX = w * 0.05, padY = h * 0.07, gap = h * (o.gap != null ? o.gap : 0.05), step = o.step || 0;
  const lineH = (h - padY * 2 - gap) / (2 + step * (B.length - 1));
  let px = Math.min(fitPx(x, fam, A, w - padX * 2, lineH), fitPx(x, fam, B, w - padX * 2, lineH));
  // (the glow's reach stays inside: the ink box + blur within the face)
  const blur = px * 0.14, mA = ink(x, F(fam, px), A), mB = ink(x, F(fam, px), B);
  // THE SIZE RULE: the height bounds two stacked words — they stretch WIDER (≤ SX_MAX) until the wider one spans 90 % of the face
  const sx = Math.max(1, Math.min(SX_MAX, (w - padX * 2) / Math.max(1, mA.w, mB.w)));
  const total = mA.h + gap + mB.h + step * px * (B.length - 1) * (mB.h / px), top = (h - total) / 2;
  const baseA = top + mA.a, baseB = baseA + mA.d + gap + mB.a;
  neon(x, fam, px, A, w / 2, baseA, ca, ga, { blur, core: o.core, sx });
  if (!step) { neon(x, fam, px, B, w / 2, baseB, cb, gb, { blur, core: o.core, sx }); return; }
  // FALL's letters step DOWN one after another (falling): each letter its own run, each a step lower than the last
  x.font = F(fam, px);
  const letters = [...B], widths = letters.map(c => x.measureText(c).width * sx), tw = widths.reduce((s, v) => s + v, 0), dy = step * mB.h;
  let lx = w / 2 - tw / 2;
  letters.forEach((c, i) => { neon(x, fam, px, c, lx + widths[i] / 2, baseB + i * dy, cb, gb, { blur, core: o.core, sx }); lx += widths[i]; });
}
/** THE SIZE RULE's stretch: a name that 90 % of the width already limits is drawn up to this much TALLER (never wider) to fill the face's height */
const SY_MAX = 1.35, SY_CHAMP = 1.65, SX_MAX = 1.3;   // (round 3: a 12-letter champion's name — width-bound — stands taller, the NAME huge)
/** one line, as big as 90 % of the width + the height (minus `below` — a share of the face kept for an accent under it) allow; then stretched
 *  taller (≤ SY_MAX) into the height the width left */
function oneLine(x, w, h, fam, text, col, glow, o = {}) {
  const padX = w * 0.05, padY = h * 0.08, below = o.below || 0, slant = o.slant || 0, maxH = (h - padY * 2) * (1 - below);
  const px = fitPx(x, fam, text, w - padX * 2, maxH, slant);
  const m = ink(x, F(fam, px), text), sy = Math.max(1, Math.min(o.syMax || SY_MAX, maxH / Math.max(1, m.h)));
  const blockH = (m.h * sy) / (1 - below), top = (h - blockH) / 2, base = top + m.a * sy;
  const cx = w / 2 - (slant * m.h * sy) / 2 + slant * m.a * sy;   // (the skew leans the top right: centre the ink's whole reach)
  neon(x, fam, px, text, cx, base, col, glow, { slant, core: o.core, edge: o.edge, sy });
  return { px, m, sy, top, base, bottom: base + m.d * sy, left: w / 2 - runW(x, fam, px, text, slant) / 2, right: w / 2 + runW(x, fam, px, text, slant) / 2 };
}
const SUIT = {
  heart: (x, cx, cy, s) => { x.beginPath(); x.moveTo(cx, cy + s * 0.5); x.bezierCurveTo(cx - s * 0.9, cy - s * 0.05, cx - s * 0.45, cy - s * 0.65, cx, cy - s * 0.22); x.bezierCurveTo(cx + s * 0.45, cy - s * 0.65, cx + s * 0.9, cy - s * 0.05, cx, cy + s * 0.5); x.fill(); },
  diamond: (x, cx, cy, s) => { x.beginPath(); x.moveTo(cx, cy - s * 0.55); x.lineTo(cx + s * 0.4, cy); x.lineTo(cx, cy + s * 0.55); x.lineTo(cx - s * 0.4, cy); x.closePath(); x.fill(); },
  spade: (x, cx, cy, s) => { x.beginPath(); x.moveTo(cx, cy - s * 0.55); x.bezierCurveTo(cx + s * 0.9, cy + s * 0.05, cx + s * 0.45, cy + s * 0.55, cx, cy + s * 0.18); x.bezierCurveTo(cx - s * 0.45, cy + s * 0.55, cx - s * 0.9, cy + s * 0.05, cx, cy - s * 0.55); x.fill(); x.fillRect(cx - s * 0.07, cy + s * 0.1, s * 0.14, s * 0.4); x.fillRect(cx - s * 0.2, cy + s * 0.44, s * 0.4, s * 0.1); },
  club: (x, cx, cy, s) => { const r = s * 0.22; for (const [a, b] of [[0, -0.26], [-0.24, 0.08], [0.24, 0.08]]) { x.beginPath(); x.arc(cx + a * s, cy + b * s, r, 0, Math.PI * 2); x.fill(); } x.fillRect(cx - s * 0.07, cy, s * 0.14, s * 0.42); x.fillRect(cx - s * 0.2, cy + s * 0.4, s * 0.4, s * 0.1); },
};
/** BORDERLINE's globe: the letter O of its face */
const LANDS = ['M35 64 Q36 67 40 69 L41 79 Q42 83 46 81 L59 68 Q62 64 60 60 L40 50 Q34 50 34 56 Z', 'M28 45 Q28 43 26 41 Q24 36 31 35 L38 30 Q42 26 48 23 Q47 17 42 18 L30 24 L22 34 Q21 41 28 45 Z', 'M74 28 L75 44 Q76 50 81 50 Q83 48 82 45 L79 36 Z'];
function world(x, cx, cy, r) {
  x.save(); x.shadowColor = '#2f8dff'; x.shadowBlur = r * 0.45; x.fillStyle = '#1f6fe0'; x.beginPath(); x.arc(cx, cy, r * 0.96, 0, Math.PI * 2); x.fill(); x.shadowBlur = 0;
  const g = x.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r); g.addColorStop(0, '#6db8ff'); g.addColorStop(0.55, '#2f8dff'); g.addColorStop(1, '#1550b8'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r * 0.96, 0, Math.PI * 2); x.fill();
  x.clip(); x.translate(cx, cy); x.scale(r * 0.96 / 41, r * 0.96 / 41); x.translate(-50, -50); x.fillStyle = '#46f08a'; x.strokeStyle = '#46f08a'; x.lineWidth = 7; x.lineJoin = 'round';
  for (const d of LANDS) { const p = new Path2D(d); x.fill(p); x.stroke(p); }
  x.restore();
  x.lineWidth = r * 0.1; x.strokeStyle = '#dff1ff'; x.beginPath(); x.arc(cx, cy, r * 0.92, 0, Math.PI * 2); x.stroke();
}
// ---- THE ROOF SIGNS (Dec 26): what COAST CLEAR, BOT BLITZ and GLOW WORDS are drawn with (Ben's approved code, as it is)
const FAMB = 'NSB Block', CORE = 'rgba(255,255,255,0.18)';
const lit = (x, col, blur, fn) => { x.save(); x.shadowColor = col; x.shadowBlur = blur; fn(); x.restore(); };
const disc = (x, cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); };
// the block face's L has a hook that reads as a U when it is wide: a plain one
const plainL = (x, l, b, lw, lh, blur, col, glow) => { const q = lh * 0.05; x.save(); x.beginPath(); x.roundRect(l, b - lh, lw * 0.4, lh, q); x.roundRect(l, b - lh * 0.27, lw, lh * 0.27, q); x.shadowColor = glow; x.shadowBlur = blur; x.fillStyle = glow; x.fill(); x.fill(); x.shadowBlur = 0; x.shadowColor = 'transparent'; x.fillStyle = col; x.fill(); x.fillStyle = CORE; x.fill(); x.restore(); };
// one word on the baseline `base`, H tall, as wide as W (each letter stretched at most sxMax); pic = { i, w, draw(cx, base) } = the letter a picture stands for
function wordRow(x, text, x0, W, H, base, col, glow, pic, sxMax = 1.6) {
  const font = F(FAMB, 100), ms = [...text].map(c => ink(x, font, c)), a = Math.max(...ms.map(m => m.a)), px = (H / a) * 100, k = px / 100, g = px * 0.055, pw = pic ? H * pic.w : 0;
  const ws = ms.map((m, i) => (pic && i === pic.i ? 0 : m.w * k)), sum = ws.reduce((s, v) => s + v, 0), sx = Math.min(sxMax, (W - g * (ms.length - 1) - pw) / sum);
  let lx = x0 + W / 2 - (sum * sx + g * (ms.length - 1) + pw) / 2;
  [...text].forEach((c, i) => {
    const cw = pic && i === pic.i ? pw : ws[i] * sx;
    if (pic && i === pic.i) pic.draw(lx + cw / 2, base);
    else if (c === 'L') plainL(x, lx, base, cw, H, px * 0.1, col, glow);
    else neon(x, FAMB, px, c, lx + cw / 2, base, col, glow, { blur: px * 0.1, sx, core: CORE });
    lx += cw + g;
  });
}
// COAST CLEAR's O: the radar screen, one red searchlight on it
function radar(x, cx, cy, r) {
  lit(x, '#2dff7a', r * 0.45, () => disc(x, cx, cy, r * 0.95, '#06351c'));
  x.save(); x.beginPath(); x.arc(cx, cy, r * 0.95, 0, Math.PI * 2); x.clip();
  const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, '#1c8a4c'); g.addColorStop(1, '#06351c'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2);
  for (const [c, a0, a1] of [['rgba(120,255,170,0.95)', -0.5, -0.12], ['rgba(120,255,170,0.35)', -0.86, -0.5]]) { x.fillStyle = c; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, r, Math.PI * a0, Math.PI * a1); x.closePath(); x.fill(); }
  x.strokeStyle = 'rgba(150,255,190,0.7)'; x.lineWidth = r * 0.07; x.beginPath(); x.arc(cx, cy, r * 0.5, 0, Math.PI * 2); x.stroke(); x.restore();
  lit(x, '#ff3b4e', r * 0.3, () => disc(x, cx - r * 0.34, cy + r * 0.36, r * 0.24, '#ff4a5c'));
  x.lineWidth = r * 0.13; x.strokeStyle = '#d9ffe6'; x.beginPath(); x.arc(cx, cy, r * 0.91, 0, Math.PI * 2); x.stroke();
}
// BOT BLITZ's O: the leader's white helmet, his one cyan eye, an antenna
function helmet(x, cx, cy, r) {
  const w = r * 1.12, h = r * 0.92, y = cy + r * 0.06, top = y - h;
  x.fillStyle = '#dfe8ff'; x.fillRect(cx - r * 0.09, top - r * 0.26, r * 0.18, r * 0.4); lit(x, '#22d3f5', r * 0.3, () => disc(x, cx, top - r * 0.3, r * 0.2, '#22d3f5'));
  x.fillStyle = '#2f66ff'; for (const s of [-1, 1]) { x.beginPath(); x.roundRect(cx + s * w - r * 0.16, y - r * 0.3, r * 0.32, r * 0.6, r * 0.12); x.fill(); }
  lit(x, 'rgba(120,170,255,0.9)', r * 0.35, () => { x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(cx - w, top, w * 2, h * 2, [r * 0.9, r * 0.9, r * 0.55, r * 0.55]); x.fill(); });
  x.fillStyle = '#071a5c'; x.beginPath(); x.roundRect(cx - w * 0.78, y - r * 0.5, w * 1.56, r, r * 0.42); x.fill();
  lit(x, '#22d3f5', r * 0.45, () => disc(x, cx, y, r * 0.36, '#6fefff'));
}
// one letter's own ink exactly in the box l, t, w, h (every letter of a row shares its top + bottom); no glow = a flat letter
function glyphBox(x, c, l, t, w, h, col, glow) {
  const m = ink(x, F(FAMB, 100), c); x.save();
  if (glow) { x.shadowColor = glow; x.shadowBlur = h * 0.12; }
  let put;
  if (c === 'L') { const q = h * 0.05; x.beginPath(); x.roundRect(l, t, w * 0.4, h, q); x.roundRect(l, t + h * 0.73, w, h * 0.27, q); put = () => x.fill(); }
  else { const ax = w / m.w, ay = h / m.h; x.translate(l + m.l * ax, t + m.a * ay); x.scale(ax, ay); x.font = F(FAMB, 100); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; put = () => x.fillText(c, 0, 0); }
  if (glow) { x.fillStyle = glow; put(); put(); }
  x.shadowColor = 'transparent'; x.fillStyle = col; put(); x.restore();
}
/** THE GAME FACES (the owner's list, Dec 20 11:47 am) — each (x, w, h) in the face's own pixels */
const GAMES = {
  // BORDERLINE — BORDER (green) over LINE (blue), the O in BORDER is the globe (Ben's design, Dec 25)
  borderline(x, w, h) {
    field(x, w, h, '#03060f', '#071022');
    const fam = 'NSB Block', padX = w * 0.045, padY = h * 0.07, gap = h * 0.055, W = w - padX * 2, H = (h - padY * 2 - gap) / 2, font = F(fam, 100);
    // the block face's L has a hook that reads as a U when it is wide: a plain one
    const ell = (l, b, lw, lh, blur, col, glow) => { const q = lh * 0.05; x.save(); x.beginPath(); x.roundRect(l, b - lh, lw * 0.4, lh, q); x.roundRect(l, b - lh * 0.27, lw, lh * 0.27, q); x.shadowColor = glow; x.shadowBlur = blur; x.fillStyle = glow; x.fill(); x.fill(); x.shadowBlur = 0; x.shadowColor = 'transparent'; x.fillStyle = col; x.fill(); x.fillStyle = 'rgba(255,255,255,0.18)'; x.fill(); x.restore(); };
    // one word, letter by letter, as tall as H and as wide as W; `earth` = the letter the globe stands for
    const word = (text, base, col, glow, earth) => {
      const ms = [...text].map(c => ink(x, font, c)), a = Math.max(...ms.map(m => m.a)), px = (H / a) * 100, k = px / 100, g = px * 0.055, globe = H * 1.06;
      const ws = ms.map((m, i) => (i === earth ? 0 : m.w * k)), free = W - g * (ms.length - 1) - (earth >= 0 ? globe : 0), sx = Math.min(1.6, free / ws.reduce((s, v) => s + v, 0));
      let lx = w / 2 - (ws.reduce((s, v) => s + v, 0) * sx + g * (ms.length - 1) + (earth >= 0 ? globe : 0)) / 2;
      [...text].forEach((c, i) => {
        if (i === earth) { world(x, lx + globe / 2, base - H / 2, globe / 2); lx += globe + g; return; }
        if (c === 'L') { ell(lx, base, ws[i] * sx, H, px * 0.1, col, glow); lx += ws[i] * sx + g; return; }
        neon(x, fam, px, c, lx + ws[i] * sx / 2, base, col, glow, { blur: px * 0.1, sx, core: 'rgba(255,255,255,0.18)' }); lx += ws[i] * sx + g;
      });
    };
    word('BORDER', padY + H, '#6dfca6', '#1fbf62', 1); word('LINE', padY + H * 2 + gap, '#86c2ff', '#2f8dff', -1);
  },
  // SIDEWAYS — a racing italic, slanted, #a874ff lit (#7614f5 glow), one slanted speed line under it
  sideways(x, w, h) {
    field(x, w, h, '#05030c', '#0b0618');
    const r = oneLine(x, w, h, 'NSB Racing', 'SIDEWAYS', '#c6a2ff', '#7614f5', { slant: 0.2, below: 0.2, core: 'rgba(168,116,255,0.55)' });
    const y = r.bottom + (h - r.bottom) * 0.42, t = Math.max(2, h * 0.055), x0 = r.left + (r.right - r.left) * 0.06, x1 = r.right - (r.right - r.left) * 0.02, k = t * 0.2 / 0.055 * 0.04;
    x.save(); x.shadowColor = '#7614f5'; x.shadowBlur = t * 1.6; x.fillStyle = '#a874ff';
    x.beginPath(); x.moveTo(x0 + t * 1.2 + k, y - t / 2); x.lineTo(x1, y - t / 2); x.lineTo(x1 - t * 1.2, y + t / 2); x.lineTo(x0 - k, y + t / 2); x.closePath(); x.fill(); x.restore();
    x.fillStyle = 'rgba(255,255,255,0.45)'; x.fillRect(x0 + t, y - t * 0.15, (x1 - x0) * 0.8, Math.max(1, t * 0.3));
  },
  // FREEFALL — FREE (#ff4fa8) over FALL (#27e0e6) in a chunky block face; FALL's letters step DOWN one after another (falling)
  freefall(x, w, h) { field(x, w, h, '#05030c', '#0a0616'); stacked(x, w, h, 'NSB Block', 'FREE', 'FALL', '#ff7fc0', '#ff4fa8', '#7ff3f6', '#27e0e6', { step: 0.1, gap: 0.04, core: 'rgba(255,255,255,0.18)' }); },
  // HIGH RISE — HIGH (#ff4fd8) over RISE (#36c9ff): the neon-tube line face did not read at real size (refine round 1) → a bold face, the same two-tone
  highrise(x, w, h) { field(x, w, h, '#05030c', '#0a0616'); stacked(x, w, h, 'NSB Deco', 'HIGH', 'RISE', '#ff86e6', '#ff4fd8', '#8fe0ff', '#36c9ff', { gap: 0.03, core: 'rgba(255,255,255,0.18)' }); },
  // JAYWALK — a chunky block face in #ff4252, a short white crosswalk stripe row under it (only where it costs the name no size)
  jaywalk(x, w, h) {
    field(x, w, h, '#05030c', '#0b0510');
    const r = oneLine(x, w, h, 'NSB Heavy', 'JAYWALK', '#ff6e7b', '#ff4252', { below: 0.22, core: 'rgba(255,255,255,0.15)' });
    const n = 7, sw = (r.right - r.left) * 0.62 / (n * 2 - 1), y = r.bottom + (h - r.bottom) * 0.3, sh = Math.max(2, (h - r.bottom) * 0.34), x0 = w / 2 - (sw * (n * 2 - 1)) / 2;
    x.save(); x.shadowColor = 'rgba(255,255,255,0.7)'; x.shadowBlur = sh * 0.5; x.fillStyle = '#f4f1ff';
    for (let i = 0; i < n; i++) x.fillRect(x0 + i * sw * 2, y, sw, sh);
    x.restore();
  },
  // HOLD'EM — a saloon / western face in #ff5a64 (#ff1f3d glow), four small gold suits ♠♥♣♦ (#ffd84a) under it
  holdem(x, w, h) {
    field(x, w, h, '#06030a', '#0e0508');
    const r = oneLine(x, w, h, 'NSB Western', 'HOLD’EM', '#ff7a82', '#ff1f3d', { below: 0.24, core: 'rgba(255,255,255,0.12)' });
    const s = Math.min((h - r.bottom) * 0.62, (r.right - r.left) * 0.13), cy = r.bottom + (h - r.bottom) * 0.5, gap = s * 1.25, cx0 = w / 2 - gap * 1.5;
    x.save(); x.shadowColor = '#ffb000'; x.shadowBlur = s * 0.45; x.fillStyle = '#ffd84a';
    ['spade', 'heart', 'club', 'diamond'].forEach((k, i) => SUIT[k](x, cx0 + i * gap, cy, s));
    x.restore();
  },
  // COAST CLEAR: COAST (deep orange) over CLEAR (gold), the O of COAST is the radar (Ben's pick, Dec 26)
  ccsolo(x, w, h) {
    field(x, w, h, '#030711', '#061226');
    const padX = w * 0.045, padY = h * 0.07, gap = h * 0.055, W = w - padX * 2, H = (h - padY * 2 - gap) / 2;
    wordRow(x, 'COAST', padX, W, H, padY + H, '#ff6a00', '#ff3d00', { i: 1, w: 1.06, draw: (cx, b) => radar(x, cx, b - H / 2, H * 0.53) });
    wordRow(x, 'CLEAR', padX, W, H, padY + H * 2 + gap, '#ffd21f', '#ffa200');
  },
  // BOT BLITZ: BOT (white) over BLITZ (electric blue), the O is the leader's helmet (Ben's pick, Dec 26)
  botblitz(x, w, h) {
    field(x, w, h, '#03040f', '#060a24');
    const padX = w * 0.045, top = h * 0.1, bot = h * 0.07, gap = h * 0.055, W = w - padX * 2, all = h - top - bot - gap, H1 = all * 0.55, H2 = all - H1;
    wordRow(x, 'BOT', padX, W, H1, top + H1, '#ffffff', '#4d8dff', { i: 1, w: 1.34, draw: (cx, b) => helmet(x, cx, b - H1 / 2, H1 / 2) });
    wordRow(x, 'BLITZ', padX, W, H2, h - bot, '#0f55ff', '#0036ff', null, 1.8);
  },
  // GLOW WORDS: GLOW lit in lime, WORDS dark on the machine's five lit pink pads (Ben's pick, Dec 26)
  glowany(x, w, h) {
    field(x, w, h, '#040602', '#0a1004');
    const padX = w * 0.045, padY = h * 0.07, W = w - padX * 2, g = w * 0.013, s = (W - g * 4) / 5, ph = h * 0.42, H = h - padY * 2 - ph - h * 0.05, t = h - padY - ph;
    const ms = [...'GLOW'].map(c => ink(x, F(FAMB, 100), c).w), gk = H * 0.055, k = (W - gk * 3) / ms.reduce((a, v) => a + v, 0);
    let lx = padX; [...'GLOW'].forEach((c, i) => { glyphBox(x, c, lx, padY, ms[i] * k, H, '#d5ff2e', '#8fe000'); lx += ms[i] * k + gk; });
    [...'WORDS'].forEach((c, i) => {
      const l = padX + i * (s + g);
      lit(x, '#ff2fc0', ph * 0.18, () => { x.fillStyle = '#ff7fdf'; x.beginPath(); x.roundRect(l, t, s, ph, ph * 0.07); x.fill(); });
      glyphBox(x, c, l + s * 0.1, t + ph * 0.13, s * 0.8, ph * 0.74, '#1c0314');
    });
  },
};
/** THE CHAMPION's FIVE STYLES (the owner's list): [board top, board mid, frame, CONGRATS font, its colour, its glow, name font, name colour, name glow, opts] */
const CHAMP = [
  { top: '#07040f', mid: '#0c0718', frame: '#ff4fd8', cf: 'NSB Block', cc: '#ff86e6', cg: '#ff4fd8', nf: 'NSB Block', nc: '#dff6ff', ng: '#0096ff' },
  { top: '#05060d', mid: '#091019', frame: '#ff4fa8', cf: 'NSB Sleek', cc: '#7ff3f6', cg: '#27e0e6', nf: 'NSB Sleek', nc: '#e8fdff', ng: '#00b3c0', nb: 0.055 },
  { top: '#14062a', mid: '#1f0b3d', frame: '#a46bff', cf: 'NSB Round', cc: '#e2d0ff', cg: '#a46bff', nf: 'NSB Inline', nc: '#ffd84a', ng: '#ffb000' },
  { top: '#030805', mid: '#06120a', frame: '#3dff8a', cf: 'NSB Techno', cc: '#9dffc2', cg: '#3dff8a', nf: 'NSB Techno', nc: '#ffffff', ng: '#3dff8a' },
  { top: '#1a0802', mid: '#2a0f04', frame: '#ff9a2e', cf: 'NSB Racing', cc: '#ffc98a', cg: '#ff9a2e', nf: 'NSB Stencil', nc: '#ff8aa4', ng: '#ff3b6b', cslant: 0.16 },
];
/** a run spread across `width` (its letters spaced evenly — a small line that still spans the face) */
function spread(x, fam, px, text, cx, base, width, col, glow, o = {}) {
  x.font = F(fam, px);
  const ch = [...text], ws = ch.map(c => x.measureText(c).width), tw = ws.reduce((a, v) => a + v, 0), gap = ch.length > 1 ? Math.max(0, (width - tw) / (ch.length - 1)) : 0;
  let lx = cx - (tw + gap * (ch.length - 1)) / 2;
  ch.forEach((c, i) => { neon(x, fam, px, c, lx + ws[i] / 2, base, col, glow, o); lx += ws[i] + gap; });
}
/** a champion's face: CONGRATS one small full-width line over the NAME huge; the name's glow SOFTER + falling DOWNWARD (it never lights CONGRATS) */
function champFace(x, w, h, style, name) {
  const S = CHAMP[((style % 5) + 5) % 5], t = Math.max(1.5, h * 0.022);
  field(x, w, h, S.top, S.mid);
  frame(x, w, h, S.frame, t);
  const inX = t * 3.2 + w * 0.03, innerW = w - inX * 2, top0 = t * 3.2 + h * 0.05, bot0 = h - t * 3.2 - h * 0.04, availH = bot0 - top0;
  // THE NAME first (it is the face): 90 % of the inner width, as tall as the rest allows — its downward glow's reach kept inside the frame
  const r = ink(x, F(S.nf, 100), name).h / 100, reach = 0.24, nRoom = availH * 0.7;
  const npx = Math.min(fitPx(x, S.nf, name, innerW * 0.94, availH), nRoom / (r + reach));
  const nm = ink(x, F(S.nf, npx), name), sy = Math.max(1, Math.min(SY_CHAMP, (nRoom - npx * reach) / Math.max(1, nm.h))), nH = nm.h * sy;
  // CONGRATS: small (≤ 24 % of the face, ≤ 62 % of the name's drawn height), its letters spread across the inner width
  const cH = Math.min(availH * 0.24, nH * 0.62), cpx = fitPx(x, S.cf, 'CONGRATS', innerW * 0.9, cH, S.cslant || 0), cm = ink(x, F(S.cf, cpx), 'CONGRATS');
  const gap = Math.max(availH * 0.07, cpx * 0.28), glowD = npx * reach, block = cm.h + gap + nH + glowD, y0 = top0 + Math.max(0, (availH - block) / 2);
  const cBase = y0 + cm.a, nBase = cBase + cm.d + gap + nm.a * sy;
  spread(x, S.cf, cpx, 'CONGRATS', w / 2, cBase, innerW * 0.9, S.cc, S.cg, { blur: cpx * 0.24, slant: S.cslant || 0, core: 'rgba(255,255,255,0.25)' });
  neon(x, S.nf, npx, name, w / 2, nBase, S.nc, S.ng, { blur: npx * 0.12, down: true, sy, bold: S.nb || 0, core: 'rgba(255,255,255,0.2)' });
}

// ---- THE BAKE: one canvas per face + pixel size (+ the champion's name) — the board copies it
const FACE_CACHE = new Map();
const CACHE_MAX = 24;
/** a face baked at w × h px → its canvas (null before its fonts are in: never a fallback font) */
export function faceCanvas(id, w, h, champ = champRec) {
  const W = Math.max(8, Math.min(2400, Math.round(w))), H = Math.max(8, Math.min(1400, Math.round(h)));
  const champId = isChampId(id), nm = champId ? champName(champ && champ.n) : '';
  if (champId ? !CHAMP_FAM.every(f => loaded.has(f)) : !facesReady()) return null;
  const k = `${id}|${W}|${H}|${nm}`;
  let cv = FACE_CACHE.get(k);
  if (cv) { FACE_CACHE.delete(k); FACE_CACHE.set(k, cv); return cv; }
  if (typeof document === 'undefined') return null;
  cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = safeCtx(cv); if (!x) return null;
  x.save(); x.beginPath(); x.rect(0, 0, W, H); x.clip();   // (every glyph + its glow INSIDE the face)
  if (champId) champFace(x, W, H, Number(id.slice(CHAMP_PRE.length)) || 0, nm);
  else if (GAMES[id]) GAMES[id](x, W, H);
  else { x.fillStyle = '#05030a'; x.fillRect(0, 0, W, H); }
  x.restore();
  FACE_CACHE.set(k, cv);
  while (FACE_CACHE.size > CACHE_MAX) { const [k0, c0] = FACE_CACHE.entries().next().value; FACE_CACHE.delete(k0); c0.width = c0.height = 0; }
  return cv;
}
/** the faces this module draws (a game face per GAMES row id it knows — tests/trivision.test.mjs: every game with a day on the roof has one; BOT BLITZ + GLOW WORDS wait for theirs) */
export const FACE_IDS = Object.freeze(Object.keys(GAMES));
/** signs.js#setFacePainter's painter: the face into the board's rect R (screen pt), at the context's own pixel scale */
export function paintFace(id, x, R) {
  const T = x.getTransform ? x.getTransform() : { a: 1, b: 0, c: 0, d: 1 }, sx = Math.hypot(T.a, T.b) || 1, sy = Math.hypot(T.c, T.d) || 1;
  const cv = faceCanvas(id, R.w * sx, R.h * sy);
  if (!cv) { x.fillStyle = '#05030a'; x.fillRect(R.x, R.y, R.w, R.h); return; }
  x.drawImage(cv, R.x, R.y, R.w, R.h);
}
