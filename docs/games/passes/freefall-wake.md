# FREEFALL — THE WAKE WITHOUT FRAMES (Dec 16 2026)

The brief: the inbox's "Dec 16 — TO THE NEXT FREEFALL PASS — A MATCH PAGE THAT GETS NO FRAMES NEVER ENDS ITS RUN" (left open by THE TWO
REDS + THE CAP, `docs/games/passes/freefall-reds-cap.md`; THE LID PASS's evidence, `docs/harbor/passes/lid.md` — its logs
`Downloads\NEON\lid\logs\diag-g3new.log` + `diag-g3new2.log`). The owner's decision: `docs/games/plan.md` "FREEFALL — THE WAKE WITHOUT FRAMES
(Dec 16)". The rule itself: `docs/freefall.md` "THE WAKE WITHOUT FRAMES".

## THE CAUSE

`stage.js#frame` (requestAnimationFrame) was the ONLY thing that moved a run: the clock's tick, `stepTo`, the events, the proof's chunks
(`o.onFrame` → `view.js#flush`), the END (`o.onOver` → `e`) and the end card. THE LID PASS froze a guest's FREEFALL MATCH page by CDP and
resumed it: the page was on screen but drew NO frame for ~20 s (GL frames 497 → 497) — a Chromebook does this after its lid opens; an iPhone
can on an unlock. The run stayed `live` with its tick stuck (393 → 393), never OUT, never wrote `e`: the room waited IDLE_OUT + DROP_WAIT
(93 s) and THE RUN HOLD kept the phone in a room the sweep had deleted. S15's re-anchor (`show()` → `o.matchT0`) was right but had nothing to
re-anchor until a frame came. The solo HOLD's 3 · 2 · 1 and the daily's pause count end in the same loop — a frameless wake left them PAUSED.

## GROUP 0 — REPRODUCED (red on the code before)

`tests/integration/kit/frames.mjs` — `holdFrames(page, on)`: a GATE on every animation frame (the gate goes in first and three real frames
are let through, so the frame a loop had ALREADY asked for is gated too — the first try, a plain swap of `requestAnimationFrame`, let that
one frame run and the 10 s lock's OUT slipped through on it). The scenes:

| where | the scene | before (7824ff2f) |
| --- | --- | --- |
| `e2e-freefall-match.mjs` 4 (a2) | CHARLIE's page on screen, no frame for 3 s, his own hand playing | **RED** — tick 726 → 727 (~181 on the clock), floor 8 → 8, chunks 17 → 17 |
| `e2e-freefall-match.mjs` 4 (c) | a 10 s lock on safe ground, back with no frame | **RED** — the end never shown (`out` false); with the first helper the OUT itself came only from the one leaked frame |
| `freefall-play.mjs --wake` (1) | the test page's bot match, no frame for 3 s | **RED** — tick 166 → 166 |
| `freefall-play.mjs --wake` (1b) | 10 s hidden on safe ground, back with no frame | **RED** — not OUT 3.78 s after the show |
| `freefall-play.mjs --wake` (2) | solo: the HOLD's way back with no frame | **RED** — the 3 · 2 · 1 never ended (tick 164 → 164) |
| `e2e-freefall.mjs` 6 | the cartridge's HOLD (the server's stamp), back with no frame | (the same loop — green after) |
| `e2e-freefall-daily.mjs` | THE PAUSE's way back (leg 1, its 3 · 2 · 1 on the cover), no frame until the try is live again | (the same loop — green after) |

Logs: `Downloads\NEON\freefall-wake\logs\match-before.log` (part A, 104 / 106) · `play-wake-before.log` (3 of 10 red).

## GROUP 1 — THE FIX (`js/games/freefall/stage.js`, view + timing only)

- **`advance(now)`** = the run's whole step, lifted out of `frame` unchanged: the hold's count, the moves owed, `settle` + `stepTo`, the
  events (moments, sounds, the scene's `feed`), `handOn`, `o.onFrame` (the chunks), `o.onOver` (`e`), `showEnd`. `frame` = `advance` + the
  picture. **`matchStep`** = the match's rivals + the watched run + the rail's rows (was inline in `frame`) — run by both.
- **`wakeTick`** — a `setInterval` every `WAKE_EVERY_MS` (125 ms) while the page is visible: when no frame came for `NOFRAME_MS` (250 ms)
  it runs `catchUp()` (= `advance` + `matchStep`). Started at mount + on `visibilitychange` → visible, stopped on hidden + `destroy` + `stop`.
  While frames come it does nothing but one subtraction. A gap past `NOFRAME_LONG_MS` (1 s) zeroes `last`: the first frame after it is not
  a HITCH (the SPIKE RULE never steps a tier down for a page that simply had no frames).
- **`show()`** (+ `pageshow`, `focus`) runs `catchUp()` at once — after S15's re-anchor and the hold's `startCount` — so a slept run that the
  clock says is OUT is OUT at that moment, before any frame.
- **ONE last stepped tick:** the engine's own `run.t` (`stepTo` / `settle` never step a tick twice or go back); the frame's tick and the
  timer's can differ by a vsync — `keyTick` (the arrow keys) now only goes forward, so a frame stamped a moment before the timer's step never
  counts an arrow key's tick twice. `autoTick` (the checks' hand) is a rate, harmless either way.
- **Unchanged:** the zero-DOM-change rule (the timer runs the frame's own step — the screen-reader line + the HUD's change functions stay
  in the picture half), no write beyond what the engine sends, the rules / the judge / REPLAY = LIVE. `tests/freefall-play.test.mjs`: ZERO
  GARBAGE IN PLAY covers `advance` · `matchStep` · `catchUp` · `wakeTick`; the pins for the wiring.

## GROUP 2 — THE TESTS (after)

(filled at the end of the pass — below)
