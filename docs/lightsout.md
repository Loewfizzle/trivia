# LIGHTS OUT (id `lightsout`) — the game's doc

A co-op alien-invasion horde shooter, 2–4 players + solo, one shared world, **no game server**. The owner's decisions: `docs/games/plan.md`
"LIGHTS OUT". The pass plan (Dec 3, after the owner played P6 on his iPhone — "controls are a little clunky … I beat it the first time I
tried": STOP the look work, a FEEL pass first): P1 network spike ✓ · P2 NET FEEL ✓ · P3 model check + packer ✓ · P4 core rules ✓ · P5 cards +
balance ✓ · P6 look: the world ✓ · **P7 FEEL ✓** · P8 look: characters + effects · P9 title + end screen + sound · P10 go-live · P11
fresh-eyes review · P12 fixes. *(If the game still doesn't grab the owner after P7, the game itself is rethought before more passes.)*

**lo/ IS SHUT UNTIL THE GO-LIVE (THE LOCKDOWN PASS, Dec 12 — THE SERVER REVIEW's A5):** the published `database.rules.json` refuses every
read + write of `lo/` (an open, never-swept bucket otherwise), and `/api/report { lo }` answers `no_match` off the emulators. THE LAB runs on
the EMULATORS on its own block: `tests/fixtures/lo-lab-rules.json`, loaded by `tests/integration/kit/lo-lab-rules.mjs` (`lightsout-lab.mjs`
loads it for its run and puts the repo's rules back; `rules.test.mjs`'s `loTest`). P10 (THE GO-LIVE) brings the block back with a
server-made match id, slots bounded by the clock and a sweep.

**WORKED ON AGAIN, STILL HIDDEN (the owner, Dec 23 — P8):** the pause of Dec 15 is over, the game stays hidden: the lab only, no games-list row,
no city sign, online play stays off (`lo/` stays closed — so `lab.js#PAUSED` stays true and everything below still holds), no rules change.

**THE PAUSED LAB (THE iPHONE FIX PASS, Dec 16 — the owner paused LIGHTS OUT on Dec 15; /admin then showed ~8 "RULES REFUSED set lo/<code>/meta"
rows, his own taps on /lightsout-lab's PLAY SOLO / HOST against the closed `lo/`):** `js/games/lightsout/lab.js#PAUSED` — while it is true the
lab NEVER OPENS THE DATABASE (no SDK, no socket, no sign-in): **PLAY SOLO** plays THE PRACTICE path (this phone's local db — `lab-local.js`, no
bots, wave 1); **HOST A ROOM** / **JOIN** / a `?join=` link say **"ONLINE PLAY IS OFF WHILE LIGHTS OUT IS PAUSED"** and write nothing; a
`?bots=` / `?run=1` link plays its run LOCALLY. A refused `lo/` write that still happens anywhere = the quiet count `lo-closed`
(`js/firebase.js` — `core/quiet-kinds.js`), never a RULES REFUSED row. **No rules change** — `lo/` stays closed. The lab's own online suite
keeps running on the EMULATORS: `?emu&online=1` (`useEmulator` only — never the live site) turns PAUSED off for `lightsout-lab.mjs` /
`lightsout-measure.mjs`. The proof: `tests/integration/lightsout-paused.mjs` (no SDK, no socket, nothing written to the emulator's `lo/`;
PLAY SOLO plays; HOST / JOIN / the links say the line). /bouncer-lab and every other lab page (/jaywalk-lab, /sideways-lab, /lab,
/highrise-play, /freefall-play, /sideways-play, /lightsout-models, /daychart) checked: none writes the database (the card lab + /daychart sign in
for their `/api` calls only). **THE DAY IT PLAYS AGAIN:** `PAUSED` false + the `lo/` block back in the rules (P10).

**WHERE IT STANDS (P7, Dec 3 2026 — FEEL):** the trooper goes exactly where the thumb says, the moment it moves. **THE STICK** is floating,
small, a 30 pt throw, and follows the thumb (a reversal is a flick). **THE MOVE IS FULL-ANALOG** — 64 directions × 3 speeds in the same
ONE byte a tick (the chunk, the database's rules and the download are P1's: nothing to re-publish) — and the byte is **THE THUMB'S
INTEGRAL**: what the thumb WALKED up to that tick's boundary, the rest carried, so the drawn trooper starts in the frame the thumb moves,
STOPS DEAD in the frame it lifts and never slides back. **THE BODY FACES THE THUMB**, only the upper body + the gun swing to the aim.
**THE CAMERA FOLLOWS**, close: the trooper 72 pt tall on an upright iPhone (P6: ~42). **THE DIFFICULTY is retuned to real players**
(every bot profile moved up a rung: "THE DIFFICULTY TARGETS"). **BASIC JUICE**: the hit's shake, the hurt edge, the muzzle flash, hit
sparks, a kill's ring. Every old way stays behind a lab switch for the A/B ("THE FEEL RULE" · "THE LAB").
**Before it (P6 — THE WORLD'S LOOK):** the real run is drawn on ITS ROOFTOP, in 3D, by day or by night — the two roofs at the
arena's real size with the cover on P4's footprints, the helipad, the glowing railings, the approved skylines as a far band, the streets
below with traffic, a SKY VARIANT from the match's seed, and the four MOMENTS (the walkway at 4, THE CRASH at 7, THE BLACKOUT at 8, the
overlord's helipad at 10) read off the engine's state ("THE WORLD" below). The rules + the hash are untouched; a SOLO run no longer waits on
the network ("SOLO RUNS ON THE PHONE"). **Before it (P5):** the REAL GAME with its REAL DECK — 36 cards (COMMON / RARE /
EPIC · STATS · SUSTAIN · GUN MODS · the GUN SWAP to MINIGUN or SHOTGUN · five GADGETS that fire by themselves · TEAM · WILD), each a data row
the pure engine reads ("THE DECK" below), dealt from the seed; the card sheet reads on an upright iPhone; and the run is BALANCED against
the owner's DIFFICULTY TARGETS with human-like bots ("THE SIM"): a first-timer solo goes down at wave 6, a decent player beats THE
OVERLORD one try in three, a decent team of four about six in ten, OVERTIME stops even great teams a few waves past 10. **Before it:** P4
the core rules (the two starting guns, the four aliens + their telegraphed attacks, the ten waves + THE OVERLORD + OVERTIME, down +
revive, THE DROP-OUT RULE, the awards: "THE RULES"; the server replays every run and answers the board row it WOULD write, with THE HOLD
+ THE COPYCAT), P3 the models (packed small, drawn on `/lightsout-models`), P2 NET FEEL (the instant own trooper + rollback), P1 the
lockstep net + the server's replay. The characters + the effects keep their plain placing (their polish is P8). **Not a game yet:** no `GAMES` row, no meta, no
cartridge — nothing in the city reaches it, nothing counts (`api/_lib/lightsout.js#LIGHTSOUT_COUNTS = false`). The pass logs: `docs/games/passes/lightsout-p1.md` ·
`lightsout-p2.md` · `lightsout-p3.md` · `lightsout-p4.md` · `lightsout-p5.md` · `lightsout-p6.md` · `lightsout-p7.md`.

| file | what it is |
| --- | --- |
| `js/games/lightsout/tuning.js` | EVERY number (the rules' + the net's), integers only |
| `js/games/lightsout/rng.js` | the seeded dice (xorshift32) |
| `js/games/lightsout/engine.js` | THE PURE ENGINE: `createState` · `resetState` · `stepInto` · `hashOf` · the input byte |
| `js/games/lightsout/lockstep.js` | THE LOCKSTEP (pure): the slot log → the world; THE STALL / IDLE / WAKE rules; the hash log · **ROLLBACK** (P2): the picture's world, the snapshot ring, `predict` |
| `js/games/lightsout/feel.js` | THE FEEL (P2 · P7 — VIEW-ONLY math, pure): **THE THUMB'S INTEGRAL** (`createThumb` · `ownNow` — P7), P2's instant own trooper (`ownAhead` — the A/B), the ease (`createEase` · `createOwn`) |
| `js/games/lightsout/replay.js` | THE REPLAY (pure): a `lo/{match}` tree → the run (the server's + the lab's) |
| `js/games/lightsout/net.js` | THE NET: the transport over a small `db` adapter (no database import of its own) |
| `js/games/lightsout/bot.js` | the bot brain (pure): a state + a seat → a byte — it plays the real run (the gun, the pick, the telegraphs, the revive); **P5: by a PROFILE** — SHARP (P4's: the tests' + the sweeps') · DECENT · FIRST-TIMER (human-like: reaction, missed telegraphs, a sloppy thumb, how it reads + picks its cards) |
| `js/games/lightsout/hold.js` | **THE HOLD + THE COPYCAT (P4 — pure, the SERVER's)**: who really played, which seat only copies, a run too perfect |
| `js/games/lightsout/lab-local.js` | **PRACTICE (P4)**: the lab's LOCAL run — the same net over a tree in the page + in-page bots |
| `scripts/lightsout-sim.mjs` | **THE SIM (P4 · P5)**: seeded bot runs of the real engine by profile → how far a team gets, how long it takes, which cards win (`--cards`, `--pick=random`) |
| `js/games/lightsout/lab*.js` · `wsmeter.js` | THE LAB only: the page, the canvas view, the two real adapters, the bots' worker, the wire meter, the re-simulation bench (`lab-bench.js`) |
| `api/_lib/lightsout.js` | THE SERVER HALF (pure): `loVerdict` (the replay) + `loJudge` (P4: the board row a run would write) — wired into `api/report.js#lightsoutReplay` |
| `lightsout-lab.html` · `css/lightsout-lab.css` | the lab page (noindex, linked from nowhere; prefix `lo-`) |
| `scripts/build-lightsout-assets.py` → `assets/lightsout/` | **THE PACKER (P3)**: the delivery → `models/*.glb` (7) + `fx/burst.webp` + `lab/roof.webp` + `CREDITS.md` + `manifest.json` |
| `js/games/lightsout/models.js` | the packed files' reader (P3 — a VIEW): geometry + the pose texture + the clip table + the two pictures; `clipRow` · `rateFor` |
| `js/games/lightsout/horde.js` | DRAWING THE HORDE (P3 — a VIEW): the skin GLSL, a kind = one instanced mesh + its glow twin, the floor marks, THE DEATH BURST, the bloom |
| `js/games/lightsout/bosses.js` | THE OVERLORD (code motion + the cape's sway) · THE MOTHERSHIP + THE SCOUT (re-tinted in code) |
| `lightsout-models.html` · `css/lightsout-models.css` · `models-lab.js` | **THE MODELS LAB** (P3): the lineup, the stress scene, the meter (noindex, linked from nowhere, zero server calls; prefix `lom-`) |
| `js/games/lightsout/look.js` | **THE LOOK (P6 — PURE)**: THE LOOK RIDES IN THE SEED (`skyOf` · `seedFor`), the four SKIES, every MOMENT as a function of the state, the files a match needs first |
| `js/games/lightsout/world.js` | **THE WORLD (P6 — a VIEW)**: the rooftop, the cover, the helipad, the railings, the walkway, the wreck; the light pools + the flashlight cones (shaders, no light); the skyline band; the streets below in code |
| `js/games/lightsout/view3d.js` | **THE GAME's VIEW (P6 · P7)**: the real run in 3D — the 50° camera (P7: it FOLLOWS the own trooper, close), the cast from the state (P3's horde; P7: the body faces the thumb, the upper body the aim), THE MARKS (every telegraph / shot / ring: one instanced mesh inside the picture), the tiers, P7's juice |

## THE ENGINE (`engine.js` · `tuning.js` · `rng.js` — PURE)
- **A fixed step: 20 ticks a second.** The rules never see a frame time. `stepInto(S, inp)` = ONE tick, written INTO the state.
- **INTEGERS ONLY.** A position is in sub-units, 256 to the point (`FP`); the arena is 360 × 640 pt. No `Math.random`, no `Date.now`, no
  float trig: a direction is one of an integer table, × 1024, a LITERAL — **a trooper's thumb one of 64** (`MVX` / `MVY` — P7), an alien's
  way / a bot's thumb / a drone's orbit one of 16 (`DX` / `DY`; every 4th of the 64 IS one of the 16). The one `Math.sqrt` sits inside
  `isqrt`, corrected with integer checks, so its rounding never reaches the rules. The dice = xorshift32 on the match's seed, kept in the
  state (`S.rng`).
- **ZERO GARBAGE IN A TICK** (HIGH RISE's LAG RULES): the whole world is typed arrays made once (`createState`) — troopers, the alien pool
  (64), the slug pool (48). `stepInto` + `hashOf` + everything a tick calls allocate nothing (`tests/lightsout-engine.test.mjs` reads the
  source AND runs it). **P4: every array is a VIEW ON ONE BLOCK** (`S.mem`, an Int32Array): a snapshot (a rollback makes one a tick) is
  ONE copy, the reset ONE fill, the hash ONE walk — a new field can not be forgotten by any of the three.
- **THE INPUT = ONE BYTE a player a tick (P7's format — still one byte: the chunk `'c0c0'`, the database's rules, the download are P1's):**
  | byte | what it says |
  | --- | --- |
  | 0 … 191 | **A MOVE: `dir × 3 + (speed − 1)`** — one of **64 DIRECTIONS** at a third · two thirds · all of the trooper's speed (FULL-ANALOG) |
  | 192 | STOP (`STOP_BYTE`) |
  | 193 … 206 | a HALF (1 … 14) **while the move of the tick before goes on** (a byte cannot hold 193 moves × 14 halves: for the one tick a half takes, the last move is kept — the state holds it: `S.tmv`) |
  | 207 … 220 | a HALF (1 … 14) + stop |
  | 221 | KEEP: the move of the tick before goes on, no half — the lockstep's GUESS for a seat whose last known byte carried a half (`goOn`) |
  | 255 | **AWAY** (THE DROP-OUT RULE) — handed in by the LOCKSTEP for a seat it has set aside, never by a player: a chunk that carries 255 is read as STOP (nobody can ask to be protected). Anything else = STOP |
  THE HALF is READ BY THE PHASE (P4): **in a wave** HALF a lock-on id — **a lock-on is two ticks wide** (14 × 14 = 196 ids: an alien's
  slot, or 195 = let go, back to auto-aim; a half with no second half right behind it is dropped) · **in the opening** 1 = RAILGUN · 2 =
  LASER · **in THE PICK** 1 … 3 = that card, 4 / 5 = CALL IT A NIGHT on / off. So the gun and the card are IN THE INPUT LOG: every phone,
  a refresh and the server's replay read the same pick. `packMove(dir, speed)` · `packHalf(half, keep)` · `moveOf` · `halfOf`; the bots,
  the keys and the tests still say it the 16-direction way (`packInput(move16, half)` = one of the 16 at full speed — it walks exactly
  as P4's did). **INSTANT START + STOP are the rules':** a move's first tick is a whole step, the tick after the thumb lifts moves nothing.
- **THE RULES** — every one of them lives here: "THE RULES (P4)" below.
- **THE CEILING** (the site's ENDLESS RULE — server only, never felt): 30:00 = 36,000 ticks. The run ends there as it stands (`cap`).
- **THE STATE HASH:** `hashOf(S)` = one uint32 over EVERYTHING the state holds (its numbers + its one block; FNV-style, `Math.imul`), kept every 10 ticks.

## THE RULES (P4 — CORE RULES: all of them in `engine.js` + `tuning.js`; every one has a seeded test in `tests/lightsout-engine.test.mjs`)
**THE ENGINE RULE:** same inputs → same hash on every phone and in the server's replay. Nothing random outside the seeded dice, no float in
the world, no clock. The view only draws: everything it shows (a wind-up, an aim point, the wreck's countdown, the overlord's health) is
read from the state.

### THE ROOFTOP (`tuning.js`: ARENA 360 × 640 pt)
- **THE CENTRAL ROOF** (y 0 … 400: THE HELIPAD = the main beam, four pieces of cover) · **THE GAP** (y 400 … 440: a glowing railing either
  side — nobody falls) · **THE LOWER ROOF** (y 440 … 640: the 2nd beam, two pieces of cover) · **THE WALKWAY** across the gap (x 150 … 210),
  shut by THE GATE until wave 4 · **THE WRECK** (wave 7), flush in the central roof's top-right corner.
- **SOLID COVER** (the crates, the vents, the wreck) stops bodies, SLUGS and LINE OF SIGHT. A railing stops bodies only.

### THE TROOPER + THE GUNS
- **One-thumb move — FULL-ANALOG since P7** (64 directions × 3 speeds: "THE ENGINE"). **AUTO-AIM + AUTO-FIRE** at the nearest alien in range WITH A CLEAR LINE OF SIGHT.
  **TAP AN ALIEN = a lock-on** until it dies or leaves range, then the nearest again (behind cover the lock is kept, the gun fires at what
  it can see meanwhile).
- **THE STARTING GUN** — RAILGUN or LASER, one tap on the start screen. It travels as an input byte in the opening (3 s; the last tap
  counts, none = the railgun), so it is kept with the seat: a refresh replays it. MINIGUN + SHOTGUN come from P5's cards.
  - **RAILGUN:** slow, hard — a real SLUG (640 pt / s, in 2 sub-steps a tick: it never jumps an alien) that goes THROUGH a line of aliens
    (pierce 3 = up to 4 hit) and dies in cover. 60 shots a 1,000 ticks × 42 = **50 a second** on one alien.
  - **LASER:** a beam that hits at once, the CLOSEST alien on its line (a pierce: one more); never through cover. 500 ‰ × 5 = **50 a second**.
  - The fire rate is an ACCUMULATOR (shots per 1,000 ticks): a +20 % card never rounds to nothing.
- **THE STAT ROWS** (a trooper's stats = its gun's row + every card it holds; `restat`): fire rate · damage · pierce · range · crit % (5) ·
  crit damage (200 %) · move speed (120 pt / s) · max health (100) · regen. The crit is rolled on the seeded dice.

### THE ALIENS (every attack is TELEGRAPHED — a wind-up the view shows — and DODGEABLE: it lands where it was aimed)
- **They all ARRIVE through the beam** at the ACTIVE beam points (the helipad · the lower roof from wave 4 · beside the wreck from the
  crash): a 0.6 s drop in which an alien can not move, hit or be hit; the order (which kind, which beam) comes from the seed.
- **WALKING INTO an alien hurts** (7 — P7; at most twice a second a trooper) — the overlord hovers: you can run under it. *(A call of this
  pass: without it a trooper could walk through the horde for free — the sim's bots took no damage at all. `ALIEN.touch: 0` turns it off.)*
- **WALKER:** a steady upright advance (56 pt / s, + 2 a wave, ≤ 84 — P7; P5: 46 … 70); in reach it stops and winds up 0.4 s, then THE
  SWIPE hits whoever is still within 32 pt (14). Step away and it hits nothing.
- **SWARMER:** fast (112 pt / s, up to 134 — P7: **the late ones OUTRUN a trooper**, who walks 120: they are shot or dodged, never walked
  away from), low health, in PACKS of 4 down one beam. **THE LUNGE:** within 64 pt it crouches 0.3 s AIMED WHERE THE TROOPER IS NOW, then
  dashes 0.4 s along that line (9 to the first trooper it touches). A step aside and it flies past.
- **BRUTE (from wave 4 — P7):** slow (30 pt / s), tanky (420). In range (180 pt) and in sight it stops for **THE BRUTE'S WARNING — 1 s:** the
  thin aim line FOLLOWS its trooper for 0.4 s, then HOLDS for 0.6 s (the muzzle charging brighter the whole second), then the blast lands
  where it held (30 pt around, 30 damage). Always dodgeable by stepping aside once it holds. Standing on it: THE STOMP (0.6 s wind-up, 44 pt
  around, 26). Behind cover it does not fire: it walks round. **P5: after a blast it WALKS 1 s before the next warning** — it never stands
  off a short gun (the SHOTGUN, 150 pt; the MINIGUN, 180) for ever from its own range (the sim found one doing it for 25 minutes).
- **THE OVERLORD (wave 10, then every 5th wave of OVERTIME):** LANDS on the helipad (1.6 s — the pad glows; 24 to whoever stands under
  it), then HOVERS and DRIFTS at the nearest trooper (26 pt / s), over the cover, never off the central roof. Every 4.2 s an attack:
  **SLAM** when a trooper is near (the ring around it glows 1.1 s, then 42 to everyone inside 110 pt) — else **CAST** (1.2 s, then a pack
  of 6 swarmers comes whole down one beam, at once). **Past half health:** faster (38 pt / s), an attack every 2.7 s, packs of 8. Its
  health (P7: 5,000 solo · ×1.5 · ×2 · ×2.3 for 2 · 3 · 4 — `BOSS_SCALE`) shows on every phone (`S.boss`, `S.bmax`). *(P5: 4,000, 22 / 34
  pt / s, every 5 / 3.2 s, packs of 5 / 7, slam 34.)*
- **They walk round cover:** an alien held up by a crate / a vent / a railing side-steps along the face that stopped it, on the side its
  goal is, until the way is free. To reach a trooper on the other roof it heads for THE WALKWAY's mouth, then through. **P5 — it KEEPS its
  trooper** on a re-pick unless another is clearly nearer (d² under ¾ of its own): two troopers about as far away never make it flip
  between them, sliding to and fro along a crate (the sim found that one too).
- **Two aliens on one spot push apart** (a small nudge a tick): a horde, not a stack.
- **THE TEAM's SCALES** (by the troopers that count when the wave begins — not OUT, not away; P5 balanced them — a team revives, so it is
  pressed harder without longer waves): MORE aliens ×1 · ×1.45 · ×1.85 · ×2.15 (they ARRIVE that much faster, so a wave lasts as long) ·
  TOUGHER ×1 · ×1.15 · ×1.38 · ×1.54 health (P7) · they HIT HARDER ×1 · ×1.35 · ×2.05 · ×3.3 (a brute's blast on a team of four = 99 — never a
  one-shot from full health; at ×3.4 it was, and the run fell off a cliff) · THE OVERLORD's health above. **THE CAP of aliens alive = 64**
  (the pool: arrivals wait).

### THE RUN
| wave | walkers · swarmers · brutes (solo) | what happens |
| --- | --- | --- |
| 1 – 3 | 18 · 8 · 0 → 28 · 28 · 0 | the central roof, the helipad's beam — P7: swarmers from wave 1, the arrivals closer together (a gap of 19 → 18 ticks) |
| 4 | 32 · 28 · 1 | **THE WALKWAY opens** (the gate goes) + the lower roof's beam + **the first BRUTE** (P7: a wave earlier) |
| 5 – 6 | 30 · 28 · 2 → 32 · 32 · 2 | |
| 7 | 34 · 36 · 3 | **THE CRASH:** the corner glows 3 s, the wreck lands — solid cover + the 3rd entry; anything under it is thrown clear (a trooper: 25) |
| 8 | 36 · 40 · 3 | **THE BLACKOUT** — an EVENT (`S.dark`): the rules change nothing, the view drops the lights; back for the breather |
| 9 | 38 · 44 · 4 | |
| 10 | THE OVERLORD + 16 · 16 | its fall = **LIGHTS ON** (`S.won`) |
| 11 + | 40 · 48 · 4, + 2 · + 4 a wave, a brute more every 2nd | **OVERTIME** — endless: + 80 % alien health and + 35 % damage a wave (P5; on top of + 24 % health a wave from wave 1 — P7), THE OVERLORD again every 5th, THE BLACKOUT every 4th |
- **A WAVE ENDS when every alien is cleared — never by a clock.** Then: + 8 health to whoever stands (P7; P5: 12), THE PICK, a 3 s breather, the next wave.
- **THE PICK:** 3 different cards a trooper, dealt from the seed (THE DEAL — "THE DECK" below); everyone picks AT ONCE; 10 s (no pick = the
  first card); the moment everyone who counts has picked, it ends. **SOLO: no timer.**
- **CALL IT A NIGHT** (the plan's): in an OVERTIME pick, every standing trooper votes → the run ends as it stands (`cause: 'call'`).
- **THE ENDLESS RULE + THE CEILING:** OVERTIME never ends by a clock; the hidden server-only ceiling at 30:00 (36,000 ticks, `cause: 'cap'`).

### DOWN, REVIVE, THE DROP-OUT, THE SCORE
- **DOWNED at 0 health:** 15 s to bleed out, CRAWLING (22 pt / s), no shots; nothing aims at a downed trooper. **A standing teammate
  within 36 pt for 3 s revives** at HALF health (2 s safe); stepping away starts the count over; the bleed-out waits while the count runs.
  Bled out = OUT for the run. **Everyone down = the run ends.** **SOLO:** one SECOND WIND (the first fall is a save at half health).
- **THE DROP-OUT RULE:** a seat whose line is dead for 8 s is set aside (THE NET's idle marker): its trooper stands still, PROTECTED, not
  downed, not counted for the next wave's size or the pick; it rejoins the moment the phone reconnects. A trooper that is away still
  STANDS: the run does not end because the only one left standing dropped.
- **TEAM SCORE = the wave reached** (`S.wave`; LIGHTS ON = the overlord beaten). **The podium's fun awards** (`awardsOf` — a seat each, a
  tie = nobody): MOST KILLS · MOST REVIVES · LAST STANDING (co-op, a run that ended with everyone down). No individual ranking.
- **THE LAB's switches** (`resetState(S, seed, n, lab)` — `labOf(wave, god)`): a jump to a wave hands each trooper that many cards less
  one (dealt in turn); GOD = nothing hurts. The switch is PART OF THE WORLD (hashed): a lab run never looks like a real one, and the
  server answers `lab` for it — never a board row.

### THE TUNING TABLE (`tuning.js` — every number; P7's retune to real players — "THE DIFFICULTY TARGETS")
| what | numbers |
| --- | --- |
| the trooper | r 11 · 120 pt / s · crawl 22 · health 100 · crit 5 % × 200 % · bleed-out 15 s · revive 3 s within 36 pt at half health · 2 s safe · solo: 1 second wind |
| RAILGUN · LASER (the starting two) | 60 ‰ × 42, pierce 3, range 260, a slug (640 pt / s, r 5) · 500 ‰ × 5, pierce 0, range 200, a beam (half width 4) |
| MINIGUN · SHOTGUN (P5 — the gun swap) | 900 ‰ × 5, range 180, a drift ± 90 ‰, the spin-up: 40 % → 100 % in 1.8 s (falls 4× as fast) · 55 ‰ × 6 pellets × 16, range 150, a fan ± 150 ‰ |
| the aliens | pool 64 · drop 0.6 s · + 24 % health a wave (+ 80 % a wave of OVERTIME) · + 35 % damage a wave of OVERTIME · touch 7 (twice a second) · packs: 4 ticks apart · keeps its trooper unless another is ¾ as far (d²) |
| WALKER | r 10 · 56 pt / s (+ 2 a wave, ≤ 84) · health 50 · reach 26 · wind-up 0.4 s · the swipe 32 pt, 14 · recover 0.4 s |
| SWARMER | r 8 · 112 pt / s (+ 2 a wave, ≤ 134) · health 20 · packs of 4 · the lunge from 64 pt: 0.3 s crouch, 0.4 s dash at 300 pt / s, 9 · recover 0.5 s |
| BRUTE | r 16 · 30 pt / s · health 420 · from wave 4 · THE WARNING from 180 pt: follows 0.4 s + holds 0.6 s, the blast 30 pt, 30 (× 3.3 for four = 99: never a one-shot from full health) · recover 1.5 s · then WALKS 1 s · the stomp: within 36 pt, 0.6 s, 44 pt, 26 |
| THE OVERLORD | r 30 · 26 pt / s (38 past half) · health 5,000 × 1 / 1.5 / 2 / 2.3 (+ 25 % each time it returns) · lands 1.6 s (64 pt, 24) · first attack after 3 s, then every 4.2 s (2.7 s past half) · SLAM: near 84 pt → 1.1 s → 110 pt, 42 · CAST: 1.2 s → 6 swarmers (8 past half) |
| the team | more ×1 / 1.45 / 1.85 / 2.15 · tougher ×1 / 1.15 / 1.38 / 1.54 (P7) · harder hits ×1 / 1.35 / 2.05 / 3.3 (`SCALE` · `HP_SCALE` · `DMG_SCALE`) |
| the run | the opening 3 s · the breather 3 s · + 8 health a cleared wave · THE PICK 10 s, 3 cards · arrivals: a gap of 19 → 18 → 19 → 20 ticks (÷ the player scale) · THE CRASH: 3 s warning, 25 · THE CEILING 30:00 |
| P5's numbers (what P7 changed) | walker 46 … 70, 10 · swarmer 104 … 126, 6 · touch 5 · the brute from wave 5, stomp 22 · + 20 % health a wave · the overlord 4,000, 22 / 34 pt / s, every 5 / 3.2 s, packs 5 / 7, slam 34, land 20 · tougher ×1.15 / 1.35 / 1.6 · + 12 health a wave · waves 1 – 3: 16 · 0 → 26 · 16 → 30 · 24 at gaps 28 / 22 / 21, wave 4 no brute |
| the net (P4) | THE DROP-OUT's give-up time 8 s (`NET.giveUpMs`); the rules' floor stays 3 s of silence |

## THE DECK (P5 — `tuning.js#CARDS` · `DEAL` · `CAPS` · `FX` · `GADGETS`; every card a seeded test in `tests/lightsout-deck.test.mjs`)
**A CARD = ONE DATA ROW.** Its effect fields (`CARD_FIELDS` — missing = 0) are ADDED to the holder's stats once a copy (`engine.js#restat`),
then THE CAPS; the engine reads only the rows, so **a new card later = a new row** (a new KIND of effect = its field + its few lines in
the engine). The owner's frame (Dec 3): ~30 cards, COMMON / RARE / EPIC, six categories, the gun swap as RARE cards, the gadgets fire by
themselves (one thumb, never a button), no homing.
- **THE DEAL (seeded, `S.rng`):** 3 DIFFERENT cards a trooper, each drawn by its weight — COMMON 100 · RARE 22 + 6 a wave cleared (≤ 110)
  · EPIC 2 + 3 a wave (≤ 60): the rarer cards come as the waves go on. Never dealt: a card at its `max` · a gun mod for another gun · the
  gun it holds · a co-op card solo (`co` — QUICK HANDS, TIGHT FORMATION, GUARDIAN ANGEL do nothing alone). A GADGET it holds comes as its
  NEXT LEVEL, dealt as EPIC ("GRENADES 2"). Nothing left to deal → −1 (the sims never reach it). The lab's wave jump deals through it too.
- **THE GUN SWAP:** MINIGUN / SHOTGUN replace the gun held; every stat card stays. A gun mod for another gun RESTS (it counts again the
  moment its gun is back); the opening's byte still names the starting two only.
- **THE CAPS** (`CAPS` — restat clamps every total): fire ≤ 300 % · damage ≤ 400 % (GLASS CANNON in it; the gadgets' power too) · speed ≤
  140 % · max health 40 … 260 · range ≤ 150 % · crit ≤ 60 % · crit damage ≤ 400 % · regen ≤ 4 a second · PATCH UP ≤ 80 a wave · steal ≤ 3 a
  kill · shield ≤ 2 hits · + pierce ≤ 4 · + pellets ≤ 4 · bounces ≤ 2 · chain copies ≤ 2 · a gadget's level ≤ 3 · a TEAM card counts ≤ 2
  holders. A fire rate past 1,000 ‰ fires up to 3 times a tick.
- **THE EFFECTS' NUMBERS** (`FX`): BARRIER back in 8 s · PLASMA BURN 2 s, a pulse every 0.5 s · RICOCHET 90 pt, 60 % · CHAIN LIGHTNING
  20 % a copy, 2 jumps of ≤ 70 pt, 50 % · EXPLOSIVE KILLS 40 pt, 60 % of the holder's damage a second (a kill BY a blast never blows up
  again) · the MINIGUN's spin falls 4× as fast as it climbs · BERSERK at no health left + 60 % fire, + 25 % speed (by the health missing,
  under THE CAPS) · LAST STAND (once a run, before the second wind) back at 30 %, a 120 pt blast of 400 × the damage %, aliens thrown 40 pt,
  2 s safe · TIGHT FORMATION within 100 pt of a standing teammate, + 20 % a holder · HEAL FIELD + 35 a holder · QUICK HANDS a revive ÷
  (1 + holders) · TWIN SLUG's second slug 40 % · a SPLIT BEAM's line is a plain hit (no burn / arc / bounce of its own).
- **THE GADGETS** (`GADGETS` — while their trooper stands in a wave; their damage × the holder's damage %; [level 1, 2, 3]):

| gadget | how it fires | numbers |
| --- | --- | --- |
| GRENADES | at the BIGGEST CROWD within 200 pt (the alien with the most others within 48 pt), landing 0.6 s later | every 4.5 / 3.6 / 2.8 s · 44 / 50 / 56 pt · 55 / 78 / 105 |
| ORBIT DRONES | 1 / 2 / 3 drones circle at 30 pt (a turn in 1.6 s), each shoots the nearest it sees within 130 pt | every 0.5 / 0.45 / 0.4 s · 11 / 13 / 15 |
| AUTO TURRET | dropped where its trooper stands as a wave begins, lasts the wave (it fires while its trooper is down too) | every 0.4 / 0.3 / 0.25 s within 150 pt · 10 / 11 / 12 |
| SHOCKWAVE | a ring round its trooper when an alien is within reach (it waits, ready) | every 4 / 3.2 / 2.6 s · 70 / 78 / 86 pt · 45 / 60 / 80, thrown 28 pt |
| BLACK HOLE (epic) | on the biggest crowd within 200 pt: pulls everything within reach to its centre (THE OVERLORD never; a brute half as far), crushes it in pulses | every 9 / 7.5 / 6 s · 80 / 90 / 100 pt · 2.5 / 3 / 3.5 s · a pulse a half second 8 / 11 / 14 |

- **THE POOLS the view draws (in the state — hashed, replayed):** a BLAST (a grenade on its way · a black hole · a flash · a ring) — 16,
  the oldest goes when full · a ZAP (a bounce, an arc, a drone's or a turret's shot: a line for 4 ticks) — 24. **THE STATE STAYS A FAST
  OBJECT:** P5's new arrays live in two groups (`S.d` · `S.p`) — V8 turns an object literal past ~126 keys into a slow dictionary (P5 found
  the whole tick twice as slow at 153 keys; 105 now — `tests/lightsout-engine.test.mjs` holds it ≤ 110).

### EVERY CARD (the final numbers — `tuning.js#CARDS`)
| # | card | rarity | category | the card says | its row (tuning.js) | max | tag |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | **HEAVY ROUNDS** (`heavy`) | COMMON | STATS | +20 % damage | dmg 20 | 8 | DMG |
| 2 | **RAPID FIRE** (`rapid`) | COMMON | STATS | +15 % fire rate | fire 15 | 8 | FIRE |
| 3 | **QUICK BOOTS** (`boots`) | COMMON | STATS | +15 % move speed | speed 15, hp 10 | 3 | SPEED |
| 4 | **TOUGH SKIN** (`tough`) | COMMON | STATS | +30 max health | hp 30 | 5 | HP |
| 5 | **LONG BARREL** (`barrel`) | COMMON | STATS | +25 % range | dmg 5, range 25 | 2 | RANGE |
| 6 | **SHARP EYE** (`sharp`) | COMMON | STATS | +10 % crit chance | crit 10 | 5 | CRIT |
| 7 | **HOLLOW POINTS** (`hollow`) | COMMON | STATS | +5 % crits, and they hit 80 % harder | crit 5, critDmg 80 | 4 | CRIT DMG |
| 8 | **NANO REPAIR** (`nano`) | COMMON | SUSTAIN | Heal 1 health a second | regen 1 | 3 | REGEN |
| 9 | **PATCH UP** (`patch`) | COMMON | SUSTAIN | +50 health after each wave | heal 50 | 2 | PATCH |
| 10 | **VAMPIRE ROUNDS** (`vampire`) | RARE | SUSTAIN | Heal 2 health a kill | steal 2 | 2 | VAMP |
| 11 | **BARRIER** (`barrier`) | RARE | SUSTAIN | A shield blocks 1 hit, back in 8 s | shield 1 | 2 | SHIELD |
| 12 | **DEEP CORE** (`deepcore`) | RARE | GUN MOD | Slugs go through 2 more | pierce 2 · RAILGUN only | 2 | PIERCE |
| 13 | **TWIN SLUG** (`twin`) | RARE | GUN MOD | A 2nd, smaller slug beside each shot | slug 1 · RAILGUN only | 1 | TWIN |
| 14 | **SPLIT BEAM** (`split`) | RARE | GUN MOD | A 2nd beam hits another alien | split 80 · LASER only | 1 | SPLIT |
| 15 | **PLASMA BURN** (`plasma`) | RARE | GUN MOD | Hits set aliens on fire | burn 100 · LASER only | 2 | BURN |
| 16 | **SPIN MOTOR** (`motor`) | RARE | GUN MOD | Spins up twice as fast | spin 100 · MINIGUN only | 2 | SPIN |
| 17 | **BUCKSHOT** (`buck`) | RARE | GUN MOD | +2 pellets a blast | pellets 2 · SHOTGUN only | 2 | PELLETS |
| 18 | **SLAM SHELLS** (`slam`) | RARE | GUN MOD | Pellets knock aliens back | dmg 15, knock 6 · SHOTGUN only | 1 | KNOCK |
| 19 | **RICOCHET** (`ricochet`) | RARE | GUN MOD | Shots bounce to 1 more alien | ric 1 | 2 | BOUNCE |
| 20 | **CHAIN LIGHTNING** (`chain`) | RARE | GUN MOD | Hits can zap 2 aliens nearby | chain 1 | 2 | ZAP |
| 21 | **EXPLOSIVE KILLS** (`boom`) | RARE | GUN MOD | Aliens blow up when they die | boom 1 | 1 | BOOM |
| 22 | **MINIGUN** (`minigun`) | RARE | GUN | Swap to a spray gun. Mid range | gun 3 | 1 | MINIGUN |
| 23 | **SHOTGUN** (`shotgun`) | RARE | GUN | Swap to a wide blast. Close up | gun 4 | 1 | SHOTGUN |
| 24 | **GRENADES** (`grenades`) | RARE → EPIC (lv 2–3) | GADGET | Lobs a grenade at the biggest crowd | gad 1 | 3 | GREN |
| 25 | **ORBIT DRONES** (`drones`) | RARE → EPIC (lv 2–3) | GADGET | Drones circle you and shoot | gad 2 | 3 | DRONE |
| 26 | **AUTO TURRET** (`turret`) | RARE → EPIC (lv 2–3) | GADGET | Drops a turret each wave | gad 3 | 3 | TURRET |
| 27 | **SHOCKWAVE** (`shock`) | RARE → EPIC (lv 2–3) | GADGET | Blasts aliens near you away | gad 4 | 3 | SHOCK |
| 28 | **BLACK HOLE** (`hole`) | EPIC → EPIC (lv 2–3) | GADGET | Pulls a crowd together and crushes it | gad 5 | 3 | HOLE |
| 29 | **QUICK HANDS** (`hands`) | RARE | TEAM | Team: revives twice as fast | trev 1 · co-op only | 1 | REVIVE |
| 30 | **TIGHT FORMATION** (`formation`) | RARE | TEAM | Team: +20 % damage close together | tform 1 · co-op only | 1 | FORM |
| 31 | **GUARDIAN ANGEL** (`guardian`) | RARE | TEAM | Team: reviving gives you a shield | tguard 1 · co-op only | 1 | ANGEL |
| 32 | **HEAL FIELD** (`field`) | RARE | TEAM | Team: everyone heals 35 after a wave | tfield 1 | 1 | FIELD |
| 33 | **GLASS CANNON** (`glass`) | EPIC | WILD | +60 % damage, −40 max health | dmg 60, hp -40 | 1 | GLASS |
| 34 | **BERSERK** (`berserk`) | EPIC | WILD | Faster the more you are hurt | berserk 1 | 1 | BERSERK |
| 35 | **LAST STAND** (`laststand`) | EPIC | WILD | Once: blast everything instead of going down | last 1 | 1 | LAST |
| 36 | **OVERCLOCKED** (`overclock`) | EPIC | WILD | +50 % fire rate, aim drifts | fire 50, drift 90 | 1 | OVERCLOCK |

## THE DIFFICULTY TARGETS (the owner, Dec 3 — judged with HUMAN-LIKE bots: "THE SIM")
- a FIRST-TIMER solo goes down around waves 5 – 7 · a DECENT player beats THE OVERLORD about 1 try in 3 · a decent 4-player team about
  60 % · OVERTIME ramps until even great teams fall (median a few waves past 10; nobody near THE CEILING) · a winning team's run stays
  9 – 11 minutes to the overlord.
- **P7 — RETUNED TO REAL PLAYERS** (the owner, after P6: "I beat it the first time I tried, I made it to overtime" — the difficulty was
  tuned to bots weaker than real players). The targets stand; **who plays them moved up a rung**: a REAL first-timer plays like the
  DECENT bot (P5 judged it with the FIRST-TIMER bot), a REAL decent player like the SHARP bot (P5: the DECENT bot). So: **the DECENT
  bot solo goes down around waves 5 – 7 · the SHARP bot beats THE OVERLORD about 1 try in 3 solo, about 60 % as a team of four** · great
  teams fall a few waves past 10 · a win stays 9 – 11 minutes. **All met** — the table in "THE SIM". The FIRST-TIMER bot now stands for
  somebody who has never held a stick (down at wave 5). *(A call, the owner's to overrule — ONE run by ONE player is the whole
  calibration; the real proof is his next run. If it is still too easy / too hard the levers are `ALIEN.hpPer`, the walkers' + swarmers'
  speed and the `dmg` numbers in `tuning.js`; the sim says in a minute what a change does.)*
- **WHAT CHANGED** (the pressure a skilled player feels, not a longer run): the aliens are FASTER (walkers 56 → 84 pt / s, swarmers 112 →
  134 — the late ones outrun a trooper), hit HARDER (walker 14 · swarmer 9 · touch 7 · stomp 26 · slam 42), are TOUGHER by the wave
  (+ 24 %), swarmers come from WAVE 1 and the first BRUTE at WAVE 4, the early waves' arrivals are closer together, a cleared wave heals
  8, THE OVERLORD has 5,000 health, moves + attacks faster and casts bigger packs. The brute's blast stays 30 (× 3.3 for a team of four =
  99: never a one-shot from full health). Every number: "THE TUNING TABLE".

## THE BOARD (P4 — the server's verdict; the switch OFF, the WRITE at the go-live)
- **Every run is replayed by the server** (`/api/report { lo }` → `loVerdict`) and JUDGED (`api/_lib/lightsout.js#loJudge`, pure): the
  answer's `run` = `{ board, why, value, players, seats[], held, would }` — **`would` = the board row this run WOULD write**:
  `lightsout-solo` (a solo run) or `lightsout-team` (two or more REAL players), value = the wave reached, `t` = its length.
- **A SEAT IS NOT A PLAY** (`hold.js#seatPlayed`): a seat that moved on under 5 % of its ticks, or was set aside over half the run, is not
  a player. **THE COPYCAT** (`copySeats`): in a lockstep room every phone sees every seat's bytes — a seat whose moves are the same as
  another's on ≥ 92 % of the ticks either walks (at a lag of up to 3 ticks) is ONE player twice; the one BEHIND is the copy. A room where
  only ONE seat really played gets NEITHER board (`not_a_team`: its aliens were sized for more, a second gun fired beside it).
- **THE HOLD** (`tooPerfect` — paid, its row waits for the owner, as the other games' held runs): THE FAR LINE (wave 26 — the sim's best is
  20) · THE OVERLORD beaten with nobody ever hurt · a thumb that turns 9 + times a second for a whole run (the sim's bots: 4 – 7.5; **P7 — a
  TURN = the walk's direction moved by 4 or more of the 64** — a sixteenth of a circle, one step of the old stick — from where it last
  settled: an analog thumb wanders a step or two every tick, that is a hand, not a turn; a KEEP byte = the move of the tick before).
  **CALIBRATED ON THE SIM ONLY** — the real lines come from the owner's own runs before the go-live (the lab's end card prints "your stick:
  N turns a second").
- Never a row: THE LAB's switches (`lab`) · a log that stops before the run does (`unfinished`) · nobody played.
- **WHAT IS NOT WIRED (named, for the go-live pass):** the WRITE — the `pstats` transaction, the `lb/` rows, the XP, the `ffheld/` row and
  /admin's HELD LIST branch. The site's boards take only games in `config.js#GAMES` (`js/core/boards.js#GAME_BOARDS` — `tests/profiles.test.mjs`
  pins the two lists equal), and FREEFALL's credit path needs a room + a night record (`rooms/{CODE}/night`); LIGHTS OUT has neither until
  its cartridge exists. So P4 stops at the verdict: `LIGHTSOUT_COUNTS = false`, `/api/report`'s `lo` branch writes NOTHING (tested).

## THE SIM (`node scripts/lightsout-sim.mjs` — seeded bot runs of the real engine, to their own end; P5: by PROFILE, Dec 3 2026)
**THE BOTS PLAY LIKE PEOPLE** (`bot.js#PROFILES`; every coin a bot flips is its own seeded dice, so a sim is the same run every time):

| profile | reacts | notices a telegraph | its thumb | keeps the horde | its cards | goes back to revive |
| --- | --- | --- | --- | --- | --- | --- |
| SHARP (P4's — the tests' + the sweeps') | 0.25 s | every one | a look every 2 ticks | 96 pt | a fixed order, at once | always |
| DECENT | 0.4 – 0.6 s (its own) | 75 % (− 4 a % an alien within 72 pt past three, ≥ 40) | every 3 ticks, 12 % of looks it keeps its old way | 96 pt | reads 2 – 4.5 s; the most sensible (what it needs now counts), 25 % the rarest | always |
| FIRST-TIMER | 0.55 – 0.7 s | 55 % (− 5 a crowd, ≥ 25) | every 5 ticks, 25 % sloppy | 64 pt | reads 4 – 8 s; 40 % any card, 20 % the rarest | 60 % of the time |

Every profile walks in when nothing is in its gun's reach (P4's line for it could never run).

### P7's table — RETUNED TO REAL PLAYERS (2,000 runs a profile a player count, Dec 3 2026)
| profile · players | stands for | beat THE OVERLORD | … at (p10 – **p50** – p90) | wave reached p10 / p50 / p90 / best | run length p50 / p90 | at THE CEILING |
| --- | --- | --- | --- | --- | --- | --- |
| FIRST-TIMER · 1 | never held a stick | 0 % | — | 3 / **5** / 6 / 9 | 3:49 / 5:23 | 0 |
| FIRST-TIMER · 2 · 3 · 4 | | 0.2 · 0.4 · 0.7 % | — | 4 – 5 / **5 – 6** / 7 – 8 / 12 | 4:49 – 5:11 | 0 |
| DECENT · 1 | **a real first-timer** | 6.6 % | 10:26 – **11:18** – 12:17 | 5 / **7** / 10 / 13 | 5:45 / 10:20 | 0 |
| DECENT · 2 · 3 · 4 | | 15.3 · 21.4 · 26.5 % | 10:41 – 11:05 (p50) | 5 – 6 / **7 – 9** / 11 – 12 / 14 | 6:58 – 9:53 | 0 |
| SHARP · 1 | **a real decent player** | **31.9 %** | 10:02 – **10:56** – 12:04 | 6 / 9 / 12 / 14 | 8:29 / 12:56 | 0 |
| SHARP · 2 | | 52.5 % | 9:49 – **10:23** – 11:10 | 7 / 11 / 12 / 13 | 10:44 / 12:39 | 0 |
| SHARP · 3 | | 62.4 % | 10:03 – **10:32** – 11:07 | 7 / 11 / 12 / 13 | 11:24 / 12:58 | 0 |
| SHARP · 4 | | **61.1 %** | 10:19 – **10:43** – 11:16 | 7 / 11 / 12 / 13 | 11:34 / 13:13 | 0 |

**AGAINST THE TARGETS (P7):** a real first-timer (the DECENT bot) solo goes down at wave 7 (p10 5 · p90 10) ✓ · a real decent player (the
SHARP bot) beats the overlord 31.9 % (1 in 3) ✓ · a team of four of them 61.1 % ✓ (two 52 %, three 62 %) · great teams stop at wave 11 – 12,
the very best 13 – 14 — nobody near THE CEILING in 24,000 runs ✓ · a win at 10:23 – 10:56 (p50) ✓. **Health lost a trooper a wave, the
SHARP bot solo:** 0 · 0 · 0 · 54 · 47 · 61 · 76 · 78 · 92 · 92 — waves 1 – 3 are still a warm-up for a player who kites well (1:51 of the
run); the fight starts with the walkway + the first brute. **THE CARDS on the new numbers** (SHARP, `--pick=random --cards`, 8,000 runs,
by the build held at wave 7): with / without 0.90 – 1.57 where the sample is real (the widest: OVERCLOCKED 1.57 · GLASS CANNON 1.55 ·
SPLIT BEAM 1.48 · EXPLOSIVE KILLS 1.43 · BLACK HOLE 1.41 — the damage cards weigh more now that the aliens are tougher; the least: DEEP
CORE 0.90 · GUARDIAN ANGEL 0.90 · PATCH UP 0.93); the shotgun's two mods read 0.74 / 0.80 on ~100 runs each (noise ± 0.15). The deck was
not re-balanced in P7 — named for the next balance look.

### P5's table (the numbers before P7 — DECENT bots as "a decent player")
| profile · players | beat THE OVERLORD | … at (p10 – **p50** – p90) | wave reached p10 / p50 / p90 / best | run length p50 / p90 | at THE CEILING |
| --- | --- | --- | --- | --- | --- |
| FIRST-TIMER · 1 | 1.4 % | — | 5 / **6** / 8 / 12 | 5:37 / 7:50 | 0 |
| FIRST-TIMER · 2 · 3 · 4 | 4.2 · 6.5 · 10.8 % | — | 6 – 7 / **7** / 9 – 11 / 13 | 6:38 – 7:07 | 0 |
| DECENT · 1 | **33.7 %** | 10:11 – **10:50** – 11:48 | 6 / 9 / 12 / 15 | 8:42 / 13:24 | 0 |
| DECENT · 2 | 47.4 % | 9:57 – **10:28** – 11:17 | 7 / 10 / 12 / 14 | 10:20 / 13:15 | 0 |
| DECENT · 3 | 63.9 % | 10:12 – **10:35** – 11:06 | 7 / 11 / 12 / 15 | 11:55 / 13:52 | 0 |
| DECENT · 4 | **64.5 %** | 10:35 – **10:56** – 11:22 | 7 / 11 / 12 / 15 | 12:17 / 14:28 | 0 |
| SHARP · 1 · 2 · 3 · 4 (great players) | 85 · 94 · 97 · 93.8 % | 10:02 – 10:31 (p50) | 9 – 11 / **12** / 13 / 14 – 15 | 12:28 – 13:00 | 0 |

**AGAINST THE TARGETS (P5's reading):** a first-timer solo goes down at wave 6 (p10 5 · p90 8) ✓ · a decent player beats the overlord 33.7 % (1 in 3) ✓ ·
a decent four 64.5 % (about 60) ✓ · great teams stop at wave 12, the very best 15 — nobody near THE CEILING (30:00) in 24,000 runs ✓ · a
win at 10:28 – 10:56 (p50) ✓. The second and third player add less each than the first (47 → 64 → 65 %): a team revives, and is pressed
for it (THE TEAM's SCALES).

**THE CARDS (P5 — judged FAIRLY: `--pick=random --cards`, 2,000 runs a player count; only the runs that reached wave 7, by the build each
held as wave 7 began — a long run holds more cards, so comparing whole runs would only say "it lived long"):** beat THE OVERLORD with /
without the card, as a ratio — **every card 0.93 – 1.49: no must-pick, none useless.**
- **the most winning:** TWIN SLUG 1.49 · OVERCLOCKED 1.45 · GLASS CANNON 1.42 · GRENADES 1.36 · BARRIER 1.36 · NANO REPAIR 1.34 · QUICK
  HANDS 1.34 · TIGHT FORMATION 1.34 · EXPLOSIVE KILLS 1.34 · AUTO TURRET 1.33. **The least:** LONG BARREL 0.93 · SHOTGUN 0.93 · PATCH UP 0.95 ·
  DEEP CORE 0.97 · SHOCKWAVE 0.97 (a card under 1 = it wins less than the AVERAGE pick it took the place of — not nothing).
- **the most picked** (DECENT, copies held at wave 7, 8,000 runs): HEAVY ROUNDS · RAPID FIRE · GRENADES · ORBIT DRONES · AUTO TURRET ·
  EXPLOSIVE KILLS · BARRIER · SHOCKWAVE · RICOCHET · NANO REPAIR. A DECENT bot almost never takes HOLLOW POINTS, QUICK BOOTS, LONG BARREL
  or the shotgun's mods — its taste (`bot.js#SENSE`), not the cards': the fair test above holds them even.
- **the biggest fixes (the first fair run → the last):** TWIN SLUG 3.1 → 1.49 (its second slug at full damage doubled the railgun → 40 %) ·
  the SHOTGUN 0.58 → 0.93 (its fan was so wide that at a person's distance most pellets missed → narrower, harder pellets, 150 pt) · the
  MINIGUN 0.66 → 1.12 (faster spin-up, less drift, harder) · GRENADES at its highest 1.65 → 1.36 (slower, softer) · the flat commons (QUICK BOOTS, LONG
  BARREL, PATCH UP, HOLLOW POINTS, TOUGH SKIN) and PLASMA BURN, SPLIT BEAM, VAMPIRE ROUNDS, HEAL FIELD, ORBIT DRONES, SHOCKWAVE up.

**What the sim found and P5 fixed:** a brute that stood off a short gun for ever from across the gap (→ it walks 1 s between blasts) ·
a brute pinned under a crate, flip-flopping between two troopers as far as each other (→ it keeps its trooper) · the bots never walked
in when nothing was in reach (P4's line could never run) · the team's revives made a team of four win 99.6 % at P4's numbers (→ THE TEAM's
SCALES: a harder hit, a tougher alien, the overlord by the team — never longer waves). **P4's table** (SHARP bots, the stub cards): the
overlord beaten 99 – 100 % at 9:37 solo … 10:08 with four — the run's LENGTH, kept.

`--runs=N --players=1,2,3,4 --profile=decent|first|sharp --pick=random --cards --skill=2 --gun=0|1 --json`; the 8,000 runs of a profile in
~45 s on the Beelink.

## THE NET (`lockstep.js` + `net.js` — deterministic lockstep over the Realtime Database)
**Only inputs travel.** Every phone feeds what the database holds into the same pure lockstep and so runs the same world.

### The tree — `lo/{match}` (top level, LIVE — never in the backup; rules: `database.rules.json` "lo")
```
meta               { host, seed, at, d }   the host, once: the seed (uint32) + THE INPUT DELAY (ticks, 2 … 8)
n · seat/{uid}     '0' … '3'               a seat is taken WITH the counter in ONE update (at most 4, in order; none after the start)
t0                 the server's time       THE STAMP (the proof writer's pattern: once, a transaction never applied locally). Tick 0 = t0 + 3 s
in/{seat}/{tick}   'f0f0' (+ a seat)       a CHUNK: the bytes of 2 ticks as 4 hex characters, keyed by its first (even) tick; that seat only, once
hb/{seat}          the server's time       the heartbeat — rides on a chunk's write once a second (the rules' proof of life)
idle/{seat}/{tick} the server's time       THE IDLE MARKER (below)
wake/{seat}        the server's time       an idle phone that is back asks to be woken
h/{seat}/{n}       a uint32                that phone's state hash after n × 10 ticks (once)
e/{seat}           { t, h, w }             that phone's own end (once): the tick, the hash, the wave
```
- **Paths carry the SEAT, not the uid** (P1's call): every chunk's path travels to every listener, and a 1-character seat instead of a
  28-character uid is ~30 % of a room's download. "Each player writes only their own" is the rules' job: `seat/{auth.uid}` must be that seat.
- The match is readable by any signed-in phone that knows its id; `lo` itself is never listed. Only the host removes a match (before its
  start, after an end, or 40 minutes after its stamp). A tree takes writes for 40 minutes after its stamp (`NET.lifeMs`).
- Firebase rules cannot do arithmetic on a key, so nothing in the design needs it: **a slot key is a string everywhere**, and the idle
  marker and the chunk exclude each other AT THE SAME KEY (below).

### The rules of the net
- **THE INPUT DELAY** (`NET.delay` = **1 tick = 50 ms** since P2 — P1 ran on 4; the lab: `?delay=1 … 8`): the input sampled at clock tick T
  plays at tick T + delay. A chunk leaves when its second tick is sampled, so **the network has (delay − 1) × 50 ms for a chunk's first
  tick** — 150 ms at delay 4, nothing at delay 1: at delay 1 the CONFIRMED world is always a round trip late and THE PICTURE's world
  (ROLLBACK, below) is what is on time. **The delay is each phone's own number** (the log does not care which delay a seat samples at — its
  slot is its slot): the lab's `?delay=`, else the room's `meta.d` when its host set one above the rules' floor, else the tuning's. `meta.d`
  keeps what the rules take (2 … 8 — unchanged in P2: `net.js#roomDelay`).
- **THE STALL (never guess):** a tick runs ONLY when every PLAYING seat's slot for it is in the database. A phone's OWN chunk counts only
  once the server has acknowledged the write — a phone never plays ahead of what the database holds. Until then the world waits and the
  view keeps drawing. Counted: a **STALL** = the world a whole tick (50 ms) or more behind the clock (count + longest + which seat it
  waited on); shorter = **LATE**, counted apart (nobody can see it: the tick still ran inside its own 50 ms).
- **THE IDLE RULE = THE DROP-OUT RULE (P4):** a slot is filled by exactly one of the seat's chunk or an idle marker `idle/{seat}/{tick}`. Any OTHER seat stamps the
  marker (a transaction, first writer wins) once the world has waited **8 s** on that slot (`NET.giveUpMs` — a tuning number; P1 – P3: 3 s); the rules take it only where no chunk is, only
  after 3 s of that seat's silence (its heartbeat — the rules' own floor, unchanged: `NET.idleMs`), and from then refuse that seat's chunk at that key. So the marker is the seat's
  "stopped from this tick", the SAME tick for every phone and for the server — whoever reads the log finds the marker where a chunk
  would be. **A seat set aside = AWAY** (its byte = 255, from the lockstep alone): the engine stands its trooper still, PROTECTED — nothing
  aims at it, nothing hurts it — NOT downed, not counted for the wave or the pick; the room plays on. It plays again through THE WAKE RULE
  the moment its phone is back. (A SOLO phone has nobody to stamp it — and since P6 nothing to wait for: "SOLO RUNS ON THE PHONE" below.)
- **THE WAKE RULE:** an idle seat plays again only through the log. Its phone (back, caught up) writes `wake/{seat}`; a playing seat
  answers in its own next chunk (the 5th character = the seat it wakes); the woken seat plays from that chunk's tick + 40 (2 s) —
  its slot there is its chunk, or a new idle marker if it never came. The first ack in (tick, seat) order counts. No clock is read:
  the same answer in every replay.
- **A REFRESH / A LATE JOIN:** the listeners hand over the whole log; the world is replayed from tick 0 at full speed (up to 4,000 ticks
  a pump), then runs live. A refreshed player's phone reads its own chunks back, fills the slots it missed with STOP in one write, and
  plays on; if it was marked idle meanwhile it asks to be woken. A phone with no seat (joined after the stamp) watches: it reads, runs
  and compares, and writes nothing.
- **DESYNC:** every phone writes its hash every 10 ticks and compares every other seat's with its own. A mismatch = `desync` (the tick,
  both hashes, the seat): the lab's loud red banner + a report to /admin's errors (`errlog.js#reportError`, label `lightsout`). The
  server's replay also checks every hash every phone wrote (`hashes.bad`, `hashes.first`).
- **THE CLOCK** is the server's (`db.now()`); the engine never sees it — only "which tick is due".
- `net.js` imports no database. It takes a `db` adapter (get · set · update · stamp · onAdded · onLast · onValue · now · TS · expect):
  the lab page's (`lab-db.js#pageDb` — js/firebase.js's wrappers, THE RULES-LAG's one write path), a bot's (`sdkDb` — its own SDK in its
  worker), the tests' (`tests/fixtures/lightsout-fakedb.mjs` — one tree, a virtual clock, a latency a client, the rules' limits).

### SOLO RUNS ON THE PHONE (P6 — `net.js`: `solo`; the owner: "a solo run must never wait on, or freeze for, the network")
- **WHAT THE OWNER SAW** (a solo run on 5G: WRITES 0 · DOWN 0 · ROUND TRIP 0, but OWN ACK 2,466 waits, p95 170 ms, + 1 freeze) **was all true.** A
  one-seat run went through THE OWN-ACK GATE like a room: every chunk waited for the server's answer before its tick counted (the waits —
  rollback hid each one; the one answer that took longer than the 1.5 s window was the freeze). The three zeros were the panel's: WRITES/S
  and DOWN are rates over the last second (0 once the run is over), ROUND TRIP times OTHER seats' chunks (a solo run has none).
- **THE FIX IS THE ENGINE PATH:** a match with ONE seat, played by this phone, counts its own chunk THE MOMENT IT IS SAMPLED — the
  confirmed world (and so the picture) is on the clock every frame, whatever the line does: no wait, no freeze, no rollback. Nothing else
  changes: the same lockstep, the same engine, the same log.
- **THE LOG LEAVES BEHIND THE RUN:** once a second ONE write (`NET.soloMs`) carries the chunks + the hashes + the heartbeat sampled since
  (≤ `NET.soloBatch` entries a write; about 1 write a second — a room's seat writes ~11). It is never waited on: a line that is cut queues
  it, and it lands when the line is back. A refused write goes again whole (three times, `NET.soloRetryMs` apart), then entry by entry.
- **THE END WAITS FOR THE LOG:** the run's own end rides behind the last chunk; `net.settled()` resolves once the database holds all of
  it; THEN the lab reads the tree back (replay on this phone = live) and asks the server. **A run still counts ONLY from the server's
  replay of the log the database holds** — nothing about trust changed: the log is the same bytes, a minute later.
- **A REFRESH** resumes from the log: the phone reads its own chunks back and plays on from the FIRST slot the database does not hold
  (what was sampled but not sent before the reload is filled with STOP, as a room's refresh does).
- **A ROOM OF TWO OR MORE IS UNTOUCHED:** the own-ack gate stays for its confirmed world (THE FEEL RULE: prediction + rollback on top).
- **MEASURED** (the emulators, the lab's `?spike=300`: 30 % of this phone's writes hang 150 – 600 ms): before — 58 own-ack waits (+ 134
  short), 47 hangs ≥ 250 ms, the confirmed world 22.6 s behind in a 37 s run, 12 writes a second · after — **0 waits, 0 freezes, 0.9
  writes a second**, replay = live on the phone + the server. The line CUT for 14 s (`?cut=4&back=14`): 0 freezes, the run ends inside the
  cut, the log lands when the line is back, both replays = live.
- Known + named: one account playing ONE solo match on two devices at once writes two logs at the same keys (the second is refused) —
  the server still counts only its own replay of what the database holds; the phone whose writes were refused sees `replay ≠ live`.

### What is NOT built (named for P4+)
- No server sweep of old `lo/` trees yet (the host removes its own; a dead host's tree stays until the go-live pass adds the sweep).
- A modified client can write a bad idle marker for a silent seat at a later slot (the rules cannot check "the next slot"); it can
  stall its own co-op room, never score: the server replays whatever the log says.
- (Rollback: BUILT in P2 — the first real-network run demanded it. "ROLLBACK" below.)

## THE FEEL RULE (P2 — the owner's; P7: it grows)
**Your OWN trooper always answers your thumb at once (the next frame), whatever the network does. Freezes are the last resort, not the
normal answer to a late message.** **P7 (the owner, after P6 on his iPhone — "controls are a little clunky … not very responsive … the
stick is too big, you have to make big motions"): YOUR TROOPER GOES EXACTLY WHERE YOUR THUMB SAYS, THE MOMENT YOU MOVE IT — small thumb
motions, never big swipes.** What P7 built for it — each with its old way behind a lab switch:

### THE STICK (P7 — `tuning.js#STICK`, the lab's `wireInput`; `?stick=s|m|l|p6`, default `s`)
- **FLOATING:** it appears where the thumb lands, anywhere in the lower two thirds of the screen (the page's own buttons sit over the
  canvas: a touch on one never reaches it). The top third — or a second finger while the stick is held — is a TAP (the lock-on); a quick
  touch that never left the dead zone is a tap too, wherever it was.
- **A SHORT THROW:** full speed at **30 pt** of drag (`s`; `m` 45 · `l` 60). The speed grows with the drag past a **3 pt** dead zone.
- **IT FOLLOWS THE THUMB:** dragged past its edge the base slides along — the thumb is never further than the throw from it, so **a
  reversal is a flick of two throws (60 pt), never a swipe back across the screen** (P6's base stayed where the thumb landed: after a long
  drag, turning round meant dragging all the way back — "you have to make big motions").
- **Small + subtle:** a thin ring (its throw) + a dot (the thumb) — two page elements moved by transform on a touch, never in a frame.
- `?stick=p6` = P6's stick as it was (a fixed base, on / off past 10 pt, the 88 pt ring + the knob).

### FULL-ANALOG + THE THUMB'S INTEGRAL (P7 — `engine.js` · `feel.js#createThumb` · `ownNow`; `?dirs=16` · `?accel=eased` = the A/Bs)
- **THE MOVE = 64 DIRECTIONS × 3 SPEEDS, in the same one byte** ("THE ENGINE"). P6 snapped the thumb to one of 16 (up to 11.25° off
  where it pointed) at one speed.
- **A TICK's BYTE = WHAT THE THUMB WALKED** — not where it points at the instant of the sample. The thumb's vector (a direction × how far
  it is dragged) is ADDED UP frame by frame; when a tick is sampled its byte says the walk **up to that tick's own boundary** as one of
  the 64 × a speed, and **what the byte could not say is CARRIED** to the next tick. So: the walk averages out to the thumb's EXACT
  direction (two neighbours of the 64 mixed — measured within 1.2°) and its exact speed (the three speeds mixed); a thumb lifted mid-tick
  leaves a PART step, not a whole one; a late frame that samples two ticks at once pays the second from the carry (≤ 1.34 ticks' walk;
  what is past a third leaks away at full speed so a rounding lead never piles up).
- **THE DRAWN OWN TROOPER = THE THUMB'S WHOLE WALK UP TO THIS FRAME** (`ownNow`): the picture's own trooper + every sampled tick the
  world has not run + the carry, through the same boxes (the engine's own move — no rule forked). **INSTANT START + STOP:** it moves in
  the frame the thumb moves, at full speed (the rules have no ramp); **it stops dead in the frame the thumb lifts and never slides
  back** — the world arrives exactly there a tick or two later. *(P2's way, kept as `?accel=eased`: the pending bytes + the thumb's
  direction NOW for the part of the tick that is on — a mid-tick stop or turn was a jump of up to a step, eased back over 150 ms: the
  trooper slid back after every stop.)* Predicted, as before, only while the own trooper STANDS and its seat PLAYS (downed: its crawl
  is the thumb as it is, the world's own place).
- Nothing in the confirmed world, the hash or the log changes: a byte is a byte, whoever made it; `feel.js` never assigns into a state.

### FACING (P7 — `view3d.js` + the skin's twist in `horde.js`; `?face=aim` = P6's)
- **The trooper's BODY + LEGS face THE THUMB's direction at once** (the own trooper's: the thumb NOW; another's: the world's own move —
  `S.tmv`, one of the 64); **only the UPPER BODY + the gun swing to the auto-aim target** — a turn about the body's upright of every
  vertex above the belt, eased over the waist, in the skin's vertex shader (`LO_TWIST` · `aTwist`: one float an instance; the aliens'
  kinds do not carry it). The aim behind the run (past ~112°, back in under ~83°) = **it runs BACKWARDS** (the `runBack` clip, the gun
  still on its target — never an owl). Standing, the whole body turns to its target.
- **The run clip starts + stops with the thumb**, and plays at the speed the trooper really moves (THE SPEED RULE: no foot slide).
- P6 turned the whole body to the target and picked a strafe clip by the angle: the legs never said where you were going.

### P2's rules (unchanged)
The own-ack gate STAYS for the CONFIRMED world (a phone never commits ahead of what the database
holds) — prediction and rollback live ON TOP of it, never instead of it. Three worlds, one truth:

| | what it is | who reads it |
| --- | --- | --- |
| **THE CONFIRMED WORLD** `L.S` | every tick whose slots are ALL in the database (own chunk acknowledged). P1's world, untouched | the hashes + the hash log, idle / wake, the end, the server's replay, THE BOARD |
| **THE PICTURE's WORLD** `L.P` | the confirmed world + up to `NET.rollback` ticks run AHEAD to the clock on predicted inputs | the view, the tap-to-lock, a bot's eyes |
| **THE DRAWN OWN TROOPER** | the picture's own trooper + this thumb's pending inputs + its direction now | the view only |

### THE INSTANT OWN TROOPER — P2's way (`feel.js#ownAhead` · `createOwn` — view only; since P7 the A/B behind `?accel=eased` / `?dirs=16`, and a bot brain's; `?predict=0` = off)
- The view draws the player's own trooper from the world it draws **+ the player's own PENDING inputs** (sampled, not played yet: the input
  delay — and, in a wait, everything sampled since) re-applied on a SCRATCH copy with the engine's own move (`engine.js#moveTrooper` = the
  one `walk()` a tick runs: no rule forked) **+ the thumb's direction NOW** for the part of the clock's tick that is on. A trooper's walk
  depends only on its own inputs and the boxes, so **the world arrives exactly there** `delay` ticks later
  (`tests/lightsout-feel.test.mjs` walks 350 ticks into the boxes and the railing: always exact).
- **When the truth disagrees** (the trooper was downed; its seat was marked idle; a mid-tick turn of the thumb) the drawn trooper keeps its
  place and **eases to the truth within `FEEL.easeMs` = 150 ms** — taking one frame's walk of the jump at once, so it still answers in that
  very frame; a gap over `FEEL.snapPt` = 96 pt snaps. Predicted only while the own trooper STANDS and its seat PLAYS.
- **The own shots + the aim line start from the DRAWN trooper**: an own shot is drawn shifted by (drawn − world) × its life left, so it leaves
  the drawn trooper and flies into its true line. Nothing in the confirmed world, the hash or the log changes: `feel.js` + `lab-view.js`
  never assign into a state (a test hashes the world before + after).
- **MEASURED** (the lab's own meter, `THUMB` in the NET panel — on the device itself): thumb → the drawn trooper moves. Chromium on
  the Beelink: p50 10–13 ms · p95 15–16 ms (one 16.7 ms frame), every time BEFORE the world's own trooper moved; `?predict=0` at delay 4:
  p50 226 ms.

### ROLLBACK (`lockstep.js#predict` — pure; the engine untouched; `?rollback=0` = plain lockstep, the A/B)
- After the confirmed world has run as far as the database lets it, `predict(wall, ownTo)` runs THE PICTURE's world ahead to the clock on
  **PREDICTED inputs**: a slot the database holds = its real byte · **this phone's own seat = its real input** (sampled, not acknowledged
  yet) · an idle marker = STOP · **any other missing slot = that seat's last known MOVE going on** (no new lock-on half: the lock the state
  holds stays).
- **A WRONG GUESS:** when a real byte differs from what a predicted tick ran on (or a newer real byte changes what "the last known move"
  is), the snapshot BEFORE that tick is restored and every tick after it runs again — all inside the same call, the same frame. **A ring
  of `window + 2` snapshots made once** (`copyState`: typed-array copies of whatever fields the engine's state holds — zero garbage; a
  source + run-time guard like HIGH RISE's). A right guess costs nothing: the slot arrives, the picture is kept.
- **THE MAX ROLLBACK WINDOW** (`NET.rollback` = **30 ticks = 1.5 s** — it started at 10; THE NUMBERS "THE WINDOW"; the lab: `?rollback=N`,
  ≤ 40): the picture is never more than the window past the
  confirmed world — past it the picture waits like the confirmed world does (**the old STALL rule: never an unbounded run ahead**). That
  wait is a **FREEZE**.
- **Hashes, the hash log, idle / wake, the end, the server's replay and THE BOARD use ONLY the confirmed world — unchanged.** Proof: 2,000
  seeds × whole runs, each log played by plain lockstep and by a rollback lockstep that hears it late with spikes — the same final tick +
  hash + hash log every seed; 1 seed in 10 also against a full re-run after EVERY predict (`tests/lightsout-rollback-1…4.test.mjs`).
- **THE VIEW** draws the picture's world. A rollback hands the view, for every trooper + alien, (where it WAS) − (where it IS now, at the
  same tick): the view moves its blend's "from" with the truth and gives the same amount to the ease — another trooper or an alien that a
  correction moves keeps its drawn spot and eases over (≤ 150 ms; an offset belongs to an alien's serial, never to a re-used slot).
- **THE COST** (`lab-bench.js`: one snapshot restored + the whole window run again with every tick's snapshot kept, the alien pool FULL —
  64 — four troopers walking + firing): THE NUMBERS below. The lab runs it once in the countdown and shows it (`RE-RUN … window`).

### THE WAIT CLASSES (`net.js` — every wait of the CONFIRMED world, counted when it ends)
A **WAIT** = the confirmed world held a whole tick (50 ms) or more on ONE due tick by ONE missing slot (shorter = `short`, counted apart).
- **OWN ACK** — this phone's own write was slow (the own-ack gate: its chunk was written on time, the server's answer was late).
- **REMOTE** — another seat's chunk was late.
- **THROTTLED** — the seat's own TIMER drifted: its pump came ≥ `NET.throttleMs` (100 ms) after the one before (the server's clock), so it
  SAMPLED its inputs late whatever the line did (a bot's worker throttled on one phone; a hitching page). A phone knows it of itself
  (`late` event) and of the seats that tell it (the lab's bots → `net.noteLate`); a remote real device's late chunk is REMOTE here — that
  device's own panel names its own late timers.
- A wait of ≥ `NET.hangMs` (250 ms) is a **HANG**: the lab keeps when, how long, on which seat, which class (`result.hangs`) — and whether
  EVERY playing seat's slot was still missing a quarter of a second in (**`all late`**: nobody's seat — this phone's line, or the database).
  The seat a wait names is the FIRST one missing (`lockstep.js#stall` walks the seats in order): when all are late, that is seat 0.
- **A FREEZE** = THE PICTURE's world a whole tick or more behind the clock: a wait rollback could NOT cover (past the window). Without
  rollback the picture IS the confirmed world and every wait is a freeze — P1's STALL, the same counter (`stats.stalls`). **Rollbacks
  are not freezes** and are counted apart (`rb`: how many, the deepest, the depth histogram, ticks run again, what a re-run cost).

## THE REPLAY (`replay.js` → `api/_lib/lightsout.js` → `/api/report { lo: match }`)
- **No new function** (the 8 stay 8). `api/report.js#lightsoutReplay` reads `lo/{match}` ONCE and hands the tree to the PURE
  `loVerdict`: the same lockstep + engine replay the input log headless. The answer = the server's own `wave · tick · hash · over ·
  cause` + `same` (every phone's `e` is exactly the replay's) + `hashes` (the phones' hash logs against the replay's) + `ms`.
- **A run counts ONLY from this replay** — a phone's claimed end is only compared. P1 writes NOTHING (no result, no XP, no board row):
  the lab shows the verdict. Only a seat of the match or its host is answered; the report's call budget applies.
- A log that stops before the run does (every phone gone) is scored as it stands (`over: false`).
- **P4:** the answer also carries the run AS THE RULES SCORED IT — `won` / `wonAt` (LIGHTS ON), `awards`, `troopers[]` (gun · kills · revives ·
  health lost · cards), `lab` (THE LAB's switches were on) — and `run` = `loJudge`'s verdict: "THE BOARD" below.
- THE CEILING's cost: see THE NUMBERS.

## THE MODELS (P3 — the model check + the packer; a VIEW only: the engine, the lockstep, the net and the replay never import them)

### THE CAST (final — the owner, Dec 2; docs/games/plan.md "LIGHTS OUT")
| who | model | licence | size (as packed) | moves |
| --- | --- | --- | --- | --- |
| **THE TROOPER** (the players) | Quaternius "SWAT" | CC0 | 1.85 m | the clips below; the player's colour on the armour |
| **THE WALKER** | Smithy217 "Alien low poly" (mesh) + a Meshy rig | CC0 mesh | 1.40 m | a plain UPRIGHT walk (no zombie shamble — zombies were left out on purpose) |
| **THE SWARMER** | Meshy Pro (owned) | owned | rig 1.90 m, **~0.9 m running** | the low knuckle-run — **it NEVER STANDS UP** (below) |
| **THE BRUTE** | Meshy free plan | **credit: "3D model generated with Meshy"** | 2.59 m | a heavy stomp; its rig + every move are ours, built in code (P8 — "THE BRUTE's RIG") |
| **THE OVERLORD** | Meshy Pro (owned), NOT rigged | owned | 5.55 m | hovers: every motion is code (below) |
| **THE MOTHERSHIP** | Quaternius "Pancake" | CC0 | 10.5 m (the lab shows it 1.6×) | turns slowly, overhead |
| **THE SCOUT SHIP** | Quaternius "Striker" | CC0 | 8.4 m long, shown **~0.5×** | re-tinted in code: gunmetal + a green glow |
Each enemy MOVES differently (the owner): the swarmer a low run, the walker upright, the brute a stooped stomp.

### THE PACKER (`scripts/build-lightsout-assets.py` — modelled on `build-jaywalk-assets.py`)
`python -P -E scripts/build-lightsout-assets.py [--out=<folder>] [--only=trooper,walker,…,fx,lab]` — reads the delivery through THE ONE PATH
SETTING (`scripts/art_src.py`: `NS_ART_SRC\lightsout`, else `Downloads\grok\last-call`), never edits it, writes `assets/lightsout/`.
- **ONE MESH A FILE** (plain glTF 2.0 + `KHR_mesh_quantization`): positions int16 + the node's scale · normals int8 · UVs uint16 · 4 bone bytes + 4
  weight bytes (summing to 255) a vertex · uint16 indices. Every primitive merged (the SWAT's 5 meshes / 12 primitives → one). Corners
  renumbered by first use (the GPU's vertex cache). No skin node, **no glTF animation**: nothing but the mesh, two pictures and THE POSES.
- **FACETED models ship NO NORMALS** (the SWAT + both ships: 96–98 % of the delivered corner normals are their face's own, within 18°): the view
  shades each face flat from the screen's derivatives (three's `flatShading`) and the corners weld by position + colour + skin alone —
  the trooper **16,830 corners → 4,879 vertices**.
- **COLOURS:** the SWAT's 7 flat materials → VERTEX COLOURS (sRGB bytes; the armour = THE PAINT, COLOR_0's alpha 0 — the view tints it the
  player's colour); the two ships' palette textures (2048², Quaternius' gradient swatches) → a colour a face. **The Meshy skins keep ONE 512 px
  albedo (WebP q80, 17–41 KB) + their emissive GLOW at 256 px (WebP)** — the normal + roughness maps are dropped (they don't read at game size).
- **THE BONES:** a finger / a thumb / an `_End` leaf folds into its hand / its parent (the Meshy 58-bone rigs → 22; the SWAT 62 → 21; the brute
  32 → 26; P8: its rig is ours, 21 bones) — nothing the game can see at its size moves differently.
- **THE POSES:** every kept clip SAMPLED (20 fps; the swarmer's 0.67 s run at 30) into rows: a bone = 2 texels — its skin transform as a
  unit quaternion + a translation (half floats; the skin is rigid — checked, the build stops otherwise). Each clip is followed by ONE wrap row
  (a loop's first frame, a one-shot's last) so a row and the next can always be blended. The clip table rides in `extras.lo.clips` (row ·
  frames · len · loop · **the in-place speed** from NOTES.md).
- **THE DECIMATION** (the horde's two ONLY: the walker 4,842 → 1,800 tris, the swarmer 7,326 → 1,600 — **the brute + the overlord are NOT
  decimated since P4**, below): a half-edge collapse under quadric error that never crosses a UV seam or a material edge (a corner's attributes = a WEDGE;
  every wedge of the removed vertex must map onto ONE of the kept vertex), never folds a face (≥ 75° turn refused), keeps the mesh manifold
  (the link condition), weighs open borders ×10 + seams ×1, charges a collapse for the skin weights it would merge, and never moves the
  silhouette's six extremes (the overlord's crown lost 7 cm before that rule). The kept vertex keeps its own normal / UV / weights (nothing
  interpolated — the dense mesh's normals on the coarse one: a free normal map).
- **THE BOSSES SHIP THE FULL DELIVERED MESH (P4 — THE BOSSES' LOOK FIX; the owner: "they look like they're missing pieces"):** the brute
  7,643 triangles, the overlord 14,503 (`tris=None`: welded, never collapsed — P3 shipped 3,200 / 6,000). The delivery is CRACKED, not
  holed: the brute 1,367 open edges in 222 borders, the overlord 1,143 in 213 — every loop a HAIRLINE SLIT along a seam the delivery left
  unwelded (none wider than 4 mm on the brute, 2 mm on the overlord). The visible damage was the collapse's: the overlord's eye folded
  shut, the chest + the cape opened into shards. Only ONE of each is ever on screen, so the triangles are affordable. The slits are NOT
  capped (about 40 % of the brute's open edges branch; a cap = ~450 sliver faces a model for a line nobody sees at game size). **P8 CLOSED THE BRUTE's** (1,367 → 0, below); the
  overlord's stay.
- **OPEN MESHES** (the delivered Meshy shells + the ships; the brute 1,367 + the overlord 1,143 open edges AS DELIVERED — hairline slits):
  drawn DOUBLE-SIDED, as their source material was (`extras.lo.double`). Proven (P4) by drawing both bosses FRONT-SIDE ONLY on magenta
  from six sides: the overlord shows nothing, the brute a few one-pixel hairlines at armour joints; double-sided no see-through gap shows
  in the big views or on the game camera. STILL VISIBLE: a one-pixel zig-zag hairline on the brute's skull in `?view=brute` (in the
  delivery; not at game size) — P8 closed it: the brute has no open edge left and is drawn single-sided.
- **A HAND-BUILT RIG (`rig`, P8):** a cast row may name a script (`scripts/lightsout_brute_rig.py`): it gets the welded mesh and gives back mesh, skin,
  bones, clips → "THE BRUTE's RIG". (P4's `tilt` — the old aim's 15° at the elbow — is gone with the old rig.)
- **THE OVERLORD's `_SWAY` rides in the normal's spare 4th byte** (P4: 4 bytes a vertex, 77 KB, saved; `models.js` reads it by the view's stride).
- **DETERMINISTIC:** the same delivery → byte-identical files (a fixed collapse order, ties by vertex number, sorted JSON, no clock, no
  dice): `tests/integration/lightsout-packer.mjs` runs it twice and compares with the committed files; `assets/lightsout/manifest.json`
  holds every file's sha256 (the unit test checks the committed files against it — the cloud has no delivery).
- A model replaced: bump `models.js#MODELS_REV`; then `node scripts/build-file-hashes.mjs`.

### THE CLIPS (kept · trimmed · retimed — the in-place speed = NOTES.md's; THE SPEED RULE: `rate = move speed ÷ the clip's speed` — no foot slide)
| model | clip (game name ← file) | length shipped | in-place speed | notes |
| --- | --- | --- | --- | --- |
| trooper | `idle` ← Idle_Gun_Pointing | 1.67 s loop | — | |
| trooper | `run` ← Run · `runShoot` ← Run_Shoot | 0.79 · 0.83 s loops | 3.1 · 3.08 m/s | |
| trooper | `runBack` · `runLeft` · `runRight` | 0.83 · 0.79 · 0.79 s loops | 3.08 m/s | AIM WHILE MOVING: the clip by the angle between the move + the aim (the trooper faces its target) |
| trooper | `downed` ← Downed (Mixamo "Knocked Down") | **1.42 s** (trimmed where the hips settle + 0.25 s; was 2.5) | — | then held prone |
| trooper | `revive` ← Revive (Mixamo "Getting Up") | **3.0 s** (retimed from 4.33) | — | = the engine's revive (`TROOPER.revive` = 60 ticks): the view plays it BY THE REVIVE's PROGRESS (a scrub), then cross-fades into `idle` over 0.2 s |
| walker | `walk` ← Walk (Meshy "Frankenstein Walk") | 4.1 s loop | 0.64 m/s | the plain upright walk; played faster as it moves faster |
| walker | `attack` ← Attack (Mixamo "Mutant Swiping") | 2.67 s | — | the lab plays it at 1.6× |
| walker | `death` ← Death (Meshy "Dead") | **0.87 s** (the fall alone, 1.30–2.17 s of 2.97) | — | then a sink + THE GREEN BURST |
| swarmer | `run` ← Run (Mixamo "Running Crawl") | 0.67 s loop @ 30 fps | 2.4 m/s | its ONLY clip |
| brute | `walk` (ours, code — P8) | 1.7 s loop | 0.83 m/s | the heavy stomp: feet planted, a slight sway |
| brute | `idle` (ours) | 2.4 s loop | — | |
| brute | `aim` (ours) | **1.0 s** = THE WARNING (8 + 12 ticks) | — | the cannon comes up, then he leans in behind it; its last frame = the shot |
| brute | `fire` (ours) | 0.7 s | — | frame 0 = `aim`'s last; the kick back within 0.1 s, a slow heavy settle |
| brute | `death` (ours) | **1.0 s** | — | a limp fall onto his back, then THE GREEN BURST (bigger) |
Dropped (never packed): the SWAT's other 18 clips · the walker's + the brute's Hit (a flash + a knockback instead) · **all three upright
swarmer clips** · the Meshy default Running / Walking (already gone in the delivery).

### THE BRUTE's RIG (P8 — `scripts/lightsout_brute_rig.py`; the pass log: `docs/games/passes/lightsout-p8.md`)
**The mesh is the delivery's, the RIG is ours.** The auto-rig was the fault: 182 of the 424 upper-skull vertices hung on the left arm, the
shoulders and the spine, so the cannon arm dragged the face. No Mixamo / Meshy skin, bone or clip of it is left.
- **RIGID PLATES:** the mesh split into parts by its own pieces (head · chest with the collar · pelvis · both shoulder pads · the whole cannon ·
  gauntlet · hand · thighs · kneecaps · shins · feet · toes …), **each part 100 % ONE bone** (`extras.lo.parts`; the part's number rides in the normal's spare
  4th byte, `_PART`). The skull, the face and the jaw = the head bone alone; the collar follows the chest, never the head or an arm. Weights blend ONLY in what
  is soft: neck, waist, the bare upper arms, hips, knees, ankles. A plate that needs to move = a pose, never a weight.
- **THE CRACKS ARE CLOSED:** the slits' edges welded, T-junctions put in their edge, doubled faces out, small gaps filled: 1,367 open edges → **0**; the build stops if one opens.
- **THE CLIPS ARE POSES IN CODE** with two-bone legs solved to the floor (`walk` · `idle` · `aim` · `fire` · `death` — "THE CLIPS"). `aim` lasts exactly THE WARNING;
  its last frame, `fire`'s first and the engine's blast are one moment.
- **ONE MUZZLE POINT** (`extras.lo.muzzle` = bone, point, direction in the rest pose): `horde.js` carries it through the same blended pose the shader draws; the
  mouth's glow, the red line, the bolt and the flash all start there. **THE TURN:** the whole body turns until the barrel lies on its line (0.2 s from any facing, then it follows), the cannon arm tips as one piece
  (17.5° at most) toward 0.9 m above the held spot; the red floor circle stands from the first tick, the line + the glow come only once the barrel is on it; at the shot the tip lets go and the barrel jumps up.
- **THE SURFACE** (the packer's `SURFACE` + `bake_surface`; the brute alone — one or two are on screen): albedo 768, glow 256, the made normals bent onto our mesh (512 × 2 channels),
  roughness 256; the armour's worn edges + dark joints, black-glass eyes, a sheen + an edge light by day / by night (`horde.js#SURFACE_LOOK`), no light added to the scene. Every other kind's program is untouched.
- **THE CHARGE** (a spare instance attribute): 0 → 1 over the warning, 2 at the blast, then it dies away. **THE FALL:** up to 3 view-only bodies play `death`, then burst; the shadow runs with the body. **THE FEET:** a dark contact patch under each planted foot, in the floor marks' own draw (no new draw call).
- **THE PROOF:** `tests/lightsout-rig.test.mjs` reads the packed file and skins EVERY frame of EVERY clip as the shader does — inside the head, each plate and the cannon no edge changes by 2 %
  (measured: 0.00 %; the old rig: head 211 %, chest 436 %, cannon 877 %), the head = the head bone, the feet planted (under 0.05 m/s; the old walk slid 0.60), the barrel straight ahead at chest height on its own side.
  The table by hand: `node tests/fixtures/lightsout-rig.mjs <glb>`. The walker's + the swarmer's heads hold on the same measure (worst 1.6 % / 1.5 %): their files are untouched.
- **THE PICTURES:** `node tests/integration/lightsout-brute.mjs "<chromium>" --out=<dir> [--strips] [--sheet]` (each pose beside brute-beauty.png; ten-frame strips at the game's camera) ·
  `node tests/integration/lightsout-p8-shots.mjs "<chromium>" --out=<dir>` (the real run, whole phone screens). A pose changed = look at the DEATH from four sides too.

### THE SWARMER NEVER STANDS UP (the owner, Dec 2)
Its rig is 1.9 m UPRIGHT (taller than the trooper), so Meshy's / Mixamo's upright Attack / Hit / Death would pop it out of the low crawl.
Only `run` ships. In code (`models-lab.js` today — P4 / P7 take it into the game's view): **a hit** = the white FLASH + a small KNOCKBACK
(0.25 m, eased out in ~0.1 s) · **its attack** = THE LUNGE (0.4 s: pitched forward up to 24° + a root dash of ~0.8 m, then back) · **its
death** = a short low COLLAPSE (0.32 s: pitch, squash to 40 %, sink) + THE GREEN BURST at 0.16 s. The walker's + the brute's hits = the
same flash + knockback (no hit clip). **DEATHS everywhere stay ≤ 1 s, then the burst** (3 s death clips clutter a horde).

### THE OVERLORD (not rigged — `bosses.js#createOverlord`)
**HOVER** (1.4 m up, a bob + a slow tilt) · **LAND** (1.6 s down onto the pad, easing) · **SLAM** (rise 0.5 s, drive down 0.25 s, a 4 % squash,
back up) · **CAST** (1.2 s: a lean back, a shiver, the brain + trim flare) — all code. **THE CAPE sways in the vertex shader** by the packer's
per-vertex `_SWAY` weight (behind the back plane + below the collar, more the lower it hangs; 7,839 of 19,381 vertices move — the cape is
fused to the body in the Meshy mesh, so the weight is a measure, not a separate mesh).

### DRAWING THE HORDE (`horde.js` · `bosses.js` · `models.js` — VIEW only)
- **POSE-TEXTURE SKINNED INSTANCING** (JAYWALK's method, grown up for real 4-bone skins): a kind = ONE `InstancedMesh`; its instances carry
  `aAnim` = (the current clip's row + its fraction · the old clip's row · the old clip's weight while a CROSS-FADE runs · the hit FLASH) and
  `aTint` (THE PAINT's colour); the vertex shader skins every vertex by its 4 bones from those rows (2 rows blended, + 2 more only during a
  cross-fade). **ONE draw call an enemy type however many are on screen**; per-instance time, rate (THE SPEED RULE), flash, knockback, lunge,
  collapse — the CPU writes 16 floats of matrix + 4 of animation a thing.
- **THE TROOPERS (≤ 4) ride the same path — a named call:** the prompt said "normal skinned meshes"; a three.js SkinnedMesh + AnimationMixer
  would need the clips as keyframe tracks (~2× the bytes) and makes objects every frame. One instanced draw holds the four, the player's
  colour (CYAN · BLUE · VIOLET · WHITE — red = danger only, no gold) on the armour; the Revive → Idle blend and the aim-while-moving switch
  are the same cross-fade.
- **THE NIGHT GLOW (layer 1):** every kind has a TWIN — the same geometry + instance buffers, an emissive-only material, black where nothing
  glows (so a body in front hides the glow behind it). The bloom (tier 2, by night) renders layer 1 at half size, blurs at a quarter, adds it
  back — every offscreen pass before the main picture (JAYWALK's BLOOM SPLIT).
- **THE DEATH BURST:** Kenney's Particle Pack (CC0) — circle_05 · spark_04 · star_06 · smoke_04 in a 2 × 2 atlas (`fx/burst.webp`, 12 KB) — in ONE
  GPU particle pool made once (512; tier 0 trims it to 256 — the tiers trim COUNTS, never the look): a spawn writes ~23 particles' numbers
  into the ring, the shader moves them. The green family only: a white-hot core → green → cyan edges, a dark-green puff — never orange / red.
  **PRE-WARMED:** every program compiled (`renderer.compile`) + a burst drawn once before the first frame (NOTHING STARTS COLD).
- **THE SHIPS:** their palette colours RE-TINTED IN CODE (the greys → gunmetal, the accent — the Pancake's orange, the Striker's blue →
  teal / green that glows by night). **THE MOTHERSHIP stays 3D** (an impostor would cost the same one draw call — it is 2,688 triangles;
  JAYWALK's sprite trick paid there because its hull filled 2.7 screen widths; here it measured cheaper as it is).
- **ZERO GARBAGE IN A FRAME** (HIGH RISE's LAG RULES): typed arrays made once; `update` · `place` · `spawn` · the floor marks · the
  overlord's `frame` make nothing (the source test) — Chromium's allocation sampler on the stress scene: **≤ 1 KB of objects a second
  from the lightsout code** (0.5 measured after the warm-up — V8's own tiering records; HIGH RISE's game line is 12). Found + fixed on the
  way: three asks a material's `customProgramCacheKey()` at EVERY draw — a template string there was 36 KB a second.
- **THE DRAW-CALL CAP:** the stress scene's busiest frame = **32 calls by night** (16 by day) — the line in the test: ≤ 40 — the same 32 with 128 aliens (P4's sweep).
- **THE TIERS** (the match kit's `createTiers`, as FREEFALL): **2** = the device's sharpness (DPR ≤ 3) + the bloom by night · **1** = DPR ≤ 2,
  no bloom · **0** = DPR ≤ 1.5, half the particle pool. `?tier=N` pins.

### THE MODELS LAB — `/lightsout-models` (noindex, linked from nowhere, OPEN, zero server calls; rough lighting only — the looks are P6 / P7)
- **LINEUP** (the default): every character at REAL size on the tilted game camera — **THE CAMERA: 50° tilt, 30° field of view, the trooper
  ≈ 100 pt tall ≈ a thumb-width on an upright iPhone** (`CAM` — a tuning number; the final tune is the look passes'). A button a clip (the
  trooper's 8 + COLOUR; the walker's 3 + HIT; the swarmer's RUN · LUNGE · HIT · DEATH; the brute's WALK · IDLE · AIM · FIRE · DEATH + HIT; the overlord's HOVER · LAND · SLAM ·
  CAST) — a hit / a death fires the flash / the burst. **AIM BIG** = `?view=brute`: THE BRUTE's AIM pose alone, big, from its right (the
  cannon in profile; it slowly swings ±40° unless `&orbit=0`). **BIG** = `?view=overlord`.
- **STRESS** (`?stress=1`): 64 aliens (38 walkers + 26 swarmers; `?count=N` up to **128** since P4 — `HORDE` in models-lab.js, the lab's own numbers, every pool sized from it once) + 4 troopers circling + shooting (each picks its run clip by the
  move ↔ aim angle) + the brute (stomps, stops, levels the cannon) + the overlord hovering (casts / slams every 8 s) + the mothership
  overhead + the scout parked — all animating, ~16 hits + ~6 deaths a second (flash · knockback · lunge · collapse · the death clips · the
  bursts). A view-only sim on the page's own clock — NOT the engine. Its camera fits the whole arena (10 × 17.8 m); `&zoom=1` = the thumb camera.
- **THE PANEL** (fits 390 pt): fps (5 s average + the 1 % low) · draw calls (now + the busiest) · triangles · MB loaded · the tier.
- **Switches:** `?night=1` · `?stress=1` · `?count=N` · `?tier=0|1|2` · `?cam=<degrees>` (the tilt) · `?view=brute|overlord` · `?orbit=0` · `?yaw=<degrees>` (P4: a still close view from another side) ·
  `?zoom=1` · `?panel=0` (the allocation guard's).
- Its floor = the Space Kit's roof concrete (ambientCG Concrete 049, CC0 — `lab/roof.webp`, the lab's only); a glowing edge marks the arena.
- Tests: `tests/lightsout-models.test.mjs` (the files, the licences, the cast, the view-only rule, zero garbage as source, the page) ·
  `tests/integration/lightsout-models.mjs` (every model + clip in a real browser, the panel at 390, the 4× stress measure, the allocation
  sampler; `--measure` = THE NUMBERS — P3; `--shots=<dir>` = the owner's pictures) · `tests/integration/lightsout-packer.mjs` (byte-identical).

## THE WORLD (P6 — `look.js` · `world.js` · `view3d.js`: a VIEW only — the rules, the lockstep, the net, the replay and the server never import it)
**THE RULE:** the look of a match is decided by NUMBERS every phone has — the match's SEED and the engine's STATE. Nothing is drawn from
"I saw it happen": a refresh / a rejoin shows the same picture at once.

### THE LOOK RIDES IN THE SEED (`look.js#skyOf` · `seedFor` — no new database field, no rules change)
- **Bit 0 of the seed = NIGHT, bit 1 = THE SKY VARIANT.** The host's AUTO · DAY · NIGHT (the match kit's switch; AUTO = the real sun,
  `kit/look.js#sunUpNow`) is resolved ONCE, when it hosts, and written into the seed (`seedFor(rand, night)`): locked for the match, the same
  on every phone, kept by a refresh, the same rules in both. The other 30 bits stay the dice's. A joiner reads the room's seed.
- **THE FOUR SKIES** (`look.js#SKIES` — a colour shift of the two APPROVED skylines, no new art; no rain, no wet reflections):
  | look | variant | the grade | the roof |
  | --- | --- | --- | --- |
  | DAY | **NOON** | the picture as painted; a high white sun, short shadows | warm light concrete |
  | DAY | **GOLDEN HOUR** | warmer + a little richer; a low amber sun, long shadows | warm, a shade deeper |
  | NIGHT | **DEEP BLUE** | cooler; a blue moon | dark blue |
  | NIGHT | **PURPLE-PINK** | toward magenta; a pink moon | dark violet |
  A row holds every colour of its look (the sky's grade, the sun / the moon + where it comes from, the sky light, the roof's two tints,
  the railings, the haze, the city's walls + windows + lamps). **THE ROOF MUST CONTRAST WITH THE GREY ALIENS:** by day a WARM LIGHT floor
  (never a grey), by night a DARK one — the unit test holds both.

### THE ROOFTOP (`world.js` — built in CODE at the arena's real size: 360 × 640 pt = 10 × 17.8 m, 36 pt a metre)
- **THE TWO ROOFS + THE GAP:** the central roof (y 0 … 400), the lower roof (y 440 … 640 — drawn HALF A METRE LOWER, `LOWER_Y`: a view's
  number, the rules are flat; `floorY(z)` is the one place everything asks), the 1.1 m gap between them (the central roof's wall shows in
  it; the lower roof is a thin slab so THE STREETS show under its near edge).
- **THE FLOOR** = ONE mesh, its own shader: the roof's concrete (ambientCG Concrete 049 — the one tiling texture, sampled at two scales
  so it never looks repeated, its grain turned down so the cast reads) × the look's tint × **THE PAINT MAP** (512 × 1024, made once at the
  start by distance maths — no canvas, no blur filter: the membrane's panels + seams, slow stains, THE HELIPAD's ring + H, the lower roof's
  beam point, a white safety line inside every edge, the cover's contact shade and — by day — its SUN SHADOW + the railings', along the
  look's own sun) + **THE GLOW MAP** (256 × 512, four channels of LIGHT POOLS: R the central railings · G the helipad · B the lower roof
  (its railings, its lamps, its beam point) · A the wreck's fire + its beam point) — every moment is a few uniforms.
- **THE COVER = P4's gray boxes, the SAME footprints, the SAME rules** (`COVER`, in `BOXES`' order — each stands on a plinth of its EXACT
  footprint: what stops a body is what you see): an **AC UNIT** · a **WATER TANK** · a row of **CRATES** · a **VENT** (the central roof) ·
  the **RADIO ANTENNA** on its cabinet · a long **AC DUCT** (the lower roof). ONE merged mesh, flat-shaded, with the railings' metal, the
  ledges and the two slabs.
- **THE HELIPAD** in the middle (the mothership's main beam): its ring + H painted; **by night the H is LIT** (the glow map's G channel +
  a ring of 12 lamps).
- **THE RAILINGS** on every edge + along the gap (nobody falls): posts + two bars — **plain metal by day; by night a CYAN tube glows over
  the top bar** (the glow mesh, on the bloom's layer) with its pool on the floor. The wreck's corner has its own piece (gone when it lands).
- **THE BEAM POINTS:** the helipad · a painted target on the lower roof (it glows once the walkway is down) · beside the wreck (a ring of
  alien light, with the wreck). A column of light flares at a beam point while something comes down it.
- **NO REAL LIGHT FOR A GLOW** (JAYWALK's way): the neon = emissive tubes on layer 1 + the light pools in the floor's shader; the
  flashlights = cones computed in the floor's + the props' shaders. The scene's only lights are the cast's three (a sky light, the sun /
  the moon, a cool fill by night). **Sun shadows are PAINTED** (the cover's + the railings', in the paint map) + the cast's blob shadows —
  a real shadow map did not fit (it would skin the whole horde a second time): named, not built.

### THE SKY + THE STREETS BELOW
- **THE SKYLINE = a far backdrop band** (`world.js#skyMesh`, riding on the camera 220 m out — in front of the far city, behind the roof,
  the mothership and the scout's whole flight): the look's approved skyline (`assets/lightsout/world/sky-night.webp` · `sky-day.webp`: the
  packer's cut of rows 20 … 700, a 2,048-px window round the moon / the sun + the bridge, at 1280 × 425 — 67 + 58 KB), graded by the
  variant, its foot dissolving into the 3D blocks. A wide screen shows its whole width and only its top rows (never stretched, never repeated).
- **THE STREETS BELOW are CODE** (220 m under the roof, a 46 m grid: a 32 m block + a 14 m street; a street runs right under the roof so
  the band below the near railing looks DOWN ITS LENGTH, the avenue crossing it): ~150 instanced BLOCKS (one draw: walls in three tones,
  windows lit warm / cyan / pink by night, dark panes by day, a roof each) · the GROUND (one quad: asphalt, kerbs, lane dashes, a street
  lamp's pool every 23 m by night) · the TRAFFIC (150 cars, one draw, **each car's place worked out in the VERTEX shader from the clock** —
  nothing on the CPU a frame; head + tail lights by night). The far city fades into the look's haze.
- **THE MOTHERSHIP** (P3's model, not an impostor: 2,688 triangles) hovers in the sky band over the roof's far end — a slow drift, its
  teal glow by night; its beam comes down onto the helipad.
- **THE BACKGROUND IS DRAWN APART at HALF the canvas's resolution** (its own target, shown as the scene's backdrop; `?bg=full` = the A/B):
  the sky + the blocks + the ground + the traffic never cost full-resolution pixels; edges, characters and marks keep the device's own.

### THE MOMENTS — each a function of the STATE (`look.js`; the rules unchanged; a refresh mid-moment lands on the same frame of it)
| wave | the engine's event | what the world does | read from |
| --- | --- | --- | --- |
| before 4 | the gate is shut | the WALKWAY stands UP (a drawbridge on the lower roof's edge); the lower roof is OUT OF PLAY — dim (by night dark), its lamps off | `S.gate` |
| **4** | THE WALKWAY opens | the bridge SLAMS DOWN (0.8 s, a small bounce), the lower roof lights up, its edge lamps switch on ONE AFTER THE OTHER from the walkway's mouth outward, the gate's lamps go cyan | `S.gate` · `S.walk` (the tick it opened): `walkwayK` · `walkwayLamps` · `lowerK` |
| **7** | THE CRASH (a 3 s warning, then the wreck) | the corner glows RED (danger: get out) while THE SCOUT SHIP STREAKS ACROSS THE SKYLINE from the far left of the sky band, growing, a green trail behind it; the hit = a FLASH + a SHORT SCREEN SHAKE (0.45 s; never with reduced motion); then the WRECK: its debris on its exact footprint, the scout's hull on it, GREEN ALIEN FIRE (the burst's own pool: white-hot → green → cyan, a dark puff — never orange), a green pool on the floor, the corner's railings gone, the 3rd beam point's ring | `S.crash` (the countdown): `crashFlight` · `S.wreck` (the tick it landed): `wreckAge` · `crashFlash` · `crashShake` |
| **8** | THE BLACKOUT (`S.dark`) | **NIGHT: the whole city's lights are CUT** — the skyline a dark shape under the moon, the windows + the street lamps off (the cars keep their own), the railings + the helipad dark. **DAY: THE MOTHERSHIP MOVES OVER THE SUN** — the roof falls into a deep shadow while the city stays in sunlight. Both: **a FLASHLIGHT CONE a trooper** (where it faces) and **the aliens' GREEN GLOW on the floor is what you see coming**. Back for the breather | `S.dark`: `darkOn` |
| **10** | THE OVERLORD | THE HELIPAD LIGHTS UP as the wave begins — its ring of lamps running, its pool bright — at FULL BLAZE while it lands, lit while it lives | `S.lo` · `S.boss` + its state: `padState` |
The eases (the blackout's fade, the pad) START AT THEIR TARGET on the first frame / a jump — a refresh shows the state as it is.
P6 builds the crash + the wreck; the fire / the sparks get their final polish in P7.

### THE GAME's VIEW (`view3d.js` — the gray box's interface, so the lab swaps one for the other: `?view=2d`)
- **THE CAMERA STAYS AT 50°** (30° field of view). **P7 — THE CAMERA RULE (the owner: "characters must be big enough to FEEL on an
  upright iPhone" — P6's whole-roof camera, the trooper ~42 pt, was too far): IT FOLLOWS THE OWN TROOPER, CLOSE** (`CAM` · `fitCam` ·
  `followCam`):
  - **the trooper stands 72 pt tall** on an upright phone (`CAM.tall`; the lab's `?tall=N`, 42 … 120) — 1.7 × P6's; a walker ~54 pt, a
    brute ~100, the overlord ~215. On a 390 pt phone the picture is ~6.4 m of the roof's 10 m wide and nearly its whole length deep: the
    camera pans SIDEWAYS with the trooper and barely up or down;
  - the trooper sits a little under the middle of the screen (`CAM.own`: more of the roof AHEAD of it than behind);
  - the camera GLIDES after the DRAWN own trooper (`CAM.follow` = 7 a second: the trooper answers at once, the camera follows it) and
    stops at its limits — the far railing never lower than its line (the skyline band keeps its place beyond it, at a FIXED height: the
    picture never stretches as the camera moves), the near edge never higher than its own (the streets below stay a band), a side railing
    just inside the picture (`CAM.sideM`);
  - a watcher / a trooper that is out follows the middle of those still in the run; a wide screen (a desk) sees the whole width and does
    not pan; a phone held sideways sizes the trooper for a 560 pt screen at least (48 pt);
  - **`?cam=roof` = P6's camera, as it was** (fixed on the whole roof: the far railing a quarter down the screen, the near one three
    quarters down, the trooper ≈ 42 pt) — the A/B.
  *(Named: the skyline band rides the far railing's line, so it moves with the railing as the camera does — a painted backdrop right
  behind the roof, not a far horizon; with the camera this close it moves only a little. The gun's reach (200 – 260 pt) is wider than a
  phone's picture (±115 pt): an alien at the far side can be shot before it is seen — the beam / the slug shows where.)*
- **THE CAST from the state:** the troopers + the three alien kinds through P3's `createKind` (one instanced draw a kind; an alien keeps
  ITS instance for its whole life — a free list a kind — so its clip never jumps); the clip by its state (the walker's swipe, the
  swarmer's crouch + lunge in code, the brute's aim + stomp, the trooper's aim-while-moving, down + the revive by its progress); a hit =
  a short flash (never a white statue under a beam); a death = THE GREEN BURST where it stood; THE OVERLORD by `bosses.js` (its landing
  from the state's own countdown). A model that has not loaded yet = a plain green mark: the run is playable from the first frame.
- **THE MARKS — ONE instanced mesh INSIDE the 3D picture** (`createMarkPool`: a ring · a disc · an arc · a line · a fan · a dashed ring ·
  a rectangle, by a shape number in the shader; premultiplied, each mark choosing how additive it is): the troopers' rings (the player's
  colour; DOWNED red; away dashed), the health arcs, the shield, every TELEGRAPH in red (the walker's ring, the swarmer's lunge line, THE
  BRUTE'S WARNING + its blast circle, the stomp, the overlord's landing + SLAM, the CAST in green), the crash's corner, the slugs, the
  beams, the shotgun's cone, the blasts, the zaps, the turret + the drones (plain marks: their look is P7's), the own lock + its aim
  line, a brute's health, the aliens' green glow. **Nothing over the canvas changes in a wave's frame** (FREEFALL's GL-HUD lesson): the
  stick is two page elements moved by transform on a touch, the countdown one digit set when it changes.
- **BASIC JUICE (P7 — `JUICE`; view only, zero garbage; `?juice=0` = off):** **THE HIT's SHAKE** — a hit on the own trooper, a brute's
  blast going off, the overlord's SLAM + its landing add to one charge that shakes the camera and dies in under half a second (never with
  reduced motion; the crash's own shake is the world's) · **THE HURT EDGE** — the screen's edge flashes red on a hit and stays, pulsing,
  while the own trooper is under a third of its health (ONE quad in the picture, drawn only then — red = danger only) · **THE MUZZLE
  FLASH** — every gun, on the tick it fires · **HIT SPARKS** — two quick sprites off a body that is hit (the burst's own pool; at most 6
  hits a frame) · **A KILL's RING** — a white ring growing out where an alien fell (0.2 s). Sound + the characters' own polish: P8 / P9.
- **THE PASSES:** the glow (layer 1 at half size, blurred at a quarter — tier 2, by night) · the background (half size) · the picture ·
  the glow added back. **THE BLOOM PASS DRAWS TWINS** (HIGH RISE's LAG RULE 2): nothing is drawn to the screen AND into a target with one
  material — the glow mesh, the marks and the burst each have a twin for the glow pass (one material in both was re-keyed by three.js at
  every switch: 4 MB of garbage a second). A body with no glow map (the trooper, the walker) has NO glow twin.
- **NO MSAA ON A SHARP SCREEN** (the site's 3D games' rule): `antialias` only under DPR 2 — a 2× / 3× phone's own pixels are the
  antialiasing (4× MSAA on top was the whole GPU cost of the busiest frame at 3×).
- **THE TIERS** (the match kit's `createTiers`, FREEFALL's way — they trim sharpness + the bloom, never the look): **2** = the device's
  sharpness (DPR ≤ 3) + the bloom by night · **1** = DPR ≤ 2, no bloom · **0** = DPR ≤ 1.5, half the particle pool. `?tier=N` pins.
- **THE FILES** (`look.js#firstFiles` · `LATER_FILES`): before its first wave a match needs the trooper, the walker, the swarmer, the
  mothership, the burst, the concrete and ONE look's skyline (678 KB — the cartridge's `preload` when the game is one: ≤ 1.5 MB); the
  brute (wave 5), the scout (7) and the overlord (10) load behind the run.
- **ZERO GARBAGE IN A FRAME** (source + the browser's sampler): `draw`, `placeAliens`, the marks, the world's `frame` / `torch` / `beam`
  write numbers into typed arrays + uniforms made once.

## THE SOUND (P8 — `sound-data.js` · `sounds.js` · `sfx.js` · `cues.js`; the lab's hooks: `lab.js`)
The owner's 22 ElevenLabs picks (paid plan; `audio/lightsout/CREDITS.md`; the 23rd, the dash, waits for the dash). VIEW ONLY: it reads the drawn world and never touches the rules. A run never waits for a file; no Web Audio = a silent run.
- **THE BAKE** (`python -P -E scripts/build-lightsout-sounds.py`, deterministic; the WAVs stay outside git): mono MP3 80 kbps, 371 KB in all (`game-budget.json` `soundsKb` 450, `soundsDecodedMb` 8), every file at ONE
  loudness as a phone's speaker plays it, the silent lead-in cut, long tails faded. So a sound's `gain` IS its place in the mix. A FILE is changed only by the bake, a LEVEL only in `sounds.js`.
- **THE CUES** (`cues.js`, pure): once a drawn frame, after `view.draw`, on the same world. A moment is named (kind, who, tick): a rollback that brings it back, or moves it, stays silent; a refresh / a jump over 12 ticks LEARNS the
  state in silence. The one double left: a guess wrong by more than a whole reload (about 1 shot in 700 in the test runs).
- **THE PLAYER** (`sfx.js`): the site's own engine (`js/audio/engine.js`: the first touch unlocks, the Effects volume, muted = nothing runs, the leave cut); 10 ordinary voices + 4 in FRONT (round the duck) + a loop a seat; a soft limiter + a ceiling (−1.4 dBFS).
  SOUND ON / OFF: the lab's lobby + in a run (kept on the phone; `?sound=0|1` for one visit).

| sound | when | gain dB | at once | gap ms | ducks the rest |
| --- | --- | --- | --- | --- | --- |
| `railgun` | each shot | −12 | 3 | 60 | — |
| `shotgun` | each shot | −11 | 3 | 60 | — |
| `laser` | a seamless loop while the beam is on | −12 | 4 (one a seat) | — | — |
| `minigun` | its spin-up once, then the loop; let go = a clean stop | −13 | 4 (one a seat) | — | — |
| `alien-hit` | an alien loses health (the nearest of the frame) | −17 | 3 | 70 | — |
| `alien-death` | a walker / a swarmer dies (the nearest) | −13 | 3 | 90 | — |
| `beam-drop` | a drop-in; THE OVERLORD's own = bigger | −13 | 2 | 250 | — |
| `overlord-cast` | its cast begins | −4 | 1 | 400 | — |
| `brute-death` | the brute dies | −6 | 2 | 200 | — |
| `brute-charge` | THE WARNING, 1 s: ends exactly as the blast starts | +2 | 2 · front | — | −12 dB, 0.85 s |
| `overlord-slam` | the ring fires (its wind-up is silent) | −1 | 1 · front | 300 | −12 dB, 0.7 s |
| `player-hurt` | you lose health | −1 | 2 · front | 250 | −11 dB, 0.35 s |
| `brute-blast` | the blast; softer = its stomp | −4 | 2 | 150 | — |
| `downed` | you go down | −5 | 2 · front | 300 | −6 dB, 0.7 s |
| `revive` | up again (SECOND WIND, LAST STAND too) | −5 | 2 | 300 | — |
| `wave-start` | the wave begins (0.7 s after a blackout) | −5 | 1 | 500 | — |
| `wave-clear` | the last alien is gone (not after THE OVERLORD) | −5 | 1 | 500 | — |
| `card-pick` | your card | −8 | 1 | 120 | — |
| `crash` | its hit lands on the picture's | −1 | 1 · front | 500 | −8 dB, 0.9 s |
| `blackout` | the lights go | −5 | 1 · front | 500 | −4 dB, 0.4 s |
| `run-over` | the run ends (0.7 s after the last fall) | −3 | 1 · front | 500 | −6 dB, 1.5 s |
| `overlord-beaten` | THE OVERLORD falls · CALL IT A NIGHT | −3 | 1 · front | 500 | −6 dB, 1.8 s |

A teammate's: a gun × 0.42, hurt × 0.32 (no duck), down / up × 0.6; farther away = softer, never under 0.45 (a brute's charge never under 0.85). At most two charges sound; a third only in the place of one that is not aimed at you.
- **THE NUMBERS** (offline renders of the real player; nobody here can HEAR it — only the owner's ears pass the mix): THE BUSIEST (wave 10, 64 aliens held, 4 troopers, every gadget): peak −2.6 dBFS, 17 voices at most; over the rest in a phone's band, median / worst: the charge +12.6 … 14.1 / +7.8, the slam +11.3 … 14.7 / +3.8, hurt +10.6 … 13.4 / +3.2;
  ~120 hits a second = 5 – 8 heard, ~23 deaths = 5. Your gun ~22 dB under a warning. When two or three warnings fall together they cover each other: the charge is the one put on top (it is the only one you can still act on).
- **Tests:** `tests/lightsout-sfx.test.mjs` (table, voice rule, player) · `tests/lightsout-cues.test.mjs` (every cue, rollback, refresh) · `tests/integration/lightsout-sfx.mjs` + `lightsout-sound.mjs` (a real browser; `--mix` = the mix by numbers, `--speed` = alone on the machine).

## THE LAB (`/lightsout-lab` — noindex, linked from nowhere, open)
- **P4 — IT PLAYS THE REAL RUN.** The start screen: **YOUR GUN** (RAILGUN / LASER — one tap, kept on this phone; it travels in the input
  log) · **PLAY SOLO** (a real network run alone: the server replays it and answers the board row it would write) · HOST A ROOM / JOIN ·
  **PRACTICE — THIS PHONE ONLY**: BOTS 0 – 3 · WAVE 1 – 12 · GOD ON / OFF · START PRACTICE = a LOCAL run (`lab-local.js`: the same `net.js` +
  lockstep + engine over a tree in the page's memory, the bots in the page — nothing leaves the phone, no database needed). In a run:
  the wave's own line as it begins, **THE OVERLORD's health bar**, **THE PICK's sheet** (3 cards, the 10 s timer, who is still picking;
  in OVERTIME + CALL IT A NIGHT with the vote's count), DOWN / DROPPED OUT banners; the end card: the wave reached, LIGHTS ON, MOST
  KILLS · MOST REVIVES · LAST STANDING, each seat's gun + kills, replay = live, the server's verdict + the board row it would write (or
  "A LAB RUN: never on THE BOARD"), "your stick: N turns a second" (the hold's measure).
- **P5 — THE CARD SHEET + YOUR BUILD:** three big cards (the category's placeholder icon · the NAME, a gadget's next level after it ·
  ONE plain line · the rarity as its colour AND its word — COMMON light · RARE cyan · EPIC violet, a word over a thin line, never a pill); the
  10 s timer, then WAITING FOR <name> once you picked (TAKE YOUR TIME solo); YOUR BUILD as short tags in the sheet (a stack ×n, a gadget its
  level, a resting gun mod dashed) and a BUILD button + strip only BETWEEN waves (it never covers the play); on a desk the sheet keeps a
  phone's width. The lab's bots play DECENT by default (`?botp=sharp|decent|first`). The real card art is a later Grok job.
- **P6 — IT PLAYS ON THE ROOFTOP:** the run screen is THE GAME's VIEW (`view3d.js`, loaded by itself BEHIND THE START SCREEN through THE SKEW
  WRAPPER — three.js from its CDN: the lobby never waits for it, a room at most 4 s; no WebGL 2, the CDN down or `?view=2d` = the gray box
  below, and the lab still plays). A new run closes the view of the one before it (its WebGL context released at once). The start screen has **THE LOOK — WHEN YOU
  HOST: AUTO · DAY · NIGHT** (kept on this phone; it goes into the seed of the matches you host — a joiner gets the room's). Switches:
  `?look=day|night|auto` + `?sky=0|1` (a host's) · `?tier=0|1|2` · `?bg=full` · `?fps=1` (**THE METER's LINE**, always on: fps · the 1 % low ·
  the draw calls now + the busiest · the tier · the sky — the number for a real iPhone) · `?hud=0` (nothing over the canvas in a wave: the
  A/B for the page's own words) · `?cut=N&back=M` (the line cut N s in, back M s later — SOLO NEVER WAITS). The NET panel gains `SOLO` and
  `VIEW` lines.
- **THE GRAY BOX** (`lab-view.js`): the two roofs + the gap + the walkway, the cover, the wreck (its corner glowing red first); every
  alien kind its own size + shape, a drop coming down its beam; **RED = where an attack is about to land** — the walker's ring, the
  swarmer's lunge line, THE BRUTE'S WARNING (the thin aim line, the blast's circle: faint while it follows, solid once it holds, the
  muzzle growing brighter), the stomp, the overlord's landing + SLAM rings, the CAST's flare; the laser's beam, the slugs; THE BLACKOUT
  (the floor goes dark, the aliens' glow + the rings + the shots are what is left). Nothing is made in a frame (a source test).
- **P4's switches:** `?wave=N` (jump to a wave, with the cards a run would hold by then) · `?god=1` · `?local=1` · `?bots=N` · `?gun=0|1` ·
  `?skill=-1` (the bots give up) — a wave jump / GOD is LOCAL BY FORCE and never on THE BOARD (the real rules refuse `meta.lab`; the
  server's judge answers `lab`).
- A plain 2D top-down canvas at 390 × 844 (circles + lines; THE COLOUR RULES: aliens one green family with glowing eyes, players CYAN ·
  BLUE · VIOLET · WHITE with a glowing ring, red = danger only, no gold). The picture is blended between the last two ticks (view only).
- **Controls (P7 — "THE FEEL RULE"):** THE STICK — floating (a thumb down anywhere in the lower two thirds), a 30 pt throw, it follows
  the thumb, full-analog (64 directions × 3 speeds); a tap on an alien (the top third, a second finger, or a quick touch that never
  moved — the nearest within ~60 pt) locks fire on it, a tap on empty floor lets go; auto-aim + auto-fire. Keys: WASD / arrows (eight
  ways, full speed). (The controller comes with the real controls later: `kit/gamepad.js` is a 4-way pad today.)
- **P7's switches (every old way, for the A/B on the owner's iPhone):** `?stick=s|m|l` (the throw: 30 · 45 · 60 pt) · `?stick=p6` (P6's
  stick) · `?dirs=16` (the old 16 directions, on / off) · `?accel=eased` (P2's own trooper: the thumb's direction now + an ease) ·
  `?face=aim` (P6's facing) · `?cam=roof` (P6's whole-roof camera) · `?tall=N` (the trooper's height, pt) · `?juice=0`. **P6's whole
  feel at once:** `?stick=p6&dirs=16&accel=eased&face=aim&cam=roof&juice=0`.
- **HOST A ROOM / JOIN** by a 5-letter code (real phones) · **ADD A BOT** / `?bots=N` (1 … 3; 4 with `&watch=1`): each bot = its own
  Firebase app + its own anonymous sign-in (kept in memory) + its own socket in a Web Worker (`lab-bot.worker.js`) — real round trips
  through the database, never a local shortcut.
- **THE NET PANEL** (the NET button — every line fits a 390 pt phone, checked by the E2E): `DELAY` · `ROLLBACK` (the window) · `PREDICT` ·
  `TICK` (the picture's · the confirmed · the clock's) · **`FREEZES`** (a minute, the longest) · **`ROLLBACKS`** (a minute, the deepest,
  p95 depth) · **`RE-RUN`** (what a rollback cost here: average, worst, + the whole window at the alien cap on THIS device) · **`FIXES`**
  (corrections drawn: eased · snapped · the own trooper's) · **`WAITS`** (own ack · remote · throttled; the longest; how many ≥ 250 ms;
  which seat held) · **`THUMB`** (thumb → the drawn own trooper moves, p50 / p95, measured on this device) · the round trip (a chunk's
  write → seen here, on the server's clock: p50 / p95) · the own ack + this phone's late timers · hashes OK / MISMATCH · writes a second ·
  bytes a minute + MB an hour (the socket's real frames — `wsmeter.js`, + 24 bytes a frame, an estimate) · who is idle · the replay's
  verdict · **one line for EVERY OTHER SEAT** (a real device or a bot: its chunks' round trip p50 / p95 as seen here + how often it held
  the room; a bot adds its own freezes + rollbacks).
- **A REAL SECOND DEVICE** (P2): the room shows its JOIN LINK (`/lightsout-lab?join=CODE` — a laptop, a PC browser, a friend's phone;
  keys = WASD / arrows). Each device's panel shows its own numbers + every other seat's line. (No numbers travel between devices: the
  database holds the input log and nothing else.)
- **Switches:** `?delay=N` (1 … 8 — THIS phone's own, and its bots'; the join link carries it) · **`?predict=0`** (the instant own trooper
  off) · **`?rollback=0`** (plain lockstep = P1) / `?rollback=N` (another window, ≤ 40) · **`?spike=N`** (N in 1,000 chunk writes of this
  phone — and of each of its bots, on its own seed — HANG 150 … 600 ms; everything sent meanwhile queues behind it, in order: rollback's
  proof on demand) · `?desync=1` (bends THIS phone's world 10 s in → the alarm) · `?drop=N` (seat N's bot vanishes 10 s in → set aside after the 8 s give-up;
  `&back=12` → it returns 12 s later → woken) · `?drop=me` (this phone goes silent) · `?auto=1` (this phone's player = the bot brain) ·
  `?watch=1` · `?seed=N` · `?skill=0|1|2` · `?mins=M` (a measured session: runs follow each other, the totals in `window.__lo.result`;
  at its time every bot GIVES UP — walks into the aliens — so the last run ends in seconds and is verified whole).
- **The old way, to feel the difference:** `/lightsout-lab?predict=0&rollback=0&delay=4`.
- At a run's end: REPLAY ON THIS PHONE = LIVE ✓ (the tree read back and replayed in the page) + THE SERVER'S REPLAY (the verdict of
  `/api/report`). BACK TO THE LAB removes the host's match.

## THE PROOFS (what is tested, where)
| what | where |
| --- | --- |
| 2,000 seeds: a second engine fed only the recorded bytes ends on the same hash (checked every 10 ticks) — P4: up to 2.5 minutes a seed, two in three starting at a later wave (the lab's switch), so THE WALKWAY, THE CRASH, THE BLACKOUT, THE OVERLORD and OVERTIME are all inside | `tests/lightsout-seeds-1…4.test.mjs` (`tests/fixtures/lightsout-seeds.mjs`) |
| Node (V8) = Chromium = WebKit (JavaScriptCore) ON THE NEW RULES: 400 seeds' tick · wave · hash + three recorded logs replayed in the page (a 30:00 run, a short one, a real run that beat THE OVERLORD) + 60 rollback seeds | `tests/integration/lightsout-cross.mjs` |
| **P7 — THE INPUT BYTE + THE FULL-ANALOG MOVE**: every byte's move + half (the two bands, KEEP, the guess never carries a half); the 64 directions an integer table, mirrored, every 4th = one of the 16; each of the 64 × 3 speeds walks its own step; the 16-direction way walks as P4's did; instant start + stop; a half keeps the move of the tick before; a seat set aside does not walk on; the scratch copy = the world through 400 mixed bytes; `tmv` is in the hash | `tests/lightsout-engine.test.mjs` (2 tests) |
| **P7 — THE THUMB'S INTEGRAL** (a thumb played at 30 · 60 · 120 fps with jittering frames, delay 1 · 2 · 4, against the real engine): the drawn own trooper moves the frame after the thumb, a frame's walk a frame (never a jump, never a stall), leads the world, STOPS DEAD when the thumb lifts, never steps back; the world arrives there (≤ a third of a step); the walk = the thumb's exact direction (9 angles, within 1.2°) and speed (half a throw = half as far); a reversal turns it the next frame; into the crates it never enters cover; a late frame loses nothing; a long gap walked nothing; the carry is capped + leaks; zero garbage (source) | `tests/lightsout-feel.test.mjs` (3 tests) |
| **P7 — a TURN is 4 of the 64; a KEEP byte walks on; an analog thumb's wander is not a turn** (THE HOLD + THE COPYCAT read the moves as the engine does) | `tests/lightsout-server.test.mjs` |
| **P7 — in Chromium at 390 × 844 @3, a REAL thumb (CDP touches), LOCAL runs**: THE STICK (floating, a 60 pt ring + a dot, the dead zone, 15 pt = 44 %, 30 pt = full, its base slides after a 130 pt drag, a 60 pt flick back = full speed the other way, gone when the thumb lifts, the top third is the tap's); the move (the drawn trooper turns with the flick, STOPS DEAD — 0.00 pt in the next 23 frames — and the world arrives 0.28 pt off; full speed in its first 5 frames; thumb → drawn move p95 18 ms); FULL-ANALOG (a thumb at 31° walks at 30.95°, `?dirs=16` at 22.5°); FACING (running west: the body west, the gun on its target, a twist, `runShoot`; away from the target: backwards; standing: the whole body; `?face=aim` = P6's); THE CAMERA (72 pt, follows east to its limit, `?cam=roof` 37 pt, `?tall=96`); JUICE (a hit shakes + the edge flashes; `?juice=0` = none); P6's whole feel still plays; 402 · 430 · 1440 × 900 · sideways | `tests/integration/lightsout-lab.mjs --only=p7` (71 checks) |
| **P6 — SOLO NEVER WAITS ON THE NETWORK**: the line CUT for most of a solo run on the in-memory database (plain · rollback) → the world on the clock in every frame, 0 freezes, 0 waits; the log lands when the line is back; the replay = live · one write a second · a refresh with no hole · a room of two still waits for its acks | `tests/lightsout-net.test.mjs` (3 tests) |
| **P6 — … in Chromium on the emulators**: a real solo run with 30 % of its writes hung, then with the line cut 14 s → 0 freezes, ~1 write a second, the phone's + the server's replay = live | `tests/integration/lightsout-lab.mjs --only=solo` (12 checks) |
| **P6 — THE WORLD**: THE LOOK RIDES IN THE SEED (4,000 seeds: the same sky from the same seed, every sky comes up, a host's pick written in once, the roof contrasts); EVERY MOMENT from the state on the real engine (the walkway's slide + lamps + a refresh mid-slide, the crash's flight / flash / shake, the blackout, the pad's three states); A VIEW ONLY (source); ZERO GARBAGE as source; the files = the packer's, the first wave under 1.5 MB, the credits | `tests/lightsout-world.test.mjs` (7 tests) |
| **P6 — … in Chromium at 390 × 844 @3**: the early pictures (day + night × both variants, the cast + a wave); THE MOMENTS on real local runs by day + by night (wave 3 shut → 4 the slam → open; 7 the flight → the hit → the wreck; 8 the blackout: dark + four flashlights, the city cut by night / in the sun by day; 10 the landing → the pad stays lit); a REFRESH mid-moment draws the same; the same seed = the same sky on two phones; 402 · 430 · 1440 × 900 · sideways | `tests/integration/lightsout-lab.mjs --only=p6early,p6moments,p6refresh,p6sizes` |
| **P6 — SPEED**: the busiest frames (64 aliens — walkers, swarmers, 7 brutes, THE OVERLORD — + 4 troopers with every gadget at level 3) at a 4× CPU throttle, by day + by night as waves 4 / 7 / 8 / 10 look, the three tiers, the background's A/B; the busiest frame's draw calls; the allocation sampler | `tests/integration/lightsout-lab.mjs --only=p6bench` |
| **P5 — THE DECK: every card its own seeded test** (its effect, its rest with another gun, its cap) · THE DEAL (seeded, 3 different, never a card it can't hold, the odds rising, a held gadget as EPIC) · THE CAPS · the gun swap keeps the stat cards · the gadgets fire by themselves · every card is in the hash · a card run replays · ZERO GARBAGE with every gadget at level 3 + every effect on four troopers | `tests/lightsout-deck.test.mjs` (14 tests) |
| the engine: pure, integers, the byte, the hash, zero garbage — **and (P4) a seeded test for EVERY rule**: the rooftop, the lock-on, the two guns (the same damage a second), the railgun's pierce, the laser, LINE OF SIGHT, the cards + THE PICK, the arrivals (beams, order, counts by players, the 64 cap), the walker's swipe + touch, the swarmer's packs + lunge, THE BRUTE'S WARNING + stomp, THE OVERLORD (land · SLAM · CAST · half health · LIGHTS ON), THE CRASH + THE BLACKOUT, a wave ends when cleared, down + revive, the second wind, THE DROP-OUT RULE, the score + the awards + CALL IT A NIGHT + THE CEILING, OVERTIME, the lab's switches | `tests/lightsout-engine.test.mjs` (27 tests — P5: the brute walks between blasts, an alien keeps its trooper, THE STATE STAYS A FAST OBJECT, the zero-garbage list walks every function a tick reaches) |
| the lockstep's STALL · IDLE · WAKE rules; a recorded log replayed = the live result; whole matches of the real `net.js` on the in-memory database (the stall, own-ack, the delay, idle = the same tick everywhere, a refresh, a late join, the desync alarm, the seats) | `tests/lightsout-net.test.mjs` |
| the server half (pure) + its wiring — **P4: THE BOARD's verdict (solo / team, the row it would write, lab + unfinished = never), A SEAT IS NOT A PLAY, THE COPYCAT, THE HOLD** | `tests/lightsout-server.test.mjs` |
| the lab page as source — P4: the gun + the pick travel as bytes, PRACTICE is local (no database import), a switch never leaves the phone, the view's draw makes nothing in a frame | `tests/lightsout-lab.test.mjs` |
| **P4 — THE DROP-OUT RULE on the in-memory database (plain · rollback): a phone vanishes → the room waits 8 s → ONE marker → its trooper is away (standing, protected); a 5 s hang is never marked; a 12 s refresh is woken through the log; only the lockstep can say AWAY (a chunk's 255 = STOP)** | `tests/lightsout-net.test.mjs` |
| **P4 — the lab in Chromium at 390 × 844 (LOCAL runs): the gun pick by real taps (kept, through the log), THE PICK's sheet by a real tap, THE CRASH · THE BLACKOUT · THE OVERLORD's bar · LIGHTS ON with four local phones in step, the end card (the awards, replay = live, a lab run never counts)** | `tests/integration/lightsout-lab.mjs --only=p4` (30 checks) |
| **P5 — THE CARD SHEET at 390 · 402 · 430 · 1440 (each card whole on screen: the icon, the name ≥ 14 px, ONE plain line ≥ 15 px, nothing cut; the rarity a colour AND its word; the timer → WAITING FOR BLUE; TAKE YOUR TIME solo; YOUR BUILD on the sheet + its strip only between waves); the gadgets drawn · `p5bench`: 60 fps with every gadget at level 3 on four troopers at 64 aliens (4× CPU), the deepest rollback with + without them** | `tests/integration/lightsout-lab.mjs --only=p5,p5bench` |
| **P2 — rollback = plain lockstep on the final hash + the hash log: 2,000 seeds × whole runs heard late (0 … 3 ticks, spikes of 4 … window + 12), delay 1 / 2 / 3; + 60 seeds at windows 3 · 10 · 40; the picture never past the window; 1 seed in 10 against a full re-run after every predict** | `tests/lightsout-rollback-1…4.test.mjs` (`tests/fixtures/lightsout-rollback.mjs`) |
| **P2 — the picture's guesses, a wrong guess rolled back, the window cap → the stall, snapshots + predict zero-garbage (source + run time), the confirmed world never sees the picture; the instant own trooper never writes the world + the world arrives there; the ease; the re-run's cost** | `tests/lightsout-feel.test.mjs` |
| **P2 — on the in-memory database, BOTH ways (plain · rollback): idle, a refresh, a wake, a late join, a whole run, the desync alarm; + rollback covers a 450 ms hang (the own-ack gate still holds), a 2 s hang freezes past the window, THE WAIT CLASSES (own ack · remote · throttled), the spike switch (seeded), a phone's own delay 1** | `tests/lightsout-net.test.mjs` |
| the rules of every `lo` path (own seat only, once, the idle marker's limits, the host's removal) | `tests/integration/rules.test.mjs` "LIGHTS OUT lo: …" (9 cases) |
| `/api/report { lo }` with a real token: the replay = the live run, nothing written, THE CEILING's time | `tests/integration/server.test.mjs` "LIGHTS OUT — THE SERVER REPLAY" |
| the lab on the emulators: real sockets, a bot a worker — run · desync · drop · wake · away · refresh · delay · phone (rollback ON in all of them) + **P2: feel** (a real player on the keys: the drawn trooper answers the next frame, before the world's; `?predict=0` = the old way) · **rollback** (`?spike=40`, off vs on: the same hangs freeze the one, are rolled back in the other; both exact, the server's replay too; delay 1) · **bench** (the deepest rollback at the alien cap under a 4× CPU throttle) · a real second device's seat line | `tests/integration/lightsout-lab.mjs` |
| measured sessions (the emulators, or the real database with `--live` + `LIVE=1`) | `tests/integration/lightsout-measure.mjs` |
| **P3 — the packed files = the packer's (sha256), each under its budget; no raw clip ships (no Mixamo / FBX file, no glTF animation); THE CAST's clips + speeds, THE SWARMER NEVER STANDS UP, deaths ≤ 1 s, the revive = 3 s; real sizes; a view only; ZERO GARBAGE as source; the page unlisted** | `tests/lightsout-models.test.mjs` |
| **P3 — in Chromium at 390 × 844 @3: every model + clip, the panel at 390, the 4× stress measure (fps + the busiest frame's draw calls), the allocation sampler; `--measure` · `--shots`** | `tests/integration/lightsout-models.mjs` |
| **P3 — the packer twice → byte-identical, = the committed files** | `tests/integration/lightsout-packer.mjs` |

## THE NUMBERS — P7, FEEL (Dec 3 2026 — the Beelink, Chromium on its GPU, 390 × 844 @3, a REAL thumb by CDP touches; the pass log: `docs/games/passes/lightsout-p7.md`)
| what | measured | P6's way (the same check with its switch) |
| --- | --- | --- |
| THE STICK: a 15 pt drag · a 30 pt drag | 44 % · 100 % of full speed | on / off past 10 pt |
| dragged 130 pt, then a 60 pt flick back | full speed the OTHER way (its base slid along to 300) | still running forwards (the base stays at 200: the thumb is 70 pt past it) |
| thumb → the drawn own trooper moves | p50 17 ms · p95 18 ms (a frame = 16.7 ms) | p50 13 · p95 16 ms (P2's number — the same frame) |
| its first 5 frames | 10.0 pt — a full-speed walk (10 pt): no ramp | a jump of up to a step, then eased |
| the thumb lifts → the drawn own trooper | **0.00 pt in the next 23 frames; the world arrives 0.28 pt from it** | slid back up to a step (6 pt) over 150 ms |
| a thumb held at 31° walks at | **30.95°** (two of the 64 mixed) | 22.51° (`?dirs=16`: the nearest of the 16) |
| the trooper's height on screen | **72 pt** at 390 × 844 · 75 at 402 · 80 at 430 · 77 at 1440 × 900 · 48 sideways | 37 – 42 pt (`?cam=roof`) |
| FACING, running west with its target north-east | the body − 90° (west), the gun on the target, a − 104° twist, `runShoot`; away from it: backwards (`runBack`) | the whole body on the target, a strafe clip (`?face=aim`) |
- **The unit proof** (`tests/lightsout-feel.test.mjs`: a thumb played against the real engine at 30 · 60 · 120 fps, frame times jittering
  ± 3 … 10 ms, delay 1 · 2 · 4): never a step back; stopped dead within 1.5 sub-units a frame of jitter; the world within a third of a
  step of where it was drawn; the walked direction within 1.2° of the thumb's over 9 angles (the 64 alone: up to 2.8°; the 16: 11.25°);
  half a throw walks half as far (20.0 of 20 steps ± 0.6).
- **What it costs:** nothing a frame can see — the thumb's count is four floats; the twist is one float an instance for the four
  troopers; the hurt edge is one quad drawn only while it shows; the camera's follow is a few multiplies. The speed table: below.
- **THE DIFFICULTY:** "THE SIM" — P7's table.
- **THE SPEED with the camera that follows** (`--only=p6bench`, as P6's table below): 60.0 fps in every case, 0 late frames, a frame's work
  p50 1.8 – 2.3 / p95 2.6 – 4.1 ms, the busiest frame 31 draw calls, 0.48 KB of objects a second from the lightsout code; the deepest
  rollback 1.77 ms (every gadget on all four: 3.84).
- **NOT PROVEN:** the owner's iPhone (the feel itself); the difficulty for real players.

## THE NUMBERS — P6 (Dec 3 2026 — the Beelink, Chromium ON ITS GPU; the pass log: `docs/games/passes/lightsout-p6.md`)
**THE FPS TABLE** — `lightsout-lab.mjs --only=p6bench`: 390 × 844 @3 under a 4× CPU throttle, the real tick rate (20 a second), the busiest
frames: 64 aliens (walkers, swarmers, 7 brutes, THE OVERLORD at wave 10) + 4 troopers with EVERY gadget at level 3 (`lab-bench.js`), each
scenario held by the bench (the walkway open; the wreck burning from 7; the blackout at 8; the overlord + the lit pad at 10).
| look · tier | wave 4 | wave 7 | wave 8 (THE BLACKOUT) | wave 10 (THE OVERLORD) | a frame's work p50 / p95 | draw calls (the busiest frame) | triangles |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **NIGHT · tier 2** (3×, the bloom) | 60.0 | 60.0 | 60.0 | 60.0 | 2.1 – 2.4 / 3.1 – 4.3 ms | 27 · 29 · 29 · **31** | 286k – 322k |
| **DAY · tier 2** (3×) | 60.0 | 60.0 | 60.0 | 60.0 | 1.8 – 2.0 / 2.5 – 3.8 ms | 18 · 19 · 19 · 20 | 195k – 212k |
| NIGHT · tier 1 (2×, no bloom) | | | 60.0 | 60.0 | 2.0 / 3.7 ms | 19 · 20 | 200k – 212k |
| NIGHT · tier 0 (1.5×) | | | 60.0 | 60.0 | 1.9 / 3.2 ms | 19 · 20 | 200k – 212k |
| NIGHT · tier 2 · the background at FULL resolution (the A/B) | | | 60.0 | 60.0 | 2.2 / 4.2 ms | 28 · 30 | 295k – 322k |
**Late frames: 0 in every case** (0 of ~370 a case). **The busiest frame = 31 draw calls** (night, wave 10: the glow pass 9 · the two blurs · the
background 4 · the picture 15 · the glow added back; the line in the test: 40 — P3's). **ZERO GARBAGE (the sampler, the busiest night
scene):** the lightsout code makes **0.11 KB of objects a second** (the line: 2); everything on the page 1.0 MB/s — Chromium boxing numbers
at call boundaries (Safari never does) — down from 4.1 MB/s: three.js was re-keying every lit material twice a frame (the lights were on
layer 0 only: the glow + the background pass saw none) and three more twice (one material drawn to the screen AND into the glow's target).
- **WHAT COST MOST, AND IN WHICH ORDER IT WAS FOUND** (the prompt: "name what costs most and fix that first"): the first measure read
  ~42 fps at 3× by day AND by night. `--only=p6diag` switches each part of the picture off in turn: an EMPTY scene (2 draw calls) still
  read 48 — **the E2E was drawing WebGL in SOFTWARE** (headless Chromium without the GPU flags the models lab's check launches with). On
  the GPU: 60.0 with everything on. Fixed on the way, each real for a phone: **NO MSAA ON A SHARP SCREEN** (4× MSAA at 3× was asked
  for) · **THE BLOOM PASS DRAWS TWINS** + **THE LIGHTS ON EVERY LAYER** (three.js's 4 MB/s) · no glow twin for a body with no glow map
  (the walkers' 65k triangles a frame out of the glow pass: 386k → 295k) · the flashlights' maths only in the blackout.
- **THE OWNER's iPHONE** is the real proof: `/lightsout-lab?fps=1` shows the meter's line (fps · the 1 % low · the draw calls · the tier ·
  the sky) through a run; `&tier=1` / `&bg=full` / `&hud=0` are the A/Bs.
- **SOLO** (the emulators): "SOLO RUNS ON THE PHONE" above. **THE FILES:** the two skylines 67 + 58 KB; the first wave's download 678 KB
  (the line 750; the cartridge's 1.5 MB); every packed file 1,595 KB (the line 1,750); the view's module graph 14 modules / 305 KB (the
  line 16 / 350).

## THE NUMBERS — P5 (Dec 3 2026 — the Beelink; the pass log: `docs/games/passes/lightsout-p5.md`)
- **THE HEAVIEST BUILD** (`lab-bench.js#HEAVY_BUILD` — every gadget at level 3 + bounces, arcs, blasts, the burn, the split beam on all
  FOUR troopers, the pool kept full of tough aliens), Chromium on a 4× throttled CPU, one tick EVERY frame (three times the real rate) +
  the view's whole draw: **59.9 fps** — a frame's whole work p50 1.4 / p95 2.0 ms (no card at all: 1.8); late frames 0 of 362 (no card: 4
  of 356 — the headless browser's own; the whole lab E2E's final run). The blasts are drawn as RINGS: big see-through discs cost the software raster (20 late frames of
  342 before).
- **THE DEEPEST ROLLBACK** (30 ticks re-run, 4× CPU): 1.67 ms (the P2 line: 2 — P4: 1.7) · with the heaviest build on all four 3.62 ms
  (worst batch 4.26; the line: a quarter of a frame, 4). What it took: the state back to a FAST object (2× — see "THE DECK"), one
  line-of-sight test for the nearest (it is nearly always in sight), the black hole's straight pull every other tick, SHOCKWAVE's reach
  without sight, the split beam a plain hit.
- **THE ENGINE IN NODE** (1×, the bench's 30 ticks at the cap): 0.32 ms plain · 0.67 ms the heaviest build (P4: 0.27 – 0.32).

## THE NUMBERS — P4 (Dec 3 2026 — the Beelink; the pass log: `docs/games/passes/lightsout-p4.md`)
### THE RULES' COST (the engine got heavier — a full pool of four kinds, line of sight, the push-apart — and stays a small part of a frame)
| | P3's engine | P4's |
| --- | --- | --- |
| one tick at a full pool (64 aliens, 4 troopers firing), Node | ~3 µs | **10 µs** |
| a snapshot (a rollback makes one a tick) | ~3 µs (68 array copies) | **0.9 µs** (ONE block) |
| THE DEEPEST ROLLBACK — the whole 30-tick window re-run at the cap, Node | 0.12 ms | **0.31 ms** |
| … in Chromium at a 4× CPU throttle (the E2E's `bench`; the line: < 2 ms) | 0.63 ms | **1.70 ms** (40 ticks: 2.0 ms) |
| THE CEILING's replay (30:00, 4 players, 72,000 chunks + 14,400 hashes, a 1.3 MB tree) — on the emulators | 34 ms · read + replay 84 ms | **143 ms · read + replay 190 ms** (the function's limit: 15,000 ms) |
A 60 fps frame is 16.7 ms: the deepest rollback is a tenth of it on a phone-class CPU.

### THE SIM — the table is in "THE SIM" above (2,000 runs: THE OVERLORD beaten at 9:37 solo … 10:08 with four; nothing stuck, nothing at THE CEILING).

### THE MODELS (the two bosses re-packed at the full delivered mesh — the other five files are byte-identical to P3's)
| file | packed (P3 → P4) | triangles (P3 → P4) | vertices (P3 → P4) |
| --- | --- | --- | --- |
| brute | 215 → **310 KB** | 3,200 → **7,643** (all delivered) | 3,314 → 6,225 |
| overlord | 310 → **437 KB** | 6,000 → **14,503** (all delivered) | 11,553 → 19,381 |
| **all seven** | 1.13 → **1.34 MB** | | |
The budget lines (`tests/integration/game-budget.json` "lightsout"): brute 245 → 345 KB · overlord 350 → 480 KB (still under the owner's
~0.5 MB a character) · `assetsKb` 1300 → 1530. `models.js#MODELS_REV` = 2.

**THE COUNT SWEEP** (`lightsout-models.mjs --sweep`: the stress scene by night, tier 2, Chromium headless on the Beelink's real GPU, 4× CPU,
390 × 844 @3, 20 s a row; other work was running on the box):
| aliens | fps | 1 % low | draw calls (busiest) | triangles |
| --- | --- | --- | --- | --- |
| 64 (38 walkers + 26 swarmers) | 60.0 | 59.2 | 32 | 349k |
| 80 | 59.6 | 59.5 | 32 | 405k |
| 96 | 59.1 · re-runs 60.0 · 59.9 | 20.0 · re-runs 59.5 · 59.5 | 32 | 460k |
| 112 | 59.8 | 59.5 | 32 | 515k |
| 128 (77 + 51) | 60.0 · re-runs 60.0 · 60.0 | 59.2 · re-runs 59.5 · 59.2 | 32 | 570k |
- **WHERE IT BREAKS: nowhere up to 128 on the Beelink.** The first run's 96 row was ONE hitch (112 + 128 in the same run were clean, two
  re-runs of 96 were clean). The draw calls never change with the count (32 by night, 16 by day).
- **NOT PROVEN:** the owner's iPhone (its GPU): `/lightsout-models?stress=1&night=1&count=128` shows its own panel.
- The default scene (64) after the re-pack: day 60.0 fps (1 % low 57.5 at 1×, 59.5 at 4×), night 60.0 / 59.8 (57.8 / 59.5); the triangles
  162k → 175k by day, 323k → 349k by night (the bosses' extra 12,946, twice by night) — nothing measurable.

**THE LOOK** (the owner's shots: `Downloads\NEON\lightsout\shots\{brute,overlord}-repack-{before,after}-{day,night}.png`):
- **THE OVERLORD: fixed** — the eye, the chest, the robe and the cape are whole (P3's collapse had folded the eye and opened shards).
- **THE BRUTE: whole, still rough in the AIM close-up** — from the front and at game size nothing is missing; in `?view=brute` the
  shoulder → cannon is a stretched trunk and the collar a wrinkled mass (the rig's skin stretch in the hand-set pose), and the skull keeps
  a one-pixel hairline (the delivery's unwelded seam). A re-pack cannot fix those: a re-rig or a new model would.

## THE NUMBERS — P2, NET FEEL (Dec 2 2026 — the real database, from the Beelink; the pass log: `docs/games/passes/lightsout-p2.md`)
**What is measured, and where.** `lightsout-measure.mjs --live`: N bots — each its own anonymous connection in a worker of a headless
Chromium, the page only watches — on THE REAL DATABASE, from the Beelink (wired, 1 Gbps). Sessions that are compared ran SIDE BY SIDE (the
same minutes on the same line). 25 sessions measured to their end, ~3.4 hours of matches: **0 desyncs, every replay = its live run, in every one** (2 more
never ended — a stuck run, the pass log's FOUND ON THE WAY — and were not read). The line:
round trip p50 65–70 / p95 85–95 ms · own ack p50 55–60 / p95 70–80 ms (the owner's iPhone on home Wi-Fi: 75 / 95 · 60 / 75).

### THE LINE's HANGS (what broke P1's stall line)
About **1.3 to 2.4 times a minute, EVERY seat's slot is late at once for about a second** (a hang's length: p50 1.0–1.2 s, the longest
1.6 s). Not a seat (a quarter of a second in, every playing seat's slot is still missing: 24 of 25 hangs in the control), not a bot's
timer (late timers: 0 in every session), not the measurement itself (ONE session alone — the control — shows them like nine side by
side: 1.32 a minute), not the path's latency (a 3-minute ping beside it: 16–30 ms, 1 of 180 lost). Every socket this machine holds to
the database stalls together — the socket's own recovery from a lost packet, or the database: **not pinned down.** The owner's iPhone
showed the same shape (3.19 stalls a minute at delay 4, the longest 1.8 s; "5 of 8 on the own seat" = the FIRST seat missing when all
are — `lockstep.js#stall` walks the seats in order). No delay buys a second: this is the case rollback is for.

### THE TABLE (10 minutes a session; delay 1 = the chosen one; rollback 30 = the chosen window)
| players | delay · rollback | spike | FREEZES a minute (the longest) | rollbacks a minute · depth p50 / p95 · the deepest | a re-run: avg / worst | hangs a minute in the room | desyncs (hashes compared) | replay = live |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | **1 · ON (30)** | — | **0** | 523 · 2 / 2 · 27 | 0.017 / 0.6 ms | 2.34 | 0 (2,460) | 1 / 1 |
| 3 | **1 · ON (30)** | — | **0** | 167 · 2 / 2 · 27 | 0.019 / 0.6 ms | 2.24 | 0 (7,374) | 2 / 2 |
| 4 | **1 · ON (30)** | — | **0** | 423 · 2 / 2 · 28 | 0.026 / 0.9 ms | 2.43 | 0 (14,820) | 3 / 3 |
| 2 | **1 · ON (30)** | 1 in 1,000 (8 hangs injected) | **0.05** (52 ms) | 193 · 2 / 2 · 29 | 0.018 / 1.6 ms | 2.40 | 0 (2,400) | 4 / 4 |
| 3 | **1 · ON (30)** | 1 in 1,000 (13) | **0** | 294 · 2 / 2 · 26 | 0.023 / 0.7 ms | 3.04 | 0 (7,560) | 4 / 4 |
| 4 | **1 · ON (30)** | 1 in 1,000 (18) | **0** | 354 · 2 / 2 · 29 | 0.022 / 1.6 ms | 3.55 | 0 (14,544) | 3 / 3 |
| 2 | 1 · OFF | — | 568 (1,579 ms) | — | — | 2.09 | 0 (2,410) | 4 / 4 |
| 3 | 1 · OFF | — | 565 (1,586 ms) | — | — | 1.97 | 0 (7,290) | 3 / 3 |
| 4 | 1 · OFF | — | 560 (1,586 ms) | — | — | 1.90 | 0 (14,412) | 3 / 3 |
| 2 | 1 · OFF | 1 in 1,000 (8) | 567 (1,686 ms) | — | — | 2.29 | 0 (2,400) | 4 / 4 |
| 3 | 1 · OFF | 1 in 1,000 (12) | 560 (1,581 ms) | — | — | 3.13 | 0 (7,560) | 4 / 4 |
| 4 | 1 · OFF | 1 in 1,000 (19) | 550 (1,689 ms) | — | — | 4.48 | 0 (14,736) | 3 / 3 |
| 2 | 4 · OFF = **P1** | — | **2.81** (1,323 ms) | — | — | 1.45 | 0 (2,476) | 5 / 5 |
| 3 | 4 · OFF = **P1** | — | **3.27** (1,396 ms) | — | — | 1.83 | 0 (7,476) | 4 / 4 |
| 4 | 4 · OFF = **P1** | — | **3.77** (1,335 ms) | — | — | 1.78 | 0 (14,580) | 3 / 3 |
| 3 | 4 · OFF = P1, ALONE (the control, 5 min) | — | 2.63 (1,215 ms) | — | — | 1.32 | 0 (3,822) | 2 / 2 |
- **A FREEZE** = the picture's world a whole tick or more behind the clock. Without rollback that is every wait (P1's STALL — the same
  counter): at delay 1 the confirmed world is a round trip late on EVERY slot (~565 a minute — delay 1 exists only with rollback); at
  delay 4 it is P1 as the owner's phone ran it (3.19 a minute there, 2.8–3.8 here).
- **Rollbacks are not freezes.** At delay 1 they are the normal way a late message is taken: 2 to 9 a second, 2 ticks deep (another
  seat turned a tick or two before its chunk arrived); the deep ones (up to 29 of the 30) are the hangs, each covered instead of frozen.
- **A re-run** (the picture's ticks run again after a wrong guess) costs 0.02 ms on average; the worst single one in these two hours: 1.6 ms.
- The bytes are P1's (rollback sends nothing): 24 / 36 / 48 writes a second · 13 / 30 / 55 MB down an hour (2 / 3 / 4 players).

### THE DELAY (rollback on, 3 players, 5 minutes each — "the lowest delay that keeps rollbacks shallow: p95 depth ≤ 4 ticks")
| delay | rollbacks a minute | depth p50 / p95 | what rolls back |
| --- | --- | --- | --- |
| **1** (50 ms) | 290 | **2 / 2** | every turn of another seat, 1–2 ticks back (its chunk is a round trip away) + the hangs |
| 2 (100 ms) | 153 | 1 / 1 | the same, a tick less |
| 3 (150 ms) | 5–9 | 8 / 10 … 20 | only the hangs (a chunk arrives before its tick is due) — few, all deep |
| 4 (200 ms) | 6 | 8 / 10 | only the hangs |
→ **delay 1**: the lowest, and shallow (p95 2 ticks). At 3 and 4 the percentile is the hangs' (the window's own depth) — there is
nothing shallow left to count. What delay 1 buys: the own trooper's world effects (its shots, its lock-on, where it can be touched)
are 50 ms behind the thumb instead of 200, and the DRAWN own trooper is at most 2 ticks (12 pt) ahead of the world's instead of 5 (30 pt).

### THE WINDOW (delay 1, 3 players, 5 minutes each, side by side — it started at 10 ticks)
| window | FREEZES a minute | the longest freeze |
| --- | --- | --- |
| 10 (500 ms) | 1.75 | 1,121 ms |
| 20 (1 s) | 0.98 | 609 ms |
| **30 (1.5 s)** | **0.19** (then 0 · 0 · 0 · 0.05 · 0 · 0 over the six 10-minute sessions above) | 117 ms |
A hang is ~1.1 s: a 500 ms window covers half of each and freezes the rest. `NET.rollback` = 30; `?rollback=10` on the lab feels the old one.

### THE COST OF A RE-RUN (`lab-bench.js`: the WHOLE window run again, the alien pool full — 64 — four troopers walking + firing)
| where | 30 ticks (the window) | 40 ticks (the lab's most) |
| --- | --- | --- |
| Node, the Beelink | 0.12 ms | 0.16 ms |
| Chromium, the Beelink (the lab's own line, in the countdown) | 0.16–0.27 ms | — |
| **Chromium, 4× CPU throttle** (the E2E's `bench`) | **0.63 ms** | 0.82 ms |
| the owner's iPhone | the NET panel's `RE-RUN … window` line | |
A 60 fps frame is 16.7 ms: the deepest rollback takes a few hundredths of it. No reason to shrink the window.

### THE THUMB (the lab's own meter: a thumb starts to move → the DRAWN own trooper moves; Chromium on the Beelink, real key presses)
| | p50 | p95 | the worst |
| --- | --- | --- | --- |
| predict ON, delay 1 | 13 ms | 16 ms | 16 ms |
| predict ON, delay 4 | 10 ms | 15 ms | 15 ms |
| `?predict=0`, delay 4 (P1) | 226 ms | — | — |
Every answer came BEFORE the world's own trooper moved (the picture answered; the network did not have to). On the owner's iPhone: the
NET panel's `THUMB` line.

### THE PASS / FAIL LINE — P2 (PASS = 0 desyncs · replay = live every time · the own trooper answers the next frame · FREEZES under 1 a minute on the live measure at the chosen delay)
| | the number | |
| --- | --- | --- |
| desyncs | **0** — 2,000 + 2,000 seeds, three JavaScript engines, the emulators, 25 live sessions (~156,000 hashes compared on the real database) | **PASS** |
| replay = live | **every run** — on the phone; the server's replay on the emulators (the live sessions' page came from the local server: `/api/report` was not asked there) | **PASS** |
| the own trooper answers the next frame | thumb → drawn move **p95 16 ms** (a frame = 16.7 ms), before the world's — measured in Chromium; the iPhone shows its own number | **PASS** (Chromium) |
| FREEZES a minute at delay 1 (rollbacks don't count) | **0 · 0 · 0** (2 / 3 / 4 players, 10 min each) · with `--spike=1`: **0.05 · 0 · 0** — P1 beside it: 2.81 · 3.27 · 3.77 | **PASS** |
**Verdict: PASS on all four** — with the window at 30 ticks; at the 10 it started with, the freeze line FAILED (1.75 a minute: the
hangs are longer than 500 ms). **What is NOT proven:** the owner's own phone + Wi-Fi (the lab's panel shows the same four numbers
there), a room of REAL devices on different lines (every bot here shares one line, so a hang hits all of them at once), and what
stalls every socket for a second.

## THE NUMBERS — P1 (Dec 2 2026 — the emulators, the bytes, the free plan, THE CEILING, the model; the pass log: `docs/games/passes/lightsout-p1.md`)
**What is measured, and where.** The emulators run the real code path (real sockets, the real rules, the real `/api/report`) on a ~5 ms round
trip: their writes + bytes are real, their stall numbers say nothing about the internet. (P1 could not run the real-database sessions:
the rules were not published during it. They ran in P2 — the table above; P1's own setup is its "4 · OFF = P1" rows.)

### The emulators (4-minute sessions, delay 4, every player a bot in its own worker; the page only watches)
| players | writes / s (room) | down MB / hour (room) | up MB / hour | stalls / min | round trip p50 / p95 | desyncs | hashes compared | replay = live (phone · server) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | 24 | 12.9 | 8.2 | 0 | 10 / 20 ms | 0 | 628 | 1 / 1 · 1 / 1 |
| 3 | 36 | 30.6 | 12.4 | 0 | 10 / 20 ms | 0 | 2,928 | 1 / 1 · 1 / 1 |
| 4 | 48 | 55.4 | 16.6 | 0 | 10 / 20 ms | 0 | 5,808 | 1 / 1 · 1 / 1 |

- **Writes:** 12 a second a player — 10 chunks + 2 hashes (the heartbeat rides on a chunk; an idle marker / a wake / the end are rare).
- **Bytes** = the socket's own frames (`wsmeter.js`) + 24 bytes a frame for the socket's and the encryption's headers (an estimate). A
  chunk reaches every other phone as ~62 characters (`lo/{code}/in/{seat}/{tick}` + 4 hex); the download grows with players × (players − 1).
- **A run's size:** a 10-minute 4-player run downloads ~9.2 MB across its four phones and leaves ~0.4 MB in the database (24,000 chunks +
  4,800 hashes) until its host removes it.

### The free plan (Spark: 100 connections at once · 10 GB downloaded a month)
| | 2 players | 3 players | 4 players |
| --- | --- | --- | --- |
| rooms at once by CONNECTIONS (nobody else on the site) | 50 | 33 | 25 |
| room-hours a month by DOWNLOAD (nothing else downloaded) | 794 | 335 | 185 |
| = ten-minute runs a month | 4,760 | 2,000 | 1,100 |
| one room around the clock for a month | 9.1 GB | 21.5 GB | 39 GB |

**The download is the limit, not the connections:** the month's 10 GB is ~37 four-player runs a day (or ~160 two-player runs) if the rest
of the site downloaded nothing. On the paid plan a ten-minute four-player run is ~9 MB ≈ a cent. **Levers, none built:** the hashes every
20 ticks instead of 10 (−8 %) · a chunk of 4 ticks (−45 %, the same network budget needs +2 ticks of delay) · a shorter path (−10 %).

### THE CEILING (a 30:00, 4-player run: 36,000 ticks, 72,000 chunks + 14,400 hashes, a 1.3 MB tree)
The replay: **34 ms** (Node, the Beelink) · read + replay on the emulators: **84 ms** · the function's limit: 15,000 ms. (The engine: 1–3 µs a
tick; `tests/integration/server.test.mjs` prints it every run.)

### The model: what the round trip has to be (the real `net.js` on the in-memory database, 4 phones, 5 minutes each)
The network has (delay − 1) × 50 ms for a chunk's first tick. Modelled lines (a round trip = a chunk's write → seen by another phone):
| measured round trip p50 / p95 | delay 3 | delay 4 | delay 5 | delay 6 |
| --- | --- | --- | --- | --- |
| 75 / 95 ms | 0.3 stalls / min | **0** | 0 | 0 |
| 95 / 125 ms | 14 | **0** (2.6 late) | 0 | 0 |
| 120 / 160 ms | 209 | **10** | 0.3 | 0 |
| 165 / 230 ms | 305 | **279** | 66 | 7 |
- **Delay 4 is clean while the round trip's p95 stays under ~135 ms**; past that it falls off a cliff (every late chunk is a stall).
- **Rare spikes are their own floor:** 1 chunk in 1,000 delayed by 150–550 ms = ~6 stalls a minute in a 4-player room at ANY delay up to
  6 (each ~0.4–0.7 s). A line like that cannot meet "under 2 a minute" by turning the delay up — that is the case rollback is for.

### THE PASS / FAIL LINE (PASS = 0 desyncs · the replay = live every time · under 2 stalls a minute at delay 4)
| | desyncs | replay = live | stalls / min at delay 4 |
| --- | --- | --- | --- |
| 2,000 seeds (two engines) + 400 seeds (Node = Chromium = WebKit) | 0 | every run | — |
| the emulators (2 / 3 / 4 players, 10.7 min in all) + the lab's E2E (45 checks) | **0** | **every run, phone + server** | **0** (a ~5 ms line) |
| **the real database** (measured in P2: the owner's iPhone · the Beelink, 2 / 3 / 4 players) | **0** | **every run** | **3.19 · 2.81 / 3.27 / 3.77 — FAILED** |

**P1's verdict, closed by P2: the two correctness lines PASS; the stall line FAILED on the real database** — not on the round trip (p95
95 ms, under the ~135 the model asks for) but on the hangs: a second long, every seat at once, ~2 a minute. No delay covers a second —
"rollback only if the spikes alone break the line": they did. P2 built it (THE NUMBERS — P2, above).

## THE RULES FROM CLAUDE.md (moved Dec 3 — LIGHTS OUT P5, THE CLAUDE.md TRIM: the text CLAUDE.md held, verbatim)
- LIGHTS OUT (P4 — not in GAMES): DETERMINISTIC LOCKSTEP — only inputs travel (`lo/{match}`); the engine PURE + INTEGERS ONLY, ZERO GARBAGE in a tick; every RULE in it with a seeded test (P4: a gun / card pick = an input byte; AWAY only from the lockstep — THE DROP-OUT RULE); THE CONFIRMED WORLD runs a tick only when every seat's slot is IN THE DATABASE (own chunks too) — hashes, IDLE / WAKE, the server's replay read ONLY it; THE FEEL RULE: the own trooper answers the next frame (`feel.js`, view-only) + ROLLBACK = the picture's world run ahead on guesses inside a window (`lockstep.js#predict`) — on top of the gate, never instead; THE MODELS (P3) are a VIEW — the packer's files only, ONE draw a kind (pose-texture instancing), THE SWARMER NEVER STANDS UP → docs/lightsout.md.

## THE RULES FROM CLAUDE.md (moved Dec 9 — SIDEWAYS FIX B, THE CLAUDE.md TRIM)
The lines CLAUDE.md held for this area until Dec 9, word for word (CLAUDE.md keeps ONE short line + a pointer here — back under its 36 KB target).

- LIGHTS OUT (not in GAMES): DETERMINISTIC LOCKSTEP (only inputs travel); the engine PURE + INTEGERS ONLY, ZERO GARBAGE, every RULE + CARD a seeded test; THE CONFIRMED WORLD; THE FEEL RULE + ROLLBACK (on top of the gate, never instead); THE MODELS are a VIEW → docs/lightsout.md (moved Dec 3).
- LIGHTS OUT P6: SOLO NEVER WAITS ON THE NETWORK (a one-seat run plays on the phone, its log uploads behind it); THE WORLD is a VIEW — THE LOOK RIDES IN THE SEED, every MOMENT is read off the STATE (`look.js`); THE BLOOM PASS DRAWS TWINS; a 3D speed check launches Chromium WITH THE GPU FLAGS → docs/lightsout.md "THE WORLD".
- LIGHTS OUT P7 — THE FEEL RULE: THE INPUT STAYS ONE BYTE (64 directions × 3 speeds; a half's byte keeps the last move); a tick's byte = THE THUMB'S INTEGRAL (`feel.js#createThumb` — the drawn trooper never slides back); the body faces the thumb, the gun the aim; THE CAMERA FOLLOWS; every old way = a lab switch → docs/lightsout.md "THE FEEL RULE".
(the doc table's row)
| `docs/lightsout.md` | **LIGHTS OUT** (NOT a game yet — P1 – P7: the engine, THE RULES + THE DECK, the lockstep net `lo/{match}`, rollback, the server replay, THE SIM, THE WORLD (the rooftop, day + night), P7 FEEL, /lightsout-lab) |

## THE RULES FROM CLAUDE.md (moved Dec 16 — THE TRIM: the text CLAUDE.md held, verbatim)
| `docs/lightsout.md` | **LIGHTS OUT** (NOT a game yet — P1 – P7: the engine, the lockstep net, THE WORLD, THE FEEL RULE, /lightsout-lab) |
- LIGHTS OUT (not in GAMES): DETERMINISTIC LOCKSTEP (only inputs travel) — P6 + P7's rules (THE WORLD, THE FEEL RULE) → docs/lightsout.md.
