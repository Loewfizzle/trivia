# BOT BLITZ — P3C: YOU ARE THE LEADER (Dec 24, 2026)

Lab only (/botblitz-lab). RE-PUBLISH: NO. RULES 5 → 6 (the golden runs were re-recorded on purpose). How it works now: docs/botblitz.md "THE LEADER", "MEGA BOT", "THE ROLLING ROCKS", "THE STOPS", "THE GATES".
The owner's decisions: docs/games/plan.md "BOT BLITZ P3C".

## What was built
- **THE LEADER:** the first bot is you: 2.35 drones big, white with one blue band, always the army's true centre, from the opening on. The drones stand round him and never cover him. Only what covers HIS width at HIS line hits him; edge hits cost drones.
- **HIS ARMOUR:** gray steel, a big numbered rock, a laser gate, the walker's stomp or losing the last drone crack it; 3 s nothing but gates touches him; a second one while cracked ends the run. The mothership (up to its 7th stop) or a SHIELD repairs him.
- **THE CRACK, THE REPAIR, THE END:** four plates fly off (0.15 s still, one red flash), a navy body with a beating red core and a thin plume, the count's frame red and broken; the plates snap back one by one; at the end he breaks apart and the drones left power down.
- **THREE SOUNDS** (the owner's picks): armor-crack 1, armor-fix 1, alone-heart 1 (a quiet loop while he is cracked).
- **MEGA BOT'S LASER:** one beam to the horizon, 1.5 lanes wide, through everything; gray steel breaks after a third of a second in it. It hurts within 20 units. Small explosions run up the road; at most 3 big flashes a second.
- **ONE COLOUR, ONE MEANING:** gold frames for weapon gates, plain sandstone rocks whose cracks glow white, solid gold for the prize rock alone, a blue and white mothership, a warp in the colour of the zone it leads to.
- **NUMBERS + WORDS:** a score ten times bigger with commas, "465 BOTS × 10" → "+4,650" into the score, "+26 BOTS" into the count, one red "-54 BOTS" that adds up, FLATTENED + SLICED on the end card, DRAG LEFT OR RIGHT.
- **THE MATH:** "both red, take the ÷" is wrong half of the time now.
- **The lab:** `?show=armor`; `?show=rampage` shows the laser; THE LEADER buttons on the panel.

## The human-like player (500 runs each; `node scripts/botblitz-hunt.mjs --runs 500 --threads 6`)
| | before (P3B) | after | asked |
| --- | --- | --- | --- |
| median life | 2:29 | 2:32 | 2:15 – 2:45 |
| the middle half | 1:44 – 3:28 | 1:46 – 3:44 | |
| top 5 % | 4:29 | 4:31 | 4:00 – 4:45 |
| dead before 1:00 | 0 % | 2 % | under 5 % |
| what ends a run | rock 40, magenta 37, − 15, jelly 4, ÷ 3 % | gray steel 36, rock 22, magenta 20, walker 7, − 5, jelly 4, laser 3, saucer 2 % | none over ~45 % |
| something dangerous near | 60 % of the time | 61 % | |
| the longest calm stretch, nineteen runs in twenty | 3.6 s | 3.6 s | |
| both red, "take the ÷" is wrong | 66 % | 51 % | 45 – 55 % |
| obvious pairs after 1:30 | 30 % | 34 % | |
| get MEGA BOT, of the pods met | 91 % | 84 % | |
| bots a rampage gives, of the expected army | 20 % (at most 26) | 22 % (at most 26) | capped at 30 |
| **dodges everything**, median (top 5 %) | 4:12 | 4:52 (6:38) | |
| **never dodges**, median | 1:45 | 1:18 (34 % dead before 1:00) | |
| score, median | | 17,249 | |

**His armour:** cracked 2.8 times a run (no run without a crack), repaired in time 64 % of them. What cracks him: gray steel 59, a rock 14, the walker 10, magenta 9, a laser gate 5, a − 3, jelly 1 %.

**The older autopilot** (the same courses, 82 seeds): right 95 % of the time ~5:00 · 75 % 3:31 – 4:16 · 55 % 1:46 – 2:24 · always + / − ~2:50 · always × / ÷ ~4:00.

## The proof
- **Speed** (Beelink, the real compositor, 390 × 844 at 3 ×, `--cpu 4`, alone, after the fix round): combat in zones 1 – 5 with 300 and with 500 bots, the laser (122 and 500 bots), a crack with 300, a ride, the storm with 500: 60.0 fps each, p50 16.7, p95 16.8, the longest frame 17.0 ms.
- **Unit tests** for every new rule (his width, who reaches him, the crack, the 3 s, alone, the repair, the end, MEGA BOT's laser), replay + hash, the golden runs; a way through for 1, 50, 200 and 500 bots on 60 courses, none blocked. All of BOT BLITZ's tests on ONE core: 106 of 106.
- **Everything else, locally:** the whole unit suite 4,381 / 4,381 (after the rebase); the smoke test on the emulators 46 / 46 (/botblitz-lab opens in Chromium + WebKit there); the mix (`botblitz-mix.mjs`): no clipping, the fight after the site’s limiter peaks at −3.8 dBFS, a warning stands 6 dB or more over all but the announcer.
- **Reds on the way, all with a real cause:** the storm's clear gaps (drones bunched up at the leader's hole: they push each other apart harder now); the mix's fight scene ended early (its scripted swing kills the leader: it heals him); the first smoke run (my worktree had no server packages: linked, run again whole).

## Fresh eyes
One review of 43 pictures by someone who had not seen the pass, one fix round. He was found at once (4 – 5 of 5) in every calm picture, cracked or whole was read right wherever he stands, the prize rock at once in all five zones.
| found | done |
| --- | --- |
| the end: "77" shines, so why is it over? | the count goes dark with the drones as he breaks; a smaller flash, his halves stay near the middle; the card says why |
| "+19 BOTS" covers the laser and the numbers | it adds up under the count |
| the laser is not the wildest moment | the road beside it lights up blue, all else goes darker while it burns, a bigger light at the cannon |
| the count is whole while he is still cracked | its frame is mended the moment his last plate is back |
| in the blow the rocks + the flash hide him | he stands before what hits him for half a second, the white on him is weaker |
| "-18 BOTS" red on red | red in a white line |
| "+4,650" hangs on the gates | it waits lower on empty road, then flies faster + smaller |
| "130152": two rocks' numbers touch | three digits need more room; one goes over the other |
| flat orange discs in the laser | ragged bursts |
| a rock that is hit looks gray | it lights up warm |
| the Black Hole's warp looks like the Warp Tunnel, the Tunnel's cyan like zone 1 | left: the owner's own colours |
| the ship hides the next pair | left: nothing is decided while it is there, and the pair is clear as it leaves |

## Calls made
- **REPAIRS STOP AFTER THE 7th MOTHERSHIP** (a SHIELD always repairs): with repairs for ever the late game went past the 4:45 asked for.
- Drones stand a body apart round him: without it they bunched up at the edge of his hole.
- He is drawn once more over flashes and target spots, so no light ever lies on him.
- An end that has no word of its own says DESTROYED.
- The heartbeat's file is almost all bass: 2.6 dB of it is given back in the mix, still under everything.
- A crowd's number fades once the crowd is past him: it lay on the count.

## What gave
- **One who never dodges** dies before 1:00 in a third of the runs (median 1:18). The human-like player, who misses three dangers in ten, does in 2 %.
- **Obvious pairs** after 1:30 went from 30 to 34 %: the price of making ÷ right half of the time (asked last time: under ~35).
- **Getting MEGA BOT** fell from 91 to 84 % of the pods: runs end closer to them now.

- **The end card's first frames:** about 0.1 s of stutter on a phone-speed PC, a second after the run is over, as the card is built. Nothing is played then; its code is not this pass's. For the pass that makes the better end card.

## OPEN FOR BEN
1. Five runs with no switch: do you know at once where you are, and does the crack make you play differently?
2. `?show=armor` on your iPhone with sound: is the crack a shock, is the heartbeat loud enough, too loud?
3. `?show=rampage`: is the laser the wildest 8 seconds in the game?
4. The warps in your colours: does the white one say BLACK HOLE to you, the cyan one WARP TUNNEL? A fresh pair of eyes mixed them up.
5. Is "no repair after the 7th mothership" (about 3:30) fair? A player is not told.

## Not tested
A real iPhone (speed, sound, the notch). A person playing: every length above is an autopilot's. WebKit beyond loading the page.

## Real / placeholder
Real: the rules, the leader, the laser, the colours, the score, the best on this phone. Placeholder: the saucer, the walker + the Deep Space painting (P3D), YOUR TABLE on the end card, SHARE + CITY there (P3E), no music, no boss, no OVERTIME, no server, no daily.

## To look at
https://www.neonspeakeasy.com/botblitz-lab · `?show=armor` · `?show=rampage` · `?show=ride` · `?seed=bb-test-2` (the tour) · `?fps=1`. The pictures: Downloads\NEON\botblitz-shots\P3C.
