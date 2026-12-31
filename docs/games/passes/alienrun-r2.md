# THE ALIEN RUNNER, R2: WORTH THE RISK (Dec 31, 2026, still gray blocks)

Ben played R1: "Yeah, that's fun. Let's continue with it." This pass settles the rules while they are cheap; R3 = the real alien + the real moon.
https://neonspeakeasy.com/alien-lab. RE-PUBLISH: NO. No other game's file changed. Nothing of the order was cut.

## BUILT
- **The big cell**: twice the size, counts as five (50 points). Over what he jumps, under what he ducks, at the top of a cow's bounce. Always a choice: the row has an open lane with nothing in it.
- **24 new pieces, 48 → 72**: moon + 6, flight + 5 (3 in the station), farm + 5, New York + 4, Times Square + 4. Same props.
- **Real colors** (a LAB switch, on by default) + the white edge: on top = jump, underneath = duck, none = go around.
- The live score on top with a short + 50; meters on the end card; sparks on the side of a near miss, no camera kick; a richer sound for a big cell.
- COPY MY RUNS also says: big cells taken, big cells passed, the stage reached, the colors, R1 or R2. Best scores started over; old runs stay in the list as R1.

## STAND-INS
As in R1: him, the saucer, every prop (now in the plain color of the real thing), every sound, the screens of Times Square, the beam.

## THE NUMBERS (`node scripts/alienrun-proof.mjs`, 200 seeds)
| | |
| --- | --- |
| SAFE (an open lane whenever there is one) | 5,264 points on one full trip |
| BOLD (every big cell, every cow) | 6,840 points: SAFE scores **23.0 % less** (asked: 20 to 25 %) |
| both | 200 of 200 without a hit; neither touches the mugger |
| big cells on trip 1 | 29.2: moon 5.5, station 2.2, farm 7.9, New York 8.5, Times Square 5.1. BOLD took every one, SAFE none |
| pieces | one first trip shows 41 different ones of 72; 34 % of the next run's are new; none is never seen |
| the perfect bot, three trips | 200 of 200, no hit |
| the bot 0.3 s late | 200 of 200 finish trip 1, no hit |
| the mugger bot | touched 600 times, caught 600, no hit |
| the cow bot | 1,754 bounces, no hit |
| not in sight 1.2 s before | 0 things on trips 1, 2, 3, 6 |

The average time between two forced moves, in seconds (R1's in brackets):

| trip | moon | flight | farm | New York | Times Square |
| --- | --- | --- | --- | --- | --- |
| 1 | 1.86 (1.67) | 1.61 (1.64) | 1.50 (1.35) | 1.13 (1.12) | 1.13 (1.15) |
| 2 | 1.27 (1.13) | 1.22 (1.28) | 1.23 (1.14) | 1.09 (1.09) | 0.99 (1.00) |
| 3 | 1.28 (1.11) | 1.11 (1.17) | 1.15 (1.10) | 1.01 (0.97) | 0.89 (0.93) |

The moon and the farm force a player who plays safe a little less often than in R1: more rows are a choice now. The rows themselves come as fast as before.
A big cell nobody could see in time is left out: never on trip 1, about one in three third trips has one. **The bots are not people:** 23 % says the risk pays, not that it feels worth it.

The white edge, measured in the pictures (before the last fixes): at least 3 points thick 1.2 s before he arrives on everything he jumps or ducks; no white on anything he goes around.

The speed (390 × 844 × 3, the processor slowed 4×), the two busiest stages: 59.8 to 59.9 fps, 95 % of the frames within 16.8 ms, 12 to 15 draws, at most 13,500 triangles. One single late frame (33 ms) in seven runs of 10 s; the five runs after it had none. Not measured: an iPhone.

## THE FRESH EYES (one reviewer who had not built it, 58 phone-size pictures, 25 of them black and white) and the one round of fixes
The brief leaked into the reviewer's context, so the look was not fully blind; and still pictures hide what motion tells. Every move was read right in the end; these were slow or a guess:

| found | done |
| --- | --- |
| the wrecking ball looked like a duck (a gap under it) | it rolls along the road |
| the plane was too high when he has to read it, and looked like scenery | level 1.25 s before; the upper wing darker |
| the hopping astronaut hung in the air far away | he lands 1.25 s before; lighter |
| a burning rock's lane | a brighter mark on its lane. Its fall stays: landing earlier made trips 2 + 3 slower |
| the canister under a dish or a door hid the gap | smaller, lower |
| the dish: where is its underside? | a flat base plate, lighter |
| bus + combine dark in black and white; is the combine two lanes wide? | lighter, stronger mid-tone edges, the drum over both lanes |
| the hooded figure small and dim | wider, lighter |
| the moon rock's white edge below its top | a flat top with the edge on it |
| the canister over a cow looked like it had nothing to do with her | lower, closer |
| the mugger with the cells: chase or avoid? | no change: the game says HE TOOK 30: GET IN HIS LANE, the still picture did not |

## NAMED CALLS (Ben's to overrule)
- Lime is only him, so PLAY AGAIN is near-white now and NEW BEST yellow. The steps are red like the real ones.
- What he ducks must show its underside 1.2 s before, not just itself.
- The switch's other position is R1's look as it was: white cells, the old color key.
- "+50" means points; the number beside the cells goes up by five.

## TESTS
`tests/alienrun-engine.test.mjs` + `tests/alienrun-bots.test.mjs` (new) + `tests/alienrun-lab.test.mjs`: 20; `tests/integration/alienrun-lab.mjs` `--touch` (17 checks with real touches), `--props`, `--shots`, `--speed`;
the page-loads check in Chromium + WebKit; the whole unit suite in four parts (5,069 + the two long SIDEWAYS files on their own, 28: my time limit had cut those two off). The golden run was renewed on purpose (new pieces). The touch run's "within half a second" is now stamped in the page: before, a busy PC's
way to the test and back counted too (one red beside three other browser runs). The pictures: Downloads\NEON\alienrun-shots\r2\.

## OPEN FOR BEN
1. Do you go for the big cells? Is 50 enough? About ten runs, then LAB → COPY MY RUNS → paste.
2. With REAL COLORS on: is there one thing you don't know what to do with?
3. Is trip 1 too easy, right, or too hard?
