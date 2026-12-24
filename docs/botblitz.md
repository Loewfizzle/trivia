# BOT BLITZ — the game's doc

A crowd runner for one thumb: your army of bots rolls up a space causeway, a pair of math gates fills the lane every 2.75 s, you drag to choose one.
**LAB ONLY** (`/botblitz-lab` — unlisted, noindex, nothing counts): no `GAMES[]` row, no meta, no cartridge yet. Game id `botblitz`, CSS prefix `bb-`.
The owner's decisions: docs/games/plan.md "BOT BLITZ". Passes: P1 = docs/games/passes/botblitz-p1.md.

**Standing:** modern / futuristic only · no pills · no emoji · upright iPhone first · green, magenta + purple belong to the ENEMIES (never a gate, the HUD or
the army) · the delivery folder's working label never shows · enemy names stay EMPTY until the owner names them (`tuning.js#ENEMIES`).

## THE FILES
`js/games/botblitz/` — the RULES (pure, integers): `tuning.js` (every number) · `course.js` (the pairs) · `engine.js` (the run, the log, the replay) · `bot.js`
(the autopilot). The VIEW: `look.js` (the two looks + the camera's maths, pure) · `glsl.js` (the bend, the bloom, the outline hull) · `botmesh.js` (the bot in
code + the cel shade) · `swarm.js` (the bodies — no three.js: unit-tested) · `world.js` (sky, causeway, rails, pylons) · `gates.js` · `fx.js` · `hudgl.js` (the
count) · `model.js` (the hero) · `view.js` (one renderer, the tiers). The PAGE: `controls.js` (the drag) · `stage.js` (the loop) · `endscreen.js` · `cues.js`
(the sound hooks) · `lab.js`. Art: `assets/botblitz/` (built by `scripts/build-botblitz-assets.py`), credits in its CREDITS.md + on the lab's panel.

## THE RULES
- 60 ticks a second, `FP` 1000 = one unit, integers only; no `Math.random`, no Date, no frame clock (the unit test reads the source for them).
- The log = `[tick, x]` change events. The same seed + log = the same run (`engine.js#replay`), hashed by `hashOf`.
- A pair is taken by the army's CENTRE at its tick; exactly on the middle = the left one. A glowing ring marks that centre through the crowd. ÷ floors, − below 1 = OUT, × and + stop at 9,999.
- The army's half width is a pure function of its count (`halfWidth`) and keeps the centre inside the rails. The BODIES are decoration.
- The rules eat the SMOOTHED thumb (`stage.js#tick`: ~80 ms critically damped, rounded to FP) — what you see is what decides.

## THE COURSE
`rowAt(seed, i)` = pair `i`, alone, in any order: P3's endless sectors plug in there. `bb-test-1` = the lab's fixed 58 s (+ before ×, × before +, THE ÷ TRAP,
past 300, 4,812, down to 3, back up, the end); any other seed = a plain drawn ramp; `bb-stress` = × 2 for ever.

## THE DRAG
FREEFALL's: relative, one finger, every coalesced sample; let go only by its own lift or an empty glass (THE GHOST THUMB rule). A screen-width swipe = 1.1 ×
the lane. What the rails keep back PRESSES the army (it narrows + lengthens); turning back answers at once (no dead zone).

## THE SWARM
300 places in a loose hex pack, nearest first; a soft spring each (its own stiffness: the crowd flows), a grid for the neighbours' push. A small army's bots
stand up to 40 % bigger (`BIG`), so ten still look heroic; the army is as wide as the rules say either way. New bots are born IN the gate's line and run in;
the lost go over the rail on the side of the gate that took them; a loss the 300 bodies hide (4,812 → 601) is shown with copies (≤ 70). THE FIRE: the two
foremost bodies of 24 columns, 9 – 74 shots a second in a golden-ratio stride (never a volley), ≤ 40 bolts in the air. P1's fire hits nothing. Sideways the front leads + the rear trails
(`lag` by place): the army leans into a swing without tearing.

