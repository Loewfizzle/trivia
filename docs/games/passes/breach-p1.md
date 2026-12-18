# BREACH — P1: THE TERMINAL PICTURE (Dec 18 2026 — the look only: eight stills + the lab page; no game)

The owner approved a mock-up of the terminal (Dec 16). This pass FINISHES it — the same machine, layout, camera, colours and light
directions — as rendered stills, and puts them on an open lab page for his phone. Nothing else of BREACH exists yet: no engine, no
rules, no sound, no daily row. The game's doc: `docs/breach.md`. The owner's decisions: `docs/games/plan.md` "BREACH — P1 THE TERMINAL
PICTURE". P2 (playable) starts only after he approves the picture.

**RE-PUBLISH: NO** — zero server writes: `database.rules.json`, `/api` and every server file are untouched. No other game, no daily,
the city and the rules were not touched.

## OPEN FOR BEN
1. **THE PICTURE IS YOURS TO APPROVE** — https://www.neonspeakeasy.com/breach-lab on your iPhone: every key dark; hold a key and it
   lights; the small MOCK-UP button (bottom right) flips to your mock-up and back. Nothing else is built until you say yes.
2. **THE EYES ARE CUT THROUGH** (my call, yours to overrule): so that a BLACK symbol on its blaze still tells itself by outline, the
   alien's eyes, the skull's sockets + nose, the gap inside Saturn's ring and the pyramid's eye are holes — dark when the key is
   dark, GLOWING when it is lit (a black alien with burning green eyes). The design document says only "the symbol BLACK in it".
3. **THE SYMBOLS ARE SMALLER THAN THE MOCK-UP'S** — that is the price of "clear inside its key, dark space all round" (the skull's
   bones, Saturn's ring and the pyramid touched the glass's edges there). The skull's bones now cross steeper and Saturn's ring is
   tipped more, to use the key's height. If you want them bigger with a thinner dark margin, it is ONE number (`br_common.SYM_FIT`).

4. **THE DARK SYMBOLS ARE DIMMER THAN THE MOCK-UP'S** — the brief asks for "about a quarter of its brightness" and the first
   reviewer called the brighter ones painted toys; they are now lit low from one side, with real shadow. If they are too dark on
   your phone outdoors, it is one row of numbers (`br_scene.py#DIM`) and a re-render of the dark frame (≈ 8 min).

Nothing else is yours to decide; the calls named below are yours to overrule.

