# BOT BLITZ — P3A: THE ENDLESS RUN, ALL THE ZONES, THE SCORE (Dec 24, 2026)

Lab only (/botblitz-lab). RE-PUBLISH: NO. RULES 3 → 4 (the golden runs were re-recorded on purpose). How it works now: docs/botblitz.md "THE COURSE", "THE STOPS", "THE GATES", "THE ZONES", "THE SCORE", "THE END CARD".
The owner's decisions: docs/games/plan.md "BOT BLITZ P3A".

## What was built
- **The real game:** /botblitz-lab with no switch = a new random course every run, without an end. Sectors of ~30 s, each drawn from a budget, checked, and drawn again when it is too easy or too hard.
- **The gates:** × ÷ = thick gray steel, bolts, dents, sparks, only the frame blue or red. + − = glowing glass, the whole panel blue or red. The gate not faced is a little darker, never gray.
- **MEGA BOT** 25 % bigger, in the rules too; his beam is one smooth ribbon; on Mars his ring is a strong blue.
- **The speed** goes up gently from 1:30, +30 % by about 4:00. **The late ramp:** what a great army loses grows with it.
- **The mothership** ends every sector and banks the army into the score; every second time it carries the army to the next zone.
- **Five zones** (Deep Space, Mars, Alien City, Black Hole, Warp Tunnel), looks only. **The score** at the top; the end card shows the score, the best, the zone reached.
- **The lab:** `?zone=1…5` (a real run from there), `?show=stop|ride`, their buttons. Any switch = never a best.

## The autopilot (500 runs each; `node scripts/botblitz-report.mjs --runs 500 --sum`)
| player | median before (P2B) | after | the middle half | top 5 % | 9,999 before | after | red → blue in 2 min before | after | score, median |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| right 95 % | 7:53 | 4:40 | 3:47 – 5:10 | 5:51 | 18.5 % | 0 | 4.21 | 3.65 | 6,489 |
| right 75 % | 2:29 | 2:11 | 1:42 – 3:05 | 4:15 | 0 | 0 | 2.81 | 2.39 | 1,629 |
| right 55 % | 1:06 | 1:17 | 1:03 – 1:50 | 2:28 | 0 | 0 | 1.14 | 1.02 | 739 |
| always + / − | 1:45 | 1:39 | 1:23 – 1:55 | 2:11 | 0 | 0 | 3.47 | 2.76 | 1,297 |
| always × / ÷ | 1:06 | 1:39 | 1:18 – 2:44 | 5:02 | 0 | 0 | 1.46 | 2.04 | 841 |

