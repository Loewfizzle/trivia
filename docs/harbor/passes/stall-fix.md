# THE STALL FIX PASS (Dec 11 2026) — a city pass

The F-22 red pinned · the school Chromebook's stall after the reveal · the finer slim-card stills (+ the snap). Commits: Group 0 `6ee51d51`,
Group 1 `384d1537`, Group 2 + the docs: this pass's later commits (the final one tagged for the harbor run). RE-PUBLISH: NO (no rules change).

## START
- THE ADD-ON INBOX: one OPEN entry for this pass — "Dec 11 7:45 am — TO THE NEXT CITY PASS — A ChromeOS STALL RIGHT AFTER THE REVEAL" (Group 1).
- THE LAB FEEDS EVERY PASS: `scripts/lab-export.mjs https://www.neonspeakeasy.com` — 236 marks, no FIX mark left open (nothing to build).
- NO RED IS EVER CARRIED: the cloud's latest runs green (tests + deploy-watch on 5d5a2c02; the last harbor run, 6e134670, green). The one red
  carried in from THE TWO GIFTS PASS's OPEN FOR BEN (the one-off SG-F22 100) = Group 0. Two more local reds found on the way (the perf group's
  pacing loop) — fixed in Group 1, below.

## GROUP 0 — THE ONE-OFF SG-F22 100, PINNED
THE TWO GIFTS PASS saw THE STRIP MATCH's full moving run at 330 read card-sg-f22 = 100 (limit 9) once — every other card in that run within
0.1–1.3 of a green run; its guess "the F-22's model loads late under 82 cards" was never proven.
- **Reproduced?** Not by repetition: three full 330 runs = 4.2 each; with the CPU throttled 4× and 6× (`strip-match.mjs --cpu N`, new — the
  throttle set once the page is in; throttled from the start it never reaches its network idle) = 4.2 / 4.1.
- **The model is NOT the cause** (measured by blocking each asset outright, `--only card-sg-f22`): no model (`f22-hero.webp`) → 6.7; no
  `f22.json` → 6.6 — the effect keeps its still until its art is in (fx/renderer.js ART_WAIT), then draws without the jets: within the limit.
  No strip still (`card-sg-f22-w*`) → 79.3; a blank live canvas → 78.5.
- **What 100 is:** the live F-22's own mean luminance on the test's grid is 111.7; the page's background (#05060f) reads ~6. 100 = ONE of the two
  shots came back as the page's background — UNRASTERED, no plate, no material. Each was its own element capture through puppeteer 24's default
  `captureBeyondViewport: true` (a re-sized, re-rastered capture) on a page running ~80 live canvases (every strip started stays live).
