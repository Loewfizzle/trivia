# PHONE BEHAVIOUR — BUG HUNT (Dec 23 2026, overnight) — JOB 2 of two

The brief: the owner's prompt. The decisions: `docs/games/plan.md` "PHONE BEHAVIOUR — BUG HUNT". Every bug below was red on the code before (be8eb97f) first.
Nothing already earned was touched, no backfill. RE-PUBLISH: NO (no database rule changed).

## THE CLOCK
- Started 12:45 AM, the moment JOB 1 was green and live. The estimate after reading: about 3 h to 3 h 30 min.
- 1:14 AM group 1, 2:11 AM group 2. **The estimate changed at 3:45 AM to about 5 h:** no suite could lock, cut or throw away a phone in the middle of a daily or a
  solo run, so five had to be built before most of the matrix could be asked at all, and each new one first found its own mistakes.
- 5:37 AM group 3 (locks of ten real minutes and minutes without a signal in the middle of every game turned up two more end screens that did not tell the truth).
- **5:56 AM, the estimate changed again, to about 7 h:** a second reader found faults in this job's own START key; the final round was stopped, they were proven and fixed (group 4, 6:11 AM),
  and the whole round started over: 1 h 8 min, every suite green on its first run, done 7:19 AM.

- **7:21 AM pushed and live, then 3 h more for the cloud:** a first red (no WebGL on its runner), a second and a third (JAYWALK's start on a slow machine), the third a real bug. Then run 4, about 11:15 AM: about 10 h 30 min.

## WHAT WAS WRONG (worst first — what a player notices now)
1. **BREACH: a finished run lost.** A crack or a loss made with no signal was tried for about 12 seconds, then forgotten: the day stayed open or was closed as LOCKED OUT.
   The end is kept on the phone now and sent until the server has it — after a reload too (`breach/daily-run.js#landOwed`).
2. **BREACH: LOCKED OUT for one lock.** Locked between two layers while the last checkpoint was lost, or the page thrown away with its LEAVE unheard: the one free return
   was gone and the run over. One lock is one return again; the round plays again.
3. **HIGH RISE's one shot over at 0 floors, a JAYWALK try gone, a pause spent — for a START the player never saw.** The server had opened the run, its answer was lost on the way, the
   next tap was read as a second start. A START has a key now (`api/_lib/start-key.js`): the same tap asked again gets the same run.
4. **A finish that did not get through was never sent again** (JAYWALK, HIGH RISE, FREEFALL, SIDEWAYS): "COULDN'T SCORE IT", or — locked with the last pause spent — no card at
   all. Asked again until it is answered (`js/daily/again.js`); the end card comes by itself.
5. **Back from a lock with no signal yet.** FREEFALL and HIGH RISE stood still for good; SIDEWAYS drove on, unseen, behind the card. The PAUSED cover waits and the run goes on by itself.
6. **The screen went dark in every daily.** Only rooms asked for it to stay on. All eight ask now, from the run's start to its end.
7. **The screen's hold was lost for the rest of a match** once the phone dropped it by itself (low battery) or a request never answered. Taken back (`js/wakelock.js`).
8. **SIDEWAYS on a very slow line spent two pauses for one lock.** One.
9. **PRISM DROP's solo SCORE RUSH showed a score that did not count.** Points made with no signal at the very end are not on the server when the song closes; the end screen showed
   5,866 over YOUR BEST 4,224 without a word. It says "4,224 COUNTED — NO SIGNAL AT THE END". (The points themselves: a rules change, not made — the run counts with what was saved.)
10. **SIDEWAYS solo promised "YOUR RUN COUNTS WHEN IT IS BACK"** for a run whose GO never got through — and that never counts. It says NOT COUNTED from the start.

11. **SIDEWAYS' daily paused for over ten minutes ended with "THE TRY HAD ENDED".** The ten minutes are the rule since DAILY A (untouched), but the card never said so. It says
   PAUSED OVER 10 MINUTES now. (HIGH RISE and FREEFALL go on after ten minutes; proven.)
12. **Played on for more than 75 seconds with no signal: 4 floors of 344, and no word why.** The limit is the anti-cheat's (THE DROPPED SIGNAL, untouched): what arrives after it does not
   count. In play the NO NETWORK sign says the signal is gone; at the end HIGH RISE, FREEFALL and JAYWALK said "TOO SLOW · 4 FLOORS" and nothing else. Every daily's card says THE TRY (RUN)
   ENDED WHERE THE SIGNAL DROPPED now, every solo + match end screen THE SIGNAL DROPPED (SIDEWAYS' solo had its line). Up to 75 s without a signal: everything counts (proven at 10 s + 60 s).

13. **JAYWALK: after one solo run that could not count, PLAY AGAIN never counted again.** The signal gone (or an answer over 4 s late, a line with a 2 s round trip) as the run starts = NOT COUNTED,
   and it says so. But the match was kept, so every PLAY AGAIN after it was NOT COUNTED too, the line long back, until the player left. The other three games got this right in November; JAYWALK
   does it HIGH RISE's way now (`jaywalk/fresh.js`): the line first (at most 3 s), then a match of its own. Found through the cloud's third red; it goes live with run 4. A look: `jaywalk play again - asking for a signal.png`.

## CHECKED AND CLEAN
- **LEAD 3, AN UPDATE IN THE MIDDLE** (`e2e-phone-update.mjs`, Chrome's + Safari's engine): every daily and every solo game — no reload in play, no missing file, the run counts, one reload
  afterwards; also when everything fetched after the deploy cannot link into the old page (`--worst`).
- **Locks**: 5 s, 1 min, 10 min; the page thrown away; the back swipe + forward again; sideways and back (the TURN YOUR PHONE UPRIGHT cover — looked at — the run goes on beneath
  it, as designed); PLAY AGAIN and the first tap after a lock are one action.
- **Signal**: gone at START (it says so, nothing spent), at GO, in the middle (10 s, 1, 2 and 5 min), in the last seconds, on the end screen.
- **Sound** (`e2e-phone-sound.mjs`, 6 solo games + 8 dailies): silent in the dark, back after a lock and after a call, never two songs, mute stays mute after a lock, the game's song gone
  after leaving. Two of the city's songs for about 4 s = the station's own cross-fade between two songs.
- Left alone on purpose: SIDEWAYS says "NOT COUNTED" UNDER the end screen if a new solo run is started within a second of opening the app again (nobody sees it; the finished run counted).

## THE FRESH-EYES REVIEW OF THIS JOB (a second reader, scripts of its own; everything below was mine, never live, and is fixed)
- The START key was dropped after three lost asks — the case it was made for: a tap on START after COULDN'T START still ended HIGH RISE's one shot. Kept until an answer now, over ten minutes away too.
- The key let a changed phone play an opening again without end. Three times a run at most now, once the GO has passed. (An honest phone needs one or two.)
- An ask that landed late moved the GO under a run already counting down; a FINISH that landed late closed the NEXT try. Asks are numbered, a FINISH names its try.
- The screen was let go again in try 2 and 3 of JAYWALK, FREEFALL and SIDEWAYS; a START answered after its screen was left could let the next room game's screen sleep.
- BREACH gave up its kept end on "too many calls" or "signed out" as well: only a refusal of the run itself ends it now.
- Left, no honest way there: a HIGH RISE log the server refuses outright (0 floors) would read THE RUN ENDED WHERE THE SIGNAL DROPPED.

## SUSPECTED — NO PROOF, UNTOUCHED
- SIDEWAYS, older than this job: a first leg nobody uploaded anything of starts over by ANY start, without a limit — a changed phone could play the opening until it likes it (`sideways/daily.js#resumeOf` 'fresh').
Otherwise none from this job. (Reds that were the test's own are in the suites' comments: a starved page, a bot that could not aim at 10 fps.)

## WHO MAY HAVE BEEN AFFECTED (nothing backfilled; the live data cannot be read from the build machine, so: who and how, not how many)
- BREACH, since Mon Dec 21: anyone LOCKED OUT after one lock, or whose crack / loss never appeared.
- HIGH RISE dailies ended at 0 floors, JAYWALK tries scored 0 with no run played: a START on a bad line.
- JAYWALK · HIGH RISE · FREEFALL · SIDEWAYS dailies whose player saw "COULDN'T SCORE IT": the server's housekeeping closes such a run later with what it had, so
  most were scored — the player just was not told.

## ONLY A REAL iPHONE CAN SHOW
The screen staying on (and in low power mode) · a real call or alarm · the app thrown away after a long time in the background · the back swipe's half-way hold · sound after AirPods.

## THE CHECKS THAT STAY
`e2e-phone-dailies` · `-solo` · `-update` · `-sound` · `-hands`, `daily-lost-start.test.mjs`, `wake-lock.test.mjs`, `prism-short-end.test.mjs` → docs/testing.md "PHONE BEHAVIOUR".

## THE FINAL TESTS
On the build machine, one at a time, nothing else running, all green on the first run (6:11 to 7:19 AM):
- unit 4,168 · /api + dailies on the emulators: lost-start 9, highrise 19, freefall 12, sideways 10, jaywalk 9, turn 21, breach 11, module 24, glow 10, e2e-days, server 121.
- smoke 42 · matches: JAYWALK 128, HIGH RISE 44, FREEFALL 131, PRISM DROP 69 (FAST) · dailies: BREACH 74, HIGH RISE 40, FREEFALL 72, SIDEWAYS 32, JAYWALK 17.
- the five phone suites, whole: dailies 174, hands 58, solo 60, sound 98, update 73. Safari's engine (hands, update, dailies in parts) before group 4.
- Not run here: the harbor suite (no city file changed).
- After the first push: SIDEWAYS' match (its stage file is shared with the daily) 126 of 127, then both reds put right in the TEST: it read the podium's plain stand-in list (up after 3 s,
  by design without a YOU line) as the block, and it knew two of the game's five ways to be out.

## THE CLOUD
- Run 1 (51330838048, 7:21 AM): every job green but the new phone job: JAYWALK's and HIGH RISE's dailies never came up. The runner has no graphics card and its Chrome draws WebGL only with a
  flag the other suites get from `kit/puppeteer.mjs#testArgs`; the Playwright rig never asked for it. Reproduced here (Chrome with 3D off = the same red), the rig takes the same flags now.
  On two cores in software HIGH RISE's test bot then missed blocks: it says WHEN it touched now (FAIR TAPS), so a page at 5 fps plays as one at 60. All five commands green that way, 11 min 30 s.
- The site was live + right after run 1 (served files = the repo); the later runs change tests only.
- Run 2 (51347273958, 8:45 AM): WebGL right, the dailies 41 of 41; the phone job red on ONE check, NOGO JAYWALK, whose own line read right. JAYWALK stamps the match before its GO and waits 4 s for the
  answer: on the runner those ran out, no GO was ever sent, the run said NOT COUNTED (true) — the check wanted to see a GO on the wire. Reproduced with a 2.6 s line from the start's tap (the same
  red, word for word); it asks the server now: no GO there, and never a promise. Then the four other commands on ONE core in software: 6, 9, 21 and 11, all green.
- Run 3 (51352398314, 9:05 AM) = the last one, allowed because the cause was found and reproduced here. Red again on ONE check, LOCK JAYWALK: the same 4 s, in a story that needs a counted run.
  Twice was no accident: looked at as a player's bug, it was one (13 above; red on the code before, in one of four games). The check starts again by PLAY AGAIN now, as a player would; the
  runner's red replayed here with a 2.6 s line: 3 of 3. Every other job was green.
- Asked: JAYWALK waits 4 s for its start, the other three 9 s (a round trip of 1.4 s counted, 2 s did not). **Ben, Dec 23: YES, 9 s** — below.
- Run 4: approved by Ben at 10:22 AM, with the ci tag so the fix goes live. Before it the WHOLE phone job here on ONE core in software: 41, 7, 9, 21 and 11 of as many, 14 min 43 s.
- **Run 4 (51372015542, 10:39 AM): RED on one check**, NOGO JAYWALK "PLAY AGAIN = a run of its own, its GO on the server (none)"; every other job green, the last three phone suites never ran
  (the job stopped at the red). PLAY AGAIN had dealt a new run, whose start most likely missed the same 4 s (read from the log, not seen directly). The fix of 13 went live with it. Ben stopped the pass there.
- After the fix, here: unit, hands 62, solo 60, update (JAYWALK) and JAYWALK's own two suites, all green.

## JAYWALK's 9 SECONDS + THE PHONE JOB (Ben's answer, Dec 23, 11:11 AM on; estimate 1 h 40 min)
- **Red first:** `e2e-phone-hands.mjs` SLOW JAYWALK, every message a second late each way (a 2 s round trip): the run started uncounted after 3.9 s and the screen said nothing. The pure half:
  `tests/jaywalk-lastmile.test.mjs` (4 s is over before the GO is sent, 9 s makes it).
- **Now:** ONE clock of 9 s from the tap (it was 4 s for the stamp, then 4 s for the GO). The slow line: counted after 8.1 s. CONNECTING… after half a second (HIGH RISE's), gone with the start.
- **A good line starts as fast as before**, seven starts each: 77 → 79 ms with no delay, 380 → 378 ms on an 80 ms round trip; the word never flashes.
- **PLAY AGAIN** after an uncounted run: the line's own answer ≤ 3 s (HIGH RISE's limit), then the new run gets the full 9 s — HIGH RISE gives its fresh GO 5 s, too short for a line that slow. On the 2 s
  line it counts after 10.5 s; the button says CONNECTING… meanwhile. No signal at all: 9 s, then it plays NOT COUNTED.
- **The cloud's phone job:** every suite runs whatever the one before it did, each result is printed, the job is red at the end if any was; a suite that hangs is stopped at 10 min (= red). Tried here
  with a suite made red on purpose, under the cloud's own shell.
- **Tests here (first run, all green):** the whole phone job on ONE core in software 41, 7, 9, 21 and 11, SLOW JAYWALK there too; hands 68, JAYWALK's solo and match suites, its daily 9, unit 4,170.
- The look: `Downloads\NEON\phone-bug-hunt\jaywalk 9 seconds - connecting.png`.
- **Run 5 (51388505833, 11:59 AM): the game's change green and live; the phone job RED on four HIGH RISE stories**, every suite ran to its end (37 of 38, 6 of 7, 6 of 7, 21 of 21, 5 of 6), every other job
  green. All four the same: the test's own bot lost the run before it was well under way. The game takes a touch time up to 1 s old; a page whose frames last longer than about half a second handed the
  bot's over later than that. The runner's own frame times were not logged; reproduced here with `SLOW_FRAME=700`: the same four stories, the same words. No phone plays at 1.5 frames a second.
- **The tests' fix (nothing loosened, no game file):** on a slow page the bot holds the thread until the perfect moment and touches then; it is in place before the start; the cloud draws a quarter of the
  pixels (one core here: a frame of 101 → 22 ms); the one-touch check waits for the touch, then for the drawing after it, not half a second; the log prints the frame times.
- **Before run 6, here:** the whole phone job on ONE core in software at the cloud's sharpness: 41, 7, 9, 21 and 11 of as many (13 min 27 s) · the same five with every HIGH RISE frame at 700 ms: all
  green · HIGH RISE's hands stories at normal speed 7 of 7 · unit 4,170.
- **Run 6 (51406545122, commit 5560445e, 1:26 PM): GREEN, all nine jobs.** The phone job: 41, 7, 9, 21 and 11 of as many, 11 min; the solo, sound and update suites ran to their ends. Its HIGH RISE frames:
  the middle one 58 to 122 ms at a quarter of the pixels (at full sharpness the runner was slower still, which fits run 5). Live: Vercel's production deploy of 5560445e, the served game files = the repo.
- Clock: 11:12 AM → 1:50 PM, 2 h 38 min (told: 1 h 40 min, then 1:45 PM; run 5's four reds cost the hour).
