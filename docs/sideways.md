# SIDEWAYS — the game's doc

**NOT A GAME YET.** P1 (Dec 3 2026) = THE FEEL LAB only: the engine, the sim, one open test page. No GAMES row, no meta, no cartridge, no
proof node, no server code. The owner's decisions: `docs/games/plan.md` "SIDEWAYS (Dec 3)". Game id `sw` (CSS prefix `sw-`; the code's
folder is `js/games/sideways/` — `sw.js` at the root is the service worker, nothing of this game).

| pass | date | log | what |
| --- | --- | --- | --- |
| P1 — THE FEEL LAB | Dec 3 2026 | `docs/games/passes/sideways-p1.md` | the pure integer engine (the baked direction table, THE COURSE, THE DRIFT, THE REPLAY), THE SIM + the ghost bots, /sideways-lab (the input, the view by day + night, THE FEEL METER, the switches, THE REPLAY LINE), the real car |

## WHAT IT IS
A HOLD-input driving game. A neon car drives itself up an ELEVATED HIGHWAY of corners above THE HARBOR. **HOLD = drift** (the nose turns
into the next corner, the car slides sideways), **RELEASE = straighten**. Off the road = OUT. ENDLESS: faster, sharper, trickier the
longer you last. The score = CORNERS CLEARED. One input · it answers the finger at once · the same course for everyone (a match = ghosts
on one seed, never real-time netcode) · readable at a glance, hard to master.

## THE FILES
```
js/games/sideways/tables.js   THE DIRECTION TABLE — GENERATED (scripts/build-sideways-tables.mjs): a quarter wave of sine, integer literals
js/games/sideways/tuning.js   THE TUNING TABLE — every constant of the rules: the units, THE CURVE, TUNE
js/games/sideways/course.js   THE COURSE = f(seed) — the centre line's samples, built ahead into a ring
js/games/sideways/engine.js   THE ENGINE — step (one tick), a run + its log, replay, tuneOf
js/games/sideways/bot.js      THE GHOST BOTS — THE ACE (the look-ahead) + four skills with a human's timing
js/games/sideways/lab.js      THE LAB's page — the input, the loop, the HUD, THE FEEL METER, the switches, THE REPLAY LINE
js/games/sideways/view.js     THE VIEW (three.js) — the camera, the road, the skyline, the water, the skid trails, the glows, the bloom
js/games/sideways/car.js      THE CAR — the GLB's reader (51 meshes → 7 pieces), the box wedge
sideways-lab.html · css/sideways-lab.css · assets/sideways/models/car.glb + CREDITS.md
scripts/sideways-sim.mjs · tests/fixtures/sideways-seeds.mjs · tests/sideways-*.test.mjs · tests/integration/sideways-lab.mjs + sideways-cross.mjs
```
The five engine files (`tables` · `tuning` · `course` · `engine` · `bot`) are **PURE + INTEGERS ONLY + CROSS-ENGINE SAFE**: no DOM, no
three.js; only `Math.floor` + `Math.imul`; never a sine, a root, a power, a float literal, a float in the state, `Math.random`, a clock or
a frame time (`tests/sideways-engine.test.mjs` "THE LINT" reads the sources). Their dice are the project's existing integer ones:
LIGHTS OUT's xorshift32 (`js/games/lightsout/rng.js` — shifts, xors, `Math.imul`) seeded through `core/rng.js#hashString`.

## THE ENGINE
- **Units.** A position = fixed point, `FP` 1,024 a metre. An angle = A16: 65,536 a turn, **0 = up the screen, growing clockwise**
  (`DEG` 182 = one degree). A tick = 1 / 60 s (`TICK_HZ`). A speed = FP a tick; a turn rate = A16 a tick. Every division is of small
  integers (under 2^31) through `Math.floor` or a shift.
- **THE DIRECTION TABLE** (`tables.js`): 1,025 integer literals — a quarter wave, amplitude 16,384 (1 << 14), 1,024 steps a quarter turn
  (a table step = 16 A16); `sinA(a)` / `cosA(a)` give the whole circle by symmetry (`0 − x`, never a negative zero). A direction =
  `(sinA, cosA)` = (right, up). **Never edited by hand:** `node scripts/build-sideways-tables.mjs` writes it (`--check` compares); the unit
  test checks every entry against the rounded sine + that the file is the builder's.
