# BOT BLITZ — P3D: THE HUNTERS (Dec 24, 2026)

Lab only (/botblitz-lab). RE-PUBLISH: NO. RULES 6 → 7 (the golden runs were re-recorded on purpose). How it works now: docs/botblitz.md "THE UFO", "THE BRUTE", "MEGA BOT", "THE END CARD".
The owner's decisions: docs/games/plan.md "BOT BLITZ P3D".

## What was built
- **MEGA BOT'S LASER** is a thick round beam in the air: rings of light race round it, arcs leap down to the road, its edges wobble. It ends about 3/4 of the way up the road, in a burning tip, exactly where its reach ends (18 units).
- **THE UFO**, the villain: three pairs with a missile each (a green ring follows you, snaps into a crosshair as you pass the pair, lands 0.9 s later), then he swoops down for 3 s and lifts drones into his glass tank. Shot down: they rain back + a prize. He gets away: gone for good.
- **THE BRUTE** comes with every MINIGUN, ROCKETS and LIGHTNING, with a pack beside him: marches, roars, locks one orange lane, charges down it into the rail. Every hit shoves him; his plates fly off, an arm goes, he drops to his knees and bursts into bots.
- **MEGA BOT'S STRETCH** has two brutes. The saucer + the purple walker are gone: rules, models, lab.
- **THE SECTORS:** without MEGA BOT a storm + (from the 3rd on) one gun with its brute, in turn; MEGA BOT's sectors from the 4th on have the hunt in the storm's place. Gold rocks: strays or a SHIELD only.
- **THE END CARD:** "TIME 1:45" right under the score (the owner's add-on); BLASTED, TRAMPLED. **THE BANK:** "+4,650" pops up under the score, never over a gate; LAST REPAIR at the 7th ship, NO REPAIRS after it.
- **SOUNDS:** missile-lock take 2, missile-fire take 1; everything else reuses what was there.
- **The lab:** `?show=ufo`, `?show=brute`, `?enemy=ufo`, `?enemy=brute`; `?show=rampage` = the new laser.

## The human-like player (500 runs each; `node scripts/botblitz-hunt.mjs`)
| | before (P3C) | after | asked |
| --- | --- | --- | --- |
| median life | 2:32 | 2:20 | 2:15 – 2:45 |
| the middle half | 1:46 – 3:44 | 1:45 – 2:46 | |
| top 5 % | 4:31 | 4:20 | 4:00 – 4:45 |
| dead before 1:00 | 2 % | 4 % | under 5 % |
| what ends a run | gray steel 36, rock 22, magenta 20, walker 7, − 5, jelly 4, laser 3, saucer 2 % | gray steel 28, UFO 20, rock 18, magenta 18, brute 7, laser 3, − 3, jelly 3 % | none over ~45 % |
| something dangerous near | 61 % of the time | 62 % | |
| both red, "take the ÷" is wrong | 51 % | 46 % | 45 – 55 % |
| obvious pairs after 1:30 | 34 % | 41 % | |
| get MEGA BOT, of the pods met | 84 % | 81 % | |
| bots a rampage gives, of the expected army | 22 % (at most 26) | 25 % (at most 26) | capped at 30 |
| cracked / repaired in time | 2.8 a run / 64 % | 2.4 a run / 58 % | |
| **dodges everything**, median (top 5 %) | 4:52 (6:38) | 4:22 (6:23) | |
| **never dodges**, median | 1:18 | 1:21 | |
| score, median | 17,249 | 13,167 | |

**THE UFO:** 1,807 missiles: 60 % take drones, 16 % hit the leader. 599 swoops: shot down 55 % of the time (asked: about half); else he gets away with 20 bots (the most: 46). The first hunt comes at about 1:37.
**THE BRUTE**, brought down by the player who holds: the MINIGUN 61 % (of 180, in 3.1 – 5.3 s) · ROCKETS 66 % (of 157, 4.7 – 5.3 s) · LIGHTNING 59 % (of 39, 4.3 – 4.9 s) · no special 0 % (of 490). Asked: 50 – 65 %, within 2 – 5 s, seldom with the RIFLE. He hits the leader 17 – 23 % of the time.
**AN ENEMY IN REACH** while it runs: MINIGUN 57 % (asked 50) · ROCKETS 62 % (asked 60) · LIGHTNING 59 % (asked 60; before P3C: 8 – 12 %).
**THE MATH STILL DECIDES** (the careful bot, 123 runs): right 95 % of the time 5:14 · 75 % 3:19 · 55 % 2:14 · always + / − 2:29 · always × / ÷ 3:29.

## The proof
- **Speed** (Beelink, the real compositor, 390 × 844 at 3 ×, `--cpu 4`, alone): the hunt + the swoop with 300 bots in all five zones and with 500, the brute with the MINIGUN, ROCKETS and LIGHTNING, 300 and 500 bots, the laser in all five zones, the crowd of 300 in all five, combat: 60 fps each, p95 16.8 ms, no frame over 20 ms.
- **Unit tests** for every new rule (tests/botblitz-hunters.test.mjs: the hunt, the lock, the blast, the swoop, away for good, the march, the push, the charge, the rail, his damage, always gone in time), replay + hash, the golden runs; a way through every missile and every charge for 1, 50, 200 and 500 bots from any place on the road; the TIME out of the replay; LAST REPAIR. All new tests also on ONE core.
- **Sound:** no clipping; the fight after the site's limiter peaks at −3.9 dBFS; a warning stands 6 dB or more over all but the announcer.
- **Everything else, locally, after the rebase:** the whole unit suite 4,405 tests, one red: the guard that lists every packed model still named the two old ones (the two new ones are named now, with their reason; that file run again: green). The smoke test on the emulators 46 / 46 (/botblitz-lab opens in Chromium + WebKit there).
- **Reds on the way, with a real cause:** single frames of 33 ms, always 0.3 s after some lab scenes began: the digits' picture only went to the graphics chip with the first number shown (older than this pass): it goes there before the run now.

## Fresh eyes
One review of 47 pictures by someone who had not seen the pass, one fix round. The laser: "a round beam in the air … does not look like a painted lane", its end "alive". Where the brute will charge: "obvious at once". Where the missile lands: "obvious at once" once it is in the air.
| found | done |
| --- | --- |
| up to eight numbers in a pile under MEGA BOT | only the three nearest say theirs |
| a pack's number on the brute's face | his own number wins, theirs fade while they would touch it |
| the lane tints the jelly on it | it lies on the road, under what stands there |
| locked = only a smaller ring | four wedges close on it: a crosshair |
| stunned: nothing says so, half off the screen | stars round his head, a bit further in |
| the UFO melts into the Black Hole | a thicker green line round him |
| on his knees = a pale lump (mine) | chest + face up, full orange, then the burst |
| two pictures under the start screen | taken too early: shot again |
| the passing gate covers the ring's top as it locks | left: a tenth of a second, and the ring stays with you |
| the beam starts beside the robot's head | left: it leaves the cannon's mouth and comes to his middle, where it cuts |

## Calls made
- **HIS HEALTH** is 60 / 240 / 215 at 100 bots (the brief's starting values: 90 / 380 / 260): with those the human-like player brought him down far too seldom.
- **THE THREAT was softened first**, as asked: rocks grow slower after 1:00, and the course expects what an army really has left after a hunt.
- The laser's tip is at y ~290 (asked: about 280): 18 units of reach. Any further, and it would touch things it doesn't hurt.
- The missile's sound ends with the bang (cut to the flight).
- MEGA BOT cuts the UFO down if he meets him.

## What gave
- **Obvious pairs** after 1:30 went from 34 to 41 %: a hunt costs a real army more than the course expects, so one side kills more often.
- **LIGHTNING** has an enemy in reach 59 % of the time (asked 60), measured on only 39 brutes: he comes with it the latest.
- Getting MEGA BOT: 84 → 81 % of the pods.
- Nothing was cut: the plates + the arm fly.

## OPEN FOR BEN
1. `?show=ufo` with sound: do you see where the missile will land early enough? Do you hate him?
2. `?show=brute`: do you take the MINIGUN because of him?
3. `?show=rampage`: a beam now?
4. The first hunt comes at about 1:37, half of all runs end by 2:20: should the UFO come earlier?

## Not tested
A real iPhone (speed, sound, the notch). A person playing: every length above is an autopilot's. WebKit beyond loading the page.

## Real / placeholder
Real: the rules, both hunters, the laser, the sounds, the TIME, the best on this phone. Placeholder: the Deep Space painting, YOUR TABLE on the end card, SHARE + CITY there (P3E), no music, no boss, no OVERTIME, no server, no daily.

## To look at
https://www.neonspeakeasy.com/botblitz-lab · `?show=ufo` · `?show=brute` · `?show=rampage` · `?fps=1`. The pictures: Downloads\NEON\botblitz-shots\P3D.
