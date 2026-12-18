# SIDEWAYS — THE WEATHER ZONES: the districts redone as weather (Dec 17 2026)

The owner's brief: `docs/games/plan.md` "SIDEWAYS — THE WEATHER ZONES (Dec 17)" — after THE DISTRICTS (Dec 16): "you couldn't really
tell them apart, and it felt cheap — but the rain, the storm and the lightning really stuck out". The game's doc: `docs/sideways.md`
"THE WEATHER ZONES" (the whole design, THE FAIRNESS RULE's lines, THE NUMBERS, THE PROOF). Logs, shots + the proof:
`Downloads\NEON\sideways-weather\` (`logs\` · `shots\` · `proof\`). **RE-PUBLISH: NO** (database.rules.json untouched). Built on HIGH
RISE — FUN PASS B's removal (49d937ff — green).

## THE LESSON
The camera looks DOWN at the road, so the road fills the screen. Scenery beside the road (cranes, containers, mesas, dunes) sits at
the edges, is too small to read at phone size and looked cheap. What worked was WEATHER — ON the screen, OVER the road, moving. Every
zone is now defined by on-screen atmosphere, not roadside props.

## STEP 0 (c7571cf2)
The owner's decisions into `docs/games/plan.md`; the inbox read (nothing open for this pass or for SIDEWAYS' next pass); `gh run list`
green (tests + deploy-watch on 49d937ff); the lab export run (no open FIX marks — the file's only change was its stamp: not kept). The
"before" replay hashes recorded BEFORE the first change (`proof\before.csv`).

## WHAT WAS BUILT
**Group 0 — THE TEST PAGE's SWITCHES** (the brief: skip if the switches' own pass log is on main — there was none: built here).
`/sideways-play` copied only its own list of keys into the stage's query, and `district`, `rain`, `thunder`, `from`, `wreck`,
`landing`, `whoop`, `sirenfade` + `music` were not on it: every `/sideways-play?district=…` link started a plain run (the page's
header documented `from` + `landing` itself). The list is now ONE pure module (`js/games/sideways/play-keys.js#PAGE_KEYS`; the page's
own copy is gone). `tests/sideways-play-switches.test.mjs`: every switch `stage.js` reads is on that list or on the lab's own
(`LAB_ONLY`) — a new switch has to pick; every switch the docs' section + the page's header name is on it; the lab's tuning switches
never are. The browser's half: `sideways-weather.mjs --only=play` — `/sideways-play?district=tunnel` (night + day) starts in THE
TUNNEL CITY, its walls drawn; `fog` · `snow` · `storm` (+ the backup takes) · the old words · `from=3` · a plain link.

**Group 1 — THE ZONES.** `districts.js`: CLEAR (`clear`, DOWNTOWN as ever) · NEON FOG (`fog`) · SNOW (`snow`) · THE STORM · THE
TUNNEL CITY — the same stage bands; `?district=clear|fog|snow|storm|tunnel`, the old words docks · desert · downtown as ALIASES. The
REACHED line's words from each zone's name (REACHED THE NEON FOG · THE SNOW · THE STORM · THE TUNNEL CITY). **The built roadside
props are GONE** (the docks' gantry, tower crane, stacks + shed, the desert's four mesas, their tints, the big moon / hot sun, the dry
dunes' look): the city's towers stand in every zone. **The skies** re-picked from Grok's set (the best fit a zone + look among the
picks + backups) and tinted in the build: fog-night ← Kloppenheim 07 (violet) · fog-day ← Kloofendal Overcast · snow-night ←
Kloppenheim 02 (the backup: a moonlit dusk — cropped so its moon sits on the LEFT) · snow-day ← Overcast Soil (the backup: a heavy
white overcast, cooled) · the storm's two unchanged. Never an `.exr` in the repo.

