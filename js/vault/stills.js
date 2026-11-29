// LOAD FIX 3 — NO BLACK TILES (the owner, Nov 10; found in PD-5B): a card DRAWN IN CODE has a near-black material — its whole picture is its
// effect (js/fx/…). Wherever no effect paints it (the after-match tile, THE LAB's grid, a strip past the effect budget, the moment before the
// first frame) it showed a BLACK tile. Each card here has its STILL FRAME baked (the effect's own reduced-motion frame — the strip's and the
// full card's) by `node scripts/build-card-stills.mjs "<browser>"` into assets/vault/still/<card>-s.webp / -f.webp, wired as its material by
// the GENERATED block at the end of css/vault.css: shown only on an element the effect has NOT painted (fx/renderer.js marks a painted slot
// `.fx-on`), so a live card never shows the still under its effect — no doubled picture, no look change where the effect runs.
// A NEW card whose art is drawn in code = its row here + the build; `tests/card-stills.test.mjs` fails on a dark material that has neither a
// still nor a place on its CSS_ART list. The art itself unchanged → no LAB_V bump (re-run the build after an effect's art edit).
//   s: the strip's still · f: the full card's still · o: the strip's still baked TRANSPARENT (CITY C — over a material of its own, a hand rule)
//   · l: THE SLIM-CARD LAYER (CITY PART 2 — the owner said YES to CITY I's call): a CSS-ART card's effect LAYER baked transparent, laid over its
//     own CSS picture by the GENERATED rule (.vl-mat::before) until the effect paints — a list never shows the bare picture, then a layer popping in (PRISM DROP's three keep PD-5B's own full material — assets/vault/pd/)
//     (s + l / s + w — THE OLD REDS, Nov 29: an effect drawn over a material of its own — the slim strip shows that material + the layer; `s` for any other tile)
//   · w: THE GARDEN PARTY PASS — THE LAST FOUR SLIM CARDS (inferno, noir, marquee-gold — CITY I's "not pinned"; NEON CAMO already matched, kept `s`): the strip's still baked
//     TRANSPARENT with the lists' own options (STILL_OPTS) at every width step (stillWidths), over the card's OWN material (.vl-mat::before — a
//     container query picks the width, stretched): the causes were the bake's calm 0 (INFERNO's flames taller than a list's), the width (the
//     effects lay out by it — MARQUEE GOLD's bulb count steps every 10 pt) + the bake's black ground in place of the material (docs/vault.md)
export const STILLS = Object.freeze({
  'card-inferno': 'wf', 'card-prism': 'slf', 'card-noir': 'wf', 'card-legend': 'slf', 'card-marquee-gold': 'wf', 'card-neoncamo': 'slf',
  'card-penthouse': 'sf', 'card-wildfire': 'slf', 'card-eternal': 'slf', 'card-witness': 'sf', 'card-founder': 'swf', 'card-house': 'sf',
  'card-dev-source': 'swf',
  // THE 8 SIGHTING CARDS (THE VAULT 1C — the city's own models)
  'card-sg-ufo': 'sf', 'card-sg-tr3b': 'sf', 'card-sg-blackbird': 'swf', 'card-sg-f22': 'swf', 'card-sg-ghostship': 'swf', 'card-sg-aurora': 'swf',
  'card-sg-fireball': 'sf', 'card-sg-skull': 'sf',
  // PRISM DROP's three (PD-5B baked their full cards; their strips here)
  'card-first-ko': 's', 'card-perfect-clear': 's', 'card-comeback': 's',
  // CITY C — THE STRIP MATCH: a gift whose picture is a layer of its effect (the material alone is its plain page) — its strip's still = the effect's frame
  'card-gift-goldenhour': 'o',   // (o: baked transparent, layered over its pink page — css/vault.css .vl-s-g-goldenhour:not(.fx-on))
  // CITY PART 2 — THE SLIM-CARD LAYER: the nine CSS-ART cards whose live effect ADDS a layer (THE STRIP MATCH's 13, CITY I — docs/vault.md)
  'card-aurora': 'l', 'card-frostbite': 'l', 'card-marquee': 'w', 'card-sg-btc': 'w', 'card-neonglass': 'l', 'card-century': 'l', 'card-smoke': 'l',
  'card-glitter': 'l', 'card-dev-switchboard': 'l',
  // THE GARDEN PARTY PASS — GARDEN PARTY: its picture is Grok's art (CSS), its effect ADDS the petals + the sparkles → the layer baked transparent
  'card-garden': 'l',
});
/** kind w: a list strip's own fx options (strip-board.js / strip.js — calm 1; the first row's seed) */
export const STILL_OPTS = Object.freeze({ radius: 0, seed: 1, calm: 1 });
/** kind w: the widths baked (pt) — every 20 from 280 to 480; MARQUEE GOLD every 10 (its bulbs: round((w − 10) / 10) across — the same count inside each step), THE MARQUEE every 15 (round((w − 12) / 15)) */
export const stillWidths = card => { const st = card === 'card-marquee-gold' ? 10 : card === 'card-marquee' ? 15 : 20, out = []; for (let w = card === 'card-marquee' ? 282 : 280; w <= 480; w += st) out.push(w); return out; };
/** the cards whose material IS their picture in CSS (a gradient, a pattern, an image) — they read with no effect running */
export const CSS_ART = Object.freeze(['card-brushed', 'card-smoke', 'card-frostbite', 'card-marquee', 'card-glitter', 'card-gilded', 'card-midnight',
  'card-brass', 'card-heartbreaker', 'card-emerald', 'card-neonglass', 'card-chrome', 'card-champagne', 'card-sg-btc', 'card-zebra', 'card-camo',
  'card-velvet', 'card-aurora', 'card-rosegold', 'card-gold', 'card-flame30', 'card-marble', 'card-carbon', 'card-confetti', 'card-circuit',
  'card-sapphire', 'card-century', 'card-platinum', 'card-dev-switchboard', 'card-garden']);
