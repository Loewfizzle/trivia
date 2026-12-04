# SIDEWAYS — P2B: THE TUNE + THE ROAD (Dec 4 2026 — the ghosting, the steering setting, the retune, the calm camera, the road)

The owner's verdict on P2A: SPLIT feels the most natural, but one-handed play matters; too easy (a first run of 70 corners / 187 s, a
slow start); glowing lines in the wrong places at night; maybe motion sickness. This pass fixes the bug, makes the steering a setting,
retunes the road to real thumbs and dresses it. The game's doc: `docs/sideways.md`. The owner's decisions: `docs/games/plan.md`
"SIDEWAYS — the owner's verdict after P2A (Dec 3)". Still the lab only: `/sideways-lab`.

**RE-PUBLISH: NO** — zero server writes: `database.rules.json`, `/api` and every server file are untouched; the lab makes no server
call at all (its test reads the request list).

## OPEN FOR BEN
Nothing genuinely new to decide. What only your phone can say:
1. **WHICH STEERING IS EASIER FOR A REAL THUMB.** The sim puts the two within 6 % at every rank — if one is clearly easier for you, you
   commit to one (your rule). The control is on the start line + the OUT card; or by link:
   - TWO THUMBS (the default): `https://www.neonspeakeasy.com/sideways-lab?seed=7&steer=two`
   - ONE THUMB: `https://www.neonspeakeasy.com/sideways-lab?seed=7&steer=one`
2. **YOUR FIRST RUN's SECONDS on the retuned road** (the OUT card: corners · seconds). The targets: a first run ≈ 45 – 60 s · decent
   ≈ 90 – 120 s · great 3 + min. ONE run of yours was the whole calibration of the bots; your next one is the proof.
3. **THE GHOSTING — look at it by night** (`https://www.neonspeakeasy.com/sideways-lab?look=night`): proven gone on the finished picture
   in Chromium here; the cause is three.js's own JavaScript (the same in Safari), but your eyes are the last proof. The old way, to
   compare: `https://www.neonspeakeasy.com/sideways-lab?look=night&glow=p2a`.
