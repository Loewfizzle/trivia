# SIDEWAYS U7 — THE SUNSET, NUCLEAR EVERY TIME (Dec 29 2026)

LOOK + SOUND ONLY. RE-PUBLISH: NO. LOG_V stays 15; no rule, server, board or daily change. The standing text: docs/sideways.md "U7". The owner's decisions: docs/games/plan.md.

## What was built
1. **The clear sunset by day:** two paintings (gold, coral), the sun drawn in the backdrop and sinking with the ROAD's corners (corner 0 clear of the horizon, gone at 16), teal water with a lane of light, no towers and no clouds, the bridge's legs and the piers standing in the water with foam, a warm dark road, one plum barrier, a rose bridge without its fan, shadows away from the sun you see.
2. **Fog, snow, storm by day:** peach; pink and violet over a lilac field; dark violet with a red strip and red undersides. Your headlights rise there.
3. **NUCLEAR every time:** the voice (two takes in turn) and the dark beat.
4. **From U6's review:** the night's shadows softer and ink violet, half as strong in fog; the chaser's shadow ends at a gap; the flames' tips no longer end in a white lump; the screech 3.5 dB louder.
5. **Outside the repo:** three 80s engines, three UNSTOPPABLE and one IMPOSSIBLE to pick from (`Downloads\NEON\sideways-sounds-v3\`). None is in the game.

## Calls made
- The road is a little lighter than the target (≈ #5D3F40 on the screen, not #4A3036) and the plain drift ribbon a little denser (same colour): darker, the ribbon would have been harder to see than before.
- By day the shadows' ink is the night's colour too; in fog they are half as strong by day as well.
- Four pillars stand under the bridge's side decks by day: their ends hung in the air without the clouds.
- A pier is not drawn while its deck stands above the horizon: it would hang in the sky.
- GEAR UP's shockwave by day is one cream, not the pair's two colours: over open water those read as a stain.
- By day a pier stands at each end of a jump's gap, and the chase lights run on the night's tubes alone.
- No clouds in fog and snow by day (the order named the storm's only); the pale lip on a broken road stands in the storm by day alone; the broken edge's face is warm by day.
- The scenery's shadow light stands a little higher by day, so that the barrier does not darken the whole kerb.
- The whole ignition comes with every NUCLEAR (both ribbons laid too); the very first take on a page is picked by lot.
- The credits name the night's three photographed skies only: the day's are the owner's paintings.

## Traps found
- `SKY.day` has two entries: three places counted to four.
- The build script for the pictures wrote the sky's CREDITS.md whole and lost the sections below its own: it keeps them now.
- The game's share picture exists only once a run is over (`stage.shot` gives null before).
- The storm's clouds by day are drawn with `uNight` at 1 (lit from below): a day-only change in CLOUD_F asks `uSoft`, never `uNight`.
- Three emulator suites started in the same second collide on the hub's port: start them one after the other.
- A thumb scripted over the wire (`sideways-lab --only=out`, the RUN line) loses corners when other suites share the PC: run that section alone.

## Fresh eyes (a stranger, three rounds, no hint what to look for)
- Round 1: YES to one sunset, the sinking sun, road and cars first, the storm fair, the night the same. NO or faults, all fixed: bright dashes on the plum rail by day (the chase lights: the night's alone now) · snow that looked like clouds and showed square blocks (drifts with crests now) · foam rings in the snow · long orange strokes in the water · grey lamp posts and broken concrete · dull blue kerbs in fog and storm · the straight cut under the tunnel's rock.
- Round 2, all fixed: a road end in the fog with nothing under it (a pier at each end of every jump by day) · square specks in the far water · a hard edge on the storm's thin clouds · a smudge at a pier's foot in the snow.
- Round 3: one stain left in the storm's water (a cloud with a hard edge): soft all round now, and clean at a last look. The snow is a snowfield, nothing hangs in the air, every other answer YES.
- Found by the builder: the daily's back arrow by day was dark ink, made for the old pale sky; it is cream with a dark edge now (`css/daily.css`).
- Left on purpose: the tunnel's own grey entrance, its foot without foam from far away (its pass follows) · the sun is dim behind the dark OUT card.

## THE LINES (none moved)
| line | limit | U7 |
| --- | --- | --- |
| the game's code | 970 KB | 962 KB |
| draw calls night / day, NUCLEAR + a chase | 52 / 45 | 49 / 32 (box car 51 / 33) |
| our own garbage, night / day | 4 KB a second | 2.4 / 3.3 |
| three.js' garbage, night / day | 72 / 48 KB a second | 51.9 / 28.9 |
| NO LEAK (20 s kept) | 1 MB | 0.61 to 0.72 |
| sound files | 560 / 760 KB | 344 / 661 |
| 4x CPU, 390 x 844 at 3x, NUCLEAR + a chase | 60 fps, none over 20 ms | 59.9 fps, 0 of 1171 (night, day, both cars) |
| 4x CPU, the ten weather cells | the same | 59.9 fps, 0 of 800 in each; the eight zone changes 0 of 419 |

What the picture costs the graphics chip, a frame on the build PC (median, new against dc61475d): day clear 1.64 / 1.60 ms, snow 1.71 / 1.65, storm 1.75 / 1.61, night 1.88 / 1.72.

**The one speed red and its cause:** the effects' section read 4 late frames of 1955 in a night run while the smoke test ran beside it. Ten runs in turn on a quiet PC, new and today's code: 1 or 2 late frames each on BOTH, always in a run's first ten ticks (the start itself), none after; the section alone: 0 of 1964 and 0 of 1965.

## TESTS (on the final game code)
Unit: 5,021 of 5,021 on the newest main; the thirteen new or changed files also on ONE core. e2e-sideways 34 of 34 · the daily 32 of 32, night and day · the match with rivals 140 of 140 (eight phones too, after the last fix) · smoke 48 of 48 · v13 88 · cards 205 with the gate · the lab: sky, look, road, load 66, world + title, the pairs 56, fx 63, streak, traffic + chase + jumps 98, ghost + corner + glow + p5 186, sound + the way back (mute, lock, a rebuilt context) 67, the crash + the share picture 19, speed 20, garbage 8 · weather: play, out, look, moment 173 · fair, tunnel, sound, lights 70 · speed 54. The seven links opened with no error; the test page driven for 45 s with `streak=nuclear`: six ignitions, six times the voice, day and night. The ears: 80 of 80 lines right.

## OPEN FOR BEN
1. The car shadows at night are quite faint now (your numbers, 0.42 and 0.65): right, or a little stronger?
2. The road is lighter than in your target picture, so that a plain drift mark stays easy to see: right so?
3. NUCLEAR's voice and dark beat now come every time: still special the third time in a run?
4. The sounds to pick from: which engine, which UNSTOPPABLE, and did you mean IMPOSSIBLE?
5. Still open from U6 and U5: the start's rev · the engine's level on your iPhone · the music · the gem's gold and amber sides · GEAR UP shooting the flames out · 13.75 m at a streak of 30 · NEW RECORD silent in the daily.

**ANSWERED (Dec 29, SIDEWAYS U8, docs/games/plan.md):** the night's shadows get stronger (U8) · the lighter road stays · NUCLEAR's voice stays every time · the 80s engines are not used, UNSTOPPABLE take 1 is in the game, IMPOSSIBLE is not used · the rest stays as it is.

## NOT TESTED
A real iPhone, WebKit, a real phone call, the full matrix and season runs (the last two by the order).
