# SIDEWAYS U5 — FLAMES, THE NEW ENGINE, NUCLEAR, THE CRASH (Dec 28 2026)

LOOK + SOUND ONLY. RE-PUBLISH: NO. LOG_V stays 15; no rule, server, board or daily change. The standing text: docs/sideways.md "THE FIRE", "THE SOUND", "U5". The owner's decisions: docs/games/plan.md.

## What was built
1. **The engine:** one loop by revs of its own (`fx.js#revStep`, one call a frame): down as a slide starts, climbing all through it, a breath at the release, then the pull. The sound and the jets' length read the same number. `engine-off` and `engine-surge` are gone.
2. **Pops, chirps, music:** no pop into a slide; one rule for a release's pop and its flame; one chirp every 2 s at the most; the screech 3 dB softer; the music louder (0.72 to 0.9).
3. **The jets:** one mesh, one draw. HOT 2.2 m, ON FIRE 3.7, NUCLEAR 5.5, longer at a streak of 20 and 30; they shoot out on a PERFECT, a clean jump, a near miss.
4. **NUCLEAR's ignition:** bang, jets, both ribbons, one flat ring, the world behind the road dark for a moment.
5. **The crash:** one jagged star at the point of contact, six pieces in the car's paint, comic puffs. No smoke in a slide.
6. **The lights:** flat ellipses on the road (your tail light, the cop's two, the braking semi's); the braking semi = two lamps and a bar; two flat wedges as the cop closes in.
7. **The tap bug** (`gasStep`, now `sounds.js#slideStep`): a tap after a slide counted as a second release and stretched the slide's length. The length freezes at the first release.

## Calls made
- GEAR UP shoots the jets out too (5.5 m); its own two tail flashes and the long drift's 1-in-3 flash went with the old tail flash.
- The share picture shows the flame of the run's own highest level, HOT's at least, shot out 2.75 m and straight back.
- A lost streak ends a burst that is still out, so that the stutter is seen.
- The ring gets thin at its end instead of fading; it runs along with the car.
- The cop's wreck: the same star, its pieces in his pale colour.
- The dim takes the tunnel's walls too, never its rings, the rain, the snow or the mist.
- The braking semi's red pool got the same two hard steps. His driving lamps are a little lower (6 x 4.5 pt), so that the braking ones still jump in size.
- The cop's roof halo is smaller (8 to 5.6 m); his pools are at full strength by day. The wedge that is not flashing keeps 55 %.
- The red light on the road stays out in the gaps of a lost streak's stutter.

## Traps found
- The jets' program compiled in the middle of the first run: the warm frames' own `update()` hid the jets before anything was drawn. `WARM` keeps them in the picture behind the opening.
- An `if (level lost)` with a burst still out hid the whole stutter (the unit test's stand-in three.js found it, no picture did).
- A ribbon laid at full width from its first piece starts with a blunt cap: the ignition's ease in over a few frames.
- Half of the chirps began 0.02 to 0.12 s before a PERFECT's blast that cut them off (the corner is judged just after its slide). A chirp now waits 0.13 s, and a blast in that time has the moment alone.

## Fresh eyes and ears (a helper that built nothing; 24 shots + 2 clips + 4 recorded drives: Downloads/NEON/sideways-shots/U5)
Yes to: the flames touch the car in every shot · the red tail lights are clear · the three levels are told apart · NUCLEAR is blue + violet by day · nothing ahead is hidden · the braking semi is two lamps and a bar · the jets end at the cop · the star at the point of contact · no smoke in a slide · it looks like the target.
Found and fixed: GEAR UP's wide soft ring on the road (now the flat ring, in the new pair's colour) · two white ribbon stubs in the ignition's first tenth of a second (now NUCLEAR's own colours) · the wide red halo of traffic's and cops' tail lamps by night (2.75 to 1.5 m) · the chirp above.
Left: the storm's tyre spray and the gem's grab stay soft (weather; an older look the owner knows).
Seen afterwards by posing: a traffic car and a gem are drawn over the flames, day + night.
Recorded: the longest stay on one note 0.7 s (easy), 1.7 s (hot) · small / big pops a minute 16 / 16 and 6 / 24 · chirps 15 and 11 (18 and 17 before the last fix) · highest sample -1.5 dBFS, none over full scale · the order of loudness as U4 set it.
- The draw calls stood at 53 in one frame (night, the box car, NUCLEAR + a chase; U4: 52 there, measured now, U4's log had it without NUCLEAR). The sparks' bloom twin rests while the jets are lit: 52 again.
- OLDER THAN THIS PASS: the tunnel's walls + rings compiled at its mouth, in the middle of a run (U4 the same: 48 to 52 programs; two frames of 50 and 83 ms at 4x CPU). Found by one 33 ms frame in the night storm that came back at the same tick. The warm frames draw them now: 0 of 2,968 frames over 20 ms from the storm into the tunnel.
- OLDER TOO: `stage.js#onOut` played the whole run again in THE CRASH's own frame, a check only the lab's panel reads. One 33 ms frame after a 31 s run, longer the longer the run. It is worked out now when somebody reads it: 0 of 92 frames of the crash over 20 ms, night and day.

## THE LINES (none moved)
| what | the line | U5 |
| --- | --- | --- |
| code | 970 KB | 925 |
| draw calls, NUCLEAR + a chase on the hardest road | 52 night / 45 day | 50 / 34 (the box car 52 / 36) |
| our own garbage, with sound | 4 KB a second | 2.3 night, 3.6 day |
| three.js' own | 72 / 48 KB a second | 51 / 29 |
| NO LEAK, 20 s of driving | 1 MB | 0.6 to 0.7 |
| frames at 4x CPU, 390 x 844 at 3x | 60 fps, none over 20 ms | 59.9, 0 of about 1170 in each of four drives; with every sound 0 of 1865 |
| sound files | 560 / 760 KB | 371 / 676 |

## OPEN FOR BEN
1. The engine by ear on the iPhone: right, or `&enginevol=4` / `-4`?
2. The music is louder now (0.72 to 0.9): right, or more?
3. GEAR UP also shoots the jets out: keep?
4. The jets at a streak of 30 reach 13.75 m on a PERFECT: right, or too long?

**ANSWERED (Dec 29, SIDEWAYS U8, docs/games/plan.md):** the engine stays as U6 left it · the music, GEAR UP's flames and the flames at a streak of 30 stay.

## TESTS (on the final code)
A match with rivals (2, 3, 4 and 8 phones), e2e-sideways 34 of 34, the daily, smoke 48 of 48, v13 44 of 44, the lab's fx, traffic, chase, streak, sound, run, jumps, wreck and share picture, the weather's look, lights, moment and tunnel, ten zone cells at 4x CPU, two recorded drives.
REDS FROM A FULL PC, not from the code, for the next pass: a timing section beside a match = hundreds of long frames; the EIGHT-phone match beside anything heavy (my own lab sections, then twelve simulations of another pass at 99 % CPU) = getting ready takes 8 s, not 3.5, pages freeze past their 5 s GO window: NO GO. Look at the whole PC's load before starting it.

## NOT TESTED
A real iPhone (nor WebKit) · the full weather and size matrix, season runs · THE CHASE's wedges at their full 70 pt (58 seen) · how the engine and the music's level sound on a phone's speaker.
