# SIDEWAYS — DAILY B: THE TICKET, THE END CARD, THE SHARE, THE HOW-TO + GO-LIVE (LIVE MON DEC 14) — Dec 11 2026

The owner's decisions: `docs/games/plan.md` "THE SIDEWAYS DAILY — DAILY B (Dec 11)" (Step 0, ccee2f23). The area's doc: `docs/sideways.md` "THE DAILY"
→ "DAILY B — THE LOOK + THE GO-LIVE". Built on DAILY A (bfd34576). The templates: GLOW WORDS DAILY B (the go-live by `liveFrom`, the how-to with
OK = START) + FREEFALL DAILY B (the ticket, the 3-tries end card, the share). The start: the cloud's last runs all green (no Group 0) · the inbox:
no entry addressed to this pass (read at the start, after each group's commit, before the final tests) · the lab export (236 marks): no open FIX.

**RE-PUBLISH: NO** — no rules change (DAILY A's `dly/sideways` file, `Downloads\NEON\database.rules.dec11-sw-daily-a.json`, must be live before
Monday: without it every chunk of a try is refused and a try scores 0 — NOT MEASURED from here).

**GOES LIVE: Monday Dec 14 2026, 4:00 am Eastern** — `config.js#DAILIES.sideways.liveFrom = 'd20261214'`. THE PAIR SCHEDULE for SIDEWAYS / THE DROP
on with it: SIDEWAYS Mon · Wed · Fri, THE DROP Tue · Thu · Sat · Sun (every day until then). No /admin step.

## WHAT WAS BUILT
- **G1 — THE TICKET + GO-LIVE** (58d60f87): `liveFrom`; `today` sends `pairs` (every live pair — the week help's new line "SIDEWAYS and PRISM DROP
  share a day…", `week-text.js#pairRules`; an older phone keeps `pair`). Found + fixed (DAILY A, hidden): SIDEWAYS' `scoreLine` printed the packed
  daily score ("630014 CORNERS" — tickets, /admin, friends) · THIS WEEK's average said FLOORS. Proven with fixed clocks: Sun Dec 13 THE DROP · Mon
  Dec 14 3:59 am still Sunday's · 4:00 am SIDEWAYS in slot 3 · Tue Dec 15 THE DROP · Sun Dec 20 THE DROP — the count the same every day (unit +
  /api on the emulators, THE DROP live by its /admin schedule as on the live site).
- **G2 — THE END CARD + THE HOW-TO** (aa60314d): the card on SIDEWAYS' OWN end screen (`.sw-ec` — the DRIFT logo, the violet BAR + quiet links,
  the dark veil in both looks): DAILY · TRY n OF 3 · the cause (OFF THE ROAD · HIT A CAR · MISSED THE JUMP · BUSTED) · the server's corners big ·
  ONE stat line "14 PERFECT · 2 COPS ESCAPED" · YOUR BEST TODAY · n / the gold NEW BEST TODAY · n / NEW DAILY BEST · n · PLAY AGAIN (TRY n OF 3 ·
  n TRIES LEFT — the next try) · SHARE · DAILIES; the last try = DONE FOR TODAY + the place + BACK TO THE DAILIES. THE HOW-TO: the first 2 visits
  per phone (`sw:dvisits`) unless the profile saw it (`lessons.sideways`, marked at the 2nd showing): one picture (two thumb zones, the road, the car
  drifting to the held side — CSS on transform / opacity), HOLD THE SIDE YOU TURN TO · LET GO TO STRAIGHTEN UP · OK · DRIVE; the stage BLOCKED under
  it; OK = START (`stage.js#tapGo`, one line). The judge now hands on the cops escaped (`ce`).
