# SIDEWAYS U10 — TUNNEL CITY (Dec 29 2026)

LOOK, SOUND ORDER + TEXTS ONLY. RE-PUBLISH: NO. LOG_V stays 15; no rule, server rule, board or daily change. The standing text: docs/sideways.md "THE TUNNEL CITY" and "U10". The owner's decisions: docs/games/plan.md.

## What was built
1. **Two small things.** NUCLEAR by day flows from the very first run on (the first gear's painted sky and its flow map belong to the opening, 1.5 s at the most). The night's snowfield is 15 % darker.
2. **The city.** The cut-away tunnel is gone: the road floats high through a dense neon city, the same by day and by night. One block a tower on the world's own grid, lit windows, roof edges in a pair of colours that changes at every GEAR UP, streets glowing far below, a skyline of small lights.
3. **The mouth.** One big neon ring round a dark opening; the sides go black for half a second, then the city switches on from near to far. The road, the cars, the gems and the signals never go dark.
4. **NUCLEAR in the city:** its lights swell from the car outward, at 10, 20 and 30.
5. **Corner 120:** the city starts at stage 13 (it was 16, corner 154). END OF THE LINE moved with it, for new runs only.
6. **WHAT'S NEW**, one card with five lines; the test link `?district=mouth`; TUNNEL CITY said at the mouth; a softer echo.

## Calls made
- **The colours keep 18° from the barriers, not 15:** two pairs at 15° and 17° from the cyan barrier looked like the same cyan on the screen. The barriers of BOTH looks count, by night and by day: it is one city, so its colours are the same in both.
- **No orange and no gold on the roofs:** dimmed, both read as brown (the fresh eyes). Those two pairs keep them on the rings; their roofs wear the pair's other colour, whole and light. The streets do the same for orange and lime, as ordered.
- **More on the roofs than ordered:** landing pads, skylights, sunken courts, and on about half of them a smaller block with a lit wall, a fan or two vents. With one flat box the lower part of the screen still looked like "boxes with outlines".
- **Everything beyond the ring goes dark as you come near** (the storm's sky too). A dark opening alone looked like a hoop lying on the road.
- **The mouth stands 14 m further from the bridge,** so that the bridge's gate has gone by when the ring fills the screen. No street lamp stands right before it.
- **The word THE TUNNEL CITY stays in GEAR UP's place,** as for every zone. The rings and the signs give way to it.
- **The towers stand up to 2 m off their grid place,** so that no row looks ruled. Never less than a street between two rows.
- **The city's sky and its streets are programs of their own.** Written into the other zones' shaders they made every OTHER zone 27 to 40 % dearer for the graphics chip, at a steady 60 fps on this PC: only the chip's own clock showed it.
- **The voice waits 0.8 s at the most** at the mouth, then TUNNEL CITY is not said. A run that starts inside says nothing.
- **The echo** is 3.4 dB softer.
- **`district=mouth`** starts two corners before the bridge on a copy of the stage table; the real one never changes.
- A run driven before this went live but judged after it counts with the new corner 120.

## Traps found
- An `if (uniform)` round a big piece of a shader is not free: the chip can work out both sides. Measure the GPU's own time in the zones you did NOT touch.
- The dark behind the ring ended one step before the black began: for three frames the sunset stood inside the tunnel. A recording at full speed, frame by frame, found it; still pictures did not.
- A closure in a function called for every tower made 6 KB of garbage a second.
- A step of the city's own data in the engine's folder (`scenery.js`) may hold no fractions: the towers live in `world.js`.

## The eyes
- **The judge** (a helper who did not build it, at 1 h 40): the city passes, clearly better than the target picture. His three complaints (the way up to the mouth, empty roofs, the skyline's foot) were fixed.
- **FRESH EYES** (another helper, 26 pictures + 2 clips, today's live game beside the new one): yes to a big, dense city, to lit windows, to the road first and every gap in time, to the same city by day, to everything outside as before. Two wrong answers, both fixed: the storm's sky came back for three frames at the crossing; the gold and the orange roofs were brown. Also done: no street lamp in the black, fans and vents on the roof boxes.
- Found by hand afterwards: after a crash the camera falls back as far as 53 m, and the city ended one row short behind the OUT card. Two more rows behind the car, and a check that counts them.
- Taste, left: the skyline does not drift in long turns; NUCLEAR's surge is clear beside a normal run but modest alone; the stage's name stands over the ring for a moment.

## THE LINES (4x CPU, 390 x 844 at 3x)
| | the line | U9 | now, in the city |
| --- | --- | --- | --- |
| code | 970 KB | 951 | 970 (969.7) |
| draw calls, night / day | 52 / 45 | 46 (box 48) / 29 | 40 (box 42) / 23 (24); through the mouth with NUCLEAR and a chase 44 / 28 |
| our own garbage | 4 KB a second | 3 | 2.4 / 3.3 |
| three.js' own | 72 / 48 | | 51.7 / 28.9 |
| NO LEAK | 1 MB in 20 s | | 0.68 to 0.74 |
| frames | 60 fps | 60 | 59.9; none over 20 ms, also with NUCLEAR, a chase and every sound, and in the clear |
| the mouth, four drives | none over 20 ms | | 780 frames each, the longest 17 ms; nothing compiled, nothing loaded |
| the chip's own time a frame, the middle one | | 1.74 / 1.48 ms (its tunnel) | 1.97 / 1.62 ms: 13 % and 9 % more, far under a frame's 16.7. The other zones: 2 to 5 % more, 0.03 to 0.1 ms |
| the towers | 640 blocks | | 235 to 252 on a phone, 394 at 1440 x 900 |
| sound files | 560 / 760 KB | 344 / 697 | untouched |

## Reds met, and their causes
- The rain was not gone on the frame after the mouth: it asked the stage, not the crossing.
- The day's and the night's city wore different pairs: the barriers of one look only were counted.
- The other zones cost the chip up to 40 % more: the city's code sat inside their shaders.
- Old checks that pinned the walls, the portal's rock, the tunnel's headlights by day, the clouds in the tunnel, the lamps: rewritten for the city, none dropped.
- The lab's `cover` section (the score over the road; no pass had run it since U3): it called the score opaque over 50 %, but since U3 a faded score stands at 65 %, so every covered frame counted. It asks for the middle of the fade now.

## Tests
All on the final code.
- `sideways-lab`: fx 63 of 63, speed + alloc 28, traffic + chase 63, streak + marks + sky 157, sound + coming back 77, load + a rebuilt picture context 27, the first run 6. Glow and the night colours green up to my own time limit; the score over the road (`cover`) 32.
- `sideways-weather`: tunnel + sound 64, change 24, look + fair + moment + lights 174, play 37. `sideways-v13` 132, `sideways-cards` 265, `sideways-ears` 38.
- `e2e-sideways` 34 and one match with rivals after the last fix, `e2e-sideways-daily` 32, the smoke test 48.
- The share picture out of the city by night and by day; the mouth frame by frame, night, day and reduced motion: by eye.
- The replay: 125 whole bot runs on U9's code and on this one, a million ticks, the same to the last one.

## NOT TESTED
- A real phone: Ben's eyes and hands.
- As the order says: no season runs, no full matrix, no eight-phone match.
- Safari's own frame rate (WebKit on this PC draws in software).

## OPEN FOR BEN
- Taste: does Ben want the skyline to drift, the surge stronger?
- The so-close line on the OUT card says "FROM THE TUNNEL"; the place is called THE TUNNEL CITY. Left as it is: the shorter words read faster there.

## For the next pass
- The city's look is in one place: `world.js` (CITY, CITY_INK, CITY_WIN, CITY_F) and `districts.js` (TUNNEL_LIGHTS, CITY_ROOF, CITY_STREET, MOUTH, SURGE).
- Measure the chip's own time after every shader change, in the zones that were not touched too.
- The code line stands at 970 of 970 KB: a next pass must take something out before it puts something in.
