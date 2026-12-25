# BOT BLITZ — P3F: THE BOSS (Dec 24, 2026)

Lab only (/botblitz-lab). RE-PUBLISH: NO. RULES 8 → 9 (the golden runs were re-recorded on purpose). How it works now: docs/botblitz.md "THE BOSS", "THE END CARD", "THE SOUND".
The owner's decisions: docs/games/plan.md "BOT BLITZ P3F".

## What was built
- **THE BOSS** behind the 8th ship (about 4:00): his own sector with a SHIELD in front, claw rounds, two claws, the core, the MEGA LASER with one gap, 59 s to beat him. He flies off, or a win skips the rest of his road.
- **OVERTIME** after a win: + 10,000 at once, distance × 2, a ship × 20 a bot, until the run ends.
- **HOW HE LOOKS:** the owner's model, repainted (charcoal, crimson, steel shutters, a light line round him), 9,000 triangles, 250 KB. Shadow, rise, claws snapping open; cracks, a drooping claw, a claw that breaks off; three beams joining at the core; his wreck sucked into the black hole; a dark shape over the ring a minute before.
- **ALL BOLTS BEND** to the claw the leader faces, and to the half of THE DOOR BRUTE he faces.
- **THE NEW END CARD** (the two open inbox entries are in it): nothing scrolls, every line one line, the zone he died in behind it and his wreck on the road. Built + warmed up while the game loads.
- **SOUNDS:** the owner's eight, moved into the loaded set (65 files, 1,067 KB; limit 1,080).
- **The lab:** `?show=boss`, `core`, `overtime`, `ends`.

## The two players (500 runs each; the fights: 1,200 runs, 328 fights)
The health numbers of the brief were kept: claws 300, core 850.
| | before (P3E) | **after** | asked |
| --- | --- | --- | --- |
| BEN, typical run | 3:27 | **3:27** | as before |
| BEN past 4:00 | 26 % | **26 %** | about a quarter |
| BEN, the longest quarter ends after | 4:17 | **5:29** | |
| human-like, typical run | 1:53 | **1:53** | as before |
| human-like past 4:00 | 0 % | **0 %** | |
| BEN meets him | | **27 %** of the runs | |
| **wins** | | **50 %** | 45 – 55 % |
| dies in the fight | | **0 %** | |
| sees him get away | | **50 %**, the core with about 106 of 850 left | |
| a win after | | **53.4 s** typical (45 – 58) | 50 – 56 s |
| a winner's run ends at | | **5:51** typical (middle half 5:38 – 6:43) | 5:15 – 6:00 |
| his army at the arrival | | 41 typical (20 – 91) | |
| … at the end of a won fight | | 260 typical (135 – 550) | |
| cracked as the sector begins / takes the SHIELD | | 81 % / 100 % | |

**THE HUMAN-LIKE PLAYER AGAINST HIM** (BEN plays up to him, then the slower one takes over; 328 fights): wins 21 %, dies 52 %, sees him get away 27 %. Alone he never gets that far.
Every change starts after the 8th ship: before it the course is the same, beat for beat, as P3E's (20 seeds compared).

## The proof
- **Speed** (Beelink, the real compositor, 390 × 844 at 3 ×, `--cpu 4`, alone): arrival + claw lasers, MEGA LASER + his death + the ride into OVERTIME, each with 40, 300 and 500 bots: 60 fps, p95 16.8 ms, no frame over 20 ms. The end card with 40, 300 and 500: no frame over 18 ms from the hit until five seconds later. It had two long ones (0.1 s each) before it was warmed up.
- **Tests** (tests/botblitz-boss.test.mjs, 16): his sector + clock, what is hit, the cost, the way out of every laser at 1, 50, 200 + 500 bots, a win early, late + in the last second lands on the same first beat of sector 9, he gets away and the course goes on, replay + hash, the end card's lines, no purple, no pair on the road while he arrives. The new ones also on ONE core.
- **After the rebase:** the whole unit suite 4,466 tests, all green; the smoke test on the emulators 46 / 46.
- **Pictures:** 45 at real phone size in Downloads\NEON\botblitz-shots\P3F.

## Fresh eyes
One review of the 45 pictures by someone who had not built the pass, one fix round. Which claw is being shot: right in all of them. Where it is safe: clear at once. Purple or pink on him: none.
| found | done |
| --- | --- |
| the wreck on the end card is hard to read: head and eye cut flat, an outline like a sticker | his head lies there whole, cracked down the middle, the eye looks at you; a blue line |
| the hint looks like a missing picture | his open claws from the front, a thin dark red line |
| the shadow of the arrival is too faint | darker + longer |
| the MEGA LASER's middle beam runs into the score | it starts under it |
| HE GOT AWAY has a blue edge: looks like good news | a dark edge |
| the door brute's picture did not show the open side | taken again: the bolts land on his body |
| (found by me) a gate pair stood on the road while he arrived | fixed + tested |
| the best end (BOSS DESTROYED) shows the wreck too | left: the brief asks for the broken leader; OPEN FOR BEN |
| a claw laser's lane ends short of the rail | left: that is what the rules hit |
| nothing says that shots at the closed core are lost | left: the steel shutters are down and he has no number then |

## Calls made
- **32 beats, not 28,** to his sector: the pod's, 28 for the 59 s, one for a win in the last second, the ship, the ride's empty beat.
- During the entrance and his death every special's clock stands still, RAMPAGE's too. A RAMPAGE that would run into his entrance waits.
- Rockets and lightning get the same extra damage per hundred bots.
- A MEGA BOT who is still there as he arrives is the army again.
- Pairs left over when the claws die early are dealt again for the core rounds.
- BOSS!, HE GOT AWAY and OVERTIME stand over the empty road, not in the sky: he is there.
- With both claws gone he comes nearer and lifts his chin, so the core is easy to see.
- The word SCORE is gone from the end card (it is not in the brief's order).
- A run in the lab with a switch says A LAB RUN · NOT KEPT where YOUR BEST would stand, but only if no line of the fight fits.
- His flight uses an old sound (the missile's launch, slow and low).
- "Within 25 % of the best" = the gap is at most a quarter of the best.

## What gave
Nothing was cut. A winner's run is long at the top end (a quarter goes past 6:43): OVERTIME has no extra speed, as asked.

## OPEN FOR BEN
1. BOSS DESTROYED still shows your broken robot, because the run ends when you do. Should a win show something of the boss instead, for example his broken claw beside you?
2. How far did you get with him, and was it clear which claw you were shooting?
3. The bot that plays like you never dies in the fight: it dodges every laser, he only gets away. If he feels harmless, shorter warnings are the thing to change, not his health.

## Not tested
A real iPhone (speed, sound, the notch). A person playing: every number above is an autopilot's. The sounds by ear. WebKit beyond loading the page.

## Real / placeholder
Real: the rules, the boss, OVERTIME, the end card, the sounds. Placeholder: SHARE, the Deep Space painting; no music, no server, no daily, no leaderboard.

## To look at
https://www.neonspeakeasy.com/botblitz-lab · https://www.neonspeakeasy.com/botblitz-lab?show=boss · https://www.neonspeakeasy.com/botblitz-lab?show=core · https://www.neonspeakeasy.com/botblitz-lab?show=overtime · https://www.neonspeakeasy.com/botblitz-lab?show=ends · https://www.neonspeakeasy.com/botblitz-lab?show=door. The pictures: Downloads\NEON\botblitz-shots\P3F.
