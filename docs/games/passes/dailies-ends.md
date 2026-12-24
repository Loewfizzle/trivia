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
