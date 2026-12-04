# SIDEWAYS — the game's doc

**NOT A GAME YET.** P1 + P2A + P2B + P2C (Dec 3 – 4 2026) = THE FEEL LAB only: the engine, the sim, one open test page. No GAMES row, no meta, no
cartridge, no proof node, no server code. The owner's decisions: `docs/games/plan.md` "SIDEWAYS (Dec 3)" + "SIDEWAYS — the owner's
decisions after P1 (Dec 3)" + "SIDEWAYS — the owner's verdict after P2A (Dec 3)" + "… after P2B (Dec 4)". Game id `sw` (CSS prefix `sw-`; the code's folder is `js/games/sideways/` — `sw.js` at the root is the
service worker, nothing of this game).

| pass | date | log | what |
| --- | --- | --- | --- |
| P1 — THE FEEL LAB | Dec 3 2026 | `docs/games/passes/sideways-p1.md` | the pure integer engine (the baked direction table, THE COURSE, THE DRIFT, THE REPLAY), THE SIM + the ghost bots, /sideways-lab (the input, the view by day + night, THE FEEL METER, the switches, THE REPLAY LINE), the real car |
| P2C — THE WORLD | Dec 4 2026 | `docs/games/passes/sideways-p2c.md` | THE BRIDGE (the owner's paintings built in code: two stepped Art Deco towers, the arch + the sunburst crown that fade over the car, sweeping cables, even hangers; neon + strings of lights by night; `bridgeFlash` — P3's hook) · THE TOWERS THROUGH THE CLOUDS (six variants, in the soft pass, following the sky's stage) · THE BILLBOARDS (Kenney's frame, three pictures) · THE TITLE SCREEN (the logo "DRIFT", its black gone; ONE pink bar) · THE SCENERY (where it all stands = f(the course), pure) · **the add-on: THE NEON PALETTES** (eight pairs, a new one every GEAR UP from the seed, a tested table a sky stage, the wave up the bridge, pastels by day — every neon a uniform) |
| P2B — THE TUNE + THE ROAD | Dec 4 2026 | `docs/games/passes/sideways-p2b.md` | THE GHOSTING found + proven gone (the glow's twins + a depth pre-pass) · THE STEERING = A PLAYER SETTING (TWO THUMBS · ONE THUMB; NEXT dropped; LOG V3) · THE RETUNE (the bots re-ranked to real thumbs, a fast start, steeper + shorter stages, hairpins + S-bends + back-to-back corners, a narrower deck) · THE CALM CAMERA · THE ROAD (real asphalt + concrete, the paint by the shader, night gloss, street lamps, chevron signs from the course) |
| P2A — THE FEEL FIXES + THE SKY | Dec 3 2026 | `docs/games/passes/sideways-p2a.md` | THE STEERING (ROAD-AHEAD · SPLIT · NEXT — part of the run), THE LOG V2 (the input events), THE STAGES + THE BRIDGES + GEAR UP, THE SKY (8 stages, the crossfade), THE WATER (mirrors the sky), THE CLOUDS, a placeholder bridge, FULL SHARPNESS + the soft pass + the tiers, THE STUTTER METER + the warm-up, NO PILLS |

## WHAT IT IS
A HOLD-input driving game. A neon car drives itself up an ELEVATED HIGHWAY of corners above THE HARBOR. **HOLD = drift** (the nose turns
— toward where the road goes — and the car slides sideways), **RELEASE = straighten**. Off the road = OUT. ENDLESS, in STAGES: each
ends on a BRIDGE (a breather) where the world shifts — **GEAR UP** — and the next stage is faster, sharper, trickier. The score =
CORNERS CLEARED. One input · it answers the finger at once · the same course for everyone (a match = ghosts
on one seed, never real-time netcode) · readable at a glance, hard to master.

## THE FILES
```
js/games/sideways/tables.js   THE DIRECTION TABLE — GENERATED (scripts/build-sideways-tables.mjs): a quarter wave of sine, integer literals
js/games/sideways/tuning.js   THE TUNING TABLE — every constant of the rules: the units, THE STAGES, TUNE, THE STEERING + THE INPUT's codes
js/games/sideways/course.js   THE COURSE = f(seed) — the centre line's samples (+ the speed, the stage, the bridges), built ahead into a ring
js/games/sideways/engine.js   THE ENGINE — step (one tick), pressSide, a run + its log, replay, tuneOf
js/games/sideways/bot.js      THE GHOST BOTS — THE ACE (the look-ahead) + four skills with a human's timing; they speak their run's steering
js/games/sideways/lab.js      THE LAB's page — the input, the loop, the HUD, THE FEEL METER, THE STUTTER METER, the tiers, the switches
js/games/sideways/view.js     THE VIEW (three.js) — the camera, the road, THE SKY, THE WATER, THE CLOUDS, the placeholder bridge, the bloom
js/games/sideways/sky-data.js THE SKY's NUMBERS — GENERATED (scripts/build-sideways-assets.py): each stage's horizon + palette, the clouds' cells
js/games/sideways/car.js      THE CAR — the GLB's reader (51 meshes → 7 pieces), the box wedge
js/games/sideways/props.js    THE ROADSIDE (P2B) — the street lamp + the chevron sign's frame (Kenney's models through the car's reader), the sign's face;
                              (P2C) THE BILLBOARD — Kenney's frame, its panel leaning back to the overhead camera, the picture's plane
js/games/sideways/scenery.js  THE SCENERY (P2C) — WHERE the world's pieces stand = f(the course): bridgeAt · towerAt · boardAt. PURE, as the engine
js/games/sideways/world.js    THE WORLD's SHAPES (P2C) — Deco BLOCKS (one instanced unit box): THE BRIDGE's template for every stage row, the
                              six tower variants, the blocks' shaders, the windows' picture. No three.js of its own (the unit tests read it)
sideways-lab.html · css/sideways-lab.css · assets/sideways/models/car.glb · lamp.glb · sign.glb · billboard.glb + CREDITS.md · assets/sideways/sky/*.webp + CREDITS.md
assets/sideways/road/asphalt.webp · asphalt-normal.webp · concrete.webp · concrete-normal.webp + CREDITS.md
assets/sideways/world/boards.webp + CREDITS.md · assets/sideways/title/logo.webp + CREDITS.md   (P2C)
scripts/sideways-sim.mjs · scripts/build-sideways-assets.py · tests/fixtures/sideways-seeds.mjs · tests/sideways-*.test.mjs
tests/integration/sideways-lab.mjs + sideways-cross.mjs
```
The six pure files (`tables` · `tuning` · `course` · `engine` · `bot` · P2C's `scenery`) are **PURE + INTEGERS ONLY + CROSS-ENGINE SAFE**: no DOM, no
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
  width), **P2A:** `pv` (the car's speed here, FP a tick), `pg` (GEAR UPs behind this sample), `pb` (1 on a bridge) — "THE STAGES". A corner = the heading stepping the same amount every sample (`RAD * DS / radius`) for `angle / step` samples; a straight comes
  before each. **The heading never leaves a band around up-the-screen** (`TUNE.band` ± 50°): the road always climbs, never loops back.
  **Corners mostly alternate** (`TUNE.alternate` 82 %); a side with no room in the band flips. The road is built AHEAD lazily (`ensure` —
  640 samples = 320 m past the car) into a RING of 4,096 samples (2 km; zero garbage for ever): the same samples whoever asks, however
  far ahead (a bot's look-ahead shares the run's road).
- **THE DRIFT** (`engine.js#step`, one tick): the car drives itself at its stage's speed (the sample's `pv`).
  - **HELD** → the HEADING turns `TUNE.turn` a tick to THE STEERING's side ("THE STEERING" — TWO THUMBS by default). With ONE THUMB
    **THE SIDE IS TAKEN AT THE PRESS** and kept for the whole hold: one hold = one direction (a hold that runs past its corner keeps
    turning the same way — the player sees it and learns). With TWO THUMBS the side is the thumb's half of the screen, as it is now.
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
- **A RUN = (seed, its table — THE STEERING in it — and its INPUT EVENTS).** THE LOG (`LOG_V` 3): one whole number an event,
  **`tick * 4 + the input from that tick on`** — THE INPUT: `0` let go · `1` held (ONE THUMB: the side is the steering rule's) · `2` held,
  the LEFT half · `3` held, the RIGHT half (TWO THUMBS only). `tick(R, inp)` reads the input as the run's steering does (`inputOf`: with
  ONE THUMB a side is just a hold; with TWO THUMBS a hold with no side is no hold), writes a CHANGE to the log, then runs THE step;
  `replay(seed, log, T)` runs the SAME step → `{ ok, corners, distance, stage, outTick, hash, st }`. Refused: a log that is not a rising
  list of whole events (`order`), an event that changes nothing or an input the run's steering does not have (`input`), one longer than
  `MAX_LOG` (16,384: `long`), an event after the run was over (`after`). The hash starts from the log's version + THE STEERING (a run
  with no press at all differs by mode), folds x · y · heading · moving direction · the input every tick (`Math.imul`), then the
  corners · the stage · the out tick. A run is replayed with ITS tuning table (`tuneOf`).
  **V3 (P2B):** the same events as V2 — the version moved because THE STEERING's numbers did (NEXT is gone: `0` = ONE THUMB · `1` =
  TWO THUMBS) and the road is another road; a V2 run can never be mistaken for a V3 one (nothing was ever stored in V1 or V2).

