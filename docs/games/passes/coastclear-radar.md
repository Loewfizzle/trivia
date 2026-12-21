# COAST CLEAR — THE RADAR + MONDAY'S POP-UP (Dec 20–21 2026) — the pass log

The owner's decisions: `docs/games/plan.md` "COAST CLEAR — THE RADAR (Ben, Dec 20)". The game's doc: `docs/coastclear.md` "THE RADAR".
LOOK + SOUND ONLY: no rule, no score, no server judging, no share-card data change (RE-PUBLISH: NO). Built on the Beelink.

## GROUP 0 — the start
- `gh run list`: no red (CITY PASS 3's push 50706046847 / 50706046623 green; the later runs skipped). THE INBOX: nothing addressed to COAST
  CLEAR. THE LAB's export: 242 marks, all APPROVE — nothing to build. STEP 0: the owner's decisions appended to `docs/games/plan.md` (7b91b928).
- THE BEFORE TABLE (THE SQUARE TEST's baseline): `tests/integration/cc-squares.mjs --write` against a worktree of 7b91b928 (the code before the
  pass) on :5174 → `tests/fixtures/cc-squares-before.json`.

## GROUPS 1–3 — THE ART · THE SCREEN · THE MOMENTS + SOUNDS (9b2b0ff8 · 3d121ede · fe519983)
- **THE TRACE** (`scripts/coastclear-pack/pack.py trace` → `trace.json`, on Grok's NATIVE pixels; the overlay shots: `Downloads\NEON\coastclear-radar\
  overlay\`): the LED + counter windows (rectangles — each edge from the profile averaged along its side, scanned out of the window), the lamp
  domes + swap boxes (layout.json — the -lit painting checked to differ ONLY inside them), each well's INNER OPENING: 360 rays walking out of
  the hole to where the surface metal starts (the bevel + a lip's dark groove kept inside), then a ROUNDED QUADRILATERAL fitted to them —
  **the night panel is painted in perspective: its wells' outer walls lean ~17 native px over the opening's height** (a rectangle would not
  sit flush). Per picture (night + day differ).
- **THE FIT** (`fit.js`): the BEFORE table measured on the code before the pass; the new squares ≥ it at all nine sizes (the table in
  docs/coastclear.md "THE RADAR"; pure: `tests/cc-radar.test.mjs`, live DOM: `cc-squares.mjs --check`). What gives on a short screen: the
  face's spare → the wells (a seam under the glass; the night slice narrowed about the panel's centre so the leaning walls meet — `leanOf`)
  → only then the squares. At 430 × 746 (Safari on the largest iPhone) the squares are 42.53 (today's 42.44) with the night glass 75 pt + the
  day glass 43 pt tall (the tap area = the whole well, ≥ 44).
- **ZERO LAYOUT + ZERO DECODE** (the bar THE PASSWORD set): the first build (DOM squares + text digits + an element per tap) measured
  Layout 360 / decodes 707 through a whole game; text-shadow transitions on the glass labels, an opacity crossing 1, the press's transform
  none ↔ scale and the glyph images re-decoded at each repaint were the causes. Fixed by THE BOARD CANVAS (`board.js` — every square drawn
  from sprites, the DOM squares kept as the tap targets + the state), the LED / counter / digits on canvases (`glyphs.js`), the glass as a
  dark + a lit layer, the cores / pings / pulses built once and moved by transform. **`cc-look.mjs` PERF — a whole game (89 touches: digs,
  floods, a beacon placed + taken back + placed again, a chord, a spot, the last dig) at 390 × 844 @3x, CPU slowed 4 ×: p95 16.7 ms · 1 of
  1,603 frames over 25 ms · Layout 0 · image decodes 0.**
- **THE SOUNDS** (`scripts/build-cc-sounds.py`): PICKS.md's 12 takes, trimmed to their attack (dig 1–26 ms of silence cut — zero latency),
  one mix at the phone speaker's level (digs −30 dB · the opening −27.5 · beacon −31 / −32 · the switch −31 · spotted −24 · caught −22.7 ·
  the wins −21), the gain baked through a look-ahead limiter (−1 dBFS); 145 KB. The CC2 Grok set + `build-cc-sfx.py` removed; ☰ → CREDITS
  names ElevenLabs (a courtesy).
- **THE CLIPS** (`cc-moments.mjs` → `Downloads\NEON\coastclear-radar\clips\`): dig + flood · beacon · spotted · caught · win, night + day,
  real speed, the sounds mixed in where they started — 32 / 32.
- Found + fixed on the way: a generated-art key clash (the lamps' sprite URL overwrote the lamps' trace), the fx rules lost in the CSS
  rewrite (a stray "+30 s"), the LED windows going dark on the end screens, the e2e checks that pinned the CC2 look (the cells re-colouring
  at a look switch — the radar's CRT is the same by day; the text digits; the drawn status lamps).

## GROUP 4 — MONDAY'S POP-UP (fe519983)
`js/ui/notice.js` (id `breach-live-1`, from / until / date / title + every other line unchanged): A NEW LOOK = "THE PASSWORD and COAST CLEAR
both have a whole new look. Take a look." — its comment says the second new look is on main; `tests/notice.test.mjs` asserts the line exactly
AND that THE RADAR ships with it (fit.js + the Real-ESRGAN art). Five sections without a scroll at 375 × 667 + 390 × 664
(`Downloads\NEON\coastclear-radar\notice\`).

## THE LOCAL RUNS SO FAR (the Beelink; this pass's emulators + serve.mjs :5195 plain · :5196 DAILY_TEST · :5197 --emu · :5198 the dailies' day)
unit 4,015 / 4,017 (the two reds: the upscale gate + the notice gate — both wait for the Real-ESRGAN paintings) · e2e-coastclear 44 / 44 ·
cc-touch ALL GREEN · e2e-daily 97 / 97 · smoke 42 / 42 · cc-squares 9 / 9 · cc-look STILLS 2 / 2 · SIZES 36 / 36 · PERF (above) · cc-moments 32 / 32.

## THE UPSCALE (bea8969d + the re-trace)
- realesrgan-ncnn-vulkan 20220424 (Real-ESRGAN's own release) and upscayl-bin 20251207 (the newer ncnn build — Ben approved the run) both stop
  at `vkAllocateMemory failed -2` on the Radeon 780M, even with the stock model and 64-px tiles. **Ben's call (Dec 20 ~10 pm): run it on the
  CPU** — the same ncnn model files (upscayl's `ultrasharp-4x` + `remacri-4x`) through ncnn's Python package (a venv in
  `Downloads\NEON\tools\ncnn-venv`), tiled 160 px + 12 px overlap, 16 threads: 2.5 min a painting, all eight in 20 min.
- **THE PICK — 4x-UltraSharp** (`Downloads\NEON\coastclear-radar\upscale-compare\` — left a plain LANCZOS stretch for reference · middle
  UltraSharp · right Remacri, at 3× phone size ×2): the name plate's lettering crisper (`compare-night-name.png`), the bezels + the wells'
  lips cleaner; Remacri lays a woven crosshatch on the day panel's brushed metal (`compare-day-well-lip.png`, top left) and softens the
  letters; Remacri is a touch smoother only inside the night lamp domes (`compare-night-lamps.png`).

## THE FRESH-EYES REVIEW (a separate agent — only the stills, the side-by-sides, every size, the moments + the clip frames; three rounds)
- **Round 1 — NO on 2, 5, 7 (+ 1 at the short sizes):** the glass's corner radii didn't match the painted openings (per-corner estimates of
  16–44 px: dark wedges by night, a crescent of bevel by day) → ONE radius a look, the smallest measured · a dark band across the day rail at
  390 × 664 (both slices half-faded at the wells' seam → the dark behind showed) → the upper slice stays solid, only the lower fades in ·
  the DIG / BEACON words ghosting through the end screen (the radar's `display` rule undid `[hidden]`) → fixed · box halos behind the LED
  digits (a glow clipped at the glyph frames) → a drop-shadow on the canvas · the squares' outlines + the glass rims heavier than the stills'
  → thinner · a desktop / an iPad's hard-edged console → its edges feather into the blurred picture. The short screens' cut vents: the
  owner's square rule (named to the reviewer as a fact in round 2 — "what remains looks right").
- **Round 2 — NO on 2 at the short day sizes:** DIG's right side leaned (a 3.6-px tracing lean, magnified once the well shortens) → a side
  leaning under 6 native px is set vertical (the night's 17-px perspective lean kept).
- **Round 3 — YES on all seven** (composition · flush in the wells, both looks, every size · squares ≥ the stills · the digits in their
  windows, crisp · nothing fake / smeared / misaligned · the moments read · premium). **Left, named (each smaller than the stills by eye):**
  the squares' outlines a touch brighter than the stills' · the glass rims (a cyan glow on DIG, a bronze rim on BEACON) cover the night
  wells' painted lip, which the stills show inside their smaller buttons (the brief: flush) · a hairline of the night BEACON lip at its
  left corners · the LED digits in the phone's bold sans (the stills' is a similar grotesque) with a soft glow · the beacon's core darker at
  its pulse's low · the grid ~2 pt higher than the stills' · "NEXT HARBOR IN" (the dailies' shared copy).

## THE FINAL LOCAL RUN (the Beelink, one at a time; the final build)
unit 4,017 / 4,017 · e2e-coastclear 44 / 44 · kit/cc-touch ALL GREEN · e2e-daily 97 / 97 (before the art; the code it runs unchanged since) ·
smoke 42 / 42 · cc-squares 9 / 9 · cc-look STILLS 2 / 2 · SIZES 36 / 36 · PERF 4 / 4 (a whole game at 390 × 844 @3x, CPU 4 ×: 1,596 frames,
p95 16.7 ms, 1 over 25 ms, Layout 0, image decodes 0) · cc-moments 32 / 32 (`Downloads\NEON\coastclear-radar\clips\*.mp4`). Rules + /api
untouched (RE-PUBLISH: NO). No inbox entry was addressed to this pass; none arrived during it.

## OPEN FOR BEN
- At 430 × 746 (Safari on the largest iPhone) the day glass is 43 pt tall so the squares keep 42.5 pt (its tap area = the whole well, ≥ 44).
- The painted name plate says COAST CLEAR and so does a clear's result on the screen (the plate is painted — "the name once" can't hold).
- The reviewer's small differences (round 3, above) — say if any should move toward the stills (e.g. thinner rims that let the night lip show).

## THE CLOUD
The ci-tagged push c205cd3e: `tests` 50728105557 GREEN (unit 5 / 5 shards + rules + /api + smoke) · deploy-watch 50728105747 SUCCESS · Vercel
SUCCESS — LIVE at 04:27 UTC (11:27 pm NY Sun Dec 20, before Monday's 4 am line): `/js/games/coastclear/fit.js` 200, `/assets/coastclear/
night.webp` 200 (137,366 bytes), `/js/ui/notice.js` carries "THE PASSWORD and COAST CLEAR both have a whole new look" (the pop-up shows from
Mon Dec 21 4 am NY, id breach-live-1). No harbor run (a game pass). Servers: this pass's emulators + serve.mjs :5174 / :5195 / :5196 / :5197
/ :5198 stopped by PID, the before-code worktree removed; the owner's :5190 left running (the preview links; `title-preview.html?notice=1`
added for the pop-up's link).
