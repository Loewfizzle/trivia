# BOT BLITZ — the game's doc

A crowd runner for one thumb: from ONE bot with a pistol your army rolls up a space causeway, shooting straight ahead; a pair of gates fills the lane every
2.75 s, enemies + rolling rocks come between them, you drag to choose, dodge + aim.
**THE HEART (the owner): mental math under time pressure.** Every pair has a right and a wrong answer; a wrong one usually means you gained less, sometimes that you lost
more, now and then that you die.
**LAB ONLY** (`/botblitz-lab` — unlisted, noindex, nothing counts): no `GAMES[]` row, no meta, no cartridge yet. Game id `botblitz`, CSS prefix `bb-`.
The owner's decisions: docs/games/plan.md "BOT BLITZ". Passes: P1 (the core run) = docs/games/passes/botblitz-p1.md · P2 (combat) =
docs/games/passes/botblitz-p2.md · THE SOUND PASS = docs/games/passes/botblitz-sound.md ·
P2B (MEGA BOT, the laser gates, three fixes) = docs/games/passes/botblitz-p2b.md.

**Standing:** modern / futuristic only · no pills · no emoji · upright iPhone first · green, magenta + purple belong to the ENEMIES (never a gate, the HUD or
the army) · the delivery folder's working label never shows · enemy names stay EMPTY until the owner names them (`tuning.js#ENEMIES`): in the lab they are GREEN, SAUCER, WALKER, MAGENTA; an end card says only what they did.

## THE FILES
`js/games/botblitz/` — the RULES (pure, integers): `tuning.js` (every number) · `army.js` (its width, reach, columns, what a gate makes of
it) · `course.js` (the beats + the tricky pairs) · `engine.js` (the run, the fire, the enemies, the log,
the replay) · `bot.js` (the autopilot). The VIEW: `look.js` (the zones, the colours, the camera's maths, pure) · `glsl.js` (the bend, the bloom, the outline
hull) · `botmesh.js` (the bot in code + the cel shade) · `swarm.js` (the bodies — no three.js: unit-tested) · `world.js` (sky, causeway, rails, pylons) ·
`atlas.js` (one picture: the signs, the gun cards, the icons) · `gates.js` · `foes.js` (enemies, rocks, pods, strays, the dome) · `fx.js` · `hudgl.js` (the
count + the special's tag) · `lasers.js` (the laser gates) · `mega.js` (MEGA BOT's body, walk + pivots) · `labels.js` (every other number + icon) · `model.js` (the packed models) · `view.js` (one renderer, the tiers). The PAGE:
`controls.js` (the drag) · `stage.js` (the loop) · `endscreen.js` · `cues.js` (the sound hooks) · `ears.js` (calls them) · `sound.js` · `mix.js` · `sfx.js` ·
`sfx-set.js` (generated) · `lab.js`. Art: `assets/botblitz/` (built by
`scripts/build-botblitz-assets.py`), credits in its CREDITS.md + on the lab's panel (a .md never deploys).

## THE RULES
- 60 ticks a second, `FP` 1000 = one unit, integers only; no `Math.random`, no Date, no frame clock (the unit test reads the source for them).
- A run = the rules' VERSION (`RULES`, now 3: in the run, its hash + its result) + the seed + the log of `[tick, x]` changes (`engine.js#replay`, `hashOf`).
- START AS ONE, with a pistol. The first four pairs only give: ten or more come out of them whatever you take.
- A pair is taken by the army's CENTRE at its tick; exactly on the middle = the left one. A glowing ring marks that centre. ÷ floors, − below 1 = OUT, × and + stop at 9,999.
- **+ AND − COUNT AS YOU SHOOT:** one hit = 1, live (−2, −1, 0, +1 …). Only the NEAREST pair is lit, from 14.4 units (2 s) ahead, + only a lit pair counts. **× ÷ AND THE GUNS ARE
  LOCKED.** The live numbers sit in the run (`run.rows[i].l / .r = { op, n }`), hashed; `rowAt`'s row is never written. A hit is WORTH more later (`worthAt`: 1 · 2 from
  beat 22 · 3 · 5 · 8 · 12) — by the course's distance, never the army's size. A rock has its own scale (`chipAt`).
- THE SHAPE is a pure function of the count: half width 0.4 at one, 2.15 at 100, 3.44 at 300, 3.9 at 5,000 — then only longer. What touches a rail is squashed there; contact uses
  that shape and the bodies are drawn in it.
