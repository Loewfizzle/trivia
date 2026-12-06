# SIDEWAYS — P4D: HOT STREAK + THE NEW ICON (Dec 6 2026 — on the Beelink)

**RE-PUBLISH: NO** — `database.rules.json` is unchanged (the host's judged row gains `s`, BEST STREAK — `game` is host-only, unvalidated by
shape; the server's own rows never carry it). **SIDEWAYS STAYS HIDDEN**; **THE SWITCH is OFF** — nothing counts. GO-LIVE = pass 5.

The owner's notes: `docs/games/plan.md` "SIDEWAYS — HOT STREAK + THE ICON (Dec 6)". The game's page: `docs/sideways.md` ("HOT STREAK" ·
"THE NEON MARK = CHEVRONS" · "THE EVENTS" — `streak`).

## THE GROUPS
| group | what |
| --- | --- |
| Step 0 | the owner's notes in plan.md; `lab-export.mjs` (226 marks, no open FIX); the inbox: no entry for SIDEWAYS (read at the start, after each group's commit, before the final tests) |
| 0 — THE STREAK (pure) | `streak.js` (PURE + INTEGERS — in the lint): +1 a PERFECT / a NEAR MISS · a corner not perfect → the start of the level below · a scrape → 0 · HOT 3 · ON FIRE 6 · NUCLEAR 10 · BEST STREAK; stepped by `engine.js#tick` after the step (`K.pj` = the exits judged, never in the hash; **no rule-set change — still v6**: the near miss was already an integer engine event) · `resultOf().streak` · the judge's `streak` · the host's rows `s` · `tests/sideways-streak.test.mjs` (7) · the cross-engine run compares it |
| 1 — THE LOOK + THE SOUND | `fx.js` (the flame, the trails, the rhythm's pops, the flame trail, THE BURST, the heat pool, the reach / lost / snuffed moments, the `streak` event) · `sfx.js` + `sounds.js` (the pops, THE BIG BANG, the whoosh, the fall; the music's lift + its low-pass sweep) · `hudgl.js` + `stage.js` (STREAK n + the callouts; `?streak=`) · the end screens · the lab E2E's `streak` section |
| 2 — THE END SCREEN + THE NEW ICON | BEST STREAK fits at 375 × 667 + 390 / 402 / 430, both looks · `core/marks.js` `sideways` = CHEVRONS (+ a day edge) · the shots (`Downloads\NEON\sideways-p4d\mark\`) · shots.mjs scenes `pn-sideways(-day)` · `pn-shelf-owner(-day)` · `sw-help(-day)` |
| 3 — TESTS + DOCS | below |

## THE CALLS MADE (obvious / established pattern — named; the owner may overrule)
- **THE SCRAPE in whole numbers** = fx.js's sparks' own test (the car MODEL's half box 2.75 × 1.4 m turned by the nose's angle off the road,
  within 10 cm of the barrier's foot 1.6 m past the edge line; clear again at 42 cm) — so a reset is exactly when the sparks fly. The tick
  the run ends is never a scrape (the car through the barrier is THE CRASH).
- **In one tick: the gains first, then a drop, then a scrape** (a fault has the last word). A scrape while a streak is 0 costs nothing (no
  event, no puff).
- **BEST STREAK rides the judged row** (`s`, the host's — the end screen renders from the database, so a refresh shows the same number);
  the server's own rows (`serverRow` · `matchRow`) never carry it — not a score, a verdict or a board.
- **THE MUSIC "OPENS UP"** = a small lift of its level under the car (0.72 → 0.84 ON FIRE → 0.94 NUCLEAR) + a quick low-pass SWEEP that
  opens at the moment a level is reached (700 Hz → open over 1.1 s): the shared engine's `filterMusic` is already wide open while the car
  drives — it can only darken, so the opening is the sweep back up.
- **THE CALLOUT sits in GEAR UP's place** and gives way to GEAR UP's word (the two never show together); HOT + ON FIRE smaller, NUCLEAR GEAR
  UP's size; all three PERFECT's flash (0.85 s). The STREAK line under the tally, a warm orange (#ffb347, the HUD's dark edge).
- **The trails stay night's** (as ever — by day the flames carry the look: fire covers by day, a real fire's orange).
- **`?streak=` holds the LOOK** (the level + the HUD's floor number); the count itself stays the run's (the end's BEST STREAK is the real one).
- **THE MARK by day**: the white plate vanished on the day's cream → a red edge under it (`o`, FREEFALL's ball's way). The owner's tubes
  themselves exactly as given (the plate centred on 50 · 50; the post below it).
- **The per-game budget** 28 → 29 modules · 410 → 430 KB (streak.js; the graph 29 / 424 KB) — a named raise.

## THE REFINE PASSES (the look — `Downloads\NEON\sideways-p4d\streak\`)
1. The first look: HOT's flame two thin tongues — too small at 390 by day · NUCLEAR's burst born on the roof read as a muddy decal.
2. → bigger tongues + a white-hot core at each pipe · THE BURST flares at the TAIL, as light (never paint) — but the standing glow still
   tinted the roof orange (`refine1-cars.png`).
3. → the glow lies FLAT on the deck: a pool of heat the car sits in — the car stays clean, by day too (`refine2-cars.png`). Desktop +
   the day callout checked (`refine3-desk-call.png`).

## THE NUMBERS (the Beelink — Chromium with the GPU, 390 × 844 @3)
- **SPEED at NUCLEAR** (`SPEED_Q='&streak=nuclear' sideways-lab.mjs --only=speed`, the hardest road, 4× CPU, 20 s each): **60.0 fps, 0 of
  1,172 frames over 20 ms** night + day, the real car + the box · draw calls 45 / 35 (no new one) · the heap +1.45 – 1.93 MB in 20 s.
- **Nothing compiled as a level burns** (the programs counted before + after, every level, both looks — the lab E2E's `streak` section).
- **THE BOTS' STREAKS** (180 s, 20 seeds a rank — the ace 6): the ace p50 **12** (NUCLEAR 3 / 6) · great **4** (ON FIRE 4 / 20) · decent **3**
  (HOT 12 / 20) · a first-timer **1** (HOT 1 / 20). The bots plan clear of cars: near misses ≈ 0 for them — a thumb will find more.

## THE FINAL RUN (the Beelink, this pass's own emulators + `serve.mjs --emu` on :5173)
| suite | result |
| --- | --- |
| `node --test tests/*.test.mjs` | **3,390 / 3,390** (+ `sideways-streak` 7; the result's keys + the EVENTS + the HEARD lists + the source pins moved; the mark's test; the per-game budget) — its one red on the first run: the preload graph, rebuilt after the marks.js edit |
| `sideways-cross.mjs` (Node = Chromium = WebKit, v6, 240 seeds) | **16 / 16** — BEST STREAK the same in all three |
| `sideways-lab.mjs --only=load,run,out,fx,sound,streak,speed,alloc` | **260 / 262**, then **ALLOC 8 / 8** on its moved line: three.js's OWN allocations 59.6 / 37.7 KB/s over its old 56 / 37 — **P4C's code measures the same** (an A/B against a worktree at 6efeebf2: 60.0 / 37.6) — TRAFFIC's meshes in its render lists, P4C never ran this section; the line → 64 / 42, named. Our own code 1.6 – 1.9 KB/s (its line 4) · `streak` **79 / 79** (+ the shots) · SPEED 60 fps, 0 over 20 ms (and at NUCLEAR: THE NUMBERS) |
| `sideways-match.mjs` (the bot room) | **31 / 31** — our code 2.92 / 3.20 KB of objects a second (P4C 3.13 / 3.02) · uploads 4.4 / 3.6 KB a frame (P4C 4.2 / 3.4: the streak's sprites + the HUD's lines) |
| `e2e-sideways.mjs` | **26 / 26** (+ HOT STREAK: the phone's 3 = the judge's 3 = the row's `s` 3 → the podium "BEST STREAK 3") |
| `e2e-sideways-match.mjs` | **88 / 88** (4.9 min) |
| `e2e-smoke.mjs` | **35 / 35** |
| `rules.test.mjs` (no rules change) | **122 / 122** |
| `server.test.mjs` | **86 / 86** |

- **The shots** (`Downloads\NEON\sideways-p4d\`): `streak\` (every level at 390 + 1440 × 900, NUCLEAR at 402 + 430, night + day, + each
  callout; the end screen at 375 × 667 + 390 / 402 / 430; the refine crops), `mark\` (the sizes, the shelf, the card, HOW TO PLAY),
  `match\`, `match-e2e\`, `e2e\`, `smoke\`. Nothing in the repo.
- **The inbox** read at the start, after each group's commit and before these tests: no entry for SIDEWAYS.
- **The servers this pass started are stopped** (the emulators' npm / firebase / java, `serve.mjs --emu` on :5173, the A/B's :5174), each by its own PID.

## OPEN FOR BEN
1. **Nothing to re-publish** — the rules file did not change. SIDEWAYS is still hidden; the counting switch is OFF.
2. **HOT STREAK on a real thumb** (nothing heard here — every level measured, none listened to): the levels at 3 · 6 · 10, the flames' size,
   the rhythm's pops (every 0.48 s ON FIRE · 0.34 s NUCLEAR) and the music's lift + sweep — say if any is too much or too little.
3. The links to review are in the summary.
