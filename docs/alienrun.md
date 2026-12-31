# THE ALIEN RUNNER (no name yet; the folder label `alienrun` is never shown on a screen)

A 3-lane endless runner for one thumb. Ben's decisions: `docs/games/plan.md` "THE ALIEN RUNNER". **State: R1, the gray-block fun test, in the lab only**
(/alien-lab: noindex, linked from nowhere, no Firebase, no /api, nothing counts). Not in config.js, metas.js, the city, the dailies or the database.
Passes: `docs/games/passes/alienrun-r1.md`.

## THE RULES (`js/games/alienrun/`, pure, whole numbers, 60 ticks a second)
- `tuning.js` = EVERY number to tune: speeds, stage times, the pace, the fair gaps, the moves, shields, cells, the mugger, the props' hit boxes.
- `engine.js`: `createRun(seed, { stage, trip })` → `swipe(run, 'l' | 'r' | 'u' | 'd')` → `step(run)` once a tick; `replay({ seed, log })`; `run.ev` = what a tick tells the view.
- Units: `d` along the track in 1/60 mm (a speed in mm/s = what one tick adds), sideways + up in mm.
- One prop, one rule. In his lane only its own move clears a prop (tested for each kind); another lane is always safe too, unless the row fills all three.
- A cow: feet above half her height = a bounce, on the way up as well as down (the doubt goes to the player). Below = a hit.
- A swipe against a climb or a dive turns the ship round at once. While he can't be hit (1.4 s) the mugger can't take anything either.

## THE TRACK (`course.js`)
- `PIECES` = the hand-made pieces; a row = three lanes, a letter each (tuning.js `KINDS`), + one line of cells. The seed picks, orders and mirrors them.
- `poseOf` = how a prop moves, by its DISTANCE to him, never a clock. `inSight` = the eye: a row is pushed on until every prop of it can be seen 1.2 s before
  it arrives, from the camera in each lane, past every nearer box and past himself.
- The mugger's chase is dealt with the track (the rows named `chase`): his lane is the next row's lane `m`, always one with a barricade or a drone, never a taxi.

## THE PROOF
`node scripts/alienrun-proof.mjs` (200 seeds, about 15 s): the perfect bot, the one 0.3 s late, the mugger bot, the cow bot, the gaps, the pace. The unit test runs 20.
A change of the rules or the track = `node scripts/alienrun-proof.mjs --golden` writes `tests/fixtures/alienrun-golden.json` again, on purpose.
**The bots are not people.** The late bot is late by the same 0.3 s every time and never misreads anything: it proves the track is fair, not that it is easy.

## THE THUMB (`controls.js`)
A swipe fires at 18 px while the thumb still moves. A turn, or the way back, fires again after another 18 px. The SAME way again only after the thumb rested 0.14 s:
one long flick is one lane, never two.

## THE VIEW (`view.js`, `shapes.js`)
three.js, plain shapes at real size. Color = the rule, for this test only: yellow jump, blue duck, red change lane, pink bounce, white cells, lime = him. The camera is
solved from the screen: he is 14.5 % of its height (122 pt on 844), his feet a quarter up, the horizon a third down; 60 % of a lane change, 25 % of a jump, no tilt.
The fairness eye uses the same camera (`tuning.js#CAM`): change one, change the other.

## THE LAB
Switches: `?seed= &stage=moon|flight|farm|ny|ts &trip=2 &auto=1 &fps=1`. The LAB button (start + end screen): start at a stage (practice), trip 2 speed, same track, fps, COPY MY RUNS
(the last 50 runs of this phone, in its localStorage `ar:*`).
Tests: `tests/alienrun-engine.test.mjs`, `tests/alienrun-lab.test.mjs`; in a browser `tests/integration/alienrun-lab.mjs` (`--touch`, `--shots <folder>`, `--speed`) on a plain `node scripts/serve.mjs <port>`.
