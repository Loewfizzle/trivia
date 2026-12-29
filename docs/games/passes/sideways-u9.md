# SIDEWAYS U9 — IMPOSSIBLE, THE WORDS ON THE SCREEN, REAL SNOW (Dec 29 2026)

LOOK + SOUND ONLY. RE-PUBLISH: NO. LOG_V stays 15; no rule, server, board or daily change. The standing text: docs/sideways.md "U9". The owner's decisions: docs/games/plan.md.

## What was built
1. **One crossing starts everything** at a streak of 20 and 30: the explosion with its ring, the dark beat, the living sky, the word, and the voice half a second after the bang. Before, an ESCAPED (3 links, 19 to 22) spoke without its explosion, and the sky never woke at 20. 15, 40, 50 and so on: explosion and ring, by crossing too.
2. **IMPOSSIBLE at 30**, every time (`say-impossible_1`, 16 KB, level and trim as UNSTOPPABLE's). Speaking order: BUSTED, TUNNEL CITY, IMPOSSIBLE, UNSTOPPABLE, NUCLEAR, NEW RECORD.
3. **The words** UNSTOPPABLE and IMPOSSIBLE in NUCLEAR's place, on one line. PERFECT never prints under a streak's word any more.
4. **The snow** is a flat, still field with a few long low drifts, each with one crisp crest, by day and by night.
5. **Headlights by day:** fog and snow 0.75 (0.5), storm 0.95 (0.7).
6. **The night towers:** plain slabs, dark roofs with a thin lit edge, their neon at 57 %. The bridge and its fan as they were.
7. Test links: `/sideways-play?streak=unstoppable` and `?streak=impossible`.

## Calls made
- GEAR UP and a zone's name hold the word's place too, not only ESCAPED!: the word follows them, whole. At a bridge with both it can come about 2.6 s after the bang; the voice stays where it is.
- The streak is lost while the word waits: no word.
- "A phone that comes back" = more than half a second driven unseen.
- PERFECT also gives way to ESCAPED! in the low place before a jump, where the two share one spot.
- Over 30 before UNSTOPPABLE was said: UNSTOPPABLE is dropped.
- NUCLEAR and 15 in one jump: both, as before (15 has no word and no voice).
- The clouds under the road in the snow by night are gone, and the living sky no longer colours the snowfield: both read as puffs.
- All six tower shapes were calmed, not only the sunburst and the stepped crown: the others had bright roofs too.

- A taken place has to be free for 0.17 s before the word comes: ESCAPED! and a GEAR UP can follow each other with a gap of a few hundredths, and the word was cut there.
- The snow's drifts by night are drawn a little stronger than by day's numbers: at the first look they could hardly be seen.

## Traps found
- `new THREE.Vector4()` has w = 1: as "off" it switched the towers' dark roof on for the night bridge.
- The lab's `fx` section expected a flash for every PERFECT; a PERFECT that brings a word has none now.
- A word that waits for a free place must not start at the first free tick: the next message can come one to three ticks later. The turn is pure now (`sounds.js#wordStep`), so every gap is a unit test.
- The word's turn belongs in a file without three.js, or no unit test can reach it.

## Fresh eyes (a helper who did not build it; pictures and two clips: `Downloads\NEON\sideways-shots\U9\`)
- YES: real snow by day; real snow by night too, weaker (one flat blue where no crest is in view) · UNSTOPPABLE and IMPOSSIBLE whole, at least 17 px from the edges at their widest · nothing printed over them · road, cars, gems and gaps first in the new snow · the towers calmer · the rest as before.
- NO, fixed: UNSTOPPABLE was lost after an ESCAPED! when GEAR UP followed at once (the place was free for 1 to 3 ticks). Second look, on the fixed code, three roads: the word comes whole.

## THE LINES (none moved)
| line | limit | U9 (U8) |
| --- | --- | --- |
| the game's code | 970 KB | 951 KB (947) |
| draw calls night / day, NUCLEAR + a chase | 52 / 45 | 46 / 29, box car 48 / 30 (49 / 32, 51 / 33) |
| our own garbage, night / day | 4 KB a second | 2.9 / 3.1 (2.5 / 3.0) |
| three.js' garbage, night / day | 72 / 48 KB a second | 52.0 / 29.4 (51.6 / 29.2) |
| NO LEAK (20 s kept) | 1 MB | 0.58 to 0.80 (0.60 to 0.73) |
| sound files | 560 / 760 KB | 344 / 697 (344 / 681) |
| 4x CPU, 390 x 844 at 3x: the snow by day and by night, the hardest road, both cars | 60 fps, none over 20 ms | 59.9 fps, 0 of 1171 |
| 4x CPU, the clear road by night, a streak of 30 crossed every 3.2 s, a chase | the same | 59.9 fps, 0 of 1171 |

## Reds met, each with its cause
- `file-hashes`: built before the preload list; the order is preload list first, hashes last.
- The night bridge went black: a bare `new THREE.Vector4()` (w = 1).
- A tower's lit edge stood 0.18 m over its top (its own test).
- The lab's `fx` waited for a flash at every PERFECT.
- `sideways-rev` had one line of the old speaking order pinned.
- The lab's `fx` speed line at a GEAR UP: 2 of 148 frames over 20 ms while three other browser jobs of mine ran beside it. That reading is not valid (the section needs a quiet PC, docs/testing.md); measured alone: 63 of 63.

## TESTS (on the final code unless named)
The whole unit suite 5027 of 5027, every seed; the crossing + speaking-order files once more on ONE core, 34 of 34 · one match with rivals (three phones, a late joiner) 68 of 68, after the last fix · the ears 4 of 4, all 13 lines right (IMPOSSIBLE 18.0 dB over the engine, the other lines 17.4 to 17.8) · the lab: marks 15, fx 63, sound + back, streak 81, sky 61, speed + alloc 28, speed in the snow by night 5 and by day 5, with the streak of 30 6 · the weather's look and fairness 130 · smoke 48 of 48 · every link opened once, no error.
Before the last fix (one word's waiting time and the docs; nothing else moved): e2e-sideways 34 of 34 · the daily 32 of 32 · v13 132 of 132 · the weather's play, crash, sound and change 84 · the cards 253 in their parts · the lab's graphics loss and load 35 · the tunnel and its lights 39.
Mute: its unit test. A locked phone, a return and a rebuilt sound: the lab's `back` + `sound`.

## NOT TESTED
A real iPhone, WebKit, a phone's speaker · the full matrix, the season runs and the eight-phone match (by the order).

## OPEN FOR BEN
1. The headlights by day at his numbers are hardly noticed while driving: clearly more, or right so?
2. The snow by night stands a little brighter than the road's pink edge when measured (124 against 106), although the edge reads stronger to the eye: darker, or right so?
3. The road's pillars by day fade out before they touch the snow, as before: a soft shadow or a small mound at their foot in a later pass?

## FOR THE NEXT PASS (TUNNEL CITY)
19 KB of code are free (951 of 970). The tunnel's entrance is still grey by day. `SPEED_NUKE=20|30` makes the lab's speed section cross that streak every 3.2 s. The tower roofs in the snow by night are bare.
