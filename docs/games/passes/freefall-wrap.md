# FREEFALL WRAP — the last pass (Nov 30, 2026)

The owner's decisions: `docs/games/plan.md` "FREEFALL — WRAP (Nov 30)". The rules: `docs/freefall.md` "THE CORNER" (THE FIX PASS D) · "THE MATCH" (THE LAST 10 s) · "THE HELD LIST" (THE HELD WINNER). No rules-file change.

## GROUP 1 — THE HUD STUCK IN THE CORNER
- **Reproduced on the old code** (`freefall-play.mjs --wrap`, 390 × 844, solo · a bot match · the daily's mode, both looks): the number at x 0 (its left half off the screen), the top line at y 5 — in every case: a resize while hidden + 0 × 0 · while 0 × 0 · **while the END SCREEN is up**.
- **The likeliest real way (named):** not only a hidden page. On the end screen `.is-final` sets the number's node to `display: none`; the page's FIRST resize event always baked (its size key started empty) — Safari's bar, a share sheet, a keyboard → everything baked at 0; PLAY AGAIN / REMATCH then played with the HUD in the corner, and nothing re-baked it.
- **The fix** (`hudgl.js` · `stage.js`): a bake is OWED and paid in the first frame whose page can be measured (visible, the stage + the number's node > 0, never on the end screen); looked at again (`check`) at a resize / pageshow / visualViewport resize / the way back (one 150 ms settle), at a look shown, at a run's start; baked ONCE only if the size changed or the number sits > 8 px from its source. The match's rail / names / callouts come back with it (before: gone until the next floor). Never a per-frame read; THE ZERO-DOM-CHANGE check stays green.

## GROUP 2 — THE MATCH's LAST 10 s
- The clock: its own 34 px glyphs (hot pink edge at night, the number's dark outline by day), from 0.8 to 1.0 over the ten seconds, + a 0.14 pulse each second. Clear of the number by ≥ 6 px (390, "189" at the pulse's top), the rail ≥ 252, the edge 14. Reduced motion: big, no pulse.
- The tick = JAYWALK's `runway-tick` (0.18 s, Ben's own, CC0) — the STOPWATCH file is a 2 s loop of two ticks a second (176 KB): it does not fit a tick a second. THE BELL = HIGH RISE's crystal bell an octave down (CC0). No new file. On the SFX bus, the limiter, mute respected.
- Never on the podium, never for a second that went by unseen (the page hidden), never solo / the daily.

## GROUP 3 — THE HELD WINNER
- ONE rule in `core/match-report.js#heldWinners` for FREEFALL, JAYWALK and HIGH RISE (the three shared "nobody wins"). The night's points + Call the Winner are moved by the SERVER once the match is counted (`held.js#passNight`); the podium's order is the replay's. Named calls: the held first takes 2nd's night points (2) · its own XP / rank as before · refused runs (a copy, a forged log) never win · honest runs all tied = a draw among them · a full tie stays a draw · of one profile's two seats with equal rank the one that did NOT win is kept.

## THE BUDGET
FREEFALL 606 of 610 KB (43 / 46 modules) — it was 609 with the new code; three long comments moved to docs/freefall.md (proof.js#11, #12 · tuning.js#wrap). Nothing raised.

## THE TESTS
TESTS_HERE

## THE SPEED (Beelink, Chromium, 390 × 844 @3×, tier 2, `?fps=2`, two runs each)
SPEED_HERE

## OPEN FOR BEN
OPEN_HERE
