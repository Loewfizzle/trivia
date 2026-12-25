# BOT BLITZ — the game's doc

A crowd runner for one thumb: YOU are the first bot, the big white one; from him alone, with a pistol, your army rolls up a space causeway, shooting straight ahead; a pair of gates fills the lane every
2.75 s (gently faster from 1:00), enemies + rolling rocks come between them, you drag to choose, dodge + aim.
**THE HEART (the owner): mental math under time pressure.** Every pair has a right and a wrong answer; a wrong one usually means you gained less, sometimes that you lost
more, now and then that you die.
**ON THE SITE, HIDDEN** (P4A, Dec 25): `config.js` GAMES row with `preview: true`: only the owner's phone + the friends of THE PRIVATE TEST (below) list it, start it + see its board's tab; no sign, no NEW. The lab (`/botblitz-lab` — unlisted, noindex, no server call) stays. Game id `botblitz`, CSS prefix `bb-`. How it joins, is checked + counted: THE GAME, THE PROOF, THE RIVAL below.
The owner's decisions: docs/games/plan.md "BOT BLITZ". Passes: P1 (the core run) = docs/games/passes/botblitz-p1.md · P2 (combat) =
docs/games/passes/botblitz-p2.md · THE SOUND PASS = docs/games/passes/botblitz-sound.md ·
P2B (MEGA BOT, the laser gates, three fixes) = docs/games/passes/botblitz-p2b.md · P3A (the endless run, the zones, the score) = docs/games/passes/botblitz-p3a.md ·
P3B (THE HUNT: gray rocks, hunters beside the pairs, the rampage, a run of ~2:30) = docs/games/passes/botblitz-p3b.md ·
P3C (YOU ARE THE LEADER: his armour, MEGA BOT's laser, one colour one meaning, a score ten times bigger) = docs/games/passes/botblitz-p3c.md ·
P3D (THE HUNTERS: the UFO's missiles + swoop, the brute who comes with the guns, a laser that ends, the TIME on the end card) = docs/games/passes/botblitz-p3d.md ·
P3E (AVALANCHE, RAMPAGE, the brute with the door, three weapons for MEGA BOT, seven zones, tuned with TWO players) = docs/games/passes/botblitz-p3e.md ·
P3F (THE BOSS, OVERTIME, the bending bolts, the new end card) = docs/games/passes/botblitz-p3f.md ·
P3G (THE WALL, three fixes at THE BOSS) = docs/games/passes/botblitz-p3g.md ·
P4A (THE BOARD: the site, the server's check, the board, the next rival; RULES 11) = docs/games/passes/botblitz-p4a.md ·
P4B (YOUR ARMY: it saves you, the long column, shuffled runs, no more 9,999; RULES 12) = docs/games/passes/botblitz-p4b.md ·
P4C (THE WARNING: red or blue; THE BOSS's lasers as real beams, his last opening shouted, an even shuffle, no hole in the tail, STORM WORLD's lightning; RULES 13) = docs/games/passes/botblitz-p4c.md ·
P4D (YOUR FRIENDS: a private test link, every test run kept, THE SQUAD, lost graphics; no rule change) = docs/games/passes/botblitz-p4d.md.
**TWO WORDS (P3E):** RAMPAGE = the player's own prize for seven right picks ("RAMPAGE"); what the older passes called MEGA BOT's rampage is HIS STRETCH now (`stretchOf`).
**THE HOOK (the owner, P3B): GRAY HUNTS YOU, THEN MEGA BOT SMASHES IT.** Gray steel can never be shot, gates or rocks; only MEGA BOT breaks a gray rock, with his laser or his body (P3C).

**ONE COLOUR, ONE MEANING (the owner, P3C):** blue + white = yours · red = bad (gates, losses, damage) · GOLD = a prize (a weapon gate's frame, the gold rock, RAMPAGE: its pieces, its shots, ×2 / ×20) · gray = can't be shot · green = jelly + THE UFO's danger (his missiles' ring, his beam) · ORANGE = THE BRUTE's (his lane) · pink = the magenta army. A warning on the road
is never red. No new purple: only the Deep Space painting is left of it, until it is replaced.

**Standing:** modern / futuristic only · no pills · no emoji · upright iPhone first · green, magenta + purple belong to the ENEMIES (never a gate, the HUD or
the army) · the delivery folder's working label never shows · enemy names stay EMPTY until the owner names them (`tuning.js#ENEMIES`): in the lab they are GREEN, UFO, BRUTE, MAGENTA; an end card says only what they did.

## THE FILES
`js/games/botblitz/` — the RULES (pure, integers): `tuning.js` (every number) · `army.js` (its width, reach, columns, what a gate makes of
it) · `course.js` (the beats + the tricky pairs) · `fight.js` (THE BOSS: his clock, his lasers, what is hit) · `engine.js` (the run, the fire, the enemies, the log,
the replay) · `bot.js` (the autopilot + the human-like player). The VIEW: `look.js` (the zones, the colours, the camera's maths, pure) · `glsl.js` (the bend, the bloom, the outline
hull) · `botmesh.js` (the bot in code + the cel shade) · `swarm.js` (the bodies — no three.js: unit-tested) · `world.js` (sky, causeway, rails, pylons) · `strike.js` (STORM WORLD's lightning: when, which, where — pure) · `danger.js` (THE WARNING: red or blue, its pulse, its one line — pure) ·
`atlas.js` (one picture: the signs, the gun cards, the icons) · `gates.js` · `foes.js` (jelly, magenta, rocks, strays, the dome, every enemy's number) · `pods.js` (the pods' glass canister, built in code) · `hunters.js` (THE UFO, his missiles + tank · THE BRUTE, his parts + lane) · `fx.js` · `hudgl.js` (the
count + the special's tag) · `lasers.js` (the laser gates) · `leader.js` (THE LEADER: his plates, the crack, the repair, the end, his ring) · `beam.js` (MEGA BOT's laser) · `quake.js` (his ground slam: the cracks + the wave) · `bossview.js` (THE BOSS: his body, the sky's beams + blasts, the warning's lanes, his numbers) · `ray.js` (his lasers in the air) · `mega.js` (MEGA BOT's body, walk + pivots) · `labels.js` (every other number + icon) · `model.js` (the packed models) · `pose.js` (a stop + a ride: when what is where, pure) · `ride.js` (the mothership, its light, the warp) · `view.js` (one renderer, the tiers). The PAGE:
`controls.js` (the drag) · `stage.js` (the loop) · `endscreen.js` · `cues.js` (the sound hooks) · `ears.js` (calls them) · `sound.js` · `mix.js` · `sfx.js` ·
`sfx-set.js` (generated) · `lab.js`. THE SITE (P4A): `meta.js` + `index.js` (the cartridge) · `logic.js` + `director.js` (solo: play → final) · `screen.js` (the site's half round the same `stage.js`) · `runlog.js` (the packed log + its word, pure) · `lines.js` (the board's id, the rival, every line, pure). Art: `assets/botblitz/` (built by
`scripts/build-botblitz-assets.py`), credits in its CREDITS.md + on the lab's panel (a .md never deploys).

## THE RULES
- 60 ticks a second, `FP` 1000 = one unit, integers only; no `Math.random`, no Date, no frame clock (the unit test reads the source for them).
- A run = the rules' VERSION (`RULES`, now 12: in the run, its hash + its result) + the seed (+ the zone it started in) + the log of `[tick, x]` changes (`engine.js#replay`, `hashOf`).
- START AS ONE, with a pistol. The first four pairs only give: ten or more come out of them whatever you take.
- A pair is taken by the army's CENTRE at its tick; exactly on the middle = the left one. A glowing ring marks that centre. ÷ floors, × and + stop at 1,999 (`COUNT_MAX`, a last net: there the count says MAX); what a − below 1 does: THE LEADER.
- **+ AND − COUNT AS YOU SHOOT:** one hit = 1, live (−2, −1, 0, +1 …). Only the NEAREST pair is lit, from 14.4 units (2 s) ahead, + only a lit pair counts. **× ÷ AND THE GUNS ARE
  LOCKED.** The live numbers sit in the run (`run.rows[i].l / .r = { op, n }`), hashed; `rowAt`'s row is never written. A hit is WORTH more later (`worthAt`: 1 · 2 from
  beat 22 · 3 from 50 · 4 from 75 · 5 from 95) — by the course's distance, never the army's size. A rock has its own scale (`chipAt`).
- THE SHAPE is a pure function of the count: half width 0.4 at one, 2.15 at 100, 2.55 at 150 — and never wider: THE COLUMN (YOUR ARMY, below). What touches a rail is squashed there; contact uses
  that shape and the bodies are drawn in it.
- THE STEERING: the centre can always go 1.2 units each way or more (`REACH_MIN`). Its top speed is 1,120 FP a tick (`CX_MAX`): an 80 ms rail-to-rail swipe asks 1,117.
- ONE LIST of at most 48 things (`THINGS`: kind, place, HP, phase … all hashed), rocks included; THE BOSS is not in it (`run.boss`). Nothing may ever be dropped for want of room: a test counts it (P3E).
- The rules eat the SMOOTHED thumb (`stage.js#tick`: ~80 ms critically damped, rounded to FP) — what you see is what decides.
- **THE SPEED** (`army.js#speedAt`): 7.2 units a second until 1:00, then up to +30 % by about 3:00 (P3E; before: 1:30 to 4:00), by the DISTANCE alone; what a pair is worth is worked out with the shorter firing time (`fireAt`, `approach`).
- **THE SCORE** (`scoreOf`) = 10 a unit rolled + 10 a bot at every stop of the mothership (`run.bank`; the bots stay); 20 a bot at the first ship after a RAMPAGE. THE BOSS beaten = + 10,000 at once, then OVERTIME: 20 a unit, 20 a bot at every ship (never 40).
- One tick, in order: the thumb → the course ahead comes alive → THE FIRE → the special → the things → the gate.

## YOUR ARMY
P4B, the owner: a big army is worth something. The rules: `engine.js` (`touched`, `savers`, `saveState`), `army.js`, `tuning.js#SAVE / WIDE`. The picture: `swarm.js` (`wall`, `pile`, `smash`), `view.js` (`saving`, `blow`), `pose.js#slowAt`.
- **THE ARMY SAVES YOU:** he is cracked and a hit would end the run. Had he **200 bots or more as that hit first touched the army** (`T.c1`: the count as that tick began), he lives. Half of THAT number is gone in all, what the hit itself took is part of it; never below one, 3 s of safety, he stays cracked. **At most twice a run** (`run.saves`, in the state, the hash, the result). A SHIELD goes first. A − or ÷ that takes everybody still ends it: his own choice.
- **ONE ROW = ONE HIT** (`rowOf`): rocks side by side roll one after another within a tick, so one may stand a step nearer than its neighbour; they are the same hit, and all of it is thrown aside.
- **WHAT THE SCREEN PROMISED IS KEPT:** the colour is the rules' own answer (`saveState`: 0 nothing to say · 1 too few · 2 saved). Whole runs of both players test it: blue as the tick began = saved, red = the end.
- **THE COLUMN:** from 150 bots (`WIDE`) the crowd only gets longer, BACKWARDS. Its front, his place + the shooting distance stay as at 150; ONLY THE SHAPE OF 150 ROUND HIM CAN BE HIT, the tail is drawn and never hit. **No hole behind the crowd (P4C, `tailSlots`):** the tail stands on the crowd's own grid, its two shoulders filled first; in a hard swing a row never stands more than `SHEAR` aside of the one before it. A loss is still a share of the whole army; the fire is that of the same twelve guns at any size.
- **THE MOMENT, ~1 s:** the nearest bots leap before him and pile up into a blue wall (`PILE`, five rows of seven); the blow lands on it at 0.26 s; the wall and half the army fly off to both sides, the rest closes round him, the count whirs down, in red what it cost (the hit's own numbers wait: one number, the whole price). **PICTURE + RULES SLOW DOWN TOGETHER** (`slowAt`, one factor on the one clock in `stage.js`): nearly still until the blow, full speed again at 0.55 s, nothing catches up; the thumb goes on. BOTS SAVED YOU! under the score, with THE BOSS there at 43 %. A blue light at the edges, the camera a step nearer. THE BOSS's beam ends at the wall (`bossview.js#shield`). Sounds: rock-hit, gate-flip, bot-lost.
- **THE WARNING (P4C, the owner: felt, not read; `danger.js`, the rules' own word for it `engine.js#warnOf`):** RED = one hit on him ends the run · BLUE = the army saves him. THE COUNT'S COLOUR BELONGS TO IT ALONE: healthy = white digits + a cyan frame; a loss shakes the count, a gain bumps it, only the small numbers are red or blue.
  - **RED** (cracked, and fewer than 200 bots or both saves used), from the crack on: light red digits, a red frame, the ring at his feet beats; the outer 40 px of the picture glow deep red, a beat every 0.95 s, started together with `alone-heart` — the only time it plays. DON'T GET HIT! for 2 s (at most once in 10 s), then SAFE AT 200 BOTS or NO SAVES LEFT. After 6 s glow + heart sink to half; under a laser of THE BOSS the edges rest. Reduced motion: a steady glow.
  - **BLUE** (cracked, he would be saved): blue digits, frame + ring, no pulse, no heart; 2 SAVES LEFT · 1 SAVE LEFT. Red → blue: one flash + gate-good, at most once in 5 s, up to 0.3 s late; blue → red at once: it NEVER shows blue when a hit would end the run (tested over whole runs). A gate that takes everybody is a choice, not a hit.
  - A SHIELD, MEGA BOT, a ride: white digits, no line. ONE line at a time under the count; BOTS SAVED YOU!, a loss's number and THE BOSS's words go first. Cracked = the broken frame, its cracks filled dark.

## THE LEADER
The first bot is YOU (P3C). The count still includes him: 1 = he is alone. `LEAD` (tuning.js), in the state (`cr` cracked, `sf` safe ticks), the hash + the replay.
- **HIS OWN WIDTH:** 0.35 units each side of `run.cx`. All that can hit HIM is judged against that, never the army's width: an edge hit only costs drones.
- **A ROCK REACHES HIM LATER THAN THE ARMY:** it takes its drones once, at first touch, rolls on through the army and hits him only if it still covers his width as its middle passes his line. A laser gate also takes its drones once and is
  judged against him when he gets there (`T.st` 0 → 1 → 2).
- **A DIRECT HIT:** gray steel over his width · a numbered rock there, if at first touch it had more left on it than he had drones · a laser gate whose gap leaves out his width · THE UFO's missile, its middle within 1.05 units of him · THE BRUTE's charge over his width · LOSING THE LAST DRONE (a hit or
  a − that would bring the count under 1; landing exactly on 1 is none). Crowds take only drones while he has any; the UFO's beam never takes him, not even alone. ALONE crowds hit him, a − does too, a ÷ does nothing; if both gates of a pair would, the better one does nothing: there is always a right answer.
- **THE FIRST ONE CRACKS HIS ARMOUR,** then 3 s (`safe`) nothing touches him but the gates, and those never bring him under 1 or crack him in that time. **A SECOND ONE WHILE CRACKED ENDS THE RUN** (`out`, with what hit him) — unless THE ARMY SAVES HIM (below).
- **THE REPAIR:** every stop of the mothership up to the 4th (`mends`; P3E, 7 before), and every SHIELD, always. ARMOR REPAIRED (white + cyan, 1.2 s, as the last plate snaps on) only if he really was cracked; the 4th ship says LAST REPAIR (under it if both); from the 5th on, with a cracked leader, NO REPAIRS (the `bank` event's `last` 1 · 2). The words stand in the sky, on a ride in the middle: never on the bank's, the score or a zone's name (`stage.js#mended`, `lastWord`). Nothing cracks him during a SHIELD, a stop or as MEGA BOT; he comes out of MEGA BOT as he went in.
- **ALWAYS A WAY THROUGH:** never gray in both middle lanes at once (but in MEGA BOT's own stretch; an AVALANCHE leaves one whole half), every laser gap holds his whole width within 1.2 units of the middle: tested over many courses with 1, 50, 200 and 500 bots (tests/botblitz-leader.test.mjs).
- **The picture** (`leader.js`, on hero-bot.glb, recoloured in the shader): 2.35 drones big, a white body, one blue band, a thick navy line, the gun he has, a bright ring at the exact centre. The drones stand round a hole (`swarm.js#HOLE_X / HOLE_F`), never in it. He is
  drawn once more over the guns' flashes + the target spots, at his own depth: no light ever covers him, a real thing before him does. CRACKED: 0.15 s still, one red flash at the edges, four plates fly off; from then on a navy body in a near-white line, a white head, a small
  red core that beats, a thin pale plume, a red ring, the count's frame red + broken. THE REPAIR: the plates snap back one by one, a white flash. THE END, ~1 s: he breaks apart, what hit him stays in view, the drones left power down, the count keeps its number and goes dark. In a blow + at the end he is drawn before what hit him (`uNear`).

## THE EVENTS
`step(run, ev)` pushes: `gate` (+ `miss`: how many more the other side had · `best`: both were red and this was the better one) · `flip` (a − reached 0, then +) · `down` (shot down; `n` bots back; `gold`) · `trade` (1 : 1) ·
`crash` (a rock; `share` of it, gray too) · `burst` (on the shield) · `gone` (a thing left the road) · THE UFO: `hunt` (he is there) · `lock` (a missile is on its way to `x`) · `blast` · `swoop` · `lift` (his beam took `n`) · `gone` with `n` = he got away with them, for good · THE BRUTE: `roar` (the lane at `x`) · `charge` · `trample` (it cost `n`) · `slam` (into the rail) · `part` (`n` 1 the plates, 2 an arm) · `stray` · `special` · `spent` (`s` 0 = the minigun) ·
`volley` · `boom` · `zap` · `mega` (he stands) · `fading` (his last second) · `crush` (he ran over something; `whole` = it broke, `rain` = the bots it gave) · `unmega` (the burst) · `slice` (a laser gate took `n`) · `clean` (it took nobody) · P3E: `avalanche` (the shout) · `pick` (a right one, `k` of seven) · `rampage` · `calm` (it is over) · P3G: `wall` (its numbers stand, `n` = the run's how-manieth), `down` + `through` (the first rock of a wall: 2 = the weakest, 1 = another) · `clang` (a hit on the door) · `wave` (a slam or a salvo, `wp`) · `dock` (the mothership comes; `ride`, `zone`) · `bank` (`n` bots, the score `from` → `to`) · `undock` · `crack` (`by`, `x`) · `repair` (`how` 0 = the ship, 1 = a SHIELD) · `out` (`by`, `left` = the drones that still stand).

## THE GUNS
Columns = 1 + one per 0.34 units of width, never over 12; each shoots the NEAREST target straight ahead within 14.4 units, then the lit pair: a wide army splits its fire over both gates.
Hits a second = 2 + 0.5 a column (PISTOL) · 4 + 1 (RIFLE) · 12 + 1.5 (MINIGUN). One approach: 1 bot + PISTOL 5 · 30 + RIFLE 20 · 300 + MINIGUN 60, some 45 of them faced.
PISTOL → RIFLE is for good. THE MINIGUN IS TIMED: 10 s, then the RIFLE again; the ring round the army drains. Later gun gates offer it again: it starts anew, never stacks. Who has the
RIFLE already finds that gate's other card (bots).

## THE ENEMIES
| internal id | the owner's look | what it does |
| --- | --- | --- |
| `blob` | green jelly | stands (a clump, or right across the lane); trades 1 : 1, only the part of it the army meets |
| `ufo` | the black villain ship, neon green | THE HUNT: three missiles, then the swoop — "THE UFO" |
| `brute` | the big orange bruiser | comes with every gun, marches, charges — "THE BRUTE" |
| `rogues` | the magenta army | spiky shapes of their own (at most 80 drawn) that run at you; fewer as they are shot; trade 1 : 1 |

**BESIDE A PAIR: ONE DANGER, never two** (`course.js#DEAL`, dealt so that the shares hold; P3D): a rock or two ~40 % of the pairs · one of the UFO's missiles ~24 % (all three pairs of a hunt, nothing else beside them) · THE MAGENTA AMBUSH ~15 % (a squad of a
fifth of the expected army, more later, straight at you) · a laser gate ~4 % · nothing ~16 %, always the first pair of a sector + a MINIGUN's. None before 0:25. Jelly + magenta crowds of their own are 60 % of P3A's size.
THE TELEGRAPH (never red) lies solid over the crowd between two dark edges and fills from its middle as the blow comes. HP stands over each head; TWO NUMBERS NEVER STACK: a thing's
number (and a pod's icon with it) fades while it would lie on a pair's sign (`foes.js#see`), a pack's while it would lie on the brute's; under MEGA BOT only the three nearest say theirs.

## THE AVALANCHE
`AV` (tuning.js), P3E; roles `G` + `A` × 3 (4 behind THE BOSS): once in every hand from ~1:04 on (P4B: THE COURSE, SHUFFLED RUNS). "AVALANCHE!" and dust over the horizon, a second and a half and more later the first row: each fills HALF the road with two steel rollers that touch (a third drum between them in the
picture, so a row reads as one wall), 70 % of them the other half than the row before. No gates. The first has 5 rows, 66 ticks apart; the later ones three beats of them (four behind THE BOSS), the second 43 – 46 ticks apart, then 38 – 41, in OVERTIME 34 – 36 (P4B), one steady pace each. **Half the road is free, in time, at any size:** 1, 50, 200, 500 bots, tested; who starts 12 ticks late is still not hit himself but in
one row of 150. A row over a wide army is ONE hit, no more than one gray rock always cost. A SHIELD holds, MEGA BOT never meets one. `paper` charges it its own cost, not a gray rock's.

## RAMPAGE
`RG`, P3E: SEVEN RIGHT PICKS IN A ROW. Right = the gate that leaves at least as many bots as the other would have (`miss` 0) and no direct hit on the leader; weapon gates + the first four pairs count neither way; a wrong pick empties it. **The count's own frame** (`hudgl.js`) fills in seven GOLD pieces, clockwise from its bottom
left corner, whole or cracked; the ding climbs a note a pick, the seventh blinks. Full: "RAMPAGE!", 5 s of thick gold fire at the nearest enemy or numbered rock ANYWHERE across the road, else at the gate he faces; never at a pod, never at gray (gray is drawn over the shots). The frame drains as its timer.
It waits for a ship, an avalanche and MEGA BOT to pass. Then a gold ×2 stands by the score until the next ship has paid ("465 BOTS × 20"), and the streak starts from zero.

## THE UFO
`UF` (tuning.js), P3D. THE VILLAIN. A HUNT (role `U` × 3 + `u`) = three pairs with one missile each, then THE SWOOP on two beats without a pair (`ufoBeats`: counted like `megaBeats`, so the seconds hold at the later speeds). P3E: at the start of every even sector from the 3rd on, the first at ~1:06.
- **WHILE HE HUNTS** he hovers at the top of the page (y 70 – 180, ~92 px wide), out of reach, no number. **A MISSILE:** a wide green ring follows you while the pair is lit; as you pass the pair it snaps tight, four wedges close on it (LOCKED: a crosshair, not only a smaller ring), and 54 ticks later it lands, ~13 units before the next pair's line: swing away, then do the math. Locked, it keeps level with you and only stops following sideways.
- **THE BLAST:** radius 1.4; 45 % of the drones that stand in it; the leader only if its middle is within 1.05 of him. Can't be shot. A SHIELD stops it, MEGA BOT is immune.
- **THE SWOOP:** low into range for 3 s, follows you, lifts drones (never the leader) 1.5 × as fast as the old saucer. His number is ALWAYS his health (0.6 × the saucer's); what he stole shows only in his tank. SHOT DOWN: all of it rains back + 10 % of the expected army. HE GETS AWAY: gone for good, nothing carried over.
- **The picture** (`hunters.js#createUfo`, villain-ufo: 6 parts with the tank's glass, 3,428 triangles): a bright green line round the whole of him (without it he is gone before the Black Hole), an eye that follows you, launchers that kick, a tank that lights up with little blue bots in it; he banks into every turn.

## THE BRUTE
`BR` + `BR_HP` (tuning.js), P3D. HE COMES WITH THE GUNS: after every MINIGUN gate + every ROCKETS or LIGHTNING pod two beats or more without a pair (`bruteBeats`), he + a pack of jelly or magenta, whether you took the gun or not. In sight as you reach the gun: first the problem, then the tool.
- **ALL HIS DISTANCES ARE AHEAD OF THE LEADER** (`T.acc`): he keeps pace with you, you never roll past him. He marches; every hit shoves him back: a special's full fire stops him, the RIFLE only slows him.
- **THE CHARGE:** at 6 units, or 3 s after he came into reach: the roar (0.7 s) locks the side you are on, one solid orange lane with dark edges as wide as he is (its middle 2.25 off the road's); it lies ON the road, under what stands there. Then down it into the rail: stunned 1.5 s (stars), double damage, over the rail. Always gone before the next pair lights up.
- **IF HE HITS:** 40 % of the drones × the share of him the army covers, once; a direct hit on the leader if he covers his width. SHOT DOWN: 10 % of the expected army rains out.
- **HIS HEALTH** at 100 expected bots: 60 with the MINIGUN, 240 ROCKETS, 215 LIGHTNING (the brief's starting values were 90, 380, 260); in MEGA BOT's stretch 12. **His damage:** at 2/3 the plates fly off, at 1/3 an arm goes + he limps, at 0 he drops to his knees, then bursts into bots. LIGHTNING shows the frame inside him.

**THE DOOR BRUTE** (`BD`, P3E) takes his place from the 5th sector on: 70 % of his health, down the MIDDLE of the road, never after you. A steel door covers one half of him, yours at first; every 75 ticks he brings it to the other half and holds it over his head for the 18 ticks before.
**ONLY THE LEADER'S PLACE DECIDES** (`engine.js#hurt`, once): on the open side every hit counts + pushes, on the door side every hit clangs; overhead nothing is covered. The same roar, lane + charge, and nothing hurts him while he charges; the crash knocks the door out of his hand: stunned, double damage. MEGA BOT breaks both.
His number stands over his OPEN half, over his head, never on what you shoot at (1.4 × the others'; beside him only the two nearest jellies keep theirs). The door is the ninth part of brute.glb, hidden on the plain one.

## THE ROLLING ROCKS
Four lanes, 1.9 units wide, 2.4 units a second towards you, in sight for more than 3 s. TWO KINDS, told apart at a glance:
- **NUMBERED** (`ROCK`: P3C: plain matte sandstone, dark cracks that glow WHITE as it breaks, a big white number): a hit takes 7 off (`chipAt`: 8 from beat 50 · 9 from 66 · 10 from 88), at 0 it breaks. In the first minute the RIFLE breaks one it faces from the start of its range; later it
  leaves about half, the MINIGUN, ROCKETS + the ARC clearly less. One that reaches the army takes (the number left + up to 30 % of the army, `ROCK_PCT`, by the part of its number that is left) × the share of the rock the army covers, ONCE. A fifth bigger
  numbers than P3A's, and they grow with THE THREAT. About one in five is GOLD (solid, shiny, the only gold rock): a small number (≤ 50), strays or a SHIELD inside (P3D: never ROCKETS or LIGHTNING, nothing to hit could be promised there).
- **GRAY STEEL** (`STEEL`: a bolted block, a glowing red seam, NO number): no gun of the army's hurts it; every shot stops on it, sparks and clangs. A square hit costs 20 % of the army (`STEEL_PCT`) × the share covered, never the last
  bot, and it is what most often reaches THE LEADER. Only MEGA BOT breaks it.
Under 0.3 units of touch = free. **AT THE GATES** (`gateRocks`): beside half of the pairs from 0:25, one, from beat 26 on now and then two of the four lanes, mostly in front of the better gate; it is by 9.5 units before the line: time to swing back.
**THE ROCK STORM** (`storm`, role `W` + `w`): two beats (~6 s) without a pair, once a run since P3E: in the 2nd sector (THE AVALANCHE is its big brother). Gray down the outer lanes, left, right, left, one every 1.25 s; numbered ones in the middle between them.
50 bots weave free, 200 swing from rail to rail, 500 stay clear by moving early (tested by steering each through every storm of 20 courses).

## THE WALL
P3G, the owner. `WALL` (tuning.js), role `H` (`course.js#theWall`): FOUR NUMBERED ROCKS IN ONE ROW fill the road, one a lane, at one speed; no gap, no edge, at any size. Four different numbers close together, one the weakest, in any lane: find it, get there, shoot it down. Nothing marks it.
- **WHERE:** the last beat before the ship's in the 3rd, 5th, 7th … sector (the first at about 2:00), a beat of its own without a pair, nothing dangerous beside it; it took a pair's or rocks' place, it does not come on top. Never in a hunt, an avalanche, MEGA BOT's or a brute's stretch, THE BOSS's sector.
- **WHERE THE LEADER STANDS DECIDES** (`engine.js#facing`, `wallAim`; as at the DOOR BRUTE + THE BOSS): every gun is on the rock he faces, all four in turn on the crack between two. An army too wide to bring him before an outer rock faces it from as far out as he can go (`army.js#wallX`).
- **THE NUMBERS ARE SET AS THE PAIR BEFORE IS TAKEN** (`WALL.tell`, 19.5 units off; event `wall`): the weakest = what 60 % of the expected army breaks in time if it faces it 0.7 s after it came into reach (`wallShots`), never more than THIS army can. The others 18 – 25, 38 – 50 and 60 – 75 % above it.
- **THE HOLE:** the first rock down opens its lane (`run.wo`); **the leader rolls through the hole of the WEAKEST rock, shot down in time → nothing is lost, at any size, no red number (P4A).** Any other hole: what is left of the others costs what a numbered rock costs, all of it together never over 14 % (`WALL.most`) for an army that stands before the open lane. Not opened = four numbered rocks at once. A SHIELD holds; RAMPAGE, ROCKETS, LIGHTNING + the MINIGUN work on it.
- Tested: 1, 50, 200, 500 + 3,000 bots, five places, every lane, every wall of three courses: always a way through, no crack; waiting in the middle always worse. State: `wi`, `walls`, `wo`, `wc`, `wd`, all hashed.
- **THE PICTURE:** today's rocks, a little bigger (`foes.js#WALL_R`), so they touch each other + the rails; no numbers before the rules set them, and while it stands before you only ITS numbers show. Where two would touch, every second one stands a line higher. The bolts bend to the rock he faces (`wallShot`). It opens with stones to both sides, dust + a flash (`view.js`, `hole`). The run's first one says SHOOT THROUGH!, 0.7 s, one line in the sky just under the score, never over the road (P4B).

## THE SPECIALS
A pod — an upright SIX-SIDED GLASS CANISTER in code (P4B, `pods.js`: blue glass, a cyan glow, white caps, a navy line; the white icon on the glass, its number under it; MEGA BOT's 1.4 × as big), so nothing good looks like gray steel — is shot open (its number: 5 – 7), then touched: ROCKETS (10 s: three every 0.67 s, splash) · SHIELD (8 s: crowds + rocks burst on it, missiles + the UFO's beam do nothing; gates still
count) · ARC LASER (10 s) = CHAIN LIGHTNING: 2.5 separate strikes a second from the army's front to the nearest four ahead, off to the side too, 10 · 7 · 5 · 3 hits. ONE slot, a new
one replaces the old; its icon + a draining bar hang in an angled tag beside the count. STRAY BOTS idle by the rails and join by touch.

## MEGA BOT
A fourth special (`MEGA`), from a pod 1.4 × as big with his own icon that three hits open: the first at ~0:52 in every run (beat 18), then one in every hand, always the end of his sector (P4B); 8 s, each time with ANOTHER WEAPON (P3E) (`MG`, tuning.js). He IS the army: the count lives on, gates count by his centre.
- **THE JOIN** (48 ticks): the bots stream together, one flash, "MEGA BOT!"; the thumb steers all the while. `run.mk` (0 … 1000, in the state + the hash) blends the army's own width into his and back
  (`army.js#halfOf / longOf`), in the rules too: 1.375 units half width (P3A: 25 % bigger), so he steers nearly the whole lane.
- **THREE WEAPONS IN TURN** (P3E; `weaponOf` = (sector >> 1) % 3: laser, slam, missiles, then again). Each breaks gray steel, counts the lit gate he faces and rains about the same number of bots (`RAIN`). `WAVES` = a wave every so many ticks that reaches each thing once: **THE GROUND SLAM**, every 48 ticks, 10.5 units over the
  WHOLE road (a real jump, squash, a tiny freeze, cracks that glow in the slabs, a crest of light: `quake.js`; what it hits flies up + off) · **THE MISSILE STORM**, every 44 ticks, 15.5 units (two launchers behind his shoulders, `mega.js`, white missiles with blue noses, a rolling chain of blasts; 24 slots in fx.js, reused). His very first stretch has no brutes.
- **MEGA BOT'S LASER (`BEAM`; P3C, its shape P3D):** one beam that stops at NOTHING: crowds, enemies, numbered rocks, gray steel. 1.5 lanes wide (`half`), you aim it by steering. All it touches within 18 units (`far`) takes damage all the time (gray steel breaks after a third of a second), and there it ENDS, about 3/4
  of the way up the road you see (y ~290 at 390 × 844), in a ragged burning tip: it never touches a thing it doesn't hurt. It still counts the lit gate he faces. **A BEAM IN THE AIR, NEVER A LANE ON THE ROAD** (`beam.js`): out of his cannon down to chest height (`HANG`); rings of light race round it (their lower half goes behind it), arcs leap past its
  edges down to the road, two edges that wobble each on their own, a dark rim between it + the wide dim light on the road; a white core of about a lane, the arcs + the glow fill the width that cuts. Sparks, small explosions, a darker picture round it (`uDim`).
- **HIS STRETCH** (`course.js#stretchOf`; roles `O` + `*`): after his pod no pair until the mothership comes, the same stretch for everybody. Both contents are written in the course and one comes to life: WHO IS HIM meets jelly, magenta, a
  pair of brutes and five walls of gray steel, packed, from his first second to his last (the last wall is the burst's); who missed the pod rolls through five numbered rocks. Everything he breaks rains its bots (a thing's `g`), at most `RAIN` (30) % of the
  expected army a stretch: about 20 % in practice, so it never snowballs (P3C: still so, though the beam breaks more). Smashing gray = chunks, sparks, his stomp, the clang turned into a crash and 0.07 s in which everything stands still.
- **HE CRUSHES** crowds, rogues + rocks he touches, whole and free; missiles + the UFO's beam do nothing; a laser gate still cuts what his 1.375 units leave outside its gap.
- **THE BURST:** a 1 s warning, then the army again over half a second, with a wave that clears what is close ahead. Never in a laser gate or on a rock: he stays until it is clear.
- **The picture:** `mega.js` on `megabot.glb` (8,600 triangles, 282 KB): seven parts on their pivots, a step every `MG.step` (24) ticks, the lamp at the cannon's back end painted dark. Beside a lit pair the cannon ends UNDER the
  numbers; he never covers them. Loaded, uploaded + drawn once before the run (`view.js#warm`).

## THE LASER GATES
`LASER`: two low beams a side between posts at the rails, ONE gap (bright posts, a lit floor with chevrons up the lane). Built in code (`lasers.js`, one instanced draw). In sight for 3 s or more; at least 3 units clear of every
pair; never on a beat with rocks. None before beat 18; since P3B they are one of the dangers beside a pair (or alone in a `lasers` sector): three or four in a long run.
- **THE GAP** is sized from the EXPECTED army: 100 % of its width, 90 from beat 30, 80 from 50, 70 from 70 (`gapShare`), always where it can be reached. From beat 45 some slide at one steady speed.
- **THE COST** = the share of the army outside the gap × 40 % of the count (`cutAt`: 45, 52, 60, 70 % later), once, as its flanks reach the beams; at least one bot is always left; HIS own width must pass the gap too (THE LEADER). The OUTER bots go, red, over that side, with the
  number they cost at the beam; then the beams go out (nobody is seen walking through one). A clean pass: sparks at the posts.

## THE COURSE
**SHUFFLED RUNS (P4B, the owner):** until about 1:04 every run is the same lesson. From `SHUFFLED` (the 3rd sector) on every two sectors are A HAND: THE UFO, a gun with its brute, THE AVALANCHE, THE WALL + MEGA BOT, each once, in a drawn order, split between the two. MEGA BOT always ends his sector (his stretch runs into the ship); never the same one twice in a row, across hands neither; a real pair of gates between any two. HOW OFTEN a thing has come decides how gentle it is (the first avalanche, wall, brute), never the sector: the brute has his door from the second one on. **EVEN (P4C):** `handAt` draws WHAT COMES FIRST evenly among the things that fit, then the hand; the 4th sector has 13 beats, the 8th 12: each of the four opens 25 to 26 % of the runs (before: THE WALL 50, the brute 0). Every hand fits, tested for 2,000 seeds. Two runs differ by 60 % between 1:04 and THE BOSS (before: 0 %).
**THE SAFE PAIR (role `N`):** the first pair behind every ship from 1:04 on is + against +, the smaller 35 – 41 % of the expected army, the better one 25 – 40 % more, nothing beside it; it replaces that pair.
**NO MORE 9,999:** THE BOSS's blue pairs are + against + for 300 bots (30 – 38 %, + 25 – 40 %); after 1:04 no × 3, and every second × 2 is two blues (~40 %, + 25 – 45 %).
**A BIGGER ARMY:** `CURVE` 150 at 1:00 · 280 at 2:05 · 400 at 2:55 · 500 from THE BOSS on; `KEEP` 90 % of a pair is what the course expects him to keep; a magenta squad at most 120 %, a clump of jelly at most 60 % of the expected army.
`rowAt(seed, i)` = beat `i` (a pair or none + what stands before it), alone, in any order; frozen. It is written for an EXPECTED army it works out from its own pairs
(`planAt(seed, i)`: `e`, `aim`, `role`) — never for the player's. Seeds: `bb-test-2` = THE TOUR (the lab's own, 39 beats, ~1:50; P2B: a laser gate, then MEGA BOT, each alone first; P3B: gray steel, the storm + two rampages: every new thing alone first, then the mixes, then the plain
ramp) · `bb-test-1` = P1's gates · `bb-only-<id>` (`rock`, `steel`, `laser` too) = one thing · `bb-stress` · `bb-stress-combat` = everything at once · any other = the plain ramp.
**THE SECTORS** (P3A, their order P3E: ONE NEW THING A SHIP): the course is endless, in sectors of ~30 s (`lenOf`: 12 beats, 13 from the 6th, 14 from the 8th, a ride's empty beat in it); a stop ends each one. `compose`: 1st = the friendly minute · 2nd (~0:33) = the rock storm, MEGA BOT · from the 3rd (~1:04) on = the hands (above). (`MIXES` and the SHIELD beat are gone: SHIELDs come out of gold rocks.) A sector is then CHECKED: `paper` plays it on paper with an expected and a great army and reads what each keeps; more than `FAIR` % off its `BUDGET` = drawn again, at most `TRIES` times (the closest one is taken). The budget IS the
difficulty: one line a sector. `fits` never lets two beats without a pair follow each other (but the storm's own two); `dangers` deals what stands beside each pair; **TWO DANGERS THAT ONE MOVE DODGES** (P3E): once a sector from the 5th on, a gray wall over one half and a magenta squad down the same half, both gone before the numbers are reached. ("Hard math OR hard dodging" is RETIRED: ONE danger at a time beside a pair, never on its numbers.) Same seed = same course, on a phone or a server; `drawAhead(seed, run.next)` draws the
next sector one try a frame, so nothing ever waits for it. The tour + the `bb-` seeds are fixed lists.
**THE THREAT GROWS (P3B; until P4B the expected army stayed flat at about a hundred):** what makes a run harder is `THREAT`, the size of the rocks, squads + crowds against it. Both re-tuned in P3E; no crowd is bigger than P3D's were (`MOST`, `PACK_MOST`, `ROCK_MOST`, tested).
**THE TRICKY PAIRS** (`tricky`): × or ÷ against + or −. After full fire at the army it is aimed at, the two results are ~25 % apart early, 32 – 38 later, never under 10. Shot well the +/− side wins 55 of 100 early, 58 from beat 22, 61 from
44 (`liveWins`): **the locked gate is the wrong pick ~58 – 60 % of the time** (tested ≤ 65).
**CLOSER MATH (P3B):** the late pairs are both red and even: ÷2 beside a − of about the army's own size, never a − of thousands. P3C: "both red, take the ÷" is wrong 51 % of the time (66 before): no rule of thumb helps. Obvious pairs (over 2 × apart, or one side kills) after 1:30:
35 % at the army BEN really has, 44 % at the human-like player's. **THE THREE ARMIES (P3E):** every tricky pair is checked for a small, a typical + a big army and drawn again if it is obvious to the typical one.
**A RED THAT CAN TURN BLUE** (P2B): about one pair in seven holds a small − an army of the expected size turns blue if it faces it from the moment it lights; late or split, it stays red. Of every three pairs one is aimed at a smaller, one at the expected, one at a bigger army: 0.65 · 1 · 1.45 × it (`AIMS`), from beat 18 on 0.45 · 0.7 · 1.1 × (`LATE`). Round numbers, ×3 / ÷3 rare, no − or ÷ before 0:25, never more than four digits.
**THE LATE RAMP:** what a great army loses grows with it: both sides of a pair cost (role `D`: ÷ against a − only a much bigger army can choose), wide crowds, laser gates up to 70 %, bigger rocks; fewer free gains. No hard cap.

## THE BOSS
P3F, the owner. `fight.js` (rules) + `bossview.js` (picture), every number in `tuning.js#BS`. He has no name on the screen: BOSS.
- **HIS SECTOR** (`course.js#BOSS_K` = 8, right behind the 8th ship at about 4:00, all in the Black Hole): the 8th ship banks and is no ride. Beat 1 = a SHIELD pod (5) near the middle, nothing else; it repairs, ARMOR REPAIRED. Then only road: THE FIGHT'S OWN CLOCK (`run.boss.t`) places its pairs. Behind it a ride into the Warp Tunnel, won or not. 32 beats: the pod, 28 for his 59 s, one for a win in the last second, the ship, the ride's empty beat.
- **THE ENTRANCE** (150 ticks): nothing is hit, nothing fires, a waiting RAMPAGE (or any special's clock) waits too.
- **THE CLAW ROUNDS** (384 ticks, five at most): one pair (two of three blue, every third red, never a gun), then two CLAW LASERS. The leader's side picks the claw; is it gone, everything hits the other; a lit pair takes all fire first (`targetOf`). A hit counts 1, + 1 a full hundred bots, 4 at most (`hitWorth`). Claws 420 each, the core 1,130 (P4C, for the even shuffle): the ONLY two numbers to turn for the odds.
- **A CLAW LASER** locks the half the leader is on: 3 units wide, its middle 2.25 off; warning 1.5 s, then 1.2, then 0.9; the beam 0.3 s. **THE CORE** opens when both claws are gone or after five rounds (what is left hangs dead). **THE CORE ROUNDS** (8.5 s): the MEGA LASER over the whole road, one gap 3 units wide at −1.2, 0 or + 1.2, never where the leader stands; its warning 2 s, then 1.7, then 1.4 (120 · 102 · 84 ticks, the round shorter by the same; P4B), 1 s beam; 3.9 s open; one pair.
- **WHAT A LASER COSTS:** 40 % of the drones IN the beam, once a beam (`scorch`); on the leader a direct hit; a SHIELD stops it. Never a laser while a pair is lit. A way out from anywhere at 1, 50, 200 and 500 bots (tested, every one).
- **59 s after he arrives he flies off:** HE GOT AWAY, no bonus, the course goes on. **A WIN** skips the rest of his road: the ride comes at once and behind its full warp the skipped distance is added (it scores nothing), the next beat is the first of sector 9 (`drawAhead` has it ready during the fight). His beats count in nothing that grows (`rankOf`): the course behind him is as hard as it was behind the 8th ship.
- **The picture:** he hangs in the SKY at a fixed place on the page (y 60 – 190, 300 px of 390), whatever the army; charcoal + crimson in his own shader (no purple, no pink: a test reads the colours), a light line round all of him (drawn first, without depth: only the outside stays), four steel shutters. **ALL BOLTS BEND** to what is hit (`fx.js#shot`), so do the rockets + the lightning; that claw glows, its number is bigger, the other one is dim. During the fight a pair comes into view about a second before it lights, never under a laser; the road is empty while he arrives. Cracks from 2/3, the claw droops + smokes at 1/3, snaps off at 0 and falls beside the road. A minute before, as you ride into the Black Hole, his dark shape crosses the ring once.
- **HIS LASERS (P4C; `ray.js`, `look.js#raysOf`):** the WARNING lies on the road (a dark lane, only its front running down it is bright, a thin aim line from the claw's tip); the BURN is ONE straight round beam ON THE SCREEN from the claw's tip to the army, nothing painted on the road but a dim light beside it. 14 px at the tip, at the army EXACTLY the rules' width (tested at 1, 50, 200, 500 bots on two phones); it ends behind the round crowd (0.818 of the height). THE MEGA LASER = two fans out of his core, their inner edges on the gap's. A white core of a third at most, wobbling red edges, threads racing down, a white-hot pool + orange-white sparks; it ends as a thin white thread, and at the wall of bots when they save him. Over the crowd, under the chevrons, him and every number.
- **HE CHARGES FROM HIS BODY:** the light comes out between his shutters + out of his stumps. **THE SHUT CORE:** with no lit pair the bolts fly to the shutters and bounce off (`atShutters`, `KNOCK`: white sparks, the gray steel's clang, no hit); they glow half a second before they open. **HE'S GETTING AWAY!** (P4D, before: LAST CHANCE!; `fight.js#lastOpening`, two lines at 43 %): once, as the core opens for the last time; he starts to pull back.
- **THE SAME BEND AT THE DOOR BRUTE** (`view.js#doorAt`): every bolt that can reach him goes to the half the leader faces. Picture only.
- **P3G:** BOSS! is about 300 px wide and hits (`.is-boss`). HIS BARE HEAD (claws gone) is fitted between the score and y 195 by his real corners (`bossview.js#fitBare`, `BARE_TOP`); as he gets away he goes up BEHIND the score.
- **OVERTIME** (`run.ot`): gold in the ride, then in the place of the word SCORE until the run ends.

## THE STOPS
`DOCK` (tuning.js), all of it in the rules: the mothership comes at the end of every sector, 2 s (`ticks`); the stops of the 1st, 2nd, 3rd, 4th, 6th sector and THE BOSS's are RIDES to the next zone, 3 s (`RIDES`, `ride`). While it is there nothing can hurt the army, nothing fires, a special's time
stands still, you still steer and still roll. At tick 62 the army is BANKED: "465 BOTS × 10" stands under the ship, then "+4,650" pops up right under the score (P3D: never over a gate) and goes into it, which rolls up; every bot stays. THE LEADER is repaired here. After the sixth ride the run stays in zone 7: stops only.
The picture (`pose.js`, `ride.js`): the ship out of the sky, its light on the army; a ride lifts them up it (`swarm.write`'s `up`), the warp closes from the edges in the colour of the zone it LEADS TO (`ZONES[n].warp`: Mars hot orange · Frozen Moon ice-white · Alien City gold · Storm World teal · Black Hole white with a thin amber edge · Warp Tunnel cyan; its dark comes from the same colour, a new zone only names one), THE LOOK CHANGES ONLY BEHIND THE FULL WARP (`SWAP_S`), the zone's name shows
once when the warp has cleared (tick 124), and they stand again 0.5 s before the rules go on. The ship leaves up + to the RIGHT, never through the score, and is off the screen before it is put away (tested, phone + desk). Reduced motion: the warp without its streaks.

## THE AUTOPILOT
`bot.js`: it does the sums with the hits it can still land, faces the gate it wants, shoots what is ahead, goes round what it can't shoot, steps out of a missile's ring + out of the brute's lane, holds its fire on him while a special runs. `rule` = how often it
picks right (0 – 1), or `'live'` (always + / −), `'lock'` (always × ÷). **THE GAME IS TUNED WITH TWO (P3E):** **BEN** (`createHuman({ noise: .5, late: 5, blind: 0, rate: 150 })`: he lasted 5:17 on P3D, the owner himself 5:38) and **THE HUMAN-LIKE PLAYER** (P3B, `createHuman`): he misjudges close pairs (a bell of 0.7 on the logarithm of the two results' ratio), his hand is 18 ticks behind his eyes, and of every ten dangers he never reacts to three. P3C: he + the autopilot keep the leader's own width clear, more carefully once he is cracked.
P3G: both know THE WALL (`wallPlace`): they read the four numbers with their own error + look as late as they always do. **THE HUNT REPORT** (`scripts/botblitz-hunt.mjs --runs 500 --threads 6`; P3G: a line THE WALL: how many a run, how often opened, with the weakest, what it cost, how often it was the end): BEN, him, one who dodges all, one who never dodges, and (P3F) BEN up to THE BOSS with the human-like one in his fight; how many meet him, win, die, see him fly off: how long, what ends them, how often something dangerous is near, the obvious pairs minute by minute. P4B: + a line of the army at 1 / 2 / 3 / 4 minutes, the saves, `--times 3` (an army three times as big at 2:00) + `--orders 10` (the order of events of ten runs, how much two differ); both players know when the army saves them (`bot.js`). Targets (P4B): BEN a median
of 3:20 – 3:50, at most 40 % past 4:00; the human-like one 2:10 – 2:50, under 6 % dead before 1:00; no cause over 50 / 45 % (tests/botblitz-hunt.test.mjs keeps it there). **THE OLDER REPORT** (`scripts/botblitz-report.mjs --runs 500 --sum`, ~27 s; `--spread 60` = how equal the courses are) is in the pass log; its order is pinned in the tests.

## THE DRAG
FREEFALL's: relative, one finger, every coalesced sample; let go only by its own lift or an empty glass (THE GHOST THUMB rule). A screen-width swipe = 1.1 ×
the lane. What the rails keep back leans on the army; turning back answers at once (no dead zone).

## THE SWARM
One body a bot up to TWELVE, then about one for every three: 61 at 150, 115 at 300, 187 at 500 and past it (`bodiesOf`; from 150 on they stand in rows straight behind him, P4B): fewer, bigger robots with clear gaps (the owner). A loose pack, rows further
apart than files; a soft spring each (the crowd flows), a grid for the neighbours' push. The bodies' size + spread (`kin`) fill the rules' own shape, side by side at a rail. New bots are
born IN the gate's line and run in; the lost go over the rail, up the beam, or out from the blow; a loss the bodies hide is shown with copies (≤ 70). Losses to a crowd or a beam come in
batches, ten a second. THE FIRE: the two foremost bodies of 24 columns, in a golden-ratio stride (never a volley), ≤ 96 bolts in the air; a bolt ends where the rules' shot lands.

## THE BOT
A ROBOT, not a bubble (the owner, P2): a bright blue ball, ONE BOLD WHITE BAND at each bot's own slant, two big blue feet under it, an antenna with a pale tip. One geometry (602
triangles), one instanced draw (+ its shadow, + its twin in the glow's scene); per bot two vec4s. Cel: the toon material + a 3-step map, a hard highlight, a dark step at every edge. NO
outline on the army; the hull outline is the models' + the gates'. The rogues have their own spiky geometry (`spikeGeometry`).

## THE MODELS
`model.js#loadModel`: (`loadUnits`: THE UFO + THE BRUTE, in parts, their own sections) the pod 4,999 triangles, the mothership 12,412. Their colours are pushed in the
shader (saturation × 1.75) and outlined, so they read at 40 px. THE MOTHERSHIP's are painted by its model's radius (P3C, `ride.js`): a bright blue hull (~#3F85FF on the screen), one wide white band, white towers, navy seams, cyan lights: yours, at a glance. One that can't be fetched is played without; its number + telegraph still show.

## THE GATES
**GRAY = LOCKED, COLOUR = SHOOT IT** (the owner, P3A). × ÷ = a thick plate of bright brushed STEEL, a big bolt in each corner, a dark number; only the frame has a colour (× whole, ÷ split). Shots ricochet: sparks off its foot, a dent
each (the last eight are seen), the clang; the number never moves, a thin pale edge keeps it clear of whatever stands before it. A plate (a gun's too) is SOLID: what is behind it is hidden (`solid`, depth only), its glow too (`shade`, black in the glow's scene): shots never bleach the number. + − = GLOWING GLASS, the whole panel ELECTRIC BLUE or hot RED (− with a jagged edge), a white number that pops with each hit. A GUN GATE = the same steel (P3B: it can't be shot either, cut at its corners like its frame) in a GOLD frame with a thick navy line, no glow (P3C: a prize), a big dark card with the gun's
silhouette + its name: the picture tells it from ×2. Through 0: a white flash, then colour AND frame change together, never a blend (red to blue goes purple);
exactly 0 is white; the flash is over in 0.07 s and the new blue shows at once. Digits of one width, redrawn at most ten times a second. The gate the centre faces brightens; the other's PANEL is a little darker, its numbers stay pure white (P3B), never gray. The panel leans back so its face looks up at the
camera; the numerals are ≥ 47 pt tall two seconds out (`view.numeralPt(14.4)`; four digits stand lower, so their red shows round them) and are drawn OVER everything. "+15 MORE": small + white on the side you missed, 0.7 s, no buzz, no
shake. The better of two reds gives a blue ring + the good sound, no jolt. **DEATH ON A GATE** (P3B): the picture holds ~1.6 s before the end card: both gates whole, the sum ("46 − 129") over the lane and, lit on the other gate, what it would
have left ("= 23", never a word that could be a direction). Both come from the rules' own `gate` event (`from`, `n`, `miss`); when that gate kills too there is no second line. A gate comes + goes by its SIZE (0.17 s, white).

## THE ZONES
The looks, never the rules (`look.js#ZONES`): 1 DEEP SPACE (dark blue, cyan rails) · 2 MARS (pale stone; the one bright zone, no bloom: white cores, the colour, a navy edge) · 3 FROZEN MOON (P3E: dark slate, because gray steel vanishes on a pale road; ice-blue joints, snow along the rails, ~40 soft flakes) · 4 ALIEN CITY (charcoal, warm gold rails) ·
5 STORM WORLD (P3E: deep teal, pale joints, thin slanted rain, its sky + lightning P4C: "STORM WORLD" below) · 6 BLACK HOLE (near-black, thin white-gold edges: `thin`) · 7 WARP TUNNEL, for good (black glass; white streaks race past in the track and out of the crest: `streak`, each many times longer than its step a frame, so they flow and never flicker).
**STORM WORLD (P4C; `strike.js` + the sky's own shader in `world.js`):** a strike every 5 to 8 s: one of three bolts (`sky/bolts.webp`, only its light, ADDED) out of the clouds down to the horizon, left or right of the score, never the same twice running, sometimes mirrored: on, half, on, gone in 0.35 s. The clouds light up from inside, their bright edges most, a short light on the water and the rail of that side, gone over 0.8 s; every third time the clouds alone. Never a white screen, never more than two flashes in a second, no sound. Reduced motion + the end card: only the soft light in the clouds. The bolts are loaded and freed with the painting.
Nearly every ship brings a new zone. Gates, bots + enemies keep their colours everywhere. Only this zone's painting and the next one's are on the phone (`world.js#ready`): fetched, decoded off the page's thread and uploaded while this
zone is played; the old one is freed at the change. The seven paintings are 884 KB in all.

## THE EFFECTS
One mesh of quads (bolts, muzzle flashes, sparks, rings, the aim's mark, the telegraphs, the rockets, the arc). Under the gates' numbers, over their glass. A × = the shockwave from the army's own middle + the crowd kicked outward
(`swarm.kick`) + the gate's sparks. BIG FLASHES: one every 0.36 s at most (`view.js#big`). A gray rock breaks in 3D chunks with a red seam's sparks. **THE WORDS (P3C, `labels.js`):** bots gained or lost always say BOTS. What his stretch rains is ONE number under the count that adds up (`tally`: "+13 BOTS"); a gain flies into the count (`gain`); losses are ONE red number that adds up while the hits come close together (`loss`: "-54 BOTS", in a white line), out of the count's tag, which shakes once. By day light can't add up: a white core, the colour, a hard navy edge.

## THE COUNT
HANGS UNDER THE ARMY (the owner, P2): from the last row down, but never lower than a fixed place (P4B: y 730 of 844, about 615 of 676; the long tail runs on under it, there its plate is solid) — never between the army and the next pair, at any size or
swing. Drawn in the GL picture at the phone's own 3× (kit/hudpaint.js paints it from `.bb-count`), 41 pt digits, commas, an angled tag with a pointer up. Blue /
red fades to cyan THROUGH WHITE (a straight mix passes the enemies' colours).

## THE SCORE
Small, at the top in the middle, under the notch: the word is the page's, the number the GL picture's (`labels.num`, no page write a frame), over the sky and never over a gate. Commas everywhere. The best score is this browser's (`bb:score-p3e`: P3E is much harder, so best scores
start fresh; the older keys are no longer read).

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
locked gate (`metalOf`: the columns' own round read back), a rock rolling + losing its number, the brute's steps, the UFO's beam as he comes down, the magenta army's charge. `quietly(true)` = ticks nobody watches.
`contact`, `gate-count`, `army-fires` come many a second: the player limits them.

## THE SOUND
The files: `scripts/build-botblitz-sounds.py` (from the owner's Downloads folder, copy only) → `assets/botblitz/sound/` + the generated `sfx-set.js`: SET (65, 1,067 KB: the game's; the test's limit is 1,080) and LATER (empty since P3F;
never loaded). Credit: ElevenLabs. `sfx.js` plays on the site's one engine (docs/audio.md): all of it fetched + decoded before a run; locked, muted, off, away or a missing file = a play that does
nothing and queues nothing; leaving stops everything at once. `sound.js` says what plays when:
- **THE DING:** one a count-up, 14 a second at most, up a five-note scale (`noteOf`); a red gate's notes low, a blue one's higher, capped a tone over the bell (3.4 kHz); from the bottom at each new pair. Through 0 = gate-flip.
- **Gates:** good = gate-good + bots-join; − and ÷ = gate-bad, but the better of two reds = gate-good, a little lower (P3B); a gun = gun-up; a shot on × ÷ or a gun = gate-metal, 4 a second at most.
- **THE GUN:** one voice for the whole army on its own steady clock (pistol ≤ 6, rifle ≤ 8 a second), the minigun a loop, gun-down as its ring runs out.
- **Warnings:** missile-lock (the owner's take 2; cut so that its beeps end in the bang, the loudest of them: it stands clear over the rest), tripod-warn as the brute roars, rogue-charge, and the UFO's beam, which swells as he comes down. **Enemies:** a trade, a death and a hit each have theirs; a rock rolls louder as it nears, cracks at half.
- **THE HUNTERS (P3D):** missile-fire (take 1) with the lock, the rockets' boom for the blast, the old saucer's beam + crash for the UFO; the old walker's two steps (with his feet), warning, stomp + death for the brute, rock-crack for his plates + arm, rock-hit + mega-stomp as he hits the rail. Never the clang: that means "can't be shot".
- **GRAY STEEL (P3B, no new files):** a shot on it = gate-metal, it rolls like a rock, a hit = rock-hit + a low clang; under MEGA BOT = the clang, a deep rock-boom and his stomp at once.
- **MEGA BOT:** mega-join as the bots run together, say-megabot as he stands, a soft mega-stomp a step, mega-cannon every 0.44 s in place of the army's gun, mega-burst. **THE LASER GATES:** laser-hum swells over the last 3 s and
  stops as the beams go out; laser-slice only when some are lost.
- **THE LEADER (P3C):** armor-crack is a WARNING (all else gives way), armor-fix as the plates snap back, alone-heart a quiet loop ONLY while THE WARNING is red (P4C), one beat with the glow; from red to blue gate-good, quietly.
- **P3E:** say-avalanche (take A) over avalanche-rumble (take 2, its swells evened out; a loop for as long as the rows roll), say-rampage (take A). The announcer says ONE word at a time (`sound.js#speak`): a second one waits, and is dropped if it would come more than 1.4 s late. The door clangs like gray steel, the slam is mega-stomp, the storm the rockets' launch + boom. Snow and rain are silent.
- **THE BOSS (P3F):** one second of nothing, boss-enter, then say-boss · boss-charge for every warning, played so that it ends as the beam fires (`CHARGE_S`) · boss-laser · boss-hit, 4 a second at most · boss-claw-break · small booms, half a second of nothing, boss-boom · say-overtime in the ride. As he flies off: missile-fire, slow + low. His shut core (P4C): gate-metal, quietly, at most every 16 ticks.
- **THE STOPS:** ship-arrive as it comes, ship-bank with the number, zone-warp on a ride; no gun meanwhile.
- **The run:** START = run-start under "BOT BLITZ"; the end = run-over; a new best (only over an earlier one) = then say-record with new-best under it. PLAY AGAIN cuts what is left.
No music: the game takes the site's when it joins it (the owner).

## THE MIX
`mix.js` holds every number (the files are all one loudness). Announcer > warnings > flip + big booms > dings > enemies + small sounds > guns; each class has its own voices, and those above it push it down for a moment. Then a
limiter and a ceiling: nothing leaves over −1 dBFS. `node tests/integration/botblitz-mix.mjs "<chromium>" --base http://localhost:PORT [--out <dir>]` plays real runs into an offline context and reads the peak, the clipping, the
classes' weight and how far a warning stands over the rest (`--out` keeps the WAVs). **What only the owner's ears can judge:** is the ding a joy after two minutes · is the flip a jackpot (LAB → HEAR THE JACKPOT) · do the guns stay
behind · does the metal say "no" without nagging · are the three warnings told apart · is the announcer clear over a fight · does the walker's step land with its foot · is it loud enough beside the site's other games.

## THE END CARD
P3F, the owner; the game's own (`endscreen.js` + `.bb-fin*`; the shared `.final` only gives the buttons). Made for Safari on his iPhone (402 × 676 free), every line at a share of the height, so 375 × 600 fits too; nothing scrolls, every line is ONE line. From the top: the header · how it ended · THE SCORE · the record line · **TIME** (P3D, `clockOf`: minutes + seconds out of the run's own ticks, stops + rides count; no clock in the run) · THE PICTURE · the zone + the biggest army · PLAY AGAIN · SHARE | CITY.
- **HOW IT ENDED** (`titleOf`): beaten = BOSS DESTROYED in gold · met him = REACHED THE BOSS · else the cause (gray steel = FLATTENED, a laser gate = SLICED, a missile = BLASTED, the brute = TRAMPLED …; no word of its own = DESTROYED, never TIME'S UP).
- **THE RECORD LINE** in the lab (`recordLine`; on the site THE RIVAL's lines, below), the first that fits: NEW RECORD (· WAS …) · BOTH CLAWS LEFT / ONE CLAW LEFT / CORE 38% LEFT · HE GOT AWAY · OVERTIME 0:47 · 1,240 SHORT OF YOUR BEST (within a quarter) · YOUR BEST ….
- **THE PICTURE** is the stage itself: the camera comes down (`view.js#card`), everything but the road + the zone is put away, the leader lies there in pieces (`leader.js#wreck`: each piece's place is written down).
- **BOSS DESTROYED** (P3G): his broken crimson claw lies beside the wreck, on that card only (`bossview.js#CLAW`, `claw`), the camera a step further back; no foe draws a ring or a number on any card.
- **NO STUTTER:** built once with the stage, its glows drawn once while the game loads (`card.warm`: 0.2 s on a slow phone the first time), its words written while he falls apart (`stage.js#fill`).
- `resultOf(run).boss`: 0 not met, 1 met, 2 beaten. A run with ANY lab switch is never kept (`lab.js`: every key of the address but `sound` + `panel`). Placeholder, in the lab only: SHARE (says SOON); on the site BOARD stands there until the share card comes.

## THE LAB
**No switch = the real game:** a new random course every run. `?zone=1…7` (a REAL run from that zone's minute, with the army the course expects there + the rifle) · `?show=stop|ride` (starts just before the mothership comes) · `?show=avalanche|rampage|door|mega|slam|missiles` (P3E: the shout / one right pick before the frame is full / the brute with the door / MEGA BOT's pod with the laser, the slam, the missiles) · `?show=saved|column|pods` (P4B: cracked, 320 bots, a sure hit; `&count=150` = not saved / 150, 300, 500 bots in turn / the four pods, each beside gray steel) · `?show=wall` (P3G: a pair before the first wall, with the army the course expects; `&count=400` = a wide one) · `?show=boss|core|overtime|ends` (P3F: one beat before the SHIELD pod with 40 bots / both claws gone, the MEGA LASER next / just after a win / every end card, a tap for the next) · `?weapon=laser|slam|missiles` (with `?pod=mega`) · `?show=storm|ufo|brute|armor` (just before the rock storm / a hunt's first missile / a MINIGUN gate with the brute behind it / a sure hit on the leader, then a mothership that repairs him; `&count=N` = the army there) · `?count=N` · `?gun=pistol|rifle|minigun` · `?pod=rockets|shield|arc|mega` (starts with it) · `?rival=1` (P4A: a made-up BILL, KIM + SAM above you, for the run + the end card; `?show=ends` holds every new line too) · `?enemy=blob|ufo|brute|door|rogues|rock|steel|laser|avalanche|wall|both` (only that one; 40
bots + a rifle unless told) · P4C: `?show=danger` (red with 120 bots, blue with 230, red again with no save left) · `?show=claw|megalaser` (straight into the warning, `&count=`) · `?show=lastchance` · `?zone=5&show=strike` (lightning every 2 s) · P4D: `?show=lost` (the graphics drop after 3 s) · `?seed=` · `?slow=1` · `?stress=300|combat` · `?fps=1` · `?auto=1|worst|still` · `?tier=0|1|2` · `?dpr=N` · `?bloom=0` ·
`?open=0` (no opening) · `?panel=1` · `?sound=0` (silent, this visit; SOUND ON / OFF in the tab is kept, `bb:sound`). The LAB tab holds them. `window.__bb`: `hold()`, `skip(ticks)`, `ask(x)`, `press(p)`, `run()`, `info()`, `meter`.

## THE GAME
P4A. A cartridge (docs/cartridge.md), SOLO only (`SOLO_ONLY`: its card offers PLAY NOW, no room). ONE game: `screen.js` runs the lab's own `stage.js` and gives it the site's half. Everything loads when it is played: nothing at boot.
- **START:** the title stands there → the touch asks the server for the course (THE PROOF) → the run. MUSIC: the site's own under the game's sounds (`index.js#musicFor` asks for `mood:late`; the song that already plays goes on); music off = off. No day or night look.
- **PLAY AGAIN** = the next match at once (`kit/again.js`), a new course, the scene stays warm. CITY goes home. **BOARD** opens the console's one block (`ui/end-board.js`) in a sheet: GLOBAL TOP 10, ☐ FRIENDS ONLY = YOUR TABLE.
- **A LOCKED PHONE, an app switch:** the world stands still; back = PAUSED · 3 · 2 · 1. **A REFRESH in the middle:** the same course from the kept steps (`bb:run`, written down as the page hides or goes), after PAUSED · 3 · 2 · 1; it counts. Steps gone = NOT COUNTED · PAGE RELOADED. A refresh on the end card shows the card again.

## THE PROOF
P4A; `api/_lib/botblitz.js` (pure judge) + `api/report.js` (`bbStart`, `bbEnd`). The server writes `rooms/{CODE}/bb/{matchId}/{uid}` itself: no database rule names it, no phone can write it.
- **START `{ bbGo, rs }`:** the seat, the game, the page's RULES → stamped ONCE with the server's time; the SEED is the server's. Another RULES version → the page is loaded again BEFORE the run (`bbGo: ''` asks as the title comes up). The answer carries a signed ticket, for a room that is gone by the end.
- **END `{ bbEnd }`:** the packed steering log, once, ≤ 200 KB. The report then replays it with the same engine. Only the replayed score counts; a word over (log, score) that does not fit = refused.
- **THE CLOCK:** faster than its own length less 2 s = refused · later than 1.25 × its length + 60 s = HELD. **THE HOLD** (`/admin`'s HELD LIST; the card says YOUR SCORE IS BEING CHECKED): late, more than 287,549 points (1.5 × the best of BEN's 500 runs), longer than 12 minutes.
- **NO SIGNAL:** no answer in 4 s at the start = the run plays, NOT COUNTED · NO SIGNAL. At the end the log is written down first (`profile/queue.js#keepParcel`), sent when the line is back, for seven days, counted once (`o: 1` + the ticket when the room is gone).
- **THE SWITCH:** `switches/botblitz` = false in the database stops the counting at once, no deploy (NOT COUNTED · BOARD CLOSED). While the game is hidden only the owner's + his testers' runs count.
- **THE COST:** a 5.8-minute run replays in 0.21 s cold, 0.03 s warm; 9.5 minutes 0.35 / 0.04 s, 12.5 minutes 0.28 / 0.04 s.
- **ITS OWN RECORD** (the cheat review): a run's result lies under `results/{CODE}_{matchId}_bb` (`report.js#bbKey`), read by its own player alone. Under the match's plain name a host's run could stand in the place of a match to come: its winner got nothing.
- **ONE RUN AT A TIME** (seed shopping): `rl/bb_{account}` + `rl/bbu_{uid}` (P4D: the phone too) keep the times of the starts (20 minutes, server-only). A run during which the same account took another start is refused (`two at once`); at most 40 starts in 10 minutes (`botblitz.js#STARTS`).
- **WHAT NO CHECK STOPS:** a script that works out a good run from its seed and sends it in real time. THE HOLD is the net.

## THE BOARD
`botblitz-r13` (`lines.js#BOARD`), BEST SCORE, one row a player. **EVERY CHANGE OF THE RULES STARTS A FRESH BOARD (the owner, Dec 25):** RULES up → a new id, the old one into `RETIRED_BOARDS` (rows kept, never shown); tests/botblitz-lines.test.mjs holds the two together. The tab opens on your own row with the player above in sight (`near`, core/boards.js + board/view.js: rows down to yours are fetched at once; past the 100th the foot says your place).

## THE RIVAL
P4A, the owner: "I got to beat Bill's high score". `lines.js`, pure. THE RIVAL = the friend with the lowest best above yours; no friends or none above = the next name on the board of all. Names are asked ONCE, as the run starts.
- **THE END CARD, one line, the first that fits:** NOT COUNTED · … / YOUR SCORE IS BEING CHECKED · NEW RECORD · PASSED BILL · FIRST SCORE · NOW BEAT IT · NEW RECORD · WAS 26,404 · the boss's lines · BILL · 640 TO GO (within 25 % of this run) · YOU LEAD YOUR FRIENDS (P4B; without friends TOP OF THE BOARD) · YOUR BEST …. Until the server answers: SENDING YOUR SCORE or the plain line; it changes once, in its place.
- **THE RUN, in the place of the word SCORE:** within 2,000 points BILL · 640 TO GO; past him PASSED BILL for 3 s, then the next or SCORE. No sound, no flash, not in the boss fight, not in OVERTIME.

## THE PRIVATE TEST
P4D. Friends play the hidden game by ONE link, `https://www.neonspeakeasy.com/#test=<secret>`; everybody else sees nothing. **When the game goes live none of this is needed any more:** `isHidden` turns every part of it off by itself (no tester, no link, nothing kept); then delete `api/_lib/gtest*.js`, `bbrun*.js`, `js/profile/test-link.js`, `css/test-link.css`, `js/admin/bb-test.js`, their calls + the nodes `gtest`, `bbrun`.
- **THE SECRET** (192 random bits, `gtest-pure.js#newSecret`) is made by the server and kept in `gtest/botblitz/s` only: never in the code, a log, an audit line, a picture or the saved file. Behind the `#` it never reaches a server's log.
- **A TESTER** = his pid in `gtest/{game}/in`: of this ONE game, no role, no admin, no radio, no other hidden game. Only the server writes it (no database rule names the node); SECRET in the backup lists: no restore brings a link or a tester back.
- **THE DOOR** (`gtest.js#mayPlay`: the owner or this game's testers) is asked at `bbStart`, at `bbEnd`, when a run is COUNTED (`report.js#reportableGame`, for himself only: never the guests of his room) and when a held one is released. Shut = not counted, also a run that was still going. It is asked for the player who is PAID too (`mayBePaid`): his phone may wear another card by then.
- **NOTHING A PHONE SENT GOES RAW INTO A TRANSACTION:** an object whose `toString` throws, thrown inside one, hangs the whole server process for everybody (the review found it): `typeof x === 'string'` first, outside.
- **/admin, BOT BLITZ TEST** (`js/admin/bb-test.js`): MAKE LINK (a new secret, the old one is dead; 8 players a link) · COPY LINK · TURN OFF (the link + all testers; scores + kept runs stay) · REMOVE (one friend, and the link with him; the others stay) · a line per player · SAVE TEST RUNS.
- **THE PHONE:** index.html takes the secret off the address at once; `profile/test-link.js` (loaded only then) lays its cards over the boot screen: JOIN AS BILL? · or HAVE YOU PLAYED ON NEON SPEAKEASY BEFORE? → I’M NEW (the usual sign-up) / I PLAY HERE ALREADY (BRING YOUR CARD) → YOU’RE IN (only after the server wrote him down) → the game's own card. Off, wrong, old, full: THIS TEST LINK IS OFF. ASK BEN FOR A NEW ONE. Ten wrong tries a device in 10 minutes, 40 an address in an hour.
- The phone learns what it tests with its profile (`tests`, sent to testers alone) → `config.js` `__nsTester` → `isOwnerTest`. Never `setOwnerPhone`: that shows every hidden game.
- **KNOWN:** who knows the board's id can read its names + scores (`/api/board` answers everybody).

## THE KEPT RUNS
P4D. While the game is hidden the server keeps every run it judged, the owner's + the testers', for 30 days, up to 200 a player (`api/_lib/bbrun.js` + `bbrun-pure.js`; the nodes: docs/data-model.md "bbrun/"). A failing record never costs a score.
- **A ROW opens at GO, closes at END.** Still open at his next GO, or after 30 minutes = LEFT, with the tick he was at when the phone could still say it (`was`); a late END still closes it. States: open · left · judged · counted · held · refused · off (the switch) · shut (the door).
- **ONE REPLAY** for the count + the record: `judge(node, watch)`; `createWatch` reads the engine's events + state, writes nothing. The row: score, length, biggest army, the army at every full minute, gates + how many right, rampages, saves, cracks · the order of the big things · WHAT ENDED IT (`whatOf`: the beat of the thing's number says which steel it was) · the red seconds · the biggest loss within 15 s · THE BOSS · the phone's note (kind, screen, quality, frame times, first start, graphics lost; never believed).
- A refused run's log is kept up to 60,000 letters (`REFUSED_LOG`), a longer one not at all.
- **THE FILE:** `node scripts/botblitz-real.mjs <file>` replays the runs of its own RULES, compares them with the stored rows and prints them beside the two test players on the friends' own courses; runs 1 to 3 of a friend stand apart. In public docs friends are A, B, C, D. The file is never committed.

## LOST GRAPHICS
P4D (`stage.js#onDrop`, `rebuild`; FREEFALL's way). The phone takes the picture away (`webglcontextlost`) → the run holds at its tick → a new canvas, a new view, the warning's picture + sound hooked up again (`view.watch`) → PAUSED · 3 · 2 · 1 → on with the same count, warning and special. In the background it waits for the return. Eight times in vain: YOUR PHONE STOPPED DRAWING, BACK to the game's card; the run is LEFT. `botblitz-lost.mjs` takes it away by force in a run, in THE BOSS's fight, at a save, with MEGA BOT, on the end card, three times in one run.

## THE FIRST START
P4D. BOT BLITZ's card is open → its modules, three.js, the first sky + the leader are on their way (`index.js#ahead`, `needs.js`) before the tap on PLAY NOW. The numbers: docs/games/passes/botblitz-p4d.md.

## THE SPEED
The gate (SIDEWAYS's): p50 ≤ 17.5 ms, p95 ≤ 20 ms, ≤ 1 % of frames over 20 ms. `shots.mjs --page "botblitz-lab.html?stress=combat&zone=1" --sizes 390x844
--dsf 3 --fps 3000 --cpu 4` (+ zones 2 – 7, `?show=stop&auto=1&open=0`, `?show=ride&auto=1&open=0`, `?show=storm&…`, `?show=avalanche|rampage|door|slam|missiles&…`, `?show=ufo|brute&…`, `?show=boss|core&auto=1&…`): the numbers in each pass's log. THE COMBAT SCENE = the widest army (topped up, so it never ends), the minigun, rockets + the
arc, every enemy, rocks, pods, a sliding laser gate + MEGA BOT (`&pod=mega` starts as him) — already full at its first frame. Every enemy is loaded, uploaded + drawn once before a run starts (`view.js#warm`), the digits' pictures too (P3D: the first number cost a frame), and the four BIG words, BOSS!, SHOOT THROUGH!, BOTS SAVED YOU! + HE'S GETTING AWAY!, each in an element of its own that stands there unseen (P3G: a word that size cost two frames as it came): no stutter at the first one. A `--fps` run draws on the REAL compositor and takes the timing lock: the software one reads the whole
canvas back every frame and `--cpu` multiplies that wait (31 – 37 % over 20 ms with 2.5 ms of the game's own work). The owner's iPhone (`?fps=1`) is the proof.
