# FREEFALL DAILY A — THE DAILY ITSELF (server + run; ships HIDDEN) — Nov 28 2026

The owner's decisions: `docs/games/plan.md` "THE FREEFALL DAILY" + "THE DAILIES — THE GAUNTLET + PERFECT WEEK" (Step 0, 12d56a60). The area's
doc: `docs/freefall.md` "THE DAILY". The template: HIGH RISE DAILY A (the HELD RUN in legs) + JAYWALK J3 (THREE TRIES ALL DAY). The row
`config.js#DAILIES.freefall` ships `on: false` — nothing of it is reachable on the live site; on the emulators it opens with
`DAILY_TEST=1 DAILY_TEST_OFF=freefall`. The inbox: no entry addressed to this pass (read at the start, after each group's commit, before the
final tests). The lab export (226 marks): no open FIX.

**RE-PUBLISH: YES — `Downloads\NEON\database.rules.nov28-ff-daily.json`** (the new `dly/freefall/$day/w/$uid/$try/$leg`, + every earlier
unpublished path still pending: FREEFALL F4A / FIX C's `rooms/{CODE}/ff` + `rs` + `pt`, `profiles/{pid}/.read`, `pfr/{pid}/.read`, the Nov 22
fix pass's `rooms/.read` + `rooms/{CODE}/.write`). Any time after the deploy: the daily is OFF, nothing live writes there. The ack:
`tests/fixtures/rules-live.ack.json`.

## THE HOTFIX (found first — a LIVE bug, before Step 0)
The JAYWALK ANTI-CHEAT PASS (682da3cf, deployed with 6085aca0) gave JAYWALK's daily cart a hook `held({ record })` — but `held` is THE HELD
RUN's FLAG (`HIGHRISE_DAILY.held: true`). `api/daily.js#finishRun` called `cart.held({ record })` → `true({ record })`: **every HIGH RISE daily
FINISH threw** (a 500, "cart.held is not a function" — `daily-highrise.test` crashed 3 cases on 6085aca0), and JAYWALK's `today` settle took
the held branch (a later try closed there never raised the day). The hook is `heldDay` now (9aaa1c0c). Guard: `tests/daily-held-flag.test.mjs`.
`daily-jaywalk.test` also turns THE HOLD + THE COPYCAT off on the emulators (its bots are the greedy script — every other JAYWALK suite does).
**The hotfix's own push with the deploy tag was refused by the session's permission check** — it ships with this pass's final push (the HIGH
RISE daily's finishes 500 on the live site until then).

## WHAT WAS BUILT
- **G1 — THE ENGINE's DAILY MODE + THE PAUSE** (c581e0d9): `MODES.daily.holds` 0 → 3 + `roomHolds` 3 (THE ROOM WINS' free ones — `engine.js#hold
  (room)`, `run.rh` / `rt`, the log's hold may say `r: 1`, `logProblem` counts them apart; solo + match untouched). **`js/games/freefall/legs.js`**
  (PURE — the phone, the server, the tests): THE HELD TRY = LEGS (HIGH RISE's method on FREEFALL's own clock + log): each leg's chunks in LOCAL
  ticks + angles from where it began (`packLeg`), every leg through `proof.js#clockProblem` on its own clock — a hold COUNTS only when its chunk
  (with every move before it) landed within 2 s (THE PAUSE GAP); else the try is cut there. `logOf` · `judgeTry` · `standAfter` (EXACT RESUME)
  · `resumeProblem` · `ffScore` (floors, then the earlier tick). An EMPTY leg (hidden in its 3 · 2 · 1) goes on at its own start.
- **G2 — THE SERVER HALF** (80896e2c): `api/_lib/freefall-daily.js` (`SERVER_CARTS.freefall`) + the pure `api/_lib/freefall-tries.js` —
  START = a RESUME / the try ENDED + scored / a fresh try (a 4th → 409); FINISH; THE ROOM WINS (`pause { room }`); `today` + THE DAY'S CLOSE;
  THE PRUNE; THE HOLD (`ffTooPerfect` → `hh`: a non-counting finish, XP paid, /admin's HELD LIST row `bd: 'freefall-daily'`). `api/daily.js`
  stays game-agnostic (a tries START that ENDS the try in flight answers `{ ended, fin }`; a cart's `heldRow`; **AN HONEST TRY ALWAYS WINS THE
  DAY** — `swap` + `raiseRun({ first })`: a held day's claim replaced by the honest try, into the histogram ONCE, its FULL points — it also fixes
  JAYWALK's daily, where a held first try left the honest raise moving a bucket that was never counted, with no points). **PERFECT WEEK = 5
  SWEEPS in one Mon–Sun week** (`progress.js#sweepWeek` — `dl.wk` / `dl.wb`; the old 7-in-a-row still holds the card for who reached it).
  Rows: config.js (on: false, tries 3, allDay, holds 3, floors, order 6), the ORANGE ink, DAILY BEST, the points, `metas.js` scoreLine.
- **G3 — THE RULES + THE PRUNE** (80896e2c): `dly/freefall/$day/w/$uid/$try/$leg` — own uid, append-only server-stamped chunks (FREEFALL's
  packed-log alphabet), nothing before go / past z / after e, tries 0–2, legs 0–6, go / z / p / x server-only, never read. `rules.test.mjs` +1
  (108 / 108). THE PRUNE: the leg nodes past 7 days, once (`pr`).
- **G4 — THE PHONE's RUN PATH** (1c12a7ce): `js/games/freefall/daily-run.js` (`js/screens/daily.js#DAILY_RUNS.freefall`; never the cartridge —
  FREEFALL's preload graph 608 of 610 KB, NOT raised). The stage gained (additive): `heldWait`, `resumeAt`, `adoptHeld`, `holdNow(room)`, the
  count capped at 3. THE ROOM WINS on a `tries` daily whose row says `holds` = a held try (RESUME), never ended. The ticket: a floors daily's last
  try in FLOORS; a paused try = RESUME.
- **G5 — TESTS**: `tests/freefall-daily.test.mjs` (9) · `tests/freefall-daily-server.test.mjs` (7) · `tests/daily-held-flag.test.mjs` (2) ·
  `tests/integration/daily-freefall.test.mjs` (10 — /api) · `rules.test.mjs` "FREEFALL DAILY A" · `tests/integration/e2e-freefall-daily.mjs`.

## THE FRESH-EYES REVIEW (a cold read of G1–G4 + the run screens — fe17faaa fixed every finding)
- **HIGH 1 — an EMPTY leg ended the try** (hidden / left in a 3 · 2 · 1, a START whose answer was lost: nothing on the leg) → `legs.js#logOf`: an
  empty leg = the run held at its start (the next START spends a hold — the doc's rule, now real); one between two legs passes through.
- **HIGH 2 — the way back could open a FRESH try** (the held try closed meanwhile by `today`, or the day turned) and the next drag burned it →
  the way back sends `resume: 1`; the server answers that try's end card and opens nothing.
- **HIGH 3 — the PAUSED cover stuck** after a try the server ended (`resuming` never reset) → reset in every ending branch + TRY AGAIN.
- MED: a writer bound to ITS leg (an old retry never wrote on the next leg) + its base from the server's log · a held→honest day joins EVERYONE
  ON SCORES · the swap = ONE winner (a transaction takes x away) · a leg's GO taken right before its write (a slow START ate the 3 · 2 · 1).
- LOW: FINISH after the last chunk · adopt when the hold was the room's · a late hold's card = NOT PAUSED · a refused try scores 0 · the close
  re-checks the legs. Left: PERFECT WEEK's card flavour line (DAILY B).
- **THE RACE the new /api case found**: two FINISHes in ONE warm instance — `closeLeg`'s transaction wrote `{ x, e }` (no chunks) optimistically
  on a cold cache and the OTHER call read it: an empty log, 0 floors → `applyLocally: false` (FREEFALL's + HIGH RISE's same `closeLeg`).

## THE VISUAL REVIEW (Downloads/NEON/freefall-daily-a/ — r1, r2, final/ffd)
- Refine 1: the end card had no ground (its text invisible over the tower) → HIGH RISE's dark card in the ticket's orange (`css/daily.css
  .dy-ff-end`); the try line sat on the opening's hint → lifted clear of it.
- Refine 2: by day the ‹ was navy on the dark PAUSED cover → white there; the line repeated the cover's own PAUSES LEFT → TRY n OF 3 only.
- Refine 3 (the final run's shots): both confirmed; 390 / 402 / 430 / 1440 in both looks.

## THE POINTS CAP — FROM THE BOT
The human-paced bot (`bot.js` 'human' — a 200 ms reaction, a turn a second) on 120 sealed daily towers: **p10 104 · median 145 · p90 179
floors**; THE BOTTOM (200) 5 / 120 (4 %); every other end on red. The median is well under 200 → **the cap = the p90 → 180** (= 100 points):
FLOOR + 90 × (floors / 180)^0.6 — 50 → 51 · 100 → 73 · 145 → 89 · 179 → 99. (The other bots for reference: sloppy 44 / 64 / 94 · good 88 /
134 / 157 · great 165 / 200 / 200 — 91 of 120 at THE BOTTOM.)

## THE CALLS I NAMED (obvious / established-pattern — yours to overrule)
1. **A hold counts by FREEFALL's own PAUSE GAP** (its chunk within 2 s of the hold) — the owner's "the moves before it reached the server within
   2 s"; the server never picks the hold's tick itself (HIGH RISE does: its slab re-enters — FREEFALL's ball is mid-flight). A hold whose chunk
   was late or lost = the try ENDS there, scored as it stands (a CUT, FREEFALL's rule). The bound on a rewind: ≤ 2 s of play, 3 a try.
2. **A hide during a 3 · 2 · 1 = a hold spent** (nothing played; the next leg goes on at the same tick) — HIGH RISE's "a hide in the count".
3. **START on a try that can't come back shows its END CARD** (the server's floors + why) — it never opens the next try by itself; TRY AGAIN does.
4. **No time limit on a held try** (HIGH RISE's daily: until the day's 4 am) — THE HOLD watches the result; the solo's 10-minute HOLD_MAX is the
   room proof's.
5. **A daily try writes no YOUR BEST / cards** (HIGH RISE DAILY A's call 9) — so a held daily try's /admin RELEASE writes nothing either.
6. **The first leg's 3 · 2 · 1 + GO on THE GL HUD's match count; a resume counts on the stage's own PAUSED cover** (its PAUSES LEFT).
7. A drag in leg 0's 3 · 2 · 1 is kept (owed, ≤ 8 ticks of MAX SPIN — the match's own rule); a resume's count takes no input (held).
8. LEAD 3 s for every leg's GO (the count capped at 3 on the cover).

## OPEN FOR BEN
1. **RE-PUBLISH THE RULES** — `Downloads\NEON\database.rules.nov28-ff-daily.json` (Firebase console → Realtime Database → Rules).
2. **THE HOTFIX's deploy** — the HIGH RISE daily's FINISH 500s live until this push deploys (my own deploy push was refused by the permission
   check mid-pass).
3. **THE GAUNTLET on a day whose FIRST finished try was HELD** (THE HOLD): the honest later try now wins the day (the score, the histogram, the
   points, DAILY BEST), but that day's THE GAUNTLET / DAILY BREAD counters stay unwritten (the day's one step ran at the held try, non-counting) —
   rare (no sim bot is ever held); the same in JAYWALK's daily.
4. **The day orange #e0661c sits 77 from JAYWALK's day red** by the recolour test's measure (it wants > 85) — held open in
   `tests/highrise-daily-b.test.mjs` for DAILY B / the dailies chat.
5. PERFECT WEEK's card flavour line still says "Seven days. Every daily. Not one missed." (the achievement's line is reworded: "Every daily on
   five days of one week.") — DAILY B's, with the GAUNTLET rename.

## THE FINAL RUN (the Beelink; fresh emulators; `DAILY_TEST=1 node scripts/serve.mjs 5173 --emu` + `DAILY_TEST=1 DAILY_TEST_OFF=freefall … 5174 --emu`)
- unit 2,912 / 2,912 (+ freefall-daily 10 · freefall-daily-server 7 · daily-held-flag 2) · rules 108 / 108 · /api: daily-freefall 11 · daily-highrise 8 ·
  daily-jaywalk 8 · daily-drop 15 · daily-module 24 · coastclear 17 · password 11 · progression 10 · server 79 / 80 beside the daily suites (the
  STATS count off by their leftover day data — HIGH RISE DAILY A's same note; green alone) · backup 2 · share-card 5
- e2e-daily 153 / 153 (FIRST) · wk-press 47 / 47 · e2e-freefall-daily ALL GREEN (45) · e2e-jaywalk-daily-run 69 / 69 · e2e-highrise-daily ALL
  GREEN · e2e-highrise-daily-b 16 / 16 · e2e-taps 31 / 31 · smoke 27 / 27
- every game once (FAST): freefall 61 / 61 · freefall-match 123 / 123 · prism 68 / 68 · overclock (oc-new) 75 / 75 · holdem 25 / 25 · jaywalk
  123 / 123 · jaywalk-match 124 / 124 + highrise-match 35 / 35 (both red only beside a second browser server — green alone)
- **Red, not this pass's** (named for their games' next passes — the inbox): e2e-highrise 106 / 107 — FRIENDS ONLY with 0 friends expects no
  note, the end board now writes "NO RUNS ON THE BOARD YET" on fresh emulators (THE FREEFALL CITY PASS's `ui/end-board.js` — untouched here) ·
  e2e-jaywalk-daily (the OLD test page) — its START refused `old_version` since JAYWALK's v1 grace ended Nov 27 (the page sends no course
  version; DATE-BOUND — the real screens' e2e-jaywalk-daily-run is green).
- Budgets: FREEFALL 608 of 610 KB (NOT raised — the run module outside the graph); THE BOOT green; CLAUDE.md 37.4 KB.
- Not run: the harbor groups (no city file touched — the dailies screen's DAILY_RUNS line + THE ROOM WINS' held branch + the ticket's floors /
  RESUME only).
- Every server this pass started is stopped (the emulators, serve.mjs :5173 + :5174); Ben's :5190 untouched.
