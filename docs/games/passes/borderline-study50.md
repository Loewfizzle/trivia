# BORDERLINE: STUDY FOR THE 50 STATES (Dec 27, 2026), the last build pass

RE-PUBLISH: NO. Solo only. The daily is what it was, picture for picture, but for one thing the owner asked for: a tap right after a flick counts.
The game's doc: docs/borderline.md ("STUDY FOR THE 50", "STUDY", "THE 50 STATES", "THE LAB"). The owner's decisions: docs/games/plan.md "BORDERLINE". Next: one REVIEW (nothing is fixed in it), then one FIX + POLISH pass.

## What was built
- **A TAP RIGHT AFTER A FLICK** counts on the globe too, the daily's included (`stage.js#press`). RED before the fix: 25 of 30 with AFRICA, a capital question 5 of 6, a changed answer in a room of three 4 of 6, none ever twice. After it 30, 6, 6.
- **THE 50 STATES, three small things**: a name wider than its state is 22 pt · the Northeast's box stands whole on the page while the light jumps (it was 404 wide on a page of 402) · 18 pt of air between the box and the end's big number.
- **STUDY ALL 50**: every state and its capital until you know them, no clock, the map of America fills in. Easy to hard, never two that touch one after the other, a miss comes back after five others, the place is kept.
- **THE MAP** (`states-study.js`): known, missed, asked and still to come in all six looks, in the Northeast's box too; the way from one state to the next in 2 s, every fifth over the whole map with the names of all you know; from one small state to the next without leaving the box.
- **THE FINISH**: "50 of 50", a wave of light, every name that fits, a tap on a state says its name and capital, a tap on the box opens it.
- **THE LIST**: THE 50 STATES keeps it open and has the switch "5 AT A TIME | STUDY ALL 50". HOW TO PLAY says it.

## Calls made on the way
- **The file loads with solo, not with a match.** The brief wanted nothing of it in a match or the daily; a normal import would have put it into every match's list of files (`preload-graph.js`). `solo.js` fetches it when solo opens and asks again until it is here; START waits, a tap in between is kept.
- **The continents' studies were pinned before the code changed**: the same dice give the same records and buttons, to the letter.
- **From one small state to the next the big map is gone altogether**: it shone through under the open box.
- **With reduced motion the finish has its sound**, 0.2 s in, though it has no wave.
- **The names of the finish are worked out on the way home, a state a frame**: all at once they held the page for a quarter of a second (seen by the speed run; 33 ms now).

## The traps
- A study of the fifty has `run.free` AND the fifty's table of times. Ask `isFifty(run)` for the map, `free` for the clock and the record; ask only one of them and you get the round's end page, or a continent.
- The hooks may arrive after the stage: `stage.js` asks `o.study50` each time, never once.
- On the flat map won and missed stand in row 2's 4th number. `uAct` holds six raised states and no more: a wave can only be colour.
- A capital asked alone hides the pieces of the map by itself (`kept <= 0`): the box's dark ground stood on the page with hard edges otherwise.
- The names at a reveal land on the page's own clock, not on the lab's: a picture taken right after `play()` shows none. The review's two "missing" names were that.

## The review (a helper who did not build it, 25 pictures at real phone size, no code read)
Done or not done is told at once in all six looks, black and white included; the count matched the map everywhere; the wrong answers, the finish and the open box explain themselves. Two "missing" names were pictures taken too early. What it did not like is how the looks were decided, so it waits for the owner (OPEN FOR BEN): a known state and the asked one are the same green on HOLOGRAM (Connecticut between New York and Massachusetts is the hardest) · a missed state's white outline beside the asked one, before the first miss has explained it · COLORADO's name lies over New Mexico in its capital question (as in the daily).

## The proof
PROOF_HERE
