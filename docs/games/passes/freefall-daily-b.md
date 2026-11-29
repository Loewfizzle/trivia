# FREEFALL DAILY B — THE TICKET + THE GAUNTLET + THE SHARE + THE DAILY GOES LIVE — Nov 28 2026

The owner's decisions: `docs/games/plan.md` "FREEFALL — DAILY B" (Step 0, 84e33cc8). The area's docs: `docs/freefall.md` "THE DAILY" ·
`docs/progression.md` "FREEFALL DAILY B — THE GAUNTLET · SIX TICKETS · SIX FINISHED". Built on DAILY A (887b45e5). The inbox: no entry addressed to
this pass (read at the start, after each group's commit, before the final tests). The lab export (226 marks): no open FIX.

**RE-PUBLISH: nothing** (no rules change; DAILY A's rules are published — Ben, Nov 28).

**GOES LIVE: Sunday Nov 29 2026, 4:00 am Eastern** — `config.js#DAILIES.freefall.liveFrom = 'd20261129'` (the first 4 am after this deploy; no /admin
step; /admin lists it "LIVE FROM … 4 AM · opens by itself — set by the deploy", no CANCEL). THE GO-LIVE SWITCH still gates everything.

## WHAT WAS BUILT
- **G1 — THE TICKET:** night `#ffa53a`, day AMBER `#c46c00`; the art = FREEFALL's neon mark D (`ticket-art.js#markArt` — a tube's own width, the ball's
  day outline `o`; `scaleD` no longer scales an arc's flags: JAYWALK's + HIGH RISE's marks have none, unchanged); JAYWALK's 3-try words; N FLOORS; a
  paused try = RESUME. **SIX TICKETS FIT** (`.dy-rows.is-six`: 72 pt rows, 7 between, every tap still 44, DAILY BEST on one line to 402 pt): no scroll
  at 390 × 844 + 430 × 932, both looks, every state — and in the installed app's safe areas (390 × 844 47 / 34 · 402 × 874 62 / 34: new FIT cases);
  375 × 667 scrolls. The recolour test's held-open pair is gone (amber ↔ JAYWALK's red = 94).
- **G2 — THE GAUNTLET + PERFECT WEEK:** THE GAUNTLET · GAUNTLET CLEARED (the meter, SHARE TODAY's text, the +10 XP line, the achievement `the-triple`,
  /admin, the lab); "5 Gauntlets in one week." on PERFECT WEEK's card + achievement. Code + stored names keep `sweep` (no half-rename). A unit test
  reads every string of the dailies' files.
- **G3 — THE SHARE:** `js/games/freefall/daily-share.js` — the section + the own card (white FREEFALL · N FLOORS, gold on a NEW DAILY BEST · BEST OF 3 ·
  THREE DEPTH BARS, cut every 10 floors); `fiveLine` (text only); "FREEFALL · BEST OF 3 · 84 FLOORS". SIX finished on THE BIG FIVE: a wider breath
  between sections, the name a touch up off its number (`FIVE.gap6` / `nameY6`); 5 = exactly as before.
- **G4 — THE SCREENS** (`daily-run.js`, css/daily.css `.dy-ff*`): the welcome + the 3 · 2 · 1 (TRY n OF 3 · n PAUSES LEFT; TODAY'S BEST from try 2) ·
  PAUSED (the logo, DAILY · TRY n OF 3, the ticket's ink) · the end card (the logo · the cause · the server's floors · TODAY'S BEST / the place / NEW
  DAILY BEST · TRY AGAIN · n TRIES LEFT · SHARE · BACK TO THE DAILIES; ADMITTED after the last). Fits 375 × 667 → 1440 × 900 with no scroll, both
  looks. Nothing in HTML changes in a fall: the words + the count go before the GO; the e2e's MutationObserver over the run's overlay = 0 changes.
- **G5 — GOES LIVE BY ITSELF:** `liveFrom`; the hidden-daily cases rewritten to the live truth (daily.test, highrise-daily-b, daily-freefall, the two
  daily E2Es); `e2e-highrise-daily-b` reads its own five dailies (it would have turned red on Nov 29 — never date-bound).

## THE FRESH-EYES REVIEW (a separate agent that never saw the build — emulators + shots only)
Fixed: NEW DAILY BEST in gold under a WORSE later try → only on the day's best (else "NEW DAILY BEST · n FLOORS") · SHARE on the end card took the
day's one link while SHARE TODAY kept its remembered one → the remembered link is dropped (its next tap uploads again) · TRY n stale after a fast TRY
AGAIN + a finish outside the judge (the keepalive FINISH, a START that ended the try) never reached the screens (stamp, the gauntlet's flourish, the
place) → heard once (`onFinish`) · a ticket RESUME showed no PAUSES LEFT and counted the pending pause → fixed; "HIDING THE APP ENDS THE TRY" was never
shown → on PAUSED's head with none left · six tickets scrolled in the installed app → fits · the 3 · 2 · 1's clear + GO landed in the fall → off 60 ms
before it · the bars scaled by a HELD try → the honest best · DAILY BEST wrapped at 390 · a HELD day said COUNTS FROM TOMORROW on the card → YOUR SCORE
IS BEING CHECKED · a silent failed SHARE → the message · back from a pause with no signal → STILL PAUSED — CHECK YOUR SIGNAL · the ticket's tap without its
gold · six finished: name + number fused · the mark's day ball thin · 2 TRIES LEFT jammed · the own card's dead air.
Left, named (OPEN FOR BEN): the gold by day (1) · one share link a day (2).

## THE CALLS I NAMED (yours to overrule)
1. THE GAUNTLET's done word = "GAUNTLET CLEARED" (was SWEPT).
2. The depth bars lie on their side like JAYWALK's, cut every 10 floors — told apart by the cuts + the ink, never the tower.
3. The compact six-ticket row (72 pt) is every ticket's, only while six are listed; ≤ 402 pt wide also the slim stub + a tighter TRY AGAIN.
4. The daily's dark grounds (band, PAUSED, card) carry the NIGHT ink in both looks; the end card's MAIN tube is the ticket's orange (JAYWALK's +
   HIGH RISE's cards keep the pink).
5. No "GO" word on the first 3 · 2 · 1 (it landed in the fall) — as a resume's count.
6. A finished FREEFALL ticket's tap shows the day's card (a still), THE DROP's way (the server already answered `ended`).
7. SHARE is on the end card from the first finished try.
8. `daily-freefall.test` was red every 2nd run since DAILY A (the judge plays a quiet log on; the random tower could drop one more floor) — fixed.

## OPEN FOR BEN
1. **The gold NEW DAILY BEST by day on FREEFALL's amber ticket does not read as special** (sampled gold ≈ its own amber DAILY BEST line; night is fine).
   Colour can't fix it (yellower = the mustard you rejected). The fix, for ALL tickets by day: a thin static foil rule under the words (2 px, #8a5c00 →
   #f2bd46 → #8a5c00) + the text's light stop #b07a12 → #8f6208 (today ≈ 3 : 1 on the cream). Say yes and it is one CSS line.
2. **One share link a day:** any end card's SHARE (FREEFALL, HIGH RISE) and SHARE TODAY share ONE code a player a day — the newest picture replaces the
   older under a link already sent (HIGH RISE's since Nov 21; three FREEFALL tries make it likelier). The fix = a slot per daily (a server change).
3. JAYWALK's daily card has the same gold-under-a-worse-try line (not touched). JAYWALK's + HIGH RISE's finished tickets still open "Your run is
   resting" on a tap (no end screen in `end-sheet.js`).
4. A HELD day's TICKET still says YOUR SCORE COUNTS FROM TOMORROW (the shared ticket's `gated`; JAYWALK the same).
5. `today-logic.js#MAX_ROWS` is 6: a 7th daily needs it raised first.

## THE FINAL RUN (the Beelink; fresh emulators + `DAILY_TEST=1 node scripts/serve.mjs 5173 --emu`)
- unit 2,921 / 2,921 (+ `tests/freefall-daily-b.test.mjs` 9) · rules 108 / 108 · /api: server 80 · daily-freefall 11 (6 runs green after its fix) ·
  daily-highrise 8 · daily-jaywalk 8 · daily-drop 15 · daily-module 24 · coastclear 17 · password 11 · progression 10 · backup 2 · share-card 5
- e2e-daily 173 / 173 (+ SIX TICKETS FIT: 50 checks, safe areas too) · wk-press 47 / 47 · e2e-freefall-daily ALL GREEN (70) · e2e-jaywalk-daily-run ALL GREEN ·
  e2e-highrise-daily ALL GREEN (37) · e2e-highrise-daily-b ALL GREEN (16) · e2e-password · e2e-coastclear (FAST) green · smoke green
- every game once (FAST): freefall 61 / 61 · freefall-match 123 / 123 · prism · overclock (oc-new) · holdem green · jaywalk 123 / 123 · jaywalk-match 124 / 124 ·
  highrise-match green
- **Reds, named:** e2e-taps 30 / 31 twice (☰ → SETTINGS tapped while the menu slides in: 19 of 20 first taps), then 31 / 31 twice on the same code — a
  flake; the menu is untouched here · freefall-match's host-change case + jaywalk-match's leaver case red once in the long run, green alone (123 / 123 ·
  124 / 124) · e2e-highrise 106 / 107 — FRIENDS ONLY with 0 friends: the known one (the inbox, HIGH RISE's next pass).
- Not run: `e2e-drop` (THE DROP: no file of it touched), the harbor groups (no city file).
- Budgets: FREEFALL's graph + THE BOOT green in the unit suite (nothing raised). CLAUDE.md 37.6 KB.
- Shots: `Downloads\NEON\freefall-daily-b\` — `r3\` (TODAY's states × 3 phones + 1440 × both looks, every share card full + 360), `final\ffd\` (the run).
- Every server this pass started is stopped; Ben's :5190 was not running.
