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

## Fresh eyes and ears (strangers, no hint what to look for)
- YES to every question: the car looks solid, one fixed light, the fire is real and belongs to the car, three levels told apart, the cop's roof, the gem solid and found as fast as before.
- They found three faults, all fixed: the gem's shadow by night read as a hole; a jump by day showed two shadows; one gem side was cream white.
- Taste only, left to Ben: the traffic's night shadows are quite black; in fog the car's shadow is as strong as in clear air; the engine may be faint beside the bangs on a small phone speaker.
- A second stranger on the final pictures: YES again to all the order's questions (one shadow in the jump too). One wider question got a NO: the gem's sides alternate gold and amber, as its cut always did, so at some turns its left side is darker than its right although the sun stands left. Left as it is (a new cut, not a number). Small, close up only: ragged edges of the shine at 90 degrees of slide and on the cop's roof.
- By numbers (80 of 80 sound lines right): the engine at full pull -29.2 dB phone, the screech 9.1 dB under it, the highest sample -1.45 dBFS, the engine's strongest tone 179 Hz at most, its own sound above 1.5 kHz never nearer than -25 dB.

## THE LINES (none moved)
| line | limit | U6 |
| --- | --- | --- |
| the game's code | 970 KB | 942 KB |
| draw calls night / day, NUCLEAR + a chase | 52 / 45 | 49 / 33 (box car 51 / 34) |
| our own garbage, night / day | 4 KB a second | 2.8 / 3.1 |
| three.js' garbage, night / day | 72 / 48 KB a second | 51.3 / 29.1 |
| NO LEAK (20 s kept) | 1 MB | 0.58 to 0.71 |
| sound files | 560 / 760 KB | 344 / 648 |
| 4x CPU, 390 x 844 at 3x, NUCLEAR + a chase | 60 fps, none over 20 ms | 59.9 fps, 0 of 1171 (night, day, both cars) |
| 4x CPU, the ten weather cells | the same | 59.9 fps, 0 of 800 in each |

**The one speed red and its cause:** the first night drive had 12 late frames of 1159. The Windows event log has Defender's health report at 20:44:33, in the middle of those 20 s; nine drives after it (five on U6, four on the code before the pass, with the lab's own heap steps too) had 0, and so had the lab's own four after that. The lab's speed line now names each late frame's tick + clock time, so that a bunch from outside can be told from the game.

## TESTS (on the final game code)
Unit: all green, the ten new or changed files also on ONE core (104 of 104). e2e-sideways 34 of 34 · the daily all green · the match with rivals 138 of 138 (eight phones too) · smoke 48 of 48 · v13 · cards 193 of 193 + the gate · the lab: chase 36, traffic 27, jumps 35, the crash + the share picture 49, sound + the way back (mute, lock, a rebuilt context) 67, fx 63, speed 20 · weather: every section. The seven links opened with no error.

One red on the way that was not SIDEWAYS': `harbor-moments` (the city's schedule) read one 40 ms on the wall clock and went red on a busy PC (42.1). It counts the planner's work now (an hour 3,372 reads, a day 34,877).

## OPEN FOR BEN
1. The start's rev (`engine-rev`) is gone with the ElevenLabs engine: the run starts with the old loop fading in. Right so?
2. The engine on your iPhone: right, louder, softer (`&enginevol=4` / `-4`), or `&engine=old`? Loud enough beside the bangs?
3. The screech went down with the engine: do the slides feel empty?
4. The louder music: right?
5. The shadows: the traffic's by night, and your car's in fog: softer?
6. The gem's sides alternate gold and amber, so its dark side is not always the one away from the sun: a new cut in a later pass, or right as it is?
7. Still open from U5: GEAR UP shooting the flames out · 13.75 m at a streak of 30 · NEW RECORD silent in the daily.

**ANSWERED (Dec 29, SIDEWAYS U8, docs/games/plan.md):** no rev at the start · the engine, the music and the gem's sides stay · the screech: 3.5 dB louder since U7 · the shadows: softer in U7, stronger again in U8 · GEAR UP's flames and the streak of 30 stay, NEW RECORD stays silent in the daily.

## NOT TESTED
A real iPhone, WebKit, a real phone call, the full matrix, season runs (the last two by the order).
