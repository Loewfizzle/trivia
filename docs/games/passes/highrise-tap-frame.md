# HIGH RISE THE TAP FRAME — the stall on the tap: found, moved, warmed, spread (Nov 28, 2026)

The owner's decisions: `docs/games/plan.md` "HIGH RISE THE TAP FRAME". HIGH RISE is LIVE: only WHEN work happens changed, never WHAT happens — the tick a tap
logs, the score, REPLAY = LIVE, the sounds' moment, the look.

**RE-PUBLISH: nothing** (no rules, no `/api`, no database change).

**THE EVIDENCE** (Ben's iPhone, `?fps=2`, day): 7 hitches / 16 floors (tap 4) · 18 / 26 (tap 11) · `&hud=0` 22 / 29 (tap 17) · 15 / 28 (tap 9), worst 38–45 ms, 60 fps
average; `?empty=1` (untouched) 0 / 1,801. What it says by itself: the counter calls a stall "tap" when the touch fell in THAT gap — the time from the frame
before to the landing's frame. So the stall is at the touch (our handler, its sounds, Safari's own touch work), never the landing's drawing.
**The one thing the control did not have was a FINGER** — it can be tapped now (below).

## GROUP 1 — THE BREAKDOWN (the tools; docs/highrise.md "THE TAP FRAME")
- **THE TAP METER** (`taplab.js` — `?fps=2`): wait · touch · engine · sound | fx · camera · boxes · upload (every bufferSubData, ms + bytes) · render · bloom |
  call · num · tags · hud | browser. Through the trace's own `if (TR)` call sites; the trace's CODE left the cartridge's start bundle (`trace-ids.js` = its names).
- `&bot=1` (no event at all) · a new cause `lift` (a stall at the finger's lift) · `?empty=1` counts TAPS + HITCHES WITH A TAP · `&touch=old` · `&snd=0` · `&snd=old`.
- **The box** (the Beelink, headless Chromium 4× CPU, 390 × 844 @3, 30 s, 22 taps — NOT an iPhone: which of OUR pieces is big, never a frame rate).
  mean / worst ms, BEFORE (`&touch=old&snd=old` on the code before Group 2) → AFTER:

| piece | day · touch | day · bot | night · touch | night · bot |
| --- | --- | --- | --- | --- |
| **num** (the floor number) | 7.01 / 16.5 → **1.17 / 1.8** | 7.39 / 18.6 → 1.26 / 1.8 | 6.14 / 16.3 → 1.06 / 1.6 | 6.29 / 15.1 → 1.02 / 1.6 |
| **call** (the announcer) | 3.79 / 18.6 → **1.29 / 3.6** | 3.41 / 16.0 → 1.15 / 3.7 | 5.78 / 32.9 → 1.12 / 3.9 | 5.55 / 33.1 → 1.07 / 3.8 |
| **sound** (asked in the touch) | 0.79 / 2.0 → **0.48 / 1.2** | 0.83 / 1.4 → 0.49 / 1.8 | 0.85 / 1.7 → 0.49 / 1.6 | 1.04 / 2.1 → 0.56 / 1.5 |
| fx (tower + effects, all frames) | 0.49 → 0.44 | 0.56 → 0.66 | 0.33 → 0.35 | 0.51 → 0.51 |
| render | 0.74 → 0.65 | 0.58 → 0.60 | 0.68 → 0.64 | 0.57 → 0.61 |
| bloom | – | – | 0.43 → 0.39 | 0.38 → 0.32 |
| boxes · upload | 0.23 · 0.10 → 0.24 · 0.12 | 0.25 · 0.09 → 0.29 · 0.11 | 0.21 · 0.12 → 0.10 · 0.10 | 0.18 · 0.10 → 0.19 · 0.09 |
| engine · touch · camera · tags · hud | ≤ 0.18 each, both | | | |
| clicks + synthetic mouse events in 22 taps | 22 → **0** | – | 22 → **0** | – |
| hitches | 1 → 0 | 0 → 0 | 2 (dom) → 0 | 3 → 1 (\*) |

  (\*) the ONE left is the box's own ≈ 0.55 s headless stall, at the same spot before and after. `upload`: 4.2 KB at a landing, 4.4 KB in a plain frame — the
  instance buffers are no tap cost at all. **WebKit** (Playwright's, software GL ~21 fps, no CPU throttle; its clock ticks in whole ms): after the fixes, no piece over
  0.5 ms on average in any of four rows, 0 hitches.

## GROUP 2 — THE FIXES (live, invisible)
1. **THE BAKE WAS NOT A BAKE** (the biggest by far). S5's bitmaps — the ten digits, the lane's words — were only RECORDED behind the welcome: a browser paints a
   canvas's blurred letters at their FIRST USE, which was a landing. Each is drawn once into one pixel at its bake (`prime`); a style met in a run (the sky's
   tone): one a quiet frame.
2. **TRIED + THROWN AWAY** (the checks refused them): one kept, oversized canvas (its pixels land a fraction off — highrise-tappix) · two flipped canvases, the next number
   drawn hidden in a quiet frame (a little faster still, but sizing it lays out + paints BETWEEN landings — highrise-paint). S5's own canvas stays.
3. **THE TOUCH IS TAKEN WHOLE** (live runs only): Safari built a CLICK out of every drop — its tap gesture, a second hit test, a synthetic mouse move + down + up
   + click, hover + highlight — and every page-wide listener heard it again. `touchstart` + `touchend` are taken; `cursor: auto` on touch screens; `touch-action: none` on the
   canvas too. Not on the start / end screens, while watching, held, or with a field in focus.
4. **THE SOUNDS ARE ARMED** (`sfx.js#armNext`): the touch makes no audio node — the source, its buffer, its wire wait, made one a quiet frame.
5. **THE PROOF's WRITE is off the landing** (the cartridge): a solo run's chunk goes once a second and a drop comes every 1.4–2.4 s — so the Firebase write (+
   the room's mirror it wakes) fell on exactly the landing's frame. Now six frames later (≈ 100 ms); at the run's end at once.
6. **THE TAP WATCH** (`ui/tapwatch.js`, the console): every drop ran its whole path — six `getComputedStyle`, a layout read, the area's text, a page-wide
   MutationObserver, `elementFromPoint` at the lift. `[data-play]` = no control: it returns at once.
7. The lane asks `document.fonts.check` once a style, not at every call.

**What was already right** (measured, left alone): the engine step, the instance writes, the uploads (only changed ranges), the shaders (warm frame), the rings + sparks
(the frame after), the number + tags (frames +2 / +3), no layout read in a frame; style / layout / paint a landing unchanged (`highrise-paint`: 1.8 layouts · 5.6 paints, both builds).

## THE LOOK — pixel by pixel (`tests/integration/highrise-tappix.mjs`, new)
Both builds on a VIRTUAL CLOCK (the same frame of the same run), no tolerance but the old build's own noise against itself (± 1–2 of 255 on a few glyph pixels: the GPU's
blur): 390 × 844 night + day × tier 2 · 1 · 0 — **60 / 60**; 430 × 932 tier 2 — 20 / 20; 375 × 667 tier 2 — 18 / 20 (the two: ≈ 50 px of the waiting "0", max 125 — and the old build against ITSELF
shows the same 125: the cold face landing late).

## GROUP 3 — LAB ONLY
Nothing needed one: every fix is invisible. The switches above are A / B controls for the phone.

## CALLS I MADE (yours to overrule)
1. A drop's proof chunk leaves ≈ 100 ms later than before (a match's rivals see a landing that much later; WATCH's own delay is 750 ms).
2. A live touch no longer sends a `click`: nothing in the game listened for one.
3. The test page's `&bot=1` still starts with one tap (the sound's unlock), then plays alone for 33 s and lets the fuse end it.

