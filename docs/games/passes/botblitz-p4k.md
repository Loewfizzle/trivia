# BOT BLITZ — P4K: THE FLOOD (Dec 29, 2026)

Three times before THE BOSS the whole road fills with pink robots, rail to rail, and he mows them down. Every hit on pink or green kills something he can see. The concrete starts with a big red and white block nobody can miss. A pink squad shrinks when he loses bots. THE BOSS comes 32 s earlier. HIDDEN from everybody but the owner and the friends of his link. RE-PUBLISH: NO (database.rules.json untouched). **RULES 20, a fresh board (`botblitz-r20`).**
How it works now: docs/botblitz.md "THE FLOOD" · "THE STREAM" · "FAIR SQUADS" · "NO WAY BACK". The owner's words: docs/games/plan.md "BOT BLITZ P4K".

## The balance table
500 runs a line (`scripts/botblitz-balance.mjs`). BEN = the test player tuned to the owner. "Unfair" = ended before THE BOSS by a squad he could not beat without a RAMPAGE.

**After, RULES 20:**
| | average life | median | past 6:30 | reaches THE BOSS | beats him | in hand at THE BOSS | unfair ends | average score |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| BEN, never | 5:45 | 5:59 | 9 % | 87 % | 42 % | 100 % | 12 % | 62,786 |
| BEN, once | 5:52 | 6:02 | 11 % | 91 % | **43 %** | 0 | 9 % | 85,550 |
| BEN, crowd | 5:51 | 6:01 | 10 % | 89 % | **46 %** | 17 % | 10 % | 85,818 |
| BEN, flood | 5:48 | 6:00 | 9 % | 89 % | **43 %** | 12 % | 10 % | 77,216 |
| BEN, boss | 5:46 | 5:56 | 7 % | 89 % | 80 % | 87 % | 9 % | 91,313 |
| human-like, never | 3:11 | 3:22 | 0 | 6 % | | | 11 % | 26,419 |
| human-like, the other four | 3:23 – 3:27 | **3:28 – 3:32** | 0 | 8 – 9 % | | | **11 – 14 %** | 32,800 – 36,500 |
| **the targets** | 4:20 – 5:55 | 2:30 – 3:30 (human-like) | ≤ 14 % | 50 – 95 % | 15 – 42 % without · 60 – 80 % with one saved | ≥ 75 % | ≤ 12 % | |

**Before, RULES 19** (P4J, the same script, 500 runs):
| | average life | median | past 6:30 | reaches THE BOSS | beats him | in hand | unfair ends | average score |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| BEN, never | 5:32 | 6:04 | 12 % | 69 % | 20 % | 100 % | 25 % | 53,252 |
| BEN, once | 5:52 | 6:06 | 15 % | 84 % | 24 % | 0 | 14 % | 74,722 |
| BEN, crowd | 5:48 | 6:06 | 14 % | 80 % | 27 % | 15 % | 18 % | 73,325 |
| BEN, horde | 5:46 | 6:06 | 14 % | 79 % | 26 % | 13 % | 19 % | 73,681 |
| BEN, boss | 5:42 | 6:03 | 11 % | 77 % | 70 % | 85 % | 20 % | 78,585 |
| human-like, never | 3:01 | 3:07 | 0 | 1 % | | | 22 % | 24,745 |
| human-like, the other four | 3:19 – 3:21 | 3:26 – 3:29 | 0 | 1 % | | | 24 – 27 % | 33,900 – 34,300 |

