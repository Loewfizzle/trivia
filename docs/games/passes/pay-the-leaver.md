# PAY THE WINNER WHO LEAVES + SPLIT THE TEST JOB (Dec 22 2026)

The brief: the owner's prompt, his answers to ROOMS & MATCHES — BUG HUNT's OPEN FOR BEN (1) + (2). The decisions: `docs/games/plan.md` "BEN'S ANSWERS (Ben, Dec 22,
evening …)". **RE-PUBLISH: NO** (no rules change). Results already earned are not touched, no backfill.

## THE START
- `gh run list`: no red waiting (tests 51179659859 green, 24 min 56 s of 25 for the emulator job). `scripts/lab-export.mjs`: no FIX open.

## GROUP 1 — THE CLOUD JOB SPLIT (`.github/workflows/tests.yml`)
- `integration` → **`api`** (rules + every `/api` suite + the room races; no browser; limit 20 min) and **`browser`** (smoke, no-WebGL guest, room-doors, fix-pass, PRISM DROP's
  one match, CONN, presence; limit 25 min). Side by side, each on its own emulators; the same tags, the PRIVATE_REPO branch, the screenshots of a red run.
- `tests/workflows.test.mjs#CLOUD`: the one list of the 33 suites; each in exactly one job, once; neither job waits for the other.
- The browser suites used to start on a database the `/api` suites had filled. They were run here in the job's own order on an empty one.

## GROUP 2 — THE LEAVER IS PAID (`docs/profiles.md` "THE LEAVER IS PAID")
- Before: `api/report.js#seatOk` deleted the row of a player whose seat was gone, except in a proof match. Red first in `server.test.mjs`, both games.
- Now: a host-graded ROOM match read from its own room; a named player with no seat keeps the final result's row when the server knows his account AND he has his
  own node of this match in this room. Left or kicked, his report first, last or at the same moment as the others': once.
- Unpaid, each with a test: no node of his own · no account · a second seat of the same profile · a lone player's win · past THE DAILY CEILING.
- **A CONSEQUENCE NAMED:** a player who QUIT mid-match is a named player too: he gets his (last) place's XP, where he got nothing before.
- **ONE THING THE BRIEF DID NOT SEE:** a quitter goes on to another room. Paid as a normal match, his place at the table he left would have blocked the match he went on to
  (ONE ACCOUNT, ONE ROOM) or made the whole table wait 47 s (THE GAP). So his row says when he last played (`lv`) and `progress.js#matchStep` reads it.

## THE COLD READ (a reader told to cheat it; every finding with a script)
| what he proved on the first draft | now |
| --- | --- |
| A leader who quits and still wins lost the match he sat through afterwards | both rules read `lv` for a winner too: that match counts |
| … and held up the table he left for 47 s | the overlap is asked before the gap |
| Two phones deleting their seats before each report were paid 20 matches in under a second (the 45 s gap switched off) | 1, as with the seats kept |
| BATTLE: a host names a player who quit minutes ago the last one standing | not paid: his board silent > 60 s = he quit (`match-report.js#prismQuitWin`) |

Left as it is: one person on two devices can be paid a place at one table and the match he sat in at another (at most one of each) · a lone leaver who reports gets the solo
row, as a seated one does. Older than this rule, sent to the inbox: `game/go` has no bound in the rules · an idle player still SEATED can be named BATTLE's winner.

## THE RUNS
@@RUNS@@
