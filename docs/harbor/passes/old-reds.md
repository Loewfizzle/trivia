# THE OLD REDS (Nov 29 2026 · the Beelink · Opus 5.5)

A small city fix pass: the reds no pass owned. **RE-PUBLISH: nothing** (no rules change). THE CARD LAB: 226 marks exported, no open FIX marks. Shots: `Downloads\NEON\old-reds\endboard\before|after\`.

## GROUP 1 — THE STRIP MATCH (docs/vault.md "THE STRIP MATCH IS GREEN")
**The baseline:** still 8 over (the same eight on f0f941ac, before THE CHAMPION LOOK); moving 20 on main · 23 on f0f941ac — a different list on every run. (3a2630d5's own parent IS the champion pass,
so the pass before it was compared.) **The causes, shared by every card:**
1. A live slot joined the shared clock at a random moment of its loop → **THE FIRST FRAME** (`fx/renderer.js#slotTime`): it starts at its still's moment, from rest, full speed after 2.4 s; a value that
   stands still in the still frame blends in with it (`fx/kit.js#hand`, `Q.go`); the laser's comet leaves from where the still parks it.
2. The stills were baked with calm 0 / seed 3 while every list draws calm 1 → baked with the lists' own options; a live row draws seed 1 too (`live-lane.js#laneOpts`), its own seed sets only its pace.
3. Effects drawn over a material were baked on black (kinds `s` + `l`), or laid out by the width (kind `w`); THE SWITCHBOARD's dark wash lay OVER its layer (`z-index: 1` on the layers).
4. Effects that painted before their art arrived: they answer `false` now — the strip keeps its still; a late module / JSON repaints a still frame (`sg-kit.js`).
5. The bake stopped before the ₿ balloon's later plates loaded (it waits until nothing new arrives). THE SOURCE: live source files as its text (a snapshot, `assets/vault/dev-code.txt`), its font late.
**The check itself:** each live strip now starts as a list starts it (its own 2D canvas, when it is on screen). One surface over 78 strips had drawn every live strip at 1× and run it from the page's
load. The limit (9), the 450 ms, the grid: untouched. **Result: 0 over in both modes at 402 · 330 · 430.**

## GROUP 2 — THE VAULT's 4× CPU LOBBIES
**Machine or real?** Both. Alone on an idle machine, main read 47–49 fps and the Nov 15 code (58 / 58 then) 45–55: the machine is slower than it was that day, and 16–18 ms of script a frame was always
on the edge. Profiled: half of it was `fx/gl.js`'s vertex writer (twelve arguments, eight clamped byte writes a vertex, an array per edge). Rewritten: a colour word + a misc word made once a primitive,
the indices arithmetic, no array a point, `fxLine` for a straight piece (the laser, the ribbons). **The same pixels:** all 78 effects × 4 moments, old painter vs new: worst difference 3 / 255.
| check | before, alone | before: script ms | after (three runs of the group) | after: script ms |
| --- | --- | --- | --- | --- |
| 8 legendary strips (the bar: ≤ 6 % slow) | 53 / 240 slow | 19.2 | 0 / 240 slow | 8–10 |
| THE 8 SAMPLES (≥ 54 fps) | 49.3 | 19.7 | 60.0 | 11–12 |
| 8 LEGENDARIES | 49.1 | 17.0 | 60.0 | 8–9 |
| THE 8 SIGHTING CARDS | 47.4 | 16.6 | 60.0 | 6–8 |
| the legendaries + emblems + glows | 56 / 240 slow | — | 0 / 240 slow | — |
No limit changed. The group's THE LAB 2.0 rows follow this pass's bumps (35 rows · 50 NEED YOU).

## GROUP 3 — THE BOOT BUDGET
306 modules / 6,499.3 KB → **304 modules + app.js = 305 / 6,420 KB** (80 KB under 6,500; the budget not raised). Left the boot: the owner's PREVIEW PANEL sheet (`screens/harbor/remote-panel.js`, 53 KB —
split out with `scripts/split-closure.mjs`; fetched once the server says "admin", before the ☰ rows appear) and the game card's posters (`ui/game-art.js`, 34 KB — `title.js` imported it unused; fetched
3 s after the reveal; a colder tap shows the game's mark in the same box). Both through THE SKEW WRAPPER; proved cold (slow, failed, then retried). `tests/boot-budget.test.mjs` holds both out.

## GROUP 4 — THE INBOX (Nov 29 5:04 pm: THE END-BOARD)
1. YOUR TABLE is read fresh at each mount with FRIENDS ONLY ticked + at each tick (`end-board.js#tableRows` keeps only the ask in flight); THE WORLD stays one read a session; S10, S11, the finger kept.
2. Ticked = **YOUR FRIENDS**. 3. The foot's last line: 38 → 24 pt off the edge of a phone with a home indicator (just above the bar itself); the cards take the room (FREEFALL 52 → 57, HIGH RISE 60 → 65).
Found by the check: PRISM DROP's SCORE RUSH MATCH podium was ~20 pt too tall at 390 × 844 with safe areas — the whole block under the fold, a hole in its place; also at 375 × 667. Both fit now.
`tests/integration/e2e-endboard.mjs` (44). OVERCLOCK's match podium still scrolls (no block — the older open item).

## THE FINAL RUN
Unit 2,989 · smoke 27 · strip-match 0 over (still + moving, 402 · 330 · 430) · harbor vault + load 92 / 92, core + dock + panelrows + panel 103 / 103, panel + music + radio 206 / 206 (after GROUP 3) · e2e-endboard 44 ·
FREEFALL 61 · JAYWALK 123 · HIGH RISE 121 · PRISM DROP 68 · OVERCLOCK (oc-new) 75 · champion 15 (on its DAILY_TEST server). The full harbor suite: the cloud, on the tagged push.

## OPEN FOR BEN
1. **The dead band, on your phone:** here (Chromium + WebKit, safe areas 47 / 34) the empty band under the XP line was 38 pt (4.5 %), not ~10 %; it is 24 now. If your phone still shows more, send a
   screenshot: the rest would be the app window itself being short.
2. THE LAB: 21 strips read CHANGED (the stills + how they start; no art redrawn) — a glance each.
