# BORDERLINE: THE 50 STATES, the round (Dec 26, 2026)

RE-PUBLISH: NO. Solo and a match; the daily and THE FULL GAME are what they were, picture for picture.
The game's doc: docs/borderline.md ("THE 50 STATES", "WHAT YOU PLAY", "THE LAB"). The owner's decisions: docs/games/plan.md "BORDERLINE". Not in this pass: STUDY for the fifty (the last pass).

## What was built
- **THE SEVENTH ROW**, "THE 50 STATES", solo and in a match: a state lights up on the flat map, you name it from four, then its capital from four. Five states, ten questions, no placing.
- **THE ROUND** (`choices.js`, `state-names.js`): one state from each of the five levels, easy to hard; no two of a round touch or give each other away; all fifty before any returns. The owner's wrong names, word for word.
- **THE MAP** (`states-show.js`, `states-view.js`, `states-hand.js`): one light at a time jumps over the whole map and lands, one move in, the Northeast's box opens by itself, the name and "your pick" at the reveal, one move to the capital. All six looks. Pinch and drag on the flat map and in the box.
- **THE END PAGE**: two rows, all of America, a tapped box rings its state and says "You picked".
- **THE LIST** fits seven rows on the smallest phone; in the host's sheet INITIATE stands still, the rows alone scroll, and the list opens at the row picked last.
- **THE LAB**: `/borderline-lab?solo=1&what=states&state=rhode-island` · `/borderline-lab?room=8&what=states`.

## Calls made on the way
- **Delaware and New Jersey count as neighbours**: they meet in the water, and in one round they would look like it. The map's own file has no line between them.
- **The smallest size is 44 pt**, not 40, to have some air: Rhode Island alone needs the camera a little nearer inside the box.
- **The hint stands inside the box** for the eight small states: over the panel it lay on the box's lower line.
- **At the whole map the fingers' rim goes**: a state on the coast (California) would else stop the map a few points before its own place.
- **In the capital question the eight small states float a third as high** as the others (`states-show.js#glassLift`): at full height Delaware's outline lay over Pennsylvania. The daily and THE FULL GAME keep theirs.
- **The jumps are drawn from the match's own seed**, so every phone of a match sees the same lights.

## Found on the way
- **CHROME SWALLOWS A TAP RIGHT AFTER A FLICK** (within about 0.2 s): the answer tapped with the other thumb was lost in 11 of 30 tries. Fixed here for the fifty (`stage.js` `flicked`: such a press is taken at its lift). THE GLOBE HAS IT TOO, the daily's included (13 of 30 with AFRICA): not touched in this pass, see OPEN FOR BEN.

## The traps
- `leg` stays 0 and `run.states` empty: whoever wants to know whether a run is the fifty asks `isFifty(run)` (its table of times), never the leg.
- `code` on a row does not make it a continent: ask `kind`.
- The glass behind the Northeast's sheet is a mesh of its own (`flat.js` `glass`): it has to fade with the sheet, or a dark square stays on the page.
- A picture taken by the harness changes the page's size: the map goes back to its start then (`fit`), as it does when a phone is turned.

## The review (a helper who did not build it, 30 pictures at real phone size, no code read)
In all six rounds the lit state, its place, the task, the pick, the right answer and the next question were named without help; the ring on the small states "works very well". Fixed: in the capital question a tiny state seemed to stand in two places (above). Left, and why: the first lights show other states under "State 1 of 5" (a still picture; it moves for 0.9 s) · a wrong pick that is not on the page has only its dashed button (the owner's rule) · COLORADO is wider than Colorado, readable · the hint lies over the map in the box (three questions at most) · the Northeast's box runs off the right edge of the whole map (the daily's own layout).

## An old page (3d)
A phone whose page was opened before this pass reads `states` as THE FULL GAME and stops at the first question: `Cannot read properties of null (reading 'key')`, `stopFor`; it shows "THE FULL GAME, 20 questions" and nothing more until it is reloaded. The others play on to the end, each question running to its number as beside a phone that doesn't answer, and are paid. Proof: `e2e-borderline-match.mjs --only=oldpage` with a server of the code before (050cb4fe).

## The proof
- Pure: 10,000 rounds by the owner's rules, the right answer in every place about equally often, all fifty in ten rounds, broken-off rounds; every state at 375 x 667, 402 x 700 and 430 x 932 whole and at least 40 pt, at no place the fingers reach does it leave the page; a thousand rough gestures; the light. On one core too.
- Real touches in the lab: a round at two sizes, pinch and drag outside and in the box, Rhode Island and Delaware from the light to the capital, a tap on the landed light, reduced motion, a room, a change a blink after a flick.
- A match on the emulators: `states` (three phones, a refresh, a changed answer, a new host, counted and paid) with the repo's rules and `statesold` with the published ones; `oldpage`; and again fast, full, next, ten, solo, fingers, change, old, leave, line.
- 60 fps at a quarter of the speed, 3x (`borderline-states-speed.mjs --cpu 4`, Rhode Island): HOLOGRAM 59.0, SUNRISE 59.4 frames a second, 95 of 100 frames within 16.8 ms; no slow frame on the way into the Northeast. A few of 33 to 83 ms at the very start and when the choices appear: AFRICA has the same ones (58.9), it is the page they share.
- Smoke 40.
- Budget, by name: `game-budget.json` borderline 63 modules, 642 KB → 67, 690.
- The pictures: Downloads\NEON\borderline-shots\STATES.
- The daily, last and each alone, on the newest main: `daily-borderline` 8, `e2e-borderline-daily` 74, `e2e-borderline-live` 46, and `borderline-daily-same` against 050cb4fe: sixty playing days, 5,580 steps, 49,140 things at 5,460 looks at a reveal: nothing different.
- Unit 4,784.
