// THE EFFECT LIBRARY — the registry (docs/vault.md). An effect: { id, tier (the tier it was built for), bleed (px its glow may spill past
// its slot), stillT (its reduced-motion frame), draw(c, slot, t, Q) } — c already translated to the slot's top-left in CSS px; slot.w /
// slot.h its size, slot.opts its options (seed, calm, tint, radius), slot.st its own state; Q = { q (THE TIER TABLE's particle share),
// still, dpr, calm, tier }. A NEW effect = a file here + its line below; anyone (a strip, an emblem row, the end of round, the city)
// draws it through a surface (renderer.js).
import ufo from './ufo.js';
import laser from './laser.js';
import smoke from './smoke.js';
import frost from './frost.js';
import flames from './flames.js';
import prism from './prism.js';
import marquee from './marquee.js';
import glitter from './glitter.js';
import hearts from './hearts.js';
import sheen from './sheen.js';
import tube from './tube.js';
import sgTr3b from './sg-tr3b.js';
import sgBlackbird from './sg-blackbird.js';
import sgF22 from './sg-f22.js';
import sgGhost from './sg-ghost.js';
import sgAurora from './sg-aurora.js';
import sgFireball from './sg-fireball.js';
import { skull as sgSkull, btc as sgBtc } from './sg-balloons.js';
import scan from './scan.js';
import spot from './spot.js';
import rays from './rays.js';
import embers from './embers.js';
import twinkle from './twinkle.js';
import confetti from './confetti.js';
import circuit from './circuit.js';
import holo from './holo.js';
import bulbs from './bulbs.js';
import penthouse from './penthouse.js';
import veil from './veil.js';
import neoncamo from './neoncamo.js';
import witness from './witness.js';
import { wildfire, eternal } from './blaze.js';
import bevel from './bevel.js';
import opening from './opening.js';
import house from './house.js';
import devSwitch from './dev-switch.js';
import devSource from './dev-source.js';
import deco from './deco.js';
import { giftFx } from './gift.js';
import { GIFT_SPECS } from './gift-specs.js';
import { ocRedline, ocPhoto } from './oc-cards.js';
import { jwSonic, jwClose, jwRight, jwBeam } from './jw-cards.js';   // (JAYWALK CARDS)
import { swGold, swShake, swEnd } from './sw-cards.js';   // (SIDEWAYS — THE CARDS MOVE)
import { pwSafe } from './pw-cards.js';
import { ccGhost } from './cc-cards.js';
import { dmWeek } from './dm-cards.js';   // (DM2 — PERFECT WEEK)
import { phDial } from './ph-dial.js';    // (DM2 — PENTHOUSE · THE DIAL, drawn in code)
import { pdFirstKo, pdPerfect, pdComeback } from './pd-cards.js';   // (PD-5B — PRISM DROP's three cards, drawn in code)
import { gpGarden } from './gp-card.js';   // (THE GARDEN PARTY PASS — GARDEN PARTY: the petals drifting + the sun sparkles)
import { btcCard } from './btc-card.js';
import { mlNoQuarter, mlReaper } from './ml-cards.js';   // (THE LEGENDS PASS — NO QUARTER + THE REAPER: the full-card live smoke + the eyes)  // (THE BTC CARD — THE BTC CARD's premium art + THE BURNER FLARE)

/** COMBO (THE VAULT 1C — an EPIC's two effects together on ONE slot): parts = [[effect, opts the part overrides]…], drawn in order */
export function combo(id, tier, ...parts) {
  return { id, tier, bleed: Math.max(...parts.map(([e]) => e.bleed || 0)), stillT: parts[0][0].stillT, startT: parts[0][0].startT,
    draw(c, s, t, Q) { for (const [e, o] of parts) { c.save(); e.draw(c, o ? { ...s, opts: { ...s.opts, ...o } } : s, t, Q); c.restore(); } } };
}