- **The fix (the harness, deterministic):** `strip-match.mjs` — the material's own pictures DECODED first (every background URL of the material
  + its ::before / ::after, `img.decode()`; never a wall-clock settle), two painted frames, then ONE in-viewport capture of the pair
  (`captureBeyondViewport: false`, the clip in the document's coordinates) cut into the material + the held live frame — the SAME rastered
  frame for both. `card-swap.mjs`'s shots in-viewport too (its numbers unchanged: FLAME 30 89.4 · NO QUARTER 44.6 … byte for byte).
- **After:** full runs 330 (twice) / 402 / 430 moving + 330 / 402 / 430 still + 330 at 4× CPU — 0 over; card-sg-f22 4.2 / 4.2 / 3.9 / 4 / 4.2.
  (The old capture under 4× had also put card-dev-source at 9.5 — gone with it.)

## GROUP 1 — THE SCHOOL CHROMEBOOK STALL (the inbox, Dec 11 7:45 am)
The row: ChromeOS Chrome 156, 1300 × 596 @ 1.05, 2 cores, 4 GB, build 4ce0454 — the reveal late at 4,893 ms ("wx asked: HTTP 200 in 2194 ms",
"still waiting for the clouds"); +0.65 s the dock 506 → 484, +2.44 s back 484 → 506, each a held picture + a camera re-bake → a 1,550 ms stall.
- **The profile** (`tests/integration/school-book.mjs`, new options): `--live` (the real clock + the live weather path — `&when` is a preview clock
  that never asks /api/sky), `--wx 2200` (/api/sky answered that late — CDP Fetch on that one URL, a real answer for a fixed area), `--flip`
  (the row's flip-flop replayed: the title's foot 22 pt up at +0.65 s, back at +2.44 s); `--names` prints the city's load log after THE LOAD.
  Run: `--size 1300x596 --dpr 1.05 --cores 2 --mem 4 --cpu 4 --live --wx 2200 --flip`.
- **What moved the dock there: NOT FOUND on this machine.** The dock's box can't grow (the bar's height is fixed; every row above it — the note,
  RESUME YOUR DAILY, REJOIN, the join panel, BRING YOUR CARD's chip, a message — is absolutely placed), the load log's 'dock' row fires only with
  no window resize, and a first visit / a returning one / the late weather never moved it here (a rect probe on every frame + the DOM's mutations:
  `506 | 70` throughout). So the city now TAKES such a move without a stall:
- **THE DOCK SETTLES FIRST** (`scene.js#maybeRelayout`): after the reveal on a WEAK device (or the lowest tier) a moved rect re-lays the city only
  once it has HELD STILL for `DOCK_SETTLE` = 2.5 s (the 500 ms report seeing the same move keeps the wait; a new place restarts it); a rect that
  comes BACK before then = no re-layout, no bake ("the title's rects came back … the city kept"); the re-layout itself = A RE-FIT IN STEPS
  (`REFIT_DOCK` through `stepRefit` — primed in frames of its own, built under the held picture). A phone above the lowest tier: as before (60 ms).
  `&force=no-dock-settle` = the old way.
- **THE WEATHER's BUDGET ON A SLOW MACHINE** (`scene.js#wxOut` → `scene-weather.js#wxNow`): on a WEAK device an answer that lands after
  `WX_WAIT` (2.5 s from the scene's start) while the city is still under its boot screen stays OUT of the look (the look it had — no re-bake holds
  the reveal for it); it comes in once the reveal's first seconds are over (`LOAD_WIN` after it) as any later weather change does (the sky's own
  blend; a 1.2 s crossfade of the neon layer). A cached answer, an answer in time, an iPhone (never weak), a preview / a forced weather: as before.
  `&force=no-wx-budget` = the old way. (Measured: the answer 2.9 s in → "past its 2500 ms budget"; in at +2.5 s after the reveal.)
- **Before → after** (the profile above, two runs each, 4× CPU — the page's OWN stall report is the /admin row's signal):
  | | before (6ee51d51) | after |
  | --- | --- | --- |
  | camera re-layouts after the reveal | 2 (506 → 484, 484 → 506) | 0 ("came back … no re-layout, no bake") |
  | long animation frames after the reveal | 1,764 + 1,665 ms · 1,710 + 1,712 ms | none ≥ 600 ms |
  | longest frame, the reveal + 25 s | 959 · 1,126 ms | 222 · 203 ms |
  | the picture held | 4.0 s (to its safety) | never |
  | STALL rows the page sent | 1 · 1 ("last rAF 1,844 ms ago") | 0 · 0 |
  | the reveal | 6.1 – 6.7 s (the weather's re-bake, then the bake) | 6.7 s (held by the clouds' build at 4×, not the weather) |
  The reveal's own time at 4× is the clouds' + the bake's (3 of 4 pre-reveal frames bake-only, the clouds 22 ms a drawn frame) — the target
  was the stall after it; the weather no longer holds it.
- **The guard — harbor group `stallfix`** (the windows job, the lightest): the weak profile at 1300 × 596 @ 1.05, 4× CPU, the row's own time
  (Dec 11 6:55 am): THE CAMERA RE-BAKES AT MOST ONCE AFTER THE REVEAL — the flip-flop = 0 re-layouts + "came back"; a LASTING move = exactly ONE,
  in steps (2 prime frames); no gap ≥ 1.5 s through either; THE WEATHER's BUDGET — the live clock with /api/sky answered 3.2 s late (the kit's
  `intercept` can delay an answer now: `{ delay, status, body }`): the reveal "wx seeded", no hold for the weather's look, the answer in after.
  12 / 12 with `schoolbook` beside it.