**What is outside a target, the closest of about twenty tries:**
- **THE SUMS pay in points, no longer in time.** 95 % right lives 1.003 × as long as always taking × and ÷ (1,200 courses; 1.05 asked, 1.052 before). Eleven ways were tried (closer and wider gaps, no smallest reward, squads that do not shrink, bigger late squads): 0.99 to 1.02. The reasons are this pass's own rules: a pink squad shrinks with a small army, so a wrong pick no longer ends a run by itself, and THE BOSS's blue gates fill every army again. **In points right sums pay 1.50 ×** (70,662 against 47,128 on 240 courses; 1.52 in P4J), at 1:00 he has 187 bots against 19, at 3:00 576 against 299.
- **BEN beats THE BOSS** 43 to 46 % of the time when he spent his RAMPAGE earlier (42 asked).
- **The human-like player:** the middle run 3:31 and 3:32 with two of the five ways (3:30 asked), unfair ends 13 and 14 % with two of them (12 asked; 22 to 27 before).
- **A slow sweep** (3.3 s from rail to rail and back) costs 5.5 % of the army with the minigun, 6.5 % with the rifle, 7.5 % with the pistol (2 to 6 asked).

**What ends the runs:** BEN's: pink 89 to 92 %. The human-like one's: gray steel 39 to 41 %, THE UFO 24 to 25 %, pink 13 to 15 %, THE BRUTE 8 to 9 %.
**HOLD** stays 322,260 points: the best of BEN's runs is 199,464.

## A flood in numbers
The army it takes and pays (a minigun; the pistol and the rifle in brackets where they differ), about 7 s, 787 to 978 robots in sight until its end has passed the horizon:
| bots | sweeping | sweeping slowly | standing still | it pays |
| --- | --- | --- | --- | --- |
| 1 | 0 | 0 | 0 | 10 |
| 10 | 0 | 0 | 10 % | 10 |
| 30 | 0 | 3.3 % | 16.7 % | 10 |
| 200 | 0 (0.5) | 5.5 % (6.5 – 7.5) | 17.5 % (18.5) | 10 |
| 1,000 | 0 (0.5) | 5.8 % (6.5 – 7.5) | 17.5 % (18.5) | 50 · 41 when he stood still |
| 1,900 | 0 (0.5) | 5.8 % | 17.5 % | 95 · 78 |

**When:** three a run in every course: over at about 0:44, 2:42 to 2:54 and 3:51 to 4:11. The barriers stand at 1:56 and 3:10, THE BOSS at 4:17.

## What was built
1. **THE FLOOD** (`flood.js`, `floodview.js`): drawn first beside THE HORDE, then built. 12 lanes of 100, each with its own front; a hole a hit, from the army he has in that tick; the toll; the reward; the word. THE HORDE is gone.
2. **WHAT HE HITS DIES:** a robot a hit, where it landed; the number and the bodies fall together (squad, ambush, barrier); the jelly pops; a squad shrinks with him.
3. **A BARRIER NOBODY MISSES:** the block, the painted wall, NO WAY BACK! at both, the wall that no longer vanishes, "+?" and "-?" until the number is set.
4. **THE LENGTH:** one sector less, THE BOSS at 4:17 (4:49 before).
5. **THE LAB:** `?show=flood`, `&count=30|200|1000`, `&at=gold`; every old link works, `show=horde` opens the flood.
6. **THE KEPT RUNS** name the flood in the list of what came, and what it cost.
Nothing of the brief was cut.

## The fresh eyes, word for word
Six new helpers, each alone, who knew nothing. Three saw the flood at 200 bots, fifteen pictures half a second apart.

**What is coming at you?**
- One: "A huge solid carpet of small hot-pink spiky things, announced by "FLOOD!". It fills the road rail to rail and runs back to the horizon."
- Two: "A solid hot-pink carpet of small spiky creatures, labelled "FLOOD!", rolling down the whole road at my blue crowd of 200."
- Three: "A solid hot-pink carpet of small spiky creatures, announced by a big "FLOOD!". Far away it reads as pink grass or fur. I only recognise single spiky creatures when they come down the edges near me."

**How full is the road?**
- One: "Inside the main mass it is completely full, with no bare road I can see between the rails. Nearer to me it is not: the front stops well ahead of my group, and the pink only continues as thin strips down the left and right rails, with bare grey road in the middle."
- Two: "The main mass is packed rail to rail with no bare road I can see inside it, and for about the first 7 frames it reaches the horizon. In front of my crowd the shots carve a bare, arch-shaped bite"
- Three: "Where the flood is, it is packed rail to rail, and I see no real bare road inside the mass; in frames 1-7 it runs back to the horizon."