export const FX = Object.freeze({ deco, ufo, laser, smoke, frost, flames, prism, marquee, glitter, hearts, sheen, tube,
  // THE VAULT 1C — THE 8 SIGHTING CARDS (each the city's own model / painter in its own scene: js/fx/sg-kit.js)
  sgTr3b, sgBlackbird, sgF22, sgGhost, sgAurora, sgFireball, sgSkull, sgBtc,
  // THE VAULT 1C — the held-back cards' effects (+ the epics' combos)
  scan, spot, rays, embers, twinkle, confetti, circuit, holo, bulbs, penthouse, veil, neoncamo, witness, wildfire, eternal,
  noir: combo('noir', 'epic', [tube, { tint: '255,58,92' }], [smoke, null]),
  sapphire: combo('sapphire', 'epic', [sheen, { tint: '200,214,238' }], [twinkle, { tint: '226,234,255', n: 1.3 }]),
  legend: combo('legend', 'epic', [holo, null], [twinkle, { tint: '255,255,255', n: 1.1 }]),
  // (LOBBY 2.0 A — CENTURY loses its flames: the bronze DECO SUNBURST + golden embers; INFERNO keeps the fire — no two cards share a main motif)
  century: combo('century', 'epic', [deco, null], [embers, { noBed: true, tint: '255,200,90' }]),
  // THE VAULT 2A — THE 3 HELD CARDS (card-platinum: a cold sheen + the light on its diamond-cut bevel · card-founder · card-house)
  bevel, opening, house,
  // THE VAULT 2B — THE TWO DEV CARDS (ONE OF ONE · DEV — the owner's own)
  devSwitch, devSource,
  // SHELL 2.0 B2 — THE GIFT CARDS (1 OF 1): one engine (gift.js), each card's layers as data (gift-specs.js) — fx id 'gift:<card id>'
  ...Object.fromEntries(Object.keys(GIFT_SPECS).map(id => [`gift:${id}`, giftFx(id)])),
  // OVERCLOCK CARDS (Nov 5 night) — REDLINE (the needle slams + shakes, the heat, the sparks, the laser) + PHOTO FINISH (the laser on the line,
  // the flash + sparks at the noses, the trails' sheen): Grok's art as the material, the game's layers here (oc-cards.js)
  ocRedline, ocPhoto,
  // JAYWALK CARDS (Nov 12 night) — SONIC BOOM (the afterburners, the ring bursting out of the vapor cone) · CLOSE ENCOUNTER (the beam's pulse +
  // sway, the sheen along the trails) · RIGHT OF WAY (the hop drawing on, the runway chase, the pink laser) — jw-cards.js
  jwSonic, jwClose, jwRight, jwBeam,
  // SIDEWAYS — THE CARDS MOVE (Dec 21) — GOLD RUSH (the gem's glint, the spark burst) · SHAKEDOWN (the police lights, the burning wreck) · END OF THE LINE
  // (light rushing OUT of the tunnel, the tail lights, the wet road, the cyan + magenta laser): each picture's own light, lit again (sw-cards.js)
  swGold, swShake, swEnd,
  // PW2 — THE PASSWORD's card (the gold dust pouring out of the vault, the blaze breathing, the glint on the wheel): Grok's art as the material, the layers in pw-cards.js
  pwSafe,
  // CC2 — COAST CLEAR's card (the spray off the bow, the lighthouse breathing + its beam, the searchlights' crossing, a light along the trim)
  ccGhost,
  // THE BTC CARD (Nov 8 late night) — the ₿ balloon card: Grok's ₿ balloon over the harbor as the material; the cut-out balloon sways,
  // THE FLARE lights it from inside, the block ring, the coins, the sheen, the reveal (btc-card.js). The old city-model scene (sg-balloons.js
  // `sgBtc`) stays registered, unused.
  btcCard,
  dmWeek,
  phDial,
  // PD-5B — PRISM DROP's three cards (drawn in code, the night's neon): the block that cracks + bursts · the empty well's rainbow · the clear off the red line
  pdFirstKo, pdPerfect, pdComeback,
  // THE LEGENDS PASS (Dec 10) — NO QUARTER + THE REAPER (legendary): Grok's art as the material; the smoke (a baked flipbook, INFERNO's way —
  // smokebook.js) rolling over the whole bottom half, his plates rising + rolling, the eyes' pulse / heartbeat + flare, the laser (ml-cards.js)
  mlNoQuarter, mlReaper,
  // THE GARDEN PARTY PASS — GARDEN PARTY (LV 34, epic): Grok's garden table as the material; Grok's petals drift + the sun sparkles twinkle (gp-card.js)
  gpGarden,
  platinum: combo('platinum', 'epic', [sheen, { tint: '214,228,255', gain: 2.4 }], [bevel, null]) });
