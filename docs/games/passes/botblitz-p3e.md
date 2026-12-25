# BOT BLITZ — P3E: AVALANCHE (Dec 24, 2026)

Lab only (/botblitz-lab). RE-PUBLISH: NO. RULES 7 → 8 (the golden runs were re-recorded on purpose). How it works now: docs/botblitz.md "THE AVALANCHE", "RAMPAGE", "THE BRUTE", "MEGA BOT", "THE COURSE", "THE ZONES".
The owner's decisions: docs/games/plan.md "BOT BLITZ P3E".

## What was built
- **THE FRAME:** seven zones, nearly every ship brings a new one; one new thing a ship; faster from 1:00 (+ 30 % by about 3:00); the last repair is the 4th ship; from the 5th sector on, once a sector, two dangers that ONE move dodges. What the code called MEGA BOT's "rampage" is his STRETCH now.
- **AVALANCHE:** the shout, dust over the horizon, then rows of gray steel that each fill half the road. The free half can always be reached in time, at any army size.
- **RAMPAGE:** seven right picks in a row fill the count's frame with gold: 5 s of gold fire across the whole road, then the next ship pays double ("95 BOTS × 20").
- **THE DOOR BRUTE** from the 5th sector on: down the middle, a steel door over one half of him, swapped every 1.25 s; only the side the leader stands on decides.
- **MEGA BOT'S THREE WEAPONS**, in turn: laser, ground slam, missile storm.
- **FROZEN MOON** (dark slate, snow) and **STORM WORLD** (deep teal, rain, far lightning without thunder).
- **THE OWNER'S ADD-ON:** ARMOR REPAIRED as the last plate snaps on, LAST REPAIR at the 4th ship, NO REPAIRS after it.
- **FIXES:** best scores start fresh; NEW RECORD on one line at 402 points; the passing gate's white flash behind the leader; a brute's number 1.4 × bigger, only the two nearest jellies keep theirs.
- **SOUNDS:** say-avalanche A, avalanche-rumble take 2 (its swells evened out), say-rampage A. The announcer says one word at a time.
- **The lab:** `?show=avalanche`, `rampage`, `door`, `mega`, `slam`, `missiles`; `?zone=1` to `7`; `?enemy=avalanche`, `door`, `both`; `?weapon=`.

## The two players (500 runs each)
BEN = `createHuman({ noise: .5, late: 5, blind: 0, rate: 150 })`. "Before" = the same players on P3D's rules.
| | BEN before | **BEN after** | asked | human-like before | **human-like after** | asked |
| --- | --- | --- | --- | --- | --- | --- |
| typical run | 5:17 | **3:27** | 3:00 – 3:30 | 2:20 | **1:53** | 1:40 – 2:10 |
| the middle half | | 2:47 – 4:17 | | 1:45 – 2:46 | 1:31 – 2:30 | |
| past 4:00 | 67 % | **26 %** | 15 – 25 % | | **0 %** | rare |
| dead before 1:00 | 0 % | **0 %** | 0 – 1 % | 4 % | **2 %** | under 6 % |
| what ends a run | magenta 65 % | gray steel 50, magenta 36, − 8, rock 3, jelly 3 % | none over 50 % | gray steel 28, UFO 20, rock 18, magenta 18 % | gray steel 35, UFO 28, rock 20, magenta 6, laser 6, brute 3 % | none over 45 % |
| obvious pairs after 1:30 | 37 % | **35 %** | 25 – 30 % | 41 % | **44 %** | |
| "both red, take the ÷" is wrong | | **50 %** | 45 – 55 % | 46 % | 41 % | |
| picks right | 95 % | 93 % | | | 91 % | |
| RAMPAGE a run | | **2.3** | about 1 | | 1.0 | |
| the door brute brought down | | **58 %** (of 909) | 45 – 60 % | | 31 % (of 150) | |
| the plain brute brought down | | 32 % | | | 22 % | |
| meets the laser / the slam / the missiles, of 500 runs | | 575 / 512 / 232 times | | | 437 / 184 / 8 times | |
| score, typical | 37,545 | 22,010 | | 13,167 | 11,176 | |

**THE MATH STILL DECIDES** (a careful bot): right 95 % of the time 3:27 · 55 % 2:30 (P3D: 5:13 · 2:18).
**WHAT AN AVALANCHE COSTS:** gray steel ends half of BEN's runs now (before: magenta, 65 %). A player who gets through still comes out with more bots than the course expects: it is a test of the leader, not of the army. Moving in time costs him nothing at 1, 50, 200 or 500 bots; 12 ticks late, 6 direct hits in 932 rows, all at 500 bots. A crowd of 500 loses edge drones even then.

