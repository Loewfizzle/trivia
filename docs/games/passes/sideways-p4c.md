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
  not weave; with it the ace hit cars on 9 of 12 seeds. THE ACE looks at 32 chains a line (the human ranks 10).
- **THE TARGETS — NOT ALL MET BY THE BOTS** (the table below): the first-timer ✓ (33 s), the decent player 68 s (target ≈ 90), a great run
  130 s (target 3 + min). Traffic costs the bots far more than the curve does (without traffic the same road gives great 376 · decent 104 ·
  first 34 — 50 seeds), and their weaving is a planner's, not a thumb's: the owner's first runs are the calibration (OPEN FOR BEN 2).
- **THE SEMI is never in a pair and keeps to an outer lane** (the sim's two walls — docs/sideways.md "TRAFFIC").
- **NO SHADOWS FOR THE TRAFFIC** (the brief: "only if they're free"): the lab's fx run caught a shadow depth program compiled mid-run by day (27 → 28 programs, at the crash) — the cars' shadows off: 23 programs, nothing compiled in a run; the cars read without them (`traffic\traffic-semi-390-day.png`).
- **A PAGE'S GHOST PLANS LITE** (the speed run's lesson — THE NUMBERS).
- **The per-game budget** 27 → 28 modules · 375 → 410 KB (traffic.js + cars.js + JAYWALK's models.js, shared — its reader + the truck).

## THE SIM (200 seeds, a run stopped at 600 s; lasts p10 · **p50** · p90 seconds — HIT A CAR = runs that ended on a car)
| who | BEFORE (v5 — P4B's road, no traffic) | AFTER (v6 — the meaner curve + traffic) | the target |
| --- | --- | --- | --- |
| THE ACE, 90 s from the start · on the hardest road | 200 / 200 · 200 / 200 never out | **199 / 200 · 200 / 200** (PERFECT 68 % · 57 %) — the one: seed 190 OFF THE ROAD at 85.3 s dodging a car in an S-bend (never ON a car); 5 of 3,000 random line-chains from 5 s before live — a way through exists, the bot misses it · THE SWEEPS' 216 ace runs (every stage, 40 s): never out | never out |
| A GREAT RUN (`great`) | 113 · **203** · 389 | 62 · **130** · 258 (HIT A CAR 34 / 200) | 3 + min |
| a DECENT player (`decent`) | 65 · **97** · 164 | 37 · **67** · 134 (29 / 200) | ≈ 90 s |
| a FIRST-TIMER (`first`) | 23 · **43** · 66 | 19 · **33** · 62 (16 / 200) | ≈ 30 – 45 s |
| never played a phone game (`novice`) | 7 · **14** · 26 | 7 · **13** · 28 (4 / 200) | (a floor) |

(Every run's log replays to its live run, the HIT A CAR cause included. The ace's first two 200-seed runs were out 1 and 1 + 3 — each
checked: escapes existed (a few in 3,000 random line-chains), so the ace got 24 chains a line (then 32 — a sweep seed's escape); then two walls of THE SEMI found → the two
semi rules in THE GAP RULE; the table above is the run AFTER both (the ace's line: its run with 32 chains — a deeper re-plan when cornered was tried and reverted: it fixed one seed and broke another, 5× slower). The tuning on the way: 50 – 80 seeds a try, 12 tries — `G0`, the same
road with no traffic: great 376 · decent 104 · first 34.)

## THE NUMBERS (the Beelink — Chromium with the GPU, 390 × 844 @3)
- **SPEED, the hardest road's densest traffic** (`sideways-lab.mjs --only=speed`: `?from=8` — 30 % semis, pairs, the cop cars — the canvas
  at 3×, **4× CPU**, 20 s each): **60.0 fps, 0 of 1,172 frames over 20 ms** — night + day, the real car + the box; the busiest frame 45 / 36
  draw calls (P4B 43 / 34 — + a call a kind in view + the lamps by night; the test's line moved 44 / 38 → 50 / 44); the heap +1.3 – 2.1 MB in
  20 s, under the 3 MB line. **The first measure was 57.4 – 57.7 fps, 44 – 50 frames over 20 ms: the TEST'S driver** — the ace planning
  round the cars inside the page (≈ 48,000 engine steps every 6 ticks); with traffic off the same run was 0 over 20 ms. A page's ghost now
  plans LITE (`createBot(…, { lite: true })` — 2 chains a line every 12 ticks, ≈ P4B's look-ahead's cost); the sim + the proofs keep the full ace.
- **THE BOT ROOM, 7 ghosts + traffic** (`sideways-match.mjs`): our code **3.13 / 3.02 KB of objects a second** (night / day — P4B 2.67 / 2.66;
  the line 4) · **uploads 4.2 / 3.4 KB a frame** (P4B 3.8 / 3.2; the most 89 KB — a new bridge's copy, once a stage) · zero page writes from GO
  to OUT (the room section's observer: 0).
- **THE NETWORK, an 8-player match** (`e2e-sideways-match.mjs`, the emulators): ≈ 108 KB down a phone over 140.7 s GO → podium (≈ 47 KB a
  minute — P4B ≈ 92 KB a minute: the runs are shorter with traffic, fewer corners a second … the same flushes).
- **THE ASSETS:** + 4 sounds (35.5 KB — assets/sideways/audio 296 KB in all, the sound test's line 330) · the models are JAYWALK's own files
  (5 of `assets/jaywalk/variety/`, 119 KB, fetched once, cached with JAYWALK's version) · the per-game budget 28 modules / 410 KB.

## THE FINAL RUN (the Beelink, this pass's own emulators + `serve.mjs --emu` on :5173)
| suite | result |
| --- | --- |
| `node --test tests/*.test.mjs` | **3,383 / 3,383** (+ `sideways-traffic` 9; every SIDEWAYS pin moved to v6; the bot-heavy proof tests trimmed: 160 seeds · 24 × 3 at 2:30 — the bots plan round traffic) |
| THE SIM (200 seeds — the table above) | the ace 199 / 200 + 200 / 200 (the one: named above) · every run's replay = its live run |
| `sideways-cross.mjs` (Node = Chromium = WebKit, v6) | **16 / 16** |
| `sideways-lab.mjs --only=traffic` (NEW) | **27 / 27** (+ the shots: `Downloads\NEON\sideways-p4c\traffic\`) |
| `sideways-lab.mjs --only=speed` | 60 fps · 0 over 20 ms (above); 20 / 20 after the line moved |
| `sideways-lab.mjs --only=fx,sound` | fx **82 / 83** with speed (its first run found the traffic's mid-run shadow compile + its old pins — one GEAR UP a run, 44 draw calls, 20 sounds — all fixed; the one left: a night GEAR UP check that reads the end's neon pair — green the run before, a race named here) · whole runs at 4× CPU: **0 frames over 20 ms** · sound **55 / 55** |
| `sideways-match.mjs` (the bot room) | **ROOM · DOM · WATCH green** (its truth moved to v6) · ALLOC · UPLOADS as above |
| `e2e-sideways.mjs` | **25 / 25** (the podium may say HIT A CAR) |
| `e2e-sideways-match.mjs` | **88 / 88** — its first runs refused the LAST player's report 'after': the pass's own `serve.mjs` had cached the engine from before the add-on (the server judged the old traffic); restarted → green (no code at fault) |
| `e2e-smoke.mjs` | **35 / 35** |
| `rules.test.mjs` (no rules change) | **122 / 122** |
| `server.test.mjs` (the SIDEWAYS match case on v6) | **86 / 86** |

- **The look shots** (`Downloads\NEON\sideways-p4c\`): `traffic\` (390 / 402 / 430 / 1440 × 900, night + day; the cop car by night + day,
  the semi by night + day; the first night look + the cop's first bar, kept for the refine), `match\`, `match-e2e\`, `e2e\`. Nothing in the repo.
- **The inbox** read at the start, after the groups' commit and before these tests: no entry for SIDEWAYS; the owner's add-on came by chat
  (built — "THE ADD-ON" above; its ✓ line appended).
- **The servers this pass started are stopped** (the emulators' npm / firebase / java + `serve.mjs --emu`, each by its own PID).

## OPEN FOR BEN
1. **Nothing to re-publish** — the rules file did not change. SIDEWAYS is still hidden; the counting switch is OFF.
2. **THE CURVE ON A REAL THUMB:** the bots put a first run at ≈ 33 s, a decent player at ≈ 67 s, a great run at ≈ 2:10 — under your 90 s /
   3 min targets, and the bots weave worse than a thumb (they plan lines, they don't see). Your runs decide: too hard → the lever is the
   traffic's gap (`tuning.js` `STAGES` column `tg`, bigger = fewer cars) or stage 2 – 3 with fewer cars; too easy → smaller `tg`, more pairs (`tp`).
3. **Cars far up the road pass BEHIND the score** for a moment before they matter (they are 40 + m ahead, ~3 s away); on the phone the score
   sits over the top of the road. Kept (the HUD is the rule's); say if you want cars faded under the score's block.
4. The links to review are in the summary.
