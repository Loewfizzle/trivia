# BOT BLITZ — P4E: THE FIRST START (Dec 25, 2026)

The first run starts much sooner on a phone that has never opened the game, behind a real loading picture; everything else arrives while the run goes on. And the end card says how close THE BOSS was. HIDDEN from everybody but the owner and the friends of his link. RE-PUBLISH: NO (database.rules.json untouched). **No rule, no hash, no balance number changed:** RULES stay 13, the board stays `botblitz-r13`, the golden runs are the old ones.
How it works now: docs/botblitz.md "THE FIRST START" · "THE LOADING PICTURE" · "THE END CARD". The owner's decisions: docs/games/plan.md "BOT BLITZ P4E".

## The first start: before and after
From the tap on PLAY NOW to the first moving frame. The site as a friend sees it: emulators, the real card (open for 2.5 s), the site's caching and gzip, 390 × 844 at 3 ×, `--cpu 4`, a phone that has never been here; three runs each, the middle one counts (`tests/integration/botblitz-first.mjs`).

@@TABLE@@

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
@@PROOF@@

## Fresh eyes
@@EYES@@

## Calls made
- The tap on PLAY NOW goes straight into the game: no walk through the city first (2 s). Only BOT BLITZ asks for that (`atTap`, docs/cartridge.md); every other game starts as before.
- The city stands still behind the picture, then through the run, as it already did in a room.
- The mothership is loaded while the card is open, right after the leader.
- A model that lands while its enemy is on the road shows from the next one on.
- What the end card, the big words and the digits warm up stays in front of the first frame (about 0.7 s on the slowed phone): with it the start is still well under the target, and nothing can stutter at its first showing.
@@CALLS@@

## What gave
@@GAVE@@

## Not tested
A real iPhone, WebKit, the live site.

## Real / placeholder
Real: everything above. Placeholder: none.

## OPEN FOR BEN
@@OPEN@@