Past 7:00: 0.2 % of the 95 % player's runs, nobody else's. Every target is met; none had to give.
**How equal the courses are** (60 courses, 24 players of 75 % on each; a course's median life): the middle half 1:55 – 2:16, nine in ten 1:36 – 2:55, all 1:14 – 3:05. Luck alone, on one and the same course list: 2:06 – 2:16, 1:55 – 2:38, 1:55 – 2:50.
**The locked gate is the wrong pick** in ~51 % of all × ÷ pairs in the first minute, 54 % in the second, then 44, 45, 32 and 30 %. A wrong pick ends an expected army 0 / 7 / 13 / 17 / 26 % of the time as the run goes on.

## The proof
- **Speed** (Beelink, the real compositor, 390 × 844 at 3 ×, `--cpu 4`, 3 s each, after the fix round): combat in zones 1 – 5, combat with MEGA BOT, a stop, a ride from zone 1 + from zone 4: each 60.1 fps, p50 16.7 ms, p95 16.8 ms, 0 % over 20 ms.
- **Memory**, a six-minute autopilot run through all five zones (its count topped up so it lived; taken before the fix round): 6.0 MB at the start, 7.1 at 0:29, 7.9 at 3:19, 8.3 at 5:47. Textures 32 – 33, geometries 41 – 42, shaders 85 throughout; never more than two skies. 0 page errors.
  Single frames over 20 ms: 6 in 5:42. One at the very start, four of 33 ms each just after my own memory reading (1:26, 2:22, 3:48, 4:45), and one of 600 ms at 1:58: headless Chromium's stall at two minutes, known on this PC. Then three as the end card opened (33 – 100 ms).
- **Unit tests** for the course, the sector check, the speed, the stops, the score, replay + hash, the zones, the lab's switches; run slowed to one core of this PC too: 81 of 81.
- **The mix** (`botblitz-mix.mjs`): no clipping in any scene; the fight after the site's limiter peaks at −4.1 dBFS.
- **Everything else, locally:** the whole unit suite 4,308 / 4,308; the smoke test on the emulators 46 / 46; /botblitz-lab opens in Chromium + WebKit.

## The cloud
Run 1 (51616385884, 3dedb431): eight of nine jobs green; the smoke + room job red in PRISM DROP's own test (`e2e-prism.mjs`), `PERMISSION_DENIED` 18 s into SURVIVAL. Nothing of this pass is in it. The cause: a host page that freezes for more than
10 s in the count loses the host seat to the other phone (the game's own rule, right), and the test still moved the clock as the first phone. Reproduced here by freezing that page for 12.5 s: the same red; 4 s: green. That the cloud's page froze is
inferred from its timing (3.3 s late), its log does not say it. The fix, tests only: whoever every phone calls the host moves the clock (`hostNow`). With the freeze 69 / 69, without it 69 / 69; no check changed.

Run 2 (51624508488, f1331808): eight of nine green, the same job red in the same suite, another check: SLOW 3G, "the DAY song is AUDIBLE at GO". SURVIVAL, run 1's red, passed. The cause: the check judged the line's SPEED (42 KB/s, fine) and never
asked when the song could begin. That phone asked for the song 10 s after the deal (5 s is usual), so 4.4 s of it had come at GO where the app's own rule (this moment + 1 s) needs 5.2 s. Why the phone was late is NOT known: its log does not say; a busy
machine is the likely reason, and freezing the page gives the same late start. The fix, tests only: the phone is watched, and the song must be asked for by the time the screen is up and sound at GO or as soon as its bytes cover the moment. More is judged
than before (a slow line used to be let off). Proof: two normal runs, a frozen phone and a 4x slower CPU pass; a sound made late on purpose goes red. Both cloud runs are used, so this fix is pushed WITHOUT a tag: the next pass's cloud run is its first.
Seen on the way, not changed: on Slow 3G the room's own pictures share the line, and the first song can start about 3 to 6 s after GO.

## Fresh eyes (one review of the 21 pictures by someone who had not seen the pass, one fix round)
| found | done |
| --- | --- |
| MEGA BOT's muzzle flash washes out the number he faces | the flash shrinks + dims close to a gate |
| the steel's dark numbers get lost in front of enemies + his cannon | a thin pale edge round every number on steel |
| shots + chips are seen THROUGH the steel | a plate is solid now: what is behind it is hidden |
| "+566 BANKED" lies over the number still flying | first the number lands in the score, then the words; on a ride the zone's name comes when the warp has cleared |
| the mothership covers the next pair | smaller + higher; it still covers part of the far pair for about a second |
| it leaves straight through the score | it leaves up to the right (a test checks it is off the screen, on phone + desk, before it is put away) |
| long minus numbers fill the panel black | lower digits, more red round them; the gate not faced is dimmed less |
| the farthest pair looks like two loose stickers | it comes up joined |
| the light's ring hangs over the rails, a white patch on the hull | the ring stops at the rail; the patch is a soft shine |
| the end card's table is empty | left: that table is P3B's |
Found by reading the code again: a sky that failed to load was never asked for a second time → it is now, at the change.

## Calls made
- After the first minute the LOCKED side is the wrong pick less often (30 – 45 %, far under the 62 % cap): what makes it hard is what a wrong pick costs. The first minute's pairs are written for smaller armies than before.
- A gun gate = a dark navy plate, so gray belongs to × ÷ alone. The numbers on steel are dark, on glass white.
- Rocks take 10 % more. No gate shows more than four digits.
- The best is a SCORE under a new key (`bb:score`); the old best (the biggest army) is not carried over. Any switch in the address but `sound` / `panel` = not a best.
- After zone 5 only stops, no more rides. The Warp Tunnel's bright middle is dimmed 42 %.
- Three waiting sounds joined the game: 49 files, 719 KB; the test's limit went from 700 to 740 KB for them. Eight still wait.

## OPEN FOR BEN
1. Play five runs with no switch: does it feel like a whole game, and is a run too long or too short?
2. `?fps=1` on your iPhone, above all in the Warp Tunnel + on a ride.
3. The 95 % player still turns 3.65 reds blue in 2 minutes (4.21 before; the 75 % player 2.39, inside your 2 – 3). Fine for a great player, or fewer?
4. Your ears on the three new sounds: the ship comes, the bank, the warp.

## Not tested
A real iPhone (speed, sound, the notch). A person playing: the lengths above are autopilots'. WebKit beyond loading the page. Memory was not measured again after the fix round (it added one mesh that shares its geometry).

## Real / placeholder
Real: the course, the rules, the gates, five zones, the stops, the rides, the score, the best on this phone, the sounds. Placeholder: YOUR TABLE on the end card (P3B), SHARE + CITY there, no music, no boss, no OVERTIME (P3C), no server, no daily.

## To look at
https://www.neonspeakeasy.com/botblitz-lab · `?zone=1` … `?zone=5` · `?show=stop` · `?show=ride` · `?pod=mega` · `?fps=1`. The pictures: Downloads\NEON\botblitz-shots\P3A.
