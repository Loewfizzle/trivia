# PINBALL, P1: THE GRAY TABLE (Jan 1, 2027)

The feel test: no art. Does it feel like a real pinball machine on Ben's iPhone, and can he aim? https://neonspeakeasy.com/pinball-lab. RE-PUBLISH: NO. No other game's file changed. How it works: docs/pinball.md.

## WHAT IS REAL, WHAT IS A STAND-IN
Real: the ball, the flippers, every wall, the ramps, the rails, the rules, the points, the touch, the pause, the 20 sounds. Stand-in: every color and shape you see, the ship (a see-only hull and dome), the closed hole, all words on the screen. Not in P1: freeing the alien, two balls at once (the engine keeps a LIST of balls, but two never touch each other yet), a daily, a board.

## THE SHOT MAP (a ball rolling off a cradle; the time window in which a flip makes the shot)
| flipper | ramp on the other side | loop on the other side |
| --- | --- | --- |
| left | right ramp 21 ms (a second window of 13 ms a little later) | right loop 25 ms |
| right | left ramp 21 ms (a second window of 13 ms) | left loop 25 ms |

Asked: 20 ms a ramp, 12 a loop. One step (2 ms) later turns a shot by 1.8 degrees at most (asked: under 3). The shots leave at 2.4 to 3.2 m/s.

## THE PROOF
- NOTHING STUCK: 2,449 places, every 10 mm: each ball drains or reaches a flipper by itself.
- NO ESCAPE: 500 games a bot: no ball through a wall, off the table or stuck; every game ends; the push after 3 s was never needed.
- NO CHEAP LOSSES: of 51,089 bumper and slingshot kicks 41 went down the middle with no flipper in between (masher); 3 of 52,044 (aimer). Balls no flipper ever touched: 11 of 1,500 (masher), 3 of 1,500 (aimer).
- ONE RESULT: 10 games, the same state in Node, Chromium and WebKit.
- HOW LONG (report only): the masher's middle game 1:31 (the aim for later 1:20 to 2:00), **the aimer's 2:02 (the aim 2:30 to 4:30: too short)**. The aimer loses 17 % left, 40 % right, 43 % in the middle; it makes 5.8 of 9.3 lit shots it tries.

## WHAT MOVED FROM THE ORDER
**Places**: the top is three curves that run into each other (corners 120 mm) · the top lanes' right side starts at (41,10.5) and climbs to the curve; (83,8) lay outside the lane · the lane's divider is pointed at its top (the ball jammed there) · the top lanes' posts at x24.35 and x32.65 · the closed hole sits in a dent at y38.4 · the guides start higher (x9.2 y71) · both ramps have a funnel wider than their mouth · the two arrows in the loops lie at y43 · the side bulges' upper slopes lead the ball onto the far flipper (they threw it across the table).
**Numbers**: the flipper's 62 mm run from its pivot to the middle of its tip (68 with the tip) · smooth guides at the lanes' mouths keep 90 % of a ball's speed (metal's 50 % made every loop rattle) · what comes down a loop is braked to 1.25 m/s · a rail slows the ball to 0.8, it does not start there · the plunger: full in 1.4 s, its own curve, so each top lane has 177 to 275 ms.
**The game**: the lit shots go left ramp, right loop, left loop, right ramp (the only round that changes the side each time and takes ramps and loops in turn) · the plunger's bar shows a blue piece for the lit lane · a top lane counts once a visit · a tap lasts 21 ms at least · a ball given back is thrown into the top lanes · the plunger goes back without a throw when the phone locks · STOP in practice · BALL SAVED as one line.

## TUNING
Two rounds, as ordered. 1: the loops and the ramps could not be made (rattling mouths, a ball jammed in the lane) → the smooth guides, the pointed divider. 2: the loops' return threw the ball across the table, the plunger's lanes were too narrow → the brake, the slopes, the plunger's curve.

## BUGS THE TESTS FOUND (fixed)
After one long picture all waiting touches counted at once (each finds its own time now) · the end card's buttons could miss a tap in WebKit after play (they act on press + lift) · a fading ball icon cost 184 ms at every lost ball (no fade).

## SPEED
390 x 844 x 3, the processor slowed 4 times, on the Beelink (not an iPhone): 40 s, 59.9 pictures a second, none late, the slowest 16.9 ms, 50 draws.

## FRESH EYES
One reviewer, 27 phone pictures, one second each. Flippers at once everywhere, the ball at once in most. Fixed: the rail covered the ball and the arrow in the right loop (thin and half see-through now) · LAB lay on the ball icons · the plunger's line lay on the slingshots · the lit arrow went gray in its pulse · a hole beside the left wall · the ramp's odd diagonal · a shadow in the launch lane for a ball on the rail · the panel let the score through. Left: the launch lane's outer wall touches the screen's edge (Ben's camera: the table fills the width).

## NOT TESTED
A real iPhone: the feel, the sound's delay, the real frame rate, Safari's swipe from the edge. WebKit's test tool can't lift one of two fingers: that case ran in Chromium and in the unit test. The bots are not people.
