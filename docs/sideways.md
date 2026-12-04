# SIDEWAYS — the game's doc

**NOT A GAME YET.** P1 + P2A (Dec 3 2026) = THE FEEL LAB only: the engine, the sim, one open test page. No GAMES row, no meta, no
cartridge, no proof node, no server code. The owner's decisions: `docs/games/plan.md` "SIDEWAYS (Dec 3)" + "SIDEWAYS — the owner's
decisions after P1 (Dec 3)". Game id `sw` (CSS prefix `sw-`; the code's folder is `js/games/sideways/` — `sw.js` at the root is the
service worker, nothing of this game).

| pass | date | log | what |
| --- | --- | --- | --- |
| P1 — THE FEEL LAB | Dec 3 2026 | `docs/games/passes/sideways-p1.md` | the pure integer engine (the baked direction table, THE COURSE, THE DRIFT, THE REPLAY), THE SIM + the ghost bots, /sideways-lab (the input, the view by day + night, THE FEEL METER, the switches, THE REPLAY LINE), the real car |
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
sideways-lab.html · css/sideways-lab.css · assets/sideways/models/car.glb + CREDITS.md · assets/sideways/sky/*.webp + CREDITS.md
scripts/sideways-sim.mjs · scripts/build-sideways-assets.py · tests/fixtures/sideways-seeds.mjs · tests/sideways-*.test.mjs
tests/integration/sideways-lab.mjs + sideways-cross.mjs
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
  width), **P2A:** `pv` (the car's speed here, FP a tick), `pg` (GEAR UPs behind this sample), `pb` (1 on a bridge) — "THE STAGES". A corner = the heading stepping the same amount every sample (`RAD * DS / radius`) for `angle / step` samples; a straight comes
  before each. **The heading never leaves a band around up-the-screen** (`TUNE.band` ± 50°): the road always climbs, never loops back.
  **Corners mostly alternate** (`TUNE.alternate` 82 %); a side with no room in the band flips. The road is built AHEAD lazily (`ensure` —
  640 samples = 320 m past the car) into a RING of 4,096 samples (2 km; zero garbage for ever): the same samples whoever asks, however
  far ahead (a bot's look-ahead shares the run's road).
- **THE DRIFT** (`engine.js#step`, one tick): the car drives itself at its stage's speed (the sample's `pv`).
  - **HELD** → the HEADING turns `TUNE.turn` a tick to THE STEERING's side ("THE STEERING" — ROAD-AHEAD by default). In ROAD-AHEAD +
    NEXT **THE SIDE IS TAKEN AT THE PRESS** and kept for the whole hold: one hold = one direction (a hold that runs past its corner keeps
    turning the same way — the player sees it and learns). In SPLIT the side is the thumb's half of the screen, as it is now.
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
- **A RUN = (seed, its table — THE STEERING in it — and its INPUT EVENTS).** THE LOG V2 (P2A; `LOG_V` 2): one whole number an event,
  **`tick * 4 + the input from that tick on`** — THE INPUT: `0` let go · `1` held (the side is the steering rule's) · `2` held, the LEFT
  half · `3` held, the RIGHT half (SPLIT only). `tick(R, inp)` reads the input as the run's steering does (`inputOf`: outside SPLIT a side
  is just a hold; in SPLIT a hold with no side is no hold), writes a CHANGE to the log, then runs THE step; `replay(seed, log, T)` runs
  the SAME step → `{ ok, corners, distance, stage, outTick, hash, st }`. Refused: a log that is not a rising list of whole events
  (`order`), an event that changes nothing or an input the run's steering does not have (`input`), one longer than `MAX_LOG` (16,384:
  `long`), an event after the run was over (`after`). The hash starts from the log's version + THE STEERING (a run with no press at all
  differs by mode), folds x · y · heading · moving direction · the input every tick (`Math.imul`), then the corners · the stage · the
  out tick. A run is replayed with ITS tuning table (`tuneOf`). (V1 — P1's bare flip ticks — carried no side; nothing was ever stored
  in it. NEXT mode on P1's road reproduces P1 run for run: 40 recorded P1 bot runs + their logs ended on the same tick · corners · metres.)

## THE STEERING (P2A — `tuning.js` `STEER_*` · `engine.js#pressSide` — `?steer=road|split|next`)
The owner's issue with P1: a correction tap right after a corner turned the car toward the NEXT corner — into the wall. Three modes to
compare on the phone; the winner becomes the game. **The mode is part of the run** (`TUNE.steer` → its table → its replay + its hash).
- **ROAD-AHEAD** (`road`, the default): at the press the turn side = **toward where the road goes a short way ahead** — a look-ahead
  point on the centre line `TUNE.look` (20 m) up the road from the car's sample; its side of the NOSE's own line = the sign of a cross
  product (`(dx · cos h − dy · sin h) >> 14`: the point's sideways distance from that line, FP — whole numbers only). Inside
  `TUNE.dead` (0.75 m: the car is already lined up) → the upcoming corner's side (P1's rule). Taken at the press, kept for the hold.
  So: under-rotated out of a corner (the nose still at the outer wall) → a tap turns BACK onto the road; over-rotated → the other way;
  off to one side of a straight → toward the centre line; lined up before a corner → into it.
- **SPLIT** (`split`): the left half of the screen turns left, the right half right. The log carries the side of every press (2 · 3); a
  thumb that slides to the other half without lifting turns the other way (an event of its own).
- **NEXT** (`next`): P1's — toward the side of the next corner, taken at the press.
- **Why 20 m:** shorter (12 m) and a press just before a corner still sees straight road (it takes the corner's side only through the
  deadband); longer (30 m+) and, on the late road's short straights, the point is already inside the NEXT corner — the owner's issue
  again. Measured: a correction tap in the owner's case turns back to the road on every seed tried (the unit test's 12 roads).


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
| `open` | 70 m | the opening straight after the car |
| `from` | 0 | THE LAB's "start further up the road": **STAGES skipped** (P2A — it was metres; past the table = its last row, the hardest road) |
| `grace` | 358 | THE GRACE (FP — 0.35 m past the painted edge) |
| `steer` | 0 | THE STEERING: 0 ROAD-AHEAD · 1 SPLIT · 2 NEXT |
| `look` · `dead` | 20 m · 768 | ROAD-AHEAD: how far up the centre line the look-ahead point is · its deadband (FP — 0.75 m) |

## THE STAGES (P2A — `tuning.js` `STAGES` · `course.js`; they replace P1's CURVE by distance: the same escalation, now STEPPED)
A stage = a run of corners at ONE speed (about half a minute), ending on a **BRIDGE**. The last row is every stage after it, for ever.
Each row is P1's curve read at its stage's middle (the first a little gentler: the opening).

| stage | corners | speed (m/s) | corner angle (°) | radius (m) | straight (m) | half width (m) | bridge (m) | the car's own circle (m) |
| ---: | ---: | ---: | --- | --- | --- | ---: | ---: | ---: |
| 1 | 8 | 20.0 | 28 – 50 | 21 – 30 | 40 – 56 | 7.5 | 70 | 16.9 |
| 2 | 11 | 23.2 | 38 – 77 | 23 – 31 | 29 – 44 | 7.1 | 81 | 19.6 |
| 3 | 12 | 25.2 | 44 – 86 | 26 – 33 | 23 – 37 | 6.8 | 88 | 21.3 |
| 4 | 13 | 26.6 | 49 – 93 | 27 – 34 | 19 – 32 | 6.7 | 93 | 22.4 |
| 5 | 13 | 27.7 | 53 – 98 | 28 – 35 | 16 – 28 | 6.5 | 97 | 23.4 |
| 6 | 14 | 28.5 | 56 – 101 | 28 – 35 | 14 – 25 | 6.4 | 100 | 24.0 |
| 7 | 14 | 29.2 | 58 – 104 | 29 – 36 | 12 – 22 | 6.2 | 102 | 24.6 |
| 8 | 14 | 29.6 | 59 – 105 | 29 – 36 | 11 – 21 | 6.1 | 103 | 25.0 |
| 9 … | 14 | 30.0 | 60 – 106 | 30 – 37 | 10 – 19 | 6.0 | 105 | 25.3 |

- **A stage lasts ≈ 31 – 33 s** (its corners + its bridge; the table's own sum: 26 – 34 s — a unit test holds 25 – 40), **its bridge
  3.3 – 3.5 s**.
- **THE RETURN:** a stage's LAST corner brings the road back to **exactly straight up the screen** (its angle = how far the heading is
  off; one sample more when it does not divide, so no step is ever tighter than the radius's own) — when the heading is under
  `RETURN_MIN` (12°) off, one more ordinary corner comes first (a stage has its table's corners, or one more).
- **THE BRIDGE:** a straight, heading 0 (the same x all the way across), its stage's `b` metres; part of the course (f(seed) — the same
  for everyone). No pier under it (it hangs). `ps` on a bridge is already the next stage's first corner.
- **GEAR UP:** `GEAR_AT` / 5 = **two fifths across** the bridge the sample's `pg` steps: from there the speed + the half width climb in a
  straight line to the next stage's across the rest of the span — the car comes OFF the bridge at the new speed. The car reports
  `stage` (GEAR UPs behind it), `bridge` (1 on one), `gearTick` (the tick of its latest GEAR UP, −1 before the first) — the view's.
- **THE LINE THE SIM FOUND (P1 — kept):** a corner is clearable only when its radius is over **the car's own circle** — speed / turn
  rate, the tightest circle a held car can drive. Every row's tightest radius ≥ 1.18 × the circle; a unit test holds 1.15. What gets
  harder is the timing: more speed, bigger angles, shorter straights, a narrower road.

## THE SIM (`node scripts/sideways-sim.mjs [--seeds=200] [--steer=road,split,next] [--ace=90] [--from=99] [--cap=600] [--turn= --grip= --assist= --speed= --look= --dead=]`)
It prints every steering mode (each on the SAME roads: a seed's road does not depend on the mode).
- **THE ACE** (`bot.js#best`): every tick it tries the thumb as it is and the thumb changed (let go when held; a press when not —
  in SPLIT a press on the left AND one on the right), then four simple drivers (aim the nose where the road points 8 / 16 / 24 / 32
  ticks of driving on, lean back to the middle), 90 ticks up the road, and keeps the thumb that stays alive + furthest from the edge.
  **It never changes its thumb twice within 6 ticks** (a tenth of a second — no human dabs faster). A corner the ace can't take is an
  impossible corner. In ROAD-AHEAD + NEXT it asks the engine which way a press would turn now (`pressSide`).
- **THE SKILLS** = the same eyes, a human's hands: a bot decides for `lag` ticks from now (it anticipates, as a player does) and its thumb
  lands up to ± `noise` ticks off (seeded, two dice: mostly near, sometimes far), never two changes within `gap` ticks.
  `sharp` 3 / ± 1 · `decent` 5 / ± 3 · `casual` 8 / ± 5 · `rookie` 11 / ± 8 (a tick = 16.7 ms). **P1's hands, unchanged** — so NEXT's
  numbers are P1's and the three modes are compared on equal terms.
- **THE RESULT, PER STEERING MODE** (Dec 3, P2A — the staged road, 200 seeds each; a run stopped at 600 s; lasts p10 · **p50** · p90 in
  seconds, then corners p10 · p50 · p90; every run's log replayed to its live run — 200 / 200 a row):

| who | ROAD-AHEAD (the default) | SPLIT | NEXT (P1's rule) | P1 (the curve by distance, NEXT) |
| --- | --- | --- | --- | --- |
| THE ACE, 90 s from the start · on the hardest road | never out: 200 / 200 · 200 / 200 | never out: 200 / 200 · 200 / 200 | never out: 200 / 200 · 200 / 200 | never out |
| `sharp` (± 17 ms) | 213 · **277** · 406 — 80 · 109 · 168 | 227 · **280** · 402 — 86 · 110 · 164 | 180 · **239** · 309 — 66 · 92 · 121 | 156 · **204** · 257 |
| `decent` (± 50 ms) — THE MID BOT | 101 · **168** · 208 — 32 · 59 · 75 | 111 · **165** · 205 — 36 · 58 · 75 | 48 · **122** · 184 — 14 · 42 · 66 | 34 · **103** · 163 |
| `casual` (± 83 ms) | 33 · **58** · 101 — 8 · 17 · 32 | 23 · **51** · 95 — 6 · 15 · 29 | 15 · **75** · 131 — 4 · 23 · 45 | 11 · **66** · 105 |
| `rookie` (± 133 ms) | 11 · **23** · 44 — 3 · 6 · 12 | 8 · **19** · 45 — 2 · 5 · 12 | 8 · **38** · 86 — 2 · 10 · 28 | 9 · **38** · 75 |

- **How to read it.** NEXT on the staged road stays close to P1 (the mid bot 122 s for 103, the sharp 239 for 204: the bridges are
  3.4 s of free road every half minute, ≈ + 10 %; the rookie the same 38 s) — **the curve held through the stepping**. ROAD-AHEAD +
  SPLIT are EASIER for a decent thumb (the mid bot ≈ 165 s, the sharp ≈ 280): a correction is possible now — the point of the modes.
  For the slow-handed bots they read HARDER (casual 58 / 51 s for 75; rookie 23 / 19 for 38), and that is the bots' hands, not the
  rule: their shortest hold is `gap + lag` (0.30 s casual, 0.38 s rookie), and a rule that can turn both ways lets such a hand
  overshoot its own correction, back and forth (under NEXT it could only wait for THE STRAIGHTEN). A person corrects with a tap far
  shorter than 0.3 s; read those two rows as a floor. If ROAD-AHEAD or SPLIT wins on the phone, the stages can be stepped up to bring
  the mid bot back to ≈ 100 s — a change of numbers the sim re-proves in minutes.
- **GEAR UPs crossed (p50 · p90):** sharp 8 · 12 (ROAD / SPLIT), 7 · 9 (NEXT) · decent 5 · 6, 3 · 5 · casual 1 · 3, 2 · 4 · rookie 0 · 1, 1 · 2.
- **HOW A CORNER IS DRIVEN (P1's measure, 10 seeds × 60 s, NEXT):** the mid bot holds ≈ 0.47 s at a time, 2.3 holds a corner. THE ACE
  feathers — 4 holds of 0.25 – 0.4 s a corner — and never uses more than 40 % of the half width. The thumb is down 36 % of the time at
  the start → 73 % on the hardest road; the slide while held averages 12 – 14°, 22° at its most.

## THE LAB — `/sideways-lab` (`sideways-lab.html` · `js/games/sideways/lab.js`)
OPEN (no gate), UNLISTED (noindex nofollow, linked from nowhere), **ZERO SERVER CALLS** — no Firebase, no `/api`, no socket: every
request is the site's own file, a font, or three.js (0.160, the READABLE build, from its CDN — JAYWALK's, to the letter). It keeps one
thing: this browser's best score (`localStorage sw:lab:best`). In THE PAGES LOAD list (`kit/page-loads.mjs`).
- **THE INPUT (the heart of P1):** hold ANYWHERE. `pointerdown` on the stage (non-passive, prevented) sets held; `pointerup` /
  `pointercancel` clear it; a page that loses the screen lets go; the space bar / enter / up / down hold too, the left + right arrows
  hold WITH their side. `touchstart` / `touchmove` / `contextmenu` / `selectstart` / `dblclick` / `gesturestart` are all prevented on the
  stage, and the CSS says the same (`touch-action: none`, `-webkit-touch-callout: none`, `user-select: none`, on the stage AND the body):
  no long-press callout, selection, magnifier, double-tap zoom or scroll. **The press counts at the NEXT tick. The car is DRAWN turning
  in the next frame:** the picture = the latest tick + the part of the next tick that has already passed, played with the thumb AS IT IS
  NOW — the engine's own `step` on a spare car (a look AHEAD, never a delay; exact, because it is the same step). Only the camera is
  smoothed. A long stall drops its time — never a burst of ticks.
- **EVERY THUMB IS REMEMBERED WITH ITS HALF OF THE SCREEN** (P2A — four slots, made once; the stage's width comes from its observer,
  never a layout read): the newest thumb speaks. SPLIT hears the side; the other modes hear only "held" (`engine.js#inputOf`).
- **SPLIT's GUIDE** (`?steer=split`): a faint centre line + `◀ LEFT` · `RIGHT ▶` at the bottom (30 px arrows — readable at 390), the
  hint says HOLD THE SIDE YOU TURN TO; it fades out at the run's fourth press (opacity only), back for the next run; it takes no touch.
- **THE FIRST TAP starts the run and is NOT a drift** (the starting thumb has to lift first). OUT → the card (the score, the time, the
  metres, the best) + **ONE pink BAR: DRIVE AGAIN** — the shell's end-screen bar (`css/components.css .final-bar`: a rounded RECTANGLE,
  12 px corners, hot pink, dark ink — **NO PILLS**: P1's neon tube was a capsule); a tap ANYWHERE drives again, but not in the first
  450 ms after the crash (a thumb still on the glass). A new road each run, or the same with `?seed=`.
- **THE HUD:** CORNERS, 72 px, at the top (nothing there takes a touch) — white with a hard dark edge all round: it sits in the sky
  band (peach, gold, mint by day; near-black by night) and over the road when it runs up there. Its number is the ONE thing the page
  writes in a run: a box of its own (`contain`, a fixed size).
- **BEHIND THE OPENING** (P2A — FREEFALL's rule): the look is settled first (the sun's answer, 1.5 s at the most), then ITS pictures —
  the four sky stages, the clouds, the ripple map — are decoded off the frame + uploaded, two frames of every pass are drawn (every
  program compiles + links there), and only then the page says TAP TO DRIVE (`state` `load` → `ready`; a tap before it starts
  nothing). A look that turns mid-run uploads its own four first, then turns.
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
- **THE SWITCHES** (links in the panel; whole numbers only — anything else keeps the table's): `?steer=road|split|next` · `?seed=N` ·
  `?look=day|night` · `?stage=1..4` (pins a sky stage) · `?from=N` (start N stages up; ≥ 8 = the hardest road) · `?car=box` ·
  `?paint=<hex>` · `?turn=N` · `?grip=N` · `?assist=N` (0 = off) · `?speed=<percent>` · `?tier=0|1|2` · `?dpr=N` · `?aa=0|1` ·
  `?bot=ace|sharp|decent|casual|rookie` (a ghost drives — the tests' + the speed check's driver) · `?panel=1` · `?live=1`.

## THE VIEW (`view.js`)
- **THE CAMERA** (P1's, unchanged): angled overhead (58° down), FIXED orientation — **it never turns** — 46° of view; it stands back
  far enough for **30 m of road across an upright phone** (never less than 52 m up the screen on a wide one — desktop comes free). Its
  target = ahead of the car up the screen + a lean toward where the road goes (the sample 26 m on, × 0.62, ± 11 m), eased; the car
  rides the lower half (533 – 540 pt down at 844). Proved every frame of a 25 s run at 390 × 844: the car AND the next corner's first
  sample are on screen.
- **THE ROAD:** ONE window of the course's samples (48 m behind … 224 m ahead), rebuilt every 4 m of driving into buffers made once —
  the SURFACE (a painted texture: asphalt, lane dashes, the two pure-white edge lines = the rule's edge), the BARRIERS + the deck's
  flanks + underside, the BARRIER TOPS (paint by day, NEON TUBES by night: pink on the left, cyan on the right), PIERS every 32 m that
  SINK INTO THE CLOUDS (they fade with their depth). **THE ROAD ITSELF ALWAYS STAYS CRISP AND HIGH-CONTRAST** (the owner): it is drawn
  at the phone's own pixels, lit the same in every stage (no sky tint), dark asphalt + white lines against every sky. P1's skyline of
  blocks is GONE (the far skyline is the painting's; the clouds are what the road flies over).
- **THE PLACEHOLDER BRIDGE** (P2A — P2B builds the real Art Deco one to the owner's paintings): where the road's samples say `pb`, two
  plain towers (a leg either side of the deck, 12 m above it) at 22 % + 78 % of the span, a straight main cable between them on each
  side, straight back stays down to the deck at both ends (by night the cables are neon lines) — in the piers' own instanced draw.
  Nothing spans the road (no tunnel: the car is never hidden from the overhead camera).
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
- **DAY:** a real sun + its shadow map (1,024; the car + the barriers), the tops as paint, no glow. **NIGHT:** the neon tubes, the car's
  lamps + their flares, the headlights' pools on the deck, an underglow in the paint's colour, the paint lit from itself, the bloom.
  It reads the phone's GAME LOOK live (`kit/look.js` + its event); `?look=` forces one.
- **THE SKID TRAILS:** a quad a frame from each rear wheel's REAL place (the model's `Wheel_RL` / `Wheel_RR` hubs, turned by the
  heading) while the slide is over ≈ 6°; dark rubber that fades in 7 s, with a short ember of the paint's colour by night.
- **ZERO GARBAGE IN PLAY:** every buffer, vector and matrix is made at the start; the frame + the road's rebuild make no list, record,
  closure, spread or string, and every number that changes in a frame lives in a typed array or a local. The guard = HIGH RISE's
  accounting (`sideways-lab.mjs --only=alloc`): the lab's own code makes ≈ 2 KB of objects a second in play (the guard's line: 4).
  three.js's own: 48 (night) · 30 (day) KB a second — a render call costs ≈ 7; the soft pass is one more than P1 had.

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
- NOT USED YET (the delivery keeps them): the bridge paintings (`look\bridge\` — P2B's target), the title (`title\v2\` — P2B), the
  billboards, the Kenney models, the 4096 × 2048 skies (a 360° wrap: the camera never turns), the road / concrete textures, the sounds (P3).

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
- Draw calls: **the same with either car** — 21 by night, 22 by day in the busiest frame (the car is 7 of them + a glow twin).

## THE NUMBERS (P2A, on the beelink — Chromium with the GPU, 390 × 844, THE CANVAS AT 3× (1170 × 2532), the soft pass 585 × 1266)
| what | number |
| --- | --- |
| PRESS → DRAWN (a real thumb by CDP touches, 6 presses corner to corner) | p50 **1 frame / 16.7 ms** · p95 **1 frame / 17 ms** from the page hearing it (P1's: unchanged) |
| 4× CPU, the hardest road (`?from=8`), a ghost driving 20 s, the canvas at 3× | **60.0 fps** by night AND by day, the real car AND the box; frame p95 16.8 · p99 16.9 ms; **0 of ≈ 1,170 frames over 20 ms** |
| A WHOLE RUN at 4× CPU from the start line (75 s, 2 GEAR UPs, the canvas at 3×) | **0 of ≈ 4,530 frames over 20 ms**, night + day — the stutter meter names nothing |
| THE STUTTERS, before → after (the same whole run on P1's code, the canvas at 2×) | P1: **1 – 3** frames (its start frame + the test browser's own long stall) → P2A: **0**. The owner's iPhone's 34 in 44 s did NOT reproduce on this machine on either code — "THE STUTTERS" in the pass log |
| draw calls (the busiest frame) | night **21** · day **22** — the sky + the water + the clouds in them (P1: 20 · 21); 16.2k / 23k triangles |
| our own work a frame at 4× CPU | p50 1.3 – 1.6 ms · p95 2.3 – 2.5 ms; a frame that rebuilt the road's window: + 0.3 – 0.4 ms |
| garbage in play | the lab's own code ≈ 2 KB of objects a second; three.js 48 (night) · 30 (day) |
| the cross-engine sweep | 240 seeds × the three steering modes × every stage: Node = Chromium = WebKit on tick · corners · GEAR UPs · hash; three recorded logs (one a mode) replay the same in each; THE COURSE (stages, bridges, speeds) sample for sample |
| the unit sweep | 360 seeds (216 by THE ACE; every mode × every stage): replay = live, the ace never out |

**NOT MEASURED:** the owner's iPhone — the lab is what measures it (open the panel BEFORE the run, read it at OUT: fps, the frames
over 20 ms BY NAME, the sharpness tier it settled on). WebKit here draws WebGL in software (≈ 20 fps): it proves the page, the input
path and the engine in JavaScriptCore, never a frame time.

## THE PROOFS
- `tests/sideways-engine.test.mjs` — the table · THE LINT · THE TUNING TABLE + THE STAGES (the radius line, a stage's + a bridge's
  seconds) · the course's shape (40 seeds × 15 km) · **THE STAGES + THE BRIDGES** (30 seeds × 13 km: its corners, THE RETURN to exactly
  straight-up, the bridge's length, GEAR UP two fifths across, ONE speed a stage, the climb on the bridge) · the drift's rules ·
  **THE STEERING** — NEXT (P1's rule) · ROAD-AHEAD (the owner's correction-tap case on 12 roads, the deadband, the straight) · SPLIT (the
  log carries the side; refused inputs) · OUT + THE CEILING · determinism, the log, the refused logs, each mode's replay = live · the bots.
- `tests/sideways-seeds-1 … 4.test.mjs` — the sweep (`tests/fixtures/sideways-seeds.mjs`): 360 seeds, 40 s a run (a bridge + its GEAR
  UP are crossed), every driver × every stage × every steering mode: replay = live, THE ACE never out.
- `tests/sideways-lab.test.mjs` — the page as source: unlisted, zero server calls, not a game yet, the input's rules, THE REPLAY LINE,
  **NO PILLS**, **THE STEERING on the page**, **THE SKY** (the 8 files' real size read from their own headers, the palette, the build
  script's file list, the band, the crossfade, the water mirrors the sky, the clouds below the deck, the soft pass), **THE STUTTERS**
  (the meter, the warm-up's order, the page not written in a run), the look, zero garbage as source, the car's file + credit.
- `tests/integration/sideways-cross.mjs "<chromium>"` — Node = Chromium = WebKit (the three modes, the stages, the course itself).
- `tests/integration/sideways-lab.mjs "<chromium>" [<shots folder>] [--only=…]` — the lab in a real browser (the header lists the
  sections: load · input · run · out · **steer** · **sky** · look · camera · shots · speed · **stutters** · alloc · webkit).

## WHAT IS NOT BUILT (on purpose — the lab comes first)
A GAMES row / meta / cartridge · the proof node (`docs/match-kit.md` "THE PROOF TREE" — the engine's run + replay are its shape, nothing
is wired) · ghosts on one seed (a match) · the controller (a HOLD channel in the kit — with the matches pass) · **P2B:** the real Art
Deco bridge (the owner's paintings), the title (`sideways-title-v2-A.png`) · **P3:** PERFECT (judged by the engine from the replay),
the sounds (GEAR UP, the backfires) · the end screen, the board, a GEAR UP cue on the HUD.
