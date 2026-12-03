# LIGHTS OUT — P3: MODEL CHECK + PACKER (Dec 2 2026 — the real models in, phone-light, animated; no game rules, no final look)

The owner's delivery (`Downloads\grok\last-call\` — `rigged\` with NOTES.md, `bosses\models\overlord.glb`, the Pancake, the Striker, the Space
Kit's textures) packed small and drawn by a VIEW the rules never see. The netcode (engine / lockstep / net) is untouched. The game's doc:
`docs/lightsout.md` "THE MODELS (P3)" · "THE NUMBERS — P3".

**RE-PUBLISH: NO** — `database.rules.json` is untouched (the models are a view; the lab makes no server call).

## WHAT WAS BUILT
- **Step 0** — the owner's Dec 2 decisions → `docs/games/plan.md` "LIGHTS OUT" (P2 passed on the iPhone, THE CAST final, the walker upright,
  THE SWARMER NEVER STANDS UP, short deaths, the overlord in code, speed-matched clips, the licences, the tilted camera) + the card lab
  export (0 open FIX marks).
- **Group 1 — THE PACKER** (`scripts/build-lightsout-assets.py` → `assets/lightsout/`): one quantized mesh a file, the faceted models without
  normals, the SWAT's materials + the ships' palettes → vertex colours, the Meshy skins → one 512 WebP + the 256 glow, fingers folded, every
  kept clip baked as POSES (quaternion + translation a bone, half floats) with its in-place speed, a seam-safe quadric decimator, the
  overlord's cape sway weights, the open meshes double-sided, the burst atlas, the lab floor, CREDITS.md, a sha256 manifest. Byte-identical
  on a re-run.
- **Group 2 — DRAWING THE HORDE** (`models.js` · `horde.js` · `bosses.js`): pose-texture skinned instancing (one draw an enemy type), the
  troopers on the same path in the four player colours, the glow twins on layer 1 + the bloom, the death burst (Kenney particles, one GPU
  pool, pre-warmed), the overlord's code motion + cape shader, the ships re-tinted, zero garbage in the frame, the tiers.
