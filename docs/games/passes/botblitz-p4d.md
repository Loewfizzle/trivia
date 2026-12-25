# BOT BLITZ — P4D: YOUR FRIENDS (Dec 25, 2026)

Ben's friends can play the hidden game by one private link, and every test run is kept for 30 days. Small picture fixes, a new icon, a run that survives lost graphics, a quicker first start. HIDDEN from everybody else. RE-PUBLISH: NO (database.rules.json untouched). **No rule, no hash, no balance number changed:** RULES stay 13, the board stays `botblitz-r13`, the golden runs are the old ones.
How it works now: docs/botblitz.md "THE PRIVATE TEST" · "THE KEPT RUNS" · "LOST GRAPHICS" · "THE FIRST START". The owner's decisions: docs/games/plan.md "BOT BLITZ P4D".

## What was built
- **The picture:** only the crowd in front fires (no shots from the tail) · the leader's outline is navy and 1.5 times as thick while a laser burns, its sparks and glow fade within 60 px of him · the gap keeps its two light edges over the bots, no chevrons · NO SAVES LEFT on the red plate · HE'S GETTING AWAY! on two lines (it was LAST CHANCE!).
- **The test link:** the secret is made by the server and lives in the database only; a list of testers for this one game; the door is asked at the start, at the end, when a run is counted and when a held one is released. MAKE LINK, TURN OFF, REMOVE.
- **A friend's way in:** JOIN AS BILL?, or HAVE YOU PLAYED ON NEON SPEAKEASY BEFORE? → I'M NEW / I PLAY HERE ALREADY → YOU'RE IN → the game's own card with PLAY NOW. The card stood after about 0.9 s, before the city.
- **Every test run is kept:** a row and its steering log apart, one replay for the count and the record, open → counted / held / refused / left.
- **/admin, BOT BLITZ TEST**, and `scripts/botblitz-real.mjs`, which plays the saved file again and prints it beside the two test players.
- **THE SQUAD**, the new icon, with a thin light line in its blue and cyan tubes.
- **Lost graphics:** the run goes on at the same tick after 3 · 2 · 1. **The first start:** loading begins with the card.

## The first start
Tap on PLAY NOW → the first moving frame, cold, `--cpu 4`, the card read for 2.5 s, with the live site's caching and gzip:

| | before | after |
| --- | --- | --- |
| slowed 4G (1.6 Mbit/s, 150 ms) | 23.7 s | **14.4 s** |
| 4G (9 Mbit/s, 70 ms) | 12.0 s | **10.7 s** |

**Still over 5 s.** Not rebuilt in this pass, as asked. One run each: a direction, not an exact number.

@@PROOF@@
