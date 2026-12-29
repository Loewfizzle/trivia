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
- Left on purpose: the second gear's skyline is drawn in loose strokes, as in the owner's own picture.