- **THE COURSE** (`course.js`) = f(seed). The road is its CENTRE LINE, one **sample every half metre** (`DS` 512): `px py` (where), `ph`
  (the heading of the piece to the next sample), `pc` (the heading's step a sample: 0 on a straight, ± in a corner), `ps` (the side of THE
  NEXT CORNER — a corner is "next" until its last sample is behind), `pk` (corners that end at or before this sample), `pw` (the half
  width). A corner = the heading stepping the same amount every sample (`RAD * DS / radius`) for `angle / step` samples; a straight comes
  before each. **The heading never leaves a band around up-the-screen** (`TUNE.band` ± 50°): the road always climbs, never loops back.
  **Corners mostly alternate** (`TUNE.alternate` 82 %); a side with no room in the band flips. The road is built AHEAD lazily (`ensure` —
  640 samples = 320 m past the car) into a RING of 4,096 samples (2 km; zero garbage for ever): the same samples whoever asks, however
  far ahead (a bot's look-ahead shares the run's road).
- **THE DRIFT** (`engine.js#step`, one tick): the car drives itself at THE CURVE's speed.
  - **HELD** → the HEADING turns `TUNE.turn` a tick toward the side of the next corner. **THE SIDE IS TAKEN AT THE PRESS** and kept for
    the whole hold: one hold = one direction (a hold that runs past its corner keeps turning the same way — the player sees it and learns;
    the next press turns the other way).
  - **THE GRIP**: the direction the car MOVES closes `TUNE.grip / 256` of its gap to the heading every tick — the rest of the gap IS the
    slide (a steady hold slides ≈ 24° sideways). Never less than `TUNE.settle` a tick: a slide ends EXACTLY straight.
  - **RELEASED** → the turning stops at once, the slide settles, and **THE STRAIGHTEN** eases the heading onto the road's own direction
    (`TUNE.assist / 256` of the gap a tick, never more than `assistMax` ≈ 0.3° a tick = 18° a second). It lines the car up on a straight;
    a corner needs 60°+ a second — it can never take one. (`?assist=0` = the turning just stops, nothing lines up: the A/B.)
  - **WHERE ON THE ROAD**: the sample whose piece the car is beside (its dot product with the piece's direction walks the index), and
    `lat` — how far to the side of the centre line (the cross product).
  - **OUT** = the car's centre past the painted edge line + **THE GRACE** (`TUNE.grace` 358 = 0.35 m — the view draws the barrier 1.6 m
    past the line, so a car that is OUT has visibly reached it). **THE CEILING** (the site's rule): a hidden 30:00 stop.
  - **CORNERS CLEARED** = `pk` at the car's sample: a corner counts the moment its last sample is behind a car still on the road.
- **A RUN = (seed, the ticks its held state flipped).** `tick(R, held)` writes a flip to the log (the tick it counts at) then runs THE
  step; `replay(seed, log, T)` runs the SAME step → `{ ok, corners, distance, outTick, hash, st }`. A log that is not a rising list of
  whole ticks, is longer than `MAX_LOG` (16,384) or flips after the run was over is refused. The hash folds x · y · heading · moving
  direction · held every tick (`Math.imul`), then the corners + the out tick. A run is replayed with ITS tuning table (`tuneOf`).

## THE TUNING TABLE (`tuning.js` — ONE place)
| name | value | what |
| --- | --- | --- |
| `turn` | 206 | HELD: the heading's turn a tick (≈ 1.13° = 68° a second) — at the opening speed the car's own circle is ≈ 16 m: a corner is ONE hold |
| `grip` | 12 | the share (/ 256) of the heading ↔ moving-direction gap closed a tick (the rest = the slide) |
| `settle` | 20 | the least the gap closes a tick (A16): the slide ends exactly |
| `assist` · `assistMax` | 20 · 55 | THE STRAIGHTEN: share (/ 256) of the gap to the road's direction a tick · its cap (A16 a tick) |
| `speedPct` | 100 | the speed, percent of THE CURVE's |
| `band` | 50° | the road's heading stays inside ± this around up-the-screen |
| `alternate` | 82 | percent of corners that turn the other way than the last |
| `open` | 70 m | the opening straight after the car |
| `from` | 0 | THE LAB's "start further up the road": metres added to the distance THE CURVE is read at |
| `grace` | 358 | THE GRACE (FP — 0.35 m past the painted edge) |

**THE CURVE** — what the road is, by DISTANCE (metres up the centre line; a straight line between two rows, the last row for ever after):

| d (m) | speed (m/s) | corner angle (°) | radius (m) | straight (m) | half width (m) | the car's own circle (m) |
| ---: | ---: | --- | --- | --- | ---: | ---: |
| 0 | 19.0 | 25 – 40 | 20 – 30 | 44 – 60 | 7.5 | 16.0 |
| 200 | 20.3 | 30 – 55 | 21 – 30 | 38 – 54 | 7.5 | 17.1 |
| 500 | 22.0 | 35 – 70 | 22 – 30 | 32 – 48 | 7.2 | 18.5 |
| 1,000 | 23.8 | 40 – 80 | 24 – 31 | 27 – 42 | 7.0 | 20.0 |
| 1,700 | 25.5 | 45 – 88 | 26 – 33 | 22 – 36 | 6.8 | 21.4 |
| 2,600 | 27.0 | 50 – 95 | 27 – 34 | 18 – 31 | 6.6 | 22.7 |
| 3,700 | 28.3 | 55 – 100 | 28 – 35 | 15 – 26 | 6.4 | 23.8 |
| 5,000 | 29.3 | 58 – 104 | 29 – 36 | 12 – 22 | 6.2 | 24.6 |
| 7,000 | 30.0 | 60 – 106 | 30 – 37 | 10 – 19 | 6.0 | 25.2 |

**THE LINE THE SIM FOUND (keep it):** a corner is clearable only when its radius is over **the car's own circle** — speed / turn rate,
the tightest circle a held car can drive. The first curves let the speed outrun the radius: at 1.05 × the circle THE ACE was out on 4 – 14
of 40 seeds, and making the road wider did nothing (the failure is the car's turning, not the room). THE CURVE keeps every row's tightest
radius ≥ 1.18 × the circle, and a unit test holds 1.15. What gets harder is the timing: more speed, bigger angles, shorter straights, a
narrower road.

## THE SIM (`node scripts/sideways-sim.mjs [--seeds=200] [--ace=90] [--from=7000] [--turn= --grip= --assist= --speed=]`)
- **THE ACE** (`bot.js#best`): every tick it tries "hold" and "let go" now, then four simple drivers (aim the nose where the road points
  8 / 16 / 24 / 32 ticks of driving on, lean back to the middle), 90 ticks up the road, and keeps the thumb that stays alive + furthest
  from the edge. **It never flips its thumb twice within 6 ticks** (a tenth of a second — no human dabs faster: the first ace steered by
  ten dabs a corner, which proves nothing a thumb can do). A corner the ace can't take is an impossible corner.
- **THE SKILLS** = the same eyes, a human's hands: a bot decides for `lag` ticks from now (it anticipates, as a player does) and its thumb
  lands up to ± `noise` ticks off (seeded, two dice: mostly near, sometimes far), never two flips within `gap` ticks.
  `sharp` 3 / ± 1 · `decent` 5 / ± 3 · `casual` 8 / ± 5 · `rookie` 11 / ± 8 (a tick = 16.7 ms).
- **THE CURVE's RESULT** (Dec 3, 200 seeds each; a run stopped at 600 s):

| who | lasts p10 · p50 · p90 (s) | corners p10 · p50 · p90 |
| --- | --- | --- |
| THE ACE, 90 s from the start / from 3,700 m / from 7,000 m (the hardest road) | never out: 200 / 200 · 200 / 200 · 200 / 200 | 34 · 43 · 43 a run |
| `sharp` (± 17 ms) | 156 · **204** · 257 | 64 · 86 · 111 |
| `decent` (± 50 ms) — THE MID BOT | 34 · **103** · 163 | 11 · 38 · 64 |
| `casual` (± 83 ms) | 11 · **66** · 105 | 3 · 23 · 39 |
| `rookie` (± 133 ms) | 9 · **38** · 75 | 2 · 12 · 27 |

  The mid bot lasts ≈ 100 s (the target: 60 – 120); the best skill twice that, into the last rows of THE CURVE, before the speed beats
  its timing. Every run's log replayed to its live run (200 / 200 a skill).
- **HOW A CORNER IS DRIVEN (measured, 10 seeds × 60 s):** the mid bot holds ≈ 0.47 s at a time, 2.3 holds a corner. THE ACE feathers —
  4 holds of 0.25 – 0.4 s a corner — and never uses more than 40 % of the half width: it is paid to stay in the middle, the road has room
  for a lazier line. The thumb is down 36 % of the time at the start → 73 % on the hardest road; the slide while held averages 12 – 14°,
  22° at its most. **A SLOW THUMB:** an ace that may flip only every third of a second (1.7 – 2.3 holds a corner) is never out in 60 s
  from the start (40 / 40) but is out within the minute from 3,700 m on (2 / 40 survive); at one flip every half second 38 / 40 survive
  the start, 4 / 40 the late road. So: the opening is one or two long holds a corner; the late road asks for a quick thumb. Whether the
  late road should stay a long slide instead (less lag: `?grip=`, or a faster turn: `?turn=`) is a FEEL call — the lab's switches are
  there for it.

## THE LAB — `/sideways-lab` (`sideways-lab.html` · `js/games/sideways/lab.js`)
OPEN (no gate), UNLISTED (noindex nofollow, linked from nowhere), **ZERO SERVER CALLS** — no Firebase, no `/api`, no socket: every
request is the site's own file, a font, or three.js (0.160, the READABLE build, from its CDN — JAYWALK's, to the letter). It keeps one
thing: this browser's best score (`localStorage sw:lab:best`). In THE PAGES LOAD list (`kit/page-loads.mjs`).
- **THE INPUT (the heart of the pass):** hold ANYWHERE. `pointerdown` on the stage (non-passive, prevented) sets held; `pointerup` /
  `pointercancel` clear it; a page that loses the screen lets go; the space bar / the arrows / enter hold too. `touchstart` / `touchmove` /
  `contextmenu` / `selectstart` / `dblclick` / `gesturestart` are all prevented on the stage, and the CSS says the same (`touch-action:
  none`, `-webkit-touch-callout: none`, `user-select: none`, on the stage AND the body): no long-press callout, selection, magnifier,
  double-tap zoom or scroll. **The press counts at the NEXT tick. The car is DRAWN turning in the next frame:** the picture = the latest
  tick + the part of the next tick that has already passed, played with the thumb AS IT IS NOW — the engine's own `step` on a spare car
  (a look AHEAD, never a delay; exact, because it is the same step). Only the camera is smoothed. A long stall drops its time — never
  a burst of ticks.
- **THE FIRST TAP starts the run and is NOT a drift** (the starting thumb has to lift first). OUT → the card (the score, the time, the
  metres, the best) + ONE pink tube TAP TO DRIVE AGAIN; a tap ANYWHERE drives again, but not in the first 450 ms after the crash (a
  thumb still on the glass). A new road each run, or the same with `?seed=`.
- **THE HUD:** CORNERS, 72 px, at the top (nothing there takes a touch).
- **THE PANEL** (the LAB tab, the top-left corner, 44 pt of touch — CLOSED by default; `?panel=1` opens it): **THE FEEL METER** — fps ·
  frame time p95 / p99 · frames over 20 ms this run · **PRESS → DRAWN** in frames + ms, p50 / p95 · the draw calls + triangles + the size
  · the seed + the tuning in force · the switches · **THE REPLAY LINE** after every run: `✓ REPLAY = LIVE` (green) when
  `replay(seed, log)` gives the live run's corners · metres · out tick · hash, `✕ REPLAY ≠ LIVE` (RED, bold, and the panel opens by
  itself) if it ever differs. The words + the mark say it; the colour only agrees.