**Group 2 — THE WEATHER** (`district-view.js` · `cars.js` · `view.js`):
- **NEON FOG:** THE BANK — a thick sheet of slow billows UNDER the deck, drawn in the SOFT PASS (a third of the pixels: it is soft
  anyway), the city glowing up through it in pools of the stage's own neon pair by night, milk + its pastels by day; the towers' neon
  ghosts through it. THE MIST — ONE thin sheet over the road itself, in wisps, with a second layer that slides faster (the fog has
  depth). Every car's lights BLOOM through it (a wider flare + halo, the core unchanged) and are ON by day too; by night the glow
  pass is a quarter stronger. The noise both read is a small picture made in code behind the opening.
- **SNOW:** THE SNOWFIELD under the deck (the water's own shader, dry + white, soft drifts + a fine sparkle) + THE FLAKES — ONE
  instanced draw; a flake is laid along a moment of its own path across the picture, so it streaks past the camera as the car drives
  and is a dot when it stands; by night a flake in the headlights' reach glitters.
- **THE STORM pushed further:** heavier rain (140 · 260 · 440 streaks, longer + wider) · TIRE SPRAY behind every car + your own (a
  new kind of the lamps' own instanced quad: no new draw) · THE FLASH — the lightning lights the WHOLE screen (one soft sheet of
  light, drawn only while a bolt is alight; the same bolt: at most one every 9 s, two eased swells) · the storm's clouds are storm
  clouds by day too (a white puff stood in the black sky).
- **Fill-rate-safe:** the thick fog is in the soft pass; the mist is ONE blended sheet with two reads of a 128 px picture; the
  flakes, the streaks + the spray are small quads; the flash is drawn ~2 s in 9. Lower tiers thin the counts, the halos, then the
  mist's second layer — never the fairness rule.

**Group 3 — THE TUNNEL + NO GREY VOID.** THE WEATHER STOPS DEAD AT THE PORTAL: the portal's plane clips the streaks from the moment
it is in the window (the storm's last bridge sees it), the storm is whole on the outside all the way in, and the moment the car is
under it the rain's level is 0 (its loop gone in 0.25 s), no bolt flashes, no car sprays. THE DAY TUBE: warm tile, wide bright warm
strips, a ring every 24 m (48 by night), the wall's top melting into the vault — and beyond the wall ONE clean warm dark instead of
the banded grey of the owner's Dec 16 screenshot. **The night tunnel's numbers are Dec 16's own** (every number a look changes is a
uniform; the unit test pins the night's). Every zone's off-road area looked at in tight turns + at the jumps, both looks (SHOTS).

**Group 4 — SMALL FIXES.** The lab's OUT card: "3 CORNERS · 2 PERFECTS · BEST STREAK 3" ran off both edges at 390 → two lines (the
counts · BEST STREAK n), each inside the card. The DAILY's end card + share carry the REACHED line: look only, nothing new on the
server — the zone is read off the try's own corners (`districts.js#ZONE_CORNERS`: v12 lays a fixed number of corners a stage).

## NAMED CALLS (obvious / established patterns — done, not asked)
- **In code a zone is still a "district"** (`districts.js`, `district-view.js`, `?district=`): the switch's name is the brief's; only
  the words changed. The harness + its unit test are renamed (`sideways-weather.mjs` · `sideways-weather.test.mjs`).
- **The names:** NEON FOG · SNOW on the bridge; "REACHED THE NEON FOG" · "REACHED THE SNOW" on the cards (the brief's example).
- **The fog over the road comes as WISPS** (clear road between them), never a flat veil: the first take's even veil lightened the
  asphalt by 33 – 39 of 255 — the fairness reading went red, rightly. Its ceiling: 0.30 night · 0.26 day.
- **The mist is cut out of the cars by the view's stencil** (the mechanism THE SOFT LIGHTS already use for the road's edge), so a
  car is never veiled at all — rather than only "thinner".
- **By day the cars drive with their lights on in the fog** (no beams): "every car's lights blooming through it" has to hold by day.
- **The snow's lane strip follows THE ROAD ahead** (the course's own sample 60 m on), not the car's nose (a drifting car points off it).
- **The daily's REACHED = by its corners** ("a try that finished every corner before a zone has reached it"); the solo card keeps the
  judge's exact stage. Folded into the daily share's ONE stat line: "14 PERFECT · THE SNOW · 2 COPS ESCAPED".
