# BREACH — P3b: THE ROOM WAKES UP + THE PICTURE POLISH (Dec 19 2026 — on /breach-lab only: no server, no daily, no cartridge)

The owner's phone review of P3, built: the loss in two stages, the new locked win, CLOSE FILE (GROUP 0) · ONE re-render — the keys at rest
clearly six colours, lit at full vivid brightness, the skull's rims, the smears gone, THE ROOM's light layers (GROUP 1) · THE ROOM WAKES UP
on 15 layers + TUNE's LAYER jump (GROUP 2). The game's doc: `docs/breach.md` ("THE ROOM WAKES UP", "P3b's RE-RENDER", "THE LOCKED
SCREEN"). The owner's decisions: `docs/games/plan.md` "BREACH — P3b" (Step 0, commit 58eef9df). Next: P4 (THE DAILY).

**RE-PUBLISH: NO** — zero server writes: `database.rules.json`, `/api` and every server file are untouched. No other game, no daily, no
`config.js` row, no city file was touched.

## OPEN FOR BEN
1. **THE HUMAN LAYER ROUND THE TERMINAL** (your design document, Dec 18 9:30 pm: "P3b (OPTIONAL, discuss first): a few human-layer touches
   in the game picture — taped cables, a stencil, a caged lamp — only if they read at 390 pt") — NOT built: it is yours to discuss first,
   and it would change the picture you approved. Say the word and the next picture pass adds them (the scene re-renders in ~55 min).

Everything else below is a named call (yours to overrule), not a question.

## WHAT TO LOOK AT ON THE iPHONE — https://www.neonspeakeasy.com/breach-lab
- **THE KEYS**: at rest — six clear colours (yellow · green · orange · bone · cyan · purple), a faint glow behind each; touch to start,
  watch the code: a lit key is the vivid version of its colour, its light on the collar + the keys beside it, a faint wash of it on the
  bottom of the tube. Press each of the six.
- **THE ROOM**: TUNE (top right) → **THE ROOM · JUMP TO LAYER** → 01 … 15. Try 03 · 04 · 05 · 06 (a pair of signs each, then the band; the
  cables wake), 07 (sparks off a plug + dust), 10 (the lights fail: the flicker between rounds, then a steady brown-out; the tube
  glitches), 13 (THE EYE OPENS — sound on). Play 13 → 14 to see that nothing but the soft pulse + the dust moves while the code plays.
- **THE LOSS**: miss a key — ACCESS DENIED fills the glass and flashes three times, then LOCKED OUT · LAYER NN · NN POINTS · the big
  countdown. TUNE → SHOW LOCKED (LOSS) shows the locked screen alone.
- **THE LOCKED WIN + CLOSE FILE**: TUNE → SHOW LOCKED (WIN) (the picture across the glass, the coordinates' line, the countdown) → tap the
  picture → the file → **CLOSE FILE** (or a tap anywhere) → back. TUNE → WIN NOW = the whole win (CLOSE FILE shows once it has loaded).

## WHAT IS REAL, WHAT IS A PLACEHOLDER (for your review)
- **REAL:** every picture (one full re-render, same camera + seed, the fit unchanged): the keys at rest + lit, the lit signs, the
  cables' glow, the eye's five frames; the room's five stages + when they fire; the loss's two stages + their timing; the locked loss +
  the locked win layouts; the countdown; CLOSE FILE; the sounds (sparks, eye-opens).
- **MADE IN CODE (by choice — they move):** the sparks, the dust, the flicker, the tube's glitch, the lights failing's shade, the tube's
  tint of a lit key.
- **PLACEHOLDERS until P4 (unchanged from P3):** the coordinates (the all-zero stand-in), the FILE number (this phone's), the saved result
  (this phone's), THE SLOT ("P4 · THE DAILY BUTTONS"), the lab's NEW CODE + TUNE.

## WHAT WAS BUILT (commits)
- **STEP 0** (58eef9df) — your decisions into `docs/games/plan.md` "BREACH — P3b".
- **GROUP 0 — THE SCREEN FIXES** (de0ce3b3): THE LOSS IN TWO STAGES · THE LOCKED SCREEN's three tiers + THE COUNTDOWN (`screen.js`,
  `lab.js#LOSS`, `days.js#countdownClock`) · THE LOCKED WIN (`screen.js#fileLayout`) · CLOSE FILE (`win.js`).
- **GROUP 1 — THE RE-RENDER** (7418390b): every frame again in Blender (same camera + seed, the fit unchanged) — the keys at rest
  + lit, THE GRADE, the skull's rims, the smears, THE ROOM's states (signs · cables · eye1…5), the packer's LIGHT layers + the shade.
  `assets/breach`: 26 pictures, 2.72 MB (the machine's eight at quality 93 / 95 as before, 2.17 MB; the room's eighteen, 611 KB).
- **GROUP 2 — THE ROOM WAKES UP** (101e740f): `room.js` + the sheet's `br-rm-` rules + its wiring in `lab.js`, TUNE's LAYER jump, the
  tube's tint, THE QUALITY STEP, `sfx.js`'s duck, the review's fixes, the checks.
- **GROUP 3** — the shots + the recording, the docs, the final run: this log's last lines.

## NAMED CALLS (yours to overrule)
1. **THE COUNTDOWN IS ALWAYS HH:MM:SS** — the days counted as hours (`47:12:33`, never `1D 23:12:33`): eight characters always span the
   glass at ONE size, the biggest thing on it. BREACH's days are never more than 48 h apart.
2. **THE LOCKED WIN's PICTURE IS ITS MIDDLE BAND** (about 2.5 : 1, cut to the tube's rounded shape): a square picture + a readable line +
   the big countdown do not fit a 239 × 177 pt glass — the band is ~half the glass (P3's square was a third), the whole picture one tap
   away. `FILE n / 6` sits on a dark plate in the picture's corner (coordinates + FILE on ONE line would be 7 px letters). On a short
   phone (375 × 667) the coordinates' line is left out: your rule — the countdown wins.
3. **THE ROOM's LIGHT IS THE TUBE's GREEN** (the signs + the cables wake in the machine's own colour); **THE EYE IS AMBER** with a black
   slit, looking DOWN at the player (the frame's top edge is just above it: an eye looking straight out would lose its upper third).
4. **THE SIGNS LIGHT IN PAIRS**: the top pair beside the monitor at LAYER 3, the middle pair at 4, the bottom pair at 5, the band under
   the monitor at 6 — all lit nine layers before the end (they never count down the code's length).
5. **THE EYE STARTS TO OPEN IN THE BREATH BEFORE LAYER 13** (after LAYER 12's last tap, not at the line): eye-opens is 3.4 s long and the
   line is 1.5 s — and from the first key its tail is turned down to a quarter. Every other big move starts with the line.
6. **THE LIGHTS FAILING IS A SHADE MADE IN CODE** (black, soft holes over the six keys' glass + the tube): a rendered "lamps down" frame
   at full sharpness would be +23 MB decoded on the phone; at lower sharpness it would blur the machine. The brown-out is 42 %.
7. **THE TUBE's TINT OF A LIT KEY IS CODE** (a soft wash under the text): rendering it would have stretched every key's light layer over
   the monitor.
8. **THE KEYS' COLOUR COMES FROM A GRADE, not a stronger lamp**: under the picture's tone curve (AgX) a stronger blaze turns PALER; the
   blaze is up 25 %, the spill 2.2 ×, and the saturation is put back on the finished pixels inside each key (the fall-off kept).
9. **THE LOCKED SCREEN's ROOM**: a loss = quiet (the power is down); a win = every sign + cable lit, the eye open.
10. **THE BUDGET** (named raises, `tests/integration/game-budget.json`): the would-be cartridge 85 → 96 KB (room.js + the new screens:
    14 modules) · the pictures' lines as measured (below).

## THE FRESH-EYES REVIEW (a reviewer that did not build it — read-only: the whole diff, the pure layout functions, the draft pictures' pixels)
**Fixed — all nine of its MUST / SHOULD items:** (1) the packer would have CRASHED on the full set (two assignments had slid behind a
comment — after the pictures were overwritten, before the manifest was written) · (2) the eye's + the signs' render windows were too
tight for the join's feather: the lower third of the open eye was blended back to the shut carving and each side sign's outer half was
~2 × dimmer — both re-rendered in wider windows (and a window side that IS the frame's edge is no longer feathered: the eye stands at
the top of the frame) · (3) the eye's five frames (whole pictures of their box) covered the cables' glow that crosses that box and were
the one patch of wall the brown-out never dimmed — they now lie UNDER the shade + the cables; what the open eye ADDS (its iris, its amber
on the stone) is one more LIGHT layer over the shade (`eye-glow.webp`: the lights failing never dim the eye's own light) · (4) the third
spark plug (the right lug) stood 59 px from the tube with sparks reaching 84 — and half off a phone's right edge: all three plugs are on
TOP of the machine now, a spark's whole arc clear of the tube and whole on the screen · (5) the glass and the page disagreed on whether
the coordinates' line could be read (the glass used the un-moved machine's scale, the page the locked view's): in between, a tap on the
drawn line opened the file instead of copying — the glass is told the locked scale, and a resize re-checks the copy area · (6) THE
QUALITY STEP could switch the dust off in the middle of a playback — it is latched and applied at the next line · (7) a test padded
every mote's drift by the longest drift (red at full size) — each kind's own · (8) the shade's holes were the glass's own size, then
blurred: half the shade lay on a key's glass edge — the holes reach 0.19 units onto the collar (and the tube's onto its bezel); the
browser check now reads the shade at the glass's very edge · (9) with storage refused (private mode) a loss ended on a dark glass for
ever — the locked screen falls back to the result in hand.
**Its smaller points, fixed too:** under reduced motion the win's cables were not at full · the cables' surge ended a step above where
the pulse starts · the cables' four pieces faded at their seams (a notch where a side cable crosses) · a re-opened file could be closed
by a tap during its 0.8 s zoom, before CLOSE FILE showed · NEW CODE left a 3.4 s eye-opens ringing · the eye's sound was turned down
FROM the first key (now BY it: over the 300 ms before) · TUNE's shortcuts could hang on a hand-edited tap clock under 300 ms · WIN NOW
showed the eye shut through ACCESS GRANTED · the check "the eye opens ONCE" never took the real path (LAYER 12's last tap → the breath
→ LAYER 13's line) — it does now.
**Held up:** the eye's sound once a run (clear → line, leave / return, reload) · every burst class off on play, leave and an ending, every
one-shot ≤ 1.44 s (the line is 1.5 s) · the reduced-motion + low-quality selectors out-rank their targets · keyframes move opacity +
transform only, the z-order · the LAYER jump's engine state (times monotonic, the line begins now — LAYERS 1 and 15, a shorter tuned
code) · CLOSE FILE can not fire twice · the grade can not clip or go negative.

## A MEASURED 60 fps AT THE DEEPEST STAGE
`tests/integration/breach-lab.mjs --only perf`, 390 × 844 @3x, the CPU slowed 4 × (the mid-range phone check), a Chrome trace:
- LAYERS 01 → 04 (P3's run, now with the signs + the cables waking at 3): p95 16.7 ms, Layout 0, image decodes 0.
- **THE DEEPEST STAGE — LAYER 14 → 15** (every sign, the cables' pulse, the dust, the brown-out, the eye opening, the sparks + the flicker
  + the glitch between the two rounds): **p95 16.7–16.8 ms**, 2–5 of ~980 frames over 25 ms (0.2–0.5 %: single dropped frames between
  rounds + the first touch's audio), **Layout 0, image decodes 0**, at FULL quality (THE QUALITY STEP not needed) — the final run's own
  line is in THE PROOFS.
- **What the measuring found, and fixed at the cause (never the limit):**
  - 2 Layout events at every line from LAYER 07 — an animation that gave an element its FIRST transform (a spark, the falling dust, the
    tube's glitch) cost a layout. Every moving piece now stands on its own layer with a transform from the start: 0.
  - One final run was RED on this line: 11 of 1,020 frames over 25 ms (the limit: 1 %), all between rounds. Not re-run for a green —
    an A / B at the deepest stage, 3–8 runs a variant: the page as it was 6–11 slow frames · the room hidden 1 · the room on with the
    tube's canvas frozen 1–3 · the room on with the tube's GLOW BLUR off 1–3. The cost was the status line itself: every typed or
    glitched letter redraws the glass with a full-size shadow blur (P3's — its PERF run never went past LAYER 04, where no letter
    glitches), and the room's animations left it no slack. **The glow is now blurred at HALF size and laid back under the crisp dots**
    (`screen.js`: a blur costs its area), and the particles were trimmed (13 → 8 motes, 7 → 5 sparks a burst): 2–5 slow frames in
    eight runs.

## THE PROOFS (all local, on the Beelink; the cloud run on the tagged push: this log's last line)
THE FINAL LOCAL RUN (on the finished build, the render done, nothing else busy; browser runs outside the sandbox):
- **unit** (the whole suite, `node tests/unit.mjs`): 3,945 / 3,945 — with `tests/breach-room.test.mjs` (P3b: the loss in two stages, THE
  COUNTDOWN on a fixed clock, THE LOCKED WIN's layout at 390 / 402 / 430 + THE COUNTDOWN WINS, CLOSE FILE, THE ROOM's stages, FAIR, the
  particles' size + paths, reduced motion, THE QUALITY STEP, the room's pictures, the rig's P3b numbers, the tint).
- **the lab's E2E** (`tests/integration/breach-lab.mjs`): **164 / 164** — FAST 3 · GAME 40 (the loss recorded frame by frame: stage 1
  alone, then stage 2) · ENDINGS 22 (the locked layouts, the copy, CLOSE FILE + a tap anywhere) · ROOM 58 (every stage by the LAYER jump,
  the burst only between rounds, the eye once — by the jump AND by the real path 12 → 13 —, the shade's pixels at the glass's edge, every
  particle's path at 390 / 402 / 430, real play 02 → 03, a loss + ACCESS GRANTED, TUNE's LAYER buttons, reduced motion) · PERF 7 (LAYERS
  01 → 04: p95 16.8 ms, 1 of 1,766 frames over 25 ms; THE DEEPEST STAGE: p95 16.8 ms, 4 of 1,030, Layout 0, image decodes 0, full
  quality) · SIZES 34.
- **the sound** (`breach-sound.mjs`): 29 / 29 (sfx.js changed: the duck) · **THE PAGES LOAD** /breach-lab: OK in Chromium + WebKit ·
  **smoke** (fresh emulators): 40 / 40.
- **ONE BROWSER STOP, named:** the first whole-suite run ended 8 checks in — the browser process itself went away during a screenshot
  (no page error, no Windows crash record). Not reproduced: the game section alone 40 / 40, a second whole run, ten rounds of the very
  same steps in one browser with its own error output kept. That output shows the tool's sandbox refusing the browser's executable and
  its network service restarting at launch — browser tests belong OUTSIDE the sandbox (CLAUDE.md), and that run was inside it. Every run
  from there on (the final run's, the shots', the recordings') was outside: no stop.
- The servers this pass started (the static server, the emulators + their server) were stopped at its end; the owner's :5190 preview
  was left running.

## THE CLOUD's RED ON THE TAGGED PUSH — not this pass's, fixed at its cause (NO RED IS EVER CARRIED)
The first tagged push (11d20f4d): unit 5 / 5 jobs green, **`rules + /api + smoke` RED** — `tests/integration/server.test.mjs` "SIDEWAYS P6 —
THE FRESH BOARD … KEEP CRASHED RUNS": `the record replays to the judged run`. A SIDEWAYS server test nothing in this pass touches (green
on yesterday's pushes). **The cause:** since v14 (Dec 18) the test seeds a rule-set **v14** run but replayed its kept record under
**v13's** rules — the same end only where v14's busier traffic never touched that run, and the run's seed comes from the test's clock.
Measured offline with the test's own bot: of 60 v14 runs, 43 replay to the same end under v13, **60 of 60 under their own rule set** —
the test was green or red by the hour (about one run in four red). **The fix:** the record replays under the rule set it CARRIES
(`RULE_SETS[recB.rs]`). The server's code is untouched (it was right: it judges + keeps each run under its own rule set). Local, on
fresh emulators: that test 3 / 3 (three different clocks), then the whole server file 108 / 108. The second tagged push carries it —
this log's last line. (Live at the first push: static GETs of /breach-lab, room.js, frames.js — the pictures' version 14da576b7e —,
dim.webp, eye-5.webp, sign-band.webp, the sheet: all 200, the live lab.js has the LAYER jump.)

## THE PICTURES + THE RECORDING — `Downloads\NEON\breach-shots\p3b\`
- **THE KEYS, before / after at real phone size:** `keys-unlit-before-after-390 / 402 / 430.png` (P3 left, P3b right) ·
  `keys-lit-before-after-390 / 402 / 430.png` (each of the six keys: lit before · lit after · all unlit after, side by side) · the raw
  3x pictures in `keys\` · the full-size frames + the six-lit sheets in `frames\` (`breach-off.png`, `breach-lit0…5.png`,
  `breach-signs.png`, `breach-cables.png`, `breach-eye1…5.png`).
- **THE ROOM, a shot a stage** (`390-* / 402-* / 430-*`): `room-layer01 / 04 / 08 / 11 / 14-code-playing` + `-your-turn` (the calm look
  in play) · `room-layer08-between-sparks` · `room-layer11-between-flicker` · `room-eye-opening-1 … 4`.
- **THE LOSS:** `loss-1-access-denied` (stage 1) · `loss-2-locked` + `locked-loss` (stage 2) · `probe-wrong-key-red-on-five-keys-beside-
  the-lit-bitcoin-390.png` (the wrong key's red, frozen on five keys beside the lit Bitcoin: still RED against the brighter keys).
- **THE LOCKED WIN + CLOSE FILE:** `locked-win` · `390-locked-win-file-1 … 6` (each file's band on the glass) · `file-close-file` (the
  file opened again, CLOSE FILE under it) · `locked-win-after-close` · `win-file-loaded` (WIN NOW, loaded).
- **THE RECORDING:** `breach-p3b-390 / 402 / 430.webm` (silent) — TUNE's LAYER jump through LAYERS 1 · 3 · 5 · 7 · 10, then 13 played into
  14 (the eye opens), a wrong key → ACCESS DENIED → the locked screen.

**THE CLOUD:** the first tagged push (11d20f4d) — unit GREEN, `rules + /api + smoke` RED on the SIDEWAYS server test above (run 50514900961); the second tagged push (5e9a6a1a, its fix) — **tests GREEN (run 50517284770)**, deployed; the live /breach-lab serves P3b (static GETs: the page, room.js, frames.js at the pictures' version 14da576b7e). Two cloud runs, the pass's whole allowance. The servers + emulators this pass started were stopped (the owner's :5190 preview left running).
