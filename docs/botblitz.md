# BOT BLITZ — the game's doc

A crowd runner for one thumb: from ONE bot with a pistol your army rolls up a space causeway, shooting straight ahead; a pair of gates fills the lane every
2.75 s (bots, or a better gun), enemies stand or come between them, you drag to choose, dodge + aim.
**LAB ONLY** (`/botblitz-lab` — unlisted, noindex, nothing counts): no `GAMES[]` row, no meta, no cartridge yet. Game id `botblitz`, CSS prefix `bb-`.
The owner's decisions: docs/games/plan.md "BOT BLITZ". Passes: P1 (the core run) = docs/games/passes/botblitz-p1.md · P2 (combat) =
docs/games/passes/botblitz-p2.md.

**Standing:** modern / futuristic only · no pills · no emoji · upright iPhone first · green, magenta + purple belong to the ENEMIES (never a gate, the HUD or
the army) · the delivery folder's working label never shows · enemy names stay EMPTY until the owner names them (`tuning.js#ENEMIES`): in the lab they are GREEN, SAUCER, WALKER, MAGENTA; an end card says only what they did.

## THE FILES
`js/games/botblitz/` — the RULES (pure, integers): `tuning.js` (every number) · `course.js` (the beats) · `engine.js` (the run, the fire, the enemies, the log,
the replay) · `bot.js` (the autopilot). The VIEW: `look.js` (the zones, the colours, the camera's maths, pure) · `glsl.js` (the bend, the bloom, the outline
hull) · `botmesh.js` (the bot in code + the cel shade) · `swarm.js` (the bodies — no three.js: unit-tested) · `world.js` (sky, causeway, rails, pylons) ·
`atlas.js` (one picture: the signs, the gun cards, the icons) · `gates.js` · `foes.js` (enemies, walls, pods, strays, the dome) · `fx.js` · `hudgl.js` (the
count + the special's tag) · `labels.js` (every other number + icon) · `model.js` (the packed models) · `view.js` (one renderer, the tiers). The PAGE:
`controls.js` (the drag) · `stage.js` (the loop) · `endscreen.js` · `cues.js` (the sound hooks) · `lab.js`. Art: `assets/botblitz/` (built by
`scripts/build-botblitz-assets.py`), credits in its CREDITS.md + on the lab's panel (a .md never deploys).

## THE RULES
- 60 ticks a second, `FP` 1000 = one unit, integers only; no `Math.random`, no Date, no frame clock (the unit test reads the source for them).
- The log = `[tick, x]` change events. The same seed + log (+ the lab's count / gun / special) = the same run (`engine.js#replay`), hashed by `hashOf`.
- START AS ONE, with a pistol. The first four pairs only give: ten or more come out of them whatever you take.
- A pair is taken by the army's CENTRE at its tick; exactly on the middle = the left one. A glowing ring marks that centre through the crowd. ÷ floors, − below 1 = OUT, × and + stop at 9,999.
- THE WIDTH is a pure function of the count (`halfWidth`): a root up to 300, a slower one up to 5,000 (4.1 of the lane's 4.5 units a side: a huge army can hardly
  dodge). It keeps the centre inside the rails. The BODIES are decoration: 300 at most, past that they spread + grow.
- The rules eat the SMOOTHED thumb (`stage.js#tick`: ~80 ms critically damped, rounded to FP) — what you see is what decides.
- One tick, in order: the thumb → the course ahead comes alive → THE FIRE → the special → the things → the gate.

## THE EVENTS
`step(run, ev)` pushes: `gate` (+ `shut`) · `up` (a gate shot up) · `down` (shot down; `n` bots back) · `trade` (1 : 1) · `burst` (on the shield) · `lift` · `stomp` ·
`smash` (a shut vault) · `warn` (a beam's / a stomp's spot is locked) · `gone` · `stray` · `special` · `spent` · `volley` · `boom` · `out`.

## THE GUNS
A permanent level: PISTOL 3 → RIFLE 8 → MINIGUN 20 HP a second a column. Columns = 1 + one per 0.34 units of width, never over 12. Each column hits the FIRST
thing straight ahead within 16 units: an enemy, a wall, a pod — or a gate that can still be shot up. HP is kept in 60ths. A GUN GATE always offers the next
level; who has it already finds the gate's other card there (bots).
**THE SHOOT-UP:** a gate with a meter goes ONE level once it is full: + doubles, × one more, − halves, ÷ one less. ÷ 2, − 1, gun gates + shut vaults have none.
**THE VAULT:** a wall 5.2 units before a strong gate. Shot down, the gate opens; run into it shut: a third of the army (at least 3) and the gate stays shut.

## THE ENEMIES
| internal id | the owner's look | what it does |
| --- | --- | --- |
| `blob` | green jelly | stands (a clump, or a wall across the lane); trades 1 : 1, only the part of it the army meets |
| `snatcher` | the saucer | hovers ahead 4 turns: follows, LOCKS a spot (0.77 s, a filling green ring), beams 1.2 s: lifts what stands there. Shot down: every stolen bot rains back |
| `tripod` | the purple walker | walks ahead 6 beats: LOCKS a ring on you (0.9 s, purple), leaps: two fifths of what stands in it. Shot down: it bursts into bots |
| `rogues` | the magenta army | a crowd like yours that runs at you; shrinks as it is shot; trades 1 : 1 |

THE TELEGRAPH is always the enemy's own colour, lies solid over the crowd between two dark edges (the army's own ring steps back
meanwhile) and fills from its middle as the blow comes. HP stands over each head; TWO
NUMBERS NEVER STACK: a thing's number fades while it would lie on a pair's sign (`foes.js#see`).

## THE SPECIALS
A supply pod is shot open (HP on it, the icon over it), then touched: ROCKETS (10 s: three every 0.67 s, splash) · ARC LASER (10 s: jumps to three) · SHIELD (8 s:
crowds burst on it, beam + stomp do nothing; walls + gates still count) · MAG-PULL (10 s: strays + open pods come from both rails). ONE slot, a new one replaces
the old; its icon + a draining bar hang in an angled tag beside the count. STRAY BOTS (+ 5 to + 20) idle by the rails and join by touch.

## THE COURSE
`rowAt(seed, i)` = beat `i` (a pair or none, its meter, what stands before it), alone, in any order: P3's endless sectors plug in there. `bb-test-2` = THE TOUR,
the lab's own (44 beats, 2 min: every new thing alone first, then the mixes) · `bb-test-1` = P1's gates only (the first golden run) · `bb-only-<id>` = one enemy ·
`bb-stress` = × 2 for ever · `bb-stress-combat` = everything at once · any other seed = the drawn ramp (PLAIN, not fair: P3 replaces it).

## THE AUTOPILOT
`bot.js` weighs 17 places: the better gate, what meets the army, a locked spot, strays, walls it can still shoot. The careful one lasts 117 s of THE TOUR (a
middle drawn run ~140 s); who never steers 39 s (~56 s), never in the opening — pinned in the tests.

## THE DRAG
FREEFALL's: relative, one finger, every coalesced sample; let go only by its own lift or an empty glass (THE GHOST THUMB rule). A screen-width swipe = 1.1 ×
the lane. What the rails keep back PRESSES the army (it narrows + lengthens); turning back answers at once (no dead zone).

## THE SWARM
300 places in a loose hex pack, nearest first; a soft spring each (its own stiffness: the crowd flows), a grid for the neighbours' push. A small army's bots
stand up to 40 % bigger (`BIG`); past 300 the same bodies spread + grow (`kin`, ≤ 1.2 ×) with the rules' width. New bots are born IN the gate's line and run in;
the lost go over the rail on the side of the gate that took them, up the beam, or out from the blow; a loss the bodies hide is shown with copies (≤ 70).
THE FIRE: the two foremost bodies of 24 columns, in a golden-ratio stride (never a volley), 4.6 / 8 / 13.5 shots a second a column, ≤ 96 bolts in the air; a bolt
ends where the rules' shot lands. Sideways the front leads + the rear trails (`lag` by place).

## THE BOT
A ROBOT, not a bubble (the owner, P2): a pale cyan helmet, ONE BOLD WHITE BAND in a dark groove, a blue belly. The band's axis is TILTED 40° to the camera: a level band
reads as a ring from up there and 300 rings as a carpet; tilted it lies straight across what you see of each bot, and in a crowd every
bot wears it at its own slant (in step the bands joined into stripes across the army). One geometry (592 triangles), one instanced draw (+ its shadow, + its twin in the glow's scene); per bot two vec4s. In a
big army the antenna sinks in and the body gets 12 % taller. Cel: the toon material + a 3-step map, a hard highlight, a dark step at every edge + towards the feet.
NO outline on the army; the hull outline is the models' + the gates'. The rogues = the same mesh in magenta, facing you.

## THE HERO
Bot number one: the packed model, alone in the opening, facing you; he turns, runs, and stays the model while the army has ≤ 12 bodies. His upper half is lifted to
the army's pale cyan in the shader (the file is the owner's, untouched).

## THE MODELS
`model.js#loadModel`: the saucer 6,454 triangles, the walker 4,955, the pod 4,999 (the mothership, 12,412, is packed for P3, not loaded). Their colours are pushed in the
shader (saturation × 1.75) and outlined, so they read at 40 px. One that can't be fetched is played without; its number + telegraph still show.

## THE GATES
ELECTRIC BLUE / hot RED + a SHAPE each: + thick · × double · ÷ split · − jagged · a gun gate = an armoured frame with the gun's silhouette + its name. The panel leans away
so its face looks up at the camera; the numerals (Chakra Petch 700, one atlas, white + a dark outline) are ≥ 47 pt tall two seconds out at the widest zoom
(`view.numeralPt(14.4)`) and are drawn OVER the bolts. The meter = a thick bar over the frame; full = a white pop. A shut vault's gate is grey. × : the inner of its two frames is lit; a shut vault's number is
out, a lit lock before it. Two pairs are read at once, never three. A gate comes + goes by its SIZE (0.17 s, white), never blended.

## THE ZONES
The looks (they replaced day / night): 1 = DEEP SPACE (the night painting, bloom) · 2 = MARS (the day painting, no bloom: white cores, the colour, a navy edge).
`look.js#ZONES`; only the active zone's painting is fetched. P3 moves the run through them.

## THE EFFECTS
One mesh of quads (bolts, muzzle flashes, sparks, rings, the aim's mark, the telegraphs, the rockets, the arc). Under the gates' numbers, over their glass. A × = the shockwave from the army's own middle + the crowd kicked outward
(`swarm.kick`) + the gate's sparks. By day light can't add up: a white core, the colour, a hard navy edge.

## THE COUNT
HANGS UNDER THE ARMY (the owner, P2): from the last row down, clamped inside the screen + over the home bar — never between the army and the next pair, at any size or
swing. Drawn in the GL picture at the phone's own 3× (kit/hudpaint.js paints it from `.bb-count`), 41 pt digits, commas, an angled tag with a pointer up. Blue /
red fades to cyan THROUGH WHITE (a straight mix passes the enemies' colours).

## THE CAMERA
55° lens, 36° down, the army's centre at 70 % of the height. Such a camera never sees a flat horizon — so THE CAUSEWAY BENDS: every vertex drops `f² × bend`
(`glsl.js#BEND`), `bendFor` puts the crest at 25.5 % from the top, the painting's horizon sits on it. Zoom: critically damped, a top speed, no further than the
300 bodies' width; under ten bots it pushes in.

## THE PICTURE
Colours are DISPLAY colours (every shader writes sRGB itself) into an 8-bit, 4-sample target at ≤ 2×; a lower tier draws a smaller PART of the same target
(2× · 1.5× · 1.2× without bloom — nothing is re-made mid-run), then one quad to the canvas, then the count at 3×. Zone 1's bloom = twins + black occluders in
their own scene (SIDEWAYS P2B). Tiers: kit/tiers.js with THE STUTTER RULE.

## THE SOUND HOOKS
Silent. One hook an event in `cues.js` (`CUES`; `GATE_CUE` by a gate's kind, `EVENT_CUE` by an engine event; `music(zone)`); the sound pass calls
`setPlayer({ cue, music })` and touches nothing else. `contact`, `gate-fill` + `wall-hit` come many a second: rate-limit them there.

## THE END CARD
JAYWALK's layout on the console's own classes (`.final`, THE END NEON's header, STANDARD A's foot), in cyan. YOUR BEST = this browser (`bb:best`); a run with a
lab switch or the autopilot is never kept. Placeholders: YOUR TABLE (three empty rows), SHARE (says SOON).

## THE LAB
`?zone=1|2` · `?count=N` · `?gun=pistol|rifle|minigun` · `?pod=rockets|arc|shield|mag` (starts with it) · `?enemy=blob|snatcher|tripod|rogues` (only that one; 40
bots + a rifle unless told) · `?seed=` · `?slow=1` · `?stress=300|combat` · `?fps=1` · `?auto=1|worst|still` · `?tier=0|1|2` · `?dpr=N` · `?bloom=0` ·
`?open=0` (no opening) · `?panel=1`. The LAB tab holds them. `window.__bb`: `hold()`, `skip(ticks)`, `ask(x)`, `press(p)`, `run()`, `info()`, `meter`.

## THE SPEED
The gate (SIDEWAYS's): p50 ≤ 17.5 ms, p95 ≤ 20 ms, ≤ 1 % of frames over 20 ms. `shots.mjs --page "botblitz-lab.html?stress=combat&zone=1" --sizes 390x844
--dsf 3 --fps 3000 --cpu 4` (+ zone 2): the numbers in each pass's log. THE COMBAT SCENE = the widest army (topped up, so it never ends), the minigun, rockets + the
arc, every enemy, a wall, pods — already full at its first frame. A `--fps` run draws on the REAL compositor and takes the timing lock: the software one reads the whole
canvas back every frame and `--cpu` multiplies that wait (31 – 37 % over 20 ms with 2.5 ms of the game's own work). The owner's iPhone (`?fps=1`) is the proof.
