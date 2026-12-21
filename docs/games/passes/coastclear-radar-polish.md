# COAST CLEAR — RADAR POLISH (Dec 21 2026) — the pass log

The owner's decisions: `docs/games/plan.md` "COAST CLEAR — RADAR POLISH (Ben, Dec 20 late)". The game's doc: `docs/coastclear.md` "THE RADAR" →
"RADAR POLISH". LOOK + SOUND ONLY: no rule, no score, no server judging, no share-card data change (RE-PUBLISH: NO). Built on the Beelink.

## GROUP 0 — the start
- `gh run list`: no red (THE RADAR's push: tests 50728105557 green, the later runs skipped). THE INBOX: nothing addressed to this pass.
  THE LAB's export: 242 marks, no FIX — nothing to build. STEP 0: the owner's decisions appended to `docs/games/plan.md` (6ba3cdc8).
- THE BEFORE SHOTS: `Downloads\NEON\coastclear-radar\polish\before\` (the stills' side-by-sides on the code before the pass).

## GROUP 1 — THE LED DIGITS (03758e76)
Real 7-segment digits DRAWN (`glyphs.js#segSheet`): seven bevelled segments, slanted 6°, the colon two dots; every position always there with
its unlit segments a faint ghost (8.5 % night · 7.5 % day — tuned from 10 / 8.5: at 10 % the night ghost read as a second number); the
time red in four positions + the colon, the count amber in two; the digit 0.48 of the window (the stills' sans digits measure 0.43 — a
7-segment digit's thin strokes read smaller at the same height); the glow at a third of the resolution under sharp segments (the CSS
drop-shadow gone). Spacing tuned once (the first digits touched their neighbours' ghosts).

## GROUP 2 — THE GLASS TICK (c3b7c08d)
The dig synthesized in code (`sfx.js#glassTick` — the recipe exactly), four pitches in turn, the chain climbing 3 % a dig to +15 %. Measured
offline (the recipe rendered in numpy, build-cc-sounds.py's phone measure): −31.5 dB at the recipe's own gains → × 0.9 = −32.4 dB, just under
the beacon (−31 / −32) + the switch (−31). The dailies' engine plays a SYNTH entry. cc-dig-1..4 removed; build-cc-sounds.py re-run: the other
eight files byte-identical. The chain clip's audio checked: eight ticks at 2333 → 3533 Hz dominant (the glide's 0.9 f end pulls each a touch
under its start).

## GROUP 3 — THE END STACK + THE TAG + THE BREATHING LAMPS
- THE END STACK (`fit.js#endFitOf`): the stack inside the face above the buttons. The face's height is the limit (the harbor is 12 rows): to
  reach 1.5 × at 390 × 844 the clear's big time moved ONTO THE HEADLINE's ROW ("COAST CLEAR 2:03", the headline's size — it used to take a
  52-pt row of its own), the headline 30 → 25 × u, the gaps a touch tighter. Every element's size fixed in the CSS from the same numbers.
- THE COUNTDOWN DRAWN (a glyph strip → its canvas, `tickTurn` writing into a textContent sink): without it the end screen laid out once a
  second — the steady window's Layout 0 needed it.
- THE TAG: the DAY / NIGHT tag is the PREVIEW's own button (`coastclear-preview.html`, never the game's): moved beside ☰.
- THE LAMPS BREATHE (`scene.js#breathe`): the lamp group's opacity on one clock (each look's Web Animation pinned to one startTime).