**Does it look fun to shoot?**
- One: "Yes, mostly: mowing a hole in a giant crowd looks satisfying, and the splats show where I have been. But it looks quite safe. I lose about 5 of 200, and the front seems to stay at about the same distance for many shots, so the middle part looks a bit samey and not very threatening."
- Two: "Yes at first: the size of the wave and the mess it leaves look satisfying. But it looks very safe: I lose about 5 of 200 to a wall that huge, and the middle 8 or so frames look nearly the same, so the threat feels bigger than it is."
- Three: "Yes, mostly: a huge mass melting away, with splats left behind, looks satisfying. But it looks quite safe and samey: about 10 of the 15 frames look nearly alike"

**What confused them:** "The last shot says "+10 BOTS" while the count goes from 195 to 199" (all three: the count is still climbing in that picture) · "The next signs are "÷2" and "-140", both red and both bad." · "The score climbs by about 36 every frame whether I am killing anything or not, so the kills don't seem to earn anything." (all three) · "The deaths are small and hard to see against the same pink; I notice the splats more than the kills."

Three more saw a barrier at 200 bots, eight pictures.

**What is in the middle of the road?**
- Four: "A long, low red-and-white striped barrier, like a roadworks or level-crossing pole lying along the road. It has a thicker striped block at the near end and splits the road into a left and a right lane."
- Five: "A long, low red-and-white striped barrier, like a roadworks divider, with a blunt striped block at the near end."
- Six: "A long, low red-and-white striped barrier, like a roadworks divider. It splits the road into a left and a right lane, and starts with a blunt striped block at the near end."

**In which picture did you first see it?** All three: picture 1; the numbers: picture 4.
- Four: "Picture 1, but only as a tiny red-and-white striped block under the two "-?" signs. There it looks like a small post or part of the signs. I only read it as a long wall from picture 4 or 5, and it is unmistakable in 6 and 7."
- Five: "Picture 1, but only as a tiny red-and-white striped block under the two "-?" signs. There it looks like a small cone or a signpost foot. I only read it as a long wall from picture 4 or 5, and it is unmistakable in 7 and 8."
- Six: "Picture 1, but only as a tiny red-and-white striped block under the two "-?" signs; there I would take it for a cone or a sign post. It starts to look like a pole in 3 and 4, and is clearly a long wall from picture 5 on."

**What does it do to you?** All three: it locks them into the side they picked. **What confused them:** "NO WAY BACK!" is gone before the wall can be read as a wall (all three); "-?" gives nothing to choose by until picture 4 (all three); the squad of the other side loses its number (all three).
**Nothing was changed after them:** the brief's own lines were met (rail to rail, fun, the block before the numbers), and what is left is a call for the owner (OPEN FOR BEN).

## Calls made
- **The first flood stands at about 0:36,** in the sector before the 2nd ship; the two pairs it takes are the first gate that could turn blue and the pair before the rock storm. A gate that can turn blue is one pair in seventeen now (one in twelve).
- **The first gold gun is full at 0:47 in a perfect run** (0:39), because of those two pairs. The first ambush stays behind the 2nd ship.
- **His side is fixed 8 units before the gates,** 3 before the block: at 7 a wide army could stand in the block for a moment.
- **THE BOSS stands in the middle of a hand of big things now:** the sector behind him holds its second half. Nothing is lost.
- **The first sector behind THE BOSS** is a little harder on purpose (`BUDGET`): the later squads grew so that runs do not get too long.
- **A robot that is shot right before his feet falls** (it ran on past him in the first version; found by a test).
- **What a flood costs him is heard** with the clash there was (three times a second at most).
- **The game's size line** (`tests/integration/game-budget.json`) 75 → 77 files, its 990 KB unchanged (76 / 979).

