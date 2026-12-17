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
