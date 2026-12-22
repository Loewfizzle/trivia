# ROOMS & MATCHES — BUG HUNT (Dec 22 2026 — a code review + fixes)

The brief: the owner's prompt — every way into, through and out of a room, for the seven playable games. No new features, no look change, no rule, score or
replay change. The owner's decision: `docs/games/plan.md` "ROOMS & MATCHES — BUG HUNT". Every bug below failed a test on the code before (91f56842) and passes
now; what has no proof is under SUSPECTED and was not touched. **RE-PUBLISH: NO** (no rules change).

## THE START
- `gh run list`: no red waiting. `scripts/lab-export.mjs`: no FIX open.
- Own servers: the emulators; `serve.mjs` for this code, the code before (a worktree) and a frozen run copy (a worktree the suites ran from while the code moved).
  Ben's :5190 left alone.

## GROUP 0 — SIDEWAYS (the inbox entry from JAYWALK'S LEFTOVERS)
`docs/sideways.md` "THE WAKE WITHOUT FRAMES" + "THE EMPTY PODIUM". `e2e-sideways-frames.mjs`: the code before 7 / 15 on solo + podium, now 53 / 53 (thumb, solo,
match, podium, daily). `e2e-lid.mjs` "both lids 65 min" passes WITHOUT the rig painting the woken page.

## GROUP 1 — GETTING IN + STAYING IN
| what a player saw | where | the proof (red before) |
| --- | --- | --- |
| **REJOIN tapped right after JOIN was put away did nothing** (see THE CLOUD — not live yet) | `css/title.css#.nd-jpanel` | e2e-room-doors |
| **LEAVE with no signal did nothing**: the button waited for a write a dead line never answers | `room.js#leaveRoom` | room-races `doors leave-guest`, `leave-host`; e2e-room-doors |
| **JOIN on a dead line knocked for ever**, and could seat a ghost guest when the line came back | `room.js#joinRoom` (`net`, `unseat`) | `doors join-silent` |
| **Nine in a room of eight**: two people took the last seat together | `room.js#ninth` | `doors last-seat` |
| **A ghost guest** in the room a phone still remembered, after it joined another | `room.js#dropOldSeat` | `doors old-seat` |
| **Pulled out of the room you had joined** by a HOST / PLAY NOW tap that answered late | `room.js#moveGen` | `doors overtaken` |
| **An invite link opened the OLD room**: the resume threw the new invite away | `app.js#newInvite` | e2e-room-doors |
| A room invite card, a gift, SAVE YOUR KEY, the notice, a sighting's photo or a slow sheet opening **over JOIN, a start or a match** | `profile/invites.js`, `gift-reveal.js`, `keypop.js`, `ui/notice.js`, `progress/sighting.js`, `screens/room-city.js`, `title.js` | e2e-room-doors |

## GROUP 2 — THE MATCH, THE END, THE REMATCH
| what a player saw | where | the proof (red before) |
| --- | --- | --- |
| **SCORE RUSH: the wrong winner** when the host's signal was gone over the last seconds: the podium missed the others' last points | `host.js#HOST_SILENT_MS` | `rush-host-gap` |
| **OVERCLOCK: the match froze for everyone** when the host died between showing the answer and the results | `room.js#watchLive` | `claim-unsealed` |
| **A match dealt before the host's song list had loaded never reached its podium** | `core/playlist.js#songAt` | room-scripts, every seed of the old code it finished |
| **HOLD'EM: END GAME with equal stacks crowned the first name on the list**; the night and the server counted a draw | `holdem/final.js`, `view.js` | `holdem-draw` |
| **PRISM BATTLE / SURVIVAL: the last two out within the same moment: the one who went out FIRST won** | `prism/director.js#photoFinish` | `prism-photo.test.mjs` |
| **A blank or wrong podium on one phone** whose copy of the match was partial | FREEFALL + HIGH RISE + SIDEWAYS `rescoredNow` | `podium-copies.test.mjs`, `sideways-wake.test.mjs` |
| REMATCH, then the host left (or joined another room) in the next 6 s: **a match started in the wrong room** or an error | `host.js#rematch` | `rematch-left` ×2 |
| OVERCLOCK's rules card for a game new to you did not come after a REMATCH: its list was wiped by the start | `host.js#startGameNow` | `first-card` ×2 |
| A held result resent by two phones at once: **the second was refused for good** and its player's XP never came | `api/report.js` | `server.test.mjs` "BUG HUNT" |
| HOLD'EM's TOO SHORT line said 3 hands; the rule is 8 hands and 3 minutes | `holdem/final.js` | read from the rule |

## CHECKED AND FOUND CLEAN
- 54 random scripts (`room-scripts.mjs`, seeds 7 – 60: 2, 3 or 8 real phones joining, dropping, freezing, leaving, reloading, kicking, handing over, rematching):
  one host, one seat a phone, every match ends, the podium = everybody's own last board, the night's points once. 77 podiums.