- **No regression on the phones:** `title-perf.mjs --ab` (A = 6ee51d51 on :5174) night + day + party at t2 / t1 / t0 — every valid row "same";
  the party scene's t2 / t1 windows come back INVALID on BOTH sides at random ("the tier kept moving": its own guard steps the tier at 4×) — the
  tool, not the change. The harbor perf baseline (`ONLY=perf`): THE BASELINE GUARD 1.29× / 1.31× / 1.03× (≤ 2×).
- **Two local reds found on the way (the old code's too — the cloud skips this pacing loop), made deterministic** (`harbor-e2e/perf.mjs`):
  (1) "perf timeout: re-bake" — a tier-2 re-bake at the party's peak at 4× takes ~33 s on the mini PC (the city ~25 s + its lit windows ~8 s,
  measured, never stuck), past FP2's fixed 30 s: the wait is now for the bake to be DONE while it MOVES (`waitBake` — the queue's length
  `baker.left` → `harbor().bakeLeft`, a bake finished, a fade) and fails only after 15 s with nothing moving; (2) "BATTERY: visible again, at
  60 fps for a moment (18 frames in 0.6 s)" — 23 – 25 alone, the old code the same; a return's first frames are its re-fit (100 – 117 ms each)
  and a wall-clock count read the machine's load: it is judged now by the city's OWN frames — every animation frame drawn (calm draws every
  other one): "18 drawn of 20".