## The proof
- **Speed** (Beelink, the real compositor, 390 × 844 at 3 ×, `--cpu 4`, alone): the avalanche, a rampage, the door brute (also with 300 bots), the slam and the missiles in a real run and at their wildest with 500, 300 and 500 bots in all seven zones (snow and rain among them), a ride into each zone from 2 to 7: 60 fps each, p95 16.8 ms, no frame over 20 ms. Snow with 500 had one long frame while pictures were being read beside it; in a quiet moment: none.
- **Unit tests** for every new rule (tests/botblitz-avalanche.test.mjs: 15 of them), replay + hash, the golden runs, nothing is ever dropped from the list of things, never one bigger hit than P3D had, the words of the repair, the announcer's one word at a time. The new ones also on ONE core.
- **After the rebase:** the whole unit suite 4,444 tests, all green; the smoke test on the emulators 46 / 46 (/botblitz-lab opens in Chromium + WebKit there).
- **Pictures:** 61 at real phone size in Downloads\NEON\botblitz-shots\P3E.

## Fresh eyes
One review of the 61 pictures by someone who had not built the pass, one fix round. Which half of the road is free: "sure at a glance every time". The frame, before the fix: three pieces read as two.
| found | done |
| --- | --- |
| the brute's number covers his body, once his open half | it stands over his head, over the open side; over the raised door |
| MEGA BOT's legs come off as he lands | he bends at the hips, his body stays on his legs; a smaller flash |
| the cracks end in straight cuts | every branch runs out thin |
| gold pieces 1 and 2 look like one | a clear notch between all seven, at every width |
| the charge lane's arrows point up the road | they point + race at you, dark on orange (no longer near gold) |
| the count's whole frame went red on any loss: looks like cracked armor | only the digits go red; a red frame is only ever cracked armor |
| missiles were slivers of light | a white body, a blue nose, fins, a dark line |
| the stun is hard to see | bigger stars, the number higher |
| × 20 was white | gold: a prize |
| the count turned lavender on a gain | pale cyan |
| two lines at the 4th ship (LAST REPAIR under ARMOR REPAIRED), NO REPAIRS under the payout | left: the brief asks for both, no pair is near |
| the laser has no clear beam in one picture | left: "the laser as it is" |
| a zone's name lies over the leaving ship | left: half a second |

## Calls made
- **THE AVALANCHE'S PACE** is faster than the brief's 60 ticks: 66 the first time, then 46 – 52, then 43 – 50. At 60 it cost BEN nothing.
- THINGS went from 36 to 48: MEGA BOT's stretch and the big avalanche need it.
- ARMOR REPAIRED stands in the sky at a stop and with a SHIELD, in the middle on a ride (the zone's name has the sky there).
- RAMPAGE's fire reaches as far as any gun; with nothing in reach it shoots the gate.
- The sound set's limit in the test went from 800 to 890 KB: the three ordered files are 84 KB.
- A few gray smudges on FROZEN MOON's ice were painted out: they looked like dirt over the road.

## What gave
- **Past 4:00:** 26 % (asked: 15 – 25).
- **Obvious pairs:** 35 % for BEN (asked: 25 – 30). For the army the course expects there are none any more; a real army is often far from it.
- **RAMPAGE** comes about twice as often for BEN as asked (2.3 a run): he picks right 93 % of the time, and seven in a row is what was asked for. Eight or nine would bring it near one.
- Laser gates are rare now, about one a run: the avalanches and hunts took their beats.
- Nothing was cut: the missile storm, the two dangers, snow and rain are all in.

## OPEN FOR BEN
1. How long do you last now, and what ends you? The bot that plays like you says 3:27, half the time gray steel.
2. RAMPAGE: a prize, or too often? Should it take eight or nine right picks?
3. `?show=door`: do you see in time which half is open?
4. `?show=slam`, `?show=missiles`: which of the three weapons is the best one?
5. The first avalanche comes at about 1:36: early enough?

## Not tested
A real iPhone (speed, sound, the notch). A person playing: every length above is an autopilot's. WebKit beyond loading the page.

## Real / placeholder
Real: the rules, all new things, both zones, the sounds. Placeholder: the Deep Space painting, YOUR TABLE + SHARE + CITY on the end card (the boss pass), no music, no boss, no OVERTIME, no server, no daily.

## To look at
https://www.neonspeakeasy.com/botblitz-lab · `?show=avalanche` · `?show=rampage` · `?show=door` · `?show=mega` · `?show=slam` · `?show=missiles` · `?zone=3` · `?zone=5`. The pictures: Downloads\NEON\botblitz-shots\P3E.
