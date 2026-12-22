# THE DAILIES — BUG HUNT (Dec 21 2026) — the pass log

The owner's decision: `docs/games/plan.md` "THE DAILIES — BUG HUNT (Ben, Dec 21)". A code review + fixes: every bug proven by a failing test
before its fix; nothing suspected-only is changed.

## GROUP 0 — the start
- `gh run list`: no red carried (OC10's harbor red on fe325764 was already fixed + green at 1526234a). THE INBOX: nothing addressed to this pass.

## GROUP 1 — points, pairs + the 4 am line (79dd0dae)
Each: what a player would see → the cause → the test that failed first (`tests/integration/daily-turn.test.mjs` unless named).
1. **The week's crown given before Sunday's place bonuses were in** (from Mon Dec 28 — nobody hit yet: Dec 21 is the bonus's first day). The settle
   was running on ANOTHER server instance; the crown read the boards without waiting → `daily-places.js#settling`, `week.js#crownWeek` waits.
2. **The first person to open THIS WEEK on a Monday crowned the week before Sunday's abandoned runs were scored** — `week` ran the crown without the
   chain (closeDays → sweepRuns → settleDays → crownWeek); now the same chain as `start` and `today`.
3. **Two phones at 4:00 on one warm server: the second crowned past the first one's sweep** — `daily-close.js#SWEPT` said "done" while it ran; it
   holds the running sweep's promise now, so the second waits for it.
4. **A COAST CLEAR run open at 4 am was lost on a GLOW WORDS day** (its RESUME never offered; the same for every pair) → `today` also asks for the
   game that is off today (`offDay`); the dock names it. (`tests/daily-stray-run.test.mjs`)
5. **Finishing yesterday's run at 4:01 marked TODAY's ticket done** on that phone until the next reload → `today.js#markFinished` reads the finish's
   own day. (`tests/daily-finish-day.test.mjs`)

Found clean: every curve at null / NaN / negative / huge / zero; THE PASSWORD's time at both ends; the phone never works out points itself; the
right game each day for 400 days (year ends, February, both clock changes), phone = server; 3 + 4 days a week a pair; the same day closed twice / at
the same moment; the place bonus with 1 / 2 / 3 / 4 players + ties; a wrong phone clock; days before Dec 21 (the golden).

## GROUP 2 — the three games on a real phone (86be2429)
1. **A run ended but whose FINISH never arrived stayed at nothing** (THE PASSWORD, COAST CLEAR: the last guess lands, the signal drops or the phone
   locks for good) — no score, no streak, no place. The server held the whole ended run all along → `api/daily.js#settleRun` scores it at the next
   `today`, or at the day's close (`daily-close.js#sweepRuns`), once. Only days from Dec 21 (`RESCORE_DAY`): older days are never touched. A run NOT
   ended is never ended for the player. (`daily-turn.test.mjs`, 4 tests)
2. **GLOW WORDS lost words on a bad line** (`tests/glow-daily-run.test.mjs`): one lost ANSWER → every later word refused, for ever · no signal in the
   last seconds → the end went up ahead of the words, or the screen stuck on TIME · ‹ with a word in the air → the later words lost · a refused
   write sent without end · NO WORDS THIS TIME shown when the words only could not be read.
3. **The first START on a cold server ate the player's clock** (GLOW WORDS, JAYWALK, HIGH RISE, FREEFALL, SIDEWAYS): the start was stamped with the
   call's entry → stamped when it is written (`api/_lib/timing.js`, `goNow`).
4. **THE ROOM WINS over a GLOW WORDS run**: a refused call + a banner saying YOUR DAILY IS SAVED, wrongly → its row says `roomEnds`.
5. **No signal while the sign-in renews itself (hourly)** read as a refusal: THE PASSWORD's keys locked, COAST CLEAR never tried again → it is
   "offline" like any other (`js/profile/api.js`; `tests/daily-lines.test.mjs`).
6. **Sounds after leaving** (all three): a file still loading, or a held first-tap sound, played seconds later on the city → `js/daily/sfx.js`:
   `stop()`, nothing played later than CATCH_MS; a word's riff held for the first tap keeps its own length. (`tests/daily-sfx.test.mjs`)
7. **COAST CLEAR**: the clock wrong after a failed resume · a repeated chord answered "nothing" though the first one had opened the area · the third
   spot's show cut short by a tap queued behind it · an old START's answer taking back a number just shown. (`tests/coastclear.test.mjs`,
   `tests/daily-views.test.mjs`)
8. **THE PASSWORD**: a tap that skips THE DOOR REVEAL left the door's light on for the rest of the run · LOCKED OUT flashed the vault's WIN light ·
   Enter did nothing on the end screen (a keyboard) · a second message cut short · a page left open over two 4 am turns: NO SIGNAL for good · an
   error thrown when left mid-flip. (`tests/daily-views.test.mjs`)
9. **A painting whose download hangs kept the board hidden while its clock ran** (all three) → shown as it is after 6 s.
10. **RESUME on a SECOND phone after 4 am opened today's run** instead of yesterday's → START names the run's day. (`tests/daily-lines.test.mjs`)
11. **A fresh score taken back for a moment** by an older `today` still on its way → asked again. (the same file)
12. **GLOW WORDS: a swipe the phone takes away** (a call, the control centre) left half a word on the LCD. (`tests/daily-views.test.mjs`)

Sound, measured in Chromium (1,800 notes + the riffs + COAST CLEAR's digs, about ten minutes' play): 5 audio nodes before and after each round, the heap
flat (0.99 → 1.02 MB); a suspended AudioContext comes back. Entered + left 20 times (both views): no listener, no node, no call left.

## THE COLD REVIEW — a separate agent that had not seen the findings (Groups 1 + 2)
Nine claims, each checked in the code + reproduced before anything was changed; eight fixed, one is an owner call (OPEN FOR BEN 1).
1. **A GLOW WORDS run (and any three-tries daily) closed by a call that then died was never scored** — LAST TRY · 0 on the ticket for good, no
   points, no streak. Also a second card on the same phone: the first card's run closed, never scored → `api/daily.js#settleRun` scores a closed
   run with no score (days from `RESCORE_DAY`), at the next `today`, before the crown on a Monday. (`daily-turn.test.mjs`)
2. **BRING YOUR CARD, then a daily within a minute: the run went to the old, dead card** (the function remembers who a phone is for 60 s) → START
   and FINISH ask afresh. (the same file)
3. **Yesterday's run finished AFTER today's first play: the night counted as missed** — the streak broken, or a freeze spent → `js/core/streak.js#
   streakPlay` takes that one gap back; the same nights in either order = the same streak, no milestone twice. (`tests/streak-late.test.mjs`)
   A known limit: a break whose WIN IT BACK is already used this month is not undone.
4. **A START the server refuses (the day turned under the ticket) = a dead board without a word** (COAST CLEAR, THE PASSWORD) → COULDN'T OPEN ·
   GO BACK stays on the line both already had. (`tests/daily-views.test.mjs`)
5. **A FINISH in at 3:59:59.9 could lose its place bonus for good** (another call settled the day while it was being written) → the clock is read
   again at the end, the day settled again. (`daily-turn.test.mjs`)
6. **A result that does not count could take a real place** (a window of milliseconds) → the settle leaves them out. (the same file)
7. The wrong champion with two instances at 4 am on a Monday: closed by 1 (the reviewer's own repro crowns the right one now).

## GROUP 3 — the tests + leftovers
- **MONDAY'S NOTICE again** — two suites red on the week's dates alone (e2e-jaywalk-daily-clock, e2e-sideways-daily-music; e2e-jaywalk-daily-run after
  its own date): the sheet opens ~5 s after the reveal on every fresh phone and takes the script's next tap. `kit/notice-seen.mjs`: every dailies
  suite's phones + the harness's have seen this week's notice (its id read, never a date). **And a real bug behind it:** the notice asked whether
  a daily / a room / an invite was up BEFORE fetching its files, never after — on a slow line it opened over the daily just tapped →
  asked again once the files are in (`js/ui/notice.js`; `tests/notice-late.test.mjs`).
- **THE PLANNED COUNT** (`kit/planned.mjs`): every dailies E2E + the three look scripts say how many checks a whole run makes; ANY end before that
  number is red (`tests/planned-checks.test.mjs`).
- **Date-bound since the pairs switch** (each server header opened a game only every other day): e2e-coastclear, e2e-daily-release, e2e-glow-daily,
  e2e-breach-daily, e2e-jaywalk-daily-run → `DAILY_TEST_PAIR=off`; `tests/integration/e2e-days.test.mjs` reads every header and asks for its games on the next 400 days.
- **THE DATE SWEEP**: the unit suite with the clock set to Dec 22 … Jan 4 (each day; Dec 28 also at 3:59:30 + 4:00:30; Dec 31 at 23:59:50), Feb 28, Mar 1,
  Mar 14, Nov 7: no test red by a date.
  The dailies' 13 server suites too, on Dec 22 · 24 · 27 · 28 · 31, Jan 1, Feb 28, Mar 1: green on every one.
- **THE CLOUD NEVER RAN THE DAILIES' OWN SERVER SUITES** (only daily-module, password, coastclear): the places, the week, GLOW WORDS, BREACH, HIGH RISE,
  FREEFALL, SIDEWAYS, JAYWALK, THE DROP, the release … had only ever run on the build machine → `.github/workflows/tests.yml` runs all 13 more (≈ 70 s).
- **e2e-daily-release counted whoever an earlier suite had left on the emulators** (2ND OF 6) → it clears its own games' day first.
- **Tests that checked nothing**: daily-kit's THE FINISH IS RECORDED WITH RETRIES returned at its first line since the day it was written (the module
  wants a `location`) → it runs, green; two in glow-pad could skip themselves; one line in highrise-daily was true whatever happened → gone.
- **Dead code** of the three remakes, each proven by a repo-wide search: 36 CSS variables nothing reads (coastclear 27, password 9), 7 unused imports,
  2 unused exports (`clicksOf`, `prepGw`). No sound, picture, font or credit is left over: every one is in use.
- **e2e-sideways-daily-music red one run in a few**: a song joined mid-way reads "full" for the ~47 ms before it starts (recorded every 8 ms), so the check's
  3 s began inside the fade-in → full at two looks 250 ms apart. The music itself is right.

## Points already earned
- Nobody's stored points were changed. Runs that ended (or closed) from Dec 21 on without a score are scored by themselves at the player's next visit or
  at the day's close; older ones are left alone (OPEN FOR BEN 2). WHO was hit before today cannot be read from the build machine (no key to the live
  database there, and a pass never opens the live site).

## Suspected, not proven — listed, not changed
- GLOW WORDS on a second device: RESUME there ends the first device's run (by design per uid; the word may mislead).
- A GLOW WORDS run started in the last two minutes before 4 am on a Monday and left: its score can land after the crown.
- A run the server settles later carries the settle's time as its "reached at" in THE RACE's tie-break.
- COAST CLEAR's and THE PASSWORD's clocks start when the START call arrives: a cold server's second or two count against the player (scoring — not touched).
- A crash between a score and its count / histogram: the retry skips those two (EVERYONE's N one short).
- No real iPhone was measured: the lock / app-switch cases ran on faked page states + Chromium.

## The final tests (the build machine)
- unit 4,102 / 0 · rules 137 · every server suite of the cloud's list in its order, 0 fail (server 108, the dailies' 16 suites) · e2e-daily 176 · password 42 ·
  coastclear 44 · glow 20 + 28 · daily-release 35 · seven-dailies 10 · week-points 427 · highrise 40 + 25 · freefall 72 · jaywalk 17 + 28 + 90 · sideways 32 +
  21 · drop 59 · breach 74 · smoke 42.
- The looks: gl-look 92, cc-look 111, password-look 94. Speed at 390 × 844 @3x, the CPU slowed 4 ×: p95 16.7–16.8 ms, Layout 0, image decodes 0 in all three.

## OPEN FOR BEN
1. **SCORES › ALL TIME for a daily that plays every other day shows about half its real average** (GLOW WORDS, COAST CLEAR, BREACH, HIGH RISE …): your rule
   "a skipped day counts 0" also counts the days the game was not on. Fix ready to build: count only the days it was on. It moves everybody's
   standing number, so it waits for your yes.
2. Runs from before Dec 21 that ended but never got a score: left as they are. Say if you want them scored.
3. A streak broken because yesterday's run was finished second is given back — except when that month's WIN IT BACK was already used.

**THE CLOUD: GREEN** (tests 50933541446, the first run; harbor skipped — no city change) · LIVE at e58bf58f (checked: the served files = the repo).

## BEN'S ANSWERS (Dec 21, the evening — the decisions: docs/games/plan.md; RE-PUBLISH: NO)
1. **ALL TIME averages — built.** A daily's own board counts only the days it was ON (`js/core/daily-days.js` — by the schedule of each date; the test
   checks it against the schedule itself, day by day, to the end of 2027). Before: a player who never missed a GLOW WORDS day and scored 80 every time
   read 41.9; now 80.0. A skipped day it was on = 0 still. DAILIES (the overall average), the points, the weeks: untouched. The stored rows: corrected once by
   the first reader of the board (`api/_lib/alltime-fix.js`) — a row that isn't there stays away, a finish landing meanwhile wins, safe twice.
   Not known to the rule: a day the owner had a daily paused (no record of it) — it counts as on.