- THE STEERING: the centre can always go 1.2 units each way or more (`REACH_MIN`). Its top speed is 1,120 FP a tick (`CX_MAX`): an 80 ms rail-to-rail swipe asks 1,117.
- ONE LIST of at most 16 things (`THINGS`: kind, place, HP, phase … all hashed), rocks included; the boss (P3) goes in there too.
- The rules eat the SMOOTHED thumb (`stage.js#tick`: ~80 ms critically damped, rounded to FP) — what you see is what decides.
- One tick, in order: the thumb → the course ahead comes alive → THE FIRE → the special → the things → the gate.

## THE EVENTS
`step(run, ev)` pushes: `gate` (+ `miss`: how many more the other side had) · `flip` (a − reached 0, then +) · `down` (shot down; `n` bots back; `gold`) · `trade` (1 : 1) ·
`crash` (a rock) · `burst` (on the shield) · `lift` · `stomp` · `warn` (a beam's / a stomp's spot is locked) · `gone` · `stray` · `special` · `spent` (`s` 0 = the minigun) ·
`volley` · `boom` · `zap` · `mega` (he stands) · `fading` (his last second) · `crush` (he ran over something) · `unmega` (the burst) · `slice` (a laser gate took `n`) · `clean` (it took nobody) · `out`.

## THE GUNS
Columns = 1 + one per 0.34 units of width, never over 12; each shoots the NEAREST target straight ahead within 14.4 units, then the lit pair: a wide army splits its fire over both gates.
Hits a second = 2 + 0.5 a column (PISTOL) · 4 + 1 (RIFLE) · 12 + 1.5 (MINIGUN). One approach: 1 bot + PISTOL 5 · 30 + RIFLE 20 · 300 + MINIGUN 60, some 45 of them faced.
PISTOL → RIFLE is for good. THE MINIGUN IS TIMED: 10 s, then the RIFLE again; the ring round the army drains. Later gun gates offer it again: it starts anew, never stacks. Who has the
RIFLE already finds that gate's other card (bots).

## THE ENEMIES
| internal id | the owner's look | what it does |
| --- | --- | --- |
| `blob` | green jelly | stands (a clump, or right across the lane); trades 1 : 1, only the part of it the army meets |
| `snatcher` | the saucer | hovers ahead 2 turns: follows, LOCKS a spot (0.77 s, a filling green ring), beams 1.2 s: lifts what stands there. Shot down: every stolen bot rains back |
| `tripod` | the purple walker | HOPS ahead 3 beats (whole body, it never slides): LOCKS a ring on you (0.9 s, magenta), leaps: two fifths of what stands in it. Shot down: it bursts into bots |
| `rogues` | the magenta army | spiky shapes of their own (at most 80 drawn) that run at you; fewer as they are shot; trade 1 : 1 |

