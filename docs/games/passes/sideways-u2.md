# SIDEWAYS U2 — THE NEW CARS, COMIC BEAMS, THE 3D GEM, ONE STARRY NIGHT (Dec 27 2026)

LOOK ONLY. RE-PUBLISH: NO. LOG_V stays 15; no rule, server, board or daily change. The standing text: docs/sideways.md "U2". The owner's decisions: docs/games/plan.md.

## What was built
1. **The test switches + the gem.** `car`, `chaseon`, `sky` work on /sideways-play (never in a run that counts). The gem = a cut stone: six big sides, flat tones, a turn you see.
2. **The new player car** (`car-e.glb`): one mesh, one draw, its outline inside it; for the player, the rivals, the title, the crash, the share picture, the daily. `?car=old` = the old one (until U3).
3. **The new cop** (`cop.glb`): black and white by day and night, a pale edge, his own light on the road under the cars.
4. **The comic beams:** crisp cones that point where the nose points. ADD-ON (10:40 pm): the glow under the car = its own paint, half as bright, a third smaller, a soft edge.
5. **One Starry Night**, on `/sideways-play?look=night&sky=starry` only.
6. **Three small fixes:** the day's jump arrows, PERFECT behind the car on a jump, a tidier solo end card.

## Calls made
- The car's body is a little shorter, so that body + outline = the old 5.5 m; 3.0 m wide with the outline. The rules' box did not move.
- The new car's wheels do not roll (one mesh). Its lamps are two round lights on the pods, by night only.
- The flat light on the car uses the sun's own direction. The gem's flat top always has the pale tone.
- The Starry Night's life lasts 2.6 s in all, as in the owner's clip (in 0.25 s, out 0.8 s).
- The rivals are drawn after the fire (their outline would cut it otherwise).
- The cop's spill is wider and softer by day; police.glb stays as his fallback (JAYWALK's own file).
- The day ramp's cream stripes went, so that the chevrons read. HOT / ON FIRE / NUCLEAR / ESCAPED move down with PERFECT; GEAR UP + the district names stay up.
- "1 COP FROM SHAKEDOWN" was shortened like the gems' line. A match's "BEST STREAK n" stays.
- The snow's glitter ends where the new beam ends. The raw-file allow-list is 26 until U3 deletes car.glb.

## Traps found
- An outline hull on a see-through rival covers its own body: body first, depth written, then the hull.
- Colours fixed in the picture do not follow a rival's paint: the wing's pale edge had to be mixed from the paint.
- A light quad pulled to the front of everything paints over the car it belongs to (the cop turned pink by day): a spill belongs on the road, with the depth test on.

## For U3
Delete the old car (`loadOld`, `?car=old`, car.glb; the Nick Ladd credit stays while the pop-up headlights come from it) · the Starry Night in every zone, if the owner says yes.

## Fresh eyes (a helper that built nothing) + what it changed
- The tail light was gone in a deep slide: it goes round the corner now, and the fire starts 0.3 m behind it.
- The chasing cop at night: your tyres' neon was drawn right across him. He hides the glow layer behind him now (`view.js#copOcc`), and the tail lights' streaks lie on the road (0.4 m).
- The gem's palest side looked creamy in the fog: more gold.
- Seen, not changed: the beams reach over the barrier in a deep slide; the faded score over a glowing road edge (the 45 % is the owner's); traffic keeps its soft single beam (not this pass).

## The numbers (the mini PC, 390 x 844 at 3x, 4x CPU)
- Every zone, night + day: 59.9 fps, no frame over 20 ms; draw calls up to 52 by night (the line 52), 35 by day (45). The starry sky starting to move: the worst frame 16.9 ms, the same as without it.
- Code 962 KB (the line 970). The new car 212 KB with its picture (the line 350), the cop 111 KB, the starry sky 111 KB (test link only).
- **RED, not solved here: `sideways-lab --only=speed`, "the heap grew under 3 MB in 20 s".** By night it read 3.26 / 3.32 / 3.21 MB. Measured beside the live code (5bee3918) the same way: the live code
  read 2.68, 3.19 and, by day with the box car, 3.61. After a collection both keep 0.58 MB, and the two make the same amount in all (about 20 MB in 20 s): the check reads
  the heap without a collection, so it lands anywhere on the collector's saw. The test was NOT changed: how it should measure is the owner's call.
- OLD REDS of `sideways-lab` found on the way (red on the live code too, in sections no pass had run since v15), fixed: the effects' drive ended at corner 4 on v15's road (seed 14 → 71: the same
  14 corners, 4 perfects) · the score's size (37 px) and two sound credits were never written into LOAD · GL counted the digits' white while the score was faded over the road: it waits until it is whole.
- THE MEMORY LINE was red (`sideways-lab --only=speed`, "the heap grew under 3 MB in 20 s": 3.26 night, 3.32 night box, the day under it). Looked into, Dec 28: eight drives of this
  build read 2.32 to 3.62 MB (the same page twice: 2.33 and 3.62), with the fire off 2.71 to 3.32, the live code before this pass 2.68, 3.19 and 3.61. After a collection 0.55 to 0.76 MB stays,
  so nothing leaks. The big once-a-frame functions run in the browser's warm-up code for their first 20 to 50 s, and that boxes every decimal. The check reads wherever the collector happens to be.
  THE OWNER, Dec 28: `speed` collects before both readings, the line 1 MB, its name NO LEAK IN PLAY; garbage is `alloc`'s (its lines did not move); the two always run together (docs/testing.md).
