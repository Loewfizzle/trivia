# COAST CLEAR ANY TIME — the pass log (Dec 26)

How it works: docs/coastclear.md "ANY TIME". Ben's decisions: docs/games/plan.md "COAST CLEAR ANY TIME". RE-PUBLISH: NO.

## What the player gets
COAST CLEAR in the games list on Ben's phone only: EASY 12, NORMAL 18, EXPERT 24 searchlights on the daily's own 9 x 12 board, a best time per level, PLAY AGAIN at once,
BACK TO LEVELS. XP like every solo game. The daily is what it was.

## Found on the way
- **The match never ended.** The cartridge named no live path ("nothing of the room is read"), and the console directs a match only once a path has loaded (`room.js`: `state.liveKey`): the
  run was sent, the room stayed in `play`, the report waited for ever. It names the server's stamp now, as BOT BLITZ does.
- **A busy server at the start** (429) was taken as a refusal and led back to the levels. It says RECONNECTING and asks again.
- **The pop-up on the shortest page** (375 x 548): three buttons pushed HOW TO PLAY out of the first look. The mark gives there.

## The daily did not move
- Its boards of 1,200 days: one fingerprint before and after the maker's move.
- One whole any-time run between two halves of a daily: no `/api/daily` call, the daily's board and beacons as they were, 18 beacon lights, its own end with SHARE and NEXT HARBOR.
- A clean 40-second clear here gives no LIGHTHOUSE, no GHOST RUN.

## Tidied
`e2e-lobbysong.mjs` (City 1.0's menu music, deleted Nov 5) is gone; `solo-songs.mjs --only friends` holds today's rule (3 / 3 before the deletion).

## The tests
Everything on the mini PC, on this pass's own emulators and ports (a scratch copy, never committed), beside another pass.

| suite | checks |
| --- | --- |
| e2e-ccsolo (new: three levels, a clear, caught, PLAY AGAIN, a reload after 60 s, no signal, 24 beacons, the daily's list) | 71 / 71, also with each scene held to one processor core |
| e2e-ccsolo `--only=look` (375 x 667, 375 x 548, 390, 430, 1440 x 900, day + night, the longest lines) | 53 / 53 |
| ccsolo-server · coastclear · server · progression · botblitz-server | 6 · 18 · 122 · 10 · 9 |
| e2e-coastclear · cc-look · cc-squares | 45 · 111 · 9 |
| e2e-daily · e2e-playnow · smoke · solo-songs friends · the city's `cartridge` group | 176 · 42 · 47 · 3 · 3 |

## The reds, each with its cause
- **The unit suite, 1 of 4,750** (THE PER-GAME BUDGET, HIGH RISE): this pass's own slip, HIGH RISE's line overwritten with 300 when the new line went in. Back to 560.
- **`cc-look`, 2 of 111** (the CAUGHT end screen at 60 fps): red on main too, and no fault of the screen. The check waited ten seconds a page for `--cc-dg`, a value the page no longer has, and
  asked for a frame all that time; its own measuring loop does the same. On a screen that stands still Chrome then gives every second frame, later every fourth (66.7 ms), the CPU slowed or not.
  The wait asks quietly for a value that exists, and a one-pixel dot moves while it measures. No limit changed: 0 slow frames of 376. The suite is some 13 minutes shorter.
- **The city's `cartridge` group, 2 of 3**: two lists of every game by name; the new game is in them now (it met the contract).
- **The first cloud run (52010348352, commit 8a8f341d), e2e-coastclear 44 of 45**: "60 FPS through the sweep, the catch + the lighthouse", 51 / 46.8 / 52.3 fps. The suite had never run in
  the cloud. The cause is the test's browser: the kit draws in plain software on Windows only, so on Linux it imitated a graphics chip on the processor. The same way of drawing on the build
  machine gives the same red (25.2 / 23.4 / 25.3 fps, the other 44 green). The suite now draws in plain software on every machine: 45 of 45 under those conditions (59.6 / 59 / 59.2 fps).
  The check and its limits (55 fps, p95 20 ms) are unchanged.
- **The new suite's own faults** while it was written: a tap on a sheet still sliding up, five cities at once in one browser, "night" that was day again a moment later.

## Not tested
The full city suite and a real iPhone.
