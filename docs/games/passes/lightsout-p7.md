# LIGHTS OUT — P7: FEEL (Dec 3 2026 — the stick, the move, the camera, the difficulty, basic juice; no look work)

The owner played P6 on his iPhone: "It's alright. I'm not impressed. I beat it the first time I tried, I made it to overtime. Controls
are a little clunky. Doesn't look premium." — "not very responsive … the stick is too big, you have to make big motions." His call: STOP
the look work, a FEEL pass first. This pass: the trooper goes exactly where the thumb says, the moment it moves; the characters are big
enough to feel; the game is retuned to real players. The game's doc: `docs/lightsout.md` "THE FEEL RULE" · "THE ENGINE" (the input byte) ·
"THE GAME's VIEW" (the camera, the juice) · "THE DIFFICULTY TARGETS" · "THE SIM".

**RE-PUBLISH: NO** — `database.rules.json` is untouched. The full-analog input is still ONE BYTE a tick: the chunk (`^[0-9a-f]{4}[0-3]?$`),
the paths, the download are P1's.

## THE PROMPT ARRIVED CUT OFF
The prompt ended in the middle of GROUP 2 ("… The run clip's speed matches the move speed"). Its title names five things — the stick,
movement, the camera, the difficulty, basic juice — and Step 0 carries the owner's rule for each of the three groups whose text never
arrived (THE CAMERA RULE, the difficulty "retune to real players"); "basic juice" had no text at all. Per NEVER STOP TO ASK, the three
were built from those lines + the project's own patterns, each behind a lab switch, each named below as a call. **If the missing text
asked for something else, it is not built** — send it and the next pass takes it. The inbox was read at the start, after each group and
before the final tests: no entry for this pass.

## OPEN FOR BEN
1. **THE DIFFICULTY's calibration is ONE run by ONE player (yours).** I moved every bot profile up a rung — a real first-timer = the
   DECENT bot, a real decent player = the SHARP bot — and tuned to your Dec 3 targets on that reading (below). If your next run says it
   is still too easy, or now too hard, say which wave it broke at: the levers are three numbers and the sim answers in a minute.
2. **THE CAMERA's size:** the trooper stands 72 pt tall (P6: ~42). `?tall=84` / `?tall=96` are a tap away (links below) — tell me the
   number that feels right and it becomes the default.
3. **THE STICK's throw:** 30 pt (`s`). `?stick=m` (45) / `?stick=l` (60) if it feels twitchy.
Nothing else is yours to decide; the calls below are yours to overrule.

## WHAT WAS BUILT
- **Step 0:** your verdict + your call → `docs/games/plan.md` "LIGHTS OUT" (the new pass plan P7 FEEL … P12, THE FEEL RULE grows, THE
  CAMERA RULE, the difficulty) + the card lab export (0 open FIX marks).
- **GROUP 1 — THE STICK** (`tuning.js#STICK`, `lab.js`; `?stick=s|m|l|p6`, default s): FLOATING (it appears where the thumb lands,
  anywhere in the lower two thirds) · A SHORT THROW (full speed at 30 pt; m 45, l 60) · IT FOLLOWS THE THUMB (dragged past its edge the
  base slides along: a reversal is a 60 pt flick, never a swipe back across the screen — P6's base stayed where the thumb landed, which
  is what "big motions" was) · a 3 pt dead zone, the speed growing with the drag · a thin ring + a dot. `p6` = P6's stick as it was.
