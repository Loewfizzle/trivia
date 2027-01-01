# THE ALIEN RUNNER, R6: HARDER + THE FIXES (Dec 31, 2026)

Ben played R5 on his iPhone: too easy, and some things looked cheap. This pass does both. https://neonspeakeasy.com/alien-lab · the farm: https://neonspeakeasy.com/alien-lab?stage=farm · the flight: https://neonspeakeasy.com/alien-lab?stage=flight · without the crash's shield: https://neonspeakeasy.com/alien-lab?crashshield=0. RE-PUBLISH: NO. No other game's file changed.

## HARDER
Speeds, hit boxes, shields, the 1.4 s of safety and the 1.2 s of sight are the same. What changed: how close the moves follow each other, which pieces come, and 18 new pieces.

Seconds between two moves a player HAS to make, trip 1, 100 seeds, a bot that takes the open lane when there is one:

| stage | R5 | R6 | tighter by |
|---|---|---|---|
| the moon | 1.86 | 1.52 | 18 % |
| the flight | 1.61 | 1.16 | 28 % |
| the farm | 1.50 | 1.16 | 23 % |
| New York | 1.12 | 0.84 | 25 % |
| Times Square | 1.14 | 0.78 | 32 % |

Seconds between two rows, trip 1 (average): 1.67 to 1.43 · 1.41 to 1.09 · 1.22 to 1.01 · 1.09 to 0.88 · 1.03 to 0.85.

- The pieces of trip 1 get harder from the start of a stage to its end (`tuning.js#HARD`), no longer easy again at its half.
- 90 pieces (72 before). The three that lost their big cell: `A.d`, `u.o`, the first `o.w`. None of the 18 new ones had to go.
- A new golden run; runs are marked R6; the best starts over (`ar:best5`).
- The lab's NO CRASH SHIELD switch (off; `?crashshield=0`): the crash gives no shield back, such a run is practice, COPY MY RUNS says on or off.

## THE PROOF, 200 SEEDS
The perfect, the cow, the safe and the bold bot: no hit. Everything in plain sight 1.2 s before, no big cell left out on trip 1. SAFE scores 24.3 % less than BOLD (5,610 against 7,410). 35.3 big cells a trip.

Changed on purpose, each one Ben's:
- the late bot is late by **0.25 s** (15 ticks; 0.3 s before): 200 of 200 finish trip 1, 196 without a hit;
- the least gap in the test: 0.75 s on trip 1, 0.62 s from New York on, 0.65 s on trip 2, 0.55 s after that;
- the piece counts 19, 22, 18, 18, 13;
- big cells a trip: at most 39 in the test (32 before); its floor went UP with it, 26 to 32.

## THE LOOK
- **The green speckles** were the force field's own shader: inside the bubble one number grew to 1e11, and an iPhone's rounding let it through. `--speckle` forces that rounding: R5's shader has 10,240 wrong pixels, today's 0. Every other `exp()` of the game was read: none can get a number over 0.
- **The astronaut**: white suit, gold visor with a dark lower half, two red bands on every arm and leg, gray pack, a flag on his chest and on his pack. No bar, no glow.
- **The moon over the farm** is the real one (NASA's CGI Moon Kit), in hard steps. The credit is in the LAB panel.
- **The bale**: the white is painted on its crown. **The cow**: 1.25 times bigger, white. He stands on her back at the touch. **The plane**: thicker wings, full yellow, a round nose light, a deeper shadow.
- **The flight**: soft lane light instead of rectangles; the far clouds are one bank that covers the horizon's line; fewer, wider clouds under him; calm side air.
- **The combine's light** is one soft pool. **The moon road's** edge and tracks are calmer. **The score**: a thin dark line round the digits, the dark band ends at 48 pt.

## NAMED CALLS (Ben's to overrule)
- **The suit's color in the file is #D3D7E2, not #E6EAF6**: the stage's light lifts it; on the screen it reads as the brief's white.
- **The near clouds are drawn far to near now**: with the brief's brighter colors the old order left dark hairlines where two overlap.
- **The crimson lane light turns hot pink on a cloud**: it is light added to light purple. Over the dark gaps it is crimson.
- **The plane's nose light sits at the propeller's hub.**

## FRESH EYES
One reviewer who did not build it, over every changed prop (1.2 s and 0.45 s before it arrives, in color and in gray), the scenes, the bounce and the 18 new pieces. Nothing tells the player to do the wrong thing. The astronaut never reads as a jump or a duck.

Fixed after it:
- **The bale** read slower than the fence: darker straw, a flatter crown that faces him more, a thicker dark line under the white.
- **The fall through the clouds** looked like oyster shells: the near clouds are lobed now, with soft shade instead of rings, and thin lines of air between them. The big clouds no longer end in a straight line.
- **The meteors' tails** fade out evenly (they were cut at the horizon), no red slivers beside the rocks, half the pink light close to him.
- **The cloud bank**: no slit in it, no dark holes before it.
- **The bounce**: the cow gives way under him, he springs off in a wide star, then the tuck (he held one pose before).
- **The start of the corn** has its leaves from 120 m on (two bare humps before).
- Found on the way: a thin outline that scratched across the astronaut's chest. It is pushed 0.3 m deeper now.

Left as it is, on purpose:
- **The plane with bales right behind it** (farm-16, farm-17): from far its white band lies over theirs. He has to duck first anyway, and once the plane is over him the bales stand free for about a second. More road behind it would take back the tighter rows.
- **The big cell over a rock with an astronaut behind it** (moon-16), **the arc of cells over a bale** (farm-17): that is the reward for the jump.
- **The plane's upper wing is bright in gray**: a deeper color would be orange.

## SPEED
390 x 844 x 3, the processor slowed 4 times, 38 s a stage with the bold bot, on the Beelink (not on an iPhone): moon, flight and farm 59.9 pictures a second, the worst one 17.0 ms, 0 of about 2,277 late. Sharpness never drops.

The most of any one picture over a whole stage (`--draws`, limits 60 and 120,000): moon 47 draws and 118,513 triangles over five tracks · flight 35 and 84,318 · farm 38 and 65,766. The moon was over the limit with the tighter track (128,553): the far base's portholes and rings have fewer corners now, no difference to the eye.
