# SIDEWAYS — THE QUICK-TAPS HOTFIX (Dec 11 2026 — before the daily's go-live, Mon Dec 14 4 am ET)

RE-PUBLISH: NO (database.rules.json not touched). NO rule change: the engine (`engine.js`), the judge (`proof.js`) and the rule set (v12)
are untouched — every existing run replays through the same code, identical.

THE REPORT (Bill, the top player, iPhone, Dec 11, after THE STEERING HOTFIX aecb5aa7): "still getting an occasional steering issue where it
doesn't register, especially with a lot of immediate lefts and rights… not sure if that's a glitch or just where I'm touching the screen".
THE STEERING HOTFIX proved holds, two thumbs and the 7A ghost — never FAST ALTERNATION.

## THE CAUSE (proven on WebKit with real touch — the page's own event log + the engine's own input log)

**The stage read the thumbs ONCE A FRAME.** Every engine tick in a frame got the input AS IT WAS at that frame (`tick(R, inputNow())` in the
lab's loop and in the clocked catch-up). Two ways a real press never reached the engine:

1. **A press + its lift between two frames** — a quick tap in a slow frame, or a tap shorter than one tick. The event log (real touch,
   the old stage):
   - a tap back to back: `pointerdown @41108 ms · tick 110` → `pointerup @41109 ms · tick 110` → the engine's log: **0 changes** (6 of 6 lost);
   - a 45 ms tap during a 90 ms main-thread stall: `pointerdown @45157 · tick 111` → `pointerup @45158 · tick 111` (both delivered after
     the stall, 1 ms apart) → **0 changes**. On a phone a frame that long is a GC, a texture upload, a busy WebGL frame — "occasional".
2. **THE THUMB cap DROPPED a short tap.** The cap (rule set v9+, `TUNE.thumb` 20 changes in any 60 ticks — the judge's `THUMB.max`)
   skipped a change "until the next tick" — but the next tick read the glass again: a tap held back by the cap and lifted before the cap's
   second freed up was GONE. Alternating taps WITH A LIFT between cost 2 changes each, so 10 taps a second already sits on the cap:
   15 a second → 8 of 12 presses turned the car; a 24-tap burst at 15 a second → 18 of 24.

**Ruled out (proven):** the cancels (a `touchcancel` / `pointercancel` lets go of ONLY the finger it names — the hotfix's EMPTY GLASS rule
holds: three iOS-shaped cases steer before AND after); the double-tap (the same spot L L L at 8 a second: every press turned; the stage and its
canvas are `touch-action: none`, every overlay over a run is `pointer-events: none` — a 12 × 18 grid of the screen below the top bar lands on
the stage); the side split (a thumb's side is read once, at its press — sliding across the middle never flips a held thumb). Where Bill
touches the screen is not it.

## THE FIX — THE PRESS QUEUE (`js/games/sideways/stage.js`, THE INPUT)

THE RULE: **EVERY PRESS THE PLAYER MAKES TURNS THE CAR — at least one tick, in order, never dropped.**
- Every change of the input is queued IN ORDER the moment its event lands (`noteIn()` — pointerdown / up / cancel, the empty glass, a
  mouse's lost capture, the keys, the pad).
- Each tick takes the queue's HEAD (`nextIn()`) and lets it go only once the ENGINE took it (`tookIn()` — `K.inp === v`): a change the cap
  holds back WAITS for the next tick, never vanishes. Nothing queued = the glass as it is (what every handler already queued).
- A lift still in the queue between two DIFFERENT sides goes (L → R straight — a lift is no press, and the cap keeps its room); a re-press of
  the SAME side keeps its lift (L · 0 · L — two presses).
- `letGo()` (every run's start, every state that is not a driven run, blur / hidden) empties the queue.
- The engine + the judge: untouched. The cap is the rule set's; a held-back press is logged at the tick the engine really takes it, so the
  judge's THUMB check and THE CLOCK both see an honest log.
- FREEFALL: its drag turns the ring PER `pointermove` (each coalesced sample, at its own time) — it never sampled once a frame. Checked against
  the same cancels (below).

## THE INPUT LOG ON THE OUT CARD (`?inputlog=1`)

No longer over the road: it RECORDS QUIETLY through the run (no page writes while you drive) and shows ONLY once the run is over — the lab's
OUT card, the test page's / the cartridge's / the daily's end screen — in ONE phone screen (45 lines, 4 → 552 px of 664 at 390; no line
cut — the row checks `scrollWidth`):
`PRESSES n · CHANGES n · CAP WAITS n (longest k)` · `CANCELS n pointer · n touch · MERGED n · QUEUE n` · `THUMBS …` · then the last 40
events: seconds since GO · the event (PD / PU / PC! · TS / TE / TC! · gc / lc · pm / tm ×n) · its pointer + side / its touches · after it:
the thumbs (`10L*` = pointer 10 on the left, the newest), the input, `q` presses waiting, `k` the engine's tick. Shots:
`Downloads\NEON\sideways-hotfix-quick-taps\shots-2\` (390 end screen + lab OUT card, 430 end screen).

## THE PROOF — before / after (`tests/integration/e2e-steer-touch.mjs`, Playwright WebKit as an iPhone 13, iOS 18.1 UA, real touch)

BEFORE = the same suite against a worktree of 9a0f8b17 (the live code) · AFTER = this pass. "turned" = presses that became their own
change TO their side in the engine's log, in order.

| pattern | before | after |
| --- | --- | --- |
| alternating L / R 6 a second, a gap between | 12 / 12 | 12 / 12 |
| alternating L / R 10 a second, a gap between | 12 / 12 | 12 / 12 |
| alternating L / R **15 a second**, a gap between | **8 / 12** | 12 / 12 |
| alternating 6 · 10 · 15 a second, OVERLAPPING (iOS-shaped lists) | 12 · 12 · 12 | 12 · 12 · 12 |
| ONE finger L-R-L-R, the same two spots, 8 a second | 12 / 12 | 12 / 12 |
| the SAME spot again and again (L L L L), 8 a second | 6 / 6 | 6 / 6 |
| a tap **shorter than one tick** ×6 | **0 / 6** | 6 / 6 |
| a **burst over THE THUMB cap** — 24 taps at 15 a second | **18 / 24** | 24 / 24 |
| a 45 ms tap inside a **90 ms slow frame** ×2 | **1 / 2** (0 / 2 in the repro) | 2 / 2 |
| iOS: a touchcancel of the newer thumb mid-hold | steers | steers |
| iOS: a touchcancel right after a fresh touchstart | steers | steers |
| iOS: a pointercancel with no touchcancel | steers | steers |
| THE GLASS (the stage under every thumb, touch-action none) | ✓ | ✓ |
| THE DAILY TRY: quick taps (8 alternating + 4 under a tick) | — | every press made on the road |
| FREEFALL: a second finger's touchcancel / a cancel after a fresh touchstart / a pointercancel alone — the drag goes on | — | ✓ ✓ ✓ |

The whole suite: BEFORE 28 / 32 (the four bold rows) · AFTER 32 / 32 → the final run 51 / 51 with the daily try (`--daily`) and THE
INPUT LOG rows (logs: `Downloads\NEON\sideways-hotfix-quick-taps\steer-touch-before.log` + `steer-touch-after.log`).
(The harness's limit, kept from THE STEERING HOTFIX: the protocol's `touchEnd` can't name a finger that stays, and its `touchStart`
re-presses every held finger — so OVERLAP is fed as iOS's own lists; real touch drives every non-overlapping row.)

## CALLS MADE (overrule any)
- The cap stays the rule set's (20 changes a second — a rules change would be a new rule set + a fresh board): past it a press WAITS its
  turn, in order. Measured (the final run): 6 and 10 taps a second never wait (10 a second: 1 tick once); 15 a second with a lift between
  each: one press waited 20 ticks (0.33 s), the queued lifts between sides merged; the 24-tap burst at 15 a second: 34 ticks of waiting in
  all, the longest 19 (0.32 s), 10 lifts merged — every press turned the car, in order. Overlapping thumbs (no lift between) never meet it.
- The input log covers the top of the end screen while it shows (it is the debug link — the buttons under it still answer).

## FILES
`js/games/sideways/stage.js` (THE PRESS QUEUE · THE INPUT LOG · `inputStats()`) · `tests/integration/e2e-steer-touch.mjs` (QUICK TAPS ·
THE INPUT LOG · FREEFALL's cancels · THE DAILY's quick taps; `--shots <dir>`) · `tests/sideways-lab.test.mjs` + `tests/sideways-fx.test.mjs`
(the source rows: a tick reads the queue, never the glass) · `docs/sideways.md` · `docs/testing.md` · ROADMAP.md · CLAUDE.md (one line).
