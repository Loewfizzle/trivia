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

**His second look, at those fixes** (three more proved):
| proved | now |
| --- | --- |
| ONE room, the boards of 20 matches written at once, both leave, all finished a minute later: 20 paid in 0.3 s | 1, as with the seats kept (a match he QUIT meets same-room matches too) |
| The winner at the podium who left was refused for a match he had quit earlier, counted meanwhile | his win is paid (one who left at the END is treated like a seated player) |
| Left 20 s before one match's end, then a match that ended within 45 s of it: that table's XP line comes 47 s late | **left**: once, nothing lost; both ways of closing it reopen the first row |

Also left: a leaver who did not win and is still inside the 45 s gap of his last counted match is not paid (before this pass he never was).

Left as it is: one person on two devices can be paid a place at one table and the match he sat in at another (at most one of each) · a lone leaver who reports gets the solo
row, as a seated one does. Older than this rule, sent to the inbox: `game/go` has no bound in the rules · an idle player still SEATED can be named BATTLE's winner.

## THE RUNS
Local, on the final code, each alone: unit 4,139 · server.test 116 · room-races 22 · smoke 42 · no-WebGL guest 3 rounds · room-doors 19 · fix-pass 7 · PRISM DROP `FAST=1` 67 (the
cloud's 69 = + 2 when its line lets the slow song be judged) · CONN 21 · presence 13 · e2e-oc-2 27 · e2e-oc-solo 38. All green.

Two reds met, both put right:
- server.test "FR7-A C1" asserted the OLD rule ("the leaver is not credited"): it asserts his own place now; the others' pay in it is unchanged.
- **e2e-oc-solo stopped at its first line, on the code before this pass too**: the bug hunt gave it `kit/notice-seen.mjs`, which called a puppeteer-only method on a Playwright page.
  The helper takes both now. (Not a cloud suite, so nothing had shown it.)

The cloud's two jobs + their minutes: the inbox, this pass's ✓ DONE MARKS.
