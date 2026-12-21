// COAST CLEAR — THE RADAR: THE FIT (the owner, Dec 20 — docs/coastclear.md "THE RADAR"). PURE: the screen's size → where the painted console
// sits, where the board's squares go, where the live pieces go. The composition = the approved still, 430 × 932 pt (a picture px / 3 = 1 pt at
// scale 1). At 430 × 932 the screen IS the still.
// THE SQUARE RULE (the owner, hard): no square smaller — or its gap narrower — than the code before THE RADAR at any phone size
// (tests/fixtures/cc-squares-before.json · tests/cc-radar.test.mjs · tests/integration/cc-squares.mjs). So the painting GIVES, never the squares:
//   a phone = the composition the screen's width (s = W / 430) · the visible stack = the name plate's glass (TOP) → the button wells' foot
//   (BOT); the rim above + the vents below are cut first; then, on a shorter screen, in order:
//   (1) THE FACE's spare (the screen face is a touch taller than 12 rows of the width's squares) — a seam inside the face, under the board
//   (2) THE WELLS — a seam across each button well's opening, under its glass: the well grows shorter (its glass ≥ GLASS_MIN tall); the night
//       panel is painted in perspective (the wells' outer walls lean), so the slice under the seam narrows a touch (scaleX about the panel's
//       centre) and the outer walls meet the slice above without a step
//   (3) the squares shrink — only where nothing else is left (the rule's own floor is today's — checked by the tests, never here)
// A desktop / an iPad: the composition at most S_CAP (its squares ≥ today's 46), centred; the sides = the same picture, blurred (scene.js).
// ONE FIT FOR BOTH LOOKS: the board never moves at a look switch (the binding look per part: the day's name plate sits higher, the day's wells
// have less to give). Everything below in screen px (CSS px).
//   fitOf({ W, H, safeT, safeB }) → { s, ox, top, mid, bot: { night, day }, face, board: { x, y, c, g, w, h }, seamF, seamW, give, ... }
import { PICS, PX_PT } from './art.js';

export const COMP_W = 430, COMP_H = 932;
export const COLS = 9, ROWS = 12;
export const GAP = 2;                 // a square's gap (pt) — today's (never narrower)
export const INSET = 1.5;             // the board inside the screen face's glass (each side, pt)
export const EDGE = 2;                // the least room under the status bar / over the home bar (a screen WITH an inset)
export const S_CAP = 1.1;             // a desktop / an iPad: the console's largest scale (squares 47.2 pt — today's desktop 46)
export const GLASS_MIN = { night: 46, day: 44 };   // (2) a well's glass never shorter (pt at scale 1 — the tap area = the whole well)
export const TOP_KEEP = 3;            // the name plate's frame kept over its glass (pt)
export const FOOT_KEEP = 10 / PX_PT * 1.79;   // the well's lip kept under its opening (10 native px — the panel under it is the next thing cut)
const pt = v => v / PX_PT;
export const LOOKS = ['night', 'day'];
const F = PICS.night.face.map(pt);    // [x0, y0, x1, y1] — the same on both paintings (Grok's layout)
export const FACE = { x0: F[0], y0: F[1], x1: F[2], y1: F[3], w: F[2] - F[0], h: F[3] - F[1] };
/** each look's numbers in pt at scale 1 */
export const PART = Object.fromEntries(LOOKS.map(k => {
  const p = PICS[k], wl = p.wells.left.box.map(pt), wr = p.wells.right.box.map(pt);
  const wTop = Math.min(wl[1], wr[1]), wBot = Math.max(wl[3], wr[3]);
  return [k, { top: pt(p.top) - TOP_KEEP, wTop, wBot, wMid: (wTop + wBot) / 2, foot: wBot + FOOT_KEEP,
    give: Math.max(0, (wBot - wTop) - GLASS_MIN[k]) }];
}));
const TOP = Math.min(...LOOKS.map(k => PART[k].top));                 // the higher name plate (the day's)
const FOOT = Math.max(...LOOKS.map(k => PART[k].foot));               // the lower well foot (the night's)
export const SPAN = FOOT - TOP;                                       // the visible stack at scale 1 (pt)
/** the board's squares on a face `fw` × `fh` px wide / tall: the largest square (whole device px never asked — CSS px, fractional) */
export function squaresOf(fw, fh, g = GAP) {
  const cw = (fw - 2 * INSET - (COLS - 1) * g) / COLS, ch = (fh - 2 * INSET - (ROWS - 1) * g) / ROWS;
  return Math.min(cw, ch);
}
const boardH = (c, g = GAP) => ROWS * c + (ROWS - 1) * g + 2 * INSET;

