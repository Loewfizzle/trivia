# SIDEWAYS — PASS 7A: THE GHOST THUMB FIX + JUMPS + THE SCORE's DAY GLOW (Dec 9 2026 · the Beelink · Opus 5.5)

The owner's picks: `docs/games/plan.md` "SIDEWAYS — 7A: GHOST THUMB + JUMPS (Dec 9)". The game's doc: `docs/sideways.md` "PASS 7A".
Every shot + log: `Downloads\NEON\sideways-p7a\` (never the repo). **RE-PUBLISH: NO** — `database.rules.json` did not change (the new cause
'jump' is never validated by the rules). **Rule set v10** (JUMPS) — only v10 ranks; v9 runs are judged by their own table, paid, never ranked;
the board is NOT reset (7B ends with ONE fresh board). SIDEWAYS is LIVE: nothing was written to the live site (the lab's marks were READ —
`scripts/lab-export.mjs`: 226 marks, no open FIX). The add-on inbox: no entry for 7A (read at the start, after each group, before the final tests).

## THE ITEMS
| item | done | how |
| --- | --- | --- |
| **THE GHOST THUMB** (Group 0 — a live bug) | ✓ | `stage.js` THE INPUT: `lostpointercapture` = a lift · THE TRUTH FROM THE GLASS (touchstart / touchend / touchcancel reconcile with `e.touches` — a touch's identifier matched to its pointer, else the newest the glass still counts) · letGo() at `begin()` · `go()` + in EVERY state that is not a driven run (`setState`) · all 4 taken → the glass, then the OLDEST · the lab's `__sw.thumbs()` |
| the split guide | ✓ | HOLD over ◀ LEFT · RIGHT ▶, 20 / 32 px, outlined; the line only in the thumbs' half, fainter — shots 375 / 430, day + night |
| the other games | ✓ | FREEFALL's drag had the same hole (a lost lift = the drag held, no other finger could steer) — fixed in its own stage (a lost capture = a lift · no finger = no drag · all-new fingers = the old drag was a ghost). JAYWALK (a swipe's own story — the crouch's count, visual only) + HIGH RISE (taps) hold no thumb: nothing shared to fix |
| **JUMPS in the engine** (Group 1) | ✓ | `course.js` (`jumpStage` · the jump's straight in `plan` · `pj` · a jump stage's traffic anchored at its straight's end) · `engine.js#jumpStep` (forgiving launch, 60 ticks in the air, no steering, MISSED THE JUMP = `WHY_JUMP` 2) · `streak.js` (+1) · `logic.js#causeOf` · `proof.js` v10 ranks + matches · the bots (`jumpAhead` → THE LINE PLAN) |
| **JUMPS on screen + sound** (Group 2) | ✓ | `view.js` (the ramp, the gap by degenerate quads, the broken edges + rebar, the flight, THE JUMP CAMERA, the night shadow, the ghosts' lift) · `fx.js` (the lip's sparks, the touchdown's burst + ring, the rebar's sparks, the gap's own fall, the `jump` + `land` events) · `sfx.js` + `sounds.js` (the whoosh, the touchdown, the gap's clunk) · `build-sideways-assets.py` (3 files, matched levels) · HOW TO PLAY · the credits (CC BY take B on the served pages) |
| **THE SCORE's DAY GLOW** (Group 3) | ✓ | `css/sideways-lab.css` — stacked soft dark shadows by day (the GL HUD bakes them; re-baked when the look turns) |

## THE DECISIONS MADE IN THE PASS (obvious calls — named)
- **The run-up stays 1.6 s** (`runT` 96) and **THE JUMP CAMERA** carries THE SEE LINE: an upright phone shows only ≈ 31 m ahead (0.9 s at stage 4),
  so a longer run-up changed nothing (measured: 1.28 s with 2.1 s of run-up); the camera eases up the screen + back from 160 m before the lip.
  First tries pushed the car off the bottom (a 20 m push along the road), then off the side on a diagonal road — the final mix (12 m up the screen
  + half a diagonal's lean, 70 % back, both growing with speed) keeps the car 62 – 70 % down + ≥ 18 % from a side.
- **A jump never takes a tight link's straight** (nor a hairpin's, nor one in the clear stretch): v10's corners are v9's, number for number.
- **Jump stages: 50 %** after the first (7B's cop chase takes the others) — the owner said "at most one a stage", 7B decides the split.
- **A jump stage's cars start after its landing** (the anchor moves to the end of the jump's straight) — the cleanest way to "no traffic from the
  run-up to the landing"; the stage is a little lighter (the sim: it about cancels the new way out).
