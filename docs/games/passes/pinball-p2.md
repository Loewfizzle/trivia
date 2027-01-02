# PINBALL, P2: CALM THE BALL + FREE THE ALIEN (Jan 2, 2027)

Ben's verdict on P1: the ball bounces about too long and too wild. So: a calmer table first (live the same evening), then the whole story in gray: cut three clamps, shoot the beam, two balls, three jackpots, he flies off. https://neonspeakeasy.com/pinball-lab. RE-PUBLISH: NO. No other game's file changed. How it works: docs/pinball.md.

## WHAT IS REAL, WHAT IS A STAND-IN
Real: every rule, two balls that hit each other, the points, the places of the shots, the 50 sounds, the announcer. Stand-in: every color and shape: the saucer, the green head, the yellow blocks, the beam, the laser, the words on the floor.

## THE BOUNCE
What was wrong, measured: in 200 of P1's masher games a ball stayed up among the bumpers over 12 s 253 times, the longest 93 s.
| 300 masher games | stays over 12 s above y45 | games with one | the longest |
| --- | --- | --- | --- |
| P1's table (200 games) | 253 | | 93 s |
| CALM | 20 | 18 (asked: 30 at most) | 18.5 s (asked: under 25) |
| CALMEST | 33 | 30 (just on the line) | 19.2 s |

CALMEST has MORE long stays than CALM, not fewer (why was not looked into).

## THE SHOT MAP (a ball rolling off a cradle; the time window in which a flip makes the shot)
| shot | from | CALM | CALMEST | asked |
| --- | --- | --- | --- | --- |
| right ramp / left ramp | left / right flipper | 21 ms | 21 ms | 20 |
| right loop / left loop | left / right flipper | 25 ms | 27 ms | 20 |
| the beam | left | 38 ms | 42 ms | 20 |
| the beam | right | 4 ms | none | |
| the bunker | left / right | 79 / 69 ms | 83 / 60 ms | |

One step (2 ms) later turns a shot by 1.8 degrees at most.

## THE PROOF (300 games each)
- NOTHING STUCK: 2,457 places with the beam shut, 2,473 with it open, both settings: each ball drains or reaches a flipper by itself.
- NO ESCAPE, every game ends: masher CALM and CALMEST, aimer CALM. The push after 3 s was needed once in 900 games.
- TWO BALLS NEVER INSIDE EACH OTHER: 5,042 meetings (aimer), 187 and 120 (masher): 0.37 mm at most, of 27, two balls side by side on a curved rail.
- ONE RESULT: 10 games, each with two balls in it, the same state in Node, Chromium and WebKit.
- The first ball the ship gives back meets the left flipper, the second the right one, the bunker's kick the right one.

Report only (the middle of a game, or a game's average):
| CALM, 300 games | masher | aimer | Ben's aim for later |
| --- | --- | --- | --- |
| how long | 1:11 (a tenth under 0:55, over 1:41) | 3:34 (a tenth under 2:16, over 5:25) | 1:15 to 2:00 · 2:30 to 4:30 |
| score | 25,020 | 476,760 | |
| clamps hit | 1.8 | 22.1 | |
| beams opened | 0.3 | 3.8 | |
| two-ball starts, jackpots | 0.2, 0.3 | 3.7, 10.9 | |
| ships freed | 0.02 | **3.5** | about one |
| two balls last | 21 s | 25 s | |
| lost left, right, middle | 7, 21, 71 % | 55, 45, 1 % | |

(A stay over 12 s: the aimer 27, in 25 of 300 games, the longest 19.1 s.)

## WHAT MOVED FROM THE ORDER
**Places**: the gate under the top lanes runs to x43.9, to the wall (a ball slipped up beside it) · the beam's pocket is a little wider at its mouth, x54.6 to 67.4 (19 ms before, 38 now) · the bunker's dent is 9 mm deeper, it catches from y39.9 · the saucer is a little smaller so the clamps show beside it · the score stands 4 points higher.
**Rules**: a bumper's hit always counts, also when it is too tired to kick · never more than two balls: with another one still in play the ship gives back only one · a target that no clamp needs pays 500 and stays up · the 15 s in which both balls come back end with the same 2 s of grace as BALL SAVED · the ball held by the beam comes back when the next ship stands (2.9 s after he is free), its clamps count from that moment · a ball given back to the plunger while another plays launches itself · the bunker takes one ball at a time · a ship that drops back loses its jackpots.
**Words added**: 1 TO GO, SHOOT THE BEAM, CLAMP CRACKED, LOCKED AGAIN / HIT THE ARROW, NEXT SHIP / 2 HITS A CLAMP; the goal line also says HIT THE WHITE ARROW, TWO BALLS COMING and NEXT SHIP COMING.
**Looks**: the beam's arrow is cyan, not white · the BOUNCE choice stands on the end card too · each bounce has its own best score · the plunger's bar and NEW BEST are no longer yellow (only the clamps are).
**Sounds**: the door's sound starts at the SUPER JACKPOT, not as he flies off (its loudest moment comes 1.2 s in) · a clamp that only cracks = the laser alone · `bonus-tick`, the 51st pick, is in no order yet and not built in.

## TUNING
One round after the bounce: the beam's pocket (above). The spinner and the alien's head are both in; nothing was left out.

## BUGS THE TESTS FOUND (fixed)
A ball waiting on the rail's end was blocked by one behind it · a third ball lay at the picture's lower edge · on a low screen the test's start tap hit PRACTICE (the test).

## SPEED
390 x 844 x 3, the processor slowed 4 times, two balls in play in every picture, on the Beelink (not an iPhone): 30 s, 59.9 pictures a second, none late, the slowest 16.9 ms, 78 draws.

## FRESH EYES
One reviewer who built nothing, 36 pictures at phone size and 12 with Safari's bars. "White arrows against black ones are instant", the beam is unmistakable, the balls stay visible. Fixed, once: the score's comma touched the goal line (score 32 px, goal line 17 px instead of 15, a gap) · HIT THE WHITE ARROW when only one is lit, the same words on the floor when the ship locks again · nothing to do was written while he flies off (NEXT SHIP COMING) · nobody was told that ship 2 needs two hits (NEXT SHIP / 2 HITS A CLAMP as it lands) · TWO BALLS COMING · the lit top lane was the beam's cyan, now pink, on the plunger's bar too · the arrows shone through the start card · the ball that waits while he flies off lies on the lit pad. Left: the thin rail over a ball in the right loop (ordered: a rail may cover a ball that is under it).

## OPEN FOR BEN
1. CALM or CALMEST? The other one goes.
2. Does the announcer stay?
3. The aimer bot frees 3.5 ships a game, your aim was about one. Harder (more hits a clamp, a shorter time in which lost balls come back), or wait until you have played it yourself?

## NOT TESTED
A real iPhone: the feel, the real frame rate, the sounds and the announcer by ear. WebKit's test tool can't lift one of two fingers: that case ran in Chromium and in the unit test. The bots are not people.
