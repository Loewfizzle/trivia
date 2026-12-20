// THE HERO-SPOT RULE (the owner, Nov 4 4:16 pm + Nov 5 — THE HERO-SPOT AUDIT, SHELL 2.0 B2): every slim strip's MAIN FEATURE sits in the
// MIDDLE → MIDDLE-RIGHT, clear of the stepped plate (left) + the tier gem (the bottom-right corner); the plate NEVER sits over a card's
// art element. PURE (no imports): each card with a focal element declares WHERE its effect draws it on the strip, as fractions of the
// strip [x, y, w, h] — the effect's own layout numbers (js/fx/<effect>.js, the strip branch), one box per element. A card whose art is a
// GROUND (flames, smoke, sheen, glitter, confetti, a material …) has no hero and is not listed. A NEW card with a focal element = its row.
// THE GIFT CARDS (SHELL 2.0 B2): their hero = the spec's face box (js/fx/gift-specs.js `hero`, art px) through the strip's own crop at the
// nominal strip size (358 × 64) — one source, the same numbers the CSS + the effect use.
// Checked: tests/shell-b2.test.mjs (the band + the gem's corner) + harbor-e2e/lobbyfix.mjs 'platefit' (the live plate at 390 / 402 / 430).
import { GIFT_SPECS } from '../fx/gift-specs.js';
import { OC_SPECS, OC_AH } from '../fx/oc-specs.js';
import { JW_SPECS, jwMap } from '../fx/jw-specs.js';
import { HI_SPECS } from '../fx/hi-specs.js';
import { FF_SPECS } from '../fx/ff-specs.js';
import { SW_SPECS } from '../fx/sw-specs.js';
import { BR_SPECS } from '../fx/br-specs.js';
import { ML_SPECS, mlMap } from '../fx/ml-specs.js';
import { GP_SPECS, gpMap } from '../fx/gp-specs.js';
import { PW_SPECS, PW_AH } from '../fx/pw-specs.js';
import { CC_SPECS, CC_AH } from '../fx/cc-specs.js';
import { DM_SPECS, DM_AH } from '../fx/dm-specs.js';
import { phMap, PH_HERO } from '../fx/ph-specs.js';
import { BTC, btcMap } from '../fx/btc-specs.js';
import { PD_SPECS, pdMap } from '../fx/pd-specs.js';
export const HERO_BAND = Object.freeze([0.6, 0.84]);           // (where a hero's centre may sit, across the strip: right of a 10-letter name's
                                                               //  plate on every phone — LOEWFIZZLE's name row ends at 0.58 at 390)