- **The test page takes `?from=`** (nothing counts there) for the review links.
- **The per-game budget** sideways 500 → 550 KB (523 measured — a named raise in `game-budget.json`).

## THE NUMBERS (local, the Beelink)
| suite | result |
| --- | --- |
| unit (`node --test tests/*.test.mjs`) | **3,468 / 3,468** (the final run) · + `tests/sideways-jumps.test.mjs` (7: the table · the placement on 60 roads, 416 jumps · f(seed) · FORGIVING + the flight + no steering in the air + MISSED · replay = live + HOT STREAK · no traffic in the zone · the bots' eyes) |
| the sim (200 seeds, v9 → v10, p50 lasts · corners) | THE ACE never out 200 / 200 + 200 / 200 (hardest road), **851 clean jumps, 0 missed** · great 108 s · 50 → 122 s · 52 (MISSED THE JUMP 42 / 200 runs) · decent 67 · 30 → 70 · 29 (28 / 200) · first 28 · 11 → 28 · 11 (10 / 200) · novice 12 · 5 → 12 · 5 |
| the lab `--only=thumb` | 14 / 14 |
| the lab `--only=jumps` | 25 / 25, three runs in a row — on screen 1.55 s before the lip (stage 4) · 1.57 s (40.5 m/s) · 60 frames in the air · the car 2.9 m up · the camera +9 % · the night shadow · `jump` + `land` · HOT STREAK +1 · nothing compiled mid-run (37 → 37 night · 26 → 26 day) · MISSED THE JUMP = why 2, "MISSED THE JUMP", the replay green |
| the lab `--only=glow` | 2 / 2 — the score vs what is around it, every day sky stage, 375 / 390 / 430: **the worst 7.3 : 1** (FIX B's 4.8 : 1) · night unchanged |
| the lab `--only=load,input,thumb,two,fx,sound,streak,speed` | all green after two fixes (a touchcancel is never cancelable — the guard; the sound section's counts 24 → 27 files): **SPEED 60.0 fps at 4× CPU** on the hardest road (its first stage a jump stage), day + night, real car + box — 0 of 1,172 frames over 20 ms; 50 / 40 draw calls (the lines); zero garbage in play |
| sideways-cross (v10, 120 seeds) | **19 / 19** — Node = Chromium = WebKit (JavaScriptCore): tick · corners · GEAR UPs · PERFECTS · hash · BEST STREAK, the course, the scenery, THE SEE LINE (one sanity floor: 6 bridges in 5.5 km on a `from` 5 seed — v9 made 7). The first try with 240 seeds lost its WebKit page mid-run (the Beelink's software WebKit) |
| e2e-sideways (FAST) | **34 / 34** |
| e2e-sideways-match (A + B + C) | **127 / 127** (11.2 min) |
| e2e-freefall (FAST — its drag changed) | **64 / 64** |
| rules · /api (fresh emulators, after the browser E2Es) | **122 / 122** · **87 / 87** (the FRESH BOARD case moved to v10: v9 paid, never ranked) |

## OPEN FOR BEN
- **By eye:** the jump at real size — the ramp (night chevrons / day stripes), the broken edges + rebar, the flight, THE JUMP CAMERA's pull-back
  (it shows more road — the car a little smaller for ~3 s) and the touchdown (`landing.mp3` vs `?landing=b`) — shots: `Downloads\NEON\sideways-p7a\shots\g2f\`.
  The dials: `view.js#JUMP_LOOK` (the arc, the camera) · `tuning.js#JUMP` (the run-up, the ramp, the gap, the air) · `sounds.js#MIX` (`jump` · `land`).
- **The score's day glow** — soft but strong (it must beat white kerb blocks right beside the number): `css/sideways-lab.css` "THE SCORE's DAY GLOW".
- **7B:** a stage has a jump OR a cop chase — 7A lays jumps on the first jump stage + 50 % of the later ones; 7B picks the chase's stages from the rest.
