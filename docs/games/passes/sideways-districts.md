# SIDEWAYS — THE DISTRICTS (look only) + THE TUNNEL CITY + THE SOFT LIGHTS (Dec 16 2026)

The owner's brief: `docs/games/plan.md` "SIDEWAYS — THE DISTRICTS (Dec 16)". The game's doc: `docs/sideways.md` "THE DISTRICTS" (the
whole design, THE FAIRNESS RULE, THE SOFT LIGHTS, THE NUMBERS, THE PROOF). Logs, shots + the proof: `Downloads\NEON\sideways-districts\`
(`logs\` · `shots\` · `shots\lights\` · `proof\`). **RE-PUBLISH: NO** (database.rules.json untouched). Built on THE RED CLOUD (green).

## STEP 0 (38e49a3f)
The owner's decisions into `docs/games/plan.md`; the inbox read (nothing open for this pass); `gh run list` green; the lab export
(no open FIX marks). The "before" replay hashes recorded BEFORE the first change (`proof\before.csv`).

## WHAT WAS BUILT
**Group 1 — THE DISTRICT FRAME.** `districts.js` (PURE): the district of a stage (DOWNTOWN 1 – 5 · THE DOCKS 6 – 10 · THE DESERT HIGHWAY
11 – 15 · THE STORM 16 – 20 · THE TUNNEL CITY 21 +, no loop back), `enters` (THE MOMENT's stages), `reachedLine` + `statLine`, the
tunnel's colours, the smooth pulses. THE MOMENT: the district's NAME in GEAR UP's place + style on the bridge that enters it (a GL HUD
sprite a district, 2.6 s; a long name on two lines), the sky + fog's colour + palette crossfading on the stage's own `uFade`.
BRAGGING: the end card's "REACHED THE DESERT" (the judge's own stage — the row's `g`); the share folds it into ITS ONE STAT LINE
("12 PERFECTS · THE DESERT · NEW BEST" — the card steps the line's type down until it fits). `?district=docks|desert|storm|tunnel`
(+ `&look=day|night`) on the lab + the test page (never a clocked run).

**Group 2 — THE DOCKS + THE DESERT + THE STORM** (`district-view.js`). Six skies (Grok's picks — Poly Haven + ambientCG, CC0), cropped
to a 104° window from just under the horizon up, 1280 × 720, the horizon on the look's own row. The roadside through the towers' own
instanced draw: the docks' cranes (strings of lights) + container stacks + a shed over teal water in a sea mist; the desert's mesas
over a DRY ground with dunes, THE BIG MOON / THE HOT SUN in the backdrop (top-left: the score's corner stays clear), a thin dust; the
storm's RAIN (one instanced draw of thin streaks) + LIGHTNING (a slow double swell, at most one every 9 s, f(the clock, the seed)) +
its sound — `rain-loop` well under the engine, `thunder` (its mids brightened in the build), LATE sounds fetched from the desert on;
`?rain=b` · `?thunder=b`.

**Group 3 — THE TUNNEL CITY.** THE PORTAL (62 Deco blocks: a mountain's face, stepped pylons, three neon arches, its neon flaring as
the car goes under) just past the entrance bridge; the tunnel drawn CUT AWAY: walls = a ribbon of the road's own window (a ledge + a
slope a side, never past a tight corner's own centre), two thin light strips a side that breathe on the song's beat (measured:
night-drive 100 BPM, day-drive 81.7), ribs, THE RINGS overhead (one every 48 m), the headlights + the cop's red / blue on the walls,
THE VAULT behind (the soft pass not drawn between windows), WINDOWS TO THE CITY (a 46 m gap in one wall every 420 m — the neon
skyline as DOWNTOWN shows it), THE ECHO (one short feedback delay on the engine + the siren while inside); a colour pair a stage past
21 (six, never the same twice running), white-gold by day. NO STROBING: every pulse is one of `districts.js`'s smooth functions.

**Group 4 — THE SOFT LIGHTS.** THE CAUSE: `cars.js#LAMP_F` read a quad's SHAPE off its BRIGHTNESS (over 1.5 = "a beam") — a cop's bar
became a beam at every pulse's top (brightest along its quad's own edge: the hard line), the chaser's day spill a lit rectangle across
the road; the beam began at its brightest; every quad was depth-tested. NOW: a quad's kind is its own number (a flare · a beam · a
pool), every kind fades to nothing at its quad's edges, a flare carries a soft halo (whole by night, a third by day; the lowest soft
level drops the halos first), a beam swells in from behind the lamps, nothing is depth-tested — and NO LIGHT RECOLOURS THE ROAD's
EDGE OR ITS SIGNALS: the barrier's tops, the ramp's chevrons, THE LANE CALL's arrows + the player's own car write a stencil the lights
stay off. THE CLOSING GLOW: checked on the shots, already soft — unchanged.

