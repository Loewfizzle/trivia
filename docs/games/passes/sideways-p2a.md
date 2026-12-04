# SIDEWAYS — P2A: THE FEEL FIXES + THE SKY (Dec 3 2026 — the steering, the stages + bridges, the sky / water / clouds, sharpness, stutters)

The owner's verdict on P1: "we're onto something good." This pass fixes what his phone found (a correction tap that turned the car into
the wall; soft at 2×; stutters; a capsule button) and builds the world the road flies over. The game's doc: `docs/sideways.md`. The
owner's decisions: `docs/games/plan.md` "SIDEWAYS — the owner's decisions after P1 (Dec 3)". Still the lab only: `/sideways-lab`.

**RE-PUBLISH: NO** — zero server writes: `database.rules.json`, `/api` and every server file are untouched; the lab makes no server
call at all (its test reads the request list).

## OPEN FOR BEN
1. **THE STEERING — compare the three on your phone, the winner becomes the game** (the same road each: the seed is in the link):
   - ROAD-AHEAD (the default): `https://www.neonspeakeasy.com/sideways-lab?seed=7`
   - SPLIT: `https://www.neonspeakeasy.com/sideways-lab?seed=7&steer=split`
   - NEXT (P1's): `https://www.neonspeakeasy.com/sideways-lab?seed=7&steer=next`
   (on the beelink: `http://192.168.1.187:5190/sideways-lab?…`; drop `seed=7` for a new road each run; the panel's STEERING row flips it too.)
2. **YOUR iPHONE'S STUTTERS — I could not reproduce them here** (below: "THE STUTTERS"). Open the LAB panel BEFORE a run, drive, and
   read it at OUT: the line `STUTTERS … this run` now NAMES each frame over 20 ms (road · pic · shader · dom · gear · tier · look ·
   frame) + the sharpness tier the phone settled on. A screenshot of the panel after a 40 s run tells the next pass where to look.

Nothing else is yours to decide; the calls below are yours to overrule.

## THE SIM'S CURVE, PER STEERING MODE (200 seeds each — `node scripts/sideways-sim.mjs`; a run stopped at 600 s)
| who (lasts p10 · **p50** · p90 s) | ROAD-AHEAD (the default) | SPLIT | NEXT (P1's rule) | P1 itself |
| --- | --- | --- | --- | --- |
| THE ACE, 90 s from the start · on the hardest road | NEVER OUT: 200 / 200 · 200 / 200 | NEVER OUT: 200 / 200 · 200 / 200 | NEVER OUT: 200 / 200 · 200 / 200 | never out |
| `sharp` (± 17 ms) — the best skill | 213 · **277** · 406 | 227 · **280** · 402 | 180 · **239** · 309 | 156 · **204** · 257 |
| `decent` (± 50 ms) — THE MID BOT | 101 · **168** · 208 | 111 · **165** · 205 | 48 · **122** · 184 | 34 · **103** · 163 |
| `casual` (± 83 ms) | 33 · **58** · 101 | 23 · **51** · 95 | 15 · **75** · 131 | 11 · **66** · 105 |
| `rookie` (± 133 ms) | 11 · **23** · 44 | 8 · **19** · 45 | 8 · **38** · 86 | 9 · **38** · 75 |

- **THE CURVE HELD THROUGH THE STEPPING:** NEXT (P1's own rule) on the staged road = the mid bot 122 s (P1: 103), the sharp 239 (204),
  the rookie 38 (38) — the bridges are 3.4 s of free road every half minute, about + 10 %. THE ACE is never out in any mode, from the
  start or on the hardest road. Every run's log replays to its live run (200 / 200 a row).
- **ROAD-AHEAD + SPLIT are easier for a decent thumb** (≈ 165 s, the sharp ≈ 280 s): a correction is possible now. For the two
  slow-handed bots they read harder (casual 58 / 51 s, rookie 23 / 19) — that is the bots' hands (their shortest hold is 0.30 – 0.38 s:
  a rule that can turn both ways lets such a hand overshoot its own correction), not a prediction for a person, who corrects with a
  far shorter tap. Named in the calls below.
- GEAR UPs crossed (p50): sharp 8 · 8 · 7 — decent 5 · 5 · 3 — casual 1 · 1 · 2 — rookie 0 · 0 · 1 (ROAD-AHEAD · SPLIT · NEXT).

## THE STUTTERS — before → after (the beelink, Chromium on its GPU, 390 × 844, a 4× CPU throttle)
| the run | P1 (the canvas at 2×) | P2A (the canvas at 3×, the sky + the water + the clouds in) |
| --- | --- | --- |
| A WHOLE RUN from the start line, 75 s, the same ghost (2 GEAR UPs on P2A) — frames over 20 ms | **1 – 3** of ≈ 4,500 (its start frame; once the test browser's own 0.6 s stall) | **0** of ≈ 4,530, night + day — the meter names nothing |
| … the same with the panel OPEN | 3 | 0 – 1 (the one = the browser's stall) |
| the hardest road, 20 s | 0 of 1,172 | 0 of ≈ 1,170, day + night, the real car + the box; 60.0 fps, p99 16.9 ms |
| draw calls | 20 night · 21 day | 21 night · 22 day |

- **HONEST: your iPhone's 34 frames over 20 ms in 44 s did NOT reproduce on this machine, on P1's code or the new one** — its GPU is
  too strong and a CPU throttle only slows our own JavaScript, which is ≈ 1.5 ms a frame even at 4× (a frame that rebuilds the road's
  window: + 0.3 ms). So the "before" on this machine is already ≈ 0, and the proof has to come from your phone (OPEN FOR BEN 2).
- **What was done anyway** (every cause FREEFALL's hunt found, closed here before it can bite): every picture of the look — the four
  sky stages, the clouds, the ripple map — is decoded off the frame and UPLOADED behind the opening, and two frames of every pass are
  drawn (every program compiles there) BEFORE "TAP TO DRIVE"; a GEAR UP's crossfade mixes two pictures already on the GPU (it loads
  nothing, compiles nothing — tested from the texture / program / request counts across a bridge); the sun's shadow map is drawn once a
  frame, not once a pass; a quality step is only ever made at a quiet moment (the start line, OUT), never in a run; a look that turns
  mid-run uploads first, then turns.
- **The likeliest cause on your phone — a guess, named as one:** the meter itself. You read P1's numbers off the OPEN panel, and P1's
  panel rewrote its text over the canvas twice a second while you drove; 34 in 44 s is about that rate. **The page is no longer
  written while the car is driven:** an open panel says "driving" once at the start line and paints the run's numbers at OUT
  (`?live=1` paints it live, if you want to see the difference); the one write a run still makes — the CORNERS number — sits in a box
  of its own. If the panel WAS the cause, your next run reads ≈ 0; if not, the line now names what it is.

## THE LAB LINKS (after this push's deploy; on the beelink swap the host for `http://192.168.1.187:5190`)
- the game as it is (ROAD-AHEAD, the phone's GAME LOOK): `https://www.neonspeakeasy.com/sideways-lab`
- by night / by day: `…/sideways-lab?look=night` · `…/sideways-lab?look=day`
- one sky stage pinned: `…/sideways-lab?look=night&stage=3` (1 purple · 2 magenta · 3 teal · 4 midnight; day: 1 peach · 2 rose · 3 gold · 4 mint)
- a bridge + its GEAR UP sooner than half a minute in: just drive — the first bridge is ≈ 30 s up the road; `…?bot=ace` lets a ghost drive it for you
- the hardest road: `…/sideways-lab?from=8`
- the sharpness A/B: `…?tier=2` (3×) · `…?tier=1` (2×, what P1 drew) · `…?tier=0` (1.5×)

## WHAT WAS BUILT
- **Step 0:** your decisions → `docs/games/plan.md`; the lab export (0 open FIX marks).
- **GROUP 0 — THE STEERING** (`tuning.js` · `engine.js` · `bot.js` — pure, integers): three modes, the mode PART OF THE RUN (its table
  → its replay + its hash from tick 0). ROAD-AHEAD (default): at the press, the side of a look-ahead point on the centre line 20 m up
  the road, seen from the nose (the sign of a cross product, whole numbers); inside a 0.75 m deadband the upcoming corner's side; kept
  for the hold. SPLIT: the half of the screen; the log carries the side. NEXT: P1's rule — **proven unchanged** before the road changed
  (P1's 40 recorded bot runs + their logs ended on the same tick · corners · metres). THE LOG V2: the input events (`tick * 4 + the
  input`), bumped cleanly — the version is in the hash, a V1 list is refused, never misread. The bots speak their run's steering.
- **GROUP 1 — THE STAGES + THE BRIDGES** (`tuning.js STAGES` · `course.js`): P1's curve by distance → 9 stepped stages (each row = P1's
  curve at the stage's middle), a stage ≈ 31 – 33 s with its bridge; its last corner is THE RETURN (the road comes back to exactly
  straight-up); a bridge 70 – 105 m (3.3 – 3.5 s); GEAR UP two fifths across — the speed + the width climb to the next stage's over the
  rest of the span. The car reports `stage` · `bridge` · `gearTick`. The view: a PLACEHOLDER bridge (two towers, straight cables).
- **GROUP 2 — THE SKY** (`scripts/build-sideways-assets.py` · `sky-data.js` · `view.js`): the build reads your delivery (never edits it)
  → the 8 stages at their real 1280 × 720 (WebP q 96, 842 KB the eight; a sky that would band fails the build), the clouds' atlas,
  the generated palette, CREDITS.md. ONE backdrop band at full sharpness with mipmaps; the crossfade on every GEAR UP (2 s, looping);
  `?stage=1..4`; the water mirrors the sky's own picture (no second render) + the glitter path; three layers of clouds below the deck.
- **GROUP 3 — THE FIXES:** FULL SHARPNESS (the canvas at the phone's 3×; the soft pass at half; the bloom at CSS size; the kit's
  automatic tiers) · THE STUTTERS (the meter, the warm-up, the page not written in a run) · NO PILLS (the OUT card's DRIVE AGAIN = the
  shell's end-screen bar: a rounded rectangle, hot pink).
- **GROUP 4 — TESTS + DOCS:** below; `docs/sideways.md` (rewritten for the steering, the stages, the sky, the assets), this log,
  ROADMAP + its history, `docs/testing.md`, CLAUDE.md (its two SIDEWAYS lines — no new line).

## CALLS I MADE (yours to overrule)
- **ROAD-AHEAD looks 20 m up the road, with a 0.75 m deadband.** Shorter and a press just before a corner still sees straight road;
  longer and, on the late road's short straights, the point is already in the NEXT corner — your issue again. One number each in
  `tuning.js` (`look` · `dead`).
- **ONE road for all three modes** (the same stages, the same seed = the same road): the compare is fair. The mid bot lasts longer
  under ROAD-AHEAD + SPLIT than under NEXT (the table above) because a correction is now possible — if one of them wins, the stages can
  be stepped up to bring the mid bot back to ≈ 100 s; that is a number change the sim re-proves in minutes, after your pick.
- **In SPLIT a thumb that SLIDES to the other half turns the other way** without lifting (the turn follows the thumb); with two thumbs
  down, the newest speaks. In SPLIT the space bar does nothing (no side) — the left + right arrows are the two halves.
- **GEAR UP is two fifths across the bridge**, not at its start or its end: you settle on the bridge first, the sky has turned and the
  speed has climbed by the time you leave it. P3's gear-up sound has its moment there (`gearTick`).
- **A bridge always runs STRAIGHT UP THE SCREEN** (toward the sun in the sky's picture — your paintings' view): the stage's last corner
  brings the road back to exactly that. So a stage has its table's corners, or one more when the road was too near straight-up for one
  corner to bring it back.
- **Stage 1 is a little gentler than P1's first 500 m on average** (28 – 50° corners): one speed a stage means the very first corners
  can't be P1's 25 – 40° while the rest of the stage is harder.
- **`?from=` now counts STAGES, not metres** (`?from=8` = the hardest road). An old `?from=7000` link still lands on the hardest road.
- **P1's SKYLINE OF BLOCKS IS GONE.** The far skyline is the painting's now; near blocks stood in front of the horizon's skyline and of
  every cloud. The clouds + the water + the piers are what the road flies over.
- **The sky band is the top FIFTH of an upright phone** — the picture across the screen at 91 % of its real size, the whole sky. The
  road is drawn over it (it runs up into the band; nothing of the road ahead is hidden). On a wide window the picture still spans the
  window and the band shows its lower rows (the sun + the skyline), capped at 26 % of the height.
- **The water is 70 m below the deck; the clouds at −54 · −33 · −16 m; about a third of the view is cloud.** A view's numbers
  (`view.js`).
- **The road's lighting does NOT follow the stage** (your "the road itself always stays crisp and high-contrast"): the same asphalt,
  the same white lines under every sky. The day asphalt went a shade darker than P1's, the edge lines a little wider.
- **The HUD's CORNERS is white with a hard dark edge** (it sits in the sky band now: peach, gold and mint by day).
- **The placeholder bridge: no beam across the road** (a beam at tower height would hide the car from the overhead camera for a
  moment each crossing) — P2B's real one has to answer that.
- **The panel does not repaint while you drive** (above). `?live=1` if you want it live.
- **The OUT card says DRIVE AGAIN** (TAP TO DRIVE AGAIN does not fit the bar's letters at 390); a tap anywhere still drives again.
- **The bots keep P1's hands exactly** (so NEXT's numbers are P1's and the three modes are compared on equal terms). Their shortest
  hold is long (0.23 – 0.38 s); with a rule that can turn BOTH ways the slow-handed ones (casual, rookie) overshoot their own
  corrections — their numbers under ROAD-AHEAD + SPLIT are a floor for a human with the same reactions, not a prediction.
- **three.js's own garbage line moved** (45 → 56 KB / s night, 30 → 37 day): the soft pass is one more render call, a call costs ≈ 7.
  Measured 48 · 30 after giving the soft pass + the glow pass scenes of their own (two objects each).

## THE LOOK REVIEW (three passes; the shots: `Downloads\NEON\sideways-p2a\`, never the repo)
EVERY SKY STAGE at 390 × 844 · 402 × 874 · 430 × 932 @3, day AND night (24 shots) + 1440 × 900, a bridge, the GEAR UP mid-fade,
SPLIT's guide, the OUT card, the panel — looked at as contact sheets a size.
1. First shots (all 8 stages at 390): the road reads crisply against every one — dark asphalt + white lines + the neon tubes against
   purple, magenta, teal, midnight; grey + white + cream against peach, rose, gold, mint. But the clouds were nearly absent (the
   cloud field is sized for a wide window: under one cloud was in a phone's view) and the water was glass.
2. Second: the field made dense (39 clouds), the ripples made to catch the light, the glitter path stronger; the placeholder towers
   were two flat hot-pink slabs by night → lit violet towers, neon cables. Found in the sheets: the night clouds were milky (too much
   glow), SPLIT's hint ran off both edges at 390, and at 1440 × 900 the sky was a narrow picture with washed bars either side + a
   speckled water under them.
3. Third: night clouds = dark bodies with a low glow from below; day clouds get form (shaded undersides); the hint shortened (HOLD THE
   SIDE YOU TURN TO); the wide layout rebuilt — the picture always spans the window, the band crops to its lower rows.
Rough by design (P2B / P3's): the placeholder bridge, no sound, no GEAR UP cue on the HUD, no title.

## THE TESTS THIS PASS RAN (the beelink; every server it started is stopped — see the end)
- **Unit** `node --test tests/*.test.mjs`: **3,297 / 3,297** (P1: 3,290 — 7 more: the stages + bridges, the three steering modes, NO
  PILLS, the steering on the page, THE SKY, THE STUTTERS; the 360-seed sweep now runs every mode × every stage, 40 s a seed).
- **Cross-engine** `sideways-cross.mjs`: **13 / 13** — 240 seeds × the three steering modes × every stage end on the SAME tick ·
  corners · GEAR UPs · hash in Node, Chromium and WebKit (JavaScriptCore); three recorded logs, one a mode (the SPLIT one carries its
  sides), replay the same in each; THE COURSE itself (stages, bridges, speeds — 6 km on three seeds) sample for sample; the direction table.
- **The lab E2E** `sideways-lab.mjs`, whole, on the final code: **215 / 215** (Chromium + WebKit) — load · input · run · out · steer ·
  sky · look · camera · shots · speed · stutters · alloc · webkit. PRESS → DRAWN p50 1 frame / 16.8 ms · p95 1 frame / 17.2 ms (a real
  thumb by CDP touches); each steering mode driven by real touches → replay = live in the page AND in Node; a GEAR UP's fade 0 → 0.46
  (1 s) → 1 (2 s) with nothing loaded or compiled; 60.0 fps at 4× CPU on the hardest road (0 of ≈ 1,172 frames over 20 ms, 21 / 22
  draw calls); a whole 75 s run at 4× CPU: 0 of ≈ 4,500 frames over 20 ms, night + day; the lab's own garbage 2.0 KB / s; WebKit: the
  page, a held press, a run, replay = live, JavaScriptCore = V8 on its log.
- **The smoke test**: **33 / 33**, with THE PAGES LOAD (`/sideways-lab` in Chromium + WebKit).
- **The sim**: 200 seeds × three modes (the table above); every run's log replayed to its live run.
- **The asset build** `python -P -E scripts/build-sideways-assets.py`: the 8 stages pass the banding + horizon checks (the worst row
  step 3.0 – 4.4 → 3.1 – 4.1 levels — the delivery's own grain; the longest tread 1 – 4 → 3 – 5 rows; horizon rows 551 night · 577 / 578 day).
- NOT RUN (untouched): the rules tests, the `/api` tests, every other game's E2E, the harbor suite.
- **The servers:** this pass started its own plain `serve.mjs` on :5173 (for the look + the first E2E runs), a P1 worktree's on :5174
  (the stutters' "before"), then the emulators + `serve.mjs --emu` on :5173 for the final runs — ALL STOPPED by their PIDs at the end;
  the P1 worktree is removed. The owner's preview server on :5190 was there before the pass and is left running.

## THE INBOX
Read at the start, after each group's commit and before the final tests: no entry for SIDEWAYS P2A. This pass's OPEN FOR BEN appended.
