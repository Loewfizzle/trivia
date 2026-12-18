// SIDEWAYS CARDS — THE ART AS DATA (THE CARDS PASS, Dec 18 — docs/sideways.md "THE CARDS"): GOLD RUSH · SHAKEDOWN · END OF THE LINE (PURE —
// no imports), in FREEFALL's own format (js/fx/ff-specs.js — itself JAYWALK's + HIGH RISE's). LIVE from the pass (the owner approved the art
// Dec 18): awarded only from the feat flags of the SERVER's replay of a v13 run — api/_lib/catalog.js (the three cards + their achievements:
// goldrush → `gold-rush` · shakedown → `shakedown` · endofline → `end-of-the-line` — js/games/sideways/feats.js), js/vault/catalog.js
// (SHIPPED + SHIPPED_TIERS), js/vault/strip.js (the materials), css/vault.css `.vl-s-sw-*` / `.vl-fcm-sw-*` (the numbers below — held equal by
// tests/sideways-cards.test.mjs), vault/hero.js + vault/layout.js (the hero boxes).
// Each card's art = assets/vault/sw/<art>.webp, 1280 × 720 (the masters, 1920 × 1080 — <NS_ART_SRC>\sideways\cards\ or the owner's delivery
// Downloads\NEON\sideways-cards: RAW ART OFF GIT; scripts/build-sideways-cards.mjs converts them + draws the slim / full previews these
// numbers were judged on). The owner's picks: card-gold-rush-b.png · card-shakedown-b.png · card-end-of-line-v2.png (the car from BEHIND).
//   strip / full = the CSS crop, exactly `background: … px% py% / Z% auto` (THE SLIM-CARD LONG-NAME STANDARD: the picture set RIGHT, the
//     strip's hero 0.75–0.85 across, the CAR WHOLE + CLEAR OF THE TIER GEM (vault/hero.js#GEM_BOX — the right 12 %, the lower half), the left
//     its dark ground for a 12-letter name; the full card's art set right at 80 % by its WIDTH — crop[3] 'w'): the same mapping as
//     js/fx/jw-specs.js#jwMap. A strip set LEFT of flush (px < 100 — END OF THE LINE: its rings stand over the car, so the car can not ride
//     the strip's top half) has its art's right edge faded into the ground (`fade` — the CSS's second layer: ground → clear over that share)
//   hero / heroFull [x, y, w, h] in ART px — the strip's / the full card's MAIN FEATURE (THE HERO-SPOT RULE)
//   ground = the dark the left of the card fades into (the art's own left edge, measured)
export const SW_AW = 1280, SW_AH = 720;
export const SW_SPECS = Object.freeze({
  // GOLD RUSH (8 gems in one run — `goldrush`): the pink car sliding through a bursting gold gem on the wet bridge, the city far left — the car
  // x 745 … 1150, y 345 … 460, the gem's burst above + right of it. The left: near-black navy (#010114).
  'card-goldrush': { art: 'gold-rush', strip: [100, 72, 0.86], full: [100, 50, 0.8, 'w'], ground: '#010114',
    hero: [745, 340, 410, 118],          // the car, whole, in the strip's TOP half (the gem's burst behind it; the tier gem under its tail)
    heroFull: [740, 20, 540, 560] },     // the car, the gem, its shower of shards
  // SHAKEDOWN (2 cops wrecked in one run — `shakedown`): the pink car drifting away from a cop car + a wreck in flames — the car x 737 … 1010,
  // y 343 … 443, the cop + the fire x 880 … 1270. The left: near-black (#04050f).
  'card-shakedown': { art: 'shakedown', strip: [100, 50, 0.82], full: [100, 50, 0.8, 'w'], ground: '#04050f',
    hero: [735, 290, 335, 160],          // the car + the cop car behind it (the wreck's fire past them, under the tier gem)
    heroFull: [730, 30, 550, 430] },     // the car, the cop, the wreck's fire + smoke
  // END OF THE LINE (THE TUNNEL CITY — `endofline`): the car from BEHIND, tail lights lit, driving INTO the neon-ringed tunnel — the car
  // x 830 … 1210, y 325 … 465, the rings x 850 … 1245, y 75 … 345. The left: black (#02020b).
  'card-endofline': { art: 'end-of-line', strip: [69, 38, 0.7], fade: [9, 16], full: [100, 50, 0.8, 'w'], ground: '#02020b',
    hero: [830, 325, 380, 140],          // the car, whole, ending left of the tier gem (the rings over it, the light at the end)
    heroFull: [820, 60, 440, 420] },     // the rings, the light at the end, the car
});
