# BREACH — the game's doc (P1: THE TERMINAL PICTURE — a look only; NOT a game yet)

BREACH is a Simon-style memory DAILY on a bizarre terminal in a weird underground room (the owner's decisions: `docs/games/plan.md`
"BREACH — P1 THE TERMINAL PICTURE"). **P1 built the PICTURE only** — eight stills of the machine + the open lab page `/breach-lab` where
the owner judges them on his phone. There is no engine, no rules, no score, no sound and no daily row yet; nothing starts until the
picture is approved. NIGHT ONLY, one look (it ignores the day / night setting, like THE BOUNCER).

**THE PUBLIC REPO RULE:** what a win shows (the design document's section 3B) is never written in this repo — not in a doc, a test, a
fixture or a comment (`tests/breach-lab.test.mjs` looks for coordinates in every BREACH file). The design document itself lives outside
the repo, with the owner (`Downloads\grok\breach\BREACH-DESIGN.md`).

Every pass: `docs/games/passes/breach-p1.md` (P1).

## THE LOOK (the owner's approved mock-up, FINISHED — not redesigned)
The reference is the owner's mock-up (`Downloads\grok\breach\BREACH-mockup-2.png`, shipped as `assets/breach/mock.webp` for the lab's
flip button). P1 kept its machine — the same outline, layout, camera, colours, light directions, the carved eye and the cables — and
finished it:
- **ONE OBJECT, LIKE A PHOTO:** a heavy steel terminal bolted to an old carved stone wall: the green tube on top (BREACHING LAYER 07, the
  bar, `> DECRYPTING SIGNAL_`), six big glass keys under it (2 rows × 3), etched signs on the metal, cables into the dark.
- **THE SIX KEYS** (row 1, then row 2): LIGHTNING BOLT yellow · ALIEN HEAD green · BITCOIN orange / SKULL + CROSSBONES bone white ·
  SATURN cyan · THE EYE IN THE PYRAMID purple. Told apart by OUTLINE first (never by colour alone).
- **REAL CARVINGS, ONE FAMILY:** each symbol is a real relief (one pale stone, one chisel — `br_sym.py`'s height fields built as
  meshes), standing under a thick block of glass, lit DIMLY from one low side by its own coloured lamp (real shadow in a socket,
  under a brow). **What must read when the key is lit is CUT THROUGH:** the alien's eyes, the skull's sockets + nose, the B's
  counters, the gap inside Saturn's ring, the pyramid's eye — and a pane of SMOKED GLASS sits in every such hole (the alien's are
  domed: wet black eyes with a glint), so a hole is black when the key is dark and, lit, never brighter than the glass round it.
