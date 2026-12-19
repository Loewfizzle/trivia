# SIDEWAYS — HOTFIX: THE SCORE'S DARK BLOB (Dec 18 2026)

The owner's call: `docs/games/plan.md` "SIDEWAYS — THE SCORE'S DARK BLOB (Dec 18)". The design: `docs/sideways.md` "THE CRISP EDGE".
RE-PUBLISH: **NO** (look only — no rules, no server change).

## STEP 0
- The owner's decisions appended to `docs/games/plan.md` (commit 39c584f1). The inbox read at the start: no entry addressed to this pass. The
  cloud at the start: GREEN (the last tests run 50424497706 success; the rest skipped). The lab export (`scripts/lab-export.mjs` from the live
  site): 242 marks, no open FIX.

## GROUP 1 — THE CRISP EDGE
- `css/sideways-lab.css`: 7A's stacked day glow (`.sw-app[data-look='day'] .sw-corners` — 22 soft shadows up to 26 px) and the night's
  `0 0 16px` glow + the hard `0 4px 0` drop (it doubled the small lines) → `.sw-corners` = an 8-copy outline **1.25 px** + `0 1.5px 2.5px`
  (75 %); `.sw-corners .sw-num` = **1.75 px** + `0 2px 3px`. Day + night the same; STREAK keeps its gold. `?scoreglow=` (the lab's A/B) gone
  (`stage.js`, `play-keys.js#LAB_ONLY`).
- The GL HUD: every blur now under `BIG_BLUR`, so the glyph atlases bake the edge in the SHARP layer at 3× (no 1× glow layer). THE CUT —
  `kit/hudpaint.js#glyphSet(el, chars, cut)`: the edges' layer has the letters cut out (`destination-out`), so a faded block lays no dark
  under its letters. On for the number, the tally, STREAK (`hudgl.js` codes' 4th argument); FREEFALL's sets never cut.

## GROUP 2 — THE FADE + THE END SCREEN
- `hudgl.js#FADE.lo` 0.3 → **0.45**; every layer of the block takes the one alpha (the cut makes that true under the letters too).
- THE END CARD: `stage.js#scoreOff` (`state === 'out'` — the lab's card — or `'end'` while not watching a match) → the HUD record's `sa` = −1
  (the GL block hidden: `blk`) + `.sw-noscore` on the stage (`?hud=dom`'s block `visibility: hidden`). The next run's start brings it back.
  The console's own end screens (`screen.js#showFinal`, the daily's card) turned the whole HUD off already — this was the test page's.

## GROUP 3 — CHECK
- **THE PIXELS** (`tests/integration/sideways-lab.mjs --only=glow` — rewritten: 7A's "number vs the brightest tenth 4 – 14 px out" check
  REQUIRED the blob; now ONE frame drawn three ways in one task, the frame's `dt` held at 0 so the weather stands still — the picture alone ·
  + the HUD whole · + the HUD at `FADE.lo`; 390 + 430 @3, the four day skies + the busy road `seed=187&from=11` by night and day):

| | before (7A's glow, 30 %) | after |
| --- | --- | --- |
| the number vs its outline (0.6 – 1.5 px out) | 19.2 – 19.7 : 1 | **19.9 : 1** |
| the picture's light kept 5 – 14 px past the number (day) | **21 – 24 %** (the cloud) | **100 %** |
| faded: the letters vs the light behind them (day) | **44 – 68 %** (the dark stamp) | **116 – 168 %** (a light ghost) |

  The check: **57 / 57**. Two first-run reds were the CHECK's (named, fixed in the check — never loosened): the outline's faded light is read in
  linear light but the GPU blends sRGB-coded values ((1 − 0.45)^2.2 ≈ 27 %, measured 29 – 42 %); and the night's weather moved between the
  three draws (the view integrates its flakes by the frame's `dt` — now held at 0 for them).
- **THE END SCREEN** (the same group, the test page): the corner score hidden under the end card — night, day, `?hud=dom` — and back at the
  next run's start.
- **THE SHOTS** (`Downloads\NEON\sideways-score-hotfix\`): `before\` + `after\` (the whole canvas, full + faded, 390 + 430, the four day skies,
  the busy road night + day; `corner\` = the corner crops) · `before-after-390.png` (side by side at about phone size) · `score-end-390-*.png`
  (the end screen) · the `corner` + `cover` groups' shots in `after\` (1440 × 900 included). Looked at by eye, two rounds: crisp over the white
  clouds, every line readable whole, a light ghost faded, no blob; the end screen shows ONE score.
- **THE COVER + THE CORNER** (`--only=corner,cover`): **90 / 90** — the fade now reaches 45 % in 83 – 135 ms, whole again in ~0.52 s.
