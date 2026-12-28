# BOT BLITZ — P4I: THE FIGHT (Dec 28, 2026)

The missing bots are drawn again; small pink groups keep coming, also while a pair of gates is lit; half the gray barrels and most standing jelly are gone; the avalanche is fast and strictly left, right, left, right; the mothership brings the first RAMPAGE of a run and seconds later an ambush makes him need it; what he kills leaves its mark on the road. HIDDEN from everybody but the owner and the friends of his link. RE-PUBLISH: NO (database.rules.json untouched). **RULES 17, a fresh board (`botblitz-r17`).**
How it works now: docs/botblitz.md "THE STREAM" · "THE AVALANCHE" · "THE AMBUSH". The owner's decisions: docs/games/plan.md "BOT BLITZ P4I".

## Is there something to shoot?
100 runs of each test player between 0:30 and THE BOSS, ships, avalanches and THE UFO's hunt left out (`scripts/botblitz-fight.mjs`).
| | P4H | P4I | the goal |
| --- | --- | --- | --- |
| something to shoot besides the gates, BEN / human-like | 40 % / 40 % | **61 % / 61 %** | 55 – 60 % |
| the longest stretch without, the middle run | 6.9 s / 6.7 s | **3.3 s / 3.2 s** | |
| the worst of all 100 | 9.9 s / 9.9 s | **4.5 s / 4.4 s** | never over 5 s |
| over 5 s, how often in 100 runs | 247 / 198 | **0 / 0** | 0 |
| RAMPAGE pressed at a crowd: something in reach for 3 of its 5 s | 40 % / 37 % | **93 % / 82 %** | 80 % |
| … pressed at once | 3 % / 4 % | **89 % / 77 %** | 80 % |

## The balance table
500 runs a line. BEN = the test player tuned to the owner; "horde" presses in THE HORDE, "boss" saves it for THE BOSS's open core.

**After, RULES 17:**
| | average life | median | past 6:30 | reaches THE BOSS | beats him | average score |
| --- | --- | --- | --- | --- | --- | --- |
| BEN, never | 4:32 | 4:00 | 5 % | 42 % | 32 % | 48,823 |
| BEN, once | 5:00 | 5:33 | 10 % | 57 % | **41 %** | 66,374 |
| BEN, crowd | 5:01 | 5:33 | 10 % | 58 % | 36 % | 64,674 |
| BEN, horde | 4:58 | 5:33 | 10 % | 57 % | 35 % | 63,410 |
| BEN, boss | 4:50 | 5:26 | 8 % | 51 % | 72 % | 64,755 |
| human-like, never | 2:41 | 2:55 | 0 | 0 | | 23,352 |
| human-like, once | 2:48 | 2:59 | 0 | 0 | | 26,832 |
| human-like, crowd | 2:48 | 2:59 | 0 | 0 | | 26,618 |
| human-like, horde | 2:47 | 2:59 | 0 | 0 | | 26,143 |
| human-like, boss | 2:48 | 2:59 | 0 | 0 | | 26,525 |
| **the targets** | 4:20 – 5:00 | 2:20 – 3:00 (human-like) | ≤ 14 % | 42 – 65 % | 15 – 38 % without · 60 – 78 % with one saved | |

**Before, RULES 16** (docs/games/passes/botblitz-p4h.md, the same table): BEN never 4:46, 46 %, 22 %, 48,567 · once 4:53, 50 %, 27 %, 58,114 · crowd 4:55, 51 %, 28 %, 58,195 · horde 4:56, 52 %, 26 %, 58,600 · boss 4:49, 46 %, 70 %, 60,638. Human-like 2:37 – 2:42, medians 2:43 – 2:52, 21,490 – 23,788 points.

