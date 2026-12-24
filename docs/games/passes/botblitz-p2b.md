# BOT BLITZ — P2B: MEGA BOT, LASER GATES + THREE FIXES (Dec 24, 2026)

Lab only (/botblitz-lab). RE-PUBLISH: NO. RULES 2 → 3 (the golden runs were re-recorded on purpose). How it works now: docs/botblitz.md "MEGA BOT", "THE LASER GATES", "THE COURSE", "THE ROLLING ROCKS".
The owner's decisions: docs/games/plan.md "BOT BLITZ P2B".

## What was built
- **Red gates that turn blue:** about one pair in six holds a small − that an army of the expected size turns, if it faces it from the moment it lights. Late or split: it stays red. Big ones only shrink.
- **Rocks:** a hit takes 7 to 10 off, by the course's distance. Faced from the start of range early ones break; later the RIFLE leaves about a third, the MINIGUN, ROCKETS + ARC break them.
- **The locked gate** is the wrong answer in 55 of 100 tricky pairs early, 70 in the middle, 80 later.
- **MEGA BOT:** the owner's model in seven moving parts; the join, the walk, the one cannon, the crush, the warning, the burst; his width is in the rules.
- **THE LASER GATES:** built in code; the gap from the expected army; the outer bots are cut; still, later sliding.
- **Seven sounds** moved from "later" to the game (46 files, 657 KB). `?pod=mega`, `?enemy=laser`, three buttons, the tour, `?stress=combat`.

## The autopilot (200 runs each; `node scripts/botblitz-report.mjs`)
| player | median before | after | 9,999 before | after | red → blue in 2 min before | after (by the army's own guns) |
| --- | --- | --- | --- | --- | --- | --- |
| right 95 % | 5:34 | 7:53 | 18.0 % | 18.5 % | 0 | 4.21 (2.61) |
| right 75 % | 2:01 | 2:29 | 0 | 0 | 0 | 2.81 (1.86) |
| right 55 % | 1:25 | 1:06 | 0 | 0 | 0 | 1.14 (0.76) |
| always + / − | 1:14 | 1:45 | 0 | 0 | 0 | 3.47 (2.73) |
| always × / ÷ | 2:31 | 1:06 | 0 | 0 | 0 | 1.46 (1.46) |

In the first two minutes: 2.23 (95 %) and 1.92 (75 %). The whole-run figure is above the target (2 – 3 and 1 – 2) only by the reds MEGA BOT's cannon turns, which is what he is for.
Rocks shot away: 95 % 2 → 13 %, 75 % 3 → 24 %. Laser gates, the 75 % player: 46 % passed clean, the middle cost 0 before 1:30 and 4.5 % after 2:30, the worst 17 %. MEGA BOT: 1.7 a run (75 %), 6.6 (95 %).

## Speed
390 × 844 at 3x, the processor slowed 4 times, the real compositor: the combat scene in zones 1 + 2, MEGA BOT in it in both, his whole 8 s from the first frame (join, fight, burst) in both, a laser gate that cuts 60 bots in zone 2:
60 fps, p50 16.7, p95 16.8 ms, no frame over 20 ms in any of them. (That machine is not an iPhone: `?fps=1` on the owner's is the proof.)

## The mix
No clipped sample; the way out peaks at −6.6 dBFS, after the site's limiter with the slider full −3.9. A warning stands 5.4 dB over the rest at the worst, 13.4 in the middle.

## The fresh-eyes review + its one fix round
Fixed: a gate that turned blue looked WHITE for a third of a second (now 0.07 s, then blue) · the bots a laser took could not be told from the rest (now red, with the number they cost at the beam) · the gap's chevrons pointed at the
player · the lit red gate bleached to pink · the gate not taken lit up again as it went · a rolling rock near the camera had a black patch on top and its number hung off it (both from P2) · the flash hid a rock's chunks.
Left: on Mars the ring that drains round MEGA BOT is pale on the pale causeway (the bar by the count says the same).

## Calls made without asking
- The laser cuts as it reaches the army's FLANKS, not its first bot, and its beams go out: otherwise bots walk through a beam unharmed.
- After his pod the course puts a big − that MEGA BOT alone can turn, against a ÷ 2 (when the pod was not his, an ordinary pair).
- The minigun's ten seconds keep running underneath him; another special that is shot open while he stands is not picked up.
- While a pair is lit his cannon ends under the numbers, so its beam is short there.
- MEGA BOT comes at ~1:17 first (the rule was "none before about 1:00"), then about every 55 s.
- The sound limit in the tests went from 620 to 700 KB and the wired files from 39 to 46: the seven files are the change.

## Not tested
No real iPhone. Nobody has HEARD the seven new sounds in play. The autopilot is not a person: whether a red that turns feels earned is the owner's to say.

## Real or placeholder
Real: everything above. Placeholders, as before: YOUR TABLE + SHARE on the end card, the enemies' names.

## Tests
The three BOT BLITZ files (engine, lab, sound) 71 / 71, on one slowed-down core too: replay + hash with MEGA BOT and the laser gates in the runs. The whole unit suite and the smoke test (44 / 44) green; the page in Chromium + WebKit; the
mix proof green. The harbor suite was not run: nothing in the city changed.

## The cloud's red + its cause
Run 51588436088 (4ee0daa1): eight jobs green, one red: `daily-module.test.mjs` "EVERYONE ON SCORES", nothing of BOT BLITZ. The test made a player "3 off" with `(target + 3) % 1000`; its daily secret is made anew each run, and when the
target came out at 997 – 999 the guess wrapped to 0 – 2: 3 points in place of 997. Reproduced with a target of 998 (the old test red, the new one green). Now `kit/off-by.mjs` steps up or down, never round, in both suites that did it
(`progression.test.mjs` too); `tests/off-by.test.mjs` proves it at all 1,000 targets. Running the
suite again found its twin from the same random secret: "a word with none of the two passwords' letters" does not exist on 7 days in 1,000 (they use up the vowels), and the test then sent `undefined`; `missOf` takes any other wrong word
(also in `e2e-password.mjs`, `daily-tickets.mjs`). The server suites the red had kept from running were run locally, in the cloud's order.
**A third false red, in the unit suite here:** the one-run lock's guard named a timing run of another session that was only WAITING for this suite (it writes its pid first, then waits). `run-lock.mjs#timingBeside` tells the two apart; a
timing run that really holds the machine is still red by name (tests/run-lock.test.mjs).
