# THE ALIEN RUNNER, R5: THE FARM (Dec 31, 2026)

The farm gets its real look from the crash to the barn, the flight gets three small fixes. https://neonspeakeasy.com/alien-lab · the farm alone: https://neonspeakeasy.com/alien-lab?stage=farm · the flight: https://neonspeakeasy.com/alien-lab?stage=flight. RE-PUBLISH: NO.

## THE RULES: NO CHANGE
`engine.js`, `course.js`, `tuning.js`, `bot.js` and the golden file are the same byte for byte. Runs stay marked R4, the best stays. No other game's file changed.

## REAL NOW
- **The flight's three fixes**: the force field is a full bubble (135 x 112 points, soft rim, two highlights, hexagons that light up from the side a rock comes by); open space has the Earth's night side below (land, coast, clusters of towns, outside the lanes) + dust at the outer edges; the re-entry flies over separate scalloped clouds, town lights only in the gaps.
- **The crash**: the last clouds tear past him, the farm's own ground rises, the ship leaves a dark furrow with thrown dirt along its real path, he leaps out with the farmhouse and the silo standing in the moon.
- **The pasture**: hills, trees, a power line, mist in the valleys; fences that break into six big pieces (only the section he hits); cows that watch him come, squash under him, spring back, shake their heads.
- **The corn**: it rises behind this run's last fence or cow; banks on both sides, real stalks out to 45 m, they sway, bow as he runs by, bow in a wave under the plane. Round bales with one bold spiral. The combine with a turning reel, headlights, chaff on the corn side.
- **The crop duster** crosses the moon as a dark shape, drops in, its shadow first. Near the farm's end it comes level, through the barn.
- **The barn**, 46 m, both ends open. Sky and haze turn to New York's inside it; New York's blocks start at 20 m.

## STAND-INS
New York and Times Square: plain blocks. Every sound: none.

## CUT
Nothing, the CUT FIRST list included.

## NAMED CALLS (Ben's to overrule)
- **Grass grows between the lanes**: the wheel tracks alone did not show where one lane ends.
- **The farmhouse is 1.3 times its first size** and stands nearer to its silo, so both stand inside the moon at the leap.
- **The bale is turned by 36 degrees**: straight on, its round end could not be seen and it read as a box. Its white edge is as wide as the bale now (1.42 m, was 1.6).
- **A combine he ran into swerves off into the corn**: else it drove over the camera.
- **New York's towers stay low until he is well inside the barn**: they stood behind its roof.
- **Her squash and head shake are short**: a quarter of a second after the bounce she is out of the picture, so most of it happens unseen.
- **The cow's eyes are made new in the packer**: the model's were a smear at this size.

## THE COW'S SKIN
Her file has 551,000 triangles. The first step of the packing (corners pulled together on a grid) tore 1,031 open edges into her: dark specks in her face. `build-alienrun-assets.py#coarse` now cuts a closed new skin out of a grid; 0 open edges before and after the decimator. Use it for any model this fine.

## THE FRESH EYES
One reviewer who built none of it, pictures at phone size in color and in gray, next to three of BOT BLITZ, two rounds.

| found | done |
|---|---|
| dark wedges in the corn's bank | the bank rose in steps of 7 m; it rises by the meter now |
| the road is flat, the lanes don't read | the two tracks of a lane stand closer, grass between the lanes |
| the crash opens on one flat color, then big flat clouds, a scrap of moon | puffy clouds in two depths; the moon waits until they are gone |
| the moon is not behind the house | the house is bigger, inside the moon |
| the bale is a cup with a lid | one thick spiral of 1.5 turns, the edge on its crown |
| the corn begins as two dark fir trees | single stalks first, the wall behind them later |

Left as they are: **the cow 1.2 s away is small and grayish** and **the plane reads late** (sizes, colors and the place of its edge are the brief's); the pale band on the energy cells; the barn inside is dark (the brief's colors).
His last word: no MUST left. Against BOT BLITZ, from the first round: moon, sky, corn, combine, barn front, space, re-entry and force field as good or better; the props are smaller at the moment he has to decide.

## THE SPEED
Chromium on the Beelink, 390 x 844 x 3, the processor slowed 4x, the bot at the wheel, 40 s each.

| stage | fps | 95 % of the frames | the worst | over 20 ms |
|---|---|---|---|---|
| the farm, all of it | 59.9 | 16.8 ms | 17.0 ms | 0 of 2397 |
| the flight, all of it | 59.9 | 16.8 ms | 16.9 ms | 0 of 2397 |

Over the whole farm at most 35 draws and about 60,000 triangles a frame. Not measured: a real iPhone.
A lost graphics context comes back in the corn. `props.glb` failing: the blocks of cow and plane stand in. The real-touch run: all fine. The page loads in Chromium + WebKit. The unit suite on the final code: 5,120 of 5,120.