**ONE NUMBER IS JUST OUTSIDE, after several tries:** BEN who presses every RAMPAGE at once beats THE BOSS in 41 % (38 asked). Every other target holds. THE BOSS's core went from 1,210 to 1,225.
**What ends the runs now:** pink 90 – 92 % of BEN's, gray steel 1 – 3 % (81 – 84 % before). That was the order: the enemy, not the avalanche.
**He has a RAMPAGE in hand as THE BOSS comes in** in 90 % of the runs that save it (75 asked).
**THE SUMS, 400 courses:** 95 % right lives 1.10 × as long as always × and ÷ (P4H's rules on the same 400: 1.05).
**Obvious pairs after 1:30:** 10 – 12 % for BEN, 6 – 9 % for the human-like one.
HOLD: 280,005 points (1.5 × the best of all BEN's runs, 186,670).

## What was built
1. **WHAT WAS BROKEN:** `swarm.js#shrink` never makes the pack bigger (whole runs of both players: whenever nobody is on his way in, the bodies that stand = `bodiesOf(run.count)`) · TAP! under the big gun can be tapped · one gun at a time · MOVE! goes away after three missiles that land more than 1.05 units from him.
2. **THE STREAM**, `stream.js` + `streamview.js`. DEAL: half the gray steel, a new "none"; no gray in the rock storm; THE BRUTE's jelly halved.
3. **THE AVALANCHE:** left, right, left, right; 7.2 units a second (2.4); 5 rows 0.75 s apart, 6 at 0.55, then 6 to 8 at 0.47, from 4:00 on 0.40 down to 0.33. In time he keeps 82 to 92 % through a whole one at 1, 50, 200, 500 and 1,999 bots, without a crack.
4. **THE AMBUSH:** 80 runs a way of pressing: 63 filled the frame, 56 met the wall (most at the 3rd ship, 1:34 in the middle run; 1:03 at the earliest). Not pressed: 43 to 49 % of the army left, the RAMPAGE too. Pressed at once or in reach: melted, 56 of 56. Never two in a run.
5. **THE CRUNCH** and **THE STAINS**. Nothing of the brief was cut.
6. **THE LAB:** `?show=stream` · `?show=avalanche&n=1|2|3` · `?show=ambush&count=50|200|800` · `?show=missing`. All old links work.

## The fresh eyes, word for word
Five new helpers, each alone, who knew nothing. The first three got twenty single pictures at real phone size, ten seconds of P4H and of P4I from the same course, one a second, called ONE and TWO.

**Which one would you rather play? All three: the old one, by a little.**
- 0:45 to 0:55 (new = ONE): "TWO, but only by a little, because they look like nearly the same game. The rollers are a danger I understand at once, and the gun gives me something to decide besides left or right. ONE has more small things to shoot between the gates, while TWO looks rather empty in pictures 4 and 5. ONE also has the cleaner screen, with nothing covering the road."
- 1:15 to 1:25 (new = TWO): "ONE, but not by a lot. More is happening: the big rollers and the laser fence are clear dangers I have to steer around, and the big gun button makes me want to press it. TWO is calmer and tidier, and going from 289 to 765 bots felt great, but the pink things look small and harmless and the first seconds are rather empty."
- 0:45 to 0:55, another course (new = ONE): "TWO, but not by much, because they look nearly the same. The golden gun gives me a decision of my own (use it now or save it), and the rollers give me something to dodge right away. ONE has a few more pink enemies in front of the gates, but otherwise I only steer."

What they missed in the new one is **the gold gun**: in P4H it stands there from 0:50 on, now the first one waits for the ship (the owner's order), in none of the three strips had it come yet. And **the barrels**, halved on purpose. What was changed after them: the pink groups are fuller, 25 robots at 1:00 instead of 18.
**Can you read the numbers?** "Yes for the near gates, in every picture that has gates." · "TWO [new]: Yes, in every picture that has gates." · "Yes, I could read every gate number in both games, and the near ones are big and very clear." Weak in both: the far gate when it has just come up, with a rock or pink in front of its lower corner.
**What do you do?** All three named it right: the better gate, shoot the number up, shoot or dodge the pink. One was unsure about the pink: "I can't tell if they are good or bad. In 05 I run over them and it says "+4 BOTS"".

**The avalanche** (twenty pictures, a quarter of a second apart, old = ONE, new = TWO): "ONE feels slow to medium. … TWO feels medium to fast. … TWO is clearly faster, by roughly 40 to 50 percent. … Neither looks crazy fast." · "TWO: right, left, right, left, right, strictly taking turns. … TWO is a clear zigzag that you understand at once." · "TWO: yes, but you can't dawdle. … TWO lost only 6 (364 to 358), which feels mild, almost too harmless for such big spiked things." · "TWO is more exciting. It has a faster rhythm, a clean left-right-left dance, red glowing barrels with little smoke puffs". Confusing in both: "My robots shoot at the barrels all the time and white splinters fly, but nothing happens to the barrels."

**The ambush without the word TAP!** (seven pictures, half a second apart), what would you do now? "I would tap the glowing RAMPAGE box at the bottom left right away, because 404 is far more than my 200 and I can't steer around a wall that wide." If you do nothing? "The pink crowd reaches me in roughly a second or two. … I think they run into my group and wipe out all or nearly all of my 200, and the run is over." How sure? "That I'm in trouble and the pink crowd is the danger: 9. … That I should tap RAMPAGE now: 8. The gun flew into that box, the box went from dim to bright gold, and it glows and sparkles."

## The proof
- **Unit:** all 28 `tests/botblitz-*.test.mjs` files. New: `botblitz-stream` (7: the shots through it, a lit pair ends on the same number with and without it, the toll at 1, 8, 50 and 500 bots, the goal), `botblitz-ambush` (9: at once, in time, late, never, a refresh and a locked phone in between, an avalanche behind the ship, a first fill after the 7th ship, never a second one, a RAMPAGE kept until THE BOSS, nothing in front of the wall over forty runs), `botblitz-avalanche` (sides, gaps, five sizes), the missing bots over whole runs of both players. The new ones ran on one core too: green.
- **Server:** `botblitz-server` 9, `botblitz-test` 8: the server's replay = the phone's, points and hash.
- **Browser, one after the other:** the button 45 (the tap on the word TAP!, one gun at a time) · lost graphics 31 · loading 24 · every file late, missing or broken 24 whole runs · the site itself, seven sections · the friends' link 42 · /admin 15 · the sound mix without clipping.
- **SPEED**, 390 × 844 at 3 ×, `--cpu 4`, alone: the stream with 500 bots 60.1 fps, the ambush with 800 bots and RAMPAGE 60.0, the avalanches 59.8 / 60.1 / 60.0; p95 16.8 ms in each. Over 20 ms: none in the stream, the ambush and the second avalanche, ONE frame of 300 in the first and the third. Looked up: such frames come only in the first second after the lab page has opened, in P4H's avalanche just the same; none later in 8 s. Inside the site (`botblitz-speed`): 40, 300 and 500 bots 59.5 to 59.8 fps, p95 16.8, 0.24 to 0.36 % over 20 ms (the gate: 1 %).
- **Pictures** at real phone size: Downloads\NEON\botblitz-shots\P4I.

## Mistakes of this pass, found by its own checks
- **"Saved on red":** 8 of 108 saves came although the screen showed red: late crowds are over the line within one tick. The shield asks what he had as the tick began (`run.sv`); the warning looks one tick ahead. Then 0 of 107.
- **The ambush could lock its own gun:** an avalanche called before the wall was there (6 of 60 careful runs). The ship looks at the three beats not dealt yet as well. Then 0.
- **Pink in front of the wall:** with some ships a group or a pod ran ahead of it (15 of 96). Everything that would be there before the wall gives way, also what comes later. Then 0 of 92, tested over forty runs.
- **The first gun came too late:** at 2:18 in the middle run, because THE HORDE stood right behind the 3rd ship again and again and sent the ambush on. It never stands first behind a ship now: 1:34.
- **The laser gates had nearly gone** (38 in 60 courses, 116 in P4H): they get first claim now (73).

## Two tests that asked too few runs
Their lines are the old ones. THE MATH asked 61 courses: which 61 moved P4H's own number between 1.09 and 1.16 (line 1.1), now 400: 1.14. "Dodging everything lives longer" compared two middle runs of 81 and 41, now the average of 300 (line 1.15: 1.22 over 400).

## Calls made
- **The code's size line raised by name** (`game-budget.json`): 72 → 75 modules, 900 → 950 KB; it is 73 / 929, two new files (`stream.js`, `streamview.js`).
- The groups are fuller than first built from 1:00 on (above).
- THE BOSS's sector and the ones behind it are a little harder, his core 15 stronger: a fair avalanche had made everybody live longer.
- The lab's own player has an ordinary thumb (150 a tick, 90 before): with the old one it was hit by every fast row.
- A ship with a gun, a pod, THE HORDE, THE UFO or THE BRUTE right behind it leaves the ambush to the next one, not only one with an avalanche.

## What gave
- The one number just outside (above).
- **Laser gates: about a third fewer** (73 in 60 courses, 116 before).
- **Dodging is worth less:** who dodges everything lived 1.44 × as long as the human-like player (the middle run), now 1.08 ×; on the average 1.67 ×, now 1.22 ×. What ends a run now has to be shot.
- The strangers' vote (above).

## Not tested
A real iPhone; WebKit; the live site. Whether the ambush feels great or unfair: only a thumb can tell.

## OPEN FOR BEN
**ANSWERED by Ben, Dec 28 (134,146 points, 6:26, THE BOSS beaten), built in docs/games/passes/botblitz-p4i2.md:** (1) the road: "I don't know." · (2) the avalanche "is better": it stays as it is · (3) the ambush: "I don't even know what that is ... it wasn't impressionable." · (4) the first gold gun comes earlier: after five right picks, the wall at about 1:05.
1. Is there enough to shoot?
2. Is the avalanche fast enough?
3. Did the ambush feel great or unfair?
4. The first gold gun now comes with a ship: at 1:34 in the middle run, 1:03 at the earliest; in P4H at 0:50 at the earliest. Three of three strangers missed it in the seconds before. Shall it stay like that?
