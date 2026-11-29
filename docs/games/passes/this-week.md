# THE DAILIES — THIS WEEK + THE CHAMPION RECORD (Nov 29 2026 · the Beelink · Opus 5.5)

The owner's decisions: `docs/games/plan.md` "THE DAILIES — THIS WEEK + THE CHAMPION RECORD". As built: `docs/progression.md` "THIS WEEK + THE CHAMPION".
**RE-PUBLISH: YES** — `Downloads\NEON\database.rules.nov29-week.json` (`progress/champion/pub` readable signed in, written by nobody; `week` server-only; it also
carries HIGH RISE GO FIX's `go` rules, still owed). Nothing on the site breaks before it: the tab reads through `/api`; only the city's NEXT pass needs the rule.
Shots: `Downloads\NEON\this-week\`. THE ADD-ON INBOX: no entry for this pass at the start, after the groups, before the final run. THE CARD LAB: 226 marks, no open FIX.

| group | what |
| --- | --- |
| Step 0 | the decisions in plan.md |
| 0 | the gold's foil rule · THE DROP's BACK (card + bar) · the six ends · the not-counting reason |
| 1 | the week in the finish's one transaction · `week/` · THE CHAMPION RECORD · the backfill + /admin · the prune · the rules |
| 2 | the THIS WEEK tab (`js/daily/week-tab.js`) |

## GROUP 0 — THE LOOSE ENDS
- **NEW DAILY BEST**: the foil words deeper by day (`#7a5000 → #8f6208 → #5e3b00 → #855a06`) over a 2 px foil rule the words' own width — all six tickets, JAYWALK's / HIGH RISE's / FREEFALL's end cards.
- **THE SIX ENDS** (each: SHARE, then BACK TO THE DAILIES, the same width, ≥ 44 pt — `kit/daily-ends.mjs` in every E2E). What was missing: THE PASSWORD + COAST CLEAR had SHARE
  alone (→ the kit's one block, `js/daily/end.js`: the countdown above, the two buttons last, BACK the one main) · THE DROP had SHARE alone (→ the card + a compact BACK on
  the bar, which now takes the whole column) · JAYWALK had BACK alone, COME BACK LATER between tries (→ SHARE, its own day card through `daily-share.js#prepDaily`, + BACK TO THE
  DAILIES) · HIGH RISE + FREEFALL had both (unchanged).
- **THE REASON**: `today.gated[g]` = 'held' | 'new' from the server; HELD WINS (x/{pid} = 2 on any held day).
- **THE HELD LIST can NOT release a held DAY** — a daily's row names no board (FREEFALL's + HIGH RISE's RELEASE write nothing for a day; JAYWALK's pays YOUR BEST + the cards): the day's score
  stays off the list, the points, DAILY BEST and THE RACE, and its ticket says BEING CHECKED until 4 am. → OPEN FOR BEN 1.

## THE CALLS I MADE (named — yours to overrule)
1. **The crown is final**: a run that crossed 4 am into Monday lands on ITS week's race, after the crowning; it never moves the crown. (Your DON'T COUNT on the champion does: second place, UNDO back.)
2. **A hidden profile (the boards' opt-out) takes no place in THE RACE and is never the champion** — THE BOARD's rule; its own row stays in its own view.
3. **No 3-plays floor** on THE RACE (EVERYONE · TODAY has none either); only the same-day gate.
4. **The weekly bests show even before you've played today** — points + all-time averages already do; a score gives no answer away.
5. **A half week is never crowned**: weeks before Nov 30 count only once your BACKFILL made them whole.
6. **"MONDAY – SUNDAY · RESETS MONDAY 4 AM"** with no time zone — the site's other "4 AM" lines say none.
7. **A lockout / CAUGHT is a week's result too** (ranked last), so everyone who played is on the list.
8. THE TICKET says **COUNTS FROM TOMORROW** (it said YOUR SCORE COUNTS FROM TOMORROW; the end cards still do); TODAY'S SCORES became TODAY (three tabs on one line at 375).
9. A same-day profile whose day is ALSO held: BEING CHECKED, as you said — but no row on the HELD LIST (its day never counts; a RELEASE would pay a throwaway).
10. JAYWALK's gold under a WORSE later try now names the day's best ("NEW DAILY BEST · 168 LANES") — FREEFALL's rule, FREEFALL DAILY B's OPEN 5.
11. SHARE / BACK sit at the end of each card's own content, not pinned to the screen's foot (your "leftover space at the foot, never top-heavy").

## THE FRESH-EYES REVIEW
PASS: the THIS WEEK tab, the gold on all six, the not-counting lines. FAILED → fixed: THE PASSWORD's + COAST CLEAR's day greens / reds (2–2.5 : 1 → ≥ 4.5 : 1), BEING CHECKED's orphan (one line
from 390), THE DROP's bar (the shot was mid-slide; the panel 95 % opaque now), the SLAM pad live beside a finished card (hidden), JAYWALK's tight "n TRIES LEFT". Left as they are (older, shared): the
medals centred on card + points (every SCORES list), YOU's points white (the same), PRISM's NOW PLAYING over the bar's title for a few seconds, two equal scores one above the other (first reached wins).

