# BOT BLITZ — P3G: THE WALL (Dec 25, 2026)

Lab only (/botblitz-lab). RE-PUBLISH: NO. RULES 9 → 10 (the golden runs were re-recorded on purpose). How it works now: docs/botblitz.md "THE WALL".
The owner's decisions: docs/games/plan.md "BOT BLITZ P3G".

## What was built
- **THE WALL:** four numbered rocks in one row, one a lane, no gap, no edge. Four different numbers, one the weakest: find it, get there, shoot it down, roll through. The first at about 2:00, then in every second sector, OVERTIME too. It takes the place of a pair, of rocks or of the danger beside them.
- **HOW IT LOOKS:** today's rocks, a little bigger so that they touch; only the wall's own numbers while it stands before you; where two would touch, every second one a line higher; a hole with stones to both sides; SHOOT THROUGH! at a run's first one.
- **THREE FIXES:** BOSS! 300 px wide with a hard punch in · his bare head clear of the score, at the core and the MEGA LASER; as he gets away he goes up behind it · his broken claw beside the wreck on the BOSS DESTROYED card.
- **The lab:** `?show=wall` (`&count=400`), `?enemy=wall`, a group THE WALL in the LAB tab. All older links were opened: they work.

## The two players (500 runs each)
| | before (P3F) | **after** | asked |
| --- | --- | --- | --- |
| BEN, typical run | 3:27 | **3:27** (middle half 2:44 – 3:51) | 3:10 – 3:30 |
| BEN meets the boss | 26 % | **25 %** | 20 – 28 % |
| … and wins | 53 % | **47 %** | 45 – 55 % |
| human-like, typical run | 1:53 | **1:54** (1:31 – 2:40) | 1:45 – 2:00 |

| THE WALL | BEN | human-like |
| --- | --- | --- |
| walls a run | 2.0 (every run met one) | 0.7 (64 % of the runs met one) |
| breaks one of the four | 100 % | 85 % |
| finds the weakest | 59 % | 38 % |
| costs, typical | 0 % (worst twentieth 14 %) | 11 % (worst twentieth 78 %) |
| is the end of the run | 0 % | 3 % (asked: at most 15 %) |

What ends them. BEN: gray steel 61 % (57 before), magenta 25 %, a − 8 %, jelly 5 %. Human-like: gray steel 43 % (35), UFO 29 %, rocks 16 % (20).

## The proof
- **The way through:** 1, 50, 200, 500 and 3,000 bots, five places on the road, each lane as the weakest, every wall of three courses: always open in time, never a crack, at most 15 % lost. Waiting in the middle: always worse.
- **Speed** (Beelink, the real compositor, 390 × 844 at 3 ×, `--cpu 4`, alone): the wall and its breaking with 40, 90, 300 and 500 bots, his entrance, the core, a run that ends in the BOSS DESTROYED card with 40, 300 and 500: 60 fps, p95 16.8 ms, no frame over 20 ms.
- **Tests:** tests/botblitz-wall.test.mjs, 12; it, the boss's and the engine's also on ONE core. BOT BLITZ's nine files: 163, all green.
- **After the rebase:** the whole unit suite, 4,488 tests, all green; the smoke test 46 / 46 (this pass's pages; the emulators were the BORDERLINE pass's, they held the ports; the rules are the same file).
- **The red found on main** (run 51737865470, BORDERLINE DAILY B: tests/integration/e2e-days.test.mjs, JAYWALK's daily is shut every other day from Dec 28): that pass was fixing it at the same hour; its fix went in before this push.
- **Pictures:** 38 at real phone size in Downloads\NEON\botblitz-shots\P3G.

## Fresh eyes
One review of the 38 pictures by someone who had not built the pass, one fix round. Can it be dodged: no. The weakest rock: right in all four, at once in two, about a second in one, slowest where 31 stands beside 38. Does anything cover the score: no.
| found | done |
| --- | --- |
| SHOOT THROUGH! still fades over the numbers as the wall comes close | it fades twice as fast (the picture had also stopped the game, not the fade) |
| a far rock's number stands over the wall before it has its own; two numbers behind it touch | only the wall's numbers while it stands before you |
| his claw stands on its tip, short and chunky | it lies long and flat, the broken end to you, with a shadow |
| the small word SCORE pales over his silver plate | a stronger dark edge |
| 400 bots lose 56 though they picked right: looks like a punishment | left: that is the brief's rule (edge drones, about 15 %); OPEN FOR BEN |
| (by me) the two big words cost two long frames each | painted ahead of time |
| (by me) a UFO's green ring stayed on the end card | gone; it was there since P3F |
| (by me) at some places the guns took the outer rock though he stood before an inner one | fixed, the balance measured again |

## Calls made
- **Where the leader stands decides** which rock is shot, as at the door brute and the boss. On the crack between two the fire goes round all four.
- The numbers are set and shown as the pair before is taken, about a second before the wall is in reach: only then the game knows how big your army is.
- With an open lane all of the wall together costs 14 % at most.
- **The avalanche** is a little shorter and quicker, never five beats: that keeps the lengths after the wall took a pair's place. Nothing before the first wall changed.
- BEN's average in the test counts each run up to 4:00. With the fights in it, it swung by 26 s from one set of seeds to the next, on the old code too; counted like this it is steady. The typical run, what ends it and the way to the boss are tested as before.
- SHOOT THROUGH! stands 0.7 s; the wall opens a moment after it is gone.

## What gave
Nothing was cut. BEN's gray steel share went up by four points: the wall itself never ends his runs.

## OPEN FOR BEN
1. Do you see the weakest rock in time, or is it too easy? The spread of the four numbers is one line (`tuning.js#WALL.over`).
2. A big army that picked right still loses its edges (400 → 344), with a red "−56 BOTS". Fair, or should a right pick cost nothing?

## Not tested
A real iPhone (speed, the notch). A person playing: every number above is an autopilot's. WebKit.

## Real / placeholder
Real: the rules, the wall, the three fixes. The wall is silent but for the rocks' own sounds, as asked. Placeholder as before: SHARE, the Deep Space painting; no music, no server, no daily, no leaderboard.

## To look at
https://www.neonspeakeasy.com/botblitz-lab?show=wall · https://www.neonspeakeasy.com/botblitz-lab?show=wall&count=400 · https://www.neonspeakeasy.com/botblitz-lab?enemy=wall · https://www.neonspeakeasy.com/botblitz-lab?show=boss · https://www.neonspeakeasy.com/botblitz-lab?show=core · https://www.neonspeakeasy.com/botblitz-lab?show=ends. The pictures: Downloads\NEON\botblitz-shots\P3G.