## THE STEERING — A PLAYER SETTING (P2B — `tuning.js` `STEER_*` · `engine.js#pressSide` — `?steer=one|two`)
The owner's verdict after P2A: SPLIT felt the most natural (two thumbs), but one-handed play matters too — so BOTH are a setting, tuned
to the SAME difficulty (they will share boards); NEXT (P1's "toward the next corner") is DROPPED. **The mode is part of the run**
(`TUNE.steer` → its table → its replay + its hash).
- **TWO THUMBS** (`two` — SPLIT, **the default**): the left half of the screen turns left, the right half right. The log carries the side
  of every press (2 · 3); a thumb that slides to the other half without lifting turns the other way (an event of its own). The lab keeps
  the faint centre line + `◀ LEFT` · `RIGHT ▶` until the run's fourth press.
- **ONE THUMB** (`one` — ROAD-AHEAD): hold ANYWHERE. At the press the turn side = **toward where the road goes a short way ahead** — a
  look-ahead point on the centre line `TUNE.look` (**21 m**) up the road from the car's sample; its side of the NOSE's own line = the sign
  of a cross product (`(dx · cos h − dy · sin h) >> 14`: the point's sideways distance from that line, FP — whole numbers only). Inside
  `TUNE.dead` (0.75 m: the car is already lined up) → the upcoming corner's side. Taken at the press, kept for the hold. So:
  under-rotated out of a corner → a tap turns BACK onto the road; over-rotated → the other way; off to one side of a straight → toward
  the centre line; lined up before a corner → into it.
- **Why 21 m (P2B — it was 20):** the look-ahead is the ONE number that moves ONE THUMB alone, and it moves the sharp hands most. On the
  retuned road, 400 seeds a rank: at 20 m the great rank lasted 185 s for TWO THUMBS' 205 (10 % apart); at 22 m 211 s — but the
  first-timer 60 s for 53 (13 %); at 24 m 239 · 117 · 60. **At 21 m: 206 · 110 · 56 s against 205 · 109 · 53** — within 6 % at every
  rank. (Shorter than ≈ 12 m and a press just before a corner still sees straight road; past ≈ 30 m the point is already inside the
  NEXT corner — the owner's P1 issue again.)
- **THE SETTING in the lab** ("THE LAB"): a two-choice control on the start line + the OUT card, remembered on the device.

## THE TUNING TABLE (`tuning.js` — ONE place)
| name | value | what |
| --- | --- | --- |
| `turn` | 206 | HELD: the heading's turn a tick (≈ 1.13° = 68° a second) — at the opening speed the car's own circle is ≈ 17 m: a corner is ONE hold |
| `grip` | 12 | the share (/ 256) of the heading ↔ moving-direction gap closed a tick (the rest = the slide) |
| `settle` | 20 | the least the gap closes a tick (A16): the slide ends exactly |
| `assist` · `assistMax` | 20 · 55 | THE STRAIGHTEN: share (/ 256) of the gap to the road's direction a tick · its cap (A16 a tick) — the owner (after P1): it stays |
| `speedPct` | 100 | the speed, percent of the stage's |
| `band` | 50° | the road's heading stays inside ± this around up-the-screen |
| `alternate` | 82 | percent of corners that turn the other way than the last |
| `open` | 60 m | the opening straight after the car (P2B: A FAST START — 2.5 s of it; it was 70 m / 3.5 s) |
| `from` | 0 | THE LAB's "start further up the road": **STAGES skipped** (P2A — it was metres; past the table = its last row, the hardest road) |
| `grace` | 358 | THE GRACE (FP — 0.35 m past the painted edge) |
| `steer` | 1 | THE STEERING: 0 ONE THUMB (road-ahead) · 1 TWO THUMBS (split — the default) |
| `look` · `dead` | 21 m · 768 | ONE THUMB: how far up the centre line the look-ahead point is · its deadband (FP — 0.75 m) |

## THE STAGES (P2A; RETUNED in P2B — `tuning.js` `STAGES` · `course.js`)
A stage = a run of corners at ONE speed (**19 – 23 s** — P2A's were 31 – 33), ending on a **BRIDGE**. The last row is every stage after
it, for ever. **The hard road arrives in about a minute** (stage 4 begins ≈ 59 s in).

| stage | corners | speed (m/s) | corner angle (°) | radius (m) | straight (m) | half width (m) | bridge (m) | tight links · hairpins tried (%) | a stage holds: hairpins · S-bends · back-to-back · signs | the car's own circle (m) (× its tightest radius) | it lasts (s) |
| ---: | ---: | ---: | --- | --- | --- | ---: | ---: | --- | --- | --- | ---: |
| 1 | 7 | 24.0 | 30 – 62 | 24 – 31 | 28 – 42 | 7.2 | 80 | 0 · 0 | 0.0 · 0.0 · 0.0 · 0 | 20.3 (× 1.19) | 19 |
| 2 | 8 | 26.5 | 40 – 78 | 27 – 33 | 21 – 34 | 6.8 | 88 | 15 · 5 | 0.1 · 0.9 · 0.1 · 5 | 22.4 (× 1.21) | 20 |
| 3 | 9 | 28.5 | 45 – 88 | 29 – 35 | 16 – 29 | 6.5 | 94 | 24 · 10 | 0.5 · 1.0 · 0.2 · 14 | 24.1 (× 1.21) | 20 |
| 4 | 9 | 29.8 | 48 – 92 | 30 – 36 | 14 – 26 | 6.3 | 98 | 28 · 12 | 0.6 · 1.1 · 0.2 · 17 | 25.1 (× 1.19) | 20 |
| 5 | 10 | 30.8 | 50 – 95 | 31 – 37 | 13 – 24 | 6.2 | 102 | 31 · 14 | 0.8 · 1.6 · 0.1 · 21 | 26.0 (× 1.19) | 21 |
| 6 | 10 | 31.6 | 52 – 97 | 32 – 38 | 12 – 22 | 6.1 | 104 | 34 · 15 | 0.9 · 1.6 · 0.2 · 24 | 26.7 (× 1.20) | 21 |
| 7 | 10 | 32.0 | 53 – 98 | 33 – 39 | 12 – 22 | 6.0 | 106 | 35 · 15 | 1.0 · 1.4 · 0.2 · 26 | 27.0 (× 1.22) | 22 |
| 8 | 11 | 32.3 | 53 – 99 | 33 – 39 | 11 – 21 | 5.9 | 107 | 36 · 16 | 1.2 · 1.7 · 0.2 · 28 | 27.3 (× 1.21) | 23 |
| 9 … | 11 | 32.6 | 54 – 100 | 33 – 39 | 11 – 21 | 5.8 | 108 | 37 · 16 | 1.0 · 1.6 · 0.1 · 30 | 27.5 (× 1.20) | 23 |

(the "holds" column: what a stage really carries, averaged over 100 seeds — a hairpin needs the band's room, a tight link never leads
into a big corner, so both are rarer than the share that is TRIED.)

- **A FAST START** (the owner: "the start felt slow"): 24 m / s from the line (P2A: 20), the opening straight 60 m = 2.5 s (P2A:
  3.5 s), then the run's first `EASY` (2) corners are GENTLE (`EASY_A` 18 – 30°) — ≈ 5 s of gentle road, then real corners. (A car
  nobody steers is out within 9 s; THE STRAIGHTEN can carry it through the gentle corners — 1 to 3 "corners cleared" — never a real one.)
- **THE MEANER CORNERS** (P2B — all f(seed): the same for every player, in every engine):
  - **A HAIRPIN** — the stage's `h` percent of corners TRY: the corner takes the side with the more room and turns as far as the band
    lets the road go (`HAIR` 78 – 100°), at the stage's TIGHTEST radius; with less than 78° of room it is an ordinary corner.
  - **A TIGHT LINK** — the stage's `t` percent of corners get `TIGHT` 2 – 5 m of straight in front of them instead of the stage's own:
    an **S-BEND** when the corner turns the other way than the last, **BACK-TO-BACK** when the same way (a corner that tightens — it
    keeps its side with whatever room the band has left, from `BACK` 14°). **Never into a BIG corner** (`BIG` 76° and more, or a
    hairpin) and never over a bridge: the sim's ace needs that straight to set a long corner up (with it, the ace fell on the hardest
    road; without it, never).
  - **A NARROWER DECK**: the half width goes 7.2 → 5.8 m up the table (P2A: 7.5 → 6.0) — and three times sooner (a minute in: 6.3 m;
    P2A at the same moment: 7.1). (5.2 m at 36 m / s was tried: the ace fell — the deck's width against the car's own circle is the limit.)
- **THE CHEVRONS RIDE IN THE COURSE** (`pt`, a sample's own number): a corner of `SHARP` 66° or more carries a sign every `SIGN_EVERY`
  22 samples (11 m) from its `SIGN_FROM` 6th — `±1` (the way it bends: + right, − left), a hairpin `±2`. The view only draws them.
- **THE RETURN:** a stage's LAST corner brings the road back to **exactly straight up the screen** (its angle = how far the heading is
  off; one sample more when it does not divide, so no step is ever tighter than the radius's own) — when the heading is under
  `RETURN_MIN` (12°) off, one more ordinary corner comes first (a stage has its table's corners, or one more).
- **THE BRIDGE:** a straight, heading 0 (the same x all the way across), its stage's `b` metres (≈ 3.3 s); part of the course. No pier
  under it (it hangs). `ps` on a bridge is already the next stage's first corner.
- **GEAR UP:** `GEAR_AT` / 5 = **two fifths across** the bridge the sample's `pg` steps: from there the speed + the half width climb in a
  straight line to the next stage's across the rest of the span. The car reports `stage` · `bridge` · `gearTick` — the view's.
- **THE LINE THE SIM FOUND (P1 — kept, the hard floor):** a corner is clearable only when its radius is over **the car's own circle**
  — speed / turn rate. Every row's tightest radius ≥ 1.19 × the circle; a unit test holds 1.15.

## THE RETUNE (P2B — the owner: "too easy": his FIRST run with SPLIT = 70 corners, 187 s)
- **THE BOTS RE-RANKED TO REAL THUMBS** (LIGHTS OUT P7's lesson — `bot.js` `SKILLS`). The owner's first run lasted 187 s where P2A's
  `decent` bot lasted 165 and its `sharp` 280: a real first-timer plays like AT LEAST the old `decent`. So every profile moved up a
  rung — BY NAME, the hands are P2A's own:

| the rank (its name in the code) | its hands (decides ahead · lands within · never two flips within) | it was |
| --- | --- | --- |
| a REAL FIRST-TIMER (`first`) | 5 ticks · ± 3 ticks (± 50 ms) · 9 ticks | P2A's `decent` |
| a REAL DECENT PLAYER (`decent`) | 3 · ± 1 (± 17 ms) · 8 | P2A's `sharp` |
| A GREAT RUN (`great`) | 2 · ± 1 · 7 | new — quicker than any P2A skill |
| never played a phone game (`novice`) | 8 · ± 5 (± 83 ms) · 10 | P2A's `casual` — a floor, not a target |
| THE ACE (`ace`) | 0 · 0 · 6 | the same: the never-impossible proof |

  (P2A's `rookie` is gone. *A call, the owner's to overrule — ONE run by ONE player is the whole calibration; the real proof is his
  next run. If it is still too easy / too hard, the levers are the table's rows — the sim says in ten minutes what a change does.*)
- **THE TARGETS, on the re-ranked bots, BOTH steering modes:** a first run ≈ 45 – 60 s · a decent player ≈ 90 – 120 s · a great run
  3 + min · the two modes within ≈ 10 % at every rank. **ALL MET** — "THE SIM" below.
- **What got harder first: the road itself** (the owner's order): the start, the stages' step + their length, the corners' kinds, the
  deck's width. No obstacle (only later, if the retuned road still feels easy).

## THE SIM (`node scripts/sideways-sim.mjs [--seeds=200] [--steer=one,two] [--skills=great,decent,first,novice] [--ace=90] [--from=99] [--cap=600] [--turn= --grip= --assist= --speed= --look= --dead=]`)
It prints both steering modes (each on the SAME roads: a seed's road does not depend on the mode).
- **THE ACE** (`bot.js#best`): every tick it tries the thumb as it is and the thumb changed (let go when held; a press when not —
  with TWO THUMBS a press on the left AND one on the right), then four simple drivers (aim the nose where the road points 8 / 16 / 24 /
  32 ticks of driving on, lean back to the middle), 90 ticks up the road, and keeps the thumb that stays alive + furthest from the
  edge. **It never changes its thumb twice within 6 ticks.** A corner the ace can't take is an impossible corner. With ONE THUMB it
  asks the engine which way a press would turn now (`pressSide`).
- **THE RANKS** = the same eyes, a human's hands ("THE RETUNE" above): a bot decides for `lag` ticks from now and its thumb lands up to
  ± `noise` ticks off (seeded, two dice), never two changes within `gap` ticks.
- **THE CURVE, BOTH MODES** (Dec 4, P2B — the retuned road, 200 seeds each; a run stopped at 600 s; lasts p10 · **p50** · p90 in
  seconds — corners p10 · p50 · p90 — GEAR UPs p50 · p90; every run's log replayed to its live run):

| who | ONE THUMB (road-ahead) | TWO THUMBS (split — the default) | the target | P2A (the same hands, ROAD-AHEAD · SPLIT) |
| --- | --- | --- | --- | --- |
| THE ACE, 90 s from the start · on the hardest road | never out: 200 / 200 · 200 / 200 | never out: 200 / 200 · 200 / 200 | never out | never out |
| A GREAT RUN (`great`) | 111 · **202** · 345 — 50 · 92 · 160 — 9 · 15 | 110 · **210** · 368 — 49 · 94 · 168 — 9 · 16 | 3 + min | (no such bot) |
| a REAL DECENT PLAYER (`decent`) | 72 · **112** · 180 — 30 · 49 · 78 — 5 · 8 | 76 · **109** · 161 — 31 · 47 · 72 — 5 · 7 | ≈ 90 – 120 s | 277 · 280 (`sharp`) |
| a REAL FIRST-TIMER (`first`) | 33 · **56** · 84 — 12 · 22 · 34 — 2 · 4 | 28 · **53** · 81 — 10 · 21 · 33 — 2 · 3 | ≈ 45 – 60 s | 168 · 165 (`decent`) |
| never played a phone game (`novice`) | 13 · **27** · 48 — 5 · 9 · 18 — 1 · 2 | 8 · **26** · 49 — 3 · 9 · 19 — 1 · 2 | (a floor) | 58 · 51 (`casual`) |

- **THE TWO MODES, rank by rank (p50):** great 202 · 210 (4 % apart) · decent 112 · 109 (3 %) · first 56 · 53 (6 %) · novice 27 · 26
  (4 %) — every rank inside the 10 % line. **What it took:** ONE THUMB's look-ahead 20 → 21 m ("THE STEERING" — at 20 m the great rank
  was 185 s against 205, 10 % apart; measured on 400 seeds a rank). The great rank's p50 moves ± 10 s from one 200-seed run to the
  next; the lines on 400 seeds: 206 · 110 · 56 (ONE) against 205 · 109 · 53 (TWO).
- **How to read it.** The same hands last a THIRD as long as on P2A's road (the first-timer 56 / 53 s for 168 / 165; the decent
  player 112 / 109 for 277 / 280). Where they fall: the first-timer in stages 2 – 4 (a GEAR UP or two behind it), the decent player
  in stages 4 – 7, a great run in stages 7 – 12. Stage 1 takes almost nobody (the fast start is a welcome, not a wall).
- **NOT PROVEN:** a real thumb — the owner's next run is the calibration (the lab's OUT card: the corners · the seconds).

## THE LAB — `/sideways-lab` (`sideways-lab.html` · `js/games/sideways/lab.js`)
OPEN (no gate), UNLISTED (noindex nofollow, linked from nowhere), **ZERO SERVER CALLS** — no Firebase, no `/api`, no socket: every
request is the site's own file, a font, or three.js (0.160, the READABLE build, from its CDN — JAYWALK's, to the letter). It keeps two
things: this browser's best score (`localStorage sw:lab:best`) + its steering choice (`sw:lab:steer`). In THE PAGES LOAD list (`kit/page-loads.mjs`).
- **THE TITLE SCREEN (P2C — the lab's start screen; the owner's pick: THE LOGO "DRIFT").** Before the first tap:
  - **THE LOGO** = `assets/sideways/title/logo.webp` — the owner's `title\v3\title-4-drift.png` ("made with Grok for this game":
    slanted capitals with speed trails, violet → cyan, a crisp white edge), CROPPED to the word + its trails (1266 × 274 of its
    1280 × 720), saved LOSSLESS, **still on PURE BLACK** (never keyed). The VIEW draws it — one quad in the screen's own space, the
    main picture's last draw — **so the black vanishes**: `out = logo + (1 − its brightest channel) × the scene` (a premultiplied
    blend; the picture's own bytes go to the screen as they are). Wherever the picture is black the scene is untouched; a letter's
    own brightest channel is never darkened: **never a black box, never a dark fringe** (proven on the finished picture: "THE
    PROOFS" — `title`). **ITS OWN SIZE, never upscaled:** its box on the page is `min(94 vw, 640 px, the picture's own pixels on this
    screen)` — 367 pt at 390 @3 = 1,101 of its 1,266 px. It sits under the corner tab, in the sky.
  - **NIGHT:** the logo straight over the scene. **DAY:** a SOFT DARK BACKING behind it (the same quad: whole behind the word, 0.5
    at the most, fading to nothing across a margin that always lies inside the screen) — the violet → cyan + the white edge stay
    vivid on the pastel skies.
  - **The car parked on the start line with the world behind it** (the current look, stage 1; its lamps + their pools on by night)
    — the game's own camera: the run starts from this very picture.
  - **Under the car:** HOLD TO DRIFT + the steering's own hint · **ONE pink main button** — the shell's end-screen BAR (`.final-bar`:
    a rounded RECTANGLE, 300 × 56 pt, 12 px corners; no pill anywhere, gold never a button) saying TAP TO DRIVE (its own press +
    lift; a tap anywhere on the stage drives too) · THE STEERING's setting. CORNERS + the split guide wait for the run; the logo
    fades out in the run's first quarter second.
- **THE STEERING's SETTING (P2B):** a clear two-choice control — `STEERING · [● TWO THUMBS] [ONE THUMB]`, two plain rectangles (NO
  PILLS; 146 × 46 pt at 390), the one in force MARKED (its ● + a thicker bright frame + bolder letters + `aria-pressed` — never the
  colour alone). On the START LINE it sits in the title's block, under the parked car (P2C — P2B had it under CORNERS); on the OUT card under DRIVE AGAIN;
  in a run it is gone (the steering is part of the run: `setSteer` refuses in `run`). Its press + lift are its own (the stage never
  hears it: no run starts). **REMEMBERED on the device** (`localStorage sw:lab:steer` — written only by the control). `?steer=one|two`
  is ONE VISIT's (never saved); with neither, TWO THUMBS. A choice made on the start line begins the same road again under the other
  rule; one made on the OUT card counts from the next run.
- **THE INPUT (the heart of P1):** hold ANYWHERE (ONE THUMB) — or the half you turn to (TWO THUMBS). `pointerdown` on the stage (non-passive, prevented) sets held; `pointerup` /
  `pointercancel` clear it; a page that loses the screen lets go; the space bar / enter / up / down hold too, the left + right arrows
  hold WITH their side. `touchstart` / `touchmove` / `contextmenu` / `selectstart` / `dblclick` / `gesturestart` are all prevented on the
  stage, and the CSS says the same (`touch-action: none`, `-webkit-touch-callout: none`, `user-select: none`, on the stage AND the body):
  no long-press callout, selection, magnifier, double-tap zoom or scroll. **The press counts at the NEXT tick. The car is DRAWN turning
  in the next frame:** the picture = the latest tick + the part of the next tick that has already passed, played with the thumb AS IT IS
  NOW — the engine's own `step` on a spare car (a look AHEAD, never a delay; exact, because it is the same step). Only the camera is
  smoothed. A long stall drops its time — never a burst of ticks.
- **EVERY THUMB IS REMEMBERED WITH ITS HALF OF THE SCREEN** (P2A — four slots, made once; the stage's width comes from its observer,
  never a layout read): the newest thumb speaks. TWO THUMBS hears the side; ONE THUMB hears only "held" (`engine.js#inputOf`).
- **TWO THUMBS' GUIDE** (the default mode): a faint centre line + `◀ LEFT` · `RIGHT ▶` at the bottom (30 px arrows — readable at 390), the
  hint says HOLD THE SIDE YOU TURN TO; it fades out at the run's fourth press (opacity only), back for the next run; it takes no touch.
- **THE FIRST TAP starts the run and is NOT a drift** (the starting thumb has to lift first). OUT → the card (the score, the time, the
  metres, the best) + **ONE pink BAR: DRIVE AGAIN** — the shell's end-screen bar (`css/components.css .final-bar`: a rounded RECTANGLE,
  12 px corners, hot pink, dark ink — **NO PILLS**: P1's neon tube was a capsule); a tap ANYWHERE drives again, but not in the first
  450 ms after the crash (a thumb still on the glass). A new road each run, or the same with `?seed=`.
- **THE HUD:** CORNERS, 72 px, at the top (nothing there takes a touch) — white with a hard dark edge all round: it sits in the sky
  band (peach, gold, mint by day; near-black by night) and over the road when it runs up there. Its number is the ONE thing the page
  writes in a run: a box of its own (`contain`, a fixed size).
- **BEHIND THE OPENING** (P2A — FREEFALL's rule): the look is settled first (the sun's answer, 1.5 s at the most), then ITS pictures —
  the four sky stages, the clouds, the ripple map, (P2B) the road's four pictures + the chevrons' own, the lamp + sign models —
  are decoded off the frame + uploaded, two frames of every pass are drawn (every
  program compiles + links there), and only then the page says TAP TO DRIVE (`state` `load` → `ready`; a tap before it starts
  nothing). A look that turns mid-run uploads its own four first, then turns. **P2C — THE WORLD is warmed the same way:** its two
  pictures (the billboards' faces, the logo) + the windows' picture are uploaded there; every shape is a TEMPLATE laid there; the
  road's layout is RUN SIXTY TIMES before the first drive (`view.settle` — code that runs once is run slowly and makes garbage of
  every number it touches: by the first drive the engine has the layouts compiled); and for the two warm frames a bridge + a
  billboard STAND IN on the start line (`view.prime` — the start line's window has no bridge: its programs, its twin's, its
  shadow's would otherwise compile at the first bridge). A whole run compiles nothing, loads nothing.
- **THE PANEL** (the LAB tab, the top-left corner, 44 pt of touch — CLOSED by default; `?panel=1` opens it): **THE FEEL METER** — fps ·
  frame time p95 / p99 · frames over 20 ms this run · **PRESS → DRAWN** in frames + ms, p50 / p95 · **THE STUTTER METER** (below) ·
  the draw calls + triangles + the canvas's size + the soft pass's + the sharpness tier · **THE STEERING** in force (in words) + the
  stage, ON A BRIDGE, the GEAR UPs, the sky's stage by name · the seed + the tuning · the switches · **THE REPLAY LINE** after every
  run: `✓ REPLAY = LIVE` (green) when `replay(seed, log, T)` gives the live run's corners · metres · GEAR UPs · out tick · hash,
  `✕ REPLAY ≠ LIVE` (RED, bold, and the panel opens by itself) if it ever differs. The words + the mark say it; the colour only agrees.
  **THE PAGE IS NOT WRITTEN IN A RUN:** an open panel says "driving" once at the start line and paints the run's numbers at OUT (the
  meter must not be the stutter — P1's repainted itself over the canvas twice a second); `?live=1` paints it live.
- **THE STUTTER METER** (P2A — FREEFALL's hitch log): every frame of a run over 20 ms is NAMED by the one-off work that landed just
  before it — `road` the road's window was rebuilt · `pic` a picture was uploaded · `shader` a program was compiled · `dom` the page was
  written (the HUD's number, a class, the panel) · `gear` a GEAR UP's first frames · `tier` a quality step · `look` the look turned ·
  `frame` none of those (the browser's own: a collection, the compositor). The panel's line: the count this run, by cause, the worst
  (its cause + tick), the last three with OUR OWN work in the frame before (`ours x ms` — under a millisecond or two = the wait was the
  browser's). `window.__sw.stutters()` = the same, for the tests.
- **THE QUALITY TIERS** (the match kit's rule — `kit/tiers.js`, with its stutter rule): tier 2 = FULL SHARPNESS (the canvas at the
  phone's own pixel ratio, 3× at the most) · 1 = 2× · 0 = 1.5×. A step is decided from the frame pacing and MADE ONLY AT A QUIET MOMENT
  (the start line, OUT) — never in a run; a phone capped at 30 Hz is not a slow phone. `?tier=` / `?dpr=` pin one.
- **PRESS → DRAWN, how it is measured** (LIGHTS OUT P7's way — the page's own stopwatch): started when the page HEARS the press, stopped
  when the frame that drew the turn has been handed to the GPU. A second stopwatch runs from the press EVENT's own stamp (the browser's
  time of the touch): it adds the browser's input queue — short on a phone, three frames in a headless test.
- **THE SWITCHES** (links in the panel; whole numbers only — anything else keeps the table's): `?steer=one|two` (this visit's) ·
  `?cam=calm` (THE CALM CAMERA) · `?glow=p2a` (THE GHOSTING as P2A shipped it — the A/B) · `?glow=flat` (the glow with no occluders) · `?seed=N` ·
  `?look=day|night` · `?stage=1..4` (pins a sky stage) · `?from=N` (start N stages up; ≥ 8 = the hardest road) · `?car=box` ·
  `?paint=<hex>` · `?turn=N` · `?grip=N` · `?assist=N` (0 = off) · `?speed=<percent>` · `?tier=0|1|2` · `?dpr=N` · `?aa=0|1` ·
  `?bot=ace|great|decent|first|novice` (a ghost drives — the tests' + the speed check's driver) · `?panel=1` · `?live=1` ·
  (P2C) `?neon=1..8` (THE NEON PALETTES: pins one pair) · `?gear=flash` (the GEAR UP wave's front flashes BRIGHT — P3's hook) · `?world=0` (THE WORLD off — no bridge, no
  towers, no billboards: P2B's roadside, the A/B).

## THE VIEW (`view.js`)
- **THE GHOSTING — found + proven gone (P2B; the owner's screenshots: glowing tube lines across the road + the sky, worst in a run's
  first seconds, behind the OUT card).** THE CAUSE (not the missing depth test): the bloom's glow pass draws TWINS (the tubes' twin, the
  lamps' twin), each given its original's world matrix by a COPY. But three.js (0.160) works a child's world matrix out again whenever
  its parent was just updated — and a Scene with `matrixAutoUpdate` on is "just updated" at EVERY render (`updateMatrix` sets
  `matrixWorldNeedsUpdate`; `updateMatrixWorld` then FORCES every child, whatever the child's `matrixWorldAutoUpdate` says). So the glow
  pass drew each twin with its OWN matrix — the identity: the tubes' glow WITHOUT THE ROAD WINDOW's PLACE. The window's origin is the
  sample 48 m behind the car, so the glow sat shifted by that origin: 24 m at the start line, 0 after 24 m, then a metre more for every
  metre driven — the glow of the road FURTHER UP, drawn across the road + the sky, until it left the screen for good (from then on the
  real tubes had no glow at all). The lamps' glow sat at the world's origin, at a quarter size.
  **THE FIX:** (1) the glow's scene never works a matrix out (its own `matrixAutoUpdate` + `matrixWorldAutoUpdate` off — the renderer
  checks the latter) and a twin carries its original's world matrix in BOTH its matrices (`ride()` — a forced update gives the same
  answer); (2) **the depth pre-pass** the owner's prompt asked for: the glow target has a DEPTH BUFFER and the OCCLUDERS — the deck, the
  walls, the car's body, the bridge's parts, the signs' frames, the lamps' poles — are drawn into it first, colour off (`occM`), so a
  glow is hidden exactly where its tube is hidden in the main picture. The glow + the main picture use the same camera in the same
  frame; both glow targets are redrawn every night frame (nothing stale survives a reset). **THE PROOF** = "THE PROOFS" (`--only=ghost`).
  The lab's A/B: `?glow=p2a` (the ghost as it shipped) · `?glow=flat` (the twins in place, no occluders).
- **THE CALM CAMERA (P2B — `?cam=calm`, a lab switch to test the owner's possible motion sickness; the normal camera is UNCHANGED).**
  Exactly what it changes: (1) **the sideways lead is about half** — the lean toward where the road goes is × 0.36 of the road's offset
  26 m on, never more than ± 5.5 m (normal: × 0.62, ± 11 m); (2) **the lead EASES IN** (4.5 a second, on top of the camera's own
  follow — normal: the lead jumps with the road, only the follow is eased); (3) **NO SHAKE at OUT**; (4) the car's body does not ROLL
  in a slide (normal: up to 5°). The follow itself (5.5 a second sideways, 14 up the screen), the pitch, the distance and the field of
  view are the normal camera's. Measured (20 s, the same ghost): the lead's most 3.2 m for 8.6, its mean 1.4 m for 3.6, it moves
  1.2 m a second for 3.1. **The price:** the next corner's START is on screen in ≈ 94 % of frames (normal: every frame).
- **THE CAMERA** (P1's, unchanged): angled overhead (58° down), FIXED orientation — **it never turns** — 46° of view; it stands back
  far enough for **30 m of road across an upright phone** (never less than 52 m up the screen on a wide one — desktop comes free). Its
  target = ahead of the car up the screen + a lean toward where the road goes (the sample 26 m on, × 0.62, ± 11 m), eased; the car
  rides the lower half (533 – 540 pt down at 844). Proved every frame of a 25 s run at 390 × 844: the car AND the next corner's first
  sample are on screen.
- **THE ROAD (P2B — real materials; `scripts/build-sideways-assets.py --only=road`):** ONE window of the course's samples (48 m behind
  … 224 m ahead), rebuilt every 4 m of driving into buffers made once.
  - **THE SURFACE** = three.js's own Lambert (the sun, its shadow map, the fog) + the ASPHALT set: its colour tiled IN THE WORLD at a
    real-world scale (`TILE_A` 5 m a tile — the mesh's uv; it never bends with the road), its normal map bending the light, its
    ROUGHNESS riding in the colour picture's alpha. **THE PAINT is drawn by the surface's own shader, over the asphalt** (`onBeforeCompile`
    — `ROAD_PAINT`): the two pure-white EDGE LINES sit **ON THE RULE's EDGE at any width** (each vertex carries the metres from the
    centre line · the rule's half width · the metres along: `aLane`), the lane dashes (4 m on, 4 m off) at ± a third of it, the
    shoulders a shade darker — antialiased by the pixel's own size, crisp at every sharpness tier. (P2A's painted canvas was made for
    ONE width: on a narrower deck its line drifted off the rule's edge.) **THE ROAD ITSELF ALWAYS STAYS CRISP AND HIGH-CONTRAST** (the
    owner): dark asphalt + white lines against every sky, lit the same in every stage.
  - **NIGHT GLOSS** (`ROAD_GLOSS`): by night the asphalt reads slightly WET — the tubes' colours lie along the road's edges (a band
    that fades into the road within ≈ 2.3 m: pink on the left, cyan on the right), the headlights' lane streaks ahead of the car, the
    tail lamps' red behind it — every one broken up by the roughness, the normal map's bumps and the asphalt's own picture read large
    (wet patches). A term of the surface's own shader: **no second render** (a frame still draws the soft pass + the world, + the
    glow's pass by night). By day: none of it — dry, sunlit, real shadows.
  - **THE CONCRETE**: the barriers + the deck's flanks + its underside (the walls' Lambert: the concrete's colour + its normal map,
    `TILE_C` 3 m a tile), the piers + the towers (the parts' shader reads the same picture). The concrete's ROUGHNESS map is not
    shipped — they are lit matte, a few pixels wide: there is no gloss for it to shape.
  - the BARRIER TOPS (paint by day, NEON TUBES by night: pink on the left, cyan on the right), PIERS every 32 m that SINK INTO THE
    CLOUDS (they fade with their depth).
- **THE STREET LAMPS (P2B):** Kenney's "light-curved" (CC0), × 9 = 6.1 m tall, its arm 1.8 m — a lamp a side every 48 m, the two
  sides staggered (one every 24 m), standing ON the barrier with its glass over the painted edge line (never over a lane); none on a
  bridge. **ONE instanced mesh** (the pole lit; the glass unlit: pale by day, warm by night). By night the glass GLOWS (its twin in
  the glow's pass — whose black pole hides what is behind it) and a soft POOL lies on the deck under it (a glow quad, additive, cut
  off at the barrier's foot: nothing is lit past the deck) — **never a real light**. By day the lamps cast REAL shadows on the deck.
- **THE CHEVRONS (P2B):** on the OUTSIDE of every sharp corner (66° +) and every hairpin, a sign every 11 m — **where the course's own
  `pt` samples say** (the same for every player). The frame = Kenney's "sign-highway-wide" (CC0), × 4 = 4 m wide, instanced, its foot
  below the deck's line just outside the barrier; **its face is the game's own**: a plane 3.7 × 2.3 m in front of the model's panel,
  tilted back 0.62 rad toward the overhead camera, **TWO BOLD ARROWS pointing the way the corner bends** (a left corner mirrors the
  picture) — black on yellow by day, GLOWING AMBER NEON on near-black by night; a HAIRPIN's are white on red / hot red neon. A sign
  faces the oncoming car — but only 0.4 of the road's heading: the rest of the way it turns to the camera (which never turns), so its
  arrows read at 390 pt (a face is ≈ 48 × 30 pt at the car's distance). ONE instanced mesh for the frames, ONE for the faces; by night
  the faces glow through the bloom.
- **THE WORLD (P2C)** — the bridge, the towers through the clouds, the billboards: its own section below ("THE WORLD"). (P2A's
  placeholder bridge — two plain towers + straight cable lines in the piers' draw — is gone.)
- **THE SKY** (P2A): **ONE BACKDROP up the screen — never a 360° wrap** (the camera never turns): a full-screen draw that is the main
  picture's first (`BACK_F`). Above the horizon line: THE BAND — the stage's picture ACROSS THE SCREEN, sampled at full size with
  mipmaps. An upright phone shows the WHOLE sky at 91 % of the picture's own size (1170 of its 1280 px: never upscaled), the band ≈ a
  fifth of the screen (19.9 % night · 20.8 % day); where that would pass `BAND_MAX` (26 % — a wide window) the band keeps to it and
  shows the picture's LOWER rows (the sun + the skyline). Below the line: THE SOFT PASS. A ± 1 level grain: a gradient never bands.
  **THE CROSSFADE:** the band mixes TWO stages' pictures by ONE number (`uFade`); the stage = the GEAR UPs behind the car (+ the lab's
  `from`), looping over 4 — N1 purple → N2 magenta → N3 teal → N4 midnight → N1 · D1 peach → D2 rose → D3 gold → D4 mint → D1; a GEAR
  UP fades to the next over 2 s (`FADE_TICKS` — the rest of the bridge). All four pictures of the look are on the GPU from the opening:
  a crossfade loads nothing, compiles nothing. THE GAME LOOK picks night or day, live. `?stage=1..4` pins one.
- **THE STAGE's PALETTE** (`sky-data.js`, measured off each picture by the build): `top` · `mid` · `hor` · `sun` · `sea` — mixed by the
  same number, they tint the horizon's haze, the water's own colour, the glitter and the clouds. The view never reads a picture back.
- **THE WATER** (the soft pass): a plane 70 m below the deck. Its ripples live in the WORLD (FREEFALL's ripple map —
  `assets/freefall/fx/water-normal.webp`, reused: two layers that drift across each other; they slide under the road as the car
  drives — the height cue). Its picture is THE SKY's CURRENT STAGE — the same two pictures + the same `uFade`, **mirrored about the
  horizon line of the screen** and stretched as it nears the camera, rippled by the map, mixed toward the stage's `sea` colour — **no
  second render of the scene**. THE SUN's GLITTER PATH: a lane under the sun, widening toward the camera, sparks where two ripples
  cross, in the stage's `sun` colour. It follows the crossfade by construction.
- **THE CLOUDS** (the soft pass, over the water): three drifting layers BELOW THE DECK (−54 · −33 · −16 m; 6 + 11 + 22 clouds from the
  atlas's 11), camera-facing quads (the camera never turns: they all face one way), **ONE instanced draw**, far layer first. A cloud
  lives in a 300 × 380 m tile of the world that wraps around the camera (sized for a wide window — an upright phone sees a twentieth
  of it, so the field is dense: about a third of the view is cloud, the water shows through the gaps) and fades at the wrap (never a
  pop). Parallax is the perspective's own. DAY: pastel bodies, their tops lit by the sun's colour; NIGHT: dark bodies lit pink / violet
  FROM BELOW (the sky's colour at the horizon — the city's glow). They are in a pass the road is drawn OVER: a cloud can never cross
  the deck or hide the road ahead; at the horizon they dissolve into its haze (they never cover the sky).
- **FULL SHARPNESS + THE SOFT PASS** (P2A — FREEFALL's split): the main picture (the sky band, the road, the car, the piers) = the
  canvas at the phone's own pixel ratio (3× on the owner's iPhone); **THE SOFT PASS** (the water + the clouds — its own scene of two
  things) is drawn at HALF that into an 8-bit sRGB target and laid in by the backdrop; the night's bloom (the glow's own scene: the
  TWINS, riding their originals' matrices) at CSS size → a quarter. The sun's shadow map is drawn ONCE a frame (the main picture's
  render), never once a pass. No MSAA on a sharp screen.
- **DAY:** a real sun + its shadow map (1,024; the car, the barriers, the lamps + the signs), the tops as paint, DRY asphalt, no glow.
  **NIGHT:** the neon tubes, the car's lamps + their flares, the headlights' pools on the deck, an underglow in the paint's colour, the
  paint lit from itself, the lamps' pools, the WET deck's gloss, the bloom.
  It reads the phone's GAME LOOK live (`kit/look.js` + its event); `?look=` forces one.
- **THE SKID TRAILS:** a quad a frame from each rear wheel's REAL place (the model's `Wheel_RL` / `Wheel_RR` hubs, turned by the
  heading) while the slide is over ≈ 6°; dark rubber that fades in 7 s, with a short ember of the paint's colour by night.
- **ZERO GARBAGE IN PLAY:** every buffer, vector and matrix is made at the start; the frame + the road's rebuild make no list, record,
  closure, spread or string, and every number that changes in a frame lives in a typed array or a local. The guard = HIGH RISE's
  accounting (`sideways-lab.mjs --only=alloc`): the lab's own code makes ≈ 2 KB of objects a second in play (the guard's line: 4).
  three.js's own: 48 (night) · 30 (day) KB a second — a render call costs ≈ 7; the soft pass is one more than P1 had.

## THE WORLD (P2C — `scenery.js` says WHERE, `world.js` says WHAT, `view.js` draws; the owner's verdict after P2B: `docs/games/plan.md`)
**WHERE EVERYTHING STANDS = f(the course)** (`scenery.js` — PURE + INTEGERS ONLY + CROSS-ENGINE SAFE, in THE LINT with the engine's
files): the same bridge towers, skyscraper tops and billboards for every player, in every engine. It never touches the road's own dice
(a place = a whole-number HASH of the run's seed — `C.sd` — and a slot, read with the road's own samples); nothing in it is a rule
(the engine never reads it, a replay never depends on it). It reads only samples that are built: a slot's `k + REACH` (200) — the
view's window ends 359 samples past the car's, the engine keeps 640 built (a unit test holds the two numbers apart, and proves the
answers are the same on a road built no further than a run has it).

- **THE BRIDGE** (replaces the placeholder — the look target: the owner's two approved paintings, `Downloads\grok\sideways\look\bridge\`
  `bridge-day.png` + `bridge-night.png`; ours runs STRAIGHT up the screen under an overhead camera). `scenery.js#bridgeAt` → its first
  sample, its row's length, its two towers at `TOWER_A` 22 % + `TOWER_B` 78 % of the span. `world.js` lays a TEMPLATE for every row of
  THE STAGES behind the opening (its length + its deck's width are the row's — 384 to 404 blocks):
  - **two stepped ART DECO TOWERS**, cream with mint + salmon: each has two LEGS that stand **OUTSIDE the deck** (their inner face
    0.2 m past the barrier's outer face — never over the road or its shoulders: a unit test reads every block) — a pier sinking into
    the clouds, three setbacks (each with a mint rim), salmon fins, a saddle at 14.4 m — and **THE HEAD** that spans the road: THE
    TALL ARCH (a half ellipse, 8.6 m at the legs → 13 m at its top), the beam over it, two setbacks, and **THE SUNBURST CROWN** (nine
    rays fanning from the top setback, each wider at its tip, to 23.4 m).
  - **the main cables** in big sweeping curves — up from the deck's near end, over the near saddle, sagging to 2.6 m at mid-span, over
    the far saddle, down to the far end — in the legs' own plane (outside the barrier), **thin hangers at EVEN spacing** (every ≈ 3 m)
    down to a SIDE DECK (a cream walk 2.7 m wide either side, with an outer rail). The road's own deck + barriers + tubes run straight
    through.
  - **NIGHT:** the towers outlined in NEON TUBES (the rims + the fins + the arch: pink + cyan, as painted), the sunburst five pink
    rays with dark ones between, **the main cables traced by strings of lights** (a bead at each cable piece's middle), the hangers
    glowing softly, the deck edges lit (the walk's rails: cyan on the left, pink on the right — the road's own tubes the other way
    round) — through the existing bloom: the bridge's TWIN in the glow's scene rides the bridge (P2B's fix) and is its own occluder
    (its bodies are drawn black, with their depth).
  - **READABILITY (the overhead camera):** the legs never hide anything (outside the deck, they lean away from the road). THE HEAD
    would be between the camera and the car just after the car has passed under it — so it **FADES as the car comes under it**: whole
    while its tower is 15 m or more ahead of the car, gone at 3 m (and behind the car) — in the picture, in the glow's twin and in its
    shadow. Proven frame by frame the whole way across at 390 / 402 / 430 ("THE PROOFS" — `world`). What it costs: while a head is
    WHOLE it hides a strip of the bridge's own straight, never nearer than ≈ 20 m ahead of the car.
  - **ONE instanced draw** (a unit box a block; + its twin by night, + its shadow by day: the legs, the cables and the head cast on
    the deck). A new bridge in the window = ONE copy of its template into the blocks' buffers (four typed-array `set`s).
  - **THE FLASH — P3's hook:** `view.bridgeFlash(t)` — since the neon palettes it runs at EVERY GEAR UP and carries the NEW PAIR up
    the cables + the towers + the barriers ("THE NEON PALETTES" — THE WAVE), `t` = 0 … 1 with the sky's crossfade (under 0 = none);
    its front flashes softly, `?gear=flash` makes it a bright one. P3 gives it its sound + its shape.
- **THE TOWERS THROUGH THE CLOUDS:** Art Deco skyscraper TOPS rising out of the cloud layer beside the highway — stepped setbacks,
  vertical fins, spires, a sunburst or a stepped crown: **six variants** (the ziggurat · the sunburst · the shoulders · the cross ·
  the stepped crown · the obelisk; 19 – 28 blocks each), five pastel tints, four neon pairs. `scenery.js#towerAt`: a slot every 20 m
  either side, a tower in ≈ 60 % of them, its middle 22 – 40 m from the centre line (pushed out until its whole footprint is 14 m
  clear of every piece of road within 96 m — left out when three pushes are not enough), **its tip 8 – 24 m BELOW the deck**.
  - **They are drawn IN THE SOFT PASS** (half size, under the road): a tower can never cross the deck or the near barriers, and it is
    softer + hazier than the road by construction — it frames the road, it never competes with it. Between the lower cloud layers
    and the near one (the clouds are TWO draws now): a tower rises out of the far + middle clouds, the near ones drift across it; its
    shaft fades into the clouds (−42 … −78 m).
  - **DAY:** pastel Deco (salmon, mint, cream, rose, powder blue) lit by the sun, washed by the stage's own light (the sky at its
    horizon). **NIGHT:** dark silhouettes in the stage's upper sky, NEON TRIMS on every setback, rows of LIT WINDOWS (a baked
    64 × 64 picture — never a window's own geometry; ≈ 45 % lit, dim), glowing through the bloom (their twin; its glow is kept under
    the screen's horizon line — the soft pass is only laid in there). **They follow the GEAR UP crossfade** (the same two stage
    colours, the same fade).
  - **ONE instanced draw** (+ the twin by night): the towers of the window are laid again only when the window has moved on a whole
    slot (20 m) — each one a tight loop over its variant's template (scaled, moved, tinted: typed arrays only). Parallax is the
    perspective's own (they are 8 – 80 m below the deck).
- **THE BILLBOARDS:** Kenney's "Racing Kit" billboard (CC0; its banner blanked in the delivery) with three faces — the chrome
  flamingo (twice as often), the neon palm, the cocktail glass ("made with Grok for this game"). `scenery.js#boardAt`: a slot every
  48 m (half way between two street lamps), one in ≈ 350 – 450 m of road: never within 24 m of a bridge, never two within 144 m, only
  where the road runs within 22° of up the screen, **on the INSIDE of the corner that comes next** (the chevrons own the outside; the
  camera leans to the inside — the board is on screen). It stands OUTSIDE the barrier.
  - A billboard read from 58° overhead is a sliver — so its PANEL is hinged on the scaffold's top and LEANS BACK 0.6 rad toward the
    camera (the model's own parts, re-posed once in `props.js`; the scaffold stands half as tall under it); the picture is ours, a
    plane just in front of the panel, 5.2 × 2.9 m (16 : 9 — ≈ 68 × 35 pt at 390). It turns half way with the road + 0.3 rad in toward
    it; the rest of the way it faces the camera.
  - **Instanced:** the frames (the lamps' own material + shadow), the faces (ONE 640 × 1080 picture holds the three), the faces'
    twin (by night the faces are lit + glow softly through the bloom).
- **THE TITLE SCREEN** — "THE LAB" above.

## THE NEON PALETTES (P2C add-on — the owner, Dec 4: "always the same pink + cyan — I'm sick of those two colours")
**The neon is a PAIR** — its first colour the LEFT barrier tube's, its second the right one's — and **every GEAR UP switches to another.**
COSMETIC ONLY, view-side: the engine, the replay and the hash never read it (LOG V3 stays; a unit test holds the five rule files apart).

| # | pair (`world.js#NEONS`) | night: left · right | day: its pastels |
| ---: | --- | --- | --- |
| 1 | MIAMI | pink `#ff3fc0` · cyan `#2fe9ff` | the paintings' salmon + mint |
| 2 | SUNSET | orange `#ff8a1f` · hot pink `#ff2f8e` | apricot · rose |
| 3 | ULTRAVIOLET | violet `#a64dff` · electric blue `#2f7bff` | lilac · periwinkle |
| 4 | TOXIC | lime `#b6ff2e` · teal `#19e6c2` | pistachio · mint |
| 5 | GOLD RUSH | gold `#ffc928` · crimson `#ff2a4f` | butter · rose |
| 6 | ICE | white `#f4fbff` · ice blue `#8fd8ff` | cream · powder blue |
| 7 | LAGOON | coral `#ff6f61` · aqua `#27f0d8` | salmon · mint |
| 8 | EMBER | flame `#ff5a2a` · lemon `#ffe14a` | apricot · butter |

- **WHAT WEARS THE PAIR** (by night): the two barrier tubes + their wet gloss on the asphalt · the bridge's tower outlines (rims, fins,
  arch, sunburst), its cable lights, its hangers, its walks' rails · the towers through the clouds' trims (each tower deals the pair
  one of four ways) · the street lamps' glass + their pools (a lamp takes ITS SIDE's colour, lightened — it still reads as a lamp) ·
  the chevrons' glow (a sharp corner's arrows = the pair's first colour; **a hairpin's stay hot red in every pair** — the one warning
  colour) · the car's underglow (first colour) + its skid's ember (second). NOT the car's paint (`?paint=`), its head + tail lamps,
  the windows, the billboards, the title's logo.
- **THE PROGRESSION** (`scenery.js#neonAt(sd, stage)` — PURE, whole numbers, in the cross-engine sweep): the pair of a stage = a hash
  of the run's seed + the stage, taken from THAT SKY STAGE's list; never the same pair twice running. **The first pair is the seed's
  and so is the order** — everyone on a seed sees the same colours (a match, the daily), and runs rarely look alike (600 seeds: 400 +
  different first-six orders).
- **READABILITY FIRST — THE TESTED TABLE** (`scenery.js#NEON_OK`): the barrier tubes ARE the road's edge, so a pair may only appear on
  the sky stages where both its colours stay clear of that stage's sky, clouds and sea. Measured off the finished picture (the lab
  E2E's `neon` section: every pair on every night stage at 390, each tube's own pixels against what lies just outside its barrier —
  ΔE, CIE Lab, the 10th percentile of the pair's weaker tube; the line: 32) AND looked at (32 shots — the owner's rule: a pair that
  blends in is dropped):

| night sky | may wear | dropped there (ΔE — why) |
| --- | --- | --- |
| 1 purple | MIAMI 42 · SUNSET 52 · TOXIC 103 · GOLD RUSH 75 · ICE 64 · LAGOON 59 · EMBER 82 | ULTRAVIOLET 45 — violet + blue ARE that sky (by eye) |
| 2 magenta | ULTRAVIOLET 61 · TOXIC 106 · ICE 69 · EMBER 55 | SUNSET 24 · MIAMI 37 · GOLD RUSH 41 · LAGOON 42 — pink, crimson, coral on a pink sky |
| 3 teal | SUNSET 79 · ULTRAVIOLET 58 · TOXIC 62 · GOLD RUSH 88 · LAGOON 61 · EMBER 90 | ICE 33 – 41 · MIAMI 49 — ice blue + cyan on a teal sea (MIAMI by eye) |
| 4 midnight | all eight (57 … 94) | — |

  MIAMI is one of many now: two skies of four. (A reading moves with the frame it is taken on — ICE on teal read 33, then 41, then 33;
  GOLD RUSH on purple 75, then 58. Across three runs the weakest pair the table allows read 42 every time.)
- **THE WAVE** (`view.bridgeFlash(t)` — P3's hook, driven at EVERY GEAR UP now, with the sky's own two-second crossfade): the new pair
  runs UP the bridge from its near end — its front climbs the cables, the towers and the barriers' tubes (3 bridge lengths in the 2 s:
  past the far end and everything the screen shows beyond it); **behind the front the NEW pair, ahead of it the old one still**, the
  front itself a flash (soft; `?gear=flash` = a bright one). The tubes, the road's gloss and the bridge's blocks read ONE vector
  (`waveU`); everything with no place along the bridge (the towers, the lamps, the chevrons, the car) takes the two pairs crossfaded
  with the sky.
- **DAY — softer:** the bridge's accents (its rims, fins, sunburst, finials) are the pair's PASTELS (each colour 56 % of the way to the
  bridge's cream; MIAMI's are the paintings' own salmon + mint), the barrier tops' paint the same pastels half way again to the cream
  they were; **the road's painted edge lines stay crisp white** (the surface's own paint — untouched; the E2E reads one beside the car).
- **EVERY NEON IS A UNIFORM — nothing is rebuilt:** a block's neon is a ROLE in its instance data (`[first, second, 0]`), a trim's day
  colour an accent ROLE, a tube's vertex its SIDE — never a colour. A GEAR UP copies a few colours into uniforms that are already there
  (`paintStage`: no object made, no program, no picture — the E2E counts both across two GEAR UPs).
- **The lab:** `?neon=1..8` pins one pair for the whole run (any sky — the shots' switch); the panel's line names the pair; without
  it, the seed's own progression.

## THE ASSETS (P2A — `python -P -E scripts/build-sideways-assets.py` COPIES the owner's delivery; `Downloads\grok\sideways` is only read)
- **`assets/sideways/sky/night-1 … night-4.webp` · `day-1 … day-4.webp`** — THE 8 STAGES (made with Grok for this game: no credit
  needed): night = `look\sky\sky-N1-purple.png` + `look\sky\v2\sky-N2-magenta.png` · `sky-N3-teal.png` · `sky-N4-midnight.png`; day =
  `look\sky\sky-D1-peach.png` + `look\sky\v2\sky-D2-rose.png` · **`sky-D3-gold-r2.png`** (never the old `sky-D3-gold.png`) ·
  `sky-D4-mint.png`. KEPT AT THEIR REAL SIZE (1280 × 720 — a wrong size fails the build), WebP q 96: **79 – 164 KB each, 842 KB the
  eight** (a look downloads its own four). **THE GRADIENTS MUST NOT BAND — measured after the save** on the sky's smooth strips: a
  strip's mean may not step more from row to row than the delivery's own + 1 level, and may never stand still for more than 8 rows and
  then jump (a staircase's tread: 3 – 5 rows after the save, 1 – 4 in the delivery). The horizon row of every stage is measured and
  must sit within 2 px of its master's (night 551 · day 577 / 578: a crossfade never ghosts).
- **`assets/sideways/sky/clouds.webp`** — THE CLOUDS' ATLAS: `look\clouds\clouds-C1-puffs-alpha.png` (6 puffs) +
  `clouds-C2-wisps-alpha.png` (5 wisps), each cloud found by itself, cut out and set in its own 512 × 256 cell of ONE grey 2048 × 768
  picture (a cloud's alpha = the grey; never upscaled; a cloud that touches its cell's edge fails the build): **33 KB**.
- **`js/games/sideways/sky-data.js`** — GENERATED, never edited by hand: each stage's file, horizon row, sun row + PALETTE, the atlas's
  grid + how much of its cell each cloud fills.
- **`assets/sideways/sky/CREDITS.md`** — "made with Grok for this game" (a `.md` never ships: the lab's panel says it too).
- REUSED, no copy: FREEFALL's `assets/freefall/fx/water-normal.webp` (the water's ripple map — its slopes stored × 10).
- **`assets/sideways/road/` (P2B — `--only=road`; ambientCG, CC0)** — `asphalt.webp` (Asphalt 023 S: the colour + its ROUGHNESS in the
  alpha, 512 × 512, 134 KB) · `asphalt-normal.webp` (512 × 512, 51 KB) · `concrete.webp` (Concrete 034, 512 × 256, 4 KB) ·
  `concrete-normal.webp` (256 × 128, 2 KB): **191 KB the four**. 1K in the delivery — a tile is a few metres of road seen from 65 m: at
  the phone's 3× a 512 tile is already drawn smaller than itself. Each tile is CHECKED TO WRAP (its outer columns + rows agree as
  closely as neighbours inside it). `CREDITS.md` there: "Asphalt 023 S by ambientCG.com (CC0)" · "Concrete 034 by ambientCG.com (CC0)".
- **`assets/sideways/models/lamp.glb` · `sign.glb` (P2B; Kenney "City Kit (Roads)", CC0)** — the owner's
  `street-lamp-kenney-light-curved.glb` (9,492 bytes, 92 triangles) + `sign-gantry-kenney-sign-highway-wide.glb` (13,968 bytes, 144
  triangles), BYTE FOR BYTE. Their colour is a palette picture the files only NAME (`Textures/colormap.png` — not in the delivery):
  each face points at ONE cell of it, so `props.js` names a vertex's piece by that cell (the lamp's glass · its pole; the sign's posts ·
  its panel) and the view colours them itself. `CREDITS.md` (the models' own) carries the Kenney line beside the car's.
- **The credits ship on the page** (a `.md` never deploys): the lab's panel names the asphalt + the concrete (ambientCG, CC0) and the
  lamps + the signs' frames (Kenney, CC0) beside the car's CC BY line. CC0 asks for no credit; these are courtesy lines. (The delivery
  has no new CC BY item in use: the two CC BY sounds wait for P3.)
- **THE WORLD's files (P2C — `--only=world`):**
  - `assets/sideways/models/billboard.glb` — the owner's `models\billboard-kenney-billboard-blankface.glb` (Kenney "Racing Kit"
    billboard, CC0; its banner blanked in the delivery), BYTE FOR BYTE (11,972 bytes, 136 triangles, four materials: `grey` its
    scaffold · `bark` + `road` + `tankco` its panel).
  - `assets/sideways/world/boards.webp` — THE BILLBOARDS' three faces (`look\billboards\`: `billboard-3-chrome-flamingo.jpg` ·
    `billboard-1-neon-palm.jpg` · `billboard-2-cocktail-glass.jpg` — made with Grok for this game), each 1280 × 720 → 640 × 360
    (a face is ≈ 68 pt wide on a phone: 204 px at 3×), one over the other in ONE 640 × 1080 picture, q 88: **68 KB**.
  - `assets/sideways/title/logo.webp` — THE LOGO (`title\v3\title-4-drift.png`, made with Grok for this game): the crop x 0 … 1266,
    y 208 … 482 (the word + its trails + 18 px), **never resized**, still on pure black, LOSSLESS (**225 KB** — a lossy save rings
    30 levels off its crisp white edge); its outer rim is checked to be exactly black.
  - `CREDITS.md` in `world/` + `title/` + the Kenney line added to `models/` — and the same lines on the lab's panel.
  - THE BRIDGE + THE TOWERS THROUGH THE CLOUDS ship NO file: they are built in code (`world.js`). The bridge's two paintings
    (`look\bridge\` — bridge concept art made with Grok for this game) are the look target only: read, never shipped.
- NOT USED (the delivery keeps them): title v1 + v2 + v3's other four (the owner picked `title-4-drift`), the 4096 × 2048 skies (a
  360° wrap: the camera never turns), the concrete's roughness map, the particle pack + the sounds (P3).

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
- Draw calls: **the same with either car** — P2C: 36 – 40 by night, 31 – 34 by day with the world dressed ("THE NUMBERS — P2C"; P2B: 33 · 27; P2A: 21 · 22; the car is 7 of them + a glow twin + its body's two occluders).

## THE NUMBERS — P2C (the world dressed; the beelink — Chromium with the GPU, 390 × 844, THE CANVAS AT 3×)
| what | number |
| --- | --- |
| draw calls (the busiest frame), P2B → P2C | night **33 → 36** crossing the first bridge · **38** on the dressed late road · **40** at the very most (a bridge + the towers + a billboard + chevrons in one window; the line: 40) — day **27 → 31 · 32 · 34**. `?world=0` = the before. Of the + 3 … + 7 by night: the clouds' second draw 1 · the towers + their twin 2 · the bridge + its twin 2 · a billboard's frame + face + twin 3 · the piers' occluder − 1 |
| 4× CPU, the hardest road (`?from=8`), a ghost driving 20 s | **60.0 fps** by night AND by day, the real car AND the box; frame p95 16.8 · p99 16.9 ms; **0 of 1,172 frames over 20 ms** (P2B: the same, without the world) |
| A WHOLE RUN at 4× CPU from the start line (75 s, 3 GEAR UPs — three bridges crossed) | **0 of 4,511 frames over 20 ms by night · 0 of 4,503 by day**, three bridges crossed — the stutter meter names nothing |
| triangles (the busiest frame) | 45 – 50k (P2B: 30 – 31k — a bridge ≈ 4.8k, the towers ≈ 5.5k, each again in its twin by night) |
| garbage in play | the lab's own code **1.1 – 1.4 KB (night) · 1.3 – 1.7 KB (day)** of objects a second (the line: 4); three.js **47 · 29 KB** — P2B's level (47 · 29): the world's meshes + twins each have their own material. Boxed numbers (Chromium's own, not counted): the same with the world on as off (253 · 250 KB / s) |
| compiled / uploaded / asked for in a run | **nothing** — 28 programs by night · 19 by day, all from behind the opening, the same count after a bridge has been crossed (390 / 402 / 430, day + night) |
| THE BRIDGE's READABILITY (every frame of the crossing, 390 / 402 / 430, day + night — ≈ 860 frames each) | the legs over the car: **0** frames · over the road ahead: **0** · THE HEAD over the car while any of it shows: **0** (its shape IS between the camera and the car for ≈ 65 frames — it has faded to 0.000 by then) · the road within 12 m of the car under a head that shows: **0** · a WHOLE head is on screen for ≈ 210 frames (3.5 s over the two towers); the nearest road under one is 20 m ahead, on the bridge's own straight |
| THE GHOSTING, re-proven with the world | **0** stray glow cells — `?world=0` (the road's tubes alone: P2B's proof as it was) AND with the world on (its 400 – 900 glowing points each a source), 8 pictures a size at 390 / 402 / 430 |
| THE TITLE — the black vanished (the same frame without the logo, then with it) | NIGHT: **0** pixels darker in all three channels, the quad's outer ring unchanged (0 levels), nothing changed outside it · DAY: the ring unchanged (0 – 1 levels), the margin ≈ 12 % darker (the soft backing), its steepest step 3 % a pixel · the logo drawn at 1,101 – 1,212 of its own 1,266 px on the phones (640 on the wide window): never upscaled |
| THE NEON PALETTES (the add-on) | 8 pairs; the weakest pair the table allows on any sky reads ΔE 42 (the line 32; SUNSET on magenta, dropped: 24); THE WAVE read off the picture: 7,000 + pixels of the new pair below its front and 0 of the old, 19,000 + of the old above it and 0 of the new; two pair changes: 0 programs compiled, 0 pictures uploaded; a whole 75 s run at 4× CPU through three pair changes: 0 of 4,513 (night) · 0 of 4,533 (day) frames over 20 ms; the palettes add no draw call |
| the cross-engine sweep | 240 seeds × both steering modes × every stage + THE COURSE (unchanged: 9 bridges, 153 – 195 signs in 6 km) + **THE SCENERY** (7 – 8 bridges' towers, 322 – 351 towers through the clouds, 12 – 15 billboards in 5.5 km on three seeds): Node = Chromium = WebKit, number for number |
| the world's files | + 305 KB on the lab's first visit: the logo 225 KB (lossless) · the billboards' faces 68 KB · the billboard's model 12 KB. The bridge + the towers ship no file |

**NOT MEASURED (P2C):** the owner's iPhone — the frame rate with the world dressed on a phone (the lab's panel: fps · the frames over
20 ms BY NAME · the tier · the draw calls); whether the bridge reads as his paintings' bridge to HIS eye; the title's logo on a real
OLED by day. WebKit here draws WebGL in software: it proves the page + the engine, never a frame time.

## THE NUMBERS — P2B (on the beelink — Chromium with the GPU, 390 × 844, THE CANVAS AT 3× (1170 × 2532), the soft pass 585 × 1266)
| what | number |
| --- | --- |
| THE GHOSTING — glow cells away from every visible source (the finished picture read back; a cell = a point of the phone) | **0** in 27 pictures: a run's first 4.5 s six times + the OUT card twice at 390 / 402 / 430, + the dressed late road three times (≈ 800k glow cells read; 95 – 100 % of the visible tubes' pixels glow; every twin drawn 0 m from its original). P2A's way (`?glow=p2a`), the same run: up to **19,317** stray cells a picture, the twins up to 130 m off, the tubes 5 – 10 % lit. A wall across the road: 0 stray with the occluders · 2,144 without (`?glow=flat`) |
| PRESS → DRAWN (a real thumb by CDP touches) | p50 **1 frame / 16.5 ms** · p95 **1 frame / 16.7 ms** from the page hearing it (P1's: unchanged) |
| 4× CPU, the hardest road (`?from=8`), a ghost driving 20 s, the canvas at 3×, THE ROAD DRESSED | **60.0 fps** by night AND by day, the real car AND the box; frame p95 16.8 · p99 16.9 ms; **0 of ≈ 1,172 frames over 20 ms** (P2A: the same, on the bare road) |
| A WHOLE RUN at 4× CPU from the start line (75 s, GEAR UPs, the canvas at 3×) | **0 of ≈ 4,520 frames over 20 ms**, night + day, 3 GEAR UPs crossed — the stutter meter names nothing; the signs + the lamps coming up the road load nothing, compile nothing |
| draw calls (the busiest frame), BEFORE → AFTER | night **21 → 33** · day **22 → 27** (the line: 40). Of the + 12 by night: the glow pass's depth pre-pass 5 (the deck, the walls, the parts, the car's body × 2), the lamps + their pools + the signs' frames + their faces 4, their three twins in the glow's pass 3. By day + 5: the lamps, the signs, the faces + the lamps' + the signs' shadows. 30 – 31k triangles (P2A: 16 – 23k) |
| garbage in play | the lab's own code ≈ 1.5 – 2.7 KB of objects a second (the line: 4); three.js 47 (night) · 29 (day) — P2A's level (48 · 30) WITH the road dressed. (For an hour of this pass it was 949 · 474: ONE material served both an instanced mesh and a plain one — three.js re-keys a material at every switch between the two, 3 KB a time — and a glow twin shared its material with its original across the canvas + the glow's target. Each has its own now: `occMI`, the casters' own depth material, the faces' twin.) |
| the cross-engine sweep | 240 seeds × both steering modes × every stage: Node = Chromium = WebKit on tick · corners · GEAR UPs · hash; three recorded logs replay the same in each; THE COURSE (stages, bridges, speeds, the meaner corners + THE CHEVRONS) sample for sample |
| the unit sweep | 360 seeds (216 by THE ACE; both modes × every stage): replay = live, the ace never out |
| the road's files | 191 KB of pictures + 23 KB of models (the lab's first visit: + 214 KB; a look's sky is 300 – 500 KB) |

**NOT MEASURED:** the owner's iPhone — the ghosting's fix is proven on the finished picture in Chromium on this machine's GPU (the cause
is three.js's own JavaScript, the same in Safari — but his eyes are the last proof); the frame rate with the road dressed on a phone
(the lab's panel: fps · the frames over 20 ms BY NAME · the tier); the retuned road against a real thumb. WebKit here draws WebGL in
software (≈ 20 fps): it proves the page, the input path and the engine in JavaScriptCore, never a frame time.

## THE PROOFS
- `tests/sideways-engine.test.mjs` — the table · THE LINT · THE TUNING TABLE + THE STAGES (the radius line, a stage's + a bridge's
  seconds, P2B's numbers: the fast start, the hard road in a minute, the narrower deck) · the course's shape (40 seeds × 15 km) · THE
  STAGES + THE BRIDGES · **THE MEANER CORNERS + THE CHEVRONS (P2B: 40 seeds × 12 km, every corner read — a hairpin's angle + radius +
  signs, a tight link's metres + what it may lead into, S-bends + back-to-back, the signs' places + directions, the gentle opening)** ·
  the drift's rules · **THE STEERING** — ONE THUMB (the owner's correction-tap case, the deadband, the straight) · TWO THUMBS (the
  default; the log carries the side; refused inputs) · OUT + THE CEILING · determinism, the log (V3), the refused logs, each mode's
  replay = live · the bots (re-ranked).
- `tests/sideways-seeds-1 … 4.test.mjs` — the sweep (`tests/fixtures/sideways-seeds.mjs`): 360 seeds, 40 s a run, every driver × every
  stage × both steering modes: replay = live, THE ACE never out.
- `tests/sideways-lab.test.mjs` — the page as source: unlisted, zero server calls, not a game yet, the input's rules, THE REPLAY LINE,
  NO PILLS, **THE STEERING SETTING** (the control, the device's key, the link, never in a run; NEXT gone), THE SKY, THE STUTTERS, the
  look + **THE GHOSTING's fix** (the twins ride both matrices, the occluders, the depth buffer), zero garbage as source, **THE ROAD**
  (the delivery's files, the paint at the rule's edge, the gloss with no second render, the lamps + chevrons instanced from the
  course, the credits on the page), **THE CALM CAMERA**, the car's file + credit.
- `tests/sideways-world.test.mjs` (P2C) — **THE SCENERY** (the bridge: every one of its samples names the same bridge, its row's
  length, its towers at 22 % + 78 %, straight up the screen · the towers through the clouds: the same answer on the same road, six
  variants + five tints all coming up, every tip 8 – 24 m under the deck, **the nearest tower EDGE ≥ 2.5 m outside the widest deck's
  barrier** · the view's promise: the same towers + billboards on a road built no further than a run has it · the billboards: never
  by a bridge, never two within 144 m, the inside of the next corner, the road within 22° of up the screen) · **THE BRIDGE's shape**
  (a template for every row; **nothing but THE HEAD reaches in past the barrier's inner face**; the head over the road's span, above
  the arch's springing, the two the same; four legs into the clouds; each cable ONE unbroken line from the deck's near end over both
  saddles to its far end; the hangers evenly spaced) · **THE TOWERS' six variants** (a tip, trims that are neon by night, windowed
  bodies, a shaft, a footprint the scenery's clearance covers) · THE WORLD's FILES (the billboard byte for byte, the faces'
  picture, the logo: lossless, the delivery's crop, the view's own numbers; the build never edits the delivery, never keys or
  resizes the logo; the credits in the repo AND on the page) · THE WORLD + THE TITLE in the view as source (one draw a piece + its
  twin, the head's fade in the picture + the twin + the shadow, the towers in the soft pass, the glow's cut at the horizon, the
  blend, the backing, ONE pink bar, no pills, everything warmed behind the opening, the skyline's layout garbage-free).
- `tests/sideways-neon.test.mjs` (the add-on) — THE PAIRS (eight; MIAMI = P2B's pink + cyan to the bit; no two pairs alike; a pair's
  two tubes clearly two colours; the day's pastels softer) · THE TESTED TABLE (a list a sky stage, four pairs or more in each, every
  pair in play somewhere, the dropped ones stay dropped; a coarse net against the stage's palette colours — the proof is the
  browser's) · THE PROGRESSION (600 seeds × 24 stages: the same answer whenever asked, from its sky's list, never the same twice
  running, every allowed pair opens runs, 400 + different orders) · COSMETIC ONLY (the five rule files know nothing of it; LOG V3;
  replay = live; the bridge's + the towers' neon are ROLES, never colours) · EVERY NEON IS A UNIFORM, as source (who reads the pair,
  the wave, the day's paint, `paintStage` makes no object, `?neon=`).
- `tests/integration/sideways-cross.mjs "<chromium>"` — Node = Chromium = WebKit (both modes, the stages, the course itself with its
  meaner corners + chevrons; **P2C: THE SCENERY** — the bridges' towers, the towers through the clouds, the billboards of 5.5 km on
  three seeds, number for number; the add-on: the NEON PAIR of each of the first 40 stages).
- `tests/integration/sideways-lab.mjs "<chromium>" [<shots folder>] [--only=…]` — the lab in a real browser (sections: load · input ·
  run · out · **steer** (+ THE SETTING by real touches) · sky · **ghost** · **road** · look · **camera** (+ the calm camera) ·
  **world** · **neon** · **title** (P2C) · shots · speed · stutters · alloc · webkit).
  - **`neon` (the add-on):** THE TESTED TABLE measured — every pair on every night stage at 390 (`?neon=` + `?stage=`), the picture
    without the bloom read: each tube's own pixels against the pixels 9 – 23 pt outside its barrier → ΔE (CIE76); every pair the
    table allows must clear the line (32) + the 32 shots; THE PROGRESSION on two seeds through two GEAR UPs (each stage's pair =
    `neonAt` on the page's own course, a new one each time); **THE WAVE read off the picture** mid-sweep (below its front the tubes
    are the NEW pair's exact colours, above it the old one's: thousands of pixels each, none of the other); nothing compiled, nothing
    uploaded; `?neon=6` pins ICE through a GEAR UP; the day's eight pastel bridges + the road's edge line still neutral white.
  - **`world` (P2C):** at 390 / 402 / 430, night + day, a ghost drives to the first bridge and across it. PLACED FROM THE COURSE:
    every new window, the view's towers / billboards / bridge are read against `scenery.js` on the page's own course (place,
    variant, tip · sample, side, face, outside the barrier · first sample, place, row). **THE BRIDGE's READABILITY, every frame:**
    the legs' shapes on screen (each solid block's hull) never cover the car (its middle + four corners) or the road ahead (the
    centre line + both painted edges, 70 m); THE HEAD's shape never covers the car while any of it shows (the shader's own fade),
    never the road within 12 m of the car while it shows; the nearest road under a WHOLE head is reported. Nothing loaded, nothing
    compiled as the world comes up the road; the draw calls; the towers' tint through the GEAR UP's fade; `?gear=flash`; the
    bridge's shots (five moments × three phones + the wide window × day + night).
  - **`title` (P2C):** both looks × 390 / 402 / 430 + 1440 × 900. The logo's box (centred, on screen, under the tab, well above the
    car), ITS OWN SIZE (the picture's pixels drawn ≤ its own 1,266); everything else under the parked car; ONE pink bar (a rounded
    rectangle — its radius against its height), THE STEERING's rectangles; **THE BLACK VANISHES — read off the finished picture**
    (the same frame drawn without the logo, then with it): the quad lies inside the screen and its outer ring is the scene's own
    (never a box), nothing changes outside it; by NIGHT no pixel is darker in all three channels (no fringe, no backing); by DAY
    the margin is darker by a soft backing — measured as a share of the scene's light, never a hard step from one pixel to the
    next; the logo is vivid (its white edge, cyan, violet counted). The bar + a tap anywhere drive; the logo is gone in the run.
  - **`ghost` — THE GHOSTING's proof, read off the FINISHED PICTURE:** the same frame is drawn twice (without the glow added, then with
    it) and read back. A GLOW cell = one the glow made brighter; a SOURCE = a visible glowing thing in the picture without the glow
    (a tube's own colour; the car, a lamp's glass, a sign's face where the view says they stand). EVERY glow cell must lie within the
    blur's reach (14 pt) of a visible source — and the visible tubes must glow (≥ 90 % of their pixels). 390 / 402 / 430 @3: a run
    nobody steers (the owner's own 5 s) read six times + its OUT card twice; the dressed late road; `?glow=p2a` must FAIL the same
    reading (the test sees the ghost); a wall put across the road: no glow through it with the occluders, glow without.
  - **`road`:** the pictures + the models asked for, uploaded and drawn before TAP TO DRIVE; 93 windows of a late-road run — each holds
    exactly the signs its samples' `pt` say and a lamp a side every 48 m; every sign on the OUTSIDE of its corner; nothing loaded or
    compiled as they come up the road; the draw calls; the chevrons' picture.

## WHAT IS NOT BUILT (on purpose — the lab comes first)
A GAMES row / meta / cartridge · the proof node (`docs/match-kit.md` "THE PROOF TREE" — the engine's run + replay are its shape, nothing
is wired) · ghosts on one seed (a match) · the controller (a HOLD channel in the kit — with the matches pass) · OBSTACLES (the
owner: only if the retuned road still feels easy) · **P3 = THE WOW:** the effects (THE BRIDGE's FLASH has its hook —
`view.bridgeFlash`), PERFECT (judged by the engine from the replay), every sound (GEAR UP, the backfires) · the end screen, the
board, a GEAR UP cue on the HUD · the steering setting's home + the title's home in the real game (the lab holds both for now).
