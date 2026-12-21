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
  'card-inferno': 'wf', 'card-prism': 'swf', 'card-noir': 'wf', 'card-legend': 'swf', 'card-marquee-gold': 'wf', 'card-neoncamo': 'swf',
  'card-penthouse': 'swf', 'card-wildfire': 'swf', 'card-eternal': 'swf', 'card-witness': 'swf', 'card-founder': 'swf', 'card-house': 'swf',
  'card-dev-source': 'swf',
  // THE 8 SIGHTING CARDS (THE VAULT 1C — the city's own models)
  'card-sg-ufo': 'swf', 'card-sg-tr3b': 'swf', 'card-sg-blackbird': 'swf', 'card-sg-f22': 'swf', 'card-sg-ghostship': 'swf', 'card-sg-aurora': 'swf',
  'card-sg-fireball': 'swf', 'card-sg-skull': 'swf',
  // PRISM DROP's three (PD-5B baked their full cards; their strips here)
  'card-first-ko': 'swf', 'card-perfect-clear': 'swf', 'card-comeback': 'swf',
  // CITY C — THE STRIP MATCH: a gift whose picture is a layer of its effect (the material alone is its plain page) — its strip's still = the effect's frame
  'card-gift-goldenhour': 'wf',   // (THE CARD + TAP FIX: a layer like every other card's — was `o`, a hand rule of its own)
  // CITY PART 2 — THE SLIM-CARD LAYER: the nine CSS-ART cards whose live effect ADDS a layer (THE STRIP MATCH's 13, CITY I — docs/vault.md)
  // (THE TWO GIFTS PASS — A SLIM CARD AT ANY HEIGHT: EVERY strip still is baked per width now (`w`) — at another height it is picked by the strip's ASPECT
  //  (the renderer draws the 64-pt layout of that logical width, scaled): one 360-pt bake (`l`) can't serve the end board's narrow strips)
  'card-aurora': 'wf', 'card-frostbite': 'wf', 'card-marquee': 'wf', 'card-sg-btc': 'wf', 'card-neonglass': 'wf', 'card-century': 'wf', 'card-smoke': 'wf',
  'card-glitter': 'wf', 'card-dev-switchboard': 'wf',
  // THE GARDEN PARTY PASS — GARDEN PARTY: its picture is Grok's art (CSS), its effect ADDS the petals + the sparkles → the layer baked transparent
  'card-garden': 'wf',
  // THE LEGENDS PASS — NO QUARTER + THE REAPER: Grok's art (CSS) + the smoke + the eyes ADDED → the layer baked transparent at every width (the smoke tiles by the width)
  'card-noquarter': 'wf', 'card-reaper': 'wf',
  // THE CARD + TAP FIX (Dec 1) — THE INVISIBLE SWAP (tests/integration/card-swap.mjs): every other card whose effect ADDS light that stands in its first
  //  frame (a list used to show the bare picture, then the layer popping in). Left out: the sheens + the scan (their motion starts with nothing lit)
  'card-heartbreaker': 'wf', 'card-velvet': 'wf', 'card-gold': 'wf', 'card-flame30': 'wf', 'card-marble': 'wf', 'card-confetti': 'wf', 'card-circuit': 'wf', 'card-sapphire': 'wf',
  'card-redline': 'wf', 'card-photofinish': 'wf', 'card-sonicboom': 'wf', 'card-closeencounter': 'wf', 'card-rightofway': 'wf',
  'card-goldrush': 'wf', 'card-shakedown': 'wf', 'card-endofline': 'wf',   // (SIDEWAYS — THE CARDS MOVE, Dec 21)
  'card-gift-playerone': 'wf', 'card-gift-halloffame': 'wf', 'card-gift-enforcer': 'wf', 'card-gift-linebacker': 'wf', 'card-gift-underlights': 'wf', 'card-gift-sunsetstrip': 'wf',
  'card-gift-goldenboot': 'wf', 'card-gift-youngbuck': 'wf', 'card-gift-icecold': 'wf', 'card-gift-anarchist': 'wf', 'card-gift-buzzed': 'wf', 'card-gift-dispatcher': 'wf',
  'card-gift-outoforder': 'wf', 'card-gift-notguilty': 'wf', 'card-gift-wastelander': 'wf', 'card-gift-survivor': 'wf', 'card-gift-zadomovinu': 'wf', 'card-gift-starimost': 'wf', 'card-gift-paidpooper': 'wf', 'card-gift-zark': 'wf',
  'card-gift-clevergirl': 'wf', 'card-gift-missingtime': 'wf',   // (THE TWO MORE GIFTS PASS, Dec 12)
  'card-gift-cheese': 'wf',   // (THE DEC 15 GIFT PASS, Dec 15)
});
/** kind w: a list strip's own fx options (strip-board.js / strip.js — calm 1; the first row's seed) */
export const STILL_OPTS = Object.freeze({ radius: 12, seed: 1, calm: 1 });
/** kind w: the widths baked (pt) — about every 10 from 280 to 480 with the phones' own list widths among them (343 · 358 · 370 · 398 at 375 / 390 / 402 / 430 — THE CARD + TAP FIX:
 *  was every 20); MARQUEE GOLD's bulbs: round((w − 10) / 10) across — a step each; THE MARQUEE every 15 (round((w − 12) / 15)) */