## THE FINAL RUN (local — this pass's own fresh emulators + `DAILY_TEST=1 serve.mjs --emu`, one suite at a time)
- Unit **2,967 / 2,967** (new: `tests/weekly.test.mjs`, 12; the boot under 310 modules / 6,500 KB — three comments moved to docs/harbor/boot-headers.md, nothing raised; the per-game budget green).
- `rules.test.mjs` **110 / 110** (new: THIS WEEK) · `daily-week` **6 / 6** (new) · `daily-module` 24 · `daily-freefall` 11 · `daily-jaywalk` · `daily-highrise` 9 / 9 · `server` 81 / 81.
  (`daily-highrise` was red once in the long run and green on the 5 runs after it — a random day; `password` 11, `coastclear` 17, `daily-drop` 15 earlier in the pass.)
- Browser: `e2e-daily` **176 / 176** first (its 7b = the real server's week) · `wk-press` 47 / 47 · `e2e-this-week` **53 / 53** (new) · JAYWALK `daily-run` 90 / 90 (92 with its shots) · HIGH RISE
  `daily-b` 25 + `daily` 40 · FREEFALL `daily` 71 · `e2e-coastclear` 43 · `e2e-password` 41 · `e2e-jaywalk` FAST 123 · `e2e-highrise` fast 121 · `e2e-freefall` 61 · smoke 27 / 27.
- **RED, and red the SAME on the code before this pass (5be1241d, run beside it):** `e2e-jaywalk-daily.mjs` (the old TEST PAGE never starts its run) · `e2e-taps` 30 / 31 (☰ → SETTINGS tapped
  while the menu slides in: 16 of 20 before, 16–19 now; every dailies row 8 / 8) · `e2e-drop` 57 / 58 ("ended by the bound": the returning phone's `today` settles the run as abandoned first).
- Every server this pass started was stopped, but :5190 (the preview links).

## OPEN FOR BEN
1. **A HELD DAY CAN'T BE RELEASED** (above): want /admin's RELEASE to also put the DAY back — its score on EVERYONE · TODAY, its points, DAILY BEST and THE RACE? (A server step; until then
   BEING CHECKED is true only in that you look at it.)
2. **RE-PUBLISH** `Downloads\NEON\database.rules.nov29-week.json` — any time before the city's CHAMPION LOOK.
3. **THE BACKFILL** — /admin → The dailies → THIS WEEK · PREVIEW → Build THIS WEEK now (two taps), today or any day: before it, last week has no champion; run it before Monday 4 am
   and this week's is crowned by itself (after it, the same tap crowns last week).
4. **Three old reds** (above): JAYWALK's old test page, ☰ → SETTINGS mid-slide, THE DROP's away end — each its own game's / the city's.
5. JAYWALK's finished ticket still opens "Your run is resting" (FREEFALL DAILY B's OPEN 5) — not in this pass.
