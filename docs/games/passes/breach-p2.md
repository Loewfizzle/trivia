# BREACH — P2: PLAYABLE (Dec 18 2026 — on /breach-lab only: the rules, the tones, the live screen; no server, no daily)

The owner approved P1's picture. This pass makes the lab PLAY: THE ENGINE (pure, deterministic, replayable — P4's server will judge
runs with it), the live screen over the empty plate, the tones, THE TUNING PANEL + THE RUN LOG — and fixes what he found on P1 (the
half-lit keys, the dark keys a little brighter) with P1's own "weaker than I wanted" items in the same re-render. The game's doc:
`docs/breach.md`. The owner's decisions: `docs/games/plan.md` "BREACH — P2 PLAYABLE".

**RE-PUBLISH: NO** — zero server writes: `database.rules.json`, `/api` and every server file are untouched. No other game, no daily,
no `config.js` DAILIES row, the city and the rules were not touched.

## OPEN FOR BEN
1. **TAPS + POINTS SIDE BY SIDE GIVE THE CODE'S LENGTH AWAY** — the brief puts both under an ending; a player who knows the curve
   (10 + 89 × (taps / all)^0.6) can work `all` = 250 back from them. Built as asked; your call for P3 / the share card: show one of
   the two, or round the points.
2. **A TAP DURING THE LAST KEY'S LIGHT IS LOST** (the fresh-eyes reviewer's MUST 2): your rule is "taps during the playback do nothing",
   so a fast player who taps symbol 1 while the last key is still fading loses it — and their symbol 2 is then judged as symbol 1 →
   LOCKED OUT. Built here: a clear YOUR TURN cue (the bar's frame + the cursor light up the instant the playback ends) and the
   frame-gap fixed (a tap a frame after the end counts). NOT built — your call, it changes the rule the server will judge: a ~150 ms
   GRACE (a tap in the last 150 ms of the playback is held and counted as the first tap) or a visible "not yet" flash.
3. **THE TONES ARE YOURS TO HEAR** — nobody here could listen (the checks run muted). Now the WHOLE-TONE scale (C D E F# G# A#: the
   classic eerie one, no semitone) spread over two octaves so no two keys sound close; an old buzzy synth voice; SOUND ON / OFF in TUNE.
4. **A LOSS WITH NO TAPS READS "0 TAPS · 10 POINTS"** — your floor (10) shown on a loss looks odd (the reviewer); P3's endings decide.
5. **TAPS IN THE GAPS BETWEEN KEYS DO NOTHING** (7 pt between columns, 12 pt between rows) — kept (a snap to the nearest key could turn a
   slip into a WRONG KEY); the reviewer suggested snapping. Yours to choose.
6. **THE DARK KEYS:** +22 % light = only ~3–9 % brighter on screen (AgX compresses) — "just a little", as asked; one number
   (`br_scene.py#DARK_UP`) + a re-render (~40 min) if you want more.

## THE FRESH-EYES REVIEW (a reviewer that did not build it — its notes + shots: `Downloads\NEON\breach-shots\p2\review\`)
It played the lab at 390 × 844 @3x with real touches (its own scripts) and judged the picture fixes against P1. **HELD UP (measured):**
never two light layers on across 10,248 frames (taps 40 + 60 ms apart, rolling two-finger taps, the same key twice, the fastest
playback at LAYER 18); every tap counted (even 6 % in from a key's corner), lit within one frame; the layout at 375 / 390 / 430.
**ITS VERDICT: NOT YET** — what it flagged, and what this pass did:
| # | flagged | done before the push |
| --- | --- | --- |
| MUST 1 | LAYER 13's "THE SIGNAL IS OLDER THAN THE MACHINE" ran off the glass (a second row of 23 letters) | `wrap()` makes as many rows as needed; a line takes the narrowest font that fits two rows (`fitWidth`, ≤ 26 letters); a test holds every line |
| MUST 2 | no YOUR TURN cue; a tap 30–120 ms before the playback's end is silently lost; a one-frame window in `down()` | the bar's frame + the cursor DIM while the code plays, lit the instant it ends; the run told the touch's time first (the frame gap closed) — the GRACE itself: OPEN FOR BEN 2 |
| MUST 3 | a wrong key never showed WHICH key was taken | the key taken shows lit, sunk + tinted RED for 0.6 s, then every key goes dark |
| should | the clock's warning did not read as a timer (green, like the deep layers' glitches) | the screen turns AMBER from 3 s (+ the flicker + the stutter) |
| should | the idle screen never says to touch | `> TOUCH TO BEGIN_` |
| should | the E2E's two-finger helper reused touch ids + lifted the wrong finger — the "two fingers" check tested less than it said | a fresh id each press, each event carries only the finger that changed (as puppeteer does); a page-side pointer log now proves every press arrives once, on its key, and lifts (132 / 132) |
| tones | two semitone pairs (weak as a memory aid); a ~100 ms tail under the next key; the buzz on 55 Hz (a phone barely plays it) | the WHOLE-TONE scale over two octaves (every two keys ≥ a major third apart); a cut key releases in ~20 ms; the buzz on 110 / 116.5 Hz |
| should | "0 TAPS · 10 POINTS" · taps in the gaps do nothing | OPEN FOR BEN 4 + 5 |
**THE PICTURE FIXES — its judgement:** (a) the dark keys SAME / slightly better (+3–9 % on screen; still level — OPEN FOR BEN 6) ·
(b) the signs BETTER (engraved: a dark groove, a bright lip) · (c) the lit skull BETTER (warm ivory, a vignette, a darker skull — still
the flattest of the six, the pale rims round its sockets look drawn) · (d) the rust BETTER (orange-brown; dark red smears remain under
the monitor, outside this fix). The sink reads as pushed in (a hard pale strip at the glass's top edge — acceptable).
**LEFT AS IT IS (named):** the skull's socket rims + the red smears under the monitor (a re-render each — the next picture pass); the
grace (OPEN FOR BEN 2).
- And one found by this pass's own PERF check after the fixes: the breath's glitch tick re-drew the screen every 70 ms even on a line
  with no glitch (a 33 ms frame each, 18 in a run under a 4 × CPU) — the tick now counts only where a line glitches, the canvas at most
  2x: 1 slow frame left (the first touch, while the sound context is made — before any key lights).

## WHAT TO PLAY AND JUDGE
**https://www.neonspeakeasy.com/breach-lab** on your iPhone. A touch starts a run (and the sound). Watch the code, tap it back. TUNE (top
right) = NEW CODE, the code's length, each speed, the tap clock, sound, and THE RUN LOG — COPY pastes your runs into chat.
- REAL: the rules (3 → 22, one life, the 5 s tap clock + its 3 s warning, ONE free return), the speed steps, the score + points, ONE
  KEY LIT AT A TIME, the press's sink, the live screen + its status lines, the tones, the re-rendered picture.
- PLACEHOLDER (P3 makes the real ones): the endings (red ACCESS DENIED / LOCKED OUT, green ACCESS GRANTED + taps + points), the wrong
  key's buzz, a touch after an ending = a NEW CODE (the lab only). No room waking up, no eye, no lockout clock, no win picture, no
  daily (P4).
- The recording: `Downloads\NEON\breach-shots\p2\breach-p2-run.mp4` (42 s, silent — LAYER 01 → 05, the warning, a wrong key).

## GROUP 0 — THE PICTURE FIXES (ONE re-render of all eight frames, same camera + seed; before / after at 390 pt:
`Downloads\NEON\breach-shots\p2\before-after\`)
| fix | how | |
| --- | --- | --- |
| THE HALF-LIT KEYS (the inbox) | not a picture fault — a page one: a light layer holds its neighbours DARK, and two layers were on at once (P1's 0.4 s hold + its fade). ONE KEY LIT AT A TIME: a new key cuts EVERY other layer at once (the one lit AND one still fading after its lift), the newest on top | the fast-tap check (taps 60 ms apart, every pair of neighbours + the diagonals, one finger + two): **RED on P1's page (4 layers on at once, e.g. `1.00 0.36 0 0 0 0`), GREEN now (never 2)** |
| THE DARK KEYS A LITTLE BRIGHTER (the inbox) | `br_scene.py#DARK_UP` 1.22: every dark lamp AND the dark glass behind it, all six by the one factor | `a-dark-keys-brighter-390pt-3x.png` |
| THE SIGNS WORN INTO THE METAL (P1's own) | three maps: the cut (worn shallow in places) · a rubbed bright lip · grime packed in most of the groove | `b-signs-worn-in-390pt-3x.png` |
| THE LIT WHITE KEY WITH DEPTH (P1's own) | its blaze falls off to a deeper old-bone ivory at the edge (`EDGE`), its holes behind a darker pane, its carving's sheen cut | `c-lit-skull-depth-390pt-3x.png` |
| THE RUST UNDER THE MAGENTA LAMP (P1's own) | that lamp gives almost no green, so no rust colour alone could be orange-brown under it: the right-hand rust is yellower AND a faint warm lamp from the low right lights the METAL only | `d-rust-under-magenta-390pt-3x.png` |
- Also: the EMPTY plate keeps the tube's glow on the bezel (the game's screen is always on — P1 rendered it dimmer, a step would have
  shown under a lit top key); the mock-up is no longer shipped (the flip is gone): `assets/breach` 2.28 → **1.98 MB**.
- Two half-size drafts were judged first (the signs' right-hand strip came out too dark in the first: less dirt, a brighter lip).

## MY CALLS (each obvious or a project pattern — yours to overrule)
- **SPEED:** lit / dark between (ms) 460/140 · 380/110 · 310/95 · 255/80 · 215/70 for 3–5 · 6–9 · 10–13 · 14–17 · 18+ symbols (the
  real Simon's ~0.42 → 0.22 s, one step more); 0.7 s of dark before a playback, a 1.1 s breath after a cleared round. All in TUNE.
- **A STEP = THE ROUND'S LENGTH:** "after the 5th, 9th, 13th, 17th signal" read as Simon does it — a round of 6+ symbols plays at
  step 1, and so on (every key of a round at one speed).
- **THE WARNING SCALES WITH THE CLOCK** in TUNE (5 s → 3 s; 8 s → 4.8 s).
- **THE STATUS LINE'S GLITCH:** from LAYER 9 letters glitch only while the line changes (the breath between rounds); from LAYER 13 one
  or two letters STAY corrupted (static — nothing moves while you play).
- **THE SINK:** the key's own lit layer, clipped to its glass, 0.55 % down + 97.2 % + a shade at its top edge; a pressed key stays lit
  at least 0.17 s.
- **BEFORE A RUN** the screen says `SYSTEM LOCKED / > READY_` (nothing explained — a touch anywhere starts).
- **TUNE TOP RIGHT** (P1's flip sat bottom right, by the keys — a slip mid-run could open the panel; at 375 × 667 it touched a collar).
- **THE SOUND stays the lab's own** (not the site's audio engine like THE BOUNCER's lab): the engine reports audio cuts to `/api/log`
  — the lab makes ZERO server calls. It keeps the site's audio rules: one wire to the speakers (the master), a gate that never reads
  the context's state (`isUnlocked()`: the resume has resolved since the page was last hidden). The panel has no Esc of its own (ONE Esc).
- **THE PER-GAME BUDGET:** a NEW `breach` line (no cartridge yet — the would-be cartridge's graph 7 modules / 31.6 KB → 8 / 37 ·
  pictures 2,026 KB → 2230 · decoded 50.0 MB → 53), each the measure + ~5–15 %.

## THE NUMBERS
- THE BOT SIM (`node scripts/breach-sim.mjs 3000`): 1.7 % crack the whole code (the design: ~2 %), points mean 49.8, the deepest layer
  mostly 7–10; a perfect run ≈ 4.0 min (under the 5-minute line). Points at the end of each layer: 16 · 20 · 24 · 28 · 32 · 36 · 41 ·
  45 · 49 · 53 · 58 · 62 · 66 · 71 · 76 · 80 · 85 · 89 · 94 · 100. Every run replayed from its seed + events to the same end.
- PERF (390 × 844 @3x, the CPU slowed 4 ×, four layers of real play): median 16.7 ms, p95 16.7 ms, 1 of 1,463 frames over 25 ms (the first touch),
  **0 Layout, 0 image decodes** (THE WARM-UP: Chrome decodes an image again the first time its layer is drawn — 11 decodes in play
  before it; every layer is now drawn once, unseen, before the stage answers. A lone PNG decode is the tab's favicon — proven by a
  probe with the favicon refused).
- `assets/breach`: 8 WebP, 1.98 MB (quality 93 / 95, P1's): the master 793 KB · a light layer 139–253 KB · the empty plate 120 KB.

## THE PROOFS
| suite | result |
| --- | --- |
| unit (`node tests/unit.mjs`) | **3,901 / 3,901** |
| `tests/breach-engine.test.mjs` | 11 / 11 |
| `tests/breach-lab.test.mjs` | 12 / 12 (+ the status lines' fit, the tones' scale, the YOUR TURN cue, the wrong key shown) |
| the bot sim, 3,000 runs | ok — every run replays to the same end; no three in a row; a win = 250 taps = 100 |
| `tests/integration/breach-lab.mjs --win` (Chromium, a plain serve.mjs) | **71 / 71** — FAST (the half-lit keys: 132 presses, each its own pointer on its key; never 2 on) · GAME (the playback in order, a tap in it = nothing, every tap lit + sunk in its own task, LAYER 12 reached, ONE KEY LIT over ~4,800 frames, the warning + LOCKED OUT by the clock, a wrong key SHOWN red then dark, ONE RETURN by reload + by a hidden page, TUNE → a 5-symbol code GRANTED, THE RUN LOG; **the owner's whole 250-tap code GRANTED**) · PERF · SIZES (375 × 667 / 390 × 844 / 402 × 874 / 430 × 932 / 1440 × 900) · ZERO SERVER CALLS (its own 20 files) |
| the same FAST check against P1's page (`--old`, a worktree of 5e7aa7f9) | **RED** (the bug, proven: 4 layers on at once) |
| THE PAGES LOAD `/breach-lab` | OK in Chromium + WebKit |

## THE PICTURES (never the repo) — `Downloads\NEON\breach-shots\p2\`
`before-after\` (the four fixes + the whole phone, off + the lit skull, at 390 pt × 3) · `breach-*.png` (the eight full-size frames) ·
`sheet-six-lit-430pt-*.png` · `e2e\` (every state of a run at 390 × 844, the five sizes idle + mid-playback, the panel) ·
`breach-p2-run.mp4` (+ `.webm`) · `review\` (the fresh-eyes reviewer's notes + shots).

## AFTER THE PUSH
ONE push, its last commit tagged for the cloud run + the deploy (the brief: one final push). The cloud's result and the live page's
check are in the pass's summary to the owner (a second push only to write them here would be a second deploy). Every server this pass
started is stopped (its `serve.mjs` on :5196, P1's worktree server on :5197; no emulators were needed); the owner's :5190 preview
server was left running, untouched.
