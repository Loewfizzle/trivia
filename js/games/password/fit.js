// THE PASSWORD — THE FIT (THE LOOK REDO — the owner, Dec 19; docs/password.md "THE LOOK REDO"). PURE: the screen's size → where the painted
// composition sits. The composition = the approved still, 430 × 932 pt (a picture px / 3 = 1 pt at scale 1). At 430 × 932 + 390 × 844 the screen
// IS the still, scaled. A SHORTER visible area (Safari with its bars): the scene + the panel anchored UP (the TOP GROUP), the plate + the keypad
// anchored DOWN (the BOTTOM GROUP); what gives, in order: (1) the painted door between them (down to the door tag + its margins), (2) the door
// under the plate (down to the home bar), (3) the calm top over the name plate (down to the status bar); then (4) the whole composition scales
// down EVENLY. Never a crop of the panel, the plate or a key. A TALLER screen: the picture scales up to cover (its sides may go past the
// screen's, never into the plate), then the door gives the other way (a little), then the composition is centred. A WIDER screen / a desktop:
// the composition at PHONE size (scale ≤ 1), centred; the sides = the same picture, scaled to cover, blurred (scene.js).
// ONE FIT FOR ALL FOUR PICTURES (the binding one: THE BACK ROOM by night since BIGGER TILES, Dec 20 — its panel's foot is the lowest, 90 px
// over the plate): the keypad never changes size or place at THE DOOR REVEAL or a look switch — only the painting, the tiles + the tag move.
//   fitOf({ W, H, safeT, safeB }) → { s, ox, topOff, botOff, W, H, tagH, tagFont, tagW, give, grow, band }
//     s       px a pt (the composition is 430·s wide)        ox      its left edge on the screen
//     topOff  the screen y of the picture's top, TOP GROUP    botOff  the same for the BOTTOM GROUP (= topOff − the give)
//   (by day: dayScene(fit) · trayOf(fit) · tagBoxOf(fit, pic))
//   tagOf(fit, pic) → { y, F, P } · seamOf(fit, pic) → [a, b] (the bottom layer's blend, screen y) · sizesOf(fit) → the tile + key sizes (pt)
import { PICS, PLATE, KEYS, PX_PT } from './art.js';

export const COMP_W = 430, COMP_H = 932;
export const PLATE_TOP = PLATE.y / PX_PT, PLATE_BOT = (PLATE.y + PLATE.h) / PX_PT;
export const PLATE_L = PLATE.x / PX_PT, PLATE_R = (PLATE.x + PLATE.w) / PX_PT;
// (THE JAPANESE MORNING, Dec 27: fixed numbers, no longer read off the pictures. The day's board stands higher; the fit, so the keypad, stays where it was)
const FOOT = 1923 / PX_PT;         // the lowest panel foot (THE BACK ROOM by night)
const PLAQUE = 148 / PX_PT;        // the highest name plate
// THE DOOR TAG (the redo2 stills — BIGGER TILES, Dec 20: 73 px tall, 666 px wide (the back room's 651), the text's cap height 28 px = 9.33 pt
// at 430 → Chakra Petch 700 (cap 0.70 em) at 13.33 pt, which spans the still's line): its text never under 13 pt (the owner) — so it stops
// shrinking there
export const TAG_H = 73 / PX_PT, TAG_FONT = 28 / PX_PT / 0.7, TAG_MIN_FONT = 13, TAG_W = { front: 666 / PX_PT, back: 651 / PX_PT };
export const TAG_GAP = 2;          // the tag's least margin to the panel above + the plate below (screen px — the back room by night's still: 8–9 px = 3 pt)
export const EDGE = 2;             // the least room over the name plate (under the status bar) + under the plate (over the home bar)
export const SIDE = 6;             // a taller screen's cover may push the picture past the screen's sides — never closer than this to the plate

// (at the 13-pt floor the tag stays as wide as its line needs but no taller than 1.7 × its text — the still's own is 2×)
const tagSize = s => { const f = Math.max(TAG_FONT * s, TAG_MIN_FONT), k = f / TAG_FONT; return { tagFont: f, tagH: Math.max(TAG_H * s, f * 1.7), k }; };

