# THE HOTFIX PASS (Dec 26, 2026)

Ten small fixes, no new feature, no rules change (RE-PUBLISH: NO), no look change but the game's pop-up (its room is kept from the first frame).

| # | what was wrong | now | before → after |
| --- | --- | --- | --- |
| 1 | BORDERLINE made a new sound player on every open; the old ones kept listening | one player for the page (`sfx.js#pageSfx`) | ten visits: 10 sets of listeners → 1 |
| 2 | BREACH's own AudioContext could wake after its close (the page coming back) | asleep from the close to the next opening (`tones.js#open`) | awake after the close → asleep |
| 3 | PLAY NOW jumped when THE BOARD's rows landed | the pop-up opens at its full height; the rows, the YOU line and every message land in room kept for them | up to about 290 px → 0 px (every game × 390 / 402 / 430) |
| 4 | a solo start fetched a lobby song nobody hears | skipped; the city's own station plays through the walk | the table below |
| 5 | the service worker's cap (700 files) let go of the boot files first | it never lets go of what the site opens with | after 760 more files: 0 of 353 kept, offline no city → 353 of 353, the city opens |
| 6 | the album threw its live scenes away without closing them | kept, and destroyed at the close, a redraw, a late arrival | |
| 7 | `assets/breach/off.webp` | the same pixels from the render at quality 84 (`br_pack.py oq`) | 821 → 383 KB |
| 8 | the log prune + the old nodes' sweep ran only when an error was kept | `/api/daily today` asks too, never waited on (`api/_lib/housekeeping.js`); the same windows, the same deletes | |
| 9 | the repo's size test watched docs/ + screenshots/ (+ raw art, + 2 MB) | any new file over 500 KB anywhere fails; 145 files are today's list | |
| 10 | RULES REFUSED update rooms/* {ocnext, bl} | the big wipe had stopped asking for `bl` in 43de9486 (live since 2:27 AM that day). What was left: PLAY AGAIN asked to delete `bl/{run}` in rooms that never played BORDERLINE, and one refused `bl` path could take the other games' clean-up down | 0 refused writes on the repo's rules and on the published ones |

## The lobby songs (a cold phone on 4G, the first 25 s from PLAY NOW)
Which song (and whether it is the one the city already plays) differs by run: three runs before, one after.

| | lobby songs before, MB | after | every sound file before, MB | after |
| --- | --- | --- | --- | --- |
| JAYWALK | 0 · 1.92 · 0 | 0 | 2.25 · 5.61 · 4.76 | 3.71 |
| HIGH RISE | 1.92 · 3.17 · 1.96 | 0 | 3.65 · 9.11 · 6.19 | 2.99 |
| FREEFALL | 3.05 · 0 · 1.96 | 0 | 7.16 · 4.83 · 5.08 | 5.46 |
| SIDEWAYS | 5.60 · 3.17 · 5.60 | 0 | 10.76 · 5.28 · 9.66 | 2.13 |
| PRISM DROP | 0 · 5.60 · 0 | 0 | 1.70 · 10.56 · 4.52 | 3.36 |
| OVERCLOCK | 3.44 · 0 · 2.26 | 0 | 8.53 · 4.60 · 7.99 | 3.23 |
| BORDERLINE | 0 · 0 · 2.62 | 0 | 4.66 · 6.09 · 7.46 | 2.58 |

The longest hole in the music on the walk: 0 ms, before and after. A room with friends, a friend who joins later: the same song as before.

## Named calls
- BREACH is night only (the owner's rule), so its picture has no day look to compare; it was compared at phone size, brightened too, and with each of the six keys lit.
- On a screen as short as 390 × 844 the pop-up now opens at its full height at once and scrolls inside for the games with more buttons; the first button is always in view.
- The size line for a new file is 500 KB, songs included: a pass that adds a song adds a row with its reason.
- BORDERLINE's LAST match stays in the room one start longer, like every other game's: a late result still finds its picks.

## Two suites that are red on this PC by nature (the same on the old code)
- `tap-music.mjs` in WebKit: Playwright's WebKit on Windows has no Web Audio (docs/audio.md); its Chromium half: 102 ms from the tap to the music.
- `e2e-lobbysong.mjs` waits for City 1.0's menu music, deleted Nov 5; it has not run since (deleted Dec 26 by COAST CLEAR ANY TIME). `solo-songs.mjs --only friends` holds today's rule (the room's queue, a late friend hears the song).

## Two reds found on the way, fixed (BORDERLINE's daily)
`e2e-borderline-daily`: "question 16: the pieces main,ak,hi,ne, not ne". A phone that stands still for 0.4 to 1 s just as the map goes on to the next state starts the fade late, and it ran into the question: the other
pieces of the map stood there at about 40 %. (A longer stall moves the run's clock; a shorter one ends in time.) As the question begins its pieces are done now, like the camera's walk (`stage.js#began`). The new `froze`
section stalls the page there on purpose: red before, green after.

"a tap shows all at once: 8, then 19": after a refresh START goes on with the question that is open, and for a third of a second it fades out ON TOP of the answers, still taking taps; one landed there and the question
ran out. A probe caught it (`pointerdown` on `bl-start`, 4 of 9 tries). On its way out the opener, like the end card, takes no tap now (`css/borderline.css`).

## The first cloud run (9dc26941): two red checks of the city suite, both the test's own fault

The full city suite had not run since Dec 23. Nothing on the site was wrong; no limit was changed.
- **GLOWS + TUBES ("2 overflowing")**: the GLITCH glow draws the name twice more in colour (::before / ::after) and those two jump 3 px aside about
  7 % of the time (32 of 469 frames measured, both GLITCH names, no other). The test counted that as a name too wide. The two ghosts are now out of
  the measure, like the glints: 0 of 720 frames.
- **LIVE + THE LATE JOINER ("199936 / 199925 / 199920 ms")**: this check runs on the real clock and read the three phones in the second one song hands
  over to the next: the timeline 0.6 s into the new song, all three phones together on the last of the old one. It now reads well inside a song, with
  every phone on the timeline's own song (at most 60 s of waiting; then it judges as before).

## The second cloud run (a6e763f7): one red, a race in the test ("the owner radio + back in the room")

Audio + perf were green; lobbyfix's `playercard`, green an hour before on the same site code, timed out. The test makes the phone the owner, empties the
tab's memory (sessionStorage), then reloads. The old page's first "do I have a radio?" (2.5 s after the boot) was still on its way: its NO landed after
the clear, and the new page believed it. Proven: an old page that writes its NO as it goes = the cloud's exact message with the old lines, green with the
new ones. `kit.mjs#reloadFresh` empties the memory as the NEW page starts, when the old one can write nothing more; all nine places of the city suite that
cleared + reloaded use it. Players: nothing to fix (a crew switch and a restored profile both ask again).
Here, on the fixed tests: radio, crew, water, playercard, radiorest 101 / 101; vault 63 / 63; partysync 9 / 9, also with the CPU slowed four times.

## The cloud
Run 1 (9dc26941): the tests workflow all green, the city suite 13 of 15 jobs. Run 2 (a6e763f7): the tests workflow all green, the city suite 14 of 15.
At most two cloud runs a pass: the last test fix is pushed WITHOUT a tag, and a third run is the owner's call. What is live is a6e763f7's site.
Run 3 (Ben said run it; started by hand on main at 3cf1e423, nothing deployed): 51974481550, green, all 15 jobs of the city suite.
