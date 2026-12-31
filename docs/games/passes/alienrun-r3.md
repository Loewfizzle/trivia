# THE ALIEN RUNNER, R3: THE ALIEN AND THE MOON (Dec 31, 2026)

The first pass that has to look like the finished game. https://neonspeakeasy.com/alien-lab. RE-PUBLISH: NO.
**The rules did not change**: `engine.js`, `course.js`, `tuning.js`, `bot.js` and the golden file are byte for byte R2's. No other game's file changed.

## REAL NOW
- **Him**: Ben's alien with his own moves (run, leap, slide, stumble, the fall backwards), outline and comic light, bigger hands and feet, his eyes from his own texture. Floaty strides on the moon, quick low ones on Earth, a tuck, a slam, a lean, a squash on landing.
- **The moon**: painted ground, craters, stones, hills, the purple crystals, the Earth from NASA's two maps in our colors, stars; the second half = the base with its houses, masts, sun panels, pipes.
- **Its props**: rock, lander, dish (built in code), buggy (the free rover, new wheels in code), astronaut (Ben's model, recolored). The fuel cells.
- **The ship**: Ben's UFO; lights, dome, pool of light in code. He leaps in by himself, the dome shuts, it flies the flight stage.
- **Effects**: one system: sparks that arc and bounce, dust, rings, chunks, shield pieces, a short light on the road and on him.
- **Knocked out**: the fall plays at full speed, the end card comes a second after the hit; the run is saved at the hit. In the ship: it spins and drops.

## STAND-INS
The flight's own scenery and props, the farm, New York, Times Square: R2's blocks, through the same output. Every sound.

## NAMED CALLS (Ben's to overrule)
- **The free lander was too squat** for the tall box he goes around: built in code. The free rover is the buggy.
- **The UFO's body** is its real profile, measured and turned round again in 60 steps: plain reduction left it dented at 6,000 triangles.
- **The dish hangs on a slim boom** from a post beside the road (5 m out). Boom and post are outside the sight check's box, high above everything he has to read.
- **The start card** is two columns now, lower, so he can be seen standing over it.
- **The run list still says R2**, and the best stays: R3 changed no rule.
- **The slide is turned 65 degrees** from Ben's clip and laid lower on the road: straight on, it read as a fall.

## THE FILES
| | |
| --- | --- |
| `assets/alienrun/models/alien.glb` | 136 KB: 6,000 triangles, 22 bones, five moves |
| `assets/alienrun/models/props.glb` | 226 KB: the ship 6,000, the astronaut 2,900, the buggy 2,098 triangles |
| `assets/alienrun/earth/day.webp`, `clouds.webp` | 125 + 268 KB, 2048 × 1024 |

If a file fails or takes over 8 s, a block stands in: tried with every file refused, a broken one, two that never came. A lost graphics context: the run holds, comes back, counts from 3.

## THE FRESH EYES (one reviewer who had not built it, phone-size pictures next to three of BOT BLITZ) and the fixes
| found | done |
| --- | --- |
| the slide lay across the road like a fall | his own clip turned 65 degrees: his feet lead, his head is up |
| on the moon an arm pointed sideways twice a stride | the leap lends the stride its legs only, the arms stay the run's |
| the dark strip behind the score cut the Earth with a hard line | it fades out |
| the rock had a dome over its white edge | a flat top, the edge exactly as wide |
| blue props in a blue base | the sun panels are slate now, the buggy is lighter; it stays blue, as ordered |
| the Earth's rim looked like a second disc | a soft rim, on the lit side only |
| props stood lightly on the road | darker shadows under them |
| the ring of a taken cell looked like a helmet | thinner, behind him |
| the lander's side was lilac; the horizon was a ruler line | no rim light on props; a thin haze |
| chips looked like hollow wire | filled, lighter |
| dark hairlines in the folds of his skin | his outline lies a hand's breadth behind him |
| the crystals are louder than the rocks | no change: they are meant to be the eye-catcher, never on the road |
| his back is plain | no change: his look is Ben's (OPEN FOR BEN) |
Found by the builder: the clouds over North America made a face (they start elsewhere now); three struts in the dish read as an arrow that points up, on a thing he ducks under (gone).
**Round two:** "Yes, it can stand next to it now." Better here: the road is easier to read, the hero moves better, the place is deeper. Better there: drama and contrast. One must was left, he floated in the slide: lower,
nearer, a wider shadow, dust at his heels. Left as they are: no shadow to the side under the props, a faint line at the horizon in some places, the astronaut's arm sometimes points to one side.

## THE SPEED (390 x 844 x 3, the processor slowed 4x, the build PC)
| | frames | late | most in one frame |
| --- | --- | --- | --- |
| the whole moon stage, 44 s | 2,637 | 0 | 45 draws, 105,859 triangles |
| the moon, another track, 25 s | 1,498 | 0 | 41 draws, 101,182 |
| New York, 25 s | 1,498 | 0 | 24 draws, 20,150 |
A browser's first page animation cost two late frames at the first +50: the lab plays each of them once, unseen, before TAP TO RUN (`lab.js#rehearse`). Not measured: a real iPhone.

## TESTS
The runner's three unit files (three new R3 tests), golden unchanged; the proof with 20 seeds; `tests/integration/alienrun-lab.mjs --touch` (17 checks; three of them red once beside five other runs, all green alone); the page-loads check in Chromium + WebKit;
the whole unit suite in four parts: 5,103 passed, one red: the file list, because files were edited while it ran; green since. No emulators. The pictures and the recording: Downloads\NEON\alienrun-shots\r3\.

## OPEN FOR BEN
1. Does it look like a finished game on your iPhone, and does it stay smooth to the end of the moon?
2. His back is plain lime. Does it stay, or does he get something you know him by (a pattern, a pack)?
3. The crystals: loud enough, or too loud?
4. What gets its real look next: the farm, New York or the flight?
