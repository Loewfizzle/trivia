# BOT BLITZ — P4B: YOUR ARMY (Dec 25, 2026)

A big army is worth something now, and no two runs are the same show. HIDDEN: the owner's phone only. RE-PUBLISH: NO (database.rules.json untouched). RULES 11 → 12, a fresh board `botblitz-r12` (the golden runs re-recorded on purpose).
How it works now: docs/botblitz.md "YOUR ARMY" · "THE COURSE" · "THE BOSS". The owner's decisions: docs/games/plan.md "BOT BLITZ P4B".

## What was built
- **THE ARMY SAVES YOU:** cracked and hit again with 200 bots or more as the hit first touches the army: half of them go, he lives. Twice a run at most, a SHIELD goes first. What the screen promised (blue) is always kept.
- **THE COLUMN:** from 150 bots on the crowd grows backwards only. The tail is drawn, never hit. The fire is the same as before.
- **SHUFFLED RUNS:** the same first 64 seconds, then hands of five big things in a drawn order. A first meeting is always gentle.
- **THE SAFE PAIR** behind every ship from 1:04 on. **NO MORE 9,999:** THE BOSS's blue pairs are plus against plus, no × 3 after 1:04, half of the × 2 are two blues, 1,999 at most (then MAX).
- **THE BOSS:** the MEGA LASER warns 120, 102, then 84 ticks.
- **The looks:** the wall of bots with half a second of slow motion (rules and picture together), the blue or red frame, one small line under the count, the count's fixed place, glass pods, SHOOT THROUGH! in the sky.
- **The words:** YOU LEAD YOUR FRIENDS; DODGE the gray steel. With 200 bots, your army saves you.
- **The lab:** `?show=saved`, `?show=column`, `?show=pods`.

## The table (500 runs each)
BEN = the bot that plays like the owner.

| | before (P4A) | asked | **after** |
| --- | --- | --- | --- |
| BEN, army at 1:00 / 2:00 / 3:00 | about 60 at 2:00, 26 at 3:00 | 150 / 250 / 150 or more | **188 / 251 / 159** |
| the biggest army, typical | – | 700 – 1,000 | **767** |
| … over 1,500 | – | at most 15 % | **3 %** |
| his typical run | 3:26 | 3:20 – 3:50 | **3:45** |
| past 4:00 | – | at most 40 % | **40 %** |
| past 6:30 | – | at most 10 % | **6 %** (the longest 7:55) |
| the fullest ten seconds | nearly half | at most 25 % | **14 %** |
| meets THE BOSS | 25 % | 25 – 40 % | **40 %** (199 of 500) |
| … and wins | 51 % | 45 – 55 % | **55 %** |
| wins in the fight's last 5 s | – | at most half | **86 %: MISSED** |
| army × 3 at 2:00 lives longer by | – | 15 s or more | **+ 23 s on average** (the middle one + 94 s) |
| saves a run | 0 | about one | **0.63: a little under** (human-like 0.57) |
| ends by gray steel | 63 % | not much over 70 % | **59 %**, magenta 31 %, jelly 6 % |
| human-like, typical run | 1:58 | 2:10 – 2:50 | **2:32** |
| two runs differ from 1:04 to THE BOSS by | 0 % (one order) | – | **60 %** (60 orders in 60 runs) |

The human-like player's army: 159 / 144 / 110; his ends: steel 56 %, magenta 16 %, the UFO 15 %.
BEN's best of 500: 123,605 → THE HOLD at 185,408 points.

## What gave
- **Wins in his last 5 seconds: 86 %, asked at most 50 %.** Only the core's health may be turned. A weaker core wins earlier, but then he wins far more than 55 % of the fights: with one number both targets can't be met. The odds went first.
- **Saves: 0.63 a run instead of about one.** 44 % of BEN's runs have one, 19 % two. More would need an even bigger army and longer runs, which stand at their limits.
- Nothing from the cut list was cut.

