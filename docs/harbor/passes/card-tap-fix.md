# THE CARD + TAP FIX (Dec 1 2026 · the Beelink · Opus 5.5)

**RE-PUBLISH: nothing** (no rules change). THE CARD LAB: 226 marks exported, no open FIX marks. Shots: `Downloads\NEON\card-tap-fix\` (every painted frame, BEFORE beside AFTER; a half-speed GIF of each).

## GROUP A — CARDS "FADE THROUGH LAYERS" AS THEY OPEN (docs/vault.md "A CARD NEVER FADES THROUGH LAYERS")
**The cause, proven** (the BEFORE casts, 7bb17fe3 in a worktree; `card-swap.mjs`: 45 of 78 strips and 64 of 78 full cards changed picture at the swap). Five things, the first three since THE OLD REDS (2db3a04a):
1. Every live slot started at its still in SLOW MOTION (`easedRun`, 2.4 s) — a third of a second in, most cards had not moved.
2. `kit.js#hand` BLENDED the still's values into the live ones over those 2.4 s — the "fading into other layers". The stills were baked from the reduced-motion branch, not from the live one, so they had to be.
3. **A FULL CARD SHOWED THE SLIM PICTURE, BLOWN UP, until its effect painted**: the strip stills' new `:not(.vl-strip)` is worth a class and outranked the full card's own still (eleven cards; PRISM DROP's three
   since LOAD FIX 3). THE FLYING DUTCHMAN's card changed by 37 levels in one frame; now 3.5.
4. BUZZED LIGHTYEAR's (DIMETIME's) moving pieces FADED IN over its picture (0.7 s by its own clock; ≈ 1.7 s under the slow one) — two faces ghosting through each other at ~1.2 s.
5. NINE GIFT FULL CARDS held a small picture (66 – 90 % wide, the strip's zoom leaked) under a full-size effect: GOLDEN BOOT had two balls; BUZZED faded from the small picture to the big one.
**The fix:** the baked still IS the first live frame (the same draw, moment and options); the motion at its own pace from there (0.3 s to reach it); `hand` picks, never blends; a slot's first frame waits for all its
art; a full card wears its own transparent layer; the gifts' pieces start where the picture has them; their full pictures fill the card. Every card whose effect adds light has its layer (66 cards, 766 stills, 12 MB
on disk — a phone loads only what it shows, 3 – 45 KB a card). A lower effect tier now draws FEWER of the same flames / flakes, never others (WILDFIRE, GLITTER, EMBERS re-rolled them — the still and the card differed).
| | before | after |
| --- | --- | --- |
| slim, still → first live frame (mean ≤ 6, the worst 12-pt block ≤ 30), 390 · 402 · 430 | 45 of 78 over | 0 over |
| full, the same (block ≤ 45) at 402 | 64 of 78 over | 0 over |
| THE STRIP MATCH `--still`, 402 · 330 · 430 | 0 over | 0 over |
| THE STRIP MATCH moving, 402 · 330 · 430 (the limit, the 450 ms, the grid untouched) | THE SOURCE 9.2 | 0 over |
| the biggest one-frame step as a full card appears (THE FLYING DUTCHMAN · AURORA) | 37.4 · 42.8 | 3.5 · 4.3 |
THE STRIP MATCH reads the clock, not frames: on a machine busy with something else a strip is shot ~0.9 s in, not 0.6 — one or two fast cards (THE FLYING DUTCHMAN 9.0 – 9.4, GLITTER) can then read over; alone it is green.
**Six motions breathe** (how it stays green with no slow start): INFERNO + WILDFIRE gust, THE MARQUEE's chase + THE SOURCE's code run in waves, GLITTER's bursts hang now + then, PRISM LEGEND's band glides over the card
and hurries back off it — the same pace on average. LAB_V + a line for 25 items (the motions, the list moments, the nine gifts' full cards). FIRST KO + COMEBACK stay v1 (no marks yet).

## GROUP B — THE GHOST TAP (docs/title.md "THE GHOST TAP")
`pressTap` ignored its late click only ON ITSELF; the window's swallow was the data-press path's alone. Now ONE swallow: `pressTap` and `tapHandled()` (CUSTOMIZE's tiles, the name tags, a full card's CLOSE) set `took`
too. Every `pressTap` checked: the dock's tabs + rings, the RESUME chip, the room's dock + banner (the corner buttons are the data-press path's already). Harbor `dock`: DAILY + HOST, a REAL late click 300 ms after the lift
on a share button under the finger — nothing; a new tap there — works, once.

## GROUP C — e2e-playnow
1. **A real leak, fixed at its cause** (`room.js#leaveRoom`, `profile/queue.js`): CITY F keeps a room whose report is still queued (the server's only evidence) — also when the server had already VERIFIED the match and
   only asked for a resend (425 `too_soon`, the 45 s gap: it holds the checked extract in `results/{key}`). A solo room left on its podium inside that gap stayed open until the resend. The queue now remembers that
   answer (`sv`); such a room closes at once. A 429, a run still live, no answer at all: kept, as before. Both runs still credit (checked).
2. **The sign: the city is right, the test was date-bound.** Which night PRISM DROP hangs is the rotation's (`core/harbor-neon.js#assignSigns`); since FREEFALL joined the signs (Nov 28) six games share them and it no longer hangs
   on the one night the test had hard-coded. The test looks for the first night it hangs (within ten).
3. Found on the way: the credited-runs check read the player's id before the profile had linked (then nobody's count: "0 → 0") — it waits for it.

## CALLS I MADE (yours to overrule)
- A list's still picture is a real moment of the card's motion: FIRST KO shows the KO with its shards (the whole block before), COMEBACK its stack waiting under the red line, the two MARQUEES their chase (all bulbs lit before).
- The nine gifts' full cards fill the card now — their faces are bigger than you have seen them since the strips were zoomed out (`GIFT-FULL-CARDS-left-before-right-after.png`).
- `tapHandled()` too, not only `pressTap` — the same hole.

## THE FINAL RUN (the mini PC, nothing else busy)
Unit 3,098 · smoke 27 / 27 · e2e-playnow 42 / 42 in Chromium + WebKit · strip-match 0 over (moving + `--still`) · card-swap 0 over (78 strips, 78 full cards) · harbor dock 12 / 12 (THE GHOST TAP's four checks FAIL on the old
tapwatch), core + fullcard + cardfit + platefit + stripfit + playercard + youcard + shell + leaveroom + tapfit + roomnote + guestring + sheetstack + youpage 123 / 123, vault 58 / 58 (the 4× CPU lobbies among them) ·
e2e-endboard 117 · e2e-close-twice · wk-docktap 28 / 28 · wk-press · e2e-taps WebKit 29 / 29; Chromium 30 / 31 ("a row tapped while the menu slides in" 39 / 40 — one tap of 40 acts ~255 ms late during a forced city
rebake; the code before this pass: 30 / 31 on one run, 31 / 31 on the next). The full harbor suite: the cloud, on the tagged push.

## OPEN FOR BEN
1. Your phone: DIMETIME's card, slim + full, then any list — nothing should fade or jump. Judge the AFTER strips in `Downloads\NEON\card-tap-fix\`.
2. THE LAB: 25 items read CHANGED (the pictures that were wrong, the breathing motions) — a glance each.
