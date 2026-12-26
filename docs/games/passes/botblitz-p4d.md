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

## The proof
- **The door** (tests/integration/botblitz-test.test.mjs, 8 tests on the emulators): a stranger; a wrong, an old, a missing secret; a tester; a removed one with the link still in his hand, also as a new player; all turned off; the ninth on one link; 30 wrong tries (ten per phone, forty per address); a run that began before TURN OFF, one in the retry, a held one released after it; a tester who tries /admin, the radio, every other hidden game; a guest in a tester's room.
- **The kept runs:** once each; counted, held, refused, left (with the second he was at), shut; 30 days, 200 a player; the pruning reads no log; a record that throws or hangs costs no score; the file played again gives the same scores.
- **A friend's way in a real browser** (`e2e-botblitz-friend.mjs`, 42 checks): with a player, without one, a regular who brings his card, the link off / wrong / empty, a run left in the middle; a stranger's phone shows no row and no tab and asks for nothing new. **/admin** (`e2e-botblitz-admin.mjs`): 15 checks. These two are run on the build PC, not in the cloud.
- **Lost graphics by force** (`botblitz-lost.mjs`): in a run, in THE BOSS's fight, during a save, in the MEGA LASER, on the end card, three times in one run, gone for good.
- **The secret:** after a whole visit it stands in one place, the server's own node. Not in another node, the repo, the logs, the pictures or the saved file.
- **Group 1 changes no run:** the golden runs and hashes are the old ones.
- **Speed** (the lab, 390 × 844 at 3 ×, `--cpu 4`, alone, twice): 500 bots in a hard swing, the MEGA LASER with 500, HE'S GETTING AWAY! with 500 as it comes: 60 fps, p95 16.8 ms, worst 17.0 ms. **Found here:** the first time the big words came in, one frame was lost 84 ms later (5 of 5 fresh browsers): they are painted ahead at their own size, but they come in larger. Their entrance is now gone through once, unseen, while the game loads (`.is-dry`): 0 of 8. One 33 ms frame is left in the lab's `?show=lastchance` at the first touch: most likely the lab's jump into the middle of a fight (not traced).
- **Everything around it:** the unit suite (4,633 tests), all 34 server suites of every game (the 16 that share the report's code once more after the fixes), BOT BLITZ's browser test (55), the smoke test (46), every page in Chromium + WebKit, the new unit tests on one core.

## Fresh eyes
Two who did not build this.

| found | done |
| --- | --- |
| **serious:** one odd request (an object in place of the secret) hung the whole server process for everybody; the same with a tester's GO | what a phone sends is made plain letters before a transaction sees it; a test asks for something else right after it |
| six starts under one player, the best one sent in under a second player on the same phone, counted | one run at a time per phone too, not only per player |
| a tester's phone could have a run paid to a player who was never let in | the door is asked for the player who is PAID as well |
| 40 junk logs filled 8 MB at once | a refused run's log is kept up to 60,000 letters, a longer one not at all |
| I'M NEW does not say it makes a new player, the other button not what it asks for | one small line on each: MAKES A NEW PLAYER · WITH YOUR KEY OR PASSKEY |
| nobody says who sees the runs ("private test", yet "public board" in the sign-up) | left, the owner's words → OPEN FOR BEN |
| BRING YOUR CARD: hard to follow, a dead end without a key | left: it is the whole site's, not this pass's → OPEN FOR BEN |
| "3 MORE TO GET LISTED": three what? | left: the same line on every game's card |
| nobody got in without the link; no kept run, no list, no secret came out | — |

## Calls made
- A full link gives the same answer as one that is off. Ten wrong tries on one phone, then TOO MANY TRIES.
- Who is in already never needs JOIN again: any link of this game simply opens his card.
- A run that was over but found the door shut is kept too, marked "shut".
- The saved file carries the players' names beside A, B, C (it is Ben's own file; public docs use letters only).
- SAVE TEST RUNS takes two taps: it loads, then SAVE THE FILE (an iPhone shares only right after a tap).
- /admin never shows the link itself, only COPY LINK. MAKE A NEW LINK asks once.
- A page loaded again goes on with the same run: that run is not LEFT, it counts, as before.
- YOUR TEST RUNS ARE SAVED FOR 30 DAYS stands on the friends' card only.
- Any solo game's card may now start loading ahead (`ahead()`, docs/cartridge.md); only BOT BLITZ uses it.

## What gave
Nothing on the cut list. The first start is quicker but still over 5 s.

## Not tested
The live site, a real iPhone (the share sheet, a real loss of graphics in Safari), WebKit.

## Real / placeholder
Real: everything above. Placeholder: none.

## OPEN FOR BEN
1. **The first start** is still 10 to 14 s on a slow line (it was 12 to 24). A pass of its own could cut it.
2. **Who sees the runs?** The card says YOUR TEST RUNS ARE SAVED FOR 30 DAYS; a tester asked "saved for whom?". ONLY BEN SEES THEM could follow it (the score itself is on the board for every tester).
3. **BRING YOUR CARD** is hard to follow for somebody who has no key at hand. It is the whole site's screen, so not touched here.
4. **For the go-live:** who knows the board's id can already read its names and scores.