4. **THE CALM CAMERA** — does it help: `https://www.neonspeakeasy.com/sideways-lab?cam=calm` (the panel's CAMERA row flips it too).

## THE GHOSTING — the cause + the proof
- **THE CAUSE (not the missing depth test).** The bloom's glow pass draws TWINS of the glowing things, each given its original's world
  matrix by a COPY. three.js (0.160) works a child's world matrix out again whenever its parent was just updated — and a Scene with
  `matrixAutoUpdate` on is "just updated" at every render (`updateMatrix` sets `matrixWorldNeedsUpdate`; `updateMatrixWorld` then FORCES
  every child, whatever its `matrixWorldAutoUpdate` says). So the glow pass drew each twin with its own matrix — the identity: **the
  tubes' glow WITHOUT THE ROAD WINDOW's PLACE**. The window's origin is the sample 48 m behind the car: the glow sat 24 m off at the
  start line, on its tubes for a moment after 24 m, then a metre further off for every metre driven — the glow of the road FURTHER UP,
  drawn across the road + the sky (your two screenshots, reproduced to the pixel by `?glow=p2a`), until it left the screen for good;
  from then on the real tubes had no glow at all. Exactly "worst in the first seconds of a run".
- **THE FIX.** (1) The glow's scene never works a matrix out (its own matrix updates off — the renderer checks) and a twin carries its
  original's world matrix in BOTH its matrices. (2) The depth pre-pass you asked for: the glow's target has a DEPTH BUFFER and the
  occluders (the deck, the walls, the car's body, the bridge's parts, the signs' frames, the lamps' poles) are drawn into it first,
  colour off — no glow where the real tube is hidden. The same camera, the same frame; both glow targets redrawn every night frame.
- **THE PROOF** (`sideways-lab.mjs --only=ghost`, read off the FINISHED PICTURE: the same frame drawn without the glow, then with it):
  at 390 / 402 / 430 @3, a run nobody steers (your own 5 s) read six times + its OUT card twice (in the shake + settled), + the
  dressed late road three times: **0 glow cells away from a visible source in 27 pictures** (≈ 800k glow cells read), 95 – 100 % of the
  visible tubes' pixels glow, every twin drawn 0 m from its original. **The test SEES the ghost:** the same run on `?glow=p2a` — up to
  19,317 stray cells a picture, the twins up to 130 m off, the tubes 5 – 10 % lit. **The occluders work:** a wall put across the road
  — 0 stray cells; without them (`?glow=flat`) 2,144. I looked at the screenshots (`Downloads\NEON\sideways-p2b\shots\ghost-*.png`).

## THE NEW CURVE, BOTH MODES (200 seeds each — `node scripts/sideways-sim.mjs`; a run stopped at 600 s; lasts p10 · **p50** · p90 s)
| who (the re-ranked bots) | ONE THUMB | TWO THUMBS (the default) | the target |
| --- | --- | --- | --- |
| THE ACE, 90 s from the start · on the hardest road | NEVER OUT: 200 / 200 · 200 / 200 | NEVER OUT: 200 / 200 · 200 / 200 | never out |
| A GREAT RUN (`great` — new, quicker than any P2A bot) | 111 · **202** · 345 (92 corners) | 110 · **210** · 368 (94 corners) | 3 + min |
| a REAL DECENT PLAYER (`decent` = P2A's `sharp` hands) | 72 · **112** · 180 (49 corners) | 76 · **109** · 161 (47 corners) | ≈ 90 – 120 s |
| a REAL FIRST-TIMER (`first` = P2A's `decent` hands) | 33 · **56** · 84 (22 corners) | 28 · **53** · 81 (21 corners) | ≈ 45 – 60 s |
| never played a phone game (`novice` = P2A's `casual`) | 13 · **27** · 48 | 8 · **26** · 49 | (a floor) |

- **Every target met; the two modes within 6 % at every rank** (great 4 % · decent 3 % · first 6 % · novice 4 %). Every run's log
  replays to its live run.
- **THE GAP, tuned down + reported:** on the first retuned table the great rank lasted 185 s with ONE THUMB for TWO THUMBS' 205
  (10 % apart, 400 seeds). The one number that moves ONE THUMB alone is its look-ahead: 20 → **21 m** (22 m overshot — the first-timer
  60 s for 53). At 21 m, 400 seeds a rank: 206 · 110 · 56 against 205 · 109 · 53.
- **The same hands last a THIRD as long as on P2A's road** (P2A: the `decent` hands 168 / 165 s, the `sharp` 277 / 280).
- GEAR UPs crossed (p50): great 9 · 9 — decent 5 · 5 — first 2 · 2 — novice 1 · 1.

## THE LAB LINKS (after this push's deploy; on the beelink swap the host for `http://192.168.1.187:5190`)
- the game as it is (TWO THUMBS, the phone's GAME LOOK): `https://www.neonspeakeasy.com/sideways-lab`
- by night / by day: `https://www.neonspeakeasy.com/sideways-lab?look=night` · `https://www.neonspeakeasy.com/sideways-lab?look=day`
- ONE THUMB / TWO THUMBS on one road: `https://www.neonspeakeasy.com/sideways-lab?seed=7&steer=one` · `https://www.neonspeakeasy.com/sideways-lab?seed=7&steer=two`
- THE CALM CAMERA: `https://www.neonspeakeasy.com/sideways-lab?cam=calm`
- the late road at once (hairpins, S-bends, the chevrons, the narrow deck): `https://www.neonspeakeasy.com/sideways-lab?from=4` · the hardest: `https://www.neonspeakeasy.com/sideways-lab?from=8`
- a ghost drives it for you (to look at the road): `https://www.neonspeakeasy.com/sideways-lab?bot=ace&from=4&look=night`
- the ghosting as it shipped (the A/B): `https://www.neonspeakeasy.com/sideways-lab?look=night&glow=p2a`

## WHAT WAS BUILT
- **Step 0:** your verdict → `docs/games/plan.md`; the lab export (0 open FIX marks).
- **GROUP 0 — THE GHOSTING** (`view.js`): above. Lab switches `?glow=p2a` · `?glow=flat`.
- **GROUP 1 — THE STEERING SETTING** (`tuning.js` · `engine.js` · `bot.js` · `lab.js`): TWO THUMBS (SPLIT — the default) · ONE THUMB
  (ROAD-AHEAD); NEXT removed from the engine, the bots, the lab and the tests; **the log is V3** (the same events; the version + the
  steering are in the hash from tick 0, so no older run can be mistaken for one). The control: `STEERING · [● TWO THUMBS] [ONE THUMB]`
  — two plain rectangles (NO PILLS, 146 × 46 pt), the one in force marked by its ● + a thicker frame + bolder letters — on the start
  line (under CORNERS) + on the OUT card; remembered on the device; `?steer=one|two` for one visit; never changed in a run. TWO THUMBS
  keeps its faint centre line + LEFT / RIGHT hint (gone at the fourth press).
- **GROUP 2 — THE RETUNE** (`tuning.js STAGES` · `course.js` · `bot.js`): the bots RE-RANKED to real thumbs (above — LIGHTS OUT P7's
  lesson: every profile up a rung, by name); **A FAST START** (24 m / s from the line for 20; a 2.5 s opening straight for 3.5; two
  gentle corners, then real ones — ≈ 5 s of gentle road); **STEEPER, SHORTER STAGES** (19 – 23 s each for 31 – 33: stage 4 begins
  ≈ 59 s in; 24 → 32.6 m / s); **THE MEANER CORNERS**, all f(seed): HAIRPINS (as far round as the band lets the road turn — 78 to
  100° — at the stage's tightest radius), S-BENDS + BACK-TO-BACK corners (2 – 5 m of straight between two corners), more of each up
  the table; **A NARROWER DECK** later (the half width 7.2 → 5.8 m; P2A 7.5 → 6.0), three times sooner. THE ACE is never out: the
  turning-circle rule stays the hard floor (every row's tightest radius ≥ 1.19 × the car's own circle).
- **GROUP 3 — THE CALM CAMERA** (`?cam=calm`): the sideways lead × 0.36, ± 5.5 m (normal × 0.62, ± 11 m) and it EASES IN (4.5 a
  second); no shake at OUT; no body roll. The normal camera is unchanged. Measured: the lead's most 3.2 m for 8.6, its mean 1.4 m for
  3.6. The price: the next corner's start is on screen in ≈ 94 % of frames (normal: every frame).
- **GROUP 4 — THE ROAD** (`scripts/build-sideways-assets.py --only=road` · `view.js` · `props.js`): the build READS your delivery (never
  edits it) → `assets/sideways/road/` (the asphalt: colour + roughness in its alpha + its normal map; the concrete + its normal map —
  191 KB) + `lamp.glb` + `sign.glb` byte for byte. THE SURFACE: the asphalt tiled in the world at 5 m a tile; THE PAINT drawn by the
  shader over it (the white edge lines ON the rule's edge at any deck width, the dashes); NIGHT GLOSS (the tubes' colours along the
  edges, the headlights' lane, the tail lamps' red — broken up by the roughness + the bumps; no second render); by day dry, sunlit,
  real shadows (the lamps + the signs cast too). THE CONCRETE on the barriers, the flanks, the piers. STREET LAMPS: one instanced
  mesh, a lamp a side every 48 m (staggered); by night the glass glows + a soft pool on the deck (a glow quad + the bloom — no real
  light). THE CHEVRONS: the Kenney two-post frame instanced on the OUTSIDE of every sharp corner (66° +) and hairpin, from the
  course's own samples; its face ours — two bold arrows the way the corner bends: black on yellow by day, glowing amber neon by
  night; a hairpin's red.
- **GROUP 5 — TESTS + DOCS:** below; `docs/sideways.md` (the steering setting, the retune + its curve, the calm camera, the road + its
  credits, the ghosting), this log, ROADMAP + its history, `docs/testing.md`, CLAUDE.md (its two SIDEWAYS lines — no new line).

## CALLS I MADE (yours to overrule)
- **The re-rank:** a real first-timer = P2A's `decent` hands, a real decent player = P2A's `sharp`, a great run = a new, quicker
  profile. Your one run (187 s where the old `decent` lasted 165, the old `sharp` 280) is the whole calibration.
- **ONE THUMB looks 21 m up the road** (it was 20): the number that balances the two modes.
- **A hairpin = the widest turn the band allows (78 – 100°) at the tightest radius** — the road still always climbs the screen (it
  never loops back: the camera never turns).
- **No S-bend into a corner of 76° or more:** with one, the ace fell on the hardest road. A 36 m / s, 5.2 m road was tried too: the
  ace fell — the table tops out at 32.6 m / s on a 5.8 m half width.
- **A car nobody steers clears 1 – 3 gentle corners before it is out** (within 9 s): THE STRAIGHTEN — which stays, your call —
  carries it through the gentle opening. Never through a real corner.
- **The control sits under CORNERS on the start line** (over the road ahead; in the hint block it covered the car).
- **A sign turns mostly to the camera** (it takes 0.4 of the road's heading): facing the oncoming car exactly, its arrows were slashes.
  Two arrows a face (three were too small at 390). A hairpin's signs are red.
- **The lamps are 6 m tall** (the notes' 9 m put the glass over a lane); none on a bridge (it has its towers).
- **The concrete's roughness map is not shipped** (the barriers are a few pixels wide, lit matte — PHONE FIRST).
- **`?bot=` speaks the new names** (ace · great · decent · first · novice).
- **NOT built, as asked:** obstacles (only if the retuned road still feels easy); the real Art Deco bridge + the title (still P2A's
  placeholder).

## THE LOOK REVIEW (three passes; the shots: `Downloads\NEON\sideways-p2b\`, never the repo)
1. First dressed shots (night + day at 390): the asphalt, the lamps and the signs were in — and a black bow-tie lay behind the car by
   night (a NaN in the gloss: the headlights' lane had a negative width behind the car), the day asphalt was as bright as its lines,
   the chevrons read as slashes (three small arrows on a face seen at an angle), the lamps' pools were milky.
2. Second: the NaN fixed; the day asphalt dark again under white lines; two bold arrows a face, the face turned to the camera +
   tilted back; softer, warmer pools. Found: a lamp's pool floated past the barrier as an orange blob over the clouds; the signs sat
   far out, half cut by the screen's edge.
3. Third: the pools are cut off at the barrier's foot; the signs moved in against the barrier. Then EVERY SKY STAGE at 390 × 844 ·
   402 × 874 · 430 × 932 @3, day AND night (24 shots, as contact sheets) + 1440 × 900: the road, its edges and the car read crisply
   against each — dark asphalt + white lines + cream tops against peach, rose, gold, mint; the neon tubes + their wet bands against
   purple, magenta, teal, midnight.

## THE TESTS THIS PASS RAN (the beelink; every server it started is stopped — see the end)
- **Unit** `node --test tests/*.test.mjs`: **3,299 / 3,299** (P2A: 3,297 — the meaner corners + the chevrons, the road, the calm camera in;
  NEXT's test out; the 360-seed sweep runs both modes × every stage on the retuned road).
- **Cross-engine** `sideways-cross.mjs`: **13 / 13** — 240 seeds × both steering modes × every stage end on the SAME tick · corners ·
  GEAR UPs · hash in Node, Chromium and WebKit (JavaScriptCore); three recorded logs replay the same in each; THE COURSE itself — its
  stages, bridges, speeds, hairpins, tight links and THE CHEVRONS (9 bridges + 153 – 195 signs in 6 km) — sample for sample.
- **The lab E2E** `sideways-lab.mjs`, whole, on the final code: **269 / 269** (Chromium + WebKit) — load · input · run · out · steer ·
  sky · ghost · road · look · camera · shots · speed · stutters · alloc · webkit. PRESS → DRAWN p50 1 frame / 16.4 ms · p95 1 frame /
  16.6 ms; both steering modes + THE SETTING driven by real touches → replay = live in the page AND in Node; THE GHOSTING: 0 stray
  glow cells in 27 pictures (`?glow=p2a`: up to 19,317); THE ROAD: 93 windows hold exactly the course's signs + lamps, every sign on
  the outside of its corner; **60.0 fps at 4× CPU on the hardest road with the road dressed (0 of ≈ 1,172 frames over 20 ms, night +
  day, the real car + the box); a whole 75 s run at 4× CPU through 3 GEAR UPs: 0 of ≈ 4,525 frames over 20 ms**; draw calls **33
  night · 27 day (P2A: 21 · 22; the line: 40)**; the lab's own garbage 1.2 – 1.3 KB / s, three.js's 47 (night) · 29 (day) — P2A's
  level; WebKit: the page, a held press, a run, replay = live, JavaScriptCore = V8 on its log.
- **The smoke test**: **33 / 33**, with THE PAGES LOAD (`/sideways-lab` in Chromium + WebKit), on fresh emulators.
- **The sim**: 200 seeds × both modes (the table above); + the look-ahead's A/B on 400 seeds a rank (20 · 21 · 22 · 24 m).
- **The asset build** `python -P -E scripts/build-sideways-assets.py --only=road`: the four pictures wrap (their seams within their own
  neighbours' difference); 191 KB; the two models copied byte for byte.
- NOT RUN (untouched): the rules tests, the `/api` tests, every other game's E2E, the harbor suite.
- **What the proofs cost on the way (named):** three.js's garbage stood at 949 KB / s for an hour (one material on both an instanced
  and a plain mesh; a twin sharing its original's material) — found by the alloc check, fixed; the E2E's `run` drives at `?speed=55`
  now (its thumb is a touch over the wire; the road starts 20 % faster); its `sky` / `road` "nothing loaded" checks wait for the web
  fonts first (a font landing late was read as a request of the run, 1 run in 3).
- **The servers:** this pass started its own plain `serve.mjs` on :5173 (the look + every E2E run), then fresh emulators +
  `serve.mjs --emu` on :5173 for the smoke test — ALL STOPPED by their PIDs at the end. The owner's preview server on :5190 was there
  before the pass and is left running.

## THE INBOX
Read at the start, after each group's commit and before the final tests: no entry for SIDEWAYS P2B. This pass's OPEN FOR BEN appended.