THE TELEGRAPH (never red) lies solid over the crowd between two dark edges and fills from its middle as the blow comes. HP stands over each head; TWO NUMBERS NEVER STACK: a thing's
number (and a pod's icon with it) fades while it would lie on a pair's sign (`foes.js#see`).

## THE ROLLING ROCKS
Four lanes, 1.9 units wide, 2.4 units a second towards you, in sight for more than 3 s; a big white number each, a hit takes 7 off (`chipAt`: 8 from
beat 50 · 9 from 66 · 10 from 88 — by the course's distance; the number whirs down), at 0 it breaks. Faced from the start of range an early one breaks; later the RIFLE leaves about a third, the MINIGUN, ROCKETS + ARC break it. One that reaches the army takes
the number left × the share of the rock the army covers (under 0.3 units: free), ONCE. Numbers by the expected army: ~7 at 10 bots, ~32 at 100, ~50 at 300. Charcoal with amber cracks
that widen (`foes.js`, one instanced draw, ≤ 6 alive). About one in five is GOLD: a small number and strays or a pod's special inside.
Alone first, later over an EASY pair only; ≤ 1 abreast at first, then 2, then 3, never all 4; ≤ 2 while a pair is lit; ≥ 3 units clear of every pair.

## THE SPECIALS
A supply pod is shot open (its number: 5 – 7), then touched: ROCKETS (10 s: three every 0.67 s, splash) · SHIELD (8 s: crowds + rocks burst on it, beam + stomp do nothing; gates still
count) · ARC LASER (10 s) = CHAIN LIGHTNING: 2.5 separate strikes a second from the army's front to the nearest four ahead, off to the side too, 10 · 7 · 5 · 3 hits. ONE slot, a new
one replaces the old; its icon + a draining bar hang in an angled tag beside the count. STRAY BOTS idle by the rails and join by touch.

## MEGA BOT
A fourth special (`MEGA`), from a pod with his own icon: never before 1:00: the first at beat 28 (~1:17), then one about every 55 s; 8 s (`MG`, tuning.js). He IS the army: the count lives on, gates count by his centre.
- **THE JOIN** (48 ticks): the bots stream together, one flash, "MEGA BOT!"; the thumb steers all the while. `run.mk` (0 … 1000, in the state + the hash) blends the army's own width into his and back
  (`army.js#halfOf / longOf`), in the rules too: 1.1 units half width, so he steers nearly the whole lane.
- **THE CANNON:** the minigun's full output into ONE target straight ahead, never split (`engine.js#rateNow`, `isMega`). The course puts a − he alone can turn blue after his pod (role `M`).
- **HE CRUSHES** crowds, rogues + rocks he touches, free; a beam + a stomp do nothing; a laser gate still cuts what his 1.1 units leave outside its gap.
- **THE BURST:** a 1 s warning, then the army again over half a second, with a wave that clears what is close ahead. Never in a laser gate or on a rock: he stays until it is clear.
- **The picture:** `mega.js` on `megabot.glb` (8,600 triangles, 282 KB): seven parts on their pivots, a step every `MG.step` (24) ticks, the lamp at the cannon's back end painted dark. Beside a lit pair the cannon ends UNDER the
  numbers; he never covers them. Loaded, uploaded + drawn once before the run (`view.js#warm`).

## THE LASER GATES
`LASER`: two low beams a side between posts at the rails, ONE gap (bright posts, a lit floor with chevrons up the lane). Built in code (`lasers.js`, one instanced draw). In sight for 3 s or more; at least 3 units clear of every
pair; never on a beat with rocks. The first alone at beat 17 (~0:50), then every ten beats (27 s).
- **THE GAP** is sized from the EXPECTED army: 100 % of its width, 90 from beat 30, 80 from 50, 70 from 70 (`gapShare`), always where it can be reached. From beat 45 some slide at one steady speed.
- **THE COST** = the share of the army outside the gap × 40 % of the count (`LZ`), once, as its flanks reach the beams; at least one bot is always left: it can never end a run. The OUTER bots go, red, over that side, with the
  number they cost at the beam; then the beams go out (nobody is seen walking through one). A clean pass: sparks at the posts.

## THE COURSE
`rowAt(seed, i)` = beat `i` (a pair or none + what stands before it), alone, in any order; frozen. It is written for an EXPECTED army it works out from its own pairs
(`planAt(seed, i)`: `e`, `aim`, `role`) — never for the player's. Seeds: `bb-test-2` = THE TOUR (the lab's own, 39 beats, ~1:50; P2B: a laser gate, then MEGA BOT, each alone first: every new thing alone first, then the mixes, then the plain
ramp) · `bb-test-1` = P1's gates · `bb-only-<id>` (`rock`, `laser` too) = one thing · `bb-stress` · `bb-stress-combat` = everything at once · any other = the plain ramp.
**THE TRICKY PAIRS** (`tricky`): × or ÷ against + or −. After full fire at the army it is aimed at, the two results are ~25 % apart early, 15 in the middle, 12 later, never under 10. The
+/− side loses as printed and wins shot well in 55 of 100 early, 70 from beat 12, 80 from 30 (`liveWins`, P2B: "always the locked gate" is a bad plan); in the others the locked side wins.
**A RED THAT CAN TURN BLUE** (P2B): about one pair in six holds a small − an army of the expected size turns blue if it faces it from the moment it lights (`FLIP_K` 84 % of what it can shoot); late or split, it stays red. Big ones only shrink. Of every three pairs one is aimed at 0.7 ×, one at 1 ×, one at 1.4 × the
expected army. Round numbers, ×3 / ÷3 rare, no − or ÷ before 0:25, a × 2 is paid back by a ÷ 2 or a big −; about one pair in six is easy. Deadly pairs are easy math, late, never with rocks.
Measured (300 seeds), a wrong pick is mild / painful / deadly: 70 / 30 / 0 early, 52 / 41 / 6 in the middle, 52 / 42 / 5 later.

## THE AUTOPILOT
`bot.js`: it does the sums with the hits it can still land, faces the gate it wants, shoots what is ahead, goes round what it can't shoot, steps out of a locked spot. `rule` = how often it
picks right (0 – 1), or `'live'` (always + / −), `'lock'` (always × ÷). **THE REPORT** (200 runs each) is in the pass log; its order is pinned in the tests.

## THE DRAG
FREEFALL's: relative, one finger, every coalesced sample; let go only by its own lift or an empty glass (THE GHOST THUMB rule). A screen-width swipe = 1.1 ×
the lane. What the rails keep back leans on the army; turning back answers at once (no dead zone).

## THE SWARM
One body a bot up to TWELVE, then about one for every three, 115 at 300 and past it (`bodiesOf`): fewer, bigger robots with clear gaps (the owner). A loose pack, rows further
apart than files; a soft spring each (the crowd flows), a grid for the neighbours' push. The bodies' size + spread (`kin`) fill the rules' own shape, side by side at a rail. New bots are
born IN the gate's line and run in; the lost go over the rail, up the beam, or out from the blow; a loss the bodies hide is shown with copies (≤ 70). Losses to a crowd or a beam come in
batches, ten a second. THE FIRE: the two foremost bodies of 24 columns, in a golden-ratio stride (never a volley), ≤ 96 bolts in the air; a bolt ends where the rules' shot lands.

## THE BOT
A ROBOT, not a bubble (the owner, P2): a bright blue ball, ONE BOLD WHITE BAND at each bot's own slant, two big blue feet under it, an antenna with a pale tip. One geometry (602
triangles), one instanced draw (+ its shadow, + its twin in the glow's scene); per bot two vec4s. Cel: the toon material + a 3-step map, a hard highlight, a dark step at every edge. NO
outline on the army; the hull outline is the models' + the gates'. The rogues have their own spiky geometry (`spikeGeometry`).

## THE HERO
Bot number one: the packed model, alone in the opening, facing you; he turns, runs, and stays the model while the army has ≤ 12 bodies. His upper half is lifted to
the army's pale cyan in the shader (the file is the owner's, untouched).