const W_STEPS = Object.freeze([280, 290, 298, 310, 320, 330, 343, 350, 358, 370, 380, 390, 398, 410, 420, 430, 440, 450, 460, 470, 480]);
/** the rich layers (25–45 KB a width): the phones' widths + their neighbours only */
const W_FEW = Object.freeze([290, 310, 330, 343, 358, 370, 384, 398, 420]);
const FEW = Object.freeze(['card-century', 'card-prism', 'card-redline', 'card-dev-switchboard', 'card-frostbite', 'card-garden', 'card-gold', 'card-gift-wastelander', 'card-gift-youngbuck', 'card-neoncamo', 'card-noquarter', 'card-reaper',
  // (THE TWO GIFTS PASS: the cards that left `l` — the phones' widths + their neighbours only)
  'card-gift-goldenhour', 'card-photofinish', 'card-sonicboom', 'card-closeencounter', 'card-rightofway', 'card-goldrush', 'card-shakedown', 'card-endofline', 'card-gift-playerone', 'card-gift-halloffame', 'card-gift-enforcer', 'card-gift-linebacker', 'card-gift-underlights', 'card-gift-sunsetstrip', 'card-gift-goldenboot', 'card-gift-icecold', 'card-gift-anarchist', 'card-gift-dispatcher', 'card-gift-outoforder', 'card-gift-notguilty', 'card-gift-survivor', 'card-gift-zadomovinu', 'card-gift-starimost', 'card-gift-paidpooper', 'card-gift-clevergirl', 'card-gift-missingtime', 'card-gift-cheese',
  'card-aurora', 'card-neonglass', 'card-smoke', 'card-heartbreaker', 'card-velvet', 'card-marble', 'card-confetti', 'card-sapphire', 'card-legend',
  // (SIDEWAYS — THE CARDS MOVE, Dec 21: three rich flame / smoke cards join, making room for SIDEWAYS's three inside THE STILLS' line — tests/repo-growth.test.mjs, never raised)
  'card-wildfire', 'card-inferno', 'card-noir']);
/** THE TWO GIFTS PASS — the NARROW logical widths a strip needs at another height (the end board's ~240-pt strips 46 → 72 pt tall = a logical width
 *  of ~210 → 330 — a still is picked by the strip's ASPECT: renderer.js draws every strip as its 64-pt layout, scaled) */
// (THE STALL FIX PASS — THE FINER NARROW STILLS, the owner's YES: every 10 pt from 200 (was every 20), the rich layers every 15 from 210 (was 220 /
//  245 / 270) — with THE SNAP (fx/renderer.js#snapW) a strip's first live frame IS its still at any step; the finer steps keep the stretch the
//  still + the live strip are shown at small: ≤ 2.5 % across (≤ 3.6 % for the rich layers), was ≤ 5.7 %)
const W_LOW = Object.freeze([200, 210, 220, 230, 240, 250, 260, 270]), W_LOW_FEW = Object.freeze([210, 225, 240, 255, 270]);
/** the widths baked for a card — + the narrow ones (THE TWO GIFTS PASS: every card — on the end board's narrow strips an ART card turns
 *  height-led too; `low` false = the old set, for a check) */
export const stillWidths = (card, low = true) => {
  if (FEW.includes(card)) return [...(low ? W_LOW_FEW : []), ...W_FEW];
  if (card !== 'card-marquee') return [...(low ? W_LOW : []), ...W_STEPS];
  const out = []; for (let w = low ? 207 : 282; w <= 480; w += 15) out.push(w); return out;
};
/** the cards whose material IS their picture in CSS (a gradient, a pattern, an image) — they read with no effect running */
export const CSS_ART = Object.freeze(['card-brushed', 'card-smoke', 'card-frostbite', 'card-marquee', 'card-glitter', 'card-gilded', 'card-midnight',
  'card-brass', 'card-heartbreaker', 'card-emerald', 'card-neonglass', 'card-chrome', 'card-champagne', 'card-sg-btc', 'card-zebra', 'card-camo',
  'card-velvet', 'card-aurora', 'card-rosegold', 'card-gold', 'card-flame30', 'card-marble', 'card-carbon', 'card-confetti', 'card-circuit',
  'card-sapphire', 'card-century', 'card-platinum', 'card-dev-switchboard', 'card-garden']);