## NAMED CALLS (obvious / established patterns — done, not asked)
- **The share's line:** the district is folded into the ONE stat line ("12 PERFECTS · THE DESERT"), the type shrinking to fit — never a
  second line. **The DAILY's end card + share are untouched** (the brief: the daily untouched).
- **The name's place:** in GEAR UP's place on that bridge (it replaces the word "GEAR UP" for that one gear; every other flash waits).
- **THE TUNNEL is drawn CUT AWAY** (the camera is overhead and never turns): walls + rings, no roof. Its crossfade runs on the car's
  PLACE past the portal, not on the bridge's clock. A bridge INSIDE the tunnel is a plain straight (no towers, no cables). No street
  lamps inside. The moon / the sun sit top-LEFT (a pale disc behind the score's white numbers would cost them).
- **The wall strips are THIN and dimmer than the barrier's tubes** — the first take's wide strips out-shone the road's own edge
  (THE FAIRNESS RULE): dropped after the first shots. The first take of the flares washed the cars out: pulled back to the lamps' old
  cores + a faint halo.
- **The skies are warmed with the look's own four** (9 – 28 KB each) — the first take uploaded them behind the run on a bridge; the
  lab's "a crossfade loads nothing" guard went red (textures 58 → 61): the right rule.
- **`thunder-b` + `rain-loop-b` ship** (behind `?thunder=b` · `?rain=b`): both credited (the backup thunder is CC BY).
- **No budget raise:** SIDEWAYS 51 modules / 869 KB → **54 / 928 KB** (the line: 58 / 970).

## THE PROOF — LOOK ONLY
`proof\before.csv` == `proof\after.csv`, byte for byte — **143 rows, sha256 f41ef7dfbfcf02bb6ea7436d3a9aff622fa82629c27d1cc2d05d493f28655c1f**:
17 rule files' own hashes · 120 seeds of the sweep's mix (every stage row 1 – 26 as a start) · six 13-minute runs of THE ACE from the
start line to stages 31 – 32 (359 – 369 corners), each replayed to its own hash. `tests/sideways-districts.test.mjs` holds the rule
files + the server's judge apart from the districts (none names one).

## THE FPS MATRIX (the beelink — Chromium with the GPU, 390 × 844, a 3× phone's canvas; `sideways-districts.mjs --only=speed`)
5 districts × night + day × tiers 2 · 1 · 0 × 1× + 4× CPU = 60 cells, each district on its own densest road (its last stage; the
tunnel: stage 26), NUCLEAR's look pinned, a cop chase pinned on, 9 s a cell:

| | fps (all 60 cells) | frames over 20 ms | worst frame | p99 | draw calls (busiest frame) |
| --- | --- | --- | --- | --- | --- |
| DOWNTOWN (the baseline) | 60.0 | 0 of 501 a cell (0.00 %) | 17 – 18 ms | 16.8 – 17.2 | night 51 · day 41 |
| THE DOCKS | 60.0 | 0 | 17 – 18 | 16.8 – 17.4 | 51 · 41 |
| THE DESERT HIGHWAY | 60.0 | 0 | 17 – 18 | 16.8 – 17.2 | 51 · 41 |
| THE STORM (210 · 130 · 70 streaks by tier) | 60.0 | 0 | 17 – 18 | 16.8 – 17.4 | 52 · 42 |
| THE TUNNEL CITY (5 – 6 rings, the walls) | 60.0 | 0 | 17 – 18 | 16.8 – 17.2 | 52 · 41 |

**District changes** (a stage before each district, through its bridge at 4× CPU; 1 s before the GEAR UP … 6 s after): the longest
frame **16.9 – 17.1 ms** for the docks, the desert, the storm + the tunnel's entrance, both looks — 0 frames over 20 ms.
Measured twice: the full matrix (196 / 196 checks) + a confirmation on the final code (tiers 2 + 0 at 4× CPU + the changes: 76 / 76).
**The one red on the way, fixed at its cause:** the first matrix's tenth cell (tunnel · day · tier 2 · 1×) read 55.3 fps — ONE 667 ms
frame (p99 17.1 ms), 120 s into the test browser's life: the beelink's headless Chromium stalls once ≈ 2 min in whatever the page does
(the lab's stutters check names it). Made deterministic: the timing sections measure in browsers that never reach that age (a fresh
one every four cells) — the matrix was then measured whole, not that cell re-run.
**Lower tiers drop first:** the rain's density (210 → 130 → 70) · the lamps' halos (1 → 0.6 → 0) · the rings' glow twin (off at the
lowest) — never anything of THE FAIRNESS RULE.

