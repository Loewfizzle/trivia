# HIGH RISE — THE TWIST REPEAT FIX (Dec 21 2026)

The brief: the owner (Dec 20, through the city chat — the Dec 20 5:32 pm inbox entry's OPEN question): never the same twist on two HIGH RISE
dailies in a row. Must be live before Thu Dec 24, 4 am New York. The owner's rule: `docs/games/plan.md` "HIGH RISE — THE TWIST REPEAT FIX"
(STEP 0, a3cf11b0). The rule in full: `docs/highrise.md` "FUN PASS A" (its THE TWIST REPEAT FIX paragraph).

**RE-PUBLISH: NO** — no rules change.

## OPEN FOR BEN
(filled at the end of the pass)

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

(the final runs: below)
