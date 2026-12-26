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

