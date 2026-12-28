# SIDEWAYS U4 — THE SOUNDS (Dec 28 2026)

SOUND + LOOK ONLY. RE-PUBLISH: NO. LOG_V stays 15; no rule, server, board or daily change. The standing text: docs/sideways.md "THE SOUND". The owner's decisions: docs/games/plan.md.

## What was built
1. **The files:** 32 new sounds (ElevenLabs, the owner's picks) + the four announcer lines + the storm's rain and thunder; the old takes, their switches, tests and credits are gone. TWO SETS: the first drive waits for the first alone; the second follows behind the title. `scripts/build-sideways-assets.py --only=audio`.
2. **The engine:** two loops, on and off the gas, cross-faded with equal power behind one shared gain; a throttle of its own (`sounds.js#gasStep`), for the sound only: a real slide takes the gas off, the tick the thumb lets go starts the way back. The surge, the rev at the start. `?enginevol=` (dB, −9 to +9).
3. **Pops, bangs, flames:** one sound a burst; the blast on every PERFECT, its big flame first; the crackle only after a long slide without a PERFECT; GEAR UP and BIG GEAR; NUCLEAR's own bang; an explosion at a streak of 15, 20, 30 and on; everything else one for one.
4. **The announcer:** NUCLEAR, TUNNEL CITY, BUSTED, NEW RECORD: never two at once.
5. **The look:** the braking semi has two big lamps and a bar, his amber goes dark once he brakes; the traffic appears later and quicker (`CAR_FAR` [62, 6]); EMBER is out of the day's storm and tunnel.

## Calls made
- Every level is set in THE PHONE's BAND (over about 350 Hz), not by the file's whole loudness.
- A corner may be judged a moment BEFORE the release: the crackle is allowed within 0.4 s either way.
- An announcer line asked for in the first 2 s waits until 2 s (so the tunnel's test link still speaks).
- A crash without the cop cuts a line that is being said.
- The rev after PLAY AGAIN is 10 dB lower ("half as loud" to the ear).
- The pop INTO a slide has no flame of its own.
- The siren starts a moment late if the second set was still on its way when he lit up.
- The explosion plays 0.12 s after its PERFECT, so that the blast is heard first.
- A missed jump is the barrier hit, low and soft, no glass.
- The rain starts again after iOS rebuilt the audio (before, it stayed off until the next storm).

## Traps found
- The game's own limiter flattened exactly the bangs (above: "THE ORDER OF LOUDNESS"). Only the recorded output showed it; every number in the table looked right.
- The surge's take is a lower rev than the loop under it: two engines at once. It runs at x 1.28.
- A phone locked in a chase, or an audio context iOS rebuilt, came back without the siren (older than this pass). `siren.owed` starts it again.
- Two browser tests pinned the past: seed 14 lost its GEAR UP with rule set v15; the streak line's test forced YOUR LONGEST into U2's one-line box. Both follow the game now.

## The ears (a helper that built nothing)
Two 60 s drives by night off the game's own output, with and without the music: `Downloads\NEON\sideways-shots\U4\drive-easy.m4a` · `drive-hot.m4a` (`-music-off`). Round one: 69 of 75 answers right, two causes (the limiter, the surge). After the fixes, both drives recorded again: 75 of 75.
The first round is kept in `before\`. Now: the game's limiter takes 1.5 dB at most (it took 8.6), the highest sample is -1.6 dBFS, the biggest bang is 7.9 dB over the engine, the surge and the loop climb together to within 0.02,
no two lines together (the closest 0.11 s apart), the music at a third under every line and back in about half a second.

## Open for Ben
1. The engine's level by ear, on the phone: `?enginevol=4`, `?enginevol=-4`, or as it is.
2. The music lies about 17 dB under the engine on the gas (14 off it), default sliders: louder, or right for street racing?
3. About 76 release pops and 30 chirps a minute in both drives: right, or fewer?
4. NEW RECORD never speaks in the daily: a daily run has no old best on the phone. On the test page, or with no account best, it goes by metres, so it can speak before the corner record falls.
5. The sound files have about 20 KB left under the 760 KB line: a new take means an old one out, or a new line.

## The numbers (the build PC, 390 x 844 @3x, 4x CPU)
| line | the line | now |
|---|---|---|
| speed | 60 fps | 59.9, night + day; 0 of 4,683 frames over 20 ms. A whole run with sound: 1 of 1,863 by night (33 ms, no script of ours in it), 0 of 1,864 by day |
| code | 970 KB | 915 |
| draw calls | 52 night · 45 day | 47 · 31 (the box car 49 · 33) |
| own garbage | 4 KB/s | 3.4 by day, with sound |
| NO LEAK | 1 MB | 0.60 to 0.79 |
| sound files | 560 KB first set · 760 all but rain + thunder | 435.7 · 740.4 |

Tests: units 4,945 (+ the new ones on one core) · match with rivals 138 / 138 · smoke 48 / 48 · e2e-sideways 34 / 34 · the daily all OK · the lab's sound 49, traffic, chase 36, NEON 56, streak 79, see line 24, speed 20, alloc 8 · v13 44 · weather 138 + 13 · the ears 75 / 75.
The see line's section was red on main before this pass: rule set v15 had left one car on two pinned roads. The engine picks them now.
Not tested: a real iPhone, a full weather / size matrix, season runs.
