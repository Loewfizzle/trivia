# GLOW WORDS — THE PAD MACHINE (Dec 21 2026) — the pass log

The owner's decisions: `docs/games/plan.md` "GLOW WORDS — THE PAD MACHINE (Ben, Dec 21)". The game's doc: `docs/glow.md` "THE PAD MACHINE".
LOOK + SOUND ONLY: no rule, no score, no hit-zone, no server-judging, no share-card data change (RE-PUBLISH: NO). Built on the Beelink.

## GROUP 0 — the start
- `gh run list`: no red (OC10's last push: tests 50853723359 + harbor 50853723213 green, the later runs skipped). THE INBOX: nothing addressed
  to GLOW WORDS / this pass. THE LAB's export: 242 marks, no FIX — nothing to build. STEP 0: the owner's decisions appended to
  `docs/games/plan.md` (16973427).
- THE BEFORE TABLE (THE PAD TEST's baseline): `tests/integration/gl-pads.mjs --write` against a worktree of 16973427 (the code before the pass)
  on :5174 → `tests/fixtures/gl-pads-before.json` (today's tiles: 390 × 844 → 77.88 pt, gaps 8.63 pt).

## GROUP 1 — THE ART (c161713b)
- **THE CLEAN:** the day painting's edge strips (x 0–6 / 713–720 native: a pale sliver, a black slab) filled with the studio's own colours as a
  soft shadow beside the machine — no seam (`pack.py clean`).
- **THE UPSCALE:** the ncnn GPU build crashes on the Radeon 780M (the radar pass) — the same Real-ESRGAN models run on the CPU through ncnn's
  Python package (`scripts/glow-pack/upscale.py`, tiled 160 + 12 px, 16 threads, ~150 s a painting). PyTorch + spandrel are NOT installed on the
  Beelink (the brief named them) — the radar's own CPU route was used. **THE PICK — 4x-UltraSharp** (`Downloads\NEON\glow-pad\upscale-compare\` —
  left a plain LANCZOS stretch for reference · middle UltraSharp · right Remacri, at 3× phone size ×2): the stripes + the pad faces clean;
  Remacri lays a woven crosshatch on the casing and the pads (`compare-night-stripes.png`, `compare-day-pad-edges.png`) — as on the radar.
- **THE RE-LAY (THE PAD RULE's gap):** Grok's pads are 148 native px with ~10 px gaps — at 390 wide a 5.4-pt gap, today's is 8.63. The
  painting is re-spaced inside its pad well by a piecewise-linear warp (x across the well's rows, y down its height): each pad 148 → 145.5
  (today's 86.88 pt at 430 — the widest phone), each gap → 16.5 (today's 9.63 pt at 430), the gap's 1-px centre line kept, the well's floor
  4–6 px wider into the faceplate around it. The pads land on an exact grid (`art.js#PADS`).
- **THE TRACE** (native px, `pack.py profiles` prints the profiles): each window's inner glass (LCD · score · found strip), the title plate's
  face, the 22 LED cells (Grok's 23 boundaries checked: each sits on a separator, the faces 3–4 px after it) — per look. Overlay shots:
  `Downloads\NEON\glow-pad\overlay\`. Packed: 1290 × 2796 + 860 × 1864 + a blur, WebP — 323 KB the set.

## GROUPS 2 + 3 — THE PLAY SCREEN · THE WELCOME · THE RULES CARD · THE END CARD (06077ba0 · 058186e4)
- `machine.js` (the painting's slices per look + every live part), `fit.js` (pure — THE PAD RULE), `board.js` (over the painted pads: 4 equal
  pitches, so the hit zones are unchanged), `daily-run.js` (the screens re-wired; START / chunks / FINISH / RESUME untouched), `css/glow.css`
  rewritten, `sign.js` = the plate's title. The textures + DAILY B's sign gone.
- **ZERO LAYOUT, measured:** the first build laid out 194 times in 7 s of swiping — the path's SVG polyline (its new points) + the pressed
  pads' transform going none ↔ translateY. Fixed: the path's core + the flash on canvases, a resting transform on the pads + letters, the
  LCD / meter / sparks composited. A real run in e2e-glow-daily-b then showed Layout 2 / decodes 6: the other look's preload fired 2.5 s into
  the run (a decode + a new layer) → preloaded at the welcome / after a run only; and its other tab (the dailies screen ticking its clock)
  was in the browser-wide trace → blanked first. Then Layout 0, decodes 0 everywhere.
- **THE PAD TEST** (`gl-pads.mjs --check` — the table in docs/glow.md "THE PAD MACHINE"): every size, both looks, pad + gap ≥ today's.

## GROUP 4 — THE SOUNDS (61f2624a)
Synthesized (`sfx.js`), levelled offline (the listen page's LEVELS: notes ≈ −30 dB RMS, words −23…−29, wrong −26, tick + blip −34, time's up
−24 — the first table had the bwomp at −18.6 and the kick-led words at −21: re-balanced). The clips (`gl-moments.mjs`) record the page's own
mix off the console's master bus (MediaRecorder) — the limiter included — and mux it under the screencast.

## THE FRESH-EYES REVIEW (a separate agent — only the stills, the shots, the clip frames; three rounds)
- **Round 1 — NO on 2, 3, 4, 5, 6, 7:** the end cards (rows cut at the list's foot, the run's LCD + score showing through, flat buttons, dead
  space) → sized to content + centred on the face, the live parts hidden under it, glass buttons with a gloss + a lit rim (also PLAY / ? / OK)
  · the short rules card over the LCD + orphan wraps → the card's zone from the meter down, no-wrap lines · the 8+ pulse weak → the word stays
  lit, a quick wave across the other pads, a stronger green flash · TIME never seen → held 1.4 s · the path's wide 1× glow band → thin, 2× ·
  a spark on a digit → from outside the window · a 1-px cyan line at a desktop's column edge → the dailies' stage's own ::before / ::after
  edge lines (off over the machine) · an iPad's hard corners → the picture's top + foot feathered, the blur a canvas · washed-white title
  tubes → saturated · flat lit pads → a hot centre + bloom · the LCD face narrow → drawn 12 % wider · bevelled meter cells → flat lit.
  Pads 2 pt under the stills' = THE PAD RULE (named to the reviewer as a fact in round 2).
- **Round 2 — YES on 1, 2, 3, 5, 7; NO on 4 + 6:** a stepped glow in the gaps between lit pads (two wide translucent strokes = two hard
  bands) → a six-step falloff · painted frames peeking round the end card at a desktop → the card covers the whole face, its content spread
  evenly + scaled with its width · the 8+ path line faint → held bright longer · TIME not in a clip frame → proven by gl-moments (a canvas-only
  change can slip between screencast frames; the re-recorded clips show it).
- **Round 3 — YES on all seven.** Left, named: a blank LCD frame as the end card fades in (fixed after: the live parts hide only once the card
  has faded in) · the short screens' LCD labels crowded (fixed after: the big word gives, the labels keep a floor) · a sliver of the next row
  under the short end list's fade (it scrolls) · the desktop end card's type small for its room · the LCD face narrower than the stills' · the
  day strip drops "AW" (it ends on a whole word).

## THE FINAL LOCAL RUN (the Beelink; this pass's emulators + serve.mjs :5195 plain · :5196 DAILY_TEST · :5197 --emu · :5198 the dailies' day)
unit 4,055 / 4,055 · e2e-glow-daily-b 28 / 28 (THE 60 FPS CHECK: 473 frames, p95 16.7 ms, 0 over 20 ms, Layout 0, image decodes 0) ·
e2e-glow-daily 20 / 20 · e2e-daily 176 / 176 · smoke 42 / 42 · gl-pads --check 18 / 18 (every size, both looks, ≥ today's) · gl-look 92 / 92
(STILLS · SIZES · PERF night + day p95 16.8 ms, Layout 0, decodes 0) · gl-moments 22 / 22 (the clips with sound: `Downloads\neon\glow-pad\
clips\*.mp4`; the side-by-sides: `…\glow-pad\compare\`). **Named:** one e2e-glow-daily-b 60 FPS red (p95 33 ms) came from MY breaking the
quiet-machine rule — it ran while the unit suite was still running; the same build on a quiet machine: p95 16.7 ms. No rules / server
suites (nothing there changed). RE-PUBLISH: NO. No inbox entry was addressed to this pass; none arrived during it.

## OPEN FOR BEN
- THE PAD RULE vs the stills: the stills' gaps (~5 pt) are under today's tiles' 8.63, so the painted grid was re-spaced — at 390 × 844 the
  pads are 78.8 pt (the stills' 80.7, today's 77.88) with 8.9-pt gaps. The reviewer judged it even and deliberate; say if you'd rather have
  the stills' bigger pads with narrower gaps (that breaks the gap half of the rule).
- The brief named PyTorch + spandrel for the upscale — they are not installed on the Beelink; the radar's own CPU route (ncnn, the same
  4x-UltraSharp / 4x-Remacri models) was used.
- Small leftovers the reviewer named in round 3: a sliver of the next row under the shortest end list's fade (it scrolls), the desktop end
  card's type small for its room, the LCD face a touch narrower than the stills' (JetBrains Mono drawn 12 % wider).

## THE CLOUD
The ci-tagged push 746a5410: `tests` 50882510654 GREEN · deploy-watch 50882510527 SUCCESS · Vercel Production 746a5410 — LIVE at 19:38 UTC
(2:38 pm NY Mon Dec 21): `/js/games/glow/machine.js` 200, `/assets/glow/pad-night.webp` 200 (98,530 bytes), `/js/games/glow/sfx.js` the
synthesized set, `/audio/sfx/glow/tick.mp3` 404. No harbor run (a game pass). Servers: this pass's emulators + serve.mjs :5174 / :5195 /
:5196 / :5197 / :5198 stopped by PID, the before-code worktree removed; the owner's :5190 left running (the preview links).
