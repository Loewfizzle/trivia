# JAYWALK — DAY SHADOWS: BAKED + FAKE · + THE TICKET NAMES' LAST TWO (Dec 12 2026 — built on the Beelink)

The owner's decisions: docs/games/plan.md "JAYWALK — DAY SHADOWS BAKED + FAKE · THE TICKET NAMES' LAST TWO". The build: docs/jaywalk.md
"THE SHADOWS" + docs/progression.md "THE TICKET NAME IN ITS OWN COLOUR" (its last two). A VIEW pass: no course, hit, tuning, proof, scoring or
server file changed; replay = live. **RE-PUBLISH: nothing** (no rules, no `/api`, no database change).

Commits: 92a7c9c5 (Step 0) · 8d8469ee (GROUPS 1 + 2) · b2810b0b (GROUP 4) · the close (the logs' sweep off, the docs, the preload line).

## GROUP 0 — the start
`gh run list`: every run green (tests + harbor + deploy-watch on 63be470e) — nothing to carry. The inbox: no entry for this pass. THE LAB: no open
FIX mark (`scripts/lab-export.mjs` from the live site).

## GROUPS 1 + 2 — THE SUN's SWEEP (the baked prop shadows + the movers' patches)
- **No sun pass by day at any tier**: `sunPass`, its 1024 × 2048 target and its warm-up link are made ONLY with the lab's `&shadow=real` (the old
  pass for the A/B). The ground's four map taps were already behind `uShK > 0` — they never run now.
- **Every day shadow is ONE call, as before** (`K.shadow.put` — the frame's one shadow batch): the CONTACT shadow (unchanged) + **THE SWEEP** —
  the thing's footprint (`sx` · `sz`) carried its height (`sy`) along the sun, a quad laid in the VERTEX shader from the instance (its footprint
  + its height) and the look's uniforms. **No draw call of its own** — the shadows share the batch that drew the old blobs.
- **THE PROFILES ("baked once at load")**: each static prop kind's silhouette — the share of its footprint box each eighth of its height fills,
  and whether it is round or boxy — measured ONCE from its model when its kind is made (`night-fx.js#shadowProfile`), held in one of 40 uniform
  slots (freed with its kind). The sweep reads the profile: a tree's trunk is a thin line, its crown a soft round shape further along; a
  container is a long box; a lamp a pole and a head. Profiles: the round tree + the area trees (thin · oak · palm · tall · shrub), snow pines,
  Christmas trees, the bare trees, snowmen, planters, cones + the scene props, every area piece (crate · drum · rock · hydrant · bollard ·
  container · stall · house · tower · hangar), the shops, the lighthouse, gravestones, pumpkins, the edge decorations, the street lamps (which
  had NO shadow of their own before — the depth pass drew theirs). The cars, trucks, vans, buses, trains, the kid and the rivals = the plain
  soft patch (slot 0, a box with round corners), sized to the vehicle's footprint — it hugs the car. The logs on the water keep their contact
  shadow alone (a sweep on the water read as a dark smudge the old pass never drew).
