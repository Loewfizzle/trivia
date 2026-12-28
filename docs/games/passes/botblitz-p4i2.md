# BOT BLITZ — P4I-2: THE ARMY COMES (Dec 28, 2026)

Pink groups fill half the road; until 3:30 a pink squad is never more than twice his army; the ambush has its word AMBUSH!, burns down right in front of him and leaves two blue gates; the first gold gun comes after five right picks; no number stands on the count. HIDDEN from everybody but the owner and the friends of his link. RE-PUBLISH: NO (database.rules.json untouched). **RULES 18, a fresh board (`botblitz-r18`).**
How it works now: docs/botblitz.md "THE STREAM" · "FAIR SQUADS" · "ONE NUMBER UNDER THE COUNT" · "THE AMBUSH". The owner's decisions: docs/games/plan.md "BOT BLITZ P4I-2".

## The balance table
500 runs a line (`scripts/botblitz-balance.mjs`). BEN = the test player tuned to the owner; "crowd" presses at a crowd, "horde" in THE HORDE, "boss" saves it for THE BOSS's open core. "Unfair" = ended before THE BOSS by a squad he could not beat without a RAMPAGE.

**After, RULES 18:**
| | average life | median | past 6:30 | reaches THE BOSS | beats him | in hand at THE BOSS | unfair ends | average score |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| BEN, never | 5:17 | 5:37 | 7 % | 71 % | 32 % | 100 % | **24 %** | 59,227 |
| BEN, once | 5:36 | 5:47 | 12 % | **81 %** | 37 % | 0 | 15 % | 83,498 |
| BEN, crowd | 5:34 | 5:44 | 11 % | 80 % | 37 % | 19 % | 17 % | 81,432 |
| BEN, horde | 5:31 | 5:43 | 12 % | 78 % | 36 % | 20 % | 19 % | 79,017 |
| BEN, boss | 5:29 | 5:42 | 11 % | 77 % | 67 % | 89 % | 20 % | 85,321 |
| human-like, never | 2:52 | 2:59 | 0 | 1 % | | | 23 % | 26,204 |
| human-like, once | 2:58 | 3:03 | 0 | 1 % | | | 21 % | 33,428 |
| human-like, crowd | 2:58 | 3:03 | 0 | 1 % | | | 22 % | 33,524 |
| human-like, horde | 2:58 | 3:03 | 0 | 1 % | | | 22 % | 32,924 |
| human-like, boss | 2:58 | 3:03 | 0 | 1 % | | | 22 % | 33,311 |
| **the targets** | 4:20 – 5:40 | 2:20 – 3:10 (human-like) | ≤ 14 % | 50 – 80 % | 15 – 42 % without · 60 – 80 % with one saved | ≥ 75 % | ≤ 20 % | |

