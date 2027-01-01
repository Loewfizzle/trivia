# THE ALIEN RUNNER, R9: TIMES SQUARE + THE NEW DRONE (Jan 1, 2027)

Times Square gets its real look, the trip its big finish, the drone is new from scratch. https://neonspeakeasy.com/alien-lab · New York: https://neonspeakeasy.com/alien-lab?stage=ny · Times Square: https://neonspeakeasy.com/alien-lab?stage=ts. RE-PUBLISH: NO. No other game's file changed. How it works: docs/alienrun.md "THE DRONE" + "TIMES SQUARE".

## THE TRACK
- **The 500**: a finished trip gives 500 points as the beam begins. The +500 and the points come in the same moment.
- **The drone swoops** down from 2.3 s before him and hangs at its height 1.25 s before. Its hit box and its speed stay R8's.
- **The first drones of a run are a full row**: he can only duck, and learns it.
- The pieces that almost never came come now. A new golden run, runs say R9, the best starts over.
- **The proof, 200 seeds**: no bot is hit where it should not be, everything in sight 1.2 s before, SAFE 22.1 % under BOLD; all 90 pieces came up (R8: two never did).

## THE DRONE (`drone.js`)
A hot pink racing quadcopter, nose down toward him, four open rings, a white front lip. No crate, no legs. Body and arms are Ben's model (`drone.glb`, 20,000 triangles, cut to 900; `props.glb` 627 KB, limit 680); rings, blades and lip are code. Its shadow lies right below it. Once he is under it, it shoots up and outward.

## TIMES SQUARE (`square.js`)
- **The giant screen**: the score counting live, BEST, and him, live, from the front. It switches on where the tower fades out.
- **The side screens**: half show him, half slow color waves; for the last 10 seconds all show him.
- **The crowd**: about 60 in view, arms up as he comes, gaps where a ball rolls and a crane stands.
- **Light** from the screens on the walls, the sidewalks and the crowd.

## THE FINISH
The red steps, the real cow on the landing, his real ship, the lime beam: light, up, in, flash, and on the moon he leaps out and runs on. The world stands still in the beam. +500 on the giant screen with the big cell's sound. The end card counts to the steps.

Calls made here: he is drawn for the screens as his own group, not by a layer (the same picture) · the landing is dark violet, not red: he and the cow stand out on it · a crowd stands behind the steps too, so the street does not end empty · the beam is the back half of a cone, so it meets its ring on the ground · in the beam his outline stays dark before the sky · once his ship is there, the giant screen shows the score and the +500 only, lower down: else the ship covers them and he rises in front of his own picture. The side screens follow him up · his ship darts off before the flash.

## THE SMALL FIXES
The wet road: narrow broken streaks, one tone. The cross street: the curb turns round all four corners (3 m), the sidewalk follows.

## SPEED
390 x 844 x 3, the processor slowed 4 times, sound playing, on the Beelink (not on an iPhone). Times Square, the beam and the first seconds of the next moon, 62 s: trip 1 and trip 3 both 59.9 pictures a second, 0 of 3,716 over 20 ms, the worst 17.0 ms. New York into Times Square: trip 1 (60 s) 0 of 3,596, trip 3 (45 s) 0 of 2,697. One earlier run of New York had two late pictures (the worst 50 ms) of 4,912; they did not come back. **Found on the last check**: in two of five runs on trip 1 the first picture on the next moon came late (33 ms). Its cause: the whole next trip's track was laid out in that one picture (up to 21 ms, before the 4 times slower processor). It is laid a piece a picture now, in the clear last seconds of Times Square (`course.js#layAhead`), and stays the same track (tested). After that, four runs over the cut: 0 late. Sharpness stays at 3x.

The most of any one picture, trip 1 (limits 60 draws, 120,000 triangles), the live picture included: Times Square 42 and 105,930 · New York 45 and 92,650.

## FRESH EYES
A reviewer who built none of it, at phone size. First the drone alone, one second, cold: "Three pink drones flying side by side, blocking all three lanes ... I think I slide or duck under them." In gray the same. Sure of it only late in the second, because the barrier he jumps carries a white bar too.

First round, fixed: the cow grew huge, then tiny · the ship covered the score · he rose in front of his own picture · his shadow stayed on the landing · the ending went flat · the steps were flat stripes · the crowd behind them looked like posts · the drones' shadows left them · the wrecking ball was gray on gray (a pale rim now).
Second round: nothing to stop for, "Yes", the finish is the best moment of the game. Fixed after it: the cow turned see-through green, the landing was bare (the beam's light spreads on it now). Said and left: the ship covers the score for a moment before it leaves · the cow rides at the edge of the beam.

## STILL A STAND-IN
Nothing in the picture. There is no music yet.

## NOT MEASURED
The frame rate on a real iPhone. No one has played Times Square with a thumb.

## The cloud's red (not this game)
Run 53182114536: nine of ten jobs green, GLOW WORDS ANY TIME's browser test red (21 of 22): the pop-up said no BEST. That line is written by a small file that comes after the pop-up; the test looked once, 0.8 s later, too early for a slow cloud machine. Made red on purpose (that file held back 3 s: the same picture), then green with the test waiting for the line. The site is the same, only the test changed.
