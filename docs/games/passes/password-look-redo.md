# THE PASSWORD — THE LOOK REDO: BUILD EXACTLY THE APPROVED STILLS (Dec 19) — the pass log

The owner's decisions: `docs/games/plan.md` "THE PASSWORD — THE LOOK REDO (Ben, Dec 19)". The game's doc: `docs/password.md` "THE LOOK REDO".
LOOK ONLY: no rule, no score, no server change (RE-PUBLISH: NO). Built on the Beelink.

## GROUP 0 — the start
- `gh run list`: no red (LOOK PASS 1's push 50548804946 green; every later run skipped). THE INBOX: nothing addressed to THE PASSWORD. THE
  LAB's export: no open FIX mark. STEP 0: the owner's decisions appended to `docs/games/plan.md` (5f9f709c).

## GROUP 1 — THE APPROVED STILLS, BUILT (ea139d0b)
- **REMOVED:** LOOK PASS 1's 22 rendered pictures (`assets/password/`), its Blender rig (`scripts/password-render/`), the wide desktop layers,
  the two-lamp door row (`doors.js`), the vault model's CC BY credit (its scans' courtesy line too — one Grok courtesy line instead). KEPT: the
  painted letters (now sized by the stills' cap height, non-square tiles), the keypad's API + hooks, the zero-layout / zero-decode rules, the
  colour-blind tokens.
- **THE PICTURES** (`scripts/password-pack/pack.py`): Grok's four PNGs → WebP q 84 (high tier) + `-2x` q 80 (low tier) + a 72 × 156 pre-blurred
  `-blur` (a wider screen's sides). 12 files, 1,551 KB; a night run 436 KB high / 205 low, a day run 544 / 268 (THE BUDGET, named in the unit
  test). q 84 over q 78: the door's paint grain survives at 1:1 (compared on a crop).
- **THE MEASUREMENTS, per painting** (they differ: tiles 124 – 137 px wide, 108 – 127 tall): a template match of one painted slot against all
  30 (each column + row to the pixel, relative), the absolute place from the stills' own lit tiles (an HSV mask of the green + gold), cross-
  checked by the slots' mirror symmetry; the overlay shots (`python pack.py overlay`) checked by eye. **Two stills drift:** front-day + back-night
  draw their right-hand columns up to 4 pt right of the painted slots — the PAINTED slot wins there (the tiles sit in the slots), within 1.5–4 pt
  of the still. The plate 65–1225 × 2013–2656 on all four (as briefed); the keys from the stills (104 px faces on a 110-px pitch, rows at 2052 /
  2248 / 2442).
- **THE LIVE PIECES** (`view.js` · `tag.js` · `keypad.js` · `letters.js` · `css/password.css`): the stills' colours sampled (green #2ebe62 /
  rim #259b50, gold #e8a828 / rim #be8920, ruled out #141416, keys #2a2622 + brass #a77f40, the tag #0e0c0a + #b58c48); white letters on lit glass,
  cream while typing; ONE door tag (painted; lining numerals — Georgia's old-style "3" dropped under the line); the keys placed in the plate's pt.
- **THE FIT** (`fit.js`, pure): ONE fit for all four paintings (the keypad never moves at the reveal / a look switch); the door gives, then the
  door under the plate, then the calm top, then even; a desktop / an iPad at phone size, the sides the same picture blurred (+ an iPad's bands
  fading). The name plate kept clear of the status bar (back-day at 390 × 844: 2.3 pt down).
- **THE REVEAL**: LOOK PASS 1's beats + total; the board now clears UNDER the flood before THE BACK ROOM's painting comes in (the two paintings'
  slots differ — the front tiles never stand over the back room's slots).
- **THE END SCREENS** kept: the result in the painted panel (a dark backing the size of that painting's slot area), SHARE + the countdown + BACK
  on the plate.
- **The corners** = a daily run's own (‹ BACK top-left — now on the music button's disc: by day a bare navy chevron was lost over the painted
  brick, the back room's window + a desktop's blurred sides; the music top-right). The preview now draws them as a run does.
- **Found + fixed while building:** the kit dims a LOCKED keyboard's faces to 45 % (LOOK PASS 1's override was lost in the rewrite — the brass
  showed through every key while a guess was judged) · the tag's line at the stills' cap height (16.6 pt) never fit the still's tag in Georgia
  (wider capitals than the stills' serif): sized by the still's LINE WIDTH instead (14.1 pt at 430; ≥ 13 pt everywhere) · the base column lines
  on a desktop (OVERCLOCK's OC2 rule).
