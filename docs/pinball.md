# PINBALL (no name yet; the folder label is never shown on a screen)

A pinball table, iPhone upright, two flippers, three balls. Ben's decisions: `docs/games/plan.md` "PINBALL". **State: P2, CALM THE BALL + FREE THE ALIEN: still gray, no art; the whole game's rules are in: clamps, beam, two balls, jackpots, he flies off.** The lab only
(/pinball-lab: noindex, linked from nowhere, no Firebase, no /api, nothing counts). Not in config.js, metas.js, the city, the dailies or the database.
Passes: `docs/games/passes/pinball-p1.md` (the feel test) · `docs/games/passes/pinball-p2.md` (the calmer bounce, the alien's story, the announcer). Ben's rule: fun is proven in gray BEFORE any art; no fun after one round of fixes = it stops.

## THE ENGINE (`js/games/pinball/engine.js`, pure, whole numbers, 480 steps a second)
- `createGame(seed, { practice, bounce, show })` → `press(g, 'l' | 'r', 1 | 0)` · `plunge(g, 1 | 0 | null)` (null = put back without a throw) → `step(g)`; `replay({ seed, log, bounce })`, `stateHash(g)`; `g.ev` = what a step tells the view and the ears (`EV`).
- Places in 1/1000 mm with a finer rest (`num.js#FINE`), speeds in µm a second, angles in 1/1024 degree from a stored table. No Math.sin, no random, no clock. The dice (a kick's stray, the lit lane) hang on the seed.
- **THE LOG**: `[step, code]`: L l R r = a side down, up · P p x = the plunger pulled, let go, put back. Seed + log = the same game, in every browser.
- **NEVER THROUGH**: a step is cut into 1 to 8 parts by the ball's speed, 16 near a turning flipper: at most 1 mm a part. After a part the ball is pushed out of the nearest thing, five times at most.
- **LAYERS**: floor, left ramp, right ramp, rail, held. A ball meets only its own layer's walls. Over a ramp's mouth going up = the ramp's layer; back over it = the floor again. On a rail it is a distance and a speed along a line.
- **A FLIPPER** is a turning body: 52 degrees in 35 ms, speeding up evenly, 60 ms down. What it gives the ball is its own speed at that place: 0.25 of the way out 0.75 m/s, half 1.6, the tip 2.9 (a hit in the middle of the stroke). Held up, a ball comes to rest on it.
- **EACH BALL IS ITS OWN** (P2): `b.ph` (on the plunger, pulled, in play, waiting to come back), its own save, stuck clock and loss; `g.phase` is only what the balls add up to (`sync`). `b.hk` = who holds it (beam, hole, super jackpot, ship). Never more than two balls. Only the last one lost ends the turn.
- **TWO BALLS MEET** (`meet`): looked at along the whole way both went in the step, equal weight, 80 % kept (soft touches keep nothing), then both are pushed apart and out of the walls in turn. Height counts: a ball under 27 mm up a ramp touches one on the floor. Two on one rail stay a ball apart; one that would come off a rail onto another waits. Order: ball 1, ball 2, then the meeting, always.
- TRAP: a ball that lies on a ball that lies on a flipper is held too (`soft` is shared), or it gets the push for stuck balls.
- TRAP: near the tip a ball that LIES on the flipper slides off before the stroke ends: the strongest aimed shots leave it at half to two thirds of its length, the last 15 mm get weaker (the shot map shows it).
- TRAP: "it lies still" needs two things that hold it from different sides; one touch of a raised flipper froze the ball on the slope.
- TRAP: what happens between two steps (the plunger) is told by the NEXT step (`g.next`), or its sound is lost.

## THE NUMBERS (`tuning.js`)
Every number to tune: lengths mm, speeds m/s, times s. A change = `node scripts/pinball-proof.mjs --golden` writes `tests/fixtures/pinball-golden.json` again, on purpose; a change of the rules or the table = a new `BEST` + `RULES` in `lab.js`.
- `flare` = the smooth guides at the lanes' mouths: a ball that meets one beside its middle is led on with 90 % of its speed. With plain metal the loops rattled and no shot went in.
- `LOOP.out`: coming down a loop everything over 1.25 m/s is braked softly. `RAIL.most` the same for the rails (0.8).
- `PLUNGE.throws`: the three top lanes lie between 1.27 and 1.36 m/s; each has its own flat piece of the curve, or nobody could hit one.

## THE BOUNCE (`tuning.js#BOUNCES`, P2)
P1's table kept 50 to 70 % of a ball's speed at a wall, so a ball could ring among the bumpers for a minute and a half. Two settings on the start screen, each with its own best score: **CALM** (the first choice) and **CALMEST** (deader metal, targets, slingshots and still flippers). Rubber never goes under 0.5.
- A bumper tires: 15 % weaker with every hit, never under 30 %, fresh again once the ball is below y42 (`TIRE`, `b.tired`). The hit still counts when the kick adds nothing.
- The gates under the top lanes let a ball down, never up (`LANEGATE`).
- A tap softer than 0.5 m/s is silent.

## THE TABLE (`table.js`)
One file makes the walls the ball hits (`WALLS`, in a grid: `GRID`) and the shapes you see (`SHAPES`: id, form, material, base and top height, layer). A look can change without moving a wall. Places in percent, top left = 0, 0; the lower half is a mirror image about x46.5.
`MOUTH` the four shots' mouths · `SHOTS` the order they light in · `PIVOT` · `TOPLANES` · `RAIL_LINES` (places with their height) · `see` = how or whether it is drawn.

`POCKET` the beam's place behind the front face (the face is a lid: `lid: 1`) · `HOLE` the bunker · `SPINNER` · `BANK` the three targets · `CLAMPS_AT`.

## THE GAME (`engine.js`: `g.mode`, `needs(g)` = which arrows are lit)
1. **CLAMPS**: left ramp = the left clamp, right ramp = the right one, all three drop targets = the front one. Ship 1: one hit each. Ship 2 and later: two (cracked, then cut). Every shot still needed is lit. A needed shot 5,000, another made shot 1,000. The targets come up again once their clamp is hit and no ball is within 20 mm. The laser fires in the very step of the shot.
2. **BEAM**: all three cut = the face sinks, the pocket is open. A ball in it is held and lifted into the ship, 1.2 s (`LIFT`).
3. **JACKS**: two balls come back, 0.8 s apart: one to the left flipper, one to the right. 15 s long every lost ball comes back. Ramps and loops are jackpots: 10,000, 15,000, 20,000.
4. **SUPER**: after the third the beam is open again: 50,000 and he is free (`ESCAPE`): the dome opens, the ship flies off, the next one lands, the held ball comes back gently.
5. Only one ball left before that: the front clamp locks again, ANY ONE target cuts it, then the beam gives two balls again.
Clamps cut, targets down and an open beam carry over to the next ball. **The bunker hole**: 1,500, holds the ball 1 s, makes the left kickback ready again once a ball, kicks out to the right flipper. **The spinner** in the right loop: 100 a turn, on the way up only.
Target and top lane 500, bumper 100, slingshot 10, skill shot 2,000 (`PTS`). BALL SAVED once a ball (20 s + 2), the left kickback once a game. Each top lane counts once a visit. A ball that lies still where no flipper reaches it: a push after 3 s, back to the plunger after 3 more.

## THE FINGERS (`controls.js`)
Left half, right half, a finger keeps its side, a side falls with its last finger, the plunger's finger never flips. Every press goes into a queue with its own touch time (`lab.js#feed`); a tap lasts at least 10 steps (21 ms), so the quickest one still moves the flipper.
- TRAP: after one long picture a browser draws BEFORE it hands over the touches that waited. Caught up in one go they all came at once; `soft` spreads it over six pictures, and each finds its own time.
- TRAP: after play WebKit sometimes sends no `click` for a tap. Every button here acts on its own press + lift (`onPress`).

## THE VIEW (`view.js`, `look.js`)
three.js 0.160, one fixed camera (`CAMERA`: Ben's numbers). `layout` + `spotOf` are pure: how the 390 x 844 picture lies on any screen; with Safari's bars it is the same camera, smaller. Never resized while a ball moves. 78 draws with two balls, 13,700 triangles, no textures but the words on the floor (one canvas each, drawn before the start), no lights that move.
- **A BALL IS NEVER COVERED**: both are drawn after everything but the rails (`renderOrder` 4.5, no depth question asked). The words lie on the floor under them (1.6).
- **ONLY THE CLAMPS ARE YELLOW.** White arrow = shoot here. Cyan = the beam. Green = the alien and his laser.
- `hear(ev)` = what the view learns from a step (laser, clamp, words, ship); `draw(g, dt)` eases toward the game's state, so a picture is right even when it missed the event.
- TRAP: a fade in the numbers' line cost 184 ms when it ended (the strip over the 3D picture was painted again). The steel balls switch at once and keep a layer of their own.

## THE SOUNDS (`sfx.js`, `ears.js`, `mix.js`)
50 files, all 51 of Ben's picks (two share a file), packed by `scripts/build-pinball-sounds.py` from Downloads\NEON\pinball-sounds (781 KB, none over 64 KB). `ears.js` hears the game step by step; `mix.js` has every level. The flippers' sound is asked for in the touch's own event (`lab.js`), never in `ears.js`. Louder with the hit's speed, a small stray of the pitch, two very quiet rolls that stop with the ball.
**THE ANNOUNCER** (ON / OFF on the start screen and in the LAB, kept on the phone): one word at a time, a bigger word waits for a smaller one to end, everything else dips under him (`mix.js#BIG`, `AFTER`). The alien makes a sound at most every 6 s (`ALIEN_EVERY`).

## THE LAB (`lab.js`)
`?seed=word` · `?fps=1` · `?sound=0` · `?auto=masher|aimer` (a bot plays) · `?practice=1` · `?bounce=calm|calmest` · `?talk=0` · `?show=clamps|beam|two|jackpot|super|escape` (practice, right at that moment; the same six buttons in the panel). The panel (start + end only): the six moments, the last 20 games, COPY MY RUNS (score, bounce, clamps, beams, jackpots, ships freed). localStorage `pn:`. `window.__pn` = the tests' door.

## THE PROOF (`node scripts/pinball-proof.mjs`)
`--only map` the shot map · `still` a ball laid down every 10 mm, with the beam shut and open · `games --who masher|aimer --games 300 --bounce calm|calmest` (the aimer's 300 take 5 minutes; also: two balls never inside each other) · `hash` the 10 golden games, each with two balls in it.
**The bots are not people**: the aimer looks ahead in a copy of the game and is late or early by up to 30 ms. It proves that a shot can be made, not that it feels right.

## THE TESTS
`tests/pinball-engine.test.mjs` · `tests/pinball-lab.test.mjs` · `tests/pinball-sounds.test.mjs` · in a browser `node tests/integration/pinball-lab.mjs "<chrome>" --base http://localhost:<port> --touch --hash --wk` (real fingers in Chromium + WebKit) · `--shots <folder>` · `--speed`.
WebKit's test protocol can't lift one finger while another stays down: that one case runs in Chromium and in the unit test only. The speed test plays a recorded game with two balls: a bot thinking in the page costs more than the game.
