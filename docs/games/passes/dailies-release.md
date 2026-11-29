# THE DAILIES FIX — THE RELEASE + two wording fixes (Nov 29 2026 · the Beelink · Opus 5.5)

The owner's decisions: `docs/games/plan.md` "THE DAILIES — THE RELEASE + two wording fixes". As built: `docs/progression.md` "THE RELEASE". **RE-PUBLISH: NO** (no rules change).
Shots: `Downloads\NEON\dailies-release\`. THE ADD-ON INBOX: no entry for this pass at the start, after the group, before the final run. THE CARD LAB: 226 marks, no open FIX.

| group | what |
| --- | --- |
| Step 0 | the decisions in plan.md |
| 1 | THE RELEASE on the server · JAYWALK's finished ticket · COUNTS FROM TOMORROW |

## 1. THE RELEASE
- **/admin → Held runs → RELEASE on a DAILY's row** puts the DAY back as if it had never been held: its place + EVERYONE + the histogram, DAILY POINTS, DAILY BEST, THE RACE's total + its
  reached-at time, the week's best — every one at the time the run FINISHED, not the release's. The test: a control player with the same runs, never held, ends with the same numbers to
  the millisecond, in all three games. The streak + the daily XP are never paid twice. The ticket is the normal finished one (the place, or the gold NEW DAILY BEST).
- **The finish's own writers**: `api/_lib/held.js` → `api/daily.js#releaseDay` clears the try's hold on the server's record, then runs `finishRun` → `raiseRun`; the stats half is
  `progress.js#countHeldStep`, which shares `countDay` with `dailyStep` (one copy). Pure rules: `js/core/daily-release.js` (server + tests).
- **Three tries** (JAYWALK, FREEFALL): the best of the day's honest tries counts, released ones among them. Releasing a lower held try changes nothing of the day; a higher one raises it.
- **After the day's close** the day is re-ranked (PENTHOUSE can only be added). **After the crowning** the crown stays; that week's history takes the points — a week the stats no longer
  keep (they keep two) is read back whole first. **16 or more days back**: refused on /admin in plain words, the row stays (REJECT still works).
- **Twice = once; two at once = one; a call that died half-way is finished by the next tap.** `x/{pid}` is claimed (a time) and taken away in the same update that counts the day.
- /admin: a FREEFALL daily's row said MATCH (→ DAILY), a daily's row says which day, the toast says THE DAY COUNTS / THE DAY ALREADY COUNTED, the card's text covers all three games. The
  audit line keeps the day.

## 2. JAYWALK's FINISHED TICKET — the cause
`js/daily/end-sheet.js#paint` had a branch for five dailies and none for JAYWALK: it fell through to `throw new Error('no end screen')`, and the sheet's catch says "Your run is resting" for
any failure. The server answered fine. Now: the sheet shows the day's three tries (its share card's own picture — 168 LANES · BEST OF 3 · TO 150 · 1:14 · the three bars), night + day, a NEW
DAILY BEST in gold. The server's read-back adds `s` (the share card's spoiler-free inputs; an older server = the tries alone). The ticket itself was already right (ADMITTED · the lanes ·
the place / the gold) — now checked end to end.

## 3. THE WORDING
COUNTS FROM TOMORROW on the JAYWALK, HIGH RISE and FREEFALL end cards: one constant (`today-logic.js#COUNTS_FROM_TOMORROW`). THE DROP's card, the tickets and the shell's line already said it.

## THE CALLS I MADE (named — yours to overrule)
1. **"As if it had never been held" includes THE GAUNTLET**: if the released day was the last daily of that day's set, the GAUNTLET (and PERFECT WEEK) counts and its +10 XP is paid — once.
   It is not a second payment: a held finish never paid it. The counted play, the days played, EARLY and any card / achievement the counted day earns come with it.
2. **An honest try over a held one** (the HELD TRIES rule, Nov 28) used the same writer but left the GAUNTLET + the counted play out. It now counts the day whole too — one writer.
3. **JAYWALK's RELEASE also pays the try's splits** (TO 50, TO 100 …): a held try had credited nothing, and its row keeps no splits.
4. **A JAYWALK daily row 16+ days old can't be released at all** (before: YOUR BEST + the cards could still be): your "older → refused".
5. **PERFECT WEEK for a day released after two newer swept weeks** counts only from the released day on (the stats keep two weeks of swept days).

## FOUND ON THE WAY
Two finishes at once whose clocks disagree by a few ms could count one day twice with the new claim (`daily-freefall`'s own race test caught it; fixed before any commit). Days held on Nov 28, before the reason
was kept (x = 1), release the same.

## THE FINAL RUN (local — this pass's own fresh emulators + `DAILY_TEST=1 serve.mjs --emu`, one suite at a time)
- Unit **2,977 / 2,977** (new: `tests/daily-release.test.mjs`, 10; no budget raised) · `rules.test.mjs` **110 / 110** · `daily-release` **12 / 12** (new) · `server` 81 · `daily-module` 24 · `daily-week` 6 ·
  `daily-highrise` 9 · `daily-freefall` 11 · `daily-jaywalk` 8 · `daily-drop` 15 · `password` 11 · `coastclear` 17.
- Browser, `e2e-daily` **176 / 176** first · `e2e-this-week` 53 / 53 · `e2e-daily-release` **31 / 31** (new) · JAYWALK `daily-run` 83 / 83 (its 7 time-board checks skip on a course where no try
  reaches 50 lanes: today's) · HIGH RISE `daily-b` 25 + `daily` 40 · FREEFALL `daily` 71 · `e2e-password` 41 · `e2e-coastclear` 43 · `wk-press` 47 · smoke 27 / 27.
- RED once, the cause found: JAYWALK's `daily-run` (82 / 83) right after `e2e-daily-release`, which left JAYWALK scheduled open (`progress/dlive`) — the new test now takes it off; on an emptied
  database the two in that order are 31 / 31 + 83 / 83.
- /admin checked on the real page (its own server, the owner's profile): the rows, a too-old day refused and kept, a RELEASE, the audit line.
- Not run: `e2e-drop`, `e2e-jaywalk-daily` (the old test page), `e2e-taps` — red before this pass, not its files. No iPhone run.
- Every server this pass started was stopped, but :5190 (the preview links).

## OPEN FOR BEN
1. **REJECT leaves a held day as it is**: its ticket says YOUR SCORE IS BEING CHECKED until 4 am. Fine, or want a word for "checked, doesn't count"?
2. Still yours from THIS WEEK: the rules re-publish (`database.rules.nov29-week.json`) and the backfill tap in /admin before Monday 4 am.
