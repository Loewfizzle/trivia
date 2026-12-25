# BOT BLITZ — the game's doc

A crowd runner for one thumb: YOU are the first bot, the big white one; from him alone, with a pistol, your army rolls up a space causeway, shooting straight ahead; a pair of gates fills the lane every
2.75 s (gently faster from 1:30), enemies + rolling rocks come between them, you drag to choose, dodge + aim.
**THE HEART (the owner): mental math under time pressure.** Every pair has a right and a wrong answer; a wrong one usually means you gained less, sometimes that you lost
more, now and then that you die.
**LAB ONLY** (`/botblitz-lab` — unlisted, noindex, nothing counts): no `GAMES[]` row, no meta, no cartridge yet. Game id `botblitz`, CSS prefix `bb-`.
The owner's decisions: docs/games/plan.md "BOT BLITZ". Passes: P1 (the core run) = docs/games/passes/botblitz-p1.md · P2 (combat) =
docs/games/passes/botblitz-p2.md · THE SOUND PASS = docs/games/passes/botblitz-sound.md ·
P2B (MEGA BOT, the laser gates, three fixes) = docs/games/passes/botblitz-p2b.md · P3A (the endless run, the zones, the score) = docs/games/passes/botblitz-p3a.md ·
P3B (THE HUNT: gray rocks, hunters beside the pairs, the rampage, a run of ~2:30) = docs/games/passes/botblitz-p3b.md ·
P3C (YOU ARE THE LEADER: his armour, MEGA BOT's laser, one colour one meaning, a score ten times bigger) = docs/games/passes/botblitz-p3c.md ·
P3D (THE HUNTERS: the UFO's missiles + swoop, the brute who comes with the guns, a laser that ends, the TIME on the end card) = docs/games/passes/botblitz-p3d.md.
**THE HOOK (the owner, P3B): GRAY HUNTS YOU, THEN MEGA BOT SMASHES IT.** Gray steel can never be shot, gates or rocks; only MEGA BOT breaks a gray rock, with his laser or his body (P3C).

**ONE COLOUR, ONE MEANING (the owner, P3C):** blue + white = yours · red = bad (gates, losses, damage) · GOLD = a prize (a weapon gate's frame, the gold rock: nothing else) · gray = can't be shot · green = jelly + THE UFO's danger (his missiles' ring, his beam) · ORANGE = THE BRUTE's (his lane) · pink = the magenta army. A warning on the road
is never red. No new purple: only the Deep Space painting is left of it, until it is replaced.

**Standing:** modern / futuristic only · no pills · no emoji · upright iPhone first · green, magenta + purple belong to the ENEMIES (never a gate, the HUD or
the army) · the delivery folder's working label never shows · enemy names stay EMPTY until the owner names them (`tuning.js#ENEMIES`): in the lab they are GREEN, UFO, BRUTE, MAGENTA; an end card says only what they did.

## THE FILES
`js/games/botblitz/` — the RULES (pure, integers): `tuning.js` (every number) · `army.js` (its width, reach, columns, what a gate makes of
it) · `course.js` (the beats + the tricky pairs) · `engine.js` (the run, the fire, the enemies, the log,
the replay) · `bot.js` (the autopilot + the human-like player). The VIEW: `look.js` (the zones, the colours, the camera's maths, pure) · `glsl.js` (the bend, the bloom, the outline
hull) · `botmesh.js` (the bot in code + the cel shade) · `swarm.js` (the bodies — no three.js: unit-tested) · `world.js` (sky, causeway, rails, pylons) ·
`atlas.js` (one picture: the signs, the gun cards, the icons) · `gates.js` · `foes.js` (jelly, magenta, rocks, pods, strays, the dome, every enemy's number) · `hunters.js` (THE UFO, his missiles + tank · THE BRUTE, his parts + lane) · `fx.js` · `hudgl.js` (the
count + the special's tag) · `lasers.js` (the laser gates) · `leader.js` (THE LEADER: his plates, the crack, the repair, the end, his ring) · `beam.js` (MEGA BOT's laser) · `mega.js` (MEGA BOT's body, walk + pivots) · `labels.js` (every other number + icon) · `model.js` (the packed models) · `pose.js` (a stop + a ride: when what is where, pure) · `ride.js` (the mothership, its light, the warp) · `view.js` (one renderer, the tiers). The PAGE:
`controls.js` (the drag) · `stage.js` (the loop) · `endscreen.js` · `cues.js` (the sound hooks) · `ears.js` (calls them) · `sound.js` · `mix.js` · `sfx.js` ·
`sfx-set.js` (generated) · `lab.js`. Art: `assets/botblitz/` (built by
`scripts/build-botblitz-assets.py`), credits in its CREDITS.md + on the lab's panel (a .md never deploys).

## THE RULES
- 60 ticks a second, `FP` 1000 = one unit, integers only; no `Math.random`, no Date, no frame clock (the unit test reads the source for them).
- A run = the rules' VERSION (`RULES`, now 7: in the run, its hash + its result) + the seed (+ the zone it started in) + the log of `[tick, x]` changes (`engine.js#replay`, `hashOf`).
- START AS ONE, with a pistol. The first four pairs only give: ten or more come out of them whatever you take.
- A pair is taken by the army's CENTRE at its tick; exactly on the middle = the left one. A glowing ring marks that centre. ÷ floors, × and + stop at 9,999; what a − below 1 does: THE LEADER.
- **+ AND − COUNT AS YOU SHOOT:** one hit = 1, live (−2, −1, 0, +1 …). Only the NEAREST pair is lit, from 14.4 units (2 s) ahead, + only a lit pair counts. **× ÷ AND THE GUNS ARE
  LOCKED.** The live numbers sit in the run (`run.rows[i].l / .r = { op, n }`), hashed; `rowAt`'s row is never written. A hit is WORTH more later (`worthAt`: 1 · 2 from
  beat 22 · 3 from 50 · 4 from 75 · 5 from 95) — by the course's distance, never the army's size. A rock has its own scale (`chipAt`).
- THE SHAPE is a pure function of the count: half width 0.4 at one, 2.15 at 100, 3.44 at 300, 3.9 at 5,000 — then only longer. What touches a rail is squashed there; contact uses
  that shape and the bodies are drawn in it.
- THE STEERING: the centre can always go 1.2 units each way or more (`REACH_MIN`). Its top speed is 1,120 FP a tick (`CX_MAX`): an 80 ms rail-to-rail swipe asks 1,117.
- ONE LIST of at most 36 things (`THINGS`: kind, place, HP, phase … all hashed), rocks included; the boss goes in there too.
- The rules eat the SMOOTHED thumb (`stage.js#tick`: ~80 ms critically damped, rounded to FP) — what you see is what decides.
- **THE SPEED** (`army.js#speedAt`): 7.2 units a second until 1:30, then up to +30 % by about 4:00, by the DISTANCE alone; what a pair is worth is worked out with the shorter firing time (`fireAt`, `approach`).
- **THE SCORE** (`scoreOf`) = 10 a unit rolled + 10 a bot at every stop of the mothership (`run.bank`; the bots stay).
- One tick, in order: the thumb → the course ahead comes alive → THE FIRE → the special → the things → the gate.

## THE LEADER
The first bot is YOU (P3C). The count still includes him: 1 = he is alone. `LEAD` (tuning.js), in the state (`cr` cracked, `sf` safe ticks), the hash + the replay.
- **HIS OWN WIDTH:** 0.35 units each side of `run.cx`. All that can hit HIM is judged against that, never the army's width: an edge hit only costs drones.
- **A ROCK REACHES HIM LATER THAN THE ARMY:** it takes its drones once, at first touch, rolls on through the army and hits him only if it still covers his width as its middle passes his line. A laser gate also takes its drones once and is
  judged against him when he gets there (`T.st` 0 → 1 → 2).
- **A DIRECT HIT:** gray steel over his width · a numbered rock there, if at first touch it had more left on it than he had drones · a laser gate whose gap leaves out his width · THE UFO's missile, its middle within 1.05 units of him · THE BRUTE's charge over his width · LOSING THE LAST DRONE (a hit or
  a − that would bring the count under 1; landing exactly on 1 is none). Crowds take only drones while he has any; the UFO's beam never takes him, not even alone. ALONE crowds hit him, a − does too, a ÷ does nothing; if both gates of a pair would, the better one does nothing: there is always a right answer.
- **THE FIRST ONE CRACKS HIS ARMOUR,** then 3 s (`safe`) nothing touches him but the gates, and those never bring him under 1 or crack him in that time. **A SECOND ONE WHILE CRACKED ENDS THE RUN** (`out`, with what hit him).
- **THE REPAIR:** every stop of the mothership up to the 7th (`mends`), and every SHIELD, always. That ship says LAST REPAIR; from the 8th on, with a cracked leader, NO REPAIRS (P3D; the `bank` event's `last` 1 · 2). Nothing cracks him during a SHIELD, a stop or as MEGA BOT; he comes out of MEGA BOT as he went in.
- **ALWAYS A WAY THROUGH:** never gray in both middle lanes at once (but in MEGA BOT's own stretch), every laser gap holds his whole width within 1.2 units of the middle: tested over many courses with 1, 50, 200 and 500 bots (tests/botblitz-leader.test.mjs).
- **The picture** (`leader.js`, on hero-bot.glb, recoloured in the shader): 2.35 drones big, a white body, one blue band, a thick navy line, the gun he has, a bright ring at the exact centre. The drones stand round a hole (`swarm.js#HOLE_X / HOLE_F`), never in it. He is
  drawn once more over the guns' flashes + the target spots, at his own depth: no light ever covers him, a real thing before him does. CRACKED: 0.15 s still, one red flash at the edges, four plates fly off; from then on a navy body in a near-white line, a white head, a small
  red core that beats, a thin pale plume, a red ring, the count's frame red + broken. THE REPAIR: the plates snap back one by one, a white flash. THE END, ~1 s: he breaks apart, what hit him stays in view, the drones left power down, the count keeps its number and goes dark. In a blow + at the end he is drawn before what hit him (`uNear`).

## THE EVENTS
`step(run, ev)` pushes: `gate` (+ `miss`: how many more the other side had · `best`: both were red and this was the better one) · `flip` (a − reached 0, then +) · `down` (shot down; `n` bots back; `gold`) · `trade` (1 : 1) ·
`crash` (a rock; `share` of it, gray too) · `burst` (on the shield) · `gone` (a thing left the road) · THE UFO: `hunt` (he is there) · `lock` (a missile is on its way to `x`) · `blast` · `swoop` · `lift` (his beam took `n`) · `gone` with `n` = he got away with them, for good · THE BRUTE: `roar` (the lane at `x`) · `charge` · `trample` (it cost `n`) · `slam` (into the rail) · `part` (`n` 1 the plates, 2 an arm) · `stray` · `special` · `spent` (`s` 0 = the minigun) ·
`volley` · `boom` · `zap` · `mega` (he stands) · `fading` (his last second) · `crush` (he ran over something; `whole` = it broke, `rain` = the bots it gave) · `unmega` (the burst) · `slice` (a laser gate took `n`) · `clean` (it took nobody) · `dock` (the mothership comes; `ride`, `zone`) · `bank` (`n` bots, the score `from` → `to`) · `undock` · `crack` (`by`, `x`) · `repair` (`how` 0 = the ship, 1 = a SHIELD) · `out` (`by`, `left` = the drones that still stand).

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

## THE UFO
`UF` (tuning.js), P3D. THE VILLAIN. A HUNT (role `U` × 3 + `u`) = three pairs with one missile each, then THE SWOOP on two beats without a pair (`ufoBeats`: counted like `megaBeats`, so the seconds hold at the later speeds). In MEGA BOT's sectors from the 4th on, in the storm's place, over before his pod; the first at ~1:37.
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

## THE ROLLING ROCKS
Four lanes, 1.9 units wide, 2.4 units a second towards you, in sight for more than 3 s. TWO KINDS, told apart at a glance:
- **NUMBERED** (`ROCK`: P3C: plain matte sandstone, dark cracks that glow WHITE as it breaks, a big white number): a hit takes 7 off (`chipAt`: 8 from beat 50 · 9 from 66 · 10 from 88), at 0 it breaks. In the first minute the RIFLE breaks one it faces from the start of its range; later it
  leaves about half, the MINIGUN, ROCKETS + the ARC clearly less. One that reaches the army takes (the number left + up to 30 % of the army, `ROCK_PCT`, by the part of its number that is left) × the share of the rock the army covers, ONCE. A fifth bigger
  numbers than P3A's, and they grow with THE THREAT. About one in five is GOLD (solid, shiny, the only gold rock): a small number (≤ 50), strays or a SHIELD inside (P3D: never ROCKETS or LIGHTNING, nothing to hit could be promised there).
- **GRAY STEEL** (`STEEL`: a bolted block, a glowing red seam, NO number): no gun of the army's hurts it; every shot stops on it, sparks and clangs. A square hit costs 20 % of the army (`STEEL_PCT`) × the share covered, never the last
  bot, and it is what most often reaches THE LEADER. Only MEGA BOT breaks it.
Under 0.3 units of touch = free. **AT THE GATES** (`gateRocks`): beside half of the pairs from 0:25, one, from beat 26 on now and then two of the four lanes, mostly in front of the better gate; it is by 9.5 units before the line: time to swing back.
**THE ROCK STORM** (`storm`, role `W` + `w`): two beats (~6 s) without a pair, once a sector from 0:40 on; in MEGA BOT's sectors from the 4th on the UFO's hunt stands in its place (P3D). Gray down the outer lanes, left, right, left, one every 1.25 s; numbered ones in the middle between them.
50 bots weave free, 200 swing from rail to rail, 500 stay clear by moving early (tested by steering each through every storm of 20 courses).

## THE SPECIALS
A supply pod is shot open (its number: 5 – 7), then touched: ROCKETS (10 s: three every 0.67 s, splash) · SHIELD (8 s: crowds + rocks burst on it, missiles + the UFO's beam do nothing; gates still
count) · ARC LASER (10 s) = CHAIN LIGHTNING: 2.5 separate strikes a second from the army's front to the nearest four ahead, off to the side too, 10 · 7 · 5 · 3 hits. ONE slot, a new
one replaces the old; its icon + a draining bar hang in an angled tag beside the count. STRAY BOTS idle by the rails and join by touch.

## MEGA BOT
A fourth special (`MEGA`), from a wide pod with his own icon that three hits open: the first at ~0:52 in every run (beat 18), then one a minute, at the end of every second sector; 8 s (`MG`, tuning.js). He IS the army: the count lives on, gates count by his centre.
- **THE JOIN** (48 ticks): the bots stream together, one flash, "MEGA BOT!"; the thumb steers all the while. `run.mk` (0 … 1000, in the state + the hash) blends the army's own width into his and back
  (`army.js#halfOf / longOf`), in the rules too: 1.375 units half width (P3A: 25 % bigger), so he steers nearly the whole lane.
- **MEGA BOT'S LASER (`BEAM`; P3C, its shape P3D):** one beam that stops at NOTHING: crowds, enemies, numbered rocks, gray steel. 1.5 lanes wide (`half`), you aim it by steering. All it touches within 18 units (`far`) takes damage all the time (gray steel breaks after a third of a second), and there it ENDS, about 3/4
  of the way up the road you see (y ~290 at 390 × 844), in a ragged burning tip: it never touches a thing it doesn't hurt. It still counts the lit gate he faces. **A BEAM IN THE AIR, NEVER A LANE ON THE ROAD** (`beam.js`): out of his cannon down to chest height (`HANG`); rings of light race round it (their lower half goes behind it), arcs leap past its
  edges down to the road, two edges that wobble each on their own, a dark rim between it + the wide dim light on the road; a white core of about a lane, the arcs + the glow fill the width that cuts. Sparks, small explosions, a darker picture round it (`uDim`).
- **THE RAMPAGE** (`course.js#rampageOf`; roles `O` + `*`): after his pod no pair until the mothership comes, the same stretch for everybody. Both contents are written in the course and one comes to life: WHO IS HIM meets jelly, magenta, a
  pair of brutes and five walls of gray steel, packed, from his first second to his last (the last wall is the burst's); who missed the pod rolls through five numbered rocks. Everything he breaks rains its bots (a thing's `g`), at most `RAIN` (30) % of the
  expected army a rampage: about 20 % in practice, so it never snowballs (P3C: still so, though the beam breaks more). Smashing gray = chunks, sparks, his stomp, the clang turned into a crash and 0.07 s in which everything stands still.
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
`rowAt(seed, i)` = beat `i` (a pair or none + what stands before it), alone, in any order; frozen. It is written for an EXPECTED army it works out from its own pairs
(`planAt(seed, i)`: `e`, `aim`, `role`) — never for the player's. Seeds: `bb-test-2` = THE TOUR (the lab's own, 39 beats, ~1:50; P2B: a laser gate, then MEGA BOT, each alone first; P3B: gray steel, the storm + two rampages: every new thing alone first, then the mixes, then the plain
ramp) · `bb-test-1` = P1's gates · `bb-only-<id>` (`rock`, `steel`, `laser` too) = one thing · `bb-stress` · `bb-stress-combat` = everything at once · any other = the plain ramp.
**THE SECTORS** (P3A): the course is endless, in sectors of ~30 s (`lenOf`: 11 beats, 14 late); a stop ends each one. A sector is composed from a budget of roles (`MIXES`: math · even · deadly · crowds · lasers, never the same
mix twice in a row; every second one ends in a rampage), then CHECKED: `paper` plays it on paper with an expected and a great army and reads what each keeps; more than `FAIR` % off its `BUDGET` = drawn again, at most `TRIES` times (the closest one is taken). The budget IS the
difficulty: one line a sector. `fits` never lets two beats without a pair follow each other (but the storm's own two); `dangers` deals what stands beside each pair. ("Hard math OR hard dodging" is RETIRED: ONE danger at a time beside a pair, never on its numbers.) Same seed = same course, on a phone or a server; `drawAhead(seed, run.next)` draws the
next sector one try a frame, so nothing ever waits for it. The tour + the `bb-` seeds are fixed lists.
**THE EXPECTED ARMY IS FLAT, THE THREAT GROWS (P3B):** `CURVE` stays at about a hundred from 1:00 on, what a real player has; what makes a run harder is `THREAT`, the size of the rocks, squads + crowds against it: 150 % at 0:45, 450 at 2:00, 820 at 4:30.
**THE TRICKY PAIRS** (`tricky`): × or ÷ against + or −. After full fire at the army it is aimed at, the two results are ~25 % apart early, 32 – 38 later, never under 10. Shot well the +/− side wins 55 of 100 early, 58 from beat 22, 61 from
44 (`liveWins`): **the locked gate is the wrong pick ~58 – 60 % of the time** (tested ≤ 65).
**CLOSER MATH (P3B):** the late pairs are both red and even: ÷2 beside a − of about the army's own size, never a − of thousands. P3C: "both red, take the ÷" is wrong 51 % of the time (66 before): no rule of thumb helps. Obvious pairs (over 2 × apart, or one side kills) after 1:30:
34 %, at the army the human-like player really has.
**A RED THAT CAN TURN BLUE** (P2B): about one pair in seven holds a small − an army of the expected size turns blue if it faces it from the moment it lights; late or split, it stays red. Of every three pairs one is aimed at a smaller, one at the expected, one at a bigger army: 0.65 · 1 · 1.45 × it (`AIMS`), from beat 18 on 0.45 · 0.7 · 1.1 × (`LATE`). Round numbers, ×3 / ÷3 rare, no − or ÷ before 0:25, never more than four digits.
**THE LATE RAMP:** what a great army loses grows with it: both sides of a pair cost (role `D`: ÷ against a − only a much bigger army can choose), wide crowds, laser gates up to 70 %, bigger rocks; fewer free gains. No hard cap.

## THE STOPS
`DOCK` (tuning.js), all of it in the rules: the mothership comes at the end of every sector, 2 s (`ticks`); every SECOND stop is a RIDE to the next zone, 3 s (`ride`). While it is there nothing can hurt the army, nothing fires, a special's time
stands still, you still steer and still roll. At tick 62 the army is BANKED: "465 BOTS × 10" stands under the ship, then "+4,650" pops up right under the score (P3D: never over a gate) and goes into it, which rolls up; every bot stays. THE LEADER is repaired here. After the fourth ride the run stays in zone 5: stops only.
The picture (`pose.js`, `ride.js`): the ship out of the sky, its light on the army; a ride lifts them up it (`swarm.write`'s `up`), the warp closes from the edges in the colour of the zone it LEADS TO (`ZONES[n].warp`: Mars hot orange · Alien City gold · Black Hole white with a thin amber edge · Warp Tunnel cyan; its dark comes from the same colour, a new zone only names one), THE LOOK CHANGES ONLY BEHIND THE FULL WARP (`SWAP_S`), the zone's name shows
once when the warp has cleared (tick 124), and they stand again 0.5 s before the rules go on. The ship leaves up + to the RIGHT, never through the score, and is off the screen before it is put away (tested, phone + desk). Reduced motion: the warp without its streaks.

## THE AUTOPILOT
`bot.js`: it does the sums with the hits it can still land, faces the gate it wants, shoots what is ahead, goes round what it can't shoot, steps out of a missile's ring + out of the brute's lane, holds its fire on him while a special runs. `rule` = how often it
picks right (0 – 1), or `'live'` (always + / −), `'lock'` (always × ÷). **THE HUMAN-LIKE PLAYER** (P3B, `createHuman`; WHAT THE GAME IS TUNED WITH): he misjudges close pairs (a bell of 0.7 on the logarithm of the two results' ratio), his hand is 18 ticks behind his eyes, and of every ten dangers he never reacts to three. P3C: he + the autopilot keep the leader's own width clear, more carefully once he is cracked.
**THE HUNT REPORT** (`scripts/botblitz-hunt.mjs --runs 500 --threads 6`): him, one who dodges all and one who never dodges: how long, what ends them, how often something dangerous is near, the obvious pairs minute by minute. Targets: a median
of 2:15 – 2:45, the top 5 % at 4:00 – 4:45, under 5 % dead before 1:00, no cause over ~45 % (tests/botblitz-hunt.test.mjs keeps it there). **THE OLDER REPORT** (`scripts/botblitz-report.mjs --runs 500 --sum`, ~27 s; `--spread 60` = how equal the courses are) is in the pass log; its order is pinned in the tests.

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
The looks, never the rules (`look.js#ZONES`): 1 DEEP SPACE (dark blue, cyan rails) · 2 MARS (pale stone; the one bright zone, no bloom: white cores, the colour, a navy edge) · 3 ALIEN CITY (charcoal, warm gold rails) ·
4 BLACK HOLE (near-black, thin white-gold edges: `thin`) · 5 WARP TUNNEL, for good (black glass; white streaks race past in the track and out of the crest: `streak`, each many times longer than its step a frame, so they flow and never flicker).
A zone lasts two sectors, ~1 minute. Gates, bots + enemies keep their colours everywhere. Only this zone's painting and the next one's are on the phone (`world.js#ready`): fetched, decoded off the page's thread and uploaded while this
zone is played; the old one is freed at the change. The five paintings are 750 KB in all.

## THE EFFECTS
One mesh of quads (bolts, muzzle flashes, sparks, rings, the aim's mark, the telegraphs, the rockets, the arc). Under the gates' numbers, over their glass. A × = the shockwave from the army's own middle + the crowd kicked outward
(`swarm.kick`) + the gate's sparks. BIG FLASHES: one every 0.36 s at most (`view.js#big`). A gray rock breaks in 3D chunks with a red seam's sparks. **THE WORDS (P3C, `labels.js`):** bots gained or lost always say BOTS. What a rampage rains is ONE number under the count that adds up (`tally`: "+13 BOTS"); a gain flies into the count (`gain`); losses are ONE red number that adds up while the hits come close together (`loss`: "-54 BOTS", in a white line), out of the count's tag, which shakes once. By day light can't add up: a white core, the colour, a hard navy edge.

## THE COUNT
HANGS UNDER THE ARMY (the owner, P2): from the last row down, clamped inside the screen + over the home bar — never between the army and the next pair, at any size or
swing. Drawn in the GL picture at the phone's own 3× (kit/hudpaint.js paints it from `.bb-count`), 41 pt digits, commas, an angled tag with a pointer up. Blue /
red fades to cyan THROUGH WHITE (a straight mix passes the enemies' colours).

## THE SCORE
Small, at the top in the middle, under the notch: the word is the page's, the number the GL picture's (`labels.num`, no page write a frame), over the sky and never over a gate. Commas everywhere. The best score is this browser's (`bb:score10`; P3C's
score is ten times bigger, so the older `bb:score` + `bb:best` are no longer read).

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
The files: `scripts/build-botblitz-sounds.py` (from the owner's Downloads folder, copy only) → `assets/botblitz/sound/` + the generated `sfx-set.js`: SET (54, 798 KB: the game's) and LATER (8, 186 KB: the boss + OVERTIME,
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
- **THE LEADER (P3C):** armor-crack is a WARNING (all else gives way), armor-fix as the plates snap back, alone-heart a quiet loop for as long as he is cracked.
- **THE STOPS:** ship-arrive as it comes, ship-bank with the number, zone-warp on a ride; no gun meanwhile.
- **The run:** START = run-start under "BOT BLITZ"; the end = run-over; a new best (only over an earlier one) = then say-record with new-best under it. PLAY AGAIN cuts what is left.
No music: the game takes the site's when it joins it (the owner).

## THE MIX
`mix.js` holds every number (the files are all one loudness). Announcer > warnings > flip + big booms > dings > enemies + small sounds > guns; each class has its own voices, and those above it push it down for a moment. Then a
limiter and a ceiling: nothing leaves over −1 dBFS. `node tests/integration/botblitz-mix.mjs "<chromium>" --base http://localhost:PORT [--out <dir>]` plays real runs into an offline context and reads the peak, the clipping, the
classes' weight and how far a warning stands over the rest (`--out` keeps the WAVs). **What only the owner's ears can judge:** is the ding a joy after two minutes · is the flip a jackpot (LAB → HEAR THE JACKPOT) · do the guns stay
behind · does the metal say "no" without nagging · are the three warnings told apart · is the announcer clear over a fight · does the walker's step land with its foot · is it loud enough beside the site's other games.

## THE END CARD
JAYWALK's layout on the console's own classes (`.final`, THE END NEON's header, STANDARD A's foot), in cyan: how it ended (P3C: gray steel = FLATTENED, a laser gate = SLICED; P3D: a missile = BLASTED, the brute = TRAMPLED; an end with no word of its own says DESTROYED, never TIME'S UP), THE SCORE, right under it **THE TIME** (P3D, the owner: "TIME 2:41", `clockOf`: minutes + seconds out of the run's own ticks, stops + rides count, it ends with the run; only here, no clock in the run; P3E's new card keeps it: a test guards it), YOUR BEST (or NEW RECORD · WAS …), the zone reached + the biggest army. A run with ANY lab switch
is never kept (`lab.js`: every key of the address but `sound` + `panel`). Placeholders: YOUR TABLE (three empty rows), SHARE (says SOON): P3E.

## THE LAB
**No switch = the real game:** a new random course every run. `?zone=1…5` (a REAL run from that zone's minute, with the army the course expects there + the rifle) · `?show=stop|ride` (starts just before the mothership comes) · `?show=storm|ufo|brute|rampage|armor` (just before the rock storm / a hunt's first missile / a MINIGUN gate with the brute behind it / his pod + laser / a sure hit on the leader, then a mothership that repairs him; `&count=N` = the army there) · `?count=N` · `?gun=pistol|rifle|minigun` · `?pod=rockets|shield|arc|mega` (starts with it) · `?enemy=blob|ufo|brute|rogues|rock|steel|laser` (only that one; 40
bots + a rifle unless told) · `?seed=` · `?slow=1` · `?stress=300|combat` · `?fps=1` · `?auto=1|worst|still` · `?tier=0|1|2` · `?dpr=N` · `?bloom=0` ·
`?open=0` (no opening) · `?panel=1` · `?sound=0` (silent, this visit; SOUND ON / OFF in the tab is kept, `bb:sound`). The LAB tab holds them. `window.__bb`: `hold()`, `skip(ticks)`, `ask(x)`, `press(p)`, `run()`, `info()`, `meter`.

## THE SPEED
The gate (SIDEWAYS's): p50 ≤ 17.5 ms, p95 ≤ 20 ms, ≤ 1 % of frames over 20 ms. `shots.mjs --page "botblitz-lab.html?stress=combat&zone=1" --sizes 390x844
--dsf 3 --fps 3000 --cpu 4` (+ zones 2 – 5, `?show=stop&auto=1&open=0`, `?show=ride&auto=1&open=0`, `?show=storm&…`, `?show=rampage&…`, `?show=ufo|brute&…`): the numbers in each pass's log. THE COMBAT SCENE = the widest army (topped up, so it never ends), the minigun, rockets + the
arc, every enemy, rocks, pods, a sliding laser gate + MEGA BOT (`&pod=mega` starts as him) — already full at its first frame. Every enemy is loaded, uploaded + drawn once before a run starts (`view.js#warm`), the digits' pictures too (P3D: the first number cost a frame): no stutter at the first one. A `--fps` run draws on the REAL compositor and takes the timing lock: the software one reads the whole
canvas back every frame and `--cpu` multiplies that wait (31 – 37 % over 20 ms with 2.5 ms of the game's own work). The owner's iPhone (`?fps=1`) is the proof.