## SIZE
HIGH RISE 2,594 of 2,600 KB (before: 2,594 — the trace's code left the start bundle: ≈ − 8 KB, the fixes + their notes ≈ + 8) · the game alone 43 modules / 509 KB of 48 / 560.
THE BOOT: 310 / 310 modules as before (`tapwatch.js` + one line).

## OPEN FOR BEN
1. **YOUR iPHONE, in this order, ~30 s each, a screenshot of each end card** (a piece reads 0 or 1 ms a tap in Safari — the averages are the numbers):
   (1) https://neonspeakeasy.com/highrise-play?fps=2&look=day · (2) https://neonspeakeasy.com/highrise-play?fps=2&look=day&bot=1 (one tap starts it, then hands off) ·
   (3) https://neonspeakeasy.com/highrise-play?fps=2&look=day&touch=old · (4) https://neonspeakeasy.com/highrise-play?empty=1 — and TAP it like a run while it counts.
   How to read it: (1) ≈ 0–3 = done. (2) smooth + (1) hitchy = Safari's touch path — (4)'s HITCHES WITH A TAP then says how much of it is the bare phone's own.
   Both hitchy = our work: the worst piece names it; `&snd=0` (no drop sounds) tells the sound's share.
2. NOT PROVEN on a real iPhone: that fixes 3 + 4 are the "tap" stalls (they are the only work of ours in that gap; the box can not make an iPhone stall).
3. FOUND, NOT TOUCHED (a look change): on a COLD load of /highrise-play the lane's words (STREAK ×10, NEW BEST …) may be baked in the fallback face — the warm-up runs
   before Orbitron's file lands and nothing bakes them again. Both builds. In the app the faces are loaded long before. A one-line fix (wait for the face, bake again) — yes?

## TESTS — the final run
Local, the Beelink, this pass's own emulators + `DAILY_TEST=1 serve.mjs --emu`, one suite at a time, on the final code: unit 2,942 / 2,942 (zero-garbage incl.; new:
`tests/highrise-tapframe.test.mjs` 6 + the armed sounds in `audio-fixes`) · `e2e-highrise` 132 / 132 · `e2e-highrise-match` 72 / 72 · `e2e-highrise-daily` + `-b` (16) ALL GREEN · WebKit
`wk-highrise-pad` 36 / 36 · `highrise-play` 237 / 237 + `--measure` 33 / 33 · `highrise-tapframe --check` 12 / 12 · `highrise-tappix` 60 / 60 · smoke 27 / 27 · `sound-sync` 42 / 42 ·
`highrise-prewarm` 35 / 35 · `-place` 150 / 150 · `-spectate` 32 / 32 · `-paint` 13 / 13 · `-alloc` 12 / 12 (5.9 · 5.6 · match 11.2 KB / s; the old build 5.7 · 10.2 · 10.9) · harbor `dock` 7 / 7
(`tapwatch.js`). Not run: rules + `/api` (no rules or server file touched).
