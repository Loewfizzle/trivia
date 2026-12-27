# THE ROOF SIGNS + THE NEW LIGHTHOUSE (Dec 26 to 27 2026) — the pass log

Ben's decisions: docs/games/plan.md "THE ROOF SIGNS + THE NEW LIGHTHOUSE" + docs/harbor/decisions.md "THE TRI-VISION BILLBOARD". **RE-PUBLISH: NO.** No game, score, XP or daily changed.

## What the player gets
- COAST CLEAR has its own sign on the roof board, from Sun Dec 27. HOLD'EM's is gone. Six signs take turns; JAYWALK stays.
- COAST CLEAR's icon is the new lighthouse with the big beam: the daily's ticket, section head and week sheet, the PLAY list, PICK A GAME, HOW TO PLAY, the tile, and as pink tubes at a game's start.

## The roof (docs/harbor.md "THE TRI-VISION")
- `board-faces.js`: Ben's code as it came: helpers + `ccsolo`, `botblitz`, `glow`. Every other face is the same to the pixel.
- `harbor-trivision.js`: `BOARD_N` 5 → 8; `rowLive` = a playable row's `live`, or else its `board`; `boardUntil` = the last roof day, counted. One function, so the list, the faces' dates and signs.js
  read the same day. `core/game-order.js` never reads `board` (a test holds it).
- **`board: '2026-12-27'`, not Dec 26 (named):** Ben wants Dec 26 as it was AND the push day with six. A streak day starts at 4 am New York, so a push in the night shows the sign from 4 am.
- BOT BLITZ: its row is not `playable`, so no phone sees the sign, the owner's either. GLOW WORDS: no row; its row's id must be `glow` (docs/glow.md "THE ROOF SIGN").

## The lighthouse (docs/coastclear.md "ANY TIME")
- One drawing, `core/marks.js#lighthouse`, six parts. A part says for itself if it is solid (`edge`), see-through (`a`) or a line; `mark-svg.js`, `game-art.js` and the ticket draw them so.
- 71 drawings (every game's list icon, sign, ticket and tile) compared with main: only COAST CLEAR's changed, the rest is the same to the letter.
- The start sign bends tubes only: `sign` = roof, tower as one closed outline, one slanted stripe, the beam's two edges, the wave. The first try, an open tower, read as the letter A.
- Refined after the first look: the night ticket's beam was fully solid (the name `--cb` already belongs to the corner buttons' 36 px; now `--lh-beam`); the ticket's glow made thin so it does not fill
  the gaps.

## What the switch-on left (Group 0)
- **WHO TOOK THE ROOM FROM ALICE: the machine, not our code** (docs/testing.md "WHO TOOK THE ROOM"). 17 whole runs on one core, old code against new: nobody took the room. Her phone sent every heartbeat
  on time (2.0 to 2.9 s apart) in both; the squeezed machine delivered up to 9.4 s late (old) and 11.9 s (new); the longest silence at the database 8.8 s (old), 8.0 s (new). A first look said "only the
  new code goes quiet in the lobby" (5.9 to 8.0 s in 3 of 3 runs, never in the old code's 2); with the cores swapped and nothing else running it was gone. A later one-core run reached 11.9 s in the lobby, so a squeezed
  machine alone passes the 10 s. The two cloud runs' own silence was never measured. This
  pass's own cloud run, green: 7.9 s of silence, her page frozen for 7.4 s at once.
  The test is red now for a change of host without a measured silence of 10 s.
- **The browser job** (24:31 of 25:00): room-doors, about five minutes there, went to the solo job. Every check kept.
- The daily finish race + the 14 server suites that had not run on c4bffe4b: green in the cloud on 9c843015 (BORDERLINE's push carried ac704cb8).

## The tests (the mini PC, this pass's own emulators and ports; from "unit" on, on the code after the rebase onto 9c843015)

| suite | checks |
| --- | --- |
| the 33 server suites of the cloud's list | all green (rules 142, server 122, coastclear 18, ccsolo-server 6 …) |
| e2e-coastclear · cc-look · cc-squares · e2e-ccsolo | 45 · 111 · green · 78 |
| smoke · room-doors · fix-pass · e2e-presence | 47 · 19 · 7 · 14 |
| e2e-playnow (Chromium + WebKit) · play-card | 42 in each · 68 |
| unit | 4,793 |
| e2e-daily · daily-tickets | 176 · 5 |
| the city: trivision, trionce, trivision-rebuild, billboard, neon, core, dock, skyline, gamestart, sololook, newstart, panelrows, tapfit, helpcold, load, longnight | all green |
| on ONE core: the four unit files · e2e-presence · the city's `trivision` | 37 · 14 · 8 |

## The reds on the way, each with its cause
- unit, `highrise-s4a-fix`: it pins every mark's tube width; the new lighthouse's is 5.85, not 5.5. Pinned anew.
- unit, three files that pinned the old drawing or the cloud's old job list: changed with what they pin.
- the city's `load`, THE REJOIN LIMIT, twice: this pass's scratch copy only. The test cuts the database's line by its address; the copy had moved the port and missed that one pattern, so the line was
  never dead. With the pattern right: 35 of 35. Nothing changed in the repo.
- **The cloud's first run (b311eded: tests 52051762738 all green; harbor 52051762737, 14 of 15 jobs):** `city`, LOAD WEATHER "kept on this device … 0 changes after". The sun climbed one step 3 s after that
  page's reveal (10:41:26 on its pinned clock, computed to the second), and the city re-baked its light, as it should. The check pinned the hour and kept the real minutes: a fault of the test, older than
  this pass. It pins a calm minute now (docs/testing.md "THE SUN TAKES A STEP"); with the clock set just before the step it is red again, with the calm minute green.
- **The cloud's second run (aa938810: harbor 52055473201 green, 15 of 15; tests 52055473259, 8 of 9 jobs):** `server.test.mjs`, SIDEWAYS — THE HOLD, "the night's 3 points moved to the best honest run". The same
  site code had passed it in the first run. The test's road comes from the clock; the exact match rebuilt: GREAT and DECENT both 31 corners, DECENT there 45 ticks earlier. The server gave him the win, as the
  rule says; the test wanted GREAT. A fault of the test, older than this pass (docs/testing.md "A FIXTURE THAT PICKS A WINNER"). On that very match the old test is red with the same words, the new one green;
  122 of 122. **Fixed after the second run, on the PC only: a third cloud run is Ben's.**
- e2e-presence on HALF a core: neither version got past the boot. Too tight to say anything; not used.

## Not tested
- A real iPhone: the sign and the icon are judged on screenshots (390, 402, 430, 1440 × 900) and in headless WebKit's PLAY NOW run.
- BOT BLITZ's and GLOW WORDS' signs in the live rotation: their games are not on the roof yet. Their faces are measured (they fill 91 and 92 % of the board), their place in the list is tested on a made-up day.

Pictures: Downloads\NEON\roof-signs\.
