# SIDEWAYS — THE CARDS MOVE (GOLD RUSH · SHAKEDOWN · END OF THE LINE) — the pass log (Dec 21 2026)

RE-PUBLISH: NO (look only: no rules, no server change). The owner's decisions: docs/games/plan.md "SIDEWAYS — THE CARDS MOVE". What it is + the measures:
docs/vault.md "SIDEWAYS's THREE CARDS" → THE CARDS MOVE. Built on the Beelink.

## STEP 0 — the start (56b71a21)
- `gh run list`: no red. THE INBOX: nothing addressed to this pass; the v14 BUSIER SMART TRAFFIC entry already carries its ✓ done mark. THE LAB's export: 242 marks, no
  open FIX, none on these cards.
- THE BEFORE (vault-bench, 4× CPU, 402 @3, tier 2): the mixed lobby 60 fps, busy 1.48 / 1.50 ms; eight of each still card alone 0.12 · 0.44 · 0.38 ms.

## GROUP 1 — the three scenes (f5676579)
- `js/fx/sw-cards.js` + `sw-specs.js` (anchors, curves, SW_LIGHTS) + `scripts/build-sideways-lights.py`; registered (index.js), wired (strip.js), stills `wf`.
- The first light plates were too big + their glitter sets showed square cells → soft washes at quarter scale, noise-shaped sets, a skyline packer.
- The waves did not read over neon that is painted bright → a ring rests under a shade between waves (THE ONE EXCEPTION to "light is added").

## GROUP 2 — by looking
- 390 + 430 @3, AMBER · MAXIMILIANOS · WWWWWWWWWWWW, each full loop + the reduced-motion still.
- Found by our own eyes: END OF THE LINE's far rings went one white disc (each now keeps its colour); the mint frame line turned the cyan laser green (the frame in the
  tunnel's cyan); the brake taps could not be seen; GOLD RUSH's sparks flew above the strip's crop.
- THE FRESH-EYES REVIEW, round 1: moves within 2 s — yes · yes · only in the burst; the car reads as driving IN, the light as coming OUT. MUST: the laser (chords across the
  corners, beads, a step at its white core) → the soft comet; the sparks (matchsticks) → thinner, varied, cooling. SHOULD: the tier gem's green smudge, the flash + road
  peaks, the right wall's white slab, a rim over his roof, better stills → all built. Round 2: **SHIP · SHIP · SHIP**; its last wish (more magenta in the laser's tail) +
  the embers' shape built too.
- **THE SPEED GATE caught a real one:** alone every card ran at 60, but in the mixed lobby the three light sheets overfilled the painter's shared atlas → refilled every
  frame, **8.9 fps**. Each sheet is its own texture now (`gl.js` `fxOwn`) → 60 fps, 0 slow, busy 1.68 – 1.73 ms. The comet allocates nothing a frame (`laser.js#walk`).
- The clips: `Downloads\NEON\sideways-cards\motion\` (endofline · shakedown · goldrush .mp4 + a still each). Flashes measured on them: under 3 a second everywhere but
  single flame tips (0.18 % of the picture).

## GROUP 3 — tests + docs
- `tests/sideways-cards.test.mjs` + 6: wired + at their tier · the anchors on the picture · the light comes OUT · flash safety + the loops · the draw (the same frame at the
  same time, a loop later too; the still frame lit) · a sheet its own texture.
- THE STILLS' LINE (`tests/repo-growth.test.mjs`: ≤ 1,530 files) went red with the three cards' 45 (1,571) → never raised: WILDFIRE, INFERNO + NOIR moved to the rich layers'
  14 widths (the phones' own widths all kept, card-swap the same numbers before / after) → 1,526 files, 20.2 MB.

## THE FINAL TESTS (local, all green)
- Unit 4,061 / 4,061 · smoke 42 / 42 · `sideways-cards.mjs --only=cards` 24 / 24 · the harbor groups vault, platefit, cardfit, stripfit · card-swap + strip-match on the three
  (+ WILDFIRE, INFERNO, NOIR): 0 over · the speed gate: 60 fps, 0 slow in every mix.
- The reds on the way + their causes: THE STILLS' LINE (above); the first smoke run (the pass's own :5173 server had been started without `--emu`, so opening a room never
  reached the emulator — restarted right: 42 / 42).
- THE INBOX at the end: nothing new for this pass. OPEN FOR BEN: nothing to decide.
- THE CLOUD: GREEN on the first run (tests 50897711468, all 6 jobs) — LIVE Dec 21, ~21:11 UTC checked on the site (the light sheets + sw-cards.js served).
