# PINBALL, P3B: CALMER FLIPPERS, KINDER SIDES, MY GAMES (Jan 2, 2027)

Ben played P3 and said two things: the ball leaves the flippers far too fast, and too many balls go down the sides. Both were true, both are fixed for CALM and CALMEST, and from now on his own games can be looked at. The lab only: https://neonspeakeasy.com/pinball-lab. RE-PUBLISH: NO. How it works: docs/pinball.md. Ben's order: docs/games/plan.md.

## BEFORE AND AFTER (CALM / CALMEST; both counted the same way, before any kickback; the computer's two players)
| | P3 | P3B |
| --- | --- | --- |
| a shot off the flippers, the middle one (aimer) | 2.74 / 2.76 m/s | 2.17 / 2.19 m/s |
| the same (masher) | 2.60 / 2.64 m/s | 2.02 / 2.04 m/s |
| the hardest | 4.38 / 4.00 m/s | 2.97 / 2.99 m/s |
| flipper to the arrows, aimer's shots | 0.18 / 0.19 s | 0.24 s |
| masher: a ball into a side lane every (goal 60 s) | 43 / 42 s | 137 / 177 s |
| aimer: the same (goal 75 s) | 24 / 28 s | 82 / 77 s |
| masher: a ball lost in the middle every | 28 / 27 s | 27 / 25 s |
| aimer: the same | over 2 hours | over 2 hours |
| masher: a middle game | 69 / 67 s | 78 / 72 s |
| aimer: a middle game | 3:22 to 3:31 | 16:21 / 14:55 |

**The middle costs a masher 1 to 2 s:** no new way down the middle was built, but a ball that no longer goes to the side comes back to the flippers, and someone who flips without aiming loses it there. His games are still a little longer.

**A correction.** My first numbers for Ben (a third of all balls lost down the sides) were too high for the masher: a ball lost in the MIDDLE that rolled sideways under a flipper was counted as a side ball. Counted right, P3's masher lost 15 percent there. The aimer was worse than told, because play with two balls had been left out: a side ball every 24 s.

## EVERY PLACE AND NUMBER THAT CHANGED
- **The flippers**: up in 48 ms (35). No ball leaves a turning flipper faster than 2.9 m/s (`FLIP.most`; P3: 4.0).
- **The side walls' bulge** (both sides, mirrored): from (2, 62.5) (7.6, 59.6) (8, 58.6) to (8, 66.8) (2, 69.9). It now stands over the lane like a roof: what runs down the wall falls on the flipper's side. Its slanted under side leads a kicked ball back out.
- **The guide's top** at x 9.11 (9.2), y 71, ends in a round post, 5 mm across, soft (keeps 0.3).
- **The side lane's mouth**: 30.0 mm of free room (30.9 before; the "33" was measured to the middle of the guide).
- **The kickbacks**: both sides, each once a game, 2.0 m/s (2.5, left only). The bunker makes the left one ready again, then the right one, each once a ball. Two lamps in the apron.
- **Not moved:** targets and slingshots. The goal was met without them, and they would have cost shots.

## THE PROOF
- The shots, both bounces: ramps 25 / 27 ms, loops 23 / 23, the beam from the left 46 / 50 (from the right 15 / 13: that was never a shot from there), the bunker 94 from the left, 33 from the right. A window counts only what gets all the way through: over the crest or round the loop. There is no gap inside one: nothing in it dies on the crest or at the top of a loop.
- 2,424 places, 2,440 with the beam open, both bounces: a ball laid down there always comes down by itself, the slowest in 16.2 s.
- The masher, 200 games each: no ball through a wall, off the table or stuck. Two balls met 103 / 123 times and were never inside each other. A ball stayed at the top of the table for over 12 s in 11 / 14 of the 200 games, 18.7 s at most.
- The aimer, 200 games each: every one ends, no ball through a wall, off the table or stuck for good (one single push after 3 s in 104 hours of play), 42,000 meetings of two balls, 0.05 mm in each other at most, never over 2.99 m/s off a flipper.
- A kicked ball: 96 of 96 get out of the lane, both sides.
- Ten new golden games: the same end in Node, Chromium and WebKit.
- COPY FOR CLAUDE: a whole game with real taps in Chromium and WebKit, copied, played again in Node: the same hash (about 1 KB a game).
- Speed: the biggest show again and again, two balls, the processor slowed 4 times, on the Beelink (not an iPhone): 59.9 pictures a second, none of 899 late, the slowest 17.0 ms.
- The picture: 53 draws of 90, 53,915 triangles of 120,000, 39.7 MB of pictures of 60; nothing new hides a ball.

## THREE OLD FAULTS, FOUND BY THE LONG GAMES
The aimer's games are so long now that they met what 2 minute games never did:
- **A ball could hang for good.** With two balls in play, one wedged between the end of a wire and the slingshot, the one on the wire waiting for it, and it for that one (3 times in 200 games). Now the one on the wire squeezes the other up and out. 5,720 such places: 116 hung before, none now.
- **A ball could lie still where the guide bends above a flipper** until the push after 3 seconds (4 times in 400 games): "between two things and slow = it rests" also held where both things push it the same way. Now only where one holds it on each side.
- **Two balls stood in each other**, up to 1.5 mm: on one wire where it bends, and for a moment when both were squeezed against walls. Now a ball + 2 mm of wire, more rounds of pushing apart, and a ball on a wire backs up when the other is wedged.
The first two have tests that are red on the old code.

## CALLS MADE ON THE WAY
- "Up at the top for over 12 s" is now counted by time played, not by game (a game can last a quarter of an hour): at most once in 12 minutes, which is what one in ten of the masher's games was.
- One tuning round of the two was enough.
- A hard limit for the speed on top of the slower flipper: slowing it alone far enough made the ramps too hard.
- A practice game is kept too, but is the first to go when the ten are full; it is never copied. A bot's game is never kept.
- The version in the copied text is made of the rules AND every wall: a game from another table says so instead of giving wrong numbers.
- On the end card PRACTICE and COPY FOR CLAUDE share one line: nothing got smaller or moved.
- Best scores start over (`best4`).

## TRAPS
- A mouth under 27.5 mm shuts the lane: a kicked ball then stays in it.
- A flipper's "last chance" has to be tried in the real game with all his presses, not on a path without them.
- The bot that aims now plays games of a quarter of an hour: unit tests play its first 70 s, the whole games are the proof script's.
- Headless Chrome needs three clipboard permissions before the page may copy.

## OPEN FOR BEN
1. Play three games, press COPY FOR CLAUDE, paste it into the chat: then your own flips say what to change next.
2. For the bot that aims perfectly the table is now easy: a game lasts a quarter of an hour and frees 18 ships (3.5 in P2; your aim was about one). Leave it, or make it harder once you have played?
3. CALM or CALMEST, and the announcer: still yours from P2.

## NOT TESTED
A real iPhone: the feel, the frame rate, the copy button in real Safari (WebKit's test page copied through the same code). Ben's own games: none has been seen yet. The sounds by ear.
