# BOT BLITZ — THE SOUND PASS (Dec 24, 2026)

The owner's order: put his picked sounds into /botblitz-lab. Lab only; no rule, tuning or look change; RE-PUBLISH: NO. How it works now: docs/botblitz.md "THE SOUND" + "THE MIX" + "THE SOUND HOOKS".
His decisions: docs/games/plan.md (BOT BLITZ).

## What was built
- **The files:** `scripts/build-botblitz-sounds.py` reads `Downloads\NEON\botblitz-audio` (copy only: every file there is byte for byte what it was). 39 files for the game, 534 KB; 18 for later passes, 372 KB, built and
  never asked for (a test says so). Silent starts cut, one loudness as a phone's speaker plays it (−20 dB at the loudest moment), low sounds given tones a phone can make, loops without a seam. The rolling rock swung by
  14.1 dB inside its loop: 1.2 dB now. The announcer = the owner's approved takes WITH WEIGHT, measured against them: the same to 0.00 dB.
- **The player:** `sfx.js` (on the site's one engine), `mix.js` (every number of the mix), `sound.js` (what plays when), `ears.js` (reads each tick of the run).
- **The proof of the mix:** `tests/integration/botblitz-mix.mjs` plays real runs through the real code into an offline context (about 4 s for all four scenes).

## Found on the way
- **THE JACKPOT HARDLY EVER HAPPENS.** A red gate shot all the way in loses 14 % of its number in the middle case and 59 % at the very best: 740 red gates over 120 runs, not one turned blue. That is the course's and the
  guns' tuning, which this pass was not to touch: OPEN FOR BEN + P3A. The LAB tab's HEAR THE JACKPOT plays it through the same cues, so it can be judged.
- **Chromium leaves an idle class of sounds at the level it last had.** After the announcer had ducked the others, the next flip came out 9 dB down. The player keeps each class's level itself and says it again as a
  sound starts; the mix proof measures that flip on every run.
- Warnings stood UNDER the rest in the busiest fight (−1.5 dB at the worst). Louder, and the rest gives way more: 5.4 dB over it at the worst, 13.5 in the middle.

## Measured
| 20 s (or the scene) | peak at the game's way out | after the site's limiter, slider full | clipped |
| --- | --- | --- | --- |
| the busiest fight (`?stress=combat`) | −6.8 dBFS | −4.1 dBFS | 0 |
| the tour from 1:02 | −7.1 | −4.2 | 0 |
| three jackpots | −7.0 | −4.1 | 0 |
| a run's end + a new best | −7.5 | −4.5 | 0 |

Speed, `?stress=combat`, 390 × 844 at 3x, the processor slowed 4 times, sound ON: zone 1 59.1 + 59.5 fps, zone 2 59.4 + 59.4; p50 16.7, p95 16.8 ms. One long frame in 9 s (83 – 133 ms at that slowdown), and the same one
with the sound OFF (59.5 fps, 83 ms): the first touch, where the site's engine makes the phone's audio context (`new AudioContext()`, as on every page of the site). No other frame went over 20 ms, so none of the 22 first plays did.

## Calls made without asking
- A sound's class (announcer, warnings, flip + booms, dings, small sounds, guns) has its own voices; at most 20 sounded at once in the fight, 26 is the limit.
- The saucer's beam is its own warning: it swells from the moment the spot is locked. Run-start is heard under the announcer, not beside him.
- The ding follows the gate the army FACES; the other side rings (quieter) only while that one is still. On its top note it swings between two notes: one note held would drill.
- A zero (white) gate makes no sound; only blue is the jackpot.
- No sound for: an enemy that leaves, a miss's small "+15 MORE", the count's own ticks, a beam lifting bots (the loop + bot-lost say it).
- The arc laser's pickup borrows pod-open, higher + softer: no sound was picked for it. A shield that blocks something plays that thing's own hit.
- HEAR THE JACKPOT in the LAB tab (the one thing not asked for).

## Not tested
Nobody has HEARD it: the list for the owner's ears is in docs/botblitz.md "THE MIX". No real iPhone (its first run: the sound starts when the thumb first lifts; more than 1.5 s in, the start's own two sounds are skipped).
The site's mute was tested through the engine's own signals, not on a phone.

## Tests
`tests/botblitz-sound.test.mjs` (new, 14: the files, the cues, the ding, the ears that only read, the limits, the voices, the duck, the leave) + the lab's 16, on one slowed-down core: 30 / 30. The unit suite 4,268 / 4,268
(its first run had one red, this pass's own: the loops registered with the engine directly instead of through the site's bed hub; the code was changed, not the test). The page in Chromium + WebKit, zones 1 + 2 and
`?sound=0`. The smoke test 44 / 44. `engine.js`, `course.js`, `tuning.js` untouched, the golden runs the same.
