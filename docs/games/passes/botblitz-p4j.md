# BOT BLITZ — P4J: NO WAY BACK (Dec 28, 2026)

Behind some pairs concrete closes the middle of the road and the same pink squad stands in both halves: the gate he picked decides whether he rolls over it or bleeds. A number on a gate never jumps in front of him any more. The first ambush comes with the first ship after the gun is full. HIDDEN from everybody but the owner and the friends of his link. RE-PUBLISH: NO (database.rules.json untouched). **RULES 19, a fresh board (`botblitz-r19`).**
How it works now: docs/botblitz.md "NO WAY BACK" · "THE NUMBERS ARE HONEST" · "THE AMBUSH". The owner's decisions: docs/games/plan.md "BOT BLITZ P4J".

## The balance table
500 runs a line (`scripts/botblitz-balance.mjs`). BEN = the test player tuned to the owner. "Unfair" = ended before THE BOSS by a squad he could not beat without a RAMPAGE.

**After, RULES 19:**
| | average life | median | past 6:30 | reaches THE BOSS | beats him | in hand at THE BOSS | unfair ends | average score |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| BEN, never | 5:32 | 6:04 | 12 % | 69 % | 20 % | 100 % | **25 %** | 53,252 |
| BEN, once | **5:52** | 6:06 | 15 % | 84 % | 24 % | 0 | 14 % | 74,722 |
| BEN, crowd | 5:48 | 6:06 | 14 % | 80 % | 27 % | 15 % | 18 % | 73,325 |
| BEN, horde | 5:46 | 6:06 | 14 % | 79 % | 26 % | 13 % | 19 % | 73,681 |
| BEN, boss | 5:42 | 6:03 | 11 % | 77 % | 70 % | 85 % | 20 % | 78,585 |
| human-like, never | 3:01 | 3:07 | 0 | 1 % | | | **22 %** | 24,745 |
| human-like, the other four | 3:19 – 3:21 | **3:26 – 3:29** | 0 | 1 % | | | **24 – 27 %** | 33,900 – 34,300 |
| **the targets** | 4:20 – 5:50 | 2:20 – 3:10 (human-like) | ≤ 16 % | 50 – 85 % | 15 – 42 % without · 60 – 80 % with one saved | ≥ 75 % | ≤ 20 % | |

**Before, RULES 18** (the same script, 500 runs):
| | average life | median | past 6:30 | reaches THE BOSS | beats him | in hand | unfair ends | average score |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| BEN, never | 5:17 | 5:37 | 7 % | 71 % | 32 % | 100 % | 24 % | 59,227 |
| BEN, once | 5:36 | 5:47 | 12 % | 81 % | 37 % | 0 | 15 % | 83,498 |
| BEN, crowd | 5:34 | 5:44 | 11 % | 80 % | 37 % | 19 % | 17 % | 81,432 |
| BEN, horde | 5:31 | 5:43 | 12 % | 78 % | 36 % | 20 % | 19 % | 79,017 |
| BEN, boss | 5:29 | 5:42 | 11 % | 77 % | 67 % | 89 % | 20 % | 85,321 |
| human-like, all five | 2:52 – 2:58 | 2:59 – 3:03 | 0 | 1 % | | | 21 – 23 % | 26,200 – 33,500 |

**What is outside a target, the closest of about fifteen tries:** the human-like player's middle run is 3:26 to 3:29 (3:10 asked): the third sector is five beats longer and most of his runs end right behind it. Unfair ends: 25 % for BEN when he never presses, 22 to 27 % for the human-like player (20 asked; RULES 18 had 24 and 21 to 23). BEN who presses at once lives 5:52 (5:50 asked).
**THE SUMS,** 800 courses: 95 % right lives 1.052 × as long as always × and ÷ (1.05 asked).
**What ends the runs:** BEN's: pink 89 to 92 %. The human-like one's: gray steel 38 – 39 %, pink 23 – 28 %, THE UFO 19 – 22 %.
**HOLD** stays 322,260 points: 1.5 × the best run would be 234,720 by this table (156,481) and 343,630 by an earlier one of this pass (229,087); one lucky run moves it that far.

## A barrier in numbers
**What it leaves of his army, from the gate to its end** (24 courses a line; lowest / middle / highest):
| bots before the pair | right gate | wrong gate | the wrong gate leaves … of the right one |
| --- | --- | --- | --- |
| 30 | 80 / 100 / 100 % | 58 / 100 / 100 % | 75 % |
| 100 | 81 / 93 / 100 | 60 / 72 / 86 | 74 |
| 300 | 88 / 92 / 97 | 62 / 64 / 66 | 74 |
| 500 | 91 / 94 / 96 | 60 / 65 / 67 | 75 |
| 1,000 | 91 / 95 / 96 | 62 / 64 / 67 | 75 |
| 1,900 | 91 / 95 / 96 | 62 / 65 / 66 | 75 |