export function fitOf({ W, H, safeT = 0, safeB = 0 }) {
  W = Math.max(1, W); H = Math.max(1, H);
  const sW = Math.min(1, W / COMP_W);
  // a taller screen: cover (scale up to its height), never wider than the plate + SIDE each side allows, never past phone size
  const sCover = Math.min(1, H / COMP_H, (W - 2 * SIDE) / (PLATE_R - PLATE_L));
  let s = Math.max(sW, Math.min(sCover, H / COMP_H));
  const mT = safeT + EDGE, mB = safeB + EDGE;
  const need = (sx, { tagH } = tagSize(sx)) => ({
    gap: sx * (PLATE_TOP - FOOT) - (tagH + 2 * TAG_GAP),                 // (1) the door between the panel + the plate
    bot: sx * (COMP_H - PLATE_BOT) - mB,                                  // (2) the door under the plate
    top: sx * PLAQUE - mT,                                                // (3) the calm top over the name plate
  });
  let topOff = 0, give = 0, grow = 0, band = 0;
  // the name plate never under the status bar (the home-screen app's inset — a notch / an island sits there): where the still's own top would
  // put it a hair under (THE BACK ROOM by day at 390 × 844: 2.3 pt), the top group comes down that far — the door between pays for it
  const shift = Math.max(0, safeT - s * PLAQUE);
  const over = COMP_H * s - H + shift;
  if (over > 0) {
    let g = need(s), left = over;
    const take = n => { const t = Math.max(0, Math.min(left, n)); left -= t; return t; };
    const tGap = take(g.gap), tBot = take(g.bot), tTop = take(g.top);
    if (left > 0.01) {
      // (4) EVENLY: the least stack — the name plate at mT, the door tag at its least, the plate at mB
      const stack = sx => mT + sx * (FOOT - PLAQUE) + tagSize(sx).tagH + 2 * TAG_GAP + sx * (PLATE_BOT - PLATE_TOP) + mB;
      let lo = 0.2, hi = s;
      for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (stack(m) <= H) lo = m; else hi = m; }
      s = lo; g = need(s);
      topOff = mT - s * PLAQUE;
      const botOffPlate = H - mB - s * PLATE_BOT;
      give = topOff - botOffPlate;
    } else {
      // the top group rises by (3); the plate's foot sits at the screen's foot less what (2) left of the door under it
      topOff = shift - tTop;
      const botOffPlate = shift - over + tBot;
      give = topOff - botOffPlate;   // (= what the door between gave, (1))
      void tGap;
    }
  } else if (over < 0) {
    // a taller screen than the cover reached: the door between grows a little (the blend has room: each layer's own panel / plate stays hidden),
    // then the composition is centred (the blurred picture above + below it)
    const room = -over;
    const g = need(s);
    grow = Math.min(room, Math.max(0, (g.gap + 2 * TAG_GAP) / 2 - TAG_GAP));
    band = (room - grow) / 2;
    topOff = band + shift; give = -grow;
  }
  const botOff = topOff - give;
  const t = tagSize(s);
  return { s, ox: (W - COMP_W * s) / 2, topOff, botOff, W, H, safeT, safeB, give, grow, band, tagH: t.tagH, tagFont: t.tagFont, tagK: t.k };
}

