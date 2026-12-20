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
//   tagOf(fit, pic) → { y, F, P } · seamOf(fit, pic) → [a, b] (the bottom layer's blend, screen y) · sizesOf(fit) → the tile + key sizes (pt)
import { PICS, PLATE, KEYS, PX_PT } from './art.js';

export const COMP_W = 430, COMP_H = 932;
export const PLATE_TOP = PLATE.y / PX_PT, PLATE_BOT = (PLATE.y + PLATE.h) / PX_PT;
export const PLATE_L = PLATE.x / PX_PT, PLATE_R = (PLATE.x + PLATE.w) / PX_PT;
const FOOT = Math.max(...Object.values(PICS).map(p => p.foot)) / PX_PT;          // the lowest panel foot (THE BACK ROOM by day)
const PLAQUE = Math.min(...Object.values(PICS).map(p => p.plaque)) / PX_PT;     // the highest name plate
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

/** the door tag on a picture: centred in the door between the panel's foot (F) + the plate's top (P) where the still has it (the same share of
 *  the door above it), kept ≥ TAG_GAP from both */
export function tagOf(fit, name) {
  const p = PICS[name], s = fit.s;
  const F = fit.topOff + (p.foot / PX_PT) * s, P = fit.botOff + PLATE_TOP * s;
  const stillDoor = PLATE.y - p.foot - (p.tag[1] - p.tag[0]), share = stillDoor > 0 ? (p.tag[0] - p.foot) / stillDoor : 0.5;
  const room = P - F - fit.tagH;
  const y = Math.min(P - TAG_GAP - fit.tagH, Math.max(F + TAG_GAP, F + room * share));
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