## THE MODELS
`model.js#loadModel`: the saucer 6,454 triangles, the walker 4,955, the pod 4,999 (the mothership, 12,412, is packed for P3, not loaded). Their colours are pushed in the
shader (saturation × 1.75) and outlined, so they read at 40 px. One that can't be fetched is played without; its number + telegraph still show.

## THE GATES
ELECTRIC BLUE / hot RED + a SHAPE each: + thick · × double · ÷ split · − jagged · a gun gate = an armoured frame with the gun's silhouette + its name. LIVE + LOCKED look different: + and − are
glass and tick with each hit, × ÷ and the guns are solid metal, shots spark off. Through 0: a white flash, then colour AND frame change together, never a blend (red to blue goes purple);
exactly 0 is white; the flash is over in 0.07 s and the new blue shows at once. Digits of one width, redrawn at most ten times a second. The gate the centre faces brightens, the other dims. The panel leans back so its face looks up at the
camera; the numerals are ≥ 47 pt tall two seconds out (`view.numeralPt(14.4)`) and are drawn OVER everything. "+15 MORE": small + white on the side you missed, 0.7 s, no buzz, no
shake. A gate comes + goes by its SIZE (0.17 s, white).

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
width of 300 bots; under ten it pushes in.

## THE PICTURE
Colours are DISPLAY colours (every shader writes sRGB itself) into an 8-bit, 4-sample target at ≤ 2×; a lower tier draws a smaller PART of the same target
(2× · 1.5× · 1.2× without bloom — nothing is re-made mid-run), then one quad to the canvas, then the count at 3×. Zone 1's bloom = twins + black occluders in
their own scene (SIDEWAYS P2B). Tiers: kit/tiers.js with THE STUTTER RULE.

