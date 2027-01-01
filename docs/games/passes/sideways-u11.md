# SIDEWAYS U11 — NUCLEAR, THE REAL MOMENT + THE LAST FIXES (Dec 31 2026)

LOOK + TEXTS ONLY. RE-PUBLISH: NO. LOG_V stays 15; no rule, server rule, board or daily change. The standing text: docs/sideways.md "U11". The owner's decisions: docs/games/plan.md. **After this pass SIDEWAYS is finished: only real bugs.**

## What was built
1. **Two bugs.** The pink flash on the start screen; the city lost when the picture is rebuilt (+ a reloaded daily, a late watcher).
2. **NUCLEAR** (`js/games/sideways/nuke.js`): a dark beat, a wall of light from the car to the horizon, the whole world violet for 4.5 s, `night-1` swirling in every zone. Two walls at 20, a gold one and 6 s at 30.
3. **The small things.** GOT IT has PLAY AGAIN's corners; END OF THE LINE says "past corner 120"; HOW TO PLAY names clean jumps and escapes; the share picture takes its own place; WHAT'S NEW says GO NUCLEAR.
4. **The overdue tests** (below).

## Calls made
- **The wall is one straight line across the SCREEN**, not across the world: a line in the world leans and bends with the road, and it reaches the horizon at another moment on every phone.
- **The ring round the car stays:** beside the wall it says where it began.
- **The edge lines and the barriers change quicker than the world** as it melts (`swRim`): half one colour, half the other is a grey, and the road's edge must stay clear.
- **HOW TO PLAY's HOT STREAK line is 74 characters,** over the 52 its neighbours keep: the owner's own text. It takes three rows at 375 px, nothing is cut.
- **A car that scrapes the barrier before it falls loses its streak first:** then the moment goes with the flames (0.4 s). Otherwise it stands through the crash.
- **The moment's clock stands while the game is paused,** through 3, 2, 1 as well.
- **Old pass tags and history left the code's comments:** the code line had 0.3 KB to give. No rule and no trap went.

## Two more bugs found on the way, fixed
- The daily's `adopt` was hidden by the match's: one object, the same name twice.
- A page younger than its match (`performance.now()` under the match's start) showed no rival to a watcher.

## Traps found
- `addUpdateRange` after a `needsUpdate` with no range: the range wins, the rest of the buffer never goes up.
- **A bare `new THREE.Vector4()` has w = 1.** The neutral set of the moment's uniforms (the towers under the road) had the dark beat in its w: every night tower stood nearly black, all the time. Found by the fresh eyes, old beside new; now every zone is the old picture to the pixel outside the moment.
- Full colours in the edge lines and the tubes burn to white over the barrier's own light: they are kept low there.
- A speed run beside another pass's tests went red (12 late frames); alone, twice, none. The lab's `speed` is no timing run by itself: look at the PC first.

## The fresh eyes
One helper who built nothing saw two silent clips of 10 s, day fog and clear night, and was told only to watch the car. He named it by himself in both: "everything went dark … a bar of light wiped the whole world into neon purple". Then he took the shots (`Downloads\NEON\sideways-shots\U11\`) and answered yes or no:
- every car, light, gem, arrow, gap seen: yes, but for a car that stands behind the word for a moment (today's places for the words: left)
- the road's edge always clear: yes (after `swRim`)
- brown, grey, flat: the gap went brown as it melted and the foam at the piers' feet was grey: **both fixed**. A jump's ramp and arrows keep the zone's own colour: they are a signal, left so
- flicker, pop, violet left over: no
- as good as the target: by day yes; by night the towers were flat and dark: **fixed** (the bare Vector4 above), now violet with their windows
- outside it the same: the night's towers were not: **fixed**, then every zone by day and night laid over the old code's frame: the same

## The overdue tests
- `sideways-cross` (Node, Chromium, WebKit; gems; to the city): 22 / 22, nothing skipped
- `e2e-sideways-rematch`: 26 / 26 · `e2e-steer-touch` (real touches in WebKit): 41 / 41
- `sideways-sitting` (15 PLAY AGAINs on one page, night + day, three of them through the mouth): 26 / 26
- `sideways-uploads`: 3.3 KB a frame by night, 2.5 by day; the most 51 KB in one frame, nothing whole in a run
- the eight-phone match: NOT TESTED (last run in U7)

## THE LINES (4x CPU, 390 x 844 at 3x)
| | the line | U10, in the city | now, in the city | inside the moment, with a chase |
| --- | --- | --- | --- | --- |
| code | 970 KB | 969.7 | 969.6 | |
| draw calls, night / day | 52 / 45 | 40 (box 42) / 23 (24) | 40 (box 42) / 23 (24) | 42 / 31, in the city 43 / 26 |
| our own garbage | 4 KB a second | 2.4 / 3.3 | 2.1 / 3.1 | |
| three.js' own | 72 / 48 | 51.7 / 28.9 | 51.5 / 29.5 | |
| NO LEAK | 1 MB in 20 s | 0.68 to 0.74 | 0.67 to 0.72 | 0.76 to 0.87 in 30 s |
| frames | 60 fps | 59.9 | 59.9, 0 of 1171 over 20 ms | 59.9, 0 of 1770 over 20 ms: fog by day, clear by night, the city by both |
| sound files | 560 / 760 KB | 344 / 697 | untouched | |

The chip's own time a frame, OUTSIDE the moment, against 373c99ed: clear night +0.6 %, fog day −1.0 %, clear day −1.6 %, snow night −0.5 %, storm day −0.4 %, city night 0.0 %. Inside it: night 3.6 ms (2.8 outside), fog day 3.8 (3.1), city night 3.6 (3.0), far under a frame's 16.7.

## The reds + their causes
- THE PER-GAME BUDGET (970.1 KB): old history out of the comments.
- The moment ran on through a pause: its clock stands now.
- `sideways-lab` FX SPEED (4 of 1961 frames late) with four browsers at once: its timed sections were no timing run. They take the machine for themselves now; alone 0 of 1964.
- `sideways-lab` NUCLEAR day storm: a late frame made the melt's step 0.12 a frame. The step is measured on the moment's own clock now, with the same bound.

## The tests on the final code (after the rebase on d72d1760)
Unit 5131 / 0 (the changed files also on one core: 115 / 0) · `sideways-nuclear` 211 · `sideways-u11` 94 · `sideways-sitting` 26 · `sideways-lab` sky, load, gl, streak 196; fx 63; speed + alloc 28; traffic + chase 63 · `sideways-weather`, one cell a zone and look, 220 + moment, tunnel, change 86 · `sideways-cards` 265 · `e2e-sideways` 34 · `e2e-sideways-daily` 32 · the match with rivals 68 · the smoke test 52 · `server.test` 122. NOT TESTED: the eight-phone match; the sizes other than 390 x 844 in `sideways-weather`; a real iPhone.
(The cards, the daily, the rematch, the match, `cross`, touches, traffic + chase ran just before the night towers' and the foam's colour fix: no line of theirs changed after.)

## OPEN FOR BEN
Nothing.
