# HIGH RISE — THE TWIST REPEAT FIX (Dec 21 2026)

The brief: the owner (Dec 20, through the city chat — the Dec 20 5:32 pm inbox entry's OPEN question): never the same twist on two HIGH RISE
dailies in a row. Must be live before Thu Dec 24, 4 am New York. The owner's rule: `docs/games/plan.md` "HIGH RISE — THE TWIST REPEAT FIX"
(STEP 0, a3cf11b0). The rule in full: `docs/highrise.md` "FUN PASS A" (its THE TWIST REPEAT FIX paragraph).

**RE-PUBLISH: NO** — no rules change.

## OPEN FOR BEN
1. **RE-PUBLISH: NO** (no rules change).
2. **Nothing to decide.** Your rule is built as written: Tue Dec 22 keeps GOLD FLOORS, Thu Dec 24 is now NIGHT SHIFT (it was GOLD FLOORS again). The next
   10 HIGH RISE days are listed below.
3. **MONDAY'S NOTICE (yours to say):** your Dec 20 line ended "A new one each time." CITY FIX PASS 1 cut those words because they were not true.
   Now they are. I left the notice alone: it has been showing since 4 am today, and the shorter line is still true. Say the word and the next pass
   puts your four words back (its id stays, so phones that already saw it won't see it again).
4. **A named residual (low):** the twist walk reads the PAIR's schedule (`alt-pairs.js`), not whether BREACH is switched on. If BREACH were ever turned
   OFF, the server would give HIGH RISE every day while the walk still counts only HIGH RISE's own days. A former BREACH day would then play its
   unused draw: different from the HIGH RISE day before it, but the HIGH RISE day after it could repeat it. Reading the switch would put a database
   value inside a PURE function the judge replays, so I left it.

## THE CAUSE
FUN PASS A's `logic.js#dayTwist` walked every CALENDAR day from TWIST_DAY (Mon Dec 21) and re-drew a day's twist only when it matched
YESTERDAY's. From Mon Dec 21 HIGH RISE plays every OTHER day (BREACH first — `js/core/alt-pairs.js`), so yesterday is a BREACH day and two
HIGH RISE dailies running could share a twist: Tue Dec 22 + Thu Dec 24 were both GOLD FLOORS, Sat Dec 26 + Mon Dec 28 both NIGHT SHIFT.

## THE FIX (`js/games/highrise/logic.js#dayTwist`)
- **TWIST_REPEAT_DAY = d20261223** (Wed Dec 23). Every day BEFORE it answers FUN PASS A's twist to the byte (the old calendar walk, kept as
  `calendarTwist`) — Mon Dec 21 WIDE LOAD (a BREACH day: unused), Tue Dec 22 GOLD FLOORS (the owner: it may keep its twist). The first day not yet
  started at the deploy would have been Tue Dec 22; the cut is a day later on purpose, so Dec 22's twist (already on the phones' tickets at
  tomorrow's turn) never moves. Wed Dec 23 is a BREACH day, so **the first HIGH RISE day that changes is Thu Dec 24**.
- From it the walk counts ONLY the days HIGH RISE plays by its pair (`alt-pairs.js#altPlays` — `false` = a BREACH day; `null` = not paired or
  before the switch: every day plays, as before). Each HIGH RISE day's draw is FUN PASS A's (the day number's own hash), re-drawn among the
  other two when it would repeat the PREVIOUS HIGH RISE DAY's. The chain starts from the last HIGH RISE day before the cut (Tue Dec 22's GOLD).
- **A BREACH DAY still answers a twist** — the draw it WOULD get against the previous HIGH RISE day, never counted by the next one (UNUSED). Named:
  the callers expect a twist on every day from TWIST_DAY (`held.js#dayRules` → `TWISTS[dayTwist(day)]` is the server's rule row — '' would make it
  undefined); the ticket names a twist only for the day's LIVE games (`api/daily.js#twOf` loops `games`), so a BREACH day shows none.
- **ONE function:** the phone (the ticket's `tw`, the start card `daily-run.js`, the share `daily-share.js`), the server (`today`, the judge's
  replay, the share inputs — `api/_lib/highrise-daily.js#dayRs` → `held.js#dayRules`), `core/match-report.js` and `held.js` all read
  `logic.js#dayTwist`; the draw's hash key lives in that file only (tested).
- **Cheap:** a walk from Dec 23 — one hash + one day key a day, ~365 steps a year; a one-entry memo (the server reads one day's row several times a
  request). The server's day is always today's or yesterday's (DFIX1), never a caller's far-future key.
- Imports: `logic.js` now reads `core/alt-pairs.js` (+ `core/week.js`, both PURE, no imports beyond) — `preload-graph.js` regenerated.

## THE NEXT 10 HIGH RISE DAYS
| day | twist |
| --- | --- |
| Tue Dec 22 | GOLD FLOORS (unchanged) |
| Thu Dec 24 | NIGHT SHIFT (was GOLD FLOORS) |
| Sat Dec 26 | WIDE LOAD (was NIGHT SHIFT) |
| Mon Dec 28 | NIGHT SHIFT |
| Wed Dec 30 | GOLD FLOORS (was WIDE LOAD) |
| Fri Jan 1 | NIGHT SHIFT (was GOLD FLOORS) |
| Sun Jan 3 | WIDE LOAD |
| Tue Jan 5 | NIGHT SHIFT |
| Thu Jan 7 | GOLD FLOORS |
| Sat Jan 9 | WIDE LOAD |

## TESTS
`tests/highrise-twist-repeat.test.mjs` (new): the past (every day before the cut = FUN PASS A's function, kept verbatim in the test; Dec 21 + 22
pinned) · 60 days of the real alternation from Dec 21 (no two HIGH RISE days running share a twist, every twist appears, BREACH days never
counted, the server's `playsOn` agrees) · two years · the next 10 days pinned · the ticket + start card + share name the HIGH RISE day's twist ·
one function. `tests/highrise-fun-a.test.mjs` (its 730-day check now on HIGH RISE days) + `tests/notice.test.mjs` (its "why" line: the repeat is
gone, the notice's shorter line stays true) updated.

**THE INBOX:** read at the start, after each commit, before the final tests. Nothing open was addressed to HIGH RISE except this pass's own
request (the city chat's Dec 20 5:32 pm entry, whose done mark by CITY FIX PASS 1 asked "for HIGH RISE's next pass"), now marked done in a new
block (never an edit of theirs). Nothing arrived during the pass. **THE LAB:** `scripts/lab-export.mjs` against the live site found 242 marks, no FIX.
**THE CLOUD at the start:** green (tests 50742865218 · harbor 50706046623).

## TWO REDS FOUND ON THE WAY (both date-bound, both from the calendar, not from this fix: fixed at their cause)
1. **`e2e-highrise-daily.mjs` on a BREACH day:** HIGH RISE was not in today's list with `DAILY_TEST_OFF=highrise` alone, because since Mon Dec 21 the
   pair decides. Its run line now names `DAILY_TEST_PAIR=off`, as `e2e-highrise-daily-b.mjs` already did. TESTS ARE NEVER DATE-BOUND.
2. **`e2e-highrise-daily-b.mjs` from TWIST_DAY:** it expected a plain "ONE SHOT" ticket, held line and end card. From Mon Dec 21 every HIGH RISE day
   plays a twist, so the script now reads the day's own twist (`dayTwist` + `twistName`; a day before TWIST_DAY still expects ONE SHOT). Its THE HOLD
   section scripted 45 floors on the LEGACY row (`standAfter(seed, [])`), while the server replays the day's row (WIDE LOAD's slab + slide differ).
   It now plays `st.run.rs`.
   (+ the unit suite's one red mid-pass: `tests/highrise-play.test.mjs`'s exact module list of /highrise-play now names `core/alt-pairs.js` +
   `core/week.js`. Both are PURE, with no imports beyond.)

## THE CLOUD's RED — MONDAY'S NOTICE OVER AN INVITE LINK (a live bug from Mon 4 am, fixed in this pass)
The first push (5d9d0cc4, LIVE 13:15 UTC) ran the cloud's tests (50808643092): unit green, but **e2e-presence** stopped at its first JOIN (`.input-code`
never came). The cause was not this fix. The cloud's last green run was 06:26 UTC, before 4 am New York. From 09:00 UTC MONDAY'S NOTICE ("NEW THIS WEEK")
is due, and `ui/notice.js#maybeNotice` opened it 5.2 s after the city's reveal on an **INVITE LINK** too (`?room=`: a guest on the way into a room,
`state.invite`), so the guest's JOIN tap landed on the sheet. The slower cloud runner taps after the 5.2 s; the Beelink tapped before it. Reproduced
on the Beelink (a guest who waits 9 s on the invite: the sheet up, JOIN dead); after the fix the notice waits on a pending invite as it waits on a
room (`!!state.invite` in its `blocked`; the invite clears at the join or the leave, so it is never stuck; a guest who ignores the invite sees the
notice on a later visit). Real phones had the same trap from 4 am to the second deploy. `tests/notice.test.mjs` names the gate, docs/title.md "THE
CONSOLE NOTICE" names it. **A SECOND DEPLOY (named):** the pass's one-deployment rule gave way to a live bug. The second push, tagged ci, is the pass's
second and last cloud run.

## THE FINAL LOCAL RUN (the Beelink, its own fresh emulators + its own servers; Ben's :5190 left alone)
unit **4,027 / 4,027** · rules **136 / 136** · /api server **106 / 106** (CITY PASS 3 removed two server cases with the dailies' WHO block) ·
`daily-highrise` **19 / 19** (incl. FUN PASS A's twisted day, HR_TWIST) · `daily-breach` **11 / 11** · `daily-freefall` **12 / 12** · the other
daily suites (module 24 · release 13 · week 9 · places 6 · jaywalk 9 · sideways 10 · glow 10 · drop 16) · `e2e-highrise-daily` **40 / 40** (today's
REAL twist, WIDE LOAD, from `dayTwist`) + **47 / 47** (`HR_TWIST=night`) · `e2e-highrise-daily-b` **25 / 25** (the ticket "WIDE LOAD · ONE SHOT",
held "FLOOR 16 · WIDE LOAD", the end card, THE HOLD) · `e2e-breach-daily` **74 / 74** · `e2e-freefall-daily` ALL GREEN · smoke **42 / 42**. The
HIGH RISE engine digests (720 bot runs, digest for digest) are in the unit suite. Logs: `Downloads\NEON\highrise-twist-repeat\`.
After the notice fix (on fresh emulators): smoke **42 / 42** · e2e-conn **21 / 21** · e2e-presence **13 / 13** · unit **4,027 / 4,027**.
Servers: emulators (twice), `serve.mjs` 5173 · 5176 · 5177 · 5178 · 5179 · 5180 · 5181 · 5182 (`--emu`), all stopped at the end.

**THE CLOUD:** the second push (8eb19f6c) GREEN — tests 50813158126. LIVE 13:40 UTC Mon Dec 21 (8:40 am New York): both the twist fix and the notice fix are on the live site, before Thu Dec 24, 4 am New York. Every server this pass started was stopped (Ben's :5190 left running).
