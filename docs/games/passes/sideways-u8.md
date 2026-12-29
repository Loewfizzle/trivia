# SIDEWAYS U8 — STARRY NIGHT, STRONGER NIGHT SHADOWS, UNSTOPPABLE (Dec 29 2026)

LOOK + SOUND ONLY. RE-PUBLISH: NO. LOG_V stays 15; no rule, server, board or daily change. The standing text: docs/sideways.md "U8". The owner's decisions: docs/games/plan.md.

## What was built
1. **Stronger shadows by night:** yours 0.85, the others' 0.62 (the order's upper line: 0.78 and 0.55 were only a small step on the screen), in fog 0.65 of that. Median road light under the cars at 390 px, before → now: clear 71 → 59 %, fog 69 → 53 %, snow 70 → 56 %, storm 65 → 50 %.
2. **Room:** old history moved from view.js, stage.js and fx.js to docs/sideways.md, no code changed (acorn's tokens identical).
3. **Five painted night skies:** two gears of the clear road, fog, snow, storm. Still while you drive. The horizon melts, the sun in the water is a soft path, the strokes lie in the water and the fog, the snowfield is a cold blue. night-3, night-4 and the three CC0 photographs are gone.
4. **The living sky at NUCLEAR**, by night and by day (the sunset melts into its painted version). In the tunnel and under reduced motion: as before.
5. **UNSTOPPABLE** at a streak of 20, once a streak. `?sky=starry` is gone.

## Calls made
- Behind the score's corner the painted strokes are softened and darkened in the picture itself (`scripts/sideways_starry.py#CALM`).
- The fog's pools of the edge colours are seen through violet: green over violet turned grey.
- The strokes in the water and on the fog are the sky picture's own marks, not a new picture.
- A GEAR UP under the dark beat does not cut the sky: the new gear's sky is simply the one that wakes.
- The day's melts load behind the opening, only while no car drives. A very quick first tap can meet NUCLEAR before its melt is there: then the still sky gets richer in colour.
- The shadows by night fall 1.4 times as far (`SHADOW.far`): at the upper line they were still hidden under the car.
- The living sky has its own numbers in every zone (`LIVE`): by night the strokes are there anyway, so the storm, the snow and the fog go further.
- Every colour pair stayed over the neon line in its own zone, so no list changed.

## Traps found
- `texture2D`'s third number is a BIAS on the mip level, not the level: a soft read near the sun needs 5 to 6.
- A soft read whose softness changes quickly across the sun shows the sun's edge again as a block.
- The test page keeps the streak's level at 3: the living sky must follow the streak's EVENT.

## Fresh eyes (a helper who did not build it: 24 pairs, two clips, `Downloads\NEON\sideways-shots\U8\`)
- YES: no black holes under the cars, the road, cars and gems first, the score reads, NUCLEAR by day is the big moment, the day is the same outside of it, the living sky comes and goes without a jump, the skies stand still.
- NO, all fixed after his round: the shadows were still not seen at first glance (they fall further now) · NUCLEAR's sky by night hardly differed in the storm (every zone has its own strength now) · crumbs in the sun's path (a softer read, moved by the ripples) · a line at the horizon in the storm, the snow and the fog (they melt further) · the snowfield too light for a night (a deeper blue) · slate grey behind the score in the storm (blue) · the gold swirl behind the gold STREAK (calmer, darker).
- Second look, on the fixed code: no blocks, the shadows seen (yours in the fog still faint: the order's 0.65), the snow's road first, the score at least as good, nothing beside the number. Fixed after it: NUCLEAR's sky by night in the snow and the storm (brighter: up to 0.62 of full, the edge's tubes stand at 1) · a straight pink strip under the horizon in the living fog (the band's last row was smeared down over 34 rows: by night the handover now ends AT the horizon outside the clear, where that smear is the skyline's reflection, and the richer colour grows from the horizon down) · a one-pixel light line down the right edge (a clamped picture coordinate makes the chip take the SHARP picture) · the day's melts are sent for all at once, so that a quick first tap has them too.
- Left: the clouds below the road are smooth beside the painted strokes; a little slate in the calm storm sky.
- Left on purpose: the second gear's skyline is drawn in loose strokes, as in the owner's own picture.

## THE LINES (none moved)
| line | limit | U8 (U7) |
| --- | --- | --- |
| the game's code | 970 KB | 947 KB (962) |
| draw calls night / day, NUCLEAR + a chase | 52 / 45 | 49 / 32, box car 51 / 33 (the same); in the fog by night 50 |
| our own garbage, night / day | 4 KB a second | 2.5 / 3.0 (2.4 / 3.3) |
| three.js' garbage, night / day | 72 / 48 KB a second | 51.6 / 29.2 (51.9 / 28.9) |
| NO LEAK (20 s kept) | 1 MB | 0.60 to 0.73 (0.61 to 0.72) |
| sound files | 560 / 760 KB | 344 / 681 (344 / 661) |
| 4x CPU, 390 x 844 at 3x, NUCLEAR + a chase, the hardest road | 60 fps, none over 20 ms | 59.9 fps, 0 of 1171 (night, day, both cars) |
| 4x CPU, THE LIVING SKY fully alive, a chase: both gears, fog, snow, storm by night, the clear road by day | the same | 59.9 fps, 0 of 692 in each |
| sky pictures before the first drive, night / day | no more than today | 466 KB (601) / 454 KB (454), the day's melts 155 KB behind it |

The living sky costs the graphics chip about 1 ms a frame on the build PC; no draw call and no program more.

## Reds met, each with its cause
- The lab's `speed` drives in the tunnel (`?from=25`), where the living sky never wakes: it would have passed whatever that sky costs. `SPEED_FROM` + a check that the sky WAS alive.
- The day's melts began to load a quarter of a second before the stage was open: `view.opened()` now.
- The zones' own numbers made a function a frame while the sky crossfades (caught by the source test): plain vectors, made once.
- The cars' longer shadow had moved the gem's too: `carShadowAt` is the cars' alone.
- e2e-sideways-daily looked after a fixed 2.5 s; the very first warm-up takes 2 s on a free PC. It waits for `ready`, then gives it the 2.5 s.
- The lab's `load` counted four skies a look; by day there have been two since U7 (it follows the clock: seen by day only). It counts `SKY[look].length`.
- sideways-cards read the jets' sprites the moment the GEAR UP's event was seen; they are born a frame behind it, so a quick poll read 0 (the live version does the same, frame for frame). It takes the most of the first 12 ticks now.

- The cloud's first run: nine of ten jobs green, unit 4/5 cancelled with not one test run: its checkout hung for its whole 15 minutes, although git's own give-up limit (Dec 26) was set. That limit works on a silent line (tried on three kinds: 8 s each); the likely cause is a line that crawls just above it, the log does not say. Every job's checkout has 3 minutes now, then a second try on a new line (tests.yml, harbor.yml, pinned in tests/workflows.test.mjs). The second try itself has not been seen in the cloud.

## TESTS (on the final code)
e2e-sideways 34 of 34 · the daily 32 of 32, by night · the match with rivals (three phones, a late joiner) 65 of 65 · smoke 48 of 48 · v13 132 · the weather's look, fairness and zone changes 144 · cards 265 · the ears 12, 28 of 28 lines right · the lab: look + load + title 162, sky 61, neon 50 (every night pair over the line, the weakest 47 of 32), streak 81, traffic 27, chase 36, fx 63, sound 71, speed by zone 36, speed + alloc 28. The day old against new, six zones, the same tick: not one pixel different. The share picture by day and by night, the daily's pages by night: looked at.

Only the sound section, the ears and the neon by day ran before the last fixes at the night's horizon (no sound changed in them, the day stayed the same to the pixel).

## NOT TESTED
A real iPhone, WebKit, a phone's speaker, the full matrix and season runs (the last two by the order) · the EIGHT-phone match (this pass touches no match code).

## OPEN FOR BEN
1. The shadows by night stand at the order's upper limit (0.62 / 0.85) and fall 1.4 times as far as before; your own in the fog is still faint (the order's 0.65 of it). Right so, or stronger in the fog?
2. NUCLEAR's sky by night is smallest in the storm (its sky is dark by itself). Enough, or more, although it would then come close to the road's white edge?
3. The second gear's skyline is painted loosely, as in the picture he gave: leave it, or a cleaner one?

## FOR THE NEXT PASS (TUNNEL CITY)
23 KB of code are free (947 of 970). The tunnel's entrance is still grey by day. The lab's `speed` drives in the tunnel unless SPEED_FROM names a stage. The clouds under the road are smooth beside the painted strokes.