## The proof
- **Saved or not:** 199, 200, 201 bots; the third time; with a SHIELD; steel, an avalanche's row, the wall, THE BOSS's lasers, a missile, the brute; whole runs of both players: blue as the hit came = saved, red = the end, never more than half, never under one bot.
- **ALWAYS A WAY THROUGH:** the fastest avalanches (OVERTIME's too) and the 84-tick MEGA LASER, with 1, 50, 200 and 500 bots, from every place on the road, a slow thumb that starts 0.25 s late (0.3 s tried too): not one hit on the leader. No row had to be slowed.
- **Hands:** 2,000 seeds, every one fits its sectors. The column at 100, 150, 300, 500; the tail is never hit.
- **Unit:** botblitz-army 14, -saved 8, -lab 29, -wall 14, -proof 13 also on ONE core (40 s); -boss, -engine, -avalanche, -leader, -hunters, -sound, -lines, -hunt.
- **Server** (`botblitz-server.test.mjs`) 9 of 9 and **browser** (`e2e-botblitz.mjs`) 55 of 55, on emulators of their own; the smoke test 46 of 46.
- **Speed** (the lab, 390 × 844 at 3 ×, `--cpu 4`, alone): the save with 200 (4 times) and 500 bots, the column with 300, 500 and 1,000, an avalanche with 500: 60 fps, p95 16.8 ms, worst 17.0, no frame over 20 ms. A first run beside other work showed long frames (up to 67 ms); repeated alone three times: none.
- **Pictures** + the order of events of ten runs: Downloads\NEON\botblitz-shots\P4B.

## Fresh eyes
Asked without being told what it shows: he lives because his bots took the blow, it cost half of them; cracked and healthy could be told apart, but at first only by colour; the blue pod is the good one ("95 % sure at a glance"); the count always readable. No blocker.

| found | done |
| --- | --- |
| the beam just stops at the wall of bots | it burns white there, sparks fly to both sides |
| "cracked" is only a colour on him | his white head is cracked now, seen at play size |
| the blue edge turns gray over an orange sky | narrower + cleaner |
| the rest of the crowd looks washed out | they blink half as much as he does |
| LAST SAVE under BOTS SAVED YOU! reads as the one that just happened | it waits until the big word is gone |
| MEGA BOT's icon is a blob | a quarter bigger, its number smaller |
| faint ghost letters in the sky | gone (the words painted ahead of time are under one step of brightness) |
| 200 BOTS SAVE YOU can be read two ways · LAST SAVE too | left, the owner's words → OPEN FOR BEN |
| blue against the healthy cyan frame is close | left: "only the colour tells" is the owner's rule; the frame is also broken → OPEN FOR BEN |
| thrown bots look a little like fish | left: they are the game's bots, tumbling |

## Found on the way
- **Two rocks side by side took more than half:** they roll one after another within a tick, so the neighbour stood a step nearer, counted as a hit of its own and came on top (seen in more than half of BEN's saves). They are one hit now; a test holds it.

## Calls made
- KEEP 90 % (the brief's model: about 69 %) and a budget of my own a sector: on P4A's real code these give the asked army.
- The second avalanche 43 – 46 ticks a row (46 – 50 in the model). The core 1,175 instead of 1,200.
- The rocks around 1:30 are a little weaker (they follow the brief's THREAT).
- A broken frame never flashes with gains or losses: its colour is the promise.
- After a save the count shows one red number, the whole price; the hit's own small losses wait for it.
- THE BOSS's beam ends at the wall of bots, in the picture only.
- The old pod model is deleted (its file, credit and builder lines).

- The full unit suite found two more, both fixed: an `export` in the middle of a line in `atlas.js` (the old-Safari check could not read it) and the list of retired boards, which names `botblitz-r11` now.

## Not tested
The live site, a real iPhone, WebKit.

## Real / placeholder
Real: everything above. Placeholder: none new.
