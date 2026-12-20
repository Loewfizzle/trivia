// BREACH — THE CARD "IT SEES YOU" — THE ART AS DATA (P4b — docs/breach.md "THE CARD"; PURE — no imports), in SIDEWAYS's + FREEFALL's own format
// (js/fx/sw-specs.js — itself JAYWALK's + HIGH RISE's). LIVE from the go-live (the owner picked the art, Dec 19): awarded ONLY from the SERVER's
// replay of a real BREACH daily's FULL CRACK (api/_lib/catalog.js — card-itseesyou + the achievement it-sees-you on pa.gf['breach-crack'], P4a; a
// HELD run waits for the RELEASE). Wired in: js/vault/catalog.js (SHIPPED_TIERS) · js/vault/approved.js (SHIPPED) · js/vault/strip.js (the material) ·
// css/vault.css `.vl-s-br-*` / `.vl-fcm-br-*` (the numbers below — held equal by tests/breach-card.test.mjs) · vault/hero.js + vault/layout.js.
// The art = assets/vault/br/it-sees-you.webp, 1280 × 720 (the master: Downloads\grok\breach\cards\card-artifact.png — Grok Imagine; RAW ART OFF
// GIT — scripts/build-breach-card.py bakes it). The monolith + its carved EYE on the right in a ring of burning glyphs, the carved wall left.
//   strip / full = the CSS crop, exactly `background: … px% py% / Z% auto` (THE SLIM-CARD LONG-NAME STANDARD: the picture set RIGHT, the EYE
//     ≈ 0.77 across the strip, whole + clear of the tier gem (vault/hero.js#GEM_BOX), the left the dark carved wall for a 12-letter name on its
//     plate; the full card's art set right at 80 % by its width)
//   hero / heroFull [x, y, w, h] in ART px — the strip's / the full card's MAIN FEATURE (THE HERO-SPOT RULE)
//   ground = the dark the left of the card fades into (the art's own left edge, measured)
export const BR_AW = 1280, BR_AH = 720;
export const BR_SPECS = Object.freeze({
  // IT SEES YOU (the whole code cracked — `breach-crack`): the eye x 840 … 990, y 180 … 305 — the rings round it x 640 … 1220. The left: #030404.
  'card-itseesyou': { art: 'it-sees-you', strip: [100, 24, 0.82], full: [100, 50, 0.8, 'w'], ground: '#030404',
    hero: [840, 180, 150, 125],          // the carved eye, its slit pupil — whole, left of the tier gem
    heroFull: [640, 30, 600, 600] },     // the monolith, the eye, the ring of glyphs
});