export const GEM_BOX = Object.freeze([0.88, 0.5, 0.12, 0.5]);  // (the tier gem's corner + its glow — css/vault.css .vl-strip .vl-gem)
export const HERO = {
  'card-prism': [[0.55, 0.13, 0.17, 0.74]],                       // the prism (prism.js: 0.63 — B2)
  'card-marquee': [[0.6, 0.33, 0.26, 0.34]],                      // the neon arrow (marquee.js: 0.6 → 0.86 — B2)
  'card-sg-ufo': [[0.51, 0.08, 0.3, 0.84]],                       // the UFO + its beam (ufo.js: 0.66 — B2)
  'card-emerald': [[0.6, 0.25, 0.2, 0.75]],                       // the deco crown (the material: right 24 % — B2)
  'card-champagne': [[0.66, 0.3, 0.22, 0.7]],                     // the arcs (the material)
  'card-sg-tr3b': [[0.47, 0.12, 0.3, 0.56]],                      // the craft (sg-tr3b.js: cx 0.62 — B2)
  'card-sg-f22': [[0.52, 0.05, 0.34, 0.8]],                        // the pair of jets (sg-kit.js: cx 0.7)
  'card-sg-ghostship': [[0.56, 0.1, 0.2, 0.8]],                   // the ship
  'card-sg-fireball': [[0.62, 0, 0.3, 0.45]],                     // the fireball's path's right part (sg-fireball.js: 0.34 → 1.04 across the top — THE CARD PASS: it streaks in from BEHIND a 12-letter name's plate, like a ground; its head + burst burn right of it)
  'card-sg-skull': [[0.6, 0.04, 0.16, 0.92]],                     // the skull balloon
  'card-camo': [[0.64, 0.25, 0.12, 0.5]],                         // the scope's reticle (scan.js: 0.7 — B2)
  'card-eternal': [[0.57, 0.05, 0.14, 0.9]],                      // the eternal flame
  'card-century': [[0.55, 0.2, 0.14, 0.6]],                       // the sunburst's heart (deco.js: 0.62 — B2)
  'card-founder': [[0.55, 0.14, 0.24, 0.72]],                     // NEON SPEAKEASY (opening.js: 0.66)
  // (THE EXCEPTION — the owner, Nov 5 4:54 pm: THE SWITCHBOARD's ON AIR sign sits UNDER the gem's corner + he LIKES it there — DON'T MOVE IT;
  //  its box is the second one: checked only clear of the gem, never moved to the band)
  'card-dev-switchboard': [[0.61, 0.3, 0.18, 0.6], [0.785, 0.1, 0.19, 0.4]],   // the jacks (0.635 → 0.765 — B2) + ON AIR (dev-switch.js)
  'card-dev-source': [[0.58, 0.24, 0.25, 0.52]],                  // NEON in the code rain (dev-source.js: 0.705 — B2)
};
// (the gift cards' boxes: art px → the strip's fractions, exactly as js/fx/gift.js#artMap maps them)
const AW = 1280, AH = 800, SW = 358, SH = 64;
for (const [id, S0] of Object.entries(GIFT_SPECS)) {
  const S = S0.stripArt ? { hero: S0.stripArt.hero, strip: S0.stripArt.crop || [50, 50], ah: S0.stripArt.h } : S0, ah = S.ah || AH;   // (the tape card: its own strip picture)
  if (!S.hero) continue;
  const k = Math.max(SW / AW, SH / ah) * (S.strip[2] || 1), ox = (SW - AW * k) * S.strip[0] / 100, oy = (SH - ah * k) * S.strip[1] / 100, [x, y, w, h] = S.hero;
  const y0 = Math.max(0, (oy + y * k) / SH), y1 = Math.min(1, (oy + (y + h) * k) / SH);
  HERO[id] = Object.freeze([[(ox + x * k) / SW, y0, (w * k) / SW, Math.max(0.05, y1 - y0)]]);
}
// (THE TWO GIFTS PASS: a gift strip's ROOM — an art-px x its plate keeps LEFT of, when the picture has a second thing to keep clear left of the face
//  (the stall-graffiti card's DIME / WAS / HERE): the plate caps there; a long name shrinks — THE SLIM-CARD LONG-NAME STANDARD. Its own picture at cover = the
//  art's x / 1280 at every strip width)
export const ROOM = {};
for (const [id, S0] of Object.entries(GIFT_SPECS)) if (S0.stripArt && S0.stripArt.room != null) ROOM[id] = S0.stripArt.room / AW;
// (OVERCLOCK CARDS: REDLINE's cap + pegged needle, PHOTO FINISH's noses on the line — their art is 1280 × 720, mapped the same way)
for (const [id, S] of Object.entries(OC_SPECS)) {
  const k = Math.max(SW / AW, SH / OC_AH), ox = (SW - AW * k) * S.strip[0] / 100, oy = (SH - OC_AH * k) * S.strip[1] / 100, [x, y, w, h] = S.hero;
  const y0 = Math.max(0, (oy + y * k) / SH), y1 = Math.min(1, (oy + (y + h) * k) / SH);
  HERO[id] = Object.freeze([[(ox + x * k) / SW, y0, (w * k) / SW, Math.max(0.05, y1 - y0)]]);
}
// (JAYWALK CARDS: the vapor cone + the engines · the saucer's belly + the beam's top · the kid — 1280 × 720, through the strip's own zoomed crop)
for (const [id, S] of Object.entries(JW_SPECS)) {
  const M = jwMap(SW, SH, S.strip), [x, y, w, h] = S.hero, y0 = Math.max(0, (M.oy + y * M.k) / SH), y1 = Math.min(1, (M.oy + (y + h) * M.k) / SH);
  HERO[id] = Object.freeze([[(M.ox + x * M.k) / SW, y0, (w * M.k) / SW, Math.max(0.05, y1 - y0)]]);
}
// (HIGH RISE S4A — its two cards: the lit top of the tower · the ship's light on the top slabs — JAYWALK's own format, through the strip's crop)
for (const [id, S] of Object.entries(HI_SPECS)) {
  const M = jwMap(SW, SH, S.strip), [x, y, w, h] = S.hero, y0 = Math.max(0, (M.oy + y * M.k) / SH), y1 = Math.min(1, (M.oy + (y + h) * M.k) / SH);
  HERO[id] = Object.freeze([[(M.ox + x * M.k) / SW, y0, (w * M.k) / SW, Math.max(0.05, y1 - y0)]]);
}
// (FREEFALL F4A — its three cards: the ball + its splash · the ball + its fire · the ball on the seabed — JAYWALK's own format, through the strip's crop)
for (const [id, S] of Object.entries({ ...FF_SPECS, ...SW_SPECS, ...BR_SPECS })) {   // (+ SIDEWAYS's three — THE CARDS PASS: the car, whole, clear of the tier gem · + BREACH's IT SEES YOU: the eye)
  const M = jwMap(SW, SH, S.strip), [x, y, w, h] = S.hero, y0 = Math.max(0, (M.oy + y * M.k) / SH), y1 = Math.min(1, (M.oy + (y + h) * M.k) / SH);
  HERO[id] = Object.freeze([[(M.ox + x * M.k) / SW, y0, (w * M.k) / SW, Math.max(0.05, y1 - y0)]]);
}
// (THE LEGENDS PASS — NO QUARTER's sockets · THE REAPER's hood + eyes, through the strip's own zoomed crop)
for (const [id, S] of Object.entries(ML_SPECS)) {
  const M = mlMap(SW, SH, S.strip), [x, y, w, h] = S.hero, y0 = Math.max(0, (M.oy + y * M.k) / SH), y1 = Math.min(1, (M.oy + (y + h) * M.k) / SH);
  HERO[id] = Object.freeze([[(M.ox + x * M.k) / SW, y0, (w * M.k) / SW, Math.max(0.05, y1 - y0)]]);
}
// (THE GARDEN PARTY PASS — GARDEN PARTY: the bouquet's heart, through the strip's own zoomed crop)
for (const [id, S] of Object.entries(GP_SPECS)) {
  const M = gpMap(SW, SH, S.strip), [x, y, w, h] = S.hero, y0 = Math.max(0, (M.oy + y * M.k) / SH), y1 = Math.min(1, (M.oy + (y + h) * M.k) / SH);
  HERO[id] = Object.freeze([[(M.ox + x * M.k) / SW, y0, (w * M.k) / SW, Math.max(0.05, y1 - y0)]]);
}
// (PW2 — THE PASSWORD's card: the wheel + the open door's gold — its art 1280 × 720 too)
for (const [id, S] of Object.entries(PW_SPECS)) {
  const k = Math.max(SW / AW, SH / PW_AH) * (S.strip[2] || 1), ox = (SW - AW * k) * S.strip[0] / 100, oy = (SH - PW_AH * k) * S.strip[1] / 100, [x, y, w, h] = S.hero;
  const y0 = Math.max(0, (oy + y * k) / SH), y1 = Math.min(1, (oy + (y + h) * k) / SH);
  HERO[id] = Object.freeze([[(ox + x * k) / SW, y0, (w * k) / SW, Math.max(0.05, y1 - y0)]]);
}
// (CC2 — COAST CLEAR's card: the boat — its art 1280 × 720 too; its strip crop ~10 % lower than centre)
for (const [id, S] of Object.entries(CC_SPECS)) {
  const k = Math.max(SW / AW, SH / CC_AH) * (S.strip[2] || 1), ox = (SW - AW * k) * S.strip[0] / 100, oy = (SH - CC_AH * k) * S.strip[1] / 100, [x, y, w, h] = S.hero;
  const y0 = Math.max(0, (oy + y * k) / SH), y1 = Math.min(1, (oy + (y + h) * k) / SH);
  HERO[id] = Object.freeze([[(ox + x * k) / SW, y0, (w * k) / SW, Math.max(0.05, y1 - y0)]]);
}
// (DM2 — PERFECT WEEK: the fan + its burst — its art 1280 × 720 too, zoomed out + set right)
for (const [id, S] of Object.entries(DM_SPECS)) {
  const k = Math.max(SW / AW, SH / DM_AH) * (S.strip[2] || 1), ox = (SW - AW * k) * S.strip[0] / 100, oy = (SH - DM_AH * k) * S.strip[1] / 100, [x, y, w, h] = S.hero;
  const y0 = Math.max(0, (oy + y * k) / SH), y1 = Math.min(1, (oy + (y + h) * k) / SH);
  HERO[id] = Object.freeze([[(ox + x * k) / SW, y0, (w * k) / SW, Math.max(0.05, y1 - y0)]]);
}
// (DM2 — PENTHOUSE · THE DIAL: drawn in code — its strip band's arch + floors up to PH)
{ const M = phMap(SW, SH, false), [x, y, w, h] = PH_HERO, y0 = Math.max(0, (M.oy + y * M.k) / SH), y1 = Math.min(1, (M.oy + (y + h) * M.k) / SH);
  HERO['card-penthouse'] = Object.freeze([[(M.ox + x * M.k) / SW, y0, (w * M.k) / SW, Math.max(0.05, y1 - y0)]]); }
