# SIDEWAYS — THE STEERING HOTFIX (Dec 10 2026)

RE-PUBLISH: NO (database.rules.json not touched).

THE BUG (live, three players on iPhones — the owner, Justin, Bill): "steering is 100% broken — literally nothing"; Bill: broken one
evening, fine the next morning (timing-dependent). Since SIDEWAYS 7A (eae836ff, Dec 9) — its GHOST THUMB cure in `js/games/sideways/stage.js`
(THE INPUT). FREEFALL's drag got the same 7A cure and was checked too.

## THE SUSPECTS — what was proven

The tool: `tests/integration/kit/wk-touch.mjs` — Playwright's WebKit as an iPhone 13 (isMobile, hasTouch, DPR 3) with REAL multi-touch HOLDS.
Playwright's API only taps (`Input.dispatchTapEvent`); its WebKit build's protocol also carries `Input.dispatchTouchEvent` (touchStart /
touchMove / touchEnd / touchCancel with points), so the kit borrows the in-process raw touchscreen to send it: the engine's own touch events
AND the pointer events it makes from them. (Limit found: the protocol's touchEnd lists no stationary finger — `e.touches` comes out empty
even with another finger "down"; "the other thumb lifts first" is therefore fed as iOS's own lists, row B.)

1. **Real WebKit (desktop build) does NOT reproduce it.** Its order on a hold: `pointerdown` (canvas) → `touchstart` → `gotpointercapture`
   (the STAGE — the explicit capture replaced the implicit one before it was committed: no `lostpointercapture` at the canvas) →
   `pointermove`/`touchmove` → `pointerup` → `lostpointercapture` → `touchend`. 7A steers there: hold left, hold right, two thumbs, tap-tap.
   WebKit's shared `PointerCaptureController.cpp` agrees (an ancestor's `setPointerCapture` in a pointerdown listener fires no early
   `lostpointercapture`). iOS's touch dispatch is closed source (WebKitAdditions) — its order / timing is the difference.
2. **What 7A did with iOS-shaped deliveries** (fed to the page's own handlers on the live test page, a run in progress — every one drops a
   finger STILL ON THE GLASS: input 0, every slot empty, the run still on):
   - A (suspect 1): a `lostpointercapture` for the touch right after its pointerdown → 7A: a lift → no steering. FREEFALL: the drag dies too.
   - B (suspect 2): the `touchstart` BEFORE its `pointerdown`, and the newer thumb's `touchend` BEFORE its `pointerup` → the glass's count
     cuts the OLDER thumb (still held) → no steering.
   - C (suspect 2): a `touchstart` whose touch list does not hold the new finger yet / touch coordinates 60 px off the pointer's (the bars)
     → the pairing by position takes the identifier and the reconcile drops it at once → "literally nothing".
   - Suspect 3 (letGo at GO / every non-run state): NOT a cause — P6B already armed a run only at a new press (a thumb held across GO never
     steered in P6B either); a held thumb across the start: no drift, its lift arms, the next press steers (the real-touch row).
   Which of A / B / C a given iPhone met could not be seen off the phone — hence `?inputlog=1` (below).

## THE FIX — the SAFE VERSION (P6B's input + only what 7A got right)

`js/games/sideways/stage.js` THE INPUT:
- a thumb goes at ITS OWN `pointerup` / `pointercancel` · when the glass is EMPTY (`glass(e)`: a touchend / touchcancel with
  `e.touches.length === 0` → every touch thumb goes — 7A's ghost cure kept) · `letGo()` at every run's start + every state that is not a
  driven run (kept) · blur / hidden (as before).
- `lostpointercapture` lifts a mouse / pen only — never a touch.
- NOTHING by position or identifier, NOTHING on a touchstart (it is only prevented). `PTID` / `PX` / `PY` / `lastGlass` gone.
- all 4 taken → the OLDEST (kept).
- `?inputlog=1` (any page): the last 16 pointer / touch / capture events + the thumb table ON THE SCREEN, for an iPhone screenshot; off =
  nothing listens.

`js/games/freefall/stage.js` the drag: a lost capture lifts a mouse / pen only; the EMPTY glass ends the drag; 7A's "every finger new = the
old drag was a ghost" swap removed (`blocked` gone) — a ghost drag ends at the next empty glass.

## THE PROOF

| run | where | result |
| --- | --- | --- |
| `e2e-steer-touch.mjs` (NEW, WebKit iPhone 13, real touch) | the fix (:5196) | **13 / 13** (×3 runs; HOLD RIGHT needs a 2nd try each time — the seeded car crashes in the first: a crash RIGHTLY lets go, the pattern re-runs on a fresh run) |
| `e2e-steer-touch.mjs` | 7A's code (a HEAD worktree on :5197) | **9 / 13** — iOS A · B · C + FREEFALL iOS A red, every real-touch row green |
| `sideways-lab.mjs --only=thumb,input` (Chromium) | the fix | 26 / 26 (the thumb rows re-pinned: a touch's lost capture = no lift; a mouse's = a lift; a touch list naming fewer fingers drops none) |
| unit `node --test tests/*.test.mjs` | | 3,516 / 3,516 (`sideways-lab.test.mjs` + `freefall-play.test.mjs` pins on the new lines) |
| `e2e-sideways.mjs` FAST=1 (the cartridge, emulators) | | 34 / 34 — after fixing a STALE check: the podium's cause list knew only OFF THE ROAD / HIT A CAR; the bot's run ended MISSED THE JUMP (7A) → every cause in `logic.js` (+ BUSTED) |
| `e2e-freefall.mjs` FAST=1 | | 64 / 64 |
| `e2e-smoke.mjs` (Chromium + WebKit page loads, emulators) | | 36 / 36 |

WebKit is not in the cloud (no ~/wk): `e2e-steer-touch.mjs` SKIPS there (exit 0) — NOT added to the cloud's job (a new CI dependency + the
Linux WebKit's touch path untried, in an urgent one-push hotfix); it runs on the build machine before every SIDEWAYS / FREEFALL input push
(docs/testing.md).

## NOT DONE / NAMED
- The inbox's open city entries (THE SMOKE GLOW, NO RED IS EVER CARRIED — the harbor `street` + `wild` reds on f9aeea6e) are addressed to
  THE NEXT CITY PASS — not built here (this pass = the urgent hotfix). This push also deploys THE SMOKE FIX (f9aeea6e), which Vercel never
  deployed.
- THE LAB FEEDS EVERY PASS (lab-export at the start): skipped — an urgent input hotfix touches no lab item's art.
