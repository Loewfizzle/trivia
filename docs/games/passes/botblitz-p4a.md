# BOT BLITZ — P4A: THE BOARD (Dec 25, 2026)

BOT BLITZ joins the site, HIDDEN: only the owner's phone lists it, starts it + sees its board. RE-PUBLISH: NO (database.rules.json untouched). RULES 10 → 11 (the golden runs re-recorded on purpose).
How it works now: docs/botblitz.md "THE GAME" · "THE PROOF" · "THE BOARD" · "THE RIVAL" · "THE WALL". The owner's decisions: docs/games/plan.md "BOT BLITZ P4A".

## What was built
- **THE WALL:** through the hole of the weakest rock, shot down in time = nothing lost at any army size, no red number. The next rock is 18 to 25 % higher at every size (400 bots: 19 beside 23, 27, 33; before 19 beside 45, 54, 58).
- **THE GAME ON THE SITE:** a solo cartridge round the lab's own stage (one game, no second copy), its neon mark, four lines of HOW TO PLAY, credits, the site's music under its sounds. PLAY AGAIN = the next run at once.
- **THE SERVER CHECKS EVERY RUN:** it stamps the start, hands out the course, takes the steering log once and plays the run again. Only that number counts.
- **ONE BOARD, `botblitz-r11`,** best score; the tab opens on your own row. BOARD on the end card opens GLOBAL TOP 10 / FRIENDS ONLY (YOUR TABLE).
- **THE NEXT RIVAL:** BILL · 640 TO GO on the end card and, near him, in the place of the word SCORE; PASSED BILL for 3 s.
- **The lab:** `?rival=1`; `?show=ends` holds every new line, two with a 12-letter name. Still no server call.

## The two players (500 runs each, RULES 11)
| | before (P3G) | **after** | asked |
| --- | --- | --- | --- |
| BEN, typical run | 3:27 | **3:26** | 3:10 – 3:35 |
| BEN meets the boss | 25 % | **25 %** | 20 – 30 % |
| … and wins | 47 % | **51 %** | 45 – 55 % |
| human-like, typical run | 1:54 | **1:58** | 1:45 – 2:05 |

BEN's best of 500: 122,152 → THE HOLD at 183,228 points. The longest: 9:45.

## The proof
- **The server's time:** 5.8 minutes 0.14 – 0.21 s cold, 0.02 s warm; a REAL run of 12:29 0.24 – 0.28 s cold, 0.04 s warm (on the mini PC; the limit is 15 s). Logs: 3.7 KB and 8.2 KB.
- **Speed inside the site** (the real compositor, 390 × 844 at 3 ×, `--cpu 4`, alone, music on, the countdown on all the time): 40, 300 and 500 bots each 59.9 fps, p95 16.8 ms, worst 17.1, no frame over 20 ms.
- **Browser** (`e2e-botblitz.mjs`, emulators): from the city to the row on the board, at 1 × and slowed 4 ×; locked in the middle; loaded again in the middle; no signal at the start, at the end; another RULES version; the switch; held; YOUR TABLE; the tab. 55 checks.
- **Server** (`botblitz-server.test.mjs`, 6, now in the cloud's tests job) + unit: botblitz-proof 13, -lines 8, -wall 14; these three also on ONE core.
- **The other games** (api/report.js is shared), on the final code: 31 server suites, the smoke test 46 of 46, and each solo game in a real browser: PRISM DROP, OVERCLOCK, JAYWALK, HIGH RISE, FREEFALL, SIDEWAYS.
- **Pictures:** in Downloads\NEON\botblitz-shots\P4A.

## Fresh eyes: the pictures
| found | done |
| --- | --- |
| the start's picture was taken in its own fade-in | taken again |
| HOW TO PLAY: a steel gate does not go up; "Shoot the gates up" on the card | SHOOT a + or − gate; "Pick the better gate" |
| NOT COUNTED in gold looks like a record | white, the checking lines too |
| two lines both say CHECKING | the short wait says SENDING YOUR SCORE |
| the mark's ears + drop are little capsules | drawn anew from the leader: white dome, blue body, blue eye, a round gold ball |
| the 12-letter record line runs together | a thinner edge when a line is that long |
| the gray rock's icon looks like a clock | a steel block with its stripe |
| TOP OF YOUR TABLE after a weak run · TO GO after the run | left: the owner's own words |

## Fresh eyes: cheating the board
Refused, every one: a made-up score, a changed log, a run too fast, the same log twice (also 9 reports at once from 3 processes), a stolen or altered ticket, another seed, a log over 200 KB, a write as host or guest.
Got through, now closed (each one a test):
1. **HIGH: a losing host could wipe the winner's result of ANOTHER game:** a BOT BLITZ log under the id of a match to come made that match "already checked". Now a run has a record of its own.
2. **Seed shopping:** 160 seeds in 48 s, all played by a script, the best sent in (88,737). Now one run at a time per account + at most 40 starts in 10 minutes.
3. **The counting switch leaked:** a log handed in before it was closed still counted. Now it is asked when a run is counted.

Not stoppable by any check of this kind: a script that plays one seed well and sends it in real time. THE HOLD is the net (docs/botblitz.md).

## Calls made
- **SHARE's place holds BOARD** until the share card comes: YOUR TABLE needed a door and the card keeps its one line.
- **A refresh in the middle** goes on, after PAUSED · 3 · 2 · 1, from the steps written down as the page went. Without them: NOT COUNTED · PAGE RELOADED.
- **THE BOARD opens on THIS WEEK,** as for every game (the owner's rule); the rival is your ALL TIME one.
- Until the server answers, a first run says SENDING YOUR SCORE, any other its plain line.
- PLAY AGAIN with no line at all starts an uncounted run right there: never a dead button.
- The counting switch: `switches/botblitz` = false in the database, no deploy.
- Own row: found within the top 100; further down the foot of the board says your place.
- The plus sign in HOW TO PLAY is blue: green is the enemies'.

## What gave
Nothing was cut: the countdown and PASSED BILL are both in.

## Found on the way
- tests/integration/holdem-server.test.mjs had port 9000 written into it: on other ports it talked to another pass's database (12 reds). It reads the port from its settings now.
- The smoke test counts the hidden games: 10 → 11, BOT BLITZ among them, and none of them starts for a stranger.
- The unit suite's first full run had five reds, all lists of games BOT BLITZ was missing from: its sign word is BOTBLITZ (the tube letters have no space), its GO's reads go through the report's read-once helper, the pins name it.
- The rules' list of `meta/settings` does not name `botblitz`. It has no option, so an empty setting is never judged by that rule; with its FIRST option it needs a rules change (tests/lockdown.test.mjs goes red that day).

## Not tested
The live site, a real iPhone, a real slow line; the server's time on Vercel itself. WebKit was not run.

## Real / placeholder
Real: everything above. Placeholder: none on the site; SHARE says SOON in the lab.
