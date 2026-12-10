# THE LEGENDS PASS — a City 2.0 pass (Dec 10 2026)

The owner's prompt (Dec 10) + the inbox (Dec 8 10:05 · 10:07 · 10:08 · 10:18 · 10:20 · 10:21 · 10:38 pm). The owner's calls: decisions.md "THE LEGENDS
PASS"; the cards: docs/vault.md "THE LEGENDS PASS"; the unlocks: docs/progression.md "THE LEGENDS PASS".

## Step 0
decisions.md + plan.md + docs/vault.md: the two legendaries + their unlocks (from the deploy on, no back-credit), THE SMOKE TUBE (a TRUE 30-night streak,
grandfathered as far as the records prove), PROPRIETOR on every card the owner wears, every game card's tile = its neon mark. The lab export: 226 marks,
no open FIX.

## Group 1 — NO QUARTER + THE REAPER
- **The art** — Grok's masters + six FX plates (`Downloads\grok\military-cards\` → copied to `<NS_ART_SRC>\military-cards\` — RAW ART OFF GIT) →
  `assets/vault/ml/` by `scripts/build-military-cards.mjs` (the masters 1280 × 720; the plates light WITH ALPHA, cropped to their light + halved; the two
  smoke plates' feet faded — they RISE in the effect; NO QUARTER's red eye plate recoloured MOLTEN — the master's own ember). `-backup` not used.
- **THE SMOKE — FULL-CARD + LIVE, LIKE INFERNO** (`js/fx/smokebook.js` + `js/fx/ml-cards.js`): built the way INFERNO's fire is (fire.js) — a baked
  FLIPBOOK of a real smoke field (domain-warped noise, 12 frames that loop + tile across; the density computed ONCE a page, each palette's sheet painted
  from it), whole tiles stamped, never sliced. Three layers of the field cross (a tall faint one behind whose top tears into WISPS, a slow one, a quick
  one in front) over the whole bottom half edge to edge. **The pass's call on Grok's plates: they FEED it** — his billow / wisps plate rises slowly behind
  the field (two copies a half-lap apart, fading in low + out high); his ground mist / fog ROLLS sideways along the foot (mirror-tiled, two speeds).
  NO QUARTER acid-green, THE REAPER moonlit blue-grey. No LEFT RULE: the text reads the INFERNO way (checked at 390 / 402 / 430 with a 12-letter name).
- **THE EYES** (`ml-specs.js#nqEyesAt` / `rpEyesAt` — PURE, tested): NO QUARTER a slow pulse (3.4 s) + a quick flare every 5.6 s · THE REAPER a heartbeat
  (two thumps) then a bigger flare at the loop's end (4.2 s). Grok's eye plate on the sockets + a glow + a hot core, additive (≤ ~0.8 at the peak).
- **THE BORDER LASER** (every legendary) in the card's own light; the gold gem with a dark backing (SONIC BOOM's) so the stone reads on the smoke.
- **The crops** (`ml-specs.js` = css/vault.css `.vl-s-ml-*` / `.vl-fcm-ml-*`): the strip `[100, 44 | 35, 0.7]` — the eyes ≈ 0.78 across in the strip's
  middle band; the full card's art set right at 92 % by its width, its top + foot faded into the black (the smoke fills the foot).
- **Refine passes**: (1) the rising plate washed the skull green → NO QUARTER's plate 0.2 (THE REAPER's 0.4); the ribbon wisps read as beaded lines →
  a tall faint smoke layer instead; the plates' cut feet showed a hard line → the bed stretched to the slot's foot + the smoke plates' feet faded in the
  build. (2) a hairline seam between flipbook tiles → whole-pt tile widths, the drift on a third of a pt. (3) the 12-letter name at 390 / 402 / 430.
- **Stills**: `js/vault/stills.js` `wf` (the layer at every width — the smoke tiles by the width), `node scripts/build-card-stills.mjs` (every other
  still byte-identical). The lab: n 237 – 240, NEW (v1 — a new item never shows CHANGED: no LAB_V bump, `vault-2c.test.mjs`). Credits: "NO QUARTER + THE
  REAPER — card art" (Grok Imagine, xAI).