The first one of a run: the wrong gate leaves 47 to 50 % of the right one from 100 bots on (an easy sum); the right pick keeps 100 %, the wrong one 59 to 72 %. The squad's number stood between the two results in every case from 30 bots on. No barrier ended a run.
**How many a run has:** five in every course (sectors 3 to 7, 300 courses). BEN meets 4.8, all five when he reaches THE BOSS; the human-like player 2.5. The first stands at 1:53 (nine in ten; 2:26 at the latest). Whole runs of BEN: he picks right 92 times in 100, keeps 92 % then, 63 % when wrong.

## The first ambush
| | before (RULES 18) | after |
| --- | --- | --- |
| BEN: full before the 2nd ship → the wall is behind it | 124 of 198 runs | 198 of 198 |
| BEN: full before the 3rd → behind the 3rd | | 2 of 2 |
| human-like: full before the 2nd → behind it | 118 of 192 | 192 of 192 |
| human-like: full before the 3rd → behind the 3rd | | 7 of 7 |
| AVALANCHE! called less than 6 s after the wall is down | 50 of 198 · 47 of 190 | 0 of 200 · 0 of 199 |

## What was built
1. **THE NUMBERS ARE HONEST:** the + beside a ×, the − beside a ÷, the first red gates and both gates of a barrier are set once, 19.7 units away; until then that one gate shows its sign alone. All other far numbers are there from the start.
2. **THE AMBUSH IS ON TIME:** the course keeps the road behind the 2nd and the 3rd ship free; the big things begin behind the blue pair, none is dropped. No avalanche is called within 6 s of the wall.
3. **NO WAY BACK:** the concrete, two equal squads, his half (engine, thumb, bot, swarm and picture ask one function), the sum, the bite, the word, gate-metal as the army slams into its half, the squad that bursts row by row or the clash at full weight.
4. **THE LAB:** `?show=barrier`, `&count=50|200|800`, `&pick=right|wrong`; more than asked: `&n=2` (a later one: close math), `&at=gold` (with a full RAMPAGE). Every old link still works.
5. **THE KEPT RUNS** name a barrier in the list of what came, and its squad as what cost the most.
Nothing of the brief was cut.

## The fresh eyes, word for word
Four new helpers, each alone, who knew nothing. Three saw six moments up to the pick, each another barrier; the fourth the far pair.

**One** (200 bots; −59 or −171, 85 pink):
- "Two red minus gates side by side. Behind them are two pink spiky crowds, 85 on each side, which I take to be enemies. The thing in the middle of the road is a long, thin red, white and grey wall, like a road barrier."
- Which gate? "The left one. I have 200. Left is -59 in the last picture, so 200 - 59 = 141. Then the 85 pink ones: 141 - 85 = 56 left. My shots also seem to shrink the number"
- The wrong one? "On the right I would have 200 - 171 = 29. Then 85 enemies come at me, and 29 is not enough unless I shoot most of them first. I think I would lose the run there."
- Across the middle? "No, I don't think so, not while the wall is there. It stands between the two sides, and "NO WAY BACK!" at the start tells me my choice is final. It looks like the wall ends further up, after the pink crowds, so maybe I can cross again there."
- Confusing: "At first both gates only show a minus with no number, so I can't choose yet. … That is short for doing a sum. · "NO WAY BACK!" comes before I can see the wall, and it is gone by the time the wall shows. · The wall is very thin and partly hidden behind the gates. From far away it looks like a pole or a line, not something that blocks me. · … Nothing looks broken to me."

**Two** (200 bots; ÷2 or −129, 115 pink, close math):
- "a long, low wall, grey-white with red bits, like a concrete road barrier."
- "I'd take ÷2, on the left. I have 200, so half leaves me 100. The minus gate says -129 at the end, which leaves only 71."
- The wrong one? "I'd come out with about 71 instead of 100. Then I'm stuck in that lane with 115 pinks coming at me. … With 71 I think I might get wiped out, unless I shoot enough of them first. Even with 100 I have fewer than 115, so I must shoot some of them."
- Across? "No, I don't think so. The wall looks solid and stands right between the lanes, so I'd expect to stay on the side I picked until it ends. It seems to end before the next blue gates, so I could probably cross again there."
- Confusing: "The right gate shows only a "-" with no number for the first three pictures. I can't do the sum until it is fairly close. · The wall is thin and grey and hard to see at first. … By then I have almost picked my side. · My crowd is wide, and its right edge touches the middle line. I'm not sure what happens to the ones that hit the wall or the other gate. · Nothing looks broken to me."

**Three** (300 bots; ÷2 or −31, 170 pink):
- "a long, low grey and red wall. … From far away I only see a thin line. I only read it as a wall from about the fourth picture."
- "The right one, the minus. I have 300. 300 ÷ 2 = 150, but 300 - 31 = 269."
- The wrong one? "I drop to 150 and then meet 170 pink ones. That is more than I have, so I would probably lose, unless I shoot enough of them first. With 269 I should get through with about 99 left, or more if I shoot some."
- Across? "No, I don't think so. The wall stands between the two lanes, and "NO WAY BACK!" sounds like I am stuck with the side I pick."
- Confusing: ""NO WAY BACK!" comes up before I can see the wall, and it is gone by the time the wall is clear, so at first I did not know what it meant. The right gate shows only a "-" with no number for the first three pictures … That looks a bit like a missing number. … The wall is thin and grey on a grey road, and the gates hide where it starts. … Nothing looks really broken."