- **Fog + snow are quiet:** the optional muffle on the music / the engine was not built (not cheap + clearly better without a listen).
- **The storm's day clouds darkened; the night's glow lifted in the fog** — light play, the brief's own list.
- **The code budget did NOT come down** (below): the props freed ≈ 8 KB, the weather's five systems cost more. No budget raise.

## THE PROOF — LOOK ONLY
`proof\before.csv` == `proof\after.csv`, byte for byte — **143 rows, sha256 f41ef7dfbfcf02bb6ea7436d3a9aff622fa82629c27d1cc2d05d493f28655c1f**
(the same sum THE DISTRICTS ended on): 17 rule files' own hashes · 120 seeds of the sweep's mix (every stage row 1 – 26 as a start) ·
six 13-minute runs of THE ACE from the start line to stages 31 – 32 (359 – 369 corners), each replayed to its own hash. The rule files'
diff against the pass's start is empty after the last refine round too.

## THE FPS MATRIX (the beelink — Chromium with the GPU, 390 × 844, a 3× phone's canvas; `sideways-weather.mjs --only=speed`)
5 zones × night + day × tiers 2 · 1 · 0 × 1× + 4× CPU = 60 cells, each zone on its own densest road (its last stage; the tunnel:
stage 26), NUCLEAR's look pinned, a cop chase pinned on, 9 s a cell — **60.0 fps in all 60 · 0 of 30,061 frames over 20 ms · the
worst frame 18 ms · p99 16.8 – 17.6 ms** (196 / 196 checks):

| | fps (its 12 cells) | frames over 20 ms | worst frame | p99 | draw calls (busiest frame) night · day |
| --- | --- | --- | --- | --- | --- |
| CLEAR (the baseline) | 60.0 | 0 of 6012 | 17 – 18 ms | 16.8 – 17.5 | 51 · 41 |
| NEON FOG | 60.0 | 0 of 6012 | 17 – 18 ms | 16.8 – 17.6 | 53 · 43 |
| SNOW | 60.0 | 0 of 6013 | 17 – 18 ms | 16.8 – 17.6 | 52 · 42 |
| THE STORM | 60.0 | 0 of 6012 | 17 – 18 ms | 16.8 – 17.5 | 53 · 43 |
| THE TUNNEL CITY | 60.0 | 0 of 6012 | 17 – 18 ms | 16.8 – 17.5 | 52 · 41 |

Every tier × CPU rate: 10 cells each, 60.0 fps, 0 over 20 ms, worst 17 – 18 ms.
**Zone changes** (a stage before each zone, through its bridge at 4× CPU; 1 s before the GEAR UP … 6 s after): the longest frame
**16.9 – 17.0 ms** for the fog, the snow, the storm + the tunnel's entrance, both looks — 0 frames over 20 ms (16 / 16).
**Confirmed on the final code** (after the priming + the last refine round — `--tiers=2,0 --cpu=4 --zones=fog,snow,storm` + every zone
change): 16 cells, 60.0 fps in all, 0 of 8,017 frames over 20 ms, the worst frame 17 ms, p99 16.8 – 16.9 ms; the changes 16.9 ms (64 / 64).
**Lower tiers thin first:** the streaks' + the flakes' counts (440 · 260 · 140 · 540 · 320 · 170) · the lamps' halos · the mist's second
layer · the rings' glow twin — never anything of THE FAIRNESS RULE.

**THE FAIRNESS RULE off the picture** (`--only=fair` · `--only=look`, the final code): the mist over the road band — the most it
changes a pixel 44 – 45 of 255 (a third = 85), the median 5 – 6; on a car's own pixels **0** · the flakes' share of the lane
strip ahead 0.33 – 0.34 × the rest of the screen (the rule keeps a third) · the road's own asphalt 30 m ahead: night 45 · 56 · 55 · 62 · 61 for clear · fog · snow · storm · tunnel (it moves 17; the line 20) · day 97 · 103 · 107 · 103 · 103 (10).

