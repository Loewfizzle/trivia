# SIDEWAYS U6 — THE OLD ENGINE BACK, REAL FIRE, DEPTH (Dec 28 2026)

LOOK + SOUND ONLY. RE-PUBLISH: NO. LOG_V stays 15; no rule, server, board or daily change. The standing text: docs/sideways.md "THE FIRE", "THE SOUND", "U6". The owner's decisions: docs/games/plan.md.

## What was built
1. **The engine:** the loop from before U4 (`engine-loop`, "car rev.wav" by erik90, CC0) is THE engine again, lower (0.74 to 1.02 by the speed) and moving softly with U5's revs (0.9 to 1.1). `engine-on`, `engine-rev` and the creep are gone. `?engine=old` plays it untouched, as before U4; `sounds.js#ENGINE_NOW` is the one word that picks the default.
2. **The music:** really 3 dB louder (1.02 · 1.19 · 1.33 · 0.78 in a chase).
3. **The fire** (`fx.js#JET_F`, `JET_FLOW`): one heat eaten by a noise that runs back: white core, body, outer colour, torn tips, no edge. Lengths, widths, bursts, colours by level: as U5.
4. **The light** (`light.js`, new): ONE sun for your car, the rivals, the traffic, the cop, the gem and every shadow. Four flat steps, darker toward the wheels, one streak of gloss. The next pass turns one number, `LIGHT.dir`.
5. **The shadow:** soft, away from the light, day and night, in the road's shader (yours, on the ground and in a jump) and in the lamps' draw (the others'). **The lean:** out of the slide, up to 0.2 rad.
6. **The gem:** always one dark and one bright side, three inner facets, a glint, a shadow on the road.
7. **Small things:** the sparks' glow twin rests only at NUCLEAR · NUCLEAR's ribbon core a quarter of the width · the ring thins from 0.88 and stops at 1.5 pt · a near miss below NUCLEAR shoots out 2.75 m.

## Calls made
- The engine's level is -26.5, not -26: over all frequencies -26 would have been only 1.7 dB under U5's (2 were asked).
- The screech went down with the engine (-24.5 to -35.5), to stand 9 dB under it (U5: 8.6).
- The bangs keep their own levels; the old line "at most 10 dB over the engine" cannot hold against a quieter engine and is gone.
- The noise has two octaves a layer, not three (cheaper); the grid's rule holds (64 cells, exactly x 2).
- The box car's sparks twin rests under any flame (else 53 draws there).
- Your car no longer casts into the sun's map and the jump's blob mesh is gone: the road's shader draws one shadow, on the ground and in the air (the order was to join the sun's shadow by day and keep the blob for jumps; both showed two shapes).
- The other cars' shadows are quads in the lamps' draw: no new draw by night; by day that draw now shows with traffic in view.
- The gem's tones go by each side's bearing to the sun: by plain angle, half the gem went dark at some turns.
- The scenery's own sun stands higher than the cars' (same side), so that a barrier's shadow stays short on the road.
- WHAT'S NEW stays as it is (the big one comes with the last pass).

## Traps found
- The old engine loop is bassy: on a phone it lies 11 to 12 dB under U5's, in headphones only 2 to 3. Two numbers, always.
- The start's fade in was cut short in U5 as soon as the revs moved; it is a real 0.25 s now.
- The backup music player stops at 1 and would have been asked again every frame at 1.02: its hands say `most: 1`.
