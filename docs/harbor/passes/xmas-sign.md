# THE CHRISTMAS SIGN (Nov 30 2026 · the Beelink · Opus 5.5)

A city pass. **RE-PUBLISH: nothing.** The full description: docs/harbor.md "THE CHRISTMAS SIGN + THE CHRISTMAS ARC". THE CARD LAB: 226 marks exported, no open FIX. Shots: `Downloads/NEON/xmas-sign/` (before · r0–r3 ·
dates · sizes · final · qa = the fringe + the hat before | after on black + on the sign's pink · hat-worn-3x.png).

## THE ART (Group 1)
The lime was two things: the despill's line on every edge AND lime in the gaps between needles. A piece's own greens top out at 17–42 over max(r, b) (measured per piece); above its own limit = spill → its alpha goes down by how much,
its colour becomes the inner green (a pull-push), + 1 px of erosion: 19,510–56,466 spill pixels a piece → **0**. The sprigs + tips came back olive-brown beside the runs → 65 % of the way to the run's mean green (an obvious call).
The night hat: the velvet as Grok lit it; the fur's pink fades from the brim's foot up to white, the pompom too. Shipped: `sign.webp` 260 KB + `hat.webp` 33 KB + `sign.json` 2 KB.

## THE BANK, THE BULBS, THE HAT (Groups 2–4)
- 158 pieces; a deep-green under-fill inside the edge so no hole of sky shows; `XBOX` widened at the foot (138 → 178 — it stands behind SPEAKEASY) and narrower at the sides than the leaves' box.
- Refines, judged on the phone: r0 holes of sky at the sides + wires poking into the sky + the weather's wet highlight drawn over the hat → fixed (the under-fill; wires only on the greenery; `cutHat`). r1 the day bank too
  dark → lifted. r2 the night letters 6.8 : 1 vs a plain night's 7.4 → the pools moved UNDER the halo; a wide halo brought 7.8 but blackened the middle (a ring again) → a tight one (`HALO_FIR`) = 7.7 with the needles still showing
  inside the letters. Final: a seam at the brim's two sides → a long fade. Desktop: the bank lay over the tagline → lifted with SPEAKEASY.
- **The hat is seen from below, so the thick band is the NEAR brim and the thin lip under the opening the FAR one**: FRONT = all above the near brim's hem, BACK = the opening's inside + the far lip; the tube runs between them. The opening is 4.1
  tubes (Grok's 3.6 + a little: the N's bend + its diagonal both go in). 40 pt clear of the E.
- **Found + retired:** City 1.0's drawn C9 wrap, drawn hat and red / green tubes were still live on City 2.0's sign from Dec 2 — they would have stood on top of this. Deleted (~11 KB out of title.js, a boot module); the tubes stay pink.

## THE ARC (Group 5)
`xmas.sign` in the timetable; days turn at 4 am (the leaves' line). 1 · 10 · 19 of 19 lit on Dec 1 · 8 · 15; 3 on Jan 1. THE GOLDEN TABLE: only its own key added. The HOLIDAYS list has Dec 1 · 8 · 15 · 20 · 29 · Jan 2.

## THE SPEED
- The bake: 264 steps; the worst step 8 ms (44 ms at 4× CPU with software canvases) — it began as one 57 ms flush (a canvas blur a piece → shadow tiles, a 1-px read every 12 pieces). No new stall at the reveal: the four longest frames of
  the 12 s after the sign steadies, 4× CPU, four runs each: ON 733 / 800 / 683 / 667 · OFF 667 / 750 / 683 / 633 ms.
- `title-perf --scenes xs-off --vs xs-on` (Chromium, software canvases): 1× CPU work −0.06 ms (t2), +0.18 ms (t0); 4× CPU: SAME at t2 / t1 / t0 (+2.6 / +3.0 / −0.3 ms, noise ±3–11). The twinkle: 19 breathing layers had cost +5 ms at 4×
  (its still version: −0.01) → SIX sprites, none at tier 0: no script a frame, under the noise. THE PHONE BENCH got the peak as a scene (`&bench=1` → xmas) — its numbers are the owner's iPhone's.

## GROUP 7 — THE INBOX (Nov 30 1:20 am)
1. THE BOARD's DAILIES · THIS WEEK = THE RACE's one rule (`weekly.js#raceTotal`, a `game` for a daily's own board — its best 5 days of points), through `core/overall.js` (so YOUR TABLE's answer too); the note under the tabs says BEST 5 OF 7
   DAYS. Weeks before w20261130 keep their sum. STATS, /admin + the player page read the same rows — nothing else sums a dailies week.
2. `wk-board-taps`: the real eight-tab row (scrolled into view first). It found a REAL bug: a switch landing mid-press slid the row under the finger and the lift hit another tab (5 of 8 with a held press) → `neon-tabs.js` slides its row only
   after the tap (`afterTap`). THE PICKER case moved to DAILIES (OVERCLOCK has one board). 45 / 45.

## THE FINAL RUN
Local, this pass's own fresh emulators + server, one suite at a time: unit 3,019 · smoke 27 · harbor thanks + holiday + neon + load + core + dock 158 · weather + snow + panel + panelrows + bench + champsky 164 · wk-board-taps (WebKit) 45 ·
e2e-this-week 79 · `/api`: server 81, daily-week 7 (alone — run beside server.test on one emulator six of its rows went red, each other's data). The full harbor suite: the cloud, on the tagged push. Every server this pass started was
stopped (:5190 left running). Not run: a real iPhone.

## OPEN FOR BEN
1. **Your iPhone:** the bank + the hat at arm's length, and `&bench=1` (the new Christmas row).
