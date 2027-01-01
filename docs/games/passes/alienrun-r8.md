# THE ALIEN RUNNER, R8: THE REAL NEW YORK (Jan 1, 2027)

New York gets its real look from the barn to Times Square, its traffic comes at him, and the stage builds to its end. https://neonspeakeasy.com/alien-lab · New York: https://neonspeakeasy.com/alien-lab?stage=ny. RE-PUBLISH: NO. No other game's file changed. How it works: docs/alienrun.md "NEW YORK".

## THE TRACK
- **Taxis and the bus drive at him**: for the last 1.2 s at 30 % on top of his speed. The lane before them stays free: no car drives through a prop or a cell (60 seeds, trips 1, 2, 3 and 5).
- **The longest empty road after a bus**: 0.68 s (limit 1.0).
- **New York builds**: seconds between rows on trip 1, by quarter: 0.95, 0.92, 0.90, 0.86. Times Square: 0.90, 0.86, 0.83, 0.80.
- A new golden run, runs say R8, the best starts over.
- **The proof, 200 seeds**: no bot is hit where it should not be, everything in sight 1.2 s before, SAFE 23.7 % under BOLD. Two of the 90 pieces never came up: 501 (Times Square; R7 too) and 417 (New York, new).
- The horn and the bus still have their loudest moment on time (`tests/alienrun-sound.test.mjs`).

## THE MODELS
Ben's taxi and bus, both packed into `props.glb`: 608 KB (limit 680). The originals stayed as they are; copies in art-src\alienrun. The body is simplified, the wheels, windows, lamps and grille are new.
- **Taxi** 1,708 triangles, no rear plate, no badge, the roof light blank. **Bus** 1,704 triangles, its middle windows repeated to fill 9.4 m, never stretched.
- Two soft cones of light and their broken streaks before each car, in its own lane only.

## THE CITY (`city.js`)
- **The tower** at the end of the street, the only big light in the sky. It grows, and sinks into the haze of Times Square.
- **The avenue, the empty cross street, the narrow street.** The cross street ends 4 m before the first row of the second half, read from the track.
- **The windows** burn in runs of 2 to 7 with dark floors between. A few doors on the ground stand lit.
- **Nothing was cut**: trees, steam and fire escapes are in.
- **The plan is pure and tested** (`places.js#streetPlan`): no house in the cross street or in a ball's lot, nothing beside the road within 3.9 m of its middle.
- **The barricade** bursts into planks, **the wrecking ball** hangs from a crane in an empty lot, **the drone** carries a crate. All three in Times Square too.

Calls made here: an empty lot is 11 m long, 6 m of it before the ball, so the house before it covers less of the ball · a drone throws a dark shadow on the road: it shows the air under the crate · the ball's shadow lies in its lane from 1.9 s before.

## THE SMALL FIXES
- The bale's white rim is half as thick close up.
- The end of the fall: the farm is already there under the last clouds, the force field fades out, the ship no longer drops 2 m in one picture.
- The clouds under the ship have their lit upper edge.
- The end card: after Times Square it says THE MOON; within 2 % of his best it says SHORT OF YOUR BEST.

## SPEED
390 x 844 x 3, the processor slowed 4 times, sound playing, on the Beelink (not on an iPhone). One drive without a stop from the farm through the barn and all of New York into Times Square: trip 1 (84 s) 59.9 pictures a second, 0 of 5,035 over 20 ms; trip 3 (58 s) 59.9, 0 of 3,476. The worst picture 17.0 ms in both. Sharpness stays at 3x.

The most of any one picture (limits 60 draws, 120,000 triangles), trips 1 and 3: the farm with the barn 44 and 86,362 · New York 42 and 60,180 · Times Square 33 and 45,582.

One tap to the first step: 148 ms. It was 1,226 ms once. In six cold browser starts it was 152 to 392 ms, nearly all of it Chrome opening the PC's sound device (`js/audio/engine.js#createContext`, untouched here). The one slow start was not seen again.

The recording: `alienrun-shots\r8\barn-to-times-square.mp4`, the bold bot, with the sound of the real player.

## FRESH EYES
A reviewer who built none of it, at phone size, in color and in gray, next to three pictures of our farm. Two rounds.

First round, fixed: the drone read as a box on the road · the fire escapes were black posts · the wet road was noisy · black doors everywhere, one ledge line on every house, blank corner walls · the haze turned pink at once · the tower became a ghost.
Second round: nothing to stop for, "New York now stands level with the farm". Said and left: a ball that still waits far off can be cut by the house before its lot (only before it swings in) · the far end of the street is busy · the trees look alike · the lit doors repeat · the drone is still the slowest to read at 1.2 s · in gray a taxi's lamps and bumper make one pale bar.

## STILL A STAND-IN
Times Square's buildings, the steps and the beam.

## NOT MEASURED
The frame rate on a real iPhone. No one has played the new traffic with a thumb.