## THE LINKS
- https://www.neonspeakeasy.com/breach-lab — the lab (hold a key; MOCK-UP flips to the mock-up)
- http://192.168.1.187:5190/breach-lab.html — the same on the beelink (that server was started before this pass: it needs the `.html`)
- The pictures (never the repo): `Downloads\NEON\breach-shots\p1\`

## WHAT CHANGED AGAINST THE MOCK-UP
| | the mock-up | P1 |
| --- | --- | --- |
| the metal | procedural noise for steel + rust | scanned scratched steel breaking into scanned rust + flaking paint; edges rubbed bright, dirt in the corners, drips under every screw, vent and lip |
| the wall | a flat plane, the carving a bump | a real mesh: scanned damp stone blocks, the eye + the signs CUT into it |
| the symbols | six shaded PICTURES on flat cards | six REAL reliefs (one stone, one chisel), lit by their own lamps, standing under the glass |
| the glass | a thin tinted cover | a thick block (IOR 1.5): real refraction, ground edges, fingerprints + smears in its sheen, a few chips, a soft band of reflection |
| a symbol in its key | the bones, the ring, the pyramid touch the edges | every one fitted into one box: dark glass all round |
| the etched signs | the SUN runs off the edge + into the monitor's frame; the ring, hourglass, eye are tight | all six shrunk + centred on their strip, ~0.19 units clear both sides — measured by the script that draws them |
| a lit key | Saturn white on a cyan card (the old look) | LIT = INVERTED for all six: a solid blaze, the symbol black, a rim of light on its cut edge, its colour spilling on the collar, the plate, the neighbours' sides |
| more bizarre | — | a patched corner (top left), a crack from a chip in the top edge, extra wires, grime |
| the frame | 10 units wide (one phone) | a 16-unit master: room left + right for short phones + desktop |

## WHAT IS REAL TO JUDGE, WHAT IS A PLACEHOLDER
- **REAL (judge these):** the machine, the six symbols, each key dark and lit, the spill, the glass, the signs, the wall, the framing
  on your phone.
- **PLACEHOLDER / NOT IN THIS PASS:** the monitor's text is the mock-up's still (the game draws it live later, over `empty.webp`);
  the cross-fade's timing (0.07 s in, 0.13 s out) is a first guess; a key does not SINK when pressed (P2: the stills are one
  geometry); the room does not wake up, the eye does not open (P2b); no sound.

## THE THREE REFINE PASSES (each on real pictures, beside the mock-up)
1. **The first drafts (33 → 66 % size):** the steel too dark, the rust barely there (the scans' colours are sRGB: the steel was at
   44 % of its tint) → re-levelled; the etched signs dim → paler + cut deeper; NS-9 eaten by rust → the stencil's wear eased; the
   glass MILKY (a rough refraction blurred every symbol) → what is seen through the glass is a clean refraction, the smudges live in
   its reflection only; the lit symbols GREY + glossy → black, with a rim only at the cut edge; every blaze WHITE → strengths cut to
   a third (AgX pales a bright saturated colour), then a radial fall-off; a bent SECOND PICTURE of each symbol in the glass's
   bevelled edge (a prism) → the block's sides ground matt, its bevel ground glass.
2. **The page at 375 / 390 / 402 / 430 + 1440 × 900 (a half-size set):** the band's signs lost under rust + flaking paint → a
   "kept clean" map holds the rust back under every sign and the stencil; dark red drips read as blood → the rust no longer follows
   the drips (they are grime); the carvings read as CLAY (a lumpy grain) → a fine tooth only, a matt stone; the lit key's light did
   not reach its own collar (the glass block shaded it) → only the metal shades the spill, then doubled; the symbols sat off-centre
   under the thick glass away from the lens's axis → each stands 2.75 % further out; the skull's sockets given a scowl, the alien a
   heavier brow + hollow cheeks; the symbols enlarged 7 % (the fit box 0.86 → 0.92).
3. **The full-size set, at true phone size on the page (1x + 3x):** every lit key instant; then THE FRESH-EYES REVIEW (below) —
   what it flagged was fixed and the whole set rendered again before the push.

## THE FRESH-EYES REVIEW (a reviewer that did not build it — its notes: `Downloads\NEON\breach-shots\p1\reviewer-notes.md`)
It judged every frame at true phone size (430 pt, 1 px = 1 pt), in colour and in greyscale, against the mock-up and the brief.
**PASSED:** which key is lit is instant in all six frames and no neighbour looks lit · all six symbols named at a glance, dark and
lit, colour and grey · every symbol and every etched sign clear of its edges (THE OWNER'S FIX done for position) · no pill, no
brand, no real-world sign · the framing · the metal, the monitor, the wall and the cables BETTER than the mock-up.
**ITS VERDICT ON THE FIRST FULL SET: "not yet" — the keys read as a clean render, not a photo.** What it flagged, and the fix:

| # | flagged | fixed before the push |
| --- | --- | --- |
| must 1 | three lit symbols were flat stickers (the bolt had no rim at all; the alien "an emoji"; the skull a blob) — not one family; the holes brighter than the glass round them | THE RIM, one rule for all six: a line of the blaze on every cut edge + a breath of it on the faces that lean up-left (the bolt's ridge, the brow, the teeth show); a pane of smoked glass in every hole: lit, a hole is dimmer than the glass round it |
| must 2 | the dark symbols were at FULL brightness, "painted toys on a black card", nothing of the glass in front of them | the lamps cut to about a quarter of the blaze, ONE low side lamp (real shadow), a darker less-poster stone; the overhead tubes' reflection now crosses each symbol's top |
| must 3 | the alien + the skull flatter and less menacing than the mock-up's | the side light + shadow; the skull re-cut (a longer cranium, cheekbones, hollows under them, a real jaw); the alien's eyes are domed smoked glass with a glint |
| must 4 | the skull's lit glass was grey paper, its spill the weakest | a warm ivory, a hotter middle (strength 3.6 → 4.8), its spill up by half |
| must 5 | the three RIGHT-hand signs almost invisible at phone size (they sit in the magenta lamp's shadow) | a cut line is bare + chalky (it takes any light) and keeps a 2 % glow: left and right read alike |
| should | cyan + purple milky in the middle | no white mixed into either; both a little lower |
| should | the rust: pale pink hard-edged blotches (the scan's paint chips under the magenta lamp) | only the scan's RUST is kept (its paint chips stay steel), pulled toward the mock-up's orange-brown |
| should | the Bitcoin crowded its key | 10 % smaller |
| should | the crack looked drawn | the steel is lifted along the split, the split cut deeper |
| should | the spill tinted the FAR sides of the neighbours' collars ("a glow filter") | the spill lamp sits low: the sides that face the lit key catch it, the far sides almost none |
| should | the room beside the machine was a mirror image (desktop) | the right-hand column of wall carvings is its own |

**THE SECOND FRESH-EYES RE-CHECK** (another reviewer that had seen nothing — `reviewer-notes-2.md`) judged the fixed set: every lit
key instant, none washed out, no neighbour lit, the right-hand signs read, the Bitcoin no longer crowds, the rust warm, the lit
bolt "the best of the six", the alien "carved and a little menacing" — and **"not yet, but close: one short pass away"**. Its
list, and what that last pass did before the push:

| flagged in the re-check | fixed before the push |
| --- | --- |
| the lit skull: white "goggle" sockets + nose brighter than its glass; the skull grey, not black | the panes in every hole darker (they pass a fifth of the blaze, was half); the rim on the WHITE key at 30 % (a full rim bleached the skull); the sockets cut under a slanted brow — a scowl, never two round holes |
| the lit Bitcoin's rim a band as wide as its stroke ("a B inside a paler B") | its chisel cut narrowed (the bevel 0.11 → 0.05): a thin rim, more black |
| the dark six not level: alien, bolt, pyramid vivid — Bitcoin + Saturn much dimmer; the dark Bitcoin rust RED | the six lamps levelled by eye at phone size; the dark Bitcoin's lamp + stone are amber (its blaze is unchanged) |
| the crack still a thick black zigzag with a white edge | a hairline with two short spurs, its lips almost flat |

**LEFT AS IT IS (named, not hidden):** the second reviewer's remaining notes — the etched signs look PRINTED rather than worn in
(crisp even strokes: kept crisp, they are small and were the owner's named fix); the sun + chevrons are whiter than the triangle and
the three right-hand signs (those sit in coloured light); a faint cloudy patch above the symbol on the lit cyan + purple (the
overhead tube's reflection in the smudged glass); dark crimson stains on the band + right of the keypad (rust under the magenta
lamp); the wall greener + the steel colder than the mock-up's; the skull's bone ends the tightest fit of the six (clear, ~7 pt);
the white key the flattest blaze (white can not glow whiter). And from the first review: the etched signs are still crisp where they cross old rust (the rust is now held back under
them instead: a sign lost under rust is a sign not there) · the carved eye is cut by the top of a SHORT phone (375 × 667 shows only
its lower lid) and of a desktop window — the machine may not be cropped and fills that height; on 390 / 402 / 430 it is whole · the
wall's stone is speckled at phone size · the metal's grain shows its scan's limits at 3x only · in greyscale all six blazes are the
same white (position + symbol tell them apart: by design, never colour alone).

## THE NUMBERS
- The master: 2080 × 2816 (16 × 21.667 units at 130 px a unit — the mock-up's 10-unit window is 1,290 px: a 430 pt phone at 3x).
- A full-size set on the beelink (Cycles, HIP, 512 samples): ≈ 8 min for the all-off frame + ≈ 3.4 min a window × 7 ≈ 32 min.
  Four full-size sets were rendered: the first for timing + the full-size look (stopped after three frames), the second = the
  first reviewer's set, the third = the second reviewer's, the fourth = shipped.
- `assets/breach/`: 9 WebP files, 2.28 MB in all (the master 776 KB · a light layer 128–246 KB · the empty plate 344 KB · the
  mock-up 159 KB) — quality 93 / 95: the budget was "about 3 MB".

## THE PROOFS (a look-only pass: no game suite, no speed season)
- The unit suite: green (`node tests/unit.mjs` — + `tests/breach-lab.test.mjs`, 8 tests).
- `tests/integration/breach-lab.mjs` (real touches, a plain server on :5196): 59 / 59 — every key dark at the start, a tap lights
  ITS key only for ≥ 0.4 s, a hold keeps it, the flip, the request list (its own 14 files, no `/api`), the machine whole at
  375 × 667 / 390 × 844 / 402 × 874 / 430 × 932 / 1440 × 900, edge to edge on every phone.
- THE PAGES LOAD (`kit/page-loads.mjs --only /breach-lab`): OK in Chromium + WebKit. (From Git Bash the path needs
  `MSYS_NO_PATHCONV=1`: the shell rewrites a leading `/` into a Windows path and the check then runs NO page and prints nothing.)
- The pictures (never the repo): `Downloads\NEON\breach-shots\p1\` — the eight full-size frames (`breach-*.png`), the six-lit
  sheet at true phone size (`sheet-six-lit-430pt-1x.png` + `-3x.png`), the side by sides with the mock-up, the two reviewers'
  notes, `final\` = the page shot at every size (+ `3x\`), `refine2\` + `review\` = the earlier rounds.

## AFTER THE PUSH
- The cloud: GREEN (run 50345416018 — unit + sims 5 / 5, rules + /api + smoke). Live at 91ce58bb.
- The live page checked after the deploy: https://www.neonspeakeasy.com/breach-lab answers 200, serves the shipped manifest
  (`v 1c39e8e233`) and all eight pictures, is READY in a browser at 375 × 812 with the master placed exactly where THE FIT says, a
  key takes its press, and the request list is its own files only (no `/api`).
- Every server this pass started is stopped (its `serve.mjs` on :5196; no emulators were needed). The owner's :5190 preview
  server was left running, untouched.

