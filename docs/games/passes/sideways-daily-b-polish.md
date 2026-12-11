# SIDEWAYS — DAILY B POLISH (before the go-live, Mon Dec 14 4 am ET) — Dec 11 2026

**RE-PUBLISH: NO** — no rules change (DAILY A's `dly/sideways` file, `Downloads\NEON\database.rules.dec11-sw-daily-a.json`, must still be live
before Monday — NOT MEASURED from here).

Built on DAILY B (5ef2a6ad — `docs/games/passes/sideways-daily-b.md`). The area's doc: `docs/sideways.md` "THE DAILY" → DAILY B. The start: the
cloud's last runs all green (no Group 0) · the inbox: no entry addressed to this pass (read at the start + before the final tests) · the lab export
(236 marks): no open FIX.

## WHAT WAS FIXED (the owner's three marks)
1. **THE DAILY END CARD — the number shows ONCE.** The run's own GL HUD ("54 CORNERS · 12 PERFECT", top right) went on drawing under the card's
   dark veil — faded, but there. Now the card turns it off the way the console's end screen does (`screen.js#showFinal` → `S.hudOff(true)` +
   `S.runLine('')`): `daily-run.js#cardShell` (every way the card goes up — the crash, a try the server ended, SCORING…, a failure). PLAY AGAIN's
   `toTitle` + the next GO turn it back on (the stage's own rule, P5B's BLANK SCORE fix).
2. **THE HOW-TO — the stage's title words hidden.** The stage's start-line words ("HOLD TO DRIFT / HOLD THE SIDE YOU TURN TO", `.sw-hint`) showed
   faintly through the card at the bottom. Hidden while the card is up (`css/daily.css` — `.dy-sw:has(.dy-sw-how) .sw-hint { visibility: hidden }`,
   the try line's rule beside it); back the moment OK takes the card away (the stage then starts the try, which hides them anyway).
3. **THE PREVIEW honours the look.** `tests/integration/daily-preview.html?view=end&game=sideways` answered START with "the try already over" —
   the card went up over the stage's black DIP (the pre-run fade, never lifted because no run came), so the day + night shots were byte-identical:
   no scene was ever drawn behind the card. Now the preview's START hands back a REAL try (a seed, its tick 0 2.6 s on): the stage drives it with
   no thumb, the car leaves the road by itself, its crash → FINISH → the card over the LOOK's OWN crashed scene — the app's own path (and the path
   that showed mark 1). It also waits for the stage's look to be painted before the tap. `&swover=1` keeps the old answer (a try that ended on
   another phone — the real black-dip case).

## REFINES (from the shots)
- **BEING CHECKED / COUNTS FROM TOMORROW** (no best line above them) sat tight under the gold stat line — a breath between (`css/daily.css`
  `.dy-sw-end .sw-ec-note { margin-top: 8px }`).
- **The E2E's own end-card shot was taken mid-entrance** (the card's 0.22 s opacity fade): the scene read far brighter through the veil than the
  card ever shows it — that shot is what made the real app look unlike the preview. `e2e-sideways-daily.mjs` now waits for the entrance to finish
  (a check: "the end card fully in"); fully in, the real app's day + night cards match the preview's.

## CALLS MADE (overrule any)
- Under the how-to only the title WORDS are hidden (what the owner named); the stage's big SIDEWAYS logo (drawn in the picture, GL) still sits
  faintly behind the card's 95 % veil like the road — hiding it would mean a new stage switch in the room cartridge for one daily card.

## TESTS (local, the Beelink)
- unit **3,572 / 3,572** (`tests/sideways-daily-b.test.mjs` THE WIRING: + the HUD off in `cardShell`, the how-to's `.sw-hint` rule).
- browsers (fresh emulators + `DAILY_TEST=1 DAILY_TEST_PAIR=off DAILY_TEST_OFF=drop,sideways node scripts/serve.mjs 5202 --emu`):
  **e2e-sideways-daily night 32 / 32 · day 32 / 32 — ALL OK** (+ the stage's title words hidden under the how-to · the run's HUD score off
  under the end card · PLAY AGAIN → the HUD back on for try 2 · the end card fully in before its shot).
- Not run: the harbor groups (no city file touched) · the other games' E2Es (only the daily's own files changed).
- Every server this pass started (the static server :5173, the emulator server :5202, the emulators) stopped at the end, by PID.

## SHOTS
`Downloads\NEON\sideways-daily-b\shots-polish\` — the end card t1 · new (NEW BEST TODAY) · t3 (DONE FOR TODAY) · bust (BUSTED) · held (BEING
CHECKED) + the how-to, night + day, 390 + 430 (phone DPR 2).
