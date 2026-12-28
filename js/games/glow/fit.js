// GLOW WORDS — THE PAD MACHINE: THE FIT (the owner, Dec 21 — docs/glow.md "THE PAD MACHINE"). PURE: the screen's size → where Grok's painted
// sampler sits and where every live part goes. The composition = the approved still: 430 × 932 pt (a picture px / 3 = 1 pt at scale 1).
// THE PAD RULE (the owner, hard — like COAST CLEAR's squares): no pad smaller, no gap narrower than today's tiles at ANY phone size
// (tests/fixtures/gl-pads-before.json · tests/glow-pad.test.mjs · tests/integration/gl-pads.mjs). The pads were RE-LAID in the art so the
// painting at the screen's width already meets it (pack.py); so the painting GIVES, never the pads:
//   a phone = the composition the screen's width (s = W / 430) — a screen taller than the still covers it (s = H / 932, the sides cropped);
//   the stack that must show = the machine (its top casing → its foot) between THE CORNERS' room (☰ / music, in the studio above it) and the
//   foot's margin; the studio above + the desk below are cut first; then, on a shorter screen, in order:
//   (1) THE PLATE squashes — the title plate's glass below its screws (a band of plain glass + plain casing: scaleY, never under PLATE.min)
//   (2) THE WINDOWS squash — the LCD + the score window between their rounded corners (straight bezels + glass: scaleY ≥ WIN.min)
//   (3) THE GRILLE goes — the band from the found strip's bezel to the bottom lip (the grille + the two bottom screws), whole or not at all
//       (taken, its surplus goes back to the squashes first, then to the studio)
//   (4) the whole machine scales down — only where nothing else is left (the rule's floor is today's — the tests check it, never this file)
// A desktop / an iPad (W > 520): the machine at its natural shape, as big as the height allows (at most S_CAP), centred; the sides = the same
// picture blurred (machine.js). ONE FIT FOR BOTH LOOKS (the board never moves at a look switch).
// Everything below in screen px (CSS px) unless named `u` (pt at scale 1 = picture px / 3).
//   fitOf({ W, H, safeT, safeB }) → { s, ox, top, sq: { plate, win }, grille, yOf(u), rect(box), board, pads, ... }
import { PADS, PAD, GAP, PX_PT, PIC_W, PIC_H } from './art.js';

/** an end card's own dimming over the painting (css/glow.css .gl-end) — the strip under a short page takes it too (the daily + ANY TIME: js/daily/foot.js#veiled) */
export const END_VEIL = Object.freeze({ night: [3, 4, 8, 0.58], day: [40, 28, 16, 0.42] });
export const COMP_W = PIC_W / PX_PT, COMP_H = PIC_H / PX_PT;   // 430 × 932
const NAT = PIC_W / 720 / PX_PT;                               // Grok's native px → u (0.59722)
const n2u = n => n * NAT;
export const MACHINE = Object.freeze({ top: n2u(198), foot: n2u(1468) });
export const CORNER = 55;                                      // the corners' room over the machine (the ‹ / music discs: safe-t + 11 … + 51, then air)
export const FOOT = 4;                                          // the least room under the machine (over the home bar / Safari's bar)
export const S_CAP = 1.2;                                       // a desktop / an iPad: the machine's largest scale (pads 97 pt)
// the bands that give (u): [from, to) + the least scale they keep
export const PLATE = Object.freeze({ from: n2u(262), to: n2u(308), min: 0.45 });
export const WIN = Object.freeze({ from: n2u(380), to: n2u(500), min: 0.55 });
export const GRILLE = Object.freeze({ from: n2u(1362), to: n2u(1426) });
const giveOf = b => (b.to - b.from) * (1 - b.min);
export const GIVE = Object.freeze({ plate: giveOf(PLATE), win: giveOf(WIN), grille: GRILLE.to - GRILLE.from });
const SPAN = MACHINE.foot - MACHINE.top;                        // the machine at scale 1 (u)
const u = v => v / PX_PT;                                       // picture px → u

/** the squash a need (u) asks of the two bands: the plate first, then the windows → { plate, win } scaleY (1 = none) */
function squash(need) {
  const p = Math.min(need, GIVE.plate), w = Math.min(Math.max(0, need - p), GIVE.win);
  return { plate: 1 - p / (PLATE.to - PLATE.from), win: 1 - w / (WIN.to - WIN.from) };
}
/** u (a row of the composition) → u on the machine as it is drawn (the squashes + the grille removed), before the scale + the offset */
function drawnU(y, sq, grille) {
  const band = (v, b, k) => (v <= b.from ? 0 : (Math.min(v, b.to) - b.from) * (1 - k));
  let d = band(y, PLATE, sq.plate) + band(y, WIN, sq.win);
  if (grille) d += y <= GRILLE.from ? 0 : y >= GRILLE.to ? GRILLE.to - GRILLE.from : y - GRILLE.from;
  return y - d;
}

