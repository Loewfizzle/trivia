# COAST CLEAR — THE LIGHTHOUSE + THE SWITCH-ON — the pass log (Dec 26)

How it works: docs/coastclear.md "ANY TIME". Ben's decisions: docs/games/plan.md "THE LIGHTHOUSE + THE SWITCH-ON". RE-PUBLISH: NO.

## What the player gets
COAST CLEAR in PLAY for everyone, with the daily's green lighthouse, right under BORDERLINE. The daily is what it was.

## One icon
- The four paths of the ticket's lighthouse live once, in `core/marks.js#lighthouse`. `daily/ticket-art.js` draws them as they are; the mark takes them into the 100 box (`absPath`). The old
  searchlight over a boat is gone.
- The ticket: its markup is the same to the letter (a test holds its fingerprint) and its picture the same to the pixel, in both inks.
- The tube is 5.5 wide (the house width is 7): at 40 pt the lantern stays open. The shape is the ticket's.
- Every ground it stands on is dark, by day too (the PLAY sheet, the tile, the HOW TO PLAY tab), so the ticket's day green is used by the ticket alone. The sign at the start is pink, like
  every game's.
- No end neon: the game's end is the daily's painted machine, never the console's podium. Named in `tests/city-part2-endneon.test.mjs#OWN_END`.

## On for everyone
- `config.js` `topUntil: '2027-01-01'` = seven streak days from Dec 26, that day counted.
- Besides the title's count, two places in a room asked for "a playable game" and would have taken a solo-only one: the preselected game and MOST WANTED. Both leave it out now.
- The server had one gate for hidden games (`api/_lib/gtest.js#isHidden`, read from the row). Every player in `ccsolo-server` and `e2e-ccsolo` is a plain one now, no owner, no test switch.

## Found on the way: THE PLAY LIST OVER A RUNNING GAME (every game, not new)
The start's walk is what closed the open sheets (`room-city.js#startFx`). A phone so slow that the walk was over before it drew never ran it: the PLAY list stayed open on top of the running
game. The one-core run showed it. `app.js` closes every open sheet as a game's screen takes over from the city. The new `slow` scene of `e2e-ccsolo` moves the phone's clock past the walk: red
without the fix on COAST CLEAR and on PRISM DROP, green with it.

## The daily did not move
Its suites pass with their checks unchanged: e2e-coastclear, cc-look, cc-squares, e2e-daily. Nothing under `js/games/coastclear/` or in its stylesheet changed.

## The tests
Everything on the mini PC, on this pass's own emulators and ports (a scratch copy, never committed), on the code after the rebase.

| suite | checks |
| --- | --- |
| unit | 4,773 |
| ccsolo-server · coastclear · progression · server · botblitz-test | 6 · 18 · 10 · 122 · 8 |
| e2e-ccsolo (+ the `slow` scene; every phone a plain player's) | 78 / 78 |
| e2e-coastclear · cc-look · cc-squares · e2e-daily | 45 · 111 · 9 sizes · 176 |
| smoke · e2e-playnow (Chromium + WebKit) · play-card | 47 · 42 in each · 68 |
| the city's 18 groups that name the games list, the signs, the roof board or the game start | 202 |

## The reds, each with its cause
- **main's cloud run 52017378763** (BORDERLINE PINCH AND DRAG, eaa6a861): PRISM DROP's slow-line check. BORDERLINE's own pass fixed it (050cb4fe, run 52023361285 green) before this pass's push.
- **e2e-ccsolo held to one processor core, first run, `levels`**: the PLAY list over the running game, above. A real bug, fixed.
- **The same run, `reload`**: the unit suite was running on that core too, and the start gave up after its own 20 seconds without an answer, as it should.
- **Second run, `reload`**: the suite's own fault. It looked up the player's id for 20 seconds, the one wait `--one` did not make longer, and went on with none. The server had paid the run. It waits
  as long as for everything else now, and says so when there is no profile.
- **The cloud's first run (690c12d1: tests 52030779502, harbor 52030779527), three reds, none from the game.** Tests and workflows only; each proven both ways:
  - *harbor `windows`, THE DOORS NEVER SNAP (the shop's door)*: the count was the guest walking off in front of the door, on the real clock, so one late frame doubled his step. A guest still has to swing the
    door in the live city; then the same drawn door is shut once more, step by step, with nobody in front. The sound door changes 0–1 pixels (47 slowed six times); the old bug put back changes 1,056–2,341.
  - *tests, e2e-presence, HOST REFRESH "claimed by BOB"*: ALICE's page had stood still for over 10 seconds before the case, so BOB was the host by the rules and the test refreshed a guest. The same two reds
    come with her page held for 11 seconds. The case refreshes whoever is the host now, with a beat just in; a refreshed host that goes quiet is still red.
  - *tests, "rules + /api + room races"*: never started. GitHub's own checkout hung for 20 minutes on a dead line. git gives up after a minute of silence now, and the checkout asks again.
- **The cloud's second run (c4bffe4b: tests 52034950105, 8 of 9 jobs; harbor 52034950155, 14 of 15).** The first run's three reds are green. The job that had never started ran for the first time and found an
  old fault; one city check read the browser's garbage. Both fixed after that run, on the PC only: a third cloud run is Ben's.
  - *tests, "rules + /api + room races", daily-freefall.test.mjs*: **a real race in `api/daily.js#finishRun`, older than this pass, in every daily with tries.** A held try replaced by an honest one: the winning
    call first claims the swap, then writes the score. A second finish in that gap answered with the HELD score. The stored day was right. It waits for the winner now; a new test holds the gap open (red before, green after).
  - *harbor `perf`, THE LONG NIGHT*: 333 canvases against 252, then 262 by itself; the first run read 265 on the same code. The count held canvases already let go, waiting for the browser's collector. It collects
    first now: flat at 235–248 over the eight trips; 15 canvases a trip kept on purpose are red (367).

## Not tested
A real iPhone.
