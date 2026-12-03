# LIGHTS OUT — P6: THE WORLD'S LOOK (Dec 3 2026 — the rooftop, day + night; characters + effects polish is P7)

The real run is drawn on its rooftop, in 3D, by day or by night: the two roofs at the arena's real size with the cover on P4's footprints,
the helipad, the glowing railings, the approved skylines as a far band, the streets below with traffic, a sky variant from the match's
seed, and the four moments read off the engine's state. A solo run no longer waits on the network. The game's doc: `docs/lightsout.md`
"THE WORLD" · "SOLO RUNS ON THE PHONE" · "THE NUMBERS — P6".

**RE-PUBLISH: NO** — `database.rules.json` is untouched. The solo fix writes the same paths the rules already take (a multi-path write of
the seat's own chunks + hashes + heartbeat); THE LOOK rides in the seed the host already writes.

## OPEN FOR BEN
Nothing genuinely new to decide. The calls this pass made are below — each yours to overrule.

## WHAT GROUP 0 FOUND — SOLO NEVER WAITS ON THE NETWORK
- **Your panel was right on every line.** A solo run went through THE OWN-ACK GATE like a room: every chunk waited for the server's
  answer before its tick counted — those were the 2,466 OWN ACK waits (rollback hid each one); the one answer that took longer than the
  1.5 s rollback window was the freeze. The three zeros were how the panel counts: WRITES/S and DOWN are rates over the last second (0
  once the run is over), ROUND TRIP times OTHER seats' chunks (a solo run has none).
- **The fix is the engine path** (`net.js`: `solo`): a one-seat run counts its own chunk the moment it is sampled — the world is on the
  clock every frame, whatever the line does. The log leaves BEHIND the run, one write a second (chunks + hashes + the heartbeat; a cut
  line queues it), the end waits for the last of it (`net.settled()`), THEN the server replays the tree exactly as before. A room of two
  or more is untouched (the own-ack gate stays for its confirmed world).
- **Measured** (the emulators; the lab's `?spike=300`: 30 % of the writes hang 150 – 600 ms, what a slow 5G line does):
  | | own-ack waits | hangs ≥ 250 ms | freezes | writes a second | replay = live |
  | --- | --- | --- | --- | --- | --- |
  | before (P5's code, a scratch worktree) | 58 (+ 134 short) — the world 22.6 s behind in a 37 s run | 47 | 0 here (none past 1.5 s) | 12 | ✓ |
  | after | **0** | **0** | **0** | **0.9** | ✓ the phone's + the server's |
  The line CUT for 14 s mid-run (`?cut=4&back=14`): 0 freezes, the run ends inside the cut, the log lands when the line is back, both
  replays = live.
- **The panel** says what it measures now: `SOLO runs HERE · log: n sends · n waiting`, `ROUND TRIP — (solo: no other seat to time)`,
  the writes' total beside the rate.
- **The test you asked for:** `tests/lightsout-net.test.mjs` — a solo run with the line cut for most of it finishes with 0 freezes, 0
  waits of any class, the world on the clock in every frame, and the replay of the database's log = the live run (plain lockstep + the
  rollback window); + one write a second, a refresh with no hole, a room of two still waits. In a real browser: `lightsout-lab.mjs
  --only=solo` (12 checks).

## WHAT WAS BUILT
- **Step 0:** your Dec 3 decisions → `docs/games/plan.md` "LIGHTS OUT" (P5 passed; THE BRUTE lands in P7, the Grok mocks dropped; THE
  ROOF; THE BLACKOUT by night + by day; the SKY VARIANT; THE CRASH; THE CAMERA stays at 50°) + the card lab export (0 open FIX marks).
- **Group 1 — THE ROOF + THE SKY** (`look.js` · `world.js` · `view3d.js`; rules untouched): the rooftop in code at the arena's size —
  the floor (the roof's concrete at two scales + a paint map made at the start: panels, seams, stains, the helipad's ring + H, the safety
  lines, the cover's contact shade + its sun shadow by day), THE COVER on P4's exact footprints (an AC unit, a water tank, crates, a
  vent, the radio antenna, an AC duct), THE HELIPAD (the H lit by night), THE RAILINGS (cyan + glowing by night, plain metal by day),
  the walkway + the lower roof, the beam points; THE SKYLINES as a far band (the packer's `--only=world`: 67 + 58 KB), the four SKY
  VARIANTS as a grade, THE STREETS BELOW in code (instanced blocks, lit windows, street lamps, 150 cars moved in the vertex shader), THE
  MOTHERSHIP overhead. Night = neon (the bloom on layer 1 at half size, light pools in the floor's shader, no real light); day = the
  sun + painted soft shadows.
- **Group 2 — THE MOMENTS** (from the engine's state, each proven on a fresh view): wave 4 the walkway slams down + the lower roof's
  lamps one after the other · wave 7 the scout streaks across the skyline into the corner (a flash, a short shake, the wreck burning
  green) · wave 8 THE BLACKOUT (night: the city's lights cut; day: the mothership over the sun; a flashlight cone a trooper; the aliens'
  green glow) · wave 10 the helipad lit for the overlord's landing. THE LOOK: the host's AUTO · DAY · NIGHT, written into the seed.
- **Group 3 — SPEED:** the tiers (FREEFALL's way), the background at half resolution, no MSAA on a sharp screen, the bloom pass draws
  twins, zero garbage in a live frame; the table below.
- **Group 4 — PROVE + DOCUMENT:** below.

## THE CALLS THIS PASS MADE (each follows the prompt, the plan or a pattern the project already uses — yours to overrule)
1. **THE CAMERA SHOWS THE WHOLE ROOF** (50°, fixed; the trooper ≈ 42 pt tall at 390 pt) — not P3's thumb-width follow camera. Your line
   for it ("the skyline fills the top band beyond the far railing, the streets show below the near railing") only holds with both
   railings in view; every beam, the gap and the far corner stay on screen. If the cast reads too small on your iPhone, a follow
   camera is one function (`view3d.js#fitCam`).
2. **THE LOOK RIDES IN THE SEED** (bit 0 = night, bit 1 = the variant): locked for the match, the same on every phone, no rules change,
   no new database field. The lab's start screen has AUTO · DAY · NIGHT "when you host".
3. **THE COVER IS BUILT IN CODE** on the gray boxes' exact footprints (the Space Kit's props are all one grey and gave no AC unit); the
   kit's props are not shipped. Colours: off-white AC units with a teal stripe, a teal water tank, slate-blue crates, galvanized vent.
4. **THE LOWER ROOF SITS HALF A METRE LOWER** (a view's number: the rules are flat) — the walkway is a short ramp, and before wave 4 a
   DRAWBRIDGE standing up on the lower roof's edge (your plan's "a walkway slams down").
5. **"HIDDEN UNTIL WAVE 4"** = out of play, not invisible: by night the lower roof is dark with its lamps off, by day dim; then it
   lights up and its edge lamps switch on one after the other from the walkway outward.
6. **THE DAY BLACKOUT DARKENS THE ROOF ONLY** — the mothership slides over the sun and the roof falls into its shadow while the city
   stays in sunlight (the contrast sells it). By night the skyline + the windows + the street lamps go out; the cars keep their own lights.
7. **THE FLASHLIGHTS LIGHT THE FLOOR + THE COVER, not the bodies** (a cone in their shaders — no light): in the blackout the cast is a
   dark shape with its glow + its ring. Lighting the bodies inside a cone is a characters' job: P7.
8. **SUN SHADOWS ARE PAINTED** (the cover's + the railings', along each look's own sun) + the cast's blob shadows. A real shadow map on
   the top tier did not fit: it would skin the whole horde a second time. Named, not built.
9. **THE STREETS SHOW THROUGH UNDER THE LOWER ROOF** (it is drawn as a thin slab): a camera above + in front of a roof would see the
   building's own wall there, never the street — the slab is what makes "the streets show below the near railing" true.
10. **THE SCOUT STREAKS IN FROM THE FAR LEFT of the sky band** with a green trail; its hull lies on the wreck's debris. The fire is the
    burst's own sprites (P7 polishes it).
11. **NO MSAA ON A 2× / 3× SCREEN** (the other 3D games' rule; a 1× desktop keeps it) · **THE BLOOM PASS DRAWS TWINS** · the walker +
    the trooper have no glow twin (no glow map) · the budget lines raised for the view (16 modules / 350 KB; `firstKb` 750).
12. **The lab E2E launches Chromium with the GPU flags** (as the models lab's check): without them headless Chromium draws WebGL in
    software — an EMPTY 3× scene read 48 fps there, the full one 42; with them 60.

## THE NUMBERS — SPEED (the Beelink, Chromium on its GPU, 390 × 844 @3, a 4× CPU throttle — `lightsout-lab.mjs --only=p6bench`)
The busiest frames: 64 aliens (walkers, swarmers, 7 brutes, THE OVERLORD at wave 10) + 4 troopers with EVERY gadget at level 3.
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
The first measure read ~42 fps: the E2E was drawing WebGL in software (an EMPTY scene read 48). `--only=p6diag` named it; on the GPU it
is 60.0 with everything on. Your iPhone is the real proof: the meter's line on `?fps=1`.

## THE RUNS (the Beelink, this pass's own emulators + `serve.mjs --emu`)
- Unit: `node --test tests/*.test.mjs` — **3,265 / 3,265** (LIGHTS OUT's own: the new `lightsout-world.test.mjs` 7 · the net's 3 SOLO
  cases · the 2,000-seed replay + rollback sweeps unchanged: the rules + the hash are untouched).
- The lab E2E `lightsout-lab.mjs` (Chromium ON ITS GPU), every section: the whole file once = **278 / 285** — the 7 reds were two small
  real ones (a NET-panel line one row too long at 390 pt · the LOOK buttons shared the gun buttons' class, so "two gun buttons" read
  five) and five in the new checks themselves (the pad's pulse floor · a boolean compared with 1 · the refresh check's fresh view
  loading past the moment / reading the mothership for the scout); each fixed and its section re-run green: `phone · solo · p6early ·
  p6moments · p6sizes` **106 / 106** · `p6refresh · p4` **56 / 56** · `run · refresh · p5` **69 / 69**; `desync · drop · wake · away ·
  delay · feel · rollback · bench · p5bench · p6bench` green in the whole-file run (their code untouched since). Not one single
  all-green pass of the whole file (≈ 55 min) — named.
- `lightsout-cross.mjs` — **7 / 7**: Node = Chromium = WebKit on 300 seeds + the recorded logs + 60 rollback seeds (the rules unchanged).
- `lightsout-models.mjs` — **23 / 23** (the burst's twin, the lights on every layer) · `lightsout-packer.mjs` — **6 / 6** (13 files,
  byte-identical twice, = the committed ones: the two skylines too).
- The smoke test — **31 / 31** · the rules tests — **121 / 121** (untouched) · the `/api` tests — **85 / 85** · the cloud job's other emulator tests (progression · sightings · lab · vault-2b · vault-2c · daily-module · password · coastclear · friends · holdem-server) — **109 / 109**.
- No harbor group is touched. Every server this pass started (the emulators, `serve.mjs --emu`, a scratch `serve.mjs 5174` for the
  "before" measure) is stopped at its end; the scratch worktree is removed.
- Pictures: `Downloads\NEON\lightsout\p6\` — `early-<look>-<variant>` (the four skies) · `walkway-*` · `crash-*` · `blackout-*` ·
  `overlord-*` (each by day + by night) · `size-*` (402 · 430 · 1440 × 900 · sideways).

## THE CLOUD
The final push (the ci tag): the tests workflow — its result is on the commit on GitHub.
