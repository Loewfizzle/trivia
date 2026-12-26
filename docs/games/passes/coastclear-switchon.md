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

@@TESTS@@
