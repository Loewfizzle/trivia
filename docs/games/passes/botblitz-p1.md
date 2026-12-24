# BOT BLITZ — P1: the core run, the look, the 60 fps proof (Dec 23 – 24, 2026)

Lab only, silent. RE-PUBLISH: NO (no rules touched, no database). The game's doc: docs/botblitz.md. The owner's decisions: docs/games/plan.md "BOT BLITZ".

## What was built
- **THE ASSETS** (a helper): `scripts/build-botblitz-assets.py` → the hero bot 136 KB, the night sky 248 KB, the day sky 138 KB; a re-run is byte-identical.
- **THE RULES**: the gates, the course, the log, the replay — integers, a golden run hashed every 600 ticks.
- **THE CORE RUN**: the drag, the swarm (300 bodies), the fire (a picture only), the gates, the count, the camera, the test course, the end card.
- **THE LOOK**: both skies, the cel shade, the outlines, the bent causeway, the night's bloom, the × burst, the gate pop.
- **THE LAB** `/botblitz-lab` + its switches; `shots.mjs --fps` = a timing run on the real compositor, + the share over 20 ms.

## The speed (the beelink, 390 × 844 at 3×, `--fps 3000 --cpu 4`, `?stress=300`, tier 2)
| look | runs | fps | p50 | p95 | over 20 ms |
| --- | --- | --- | --- | --- | --- |
| night | 3 | 60.1 | 16.7 | 16.8 | 0 % |
| day | 3 | 60.1 | 16.7 | 16.8 | 0 % |
| night, 40 s | 1 | 60.0 | 16.7 | 16.8 | 0 % |
| day, 40 s | 1 | 60.0 | 16.7 | 16.8 | 0 % |

No speed-fix round was needed. The first reading (software compositor) said 31 – 37 % over 20 ms: a trace showed ~12 of the 16 ms were Chrome reading the canvas
back, the game's own work ~2.5 ms — an empty WebGL page has the same path but nothing to wait for. A long autopilot run had ONE 667 ms stall in 3,322 frames:
the beelink's known headless stall about two minutes in. **The owner's iPhone is the real proof, not this throttle.**

After the fix round (new shades, bolts, bursts): two more runs a look, the same numbers.

## The fresh-eyes review (one reviewer, read-only) → one fix round
Fixed: the passed gate is gone in 0.17 s (it hid the new / lost bots) and never blended (gold over the cyan bots read GREEN by day — an enemy's colour) · the
shockwave starts at the ARMY's middle, a hard band, the crowd is kicked outward · every bot has its own dark edge (in the shader — the owner's "no outline on
the swarm" stands) and a thinner rim · longer, brighter bolts (by day a white core + a navy edge), a muzzle flash, more shots from ten bots · the count hangs
over the bodies, not ahead of them in a fast drag · the swing leans + trails, without holes · day gold brighter, × clearly a double frame, long numbers inside
their frame · the end card without ghost gates or a seam · the night title outlined.
Not built: "the army should look smaller at 647 than at 4,812" — the owner's cap (300 bodies, the number keeps counting) says otherwise → OPEN FOR BEN.

## The cloud
Run 51520831727: eight of nine jobs green, the PHONE job red (`answer-jaywalk`, `awake-jaywalk` — "never well into the run"), nothing of BOT BLITZ's. The cause: the
emulators make a new daily secret at every start, so JAYWALK's daily course is a random one, and the suite's GREEDY bot walked under a car at tick 203 on that
day's (14 of 60 starts there; 2 of 600 on random days). Fixed at the root: the suite plays with THE STEADY planner, as its solo runs already did; the red course
is held in tests/jaywalk-jt2.test.mjs. Tests only.

## Real vs placeholder
Real: the rules, the replay, the drag, the look, the end card. Placeholder: the fire hits nothing (no enemies until P2), YOUR TABLE is empty, SHARE says SOON, no
sound (the hooks are in), nothing counts.