- Six matches in a row with a guest leaving, one joining, the host leaving and a line dying (`five-rematches`).
- The four replay games: 200 – 400 random rooms each (SIDEWAYS 120) simulated: the match always ends; the host's podium = the server's replay = a phone's with
  the whole copy.
- A wrong phone clock (every timer runs on the server's), the idle sweep against a room in use, a held run in a swept room, the seat that ended.

## LEFT AS IT IS
- **PRISM BATTLE / SURVIVAL:** a phone that comes back in the very instant it is put out as AWAY can void the match for all (10 of 10,787 simulated).
- **SUSPECTED, no proof:** SIDEWAYS opened in two tabs mid-match and handed back to the first · a host who sat a match out + an instant REMATCH · the podium's
  own 6 s wait against a 9 s server answer · a phone clock set BACKWARDS during a match stalls its report queue · HOLD'EM's podium up to 30 s late if the server
  dies in the middle of the finish.
- **SUSPECTED, seen once:** PRISM DROP, solo SURVIVAL on a phone slowed 4x: ONE board save refused by the rules (one whole suite of the three that got that far; then 38 starts in a
  row clean, 20 of them the exact step). A lost save is made good by the next one, about 3 s later.

## THE COLD REVIEW (a reader who had not seen the findings)
Eight findings, every one checked; six had a script, all fixed, each now a scene of `room-races.test.mjs` or a check of `e2e-room-doors.mjs`:
- **Slips of this pass itself:** PLAY NOW's 20 s timer kept running after it had worked and threw out the NEXT room move at the 20 s mark · a refresh in a solo run with
  an old invite still in the address bar went to JOIN, not back to the run (a solo room now clears it) · HOST again after an overtaken HOST was refused once · a
  refused live path's second ask could double a listener · an invite waved away held every later card back for the visit.
- **Older, in the same doors:** an old tab put out wiped the room the new tab sat in from the browser's memory · a JOIN given up on could still seat a ghost · the
  seat check waited for ever on a dead line.
- **Kept:** a link to a room that is GONE, on a phone that still sits in a room: JOIN is up for the link's word, the own room is on REJOIN under it (the rules never say
  whether a closed room exists, so the phone can't know before the JOIN is asked).

## GROUP 3 — THE TESTS
- **Suites that could pass without checking:** `e2e-oc-sideways` (a screen that never came up measured an empty page and passed), `e2e-highrise-hold` (no Playwright =
  green), `e2e-sideways-match` (0 of 0 = green). Repaired; every room + match suite now has THE PLANNED COUNT (`tests/planned-checks.test.mjs`).
- **Dead suites:** `e2e-idle` waited for City 1.0's lobby (repaired, 14 checks) · `e2e.mjs` played CIPHER, frozen (deleted) · `e2e-loading.mjs` still waits for City 1.0's
  lobby — it measures loading, not rooms: named, left to a console pass.
- **Red on the code before too, the test wrong:** `e2e-rematch`'s allowance for the second phone's stamp did not know the match mark `pm/` (Dec 12) · `e2e-gone` counted a
  refusal whose write had left before its moment · `e2e-console-fix` let the bot that must stay IN be the lazy one, which dies by luck of the course.
- **`e2e-oc-slow` — red on every run, old code too:** the start came 3 s after the guest's join, its city still fetching the Christmas tree on the slow line, and the local
  server sent OVERCLOCK's 60 modules raw, six at a time. It now waits for the city and is served as the real site is (HTTP/2 + brotli — `kit/live-line.mjs`): 3 of 3 whole,
  the questions in ≥ 1.1 s before they are needed.
- **`e2e-prism-leak` — red on every run, old code too:** PRISM DROP keeps each look's block art for its next turn (~370 small canvases a look); measured from match 2 that
  read as a leak. The slope now starts once every look has been worn: +17 nodes a match (the leak it guards against was +327).
- **`e2e-sideways-rematch` — red since Dec 18, old code too:** it counted near-white pixels; THE FADE draws the score at 45 % while the road is behind it. It counts the
  pixels the score changes now: 26 / 26. Its SOLO half also caught a slip of this pass: a solo room wiped the address bar even with no invite in it (fixed).
- **`e2e-sideways-match`:** the podium's list is a lazy block; the last phone out had not painted its rows yet at the suite's fixed 0.9 s. It waits for the rows (≤ 15 s).
- **THE WEEK'S NOTICE:** sixteen suites opened fresh phones that a new week's notice covers ~5 s after the city — the tap after it lands on the sheet. All have seen it now.
- **THE DAY:** the 222 room, match + game unit files run with the clock at each of the next 14 days, Dec 31, Jan 1, Feb 28, Mar 1 (and Feb 29 2028):
  1,771 of 1,771 on all nineteen; the slow SIDEWAYS match file on New Year's Eve + Feb 28. NOT shifted: the browser + server suites (they live on the emulator's own clock);
  they were read for fixed dates instead — only the city's own `?when=` pins the scene.
