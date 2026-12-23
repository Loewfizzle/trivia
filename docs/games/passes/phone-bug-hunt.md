# PHONE BEHAVIOUR — BUG HUNT (Dec 23 2026, overnight) — JOB 2 of two

The brief: the owner's prompt. The decisions: `docs/games/plan.md` "PHONE BEHAVIOUR — BUG HUNT". Every bug below was red on the code before (be8eb97f) first.
Nothing already earned was touched, no backfill. RE-PUBLISH: NO (no database rule changed).

## THE CLOCK
- Started 12:45 AM, the moment JOB 1 was green and live. The estimate after reading: about 3 h to 3 h 30 min.
- 1:14 AM group 1, 2:11 AM group 2. **The estimate changed at 3:45 AM to about 5 h:** no suite could lock, cut or throw away a phone in the middle of a daily or a
  solo run, so five had to be built before most of the matrix could be asked at all, and each new one first found its own mistakes.
<<CLOCK>>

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
<<TESTS>>
