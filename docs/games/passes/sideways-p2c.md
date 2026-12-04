# SIDEWAYS — P2C: THE WORLD (Dec 4 2026 — the real bridge, the towers through the clouds, the billboards, the title screen)

The owner's verdict on P2B: everything felt good; both steering modes stay a setting; the logo = "DRIFT". This pass builds the world
round the road: the real Art Deco bridge to his two approved paintings, skyscraper tops through the clouds, billboards, and the lab's
title screen. The game's doc: `docs/sideways.md` ("THE WORLD" · "THE LAB" · "THE ASSETS"). The owner's decisions: `docs/games/plan.md`
"SIDEWAYS — the owner's verdict after P2B (Dec 4)". Still the lab only: `/sideways-lab`.

**RE-PUBLISH: NO** — zero server writes: `database.rules.json`, `/api` and every server file are untouched; the lab makes no server
call at all (its test reads the request list).

## OPEN FOR BEN
Nothing genuinely new to decide. What only your phone + your eyes can say:
1. **THE BRIDGE next to your paintings** — does it read as the same bridge from our overhead camera? By day:
   `https://www.neonspeakeasy.com/sideways-lab?bot=ace&seed=7&look=day` · by night:
   `https://www.neonspeakeasy.com/sideways-lab?bot=ace&seed=7&look=night` (a ghost drives you to the first bridge in ≈ 14 s; drop
   `bot=ace` to drive it yourself).
2. **THE HEAD FADES OVER THE CAR** — the arch + the sunburst crown span the road, so they fade out as you drive under them (whole
   until the tower is 15 m ahead, gone at 3 m): the legs, the cables and the walks stay. If you would rather keep the head solid and
   lose sight of the car for a third of a second, or have no head at all, say so.
3. **THE TITLE** — the logo by day sits on a soft dark band (your rule); by night straight over the sky:
   `https://www.neonspeakeasy.com/sideways-lab?look=day` · `https://www.neonspeakeasy.com/sideways-lab?look=night`.
4. **P3's hook, a first taste:** the bridge's neon runs along it at GEAR UP — `https://www.neonspeakeasy.com/sideways-lab?bot=ace&seed=7&look=night&gear=flash`.
5. **THE NEON PALETTES (your add-on):** which pairs you like, which you would cut, and whether a HAIRPIN's chevrons staying hot red in
   every pair is right (my call — the one warning colour). The eight, pinned: `https://www.neonspeakeasy.com/sideways-lab?look=night&neon=1` … `&neon=8`.

## DRAW CALLS + FRAME BUDGET
(The beelink — Chromium with the GPU, 390 × 844, THE CANVAS AT 3× = 1170 × 2532; `sideways-lab.mjs --only=speed,stutters,alloc,world,road`.)

| what | P2B | P2C (the world dressed) |
| --- | --- | --- |
| draw calls, the busiest frame — NIGHT | 33 | **36** crossing the first bridge · **38** on the dressed late road · **40** at the most (a bridge + the towers + a billboard + chevrons in one window; the line: 40) |
| draw calls, the busiest frame — DAY | 27 | **31** crossing the first bridge · **32** on the dressed late road · **34** at the most |
| 4× CPU, the hardest road (`?from=8`), a ghost driving 20 s | 60.0 fps, 0 of ≈ 1,172 frames over 20 ms | **60.0 fps** by night AND by day, the real car AND the box; frame p95 16.8 · p99 16.9 ms; **0 of 1,172 frames over 20 ms** |
| A WHOLE RUN at 4× CPU from the start line (75 s, 3 GEAR UPs — three bridges crossed) | 0 of ≈ 4,520 | **0 of 4,511 frames over 20 ms by night · 0 of 4,503 by day** — the stutter meter names nothing: the three bridges, the towers and the billboards coming up the road load nothing, compile nothing |
| triangles, the busiest frame | 30 – 31k | 45 – 50k (a bridge is ≈ 4.8k, the towers ≈ 5.5k, each also in its twin by night) |
| garbage in play — the lab's own code (objects a second; the line: 4 KB) | 1.5 – 2.7 KB | **1.1 – 1.4 KB (night) · 1.3 – 1.7 KB (day)** |
| garbage in play — three.js's own | 47 (night) · 29 (day) KB | **47 · 29 KB** (the world's five meshes + three twins added nothing: each has its own material) |
| programs compiled / pictures uploaded / files asked for in a run | 0 / 0 / 0 | **0 / 0 / 0** — through the first bridge at 390 / 402 / 430, day + night (28 programs by night, 19 by day, all from behind the opening) |