- **G3 — THE SHARE** (aa60314d): `js/games/sideways/daily-share.js` (lazy) — the own card (SIDEWAYS · the best try's corners, gold on a NEW
  DAILY BEST · ONE stat line · THE CHEVRONS painted from the owner's tubes · the date) · SHARE TODAY's strip · THE BIG FIVE text line · the
  plain line "SIDEWAYS · 88 CORNERS · 21 PERFECT · 1 COP ESCAPED · neonspeakeasy.com" · TAP A FINISHED TICKET (`end-sheet.js`). The inputs =
  the server's judged tries (`shareOf`: corners, PERFECT, escapes, the cause) — never the course, the seed, a move.
- **G4 — POLISH + PERF:** THE 60 FPS GATE in `e2e-sideways-daily.mjs --fps` (the page's own frames over a whole try) · `--look day` ·
  `e2e-steer-touch.mjs --daily <base>`: a daily try on REAL WebKit touch (OK → START, HOLD LEFT / RIGHT steer, hidden → PAUSED → the way back,
  the crash → the end card, PLAY AGAIN → try 2) · the refines below.

## CALLS MADE (established patterns — overrule any)
1. The share's stat line: a try the cop caught = "14 PERFECT · BUSTED" (BUSTED takes the cops' place); none escaped = "14 PERFECT" alone. The
   end card's stat line never says BUSTED (its cause line already does). No " · NEW DAILY BEST" on the stat line (ONE line): the big number's
   house gold says it, as THE PERSONAL-BEST CARD does.
2. The gold line: NEW BEST TODAY (this try beat an earlier one today) · NEW DAILY BEST (an all-time daily best — the ticket's gold words); try 1
   with neither = YOUR BEST TODAY · n.
3. The last try's card: DONE FOR TODAY + the place (when ranked) under the stat lines, the bar = BACK TO THE DAILIES, SHARE a quiet link — no
   ADMITTED stamp on the card (the ticket has it).
4. THE HOW-TO's OK starts the try at once (GLOW WORDS' RULES CARD way). Visits counted per phone; the PROFILE is marked at the 2nd showing (the
   row's `lesson: true` — no HINT line under the board: SIDEWAYS has none).
5. The end card keeps the game's own gold PERFECT line + gold NEW BEST (SIDEWAYS' solo end screen does the same).
6. A CORNERS ticket's last-try line sets its unit in the label's quiet type ("LAST TRY · **63** CORNERS") — it ran under TRY AGAIN at 390.

## REDS MET + FIXED
- **THE STAMPS (DAILY A, hidden):** the judge's hold count was stored as `h` — the try's OWN stamps' key — so closing a held try overwrote its
  ways back, and THE RECOUNT's re-judge of it would CUT the run at the first hold. Now `hn`; a unit case re-judges a closed held try = the same score.
- **daily-drop.test.mjs 13 / 16 once:** `dsecret` is wiped and the suite had no DAILY_SECRET → a random secret every run → random pieces; on some
  the bot topped out in seconds and three cases ended early. Pinned (as daily-glow + daily-jaywalk are); 5 / 5 green after. daily-sideways pinned too.
- **daily-glow.test.mjs 9 / 10:** its slot-order list predated SIDEWAYS (live from Dec 14 inside its fixed clock) — the list names it now.
- **THE BOOT BYTES:** a comment in `metas.js` took js/games at boot to 30.0 KB (the cap) — shortened.
- Mine before the commits: a move script left `holdsLine` out of `daily-run.js` (the run failed to open in the day look — caught by the shots).

## THE NUMBERS
- **60 FPS (measured — headless Chromium, 390 × 844 @2, the daily's whole first try incl. the pause + its way back):** night **6,322 frames ·
  59.7 fps · p50 16.7 · p95 16.7 · p99 16.8 ms · 3 over 20 ms** · day **7,964 frames · 59.5 fps · p50 16.7 · p95 16.7 · p99 16.8 ms · 4 over 20 ms**
  (not a phone's GPU). The daily never hands the page's query to the stage, so its own `?fps=2` line is not used — the gate counts rAF frames.
- **BUDGET:** SIDEWAYS 873 of 970 KB (the stage +1 line: `tapGo`) — the daily's files (daily-run · daily-share · daily.js) never in its graph
  (a test); the boot's js/games 30 KB (under the cap after the metas comment was cut).
- **Refines (three passes of shots — `Downloads\NEON\sideways-daily-b\r1 … r5`):** BACK TO THE DAILIES overran its bar (a smaller word) · a
  breath between the try line and the cause · the try line showed through the how-to at 360 (hidden under it) · the CORNERS ticket's last-try
  line ran under TRY AGAIN / RESUME (its unit in the label type) · the day how-to failed to open (the move slip above).

## TESTS (local, the Beelink — the TEST ORDER; fresh emulators for the browsers)
- unit **3,572** (+ `tests/sideways-daily-b.test.mjs` 5 · the stamps case · THE GO-LIVE case) · rules **124 / 124** · /api (each on its own):
  daily-sideways **9 / 9** (+ THE GO-LIVE) · daily-glow 10 / 10 · daily-drop 16 / 16 (×5 after the pin) · daily-module 24 / 24 · daily-week 8 / 8.
- browsers (`DAILY_TEST=1 DAILY_TEST_PAIR=off … 5202`, then `… DAILY_TEST_OFF=drop,sideways … 5203`): **e2e-daily 176 / 176 (FIRST)** ·
  e2e-glow-daily-b 28 / 28 · (glow-slot-order in the unit run) · e2e-coastclear (FAST) 43 / 43 · e2e-drop 59 / 59 · **e2e-sideways-daily ALL OK**
  night + day (the how-to → OK → the try, the pause, the end card, PLAY AGAIN → try 2, THE 60 FPS GATE) · **e2e-steer-touch 22 / 22 (WebKit)** ·
  tests/sideways-carsee.test.mjs 5 / 5 · e2e-sideways (FAST) 34 / 34 · smoke 36 / 36.
- Not run: the harbor groups (no city file touched).
- Shots: `Downloads\NEON\sideways-daily-b\shots\` — every ticket state, the end card (try 1 · NEW BEST TODAY · NEW DAILY BEST · try 3 DONE ·
  BUSTED · held), the how-to, the share (own + SHARE TODAY + 360) + TAP A TICKET, night + day, 390 + 430 (+ 360 for the fits); the real app's
  how-to / run / end from the E2E. The preview: `tests/integration/daily-preview.html` (`&sw=` · `?view=end&game=sideways` · `?view=how`).

## OPEN FOR BEN
1. **THE RULES before Monday:** DAILY A's `Downloads\NEON\database.rules.dec11-sw-daily-a.json` (`dly/sideways`) must be published before Mon Dec 14
   4 am ET — this pass added none. Not published = every try's chunks refused = 0 corners. NOT MEASURED from here.
2. **No live preview link:** the daily kit has no live lab for a daily's screens (the previews are `tests/`, never deployed) — the first real
   look is Monday's ticket.
3. Nothing else to decide — the calls above are yours to overrule.
