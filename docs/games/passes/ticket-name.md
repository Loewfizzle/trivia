# DAILIES — THE TICKET NAME IN ITS OWN COLOUR (Dec 12 2026 — a small pass, built on the Beelink)

The owner's rule: docs/games/plan.md "THE DAILIES — THE TICKET NAME IN ITS OWN COLOUR". The build: docs/progression.md (the section of the same
name). Commits: ea11070e (Step 0) · 154683dc (the build) · 380143e2 (share-same's JAYWALK copy) · the close.

## What changed
- **TODAY's tickets** (`css/daily.css .dy-name`): the name in its ticket's ink in every state; night the bright ink; day the ink darkened toward
  TEXT_NAVY only as far as the cream needs (`ticket-art.js#nameInkOf(key, 'day', 'ticket')` → `--tkn`, ≥ 4.8 : 1 — JAYWALK's red and THE DROP /
  SIDEWAYS' purple stay their own day ink). Same size + weight; the result line white (navy by day) and biggest; the rank line dim.
- **The ticket pop-up** (`daily/end-sheet.js`): its title in the ticket's bright ink (THE SHEET is dark in both looks) + a soft glow in it.
- **SHARE TODAY's normal sections**: each painter's `paintSection` takes `ink` → the name in `nameInkOf(key, look, 'share')` (day ≥ 4.6 : 1 on
  the sky's darkest stop). THE BIG FIVE unchanged.

## Refine passes (the shots: Downloads\NEON\ticket-name\shots-r1 → shots)
1. First build: one flat darkening by day (65 % on the ticket, 50 % on the share card). It passed, but FREEFALL's amber went brown and every name
   lost more colour than the contrast needed.
2. The ink darkened only as far as its own ground needs (the first 1 % step that reaches the bar): FREEFALL amber `#98570c` on the ticket, JAYWALK
   + THE DROP their own day inks, the share card's names a shade deeper. 375 / 390 / 430, night + day, six tickets in three mixes (before · in
   progress · between tries · ADMITTED · gold · held · not counted), the pop-up, SHARE TODAY full size + the 360 downscale: all read.

## Calls made (overrule any)
- **THE PASSWORD + COAST CLEAR in SHARE TODAY's sections**: their names now print in the ticket's ink, not the result's green / red (SKINS 2B's
  "the name carries the result"). This follows "the same rule" and THE BIG FIVE. The result still shows in the section's art and big line, so it
  is never told by colour alone.
- **The pop-up title is the BRIGHT ink in both looks**, because THE SHEET is dark by day too.
- **A daily's OWN card** (the card when one daily is finished, the game's own SHARE, the picture inside the pop-up) is NOT changed: the rule
  names SHARE TODAY's normal sections.

## Tests
- `tests/daily-fix.test.mjs` "THE TICKET NAME IN ITS OWN COLOUR": every ink, night + day, ≥ 4.5 : 1 on the ticket (+ the CSS fallback), the pop-up
  and the share card's sky top, sky foot and night card; never darkened more than it needs; the CSS + the painters wired.
- `tests/share-rhythm.test.mjs`: the section call carries `ink`; THE DROP's own card stays white, its section is inked.
- `share-same.html`: each section's name row is nearest ITS ticket's name ink (all made / one failed / both failed, both looks). The ≤ 4 copies
  (`_old/share-today-dailyb.js` + `_old/jw-daily-share-dailyb.js`) were RE-TAKEN ON PURPOSE with the ink: 75 / 75 SAME.
- Final local: unit 3,588 / 3,588 · share-same 75 / 75 · e2e-daily 176 / 176 (its ticket FIT checks included) · e2e-this-week 79 / 79 · smoke
  36 / 36. The pass's own emulators + the 5173 server were stopped; the plain 5190 preview server is left up for the links.

## OPEN FOR BEN
- RE-PUBLISH: NO (no rules change).
- (1) THE BIG FIVE was left unchanged as asked. By day it prints the raw day inks: THE PASSWORD's blue reads 2.1 : 1 at the sky's top
  (3.3 at its foot), COAST CLEAR 2.2, FREEFALL 2.3, HIGH RISE 2.8. Its letters are big (70 units), but they are under 4.5. One line gives it the
  same darkened name ink as the sections: yes / no?
- (2) A daily's OWN card (one daily finished, its own SHARE, the pop-up's picture) still prints its name white / navy, or green / red for THE
  PASSWORD + COAST CLEAR. Should it follow the ticket's ink too: yes / no?