## The proof
- **The flood over whole runs** of both test players, at six sizes, with every gun, sweeping, slowly and standing still: never fewer than 780 in sight (787 to 978) until its end has passed the horizon; nothing else inside; at least 3 s from every other big thing; it ends no run; an army that goes from 7 to 180 bots (and back) in the middle of it; a refresh, a locked phone and a RAMPAGE inside each of the three: `tests/botblitz-flood.test.mjs` (11).
- **What he hits dies:** every hit on pink fells a robot he can see; a lit pair ends on the same number with and without pink; the group is gone when it was before: `botblitz-stream`. The number and the bodies fall together: `botblitz-ambush`, `botblitz-barrier`. The jelly under fire: `botblitz-stream`. A squad is never above 2 × his army until 3:30, also after THE UFO, asked every tick of 48 runs.
- **The block** is in sight at least 90 ticks before the numbers in every one of the runs asked; his side is fixed before he can touch it: `botblitz-barrier`.
- **The new tests on ONE core:** 63 of 63 (flood, stream, barrier, button, ambush).
- **THE SERVER replays them** to the phone's points: `botblitz-server` 9, `botblitz-test` 8, on the emulators.
- **In a browser:** `e2e-botblitz` 82 of 82 (its last part in a second run: my own time limit had closed the first one), `e2e-botblitz-friend` 42, `e2e-botblitz-admin` 15, `botblitz-press` 45, `botblitz-loading` 24, `botblitz-lost` 31, `botblitz-late` 24, `botblitz-mix`: no clipping anywhere; the smoke test: no error.
- **SPEED,** 390 × 844 at 3 ×, `--cpu 4`, alone (`botblitz-speed.mjs`): real runs with 800 bots from their fifth world on, through the flood at 3:50 (`--secs 30 --lab "zone=5&count=800&seed=p4k"`, two courses, three runs of each): 59.8 to 59.9 fps, **no frame over 20 ms in any of the six floods**. Five of the six lost one or two frames (33 ms, one of 50) 1.2 to 1.4 s after the page opened, long before the flood, as in P4J. From the fourth world on, a minute with a barrier in it: no late frame at all.
  - **The scene alone** (`show=flood&count=800`), seven runs: six without a late frame, one with three (33 ms). With a RAMPAGE pressed two seconds into it (`&at=gold`, `--tap 1`), six runs: two without; one lost four as the first shots landed and one behind the flood, one lost one there (50 ms), one lost one (33 ms) right as the gold gun was pressed, one is clean after its first second. The reason was looked for: a scene opened straight at a flood is still fetching every other file of the game then (sounds, THE BOSS, the next sky); a probe that names what is on its way at every late frame saw them only while something was, none after. In a real run all of it is there long before 0:36.
  - The far rows needed no simpler bodies; the pool stays at 960.
- **The unit suite,** in four parts, after the last commit of code: 5,011 tests, none red.
- **Pictures** at real phone size: Downloads\NEON\botblitz-shots\P4K (the flood every half second at 30, 200 and 1,000 bots in two worlds; the barrier in eight steps).

## Tests changed on purpose
- `botblitz-sums`, the third test: the sums pay more than 1.3 × the points and he lives as long; it was "1.03 × as long" (above: why).
- `botblitz-hunt`: 95 % right lives more than 1.03 × as long as 75 % right (1.1 before), for the same reason; its points lines are untouched. The human-like middle run 2:30 to 3:35 (2:20 to 3:10).
- `botblitz-horde` → `botblitz-flood`; the four picture tests of THE HORDE in `botblitz-button` → three of the flood.
- `botblitz-engine`: the sectors' seconds, one gate in seventeen that can turn blue, the budget without the sector that went.
- `botblitz-barrier`: two a run; the wrong gate of 100 bots may leave 77 % (75): it is 76 % under RULES 19 too in the two sectors that have one now.
- `botblitz-stream`: 48 runs for the squads that come in smaller (24): most armies are bigger now.
- A jelly that a test wants big carries `got: 1` (it has touched him), so that it does not shrink to a second of his fire.
- The beats and seconds that moved with THE BOSS (army, boss, entrance, late); `card-pass`: `botblitz-r19` is one of the retired boards.

## Not tested
A real phone. A slow phone's speed: a PC four times slowed only.