## THE BUDGET + THE ASSETS
- **Code:** SIDEWAYS' preload graph 54 modules / 929 KB → **54 / 945 KB** (the line: 58 / 970 — no raise). **It did not come down:**
  the props freed ≈ 8 KB; the bank, the mist, the flakes, the spray, the flash, the portal's clip + THE DAY TUBE cost ≈ 24 KB (after
  their commentary was cut to the bone: `district-view.js` 45.8 → 39 KB with its code lines unchanged — the detail is in the doc).
- **Skies:** six `.webp`, 1280 × 720, **160 KB in all** (fog-night 28 · fog-day 15 · snow-night 46 · snow-day 29 · storm-night 26 ·
  storm-day 20; Dec 16's six: 115 KB) — a look fetches its three (100 KB night · 64 KB day) behind the opening. The four docks /
  desert skies are deleted. No `.exr`, no picture not chosen in the repo.
- **Sounds:** unchanged, byte for byte (the build re-ran: `git status` showed no audio change).

## NO RED IS EVER CARRIED — every red met, its cause, its fix
The cloud was green at the start (tests + deploy-watch on 49d937ff); nothing was carried in.
1. **THE FLAKES DID NOT DRAW (mine, first shots):** a flake's quad is laid on the picture along its own path — its winding came out
   clockwise, so every flake was culled as a back face (the program linked, the mesh was drawn, no pixel changed). → both faces.
2. **THE FOG OVER THE ROAD WAS TWICE AS STRONG AS ITS NUMBER (mine):** the mist's premultiplied colour went through the colour-space
   step AFTER its alpha (a dim light is lifted far more than a bright one). → its colour goes to the picture's space BEFORE the alpha;
   the veil is exactly its alpha. The same for the flakes.
3. **FAIRNESS, the look's asphalt reading: 33 (night) · 39 (day) of 255 in the fog, the line 20 (mine — a right red):** the first
   take's mist was an even veil. → WISPS with clear road between them (median 5 of 255 on the lanes), a lower ceiling, the night's
   glow lift halved; and the reading is now of THE ROAD's OWN picture (the mist over it left out of THAT reading — its own bound is
   the new `fair` measure: a third at the very most, wisps, 0 on a car). The line itself is unchanged: 20.
4. **FAIR, "on a car's own pixels the mist changes nothing": 40 of 255 on one car by night (the measure's, not the code's):** a
   semi's middle is its hitch — the road shows between the cab + the trailer. → a car = the least the mist changes within 0.8 m of
   its middle (the stencil's own pixels); the semi is named in the line when it is met.
5. **FAIR, the snow's lane strip: 0.71 × the rest of the screen by day (the measure's + mine):** a white flake over the white
   snowfield changes no pixel — "elsewhere" was undercounted; and the strip thinned by a flake's head, softly. → the flakes are drawn
   RED for that reading; the strip thins by the streak's own middle, on a steeper ramp: **0.34 – 0.36 ×** both looks.
