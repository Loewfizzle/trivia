# SIDEWAYS — P1: THE FEEL LAB (Dec 3 2026 — the engine, the sim, the lab page, the real car)

A new game's first pass: is holding a thumb to drift a neon car round an elevated highway FUN on the iPhone in five minutes? Nothing
else is built until that answer. The game's doc: `docs/sideways.md`. The owner's decisions: `docs/games/plan.md` "SIDEWAYS (Dec 3)".

**RE-PUBLISH: NO** — zero server writes: `database.rules.json`, `/api` and every server file are untouched. The lab makes no server call
at all (its test reads the request list).

## OPEN FOR BEN
1. **THE VERDICT — play it:** `https://www.neonspeakeasy.com/sideways-lab` (after this push's deploy) · on the beelink:
   `http://192.168.1.187:5190/sideways-lab`. Tap to drive, hold anywhere to drift, release to straighten. The LAB tab (top left) is the
   meter + the switches. Fun → the rest gets built; not fun → say what felt wrong and which switch came closest.
2. **THE STRAIGHTEN is my addition to your rule.** You wrote "released → turning stops and the slide settles straight". Built exactly
   that — plus, while released, the nose eases onto the road's own direction (≤ 0.3° a tick: it lines the car up on a straight, it can
   never take a corner). Without it a few degrees left over after a corner walk the car off a long straight with no way to answer (the
   one button only turns toward the NEXT corner). `?assist=0` is your rule to the letter — the panel's STRAIGHTEN · off. Keep, soften or cut.
3. **THE LATE ROAD asks for a quick thumb, not one long slide.** At the start a corner is one or two holds of about half a second.
   From ~3.7 km on, the straights are short enough that the ace feathers (4 short holds a corner) and a thumb that can only flip every
   third of a second is out within a minute. If you want the late game to stay long slides, the levers are `?grip=` (less lag: try
   `tighter`) and `?turn=` (`faster`) — tell me which feels right and the sim re-proves the curve in minutes.

Nothing else is yours to decide; the calls below are yours to overrule.

## THE METER'S NUMBERS (the beelink — Chromium on its GPU, 390 × 844 @3, the view at 2)
- **PRESS → DRAWN:** p50 **1 frame / 16.7 ms** · p95 **1 frame / 17.2 ms** (a real thumb by CDP touches, six presses corner to corner;
  from the page hearing the press to the frame that drew the turn being handed to the GPU). From the touch event's own stamp: 49 ms —
  headless Chromium queues an injected touch three frames; a phone does not. **Your iPhone's own number is on the panel.**
- **4× CPU, the hardest road, a ghost driving 20 s:** **60.0 fps** by night and by day, the real car and the box; frame p95 16.8 ·
  p99 16.9 ms; 0 of 1,172 frames over 20 ms.
- **Draw calls (the busiest frame):** night 20 · day 21 — **the real car = the box car** (16.6k / 23.4k triangles real, 13.1k / 16.5k box).
- **Garbage in play:** the lab's own code makes ≈ 2 KB of objects a second (1.2 – 2.1 across the runs) (HIGH RISE's line: 12); three.js 42 (night) · 23 (day).
- NOT MEASURED: a real iPhone (that is what the lab is for). WebKit here is software GL — it proves the page + the engine, never a frame time.

## THE SIM'S CURVE (200 seeds each — `node scripts/sideways-sim.mjs`)
| who | lasts p10 · p50 · p90 (s) | corners p10 · p50 · p90 |
| --- | --- | --- |
| THE ACE, 90 s from the start · from 3,700 m · from 7,000 m (the hardest road) | NEVER OUT: 200 / 200 · 200 / 200 · 200 / 200 | 34 · 43 · 43 a run |
| `sharp` (± 17 ms) — the best skill | 156 · **204** · 257 | 64 · 86 · 111 |
| `decent` (± 50 ms) — THE MID BOT (target 60 – 120 s) | 34 · **103** · 163 | 11 · 38 · 64 |
| `casual` (± 83 ms) | 11 · **66** · 105 | 3 · 23 · 39 |
| `rookie` (± 133 ms) | 9 · **38** · 75 | 2 · 12 · 27 |

