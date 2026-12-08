# SIDEWAYS — PASS 6: HARDER + FAIR (Dec 8 2026 — on the Beelink)

**RE-PUBLISH: NO** — `database.rules.json` is unchanged (a node's `rs` is any short name: `v7` needs nothing new).
The players' feedback: `docs/games/plan.md` "SIDEWAYS — players' feedback (Dec 7)". The game's page: `docs/sideways.md` "PASS 6".

## THE GROUPS
| commit | group | what |
| --- | --- | --- |
| `2f74c87a` | Step 0 | the players' notes in plan.md; `lab-export.mjs` (226 marks, no open FIX) |
| `caf75493` | 0 – 3 | FAIR TRAFFIC (THE CLEAR STRETCH · THE REACTION RULE · THE FAR FADE) · THE MEANER CURVE II + rule set v7 · THE SCORE IN THE CORNER · A FRESH BOARD (`sideways-v7`) + the music picks |
| the close (top) | 4 — TESTS + DOCS | the lab's `corner` + `fair` sections, the test pins, the docs, this log (the ci tag) |

THE ADD-ON INBOX: read at the start, after the groups' commit and before the final tests — nothing addressed to this pass.

## WHY THE SEMIS CAME "ON TOP OF YOU" (Bill)
v6 put a stage's first car 3 s of CLOSING past its bridge at the pace — at the traffic's 50 % speed that is only **1.5 s of TRAVEL**: you came off
the bridge with a car ≈ 49 m ahead, at the top of what the camera shows (≈ 63 m), where the old score sat and the bridge's crown fades over —
and a semi's 15 m were counted from its middle. v7: the first car's REAR ≥ 2.5 s of TRAVEL at the stage's speed (≈ 92 m at the top speed) + THE
REACTION RULE + every car fading in from 74 m up the road. Measured on the phone: every car first seen ≥ 2.05 s before your nose reaches it.

## THE CALLS MADE (obvious / established pattern — named; the owner may overrule)
- **THE CLEAR STRETCH = 2.5 s of travel at the stage's own speed** to the first car's REAR (its whole length counted) — the brief's number; the run's start the same, after the opening straight.
- **THE REACTION RULE's SEE = 46 m** (the camera's sure depth on an upright phone, the score now out of the way): the stage's cars never drive slower
  than "a car at 46 m is 1.5 s of closing away" allows (one speed a stage — the pattern stays rigid, THE GAP RULE's proof intact); no car ever comes
  onto the road inside 46 m of a player on the pace or 1 s ahead of it. With the v7 table it never binds the speed (a car at SEE ≥ 1.88 s) — it is the guard.
- **"Seen" in the measure = any of the car's nose · middle · tail on the picture**, its fade ≥ ½, clear of the score's block. A car on a curve comes
  in over the picture's SIDE edge with the road itself (the road is off the picture there too) — never a pop-in inside the picture (the check: 0).
- **THE CORNERS WIDEN WITH THE SPEED** (≥ 1.15 × the car's circle — the engine test's own floor): the first table's 37 m/s on 33 m hairpins put the
  ace off the road on 6 of 30 hardest-road seeds. The bridges lengthen with it (≥ 3 s, the engine test's floor).
- **THE TARGETS READ AS A THUMB'S**: the bots weave worse than a thumb (P4C) — Justin's early v6 run (69 corners) ≈ 2.3 × the v6 decent bot (30). v7's
  bots 11 · 24 · 49 ≈ a thumb's ~25 · ~50 · ~100. The first-timer's road stays gentle (stage 1: two easy corners, a few cars in the outer lanes).
- **THE ACE: 64 chains a line** (32 before): the five 200-seed outs were all dodges round a car with a way through (each found by 3,000 random
  line-chains); the deeper look drives all five, and the 200 seeds × 2 never go out. **THE NAMED ESCAPE in the sweep** (P4C's standard — "or a named
  escape exists"): the seed sweep's one new ace out (seed 314, stage 9 start, on a car at 8.6 s — the reshuffled planner's dice) passes only because
  the sweep itself finds the way through (chain 29 of 3,000).
- **A FRESH BOARD = a new id + the old one RETIRED** (OVERCLOCK's CITY PART 1 way): `sideways-v7`, a `both` board (solo + match as before); the
  phone's own best keys start fresh with it. A run judged on an older set (a phone on the old deploy) is PAID (XP, the streak day), never ranked.
- **THE SCORE: 46 px** (72 before), 58 px under the safe area (the music button's 44 pt tap area above it), 16 px from the right edge; the tally +
  STREAK at 11 px; PERFECT · GEAR UP · the callouts keep their size, centred where the old block's flashes were.
- **The per-game budget 450 → 470 KB** (31 modules / 453 KB, no new module).

## THE SIM (200 seeds, corners p10 · p50 · p90 — the logs: `Downloads\NEON\sideways-p6\logs\`)
| who | v6 (before) | v7 (after) |
| --- | --- | --- |
| THE ACE, 90 s from the start · on the hardest road | 199 / 200 · 200 / 200 | **200 / 200 · 200 / 200** (64 chains) |
| a GREAT run | 26 · **60** · 124 (130 s) | 20 · **49** · 92 (106 s) |
| a DECENT player | 15 · **30** · 60 (67 s) | 11 · **24** · 50 (52 s) |
| a FIRST-TIMER | 7 · **14** · 26 (33 s) | 4 · **11** · 21 (29 s) |
| never played a phone game | 2 · **5** · 11 | 2 · **5** · 11 |

## THE NUMBERS (the Beelink — Chromium with the GPU)
- **FAIR TRAFFIC on the phone** (`sideways-lab.mjs --only=fair`, 390 × 844, 9 stages × 2 seeds): every car first SEEN ≥ **2.68 s** before your nose
  reaches it (the closest 48 m ahead) · **0 pop-ins** inside the picture. The first measure found a semi round a sharp stage-8 curve at **1.33 s**
  (it came in over the picture's right edge: the camera's lean looked 26 m up the road at every speed) → **THE LEAN AT SPEED** (`view.js`
  `LEAN_FROM` 32 · `LEAN_AHEAD` 6 · `LEAN_REACH` 0.8 — past 32 m/s only): 2.83 s. `--only=camera` green (the old speeds' camera unchanged).
- **SPEED** (`--only=speed`, the hardest road, 4× CPU, the canvas at 3×, 20 s each): **60.0 fps · 0 of 1,172 frames over 20 ms** — night + day,
  the real car + the box · 46 / 36 draw calls (the lines 50 / 44) · the heap +1.4 – 1.9 MB · MUSIC × SPEED 60 fps, 0 of 1,181 over 20 ms,
  **nothing compiled or decoded mid-run**.
- **ALLOC**: the lab's own code 1.9 / 2.3 KB of objects a second (the line 4) · three.js's own render lists 66.5 / 43.5 KB/s — over P5B's lines
  64 / 42 by ~4 % (v7's busier road: more car kinds in view each frame); **the lines moved 72 / 48** (named — three.js's own, never our code).
- **THE MATCH, 8 phones** (`e2e-sideways-match.mjs`): ≈ 97 KB down a phone over 123.8 s GO → podium.
- **The per-game budget** 31 modules / 454 KB (the line 450 → 470).

## THE FINAL RUN (the Beelink — this pass's own emulators + `serve.mjs --emu`, restarted after the /api change; logs `Downloads\NEON\sideways-p6\logs\`)
| suite | result |
| --- | --- |
| unit (`node --test tests/*.test.mjs`) | **3,422 / 3,422** (+ `sideways-fair` 4 · the fresh board's pin · every SIDEWAYS pin moved to v7) |
| THE SIM (200 seeds — the table above) + the ace at 64 chains | the ace **200 / 200 · 200 / 200** · every run's replay = its live run |
| the seed sweep (360 seeds, 4 files) | green — one ace out passed on its NAMED ESCAPE (seed 314, chain 29) |
| `sideways-cross.mjs` (Node = Chromium = WebKit, v7, 240 seeds) | **16 / 16** |
| `sideways-lab.mjs --only=load,run,out,traffic,corner,fair,camera,feel,p5,gl,music,streak,speed,alloc` | **327 / 327** after the fixes (the first runs: the LOAD pin's old 72 px · the music section's `?music=b` · the stage-8 semi → THE LEAN · the ALLOC lines — each named above) |
| `sideways-match.mjs` (the bot room) | **22 / 22** — the first run's OUT CARD read its default text the instant the run ended (the test's read raced the write; green on the rerun — no code of this pass in it) |
| `e2e-sideways.mjs` | **32 / 32** — a v7 run counted on `sideways-v7` (+ THE AVERAGE's row) |
| `e2e-sideways-match.mjs` | **86 / 86** |
| `e2e-sideways-rematch.mjs` | **26 / 26** |
| `e2e-endboard.mjs` | **378 OK, 0 FAIL** before the whole-file run hit its 25-minute cut-off in the last section · `ONLY=short,safari GAMES=sideways` **17 / 17** |
| `e2e-smoke.mjs` | **36 / 36** |
| `rules.test.mjs` (no rules change) | **122 / 122** |
| `server.test.mjs` | **87 / 87** (+ THE FRESH BOARD: a v6 solo node judged by its own table — XP paid, no row on `sideways-v7`, none on the retired board, no AVERAGE row; a v7 node ranks) |

- **The look shots** (`Downloads\NEON\sideways-p6\lab\`): `corner-*` (390 / 402 / 430 / 1440 × 900, night + day — LOOK: the score top-right, the road ahead clear), `corner-390-hud-dom`, the traffic + p5 shots. Nothing in the repo.
- **The servers this pass started are stopped** (the emulators + `serve.mjs --emu`, by their own PIDs).

## OPEN FOR BEN
1. **Nothing to re-publish** — the rules file did not change. SIDEWAYS's board starts FRESH from this deploy (`sideways-v7`; the old board's rows are kept, hidden).
2. **THE CURVE ON A REAL THUMB:** the bots: first 11 · decent 24 · great 49 corners (v6: 14 · 30 · 60). If a thumb reads ≈ 2 × a bot (Justin's 69 on v6 ≈ 2.3 × the decent bot), that is ~25 · ~50 · ~100 — your targets. Too hard → `tuning.js` `STAGES` `tg` up (fewer cars) or the `spd` jumps down; too easy → the reverse.
3. **By eye:** the score in the corner (46 px under the music button) · the cars fading in far up the road · the camera leaning a little further on the fastest stages (past 32 m/s only).
