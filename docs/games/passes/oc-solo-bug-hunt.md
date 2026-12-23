# OVERCLOCK SOLO SCORES — BUG HUNT (Dec 22, 2026)

One job (Ben): a solo OVERCLOCK run, from PLAY to the score on THE BOARD. No new features, no redesign, no change to its timings or points. Every bug
below was RED on the old code first (a worktree of 03ed62c0 on :5174), then fixed. RE-PUBLISH: NO. Nothing already earned was touched.
The rules of the area: docs/overclock.md "OC SOLO — BUG HUNT". The decisions: docs/games/plan.md "OVERCLOCK SOLO SCORES — BUG HUNT".

## WHAT WAS WRONG (worst first — what a player notices now)
1. **SIGNAL LOCK lost its points after a break.** A refresh, or the phone locked in the middle of SIGNAL LOCK: the server read the time away as slow
   taps. Seen: the phone 286 points, the server 32. Now the same points as the phone showed. (`view.js` — `chal.broke`: an interrupted SIGNAL LOCK
   goes up as one the clock closed, no `k`; it has no speed bonus, so nothing else changes. `proof.js#rxClamp` unchanged.)
2. **A slow line played for nothing.** THE GO took four round trips, one after the other, in the ~2 s a solo start leaves it: from about 500 ms a trip
   on, every run was unproven and paid nothing. Now two trips (`solo-go.js` — the GO leaves right behind the stamp): proven at 600 ms a trip in the
   browser, at 900 ms in the unit rig. No new wait on screen.
3. **… and nobody was told.** A run that does not count says so in ONE line in YOUR BEST's place, and has no SHARE: NOT COUNTED — NO LINE TO THE
   BOARD · PART OF IT NEVER ARRIVED · THE GAME WAS UPDATED · IT CAME IN TOO LATE · THE CHECK REFUSED IT (`solo-end.js#noteFor`; the server's
   answer carries the reason — `nc`).
4. **PLAY AGAIN tapped at once on a slow line lost the run before it.** The report answered "refused for good" (409) where it meant "ask again" (425)
   once the room had moved on (`api/report.js`). Now it is asked again and counts.
5. **The page closed before the last answer had left** (a dead line, then opened again in a new tab): that last challenge was graded empty — the phone
   896, the server 762. The run's leaves + answers now have a copy that outlives the tab (`solo-go.js#keepRun`, localStorage, the last run only).
6. **The number on the end screen was the phone's, not the server's**, whenever the answer landed while it counted up (the old number was written
   back over it), or after a warm share card: the picture showed the phone's sum. Now screen, share card, YOUR BEST, THE BOARD and the stored
   result are one number, the server's (`solo-end.js#soloNumber` · `#serverScore`). A SHARE tapped before the answer waits for it, 4 s at most.

## THE FOUR SUSPECTS
| | |
| --- | --- |
| 1. a run worth nothing, said nowhere | PROVEN — 2 + 3 above |
| 2. a leaf that never arrives | The tries are NOT burnt by a dead line: a write that hangs is on the phone's own copy of the tree, so no try is made; the SDK sends it when the line is back. 10 s, 40 s, 3 min without signal and a lock of 140 s in the last challenge all counted on the OLD code. The end screen never comes before the last leaf has landed (its step waits behind it on the same line). PROVEN beside it: 4 + 5 above |
| 3. the count-up over the server's score | PROVEN — 6 above |
| 4. the share card | PROVEN — 6 above |

## HONEST PLAY — phone = server
- 900 whole runs in Node (600 QUICK, 300 STANDARD; all 18 types, early, middle and last), each judged with the room's own stamps and once the room
  has moved on: no difference. In the browser: 600 ms a trip · no signal for 10 s / 40 s / 3 min · locked · closed · refreshed in the middle of every
  challenge + on the end screen · a phone 4 × slower (STANDARD) · SIGNAL LOCK through its real screen, 5 s away in the middle of it, 4 × slower ·
  PLAY AGAIN twice: each counted once, the same number.
- PLAY AGAIN across the 4 am line, two tabs reporting one run at once, asked again later: once each, on the right day; XP, the streak, the counted
  plays, BEST QUICK RUN, YOUR BEST and NEW PERSONAL BEST agree (`server.test.mjs`).