/**
 * THE NIGHT PANEL's PERSPECTIVE (2): a slice of the painting moved UP by `give` pt (scale 1) under a seam at `seamY` (pt) — its outer walls (the
 * left well's left, the right well's right: lines through the traced corners) would step outward; a scaleX `f` about the panel's centre `cx`
 * brings them back onto the walls above. → { f, cx } (f = 1: no lean — the day)
 */
export function leanOf(look, give) {
  const p = PICS[look];
  if (!(give > 0)) return { f: 1, cx: COMP_W / 2 };
  const L = p.wells.left, R = p.wells.right;
  // a wall as x = k y + c (pt): from the traced path's corners (the box's own left / right at its top + its foot)
  const wall = (w, side) => {
    const [x0, y0, x1, y1] = w.box.map(pt), pts = w.path.match(/-?\d+(\.\d+)?/g).map(Number);
    // the path's corner controls (Q points): top-left, top-right, bottom-right, bottom-left (pack.py#quad_path) — picture px from the box
    const q = i => ({ x: x0 + pt(pts[i * 6 + 2]), y: y0 + pt(pts[i * 6 + 3]) });
    const a = side === 'l' ? q(0) : q(1), b = side === 'l' ? q(3) : q(2);
    const k = (b.x - a.x) / (b.y - a.y);
    return y => a.x + k * (y - a.y);
  };
  const lw = wall(L, 'l'), rw = wall(R, 'r'), cx = COMP_W / 2;
  const seam = PART[look].wMid;
  // the slice under the seam is the painting from seam + give/2 down, drawn from seam − give/2: f maps its wall onto the wall above
  const fOf = w => { const up = w(seam - give / 2), lo = w(seam + give / 2); return Math.abs(lo - cx) > 1 ? (up - cx) / (lo - cx) : 1; };
  return { f: (fOf(lw) + fOf(rw)) / 2, cx };
}

export function fitOf({ W, H, safeT = 0, safeB = 0 }) {
  W = Math.max(1, W); H = Math.max(1, H);
  const wide = W > 520;
  const mT = safeT > 0 ? safeT + EDGE : 0, mB = safeB + EDGE;
  const A = H - mT - mB;
  // the scale: a phone = its width; a desktop / an iPad = the whole stack at its natural size (at most S_CAP)
  let s = wide ? Math.min(S_CAP, A / SPAN) : W / COMP_W;
  const ox = (W - COMP_W * s) / 2;
  const faceW = FACE.w * s;
  const g = GAP;
  const cW = squaresOf(faceW, Infinity, g);                            // the width's square
  const faceNat = FACE.h * s;
  const spare = Math.max(0, faceNat - boardH(cW, g));                  // (1)
  const need = SPAN * s;
  const lo = mT - TOP * s;                                              // the picture's top with the name plate's glass at mT
  let top, giveFace = 0, giveSq = 0;
  if (wide) top = lo + Math.max(0, (A - need) / 2);
  else if (A >= need) top = Math.min(Math.max(0, lo), H - mB - FOOT * s);   // the still's own place when it fits (430 × 932: 0)
  else {
    // a shorter screen: the name plate up at mT, the foot down at H − mB; (1) the face's spare, (2) the wells, (3) the squares
    top = lo;
    giveFace = Math.min(need - A, spare);
    giveSq = Math.max(0, ...LOOKS.map(k => top - giveFace + (PART[k].foot - PART[k].give) * s - (H - mB)));
  }
  const faceTop = top + FACE.y0 * s;
  const faceH = faceNat - giveFace - giveSq;
  const mid = top - giveFace - giveSq;                                  // the MID slice (the face's foot → the wells' seam)
  const c = Math.min(cW, squaresOf(faceW, faceH, g));
  const bw = COLS * c + (COLS - 1) * g, bh = ROWS * c + (ROWS - 1) * g;
  const fx = ox + FACE.x0 * s;
  const board = { x: fx + (faceW - bw) / 2, y: faceTop + (faceH - bh) / 2, c, g, w: bw, h: bh };
  // each look's BOTTOM slice: the wells give what that look must so its foot lands on the shared foot line
  const bot = {}, seamW = {};
  let giveWells = 0;
  for (const k of LOOKS) {
    const P_ = PART[k];
    const give = Math.min(Math.max(0, mid + P_.foot * s - (H - mB)), P_.give * s);   // (2) — this look's foot onto the foot line
    giveWells = Math.max(giveWells, give);
    const { f, cx } = leanOf(k, give / s);
    bot[k] = { y: mid - give, give, f, cx: ox + cx * s };
    seamW[k] = mid + P_.wMid * s - give / 2;
  }
  const seamF = faceTop + faceH / 2;
  return { s, ox, W, H, safeT, safeB, mT, mB, wide, top, mid, bot, seamF, seamW, face: { x: fx, y: faceTop, w: faceW, h: faceH }, board,
    give: { face: giveFace, wells: giveWells, squares: giveSq }, framed: wide || ox > 0.5 };
}

