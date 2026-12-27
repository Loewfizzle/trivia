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
- Pure: 200 studies by players who know 0, 45, 80 and 100 %, stopped and taken up at every step; the continents' the same as before for the same dice; the names of every map at three phones; that no match and no daily loads the file. On one slow core too.
- Real touches in the lab (`borderline-study50-checks.mjs`, 86): a whole study by a player who misses a third (244 questions), left and taken up twice, once by a refresh; taps at any moment; two small states one after the other; the finish, a tap on the box, Rhode Island in it; reduced motion; the same memory after 5, 20 and 48 states (20 shapes, 13 pictures).
- Again: hand-checks with the new `flick`, states-checks 87, STUDY 38, the lab's checks 173 + 18, a match fast, solo, fingers, change, states, the smoke test 47, unit 4,801.
- The daily, each alone: `daily-borderline` 8, `e2e-borderline-live` 46, `borderline-daily-same` against aa938810: sixty playing days, 5,580 steps, 49,140 things: nothing different. `e2e-borderline-daily` green, run in two halves. ITS FIRST RUN HAD ONE RED: `fingers` waited 12 s for a question's clock to run down, in the minute another session started its browsers on the same PC. Five more runs of that part alone, four of them at once, and the whole suite after it were green. The cause is not proven; a wait that ends in vain now prints where the run stood.
- Pictures old against new, pixel by pixel, on HOLOGRAM, SUNRISE, BLACKOUT: THE FULL GAME's five states, the round's name question and its reveal are identical; a capital's question and Africa differ by at most 45 of 281,400 pixels by at most 4 of 255, as two pictures of the old code do (its lights twinkle).
- 60 fps at a quarter of the speed, 3x (`borderline-study-speed.mjs --what states`): the ways and the held map 59.9 on HOLOGRAM and SUNRISE, no slow frame. The first question's choices come up with two or three frames of 33 ms, as AFRICA's do; the script calls that one step SLOW. The finish 58 after the fix above.
- Budget, by name: `game-budget.json` borderline 690 KB -> 696 (67 modules as before).
- Pictures: Downloads\NEON\borderline-shots\STUDY50.
