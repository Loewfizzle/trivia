# THE ALIEN RUNNER (no name yet; the folder label `alienrun` is never shown on a screen)

A 3-lane endless runner for one thumb. Ben's decisions: `docs/games/plan.md` "THE ALIEN RUNNER" + "AFTER THE GRAY TEST" (he played it: it goes on). **State: R9 (Times Square + the new drone): every stage is real and heard, no stand-in is left (the plain blocks only step in for a file that fails); no music; in the lab only**
(/alien-lab: noindex, linked from nowhere, no Firebase, no /api, nothing counts). Not in config.js, metas.js, the city, the dailies or the database.
Passes: `docs/games/passes/alienrun-r1.md` (the fun test) · `docs/games/passes/alienrun-r2.md` (the risk, 72 pieces, real colors) · `docs/games/passes/alienrun-r3.md` (the look: the alien, the moon, the ship; the rules untouched) · `docs/games/passes/alienrun-r4.md` (the flight, the mugger out, the placeholder sounds out) · `docs/games/passes/alienrun-r5.md` (the farm; the rules untouched) · `docs/games/passes/alienrun-r6.md` (harder: a tighter track, 90 pieces; the white astronaut, NASA's moon, the look fixes) · `docs/games/passes/alienrun-r7.md` (the sounds, the real combine + meteor, the clouds, a track that builds). · `docs/games/passes/alienrun-r8.md` (the real New York, cars that come at him) · `docs/games/passes/alienrun-r9.md` (Times Square, the steps, the beam, the new drone, the 500).

## THE RULES (`js/games/alienrun/`, pure, whole numbers, 60 ticks a second)
- `tuning.js` = EVERY number to tune: speeds, stage times, the pace, the fair gaps, the moves, shields, cells, the props' hit boxes.
- `engine.js`: `createRun(seed, { stage, trip })` → `swipe(run, 'l' | 'r' | 'u' | 'd')` → `step(run)` once a tick; `replay({ seed, log })`; `run.ev` = what a tick tells the view.
- Units: `d` along the track in 1/60 mm (a speed in mm/s = what one tick adds), sideways + up in mm.
- One prop, one rule. In his lane only its own move clears a prop (tested for each kind); another lane is always safe too, unless the row fills all three.
- A cow: feet above half her height = a bounce, on the way up as well as down (the doubt goes to the player). Below = a hit.
- **A BIG CELL** (R2) counts as five cells, 50 points (`tuning.js#BIG`); the score stays meters + 10 a cell + 500 a finished trip (R9). It hangs over what he jumps, lies under what he ducks, stands at the top of a
  cow's bounce. A clean move always takes it; standing, flying level or another lane never does. No combos, no multipliers. `run.big` taken, `run.missed` passed.
- **THE 500** (R9, `tuning.js#TRIP_PTS`): a finished trip gives 500, in the tick the beam begins (`EV.TRIP`); `scoreOf` derives it from the trip and the stage, nothing is stored.
- A swipe against a climb or a dive turns the ship round at once.

## THE TRACK (`course.js`)
- `PIECES` = the hand-made pieces; a row = three lanes, a letter each (tuning.js `KINDS`), + one line of cells. The seed picks, orders and mirrors them. 90 pieces: moon 19, flight 22 (9 in the station), farm 18, New York 18, Times Square 13.
- **HOW HARD** (R6): `tuning.js#PACE` = seconds between two forced moves, start to end of a stage; `HARD` = how hard the pieces are, start to end of a stage on trip 1, no reset at its half. A later trip: `PACE_TRIP` + `HARD_TRIP`, a list a stage (R7). The farm + Times Square build from start to end; no stage of a later trip is looser than one before (both in the proof). The fair gaps win over every pace: a beat below them changes nothing. **After a combine a low thing waits 1.2 s** (it hid behind it), after a plane 1.06: a stretch gets tight by MORE bales in a row, not by a smaller number.
- **The next trip's track** is laid ahead, a piece a picture, while Times Square's last seconds are clear (`layAhead`, called by `lab.js`): in one go it cost the first picture on the moon. Nobody called it = `buildTrip` lays it whole, the same track.
- `+<lane>` in a row = a big cell, always placed, mirrored with its piece. Only over a jump, a duck or a cow, only in a row that has an open lane too: the easy lane with nothing, or the
  harder move for 50. Never in the two opening pieces. One that nobody could see 1.2 s before is left out (never on trip 1; about one in three third trips has one).
- A combine is always two lanes (CC), the plane always three (PPP): their shapes are that wide.
- `poseOf` = how a prop moves, by its DISTANCE to him, never a clock. The plane and the hopping astronaut are down before he has to read them (`tuning.js#LANDED`), the wrecking ball stays on the road; a burning rock falls longer, its mark tells the lane. `inSight` = the eye: a row is pushed on until every prop of it can be seen 1.2 s before
  it arrives, from the camera in each lane, past every nearer box, past a big cell he left hanging, and past himself. What he ducks
  must show its underside too: the white edge is there.

## THE PROOF
`node scripts/alienrun-proof.mjs` (200 seeds, about 10 s): the perfect bot, the one 0.25 s late (0.3 before R6), the cow bot, the gaps, the pace, how many pieces a trip shows. Six workers share the seeds (`--jobs`).
SAFE takes an open lane whenever there is one, BOLD every big cell and cow; over one full trip SAFE has to score 20 to 25 % less. Not so = change HOW MANY big cells there are, never their value.
The unit tests run 20 to 40 seeds (`tests/alienrun-engine.test.mjs`, `tests/alienrun-bots.test.mjs`).
A change of the rules or the track = `node scripts/alienrun-proof.mjs --golden` writes `tests/fixtures/alienrun-golden.json` again, on purpose.
**The bots are not people.** The late bot is late by the same 0.25 s every time and never misreads anything: it proves the track is fair, not that it is easy.

## THE THUMB (`controls.js`)
A swipe fires at 18 px while the thumb still moves. A turn, or the way back, fires again after another 18 px. The SAME way again only after the thumb rested 0.14 s:
one long flick is one lane, never two.

## THE VIEW (`view.js`)
three.js. The camera is
solved from the screen: he is 14.5 % of its height (122 pt on 844), his feet a quarter up, the horizon a third down; 60 % of a lane change, 25 % of a jump, no tilt.
The fairness eye uses the same camera (`tuning.js#CAM`): change one, change the other.

## THE LOOK (R3)
- **One output** (`look.js`): everything is drawn into one picture in SCREEN colors, four samples a pixel; how much a spot glows rides in that picture's alpha. The output lifts the glow out, blurs it
  small and adds it. A new material must keep that: `shown()` for a built-in one, `over()` for a see-through one, `light()` for pure light. A see-through material that writes alpha makes things glow.
- **Comic light** `celMat`: three steps, a colored shadow, the corner color `aC` (its 4th number = glow; 2 = it blinks). **The outline** `edgeMat`: the shape once more, inside out, along normals averaged by
  place (`edged()`); only the first `near` pieces of a kind have one (within about 60 m). `many()` = one draw a kind. **Never mirror a piece with a negative scale**: its outline comes out in front of it; turn it round.
- **Shapes in code** `forge.js`: a part = [geometry, color, { at, turn, size, tone, glow, tip }]; `forge([...])` makes one mesh of them.
- **Files** `files.js`: asked for at once; one that fails or takes over 8 s = its block. Packer: `python -P -E scripts/build-alienrun-assets.py` (`--only=alien,props,earth,moon`; a model of over 100,000 triangles first gets a closed new skin, `coarse()`), sources in Downloads/NEON/art-src/alienrun. New bytes = `files.js#REV` + 1.
- **Him** `alien.js`: poses baked at 30 a second, mixed on the processor (22 bones, each against its parent, so two mixed poses stay one body), always from the pose last SEEN: no pop, a new swipe interrupts
  anything. The game moves him, never the clip. `SEAT` = his size in the ship.
- **The moon** `moon.js`: `sky2()` = the sky + the Earth in one picture; `draw()` = the ground (painted by its place along the way) + the scenery, all by hash, nothing kept. Scenery starts 4.6 m from the middle.
- **The props** `props.js`: inside the hit box + 6 cm wide, + 12 cm high (the astronaut's arms + 20 cm). Outside it, on purpose: the slim boom high over the road that holds the dish, and its post beside the road.
- **Effects** `fx.js`: ONE pool, one draw + its glow: sparks, dust, rings, chunks, shield pieces, light on the ground. Back and sideways, never ahead.
- **Quality** `kit/tiers.js`: drops the glow + the number of sparks, never the sharpness.
- **The first move of the page costs the picture two frames**, whichever it is (a + 50, the counter's bump): `lab.js#rehearse` plays them all once, unseen, before TAP TO RUN. A new one = its line there.

## THE FLIGHT (R4: `flight.js`)
Three looks in one stage, all of it a view: the rules, the hit boxes and the track don't know them. One draw a kind, everything built in code.
- **The place of things** comes from the track's rows, never from the stage's time: the station's mouth stands 9 m behind the last satellite, its exit 3 m behind the last door (`station()`).
- **The sky** = one picture, at most 4 reads of a texture a pixel: nebula, stars, Earth, air line, towns; from the station's exit on, the re-entry's sky, the cloud deck and its towns. The Earth is the same code as the moon's (`moon.js#SKY_LIB`), so it hands
  over without a jump. `haze` = the color everything far away fades to: the view writes it every frame.
- **Everything he has to read stands under the horizon** (the camera is higher than the props), so what lies under the horizon stays dark: the Earth's lit side ends above it.
- **Satellites**: two, broken; body in the middle, a panel above and below, no gap. **Doors**: low = up from the floor, high + side = down from above; by the distance (`shut`), at rest 1.65 s before he is there; the white edge goes with them.
  **Rocks** (R7): Ben's own model, long axis upright, its cracked side to him, its cut side never seen. Five cracks as a mask in the file (seven looked like a turtle), painted by the shader: pale gold inside, crimson outside. From gold to crimson the color goes through a pale rose: straight, it turns orange. The outline lies behind the rock. Under 24 points only the tip glows. The tail starts behind it, wraps its shoulders, gold core, crimson body.
- **The light in a prop's lane** (`glow`): a soft round glow without an edge, one lane wide; blue in space and station, crimson to pink in the re-entry (R6). A rock's is lit from the moment the rock can be seen and grows as it comes down.
- **The force field** flares when a rock goes by one lane away (view.js sees that itself) and when one hits. **The pink air**: a few smooth streaks in the outer 40 points, never over the lanes.
- **The force field's look** (R7, Ben's numbers): a line of 2 points, outside it a band of 4 and a glow of 8, 8 % inside. A rock that goes by or hits: white hexagons and a 5 point rim on that side, 0.18 s. No `exp()` or `pow()` in its shader: R5's grew to 1e11 inside and an iPhone's rounding made green speckles (`--speckle`).
- **The clouds from above** (R6): the far ones are ONE bank in the sky's shader (`bank()`), four rows, the first in front of the horizon's line; since R7 lumps of very different sizes with one lit cap each (even ones looked like fish scales). The near ones are drawn far to near (`deckGeo().sort`): out of order, a soft edge shuts out the cloud behind it and leaves a dark hairline.
- **The burst at the station's exit** brightens the sky and the walls only, never a prop: it can't hide anything.
- **The crash**: clouds in the flight's last second, the flash at the line, the ground at 15 % of the stage (`view.js#DOWN`), a skid, at 40 % he leaps out (`OUT`, the same number as `engine.js#flying`).
- **Quality**: the pink air goes first, then the dust.

## THE FARM (R5: `farm.js`)
- **By the meter, not by the stage**: `where()` = meters from the start of the crash, to 35 m into New York. In the crash everything of it lies `sink` below him and rises together. What the cloud hides is not drawn (`F.cut`).
- **Every color** in `colors.js#FARMS` (a day version = a second table); `farm.js` holds no color of its own, a test checks it. The road stays dark, blue-gray, never brown; the grass teal.
- **The corn** starts behind the run's last fence or cow (`corn()`). Solid leaves, no cut-out pictures; 200 stalks at most, the jagged wall behind them; it grows by the meter in the vertex shader. No leaf nearer than 3.9 m.
- **The props**: `celMat({ shade: [color, its shadow] })` keeps yellow yellow in the shade. The cow's head turns by a mask in the file (`_PART`, `celMat({ head })` + `edgeMat(headEdge())`: both, or her outline stays behind).
- **The moon** (R6): NASA's CGI Moon Kit, packed by `moon()` into `moon.webp` (left half = how bright its ground is, right half = the light on its relief), painted in hard steps by `skyF`. Credit on the page: NASA's Scientific Visualization Studio.
- **The bale** (R7): its round end looks at him, turned a little to the middle of the road; sunny straw on top, the spiral, a pure white rim along the upper bow (`crown`).
- **The cow is drawn 1.25 times her hit box** (`COW_BIG`); at the touch the view lifts him 0.35 m and lets that go in 0.15 s. The rules know nothing of it.
- **The combine** (R7): Ben's own model for the red body; tires, lamps, glass, exhaust, teeth and the blocks that close the holes are made new by the packer, in their places (`combine()` in `scripts/build-alienrun-assets.py`). The reel turns in front, at two thirds of its old size: bigger it hid the lamps. No file = the old one made in code; a plane without its file gets the plain white bar again (`view.js`).
- **The plane's propeller** (R7, Ben's add-on): red blades, pale tips, a dark hub, the small nose light in it. Under 7.5 points it is a red disc with a pale ring, else two blades, each with a blur as long as one picture's turn: 25 degrees a picture, far from the quarter turn where a wheel seems to run backwards. Far away it stands 20 cm high, so it stays over the white edge. Over the moon: dark blades, turned a little to him (from the side it would be a line).
- **The plane**: `cross()` = over the moon, before its path begins; the path itself is the rules'. `level()` = its row stands under 71 m before the farm's end: through the barn.
- **Quality**: chaff and mist go first, then the far stalks; never a prop, an edge or the near corn.

## NEW YORK (R8: `city.js`; what stands where: `places.js#streetPlan`)
- **By the meter, like the farm**: `where()` = meters from New York's start, below 0 = still in the barn. It draws from 135 m before it: through the barn's back door first (its sky is a piece as big as the door, `uDoor`), over the whole picture from `INSIDE` on, when the camera stands under the roof. It has its OWN haze (`mine()`), so farm and city can stand in one picture, each in its own air.
- **Every color** in `colors.js#CITIES`; `city.js` holds none of its own, a test checks it. Times Square stands in the same haze, warmer over the last 60 m. R9: the curb turns round the cross street's four corners (3 m); the wet road = narrow broken streaks, one tone.
- **THE STREET'S PLAN** is pure and tested, once a trip from the run's own track: the cross street ends 4 m before the first row of the second half; every wrecking ball has an empty lot (10 m) on the side it comes from; no house, lamp, steam or fire escape in either.
- **The walls**: five shapes, drawn to their size; the windows are painted by the shader in meters (runs of 2 to 7, whole dark floors, every house another floor height and window width; far away a run is one soft fleck). Far houses are pushed outward in the vertex shader (`GAP_PT`), so the sky over the street is never under 74 points wide and the tower always stands in it.
- **The tower** is painted in the sky's shader, in points of the screen: it grows by the way, not by the distance. Gone from 35 to 60 m into Times Square.
- **Light in a lane**: a car's two soft cones and their broken streaks only, in its own lane; shorter before a prop that stands there and before him.
- **The cars come AT him** (`tuning.js`: `on`, `ON_FULL`, `ON_FROM`; `course.js#ownWay`): for the last 1.2 s they drive at 30 % on top of his speed, from 2 s on they start. `carRoom` keeps the lane before them free: no car drives through a prop or a cell (tested).
- **The wrecking ball** stays exactly where `poseOf` puts it; the chain is drawn from the crane's arm (14 m up) to it, so it leans by itself. **Barricade and drone carry their white themselves** (4 points thick from 1.2 s on; `P.white`).
- **Quality**: the steam goes first.

## THE DRONE (R9: `drone.js`; how it moves: `places.js#droneAt`)
- A flat racing quadcopter, its nose tipped 30 degrees down toward him, so the four rotors show as open rings. Hot pink, and nothing else in the city is. **No crate, no legs: the crate made it a box on the road.**
- Body + arms = Ben's model (900 triangles in `props.glb`, `drone()` in the packer); rings, hubs, blades + the white lip are code: thin rings tear when simplified. Without the file the body is plain shapes.
- **Its white edge is its own front lip** (both front rings + the bumper between them), no bar. Its shadow lies right below it, as wide as it is: it shows the air he ducks through.
- It swoops down from 2.3 s before him and hangs at its height from `LANDED` on (`tuning.js` mv 'swoop'); the hit box + the speed are R8's. Once he is under it, it shoots up + outward, the middle one straight up; none crosses him or another (tested); its shadow goes with it.
- The first drones of a run's trip 1 are a full row: there is nothing to do but duck.

## TIMES SQUARE (R9: `square.js`; the plan + the finish's clock: `places.js#SQUARE`, `squarePlan`, `LIFT`)
- **Every color** in `colors.js#SQUARES`. Same meters as New York (`CT.where`); the houses are `city.js`'s, 11 m from the middle, in Times Square's colors. None is drawn beyond 84 m: the sky in the middle stays open.
- **THE LIVE PICTURE**: he alone (`him.man`) is drawn a second time by a camera 4.2 m ahead of him, looking back, into ONE 256 x 320 picture, every second frame, after his pose and before the output. Every screen reads that one. Put back afterwards: `U.uEye`, `U.uPx`, the fog, `U.uLine`, the clear color, the target. It is cleared to alpha 1 and he writes alpha 0, so the screen's shader cuts him out.
- **THE GIANT SCREEN** is held 95 m ahead, as the tower was, until it stands 82 m behind the steps' foot (`giantAt`). The score's digits are one small texture, picked in the same shader: nothing is redrawn while he runs. Digits + the word BEST stand on this screen only.
- **The side screens**: about six in view; half show him in other crops, half slow waves of color, from `calm` on all show him (one cut, all at once). Their light lies on walls, sidewalks + crowd, hardly on the road.
- **THE CROWD**: one draw, three bodies, two rows behind the curb, none where a ball rolls through or its crane stands. Each puts its arms up at its own moment as he comes.
- **THE FINISH** runs on `beamTime` (the share of the beam's 3 s, not its meters): light, up, in, flash (`LIFT`). The WORLD STANDS STILL after 4 m (`standsStill`), in the view only: the rules run on. The cow is the farm's (`farm.js#lone`), the ship `ship.js` at 4 m. As his ship comes the score + the 500 slide down from under it (`F.slide`) and he leaves the giant screen (the side screens follow him up): he would rise in front of himself. The cow gets smaller as she rises, or she would grow toward the eye. The cut to the moon lies under the flash; there he leaps out of the ship and it darts off.
- **`U.uLine` = 0 in the beam + on the screens**: his outline turns pale before the sky; before the light it has to stay dark.

## THE SOUNDS (R7: `mix.js`, `ears.js`, `sfx.js`; the files: `assets/alienrun/sound/`)
Ben picked 38 ElevenLabs sounds. `python -P -E scripts/build-alienrun-sounds.py` copies them (one-shots byte for byte; the four loops get their own wrap before + after) and writes `sfx-set.js`: how long each is, where it is LOUDEST, the loop's window, its `?v`. A new take = its number in that script, then run it.
- **`mix.js`** = every number to tune: how loud, which class (TOP hits + big cell · WORLD · MOVE · SMALL steps, lanes, cells · LOOP), the ducking, the cells' notes.
- **`ears.js`** (pure, tested) hears the run once a tick and says what sounds WHEN. What comes toward him is armed early: the seconds to its arrival = his own speed walked along the track, so it fits every trip; **the loudest moment of the file lands on the moment in the game**; too late for the start = it starts inside the file. Once a row.
- **`sfx.js`** plays on the site's ONE audio context (`js/audio/engine.js`): unlocked by the first tap, rebuilt with it, silent when the site is. 16 voices at most, 4 loops. Locked, muted, held or away: nothing plays and NOTHING IS KEPT for later. Every sound can be stopped or moved (after a hit he is slow: what is under way is slowed so it still lands).
- **Steps** come from the picture, not from a clock: `alien.js#FEET` = the two moments of the run pose a foot lands (`alienrun-lab.mjs --feet <folder>` paints him at each). None in the air, in a slide, in the ship, held.
- **The places** both the picture and the ears need (the station's doors, the touchdown, the leap out, how near a rock passes) stand once, in `places.js`.
- SOUND in the LAB panel (`ar:sound`), `?sound=0`. Hear a run without a speaker: `alienrun-lab.mjs --sound out.wav --stage moon --from 0 --to 80` = the real player on an offline clock; `--film x.mp4 --sound` puts it under the recording.

## THE END CARD (`card.js`)
One line, the first that fits: within 2 % of his best (R8: 100 SHORT OF YOUR BEST), else the next stage was 10 s away at most at normal speed (NEW YORK WAS 7 SECONDS AWAY; in Times Square: THE STEPS WERE 14 SECONDS AWAY, up to 20 s, to the foot of the steps, R9), else 10 % at most under his best (310 SHORT OF YOUR BEST), else nothing. Never in a practice run.

## THE CLOUDS (R7: `clouds.js`)
One small picture made at load: four clouds + their mirror images. Three tones + a lit upper edge; **the tones come from the two or three BIG balls melted into one shape**: taken from the outline they made rings of small bows, a seashell. The sheet under him and the fall use the same picture. Under the lanes one step darker, but not where they meet (a pale cone stood there).
The fall: 48 whole clouds, each comes once, the small ones behind; the last has left 0.64 s after he is out (R8): the farm is already there under it. What stands on the farm is drawn before them (`renderOrder` -1), what is see-through waits until they are gone. The force field fades by itself (`hide(true)`), the ship falls on from its height (`view.js`: `fy`; the rules put him on the ground at the line). Nothing fades: a half-seen cloud is a gray oval.

## READING IT (R2: `colors.js`; R3: `props.js` for the moon; R4: `flight.js`; R5: `farm.js`; R8: `city.js`; `real.js` = the stand-ins of files that failed)
- REAL COLORS, on by default: every prop in the plain color of the real thing (`colors.js#REAL`), so color says nothing about the move. SHAPE does: low + wide = jump, hanging with a clear gap = duck,
  tall + solid = go around; + THE WHITE EDGE (`colors.js#EDGES`): on TOP = jump, UNDERNEATH = duck, none = go around. A cow has none: she is known by her shape.
- **Four props carry their white themselves, no bar** (R8: + the barricade's top plank, the drone's front lip) (a 1 at the end of their row in `EDGES`): the bale's rim runs along the upper bow of its round end, which looks at him (R7: turned away it was a box); the plane's is the front of its lower wing, read from the model (`farm.js#wingEdge`). Both as thick as `EDGE_PT` needs.
- The edge is drawn by the view, one flat bar a prop: at least 3 points thick on a 390-point screen from the moment he has to read it (1.2 s before), thinner beyond that.
- The flat, straight, pure white bar is only on what he jumps or ducks. The one thing he goes around that is white: the astronaut's suit (R6), with two red bands on every arm + leg, a gold visor, a flag on his chest + his pack. Headlights are pale yellow. Cells are cyan, both kinds are canisters, a big one has a ring. Lime is only him, his ship, its light + the beam. No orange, fire included: fire is pale gold, hot pink, crimson. Purple: the moon's crystals, the station's light strips + its mouth, the nebula, the re-entry's sky; never on a prop, never on the road (the test measures all of it).
- The old test colors (yellow jump, blue duck, red change lane, pink bounce, white cells) are the switch's other position: `shapes.js`.
- A new prop = its row in `tuning.js#KINDS`, `shapes.js`, `colors.js#REAL`, its shape in `real.js` (or its stage's own file) and, if he jumps or ducks it, `colors.js#EDGES`.

## THE LAB
Switches: `?seed= &stage=moon|flight|farm|ny|ts &trip=2 &auto=1 (or auto=bold) &fps=1 &real=0 &crashshield=0`. The LAB button (start + end screen): start at a stage (practice), REAL COLORS, trip 2 speed, same track, NO CRASH SHIELD (R6: the crash gives no shield back; such a run is practice), fps, COPY MY RUNS
(the last 50 runs of this phone, in its localStorage `ar:*`; each row says its rules, R1 to R9, and whether the crash gave its shield). A change of the rules = a new best (`ar:best9` now).
The top number is the live score; meters are on the end card.
Tests: `tests/alienrun-engine.test.mjs`, `tests/alienrun-lab.test.mjs`; in a browser `tests/integration/alienrun-lab.mjs` (`--stages "moon ny"`, `--touch`, `--shots <folder>`, `--props <folder>` = every prop alone, 1.2 s + 0.45 s before it arrives, `--gray` in black and white; `--pieces` = R6's 18 new pieces as he sees them, `--bounce`, `--speckle`; `--poses`, `--strips`, `--film`: his moves, a stage, the whole flight as pictures; `--speed`; R7: `--feet`, `--sound`) on a plain `node scripts/serve.mjs <port>`.
