# THE ALIEN RUNNER, R7: SOUND + THE NEW MODELS (Jan 1, 2027)

Ben played R6: good enough, keep going. This pass gives the game its sounds, puts his combine and his meteor in, redoes six things that looked cheap, and makes the farm and Times Square build. https://neonspeakeasy.com/alien-lab · the flight: https://neonspeakeasy.com/alien-lab?stage=flight · the farm: https://neonspeakeasy.com/alien-lab?stage=farm. RE-PUBLISH: NO. No other game's file changed.

## THE SOUNDS
38 ElevenLabs sounds, every one Ben's pick. The files go in untouched; the four loops got a little of their own start and end around them so they close without a click. How it works: docs/alienrun.md "THE SOUNDS".
- What comes toward him starts early, so its loudest moment is the moment in the game. At trips 1, 2 and 6: within 50 ms (`tests/alienrun-sound.test.mjs`).
- His steps come from the two moments his foot touches the ground in the picture.
- Cells climb a scale. Big hits push everything else down for a moment.
- 16 voices at most, 4 loops. Muted, held or away: nothing plays, nothing is kept for later.
- SOUND in the LAB panel, `?sound=0`.
- One minute and 24 seconds of a bot's run, rendered by the real player: all 38 sounds come, 8 voices at most, the loudest peak 7.7 dB under the limit.

Calls made here: new-best and run-over start when the card shows, not at the hit · a burning rock that passes has its own sound, so the near-miss sound stays out there · the delay of Bluetooth headphones is taken off where the phone tells it · after a hit he is slow, so sounds on their way are slowed too.

## THE TWO MODELS
Both packed into `props.glb`: 530,260 bytes (518 KB, limit 620; R6's was smaller by the two models). No new file. The originals stayed as they are; copies in art-src\alienrun.
- **The combine**: 4,484 triangles (limit 4,500). Cut off: both augers, the ladder, the handrails, the mirrors. The holes are closed. Seven teeth, two big round lamps about 10 points wide close up. It keeps its light, its chaff and its swerve. **The reel is in**: at two thirds of its old size it looks like a part of the machine.
- **The meteor**: 1,500 triangles (limit 1,600). Five cracks: with seven it looked like a turtle. A crimson foot with a pale gold tip, a tail with a gold core and a crimson body that starts behind the rock.
- Both shader traps are out: the tail's `pow()` of a number that could fall under 0, the farm moon's texture reads inside an `if`.

Not perfect: lit red shows a little brighter than asked (the game's light lifts every color) · a few red pixels stand in the dark bar behind the teeth · a hair of orange where gold meets crimson, about 0.4 % of the rock's pixels close up.

## THE LOOK
- **The force field**: a white line, a blue band outside it, a glow. A rock that goes by or hits: the hexagons on that side flash white, the rim there grows, 0.18 s.
- **The clouds under him**: three tones and a lit upper edge, one step darker under the lanes, a soft layer in the gaps, no pale cone.
- **The fall**: 48 whole clouds, four shapes and their mirror images, 0.6 to 1.6 in size. The rings came from painting tones along each cloud's outline; now they come from its two or three big balls. Nothing see-through is left in the last second.
- **The bale**: its round end looks at him, a spiral, a white rim along the top. It no longer rolls on the spot.
- **The plane**: the front of its lower wing is white, no bar.
- **The plane's propeller** (Ben's add-on): red and white, turning. Far away a red disc with a pale ring, close up two blades with a soft blur, over the moon a dark turning propeller. The nose light is 8 points wide close up and about 5 at 1.2 s: at 8 it covered the red.
- **The farm's moon**: the crescent fades out.

## THE CURVE
Seconds between rows on trip 1, by quarter of the stage:

| stage | R6 | asked | R7 |
|---|---|---|---|
| the farm | about 1.0 all the way | 1.08, 1.02, 0.97, 0.92 | 1.07, 1.05, 0.97, 0.96 |
| Times Square | about 0.85 all the way | 0.90 to 0.80 | 0.92, 0.89, 0.84, 0.83 |

The last quarters stop at 0.96 and 0.83: closer than that, a low fence hides behind a combine or the late bot gets hit. The fair gaps were not touched.
Seconds between two moves he HAS to make, trip 1 to trip 2: New York 0.84 to 0.81 (R6: 0.90), Times Square 0.78 to 0.74 (R6: 0.88). No stage of trips 2 to 6 is looser than one trip before.
Three hard farm pieces got a fifth row, the farm's second half starts with bales and ends with the plane. Still 90 pieces.

**The proof, 200 seeds**: perfect, cow, safe and bold without a hit; everything in sight 1.2 s before; SAFE 24.9 % under BOLD; the bot that is 0.25 s late finishes trip 1 every time. A new golden run, runs say R7, the best starts over (`ar:best6`).

**The end card**: one line: NEW YORK WAS 7 SECONDS AWAY, or 310 SHORT OF YOUR BEST, or nothing. Not in practice.

## SPEED
390 x 844 x 3, the processor slowed 4 times, sound playing, on the Beelink (not on an iPhone). Trip 1 (36 s a stage) and trip 3 (24 s), moon, flight and farm: 59.9 pictures a second in all six, the worst picture 17.0 ms, 0 of 10,788 over 20 ms. Sharpness stays at 3x.

The most of any one picture over a whole stage, trips 1 and 3 (limits 60 draws, 120,000 triangles): moon 46 and 117,892 · flight 35 and 87,364 · farm 38 and 78,916.

One tap to the first step: 158 ms. All 38 sounds are there by then. 764 KB of sound (limit 900), 518 KB of models (limit 620).

The recording: `alienrun-shots\r7\moon-to-barn.mp4`, 126 s, the bold bot, with the sound of the real player.

## FRESH EYES
A reviewer who built none of it, at phone size, in color and in gray, next to three pictures of BOT BLITZ. Two rounds.

First round, fixed: the plane's white edge was too thin up close, the two yellow wings turned white in gray (the lower wing is a step darker now) · some clouds had ruler-straight undersides · the far clouds looked like fish scales (now uneven, one lit cap each) · the bale's rim was thin.
Second round: all four fixed, nothing to stop for. Said and left: the combine is dark in gray at 1.2 s, its lamps and teeth still read · one nearly empty navy moment at the end of the fall, about 0.15 s · the bale's rim is at the edge of a lid: thinner if Ben wants · the far clouds are very smooth.

## NOT HEARD, NOT MEASURED
No one has heard this on a real iPhone. Levels and moments are measured on the PC; taste is Ben's. The frame rate on a real iPhone is not measured.
