# SIDEWAYS U3 — LIGHTS, DRIFT RIBBONS, TRAFFIC, SMOKE, ROAD COLOURS (Dec 28 2026)

LOOK ONLY. RE-PUBLISH: NO. LOG_V stays 15; no rule, server, board or daily change. The standing text: docs/sideways.md "U3". The owner's decisions: docs/games/plan.md. The moved code comments: docs/games/sideways-notes.md.

## What was built
0. **Room made:** the old car is gone (car.glb, its loader, `?car=old`); about 30 KB of old history comments moved word for word to the notes; the score over the road keeps 65 % everywhere; the `trails` switch went with the trails.
1. **The lights:** your beams start at the lamps and slope down to the road at every angle, and end before the barrier. Every traffic car and the cop has two beams of the same kind (one quad a car), half as bright while it signals. The street lamps' pools are gone.
2. **The drift ribbons** in place of the light trails, the neon tape and the grey tyre marks: one a rear wheel, tapered, in the edges' colours by night, dark by day, orange from HOT, gold from ON FIRE, white for a moment at a PERFECT.
3. **The traffic in your car's style:** two flat steps of light and an outline in every car's own mesh, made at load; four paints; the semi's roof lines, stripe, windscreen; his whole rear red while he brakes. The wrecked cop makes a full roll.
4. **The road's colours by zone and look:** the owner's table; new ULTRAVIOLET and EMBER, ICE's own day stripes, the fog's edges lit at 60 % on the road.
5. **Small fixes:** STREAK stays at 85 %; PERFECT and the callouts stand beside the flames.
6. **The smoke:** at most six comic puffs in two flat tones.

## Calls made
- The street lamps' pools still looked like dirt at 390 px, so they went, as the brief allowed.
- The SUV's roof is painted: black on white it passed for the cop.
- The semi's rear amber corner lights are off WHILE HE BRAKES (they turned the red rear orange); his cab's amber stays.
- The traffic's head lamps are a third weaker by night, so that the tail lights lead.
- A run that starts in CLEAR opens on SUNSET, GOLD RUSH or EMBER; every other zone uses its whole list.
- A callout that does not fit on the roomier side takes the other side or gets smaller.
- After the fresh eyes: the fog's halo weaker and the signals never blown up by it; the cop's light on the road a third smaller by night too; the tunnel's day strips about half as bright (they outshone the road's edge; the test "wide + bright" now says "brighter than the night's, never brighter than the edge"); the storm's day spray a little thinner; the red wash behind your car weaker.

## Traps found
- `paint` means PAINT in JAYWALK's traffic files and OUTLINE in cop.glb: every kind says what a corner is with its own `aT` now (`cars.js#fit`, `#edged`).
- The semi's file has rounded normals: "is this the roof" by the normal needs flat faces first (`toNonIndexed` + `computeVertexNormals`).
- The shared rotation in cars.js keeps ONE order (YXZ): a beam tilts after it turns.
- A made-up line-up for a shot must stay out of the ramp's lane: the jump's arrows glow through a car there (no real car drives there).

## Fresh eyes (a helper that built nothing), two rounds
Every question of the brief ends on the right answer, but: the red + blue glow along the bottom of the screen in a chase reads as a cloud. That is 7B's own signal, not this pass's: OPEN FOR BEN. By day EMBER's pale right edge is the softest of all the pairs in the storm and the tunnel.

## The numbers (the mini PC, 390 x 844 at 3x)
- **Speed at 4x CPU:** 59.9 fps and NO frame over 20 ms (the worst 17 ms) in every zone by night and by day, with the traffic, a chase pinned on and NUCLEAR lit; the same on the hardest road with and without the chase.
- Draw calls up to 50 by night (52 with the box car; the line 52), 35 by day (the line 45).
- Our own garbage 2.7 to 3.0 KB a second by night, 3.0 to 3.6 by day (the line 4); three.js 51.4 / 29.4 (the lines 72 / 48).
- NO LEAK: at most 0.74 MB kept after 20 s (the line 1).
- Code 916 KB, 56 files (the line 970; 962 before the pass). Night contrast of every allowed pair in its zone: 43 or more (the line 32).
- Tests: the unit suite · the solo run 34 · the match with rivals 138 · the daily 32 · v13 44 · the cards 217 · the weather 194 · the lab: traffic, chase, world, load 153, neon 58, fx + glow 120, alloc 8, speed 20 + 20 · smoke 48.
- TWO REDS ON THE WAY, both the tests': one quoted the old shader line of the screen-door (it follows the new one) · the tunnel's NO STROBING counted the light's step between two DRAWN frames, so a 90 ms stall of a busy PC read as a flicker (0.0604): it counts the step in 1/60 s now, the limit unchanged (0.03).

## OPEN FOR BEN
1. In a chase by night the red and blue glow along the BOTTOM of the screen (7B's signal that the cop is close) is now the softest, most cloud-like thing on the road. Keep it, or two hard flat edges in the comic style?
2. The semi's cab keeps its amber lamps while he brakes (the traffic's own rule): next to the all-red rear a stranger may read them as a turn signal. Off while braking?
3. The cop fades in far up the road, right behind the score, and looks speckled there for half a second. Let him appear a little later, below the score?
4. By day EMBER's pale yellow right edge is the softest of the pairs in the storm and the tunnel. A stronger yellow there?