// ---- THE JAPANESE MORNING (the day look, Dec 27 — docs/password.md): the same fit; the scene, the key tray + the tag have their own numbers
/** a phone's screen (its scene covers it edge to edge); wider = the scene at phone size with blurred sides */
export const PHONE_W = 520;
/** THE DAY'S SCENE: top at 0, covering the screen → { c, x, w, h, wide } (c = css px a pt of the painting) */
export function dayScene(fit) {
  const wide = fit.W > PHONE_W, c = Math.max(wide ? fit.s : fit.W / COMP_W, fit.H / COMP_H);
  return { c, x: (fit.W - COMP_W * c) / 2, w: COMP_W * c, h: COMP_H * c, wide };
}
export const TRAY_TOP = 2010.4 / PX_PT;   // (its gold line, just over the keys: screen-1's 626.5 px of 402 wide)
/** THE KEY TRAY: from its gold line to the foot of the screen, as wide as the scene → { x, y, w, h } */
export function trayOf(fit) {
  const d = dayScene(fit), y = fit.botOff + TRAY_TOP * fit.s;
  return { x: d.wide ? d.x : 0, y, w: d.wide ? d.w : fit.W, h: fit.H - y };
}
// (the tag's text by day = the approved screens' 14 px of 402 wide; its box 28 px tall; the end's one long line needs a wider one)
export const TAG_DAY = { h: 90 / PX_PT, font: 14 * COMP_W / 402, front: 634 / PX_PT, back: 616 / PX_PT, end: 720 / PX_PT };
const isDay = name => String(name).endsWith('-day');
/** NORDHOUSE (Dec 30): a short page slides the WHOLE painting up, so the fire + the owl stay whole over the tray → picture px (the second limit: the painting still covers a tablet's foot) */
export function slideOf(fit) {
  const c = dayScene(fit).c;
  return Math.max(0, Math.min(Math.max(0, 2010 - trayOf(fit).y / c * PX_PT), COMP_H * PX_PT - fit.H / c * PX_PT));
}
/** NORDHOUSE: how much lower the sun rests so it stands clear of the BACK button (a short phone slides it up to there) → picture px, 66 at most (as low as the approved picture lets it sink) */
export function sunDownOf(fit) {
  const d = dayScene(fit), q = d.c / PX_PT, x = d.x + 204 * q - 32, y = (532 - slideOf(fit)) * q - (fit.safeT + 32), need = 72 * q + 20 + 4;   // (the button: 40 pt round 32, 32 under the safe edge)
  return Math.abs(x) >= need ? 0 : Math.max(0, Math.min(66, (Math.sqrt(need * need - x * x) - y) / q));
}
/** THE DOOR TAG's box on a picture: { w, h, font, front, back } — front / back = how much narrower word one's / two's is than the box (a scale across: the change lays nothing out); `T` = the day's look (themes.js) */
export function tagBoxOf(fit, name, { end = false, T = null } = {}) {   // (+ dx: how far right of the middle it stands on the back picture, in pt: a look whose picture has something the tag must not touch, `clear` = its right edge)
  if (!isDay(name)) return { w: TAG_W.front * fit.tagK, h: fit.tagH, font: fit.tagFont, back: TAG_W.back / TAG_W.front };
  const D = (T && T.tag) || TAG_DAY, wide = Math.max(D.front, D.back), F = (end && D.endFont) || D.font, font = Math.max(F * fit.s, (end && D.endMin) || TAG_MIN_FONT), k = font / F;
  const w = (end ? D.end : wide) * k, back = end ? 1 : D.back / wide, d = D.clear ? dayScene(fit) : null;
  const dx = d ? Math.max(0, d.x + D.clear * d.c / PX_PT + 3 - (fit.ox + (430 * fit.s - w * back) / 2)) : 0;
  return { w, h: Math.max(D.h * fit.s, font * 1.7), font, front: end ? 1 : D.front / wide, back, dx };
}

/** the door tag on a picture: centred in the door between the panel's foot (F) + the plate's top (P) where the still has it (the same share of
 *  the door above it), kept ≥ TAG_GAP from both */
export function tagOf(fit, name, T = null) {
  const p = (T ? T.pics : PICS)[name], s = fit.s;
  const F = fit.topOff + (p.foot / PX_PT) * s, P = fit.botOff + PLATE_TOP * s;
  const stillDoor = PLATE.y - p.foot - (p.tag[1] - p.tag[0]), share = stillDoor > 0 ? (p.tag[0] - p.foot) / stillDoor : 0.5;
  const th = isDay(name) ? tagBoxOf(fit, name, { T }).h : fit.tagH, room = P - F - th;
  const y = Math.min(P - TAG_GAP - th, Math.max(F + TAG_GAP, F + room * share));
  return { y, F, P };
}
/** the bottom layer's blend (screen y): it shows only below the panel's foot + is whole by the plate — the seam lies in the painted door */
export function seamOf(fit, name) {
  const { F, P } = tagOf(fit, name);
  const g = Math.max(0, fit.grow);
  const a = F + g + 2, b = Math.max(a + 1, P - g - 2);
  return [a + (b - a) * 0.15, a + (b - a) * 0.85];
}
/** the sizes a player sees (pt): the smallest lit tile over the four pictures, a key's face + its tap cell, the tag's text */
export function sizesOf(fit) {
  const s = fit.s, tiles = Object.values(PICS).map(p => Math.min(p.w, p.h) / PX_PT * s);
  // (a key's tap cell: half the gaps along its row; top to bottom a third of the plate — keypad.js#keyBoxes)
  return {
    tile: Math.min(...Object.values(PICS).map(p => p.w / PX_PT * s)), tileH: Math.min(...tiles),
    keyW: KEYS.w / PX_PT * s, keyH: Math.min(...KEYS.rows.map(r => r.h)) / PX_PT * s,
    cellW: KEYS.rows[0].pitch / PX_PT * s, cellH: PLATE.h / KEYS.rows.length / PX_PT * s,
    tagFont: fit.tagFont,
  };
}

