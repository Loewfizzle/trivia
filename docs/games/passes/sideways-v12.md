# SIDEWAYS — THE LATE GAME (rule set v12) — the pass log (Dec 11 2026)

The owner's plan: `docs/games/plan.md` "SIDEWAYS — THE LATE GAME, v12 (Dec 11)". The whole design + the numbers: `docs/sideways.md` "THE LATE
GAME (v12)". Built on THE INVISIBLE CAR HOTFIX (`carsee.js` — its guard stays green under v12, wrecks included).

RE-PUBLISH: NO — `database.rules.json` did not change (`swrun/` is server-only under the closed root).

## Start
- `gh run list`: the last runs all green (THE INVISIBLE CAR HOTFIX's tests · deploy-watch; harbor skipped) — no GROUP 0.
- The inbox: no OPEN entry addressed to this pass (read at the start, after each group's commit, before the final tests).
- THE LAB FEEDS EVERY PASS: `scripts/lab-export.mjs` → 236 marks, no open FIX.

## Groups
| group | commit | what |
| --- | --- | --- |
| Step 0 | f1db2105 | the owner's plan in `docs/games/plan.md` |
| 1 + 2 | 28c7c6a6 | rule set v12: THE RAMP + BIG GEAR + NO CEILING (`STAGES`, v11's kept as `STAGES_V11`) · THE LATE CHASE (a late jump stage chases; the corners to come from the stage's start — `course.js#cd0`) · THE SHAKE (`engine.js#shakeDie`) · the shaker sim skill |
| 3 | 54892355 | THE WRECK's look (`view.js#wreckFrame`, `fx.wreck`, the tumble's pose in `cars.js`) + sound (`cop-wreck` · `?wreck=b`, the siren cut) + the credits; the carsee guard on v12 + wrecks |
| 4 | 602d33d9 | ONE FRESH BOARD `sideways-v12` (v11 retired, paid never ranked) |
| 5 | b6103197 | KEEP CRASHED RUNS (`swrun/`, /admin's SIDEWAYS RUNS + REPLAY, the lab's PLAYBACK) |
| the final | (the tagged push) | the late chase CAPPED at stage 14 (the ace proof), the wreck on the threaded car's FLANK (the look review), the run log only on the count's path (the kill switch), HOW TO PLAY's shake line, the lab's `wreck` section + the speed on v12's hardest road, the cross-engine SHAKE, the server test, the docs |

## What THE SIM + the reviews changed on the way
- **The first ramp barely moved the late odds** (the inside-line thumb 16 · 24 · 24 · 34 · 30 · 39 % for stages 10 – 15 — most late outs are
  corners): the table went steeper on S-bends + hairpins (candidate B of three), and THE LATE CHASE does the rest.
- **The late chase lit in only ~25 % of late stages:** 42 of 137 found chase cops were PRUNED — all on late jump stages: their corners-to-come
  were counted from the landing (the jump stage's traffic anchor), not the stage's start → a cop past the exit. Fixed (`cd0`): 47 of 51 lit.
- **THE ACE was BUSTED in 131 of 272 chases on the floor road** (stage 31) — the late chase kept tightening every stage. Capped at stage 14
  (`lateK` 5 — 6 left 3 busts in 377, 5 leaves 2, each right after its own barrier scrape: a way through exists).
- **The look review (390, night + day):** the first wreck lunged to a point INSIDE a semi's 15 m trailer — the cop hidden, the burst in the
  trailer. Now he hits the threaded car's FLANK near its rear; the night flash tinted neon-hot; the fireball rides his momentum.
- **The seed sweep (`sideways-seeds-4`) ran 30 min + and timed out:** seed 360's ACE (stage 23) was BUSTED cleanly — a 5-corner chase driven safe with
  0 PERFECTs — and the sweep's off-road escape search ground on it. Excluding busts from the proof was refused (it loosens the check — rightly);
  the fix is the driver: the ace values a PERFECT while chased (`bot.js#ACE_PF` — ace only). Seed 360 escapes with 6 PERFECTs; the four sweeps
  ≈ 4.5 min each again; the ace on the hardest road 199 / 200 (1 bust after its own scrape).
- **The skew wrapper:** /admin's REPLAY imported the engine with a bare `import()` — now through `lazyImport` (`tests/lazy-import.test.mjs`).
- **The server test:** the run log was written with THE SWITCH off (WOULD COUNT — "nothing written outside the room"): moved onto the count's path.

## Tests (local, the Beelink)
- Unit: the SIDEWAYS files + `sideways-v12.test.mjs` (THE SHAKE's determinism + chance, the late chase's jump stages + its cap, the run log's
  codec + record + keep) · `sideways-carsee.test.mjs` (the ace 266 corners to stage 24, through every car to stage 29, 15 crashes on a car,
  THE WRECK: 6 wrecks / 586 ticks) · the whole unit suite (see the summary).
- `/api`: `server.test.mjs` SIDEWAYS (the fresh board `sideways-v12`, v11 paid never ranked, KEEP CRASHED RUNS written → the /admin list +
  one record → a resend one row → the last 10 → swept after 7 days, never the boards) + the whole file.
- Browser: `sideways-lab.mjs --only=wreck,chase,speed` 88 / 88 · `--only=seen` 6 / 6 · `e2e-sideways.mjs` (FAST) 34 / 34 · `e2e-steer-touch.mjs`
  (WebKit) 13 / 13 · `sideways-cross.mjs --seeds=120` (Node = Chromium = WebKit, THE SHAKE included) 22 / 22.

## OPEN FOR BEN
- THE WRECK's look depends on where it happens: the lab's sample wreck lands in a tight S-bend — the hit reads at the screen's foot, but the
  camera's swing takes the tumble out by the bottom-right corner in ~0.3 s. On a straighter piece it stays on screen longer. Your phone's call
  (`/sideways-play?from=9&seed=22`: a chase lights ~13 s in; thread a car close).
