# PINBALL (no name yet; the folder label is never shown on a screen)

A pinball table, iPhone upright, two flippers, three balls. Ben's decisions: `docs/games/plan.md` "PINBALL". **State: P1, THE GRAY TABLE: no art, one question: does it feel like a real machine, and can he aim?** The lab only
(/pinball-lab: noindex, linked from nowhere, no Firebase, no /api, nothing counts). Not in config.js, metas.js, the city, the dailies or the database.
Passes: `docs/games/passes/pinball-p1.md` (the feel test). Ben's rule: fun is proven in gray BEFORE any art; no fun after one round of fixes = it stops.

## THE ENGINE (`js/games/pinball/engine.js`, pure, whole numbers, 480 steps a second)
- `createGame(seed, { practice })` → `press(g, 'l' | 'r', 1 | 0)` · `plunge(g, 1 | 0 | null)` (null = put back without a throw) → `step(g)`; `replay({ seed, log })`, `stateHash(g)`; `g.ev` = what a step tells the view and the ears (`EV`).
- Places in 1/1000 mm with a finer rest (`num.js#FINE`), speeds in µm a second, angles in 1/1024 degree from a stored table. No Math.sin, no random, no clock. The dice (a kick's stray, the lit lane) hang on the seed.
- **THE LOG**: `[step, code]`: L l R r = a side down, up · P p x = the plunger pulled, let go, put back. Seed + log = the same game, in every browser.
- **NEVER THROUGH**: a step is cut into 1 to 8 parts by the ball's speed, 16 near a turning flipper: at most 1 mm a part. After a part the ball is pushed out of the nearest thing, five times at most.
- **LAYERS**: floor, left ramp, right ramp, rail, held. A ball meets only its own layer's walls. Over a ramp's mouth going up = the ramp's layer; back over it = the floor again. On a rail it is a distance and a speed along a line.
- **A FLIPPER** is a turning body: 52 degrees in 35 ms, speeding up evenly, 60 ms down. What it gives the ball is its own speed at that place: 0.25 of the way out 0.75 m/s, half 1.6, the tip 2.9 (a hit in the middle of the stroke). Held up, a ball comes to rest on it.
- TRAP: near the tip a ball that LIES on the flipper slides off before the stroke ends: the strongest aimed shots leave it at half to two thirds of its length, the last 15 mm get weaker (the shot map shows it).
- TRAP: "it lies still" needs two things that hold it from different sides; one touch of a raised flipper froze the ball on the slope.
- TRAP: what happens between two steps (the plunger) is told by the NEXT step (`g.next`), or its sound is lost.

## THE NUMBERS (`tuning.js`)
Every number to tune: lengths mm, speeds m/s, times s. A change = `node scripts/pinball-proof.mjs --golden` writes `tests/fixtures/pinball-golden.json` again, on purpose; a change of the rules or the table = a new `BEST` + `RULES` in `lab.js`.
- `flare` = the smooth guides at the lanes' mouths: a ball that meets one beside its middle is led on with 90 % of its speed. With plain metal the loops rattled and no shot went in.
- `LOOP.out`: coming down a loop everything over 1.25 m/s is braked softly. `RAIL.most` the same for the rails (0.8).
- `PLUNGE.throws`: the three top lanes lie between 1.27 and 1.36 m/s; each has its own flat piece of the curve, or nobody could hit one.

## THE TABLE (`table.js`)
One file makes the walls the ball hits (`WALLS`, in a grid: `GRID`) and the shapes you see (`SHAPES`: id, form, material, base and top height, layer). A look can change without moving a wall. Places in percent, top left = 0, 0; the lower half is a mirror image about x46.5.
`MOUTH` the four shots' mouths · `SHOTS` the order they light in · `PIVOT` · `TOPLANES` · `RAIL_LINES` (places with their height) · `see` = how or whether it is drawn.

## THE GAME
Lit shot 5,000, another made shot 1,000, target and top lane 500, bumper 100, slingshot 10, skill shot 2,000 (`PTS`). The lit one goes left ramp, right loop, left loop, right ramp, and round again. BALL SAVED once a ball (12 s + 2), the left kickback once a game.
Each top lane counts once a visit. "Tried" = a flipper's shot that passes y50 within reach of the lit mouth. A ball that lies still where no flipper reaches it: a push after 3 s, back to the plunger after 3 more.

## THE FINGERS (`controls.js`)
Left half, right half, a finger keeps its side, a side falls with its last finger, the plunger's finger never flips. Every press goes into a queue with its own touch time (`lab.js#feed`); a tap lasts at least 10 steps (21 ms), so the quickest one still moves the flipper.
- TRAP: after one long picture a browser draws BEFORE it hands over the touches that waited. Caught up in one go they all came at once; `soft` spreads it over six pictures, and each finds its own time.
- TRAP: after play WebKit sometimes sends no `click` for a tap. Every button here acts on its own press + lift (`onPress`).

## THE VIEW (`view.js`, `look.js`)
three.js 0.160, one fixed camera (`CAMERA`: Ben's numbers). `layout` + `spotOf` are pure: how the 390 x 844 picture lies on any screen; with Safari's bars it is the same camera, smaller. Never resized while a ball moves. About 50 draws, 9,500 triangles, no textures, no lights that move.
- TRAP: a fade in the numbers' line cost 184 ms when it ended (the strip over the 3D picture was painted again). The steel balls switch at once and keep a layer of their own.

## THE SOUNDS (`sfx.js`, `ears.js`, `mix.js`)
20 files, Ben's picks, packed by `scripts/build-pinball-sounds.py` from Downloads\NEON\pinball-sounds (263 KB). `ears.js` hears the game step by step; `mix.js` has every level. The flippers' sound is asked for in the touch's own event (`lab.js`), never in `ears.js`. Louder with the hit's speed, a small stray of the pitch, two very quiet rolls that stop with the ball.

## THE LAB (`lab.js`)
`?seed=word` · `?fps=1` · `?sound=0` · `?auto=masher|aimer` (a bot plays) · `?practice=1`. The panel (start + end only): the last 20 games, COPY MY RUNS. localStorage `pn:`. `window.__pn` = the tests' door.

## THE PROOF (`node scripts/pinball-proof.mjs`)
`--only map` the shot map · `still` a ball laid down every 10 mm · `games --who masher|aimer --games 500` (the aimer's 500 take 3 minutes) · `hash` the 10 golden games.
**The bots are not people**: the aimer looks ahead in a copy of the game and is late or early by up to 30 ms. It proves that a shot can be made, not that it feels right.

## THE TESTS
`tests/pinball-engine.test.mjs` · `tests/pinball-lab.test.mjs` · in a browser `node tests/integration/pinball-lab.mjs "<chrome>" --base http://localhost:<port> --touch --hash --wk` (real fingers in Chromium + WebKit) · `--shots <folder>` · `--speed`.
WebKit's test protocol can't lift one finger while another stays down: that one case runs in Chromium and in the unit test only. The speed test plays a recorded game: a bot thinking in the page costs more than the game.
