# BREACH — the game's doc (P2: PLAYABLE on /breach-lab — not a daily yet)

BREACH is a Simon-style memory DAILY on a bizarre terminal in a weird underground room (the owner's decisions: `docs/games/plan.md`
"BREACH — P1 THE TERMINAL PICTURE" + "BREACH — P2 PLAYABLE"). **P1 built the PICTURE** — eight stills of the machine + the open lab page
`/breach-lab`. **P2 made the lab PLAY**: THE ENGINE (pure, deterministic, replayable — P4's server will judge runs with it), the live
screen, the tones, THE TUNING PANEL + THE RUN LOG. No server, no daily row, no cartridge yet (P3: the room waking, the real endings, the
sound pack · P4: THE DAILY). NIGHT ONLY, one look (it ignores the day / night setting, like THE BOUNCER).

**THE PUBLIC REPO RULE:** what a win shows (the design document's section 3B) is never written in this repo — not in a doc, a test, a
fixture or a comment (`tests/breach-lab.test.mjs` looks for coordinates in every BREACH file). The design document itself lives outside
the repo, with the owner (`Downloads\grok\breach\BREACH-DESIGN.md`).

Every pass: `docs/games/passes/breach-p1.md` (P1) · `docs/games/passes/breach-p2.md` (P2).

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
- **P2's FIXES (the owner's review of P1 — ONE re-render of all eight frames, same camera + seed):** THE DARK KEYS A LITTLE BRIGHTER
  (`br_scene.py#DARK_UP` 1.22: every dark lamp AND the dark glass behind it, all six by the one factor — they stay level) · THE SIGNS
  WORN INTO THE METAL (`br_maps.py` draws three maps: `etch.png` the cut, worn shallow in places · `etch-lip.png` its rubbed bright edge
  · `etch-dirt.png` grime packed in most of the groove — a dark groove with a polished lip, never a printed line) · THE LIT WHITE KEY
  WITH DEPTH (`EDGE`: its blaze falls off to a deeper old-bone ivory at the edge, its holes behind a darker pane `SMOKE_W`, its
  carving's sheen cut so the skull reads black, not grey) · THE RUST WARM UNDER THE MAGENTA LAMP (that lamp gives almost no green: the
  right-hand rust is yellower + a faint warm lamp from the low right lights the METAL only — orange-brown, never dark crimson) · the
  EMPTY plate keeps the tube's glow on the bezel (the game's screen is always on). The mock-up is no longer shipped (the flip is gone).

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
js/games/breach/engine.js                                THE ENGINE (PURE: the code, the run's state machine, the clock, the return, the score + points)
js/games/breach/status.js  font.js  screen.js            THE STATUS LINES (pure) · the 5 × 7 dot font · THE SCREEN (the tube's canvas)
js/games/breach/tones.js                                 THE TONES (Web Audio, made in code)
js/games/breach/lab.js  panel.js                         the lab page (the frames, ONE KEY LIT AT A TIME, the loop, the touch, the return) · THE TUNING PANEL + THE RUN LOG
js/games/breach/fit.js  frames.js                        THE FIT (pure) · the frames' manifest (GENERATED by br_pack.py)
assets/breach/off.webp  lit-0…5.webp  empty.webp          the master (all dark) · a light layer a key · the empty monitor plate (the screen is drawn on it)
scripts/breach-render/                                   THE RENDER RIG (above)
scripts/breach-sim.mjs                                   THE BOT SIM: whole runs, each replayed to the same end
tests/breach-engine.test.mjs  tests/breach-lab.test.mjs  the engine · the lab as source (+ the frames, THE FIT, the sheet, the rig's numbers, THE PUBLIC REPO RULE)
tests/integration/breach-lab.mjs                         the lab in a real browser (FAST · GAME · PERF · SIZES)
```
- `off.webp` is the WHOLE master (2080 × 2816). A `lit-N.webp` is only the part of the frame key N's light changes (its box in
  `frames.js`), with an alpha that fades out at its edge: the page lays it over the master. **A light layer also holds its neighbours'
  keys drawn DARK** — so two layers on at once paint a dark copy over a lit key (P1's half-lit keys): ONE KEY LIT AT A TIME (below).
  `empty.webp` is the same for the monitor with no text: the plate THE SCREEN is drawn over.
- `frames.js#FRAMES.keys` = each key's tap rectangle (its collar's outer edge as the camera sees it), in the master's pixels.

## THE RULES + THE ONE CONFIG (`engine.js#CONFIG` — the owner's numbers, docs/games/plan.md "BREACH — P2 PLAYABLE")
| | the number | |
| --- | --- | --- |
| the code | `start` 3 → `max` 22 symbols | LAYER 01 = 3 … LAYER 20 = 22; 3 + 4 + … + 22 = **250 taps** · the same symbol twice in a row, never 3 (`maxRepeat` 2) |
| THE TAP CLOCK | `tapMs` 5000 · `warnMs` 3000 | from the playback's end, then from each good tap; a tap AT the deadline counts, 1 ms past = LOCKED OUT; the screen flickers + the line stutters from 3 s |
| ONE LIFE | — | a wrong key = LOCKED OUT |
| ONE RETURN | `returns` 1 | a leave (a hidden page, a reload, a call) mid-run once = that round replays from its start (a leave in the breath: the NEXT round); the second = LOCKED OUT |
| SPEED | `steps` [5, 9, 13, 17] · `speeds` lit / gap ms 460/140 · 380/110 · 310/95 · 255/80 · 215/70 | a round of n symbols plays at the step of n (the real Simon's steps + one more) |
| the rhythm | `leadMs` 700 · `clearMs` 1100 | the dark before a playback · the breath after a cleared round (the bar slams full) |
| THE SCORE | — | the correct taps: every cleared round whole + the best attempt at the round it ended in (a replayed round counts ONCE) |
| THE POINTS | `points` 10 + 89 × (taps / all)^(3/5) | rounded half up, EXACT (BigInt — no Math.pow: the server must agree to the point); 100 only for the whole code |
- **THE CODE'S LENGTH IS NEVER SHOWN:** the bar = THIS round's taps only; nothing counts layers left (the lab's TUNING PANEL is the
  owner's knob, never the player's). (The end's taps + points side by side can be worked back to 250 — OPEN FOR BEN in the P2 log.)

## THE ENGINE (`js/games/breach/engine.js`) — PURE + DETERMINISTIC
Integers only, no DOM, no clock of its own: every time is PASSED IN (whole ms, one clock). `newRun(seed, cfg)` → `start` · `tap(k, at)` ·
`leave(at)` · `back(at)` · `advance(now)` (the playback ending → INPUT, the clock running out → LOCKED, the breath → the next round's
PLAY); phases `idle · play · input · clear · away · locked · granted`. `codeOf(seed)` = mulberry32 (32-bit integer steps) — a symbol that
would make three in a row is drawn from the other five. `litAt(state, ms)` = the key lit that far into a playback (ONE at a time).
**THE REPLAY:** `replay(seed, events)` gives the very same run every time — being told the time more often changes nothing, the past is
never re-told (an event earlier than the run's latest time is ignored). P4's server judges a run with it.
- THE BOT SIM `node scripts/breach-sim.mjs [runs] [--seed=N]`: bots with a memory span near the Human Benchmark sequence test's spread
  (mean ~10) + a human rhythm, some leaving once / twice / stalling; every run replayed to the same end. With the owner's numbers
  (3,000 runs): ~1.7 % crack the whole code (the design's "~2 %"), points mean ~50, a perfect run ≈ 4.0 min (under the 5-minute line).

## THE SCREEN (`screen.js` + `status.js` + `font.js`)
The tube's text drawn LIVE on a canvas over the empty plate, inside the glass (`screen.js#SCREEN`, master px): P1's mint green in a
5 × 7 DOT FONT made in code (no font file), a phosphor glow, scanlines. Redrawn ONLY when what it says changes (never every frame); a
little flicker always (the canvas's OPACITY, css `br-hum`); THE CLOCK's warning = a hard flicker (`br-warn`) + the status line stutters.
- `SYSTEM LOCKED / > TOUCH TO BEGIN_` before a run · `BREACHING / LAYER 07` · the bar (this round only; slams full in the breath) · one
  status line. **YOUR TURN** (P2's review: the screen looked the same in the playback and after it): while the code plays the bar's
  frame is DIM and there is no cursor; the moment it ends both light up. THE CLOCK's warning draws the screen AMBER (+ the flicker + the
  stutter). A long line takes the narrowest font that fits two rows (`status.js#fitWidth`, 20 → at most 26 letters a row). The canvas
  is drawn at most at 2x (the glow's cost grows with its area).
- **THE STATUS LINES** (`status.js#GROUPS` — the owner's five groups: 1–4 · 5–8 · 9–12 · 13–16 · 17+): ONE line a layer, from that
  layer's group, never the same twice in a run, seeded by the run's seed. The line is the ROUND's — it changes as a round is cleared,
  never while the code plays or you tap. From LAYER 9 a few letters glitch while it changes (the breath only); from LAYER 13 one or two
  letters STAY corrupted (static).
- **THE ENDINGS (placeholders — P3 makes the real ones):** a WRONG key shows first — the key taken lit, sunk and tinted RED for 0.6 s
  (P2's review: you could not tell a slip from a misread) — then the keys go dark + big red `ACCESS DENIED / LOCKED OUT` (a wrong key, the
  clock, the second leave) or green `ACCESS GRANTED`; under it the taps + the points; `TOUCH FOR A NEW CODE` after 1.3 s (the lab only).

## THE TONES (`tones.js` — Web Audio, no file)
The six notes of the WHOLE-TONE scale (C · D · E · F# · G# · A# — the classic eerie, dreamlike one: no semitone anywhere, so any order
is a strange little tune and never a clash), spread over two octaves so every two keys are at least a major third apart: skull C3 ·
alien E3 · Bitcoin G#3 · bolt D4 · pyramid F#4 · Saturn A#4 (P2's fresh-eyes review: the first set, A B C E F A, had two semitone pairs —
weak as a memory aid). THE VOICE: two detuned sawtooths + a square an octave down through a closing low-pass, a 6 ms attack (instant on
a tap); a key cut by the next one releases in ~20 ms (no tail under it). A wrong key / a lock-out = a harsh low buzz on 110 / 116.5 Hz
(a phone's speaker plays it — a placeholder for P3's sounds). THE GATE: `isUnlocked()` = the context's resume() has resolved since the
page was last hidden — never the context's state (the site's rule); the ONE wire to the speakers is the master's. Made + resumed INSIDE
the first touch (iOS). The lab keeps its own (not the site's audio engine, which reports cuts to `/api/log`: the lab calls no server).
Polish only: muted, asleep or missing audio = every call is nothing — the game is fully playable silent.

## THE LAB (`/breach-lab` — `breach-lab.html` + `js/games/breach/lab.js` + `panel.js`)
OPEN, unlisted (noindex nofollow, linked from nowhere), ZERO SERVER CALLS (its own nine modules: no Firebase, no `/api`, no fetch); in
THE PAGES LOAD list (`kit/page-loads.mjs`). Full screen on an upright phone, edge to edge. **The game:** a touch starts a run (and
unlocks the sound); the code plays; you tap it back; the endings; a touch after an ending = a NEW CODE.
- **PRELOADED + WARMED:** the master, the empty plate, all six light layers + the six sinks are fetched AND decoded before the stage
  answers, then THE WARM-UP draws every layer once, unseen (0.4 % under the wait line) — Chrome decodes an image AGAIN the first time
  its layer is drawn; after the warm-up no image is decoded during play (the PERF check's trace).
- **ONE KEY LIT AT A TIME** (the owner's half-lit keys, fixed at the cause — `lab.js#light`): a light layer holds its neighbours DARK,
  so a new key CUTS every other layer at once — the one lit before it and one still fading out after its lift (`.is-cut`: no fade) —
  and its own layer goes on top (`z-index`). A key lights AT ONCE (no fade in); it goes out with a short fade (0.13 s) only when no
  other key takes over. Each key its own lift timer (two fingers: one lift never cancels another's).
- **A TAP** acts on its PRESS (pointer events, never click), timed by the TOUCH's own time (`e.timeStamp` — never a frame's), handled
  at once: the run is told the touch's time FIRST (a tap landing after the playback ended but before the next frame counts), then the
  engine's tap, the key lit + sunk + its tone, all in the touch's own task. A tap during the playback or the breath does NOTHING. A
  pressed key stays lit at least 0.17 s.
- **THE SINK** (no new render): a pressed key's lit layer again, clipped to its glass, pushed a little in (down 0.55 %, 97.2 %) with a
  shade at the top edge (`.br-sink`) — the glass sinks into its collar.
- **THE PLAYBACK** is the frame loop's (`requestAnimationFrame` → `engine.advance` + `litAt`): the key on screen + its tone for its lit time.
- **ONE RETURN:** the run (its seed + its timed events) lives in sessionStorage — a hidden page (`visibilitychange`) or a reload
  (`pagehide`) is a LEAVE; back = the engine's own `back` (the round replays from its start); a second = LOCKED OUT. An ended run stays
  (a reload shows its ending) until a new code.
- **THE TUNING PANEL** (the lab only — a small square-cornered TUNE button, TOP RIGHT: never beside a key): NEW CODE · CODE LENGTH · TAP
  CLOCK (the warning scales with it) · each speed's lit / dark ms · THE OWNER'S NUMBERS · SOUND ON / OFF; changes play from the NEXT code
  (kept in localStorage `breach-lab-cfg`). **THE RUN LOG** (localStorage `breach-lab-log`, the last 200): each run's date · layer · taps
  · points · how it ended · its settings; COPY = every run as one line each, for the owner to paste into chat.
- `?seed=N` = a fixed code (the checks) · `?keys` = the picture only (P1's: a key lights while held — no game).
- **THE FIT** (`fit.js#fitOf`, pure — held by the test at five sizes): the machine's box (9.93 × 19.2 units) is always shown whole —
  it fills the WIDTH at 390 / 402 / 430 pt (95 %) and the HEIGHT on a short phone (375 × 667: never cropped, the master's extra
  room fills the sides). On desktop the machine stands whole in the middle and the master fades into the dark beside it.
- **THE PER-GAME BUDGET** (`tests/integration/game-budget.json` → `breach`; no cartridge yet, so the lines are the would-be cartridge's
  graph — engine · status · screen · font · tones · fit · frames — and the pictures): held by `tests/breach-lab.test.mjs`.

## THE PROOFS
- `node --test tests/breach-engine.test.mjs` (in the unit suite): the config, the engine PURE, the code (never three in a row), the
  speed steps + the playback's timeline, a tap in the playback = nothing, THE TAP CLOCK's edge (5000 counts, 5001 does not), ONE LIFE,
  ONE RETURN (the replay counts once; the second = LOCKED OUT), the score + EXACT points at every tap count, a full 250-tap run, THE
  REPLAY (400 bots, with + without extra ticks).
- `node --test tests/breach-lab.test.mjs`: the page, ZERO SERVER CALLS (nine modules; storage = the lab's four keys; sound only in
  tones.js; ONE frame loop; no layout read), ONE KEY LIT AT A TIME as source, the status lines, the tones' scale, the frames against
  their manifest, THE FIT at five sizes, the sheet (opacity + transform only, NO PILLS, 44 px, 16 px inputs), P2's picture fixes + THE
  OWNER'S FIX as the rig's numbers, THE PER-GAME BUDGET, THE PUBLIC REPO RULE + RAW ART OFF GIT.
- `node scripts/breach-sim.mjs 3000` — the bots (above).
- `node tests/integration/breach-lab.mjs "<chromium>" [<shots>] --base http://localhost:<port> [--only fast|game|perf|sizes] [--win] [--old]`
  (a plain `scripts/serve.mjs`, no emulators): FAST (taps 60 ms apart on every pair of neighbours, one finger + two: never two light
  layers on at once — `--old` runs it against P1's page: RED) · GAME (the playback, a tap in it = nothing, every tap lit + sunk in its
  own task, LAYER after LAYER to 12, the clock's warning + LOCKED OUT, a wrong key, ONE RETURN by reload + by a hidden page, THE
  TUNING PANEL → a 5-symbol code GRANTED, THE RUN LOG; `--win` = the whole 250-tap code) · PERF (390 × 844 @3x, the CPU slowed 4 ×:
  60 fps, a Chrome trace with NO Layout and NO image decode during play) · SIZES (375 × 667 / 390 × 844 / 402 × 874 / 430 × 932 /
  1440 × 900: the machine whole, no black band, the screen on the glass, TUNE never touching a key) + the request list (its own files).
- THE PAGES LOAD: `MSYS_NO_PATHCONV=1 node tests/integration/kit/page-loads.mjs "<chromium>" --base … --only /breach-lab` (Chromium + WebKit).