2. Runs from before Dec 21: left. 3. Streaks: left.
4. **A slow start — built, safely.** THE PASSWORD + COAST CLEAR: the start is stamped by the server as the last thing before its answer. A test start that took
   4 s of server work: 4 s off the player's time before, 0 now. Never the phone's clock; a stamp never moves once written. What still counts: the
   answer's own trip to the phone, and an answer LOST on the way (the phone asks again, the first start stands: moving it would let a phone restart its clock).
   COAST CLEAR's LED: a slow start opened it at half the wait; now 0:00.
- **Found on the way (a red, 1 run in ~10): TWO PHONES AT ONCE after 4 am could leave a day's places marked "busy"** — the settle's last write gave up when it
  saw the other call's unconfirmed claim. A player: the places right, but Monday's crown up to 10 minutes late or more. Test: 60 settles raced (3 stuck
  before, 0 after). `api/_lib/daily-places.js`.
- **Tests:** unit 4,107 / 0 · the cloud's 25 server files, 0 fail (daily-turn 21) · e2e-daily 176 · password 42 · coastclear 45 · seven-dailies 10 · glow 20 ·
  breach 74 · drop 59 · daily-release 35 · week-points 427 · cc-look 111 · smoke 42.
- **THE CLOUD's RED (tests 50948795863, 1 of 4,107): `notice-late`** — the bug hunt's own test gave the loader a fixed number of turns (20 / 30); the cloud's Node 22 needs more
  for a dynamic import. It waits for the condition now (the files asked for · the notice open). Reproduced here with slow imports: red before, green after. The game code was right.
- **THE CLOUD: GREEN on the second run** (tests 50951959546) · LIVE at 5819f028 (checked: the served files = the repo).