Where the + 3 … + 7 draw calls go — NIGHT: the clouds are two draws (the towers stand between them) + 1 · the towers + their twin
+ 2 · the bridge + its twin + 2 (only while a bridge is in the window) · a billboard's frame + face + the face's twin + 3 (only while
one is in the window) · the piers' occluder − 1 (it went with the placeholder). DAY: the clouds + 1 · the towers + 1 · the bridge +
its shadow + 2 · a billboard's frame + face + its shadow + 3.

## THE LAB LINKS (after this push's deploy; on the beelink swap the host for `http://192.168.1.187:5190`)
- the title screen (the phone's GAME LOOK): `https://www.neonspeakeasy.com/sideways-lab`
- the title by night / by day: `https://www.neonspeakeasy.com/sideways-lab?look=night` · `https://www.neonspeakeasy.com/sideways-lab?look=day`
- a ghost drives to the bridge + across it, day / night: `https://www.neonspeakeasy.com/sideways-lab?bot=ace&seed=7&look=day` · `https://www.neonspeakeasy.com/sideways-lab?bot=ace&seed=7&look=night`
- the bridge's flash at GEAR UP (P3's hook): `https://www.neonspeakeasy.com/sideways-lab?bot=ace&seed=7&look=night&gear=flash`
- the late road with the world round it (hairpins, chevrons, towers, billboards): `https://www.neonspeakeasy.com/sideways-lab?bot=ace&from=4&look=night`
- every sky stage under the world: `https://www.neonspeakeasy.com/sideways-lab?look=day&stage=3` (1 … 4; `look=night` for the night's four)
- the world OFF (P2B's roadside — the A/B): `https://www.neonspeakeasy.com/sideways-lab?world=0`
- THE NEON PALETTES — a ghost drives through the GEAR UPs, a new pair each: `https://www.neonspeakeasy.com/sideways-lab?bot=ace&look=night` (a new seed a visit: other colours each time) · one pair pinned (1 MIAMI · 2 SUNSET · 3 ULTRAVIOLET · 4 TOXIC · 5 GOLD RUSH · 6 ICE · 7 LAGOON · 8 EMBER): `https://www.neonspeakeasy.com/sideways-lab?look=night&neon=5` · a pair on a sky of your choice: `https://www.neonspeakeasy.com/sideways-lab?look=night&neon=4&stage=2` · the day's pastels: `https://www.neonspeakeasy.com/sideways-lab?bot=ace&seed=7&look=day&neon=3`

## WHAT WAS BUILT
- **Step 0:** your verdict → `docs/games/plan.md`; the lab export (0 open FIX marks); the inbox (no open SIDEWAYS add-on).
- **THE SCENERY** (`js/games/sideways/scenery.js` — new, PURE + INTEGERS ONLY, in THE LINT with the engine's files): WHERE the world's
  pieces stand = f(the course) — the same for every player, in every engine. `bridgeAt` (a bridge sample → its first sample, its
  row's length, its towers at 22 % + 78 % of the span) · `towerAt` (a slot every 20 m either side → a skyscraper top or none: a hash
  of the run's seed + the slot; pushed out until its footprint is 14 m clear of every piece of road within 96 m) · `boardAt` (a slot
  every 48 m → a billboard or none). It never touches the road's own dice — the road, the sim's curve and every replay are P2B's,
  bit for bit (LOG V3 stays).
- **GROUP 1 — THE BRIDGE** (`world.js` + `view.js`; the placeholder is gone): to your two paintings. Two stepped ART DECO TOWERS,
  cream with mint + salmon — each with two LEGS standing OUTSIDE the deck (a pier into the clouds, three setbacks with mint rims,
  salmon fins, a saddle at 14.4 m) and THE HEAD over the road (the tall arch 8.6 → 13 m, the beam, two setbacks, THE SUNBURST CROWN:
  nine rays to 23.4 m); the main cables in sweeping curves over both saddles down to the deck's ends; thin hangers at EVEN spacing
  (≈ 3 m) down to a cream side walk either side; the road's own deck + barriers run straight through. NIGHT: neon rims + fins +
  arch (pink + cyan), the sunburst five pink rays, the cables as STRINGS OF LIGHTS, the hangers glowing softly, the walks' rails lit
  — through the existing bloom (the bridge's twin rides the bridge and is its own occluder). READABILITY: the legs never over the
  road; THE HEAD FADES as the car comes under it (in the picture, the glow and its shadow). ONE instanced draw (+ its twin by night,
  + its shadow by day), a template a stage row laid behind the opening, a new bridge = one copy. `view.bridgeFlash(t)` = P3's hook;
  `?gear=flash` runs a simple one at GEAR UP.
- **GROUP 2 — THE TOWERS THROUGH THE CLOUDS:** six Art Deco skyscraper tops (the ziggurat · the sunburst · the shoulders · the cross ·
  the stepped crown · the obelisk — setbacks, fins, spires, crowns), five pastel tints, four neon pairs; scattered from the course
  (≈ 60 % of the slots, 22 – 40 m from the centre line, tips 8 – 24 m under the deck); drawn IN THE SOFT PASS — under the road
  (they can never cross it or its barriers), softer + hazier than it, between the lower clouds and the near ones; DAY = pastel Deco
  lit by the sun, washed by the stage's light, their shafts fading into the clouds; NIGHT = dark silhouettes, neon trims on every
  setback, rows of lit windows (a baked 64 × 64 picture), glowing through the bloom; they follow the GEAR UP crossfade. ONE
  instanced draw (+ its twin by night).
- **GROUP 3 — THE BILLBOARDS:** Kenney's billboard (CC0) — its panel hinged on the scaffold and leaning back to the overhead camera
  (a billboard seen from 58° above is otherwise a sliver) — with your three pictures (the flamingo twice as often); one every
  ≈ 350 – 450 m, outside the barrier, on the inside of the corner that comes next, never by a bridge; by night the faces are lit +
  glow softly. Instanced (the frames, the faces from ONE picture, the faces' twin).
- **GROUP 4 — THE TITLE SCREEN:** THE LOGO "DRIFT" — cropped to the word + its trails (1266 × 274 of its 1280 × 720), its own size
  (never resized, never drawn larger than its own pixels), lossless, still on pure black — drawn by the view with a blend that makes
  the black vanish (`logo + (1 − its brightest channel) × the scene`): never a box, never a fringe. NIGHT: straight over the scene.
  DAY: a soft dark backing. The car parked on the start line with the world behind it (its lamps on by night); under the car HOLD
  TO DRIFT, ONE pink bar (TAP TO DRIVE — the shell's end-screen bar: a rounded rectangle), THE STEERING's setting.
- **GROUP 5 — BUDGET + TESTS + DOCS:** below; `docs/sideways.md` (THE WORLD, the title, the assets + every credit, the proofs), this
  log, ROADMAP + its history, `docs/testing.md`, CLAUDE.md (its two SIDEWAYS lines — no new line).

## THE ADD-ON — THE NEON PALETTES (the owner, Dec 4, by chat after the first push: "always the same pink + cyan — I'm sick of those two colours")
Built as this pass's next group, with its own final runs + the pass's SECOND (and last) tagged push. The add-on was typed into the chat
(the inbox file had no entry for it — the inbox's own fallback).
- **THE PAIRS** (`world.js#NEONS` — eight; left tube · right tube): MIAMI (pink · cyan — now one of many) · SUNSET (orange · hot pink) ·
  ULTRAVIOLET (violet · electric blue) · TOXIC (lime · teal) · GOLD RUSH (gold · crimson) · ICE (white · ice blue) — your six — +
  LAGOON (coral · aqua) · EMBER (flame · lemon), which read well.
- **WHAT WEARS THE PAIR:** the two barrier tubes + their wet gloss · the bridge's tower outlines, cable lights, hangers and rails · the
  towers through the clouds' trims · the lamp heads + their pools (each its side's colour, lightened) · the chevrons' night glow · the
  car's underglow + its skid's ember.
- **THE PROGRESSION** (`scenery.js#neonAt` — pure, in the cross-engine sweep): the first pair is picked from the seed, and so is the
  order — everyone on a seed sees the same colours; a new pair every GEAR UP, never the same twice running.
- **READABILITY FIRST — THE TESTED TABLE** (`scenery.js#NEON_OK`): every pair was MEASURED on every night stage at 390 (the finished
  picture: each tube's pixels against what lies beside it, ΔE) and LOOKED AT (32 shots, four sheets). Dropped where they blend in:
  **the magenta sky** — MIAMI, SUNSET, GOLD RUSH, LAGOON (pink, hot pink, crimson, coral on a pink sky; SUNSET measured 24) · **the
  teal sky** — MIAMI, ICE (cyan + ice blue on a teal sea) · **the purple sky** — ULTRAVIOLET (violet + blue are that sky). Midnight
  takes all eight. Every pair plays on at least two skies; MIAMI on two of four.
- **THE WAVE:** at every GEAR UP `view.bridgeFlash` carries the new pair UP the bridge with the sky's two-second crossfade — behind its
  front the new colours, ahead of it the old ones still (read off the picture: thousands of new-colour pixels below the front, none
  above; the reverse for the old pair). `?gear=flash` makes the front a bright one (P3's hook).
- **DAY — softer:** the bridge's accents + the barriers' paint are the pair's PASTELS (MIAMI's = your paintings' salmon + mint); the
  road's painted edge lines stay white.
- **COSMETIC ONLY + ZERO GARBAGE:** view-side, from the seed + the stage — the engine, the replay and the hash are untouched (LOG V3;
  the cross-engine sweep's course sum is P2B's). Every neon is a uniform: a GEAR UP copies a few colours — no object made, no program
  compiled, no picture uploaded (counted across two GEAR UPs). `?neon=1..8` pins one pair.
- **Calls (yours to overrule):** a HAIRPIN's chevrons stay HOT RED in every pair (the one warning colour — an ordinary sharp corner's
  take the pair's first colour) · the lamp heads are their side's colour lightened 45 % toward white (a lamp still reads as a lamp) ·
  the car's PAINT stays the car's (`?paint=`): only its underglow + its skid's ember follow the pair · the towers through the clouds
  wear the pair too (P2C's first push gave them pink / cyan / amber / violet of their own) · the pairs are the same by day and by
  night for a seed (the day shows their pastels) · two more pairs than you named (LAGOON, EMBER) — cut them by taking them out of
  `NEON_OK`.

## CALLS I MADE (yours to overrule)
- **The head fades over the car** (above) — the prompt's own way out ("shape or fade what's near the camera"). The legs are the
  towers you drive between; the arch + the crown are what you see coming.
- **The bridge is as tall as the phone can show:** the legs 14.4 m, the crown 23.4 m. The painting's towers are five times that —
  but our camera is 65 m up and a phone shows 30 m across: anything taller leaves the screen before you reach it.
- **The towers through the clouds are BELOW the deck** (tips 8 – 24 m under it) and in the soft pass: nothing of them can ever be in
  front of the road. On a phone they show at the screen's edges + in the corners; a wide window shows the whole skyline.
- **The cables + hangers are a shade of sand by day** (the painting's are pale): seen from above they lie over the cream walk.
- **A cream SIDE WALK either side of the bridge** (2.7 m, with a rail): what the hangers land on; its rails are the "deck edges lit".
- **The billboards lean back** (their panel, 0.6 rad) and stand on the INSIDE of the next corner (the chevrons own the outside),
  only where the road runs within 22° of up the screen; 5.2 m wide (≈ 68 pt): the size that still fits beside the deck on a phone.
- **TAP TO DRIVE is on the pink bar** (a tap anywhere drives too — as before); the steering's setting moved from under CORNERS to
  under the car; CORNERS + the split guide show from the first tap.
- **The logo is 225 KB** (lossless): a lossy save rang 30 levels off its crisp white edge.
- **`?world=0`** = the world off (the A/B: P2B's roadside).
- **NOT built, as asked:** the effects + the sounds (P3); `bridgeFlash` is a hook with a simple version behind `?gear=flash`.

## THE LOOK REVIEW (three passes; the shots: `Downloads\NEON\sideways-p2c\`, never the repo)
1. First render (390, day + night): the bridge, the towers, the title all drew. Found: the towers through the clouds were WALLS of
   bright windows right beside the road — louder than the road by night; the sunburst was one pink blob by night; the split guide's
   arrows lay under the title's steering buttons.
2. Second: the towers further out + deeper (22 – 40 m, tips 8 – 24 m down), their windows smaller, fewer (≈ 45 % lit), dimmer, their
   silhouettes in the stage's upper sky; the sunburst = five neon rays with dark ones between; the guide waits for the run. Found on
   the wide window: the towers' glow floated in the SKY above the horizon line (their twin is drawn by the main camera; the soft pass
   is only laid in under the line) — the twin's glow is cut at the line now. The day backing was an ellipse that left the violet S
   bare: it is the word's own box now, soft-edged, inside the screen.
3. Third: the cables + hangers a shade of sand (they vanished on the cream walk); then the sheets — the bridge at five moments next
   to each painting at 390 / 402 / 430, day + night; the bridge under every sky stage; the title at every size, both looks; the late
   road at every stage; 1440 × 900. What they show: the bridge reads as the painting's bridge by day (cream towers, mint rims,
   salmon fins, the sunburst, the cables' curves over the walks) and by night (pink + cyan outlines, beaded cables, lit rails);
   under each of the eight skies the road is still the crispest thing on screen; a billboard's flamingo reads at 390 by day and
   lit by night. Last tune from the sheets: the towers' neon rims were as bright as the road's own tubes — their neon is at 48 %
   in the picture now, their glow at 42 %.

## THE TESTS THIS PASS RAN (the beelink; every server it started is stopped — see the end)
- **Unit** `node --test tests/*.test.mjs`: **3,308 / 3,308** (P2B: 3,299 — `tests/sideways-world.test.mjs` is new: THE SCENERY, the
  bridge's shape, the towers' variants, the world's files, the world + the title in the view as source; THE LINT holds `scenery.js`).
- **Cross-engine** `sideways-cross.mjs`: **16 / 16** — the 240-seed sweep, the three recorded logs, THE COURSE (unchanged: 9 bridges,
  153 – 195 chevron signs in 6 km — the road is P2B's, sample for sample) and, new, **THE SCENERY** (7 – 8 bridges' towers, 322 – 351
  towers through the clouds, 12 – 15 billboards in 5.5 km on three seeds): Node = Chromium = WebKit (JavaScriptCore), number for number.
- **The lab E2E** `sideways-lab.mjs`, whole, on the final code: **464 / 465** in the one whole run — and its ONE red, looked into:
  the `run` section's scripted REAL-TOUCH run cleared 2 corners where the check wants 3. An A/B against P2B's own code (a worktree
  on its own server, six runs each): **red 2 of 6 on P2C — and red 2 of 6 on P2B**, the car falling at the same third corner: a
  MARGINAL check of the test's own wire-thumb (a touch sent every ≈ 25 ms), not this pass's. Its own comment's way out — a slower test
  car — fixes it: `?speed=55` → `?speed=50` (the Node replay's table with it; the OUT wait 30 → 60 s): **8 runs of 8 green, 5 corners
  each**; the section alone 14 / 14. (Nothing was loosened: the check still wants 3 corners + replay = live in the page AND in Node.)
  Also fixed on the way: `load` was TIME-BOUND (it asked for the night's skies with no `?look=`: red at 9 am) — it follows the sun's
  look now.
  - **`world` (new, 74 checks + the shots):** at 390 / 402 / 430, night + day — the towers (28 windows a run, up to 21 at once, all
    six variants), the billboards (136 windows) and the bridge stand where the course says, every window; **READABILITY, every frame
    of the crossing (≈ 860 frames a run): the legs over the car 0 · over the road ahead 0 · the head over the car while any of it
    shows 0 (its shape is between the camera and the car for ≈ 65 frames: faded to 0.000) · the road within 12 m under a head that
    shows 0; a whole head on screen ≈ 210 frames, the nearest road under one 20 m ahead**; programs 28 → 28 (night) · 19 → 19 (day),
    textures + the site's own files unchanged; 36 / 31 draw calls there; the towers' tint through the GEAR UP's fade; `?gear=flash`.
  - **`title` (new, 101 checks):** both looks × 390 / 402 / 430 + 1440 × 900 — the logo at 1,101 / 1,134 / 1,212 of its own 1,266 px
    (640 on the wide window), centred, under the tab, above the car; everything else under the car; ONE pink bar (300 × 56 pt, 12 px
    corners); **the black vanished: by night 0 pixels darker in all three channels, the quad's ring unchanged, nothing changed
    outside it; by day the margin ≈ 12 % darker — the soft backing — its steepest step 3 % a pixel, the ring unchanged**; the bar +
    a tap anywhere drive.
  - **`ghost`:** 0 stray glow cells — each size TWICE: `?world=0` (the road's tubes alone, P2B's proof as it was) and with the world
    on; `?glow=p2a` still shows the ghost (up to 15,472 stray cells a picture); the wall: 0 with the occluders, 1,878 without.
  - **`road`:** 38 (night) · 32 (day) draw calls on the dressed late road; the signs + lamps as P2B.
  - **`speed` · `stutters` · `alloc`:** 60.0 fps at 4× CPU, 0 of 1,172 frames over 20 ms (night + day, the real car + the box; 40 / 34
    draw calls in the busiest frame); a whole 75 s run at 4× CPU through 3 GEAR UPs: 0 of 4,511 (night) · 0 of 4,503 (day); the lab's
    own garbage 1.1 / 1.3 KB a second (an earlier run: 1.4 / 1.7), three.js 47.0 / 29.2. (One earlier whole-run by night had ONE
    frame of 100 ms, named `frame` — the browser's own, 2 ms of our work in it; the final run had none.)
  - **`webkit`:** the page, TAP TO DRIVE, a held press, a run, replay = live, JavaScriptCore = V8 on its log — night + day.
- **The smoke test**: **33 / 33**, with THE PAGES LOAD (`/sideways-lab` in Chromium + WebKit), on fresh emulators.
- **The asset build** `python -P -E scripts/build-sideways-assets.py --only=world`: the billboard byte for byte (11,972 bytes, 136
  triangles), the faces 640 × 1080 (68 KB), the logo cropped x 0 … 1266 · y 208 … 482, lossless (225 KB), its rim exactly black.
- **The lab export** (`scripts/lab-export.mjs`, the live site, a read): 0 open FIX marks. **The inbox**: no add-on for SIDEWAYS
  during the pass.
- **NOT run** (not touched): the rules + `/api` tests (zero server writes), the harbor groups (the city is untouched), the sim (the
  road, the engine and the bots are P2B's bit for bit — the cross-engine sweep's course sum is unchanged).
- **THE SERVERS:** this pass started its own `serve.mjs` on :5173 (plain, then `--emu`), a second one on :5174 for the A/B worktree,
  and the emulators — ALL STOPPED by their PIDs, the worktree removed. Only the owner's preview on :5190 is running (it was before).

## THE ADD-ON's FINAL RUNS (the neon palettes — on the final code, the beelink; they replace the numbers above where they differ)
- **Unit** `node --test tests/*.test.mjs`: **3,313 / 3,313** (`tests/sideways-neon.test.mjs` is new: the pairs, the tested table's
  shape, the seeded progression over 600 seeds × 24 stages, cosmetic only, every neon a uniform).
- **Cross-engine** `sideways-cross.mjs`: **16 / 16** — THE SCENERY's sum now folds the NEON PAIR of each of the first 40 stages:
  Node = Chromium = WebKit; THE COURSE's sum is unchanged (the road, the engine, the hash are untouched).
- **The lab E2E** `sideways-lab.mjs`, whole: **497 / 497 — ALL GREEN** (the real-touch `run` check at its slower test car: 5 corners).
  - **`neon` (new, 30 checks + 43 shots):** THE TESTED TABLE measured again in this run — purple: MIAMI 42 · SUNSET 51 · TOXIC 103 ·
    GOLD RUSH 58 · ICE 64 · LAGOON 64 · EMBER 82 · magenta: ULTRAVIOLET 61 · TOXIC 106 · ICE 67 · EMBER 60 · teal: SUNSET 79 ·
    ULTRAVIOLET 58 · TOXIC 51 · GOLD RUSH 88 · LAGOON 61 · EMBER 90 · midnight: 55 … 94 (the line: 32; the dropped ones: SUNSET 24,
    ICE 33, MIAMI 37, GOLD RUSH 38, LAGOON 43 on the skies they blend into). THE PROGRESSION: seed 7 EMBER → ICE → ULTRAVIOLET ·
    seed 31 EMBER → ULTRAVIOLET → SUNSET — each `neonAt`'s own. THE WAVE read off the picture: below its front 7,000 + pixels of the
    new pair and 0 of the old; above it 19,000 + of the old and 0 of the new. Two pairs changed: 29 → 29 programs, textures
    unchanged. `?neon=6` pins ICE through a GEAR UP. The day's eight pastel bridges; the road's edge line 7 levels from neutral.
  - **`ghost`:** 0 stray glow cells, each size twice (the world off + on) — its sources follow the pair.
  - **`speed` · `stutters` · `alloc`:** 60.0 fps at 4× CPU, 0 of 1,172 frames over 20 ms (night + day, the real car + the box; 40 / 34
    draw calls at the most — the palettes add none); a whole 75 s run at 4× CPU through 3 GEAR UPs (three pair changes): **0 of 4,513
    (night) · 0 of 4,533 (day)**; the lab's own garbage 1.3 / 1.7 KB a second, three.js 47.4 / 29.0.
- **The smoke test**: **33 / 33**, with THE PAGES LOAD, on fresh emulators.
- **THE SERVERS:** the add-on started its own `serve.mjs` on :5173 (plain, then `--emu`) + the emulators — ALL STOPPED by their PIDs.
  Only the owner's preview on :5190 is running.
- **The look:** `Downloads\NEON\sideways-p2c\` — `sheet-neon-sky-1 … 4.jpg` (the eight pairs on each night stage),
  `sheet-neon-day.jpg` (the eight pastel bridges), `sheet-neon-wave.jpg` (the wave at GEAR UP).