- **PRESS → DRAWN, how it is measured** (LIGHTS OUT P7's way — the page's own stopwatch): started when the page HEARS the press, stopped
  when the frame that drew the turn has been handed to the GPU. A second stopwatch runs from the press EVENT's own stamp (the browser's
  time of the touch): it adds the browser's input queue — short on a phone, three frames in a headless test.
- **THE SWITCHES** (links in the panel; whole numbers only — anything else keeps the table's): `?seed=N` · `?look=day|night` ·
  `?car=box` · `?paint=<hex>` · `?turn=N` · `?grip=N` · `?assist=N` (0 = off) · `?speed=<percent>` · `?from=<metres>` (start further up
  THE CURVE) · `?bot=ace|sharp|decent|casual|rookie` (a ghost drives — the tests' + the speed check's driver) · `?panel=1` · `?dpr=N` ·
  `?aa=0|1`.

## THE VIEW (`view.js`)
- **THE CAMERA:** angled overhead (58° down), FIXED orientation, 46° of view; it stands back far enough for **30 m of road across an
  upright phone** (never less than 52 m up the screen on a wide one — desktop comes free). Its target = ahead of the car up the screen +
  a lean toward where the road goes (the sample 26 m on, × 0.62, ± 11 m), eased; the car rides the lower half (532 – 540 pt down at 844).
  Proved every frame of a 25 s run at 390 × 844: the car AND the next corner's first sample are on screen.
- **THE ROAD:** ONE window of the course's samples (48 m behind … 224 m ahead), rebuilt every 4 m of driving into buffers made once —
  the SURFACE (a painted texture: asphalt, lane dashes, the two edge lines = the rule's edge), the BARRIERS + the deck's flanks +
  underside, the BARRIER TOPS (paint by day, NEON TUBES by night: pink on the left, cyan on the right), PIERS down to the water every
  32 m, the SKYLINE (instanced blocks either side, their windows drawn by their shader, their roofs below the deck so nothing looms over
  the camera or hides the road) and the HARBOR WATER.
- **DAY:** a real sun + its shadow map (1,024; the car + the barriers), the tops as paint, no glow. **NIGHT:** the neon tubes, the car's
  lamps + their flares, the headlights' pools on the deck, an underglow in the paint's colour, the paint lit from itself (it reads hot
  pink in the dark), lit windows, and a bloom — the other games' recipe: the glow layer's TWINS (their own materials) at half size →
  blurred at a quarter → added. It reads the phone's GAME LOOK live (`kit/look.js` + its event); `?look=` forces one.
- **THE SKID TRAILS:** a quad a frame from each rear wheel's REAL place (the model's `Wheel_RL` / `Wheel_RR` hubs, turned by the
  heading) while the slide is over ≈ 6°; dark rubber that fades in 7 s, with a short ember of the paint's colour by night.
- **ZERO GARBAGE IN PLAY:** every buffer, vector and matrix is made at the start; the frame + the road's rebuild make no list, record,
  closure, spread or string, and every number that changes in a frame lives in a typed array or a local (a float written to a closure's
  variable is a new box on the heap — the first build made 20 KB a frame that way). The guard = HIGH RISE's accounting
  (`sideways-lab.mjs --only=alloc`): the lab's own code makes ≈ 2 KB of objects a second in play (HIGH RISE's line: 12; this guard's: 4).

## THE CAR (`car.js` · `assets/sideways/models/`)
- **"80s Car" by Nick Ladd, licensed under CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/), via Poly Pizza
  (https://poly.pizza/m/7tPSW5UYD20)** — the credit line, in `assets/sideways/models/CREDITS.md` (with the two changes made to the file:
  CC BY asks for that). **The credit ships wherever the car ships:** the lab's panel shows it with both links (a `.md` never deploys — `.vercelignore` — so CREDITS.md alone would leave the live page without it); the game's own credits screen takes it over when there is one. A 1980s wedge supercar, UNBRANDED: no textures, no text, anonymous
  node names (a unit test reads the file for all three).