// ---- THE END SCREEN (the owner, Dec 24 — docs/password.md "THE END SCREEN"): the result fills the panel, two wide keys on the plate.
/** SHARE + BACK TO THE DAILIES on the plate: stacked, one width, each ≥ 54 pt (a letter key's height where that is more), centred, the wood +
 *  its screws showing round them → { x, w, h, y: [y0, y1] } — px from the plate's top-left */
export function endKeysOf(fit, n = 2) {
  const s = fit.s, W = PLATE.w / PX_PT * s, H = PLATE.h / PX_PT * s;
  const h = Math.max(54, 66 * s), gap = Math.max(9, 13 * s), x = 27 * s, y0 = (H - n * h - (n - 1) * gap) / 2;
  return { x, w: W - 2 * x, h, y: Array.from({ length: n }, (_, i) => y0 + i * (h + gap)) };
}
export const END_LET = { title: 7.9, word: 14, line: 12 };   // (WELCOME IN / LOCKED OUT = 7.4 em wide + its glow · the least text sizes, pt)
/**
 * THE RESULT in a panel w × h px: the headline · the number (a crack) · the time's line · each door's grid + its word (· NOT RECORDED) — the squares
 * as big as the panel gives (a game's tile at most): the doors side by side, or one over the other where that makes the squares a quarter bigger
 * (short games) → { title, num, line, word, cell, gap, stack, door, under, pad, used }
 */
export function endFitOf({ w, h, s, rows, crack = true, rec = false }) {
  const pad = 9 * s, W = w - 2 * pad, H = h - 2 * pad, tile = 156 / PX_PT * s;
  const title = Math.min(W / END_LET.title, 32 * s), line = Math.max(END_LET.line, 13 * s), word = Math.max(END_LET.word, 15 * s);
  const gap = Math.max(2, 2.4 * s), under = Math.max(5, 6 * s), door = Math.max(12, 16 * s), space = Math.max(5, 7.5 * s);
  const n = rows.length, R = Math.max(1, ...rows), all = rows.reduce((a, b) => a + b, 0);
  let num = crack ? 42 * s : 0;
  const text = title * 1.05 + (crack ? num : 0) + line + (rec ? line + space : 0) + (crack ? 5 : 4) * space;   // (the room between, over + under the blocks)
  const side = Math.min(tile, (W - (n - 1) * door - n * 4 * gap) / (5 * n), (H - text - under - word - (R - 1) * gap) / R);
  const over = n > 1 ? Math.min(tile, (W - 4 * gap) / 5, (H - text - n * (under + word) - (n - 1) * space - (all - n) * gap) / all) : 0;
  const stack = over >= side * 1.25, cell = Math.floor(Math.max(8, stack ? over : side) * 10) / 10;
  const grids = stack ? all * cell + (all - n) * gap + n * (under + word) + (n - 1) * space : R * cell + (R - 1) * gap + under + word;
  // what is left goes to the number first (up to 1.7 x), then between the blocks (css: space-evenly)
  if (crack) num += Math.min(30 * s, Math.max(0, H - text - grids) * 0.5);
  return { title, num, line, word, cell, gap, stack, door, under, pad, space, used: text + grids, room: H };
}
/** NORDHOUSE's result, the owner's own sizes (pt of a 402-wide phone): the carved capitals 28, the guesses 56, GUESSES 13, the time + the words 17; the squares take what is left (a game's tile at most) */
export const NH_END = Object.freeze({ cap: 28, num: 56, label: 13, line: 17, word: 17 });
export function nhEndFitOf({ w, h, s, rows, crack = true, rec = false }) {
  const p = s * COMP_W / 402, pad = 6 * s, W = w - 2 * pad, H = h - 2 * pad, tile = 156 / PX_PT * s, gap = Math.max(2, 2.4 * s), under = 6 * s, door = 26 * s, space = (rows.length > 1 ? 11 : 15) * s;
  const n = Math.max(1, rows.length), R = Math.max(1, ...rows), title = NH_END.cap * p, num = crack ? NH_END.num * p : 0, line = NH_END.line * p, word = NH_END.word * p;
  const text = title + num * 0.8 + line + (rec ? 12 * p + space : 0) + (crack ? 5 : 4) * space;   // (a digit is 0.7 of its size tall: its line box is 0.8)
  const cell = Math.floor(Math.max(8, Math.min(tile, (W - (n - 1) * door - n * 4 * gap) / (5 * n), (H - text - under - word - (R - 1) * gap) / R)) * 10) / 10;
  return { title, num, line, word, label: NH_END.label * p, cell, gap, stack: false, door, under, pad, space, used: text + R * cell + (R - 1) * gap + under + word, room: H };
}
