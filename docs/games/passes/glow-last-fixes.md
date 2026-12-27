# GLOW WORDS ANY TIME: THE LAST FIXES — the pass log (Dec 27)

Ben's order: `docs/games/plan.md` "GLOW WORDS: THE LAST FIXES (Ben, Dec 27)". How it works: `docs/glow.md` "ANY TIME". **RE-PUBLISH: NO** (nothing new; the file from the pass before is still the one that turns the friends' squares on).

## Built
1. **The end of a match**: the players' slim cards; plain rows until they are there. 2. **The squares** pop in the player's own colour, every word. 3. **BEST WORD**: "AND 2 MORE". 4. **NEXT ROUND IN 6**.
5. **PLAY AGAIN on a weak line** asks again for 6 s. 6. **An overdue round** asks its line every 4 s, not three times a second.

## Decided here
- A player who left: his LEFT stands on the card's own second line (LV 68 · LEFT), so nothing hangs under a card. When everybody is level the places are "=", without medals (EVERYONE TIED = a draw).
- At 375 pt the columns for place and points are narrower, so a 12-letter name on a picture card is whole. Eight players scroll there and in a browser tab with its toolbars open; WINNER, REMATCH and ROOM stay.
- The 6 seconds of PLAY AGAIN start with the first "no such match", not with the first try: a phone without any line keeps trying, as before.
- The pop waits 0.2 s when the whole row of squares is only just fading in, so the first word of a round is seen.

## The look review (pictures: Downloads\NEON\glow-last-fixes)
375, 390, 402, 430 and 1440 × 900, day and night, with the iPhone's safe areas and with Safari's toolbars, 2 / 5 / 8 players with 12-letter names, real cards.
- First pass: the words touched the card and MAXIMILIANOS was cut at 375 → narrower columns, a slightly wider list.
- Second pass: at 390 × 664 the list ended exactly after the sixth row and nobody could know of two more → a small arrow; NEXT ROUND IN stood glued to BEST WORD → at the card's foot, by itself.

## Tests (Dec 27)
- Unit: 4832 of 4832 (after the rebase onto BORDERLINE THE FIXES; solo + match played once more there). New: NEXT ROUND IN, `askBoard` (a late room write, given up after 6 s, any other refusal at once, no line), an overdue round's writes counted (3 at most in 13 s).
- `e2e-glowany` whole, nine parts, all green; new in it: PLAY AGAIN with the room's write 3 s late (six times `no_match`, then the board), the end's slim cards, the host's phone dying with the end of a round (the
  standings 8.3 s after it), a refresh pops no square, a square's own colour.
- The daily: `e2e-glow-daily` 20 of 20, `daily-glow.test` 10 of 10. Smoke 48 of 48. `glowany-server.test` 13 of 13.
- **One red, not ours but closed:** `e2e-glow-daily-b`'s frame check (8.6 % long frames) measured while another pass's unit suite and browser match ran on the same PC. It never took the one-run lock: it does now
  (`timing: true`), and waits for a quiet PC like every other speed check. Measured there: 0 of 470 frames over 20 ms, 28 of 28 checks.
- **The first cloud run (2f53f6ea): one job of ten red**, the phone suites, and not from this pass: JAYWALK and HIGH RISE showed no first screen because that runner's Chrome had lost its WebGL. The same messages at the
  same seconds here with WebGL taken away, all green with it. Closed in the test's own browser (docs/testing.md "NO WebGL IN THE CLOUD"); nothing on the site changed.