export function fitOf({ W, H, safeT = 0, safeB = 0 }) {
  W = Math.max(1, W); H = Math.max(1, H);
  const wide = W > 520;
  const lo = safeT + CORNER, hi = H - safeB - FOOT, room = hi - lo;   // the machine's room (screen px)
  let s, sq = { plate: 1, win: 1 }, grille = false, give = 0;
  if (wide) s = Math.min(S_CAP, room / SPAN);
  else {
    s = Math.max(W / COMP_W, H / COMP_H);                               // the width (or a taller screen covers the still)
    const need = SPAN - room / s;                                        // u the machine must lose at this scale
    if (need > 0) {
      if (need <= GIVE.plate + GIVE.win) sq = squash(need);
      else if (need <= GIVE.plate + GIVE.win + GIVE.grille) { grille = true; sq = squash(Math.max(0, need - GIVE.grille)); }
      else { grille = true; sq = squash(GIVE.plate + GIVE.win); s = room / (SPAN - GIVE.plate - GIVE.win - GIVE.grille); }   // (4)
      give = need;
    }
  }
  const ox = (W - COMP_W * s) / 2;
  const mTop = drawnU(MACHINE.top, sq, grille), mFoot = drawnU(MACHINE.foot, sq, grille), mH = (mFoot - mTop) * s;
  // the vertical place: the still's own place (the composition's top at the screen's top) when it fits; else the machine moves up to its
  // foot's margin; never above the corners' room; a desktop centres it in the room
  let top;
  if (wide) top = lo + (room - mH) / 2 - mTop * s;
  else {
    top = Math.min(0, hi - mFoot * s);                                  // (the desk below goes first)
    if (H > COMP_H * s + 0.5) top = (H - COMP_H * s) / 2;               // (never: s covers — kept for a rounding)
    top = Math.max(top, lo - mTop * s);                                  // (the corners' room)
    top = Math.min(top, Math.max(0, hi - mFoot * s));
  }
  const yOf = y => top + drawnU(y, sq, grille) * s;                      // u → screen y
  const xOf = x => ox + x * s;                                           // u → screen x
  /** a box of the picture (picture px [x0, y0, x1, y1]) → screen px { x, y, w, h } */
  const rect = b => { const x = xOf(u(b[0])), y = yOf(u(b[1])); return { x, y, w: xOf(u(b[2])) - x, h: yOf(u(b[3])) - y }; };
  const pads = PADS.map(rect);
  // THE BOARD = the pads' grid + half a gap round it: 4 equal pitches each way (the hit zones' own box — play.js#hitTile, unchanged)
  const g = GAP / PX_PT * s, p0 = pads[0], p15 = pads[15];
  const board = { x: p0.x - g / 2, y: p0.y - g / 2, w: p15.x + p15.w + g / 2 - (p0.x - g / 2), h: p15.y + p15.h + g / 2 - (p0.y - g / 2) };
  return { W, H, safeT, safeB, wide, s, ox, top, sq, grille, give, yOf, xOf, rect, pads, board, pad: PAD / PX_PT * s, gap: g,
    machine: { y: yOf(MACHINE.top), foot: yOf(MACHINE.foot) }, framed: wide || ox > 0.5,
    // the painting's slices (u rows [a, b) → screen y + scaleY): machine.js draws each from the one picture
    slices: slicesOf(sq, grille).map(([a, b, k]) => ({ a, b, y: yOf(a), k: k * s })) };
}

/** the picture's horizontal slices for a fit: [from u, to u, scaleY] — the grille's band left out when it gives */
export function slicesOf(sq, grille) {
  const out = [[0, PLATE.from, 1], [PLATE.from, PLATE.to, sq.plate], [PLATE.to, WIN.from, 1], [WIN.from, WIN.to, sq.win]];
  if (grille) out.push([WIN.to, GRILLE.from, 1], [GRILLE.to, COMP_H, 1]);
  else out.push([WIN.to, COMP_H, 1]);
  return out;
}

/** the sizes a player sees (pt): the pad, its gap (the pads' own boxes on screen — tests/glow-pad.test.mjs) */
export function sizesOf(fit) {
  const P = fit.pads, w = Math.min(...P.map(p => p.w)), h = Math.min(...P.map(p => p.h));
  let gx = Infinity, gy = Infinity;
  for (let i = 0; i < 16; i++) { if (i % 4 < 3) gx = Math.min(gx, P[i + 1].x - (P[i].x + P[i].w)); if (i < 12) gy = Math.min(gy, P[i + 4].y - (P[i].y + P[i].h)); }
  return { pad: Math.min(w, h), gap: Math.min(gx, gy), padW: w, padH: h, gapX: gx, gapY: gy };
}