/** a rectangle of the TOP slice (the name plate, the windows, the lamps — picture px) → screen px */
export function topRect(fit, box) {
  const s = fit.s / PX_PT;
  return { x: fit.ox + box[0] * s, y: fit.top + box[1] * s, w: (box[2] - box[0]) * s, h: (box[3] - box[1]) * s };
}
/**
 * a button well's glass on screen (look, 'left' | 'right'): the traced outline with its upper corners on the MID slice and its lower corners on
 * that look's BOTTOM slice (moved up by the well's give + narrowed by its lean) → { x, y, w, h, d } — d = an SVG path in px from (x, y)
 */
export function wellOf(fit, look, side) {
  const w = PICS[look].wells[side], k = fit.s / PX_PT, b = fit.bot[look];
  const [x0, y0] = w.box;
  const n = w.path.match(/-?\d+(\.\d+)?/g).map(Number);
  const pts = [];
  for (let i = 0; i < n.length; i += 2) pts.push([x0 + n[i], y0 + n[i + 1]]);   // picture px
  const wMid = PART[look].wMid * PX_PT;
  const scr = ([x, y]) => (y <= wMid
    ? [fit.ox + x * k, fit.mid + y * k]
    : [b.cx + (fit.ox + x * k - b.cx) * b.f, b.y + y * k]);
  const S = pts.map(scr);
  const xs = S.map(p => p[0]), ys = S.map(p => p[1]);
  const X = Math.min(...xs), Y = Math.min(...ys);
  // the path's own shape: M a Q c b ×4 (pack.py#quad_path) — re-drawn in px from (X, Y)
  const f = p => `${(p[0] - X).toFixed(2)} ${(p[1] - Y).toFixed(2)}`;
  let d = '';
  for (let i = 0; i < 4; i++) { const [a, c, e] = [S[i * 3], S[i * 3 + 1], S[i * 3 + 2]]; d += `${i ? 'L' : 'M'}${f(a)} Q${f(c)} ${f(e)} `; }
  return { x: X, y: Y, w: Math.max(...xs) - X, h: Math.max(...ys) - Y, d: d + 'Z' };
}
/** the sizes a player sees (pt): the square, its gap, each look's glass height (the smaller well) */
export function sizesOf(fit) {
  const glass = Object.fromEntries(LOOKS.map(k => [k, Math.min(wellOf(fit, k, 'left').h, wellOf(fit, k, 'right').h)]));
  return { square: fit.board.c, gap: fit.board.g, glass };
}

// ---- THE END STACK (RADAR POLISH — the owner, Dec 20 late: "the end screen's board fills the screen face"): the result's stack — the headline
// (a clear's time on its row, the headline's size), the line, the finished harbor, NEXT HARBOR IN (+ NOT RECORDED, rarely) — centred on the
// screen face above the buttons; the harbor's squares as big as the room gives: at most the in-game square (so the in-game side margins at
// most), square, the in-game gap. Every size × the console's scale (css/coastclear.css reads the same numbers: --cc-end-*). The buttons' foot =
// SHARE then BACK TO THE DAILIES over the button panel down to the wells' foot (on a short screen it rises over the face's own foot).
export const END = Object.freeze({ pad: 6, title: 25, lh: 1.05, slack: 3, lineGap: 6, line: 12, mapGap: 9, nextGap: 9, next: 11, rec: 20, footGap: 8, FOOT_H: 2 * 48 + 10 + 16 });
/** fit → { cell, gap, top, bot, text, h (the stack), footTop, footBot } (pt) — rec: NOT RECORDED shows */
export function endFitOf(fit, { rec = false } = {}) {
  const { face: f, board: b, s } = fit, E = END;
  const wellsFoot = Math.max(...LOOKS.flatMap(k => ['left', 'right'].map(sd => { const q = wellOf(fit, k, sd); return q.y + q.h; }))) + 4 * s;
  const footBot = Math.min(fit.H - fit.mB, wellsFoot);
  const footTop = Math.min(f.y + f.h + 8 * s, footBot - E.FOOT_H);
  const top = f.y + E.pad * s, bot = Math.min(f.y + f.h, footTop - E.footGap * s) - E.pad * s;
  const text = (E.title * E.lh + E.slack + E.lineGap + E.line + E.mapGap + E.nextGap + E.next + (rec ? E.rec : 0)) * s;
  const cell = Math.max(8, Math.min(b.c, Math.floor(((bot - top - text - (ROWS - 1) * b.g) / ROWS) * 100) / 100));
  return { cell, gap: b.g, top, bot, text, h: text + ROWS * cell + (ROWS - 1) * b.g, w: COLS * cell + (COLS - 1) * b.g, footTop, footBot };
}
