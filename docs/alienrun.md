# THE ALIEN RUNNER (no name yet; the folder label `alienrun` is never shown on a screen)

A 3-lane endless runner for one thumb. Ben's decisions: `docs/games/plan.md` "THE ALIEN RUNNER" + "AFTER THE GRAY TEST" (he played it: it goes on). **State: R2, still gray blocks, in the lab only**
(/alien-lab: noindex, linked from nowhere, no Firebase, no /api, nothing counts). Not in config.js, metas.js, the city, the dailies or the database.
Passes: `docs/games/passes/alienrun-r1.md` (the fun test) · `docs/games/passes/alienrun-r2.md` (the risk, 72 pieces, real colors).

## THE RULES (`js/games/alienrun/`, pure, whole numbers, 60 ticks a second)
- `tuning.js` = EVERY number to tune: speeds, stage times, the pace, the fair gaps, the moves, shields, cells, the mugger, the props' hit boxes.
- `engine.js`: `createRun(seed, { stage, trip })` → `swipe(run, 'l' | 'r' | 'u' | 'd')` → `step(run)` once a tick; `replay({ seed, log })`; `run.ev` = what a tick tells the view.
- Units: `d` along the track in 1/60 mm (a speed in mm/s = what one tick adds), sideways + up in mm.
- One prop, one rule. In his lane only its own move clears a prop (tested for each kind); another lane is always safe too, unless the row fills all three.
- A cow: feet above half her height = a bounce, on the way up as well as down (the doubt goes to the player). Below = a hit.
- **A BIG CELL** (R2) counts as five cells, 50 points (`tuning.js#BIG`); the score stays meters + 10 a cell. It hangs over what he jumps, lies under what he ducks, stands at the top of a
  cow's bounce. A clean move always takes it; standing, flying level or another lane never does. No combos, no multipliers. `run.big` taken, `run.missed` passed.
- A swipe against a climb or a dive turns the ship round at once. While he can't be hit (1.4 s) the mugger can't take anything either.

## THE TRACK (`course.js`)
- `PIECES` = the hand-made pieces; a row = three lanes, a letter each (tuning.js `KINDS`), + one line of cells. The seed picks, orders and mirrors them. 72 pieces: moon 16, flight 17 (7 in the station), farm 15, New York 14, Times Square 10.
- `+<lane>` in a row = a big cell, always placed, mirrored with its piece. Only over a jump, a duck or a cow, only in a row that has an open lane too: the easy lane with nothing, or the
  harder move for 50. Never in the two opening pieces, never in the chase. One that nobody could see 1.2 s before is left out (never on trip 1; about one in three third trips has one).
- A combine is always two lanes (CC), the plane always three (PPP): their shapes are that wide.
- `poseOf` = how a prop moves, by its DISTANCE to him, never a clock. The plane and the hopping astronaut are down before he has to read them (`tuning.js#LANDED`), the wrecking ball stays on the road; a burning rock falls longer, its mark tells the lane. `inSight` = the eye: a row is pushed on until every prop of it can be seen 1.2 s before
  it arrives, from the camera in each lane, past every nearer box, past a big cell he left hanging, and past himself. What he ducks
  must show its underside too: the white edge is there.
- The mugger's chase is dealt with the track (the rows named `chase`): his lane is the next row's lane `m`, always one with a barricade or a drone, never a taxi.

## THE PROOF
`node scripts/alienrun-proof.mjs` (200 seeds, about 10 s): the perfect bot, the one 0.3 s late, the mugger bot, the cow bot, the gaps, the pace, how many pieces a trip shows. Six workers share the seeds (`--jobs`).
SAFE takes an open lane whenever there is one, BOLD every big cell and cow; over one full trip SAFE has to score 20 to 25 % less. Not so = change HOW MANY big cells there are, never their value.
The unit tests run 20 to 40 seeds (`tests/alienrun-engine.test.mjs`, `tests/alienrun-bots.test.mjs`).
A change of the rules or the track = `node scripts/alienrun-proof.mjs --golden` writes `tests/fixtures/alienrun-golden.json` again, on purpose.
**The bots are not people.** The late bot is late by the same 0.3 s every time and never misreads anything: it proves the track is fair, not that it is easy.

## THE THUMB (`controls.js`)
A swipe fires at 18 px while the thumb still moves. A turn, or the way back, fires again after another 18 px. The SAME way again only after the thumb rested 0.14 s:
one long flick is one lane, never two.

## THE VIEW (`view.js`, `shapes.js`)
three.js, plain shapes at real size. The camera is
solved from the screen: he is 14.5 % of its height (122 pt on 844), his feet a quarter up, the horizon a third down; 60 % of a lane change, 25 % of a jump, no tilt.
The fairness eye uses the same camera (`tuning.js#CAM`): change one, change the other.

## READING IT (R2: `colors.js`, `real.js`)
- REAL COLORS, on by default: every prop in the plain color of the real thing (`colors.js#REAL`), so color says nothing about the move. SHAPE does: low + wide = jump, hanging with a clear gap = duck,
  tall + solid = go around; + THE WHITE EDGE (`colors.js#EDGES`): on TOP = jump, UNDERNEATH = duck, none = go around. A cow has none: she is known by her shape.
- The edge is drawn by the view, one flat bar a prop: at least 3 points thick on a 390-point screen from the moment he has to read it (1.2 s before), thinner beyond that.
- Nothing he goes around carries white; headlights are pale yellow. Cells are cyan, a big cell is a canister. Lime is only him and his ship. No orange, no purple (the test measures all of it).
- The old test colors (yellow jump, blue duck, red change lane, pink bounce, white cells) are the switch's other position: `shapes.js`.
- A new prop = its row in `tuning.js#KINDS`, `shapes.js`, `colors.js#REAL`, its shape in `real.js` and, if he jumps or ducks it, `colors.js#EDGES`.

## THE LAB
Switches: `?seed= &stage=moon|flight|farm|ny|ts &trip=2 &auto=1 (or auto=bold) &fps=1 &real=0`. The LAB button (start + end screen): start at a stage (practice), REAL COLORS, trip 2 speed, same track, fps, COPY MY RUNS
(the last 50 runs of this phone, in its localStorage `ar:*`; each row says its rules, R1 or R2). A change of the rules = a new best (`ar:best2` now).
The top number is the live score; meters are on the end card.
Tests: `tests/alienrun-engine.test.mjs`, `tests/alienrun-lab.test.mjs`; in a browser `tests/integration/alienrun-lab.mjs` (`--touch`, `--shots <folder>`, `--props <folder>` = every prop alone, 1.2 s + 0.45 s before it arrives, `--gray` in black and white; `--speed`) on a plain `node scripts/serve.mjs <port>`.
