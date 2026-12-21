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

## THE FRESH-EYES REVIEW (a separate agent — only the stills, the crops, every size, the end screens, the clip frames; two rounds)
- **Round 1 — YES on Q2 (the end board) · Q3 (the breath) · Q4 (the tag) · Q5 (premium, mostly); Q1 YES with one NO detail:** the night time's
  digits sat ~7 pt left of the window → measured: the trace stops at the bevel's shadow (x 397), the painted glass runs to 429 → each window's
  digits now centred on its PAINTED glass (`glyphs.js#LED_CX`, measured per look; the other three were within 1.5 pt). Also taken: the clear's
  headline time in the headline's face + glow (plain mono "looked bolted on"), the button tray 86 → 95 % (the empty wells showed through at a
  desktop), the caught harbor dimmed 0.62 → 0.82 (its blue 1s borderline at 375), the day breath's low 25 → 15 % (the cream console washed a
  25 % low out — it read "lit" more than "breathing"), the preview's tag beside ☰ at a desktop too. Not taken (THE RADAR's approved layout):
  the tray rising over the face's foot on short screens + the 48-pt buttons; the white band in the caught clip = the drones' converging
  spotlights (the moment).
- **Round 2 — YES on all five.** Left, named: at 1440 × 900 a very faint outline of the empty wells' lips just above SHARE.

## FOUND + FIXED ON THE WAY
- e2e-daily stopped (FATAL) after 97 checks on `.gk-kb-r3 .gk-go` — THE PASSWORD's brass keypad (BIGGER TILES) has no kit row r3; the ENTER
  press now uses e2e-password's own `.pw-kp .gk-go` → the whole suite runs: 176 / 176 (it was reported 97 / 97 before — the run had stopped).
- My own clip + perf breath checks compared the looks' start times with `===` (121.8 vs 121.80000000000001 — the same clock) → within 0.01 ms.
- e2e-coastclear reads the drawn countdown from its timer's aria-label.

## THE FINAL LOCAL RUN (the Beelink, one at a time; the final build)
unit 4,021 / 4,021 · e2e-coastclear 44 / 44 (DAILY_TEST=1 DAILY_TEST_PAIR=off — today is not a COAST CLEAR day) · kit/cc-touch ALL GREEN ·
cc-squares 9 / 9 (every size ≥ THE RADAR's BEFORE) · e2e-daily 176 / 176 · smoke 42 / 42 · cc-look STILLS 2 / 2 · ENDS 60 / 60 · PERF 13 / 13 —
390 × 844 @3x, CPU 4 ×: a whole game p95 16.7 ms (1 of 1,463 frames over 25 ms) · mid-game with 2 lamps breathing p95 16.7 · the caught end
screen with 3 breathing p95 16.7 (night) / 16.8 (day) — Layout 0 + image decodes 0 in every window · cc-moments 44 / 44 (+ the re-run of the
breath moments 16 / 16). Rules + /api untouched (RE-PUBLISH: NO). No inbox entry was addressed to this pass; none arrived during it.
Everything for the owner: `Downloads\NEON\coastclear-radar\polish\` — compare\ (the stills side by side + the LED crops at 3×), sizes\, ends\
(every end size), clips\*.mp4 (dig · chain · beacon · spotted · caught · win, night + day), review\ (the lamp strips + contact sheets).

## OPEN FOR BEN
- A clear's big time now sits ON THE HEADLINE's ROW ("COAST CLEAR 2:03", the headline's size) — the only way to reach 1.5 × at 390 × 844
  inside the face (the 12-row harbor is height-bound); the LED window above shows the time big in red too. Say if you want it back on its own row
  (the board then ~1.25 ×).
- The day breath's low is 15 % (the brief's ~25 % by night) — the reviewer found 25 % too shallow on the cream console.

## THE CLOUD
The ci-tagged push efc1336d: `tests` 50742865218 GREEN · deploy-watch 50742865183 SUCCESS · Vercel Production SUCCESS — LIVE at 06:26 UTC
(1:26 am NY Mon Dec 21): `/js/games/coastclear/glyphs.js` carries segSheet, `/js/games/coastclear/sfx.js` glassTick, `/audio/sfx/coastclear/
dig-1.mp3` 404. No harbor run (a game pass). Servers: this pass's emulators + serve.mjs :5195 / :5197 / :5198 / :5199 stopped by PID; the
owner's :5190 left running (the preview links).