**THE FAIRNESS RULE off the picture** (`--only=look`: the asphalt on the centre line 30 m ahead, the median of seven readings, of 255):
night DOWNTOWN 54 · docks 59 · desert 56 · storm 63 · tunnel 62 (the most it moves: 9) · day 98 · 102 · 102 · 103 · 104 (6).

**THE SOFT LIGHTS, on the light's own picture** (the hardest row step across the light's width, of 255; before → after, 390 · 430):
the cars' lamps + the cop's bars + spill — day 46.7 → 1.1 · 42.5 → 1.0 · night 3.1 → 0.9 · 14.4 → 0.9 · the player's lamps (night)
9.4 → 3.6 · 8.7 → 3.1.

## THE BUDGET + THE ASSETS
- **Code:** SIDEWAYS' preload graph 51 modules / 869 KB → **54 / 928 KB** (budget 58 / 970 — no raise).
- **Skies:** six `.webp`, 1280 × 720, **115 KB in all** (docks-night 28 · docks-day 14 · desert-night 19 · desert-day 9 · storm-night 25 ·
  storm-day 19) — a look fetches its three (72 KB night · 42 KB day) behind the opening.
- **Sounds:** four MONO 96 kbps `.mp3`, **287 KB in all** (rain-loop 98 · rain-loop-b 98 · thunder 45 · thunder-b 45) — a run fetches two
  (143 KB), and only once it reaches the desert. No `.exr`, no backup sky, no source picture in the repo.

## NO RED IS EVER CARRIED — every red met, its cause, its fix
1. **The first fps matrix: one cell at 55.3 fps** — the beelink's headless Chromium's ≈ 2-minute stall, not the game → the timing
   sections use fresh browsers (above).
2. **The lab's SKY + WORLD: "a crossfade loads nothing" (textures 58 → 61)** — MINE: district skies uploaded behind the run → all of a
   look's skies are warmed behind the opening.
3. **The lab's GHOST: glow away from a visible tube (508 – 728 cells)** — MINE: with no depth cut a headlight beam washed the barrier's
   tube toward white where the car aimed at it (the test knows a tube by its colour) → no light is drawn over the road's edge.