THE CURVE itself (speed 19 → 30 m/s over 7 km, angles 25 – 40° → 60 – 106°, straights 44 – 60 m → 10 – 19 m, half width 7.5 → 6.0 m,
radius always ≥ 1.18 × the car's own circle): `docs/sideways.md` "THE TUNING TABLE".

## WHAT WAS BUILT
- **Step 0:** your decisions → `docs/games/plan.md` "SIDEWAYS (Dec 3)"; the lab export (0 open FIX marks).
- **GROUP 1 — THE ENGINE** (`js/games/sideways/` tables · tuning · course · engine — pure, integers only): the direction table baked
  by `scripts/build-sideways-tables.mjs`; fixed point + A16 angles; 60 ticks a second; THE COURSE = f(seed) (a centre line sampled every
  half metre, straights + corners in a ± 50° band, built ahead into a ring); THE DRIFT (held = the nose turns toward the next corner's
  side, the moving direction closes a share of the gap = the slide; released = it settles + THE STRAIGHTEN); OUT; a run = (seed, the
  flips' ticks); `replay` = the same step. One tuning table.
- **GROUP 2 — THE SIM + THE GHOST BOTS** (`bot.js` · `scripts/sideways-sim.mjs`): THE ACE (a look-ahead) + four skills. Two things the
  sim found before any pixel: (a) the first ace steered by TEN DABS a corner — not a drift, and nothing a thumb can do → the turn rate
  came down to the corners' own (one hold a corner) and every bot got a human's tap limit; (b) **a corner is clearable only when its
  radius is over the car's own circle** (speed / turn rate) — wider roads changed nothing — so THE CURVE's radius follows the speed.
- **GROUP 3 — THE LAB** (`sideways-lab.html` · `css/sideways-lab.css` · `lab.js` · `view.js`): hold anywhere; the press at the next
  tick, the turn drawn in the next frame; the angled camera that follows + leads; the deck, barriers, piers, water, skyline; skid trails
  from the rear wheels; DAY + NIGHT off the phone's GAME LOOK; CORNERS + the OUT card; THE PANEL (THE FEEL METER, the seed, the
  switches, THE REPLAY LINE). In the local server's page map, THE PAGES LOAD list, CLAUDE.md's page list.
- **GROUP 4 — THE REAL CAR** (`car.js` · `assets/sideways/models/car.glb` + `CREDITS.md`): your file byte for byte, the exact credit
  line; our own reader; the Paint material = the colour (`?paint=`); the wheels spin by the distance; night = lamps + flares + headlight
  pools + an underglow + a half-size bloom, day = a real shadow; `?car=box`.
- **GROUP 5 — TESTS + DOCS:** below; `docs/sideways.md`, this log, ROADMAP + its history, `docs/testing.md`, CLAUDE.md (a doc row, the
  page list, one line).

## CALLS I MADE (yours to overrule)
- **THE SIDE IS TAKEN AT THE PRESS** and kept for the whole hold (your text: "toward the side of the NEXT corner"). A hold that flipped
  sides the moment the car passed a corner's end would be a nasty surprise mid-slide; one hold = one direction.
- **A corner counts the moment its last sample is behind a car still on the road** — the HUD ticks at the exit, not half a second later.
  (So a car that never turned can score 1 on a gentle first corner before it is off.)
- **THE GRACE = 0.35 m** past the painted edge line; the barrier is drawn 1.6 m past the line, so an OUT car has visibly reached it.
- **THE CAR IS ARCADE SIZE: × 3.6, not the notes' × 2.8.** At real size (4.3 m) it is 44 pt long on a 390 pt phone — LIGHTS OUT's lesson
  (too small to feel). At 3.6 it is 2.8 × 5.5 m, a fifth of the 15 m road, ≈ 72 pt long.
- **NO 180° TURN:** the model's nose is −Z, which is already "up the screen" in three.js (the notes' half turn is for a +Z game) — checked
  on the screenshots (the wing is at the back, the pop-up lamps at the front).