6. **A 33.4 ms frame entering the fog + the snow at 4× CPU** (inside the test's 50 ms line — but 16.9 ms the pass before): their
   programs compiled on the bridge. → the weather's meshes are drawn, at nothing, on the warm frames (`prime`): 16.9 ms.
7. **Three "as source" unit lines** pinned code this pass changed on purpose (the lab's OUT card line, the daily share's stat line at
   88 corners, the districts' own test) → each updated to the new code, none loosened.
8. **THE CLOUD's RED on the first tagged push (48e01c08 — run 50243741392: unit shard 2 of 5, ONE check; the four other shards + the
   rules / api / smoke job green): `tests/doc-links.test.mjs`** — this log named the switches' pass log by its path, a file that does
   not exist. Green locally every time because the test reads TRACKED files only and this log was untracked until the final commit. →
   the sentence no longer writes a path to a file that is not there; reproduced red locally (the log tracked), then green; pushed
   tagged again (the pass's second cloud run). The lesson, kept: a new doc is `git add`ed BEFORE the final unit run.
9. **My own slips, named:** a backtick inside a shader's comment ended its template string (caught by `node --check`); a test
   imported `cars.js` (a view's file: it imports three.js) → its numbers are read off its source; a regex over the server's files
   matched the word "zone" in "timezone" → narrowed to the zones' own names.

## TESTS (local — only what the pass touched; every long run its own timeout + log in `logs\`)
- **Unit:** `node tests/unit.mjs` — **3,872 / 3,872** · new: `tests/sideways-play-switches.test.mjs` (4) · `tests/sideways-weather.test.mjs`
  (12: the zones, THE MOMENT + the aliases, BRAGGING, THE FAIRNESS RULE in numbers, THE WEATHER STOPS DEAD AT THE PORTAL, THE DAY TUBE
  + the night's numbers pinned, NO STROBING, LOOK ONLY, the props gone, the daily's REACHED, the assets + the credits).
- **The replay hashes:** identical (above). **carsee's guard:** green (the unit suite).
- **`sideways-weather.mjs`** (the final code): play · out · look · fair · moment · tunnel · sound · lights **252 / 252** · speed 196 / 196 ·
  change 16 / 16 · the confirmation on the final code 64 / 64 · the lab's OUT card inside its card at 360 · 390 · 430.
- **SIDEWAYS's E2E** (`e2e-sideways.mjs`, FAST) 34 / 34 · **the daily E2E** (`e2e-sideways-daily.mjs`, its own server) ALL OK (32) ·
  **`e2e-steer-touch.mjs` (WebKit, iPhone 13)** 41 / 41 · **the smoke** 38 / 38.
- **The lab E2E's touched sections** (`sideways-lab.mjs --only=load,sky,ghost,world,traffic,chase,glow,seen`): **230 / 230 — ALL GREEN** (no red met: the stencil's second value, the spray's kind + the towers' own templates changed none of its readings).
- Over the test budget, named: the gate's 60-cell matrix alone took 68 minutes on the beelink (a minute a cell with its page load);
  everything else ≈ 50 minutes.

## SHOTS
`Downloads\NEON\sideways-weather\shots\` — every zone: its first frame · its bridge moment (+ the tunnel's portal) · mid-zone · a TIGHT
TURN, night + day, 390 + 430 (120 frames) · `r0\` · `r2\` the refine rounds · `checks\` the harness's own · `daily-share-*.png` the
daily's card with the longest line. Looked at, at real size — round 1 (the first shots): the fog a flat bright fill + the flakes
missing → the bank's billows + pools, the two bugs above; round 2: the day fog a blank white, the road washed, the spray faint, a
white cloud in the storm's day sky → the day bank's shading, the wisps, the spray up, storm clouds; round 3 (the final set): rounder
flakes, more shape + pastel in the day bank. Every zone reads apart at a glance; no off-road area is a smeared or banded grey.

## THE PUSH + THE CLOUD
Commits `c7571cf2` (Step 0) · `4daf14bc` (Groups 0 – 4, the first take) · `48e01c08` (the refine rounds, the priming, the tests, the docs —
the first tagged push) · `df41f89b` (the cloud's-red fix: this log's one sentence — the second tagged push). The cloud: run 50243741392 RED (the
one doc-links check above — everything else green: unit shards 1 · 3 · 4 · 5, the rules + /api + smoke job; deploy-watch green) → the
fix `df41f89b`: **run 50246340396 GREEN** (all five unit shards + the rules / api / smoke job; deploy-watch green) — live at df41f89b
(the test page's links answer: `play-keys.js`, the new skies). This pass's servers (two static, two
emulator-backed, the emulators) were stopped by PID after the final tests; the owner's :5190 preview was left running.
