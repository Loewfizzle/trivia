# THE RESCORE PASS — the dailies' points re-set from real runs + the points sheet's "out of" + TAP A DAY (Dec 17 2026 — built on the Beelink)

The owner's decisions: docs/games/plan.md "THE RESCORE". The build: docs/progression.md "THE RESCORE" (the curves + the switch date) +
"THE POINTS BREAKDOWN" (the out-of, TAP A DAY).

## GROUP 0 — the start
- **The inbox:** nothing addressed to this pass (the open entries are other chats' — the next city pass's, HIGH RISE + JAYWALK's next passes).
- **The cloud:** `gh run list` — green on the top (MAGMA B, cfd639c9: tests + deploy-watch). The one red the brief names — harbor run
  50061926756 on 1be3a7d2, job `lobbyfix2` › THE LEAVER ONCE — is fixed by 47ce10ba (core/room-seed.js, untagged).
- **THE LAB FEEDS EVERY PASS:** `scripts/lab-export.mjs` against the live site — 242 marks, no FIX open: nothing to build (the export's
  timestamp line not committed).
- **GROUP 0's city red — the confirm:** harbor ONLY = lobbyfix2's groups (platefit · cardfit · stripfit · youpage · corners · arrivals ·
  radiorest · leaver · hostleave · twotabs · champsky — `lobbyfix2` is the cloud JOB's name, not a group: `ONLY=lobbyfix2` runs nothing).
  Run 1: 97/97 checks, THE LEAVER ONCE green (both screens, 0 doubled frames) — but ONE FATAL in `leaver`: "timeout: lvpn in the room" (the
  402-wide guest of the group's second room never seated). A 20 s wait that took 187 s = one `page.evaluate` that hung for puppeteer's 180 s
  protocol timeout: the guest page's main thread stopped answering. `leaver` alone (a worktree at bc5bed4f on its own :5174): 7/7 twice
  (87 s); the whole set again: **101/101, no errors** (that guest seated in 0.7 s — a diagnostic dump in the worktree only). Not reproduced.
  `core/room-seed.js` (47ce10ba — the newest code on that path) is bounded (≤ 997 steps) — not the freeze. NO city code changed. The harness
  now NAMES such a freeze: `harbor-e2e/kit.mjs#waitFor` throws "… the page stopped answering (no reply to an evaluate in N s)" after 60 s of
  silence (was: three minutes eaten, no word) — the next one says which page froze, where. Handed to the next city pass (the inbox).

## STEP 0 — the owner's decisions
docs/games/plan.md "THE RESCORE" (bc5bed4f).

## GROUP 1 — MEASURE (the newest nightly backup, Dec 17 4:45 am — `NeonBackups\2026-12-17\dly.json.gz`; every COUNTED daily run: a
stored day score `dly/{game}/{day}/r/{pid}` with no `x` mark — the day's KEPT try; today's runs are not in it)
| daily | runs | players · days | median | p75 | p90 | best | notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| THE PASSWORD | 224 | 15 · 39 | 9 guesses | 8 | 7 | 4 | 22 lost (10 one door, 12 at the first); 4 runs in 4–5 guesses, 16 in 6 |
| COAST CLEAR | 133 | 11 · 36 | 3:28 | 2:03 | 1:27 | 0:58 | 45 CAUGHT (34 %); the clears: median 2:21, 8 of 88 at 1:20 or faster |
| THE DROP | 129 | 9 · 30 | 1:57 | 2:12 | 2:19 | 2:36 | 11 runs ≥ 2:20, none ≥ 3:00 |
| JAYWALK | 136 | 14 · 28 | 205 lanes | 237 | 274 | 320 | 4 runs ≥ 300 |
| HIGH RISE | 126 | 16 · 25 | 113 floors | 132 | 159 | 227 | 4 runs ≥ 200 |
| FREEFALL | 97 | 11 · 18 | 158 floors | 190 | 208 | 239 | 9 runs ≥ 210 (the last 10 days: median 165, p90 211) |
| SIDEWAYS | 12 | 7 · 2 | 48 corners | 62 | 78 | 95 | thin — two days |
| GLOW WORDS | 18 | 8 · 3 | 20 % of the CAP | 37 % | 47 % | 66 % | thin — three days (the CAP = 50 % of the grid's possible points) |
The per-week split (before Nov 23 / to Dec 7 / since) moved no median by more than a few — the regulars' own medians sit on the group's.
(Scripts: the pass's scratchpad, not committed — the backup is never in this repo; only these aggregates are.)

## GROUP 2 — THE CURVES (`js/core/daily-points.js`; docs/progression.md "THE RESCORE")
- **ONE LINE:** `RESCORE_DAY = 'd20261221'` (+ `RESCORE_WEEK`); `curveOf(day)` → 'old' | 'r1'; `dailyPoints(game, score, day)` — the run's OWN
  day picks the curve. Every server caller hands it in (`api/daily.js` finish + raise — a RELEASE goes through the raise, so a held old day
  released after the line keeps the old curve; `pointsFromRecords` = the back-fill; `week-fill` re-uses the kept points, never re-scores;
  THE RECOUNT writes no points). No day = the newest curve (the sims only).
- **The old rows untouched** (`POINTS[g].of`) — THE GOLDEN: `tests/fixtures/daily-points-old.json`, frozen from the code BEFORE the change
  (734 scores across every daily, every shape — lockouts, caught, the drop's end, every glow cap) × 3 old days = 2,202 points re-checked.
- **The new rows** (`POINTS[g].r1` + `marks`): straight lines between named marks (`curve` — 100 only AT the top mark, 99 at most below
  it); THE PASSWORD + COAST CLEAR's CAUGHT as formulas. Every mark: `tests/daily-rescore.test.mjs` (+ the order over every score a run makes,
  both curves; the floor; the cap; a lost run under the worst win; every server caller hands the day in; GROUP 4's wiring).
- **The other suites** that pinned the OLD numbers with no day now hand an old day in (board-points, daily-best, freefall-daily-server, glow,
  highrise-endless, sideways-daily — the old curves still hold for every day before the line); every emulator suite hands its run's day in
  (daily-drop, -freefall, -glow, -highrise, -jaywalk, -module, -release, -sideways, -week, e2e-drop — they would have gone red on Dec 21:
  TESTS ARE NEVER DATE-BOUND); `daily-release.test.mjs` proves the line on the server (its fixed week runs Dec 7 → 23: a Dec 22 run on the
  new curve, the Dec 8 day released on Dec 23 on the old). `freefall-magma.test.mjs`'s file pin ("its next change is the dailies chat's —
  update this line then") updated.

## GROUP 3 — THE SHEET: THE OUT OF + TAP A DAY (`js/daily/week-points.js`, `js/core/week-points.js`, `api/daily.js#weekLive`, `css/daily.css`)
- **The server sends every number:** `weekPoints` now passes `live` (each day of this week up to today → `liveFor(day)` with a points row —
  THE PAIR SCHEDULE kept) → `pointsOf` adds `of: 1` + `pm: 100` + each daily's `mx` (100 × the days it was on a list so far; none = no max)
  + each day's `mx` / `on` — ONLY from `RESCORE_WEEK` (an old week: none) — and EVERY played day's `g` (its games' points, summing to the day).
- **The phone:** the rows built once, SET IN PLACE by `show(i)`; a played, past day box is a button (THE TAP WATCH `data-press`,
  `aria-pressed`); the open box lit (a magenta ring + its label white — not colour alone); the foot: BACK TO WEEK (a small tube, where the drop
  line was) + "WEDNESDAY · DROPPED 84 / 600" (where the TOTAL was). **The week's foot and the day's foot share ONE grid cell** — the sheet's
  height never changes between them, so a day box never moves under the finger (the first build moved them 26 pt: the bottom-anchored sheet
  grew — caught in refine pass 2, now an E2E check at every size). The eight-dailies sheet at 375 × 667 still fits (the day foot made to the
  week foot's height: 95 px both).
- **Tests:** `week-points.test.mjs` (+3: the maxes on a new week incl. a not-yet-live daily, each day's games = its total, nothing on an old
  week; the wiring) · `e2e-week-points.mjs` section 4 (390 / 402 / 430 / 1440: every row "/ 700", every played day tapped → its rows sum to
  its box, "/ 100", the line "BACK TO WEEK <DAY>[ · DROPPED] n / 600", the height + the boxes' place unchanged, the same day again → the week,
  BACK TO WEEK → the week (≥ 44 pt), the fit; an OLD week: no max, a day still opens). The preview: `daily-preview.html?…&wpnew=1`
  (`week-sample.js#setSampleWeek` — THE RESCORE's first week).
- **Refine passes (390 / 402 / 430 / 1440, night):** 1 — the first build (`shots-wp1`); 2 — BACK TO WEEK moved to the drop line's place, the
  two feet stacked (no jump); 3 — 10 px of air between the day boxes and BACK TO WEEK (`shots-wp7`). Shots: Downloads\NEON\rescore\shots-wp7.

## GROUP 4 — COUNTS FROM TOMORROW for a same-day profile's held run
`api/daily.js#finishRun`: `review` (= held AND the day would have counted) now decides x/{pid} = 2, the answer's `held` and the `countsFrom`
— a SAME-DAY profile's held run writes x = 1 (`today` → 'new' → COUNTS FROM TOMORROW), answers no `held`, carries its `countsFrom`, and no
held row is written (the one-shot's row was already `review`-gated; a tries daily's row needs `dayCounts` — false for a same-day profile).
`raiseRun` takes the same `review`. FREEFALL's + SIDEWAYS' phones read "held" from their tries — now only with the answer's `held` too.
Proof: `daily-release.test.mjs` (a same-day profile's held HIGH RISE run: x = 1, `today` 'new', no held row — beside a control that would
count: x = 2, 'held', its row on the list) + `daily-rescore.test.mjs` GROUP 4 · two tests that pinned the old "held wins over a same-day
profile" updated to the owner's rule (weekly.test, highrise-anticheat.test).

## The red this pass met (NO RED IS EVER CARRIED)
- **`server.test.mjs` — 1 of 107 red BY ORDER, not from this change:** SIDEWAYS P6 › "inside 7 days: nothing swept". The cause: the case's
  KEEP sweeps EVERY player's `swrun/` rows; the smoke (run first on the same emulators) left SIDEWAYS rows, and one the case's moving test clock
  saw as 1–7 days old survived the case's own /admin list (which drops > 7 days only) and was swept at clock + 6 days. Proven: such a row
  planted → red on the old case with that exact message; green with the fix (the case clears `swrun/` at its start — it owns the node it
  sweeps). The cloud runs `server` first on fresh emulators: green there. Then 107 / 107 on the same used emulators.
- **GROUP 0's harbor FATAL** (above) — not reproduced in three runs; the harness now names a frozen page; handed to the next city pass.

## Tests (the Beelink — this pass's own emulators + its own `serve.mjs` (5173, the dailies' 5181–5183, a worktree's 5174), every one
## stopped at the end; logs + shots: Downloads\NEON\rescore)
- Unit `node tests/unit.mjs`: **3,846 / 3,846** (new: `daily-rescore` 16 · `week-points` +3).
- Browser: `e2e-week-points` **346 / 346** (section 4 new) · smoke **38 / 38** · `e2e-this-week` **79 / 79** · `e2e-daily` **176 / 176** (its own
  day) · `e2e-freefall-daily` ALL GREEN (72) · `e2e-sideways-daily` ALL OK (32) · harbor lobbyfix2's groups **101 / 101** (run 2; run 1 97 / 97 +
  the FATAL above; `leaver` alone 7 / 7 twice).
- Emulator suites: daily-release 13 (+1 GROUP 4) · daily-module 24 · daily-week 9 · daily-drop 16 · daily-freefall 12 · daily-glow 10 ·
  daily-highrise 11 · daily-jaywalk 9 · daily-sideways 10 · server **107 / 107** (106 first — the order red above). Rules: not run (no rules change).

## THE SUMMARY TABLE (the real runs of GROUP 1 through both curves — a TYPICAL run = the median, a GREAT run = the p90)
| daily | 100 mark: old → new | typical (median) old → new | great (p90) old → new | moved from Ben's starting numbers? |
| --- | --- | --- | --- | --- |
| THE PASSWORD | both doors in 2 → in 4–5 | 9 guesses: 72 → **60** | 7: 80 → 80 | no — the median lands 5 under the 65–70 band (see OPEN FOR BEN) |
| COAST CLEAR | 0:45 → **1:20** | a 3:28 clear: 54 → **70** | 1:27: 81 → 98 | no — 8 of 88 clears beat 1:20 (not "often"): 100 stays at 1:20 |
| THE DROP | 8:00 (the end) → **3:00** | 1:57: 48 → **68** | 2:19: 52 → 81 | set from the runs (the best 2:36; nobody at 100 yet) |
| JAYWALK | 300 lanes → 300 | 205: 81 → **69** | 277: 95 → 92 | no |
| HIGH RISE | 200 floors → 200 | 113: 73 → **67** | 160: 88 → 84 | **YES** — on the starting marks the median earned 52 (100 = 45 · 125 = 59): now 100 = 62 · 125 = 71 · 150 = 80 · 175 = 90 · 50 = 35 |
| FREEFALL | 180 floors → **210** | 158: 93 → **60** | 207: 100 → 98 | no (Ben's 210 stands; the last 10 days' median, 165, earns 65) |
| SIDEWAYS | 82 corners → **100** | 48: 60 → **66** | 79: 96 → 88 | set from the runs (12 runs — the best 95) |
| GLOW WORDS | the CAP (50 % of the grid) → **70 % of the CAP** | 20 % of the CAP: 44 → **66** | 43 %: 64 → 87 | set from the runs (18 runs — THE CAP re-check: the stored cap unchanged, the curve reads it) |
The mean a run earns (all 975 counted runs): PASSWORD 68 → 58 · COAST CLEAR 51 → 60 · DROP 47 → 66 · JAYWALK 74 → 60 · HIGH RISE 68 → 61 ·
FREEFALL 90 → 65 · SIDEWAYS 59 → 61 · GLOW 49 → 67. Runs at 100: FREEFALL 32 → 9, COAST CLEAR 0 → 8, PASSWORD 0 → 4, the rest ≤ 4.

## Calls made (overrule any)
- **THE DROP's 100 = 3:00** — "just above the group's best" (2:36, 129 runs) and Ben's own "3 minutes is an absolute struggle"; his guess of
  3:30–4:00 would leave the best run ever at ~83. One constant pair in `DROP_R1`.
- **SIDEWAYS (100 = 100 corners) + GLOW WORDS (100 = 70 % of the day's CAP)** rest on 12 and 18 runs — the January re-check is theirs most.
- **HIGH RISE moved** (the table above) — the one starting curve clearly out of line (the median 13–18 under the band).
- **THE PASSWORD + FREEFALL kept as Ben wrote them** though their medians land at 60 (5 under the band) — his explicit per-guess / per-floor
  marks, and FREEFALL's daily changes rules the same Monday ('magma2'). The one-line alternatives: OPEN FOR BEN.
- **The day line "WEDNESDAY · DROPPED 312 / 700"** is drawn as DROPPED (a small dim tag over the day's name) + the day's name + the number:
  on one line it overran a 390 phone with a 3-digit dropped day (THE FRESH-EYES REVIEW #1). Same words, stacked.
- **BACK TO WEEK sits where the drop line was, the day's line where the TOTAL was** — the two feet one size, so the sheet never moves.
- **"— / 100" in a day's view** on a daily that was on that day's list but not played (the spec's "/ 100" on every game; "—" = not played);
  a daily NOT on that day's list (a pair's other half) = "—" alone.
- **No day handed in = the newest curve** (only the sims call it so — every server caller hands the run's day in, tested).
- **CLAUDE.md:** one line (THE RESCORE — points by the run's own day; a re-tune = a new curve key from the next Monday): 37,360 bytes.

## THE FRESH-EYES REVIEW (a separate agent: the curves vs the table, the date switch, the sheet at 390 — its findings and what was done)
It compared the new file with HEAD's on pre-line days over ~12k scores (garbage included): 0 differences; every mark as the table; every
caller hands the day in; GROUP 4 right. 1. **A 3-digit dropped day's line overran 390** (the shots only had 2-digit ones) → **fixed** (the
stacked tag) + a new E2E week with 3-digit dropped days (`&wpbig=1`), every day's line checked at 375 / 390 / 430 (99 px to spare at 375).
2. THE DROP's 3:00 + the thin SIDEWAYS / GLOW samples → named above (OPEN FOR BEN). 3. Dead space under TOTAL on a week with no drop line →
**fixed** (the TOTAL at the foot of the shared cell). 4. Focus lost after BACK TO WEEK → **fixed** (back to its day box); `display: contents`
on the day slots → **fixed** (real list items). 5. Stale words (glow rules.js, the FREEFALL / SIDEWAYS labels, the GLOW comment, raiseRun's
default, docs/glow.md) → **fixed**. 6. "— / 100" → kept (the spec).

## OPEN FOR BEN
- **Before Monday (Dec 21, 4 am NY — the curves switch by themselves):** the summary table. Two medians land at 60, under the 65–70 band, kept
  as you wrote them: **THE PASSWORD** (the median run = 9 guesses; −8 a guess from 5 instead of −10 would put it at 68: 6 = 92 · 9 = 68 · 12 = 44)
  and **FREEFALL** (the median 158 floors; 150 = 62 · 180 = 80 would put it at 67). Say the word and either is a one-line add-on before Monday.
- **THE DROP's 100 at 3:00** (your guess was 3:30–4:00 — the group's best ever is 2:36).
- Not a rules change, nothing to publish.

## FOLLOW-UP (Dec 17, later — Ben's answers to OPEN FOR BEN; docs/games/plan.md "THE RESCORE answers")
- **The start:** the inbox — nothing addressed to this follow-up (the open entries are the next city pass's + HIGH RISE / JAYWALK's next
  passes'). The cloud: `gh run list` all green (THE RESCORE's 63bdc0ad: tests 50148539818 + deploy-watch; harbor skipped as tagged).
- **STEP 0:** Ben's answers appended to docs/games/plan.md (f4732b9e).
- **THE PASSWORD (`passwordR1`):** −8 a guess, not −10: both doors in 2–5 = 100 · 6 = 92 · 7 = 84 · 8 = 76 · 9 = 68 · 10 = 60 · 11 = 52 ·
  12 = 44. Unchanged: one door then locked out = 25 − 2 × (g − 1) (25 … 15), locked out at the first door = 10 — both under the worst
  two-door run (44).
- **FREEFALL (`FF_R1`):** the straight lines re-fit through 0 = 10 · 100 = 30 · 150 = 62 · 180 = 80 · 210 = 100 (100 "≈ 30" kept AT 30 — the
  line 100 → 150 now climbs 0.64 a floor, 150 → 180 0.6, 180 → 210 0.67: a better run never fewer points, 99 at most below 210).
- **Unchanged:** THE DROP (100 at 3:00), HIGH RISE (the pass's moved marks), every other row, `RESCORE_DAY` d20261221, every old day — the
  golden (`tests/fixtures/daily-points-old.json`, 2,202 old points) green UNTOUCHED.
- **Tests:** `daily-rescore.test.mjs` — the named points (PASSWORD 6 … 12, FREEFALL 0 / 100 / 150 / 180 / 210 / 260) + each real median now
  inside 65–70 (9 guesses → 68, 158 floors → 67). `freefall-magma.test.mjs`'s file pin of daily-points.js updated (its own words: the dailies
  chat's change). The file hashes rebuilt (THE CARRY).
- **THE SUMMARY TABLE's two rows again** (the same Dec 17 backup, the same counted runs — the old HEAD's rows reproduce the table above
  exactly: PASSWORD 60 / 80 / mean 58, FREEFALL 60 / 98 / mean 65):
| daily | 100 mark | typical (median) old → new | great (p90) old → new | mean old → new | runs at 100 old → new |
| --- | --- | --- | --- | --- | --- |
| THE PASSWORD | both doors in 4–5 | 9 guesses: 72 → **68** (was 60) | 7: 80 → **84** (was 80) | 68 → **65** (was 58) | 0 → 4 |
| FREEFALL | 210 floors | 158: 93 → **67** (was 60) | 207: 100 → **98** | 90 → **68** (was 65) | 32 → 9 |
- **A correction:** the table above says "all 975 counted runs" — the eight dailies' runs sum to **875** (224 + 133 + 129 + 136 + 126 + 97 +
  12 + 18); a typo in the count only, every row was measured on the same runs.
- **Tests (the Beelink — this follow-up's own emulators + its own `serve.mjs` 5173 / 5181 (DAILY_TEST) / 5182 (e2e-daily's set), every one
  stopped at the end; Ben's :5190 preview left running; logs: Downloads\NEON\rescore-followup\logs):** unit `node tests/unit.mjs` **3,846 /
  3,846** (the first run: 1 red — file-hashes, THE CARRY not yet re-built for daily-points.js; re-built, green) · smoke **38 / 38** ·
  `e2e-week-points` **346 / 346** · `e2e-this-week` **79 / 79** · `e2e-freefall-daily` ALL GREEN (72) · `e2e-daily` **176 / 176** · the
  emulator suites daily-release 13 · daily-module 24 · daily-week 9 · daily-drop 16 · daily-freefall 12 · daily-glow 10 · daily-highrise 11 ·
  daily-jaywalk 9 · daily-sideways 10 (114 / 114 — each file alone: run together in one `node --test` they wipe each other's profiles, 56 false
  `no_profile` reds, the harness's not the code's) · `/api` server **107 / 107**. Rules: not run (no rules change). RE-PUBLISH: NO.
- **Calls made:** FREEFALL's "100 ≈ 30" kept AT 30 (the brief's own mark; the line through it already monotone). The curve key stays `r1`
  (no stored day is on it yet — the switch is Dec 21; THE RESCORE's rule "a NEW key for a re-tune" is for a curve a stored day was scored on).
- **OPEN FOR BEN:** nothing new. The curves switch on by themselves Mon Dec 21, 4 am NY.

## SIDEWAYS RESTORE (Dec 18 — the owner's decisions: docs/games/plan.md "THE RESCORE — SIDEWAYS RESTORE")
**RE-PUBLISH: NO** (no rules change).
- **The start:** the inbox has nothing addressed to this pass (the open entries are for the next city pass and for the next HIGH RISE + JAYWALK
  passes). The cloud (`gh run list`): `tests` green on v13's push (50281600166) and deploy-watch green. The last real `harbor` run is red
  (50061926756, `lobbyfix2` › THE LEAVER ONCE, Dec 17): THE RESCORE's GROUP 0 above already covers it (fixed by 47ce10ba, confirmed locally
  101 / 101). It goes green on the next run tagged with the harbor tag (a city pass), so it is named here, not carried.
  THE LAB: `scripts/lab-export.mjs` against the live site found 242 marks and no FIX open (only the timestamp line moved, so it was not committed).
- **STEP 0:** the decisions appended to docs/games/plan.md (ab366c7f).
- **THE CURVE (`daily-points.js#SW_R1`):** back to THE RESCORE's marks EXACTLY (the array 5487c21f set): 100 corners = 100 · 75 = 86 · 50 = 68 ·
  25 = 40 · 0 = 10 (straight lines; 99 at most below 100; the row's `marks` words too). v13's bot curve (80 = 100 · 76 = 97 · 46 = 50) is
  withdrawn: it never scored a day. The key stays `r1` because no stored day is on it before Mon Dec 21. Every day before the line is
  unchanged: the golden (`tests/fixtures/daily-points-old.json`) stays green and UNTOUCHED.
- **THE POINTS FILE's OWNER:** a line at the top of `js/core/daily-points.js` + docs/cartridge.md ("THE DAILY REGISTRY") + one clause on
  CLAUDE.md's THE DAILIES line. docs/progression.md's SIDEWAYS row + docs/sideways.md "v13"'s DAILY POINTS paragraph now say the bot curve is withdrawn.
- **Tests:** `daily-rescore.test.mjs` checks SIDEWAYS' named points (0 / 25 / 50 / 75 / 100 / 160 → 10 / 40 / 68 / 86 / 100 / 100), the
  points between marks (12 / 46 / 62 / 80 / 90 / 99 → 24 / 64 / 77 / 89 / 94 / 99), 100 only at 100 corners, PERFECT only ranks, the real median
  48 → 66 + the p90 79 → 88, v13's marks gone, plus a new case for the owner line (the file's first line + docs/cartridge.md).
  `freefall-magma.test.mjs`'s file pin moved (FREEFALL's rows untouched). The file hashes were rebuilt (THE CARRY).
- **THE SUMMARY TABLE's SIDEWAYS row again** (the newest nightly backup, Dec 18 4:45 am: the SAME 12 counted runs THE RESCORE measured — 7
  players, days d20261214 + d20261216; v13 went live after it, so no v13 runs exist yet; the scratchpad script is not committed):
| SIDEWAYS | old (v12 rows) | v13's bot curve (withdrawn) | **restored** |
| --- | --- | --- | --- |
| typical (the median, 48 corners) | 60 | 53 | **66** |
| p75 (58) | 71 | 69 | **74** |
| great (the p90, 79) | 96 | 99 | **88** |
| the best (95) | 100 | 100 | **97** |
| the mean of the 12 runs | 59.1 | 56.9 | **61.3** |
| runs at 100 | — | 1 | **0** |
- **Local tests (the Beelink, this pass's own emulators + `serve.mjs` 5173 and a DAILY_TEST 5198; every one stopped by PID at the end,
  Ben's :5190 preview left running; logs: Downloads\NEON\sideways-restore\logs):** unit `node tests/unit.mjs` **3,878 / 3,878**. The first run
  had 1 red, `claude-md-size` › THE TRIM sections: the new CLAUDE.md clause named docs/cartridge.md on a TRIM line. Reworded and green.
  Emulator suites: daily-sideways 10 · daily-week 9 · daily-release 13 · daily-module 24 (each file alone). Smoke **38 / 38**.
  `e2e-sideways-daily` ALL OK (32). `e2e-week-points` **346 / 346**. `/api` server **107 / 107**. Rules: not run (no rules change).
- **Calls made:** the CLAUDE.md clause points to "its top line" (the file's own owner line), not the doc. A doc path on a TRIM line must
  hold a TRIM section (the test), and docs/cartridge.md has none.
- **OPEN FOR BEN:** nothing new. SIDEWAYS switches to these marks with every other daily on Mon Dec 21, 4 am NY. The real v13 runs are
  re-checked at the mid-January rescore.
