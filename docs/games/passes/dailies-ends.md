# DAILIES: NOTHING CUT OFF + TWO END SCREENS (Dec 24 2026)

Ben's iPhone (home-screen app, 402 × 874, Dec 24): THE PASSWORD's bottom key row cut in half, a black strip under it; both painted end screens' buttons look pasted on. The owner's calls: docs/games/plan.md,
the section of the same name. No change to rules, scoring, painted art or sounds. RE-PUBLISH: NO.

## PART 1: NOTHING CUT OFF
- **The fault was Dec 23's fix.** `js/daily/tall.js` made the run as tall as the screen (874) in a window of 812. iOS shows only those 812, so the lowest 62 pt were out of sight: the keys at 772 to 838. It
  comes and goes with iOS's own fault (Dec 21 filled the whole 874).
- **Now** `js/daily/foot.js`: the run is `inset: 0` again; if `innerHeight` or the visual viewport is smaller than the layer, the smaller one wins. The page behind takes the painting's colour at its foot
  (`foot-colours.js`, made by `scripts/build-daily-foot.py`), per game, look + door, darkened with GLOW WORDS' end card; put back on leaving. Whether iOS paints its strip in it is not known.
- **The phone's own numbers:** one SHORT PAGE report a session through /admin's phone reports (`errlog.js#phoneReport`, `log-pure.js#REPORT_KINDS`, its own buckets).
- **Before → after, a window of 812 on 402 × 874:** THE PASSWORD's bottom row 772 to 838 (26 under the window) → its foot at 776; 873 on 430 × 932: 822 to 893 → inside. A full window and Safari: box for box
  the same (60 screens compared with the code before).
- **Red on the live code first:** `daily-tall --only=cut`, every PASSWORD play screen + both end screens' buttons.
- Not touched: JAYWALK's own copy of the stretch (`js/games/jaywalk/tall.js`): an inbox entry to its next pass.

## PART 2: THE TWO END SCREENS
- **COAST CLEAR:** the dark box is gone. SHARE (left, unlit) + BACK TO / THE DAILIES (right, lit) are DIG's + BEACON's own glass in the painted wells. The result has the whole face; the slab
  with the thin line is gone: the glass under the result is play's own (night + day).
- **THE PASSWORD:** the plate's dark box + gold line are gone. Two wide keys, drawn by the keypad's own rules, on the bare wood; BACK in the machine's amber. The countdown is on the small tag. The
  result fills the panel, the grids in the game's own tile colours.
- **No tap by accident** (`js/daily/end-keys.js#tapGuard`): nothing presses until the buttons are fully in and every finger has lifted once.
- **Sizes, before → after (pt):**

| | 402 × 812 | 402 × 874 | 430 × 932 | 390 × 664 | 375 × 667 |
| --- | --- | --- | --- | --- | --- |
| THE PASSWORD's squares, 6 + 6 guesses | 11.1 → 20.3 | 12.0 → 22.1 | 13.0 → 23.8 | 10.2 → 18.6 | 10.3 → 18.7 |
| COAST CLEAR's squares | 30.8 → 33.2 | 33.2 → 33.4 | 35.8 (the same) | 27.2 → 30.9 | 28.0 → 30.8 |

- THE PASSWORD's keys: 295 × 44 → 283 × 56 (402 × 812). COAST CLEAR's: 357 × 48 stacked → the two glasses side by side, 155 × 84 by night, 143 × 54 by day; BACK's label 14 pt or more everywhere.
- **Calls made here:** two short grids stand one over the other when the squares get at least a quarter bigger (they fill the panel); BACK on THE PASSWORD is the amber of ENTER when a word is ready;
  the tiles in miniature carry the colour-blind marks only with that setting, as in play.
- **Red on the live code first:** `daily-tall --only=ends` (no part of the machine, site buttons under the window). TAP A TICKET's sheet: part for part and picture for picture as before.
- `cc-radar`'s end-stack test keeps both old measures (the box's room and the pass before) as floors: no square is smaller anywhere.
- **NOT tested:** a real iPhone.

## THE CLOUD's RED (Part 2's run, 51649905191), and its fix
- `e2e-room-doors` "LEAVE with no signal → the city after 7771 ms": nothing of this pass is on that path. LEAVE gives a dead line 2.5 s (about 2,560 ms in 20 runs before). The check counted 6 s on the
  test's clock, so a page that stands still counted too. Shown by freezing the page 5.4 s on purpose: the old check says 7785 ms, red.
- Now the phone times itself and takes off the time its page stood still; the limit is still 6 s. A LEAVE broken on purpose (it waits for the dead line) is red; green on one slow core. A third
  tagged push, test + docs only.