- **EVERY SYMBOL SITS CLEAR INSIDE ITS KEY** (the mock-up's touched the edges): each is fitted into ONE box (`br_common.SYM_FIT`), at
  least 0.25 units of dark glass all round; the glass's edges are ground matt, so no bent second picture of a symbol shows at an edge.
- **LIT = INVERTED:** dark = smoky black glass, the carving dim in its colour. Lit = the whole glass A SOLID BLAZE of its colour —
  brightest in the middle, rich at the edges, never white (the skull's burns bone white) — and the carving BLACK in it, with THE RIM:
  a thin line of its blaze on every cut edge and a breath of it on the faces that lean up-left (the bolt's ridge, a brow, the
  teeth) — the same rule for all six, so none reads as a sticker. The light spills onto its collar, the plate and the sides of the
  neighbours that FACE it; a neighbour never looks lit.
- **THE OWNER'S FIX — THE ETCHED SIGNS:** the six signs beside the monitor (triangle · SUN · chevrons / ring · hourglass · eye) were
  shrunk and centred on their flat strip of metal (`br_common.STRIP_X ± STRIP_R`): ~0.19 units clear of the monitor block AND of the
  body's edge. `br_maps.py` measures every one as it draws it and refuses to finish if one leaves its strip.
- **MORE BIZARRE, THE SAME MACHINE:** a rustier plate riveted crooked over the top-left corner · a crack down from a chip in the top
  edge · drips under every screw, vent and lip · a few extra wires (a red lead off the lamp, a yellowed pair out of the top, jumpers
  down both lugs, two along the floor) — none over the keys or the monitor. No religious, hate or political sign, no brand (the
  Bitcoin sign is the owner's), NO PILLS.

## THE RENDER RIG (`scripts/breach-render/` — Python run by BLENDER, headless, OFFLINE; never on the site)
The same tool as THE BOUNCER's rig (docs/bouncer.md "THE RENDER RIG"): **Blender 5.3.1** at `C:\Users\benja\tools\`, **Cycles on the
Radeon 780M (HIP)**, AgX (Medium High Contrast), OpenImageDenoise, ONE fixed seed. RAW ART OFF GIT: everything the rig reads or writes
lives in `NS_ART_SRC\breach` (`Downloads\NEON\art-src\breach`) — the scans (`tex/`), the mock-up's own files (`mockup-src/`), the
drawn maps (`maps/`), the symbols' heights (`sym/`), the renders + the saved `.blend` (`out/`), and the two extra Python package
folders (`pydeps-sys/`: OpenCV, SciPy, Shapely for system Python · `pydeps-blender/`: Shapely for Blender's Python — installed with
`pip install --target`, never into Blender's own folder). Only `assets/breach/*.webp` + the generated `js/games/breach/frames.js` are
committed.

| script | run by | what it does |
| --- | --- | --- |
| `br_common.py` | both | the paths + THE NUMBERS in one place: the frame (16 × 21.667 units at 130 px a unit = 2080 × 2816), the machine's layout, the keys, their colours, `STRIP_X / STRIP_R`, `SYM_FIT` |
| `br_maps.py` | Python | draws the maps: the etched signs (CHECKED), the stencil paint, the grime + drips, the crack, the wall's carving (a height), the monitor's picture + the EMPTY monitor |
| `br_sym.py` | Python | the six symbols as HEIGHT FIELDS (the mock-up's shapes, cut through, fitted into `SYM_FIT`) + a check sheet |
| `br_scene.py` | Blender | THE SCENE: `-- <off \| lit0…lit5 \| empty \| all> <pct> <samples> <out.png> [border=…] [blend=…]` |
| `br_post.py` | Python | THE LENS: joins a windowed render into the all-off frame, then the glow, the dark corners, the grain (one seed) |
| `br_render.py` | Python | THE EIGHT FRAMES: the whole frame all off, then each lit key + the empty monitor rendered only in its own window |
| `br_pack.py` | Python | THE PACK: `assets/breach/*.webp` + `js/games/breach/frames.js` (+ `shots=` the owner's full-size copies and sheets) |
| `br_view.py` · `br_draft.sh` | Python · bash | a small draft beside the mock-up (the refine passes' eyes) |

```
cd scripts/breach-render
python br_maps.py && python br_sym.py                       # the maps + the six heights
bash br_draft.sh d1 off 33 48                               # a draft in ~15 s (33 % size) -> out/d1
python br_render.py final pct=100 spp=512 blend=1           # the eight frames at full size -> out/final
python br_pack.py final shots=C:/Users/benja/Downloads/NEON/breach-shots/p1    # -> assets/breach + frames.js + the owner's copies
node scripts/build-file-hashes.mjs                          # (from the repo's root — THE CARRY)
```

- **ONLY THE LIGHT CHANGES:** every state is the same script with the same camera, geometry and seed; a state switches lamps and one
  material's light. A lit key (and the empty monitor) is rendered as a BORDER render — only its own window of the frame, wide enough
  for its light to die out — and joined into the all-off frame before the lens, so the frames cross-fade with no shimmer.
- **THE STATES' LIGHT:** dark = one low coloured sun lamp a key (+ a 7 % fill), linked to that key's carving + its panes ONLY
  (light linking: it colours the stone and nothing else — the glass stays black): `DIM`, about a quarter of the blaze, LEVELLED by
  eye so the six are found equally (`DIMCOL`: the dark Bitcoin is amber — its deep orange read as rust red on this machine). Lit = those
  off, the carving's stone turned black with THE RIM (an emission by the face's own slope — `br_scene.py#carved`; `RIMK`: the WHITE
  key's at 30 %, or its skull bleaches grey), the panes in its holes passing a fifth of the blaze, the backing an
  emitter (a radial fall-off: `BLAZE`), and one LOW point light over the key that only the METAL and the cables receive AND only
  the metal shades (`SPILL` — never a neighbour's glass, carving or backing; low, so the far sides stay dark). AgX pales a bright
  saturated colour: each blaze is as strong as it can be and still be its own colour (cyan + purple carry no white at all).
- **THE GLASS:** a 0.78-unit block, IOR 1.5. What is seen THROUGH it stays sharp (a clean refraction); the fingerprints, smears and
  scratches live only in what it REFLECTS (two long soft tubes overhead: a faint band across the top of each row). Its sides are
  ground matt and its bevelled edge is ground glass. A few chips are bitten out of edges (booleans), never over a symbol.
- **THE STEEL:** the scan's scratches + stains on the mock-up's gunmetal tints, breaking into scanned RUST in patches whose torn
  edges are the scan's own (the scan's pale paint chips are left out: they read pink under the magenta lamp); edges rubbed bright
  (a bevel node), dirt where faces meet (an AO node), drips of grime. THE SIGNS' GROUND IS KEPT CLEAN (`clean.png`: no rust under
  a sign or the stencil) and a cut line is bare, chalky and never quite dark (a 2 % glow) — the right-hand strip is in shadow.
- **THE WALL** is a real mesh: the stone scan's displacement + the carving cut 0.17 deep.

### THE SCANS (all CC0 — no credit is required; listed so the next pass can fetch them again)
| scan | from | used for |
| --- | --- | --- |
| `blue_metal_plate` | Poly Haven (CC0) | the steel's scratches, stains and sheen (its colour dropped) |
| `rusty_metal_04` | Poly Haven (CC0) | the rust + the flaking paint |
| `rust_coarse_01` | Poly Haven (CC0) | the carved stone's grain (its height only) |
| `stone_wall_02` | Poly Haven (CC0) | the wall: colour, roughness, normal, displacement |
| `Rubber004` | ambientCG (CC0) | the cables |
| `Fingerprints009` · `Smear004` · `Scratches004` | ambientCG (CC0) | the glass's + the tube's sheen |
| `metal_plate_02` · `old_stone_wall_02` · `Leaking006` · `SurfaceImperfections010` | Poly Haven · ambientCG (CC0) | downloaded, NOT used |

Poly Haven and ambientCG publish under CC0 1.0 (public domain): nothing has to be credited and nothing was (the site's Credits sheet
lists what a licence REQUIRES — CC BY — so it gained no line). No model was downloaded: the six symbols are this rig's own height
fields. The monitor's letters are VT323 (SIL OFL 1.1), baked into the rendered picture — the font file is not shipped. FREE ONLY: no
account, no trial, nothing paid.

## THE FILES
```
breach-lab.html  css/breach-lab.css                      the lab page + its sheet (prefix br-; it loads nothing else)
js/games/breach/lab.js  fit.js  frames.js                the page · THE FIT (pure) · the frames' manifest (GENERATED by br_pack.py)
assets/breach/off.webp  lit-0…5.webp  empty.webp  mock.webp    the master (all dark) · a light layer a key · the empty monitor · the mock-up
scripts/breach-render/                                   THE RENDER RIG (above)
tests/breach-lab.test.mjs                                the page, the frames, THE FIT, the sheet, THE OWNER'S FIX, THE PUBLIC REPO RULE
```
- `off.webp` is the WHOLE master (2080 × 2816). A `lit-N.webp` is only the part of the frame key N's light changes (its box in
  `frames.js`), with an alpha that fades out at its edge: the page lays it over the master and cross-fades its opacity. `empty.webp`
  is the same for the monitor with no text — **the plate the GAME will draw its live text over** (P2); the lab does not show it.
- `frames.js#FRAMES.keys` = each key's tap rectangle (its collar's outer edge as the camera sees it), in the master's pixels.

## THE LAB (`/breach-lab` — `breach-lab.html` + `js/games/breach/lab.js`)
OPEN, unlisted (noindex nofollow, linked from nowhere), ZERO SERVER CALLS (three modules: no Firebase, no `/api`, no fetch, no
storage, no sound); in THE PAGES LOAD list (`kit/page-loads.mjs`). Full screen on an upright phone, edge to edge. It starts all
dark; **a tap on a key lights it for as long as it is held (at least 0.4 s)** with a short cross-fade (0.07 s in, 0.13 s out), the
other keys stay dark; **ONE small square-cornered button** (bottom right) flips between the new picture and the mock-up. Nothing else.
- **PRELOADED:** the master + all six light layers are fetched AND decoded before the stage answers a touch, each on its own layer
  (`will-change: opacity`): the first tap never flashes.
- **THE FIT** (`fit.js#fitOf`, pure — held by the test at five sizes): the machine's box (9.93 × 19.2 units) is always shown whole —
  it fills the WIDTH at 390 / 402 / 430 pt (95 %) and the HEIGHT on a short phone (375 × 667: never cropped, the master's extra
  room fills the sides). The top 10 % holds no part of the body, the bottom 5 % no part of a key. At 3x on a 430 pt phone the
  master is shown 1 : 1. On desktop the machine stands whole in the middle and the master fades into the dark beside it.

## THE PROOFS (P1 — a look-only pass: no game suite, no speed season)
- `node --test tests/breach-lab.test.mjs` (in the unit suite): the page (noindex, its own files only, named by no other page), ZERO
  SERVER CALLS (three modules, no fetch / storage / sound / frame loop), the input's rules, the frames against their manifest
  (WebP only, about 3 MB, each light layer over its own key, the keys = the rig's numbers), THE FIT at five sizes, the sheet
  (opacity only, NO PILLS, a 44 px tap area), THE OWNER'S FIX as the rig's numbers, THE PUBLIC REPO RULE + RAW ART OFF GIT.
- `node tests/integration/breach-lab.mjs "<chromium>" [<shots>] --base http://localhost:<port>` (a plain `scripts/serve.mjs`, no
  emulators): real touches — every key dark at the start, a tap lights ITS key and no other for at least 0.4 s, a hold keeps it, the
  lift puts it out, the gap lights nothing, the flip, the request list (its own 14 files), the machine whole at 375 × 667 /
  390 × 844 / 402 × 874 / 430 × 932 / 1440 × 900 with no black band on a phone.
- THE PAGES LOAD: `node tests/integration/kit/page-loads.mjs "<chromium>" --base … --only /breach-lab` (Chromium + WebKit).
- The look: `node tests/integration/shots.mjs "<chromium>" --page breach-lab --sizes 375x667,390x844,402x874,430x932,1440x900`
  (`--js` presses a key: a `pointerdown` on the stage at a light layer's middle).