- **Group 3 — THE MODELS LAB** (`/lightsout-models`): the lineup (every clip a button, the brute's AIM big, the overlord big), the stress
  scene (64 aliens + 4 troopers + the brute + the overlord + the mothership, hits + deaths firing), the panel (fps + 1 % low, calls,
  triangles, MB, tier), the switches; the owner's shots.
- **Group 4 — PROVE + DOCUMENT**: `tests/lightsout-models.test.mjs` · `tests/integration/lightsout-models.mjs` · `tests/integration/lightsout-packer.mjs`
  · THE PAGES LOAD · the budget line · RAW ART OFF GIT's rows · the credits (gated until the game is playable) · the docs.

## THE CALLS THIS PASS MADE (each follows the prompt or a pattern the project already uses — yours to overrule)
1. **THE TROOPERS ride the pose-texture path too** (one instanced draw for the four), not three.js SkinnedMesh + AnimationMixer: the mixer
   needs the clips as keyframe tracks (~2× the bytes), makes objects every frame (THE LAG RULES) and would be a second animation system. The
   Revive → Idle 0.2 s blend + the aim-while-moving switch are the same cross-fade.
2. **THE REVIVE is retimed to 3.0 s** (from 4.33) — the engine's revive is 3 s, so the view plays it BY THE REVIVE's PROGRESS (a scrub).
3. **THE DOWNED clip is trimmed** to where the hips settle + 0.25 s (2.5 → 1.42 s), then held prone.
4. **Deaths:** the walker's = its fall alone (0.87 s); the brute's fall (2.13 s) is played 2.13× faster to fit the ≤ 1 s rule — judge it in
   the lab (BRUTE → DEATH).
5. **THE CAMERA's thumb = 100 pt** tall for the trooper (≈ 16 mm on a 393-pt iPhone) at 50° tilt, 30° field of view — `CAM` in
   `models-lab.js`, a tuning number. At that size the screen shows ~4.6 m of a 10 m arena: the STRESS scene's camera fits the whole arena
   instead (`&zoom=1` = the thumb).
6. **The faceted models ship no normals** (flat-shaded in the view) — the trooper 16,830 corners → 4,879 vertices.
7. **The open Meshy meshes are drawn double-sided**, as their source material was (the brute's armour showed holes without it).
8. **The mothership stays 3D** — 2,688 triangles, one draw call; an impostor would be the same call.
9. **The lab's floor** = the Space Kit's roof concrete (ambientCG Concrete 049, CC0), 512 px — the lab's only (the real roof is P6's).
10. **The credits** are in `ui/credits.js` now, gated by `game: 'lightsout'` — they show once the game is playable.

## FOUND ON THE WAY
- three.js asks a material's `customProgramCacheKey()` at EVERY draw: a template string there was 36 KB of garbage a second (fixed: made once).
- The brute's + the overlord's delivered meshes are open shells (1,106 / 734 open edges as packed) — drawn double-sided.
- The overlord's crown is one vertex: the decimator now keeps the silhouette's six extremes (5.48 → 5.55 m).

## FOR THE NEXT PASSES (not this pass's — named so they are not lost)
- **P7:** the walker has NO glow map (the delivery's Smithy mesh) — "aliens one green family with glowing eyes" needs its eyes painted or
  keyed; the brute's eyes don't glow either (Grok's report: the emissive mask keyed the cannon, not the irises).
- **P4:** the lab's stress sim is a view-only toy — the real alien steering, the lunge's timing, the attack's reach are the rules' (P4).
- **P6:** the lab's lighting is rough on purpose (no shadows but blobs; the day sky is the city's dark ground — the skyline + the city below
  are P6's).

## THE NUMBERS, THE MODELS (Dec 2 2026 — the Beelink's Chromium, headless, real GPU (ANGLE d3d11), 390 × 844 @3; the pass log: `docs/games/passes/lightsout-p3.md`)
**What is measured, and where.** `tests/integration/lightsout-models.mjs --measure`: the models lab, 20 s a row after a 3 s settle, the tier PINNED,
the CPU throttled by Chromium's own `setCPUThrottlingRate` (it slows the page's JavaScript, not the GPU). fps = the frames the page drew ÷ the
time; the 1 % low = the page's own meter (the 99th-percentile frame of its last 5 s); the draw calls + triangles = the busiest frame's
(`renderer.info`, every pass of a frame summed — the bloom's included). The owner's iPhone: the lab's own panel (`/lightsout-models?stress=1`).

### THE SIZES (before → after — `scripts/build-lightsout-assets.py`)
| file | delivered | packed | triangles | vertices | texture(s) | poses |
| --- | --- | --- | --- | --- | --- | --- |
| trooper | 2.36 MB | **219 KB** | 8,794 (kept) | 16,830 corners → 4,879 (faceted: no normals) | none (vertex colours) | 21 bones · 8 clips |
| walker | 1.48 MB | **116 KB** | 4,842 → 1,800 | 1,332 | 512 albedo (17 KB) | 22 bones · 3 clips |
| swarmer | 1.06 MB | **83 KB** | 7,326 → 1,600 | 1,659 | 512 albedo (21 KB) + 256 glow (3 KB) | 22 bones · 1 clip |
| brute | 4.53 MB | **215 KB** | 7,643 → 3,200 | 3,314 | 512 albedo (36 KB) + 256 glow (< 1 KB) | 26 bones · 3 clips |
| overlord | 4.34 MB | **310 KB** | 14,503 → 6,000 | 11,553 (the UV seams) | 512 albedo (41 KB) + 256 glow (6 KB) | — (code + `_SWAY`) |
| mothership | 3.34 MB | **100 KB** | 2,688 (kept) | 7,114 (faceted) | none (the palette → vertex colours) | — |
| scout | 2.07 MB | **112 KB** | 4,530 (kept) | 7,165 (faceted) | none (the palette → vertex colours) | — |
| **all seven** | **19.2 MB** | **1.13 MB** | | | | |
+ `fx/burst.webp` 12 KB (4 Kenney sprites) · `lab/roof.webp` 79 KB (the lab only). The budget lines: `tests/integration/game-budget.json` "lightsout".

### THE FRAME RATE + DRAW CALLS (the stress scene = 64 aliens + 4 troopers + the brute + the overlord + the mothership + the scout, all animating, ~16 hits + ~6 deaths a second)
| scene | look | tier | CPU | fps | 1 % low | draw calls (busiest) | triangles |
| --- | --- | --- | --- | --- | --- | --- | --- |
| STRESS (the whole arena) | day | 2 | 1× | 60.0 | 57.1 | 16 | 162k |
| STRESS (the whole arena) | day | 2 | **4×** | **60.0** | 59.5 | 16 | 162k |
| STRESS (the whole arena) | day | 1 | 1× / 4× | 60.0 / 58.3 | 58.1 / 59.2 | 16 | 162k |
| STRESS (the whole arena) | day | 0 | 1× / 4× | 60.0 / 60.0 | 57.5 / 59.5 | 16 | 162k |
| STRESS (the whole arena) | night | 2 | 1× | 60.0 | 58.5 | 32 | 323k |
| STRESS (the whole arena) | night | 2 | **4×** | **60.0** | 59.5 | **32** | 323k |
| STRESS (the whole arena) | night | 1 | 1× / 4× | 60.0 / 60.0 | 57.8 / 59.2 | 16 | 162k |
| STRESS (the whole arena) | night | 0 | 1× / 4× | 60.0 / 60.0 | 57.8 / 59.2 | 16 | 162k |
| STRESS (the thumb camera) | day / night | 2 | 4× | 60.0 / 60.0 | 59.2 / 59.2 | 16 / 32 | 162k / 323k |
| LINEUP | day / night | 2 | 4× | 60.0 / 60.0 | 59.2 / 59.2 | 15 / 30 | 26k / 52k |
- **The night doubles the calls + the triangles**: the bloom draws every kind's glow twin again on layer 1 (+ 3 quad passes). 32 is the busiest
  frame in every run — the test's line is 40.
- **Nothing missed 60 here** (the one 58.3 is a single row's hitch). What would cost most on a phone, in order (named, not needed yet): the
  night's second pass of the horde (tier 1 drops it) · the pixels at DPR 3 (tier 1 = 2) · the swarmer's + walker's 4-bone skinning (16
  texel reads a vertex; 2 bones would halve it).
- **ZERO GARBAGE:** 0.4–0.5 KB of objects a second from the lightsout code on the stress scene after the warm-up (V8's own tiering records —
  HIGH RISE's line for a game is 12).
- **NOT PROVEN:** the owner's iPhone (its GPU is the question the Beelink can't answer — the panel's fps + 1 % low there), WebKit's frame
  times (software GL on the Beelink: no frame times — the memory's note).

## THE OWNER's SHOTS
`C:\Users\benja\Downloads\NEON\lightsout\shots\` (390 × 844 @3): lineup-day · lineup-night · stress-day · stress-night · stress-thumb-night (the
game camera) · brute-aim · brute-aim-night · overlord-hover · overlord-hover-night.

## THE TESTS RUN (the Beelink)
The unit suite (3,214 pass) · `tests/integration/lightsout-models.mjs` (18 / 18) · `--measure` (the table above) · `tests/integration/lightsout-packer.mjs`
(6 / 6: byte-identical, = the committed files) · the smoke test 31 / 31 (THE PAGES LOAD: /lightsout-models in Chromium + WebKit) · the LIGHTS OUT net
lab's E2E 72 / 72 (nothing in the net changed) · rules 121 / 121 · /api 84 / 84 — on fresh emulators + `serve.mjs --emu`, all stopped after.

## THE CLOUD
The final push (the ci tag): the tests workflow — its result is on the commit on GitHub.

