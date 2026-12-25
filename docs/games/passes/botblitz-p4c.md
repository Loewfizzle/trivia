# BOT BLITZ — P4C: THE BOSS, THE WARNING, THE STORM (Dec 25, 2026)

You feel when the next hit is the last one, THE BOSS's lasers come through the air, and no big thing opens every second run any more. HIDDEN: the owner's phone only. RE-PUBLISH: NO (database.rules.json untouched). RULES 12 → 13, a fresh board `botblitz-r13` (the golden runs re-recorded on purpose).
How it works now: docs/botblitz.md "YOUR ARMY" (THE WARNING) · "THE COURSE" · "THE BOSS" · "THE ZONES" (STORM WORLD). The owner's decisions: docs/games/plan.md "BOT BLITZ P4C".

## What was built
- **THE EVEN SHUFFLE:** THE UFO, a gun with its brute, THE AVALANCHE and THE WALL each open a quarter of the runs.
- **THE WARNING:** red = a hit on him ends the run (red digits, frame and ring, the edges and his heart beat together, DON'T GET HIT!), blue = his bots save him (2 SAVES LEFT · 1 SAVE LEFT). The count's colour belongs to it alone. It never shows blue when a hit would end the run.
- **THE BOSS:** the warning stays on the road, the burn is one straight round beam on the screen, at the army exactly as wide as the rules. He charges out of his own body, bolts bounce off his shut core, LAST CHANCE! as the core opens for the last time.
- **THE TAIL:** the crowd's own grid goes on behind it: no hole, straight or in a hard swing.
- **STORM WORLD:** the new sky, three real bolts in the sky's own shader, clouds lit from inside, light on the water and on the rail; every third time the clouds alone. No thunder.
- **The lab:** `?show=danger`, `?show=claw`, `?show=megalaser` (`&count=`), `?show=lastchance`, `?zone=5&show=strike`, each with its button.

## The table
BEN = the bot that plays like the owner, 500 runs. The shuffle: 2,000 seeds.

| | before (P4B) | asked | **after** |
| --- | --- | --- | --- |
| opens the shuffle: WALL / AVALANCHE / UFO / gun with its brute | 50 / 38 / 12 / 0 % | 20 – 30 % each | **24.8 / 24.9 / 24.6 / 25.6 %** |
| the commonest order of the first three | – | at most 15 % | **7.7 %** (21 orders) |
| BEN, army at 1:00 / 2:00 / 3:00 | 188 / 251 / 159 | 170 / 230 / 135 or more | **188 / 347 / 136** |
| the biggest army, typical | 767 | 700 – 1,000 | **890** |
| his typical run | 3:45 | 3:20 – 3:55 | **3:50** |
| past 4:00 | 40 % | at most 50 % | **47 %** |
| past 6:30 | 6 % | at most 10 % | **10 %** (the longest 7:54) |
| the fullest ten seconds | 14 % | at most 20 % | **12 %** |
| meets THE BOSS | 40 % | 35 – 52 % | **47 %** |
| … and wins | 55 % | 45 – 55 % | **46 %** |
| human-like, typical run | 2:32 | 2:10 – 2:50 | **2:41** |

- **By what opens the shuffle** (typical life · points against the middle): BEN: AVALANCHE 3:50 · −4 %, WALL 3:51 · 0, UFO 3:51 · 0, gun 3:46 · +3 %. Human-like: AVALANCHE 2:45 · +3 %, WALL 2:30 · **−20 %**, UFO 2:45 · +4 %, gun 2:45 · +7 %. None is over 20 % off; THE WALL stands right on the line for a weaker player.
- BEN's best of 500: 191,699 → THE HOLD at 287,549 points. A save 0.75 times a run (0.63). 83 % of his wins fall into the fight's last 5 seconds: LAST CHANCE! makes them a moment now.
- The core's health 1,175 → 1,130, the only number turned: with the even shuffle he won 37 % at 1,175.

## What gave
- **Gray steel ends 67 % of BEN's runs (59 % in P4B).** More avalanches come early now. `botblitz-hunt.test.mjs` allows up to 70 % and says why; its other limits are the brief's.
- **The run's length has no room left:** 10 % past 6:30 is the limit itself. The brief's lever, THREAT after 3:00, does nothing there any more (its last point raised from 3,500 up to 9,000: the very same runs), so it was left alone.
- Nothing from the cut list was cut.

## The proof
- **New tests:** -danger 6 (199, 200, 201 bots; SHIELD; 0, 1, 2 saves; 52 whole runs of both players never died of a hit while blue; red from the crack on; heart and pulse only in red; one line), -ray 3 (the beam's width against the rules' at 1, 50, 200, 500 bots on both sizes; LAST CHANCE! once, only when true; the shut core), -strike 4, -army's tail and swing. On ONE core first: 29 of 29.
- **Updated on purpose, for the new behaviour:** -saved, -sound, -lab, -boss, -proof, -army, -engine, -wall, -hunt.
- **All of BOT BLITZ's unit files** green; replay + hash, the server's replay = the phone's.
- **Server** (`botblitz-server.test.mjs`) 9 of 9 · **browser** (`e2e-botblitz.mjs`) 55 of 55, on emulators of their own · **smoke** 46 of 46 · the whole unit suite in four shards: 4,603 of 4,603.
- **Speed** (the lab, 390 × 844 at 3 ×, `--cpu 4`): a claw laser and the MEGA LASER with 40, 300 and 500 bots, the save under the MEGA LASER, the red pulse (twice) and in an avalanche with 150, a strike with 500: 60 fps, p95 16.8 ms, no frame over 20 ms. One long frame in a first run beside other work; alone: none.
- **Pictures** + the order of events of ten runs: Downloads\NEON\botblitz-shots\P4C.

## Fresh eyes
Asked without being told: red panels = "he dies", blue = "saved", at once; the laser "comes through the air, convincing"; the lightning "good, the lit clouds and the water sell it".

| found | done |
| --- | --- |
| a robot-sized hole beside him in the first moment of a hard swing | gone: they leave free the place where he IS; a test holds it |
| the blocked beam is a square notch, "like a clipping bug" | it breaks round on the wall of bots, as on a shield |
| a loss's number is a ghost while the world stands still | at full strength from its first frame |
| (seen here) 2 SAVES LEFT stood under BOTS SAVED YOU! | gone at once |
| SAFE AT 200 BOTS, then NO SAVES LEFT with 230 reads as a broken promise | left, the owner's words → OPEN FOR BEN |
| LAST CHANCE! can mean "my last life" | left, the owner's words → OPEN FOR BEN |
| bots of the tail glow and fall below the beam's end | left: the end behind the round crowd (y 690) is the brief's |
| a dark strip between beam and rail further up the road | left: a straight beam and a bent road; in the army's row it reaches the rail exactly |
| the thin first frame could be a second warning | left: full width within 2 ticks, as asked |
| the glow over an orange sky looks pinkish | left: #b00018 at 20 – 60 % is the brief's; ring, frame and digits carry it there |

## Calls made
- The end card and reduced motion see no bolt, only the soft light in the clouds.
- `?zone=5&show=strike` is an empty, calm road: a scene to look at.
- The same bolt never comes twice running; the slanted one always leans away from the score.
- A gain or a loss while he is broken no longer touches the frame at all.
- One sky number (`SKY_REV`) for all: phones fetch the seven skies once more.

## Not tested
The live site, a real iPhone, WebKit.

## Real / placeholder
Real: everything above. Placeholder: none new.