- **THE CLOUD** now also runs `room-races`, `e2e-room-doors`, `e2e-fix-pass` and one PRISM DROP match to its end and back. Every other room + match suite stays on the build
  machine (together well over the job's 25 minutes): the list in `tests/planned-checks.test.mjs`.

## THE LOCAL RUNS (the mini PC, one suite after another, on the final code)
| suite | result |
| --- | --- |
| room: doors · idle · close-twice · conn · hush · presence · votes · stall-host · fix-pass · gone · room-gone · rematch · console-fix · play-bounce · playnow · lid (the daily part again) · profiles | 18 · 14 · 6 · 21 · 24 · 13 · 15 · 8 · 7 · 10 · 20 · 34 · 55 · 30 · 42 · 12 · 151, all whole |
| OVERCLOCK: late · luck · 2 · new · slow · solo · sideways (508 screens) | 4 · 22 · 27 · 80 · 10 · 38 · 508, all whole |
| PRISM DROP: the whole suite · the leak | 96 · 7 |
| HOLD'EM · JAYWALK match + clock · HIGH RISE match + hold · FREEFALL match | 59 · 128 + 15 · 72 + 51 · 147 |
| SIDEWAYS: frames · match · rematch · clock · no-WebGL | 53 · 124 · 26 · 24 · all rounds |
| the end screens (end-board) · smoke | 384 · 42 |
| harbor, the room's jobs: lobby · room2 · lobbyfix · leaver, hostleave, twotabs, arrivals, staleroom, guestring | 105 of 106 · 66 · 76 · 27 |

| the rules · `/api`: server (+ five whole runs with the room codes shifted) · 12 others · dailies, friends, HOLD'EM's dealer | 137 · 109 (+ 5 × 109) · 115 · 141 |
| speed: SIDEWAYS at 4× CPU, night + day (old code beside it) · FREEFALL with 7 ghosts · PRISM DROP on the graphics chip at 4× | 60.0 fps, 0 of 1,172 frames over 20 ms (old: the same) · 60 fps, worst 17 ms · no dropped frames in the 18 look + tier pairs run (5 looks; PIXEL's two lowest tiers not reached) |

HIGH RISE's frames were not measured: only its host's file and its scoring helper changed, nothing that draws.

- **Two `/api` cases went red after this pass added one above them — the cases were wrong, the server right:** every room code a case takes moves the seeds of the cases after it.
  FREEFALL's held run: the script's loop skips the tick after a hold, so a move planned on that tick stopped it for good and nothing was left to cut (the hold now waits for a free
  tick). THE HELD WINNER said its seeds were fixed, but its room code was not; its search missed 30 of 30 (now its own codes: found on the 5th try, every time).
- **TWO REDS, not this pass's, left standing (all on the mini PC only, the old code red the same):**
  - `roomperf`'s THE ROOM's OWN COST at 4× CPU (the cloud skips it): old 41.9 → 47.7 ms standing, new 40.2 → 46.1. Red in most passes since THE SPEED PASS. Measured in turns (alone /
    full, three times over) seven more people at the door cost +3.6 – 7 ms (the bar: 3); the frame rate itself stays 60 with 0 slow at 1×. The likely place is the city's drawing of its
    people (`harbor/people.js`), not traced. Given to the next city pass in the inbox.
  - `sideways-lab --only=speed`: 58 draw calls by night (its line: 52) and the heap grows 2 – 4 MB in 20 s (its line: none). Given to SIDEWAYS's next pass in the inbox.

## THE CLOUD (both of the pass's two runs used)
- **c629c806 — LIVE.** harbor (the whole city suite): GREEN, all 15 jobs. tests: RED on ONE check, this pass's own new one (`e2e-room-doors`, REJOIN after a dead link).
- **5dbe4969 — LIVE (test + docs only).** I had read that red as a slow machine and made the check wait longer. WRONG: red again, no answer in 90 s.
- **THE CAUSE — A TAP LOST (in the game, older than this pass):** the JOIN panel lies over REJOIN and went on catching taps while it faded out (0.4 s; far longer on a phone that hardly
  paints, as the cloud's). Put JOIN away, tap REJOIN at once → the tap landed in the word box and nothing happened. Red at full speed on the code before (it hits `nd-code-in`),
  then `css/title.css#.nd-jpanel` takes touches only while JOIN is up: `e2e-room-doors` 19 / 19 three times. No look change.
- **THIS FIX IS PUSHED WITHOUT A TAG: NOT LIVE YET, and no green `tests` run in the cloud exists for this pass.** A third run would pass the brief's limit. The next tagged push ships
  and checks it. All unit jobs were green in both runs; what that job had not reached was run here on the fix: smoke 42 · nogl (green in the cloud) · doors 19 · fix-pass 7 · PRISM DROP's
  one match 67 · conn 21 · presence 13 · harbor dock + neon 53.
