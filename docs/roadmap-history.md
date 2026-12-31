# Roadmap — what shipped, in detail

Everything that shipped, with its checklists, newest work near the top of the Oct 2026 block (moved out of ROADMAP.md on
Oct 20, 2026, so the roadmap stays short; add new detail here when a feature ships).


### ✅ CITY 2.0 — POLISH 5: THE LOAD, THE SPEAKEASY'S GLASS, THE COLOURS, THE HYDRANT, THE SKY'S MESSAGES (Oct 25, 2026) — `docs/harbor/passes/polish-5.md`
- [x] THE LOAD: the LOAD LOG (&debug=1, folded; harbor().loadLog; tests/integration/load-log.mjs); the causes measured + fixed — the screen's
      entrance transform under the title's rects, the late fonts, the live weather after the reveal (now kept per device + waited for +
      blended slowly), the clouds + the weather's modules in the dark, a load tier step before the reveal, the canvas at 100lvh; `load` +5
- [x] THE SPEAKEASY + THE DOCK: the hush sign ice-cyan (white-hot cores, tight halos, bold blocks, the room dimmed), single big panes, the
      window box gone, JOIN + HOST always lit, the music toast gone (the button's OFF look, an aria-live line, the muted hint)
- [x] THE COLOURS: Rosie white + navy + black stacks, the wheel heritage red, the gondolas one navy (one glow each); the lights proved
      unchanged (pixdiff); the crabapple to the maple's standard
- [x] THE PROMENADE: the fire hydrant (the dog's sniff, the hot-day spray + a kid + the wet patch, its synthesized hiss), the trash round off
      screen, every forced event from the fire (workers, the raid ~7 s, the dance, the bus, Rosie, the timetable), the walk-up's hands, the cab
- [x] THE SKY: the barnstormer removed, the real ₿ + the festival launch, sky messages 3 × 16 crisper + the clouds behind / thinned, the
      drones crisper, the banner plane a 1920s biplane on a slack tow line (lagging, gusting, fluttering), the periscope's sonar ping
- [x] The owner's add-on: the slanted glass tower's crown in ice neon; the lobby-line feasibility shots (docs/harbor/refs/lobby-line/)

### ✅ CITY 2.0 — PEO: THE PEOPLE'S MOTION (Oct 25, 2026) — `docs/harbor/passes/peo.md`
- **Measured first** (`harbor().people.rigs()` + `people.cost()`: every drawn figure's rig on screen per frame; Chrome with the GPU at 60 Hz, 402×874, tiers 2 / 1 / 0 + 4× CPU): the city at 30 fps ("calm") 9–15 % of an afternoon with 1–3 flips to 60 per 30 s as the sky changed (walkers were no 60-fps reason); a partner's feet 27–29 px/s of slide round the lead at turns (3× its speed); the planner's new block 3–6 ms (13–33 ms slow) inside one frame; positions even, never pixel-snapped; the work 3 ms a frame.
- **Fixed:** `people.moving()` → `'people'` in `scene.js#fastNow`; `people.js#gait` integrates each member's own path into its stride phase (`folk.js#strideLen`); `people.js#warm` plans 70 s ahead in `requestIdleCallback` (the cache cap 40 → 80).
- **Real walking:** `FOLK.speed` walk 1.57 (1.3 m/s) · stroll 1.2 (1.0) · brisk 1.8 (1.5) · kid 1.57 · jog 3.1 (2.6); `STEP(L, v)` ≈ 0.65 m · √v (a stroll 92 steps a minute, a walk 105, brisk 112, a jog 150; ± 6 % `L.stride`); the ladder carriers' common stride.
- **The dancers** (`wands.js`): periodic + continuous poses (the wave's one-beat hand-over, the point's 2-beat arm cycles landing on the beat, the spin's blended arms, the swing without the whip, a one-beat crossfade, the follow-through through the boundary, the bend capped at 1.15, the lag in every phrase, no wand twitch): max 0.10 rad a 120-Hz sample, 0 browser-frame jumps (was 2.3–2.6 rad every bar).
- **Tests:** e2e-harbor `motion` (the `street` job; `promenade` → `city`), `tests/harbor-people.test.mjs` +2 (the arms at 120 Hz, the step vs the speed), the pace test re-based.

### ✅ CITY 2.0 — C2: CLEANUP 2 + THE OWNER'S REVIEW FIXES (Oct 25, 2026) — `docs/harbor/passes/c2.md`
- **The TR-3B**: `CHASE` t0 34 → 29.2 + dur 3.4 → 2.72, `JETS_GONE` drives everything after (the run 50 → 44 s); the chase's F-22s 0.2 W; the sign + the promenade's lamps stutter shallow then rise as the power returns; the far drain strips drawn after the far layer only.
- **The raid**: `spotTargets` / `spotTour` / `spotOn` (only windows + doors, seeded, linger / glance / sweep / dart); the officer walks onto the promenade in front of the facade; his sweep stretches to the green (70 → ~59 s).
- **Rosie + the boats**: two cached headings blended every frame; `churn()` + the stern's wake; `openAt` (the turns in open water); the second sloop out on a phone.
- **The workers**: one extension ladder (`tallLadder` / `ladderAt`), the stepladder (`stepsAt`), every prop in hands (the kit, the can at its real size, the newsstand, the platform, unload).
- **The cab's door** (`cabDoorLeg`, `drawDoorOpen`); **the trash can** (`CAN` h 1.24 r 0.4, by the post, strapped).
- **The preview panel** (full screen, START NOW / 3 S / 5 S + the 3-2-1 chip, search, RECENT, `R.SECTIONS`; `cityLive` `delay`).
- **Cleanup**: the harness (90 s launch + one retry on CI, `[net]` warnings), `STRINGS_ON` + `CART_SHOWN` gone, `shots.mjs --cast`; the Firebase upgrades on `deps/firebase-upgrade` (b2487bf: admin 14.5, SDK 13.0.0; CI green; not merged).

### ✅ CITY 2.0 — THE TR-3B's MUSIC, THE F-22, NO TRAFFIC DURING THE LEGENDARIES (Oct 25, 2026) — `docs/harbor/passes/the-tr-3bs-music-the-f-22-no-traffic.md`, `docs/audio.md#the-tape-stop-in-web-audio`
- [x] THE TAPE STOP IN WEB AUDIO: the owner's panel proved the bend alone killed the song (iOS Safari stalls a media element whose
      playbackRate changes; a reload keeps the bent rate) — now `audio/tape-stop.js`: the song's MP3 frames walked (`core/mp3-slice.js`,
      all 91 files CBR + a Xing frame) and ~42 s decoded from where the element is, a buffer source crossfaded in while the element pauses,
      its rate ramped (~0.5 ×) with two oscillators for the warble, the song position the exact integral (`core/tape-math.js`), the element
      seeked + played + seen moving before the fade back, a watchdog reload, aborts on a dead graph / hidden page / new song; the element's
      playbackRate is never assigned; the AUDIO panel's `ON THE TAPE` row; `tests/tape-stop.test.mjs` (8), `tests/mp3-slice.test.mjs` (3),
      e2e-harbor `tape` (13 checks; the `wild` cloud job), `tests/integration/tape-preview.html`
- [x] THE F-22 (`jets.js`, one shared jet): the faceted chined body, the gold bubble canopy with a hot spot, raked intakes, the diamond
      wing + stabilators, twin canted fins, serrated 2-D nozzles, closed sawtooth bay doors (no stores outside), gunmetal with a specular
      spine line + per-panel tones, low-vis grey markings, heat haze + a hint of motion blur on full burn, the night strips moved; the
      chase's jets W × 0.235 (was 0.2); three passes at 1440 + the chase at 402 at night + the air show by day; the panel's labels
- [x] NO TRAFFIC DURING THE LEGENDARIES: `core/harbor-legend.js#trafficHold` ([t0 − 4 s, the jets gone + the power back] / the saucer
      gone); the back road's spawns (`harbor-traffic.js`, keyed by the hold), the buses + the cabs (`harbor-people.js`), the workers'
      shows on a legendary night (`harbor-workers.js`), the street under the dock (`roadlight.js`: no new pass, none that began under
      it; its lamps die with the city via `motorcar.js#lamps`), a forced raid never starts under one; the scene knows a seeded
      legendary a minute ahead; `people.traffic`, `legend.hold` for the tests; unit tests in the legend, traffic, people + workers suites,
      the legends E2E group
- [x] plan.md: the owner's Oct 25 notes, part 2 (the tape stop decision, the F-22, the traffic rule, the trash can, the panel rework,
      onboarding + solo, the neon moon, the 8b2 review)
- [ ] Known: WebKit not run here (Playwright's download stalled twice); the panel's forced run doesn't postpone a worker's truck already
      scheduled in that minute (seeded nights avoid it)

### ✅ CITY 2.0 — PART 8b2: THE LIFE, PART 2 (Oct 25, 2026) — `docs/harbor/passes/part-8b2.md`, `docs/audio.md` 8b2
- [x] Step 0 — the owner's Oct 25 notes in plan.md
- [x] Group 0 — the TR-3B's frame cost (60 fps only during the F-16s; `legends.active()` for everything else a legendary does), THE DRAIN
      AUDIBLE (`DRAIN_M`: 0.58 × floor, ±2 % wow + ±0.7 % flutter, 2.6 kHz, a −3 dB duck; `BEND_FLOOR` 0.55), the boat whistle + horn +1 dB,
      THE BENCH's three reserved seats, the ducks + the raccoon removed (63 city-sound slots)
- [x] Group 1 — THE WORKERS' QUALITY PASS: clothes per trade (the cop's custodian helmet, the white wing's pith helmet, the painters' caps +
      smocks, bow ties, belts, aprons, gloves, the washers' bibs; pale cloth pale at night), lifts (`pick` / `set` / `raise`), rung-by-rung
      climbs (`CLIMB`), strokes (paint, paste, squeegee, sweep), weight (`HEAVY`), the long ladder carried by two, every leg blending out of
      the one before (`BLEND` 0.34 s); the folk preview's rows
- [x] Group 2 — THE RAID (`core/harbor-raid.js` + `screens/harbor/raid.js`): the schedule after the bootleggers' nights (+ 12 % of party
      nights), the convoy on the near lane timed to green, the police car model + its beacon, the power cut + the shades + the pole, the
      officer's flashlight, the wash (a slow alternation; tier 0 lite), the crowd's reactions + the doorman, the lights' return, the sounds,
      the panel's THE RAID; + THE RAID FROM THE FRONT (the owner's add-on: the front street's patrol car, its spotlight's crisp beam + hard
      circle sweeping the facade)
- [x] THE FIX (the owner's add-on) — the TR-3B blacks the city out again and wins over the party show (`PT.on` × the remaining power); E2E
      with the party on + off
- [x] Group 3a — THE CABS (`core/harbor-cabs.js`): the night's calls at the truck stop, drops round the nose to the side door, pick-ups with
      the hail, the TAXI lamp lit when free, the riders in the crowd's budget
- [x] Group 3b — ROSIE + EVERY BOAT IN 3D (`boat3d.js` + `boat-models.js` + `boats.js`): the mesh kit, five models, Rosie's natural turn
      (bow-first home, the swing in view, astern into the berth; the timetable unchanged), the fishing tug's dawn swing, the live wheel,
      smoke, running lights, wakes, reflections, the heading-keyed sprite cache, the bulbs' CHASE hook (Part 10), `&force=rosie-turn`
- [x] One A-B-B-A round (TR-3B dark / dying / + party, the raid, Rosie by day + mid-turn at night): same or faster everywhere (docs/harbor.md)

### ✅ CITY 2.0 — PART 8b1: THE LIFE, PART 1 (Oct 25, 2026) — `docs/harbor/passes/part-8b1.md`, `docs/audio.md#8b1`
- [x] Group 0 — Polish 4's fixes: THE SURPRISE FLYBY ~twice a month (never on a legendary night; 3–4 jets), the signal heads face their own
      traffic, wordA's real limits (a 5-letter word already in the biggest font that fits), a billboard swap shows at once by day, the van's
      night paint; THE BEAT's SAFETY RULE (punch only when the heard offset is confirmed within 45 ms, else a breathing pulse; the readout says
      which + why) + a forced show plays a party song; Grok's second-try sounds (tv-murmur, the trash truck's arrive / depart, the TR-3B's
      presence + power failing + power restored — saturated so a phone hears them) + THE DRAIN dramatic (~0.56 × + a warble + 900 Hz); the
      blackout's last lights (the SPEAKEASY diamonds + rule lines, the tug + taxi windows, the cottage in the water, the café globes, the uplights)
- [x] Group 1 — THE WORKERS' SCHEDULE: `core/harbor-workers.js` (the timetable: fixed regulars to the minute, windowed shows, never two at
      once, the weekly shows, cause + effect seeded by the night) + `core/harbor-crew.js` (itineraries on the people's map: real doors, ladders,
      the roof by its hatch, the catwalk; trucks at the bus's stop as the back road's leaders; the traces) + their clothes, poses + gear
      (folk.js, gear.js) + their props + the billboard's sheets + the blade's Monday repaint (workers.js) + the dump + stake trucks; the roof
      board keeps yesterday's poster until the billposter, the blade is the week's; a dead bulb / a lamp's bad night / a dead gooseneck fixed
      next visit; the WORKERS panel rows; tests + the `workers` E2E group
- [x] Group 2 — THE WILDLIFE (`core/harbor-wildlife.js`, `screens/harbor/wildlife.js` + `fauna.js`): docs/harbor/passes/part-8b1.md#group-2
- [x] Group 3 — THE WITNESSES (`core/harbor-witness.js`: look up → run → the promenade empty → people + the regulars back; the TR-3B's stare)
      + THE HARBOR's TIMETABLE (Rosie's day, the fishing tug, the hourly bell, the noon whistle + its plume, the dinner cruise's horn — the
      big ones dip the music); the hour-by-week planning table; one A-B-B-A round (a natural busy noon: same; a party night: same)

### ✅ CITY 2.0 — POLISH 4: THE OWNER'S FP3b + 6b REVIEWS (Oct 25, 2026) — `docs/harbor/passes/polish-4.md`, `docs/audio.md#polish-4`
- [x] Group 1 — THE TR-3B: the lag found (the tier stepping mid-event = two full rebakes; the sprites baked on the frame it came on screen)
      → a legendary holds the tier, the sprites baked ahead; THE TOTAL BLACKOUT (`blackAt` pure: dying from the entry side, dark through the
      crossing + the jets, back far skyline → near rows → the sign → the harbor → the promenade, stuttering) + THE DARK CITY bake (no
      floodlit crowns); the craft's size kept, more texture (matte skin, engraved seams, sawtooth panels, the hub) + THE CIRCUITRY with
      racing pulses; the orb on the centroid
- [x] Group 1 — THE JETS: a real F-16 (canopy + pilot, chin intake, strakes, the fin + a flag, two-tone camo, panel lines, star-and-bar,
      AIM-9 / AIM-120 / a tank); THE ROAR IN SYNC (prefetched, its plateau's middle on the clock, panned with them); THE AIR SHOW as two
      straight diamond flybys + ribbon smoke + the eased missing man; THE SURPRISE FLYBY (~2 evenings a week, golden hour → 11 pm)
- [x] Group 2 — the mirror-silver saucer (a glass dome, the orange underbelly the beam overtakes, a concentrated beam); the premium
      barnstormer (struts + wires, a radial engine, the pilot's scarf) looping AROUND THE O + threading the last N in thick lasting smoke;
      the 22° halo a thin ring + rarer sun dogs; the aurora's real colours; the drone show = a MESSAGE + its hum heard; skytyping's
      sun-aware halo; the beams in fog volumetric (`fogbeam.js`)
- [x] Group 3 — the doors (eased swing at 60 fps, a straight approach + the steps, the lamps flooding them, the left lamp centred); the
      dance circle (each dancer's own fluid moves on the beat, spread round the compass); CHESTNUTS bold + the stove's glow + smoke; the
      date stone set into the parapet + aged; the ivy removed; the bus cream over navy (its door 6–9 s); THE VEHICLE KIT (Model T, Model A,
      Packard, roadster, coupe, van, Checker cab — both roads, never the same twice, party underglow) + the back road's pure traffic; the
      hidden lamp behind the blade + stronger uplights; the facade's blackout
- [x] The owner's add-ons: THE WINDOW WORDS (4×5 / 5×5 / 5×7 by the windows' aspect, the face dark, bridged warm letters), THE SIGNALS
      (one head a pole, a tight halo, no green haze), THE POSTERS (no warm fields), THE PEOPLE CALMER (the counts per band, linger more,
      the speakeasy secret, the party line + the doorman, arrivals spread)
- [x] Tests: the unit suite 638 (+ the blackout, the chase, the flyby, the jets in sync, the air show, the barnstormer, the halo, the
      drone message, the traffic, the people's counts + the line, the posters); E2E legends / sky / life / speakeasy / promenade /
      people / windows green locally; the cloud run (`[harbor]`)
- [x] Perf (A-B-B-A vs 3637716): the TR-3B arriving the same, the blackout FASTER (−2.8 ms t2), a party night + the dance the same after
      one fix (tier 0's cap)

### ✅ CITY 2.0 — PART 6b: THE SPECIAL SKY (Oct 24, 2026) — `docs/harbor/passes/part-6b.md`, `docs/audio.md#6b`
- [x] Group 0: the FP3b flaky probes (tier pinned, polled, the far reading a warning); Grok's life + workers + wildlife sounds (28 slots)
- [x] THE UFO ABDUCTION + THE TR-3B (the power drain in columns, the sign's glitch, the tape stop) + THE F-16 CHASE (Mach diamonds); seeded
      ~1.5 nights a month each, never two in a row; lazily loaded; &force=ufo / tr3b (+ &lgs=); the `legends` E2E group
- [x] THE AIR SHOW + THE MISSING MAN (holidays on the clock); THE BARNSTORMER through the letters (an overlay, the strokes cut out)
- [x] THE BALLOONS premium + the whole sky + the ₿ + the alien head; SKY MESSAGES in one layout (pages, the biggest letters, the sign
      a ghost, jets typing, the drones' fleet by page); SKYWRITING cut; the banner under SPEAKEASY with the tagline fading
- [x] The everyday sky: the geese's V + the bats' flight (pure: harbor-flight.js), Rosie backs in, the helicopter's depth, fluffy
      contrails, rarer meteors + their art + the fireball, City 1.0's aurora re-fit + its reflection, the rainbows tall, the real moon
      (NASA LRO, turned to the player's sky), THE DIRECTOR (budget + priorities + the 10-min readout line)
- [x] The clouds (high first, solid cumulus at night, no puffs under a deck, longer softer cirrus, evolving, the veil + the 22° halo),
      the arch higher + seasonal (pow 0.75), the lighthouse beam + the beacons in fog

### ✅ CITY 2.0 — FP3b: THE PEOPLE WALK RIGHT + REAL DOORS + THE DANCE CIRCLE + THE FACADE (Oct 24, 2026) — `docs/harbor/passes/fp3b.md`, `docs/harbor/review-3.md` §C 7–13
- [x] THE FACING: one 2.5-D rig from the heading (side / 3/4 / front / back), turns blended at corners + poses (through the front),
      partners in the lead's frame stepping into a chat; the walk cycle with straight stance legs + a pendulum hip, the swing knee, the
      counter-swing; a run cycle for joggers; no skating on a diagonal (x + y); the pace +12 %, shorter steps; sitters in cloth away
      from the oak + a light edge, the bench's iron dark green
- [x] REAL DOORS: the side door + the barbershop's swing open, people step through, they shut behind them (the amber stairwell + a
      crisp spill at night); the bus's riders step up / down through its door; nobody fades on the promenade; the street-door slots
- [x] THE ROUTINES layer's skeleton + THE GLOW-WAND DANCE CIRCLE (party nights at the peak: dancers out of the side door, moves on the
      beat, neon wands racing / strobing / glitching with short trails, watchers clapping + bobbing, the floor spots; tier 0 four, no trails)
- [x] THE FACADE: speakeasy.js split (geo / blade / bake), the ivy as climbing vines to the parapet, the carved EST. 1924 tablet, the
      warm limestone trim (grain, crisp shadows, soot); the window box under the sill (the TV window clear)
- [x] THE JETS +3 dB + a deeper dip; THE BUS cream over maroon with period detail
- [x] THE VENDOR SPOT at the front curb by the compass, shared by time; THE CHESTNUT ROASTER (no umbrella: a stove, a tin chimney, a
      lantern, smoke in the real wind, a drizzle hood) wheeled in + out on its evening in the cold months
- [x] Tests: the diagonal stride, straight legs, no heading snap, no fades, the dance circle, the vendor spot; the `life` E2E group;
      the NO SMOKE probe gated; docs-only pushes skip the quick workflow

### ✅ CITY 2.0 — FP3a: THE FIXES EVERYONE SEES + THE CLEANUP + THE PEOPLE'S COLOURS (Oct 24, 2026) — `docs/harbor/passes/fp3a.md`, `docs/harbor/review-3.md` §C 1–6
- [x] The barber pole's party check off the glass's LED core (a test bug — the pole was right), a hard check again
- [x] THE SURGE on every music start (the first tap, the music button back ON, a rescue): one start detector, a 10 s cooldown, pending
      instead of lost (the intro, a race), lit vs unlit from the sign on screen, the day's peak + bloom held ~300 ms longer
- [x] THE DEBUG STRIPS: the readout + the AUDIO panel as DOM strips at the top under the corner buttons, folded to one line by a tap,
      remembered per device; the readout's weather lines (source, slot, age, WMO, the layers, visibility → the city's state)
- [x] THE WEATHER BY LAYERS (pushed early, ef63851): graded fog (dense < 300 m with a fog code; `mist` otherwise — no banks, no horn),
      `opaque` (low + mid) shuts the sky, a high `veil` keeps the sun; the raw answer in the server's reply; 45-min freshness;
      `&wx=mist|stratus|highovercast`
- [x] THE LOAD GATE: resizes coalesced in the load window, the title's rects measured not reported, the city dark until its first full
      frame + ONE fade in, the boot screen kept until the Harbor's module is in, no stretched layers, no tier step during load; the `load`
      E2E group; `shots.mjs --load --net 3g --cpu 4`
- [x] THE CLEANUP (no look change, pixdiff): `core/harbor-light.js` (one light module), no sound inside a painter (ticks + cues), the
      facade's `power(k)`, the placeholder people + parked traffic deleted, props.js split, leftovers + stale comments
- [x] THE PEOPLE: ~25 % slower with per-person variety, real muted 1920s colours by day + skin + hair + the brim's shadow + a lit /
      shade side, a deep silhouette with a warm rim on head + shoulders at night, the cap by tier (12 / 9 / 6) + no roof guests at tier 0,
      the bus door shutting 3–5 s after the last rider
- [x] Tests: unit 601; e2e — `neon` (the music starting ×6), `core` (the strips ×8), `load` ×8 (new, `city` job), the pole + the night
      bed's race fixed; smoke `GAMES=cipher` green

### ✅ CITY 2.0 — PART 8P: THE PEOPLE + THE SPEAKEASY POLISH CARRY-OVER (Oct 24, 2026) — `docs/harbor/passes/part-8p.md`, `docs/audio.md` 8P
- [x] Section 0 (its own commit, 7dc3a8d): the barbershop front crisp (the gilt arch rebuilt, the glass's haze + the door card gone), THE HUSH WORD
      SIGN (Ben's add-on: bare neon tubes in the lower-right upstairs window, only while a lobby is open — 2 × 2, 11.1 pt at 390;
      `&force=hushsign&hush=JAZZ`), three awning lamps, crisp lamp globes, the TV bluer, SLIP / STREAM (+ RUM / RUNNER, OVER / CLOCK) stacked,
      an oxblood brick street + flat cobbles, the crosswalk lit, the basement window (copper, shadows, the beat), the lamps' life; the speakeasy
      + people sounds, the jets' duck; CI: 4 parallel jobs, the full suite only on a `[harbor]` push, flaky visual checks → warnings
- [x] The people: planned per seeded block in two overlapping phases (`core/harbor-people.js`), three depth passes, 1920s silhouettes with a
      stride-locked walk (`folk.js`), the bus (stops left of the crossing, away on green), the cart placed right of the inlay, the roof's guests,
      the lobby line (`&force=line&n=6`)
- [x] Tests: unit 590 (`harbor-people.test.mjs` 12), e2e `people` 10/10 (in the `street` cloud job)

### ✅ CITY 2.0 — SPEAKEASY POLISH (Oct 24, 2026) — `docs/harbor/passes/sp2.md` (the owner's 7b review on her iPhone)
- [x] THE BLADE: dark enamel for every game, the name in big bold letters filling the width (cream + gold by day, self-lit warm-white at night,
      a tight baked glow), one column a word, the bulbs on the crest + foot only, a little wider + up to the parapet; `&ad=<game>` previews
- [x] THE WINDOWS: a slim one-over-one sash with the rail high, less inside (one light + one or two shapes a room), the TV window upper-right
      (the apartment ↔ the back room), the light landing on the sills + reveals (no blobs), a bulb tint per room (late: dimmer + warmer)
- [x] THE WALL-WASHERS: a visible fixture, a soft V from a hot spot, gone within the pier's top third, no outline, dimmer
- [x] CRISP SHOPFRONT LIGHTS: the shop lamp's light landing on the mirrors, the chair, the floor; the sconce's on the door's frame + planks
- [x] THE CAFÉ-LIGHT CANOPY (8 big Edison bulbs on 3 swags between tall posts set back on the deck, clipped behind the crest) + THE AWNING lit
      from beneath at night (the cream stripes glowing, a warm rim on the scallops)
- [x] The sky sounds louder (+6 / +3.5 dB); the placeholder people hidden until 8b (`&force=placeholders`)

### ✅ CITY 2.0 — PART 7b: THE SPEAKEASY'S LIFE (Oct 24, 2026) — `docs/harbor/passes/part-7b.md` (built overnight, unattended)
- [x] THE MOMENTS CATALOGUE (`core/harbor-moments.js`, PURE + `tests/harbor-moments.test.mjs`): one entry a moment (windows, hours, light, rarity, length,
      cooldown, party weight), routines on the clock (seeded minutes) that move their room on, a legendary calendar (4 nights a year × 3 plays), the schedule
      in HOUR BLOCKS seeded by the date (~1 ms an hour; every phone the same; joined mid-way), rarity as a chance a slot (rare stays rare by day)
- [x] THE STARTER TEN + THE MIRROR DOOR, drawn live (`screens/harbor/windows.js`: the figure kit, the cat, the painters): wake · shop-open · bartender ·
      lights-out · dance · toast · sax · cat · peek · TANGO · the mirror door; the ambient life (the bartender + his shake, the regular, the sax player's sway,
      the barbershop's day with a customer every ~8 min, CLOSED before 9)
- [x] THE TV GLOW (irregular scenes, a head + the cat on the couch, a blue spill) + the LATE TVs across the skyline (`lights.js#lateTv`); NEVER FULLY DARK
      (the night lamp 3 am → the wake, the bar's last light + the sweeping 3 → 4 am), tested minute by minute
- [x] TAPS (a curtain twitch, a head peeks out, the regular salutes, the back room's lamp swings, the cat leaps off); the sound slots wired (club murmur +
      the TV's murmur as beds ducked under the music, `door-heavy` at the mirror door, `cat-meow`); Reduced motion: the states only
- [x] THE FACADE AT NIGHT: WALL-WASHERS (baked scallops of lit brick down the three piers, never a window), the blade a MARQUEE (48 bulbs, steady, a slow
      chase on party nights, the board dimmer, the gooseneck lamps gone), the STRING LIGHTS back ON as real round bulbs + their light on the parapet
- [x] THE PREVIEW PANEL's WINDOWS category (a row per moment, `&force=window&moment=<id>` for links); `shots.mjs --crop facade | upper`
- [x] e2e `windows` group (16); the speed A/B (party night tier 0 +0.5 ms of work after one fix, frames unchanged — the owner's iPhone decides)

### ✅ CITY 2.0 — MUSIC (Oct 23, 2026)
- [x] The owner's mood folders (morning 11 · day 11 · evening 14 · late 11 · party 9) → `audio/music/c2-*.mp3`: byte-identical files stored once (morning4–7 = day4–7), morning10 in MORNING + LATE NIGHT,
      evening3 = the repo's slip8 (found by cross-correlation: same audio, same timing) so listed, not copied; 112 kbps stereo, trimmed, −16 LUFS / ≤ −1 dBTP; +144.5 MB
- [x] `scripts/add-city2-music.py` — drop files in the folders, run it: dedupe by bytes, level + encode, beat grids (+ lock / kick agreement / trusted), resumable, `--reuse`, `--regrid`, `--retrust`
- [x] City 2.0's mood rule on the Harbor's own clock (`core/city-mood.js`, `core/city.js`): dawn / 11 am / golden hour / 11 pm / the party show; `&when= &speed=` and the preview panel move the music
- [x] MUSIC MOOD setting (AUTO / MORNING / DAY / EVENING / LATE NIGHT / PARTY) in both cities, saved per device; the lobby follows the host; a forced change is a 4 s crossfade, a natural one waits
- [x] The preview panel's MUSIC section (mood, SKIP, song + grid status), `&mood=`, the readout's music line; untrusted grids (15 of 51) → the kick listener leads
- [x] `MUSIC_BASE` (js/config.js) — one setting moves every music file to a CDN; the weekly-halves hook (`deckForNow`) for decks of 30+

### ✅ Stage 1 — foundation, lobby, multiplayer core, CIPHER BREACH
Static no-build site, design system, rooms + invite links, presence, rejoin, host migration, server-time timers,
wake lock, stale-room cleanup, multi-tab testing slots, Cipher Breach, open-licensed word lists, security rules, tests.

### ✅ Stage 2 — audio, LAST SIGNAL, OVERCLOCK
Web Audio engine (iOS unlock, background pause, crossfades, seamless loops), six music tracks, synthesized SFX,
settings sheet, trivia layer (Open Trivia DB → The Trivia API → 333-question fallback bank), Last Signal, Overclock.

### ✅ Stage 3 — NEURAL BLUFF + final polish
- [x] Neural Bluff: 356-question strange-but-true bank (answers, accepted variants, 3 house lies each); WRITE (60 s)
      with a gentle "too close to the truth" check and iOS-keyboard-aware layout; VOTE (30 s) with merged duplicate
      lies, house-lie padding (≥5 options under 4 players), no voting for your own lie, one ♥ like; dramatic
      time-synced reveal (who fell for it → redaction lifts → whose lie → TRUTH VERIFIED → tally); 1000 / 500 / 100
      scoring, triple-points final round; Short (5) and Standard (8) modes; no repeated questions within a room
- [x] Game-night scoreboard across all games in a room (3/2/1 points per podium, crown for the leader)
- [x] REMATCH (same game, same settings) and BACK TO LOBBY on every results screen
- [x] Late joiners watch as spectators and are dealt into the next game automatically
- [x] Installable app: manifest, icon set (incl. maskable + apple-touch), standalone, network-first service worker
      that never caches Firebase and always serves the newest version when online
- [x] Link previews: Open Graph / Twitter tags + a 1200×630 preview card
- [x] Connection UX: reconnecting / restored banner, friendly errors for bad codes, expired invites and full rooms
- [x] Boot screen inline in the HTML (no flash of unstyled content), fonts load without blocking
- [x] Accessibility/contrast fixes; Lighthouse mobile: **99 performance / 100 accessibility / 100 best practices / 100 SEO**
      (Firebase SDK loads dynamically, stylesheets are non-blocking, music downloads only after the first tap)
- [x] 8 players in 8 separate browser contexts played a full game of all four games end to end; 55–60 fps with
      8 players' live updates
- [x] Consistency pass across every screen

### ✅ Stage 4 — PULSE (multiplayer rhythm game)
- [x] Song pipeline (`scripts/build-beatmaps.py`): trim/fade/mono re-encode, beat grid searched to 0.005 BPM and
      verified against synthetic ground truth (< 1 ms), drum-aware notes on quarter/eighth slots, 3 difficulties,
      musical lane assignment, energy curve, manifest; 5 songs processed
- [x] Timing engine on the Web Audio output clock; PERFECT/GREAT/GOOD/MISS ±45/90/135 ms, strays, combo ×1–×4, chords
- [x] First-run calibration (tap along) + Recalibrate in settings + "audio device changed" hint
- [x] Canvas night drive: 3D wet-road highway, procedural parallax skyline, haze, rain, bokeh, music-reactive city,
      hit flares, streak lights, milestone surges; automatic quality tiers; 60 fps on a 4× throttled CPU
- [x] Synced multiplayer start (server time), local judging, throttled live leaderboard, mid-song rejoin/resume
- [x] Echo bonus rounds (3 per song, growing patterns), song intro card + beat-synced countdown, standings,
      podium with accuracy / max combo / judgment counts, game-night points, rematch
- [x] Host options: song (or Random), 1–2 songs, difficulty for everyone, Echo on/off; PULSE card art; hit-sound toggle

### ✅ Stage 5 — NEON PAR (multiplayer mini golf)
- [x] Custom 2D physics (`physics.js`): fixed 120 Hz steps, swept circle-vs-segment collision (no tunnelling at full
      power, any angle, thin walls, moving bars), rolling friction per surface, slopes/ramps, boost strips, bumpers
      that kick, portals, gaps you jump (or fall into), lasers/spinners/gates/blinking tiles/moving platforms driven
      by server time, cup capture with lip-outs; unit-tested
- [x] Nine data-only holes in three zones (pars 2·3·3 / 3·3·3 / 3·3·4 = 27), Full 9 / Quick 6 / Quick 3; a validation
      bot proves each is finishable at/under par and measures ace odds
- [x] three.js renderer: height-following floors, instanced neon walls, emissive glow + sprites (no post-processing),
      blob shadows, env-mapped chrome/glass/wet; ROOFTOPS (wet concrete + neon puddles, rain, props, city + traffic
      far below), CYBERSPACE (Tron grid void, data particles), NEON ARCADE (chrome cabinet, pulsing playfield inserts,
      chasing bulbs); quality tiers; geometry disposed per hole
- [x] Slingshot aiming (dotted ground line, power ring, drag-back cancel), follow camera, pan/pinch, zone title cards,
      flyover + par card, out-of-bounds respawn effect
- [x] Everyone simulates their own ball; ghosts replay each other's real shots locally (corrected by 10 Hz samples):
      smooth with 8 players whatever the network; exact re-simulation on refresh mid-roll; host migration mid-hole
- [x] Power-ups (GHOST / STICKY / MAGNET), sabotage (FOG / WOBBLE / SHAKE, earned by birdie or best score), ACE
      cinematic on every phone, birdie/eagle celebrations, 30 s countdown once half are in, golf scorecard, podium with
      aces + best hole, game-night points, rematch
- [x] Ball customization (8 colours × neon/chrome/glass × ribbon/sparks/pixels trails), from the lobby or in game
- [x] Three zone music tracks (crossfaded), synthesized putt / bounce / cup / portal / boost / bumper / pickup /
      sabotage / respawn / ACE sounds, light haptics

### ✅ Stage 6 — Room chat
- [x] Free-text chat for the whole room session (no presets/emoji reactions/GIFs/read receipts): a compact lobby strip
      that opens a full chat sheet; in games a chat button under the gear with an unread badge
- [x] Open in the lobby and every break; locked (quiet lock icon, badge still counting, no sound/toasts) during your own
      active play in all six games; spectators and eliminated / finished players can always chat
- [x] Names in player colour, grouped lines, own lines styled apart, relative times, typing indicators (onDisconnect +
      4 s idle), unread badge per device, "New messages" pill, 300-char limit with counter, quiet system lines (joined,
      left, signal lost, reconnected, removed, new host, game started, winner)
- [x] Host: Filter language (whole-word profanity masking at render time, default off) and Clear chat; last 100 kept
- [x] Rules: members only (kicked lose access at once), own messages, server time, ≤ 300 chars, 800 ms rate limit; offline
      sends queue and deliver, rejected ones show tap-to-retry; keyboard-aware sheet (visualViewport), swipe to close
- [x] Chat code loads lazily and lives outside the app store — no effect on game frame pacing or first paint

### ✅ Overclock update — four new challenges, no repeats
- [x] LEXICON (9 letters, longest word counts; every set has a 7–8 letter word — 320 sets precomputed from the Cipher dictionary sources)
- [x] TIMELINE (tap-to-order 4 items, partial credit per position; 190 sets from 18 verified fact pools with fairness gaps)
- [x] CLOSEST CALL (keypad estimate, smooth relative-error curve, +60 to the closest; 175 questions; animated number-line reveal)
- [x] REWIRE (rotate pipes 3×3 then 4×4, BFS power flow, solvable + scrambled by construction, refresh-safe)
- [x] Selection: Standard = 12 different types of 14 (no Trivia weighting), Marathon = each type ≤ 2, never adjacent, spread out
- [x] Reveal panels above the leaderboard (10 s standings for Lexicon/Timeline/Closest Call)
- [x] Rules: `w/o/g/rw` fields; E2E `tests/integration/e2e-oc-new.mjs` (8 players, host killed mid-challenge, refresh mid-Rewire)

### ✅ Overclock update 2 — six more challenges, category spread
- [x] MISSING LINK (three clues, one hidden word; typed answer with letter boxes, plurals/variants accepted, iOS-keyboard layout; 283 puzzles)
- [x] SPELLCHECK (four spellings, one right, five words; 434 American-spelling words, every wrong option dictionary-checked)
- [x] MAKE 24 (merge tiles with + − × ÷, exact fractions, UNDO/RESET; 209 easy + 47 hard sets, all proven solvable)
- [x] COMPASS (follow 3 → 7 turns in your head, tap the heading; animated replay of every round in the reveal)
- [x] SORT IT (swipe cards with tilt/fling physics or tap a side, cards speed up; 48 category pairs)
- [x] HIGHER OR LOWER (ten fair pairs, one miss ends the streak; 597 stable values in 18 stats)
- [x] Reveal panel after each of the six; first-time rules cards; HOW TO PLAY updated
- [x] Order: Standard = 12 different of 20, Marathon = all 20 + 4 spread repeats; no two of the same category back to back
- [x] Tests: tests/overclock-2.test.mjs (banks, solvability, scoring, 8-player director run, thousands of orders) +
      E2E tests/integration/e2e-oc-2.mjs (8 players, touch swipes, refresh mid-Make 24, host killed mid-Sort It)
- [x] Color Clash now asks for the TEXT color (the word "ink" confused people)

### ✅ Idle rooms close
- [x] A room with no game for an hour closes: 10-minute lobby countdown (host can KEEP OPEN), live close for everyone,
  and phones returning the next day land on the title with a message instead of the stale room

### ✅ Stage 7 — DOUBLE AGENT (social deduction)
- [x] Host options: 3/5/7 rounds, REMOTE (debate in chat) or SAME ROOM (talk out loud), 1 or 2 agents (2 only with 7+
      players; they don't know each other), clue timer 15/20/30 s, debate 60/90/120 s, 1 or 2 clue rounds
- [x] Round: BRIEFING (press-and-hold classified file; remote agent = inverted card, RGB split, shake, darker sound,
      stronger buzz; SAME ROOM = every reveal identical in size, brightness, animation, sound and haptic — checked
      numerically by the E2E) → CLUES (random order, agent never first; dossier tiles decode letter by letter; one word,
      blocks the secret word / plurals / containing it / repeats with a gentle message; timeout = NO SIGNAL) → DEBATE
      (full-screen chat or TALK IT OUT; movable suspicion pins in the pinner's colour; host ends early) → VOTE (30 s,
      changeable until locked, votes appear as pins; tie = agent escapes; 2 agents = top 2 unmasked) → UNMASKING (static,
      surveillance zoom, INNOCENT stamp or a fracturing DOUBLE AGENT; real agents always revealed; music ducks) →
      LAST CHANCE (20 s to type the word) → case-file round scores
- [x] Scoring: escape +200, caught but named the word +150, caught + missed = 0 and every innocent +100, +50 for each
      innocent who voted for an agent; podium, rematch, game-night points
- [x] Secrets never in the open room data: `spy/{code}/key` (host-only seed, the deal is derived from it so a new host
      deals identically) and `spy/{code}/card/{uid}` (readable only by that player); clue checks enforced by the host
- [x] Stability: offline on your turn = skipped, an agent who leaves for good voids and re-deals the round, rejoin and host
      migration in every phase, late joiners spectate and are dealt in next round; no word repeats within a room
- [x] Three owner tracks (spy1–3) as a crossfaded in-order playlist across rounds; synthesized reveal / agent / decode /
      pin / vote / unmask / stolen sounds
- [x] Tests: tests/agent.test.mjs (rules + 8-player match simulations), 4 rules tests, E2E
      tests/integration/e2e-agent.mjs (8 players, both modes, 1 and 2 agents, 31 checks)

### ✅ Stage 8 — PRISM DROP (falling-block battle, the showpiece)
- [x] Engine: 10×20 + buffer, the 7 shapes with standard rotation + wall kicks (unit-tested against the reference states),
      seeded 7-bag (identical on every phone), hold, 5 next, ghost, 500 ms lock delay with 15 resets, soft/hard drop,
      twist detection (3-corner rule, minis), modern scoring (level, combos, back-to-back, perfect clears), fixed 120 Hz steps
- [x] BATTLE: attack table, countering, junk with one gap per attack + incoming meter + ~1 s delay (2.5 s near the top),
      RANDOM / ATTACKERS / DANGER targeting, speed every minute, sudden death after 5 min, KO credit, KO badges (+25–100 %),
      FINAL DUEL (title card, darker world, music lift, the rival's board enlarged), announcements, Call the Winner (10 s,
      game-night bonus scaled by players left), results with KOs / badges / lines sent / combo / best clear / calls
- [x] SCORE RUSH: one song, live leaderboard, reboot on top-out, finale on the song's final beat
- [x] Controls: drag/tap/soft/flick/swipe-up gestures tuned so sideways swipes never hard-drop (2000-swipe unit test + real
      touch E2E), optional button layout, sensitivity + button size + reduced effects, light haptics, no scroll/zoom
- [x] Five owner songs analysed (BPM, beat grid, key, energy, final beat) with `scripts/build-prism.py`; a seeded room playlist
      that never repeats until all have played and continues across matches; songs crossfade mid-battle
- [x] Five WebGL worlds × 3 variants (aurora ocean, neon city, deep nebula, crystal cave, synth sunset), beat/energy-reactive,
      bloom + hue drift on combos, colour waves + prismatic shards on big clears, danger drain + vignette + underwater music,
      junk glitch; quality tiers (60 fps at all tiers on a 4× throttled CPU at phone density)
- [x] Musical SFX synthesized in each song's key: moves/rotates, lock pluck, hard-drop thump, clears quantized to the next 16th
      (1 note → a full rising run), twist chimes, combos climbing the scale, perfect-clear chord, junk warning/impact, KO,
      badge shimmer, FINAL DUEL hit, countdown on the beat
- [x] Rules for `prism/prismq/prismcall/meta.prism`; tests: engine + match/director/gestures/8-bot battles, 4 rules tests,
      E2E `tests/integration/e2e-prism.mjs` (8 players, 40 checks)

### ✅ Stage 9 — NEON DISTRICT (rebrand + the front door)
- [x] Renamed NEURAL ARCADE → NEON DISTRICT everywhere (name, titles, manifest, boot screen, lobby header, share text, link
      previews, docs); the games keep their names; same domain
- [x] A neon-tube logotype (`js/ui/logo.js`) reused in the title, lobby header, boot screen, app icons and the link preview;
      new icon set + 1200×630 preview rendered from the real scene
- [x] The title is a living night district: 4 parallax skyline layers, power-on light wave, holographic billboards showing
      the games, searchlights, flying traffic, rain, a wet street reflecting everything, tilt/mouse parallax
- [x] Opening sequence: TAP TO ENTER (unlocks audio) → the city wakes → the sign powers on (flicker, hum, crackle) → the menu;
      ≈3.4 s first time, ≈1.2 s returning, instant within a session, skippable, reduced-effects fade
- [x] Menu: one-tap HOST, inline 4-box JOIN (type / paste / invite links / auto-join), REJOIN, welcome back + EDIT, a game
      showcase with preview sheets; settings gear + version in the corners; wide-screen layout
- [x] Synth ambience (hum, crackles, power-on swell, a low rain bed); 60 fps at every tier on a 4× throttled CPU; full cleanup
- [x] E2E `tests/integration/e2e-title.mjs` (41 checks, 3 sizes, intro videos); every older E2E updated for the new title
      (`?emu` pages skip the intro)

### ✅ Stage 10 — SLIPSTREAM (survival ride)
- [x] Seeded spline courses: crests tuned to launch speeds, a calm start, hazards unlocking in order and sized by probe rides,
      sudden death from 6:00, a 9:00 hard stop; biomes DUSK DUNES -> shuffled CRYSTAL CANYON / FLOATING CITY / LIGHTNING STORM ->
      OPEN SPACE, 3 variants each; a rollout bot proves whole courses and every hazard section survivable (unit tests)
- [x] One-thumb physics at 120 Hz: dive, launch, flips, landing tolerance + assist, flip boosts + combos, gravity-flip mirroring,
      crumbling tiles, crash -> 0.9 s rewind -> respawn with 2 s shimmer; lives 1/2/3
- [x] Multiplayer: local sim on the server clock, ~10 Hz publishing, interpolated ghosts with name tags + their rides/trails,
      progress bar with lives, announcements (eliminations, combos, the lead), LAST RIDERS cinematic + music, spectate any
      rider, Call the Winner, rejoin near your last spot, host migration, late joiners spectate, same-moment crashes by distance
- [x] Look: WebGL biome skies, Canvas 2D world (parallax silhouettes, light-line track, hazards, trails, shards, flashes,
      lightning, light-birds / meteors / airship), quality tiers; equal look-ahead in portrait and landscape, a rotate hint
- [x] Rides: HOVERBOARD / LIGHT-CYCLE × RIBBON / SPARKS / LIGHT WALL (looks only), picker in the countdown + settings
- [x] Eight owner songs (slip1–8) analysed with `scripts/build-slip.py`; the shared room playlist; adaptive biome treatments,
      airtime swell, near-crash dip, crash muffle; synth SFX
- [x] Rules for `slip/slipcall/meta.slip` + 3 rules tests; unit tests (22); E2E `tests/integration/e2e-slip.mjs` (8 players, 35 checks), look preview
      `slip-preview.html` + `slip-shots.mjs`; 60 fps at every tier at 4× CPU (4–5 ms of work a frame)

### ✅ NEON SPEAKEASY (rename + menus in the title's language)
- [x] Renamed NEON DISTRICT → NEON SPEAKEASY on its own domain (neonspeakeasy.com): name, titles, manifest, boot screen, the sign
      ("SPEAKEASY" framed by Art Deco rules with diamonds), lobby header, link previews (re-rendered og.png + icons), docs
- [x] Setup, lobby, every sheet (options, settings, help), chat and toasts in the title's neon glass, over a still of the lit
      district; player avatars as neon glass emblems with a different shape each; colour swatches as glass orbs

### ✅ Stage 11 — GRIDLOCK, Part 1 (fleet battle: core + CLASSIC + BATTLE ROYALE)
- [x] Core: 10×10 / 5 ships for 2–3, 8×8 / 4 ships for 4+; drag-and-drop placement with rotate, invalid glow, AUTO-PLACE, READY,
      a timer that places the rest; public hits/misses on every board, ships revealed only when sunk; eliminations; results
      (placement, accuracy, hits, sunk, eliminations), podium, rematch, game-night points
- [x] CLASSIC: turns in a seeded order, one shot, pick a target + cell + FIRE (confirm step), 20 s timer → a random shot, offline
      players skipped; everyone watches each shot land
- [x] BATTLE ROYALE: 20 s aim phase with locked-in secret cells, TARGET LOCK warning (who, not where), simultaneous cinematic
      resolution with same-cell credit, points (10 / 30 / 50) and a BOUNTY on the leader (×1.5), 25-round safety cap
- [x] Privacy + stability: fleets in an owner+host-readable node outside the room, resolution on the target's phone with a 4 s host
      fallback, rejoin restores everything, host migration in every phase, late joiners spectate, Call the Winner
- [x] Look: three.js holographic boards (grid/rim/shimmer/radar-sweep shader), ships as etched light-forms, beams, impact rings +
      fractured marks, shatter-and-sink, power-down, cinematic camera, the district below; tiers; menu accent steel-blue/orange
- [x] Audio: a seeded playlist of spy1-3 + last-signal with ducked/filtered volleys; synth SFX (snap, rotate, lock, TARGET LOCK,
      beam, impact, ripple, shatter, power-down, bounty)
- [x] Rules for glready/glshot/glres/glcall/fleets + 3 rules tests; 14 unit tests incl. whole matches; E2E `tests/integration/e2e-gridlock.mjs`

### ✅ The match kit + the docs split (Oct 2026)
- [x] `js/games/kit/`: announcer lane, title cards, Call the Winner, the report under the podium, quality tiers, test hooks —
      extracted from PRISM DROP / SLIPSTREAM / GRIDLOCK, which now use them (zero visual change: each keeps its own prefixed CSS);
      `css/kit.css` gives a new game the look with no CSS of its own (`docs/match-kit.md`)
- [x] `tests/integration/kit/harness.mjs`: the E2E harness (N phones, room create/join, screenshots at the review sizes, real touch,
      kill the host, refresh, frame pacing, the report) — e2e-slip and e2e-gridlock run on it
- [x] CLAUDE.md cut from 100 KB to 18 KB: ground rules, layout, the shared core, the checklist; every deep-dive moved verbatim to
      `docs/*.md` (read on demand) — a large fixed cost off every session and every context compaction

### ✅ GRIDLOCK presentation rebuild — flat (Oct 2026)
The Part 1 play-test found the tilted three.js ring hard to read on a phone (cells trapezoid, labels off the grid, hits lost
under the hulls, the 3D view "weird"). The renderer was replaced; rules, director, privacy model, rules file and tests stayed.
- [x] `scene.js` rewritten in Canvas 2D: one straight-on holographic board fitted to a CSS stage box, coordinates printed inside
      its frame and centred on the cells (the E2E asserts `cellXY` ⇄ `pick` agree), edge-lit glass panel, hull light-forms,
      scars burnt into the cells/hulls (black hole, molten rim in the shooter's colour, cracks), ripple misses, beams from the
      shooter's mini-board, impact flash + shockwave + sparks + shake, sinks that burn white and shatter into shards leaving a
      wreck, eliminations that flicker/tear/go dark, a radar sweep; base + marks as cached layers (a frame ≈ 2 drawImage + hulls)
- [x] Every other fleet is a mini-board (canvas in a `.gl-mini` button: avatar, name, ships-left pips, OUT, bounty ◆; the
      target gets the orange ring, the board that is up lights, the Classic shooter gets a dot); phone strip / desktop column /
      landscape column; the strip starts at YOU and scrolls the target into view
- [x] Three sizes + landscape reviewed over three passes (board hugs the header, denser scars, wreck visible under them, desktop
      header scale, landscape tray wraps beside the board); `gridlock-preview.html` now mounts the real view (fake-firebase.js)
- [x] three.js is no longer loaded by GRIDLOCK (NEON PAR still uses it)
- [x] Play-test fixes: the board grew (phones: edge to edge, the mini strip moved above it, cells 34 px on a 390-wide 10×10 and
      43 px on 8×8; desktop: the whole height, ~850 px at 1440×900, with the HUD in side columns); the stage is measured with
      offsets so the board no longer lands where the screen's entry transform put it; a one-tap music button joins the gear and
      chat in every game's corner column

### ✅ Stage 12 — GRIDLOCK, Part 2 (SALVO + ARCADE) (Oct 2026)
- [x] Four modes as mode cards in the options sheet (icon, line, player count): CLASSIC · SALVO · BATTLE ROYALE · ARCADE
- [x] **SALVO:** one shot per ship afloat, numbered markers across any boards (tap to lift, a tap past the allowance moves the
      last), a shots-left counter, every marker its own beam in the volley; the aim phase runs 10 s longer
- [x] **ARCADE:** a fanned hand of glass ability cards (2 to start, +1 per sink, 3 max, seeded deal); arm one and the targeting
      adapts (3×3 / 2×2 preview, torpedo lane with ROW/COL + FLIP, a dome preview on your own board, drag-to-relocate with the
      placement rules); a card replaces the shot; CANCEL puts it back. Six cinematics: sonar rings + the lit 3×3 (and a private
      readout for the scanner), a projectile that splits into four, a streak along the lane that hits or fizzles off the edge, a
      hexagonal dome that rises and sparks when it blocks, a hull that dissolves and re-forms (others see a shimmer), two rapid beams
- [x] Rules: one obfuscated lock-in node `{ ts, x, a?, at }` for every simultaneous mode (who is public, where is not), shields and
      relocates before attacks, blocked shots leave no mark, torpedoes stop at the first unhit cell, sonar answers in a top-level node
      only the scanner can read, relocates rewrite the private fleet before locking in; `database.rules.json` + rules tests for all of it
- [x] Results: Salvo shows shots + accuracy, Arcade abilities used / shots blocked / best volley; rejoin keeps cards (public) and the
      unsent plan (sessionStorage per volley); host migration and the owner-offline fallbacks cover the new nodes (the host re-reads a
      fleet before resolving, since a relocate may have moved it, and answers sonars for absent owners)
- [x] Balance (`scripts/sim-gridlock.mjs`, bot vs bot through the real director, 100 matches a cell): the round cap now scales —
      at 25 every 2–3 player Royale/Arcade match ended on "most cells afloat" (one shot a round can't sink 17 cells); it is 36 / 30 /
      25 rounds for 2 / 3 / 4+ players in Royale and Arcade, 25 / 22 in Salvo. No seat advantage beyond noise (2p 46–54 %, 8p 5–20 %
      with 100 samples). No ability dominates: win rates of its users sit within a few points of fair for every card at every table
      size; RELOCATE swung most with its weight, so it is dealt a little less (0.75) and SONAR a little more (1.2). Bot matches run
      ≈ 9 min (Salvo 2p), 11–13 (Salvo 4–8p), 9–10 (Arcade 4–8p), and ≈ 12 (Arcade / Royale 2p, mostly to the cap — the bots hunt at
      21 % accuracy; people hunt better and lock in faster)
- [x] New SFX in the layered style (marker, volley, card draw / arm / play, sonar + its answers, cluster split, torpedo, fizzle, shield up,
      shield block, relocate); help text for both modes; E2E matches C (Salvo) and D (Arcade) on the harness
- [x] **The rules file changed: re-publish `database.rules.json` in the Firebase console.**

### ✅ LIVING CITY (Oct 2026) — `docs/title.md`
- [x] The title city follows the player's real local sky: dawn, a hazy matinee day, golden hour, night, the small hours, driven by the
      real sun; the real moon phase; seasons (snow, petals, fireflies, leaves; flipped in the south); holidays with build-ups
      (Halloween cobwebs, bats and a neon pumpkin; Christmas lights, a Santa hat, snow and a rare sleigh; NYE countdown and fireworks;
      Valentine's, St. Patrick's, Easter, Thanksgiving, the Fourth); meteor showers on their peaks; rare aurora nights; ALWAYS NIGHT
- [x] A new tagline: YOUR FRIENDS ARE ALREADY INSIDE.
- [x] The title redesigned around the city: no game row (tappable billboards → HOW TO PLAY, a GAMES sheet, an auto-counted
      explainer line), a slim HOST / JOIN dock, the screen fades to just the sign and the city after 15 s; easter eggs (windows,
      the sign, the moon, a rooftop cat, a UFO, a satellite train); Christmas lights as lit rooflines; THE BOARD plays menu3
- [x] The city's signs replace the billboards: a rooftop art-deco marquee, a blade sign, neon icon signs (a tube mark for every game)
      and a dot-matrix ticker; rotating one at a time, off by day, holiday dress, tappable → HOW TO PLAY; the rank in the welcome line
- [x] Two blades + a rooftop billboard, neon on many more buildings, Christmas bulbs wrapped round the sign, the real night sky
      (stars + the Milky Way turning over the night), mixed-case callsigns

#### The LIVING CITY thread — decisions made on the fly (Oct 18–19, 2026), for reference
Everything below lives in `docs/title.md` (how it works) and in js/screens/district/ (scene, fx, palette, stars, signs, marks,
sign-logic) + js/core/sky.js. This is the *why* and the order things were decided in, so the thread can be picked up later.
- **The sky is real, never asked for.** Location is estimated from the time zone (no permission prompt, ever). Sun times within
  ~6 min of published tables; the real moon phase. The `?when=YYYY-MM-DDTHH:MM&tz=Zone&force=…` preview switch drives everything
  (sky, holidays, events, sign, signs, music) — `force` = bats, witch, sleigh, ufo, cat, satellites, meteor, aurora, fireworks,
  searchlights. Normal players never pass it.
- **Five looks blended by the sun's elevation:** dawn, a hazy matinee DAY (sign unlit, glass visible), golden hour, NIGHT (the
  hero), late night. The windows wind down from 10 pm (≈ 90% at 10:30, 70% near midnight, a third from 2 am); the neon on the
  buildings stays at full strength all night (it had been tied to the windows — fixed).
- **Holidays** each have a build-up and full days, and dress the sign itself: per-letter tube colours (Halloween orange/violet,
  Christmas red/green, NYE gold, Valentine's rose, St. Patrick's green, Easter pastels, Thanksgiving amber, the Fourth red/white/blue).
  - Halloween: an orb web with dew beads + a spider that drops from the E on its silk (it must hang from the tube, not the sky);
    the O becomes a full-size neon jack-o'-lantern with its stem above the letters; bats in a random neon (sometimes mixed); a rare
    witch on a broom; jack-o'-lanterns in lit windows (more each build-up day); a neon pumpkin on a roof near the middle.
  - Christmas: a wire of glass C9 bulbs wound round the sign's own tubes (a few lit Dec 1, all by Christmas Eve); a velvet Santa
    hat; lit rooflines across the city; snow; a rare sleigh with Rudolph's nose (it must read on a phone: flown through open sky).
  - St. Patrick's: the O becomes a four-leaf clover as tall as the letters.
  - NYE: a countdown in the tagline, then fireworks and HAPPY NEW YEAR.
- **Sky events:** meteor showers on their real peaks, a rare single star any clear night; aurora about one night in five, any
  season (too beautiful to be rare; the strips are feathered so it reads as one curtain, not bars); rain in about one 4-hour
  block in four (random by date, the same for everyone — real weather was rejected: it would need location permission). The
  rain SOUND plays only while it rains on screen.
- **The night sky:** the real brightest stars in their constellations + the Milky Way, turning with the sky; every clear night,
  richer late, washed out by a bright moon.
- **The moon:** its real path, framed. On phones it arches over the sign from beside the first N (moonrise) to beside the last
  (moonset), may pass behind the corner buttons (not tappable there); on desktop the full arc.
- **The title page:** the scrolling game row was removed (it hid the city). A slim HOST / JOIN dock (JOIN opens the code boxes),
  quiet links (THE BOARD, GAMES), the rank in the welcome line ("Welcome back, BEN · ◆ REGULAR I"; no EDIT button — the card has
  it), the "12 PARTY GAMES · ONE PHONE EACH" line only for first visits (counted from GAMES). After 15 s untouched the menu fades,
  leaving the sign and the city; a tap brings it back without pressing anything.
- **The city's signs** replaced the screenshot billboards (they looked cheap): built in the main sign's tube language, data-driven
  from GAMES (a mark per game in marks.js). The marquee was tried and removed (it looked out of place in the neon city). Phones:
  two blade signs (left and right; only names that fit at a readable size; thicker tubes, softer glow), a rooftop billboard with
  the game's mark (any well-visible roof, ≈ 60% of its width, clear of the edges so the phone tilt can't push it off), and a
  bright dot-matrix ticker (tapping it opens the name under your finger). One sign changes every 12 s. Every sign is tappable →
  HOW TO PLAY (pointer events: iOS never sends click to the canvas — that cost a round).
- **Neon on the buildings** is seeded random (the same city for everyone; widths depend on the screen). Each building rolls a
  chance per row and a style (outline, roof line, strip, bands); tall back towers that peek over the front rows usually get a full
  outline (portrait only shows a slice of the back rows). The back rows are thinner and softer so the depth reads — making them as
  bright as the front made the city feel cramped.
- **Phones:** the buildings run further down to meet the dock (rooftops unchanged), Safari's shorter visible area is part of the
  screenshot matrix (390×664, 393×659, 430×739), and the city must work in portrait first.
- **Searchlights** are an occasion: Friday / Saturday nights and holiday nights, upright at the sides, never across the sign.
- **Easter eggs:** a tapped sign letter stutters; the moon shimmers (silent; three taps send a shooting star); a rooftop cat on about
  one night in three; a polished UFO with a tractor beam (clear nights, every 8–18 min); a rare satellite train. The window
  on/off egg was removed.

### ✅ MOOD MUSIC (Oct 2026) — `docs/audio.md`
- [x] Menu music follows the time of day: LATE NIGHT (lo-fi), MORNING, DAY, EVENING (night-drive synthwave), PARTY (Fri / Sat 8 pm
      → 2 am), from the real sunrise / sunset; every screen but the games and their podiums, plus the public /board (after a tap)
- [x] A mood change waits for the song to end; a shuffle bag per mood (no repeats until all have played)
- [x] Lobbies play ONE song for everyone on the server clock, chosen by the host's clock; late joiners and host changes carry on
- [x] The owner's two lo-fi songs (late1, late2) as KEEPERS; every other track analysed (tempo, loudness, brightness, busyness, key)
      and sorted into a mood as TEMPORARY in data/mood-music.json; MENU MUSIC: TIME OF DAY / CLASSIC in settings

### ✅ CITY 2.0 — THE HARBOR, NEON PASS 6: NIGHT TOUCH-UPS (Oct 22, 2026) — `docs/harbor/passes/neon-pass-6.md`
- [x] THE RACING FLOWS: the party racers' speed came from the beat phase (a quarter speed between beats + the beat clock's jitter) →
      a steady speed from the tempo (eased to a new song's), the dt of the frame (30 Hz the same), the punch only brightens + lengthens
      the tail; no reversals. iOS: the song's coarse `currentTime` carried forward between its steps; the readout says why it's calm
- [x] THE SKY BEAMS as Neon Pass 5 (a rebuild tried + reverted on the owner's word): a soft FOOT instead of the hard bottom line; the
      far-right beam rises behind the music + menu buttons like the others
- [x] THE WHEEL: one smooth glow hugging the rim (no ghost ring); behind it a dusky violet-blue backdrop — a tone each, a rim of city
      glow, ~1 window in 12 warm, rooftop tanks / antennas / sheds
- [x] SIGNS: the six small floating icons removed — 4 named signs + the billboard (a game with no sign tonight; `billboardPick`, pure),
      every game over the nights (tested); the lighthouse's CALM ZONE (a quiet white roofline behind it); its party beam stronger,
      wider, now and then the party's colour
- [x] NEON + ARCHITECTURE: the side faces traced (the roofline across both faces + the far edge), ledge bands on the window grid's
      floor lines, fins on its piers; the crowns under the right-hand roof signs restored (a re-layout cut the OLD signs' cabinets out of
      the new outlines' sprites — her phone's safe areas re-lay once) + the sign's glow spilling onto its frame + roof
- [x] THE NEON LOGO RACES: N → E → O → N along the tubes + connectors, each letter blazing, then a sweep across SPEAKEASY — party nights
      every ~40–70 s, at the catch (riding on its timing + sound), on a re-ignite; opacity + transform only (`&force=race`)
- [x] The screen at rest after 10 s (was 15), both cities
- [x] Tests: harbor.test (signs without icons, the billboard covering every game), E2E "THE RACING FLOWS" + "THE NEON LOGO RACES";
      the A-B-B-A (night cheaper; party noisy, tier 0 equal) — the owner's iPhone decides

### ✅ CITY 2.0 — THE HARBOR, NEON PASS 5: SAFARI, THE REAL BEAT + THE PARTY POLISHED (Oct 22, 2026) — `docs/harbor/passes/neon-pass-5.md`
- [x] Faster harbor tests, nothing dropped: e2e-harbor in GROUPS (`ONLY=…`), three parallel shards + panel + perf alone, the fixed
      sleeps → waits for the real condition (223 s → ~190–200 s, 87 → 99 checks)
- [x] THE iPHONE SHOWED LESS: a 30 Hz frame rate (Low Power Mode) stepped the city to tier 0 (no racing) — a step down is a probe now
      (no faster frames → back up, "capped 30 Hz"); one sky beam → every hero + word tower's beam, behind the sign (the whole-sky rule);
      a leftover JUST ME state replaced a link's flags → a fresh link wins, the pill shows JUST ME + a ✕; Safari-safe canvas
      (`ui/canvas-safe.js`: no filter without a pixel test, clipped source rects, no thrown frame out of canvas memory). WebKit itself
      couldn't be installed here (logged)
- [x] Sign names ≥ 10 pt at 390 (were 4–9): STACKED roof signs (the mark on top, the name across), a bigger billboard with the name
      across it, the blade's letters closer; PAR's narrow name + the icon left of the wheel removed (10 signs a night + the billboard)
- [x] THE REAL BEAT: every mood song's exact grid (bpm, first beat, downbeat — the old BPMs were wrong), an AnalyserNode hearing the
      kicks (their strength sets the punch; a breakdown calms it), latency-compensated, half-time (beats 1 + 3), a calm pulse without music
- [x] The party: a ROTATING PALETTE (six colours + white accents, a new pair every scene in a sweep), racing at ~half speed locked to
      the bar with big white heads + long tails on every tower, every beam in its tower's changing colour, THE WHEEL a showpiece
      (bigger bulbs, halo, warm gondolas; a colour wave + spirals on normal nights, clock hands / spirals / bursts on party nights),
      THE NEON LOGO punching (gentler), the tired tube rotating (the O got its hot spots), random flickers; the roof string lights off
- [x] The panel: every sky event fired from it appears (forced pieces override the lane + cooldown gates; the satellite train repeats
      + jumps to dusk; ☾ events + PARTY ON by day jump to tonight; the sheet peeks); tests per event

### ✅ CITY 2.0 — THE HARBOR, NEON PASS 4: THE NEON IN MOTION (Oct 22, 2026) — `docs/harbor/passes/neon-pass-4.md`
- [x] A party night obvious in one frame: the outlines re-lit in the bold PARTY SCHEME (rolling in left → right), a warmer pink-violet
      city glow, SKY BEAMS from the tall towers (2–3 on a phone, 4–5 on desktop; fading under the tagline, free ones to the top;
      pulsing, swapping colour, one by one from 9 pm, taking turns with the searchlights; reusable for holidays + the tribute)
- [x] LIGHT RACING round the tubes (white-hot heads, coloured tails, per-building speed + direction, reversing, surging on the beat),
      THE HARD BEAT (a ~50 ms attack to a big swing, harder on the downbeats + drops — never dark, never a hard on/off) on the tubes,
      the signs, the blade's marquee, the wheel, the pier lamps, the string lights, the beams, the title's rings + SPEAKEASY
- [x] Flashes (crowns on the strong beats, colour-to-colour strobes in the new race+strobe scene), the shimmer rolling across the
      skyline; scenes every 20–40 s; the harbor's night: 9 pm warm-up → 11 pm peak → calming after 1 am
- [x] Every night alive: three or four slow chasers, one or two blinking names, a crown shimmer every ~20 s
- [x] STRING LIGHTS on the speakeasy's roof (warm; a party night's colours chasing on the beat; reusable)
- [x] The wheel without a veil: quiet office blocks behind it (few warm windows, a touch more haze), seven bulbs a spoke, a bolder
      rim, a hub medallion, the spoke bulbs chasing outward on the beat
- [x] Fixes: no sign clipped at 390–430 (tested), the blade's whole word readable, no seams in the water, beams + flares hidden by the
      signs in front of them, the JAZZ sign removed (its icon moved), the neon sounds ~12 dB quieter (power-on / dropout −6 dB) with
      a soft attack + low-pass + a peak cap, the warm-up's last 30 s audible; RUMRUNNER's lobby sign "CLUB 21"
- [x] The preview panel: SKY BEAMS, STRING LIGHTS · PARTY, the race+strobe scene; tests: harbor.test (the hard beat, racing, the sky's
      turns, the night's curve, the everyday motion), e2e-harbor (the party scheme, beams, the punch, the strings)

### ✅ CITY 2.0 — THE PREVIEW PANEL (Oct 22, 2026) — `docs/harbor.md#the-preview-panel`
- [x] ONE registry (`js/core/harbor-remote.js`, pure, shared with the server): every `&force=` preview the Harbor runs (43), the party
      show's scenes, time presets from the real sun, weather, holiday looks, durations; validation to plain values; the state → the
      links' URL flags; the status line. A unit test fails when a preview is missing from it, or a row is read by nothing
- [x] The city applies it LIVE (`createHarbor().remote`): the clock, the &force= set and the flags swapped in place, what a preview
      leaves behind put back; time jumps + a sky piece's first flight in sync from the state's start on the server clock
- [x] The owner's TEST pill (admins only, top left) + a glass sheet two thirds high (the city stays in view): JUST ME (live, kept for
      the tab) / EVERYONE ON CITY 2 (a draft, FOR 15–120 MIN, SEND TO EVERYONE), the status, EVENTS with their inputs, PARTY SHOW,
      TIME, WEATHER, HOLIDAY, TOOLS (readout, grid, CLEAR ALL); every target ≥ 44 pt
- [x] EVERYONE: `/api/admin cityLive / cityClear` (ADMIN_PIDS, validated, audited) → `city2/live` (rules: signed-in read, server-only
      write); every phone on `?city=2` listens after the first paint and plays it until `until`; the default city never listens
- [x] Tests: harbor.test (registry ↔ code, validation, flags, sun times, holidays), server.test + rules.test (CITY 2.0), e2e-harbor
      (`ONLY=panel`: JUST ME live + refresh + clear; EVERYONE on two phones in sync incl. a late arrival, until, clear); shots: panel scenes

### ✅ CITY 2.0 — THE HARBOR, NEON PASS 3: THE WOW PASS (Oct 22, 2026) — `docs/harbor/passes/neon-pass-3.md`
- The review's fixes: the wheel SEE-THROUGH (no veil; lit struts, a haze ring), THE GAME BLADE readable (bulbs on an outer frame, a dark
  gap, bigger brighter letters on a near-black panel, a calm chase), THE DRONE SHOW in open sky (under the word, over the tallest crown).
- The night city spectacular: neon on ALMOST EVERY building (outlines, ledge bands, pilasters, fins, sunbursts, chevrons, trims; setback
  ledges on the towers), a BOLD BUT DESIGNED palette (five new colours, up to three a building from designed pairings, neighbours
  contrasting, warm near / cool far), THE LIGHTHOUSE IN NEON (red + white, the keeper's house amber), coloured rooms, the city's
  violet / teal light on the night air, the pier's bulb strings, a brighter waterfront.
- DEPTH through the neon (the owner's most important note): four steps by distance — near tubes thick, bright, crisp; landmarks
  finer; the middle tier softer; the far band thin, soft and sinking into the haze; finer trims than outlines on every building.
- THE EVERYDAY MOTION: a sign spells on, another blinks, an icon cycles its colour, one or two slow chasers — calm and sparse; a few
  buildings rotate their colour, a few change scheme through the night (evening → late night → small hours); a BURNT-OUT LETTER on
  one named sign ~once a month for two days (`&force=burnout`).
- THE PARTY SHOW (`core/harbor-show.js`, pure + tested; moved up from Part 10): scenes on the beat — ripples, colour sweeps, ledge
  climbs, fins in sequence, call-and-response, chasers round whole outlines, crowns on the drops; a quarter of the city steady; it
  builds warm-up → peak (searchlights, the wheel's party colours + sparkle, PARTY WINDOWS) → after; the NEON word on the biggest
  drops; never strobe-like (tested); tier 1 ≤ 5 effects, tier 0 one breathing image. `&scene=` previews; Part 10's hooks.
- The neon sounds retuned: a silent warm-up + dawn (the last dropout only), the lit sign's flickers sound, the hum fades out 10 s after
  the catch, a tap on the sign sounds (dropout / power-on).

### ✅ CITY 2.0 — THE HARBOR, NEON PASS 2 (Oct 21, 2026) — `docs/harbor/passes/neon-pass-2.md`
- The building neon fixed from the owner's zoomed iPhone review: each line cut at its own depth against the nearer buildings (a tower's
  contour against a dilated envelope: no tube down a sun corridor), every run ending at an electrode cap, stubs dropped, nothing
  within 2.5 pt of the screen's edge; contours from the foot over the main setbacks only (`MIN_STEP`), one-step crowns, filleted
  corners; no tube through a sign / icon / billboard / the wheel; SOLID SIGNS (their cabinets cut out of the outlines' baked light);
  no sign on a hero tower (`n-empire` gone, `i-par2` added: 5 named + 7 icons); the billboard's seams under its paint; the wheel's
  quiet zone + a night-air veil; the sun + moon arch peaking just under NEON, the tagline shaded over a bright disc.
- The midsection lit: the near band warm (rooflines, Deco ledges, corner trims, fins), the mid band cool; the quay heroes trimmed.
- THE WATERFRONT STRIP (`screens/harbor/waterfront.js`): storefronts where they can be seen — awnings, warm windows, neon SHAPES on
  a phone (names on wide screens where they read), the theatre's chasing marquee, long wobbly reflections (`water.light(…, len)`).
- THE DRONES' COLOURS: per word / per letter / rainbow, the colour wave through each morph, `cycle`; in the API + `&colours=…&by=…`.
- REAL NEON SOUND: four CC0 recordings cut + levelled (`scripts/build-neon-sfx.py` → `audio/sfx/`): random flickers, the dropout,
  the power-on at the catch, a seamless hum while lit; the synth stays as the fallback.
- The iPhone's slow frames traced to GPU fill (6.7 screens of pixels a party-night frame at DPR 2): bands + their lights and the
  sky + its stars merged while steady — 5.3 (−21 %), the same picture. A-B-B-A: +0.3 ms on the bench (reported).

### ✅ CITY 2.0 — THE HARBOR, Part 6a of 12: THE EVERYDAY SKY (Oct 21, 2026) — `docs/harbor.md`
- Section 0: THE TIER ON iPHONES (iOS caps the reported core count, so every DPR-3 iPhone started at tier 1 — the Harbor starts at tier 2
  with a start-up grace + a guarded step back up; "real phones decide" recorded), the catch closed (the owner's iPhone), the wheel
  at night (crisp white bulbs + a glow ring on the rim), SIGNS OFF THE HERO TOWERS (the sunburst's sign + the HOTEL blade gone; THE
  GAME BLADE with chasing bulbs in the hotel's spot), the train decided (desktop + TV, Part 12).
- The sky (`core/harbor-sky.js` pure + tested; `screens/harbor/skyfx.js` + air / banner / smoke / birds / balloons / drones / moon):
  crafted AIRLINERS (liveries, a lit tail at night, nav lights, strobes, landing lights; contrails capped at 60 samples), THE BANNER
  PLANE (a Cub towing 1–3 rippling panels), SKYWRITING + SKYTYPING (smoke on the real wind; API + holidays only), THE HELICOPTER
  (rotor blur, a searchlight at night; the yacht-landing hook), GULLS / SWIFTS / GEESE / BATS / the heron, HOT AIR BALLOONS (calm clear
  mornings + summer evenings; the burner lighting the envelope at dusk; a rare festival), THE MOON (a real texture, its phase, earthshine,
  the amber moonrise in the sunrise corridor, the harvest moon, a supermoon, a halo only in haze, the red eclipse) + the golden haze,
  THE AURORA (the owner's call: ~2 seeded nights a month for everyone, never two in a row, + a bonus night on a real NOAA Kp ≥ 7 storm —
  Kp via `/api/sky`), THE DRONE SHOW (a barge, a rising swarm, letters / hearts / stars / flags / every game's mark / ₿ / holiday shapes,
  the flow between formations, home again — a heavy sky event) and THE HOLIDAY SKY TABLE (a message by day + a drone show at night on
  each holiday, on the clock; CITY CONTROL can cancel or override; never on regular party nights).

### ✅ CITY 2.0 — THE HARBOR, Part 5 of 12: THE HARBOR'S HERO PIECES (Oct 21, 2026) — `docs/harbor.md`
- THE FERRIS WHEEL (`screens/harbor/wheel.js`): real steel (two rims + their truss, crossing tension spokes, struts, the hub) turning
  on the real clock, 16 gondolas hanging level and swaying, bulbs on the rim + spokes + a star round the hub with a 48 s show
  (steady → a chase → rings pulsing out → a sparkle), colour schemes for the holidays + party nights; its A-frames stand on a new
  PIER PLATFORM (the owner's catch: the legs stuck out past the pier).
- THE PIER (baked): pilings + braces, planks, railings, the boarding plinth, a ticket booth, lamp posts lit at night (+ their columns
  in the water). THE LIGHTHOUSE: a crafted banded tower shaded to the real sun, the gallery, a glazed lantern, the copper dome, the
  rubble breakwater, the keeper's cottage; THE BEAM: two cones turning on the clock, a flare when one faces us, reflected, bright
  and wide in real fog; 3 taps spin it (Part 12's egg); the Halloween-green hook.
- THE BOATS (`core/harbor-boats.js`, pure + tested; `boats.js`): on the clock, never through the pier — Rosie (decks, twin stacks,
  her turning paddlewheel, bulb strings at night) docks beside the platform; the yellow water taxi zips across in front of the
  pier head; the tug at night; sailboats by day heeling in the real wind; the far boats phased against docked Rosie; wakes from
  each boat's own past path; reflections; running lights.
- The small fixes: the tagline rests with the dock (and comes back on a tap); two named ROOF SIGNS on the word towers (the owner's
  call: under the skyline limit, out of the sun corridors, the beacons on their frames, dimmed while the tower spells a word).
- THE ELEVATED TRAIN: size-checked and not built (7 pt cars under the signs, mostly hidden behind the wheel + Rosie) — the owner's
  choice of options in `docs/harbor.md`.

### ✅ CITY 2.0 — THE HARBOR, Part 1 of 12: foundation + blockout (Oct 20, 2026) — `docs/harbor.md`
- Rollback point: the tag `city-1.0` (ba51ee2), pushed. Everything new behind `?city=2` (never saved; a normal visit never loads a
  harbor file); title.js gains one import line + one gated line (+ `__district.harbor()`).
- The owner's decisions recorded in docs/harbor.md (the vision, the reference as the floor, the size rules, hero pieces, signs,
  holidays, sound, modes, future growth, the 12 parts). Asked before building: the mockup's towers rose 23–63 pt into the real
  tagline → the skyline is squeezed (tall towers shrink most, landmarks stay tallest, the freed sky is the sun's arch); a phone
  sideways shows the whole city smaller.
- `core/harbor-layout.js` (the projector, the camera per screen from the real sign + dock rects, the SIZE table, the squeeze, the
  sun gaps, the whole layout), `core/harbor-events.js` (lanes, events, the deterministic scheduler with budgets + rarity + heavy
  events, the `&force=demo` event), `screens/harbor/*` (createHarbor with the district's API, the district's sky modules reused,
  the chunked baker with two canvas sets + a crossfade + a per-tier memory budget, 13 layer modules in grey box with day / sunset /
  night tints, `&grid=1`, `&debug=1`).
- Perf: today's city at a party peak, 4× CPU: 8.9 ms of drawing a frame at tier 2 (the baseline); the Harbor 3–4.5 ms (budget 8).
  Baked layers 15.6 MB at 390×844 (budget 64). First visit profiled: 0.49 s cold (the target is met).
- Tests: `tests/harbor.test.mjs` (22: the projector, SIZE, the squeeze, every size's reserved zones + sizes, the sun gaps, the
  scheduler), `e2e-harbor.mjs` (16: load + flags, never saved, a normal visit, HOST / JOIN / the knock, perf, 20-cycle memory,
  hidden tab), `title-perf.mjs` (both cities, any scene, per tier); `shots.mjs --city 2 --safe --sizes harbor --crop stage` +
  party / snow scenes. Reviewed: six scenes × six sizes, two refine passes.

### ✅ CITY 2.0 — THE HARBOR, cleanup pass 1 (after Parts 1–4) (Oct 21, 2026) — `docs/harbor.md`
- Clean measurements A-B-B-A against the commit before Part 4 on a quiet machine (the table in docs/harbor.md); the full default-city
  title suite + the Harbor E2E + the unit suite.
- BATTERY + HEAT: the Harbor draws every other frame when nothing fast is on screen (30 fps; 20 under reduced motion) and is back
  at 60 the moment anything moves (a plane, birds, the party, rain, the neon booting, a bake, a tap; `wake(ms)` for later parts);
  hidden = a full stop, now including the title's own loops; the water keeps its rates on the clock; `hold(ms)` keeps the tier
  through the title's catch.
- THE CATCH: no dark frame in a 6× CPU screencast of either city, but City 2.0's premium sign cost a 50–70 ms repaint every frame
  of the catch's glow (24 blur filters on the hot spots + electrodes) — now gradient dots, zero long tasks, every time unchanged;
  THE NEON BUZZ: a crisp tick + the gas's buzz on each flicker of the warm-up and the morning fade (City 2.0, the SFX bus); a day
  bug fixed (the premium glints filled dark).
- The signs: the right side re-spaced into two even columns + a diagonal pair (the wall arithmetic: ~240 pt of wall for ~262 pt
  of signs — the owner asked which rule gives).
- The review of Parts 1–4: a billboard sprite leak, the stars' canvas, per-frame searchlight spots, the scheduler's replay in the
  first frame, dead code in seven files, a flaky tagline check, seven stale doc claims — fixed.
- Perf (4× CPU, A-B-B-A against the commit before Part 4; t2 / t1 / t0): day 4.4 / 3.5 / 2.4 · night 5.7 / 4.7 / 3.1 · golden 6.7 /
  4.7 / 3.7 · party 6.7 / 5.3 / 3.6 · the worst case 6.9 / 5.5 / 3.9 — within 8 / 6 / 4 everywhere (tier 0's worst case was 0.5 over:
  the spelled word is one sprite now). Tests: unit 411, `harbor.test.mjs` 45, `e2e-harbor.mjs` 43/43 (+ 3 battery checks),
  `e2e-title.mjs` 118/118 (the full default-city suite).

### ✅ CITY 2.0 — THE HARBOR, Part 4 of 12: THE WATER (+ Part 3 touch-ups) (Oct 21, 2026) — `docs/harbor.md`
- Behind `?city=2`. The owner's Part 3 review first: the neon outlines now FOLLOW THE DECO SHAPES (one bent tube a side climbing
  every setback and over the crown's steps, thin fins on the upper tiers — the cyan word towers read as stepped ziggurats); the
  icon signs ~21 pt (were 11–18) on calm walls and the billboard half as big again (66×32, a big stacked name) on the left; the
  busy centre cleared (no icon on the needle, the dome, the step tower, the hotel or behind the wheel) so the NEON NEEDLE leads;
  the construction tower's spot (wordV) kept free of signs.
- THE WATER (screens/harbor/water.js): the frame above the waterline — sky, skyline, lit windows, neon, beacons, searchlights,
  the quay lamps (now lit) — mirrored in perspective every other frame; a bright-pass smeared into light columns (high lights
  reach the near water, calm = short, wind = long + broken); rippled row by row on the REAL wind (glassy calm → choppy); Fresnel +
  depth (a mirror far, the water's own colour near: blue-green by day, orange at golden hour, black at night); wavelets; the sun's
  gold path when low, the moon's silver path at night (real place + phase, none behind real cloud), sun glints by day; the near
  edge lapping. Hooks: reflect() (the wheel + the lighthouse now; boats Part 5), light() (fireworks, Part 10), wake(), set().
- Perf (4× CPU, A-B-B-A against the previous commit; t2 / t1 / t0): night 5.7 / 4.6 / 3.5 · party 6.4 / 5.4 / 3.6 · the worst case
  6.9 / 5.8 / 4.5 (tier 0 was already over before Part 4) · golden 5.9 / 4.9 / 3.8 — the live water +1.1 ms at tier 2, +0.5–0.7 at
  tier 1 (its mirror re-read 10 a second; tier 1's LED facades still + no neon flutter; the quay lamps one sprite). The first
  commit's water cost +2.4–2.9 ms (party 8.7, worst case 8.8 — over budget), fixed the same day. Tests: `harbor.test.mjs` 45,
  `e2e-harbor.mjs` 40/40 (+ 9 water checks).

### ✅ CITY 2.0 — THE HARBOR, Part 3 of 12: NEON + SIGNS + BILLBOARDS + BUILDING NEON + THE NEON LOGO (Oct 21, 2026) — `docs/harbor.md`
- Behind `?city=2`. The owner's Part 2 review first: far + mid windows are fine irregular glitter; the word towers narrowed a
  little (pitch 1.1) and the lighthouse moved into the slot between them (both faces whole + uncovered at every phone size, tested;
  bolder, fuller, warmer letters on a darkened face); THE SCROLL (any length, a Times Square ticker); the tagline's 15 s start when
  the title appears; aircraft beacons on every tall top, blinking in sync (white strobe on the tallest by day).
- One crafted tube system (tubes.js: glass, near + wide gaussian glow, white-hot core, highlight, caps, clips; uneven light from
  core/tube-path.js) for the signs (signs.js: vertical + horizontal cabinets, icon signs, the HOTEL blade with chaser bulbs, JAZZ,
  two painted billboards with gooseneck lamps) and the NEON OUTLINES on the buildings (core/harbor-neon.js: heroes fully, the
  middle tier on its setbacks, faint threads far; ~8 colours in roles; the NEON NEEDLE; LED facades on the glass towers).
- The owner's call on the signs (asked): every game has a sign; 4 named spots on a phone get a new pick each night (never while
  lit), the rest are tube icons; a game list that changes just fills more or fewer spots. Desktop: 9 named + icons.
- Moments as hooks (`&force=neon-party`, `neon-flash&game=`, `neon-scheme&scheme=`), the premium NEON logo (glass wall, hot
  bends, dim electrodes, a highlight toward the sun, glints by day, ANCHORS for 11a–c: `&force=anchors`), every game's TUBE LOGO
  (ui/tube-logo.js; `tests/integration/logos-preview.html`).
- Tests: `harbor.test.mjs` 42, `e2e-harbor.mjs` 31; perf within 8 / 6 / 4 ms at every tier (4× CPU), the neon's sprites ~2 MB.

### ✅ CITY 2.0 — THE HARBOR, Part 2 of 12: THE SKYLINE (Oct 21, 2026) — `docs/harbor.md`
- Behind `?city=2`. The owner's iPhone review first: a recomposed skyline (the SUNBURST — the one gold crown — and the stepped
  EMPIRE dominant, the needle third, the middle tier in clusters, the bands low and packed, two glass towers far back); one
  squeeze for every phone (0.65; roomier phones keep more sky); the Ferris wheel moved onto its pier over open water (its legs
  ≥ 12 pt clear of the speakeasy, its deck ~10 pt under the roofline), Rosie and the boats re-spaced; the tagline fades 15 s in
  and stays gone (its band joins sky-low; a tagline slot for later parts).
- Review findings 1, 4, 5: corridors chosen against the whole silhouette, blocks clipped (not dropped) at them over a dense base,
  every building's window grid + a lit layer of its own.
- The facades crafted (stone, terracotta, brick near, glass; Deco piers + spandrels, setbacks, shadows from the real sun, glints;
  night silhouettes, floodlit crowns, beacons); the lit windows on City 1.0's exact timeline (glitter far, rooms near, TVs, a light
  switched off now and then); the golden-hour rays through the corridors; three crafted searchlights (`&force=searchlights`,
  dramatic in fog); words in the windows (a 5-row font, `spell()`, `&force=spell&text=2027`); the sun's + the moon's arches re-fit
  (opt-in fields in district/sun.js + fx.js, City 1.0 unchanged).
- Tests: `harbor.test.mjs` 36, `e2e-harbor.mjs` 23; perf within 8 / 6 / 4 ms at every tier (4× CPU); 22.9 MB of 64.

### ✅ CITY 2.0 — THE HARBOR, Part 1.5: foundation fixes (Oct 21, 2026) — `docs/harbor.md`
- Plumbing only, behind `?city=2`: review findings 2, 3, 6, 7, 8 fixed (1, 4, 5 → Part 2). No new visuals except the `&grid=1`
  lane rects; every Part 1 number and size kept.
- The scheduler is state (`createScheduler`): replayed once from the local midnight a day back, then advanced one slot at a time
  — the past is never re-decided, so a long event can't pop in mid-flight or vanish (the sliding window did, 5217 / 9000 samples
  in the review's contended case).
- A re-layout (tier step, resize, the sign's rects moving) never blanks the city: the stale baked layer keeps drawing (stretched
  after a size change) until the new bake swaps in and crossfades; bakes wait for a running crossfade.
- Lanes are places: `laneRects` (sky-high / sky-low split, water, road, promenade, the speakeasy's windows + rooftop), tested
  clear of the sign, the corner buttons and the dock at six sizes; a heavy event's `quiet` reaches the planes, birds, swifts and
  cars as `fs.density`.
- The landmark tiers are projected in the world (`y0` through `box()`); `city=2` survives `setUrlRoom` (refresh / rejoin).
- Tests: `tests/harbor.test.mjs` 27, `e2e-harbor.mjs` 20 (+ lanes vs the real sign, `setTier(1)` never blanks the stage, the URL
  keeps the flag); the default city's title `dock` + `flow` groups pass.

### ✅ THE STREET, Part 2: THE PEOPLE (Oct 21, 2026) — `docs/title.md`
- [x] The speakeasy's door (sconce, peephole, neon glass, doorman), visits, the resting hint, the party line + velvet rope
- [x] KNOCK on the door → JOIN (a real way in), never over the dock or the city's other taps
- [x] Pedestrians (alone, couples, dog walkers, at the bus stop), umbrellas in the rain, hoods + footprints in the snow
- [x] The cab hail, spray in the rain, the small hours' windows (a few kitchens before dawn), holiday figures
- [x] Perf: streaks 9 → 6 bands; baked leaves, lamp light, canopy tints, door; draw-cost yardstick (`__district.cost()`)
- [x] Fixed: Part 1's street hidden while a blade sign was pending
- [x] Tests: people.test.mjs (6), e2e-people.mjs (21), e2e-title "knock" (16)

### ✅ THE STREET, Part 1 (Oct 20, 2026) — `docs/title.md`
- [x] Seeded layout clear of the blade signs: lamps, trees beside their own lamps, the shelter, the stop light(s), the door spot
- [x] Trees through the year (core/trees.js): leaf-out, the Easter cherry, summer, autumn turning per tree, Thanksgiving shedding, winter lights
- [x] Wind sway + gusts, leaves falling only from the trees, piles and scattered leaves; fx.js's screen-wide leaves/petals/fireflies removed
- [x] Buses (timetable, the stop, the owl, the party bus), the stop light + queues, car kinds, snowplows, golden-hour shadows
- [x] The street's party night: lamps into the party colours, breathing, the chase, the midnight sequence
- [x] Tests: street.test.mjs (10), e2e-street.mjs; shots.mjs street scenes + the street crop
- Part 2 (next): THE SPEAKEASY'S DOOR, the cab hail

### ✅ RAINBOWS (Oct 20, 2026) — `docs/title.md`
- [x] /api/sky: the past two hours of 15-minute precipitation → wetAt (when the rain really stopped); the device remembers it
- [x] One appearance per rain (2–7 min after, 1–2 min in, 10–20 min, 2 min out), seeded so the area's phones agree
- [x] The day bow (low sun, real colour order, supernumerary, sometimes a secondary + Alexander's band, a hole around the sun),
      the moonbow (bright moon), the neon bow on party nights (six tubes, clips, sputter on, breathing, power off, street light)
- [x] Phone: under the tagline, ends behind the towers; desktop: over the sign; Reduced effects; previews &force=… and &rained=
- [x] Tests: rainbow.test.mjs (7), server.test.mjs (+1), e2e-rainbow.mjs

### ✅ PARTY NIGHTS (Oct 20, 2026) — `docs/title.md`
- [x] Fri / Sat 8 pm → 2 am (from the catch), warm-up → peak → after hours; the late-night wind-down waits until 2 am
- [x] The beat: a clock that eases from a slow breath onto the song (this phone's, or the room's in a lobby) and back
- [x] The logo's bloom, SPEAKEASY as neon with a shimmer, the rings, the trims rippling, a quarter of the windows in party
      colours with whole floors, neon volumetric searchlights sweeping with the music, the start wave, the 2 am wind-down
- [x] The midnight finale on a new fireworks renderer (NYE and the Fourth ride on it too), its light on the city, its sound
- [x] More traffic with neon underglow; holiday palettes; Reduced effects calm; tiers simplify; the lobby backdrop breathes
- [x] Tests: party.test.mjs, e2e-party.mjs (36 checks + videos / screenshots)

### ✅ THE FLANK + the title's corner buttons + the lobby song (Oct 20, 2026) — `docs/title.md`, `docs/audio.md`
- [x] The new dock: [ JOIN ring ] [ glass pill: BOARD · GAMES · YOU ] [ HOST ring ] — two identical rings mirrored round a compact
      pill of three icons; HOST in the sign's colours, JOIN white neon all year; both always lit, never sputter
- [x] The title's ☰ and music buttons in the pill's glass with white neon tube icons, lit with the sign's tubes (title only)
- [x] The host's song carries on into the room (the queue seeded at its place); joiners crossfade in; the same song never restarts
- [x] Tests: e2e-title (the Flank, white JOIN, the corner buttons), lobby-song.test.mjs, e2e-lobbysong.mjs (9 checks)

### ✅ Phones: THE BIG ARCH in step with the real sky (Oct 20, 2026) — `docs/title.md` (THE REAL SUN)
- [x] Height follows the real elevation: peeks over the rooftops at the real sunrise, fully behind them at the real sunset, never
      hidden once the sun is ~4° up; a fitted two-piece curve keeps it climbing all morning; the rainbow shape stays round
- [x] The neon catch at the real sunset (within seconds), the morning goodbye 5–25 min after sunrise; tall edge towers move the
      ends inward (symmetric) or lift the top (real timing wins)
- [x] `&at=lat,lon` preview location; tests: four skylines × three cities × three dates

### ✅ Phones: THE SUN'S BIG ARCH (Oct 20, 2026) — `docs/title.md` (THE REAL SUN)
- [x] One rainbow over the whole sky: up from below the far-left rooftops, over the top, down behind the far-right towers;
      position = the real day (`sunArc` u), the top behind SPEAKEASY at a summer noon and at the tagline at a winter one
- [x] Behind buildings at both ends and wherever it lines up with a tower; behind the words (never the NEON letters), which keep
      a soft dark edge while it's there; never near the corner buttons; desktop unchanged
- [x] THE NEON COMES ALIVE follows the drawn arch (a tower it dips behind never fires the catch early); &speed= previews glide
- [x] Tests: sun.test.mjs (the arch at many dates, north + south), neon.test.mjs (the tall-tower case), e2e-sky (noon behind the word)

### ✅ HUSH WORDS (Oct 19, 2026) — `docs/content.md`, `docs/data-model.md`
- [x] Room codes are common 4-letter words: 798 hand-curated (no homophones, nothing rude / gloomy / tricky to spell), built and
      checked by `scripts/build-hushwords.mjs`; a word rests 24 h after its room closes (`hush/`), claimed by a transaction
- [x] JOIN accepts any 4 letters (I and O too); old random-code rooms and their invite links keep working until they close
- [x] LOCK THE DOOR (host, lobby): no new players; anyone already inside rejoins; enforced in the rules
- [x] The lobby's password card; "HUSH WORD" everywhere; share text "Get in here — the hush word is MINT"; a light guessing guard
- [x] Tests: hush.test.mjs, rules (lock, claim race, hush/ abuse), e2e-hush.mjs (22 checks)

### ✅ THE NEON COMES ALIVE (Oct 19, 2026) — `docs/title.md`
- [x] The sign sputters to life through the golden hour (silent, seeded, growing, letters sticking) and catches — the only sound —
      when the sun's drawn disc goes behind the rooftops; the city signs answer one at a time; never the weather
- [x] Mornings: the city signs go first in the dawn twilight, then the logo falters and dies letter by letter after the disc clears
      the rooftops; the dock follows (icons dark through the ramp, HOST never sputters)
- [x] Opening mid-way shows the right stage; the intro adapts; ALWAYS NIGHT; Reduced effects fade; &speed=60 fast-forward (test-only)
- [x] Tests: neon.test.mjs + e2e-title (13 checks)

### ✅ Mobile skyline + the sun's low arc (Oct 19, 2026) — `docs/title.md`
- [x] Portrait phones: the street comes down to just above the dock, the rooftops only a little — taller towers, a valley skyline
- [x] The sun's phone path: across the open band under the tagline (higher in summer), rising out of / setting into the side towers;
      never near the corner buttons; the moon unchanged; desktop unchanged
- [x] The dock's icons are tubes of the same sign (on with the power-on / dusk, off at dawn, empty glass by day)

### ✅ THE NEON RING — the title's dock (Oct 19, 2026) — `docs/title.md`
- [x] One floating smoked-glass tab bar replaces HOST / JOIN, THE BOARD / GAMES and the welcome line: JOIN · BOARD · [HOST] · GAMES · YOU
- [x] Custom neon line icons (door, trophy, tiles) and YOU as the player's own emblem (a neutral one before a profile)
- [x] HOST: a raised dark-glass disc in a cradle, a neon tube ring in the sign's own colours (every holiday by itself; four tubes on
      a multi-colour sign; blends), always lit (softer by day), flickering on with the letters, breathing, reflected on the street
- [x] JOIN: a glass panel above the bar (all the code-box behaviour; closes by JOIN / outside / swipe / Escape; above the iOS
      keyboard); REJOIN and notes float above the bar; the bar never moves; no blur on the lowest tier
- [x] Tests: e2e-title "THE NEON RING" section (19 checks)

### ✅ THE REAL SUN (Oct 19, 2026) — `docs/title.md`, `district/sun.js`
- [x] Rises left at the real sunrise, sets right at the real sunset (mirrored in the south), real height by season, framed into the
      open sky: never across the sign, the tagline, the corner buttons or the dock; phones: beside / above the sign like the moon
- [x] Colour and size by elevation (red-orange, large, squashed at the horizon → warm white), cached disc + bloom, no flare
- [x] Sunrise / sunset behind the skyline with a halo; warm rim light and gold window glints on the sun-facing side; faint golden-hour beams
- [x] Thin cloud glows, overcast hides it (a brighter patch), none in rain / heavy fog
- [x] Real solar eclipses from the geometry (Meeus lunar series, topocentric): partial crescents, totality with a corona and a dark sky
- [x] Preview: `&force=eclipse-sun,totality`; tests: sun.test.mjs + e2e-sky.mjs (incl. 60 fps at golden hour, 4× CPU)

### ✅ AIR TRAFFIC + SATELLITES (Oct 19, 2026) — `docs/title.md`, `district/aircraft.js`
- [x] The old flying light streaks and the old satellite train removed
- [x] Simulated planes by the local hour (busiest evenings, very rare 2–5 am, minutes apart), never level, at their own heights
      and speeds, behind the clouds and the skyline, never across the sign / tagline / dock (on phones: the strip above the sign)
- [x] Night: red / green nav lights correct for the direction, a double-flash strobe, a red beacon; approach planes with landing
      lights; sunset / dawn silhouettes and day glints with contrails that spread and fade; rain / fog / overcast respected
- [x] Satellites only in twilight on clear skies: single faint points; a Starlink train on about one evening in four or five
      (seeded by date), fading into the earth's shadow; Reduced effects: fewer planes, steady lights
- [x] Preview: `&force=planes,approach,satellites,sat`; tests: aircraft.test.mjs + e2e-sky.mjs (incl. 60 fps at 4× CPU)
- [x] Fix (iPhone): high planes were dark specks on the deep blue — now sunlit silver by day, larger on phones; every path kept
      above the real rooftops (low ones used to slip behind the side towers)

### ✅ LIVE WEATHER + the city's life (Oct 19, 2026) — `docs/title.md`
- [x] Real local weather: `/api/sky` (Vercel IP location, rounded ~35 miles, Open-Meteo, 15-min cache per area); the sun, moon and
      stars from the real place; the seeded fake rain removed (no weather = a dry city)
- [x] Clouds (noise shapes, light from above and from the city below, an overcast deck), rain in depth with wind, splashes and
      rings, storms (sky flashes, bolts, every drop lit, the glass flickers, synthesized thunder), fog banks, real snow settling
      on roofs and the sign's tubes, a first-snow hush; a deep freeze (frost ferns at the screen's edges, icicles, rime, frosted
      windows) on really cold days
- [x] HOST / JOIN glass takes the sky's light; rain on the glass
- [x] Birds: geese V's in the migrations, summer swifts, rooftop pigeons (tap: they scatter and come back), a rare heron
- [x] The street: traffic by the clock (rush hours), an elevated train, steam on cold days
- [x] The planets in their real places, real lunar eclipses (a blood moon); the sign by day as empty glass tubes; the two
      blade signs never the same colour; the sign's day flicker no longer leaves letters lit
- [ ] Recorded thunder / rain (the owner may supply royalty-free files: `RECORDED` in ambience.js)

### ✅ Safety net (Oct 19, 2026) — from the project review's top items (`docs/testing.md`, `docs/profiles.md`, `docs/audio.md`)
- [x] **Errors from phones:** js/errlog.js → `POST /api/log` → grouped `errlog/` entries → "Errors from phones" on /admin (count,
      devices, browsers, screen, build, stack; clear one / all; 30-day prune). Noise filtered, no ids sent, rate-limited
- [x] **GitHub checks** on every push (unit, rules, /api, smoke on the emulators) — next to the deploy, never blocking it
- [x] **Fresh data after a deploy:** `/data` revalidates on every load like the code (was: cached up to a day + a week stale)
- [x] **Lighter first visit:** the twelve game stylesheets + the match kit's load with their game (index.html links 7 sheets, was 20),
      in the old cascade order; shared animations and helpers moved to components.css (five keyframes lived in cipher/signal and
      would have stopped animating OVERCLOCK, BLUFF and DOUBLE AGENT). NEON PAR's stray `.gc-name` rule no longer shrinks the
      lobby's game names (17 px as designed, scaling down on narrow phones). `e2e-loading.mjs`
- [x] **Admin STATS:** live now (players in rooms, rooms, games in progress), games played (week / 30 days / all time, avg
      players), matches per day, most active players (week / all time / XP), new + returning players, busiest times heatmap
- [x] Admin on phones scrolls (it inherited the game screens' page lock); TODAY in games played, most active players and the players box
- [ ] Next from the review: a real-phone night (6–8 phones incl. an old Android / Low Power Mode) and a look at the Firebase plan's
      connection limit (Spark: 100 at once ≈ 12 full rooms)

### ✅ Stage 14 — RUMRUNNER (Prohibition trading, the city diorama) (Oct 2026) — `docs/rum.md`
- [x] Rules first: six goods × six districts with tendencies, seeded daily prices, news spikes / crashes, rumours (70 % true),
      weather with effects, a shared market moved by everyone's trades, Balboni's compounding debt and his collectors, the stash,
      six upgrades, tip-offs, the feds / hijackers / lucky finds with pre-rolled dice; a whole day replayed from a private log;
      whole-match tests at every length, the server replaying the whole city from the books (`verifyDays`)
- [x] Host picks 15 / 20 / 30 days and a 30 / 45 / 60 s day; the day ends early when everyone's DONE; rejoin re-reads your
      logs; host migration repeats the night; late joiners watch
- [x] The city: a three.js diorama (instanced buildings, towers, signs, lamps, cranes, trains, mansions, searchlights, rain, fog,
      lightning, the dawn of the last morning), trucks in player colours driving at dawn, the camera swooping into events; a
      deco-gold glass UI: market cards with trends, BUY / SELL drawers, Balboni's office with typed dialogue, the stash, the garage,
      travel + TIP OFF; dawn / night cards; THE NEON GAZETTE drawn on canvas (saveable); the podium + THE LEDGER
- [x] Music: the owner's run1–4 (calm pair first, then the driving pair, seeded per room), ducking for events, victory.mp3;
      rain / thunder / city / engine ambience, siren, register, typewriter, printing press, jazz stings
- [x] THE BOARD: BIGGEST FORTUNE per length (15 / 20 / 30 days), wins; the economy simulator `scripts/sim-rum.mjs`
- [x] **The rules file changed: re-publish `database.rules.json` in the Firebase console.**

### ✅ Stage 13 — HIGH STAKES (wager trivia, the signature room) (Oct 2026) — `docs/stakes.md`
- [x] Rules first: chips, bets (min 10 % / at least 10, max all in, timeout = the minimum), payouts (MEDIUM 1×, HARD 2×, DOUBLE DOWN
      rounds 4 and 8 ×2), house loans (200, repeatable, subtracted at the end), ties by total answer time, ALL IN last-to-first —
      all derived from the round results; whole-match tests with 2 and 8 players and a host replay
- [x] Questions: Open Trivia DB (session token, batches of 50, rate-limited) → The Trivia API → the bundled bank; MEDIUM and HARD only;
      eleven table categories, never the same one twice in a row; a seeded difficulty plan, the final always HARD; obfuscated in the room
- [x] Hidden bets and answers in a top-level node only their owner reads (the host only from the showdown on); public lock flags;
      rules tests; rejoin restores your locked bet and answer; host migration in every phase; late joiners watch
- [x] The back room: a baked Canvas 2D room (frosted-glass neon, emerald felt with a woven texture and printed gold, a polished rail),
      the lamp's warm pool and sway, haze in the lamplight, chips flying in weighted arcs, the 3D gold-foil category card, the cream
      and gold question card, a bet dock with a chip slider and draggable chips, showdown cards flipping in sequence, DOUBLE DOWN flare +
      gold sweep, ALL IN darkness and a spotlight, the winner's slow chip rain; quality tiers; reduced effects
- [x] Music: the owner's high1–3 (seeded per room, crossfading), ducking for showdowns, near-silence for ALL IN, victory.mp3 on the
      podium (a new per-game `FINAL_MUSIC`); tactile synth SFX (chip clacks, stacks, flip, lock, chime, slide, accent, drone, tick)
- [x] THE BOARD: best final stack and biggest single hand (records), wins (career), every round replayed by the server
- [x] **The rules file changed: re-publish `database.rules.json` in the Firebase console.**

### ✅ Profiles, THE BOARD and SPEAKEASY RANKS (Oct 2026) — `docs/profiles.md`
- [x] **Automatic profiles, no signup:** made by the server on a device's first contact from the name / avatar / colour it already
      uses (existing players on their next visit); Name#4821 tags unique per name; live emblems + tags in the lobby, chat, podium
      and results lists (the room seat carries the profile id; the rules accept only your own)
- [x] **Profile key** NEON-XXXX-XXXX-XXXX (32-letter alphabet, no O/0/I/1, 60 bits; only an HMAC on the server; restores rate-limited):
      restore on a new phone / browser (the blank profile it made is removed), view + copy, a new key retires the old; a reminder sheet
      after the 3rd and 10th match until it's saved; the profile screen explains Safari vs the Home Screen app
- [x] **Server-verified results** (`/api/report`): every phone reports at the podium; the server reads the match from the room itself
      (a reporter's snapshot only when the room moved on, and only if it agrees with the host's game-night record), checks every
      record for plausibility per game, and applies each player exactly once (one transaction per player stats node keyed by match);
      a localStorage queue retries offline reports; clients can no longer write boards, stats, XP or ranks (rules)
- [x] **Boards** for every game: records (SLIPSTREAM distance, PULSE per song × difficulty, Score Rush, OVERCLOCK Standard, CIPHER best
      match + fastest 5-letter solve, NEON PAR 9 holes to par) and career (wins, win rate after 10 games, GRIDLOCK wins per mode +
      fleets sunk, DOUBLE AGENT escapes + agents caught, LAST SIGNAL eliminations, NEURAL BLUFF players fooled, PRISM DROP KOs);
      THIS WEEK (keyed by Monday 00:00 Eastern, no reset job) and ALL TIME; top 100 paged + your exact rank anywhere; CDN-cached reads;
      names joined at read time (a rename shows everywhere, past records too); offensive names read "Player#tag" (always-on filter);
      renames once a day (the tag follows when free); "Show me on global leaderboards" (off: still counted privately)
- [x] **SPEAKEASY RANKS:** NEWCOMER → REGULAR (250) → INSIDER (2,000) → MADE (7,500) → LEGEND (25,000), XP on the server for every
      match (placing, wins scaled by table size, personal bests, a new game tonight, variety); five emblems from a steel token to an
      ornate sunburst (an SVG sprite, a bold mini drawing for 15 px)
- [x] **THE BOARD** (the title's third door, and neonspeakeasy.com/board for anyone, with PLAY NOW and its own link preview): the
      speakeasy's back room in Canvas 2D — mahogany and brass, Art Deco windows onto the night city, a lit back bar, pendant lamps,
      haze, a slow camera drift — and a luminous scoreboard: game tabs that relight the room in each game's colours, cascading rows,
      gold / silver / bronze top three, your row pinned in your colour
- [x] **Results moments** on every podium: NEW PERSONAL BEST / #14 WORLDWIDE / ENTERED THE TOP 10 / #1 THIS WEEK plaques with a light
      sweep and counting ranks, the XP bar, and a ≈ 3 s RANK UP (the old emblem shatters, the new one forges in light); the title's
      preview sheets show each game's top 3 + your rank; the membership-card profile screen; premium synth SFX (tab, cascade, chime,
      flourish, fanfare, forge); menu.mp3 on THE BOARD
- [x] **/admin** (your profile id in `ADMIN_PIDS`): search, remove a record, reset a board, rename, hide from the boards, audit log
- [x] Tests: `profiles.test.mjs` (week keys across DST, XP tuning, the name filter, keys, the catalog, every game's results +
      plausibility), `server.test.mjs` (the functions on the emulators), rules tests for the new nodes, `e2e-profiles.mjs` (the flow)
- [x] **Setup:** a Firebase service-account key + Vercel environment variables, and **re-publish `database.rules.json`** (docs/profiles.md)


### ✅ CITY 2.0 — THE BEAT-SYNC PASS (Oct 24, 2026) — `docs/audio.md#the-beat-sync-pass`, `docs/harbor/passes/bs.md` (the owner after three patches: "all over the place … a slower rhythm … gets lost again"; "losing hope on it")
- [x] The causes from her readouts: two sources mixed (grid punches + off-beat kick hits + a calm-on-miss), the SKEW flag flipping on every
      song-clock re-anchor (the "slower rhythm" = the half-time grid alone; "lost" = the kicks back in); FP2's gathering window (±0.4 beat =
      ±226 ms at 106 BPM) could never measure her +237 ms; the tier judged the return's frames
- [x] ONE SOURCE (`core/harbor-beat.js`): `beatMode(song)` from the song alone (`grid` / `direct-grid` / `tempo` / `calm`), the tempo set from the
      grid and never eased or touched; EVERY BEAT punches (`beatPunch`, weights 1 / 0.45 / 0.72 / 0.45); the strength from the loudness
      (`onsetEnergy` → `levelOf`), never from when a kick lands
- [x] THE LEAD, one estimator (`createLead` / `leadKick` / `leadFast` / `leadAnchor` / `leadState` / `leadToSave`): residuals wrapped ± half a beat
      round the current lead, the median of 24 once 6 agree; SETTLING after every resume / return / route change (half the gap, ≤ 80 ms a kick:
      +240 ms in ~5 agreeing kicks), LOCKED nudges ≤ 10 ms, a shift with no event found from the last 6 kicks; bounded −250…+350 live, the device
      saves −80…+120; the iOS default −40 ms
- [x] `audio/beat.js`: `beatKick()` → `{ live, energy, hit }`; the heard / skew / re-measure layers gone; the readout: `level`, `lead … (default |
      locked | settling · why · n kicks | settled a → b)`, `heard` = the residual; `music DAY (setting | panel)` when the mood is a choice
- [x] `scene.js`: `returnGrace()` — a return never costs a tier (3 s hold, the frame window emptied); a no-change resize never re-bakes
- [x] The extras: `ambience.js#neonTwitch` (the lit sign's random flickers at the tap's gain through the tap's cap, 1 in 3 +2 dB); SPEAKEASY
      white on party nights (`--pw`); the mailbox out of the plan; `e2e-harbor.mjs#okT` (pure-speed checks are warnings on CI, listed in the
      summary); the PULSE STRENGTH panel check waits for the scene's frame
- [x] Tests: `harbor.test.mjs` 157 (+ THE BEAT-SYNC PASS ×5 incl. THE WHOLE CHAIN through a +237 ms return; the lead's basics rewritten; the
      mailbox gone); the unit suite 560; e2e-harbor `music` (+ RETURN never costs a tier)

### ✅ CITY 2.0 — PROMENADE FINAL TOUCHES (Oct 24, 2026) — `docs/harbor/passes/pf.md`, `docs/audio.md` (FP3 + THE SKY SOUNDS) (the owner on FP2: the promenade is filled out — lock its final layout)
- **The cloud test job** (`.github/workflows/harbor.yml`): the whole e2e-harbor suite on GitHub after a City 2.0 push (≈ 7–9 min; a newer push cancels; cached); its slow-machine flakes made to wait for their conditions.
- **The final layout:** the cart HIDDEN (`CART_SHOWN`, back in 8b), the bench + a bigger crabapple just left of the crossing (the DOUBLE AGENT blade free), the tall lamps a matched pair FLANKING the crossing, the globes at the front corners, a 1920s OLIVE-GREEN PILLAR MAILBOX by the right curb.
- **The centrepiece:** a flush BRICK COMPASS-ROSE INLAY (red + buff + dark brick, worn where feet go, lit by the pools) + an EVENT LIGHTING RIG (four flush brass floor spots, `harbor().centrepiece.set()` for 11a–c, `&force=centrepiece-test`: a lit obelisk).
- **The light:** the pools re-baked for the new lamps (people readable everywhere — the bench, the inlay, the door, the lobby line's corner); warm UPLIGHTS in every tree grate (the trunk + the crown's underside glow, the top fades out).
- **The speakeasy corner + the street:** the street under the dock TARRED setts + tar joints + a clear curb step; the string lights OFF until 7b; the blade's lamps concentrated (even face, the name pops), the billboard's a step brighter.
- **Sound:** the car's sound placed on the clock (its peak on the car's mid-crossing, prefetched, panned — it came 5–6 s late); THE SKY SOUNDS (12 files → 16 takes, 3.2 MB) wired to the helicopter, airliners, banner plane, geese, drone show, balloons (UFO / TR-3B / jets filled for 6b).
- Neon by depth verified at 402 (normal + party): clean.

### ✅ CITY 2.0 — FOREGROUND POLISH 2 (Oct 24, 2026) — `docs/harbor/passes/fp2.md`, `docs/audio.md#fp2` (the owner on FP: "a big jump", ~8 / 10)
- [x] The beat after returning: the lead RE-MEASURED on every resume / rebuild / page return / route change + on a SKEW alone (`leadRefresh`, `leadKick`); +100–146 ms in ~10 kicks; the readout shows it converging
- [x] The promenade: the corner maple + the urn removed; the medallion at 273 pt (in front of the crossing) + `centrepieceCap`; the cart at 213 + `L.cart.route` / `stopX` / `EVENT_CLEAR` (8b); the bench at 158 under a FLOWERING CRABAPPLE; the parked bus + cars off (`PARKED_TRAFFIC`); the lantern on a far kerb + a cast-iron post; the framing maple rebuilt (`deepen`, a bounce light, five limbs, a fuller crown)
- [x] The cobbles at night: a packed-sand grout lit by the pools, soft rounded stones (`street.js#paintSett`, shared with the street)
- [x] THE STREET UNDER THE DOCK (full-bleed): gutter, setts, a streetcar track, a manhole, a drain, the season in the gutter, a wet hook (`streetWet`); a 1928 Tudor sedan in five paints crossing it on the implied road's clock while the dock rests (`motorcar.js`, `carAt`, `carVis`)
- [x] CRISP LIGHTS: the pole's + the shop lamp's + the sconce's clouds → a core, a tight halo, light landing (baked); tighter halos on the lamps + the cart (`POLE_HALO`, `SHOP_GLOW`, `LAMP_HALO`)
- [x] THE BARBER POLE: LED cool white; per-device-pixel analytic stripes placed 1 : 1, the phase a pure function of time (the jitter's likely cause: a downsampled texture); party nights magenta / electric blue / gold with a gentle punch
- [x] PARTY TIMING: 8:30 warm-up / 9:30 peak / calming after 1 am, both after tonight's power-up (`harborPartyPlan`, `partyReadyHour`); the party music from the warm-up
- [x] NEON BY DEPTH (the owner's add-on): `DEPTH_HUE` 60°, the pairs by contact + "directly behind", `fixDepth`, `partyPlan` on the hue ring, the keyline gap (`eraseFront`), near / far ±6 % — 10 → 0 city clashes, 18 → 0 party clashes at 402
- [x] Tests: harbor.test 131 → 144, the unit suite 539; e2e-harbor groups party, music, promenade, core, speakeasy, neon (all green); the smoke check 3 / 3

### ✅ CITY 2.0 — FOREGROUND POLISH (Oct 23, 2026) — `docs/harbor/passes/fp.md`, `docs/audio.md#fp`
- [x] §0 the beat after returning: a pure SONG CLOCK on the element's currentTime (re-anchored on every element event, visibility, rebuild; > 30 ms drift), the song's own bar + beat + `drift` on the readout, the HEARD OFFSET (`SKEW`: the kicks ignored, never applied)
- [x] The promenade re-layout: the back row (maple · tall lamp · maple + bench · [the crossing] · tall lamp), the open floor (the medallion, the cart, the corner urn), the front edge (two corner globes + the framing maple); the sketch's curb planter + the phone's crabapple dropped (hidden / not in the row)
- [x] THE URN (a Deco cream-terracotta urn: gadroons, chevron frieze, rolled lip, lathe shading; thriller / fillers / spillers by the season); the night light plan (wider cool pools, the cart's glow, a bounce light on the props); the blade baked after the trees beside it
- [x] The billboard on a short dark frame (⅛ open, its foot 3.4 pt over the string lights); the barber pole a helix strip slid sub-pixel (60 = 30 Hz), white + the hero light, the sconce + the shop lamp softer; the blade dimmer at night
- [x] The stop lights side-on (two-way 1920s heads), the WALK / WAIT lantern across the road, one 46 s cycle on the city's clock (`signalAt`)
- [x] Sounds: the water 0.07 + a 1.6 kHz low-pass (≈ −9.8 dB), the bed × 0.71 under the music + waiting for the song, varied gull runs, cars 0.1; PULSE_DEFAULT 1.75; the panel's TOOLS: READOUT + AUDIO PANEL (`js/ui/debug-tools.js`)
- [x] Tests: harbor.test 131, city-sounds, e2e-harbor 260 / 261 (the water seam on its limit — docs/harbor/passes/fp.md), unit 525, smoke 3 / 3; two review passes (402 noon / golden / night / party, the corner, 390 + 430); A/B perf same

### ✅ CITY 2.0 — PART 8a: THE PROMENADE'S LOOK (Oct 23, 2026) — `docs/harbor/passes/part-8a.md`, `docs/audio.md#the-city-sounds`
- [x] Section 0: the billboard onto the speakeasy's roof (its own baked group, a dunnage platform so its feet show over the parapet); the blade's name bigger (taller board, wide letters, the two-word split fixed); the corner-turn preview removed
- [x] The first-tap surge whenever the NEON sign is off (`neon-ramp.js#firstTapAnswer`); the pulse after returning (a frame-loop watchdog, `pulse` on the readout, the AUDIO panel's `city` row); PULSE STRENGTH 50–250 % (default 130 %); the neon tap sounds × 0.75
- [x] THE CITY SOUNDS: 65 named slots (`core/city-sounds.js`), the player (`audio/city-sound.js`), the events wired (`screens/harbor/sounds.js`), `scripts/add-city-sfx.py`, the panel's SOUNDS; water-lapping, city-hum-day / -night, car-1920s-pass (4 takes), gulls (4 takes) imported (church bells + rumbles cut, levels by analysis)
- [x] The grey-box stop ×2 (the owner: people ~⅔ of the door, the lower middle filled, autumn by the real date, the flag removed, the stop lights off the wheel; the medallion into the open plaza, the left globe dropped)
- [x] `core/harbor-promenade.js` (the bands, the sizes, the phone's layout by screen fraction, the season, the implied road's passes on the clock, the walkable zones); SIZE.person 20 → 27 pt
- [x] The ground (setts, pavers, the front curb, asphalt), the lamps' pools baked at the lamps' ramp, crafted Deco lamps + their lit glass, shadows along the real sun; the trees (`core/harbor-trees.js`, `trees.js`, falling leaves); the props (`props.js`); the implied road (`roadlight.js`, the car sound, `harbor().road.wash` for the raid)
- [x] The panel's PROMENADE category (four seasons, the implied road off, a car passing); `&season=`, `&force=no-lamp-light`
- [x] Tests: harbor.test (+ the billboard, the promenade, the seasons, the passes, the trees, the props, the slots), e2e-harbor `promenade` + `sounds` + `music` §10; three review passes (402 day / golden / night / party, the seasons, 390 / 430 / desktop); the A/B perf: same

### ✅ CITY 2.0 — PART 7a: THE SPEAKEASY'S LOOK (Oct 23, 2026) — `docs/harbor/passes/part-7a.md`, `docs/audio.md#7a`, `docs/title.md`
- [x] §0 the layout: corner buttons 36 pt (44 pt tap areas) everywhere, the corners split on the title + the lobby (☰ left, ♪ right), the
      NEON sign ~24 pt higher (both cities), the lanes clear of the ☰
- [x] §0 the music's first tap: the NEON sign's surge by day / a brighter race at night, once a visit, only when the music really starts
- [x] §0 the beat after returning: the frozen analyser ignored, the direct element's grid drives the lights (`direct-grid` / `tempo`); the
      pulse a step stronger; every sign's spell-on in turn (+ `&force=spell-on`); the AUDIO panel's header = its detail
- [x] §0 the preview panel in collapsible categories (+ the corner turn, the first tap, the spell-on, SUNRISE / SUNSET, the word towers' text box)
- [x] §1 the speakeasy (core/harbor-speakeasy.js + speakeasy.js): walls painted flat + projected, the Deco facade, the barbershop, the rooms
      by the hour, the barber pole (lit + slow at night; a raid hook), the rooftop + mounted string lights, a 'front' bake for the front row
- [x] §1 the ghost ad: weekly (never doubling tonight's billboard); the turned corner (≥ 70 pt) as a preview — it hides the wheel's leg + pier,
      so the default is the plan's fallback (3): a painted blade sign with two lamps; the owner decides
- [x] §2 the near brick snapped to device pixels (the bake was already at DPR 2), quoins, soldier courses, cornices, returns in shade; the
      lighthouse by day as a lit cylinder (masonry, rust, a stone plinth); the sun's colour by altitude (+ the morning city warmer)
- [x] three refine passes (day + night at 402, 390 / 430 / 1440), harbor.test + e2e-harbor (+ the speakeasy group), the A/B, docs

### ✅ THE iPHONE MUSIC BUG, M4 (Oct 23, 2026) — `docs/audio.md#m4` (the owner's iPhone after M3, with the AUDIO panel's evidence)
- [x] The evidence read: every NEW context made inside a real tap says `running` (resume ok) and its clock never leaves 0.00 while the song
      element plays on and the probe hears nothing (six rebuilds, none started) = a started output unit never called: the AVAudioSession
      inactive — the page set `audioSession.type = 'ambient'` (deactivated in the background, re-activated for an element, not for Web Audio)
- [x] The fix: `'playback'` while the music is on (plays with the silent switch on, like YouTube in Safari; stops other apps' music),
      `'ambient'` off / muted — set before the context, re-asserted in every tap / back on screen / statechange / settings
- [x] THE DIRECT PATH: a plain `<audio>` element (never in the graph) takes the song at its place when the graph is dead — at once if armed,
      else in the tap; muted by mute / MUSIC OFF; the beat on the grid; back onto a voice at a tap once a context's clock has run 2 s
- [x] Frozen seen in 0.7 s for a context that never started and at the tap itself; a rebuilt context that froze is not rebuilt again for 20 s
      (the loop that cost 5–6 % slow frames); the old context closed first; the contexts alive counted; a refused `new AudioContext` logged;
      a fade on a stopped clock sets the value straight; the voices + the direct element re-armed in every tap; hiding the page no longer
      aborts a pending activation
- [x] The AUDIO panel: `alive`, the session type set (when, why), the output path (`WEB AUDIO` / `DIRECT ELEMENT`), `DIRECT` in the title,
      repaints only on change
- [x] The preview panel's MUSIC row says where the mood comes from (the phone's MUSIC MOOD setting was forcing MORNING all day); AUTO +
      CLEAR ALL put that setting back to AUTO
- [x] e2e-harbor music §8 THE EVIDENCE (the frozen fresh contexts + the session, emulated) + §7 reworked: 76/76; audio-resume; smoke;
      units 491. e2e-lobbysong's STUCK check fails the same on the previous commit (Known issues)

### ✅ CITY 2.0 — FIX PASS M3 (Oct 23, 2026) — `docs/harbor/passes/m3.md`, `docs/audio.md#m3` (the owner's iPhone: the music still dies; the billboard dark; the brick flat; the small clouds cheap)
- [x] The music bug made visible: THE AUDIO PANEL (`&debug=1`, both cities, any screen — the context + its clock, the song element, what should
      play, the last 8 events with times: visibility, page show / hide, taps, every resume + play with its result or error)
- [x] Reproduced on this machine by emulating iOS's gesture rule in e2e-harbor (M2 failed 3 of 3), then fixed: gestures = touchend / click /
      keydown (a touch's pointerdown isn't one), the song started inside the tap, interrupted / frozen / unhonoured contexts rebuilt at once,
      re-arming refused voices, every silent tap rescues, the music button rescues in its own click
- [x] The learned lead: sign right (a test), only strong kicks within ±80 ms of a beat, clamped −80…+120 ms, the listener's lag follows the
      frame rate, heard kicks released when heard; the readout shows the lag
- [x] The billboard lit all night: the lamps wash the whole board (LAMP_DIM 0.5 → 0.1); `shots.mjs --crop bill`
- [x] Brick at noon: courses, mortar, a soot band, lintels + sills (baked, by the sun's height); the small cumulus dropped / broken fragments +
      wisps (≤ 4), near small ones grown to heaps, soft scud melting into the deck
- [x] harbor.test 105, units 491, e2e-harbor music §7, e2e-lobbysong, audio-resume, smoke

### ✅ CITY 2.0 — MUSIC FIXES + DAY BUILDINGS (Oct 23, 2026) — `docs/harbor/passes/m2.md`, `docs/audio.md` (the owner: the music dies after leaving Safari; the day "a little flat")
- [x] City 2.0's EVENING without City 1.0's slip8 (the importer skips it for good; `--reuse` refuses City 1.0 songs); a unit test
- [x] THE MUSIC COMES BACK (both cities): every resume checked after 1.5 s, a stuck context REBUILT in the next tap (music re-made in the same
      tap, the lobby's song re-placed on the room clock, PULSE's clock re-sampled, the SFX chain rebuilt); errored / stalled songs reloaded at
      their place (never "missing" unless a 404); a dead voice seen by a probe; bfcache + the iOS audio session; the music button means PLAY
      when the music should be on but isn't
- [x] The beat as heard: Safari's missing `outputLatency` (the output timestamp / ~20 ms), each phone measures its song element's lead from the
      kicks on trusted grids (Chrome: 2 ms); the readout's `sync` line; party3 re-checked (stays untrusted: syncopated kicks)
- [x] Day buildings: cast shadows between buildings along the sun (both baked groups, multiplied blue-violet, soft, lazy per wall), contact +
      foot occlusion, recessed windows, rusticated bases, brick batches, belt courses, a warm facade gradient, brighter sunlit sides
- [x] The billboard's gooseneck lamps: ~6–8 pt enamel shades on clear curved arms, a bulb + a cone of light when lit, never over the mark / name
- [x] pixdiff (night / party / dusk / golden = the lamps only), harbor.test 104, city-music 16, e2e-harbor 169/169, e2e-lobbysong 12/12,
      audio-resume, smoke, units 490; perf A/B `np-day` / `np-night` / `np-party`: same

### ✅ CITY 2.0 — SKY POLISH (Oct 23, 2026) — `docs/harbor/passes/sp.md` (the owner: the clouds a 7/10)
- [x] CIRRUS drawn as groups of wisps (fibratus, mares' tails, tufts) over a soft body, never straight / parallel / evenly spaced; a
      cirrostratus veil on a hazy high day; lit first + last at sunset; above the tagline's band; `&wx=cirrus|veil` + the panel
- [x] The cumulus: soft uneven bases with rounded ends, lighter at the edges; the self-shadow on a smooth thickness field (no seams);
      towers + fractus; stratocumulus as one lumpy mass
- [x] Overcast: only scud in front of the deck; the city's light flat + cool-grey by day (`sunLook.ovc`, `faces`)
- [x] The moon: a wide gaussian glow; the 22° halo only under a veil, faint, never across the words; the Harbor's sun near-white from ~9°
- [x] Beams + searchlights meet the clouds (`rayHit` / `beamPatch`, masked by the cloud's sprite, cached); the cloudy party's cost:
      no re-light at birth, none by moonlight, the per-frame column scan gone
- [x] Contrails: one smooth trail of puffs on a fixed time grid (no steps at 60 / 30 Hz), a steady head
- [x] Buildings by day one small step; pixdiff (`night-nc`, `dusk-nc` identical; `golden-nc` the sun only); harbor.test 102,
      e2e-harbor 112/112, units 472, smoke; perf A/B `np-pclouds` / `np-clouds` / `np-party`: same

### ✅ CITY 2.0 — THE DAY LOOK (Oct 23, 2026) — `docs/harbor/passes/dt2.md` (Day touch-up part 2)
- [x] THE CLOUDS, a full rework: `core/harbor-clouds.js` (PURE + tested: the kinds from the real weather + the cover by height,
      the perspective layout with clusters and the row rule, the light for the hour + per cloud) + `screens/harbor/clouds.js`
      (cumulus as smooth unions of billowed 3D lobes, stratocumulus as merged heaps, altocumulus + the overcast deck as perspective
      noise fields, cirrus as drawn filaments; per-pixel light with a self-shadow march, hue-keeping highlights; shapes cached,
      re-lit in time slices, crossfaded); the sky beams catch them; `tests/integration/clouds-preview.html` + `shots.mjs --page`
- [x] The buildings by day: warmer lit sides, deeper blue-violet shade, a firmer side by day, crisp arrises + cool corner lines,
      brighter ledges, deeper setback + cast shadows, stronger aerial perspective, a deeper day horizon, the gold crown in the sun,
      glass mirroring the clouds (broken at the mullions), richer copper
- [x] Windows by day: per-building character (office ribbons, apartments with curtains + blinds + transoms, tall Deco windows),
      varied reflections pane by pane, tone bands far away — the lit layer's panes unchanged
- [x] pixdiff: `dusk` + the no-cloud twins (`night-nc`, `party-nc`, `dusk-nc`, `golden-nc`) — the night, the party, the blue hour
      and golden hour unchanged except the clouds

### ✅ CITY 2.0 — THE LIGHTS + SIGNS PASS (Oct 23, 2026) — `docs/harbor/passes/dt1.md` (Day touch-up part 1)
- [x] THE BLUE-HOUR POWER-UP on the one darkness input: the dusk curve on the sun's elevation (golden hour's flat 0.35 gone), the
      power-up sunset → −7° with tonight's seeded order (outlines cluster by cluster in a sweep, signs one by one), the ramps re-cut
      (the billboard's lamps first, the lamps at sunset, floodlights mid blue hour), the windows (~5 % in golden hour, lower floors
      first, all by the blue hour's end), the BLUE HOUR look (a deep-blue sky, night tones) — City 1.0 untouched; mirrored at dawn
- [x] Floodlights: the wheel backdrop's gold roof accent, the wall behind the lighthouse (+ the beam brightening it), uplit landmarks
      (EMPIRE, sunburst, m-right), the waterfront row behind `&force=flood-front`
- [x] The signs: the left roof slot removed (the EMPIRE whole), the slot rule + full names (two words stacked on a roof sign, the
      long single words on the billboard), the week's rotation (every game every week), roof-sign steel lattice + catwalks, the
      blade bolder + bigger bulbs, the billboard rebuilt as a poster on its roof (lowered blocks, A-frames, catwalk, ladder) with
      four gooseneck lamps (a dim wash at night)
- [x] The glass tower: a fine outline, lit floors, its party beam; the sign's dark halo (CSS tagline + canvas logo / SPEAKEASY) +
      the moon dimmed behind the tagline; load hitches never cost a tier (8 s grace), the session's after-10 s line, the readout at
      the bottom; the panel's LIGHTS group + POWER-UP / POWER-DOWN times

### ✅ CITY 2.0 — CLEANUP C1.5 + SPEED (Oct 22, 2026) — `docs/harbor/passes/cleanup-c15.md` (from `docs/harbor/review-2.md`; no visual change)
- [x] The O's white core: the holiday O's rules scoped to the swapped O (`[data-kind]`) with fallbacks; the flutter by a class
      (`is-flut`), never an inline style that left `style=""` behind; E2E: the flutter forced onto the O, the Halloween + St Patrick's O
- [x] The wheel's backdrop: the owner's pick d (floodlit stone, dark windows) for everyone; variants a / b / c and `&wheelbg` removed
- [x] The Safari floor: no top-level await (title.js → `harborReady`; a unit test parses every module as a script); every Harbor
      `getContext` through `canvas-safe.js#safeCtx` (a refused context draws nothing + steps the tier down; a frame that throws
      never freezes the city); the Harbor's floor iOS 16 written down
- [x] The speed gate: `title-perf.mjs --ab <before>` (A B B A in one run, the idle page hidden, settled windows, frame pacing first,
      budgets as warnings; `--vs <scene>` for a flag's cost); the E2E's PERF = frames held + no tier fell to 0 (work = warnings);
      `&debug=1` shows THE SESSION (slow frames since the city showed, the longest run, the longest frame)
- [x] The party's fill: the sky beams' sprite from a shape table (no per-pixel `Math.pow`, no readback, an LRU cache — the same
      pixels); the water's 10 Hz build never on a punch frame; the punch's second draw kept (no cheaper exact draw — Known issues)
- [x] Foundations: ONE darkness input (`core/harbor-dark.js`: `darkness()` + named ramps, today = the old thresholds exactly), THE
      SIGN-DIM HOOK (`core/harbor-signdim.js`, `harbor().dimSign`, the title's `--sd-logo` / `nd-tag-sky`) — built + tested, unused
- [x] Tidy: UFO + THE MOON CAT hidden in the panel (`ready: false`), LIGHTNING's hint, playwright reverted, dead code (STRENGTH,
      boatSpeed, LIT_GROUPS, skyPos), the searchlights' warm-up per 60 Hz frame; `tests/integration/pixdiff.mjs` (A/B pixel diff +
      bursts) — night / party / noon / golden / Halloween / St Patrick's: nothing beyond the run-to-run noise

### ✅ CITY 2.0 — THE HARBOR, THE DAY PASS (Oct 22, 2026) — `docs/harbor/passes/the-day-pass.md`
- [x] §0 night touch-ups: behind the wheel four versions (`&wheelbg=a` more warm windows, `b` lighter + bluer, `c` a little of each —
      the default —, `d` architectural floodlighting: warm uplights washing up the stone, the windows dark); the dark corner right of
      the lighthouse lit again (a warm roofline + one ledge band, its windows; `core/harbor-neon.js#lhEdgeBlocks`, tested)
- [x] Signs by day: painted vintage faces per game (`signs.js#DAY_PAINT`: the tube letters painted thick, gold leaf / keyline, drop
      shadow, the glass a faint line on top — contrast ≥ 4.5 : 1 tested), the blade's panel, the billboard a painted poster (no tag
      line); the nightly pick from 5 am (the day shows tonight's signs) and never re-picked while a sign shows
- [x] The skyline: the sun's side continuous by day (`tones.js#sunLook` — at noon it was 0: no lit side), richer day materials, cool
      blue shade, sunlit arrises, bright ledges, cooler shadows, the bluer day haze, day windows (`blocks.js#dayPanes`), clouds in
      the glass towers; the Harbor's own day sky (`tones.js#harborSky`); the Harbor's sun (`createSun({ look: 'harbor' })`: white-hot,
      a soft bloom + a wide halo, no visible edge; City 1.0 untouched)
- [x] THE CLOUDS (the owner's add-on): `screens/harbor/clouds.js` — cumulus, stratus, cirrus, an overcast deck; the real cover + wind;
      lit for the hour (day / sunset / night / party); behind the sign, never behind the word; `KINDS` + `set({ grey, dark, base })`
      for Part 9
- [x] The water by day: a deeper blue-green, the sky in the ripples, a stronger mirror, the sun's day glitter path
- [x] The day's motion: `screens/harbor/dayfx.js` — flags in the real wind, sun glints on the towers' glass
- [x] The NEON logo: the O's permanent shade gone (its two close electrodes share one spot); the tired tube is the only imperfection
      (about every 3 h: the owner's call), checked again after mount; `&force=tired&letter=N|E|O|N2`
- [x] Tests: `harbor.test` 90 (+ the sun's side, the day sky, the Harbor's sun, the clouds' light, the painted contrast, the dark
      corner, the tired tube + its preview); e2e-harbor groups (the panel + dock need the emulators: no Java on this machine); the unit
      suite 456; the default city pixel-compared against the commit before (the same as its own run-to-run noise)
- [x] Perf (A-B-B-A, 4× CPU): day t2 5.84 → 6.11, a cloudy day 5.78 → 6.36, golden 7.83 → 7.67, night 8.24 → 8.18 ms

## CITY 2.0 — PART 9a: THE WEATHER + THE POLISH 5 REVIEW FIXES (Oct 25 2026) — docs/harbor/passes/part-9a.md
- [x] Group 0: the wheel dark in the TR-3B blackout + the LIGHT AUDIT; the promenade's lamps restored (a POLISH 5 rename slip); Rosie's
      navy boot-top + gold pinstripe; the balloons stay up (45–90 min, joined mid-way, the burner rare) + the festival's line-up (orange ₿,
      alien, black ₿, a violet / teal bullseye, a smiley, the American flag) painted on the sphere; the dancers' own clock; the drone
      message under the letters; the ladder's hands; the music-on surge on the song's beat
- [x] Group 1: core/harbor-weather.js — one city state + its transitions; the rate + gusts from /api/sky; &force=<state>, &wxk=; the panel
- [x] Group 2: the Harbor's rain (rainfx.js, lit by the tubes + lamps), the storm sky (clouds.set, DARK_TERMS on, the gloom), the lightning
      (capped, delayed thunder), the fog on the water
- [x] Group 3: the wet promenade (puddles drying patch by patch, the lamps' wet streaks, the awning's drips, the speakeasy's wet glass);
      the people (a storm empties it, shelter, umbrellas, newspapers, hats held, fog); the fan on a hot day
- [x] Group 4: glasswx.js — beads + drips + glaze + icicles on the NEON tubes, rain + frost on the dock's + the corner buttons' glass
- [x] Group 5: ten weather sounds + the mix + thunder; the `weather` e2e group; docs

## CITY 2.0 — SP3: THE SPEAKEASY + CRISP NEON (Oct 26 2026) — docs/harbor/passes/sp3.md
- [x] 9a's review: the NEON logo lights with the city on a dark storm afternoon; the tree crowns sway in the real wind; the festival's six
      drift together (no overlap at 402); the weather's source decided before the reveal + held after it (the owner's "+0.48 s seeded")
- [x] The rain on the sign + the rain lit by the signs follow each light's live level (the blackout: dark clear beads); in the light audit
- [x] Real water on the dock + ☰ / ♪ (beads, merges, streaks, trails, drips; a lens each) — inside each button, so it fades with it
- [x] Drizzle / rain / heavy rain apart (rain = the anchor; heavy: 3× streaks, waves, the skyline hazed, runners, louder)
- [x] Rosie every hour 7 am – 11 pm (docked at :00, gone by ~:06), her strings chasing on party nights
- [x] CRISP NEON: the hush sign on a full-dpr overlay (whole tubes, a tight halo); the logo's tube recipe (edge step 69 → 117 at 3×);
      SPEAKEASY + its rules + diamonds as white neon tubes (milky glass by day)
- [x] The windows 2.2 × 2.25 + equal; one star window at a time + slow life in the others; close staging (STAGE); warm-white rooms;
      the TV switches off at 3 am and the room goes dark (the edge window's lamp keeps the building never fully dark)
- [x] The promenade's people + the animals ~9 % bigger
- [x] The roof signs' hourly modes (spell / race / breath, one big move at a time, the restart flicker); HIGH STAKES's five lamps (+14 %)

## CITY 2.0 — 11a-1: HALLOWEEN + DAY OF THE DEAD (+ the holiday system + the window figures) (Oct 26 2026) — docs/harbor/passes/part-11a-1.md
- [x] The window figure kit redrawn (real shoulders + neck, a profile that grows with a CONTINUOUS head turn, tapered arms + hands, the bob /
      bun / short / long hair, the pinched fedora, the cloche + feather) + THE RIM (each room's lamp round its silhouettes; figures() for groups)
- [x] Costume pieces on the kit (witch hat, horns, ears, a flower crown, a sombrero, a cape, a sheet ghost, bones, wraps)
- [x] Reduced motion really stops the window moments (the title passes motion 0)
- [x] THE HOLIDAY CALENDAR (core/harbor-holiday.js, pure, three whole years tested): date-driven build-ups, the night, the come-down
- [x] THE SIGN DECORATION SYSTEM (signdress.js: a full-dpr canvas in the logo's wrap; baked pieces + the neon's light field; visitors)
- [x] THE HOLIDAY LIGHT RULES: the wheel, the beam, Rosie, the roof strings, the sign, the skyline's windows, the lamps' gutter, the shadows
- [x] The banner plane's holiday lines; a HOLIDAYS section in the preview panel (the date jumps + every moment)
- [x] Halloween: the web growing on NEON by date + a realistic orb-weaver (stop-start, the dragline, a tap); the pumpkins multiplying +
      carved on the steps; the window scenes (a ghost, a mummy, a witch at her cauldron, the costume party, sill pumpkins); the witch across
      the moon; bats pouring out of a crown; the black cat (tap: hiss + dart); trick-or-treaters + zombies; the green beam, the orange /
      purple wheel, the spooky light, the haunted wind; THE LEGENDARY GHOST SHIP (twice on the night)
- [x] Day of the Dead: the sign's marigold garland, papel picado + candles + warm tubes; marigolds, lamp garlands, the petal path, papel
      picado in the real wind; the ofrendas in the windows; monarchs; Nov 2's candlelight procession (Catrinas, the mariachi trio)
- [x] The sounds: the witch, the ghost ship's creak + bell, the haunted wind, a synthesized cat hiss; a new CI job (holiday)

## CITY 2.0 — SP4: THE SPIDER + WEB FUTURISTIC, THE WINDOW PEOPLE LIT, THE WEATHER SOURCE FIXED FOR GOOD (Oct 26 2026) — docs/harbor/passes/sp4.md
- [x] THE WEB: a perfect geometric web of laser-thin filaments (ice-white core, violet halo, an Archimedean spiral, nodes of light at the
      crossings, a shimmer travelling along the threads), still spun day by day through October
- [x] THE SPIDER: bio-mechanical — black-chrome plates with violet seams, glowing eyes, the NEON reflected on its shell, precisely
      articulated legs; a mechanical stop-start gait whose feet never leave their sectors (tested: ten minutes, no crossing); a tap → it
      drops on a glowing thread
- [x] THE WINDOW PEOPLE LIT: in a lit room real colours (skin, hair, a red dress, a white shirt + braces, a dark suit + pocket square…),
      the lamp's modelling (a lit side, a shade side, the warm rim); silhouettes only on the jazz shade / in a dark room / against the TV
- [x] THE WEATHER SOURCE: measured — the panel's stored JUST ME jump landed after the reveal and threw the live answer away; now the
      panel's clock keeps the live weather and a stored state lands before the reveal; the readout names the source + what is forced
- [x] A calm seeded wind (1–3.4 m/s); the clouds cross a phone in minutes (the screen speed bounded)
- [x] The JAZZ hush sign inside its pane on every phone (the overlay placed through the canvas transform + clipped; a halo margin)
- [x] The awning's drips by the rain (drizzle / rain / heavy + the corners' sheets; tapering after)
- [x] The debug strips step aside while the panel is open; the AUDIO panel says "music off — silent (the element plays MUTED)"
- [x] e2e-harbor.mjs's parse error (an unescaped apostrophe from 11a-1's cloud-run fix) that broke the whole suite
- [x] The upper panes equal on screen (the apartment's day curtains narrowed its glass 22 % — gone; a 2 % check on the painted panes at 390 / 402 / 430)
- [x] THE WINDOW PEOPLE IN 3D: every lit form shaded round from the room's lamp (lit side → core shadow → reflected edge), hair sheen, folds, joint occlusion, a cast shadow on the wall, the far arm of a ¾ turn
- [x] THE BLUE TV ROOM: the set on the back wall, a couch seen from behind with a head (sometimes two) rimmed by the screen's blue, a tilt / a nod / leaning / an arm reaching for the drink, the cigarette's smoke; off at 3 am as before

## CITY 2.0 — WIN: THE WINDOWS PASS (Oct 26 2026) — docs/harbor/passes/win.md
- [x] THE WINDOW BUGS: the spider's tap on iOS (the scene asked before the logo's letter buzz), the stale hush sign (one value a frame, never
      outliving its force), one window at a time (SLOW LIFE's passers one at a time, measured: the tango never mirrored), the toast at 60 fps
      (a window moment a 60-fps reason; the shake + the drink eased), the ghost's big eyes + mouth
- [x] HALLOWEEN SET PIECES: the door's five pumpkins (a stepped group + one each side), three BIG jack-o'-lanterns on named DRESSING SPOTS
      (the hydrant, the bench's straw bale, the lamp post's bale), the spots system every holiday fills (core/harbor-spots.js)
- [x] THE HUSH WORD ON THE WALL: the door's password sign on the corner pier — the letters stacked on a dark plate, flickering on, dark in
      the blackout, its cyan on the wet brick; the lower-right window back to its moments
- [x] 2.5D ROOMS: every room a box in perspective (back wall, floor, a left-wall sliver), the lamp's light falling off, people at depth
      through one uniform scale (the patrons nearer than the bartender), floor shadows, the furniture at depth
- [x] THE TV ROOM lit by the unseen set (a shaded couch + spherical heads rimmed by the screen), REAL flicker, the smoke some nights
- [x] COUNTING THE CASH: a close-up under the green banker's lamp — bills peeled into stacks, the lick, the glance, the bag at the shadow;
      bootleg + Saturday nights only, never a raid night
- [x] THE PANEL: PLAY ALL (scenes / holiday moments / animals / workers — a chip beside the pill: skip, pause, stop) + the tidy (a SPEAKEASY
      section, the weather in groups, the off-switches + debug pieces in TOOLS)

## CITY 2.0 — SP5: THE SPEAKEASY FOLLOW-UPS — THE SPIDERS, THE BOSS'S ROOM, THE WINDOWS, THE PARTY, THE PROMENADE DANCE, THE BLADE, CLEAR ALL (Oct 26 2026) — docs/harbor/passes/sp5.md
- [x] THE SPIDERS: the drop's feet LET GO (the hanging feet were placed in the hub's frame — they stayed pinned to the web and the legs
      stretched; every foot follows the drawn, hanging body now, the leg lengths constant through the drop); fully INDEPENDENT (their own
      leg-lift grids, reaction times, dash directions + distances); a ROAM of at least a letter's length — out a spun radial to its anchor on
      the tube and along the frame thread on the tube (a tap out there: a run to the hub, then the drop); a BIGGER SCARE — a panicked dash
      22–46 units along a radial away from the flicker (up the thread when hanging, along the word when crawling) at ~125 units/s with the
      legs cycling in a run pose + a motion-blur ghost, a hold, then a slow wary return in creeping bursts
- [x] THE BOSS'S ROOM: NO moment ever in his window (THE UPSTAIRS WAKES → the back room, the cat / fan / peek / ghost / witch / eyes elsewhere,
      the tango skips it, hourPlan refuses it; a year of schedules checked); BY DAY the shade drawn (dark against the facade, warm at dusk) with
      a seeded day plan — the peek (a tap too), the cigar smoke from the cracked sash, a shadow on overcast days; THE BOOTLEGGERS' TELL — a
      violet lamp + a dark spade ♠ behind the shade from 3 pm (Saturday's delivery) / 5 pm (a weeknight run) until the truck arrives;
      THE TV's SMALL NUDGE (hard jumps 86 → 23 a minute, warm flashes 85 → ~15 per ten minutes, the mean change halved, steady stretches
      2 → ~10 %); HE WATCHES OVER HIS PARTY — the shade down glowing with the set's light, his shadow standing against it now + then with
      the cigar's ember, then away
- [x] CLEAR ALL = THE REAL CITY NOW (the owner's add-on): one tap in JUST ME strips the link's own &when / &force / &wx / &hush / &at… from
      the URL + the scene (the real clock, the live weather back, every sky piece + a legendary stopped, PLAY ALL off), ignores an active
      EVERYONE state here with the button asking for a second tap to clear it for everyone; the toast names what was cleared
- [x] THE ROLLER SHADES: no curtains in the half-cut edge windows — a plain 1920s roller shade at a seeded height a night (up / half / down;
      down = a warm translucent panel the mood's shadows play on), the two never alike
- [x] THE BARBERSHOP'S VALUES: the barber's white jacket with a dark waistcoat + a black bow tie; the customer under a deep navy pinstripe cape
- [x] THE CASH COUNT: ONE pair of arms (the kit's arms solved by two-bone IK to end at the counting hands) and the WALK-UP first through the
      room's depth, then the close-up count
- [x] THE DANCE CLOCK (core/harbor-dance.js, pure): every dancer follows the song's grid with every change of phase / tempo BLENDED (never a
      snap at a song switch), winds down over a song's last bars, idles in the gap (a sway, a weight shift, a clap, a sip, a cheer as the song
      ends), picks up on the new song — the window party + the promenade's circle read it
- [x] THE WINDOW PARTY: the half-cut edge windows join with one or two dancers each (party only), one smaller dimmer dancer behind each group
- [x] THE CHESTNUT VENDOR on the cart's right, past the framing maple's trunk (he stood behind Halloween's front-strip jack-o'-lantern)
- [x] THE PROMENADE DANCE ON THE HOUR: on party nights every hour on the hour the circle's dancers walk up (arriving over ~30 s), dance two
      songs' worth (2 × 3.5 min on the party's clock; the dance clock shapes the moves to the real songs), leave; never under a centrepiece,
      during a raid or a legendary; joins mid-way
- [x] THE BLADE'S WEEKLY LOOK: each Monday's repaint changes the game + the letter colour (the game's colour with a white-hot core / warm
      white / amber) + the letter style (a Deco block, a condensed sans, a slab, an inline — never the same two weeks running) + the panel's
      enamel; the bulbs stay warm white; &blade=<font>-<ink>-<panel> previews
- [x] shots.mjs --until "<expr>" (wait for a page condition before the shot)

## CITY 2.0 — WIN3: THE SPIDERS RIGHT FOR HALLOWEEN, THE PANEL'S SCENE BUTTONS, THE BOSS'S TV ROOM, THE CASH COUNT, THE PARTY IN THE WINDOWS (Oct 26 2026) — docs/harbor/passes/win3.md
- [x] THE SPIDERS: the second spider arrives Oct 29 by date (the build-up: the 30th + the 31st have two); both walk ON TOP of the SPEAKEASY
      tubes (the dressing canvas above the word); THE DROP a dangle — the legs gather into a tuck, it hangs below the thread swaying + slowly
      turning, lands FEET FIRST with the legs unfolding as it settles onto the word; the climb home head-up reeling the line, legs gathered
- [x] THE LAMP POST'S JACK-O'-LANTERN (the owner's add-on): hidden behind the maple → the corner-right dressing spot is the front strip's
      right end, left of the cart, nearer than any walker, above the dock + the HOST ring at every phone; the piece bigger (~25 pt)
- [x] THE PANEL'S WINDOW ROWS: every row jumps JUST ME's clock to its moment's own hour (even over a picked time), the pill naming it with
      the time; a `panelrows` e2e taps every row in the real sheet by day — 20 of 20 fire
- [x] THE BOSS'S TV ROOM — NO PERSON: the dark room lit only by the unseen set below the sill (the glow thrown up the back wall + the ceiling
      through a half-drawn curtain whose edge catches it), real TV flicker (irregular cuts, long steady dim stretches, a channel-flipping burst
      late), a rare shadow across the glow; every night 10 pm → 3 am, the only cool-blue window; the lore — a raid snaps it off as the siren
      starts (a shadow at the curtain watches the street), it never joins the window party, the holiday film's faint tint; THE QUIET NIGHTS
      (~1 in 6, mostly Sun–Wed, never a party night): the other rooms go to bed one by one after midnight — a last shadow, the lamp clicking
      off — until the blue glow is the only light on the building, the beds ending at 3 am with the TV's click-off
- [x] THE CASH COUNT: the close-up only from the first frame — the man counting under the green lamp with NATURAL HANDS (the left holds the
      stack, the right thumb flicks bills off one at a time onto the pile, a lick of the thumb, the pile squared + tapped, a band snapped
      on, the brick set aside); the poker-table opening + the bag gone
- [x] THE PARTY IN THE WINDOWS: at the party's peak the blinds go up ONE ROOM AT A TIME (~every 10 s, all within ~60 s, a seeded order), each
      room its own neon colour (never two alike), dark silhouettes jumping on the beat with their arms swinging + a few glow wands, the colour
      pooled on the cobbles; down room by room over the last minute; the edge windows light only; the boss's room never; a raid cuts it (the
      lights snap off, the dancers scatter, the blinds drop); `&force=window-party`, a panel row + a PLAY ALL item

## CITY 2.0 — WIN2: THE SPIDERS' TRIP + NERVES, THE WINDOWS THAT READ AS-IS, THE QUALITY STEP (Oct 26 2026) — docs/harbor/passes/win2.md
- [x] THE SPIDERS: a tap drops either spider on its glowing thread down to the SPEAKEASY word, a 10–15 s stop-start crawl along the tubes,
      the climb home reeling the thread; a second tap consumed; SCARED by the flickers / blinks / the race / the blackout / lightning near
      them (freeze, crouch, a skitter, the eyes flaring, calm after); a second spider on the last N's web, never in sync; the hydrant's
      pumpkin at its true proportions
- [x] ACT BIG: every moment re-staged on the puppet-theatre rules (one clear action, exaggerated, slower + larger, strong value contrast,
      fewer bigger shapes); people WALK to the glass through the room's depth and drift back — never a cut (walkIn); the toast's two
      friends with both arms high; the TV ROOM option B (the couch facing the window, the set below the sill, faces + shoulders lit blue
      from below, a laugh / a lean in / a yawn / nodding off late); a real seated customer in the barber's chrome + leather chair under a
      draped cape; the cash count clearer (bigger hands + bills, pale green on a dark table, a bill lifted + snapped down)
- [x] THE EDGE WINDOWS' MOOD LIGHTS: light + shadow only — a seeded mood per edge window a night from a rotating set (TV blue, an eerie red
      bulb, a candle, the banker's lamp + a passing shadow, headlight sweeps through blinds, a ceiling fan's shadow, lights out ~midnight),
      the two never alike, PARTY nights a colour cycle on the beat, the holidays' tints; the blackout + lightning in them
- [x] THE EYES IN THE HAZE: a dark window of slow haze lit ember-red from below with two big red eyes watching the street (rare slow
      blinks, a drift, a narrowing); two weekend nights a month 11 pm–4 am, never a legendary's / an eerie-red / a Mothman night
- [x] THE RIGHT PIER's WASHER off only while the lobby sign is lit (a re-bake through the crossfade): the hush word ~17 pt / 4 letters
- [x] PLAY ALL ON ITS OWN CLOCK: each moment at its own hour (the TV room ~23:00, the wake ~7:15, the shop by day), the chip with the time,
      ✕ the real clock back; the holiday / animals / workers lists the same
- [x] THE DEBUG STRIPS: folded on every load, under the TEST pill + the corner buttons, the readout's title opens → hides all → folds,
      the LOAD log capped + scrolling with its first lines on top
- [x] THE QUALITY STEP: never judged in the first 15 s, in a bake, the crossfade or the sign's surge; sustained slowness only (four looks);
      the EFFECTS tier first (live, no re-bake — invisible), the canvas resolution last; what the judge measured in the readout's tier line

## CITY 2.0 — 9d: THE FIXES II (Oct 27 2026) — docs/harbor/passes/9d.md
- The owner's TR-3B + snow + party link measured (DPR 3, 4× CPU): healthy on Chrome; the held preview (&lgs) left the song tape-stopped at half speed
  + crackling forever — a held preview is a still now; a city stall (> 1.5 s with the page visible) reports itself to /admin once with what was on.
- `&temp=` read once (tempNow) — the snowman followed the live October temperature on a −6 °C link.
- THE DOORS: the snap measured (~1,230 px in one frame at the latch) → the leaf is the baked door (shared painters, a sprite in perspective strips), a
  door closer's swing (1.3 s, slowing through the last ~9°), the leaf alone fading into the bake; the shop door behind the awning; e2e `doors`.
- THE DOOR's LIGHT: a lamp's mask (cone, scallop, falloff, the lintel's + jambs' shadows) drawn with color-dodge — light × albedo; a pool on the
  cobbles, the treads' nosings, a hot bulb; the old additive flood + baked scallop gone. THE GIANT: the floods as lights on its normals.
- The sign's snow white, lit by the tube (a quarter of 9c); the frost on the pane only; the beacons' photocell at sunset (tests on the real sun).
- THE ADMIN PANEL: ☰ → ADMIN + a cue dot; the NOW bar (TIME first, the weather's chips, the date's holidays), the sections by use, WINTER, hints
  under the labels.

## CITY 2.0 — 9c: THE FIXES BEFORE THE TOWER (Oct 27 2026) — docs/harbor/passes/9c.md
- The sign's snow follows the power (a moonlit grey in the TR-3B's blackout) and glows from within by each letter's own light (the boot
  flicker lights it letter by letter).
- &force=plow / salt: backdated past the speakeasy's corner + started at the reveal, never dropped for a bus — in view ~1 s after the reveal,
  the salt truck right behind; PLAY ALL WINTER; a unit test that a real snowfall schedules them.
- Winter made to read: smooth trodden lanes worn to the cobbles (crossing → door, the railing, round the compass); big plowed banks with a
  white crust beside a black wet road; a real shovel stroke (plant, push, lift, twist, toss onto a pile, step on, the cleared strip) + the
  doorman in uniform clearing the steps one by one, then a wide arc of salt; the snowman's arms always sticks.
- City 1.0's frozen pane on a deep freeze (clear round the sign, the dock + the buttons) + the buttons' lace thinning inward; FROST LOOK.
- THE CRISP LAYER (crisp.js): the blade, the date stone + the roof poster at the phone's full dpr, crossfading with the re-bake.
- THE CENTREPIECE's SHOW LIGHTING (floods.js): warm floods, a pool, a shadow, a rim — dimmed to a fill once the piece lights itself.
- The boss's day blind in the building's cream linen; WINDOW SCENES NEVER POP IN (a walk-up or the blind cycle, every moment).
- The UFO hovers above the Ferris wheel (same size); its two view angles hand off over ±2.5°, its sheets pre-decoded.

## CITY 2.0 — 9f: THE FIXES IV (Oct 28 2026) — docs/harbor/passes/9f.md
- LOAD WEATHER (red on every harbor run since 9e): a weather answer landing after the reveal re-baked the lit windows with a 1.2 s
  crossfade — they ride the weather's 6 s blend now; the party windows + the roof board are decided before the reveal.
- THE TR-3B's TAPE STOP: measured 2 s behind the lights (the sag a second late, the first bend waiting for 2 %, ramps aimed at the
  present, a load-forced run's slice never prepared) → the sag is the blackout's curve, the tape engaged before the dip, the ramps aimed
  ahead: the lights 2.67 s / the tape 2.88 s (was 4.71). The crisp layer + the hush sign read clientWidth every frame (a forced layout
  while the sign restyles) → cssWidth.
- THE MORNING PAPER out; THE JOGGERS on their own lane (one every 45–90 s in their hours, none in heavy rain; &force=joggers).
- THE REAL TOWER IMPLODES (its original block baked with skyBlock into a sprite, dropped in floor bands, the top leaning); THE SITE AT
  NIGHT (bulb strings, deck floods, red obstruction lights on the beacons' pulse); the site's work-light beam on party nights; the tower's
  CC0 alternates (the siren, the default horn + a backup, the rivet gun, the crane lift).

## CONN — THE DATABASE CONNECTIONS (Oct 28 2026) — CLAUDE.md → Multiplayer mechanics, docs/data-model.md#the-connection-conn-oct-28
- Why: Firebase's free Spark plan allows 100 SIMULTANEOUS database connections and every visitor held one from the title's first paint
  (the `.info` listeners at boot) — ~100 people on the title would have locked the 101st out of hosting or joining.
- THE PARKED DATABASE (js/firebase.js): anonymous sign-in still at boot; the socket opens on `want(reason)` ('join' around HOST / JOIN /
  a resume / an invite check, 'room' from enterRoom to exitRoom, 'admin' for the preview panel) and parks 30 s after the last
  `release()`; a tab hidden 2 min with no room parks; never in a room. A dbRef() nobody wanted wakes it for a grace ('touch').
- `state.net` (parked · waking · online · lost): only a LOST line shows SIGNAL LOST — a parked title never warns. `serverNow()` keeps the
  last offset per device.
- City 2.0's EVERYONE preview: non-admins poll `GET /api/admin?live=1` (edge-cached 15 s, ~45 s polls while visible); admins listen live.
- THE BOARD + /admin were already /api only (/admin's page held a socket from `initFirebase` — now none).
- The proof: tests/integration/e2e-conn.mjs (18 checks, a before / after table; in the cloud's tests job) + server.test's GET case.
- BEFORE → AFTER (open sockets): title idle 1 → 0 · City 2.0 title 1 → 0 · title after QUIT 1 → 0 (after the grace) · hidden title tab
  1 → 0 · /admin 1 → 0 · /board 0 → 0 · lobby / game 1 → 1 · an admin on City 2.0 1 → 1.

## CITY 2.0 — 9e: THE FIXES III + THE CITY LIFE + THE CONSTRUCTION TOWER + THE SAX (Oct 28 2026) — docs/harbor/passes/9e.md
- SEND REPORT (&debug=1) + THE HANG WATCH (a worker that posts the last snapshot when the main thread stops answering) → /api/log → /admin.
- The TR-3B freeze investigated on WebKit 18 at last (installed by hand): not reproduced; a crawl under a legendary now steps the effects down.
- The frost pane bold + over the vignette + already formed on a frozen open; the snowman (any centrepiece) sorted with the walkers; the
  crisp blade at tier 0; snow lands on the sign (stops on the tops, softens into the cap or beads on a lit tube).
- THE CITY LIFE: the henchman's flashlight patrol (2–6 am + weeknights), the water wagon + its hoser (~2:45–3:30), Sunday's bells (the
  recording) + a slower Sunday, livelier weeknights (couples leaving the bar), THE MORNING PAPER window, the joggers' new hours, the street
  under the dock as a stage + the quick fade, the TR-3B on party nights only.
- THE CONSTRUCTION TOWER (wordV): the yearly cycle from April 2027 (the implosion + the banner plane, the gap, the frame + the crane, topping
  out, the dark shell, the grand opening, a new design each cycle), a fixed envelope so the sun never breaks; the crane / hammering /
  rumble / horn recordings imported.
- THE SAX REWORK: the shade up, one lit musician with a gold horn, the sway on the beat, the solo at the glass.
- Cut: the two vehicle models (the taxi + the police car bakes).

## CITY 2.0 — THE UFO BAKE (Oct 27 2026) — docs/harbor/passes/the-ufo-bake.md
- The abduction's craft is "UFO" by sebslom (CC BY 4.0) — art/models/ufo/ (source only, never deployed) baked offline by
  scripts/bake-ufo.mjs (three.js in Playwright's Chromium) into assets/city/ufo/: 24-frame turntables over the model's 30° symmetry at the
  camera's two real view angles (6° hovering, 19° on the approach + the exit), the body lit as night + the model's own green lights + every
  port per frame (398 KB, fetched only for an abduction).
- The city: the rows stretched to the true angle + handed off at their midpoint, the turntable spinning (faster as it lifts him), the ports
  chased at the ring's pace; the beam, the pose + the timing untouched; &ufo=classic; ☰ → CREDITS → 3D MODELS. Speed: same as the classic.

## CITY 2.0 — 9b: WINTER (Oct 27 2026) — docs/harbor/passes/part-9b.md
- THE CLIMATE-AWARE FALLBACK (core/climate.js): when the live ask fails, the weather from the date + the place + the nearest of 48 cities'
  monthly normals, seeded, gentle through the day; the readout names it; &force=climate.
- THE SNOWPACK (core/harbor-snow.js): /api/sky adds the snow depth + 30 days; a daily model (sticks only when cold, settles, melts only
  above freezing, the banks last longest) checked against a real Grand Rapids winter; FRESH · OLDER · BANKS · THAW · SPRING read by colour +
  coverage — the snow on every layer's tops (one GPU cap pass), the plaza + its worn footpaths + the banks, the road, the speakeasy, the
  trees; the Harbor's own lit snowfall; coats + snowy hats.
- THE WINTER WORK + PLAY: the plow + the salt truck through the back road's own traffic; the doorman's shovel, a shoveller, the weekend
  snowball fight, a slip in the thaw; the snow's hush + the shovel heard.
- SNOW ON THE NEON: fluffy pillowy mounds that pile only while the sign is off; lit, it melts in clumps from the tube up, wet + dripping,
  icicles on freezing nights.
- THE JANUARY SNOWMAN on the centre circle: built on January's snow days, done by ~Jan 31, slumps + gets patched, melts in a real thaw.
- CREDITS opened on desktop but not on the iPhone (the title rested under the open menu, swallowing the tap) — fixed + tested; CLAUDE.md:
  the phone-first rule.

## CITY 2.0 — SP6: THE FIXES BEFORE WINTER (Oct 27 2026) — docs/harbor/passes/sp6.md
- The cloud minutes: `tests` runs only on a `[ci]` / `[harbor]` push, pull requests + by hand; ≈ 30–40 cloud minutes a pass.
- 11a-2's holiday failures: the giant check waits for its own first frame; both spiders' taps wait still + read live + retry.
- THE BLUE TV WINDOW: the owner's picked palette (B home, A, H, N, F, a warm W) cut like scenes on a seeded per-minute clock; the whole pane washed,
  strongest low at the front right; an empty couch, a floor lamp, a picture frame dark with lit edges; the owner's chosen frame held as the primary glow.
- THE BOSS: the TV from a party's start; the shade drawn as real cloth whenever lit (hot spot, weave, sag, darker edges).
- THE UFO: the model file absent → no bake (the classic stays); the beam's 11 seam lines fixed (one image + a masked front); the abduction beside a centrepiece.
- CREDITS sheet (☰ → CREDITS; js/ui/credits.js). Roof modes WORD FLASH / LAYERS / TWO-TONE (+ six panel rows); a burnout-night crash caught in the pass.
- Vehicles: words sized to their panels + outlined, never mirrored, SANITATION, a bigger TAXI sign; the patrol car, the van + the sanitation truck in the
  foreground street's random traffic. Pies + bags bigger; chimney smoke shaded against a pink sky.

## CITY 2.0 — 11a-2: THANKSGIVING + THE PARADE (+ Halloween's last touches, Black Friday) (Oct 26–27 2026) — docs/harbor/passes/part-11a-2.md
- [x] THE GIANT BITCOIN PUMPKIN on the compass (ray-marched, the ₿ carved + lit by fire, Oct 20 → 31) + the dance RINGING it
- [x] BIG HOLIDAY PIECES CHANGE OFF-CAMERA (latchBig: a load, a return from the background, a clock jump)
- [x] The letter tap's hum ≤ 1.5 s, never stacked; the boss's shadow walks up / stays / away at the party; a bolder spade; a bluer TV
- [x] THE ABDUCTION UFO REDESIGNED (gunmetal saucer, smoked dome, the racing ring, the green beam) — the abduction byte-identical, proved
- [x] THE WITCH SMOOTH (the sky's clock to the millisecond + one canvas: 97 % still frames → 0 %)
- [x] THE NOVEMBER BUILD-UP by date: mums, bales, corn stalks, the spots' pumpkins, THE HARVEST DISPLAY, THE SIGN's HARVEST WREATH, the raker, cider, geese
- [x] THE PARADE SYSTEM (pure, reusable) + Thanksgiving's balloon parade (turkey, pumpkin, acorn, cider mug; the band, the float, the crowd) + its sounds
- [x] The Thanksgiving + parade sounds imported + wired (the crowd, the cheers, the band, the flapping, the rake, the geese's V)
- [x] THE HOMECOMING: the night before Thanksgiving a party night (partyDow, every planner asks with the date)
- [x] Thanksgiving's day: amber sign + harvest wheel / strings, amber windows, CHIMNEY SMOKE, pies, the family table + the football game in the windows
- [x] BLACK FRIDAY: the rush (bags + boxes), the tree stand, the sale banner, THE FIRST CHRISTMAS CREW stringing the speakeasy (strings lit every evening to Jan 6)
- [x] Fixed: the sign amber on Black Friday (City 1.0's calendar); Thanksgiving a day off for the workers' trucks

## DEPLOY STORAGE (Oct 27 2026)
- [x] The commit author renamed to Loewfizzle across the whole history (every branch + the `city-1.0` tag, author, committer + tagger; git filter-repo; force-pushed — every hash changed, old hashes in the docs stay as labels)
- [x] Vercel's Hobby DEPLOYMENT STORAGE was ~49 GB / 10 GB (~300 MB a deploy, one on every push): `vercel.json#ignoreCommand` now builds only when the push's last commit message carries `[harbor]`, `[ci]` or `[deploy]` (exit 1 = build, 0 = skip) — one deployment a pass
- [x] `.vercelignore`: `/docs`, `/screenshots`, `/art`, `/shots*`, `/.github`, `node_modules` added (checked: no page, the service worker or `/api` loads them; `/api` reads only `js/` + `data/`) — a deploy 299 → ≈ 264 MB; every audio file is still referenced, so the music (~255 MB) is the floor

## BNAME — THE BOARD's PUBLIC NAMES + THE CRANE + THE SHORTER CYCLE (Oct 28 2026) — docs/profiles.md, docs/harbor/passes/bname.md
- THE BOARD: public rows carry an opaque board id (HMAC of the pid) + a HOUSE NICKNAME (208, filtered), never the typed name or the pid
  (the cached GET + the CDN too); your own row swaps in your name + YOU on your device; the title's top-3 too.
- The rules: `profiles/{pid}` one at a time for signed-in users (it was readable by anyone, as a whole list). Re-publish.
- THE 3-MATCH FLOOR (`profiles/{pid}/m`), the pinned row's "N MORE MATCHES TO JOIN THE BOARD".
- REPORT (⋯ → SUSPICIOUS SCORE / BAD NAME OR EMBLEM) → `flags/` → /admin's "Board reports" (limited per device + IP + day).
- THE BAKE TOOL (`scripts/bake-model.mjs` + recipes; the UFO re-bakes byte-for-byte). THE CRANE from J-Toastie's model (45 slew frames,
  day + night, a seamless mast tile, 180 KB, lazy; `&crane=classic`). THE SHORTER CYCLE (rise June 1 → Sept 1, opening the first
  Saturday of October).

## CITY 2.0 — 9g: THE FIXES V + THE UFO's SOUND (Oct 28 2026) — docs/harbor/passes/9g.md, docs/audio.md#9g
- A legendary forced from a LINK (`&force=ufo|tr3b|implosion`) waits for the reveal + the first tap, then starts 4 s later (`&lgnow=1` =
  the old start at the load); opened while a TR-3B drains, the first tap starts the song silent until the lights come back.
- THE UFO ABDUCTION's real recordings (Grok's brief): the hover (A / B) + its spin-up / down, the beam on / idle / off, the lift, the
  departure (A / B / LAYERED), the crowd fleeing — the panel's HUM + DEPART picks; nobody has listened yet.
- THE IMPLOSION: the second crash was inside the rumble file (three events) — re-cut as one; the siren +7 dB over a music dip; HORN A / B / C
  (C synthesized). THE RIVET GUN: short seeded bursts, not a 40 s loop.
- THE CRANE: the nearest of 133 one-degree frames (BNAME's blend thickened the lattice through each 3° step — measured, gone).
- THE JOGGERS: a runner's leg (the heel tucked, the foot landing under the hips). THE DOCK FADE: 10 s first visit, 5 s after.

## CITY 2.0 — PROM: THE PROMENADE, FINAL + the 9g follow-ups (Oct 28 2026) — docs/harbor/passes/prom.md, docs/audio.md#prom
- NO LAMPPOSTS: the implied lamps below the screen light the promenade (core/harbor-light.js#impliedAt); the shadows climb up the screen;
  the lamps' life on the implied pools; the lampman retired.
- The crosswalk lit at night (the back road's implied lamps + the crossing's pool, the signals tinting the asphalt); the wet reflections of
  the neon, the door, the awning + the signals.
- The layout: the compass r 1.8 / ring 3.05 at z 42.6 (centrepieces × centreK — today's size), the maple back to z 42 (its crown in the
  front layer), THE CAB STAND bench at the front curb, the water bench facing the harbor, the cart at f 0.47 from the left, the hydrant at
  f 0.035.
- THE CAB STAND (core/harbor-cabs.js#standEvents): waiters sit, give up (walk off / hail a back-road cab); the taxi (cabstand.js) only while
  the dock rests. The water bench's sitters + skyline couples. The doorman against the wall, his head following each guest. The awning lit
  from underneath on its own hours.
- The benches on full-dpr overlays that re-draw whoever stands in front; Grok's bench + hydrant models baked (scripts/bake/promenade.mjs) +
  compared — the hand-drawn pieces stay.
- Group 0: the legendaries' sounds fetched + pinned ahead; the implosion's new timeline + HORN B + the siren +10 %; HUM A + DEPART LAYERED
  defaults; the joggers in shorts + singlets / grey sweatsuits, their arms tucked.

## CITY 2.0 — C4a: THE SHOPFRONT + THE GROUND (Oct 28 2026) — docs/harbor/passes/c4a.md (review-4.md §E items 1–6)
- Group 0: windows.js split into windows.js (the life) + window-rooms.js + window-figure.js + window-paint.js + window-holiday.js (pure
  moves; pixdiff identical).
- THE BARBERSHOP a 2.5D room on the rooms' box (window-rooms.js#paintShopRoom — the bake, the night's lit canvas + the live barber share
  it): the mirror wall + the hidden door at the back, the tiles, the chair, one shaded lamp; closed + dim at night through lampFall; the
  veil, the oval, the halo + the glow over the glass gone; the glass's reflection in front; the gilt lit by the awning only.
- THE AWNING brighter from below (cream 1, red 0.55), the dodge kept off the glass. THE LIT BLIND (litBlind) on the boss's shade, the edge
  windows + the blind cycle; the edge moods lit by lampFall.
- THE WET STREET: no implied-lamp streaks — a sheen brightest at the foot; the back reflections 0.42 / 0.2 + broken + rippling in rain.
- THE CROSSWALK: one soft radial per pool, feathered at the curb + the rail, wider; THE CARS sampled tail / middle / nose → a gradient,
  the wheels lit, the signal's colour at the crossing. New: shots --crop crossing, the crossing unit test, e2e `weather` + `people` probes.

## CITY 2.0 — C4b: THE PEOPLE + THE LAYOUT (Oct 28–29 2026) — docs/harbor/passes/c4b.md (review-4.md §E items 7–11 + the owner's Oct 28 notes)
- Group 0: THE GIANT OFF (core/harbor-holiday.js#GIANT_ON; &force=giant + a panel row) — the planted-foot check 0.29 → 0.06.
- Group 1: THE LAYOUT — the compass f 0.6675 → 0.515 (the crossing clear), the water bench 0.515 → 0.42, the framing maple 0.875 → 0.9 +
  the cab bench → 0.9025 (the crown kept: seedX), the cart 0.47 → 0.69 from below the dock; THE CAB STAND's OWN LAMP (core/harbor-light.js
  #cabLamp: the maple's lower-right leaves, the bench + its waiters, a pool, the shadows left).
- Group 2: the front-facing seated rig + the lap; the water bench's back lower + solid; &force=waterbench; THE DOORMAN OPENS THE DOOR
  (core/harbor-crew.js#doormanAt — attend, the hold, the cap's tip, the peaked cap + the brass stripe); THE PEOPLE RULE (harbor-witness.js
  #rejoinVisits + people.js#guard) + its unit + e2e checks.
- Group 3: the crosswalk dimmer (k 1.15 → 0.4, the edges 0.5 → 0.14, the stripes pale: × ≥ 2 the gaps) + its light LIVE at the lamps × the
  power (road.js#createCrossLight); the mirror door's first-frame jump gone; the benches' overlays out while it rains / snows; HARBOR
  BARBERS removed (speakeasy.js#glassOver); every baked pool + the benches' overlays dark in the blackout + the luminance test.

## CITY 2.0 — C4c: THE OWNER'S BUGS + THE MEASURING TOOLS (Oct 29 2026) — docs/harbor/passes/c4c.md (plan.md "OWNER'S NOTES — OCT 29 (C4b's review)")
- Group 0: THE BLACKOUT, FOR REAL — the lamps' light painted into the benches' + the props' sprites follows the drain in steps (scene.js#stepPow);
  the props' top pass before the veil; the front row darkened through its own alpha (veilFront); the test at 3× on four dates (e2e `blackout`);
  the rain-signs flake fixed.
- Group 1: the bus door eased (busDoorAt); the dogs lit after dark + re-drawn over the 3× overlays + the sniff on the hydrant's right; the hay bale
  off the wall (WALL_CLEAR + the building rule); THE HYDRANT CORNER's LAMP (cornerLamp); the maple f 0.888; the benches solid in the planner; the
  side door hinged right + swinging out (doors.js, the bake's sill, DOOR.stepSide 1.55, the doorman's hold at its free edge).
- Group 2: &dpr=3 (BAKE_CAP); THE PHONE BENCH (&bench=1, bench.js, kind 'bench' to /admin); the memory guard measured (nothing ever stepped) +
  64 / 96 / 160 counting every live canvas (canvasMb); the readout's canvases row; the climb re-armed after heavy moments + a 3-min retry.
- Group 3: the harvest display's 3D model test (recipe `harvest`, assets/city/harvest/, &prop=model + a HOLIDAYS row; its credit ready).

## CITY 2.0 — NIGHT-A2: THE WEEKEND FIXES (Oct 29 2026) — docs/harbor/passes/night-a2.md (plan.md "OWNER'S NOTES — OCT 29 (the evening)")
- Group 0: LIGHT_DEFAULT 'new' (the old light's unit checks pin OLD); MOMENT_CUES.mirror empty (the street can't hear inside the barbershop);
  the trees' night shadow through props-light.js#soft at the benches' strength (maple 23 % / crabapple 18 % darker); BOSS_COVER (the blind
  fully down by day); core/harbor-holidayprops.js#standingFootprints + core/harbor-people.js#aroundSolids (every visit's walk legs bent round
  the standing pieces at the same timing, stops moved out — a seeded test over three nights: nobody inside); the cloud's IndexedDB check after
  Firebase's start, the auth store only (a start-up race on the runner); the window-party pools judged by their shift's direction.
- Group 1: stepSafety — a trusted grid always punches (half → full once confirmed); leadToSave never clamped, never after a non-start settle;
  outputKey + readLeads (na:beatlead per output; the old clamped +120 dropped); pageshow only on a bfcache restore; no 'unknown' flap;
  beatReport → SEND REPORT; tests/integration/kick-table.mjs (party9: a 16th-note bass line — half punch; party3's grid half a beat off →
  fixed + trusted). The time to the first punch: 0.1 s. + c2-80s-retro-synthwave (EVENING, 110 BPM trusted, 3.6 MB; credited).
- Group 2: Saturday (Halloween + a party): the props cost nothing measurable, the party +22 ms at 4×; no canvas leak; the party's canvas churn
  (sky beams, the clouds' glows, the pole's halo) 24 → 3 a second; the rest of the party frame → PERF.


## CITY 2.0 — NIGHT-B: THE STREET PARTY (Oct 29 2026) — docs/harbor/passes/night-b.md (plan.md "OWNER'S NOTES — OCT 29 (the afternoon)" + "(the evening)" + "(late)")
- Group 0: tests/integration/e2e-harbor.mjs split into harbor-e2e/kit.mjs + one file per cloud job (byte-identical bodies); docs/harbor/decisions.md
  (the current decisions; plan.md the archive); CLAUDE.md trimmed (the City 2.0 paragraphs moved verbatim to docs/harbor.md); core/harbor-solids.js
  (one registry of every solid on the promenade; aroundSolids per leg with time windows, the map's furniture kept, never round the cart's front);
  the beat's output label (speaker/wired).
- Group 1: core/harbor-schedule.js (THE CITY TIMETABLE: rows by trigger, knobs, THE CONFLICTS, timetableText) + core/harbor-tiers.js (THE TIER TABLE;
  TIER_CAP reads it); tests/harbor-tables.test.mjs (the new code reads both).
- Group 2: core/harbor-streetparty.js (the crowd's curve, the party song clock, the breaks, the pockets + their tenured occupants, the conga, the
  spill, the bench crew) wired into folkAt (solids, the cab stand paused, the front street held, the cart packed up, the witnesses); folk.js
  'mingle' + the conga's arms; wands.js KIND_SETS + the hop; people.js#streetDance; &force=dance / &dance= / &force=circle / NO STREET PARTY.
- Group 3: the crowd's sounds (2 beds + 13 one-shots, 1.1 MB; people.js#crowdSounds, sounds.js#crowd); ☰ → CREDITS → SOUND EFFECTS.
- Group 4: core/harbor-light.js#STAGE + setStageMode (&stage=1|0, a TOOLS row, OFF by default) + scene.js's party dim; the ladder at 3× with it.
- Group 5: the guard 0.41–0.50×; --ab: a plain night + the peak the same, the conga break +8.9 ms at 4× (trails to tier 2 only); the bench's 7th scene.
## CITY 2.0 — NIGHT-A: THE NIGHT LIGHT (Oct 29 2026) — docs/harbor/passes/night-a.md (plan.md "OWNER'S NOTES — OCT 29 (the afternoon)")
- Group 0: sky.js#cleanZone (a &tz= / panel zone cleaned + checked before Intl, the raw string to /admin once); audio/mood.js — a forced party
  show beats a saved MUSIC MOOD (the panel's PARTY plays a party song, the pulse on its grid); the party stall not reproduced on 48df906
  (Chromium 4× + WebKit); CLEAR ALL in EVERYONE mode clears JUST ME too, a kept JUST ME state yields to the link's own flags, &prop + &light
  are preview keys, the readout's `panel:` row; the debug strips scroll by touch on iOS.
- Group 1: THE NIGHT LIGHTING REWORK in core/harbor-light.js behind `&light=new|old` + TOOLS rows (default old): an even cool base + ONE warm
  wash by depth (no pools), the shopfront + the cab stand + the cart the only local light, faces + crowns lit from the front, people keep
  their colours, soft long faint shadows from one direction, the trees' night shadow short (the owner's add-on), the dusk / outages /
  blackout full-width, the party's faint tint, the window party's pools tint instead of adding. e2e `light`: THE BRIGHTNESS LADDER.
- Group 2: JOIN = HOST at night (measured: ring luma 170 / 154, words 255 / 252), the corner buttons' white rings at night.
- Group 3: the harvest model re-baked (the bulbs as point lights, the wash key, the floods' rim, a golden-hour sprite), its credit live; the
  TAXI STAND plate left implied (8-pt letters need a 2.3 × 1.5 u plate); the boss's window strip glass by day (the owner's add-on).

## CITY 2.0 — C4d: THE CODE, THE TESTS, THE DOCS (Oct 29 2026) — docs/harbor/passes/c4d.md (plan.md "OWNER'S NOTES — OCT 29 (C4c's review + the phone bench)")
- Group 0: THE BUS's DWELL (busLive: away go0 1–2 s after the real shut; the door shut 1.1–1.6 s after the last rider; arrivals on the signal's
  clock); `&force=dogwalk` + A DOG WALK (DOGWALK); the harvest model on the live site checked in WebKit + Chromium (it loads): its state in the
  LOAD LOG + a failure to /admin + a retry; a panel state replacing a link's own flags now says so; floor() a step clear of every obstacle.
- Group 1: F7 / F8 / F10 / F11 / F12 (hard) / F14 + F15 (skipped on CI) / F17 — each with its cause; F6 closed; the perf group's "Promise was
  collected" (the harness) → it caught a real leak (fixed); pixdiff at rest.
- Group 2: Firebase Auth localStorage-first (the IndexedDB user migrated; polling 12 → 0 / 10 s); the dressing at the resolution tier, the
  frost pane freed; H1 lampposts out, H12, H13, `?season=`, the facade key's month, H5 (154 un-exported, 11 deleted); AB_FLAGS + the grep test.
- Group 3: docs/harbor.md split (63 pass files, an INDEX, one open Known issues list, the file map from CLAUDE.md); check-doc-links +
  its unit test; CLAUDE.md 57 → 39 KB; A4's stale lines.

## CITY 2.0 — HOTFIX: THE FORCED BUS, THE HARVEST MODEL'S READOUT, THE DOG's TURN (Oct 29 2026) — docs/harbor/passes/hotfix-oct29.md
- THE FORCED BUS AT 5 FPS: folkAt's plan cache was first-in-first-out at 80 entries and `&force=bus` touches ~95 a frame — every frame
  re-planned the promenade (200 ms on the iPhone, 1 083 ms at 4× CPU, 5 s in WebKit); now least-recently-used, FOLK_CACHE 320 → 0.13 ms in
  node, 16–20 ms at 4× CPU (plain night 21–23); the real bus never had it. THE BASELINE GUARD (e2e perf: > 2× perf-baseline.json fails;
  the C4d build fails at 70.7×) + a unit test (< 1 new plan a frame once warm).
- THE HARVEST MODEL: the readout's first line = the deployed build (GET /api/log), a `harvest: MODEL | drawn (why)` row; the loader: WebP →
  PNG on an error / a timeout / a blank decode, decode() a hint, harvest.json built in (MODEL_META); the bake tool writes the PNGs.
- THE DOG's TURN: its heading eased over 0.6 s (dogHeading), its place a continuous function of it (dogOffset), the dock clamp before the
  sniff (dogPlace), a squash-through flip while it turns (drawDog): the biggest move a frame 1.85 → 0.13 u.

## CITY 2.0 — ATM-B: FOG AS DEPTH, THE STORM, FREEZING RAIN, HEAVY SNOW IN LAYERS + THE BLIZZARD (Oct 31 2026) — docs/harbor/passes/atm-b.md (plan.md "OWNER'S NOTES — OCT 31 (morning)")
- THE PANEL PARTY ON race: the synced player's hand-off carried over a station change — a queued-but-silent voice held the phone quiet past the 8 s cover (audio/party-music.js). COATS + SCARVES stream with the gust wave at each person (folk.js#setFolkWind).
- FOG AS DEPTH (screens/harbor/fogdepth.js): veils after the far rows / the near skyline / the harbor, banks on the road + the promenade, the lights' halos (the signs, the NEON logo, the speakeasy's windows, the implied lamps), night fog lit by the city; mist vs dense measured on the skyline's contrast.
- THE STORM (stormdeck.js + lightning.js + audio/city-sound.js#cityCrack): the low heavy base + cumulonimbus towers rolling in, lit from inside; intra-cloud / far / close strikes (thick forks onto a crown, the water or THE NEEDLE ~1 in 6), 1–3 strokes inside the safety caps, the stage lit from the strike's side; the thunder by distance + the music ducked; &force=strike.
- FREEZING RAIN (icefx.js): icicles on the speakeasy's ledges, the blade + the roof signs, the railing + the benches; the glaze, the ice sheen; the rain finer + glinting; careful steps; sleet on the glass.
- HEAVY SNOW IN LAYERS (snowfx.js) + THE BLIZZARD (core/harbor-weather.js#blizzardK): the far / mid / near flakes at their depths, the white veil, the whiteout, the snow driven sideways, few people (heads down), the trees shaking snow off, streamers + drifts, Grok's blizzard loops alternated.

## CITY 2.0 — ATM-A: GREEN MEANS GREEN, THE MODELS FIXES, WIND AS ONE SYSTEM, THE CLOUDS + THE SUN (Oct 31 2026) — docs/harbor/passes/atm-a.md (plan.md "OWNER'S NOTES — OCT 31 (night)")
- GREEN MEANS GREEN: one test browser (tests/integration/kit/puppeteer.mjs) — muted, and on Windows composited in software: the mini PC's
  TV runs at 4K / 29 Hz and headless Chromium followed its vsync (~30 fps); the first-tap surge's real race (a sub-second dropout while the
  station's synced player re-places its voices disarmed the detector) fixed in the city; the 20-cycle memory check reads the heap without
  V8's compiled code (+6.2 MB of JIT vs +0.35 MB of objects); 9c's crisp list waits for the whole list.
- THE MODELS REVIEW: the boxer's air punches shorter (the bag's unchanged), the glove ~1.3 pt clear of the frame; the wrap-up blind eased +
  no hand-over snap; the patrol hovers over the roof billboard; the TR-3B casts no light on the city; the cone 10 % shorter; the Mothman
  postponed (his switch off, his previews kept).
- WIND AS ONE SYSTEM (core/harbor-wind.js): the crowns on springs with the gust waves rolling through, cut from their layer (no ghost); the
  rain's slant + gust sheets, the snow, the leaves, the people leaning in, the papel picado + the smoke; the water never a mirror (a
  roughness floor, a swell, cat's paws); &force=gale; Grok's 13 weather sounds (1.31 MB) — the beds by speed, the gusts on the visual waves.
- THE CLOUDS' speed locked to minutes (a unit test); the readout's WIND; THE SUN a white-hot core with no rim from ~9° up.

## CITY 2.0 — THE MODELS PASS: THE MOTHMAN, THE SR-71, THE HELICOPTER, THE SHADOWBOXER (Oct 30 2026) — docs/harbor/passes/models.md (plan.md "OWNER'S NOTES — OCT 30 (evening)")
- THE MINI PC IS THE BUILD MACHINE: the docs say so (32 GB, Java: the emulators, rules, /api, smoke + the full harbor suite run locally
  before the final push; the sandbox note); the phone bench runs SILENT + reports each scene's load freeze; THE LINKS RULE (a link's
  legendary ≤ 5 s after the tap; an EVERYONE preview yields to a link that forces something).
- THE MOTHMAN: two Hunyuan models baked (the tucked perch on the neon needle's tip, the spread-wing glide), the needle's dark stutter hides
  the swap; two red eyes in code blinking out of sync; ~twice a month, 2 → 5 am (never a legendary's night or the eyes in the haze's);
  `&force=mothman` / `mothman-arrive` / `mothman-leave`.
- THE BLACKBIRD: the baked SR-71 behind its art switch (now the default; TOOLS → THE BLACKBIRD DRAWN); the vapor cone never clipped,
  bigger, holding ~2.6 s; the sonic boom +10 % — the loudest sound in the game. THE TR-3B: the drained city stays dark (the dark bake's
  rose walls read as a pink glow).
- THE PATROL: the baked helicopter (24 headings, the rotors + the lights live), turning toward us on a stop, 64 pt up close, a hover that
  would hide behind the speakeasy lifted into open sky, the searchlight eased.
- THE SHADOWBOXER: the bag fixed on the right, long combinations in the air facing away from it, Ali footwork, bursts on the bag, the rests
  sat out on the floor, no wall shadow; his 20 sounds in (11 takes shipped, muffled through a cracked window).
- THE STATIONS ON TWO DEVICES: measured (two pages within 2 ms; the reported output latency already scheduled for); SETTINGS → SPEAKER
  DELAY for a TV / soundbar; a 10th cloud job (`models`).

## CITY 2.0 — SKY-B: THE PARTY's SPEED, THE PATROL + THE BLACKBIRD, THE SHADOWBOXER, THE RADIO STATIONS (Oct 30 2026) — docs/harbor/passes/sky-b.md (plan.md "OWNER'S NOTES — OCT 30 (midday)")
- THE PARTY's SPEED: the phone bench rebuilt to tell the truth (every scene a fresh page, its bakes finished, a cool-down, the frame side,
  the pixels painted, the CPU speed + low power hints; WHAT COSTS THE PARTY: the dance break with one piece off at a time); the vignette a
  page layer (−12 % of a break's pixels); the break helicopter OFF (`&force=break-heli`); the sky beams' feet freed (a 10-minute party night
  flat at ~633 canvases); Safari's engine on the laptop: the crowd's figures ~37 % of the frame — the owner's bench run decides the next cut.
- THE PATROL: a slow circle round the city — a closer near pass over the water, behind the towers, back; 1–2 stops a pass where the
  searchlight fixes on a boat, the far quay's roofs, the water or the promenade.
- THE BLACKBIRD: the radio crackle heard (its level + loaded ahead + the music dips), the vapor cone centre stage, bigger, lingering ~2 s,
  a longer needle body.
- THE SHADOWBOXER: Mon / Wed / Fri 7–11 pm in the upper middle window — sets of 10 rounds, the bag, the swinging bulb + the shadows, his
  blind his entrance; Friday's wrap-up or stay; his sounds wired (the files to come).
- MUSIC AS RADIO STATIONS: every City 2.0 mood on the server clock — the same song on every phone, joining mid-song with a fade-in; the
  synced player no longer restarts when the server offset settles.

## CITY 2.0 — SKY-A: THE HELICOPTER, THE F-22s, THE BLACKBIRD, THE TR-3B (Oct 30 2026) — docs/harbor/passes/sky-a.md (plan.md "OWNER'S NOTES — OCT 30 (morning)")
- THE HELICOPTER REWORKED: the dance-break flight a 54-pt craft low over the water in front of the skyline, in a band clear of every sign,
  drifting back and forth over the crowd + turning to face where it flies, lit by the city; the beam a soft wide cone + a soft pool, baked
  per palette colour before the flight; THE CANVAS LEAK (a glow canvas per in-between colour: the owner's 949) fixed; the patrol's original
  route as a circuit, two loops, every ~30 min at night (3–4 min), hourly by day (2–3 min).
- THE SYNCED NIGHT: the synced player claims the party song while it loads — this phone's own player starts nothing first.
- THE F-22 MODEL: NLM's CC BY Raptor baked (gear up, ladder off, stencils softened, gunmetal; 4 banks × 3 lights) — every F-22; the chase a
  tight vic with a unison bank.
- THE BLACKBIRD: one flyby (the static tell, the vapor cone + shock ring, the Mach diamonds, the late double boom, the scream; the city
  shakes a touch) drawn on its own full-dpr overlay above the sign, one art switch; every TR-3B chase (across the dark sign), rare solo
  sightings, the watcher's reward; its sounds imported (Sonniss).
- THE TR-3B AT FULL RES on its own overlay (the skyline cut out of it; tier 2), no drop-shadow look; ITS LIGHTS ARE LIGHT — they light the
  hull, bloom + flare, and light the drained city + the harbor below it. THE LEGENDS' REGISTRY in THE CITY TIMETABLE; a ninth cloud job.

## CITY 2.0 — NIGHT-C: THE HELICOPTER, THE ROOF SIGNS, THE QUIET BUILDING (Oct 30 2026) — docs/harbor/passes/night-c.md (plan.md "OWNER'S NOTES — OCT 30 (after midnight)")
- The stage light ON by default (`&stage=0` + TOOLS for A/B); A REAL ZEBRA: five wide bars, each as deep as its gap, short of both kerbs.
- THE PARTY SONG IN SYNC: the PARTY deck as one seeded timeline on the server clock (core/party-deck.js, audio/party-music.js) — every
  phone the same song at the same moment, a late joiner in place, the dance breaks on the real songs (one song = one break); the live city on
  the server clock; a dead graph / a TR-3B hands the song to the phone's own player at its place; synced-songs' "a queued song isn't
  sounding" fix; the readout's party line.
- THE HELICOPTER: the patrol on its timetable (hourly dusk → ~2 am, every 2–3 h by day; never near a legendary or over a break), party
  colours on the beat; up over the crowd for every dance break, its beam's pool sweeping the dancers.
- THE ROOF SIGNS AT 3×: the crisp layer (housing + light), neon.js's per-item drawing one function for both copies; yield to the city's copy
  when something passes in front.
- THE QUIET BUILDING: the bar, the jazz room + the upper middle parked behind blinds at night (a lit / dark mix, out one by one); the boss's
  room + the two side rooms live — at 3× on the crisp layer.

## APP FIXES — THE GROK REVIEW's FINDINGS (Nov 1 2026) — docs/app-fixes.md (plan.md "OWNER'S NOTES — NOV 1 (late morning)")
An app pass from Grok's read-only review (its profile / admin / tab part was PERF-A), every finding re-verified + a test that failed first.
Group 1 PRESENCE + THE HOST: one presence child per connection (a refresh's late onDisconnect no longer marks you offline), the self-heal,
a fresh heartbeat blocks a host claim (client + rules: 10 s, the claimer online), joinedAt set once at server time, a kick stops game
writes, the lobby chat strip leak; e2e-presence.mjs (old code 5/12, new 12/12) joins the cloud's tests job. Group 2 THE RADIO: the clock
snaps after a suspension (the lock screen: 6 s → 0.5 s), THE DEAD-GRAPH RULE (interrupted / stuck → the direct path at the station's
place), the title's clock with no socket (/api/time), stop(fade) honoured + its node disconnected, one monotonic envelope, the direct
player's second seek, a backward jump. Group 3 THE SEAL: BLUFF's lies + votes, SIGNAL's answers, OVERCLOCK's answers in seal/{CODE}
(owner-only; the host reads a round once it writes game/unseal — pencils down); CIPHER re-graded from the guesses; GRIDLOCK's results +
sonar by the host only, fleets created only while placing, relocates checked by the host; PULSE + SIGNAL targets phase-gated. Group 4
/api/report: the night record's time required + capped, credit only real seats, the snapshot = placings only, CIPHER checked against the
signed boards, no minted profiles. Group 5: chat locks for HIGH STAKES + RUMRUNNER. Also: e2e-8p's stale invite selector, a stale-voice
debug artifact in the lobby song test. THE OWNER RE-PUBLISHES THE RULES.

## CITY 2.0 — PERF-B: THE OWNER's PERF-A REVIEW + THE FINALE + FOG + THE OVERHEAD + THE RULES + THE FIRST scene.js CUT (Nov 1 2026) — docs/harbor/passes/perf-b.md (plan.md "OWNER'S NOTES — NOV 1 (morning)")
The second speed pass. Group 1 (the owner's review): the finale's straight cut on the left was the fireworks' hide-behind mask encoded against the screen's height but decoded against the GPU layer's (~45 % too high) — fixed; the balloons use the whole sky (no tagline ceiling, a slow altitude journey through the sign's band, the near ones IN FRONT of the lit sign on small overlays, the far ones behind) + THE DISCO BALL (the festival's 7th: ~400 mirror tiles reflecting sky / city / sun by day, the night + the sign's pink + the neon at night, twinkling glints from the tier table); the speakeasy's windows clean through fog + snow (the veil + bank + lamps' lift + halos round the glass, passing wisps the only fog over it); the fog's density restored by day (the cloud deck under dense fog); the blizzard's first seconds smooth (the frost pane baked in steps after the reveal, its glow one soft layer instead of hundreds of shadow blurs, a page layer over the vignette — WebKit's worst frame 0.70 → 0.25 s). Group 2: the finale's GPU — each pass draws only the live sparks, the crackle pops on a tighter quad, reflections off the water dropped early; fog now costs a clear night's frame in WebKit (the logo glow as a compositor layer tried + dropped). Group 3: WAIT / WALK measured once, the flake key a number, the TV-room flake fixed in the test. Group 4: the windows group 3 pages at a time (446 → 280 s), conditions instead of sleeps, the cloud's pacing loop + smoke watch + npm noise trimmed. Group 5: every canvas counted (31 district contexts), the wind's five leaks on WF, the moments' party night from the timetable, the scene's tier table into harbor-tiers, the force-flag test's receivers; scene-fireworks.js (the first scene.js cut, a pure move — legends + holidays later).

## CITY 2.0 — WSP: WEATHER + SKY + PEOPLE (Nov 1 2026, evening) — docs/harbor/passes/wsp.md (plan.md "OWNER'S NOTES — NOV 1 (late morning)" + "(evening)")
The owner's PERF-B review: the closing dragon eggs ONE salvo (one launch + one burst, edge to edge; three booms heard), the balloons' layer
snap (a layer changes only clear of every roof + the sign; the near ones cross the letters 2.5× faster), the premium ₿ (the real
public-domain mark projected onto the sphere, a print shadow + gloss) + THE SKULL (the owner, mid-pass: black + white, replacing the
bullseye). The sky: THE CLOUD FLICKER was the re-light crossfade drawing the old bake over the new (a density pop every re-light) → a true
'lighter' crossfade, 6 s, no new light mid-fade; THE MOON BEHIND THE CLOUDS (thick clouds block it — a local thickening, the glow cut out,
a soft silver edge; `&force=moon-cloud`). The weather: drizzle visible (short thin slow drops, whiter by day); THE BLOWING SNOW eased (one
direction, inertia, the smear's slant held — SHIPPED: jolts 23 → 0, slant flips 22 → 1 per 10 s); THE GALE (galesea.js: darker water, the
swell downwind, whitecaps that break + fade, spray off the breakwater + the pier; the trees lean + toss; more leaves torn). THE TREE: one
sourced model (danielpetrov, CC BY) baked one-tree-all-year — the in-city A/B did NOT clearly beat the drawn maple → today's tree stays
(the model a preview, `&tree=model`). People + windows: the washers' continuous eased S + a bigger squeegee + its wet streak + real
buckets, the two out of phase; a few more people by day (standing still); the dog walk unchanged; the boxer's arm-shake + towel-off gone
(he catches his breath, hands on hips); THE BAG UNDER THE MUSIC (the owner's add-on: `musicSounding()` said "sounding" with no song, so the
music button OFF ducked the bag to 0.55 → now 1 unless music is really audible); THE BOSS's NIGHT (TV ~9:30 pm; 3 am he pulls the shade
down; a nightlight behind it all night, fading at dawn). Step 0: the owner's notes part 46.

## CITY 2.0 — PERF-A: THE OWNER's FIXES + THE LOADS + THE FRAMES (FOG FIRST) + GREEN MEANS GREEN + THE PROFILE (Nov 1 2026) — docs/harbor/passes/perf-a.md (plan.md "OWNER'S NOTES — NOV 1 (late night)")
The first speed pass, from FR5 (review-5.md), the Grok review's profile part and the owner's phone bench (dense fog 41 fps, the finale tier 2 → 1). Group 0: the shard table from the cloud's seconds, the people test split (unit 83 → 30 s), 4 shards (~21 min). Group 1: the closing dragon eggs edge to edge; THE NEAR LAUNCHES (a fourth layer from the pier + the breakwater, low + close under the sign); the willow curtain's line = the burst wash's square quad kept ~4 % at its edge (eased to 0); the phantom City 1.0 rockets stripped; the blizzard's streamers off; the balloons rise over the roof signs + billboards + spires; the two bitcoin balloons the opposites, never neighbours; a timed boom plays a decoded take while its slot loads. Group 2: the &debug=1 pixel watch only while nothing bakes (the blizzard's 4-s freeze gone), the Christmas wire kept per letter set, one date formatter per zone, the weeknight show's load = a plain night's; pixdiff fixed. Group 3: dense fog — gradient strips, the banks in one strip, no clouds under a dense veil (WebKit 34.5 → 25.9 ms, no look change); the finale's washes at quarter resolution. Group 4: LOAD WEATHER fixed in the city; the toast walk-in, the arm step + the dog on the scene's clock, the spiders' last poke, the late joiner by the engine's numbers; the perf group with the GPU locally. Group 5: the key on the device never overwritten (the restore offered), admin never cached as no, the second tab yields with a banner + stops its host loop, the empty card says why, the restore retries.

## CITY 2.0 — PART 10: THE FIREWORKS (+ THE OWNER's ATM-D REVIEW) (Oct 31 2026) — docs/harbor/passes/part-10.md (plan.md "OWNER'S NOTES — OCT 31 (night)", the second of that name)
GROUP 0 — the owner's ATM-D review, six fixes built in parallel: the storm deck as REAL CUMULONIMBUS (a flat ragged base well above the
skyline, stepped towers, anvils — no funnels); THE SILENT FLASHES (a 6-s thunder queue, an inaudible intra-cloud rumble, takes decoded late —
every flash logged + checked); the blizzard's ground snow as sparse WISPS; the fog's horizontal line (the party beams' ends lined up in dense
fog); the cab fare STANDS UP + walks round the bench (the crisp bench had covered him); the shadowboxer WALKS UP into place + his bag +5 % +
(the owner's 8:32 pm add-on) he trains EVERY NIGHT. THE FIREWORKS: a pure seeded planner (every night's shows on the timetable, a scripted
show format for NYE + July 4th later, the weather, the conflicts) + ONE GPU ENGINE (a WebGL2 layer: each spark one instance flown in closed
form on the GPU — real shell types, comets, white → colour → ember, blooms, the city's wash, smoke lit from inside drifting on the wind, the
harbor's reflections; three launch layers: barges, behind the skyline, the lighthouse) — BEHIND THE LIT SIGN (the owner's 9:05 pm add-on), the
sign flaring with the big bursts + pulsing with the party's finale; the crowd + the party pockets stop + look up (+ the same for the TR-3B in a
party); Grok's recorded sounds layered with a realistic flash → boom delay; the party show synced to the song's beat grid (bursts on beats,
the big shells on bars, the curtain on a phrase).

## CITY 2.0 — ATM-D: THE CLEANUP — THE OWNER's ATM-C REVIEW + THE PUDDLES + THE PUMPKIN (Oct 31 2026) — docs/harbor/passes/atm-d.md (plan.md "OWNER'S NOTES — OCT 31 (evening)")
The owner's ATM-C review (complete 4:54 pm) + the puddles + the Halloween pumpkin, in one cleanup pass, every look from a fresh WebKit load at
402: THE SKY + THE STORM — the low sun painted as a glowing light (a white core blooming into its gold, a soft orange disc only in the last
couple of degrees; the approved high sun untouched), the storm's rain finer + mostly dark + lighter over the logo (the heavy share only),
a close strike's boom within 0.5 s + far ones capped at 3 s, close strikes on the nearest roofs + the water in the far strikes' style with no
fork over the stage; THE GROUND — real puddles (clustered in the low spots, irregular with fingers along the joints, dark mirrors of the sky +
the trees + the lights, a damp ring, iced in freezing rain; every trunk cut out of the wet layer so a tree stands in front of the puddle
behind it), the blizzard's ground snow as dancing ribbons hugging the ground + clipped off the speakeasy, the fog's line (the party's sky
beams kept 8 % of their crisp beam in fog) + the veils' hard tops; THE PIECES — the patrol's searchlight only on spots with a clear line, the
cab stand's fare boarding through the far rear door + ducking out of sight (no fade), the boxer's bag +8.6 %, the pumpkin redrawn in the O's
own box at the letters' height. Step 0: the owner's notes part 40 (THE ROADMAP REORDERED; Part 10's fireworks decisions + Grok's sounds).

## CITY 2.0 — ATM-C: THE CLEANUP — THE OWNER's ATM-A + ATM-B REVIEWS (Oct 31 2026) — docs/harbor/passes/atm-c.md (plan.md "OWNER'S NOTES — OCT 31 (the ATM reviews)" + the 12:03 pm add-on)
The owner's two reviews in one cleanup pass: Group 0 the patrol's hover (reproduced from a fresh load in Chromium + WebKit: the LEGS out of the hover dived back through the billboard — air.js#clearLegs + a re-plan when the near pieces change; 200 seeds checked) + PANEL PARTY ON (a mid-song voice read "heard" before its start — synced-songs.js#now); Group 1 the veil (a milky sheen + drifting fibres, the halo ~1 day in 7 + faint) + the sun's colour by its height (white from ~11.5°, gold / amber / orange below; the golden-hour + sunrise skies warm with the sun up); Group 2 one soft-flake fix (baked soft sprites, the near layer added, the blizzard's smear, heavy snow denser, a fresh load's snow fills the screen), the rain's corners, freezing rain as ice (chunky icicles, the glaze, the ice-sheet mirror, frosted panes, a colder grade), the lighthouse + the beacons in fog; Group 3 the recorded thunder (9 takes, the flash on each take's crack) + the boxer's bag (+3 dB, variety by punch, the combo hits); Group 4 the TR-3B (its water reflection, the blackout building by building incl. the neon outlines, the flares breathing), cab riders through the open door, umbrellas held, the boss's shadow solid, the blade's inline style out, THE WINDOW STANDARD, the admin panel tidied (long lists fold, screen-order sections, CLEAR ALL clears the readouts).

## CITY 2.0 — WINDOWS (Nov 1 2026, night) — docs/harbor/passes/windows.md (plan.md "OWNER'S NOTES — NOV 1 (night)")
Group 0: THE QUIET DEFAULT FLIP (core/city.js: City 2.0 with no flag, `?city=1` = City 1.0 — untested from here; the Harbor suite's City 1.0
checks became City 2.0 ones), ONLY TWO GAMES PLAYABLE (config.js GAMES[].playable: PRISM DROP + OVERCLOCK; host.js#startGame refuses a hidden
game; the lobby, HOW TO PLAY + the games sheet list the two; the smoke proves none of the ten starts; presence + CONN play OVERCLOCK), THE FIVE
SIGNS (GAMES[].sign — OVERCLOCK, PRISM DROP + NEON PAR, HIGH STAKES, GRIDLOCK; a next-on-deck sign tap says COMING SOON), the finale's last
order (the dragon eggs first, the gold willow curtain last — the beat sync can never flip them), THE MENACING SKULL (a black envelope + a hard
bone-white skull: angled sockets under a heavy brow, a sharp nose, clenched teeth; glowing at night), balloons always in front of the high
clouds (clouds.js 'high' / 'low' passes round them), the two cloud flakes (the first close strike waits for its decode; partysync reads the
player's own 120-ms re-place window). Groups 1–5: THE WINDOW SCENES AS TIMETABLE ROWS (core/harbor-scenes.js), the old scenes retired behind
windows.old / &force=old-windows, AFTER HOURS (the shades down glowing — amber, cold white, green, rosy — the lights out one at a time 2–4 am;
+ the owner's add-on: the edge windows' shades), THE JUGGLER (+ Grok's drop sounds), THE CRATE GUY, THE CHARLESTON, THE BOOKIE (rotating).

## PROGRESSION B — CITY SIGHTINGS + BIRTHDAYS + CALL IN A FAVOR (Nov 2 2026) — docs/harbor/passes/progression-b.md, docs/progression.md
- THE SIGHTING ENGINE: core/sightings.js (PURE — one row per sighting; verifySighting against the seeded timetable + the radio's fired-moment record: the owner's to a real audience once a day per player; JUST ME, the crew + every &force= never; forged / future / stale / far-zone claims refused); the fireball SEEDED (row sky.fireball); a balloon flight's line-up replayed on the server; POST /api/profile 'sighting' (one count per appearance; the MATCHED PAIR through the award engine; STARGAZER / FREQUENT FLYER / THE WITNESS awake).
- THE TAP + THE REACTIONS on the same baked sprites (nine); the tap boxes generous + moving with each craft; the aurora never steals a tap on the letters.
- THE FLASHBULB + THE REAL POLAROID (the city's frame composed from its canvases right after it draws — ~1 ms; WebKit @3 checked first) → SPOTTED → THE REVEAL (held for a tap); AGAIN = the corner print + its stamp; THE ALBUM on the device (IndexedDB bytes) + CITY SIGHTINGS on the profile; the owner's &sgdemo preview.
- BIRTHDAYS (month + day, private, once a year; the own city's HAPPY BDAY skywrite + MANY HAPPY RETURNS; the room's copy dormant) + CALL IN A FAVOR (the radio's 'favor' role, the token spent only when accepted; JUST ME preview; the room button asleep till LOBBY 2.0).
- THE ADD-ON (the owner's PROGRESSION A review): the moment fits one screen, the level-up holds for a tap, IVORY NAMES, THE BIG FLAME streak card (the same flame everywhere), the preview profile's ✕ bar, THE PROGRAM in three sections, THE INTERCOM's WHEN.

## PROGRESSION A — THE ENGINE (Nov 2 2026) — docs/harbor/passes/progression-a.md, docs/progression.md
LEVELS 1–100 over the same XP (NEWCOMER 1–4 · REGULAR 5–19 · INSIDER 20–39 · MADE 40–69 · LEGEND 70–99 · OWNER 100 = 45,000; each band its own
price per level, never cheaper than the level before; THE YEAR SIM on the server's own step: every other night of 3 matches → INSIDER ~2 weeks,
MADE ~2 months, LEGEND ~7 months, OWNER ~a year); the streak's XP bonus gone; THE LEVEL REWARDS (31 item ids — the Gilded family at 10 / 25 /
40 / 60, NEON GLASS + VELVET ROOM between, the old VAULT folded in, THE HOUSE at 100) + THE CARRY-OVER. THE STREAK (the 4 am Eastern day, freezes
on day 3 then every 7 — hold 2, automatic —, WIN IT BACK 3 plays in 3 days once a month, the /admin OUTAGE button, the milestones 3 · 7 · 14 · 30 ·
50 · 100 (+ a FAVOR) · 200 · 365). THE DAILY CONTRACT (a secret seed, one official try, the server's score, the percentile + PENTHOUSE … FLOOR from
50 finishers, YOUR TABLE's TODAY, no socket; a TEST-ONLY fake daily). THE AWARD ENGINE + THE 30 ACHIEVEMENTS (only once earned, X% of players;
the knock, the watcher's hour, the real weather, the games' flags; sightings / dailies / the birthday dormant) + THE FOUNDER WINDOW on THE LEDGER.
THE SCREENS in THE ORIGINAL GILDED: the end-of-round moment after the podium (it replaced the RANK UP), the level-up, the streak card, the Gilded
card + profile (only what you own), the dock's neon flame at the full dpr, `?preview=` links; Grok's 9 sounds. Group 0: the harbor load group's
dusk flake (a pinned page clock). THE ADD-ON (the owner's CC-B review): the radio's papers stop jumping to the top, the intercom records on
the iPhone (the audio session play-and-record inside the hold), the willows a fast rolling curtain, SAVE AS A ONE-TAP JACK.

## CITY 2.0 — CITY CONTROLS B (Nov 2 2026) — docs/harbor/passes/city-controls-b.md (plan.md "OWNER'S NOTES — NOV 2 (afternoon)")
Step 0: the owner's afternoon notes (Progression 2.0 + THE VAULT decided, THE NO-TRAFFIC RULE). Group 0: the CC-A review — the audience
knob's three words, SKYWRITE in coloured smoke by day, TAP A LIT JACK → STOP / CANCEL, no long-press (an ARRANGE button), the big ✕, THE
FINALE's GOLD WILLOW SWEEP left → right (half a beat a willow, hanging ×1.4). Group 1: THE INTERCOM (core/radio-intercom.js, audio/intercom.js,
radio-intercom.js; the clip an hour in the database + a cached GET; JUST ME · LOBBY ONLY · EVERYONE; held in a game; the chime 419491 + the
CFry crackle imported). Group 2: THE CREW built complete (the owner's player card + THE LEDGER's crew, the cut-down desk, one radio per
lobby + ASK + hand-over; dormant until LOBBY 2.0). Group 3: PRESETS. Group 4: "A ROOM JUST OPENED" (Web Push: VAPID + RFC 8291 on node's
crypto, no new service). Group 5: the rules + /api + e2e (radio + the new crew group), the thunder test seeded, the docs.

## CITY 2.0 — CITY CONTROLS A (Nov 2 2026) — docs/harbor/passes/city-controls-a.md (plan.md "OWNER'S NOTES — NOV 2 (morning)")
Group 0: the owner's SCHED review — THE DAY CHART 4 am → 4 am (the boss's TV + his 3 am shade, the lights out one at a time, the milk truck),
the Charleston's brass horn removed, the juggler a deep dim copper (four distinct windows), the billboard's messages on the crisp layer at night
(+ the day poster no longer switched off by the first hint), THE FINALE's GAP (the willows launch on the next strong beat 0.5–1.25 s after the
dragon eggs). Group 1: THE SERVER — core/harbor-radio.js (the jacks from the timetable, the roles per action, the lanes, the crew's limits),
api/_lib/radio.js (/api/admin radio…: fire / stop / clear all / the billboard / the dial / rooms / the ledger; the record + the audit log),
delivery through the cached GET + rooms/{CODE}/radio, the city playing each fired moment ONCE (scene-radio.js), LIGHTNING's storm cell.
Groups 2–3: THE RADIO (the gate, the corner button, THE CITY BEHIND, the band selector) + THE DESK (the tuning window, the audience knob, the
jacks + lamps + patch cards, CLEAR ALL, DEV · THE WORKSHOP; Grok's desk sounds). Group 4: THE PROGRAM. Group 5: THE LEDGER. Group 6: the radio
group in the harbor suite, the docs.

## CITY 2.0 — SCHED (Nov 2 2026) — docs/harbor/passes/sched.md (plan.md "OWNER'S NOTES — NOV 2")
Group 0: the owner's DESKTOP review — the juggler back to his amber room (neon balls kept), the window preview links start at the reveal + loop,
the boss's 3 am pull rebuilt as a cream shade sliding over the lit TV room (never a figure), A PHONE HELD SIDEWAYS → a TURN YOUR PHONE
UPRIGHT card (phones only). Group 1: THE MIGRATION — every older timed system's knobs into THE CITY TIMETABLE (lamps, signs, cabs, traffic,
routines, raid, Christmas, parade, tower, wildlife, workers, people, windows, holidays, legendaries, sky events, boats, snow crews), proved by
THE GOLDEN TABLE (36 planners × a year × 2 zones × 2 seeds, unchanged) + a stray-time test. Group 2: THE scene.js SPLIT — scene-legend /
holiday / weather / party / perf / panel + draw() quartered (3807 → 2968 lines), each proved by pixdiff --pin + the guard. Group 3: THE NEW
SCHEDULE — THE SHOWCASE DIAL (HIGH now; &showcase= + a panel row; EVERYONE carries it), prime time, the legendaries 2–3 a weeknight / one an
hour on a party night / never twice a night (the owner kept the counts: ~1 in 137 / 1 in 70 a prime-time visit), the scenes play on through
them, the medium tier (a plane + a helicopter pass every ~4–5 min in prime time). Group 4: THE BILLBOARD's HINTS (the billboard.* queue; short,
whole board). Group 5: THE DAY CHART (/daychart + /admin; the 30-second rule's sampler).

## CITY 2.0 — DESKTOP (Nov 2 2026) — docs/harbor/passes/desktop.md (plan.md "OWNER'S NOTES — NOV 1 (late) + NOV 2")
Group 1: the owner's WINDOWS review — THE JUGGLER (no doorway: in from the side; an absinthe-green room; neon balls every night), THE
CHARLESTON (~86 % of the pane, hip-high kicks, wide arms, a dark contour against the pink), THE BOOKIE (one pendant lamp lighting the wall
behind him, a bigger figure, the hat flung in a high spinning arc), THE CRATE GUY REWORKED (stocky — scene-kit man() build/minW; one
continuous motion — tests/harbor-crate-motion.test.mjs, was 176 teleports in 2 h), the kit's limbs foreshortening through a turn,
&force=boss-shade + &force=shades; shots.mjs --sheet + win-<id>. Group 2: the party-sync flake at its cause (the no-socket clock timed by the
network's Resource Timing via a PerformanceObserver: 1 ms apart at 6× CPU, was 153–168), the calm load calm + on the real compositor, the
WebKit load hitch checked (clean). Group 3: THE DESKTOP CAMERA (core/harbor-layout.js#DESK: 1.4× closer, the eye at 8, the near edge z 50 —
the phone's own squeeze + word faces kept; ≤ 2.2 : 1 + the soft fade; the sign 1.25×; the billboard on a taller frame, the EMPIRE second, the
wheel off the word face). Group 4: the mouse (a pointer + a glow; the city's hover ring), Esc, THE RESIZE (the held frame + one re-fit, a
DPR move), THE PIXEL BUDGET (2.6 MP at tier 2 — 60 fps at 1920×1080 on a DPR 2 screen). Group 5: an iPad upright = the phone, sideways = the
desktop framing; a phone sideways (the sign smaller, the dock 0.8); THE STANDING RULE (CLAUDE.md); e2e-harbor `desktop`.

## THE VAULT 1A — THE STYLE TEST (Nov 3 2026) — docs/harbor/passes/vault-1a.md, docs/vault.md
- **HOTFIX (Nov 3, 6 am):** /lab scrolls by finger on the iPhone (base.css's one-screen lock undone on the lab's own html/body) + the
  `vault` group's BY FINGER checks (touch swipes in Chromium at 402 × 874, the same lab in WebKit).
- **The owner's PROGRESSION B review:** a skip-tap is never a city tap (the forced UFO's photo "by itself"); THE PARKED PRINT as one element
  (shrink + glide into the corner, tappable, grows back from that spot; always pops); NO SMALL ITALIC; PINK ONLY BIG (FOUNDING MEMBER a pill).
- **BRING YOUR CARD:** ALREADY A MEMBER? (the Home Screen app leads with it; a pill on a browser tab; the setup screen; the empty card),
  SAVE YOUR KEY SOMEWHERE SAFE + COPY · SHARE · I SAVED IT, USE THIS CARD ON ANOTHER DEVICE.
- **THE CARD LAB** (/lab, admins only): every item at phone size, moving, the strip first; APPROVE · FIX + a note · CUT (audited, a
  history, a public export with no names); A FULL LOBBY of 8 with a live fps readout.
- **THE EFFECT LIBRARY** (js/fx/): one shared renderer (never a canvas per card; on-screen only; reduced motion = still frames; its own tier
  guard) + smoke · frost · flames · prism · marquee · glitter · THE BORDER LASER · the UFO's life.
- **THE 8 SAMPLE STRIPS** (BRUSHED GOLD · SMOKE ROOM · FROSTBITE · INFERNO · PRISM · THE MARQUEE · GLITTER BOMB · I WANT TO BELIEVE) + two
  test emblems (NEON + PRISM bolts, THE PROMINENCE RULE); the pink pair as early level rewards (HEARTBREAKER 4, GLITTER BOMB 8).
- Measured: 8 legendary strips at 4× CPU = 60 fps on the GPU compositor.

## LOBBY 2.0 A — THE ROOM IN THE CITY + THE ROOM DOCK + THE GUEST LIST + THE PROFILE POLISH (Nov 3 2026) — docs/harbor/passes/lobby-2a.md
A City 2.0 room's waiting part became the live city: the players as the city's own people in two lines of 4 at the speakeasy's door (the host
first; each keeps their line — `players/{uid}/ln`), a ring under the feet + their emblem over the head, walking in from the edge, lying down on
lost signal, waving off; the lines solids; the room dock (THE FLANK restyled — INVITE for all, PLAY host-only / WAITING FOR <HOST>, GUESTS'
yellow dot, CHAT's dot, YOU); the guest list as slim strips + the join entrance + Grok's three lobby sounds; typing bubbles; the chat sheet one
size on the keyboard + quick replies. Group 0: CENTURY's bronze deco sunburst, the stepped name plate, FOUNDER's glint, EQUIP not wear, the profile
polish (only BACK + music, the goal tile, the pink level tube, one key block, pop-ups one step at a time, mastery holds the games), every weekly
goal possible (the playable games only), real usernames on THE BOARD + the report push, the billboard's cross-fade, the busy-PC check, the two
old harbor reds (a code fix + a test fix). The ADD-ON: the save-your-key pop-up.

## THE VAULT 2C — THE POLISH: CUSTOMIZE · THE PROFILE · TROPHIES · TIER GEMS · THE LAB 2.0 · THE WRONG DOOR (Nov 3 2026) — docs/harbor/passes/vault-2c.md, docs/vault.md
- **The lab's FIX marks**: INFERNO + CENTURY burn with REAL FIRE (a baked noise flipbook — js/fx/fire.js); FOUNDING MEMBER + THE HOUSE's full cards show THE SHADOWBOXER live in the speakeasy's back room (never the retired card game); the dev cards' tag "1 OF 1 · DEV" in bold (the owner's ADD-ON), THE SWITCHBOARD's pink cable up top, NEON centred on THE SOURCE + FOUNDING MEMBER.
- **THE LAB 2.0**: the ☰ menu's THE LAB (admins only), ‹ THE CITY, "N NEED YOU", 4 sections + 5 filters with counts, ONE ROW PER ITEM with a FULL toggle, versions + dated CHANGED lines, NEW per device, LOBBY TEST's settings sheet.
- **THE TIER GEMS + THE DEV GEM** on every strip (no words); FOUNDER in each full card's BADGE SLOT, clear of its moving parts; the GLOW tiles' names fit.
- **CUSTOMIZE** (was DRESS YOUR CARD) + **ONE EMBLEM SYSTEM** (the 12 sign-up shapes as commons every member owns; EDIT PROFILE = the name + colour).
- **THE PROFILE REARRANGED** (the full card on top + CUSTOMIZE YOUR CARD … ACCOUNT at the foot, no BOARD button) + **LESS GOLD** + **ACHIEVEMENTS AS TROPHIES**.
- **THE WRONG DOOR**: a static 404.html — the speakeasy door, "Wrong door, friend.", BACK TO THE CITY, DID YOU MEAN.

## THE VAULT 2B — DRESS YOUR CARD · THE TWO DEV CARDS · MEMBER Nº 0001 · THE REST OF THE SET (Nov 3 2026) — docs/harbor/passes/vault-2b.md, docs/vault.md
- **DRESS YOUR CARD** (js/vault/dress.js — the owner's approved mock): the profile's ONE panel (the strip, the worn names, the big button) + YOUR
  COLLECTION; the dress screen — the pinned live strip, 4 tabs, tier-edged tiles, a tap wears it at once, a long-press → the full card.
- **MEMBER NUMBERS** (api/_lib/members.js): profiles/{pid}/mn — server-written, by join order, never reused; the owner Nº 1; back-filled lazily.
- **THE TWO DEV CARDS** (ONE OF ONE · DEV, the owner's only — js/fx/dev-switch.js + dev-source.js): THE SWITCHBOARD (the brass desk, cables
  snaking in + sparking, light on the beat, ON AIR, the VU meter, dust in the lamp) + THE SOURCE (the city's real code in depth, the typed
  city.build, NEON igniting, the surge, the glitch + scanlines).
- **The owner's 2 FIX cards** — FOUNDING MEMBER + THE HOUSE's full cards — rebuilt on THE CITY's REAL SPEAKEASY (js/fx/speak-front.js: the city's
  own wall painters face-on, the real rooms lit).
- **The reveal**: &sgdemo waits for the legendary fully lit + mostly on screen (the crop always followed the tap); the names on one line; the
  real emblem. THE CROWN's own shape. The lab's tab bar solid.
- **The rest of the set**: 24 emblems (every sighting's from the city's outline; BUTTERFLY lv 9; the seasonal four — a counted match during the
  holiday), 7 new finishes (metal, coin, spectral, aurora, comet, balloon, autumn); 14 name glows (FROST 23, FIRE 38, GLITCH 63 new); 8 tube
  styles (BURNT OUT 53 new; ON THE BEAT on the party song's grid — js/vault/beat-sync.js).
- Bench (4× CPU, 3×): 8 dev strips 60 fps; the busiest 2B wear on still cards + on legendaries 60.

## THE VAULT 2A — THE 3 HELD CARDS + THE EMBLEM / GLOW / TUBE-STYLE SYSTEM (Nov 3 2026) — docs/harbor/passes/vault-2a.md, docs/vault.md
FOUNDING MEMBER = OPENING NIGHT (the title's own NEON tubes + SPEAKEASY lighting letter by letter on the speakeasy's roof, searchlights, the EST. 1924 date stone, the member's REAL № in gold), THE HOUSE = the speakeasy in full blaze (the blade + chasing bulbs, NEON, a gold crown over the door, gold willows behind), PLATINUM = the metal card (EPIC: brushed platinum, a diamond-cut bevel, a cold light). LIGHTS OUT's full card pulses its red heart; I'M NEW HERE gone. THE EMBLEM SYSTEM: an emblem = a shape + a finish (neon — the sign's tube stack, the 12 sign-up shapes on it — prism, gold, chrome, ice crystal, molten, glitch, galaxy) as composited SVG layers; tube styles (two-tone, breathing, a chasing light) on any neon emblem; name glows (ember, gold leaf, electric) on the name only; the picker's emblem / tube / glow rows on the player's own strip; the lab's EMBLEMS + GLOWS tabs + the samples worn in A FULL LOBBY. The speed fix: motion on HTML-wrapped layers + THE PROMINENCE RULE as the budget (a legendary card leads) — 8 legendaries + every sample 33.5 → 59 fps at 4× CPU.

## THE VAULT 1C — THE 8 SIGHTING CARDS + THE HELD-BACK CARDS (Nov 3 2026) — docs/harbor/passes/vault-1c.md, docs/vault.md
- **THE ONE TIER PALETTE** (js/core/rarity.js + css/base.css): COMMON grey · UNCOMMON green · RARE blue · EPIC purple · LEGENDARY gold — the
  cards' tags, the picker, THE PROGRAM (every row a tier badge + its name tinted). **I'M NEW HERE** closes with a welcome toast.
- **THE 8 SIGHTING CARDS** (slim + full, LEGENDARY + the laser): LIGHTS OUT (the TR-3B over a city going dark) · SKY KING (the SR-71 re-baked,
  dusk over the cloud sea) · AFTERBURNER (three re-baked F-22s, vapour cones) · THE FLYING DUTCHMAN (the ghost ship against the moon) · SKY
  DANCER (the aurora over the harbor) · MAKE A WISH (the fireball breaking up) · HOT AIR, COLD BLOOD (the skull balloon's roar) · FIX THE
  MONEY, FIX THE WORLD (the ₿ balloons + a gold pulse a block). The reveal + the album show the card's scene once approved.
- **21 HELD-BACK CARDS** (ZEBRA → THE WITNESS; 14 new effects + combo; 10 CC0 textures); PLATINUM, THE HOUSE, FOUNDING MEMBER held back.
- Bench (4× CPU): 8 sighting cards 58.4 fps; the new mix + 8 WILDFIRE 60.

## THE VAULT 1B — SPEED FIRST, THE OWNER's FIXES, THE FULL CARDS + THE LAUNCH SET (Nov 3 2026) — docs/harbor/passes/vault-1b.md, docs/vault.md
The owner's iPhone held 8 legendary strips at ~42 fps: a 2D canvas on iOS is CoreGraphics on the CPU, call by call — so THE GL PAINTER (js/fx/gl.js) draws the same effects on the GPU (the 2D canvas the fallback); scroll-pause; the guard's probation; THE DIAGNOSTICS ROW; THE VAULT BENCH. The no-tap sighting (iOS's app-switch touch — now a trusted touch ≥ 800 ms after the page was shown, down + up on the legendary, a trace to /admin). THE VAULT PICKER (the real strips), THE NAME NEVER CUTS OFF (ui/fit.js), every bottom sheet floats (ui/vv.js), SAVED ✓, the key's line. THE FULL CARDS for the 8 approved strips. The launch set's first 8 (GILDED, MIDNIGHT, BRASS DECO, HEARTBREAKER, EMERALD & BRASS, NEON GLASS, SILVER CHROME, MIDNIGHT & CHAMPAGNE; effects hearts · sheen · tube); SMOKE ROOM / FROSTBITE / PRISM / INFERNO at levels 12 / 16 / 22 / 42. ITEM NAMES ONLY TO OWNERS (api/_lib/catalog.js + lab-text.js, withShow). ADD-ON: THE PROGRAM shows the full day (ALL · RARE + LEGENDARY).

## FR6 FIXES A — SAFETY: WHAT A PLAYER COULD LOSE, THE SILENT FAILURES, THE CONSOLE's FLOWS, THE CLOUD TRIGGER (Nov 4 2026) — docs/harbor/passes/fx6a.md
- Group 0: E4 shots/ in .gitignore; G5 THE CLOUD TRIGGER (no path filter on push in harbor.yml + tests.yml; the tag decides — tests/workflows.test.mjs evaluates both files' own expressions).
- Group 1 (the owner's 2B checks): THE DOGS keep one look (peopleEnv had two wind keys; the dog's own seeded stream); THE FAST LEGENDARIES' POLAROID at the tap, centred on the craft's live box (sgfast); THE ROOM PUSH 10 s later, only for an open room with its host online, opening /?room=CODE.
- Group 2: C1 ownsAnything (never delete a profile that owns something) + C2 YOUR PREVIOUS KEY; G6 ONE WRITE PATH (firebase.js#write reports a refusal, ids masked) + THE RULES AS PUBLISHED (rules-live.json + rules-live.test.mjs + the ack); C3 RUSH_MAX_S; C5 by: owner; C4 the push limits; G7 THE LIVE-SITE GUARD + THE TEST FLAG; C8 the logs pruned on write; the default-deny rules cases; the KEY_PEPPER note.
- Group 3: B1 + B7 layers.js#closeAll; B4 one start at a time; B2 + B3 the veil held while the stamp is up + THE START DIDN'T GO THROUGH; B5 KEYPOP_COVERED; B6 OVERCLOCK's write guard (gameflows; wk-room 5/5).
- RULES: unchanged.

## LOBBY 2.0 B — THE GAME START + THE CITY PAUSE + AFTER THE MATCH + THE CARTRIDGE PLUG (Nov 4 2026) — docs/harbor/passes/lobby-2b.md
- Group 0 (the owner's room test + 2A review): THE TAP AREA (the whole person, ≥ 44 pt, the nearest wins), THE LAYER STACK (CUSTOMIZE opened behind the room's profile → one counter for every pop-up), RESTORE YOUR ACCOUNT in neon cyan + a key, "1 OF 1" + the full card's top line never clips (letters tighten first), the save-your-key pop-up re-checked (built in 2A).
- Group 1: THE GAME START from meta/go on the server clock (the stamp first; the game's clock = the stamp + 2.6 s): the sign's power-down (+ THE SIGN-DIM HOOK), the game's tube logo under TONIGHT, the file-in through the held side door, the push through the door; THE CITY PAUSE measured (canvases 66.4 MB → 0.3 MB at 3×); the old lobby screen never shows in City 2.0 (every control has a home).
- Group 2: meta/back → the walk back out to the same places, THE WINNER's BANNER PLANE (ten forms in turn, ties, the sky rules, a still card on reduced motion), THE NIGHT's CHAMPION, THE REMATCH VOTE (rv/{uid}; the dots + the pill; nothing auto-starts); the podium's BACK TO THE ROOM.
- Group 3: THE CARTRIDGE PLUG — js/games/cartridge.js + docs/cartridge.md + the checks; the chat asks the game for its lock; preload + the warmed view during the walk inside; SOLO; the DAILY plug-in (ships OFF).
- ADD-ONS: LEAVE ROOM up front (☰ + GUESTS); THE CREW's Blackbird (the cause: rooms/{CODE}/radio's sky moments were never played — now on every phone in the room); ONE SHEET STACK for the whole app (ui/layers.js#watchLayers); THE REMATCH VOTE TIDIED (no 👍; one row of dots above the ring).
- RULES: meta/go, meta/back, rooms/{CODE}/rv (the owner re-publishes).

## LOBBY FIXES — THE OWNER's REAL-PHONE TEST OF THE ROOM (Nov 4 2026) — docs/harbor/passes/lobby-fixes.md
- Group 0: the ☰ ADMIN row (→ /admin; the preview row reads CITY PREVIEW), REMOVE TEST PLAYERS (/admin's TEST PLAYERS card — a dry run →
  CONFIRM; the member counter never re-uses a number; releaseTag finally frees tags), ONE PROFILE · ONE SEAT + ONE ACCOUNT · ONE ROOM (seats/{pid},
  MOVE HERE · CANCEL, the server credits one profile once per match + never two overlapping matches). RULES CHANGED.
- Group 1: THE PLAYER CARD (never the radio; the owner's CREW row on the card), the leave straight to the wave (a 1.5 s lost-signal grace), the
  banner plane in front of the clouds, AFTER HOST's share card + the breathing INVITE ring, the desktop HOST's flash (no 'boot' route in between).
- Group 2: THE NEW GAME START (no push — the game's own sign ignites in the NEON pink, holds, the walk-in, a fade; 5 s full / 3 s rematch, the
  kind in the match id), AFTER THE MATCH v2 (REMATCH inside the ring, one pill, NEW GAME breathing); a preview link keeps its city in a room.
- Group 3: the plate covers its widest line (the dev full cards v4), the YOU page on a desktop (the whole width scrolls, a slim bar, a drag),
  the round-end card (NEXT UNLOCK AT LEVEL n, the pink tube bar).
- The add-ons: NAME + COLOUR as two rows at CUSTOMIZE's top (+ the card's ✎; none in ACCOUNT), the music button in the screen's corner (a
  game theme pinned it to the column), arrivals from the nearest edge, the radio button rests with the rest.

## THE SPEED PASS — THE OWNER's ROOM + /ADMIN NOTES, GREEN MEANS GREEN (Nov 4 2026, evening) — docs/harbor/passes/speed.md
- Group 0 (the owner's LOBBY FIXES test): THE CARD OPENS ON YOURS (the YOU page paints the equipped card at once — a blank shape while it loads,
  never the Gilded); ONE TOAST AT A TIME + a host claim stands down for a room you left; out of the room the figures walk off ringless; THE BANNER
  PLANE above every crown / spire / roof sign (rising over SPEAKEASY on a wide screen, the sign dimmed); EDIT USERNAME — one row at CUSTOMIZE's
  very top, one editor for the name + the colour, no ✎ on the card; the guest's ring WAITING / FOR HOST.
- Group 1: /admin's cards collapsible (counts, remembered, a jump bar), the logs grouped by kind (filter, MARK SEEN, CLEAR per group), the DAY
  CHART card off /admin; TEST PLAYERS from the very first profile with nights + last seen + a "looks like a test" pre-tick.
- Group 2 (review-6.md G + A7): the spider's HUB still, the capture's 12-ms line gone, the GPU-speed checks skipped on the GPU-less runner (their
  rule halves hard), the tape's two valid recoveries, a late font re-fits every fitted name, room2's file-in a condition, panel + oldrules side by
  side in the tail, a preview link keeps &lgnow in a room → THE PARTY ROOM measured (60 fps at 1×; ~34 at 2× CPU — THE SPEED PASS B's start).
- THE ADD-ON: THE PROGRESS RESET (/admin — a backup, FOUNDING MEMBER first, every reward kept, repeatable, restorable; the tease names the next
  reward you don't own; "Already yours").
- The owner split it: Group 3 (THE PHONE's SPEED — A2 A6 A3 H5 E2 E3) → THE SPEED PASS B.

## THE SPEED PASS B — THE OWNER's FOUR + THE PHONE's SPEED (Nov 4 2026, night) — docs/harbor/passes/speed-b.md
- THE OWNER's FOUR: THE LEAVER ONCE (a LEAVE's own write was read as a disconnect + every room figure waved goodbye on the leaver's screen —
  now only yours leaves, waving on a leave; the others carry on inside); THE HOST's OWN LEAVE (the next in join order + one toast on every
  phone); THE FULL CARD's LAG (measured 33.3 ms a frame over CUSTOMIZE vs 16.7 alone at 4× CPU → THE COVER: everything behind it held —
  16.7); MULTIPLE TABS (the tab on screen is the player; a yielded tab's music off for that page).
- THE PHONE's SPEED (review-6.md): A2 the people's first plan one block a task + the reveal waits for it (shown 6.25–6.45 → 6.05–6.30 s at 4×;
  long tasks 5.3–5.9 → 5.0–5.2 s) + BACK TO THE ROOM in one update; A6 the plan kept when the walking map is the same (a size change must
  re-plan — the edges move); A3 the laser's colours + a gradient's stops made once, 18 segments at tier ≤ 1 (−26 % at tier 1); H5 no glass
  during the start; E2 the previous song only if held + THE MUSIC CACHE; E3 /api/time 10 → 3 a visit, 5 → 0 a return.
- The red speed checks measured: the vault's lobby green, roomperf's own cost still red (as before the pass), the party room 36.9 fps at 2×.

## CITY 1.0 OUT — THE STUCK JOIN, THE TIME CAPSULE, City 1.0 DELETED, title.js SPLIT, THE DEAD CODE SWEPT (Nov 5 2026) — docs/harbor/passes/city1-out.md
- The owner (00:15 am): "Why don't we just delete City 1.0 right now? No one goes to it." — a pass of its own, before SHELL 2.0; no visible change.
- THE STUCK JOIN (live, deployed first): the title outlives a room, so a JOIN / HOST that got in left `busy` + the boxes breathing + the old word —
  after a LEAVE nothing could be typed or joined. The room's edges reset JOIN + HOST; an exit drops the invite + REJOIN; a resumed room drops ?room=.
  Harbor `stuckjoin` (5 cases, 402 + 1440; fails on the old code) + WebKit.
- THE TIME CAPSULE: four .webm clips + 16 shots + a README in Downloads\NEON\museum; the tag `city-1.0-final` (the existing `city-1.0` = Oct 20).
- THE MOVE: marks / palette / neon-ramp → core/; backdrop → screens/; fx, sun, stars, frost, rainbow, aircraft, weather-fx, live-weather,
  fireworks-2d → screens/harbor/. THE DELETION: the district's 9 own files, lobby.js, core/street-life + people + trees, title.js's forks,
  isCity2 + its callers, City 1.0's music rule, the chat strip, promptKey, ~430 lines of CSS, City 1.0's suites. A failed Harbor load now:
  one retry, then THE CITY COULDN'T LOAD + RELOAD.
- title.js 2,059 → 1,254 (+ title-neon, title-taps, title-dock's work) by scripts/split-closure.mjs. The dead code: City 1.0's plane painter,
  water's wakes, a few dead exports + H12's CSS (H7's three signs.js painters turned out LIVE — kept).

## SHELL 2.0 A — ONE LOOK EVERYWHERE (Nov 5 2026) — docs/harbor/passes/shell-a.md
- The owner's approved mocks (docs/harbor/refs/shell/): THE NEON TUBE (option 2) for every action button, THE SHEET (solid, ‹ + ×) for every
  pop-up on ONE layer stack with ONE Esc, THE ROW for menus + lists, THE MESSAGE (one at a time, above the dock, a neon tube by colour).
- Every screen on them: the ☰ menu (Your card · How to play · Settings · Sound effects · The Lab · Admin · Leave room), Settings, CUSTOMIZE
  (EDIT USERNAME a row, the colours as neon rings, the tube SAVE + CUSTOMIZE YOUR CARD), the YOU page, GUESTS, the host card, /admin, THE LAB's
  marks, THE BOARD's report, the round-end CONTINUE; the title dock's labels + the streak number in a neon pill (the dock's flame only went).
- THE CARDS: the full card's tier gem in the top-right corner + THE 1-OF-1 BADGE (the rainbow gem + "1 OF 1").
- THE PODIUM's FRAME (the console's: the XP box, the moment, ONE BACK TO THE ROOM under the XP box; a game's `finalScene`) + THE CHAT LOCK hides.
- The owner's add-on: the results rows as the players' slim cards; the XP box's level line never collides; YOUR CARD on one line.
- Group 0: CITY 1.0 OUT's two cloud reds fixed at their cause (the boxer's wait that never waited; A6's start before the layouts settled).


## SHELL 2.0 B1 — THE OWNER's SHELL A FIXES, THE GPU CHECK, THE CONTRACT + THE SOLO LANE (Nov 5 2026) — docs/harbor/passes/shell-b1.md
- Group 0: THE GPU PIN. The mini PC restarted with no display, so Windows made the Basic Render Driver the active adapter and Chromium's GPU
  process gave up (no WebGL at all). The kit now pins the Radeon's LUID once per boot (+ no DirectComposition without a display):
  `ONLY=perf` 12/12. No driver change was needed.
- Group 1, the owner's fixes:
  - the 1 OF 1 in solid near-white letters + a rainbow glow edge on a dark backing (10.3 : 1);
  - NO streak on the dock (A's pill kept the flame's glow);
  - ‹ BACK on every nested sheet (☰'s rows open ON the menu; YOUR CARD's ‹ brings it back; CUSTOMIZE → EDIT USERNAME; the picker → options);
  - THE RADIO in the shell look (dark glass, neon tubes, a dark dial + a neon needle, neon-ring jacks, a neon grille);
  - THE RACING CLOUDS: a phase accumulator for the clouds, the water's drift and the fog's wisps (core/harbor-phase.js — the 10-hour test);
  - PRISM DROP's E2E on the room in the city + FAST=1 (its stale flick check fixed).
  - THE HERO-SPOT AUDIT moved to B2.
- Group 2, THE CONTRACT:
  - D1, the thin meta + lazy logic (registry → the metas only; `loadGame`);
  - the preload budget; the kit folder reserved (`gk-`) + THE READY HELPER + THE ROOM-NIGHT PATH;
  - MUSIC 'mood:<mood>' (the station in sync); D12 in docs/cartridge.md + "what plugs where".
- Group 3:
  - THE SOLO LANE (OVERCLOCK alone; the streak + 15 XP × 4 a day, no win / night points; solo boards);
  - THE ROOM's LOOK SWITCH (a sun / moon tube above PLAY in a room of one; remembered; locked for the match; body[data-look]);
  - COLOUR-BLIND (--good / --close + body[data-cb]; OVERCLOCK on the tokens; on the profile).

## OVERCLOCK CARDS — REDLINE + PHOTO FINISH (Nov 5 2026, night) — docs/harbor/passes/overclock-cards.md
- Step 0: plan.md — the owner's notes, part 72 (BRUH, the rank line, the intercom in sync, the podium sounds → FRIENDS, DROP THE STEP, THE
  DISPATCHER on Sunday, the Overclock cards final) + decisions.md.
- Group 1: THE ART + THE LAYERS — Grok's masters as the material (scripts/build-oc-cards.mjs: the FX plates turned into light with alpha, the heat
  masked to the red zone's arc, the cap cut out); js/fx/oc-cards.js: REDLINE's needle (sweep → slam → a shake that never stops), the heat, the sparks,
  the laser; PHOTO FINISH's laser line + scanning point, the flash + sparks at the noses, the trails' sheen; the REDLINE strip gem's dark backing;
  a still frame redraws when its images land (fx/renderer.js#fxAssetIn).
- Group 2: THE UNLOCKS — `overclock-sweep` (alone on top of all 6 challenges of a QUICK match, 2+ players) → REDLINE, `overclock-photo` (the win
  by exactly one point, 2+ players) → PHOTO FINISH; 32 achievements; tests/overclock-cards.test.mjs + the profile E2E's scripted matches.
- ADD-ON (the owner's iPhone, 10:54 pm): the after-match tiles show the REAL item (the vault's emblem, a mini of the card's art, the glow, the tube
  in your shape); SOLO RUN · Just you (+ "One player"); a SOLO run never counts as hosting (HOUSE WARMING / THE HOST).

## CARD FIXES — THE GIFT CARDS READY TO GIVE TONIGHT (Nov 5 2026, evening) — docs/harbor/passes/card-fixes.md
- Group 1: the owner's 5 LAB FIX notes (the two face strips whole; the shiba's glint on the lenses only + a twinkle; YOUNG BUCK + ICE COLD slid
  right of the plate) + THE ANARCHIST v2 (his approved art, the effects moved) — each CHANGED in THE LAB.
- Group 2: THE CARD LAYOUT RULE (vault/layout.js): no FOUNDER pill on a gift, the plate hugs its text + the step on the full card + THE REVERSE STEP,
  each gift card's HERO box kept clear, nothing overlapping (the top line → "№ 0001"); THE SWITCHBOARD's ON AIR the written exception; harbor `cardfit`.
- Group 3: DEV · Nº; the reveal's header solid (white + gold); PRESS START big + blinking.
- ADD-ONS: YOUNG BUCK → BRUH (its own strip picture, its name big in gold, the halo / rays / flashes / tape / chalk / drips); the full card's
  plate = NAME + LV n, THE RANK a gold line above MEMBER SINCE (DEV · <RANK>).

## SHELL 2.0 B2 — GREEN MEANS GREEN, THE OWNER's B1 FIXES, THE GIFT CARDS, MAKE HOST, THE SMALL FEATURES (Nov 5 2026) — docs/harbor/passes/shell-b2.md
- Group 0: THE HERO-SPOT AUDIT (js/vault/hero.js + the live plate at 390 / 402 / 430; nine cards moved, CHANGED lines); the 1 OF 1 back in the
  rainbow gradient (bright stops, a dark edge, every letter ≥ 6 : 1 — 8.9–12.2 measured; a gap after FOUNDER); THE GAME LOOK → ☰ → Settings (per
  device, any match, NO lock — a mid-game change re-themes in ~50 ms); the airliner weight 2 → 1 + MEDIUM tags (the golden table rewritten on
  purpose); GREEN MEANS GREEN — CREW (a tap resolved to the nearest figure, swallowed fixed windows, the hourly push budget → 10/10), the preview
  panel's tap, the profile E2E's second tab (81/81 — the old "63/63" stopped there).
- Group 1: THE GIFT CARDS — 11 one-of-ones (the nephew's 5, Cambria's 2, Liam's 3 + the owner's own), the art composed by
  scripts/build-gift-art.mjs, the motion by one engine (js/fx/gift.js + gift-specs.js), THE LAB → GIFTS + PREVIEW, /admin → GIFTS (one profile
  ever), the reveal; the owner's own card granted on 'me'.
- Group 2: MAKE HOST (RULES CHANGED: meta/hostId's hand-off + meta/hostBy) + THE CREW SWITCH LIVE (the room stamp → the radio loads / goes at once).
- Group 3: the 5-hour music idle cutoff, YOUR PREVIOUS KEY, a new og.png (shots.mjs --sizes og), late1 + late2 dropped (295.5 → 291.3 MB).
- Group 4: the cirrus re-checked on the desktop (cast-flicker.mjs: 0 flickers); the choppy load, the far-right skyline + the resize stall → FR7.
- The add-ons: THE DISPLAY CHECK (no dummy plug: the real-compositor speed checks skip with their reason on a display-less boot).

## OVERCLOCK PASS 4 — THE REAL-GLASS CRACK + THE VISUAL / REFLEX CHALLENGES (Nov 6 2026) — docs/overclock.md "OC4"
- Group 0: THE REAL-GLASS CRACK (crack.js): a real photo of a fracture (RadialCracksB by Keith333, CC-BY 3.0 — credited on the site + in the
  repo; assets/overclock/, scripts/build-oc-crack.py) at the tap point, seeded, clipped to the host's slant; the red emissive glow, the flash,
  the cracks running out in 120 ms, the sweep through the cracks, the label split 1–2 px along the crack lines, generated shards, one knockback;
  every wrong feedback goes through it. shots.mjs --cast-el / --cast-from (a strip cropped to an element at real size).
- Group 1: ODD ONE OUT's four families (odd.js — letters / numbers · rotation · mirror · neon shapes; a different one per grid; dealt around the
  room's night memory); unit tests + whole-match sims at 2 + 8 players.
- Group 2: REWIRE (bent glass neon tubes, the flow, the surge, the core; its answer + demo), MEMORY (glass nodes, Grok's nine tones; green + red
  cracked — the owner's mid-pass note; its replayed answer), COLOR CLASH (the huge word, four solid colour tiles — the four colours only).
- Group 3: ODD ONE OUT (glass cells, the neon icons, the white-hot find; its answer + why), QUICK COUNT (neon shapes, the draining bar, THE
  EXACT FLASH; the counted answer), SIGNAL LOCK (the tense wait, the white-hot GO over the screen, EARLY, the chips), COMPASS (the ring, the arrow;
  its dressed answer replaced the last old panel; its demo); every timing pinned from the screens' source.
- Group 4: the look review (three rounds at 390 / 412 / 1440), 60 fps incl. 4× CPU, the motion proof, the no-sideways guard on every new screen;
  e2e-oc-new plays Rewire + Odd One Out with real finger taps.

## OVERCLOCK PASS 3B — THE CARD + LIST CHALLENGES (Nov 6 2026) — docs/overclock.md "OC3B"
- Group 0: Missing Link's joins neutral (a lit tube, no arrow — the bank doesn't record the side) in THE ANSWER + the demo; Unscramble end to
  end with real finger taps in e2e-oc-new (tiles, a filled slot back, CLEAR, SHUFFLE, a wrong word then the right one, THE ANSWER on two phones).
- Group 1: Spellcheck (upright spellings on style-C tiles, its 5-segment bar; THE ANSWER's tricky letters + your wrong ones) + Higher or Lower
  (the stat chip, stacked glass cards, the VS slam, HIGHER / LOWER, the 10-segment streak that cracks; THE ANSWER's run + the pair that ended
  it; its ~3 s demo); the players' strip never scrolls sideways at 8.
- Group 2: Timeline (slanted glass rows with order badges, LOCK IT IN; THE ANSWER's rows sliding into order beside the value rail) + Sort It
  (the tilting glass card, the sides' plates + edges, the window as THE TACH, fly / bounce / sink; THE ANSWER's two columns, misses sliding
  home); the old panels + styles removed.
- Group 3: the look review (three rounds at 390 / 412 / 1440), 60 fps with fast taps + swipes incl. 4× CPU, the motion proof.

## OVERCLOCK PASS 3 — THE TYPING CHALLENGES (Nov 6 2026) — docs/overclock.md "OC3"
- Group 0: the victory screen slid sideways on the owner's iPhone (the podium frame scrolls down, so it scrolled sideways too; the rays spilled
  past the edges) → the rays in a clip of their own, every panel overflow-x hidden, the chips shrink; `e2e-oc-sideways.mjs` on every screen.
- Group 1: Pattern Lock's first sequence in a match is a plain ±n step, small numbers (its own seeded stream — the rest unchanged); `say` = the
  rule in one line.
- Group 2: Quick Math, Pattern Lock, Closest Call on the kit's number pad + their answers (the sum = the answer, the number dropped into the
  sequence + its rule, Closest Call's how-far-off scale + the room's closest); Pattern Lock's demo (the kit's rules card got a demo slot).
- Group 3: Missing Link on the kit's letter keyboard (the hidden input + the iOS-keyboard code gone), Unscramble's tiles, their answers (the
  joins, the tiles flying into the word); Missing Link's demo; the old screens' CSS + panels removed.
- Group 4: the look review (three rounds at 390 / 412 / 1440), 60 fps with fast typing incl. 4× CPU, the motion proof.

## OVERCLOCK PASS 2 — THE RESULTS FLOW (Nov 6 2026) — docs/overclock.md "OC2"
- Group 0: the owner's carried fixes (the wrong tile never flat red, the right tile's rest, the meter from ×2, the orange progress bar, no gap
  under the header, the background's depth, the desktop line); THE COMBO CUES NEVER BLOCK PLAY (the meter ignites in the header + an edge
  streak, 0.76 s); MAKE 24 cut; shots.mjs --cast on a page + --strip + --webm.
- Group 1: THE ROUND WIN (one rule, stored as game/rw; the server's REDLINE calls it), game/tm + game/cr, the award chips, your best / worst.
- Group 2: THE ANSWER for every challenge (eight new, eight older reveals in its panel).
- Group 3: the after-challenge BEATS — the answer, the ROUND WINNER banner, the overall standings with READY marks.
- Group 4: FINAL STANDINGS + THE VICTORY body (finalScene) + per-phone SKIP; e2e-oc-new plays to the end (39 checks).
- Group 5: the look review (three rounds, 390 / 412 / 1440; 60 fps incl. 4× CPU).

## BUZZED LIGHTYEAR — A 1-OF-1 GIFT CARD + THE CARD TEXT STANDARD (Nov 6 2026, afternoon) — docs/harbor/passes/buzzed-lightyear.md
- The owner's friend's gift card (B · SEEING STARS; the notes' BAD DECISION, renamed — a name pun only): the flat picture taken apart by
  scripts/build-buzzed-art.py (the spiral fitted as a formula, him + the HIC! cut out, the light, the halftone) so the spiral TURNS behind
  him; five stars orbit his cap (behind him on the far side), the HIC! pops, the dots shimmer; its strip composed eyebrows → chin (the
  owner, mid-pass). Five new engine layers (spiral, dots, cutout, orbit, pop). 59.7 fps at 3×, 4× CPU.
- THE CARD TEXT STANDARD: every full card's top line, bottom-left block + printed name — a minimum size, a soft glass wash, a dark edge; more
  gap under the rank. cardfit green over all 64 full cards.
- The gift strip mapping fix (FRIENDS' "BRUH's strip effects slightly mis-positioned"): a card's own strip picture mapped by its own height.

## THE LOAD FIX — THE CITY COMES IN ONCE (Nov 6 2026, afternoon) — docs/harbor/passes/load-fix.md
- The owner's four on his iPhone (Safari, random loads), reproduced first in WebKit 402×874 @3 (`tests/integration/wk-load.mjs` — the real
  boot, Safari's bar as the window's height with 100lvh kept; one probe + judge in `kit/load-probe.mjs`) and turned into four failing checks
  in the harbor `load` group, then fixed: THE DOUBLED LETTERING (the tagline's move with the bar was never "kept" — the check after 2 s
  re-laid the camera and the old bake showed under the new signs; now the bar moves keep the city, and any other re-layout holds the
  picture until the new camera is baked, then cuts); THE CHUNKS + THE STRAY SCREEN (the dark title — the sign + the dock over black for
  ~1.5 s; now the boot screen holds until the city's reveal: ONE fade; its sign on the title's spot); THE TOGGLE (the #net pill's own
  fade-out as its sheet landed; now hidden inline from the first frame); the sign's halo drawn through the resize pin. 32 / 32 WebKit
  loads clean, `load` 19 / 19, no look change (pixdiff), the speed gate the same. No rules change.

## OVERCLOCK OC5 — DUMB LUCK + SOLO + THE DAILY PLUG-IN (Nov 6, 2026)
- Group 0: the retired e2e-8p + e2e-stage2 deleted (e2e-oc-2 / e2e-oc-new already play 8 phones).
- Group 1: DUMB LUCK's rules first (luck.js): the six horses, honest odds + equal-EV payouts 20 × (n+1) (a 200,000-race sim), the draw after the
  lock stored once in game/dl, the race script (10,000 scripts), once / never last / never solo; THE HORSESHOE flag (overclock-horseshoe) replayed
  by the server + its achievement (33) — the emblem's art pending in THE LAB.
- Group 2: the screens — the neon sign + hum, the odds board, the race (Muybridge's gallop traced into neon tubes, pre-rendered per colour), THE
  FINISH (photo finish, LONG SHOT!), THE ANSWER, WINNING TICKETS / THE HOUSE WINS, a long shot's rank jump, the five sounds (lazy).
- Group 3: THE QUICK SOLO PERSONAL BEST (overclock-quick-solo, bounded by the scoring table); NEW PERSONAL BEST / YOUR BEST on the solo victory.
- Group 4: THE DAILY PLUG-IN (OFF): the server-picked daySet in (create's new slot — docs/cartridge.md), one try (resumeKey), one comparable score
  out + the server's replay.
- Group 5: the look review at 390 / 412 / 1440, the no-sideways guard's luck group, the motion proof (Downloads/neon/overclock/shots/oc5-proof-*).
- No rules change (a pick rides the board's existing fields). Docs: docs/overclock.md (OC5), cartridge, data-model, profiles, progression, testing.


## OVERCLOCK OC6 — CONTENT A: TRUE OR FALSE + THE FACT POOLS (Nov 6, 2026)
- Group 0: `scripts/oc-pools/` — the reproducible build (Wikidata CC0 through the public SPARQL endpoint, every answer cached + committed; the
  Wikipedia source check for written rows); TRUE OR FALSE out of challenges.js into data/oc/truefalse.json; TIMELINE as THEME POOLS (four dealt,
  10+ years apart); STABLE IDS for every deal + the night memory; US units on screen from metric data (units.js).
- Group 1: the Wikidata pools — HIGHER OR LOWER's stats, TIMELINE's year + size themes (each item to ONE of the two), TRUE OR FALSE's data half
  from natural templates (a cap per template).
- Group 2: TRUE OR FALSE's written half (each row confirmed by its Wikipedia article or dropped), SORT IT's computed + data + written sets.
- Group 3: THE DAILY RESERVE — ~20% of every pool server-only in api/_data/oc-reserve/ (404 over HTTP, no page imports it, never dealt in a
  party); daily.js#dayContent (the texts for the phone, the answers for the server).
- Group 4: tests/overclock-content.test.mjs + overclock-reserve.test.mjs; the spot-check sheet; the preview's `&seed=`; the look at 390.
- The owner's add-on: the fame filter in every Wikidata query + a fame-first second form — the timed-out stats re-run.
- No rules change. Docs: docs/overclock.md (OC6), content (THE POOL BUILD), cartridge (D2 — the reserve), data-model, testing, CLAUDE.md.


## OVERCLOCK OC7 — CONTENT B: THE OWN TRIVIA BANK + CLOSEST CALL, MISSING LINK, SPELLCHECK (Nov 7, 2026)
- Group 0: the shapes + the ids — TRIVIA LIGHTNING off the live trivia service (its own bank data/oc/trivia.json, dealt by id; no question bank
  in the room, prepare() empty; js/trivia/ + data/trivia/fallback.json unchanged for LAST SIGNAL, HIGH STAKES, BLUFF — hash-pinned); the four OC7
  shapes; every deal + the night memory by id; the daily's trivia = three ids; the dictionaries (SCOWL Hunspell en_US + en_GB, ENABLE) + the join
  check (a dictionary word or a Wiktionary entry).
- Group 1: the Wikidata pools — CLOSEST CALL from 17 stats; TRIVIA's data half from 26 templates (wrong answers from the same class at a similar
  fame, never an alias).
- Group 2: the written pools — TRIVIA's written half (2,293 written → 2,225 confirmed by their Wikipedia article, 68 dropped); SPELLCHECK (a
  candidate generator + a read by hand + the dictionary checks); MISSING LINK written by hand (every join on record, THE ONE-ANSWER RULE).
- Group 3: the reserve covers all eight pools (docs/cartridge.md D2); MISSING LINK's answer screen + rules-card demo show the WHOLE word with the
  link lit; SPELLCHECK's underlines from `hard`; five deals of each of the four challenges looked at on the preview at 390; the no-sideways guard.
- Group 4: tests/overclock-content.test.mjs's OC7 checks; the spot-check sheet (Downloads/neon/overclock/oc7-spotcheck.md) + the fixes its read
  turned up.
- No rules change. Docs: docs/overclock.md (OC7), content (THE POOL BUILD), cartridge (D2), data-model, testing, CLAUDE.md.
## OVERCLOCK OC8 — THE FIX PASS (THE FABLE REVIEW) + THE MISSING LINK TOP-UP + THE CORNER BUTTONS SPLIT (Nov 7, 2026)
- Group 0: the preview tells the truth — the real corner buttons, the victory at rest, the feedback held after the tap (A21).
- Group 1: A1 the after-screen below the corner · A4 THE ANSWER centred · A2 NOBODY SCORED · B1 no 0 / unanswered solo record · A3 Dumb Luck's
  lock grace (+700 ms; E2E with a 300-ms-late phone) · A5 fresh-only rematches · A6 the order from the match id + the walk's preload + per-bank
  waits + THE LATE DEAL (e2e-oc-slow.mjs) · A7 THE FINISH's frozen frame drawn once (60 fps at 4×).
- Group 2: A8 ANSWERED · A9 one sound palette · A10 YOUR WORST · A12 solo Closest Call · A13 Sort It's help · A15 no vibrate · A16 lane tags ·
  A18 Higher or Lower chips; A11 documented, A17 kept.
- Group 3: content — the templates fixed through scripts/oc-pools/ (athletes by occupation, instrument + episodes cut, the 20th century, the fame
  filter tightened by hand — hand/oc8-exclude.mjs; directors + inventors by their own fame; the review's items by id).
- Group 4: MISSING LINK 650 → 977 (344 hand-written → 323 kept; every clue a word; the build dedupes after the rules).
- Group 5: the look check, three rounds, with the corner buttons.
- Group 6: the owner's ADD-ON — the corner buttons split on every screen (components.css "SPLIT ON EVERY SCREEN", `--cb-room`, OVERCLOCK's name
  shrinks to fit, PRISM DROP, setup, THE BOARD, the podium's kicker).
- No rules change. Docs: docs/overclock.md (OC8), content, testing, CLAUDE.md (the corner paragraph), ROADMAP.

## THE PASSWORD — PW1: THE GAME (Nov 7, 2026 — daily, ships OFF; docs/password.md, the decisions in docs/games/plan.md)
- Group 1: the pure rules (judge with Wordle's duplicate rule, the run, the server's step + the phone's fold-in, the resume view, the score, the replay).
- Group 2: the server-only answer list (ENABLE ∩ Hunspell en_US base words by Norvig's rank, the house + kid-safe blocklists, two REVIEWER agents:
  2,807 candidates → 1,449) + THE SECRET SCHEDULE (api/_lib/pw-day.js — an HMAC-keyed shuffle per cycle from the pepper, two words a day, no repeat).
- Group 3: /api/daily for a JUDGED cartridge — start returns the run (no seed), the `guess` action inside a transaction (a non-word costs nothing), finish
  from the server's record; registered only under DAILY_TEST=1 (production refuses it). No rules change.
- Group 4: the kit keyboard hook — setKeyStates (hit / near / miss on --good / --close with a bar / a dot / a dim face), `go` = ENTER, the delete key a
  drawn icon for everyone (OVERCLOCK otherwise pixel-identical).
- Group 5: the game — a DAILY-ONLY cartridge in config.js#DAILIES (not GAMES), the night look (every colour a token), the flips / shake / glow, the hand-off
  + end placeholders, suspend / resume from the server's record; 60.3 fps at 4× CPU.
- Group 6: password-preview.html (a fake judge, fixed test words, the state flags) + e2e-password.mjs (the real judge on the emulators).
- The owner's add-on (OVERCLOCK): Higher or Lower's end card — the streak bar whole at 390 / 402 / 430 + WebKit; the header row.

## THE DAILY MODULE — DM1: THE ENGINE (Nov 8, 2026 — every daily still OFF; docs/progression.md "THE DAILY MODULE")
- PLUG-AND-PLAY: config.js#DAILIES (+ order · ticket · lesson · on) is the ONE list the server + the phone share (core/daily.js dailyRows /
  todaysDailies); MAX_DAILIES_A_DAY gone; THE TRIPLE renamed THE SWEEP (same id + emblem: every daily on today's list); PERFECT WEEK's counter
  (dl.pw); a small DAILY XP (15 a daily, capped at one per daily on the list). A fake 3rd + 4th daily join everything with no other change (tests).
- THE 4 AM PICKER: every live daily's day fixed + stored once on the day's first start (THE PASSWORD's pair, COAST CLEAR's board); THE FROZEN
  SCHEDULE (dsched/password — extended, reconciled on a list edit, never reshuffled; database-only).
- ANTI-CHEAT: THE THROWAWAY GATE (a result counts only for a profile made before that day's 4 am Eastern — the score, the streak + the XP as usual,
  never the band, YOUR TABLE or a reward; `countsFrom` for DM2's line), 20 new profiles a day per IP, 400 daily calls / 10 min a player.
- THE ROOM WINS: a COAST CLEAR pause only while the player's room really started a game; `room` = which players of a room are mid-daily (uids only).
- THE SHARED KIT: js/daily/ clock · judge · end · share (+ sfx · run-day) — THE PASSWORD + COAST CLEAR on it, their E2Es unchanged.
- THE GO-LIVE SWITCH (progress/dailies — /admin dailyState · dailySwitch · dailyFresh, owner-only, audited; any time — OFF).
- ADD-ON (Ben: ON while the repo is public): THE DAILY SECRET (dsecret — the days' own key, never the pepper) + THE RESEED (`node scripts/dailies-reseed.mjs`,
  --dry-run, --force: a new key from the next 4 am; today + the past untouched); a test fails on any committed schedule / stored day / secret. No rules change.

## CITY FIXES + HOLD'EM (Nov 8, 2026, evening — docs/harbor/passes/city-fixes.md)
- THE TAP WATCH (js/ui/tapwatch.js, always on): a pointerdown + up on a control with no click in 350 ms → a LOST TAP report (/admin, its own
  buckets, kept per kind; what replaced / covered / moved it, the delays, the page's work) + THE RESCUE (the click given once — iOS drops a
  click on a node replaced under the finger). The causes fixed at the shared layer: THE SCREEN AT REST swallowed a tap on the still-visible
  fading dock + went to rest under the radio / CUSTOMIZE / a full card (two phases now, never under a layer); the radio desk, the guest list's
  LOCK THE DOOR, ADD FRIEND, CUSTOMIZE's grid + the dock's DAILY slot re-rendered under a finger (afterTap + rebuilt only on a change); a
  closing sheet's scrim caught taps; three stray :hover rules. e2e-taps: Chromium 22/22, WebKit 20/20, 0 lost.
- THE HOLD'EM BILLBOARD: design B painted in code (the lettering as paths from Alfa Slab One + Poppins, OFL), COMING SOON white + bigger (the
  owner), the roof board's BASE POSTER (the messages still interrupt; the billposter pastes it once, then stays home), /admin → THE BILLBOARD
  (on / off, COMING SOON / NOW OPEN) through the cached live feed, &force=billboard-holdem. The roof board ~15 % bigger (the owner's add-on —
  one number, anchored bottom-right; the frame keeps its feet on the roof).
- THE WEEKLY GOAL: one quiet line once the server paid it; solo matches no longer fill its bar (they never pay it — the owner's 8 / 8 unpaid);
  paid exactly once (tests/goal-paid.test.mjs). SHARE TODAY: NEONSPEAKEASY.COM as the foot's headline.
- THE CARRY-OVERS: the guest list holds the city (roomperf green); the black helicopter's 24 views + an exact cross-fade + an eased heading
  (2° a frame, 60 fps); two owner messages a second apart never blip the board; LOAD WEATHER (the board keeps its revealed content through the
  load window) — green locally.

## FRIENDS C — THE CITY FIXES (Nov 8, 2026)
- THE RADIO: a fired one-shot plays ONCE (the played record kept for the tab — a city rebuilt mid-window never begins it again); YOUR QUEUE ·
  THE WEEK · the timeline; the crew radio's header fits at 390.
- THE INTERCOM IN SYNC: EVERYONE stamped 50 s ahead on the server clock; each phone schedules it on its audio clock for that moment (a late
  phone joins mid-way, never from the top); two pages 0 ms apart.
- THE SKY UNDER WEATHER: the flyby / air show / missing man drawn after the clouds, the storm deck + the far fog veil (the clouds thin under
  them); skywriting in front of fog; the moment × weather grid.
- THE BLACK HELICOPTER: the patrol's CC0 model baked all black + a cold rim, its rotor's blurred spin frames; the medium tier's night pass (the
  same times), a radio jack + &force=blackhelo; nav lights, strobe, beacon, the searchlight's sweep + glint, reflections; a synthesized thump.
- THE SLOW-3G START: each playable cartridge's whole module graph preloaded at once (generated list), the lobby wires it — Slow 3G guest 50.6 →
  5.0 s after the start with a lobby.
- THE CLOUD REDS: the spiders (a trip record), RETURN (a 4-s window), LOAD WEATHER (the board synced before the reveal), the display rule on the
  lobby speed checks, the radio desk + word towers' waits. Left: THE ROOM's OWN COST (the guest list's strips +7 ms at 4×). No rules change.

## FRIENDS B — FACE ID / PASSKEY SIGN-IN + THE PODIUM, PROFILE + SHELL FIXES (Nov 8, 2026)
- FACE ID / PASSKEYS: ADD FACE ID SIGN-IN on ACCOUNT; SIGN IN WITH FACE ID on BRING YOUR CARD + RESTORE YOUR ACCOUNT → the card, like a restore key
  (WebAuthn on api/profile.js through one server-side library; server-only nodes; user verification required; one-time challenges; the counter;
  the restore key's limit; several passkeys, each removable). The restore key unchanged.
- THE PODIUM: Grok's podium sounds + the xylophone winner sting (credits, a cache bust); OWN_VICTORY_SOUND (OVERCLOCK — one winner sound); the
  victory music only once the podium frame is up; ACCENT (OVERCLOCK's orange frame); the XP box one button (reasons wrap); the score under each slim
  card; the results list from 4th.
- THE CARDS + THE SHELL: THE TIER GEM = ONE SHAPE; no step on any plate (the slim dev line DEV); a 150 ms screen fade instead of the glitch; the dock
  lit by day; og.png 1 MB → og.jpg 268 KB; NIGHT · LOCKED without the Always-night switch; game toasts under the header; cartridge.md's daily line.

## FRIENDS A — THE FRIENDS LIST, INVITES THAT WAIT, THE CREW INTERCOM, THE KEY IN THE PHONE'S PASSWORDS (Nov 8, 2026)
- THE FRIENDS CORE: pfr/{pid} (server-written, owner-read — a rules change), one pure step for add / accept / decline / cancel / remove / block /
  unblock, the caps (100 friends, 20 out, 50 in) + rate limits, RECENTLY PLAYED WITH from verified matches.
- THE FRIENDS SCREENS: the profile card's FRIENDS section, the badge on YOU, ADD FRIEND on the room's player card, the podium + THE BOARD's ⋯, the
  green dot on a friend in the room, the INVITE sheet's FRIENDS row.
- INVITES THAT WAIT: a push (INVITE NOTIFICATIONS) + the card on the next open, 30 min or until the room closes; the push link knocks by itself.
- YOUR TABLE's data: `today` reads the friends list (≤ 12). THE CREW INTERCOM behind the owner's switch. SAVE TO PASSWORDS + autofilling restore.

## THE CARD PASS — SEVEN GIFTS, THE GIFT QUEUE, THE LONG-NAME STANDARD (Nov 7, 2026)
- THE GIFT QUEUE: every gift waits in a line on the server; the reveal plays one card at a time ("GIFT 2 OF 5"), seen as each closes, a refresh
  resumes; the old single slot migrates. B1: an empty solo run (nothing answered, 0 points) pays nothing. B3: QUICK · SOLO / STANDARD · SOLO on
  THE BOARD. B8: the /api-down solo run proven.
- Seven 1-of-1 gift cards, each with its own strip + motion on the shared engine (FX plates as light with alpha; the blinds, the siren, the
  terminal typing, the speed lines, the river, the marker, ripples + jiggles); THE LAB 194–207.
- THE HORSESHOE's real neon art. THE SLIM-CARD LONG-NAME STANDARD: every strip with a hero caps its plate there, nine strips moved right,
  harbor `stripfit` (NAME_MAX); a Safari bug that let a long name run over a gift card's face fixed. No rules change.


## DFIX2 — THE DAILIES FIX PASS (Nov 8, 2026) — docs/progression.md "DFIX2", docs/games/review-dailies-2.md
FABLE REVIEW #2's fix pass, with the owner's answers to its five questions (docs/games/plan.md DFIX2 — "go with all of his recommendations"). The MUST FIX: a
run that crossed 4 am wiped the other day's counters when it finished — `dailyStep` now keeps each day's own (`dl.days`, the two newest), PERFECT WEEK's run
bridges a sweep that lands out of order. The SHOULD FIXes: PENTHOUSE decided at THE DAY'S CLOSE (`api/_lib/daily-close.js` — lazy, once, against the final
counting finishers, ties at the cutoff all win; never at finish time); `pickDay` reads THE DAILY SECRET afresh for a new day (a reseed in the last minute before
4 am can't hand a warm instance's old key to the new day); THE 4 AM TURN on the title + an open DAILY screen (a timer + the countdown's zero → a fresh `today`,
no reload); THE RESUME CHIP only while its run is resumable; the host's MID-DAILY line from each phone's own flag on its player node (`dy` — a rules change,
re-published by the owner; the 20 s poll gone); `today` says RESUME for yesterday's unfinished run; THE ROOM WINS needs 2+ players; a cold day's first start →
503 busy; the room banner on one line at 390. SLIM CARDS ON SCORES: YOUR TABLE's finishers as their equipped slim cards through the results lists' own code
(`ui/strip-board.js`'s `stripKit` / `stripFor` / `stripFx`), the rank left, the score under at the right end, YOU a drawn frame, STILL TO PLAY one line, the top 5 +
you + SHOW ALL n, both looks, 60 fps at 4× CPU with two full panels — the owner's standing decision: SLIM CARDS EVERYWHERE A PLAYER LIST SHOWS. The dailies
stay OFF until the owner flips the switch.

## THE DAILY MODULE — DM2: THE SCREENS (Nov 8, 2026) — docs/progression.md "THE DAILY MODULE — DM2"
- Step 0: the owner's decisions in docs/games/plan.md (PERFECT WEEK 7 in a row, the +10 sweep bonus, PENTHOUSE's rule + THE DIAL, ALL TIME hidden,
  counts-from-tomorrow, THE PRACTICE HARBOR, the DAILY dock button) + the ADD-ON (THE RESEED server-side).
- Group 1: THE FLANK's DAILY (left-most, a drawn ticket; hidden off; WAITING + count / ALL DONE + check; 4 icons fit at 390).
- Group 2: THE DAILY SCREEN (overlays driven by state.daily; TODAY + SCORES; a run = the cartridge's own view, its judge wrapped); `today` answered
  without a profile + better · hook · started · stand · lessons · countsFrom; the friends card's YOUR TABLE; both looks; previews.
- Group 3: the +10 SWEEP bonus, PERFECT WEEK (dl.sr — 7 in a row; card-perfect-week, Grok's fan + js/fx/dm-cards.js), PENTHOUSE's exact rule
  (isPenthouse) + its new face THE DIAL (drawn in code — js/fx/ph-dial.js; card-penthouse v2 in THE LAB).
- Group 4: THE ROOM WINS on screen (the banner, the held run + COAST CLEAR paused, RESUME YOUR DAILY, the host's MID-DAILY line, the ☰ row).
- Group 5: COAST CLEAR's PRACTICE HARBOR (5 × 5, three steps, YOU'RE READY, SKIP; seen once per player — pstats/{pid}/ls).
- ADD-ON: /admin → THE DAILIES (THE GO-LIVE SWITCH button + RESEED · PREVIEW → RESEED NOW — api/admin.js dailyReseed, audited).
- Proof: tests/daily-screens.test.mjs, daily.test.mjs (the rewards), daily-module.test.mjs (+ the admin reseed + today's fields), e2e-daily.mjs (36).

## DFIX3 — THE DAILIES' FIRST-PLAY FIXES (Nov 8, 2026) — docs/progression.md "DFIX3", docs/coastclear.md "The dig path + its timings", docs/audio.md "THE FADE ON LEAVING"
The dailies went live (Nov 8); Ben's first plays on his iPhone + two /admin fixes + his add-ons (docs/games/plan.md DFIX3).
- Group 1 — THE DIG LAG: measured live (functions in iad1, the edge cle1, the database in Iowa; a dig = six database waits); the region pinned to cle1, the
  budget off the path (in memory, written behind), the pid memo, the record held in the SDK's cache → one transaction attempt, COALESCED MOVES (`moves`),
  lazy finish imports, Server-Timing + the `&debug=1` tap log. Emulators: p50 14 ms, tx attempts 1; six taps on a 150 ms line = 2 calls.
- Group 2 — THE ONE-TIME HINT (the practice harbor cut): one line under the board on the first COAST CLEAR, gone on the first number, seen per player.
- Group 3 — /admin: ‹ BACK TO THE CITY; THE DAILIES' STATS (started / finished, today + 7 days) + TODAY'S PLAYERS with ADD FRIEND (the existing flow).
- Group 4 — TODAY centred (auto margins; scrolls from the top when taller).
- Group 5 — THE PREMIUM TICKET: the CC0 paper grain (ambientCG Paper001), the punched stub, the serial Nº MMDD, the drawn ADMITTED stamp + its stamp-down,
  the lift, night's neon edge + foil (paused while scrolling); 60 fps at 4× CPU.
- Group 6 — THE SHARE IMAGE from the ticket (the date, the sign, the meter, big tickets, the streak flame, the foot; 1–6 dailies; no spoilers).
- Group 7 — Ben's add-ons: YOUR FRAME hugs the strip, the foot hint once, a table of one = the card alone, the day look's music button; THE FADE ON LEAVING
  in the shared audio engine (one master gain, a ramp on the audio clock, then the suspend; back = a ramp up; the freeze event; the direct <audio> paused
  at the fade's start) with an E2E of the order.
- Proof: unit 1380, the /api suites, e2e-coastclear 38, e2e-daily, e2e-password, smoke, the harbor groups touched.

## THE BTC CARD (Nov 8–9, 2026, late night — docs/harbor/passes/btc-card.md)
- The ₿ balloon card (`card-sg-btc`, legendary) rebuilt on Grok's master (the approved mock): its own strip band (the ₿ + the coins), the full card
  in the standard layout (the plate off the balloon). THE FLARE: the burner fires in bursts a few seconds apart and the whole envelope lights up
  from inside, the ₿ blazes, a bloom, the flame on the real burner, the water catching it; a gold BLOCK RING every 10 s; the coins rise + spin; the
  balloon sways (a cut-out over the clean base); a sheen across the ₿; the reveal (the balloon rises in + a big first burn). LAB v2 (CHANGED).
- The unlock unchanged, proved on the emulators (a ₿ balloon tap grants it once; no ₿ balloon up → nothing). 60 fps with the full card + a strip.

## BOARD 2.0 A (Nov 9, 2026, small hours — docs/harbor/passes/board-2a.md)
- THE OVERALL BOARD `xp`: THIS WEEK = the XP earned since Monday 00:00 ET (pstats.xw — every XP payment goes through core/progress.js#payXp), ALL
  TIME = the total XP; written in the same update as the XP; the BACK-FILL rebuilds this week from the match records + the daily runs.
- DAILY POINTS (core/daily-points.js): THE PASSWORD both doors 100 … 60, one door 55 … 25, locked out 10; COAST CLEAR cleared 100 … 40 (a log
  scale from the human-paced sim), caught 10 … 30. Boards `daily` + `daily-password` + `daily-coastclear`: THIS WEEK the sum, ALL TIME the
  average a day from 10 days ('span' — a skipped day counts 0). 40 bots × 2 weeks = the hand-computed order.
- The rows carry the slim card's display ids; THE PLAYER PAGE's data (`player` — the full card, the rank line, the flame, the TOP 3 RAREST
  achievements WITH their names: the owner's approved exception); YOUR TABLE's points (`/api/daily points`).
- Group 0: a 12-letter name on one line on the full cards (13 px floor), THE BTC CARD's sighting line back, the warm column in its rise-in gone
  (baked in the clean base — subtracted at build), THE FAST REVEAL (a reveal in the page's first 900 ms left the city at opacity 0 — the WORD
  TOWERS flake's cause), THE MONDAY BLADE (the city re-baked its blade in view on a Monday load — LOAD WEATHER's Monday red).

## PD-2 — PRISM DROP: BATTLE MADE SIMPLE + SURVIVAL + SOLO (Nov 9, 2026 — docs/harbor/passes/pd-2.md; the plan: docs/games/plan.md "PD-2")
- AUTO-TARGET: `logic.js#autoTarget` — the most recent attacker still alive, else a random opponent kept while valid; the target modes + their
  setting gone.
- THE RISING GHOST ROWS: `incoming.js` (PURE bands from the engine's own queue) + the look's hook `board.js#LOOKS.glass.incoming` — hatched
  see-through ghosts over the bottom rows (an occupied cell only tinted), rising as the delay runs out, solid when the engine lands them; a cancel
  shatters them on the board; "INCOMING 3 · EVE"; SURVIVAL / sudden-death rows rise the same way. The red bar gone.
- THE CALLOUTS (the kit's announcer, `fit`): one per moment — PERFECT CLEAR · BACK-TO-BACK · TWIST +2 · BLOCKED! · +4 → DANA · KO → EVE; the
  one-time tip "Clear lines to attack your friends."
- KO card → Call the Winner (the kit's countdown `ring`) → SPECTATE (two leaders big, the one in danger outlined, DUEL SOON, the field on one line;
  names → THE PLAYER PAGE only there).
- SURVIVAL (seeded rows 10 s → 4 s, last one standing, no KO credit; counts as PRISM DROP wins) + SOLO (`SOLO: true`: SCORE RUSH + SURVIVAL;
  BATTLE needs 2 — a per-choice `when()` in the options sheet). The results record `ko` / `pc` / `dz` / `t` for PD-5's cards.
- 60 fps at every tier at 3× (4× CPU): 2.1 ms CPU a frame, 2.3–2.5 with six ghost rows. No rules change.

## PD-1 — PRISM DROP: LAYOUT + CONTROLS (Nov 9, 2026 — docs/harbor/passes/pd-1.md; the plan: docs/games/plan.md "PRISM DROP — THE REWORK PLAN")
- GROUP 0 — THE BOARD's TOP: the gold emblem / LV button gone (☰ · ‹ · the music), the title on its own row with air, four equal tabs, NO DOUBLE
  "YOU" (the pinned row only while your card is off screen), an opted-out friend shows no XP this week (`wx: null`), THE PLAYER PAGE opaque.
- view.js split: `layout.js` (PURE sizes — tests/prism-layout.test.mjs), `rail.js`, `victory.js` (the podium body).
- THE MAX BOARD: [12][board][8][rail 34][12] centred under the corner row with the real safe areas; 32.3 / 33.3 / 36.3 pt at 390 / 402 / 430,
  snapped to device pixels, the board at the full 3× (tiers 2× / 1.5×); THE TOP LINE between ☰ + the music; HOLD + NEXT (3 pieces) inside the
  board's top corners, fading under a piece; THE SLIM RAIL (colour, initial, stack fill, KO, the hit flash; a duel tile shows the board).
- THE SLAM BUTTON: a glossy red push button (chrome bezel, red dome, gloss) with a real press + a release flash; LEFT mirrors rail + SLAM; THE
  BUTTONS scheme's smaller board. The gestures unchanged.
- THE CONSOLE'S PODIUM: `finalScene` (the winning board frozen + one line, the top 3 as slim cards → THE PLAYER PAGE), `ACCENT #8fd8ff`, the
  console's sting; the BATTLE REPORT table gone. `preload()` = the first song's analysis (~5 KB).
- prism-preview.html mounts the REAL view; prism-shots.mjs shoots every state at 390 / 402 / 430 with real safe areas. 60 fps at every tier at
  3× (4× CPU), 1.7 ms CPU a frame — the same as before.

## BOARD 2.0 B (Nov 9, 2026 — docs/harbor/passes/board-2b.md)
- THE MOCK first (board2-preview.html — the real strips + full card): OK'd; the brown bar hall → BLACK VELVET + GOLD DECO (the owner's pick of three).
- THE BOARD: tabs XP · DAILIES · OVERCLOCK · PRISM DROP (opens on XP, THIS WEEK); rows = slim cards (rank left, score under, ⋯ REPORT, YOU framed +
  pinned with the exact rank / the 10-day line); the top 10 + SHOW ALL; A FRESH WEEK designed; the title's preview's top three as slim cards.
  Scrolling 100 cards: 58.9 fps at 4× CPU.
- SCORES: TODAY'S SCORES · ALL TIME (YOUR TABLE's averages + EVERYONE's top 3 → THE BOARD). YOU → FRIENDS: slim cards, in your room first, then by
  this week's XP (the friends answer's `wx`).
- THE PLAYER PAGE (profile/player-page.js): a full sheet over the paused city — the card, LV + rank + flame, the 3 rarest achievements, INVITE / the
  friend button, ⋯; limited → name + emblem; from a board row, a friend, a name tag, the podium.
- THE LONG-NAME FIX: the full cards' art set right (THE CARD PASS's strip zoom had shrunk it on the full cards) + the maps = the CSS (effects aligned
  again); MAXIMILIANOS on one line on PENTHOUSE, SAFECRACKER, GHOST RUN, PERFECT WEEK.
- THE ADD-ON: SHARE TODAY = one card (one header, a section per finished daily from its own share.js pieces — the own cards pixel-identical — one
  foot); the data from the server's record (`today { share }`, spoiler-free).

## PD-3 — PRISM DROP: THE NIGHT LOOK (Nov 9, 2026 — docs/harbor/passes/pd-3.md; the plan: docs/games/plan.md "PD-3")
- **THE NEON TUBES** (board.js#neonSprite + LOOKS.neon): solid dark cores, a crisp hot edge tube in the piece's colour with a near-white core line, the
  static glow baked (a ring sprite under the stack), three variants per colour; the landing ghost an unlit tube, junk a grey tube; HOLD / NEXT, the duel
  tile, spectating + the podium's board draw the same. THE GAME LOOK picks it live: day = the glass placeholder (until PD-4), night = neon.
- **THE PALETTES** (neon.js, pure + tests/prism-neon.test.mjs): every piece keeps its colour family in every world (±15° of its JEWEL hue, every pair
  ≥ ΔE 18); a world shifts the shade + the glow + the frame / well / sparks (sunset warmer, crystal icier); yellow + orange barely move.
- **THE CALMER WORLD** (worlds.js uCalm + uBoard): the world ~50 % behind the board only (its hue kept, the brights compressed), vivid at the top + edges.
- **THE LIGHT ENGINE** (light.js + neonfx.js): one low-res WebGL canvas above the board — pure added light (premultiplied, a = max(rgb)), a bright-pass +
  dual-filter GPU bloom; the spill, the landing pulse, SLAM's trail + impact sparks, the clears' race along the rows + the burst (sparks + shards; 4
  LINES' flash; the combo's frame); Reduced effects tones it right down. The whole-board bloom was MEASURED out (prism-upload-cost.mjs).
- **FOUR TIERS** (tiers.js): the light, the spill + the particles step down first; the board's 3× only at the last step. 60 fps (p95 16.8 ms) at every
  tier at rest + in the heavy moment (4× CPU); CPU 3.5 / 5.7 ms a frame at the top tier (rest / heavy); A/B vs PD-2: 2.7 vs 2.2 ms.
- **Group 0 — WHO GETS LISTED** (the owner's add-on): the public boards list a profile from its 3rd COUNTED PLAY (a room match of 2+ or a counted daily
  finish — THE THROWAWAY GATE; never a solo run): pstats.cp (core/progress.js#countedPlays / boardHidden), a daily that crosses the floor puts every board
  up, the back-fill re-counts from the records + rewrites every row; THE BOARD's pinned row "N MORE PLAYS". tests/listing.test.mjs.

## PD-4 — PRISM DROP: THE DAY LOOK (Nov 9, 2026 — docs/harbor/passes/pd-4.md; the plan: docs/games/plan.md "PD-4")
- **THE CRAYONS** (crayon.js, pure + tests/prism-crayon.test.mjs): the night's colour families in crayon shades (±15° of JEWEL, pairs ≥ ΔE 18) + each
  one's darker outline; every crayon checked against every paper (fill ≥ ΔE 25, outline ≥ 3:1; the ink ≥ 4.5:1).
- **THE BLOCKS** (crayon-art.js — pre-drawn once, six variants a colour): waxy strokes, the wax at the edges, the paper's tooth, a wobbly two-pass outline,
  a broken sheen; the pencil ghost, the grey drain, the pencil-sketch incoming cell, the crumbs, the scribble, the star burst, the marks; warmed in
  ≤ 4 ms slices (the board's size + HOLD / NEXT's) so a live switch never waits. `prism-crayon-sheet.html` shows them all on each paper.
- **THE PAPERS** (assets/prism/paper — CC0: OpenGameArt's "CC0 PBR Paper Textures" + ambientCG Paper001 / Paper002; scripts/build-prism-paper.py): notepad ·
  graph · construction · coloring page, the rulings drawn in code; THE HOST DEALS ONE PER MATCH (`game.pp` — crayon.js#pickPaper: a rotation, never twice
  in a row; THE NIGHT'S MEMORY `meta/used/prism/pp<k>-<i>`; no rules change).
- **THE PAGE** (page.js): the paper + its rulings + the song's WORLD DOODLE (sunset, city, crystal, nebula, aurora — drawn once a song) + the board's well
  wash + its pencil frame, redrawn only on a change; the WebGL world + the light layer off by day. The panels go paper (css/prism.css "PD-4").
- **THE MOMENTS** (crayonfx.js on the board's canvas): the boing, the scribble + crumbs, the star burst behind the stack, SLAM's speed lines + ticks, the
  pencil-sketch incoming rows + eraser crumbs, the finale's crayon crumbs (fx.js `crayon`); Reduced effects = no motion.
- **THE LETTERING**: Permanent Marker (Font Diner — Apache 2.0, not the OFL the plan expected), self-hosted, loaded only by day (page.js#warmDay); the
  callouts masked with the crayon's tooth + a paper edge.
- Speed (390 @3, 4× CPU): 60 fps at every tier, rest + heavy; CPU 2.0 / 4.8 ms at the top tier (night 3.5 / 5.7); a live switch's longest frame 17 ms.
- **Group 0 — SHARE TODAY's ONE CARD, BALANCED** (the owner's add-on): the sections use the full height, the header ~1.4×, THE PASSWORD centred with its
  two grids side by side (+40 %, a door over each — no names), COAST CLEAR's result + time a centred pair + 2× searchlights; each daily's own card
  pixel-identical (share-same 18 / 18).

## PD-5A — PRISM DROP: THE SOUND (Nov 9, 2026 — docs/harbor/passes/pd-5a.md; the plan: docs/games/plan.md "PD-5 SPLIT + PD-5A")
- **THE BEAT FIX — THE HEARD BEAT** (games/prism/sync.js PURE + audio.js#createHeardBeat; tests/prism-sound.test.mjs): every beat-timed visual + the
  countdown + the musical SFX read ONE clock — the song as heard (the sounding voice's origin − SPEAKER DELAY − an unreported iPhone speaker's 20 ms
  − the measured lead); the SFX schedule on the song's own clock (a SPEAKER DELAY no longer puts every clear late). THE MEASURED LEAD = the city's
  listener (150 Hz low-pass, time-domain RMS) + its estimator, bounded to ±60 ms: kicks off the beats → the grid alone. `&beat=1` on prism-preview.
- **QUICK START** (synced-songs.js `quick`): streamed, the first 12 / 30 / 75 s decoded from byte 0 as they arrive (the same samples as the whole
  decode — all 10 files, difference 0), swapped on one sample; audible at GO on Slow 3G (e2e).
- **THE DAY SET** (scripts/build-prism.py --day): prismd1–5 — Roof Tops 79.992 · Summer Felt Longer Then 79.997 · The Last Long Day 83.000 · Feeling
  Human Again 79.010 · c2-day8 (from the original) 109.999 BPM; −14.4 LUFS each, ≤ −1.2 dBTP; cue-ins 2.96 / 2.23 / 0 / 35.7 / 0 s; hand-set worlds.
- **THE HOST's SET** (logic.js#dealSongs / matchTiming): game.set from the host's resolved look; each set its own shuffle (DAY in the night's memory
  `meta/used/prism/dn<N>` — no rules change); day slots end on the last strong beat (the crossfade from there). RUSH_MAX_S 240 → 241.

## LOAD FIX 2 — THE CITY LOADS FAST AGAIN + THE CLOUDS NEVER SNAP (Nov 9, 2026, evening — docs/harbor/passes/load-fix-2.md)
- **Measured** (boot-time.mjs — THE BOOT CLOCK, new; Nov 6's commit in a worktree beside today's): nothing grew since THE LOAD FIX (3.45 s
  both in Chromium, 8.9 s at 4× + a Wi-Fi line) — the cost was structural: the ~22-deep import waterfall with every file revalidated on
  every load, the station's whole song (2.6 MB) fetched + decoded before any tap, THE LOOK TRAP (the reveal held until the page was 2.5 s
  old), the bake + the clouds' first set fed a few ms a hidden frame.
- **THE BOOT, FASTER** (no look change — pixdiff: the city 0): THE BOOT PRELOAD (scripts/build-boot-preload.mjs → index.html, GENERATED; 297
  modules asked for at once once the core sheets are in), the station's song at the first tap (party-music.js), the preview panel
  preloaded + started in the hidden frames, `lookAt = 0` forces the read, bigger slices while the frames are hidden. Chromium 3.45 → 1.32 s cold (1.03 warm),
  WebKit 2.70–2.80 → 2.20–2.23 s, 4× + wifi 8.90 → 8.48 s; the bytes before the reveal 5.3 → 2.6 MB.
- **THE CLOUDS, NEVER A SNAP** (sky-snap.mjs — new; the owner's "snapped, then faded to a different cloud" = a second re-plan inside a
  blend freeing the set still fading out, + a late reveal's clouds fading in over 1.6 s, + the clock's offset moving every cloud): no set
  on screen is ever freed after the reveal (a new field waits for the blend; an unbaked incoming set is replaced while the old one shows),
  every set after the reveal blends over 6 s, any new weather answer blends the sky + the bake, a clock jump is taken out of the clouds'
  time. BEFORE: `twice` a CUT, `clock` 213 pt; AFTER: 0 snaps (1× + 4×).
- **THE GUARDS**: THE BOOT BUDGET (tests/integration/boot-budget.json — 310 modules / 6500 KB static; 360 requests / 2900 KB on the wire +
  no audio before the reveal in the harbor load group; raising it = a decision a pass names) + THE SKY AFTER THE REVEAL (the load group).

## PD-5B — PRISM DROP: THE THREE CARDS + THE FINAL POLISH (Nov 9, 2026 — docs/harbor/passes/pd-5b.md; the plan: docs/games/plan.md "PD-5B")
- THE AWARDS: `match-report.js#prismExtra` — `firstko` / `pc` / `comeback` from the room's own record (each checked against it); the achievements
  first-ko / perfect-clear / comeback → the cards (server catalog); COMEBACK never raises COMEBACK KID (`noteMatch` skips PRISM's `comeback`).
- THE ART: `js/fx/pd-cards.js` + `pd-specs.js` (drawn in code, the night neon, the shared surface), THE LAB n 211–216 (NEW), the hero boxes, the frames,
  the material = the baked still frame (`scripts/build-pd-cards.mjs`); four refine rounds beside REDLINE + PHOTO FINISH.
- THE POLISH: THE BURST BEFORE THE COLLAPSE (`neonfx.js#preClear` + `board.js#holdClear`), TAP FOR SOUND in every preview state that plays the song (the
  day set −14.4 LUFS each through one gain), THE HOLIDAY HOOK (`holiday.js` — empty). No rules change.

## PFIX-A — PRISM DROP: THE PLAY-BREAKING FIXES (Nov 10, 2026 — docs/harbor/passes/pfix-a.md; the review: docs/games/review-prism-1.md; the decisions: docs/games/plan.md "PFIX-A")
- THE LOCK (finding 1 + A): `engine.js` — every move / turn after the first touch-down spends a reset (`touched`), the lowest CELL counts (not the
  box's origin), spent → the next touch-down locks at once. The 320-case matrix: 258 never locked → all within 7.1 s.
- AWAY (finding 2 + E): `director.js` — a board silent ≥ 30 s in play is out (`away`), credited to nobody; the KO card says AWAY; the save on
  hidden / pagehide; a board the director put out stops.
- THE TEARDOWN (finding 3 + optional 18): `ui/fit.js`'s late-font list weak (a fit lives as long as its element); PRISM's `unmount()` destroys
  everything + zeroes its canvases; ONE reverb a page. `e2e-prism-leak.mjs`: canvas +16 MB / nodes +335 / listeners +16.5 / a reverb a match → flat.
- THE DOUBLE KO (finding 4 + B): `director.js#outOrder` — the one out last wins (tie: more rows sent, then the earlier joiner).
- A REFRESH NEVER ATTACKS TWICE (finding 5): the attack saved in its frame, its key `{uid}-{piece}` (create-only — the current rules), the
  receiver by `at` + the save's mark, the pending rows keep their rise. The rest of finding 7 → PFIX-B (rules).
- AUTO-TARGET FORGETS (D): 20 s (`TARGET_MEMORY_MS`), a grudge target → the random pick. 8 × 400 attacks: biggest share 1.89 → 1.37 × even.
- THE NIGHT GAIN: `build-prism.py --night-gain` (ebur128) → prism1 −5.7 · prism2 −1.9 · prism3 0 · prism4 −5.5 · prism5 −6.8 dB at playback
  (`synced-songs.js#levelOf`, per voice); the files untouched. No rules change.

## PFIX-B — PRISM DROP: ANTI-CHEAT RULES + THE SHOULD-FIXES + THE POLISH (Nov 10, 2026 — docs/harbor/passes/pfix-b.md; the review: docs/games/review-prism-1.md; the decisions: docs/games/plan.md "PFIX-B")
- THE RULES (findings 6 + 7 — RE-PUBLISH): `prism/{m}/{uid}` written only in play (+ GO − 2 s, + SCORE RUSH's end ≤ 4 s), frozen once out, `at` = now,
  `sv` closed + bounded (counts ≤ pieces ≤ 20 a second of play), the stats bounded by the play clock, a quad best needs 4 lines; `prismq` keyed
  `{uid}-{piece}` (one a piece), `at` = now, never at / from a board that's out. The view writes only inside that window (`logic.js#boardWritable`)
  and caps its queue at 40 rows.
- THE KO CREDIT (`logic.js#creditedBy` — the queues mirrored as a live path): only with the sender's attack in the victim's queue in the last 20 s.
- THE AWARD FLAGS (`match-report.js#prismExtra`): quad ≥ 4 lines, perfect clear ≥ 2 lines each + enough pieces (`pn` in the results), ≥ 15 s played.
- THE SCORE RUSH BOUND (finding 9): `scripts/sim-prism-rush.mjs` → 3 × the fitted best run (3.2–4.6 × each song's best; the longest ≈ 2.2 M, was ≈ 222 M).
- THE GHOST ROWS (8 + 13 + 14), THE DAY TIERS (10 — `tiers.js#stepTier`, 3 → 0 by day), the hold ended by a lock (11), the playlist at start (12),
  SURVIVAL's time on the podium (15), no blank header (16), the day art warmed after GO (17 — the first switch 3–4 slow frames → 2), the test tools (22).

## HE4 — HOLD'EM: THE TABLE SCREEN B (Nov 10, 2026 — docs/holdem.md "THE MOTION" … "THE END SCREEN"; the decisions: docs/games/plan.md "HE4")
- Group 0 — BEN'S PREVIEW FIXES: `layout.js` — the board by the player count (heads-up centred between the opponent and your buttons, up to 64 pt cards as the
  felt allows; 3–4 players raised; 5–8 HE3's place), the side rows in px from just under the top seat to just above the pot line (96 pt apart at 6–8 — HE3 80),
  the top seat's tag left of its plate, the side pots stacked above the main pot, the felt print more visible; `blocks()` = every piece's rectangle — the phone
  test checks no overlaps at 375 / 390 / 402 / 430 + an SE height, 2–8 players.
- Groups 1 + 2 — THE MOTION + THE SHOWDOWN: `motion-plan.js` (PURE: `freshEvents`, `schedule`, `awardOrder`, `awardLine`, `winLine`, `holdsOf`, `drawnSeats`,
  `winningCards`) + `motion.js` (WAAPI ghosts + 3D flips, the roll-ups as holds); the pot line = the chips collected; the winning five lifted + gold edge, the
  rest dimmed, the gold winning-hand line; your turn's row rises in once; tests/holdem-motion.test.mjs (a whole match through the real dealer: every run plans,
  every showdown inside its pause, a refresh mid-award replays nothing).
- Groups 3–5 — the KO card → SPECTATING, a busted seat's OUT + fade + the re-spread at the next deal; CASH's LEAVE TABLE + its confirm; `final.js` — THE LEDGER
  (slim cards, BOUGHT IN · FINAL · NET, hands played + the biggest pot) + the tournament's END SCREEN (the winner in gold, every place, BIGGEST POT · MOST KOs —
  `logic.js#finalSummaryOf` → `game.sum`); `ui/final.js`: a body with every place says `podium = 'all'`.
- Group 6 — the preview's new states (headsup · raised · split · sidepots · levelup · ko · spectate · out · leave · ledger · final; four of them play their last
  step live) + THE MOTION DEMO `&play=1` (`fake-firebase.js#__fakePush`); ADD-ON (Ben): every fake player wears a real approved card (+ emblem, glow, level);
  three refine rounds at 390 / 402 / 430 / 1440 (your hand's name waits for your flip; SPECTATING bigger; the frame's confetti + flash off for HOLD'EM);
  e2e-holdem.mjs: FAST + the KO card / SPECTATING / the end screen (14/14), FULL + a refresh mid-award, 60 fps at 4× CPU in the busiest moment (p50 16.7 ms),
  LEAVE → the ledger (25/25).
- Group 7 — THE MUSIC WARM-UP, SMALLER (the city chat): one ~14 s slice (a 4 KB head + one bounded Range request) instead of whole songs, ≤ 1 MB a visit with
  no tap; the tap's player starts from the slice and swaps to the whole song on one sample. NO TAP 60 s 6,234 → 860 KB; tap → music median 83 → 73 ms.
- ADD-ONS (Ben + the city chat): SHOWN HANDS READ (two 30 pt cards side by side, no overlap), THE WINNINGS a gold +n inside the plate, THE AWARD BOX under the
  board at a hand's end (never across a seat), THE FELT PRINT in Chakra Petch (reads SPEAKEASY) — shot at 375 / 390 / 430 × 4 / 6 / 8 players; THE WARM-UP part 2
  (never with the music off / muted: 0 KB).
- THE CLOUD: run 1 (f9711d86) tests ✅, harbor ❌ ONE check — windows' THE TOAST WALKS IN (the biggest depth step 0.067 vs 0.06 on the 2-core runner; 0.025
  locally, no file of this pass near it); run 2 (c989919e, the add-ons) **tests ✅ + harbor ✅** (every job). The servers stopped; Ben's :5190 preview left running.
- No rules change; still 8 functions; HOLD'EM still `playable: false`.

## HE3 — HOLD'EM: THE TABLE SCREEN A (Nov 10, 2026 — docs/holdem.md "THE LEAN WIRE" + "THE TABLE SCREEN"; the decisions: docs/games/plan.md "HE3")
- THE LEAN WIRE (group 0): `rooms/{CODE}/holdem` as small parts (`js/games/holdem/wire.js`), ONE multi-path update a call with only the changed parts +
  the changed private nodes + `meta/activeAt` (≤ once a minute); THE HEAL (a late publish leaves `seq` behind — the next call, a poke included, rewrites
  the view whole); the function reads only the view's `seq`. Measured: a fold ~440 B, a check ~360 B, a call ~530 B, a raise ~580 B, a street ~760 B,
  a new hand ~2 KB (each ~4.1–5.7 KB before); ≈ 1.0 KB a publish on average (was ≈ 4.8). Firebase: ~14 KB a call at 8 phones (was ~48) → ~2,900
  TURBO / ~530 DEEP matches a month on Spark's 10 GB (was ~650 / ~125). start's `matchId` / `uids` / `at` (the walk inside); a console-stamped
  restart replaces an unfinished match. No rules change.
- THE CARTRIDGE (group 1): `js/games/holdem/meta.js` + `index.js` + `logic.js` + `final.js`; a GAMES row `playable: false` + `preview: true` (a local
  emulator page that asks may start it — config.js#isPlayable); its mark, theme, HOW TO PLAY (one screen + the rankings link), the CARD COLOURS setting,
  the felt + the card back in `assets/holdem/` (~30 KB, credited); `estimateMinutes` may return a word (CASH → OPEN — game-options.js); the tests that
  walk every game skip one being built (the signs, the day faces, THE BOARD, the reports); cartridge.test's BUILDING list.
- THE PORTRAIT TABLE (group 2): `view.js` + `layout.js` + `card-art.js` + `rankings.js` + `css/holdem.css` — three look rounds on the preview at 375 /
  390 / 402 / 430 (+ 1440): the backs' page-relative path (a 404 in the preview), a 12-letter name cut, the status line under I'M BACK, END SESSION over
  your plate, the side bets on the plates, a shown hand over the label above (→ the seat's label = the category, a winner's "+n" where its bet was, the
  two-row seats spread, the shown cards smaller + lower), the D button on the top seat's cards. The podium = the console's frame + the body.
- THE TESTS (group 3): `tests/holdem-wire.test.mjs`, `tests/holdem-phone.test.mjs`, `tests/integration/holdem-preview.html` + `holdem-shots.mjs`,
  `tests/integration/e2e-holdem.mjs` (FAST 12/12 · FULL 21/21: the showdown on the buttons, refresh, the leak check, the locked phone → bank → auto move,
  the host killed, 60 fps at 4× CPU — p50 16.7 ms, a CASH REBUY + END SESSION → the ledger Σ 0). Found by the E2E: the game node had no `id`; REBUY was
  hidden between hands (a busted seat still reads 'allin' until the next deal). Shots: Downloads\neon\holdem\shots\.

## HE2 — HOLD'EM: THE SERVER DEALER (Nov 10, 2026 — docs/holdem.md "THE DEALER"; the decisions: docs/games/plan.md "HE2 — THE SERVER DEALER")
- Still no screen, no `config.js` GAMES row. Still 8 Vercel functions (the ops ride `POST /api/report { holdem }`), no new dependency, no new secret
  or env var. RULES CHANGED (`rooms/{CODE}/holdem`, `hole/{CODE}/{uid}`) — re-publish.
- THE ENGINE's HE2 changes (`js/games/holdem/`): DEEP 12 → 15 min; CASH runs the 20 s shot clock + 30 s bank too (+5 s a hand dealt in, cap 30 s);
  CASH's AWAY = SAT OUT (not dealt, no blinds) until SIT BACK (`match.js#sitBack`); THE STEP RUN-OUT (`stepRunout` — the hands face up, then a
  street per the dealer's `deal`, so upcoming cards never leave the server; a leaver mid-run-out stays in). DEEP's new medians (40 runs a cell):
  41.5 / 66.9 / 94.6 / 111.4 min at 2 / 4 / 6 / 8 players; TURBO + STANDARD unchanged.
- THE DEALER (`api/_lib/holdem-dealer.js` PURE + `holdem-store.js`): start / act / pre / show / poke / rebuy / back / leave / sit / endSession; one
  transaction on the server-only record a call, then the public view (seq never backwards) + the changed private nodes; THE POKE (the server's
  clock: deadlines + the bank, run-out streets 1.5 s apart, the next hand 3 s / 6 s after a fold-win / showdown); pre-actions stored per seat;
  stale + double taps → 409 with the current seq; an abandoned match never blocks a new room; the call budget (900 / 10 min); Server-Timing
  (moved to `_lib/timing.js`); the result from the server's own record through `applyMatch` (exactly once — no host relay). The public view's
  kept events 40 → 16 after measuring (~8.8 → ~5 KB a write).
- THE TESTS: `tests/holdem-dealer.test.mjs` (the pure core), the engine + sim additions, `tests/integration/holdem-server.test.mjs` (12 emulator
  tests — whole matches with 2–8 fake phones, THE LEAK SCAN as a phone at every step: ≈ 850 scans across three TURBO matches, zero leaks once the
  scan was scoped to the current hand's events — an earlier hand's shown cards are back in the deck), 3 rules tests.
- Measured cost: ≈ 2–4 ms CPU a call, ~12 calls a hand with people → an 8-player TURBO ≈ 250 calls / ~1 s CPU, DEEP ≈ 1,350 / ~5 s; Firebase
  download (~50–60 KB a call at 8 phones) is the tighter free-plan limit (~650 TURBO matches a month).

## HE1 — HOLD'EM: THE ENGINE + THE SIMULATIONS (Nov 10, 2026 — docs/holdem.md; the plan: docs/games/plan.md "HOLD'EM — THE PLAN (Nov 10 2026)" + "HE1")
- Pure logic + tests only: no screen, no database, no `/api`, no rules change, no `config.js` GAMES row. Still 8 Vercel functions, no new dependency.
- THE CARDS + THE RANKER (`js/games/holdem/cards.js`, `rank.js`): short codes, a seeded Fisher–Yates on an injected rng; best-5-of-7 as one comparable
  number (category + rank nibbles), the wheel, kickers, exact ties; the plain labels (full + short + the two-card "ACE KING"). THE CLASSIC PROOF: all
  2,598,960 five-card hands → the exact category counts + 7,462 distinct values in ≈ 0.16 s.
- THE TABLE (`table.js`, `pots.js`, `views.js`): one hand as a reducer — the action order (heads-up: the button = the small blind), min bet / min raise,
  THE REOPEN RULE (short all-ins never reopen, cumulative ones do), the uncalled bet (only ever to a player still in — found by a test: a big blind
  leaving the table got its own dead chips back), side pots + splits + the odd chip, THE RUN-OUT, SHOW, THE PRESETS (MIN · 3× · ALL IN / ½ POT · POT ·
  ALL IN, rounded to 5s), THE PRE-ACTIONS, the 20 s clock + the 30 s bank + AWAY, `forceFold`, the privacy views.
- THE MATCH (`match.js`, `structure.js`): TOURNAMENT (stacks, the ladder, the level from `now`, busts + places + shared places + KOs, the winner)
  and CASH (rebuy, late join, leave, END SESSION + voidHand, THE LEDGER — Σ net = 0); the match summary shape for HE2. Found by the sims: a hand can
  end INSIDE the deal (both blinds all in) — `nextHand` now settles it.
- THE SIMULATIONS (`tests/holdem-sim.test.mjs` + `tests/fixtures/holdem-bots.mjs` + `holdem-driver.mjs`): ≈ 30,000 robot hands a run with THE
  INVARIANTS after every action (≈ 7 s for all of HOLD'EM's tests). THE LENGTH STUDY (`scripts/holdem-sim.mjs`) → TURBO 2 min → 90 s.

## LOAD FIX 4 — GROK'S BOOT AUDIT (Nov 10, 2026 evening — docs/harbor/passes/load-fix-4.md + load-fix-4/grok-audit.md)
- THE REJOIN FREEZE (#1): a refresh in a room on a dead line held REJOINING YOUR ROOM forever (Firebase's get() has no time limit) → the watchdog's
  reload → TAP TO TRY AGAIN. Now the boot's uplink waits ≤ 8 s ON SCREEN, then the city + REJOIN (the seat kept); the late resume walks in as a
  normal rejoin; a REJOIN tap joins the same attempt, HOST / another JOIN cancels it. The load group: 9.1 s to the city + REJOIN, back in the room
  0.5–1.8 s after the line returns.
- THE DEPLOY SKEW (#7 + #8): the city's graph — a link error is skew at once (no 3 tries → the watchdog's re-fetch + ONE reload); THE SKEW WRAPPER
  (`js/ui/lazy-import.js`) on every dynamic import (306 + the cartridges): a new deploy (`/api/time`'s `v`) → ONE reload per deploy, held while a
  match is played here. WebKit (wk-skew.mjs): before 1/5 (THE CITY COULDN'T LOAD; the radio / the room screen / the cartridge silently gone),
  after 5/5.
- THE HIDDEN BOOT (#6): every reveal gate in VISIBLE time (`js/ui/onscreen.js`); WebKit (wk-hidden.mjs): hidden 5 s / 30 s mid-bake → revealed
  'ready' after the return, no pop-in (before: a 'late' reveal + a crossfade; the boot screen lifted while hidden).
- THE SMALL FIXES: #5 no regex lookbehind (the same masks on 2,000+ cases; the Safari-floor test widened); #12 a core sheet failing twice → the
  watchdog's reload; #10 the hang watch's snapshot every 5 s (26 → 5 a 30 s); #11 the service worker writes only changed copies, one page copy, no
  throwaway queries, a cap (warm loads: 0 writes; offline still loads); #13 the load log 60 + 60 rows. #2 + #9 parked; #3 + #4 were HE4's.

## LOAD FIX 3 — THE FREEZE + THE MUSIC ON THE TAP + THE APOSTROPHE TUBE + NO BLACK TILES (Nov 10, 2026 — docs/harbor/passes/load-fix-3.md)
- THE FREEZE (the owner's iPhone: the site sometimes froze completely while loading): reproduced in WebKit through THE LINE (a proxy playing
  Vercel's caching + a phone's line + faults): ONE failed or never-answered request among the boot's ~310 module files held the boot screen
  FOREVER (LOAD FIX 2's parent too); 180 healthy loads + 20 live + 26 deploy-mid-visit loads never froze. THE BOOT SAFETY NET: THE BOOT WATCHDOG
  inline in index.html (the graph failing → at once; no reveal in 12 s on screen → a BOOT HANG report → reveal what's ready / ONE reload / TAP TO
  TRY AGAIN; a link error re-fetches the modules first), THE HANG WATCH from boot, each core sheet counted once + retried, the city's module
  tried 3 times, the service worker's second try. WebKit after: 0 freezes in 60 + 60 + 16 + 20 at a 2 % drop; the harbor load group's six
  forced faults revealed + tappable. The reveal unchanged (1.33 s).
- THE MUSIC ON THE TAP: the station's song decoded ahead of the tap (offline, no sound), the tick in the tap: ~1.9 → ~0.1 s (Chromium).
- THE APOSTROPHE TUBE: the tube alphabet's ' + per-glyph advances; HOLD'EM's sign reads HOLD'EM; a test for every name's characters.
- NO BLACK TILES: 24 code-drawn cards' effect stills baked as their material where the effect isn't painting (`.fx-on`).

## HE5 — HOLD'EM: BEN'S FIXES + THE SOUNDS + THE REAL CHIPS + THE SKIN SYSTEM + NEON CASINO (Nov 10, 2026 — docs/holdem.md "HE5"; the decisions: docs/games/plan.md "HE5")
- Group 0 (Ben's HE4 review): SPECTATING straight + level; THE ACTION AREA built up from your cards (layout.js#ACT — the buttons, ≥ 12 pt, the presets,
  YOUR bet's stack above them; the 5–8 board up 2 pt at 390, the rows 95 pt; a short phone with 8 seats → your bet left of your cards); the buttons 30 pt
  apart; every side pot on ONE line above the pot (no side pot can reach a bet chip — the SE overlap gone); the ledger's net on --good + a NEW --bad;
  LEAVE always in CASH (LEAVE AFTER THIS HAND = the dealer's queued `rec.lv`, applied at the next deal's moment; a second tap cancels).
- Group 1: the 17 approved sounds (356 KB, unchanged) on HOLD'EM's own limiter + trim into the SFX bus; THE GAIN TABLE (2.2 · 1.0 · deals 1.1 ±4 % /
  0.85–1.0); sound-plan.js maps the motion's timeline (fresh events — never a replay); the deal 110 ms a card after a 450 ms shuffle lead; your turn,
  the 5-s tick, champion (OWN_VICTORY_SOUND). Measured: lead-ins ≤ 6 ms, stings at 1.00, the busiest overlap 0.87; 57/57 cues started in the demo.
  The credits (the three CC BY lines verbatim). The &play=1 demo's TAP FOR SOUND.
- Group 2: the 12 chip images (36 KB) as lit 3/4-view stacks (the band sampled by angle, a rotation + jitter per chip, shadow + outline + rim, one light);
  the fewest chips in 6 colours (a seat ≤ 2 stacks, yours + the pot ≤ 3); the motion flies real stacks.
- Group 3: skins.js (one data entry a skin → CSS variables + a few settings, live, per phone; only its art loads); NEON CASINO — the felt + rail lit by their
  normal maps (scripts/build-holdem-skin.py: 52 KB + 1.6 KB), the light pool + vignette, the padded roll + sheen + gold trim, the backdrop (12 KB) +
  3 living touches, black glass + gold rims; the quality tiers (the living touches first, then the light). The flat HE3 felt removed.
- Group 4: every preview state re-shot in the casino (Downloads\neon\holdem\shots\he5-*), the chips' close-up page; the E2E checks the sound PLAN
  (known sounds, the gains, the spacing, champion once, no replay after a refresh).
- New assets: audio/holdem/ 356 KB · assets/holdem/chips/ 36 KB · assets/holdem/casino/ 66 KB (felt 52 · backdrop 12 · rail 1.6); removed felt-green.webp
  (14 KB) — net ≈ +444 KB. Still 8 functions; no rules change; HOLD'EM still playable: false.

## LOAD FIX 5 — THE DOUBLED CITY (Nov 11, 2026 — docs/harbor/passes/load-fix-5.md)
- THE OWNER'S PICTURE (his iPhone, Safari, the first open of the day, fog): the HOLD'EM billboard, EST. 1924 and the PRISM DROP blade each TWICE.
  Measured: the crisp lettering exactly where a 402 × 659 load puts it, the whole city canvas scaled 1.08× under it (712 / 659 — `object-fit:
  cover` into a taller box). REPRODUCED to the point in WebKit: the city's `100lvh` box grows before the reveal with NO window resize.
- THE CAUSES: (1) the layer's ResizeObserver (THE LOAD FIX) returned before the reveal, and nothing ever compared the canvas with its box again —
  stable until a resize; (2) the held picture's 4 s safety counted the wall clock — a camera change while the tab was hidden let go on the
  first frame back (~2 s doubled).
- THE FIX (`js/screens/harbor/scene.js`): THE BOX GATE — the observer from the first frame, the reveal waits for a city built for its box (+ one
  last look), a look once a second + at every return to the screen; like for like (the canvas's own box, only while the stylesheet lays it
  out); every one through the one re-fit path (onResize → build → layout → holdStart). The hold's safety in time ON SCREEN (`ui/onscreen.js`).
- THE GUARD — NO TWO CAMERAS: ONE runner (`tests/integration/kit/two-cameras.mjs` — every camera / box / bake path: frames + pixels + one
  scene, one loop) for WebKit (`wk-double.mjs`: 9 of 19 red before → 21 / 21) and Chromium (the harbor `cameras` group: 4 / 11 before → 11 / 11).
- No look change (pixdiff: the walkers' residue at 390 / 402 / 430 / 1440); the reveal 1.31 → 1.32 s; no rules change; still 8 functions.

## HE10 — HOLD'EM: THE FIX PASS + SWITCH ON (Nov 11, 2026 — docs/holdem.md "HE10"; the decisions: docs/games/plan.md "HE10"; the review: Downloads/neon/holdem/FABLE-REVIEW.md)
- Every PART A finding (A1–A49) + B1 fixed, HOLD'EM's pieces of B6–B8 done; each proved with Fable's own repros (scenarios, attack, race, fuzz, evcount,
  stale, prelabel, reflip, sim) + tests/holdem-he10.test.mjs + holdem-server's HE10 cases.
- Ben's decisions: A1 the TRUE CHECK (CHECK / FOLD · CHECK · CALL ANY), A7 the counting thresholds (rep 'short' + the end screen's quiet line), A18 SIT
  BACK DOWN with your chips, A40 CASH's champion for the biggest winner, A46 only "a fresh 1,000 chips"; A17 the void path deleted.
- THE SWITCH: config.js `playable: true` (no TEST tag — the gate's code kept), its thin meta at boot (js/games at boot 33.2 KB — the cap 31 → 34 KB),
  preload-graph.js + the boot preload regenerated, the smoke test starts it from a regular host; the city's pieces (sign, day face, THE BOARD) → MAILBOX.
- Measured: unit 1643 · rules 76 · /api 44 · dealer 17 · smoke 8/8 · e2e-holdem FAST 23 + FULL 52 (60 fps at 4× CPU, every skin, both orientations) +
  TOUGH 18 · rotate + endurance ALL GOOD · a layout audit (33 states × 6 sizes × 3 skins) clean · the review shots: Downloads/neon/holdem/shots/he10.

## HE8 — HOLD'EM: YOUR TURN TIMER + THE OWNER'S LIVE TEST + REAL-WORLD TOUGHNESS + LONG NIGHTS (Nov 11, 2026 — docs/holdem.md "HE8"; the decisions: docs/games/plan.md "HE8")
- YOUR TURN TIMER upright: a 4 pt bar across the top edge of your plate (the skin's accent), red-orange in your time bank, the plate pulsing softly the last 5 s
  with the tick; sideways keeps HE7's bar. (Since HE3 the upright bar had sat below the screen.)
- THE OWNER'S LIVE TEST: the dealer's `start` accepts a `playable: false` HOLD'EM only from a host whose profile is in ADMIN_PIDS (`holdem-store.js#startOpen` —
  the radio's owner test, server-side), else 403 `not_open`; the owner's phone (the radio gate's `owner` yes) shows HOLD'EM · TEST in his room's host list
  only; guests play normally; nobody else sees a thing; results count (XP + the streak, the usual path). The emulators stay open unless `testHoldemGate`.
- REAL-WORLD TOUGHNESS: pressed at once (pointerdown) + the sent button held pending until this phone's table shows the answer (THE CATCH-UP) — a double tap
  sends once; pre-actions lit at once; the buttons wait while there's NO SIGNAL and come back ~0.6 s after the socket (was ~10 s); the screen kept awake only
  while you're seated in a live match (`wakelock.js#gameAwake`).
- LONG NIGHTS: the frame loop sleeps when nothing moves (0 frames on an idle table; the level countdown a 1 s timer; the living touches paused on a hidden
  page); THE ENDURANCE RUN (400 hands × 8 players at ×12): heap 4.33 → 4.21 → 4.28 MB, listeners 132 → 95 → 127, canvases 18 → 10 → 15 — flat.
- POLISH: every tap ≥ 44 pt (END SESSION, your hand's name sideways), the SE's plate on screen both ways, HOW TO PLAY + the rankings sheet in plain words.
- Proof: holdem-server (14/14), e2e-holdem FAST (23/23) + TOUGH_ONLY (18/18) + FULL, holdem-endurance, holdem-pixdiff (only the timer strip + the SE plate).

## HE7 — HOLD'EM: THE SIDEWAYS VIEW + DESKTOP (Nov 11, 2026 — docs/holdem.md "HE7"; the decisions: docs/games/plan.md "HE7")
- THE SIDEWAYS LAYOUT (`js/games/holdem/layout-wide.js`, PURE): wider than tall → a WIDE STADIUM; YOU at the bottom centre, the others fully evenly spaced by
  arc length round the rail; one seat block for every seat (plate + tag + cards + bet placed by a small search: on screen, off the column + the corner buttons,
  clear of everything); the biggest board that fits (50–66 pt on every iPhone since the X; the SE 45–60), your hand's name above your cards, your bet beside them;
  THE COLUMN on the right (the level line under the music button; LEAVE · the status · your clock · the presets above FOLD / RAISE / CALL; the slider + the
  pre-actions + the between-hands buttons there too); the award box on the pot's spot (it shrinks a long line to fit); the end screen + the ledger in two columns.
- ROTATE ANY TIME: the layout swaps at once; the motion in flight snaps to its end (`motion.js#snap`); no replay, no sound from a turn; the slider closes; YOUR
  clock moves between the plate and the column. The console's TURN YOUR PHONE UPRIGHT card hidden while HOLD'EM's table is up (found by the E2E's real taps).
- DESKTOP: THE STAGE (`stageOf` — one transform, × 1.42–2.4, the frame 2–2.4 : 1, centred) + the skins' SQUARE backdrops (1280²: 19 / 80 / 31 KB) with their
  living touches on the square art; hover on the buttons; a tall window keeps portrait. The screen full-width (no phone column), the corners at the window's.
- Proof: `tests/holdem-wide.test.mjs`; `holdem-rotate.mjs`; `holdem-pixdiff.mjs` (the portrait unchanged pixel for pixel in all three skins); the FULL E2E
  (rotate mid-hand, a whole 8-phone hand sideways with a desktop phone on real uncovered taps, 60 fps sideways in each skin — 41/41). Found + flagged for
  HE8: your own clock bar upright has sat below the screen since HE3.

## HE6 — HOLD'EM: REAL CARDS + COZY CABIN + CYBERPUNK APARTMENT + THE PICKER (Nov 10, 2026 — docs/holdem.md "HE6"; the decisions: docs/games/plan.md "HE6")
- Group 0: the FULL 8-phone E2E re-run (its CASH LEAVE step crashed only with SHOTS=0 — `H.shot` returns nothing there; fixed); the casino backdrop re-exported at
  860 × 1864 (29 KB — HE5's 645-wide export blurred the slots' lights into blocks). THE REAL CARDS: Byron Knoll's Vector Playing Cards (public domain — verified on
  his blog + the Google Code record; his AS.svg NOT used: traced from another artist's work) — his pips in the classic layouts, his J/Q/K figures in their frame
  (one sprite per deck, 195 KB each, the four-colour recolour: diamonds' red → blue, clubs' → green, the big pips the suit's ink); the corner index in BOTH corners
  in Libre Baskerville (OFL) as paths; three sizes (your hand · the board · shown hands); the card stock (the skin's paper + a grain + an edge + a shadow).
  scripts/build-holdem-cards.mjs + holdem-card-glyphs.py; tests/holdem-cards.test.mjs; tests/integration/holdem-cards.html.
- Group 1: every look a skin FIELD → a CSS variable (the accent's rgb for every glow, the light's place, the print's glow, the betting line, the trim's LED, the
  roll's sheen, a texture under the plates + buttons, CALL + FOLD, the backdrop's place) — NEON CASINO unchanged (diffed). COZY CABIN: forest-green felt under an
  orange firelight pool from the lower left, cream print, polished walnut rail + brass trim, dark-wood plates + buttons with brass rims (the walnut's grain
  stretched ×4.5 so it reads), amber accent, the plaid back, the backdrop's window moved left clear of the music button; the fire, the snow, the lamp.
- Group 2: CYBERPUNK APARTMENT: near-black teal felt (q 80 — the weave survives), a glowing cyan print, a pink neon betting line, brushed metal rail + a cyan LED
  edge, navy glass + glowing pink rims, cyan accent, the holographic back, the skyline window behind the table's top + the room's neon pillars pasted back at the
  screen's edges; rain on the glass, a neon sign's flicker, a slow light sweep. Every state looked at in both new skins + 430 + 1440.
- Group 3: THE PICKER (☰ → Settings → HOLD'EM → TABLE — picker.js, lazy: three CSS mini tables from the skins' own data, no thumbnail downloads; a tap = a live
  switch, even mid-hand). The other skins' Wi-Fi + idle preload (optional) left out.
- Group 4: 168 review shots (Downloads\neon\holdem\shots\he6-* — 14 states × 3 skins × 390 / 402 / 430 / 1440); the E2E's live skin switch mid-hand + the
  busiest moment's 60 fps in each skin (p50 16.7 ms at 4× CPU, 8 seats, all three).
- New assets: assets/holdem/cards/ 400 KB (courts-four 195 · courts-two 195 · stock 0.6 — a phone loads one sprite) · cabin/ 117 KB + its back 4.8 KB ·
  apartment/ 119 KB + its back 14 KB · the casino backdrop 12 → 28 KB — ≈ +672 KB in the repo. Still 8 functions; no rules change; HOLD'EM still playable: false.

## HOLD'EM IN THE CITY (Nov 11, 2026 — docs/harbor/passes/holdem-city.md)
- THE BILLBOARD → NOW OPEN: the timetable's `billboard.holdem` default is NOW OPEN from its `open` day (Nov 11 — HOLD'EM playable), COMING SOON before
  it, so the billposter pastes the new sheet once; the owner's /admin switch still overrides.
- HOLD'EM's SIGN + DAY FACE in GRIDLOCK's spot (THE FIVE SIGNS = PRISM DROP · OVERCLOCK · HOLD'EM + NEON PAR · HIGH STAKES; GRIDLOCK frozen as before).
  Found: the slot rule counted HOLD'EM's apostrophe as a letter — it fitted no roof sign (GRIDLOCK never fitted one either: the billboard only); a
  row now counts letters + is sized by the real advance (10.1–11.6 pt at 390–430). Night casino red (gold twinned HIGH STAKES), the day face gold
  on felt; the speakeasy blade's weekly order puts HOLD'EM in GRIDLOCK's slot. `tests/harbor.test.mjs#CITY_PENDING` deleted.
- THE BOARD's HOLD'EM TAB: `holdem-tw` — tournament wins, knockouts the tie-break, the earlier to reach it, one sort value from the dealer's own
  record (CASH never; under 3 hands never); five tabs on one row at 390 (PRISM DROP's tab = PRISM); the back-fill from the records (knockouts kept
  with each result from now on). Emulator proof: a counted TURBO → the winner's row + KOs; CASH → none; a tie → KOs decide; ROW_KEYS only.
- HE9's shared fixes, every game: B2 (the corner buttons' tap area 42 → 44 — the padding box; the `tapfit` probe), B3 (the podium's action row
  sticky at the foot + a fade + MORE BELOW; HOLD'EM's stop-gap gone), B4 (everyone tied = a draw: ALL TIED, 2nd-place night points, no win, no
  banner plane; the server accepts the old entries; a partial tie unchanged). No rules change; 8 functions.

## FR7-A's MUST-FIX 1 — THE REAL PLAYER COUNT (Nov 12, 2026 — docs/harbor/review-7a.md C1; docs/profiles.md)
- THE HOLE (FR7-A, reproduced on the emulators): `/api/report` paid a win by the PLAYER COUNT, and took the count from host-written data
  with no cap — the snapshot path from the night record's names (`core/night.js#placingsOnly`), the room path from `game.participants`.
  One anonymous user, one room of its own, a 5,001-name night record, one call → 30,089 XP, level 1 → 77 (two calls: level 100).
- THE FIX (`api/report.js`, both paths): more than 16 names → refused before any work; the count = the names with a seat in the room or
  a server-known account (a player who left), never above 8; one real player → a solo run (the solo lane's 15 XP, 4 a day, never a win —
  which also ends "a solo run reported by snapshot is a WIN"), refused for a game that doesn't play solo. The dealer, the dailies and
  the solo lane were checked: none takes a count from a phone.
- PROOF: the review's repro now answers `unverifiable` (level 1, 0 XP); its ghost-opponent control pays 15 XP, no win; `server.test.mjs`
  "FR7-A C1" (the forgery on both paths; a real 2-player win 95 XP and an 8-player win 131 XP, each player paid by the formula; the
  snapshot path; a leaver still counts). No rules change; 8 functions; no client change.

## FR7 FIXES A — what a stranger or a player can hit (Nov 12, 2026 — docs/harbor/passes/fr7-fixes-a.md)
- Group 1 (the must-fixes): PD1 PRISM's test hook only on test pages; OC1 STANDARD = THE SCORING TABLE's bound; DY1 every daily overlay loads its
  sheet; DY2 THE PASSWORD's guess idempotent (`k`) — deployed early (`12916c2e`); E1 THE RESET EPOCH (`6d6c9a81`).
- Group 2 (the games' bugs): PD4 the dead board, PD5 no WebGL, PD6 a 30 Hz cap is not a slow phone, PD7 the caches dropped; OC3 a challenge screen's own
  api + SORT IT's timers; HE1 a late tap → stale, HE2 the host pokes from the room; DY5 the room pause retried, DY6 a repeat dig = its whole flood, DY7
  the resume locked + retried.
- Group 3 (the owner's decisions): HOST-GRADED OVERCLOCK + THE HUMAN FLOOR; THE DAILY CEILING (20); DY4 accepted; COAST CLEAR's room pause outside the
  caps; END GAME through the dealer; THE REAL PLAYER COUNT's leaver proved in that room.
- Group 4 (ONE rules re-publish): C3 activeAt, C4 the room list = stale rooms only, C5's caps, PD3 the attack's number, OC2 doneAt with done, the
  sealed picks — each with a fallback on the old rules.
- Group 5: the INITIATE guard, the solo snapshot (C1), the names on THE PLAYER PAGE + a request.

## FR7 FIXES B — the launch + the plumbing (Nov 12, 2026 — docs/harbor/passes/fr7-fixes-b.md)
THE LAUNCH's code (E2 the freezes carried into the new streak, E3 the founder sweep only while the window is open, E4 `cp` reset), /board's link
preview re-shot from the real velvet board + both pages' og tags on www, docs/launch.md (THE LAUNCH + THE PRIVATE FLIP). THE EDGE CACHE (/js /css
/assets 5 min at the edge + the worker's ONE COPY PER DEPLOY — a warm visit 356 → 15 requests in WebKit) built, proven, then DEFERRED to THE LAUNCH (the owner) — docs/launch.md step 8. THE FROZEN SONGS OUT OF DEPLOYS
(299.1 → 232.5 MiB). The repo's growth stopped (pass screenshots out of git; GitHub ~560 MiB). THE PRIVATE-REPO WORKFLOW (switched by the visibility).
THE TWO-TAB HANG (a silent Safari store never holds a boot or a sign-in; the watchdog's way out; "other tabs open: n"). Umbrellas from the drizzle,
fixed at a visit's start. C5's whole-tree reads → the index; PD2's margin 3 → 2.8. The tests (smoke filter, four /api suites in the cloud, crew,
the FAST short, the WebKit live guard, no-WebGL PRISM, perfRun's look). NICE: HOST at the 101st connection, the 425 back-off, radioWho's NO. ADD-ONS:
A SEAT IS NOT A PLAY (+ the honest-player fixes: present = proven, a re-start keeps the last match's proof), SIGHTINGS NEED THE CITY OPEN (the queue + the stamp agree), the probe of Firebase's own databases. RULES CHANGED (the host deletes one match's proof node — re-publish). NOT DONE: C4; three NICE lines.

## THE CDN HOTFIX — Vercel's edge requests over the free limit (Nov 12, 2026)

The owner's Vercel dashboard: **Edge Requests 1M / 1M** on the Hobby plan (an account over a limit can be paused). Same evening, no rules change:
- **THE EDGE CACHE live early** (docs/launch.md step 8): `git revert` of "THE EDGE CACHE out" (224a241f) — the worker's ONE COPY PER DEPLOY by the
  build id (a new deploy still shows at once) + `/js` `/css` `/assets` `public, max-age=300, stale-while-revalidate=86400`; THE TWO-TAB HANG's
  bounds kept (every Cache Storage wait ≤ 0.8 s, the activation ≤ 2 s). `wk-edge.mjs` 6 / 6 (WebKit, production headers, each visit a new tab):
  cold 395 · the worker's first load 356 · **WARM 15 (4 static + 11 /api), was 356** · a deploy 356 (the refill, the new code at once) · warm after it 15.
- **The city's idle polls cut** (`js/screens/harbor/remote.js` — each call is an edge request): the preview / radio feed `GET /api/admin?live=1`
  45 s → **5 min**, `radioHello` ~2 → **~5 min**, both only from a tab VISIBLE + FOCUSED (`onScreen`); back on screen re-asks only when the last
  call is ≥ 60 s old (the hello still comes back on screen — SIGHTINGS NEED THE CITY OPEN). The server follows the hello: THE NIXIE's window
  (`api/_lib/radio.js#HERE_MS`) 3 → 6 min, the sightings' city-open trail (`core/sightings.js#OPEN_TRAIL_MS`) 150 → 360 s (a tap just before the
  next hello answered at once, not `no_stamp`); the gap = the queue = 15 min unchanged. An open city: ~80 + 30 + 4 (weather) ≈ **114 → 28 calls an
  hour** (≈ 2,700 → 670 a day for one phone left open on the city).
- **The trade:** an EVERYONE radio moment / intercom / billboard message / preview reaches a visitor's phone within ~5 min (was ~45 s); the owner's
  own phone listens live (at once). The intercom's EVERYONE lead stays 50 s and the radio's city lead 45 s — a phone that reads it later joins
  mid-way or misses a short one (raising those leads to ~5.5 min is the owner's call).
- Tests: unit 1,713 + `tests/cdn-hotfix.test.mjs`; `wk-edge` 6 / 6, `wk-twotabs` 7 / 7, `sw-cache` 3 / 3, `wk-load` 0 problems, smoke 8 / 8, CONN 21 / 21,
  `sightings.test.mjs` 7 / 7 (THE QUEUE + THE STAMP AGREE's silence now 10 min, the tap at minute 7 — past the new trail), `server.test.mjs` 50 / 50,
  harbor `panel,panelrows,sightings,radio,crew,radiorest` 163 / 163.

## JAYWALK CARDS + THE TRI-VISION + THE CITY's LONG NIGHT + THE ERRORS GROUP + THE LOBBY GETS IT LIVE (Nov 12–13, 2026 — docs/harbor/passes/jaywalk-cards.md)

A city pass, six groups, ONE deployment, no rules change, still 8 functions:
- **THE JAYWALK CARDS**: SONIC BOOM + CLOSE ENCOUNTER (rare), RIGHT OF WAY (legendary) — Grok's approved masters + FX plates built like REDLINE +
  PHOTO FINISH (`scripts/build-jaywalk-cards.mjs`, the owner's two marks baked; `js/fx/jw-cards.js` + PURE `jw-specs.js`); lab n 217–222 (NEW); the
  unlocks DORMANT — the marked place for JAYWALK pass 6 in `api/_lib/catalog.js`.
- **THE TRI-VISION**: the roof board turns HOLD'EM NOW OPEN ↔ JAYWALK COMING SOON every 45–60 s (the PURE clock `core/harbor-trivision.js` — two turns
  a 105-s chapter, the same face on every phone; the slats on the crisp layer from the billposter's pre-rendered faces; the first JAYWALK face by a
  turn; the billposter stays home); JAYWALK's poster painted in code over Grok's art (lazy after the reveal); the owner's JAYWALK row in /admin.
- **THE LOBBY GETS IT LIVE**: EVERYONE's intercom + EVERYONE's / the city's sky moments 10 s after FIRE (was 50 / 45 s), every open room's copy over
  its own socket (the poll's + the room's = one moment), STOP reaching the copies, THE CLIP AHEAD.
- **THE CITY's LONG NIGHT**: every module the scene creates destroyed in `scene.js#destroy()`, its canvases freed at once (`freeCanvases`); the
  backdrop's ONE still; the title halts the city at once. WebKit, 30 trips: the peak of live canvases 457 → 266, its MB 79 → 62.
- **THE ERRORS GROUP**: the black helicopter's lights out of drawHeli's drawn path (the ReferenceError), stale-host writes = "no longer the host"
  (never the re-publish alarm), bots out of /admin (both ends), the SCORES tab + the full card's CLOSE (0 lost taps in WebKit).
- **VERCEL WEB ANALYTICS**: Vercel's plain script after the page is up (index / board / 404), never the boot; ~2 requests a visit.

## THE RULES FROM CLAUDE.md (moved Nov 13)

THE CLAUDE.md DIET (FR7 FIXES C, Nov 13): CLAUDE.md keeps ONE line per rule with a pointer here; the full text it held for this area
is below, VERBATIM (as of `48e3e157`). New detail goes in the sections above, not back into CLAUDE.md.

### The intro (what the app is)

Mobile-first multiplayer party games (2–8 players, one phone each; DOUBLE AGENT needs 4). Thirteen games — **THREE PLAYABLE**: PRISM DROP +
OVERCLOCK (since WINDOWS, Nov 1 — the owner) + HOLD'EM (HE10, Nov 11 — ON for everyone; its city sign + THE BOARD's tab since HOLD'EM IN THE CITY)
(`js/config.js` GAMES[].playable is the one switch: the other ten are hidden everywhere a player could start them, their code + data + rules
FROZEN, not deleted; `sign: true` = THE FIVE SIGNS in the city — the three + NEON PAR, HIGH STAKES "next on deck"; HOLD'EM took
GRIDLOCK's spot Nov 11 — GRIDLOCK off the skyline, frozen as before; the slot rule counts LETTERS on a row, the apostrophe tube rides along). **CITY 2.0 — THE HARBOR — IS THE ONLY CITY** (CITY 1.0 OUT, Nov 5: City 1.0 deleted; an old `?city=1` / `?city=2` link lands on the Harbor;
its code at the git tag `city-1.0-final`, a video + shots in `Downloads\NEON\museum`). Static site on Vercel
(**neonspeakeasy.com**; games.loewfizzle.com and trivia.loewfizzle.com redirect there) + Firebase Realtime Database + Anonymous Auth,
plus eight Vercel serverless functions in `/api` (profiles, server-checked results + HOLD'EM's dealer, THE BOARD, admin, errors from phones — `docs/profiles.md`; the daily contract — `docs/progression.md`; the live weather — `docs/title.md`; the server's clock for a parked title — `docs/audio.md`).
The app was NEURAL ARCADE, then NEON DISTRICT (both Oct 2026); the games kept their names and the title's city is still "the
district" in code (the `nd-` class prefix, the `window.__district` test hook). `ROADMAP.md` lists what shipped and what is next.
**Keep this file, ROADMAP.md (one line per shipped feature; the detail goes in `docs/roadmap-history.md`) and the relevant `docs/*.md` updated as you work.**

## DFIX5 — COAST CLEAR's DIG FEEL + EVERYONE ON SCORES + THE TAP-THROUGH + THE SPOT ICONS (Nov 14, 2026 — docs/games/passes/dfix5.md)
- **THE DIG FEEL:** measured (live: cle1, warm 60–75 ms, cold 1.1 s; emulators: p50 14 · p95 34 ms, the server 7 ms) → the owner's readout under the
  board (ADMIN_PIDS only — "DIG · SERVER · NET · MEDIAN"), THE HELD RUN (`api/daily.js#heldRun` — the record + the start held on a warm instance:
  one database round trip a dig, was two; emulators after p50 13 · p95 19 ms, the server 3 ms), THE SONAR PING on the touch-down (two rings, both
  looks, reduced motion = a flash) + the number SURFACING the moment it lands; a long-press still a buoy. docs/coastclear.md "DFIX5".
- **EVERYONE ON SCORES:** SCORES opens on everyone's counting results — the top 10 + YOU + SHOW ALL (50), FRIEND in gold foil on the card, the drawn
  FRIENDS box (unchecked every visit) → YOUR TABLE; ALL TIME = the daily's board top 10 + YOU; TODAY's ticket = "4TH OF 12 TODAY". The server keeps
  `dly/{game}/{day}/t` (one transaction per counting finish; ties → the earlier finish; THE DROP by its packed number) + `every` (public faces,
  never a pid; same-day profiles never listed). docs/progression.md "EVERYONE ON SCORES".
- **THE SPOT ICONS:** COAST CLEAR's result = the time + a drawn searchlight per spot (0–2; CAUGHT unchanged), from the server's replay (`e/{pid}`).
- **THE TAP-THROUGH:** fixed in SKINS 2B (`097dcc34`); re-proven on the new SCORES (docs/title.md).

## THE POOL FIXES + THE SLIDER + OVERCLOCK'S NEW ICON (Nov 13, 2026 — docs/games/passes/pool-fixes.md)

- **OVERCLOCK'S ICON:** the neon mark + the game card's art in OVERDRIVE's palette — the dial's sweep blue, its redline + the bolt orange, the needle
  white-hot — on the shelf, the card, THE BOARD's tab, the city's signs + drones (SIGN_ACC orange, clear of HOLD'EM's red).
- **CARD NAMES YOU CAN SEE:** THE PLAYER PAGE's answer carries the WORN card's name (`card.cn`) — the one named exception to ITEM NAMES ONLY TO OWNERS.
- **THE CHAT FALSE ALARM** (no chat write after leaving / losing host; a refusal on a room left logged quietly) · **THE DOCK'S FIRST TAP** (pressTap:
  pointerdown shows, pointerup acts a frame later — wk-docktap 27 / 27).
- **THE POOL FIXES:** the three fact-check reviews, every flag FIXED / DROPPED / NOT A BUG at its SOURCE (written rows, hand files,
  `hand/pool-fixes.mjs` — one fix per fact, shared by every pool); THE 8 POOL RULES as checks in the build (`pool-rules.mjs` + `kidsafe.mjs`) and in
  `tests/overclock-pool-rules.test.mjs`; every pool above its floor. THE PASSWORD: befit · cupid · kudos · owlet cut through the build (1,398); the
  pick an HMAC-keyed schedule (not predictable); a list edit keeps tomorrow's pair (KEEP_AHEAD).
- **THE HOLD'EM SLIDER:** − / + with pointer capture, stopping on lift / cancel / blur / hidden; one finger; THE CONFIRM LOCK until the state answers.
- **WHO'S ON — ONE CARD WIDTH:** the place + time column fixed, every slim card the same rest of the row; the place line breaks only between its parts.

## PLAY NOW + WHO'S ON (+ GROUP 0: ONE DEPLOY AT A TIME) (Nov 13, 2026 — docs/harbor/passes/play-now.md)

- **ONE DEPLOY AT A TIME:** the worker (`sw.js`) pins every page to the build it booted on (memory + META /__pins); every /js + /css file of the page
  — the boot graph and every lazy chunk, any time later — from THAT build; a miss reaches the network only while it's still that build (≤ 3 s
  answer + a check after each burst); the build gone → the page asked: ONE reload (never mid-match — a match keeps the network's files until the
  podium); an old build's cache kept while a page is on it; /js + /css max-age 300, no stale-while-revalidate. Proof: wk-onebuild (WebKit + Chromium).
- **The C2 leftovers:** the boot reports carry the worker's counts (0b — /admin not readable here; inconclusive); the roof board's JAYWALK art retried +
  reported (0c — a failed load left HOLD'EM up for the page's life); THE SUPPORTED FLOOR → iOS / Safari 15.4 + a canvas `roundRect` fill (0d); A REAL
  ZEBRA read under the 22:30 bus (0e); the cloud's BENCH OVER THE TAXI + DANCERS' ARMS timing, the radio's double face load (0f).
- **PLAY NOW:** the dock's PLAY → THE GAMES SHELF (a row a game) → THE GAME CARD (PLAY NOW · PLAY WITH FRIENDS · PICK THIS GAME · "Needs 2+ players"
  · HOW TO PLAY · THE BOARD's top three); the skyline signs + the blade open it. THE SOLO ROOM: locked once seated, flagged, a non-hush code never
  shown or rested, never listed; THE SOLO START ~2 s; the podium's PLAY AGAIN + BACK TO THE CITY. e2e-playnow 13 / 13 in both engines.
- **WHO'S ON:** the LEDGER's IN THE CITY + /admin STATS → the owner's live list from here/ (the hello's `w`), the live rooms and the daily's record.

## FR7 FIXES C2 — THE LEDGER WON'T OPEN + THE LEAVES READ AS LEAVES + THE JAYWALK POSTER + THE TWO CLOUD REDS (Nov 13, 2026 — docs/harbor/passes/fr7-fixes-c2.md)

- **THE LEDGER WOULDN'T OPEN** ("Tuning in…" forever on the owner's iPhone): reproduced in WebKit — a page holding the previous deploy's
  `music.js` linked the new lazy `radio-ledger.js` → `now-playing.js` → `musicFileOf` ("Importing binding name … not found"); radio.js only
  console.warn'd it. NOW PLAYING imports NOTHING (the players register readers on one hub, `globalThis.__nsNowPlaying`); its paint + tick never
  throw; a face whose import or paint fails shows "Couldn't open … — TAP TO RETRY" (a fresh import) + reports to /admin. Guards: the harbor
  `radio` group's FACES PAINT (a stale music.js + a failed PROGRAM fetch) + `wk-radio-faces.mjs` (WebKit — the shipped build fails its stale case).
- **THE LEAVES READ AS LEAVES**: 92 small leaves → 27 at ~40–58 pt in a RING round NEON (each ≤ 30 % covered, most of each outside the letters),
  their real colours at night (the far floor ~58 % of daylight), a smooth baked halo (strong in the gold week, light on the pink nights).
- **THE JAYWALK POSTER**: Bowlby One (heavy, wide — path data), white-hot with a pink edge + a thick dark outline, on a calm dark panel with the
  art below it; JAYWALK's cap 10.4 ≥ HOLD'EM's 10.3 pt at 390.
- **THE TWO CLOUD REDS**: `one-day-line.test.mjs` imports the PURE `api/_lib/retry.js` (the unit suite green with the root node_modules hidden);
  NO TWO CAMERAS at the hours return — the tri-vision (live from Nov 12) left the crisp roof poster up while the city re-baked, and the crisp
  copies drew the bake STARTED: they follow the bake ON SCREEN now (`shownKey` / `liveTones` / `liveTW`); `hours-dusk@HH:MM` + `cr-double.mjs`.
- **THE SUPPORTED FLOOR + THE HAND RELOAD** (the add-on — two BOOT HANGs were a bot's Mac Chrome 83; the owner's own hang sent nothing):
  Chrome 92 · Firefox 90 · Safari / iOS 16 (`js/core/browser-floor.js` + the inline twin); below it a plain "too old" line, counted on /admin STATS
  ("old browsers: n"), never a BOOT HANG; a boot ended by a hand reload is reported by the next boot ("THE LAST BOOT DIDN'T FINISH …").

## FR7 FIXES C — THE CLAUDE.md DIET + THE ONE DAY LINE + THANKSGIVING's MAPLE LEAVES + THE SMALL ONES (Nov 13, 2026 — docs/harbor/passes/fr7-fixes-c.md)

- **THE CLAUDE.md DIET**: CLAUDE.md 106.5 KB → ~29 KB — one line per standing rule; every per-pass paragraph moved VERBATIM to the doc that owns its
  area ("THE RULES FROM CLAUDE.md (moved Nov 13)" in 17 docs); `scripts/claude-md-coverage.mjs` = 0 missing; `tests/claude-md-size.test.mjs` fails above 40 KB.
- **THE ONE DAY LINE** (Grok's review, 4 MUSTs + 5 SHOULDs — all real, all fixed): M1 the match time (night.at / the dealer's end) + the pre-reset
  refusal on both paths + the queue never drops by its own clock; M2 the ceiling / bonuses / solo cap on the streak day + a capped match marks the
  streak; M3 the 4:00 am line on the wall clock (DST-right; `week.js#turnAt`); M4 a gap-skipped report waits (425 + retryAfter, the queue resends);
  S1 the week from Monday 4 am (`xw.p` for a late match of the week before); S2 PENTHOUSE re-ranks a closed day (only adds); S3 WIN IT BACK pays
  milestones only above the lost run; S4 a pre-reset daily start isn't paid + the back-fill's `cp` = max(live, rebuilt); S5 the reset's freezes show.
  docs/launch.md: THE RESET MORNING (a Monday just after 4 am ET, Grok's order).
- **THANKSGIVING's SIGN**: the harvest wreath + swags + the one-day amber RETIRED → a bank of Grok's real maple leaves BEHIND the letters
  (`leafbank.js`, one atlas, baked once per look, lit by the tubes at night, filling in Nov 15 → 22 with a 2 s fade across 4 am) + THE GOLD WEEK (gold
  neon by night, gold glass by day, Mon → Thanksgiving night); every holiday sign force shows its full look any day, in season too.
- **THE SMALL ONES**: THE LEDGER's NOW PLAYING; the radio's switches inside their panels (+ the SWITCH FIT guard); the stale count checked (nothing
  stale left); THE JAYWALK POSTER readable (the owner's add-on — JAYWALK ≥ HOLD'EM's cap, the band ≥ NOW OPEN, measured on the live board).

## CITY A — COSTS + STABILITY (Nov 14, 2026 — docs/harbor/passes/city-a.md)
- Group 0: the leaked layers (C2) + the opening tap's click (C3, ONE `bornGuard`); PFIX-3's three cloud reds explained + fixed in the tests.
- Group 1 + the add-on: EVERY TAP ACTS — `data-press` (THE TAP WATCH §4) on the owner's list + every `.btn-block` + the profile's `.btn`
  (wk-press.mjs: WebKit with iOS's dropped click — every control once, 0 rescues).
- Group 2: e2e-gone.mjs — leave / lost host / the close / the solo podium: 0 writes, 0 refusals; THE QUIET COUNTS (`logstats/gone`, `ext`).
- Group 3: THE BILLBOARD FLASH reproduced (tri-flash.mjs, by day at 4× CPU) + fixed (the crisp poster cuts back); the slats hold until the
  bake lands; N faces.
- Group 4: the catch-up reload queued for a return + logged (wk-onebuild 19/19).
- Group 5: THE PHONE KEEPS ITS FILES — file-hashes.json + THE CARRY + /audio by version (req-count.mjs: warm 13, after a deploy 17, cold 384).
- Group 6: the picked game only + THE PER-GAME BUDGET. Group 7: fireworks traffic hold, the boss one size, the fireball's photo, the 8-card
  lobby measured. Group 8: extension noise counted, THE LEAVING SQUEAL, the radio's poll by face, COAST CLEAR's end line.

## CITY B — THE CITY'S LOOKS (Nov 14–15, 2026 — docs/harbor/passes/city-b.md)
- Group 1: the signs name PLAYABLE games only (one roster); THE HOTEL BLADE's own rotation (PRISM · HOLDEM · JAY / WALK), never the speakeasy
  blade's game; `&force=sign-jaywalk`. Group 2: the speakeasy blade's bold week — enamel / neon / bulb letters, 10 saturated panels, coloured
  bulbs, letters ≥ 4.5 : 1. Group 3: THE DROP as the tri-vision's third face (code-drawn; 14 days from its go-live; /admin ON · OFF · KEEP ON).
- Group 4: the glow sticks much brighter. Group 5: THE DECO MEDALS (`ui/medal.js`, one component). Group 6: GLITTER BOMB → LV 50 beside GLOW
  GOLD. Group 7: two og.jpg candidates (not swapped in).

## THE PROOF PASS — JAYWALK + HIGH RISE (Nov 20, 2026 — docs/games/passes/proof-pass.md)
- THE HOST-TRUST HOLES (the HIGH RISE review's MUST 2 — a: THE LEAF WRITES · b: THE PRE-DATED GO · c: THE EARLY FIRST GO), closed for `jw` + `hr` with one shared design: `js/core/proof.js` (PURE) + `js/games/kit/proof-writer.js` (PURE) + `proof-io.js`. Step 1 (works on the rules as they were): the phones send ONE burst at a time, re-send a refused chunk, never drop a move on the mirror alone; the server's two guards (a node counts only with its GO; a GO later than 5 s after THE FIRST GO is no run). Step 2 (the rules): THE STAMP `t0`, GO within 5 s of it, the leaves on the player's OWN go + 3 h, the tree's lock by the stamp's age, real match ids only; THE SWITCH-OVER (a GO without a stamp is taken until Nov 27 2026 09:00 UTC — a phone that has not refreshed).
- JAYWALK'S GO FIXES: a host hiccup at GO no longer turns the match NOT COUNTED (a FIRST GO stamped before the give-up takes the mark back); a GO alone is not a player (a hop in the server's replay is); a refresh never adopts from the game alone; Call the Winner: no run = never "still in", a full draw pays nobody (both games). HIGH RISE: "your own phone missed the GO" → it WATCHES (YOU MISSED THE START — NOT COUNTED).
- CLEANUP: GitHub's `tests` job — the podcast-mode unit test waits for the actual condition; the boot wait's named allowance (`BOOT_WAIT_MS` 45 s); THE PER-GAME BUDGET: JAYWALK + HIGH RISE 2,600 KB.
- A VERIFIED SOLO RUN IS A COUNTED PLAY: a JAYWALK / HIGH RISE solo run the server replayed + counted counts toward THE BOARD's 3 plays (the row's `sv`); the owner's BACK-FILL re-counts the old records (idempotent).
- Tests: rules 97 (8 new blocks, both nodes) · unit `proof-writer` / `proof-pass` / `proof-solo` · the switch-over window end to end (old rules + new code, new rules + old code, both games).

## THE FIX PASS — after THE FABLE REVIEW (Nov 22, 2026 — docs/harbor/passes/fix-pass.md)
- RULES: `rooms/.read` false (THE ROOM LIST closed — a stranger paged through every live room, its players + profile ids); an idle room is
  deleted only by a seated player; THE STALE-ROOM SWEEP moved to the server (`api/_lib/room-sweep.js`, hourly). Re-publish
  `database.rules.nov22-fix.json`. S1 (the before-launch rules) confirmed published by the owner — the fixture updated.
- THE FREE PLANS: THE FIRST-VISIT BUNDLE boots every visit but Safari's, the worker keeps it per build (visit two = one request), never on 2g,
  the early bail; first-visit edge requests 455 → 157 (HTTP/2, Chrome's Android profile); /admin's poll = LIVE NOW only, on screen + focused;
  the results compaction once a day across functions (`api/_lib/due.js`); the share picture = one edge copy.
- THE CHEAP ABUSE CEILING: THE CHUNK CEILING in both judges (`core/proof.js#overChunkCeiling`); `/api/report`'s call budget.
- PHONE STABILITY: music off = no song downloaded / decoded; THE MEDIA CUT after an on-screen interruption; THE WAKE HOLD's fresh check is a
  write; ROOM IDLE on a fresh mirror only; THE ERROR BOUNDARY on every game screen (`ui/game-broke.js`); JAYWALK + HIGH RISE on iOS < 16.4 =
  the UPDATE YOUR iPHONE card.
- DAILIES + BOARDS: a second profile on a shared phone no longer wipes a HIGH RISE / JAYWALK daily run; THE ROOM WINS needs another counted
  profile (THE DROP: one pause a game start); OVERCLOCK's board = room matches with 2+ verified players; no tag digits / member Nº on a
  stranger's card; `seen/` swept; an end screen left open lets the room idle out.
- BEFORE FREEFALL: `tests/proof-lists.test.mjs` (+ `api/_lib/trust-lists.js`), the contract's PROOF block + SHEETS, THE PER-GAME BUDGET = the
  game alone, CLAUDE.md 40.6 → 36.8 KB, the pepper in the backup doc.

## THE CITY POLISH PASS (Nov 24, 2026 — docs/harbor/passes/city-polish.md; a RULES CHANGE)
- **THE PLAY BOUNCE (Group 0):** `host.js`'s stall clock was module-global — the title's time read as a stall at a solo room's first tick, THE
  WAKE HOLD held the start, PLAY NOW left silently (the nephew's "it wouldn't let him"). The clock is the room's; a start held only by a pending
  wake waits for it; COULDN'T START — TAP PLAY AGAIN; a cartridge a deploy broke = the ONE reload at once. `e2e-play-bounce.mjs`.
- **THE BOOT HANG:** THE CARRY now answers a miss from the hash lists (an unchanged file from the old build's copy at once); six at a time; a
  module request that never starts is retried after 12 s.
- **THE BOOT + THE SCHOOL CHROMEBOOKS (Group 1):** a late reveal waits for the first bakes under the boot screen; a low-core desktop Chrome
  starts a tier lower on its first visit; the people's staged plan back to back; `/boot-bundle.json?v=` immutable; THE RETURN-VISIT POWER-ON
  behind `?poweron=short` (default off); Safari keeps the modules (THE BOOT PRELOAD).
- **LOOKS (Group 2):** THE BOARD's tab row (full names on one line, larger, sideways with edge fades); a solo end screen's HOME; JT2's AVG under
  the GAME CARD's top three; THE CONTROLLER MARK (metas.js `CONTROLLER`).
- **S8 (Group 3):** `profiles/{pid}` owner + room-mate only, `pfr/` server-only, the friends API names strangers by board id.
- **SMALL ONES (Group 4):** the quiet kinds' ONE list (no TAP rows, no empty rows); HIGH RISE's two reds (see the pass log).


## JAYWALK — LAST MILE (Nov 24, 2026 — docs/games/passes/jaywalk-lastmile.md; no rules change)
- THE REUSED START (`host.js`, `core/room-show.js#startLock`): the start in flight is its ROOM's — reused only for the same room code, dropped at a leave + a code change; PLAY NOW counts a start only as this room's new match on screen (else the message + the leave). `e2e-play-bounce --only quick`: 0 of 10 on the code before, 10 of 10 after.
- TIER SWITCHES ONLY AT QUIET MOMENTS (`kit/tiers.js` `quiet` — opt-in, JAYWALK only) + tier 2's programs kept warm (`--smooth=tier`).
- THE LIGHTER MATCH SYNC (`liveTrees` → `core/room-logic.js#mirrorTree`): the proof tree mirrored in place, chunk by chunk.
- THE WINTER GROUND: the sparkle on tier 2 only; THE HASH TABLE built + OFF. SUN SHADOWS: nothing kept. THE GO GUARD, THE VISIBILITY GUARD, THE CROUCH ON TOUCH.

## HIGH RISE PAD + GO (Nov 24–25, 2026 — docs/games/passes/highrise-pad-go.md; no rules change)
- THE CONTROLLER (`kit/gamepad.js` → `highrise/stage.js`, lazy): A = a tap through `touch` itself; the podium's marks (armed after 600 ms), the stage's own way out + the daily's BACK TO THE DAILIES = B; B / Start / the D-pad nothing in a run; `metas.js` CONTROLLER. EXACT PAD TIMING: the kit hands `a()` the pad's timestamp + its previous poll's time → `logic.js#padTime` → the unchanged touch path.
- THE SOLO GO (`highrise/go.js#soloGo`): 7 tries 420 ms apart when refused, the server's copy read again, 9 s in all; a late answer proves; no answer → NOT COUNTED — NO CONNECTION on screen (`.hi-nc`) + the end card; the match's one GO spent with it.
- THE BOUNCE CHECK: `e2e-play-bounce.mjs --game highrise` (Chromium 34/34, WebKit 22/22) + `host.js#playSoloNow`: the failed-start message + leave only while the phone is still in that start's room. THE INITIATE MESSAGE (`game-options.js#saidNothing`).
- Lab only: `/highrise-play` `&dpr=2` · `&stutter=1`; `night.js#upRange` skips an empty range.

## THE HOUSEKEEPING + AUDIO PASS (Nov 25, 2026 — docs/harbor/passes/housekeeping.md; no rules change, no /api change)
- A START THAT DIES SAYS SO again — on main, NOT DEPLOYED by this pass (it ships with the next tagged push) (`host.js#clearDeadStart` asks `starting.of(state.code)` — LAST MILE's lock object had switched the cleanup off: a start whose host died never came down, the guests stayed veiled; found by the cloud harbor run's `gameflows` B2, bisected to cf3d7271; `tests/dead-start.test.mjs`) + the stale `citydown` check boots `&nobundle`.
- THE FIRST REAL DEPLOY: the tagged push (53e3b6d8) FAILED in ~13 s and shipped nothing (a build command makes Vercel want its output folder NAMED); the hotfix 2331ca25 (`"outputDirectory": "."`) deployed — the live bundle, the page's `?v=` and the list's row are exactly the local simulation's (the read-only live check: the pass log).
- THE BOOT BUNDLE BUILT AT DEPLOY (the owner's decision, Nov 24 — the ONE narrow exception to "no build step"): `boot-bundle.json` untracked + ignored; `scripts/deploy-build.mjs` (vercel.json's `buildCommand`) writes the bundle, the page's `?v=` and THE CARRY's row in ONE step, checked against each other before + after (a mismatch fails the deploy); `--prune` takes the builders out of the output; `scripts/serve.mjs` answers the same three files from memory (`--raw`, `--root`); the builder reads LF. `tests/deploy-build.test.mjs`, `tests/integration/deploy-sim.mjs`, `BUNDLE_MISSING=1 e2e-bundle.mjs` → docs/harbor.md "THE FIRST-VISIT BUNDLE IS BUILT AT DEPLOY".
- SCREENSHOTS OUT OF GIT: every picture under `docs/` ignored; `tests/repo-growth.test.mjs` = LEGACY (the frozen 328) or a named REFERENCE (11) — nothing else; pass screenshots → `Downloads\NEON\<pass>\` → docs/testing.md.
- THE CLAUDE.md TRIM: 39,751 → under 36,000 bytes; 31 lines moved verbatim to their docs' "(moved Nov 25)" sections; coverage 0 missing.
- THE AUDIO FIXES → docs/audio.md "THE AUDIO FIXES (Nov 25)": `engine.js#onUnlock` one-shot + `audio/sfx-kit.js` (`lateGate`, `decodeOnce`, `leadIn`) · THE LEAVE CUT ORDER (`onLeaveCut(fn(left, why, late))`, `MEDIA_LATE_MS`) · failed loads forgotten after 8 s · JAYWALK's lead-in, its `onRebuild`, its nodes disconnected · the first tap's one blip · the lobby song through `musicInput()` · `ocLoop` · THE SONG CAP (`sw.js`: `AUDIO_SONG_MAX` 60 MB, `AUDIO_KEEP_NEWEST` 3). Five engine.js comment blocks → docs/audio.md (THE BOOT BUDGET held at 6,499 of 6,500 KB). `tests/audio-fixes.test.mjs`, `tests/integration/sw-audio-cap.mjs`.

## FREEFALL THE FIX PASS A — THE LOOK + THE FEEL (Nov 27, 2026 — docs/games/passes/freefall-fixa.md; no rules-file change)
- MAKE ROOM: FREEFALL's long comment blocks → docs/freefall.md "MODULE NOTES" (verbatim); three city headers → docs/harbor/boot-headers.md.
- THE LOOK LOCK (solo: the run's look; a match: the host's `game.look` on every phone) · THE DAY HUD (a navy fall, a white number, measured).
- THE WATER (Grok's ripple map, both looks) · the callouts up under the number · S14's words · the rail's names (the edge markers gone) ·
  ghost tags never overlap · THE MARK = D.
- `?fps=1`'s END-OF-RUN SUMMARY · THE SPIKE RULE (kit/tiers.js#ask `stay`) · SHARE's card on an idle moment.
- The title's dark hold + measured fallbacks · THE TAPPER (S12) · the deep lifted by night (S13) · the finish's share frame (N3) · N13 ·
  NEW BEST from floor 10 · the test page's SHARE busy state.

## THE END-BOARD SWITCH-ON (Nov 27, 2026 — docs/games/passes/endboard.md; no rules-file change)
- THE END-SCREEN BOARD (FREEFALL F5B + F5C's FINAL SHAPE — `js/ui/end-board.js`, ONE shared block) switched on per game through each cartridge's `END_BOARD`: JAYWALK (`jaywalk-solo`, LANES, AVG) · HIGH RISE (`highrise-solo`, FLOORS, AVG) · PRISM DROP (`prism-rush`, POINTS — SCORE RUSH only: `on(game)`) · OVERCLOCK (`overclock-quick`, POINTS — a QUICK run, solo only: `on(game)` + `match: false`, its 2-1-3 podium IS a match's top 3). NEON PAR, SLIPSTREAM, HOLD'EM untouched. FREEFALL pixel-identical (A/B against 72a9c8be).
- THE CONTRACT: `END_BOARD.on(game)` + `.match` (games/contract.js). `ui/final.js`: a MATCH with the block = the block IS the list (the console's own list + its per-player cause lines stay away); `.has-eb` folds the personal-best / world-rank plaques (F5B's call, shared). The block prints each board's own format (HIGH RISE's tower sort number → its floor); a 5+ character score column narrower so a 12-letter name stays whole.
- JAYWALK's + HIGH RISE's own YOUR TABLE removed (the block's ☐ FRIENDS ONLY = your table); "YOUR BEST n · AVG n" on both (the AVG off the room's mirror at once, the server's answer after). PRISM DROP's rush body drops its own top 3 + says "YOUR BEST n"; OVERCLOCK says "YOUR BEST n".
- THE OWNER'S ADD-ONS (9:23 + 9:46 am): the block wears each game's accent (`--fin` / `--fin-ink`; FREEFALL keeps its F5C pink; PRISM DROP by day its own day ink) · JAYWALK's YOUR SPLITS off its end screens (podium solo + match + the local end; the data, `keepOwnSplits`, the best splits + the daily's card kept).
- FITS ONE SCREEN from 375 × 667 (390 / 402 / 430 / 1440 × 900, both looks): each game's hero / cause / spacing tighter under 760 px tall; PRISM DROP's solo frame drops SOLO RUN · name · score (the moment says it), a match's winning board 5-pt cells on a short screen.
- HIGH RISE's STORED AVERAGE (server-side — JAYWALK's JT2 path): `core/boards.js` `avg: { days: 14, min: 5 }` + `core/match-report.js#highriseExtra` puts a counted SOLO run's FLOORS (never the sort number) into `pstats.av` — from this deploy; NO backfill (the stored results keep no per-run floor).
- ONE ICON PER GAME: HOW TO PLAY's tabs = `ui/mark-svg.js#markSvg` (the PLAY sheet's neon marks); `game-art.js` = the game card sheet's 120-pt poster only. CLAUDE.md: THE INBOX WRITE RULE.
- Tools: `tests/integration/endboard-preview.html` (every opted-in game's real end screen, a board fixture), `shots.mjs --probe`, `end-board.js#forgetReads` (E2E re-asks).

## THE CHAMPION LOOK PASS (Nov 29, 2026 — docs/harbor/passes/champion.md; no rules change)
- The weekly champion's card everywhere: the brushed-gold seal with the crown + its glint, CHAMPION · LV n / WEEKLY CHAMPION, the breathing gold frame + its gleam — once, in the shared card code; a live slot first.
- The record rides on `today` + THE BOARD's answers (no socket on the title); the server's mark on the champion's profile for the room + the player page.
- e2e-taps: the ☰ menu's rows act on the press + lift; the check judges the row the finger pressed.

## THE FREEFALL CITY PASS (Nov 28, 2026 — docs/harbor/passes/freefall-city.md; no rules change, no /api change)
- FREEFALL ON THE SIGNS: `SIGN_HOLD = []`; a roof sign = FREE / FALL stacked (FREE `#ff4fa8` · FALL `#27e0e6` — `SIGN_ACC` / `SIGN_ACC2`); the speakeasy blade = FREE over FALL in ONE column (`BLADE_COLUMN` + `BLADE_AS`); never the hotel blade; its day face = enamel (rose + sea-cream on petrol-teal, gold leaf — `DAY_PAINT.freefall`). Every city mark painter reads a tube's own width (`t.w` — FREEFALL's thin core).
- THE ROW FACES (`core/harbor-trivision.js#ROW_FACES`): HIGH RISE's "lit by its GAMES row" face made ONE path; FREEFALL's OPEN NOW billboard (`screens/harbor/freefall-art.js`, lazy); the rotation FREEFALL → HIGH RISE → JAYWALK → HOLD'EM, the board opens on FREEFALL.
- SIX NAMES ON FOUR SIGNS: the week's rotation stepped 0 · 3 · 0 · 3 with six names — it now steps past a wrap (every game up each week).
- THE BOOT BUDGET not raised (6500 KB; 2.3 KB left after the pass).
- THE END SCREENS (the shared frame + block): the XP = ONE line under SHARE · HOME (`.final-xp`); `END_ACCENT` (THE CONTRACT) — JAYWALK's end screens in its sneaker red; GLOBAL TOP 3 + ☐ FRIENDS ONLY; THE DECO MEDALS for 1–3; FRIENDS = the whole table in a three-row window; the block grows into the room (`container-type: size`, 46 → 72-pt rows); `END_BOARD.soloCounts: false` → THIS BOARD COUNTS ROOM MATCHES (OVERCLOCK, PRISM DROP); the foot over THE YOU ROW's glow; OVERCLOCK's 2–3 player match on one screen.
- THE LATE PROOF CHUNK: a refused proof write after the room / the match = the quiet `late-proof`; the writer sends nothing once the phone left its room (never a kick).
- ONE game accent table (`core/marks.js#GAME_ACC`): the PLAY shelf's JAYWALK + HIGH RISE glowed ice — title.js's table had no key for them.
- The duplicate-tab banner: full width, a rect, no pills, no slot id.
- Tools: the end-board preview takes FREEFALL, FRIENDS (a fake sign-in — it never rendered there before) + `&many=1`.

## THE CHRISTMAS SIGN (Nov 30, 2026 — docs/harbor/passes/xmas-sign.md; no rules change)
- The art cleaned + baked (`scripts/build-christmas-sign.mjs`), the solid fir bank (`screens/harbor/xmas-sign.js`), the C9 bulbs + their baked pools, the twinkle, the Santa hat in two layers round the N's tube, THE CHRISTMAS ARC (`xmas.sign`), `&force=sign-xmas`.
- The City 1.0 drawn Christmas dressing (the C9 wrap, the hat, the red / green tubes) deleted from title.js.
- The inbox: THE BOARD's DAILIES THIS WEEK = best 5 of 7 (`core/overall.js`); `neon-tabs.js` never scrolls its row under a finger; `wk-board-taps` on the real eight-tab row.

## PRISM WRAP (Nov 30, 2026 — docs/games/passes/prism-wrap.md; no rules change)
PRISM DROP's last pass: e2e-drop's "ended by the bound" was a real race (the phone's own `today` settled its open run 15 s short — `open` + settleRun), the tier pin + THE SIX SKINS' frame report (crayon's crumbs + its first clear fixed), the host audit re-proved, a solo SCORE RUSH counts on prism-rush, THE ROOM WINS' cap (2 free), 8:00 · 250 LINES, SHARE YOUR RUN built before the tap (PRISM DROP + OVERCLOCK), the share canvases freed.

## OVERCLOCK PASS 9 — OC9 (Nov 30, 2026 — docs/games/passes/oc9.md; rules changed: rooms/{CODE}/ocnext/{match}/new + got)
The match end screen on the console's shared block (THIS MATCH; everyone tied = no medals), a ~3 s demo for every challenge, THE FIRST-TIME RULES CARD (≤ 15 s, everyone's GOT IT), the after-challenge header, COLOR CLASH's rule big, every slanted answer piece whole.

## THE CHAMPION + PANEL FIX (Nov 30, 2026 — docs/harbor/passes/champion-panel.md; no rules change)
The weekly champion's announcement held back by the old rule's marks (a new seen key) + every other silent way in; played / not played on /admin; CITY PREVIEW always in the owner's ☰; the direct panel links.

## THE CHRISTMAS PROMENADE (Nov 30, 2026 — docs/harbor/passes/xmas-prom.md; no rules change)
- `scripts/bake/xmas.mjs`: the tree + the presents baked with real bulb light (float batches added up); `screens/harbor/xmas-prom.js` draws them; `xmas.prom` + `xmas.ceremony` in the timetable; the bows in the benches' sprites; the two trees' lights.
- The inbox: THE CHAMPION'S ANNOUNCEMENT — seen only once the name has shown, never a silent stop (quiet counts), the owner's status + CLEAR MY SEEN. Found: /admin's counted line answered only five of its kinds — the whole list now.

## JAYWALK TAP (Nov 30, 2026 — docs/games/passes/jaywalk-tap.md; no rules change)
The view holds a tap until the engine can take it (2 hops waiting at most, 200 ms, the run's own ticks): three quick taps = three hops, a mash is trimmed before it is logged; the engine, the proof and the judge untouched. THE TAP FRAME: the next lane's number baked ahead, a hop's sounds armed ahead, a live touch taken whole, the proof chunk off the landing. THE TAP METER in the lab (`&hud=1`).

## FREEFALL WRAP (Nov 30, 2026 — docs/games/passes/freefall-wrap.md; no rules change)
FREEFALL's last pass: THE HUD STUCK IN THE CORNER (never measured from a hidden / 0 × 0 page or under the end screen; looked at again on the way back) · a match's LAST 10 s (the big clock, a pulse + a tick a second, THE BELL at 0) · THE HELD WINNER (a held run never takes a match's win — the best non-held run does: FREEFALL · JAYWALK · HIGH RISE).

## JAYWALK SEASONS 2 (Nov 30, 2026 — docs/games/passes/jaywalk-seasons2.md; no rules change)
HALLOWEEN by the city's own calendar (pumpkins from Oct 1, more each week; the last week's jack-o'-lanterns, gravestones + purple fog; the pumpkin head on the 31st), SPRING (cherry blossoms, petals, blooming planters), THE FOURTH OF JULY (red / white / blue, the 10 pm finale); the lanes run to the foot of the iPhone's screen; the gold NEW DAILY BEST only on the try that is it; a HELD run says YOUR SCORE IS BEING CHECKED; the match grace 9 s; the pink sunrise to 12°; the TAP meter never times a refused hop (the owner's 383 ms); the three open inbox entries closed.

## HOLD'EM HE11 — THE FIX PASS (Dec 1, 2026 — docs/games/passes/holdem-he11b.md; no rules change)
- The board's cards are real playing cards (the classic pips + the court figures, a bold jumbo index); dimmed cards stay solid; a deeper club green.
- ONE EXIT BUTTON under the ☰ (the host's choice card: LEAVE TABLE — the room passes on — or END … FOR EVERYONE); NO PILLS on the table.
- e2e-rematch green again: THE LATE WALK BACK (`host.js#backToLobby`, since fec12559) + the test's own moved-on live table (since 22aeb54f).

## THE BOOT CLEANUP (Dec 1, 2026 — docs/harbor/passes/boot-cleanup.md; no rules change)
- The white flash: no frame of ours is light in any load cast; iOS's own blank launch screen was — twelve dark launch pictures; the NO LIGHT FRAME check.
- NOTHING STARTS COLD: the legendaries, THE CHAMPION's night B, the fireworks' engine, the crowd's hold; the load's + a return's long frames.
- The tiers: a remembered step to the next 4 am, known causes never count, an iPhone's picture kept at 2×, THE TIER row + RESET MY TIER.
- The wheel + its reflection every painted frame, in step; by day the fir bank in with the load; the boot 6,439 → 6,408 KB (the engine + the Christmas wiring lazy); BATTERY; the cloud's /api red.
- THE ADD-ONS (Dec 1): the once-a-second look no longer reads a fresh bake back (the owner's 3.2 s stall, 11 s after the reveal); a layer's paint in its own slices (the Chromebook's 694 ms swap → ≤ 141); a gap that began blurred is no stall ('blur-gap'); the STALL report = focus · lazy imports · long tasks; an old tier record forgotten; A LATE ROUND WRITE = the quiet 'late-round', never a re-publish row (e2e-oc-late.mjs).

## LIGHTS OUT — P1: THE NETWORK SPIKE (Dec 2, 2026 — docs/games/passes/lightsout-p1.md; docs/lightsout.md; RE-PUBLISH: YES — `lo/{match}`)
- A new game (a co-op alien-invasion horde shooter, 2–4 players + solo — the owner's decisions: docs/games/plan.md "LIGHTS OUT"); P1 of 10, no art, not in GAMES.
- THE PURE ENGINE: 20 ticks a second, integers only (fixed point), 16 directions from a table, the world in typed arrays (zero garbage in a tick), a hash every 10 ticks; the spike's rules (move, auto-aim, lock-on, one test gun, aliens from 3 beam points, DOWNED + bleed-out + revive, SECOND WIND, waves, THE CEILING 30:00).
- THE LOCKSTEP NET over `lo/{match}`: only inputs travel (a chunk = 2 ticks, a write every 100 ms); THE INPUT DELAY 4 ticks (2–8); THE STALL (a tick runs only when every seat's slot is in the database — own chunks too); THE IDLE MARKER (first writer wins, the rules check the 3 s of silence + exclude a chunk at that key); THE WAKE (through the log); the catch-up from tick 0; the hash compare + the alarm.
- THE SERVER's REPLAY: `/api/report { lo }` (no new function) replays the log through the same engine; a 30:00 4-player run in 34 ms; writes nothing.
- THE LAB /lightsout-lab: the plain canvas, HOST / JOIN by code, bots each on their own connection in a Web Worker, THE NET PANEL, ?delay ?desync ?drop ?back ?watch ?auto ?mins.
- THE NUMBERS: 2,000 seeds × whole runs on two engines; Node = Chromium = WebKit; 0 desyncs, replay = live every run; 12 writes / s a player; a 4-player room 55 MB down an hour (the free plan: 25 rooms at once by connections, ~1,100 ten-minute runs a month by download). The real-database stall numbers: not measured (the rules were not published during the pass).

## LIGHTS OUT — P2: NET FEEL (Dec 2, 2026 — docs/games/passes/lightsout-p2.md; docs/lightsout.md; RE-PUBLISH: NO)
- WHY: the owner's first real-network run (his iPhone, home Wi-Fi, the live database, + 2 bots on the same phone): P1 at delay 4 = 3.19 stalls a minute (over the 2 a minute line), the longest 1.8 s, "clunky / slowly responsive". The new pass plan puts NET FEEL before the model check (docs/games/plan.md).
- THE FEEL RULE: your OWN trooper always answers your thumb at once (the next frame), whatever the network does; freezes are the last resort. The own-ack gate stays for the CONFIRMED world — prediction + rollback live on top of it.
- THE INSTANT OWN TROOPER (`feel.js`, view-only): the drawn own trooper = the world's + the player's own pending inputs re-applied on a scratch copy with the engine's own move (`engine.js#moveTrooper`) + the thumb's direction now; eases to the truth in ≤ 150 ms (a gap over 96 pt snaps); the own shots + the aim line start from it; `?predict=0`.
- ROLLBACK (`lockstep.js#predict`, pure; the engine untouched): THE PICTURE's world runs ahead of the confirmed one to the clock on predicted inputs (a known slot = real · own = the real input · missing = that seat's last move); a wrong guess = the snapshot before it restored + the rest run again in the same call; a ring of snapshots made once; THE MAX ROLLBACK WINDOW (30 ticks — it started at 10; past it, the old stall). Hashes, idle / wake, the end, the server's replay read ONLY the confirmed world.
- THE HONEST MEASURE: every wait classified (OWN ACK · REMOTE · THROTTLED; a hang's "every seat late at once"); FREEZES apart from ROLLBACKS; the NET panel (each line fits 390 pt); the thumb meter; the re-run bench; a real second device (the join link, a line a seat); `?spike=N` `?rollback=0|N` `?delay=1…8`; `lightsout-measure.mjs --rollback --spike --delay` + the hang log.
- THE NUMBERS (the real database, the Beelink; sessions side by side): the line hangs ~2 times a minute for ~1.1 s, every seat at once (the same with one session alone; cause not pinned down). FREEZES a minute — delay 1 + rollback 30: 0 · 0 · 0 (2 / 3 / 4 players, 10 min each; with `--spike=1`: 0.05 · 0 · 0); P1's setup beside it: 2.81 · 3.27 · 3.77. THE DELAY = 1 (rollbacks 2 ticks deep at p95); THE WINDOW: 10 → 1.75 freezes a minute · 20 → 0.98 · 30 → 0.19. Thumb → drawn move p50 13 / p95 16 ms (`?predict=0` at delay 4: 226 ms). The deepest re-run at the alien cap: 0.63 ms under a 4× CPU throttle. 25 live sessions: 0 desyncs, every replay = live.
- THE PROOFS: 2,000 seeds — rollback heard late with spikes = plain lockstep's final hash + hash log (1 in 10 against a full re-run after every predict); Node = Chromium = WebKit for the rollback sweep too; zero garbage (source + run time); idle / wake / refresh / late join / the desync alarm both ways; the lab's E2E 72 checks.
- THE CALLS: the delay is each phone's own number (`meta.d` keeps what the rules take — no rules change); the window 30 instead of the 10 it started at; a measured session's bots give up; the measure tool removes its last match.

## LIGHTS OUT — P3: MODEL CHECK + PACKER (Dec 2, 2026 — docs/games/passes/lightsout-p3.md; docs/lightsout.md "THE MODELS (P3)"; RE-PUBLISH: NO)
- THE PACKER (`scripts/build-lightsout-assets.py` → `assets/lightsout/`): the trooper 2.36 MB → 219 KB · the walker 1.48 MB → 116 KB · the swarmer 1.06 MB → 83 KB · the brute 4.53 MB → 215 KB · the overlord 4.34 MB → 310 KB · the mothership 3.34 MB → 100 KB · the scout 2.07 MB → 112 KB; one quantized mesh a file, faceted models without normals, vertex colours or ONE 512 texture + the glow, fingers folded, the kept clips baked as poses with their in-place speeds, a seam-safe quadric decimator, the cape's sway weights; byte-identical on a re-run (a sha256 manifest).
- DRAWING THE HORDE (`models.js` · `horde.js` · `bosses.js`, a VIEW): pose-texture skinned instancing — one draw call an enemy type, the troopers too (the player's colour on the armour); glow twins on layer 1 + the bloom; the death burst (Kenney's particles, one GPU pool, pre-warmed); THE SWARMER NEVER STANDS UP (flash + knockback, the lunge, the collapse in code); the overlord's hover / land / slam / cast + its cape in the vertex shader; the ships re-tinted; zero garbage in the frame; the tiers.
- THE MODELS LAB `/lightsout-models`: the lineup on the tilted game camera (the trooper a thumb tall), every clip a button, the brute's AIM big, the stress scene (64 aliens + 4 troopers + the brute + the overlord + the mothership), the panel; 60 fps at 4× CPU on the Beelink's Chromium, 32 draw calls by night.
## LIGHTS OUT — P4: CORE RULES (Dec 3, 2026 — docs/games/passes/lightsout-p4.md; docs/lightsout.md "THE RULES (P4)" · "THE BOARD" · "THE SIM"; RE-PUBLISH: NO)
- THE RULES, all in the pure integer engine (`engine.js` + `tuning.js`; 26 seeded tests): the rooftop (two roofs, the gap, THE WALKWAY, solid cover that stops slugs + sight) · THE STARTING GUN (RAILGUN: a slug through a line · LASER: a beam on the closest — the same 50 a second; the pick travels as an input byte) · the stat rows + six stub cards · the aliens (all through the beam at the active points, the order from the seed; walking into one hurts; the walker's swipe, the swarmer's packs + lunge, THE BRUTE'S WARNING + stomp from wave 5, THE OVERLORD's landing / SLAM / CAST / half-health phase; they walk round cover; counts by players, the 64 cap) · the run (a wave ends when cleared → the heal + THE PICK, 10 s, solo no timer; wave 4 THE WALKWAY, 7 THE CRASH, 8 THE BLACKOUT, 10 the overlord = LIGHTS ON, OVERTIME with CALL IT A NIGHT, THE CEILING) · DOWNED (crawl, 15 s, the 3 s revive), solo's second wind · THE DROP-OUT RULE (8 s → the lockstep's AWAY byte: protected, not counted; only the lockstep can say it) · the awards.
- The state on ONE memory block (a snapshot = one copy): the deepest rollback at the alien cap 1.7 ms at a 4× CPU throttle.
- THE LAB plays the real run: the gun pick, THE PICK's sheet, THE OVERLORD's bar, the end card with the awards; the gray-box view (every telegraph in red, the laser, THE BLACKOUT); PRACTICE = a LOCAL run (`lab-local.js`: the same net over a tree in the page) with bots that move, revive and pick, `?wave=N` + `?god=1` (never off the phone).
- THE SIM (`scripts/lightsout-sim.mjs`): 2,000 seeded bot runs — THE OVERLORD beaten at 9:37 solo · 9:43 · 9:48 · 10:08 with four; nothing stuck, nothing at THE CEILING; the bots are sharp (the difficulty is P5's).
- THE BOARD's verdict (`api/_lib/lightsout.js#loJudge` + `js/games/lightsout/hold.js`): the row a run WOULD write (solo / team = the wave reached), A SEAT IS NOT A PLAY, THE COPYCAT, THE HOLD — the switch OFF; the write itself waits for the GAMES row (the go-live).
- THE BOSSES' LOOK FIX: the brute + the overlord at their full delivered mesh (7,643 / 14,503 triangles; all seven models 1.13 → 1.34 MB), the brute's AIM 15° up; the models lab's `?count=` to 128 — 60 fps at 4× CPU on the Beelink at every count.
- Proofs: Node = Chromium = WebKit on the new rules (400 seeds + three logs) · the 2,000-seed replay + rollback sweeps on the new rules · the lab E2E's `p4` section (30 checks).

## LIGHTS OUT — P6: THE WORLD'S LOOK (Dec 3, 2026 — docs/games/passes/lightsout-p6.md; docs/lightsout.md "THE WORLD" · "SOLO RUNS ON THE PHONE"; RE-PUBLISH: NO)
- SOLO NEVER WAITS ON THE NETWORK (`net.js`: `solo`): the owner's 5G panel was right on every line — a solo run went through the own-ack gate like a room (2,466 waits, one past the rollback window = the freeze). A one-seat run now counts its chunk the moment it is sampled; its log leaves behind it (one write a second), the end waits for it, the server replays the tree as before. Measured with 30 % of the writes hung: 58 waits → 0, 12 writes a second → 0.9; the line cut 14 s: 0 freezes, both replays = live. A room of two or more is untouched.
- THE WORLD (`look.js` pure · `world.js` · `view3d.js`, a VIEW — the rules + the hash untouched): the rooftop in code at the arena's real size (the floor's paint + glow maps made at the start, the cover on P4's exact footprints, the helipad, the railings — cyan by night, plain metal by day — the walkway as a drawbridge, the wreck); the two approved skylines as a far band (the packer's `--only=world`); the streets below in code (instanced blocks, lit windows, street lamps, traffic moved in the vertex shader); NO REAL LIGHT FOR A GLOW (light pools + flashlight cones are shaders).
- THE LOOK RIDES IN THE SEED (bit 0 night, bit 1 the variant): the host's AUTO · DAY · NIGHT + NOON · GOLDEN HOUR · DEEP BLUE · PURPLE-PINK — locked for the match, the same on every phone, no rules change.
- THE MOMENTS, each a function of the engine's state (a fresh view draws the same frame of them): wave 4 the walkway slams down + the lower roof's lamps one after the other · wave 7 the scout streaks across the skyline into the corner (a flash, a short shake, the wreck burning green) · wave 8 THE BLACKOUT (night: the city's lights cut; day: the mothership over the sun; a flashlight cone a trooper; the aliens' green glow) · wave 10 the helipad lit for the overlord's landing.
- THE GAME's VIEW: the camera fixed at 50° on the whole roof; the cast from the state through P3's horde; every telegraph / shot / ring as ONE instanced mark mesh inside the 3D picture; the tiers (FREEFALL's); the background at half resolution; no MSAA on a sharp screen; THE BLOOM PASS DRAWS TWINS + the lights on every layer (three.js's own 4 MB/s of garbage gone).
- SPEED (the Beelink's Chromium ON ITS GPU, 390 × 844 @3, 4× CPU): 60.0 fps, 0 late frames by day + by night at waves 4 / 7 / 8 / 10 with 64 aliens + 4 troopers + every gadget; the busiest frame 31 draw calls; the lightsout code makes 0.11 KB of objects a second. The first measure's 42 fps was the E2E drawing WebGL in software (`--only=p6diag` named it).
- The lab plays on it (`?view=2d` = the gray box; `?fps=1` the meter's line for a real iPhone; `?look=` `?sky=` `?tier=` `?bg=full` `?hud=0` `?cut=`). Credits + the budget lines (16 modules / 350 KB · the first wave's download 678 of 750 KB).

## LIGHTS OUT — P7: FEEL (Dec 3, 2026 — docs/games/passes/lightsout-p7.md; docs/lightsout.md "THE FEEL RULE" · "THE ENGINE" · "THE GAME's VIEW" · "THE DIFFICULTY TARGETS" · "THE SIM"; RE-PUBLISH: NO)
- THE OWNER'S VERDICT after P6 (his iPhone): "It's alright. I'm not impressed. I beat it the first time I tried … Controls are a little clunky" — "the stick is too big, you have to make big motions." His call: STOP the look work, a FEEL pass first; the pass plan is now P7 FEEL · P8 characters + effects · P9 title + end + sound · P10 go-live · P11 review · P12 fixes. (The prompt arrived cut off inside GROUP 2: the camera, the difficulty and the juice were built from Step 0's rules, each a named call behind a lab switch.)
- THE STICK (`tuning.js#STICK`; `?stick=s|m|l|p6`): floating (the lower two thirds), a SHORT THROW (30 pt), IT FOLLOWS THE THUMB (its base slides along: a reversal is a 60 pt flick — P6's base stayed where the thumb landed), a 3 pt dead zone, a thin ring + a dot.
- FULL-ANALOG (`engine.js`): a move = one of 64 directions × 3 speeds, in the SAME one byte a tick (0 … 191 a move · 192 stop · 193 … 220 a half while the last move goes on / stops · 221 keep · 255 away) — the chunk + the database's rules are P1's. The aliens, the bots and the tests keep the 16 (every 4th of the 64). `S.tmv` (the move of the tick; hashed). THE HOLD's turn = 4 of the 64.
- THE THUMB'S INTEGRAL (`feel.js#createThumb` · `ownNow`): a tick's byte = what the thumb WALKED up to that tick's boundary, the rest carried — the drawn own trooper is the thumb's whole walk up to this frame: it starts in the frame the thumb moves, STOPS DEAD in the frame it lifts, never slides back (P2's way eased back after every stop + turn: `?accel=eased`); the walk is the thumb's exact angle (31° → 30.95°; the 16: 22.5°).
- FACING (`view3d.js` + `horde.js`'s `LO_TWIST`): the body + legs face the thumb at once, the upper body + the gun swing to the aim (a twist above the belt in the skin's shader), backwards when the aim is behind the run (`?face=aim` = P6's).
- THE CAMERA (`view3d.js#CAM`): it follows the own trooper, 72 pt tall on an upright phone (P6: ~42), glides, stops at its limits; the sky band a fixed height (`?cam=roof` = P6's · `?tall=N`).
- THE DIFFICULTY (`tuning.js`): every bot profile up a rung (a real first-timer = the DECENT bot, a real decent player = the SHARP bot) — faster aliens (the late swarmers outrun a trooper), harder hits, + 24 % health a wave, swarmers from wave 1, the brute from wave 4, the overlord 5,000 / faster. The sim (2,000 runs each): the SHARP bot beats the overlord 31.9 % solo · 52.5 · 62.4 · 61.1 % as two · three · four; the DECENT bot solo goes down at wave 7 (p10 5 · p90 10); a win at 10:23 – 10:56; 0 at THE CEILING.
- BASIC JUICE (`view3d.js#JUICE`; `?juice=0`): the hit's shake (never with reduced motion), the hurt edge, the muzzle flash, hit sparks, a kill's ring.
- Proven: the unit tests (the byte, the 64 × 3, KEEP, the thumb's integral at 30 / 60 / 120 fps + jitter + delay 1 / 2 / 4, the hold's turn) · `lightsout-lab.mjs --only=p7` (70 checks, a real thumb by CDP touches: the stop is 0.00 pt of drift, thumb → drawn move p95 18 ms). NOT proven: the owner's iPhone; the difficulty for real players (one run set the reading).

## SIDEWAYS — P1: THE FEEL LAB (Dec 3, 2026 — docs/games/passes/sideways-p1.md; docs/sideways.md; RE-PUBLISH: NO — zero server writes)
- THE OWNER'S DECISIONS (docs/games/plan.md "SIDEWAYS (Dec 3)"): a HOLD-input driving game on an elevated highway above THE HARBOR — HOLD = drift, RELEASE = straighten, off the road = out, ENDLESS, the score = CORNERS CLEARED; id `sw`; pass 1 = THE FEEL LAB only.
- THE ENGINE (`js/games/sideways/` tables · tuning · course · engine — PURE + INTEGERS ONLY): fixed point (1,024 a metre), A16 angles, a quarter wave of sine baked as integer literals (`scripts/build-sideways-tables.mjs`), 60 ticks a second; the road = its centre line sampled every half metre, straights + corners inside a ± 50° band around up-the-screen, built ahead into a ring; HELD = the heading turns toward the next corner's side (taken at the press), the moving direction closes a share of the gap (the slide); RELEASED = the slide settles + THE STRAIGHTEN; OUT = the centre past the painted edge + THE GRACE; a run = (seed, the flips' ticks), `replay` = the same step.
- THE SIM (`bot.js` · `scripts/sideways-sim.mjs`): THE ACE (a look-ahead that never flips its thumb twice in a tenth of a second) + four skills with a human's timing. THE LINE IT FOUND: a corner is clearable only when its radius is over the car's own circle (speed / turn rate) — THE CURVE keeps 1.18 ×. 200 seeds: the ace never out from the start / 3,700 m / 7,000 m; sharp p50 204 s · decent 103 s · casual 66 s · rookie 38 s.
- THE LAB (`/sideways-lab`): open, unlisted, zero server calls; hold ANYWHERE (pointer events, non-passive; no callout / selection / zoom / scroll); the press counts at the next tick and the car is drawn turning in the next frame (the latest tick + the part of the next already passed, with the thumb as it is now); CORNERS on top, OUT + one pink tube; THE PANEL: THE FEEL METER (fps, p95 / p99, spikes, PRESS → DRAWN), the seed, the switches (`?turn= ?grip= ?assist= ?speed= ?from= ?look= ?car= ?paint= ?seed= ?bot=`), THE REPLAY LINE.
- THE VIEW (three.js 0.160, the readable build): an angled overhead camera that follows + leads; the deck, the barriers, piers to the water, a skyline of blocks; DAY = a real sun + shadow map, NIGHT = neon barrier tubes, the car's lamps + glows + underglow, lit windows, a half-size bloom of twins; skid trails from the rear wheels' real places; zero garbage in play.
- THE CAR: "80s Car" by Nick Ladd (CC BY 3.0, via Poly Pizza — `assets/sideways/models/CREDITS.md`), the owner's file byte for byte; our own reader → 7 pieces; the Paint material = the colour; the wheels spin by the distance; scale 3.6 (arcade size: 72 pt long at 390); `?car=box` = the placeholder.
- Proven: unit (the table, the lint, the course, the drift, the log, the page as source — 17 tests + the 360-seed sweep) · `sideways-cross.mjs` (240 seeds: Node = Chromium = WebKit) · `sideways-lab.mjs` (a real thumb by CDP touches: PRESS → DRAWN p95 1 frame / 17.2 ms; 60.0 fps at 4× CPU by day + night, 20 – 21 draw calls with either car; the lab's own code ≈ 2 KB of objects a second; WebKit: the page, a held press, a run, the replay line).

## SIDEWAYS — P2A: THE FEEL FIXES + THE SKY (Dec 3, 2026 — docs/games/passes/sideways-p2a.md; docs/sideways.md; RE-PUBLISH: NO — zero server writes)
- THE OWNER'S DECISIONS AFTER P1 (docs/games/plan.md): "we're onto something good"; the car's size + THE STRAIGHTEN stay; a correction tap must never turn the car into the wall → three steering modes to compare; bridges = THE GEAR UP GATES; 8 sky stages, clouds below the road, the water reflecting the sky, the road always crisp; PERFECT + the sounds = P3; the real bridge + the title = P2B.
- GROUP 0 — THE STEERING (`tuning.js` · `engine.js` · `bot.js`, pure integers): the mode is PART OF THE RUN (its table → its replay + its hash from tick 0). ROAD-AHEAD (the default): at the press, the side of a look-ahead point on the centre line 20 m up the road, seen from the nose — the sign of a cross product; inside a 0.75 m deadband the upcoming corner's side; kept for the hold. SPLIT: the half of the screen the thumb is on. NEXT: P1's rule, proven unchanged on P1's road (40 recorded runs + their logs). THE LOG V2: the input events, `tick * 4 + the input` (0 let go · 1 held · 2 left · 3 right) — SPLIT's side rides in it; refused: a side outside SPLIT, a bare hold inside it, an event that changes nothing. The bots speak their run's steering.
- GROUP 1 — THE STAGES + THE BRIDGES (`tuning.js STAGES` · `course.js`): the curve by distance → 9 stepped rows (P1's curve at each stage's middle); a stage = its corners at ONE speed (≈ half a minute), its last corner THE RETURN (the road back to exactly straight-up), then a BRIDGE straight up the screen (70 – 105 m, 3.3 – 3.5 s); GEAR UP two fifths across: the speed + the width climb to the next stage's over the rest of the span. The road's samples carry the speed (`pv`), the stage (`pg`), the bridge (`pb`); the car reports `stage` · `bridge` · `gearTick`. `?from=` now counts stages.
- GROUP 2 — THE SKY (`scripts/build-sideways-assets.py` → `assets/sideways/sky/` + the GENERATED `js/games/sideways/sky-data.js`; `view.js`): the owner's delivery is only read — the 8 stages at their real 1280 × 720 (WebP q 96, 842 KB; a sky that would band or a stage off its master's horizon fails the build), the clouds' atlas (11 clouds, 33 KB), each stage's palette measured off its picture. ONE backdrop band at full sharpness with mipmaps (the picture across the screen: an upright phone shows the whole sky at 91 % of its size, a wide window its lower rows); two stages mixed by one number — a GEAR UP crossfades over 2 s, N1 → N4 and D1 → D4 looping, `?stage=1..4` pins one, the GAME LOOK picks night / day live. THE WATER 70 m below: FREEFALL's ripple map in the world, the sky's own picture mirrored about the horizon + the sun's glitter path — no second render. THE CLOUDS: three drifting layers below the deck, ONE instanced draw, tinted by the look + the stage. A placeholder bridge (two towers, straight cables); the piers sink into the clouds; P1's skyline blocks are gone.
- GROUP 3 — THE FIXES: FULL SHARPNESS (the canvas at the phone's own pixel ratio, 3×; THE SOFT PASS — water + clouds — at half; the bloom at CSS size; the kit's tiers, a step only at a quiet moment) · THE STUTTERS (everything decoded, uploaded and drawn once BEHIND THE OPENING; the sun's map once a frame; THE STUTTER METER names every frame over 20 ms — road · pic · shader · dom · gear · tier · look · frame; the page is not written while the car is driven) · NO PILLS (the OUT card's DRIVE AGAIN = the shell's end-screen bar).
- THE NUMBERS (the beelink, the canvas at 3×): a WHOLE 75 s run at 4× CPU through two GEAR UPs — 0 frames over 20 ms, night + day (P1's code, the same run: 1 – 3); 60.0 fps on the hardest road, 21 / 22 draw calls; PRESS → DRAWN 1 frame. The owner's iPhone's 34 stutters in 44 s did NOT reproduce here on either code — his panel now names them.
- THE SIM (200 seeds a mode): THE ACE never out in any mode, from the start + on the hardest road; NEXT stays near P1 (the mid bot ≈ 2 min, the sharp ≈ 4); ROAD-AHEAD + SPLIT are easier for the mid bot (≈ 2 min 45 s) — the pass log's table.
- Proven: unit (the stages + bridges, the three modes, the log V2, the page as source incl. the sky files' real size) + the 360-seed sweep over every mode × stage · `sideways-cross.mjs` (Node = Chromium = WebKit, the course itself too) · `sideways-lab.mjs` (steer by real touches, sky, stutters, every stage's shot at 390 / 402 / 430) · the smoke test with THE PAGES LOAD.


## SIDEWAYS — P2B: THE TUNE + THE ROAD (Dec 4, 2026 — docs/games/passes/sideways-p2b.md; docs/sideways.md; RE-PUBLISH: NO — zero server writes)
- THE OWNER'S VERDICT AFTER P2A (docs/games/plan.md): SPLIT feels the most natural but one-handed play matters → BOTH a PLAYER SETTING, NEXT dropped, the two tuned to the same difficulty; TOO EASY (a first run of 70 corners / 187 s, a slow start) → a first run ≈ 45 – 60 s · decent ≈ 90 – 120 s · great 3 + min, the road harder first (no obstacles yet); THE GHOSTING (glowing tube lines in the wrong places at night); a CALM CAMERA switch.
- GROUP 0 — THE GHOSTING (`view.js`): THE CAUSE — the bloom's twins had their world matrix copied from their originals, but three.js 0.160 works a child's world matrix out again whenever its parent was just updated, and a Scene with matrixAutoUpdate on is "just updated" every render: the glow was drawn WITHOUT THE ROAD WINDOW's PLACE (the window's origin off: 24 m at the start line, then a metre more a metre driven). THE FIX — the glow's scene never works a matrix out + a twin carries its original's world matrix in both its matrices; + the depth pre-pass: the glow target has a depth buffer, the occluders are drawn into it first. THE PROOF — the finished picture read back (the same frame without the glow, then with it): 0 glow cells away from a visible source in 27 pictures at 390 / 402 / 430; `?glow=p2a` shows up to 19,317; a wall across the road: 0 with the occluders, 2,144 without.
- GROUP 1 — THE STEERING SETTING: TWO THUMBS (SPLIT, the default) · ONE THUMB (ROAD-AHEAD); NEXT removed everywhere; LOG V3; a two-choice control on the start line + the OUT card (two plain rectangles, the one in force marked), remembered on the device, `?steer=one|two` for a visit, never in a run.
- GROUP 2 — THE RETUNE: the bots RE-RANKED to real thumbs (first = P2A's decent hands · decent = P2A's sharp · great = new); A FAST START (24 m / s, a 2.5 s straight, two gentle corners); 9 STEEPER, SHORTER stages (19 – 23 s: the hard road in about a minute); HAIRPINS, S-BENDS, BACK-TO-BACK corners (all f(seed); never a tight link into a corner of 76° +); the deck 7.2 → 5.8 m; ONE THUMB's look-ahead 21 m (it balances the modes). THE CURVE (200 seeds): first 56 / 53 s · decent 112 / 109 · great 202 / 210 (ONE / TWO THUMBS — within 6 % at every rank), the ace never out in either.
- GROUP 3 — THE CALM CAMERA (`?cam=calm`): the lead × 0.36 ± 5.5 m (normal × 0.62 ± 11), eased in, no shake at OUT, no body roll; the normal camera unchanged.
- GROUP 4 — THE ROAD: the build reads the owner's delivery (never edits it) → the asphalt (colour + roughness in its alpha) + its normal map, the concrete + its normal map (191 KB), the lamp + the sign's frame byte for byte (Kenney, CC0). The surface = three.js's Lambert + the asphalt tiled in the world, THE PAINT drawn by its shader (the edge lines on the rule's edge at any width), NIGHT GLOSS (the tubes' colours along the edges, the headlights' lane — no second render); STREET LAMPS (instanced; by night a glowing glass + a pool on the deck — never a real light); THE CHEVRONS on the outside of sharp corners + hairpins, from the course's own `pt` samples (two bold arrows: black on yellow by day, amber neon by night). 60.0 fps at 4× CPU, 0 frames over 20 ms; 33 / 27 draw calls (P2A 21 / 22); three.js's garbage at P2A's level once no material served both an instanced and a plain mesh.
- THE TESTS: the unit suite; the 360-seed sweep (both modes × every stage); Node = Chromium = WebKit 13 / 13; the lab E2E whole (new sections: ghost · road; the setting by real touches; the calm camera); the smoke test with THE PAGES LOAD — the numbers: the pass log.

## SIDEWAYS — P3A: THE FIXES + THE FIRE (Dec 4, 2026 — docs/games/passes/sideways-p3a.md; docs/sideways.md; RE-PUBLISH: NO — zero server writes)
- THE OWNER'S NOTES AFTER P2C (docs/games/plan.md, Step 0): TWO THUMBS only — decided; the 8 neon pairs stay; the billboards "look dumb" → removed; the bridge looks good but NO FADE under the arch / crown; the title: a dark band behind the logo (night too), the text + button lower, a pair that never fights the logo; SIDEWAYS's accent = a deep ELECTRIC VIOLET; jet fly-bys on hold; the neon mark still open; P3 split: 3A the fixes + every visual effect · 3B every sound.
- GROUP 0 — THE FIXES: ONE THUMB (ROAD-AHEAD) out of the engine, the table, the bots, the sim, the lab + the tests (the input is a side or nothing; LOG V4) · the billboards out (`scenery.js#boardAt`, the model, the faces, the credits, the build's step — now `title` + `fx`) · THE BRIDGE's head solid (the fade out of the blocks' shaders, the twin, the shadow) · THE TITLE: a soft dark band right across the screen in both looks, drawn after the bloom; the logo up top, the car clear, the words + the bar + the best below it (nothing over the car at 390 / 402 / 430); the bar + DRIVE AGAIN + the OUT card in ELECTRIC VIOLET `#7614f5` (white ink, 6.6 : 1; 2.0 : 1 from PULSE's in light alone); the title's pair = SUNSET · GOLD RUSH · EMBER (`NEON_TITLE` — a run's first stage; the owner's four + TOXIC left out).
- GROUP 1 — THE FIRE (`js/games/sideways/fx.js`, new): ONE pool of 512 GPU sprites flown in their shader (Kenney's Particle Pack, CC0 — twelve sprites, `assets/sideways/fx/fx.webp`, 23 KB) + ONE mesh of ribbons, each with its twin in the glow's pass. THE BACKFIRE (a release after a real slide; patterns from the run's seed + the tick: one small pop · one big or two · a crackle of 3 – 4, sometimes ending on THE BIG BANG; the pair's warm colour by night; an event a pop) · tyre smoke · barrier sparks (the car's outermost corner within 10 cm) · skid marks glowing in each wheel's side of the pair · the tail lamps' light trails (longer with speed) · THE CHASE LIGHTS (the tube on the side of the next corner pulses toward it — the course's `ps`) · embers beside + below the deck. Nothing over the road ahead; the shake tiny, none with the calm camera; zero garbage; warmed behind the opening.
- GROUP 2 — THE MOMENTS: PERFECT in the engine (a tight line — never more than a quarter of the half width to the corner's outside — and an exit judged 18 ticks on, or where the next corner begins: moving within 6° of the road, the slide under 8°, the middle 35 %; the result, never the taps; in the replay + the result's hash) + its flash (0.85 s), tally, `N CORNERS · M PERFECTS`, the big burst · GEAR UP (the wave bright, three shockwave rings through the clouds, THE BIG BANG at the car's `gearTick`) · THE POP-UP HEADLIGHTS (the model's two pods hinged: down by day + on the title, up + on within half a second of a night start) · YOUR BEST (a gold line by the road's own shader at the device's best distance; the road ahead flashes gold) · THE CRASH (≈ 1.5 s, a tap skips it: the smash — sparks, shards, a fire burst, the tube broken — a breath of slow motion, the drop through the clouds with the camera over the car, the splash; the car is thrown clear of the road's image so the fall is always seen) · THE EVENTS (`fx.on`: popups · slide · pop · scrape · perfect · gear · best · crash · fall · splash).
- THE SIM (200 seeds, TWO THUMBS): great 110 · 210 · 368 s · decent 76 · 109 · 161 · first-timer 28 · 53 · 81 · novice 8 · 26 · 49 (P2B's curve, number for number); the ace never out 200 / 200 both ways. PERFECT: the ace 69 % of its corners (51 % on the hardest road) · great 26 % · decent 24 % · first-timer 13 %.
- THE BUDGET (the beelink, Chromium with the GPU, 390 × 844 @3, 4× CPU): a whole run with the effects — its GEAR UP + its crash — 0 frames over 20 ms, night + day; draw calls in the busiest frame night 39 → 43 · day 32 → 34 (`?fx=0` → on); nothing compiled, nothing loaded in a run.
- Tests: `tests/sideways-fx.test.mjs` (new) + the engine's PERFECT cases + the world / neon / lab files rewritten for the fixes; the cross-engine sweep carries the perfects; the lab E2E's new `fx` section (a whole run heard on the bus) + `two` (it was `steer`) + the title's band + layout read off the picture.

## SIDEWAYS — P2C: THE WORLD (Dec 4, 2026 — docs/games/passes/sideways-p2c.md; docs/sideways.md; RE-PUBLISH: NO — zero server writes)
- THE OWNER'S VERDICT AFTER P2B (docs/games/plan.md): everything felt good; BOTH steering modes stay a setting; THE LOGO = "DRIFT" (title v3, title-4-drift); P2C = THE WORLD, then P3 = THE WOW.
- THE SCENERY (`js/games/sideways/scenery.js` — new, PURE + INTEGERS ONLY, in THE LINT): where the world's pieces stand = f(the course) — `bridgeAt` · `towerAt` · `boardAt`; a hash of the run's seed + the slot, the road's own dice never touched (the road, the sim's curve, LOG V3 are P2B's).
- GROUP 1 — THE BRIDGE (`world.js` + `view.js`; the placeholder gone): the owner's two paintings built in code from Deco BLOCKS (one instanced unit box a draw: a taper, a day colour, a night neon) — two stepped Art Deco towers (legs OUTSIDE the deck; THE HEAD — the tall arch, the beam, the sunburst crown — spans the road and FADES as the car comes under it), the main cables in sweeping curves over both saddles, even hangers down to a cream side walk; by night neon rims + fins + arch, the cables as strings of lights, the rails lit — its twin in the glow's scene is its own occluder; a template a stage row laid behind the opening; `view.bridgeFlash(t)` = P3's hook (`?gear=flash`).
- GROUP 2 — THE TOWERS THROUGH THE CLOUDS: six Art Deco skyscraper tops, five tints, four neon pairs, a baked windows picture; ONE instanced draw IN THE SOFT PASS (under the road, between the lower clouds and the near ones — the clouds are two draws, the soft pass has a depth buffer); they follow the sky's stage + its crossfade; their glow kept under the screen's horizon line.
- GROUP 3 — THE BILLBOARDS: Kenney's billboard (CC0), its panel leaning back to the overhead camera, the three pictures in ONE picture; instanced; on the inside of the next corner, never by a bridge.
- GROUP 4 — THE TITLE SCREEN: the logo cropped at its own size, lossless, still on pure black, drawn by the view so the black vanishes (logo + (1 − its brightest channel) × the scene); a soft dark backing by day; the car parked on the start line; under it HOLD TO DRIFT, ONE pink bar, THE STEERING.
- THE ADD-ON — THE NEON PALETTES (the owner, Dec 4: "always the same pink + cyan"): the neon is a PAIR (eight: MIAMI · SUNSET · ULTRAVIOLET · TOXIC · GOLD RUSH · ICE · LAGOON · EMBER), a new one every GEAR UP — `scenery.js#neonAt`: the first pair + the order are the seed's (pure, in the cross-engine sweep); READABILITY FIRST — `NEON_OK`, a pair only on the sky stages where it stays clear (measured off the finished picture, ΔE, + the 32 shots looked at: the pinks off the magenta sky, cyan + ice blue off the teal one, violet off the purple one); THE WAVE — `view.bridgeFlash` carries the new pair up the bridge at every GEAR UP; DAY — the bridge's accents + the barriers' paint in the pair's pastels, the road's edge lines white; EVERY NEON A UNIFORM (roles in the shapes, a tube's vertex its side): nothing rebuilt. `?neon=1..8`.
- GROUP 5 — BUDGET + TESTS: 60.0 fps at 4× CPU with the world dressed (0 of 1,172 frames over 20 ms), draw calls 33 → 36 – 40 (night) · 27 → 31 – 34 (day), the lab's own garbage 1.4 / 1.7 KB a second, nothing compiled or loaded in a run (the layouts run behind the opening, a bridge + a billboard stand in for the warm frames); `tests/sideways-world.test.mjs` (new), the lab E2E's `world` + `title` sections (the bridge's READABILITY frame by frame at 390 / 402 / 430; the black vanished, read off the finished picture), THE SCENERY in the cross-engine sweep — the numbers: the pass log.

## SIDEWAYS — P3B: THE SOUND + THE STUTTERS (Dec 4, 2026 — docs/games/passes/sideways-p3b.md; docs/sideways.md; RE-PUBLISH: NO — zero server writes)
- THE OWNER'S NOTES (docs/games/plan.md "SIDEWAYS — after P3A + the sound", Step 0): P3A's verdict — everything looks good; THE iPHONE STUTTERS (a 56 s day run: 59.9 fps, p99 21 ms, 40 frames over 20 ms — "road" 9, "frame" 31 with our code at ~1 ms = the GPU); GEAR UP's default + its reversed take on a lab switch; the backfires vary; the rail-hit may sound harsh; sound is polish.
- GROUP 0 — THE STUTTERS. THE ROAD IN SLICES (`view.js` `stageBegin` · `stageStep` · `build` · `commit` · `roadTo`): the NEXT window is built AHEAD, a slice a frame (three of ribbon, then its towers), into THE OTHER SET of the ribbon's buffers + a stage of the small lists; the frame that needs it swaps the sets (a buffer is never written while the GPU may draw from it); a window needed before it is whole is finished there and COUNTED (0 in a run); `?road=whole` = P3A's way. THE GPU: the day's shadow filter 16 → 4 reads a pixel (the shadow chunk's soft branch replaced), THE SOFT PASS at the CSS size (P3A: half the canvas), the backdrop drawn LAST with a depth test, ONE sky picture read between GEAR UPs; `?gpu=p3a` = all four as they were. THE SOFT LEVELS (three sizes of the soft pass + the glow, every level's targets made + drawn into behind the opening) + THE SOFT RULE (`lab.js#gpuLate`: four GPU-side long frames in 5 s — against the phone's own cadence, our own work under 5 ms — step the level down at once, in the run; the tiers are judged only at level 0); `?soft=`. The panel's STUTTERS line counts the run's frames ("40 of 3,382") + the road's worst frame; `road` is named by its own cost.
- GROUPS 1 – 3 — THE SOUND (`js/games/sideways/sounds.js` pure: the table, ONE MIX, the rules · `sfx.js` the player on the site's shared engine · `sound-data.js` GENERATED): the engine loop (pitch + a little volume with speed, a small lift at a GEAR UP, cut at the crash), the drift screech (in with the slide's strength), the grip chirp (a real straighten only), the backfires on `pop` (backfire-1 / -4 by the dice, THE BIG BANG = backfire-2, backfire-3 only a small last pop; ± 4.5 % pitch, ± 1.5 dB), the scrape (its loop at exactly 1.700 s), a corner's note (a step up a pentatonic a stage), PERFECT's shimmer (the blip × 3, pitched up), GEAR UP (`gear-up.mp3`; `?gear=rev`: the reversed take started early by the road's own reading — its punch on the gear tick), the pop-ups, YOUR BEST (JAYWALK's new-best), THE CRASH (the tamed rail-hit + FREEFALL's shatter; `?crash=b`), the fall + the splash (sfx-fall cut in two). The music by THE GAME LOOK (`mood:day` · `mood:late`) under the car, ducked under GEAR UP + the crash. Every sound decoded before the first drive (an OfflineAudioContext); the three loops ONE source each a run; a one-shot = ONE buffer source; THE DOOR on the lab; the panel's SOUND line + switch.
- THE BUILD (`scripts/build-sideways-assets.py --only=audio`; the imageio-ffmpeg package's ffmpeg): 16 MP3s, 247 KB — the loops PADDED, the four backfires loudness-matched, rail-hit tamed, GEAR UP given harmonics + a punch a phone's speaker can play (− 18.6 → − 11.3 dB through a model of one).
- THE BUDGET (the beelink, 390 × 844 @3): the GPU's time a frame day 2.05 → 1.32 ms · night 2.08 → 1.70; a whole run WITH sound + effects at 4× CPU: 0 of 1,964 frames over 20 ms, night + day; 0 fetches + 0 decodes in a run; the reversed GEAR UP's punch 3 ms off the gear tick.
- Tests: `tests/sideways-sound.test.mjs` (new — the files, the mix, the rules, THE PLAYER on the real engine over a fake audio) + the lab's source tests for the slices / the soft levels / THE DOOR; the lab E2E's new `gpu` + `sound` sections, `stutters` + `alloc` extended.

## SIDEWAYS — P4A: THE GAME: SOLO (Dec 4, 2026)
The whole pass: `docs/games/passes/sideways-p4a.md`; the game: `docs/sideways.md` "THE GAME" + "THE HITCH HUNT". THE HITCH HUNT (THE ROAD's RING, ranged uploads — 87 → 3 KB a frame by night), the new GEAR UP, THE STAGE (the lab's loop shared), THE HIDDEN CARTRIDGE + /sideways-play, THE NEON MARK, THE PROOF `sw` + THE JUDGE (the clock check shared with FREEFALL: kit/proof-clock.js), THE SWITCH OFF, the end screen + THE SHARE CARD, HOW TO PLAY + the credits. RE-PUBLISH: YES.

## SIDEWAYS — P4B: THE MATCH + THE CONTROLLER (Dec 4, 2026)
The owner's notes after P4A (docs/games/plan.md "SIDEWAYS — after P4A"): only `?hud=0` helped the iPhone's hitches → THE HUD moved into the 3D
view (`hudgl.js`, painted from its page sources through FREEFALL's painter, now shared as `kit/hudpaint.js`; zero page writes from GO to OUT,
measured over a whole match with 7 ghosts); THE STRAIGHTEN removed (rule set v5 — a v4 node judged by its own table; nothing retuned: the sims
still meet every target); GEAR UP made the run's big moment (over the engine by 18.7 dB through the phone-speaker model, the engine dips, THE
BIG BANG on the tick, `?gearvol=`); THE MATCH (2–8, FREEFALL F4B's model: one seed from THE FIRST GO, ghosts on one road — instanced,
see-through, a paint a seat, never shown OUT before their own end — tags + edge markers in the GL HUD, OUT → Call the Winner → WATCH THE
LEADER from a snapshot, THE CAP at 4:00 with THE BELL, ranked by corners then the earlier tick, `sidewaysMatch` + THE SORE LOSER + THE
COPYCAT wired, the test page's bot room); THE CONTROLLER (the kit's HOLD channel — general — wired into the stage's one input; THE CONTROLLER
MARK). THE SWITCH still OFF. The whole pass: docs/games/passes/sideways-p4b.md.

## SIDEWAYS — P4C: TRAFFIC + THE MEANER CURVE (Dec 5, 2026)
The owner after P4B (docs/games/plan.md "SIDEWAYS — before GO-LIVE (Dec 5)"): "too easy with two thumbs — it's missing something." Rule set
v6: TRAFFIC — slower cars driving the same way in the three painted lanes, ONE RIGID SEEDED PATTERN a stage laid by the course at its first
sample after the bridge (every car of a stage at one speed, so THE GAP RULE is proven on the pattern: never three abreast, a pair leaves the
middle, never two pairs running, the least gap a car length + a lane change's closing time); the bridges clear; a car leaves before the next
bridge and THE PRUNE takes off the ones a lagging player would never pass (the same whenever the course is built — the view builds 600 m
ahead); HIT A CAR = OUT (the separating-axis test in integers); THE NEAR MISS = feel only (a whoosh, sparks, a horn with a 2.6 s gap). THE
MEANER CURVE — a faster start, bigger first GEAR UPs, hairpins + S-bends sooner; v5's rows kept to judge a v5 node; a match v6 only. On
screen: JAYWALK's Kenney cars + the box truck, instanced, lit by night (self-lit paint, flares, a beam, tail lamps), pastel by day, faded
in / out, the car you hit jolts. The bots got THE LINE PLAN (chains of lane lines, planned 2.5 s up the road, while a car is near). The
whole pass: docs/games/passes/sideways-p4c.md.

## SIDEWAYS — P4D: HOT STREAK + THE NEW ICON (Dec 6, 2026)
The owner after P4C (docs/games/plan.md "SIDEWAYS — HOT STREAK + THE ICON (Dec 6)"): fun, not difficulty. HOT STREAK = a pure integer count
of the run's own events (`streak.js`, stepped by `engine.js#tick` after every step, never read by the step or the hash): +1 a PERFECT or a
NEAR MISS, a corner not perfect drops to the start of the level below, a barrier scrape (the sparks' own test in whole numbers) resets to 0;
HOT 3 · ON FIRE 6 · NUCLEAR 10; BEST STREAK = the run's highest — the judge's answer + the host's row `s` (the end screen's line), never a
score, a verdict or a board; still rule set v6. The look from the existing sprite pool (a steady exhaust flame, the trails longer + brighter,
pops on a rhythm, a flame trail, THE BURST at the tail + a heat pool on the deck, a cool-down puff on a lost level), the sound from the
existing files (the pops, THE BIG BANG, the whoosh, the fall; the music lifts + a low-pass sweep that opens), STREAK n + the HOT / ON FIRE /
NUCLEAR callout in the GL HUD, `?streak=hot|fire|nuclear` (the lab + the test page). At NUCLEAR on the hardest road at 4× CPU: 60 fps, 0
frames over 20 ms. THE NEON MARK = CHEVRONS (a white plate, three red chevrons, a grey post — the owner's pick; BACKFIRE retired). Later:
THE COP CHASE + YOUR BEST AS A GHOST. The whole pass: docs/games/passes/sideways-p4d.md.

**SIDEWAYS — P5B: THE MUSIC + CAMERA FEEL (Dec 6, 2026).** THE BLANK SCORE (the owner's iPhone: the CORNERS count went blank after a few
rematches) had its own cause — the podium turned the GL HUD off and the console's PLAY AGAIN kept the warm stage with it still off; a run now
always shows its HUD. THE LOST CONTEXT is rebuilt whole (FREEFALL's way — three.js's own restore re-uploaded the HUD's emptied canvases) and the
leaks are closed (forceContextLoss, the HUD's atlases); 15 rematches proven. THE END SCREEN became FREEFALL's (the dimmed scene, the keyed DRIFT
logo, the board right under the stats — nothing scrolls in Safari with its toolbars). THE TILE = the CHEVRONS mark; THE BOARD's tab after
FREEFALL's; the streak's rhythm pops silent (ONE whoosh a level). THE MUSIC: the game's own driving tracks by the look (mono 32 kHz, the padded
seamless loop, decoded off the run; the console silent through the new `ownMusic` key; `?music=b` the backups). CAMERA FEEL: GEAR UP's zoom-out
kick, a near miss's tiny shake, NUCLEAR's pull-in. The whole pass: docs/games/passes/sideways-p5b.md.

## DAILY RUNS COUNT ON THE BOARDS (Dec 7, 2026)
**DAILY RUNS COUNT ON THE BOARDS (Dec 7, 2026).** The owner's FREEFALL daily try (239 floors, NEW DAILY BEST) never reached DEEPEST RUN (his all-time
199): a daily try now counts on its game's ALL-TIME per-run board like a solo cartridge run. ONE writer for the three proof games' dailies
(`api/_lib/daily-board.js#creditRun` → `core/match-report.js#dailyRun` + `core/progress.js#dailyRunStep`, the half a RELEASE shares): the record (all time
+ the try's week), THE AVERAGE (the try's own day), the cards from the server's replay — once a try (`pstats.dr`), never XP, the streak, a counted play
or anything of the daily's own. JAYWALK's old daily credit kept only its splits (same transaction). A HELD try waits for /admin's RELEASE, which now
credits it too. THE RECOUNT (/admin → Held runs → RECOUNT DAILY RUNS — owner only, on Vercel): every closed, counted try whose proof is still stored
(7 days) re-judged by the same judge + rule set and credited the same way; a try whose proof is gone is skipped; chunked (a cursor), idempotent,
each chunk audited. No rules change. The pass: docs/games/passes/daily-to-boards.md.

## THE RED CLOUD JOB FIX (Dec 8, 2026)
The cloud's `rules + /api + smoke test` job was red on three closes in a row (SIDEWAYS P6, P6B, THE SCHOOL-BOOK FIX) on ONE case — server.test.mjs's
"SIDEWAYS P6 — THE FRESH BOARD" (the board's best one corner above the fixture's number: 42/43 · 43/44 · 44/45); the job is `set -e`, so nothing after
server.test had run in the cloud since P6. The cause: a STALE FIXTURE — its `decent` bot run stopped at 90 s while still on the road, and took that as
the phone's score; the judge replays a log to OUT (the last input held) — the car ran wide ~70 ticks later, one corner more. Proved on 20 seeds: the
engine played on with no stop = the judge every time; every mismatch was a cut run. The fixture now drives every run to its END (past 150 s the
thumb lets go) and asserts it ended; the exact-equality check untouched. No engine / judge change.
THE SECOND RED, hidden behind the first: the cloud smoke (reached again) caught `pageerror … reading 'trim'` — a SIDEWAYS stage destroyed DURING its
warm-up (a game ended in the count on a slow GPU) drew a warm frame on its force-lost context (three.js `onFirstUse` → `getProgramInfoLog` = null).
Reproduced on /sideways-lab (destroy at 400 / 600 ms → rejected), fixed (every warm-up frame wait asks `gone` — `stage.js#nextFrame`), pinned. The pass: docs/games/passes/sideways-redjob-fix.md.

## THE BOUNCER — B2a-FIX 1: FAIR TO JUDGE (Dec 14, 2026 — docs/games/passes/bouncer-b2a-fix1.md; docs/bouncer.md "THE STANDING RULES OF B2a-FIX 1"; RE-PUBLISH: NO)
The owner played B2a on his iPhone and could not judge the guests fairly; B2a's own 120 shots + its reviewer had passed everything. The
lesson of the pass: **a shot that renders is not a shot that is right** — a look is held by a number test, a contact sheet at phone size
and a reviewer who answers tile by tile against named failures.
- **THE PROPS, BODY BY BODY:** `bn_fit.py` measures each body WITHOUT hair (rays that pass through hair: the face, the eyes, the lip,
  the skull + its hat band, the ears, the hand, the wrist's own cross-section); every prop re-fitted REAL SIZE from them (shades without
  the black visor, headphones = a band over the skull + a cup on each ear, hats on the skull, sweatband wristbands ON the wrist, a
  phone / a ticket hand-sized at the chest — the raised arm re-posed —, a boombox by its handle or on the shoulder, a whole umbrella),
  outfits OPAQUE through a rendered garment matte; `NoFit` + THE BAN TABLE for what can not be made right. THE AUTOMATIC CHECK
  (`tests/bouncer-fit.mjs`: B2a's pack fails 152 of 158 pairs) + THE CONTACT SHEET (`read_sheet.py`, 402 pt, placed by THE FIT).
- **NOTHING COVERS WHAT YOU JUDGE:** `view.js` THE FIT (the party inside the doorway's 0.78 m: a wide guest a step back, a pair side by
  side with a clear gap; up the middle; leavers behind the front party; the NEXT guest in colour only when clear); the engine never
  pairs two bodies wider than the doorway, and makes no pairs on HANDS NIGHT; the lab E2E's `cover` (2,880 parties × 3 sizes, pixels).
- **FAIR MISSES + THE TIMER:** `night.js#explain`; THE MISS CARD off the guest naming the right call + the ring on the deciding prop;
  the rule frozen under it (tested in both clocks — the engine never changed a rule under the buzzer: the owner's two screenshots
  were two nights); the rope's glow drains with the engine's own window.
- **THE SIGN, THE TROUBLEMAKER, THE PAIR LINE:** the sign's icons from the props' own sprites; six traits, two an area (no face paint,
  no pigtails — they read as blue headphones —, no gold chain — a medal in the VIP's gold —, and the afro + the big beard built,
  reviewed and not shipped); a foil text line. `LOG_V` 3. The pack: 6.63 MB, 38 files (budget lines lowered).
- **THE REVIEW:** seven rounds of fresh-eyes reviewers (THE CONTACT SHEET tile by tile + 30 live lab shots, against 22 named
  failures) to zero FAIL — contact 44 → 9 → 5 → 1 → 1 fails, shots 11 → 8 → 2 → 2 → 2 → 0 → 0; every FAIL fixed at its render or
  banned (THE BAN TABLE: 131 body × prop pairs left, every prop on at least three bodies). Held things sit in the hand's own skin
  (`grip`), the parrot's feet grip and stand on the measured shoulder.


## THE BOUNCER — B2a-FIX 2: THE SHIFT (Dec 14, 2026 — docs/games/passes/bouncer-b2a-fix2.md; docs/bouncer.md "THE STANDING RULES OF B2a-FIX 2"; RE-PUBLISH: NO)
The owner played B2a-FIX 1 on his iPhone and could not play it: a guest's window fell from 2.0 s to 0.6 s, a rule change was a 0.5 s
flicker while the line moved, and a change was always the opposite of the sign before. The pass makes the game FAIR TO LEARN (a new
rule set, `LOG_V` 4):
- **THE SHIFT CLOCK** (60 s; +1 a right call, +2 a pair; a strike AND −5 a wrong call; three strikes or 0 end it) runs only while a
  party stands at the rope — a call is taken only there; the walk is a fixed 0.6 s. No TOO SLOW.
- **A RULE CHANGE IS ITS OWN BEAT** between two parties (1.5 s: the line empty, the sign dark, the new rule big in the middle with WAS:
  the last sign, FLIPPED for a straight opposite); the first rule gets one too. **A MISS** stops the game 1.5 s.
- **THE SCHEDULE:** changes after 10–12 guests, then 10–15, late 7–11; no straight opposite before guest 40; a gentle first 20 guests
  (one-prop rules, no pair / decoy / VIP / dark sign, no unnamed side prop; the troublemaker from 25).
- **THE WORDS:** BALL CAPS · CELL PHONES · ONLY X GET IN · NO Y + EVERYONE ELSE GETS IN · every combined rule ends GET IN; a pair under a
  combined rule: EACH ONE NEEDS BOTH.
- **THE WRISTBANDS:** RED · YELLOW · GREEN · BLUE neon bands (Blender + `neon_bands.py`'s grade + the pack's halo), presented on the
  raised wrist; colour bands only on WRISTBAND NIGHT; Victoria, Ellie and Rex (a band-like look at the wrist) never at the door that
  night; the VIP band a deep amber with a key-green star.
- **THE LINE MOVES CLEAN:** the leaver gone in 0.25 s, the next guest walking up grey until inside the doorway; never twins; a guest
  avoids the last two parties' bodies; one extra thing a guest.
- **THE BAR:** the bots (rookie's first 20 guests ≤ 1 strike on 95 % of seeds; casual's median run 2:58; the ace 23 min) + a
  first-time-player reviewer, seven rounds to zero FAIL; the wristbands' contact sheet five rounds to zero FAIL.

## THE BOUNCER — B2a: THE GUESTS (Dec 14, 2026 — docs/games/passes/bouncer-b2a.md; docs/bouncer.md "THE GUESTS — THE RENDER RIG"; RE-PUBLISH: NO)
B1's grey-box got its people. The whole story, its numbers, the readability table and the calls: the pass's log.
- **BLENDER 5.3.1 on the beelink** (the official zip, checksum checked; headless; Cycles on the Radeon 780M): a new OFFLINE tool beside
  the three.js bake. `scripts/bouncer-render/`: `prep_guest.py` (the ORIGINAL meshes + materials + hair frozen and bound to the 65-bone
  Mixamo skeleton — all seven within 2 mm of the delivery's rigged copy) · `bn_pose.py` (the Mixamo clips by bone name, in world space)
  · `bn_scene.py` (the game's camera, the neon light) · `render_guest.py` / `render_props.py` / `render_outfits.py` / `render_front.py`
  · `pack.py` (WebP atlases + `assets/bouncer/guests.json`) · `read_sheet.py` (THE READABILITY SHEET). Raw art + every Mixamo file stay
  outside git.
- **THE SPRITES:** 7 guests × 23 body frames; 26 prop + trait layers a guest (one sprite each, hung on a bone's anchor in every other
  frame); 4 outfits a guest as overlays; the posts + rope (4 frames), the doorway, the still street. 7.2 MB on the wire.
- **THE GAME SIDE:** `sprites.js` (the loader: typed tables, nothing allocated in a frame) · `view.js` (THE CAMERA's layout; body → tint →
  outfit → props) · `view-grey.js` (B1's view, `?grey`) · `lab-read.js` (`?read`) · THE BAN TABLE (`tuning.js#BAN` / `BAN_T`, `LOG_V` 2) ·
  `TEXTURE` cut to head / face / wrist (hand things only on HANDS NIGHT, outfits only on JACKET NIGHT).
- **PHIL'S PLAIN TEE** (the inbox, Dec 14 9:00 am): a near-white tee + a tint layer; the game multiplies a colour in at load.

## THE BOUNCER — B1: THE LAB (Dec 14, 2026 — docs/games/passes/bouncer-b1.md; docs/bouncer.md; RE-PUBLISH: NO — zero server writes)
A NEW game's first pass (the owner's decisions: docs/games/plan.md "THE BOUNCER (Dec 13–14)"): is turning guests away / letting them in by
a changing door rule FUN on an upright iPhone? Nothing else is built until that answer.
- **THE ENGINE** (`js/games/bouncer/` tuning · night · engine — pure, integers only, 60 ticks a second): seed → THE NIGHT (weather, ONE prop
  family, ONE house rule, the troublemaker(s), the ramp) + THE RULE SCHEDULE in guest units (simple → flip → simple → combined, then a mix;
  pairs from guest 30, the dark sign from 70, flips inside combined rules from 100, a VIP inside a pair from 130) + THE LINE (parties built
  ahead into a ring, each from its own dice). The step: a tap is a call on the front party (THE LOCK 0.13 s), right → points + the next
  steps up at once, wrong / TOO SLOW → a strike + the buzzer's half second; the sign flickers, THEN the new rule; the streak capped ×4;
  THE CURVE falls fast then flattens — no wall. The daily's guest count OR B4's match clock read the SAME schedule. A run = seed + conf +
  the calls (guest · side · tick); `replay` = the same step; a packed line.
- **THE SIM** (`bot.js` · `scripts/bouncer-sim.mjs`, 1,000 seeds a bot): rookie 48 s · casual 59 s · decent 83 s · sharp 164 s · the ace
  429 s (medians) — every target met; 39 · 58 · 98 · 231 · 727 guests; THE MACHINE (a perfect reader) reaches the hidden 30:00 on every
  seed; every house rule within 16 % of the plain night. Found on the way: with fixed-reaction bots the window never mattered → the bots
  got a human's speed–accuracy trade and the curve was tightened to meet each skill.
- **THE LAB** (`/bouncer-lab` — open, unlisted, zero server calls, NIGHT ONLY): a grey-box Canvas 2D view at the real layout (the rope
  guest ≈ 60 % of the height; every guest's props on the OUTER side of a zig-zag queue; only the rope guest + the NEXT guest in colour),
  the HUD, the neon rule sign (icons + words + the house rule's mark), HOW TO PLAY, TONIGHT, BANNED TONIGHT's 2 s, the buzzer with WHY,
  the end card, THE PANEL (THE FEEL METER, FORCE a house rule / a family, JUMP to a layer, speed ×, THE REPLAY LINE shown + played back).
- **THE FRESH-EYES REVIEW** (a subagent that did not build it, every screen at 390 / 402 / 430): 2 MUST FIX + 9 SHOULD FIX, all fixed
  before the push (far guests grey, the next guest inside the screen, each troublemaker's traits under them, a high-contrast moustache, a
  toothed "ridged" cuff, a wide four-wheel skateboard, the dark sign's words, A PAIR: BOTH MUST PASS, …).
- **OPEN FOR BEN:** the verdict (play it) · whether a fast call should earn points · SAME AS LAST (tweaked: the sign shows the last
  guest's prop).

## THE SAY CHEESE PASS (Dec 15, 2026 — docs/harbor/passes/say-cheese.md; RE-PUBLISH: NO)
- **GROUP 0:** last pass's two harbor test fixes (3a720506 — music's dropped frames vs THE TIMER FRAMES; freeze after hiddenboot) were already
  green in the cloud on 6253b62b (run 49246359247 — audio + street among 15 green jobs); this pass's tagged push runs them again.
- **THE SEAT THAT ENDED** (the inbox Dec 14 11:40 am — a Chromebook at game:freefall/final, RULES REFUSED on its own presence + its hostBeat):
  the room closed under it (the server's idle sweep while it slept on the podium); since THE LOCKDOWN a deleted room's listeners are CANCELLED,
  never emptied — the phone never learned. Now a refused room listener / own presence → one fresh read of its seat → the city + `seat-lost`
  (docs/data-model.md). `e2e-room-gone.mjs` S1–S4.
- **A FILE IS NEVER REFUSED WHILE THE NETWORK WORKS** (the inbox Dec 14 1:06 pm — an iPhone on 338306b's worker, 306 boot files refused, no
  deploy in flight — reproduced as THE COLD RADIO: a network refusing at once for the boot's first moment): the worker never refuses on the build
  question; a page's file is asked again 250 → 500 → 1000 → 1500 ms apart while each try fails fast, then the page's own request;
  an unforeseen failure = the network (docs/harbor.md "ONE DEPLOY AT A TIME"). `wk-swfail.mjs` E1–E9.
- **SAY CHEESE** — a 1-of-1 legendary gift (docs/vault.md "THE SAY CHEESE PASS").
- **THE OWNER's CALL:** THE BOOT HANG PASS's OPEN FOR BEN → (a) KEEP THE ONE-RELOAD FIX (no import map, no new build step).

## THE BOUNCER — THE PACKAGE, PART 1: SOUND, MUSIC, THE STREAK, SWIPE (Dec 15, 2026 — docs/games/passes/bouncer-package-1.md; docs/bouncer.md "THE STANDING RULES OF THE PACKAGE, PART 1" · "THE SOUND"; RE-PUBLISH: NO)
The owner after B2a-FIX 2: "I like the way this game looks. I just don't know if it'll be fun" — he can not judge fun in silence with
guests who don't react. THE PACKAGE gives the door its feel; PART 1 is everything but the guest reactions (a new rule set, `LOG_V` 5):
- **THE SOUND + THE MUSIC:** the delivery's WAV masters → AAC .m4a (`scripts/build-bouncer-sounds.py`: 18 one-shots, 4 beds, the
  music; 2.3 MB; the loops PADDED for a seamless window; every level measured on the decoded file) · the player on the SITE's audio
  engine (`sfx.js`: its unlock, its buses, its one mute, the loops a BED) · the cues PURE (`sound.js#cueTick`: each event's sound
  exactly once) · THE MUSIC THROUGH THE CLUB DOOR (muffled at ×1, opening a streak level, knocked shut by a strike) · THE PHONE CHECK
  (the streak stings are their CC BY backups: the 808-kick picks lose 17 dB on a phone) · the lab's sound button; ZERO SERVER CALLS kept.
- **THE STREAK YOU FEEL:** the rope's glow a level a multiplier (cyan · yellow · hot pink · white-hot, each TWICE the last one's size), a flare, a die-down
  on a strike; the HUD's ×n; the crowd.
- **SWIPE:** RIGHT = LET IN · LEFT = TURN AWAY — the guest follows + leans, the call commits past a quarter of the width (or on a
  flick), else snaps back; a tap still calls; one gesture = one call at most.
- **THE TROUBLEMAKER'S CARD** stays until GOT HIM (the button after 1.5 s; the clock and the line start after the tap: the card is the
  page's, `TUNE.intro` 1); his picture on the miss card when he is let in.
- **THE SAME KIND OF RULE before guest 40** (`night.js#kindOf`): ONLY → ONLY, NO → NO.
- **THE PROPS HE COULD NOT SEE** (Blender, re-rendered): the skateboard held by its edge · a bright neon-gold VIP band with a big star
  · a ticket with a glowing edge · THE FLOATING WRISTBAND (a raised thing is drawn only on its own frame: leavers keep their pose).
- **THE CHECK:** the fresh-eyes reviewer (30 live shots + the changed props' tiles: eight rounds, a new reviewer each, to zero FAIL), THE EVENT LOG (unit + in the real page), THE
  LOUDNESS TABLE, a 68 s capture WITH SOUND (`--only=capture`: the tab's frames + the engine's master output), the bots (every house
  rule within ± 16 % of the plain night), THE PER-GAME BUDGET's sound lines (the whole game 8.98 MB on the wire of the owner's 12).

## THE PASSWORD TIE-BREAK (Dec 15, 2026 — docs/games/passes/password-tiebreak.md; docs/password.md "THE TIE-BREAK"; RE-PUBLISH: NO)
A player (Dec 14): on EVERYONE · TODAY 9 guesses @ 4:14 played first ranked above 9 guesses @ 3:09 — the list broke a tied score by the
earlier finish, THE PASSWORD's own rule is the faster run. The owner (docs/games/plan.md): the FASTER RUN, then the earlier finish, then the
pid — one order everywhere the daily shows a place; THE PENTHOUSE still shares its prize.
- **ONE compare** (`js/core/tie-order.js` — `cmpTie` + `cmpRows`): the score → a tie daily's verified run time `t` (a row without one after
  one with one) → the earlier finish → the pid. EVERYONE's kept rows (`core/every.js`) and YOUR TABLE (`today-logic.js#tableFor`) sort with it.
- **The time is the server's:** `PW_DAILY.tie` = the start stamp → the record's finish stamp (`logic.js#runTime`); the row's `at` = the run's
  own end, so a finish call that lands late ranks the same.
- **YOUR TABLE:** `today` carries your time + each friend's with their score; a tie daily's places are distinct (was: both 1ST).
- **THE REBUILD:** a day's node with no `tk` mark is rebuilt once from the stored scores + records at its first read (`retieTop`) — the
  deploy day is right at once, a tied run the old order had cut from the top 50 comes back. Idempotent.
- **Past the kept top** the ticket's place is never above the 50 kept rows (`placePast`); players out there on one score still share it.
- **The other dailies:** COAST CLEAR · GLOW WORDS · THE DROP · JAYWALK · HIGH RISE · FREEFALL · SIDEWAYS each pack their tie rule into
  their score (or name none) — checked, nothing changed.

## THE PLAYERS' PASS — the dailies (Dec 15, 2026 — docs/games/passes/players-pass.md; RE-PUBLISH: NO)
Players asked; the owner's five decisions (docs/games/plan.md "THE PLAYERS' PASS").
- **THE POINTS BREAKDOWN** (docs/progression.md): a RACE row's tap → THE SHEET — the player's card, each daily's points over the WHOLE week ("—" =
  not played), MON–SUN with the dropped days dimmed + struck, "2 LOWEST DAYS DROPPED −74", the TOTAL = THE RACE's row. `/api/daily weekPoints` →
  `week.js#pointsView` → the pure `week-points.js#pointsOf` over the stats THE RACE is written from; a stranger only by the board id, never a pid
  back; the copy healed when behind.
- **"· FRIEND" off for good:** the `friend` option out of `stripEl` / `stripFor` and every caller (the words had left the plate on Dec 10).
- **THE PASSWORD's rows:** "9 GUESSES · 3:09" on every row of EVERYONE · SHOW ALL · YOUR TABLE (`tieShow`, `meta.js#rowLine`).
- **COAST CLEAR's tie-break:** the EXACT run time (`logic.js#tieMsOf` — the score's own total), then the earlier finish, then the pid; a TIE
  DAILY now (its hook replays the record on the board — `tieData`); today's kept rows rebuilt once.
- **The docs:** a new player shows on EVERYONE / THE RACE from the FIRST counted daily (THE BOARD's 3rd-play floor was never theirs).

## THE SERVER-REVIEW PASS — the dailies' items from THE SERVER REVIEW (Dec 15, 2026 — docs/games/passes/server-review-dailies.md; RE-PUBLISH: YES)
The owner's five calls (docs/games/plan.md "THE SERVER-REVIEW PASS"), the review's D3 / D5 / D6 (Downloads\NEON\reviews\review-dec12.md).
- D3: THE HOLD for THE PASSWORD + COAST CLEAR (the bars measured on the nightly backup's kept runs + the sims — docs/password.md /
  docs/coastclear.md "THE HOLD"); THE ANSWER GATE (`api/daily.js#gateAnswer`).
- D5: ONE share code a day, always (`share-card.js#claimSlot` — the claim never aborts; the same at `start`'s stamp); /admin's ONE tap.
- D6: GLOW's write bound in the rules (keys 0…399, ≤ 12 words a chunk) + the judge.
- A SEVENTH DAILY: MAX_ROWS gone — the phone's counts follow the day's list.
- A fresh-eyes review re-ran the probes (all pass) and its four fixes are in; e2e-coastclear's room fixture (pre-THE HARDENING PASS) made a real party.


## THE LID PASS (Dec 16, 2026 — docs/harbor/passes/lid.md; RE-PUBLISH: NO)
- **THE LID TEST** (`tests/integration/e2e-lid.mjs` + `wk-lid.mjs`): a page asleep like a closed Chromebook lid (the radio, hidden, frozen) and
  woken under THE SLOW RADIO (the line back 35 s after the wake) — mid-SIDEWAYS room, mid-JAYWALK daily try, with chat messages pending.
- **THE FRESH CHECK** (docs/data-model.md "THE SEAT THAT ENDED"): a woken host's refused hostBeat / chat system line (another seat had taken the
  host while it slept) → its own presence stamped: seat gone = `seat-lost`, another host = the quiet `not-host` — never a RULES REFUSED row.
- **THE CHAT**: host lines only through THE ONE HOST-WRITE GATE; ONE MESSAGE IN THE AIR AT A TIME (two queued under a dead line no longer
  trip the 800-ms rate rule).
- **THE OWED RUN** (docs/match-kit.md "A DAILY ACROSS A SLEEP"): a daily try is never closed by its own phone's `today` while its end is still
  on its way (`open` honoured by every daily); a chunk for a try truly over = the quiet `late-daily`.
- A room swept under a HELD run lets the exit go at its first refused proof write.

## BREACH — P1: THE TERMINAL PICTURE (Dec 18, 2026 — docs/games/passes/breach-p1.md; docs/breach.md; RE-PUBLISH: NO)
- **A NEW DAILY'S LOOK ONLY** (no engine, no rules, no sound, no daily row): the owner's approved mock-up of the terminal FINISHED —
  the same machine, layout, camera, colours and light directions — as eight rendered stills.
- **THE RENDER RIG** (`scripts/breach-render/`, Blender 5.3.1 + Cycles on the beelink, raw art off git): scanned steel / rust /
  stone / rubber (Poly Haven + ambientCG, CC0), the six symbols as REAL carved reliefs under thick refracting glass, the wall really
  cut. ONLY THE LIGHT CHANGES between the frames (one camera, one geometry, one seed; a lit key rendered in its own window).
- **LIT = INVERTED:** dark = smoky glass, the carving dim in its colour; lit = a solid blaze, the carving black with a rim of light,
  the colour spilling on the collar, the plate and the neighbours' facing sides.
- **THE OWNER'S FIX:** the six etched signs beside the monitor shrunk + centred on their strips — measured by the script that draws them.
- **THE LAB** `/breach-lab` (open, unlisted, zero server calls): hold a key = it lights (≥ 0.4 s, a cross-fade), one button flips to
  the mock-up; THE FIT — the machine fills the width at 390 / 402 / 430 and is never cropped at 375 × 667.
- Three refine passes + a fresh-eyes review whose every MUST FIX was built before the push (the pass log's table).


## THE PASSWORD — THE LOOK REDO: BUILD EXACTLY THE APPROVED STILLS (Dec 19, 2026 — docs/games/passes/password-look-redo.md; docs/password.md "THE LOOK REDO"; RE-PUBLISH: NO)
- The owner rejected LOOK PASS 1 (the Blender look buried the scene under full-width UI). The screen is now his four approved stills: Grok's
  painted scene fills the screen and the game draws ONLY the live pieces into it — the glass tiles in the painted 6 × 5 slots (measured on each
  painting to the pixel: `art.js#PICS`), ONE door tag ("THE FRONT DOOR · 4 OF 6 LEFT") in the painted door, the brass keypad's keys on the
  painted plate where the stills have them; the run's ‹ BACK + the music in the corners.
- THE FIT (`fit.js`, pure): the still's shape = the still, scaled; a shorter screen gives the painted door first, then the door under the
  plate, then the calm top, then scales evenly — ONE fit for all four paintings (the keypad never moves at the reveal); a desktop / an iPad at
  phone size, the sides the same picture blurred. THE QUALITY STEP (3x / 2x). 12 WebPs, 1,551 KB.
- The proof: the four screens beside their stills (`password-look.mjs --only stills`) + a fresh-eyes reviewer's per-screen answers; 60 fps
  measured (p95 16.7 ms, Layout 0, image decodes 0).

## LAST WEEK'S RACE: WON BY 7 PTS + THE FINAL RACE (Dec 28, 2026 — docs/progression.md "THE FINAL RACE"; RE-PUBLISH: NO)
- **THE GOLD BOX** (SCORES → THIS WEEK, THE BOARD's RACE tab in the app): WON BY 7 PTS under the points, a thin line, SEE THE FINAL RACE ›.
- **THE SHEET** (lazy, dark by day too): last week's top 10 + you, the winner WON · 1204 PTS in gold, the others how far behind; a row = that player's page.
- **THE SERVER:** the list is frozen once at the crowning (`week/{wk}/fin`) and the crown is decided from it; weeks crowned before are frozen at the first look.
- **GROUP 0 — THE KOI'S DRAWING COST** (THE PASSWORD by day): the fish strips straight onto their canvas (the detour only while one fades), the shadow at half
  density. Six quiet runs of the day speed route: 8 to 11 late frames of about 1,450 (before: 14 and 16; the line is 14). The look: a mean difference of 0.25 of 255 at most.

## BOT BLITZ — P4L: THE GIANT (Dec 31, 2026 — docs/games/passes/botblitz-p4l.md; docs/botblitz.md "THE GIANT"; RE-PUBLISH: NO; HIDDEN)
- **THE GIANT** (the owner: "Towering above everything"): seven stomps in three rounds, a blue plate that freezes him, two feet and a knee to shoot off, then the eye; 23 s when all goes well. BEN beats him always, the human-like player in 45 to 47 %. He never ends a run.
- **KILLS COUNT,** one point each, and what is hit flashes white. **A BARRIER** gives 2.4 s to read (1.3 to 1.5). **THE UFO** takes half of the army at most, so the middle army at 3:30 is 905 instead of 44. The pair behind a flood is blue on one side.
- RULES 21, `botblitz-r21`; THE BOSS comes at 4:32 (4:17). Runs are longer than asked: BEN 6:25 to 6:31 on average, 28 to 33 % past 6:30.

## BOT BLITZ — P4K: THE FLOOD (Dec 29, 2026 — docs/games/passes/botblitz-p4k.md; docs/botblitz.md "THE FLOOD" · "NO WAY BACK" · "FAIR SQUADS"; RE-PUBLISH: NO; HIDDEN)
- **THE FLOOD** (the owner: "a whole entire road is full of them"): at about 0:36, 2:40 and 3:50 the road is pink from rail to rail, 787 to 967 robots in sight, no number, no gap. Every hit blows a hole where it lands;
  sweeping costs 0 to 0.5 % of his army, standing still 17 to 18.5 %; 5 % in captured bots at the end. It took THE HORDE's place.
- **WHAT HE HITS DIES:** a robot falls with every hit on pink, a squad's number and its bodies fall together, the green jelly holds one second of his fire at most, a pink squad shrinks whenever he loses bots.
- **A BARRIER NOBODY MISSES:** a big block 5 units in front of the gates, the wall 0.8 high, all red and white; two a run (five before), taking turns with the floods.
- RULES 20, `botblitz-r20`; THE BOSS comes at 4:17 (4:49 before). Unfair ends before him 9 to 12 % of BEN's runs (14 to 25).

## BOT BLITZ — P4J: NO WAY BACK (Dec 28, 2026 — docs/games/passes/botblitz-p4j.md; docs/botblitz.md "NO WAY BACK" · "THE NUMBERS ARE HONEST"; RE-PUBLISH: NO; HIDDEN)
- **THE BARRIER** (the owner's idea): concrete down the middle of the road behind five pairs of a run, the same pink squad in both halves; its number stands between what the two gates leave him
  with. From 100 bots on the right gate keeps 90 to 100 % of his army, the wrong one 60 to 75 %.
- **HONEST NUMBERS:** the + beside a ×, the − beside a ÷ are set once, 19.7 units away (the sign alone until then), and change only by his own shots.
- **THE FIRST AMBUSH ON TIME:** behind the first ship after the gun is full, in every one of 400 test runs (62 % before).
- RULES 19, `botblitz-r19`; THE BOSS comes at 4:49 (4:15 before).

## JAYWALK — DAY SMOOTH (Dec 31, 2026 — docs/games/passes/jaywalk-daysmooth.md; docs/jaywalk.md "DAY SMOOTH"; RE-PUBLISH: NO)
- **ONE CLOCK PER FRAME** (day + night): a car's step is exactly the frame's own time; before, up to 9 ms off it when the phone was busy.
- **A LIGHTER DAY:** the fog bank is 80 soft puffs for 126 each trimmed to what the eye sees (the fog costs a phone-like picture about 40 % less), never thinner on the lanes it takes; the finest asphalt grit stops shimmering far up the road.
- **THE SKY BAND STANDS STILL:** by day the fireworks + the sky's snow fly over the tinted skyline in worked-out colours, not under its filter.
- Three switches for the owner's comparison (`&jwclock=old`, `&daygpu=old`, `&sky=old`). Night is the same to the pixel.
