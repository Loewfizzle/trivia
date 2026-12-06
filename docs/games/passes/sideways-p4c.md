# SIDEWAYS — P4C: TRAFFIC + THE MEANER CURVE (Dec 5 2026 — on the Beelink)

**RE-PUBLISH: NO** — `database.rules.json` is unchanged (a node's `rs` is any short name; `e.w` takes `car`). **SIDEWAYS STAYS HIDDEN**;
**THE SWITCH is OFF** — nothing counts (WOULD COUNT lines only). GO-LIVE = pass 5.

The owner's notes: `docs/games/plan.md` "SIDEWAYS — before GO-LIVE (Dec 5)". The game's page: `docs/sideways.md` ("TRAFFIC" · "THE MEANER
CURVE" · "THE SOUND" — the new rows · "THE EVENTS" — `near` · `hit`).

## THE GROUPS
| group | what |
| --- | --- |
| Step 0 | the owner's notes in plan.md; `lab-export.mjs` (226 marks, no open FIX); the inbox: no entry for SIDEWAYS (read at the start, after the groups' commit, before the final tests) |
| 0 — TRAFFIC IN THE ENGINE | `traffic.js` (PURE — the lint reads it): the pattern = f(seed, stage), THE PACE CLOCK, ENTRY / EXIT / THE PRUNE, THE GAP RULE, THE HIT (`why` 1 → cause `car`), THE NEAR MISS (`nm*` — out of the hash) · rule set **v6** (`RULE_SETS.v5` = P4B's `STAGES_V5`, no traffic; v4 = v5 + the straighten) · the judge + `sidewaysMatch` replay it (the same engine) · the match allow-list v6 · THE COPYCAT + THE SORE LOSER untouched |
| 1 — THE MEANER CURVE | `STAGES` v6 (16 columns: P4B's 12 + traffic's `tg` · `tp` · `tf` · `tt`) — tuned with the sim (below) |
| 2 — TRAFFIC ON SCREEN | `cars.js` (instanced kinds, the lamps, the fade, the jolt) · `view.js` (`VIEW_BUILD`, prime, info) · `stage.js` (the drawn record's `ft` · `hid` · `otick` · `nm*` · `hx hy`) · `fx.js` (`near` sparks, `carBurst`, the events `near` + `hit`) |
| 3 — THE SOUNDS | the build (`build-sideways-assets.py`): `car-crash.mp3` (the delivery's pick, CC0) · `near-whoosh.mp3` (FREEFALL's whoosh +3 semitones) · `horn.mp3` + `horn-truck.mp3` (JAYWALK's, cut short) — loudness-matched, decoded before the first drive, on THE EVENTS · the credits on the lab's panel + `js/ui/credits.js` |
| 4 — TESTS + DOCS | below |

## THE ADD-ON (by chat, mid-pass — the owner: "the truck with the trailer + the cop cars look the best in JAYWALK")
Built as asked: the traffic = JAYWALK's Kenney car kit — THE SEMI (cab + trailer, its whole 15.2 m in THE GAP RULE, the truck horn) + THE COP
CAR the most common, the fill SUV · sports · delivery; the old four + the code-built box truck gone. THE COP CAR at night: a red / blue light
bar on its roof (two additive quads in the cars' own lamp mesh — the same instanced draw as the headlights, not THE FIRE's sprite pool:
one draw call for every lamp of the traffic), red then blue, 2 flashes a second, steady under reduced motion; by day the model's own bar,
unlit; no siren. The refine: the bar's glow first read too small at 390 (1 m) → 2.1 m, brighter, over the model's own bar
(`Downloads\NEON\sideways-p4c\traffic\traffic-cop-390-night.png`). The tuning + the proofs below were run AFTER the add-on (the semi's
length changes the pattern).

## THE CALLS MADE (obvious / established pattern — named; the owner may overrule)
- **ONE SPEED A STAGE** for every car (50 % of the stage's): the pattern is rigid, so THE GAP RULE is proven on it once — cars of different
  speeds in different lanes would come side by side somewhere (a wall). The prompt's "a fixed fraction of the stage's pace" read as ONE fraction.
- **THE PACE CLOCK + THE PRUNE**: traffic must be f(seed, tick) (the same cars on every phone of a match), so a stage's pattern is anchored
  on the tick a car at the road's own speed reaches it; real players lag that pace (THE SIM: ≤ 4 s in 4 minutes, never ahead), so a car a
  player 5 s behind would not pass before the stage's end comes off when the end is known — always far ahead of every player then.
- **THE VIEW BUILDS 600 m AHEAD** (`VIEW_BUILD` 1,200 samples; the engine's own 320 m unchanged): a car the view draws is never taken off the
  pattern on screen. The rules never depend on it (the test proves the same cars near any car on both courses).
- **A PAIR LEAVES ONLY THE MIDDLE LANE** (the outer two filled), never two pairs running: the sim found the wall — a pair leaving an INNER
  lane through a corner tighter than the car's own circle. **Stages 2 – 3 use the outer lanes only** (you keep the middle, you overtake);
  the middle lane from stage 4, the pairs from stage 4.
- **THE CARS ARE SMALLER THAN YOURS** (2.1 – 2.35 m wide; the semi 2.6 × 15.2) and **your box is 25 cm inside your model at either
  side** (it was the model's own width in the rules: the old rule never touched anything): a lane is 4 – 4.8 m, a pass a lane over leaves
  ≈ 2 m — readable, fair.
- **THE NEAR MISS = ≤ 1.4 m of air** at the tick your centre passes the car's (a pass a lane over, both centred, is ≈ 2 m — a NEAR miss is a
  pass toward it or mid-slide); the horn never within 2.6 s of the last.
- **HIT A CAR's crash = the impact burst where the two met, the car jolts, then THE CRASH as ever** (thrown clear on the side away from the
  car, over the barrier, the drop, the splash) — the car crunch first, the barrier's clang + glass softer after it.
- **NIGHT = the paint self-lit** (0.42 of its own colour) + flares + a beam + tail lamps: the first look (lit by the scene alone) vanished into
  the neon deck — refine pass 1 (`Downloads\NEON\sideways-p4c\traffic\`).
- **THE BOTS GOT A PLANNER** (THE LINE PLAN — near a car only; v5 driving untouched): the old look-ahead (one simple driver held 1.5 s) could
  not weave; with it the ace hit cars on 9 of 12 seeds. THE ACE looks at 24 chains a line (the human ranks 10).
- **THE TARGETS — NOT ALL MET BY THE BOTS** (the table below): the first-timer ✓ (33 s), the decent player 68 s (target ≈ 90), a great run
  119 s (target 3 + min). Traffic costs the bots far more than the curve does (without traffic the same road gives great 376 · decent 104 ·
  first 34 — 50 seeds), and their weaving is a planner's, not a thumb's: the owner's first runs are the calibration (OPEN FOR BEN 2).
- **The per-game budget** 27 → 28 modules · 375 → 410 KB (traffic.js + cars.js + JAYWALK's models.js, shared — its reader + the truck).

## THE SIM (200 seeds, a run stopped at 600 s; lasts p10 · **p50** · p90 seconds — HIT A CAR = runs that ended on a car)
| who | BEFORE (v5 — P4B's road, no traffic) | AFTER (v6 — the meaner curve + traffic) | the target |
| --- | --- | --- | --- |
| THE ACE, 90 s from the start · on the hardest road | 200 / 200 · 200 / 200 never out | ACE_LINE | never out |
| A GREAT RUN (`great`) | 113 · **203** · 389 | 61 · **119** · 240 (HIT A CAR 28 / 200) | 3 + min |
| a DECENT player (`decent`) | 65 · **97** · 164 | 38 · **68** · 118 (24 / 200) | ≈ 90 s |
| a FIRST-TIMER (`first`) | 23 · **43** · 66 | 19 · **33** · 60 (18 / 200) | ≈ 30 – 45 s |
| never played a phone game (`novice`) | 7 · **14** · 26 | 7 · **13** · 26 (4 / 200) | (a floor) |

NUMBERS_BLOCK

## OPEN FOR BEN
1. **Nothing to re-publish** — the rules file did not change. SIDEWAYS is still hidden; the counting switch is OFF.
2. **THE CURVE ON A REAL THUMB:** the bots put a first run at ≈ 33 s, a decent player at ≈ 68 s, a great run at ≈ 2 min — under your 90 s /
   3 min targets, and the bots weave worse than a thumb (they plan lines, they don't see). Your runs decide: too hard → the lever is the
   traffic's gap (`tuning.js` `STAGES` column `tg`, bigger = fewer cars) or stage 2 – 3 with fewer cars; too easy → smaller `tg`, more pairs (`tp`).
3. **Cars far up the road pass BEHIND the score** for a moment before they matter (they are 40 + m ahead, ~3 s away); on the phone the score
   sits over the top of the road. Kept (the HUD is the rule's); say if you want cars faded under the score's block.
4. The links to review are in the summary.