- `car.glb` = the owner's `80s-car-nickladd-wheels.glb`, byte for byte (316,224 bytes; 3,735 triangles, 55 nodes, 9 flat materials).
  Our own reader (no GLTFLoader) makes SEVEN pieces of its 51 meshes: `paint` (every "Paint" primitive — ONE material whose colour is
  the car's: hot pink `#ff2fa0`, `?paint=<hex>`), `rest` (vertex colours), `lamps` (the headlight glass + the four tail lamps, unlit:
  the night's emissive) and the four wheels, each around its own hub, **spun about X by the distance driven**.
- **Its nose is −Z** — three's "into the screen" — so heading 0 = up the screen needs NO half turn (the notes' 180° is for a +Z game).
  **Scale 3.6** (the notes said ≈ 2.8 for a real 4.3 m car): 2.8 m wide, 5.5 m long — ARCADE size, a fifth of the 15 m road; ≈ 72 pt
  long on a 390 pt phone (a real-size car is 44 pt: too small to feel). Its origin = the middle of the wheelbase, on the ground.
- `?car=box` = the box-wedge placeholder (the same shape of answer; also what the page falls back to if the file will not load).
- Draw calls: **the same with either car** — 20 by night, 21 by day in the busiest frame (the car is 7 of them + a glow twin).

