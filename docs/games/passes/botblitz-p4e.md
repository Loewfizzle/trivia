# BOT BLITZ — P4E: THE FIRST START (Dec 25, 2026)

The first run starts much sooner on a phone that has never opened the game, behind a real loading picture; everything else arrives while the run goes on. And the end card says how close THE BOSS was. HIDDEN from everybody but the owner and the friends of his link. RE-PUBLISH: NO (database.rules.json untouched). **No rule, no hash, no balance number changed:** RULES stay 13, the board stays `botblitz-r13`, the golden runs are the old ones.
How it works now: docs/botblitz.md "THE FIRST START" · "THE LOADING PICTURE" · "THE END CARD". The owner's decisions: docs/games/plan.md "BOT BLITZ P4E".

## The first start: before and after
From the tap on PLAY NOW to the first moving frame. The site as a friend sees it: emulators, the real card (open for 2.5 s), the site's caching and gzip, 390 × 844 at 3 ×, `--cpu 4`, a phone that has never been here; three runs each, the middle one counts (`tests/integration/botblitz-first.mjs`).

| | before | after | the target |
| --- | --- | --- | --- |
| 4G (9 Mbit/s, 70 ms), the first start | 8.84 s (8.76 · 8.84 · 11.75) | **2.70 s** (2.63 · 2.70 · 2.83) | under 7.5 |
| 4G, the second start | 6.71 s (6.64 · 6.71 · 6.89) | **1.73 s** (1.49 · 1.73 · 2.24) | under 3 |
| slow 4G (1.6 Mbit/s, 150 ms), the first start | 19.51 s (18.95 · 19.51 · 21.79) | **7.67 s** (7.57 · 7.67 · 7.70) | under 11 |
| slow 4G, the second start | 8.28 s (8.23 · 8.28 · 8.41) | **1.47 s** (1.46 · 1.47 · 1.60) | under 3 |

The middle run, split (seconds from the tap):

| | match + the game's code | stage built | shaders ready | end card + words ready | first moving frame |
| --- | --- | --- | --- | --- | --- |
| 4G before | 6.06 | 6.06 | 8.57 | 8.79 | 8.84 |
| 4G after | 1.15 | 1.15 | 1.86 | 2.67 | 2.70 |
| slow 4G before | 8.91 | 8.91 | 19.30 | 19.48 | 19.51 |
| slow 4G after | 6.66 | 6.68 | 7.34 | 7.67 | 7.67 |

The loading picture stands 0.2 to 0.45 s after the tap (once 1.0 s), THE SQUAD about 0.9 to 1.3 s after it. What is left on the slow line is the game's own code and three.js: about 500 KB, 6.7 s after the tap. Who reads the card longer than 2.5 s waits less.

**Where the seconds went (before, 4G):**
- **The match and the screen, 5.8 s.** The biggest part, and not a file: 4.7 s of it was the city, still painting its harbor behind the start (its own code alone about 4.8 s in the profile), and 2 s the walk to the tower. The host's and the room's own code took 0.1 to 0.2 s.
- **The shaders:** up to 3.2 s in one block; the picture could not move.
- **On the slow line** three.js until 7.6 s, the first sky until 14.8 s, and at the same time all 65 sounds, 1,086 KB, from 8 to 15.8 s.

**What it was then:** the city rests from the tap on, there is no walk, and the game's stage is built under the loading picture while the match is still being made. The shaders compile in the background in small steps. No sound and no enemy is waited for.

## What was built
- **Only what the start needs:** the sky, the leader, the shaders. Then one after another: the sounds of the first half minute, the mothership, the next sky, MEGA BOT, the UFO, THE BRUTE, the other sounds, THE BOSS.
- **No hitch later:** every program is compiled before the first frame, with small stand-ins for the models that are not there. A model that lands is unpacked in a worker, its pictures are decoded aside, then one thing a frame goes to the graphics chip.
- **The deadlines:** the mothership by 0:25, MEGA BOT by 0:45, the rest by 1:00. If the measured speed says no, the picture stays until it says yes. The run never waits.
- **A file that fails** is asked for three times, then again at every ship. One that says nothing for 3 s holds nobody up: the next one sets off beside it. THE BOSS's laser warnings show without his model. The run's note says which models were late.
- **THE LOADING PICTURE:** THE SQUAD lights up tube by tube at its real progress, his eye last. SLOW CONNECTION · STILL LOADING after 6 s without news; TRY AGAIN and BACK when a file of the start does not come.
- **DRAG LEFT OR RIGHT** shows only when dragging works.
- **THE END CARD:** THE BOSS WAS 38 SECONDS AWAY, when a run ended at most a minute before him.
- **The friends' card:** YOUR TEST RUNS ARE SAVED FOR 30 DAYS / SO BEN CAN MAKE THE GAME BETTER.
- **The lab:** `?show=loading`; `?show=ends` holds the new line, alone and with a new record.

