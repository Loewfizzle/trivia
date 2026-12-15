# THE PLAYERS' PASS — the dailies (Dec 15 2026 — built on the Beelink)

**RE-PUBLISH: NO** (database.rules.json untouched — `dly/`, `week/`, `pstats/` are server-only, the rules' default deny).

The owner's decisions: docs/games/plan.md "THE PLAYERS' PASS". The build: docs/progression.md "THE POINTS BREAKDOWN" + "EVERYONE ON SCORES" ·
docs/password.md "THE TIE-BREAK" · docs/coastclear.md "THE TIE-BREAK" · docs/cartridge.md (`tie` / `tieData` / `tieShow`). Commits: f609600c
(Step 0) · b96b7cea (Group 1) · 7e84a3e9 (Group 2) · 6d10e893 (Group 3) · 5dbf2481 + 091d1b92 (Group 4 + the review's fixes) · the tagged push.

## GROUP 0 — the start
- **The cloud:** green (`gh run list` — tests + deploy-watch on b4a2003d; the docs-only close 46a9c1aa skipped, as it should).
- **The inbox:** nothing addressed to this pass. Two of THE PASSWORD TIE-BREAK's OPEN FOR BEN items were this pass's owner calls (the time on
  every row; COAST CLEAR's exact time) — built here. A new entry arrived mid-pass (10:26 am — the city chat → THE NEXT CITY PASS: two rules
  refused on the Chromebook): a city red, not this pass's — left OPEN for its pass.
- **THE LAB FEEDS EVERY PASS:** `scripts/lab-export.mjs` against the live site — 242 marks, no FIX open: nothing to build (the export's timestamp
  line not committed).

## GROUP 1 — THE POINTS BREAKDOWN
- **The tap:** every row of THE RACE — SCORES → THIS WEEK and THE BOARD's RACE tab in the app, YOUR row too — opens THE SHEET
  (`js/daily/week-points.js`, lazy at the tap; `week-tab.js#pointsOpener` on the RACE rows only). The sheet's own slim card opens the player's
  page (the row's old tap, one step in). /board (public, no sign-in) and a phone with no profile: the rows open nothing (`board/view.js` `points`).
- **The sheet, top to bottom:** the slim card (drawn at once from the row's face) → one row per daily in the tickets' order (its mark, its name in
  its ticket's ink, its points over the WHOLE week — dropped days in — or "—") → MON–SUN (the day totals, the dropped days dimmed + struck, a day
  without points empty) → "2 LOWEST DAYS DROPPED −163" (none with ≤ 5 days) → TOTAL = THE RACE's row.
- **The server sends every number:** `POST /api/daily { action: 'weekPoints', id? | pid? }` → `api/_lib/week.js#pointsView` → the pure
  `js/core/week-points.js#pointsOf(dp, wk, { games })` over the SAME stats THE RACE is written from (`pstats/{pid}/dp`, one snapshot); the daily
  rows = the points each finish stored (`dailyPoints`), never re-scored; the days + the counted ones = `weekly.js#raceDays` / `raceTotal`.
  `addsUp` = THE RULE CHECK. Rows: `api/daily.js#weekDailies` (every daily on a ticket some day this week up to today + both halves of a live pair).
- **Privacy:** a stranger only by the RACE row's BOARD id, and only a row a phone can be shown (the top 10 + the hidden-profile margin, DON'T COUNT
  out); a friend by YOUR TABLE's pid (only one of YOUR friends); you by nothing. The answer never carries a pid. The call budget = `week`'s.
- **THE COPY HEALS:** a RACE copy behind the stats is written again from them (re-read right before the write); a copy ahead is never touched.

## GROUP 2 — "· FRIEND" OFF THE DAILY BOARDS
The words had already left the plate (THE TWO GIFTS PASS, Dec 10 — the live `vault/strip.js` checked: no "· FRIEND"), but every dailies list
still passed a `friend` option. Now the option is out of `vault/strip.js#stripEl` + `ui/strip-board.js#stripFor` and every caller (SCORES'
EVERYONE / SHOW ALL / ALL TIME / YOUR TABLE / the time boards, THIS WEEK, the end board); the stale comments say so. The whole repo grepped: no
other screen builds a "· FRIEND" line. Guards: `tests/friend-mark.test.mjs` (red on the old code, green now) + `e2e-week-points.mjs` section 0
(every list's sub-lines, FRIENDS box on and off).

## GROUP 3 — THE TIES, SHOWN AND EXACT
- **THE PASSWORD:** every row on EVERYONE, SHOW ALL and YOUR TABLE reads "9 GUESSES · 3:09" (`meta.js#rowLine` / `#rowClock` — m:ss, h:mm:ss
  past an hour, the end screen's rounding); a lockout "LOCKED OUT · 3:09". The time rides only once the viewer has played (`everyView`'s
  `played` block; `PW_DAILY.tieShow`); YOUR row past the kept top takes `today.tie`. One line under the card at 375 / 390 / 430 next to
  MAXIMILIANOS (checked).
- **COAST CLEAR:** a TIE DAILY now. `CC_DAILY.tie` replays the record on the day's board (`tieData: true`) → `t` = `logic.js#tieMsOf` = the clock
  in ms + 30 s a spot + 15 s a pause (the very total the score rounds — a lower time never scores worse), `at` = the run's own end. Stored in the
  day's kept row beside `s`; the board handed in at every call site (finish, raise, `today` yours + friends', THE REBUILD). Today's kept rows
  rebuild ONCE from the records at the first read after the deploy (the node has no `tk` mark) — idempotent. YOUR TABLE gives distinct places.

## GROUP 4 — THE DOCS
docs/progression.md (THE POINTS BREAKDOWN; WHO IS LISTED: from the FIRST counted daily; the FRIEND mark) · docs/profiles.md (THE FLOOR is THE
BOARD's, never the dailies' lists) · CLAUDE.md's line ("3rd COUNTED PLAY (dailies: the 1st)" — +16 bytes, under the 40 KB ceiling) ·
docs/password.md · docs/coastclear.md · docs/cartridge.md · docs/data-model.md · docs/testing.md · ROADMAP.md · docs/roadmap-history.md.

## THE FRESH-EYES REVIEW (a separate agent: the screenshots + the server diff — no blocking bug; its findings and what was done)
1. The heal read `dp/d` + `dp/w/{wk}` apart (a day newer than its week could be written into the copy) → ONE snapshot (`pstats/{pid}/dp`) + the
   copy re-read right before a heal. **Fixed.**
2. `forgetWeek` left the id map (a player who just joined the race → 404 for 15 s) → cleared with it + read again once on a miss. **Fixed.**
3. Any board id in the whole race could be asked (a stranger's days below the shown rows) → only rows a phone can be shown. **Fixed** (a test:
   25 players ahead → refused; gone → answered).
4. A COAST CLEAR rebuild whose board failed to load would MARK the node untimed for good → never marks without its data. **Fixed.** (Its other
   note — during the deploy overlap an OLD instance's finish writes an untimed COAST CLEAR row into a marked node, sorting after its timed equals
   for that day — one short window, left as it is.)
5. Caught runs on the same safe cells left: the run caught SOONER ranks higher → named below (OPEN FOR BEN).
6. The sheet's week from a cached list across Monday 4 am → the answer's own week wins; a 404 says "Not in this week's race any more". **Fixed.**
7. Eight dailies (both halves of both pairs) at 375×667 → tighter rows (40 px — display rows, not taps), 11 px day labels; the E2E checks the
   tallest sheet (eight dailies + the drop line) there: the TOTAL in view, nothing to scroll. **Fixed.**
8. The 10 px day labels → 11 px. **Fixed.**

## Calls made (overrule any)
- **THE SHEET is dark in both looks** (THE SHELL), so the daily names use the BRIGHT ticket ink by day too — the ticket pop-up's precedent
  (`daily/end-sheet.js`); the brief's "day darkened" ink is for the cream tickets, and would be dark-on-dark here. Every ink ≥ 4.5 : 1, checked.
- **Equal day totals → the LATER day is the one dropped** (the total is the same either way).
- **The sheet's card opens the player's page** (that was the row's tap; it stays one step in). The champion banner + each daily's week rows
  keep their tap = the player's page.
- **/board (public, no sign-in) has no breakdown** — no signed-in call to make; its RACE rows stay read-only as before.
- **A stranger's sheet only for the rows a phone can be shown** (the review's #3) — tighter than "any board id".
- **The server's `f` (friend) mark stays in the `every` / `week` answers** — tests read it and it costs nothing; the card draws nothing from it.
- **COAST CLEAR's rows show no time** (`tieShow` is THE PASSWORD's alone) — its result line is a time already.
- **A caught COAST CLEAR run's tie goes to the same exact time** (one rule) — see OPEN FOR BEN.
- **CLAUDE.md:** no new standing-rule line (25 bytes of room); the one wrong line fixed in place.

## The red this pass met (NO RED IS EVER CARRIED)
- **`server.test.mjs` — 1 of 104 red BY ORDER, not from this change:** "THE SMOKE FIX — THE TRUE RUN's PROOF … [32, 32, 2, 37] ≠ [33, 33, 2, 37]".
  The cause: `progression.test.mjs`'s OUTAGE BUTTON case marks **Nov 11 2026** as an outage (`streak/outage/d20261111`) and leaves it; the SMOKE FIX
  case's fixture run spans Nov 8 → Dec 10, so on shared emulators where progression ran FIRST (here: the suites in name order) that day is stepped
  over — 33 → 32. The cloud runs `server` first: green there. The fix (no check loosened): the SMOKE FIX case owns the outage list it reads —
  cleared at its start (it marks its own outage day later, as before). Proof in the red order: progression (leaves `d20261111`) → server 104 / 104.
- **Two checks that pinned the OLD behaviour the owner changed** (updated on purpose, not loosened): `jaywalk-solo.test.mjs` pinned the end
  board's `stripFor(…, { friend: false })` (the option is gone); `e2e-daily.mjs` expected EVERYONE's rows "2 GUESSES" (now "2 GUESSES · 0:04" —
  the real app on the emulators, the server's own run time); `password.test.mjs` asserted a public row carries no `t` (now it carries the run
  time, never `at` / a pid).

## Tests (the Beelink — this pass's own emulators + its own `serve.mjs 5195`, both stopped at the end; logs + shots: Downloads\NEON\players-pass)
- Unit `node tests/unit.mjs`: **3731 / 3731** (new: `week-points` 6 · `friend-mark` 2 · `coastclear-tiebreak` 4 · `password-tiebreak` +1).
- Browser, on FRESH emulators first: `e2e-daily` **176 / 176** (its own day — `DAILY_TEST_SET`) · `e2e-password` **41 / 41** · `e2e-this-week`
  **79 / 79** · `e2e-week-points` **168 / 168** (new) · smoke **38 / 38** (a plain `--emu` server).
- The emulator suites, one after another (22): backup 2 · coastclear 18 · daily-drop 16 · daily-freefall 12 · daily-glow 10 · daily-highrise 11 ·
  daily-jaywalk 9 · daily-module 24 · daily-release 12 · daily-sideways 9 · daily-week 9 · friends 11 · holdem-server 22 · lab 2 · password 12 ·
  progression 10 · rules 131 · server 104 (103 on the first run — the order red above, fixed; then 104 in the red order) · share-card 5 ·
  sightings 7 · vault-2b 3 · vault-2c 3.
- The look: three refine passes at 375 / 390 / 402 / 430 / 1440, night + day (shots-r1 → r3 → r5 → `shots`): the first build; the drop line's
  words up to 12 px; the review's eight-dailies fit (tighter rows, 11 px day labels). The harbor groups: not run — this pass touched no city
  module (the slim card builders lost an option no list used); the push is tagged for the tests, not the harbor.

## OPEN FOR BEN
- **A caught COAST CLEAR tie** (two runs caught with the same safe cells left): it now goes to the run caught SOONER (the same exact-time rule
  as a clear). Say if a caught tie should go the other way (the longer survival) or stay "the earlier finish".
- **CLAUDE.md is 6 bytes under its 40 KB ceiling** (40,954): no line was added for THE POINTS BREAKDOWN's standing rule ("the phone computes
  nothing — `week-points.js#pointsOf`, a stranger only by a shown row's board id"); it lives in docs/progression.md. A trim pass is due.
- **Not this pass's, still OPEN for their chats:** the city chat's 10:26 am entry (two rules refused on the Chromebook) and the FREEFALL chat's
  (two intermittent `e2e-freefall-match` reds).

## The close
The tagged push 53401aa4: the cloud run is green (tests — the five unit shards + rules / `/api` / smoke; the deploy watch), live at 53401aa
(`/api/log`). NOT MEASURED on the live site: the sheet with real players' weeks and COAST CLEAR's one-time rebuild of today's rows (both need a
signed-in phone — the owner's look at SCORES → THIS WEEK → a RACE row, and SCORES → COAST CLEAR, is the check). This pass's own emulators and its
`serve.mjs 5195` were stopped; the plain 5190 preview server is left up for the links.