## THE NUMBERS (P1, on the beelink — Chromium with the GPU, 390 × 844 @3, the view at 2)
| what | number |
| --- | --- |
| PRESS → DRAWN (a real thumb by CDP touches, 6 presses corner to corner) | p50 **1 frame / 16.7 ms** · p95 **1 frame / 17.2 ms** from the page hearing it (16.3 – 17.2 ms across the pass's runs; from the touch's own stamp: 49 ms — headless Chromium's input queue) |
| 4× CPU, the hardest road (`?from=7000`), a ghost driving 20 s | **60.0 fps** by night AND by day, the real car AND the box; frame p95 16.8 · p99 16.9 ms; 0 of 1,172 frames over 20 ms |
| draw calls (the busiest frame) | night 20 · day 21 — the real car = the box car; 16.6k / 23.4k triangles (real), 13.1k / 16.5k (box) |
| garbage in play | the lab's own code ≈ 2 KB of objects a second (1.2 – 2.1 across the runs); three.js 41 (night) · 23 (day) |
| the cross-engine sweep | 240 seeds: Node = Chromium = WebKit on tick · corners · hash; three recorded logs replay the same in each |
| the unit sweep | 360 seeds (216 by THE ACE, from every row of THE CURVE): replay = live, the ace never out |

**NOT MEASURED:** the owner's iPhone — the lab is what measures it (open the panel: the meter reads the real phone). WebKit here draws
WebGL in software (≈ 20 fps): it proves the page, the input path and the engine in JavaScriptCore, never a frame time.

## THE PROOFS
- `tests/sideways-engine.test.mjs` — the table · THE LINT · THE TUNING TABLE (+ the radius line) · the course's shape (40 seeds × 15 km:
  it always climbs, stays in its band, mostly alternates) · the drift's rules · the side taken at the press · OUT + THE CEILING ·
  determinism, the log, the refused logs · the bots.
- `tests/sideways-seeds-1 … 4.test.mjs` — the sweep (`tests/fixtures/sideways-seeds.mjs`): 360 seeds, replay = live, THE ACE never out.
- `tests/sideways-lab.test.mjs` — the page as source: unlisted, zero server calls, not a game yet, the input's rules, THE REPLAY LINE,
  the look, zero garbage as source, the car's file + credit.
- `tests/integration/sideways-cross.mjs "<chromium>"` — Node = Chromium = WebKit.
- `tests/integration/sideways-lab.mjs "<chromium>" [<shots folder>] [--only=…]` — the lab in a real browser (the header lists the sections).

## WHAT IS NOT BUILT (on purpose — P1 is the feel lab)
A GAMES row / meta / cartridge · the proof node (`docs/match-kit.md` "THE PROOF TREE" — the engine's run + replay are its shape, nothing
is wired) · ghosts on one seed (a match) · a drift-combo bonus · sound · bridges · the title's sign, the end screen, the board.