**Four** (the far pair, ÷2 and a − alone): "The right sign looks unfinished to me. It has a minus but no number, so I don't know what it costs me. It could be on purpose, as a mystery. … The rest looks finished." What next? "Maybe the number appears when I get closer, or shooting the sign makes it better."

**What was changed after them:** NO WAY BACK! came 40 units before the gates, and was gone as the concrete came into sight; it comes at 26.5 units now and stands while the squads, their numbers and the wall appear. **Left as it is:** the sign alone (the owner's rule; it reads as "not known yet", for about a second), and how thin the wall is (0.5 wide, his number).

## Calls made
- **THE BOSS comes at 4:49, 34 s later** (4:15 before; 20 to 30 asked): the sectors 3 to 8 got 2, 5, 2, 3, 2 and 2 beats, one or two asked. Fewer left sectors without a barrier, or one and the same order of the big things in every fourth run.
- **The barrier stands right behind the ship's first pair** in nearly every sector from the 5th on: only there it has 6 s of calm on both sides.
- **Over 400 bots at the first one, 900 later, its gates are always red:** two blue ones would both be MAX and the sum would be none.
- **Beside a × or ÷ the + or − is the right one 70 times in 100** at a barrier; at the other pairs the × is wrong 65 % of the time (55 before), the ÷ 75 % (65): set earlier, the sums paid only 1.03 × without that.
- **Overtime:** its pink squads peak at once and fall again from about 6:40 on. Without that nobody at all, not even a player that tries 600 ways every three seconds, lived to nine minutes.
- **From the 4th ship on a barrier gives way to a late first ambush.** (Found by a test: such a run would never have had one.)
- **One late group of pink** stands before the pair behind a barrier: without it there were 5.8 s with nothing to shoot.
- **The game's size line** (`tests/integration/game-budget.json`) 950 → 990 KB: 974 with the barrier's two new files.
- **The squad never takes the last bot;** a wrong pick with 15 bots leaves some.

## The proof
- **Unit:** all `tests/botblitz-*.test.mjs`. New, `botblitz-barrier.test.mjs`: over 200 whole runs a number, once shown, changes only by his shots, both squads keep the same number until he picks, nothing else stands inside, the first ambush is on time · six sizes: he stays in his half whatever the thumb does, nobody is lost at the concrete, both gates behind it can be reached · the number between the two results · RAMPAGE inside · a refresh and a locked phone at every moment of it, a drag from rail to rail, the server's count = the phone's. Also on one core.
- **Server:** `botblitz-server` 9, `botblitz-test` 8.
- **Browser,** on this pass's own emulators: `e2e-botblitz` 82, `e2e-botblitz-friend` 42, `e2e-botblitz-admin` 15; on the lab page `botblitz-late` 24 runs, `botblitz-press` 45, `botblitz-lost` 31, `botblitz-loading` 24, `botblitz-mix` (no clipping); smoke 48.
- **SPEED,** 390 × 844 at 3 ×, `--cpu 4`, alone: in a run from its 4th world on (`botblitz-speed.mjs --lab "zone=4&count=800&pick=right&seed=p4j"`, 34 s, two runs of each pick), 800 bots and two squads of 560: 59.8 to 59.9 fps, no frame over 20 ms while a barrier is on the road. The wrong pick's two runs lost 1 and 4 frames (33 ms) 1.2 to 1.4 s after the page opened, before any barrier. The scene alone (`show=barrier`, three runs of each pick) loses 0 to 2 frames in most runs, at the gate or in its first second: there it is the first gate that page ever draws. **Found on the way:** the orders of the big things were worked out in one step in the middle of a run (9 ms on this PC, about 37 on a slow phone; 4 before this pass): they are worked out while the game loads now, the worst step is 1.4 ms.
- **The whole unit suite** once, in four parts: 4,997 tests, two red: `card-pass` (the list of retired boards) and the size line of `game-budget`. Both are lists this pass had to extend (below); green since.
- **Pictures** at real phone size: Downloads\NEON\botblitz-shots\P4J.

## Tests changed on purpose
- The beats and seconds that moved with THE BOSS (engine, army, horde, wall, hunt, late). `botblitz-hunt`: BEN's runs count up to 4:30 (4:00), the human-like middle run up to 3:10 (3:00): the brief's own lines.
- `botblitz-engine`, THE TRICKY PAIRS: the wrong × is counted with the number he really gets, not with the course's own that nobody sees any more; up to 70 % (65). ONE DANGER: two pairs in five are clean (one in five): a barrier's pair and the one before it are.
- `botblitz-stream`, THE GOAL: the stretch before a barrier does not count as "nothing to shoot": he does the sum there.
- `card-pass`: `botblitz-r18` is one of the retired boards.
- `botblitz-army`, THE SECOND THING: 19 orders of the first three big things (20).

## Not tested
A real phone. A slow phone's speed: a PC four times slowed only.