- **GROUP 2 — MOVEMENT** (`engine.js`, `feel.js`, `lockstep.js`, `hold.js`, `view3d.js`, `horde.js`):
  - **FULL-ANALOG:** the move = one of 64 directions × 3 speeds, in the SAME one byte a tick (0 … 191 a move · 192 stop · 193 … 220 a
    half — a lock-on / a gun / a card — while the last move goes on or stops · 221 keep · 255 away). The aliens, the bots and the tests
    keep the 16 (every 4th of the 64 is one of them: the old stick at full speed walks exactly as it did). `?dirs=16` = the old way.
  - **THE THUMB'S INTEGRAL** (the part that makes it feel exact): a tick's byte is not "where the thumb points when the tick is sampled"
    but **what the thumb WALKED up to that tick's boundary**, the rest carried to the next tick. The drawn trooper = the thumb's whole
    walk up to this frame. It starts in the frame the thumb moves, at full speed; **it stops dead in the frame the thumb lifts and never
    slides back** (P6's trooper ran a part step ahead on a guess and eased BACK after every stop and every turn — that was the
    "clunky"); the walk averages out to the thumb's exact angle, finer than the 64. `?accel=eased` = P6's way.
  - **FACING:** the body + the legs face the thumb at once; only the upper body + the gun swing to the auto-aim (a twist above the belt
    in the skin's vertex shader); the aim behind the run = it runs backwards. The run clip starts + stops with the thumb at the speed it
    moves. `?face=aim` = P6's way.
- **THE CAMERA** (`view3d.js#CAM` · `fitCam` · `followCam`; `?cam=roof` = P6's, `?tall=N`): it follows the own trooper, close — the
  trooper 72 pt tall on an upright phone; it pans sideways with you (the picture is ~6.4 m of the roof's 10 m wide and nearly its whole
  length deep), glides (7 a second), and stops at its limits (the skyline band keeps its place beyond the far railing, the streets below
  stay a band, a side railing just inside the picture).
- **THE DIFFICULTY** (`tuning.js`; `scripts/lightsout-sim.mjs`): retuned to real players — the table below.
- **BASIC JUICE** (`view3d.js#JUICE`; `?juice=0`): the hit's shake (a hit on you, a brute's blast, the overlord's slam + landing — never
  with reduced motion) · the hurt edge (the screen's edge flashes red on a hit, stays pulsing under a third of your health) · the muzzle
  flash · hit sparks · a kill's ring.

## THE CALLS THIS PASS MADE (each follows the prompt, the plan or a pattern the project already uses — yours to overrule)
1. **THE INPUT STAYS ONE BYTE.** The prompt allowed a new format + a rules change; one byte holds 64 × 3 moves + the halves if a half's
   tick carries "keep going / stop" instead of a move of its own (a lock-on is two ticks: for 100 ms the last move goes on). No rules
   change, nothing to re-publish, the download a room pays is P1's.
2. **64 directions × 3 speeds — and the thumb's integral on top.** The 64 alone are up to 2.8° off; the carry mixes two neighbours so
   the walk is the thumb's own angle (measured: a thumb at 31° walks at 30.95°; the old 16 walk at 22.5°). Three speeds are enough for
   the same reason (half a throw walks half as far).
3. **The bots keep the 16 directions** (their byte is one of the 16 at full speed): the sim's players did not get a better stick, real
   ones did — one more reason the retune leans hard.
4. **A half's byte keeps the move of the tick before** (`S.tmv` — in the state, hashed): the lockstep's guess for a late seat became
   "keep" too.
5. **THE HOLD's "turn" = 4 of the 64** (one step of the old stick): an analog thumb wanders a step or two every tick; that is a hand.
6. **Running backwards** when the aim is more than ~112° off the run (back to forwards under ~83°): "the body faces the thumb" with the
   gun behind it would be an owl. Standing, the whole body turns to the target as before.
7. **THE CAMERA = 72 pt, following, with limits** (the prompt's text for it never arrived — built from THE CAMERA RULE). The skyline band
   rides the far railing's line at a fixed height. A phone's picture is narrower than the gun's reach: an alien at the far side can be
   shot before it is seen.
8. **THE DIFFICULTY = every profile up a rung** (built from Step 0's line). What changed is pressure, not length: faster aliens (the late
   swarmers outrun a trooper), harder hits, + 24 % health a wave, swarmers from wave 1, the first brute at wave 4, closer arrivals early,
   + 8 health a cleared wave (was 12), the overlord 5,000 / faster / bigger packs. The brute's blast stays 30 (× 3.3 = 99 for four: never
   a one-shot from full health). The deck was NOT re-balanced: the damage cards weigh more on tougher aliens (the widest 1.57 with /
   without; P5: 1.49) — named for the next balance look.
9. **BASIC JUICE = five small things, all in the picture** (no text for it arrived): nothing over the canvas changes in a wave's frame;
   red = danger only; the shake never with reduced motion. Sound is P9's.
10. **Balance-dependent tests were made balance-proof** (a room that must outlive its test runs with GOD on; the seed sweep's "the
    overlord beaten in N runs" line 10 → 5; the zero-garbage run goes through its events with GOD on + a second run that is hurt).

## THE NUMBERS
### THE DIFFICULTY (the sim, 2,000 runs a profile a player count — `docs/lightsout.md` "THE SIM")
| who | P5 | **P7** |
| --- | --- | --- |
| the DECENT bot solo (**P7: a real first-timer**) — the wave it goes down at, p10 / p50 / p90 | 6 / 9 / 12 | **5 / 7 / 10** |
| … beats THE OVERLORD | 33.7 % | 6.6 % |
| the SHARP bot solo (**P7: a real decent player**) beats THE OVERLORD | 85 % | **31.9 %** |
| … two · three · four of them | 94 · 97 · 93.8 % | **52.5 · 62.4 · 61.1 %** |
| a win at (p50) | 10:02 – 10:31 | 10:23 – 10:56 |
| great teams stop at (p50 / the very best) | 12 / 14 – 15 | 11 / 13 – 14 |
| at THE CEILING | 0 | 0 |
| the FIRST-TIMER bot solo (P7: never held a stick) goes down at | 5 / 6 / 8 | 3 / 5 / 6 |

### THE FEEL (Chromium on the Beelink, 390 × 844 @3, a real thumb by CDP touches — `lightsout-lab.mjs --only=p7`)
| what | measured |
| --- | --- |
| the stick: a 15 pt drag · a 30 pt drag | 44 % · 100 % of full speed |
| dragged 130 pt, then a 60 pt flick back | full speed the other way (P6: still running forwards) |
| thumb → the drawn trooper moves | p50 17 ms · p95 18 ms (a frame = 16.7 ms) |
| its first 5 frames | 10.0 pt (a full-speed walk = 10 pt): no ramp |
| the thumb lifts → the drawn trooper | moves 0.00 pt in the next 23 frames; the world arrives 0.28 pt from it |
| a thumb at 31° walks at | 30.95° (`?dirs=16`: 22.51°) |
| the trooper on a 390 × 844 phone | 72 pt tall (`?cam=roof`: 37 – 42) · 402: 75 · 430: 80 · 1440 × 900: 77 · sideways: 48 |
| the unit proof (a thumb at 30 / 60 / 120 fps, jittering frames, delay 1 / 2 / 4) | never a step back, stopped dead, the world within a third of a step; the direction within 1.2° over 9 angles |

### THE SPEED (the same bench as P6 — 390 × 844 @3, 4× CPU throttle, 64 aliens + 4 troopers with every gadget; the camera now follows)
60.0 fps in every case (night + day × waves 4 / 7 / 8 / 10, tiers 2 / 1 / 0), 0 late frames; a frame's work p50 1.8 – 2.3 / p95 2.6 – 4.1 ms;
the busiest frame 31 draw calls (+ 1 while the hurt edge shows; the line: 40); the lightsout code makes 0.48 KB of objects a second (the
line: 2); the deepest rollback 1.77 ms (with every gadget on all four: 3.84).

## THE TESTS THIS PASS RAN (the Beelink, its own emulators + server, nothing else busy)
| suite | result |
| --- | --- |
| `node --test tests/*.test.mjs` | 3,269 / 3,269 |
| the rules (`rules.test.mjs`) · `/api` (`server.test.mjs`) | 121 / 121 · 85 / 85 (the server's replay of a LIGHTS OUT log on the new byte) |
| `lightsout-cross.mjs` — Node = Chromium = WebKit | 7 / 7 (300 seeds — one in four steering with an analog thumb: the 64 directions, the 3 speeds, KEEP — + three recorded logs + 60 rollback seeds) |
| `lightsout-lab.mjs`, the whole suite | 356 checks: the final clean run 355 / 356 — the one red was a race in a P4 check (a tap on an alien that the gun kills inside the check's 50 ms look), made to retry: `--only=phone` 11 / 11 three runs in a row. `--only=p7`: 71 / 71 |
| the smoke test (`e2e-smoke.mjs`) | 31 / 31 |
**Found on the way, all in tests:** three unit tests + one E2E whose BOTS no longer lived as long on the retuned numbers (a room that must
outlive its test now runs with GOD on) · the lab's thumb meter armed while the world was still walking to where the trooper had already
stopped · P6's whole-roof checks (the sizes, a refresh's scout) now run on `?cam=roof` — the camera that follows has its own · my own
P7 checks twice walked into the crates and once read a pose mid-swing (docs/testing.md has the two rules).

## WHAT IS NOT PROVEN
- **The owner's iPhone** is the proof of feel: every number above is Chromium on the Beelink with scripted touches.
- **The difficulty for real players:** one run by one player set the reading; the sim's bots still steer with the 16 directions.
- The deck's balance on the new numbers (above). Co-op feel in a real room of phones (the pass tested local runs + the emulators).

## PLAY IT (after the deploy — your iPhone; add `&fps=1` for the meter's line)
- **The new feel, alone, this phone only:** https://neonspeakeasy.com/lightsout-lab?local=1&run=1
- **The real thing (the server replays it):** https://neonspeakeasy.com/lightsout-lab → PLAY SOLO
- **With a bot beside you:** https://neonspeakeasy.com/lightsout-lab?local=1&run=1&bots=1
- **THE STICK:** bigger throws https://neonspeakeasy.com/lightsout-lab?local=1&run=1&stick=m · https://neonspeakeasy.com/lightsout-lab?local=1&run=1&stick=l · P6's stick https://neonspeakeasy.com/lightsout-lab?local=1&run=1&stick=p6
- **THE CAMERA:** closer https://neonspeakeasy.com/lightsout-lab?local=1&run=1&tall=84 · closer still https://neonspeakeasy.com/lightsout-lab?local=1&run=1&tall=96 · P6's whole roof https://neonspeakeasy.com/lightsout-lab?local=1&run=1&cam=roof
- **P6's WHOLE FEEL, to feel the difference:** https://neonspeakeasy.com/lightsout-lab?local=1&run=1&stick=p6&dirs=16&accel=eased&face=aim&cam=roof&juice=0
- one switch at a time: `&dirs=16` · `&accel=eased` · `&face=aim` · `&juice=0`
- **The late game at once (GOD off — it bites):** wave 7 https://neonspeakeasy.com/lightsout-lab?wave=7&run=1 · THE OVERLORD https://neonspeakeasy.com/lightsout-lab?wave=10&run=1
- the pictures: `Downloads\NEON\lightsout\p7\`.