4. **The lab's GHOST, the dressed road: 752 – 832 cells** — MINE, the same on the ramp's chevrons + THE LANE CALL's arrows → the stencil.
5. **The lab's GHOST, the dressed road: 22 cells round one arrow** — NOT mine, a latent time-dependence since 7B: the arrows + the ramp
   PULSE on the picture's clock and the test saw them as sources only at a pulse's top; this pass's longer warm-up moved the moment of
   the reading (22 cells, three runs in three; the code before read 0 at a bright one) → the test knows them BY PLACE, as the lamps +
   the signs (deterministic).
6. **The lab's WORLD: 53 draw calls, the line 52** — NOT mine: red on the code BEFORE the pass too (the same 53, the same 30 meshes —
   probed on both). The line was SPEED's, borrowed; this run's busiest frame holds a chevron sign (4 draws) with the bridge (2) + two
   traffic kinds + their lamps (3) → the line is now what a frame may hold BESIDE the draws it can name (45 measured, the line 46 by
   night; 37 / 38 by day).
7. **Eleven "as source" unit tests** pinned lines this pass changed on purpose (the lamp shader's last line, the road's sets + their
   uploader, the sound's frame, the sky's lookup …) → each pinned line updated to the new code, none loosened.
8. **My own measures, dropped + named:** a strip of the scene as "the light's edge" (it read car bodies + a gap's deck edge: 246.6
   before AND after) → the light's own picture. The daily E2E's first run failed on MY setup (it needs `DAILY_TEST=1
   DAILY_TEST_OFF=sideways` on its server) → run on its own server: ALL OK.

## TESTS (local — only what the pass touched; every long run its own timeout + log in `logs\`)
- **Unit:** `node tests/unit.mjs` — see the summary line below · `tests/sideways-districts.test.mjs` (the order, THE MOMENT, REACHED +
  the share's line, the tunnel's colours, NO STROBING, LOOK ONLY, the roadside's + the portal's blocks, the assets + the credits).
- **The replay hashes:** identical (above). **carsee's guard:** green (the unit suite — every car you can hit drawn, solid, in place).
- **`sideways-districts.mjs`:** look 92 / 92 · moment + tunnel + sound 46 / 46 · lights 18 / 18 · speed 196 / 196 (+ 76 / 76 on the
  final code).
- **SIDEWAYS's E2E** (`e2e-sideways.mjs`, FAST) 34 / 34 · **the daily E2E** (`e2e-sideways-daily.mjs`) ALL OK (32) ·
  **`e2e-steer-touch.mjs` (WebKit, iPhone 13)** 41 / 41 · **the smoke** 38 / 38.
- **The lab E2E's touched sections** (`sideways-lab.mjs --only=load,sky,ghost,world,traffic,chase,glow,seen`): green after the fixes
  above (ghost 46 / 46).

## SHOTS
`Downloads\NEON\sideways-districts\shots\` — every district: its first frame · its bridge moment (+ the tunnel's portal) ·
mid-district, night + day, 390 + 430 (three refine rounds looked at: round 1 → the tunnel's strips thinned, the flares pulled back,
night gains for the docks' + the desert's roadside, the sun hotter, dunes; round 2 → the tunnel's windows show the real city, the
name kept inside the screen, lights off the road's edge) · `shots\lights\` the soft lights before / after.

## THE PUSH + THE CLOUD
Commits `38e49a3f` (Step 0) · `f8123b7c` (Groups 1 – 4) · `fad14e99` (the reds met on the way) · `0897abaf` (the docs — the tagged push).
The cloud `tests` run **49963605581: GREEN** (12 m 34 s — the five unit shards + the rules + /api + smoke job) · `deploy-watch` green ·
live at `0897abaf`. Unit locally before the push: 3,790 / 3,790. This pass's servers (two static, two emulator-backed, the emulators)
were stopped by PID as its last step; the owner's :5190 preview was left running.
