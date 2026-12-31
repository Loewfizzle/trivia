# THE ALIEN RUNNER, R1: THE GRAY-BLOCK FUN TEST (Dec 31, 2026)

One question: **is the running fun on an iPhone held upright?** Gray blocks on purpose: no art, no server, nothing on the site. https://neonspeakeasy.com/alien-lab
RE-PUBLISH: NO. No other game's file changed. Nothing of the order was cut.

## BUILT
- The rules, the track, the bots and the proof: `tuning.js` `engine.js` `course.js` `bot.js` (docs/alienrun.md "THE RULES", "THE TRACK").
- The lab page: the thumb, the view, the shapes, plain sounds, the end card, the LAB panel with COPY MY RUNS, 3 2 1 after a time away.
- A trip: moon 40 s, flight 40 s, crash 3 s, farm 40 s, New York 40 s, Times Square 30 s, the beam 2.7 s = about 196 s. Then trip 2, faster.

## STAND-INS
Him (the LIGHTS OUT trooper in lime + a ball for a head), the saucer, every prop, every sound, the screens of Times Square (plain panels), the beam.

## THE NUMBERS (`node scripts/alienrun-proof.mjs`, 200 seeds)
| | |
| --- | --- |
| the perfect bot | 200 of 200, three trips each, no hit |
| the bot 0.3 s late | 200 of 200 finish trip 1, no hit |
| the mugger bot | touched 600 times, caught 600, no hit |
| the cow bot | 1,878 bounces, no hit |
| not in sight 1.2 s before | 0 things on trips 1, 2, 3, 6 |
| cells | 217 on trip 1, 213 on trip 2, 182 on trip 3; no empty stretch over 2 s |

The average time between two forced moves, in seconds (the dense part of each stage):

| trip | moon | flight | farm | New York | Times Square |
| --- | --- | --- | --- | --- | --- |
| 1 | 1.67 | 1.64 | 1.35 | 1.12 | 1.15 |
| 2 | 1.13 | 1.28 | 1.14 | 1.09 | 1.00 |
| 3 | 1.11 | 1.17 | 1.10 | 0.97 | 0.93 |

The moon on trips 2 + 3 stays slower than asked: a moon jump lasts 1 s and a fair landing comes first. A bot 0.4 s late dies on every seed; one that misses
5 % of its moves lives a median 62 s, 10 % 31 s; doing nothing dies at 5.9 s. **The bots are not people:** they prove the track is fair, not that it is easy or fun.

The speed (390 × 844 × 3, the processor slowed 4×): 59.9 fps in all five stages, the slowest frame 16.9 ms, 8 to 13 draws, at most 13,200 triangles. Not measured: an iPhone.

## THE FRESH EYES (one reviewer who had not built it, 21 phone-size pictures) and the one round of fixes
| found | done |
| --- | --- |
| the mugger was red ("change lane") while the words said run in his lane; his bar lay on the road, half hidden | with the cells he turns white like them; the bar stands under the words |
| the lanes of the burning rocks could not be told | in space every red thing has a dark red patch on its lane, the ship a pale one; the tails are red |
| a bus or a combine hid the next decision; a drone stood over a barricade | the eye asks for two of a prop's three points in sight (was one); all seeds proven again |
| dish + buggy + astronaut in a tangle; low dishes | the row keeps its middle lane open, the buggy lost its round dish, the dishes hang 12 cm higher |
| the ending read as a wall and a pillar | lines on the steps and the platform, the beam greener, a dark strip behind the top numbers |
| the ship looked two lanes wide | 14 % smaller, with its patch |
| loose white squares looked like cells | small and gray |
| the farm's lane lines were weak | lighter |
| YOUR BEST without a number | NEW BEST |
| left: his head hides the nearest cells at times; far away a red astronaut and a red buggy still overlap (both mean the same) | |

## NAMED CALLS (Ben's to overrule)
- A cow bounces him on the way up too. One long flick is one lane; the same way again needs a short rest of the thumb. A climb or a dive turns round at once.
- The mugger takes nothing in the 1.4 s after a hit. Taxis and buses crawl: faster they would drive through the props ahead of them, in plain sight.
- The steps and the barn are gray (red means change lane in this test). The blocks beside the road are scenery, not props. The LAB button hides during a run.
- Crystals and the crowd are not in: the order gives them no rule for the gray test.

## TESTS
`tests/alienrun-engine.test.mjs` (12), `tests/alienrun-lab.test.mjs` (2), `tests/integration/alienrun-lab.mjs` `--touch` (13 checks with real touches), `--speed`, `--shots`;
the page-loads check in Chromium + WebKit; the whole unit suite (5,091 green). The pictures: Downloads\NEON\alienrun-shots\r1\.

## OPEN FOR BEN
1. Is the running fun? Ten runs, then LAB → COPY MY RUNS → paste.
2. The feel of a swipe: does each one land where you meant it?
3. Is trip 1 too easy, right, or too hard? (The bots can't tell.)