- **The sun's angle** = the look's, set with the look (`night.js#shadowLook` — never a frame's work, never per lane): the way (`SUN`), the stretch
  per unit of height = cot(elevation) exactly as the old depth pass (14° … 68° — noon 0.78 · sunrise 3.1 · golden 3.5 · sunset 4.0), the
  edge's softness (softer as the sun drops and along the shadow), the strength (lighter at sunset, as the old pass). **OVERCAST**: a soft,
  barely-stretched patch (0.3, strength 0.4) — the old look had contact shadows only.
- Zero per-frame garbage: the profile store is made once; `put` gained one comparison; the shader does the rest.
- The meter: `SHADOW BAKED` / `SHADOW REAL` (lab-hud.js — was SUN ON / OFF).

## GROUP 3 — THE PROOF (`tests/integration/jaywalk-tapframe.mjs` — TF_TIER · TF_GPU, the frame intervals; `jaywalk-lab.mjs --shadows`)
Headless, the Beelink (Radeon 780M, Chromium d3d11 · Playwright's WebKit with SOFTWARE GL), 390 × 844 @3, tier 2, seed `tapframe`, the bot
playing from lane 0 for 24 s (lanes 0 – 60 and over, restarting on an out). **A BOX IS NOT AN iPHONE** — what it shows is which of our pieces
cost what.

| Chromium 4× CPU, tier 2 | night (reference) | noon BEFORE (`&shadow=real`) | noon AFTER |
| --- | --- | --- | --- |
| draw calls (the frame) | 59 – 61 | 45 – 49 (the lab's frozen frame: 47) | **31 – 41 (the frozen frame: 30)** |
| the frame's JS — plain / the lift's / a landing (avg ms) | 5.2 / 5.5 / 5.4 | 4.8 / 5.1 / 4.9 (run 2: plain 4.7) | **4.4 / 4.6 / 4.6** (run 2: plain 4.5) |
| frame intervals: BIG (> 33 ms) · worst | 1 · 54 – 58 ms | 1 · 58 ms (both runs) | **0 · 19 – 20 ms (both runs)** |
| GPU per frame (EXT_disjoint_timer_query) avg / p95 / worst | 2.45 – 2.51 / 2.8 – 3.2 / 17 – 22 | 2.49 – 2.58 / 2.8 – 3.4 / 21 – 22 | **2.65 / 3.0 / 4.0** (8-disc shader: 2.74 / 3.2 / 6.1) |
| lift → the kid moving, from the handler (avg / worst) | 16.0 / 33.6 | 14.7 / 17.2 · run 2: 16.8 / 33.8 | **15.1 / 17.1 · run 2: 15.1 / 17.2** |

| WebKit (software GL, no CPU throttle — Playwright has none), tier 2 | night | noon BEFORE | noon AFTER |
| --- | --- | --- | --- |
| fps (the software rasteriser's own cap ≈ 20) | 19.3 / 19.1 | 23.1 | 22.9 |
| lift → moving avg / worst | 20.6 / 40 | 11.2 / 33 | **10.8 / 29** |

Read: by day the frame does LESS on the main thread (−0.4 – 0.5 ms of JS at 4×, ≈ 9 %: the second scene walk + its draw calls are gone), the
stalls the depth pass caused are gone (BIG 1 → 0, worst 58 → 19 ms, in both runs), and noon now sits AT OR BELOW night on every main-thread
number. On this desktop GPU the frame's GPU time is the same within noise (the 780M draws the old depth pass in a blink); on a phone's tiled
GPU the old pass was a whole second render pass into a 1024 × 2048 target (+ the ground's four taps over the screen) — the sweep is a few
math operations on the shadow pixels only. The first shader (8 discs) read 0.25 ms more GPU here; halved to 4 discs + the band (no look change).
**NOT MEASURED: an iPhone.** The owner's phone links below (`&hud=1` — the meter's SHADOW line, TAP and BIG) are the real check.

**THE LOOK** (`jaywalk-lab.mjs --shadows` → Downloads\NEON\jaywalk-shadows\shots\: `sheet-390.png` (whole frames) + `sheet-close.png`, before /
after × noon · sunrise · golden · sunset · overcast · Dec 20 snow · Apr 20 · Oct 26): reads "the same, a little softer" — every tree, prop,
car and the kid grounded, long low-sun shadows where the old pass had them, the trees' crowns a soft shape off the trunk. Refine passes: (1) the
tip faded + sunset too weak → no fade, sunset nearer the old strength; containers read round → the box test by a footprint corner; (2) the
sunset a touch too dark with every overlap → the strength by the sun; (3) the logs' smudge on the water → contact only. The season date set
(`jaywalk-seasons2.mjs --only=plain,apr20,oct26` night + day → `seasons\`) looked at too.
**NIGHT UNCHANGED** (`jaywalk-lab.mjs --shadows=night --ab` — the worktree of the code before on :5174): the same frozen night frame (July, Dec 20
snow, Oct 26) before / after — the only differing pixels are the parts that animate on a frozen frame (the logs' rocking, the kid's idle, the
skyline's twinkle, the water), no shadow pixel (`night\`).

## GROUP 4 — THE TICKET NAMES' LAST TWO
- **THE BIG FIVE** (`daily/share-today.js`): each name in `nameInkOf(key, look, 'share')` — night the bright ink (unchanged), day the sections'
  darkened name ink (≥ 4.6 : 1 on the sky's darkest stop `#9fcdff`).
- **A daily's OWN card** (one daily on SHARE TODAY, the game's own SHARE, the pop-up's picture — every one draws its `renderShare`): the name in its
  ticket's ink by the same rule — night bright, day darkened as far as ITS sky needs. THE PASSWORD's + COAST CLEAR's own cards have a deeper sky
  top (`#8ec6ff`) → `NAME_GROUND.own`. The result still shows in the card's art + big line (never by colour alone), as the sections since the last
  pass. THE DROP's own name (was white / navy) follows too.

| the name by day, on the sky's darkest stop | before | after (THE BIG FIVE · own card) |
| --- | --- | --- |
| THE PASSWORD | 2.12 : 1 (own card: green / red by result) | **4.64 · 4.66** |
| COAST CLEAR | 2.19 (own card: green / red) | **4.63 · 4.63** |
| FREEFALL | 2.30 (own card: navy) | **4.67 · 4.67** |
| HIGH RISE | 2.79 (own card: navy) | **4.62 · 4.62** |
| JAYWALK | 3.22 (own card: navy) | **4.62 · 4.62** |
| THE DROP · SIDEWAYS | 3.91 (own card: navy) | **4.63 · 4.63** |
| GLOW WORDS | 2.19 (own card: navy) | **4.63 · 4.63** |
Night: every name the bright ink, 5.7 – 15.9 : 1 on the night cards (unchanged on THE BIG FIVE; the own cards' names go from white to their ink).
Looked at full size + the 360-px downscale, both looks, before / after (Downloads\NEON\jaywalk-shadows\tickets\ — five, six, THE PASSWORD alone,
COAST CLEAR alone).

## Tests
- Unit 3,589 / 3,589: JAYWALK's four source pins (the logs' shadow: `NO_SWEEP`) follow the drawers' new shape (the same place, the same cell); the preload line
  530 → 540 KB for the sweep (named in its test — JAYWALK's graph 534 KB); `daily-fix` "THE TICKET NAMES' LAST TWO"; share-rhythm's DROP pins.
- Local, final: e2e-daily 176 / 176 (on `DAILY_TEST=1 DAILY_TEST_PAIR=off` — today is a GLOW WORDS day) · share-same 75 / 75 (the copies
  RE-TAKEN ON PURPOSE: `_old/pw-share.js`, `cc-share.js`, `jw-daily-share-dailyb.js`) · e2e-this-week 79 / 79 · e2e-jaywalk 126 / 126 (`--perf`:
  60 fps at every tier, 4×; 123 / 123 again after the logs' change) · smoke 36 / 36; the shots' kit 16 / 16.
- The cloud on the tagged push.

## OPEN FOR BEN
- RE-PUBLISH: nothing.
- Nothing new to decide. YOUR iPHONE is the real check (the Beelink is not an iPhone): noon NEW vs noon `&shadow=real` with the meter on.
