# BORDERLINE — PINCH AND DRAG THE GLOBE (Dec 26, 2026)

RE-PUBLISH: NO. **THE DAILY HAS THE FINGERS AND THE NEW START** from its first day (Mon Dec 28, 4 am New York): one switch, `daily-run.js#DAILY_FINGERS`, on. Its deals, clocks, points, steps, choices and rules are what they were.
The game's doc: docs/borderline.md ("PINCH AND DRAG", "THE CAMERA", "THE LAB"). The owner's decisions: docs/games/plan.md "BORDERLINE". Why: with the wider view of that morning small countries became specks, and the ring was seen before the shape.

## What was built
- **THE START** between the old view and that morning's: no country under 40 pt long or 16 pt thin; the size beats the kilometres. 24 of the 147 stand closer at 402 x 700 (26 at 375 wide, 20 at 430), none closer than before THE WIDER VIEW. No ring at the start any more.
- **PINCH AND DRAG** in every country question: daily, solo, STUDY, a match (there until the question closes). The country always stays whole on the free page. Buttons always win. At the answer the globe glides back in 280 ms, inside the pause that was there.
- **THE RING** comes when somebody zooms far out and follows the country; the country keeps its own colour there.
- **THE HINT**: one line, three questions at most, gone for good at the first pinch or drag. HOW TO PLAY has it too.
- **BORDERLINE'S PAGE IN PLAY**: no empty board (it has none), solid green land on EARTH, new words.
- **LAST CHANCE**: the big number and its bar fade to a quarter; the button's frame is the only clock. A change takes the frame along with the fill.
- **AFTER A DEAD LINE**: "Your last answer didn't arrive", "Your last change didn't arrive. Your earlier pick counts."
- **STUDY'S FINISH**: "Unlit countries aren't asked", where there are some.
- **THE NAMES' LIST**: 489 pairs → 495, joined.

## The numbers (402 x 700)
| | before THE WIDER VIEW | that morning | now |
| --- | --- | --- | --- |
| Qatar | 1,028 km | 2,600 km, 26 pt | 1,657 km, 40 pt |
| Lebanon | 1,316 km | 2,600 km, 26 pt | 1,681 km, 40 pt |
| Slovenia | 1,633 km | 3,300 km, 30 pt | 2,477 km, 40 pt |
| Rwanda | 1,751 km | 3,108 km, 30 pt | 2,314 km, 40 pt |
| Gambia | 1,224 km | 2,682 km, 50 x 12 pt | 1,988 km, 67 x 16 pt |

## Calls made
- `WIDE_WAS` keeps that morning's numbers beside the new ones, its ring too: with the switch off the daily is that morning's, picture for picture.
- Zooming in ends before 0.6 of the start's distance where the country fills the free page: Canada (0.71), Russia (0.80), the United States, China, Brazil, Chile, Malaysia.
- Near the poles and at the rim of the globe one finger cannot always hold its ground: there the globe catches up over a few frames instead of jumping.
- Somebody who only watches a match gets no fingers and no hint.
- EARTH's tube keeps its width for the city's signs; only the pictures (tile, list, HOW TO PLAY) draw it with a fill and the thinner edge.
- Zoomed far out the white outline covered a small country (the review saw "a few pale pixels"): the smaller it stands, the more its outline takes the country's own colour. Never at the start.

## Traps
- The browser sends no `click` for a second finger: an answer beside a finger on the globe is taken from pointerdown + pointerup (`stage.js#press`), once.
- CDP's `touchEnd` lists the fingers that LIFT, not those that stay (`kit/two-fingers.mjs`).
- `hud.pick` returns early on an unchanged `id`: what a chance changes must be in it (`C.all`).
- `C.all` is null again once the answer is told: the fade lives in a class, taken away by `between()` and `ask()`.
- In the lab `play(ms)` and `until()` move the clock by hand; a check with real touches runs in real time.
- The page's first touch wakes the sound (~130 ms at a quarter of the speed). In a game that is START; a speed test without a first tap counts it to the first drag.
- `e2e-borderline-live.mjs` starts its own server on 5274, the port the comparison's old version stands on: give it `--port`.
- `borderline-daily-same.mjs --fingers off` must open the old daily with ITS switches (`wider`, `aside`), or names stand elsewhere and it goes red for nothing.

## The review (a helper who did not build it, six pictures at real phone size)
Shape and place read at once on Slovenia, Qatar and Mexico; the hint is understood. Fixed: on the whole globe the country was "a few pale pixels" (above). Left, and why: Gambia's western half reads as lines (the river's mouth is in its outline; it is 67 x 16 pt now and a pinch makes it bigger) · SUNRISE's shadow under a big country darkens its neighbours (the look's own, not this pass).

## The proof
- Pure: all 147 countries at three page sizes, the country never leaves the free page at any place that can be reached; the pinch's middle; the way back; the ring; the hint. On one core too.
- Real touches: the lab, solo, STUDY, a room, a computer, reduced motion; the daily on the emulators with the server's record; a match with three phones. The names of four countries' reveals stand exactly where they stand without a gesture.
- Deals with the new list: 1,000 playing days with each of five secrets, and Dec 28 to Jan 31.
- 60 fps at a quarter of the speed, 3x, HOLOGRAM and SUNRISE: two pinches to the whole globe and back, six fast drags, the way back: no frame over 17 ms.
- Budget, by name: `game-budget.json` borderline 61 modules, 620 KB → 63, 642.
- The daily: `e2e-borderline-daily` 74, `daily-borderline` 8, `e2e-borderline-live` 46, all green, again after the rebase on COAST CLEAR ANY TIME. On a slow line no picture stood longer than 167 ms (0.55 s once, in THE ANSWER). `borderline-daily-same`: sixty playing days the same, steps, clocks, choices, marks, points; with `DAILY_FINGERS` off every name of every reveal too.
- A match: fast, full, next, ten, solo and `fingers` (three phones); smoke 47; STUDY's and the lab's checks.
- The pictures: Downloads\NEON\borderline-shots\FINGERS (`start`, `globe`, `hint`, `page`, two tables of all 147).

## The cloud's red (Dec 26, run 1: PRISM DROP's sound on a slow line, nothing of this pass)
The check wanted the whole song to take over from the first piece BY A SWAP. In the cloud the piece in hand ended at 4.7 s with the song at 4.22 s: the player needs 0.42 s for a swap, so the rest had 0.06 s to arrive. It came later, the piece ran dry, and the voice started again from the whole song at the room's place: the player's own rule (`synced-songs.js#swap`, "too late for this part"), and no swap is counted. A race in the test, not a fault in the game. Now `kit/song-gate.mjs` hands the song to the real player piece by piece and asks for BOTH cases, each on purpose: a piece still sounding = a swap, never a silence; a piece run dry = the voice back at the room's place (within 0.06 s). The slow line's own check accepts "no swap" only if its first piece was at its end. Two checks more than before (`e2e-prism` 94, FAST 71).
