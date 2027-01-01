# BREACH — the game's doc (LIVE from Mon Dec 21 2026, alternating with HIGH RISE — P4b; P4a: the server + the rules; THE FABLE REVIEW: the final go-over)

BREACH is a Simon-style memory DAILY on a bizarre terminal in a weird underground room — **THE DAILY ONLY** (every other day, alternating
with HIGH RISE from BREACH's go-live MONDAY — THE ALTERNATING PAIRS, P4a; the owner, Dec 18 8:50 pm: no free play, no endless mode, no
single-player entry in the game list). The owner's decisions:
`docs/games/plan.md` "BREACH — P1 THE TERMINAL PICTURE" + "BREACH — P2 PLAYABLE" + "BREACH — P3 THE ENDINGS + THE SOUND". **P1 built the
PICTURE** — eight stills of the machine + the open lab page `/breach-lab`. **P2 made the lab PLAY**: THE ENGINE (pure, deterministic,
replayable — P4's server will judge runs with it), the live screen, the tones, THE TUNING PANEL + THE RUN LOG. **P3 made THE ENDINGS + THE
SOUND**: the owner's new length (LAYER 15, 150 taps), THE GRACE, the between-rounds order (the status line types with K1), the wrong key
red + the shake, THE LOSS + THE LOCKED SCREEN + the countdown, THE WIN (the file, full screen), the key tones option B, K1, the ElevenLabs
set in one mix. **P3b made THE ROOM WAKE UP + polished the picture**: the keys at rest clearly six COLOURS and lit at full, vivid
brightness (one re-render), THE ROOM's five stages by layer (the etched signs, the cables, sparks + dust, the lights failing, the carved
eye opening), the loss in two stages, the new locked win, CLOSE FILE. **P3c polished + opened a PLAYTEST**: THE FRAMING (the whole carved
eye always on screen, Safari's bars included), NO BUTTON BAND, THE RED LAMP BREATHES, THE ENGRAVINGS RUN ON PLASMA, and `/breach-test` —
the real game for the owner's friends to tune the difficulty (THE PLAYTEST below). **P4a built THE SERVER + THE RULES** (THE DAILY + THE SECRET
FILES + THE ALTERNATING PAIRS below; THE EYE's pupil): the daily is judged by the server's replay, its row ships OFF with no go-live, the
photos are sealed behind the server. **P4b made it LIVE** (THE DAILY ON THE PHONE below): `lab.js` became the game's ONE factory (the lab,
the playtest + the daily's mode), the run on the server's code + clock with its checkpoints, THE INTRO, the end + the ticket = THE LOCKED TERMINAL
with the dailies' two buttons, the share card, the card IT SEES YOU, ☰ CREDITS, the go-live (`BREACH_SWITCH` = Mon Dec 21 2026). NIGHT ONLY, one
look (it ignores the day / night setting, like THE BOUNCER — the daily's row says `look: 'night'`).

**THE PUBLIC REPO RULE:** WHERE a win's file is — the places, their names, their real coordinates, the photos' scene ids — is never
written in this repo: not in a doc, a test, a fixture, a comment, a file name or a picture's metadata (`tests/breach-lab.test.mjs` looks
for coordinates — only the all-zero stand-in passes — in every BREACH file, reads every photo's WebP chunks, and, where the list exists,
looks for the places' words: the list lives OUTSIDE the repo with the owner's delivery (`Downloads\grok\breach\place-words.txt` or
`BREACH_PLACE_WORDS`) — even hashed, a list of words in a public repo names them (the P3 reviewer); the cloud has no list). **P4a: the six
photos are no longer in the repo or the site** — sealed with their coordinates behind the server (THE SECRET FILES below); `tests/breach-files.test.mjs`
scans EVERY tracked file (a coordinate · the real coordinates + the photos themselves where the owner's delivery is · the place words in BREACH's
files). The design document lives outside the repo, with the owner (`Downloads\grok\breach\BREACH-DESIGN.md`).

Every pass: `docs/games/passes/breach-p1.md` (P1) · `docs/games/passes/breach-p2.md` (P2) · `docs/games/passes/breach-p3.md` (P3) ·
`docs/games/passes/breach-p3b.md` (P3b) · `docs/games/passes/breach-p3c.md` (P3c) · `docs/games/passes/breach-p4a.md` (P4a) ·
`docs/games/passes/breach-p4b.md` (P4b) · `docs/games/passes/breach-review.md` (THE FABLE REVIEW — the final go-over, Dec 20: the findings list).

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
- **P3b — THE KEYS (the owner, Dec 18 10:05 pm):** AT REST the six symbols are clearly six COLOURS at 390 pt — yellow · green · orange ·
  bone · cyan · purple (seeing them helps memorise the code) — with a faint glow of its colour on each glass; the key bodies stay dark
  metal. LIT = FULL brightness, the most vivid version of the colour (still the solid block + the black symbol, its fall-off kept: no
  flat white, nothing clipped), its light on its collar, the metal round it, the neighbours' glass edges — and the tube catches a faint
  tint of it. A lit key is always unmistakably brighter than a dark one. How: "P3b's RE-RENDER" below.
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
| `br_post.py` | Python | THE LENS: joins a windowed render into the all-off frame, THE GRADE (P3b: the keys' colour put back), then the glow, the dark corners, the grain (one seed) |
| `br_render.py` | Python | THE FRAMES: the whole frame all off, then each lit key + the empty monitor + (P3b) THE ROOM's states — signs · cables · eye1…5 — each only in its own window |
| `br_pack.py` | Python | THE PACK: `assets/breach/*.webp` + `js/games/breach/frames.js` (+ `shots=` the owner's full-size copies and sheets); P3b: the room's LIGHT layers + the shade |
| `br_view.py` · `br_draft.sh` | Python · bash | a small draft beside the mock-up (the refine passes' eyes) |

```
cd scripts/breach-render
python br_maps.py && python br_sym.py                       # the maps + the six heights
bash br_draft.sh d1 off 33 48                               # a draft in ~15 s (33 % size) -> out/d1
python br_render.py final pct=100 spp=512 blend=1           # the fifteen frames at full size -> out/final (~55 min)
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
- **P2's FIXES (the owner's review of P1 — ONE re-render of all eight frames, same camera + seed):** THE DARK KEYS A LITTLE BRIGHTER
  (`br_scene.py#DARK_UP` 1.22: every dark lamp AND the dark glass behind it, all six by the one factor — they stay level) · THE SIGNS
  WORN INTO THE METAL (`br_maps.py` draws three maps: `etch.png` the cut, worn shallow in places · `etch-lip.png` its rubbed bright edge
  · `etch-dirt.png` grime packed in most of the groove — a dark groove with a polished lip, never a printed line) · THE LIT WHITE KEY
  WITH DEPTH (`EDGE`: its blaze falls off to a deeper old-bone ivory at the edge, its holes behind a darker pane `SMOKE_W`, its
  carving's sheen cut so the skull reads black, not grey) · THE RUST WARM UNDER THE MAGENTA LAMP (that lamp gives almost no green: the
  right-hand rust is yellower + a faint warm lamp from the low right lights the METAL only — orange-brown, never dark crimson) · the
  EMPTY plate keeps the tube's glow on the bezel (the game's screen is always on). The mock-up is no longer shipped (the flip is gone).

- **P3b's RE-RENDER (the owner's keys + the two fixes + THE ROOM's layers — every frame again, same camera + seed, the fit unchanged):**
  - **AT REST** (`br_scene.py`): `REST` 2.3 — every dark lamp again by ONE factor (over P2's `DARK_UP`: they stay level) · `REST_SAT` 0.8 —
    the stone takes more of its key's colour · `GLOW` — the dark backing glows faintly in its colour (4–6 % of its own blaze, brightest
    behind the symbol) · Saturn's rest lamp + stone are cyan (`DIMCOL`: it read sky blue).
  - **LIT**: `LIT_UP` 1.25 (every blaze) · `SPILL_UP` 2.2 (its light on the metal) · `GLASS_SPILL` (the neighbours' glass blocks catch it on
    their ground sides + edges — never their symbol or backing).
  - **THE GRADE** (`br_post.py#grade`, before the lens): AgX pales a bright saturated light on its way to white — a stronger lamp alone
    gave a PALER key (the first drafts). The colour is put back on the finished pixels, inside each key only: a pixel keeps its hue and
    its brightest channel (its light + fall-off: the depth; nothing can clip), only its saturation rises — S' = 1 − (1 − S)^g. The SAME
    rest grade (`REST_G` 1.45) on every dark key in EVERY frame (a light layer holds its neighbours dark: they match the master to the
    pixel); the lit grade (`LIT_G`: 2.1 · 1.9 · 2.0 · 1.12 · 2.2 · 2.2 — the skull's bone white stays bone) on the lit key + its collar.
  - **THE SKULL's SOCKET RIMS** (`PANE_UNDER` 4): a pane and its carving are two meshes — a quad that straddled the cut belonged to
    neither, so a one-cell ring of the bare blaze ran round every hole (the white line that looked DRAWN ON). Every pane now reaches
    four cells under its carving's rounded edge (all six keys: the alien's eyes + the B's counters had the same hairline).
  - **NO RED SMEARS UNDER THE MONITOR** (`br_maps.py` → `grime-norust.png`): rust followed the drips under the monitor block and
    patched the strip in its shadow — under the magenta lamp it read as dark red smears. That strip keeps its dirt; rust never forms there.
  - **THE ROOM's STATES** (`br_common.ROOM`): `signs` (the etch map burns in the tube's green, a small pool of it on the metal round each
    sign) · `cables` (a thin VEIN of the same green along the side of each black cable that faces us, in lengths that fade in and out —
    a whole glowing cable read as a neon noodle) · `eye1…5` (THE CARVED EYE OPENS in the wall itself: the lower lid drops, the upper
    lifts `EYE_UP` 55 % — hooded: the frame's top is just above — on a wet dark eye whose amber iris + black slit look DOWN at the
    player (`EYE_LOOK`); the key lamp is a disc now, mirrored in it as a round catch-light). **P4a — THE PUPIL** (the owner, Dec 19: the iris
    read as a glowing orb): the five eye frames re-rendered (same camera + seed; nothing else moved — every other frame byte-identical):
    the iris CENTRED in the lid opening (`EYE_LOOK` −0.16: looking STRAIGHT at the player) · a crisp black slit (`EYE_PUPIL` 0.14 × 0.52,
    its edge a 5 % ramp) — 7.7 pt wide at 390 pt full screen, 6.3 pt in Safari with its bars · the iris dimmer right round it
    (`EYE_COLLAR` 0.22, full ~1.2 slit-widths out: the glow sits ROUND the iris, never on the pupil) · the eye's amber lamp lights the
    WALL only (it lit the eye too, and its glossy coat mirrored the lamp as the white orb over the pupil) · the eyeball's own surface
    near-black (without that lamp the green tube lamp tinted it) — the small hard glint of the key lamp stays.
  - **THE LIGHT LAYERS** (`br_pack.py#light`): a sign / cable layer holds only what its light ADDS — each pixel's colour with the LEAST
    alpha that gives the lit frame back over the dark one (over a lit key's spill it adds its light and paints nothing dark back). The
    cables' two SIDES ship at half size (they stand in the dark at the picture's edge); the eye's five frames are whole pictures of ONE
    box (they cross-fade) + `eye-glow.webp`, the light layer of the open eye; `dim.webp` (THE LIGHTS FAILING's shade) is only an alpha,
    an eighth of the size — its holes reach 0.19 units onto each key's collar (its soft edge dies out on the collar, never on the glass).
  - **THE WINDOWS** (`br_render.py#window`): a state is rendered only inside its window and joined into the all-off frame with a feather
    ~0.9 units deep — so a window must stand that far clear of what changes in it (the review: the eye's + the signs' first windows
    did not), and a window side that IS the frame's edge is not feathered (`br_post.py#join`).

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
js/games/breach/engine.js                                THE ENGINE (PURE: the code, the run's state machine, the clock, THE GRACE, the return, the score + points)
js/games/breach/status.js  font.js  screen.js            THE STATUS LINES + THE TYPING (pure) · the 5 × 7 dot font (+ ° " + the six symbols) · THE SCREEN (the tube's canvas)
js/games/breach/tones.js                                 THE TONES + K1 (Web Audio, made in code; pure PATCHES + the one live context)
js/games/breach/sfx.js  sfx-set.js                       THE SOUND SET's player (the beds, the moments) · its manifest (GENERATED by scripts/build-breach-sounds.py)
js/games/breach/win.js  files.js                         THE FILE (the win, full screen) · THE FILE's ONE function (the lab's stand-in; P4b points it at the server)
js/games/breach/daily.js                                 P4a — THE DAILY's RECORD + THE JUDGE (PURE: the log, the engine's replay, the checkpoints, THE FREE RETURN, THE TIE-BREAK, THE HOLD)
api/_lib/breach-daily.js                                 P4a — the server's cartridge (the day's seed, one try, the score from the record, the flags, the end view + THE FILE)
api/_lib/breach-files.js  breach-files-pure.js           P4a — THE SECRET FILES: THE HAND-OUT (bseen/) · the seal + the pick (pure)
api/_data/breach/f1.bin … f6.bin                         P4a — the six photos + their coordinates, SEALED (AES-256-GCM; the key only in the server's environment)
scripts/build-breach-files.mjs                           P4a — the sealer (reads the photos, the places + THE KEY from OUTSIDE the repo; prints sizes only)
js/games/breach/days.js  credits.js                      THE NEXT BREACH (the countdown — js/core/week.js's day line) · the credits a licence asks to be shown
js/games/breach/room.js                                  THE ROOM WAKES UP (P3b: the stages by layer — pure — + the room's layers, dust, sparks: classes only)
js/games/breach/plasma.js                                THE ENGRAVINGS RUN ON PLASMA (P3c: the lit signs' brightness = the mask of a flowing colour field — WebGL, stepped by the page's loop)
js/games/breach/lab.js  panel.js                         the lab page (the frames, ONE KEY LIT AT A TIME, the loop, the touch, the endings, THE LOCKED SCREEN; P3c: the PLAYTEST mode) · THE TUNING PANEL + THE RUN LOG
breach-test.html  js/games/breach/playtest.js            THE PLAYTEST LINK (P3c — /breach-test): the page + its gate (THE ONE FLAG `PLAYTEST_OPEN`) — it loads lab.js in its playtest mode
js/games/breach/fit.js  frames.js                        THE FIT (pure) · the frames' manifest (GENERATED by br_pack.py)
assets/breach/off.webp  lit-0…5.webp  empty.webp          the master (all dark) · a light layer a key · the empty monitor plate (the screen is drawn on it)
assets/breach/sign-*.webp (7)  cable-*.webp (4)  eye-1…5.webp  eye-glow.webp  dim.webp   THE ROOM (P3b): the etched signs lit · the cables' glow · the carved eye opening + its own light · the lights failing's shade
assets/breach/standin.webp  sound/*.mp3                   the lab's stand-in file (a plain green grain — P4a: the six photos left the site) · THE SOUND SET (ten mono MP3s)
scripts/breach-render/                                   THE RENDER RIG (above)
scripts/build-breach-files.py  build-breach-sounds.py    the photos (web-sized, file 3 cropped tight — P4a: written OUTSIDE the repo, then sealed) · the sound set (levelled into ONE MIX, the phone check)
scripts/breach-sim.mjs                                   THE BOT SIM: whole runs, each replayed to the same end
tests/breach-engine.test.mjs  breach-lab.test.mjs  breach-sound.test.mjs   the engine · the lab as source (+ THE PUBLIC REPO RULE) · the sound set + THE MIX
tests/breach-room.test.mjs                               P3b: the loss + the locked layouts at 390 / 402 / 430, the countdown, CLOSE FILE, THE ROOM's stages + its fairness, the rig's P3b numbers
tests/breach-p3c.test.mjs                                P3c: THE RED LAMP's breath, THE PLASMA (the owner's colours + stages, the surge before the code, FAIR as source), THE PLAYTEST (the page, THE ONE FLAG, nothing saved, never a file, the result's layout)
tests/integration/breach-test.mjs                        P3c: THE PLAYTEST in a real browser (PAGE · LOSS · RETURN · CRACK — the whole 150-tap code · CLOSED · SHOTS)
tests/integration/breach-lab.mjs  breach-sound.mjs       the lab in a real browser (FAST · GAME · ENDINGS · ROOM · PERF · SIZES · SHOTS · VIDEO · KEYS) · the tones + K1 rendered offline vs the owner's clips
```
- `off.webp` is the WHOLE master (2080 × 2816). A `lit-N.webp` is only the part of the frame key N's light changes (its box in
  `frames.js`), with an alpha that fades out at its edge: the page lays it over the master. **A light layer also holds its neighbours'
  keys drawn DARK** — so two layers on at once paint a dark copy over a lit key (P1's half-lit keys): ONE KEY LIT AT A TIME (below).
  `empty.webp` is the same for the monitor with no text: the plate THE SCREEN is drawn over.
  `off.webp` is packed at quality 84 (`br_pack.py oq=84`, 383 KB; 821 KB at 93 until Dec 26): the same pixels, no difference at phone size, also under every lit key (their edges are cut from the render, not from this file).
- `frames.js#FRAMES.keys` = each key's tap rectangle (its collar's outer edge as the camera sees it), in the master's pixels.

## THE RULES + THE ONE CONFIG (`engine.js#CONFIG` — the owner's numbers, docs/games/plan.md "BREACH — P3 THE ENDINGS + THE SOUND")
| | the number | |
| --- | --- | --- |
| THE LENGTH | `layers` 15 — ONE number | LAYER 01 = 3 symbols … LAYER 15 = 17 (`start` 3; `max` = start + layers − 1, derived); 3 + 4 + … + 17 = **150 taps** · the same symbol twice in a row, never 3 (`maxRepeat` 2). The owner may lower it later: everything follows |
| THE TAP CLOCK | `tapMs` 5000 · `warnMs` 3000 | from the playback's end, then from each good tap; a tap AT the deadline counts, 1 ms past = LOCKED OUT; the screen flickers amber + the line stutters from 3 s |
| THE GRACE | `graceMs` 150 | a tap in the last 150 ms of the LAST key's light (never more than that key's own light) = the FIRST answer, judged at the playback's end (P2's lost tap: a fast first tap landed a frame early). -151 ms does nothing, -149 ms counts; a second tap in the same window, before the run is told past the end, is held too |
| ONE LIFE | — | a wrong key = LOCKED OUT |
| ONE RETURN | `returns` 1 | a leave (a hidden page, a reload, a call) mid-run once = that round replays from its LINE (a leave in the breath: the NEXT round); the second = LOCKED OUT |
| SPEED | `steps` [5, 9, 13] · `speeds` lit / gap ms 460/140 · 380/110 · 310/95 · 255/80 | a round of n symbols plays at the step of n (the real Simon's steps; the 17th-signal step is gone — the longest code is 17) |
| BETWEEN ROUNDS | `clearMs` 700 · `lineMs` 1500 · `leadMs` 300 · `bootMs` 900 | the owner's order: the last good tap → CLEAR (the bar slams full + layer-clear) → LINE (the next status line types with K1, then K1's "verified") → the beat (`leadMs`) → the playback. A run opens with THE BOOT (the tube comes on) before LAYER 01's line. FIXED times — never the line's length: a re-worded line never moves a judged run |
| THE SCORE | — | the correct taps: every cleared round whole + the best attempt at the round it ended in (a replayed round counts ONCE) |
| THE POINTS | `points` 10 + 89 × (taps / 150)^(3/5) | rounded half up, EXACT (BigInt — no Math.pow: the server must agree to the point); 100 only for the whole code |
- **THE CODE'S LENGTH IS NEVER SHOWN:** the bar = THIS round's taps only; nothing counts layers left; **the END SCREEN shows LAYER + POINTS
  only — never the taps** (taps + points together give the length away — the owner, P3). The taps stay in THE RUN LOG (the owner's eyes
  only; TUNE is never the player's).

## THE ENGINE (`js/games/breach/engine.js`) — PURE + DETERMINISTIC
Integers only, no DOM, no clock of its own: every time is PASSED IN (whole ms, one clock). `newRun(seed, cfg)` → `start` · `tap(k, at)` ·
`leave(at)` · `back(at)` · `advance(now)` (the line typed → PLAY, the playback ending → INPUT, the clock running out → LOCKED, the breath
→ the next round's LINE); phases `idle · line · play · input · clear · away · locked · granted`. `judgedAt(s, at)` = when a tap is judged
(-1 = nothing; THE GRACE gives the playback's end) · `graceOf(s)` = the grace span. `codeOf(seed)` = mulberry32 (32-bit integer steps) — a
symbol that would make three in a row is drawn from the other five. `litAt(state, ms)` = the key lit that far into a playback (ONE at a time).
**THE REPLAY:** `replay(seed, events)` gives the very same run every time — being told the time more often changes nothing, the past is
never re-told (an event earlier than the run's latest time is ignored — but THE GRACE's held window). P4's server judges a run with it.
- THE BOT SIM `node scripts/breach-sim.mjs [runs] [--seed=N]`: bots with a memory span near the Human Benchmark sequence test's spread
  (mean ~10) + a human rhythm, some leaving once / twice / stalling; every run replayed to the same end. **P3 (LAYER 15, 3,000 runs): 8.4 %
  crack the whole code** (P2's 22 symbols: ~1.7 % — reported, not tuned: the owner's call), points mean ~63, a perfect run ≈ 2.8 min
  (taps 0.26–0.68 s apart; the owner's "~2.5 min").

## THE SCREEN (`screen.js` + `status.js` + `font.js`)
The tube's text drawn LIVE on a canvas over the empty plate, inside the glass (`screen.js#SCREEN`, master px): P1's mint green in a
5 × 7 DOT FONT made in code (no font file), a phosphor glow (P3b: blurred at HALF size and laid back under the crisp dots — a blur
costs its area, and the full-size one dropped frames between rounds on a slow phone), scanlines. Redrawn ONLY when what it says changes (never every frame); a
little flicker always (the canvas's OPACITY, css `br-hum`); THE CLOCK's warning = a hard flicker (`br-warn`) + the status line stutters.
- `SYSTEM LOCKED / > TOUCH TO BEGIN_` before a run · THE BOOT (a line opens across the glass into static, six steps over `bootMs`) ·
  `BREACHING / LAYER 07` · the bar (this round only; slams full in the breath) · one status line. **YOUR TURN**: while the line types and
  the code plays the bar's frame is DIM and there is no cursor; the moment it is your turn both light up. A long line takes the
  narrowest font that fits two rows (`status.js#fitWidth`, 20 → at most 26 letters a row) — the WHOLE line's, while it types too.
- **THE STATUS LINES** (`status.js#GROUPS` — the owner's five groups on 15 layers: 1–3 · 4–6 · 7–9 · 10–12 · 13–15): ONE line a layer,
  never the same twice in a run, seeded by the run's seed. **THE TYPING** (`status.js#typing`): the line TYPES in the LINE phase only —
  K1's pace (a letter 40 ms, a space 60), RIGHT-ALIGNED in time so it ends 300 ms before the phase does (the "verified", then the beat):
  a short line waits behind a blinking cursor, a long one types faster to fit. From LAYER 7 a few letters glitch while it types; from
  LAYER 10 one or two letters STAY corrupted (static).
- **THE LOSS IN TWO STAGES** (P3b — the owner, Dec 19: one idea a screen; a wrong key, the clock, a second leave): **(1)** red
  `ACCESS DENIED` FILLS the glass (two rows, six letters across 90 % of it) and FLASHES three times — on 0.42 s · dark 0.18 · on 0.4 ·
  dark 0.18 · on 1.1 s, torn for its first 0.13 s each time (`lab.js#LOSS.on`; access-denied at once, power-down 0.6 s in) — then the
  glass goes dark for a breath; **(2)** at 2.65 s THE LOCKED SCREEN (below). The two are never on the glass together. Reduced motion:
  ACCESS DENIED stays on, untorn.
- **THE WIN**: green `ACCESS GRANTED` (the bar full) for 1.9 s, then THE FILE (below).

## THE WRONG KEY (the owner: clearly RED + the machine shakes — never colour alone)
The taken key's own blaze goes OFF; its sink layer (the lit glass, clipped + sunk) is turned to grey light (`filter: grayscale` — ONE
static filter, one key, at the run's end, never animated) and MULTIPLIED by a hard red (`.br-sink-red`, `mix-blend-mode: multiply`):
every key — the yellow bolt as much as the cyan Saturn — burns the same deep red with its carving black in it, never the Bitcoin orange
(the side-by-side at 390 pt: `Downloads\NEON\breach-shots\p3\`). It FLASHES three times (opacity, red ↔ dark) over 0.64 s; the machine
SHAKES once (`.br-quake`, transform, 0.36 s — two classes taking turns, no layout read to restart it). Reduced motion: no shake, no
flashing — the red stays. A clock lock-out / a second leave shakes too (no key to show).

## THE LOCKED SCREEN (P3 builds it; P4's ticket opens it — the owner, Dec 18 9:20 pm)
ONE state, rendered ONLY from a SAVED result — `{ end, layer, points, at, file? }` (the lab: localStorage `breach-lab-done`, READ BACK
before it is drawn; P4: the server's) — never from the live run, so a refresh, a rejoin or another device shows the same screen.
- **THE LOSS — three tiers only** (P3b): `LOCKED OUT` (medium) · `LAYER NN · NN POINTS` (one smaller line) · **THE COUNTDOWN, the
  biggest thing on the glass** under a tiny `NEXT BREACH` (`screen.js#countLayout`: eight characters across 88 % of the glass — 31–35 css
  px tall digits at 390 / 402 / 430 full screen, 25–28 in Safari with its bars — P3c's fit). It is always `HH:MM:SS` with the days counted as hours (`days.js#countdownClock`: BREACH's days are
  never more than 48 h apart — `47:12:33`, never a `2D` that would shrink the clock). Past the daily reset: the two lines alone.
- **THE WIN** (P3b): the picture ACROSS the glass (its middle band, cut to the tube's own rounded shape — about half the glass; the whole
  picture is one tap away), ONE line under it — the coordinates (a tap copies them: COPIED in the line's place) — `FILE n / 6` on a dark
  plate in the picture's corner, then the same countdown. **THE COUNTDOWN WINS** (`screen.js#fileLayout` + `COORD_MIN` 1.6 css px a dot —
  the status line's own size): where one line of coordinates could not be read (a short phone: 375 × 667) it is left out, the picture
  takes its room and the coordinates stay one tap away, full screen. A tap on the picture opens the file again (the final picture, no
  typing). The room of a locked win is lit (every sign, the cables, the eye open); of a loss, quiet — from the saved result alone.
- **THE KEYS ARE DEAD**: dark; a tap flickers LOCKED on the glass (nothing lights, nothing sounds, nothing runs).
- **NO BUTTON BAND** (P3c — the owner): the machine stays exactly where the game had it; nothing is reserved under it during play or on
  THE LOCKED SCREEN (P3b's dashed SLOT + its move up are gone). **P4's hook**: `fit.js#underKeys(fit, F, vh, inset)` — the band from the
  keys' collars to the visible bottom (19–23 px in Safari with its bars, 48–55 full screen, 23–26 in the home-screen app); P4 lays the
  standard daily buttons OVER that dark area (the same set + look as the other dailies' result card; NO PILLS; gold never a button) — and,
  where it is shorter than a button, over the machine's dark foot too (the keys are dead there).
- **THE COUNTDOWN** (`days.js`): to the next BREACH day's 4 am Eastern (the site's day line — `js/core/week.js`), shown only until the NEXT
  daily reset after the result (then the day is over). The lab still counts P3's weekdays; **P4b points it at `js/core/alt-pairs.js#nextAltDay`**
  (the next BREACH day on the SERVER's clock — every other day from the switch; it imports only `week.js`, so the lab's graph stays small).

## THE WIN — THE FILE (`win.js` — the owner's design document's section 3B + his prototype)
ACCESS GRANTED → the view moves in to the monitor (`.br-zoom`, 0.8 s) under a black fade → on the black: a blinking cursor → the run's
own symbols TYPE THEMSELVES (the six keys as dot letters — `font.js#SYM`; K1 blips, no "verified") → they SCRAMBLE into the coordinates
(K1) → ENTER (K1's "verified") → the picture LOADS LINE BY LINE from the top (green, grainy, scanlines — the game's own look, made ONCE when
the file opens: `win.js#greenify`; a bright scan bar at the front; data-load) in corner brackets, the coordinates under it, the cursor still
blinking, `FILE n / 6` small at the bottom right. NO NAME, NO EXPLANATION, EVER. A tap on the coordinates COPIES them as one line (the
clipboard, or a hidden field's copy on an old phone; COPIED on the screen). **CLOSE FILE** (P3b — the owner: a way out): once the picture
has LOADED a small square-cornered `CLOSE FILE` (the terminal's green, 14 px letters, 34 px tall with a 44 px tap area — never a pill,
never gold) shows under the file; it, or a tap anywhere off the coordinates, goes back to THE LOCKED WIN — the same from the file opened
again off the locked screen.
- `win.js#WIN` (ms): the cursor 800 · a symbol 75 · a pause 450 · the scramble 1000 · Enter 450 after · the load 3400 (≈ 7.8 s in all).
- **THE FILE's ONE FUNCTION** (`files.js#fileFor` → `{ n, of, img, coords }`): P4b points it at the server (`setSource` — the daily's `ended`
  answer: THE SECRET FILES below). The lab cycles FILE 1 … 6 on the phone with a STAND-IN picture (`assets/breach/standin.webp` — a plain
  generated green grain, no place; P4a) and STAND-IN coordinates in the real format (`00°00'00"N 000°00'00"W`). The photos:
  `scripts/build-breach-files.py` (≤ 1170 px WebP, quality 76; file 3 cropped tight round its subject — a 700 px square of the original; no
  metadata) → OUTSIDE the repo, then sealed (`scripts/build-breach-files.mjs`).

## THE ROOM WAKES UP (P3b — `room.js` + `css/breach-lab.css` `br-rm-`; the owner's stages on 15 layers)
| LAYER | the stage | what is new (each stage KEEPS the earlier ones) |
| --- | --- | --- |
| 1–2 | quiet | — |
| 3–6 | THE ETCHED SIGNS LIGHT + THE CABLES PULSE | the top pair beside the monitor at 3, the middle pair at 4, the bottom pair at 5, the band under the monitor at 6 (ALL lit long before the end: they never count down the code's length); a thin vein of green light breathes along the cables |
| 7–9 | SPARKS + DRIFTING DUST | a burst of sparks off a cable plug between rounds (sparks.wav), pale motes drifting through the light, a little dust shaken loose |
| 10–12 | THE LIGHTS FAIL + THE SCREEN GLITCHES | a brown-out that STAYS (the room 42 % darker); between rounds it flickers hard, the tube's picture jumps and a bright tear rolls down it; two spark bursts |
| 13–15 | THE CARVED EYE OPENS | once, as LAYER 13 comes (eye-opens): the stone lids part on an amber eye with a black slit that looks STRAIGHT at the player (P4a), and stays open |

- **FAIR — the big moves only BETWEEN rounds:** `room.enter(layer)` is called when a round's LINE begins (the engine's own phase change
  — never a frame's): a sign coming on, the cables' surge ("light shoots up the cables"), the sparks, the flicker, the glitch, the eye's
  opening — each over inside the line (≤ 1.4 s). When the code plays (`room.settle()`) every burst class is taken away: only the gentle
  loops stay — the cables' slow pulse (3.8 s, a glow), the drifting dust, a STEADY shade. Nothing flashes in the playback or the input.
- **NEVER OVER A KEY OR THE TUBE'S TEXT:** the shade (`dim.webp`) has soft holes over the six keys' glass and the tube (they give their
  own light: the lights failing never dims them); every mote's whole drift, every falling stream and every spark's whole arc stays off
  them (checked at 390 / 402 / 430); the lit signs, the cables and the eye lie nowhere near a key.
- **THE EYE'S SOUND:** eye-opens is 3.4 s long and a round's pause is 1.8 s — so the eye starts to open in the BREATH after LAYER 12's last
  tap (2.5 s before the first key), and over the 300 ms before the code plays its sound is turned down to a quarter (`sfx.js#moment`'s
  `duckAt`): quiet by the first key.
- **RENDERED vs MADE IN CODE:** rendered from the same scene (same camera + seed — "P3b's RE-RENDER"): the signs lit (7 layers), the
  cables' glow (4), the eye's five frames. Made in code: the sparks (a 152 px flash + five 26 px sparks thrown in arcs), the dust (8
  soft motes, 14–18 css px at 390 pt), the flicker (the shade's opacity), the glitch (the tube's transform + a tear), THE LIGHTS FAILING
  itself (a rendered "lamps down" frame at full sharpness would be +23 MB decoded; the shade is 2 KB).
- **HOW IT STAYS 60 fps:** every motion is OPACITY or TRANSFORM on its own layer (a CSS animation: the compositor's — `room.js` has no
  frame loop, no timer, no layout read); every picture is fetched, decoded AND drawn once, unseen, before the stage answers (THE
  WARM-UP) — no image is decoded in play. **THE QUALITY STEP** (`lab.js#watch`): a phone that still can not hold the frame in play (45 of
  180 frames over 24 ms) drops the particles + stops the pulse (`[data-q=low]`), once; the stages themselves stay.
- **REDUCED MOTION:** no flicker, no glitch, no shake, no particle; the cables stand still; each stage comes as a calm fade.
- **THE ENDINGS:** a loss — the power goes down: the room goes quiet · ACCESS GRANTED — every sign + every cable at full, the lights
  back, the eye open. A reload mid-run puts the room back as it stood, silently (the eye never opens — or sounds — twice in a run).
- **ONE KEY LIT AT A TIME stays true:** the room's layers sit OVER a lit key's own layer (a lit key's layer holds the band + the strips
  dark: under it a lit sign would blink off) and are LIGHT layers (`br_pack.py#light`): over a lit key's spill they add their light.
- **THE PAINT's ORDER** (`room.js`, bottom to top): the eye's five frames (whole pictures of their box) · the shade · the signs · the
  cables · `eye-glow.webp` (what the open eye ADDS — its iris, its amber on the stone: the lights failing never dim the eye's own
  light) · the dust · the sparks. The three spark plugs are the cable plugs on TOP of the machine (`br_common.SPARKS`): a spark's whole
  arc (84 px on a phone) stays clear of the tube under them and whole on the screen.

## THE RED LAMP BREATHES (P3c — the owner: the small red lamp at the top right of the terminal; `room.js#LAMP` + css `br-rm-lamp`)
A slow, eased fade from FULLY DARK up to FULL GLOW and back — one 2.5 s breath (`ease-in-out`, two keyframe halves: a sine-like swell,
never a step), on every screen (play, the endings, THE LOCKED SCREEN), its red on the metal round it swelling + fading with it. Made in
code (the picture is FINAL): the rendered lit lamp (its dome at master 1457, 422, r 23) is covered by its own glass UNLIT (`.br-rm-lamp-off`
— a dark dome with a glint) and the glow laid over it (`.br-rm-lamp` — the dome lit + a red halo ~3.7 × the dome). Both lie OVER the
shade: the lights failing never make it blink (P3b's brown-out flicker did). Reduced motion: a steady soft glow (0.6).

## THE PLASMA — THE ENGRAVINGS RUN ON PLASMA (P3c — the owner; `plasma.js`)
The etched signs round the monitor (the two side columns + the band under the glass) glow as if POWERED — yellow · orange · hot pink ·
purple · electric blue (`COLOURS`) flowing through the grooves, travelling along the carvings with a soft swirl, brightest at each
groove's core, a soft bloom on the metal round it.
- **THE MASK** = the rendered lit-signs layers (P3b's `sign-*.webp`): each pixel's brightness (its light × its alpha), drawn ONCE at load
  into two textures at 0.55 texel a master px — the CORE (the cut, a soft knee) + the BLOOM (the same blurred, ~18 master px) — a channel
  per PAIR of signs (they wake in pairs — `room.js#SIGN_GROUPS`). Cut out of every key's glass and the tube's glass (`lab.js#KEEP_OUT`).
  The green signs hide under it (`.br-rm.is-plasma`); no WebGL / a lost context = the green signs back (polish, never a dependency).
- **THE FIELD**: one quad in WebGL, one draw a frame from the page's ONE loop (`frame(now, play)`), at REDUCED resolution (`RES` 0.62 px a
  device px, capped at 2x; THE QUALITY STEP halves it). Time runs at the eased speed (integrated: a new stage never jumps the colours).
- **THE STAGES** (the room's): off at LAYER 01–02 · a pair waking a layer from 03 (an eased rise — most of the way in ~1.5 s, an exponential with a 0.75 s time constant) · brighter + faster at
  7 · 10 · 13 (`STAGE_GAIN` 0.5 → 0.7, `STAGE_SPEED`) · THE SURGE when the carved eye opens (+ brightness + speed, a swell over 0.45 s then
  gone — always 150 ms BEFORE the code plays: `surgeLen` from the time the room gives, 2.5 s in the breath, 1.8 s with the line) · a loss:
  off with the power · ACCESS GRANTED: `FULL_GAIN` 0.85.
- **FAIR — THE KEYS STAY THE ONLY CUES**: a slow flow on its own clock (never a pulse with the code); DIMMED × 0.7 while the code plays (an
  eased fade, most of the way in ~0.7 s). **A LIT KEY IS ALWAYS THE BRIGHTEST** — measured at 390 pt by VALUE (the brightest channel — luminance undersells a purple
  blaze): in the playback every sign's p95 ≤ 0.62 against the lit key's 0.86; with a key pressed at the deepest stage the cores stay at the
  pressed key's level — a groove's core peaks at the stage's gain (the bloom fills ROUND the core, never stacks on it).
- **60 fps** (the PERF check, LAYER 14 → 15, 390 × 844 @3x, the CPU slowed 4 ×): p95 16.7 ms, Layout 0, image decodes 0, full quality —
  the masks built + the program compiled + one unseen draw BEFORE the stage answers.
- **REDUCED MOTION**: a still colour gradient (no flow, no surge); the stages still come as calm fades.

## THE PLAYTEST (P3c — `/breach-test`: `breach-test.html` + `playtest.js` + `lab.js` in its playtest mode)
The REAL game — the same code + rules (15 layers, the tap clock, one life, THE GRACE, all the sound, the room, the plasma) — for the
owner's friends to TUNE THE DIFFICULTY: unlimited runs, results shared by SCREENSHOT. Linked from nowhere (noindex nofollow), ZERO SERVER
CALLS, in THE PAGES LOAD list.
- **NOTHING OF THE LAB'S**: no TUNE (no panel), no NEW CODE, no WIN NOW, no LAYER jump, no file picker; no lockout, no daily, no
  countdown. A small `PLAYTEST` mark in the top-left corner always (a screenshot is never mistaken for the real daily).
- **NOTHING SAVED**: no localStorage at all (`lab.js#LOCAL` is null: every lasting read is nothing, every write dropped) — only the run's
  own events in this tab's sessionStorage (`breach-test-run`) for **THE ONE FREE RETURN** (a refresh mid-run replays the round once; a
  second = LOCKED OUT), which also brings an ended run's result back after a refresh, until PLAY AGAIN.
- **A LOSS**: the same ACCESS DENIED flash (three times), then THE RESULT on the glass (`screen.js#testLayout`): `PLAYTEST` small, `LAYER NN`
  + `NN POINTS` as big as they read (red) — and **PLAY AGAIN** under them (`TEST_BUTTON`: the terminal's green, square corners, a 48 px tap
  area — never a pill, never gold). The keys are dead there. PLAY AGAIN = back to the terminal at once (a fresh code; a touch starts it).
- **A FULL CRACK**: ACCESS GRANTED (1.9 s) → `ACCESS GRANTED` · `100 POINTS` · `A FILE WOULD UNLOCK HERE` (green) + PLAY AGAIN — it NEVER
  asks for, loads or shows a file (no picture, no coordinates: `fileFor` is never called; the checks watch the requests).
- **THE ONE FLAG** (`playtest.js#PLAYTEST_OPEN`): `false` = a plain `CLOSED` screen, nothing of the game fetched. **P4 flips it to `false` at
  BREACH's go-live** (the daily replaces the playtest) — P4b made it a date: open until `BREACH_SWITCH`'s 4 am New York, CLOSED from it by
  itself (its E2E pins the flag either way; THE PAGES LOAD accepts the CLOSED page).
- Results by screenshot: the owner's friends send them to him; nothing reaches the server.

## THE DAILY (P4a — the server judges every run: `js/games/breach/daily.js` + `api/_lib/breach-daily.js`)
The owner's rules (docs/games/plan.md "BREACH — P4a"): ONE TRY a player a BREACH day · the SAME code for everyone that day · the server judges the
run by REPLAY · the score 10 … 100 (100 only for the whole code) · a tie-break of the run's total answer time, then the finish stamp.
- **THE DAY's CODE**: `dly/breach/{day}/b = { v, seed }` — `dailySeed('breach', day)` (THE DAILY SECRET), stored ONCE (a transaction); START hands
  it to the phone inside the run's view (`{ v, seed, ev, n, done, end? }`) — the same code for everyone that day (the owner's decision; a Simon
  shows its code on screen anyway: no Simon game is cheat-proof — the design document says so).
- **THE LOG** (one string): `s<at>` the touch that starts the run · `k<key>.<at>` a tap · `l<at>` a leave · `b<at>` the return — every `at` = whole ms
  since the SERVER's start stamp (`dly/breach/{day}/s/{pid}`): the phone maps its touch times onto it with its server offset, so a reload or
  another device carries on the same clock. Bounds (`daily.js#LOG`): 900 events · 12,000 characters · 26 hours (the free return may come back hours
  later — the server's own clock bounds every time anyway; the review: a 30-minute bound stranded a late return).
- **THE RECORD** (`dly/breach/{day}/p/{pid}` — server-only): `{ st, ev, n, at, e?, hh?, hm? }`. Written only by the server: START (`begin`) and
  the CHECKPOINT move (`act`) — each ONE transaction on the record (api/daily.js's generic paths).
- **THE CHECKPOINTS** (P4b's phone): the WHOLE log so far at the run's start, at each cleared layer (in the breath — never while the code plays or
  the taps run), at a leave (keepalive) and at the end (`fin: 1` closes a run the phone ended). Kept only when it EXTENDS what the server holds
  (its stored log a prefix: nothing told is ever taken back — another log = 409 out_of_step) AND the engine replays it cleanly; an older copy
  arriving late changes nothing. A run that ends in the log (GRANTED / LOCKED OUT) is finished there (`e`); FINISH then scores it.
- **THE JUDGE** = the engine's own replay (`engine.js` — the same 15 layers, speed steps, tap clock, GRACE and one return as the game: the
  server and the game can never disagree). REFUSED (422, nothing stored): a log that doesn't read · a time out of order · an event later than
  the server's own clock allows (its start stamp → now, + 15 s) · anything after the run has ended · two good taps closer than 40 ms · a start
  that isn't the first event · more leaves than the rules allow. The phone's claimed score is never read. Taps before the playback has ended
  (outside THE GRACE) do nothing, as in the game: knowing the code early earns nothing.
- **THE FREE RETURN**: a leave is the engine's own (the first = AWAY, that round replays from its line; the second = LOCKED OUT). A START that finds
  the run still LIVE in the stored log (the page died before its leave reached the server) records the leave there, at the last moment the
  server heard — every reopen costs the one return; a second ends the run. Never an undo: what the server holds is never taken back.
- **THE SCORE** = the points (`engine.js#pointsOf`): the day's board, THE RACE, the place, DAILY BEST (`daily-best.js` — high), THIS WEEK's measure.
  `js/core/daily-points.js` holds BREACH's ONE row — identity on 10 … 100 on both curves (the dailies chat's answer, Dec 19).
- **THE TIE-BREAK** (`tie({ record, data })` — `tieData`: the replay needs the day's seed): `t` = the run's TOTAL ANSWER TIME (each good tap's time
  from its clock's start — the playback's end, then the last good tap: faster recall wins; a GRACE tap = 0), `at` = the finish stamp.
- **THE HOLD** (`daily.js#BR_HOLD`): an average answer under 170 ms a tap over 30+ good taps (the bots' human rhythm: 0.26–0.68 s) = HELD — scored,
  its XP + streak paid, its points, place, card AND FILE wait for /admin's RELEASE (the record's `hm` = its average, the HELD LIST's line). The
  mark rides EVERY stored log (set or taken off as the run's average stands), so a run that simply stops sending is held all the same when START
  or the settle closes it (the review's bypass).
- **THE DAY's CLOSE / an abandoned run** (2 h with no word): settled where it stood (a live run's clock runs out there; an AWAY run never back =
  its second leave).
- **THE ROW** (`config.js#DAILIES`): `breach` — HIGH RISE's slot (order 5, its row right under HIGH RISE's), `on: false`, NO `liveFrom` (P4b sets it
  = the switch day): production answers no_daily, and /admin can't schedule it (`pair_unset`) — its go-live IS its switch. The emulators open it
  with `DAILY_TEST_OFF=breach`. The ticket ink = HIGH RISE's blue (the pair rule — its art is P4b's).

## THE SEED SPACES — THE LAB NEVER PLAYS A REAL DAY'S CODE (THE FABLE REVIEW — the owner, Dec 20; `engine.js`)
The public lab can not know a day's seed (THE DAILY SECRET) — so the two kinds of seed are made unable to meet:
- **A DAY's SEED IS MARKED**: the server makes it `dailySeedOf(dailySeed('breach', day))` — its TOP BIT SET (`DAILY_SEED_BIT`) — once, when it makes the
  day (`api/_lib/breach-daily.js#breachDay`). No BREACH day existed before this build, so every live, recent and future day carries the mark.
- **THE LAB + THE PLAYTEST TAKE A SEED ONLY THROUGH THE GATE** (`engine.js#labSeed`): `?seed=N` that is — or wraps to (negative, past 2^32, hex, a
  float) — a marked seed is REFUSED: the page's own random code plays (`data-seed="refused"` on the stage); the pages' own random draws have the mark
  cleared (`labSeedOf`); a kept run planted on a marked seed (sessionStorage) is dropped at the load. The checks' fixed seed (unmarked) plays as before.
- The judge is untouched: `codeOf` takes any seed, the server replays whatever its day holds. A NEW seed source for the lab goes through `labSeed`;
  a new way for the SERVER to make a day's seed goes through `dailySeedOf` (`tests/breach-review.test.mjs` holds both as source + 5,000 seeds).
- Honest limit: the repo is public — a technical player can run the lab on their own machine with any seed. The live site no longer helps them.

## THE SECRET FILES (P4a — `api/_lib/breach-files.js` + `breach-files-pure.js`; the owner: "the six photos must not be public files")
- **NOTHING READABLE IN THE REPO OR THE SITE**: the six photos (web-sized as before, neutral names, no metadata) + their real coordinates are SEALED —
  AES-256-GCM, one file each (`api/_data/breach/f1.bin … f6.bin`: `BRF1` · iv · tag · the ciphertext of the coordinates + the WebP; the file's
  number is bound to it, so two files swapped on disk never open). THE KEY lives ONLY in the server's environment: **`BREACH_FILES_KEY`** (Vercel —
  base64, 32 bytes; its value is in `Downloads\NEON\breach-files-key.txt`, never the repo, a log or a test). Vercel never serves a file under `/api`;
  `vercel.json` ships `api/_data/**` with `api/daily.js`. No key — or a key that does not open all six (`allOpen`, once a warm function) — → no file (the numbers still show; NO pick is recorded).
- **THE HAND-OUT**: ONLY to a player whose TODAY's run the server judged a full crack, not held (the cartridge's `endView` → `/api/daily ended`).
  The player's SEEN node (`bseen/{pid} = { m, u, l, d }` — server-only; THE NIGHTLY BACKUP: DURABLE) picks a file they haven't seen
  (`pickStep` — seeded by the player + the day), in ONE transaction, then the file is opened with the key: `{ n (how many DIFFERENT files they
  have unlocked — "FILE n / 6"), of: 6, coords, img (a data URL) }`. The same file on every reopen that day; after all six a NEW cycle, never
  opening on the file just given. Never another day, never the lab or /breach-test (they make no server call).
- **MAKING THEM** (the owner's machine only): `python -I scripts/build-breach-files.py` (the delivery → `Downloads\NEON\breach-files-web`) then
  `node scripts/build-breach-files.mjs` (the photos + `coords-PRIVATE.txt` + THE KEY — made once if missing → the sealed six; `--check` opens
  each again). Re-sealing changes every file's bytes (a fresh iv) — run it only when a photo or a place changes.
- **THE TESTS' FILES**: a STAND-IN set sealed with a throwaway key in a temp folder (`BREACH_FILES_DIR` + `BREACH_FILES_KEY` — honoured ONLY under
  testingEnv: never on Vercel) — `tests/integration/daily-breach.test.mjs`.
- **THE PHOTOS' PAST**: since P3 (Dec 18) the six photos were files of the repo + the site — they stay in the public repo's HISTORY and in older
  deployments until those are rewritten / removed (an owner call — docs/games/passes/breach-p4a.md "OPEN FOR BEN"). No coordinate was ever written.

## THE CARD "IT SEES YOU" (P4a — the server's unlock; P4b — its art + listing)
`api/_lib/catalog.js`: the item `card-itseesyou` (legendary) + the achievement `it-sees-you` ("Crack the whole BREACH code.") on `pa.gf['breach-crack']`
— set ONLY by the cartridge's `flags` (the SERVER's replay of a real daily's full crack) through `core/progress.js#dailyStep`, the path every game's
cards use; a HELD run waits for the RELEASE; a non-counting profile never earns it.
**P4b — THE ART**: Grok's `card-artifact.png` (the owner's pick) → `assets/vault/br/it-sees-you.webp` (1280 × 720, q 80 — `scripts/build-breach-card.py`;
the master stays off git) in the vault's own format: `js/fx/br-specs.js` = `css/vault.css` `.vl-s-br-itseesyou` / `.vl-fcm-br-itseesyou` (the strip set
RIGHT — the carved eye whole ≈ 0.77 across, clear of the tier gem; the name's plate on the dark carved wall: a 12-letter name ends at 0.69; the full
card set right at 80 % by its width), its material (`vault/strip.js`), the hero boxes (`vault/hero.js` + `layout.js`), SHIPPED + SHIPPED_TIERS
(legendary — never a lab row). `tests/breach-card.test.mjs`.

## THE ALTERNATING PAIRS (P4a — `js/core/alt-pairs.js`; the whole rule: docs/progression.md "THE ALTERNATING PAIRS")
BREACH / HIGH RISE = `{ games: ['breach', 'highrise'], from: BREACH_SWITCH, first: 'breach' }` — from the switch day ONE of them a day by the day's
number (BREACH on it, never the same game twice running), the pair's 3 / 2 week rule from that week; before it (and while it is UNSET — P4a)
HIGH RISE is daily and BREACH is not. **P4b sets `BREACH_SWITCH` AND BREACH's row's `liveFrom` to the same MONDAY** (`tests/alt-pairs.test.mjs`
fails otherwise) — after the first week the weekday shifts (Mon, Wed, Fri, Sun, Tue, Thu, Sat, Mon …).

## THE SOUND (polish, never a dependency — the game is the same muted, locked or with no Web Audio)
- **CLOSED = ASLEEP** (Dec 26): the tones have an AudioContext of their own. `tones.js#open()` (the daily's mount) lets it wake; the close it returns suspends it, and neither the page coming back nor a late resume
  wakes it until BREACH is opened again. The lab pages never call it: there it sleeps with the page only. `tests/sound-left-behind.test.mjs`.
- **THE KEY TONES** (`tones.js#keyVoice` — OPTION B, the owner's pick; his spec TONES-B + its reference clip): A HUNGARIAN MINOR — skull
  220 · pyramid 261.63 · alien 311.13 · Saturn 349.23 · Bitcoin 415.30 · bolt 523.25 Hz; three sawtooths at -6 / 0 / +6 cents + a sine an
  octave below → a 12 dB low-pass from 2600 Hz + 1.5 × the note closing to max(300, 1.5 × the note), 90 ms → a 6 ms attack, a 160 ms decay
  → tanh saturation (drive 1.5) → THE ECHO (a 0.6 s dark room, 0.3 wet / 0.85 dry). No hold, no ring; a new key cuts the last one (15 ms).
  **The sub** is 0.6 (the spec) — but 0.38 where it lands between 120 and 200 Hz (the pyramid, the alien, Saturn): there it held more than
  11 % of the tone (the clip's own alien + Saturn measure 82 % above 200 Hz) — so EVERY tone keeps >= 89 % above 200 Hz (the owner's line).
  UNDER THE PLAYBACK a faint hum (110 / 110.6 / 220 / 330 Hz) swells in over 1.5 s and fades ~1 s after the last key (as in the clip).
- **K1 — THE SCREEN-TEXT SOUND** (`tones.js#k1Patch` — the owner's pick; his spec SCREEN-TEXT-K1 + its clip): a sine blip a letter
  (1200 or 2200 Hz, 35 ms; spaces silent), a low hum (55 + 110 + 165 Hz) swelling under the line, "VERIFIED" = 660 then 990 Hz 90 ms apart,
  the same echo; ~8 dB under a key tone — never mistaken for one. It sounds ONLY with a typing line (the LINE phase) and the win's typing.
- **THE PROOF** (`tests/integration/breach-sound.mjs`, 29 checks): the six tones + K1 RENDERED OFFLINE from the game's own patches through
  its own bus, beside the owner's clips — each tone's pitch (to 0.1 Hz of the clip's), its length to -30 dB (within 0.04 s), its
  brightness (the centroid, within 6 %), its energy above 200 Hz (90.5–100 %); K1's two blip notes, the "verified" going up, a blip a
  letter (17 of 17), its level against a key.
- **THE SOUND SET** (`sfx.js` + `sfx-set.js`, built by `scripts/build-breach-sounds.py` — the WAVs stay outside the repo): the owner's
  ElevenLabs picks — room-hum (ROUND 1, his ear), deep-drone-v2, access-granted-v2, eye-opens-v2 + round 1 for crt-on, layer-clear,
  sparks, access-denied, power-down, data-load (typing.wav DROPPED). Mono MP3s, 44.1 kHz, 96 kbps the beds / 112 the moments, no ID3 —
  789 KB. Fetched at the page's load (its own static files) and decoded off the live context (an OfflineAudioContext), so nothing decodes
  while a code plays. **THE MIX** (one table in the builder): the ROOM HUM always on from the first touch at -20 dB RMS (the owner's level
  on his iPhone) · THE DEEP DRONE under everything from LAYER 07, growing at 10 and 13 (`sfx.js#DRONE`: -8 / -4 / 0 dB, ramped between
  rounds), out on an ending · the MOMENTS levelled by their loudest 400 ms through a PHONE SPEAKER (a 200 Hz high-pass) and BAKED in through
  a look-ahead peak limiter (peaks at -1 dBFS): access-granted -13.6 · access-denied -13.9 · eye-opens -14 · power-down -16 · layer-clear
  -16.4 · crt-on -19.2 · sparks -20.6 · data-load -21 dB — the beds -26.7 / -26.3 there. Every file is heard through the phone filter
  (`tests/breach-sound.test.mjs`). The fixes: crt-on's 6–12 kHz whine -14 dB (its share 63 % → 6 %) · eye-opens-v2 a 0.32 s fade-out ·
  the beds loop seamlessly: each padded with its own wrap, so any window one loop long inside it is seamless whatever a decoder adds.
- **WHERE THEY PLAY**: crt-on at a run's start · layer-clear on every cleared layer · K1 with every status line · access-denied + (0.6 s
  later) power-down on a loss · access-granted, K1 (the symbols, the scramble), its "verified" at the Enter + data-load as the picture
  loads on the win · **sparks** with a burst of sparks (between rounds, from LAYER 07) · **eye-opens** once, as the carved eye opens
  for LAYER 13 (turned down where the code plays) — THE ROOM WAKES UP above.
- **THE GATE** (`tones.js`): `isUnlocked()` = the context's resume() has resolved since the page was last hidden — never the context's
  state; the ONE wire to the speakers is the master's (a safety limiter before it). Made + resumed INSIDE the first touch (iOS). A hidden
  page stops the beds; the next touch starts them where the run is. Every loop is a bed of the site's hub too (`globalThis.__nsAudioBeds` —
  inside the site P4's cartridge gets the city's leave cut). The lab keeps its own (no `/api/log`).

## THE LOAD (`lab.js` "THE LOAD" — the lab, the playtest AND the daily; THE LOAD FIX, Jan 1 2027: docs/games/passes/breach-loadfix.md)
**IT NEVER WAITS FOREVER (the owner):** it always ends in READY or in "Can't load the picture…" (`O.onFail`: the daily's intro steps aside).
- **A PICTURE** has to ARRIVE (however slow the line: a timer never makes a failure of a download) and be DECODED. A `decode()` that says nothing for
  3 s after the picture arrived (`DECODE_MS`) is not waited for: the picture is taken as it is (`hook.load().taken` names it), the warm-up draws it. A
  picture that is gone = the fail line, whatever its decode says. First every picture, then the sinks' (the same files in a second `<img>`).
- **THE WARM-UP IS NEVER SKIPPED OR SHORTENED** (it keeps image decodes out of play): REAL frames only. **Hidden** page: it waits, then starts over
  once the page is shown. **Shown, and no frame for 500 ms** (its clock still ticking: a busy page is not one): `.is-ready` is set, but the picture
  stays unseen (`.is-warm`) and the game answers NOTHING (`data-ready` not set: a touch nobody sees the answer of must not start the one try of the
  day); the next real frames run the warm-up (or what is
  left of it: a page that crawls is never sent back to its start, that only doubled a slow load), then it opens. Seen in ordinary loads: WebKit on a
  PC at its limit, 9 of ~400, gaps up to ~4 s. A test waits for the OPENED game: `.br-stage.is-ready[data-load-step=ready]`.
- **THE PLASMA** is polish: whatever `build` or `warm` throws = the rendered green signs, as with no WebGL. Never the fail line.
- **A STUCK LOAD NAMES ITS STEP:** the stage's `data-load-step` (`pictures: lit-2, off + 3 more` · `sinks: …` · `plasma` · `warm frames` · `dark frames`
  · `hidden: …` · `no frame for 500 ms: …` · `failed: lit-2` · `ready`), `hook.load()` (every step's ms) and one console line. THE PAGES LOAD prints it.
  20 s on screen and not ready: a console line, and `O.onStall(step)`: the DAILY alone answers it, with ONE row in /admin's errors ("breach load: …").
- **The checks:** `breach-load.mjs` (every stall forced, Chromium + WebKit: `kit/breach-load-rig.mjs`) · `e2e-breach-daily.mjs --only load`.

## THE LAB (`/breach-lab` — `breach-lab.html` + `js/games/breach/lab.js` + `panel.js`)
OPEN, unlisted (noindex nofollow, linked from nowhere), ZERO SERVER CALLS (its own sixteen modules + `js/core/week.js`: no Firebase, no
`/api`; the only fetch = its own sound files); in THE PAGES LOAD list (`kit/page-loads.mjs`). Full screen on an upright phone, edge to
edge. **The game:** a touch starts a run (and unlocks the sound + the room hum); the boot, the line, the code plays; you tap it back; the
endings → THE LOCKED SCREEN; the lab's **NEW CODE** (top left — the lab's own: the daily has none) = a new code.
- **PRELOADED + WARMED:** the master, the empty plate, all six light layers + the six sinks + (P3b) the room's eighteen pictures are
  fetched AND decoded before the stage answers, then THE WARM-UP draws every layer once, unseen (0.4 % under the wait line) — Chrome decodes an image AGAIN the first time
  its layer is drawn; after the warm-up no image is decoded during play (the PERF check's trace). THE FILES load only at a win.
- **ONE KEY LIT AT A TIME** (the owner's half-lit keys, fixed at the cause — `lab.js#light`): a light layer holds its neighbours DARK,
  so a new key CUTS every other layer at once — the one lit before it and one still fading out after its lift (`.is-cut`: no fade) —
  and its own layer goes on top (`z-index`). A key lights AT ONCE (no fade in); it goes out with a short fade (0.13 s) only when no
  other key takes over. Each key its own lift timer (two fingers: one lift never cancels another's).
- **A TAP** acts on its PRESS (pointer events, never click), timed by the TOUCH's own time (`e.timeStamp` — never a frame's), handled
  at once: the run is told the touch's time FIRST, then `judgedAt` (a tap in the line / the playback / the breath does nothing — THE
  GRACE aside), the engine's tap, the key lit + sunk + its tone, all in the touch's own task. A pressed key stays lit at least 0.17 s.
- **THE SCREEN CATCHES A FAINT TINT** (P3b): one soft wash a key over the tube's glass, UNDER its text (`lab.js#tint` — its colour,
  strongest on its own side of the glass's lower edge, cut to the glass's shape), on and off with its key's light.
- **THE SINK** (no new render): a pressed key's lit layer again, clipped to its glass, pushed a little in (down 0.55 %, 97.2 %) with a
  shade at the top edge (`.br-sink`) — the glass sinks into its collar. The wrong key's red lives on it.
- **THE PLAYBACK** is the frame loop's (`requestAnimationFrame` → `engine.advance` + `litAt`): the key on screen + its tone. What a step
  BEGINS starts in `lab.js#set` (the line's K1, the playback's hum, layer-clear, the drone's level, the ending).
- **ONE RETURN:** the run (its seed + its timed events) lives in sessionStorage — a hidden page (`visibilitychange`) or a reload
  (`pagehide`) is a LEAVE; back = the engine's own `back` (the round replays from its line); a second = LOCKED OUT. An ended run's
  RESULT is kept (`breach-lab-done`): a reload shows THE LOCKED SCREEN until NEW CODE.
- **THE TUNING PANEL** (the lab only — a small square-cornered TUNE button, TOP RIGHT: never beside a key): NEW CODE · THE LAST LAYER
  (the ONE length) · TAP CLOCK (the warning scales with it) · each speed's lit / dark ms · THE OWNER'S NUMBERS · SOUND ON / OFF · **THE
  ENDINGS: WIN NOW** (the whole win from ACCESS GRANTED — never logged) · **SHOW LOCKED (LOSS)** · **SHOW LOCKED (WIN)** · **NEXT FILE**
  (FILE 1 … 6) · THE RUN LOG (localStorage `breach-lab-log`, the last 200: date · layer · taps · points · how it ended · its settings; COPY
  = one line each for the owner's chat) · **THE ROOM · JUMP TO LAYER 01 … 15** (P3b: that layer's line begins at once — its room stage
  with it; a practice run, never logged — the owner sees each stage without playing there) · (THE CREDITS left TUNE at P4b: `credits.js`'s lines are the
  site's ☰ CREDITS now, shown from the daily's go-live). Changes play from the NEXT code (kept in localStorage `breach-lab-cfg`).
- `?seed=N` = a fixed code (the checks) — ONLY inside the lab's own seed space (THE SEED SPACES below: a day's seed is REFUSED) · `?keys` = the picture only (P1's: a key lights while held — no game).
- **THE FIT** (`fit.js#fitOf`, pure — held by the test at full screen, Safari WITH its bars and the home-screen app): **P3c — THE
  FRAMING** (the owner): the box (9.93 × 20.93 units) runs from the master's TOP — THE CARVED EYE (its open lids from the master's row 33)
  is always whole with a little wall above it — to the machine's foot + a breath. It is fitted inside the VISIBLE band: the window less
  `env(safe-area-inset-top / -bottom)` (the app's status bar + home bar lie over the page — read at a resize from a probe's computed
  padding, never a layout read). It fills the WIDTH at 390 / 402 / 430 pt full screen (95 %) and the HEIGHT in Safari with its bars
  (375 × 548 · 390 × 650 · 402 × 690 · 430 × 746: the machine 92–93 % of P3b's size rather than the eye cut — 6.6–9 px of wall over the
  open lids, the keys 74–101 px wide); second, where it can, the master covers the whole window. On desktop the machine stands whole in
  the middle and the master fades into the dark beside it (the top fade only over the air: 1.2 %). THE LOCKED SCREEN = the same fit.
- **THE PER-GAME BUDGET** (`tests/integration/game-budget.json` → `breach`; no cartridge yet, so the lines are the would-be cartridge's
  graph — engine · status · screen · font · tones · sfx · sfx-set · win · files · days · fit · frames · room + core/week.js: 15 / 96 KB
  (P3b: 14 modules — a named raise for room.js + the new screens) — the machine's + the room's pictures `assetsKb`, THE FILES `filesKb`
  1100, THE SOUND SET `soundKb` 870, `decodedMb`): held by `tests/breach-lab.test.mjs`.

## THE PROOFS
- `node --test tests/breach-engine.test.mjs` (in the unit suite): the config (THE LENGTH as one number), the engine PURE, the code (never
  three in a row), the speed steps + the playback's timeline, the boot + the line + the between-rounds order, THE GRACE (-151 / -150 /
  -149 ms, a second held tap, the replay with ticks), a tap in the playback = nothing, THE TAP CLOCK's edge, ONE LIFE, ONE RETURN, the
  score + EXACT points at every tap count, a full 150-tap run (its time), THE REPLAY (400 bots, with + without extra ticks).
- `node --test tests/breach-lab.test.mjs`: the page, ZERO SERVER CALLS (the modules; storage = the lab's six keys; sound only in tones.js
  + sfx.js; the only fetch = the set's own files; ONE frame loop; no layout read), ONE KEY LIT AT A TIME as source, the status lines +
  THE TYPING, no TAPS on the screen, the tones' scale + patch, the frames against their manifest, THE FIT at five sizes, the sheet (opacity
  + transform only, ONE static filter, NO PILLS, 44 px, 16 px inputs, reduced motion), P2's picture fixes + THE OWNER'S FIX as the rig's
  numbers, THE PER-GAME BUDGET, THE PUBLIC REPO RULE (coordinates, the places' hashed words, the photos' chunks) + RAW ART OFF GIT.
- `node --test tests/breach-room.test.mjs` (P3b): THE LOSS IN TWO STAGES as source, THE COUNTDOWN on a fixed clock (always eight
  characters, the biggest tier at 390 / 402 / 430), THE LOCKED WIN's layout (the picture's share of the glass, the line's size, THE
  COUNTDOWN WINS at 375 × 667), CLOSE FILE, THE ROOM's stages (each keeps the earlier; every sign lit by LAYER 06), FAIR (every burst
  animation needs a between-rounds class and runs once; only four loops in play), the dust's + the sparks' size and their paths off the
  keys + the tube, reduced motion, THE QUALITY STEP, the room's pictures against their manifest, the rig's P3b numbers, the tint.
- `node --test tests/breach-sound.test.mjs`: the set = the owner's picks (typing dropped), web-sized mono MP3s, THE MIX + the phone
  check, the player's rules, the credits.
- `node scripts/breach-sim.mjs 3000` — the bots (above).
- `node tests/integration/breach-sound.mjs "<chromium>" --base http://localhost:<port>` — the tones + K1 rendered offline vs the clips.
- `node tests/integration/breach-lab.mjs "<chromium>" [<shots>] --base http://localhost:<port> [--only fast|game|endings|perf|sizes|shots|video] [--win]`
  (a plain `scripts/serve.mjs`, no emulators): FAST (taps 60 ms apart on every pair of neighbours, one finger + two: never two light
  layers on at once) · GAME (the boot, the line typing before the code, the playback, a tap in it = nothing, every tap lit + sunk in its
  own task, LAYER after LAYER to 12, the clock's warning + LOCKED OUT → THE LOCKED SCREEN (no taps), a wrong key = red + the shake + the
  LOCKED flicker, ONE RETURN by reload + by a hidden page, THE TUNING PANEL → a 3-layer code GRANTED → THE FILE, THE RUN LOG; `--win` =
  the whole 150-tap code) · ENDINGS (THE GRACE in the page, SHOW LOCKED (LOSS) + its slot + dead keys, the FILE picker + SHOW LOCKED (WIN)
  + its copy, the file again + CLOSE FILE + a tap anywhere, WIN NOW step by step + the copy) · ROOM (P3b: every stage by the LAYER jump
  — what is lit, the burst on only between rounds and gone when the code plays, the brown-out steady — the eye opening ONCE, the shade's
  holes read from its pixels, every mote / stream / spark path off the keys + the tube at 390 / 402 / 430, real play 02 → 03, a loss
  + ACCESS GRANTED, TUNE's LAYER buttons, reduced motion) · PERF (390 × 844 @3x, the CPU slowed 4 ×: 60 fps, a Chrome trace
  with NO Layout and NO image decode during play — through LAYERS 01–04 AND at THE DEEPEST STAGE, LAYER 14 → 15) · SIZES (the five sizes: the machine whole, the screen on the glass, TUNE never
  touching a key) + the request list (its own files) · SHOTS (the owner's pictures at 390 / 402 / 430, never a check) · VIDEO (a run
  through the stages by the LAYER jump) · KEYS (`--tag before|after`: every key dark + each lit).
- **P3c**: `node --test tests/breach-p3c.test.mjs` (the lamp, the plasma, the playtest) · the lab's E2E `--only plasma` (15 checks: the mask
  off every glass, the stages, the dim in the playback, the surge over before the code, the lamp's breath, reduced motion) + `--only p3c`
  (the owner's pictures) · `node tests/integration/breach-test.mjs "<chromium>" [<shots>] --base …` (THE PLAYTEST: 32 checks, ~4 min with
  the whole 150-tap code).
- **THE FABLE REVIEW**: `node --test tests/breach-review.test.mjs` (the seed spaces, the amber iris, THE LATE GO, THE JUDGE's FLOOR, THE PING) · the
  lab's E2E `--only seed` (a day's seed refused in a real browser).
- THE PAGES LOAD: `MSYS_NO_PATHCONV=1 node tests/integration/kit/page-loads.mjs "<chromium>" --base … --only /breach-lab` (+ `/breach-test`) (Chromium + WebKit).
- **P4a**: `node --test tests/breach-daily.test.mjs` (THE JUDGE: a perfect run = 100, a loss at each stage, forged + impossible logs refused, ONE
  TRY, the checkpoints, THE FREE RETURN, THE TIE-BREAK, THE HOLD, 400 bot runs = the engine's own result) · `tests/breach-files.test.mjs` (the
  seal, THE HAND-OUT's cycle, the sealed set in the repo, THE SCAN of every tracked file) · `tests/alt-pairs.test.mjs` · on the emulators
  `cd tests/integration && node --test daily-breach.test.mjs` (9: the whole path through /api/daily — the file, the card, one try, the hold,
  no key, the six-file cycle, the day's close).

## THE DAILY ON THE PHONE (P4b — `js/games/breach/daily-run.js` + `lab.js`'s daily mode; the owner's decisions: docs/games/plan.md "BREACH — P4b")
- **THE GO-LIVE**: `js/core/alt-pairs.js#BREACH_SWITCH` = BREACH's row's `liveFrom` = **Mon Dec 21 2026** — HIGH RISE every day before it, BREACH
  on it, then strictly alternating (Mon, Wed, Fri, Sun, Tue …). The countdown on the glass = the NEXT BREACH day's 4 am (`days.js` on
  `nextAltDay`), never 4 am tomorrow. The playtest closes by itself at the switch's 4 am (THE PLAYTEST above).
- **ONE GAME MODULE** (`lab.js#createBreach(host, { mode: 'daily', daily })` — the lab + the playtest boot themselves on their own pages,
  `<html class="br-lab-html">`; the factory's body keeps the file's own indent): in the daily the log so far comes from START (a resume REPLAYS
  it); the clock is the SERVER's — `Date.now()` + the offset from the server's `now` (never the monotonic clock: it stops while a phone sleeps —
  the review), a touch dated by its age; NOTHING is kept on the phone (no localStorage, no
  sessionStorage — the server holds the run); no TUNE, no NEW CODE, no WIN NOW, no file picker, no PLAYTEST mark; it makes NO server call
  itself — `daily-run.js`'s hooks do. `unmount()` tells a live run's LEAVE first, then stops everything (rAF, listeners, the plasma's GPU
  context, the voices, the moments AND the beds — `sfx.js#stopBeds`: the hum + the drone, the site's bed hub released). The run's phase / layer / mode ride on the daily's own host (never the site's body).
- **THE GO** (the fresh-eyes review — ONE TRY must hold OFFLINE: a phone that held the day's code before the server heard its start could play it
  offline, reopen and play again): START hands NO code while the run has no log (`daily.js#runViewOf`); the FIRST TOUCH sends `checkpoint { go }` —
  the server writes the start on ITS clock (`s<now − start stamp>`) and only then answers the day's code + the log; the run begins at the
  server's start (the 0.9 s boot shortened by the trip). Offline at the touch: NO SIGNAL. TOUCH AGAIN on the glass — no code, no run.
- **THE SIGNAL GATE**: between layers the next code plays only once the server HAS the cleared layer (its checkpoint landed — a refusal counts as
  heard: the server judges what it holds); no word by 250 ms before the playback = **SIGNAL LOST** (amber) — the engine's own LEAVE: the run is
  AWAY, the phone pings every 1.5 s, and once the server hears it the round replays from its line (THE FREE RETURN; a second = LOCKED OUT). A
  phone offline never sees a layer the server can't see it reach. (A loss whose end never reached the server comes back as that round, at the
  cost of the return — the same as leaving before the tap; the end is sent with keepalive to narrow it.)
- **THE CHECKPOINTS** (the whole log, `daily.js#packLog`, times in ms since the server's start stamp): the start · each cleared layer (in the
  breath) · a leave (keepalive — the page may be going) · **THE RETURN** · the end (`fin`). One in flight, the newest queued after it; a
  refused one is named in the console and dropped (the server keeps the last good log); `out_of_step` (another device played on) = START again.
  THE RETURN is told too (P4b's own find while building it: untold, a reload before the next cleared layer found the run still AWAY on the
  server — its leave already spent — and the round replayed for free again and again; the E2E proves the second leave now LOCKS OUT).
- **THE END**: the same moments as the lab (ACCESS DENIED's three flashes / ACCESS GRANTED); the numbers + THE FILE are the SERVER's: the last
  checkpoint lands, FINISH (heard by the dailies screen — the stamp, THE SWEEP), then `ended` on the run's OWN day → THE SAVED RESULT; THE
  LOCKED TERMINAL draws only from it (no answer in 12 s = the run's own numbers, no file — replaced when the answer comes). A START that itself
  ends the run (a second leave on the server) is FINISHED first, then the locked terminal. A full crack: the file sequence (`win.js`) with the
  server's picture + coordinates → CLOSE FILE → THE LOCKED WIN.
- **NO FILE** — a calm line, never an error screen: `won` on the glass = ACCESS GRANTED · 100 POINTS · **FILE UNAVAILABLE** (no
  `BREACH_FILES_KEY` on the server yet) or **FILE UNDER REVIEW** (a HELD crack — `ended` says `held`) · the countdown.
- **THE TWO BUTTONS** (the dailies' own — `js/daily/end.js#endActions`: SHARE secondary, BACK TO THE DAILIES main; no pills, gold never a button)
  laid over the dark band under the keys from the visible bottom up (`fit.js#underKeys` via `onLocked`; where the band is shorter than the row,
  over the machine's dead foot): 127 + 225 × 48 px at 390. Hidden while the file is full screen. The quiet line over them = the dailies
  screen's COUNTS FROM TOMORROW / YOUR SCORE IS BEING CHECKED.
- **THE TICKET** (`js/daily/end-sheet.js` — BREACH's renderer): a finished ticket opens THE LOCKED TERMINAL FULL SCREEN in THE SHEET
  (`.sh.br-end-sheet` — its ‹ / × / Esc close it, unmounting the game) from the server's read-back (`ended` + its `now`: the countdown on the
  server's clock) — only a finished ticket, only your run, today only, one sheet at a time, read-only (the keys dead: LOCKED flickers).
- **THE RUN's OWN DAY** (P4a's reviewer note): `ended` names the run's day (THE DAILY KIT's run-day) — the cartridge's `endedDay` opens today,
  yesterday (a crack that finished just past 4 am) or an older day whose RELEASED crack's file is still to show. **A RELEASED HOLD**:
  `api/daily.js#releaseDay` → the cartridge's `onRelease` marks `bseen/{pid}/r/{day}` (a judged, unheld crack only); START lists those days
  (`unlocked` — only days a release can still reach: < KEEP_DAYS); the phone reads the first back on ITS day → **FILE UNLOCKED** on the glass
  — only where it can't cost a run (the terminal idle before THE GO, or the locked screen; never under THE INTRO, never mid-run) → the file →
  CLOSE FILE → back where the player was; the mark comes off only when the phone says it SHOWED it (`ended { day, seen: 1 }` — a leave during
  the intro never loses the file). `pickStep` keeps `r`.
- **THE INTRO** (the owner's approved clip — `assets/breach/intro.mp4`: BREACH-intro-final.mp4 re-encoded, 1170 × 1592, 60 fps, H.264 CRF 29,
  faststart, no sound, 1.32 MB — its own budget line `introKb`): the first open of BREACH on a BREACH day per player (`br:intro` = uid + day —
  never a refresh, the free return or the locked terminal), TAP TO SKIP, loaded only when it plays, 2.5 s to start or it steps aside (never in
  the way), laid EXACTLY on the master's framing (the game's fit — its last frame IS the game's picture: measured at 390 / 402 / 430 pt, Safari
  with its bars + full screen) and its last 0.3 s fade into the live picture.
- **THE LOOK**: the run is NIGHT whatever the setting (BREACH's DAILIES row `look: 'night'` — `app.js#paintLook`); its music is its own (`ownMusic`
  — the room hum + the drone; the site's decks stay silent); the site's sound button rules it (ALL OFF = nothing of BREACH sounds).
- **THE SHARE CARD** (`js/games/breach/daily-share.js` — SHARE TODAY's section + its own card + the terminal's SHARE, built before the tap): BREACH
  in its ticket's blue · LAYER NN / ACCESS GRANTED · NN POINTS · the eye in the pyramid (over faint terminal scanlines by night) · the day — its
  inputs the server's end view only (`brInputs` drops anything else: never the code's length, the taps, a place, a photo or coordinates).
- **THE TICKET ART** (`js/daily/ticket-art.js` TICKET_ART.breach): THE EYE IN THE PYRAMID — the triangle + the almond lids as the house tubes, the
  iris a solid disc with a DARK slit (a tube ring + slit closed into a pale blob at 34 px); HIGH RISE's ink (the pair rule). **THE IRIS IS AMBER**
  (THE FABLE REVIEW — the owner, Dec 20: the room's eye colour): `BREACH_IRIS` `#ffb83d` by night · `#b06a00` by day (3.6 : 1 on the cream paper)
  = `css/daily.css .br-iris` = the share cards' `paintEye`; the tubes stay the pair's blue.
- **☰ CREDITS**: `credits.js`'s lines (the photos' generic credits, ElevenLabs, Grok Imagine — the intro + the card, VT323) in the site's CREDITS
  from the go-live (`ui/credits.js#shownFor`), out of the lab's TUNE.
- **THE FABLE REVIEW's FIXES** (Dec 20 — the findings list: docs/games/passes/breach-review.md; each a rule of this screen now):
  - **THE LATE GO**: the start is the server's stamp and LAYER 01's first key lights 2.7 s after it — an answer that lands once the playback has begun
    (a slow line; a GO whose first answer was lost and is asked again) is the engine's own LEAVE from the start + its RETURN now (`lab.js#goDaily`):
    LAYER 01 plays whole from its line at the cost of the free return — never a code half played, never LOCKED OUT by a clock nobody saw.
  - **NEVER BACK WHILE HIDDEN** (`lab.js#returned`): a return is written only while the page is SEEN (a GO answered after the app was switched, the
    signal back while away, a reload in a background tab leave the run AWAY until the page comes back).
  - **THE JUDGE's FLOOR ON THE PHONE** (`lab.js#down`, `daily.js#LOG.minGapMs`): the phone never writes two GOOD taps closer than the judge's floor —
    the second is dated the floor after the first (≤ 40 ms; a wrong key is never moved): the server refused such a log, and every checkpoint after it.
  - **THE PING** (`daily-run.js#send` + `#run`): SIGNAL LOST's ping goes out at once, by itself, capped at 4 s — never queued behind a checkpoint
    that hangs — and a ping that lands SUPERSEDES the try in flight (`pinged`: its log holds that one's; never the END's `fin`), so the next
    layer's checkpoint is never stuck behind it. **A RESYNC IS A NEW GENERATION** (`gen`): an older run's late answer (`out_of_step` included) is ignored.
  - **THE WAIT LINE** (`daily-run.js#mountGame`): "Powering up…" stays on the glass until the machine's pictures are ready (it carries the
    "can't load" message) — on the run AND in the ticket's sheet.
- **THE PROOFS**: `tests/integration/e2e-breach-daily.mjs` (sched · loss · return · late · hang · slow · sizes · win · nokey · held · unlock · looks · intro at six sizes ·
  60 fps at 4× CPU — its server: `kit/breach-standin-files.mjs` + `DAILY_TEST=1 DAILY_TEST_PAIR=off DAILY_TEST_OFF=breach … serve.mjs --emu`) ·
  `tests/integration/daily-breach.test.mjs` (+ the crack past 4 am + the released hold) · `tests/breach-card.test.mjs` · `tests/alt-pairs.test.mjs`.

## THE RULES FROM CLAUDE.md (moved Dec 20 — CITY PASS 3: the text CLAUDE.md held, verbatim)

- BREACH — THE SECRET FILES (P4a): the six photos + their coordinates NEVER in the repo or the site — SEALED (`api/_data/breach`, the key only in Vercel's `BREACH_FILES_KEY`), handed by the server to a judged full crack only; the daily = the engine's replay of the run's log; THE SEED SPACES (Dec 20): a day's seed is MARKED (`engine.js#dailySeedOf`), the lab takes a seed only through `labSeed` → docs/breach.md.
| `docs/breach.md` | **BREACH** (THE DAILY ONLY — LIVE from Mon Dec 21, alternating with HIGH RISE: the engine, the room, THE SECRET FILES, the server's judge, THE DAILY ON THE PHONE — `lab.js`'s daily mode + `daily-run.js`; the lab; every pass indexed there) |

## PHONE BEHAVIOUR — BUG HUNT (Dec 23 2026 — docs/games/passes/phone-bug-hunt.md) — the rules it left
- **THE END IS OWED** (`daily-run.js#landOwed`): a crack or a loss is kept on the phone (its whole log) until the server has answered it — through a dead line, a leave, a reload. It never
  stands in the checkpoints' queue. A checkpoint lost = the next one carries the whole log anyway.
- **ONE LOCK = ONE RETURN**, also between two layers with the last checkpoint unheard, also when the page was thrown away with its LEAVE unsent: the round plays again.
- Proof: `e2e-phone-dailies.mjs --only end-breach,left-breach,gone-breach,thrown-breach,between-breach,away-breach`.

## THE HEAD lab.js HELD (moved Jan 1 2027 — THE LOAD FIX, verbatim: the file's own line in the size budget)
```
//   BETWEEN ROUNDS (the owner's order) the last good tap -> layer-clear (the bar slams full) -> the next status line TYPES with K1 ->
//               K1's "verified" -> the beat -> the playback. Nothing types or sounds of the line during the playback or the taps.
//   THE ENDINGS a LOSS in TWO STAGES (P3b — the owner: one idea a screen): the wrong key flashes RED + the machine shakes (a clock / a
//               second leave: the shake alone) -> (1) ACCESS DENIED fills the glass and FLASHES three times (+ access-denied, power-down)
//               -> (2) THE LOCKED SCREEN: LOCKED OUT · LAYER NN · NN POINTS · the countdown BIG. A WIN: ACCESS GRANTED + access-granted ->
//               the view moves in, black -> THE FILE (win.js) -> CLOSE FILE / a tap anywhere -> THE LOCKED WIN.
//   THE LOCKED SCREEN one state, rendered ONLY from a SAVED result (this phone's `breach-lab-done` — P4's ticket opens it from the
//               server's): the keys dark + dead (a tap flickers LOCKED on the glass), the result + the countdown on the glass (a win: the
//               file kept on the glass — a tap opens it full screen again, the coordinates copy). NO BUTTON BAND (P3c — the owner): the
//               machine stays where it was; P4 lays the daily buttons over the dark area below the keys (fit.js#underKeys).
//   THE ROOM    (P3b — room.js) wakes up by LAYER: told when a round's LINE begins (the big moves: between rounds only), when the code
//               plays (only the gentle loops stay), when a round is cleared (the eye's early start), at an ending. TUNE's LAYER jump
//               opens any layer's stage without playing there.
//   THE PLASMA  (P3c — plasma.js) the engravings' flowing colours: the room tells it each look; this loop steps it a frame (dimmed while
//               the code plays); its masks are built + its program compiled at load, before the stage answers. THE RED LAMP breathes (css).
//   THE PLAYTEST (P3c — /breach-test: breach-test.html marks its <html data-page="test">, playtest.js loads this module only while its
//               ONE flag is open): the SAME game + rules for the owner's friends to tune the difficulty — unlimited runs, no TUNE / NEW CODE
//               / WIN NOW / file picker / lockout / daily / countdown, NOTHING kept (no localStorage at all: `LOCAL` is null) but THE RETURN's
//               own run in sessionStorage (a refresh mid-run resumes once, as the game's). A loss: ACCESS DENIED, then the RESULT on the
//               glass for a screenshot + PLAY AGAIN; a full crack: ACCESS GRANTED · 100 POINTS · A FILE WOULD UNLOCK HERE — never a file.
//   THE DAILY   (P4b — `createBreach(host, { mode: 'daily', daily })`, mounted by js/games/breach/daily-run.js inside the site): the SAME game +
//               rules on the day's code from the SERVER (its seed, the log so far — a resume replays it), the clock = the SERVER's (`offset`),
//               nothing kept on the phone (no localStorage, no sessionStorage — the server holds the run: `daily.checkpoint` gets the events at
//               the start, each cleared layer, a leave + the end), no TUNE / NEW CODE / WIN NOW / file picker; the ending's numbers + THE FILE
//               come from the server (`daily.result()` — FINISH + `ended`); THE LOCKED SCREEN from that saved answer only; the dark band under
//               the keys is the daily's (its buttons: `onLocked(dock)`). This module makes NO server call itself (the daily-run's hooks do).
//               The page boots itself only on its own pages (/breach-lab, /breach-test — <html class="br-lab-html">); the factory's body is
//               left at the file's own indent (the checks read its lines as they always were).
```
