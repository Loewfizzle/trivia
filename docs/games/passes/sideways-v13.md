# SIDEWAYS — v13: GOLD GEMS + SMART TRAFFIC (Dec 18 2026) — the pass log

The owner's brief: `docs/games/plan.md` "SIDEWAYS — v13: GOLD GEMS + SMART TRAFFIC (Dec 18)". The rules + the look: `docs/sideways.md`
"v13 — GOLD GEMS + SMART TRAFFIC". (The numbers, the tests and the summary are written at the pass's end.)

## THE START
- `gh run list`: the last tagged runs GREEN (tests 50246340396 — THE WEATHER ZONES' fix) — no red carried.
- THE ADD-ON INBOX: no entry addressed to this pass or SIDEWAYS's next pass.
- THE LAB FEEDS EVERY PASS: `scripts/lab-export.mjs` — 242 marks, no FIX open (the timestamp-only change not committed).
- THE LOCAL SERVERS: this pass's own emulators + `serve.mjs --emu` (:5173) + a DAILY_TEST server (:5198) + a plain look server (:5196); Ben's
  preview server on :5190 left as it was. All of this pass's own stopped at its end.

## STEP 0
The owner's decisions in `docs/games/plan.md` "SIDEWAYS — v13: GOLD GEMS + SMART TRAFFIC (Dec 18)" (61d89018).

## GROUPS 1 + 2 — THE ENGINE · THE LOOK + SOUND · the fresh board (78fe26bc)
- Rule set **v13** (`tuning.js` — `gem` · `smart` · `GEM` · `SMART`; `RULE_SETS.v12` = v12 exactly, `gem` 0 · `smart` 0). The whole design: docs/sideways.md
  "v13 — GOLD GEMS + SMART TRAFFIC".
- **The design call named (not asked):** a smart move is STARTED by the run's own car (THE SEE LINE's way — `smartSee`), never by the pace clock: a thumb
  ahead of / behind the pace still gets its full warning while the car is whole on the picture. A look-ahead (the bots, a ghost's guess) never starts one.
  "Never inside THE SEE LINE" is read as: a move only for a car THE SEE LINE put on the road, its warning only once the car is WHOLE on the picture.
- **v12 unchanged** — the weather pass's 120 replay rows re-played on `RULE_SETS.v12`: 120 / 120 identical (`Downloads\NEON\sideways-v13\probes\v12same.mjs`).
- **The gem's look, three rounds** (`tests/integration/sideways-v13.mjs` — the shots `Downloads\NEON\sideways-v13\shots\r1 … r6`): r1 a small gold blob at
  40 m, the "+1" left behind at the gem's spot → bigger (2 × the first), the "+1" riding over YOUR car · r2 the "+1" dull brown (its canvas colour-converted
  twice — the view's own shaders write raw colours) + the night gem blown white → raw "+1", a softer halo core · r4 – r5 seen from the camera the gem showed
  its TABLE only → tipped up the screen (square to the camera's look: the classic gem profile), brighter gold, a touch bigger (r6). The signals: s1 the blinker
  small + the front lamp lost behind the body → bigger quads + a side repeater (s2).
- **The budget:** SIDEWAYS 945 → 966.6 KB of 970 — no raise; old commentary trimmed to make room (the rule sets' history in tuning.js, traffic.js's P6B
  narrative, the view / fx / cars headers, three view.js blocks — their whole text lives in docs/sideways.md).
- **Met on the way + fixed:** `scripts/build-sideways-assets.py --only=audio` was BROKEN since THE DISTRICTS (it refused THE STORM's four files in its folder
  and, run anyway, would have DROPPED their CC BY credits from CREDITS.md) — it now knows the districts builder owns them and keeps their section.

## GROUP 3 — THE TUNE (2db9fe5e)
The numbers: docs/sideways.md "THE LATE ROAD + THE NUMBERS". The logs: `Downloads\NEON\sideways-v13\logs\` (`d0-*` v12 vs v13 on v12's table · `t1-*` on
the final table · `t-ace*` · `esc*` · `sig-*` · `sigm-*` · `daily-sim.log` · `cap-size.log`).

## GROUP 4 — THE SERVER + THE BOARD
`sideways-v13` fresh (`sideways-v12` RETIRED), `RANKED` + `MATCH_RULES` = v13, the daily + rooms on v13 (the daily opens each try on `RULES`); KEEP CRASHED
RUNS keeps `rs` (v13 runs replay on /admin as ever); THE CAP: a v13 run 2.5 chunks a second, ≤ 8 characters — 30:00 ≈ 4,500 of 7,500. THE DAILY's try
view + share carry `g` (the try's stage — already kept by the server) for the REACHED line.
**The owner's links:** a lane change (~10 s) + a braking semi (~16 s), stage 12 — `/sideways-play?from=11&seed=187` · a gem: `?seed=3` (THE INSIDE, ~6 s
in) · `?seed=1` (THE SQUEEZE, ~10 s) · `?seed=3&gem=b` (the backup chime) — the times are the great bot's; a thumb meets them about then.

## THE TESTS (local — this pass's own emulators + servers)
- Unit (`node --test tests/*.test.mjs`): **3,877 / 3,877** on the final tree — the three reds of the second run fixed at their cause (file hashes rebuilt · FREEFALL's
  `daily-points.js` sha pin moved with SIDEWAYS's curve, its rows untouched · the carsee guard's wreck seeds re-picked for the retuned table) → green.
  New: `tests/sideways-v13.test.mjs` (THE TABLE · THE LAYING · THE GRAB · THE FAIRNESS RULES on 600 stages × 4 roads · ON THE ROAD) · the carsee guard on v13.
- The judge: v13 replays (gems · lane changes · brakes) = the live runs (THE GRAB + the bots' replays in the unit tests; e2e-sideways judge == phone);
  v12 runs judge as v12 (120 / 120 replay rows; `sideways-traffic.test` judges a v12 node by its own table).
- /api: `server.test.mjs` 107 / 107 (THE FRESH BOARD: a v13 run ranks on `sideways-v13`, v12 · v11 · v10 paid, never ranked, every retired board
  never written; KEEP CRASHED RUNS on v13) · `daily-sideways.test.mjs` 10 / 10 (the daily on v13).
- Browser: `e2e-sideways.mjs` (FAST) 34 / 34 · `e2e-sideways-daily.mjs` ALL OK (32) · `e2e-steer-touch.mjs` (WebKit) 41 / 41 · `e2e-smoke.mjs` 38 / 38 ·
  `sideways-v13.mjs` gem 96 / 96 (390 · 430 · 1440, night + day) + smart 12 / 12 (390) + 24 / 24 (430 · 1440).
- Rules: untouched (database.rules.json unchanged — RE-PUBLISH: NO).
- THE SPEED: `sideways-weather.mjs --only=speed` (a short slice — the brief's): 60.0 fps in all 12 cells (CLEAR · NEON FOG · THE STORM × night + day × 1× + 4×
  CPU, NUCLEAR + a chase, gems + smart traffic on screen — the measure counts them), 0 of 9,612 frames over 20 ms; NEON FOG again on `--seed=68` (its
  lane change inside the window — the first seed met none there): 8 cells, 60.0 fps; every zone change ≤ 17.0 ms at 4× CPU. 52 / 52 + 40 / 40 checks.

## THE PUSH
ONE tagged push (the ci tag) — the cloud's `tests` run watched once; its result is the line below.
- THE CLOUD: tests run 50281600166 GREEN (unit 5 / 5 + rules + /api + smoke) on 3fa7c89f; deploy-watch GREEN — LIVE at 3fa7c89f. This line: docs only, no tag (no run, no deploy).