## THE SOUND HOOKS
One hook an event in `cues.js` (`CUES`; `GATE_CUE` by a gate's kind, `EVENT_CUE` by an engine event; `music(zone)`), told to whatever `setPlayer({ cue, music })` was given. `ears.js` calls them: after
every tick it reads the run and its events, and writes nothing back (the tests run a course with and without it: the same run, tick for tick). What no event tells it reads: the army's fire, a shot on a
locked gate (`metalOf`: the columns' own round read back), a rock rolling + losing its number, the walker's hops, the beam from its lock on, the magenta army's charge. `quietly(true)` = ticks nobody watches.
`contact`, `gate-count`, `army-fires` come many a second: the player limits them.

## THE SOUND
The files: `scripts/build-botblitz-sounds.py` (from the owner's Downloads folder, copy only) → `assets/botblitz/sound/` + the generated `sfx-set.js`: SET (46, 657 KB: the game's) and LATER (11, 248 KB: built for later
passes, never loaded). Credit: ElevenLabs. `sfx.js` plays on the site's one engine (docs/audio.md): all of it fetched + decoded before a run; locked, muted, off, away or a missing file = a play that does
nothing and queues nothing; leaving stops everything at once. `sound.js` says what plays when:
- **THE DING:** one a count-up, 14 a second at most, up a five-note scale (`noteOf`); a red gate's notes low, a blue one's higher, capped a tone over the bell (3.4 kHz); from the bottom at each new pair. Through 0 = gate-flip.
- **Gates:** good = gate-good + bots-join; − and ÷ = gate-bad; a gun = gun-up; a shot on × ÷ or a gun = gate-metal, 4 a second at most.
- **THE GUN:** one voice for the whole army on its own steady clock (pistol ≤ 6, rifle ≤ 8 a second), the minigun a loop, gun-down as its ring runs out.
- **Warnings:** tripod-warn, rogue-charge, and the saucer's beam, which swells from the lock on. **Enemies:** a trade, a death and a hit each have theirs; the walker's two steps in turn; a rock rolls louder as it nears, cracks at half.
- **MEGA BOT:** mega-join as the bots run together, say-megabot as he stands, a soft mega-stomp a step, mega-cannon every 0.44 s in place of the army's gun, mega-burst. **THE LASER GATES:** laser-hum swells over the last 3 s and
  stops as the beams go out; laser-slice only when some are lost.
- **The run:** START = run-start under "BOT BLITZ"; the end = run-over; a new best (only over an earlier one) = then say-record with new-best under it. PLAY AGAIN cuts what is left.
No music: the game takes the site's when it joins it (the owner).

## THE MIX
`mix.js` holds every number (the files are all one loudness). Announcer > warnings > flip + big booms > dings > enemies + small sounds > guns; each class has its own voices, and those above it push it down for a moment. Then a
limiter and a ceiling: nothing leaves over −1 dBFS. `node tests/integration/botblitz-mix.mjs "<chromium>" --base http://localhost:PORT [--out <dir>]` plays real runs into an offline context and reads the peak, the clipping, the
classes' weight and how far a warning stands over the rest (`--out` keeps the WAVs). **What only the owner's ears can judge:** is the ding a joy after two minutes · is the flip a jackpot (LAB → HEAR THE JACKPOT) · do the guns stay
behind · does the metal say "no" without nagging · are the three warnings told apart · is the announcer clear over a fight · does the walker's step land with its foot · is it loud enough beside the site's other games.

## THE END CARD
JAYWALK's layout on the console's own classes (`.final`, THE END NEON's header, STANDARD A's foot), in cyan. YOUR BEST = this browser (`bb:best`); a run with a
lab switch or the autopilot is never kept. Placeholders: YOUR TABLE (three empty rows), SHARE (says SOON).

## THE LAB
`?zone=1|2` · `?count=N` · `?gun=pistol|rifle|minigun` · `?pod=rockets|shield|arc|mega` (starts with it) · `?enemy=blob|snatcher|tripod|rogues|rock|laser` (only that one; 40
bots + a rifle unless told) · `?seed=` · `?slow=1` · `?stress=300|combat` · `?fps=1` · `?auto=1|worst|still` · `?tier=0|1|2` · `?dpr=N` · `?bloom=0` ·
`?open=0` (no opening) · `?panel=1` · `?sound=0` (silent, this visit; SOUND ON / OFF in the tab is kept, `bb:sound`). The LAB tab holds them. `window.__bb`: `hold()`, `skip(ticks)`, `ask(x)`, `press(p)`, `run()`, `info()`, `meter`.

## THE SPEED
The gate (SIDEWAYS's): p50 ≤ 17.5 ms, p95 ≤ 20 ms, ≤ 1 % of frames over 20 ms. `shots.mjs --page "botblitz-lab.html?stress=combat&zone=1" --sizes 390x844
--dsf 3 --fps 3000 --cpu 4` (+ zone 2): the numbers in each pass's log. THE COMBAT SCENE = the widest army (topped up, so it never ends), the minigun, rockets + the
arc, every enemy, rocks, pods, a sliding laser gate + MEGA BOT (`&pod=mega` starts as him) — already full at its first frame. Every enemy is loaded, uploaded + drawn once before a run starts (`view.js#warm`): no stutter at the first one. A `--fps` run draws on the REAL compositor and takes the timing lock: the software one reads the whole
canvas back every frame and `--cpu` multiplies that wait (31 – 37 % over 20 ms with 2.5 ms of the game's own work). The owner's iPhone (`?fps=1`) is the proof.