- **THE FIRST TAP starts the run and is not a drift**; after OUT a tap ANYWHERE drives again, but not in the first 450 ms (a thumb still
  down from the crash). A new road each run unless `?seed=`.
- **The road's band = ± 50°** around up-the-screen, corners turn the other way 82 % of the time.
- **THE CEILING** 30:00 (the site's rule for every endless game), hidden.
- **The dice:** LIGHTS OUT's xorshift32 (`js/games/lightsout/rng.js`) + `core/rng.js#hashString` — the project's existing integer ones
  (your "use the existing seeded integer PRNG"); `core/rng.js`'s own dice return fractions, so not those.
- **The pink tube is the shell's** (`ui/components.js#tubeButton`); it brings `js/firebase.js` along as a FILE (the wrappers — nothing is
  opened, no SDK is loaded; the test's request list shows no database host).
- **THE CAR's CREDIT is also ON THE LAB's PANEL** (its last line, both links): `CREDITS.md` is in the repo as you asked, but a `.md` never
  ships to the live site (`.vercelignore`) — CC BY wants the attribution where the car is served. Found after the first push: **this pass
  made TWO tagged pushes** (the second = this one fix + its tests).
- **The lab keeps your best score in this browser** (`localStorage sw:lab:best`) — nothing leaves the phone.
- **PRESS → DRAWN shows two stopwatches** (from the page hearing the press · from the touch's own stamp), because they differ in a
  headless browser and the honest one for the page is the first.
- **Sizes of things you did not specify** (in `view.js`, a view only): 58° down, 46° of view, 30 m of road across a phone; piers every
  32 m; skid marks fade in 7 s.
- **The skyline sits BELOW the deck** (roofs under the road): tall blocks loomed over the camera and could hide the road.

## THE LOOK REVIEW (three passes; the shots: `Downloads\NEON\sideways-p1\`, never the repo)
390 × 844 · 402 × 874 · 430 × 932 @3 + 1440 × 900, day AND night, the real car; + the box car, cyan / gold paint, `?from=7000`, the OUT
card, the panel, WebKit at 402 by day + night.
1. First shots: the wheels sat at twice their distance from the body (each wheel piece carries its own offset from its hub — the reader
   ignored it) · the night was too dark, the car read purple · the water was big soft blobs · the LAB tab had no box. All fixed.
2. Second: the night road + its edge lines read; the paint glows a little of itself by night (hot pink in the dark); the skyline
   lowered; the water became thin crests — but a wallpaper of the same squiggle.
3. Third: the crests in loose patches; the panel marks the switch that is ON (a mark + its frame, not the colour alone); the meter's
   frames are the run's (never the page's first second). **A GLSL reserved word (`patch`) broke the water's shader in this pass — the
   E2E's page-error check caught it before the push.**
Rough by design (your "rough is fine"): flat blocks for buildings, no sound, no smoke, no camera juice beyond a short shake at OUT.

## THE TESTS THIS PASS RAN (the beelink; every server it started is stopped — see the end)
- **Unit** `node --test tests/*.test.mjs`: 3,290 (21 new: `sideways-engine` 9 · `sideways-seeds-1 … 4` (360 seeds: replay = live, THE
  ACE never out) · `sideways-lab` 8).
- **Cross-engine** `sideways-cross.mjs`: 9 / 9 — 240 seeds end on the SAME tick · corners · hash in Node, Chromium and WebKit
  (JavaScriptCore); three recorded logs replay the same in each; the direction table reads the same at every step.
- **The lab E2E** `sideways-lab.mjs`: 108 / 108 before the credit fix; after it (one check more) the sections it touches — load · input · run · out · webkit — 53 / 53; the shots · look · camera · speed · alloc sections were not re-run (their code did not change) (load · input · run · out · look · camera · shots · speed ·
  alloc · webkit — Chromium + WebKit).
- **The smoke test**: 33 / 33, with THE PAGES LOAD (`/sideways-lab` in Chromium + WebKit).
- NOT RUN (untouched): the rules tests, the `/api` tests, every other game's E2E, the harbor suite.

## THE INBOX
Read at the start, after each group's commit and before the final tests: no entry for SIDEWAYS. Left as it was.