## THE BOT
One geometry (916 triangles), one instanced draw (+ its shadow, + its twin in the glow's scene); per bot two vec4s (place + phase, turn + size + flash +
tumble), only the used range uploaded. The run (bob, roll, lean, feet) is the vertex shader's. Cel: three.js's toon material + a 3-step nearest map, one hard
highlight, a thin cyan rim on the lit side, a dark step at every bot's own edge + towards its feet (what keeps a crowd from being foam). NO outline on the army; the hull outline is the hero's + the gates'.

## THE HERO
The packed model stands in front of the ten in the opening and at the first touch runs into the first bot's place (that bot is not drawn until then).

## THE GATES
Gold / red + a SHAPE each: + thick · × double · ÷ split · − jagged. The panel leans away so its face looks up at the camera; the numerals (Chakra Petch 700, one
atlas, white + a dark outline) are ≥ 47 pt tall two seconds out at the widest zoom (`view.numeralPt(14.4)`). Two pairs are read at once, never three. A gate
comes + goes by its SIZE (0.17 s, white), never blended: gold over the army's cyan reads green. Room for a long number = the frame's inside.

## THE EFFECTS
One mesh of quads (bolts, muzzle flashes, sparks, rings, the aim's mark). A × = the shockwave from the army's own middle + the crowd kicked outward
(`swarm.kick`) + the gate's sparks. By day light can't add up: a white core, the colour, a hard navy edge.

## THE COUNT
Drawn in the GL picture at the phone's own 3× (kit/hudpaint.js paints it from `.bb-count`), 42 pt digits, commas, an angled tag with a pointer, over the BODIES' middle. Gold / red fades
to cyan THROUGH WHITE (a straight mix is green — an enemy's colour).

## THE CAMERA
55° lens, 36° down, the army's centre at 70 % of the height. Such a camera never sees a flat horizon — so THE CAUSEWAY BENDS: every vertex drops `f² × bend`
(`glsl.js#BEND`), `bendFor` puts the crest at 25.5 % from the top, the painting's horizon sits on it. Zoom: critically damped, a top speed, no further than the
300 bodies' width; under ten bots it pushes in.

## THE PICTURE
Colours are DISPLAY colours (every shader writes sRGB itself) into an 8-bit, 4-sample target at ≤ 2×; a lower tier draws a smaller PART of the same target
(2× · 1.5× · 1.2× without bloom — nothing is re-made mid-run), then one quad to the canvas, then the count at 3×. The night's bloom = twins + black occluders in
their own scene (SIDEWAYS P2B). Tiers: kit/tiers.js with THE STUTTER RULE.

## THE SOUND HOOKS
Silent. One hook an event in `cues.js` (`CUES`: the four gates, the × burst, a bot lost, a count tick, start, out; `music(look)`); the sound pass calls
`setPlayer({ cue, music })` and touches nothing else.

## THE END CARD
JAYWALK's layout on the console's own classes (`.final`, THE END NEON's header, STANDARD A's foot), in cyan. YOUR BEST = this browser (`bb:best`); a run with a
lab switch or the autopilot is never kept. P1's placeholders: YOUR TABLE (three empty rows), SHARE (says SOON).

## THE LAB
`?look=day|night` (none = AUTO, the real sun) · `?count=N` · `?slow=1` · `?stress=300` · `?fps=1` · `?auto=1|worst` · `?seed=` · `?tier=0|1|2` · `?dpr=N` ·
`?bloom=0` · `?open=0` (no opening) · `?panel=1`. The LAB tab holds them. `window.__bb`: `hold()`, `skip(ticks)`, `ask(x)`, `press(p)`, `info()`, `meter`.

## THE SPEED
The gate (SIDEWAYS's): p50 ≤ 17.5 ms, p95 ≤ 20 ms, ≤ 1 % of frames over 20 ms. `shots.mjs --page "botblitz-lab.html?stress=300&look=night" --sizes 390x844
--dsf 3 --fps 3000 --cpu 4`: P1's numbers in its log. A `--fps` run draws on the REAL compositor and takes the timing lock: the software one reads the whole
canvas back every frame and `--cpu` multiplies that wait (31 – 37 % over 20 ms with 2.5 ms of the game's own work). The owner's iPhone (`?fps=1`) is the proof.
