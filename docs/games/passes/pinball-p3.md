# PINBALL, P3: THE LOOK (Jan 2, 2027, overnight)

From gray blocks to a pinball machine: view only. Not one rule, bounce or place changed: `engine.js`, `table.js`, `tuning.js`, `num.js` are byte for byte P2's. https://neonspeakeasy.com/pinball-lab (`?look=gray` = P2's picture). RE-PUBLISH: NO. How it works: docs/pinball.md. Ben's decisions: docs/games/plan.md "PINBALL: THE LOOK".

## WHAT IS FINISHED
The painted airfield floor with its baked light, 43 lamps, six arrows, the chrome ball, Ben's ship with the alien in it, the three clamps (bent, cut, stubs), ramps of clear plastic, wires, bumpers, slingshots, targets, bunker, spinner, flippers, plunger, apron with its two lamps, the whole show from a bumper's ring to the escape, the dot display, the start and the end card.

## THE PROOF
- The four frozen files: the same bytes. 20 of P2's games (1,875 s, eight with two balls) end in the same state, the 10 golden ones too.
- 2,457 places a ball can reach, 10 mm apart: nothing new hides a ball's middle (the gray table hid 188 of them behind its rails and the saucer, this one 184; the ball is drawn on top in both).
- In 40 random pictures of play a reviewer who built nothing found all 48 balls, every place right.
- 53 draws of 90, 51,800 triangles of 120,000, 399 sparks of 400, 39.7 MB of pictures of 60, 1.1 MB over the wire of 3.
- Speed in the biggest show, again and again, two balls in play, 390 x 844 x 3, the processor slowed 4 times, on the Beelink (not an iPhone): 59.9 pictures a second, none of 899 late, the slowest 16.9 ms, step 0.
- Ready 2.2 s after the page is asked for, nothing cached.

## WHAT MOVED FROM THE ORDER
- **The ship leans back, not forward** (23 degrees): of four tips compared, this one shows his face, the dome and the ring of lamps, as in table-v3.
- **The ball does not mirror the hangar truly.** With the true picture the bright patch wandered over it like paint on a bottle cap. Now: a pale ceiling, a dark line, the floor under it, one hot spot, all still on its face; it turns only in the beam.
- **Steel is darker than asked** (bright top edges): as bright as the ball, the long rails hid it.
- **A lamp that is off is darker than the asked 20 %**: 43 pale disks looked like 43 dull balls. An arrow you need never goes darker than half while it blinks.
- **The flash of a jackpot** colors the floor, the lamps and a little steel, never the ball.
- **Letters made in code**, five by seven dots, no font file. While big words stand, the lamps behind them are off.
- **While he flies off** the display's dark strip steps aside, so his head is not cut.
- **The floor got calmer** than table-v3: vents, rivets, fences and most yellow stripes beside the runways went out again: at phone size they were noise.
- **The kickback's lamp is pale, not green**: green belongs to the ship, the alien and his laser.

## NOT BUILT
Side plastics (second on the order's own cut list): over the few solid places they covered the floor and brought nothing.

## FRESH EYES (three reviewers, each new)
1. 6 of 10 beside table-v3 (9.5): the ball a bottle cap, cyan over everything, rails as white as the ball, too many stripes, ramps like ladders, the score half on the steel, flat side plates, the alien without a face in his best moment. All eight fixed.
2. 6.5 of 10 beside v3 (9): the ramps' white bars (the plastic mirrored a whole lamp strip), a milky ball, his head cut off as he flies, closed eyes, a busy floor, a flat bottom third. The first five fixed, the last a little.
3. 6.5 of 10 (all 48 balls found, 43 at once): the floor an even mesh of thin lines, the ball still a capsule, the ramps like glass doors, and a list of picture bugs. Fixed: no height lines, fences, rivets or hangar numbers, sand with half the contrast, darker lamps when off; a soft curved dark band on the ball, the red of a near bumper in it, a rim that fades away from the light; one slope of light up each ramp, wires half as thick again; the beam reaches its pad, yellow paint never turns lime or orange under colored light, the whole dome flies off, a steel plate under the start card's buttons, the targets' laser starts at the targets. He scored the state BEFORE these fixes; nobody new has scored the last one.
## TRAPS
- `fx.ray()` may be asked for before `fx.update()`: the list is emptied after it is handed over, not before (the BALL SAVED beam was never seen until then).
- A see-through thing mirrors a lamp strip at full strength: cap it (`kit.js#glass`), or plastic turns into a white bar.
- Yellow paint under cyan light turns lime, the alien's color: the floor's flash takes the paint's brightness, not its color.
- A file named in `git add` that does not exist stages nothing at all.

## OPEN FOR BEN
1. The bottom third (flippers, apron) is still the plainest part: more there, or quiet on purpose, because you aim there?
2. CALM or CALMEST, the announcer and the difficulty: still yours from P2.

## NOT TESTED
A real iPhone: the frame rate, the heat, how bright the floor is in daylight. The look was judged from still pictures, motion only step by step.
