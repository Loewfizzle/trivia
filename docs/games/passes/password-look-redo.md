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

## GROUP 2 — THE FRESH-EYES REVIEW (a separate agent: ONLY the stills, the shots + the owner's list of live pieces; three rounds) (961618b2)
**Its answers, every round, all four screens:** (1) same composition YES · (2) scene + name plate + peephole / wheel as in the still YES (the
painting pixel-identical: mean difference 1–2 / 255 outside the live pieces) · (3) tiles in the painted slots YES · (4) keypad on the plate as in
the still YES · (5) anything added NO (only the owner's two corner buttons; the tag reads "3 OF 6 LEFT" where front-night's still says 4 after
three guesses — the game's true count). **Every other size:** composition kept, nothing cropped (430 × 932 · 390 × 844 · 402 × 874 · 430 × 746 ·
375 × 667 · 390 × 664 · 375 × 548 · 1440 × 900 · 820 × 1180).
**Its differences → fixed:** the corner buttons (a white disc by day, the brightest thing not in the still; on a desktop / an iPad the music at
the column's edge) → the tag's own style (a near-black plate + a brass ring) in both looks, each in the SCREEN's corner · the ruled-out keys'
letters → the still's dim neutral grey (#5f5850) · the lit tiles' glow (first half the still's, then 2× after a fix) → matched by measurement ·
the lit tiles' rim → a flat ~3-pt band, a crisp step into a rounded face (the still's inset cap) · the tag's text (soft: its canvas was resampled
to a fractional box) → whole device px, the still's bright cream, its spacing · the lit keys' halo → gone (the still's are flat) · the unlit key
letters (round 2 dimmed them on a misread; the reviewer corrected itself) → back to the still's cream.
**Left, named (zoomed-in only):** the tag's strokes a hair heavier than the still's (Georgia bold is the phone's own serif; the stills' is not
on an iPhone — the amount of ink is now within 2 %) · the tile letters ~1 pt taller and up to 3 pt wider in places (the same font reason) · the
top key row ~1.5–2 pt left of the still's · the desktop's sides near-black (the owner: "blurred + darkened").

## OPEN FOR BEN
- **The still wins over two house rules (your words: "the still wins") — say if either should flip:** (1) the WHITE letters on the lit glass
  (2.4 : 1 on the green, 2.1 : 1 on the gold — the house floor is 4.5 : 1; a dark letter is a one-line change in `letters.js#INK`) · (2) a
  ruled-out KEY's dim letter (#5f5850, 2.9 : 1 — `--pw-key-dim`; 4.5 : 1 would be #807a72, clearly brighter than your still).
- **375 × 548 (Safari with its bars on the smallest iPhone):** no fit keeps a 34-pt tile + a 40-pt key without cutting THE BACK ROOM's name plate
  + half its wheel; it keeps the whole composition: tiles 28 pt wide, keys 38.6 pt tall (their tap cells 44 pt tall). Every other size holds
  the floors. Your call if the floors should win there (a crop of the back room's top).
- **The colour-blind marks:** your stills show no bar / dot, so they show only with SETTINGS → Colour-blind colours on (which also swaps the
  green / gold for blue / orange). By default, right / wrong spot is by colour alone — as your stills.
- **The tag's count:** front-night's still says "4 OF 6 LEFT" after three guesses; the game says the true "3 OF 6 LEFT".
- Named calls, yours to overrule: ONE fit for all four paintings (the keypad never moves at the reveal — on a short screen the front door is a
  little smaller than it could be) · the end screen's buttons on the plate (the result in the panel) · the run's ‹ BACK + music as dark brass-
  ringed discs (your still has no corner buttons) · the tag 13.6 pt at 430 (your still's line width; Georgia is wider than its serif) · the
  board clears under the flood before THE BACK ROOM's painting comes in (same total timing) · front-day + back-night: the tiles in the PAINTED
  slots where your still drew its right-hand column up to 4 pt right.

## THE FINAL LOCAL RUN (the Beelink, one at a time, this pass's own emulators + `DAILY_TEST=1 serve.mjs :5196 --emu` + `serve.mjs :5197 --emu` + a plain `serve.mjs :5195`)
unit 3,971 / 3,971 · `password-look.mjs` STILLS 4 / 4 · FIT 74 / 74 · ENDS 11 / 11 · LOOK 4 / 4 · PERF 3 / 3 (390 × 844 @3x, CPU slowed 4 ×:
584 frames, **p95 16.7 ms, Layout 0, image decodes 0**) · `e2e-password.mjs` FAST 42 / 42 · the smoke 42 / 42. WebKit (Safari's engine): two
screens shot at 430 × 932 @3x (`shots.mjs --wk`) and checked by eye — the same as Chromium. Rules + /api untouched (RE-PUBLISH: NO).
**The shots:** `Downloads\NEON\password-redo\compare\` (the four side-by-side pairs, still left · game right) + `compare\sizes\` (every size, the
end screens, the reveal's frames, the look switch); the overlay shots: `Downloads\NEON\password-redo\overlay\`; WebKit: `…\webkit\`.

## THE CLOUD
The ci-tagged push 6db6af66: `tests` 50563993698 GREEN (unit 5 / 5 shards + rules + /api + smoke) · deploy-watch 50563993917 SUCCESS (LIVE).
No harbor run (a game pass). Servers: this pass's emulators + serve.mjs :5195 / :5196 / :5197 stopped by PID at the end; the owner's :5190 left
running (the preview links).