**Before, RULES 17** (the same script on P4I's rules):
| | average life | median | past 6:30 | reaches THE BOSS | beats him | in hand | unfair ends |
| --- | --- | --- | --- | --- | --- | --- | --- |
| BEN, never | 4:32 | 4:00 | 5 % | 42 % | 32 % | 100 % | 52 % |
| BEN, once | 5:00 | 5:33 | 10 % | 57 % | 41 % | 0 | 39 % |
| BEN, crowd | 5:01 | 5:33 | 10 % | 58 % | 36 % | 18 % | 38 % |
| BEN, horde | 4:58 | 5:33 | 10 % | 57 % | 35 % | 18 % | 37 % |
| BEN, boss | 4:50 | 5:26 | 8 % | 51 % | 72 % | 89 % | 44 % |
| human-like, all five | | 2:55 – 2:59 | 0 | 0 | | | 28 – 30 % |

**What is outside a target, the closest of seven tries:** THE BOSS is reached in 81 % when BEN presses every RAMPAGE at once (80 asked). Who NEVER presses still ends unfairly in 24 %, the human-like player in 21 to 23 % (20 asked; BEN's four ways of pressing hold it).
**What ends the runs:** BEN's: pink 88 – 91 % (90 – 92 before). The human-like one's: gray steel 37 – 38 % (30 – 33), pink 22 – 23 % (28 – 31), THE UFO 20 – 23 %. The avalanche itself was not touched; he lives longer and meets it more often.
**Squad against army as they meet** (BEN, crowd; the middle one, nine in ten): 1:30 – 2:30 0.5, 1.7 (before 0.8, 2.9) · 2:30 – 3:30 1.2, 4.0 (1.5, 14.0) · 3:30 – 4:30 2.6, 11.2 (4.3, 49.1) · after 4:30 5.9, 67 (4.7, 67). More than 2 before 3:30 = he lost bots between the moment it came alive and the moment they met.
**The first wall** meets BEN at 1:05 in the middle run (1:05 – 1:37; before 1:37, 1:05 – 3:19); the frame is full at 0:41 (1:22). Of the runs that reach 2:00, 99 in 100 meet it, 92 in 100 before 2:00 (89 and 50).
**THE SUMS,** 1,200 courses: 95 % right lives 1.058 × as long as always × and ÷. (400 courses alone gave 1.04 to 1.10 for the same rules: too few.)
**Something to shoot** besides the gates: 62 % of the time, the longest stretch without 4.5 s (100 runs of each player).
HOLD: 322,260 points (1.5 × the best of BEN's runs, 214,840).

## What was built
1. **THE ARMY COMES:** from 0:30 a group fills one half of the road, 9 a row, 3.9 wide: 36 robots, from 1:00 on 63, left and right in turn. The same seconds under fire. The toll 5 / 10 / 15 % of his real army. "+4 BOTS" lies on the road where the last robot of the group fell, never on his army, never on a sign.
2. **FAIR SQUADS:** at most twice his real army as it comes alive, never under 8; from 3:30 the limit climbs to the course's own sizes, reached as THE BOSS comes (about 45 s, not 60: the course's sizes themselves stop there).
3. **THE AMBUSH:** the word, the pink edges, the finish 1 to 2 units in front of him in slow motion, two blue gates worth 48 and 52 % of his army, unseen until the wall is down; the first fill after five right picks, two of the seven pieces lit from the start.
4. **THE NUMBERS:** THE UFO, THE BRUTE and the wall speak in one net number under the count.
Nothing of the brief was cut.

## The fresh eyes, word for word
Seven new helpers, each alone, who knew nothing. X and Y were old and new in a different order for each; below the old one is P4I, the new one P4I-2.

**Which one would you rather play? Five of six: the old one.**

*Round one,* the same course at 0:45 and 1:15. By 1:15 the new army had grown to 460, the old one to 130, and a group still cost only 1 to 6 bots:
- 1: "[P4I]. The threats get close enough that steering matters. [P4I-2] looks like watching a blue carpet win by itself." Is it dangerous? P4I: "Somewhat." P4I-2: "Barely. … Pink swarms look like decoration."
- 2: "[P4I]. Something can actually hurt me and there is a clear target to dodge or shoot. [P4I-2] plays itself."
- 3: "[P4I] on ice, because the robot is a real threat and I have to dodge. On Mars, [P4I-2]: the pink blocks give me a clear side to avoid. [P4I-2]'s ice is a power trip, but there's no tension." What is coming? "the same, but the pink comes in wide, solid blocks filling half the road." Dangerous? "It looks more dangerous but isn't: I lose 1 to 6 bots and mow everything down."

**What was changed after them: the toll.** It asked for 5 % and took 2: only what the TIP of his army touched in the first row was counted. Now his whole army counts (500 bots lose 25, 50 or 75).

*Round two,* three others, the same army in both as the strip begins (80 and 180):
- 1: "[P4I]. I have to dodge and choose, and the robot reaches me. [P4I-2] looks bigger and shinier but plays itself." Dangerous? "Early on, a bit. Late on, no: I'm about 390 strong, everything melts."
- 2: "[P4I]. Choices can hurt, the crowd stays small enough to see the road, and the boss feels like a threat. [P4I-2] plays itself."
- 3: "[P4I-2]. The blocks read at once and give me something to dodge or shoot between gates. [P4I]'s road feels emptier." What is coming? "pink comes as solid blocks filling half the road, often on alternating sides." Dangerous? "It looks dangerous and makes me pick a side. But hits cost only -14, -7, -4, so with 370 bots it's more scary than harmful." About P4I's: "The small pink clumps look like decoration; I'd ignore them."

How to read it: on ice the old run meets a red pair (255 → 89) and loses 62 to a squad, the new one meets a blue pair in the first place and shoots the squad down; much of "it can hurt me" is that. But "more scary than harmful" is about the groups. Whether 5 / 10 / 15 % is enough is the owner's call (OPEN FOR BEN).

What confused them, in both versions: far numbers pile up (25 / 14 / 25) · the stains: "dead enemies or a hazard?" · the white ring round the army · "-1 BOTS" · the brute's number hides him.

**The ambush** (a fourth one, twelve pictures each, pressed and not): "An ambush warning, and a huge pink horde (420) comes at me. I tap the gold gun button. RAMPAGE: my blue shots turn into yellow fire, the horde melts (420, 295, 135, gone). I grab bonuses and grow to 480." Not pressed: "Same ambush. My blue shots barely dent it (420 to 384). It crashes into me and I lose over 100 bots, ending around 95. Gun button still sitting there." Next time: "tap as soon as AMBUSH appears." Impressive? "The difference in outcome is obvious. The rampage itself is okay, not wow: thin yellow streaks, and the activation is a faint ring I could miss. The big RAMPAGE word sells it more than the guns." Confusing: "Nothing tells me the button stops the ambush; "TAP!" is small, tucked bottom left. The big horde numbers cover the horde. … "185 / 168" at the horizon is an unreadable pile."
(That pile: a number beside THE BRUTE's own gives way sooner now, `foes.js`.)

## The proof
- **Unit:** all `tests/botblitz-*.test.mjs`. New: the squads' limit over whole runs · the toll at 1, 8, 50 and 500 bots, by place · a lit pair ends on the same number with and without pink · the finish at once, in time, late, never, with a refresh in between · the blue pair over 100 runs · the first fill at five with wrong picks in between, later ones at seven · the words · no number on the count. The new ones also on one core.
- **Server:** `botblitz-server` 9, `botblitz-test` 8: the server's replay = the phone's; runs kept under RULES 17 keep their record and are never replayed.
- **Browser,** on this pass's own emulators: the site itself, seven sections (82) · the friends' link 42 · /admin 15 · the button 45 · lost graphics 31 · loading 24 · every file late, missing or broken: 24 whole runs · the sound mix without clipping.
- **SPEED,** 390 × 844 at 3 ×, `--cpu 4`, alone, 11 s each after the first second: the stream with two groups on the road and 500 bots (881 to 897 at the end) 59.9 fps, 0 of 660 frames over 20 ms, twice; the ambush with 800 bots and RAMPAGE 59.9 fps, 0 and 1 of 660 (33 ms, at 1.03 s); p95 16.8 ms in all four.
- **The whole unit suite** once, in four parts, and the smoke test (48 checks).
- **Pictures** at real phone size: Downloads\NEON\botblitz-shots\P4I-2.

## Mistakes of this pass, found by its own checks
- **The blue pair was sometimes not given** when it was not on the road yet as the wall fell; danger could vanish in plain sight. The pair's place is fixed as the ship leaves now.
- **12.6 seconds with nothing to shoot:** a UFO that stood behind the blue pair was taken off the road, and his three stretches stayed empty. He stays; a ship with THE BRUTE between the wall and the pair leaves the ambush to the next one (2 of 200 runs before).
- **The 12-minute run** scored over the new hold line and was held for its points, not its length: a new one, its player keeps a smaller army.

## Tests changed on purpose
- `botblitz-hunt`, BEN: 50 to 85 % of his runs past 4:00 (35 to 60 before): the owner's new target.
- `botblitz-hunt`, THE MATH: 75 % right against 55 % right over 400 courses, 61 before; the line (1.05) is the old one. 61 gave 1.04 or 1.12 by which were asked; 800 give 1.105, P4I's rules 1.111.
- `e2e-botblitz --only=board`: its friends stood at 2,500 and 9,100 points, its player (always the worse gate, a course from the server) scores 1,714 to 17,227 on 120 courses; this time 9,311. They stand at 1,100 and 60,000 now, outside of all of that.

## Calls made
- **The toll counts his whole army** (above). "By overlap as today" stands, but today's measure took 2 % where 5 were asked.
- The limit on the squads is asked twice: as one comes in sight and as it comes alive, so its number never jumps down in front of him.
- The course's largest squads are the same, only reached sooner (THE BOSS's sector): without it too many runs went past 6:30.
- AMBUSH! stands 10 px higher on screens under 720 px, clear of the wall's number at 402 × 676.
- The big gun of the first fill still waits for the ship; picks alone brought the wall to 1:05, the road behind the 2nd ship was not touched.

## Not tested
A real iPhone; WebKit; the live site. Whether the pink feels like an army: only a thumb can tell.

## OPEN FOR BEN
1. Does the pink feel like an army coming at you?
2. Did you notice the ambush?
3. Did a death feel unfair?
4. A pink group you ignore costs 5, then 10, then 15 % of your army. Three strangers called that "more scary than harmful". More, for example 8 / 15 / 20 %, yes or no?