## The proof
- **No run is changed:** no file of the rules, no server judge and no database rule was touched since P4D; golden runs, hashes and the server's replay are the old ones.
- **Every file late, missing, broken** (`botblitz-late.mjs`): one course, a whole run into THE BOSS's fight, again for each of the five models late, missing and broken, all together, every sound late and missing, the next sky late, every other sky missing: 24 runs, the same run to the last number, no error, no program compiled after the first frame, the late ones named in the note.
- **While it still loads** (`botblitz-loading.mjs`, 24 checks): PLAY AGAIN and lost graphics with three models on their way, each of the 65 sounds asked for before it is here, TRY AGAIN, BACK, SLOW CONNECTION, reduced motion. On the site (`e2e-botblitz.mjs`, the new scene `loading`): the run starts although every sound and four models hang, survives a refresh, PLAY AGAIN, and they land in it.
- **How close THE BOSS was:** 1 tick, 59, 60 and 61 ticks, 59 s, 60 s and one tick more, 61 s, and once he is there; 4,000 forecasts over 40 courses, none wrong. Read at 402 × 676 on Mars, FROZEN MOON and ALIEN CITY.
- **The first 90 seconds of a cold run while everything lands**, 4G and slow 4G, three times each, `--cpu 4`, alone: 60 frames a second, half of all frames 16.7 ms, 95 % under 16.8. Of about 32,300 frames 17 took longer than 20 ms, 16 of them 33 ms (one picture shown twice). Their causes: 11 in the first third of a second (the touch: the server's course comes in), 4 while a landing file was unpacked beside the run, 1 a song of the site. The seventeenth, 684 ms at second 48, is the test browser's own: nothing ran in the page, twice at the same age of the same browser, never in another run.
- **What the watch found first:** 40 slow frames, blocks of 50 to 160 ms. Two whole lobby songs (5 MB) were fetched on the way into the game, for a lobby nobody sees; each was handed to the page in one piece, in the middle of the run, and on the slow line they held up everything else for a minute. They are no longer asked for. And the rules now run once unseen while the shaders compile: the touch used to find them cold.
- **500 bots:** 40, 300 and 500 inside the site (1,999 bots at the end), `--cpu 4`: 59.9 fps, the worst frame 16.9 ms, none over 20.
- **Around it:** BOT BLITZ's browser tests (honest, lock, line, rules, board, loading: 68 checks), the friends' way in (42), /admin (15), lost graphics (31), the server's tests, the smoke test, the unit suite, the new unit tests on one core.

## Fresh eyes
A subagent that had never seen the game got the film strip and two end cards without a word.
- **The strip:** the first picture (dark blue, the name) could be broken, it would give it 3 to 4 seconds; from THE SQUAD on it is clearly loading. It would drag when DRAG LEFT OR RIGHT is bright, not while it fades in. Odd: in the fade the rings and "100%" lay on the robot. → **Fixed:** the mark and the number leave first, then the blue.
- **The end card:** "I nearly reached a boss." With 1 SECOND AWAY and a new record: "yes, immediately", and that line does it. With 38 SECONDS AWAY next to a best of 61,200: mildly. It called the line "the best hook, yet the smallest text up top".

## Calls made
- The tap on PLAY NOW goes straight into the game: no walk through the city first (2 s). Only BOT BLITZ asks for that (`atTap`, docs/cartridge.md); every other game starts as before.
- No lobby song is fetched on the way into the game (`app.js`, only behind BOT BLITZ's own picture at the tap).
- The city stands still behind the picture, then through the run, as it already did in a room.
- The mothership is loaded while the card is open, right after the leader.
- A model that lands while its enemy is on the road shows from the next one on.
- What the end card, the big words and the digits warm up stays in front of the first frame (about 0.7 s on the slowed phone): with it the start is still well under the target, and nothing can stutter at its first showing.
- **THE TAP ON PLAY NOW counts:** when THE BOARD's rows land in the open card, it grows upward and PLAY NOW jumps by almost its own height or more; a first tap in that moment was lost, and on a slow line that is just when it comes. For half a second the button's old place still counts (`card-tap.js`, only on BOT BLITZ's card, nothing looks different).

## What gave
Nothing was cut: the flare and the whole of group 4 are in. The rows of THE BOARD still push PLAY NOW up when they land in the open card (every game's card): only the tap is saved, the jump itself stays.

## Not tested
A real iPhone; WebKit beyond the lab page's load; the live site.

## Real / placeholder
Real: everything above. Placeholder: none.

## OPEN FOR BEN
1. THE BOSS WAS … SECONDS AWAY: the fresh reader calls it the best hook on the card, and the smallest text up there. Bigger?
2. On every game's card PLAY NOW jumps up when THE BOARD's rows land. On BOT BLITZ the tap is saved now. Keep the room for the rows free from the start, on all cards?
3. The other solo games go the same way through the room, so they should ask for those lobby songs too (read in the code, not measured). A small pass of its own?