## GROUP 2 — THE FINER SLIM-CARD STILLS (the owner said YES — THE TWO GIFTS PASS's OPEN FOR BEN 2) — the full text: docs/vault.md "THE SNAP"
- **Before** (card-swap `--height`, 82 strips, mean ≤ 6 · block ≤ 30): over at 280 / 330 / 402 — 46 pt 16 / 13 / 31 · 64 pt 16 / 2 / 0 · 72 pt 7 / 12 / 3.
- **Three causes, not one:** (1) THE WIDTH — FLAME 30's coals are `round(w / 10.24)`: 220.4 → 22, its 220 bake → 21, and one extra coal re-laid
  every flame after it on the same random stream (block 89) — finer steps alone can't close a count that steps between ANY bake and the real
  width; (2) THE CORNERS — the still is clipped by the strip's own rounding, the live canvas wasn't (the 64-pt layout's 12-pt corner = 8.6 pt at
  46 pt; the worst blocks, 33 – 48, were the top-right corner) + the live radius was divided by the scale while every bake kept 12 (the
  laser's head sits by it); (3) THE SOURCE's 4-pt code rain read soft at 72 pt from its 2× still (mean 6.1).
- **The fixes:** THE SNAP (`fx/renderer.js#snapW` + `#layOf`; `vault/strip.js#fxOpts` carries a per-width card's `ws`) — a strip is laid out at
  the width of the still its box SHOWS (the CSS's own aspect pick) and stretched as that still is; `.vl-strip > .fx-canvas { border-radius:
  inherit }` + the bake's radius kept in the 64-pt layout; THE SOURCE's strip stills at 2.5×; THE FINER NARROW STILLS (every 10 pt from 200,
  the rich layers 210 / 225 / 240 / 255 / 270) — the stretch now ≤ 2.5 % (≤ 3.6 % rich), was ≤ 5.7 %.
- **After:** 0 over at every one of the nine (100 → 0), the phones' own widths 390 / 402 / 430 + 1440 at 46 / 72 pt: 0, full cards 0 of 82,
  THE STRIP MATCH 330 / 402 / 430 moving + still: 0. Reviewed: Downloads\NEON\stall-fix\review\sheet-*.png (still | first frame | 0.3 s on).
- **Bytes:** assets/vault/still 17.88 MB / 1,289 files → 19.92 MB / 1,481 (+276 narrow bakes, −84 retired rich 220 / 245, THE SOURCE +0.32 MB) —
  `tests/repo-growth.test.mjs` "THE SLIM-CARD STILLS stay inside their line (≤ 20.2 MB, ≤ 1,500 files)"; a phone fetches only the ONE still its
  strip's box picks. `build-card-stills.mjs --missing` = only the new files written (every other one byte for byte).
- Seen, under every limit, not a card's: the strip's NAME rasterizes half a pixel differently once the canvas arrives (Chrome lifts the text over
  the composited canvas into its own layer, snapped to whole device pixels) — ≈ 1 of a strip's mean.

## THE FINAL LOCAL TESTS — and one red, measured
- `weakstart`'s "THE CHROMEBOOK at 4× — the reveal at 8768 ms" (the line: < 8,500) read ONCE, in the run the session's restart cut off (the
  same machine busy with another session's work then). Measured since, nothing else running: the new code alone 7,339 ms · the old code
  (6ee51d51) alone 7,074 · the same group order as the red run (stallfix → schoolbook → weakstart) 5,811 · schoolbook → weakstart 6,003 — all
  green, 16/16, 28/28, 20/20. Not this pass's code (that page runs a preview clock — the weather rule never runs; the dock settle acts only
  after the reveal): an absolute wall-clock reveal at 4× read under outside load. Named here, not loosened.

## THE CLOUD — the first push's one red (50ba0124), a TEST race, made deterministic
- `e2e-harbor · windows`, group `stallfix`: "THE WEATHER's BUDGET: a late answer never holds the reveal … wx seeded (seeded (no answer yet))" +
  "the late answer never came in after the reveal" (97 / 99). The cloud's runner is faster: the city revealed at 3.86 s with the 3.2 s-late answer
  STILL OUT — the answer then came after the reveal, so the path the check exists for (an answer landing past the budget but BEFORE the reveal)
  never ran. The city did the right thing; the test depended on the machine's speed. Reproduced here at 1× CPU (the reveal at 2.5 s, no budget
  row). **The fix:** `&wxhold=1` (a plain test parameter — any `&force=` makes the sky's clock a PREVIEW, which never asks the live weather)
  holds the reveal until the weather's ask has settled, so the late answer lands before the reveal on ANY machine: 1× twice ("the answer came
  3,240 / 3,253 ms in — past its budget" · "wx seeded" · in afterwards), the group at 4× 8 / 8. Every other cloud job green; tests + deploy-watch green.

## CALLS I MADE (overrule any)
1. THE SNAP beside the finer bakes (the owner's YES was to bytes for a match): the bakes alone could not make the match exact; with the snap the live
   strip shows the still's own ≤ 2.5 % stretch until the next width — invisible, and the bytes still bought the smaller stretch.
2. A live strip's corners = the strip's own (as its still's) at every height: at 46 pt the effect's border laser runs on the 8.6-pt corner the still
   shows, clipped by the strip's 12 — the old live corner (12 / scale) never matched its still.
3. THE WEATHER's BUDGET only on a WEAK device (the owner's words: "on a slow machine"); THE DOCK SETTLES FIRST on a weak device or the lowest tier.

## OPEN FOR BEN
1. **What moved the Chromebook's dock** (506 → 484 → 506) was NOT found on this machine — the city now takes such a flip-flop with no re-layout
   and no stall (proven by replaying it); if a STALL row with "the title's rects moved" comes back, its load log now says "came back … the city
   kept" or names the settled move.
2. **YOUR CHECKS:** the city's first seconds on your phone (nothing changed there — an iPhone is never "weak"); a room's end board (the slim
   cards' still → live swap: no jump, no squish).
3. RE-PUBLISH: NO.

## THE CLOSE
Two cloud runs: the first (50ba0124) one red — harbor `windows` / `stallfix`'s weather check, a test race on the faster runner (above); the
second (409531ac) ALL GREEN — harbor (every job) · tests · deploy-watch; Vercel serves 409531ac (renderer.js#snapW, scene.js's hold, the new
stills — read-only fetches). Every red this pass saw: the SG-F22 100 (Group 0), the perf group's two local reds (Group 1), the one weakstart
reading under outside load (measured, above), the cloud's stallfix race (fixed). Left OPEN in the inbox for the next city pass (it arrived at
12:00 am Dec 12, after this pass's final tests began at 9:36 pm): "A GIFT IS OFFERED, NOT EQUIPPED". My emulators + serve.mjs (+ the A/B
server and worktree) stopped at the end.
