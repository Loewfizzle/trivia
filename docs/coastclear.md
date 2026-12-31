# COAST CLEAR — a daily, server-judged Minesweeper-type (CC1 + CC2, Nov 7 2026 — ships OFF)

The owner's decisions: `docs/games/plan.md` (CC1, CC2). The contract it plugs into: `docs/cartridge.md` (THE DAILY PLUG-IN, D2). The pattern it follows:
THE PASSWORD (`docs/password.md`). THE DAILY MODULE (a later pass) opens it once a day, owns the banner, the pause + the RESUME chip, the rankings and
the streak hooks; until THE SWITCH-OVER `daily.on` is `false`, the server answers it only under `DAILY_TEST=1`, and the game is reachable only through
its preview + its E2E. **Slip a small boat across the night harbor past 18 hidden patrol SEARCHLIGHTS on a 9 × 12 board; buoys mark the lights you've
worked out.** Digging a light = SPOTTED (+30 s, play goes on); the 3rd spot ends the run (CAUGHT). Score = server time + 30 s a spot + 15 s a pause
(lower = better); a caught run ranks below every finished run.

| file | what |
| --- | --- |
| `js/games/coastclear/meta.js` | THE THIN META (pure, no imports): 9 × 12 · 18 lights · +30 s a spot · +15 s a pause · 3 spots ends it, SOLO, BANNER_NAME, `chatLocked` → false, `LOOKS: ['day', 'night']` (CC2), `CC_EPOCH` (the share line's day 1 = THE PASSWORD's `PW_EPOCH` — both move at THE SWITCH-OVER) |
| `js/games/coastclear/logic.js` | THE RULES, pure — the server imports it: neighbours + counts, `flood` (BFS from the tap), `applyMove` (dig / chord), `serverAct` (the server's one action on a record: dig · chord · pause · resume), `runView` (the phone's view: opened cells + spotted lights only — CC2: + `reveal` once the run is over), `scoreOf` + `bucketOf` (300 buckets), `replay` (the server's check), the phone's `foldAnswer` (answers in any order) + `clockMs` + `chordTargets`; CC2: `headline`, `finalMs`, `endLine`, `endMap` (the finished harbor), `msToTurn` + `fmtCountdown`, `dayNumber`, `shareLine`, `shareInputs` (no board) |
| `js/games/coastclear/daily.js` | THE DAILY PLUG-IN: `daily = { on: false, create, resumeKey, result, replay, problems }` — a day set carries NO board (`{ v: 1, day }`) |
| `js/games/coastclear/index.js` | THE CARTRIDGE (every REQUIRED piece; a DAILIES row — a room never starts it); CC2: `musicFor` — the station follows the look (DAY `mood:day`, NIGHT `mood:evening`) |
| `js/games/coastclear/judge.js` | THE JUDGE on the phone: start / dig / chord / pause / resume / finish through `/api/daily` (js/profile/api.js — no socket) |
| `js/games/coastclear/view.js` + `css/coastclear.css` | THE SCREEN (below); every colour a `--cc-*` token (BOTH LOOKS — `body[data-look="day"]` retokens); CC2: GETTING SPOTTED (the beams), THE END SCREENS; `window.__coastclear` = the test hook |
| `js/games/coastclear/fit.js` · `scene.js` · `board.js` · `glyphs.js` · `art.js` (GENERATED) · `sfx-set.js` (GENERATED) · `assets/coastclear/` | THE RADAR (Dec 20 — below): THE FIT (the painting gives, never the squares) · the painted console's slices + lit lamps · THE BOARD CANVAS · the glyph sheets · the paintings' trace + bytes · the sound set |
| `scripts/coastclear-pack/pack.py` (+ `trace.json`) · `scripts/build-cc-sounds.py` | the trace + the pack (the Real-ESRGAN upscale → WebP) · the sound build (Ben's ElevenLabs picks, one mix) |
| `tests/cc-radar.test.mjs` · `tests/integration/cc-squares.mjs` + `tests/fixtures/cc-squares-before.json` · `tests/integration/cc-look.mjs` | THE SQUARE TEST (pure + live) · the look check (the stills side by side, every size, the 60 fps / Layout 0 / decodes 0 trace through a whole game) |
| `js/games/coastclear/sfx.js` + `audio/sfx/coastclear/` + `scripts/build-cc-sfx.py` | THE SOUNDS (CC2): 8 files, mono 96 kbps (78 KB), on the console's SFX bus + THE FIRST-TAP CATCH; the import from the dailies chat's Grok set (12–19) |
| `js/games/coastclear/share.js` | THE SHARE CARD (CC2): a 1080 × 1350 canvas with NO BOARD + the one line, through the share sheet; the fallbacks |
| `js/fx/cc-cards.js` + `cc-specs.js` · `assets/vault/cc/` · `scripts/build-cc-cards.mjs` · `art/cc-cards/src/` | GHOST RUN's motion + its data · the art (1280 × 720 webp) · the build · Grok's master (a copy) |
| `scripts/sim-coastclear.mjs` | THE GHOST RUN SIMULATION (CC2): a human-paced solver bot over thousands of real boards → the time |
| `api/_lib/cc.js` | THE SERVER's cartridge (`core/daily.js#registerDaily`, `judged: true`, `moves`, `load` = the day's board, `act`, `verify` from the record); CC2: `flags` (clear / ghost from the record → the award engine — the rule `GHOST_S` 50 + `runFlags` lives in the pure logic.js, re-exported here) |
| `api/_lib/cc-board.js` | THE DAY's BOARD: the seed from THE PEPPER (the `dailySeed('coastclear', day)` form; `…:<day>:<attempt>` for a retry), built once + stored at `dly/coastclear/{day}/b`, kept warm in memory |
| `js/games/coastclear/maker.js` (`api/_lib/cc-solve.js` re-exports it, Dec 26) | THE NO-GUESS MAKER + THE SOLVER (pure — the preview imports it through the dev server's `/__dev/api-lib/` door for its fixed test board) |
| `tests/coastclear.test.mjs` · `tests/cc-board.test.mjs` · `tests/coastclear-cc2.test.mjs` | the rules (11) · the maker + solver over 1,200 days (4) · CC2: the end lines, the reveal, the finished harbor, the share (no board), the countdown, THE REWARDS' flags + the daily step + the wiring (8) |
| `tests/integration/coastclear.test.mjs` | `/api/daily` for COAST CLEAR on the emulators (9 — CC2: the reveal, the rewards at the threshold) |
| `tests/integration/coastclear-preview.html` · `coastclear-daily.html` · `e2e-coastclear.mjs` | the look preview (a local fake server, a fixed test board) · the E2E's page (the real judge on the emulators) · the E2E (36) |

## The game (what the phone does)
The view holds ONE thing: **the run view** — `{ w, h, lights, open: [[cell, n]…], lit: [cell…], spots, done, out, startedAt, finishedAt, paused,
pausedAt, pausedMs, pauses }` — and every bit of it comes from the server: `judge.start()` hands back the opening + the run so far, every dig / chord
answers with the cells it opened (a 0's whole calm area in ONE answer) or the light it was spotted by, and `logic.js#foldAnswer` folds it in
(everything only grows, so answers landing out of order are fine). The **buoys** are the phone's alone (no server call, ever): kept in
`localStorage` per day + player so a refresh keeps them; on a CLEAR every cell still shut must be a light, so the phone buoys them all (deduced,
never told).

**THE INSTANT FEEL:** `pointerdown` on a cell presses it (`.is-press` — `scale(0.88)`, in the same event: 0.6 ms on a 150 ms line in the E2E);
`pointerup` (before the 380 ms long-press, without a 12 pt slide) fires the move AT ONCE — a dig is `pending` (`.is-wait`, a soft shimmer on opacity)
and never waits for an earlier answer (pipelined: six taps in flight at once on the 150 ms line). The number POPS in when its answer lands (the dark
still face fades in on `::before`, the digit springs up — both transform / opacity); a flood RIPPLES out ring by ring from the tapped cell (30 ms a
ring — the Chebyshev distance). A tap on a buoyed cell does nothing; a long-press in DIG mode = a buoy; in BUOY mode a tap = a buoy. A tap on an open
number whose buoys (+ its spotted lights) equal it = a CHORD (one call; otherwise a small nudge). A lost answer retries (250 ms → 1.5 s, a repeat is
free on the server); a quiet **RECONNECTING** line only once an answer is ~2 s late; an out-of-step refusal (a finished run, a chord the server
counts differently) re-syncs from `start`. The clock is SERVER time (the offset from the answer with the lowest round trip), the pauses stopped,
+ 30 s a spot + 15 s a pause — a spot flashes `+30` beside it.

**The screen (CC1, NIGHT):** the sign COAST CLEAR (a static text glow, clear of ☰ + the music) · the status row — the TIME in plain neon type, THREE
DRAWN SEARCHLIGHTS (a lamp + its beam; lit gold = spotted; unlit a little brighter since DFIX1 so the count reads at a glance), a DRAWN BUOY + the buoys left — no pills, no boxes · the 9 × 12 water (~38 pt cells at 390,
up to 46; 2 pt gaps): dark glass tiles over ONE shimmer layer sliding on transform, opened water darker + still, the numbers in bright neon (1 cyan · 2
green · 3 pink · 4 yellow · 5 orange · 6 violet · 7 red · 8 white — the digit itself carries the meaning), buoys = drawn orange floats with a lamp, a
spotted cell = a gold searchlight that stays lit (a one-time burst ring) · the DIG / BUOY switch in the thumb zone (two big halves, 12 pt corners — not
a capsule; the active half glows cyan / orange). Status + board sit together, centred between the sign and the switch. `judge.finish()` once (a retry
gets the stored score back); only a failed finish shows a quiet NOT RECORDED · NO SIGNAL.

**GETTING SPOTTED (CC2 — `view.js#spotted`, `SWEEP` = the beats):** the server names the light → a white searchlight BEAM sweeps in from off-screen (from
the far side, so it crosses the harbor) and LANDS on the cell in 0.7 s — WAAPI on its own layer (`.cc-fx`, never a tap taken), transform + opacity
only; three soft layers (a wide faint halo, the cone, a bright core) whose far end fades out past the cell. While it travels the cell shimmers like a
pending dig and the screen does NOT count it yet (`shownSpots` — the lamp + the clock wait); it lands: the gold burst stays, a pool of light, "+30 s"
floats up from the cell and fades, one of the three status lamps lights, the clock jumps 30 s; the spotted sound plays with the sweep. **Play never
stops** — taps during the sweep dig as usual. **CAUGHT** (the 3rd light): THREE beams converge on that cell (left, right, from below — staggered 90 ms),
one red pulse over the screen (`.cc-red`, opacity), the firmer caught sound, then the end (1.5 s). Reduced motion: no beams, the light at once. A
tear-down mid-sweep resumes with the light simply lit. **60 fps measured** (the E2E, the preview page, rAF timing): the sweep 59.8 · the catch 59.3 ·
the lighthouse 60 fps (p95 16.7 ms); at 4× CPU 56 / 56.6 / 54.2.

**THE END SCREENS (CC2 — `view.js#end`, on PW2's pattern):** the board + the switch leave (0.32 s) and one clean screen comes in under the sign. **WIN** =
**COAST CLEAR** big green neon with **the lighthouse beam** sweeping slowly behind it (a long soft cone pivoting behind the headline, 3.2 s once, then a
calm glow breathing — `.cc-lh`) — the small top sign steps aside (the name never shows twice) · ONE big time (`finalMs` — the score's seconds: the
clock, the pauses stopped, + 30 s a spot + 15 s a pause) · a small line (`endLine`: "0 SPOTTED" · "1 SPOTTED · +30 s" · "+ 1 PAUSE · +15 s") + the win
sound. **CAUGHT** = big red neon, NO big time — one small line ("3 SPOTTED · 1:58"), the sign stays, the harbor dimmed. **Both:** THE FINISHED HARBOR
shrunk (`endMap` — 9 × 12 at 15–24 pt: the numbers in their colours, gold where a light found you, buoys, every other light as a pale lamp — the
server REVEALS the lights once the run is over; on a clear the phone buoys every shut cell) animated in row by row after the headline · SHARE (the one
main tube, a modest radius) · "NEXT HARBOR: SATURDAY" (the day it is really back, `js/daily/back-day.js` — it takes turns with GLOW WORDS; until Dec 25 a clock to the next 4 am; a run that crossed
the turn reads "TODAY'S HARBOR IS OPEN", only on a day it plays). The leftover space at the FOOT (never top-heavy). A resume /
a re-mount onto a finished run lands on the end screen STILL (`is-still` — no motion replayed).

**THE TWO LOOKS (CC2):** every colour a `--cc-*` token; `body[data-look="day"]` RETOKENS it — THE SUNNY HARBOR, THE PASSWORD's "C1 clear morning sky"
(the pale-blue gradient, the sun glow top-left, a couple of soft clouds at the top): hidden water = frosted sea-blue glass (light blue, a soft white
rim, a gentle shine), opened water = bright translucent white, the numbers bold + saturated (each its own strong colour, an edge for outdoors), buoys
red-and-white striped (a second band — `.cc-bu-band2`), the spot a warm gold, the beams pale gold, the blue accent #2f86ff on the active half of the
switch + the sign's dot ("coast clear." lowercase, the phone's rounded sans). **The game draws no switch** — the console sets `body[data-look]` and the
screen re-themes LIVE: the gradient tokens are REGISTERED (`@property` — a registered colour transitions where a gradient can't) so the cells crossfade
~0.3 s, the two backgrounds are painted layers (`::before` night, `::after` day) crossfading on opacity; nothing resets (the E2E flips mid-dig,
mid-flood, mid-sweep + on the end screen: the dig lands, the flood opens, the beam lands, the clock carries on). **The music follows the look**
(`index.js#musicFor` like THE PASSWORD — the console's crossfade).

**THE SOUNDS (CC2 — `sfx.js`; DFIX1: the engine moved to `js/daily/sfx.js`, shared with THE PASSWORD — this file is the table):** dig (a single cell, when its answer lands) · open-area (a calm area) · buoy place / remove · the DIG / BUOY switch · spotted
(with the sweep) · caught (with the converging beams) · the win (with the lighthouse). The MAIN file each of the Grok set's 12–19 (no -b); trims at import
(`scripts/build-cc-sfx.py`): 16 mode-toggle +4 dB; 18 caught −5 dB + a 120 Hz low cut (measured −26.3 LUFS vs the win's −20 — never louder than winning).
Mono 96 kbps, 78 KB; credits.txt beside them + ☰ → CREDITS. On the console's SFX bus (the slider + THE ONE MUTE); silent when locked / muted / missing.
**THE FIRST-TAP CATCH (iPhone):** iOS sends a tap's pointerup BEFORE the touchend that unlocks the audio, and `resume()` is async after that — a sound asked
for before the audio runs is held ≤ 400 ms and played the moment the context runs (one held at a time; with no tap at all it expires — never a sound
without a gesture); every buffer is decoded at the unlock. The preview + the E2E's page install the console's unlock (`installAudio`) like the real game;
the E2E proves every sound STARTS on the context + the catch.

**THE SHARE CARD — SKINS 2B (Nov 14; docs/progression.md "THE ONE RULE" — it replaces the order below):** the card + SHARE TODAY's section = COAST CLEAR as the kit's small neon NAME that CARRIES THE RESULT (GREEN on a clear, RED when caught — no CAUGHT word, no name-swap) · ONE big TIME (a caught run's too — read off the end of its line: `share.js#partsOf`, PURE; the server's inputs are unchanged) · ONE grey stat line ("1 SPOTTED · +30 s" · "3 SPOTTED") · the three lamps (as tall as SHARE TODAY's strip). The text = the kit's `paintName / paintBig / paintStat`.

**THE SHARE CARD — SKINS 2A (Nov 14; docs/progression.md "THE SHARE CARDS — NO PILLS, ONE RHYTHM"):** **THE BEAM WEDGE IS REMOVED** (the card +
SHARE TODAY's section — `paintBeam` + the `beam` token are gone; the three lamps stay, centred). The card's order: the name (a CLEAR: the green
COAST CLEAR, once; CAUGHT: the sign) · ONE big result (the time; CAUGHT) · the stat line (under the result, in the ink colour) · the three
lamps · THE FOOT (a small dim "Nº n", ONE straight neon line, NEONSPEAKEASY.COM — the kit's `shareFoot`). Still ONLY `shareInputs`. The older
description below is the card before it.

**THE SHARE CARD (CC2 — `share.js`):** SHARE renders a 1080 × 1350 canvas in the look on screen with **NO BOARD** (everyone gets the same harbor — a picture
would give the searchlights away): the sign, the headline (a soft lighthouse cone behind COAST CLEAR), the big time or the caught line, THREE drawn
searchlights lit per spot, COAST CLEAR #n, neonspeakeasy.com — drawn ONLY from `logic.js#shareInputs` (`SHARE_KEYS`: head · caught · time · line · spots ·
dayNo · site); a test proves the same result on a DIFFERENT harbor gives identical inputs. Through the share sheet with ONE plain line: `COAST CLEAR #<n> ·
2:41 · 0 spotted · neonspeakeasy.com` (caught: `… · caught · 3 spotted · 1:58 · …`; #n from THE PASSWORD's epoch). No file sharing → the line shared (or
copied) + the image saved.

**THE REWARDS (CC2 — server-awarded):** `api/_lib/cc.js#flags` reads the SERVER's record (`replay` — never the phone's claim) → `{ clear: 1, ghost?: 1 }`
→ `core/progress.js#dailyStep` keys them `pa.gf['coastclear-clear']` / `['coastclear-ghost']` → the award engine grants **LIGHTHOUSE** (`emb-lighthouse`,
uncommon — any clear) / **GHOST RUN** (`card-ghost-run`, rare — a clear with ZERO spots at or under `GHOST_S` = 50 s on the score's clock) once, inside the
one transaction; "X% of players have this" through `bumpOwners`. Nothing in production while the daily is off (no cartridge → 404 `no_daily`). **THE
SIMULATION** (`node scripts/sim-coastclear.mjs [runs] [seed]`): a HUMAN-PACED solver bot — the solver's own deductions round by round (its trace now says
which rule found each round), a person's think time per rule (a lone number ≈ 1.4 s, a pair ≈ 4.2 s, the light count ≈ 7.5 s, log-normal), ≈ 0.6 s a tap,
chords, ~60 % of found lights buoyed, hesitation (12 % of rounds +2–8 s, 3 % a long stare), a per-run pace ± 25 % — never a perfect instant player. **8,000
real no-guess boards: median 1:20, p10 0:52 → GHOST_S = 50 s = 8.6 % of clean runs** (55 s would be 12.7 %). The art: docs/vault.md "COAST CLEAR's REWARDS".

**Resume / suspend:** an unmount (the room starting a game, an app switch) drops nothing the server doesn't have (only the in-flight answers — the
re-mount's `start` brings them back); the re-mount resumes from the server's record. A run PAUSED by THE DAILY MODULE resumes itself when the screen
comes back (`judge.resume()` on mount); any move resumes it too.

## THE RADAR (the owner, Dec 20 2026 — docs/games/plan.md "COAST CLEAR — THE RADAR"; the pass: docs/games/passes/coastclear-radar.md)
LOOK + SOUND ONLY: the rules, the scoring, the server's judging and the share card's data are unchanged (RE-PUBLISH: NO). It REPLACES the CC2
screen described above (the sign + status row + the glass harbor + the DIG / BUOY switch + the lighthouse) — the moves, the network, the
pauses, the resume, THE ONE-TIME HINT + the end's content are the same code.
- **THE CONSOLE:** Grok's painted smuggler's-speedboat RADAR console (80s → cyberpunk — THE ERA rule) fills the screen (`scene.js`; night /
  day = the console's look, a crossfade once decoded — NEVER REVEAL UNBAKED). The game draws only the live pieces into the painted shapes:
  the board on the screen face, the time in RED LED digits in the left window, the beacons left in AMBER in the right window, the three
  warning lamps (the -lit painting's domes, one sprite — the next one lights as a spot lands), DIG / BEACON as backlit glass flush in the two
  painted wells (each well's traced INNER OPENING — `pack.py#outline` + `fit_quad`: a rounded quadrilateral, the night panel's wells lean —
  an SVG path; the active one lit — DIG cyan · BEACON orange; the tap area = the whole well). **The CRT is the same by day and night** (the
  stills): only the painting changes with the look.
- **THE BOARD** (`board.js` — ONE canvas): green scan squares (translucent — ONE slow static shimmer layer shows through, `.cc-water`), dark
  cleared water, phosphor digits (JetBrains Mono, 1 cyan · 2 green · 3 pink · 4 yellow · 5 orange · 6 violet · 7 red · 8 white — the digit
  carries the meaning), BEACONS (an orange ring + a core pulsing gently on its own layer — `.cc-core`), the SPOTTED square = the patrol's red
  contact (a cross-hair — its shape, never the colour alone); a slow radar sweep turning across the screen + faint scanlines (`.cc-sweep`,
  `.cc-scanl`). The DOM squares stay as the tap targets + the state a test / a screen reader reads (`is-open` · `is-lit` · `is-buoy` ·
  `is-wait` · `is-press` · `data-n`, `aria-label`). **ZERO LAYOUT + ZERO DECODE IN PLAY:** the squares, the digits (`glyphs.js` — drawn once
  per fit, copied canvas → canvas), the LED + the counter (their own canvases) never change a text or show an image; the pings, the touch
  pulses + the cores are built once and moved by transform.
- **THE FIT** (`fit.js`, pure — THE SQUARE RULE, the owner's hard rule: no square smaller, no gap narrower than the code before at ANY size):
  a phone = the composition its width; the visible stack = the name plate's glass → the wells' foot (the rim above + the vents below cut
  first); on a shorter screen (Safari's bars) it gives, in order: the face's spare → the WELLS (a seam across each well's opening, hidden
  under its glass; the night panel's lower slice narrowed about its centre so the leaning outer walls meet without a step — `leanOf`) → only
  then the squares. A desktop / an iPad: at most `S_CAP` 1.1 (its squares 47 pt — today's 46), centred, the sides the painting blurred. ONE fit
  for both looks (the board never moves at a switch). The table (today → THE RADAR, pt): 375 × 667 36.33 → 37.00 · 375 × 548 27.00 → 28.25 ·
  390 × 844 38.00 → 38.58 · 390 × 664 37.00 → 37.31 · 393 × 852 38.33 → 38.88 · 402 × 874 39.33 → 39.83 · 430 × 932 42.44 → 42.75 · 430 × 746
  42.44 → 42.53 · 1440 × 900 46.00 → 47.22 — gaps 2 → 2 everywhere.
- **THE MOMENTS:** SPOTTED = the police drone's spotlight (a cool-white cone) sweeps in across the screen and lands on the square, the next
  warning lamp lights red, "+30 s" floats up (cc-spotted) · CAUGHT = the three spotlights converge, all lamps lit, a red pulse on the SCREEN
  only (never the whole phone) + cc-caught · WIN = a green COAST CLEAR wash sweeps across the board + the win sting by the look, then the end.
- **THE END SCREENS** (the dailies' end standard — the same result builder, `end-card.js#ccEndResult`): the result on the
  screen face as a phosphor read-out (COAST CLEAR green / CAUGHT red · the big time · the line · the finished harbor in radar squares · NEXT
  HARBOR IN) on the whole face, the glass exactly as in play. TAP A TICKET's sheet (`.cc-tok`) is unchanged.
- **THE TWO GLASS BUTTONS** (TWO END SCREENS, the owner, Dec 24 — replaces the tube buttons on a smoked box): SHARE + BACK TO / THE DAILIES are DIG's + BEACON's own glass
  in the two painted wells (`view.js#glassIn` + `placeGlass`, one builder for play + the end: the same outlines, rim light, press); SHARE left, unlit; BACK right, lit.
  `js/daily/end-keys.js#endKeys` gives both painted games the two buttons (a NEW file on purpose: `daily/end.js` is a boot module — THE STALE-MODULE RULE);
  `end.js#endActions` stays for BREACH. **THE TAP GUARD** (`tapGuard`): the buttons appear where the player was tapping, so nothing presses until they have fully faded
  in AND every finger has lifted once; the late click of an early press is dropped too; the controller's B waits the same way.
- **BUOY → BEACON** on screen (the switch, a screen reader's "a beacon", the daily's blurb); the ids, `cc:buoys:` saved data and the server
  stay `buoy`.
- **THE SOUNDS** (`sfx.js` + `sfx-set.js`, `scripts/build-cc-sounds.py`): ONLY the files Ben's PICKS.md names (ElevenLabs) — dig (four takes
  in turn — since RADAR POLISH: THE GLASS TICK, synthesized, below), the area opening, a beacon placed / removed, the DIG / BEACON switch, spotted, caught, the win (night / day); each trimmed to its
  attack (zero latency on a dig) and levelled into ONE mix through a look-ahead limiter (every runtime gain 1; caught never louder than the
  win); decoded at the first tap (the daily engine's unlock). No ambience; fully playable muted. The CC2 Grok set + `build-cc-sfx.py` gone.
- **THE ART** (`scripts/coastclear-pack/pack.py`): Grok's 720 × 1561 paintings upscaled by Real-ESRGAN 4× — **4x-UltraSharp** (picked over
  4x-Remacri: crisper lettering + bezels, no crosshatch on the brushed metal), upscayl's ncnn model files run on the CPU through ncnn's
  Python package (the Beelink's Radeon 780M refuses the Vulkan builds' memory) — LANCZOS to 1290 × 2796 (+ the 860 × 1864 low tier + a
  pre-blurred copy), WebP, 398 KB the set (a night run 154 KB); each well's corners one radius a look (the smallest measured), a near-
  vertical side set vertical (the day's wells are rectangles; the night's outer walls keep their lean); the
  trace measured on the native pixels (`trace.json`), checked by overlay shots. Never a plain stretch (`tests/cc-radar.test.mjs` holds the
  upscale's name + THE BUDGET).
- **THE PREVIEW:** `coastclear-preview.html?still-state=1` = the approved stills' board (1:35, five beacons) · `&frame=390x664` = a Safari-height
  check on any screen. Checks: `cc-look.mjs` (stills · sizes · ends · perf), `cc-squares.mjs --check`, `e2e-coastclear.mjs`, `kit/cc-touch.mjs`.

### RADAR POLISH (the owner, Dec 20 late — docs/games/plan.md "COAST CLEAR — RADAR POLISH"; the pass: docs/games/passes/coastclear-radar-polish.md)
LOOK + SOUND ONLY (RE-PUBLISH: NO). It changes four things on THE RADAR above:
- **THE LED DIGITS** (`glyphs.js#segSheet` / `drawSeg` / `segRow`): real 7-segment digits DRAWN (never a font) — seven bevelled (pointed-end)
  segments a digit, slanted 6°, the colon two dots; every digit POSITION is always there, its unlit segments a faint ghost of the same ink
  (`LED_GHOST` — 8.5 % by night, 7.5 % by day: the "88:88" every real LED shows); the time red (`LED_INK.time`) in four positions + the
  colon (" 1:35" — the leading one a ghost under 10 min, 99:59 the most), the beacons left amber in two (" 7"); the digit 0.48 of its window's
  height, the row centred on its PAINTED glass (`LED_CX` — measured per look: the night time's trace stops at its bevel's shadow, x 397, the glass runs to 429). The glow is drawn at a THIRD of the resolution (shadowBlur on a small canvas, stretched under
  the frames), the segments at the full device resolution — no CSS filter. A tick still copies frames canvas → canvas (Layout 0).
- **THE GLASS TICK** (`sfx.js#glassTick` — Ben's listen-page recipe exactly; `TICK` holds it): the dig is built in code on the context (no file,
  nothing to fetch or decode): a triangle at f gliding to 0.9 f over 20 ms (1 ms to 0.32, a 28 ms exponential decay) + a 12 ms white-noise
  burst through a 5200 Hz Q 2.5 bandpass (1 ms to 0.22, 12 ms decay); the four takes f = 2400 · 2650 · 2900 · 3150 Hz in turn; A QUICK CHAIN
  (`tickStep` — digs < 600 ms apart) climbs 3 % a dig, at most +15 %, back to 1 after a pause. The mix: the recipe × 0.9 = −32.4 dB through
  the phone (build-cc-sounds.py's measure) — just under the beacon + the switch: a tick, not a beep; through the SFX bus → the console's limiter.
  The dailies' sound engine plays a SYNTH entry (`js/daily/sfx.js` — `{ synth(ctx, out, { gain, rate }) }`: the same gate, gap, first-tap catch
  + log). It still sounds when the server's answer lands (a dig can't know a spot before). cc-dig-1..4 gone (the set 135 KB).
- **THE END STACK** (`fit.js#endFitOf` — pure; the CSS reads the same numbers × `--u`): the headline (a clear's time ON ITS ROW, the headline's
  face + size — the big time used to take a row of its own) · the line · the finished harbor · NEXT HARBOR: its day (· NOT RECORDED) centred on the whole
  face (Dec 24: nothing rises over it any more); the harbor's squares as big as the room gives, at most the in-game square (the in-game side margins), the in-game gap,
  square. The table (the old end board → now, pt): 375 × 548 10.00 → 18.11 · 375 × 667 17.03 → 28.02 · 390 × 664 16.44 → 27.16 · 390 × 844
  21.12 → 31.83 (1.51 ×) · 430 × 746 22.38 → 32.34 · 430 × 932 25.71 → 35.84 · 1440 × 900 26.00 → 39.61. Since Dec 24 (the whole face), never smaller: 375 × 667 30.8 · 390 × 664 30.9 · 390 × 844 32.33 · 430 × 746 35.42 · 402 × 812 33.2. THE COUNTDOWN is DRAWN too (a glyph
  strip in the radar's mono → its canvas; `tickTurn` writes into a textContent sink; the words in the timer's aria-label) — Layout 0 on the
  end screen under the breathing lamps. TAP A TICKET's sheet unchanged (`.cc-end-head` = display: contents there).
- **THE LAMPS BREATHE** (`scene.js#breathe`): while a lamp is lit its look's lamp GROUP breathes — opacity 100 % → 25 % (15 % by day — the cream console washed a 25 % low out) → 100 %, a sine
  (easeInOutSine each half), 2.5 s, forever, through the end screen (CAUGHT: all three); the unlit domes sit at 0.4 %, so only the lit ones
  show it. ONE CLOCK: each look's breath a Web Animation pinned to the same `startTime` (the first lamp's lighting — it starts bright), so a
  lamp lit later joins the phase and a look switch never jumps; cancelled when none is lit. Reduced motion = steady lit.
- **THE PREVIEW's DAY / NIGHT TAG** sits beside ☰ (between its 44 pt tap area + the name plate) — at the foot it sat on BACK TO THE DAILIES at
  a Safari height and on the wells' tap areas in play; `cc-look.mjs --only ends` checks it is on nothing at every size.
- Checks: `cc-look.mjs --only ends` (every size the owner named, caught + clear, both looks: the stack in order on the face above the buttons,
  nothing overlapping or scrolling, square cells, ≥ 1.5 × at 390 × 844, the tag on nothing) · `--only perf` (+ the steady windows: mid-game with
  two lamps breathing, the caught end screen with three — night + day) · `cc-moments.mjs` (+ CHAIN: eight quick digs, the tick climbing; the
  spotted + caught clips long enough to show a breath; the synth rendered for the clips by the game's own glassTick on an OfflineAudioContext).

## THE NAME ONCE (THE DROP B add-on, Ben Nov 13 10:19 pm)
A CLEAR's result word IS the daily's name ("COAST CLEAR") — `share.js#doubledName`: it shows ONCE, as the coloured result word in the title's slot
(the white sign is not drawn over it), on the card AND in SHARE TODAY's section; CAUGHT (the red word) keeps the sign. SHARE TODAY's clear section
is a centred stack (the green name · the stat line · the big time · the three lamps) inside the card's column (`COL_PAD` 150 each side), the beam
short, flat and clipped to the column.

## The board maker (`api/_lib/cc-board.js` + `js/games/coastclear/maker.js`)
**DM1 ADD-ON:** the board comes from THE DAILY SECRET (`api/_lib/daily-secret.js` — `cc.js#ccBoard`), never the pepper; THE RESEED gives every day from the next 4 am a fresh harbor. THE ROOM WINS (DM1): a `pause` only while the player's room really started a game (`judge.pause(room)`; docs/progression.md).
ONE ATTEMPT: a start cell in the middle band (x 2…6, y 4…7) with its 3 × 3 kept clear (so it is a 0), the 18 lights scattered over the rest by a
seeded shuffle, the opening = the start's flood — kept only at **10–20 cells**. Then **THE SOLVER** plays it from that opening with pure logic:
(1) single cells — a number whose lights are all known → the rest safe; a number needing every unknown neighbour → all lights; (2) PAIRS — two
constraints sharing cells: the bounds on the shared part decide each side's own cells (this covers the subset rule, 1-2-1, 1-1…); (3) THE LIGHT COUNT
— the lights left vs the cells left, and the count paired with each number (the rest of the board as one more constraint). A round that finds nothing
= a guess would be needed → the board is thrown away and the next attempt's seed tried (`daily:coastclear:<day>:<a>`; attempt 0 is exactly
`dailySeed('coastclear', day)`). The solver opens only a cell it has PROVEN safe and throws if it ever calls a cell wrong (a self-check).
**The numbers (1,200 days in `tests/cc-board.test.mjs`):** 15.5 attempts a board on average (max 131 — almost all of them a rejected opening size; ~1
in 2 good openings needs a guess), **under 1 ms a board** (0.87 ms). Built once a day (the first `start` / move of the day — a transaction keeps one
copy) and stored as `{ v, w, h, l: 'cell,…', s: start, a: attempts }` (~95 bytes); a warm function keeps the last 3 days in memory.

## The server flow (`POST /api/daily` — api/daily.js + api/_lib/cc.js)
- **A SLOW START NEVER COSTS CLOCK TIME (the owner, Dec 21):** the start stamp `s/{pid}` is written LAST, after the day's close, the picker and the
  day's data (`answerStart: true` → `api/daily.js`'s `start`) — by the SERVER's clock, before the phone has seen anything of the run. A stamp already
  there never moves (a refresh, RESUME, a lost answer asked again: the first start stands — or a phone could restart its own clock). The answer
  carries `now` (its own instant) + `took` (the server's work in ms): the LED opens at 0:00 (`view.js#sample`).
- **THE BOARD STAYS ON THE SERVER.** `start { game: 'coastclear' }` → `{ day, startedAt, done?, run, now }` — the run from the stored record (the
  opening even before the first move) and **NO seed**. A refresh = the same try, the same run.
- **THE REVEAL (CC2):** the answer that ENDS a run (and any start after it) carries `reveal` — every light's cell — for the end screen's harbor; no
  answer before the end ever does (the E2E's NO LEAK + /api tests check it). One try a day, so the board goes only to a player whose run is over
  (like THE PASSWORD's word once its door closes).
- **The moves** (CC1 added a generic path for a judged cartridge's `moves` — `dig` · `chord` · `pause` · `resume`, no new function): the day's board +
  the start read in parallel, then ONE transaction on the record (`dly/coastclear/{day}/p/{pid} = { st, mv: ['d45', 'c30:21,22' …], p?: { n, ms, at? },
  e?, o? }` — the moves, never a cell's content). A repeat (a dig on an open cell — its own number back; a spotted light; a chord with nothing left) =
  `already: true` and **nothing written** (one exception: a REFUSED move by a player with no record yet writes `{ st }` — the transaction's first-null write;
  harmless, FABLE REVIEW #1, 12). A transaction's first call may see null (nothing cached in the function): it never aborts on that — it writes
  the move's record so the server checks it against the stored one and retries with the real value. Every answer carries the server's `now`.
  - `dig { cell }` → `{ cells: [[cell, n]…], lit: [cell…], spots, done, out?, finishedAt?, resumed? }` · a bad cell 422 `bad_cell` · after the end 409 `finished`
  - `chord { cell, buoys }` → the same shape: the phone's buoys (only those around the number count) + the spotted lights must equal it (else 422
    `chord_count`, no cost); every other unopened neighbour is dug — the light a WRONG buoy left unmarked = SPOTTED
  - `pause` / `resume` → `{ paused, pauses, pausedMs }` — the clock stopped from `at` to the resume, +15 s a pause; a second pause = free; a move resumes.
    **THE PAUSE CAPS (DFIX1, the owner):** at most 3 accepted pauses a run AND at most 20 minutes stopped in all (`logic.js#MAX_PAUSES` / `PAUSE_CAP_MS`);
    past either a pause → 409 `pause_limit` with the clock running (nothing written); an open pause stops counting at the 20-minute total — the next call
    closes it AT THE CAP (a pause call writes that close + is refused; a dig / resume closes it as usual), the time past the cap ran on the clock; the
    phone's clock (`clockMs`) caps the same; the replay refuses a record past either cap. (THE DAILY MODULE will also check the room really started a game.)
  - **THE RUN'S DAY (DFIX1 — MUST FIX 1):** every move / finish carries the `day` its start returned (`js/daily/run-day.js` in the judge); the server takes
    today's or yesterday's with a start there (409 `not_started` otherwise; made up / two back / tomorrow → 400 `bad_day`) and loads THAT day's board, so a
    run (or a pause) that straddles 4 am Eastern finishes on its own harbor + its own streak day. A refresh across the turn resumes it (`start { day }`);
    once scored, the next start opens today's. A move COAST CLEAR doesn't own (`guess`) → 400 `bad_action` (was a 500).
- `finish` → scores from THE SERVER's record (`logic.js#replay` — the phone's `result` is ignored; unfinished → 409 `not_done`), then the existing
  streak / standing code (`better: 'low'`, 300 buckets: 0…239 = 5-second steps to 20 min · 240 = longer · 241…299 = caught, by the safe cells left).
  CC2: `flags` from the same record → LIGHTHOUSE · GHOST RUN (above).
- Registered by `api/_lib/dailies.js#loadDailies` **only under `DAILY_TEST=1`**: production answers 404 `no_daily`. No rules change (`dly/` is the
  rules' default deny — server-only).

## THE TIE-BREAK (THE PLAYERS' PASS — the owner, Dec 15 2026: "whole seconds tie too often"; docs/games/plan.md; the pass: docs/games/passes/players-pass.md)
**The rule:** a tie on the score goes to the **EXACT run time** (the server's), then the **earlier finish of the day**, then the pid — THE ONE
ORDER (`js/core/tie-order.js`) on EVERYONE · TODAY, SHOW ALL, the ticket's place and YOUR TABLE (COAST CLEAR is now a TIE DAILY: `today`'s
row says `tie: 1`, so YOUR TABLE never shares a place either). THE PENTHOUSE keeps sharing its prize on a tie (the histogram's — a prize).
- **The time = the very total the score rounds:** `logic.js#tieMsOf(replay)` = the clock in ms (the record's own stamps, the pauses out —
  `replay().ms`) + 30 s a spot + 15 s a pause. The score is `round(that / 1000)` (capped), so a lower tie time is NEVER a worse score.
  A caught run's ties (the same safe cells left) go to the same time.
- **The hook:** `api/_lib/cc.js` `CC_DAILY.tie({ record, startedAt, data })` replays the record on the day's board (`tieData: true` — every
  caller hands the board in: the finish paths their own, `today` + THE REBUILD load it — `api/_lib/every.js#tieDataOf`); `at` = the record's
  finish stamp `e` (a finish call landing late over a weak line ranks the same). Stored in the day's kept row beside `s`:
  `dly/coastclear/{day}/t = { tk: 1, rows: [{ k, s, t, at, e? }] }` — THE PASSWORD's way.
- **THE REBUILD (no owner step):** a day's node from before this pass has no `tk` mark → its first read rebuilds it ONCE from the stored records
  (every counting score + each record's replayed time — `core/every.js#retieTop`, one transaction, idempotent) — today's list is right at the
  first `today` / `every` after the deploy.
- **The rows show no time** (`tieShow` is THE PASSWORD's alone): COAST CLEAR's result line IS a time already ("1:19").
- **Tests:** `tests/coastclear-tiebreak.test.mjs` (two clears on 1:19 → the faster exact time 1ST on EVERYONE + YOUR TABLE, from either seat;
  the score still first; a spot in the time as in the score; the rebuild) · `tests/integration/coastclear.test.mjs` "THE PLAYERS' PASS" (the same
  on the emulators: the node, the ticket, YOUR TABLE, `every`, the rebuild twice).

## THE HOLD + THE ANSWER GATE (THE SERVER-REVIEW PASS — the owner, Dec 15 2026; docs/games/plan.md; the pass: docs/games/passes/server-review-dailies.md)
Why: THE SERVER REVIEW's D3 (Dec 12): a same-day throwaway caught at its third spot was handed the whole board (`reveal`); the real account then
dug only safe water — a 0-second clear, counted, first on EVERYONE, GHOST RUN, 100 DAILY POINTS — and nothing looked at it.
- **THE HOLD:** a CLEAR whose own clock (the server's start → its finish, the pauses out — never the penalties: `logic.js#clearClockMs`) is
  **under 20 s** (`CC_HOLD.clearMs` · `ccTooFast`) is HELD — the move that ends it marks the record `hh` (`api/_lib/cc.js#act`); a finished record
  is never written again. `heldDay` / `heldRow` → /admin's HELD LIST ("A CLEAR IN 4.2 S (THE LINE: UNDER 20 S)" — `core/match-report.js#ccHoldWhy`).
  The XP + the streak day paid; the rest waits for RELEASE (in full) / REJECT — every held daily's rule. A caught run is never held.
  **The line, measured** (Dec 15): the 85 clears the nightly backup kept (35 days) — fastest **58.2 s**, p5 70 s, p10 72 s, the median 105 s;
  `scripts/sim-coastclear.mjs`'s 3,000 human-paced zero-spot clears — best **25 s**, p10 53 s. The review's start point was ~10 s; the data puts
  20 s under every honest clear seen with room, and catches more: a board typed in from a second account by hand takes a person ~30 s+, a
  script a second.
- **THE ANSWER GATE:** a NON-COUNTING profile (made today) never gets the board (`reveal`) while the day is open — on the move's answer (a batch
  too), a resume and `ended` (`api/daily.js#gateAnswer` → `logic.js#hideBoard`, which sets `hid`). A counting profile keeps it; yesterday's stays gated (it can still be finished
  today); a DON'T COUNT profile is gated too.
  Without the board the end screen's harbor draws the player's own buoys as buoys, an unknown cell shut (`endMap` — `hid`); a clear needs no
  board (every unopened cell IS a light).
  Tests: `tests/server-review-dailies.test.mjs` (pure) · `tests/integration/server-review-dailies.test.mjs` (the review's e02 as cases).

## THE ONE-TIME HINT (DFIX3, Nov 8 — the owner: the practice harbor glitched on his first play → CUT; `js/games/coastclear/index.js#HINT`)
A player's FIRST COAST CLEAR shows ONE calm line right under the board — **EACH NUMBER = SEARCHLIGHTS TOUCHING THAT SQUARE** (`.cc-hint`, one line at
390 — `clamp(10px, 2.7vw, 12px)`, both looks through the game's tokens). It stays until the first dig that reveals a NUMBER, then fades (opacity only;
reduced motion = at once) and the run host marks it seen on the server (`/api/daily lesson` → `pstats/{pid}/ls/coastclear` — the same flag the lesson
used): never again on any device; never on a resume, a held run or a run already started. The plumbing is PLUG-AND-PLAY like the lesson was: a daily's
row keeps `lesson: true`, its cartridge exports a `HINT` string, THE DAILY SCREEN's run host (`js/screens/daily.js#openRun`) hands it in as
`state.hint` + `state.onHint` and the view draws it (`view.js` — the hook's `state().hint`). THE PRACTICE HARBOR (lesson.js, its CSS, its preview view,
its E2E steps) is gone. Preview: `coastclear-preview.html?hint=1&look=day` (body `data-hint-seen` once it went). Proof: `e2e-daily.mjs` (the hint
once: shown under the board, gone on the first number, seen on the profile, none on the resume; a new player gets it).

## The preview (no Firebase — `tests/integration/coastclear-preview.html`)
The real view against a LOCAL FAKE SERVER (`logic.js#serverAct` on a local record) on a FIXED no-guess test board (the real maker on a fixed seed —
never the real day; the first seed with a big second calm area). CC2: `&look=day|night` + a tiny DAY / NIGHT toggle at the foot (`&toggle=0`), `&end=clear|caught`
(played to ONE move before the end, then that move made once ready → the REAL end: the lighthouse / the three beams; `&still=1` = the end already
reached), `&sweep=1` (a light dug mid-run → THE SWEEP; `&sweep=3` = the catch), `&share=1` (the share image over the screen), the console's audio
unlock (tap once: the sounds play). `&state=opening | mid | spotted1 | spotted2 | caught | clear` (played forward by the
SOLVER's own deductions — no cell made up; the buoys on the lights it found) · `&flood=1` (the biggest calm area dug once ready — film it: `shots.mjs
--cast 1100 --strip 8 --js "__coastclear.tap(__preview.play.bigZero().cell)"`) · `&lat=40` (the fake's answer time; 190 = a slow line) · `&drop=1` (answers
lost for 3 s → RECONNECTING) · `&mode=buoy` · `&paused=1` · `&t=95` · `&seed=` · `&corner=0`. Shots: `Downloads/NEON/coastclear/shots/` — CC2: `cc2-g1` (the sweep, the catch, the win filmed), `cc2-g3` (the day look), `cc2-share`, `cc2-card` (GHOST
RUN + LIGHTHOUSE), `cc2-final` (390 / 402 / 430 both looks: opening, mid, the sweep strip, win, caught; desktop), `cc2-e2e`; CC1: `cc1-g4a` (every
state at 390 / 402 / 430, desktop, the flood strip), `cc1-e2e` (the E2E's).

## The numbers (CC1, measured on the Beelink)
- **The flood at 60 fps:** a 16–20-cell ripple at 390 × 844: 60.7 fps (p95 16.7 ms, 0 long frames); with the CPU slowed 4×: 57.8 fps (1 frame > 25 ms).
- **The dig round trip** (the phone → serve.mjs → the emulators): p50 13 ms · p95 15 ms (45 answers). **On a 150 ms line** (CDP latency): p50 170 ms ·
  p95 178 ms — the tap's press still in the same event (0.6 ms), six taps in flight at once, all six answered in 182 ms. On the live site expect the
  phone ↔ Vercel leg plus ~3 database round trips per move (the start read in parallel with the board, then the transaction's null guess + the real
  one): roughly 100–250 ms — the press never waits for it.
- **A run's cost:** ~50 `/api/daily` calls (the E2E's clean run: 50 — 42 digs + chords, the start ×4 with the refreshes, a pause, a finish; the solver
  needs ~40 digs on average). The record ends at ~330 bytes; each move reads the record once (+ the start key, ~20 bytes) and writes it once; the board
  is read once per cold function a day.
- **At 100 players a day** (30 days): ~150,000 function calls a month (Vercel Hobby: 1,000,000 invocations — ~15 %; Active CPU at ~10–20 ms a call ≈ 25–50
  min of Hobby's 4 h); the database download ≈ 50 calls × ~0.6 KB + the finish's streak transaction ≈ 40–50 KB a run → ~150 MB a month (Firebase Spark:
  10 GB — ~1.5 %); storage ≈ 0.4 KB a player a day → ~1.2 MB a month (Spark: 1 GB; `dly/` is never pruned yet — THE DAILY MODULE's job). The
  connections are the functions' own (a warm instance holds one; Spark: 100). (The plan limits as of this writing — check the dashboards.)

## The dig path + its timings (DFIX3, Nov 8 — the owner's first live play: "the DIG LAGS")
**Measured before the pass (the live site, from the Beelink in Michigan, plain GETs only — no play on the live site):** the functions ran in **iad1**
(Washington DC — `X-Vercel-Id: cle1::iad1::…`; the edge is cle1 = Cleveland), the database in us-central1 (Iowa). A warm `/api/time` on a kept-alive
connection: 80–90 ms to the first byte; a `POST /api/daily` that only verified a token (a 401): 180–230 ms. A dig then waited on the database SIX times
in a row — the budget's `rl/` transaction (2 round trips), `uids/{uid}` (1), the start key (1), the record's transaction with its "first null" attempt
(2) — ≈ 6 × 25–30 ms from iad1, under the phone ↔ edge ↔ function legs: the ~300–400 ms Ben felt.
**After (api/daily.js — every correctness guarantee kept: one try, server-judged, a repeat / a reorder free, the replay score, the throwaway gate, THE
ROOM WINS):**
1. **The region** — `vercel.json` `"regions": ["cle1"]` (Cleveland: the closest Vercel region to both Ben and Iowa; Hobby allows ONE region — Vercel's
   changelog "Hobby customers can now select their preferred region"; Vercel has no us-central region). The edge → function hop disappears, each
   database round trip drops ~10 ms. **Check the first deploy's build log: if Vercel refuses the key on Hobby, remove it and set the region in
   Project → Settings → Functions instead.**
2. **Two waits, not six** — THE BUDGET is a per-instance window counter decided at once (the shared `rl/dc_{uid}` count written BEHIND it, never
   waited for; a refusal from it lifts the local count so a flood across instances still stops within a round trip); uid → pid memoised a minute;
   the record is HELD in the SDK's cache by a listener for the call (`recRef.on('value')` … `off()` in `finally`), so the transaction's first attempt
   runs on the real value — ONE round trip, not the "first null" two (`tests/integration/coastclear.test.mjs` proves `tx;desc="1"` on every move);
   the reads (the record · the start · the board memo) go out in parallel. A dig = [reads] → [one transaction attempt].
3. **COALESCED MOVES** — the FIRST tap's call fires at once; taps made while an answer is in flight QUEUE on the phone and go out TOGETHER in the next
   call (`moves { list: [{ a, cell, buoys? }…] }`, ≤ `MAX_BATCH` 12, one transaction, one answer each — a refused move is its own `{ refused }`
   slot; `judge.moves` in judge.js; the view's `enqueue` / `pump` / `fire`). Six fast taps on a 150 ms line = 2 calls (was 6) — also the
   BEFORE-PUBLIC invocation fix. A judge without `moves` (the preview's old fake) pipelines singles.
4. **Warm start** — `stats.js` + `founder.js` (the boards, friends, push modules) load lazily on the first `finish`; a dig's own modules ≈ 35 ms cold,
   firebase-admin itself ≈ 230 ms (unavoidable: the token check) — no keep-warm.
**Server-Timing on every answer** (`timing()` — `auth · pre · load · tx;desc=<attempts> · total · region`, no secrets) + a dev log on the phone:
`&debug=1` prints every tap → number time with the server's phases (`__coastclear.taps()`; the E2E reads them).
**Measured after (the emulators, the Beelink):** the dig round trip p50 14 ms · p95 20–34 ms; the server's phases p50 auth 1–3 · pre 0–1 · load 1–2 ·
tx 1–2 · total 3–7 ms — tx attempts 1. **From Michigan on a warm function the model is now** phone ↔ cle1 edge (~35–45 ms) + the token check +
2 × ~20 ms to Iowa ≈ 90–120 ms to the number (the goal: < ~150 ms) — Ben judges it on tomorrow's harbor.

## Tests + proof
- Pure: `node --test tests/coastclear.test.mjs tests/cc-board.test.mjs tests/cartridge.test.mjs`.
- `/api` on the emulators: `cd tests/integration && node --test coastclear.test.mjs` (DAILY_TEST=1 inside; run it ALONE — it and password.test.mjs wipe
  the same nodes) — start (the opening, no seed, the board stored once), digs (one cell, a whole flood, a repeat writes nothing), the chord right /
  wrong / short, three spots → caught + nothing after, a clean clear with a pause (the clock stopped, +15), one finish, every answer honest, production
  refuses it. DFIX1: THE 4 AM TURN (start 3:58, a pause at 3:59 → resume at 4:00:20, digs after 4:00 on the OLD board, the finish on the start's day + its
  streak day + LIGHTHOUSE; a refresh across the turn resumes the paused run), THE PAUSE CAPS (the 4th pause refused with the clock running; an open pause
  past 20 minutes closed at the cap; a dig 45 minutes into a pause counts 25 of them), the clean 400s (a stray guess, a bad day).
- The E2E (the emulators + `DAILY_TEST=1 DAILY_TEST_PAIR=off node scripts/serve.mjs <port> --emu` — restart the server after changing logic.js: it keeps the modules it
  loaded): `E2E_BASE=http://localhost:<port> node e2e-coastclear.mjs "<browser>" ./shots-coastclear` (≈ 35 s, 36 checks — CC2: the sweep, look flips
  mid-dig / mid-flood / mid-sweep / on the end, the win screen + the harbor + the share inputs / image, resume onto the end, CAUGHT, the sounds start
  + the first-tap catch, 60 fps on the preview).

## Real vs placeholder (CC2)
REAL: everything of CC1 + GETTING SPOTTED (the sweep, the catch), THE END SCREENS (the lighthouse, CAUGHT, the finished harbor, the countdown), BOTH LOOKS
+ the live switch, the sounds (+ the first-tap catch), the share card (no board), THE REWARDS (server-awarded; GHOST RUN's approved art + LIGHTHOUSE's
neon in THE LAB waiting for the owner's marks — only approved art ships). NOT CHECKED HERE: a real iPhone's audio (no WebKit on this machine — the
catch is proven in Chromium with the iOS order simulated); the share sheet itself (headless has none — the image + the line are proven). NOT BUILT
(THE DAILY MODULE): the way in, the banner, the pause call + the RESUME chip, the rankings, the streak hooks, the switch-over.

## Real vs placeholder (CC1)
REAL: the rules, the no-guess maker + solver, the server keeping the board + answering every move, the record + the replay + the score, the pause /
resume, the screen + the night look, the instant feel (press, pipelining, the ripple, retries), resume after a refresh / a tear-down, the preview, the
E2E. PLACEHOLDER: the end (time + spots only). NOT BUILT (CC2): the lighthouse win + the caught screen + the share, the DAY harbor + the live swap
(`LOOKS` is night-only now), the sounds, LIGHTHOUSE + GHOST RUN. NOT BUILT (THE DAILY MODULE): the way in, the banner, the pause call + the RESUME chip,
the rankings, the streak hooks, the switch-over.

## DFIX5 — THE DIG FEEL + THE SPOT ICONS (Nov 14 2026 — docs/games/passes/dfix5.md; the owner: "noticeable lag on every dig")
**Measured (before):** the live site from the Beelink (plain GETs only — no live profile, no live dig): the functions in **cle1**, a warm call
**60–75 ms** to the first byte (now and then ~170), a cold one **1.1 s**. The emulators (e2e-coastclear): the dig round trip **p50 14 · p95 34 ms**;
the server's own work **7 ms** (auth 1 · load 3 · tx 3 — one attempt). So the server barely works; its real cost on the live site is the DISTANCE:
two database round trips cle1 ↔ Iowa (~20 ms each) per dig. And the dig fires on the finger's LIFT (a long-press must stay a buoy), so the
press itself was part of the wait.
- **THE OWNER'S READOUT — REMOVED** (Ben, Dec 23: it lay on the first row; "COAST CLEAR — THREE FIXES" below). The server's `start` still says `owner: true` to
  the owner's phone (a cartridge with `diag`), and Server-Timing + `view.js#timed` / `taps()` still time every dig.
- **THE HELD RUN** (`api/daily.js#heldRun`): a warm instance KEEPS the runner's record + start listeners between moves (keyed by the token's pid
  + the run's day — never the phone's word), so a warm dig reads NOTHING before its transaction: **one database round trip, was two** (~20 ms off
  each warm dig on the live site). Every guarantee is the transaction's — a stale cache is checked by the database and retried; a repeat / a
  reorder free; the replay score, the throwaway gate, THE ROOM WINS, the coalesced moves unchanged. Idle 3 min → let go (`HOLD_IDLE_MS`), at
  most `HOLD_MAX` 300 held. THE DROP (a cartridge with a `stash`) keeps its per-call read (PFIX-3's chunk rule). **After (emulators): p50 13 · p95
  19 ms; the server 3 ms (load 0 · tx 1).** Proof: `coastclear.test.mjs` "DFIX5 — THE HELD RUN" (warm moves read from the cache, another
  instance's write kept, idle runs let go) + the owner flag test.
- **THE SONAR PING** (`view.js#ping`, `.cc-ping`): a pointer DOWN on a diggable cell in DIG mode sends two quick rings out of it AT ONCE (`PING_MS`
  190 — the second 45 ms behind; `--cc-ping`: the night's cyan + its glow, the day's strong blue + a white halo; the cell rises over its
  neighbours while it rings — `is-ping`, z-index only); transform + opacity only; reduced motion = ONE soft flash on the cell. A long-press that
  becomes a BUOY: the ping gives way to the buoy's drop, no dig. **THE NUMBER SURFACES** the moment its answer lands (`.is-surf` — a 120 ms rise
  into focus; never held for the rings); the flood still ripples (`.is-pop`, RIPPLE_MS unchanged). No new sound (the brief's optional tick
  skipped — the reveal sound on landing stays the only one). LONG_MS and the DIG / BUOY switch exactly as they were.
- **If it still lags after this:** the owner's next lever is digging on touch-DOWN (his call — a buoy then needs the BUOY switch or a second gesture).
- **THE SPOT ICONS** (Group 6): COAST CLEAR's result anywhere a list shows it (SCORES — everyone + FRIENDS — and TODAY's ticket) = the time + one
  small drawn SEARCHLIGHT per spot (`meta.js#resultMarks` 0–2 · `RESULT_MARK` · `LAMP_SVG` — the status row's own lamp, view.js draws the same
  path; `js/screens/daily.js#resultEl`); CAUGHT stays CAUGHT; one line, the result's colour, aria "2:18, 1 spot". The count is the SERVER's:
  `cc.js#extra` replays the record at the finish → `dly/coastclear/{day}/e/{pid}` (a run finished before this pass: computed once from its
  record — `api/_lib/every.js#extraOf`). The end screen already says it ("1 SPOTTED · +30 s" + the spot on the shrunk harbor); SHARE TODAY's
  section already draws a lit lamp per spot in its art strip — both unchanged.
- Previews: `coastclear-preview.html?ping=1` (a 300 ms line + a scripted press every 2.2 s; a real touch stops it).
- Tests: `tests/dfix5.test.mjs` (the line, the timings, transform + opacity only, the icons) · `coastclear.test.mjs` 16 · `e2e-coastclear` 41 (+ the
  ping in the same event, a long-press pinged then a buoy and no dig, a number never held for the ping, the readout + a player sees none).

## DAILY A — THE TOUCH-DOWN DIG + THE FITTED BOARD (Nov 18 2026 — docs/games/passes/daily-a.md; the owner's decisions: docs/games/plan.md "DAILY A / B")
- **CC_DIG_ON** (`js/games/coastclear/logic.js` — `'down'` | `'up'`, default **`'down'`**; pure `digOnOf` + `downAct`): **'down'** = DIG mode digs
  on the TOUCH-DOWN (the call goes before the lift); BUOY mode lays its buoy on the down; an open number chords on the down; **no
  press-and-hold buoy** — buoys come from the BUOY switch only. **'up'** = DFIX5's path exactly (the dig on the lift, a LONG_MS 380 ms
  press-and-hold = a buoy). The previews take `&dig=up|down` (`coastclear-preview.html`, `coastclear-daily.html` → `state.digOn`).
- **BOTH settings — THE INSTANT TILE** (`view.js#onDown` / `#touch`): the touched tile presses in (`.is-press`) + **one pulse in the TICKET's
  colour** (`.cc-touch` — `--cc-touch`: night `#5fe1ff` · day `#0f86b0`, ticket-art.js#TICKET_INK; transform + opacity, 260 ms; reduced
  motion = a still flash) and shows its **DIGGING STATE** (`.is-wait`'s shimmer) until the server's answer SURFACES its number. Under 'up'
  the digging state starts on the down; a long-press turns it cleanly into the buoy (the state + the press gone, no call), a slide lets it go.
  The ping (DFIX5's rings), THE NUMBER SURFACES and the coalesced taps are untouched.
- **THE TOUCH GUARD**: one finger at a time — a trusted non-primary pointer, or any second pointer while a press is held, never digs
  (`__coastclear.guarded()` counts them).
- **THE FITTED BOARD** (`view.js#watchFit` / `#fitBoard`): the cell is sized from the height ACTUALLY left — `.cc-play`'s own box (a flex
  child: its height IS what the header, the quiet line + DIG / BUOY leave) minus the status row + the one-time hint when
  shown — MEASURED by ONE ResizeObserver (a resize, a turn, the safe areas, the hint going; never a read in a frame loop) → `--cc-fit` on the
  screen; `css/coastclear.css` `--cc-cell` = the smaller of the width's cell and it (the old `100dvh − 236px` estimate only until it lands;
  the floor 16 px, was 28 — a row is never cut).
- **Proven** (`tests/integration/kit/cc-touch.mjs`, run by `e2e-daily.mjs` section 0 — or alone): DOWN (the dig in flight before the lift;
  a long press still ONE dig; BUOY mode's buoy on the down, no call; the second finger) · UP (the down sends nothing but shows the digging
  state; the lift digs; a long press → the buoy, no dig) · THE FITTED BOARD at 375×667 · 390×844 · 402×874 · 430×932, night + day, with and
  without the hint: the last row's bottom inside the viewport and above DIG / BUOY. `tests/coastclear.test.mjs` (the rule) ·
  `e2e-coastclear.mjs` (buoys now by the BUOY switch).

## FR7 FIXES A (Nov 12 2026 — docs/harbor/passes/fr7-fixes-a.md)
- **THE ROOM'S PAUSE DOESN'T COUNT** (the owner's decision 4): a pause the server verified as THE ROOM WINS is a ROOM pause (`p.r` in the record) —
  outside the player caps (`MAX_PAUSES` 3, `PAUSE_CAP_MS` 20 min), under its own bound (`ROOM_MAX_PAUSES` 12, `ROOM_PAUSE_CAP_MS` 3 h); the phone's
  clock reads the record's cap (`runView#pauseCap`). `api/daily.js` passes its own room check to the cartridge's `act` — never the phone's claim.
- **DY5**: the room's pause is retried (1, 2, 4 … 30 s) while that room starts / plays (`js/daily/retry.js#retryWhile`), never sent once.
- **DY6**: a REPEAT dig (its first answer lost) answers the cell's WHOLE flood; a light dug again answers `lit: [i]`.

## COAST CLEAR — THREE FIXES (Dec 23 2026 — docs/games/passes/coastclear-fixes.md; Ben's decisions: docs/games/plan.md "COAST CLEAR — THREE FIXES")
- **THE SHORT PAGE — NOTHING CUT OFF** (`js/daily/foot.js`; rewritten Dec 24): an iPhone's home-screen app can be laid out one status bar (62 / 59 pt) short of the screen. A daily's run is NOT in
  `#stage`: it is `section.dy-overlay.dy-run`, a fixed layer on `<body>` with `inset: 0`, so it ends where the page ends. **A game is laid out only in the height the phone really shows** (the owner,
  Dec 24): a strip under it is acceptable, a cut control never is.
  - **What Dec 23 got wrong** (`js/daily/tall.js#fillScreen`, deleted): it made the run 874 pt tall (100lvh, then `screen.height`), on the theory that iOS SHOWS the whole screen and only LAYS OUT the page
    short. It does not: what is drawn below 812 is not seen. The strip stayed, and every control under that line went out of sight: THE PASSWORD's bottom keys sat at 772 to 838 and were cut in half.
    The sign was in the old log under "Not explained": the city's canvas under the run is 100lvh tall too, and nothing of it showed below 812. No computer browser has the fault, so the tests could only
    say the boxes were where the theory wanted them. It does not happen at every launch (Dec 21 filled all 874).
  - **Now:** `keepFoot(root)` in the view's mount, before the first fit: the layer keeps `inset: 0`; where `innerHeight` or the visual viewport is smaller than the layer, the game's own box gets that
    height (a max-height on `.dy-stage`). Never `screen.height`, never 100lvh. Measured at the mount, 600 ms later, at a resize / a turn / a return, never in a frame; the view's ResizeObserver re-fits.
  - **The strip's colour** (a try, not a promise): `<html>` + `<body>` take the painting's own colour where the screen cuts it (`foot-colours.js`, generated by `scripts/build-daily-foot.py` from the
    pictures: run it after a picture changes), per game, look + door; put back on leaving.
  - **The phone's own numbers:** a home-screen app on an upright iPhone, 8 pt or more short, sends ONE report a session to /admin's phone reports (SHORT PAGE): innerHeight, the visual viewport, the screen,
    dvh / svh / lvh / vh, the safe areas, the run's boxes, seconds since launch, back from the background?, a keyboard shown?, iOS, the build. Its own rate-limit buckets.
  - 402 × 874 with a window of 812 = the sizes before Dec 23: squares 39.83, DIG / BEACON's glass 84.4 night / 54.2 day. A full window (874 of 874) is as it was.
- **THE TWO CLOCKS**: a run that is over paints the red LED from `finalMs` (the result's own time, to the nearest second); a running clock still rounds down (`clockMs`). The last spot's 30 s still
  jump on when its beam lands.
- **THE OWNER'S DIG READOUT is gone** (`.cc-diag`, `diagLine`, `DIAG_N`): it lay on the first row. Server-Timing, `timed()`, `taps()`, the ping and the server's `owner` flag stay.

## ANY TIME (Dec 26 2026 — `ccsolo`; Ben's decisions: docs/games/plan.md "COAST CLEAR ANY TIME"; the passes: docs/games/passes/coastclear-anytime.md · docs/games/passes/coastclear-switchon.md)

The daily's game, alone, any time, from the games list, in three levels. **LIVE for everyone since Dec 26** (built hidden the same day).

- **One icon, the daily's:** the green lighthouse, since Dec 27 Ben's "Big beam". Its six parts live once, in `core/marks.js#lighthouse` (in the ticket's 24 box): a see-through beam (34 %; 30 % on the day
  ticket), roof, lamp, balcony, the tower's three slanted bands, all SOLID with thin outlines, + the wave, a line. `daily/ticket-art.js` draws them in the ticket's ink, the mark takes them into the 100 box
  (`absPath`). **THE GAPS STAY OPEN:** no white core line, no thick house stroke, a thin glow only (css/daily.css `.tk-lh`; `solid` in the mark). A sign that can only bend tubes (the start's) draws its
  clean line version, `sign`. The PLAY list, the pop-up's tile, the HOW TO PLAY tab: `#9cff7a`, on a dark ground by
  day too, so the ticket's day green is not needed there. The sign at the start is pink, like every game's.
- **Its place in PLAY:** `config.js` `topUntil` holds it right under the NEW games for 7 streak days, then popularity decides (docs/progression.md "THE GAMES LIST ORDER"). No NEW tag, no `live`
  day; the roof board reads its own `board` day (on the roof from Dec 27: docs/harbor.md "THE TRI-VISION"). Its city sign is held (`harbor-neon.js#SIGN_HOLD`) until the city chat builds it together with BORDERLINE's.
- **Solo only:** never on a room's list, no votes, not counted in the title's N PARTY GAMES, no leaderboard, no weekly goal.

- **A game of its own beside the daily.** The id is `ccsolo`, shown as COAST CLEAR — never `coastclear`: the daily's cards and records hang on that one. `js/games/ccsolo/` is thin: it mounts
  the daily's own view (`coastclear/view.js`) with its own judge and `state.any` (the level, the beacons' key, the hint, the end screen's lines and buttons). No second stylesheet
  (`contract.js#SHEETS`), no new art, no new sound.
- **The levels** (`ccsolo/logic.js#LEVELS`): EASY 12 searchlights (at least 18 digs), NORMAL 18, EXPERT 24 (at least 3 steps beyond a lone number). The board maker lives in
  `js/games/coastclear/maker.js` now (`api/_lib/cc-solve.js` re-exports it); the two filters are options the daily never uses — its boards of 1,200 days are pinned by one fingerprint
  (`tests/ccsolo.test.mjs`).
- **The phone answers every dig itself** (`ccsolo/judge.js`, the daily judge's shape around `logic.js#serverAct`). A whole run makes no `/api/daily` call.
- **The server** (`api/_lib/ccsolo.js` + `api/report.js#ccStart` / `#ccEnd`): it deals the seed (random bytes, never a day, never the daily secret) and stamps the start and the end in
  `rooms/{CODE}/cs/{matchId}/{uid}`, a node no rule names: no phone can write it. At the end it makes the board again and plays the moves again. One result a start. The start's ticket (`tk`,
  signed) lets a run whose room is gone be checked, paid once, its best kept — source `ccticket`, never BOT BLITZ's `ticket`.
- **The time shown is the phone's** at the last dig and never changes. It counts when it fits between the server's two stamps (1.5 s of slack for two clocks); both numbers are kept (`ct` on the
  result). A slow line costs nothing. An EXPERT board would need more than that: a phone could claim a shorter time than it took.
- **The best** per level: `stats/{pid}/ccb` { e, n, x } in whole seconds (`core/level-best.js`), returned with the player's OWN profile only. No row in `core/boards.js`. An equal time is not a new best.
- **XP**: the normal solo path (`QUICK_SOLO`: 15 a run, the first four a day across all games). A CLEAR counts; a CAUGHT run from 20 s and 10 digs that opened something (`logic.js#COUNTS`), else
  TOO SHORT TO COUNT: no XP, no streak, none of the four.
- **The room**: `NO_ROOM_SETTINGS` — the match start writes no `meta/settings/ccsolo` (the rules' list lacks this game: the whole start would be refused); the level rides in the game.
  The cartridge's one live path is the server's stamp: the console directs a match only once a path has loaded.
- **The phone keeps** (`ccsolo/keep.js`): the run that is on (`cca:run`: seed, start, ticket, moves), its beacons, the bests it was last told. A reload goes on with those and never asks for a second start
  (the server refuses one after 15 s). No pause: the clock runs on.
- **The end screen**: PLAY AGAIN (the same room, at once) and BACK TO LEVELS (the city, the pop-up open). Both lines stay blank with their space kept while the server is asked; NO SIGNAL only after 6 s.
- **Tests**: `tests/ccsolo.test.mjs`, `tests/ccsolo-golive.test.mjs` (the lighthouse, the 7 days, the lists), `tests/integration/ccsolo-server.test.mjs`, `tests/integration/e2e-ccsolo.mjs` (78 checks in six scenes, every phone a plain player's: `levels, expert, reload, lost, daily, slow`; `--only`, `--cpu`;
  `--only=look` = every screen at five sizes, day and night, 53 checks). The server needs `DAILY_TEST=1 DAILY_TEST_PAIR=off` for the `daily` scene.

## THE RULES FROM CLAUDE.md (moved Nov 13)

THE CLAUDE.md DIET (FR7 FIXES C, Nov 13): CLAUDE.md keeps ONE line per rule with a pointer here; the full text it held for this area
is below, VERBATIM (as of `48e3e157`). New detail goes in the sections above, not back into CLAUDE.md.

### The doc table row

| `docs/coastclear.md` | **COAST CLEAR** (CC1 — a DAILY-ONLY, SERVER-JUDGED Minesweeper-type, ships OFF: the no-guess maker + solver `api/_lib/cc-board.js` + `cc-solve.js`; the board only on the server, `/api/daily` dig / chord / pause / resume; the instant feel) |

### COAST CLEAR (CC1 + CC2)

- **COAST CLEAR (CC1 + CC2 — docs/coastclear.md):** CC2: BOTH LOOKS (the sunny harbor — its gradient tokens registered with `@property` so the look crossfades live), GETTING SPOTTED (WAAPI beams on `.cc-fx`, the screen counts a spot when its beam LANDS — `shownSpots`), THE END SCREENS (the lighthouse / CAUGHT, the finished harbor — the server's `reveal` only once a run is over), the share card draws ONLY `logic.js#shareInputs` (NO BOARD — a test proves it), THE FIRST-TAP CATCH in `sfx.js` (iOS: a sound held ≤ 400 ms until the tap's unlock runs), LIGHTHOUSE + GHOST RUN from the server's record (`cc.js#flags`, `GHOST_S` 50 by `scripts/sim-coastclear.mjs`). CC1: the second DAILY-ONLY cartridge (`config.js#DAILIES`); THE SERVER KEEPS THE BOARD (`dly/coastclear/{day}/b`, built
  once a day from the pepper, NO-GUESS — `api/_lib/cc-solve.js` proves every board; never served) and answers every move — a judged cartridge's `moves` go
  through `api/daily.js`'s generic path (ONE transaction each, never aborting on a transaction's first null; a repeat writes nothing); a phone gets only
  the cells it opened; buoys are the phone's alone; the clock = server time (+30 s a spot, +15 s a pause — THE DAILY MODULE calls pause); NO PILLS,
  drawn searchlights + buoy, every colour a `--cc-*` token; `LOOKS: ['day', 'night']` since CC2.

- **THE END LINE (CITY A, Nov 14):** on the screen every number stays with its unit (`logic.js#endLineNb` — no-break spaces; the share card
  keeps `endLine`) and the letter-spacing tightens 0.2 → 0.16 → 0.12 em before a wrap; `e2e-coastclear` checks 390 / 402 / 430 × both looks ×
  0–3 pauses × 0–2 spots break only at " · ".