- THE DIFFERENCES THAT REMAIN (the server's number is the one shown): a leaf sent again after a lost write has no finish time → no speed bonus for
  that challenge · the phone reads a finish from its own guess of the server's clock until the write lands: a point or two on a slow line.
- A DEPLOY IN THE MIDDLE OF A RUN: an item the new pools dropped = the run is refused and says THE GAME WAS UPDATED; never graded against another item.

## FAKED PLAY (a fresh reader with scripts, who had not seen these findings; the emulators only)
Refused, all run: a forged total · forged answers · an earlier run's leaves · a leaf rewritten, deleted, back- or post-dated · a second GO · a run reported
twice, three times at once, by another player, by another device of the same profile · someone else's node · a STANDARD run sent as QUICK.
Proven and FIXED:
- **Nothing played, paid.** A run with a made-up second name beside it never met the solo judge; "one real player" made it a solo row: 15 XP, up to 4 a
  day, + a streak day. Now a solo GO proves a play only for a solo run, and a run with no point in it is empty there too (`api/report.js`).
- **The same item named ten times** in a challenge's deal (one known answer): refused (`proof.js`). An honest deal never repeats one: 1,500 matches of one
  night, the pools long used up.
- **A run kept for another day** (its record written a day later) was credited to that day — a streak day on demand. Its day is its last answer's now.
Proven and LEFT (both accepted by Ben, Dec 22 — closed): starting run after run and playing only the ones with challenges he likes (or timing the GO's
own millisecond for it) — his answers are still graded · a made-up second name + forged answers in the types a ROOM match does not re-grade: 15 XP, up to
4 a day, never a counted play, never the board (the room path: a later pass).

## SUSPECTED (no proof — untouched)
- A pool item whose ANSWER is edited under the same id, or a word list that changes, in a deploy that lands in the middle of a run.
- A pool that never reached the phone before its challenge + a deploy that changes that pool at the same time: graded against another item.

## THE CHECKS
`tests/oc-solo-scores.test.mjs` (9) · `server.test.mjs` "OC SOLO" (5) · `e2e-oc-end.mjs` (30, no emulators) · `e2e-oc-lost.mjs` (47) · the rig they share,
`kit/oc-solo-rig.mjs` (THE LINE: a slow or dead line per phone). In the cloud: e2e-oc-end in the browser job; e2e-oc-solo + five of e2e-oc-lost's stories in a
job of their own (`solo`), side by side — the browser job is at 15 of its 25 minutes and e2e-oc-solo takes about 5 more of real play. Shots:
`Downloads\NEON\oc-solo-bug-hunt`.

## THE CLOUD + THE REDS
- Run 1 (51222631118, 9acf881a): the new `solo` job green in 9 min 51 s, unit + api green; the browser job RED in e2e-prism, before any of this pass's
  steps. THE CAUSE: the second phone's boot screen was still up after the 15 s the suite gives it. The app holds it up to 22 s on purpose while the city's
  first bake is coming (`app.js#holdBoot`); measured here, a page slowed 12 × holds it 15.1 s, then lifts it and JOIN answers. The limit was older than
  that rule: 30 s now in the eight suites that had less, and `planned-checks.test.mjs` fails any suite that gives up before the app does.
- LOCAL, seen after that push (the runner's log said "exit 0" for every suite — it logged the exit code of its own clock): two of this pass's server
  tests were red by the luck of the seed (1 start in 140 deals no item with a name · 1 in 14 a perfect player's clock runs out and he scores under the run
  before). Both now pick a start that fits their story: 60 of 60 green, the file 121 / 121. e2e-oc-end: 30 / 30 with every core busy twice over.
- Run 2 (51226772970, ff87b467): unit + api green, two reds, both in the tests, each reproduced on the old test and green on the new one:
  - the `solo` job, e2e-oc-lost "SLOW: one counted play" (the run itself had counted, 1,069 = 1,069): the rig read the phone's account ONCE, right after the
    page was ready; on a slow line there was none yet (null), so its plays read as 0. `kit/oc-solo-rig.mjs#pidOf` waits for it, as the other suites do.
  - the `browser` job, e2e-prism "a DAY pin draws that skin live": a pin is drawn by the next frame (`view.js#watchLook`), the test gave it a flat 300 ms,
    and that machine drew 4 frames in the whole look switch (17 + 5 in the green runs). It waits for the skin now, 10 s at most.
- THE LIMIT of two cloud runs was reached, so these two test fixes are pushed WITHOUT a tag: **the cloud was not green on this pass** (it is since: "GET THE CLOUD GREEN" below). Nothing a
  player gets changed after 9acf881a. The next tagged push runs them.

## GET THE CLOUD GREEN (Ben, Dec 22, late — tests only, a third cloud run approved)
- **BEN'S ANSWERS (closed):** OC10's rules file was published on Dec 21 (`tests/fixtures/rules-live.json` = the repo's rules, the ack gone) · picking easy
  runs: LEFT · the made-up second player's 15 XP: LEFT.
- **THE SWEEP:** all ten suites of the `browser` + `solo` jobs read line by line for the two reds' own fault (a flat sleep, then one read; a limit a slow
  machine can miss). `kit/settle.mjs` (`settle` · `frames`) + docs/testing.md "NO FLAT WAITS". What each suite CHECKS is unchanged. Worth naming:
  - e2e-prism: THE HEARD BEAT read the voice's place, then waited for a file, then read the room's clock: a slow load alone made them "disagree".
  - e2e-prism: BLOCKED! and the light of a clear are up for a moment; they were read once, 120 – 250 ms later. Now watched frame by frame from the trigger.
  - e2e-smoke: HOW TO PLAY's tabs were counted once, 700 ms after a lazy chunk was asked for: with 0 tabs the check looked at nothing and passed.
  - e2e-conn: the invite link "is a live room" could be read before the room had been asked for at all: it waits for that socket now.
  - e2e-presence: the refreshed phone's own NEW connection is waited for BEFORE the old one's late goodbye lands. (Waiting after it would let the self-heal
    hide the fault this check is for.)
  - e2e-room-doors · e2e-fix-pass · e2e-sideways-nogl · e2e-oc-end · e2e-oc-solo · e2e-oc-lost + the two rigs: the same waits, longer limits.
- **LEFT TIGHT ON PURPOSE** (the time IS the check): LEAVE without a signal ≤ 6 s (2.6 s in the cloud) · the guest off SIDEWAYS ≤ 15 s (0.2 s) · AWAY within
  45 s (30 s) · BOB's board closes the challenge ≤ 20 s (longer = the challenge's own clock would close it).
- **HERE, before the push:** the ten suites green twice — a quiet machine, then with all 16 cores busy the whole way (smoke 42 · nogl 3 · room-doors 19 ·
  fix-pass 7 · PRISM DROP 69 · oc-end 30 · conn 21 · presence 13 · oc-solo 38 · oc-lost 21); unit 4,149 / 4,149.
- **Run 3** (51239607758, 022ff50a): unit + `solo` green; RED in the `rules + /api` job, a test nobody had touched: server.test "THE HARDENING PASS — C13". THE
  CAUSE: a TIME-OF-DAY fault in the test. It sweeps the old nodes at the file's own clock, then "an hour later", and expects "once a day" to refuse; started at
  10:39 PM that clock had reached 3 am New York, so an hour later was past the 4 am line: a new day, and the server was right to sweep. Red every evening for
  about an hour, whatever the code. Reproduced here at 10:46 PM (120 / 121, the same line). Now: a fixed hour of the day, and both sides of the line are
  checked (3:59 am: no; 4:01 am: a new day).
  The `browser` job was GREEN on run 3 for the first time on this pass, 19 min 17 s of its 25: smoke 27 · nogl 3 · room-doors 19 · fix-pass 7 · PRISM DROP 69 ·
  oc-end 30 · conn 21 · presence 13, so everything after e2e-prism ran. The rest of the /api job (25 files) is green here at the same hour.
- **Run 4** (51242642490, 58394e7e): **GREEN, every job.** `browser` 16 min 0 s: smoke 27 · nogl 3 · room-doors 19 · fix-pass 7 · PRISM DROP 69 · oc-end 30 ·
  conn 21 · presence 13. `solo` 9 min 48 s: oc-solo 38 · oc-lost 21. `rules + /api` + the five unit parts green. LIVE (deploy-watch + the served files).
- The server suite was also run here with the machine's clock moved to nine other hours of the day: no other test hangs on the hour. (Two fail there by the
  trick itself: a sign-in token made at the real time looks expired.)
- No game code was changed: neither red was a bug a player could meet.
