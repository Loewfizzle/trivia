# THE SMALL FIXES PASS (Dec 12 2026 — a city pass; RE-PUBLISH: NO — no rules change)

Three inbox entries (Downloads\NEON\ADDONS.md, all "TO THE NEXT CITY PASS"), each built as written. Start: the cloud runs all green (tests ·
harbor skipped · deploy-watch on bd38f5d8) — no red carried; THE LAB export (240 marks, no open FIX); no other OPEN entry addressed to a city pass.

## GROUP 1 — THE GAME LOOK's AUTO FLIPS AT THE REAL SUNRISE + SUNSET (the owner, Dec 12 11:24 am)
- **The cause:** `games/kit/look.js#sunUpNow` called it DAY when the city's own light blend (`core/sky.js#look` — day + golden + DAWN ≥ 0.5) did:
  with the sun ~10.5° below the horizon in the morning, ~9° in the evening.
- **Now:** AUTO = DAY while the sun's UPPER EDGE is above the horizon — elevation > `HORIZON_EL` (−0.833°: refraction + the disc, the same
  crossing `sky.js#sunTimes` gives as sunrise / sunset), from `sky.js#sunPosition` at the phone's zone's place (`placeOf`) — NIGHT otherwise.
  Only sky.js exports older than this pass are read (THE STALE-MODULE RULE). The city's own dawn / golden blend is untouched.
- **The fallback:** sky.js unreachable (or a broken module) → THE PHONE's CLOCK, DAY 7 am – 5 pm in the zone (`CLOCK_DAY`) — it used to be
  always-day (`catch { return true; }`).
- **Every game reading the look** gets it (app.js#paintLook, PRISM DROP's set, HIGH RISE, FREEFALL, SIDEWAYS, LIGHTS OUT's lab all call
  `sunUpNow`); **JAYWALK's own sun** (`jaywalk/daylook.js#sunAt` — its times of day) read the old blend too: its `night` is now the same edge.
- **Detroit, Dec 12 (America/Detroit):** DAY 6:54 am → **7:53 am** · NIGHT 5:50 pm → **5:00 pm**.
- `tests/look-sun.test.mjs` — a FIXED clock a minute either side of sunrise + sunset (Detroit winter + summer, Sydney, London), 30 min before
  sunrise still NIGHT (while the city's blend says day-ish), the clock fallback on both sides of 7 am + 5 pm, a broken module → the clock.

## GROUP 2 — ☰ STATS "avg players" FOLLOWS THE TAB (the owner, iPhone, Dec 12 11:13 am)
- **The cause:** `core/insights.js` built ONE all-time average a game and the sheet showed it under every tab (TODAY: OVERCLOCK 1.9 with no
  match today; PRISM DROP 1.3 — the all-time number).
- **Now:** `games.avgPlayers = { today, week, last30, all }`, each from `results/` in that tab's own window (Eastern day · `weekKey` · the 30 days
  · all). The ONE builder (`admin/stats-view.js` — the ☰ STATS sheet AND /admin's stats) shows the tab's own; a game with no match in the tab
  = no line; "1 avg player" singular (`core/stats-shape.js#avgLine`). An older stored snapshot (one flat map) shows no average on any tab until
  its next build — never a wrong one (`stats-shape.js` fills the four).
- (The tab's COUNTS for this week / all time come from `gplay/`; the averages from `results/` — the server-verified matches, as before.)
- `tests/insights.test.mjs` — TODAY's averages come only from today's matches; the week / 30 days / all from theirs; the singular; no line
  at 0; an old flat copy. Looked at: `stats-preview.html` at 390 — TODAY: OVERCLOCK 4.5 · PRISM DROP "1 avg player" · HOLD'EM 3, the four
  games at 0 with no line; THIS WEEK its own numbers.

## GROUP 3 — THE ONE-RUN LOCK COVERS EVERY TIMING CHECK (the city chat, Dec 12 8:05 am)
- **Why:** THE TWO MORE GIFTS PASS's harbor `vault` speed check went red (61 / 62, median 33 ms) with that pass's own unit suite running beside
  it — and was re-run. The lock only kept two HARBOR runs apart.
- **Now (`tests/integration/kit/run-lock.mjs`) — a machine-wide READERS-WRITER lock:**
  - TIMING (exclusive): `e2e-harbor.mjs` + every speed / frame script through `kit/puppeteer.mjs`'s `launch({ timing: true })` (card-swap ·
    strip-match · title-perf · vault-bench · perf-signal · load-frames · highrise-tapframe · jaywalk-tapframe). Takes the lock file, then
    WAITS until no suite runs; holds the machine for its run; NAMES any suite that starts anyway ("OUTSIDE LOAD — …").
  - SUITE (shared): every other browser script (the kit's launch), every emulator suite (`import './kit/suite-lock.mjs';` — all 22, checked),
    the unit suite: `node tests/unit.mjs` (waits, then `node --test tests/*.test.mjs`); a plain `node --test` can't wait before its files
    start — `tests/run-lock-guard.test.mjs` marks its runner for the whole run (≤ 30 min: Windows reuses pids) and is RED by name beside a
    timing run.
  - docs/testing.md "THE LOCK COVERS EVERY TIMING CHECK"; CLAUDE.md's ONE-RUN LOCK clause rewritten in place (no new line).
- Proven here: a 15 s timing holder → `node tests/unit.mjs` printed "a timing run (pid …) holds this machine — … waits for it" and ran when it
  let go; `tests/run-lock.test.mjs` (both directions, stale marks, the wiring).

## THE LOCAL TESTS (the Beelink, my own emulators + `serve.mjs --emu`)
- Unit **3,601 / 3,601** (`node tests/unit.mjs`, 4.5 min) · smoke **36 / 36** · e2e-jaywalk FAST **123 / 123** (daylook.js) · harbor
  `ONLY=vault` **62 / 62** (the lock's timing kind; the incident's group) · rules **124 / 124** (the emulator suites' import).
- No city code touched (no harbor group beyond `vault`); the cloud's harbor run on the tagged push covers the rest (THE LOCAL TESTING RULE).

## OPEN FOR BEN
- RE-PUBLISH: NO.
- YOUR CHECK: https://www.neonspeakeasy.com → ☰ → STATS → Games played (TODAY: only games played today carry a line) · any game in AUTO
  (☰ → Settings → GAME LOOK: AUTO) before 5:00 pm = DAY, after = NIGHT (Detroit today; tomorrow ≈ a minute later).
