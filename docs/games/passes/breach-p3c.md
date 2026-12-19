# BREACH — P3c POLISH + THE PLAYTEST LINK (Dec 19) — the pass log

The owner's decisions: `docs/games/plan.md` "BREACH — P3c POLISH + THE PLAYTEST LINK". The game's doc: `docs/breach.md`. Built on the
Beelink; the three inbox entries TO THE NEXT BREACH PASS (the red lamp breathes · the carved eye cut off + the button slot · the engravings
run on plasma) are this pass's.

## STEP 0
The owner's seven decisions appended to `docs/games/plan.md` (3ddf3373). The card lab's export (`scripts/lab-export.mjs` from the live
site): no open FIX mark.

## GROUP 1 — THE FRAMING + THE BUTTON SLOT (83cf292d)
- **THE BOX from the master's TOP** (`frames.js` box h 20.93, cy 0.365 — the same in `br_pack.py`'s template): the carved eye's box starts
  at the master's row 0; the open lids at row 33 (measured: the eye frames change the picture from row 33 to 400; eye-glow's faint amber
  from row 5). `fit.js#fitOf` fits the box inside the VISIBLE band — the window less `env(safe-area-inset-top / -bottom)` (the home-screen
  app's status bar + home bar lie over the page), read at a resize through a probe's computed padding (never a layout read) — and second,
  where it can, keeps the master over the whole window.
- Measured (css px of wall over the open lids · a key's width · the machine's share of the width):

  | view | 375 | 390 | 402 | 430 |
  | --- | --- | --- | --- | --- |
  | Safari WITH its bars (548 · 650 · 690 · 746 tall) | 6.6 · 74 · 66 % | 7.9 · 88 · 75 % | 8.3 · 93 · 77 % | 9.0 · 101 · 78 % |
  | full screen (667 · 844 · 874 · 932) | 8.1 · 90 · 80 % | 10.0 · 111 · 95 % | 10.3 · 114 · 95 % | 11.0 · 122 · 95 % |
  | the home-screen app (status bar 47 / 62 / 59, home bar 34) | — | 9.2 under the bar · 103 · 88 % | 9.4 · 105 · 87 % | 10.1 · 113 · 88 % |

  In Safari the machine is 92–93 % of P3b's size (the price of the whole eye); full screen is unchanged (width-bound).
- The top fade over the master's edge: 3.5 % → 1.2 % (only the air over the eye).
- **NO BUTTON BAND:** the dashed "P4 · THE DAILY BUTTONS" slot is gone (the element, its sheet, THE LOCKED SCREEN's move up). P4's hook:
  `fit.js#underKeys(fit, F, vh, inset)` = the band from the keys' collars to the visible bottom — 19–23 px in Safari with its bars, 48–55 px
  full screen, 23–26 px in the app. Shorter than a 44 px button: P4's buttons lie over the machine's dark foot too (the keys are dead on
  THE LOCKED SCREEN).

## GROUP 2 — THE LAMP + THE PLASMA (e5337059)
- **THE RED LAMP BREATHES** (`room.js#LAMP` + css `br-rm-lamp`): the dome measured on the master (bright red pixels: centre 1457, 422,
  radius ~23). The rendered lit dome is covered by its own glass UNLIT (a dark dome + a glint — `.br-rm-lamp-off`) and the glow laid over
  it (the dome lit + a red halo 3.7 × the dome on the metal): one 2.5 s `ease-in-out` breath, keyframes 0 → 1 → 0 — never a step. Over the
  shade. (Nothing in P3b's code animated the lamp itself: the only steps it took were the brown-out's flicker between rounds from LAYER 10
  and the tube's own flicker beside it — what read as a blink is not pinned down; whatever it was, the lamp now lies over the shade and
  only breathes.) Reduced motion: a steady 0.6.
- **THE PLASMA** (`plasma.js`, WebGL): the mask = the rendered lit signs (P3b's `sign-*.webp`: brightness × alpha), a CORE + a BLOOM
  texture, a channel per pair; the keys' glass + the tube's glass cut out of both. The field: the owner's five colours cycling along the
  grooves (a phase that travels across the carvings + a soft swirl), integrated time (a new speed never jumps it). REAL vs MADE IN CODE:
  the grooves' shapes are the render's; every colour, the flow, the bloom and the surge are code (no re-render — the picture is FINAL).
- **A LIT KEY THE BRIGHTEST — measured at 390 × 844** (`--only p3c`'s pressed-key + playback shots; by VALUE = the brightest channel,
  since luminance undersells the purple key's blaze): the first draft's white-hot cores reached 1.0 in every sign (over the pressed key's
  0.73 p95). Fixed: the core peaks at the stage's gain (0.5 / 0.57 / 0.63 / 0.7), the bloom fills ROUND the core (× (1 − core)), less
  white in the core. Now, LAYER 13 — in the playback: every sign p95 0.50–0.62 vs the lit key 0.86 (mean 0.64 vs ≤ 0.25); a key pressed
  (the plasma at full): the signs 0.57–0.76 vs the pressed key's 0.73 (its sink shade on it), mean 0.52 vs ≤ 0.26.
- **FAIR**: the surge first ran 2.3 s — the eye can open WITH the line (1.8 s before the first key: the LAYER jump, a reload's next round)
  and the surge would have overlapped the playback. Its length now follows the time the room gives (`surgeLen`), over 150 ms before the
  code plays (the E2E: the speed at the first key = the line's last).
- **MEASURED 60 fps** at THE DEEPEST STAGE (LAYER 14 → 15, 390 × 844 @3x, the CPU slowed 4 ×): p95 16.7 ms, 2 of 1,076 frames over 25 ms,
  Layout 0, image decodes 0, full quality; LAYERS 01–04: p95 16.7 ms.
- The E2E `--only plasma`: 15 / 15 (alive, the mask off every glass at 81 points each, 02 dark, 03 the first pair, 08 brighter + faster,
  dimmed × 0.70 in the playback + back for your turn, the surge as the eye opens + over before the code, the lamp's breath over the shade,
  reduced motion). Budget: code 98 → 116 KB (plasma.js — named).

## GROUP 3 — THE PLAYTEST LINK (7b55c4d6)
- `breach-test.html` (`<html data-page="test">`, noindex nofollow, linked from nowhere) → `playtest.js` (THE ONE FLAG `PLAYTEST_OPEN`; off
  = a plain CLOSED screen, nothing of the game fetched) → `lab.js` in its PLAYTEST mode — the same file the lab runs, so the rules can never
  drift (15 layers, the 5 s tap clock, the 150 ms grace, one life, one return, the sound, the room, the plasma).
- Nothing of the lab's (no TUNE panel at all, no NEW CODE, no WIN NOW, no LAYER jump in the debug hook, no file picker), NOTHING SAVED
  (`LOCAL` null — not one localStorage read or write; only `breach-test-run` in this tab's sessionStorage for THE ONE FREE RETURN), a
  `PLAYTEST` mark in the corner always.
- A loss → the same ACCESS DENIED → THE RESULT on the glass (`screen.js#testLayout`, red: PLAYTEST · LAYER NN · NN POINTS) + PLAY AGAIN
  (a DOM button in the glass's lower band — 48 px tap area). A full crack → ACCESS GRANTED → green ACCESS GRANTED · 100 POINTS · A FILE
  WOULD UNLOCK HERE — `fileFor` is never called (the E2E watches every request: no `file-*.webp`, ever).
- Found + fixed while building: a SECOND refresh mid-run lost the result — the lab keeps its result in localStorage, the playtest keeps
  none, so the replayed (ended) run was thrown away for a fresh terminal. The playtest now gives an ended run's result back from its own
  events (this tab only) until PLAY AGAIN.
- `tests/integration/breach-test.mjs`: 32 / 32 — PAGE (the real rules, nothing of the lab's) · LOSS (the result, PLAY AGAIN, dead keys,
  unlimited: three runs) · RETURN (resume once, the second = LOCKED OUT → the result, again after a refresh, fresh after PLAY AGAIN) ·
  CRACK (the WHOLE 150-tap code in 2.1 min → the full-crack result, no file screen, no file request) · CLOSED (the module served with the
  flag off). Every group: localStorage empty (the test kit's own two seeded keys aside), zero server calls. Budget: code 116 → 120 KB.

## GROUP 4 — CHECK, DOCS, PUSH
- **THE FRESH-EYES REVIEW** (one reviewer, the three commits read cold) — fixed:
  1. PLAY AGAIN's 48 px tap area was CLIPPED to the button (`overflow: hidden` on it): 24–35 px on every phone. Removed; the E2E now
     proves the hit area by `elementFromPoint` ±21 px round its middle.
  2. The safe area was never read at FIRST load (the probe was read before the stage was in the document — a detached element has no
     computed padding): the home-screen app's status bar was ignored until a resize. `layout()` runs again once the stage is attached.
  3. The plasma STEPPED darker as a full crack turned into the result (and in the lab after CLOSE FILE): `enterLocked` re-set a room that
     was already full (`set` snaps the plasma to the stage's gain). A full room is no longer re-set.
  4. The flow's clock in `mediump` = 16 bits on an iPhone: past ~512 s (long sessions, a result left open) the colours would judder. The
     shader runs in `highp` where the phone has it.
  5. The shader wrote alpha below its colour under premultiplied alpha (the spec leaves that undefined): now alpha = the brightest channel
     (valid). Re-measured at 390 × 844: in the playback every sign p95 ≤ 0.57 vs the lit key 0.86; a key pressed at the deepest stage, every
     sign p95 ≤ 0.71 vs the pressed key's 0.73 — the lit key the brightest in both.
  6. sessionStorage read unguarded (site data blocked = the playtest would not start): guarded like `LOCAL` (`SESSION`).
  7. Reduced motion redrew an unchanging picture every frame: skipped while still + settled. The docs' fade times + "PLAY AGAIN = a new run"
     corrected; the TUNE comment.
  - Left, named: `?seed=N` / `?keys` and `window.__breachLab.state()` (the whole code) work on /breach-test — harmless for a playtest, NOT
    for P4's daily (P4 builds its own page). A tall narrow DESKTOP window (e.g. 800 × 2000) can not be covered by the master: its top edge
    shows with only the 1.2 % fade. The PLAYTEST corner mark (≈ 8–95 × 8–30 px) lies over the wall at the left of the eye's box — the shots
    show no carving under it.
- **THE FINAL LOCAL RUN** (the Beelink, quiet, my own servers: `serve.mjs` :5197 + fresh emulators + `serve.mjs --emu` :5198): unit
  3,951 / 3,951 · the lab's E2E — every group 216 checks (the first full run: 211 / 216 — the ROOM group still read the green sign
  pictures, which the plasma hides by design, and the band check compared the hook with the keys' GLASS; both checks fixed, ROOM 58 / 58 +
  ENDINGS 22 / 22 re-run) · PERF: LAYERS 01–04 p95 16.7 ms, THE DEEPEST STAGE p95 16.8 ms, Layout 0, image decodes 0, full quality ·
  PLASMA 15 / 15 · /breach-test's E2E 33 / 33 · the sound 29 / 29 · THE PAGES LOAD /breach-lab + /breach-test, Chromium + WebKit ·
  smoke 42 / 42.
- **THE PICTURES** (`Downloads\NEON\breach-shots\p3c\`): `<w>-safari-*` / `<w>-full-*` at 390 / 402 / 430 — eye-closed-idle,
  eye-open-layer14, lamp-bright / lamp-dark, plasma-04 / 08 / 13 (code-playing · your-turn · 13's surge + key-pressed), locked-loss-no-slot ·
  `playtest\` — loss-result-<w>-<view> (375 × 548 too), crack-2-result-<w>-<view>, closed-390 · `breach-p3c-390.webm` (the stages by the
  LAYER jump: the plasma waking pair by pair, the lamp breathing, the eye opening, a loss) · `g1\` the nine SIZES.
- **THE PUSH**: ONE tagged push (47559db1) — the cloud GREEN (tests run 50529405778; harbor skipped — not a city pass); LIVE checked with
  static GETs only: `/breach-test` + `/breach-lab` 200 with this build (`playtest.js`, `plasma.js` served). Every server this pass started
  (serve.mjs :5197 + :5198 --emu, the emulators) STOPPED; the owner's preview server (:5190) left running. RE-PUBLISH: NO.
- **The inbox**: the three entries TO THE NEXT BREACH PASS done (83cf292d · e5337059); the four TO BREACH P4 left OPEN; the Dec 19 1:58 pm
  entry is TO THE NEXT CITY PASS (not BREACH's) — left open.