// (THE BTC CARD — the envelope through the strip's own band: Grok's art 1280 × 720, the same map the CSS + the effect use)
{ const M = btcMap(SW, SH, BTC.strip), [x, y, w, h] = BTC.hero, y0 = Math.max(0, (M.oy + y * M.k) / SH), y1 = Math.min(1, (M.oy + (y + h) * M.k) / SH);
  HERO[BTC.card] = Object.freeze([[(M.ox + x * M.k) / SW, y0, (w * M.k) / SW, Math.max(0.05, y1 - y0)]]); }
// (PD-5B — PRISM DROP's three cards, drawn in code: each through its strip's own band — js/fx/pd-specs.js, the same map the effect draws with)
for (const [id, S] of Object.entries(PD_SPECS)) {
  const M = pdMap(SW, SH, false, id), [x, y, w, h] = S.hero, y0 = Math.max(0, (M.oy + y * M.k) / SH), y1 = Math.min(1, (M.oy + (y + h) * M.k) / SH);
  HERO[id] = Object.freeze([[(M.ox + x * M.k) / SW, y0, (w * M.k) / SW, Math.max(0.05, y1 - y0)]]);
}
/** do two boxes [x, y, w, h] overlap? */
export const overlaps = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
/** the rule's pure half: every element's centre in the band, none over the gem's corner → the cards that break it */
export function heroMisses() {
  const bad = [];
  // (the FIRST box is the main feature — its centre in the band; a card's other elements only keep clear of the gem, e.g. ON AIR up in the
  //  top-right corner, above the gem)
  for (const [id, boxes] of Object.entries(HERO)) boxes.forEach((b, i) => {
    const cx = b[0] + b[2] / 2;
    if ((!i && (cx < HERO_BAND[0] || cx > HERO_BAND[1])) || overlaps(b, GEM_BOX) || b[0] + b[2] > 1) bad.push(id);
  });
  return [...new Set(bad)];
}
