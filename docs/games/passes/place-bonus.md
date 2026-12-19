# THE DAILIES — PLACE BONUS + NO CAP + THE PASSWORD'S TIME (Dec 19 2026 — a dailies-chat pass)
The owner's decisions: docs/games/plan.md "THE DAILIES — PLACE BONUS + NO CAP (Ben, Dec 18–19)". The standing text: docs/progression.md
"THE PLACE BONUS + NO CAP + THE PASSWORD'S TIME". RE-PUBLISH: **NO** (database.rules.json unchanged — every node written is server-only).

## STEP 0
The owner's decisions in docs/games/plan.md (cf0f2f8f). The start: `gh run list` — no red (the last pushes green / skipped). The add-on inbox: no
entry addressed to this pass. The card lab's export: no open FIX mark.

## MEASURE — THE PASSWORD's run times (the Dec 19 2026 nightly backup, 4:45 am — `NeonBackups\2026-12-19\dly.json.gz`)
Every COUNTED run of THE PASSWORD (a stored day score `dly/password/{day}/r/{pid}`, no `x` mark), its run time = the server's own stamps (the
start `s/{pid}` → the record's finish `e` — `api/_lib/pw.js#tie`, the tie-break's number). 41 days · 16 players.
| runs | n | p10 | median | p90 |
| --- | --- | --- | --- | --- |
| every counted run | 240 | 2:04 | 5:22 | 24:29 |
| **two doors (the time step applies)** | **217** | **2:01** | **5:12** | **19:21** |
The rule applies to two-door runs only (the lockout rows have no step), so their p10 / p90 are the numbers: **PW_TIME = 121,000 … 1,161,000 ms**
(whole seconds), written in `js/core/daily-points.js` with the date. The long p90 is real (players who leave a run open and come back) — the
owner's rule is the p90, whatever it is. (Scripts: the pass's scratchpad, not committed — the backup is never in this repo.)

## WHAT CHANGED
1. **`js/core/daily-points.js`** (this chat's file): NO CAP on every `r1` curve (`curve` + `tailOf` — half the last stretch's slope, whole
   points; the old curves still clamp at 100) · THE PASSWORD'S TIME (`PW_TIME`, `pwTimeStep`, the row's `timed`; `dailyPoints(game, score, day, run)`)
   · THE PLACE BONUS's pure rule (`placesOf`, `placeStep`, `bonusOf`, `PLACE_BONUS`, `PLACE_MIN`, `PLACE_FROM`) · `pointsFromRecords(…, kept)`.
   The numbers: FREEFALL 248 floors = 113 · a slow 5-guess PASSWORD = 93, a fast 6 = 92 · JAYWALK 350 = 109 · HIGH RISE 250 = 110 · COAST CLEAR
   0:45 = 106 · THE DROP 4:00 = 112 (8:00 = 160) · SIDEWAYS 130 = 108 · GLOW WORDS 3 × the CAP = 154.
2. **The server:** `api/daily.js` hands the run's verified time in (finish: `ptk`, raise: `tk`); `api/_lib/daily-places.js` (NEW) settles an
   over day once (close → sweep → settle → crown on `start` / `today`; settle → crown on `week`), re-settles on a late finish / a raise / THE
   RELEASE (beside `recloseDay`), and the owner's DON'T COUNT re-settles the running week (`api/admin.js`, before `recrownFor`).
   `api/_lib/board-fill.js` keeps a scored day's stored points + places. `js/core/weekly.js#raceDays` adds a day's places (THE RACE only).
3. **The phone:** `js/core/week-points.js#pointsOf` (`bonus`, each day's `b`, `addsUp`) → `js/daily/week-points.js` (the PLACE BONUS row + TAP A
   DAY's lines) + `css/daily.css` · `js/daily/week-text.js` HOW THE WEEK WORKS (eight lines: no cap + the PLACE BONUS).

## NAMED CALLS (obvious / established — the owner can overrule any)
- The places = the day's kept top (EVERYONE · TODAY's own node and order — THE ONE ORDER, every tie-break down to the pid, as the board shows it);
  DON'T COUNT out; a hidden profile (the boards' opt-out) keeps its place (EVERYONE never re-ranks around it).
- The bonus never moves a day's reached-at (`dt`): THE RACE's tie order stays "who got there first" by the runs.
- A late counting finish on a day already over (a run that crossed 4 am) re-settles that day, like THE ONE DAY LINE's re-close.
- DON'T COUNT / UNDO re-settles the running week's settled days (places move up past the flagged account) — a past week's crown never moves.
- THE PASSWORD's 2–5 band is ONE result (100): a slow 4-guess run (93) scores under a fast 5-guess run (100) — the owner's own band; every
  guess step outside it stays in order (−7 < −8).
- THE POINTS BREAKDOWN: the week view = ONE "PLACE BONUS" row (the week's places summed — the rows add up); TAP A DAY = one line a place,
  "1ST · THE PASSWORD  +15". Their room is the busiest day's, so the week view has a little spare height above the TOTAL for a player with places.
- HOW THE WEEK WORKS shows the new lines from the deploy (two days before the line) — the rule is announced, not dated.

## TESTS (local — my own emulators + servers)
- Unit: `tests/daily-rescore.test.mjs` (19) · `tests/place-bonus.test.mjs` (7) · the whole unit suite **3,960 / 3,960**.
- Emulators (fresh, my own): daily-places 6 / 6 · daily-week 9 · daily-release 13 · password 12 · daily-module 24 · server-review-dailies 7 ·
  coastclear 18 · daily-drop 16 · daily-jaywalk 9 · daily-highrise 19 · daily-freefall 12 · daily-sideways 10 · daily-glow 10 · server 108 · progression 10 — all green.
- Smoke (serve.mjs --emu, my own) 42 / 42.
- Browser: `e2e-week-points.mjs` 427 / 427 (section 5: THE PLACE BONUS at 375 / 390 / 430 / 1440) · `e2e-this-week.mjs` 79 / 79.
- Shots: Downloads\NEON\place-bonus\shots-1\ (places-week-390, places-day-375 / 390 / 430 / 1440, places-dropped-390).

## FINAL
The servers this pass started (the emulators, serve.mjs :5173 --emu, :5197) stopped at its end; Ben's :5190 preview left running.
- THE CLOUD: GREEN (tests run 50536417775, on ceaf62f7 — the tagged push; Vercel deploys it).
