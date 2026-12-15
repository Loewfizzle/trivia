# THE PASSWORD TIE-BREAK (Dec 15 2026 — a small fix pass, built on the Beelink)

**RE-PUBLISH: NO** (database.rules.json untouched — `dly/` is server-only, the rules' default deny).

The owner's rule: docs/games/plan.md "THE PASSWORD TIE-BREAK". The build: docs/password.md "THE TIE-BREAK". Commits: c76ecff9 (Step 0) · b4a2003d (the
build + the docs — the tagged push) · the close.

## The bug (a player, Dec 14)
EVERYONE · TODAY broke a tied score by the EARLIER finish of the day (`js/core/every.js#cmpRows`), so 9 guesses @ 4:14 played first ranked
above 9 guesses @ 3:09. THE PASSWORD's own rule (`logic.js#rankOf`) is fewer guesses, then the faster run — but the day's lists never saw the
time: the stored score (`dly/password/{day}/r/{pid}`) is the guesses alone. YOUR TABLE had a second copy of the order and SHARED the place.

## What changed
- **ONE compare — `js/core/tie-order.js`** (new, ~1 KB; `cmpTie` + `cmpRows`): the better score → the lower TIE TIME `t` (a row without one
  AFTER one with one) → the earlier finish `at` → the pid. `core/every.js` re-exports it; `daily/today-logic.js#tableFor` imports it (its own
  module so the title's preload gains 1 KB, not all of every.js).
- **The verified time:** `api/_lib/pw.js` `PW_DAILY.tie({ record, startedAt })` → `{ t, at }` from the server's two stamps (the start stamp
  `s/{pid}` → the record's finish stamp `e`); `logic.js#runTime` is the one rule (`scoreOf` uses it — the time the end screen shows).
- **EVERYONE · TODAY, SHOW ALL, the ticket's place:** the kept row is `{ k, s, t, at }`; `finishRun` / `raiseRun` hand the tie key to
  `addTop`. The row's `at` is the RUN's own end (not the finish call's clock) — a finish that lands late over a weak line ranks the same.
- **YOUR TABLE:** `today` sends `tie.password = { t, at }` (yours) and `friends[pid].password = { score, t, at }` (theirs — only once you have
  played); the list row says `tie: 1`; `tableFor` then gives DISTINCT places with the same compare. Both the DAILY screen's table and the
  friends page's YOUR TABLE card read `tableFor`.
- **THE REBUILD (step 4 — no owner step, nothing to run):** `api/_lib/every.js#ensureTop` rebuilds a tie daily's node the first time it reads
  one without the `tk` mark: every counting score (`r/` − `x/`) + each record's own time (`s/` + `p/`), sorted, cut, marked — `retieTop`, PURE,
  in one transaction (a row a finish put in meanwhile is kept). The first `today` / `every` / finish after the deploy puts TODAY right;
  yesterday's node (a run that crossed 4 am) the same when it is next written. Idempotent: twice = the same node. An older deploy's instance
  that rewrites the node drops the mark + the times → the next read rebuilds again.
- **Past the kept top** (`placePast`, a tie daily only): the ticket's place is the histogram's, never above the kept rows.

## Every place THE PASSWORD's place is worked out (step 3)
| view | where | now |
| --- | --- | --- |
| EVERYONE · TODAY + SHOW ALL | `api/daily.js` `every` → `ensureTop` → `everyView` | THE ONE ORDER (the kept rows) |
| the ticket's place ("2ND OF 5 PLAYERS") | `today.place` ← `placeIn(top)` | THE ONE ORDER; past the kept 50: the histogram's place, shared on one score (below) |
| EVERYONE's own row below the list | `daily.js` — `E.me.rank` or `today.place` | the same two |
| YOUR TABLE (SCORES → FRIENDS) | `today-logic.js#tableFor` | THE ONE ORDER (distinct places) |
| YOUR TABLE card (the friends page) | `friends-ui.js` → `tableFor` | the same |
| the end screen · the end sheet · the share card · SHARE TODAY | `password/view.js` · `daily/end-sheet.js` · `share.js` | show NO place (guesses + time only) — nothing to change |
| TOP n% OF EVERYONE · the bands · PENTHOUSE | `core/daily.js#standing` · `penthouseWinners` | the histogram: SHARED on a tie — the owner's call (a prize, not a place) |
| THIS WEEK · ALL TIME · THE BOARD's daily boards | points / averages | not a day's place — unchanged |
| /admin STATS → THE DAILIES | `api/admin.js#dailyWho` | newest first, never ranked |

**What still shares a place, plainly:** on a day with MORE than 50 counting finishers, a player OUTSIDE the kept 50 gets the ticket's place
from the histogram (scores only): everyone out there on the same score shares it. Resolving it needs every finisher's time on each `today`
call — a scan per request, which EVERYONE ON SCORES forbids. It is now at least never above the 50 listed runs.

## The other dailies (step 5 — checked, NOTHING changed)
| daily | `better` | the stored score | a tie on it |
| --- | --- | --- | --- |
| COAST CLEAR | low | whole seconds + 30 s a spot + the pause penalty (caught = 10000 + safe cells left) | none documented → the earlier finish |
| GLOW WORDS | high | points × 1e7 + words × 1e4 + the day's cap | points → words packed; then the earlier finish |
| THE DROP | high | tenths survived × 1000 + lines | time → lines packed; then the earlier finish |
| JAYWALK | high | lanes × 100000 + (99999 − tick) | lanes → the earlier tick packed |
| HIGH RISE | high | floors × 1e8 + perfects × 1e5 + (99999 − tick) | floors → perfects → the earlier tick packed |
| FREEFALL | high | floors × 1e5 + (99999 − tick) | floors → the earlier tick packed |
| SIDEWAYS | high | corners × 1e4 + perfects | corners → perfects packed; "a tie = posted first" = the earlier finish |

None carries a `tie` hook, so for them the compare is what it always was (score → earlier finish → pid) and YOUR TABLE still shares a place on
an equal score (no time is sent).

## GROUP 0 — the reds this pass met (NO RED IS EVER CARRIED)
- **The cloud:** green at the start (`gh run list`: tests + deploy-watch on 71a17648; harbor on 8db3c2b1). The inbox: nothing addressed to
  this pass; the FREEFALL chat's entry (two intermittent `e2e-freefall-match` reds) is theirs and still OPEN.
- **`e2e-daily` — 2 of 176 red, NOT from this change, date-bound since Dec 14:** "the REAL app: WAITING · 6 (the server's live list: 7)" and
  "THE SWEEP meter of 7". The cause: the suite's server runs with `DAILY_TEST_PAIR=off` (both halves of a pair every day), and the day
  SIDEWAYS' go-live date passed its list became SEVEN (password · coastclear · glow · sideways · highrise · freefall · the fake) — one more
  than any real day and than the phone's six rows (`today-logic.js#MAX_ROWS`). The fix (no check loosened): the suite plays ITS OWN DAY —
  `DAILY_TEST_SET` (test-only, `api/_lib/dailies.js#liveFor`), set by the suite, and the suite stops with the right command when its server
  lists anything else → docs/testing.md "THE PASSWORD TIE-BREAK".
- **`server.test.mjs` — 1 of 104 red BY ORDER, not from this change:** "CITY D: STATS → THE DAILIES … 10 !== 3". The case reads the first
  daily's last 7 days (Nov 9–15 on its fixed clock) and counted `password.test.mjs`'s runs of Nov 9–10 whenever that suite had run first on
  the same emulators (the cloud runs `server` first — green there). The fix: the case clears ITS week before it seeds it. Proof: the red
  order (password, then server) → 104 / 104.
- **The fresh-eyes review of the server diff** (a separate agent, the diff alone): ONE finding — the "never above the kept rows" floor past the
  top 50 would also have moved the OTHER dailies' ticket place (30TH → 51ST on a 60-finisher day): now a TIE daily only, the others exactly
  as before. Its hardening note taken (a rebuild keeps a kept row's time when its record gives none). The rest: no finding (the rebuild's
  races, the finish path, `today`, `tableFor`, old phones / an older instance).

## Calls made (overrule any)
- **The row's `at` for THE PASSWORD = the run's own finish stamp** (the record's `e`), not the moment the finish call landed — "the earlier
  finish of the day" is the run's, and the rebuild can only know the record's stamp.
- **The time is NOT capped** in the lists (`rankOf` caps it at 1e7 ms ≈ 2 h 47 min only to pack one number): a 3-hour run still beats a
  5-hour run on the same guesses.
- **A friend's `t` + `at` go to the phone with their score** (YOUR TABLE needs them for the same order). EVERYONE's public rows carry neither.
- **The compare in its own module** (`tie-order.js`) rather than importing every.js into the title's preload.
- **CLAUDE.md gets NO new line:** it stands 25 bytes under its 40 KB test ceiling (and over its 36 KB goal) — the rule lives in docs/password.md
  + docs/progression.md + docs/cartridge.md. A CLAUDE.md trim is its own housekeeping pass.

## Tests (the Beelink, this pass's own emulators + its own `serve.mjs 5195 --emu`, both stopped at the end; logs: Downloads\NEON\password-tiebreak\logs)
- Unit `node tests/unit.mjs`: **3718 / 3718** (the new `tests/password-tiebreak.test.mjs`: 9).
- The emulator suites, every `tests/integration/*.test.mjs`, one after another (22): rules 131 · server 104 · progression 10 · sightings 7 ·
  lab 2 · vault-2b 3 · vault-2c 3 · daily-module 24 · password 12 (+ THE PASSWORD TIE-BREAK case) · coastclear 17 · friends 11 ·
  holdem-server 22 · backup 2 · daily-drop 16 · daily-freefall 12 · daily-glow 10 · daily-highrise 11 · daily-jaywalk 9 · daily-release 12 ·
  daily-sideways 9 · daily-week 8 · share-card 5 — all green (server: 103 / 104 on the first run — the order red above — then 104 / 104).
- Browser: `e2e-password` 41 / 41 (twice) · `e2e-daily` 176 / 176 (174 / 176 on the first run — the date-bound red above) · smoke 38 / 38 (twice).
- No look changed (no screen, no CSS): no screenshot review; the harbor groups untouched (`index.html`'s boot preload gained the one new
  1 KB module, `js/core/tie-order.js` — `tests/boot-preload.test.mjs` + `boot-budget` green).

## OPEN FOR BEN
- **A SEVENTH live daily would break the phone's counts:** TODAY draws every ticket the server lists, but the dock's count, the GAUNTLET
  meter and SHARE TODAY stop at six rows (`MAX_ROWS`) — with seven the phone would say GAUNTLET CLEARED one daily early. No real day has more
  than five today (THE PAIRS keep it there), so nothing is wrong live; the next NEW daily needs the call (seven rows, or a third pair).
- **Show the time on a tied row?** EVERYONE and YOUR TABLE show "9 GUESSES" on both rows — the order is right now, but a player can't SEE why
  one 9 is above the other. "9 GUESSES · 3:09" on THE PASSWORD's rows would say it (the server already has the time). A look change on the
  slim cards → your call; not built.
- **COAST CLEAR ties on whole seconds:** its score is whole seconds (+ the penalties), so two 2:41s tie and the earlier finish wins; its doc
  names no other rule, so nothing changed. Say if the exact time should decide there too (the same `tie` hook would do it).
- **Still OPEN for its own chat (not this pass's):** the FREEFALL chat's inbox entry — two intermittent `e2e-freefall-match` reds.

## The close
The tagged push b4a2003d: the cloud run is green (tests' six jobs — the five unit shards + rules / /api / smoke; the deploy watch), live at b4a2003
(`/api/log`). NOT MEASURED on the live site: the rebuild itself (it needs a signed-in call — the owner's look at SCORES → THE PASSWORD is the check).
