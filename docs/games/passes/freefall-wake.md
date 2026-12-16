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

## GROUP 2 — THE TESTS, AND TWO OLDER REDS THEY FOUND

The first round after the fix: unit 3781 / 3781 · `freefall-play.mjs --wake` 10 / 10 · `e2e-freefall` 65 / 65 (its HOLD back with no frame:
tick 217 → 289 in 1.2 s) · `e2e-freefall-daily` ALL GREEN (THE PAUSE's way back with no frame: 47 frames asked for, none ran, tick 852 → 925)
· smoke 38 / 38 · `e2e-freefall-match` (FULL — the last passes ran `--fast`, which skips section 6, the 8-player match): every frameless scene
green (4: 14 / 14) but **section 6 red 2 of 3 runs** (146 / 147). NO RED IS EVER CARRIED — and it was red on the code BEFORE this pass too (a
worktree of 5985e737 on :5174, section 6 alone: 1 of 2 red, the same shape). Two causes, neither this pass's:

1. **THE LATE SHEET** (`js/vault/strip.js` — shared): the podium's slim cards on 3–4 phones carried a step line ~760 px tall — the podium scrolled
   +467 px (MORE BELOW; in match1's shot, a faint outline under the last card). `vault/sheet.js#vaultSheet` stops waiting at 2.5 s: with eight
   browsers on one machine (or a slow phone line) the cards painted before `css/vault.css` applied, each plate laid unstyled, and the sheet's
   arrival changes the PLATE — never the STRIP that THE ONE OBSERVER (THE HARDENING PASS) watches — so nothing laid it again. **Fix:** the
   sheet's own `load` (any loader's, captured at the document) lays every slim card once more. **Proof:** `ffend-preview.html?mode=match&n=8&latesheet=1`
   (the cards painted with no sheet, `window.__lateSheet()` brings it): the old code 719 px steps + the podium +440 px AFTER the sheet; the new
   60 px + 0 (twice) — now a check in `freefall-play.mjs --wake` + `tests/vault-late-sheet.test.mjs`. docs/vault.md "THE LATE SHEET".
2. **A RE-SCORE OF NOTHING** (`js/games/freefall/view.js#scoredNow`): one phone's podium read "DEADLOCK · SHARED VICTORY" over an EMPTY board —
   the phone re-scored its podium (the room had waited on a live run — FIX B's S1) from a mirror holding none of the nodes, and scored
   everyone nothing. **Fix:** no nodes in the mirror → the host's own podium (`hasNodes`). Pinned in `tests/freefall-fixb.test.mjs`. HIGH RISE +
   JAYWALK carry the same `runsNow() || {}` — left to their passes (the inbox).

The check itself: its fixed 900 ms read raced the cards settling — it now waits for every podium to settle (≤ 8 s; the time noted; one that
still scrolls is red) and DIAG lines name any podium that scrolls or lacks its rows (the blocks, the elements below the fold).

The second round found three more reds, each older than this pass, each fixed at its cause:

3. **THE 'red' HAND WITH NO RED** (`stage.js#autoTurn` — the checks' own hand, `hook.auto`): BOB "onto the red" went out by THE DARKNESS
   (section 1). ~9 % of floors 10–20 have NO red slice (400 seeds); there `gapTurn(RED)` had nothing to turn to and a ball on safe ground
   bounced until the dark came. Now 'red' on a floor with no red takes the GAP down (`hasKind`). Only the checks set `auto`.
4. **THE PAUSE CUT's FLOOR** (`e2e-freefall.mjs` 6b): "CUT at the pause" was checked as `floor ≤ held + 1` — but THE JUDGE's rule is "cut there,
   then the tower stands still and the run ends where the rules end it": on one seed the still ball fell through three aligned gaps (floor 4 →
   7 in 27 ticks — checked on the emulator's node). The check now asserts the property itself: the cut's tick ≤ the pause's own tick.
5. **THE GLOBAL TOP 10** (`e2e-freefall.mjs`, the solo podium): `rows <= 3` was F5B's TOP 3; the owner made it GLOBAL TOP 10 on Nov 29
   (`ui/end-board.js#TOP_GLOBAL`) — it held only while the emulator's board had ≤ 3 counted players. Now ≤ 10, the podium never scrolling.

And one red of my own, caught the same round: replacing the 900 ms read with "wait until nothing scrolls" read BOB's podium 7 ms in, before
its board had painted — SETTLED is now "every board's 3 rows in AND no scroll". A run-lock mark left from 10:51 am (pid 8332, gone) held the
harbor groups for 30 min (THE ONE-RUN LOCK trusted it — within its 6 h age); removed, the groups run after.

THE FINAL ROUND (the code as pushed): see "THE FINAL ROUND" below.

## THE FINAL ROUND (the code as pushed — the emulators + `scripts/serve.mjs --emu` / `DAILY_TEST=1 … 5177 --emu`, both restarted for the new boot bundle)

| suite | result |
| --- | --- |
| unit (`node tests/unit.mjs`) | 3782 / 3782 (THE PER-GAME BUDGET: FREEFALL 620.35 KB over its 620 line at first — this pass's own comments, trimmed to pointers here: 618.38 KB, the line unchanged) |
| `e2e-freefall-match.mjs` FULL (A + B + D + E) × 3 | **147 / 147 · 147 / 147 · 147 / 147** — 4 (a2): tick 730 → 907 / 709 → 888 / 706 → 881 over 3 s with no frame (~180 on the clock), chunks 17 → 22 / 13 → 18 / 15 → 20 · 4 (c): OUT 0.00 s after the show, no frame · 6: the podiums settled 1 / 173 / 189 ms after the read |
| `e2e-freefall.mjs` | 65 / 65 (the HOLD back with no frame: tick 219 → 292 in 1.2 s · the pause cut at tick 245 = the pause's tick) |
| `e2e-freefall-daily.mjs` | ALL GREEN (THE PAUSE's way back, its 3 · 2 · 1 and the fall with no frame drawn) |
| `freefall-play.mjs --wake` | 11 / 11 (the bot match + solo with no frame · THE LATE SHEET: steps 1016 → 60 px, +1228 → 0 px) |
| `e2e-smoke.mjs` (every playable game + THE PAGES LOAD) | 38 / 38 |
| harbor `ONLY=platefit,cardfit,stripfit` (the slim card — `vault/strip.js` is shared) | 31 / 31 |
| `?fps=2` bot match, 30 s, before → after | 60 fps · HITCH 0 · worst 18 ms → 60 fps · HITCH 0 · worst 18 ms (1 timer step — the page's first frames) |

Logs: `Downloads\NEON\freefall-wake\logs\` (chain*.log name each run's file). RE-PUBLISH the rules: **NO** (no rules change).

Commits: 7824ff2f (Step 0) · 0c65df8a (Group 0 — the reproduction) · 6b128a1f (Group 1 — the fix) · 9172ceb5 (the preload line + docs) ·
c3383931 (Group 2 — THE LATE SHEET + the re-score of nothing) · cc2e750e (Group 2 (2) — the checks' hand + two stale checks + the comments) ·
the tagged docs commit. Inbox: ✓ DONE marks + OPEN FOR BEN + a TO HIGH RISE + JAYWALK entry (their `scoredNow` does the same). Servers: this
pass's emulators + both `serve.mjs --emu` stopped at the end (Ben's :5190 preview server left running).

**THE CLOUD (53416810):** `tests` — unit + whole-match simulations 1–5 / 5 **green**; **rules + /api + smoke RED**: rules, /api and every
server suite green, THE PAGES LOAD green, the smoke's seven games watched green, then after SIDEWAYS the GUEST never left its no-WebGL game
screen for the room (15 s — e2e-smoke.mjs:220; the host did). The job's first red in 40 runs; not reproduced locally (smoke 38 / 38 twice, with
WebGL). Not fixed in this pass — left OPEN as the next pass's GROUP 0 with its evidence (the inbox; `Downloads\NEON\freefall-wake\cloud-shots\`).
`deploy-watch` green (deployed) · `harbor` skipped (a ci push).
