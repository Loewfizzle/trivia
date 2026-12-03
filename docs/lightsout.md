# LIGHTS OUT (id `lightsout`) — the game's doc

A co-op alien-invasion horde shooter, 2–4 players + solo, one shared world, **no game server**. The owner's decisions: `docs/games/plan.md`
"LIGHTS OUT". The pass plan (Dec 2, after the first real-network run): P1 network spike ✓ · P2 NET FEEL ✓ · P3 model check + packer ✓ ·
**P4 core rules ✓** · P5 cards + balance · P6 look: the world · P7 look: characters + effects · P8 title + end screen + sound · P9 go-live ·
P10 fresh-eyes review · P11 fixes.

**WHERE IT STANDS (P4, Dec 3 2026 — THE CORE RULES):** the REAL GAME runs on the gray box — the pure engine holds every rule of the run
(the two starting guns, the four aliens and their telegraphed attacks, the ten waves + THE OVERLORD + OVERTIME, the cards' flow, down +
revive, THE DROP-OUT RULE, the awards: "THE RULES" below), the lab plays it (solo, with bots, on real phones; PRACTICE = a local run with
the lab's switches), the server replays every run and answers the board row it WOULD write, with THE HOLD + THE COPYCAT (the switch OFF).
The six cards are STUBS (P5 writes the real ~30 + the balance); the look is still circles and lines (P6 / P7). **Before it:** P3 the models
(packed small, drawn on `/lightsout-models` — P4 re-packed the two bosses at their full mesh), P2 NET FEEL (the instant own trooper +
rollback), P1 the lockstep net + the server's replay. **Not a game yet:** no `GAMES` row, no meta, no cartridge — nothing in the city
reaches it, nothing counts (`api/_lib/lightsout.js#LIGHTSOUT_COUNTS = false`). The pass logs: `docs/games/passes/lightsout-p1.md` ·
`lightsout-p2.md` · `lightsout-p3.md` · `lightsout-p4.md`.

| file | what it is |
| --- | --- |
| `js/games/lightsout/tuning.js` | EVERY number (the rules' + the net's), integers only |
| `js/games/lightsout/rng.js` | the seeded dice (xorshift32) |
| `js/games/lightsout/engine.js` | THE PURE ENGINE: `createState` · `resetState` · `stepInto` · `hashOf` · the input byte |
| `js/games/lightsout/lockstep.js` | THE LOCKSTEP (pure): the slot log → the world; THE STALL / IDLE / WAKE rules; the hash log · **ROLLBACK** (P2): the picture's world, the snapshot ring, `predict` |
| `js/games/lightsout/feel.js` | THE FEEL (P2 — VIEW-ONLY math, pure): THE INSTANT OWN TROOPER (`ownAhead`), the ease (`createEase` · `createOwn`) |
| `js/games/lightsout/replay.js` | THE REPLAY (pure): a `lo/{match}` tree → the run (the server's + the lab's) |
| `js/games/lightsout/net.js` | THE NET: the transport over a small `db` adapter (no database import of its own) |
| `js/games/lightsout/bot.js` | the bot brain (pure): a state + a seat → a byte — P4: it plays the real run (the gun, the pick, the telegraphs, the revive) |
| `js/games/lightsout/hold.js` | **THE HOLD + THE COPYCAT (P4 — pure, the SERVER's)**: who really played, which seat only copies, a run too perfect |
| `js/games/lightsout/lab-local.js` | **PRACTICE (P4)**: the lab's LOCAL run — the same net over a tree in the page + in-page bots |
| `scripts/lightsout-sim.mjs` | **THE SIM (P4)**: seeded bot runs of the real engine → how far a team gets, how long it takes |
| `js/games/lightsout/lab*.js` · `wsmeter.js` | THE LAB only: the page, the canvas view, the two real adapters, the bots' worker, the wire meter, the re-simulation bench (`lab-bench.js`) |
| `api/_lib/lightsout.js` | THE SERVER HALF (pure): `loVerdict` (the replay) + `loJudge` (P4: the board row a run would write) — wired into `api/report.js#lightsoutReplay` |
| `lightsout-lab.html` · `css/lightsout-lab.css` | the lab page (noindex, linked from nowhere; prefix `lo-`) |
| `scripts/build-lightsout-assets.py` → `assets/lightsout/` | **THE PACKER (P3)**: the delivery → `models/*.glb` (7) + `fx/burst.webp` + `lab/roof.webp` + `CREDITS.md` + `manifest.json` |
| `js/games/lightsout/models.js` | the packed files' reader (P3 — a VIEW): geometry + the pose texture + the clip table + the two pictures; `clipRow` · `rateFor` |
| `js/games/lightsout/horde.js` | DRAWING THE HORDE (P3 — a VIEW): the skin GLSL, a kind = one instanced mesh + its glow twin, the floor marks, THE DEATH BURST, the bloom |
| `js/games/lightsout/bosses.js` | THE OVERLORD (code motion + the cape's sway) · THE MOTHERSHIP + THE SCOUT (re-tinted in code) |
| `lightsout-models.html` · `css/lightsout-models.css` · `models-lab.js` | **THE MODELS LAB** (P3): the lineup, the stress scene, the meter (noindex, linked from nowhere, zero server calls; prefix `lom-`) |

## THE ENGINE (`engine.js` · `tuning.js` · `rng.js` — PURE)
- **A fixed step: 20 ticks a second.** The rules never see a frame time. `stepInto(S, inp)` = ONE tick, written INTO the state.
- **INTEGERS ONLY.** A position is in sub-units, 256 to the point (`FP`); the arena is 360 × 640 pt. No `Math.random`, no `Date.now`, no
  float trig: a direction is one of 16 from an integer table (`DX` / `DY`, × 1024). The one `Math.sqrt` sits inside `isqrt`, corrected
  with integer checks, so its rounding never reaches the rules. The dice = xorshift32 on the match's seed, kept in the state (`S.rng`).
- **ZERO GARBAGE IN A TICK** (HIGH RISE's LAG RULES): the whole world is typed arrays made once (`createState`) — troopers, the alien pool
  (64), the slug pool (48). `stepInto` + `hashOf` + everything a tick calls allocate nothing (`tests/lightsout-engine.test.mjs` reads the
  source AND runs it). **P4: every array is a VIEW ON ONE BLOCK** (`S.mem`, an Int32Array): a snapshot (a rollback makes one a tick) is
  ONE copy, the reset ONE fill, the hash ONE walk — a new field can not be forgotten by any of the three.
- **THE INPUT = ONE BYTE a player a tick:** `move × 15 + half`. move = a direction 0 … 15 or 16 = stop. half = 0 or 1 … 14, READ BY THE
  PHASE (P4): **in a wave** HALF a lock-on id — one byte cannot hold 17 moves × the alien pool, so **a lock-on is two ticks wide**
  (14 × 14 = 196 ids: an alien's slot, or 195 = let go, back to auto-aim; a half with no second half right behind it is dropped) · **in
  the opening** 1 = RAILGUN · 2 = LASER · **in THE PICK** 1 … 3 = that card, 4 / 5 = CALL IT A NIGHT on / off. So the gun and the card
  are IN THE INPUT LOG: every phone, a refresh and the server's replay read the same pick. **255 = AWAY** (THE DROP-OUT RULE) — handed in
  by the LOCKSTEP for a seat it has set aside, never by a player: a chunk that carries 255 is read as STOP (nobody can ask to be protected).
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
- **One-thumb move** (P2's input, unchanged). **AUTO-AIM + AUTO-FIRE** at the nearest alien in range WITH A CLEAR LINE OF SIGHT.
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
- **WALKING INTO an alien hurts** (5, at most twice a second a trooper) — the overlord hovers: you can run under it. *(A call of this
  pass: without it a trooper could walk through the horde for free — the sim's bots took no damage at all. `ALIEN.touch: 0` turns it off.)*
- **WALKER:** a steady upright advance (46 pt / s, + 2 a wave); in reach it stops and winds up 0.4 s, then THE SWIPE hits whoever is still
  within 32 pt (10). Step away and it hits nothing.
- **SWARMER:** fast (104 pt / s, up to 126 — the trooper walks 120), low health, in PACKS of 4 down one beam. **THE LUNGE:** within 64 pt
  it crouches 0.3 s AIMED WHERE THE TROOPER IS NOW, then dashes 0.4 s along that line (6 to the first trooper it touches). A step aside
  and it flies past.
- **BRUTE (from wave 5):** slow (30 pt / s), tanky (420). In range (180 pt) and in sight it stops for **THE BRUTE'S WARNING — 1 s:** the
  thin aim line FOLLOWS its trooper for 0.4 s, then HOLDS for 0.6 s (the muzzle charging brighter the whole second), then the blast lands
  where it held (30 pt around, 30 damage). Always dodgeable by stepping aside once it holds. Standing on it: THE STOMP (0.6 s wind-up, 44 pt
  around, 22). Behind cover it does not fire: it walks round.
- **THE OVERLORD (wave 10, then every 5th wave of OVERTIME):** LANDS on the helipad (1.6 s — the pad glows; 20 to whoever stands under
  it), then HOVERS and DRIFTS at the nearest trooper, over the cover, never off the central roof. Every 5 s an attack: **SLAM** when a
  trooper is near (the ring around it glows 1.1 s, then 34 to everyone inside 110 pt) — else **CAST** (1.2 s, then a pack of 5 swarmers
  comes whole down one beam, at once). **Past half health:** faster (34 pt / s), an attack every 3.2 s, packs of 7. Its health (3,200 solo ·
  ×1.8 · ×2.5 · ×3.1 for 2 · 3 · 4) shows on every phone (`S.boss`, `S.bmax`).
- **They walk round cover:** an alien held up by a crate / a vent / a railing side-steps along the face that stopped it, on the side its
  goal is, until the way is free. To reach a trooper on the other roof it heads for THE WALKWAY's mouth, then through.
- **Two aliens on one spot push apart** (a small nudge a tick): a horde, not a stack.
- **COUNTS SCALE WITH THE PLAYERS** (the troopers that count when the wave begins — not OUT, not away): ×1 · ×1.5 · ×1.9 · ×2.25, never
  doubled a player; they ARRIVE that much faster, so a wave lasts as long for a team as solo. **THE CAP of aliens alive = 64** (the pool:
  arrivals wait).

### THE RUN
| wave | walkers · swarmers · brutes (solo) | what happens |
| --- | --- | --- |
| 1 – 3 | 16 · 0 · 0 → 30 · 24 · 0 | the central roof, the helipad's beam |
| 4 | 32 · 28 · 0 | **THE WALKWAY opens** (the gate goes) + the lower roof's beam |
| 5 – 6 | 30 · 28 · 1 → 32 · 32 · 2 | the first BRUTE |
| 7 | 34 · 36 · 3 | **THE CRASH:** the corner glows 3 s, the wreck lands — solid cover + the 3rd entry; anything under it is thrown clear (a trooper: 25) |
| 8 | 36 · 40 · 3 | **THE BLACKOUT** — an EVENT (`S.dark`): the rules change nothing, the view drops the lights; back for the breather |
| 9 | 38 · 44 · 4 | |
| 10 | THE OVERLORD + 16 · 16 | its fall = **LIGHTS ON** (`S.won`) |
| 11 + | 40 · 48 · 4, + 2 · + 4 a wave, a brute more every 2nd | **OVERTIME** — endless: + 60 % alien health and + 25 % damage a wave (on top of + 10 % health a wave from wave 1), THE OVERLORD again every 5th, THE BLACKOUT every 4th |
- **A WAVE ENDS when every alien is cleared — never by a clock.** Then: + 20 health to whoever stands, THE PICK, a 3 s breather, the next wave.
- **THE PICK:** 3 different cards a trooper, dealt from the seed; everyone picks AT ONCE; 10 s (no pick = the first card); the moment
  everyone who counts has picked, it ends. **SOLO: no timer.** P4's six STUB cards (one row each — P5 writes the real ~30): RAPID FIRE
  (+ 20 % fire rate) · HEAVY ROUNDS (+ 25 % damage) · PIERCE (+ 1) · EAGLE EYE (+ 15 % range, + 10 % crit, + 50 % crit damage) · QUICK
  BOOTS (+ 10 % speed) · FIELD MEDIC (+ 25 health, 1 a second).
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

### THE TUNING TABLE (`tuning.js` — every number; P5 balances)
| what | numbers |
| --- | --- |
| the trooper | r 11 · 120 pt / s · crawl 22 · health 100 · crit 5 % × 200 % · bleed-out 15 s · revive 3 s within 36 pt at half health · 2 s safe · solo: 1 second wind |
| RAILGUN · LASER | 60 ‰ × 42, pierce 3, range 260, a slug (640 pt / s, r 5) · 500 ‰ × 5, pierce 0, range 200, a beam (half width 4) |
| the aliens | pool 64 · drop 0.6 s · + 10 % health a wave (+ 60 % a wave of OVERTIME) · + 25 % damage a wave of OVERTIME · touch 5 (twice a second) · packs: 4 ticks apart |
| WALKER | r 10 · 46 pt / s (+ 2 a wave, ≤ 70) · health 50 · reach 26 · wind-up 0.4 s · the swipe 32 pt, 10 · recover 0.4 s |
| SWARMER | r 8 · 104 pt / s (+ 2 a wave, ≤ 126) · health 20 · packs of 4 · the lunge from 64 pt: 0.3 s crouch, 0.4 s dash at 300 pt / s, 6 · recover 0.5 s |
| BRUTE | r 16 · 30 pt / s · health 420 · from wave 5 · THE WARNING from 180 pt: follows 0.4 s + holds 0.6 s, the blast 30 pt, 30 · recover 1.5 s · the stomp: within 36 pt, 0.6 s, 44 pt, 22 |
| THE OVERLORD | r 30 · 22 pt / s (34 past half) · health 3,200 × 1 / 1.8 / 2.5 / 3.1 (+ 25 % each time it returns) · lands 1.6 s (64 pt, 20) · first attack after 3 s, then every 5 s (3.2 s past half) · SLAM: near 84 pt → 1.1 s → 110 pt, 34 · CAST: 1.2 s → 5 swarmers (7 past half) |
| the run | the opening 3 s · the breather 3 s · + 20 health a cleared wave · THE PICK 10 s, 3 cards · arrivals: a gap of 28 → 19 ticks (÷ the player scale) · THE CRASH: 3 s warning, 25 · THE CEILING 30:00 |
| the net (P4) | THE DROP-OUT's give-up time 8 s (`NET.giveUpMs`); the rules' floor stays 3 s of silence |

## THE BOARD (P4 — the server's verdict; the switch OFF, the WRITE at the go-live)
- **Every run is replayed by the server** (`/api/report { lo }` → `loVerdict`) and JUDGED (`api/_lib/lightsout.js#loJudge`, pure): the
  answer's `run` = `{ board, why, value, players, seats[], held, would }` — **`would` = the board row this run WOULD write**:
  `lightsout-solo` (a solo run) or `lightsout-team` (two or more REAL players), value = the wave reached, `t` = its length.
- **A SEAT IS NOT A PLAY** (`hold.js#seatPlayed`): a seat that moved on under 5 % of its ticks, or was set aside over half the run, is not
  a player. **THE COPYCAT** (`copySeats`): in a lockstep room every phone sees every seat's bytes — a seat whose moves are the same as
  another's on ≥ 92 % of the ticks either walks (at a lag of up to 3 ticks) is ONE player twice; the one BEHIND is the copy. A room where
  only ONE seat really played gets NEITHER board (`not_a_team`: its aliens were sized for more, a second gun fired beside it).
- **THE HOLD** (`tooPerfect` — paid, its row waits for the owner, as the other games' held runs): THE FAR LINE (wave 26 — the sim's best is
  20) · THE OVERLORD beaten with nobody ever hurt · a thumb that turns 9 + times a second for a whole run (the sim's bots: 4 – 7.5).
  **CALIBRATED ON THE SIM ONLY** — the real lines come from the owner's own runs before the go-live (the lab's end card prints "your stick:
  N turns a second").
- Never a row: THE LAB's switches (`lab`) · a log that stops before the run does (`unfinished`) · nobody played.
- **WHAT IS NOT WIRED (named, for the go-live pass):** the WRITE — the `pstats` transaction, the `lb/` rows, the XP, the `ffheld/` row and
  /admin's HELD LIST branch. The site's boards take only games in `config.js#GAMES` (`js/core/boards.js#GAME_BOARDS` — `tests/profiles.test.mjs`
  pins the two lists equal), and FREEFALL's credit path needs a room + a night record (`rooms/{CODE}/night`); LIGHTS OUT has neither until
  its cartridge exists. So P4 stops at the verdict: `LIGHTSOUT_COUNTS = false`, `/api/report`'s `lo` branch writes NOTHING (tested).

## THE SIM (`node scripts/lightsout-sim.mjs` — 2,000 seeded bot runs of the real engine: 500 a player count, to their own end; Dec 3 2026)
| players | beat THE OVERLORD | … at (p10 – **p50** – p90) | wave reached p10 / p50 / p90 / the best | run length p50 / p90 | ended before the overlord | at THE CEILING |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 99 % | 9:11 – **9:37** – 10:19 | 12 / 14 / 15 / 17 | 14:31 / 16:29 | 5 of 500 (waves 7 – 9) | 0 |
| 2 | 100 % | 9:22 – **9:43** – 10:05 | 13 / 14 / 15 / 17 | 15:28 / 17:09 | 0 | 0 |
| 3 | 100 % | 9:32 – **9:48** – 10:07 | 15 / 15 / 18 / 20 | 17:51 / 21:36 | 0 | 0 |
| 4 | 100 % | 9:51 – **10:08** – 10:27 | 15 / 16 / 18 / 20 | 20:06 / 23:56 | 0 | 0 |
- **THE TARGET (~9 – 11 min to beat the overlord, solo too): MET** — 9:37 solo, 10:08 with four. Solo, wave n begins at (p50): 0:03 · 0:31 ·
  1:14 · 2:03 · 2:58 · 3:54 · 4:59 · 6:10 · 7:24 · 8:44 (THE OVERLORD) · 9:40 (OVERTIME).
- **No wave a bot team can't see coming:** health lost a trooper a wave, solo: 0 · 0 · 0 · 12 · 10 · 18 · 27 · 26 · 29 · 39 · 64 · 132 — a steady
  climb, no cliff; no run ends in waves 1 – 6.
- **READ IT HONESTLY: these bots are SHARP, not "decent".** They never stop moving, keep the horde at arm's length and step out of every
  telegraph a quarter of a second after it shows — so they beat the overlord nearly every time. A person will find the same waves much
  harder. The table proves the RUN'S LENGTH and that nothing is unfair or stuck; **the difficulty is P5's** (cards + balance).
- **What the sim found and this pass fixed** (the pass log has each): a brute stuck behind a vent for 25 minutes (→ the side-step rule) ·
  a horde that could never touch a moving trooper (→ touch damage, bigger faster waves) · team waves twice as long as solo (→ arrivals
  scale with the team) · teams that never died in OVERTIME (→ its steeper climb) · bots standing on one spot (→ they spread).
- `--runs=N --players=1,2,3,4 --skill=2 --gun=0|1 --json`; ~30 s for the 2,000 on the Beelink (the engine: ~10 µs a tick at a full pool).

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
  the moment its phone is back. (A SOLO phone that drops: nobody is there to stamp it — the world simply waits: a pause.)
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

### What is NOT built (named for P4+)
- A SOLO run on a dead line simply waits (nobody stamps a marker): a pause the player can not use to gain anything — the log holds only what was played.
- No server sweep of old `lo/` trees yet (the host removes its own; a dead host's tree stays until the go-live pass adds the sweep).
- A modified client can write a bad idle marker for a silent seat at a later slot (the rules cannot check "the next slot"); it can
  stall its own co-op room, never score: the server replays whatever the log says.
- (Rollback: BUILT in P2 — the first real-network run demanded it. "ROLLBACK" below.)

## THE FEEL RULE (P2 — the owner's)
**Your OWN trooper always answers your thumb at once (the next frame), whatever the network does. Freezes are the last resort, not the
normal answer to a late message.** The own-ack gate STAYS for the CONFIRMED world (a phone never commits ahead of what the database
holds) — prediction and rollback live ON TOP of it, never instead of it. Three worlds, one truth:

| | what it is | who reads it |
| --- | --- | --- |
| **THE CONFIRMED WORLD** `L.S` | every tick whose slots are ALL in the database (own chunk acknowledged). P1's world, untouched | the hashes + the hash log, idle / wake, the end, the server's replay, THE BOARD |
| **THE PICTURE's WORLD** `L.P` | the confirmed world + up to `NET.rollback` ticks run AHEAD to the clock on predicted inputs | the view, the tap-to-lock, a bot's eyes |
| **THE DRAWN OWN TROOPER** | the picture's own trooper + this thumb's pending inputs + its direction now | the view only |

### THE INSTANT OWN TROOPER (`feel.js#ownAhead` · `createOwn` — view only; `?predict=0` = off, the A/B)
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
| **THE BRUTE** | Meshy free plan | **credit: "3D model generated with Meshy"** | 2.59 m | a stooped stomp; the cannon AIMED 15° up (P4) |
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
  32 → 26) — nothing the game can see at its size moves differently.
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
  capped (about 40 % of the brute's open edges branch; a cap = ~450 sliver faces a model for a line nobody sees at game size).
- **OPEN MESHES** (the delivered Meshy shells + the ships; the brute 1,367 + the overlord 1,143 open edges AS DELIVERED — hairline slits):
  drawn DOUBLE-SIDED, as their source material was (`extras.lo.double`). Proven (P4) by drawing both bosses FRONT-SIDE ONLY on magenta
  from six sides: the overlord shows nothing, the brute a few one-pixel hairlines at armour joints; double-sided no see-through gap shows
  in the big views or on the game camera. STILL VISIBLE: a one-pixel zig-zag hairline on the brute's skull in `?view=brute` (in the
  delivery; not at game size).
- **A CLIP's HAND-SET CORRECTION (`tilt`, P4):** `{clip: (bone, degrees)}` — that bone + everything below it turned UP about the
  side-to-side axis through its joint, in every sampled frame (`tilt_up`). THE BRUTE's AIM: `('mixamorig:RightForeArm', 15.0)` — the cannon
  forearm (the hand, its two cannon bones) 15° up at the elbow: the barrel's bone line + 5.8° → + 20.8° above the horizon. The delivery is
  never edited.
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
| brute | `walk` ← Walk (Meshy "Slow Orc Walk") | 5.5 s loop | 0.49 m/s | the stooped stomp |
| brute | `aim` ← Aim (Mixamo "Rifle Aiming Idle" + the hand-set cannon arm) | 3.1 s loop | — | **P4: the cannon forearm 15° UP at the elbow** (the packer's `tilt`), so the pose matches the aim line: `/lightsout-models?view=brute` |
| brute | `death` ← Death (Meshy "Dead") | **1.0 s** (its fall, 0–2.13 s, played 2.13× faster) | — | then THE GREEN BURST (bigger) |
Dropped (never packed): the SWAT's other 18 clips · the walker's + the brute's Hit (a flash + a knockback instead) · **all three upright
swarmer clips** · the Meshy default Running / Walking (already gone in the delivery).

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
  trooper's 8 + COLOUR; the walker's 3 + HIT; the swarmer's RUN · LUNGE · HIT · DEATH; the brute's 3 + HIT; the overlord's HOVER · LAND · SLAM ·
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

## THE LAB (`/lightsout-lab` — noindex, linked from nowhere, open)
- **P4 — IT PLAYS THE REAL RUN.** The start screen: **YOUR GUN** (RAILGUN / LASER — one tap, kept on this phone; it travels in the input
  log) · **PLAY SOLO** (a real network run alone: the server replays it and answers the board row it would write) · HOST A ROOM / JOIN ·
  **PRACTICE — THIS PHONE ONLY**: BOTS 0 – 3 · WAVE 1 – 12 · GOD ON / OFF · START PRACTICE = a LOCAL run (`lab-local.js`: the same `net.js` +
  lockstep + engine over a tree in the page's memory, the bots in the page — nothing leaves the phone, no database needed). In a run:
  the wave's own line as it begins, **THE OVERLORD's health bar**, **THE PICK's sheet** (3 cards, the 10 s timer, who is still picking;
  in OVERTIME + CALL IT A NIGHT with the vote's count), DOWN / DROPPED OUT banners; the end card: the wave reached, LIGHTS ON, MOST
  KILLS · MOST REVIVES · LAST STANDING, each seat's gun + kills, replay = live, the server's verdict + the board row it would write (or
  "A LAB RUN: never on THE BOARD"), "your stick: N turns a second" (the hold's measure).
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
- **Controls:** a floating move stick (thumb down anywhere on the lower half, 16 directions); a tap on an alien in the top two-thirds
  (the nearest within ~60 pt) locks fire on it, a tap on empty floor lets go; auto-aim + auto-fire. Keys: WASD / arrows. (The
  controller comes with the real controls in P4: `kit/gamepad.js` is a 4-way pad today.)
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
| the engine: pure, integers, the byte, the hash, zero garbage — **and (P4) a seeded test for EVERY rule**: the rooftop, the lock-on, the two guns (the same damage a second), the railgun's pierce, the laser, LINE OF SIGHT, the cards + THE PICK, the arrivals (beams, order, counts by players, the 64 cap), the walker's swipe + touch, the swarmer's packs + lunge, THE BRUTE'S WARNING + stomp, THE OVERLORD (land · SLAM · CAST · half health · LIGHTS ON), THE CRASH + THE BLACKOUT, a wave ends when cleared, down + revive, the second wind, THE DROP-OUT RULE, the score + the awards + CALL IT A NIGHT + THE CEILING, OVERTIME, the lab's switches | `tests/lightsout-engine.test.mjs` (26 tests) |
| the lockstep's STALL · IDLE · WAKE rules; a recorded log replayed = the live result; whole matches of the real `net.js` on the in-memory database (the stall, own-ack, the delay, idle = the same tick everywhere, a refresh, a late join, the desync alarm, the seats) | `tests/lightsout-net.test.mjs` |
| the server half (pure) + its wiring — **P4: THE BOARD's verdict (solo / team, the row it would write, lab + unfinished = never), A SEAT IS NOT A PLAY, THE COPYCAT, THE HOLD** | `tests/lightsout-server.test.mjs` |
| the lab page as source — P4: the gun + the pick travel as bytes, PRACTICE is local (no database import), a switch never leaves the phone, the view's draw makes nothing in a frame | `tests/lightsout-lab.test.mjs` |
| **P4 — THE DROP-OUT RULE on the in-memory database (plain · rollback): a phone vanishes → the room waits 8 s → ONE marker → its trooper is away (standing, protected); a 5 s hang is never marked; a 12 s refresh is woken through the log; only the lockstep can say AWAY (a chunk's 255 = STOP)** | `tests/lightsout-net.test.mjs` |
| **P4 — the lab in Chromium at 390 × 844 (LOCAL runs): the gun pick by real taps (kept, through the log), THE PICK's sheet by a real tap, THE CRASH · THE BLACKOUT · THE OVERLORD's bar · LIGHTS ON with four local phones in step, the end card (the awards, replay = live, a lab run never counts)** | `tests/integration/lightsout-lab.mjs --only=p4` (30 checks) |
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
