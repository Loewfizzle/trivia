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
- **The jumps are drawn from the match's own seed**, so every phone of a match sees the same lights.

## Found on the way
- **CHROME SWALLOWS A TAP RIGHT AFTER A FLICK** (within about 0.2 s): the answer tapped with the other thumb was lost in 11 of 30 tries. Fixed here for the fifty (`stage.js` `flicked`: such a press is taken at its lift). THE GLOBE HAS IT TOO, the daily's included (13 of 30 with AFRICA): not touched in this pass, see OPEN FOR BEN.

## The traps
- `leg` stays 0 and `run.states` empty: whoever wants to know whether a run is the fifty asks `isFifty(run)` (its table of times), never the leg.
- `code` on a row does not make it a continent: ask `kind`.
- The glass behind the Northeast's sheet is a mesh of its own (`flat.js` `glass`): it has to fade with the sheet, or a dark square stays on the page.
- A picture taken by the harness changes the page's size: the map goes back to its start then (`fit`), as it does when a phone is turned.
