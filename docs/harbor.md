# CITY 2.0 — THE HARBOR (the bible)

The title's city — THE ONLY CITY since **CITY 1.0 OUT** (Nov 5 2026: City 1.0, "the district" — `js/screens/district/` — deleted; its
time capsule in `Downloads\NEON\museum`, its code at the git tag **`city-1.0-final`**; the older tag `city-1.0` = Oct 20, before the
Harbor began). A once-only, never-redo build with an uncompromising quality bar. **Every later part follows this file.** The default
address since WINDOWS (Nov 1); an old `?city=2` or `?city=1` link lands here too.

**THE MASTER PLAN: [`docs/harbor/plan.md`](harbor/plan.md)** — the owner's decisions for every part (the big picture: what each
part builds and what comes later). Every part reads it first. It is a READ-ONLY reference: each part builds only what its own
prompt asks, leaves room for what comes later and never contradicts it; if the prompt and the plan disagree, the prompt wins —
then tell the owner. The rules (size rules, hero pieces, the floor-not-ceiling reference, budgets) stay in this file.

## The vision
A 1920s Art Deco city in heavy neon, across a harbor, that is LIVE to the player's own place and time — their real sun, moon,
stars, weather, seasons, holidays, party nights — and **we never tell them; they discover it.** Weather effects only when it is
really happening.

- **iPhone held upright is the baseline and the majority.** Design every pixel for 390–430 pt wide first. Desktop is a minority
  but must look just as good: a wider panorama with more to see, never a stretched phone.
- **Quality bar: STUNNING.** Nothing may look cheap, day or night. DAY and NIGHT must feel like two different cities — the same
  city, two totally different vibes. At golden hour, rays of sunlight stream between the buildings as the sun passes behind
  them; real shadows and textures everywhere. Night neon is a show-stopper, party nights jaw-dropping, holiday details insanely good.
- The Harbor is **its own city** — not tied to or branded off any one game (RUMRUNNER included).
- Keep **ALWAYS NIGHT** (seasons + holidays still show). Keep the **audio logic exactly as it is** (MOOD MUSIC by time of day, the
  lobby's synced song, each game's music); the music + menu buttons stay where they are.

## The owner's decisions (Oct 20 2026)
- **THE REFERENCE IS THE FLOOR, NOT THE CEILING.** `docs/harbor/ref/` (`city2-harbor.png` night + day, `city2-harbor-closeup.png`,
  `river2.js` — the approved mockup renderer, city "harbor2") locks the layout, camera, proportions and mood. Every piece in the
  real build must clearly beat its mockup version in craft, detail, texture and light — never match it and stop. Port the
  NUMBERS only: never import, copy-paste or serve anything from `docs/harbor/ref/` (it is in `.vercelignore`); use the app's real
  fonts. The mockup's numbers are CSS pt at 402×874.
- **Layout:** the skyline across the harbor (lots of sky above for the sun's arch, moon, stars); a pier with a Ferris wheel on the
  left; a lighthouse in open water on the right with a keeper's cottage; boats (the riverboat "Rosie" with bulbs, a water taxi, a
  tug, sailboats by day); then the near STAGE: a waterside road (two stop lights, a bus, cars) behind a promenade nearest the
  viewer (lamp + tree pairs incl. trees at the front corners, a bench, planters, a seasonal vendor cart, people), and the
  SPEAKEASY on our side bleeding off the left edge (windows you can see into, the unmarked door, a crafted awning "EST. 1924", a
  visible rooftop with planters and string lights). The promenade at night needs rich lamp light (it was too dark in the mockup).
  The skyline has real gaps and varied heights along the sun's path so golden-hour rays can stream between buildings (planned now:
  `SUN_GAPS`).
- **The skyline vs the sign (asked + decided Oct 20 2026):** with the real sign, the mockup's tallest towers would rise 23–63 pt
  into the tagline. The camera stays the mockup's (so the water, road, promenade and the size rules are exactly as approved) and
  the skyline is SQUEEZED: the tall towers shrink more than the low ones so the skyline keeps its dramatic peaks and never looks
  squat or flat-topped; the landmark towers stay the tallest; the tallest crown stops 10 pt under the tagline; the freed sky is
  the sun's arch.
- **A phone sideways (asked + decided):** the whole city, smaller (the wide camera; people ~9 pt). The size rules are for the phone
  held upright.
- **SIZE RULES** on a ~402 pt-wide iPhone: people ~20 pt tall (hats, scarves, coats readable by shape + colour), cars ~50–60 pt
  long, the bus ~110 pt, lamps ~45–55 pt, tree canopies ~40 pt, stop lights ~55 pt (heads 1.3× real size, bright, with glow +
  wet reflection). Far skyline windows are glitter (no detail expected; distant brick and blinds must never read as lit windows by
  day); the near stage is where life happens; **nothing alive under the dock**; every new feature gets a size check (pt on a real
  phone) before it is built. **"If it would look flat in a photo, it isn't done":** every surface gets texture, relief and shadow.
- **HERO PIECES = everything that draws the eye, no exceptions:** everything that moves (planes, the banner plane, helicopters,
  jets, birds / gulls / wildlife, the UFO, satellites, boats, the bus, cars, trucks, plows, people) plus the landmarks (the
  speakeasy, the Ferris wheel, the lighthouse, the pier, the landmark towers) and every sign and billboard. Each is crafted like an
  illustration (real shading, detail, light) and reviewed up close by day and by night. The existing sky systems keep their
  behaviour (flight paths, schedules, real-sky timing); their ARTWORK is rebuilt to this standard in Part 6.
- **SIGNS:** built like the NEON logo (`ui/logo.js` — bent glass tubes: glass body, near + wide glow, white-hot core, highlight,
  electrode caps, clips), real cabinets with depth, brackets, chaser bulbs; each game has its own neon sign in the city (and its own
  tube logo, reused later by the lobby's sign swap); beautiful unlit by day (clear glass, sun glints, weathered paint, cast shadows).
- **Depth + contrast so neon pops:** 4–5 skyline depth layers with atmospheric haze, dark mid-ground silhouettes, a horizon glow,
  floodlit crowns, reflections in the harbor, bloom.
- **Holidays:** the US set (Halloween, Thanksgiving, Christmas, NYE, Valentine's, St. Patrick's, Easter, July 4th) + Memorial Day
  and Veterans Day (American flags in windows and on buildings — also for July 4th — and a Veterans Day flyover) + Day of the Dead.
  **Party nights** (Fri/Sat) build all night: classy warm-up → spectacle at the peak → the midnight finale. **Hidden tappable easter
  eggs**, never explained, from common to legendary (some once a year), incl. a few subtle, rare nods to the owner's home town,
  Grand Rapids.
- **Sound:** nothing may rely on a subtle sound (the music is loud) — important moments use a music change, a short duck, or crisp
  on-beat hits, always with a strong visual. With the music OFF, a premium, relaxing city soundscape plays instead (a distant
  foghorn, gulls, an occasional far-off honk, light traffic, a soft city hum; a night version) — never cheap (Part 12).
- **Accessibility + modes:** respect prefers-reduced-motion (a calm, still-beautiful version); Low Power / low tiers degrade
  gracefully (fewer moving things, never a broken or ugly city); the Dynamic Island / notch and home-indicator safe areas; a phone
  turned sideways (the wide camera; never a broken layout).
- **Future growth** (room designed now, built later): parades, a rooftop party / summer rooftop garden at the speakeasy, the
  banner plane (daily challenges, holiday messages, game announcements, July 4th F-16s), a party yacht with a helicopter landing,
  a snowman through a snowy day, the player's own figure walking into the speakeasy, the city "remembering" the day; **LOBBY 2.0**
  (the live city IS the lobby: guests as figures on the promenade outside the speakeasy door; on start the sign swaps to the
  game's neon logo and everyone walks inside), **BOARD 2.0** (the bar inside the speakeasy, its windows looking out on the live
  Harbor), **PROGRESSION 2.0** (levels 1–100, a wardrobe whose pieces turn neon at night, entrances), a future single-player mode /
  daily challenges (keep a doorway for them: the events system's lanes). Every future addition meets the same quality bar.

## The 12 parts
| # | part | what |
| --- | --- | --- |
| 1 | **foundation + blockout** ✅ | the flag, the projector + per-size camera, the layout, baking + the memory budget, lanes + events, the &grid overlay, a grey box of the whole approved layout, tests, this file |
| 2 | **skyline** ✅ | the composition (hero towers, word towers, clusters, the newer city's glass), the far bands, the facades (real stone / terracotta / brick / glass by day, glitter at night), the haze, the landmark towers' full craft + floodlit crowns, the golden-hour rays through the sun gaps, addressable windows + words in the windows, the searchlights, the sun's + the moon's arches re-fit, the tagline fade |
| 3 | **neon + signs + billboards** ✅ | the tube signs (each game's own), the hotel's blade, JAZZ, billboards; the neon outlines on the buildings + the NEON NEEDLE + the LED facades; the premium NEON logo + its anchors; each game's tube logo; unlit by day |
| 4 | **water** ✅ | reflections in perspective, ripples, the lights' smears, the quay lamps in the water (+ Part 3 touch-ups); wakes: hooks for 5 |
| 5 | **harbor hero pieces** ✅ | the Ferris wheel (turning, bulbs), the lighthouse (the beam), the pier, the boats (Rosie and her bulbs, the taxi, the tug, the sailboats) — the landmark towers moved to Part 2 |
| 6a | **the everyday sky** ✅ | planes (capped contrails), the banner plane, skywriting + skytyping, the helicopter, birds (gulls, swifts, geese, bats), hot air balloons, the sun's haze + the moon's art, a real aurora, THE DRONE SHOW, the holiday sky table; section 0: the tier on iPhones, the wheel at night, signs off the hero towers |
| 6b | the special-occasion sky | jets + the air show, the UFO, skydivers, the witch, Santa's sleigh — the existing systems' behaviour, new artwork |
| 7 | **the speakeasy** ✅ 7a + 7b | the facade, rooms you can see into, the door + the knock, the awning "EST. 1924", the rooftop (planters, string lights, people) — 7a the look, 7b THE LIFE (the window moments) |
| 8 | the stage | the promenade, lamps, trees, bench, planters, the cart, people who walk, the road, the bus, cars, stop lights (cycle, wet reflections) |
| 9 | seasons + weather | the trees through the year, snow on everything, rain and puddles, fog, frost; the city's materials in each |
| 10 | holidays + the banner plane | every holiday in the list, flags, the Veterans Day flyover; the banner plane's messages |
| 11 | party nights | the warm-up → the peak → the midnight finale on the Harbor; `partyLight()` for the lobby's still |
| 12 | easter eggs + sounds + memory + desktop + switch-over | the eggs (common → legendary), the music-off soundscape, the city remembering the day, the desktop pass, the switch to default + the backdrop (menus' still) |

## The flag (history — CITY 1.0 OUT, Nov 5: there is no flag any more; an old `?city=1` / `?city=2` link is the Harbor, `?city=2` kept
on the address bar by `identity.js#setUrlRoom`, read by nothing. title.js imports the Harbor on every visit — a failed load is tried once
more, then THE CITY COULDN'T LOAD + RELOAD (title.js#cityDown). What follows is how the flag worked until then.)
- `?city=2` is a plain URL flag only. It is read once in `js/screens/title.js` (one top-level line: the harbor module is imported
  only when the flag is in the URL — a normal visit never requests a harbor file) and the scene is created with one gated line:
  `scene = (createHarbor || createDistrict)(…)`. Never saved to localStorage, cookies, the profile or Firebase; never in a menu;
  kept in the address bar by `identity.js#setUrlRoom` (like `pdperf`), so a dev session stays on the Harbor across a refresh, a
  rejoin and back to the title;
  the service worker caches files by URL and never a default path (`sw.js` is network-first, no precache list — nothing to change).
- Every title flag works with it: `&when &tz &at &wx &rained &wind &speed &force` (core/sky.js#skyClock), `&intro &idle` (under `?emu`).
- Harbor-only flags: **`&grid=1`** (the dev overlay: the safe areas, the sign + tagline, the skyline limit + the squeeze, the
  sun's arch band + the roofline + the sun now, the sun gaps, the eight lane rects (dashed, named), the door's tap target,
  size boxes: a 20 pt person at z 47 and a 110 pt bus at z 60), Part 6a's sky previews (`&force=banner|skywrite|skytype|drones|helicopter|
  balloons|balloon-festival|aurora…&text=…`: docs below, Part 6a), **`&debug=1`** (logs the camera, the layout and every bake with the
  memory per layer; Part 5: an ON-SCREEN FRAME-TIME READOUT top left — the tier + DPR, frames drawn a second, the scene's work
  per drawn frame mean / p95, the frame interval + the share over 20 ms, what keeps 60 fps, "water quiet" — for checking the
  real speed on a real phone; C1.5: + THE SESSION line — slow frames since the city showed, of how many, the longest run, the
  longest frame: read it after a minute, one honest number; DT1: the readout sits at the BOTTOM, just above the dock, + an `after 10 s` twin of
  the session line — the count without the load), **`&force=demo`** (the demo event, end to end), **`&scene=<name>`** (NEON PASS 3: holds one of the
  party show's scenes on a party night or with `&force=neon-party` — `climb%2Bcrowns`, `call%2Bchase`, `sweep%2Bfins` …).
- **THE PREVIEW PANEL** (Oct 22): the owner's TEST pill (admins only) switches every one of these live, on her phone or on every
  phone on `?city=2` (`city2/live`) — see the section below; `&panel=1` shows it without an admin under `?emu` / on `/tests/` pages.
- Previews: `tests/integration/title-preview.html?city=2&…` (no Firebase); shots: `node shots.mjs "<browser>" --preview --city 2
  --safe --sizes harbor --scenes day,golden,night,party,rain,snow` (`--crop stage`); perf: `node title-perf.mjs "<browser>" --city 2`.

## Working on the Harbor (every later prompt — NEON PASS 5 + 6)
- **Tests while working:** `node --test tests/harbor.test.mjs` (seconds) + `ONLY=<the groups the task touches> node e2e-harbor.mjs
  "<browser>" ./shots-harbor` (every group + which cloud job runs it: `tests/integration/harbor-jobs.mjs`); **the whole suite
  once before the commit** (no ONLY: three parallel shards + panel + perf alone — docs/testing.md). Then the unit suite + a quick
  default-city check.
- **Safari:** WebKit can't be installed on this machine (NEON PASS 5 + 6 + THE DAY PASS's Known issues) — every canvas effect takes the Safari-safe path
  (`js/ui/canvas-safe.js`: no `ctx.filter` without `blurWorks()`, source rects through `blit()`, sprites through `ctx2d()`), and the
  tiering never treats a capped frame rate (iOS Low Power Mode's 30 Hz) as a slow city. **The owner's iPhone decides** (`&debug=1`).
- **Perf (C1.5 — THE GATE IS RELATIVE; the owner's iPhone decides):** a `git worktree` of the commit before served on :5174
  (`node scripts/serve.mjs 5174`) vs the working tree on :5173, then ONE run of `node title-perf.mjs "<browser>" --city 2 --ab
  http://localhost:5174 --scenes np-night,np-party --size 402x874` — it interleaves A B B A A B itself (the page not measured is
  hidden: its city stops), waits for a settled city, throws away a window whose tier moved, judges FRAME PACING first (the
  interval p95 + the share over 20 ms) then work, against the windows' own noise: `same` / `faster` / `SLOWER` (exit 1). The
  absolute budgets (8 / 6 / 4 ms) print as WARNINGS only. A flag's cost: `--scenes np-party --vs n4-punch`. Tier 2 on a party
  night needs `--cpu 1–2` (at 4× without a GPU it steps itself down); tier 0 at 4×. Then the owner's `&debug=1` session line.
- **No look change, proved:** `node pixdiff.mjs "<browser>" --scenes night,party,noon,golden` (A = :5174, B = :5173: still frames,
  reduced motion + a seeded random, an A-vs-A noise floor; `--burst 8 --gap 250` for side-by-side moving frames).

## The architecture (Part 1)
```
js/core/harbor-layout.js   PURE  the projector, the camera per screen, the SIZE table, the squeeze, the sun gaps, the whole layout, screen boxes, the roofline, the lane rects
js/core/harbor-events.js   PURE  lanes + events, the stateful scheduler (anchor + replay, budgets, rarity, heavy events → density), the built-in events
js/core/harbor-windows.js  PURE  (Part 2) every window's dice + the light timeline (City 1.0's), the pixel font, layoutText (words on the word towers)
js/screens/harbor/scene.js        createHarbor(): the district's API; the frame; the sky modules wired in; rainbows + party rules; the dock's rects
js/screens/harbor/bake.js         the baker: two sets of canvases, chunked steps, the crossfade, the memory budget
js/screens/harbor/tones.js        the day / golden / night tints (from the real sky's weights), the haze by depth, the real sun's side + height (sunLook)
js/screens/harbor/shapes.js       world-space drawing: boxes (the faces the camera sees), people, vehicles (the crowns: blocks.js)
js/screens/harbor/blocks.js       (Part 2) a skyline building crafted: materials, Deco piers + spandrels, cornices, setbacks, weathering, the glass,
                                  the sun's side + cast shadows, the street's glow, floodlights, every crown; cellRect (a window's pane on screen)
js/screens/harbor/skyline.js      (Part 2) the two skyline groups ('far', 'near'), far → near, with their veils; the facades' bake steps
js/screens/harbor/lights.js       (Part 2) THE LIT WINDOWS: their own bake (the light key) + what changes every frame (glitter, TVs, a light switched
                                  off / on, the beacons, the words: spell / set)
js/screens/harbor/rays.js searchlights.js   (Part 2) the golden-hour rays through the sun gaps; the rooftop searchlights (hardware + beams)
js/core/harbor-neon.js     PURE  (Part 3) the neon palette (roles + schemes), the outlines, the sign spots + their checks, tonight's pick
js/core/tube-path.js       PURE  (Part 3) SVG paths → tube polylines, the uneven light along a tube (shared with ui/logo.js)
js/screens/harbor/tubes.js       (Part 3) THE TUBE: lit (glows, body, core, highlight) + unlit glass, caps, clips; sprites
js/screens/harbor/signs.js       (Part 3) the signs' art (cabinets, icons, HOTEL, JAZZ) + the billboards
js/screens/harbor/neon.js        (Part 3) the manager: spots → signs, outlines projected + cut, sprites built a few a frame, power, moments
js/screens/harbor/sky.js          the sky's gradient + horizon glow (the real sky on it = the district's sky modules)
js/screens/harbor/water.js        (Part 4) THE WATER: the base (baked) + the live mirror of the frame above it, the light columns, the ripples
                                  on the real wind, the paths, the edge; hooks reflect / light / wake / set
js/core/harbor-boats.js    PURE  (Part 5) the boats' routes on the clock (never through the pier; day / night per cycle), boatAt, boatSpeed
js/screens/harbor/wheel.js        (Part 5) THE FERRIS WHEEL: the turning steel, the gondolas, the bulb show + schemes, the A-frames, cached 20×/s
js/screens/harbor/quay.js pier.js lighthouse.js boats.js road.js speakeasy.js stage.js foreground.js   the layers, far → near
                                  (Part 5: pier.js the crafted pier + platform; lighthouse.js the crafted lighthouse + THE BEAM;
                                  boats.js Rosie, the taxi, the tug, the sailboats, wakes, reflections)
js/screens/harbor/grid.js         the &grid=1 overlay
js/core/harbor-sky.js      PURE  (Part 6a) the aurora's nights (seeded + Kp storms), the moon's look, what may fly (the weather gates, balloon hours),
                                  sky messages (skytyping lines, skywriting strokes, banner panels), the birds' calendar, THE HOLIDAY SKY
                                  table (SKY_HOLIDAYS + setSkyHoliday), the drone show's shapes + timeline
js/screens/harbor/skyfx.js        (Part 6a) THE EVERYDAY SKY's manager: events → pieces, the holiday sky on the clock, &force= previews,
                                  free lanes for the planes, the heavy pieces' quiet, the API (harbor().sky)
js/core/harbor-show.js     PURE  (NEON PASS 3) THE PARTY SHOW's director (scenes on the beat → per building: its tubes ×, its party colour,
                                  a live effect — climb, fins, chase, a crown's flash; the drops; the searchlights' + the wheel's cues) +
                                  THE EVERYDAY MOTION's pick (a sign spells on, one blinks, an icon cycles its colour, slow chasers)
js/core/harbor-beat.js    PURE  (NEON PASS 5) THE BEAT: the clock locked to the song's grid (real bars), the kicks heard (onsetStep), half-time
                                  punch (audio/beat.js: the grid + the AnalyserNode; docs/audio.md#the-beat)
js/ui/canvas-safe.js             (NEON PASS 5) Safari-safe canvas: blurWorks() (ctx.filter tested by its pixels), blit() (clipped source
                                  rects), ctx2d() (no throw out of iOS canvas memory); C1.5: safeCtx() (every Harbor context: a refused one
                                  draws nothing + is counted — the scene steps its tier down), starvedCount()
js/core/harbor-dark.js    PURE  (C1.5) ONE "HOW DARK IS IT" INPUT: darkness() (DT1: THE DUSK CURVE on the sun's elevation + cloud / storm / eclipse
                                  terms, all 0 today) + the named ramps every lighting decision reads (litK) + (DT1) THE BLUE-HOUR POWER-UP: power(),
                                  tonight's order (powerOrder), the windows' share + bias
js/core/harbor-signdim.js PURE  (C1.5) THE SIGN-DIM HOOK: sky messages dim the logo + fade the tagline (createSignDim; title.js applies it)
js/core/harbor-speakeasy.js PURE (7a) THE SPEAKEASY's plan: the facade's heights (SPEAK_V), the rooms behind its windows (ROOMS, roomLight by the
                                  hour), the weekly ghost ad (ghostAdGame), the corner turn (CORNER_TURN) — drawn by screens/harbor/speakeasy.js
                                  (walls painted flat + projected; createSpeakeasy: the rooms lit, the pole, the ad's / the blade's lamps; 7b's hooks)
js/screens/harbor/waterfront.js  (NEON PASS 2) the storefront strip at the water's edge (shapes, not words)
js/screens/harbor/skybeams.js strings.js   (NEON PASS 4) the party's sky beams (one shape table, a sprite per colour); the string lights
js/screens/harbor/clouds.js dayfx.js       (THE DAY PASS) THE CLOUDS (real cover + wind, KINDS + set() for Part 9); the day's motion (flags, glints)
js/core/harbor-wind.js PURE  (ATM-A) THE WIND AS ONE SYSTEM: the input (live / &wind= / &force=windy|gale / a calm fallback) → ONE state a frame —
                                  the level + lean, GUSTS AS SEEDED WAVES rolling from the upwind edge (at(u), v(u)); every reader shares it
js/core/harbor-weather.js PURE  (9a) THE WEATHER MODEL: the live / forced answer → ONE city state (cityWeather), its soft transitions
                                  (stepWeather: the rain builds, the drips, the street drying), wetFrom, the previews (WX_FORCE)
js/screens/harbor/rainfx.js lightning.js waterfog.js wetground.js glasswx.js   (9a) THE RAIN (depth, the wind's slant, lit by the tubes +
                                  the lamps, rings + splashes) · THE LIGHTNING (capped) · THE FOG ON THE WATER · THE WET PROMENADE (puddles
                                  drying patch by patch, the lamps' wet streaks, the awning's drips, the speakeasy's wet glass) · THE WEATHER
                                  ON THE SIGN + THE GLASS (the beads on the tubes, the glaze + icicles, the dock's + the corner buttons' rain + frost)
js/core/harbor-remote.js  PURE  THE PREVIEW PANEL's registry: every &force= preview, the scenes, times, weather, holidays; validation
                                  (shared with /api/admin), the state → the URL flags, the status line
js/screens/harbor/remote-panel.js THE PREVIEW PANEL's sheet (THE OLD REDS: lazy — fetched once the server says "admin")
js/screens/harbor/remote.js       THE PREVIEW PANEL: the city2/live listener (everyone on ?city=2), the owner's TEST pill + sheet
js/screens/harbor/air.js banner.js smoke.js birds.js balloons.js drones.js moon.js   (Part 6a) the airliners + satellites + the
                                  helicopter · the banner plane · skywriting + skytyping · the birds · balloons · the drone show +
                                  its barge · the moon, the golden-hour haze, the aurora
```
- **The public API City 1.0's `createDistrict` had** (title.js + title-neon / title-taps / title-dock use it; `screens/backdrop.js`
  keeps a still of it for the menus): `set, look, hit, signOn, palette, signCol, refresh, safeTop, safeBottom, state, setTier, tier(), sun, neonMoments,
  signCount, now, speed, skyline, frames, cost, party, finale, partyLight, street, knock, door, rainbow, debug, destroy` +
  `harbor()` (City 2.0 only; `__district.harbor()`) + `wake(ms)` / `hold(ms)` (cleanup pass 1: keep 60 fps / don't step the tier).
- **The sky modules City 1.0 shared** (moved into `screens/harbor/` + `core/` by CITY 1.0 OUT): `stars, fx (back + front), sun (draw,
  through, halo, dim, moments — the rays are the Harbor's own, rays.js), aircraft (the pure half), weather-fx (sky, fogLayer, flash,
  moonVeil), frost (pane), fireworks-2d, rainbow (update, sky), live-weather` + `core/palette.js`. They get `resize(W, H, HZ)` with HZ =
  the far quay's waterline and the same frame object (`fs`) City 1.0 built, incl. `skyline` (the Harbor's roofline: the sun fits its arch to it, the planes
  keep above it).
- **Draw order:** the sky (gradient, stars, the moon + sky fx, the sun, planes, clouds, rain veils, the rainbow, birds,
  fireworks) → **far** (haze band, far band + the glass towers, mid band + the middle tier) → **farLit** + glitter → the far NEON (Part 3: the middle tier, the threads, the LED facades, the far icons) → the sun's
  halo + the rays (behind), swifts, fog → **near** (the hand-placed towers, the near band, hero blocks, the searchlights'
  hardware, the quay + its lamps) → **nearLit** + the TVs, switched lights, words → the near NEON (Part 3) → the quay lamps (Part 4: lit) → the beacons → the rays' veil → fog → the
  searchlights' beams → **water** (the base) → THE WATER (Part 4: the frame above the waterline mirrored, rippled; water.js) → **harbor** (pier, wheel, breakwater, lighthouse, cottage) → boats → **road** → traffic →
  **stage** (promenade, stop lights, speakeasy, lamps, trees, bench, planters, cart) → people → lights (lamps, stop lights, the
  knock) → rain drops, snow, the flash, frost, the eclipse → the vignette → &grid. **Bold** = baked.
- **Baking:** each baked layer is a full-width band of the screen (only its rows), drawn per LOOK KEY (Part 1: the tone weights in
  sixths + the camera) in small steps — `TIERS[tier].bakeMs` (2 / 3 / 4 ms) a frame, never a blocked frame (the very first bake, while
  only the sky draws, takes 3× + 2 ms, and the lit layer's first bake 2×) — into the second set,
  then crossfaded in over 1.2 s and swapped. Progressive start: the sky draws from the first frame; the city fades in (0.7 s)
  when its first bake is done (≈ 6–10 frames). A moved rect (the title reports the sign's and the dock's real rects a frame after
  mount and every 500 ms), a resize or a tier change re-lays the city. **A re-layout never blanks it:** `plan()` keeps each
  group's current canvas and `ready`, with the band it was baked for (`show`); the scene draws that stale layer — in its old band
  when the pixel size is unchanged, stretched into the new band after a resize or a tier change — until the new bake swaps in,
  then the crossfade (from `prev`). Only `next` (the bake target) is resized, when a bake starts; `settle()` gives the spare
  canvas its group's size again after the crossfade (and after the first bake), so the steady state is two sets at the current
  size. A bake never starts during a crossfade (its source is `next`): the look's rebake waits, a re-layout's bake is queued
  (`wantBake`). The sign or the corner buttons moving without the city moving only re-computes the lanes (no bake).
- **Memory budget** (`bake.js#MEM_BUDGET_MB`): the baked layers (both sets, the facades' + the lit windows') ≤ **24 / 40 / 64 MB** at tier
  0 / 1 / 2; the water's canvases and the neon's sprites are reported next to them (`harbor().mem`, `harbor().neon.mb`) and the E2E holds
  their sum under the same figure; the sky canvas, the vignette, the quay-lamp sprite and the stars (~3 MB at DPR 2) are small and outside it. Baked layers
  are capped at DPR 2 (the main canvas's own DPR: tier 2 = 2, so DPR 3 bakes would be downsampled anyway; a DPR-3 stage is possible
  later only together with a DPR-3 main canvas — measure first). Over budget, the tallest layers step down to DPR 1.5, then 1.
  Measured: 15.6 MB at 390×844 tier 2 (+ the main canvas 5.3 MB), 13.3 MB at 1440×900. Canvases are reused on a re-bake, never
  more than two sets, and `destroy()` sets every Harbor canvas to 0×0 (+ the stars', since cleanup pass 1). The E2E proves 20 title ↔ setup cycles leave the same MB and no
  growing heap.

## The camera + the layout (Part 1 numbers)
World units: x right, y up, z away; the camera at x = 0, CAMH up, level. `sx = VPX + F·x/z`, `sy = VPY + F·(CAMH − y)/z`.
- **The mockup (402×874):** VPY 540, CAMH 13.5, F 600. Visible half-width = 0.335·z. Ground: y = 540 + 8100/z.
- **Upright phone:** F = 600 · W / 402 (390–430 keep the same composition), CAMH 13.5, VPY = dock top − 4 − F·CAMH/36.5 (the
  front row stands 4 pt above the dock). The squeeze limit = tagline bottom + 10. Measured (real title, iPhone safe areas):

| size | F | VPY | squeeze s | person | bus |
| --- | --- | --- | --- | --- | --- |
| 390×844 | 582 | 509 | 0.65 | 19.2 pt | 107 pt |
| 402×874 | 600 | 532 | 0.65 | 19.8 pt | 110 pt |
| 412×915 | 615 | 568 | 0.65 | 20.3 pt | 113 pt |
| 430×932 | 642 | 575 | 0.65 | 21.1 pt | 118 pt |
| 874×402 (sideways) | 270 | 262 | 0.33 | 8.9 pt | 50 pt |
| 1440×900 | 604 | 566 | 0.65 | 19.9 pt | 111 pt |

(The 874×402 + 1440×900 rows are Part 1's; since DESKTOP (Nov 2) every wide screen runs THE DESKTOP CAMERA below — 1440×900: F 725, the eye
at 8, squeeze 0.66, people ~33 pt.)

(Squeeze: Part 2 numbers. Part 1 measured 0.55 / 0.52 / 0.76 / 0.66 / 0.28 / 0.52 — very different drama per phone.)

- **Wide (desktop, an iPad sideways, a phone sideways) — THE DESKTOP CAMERA (DESKTOP, Nov 2; the owner's desktop questions, "go with your
  recs"; passes/desktop.md):** room = dock top − 4 − tagline bottom − 10; F = max(600 · room / 411, people ≥ 9 pt) × **DESK.kF 1.4** (easing
  back to ×1 when the room is under ~220 pt — a phone sideways), CAMH = min(13.5, 0.55 (0.4 short) · room · 36.5 / F, **DESK.camh 8**), the
  near edge (the line above the dock) at **z DESK.zFront 50** (a phone: 36.5) — closer + LOWER: the water + the skyline the picture, the
  promenade a shallow band that runs on past the dock's top to the screen's foot (the dock floats over its middle). The numbers were picked by
  the feasibility check: the skyline keeps the phone's own squeeze (~0.66) + the word towers' faces exactly the phone's (WORD_FACES: a quay
  hero in front trimmed ≤ 12 %) — 1.65× had flattened it to 0.45 + cost the faces 7 rows. **COMPOSED up to DESK.wMax 2.2 : 1**: wider, the
  composition frame starts at cam.cx0 (the speakeasy at its left edge) and a soft fade to dark covers the rest (css/title.css .nd-scene::after,
  0 wide at ≤ 2.2 : 1). Everything that enters (people, cars, boats) spawns past the REAL screen edge (cam.hw / cam.W), so it comes in
  through the fade. Wide-only fixes: the billboard on a taller frame clear of the roof's guests + the string pole (the low eye looks UP at
  the roof), the EMPIRE kept second, the wheel by the phone's rule (just right of the speakeasy — off the word face), the billboard wins
  over a panorama sign. The sign ~1.25× bigger on a desktop (the wide media query); a phone sideways: the sign smaller + the dock scaled
  0.8 (the landscape-short query). The panorama (towers further out, the promenade to the right edge) is Part 1's, still generated.
- **THE RESIZE (DESKTOP):** while the window changes the last frame is HELD at its built size + the whole layer scaled uniformly (cover,
  anchored bottom-centre — scene.js#pinResize); the debounced re-fit (180 ms) lays out + draws in one frame + lets go; a pixel-ratio change
  (another monitor) is caught by a per-frame devicePixelRatio read + the media query. THE PIXEL BUDGET (harbor-tiers sceneMp: 1.6 / 2.0 /
  2.6 MP — measured: 60 fps at 1920×1080 on a DPR 2 screen) caps the scene + fireworks canvases' ratio on a big monitor — a phone never reaches it.
- **DESKTOP COMES FREE (the standing rule, CLAUDE.md):** phone-first always; every pass checks ONE desktop size (1440×900, shots.mjs `--sizes
  pass`) beside the three phone widths; sideways + iPad only in a desktop pass + FR6 (`--sizes desk-pass`); e2e-harbor `desktop` proves the
  camera, the dock, the hover, Esc, the resize, the iPad, a phone sideways + a phone untouched.
- **The squeeze** (`squeeze(cam, yMax)`): above a knee (55 % of the way from the limit down to the horizon; lower for a short
  strip of sky) the height above the knee is scaled by s with a soft start, so the highest top (crown included) lands on the limit.
  Monotonic (taller stays taller), low roofs untouched. **Part 2 (the owner's call, Oct 21 2026: "same skyline, extra sky"):** an
  upright phone uses the REFERENCE phone's squeeze (`REF_TITLE`, 402×874 — the tightest) — the composition is placed by screen
  fraction (`fxAt(f, z)`), so every phone shows exactly the same skyline scaled to its width, s = 0.65 everywhere; a roomier phone
  (412×915: ~30 pt) keeps more sky above the crowns; a phone tighter than the reference falls back to its own limit (min of
  the two). A wide screen fits its own.
- **Depths:** haze band z 620–820; far band 380–560; mid band 300–360; landmarks 255–290 (+14 deep, tiers step in 26 % and back
  1.3); near band 232–250; hero blocks + the far quay 230 (top 0.4, foot −1.2; lamps every 11); water 64–230; railing z 64 (y 1.1);
  road z 54–64 (lane at 59); promenade z 30–54; the speakeasy z 44–60, 10.5 tall, 11.2 wide, its x0 28 pt past the left edge.
- **The towers** (Part 2, `TOWERS`: screen fraction f, z, width, height + crown, before the squeeze): the two dominant ones —
  the SUNBURST 0.622/258/12.5/96+17 (the city's one gold crown) and the EMPIRE 0.105/266/15/90+15 (five setbacks, the mooring
  mast; our own design) — and the slimmer NEEDLE 0.49/286/8.5/80+18; the WORD towers wordA 0.765/247 (19 cols × 1.25, rows 1.95)
  and wordB 0.94/247 (15 cols) side by side for horizontal words (Part 3: wordA 0.759 + wordB 0.928, pitch 1.1 — both whole on
  screen with the lighthouse in the slot between them), wordV 0.25/258 (5 cols × 2.0, rows 1.95) for vertical ones; the
  middle tier in clusters (m-edge −0.012, m-dome 0.395, m-twin 0.44, m-step 0.565, m-right 0.99; 46–62 tall); the newer city's
  glass glassL 0.364/470 and glassR 0.79/540 (far, hazy). Forms (tiers + insets): sunburst, empire, needle, deco, slab, stepped,
  dome, modern. On screen above the waterline (402×874): sunburst 222 pt · EMPIRE 205 · wordV 205 · needle 187 · glass 160–168 ·
  word towers 154–160 · middle tier 103–143 · the bands ≤ 142. **THE TOWER MOVE (Dec 12):** the EMPIRE is the construction slot — from the
  first cycle (Oct 2027) its NEW designs (forms beacon · ziggurat · cupola · mooring · crown) are NOT squeezed: `tallOf` solves each one's
  height on the screen so its crown's tip lands LEVEL WITH the SPEAKEASY line (cam.orn — the title's "——◇"), nothing within 4 pt of the
  ornament (a desktop: the tip under its glow). Measured (iPhone insets): the tip at y 263 / 270 / 276 pt at 390 / 402 / 430, 81 / 93 / 117 pt
  above today's mast; a plain browser 390: y 201 (163 pt higher); 1440: y 384 (the ornament right above). A panorama adds towers both sides (forms cycle, every fourth a
  glass tower), with corridors between them on screen. **Hero blocks:** hotel 10..24 z230 h36 (blade sign; Part 2 moved it 2 left,
  clear of the corridor beside the sunburst) · PULSE −14..2 z233 h28 · NEON PAR 38..56 z234 h30 · JAZZ −50..−38 z230 h30 (roof tubes).
- **The bands** (haze z 620–820 h 52–96 · far 380–560 h 44–80 · mid 300–360 h 26–46 · near 232–250 h 20–34, packed: neighbours
  overlap 0.6), shaped by the middle tier's clusters (f 0.03, 0.4, 0.56, 0.98); brick only in the near band.
- **Harbor:** THE WHEEL STANDS ON ITS PIER OVER WATER (Part 2, the owner's review): z 132, r 12.6, its hub r + 5.4 up, its A-frame
  legs ±0.42 r; on a phone its x is the first where the left leg is ≥ 12 pt clear of the speakeasy's back corner (≈ 45 % across:
  the speakeasy hides the water left of ~36 %); its deck lands ~10 pt below the speakeasy's roofline, never level with it (tested
  at six sizes); a wide screen keeps it at −30·k (z-scaled). The pier runs under it from z 118 to the quay (7 wide: pilings,
  planks, a railing, lamps); **Part 5:** it widens into a PLATFORM under the wheel (`pier.head`: x ± (leg · r + 1.4), z ± 6) so
  the A-frames (± 1.7 in z) stand on its deck. Clear of the word towers and the hero crowns. Breakwater around the lighthouse z 150; lighthouse x 46 z 150 h 26 (r 2.4 → 1.7, bands at 25–38 % and
  60–73 %, gallery, lantern, dome); the keeper's cottage beside it. **Part 3:** on a phone it stands at f 0.8502 (z 150), in the
  slot between the two horizontal word towers (its gallery 2.3 wide fits between their faces; `lighthouseBoxes()` counts in the
  faces' cover, tested); a wide screen keeps x 46·k. Boats (Part 2: re-spaced so the harbor stays open around the pier; by screen fraction):
  Rosie 0.73 z 142 (24 long), the taxi 0.88 z 94, the tug at night / a sailboat by day 0.585 z 214, a second sailboat by day 0.92 z 205. **Part 5:**
  they sail on the clock (`core/harbor-boats.js`; these x are only their home marks): the tug 9.5 long, the sailboats 6.5 × 10.
- **Stage** (positions relative to the speakeasy's right face, −5.6 on the phone): stop lights at +2.6 (dir 1) and +18.1 (dir −1),
  z 54.6; the bus +13.6 z 60; cars +20.1 z 57.5, −2.4 z 57, −9.4 z 61; lamps +2 / +11 / +18.2 z 47 and +14.2 z 37; trees +4.4 / +15.4
  z 47.3, the front corners at z 37.4 (right: 84 % of the half-width; left: −6); bench +12.8 z 47.8; planters +0.2 / +6 z 43; the
  cart +9.2 z 37.6; people: at the cart, the doorman by the door, a couple, a dog walker, the cab hail, a stroller, a walker.
- **The SIZE table** (`SIZE`, pt at the reference phone at the thing's usual depth → `units(name)` world units): person 20 @ z 47
  (1.57 u), car 55 @ 58, bus 110 @ 60 (11 u), lamp 50 @ 47, canopy 40 @ 47, stop light 55 @ 54.6.
- **The sun gaps** (`SUN_GAPS`, Part 2, screen fraction / width pt × the city's scale): 0.046/6, 0.19/9, 0.322/8 (sunrise side) ·
  0.669/6, 0.84/6 (sunset side; Part 3: 0.851 → 0.84, between the word towers) — chosen against the WHOLE silhouette: no tower tier, landmark, hero crown or panorama tower
  stands in one (tested at six sizes, side faces included); a panorama adds corridors midway between its towers. Below a
  corridor's FLOOR the city stays one dense wall: a band's block there is CLIPPED (split; the piece in the corridor lowered to
  its band's floor: near 78, mid 84, far 100, haze 122 ref pt above the waterline — the farther bands stand higher behind), never
  dropped (tested: no hole through the base); a hero block may stand under one only if its roof is at the floor (JAZZ).
- **The door:** the front face's u 9.05–10.55, 2.6 tall; the tap target ≥ 44 × 44 pt around it (on screen, clear of the dock and
  the corner buttons — tested at every size).

## Lanes + events (`js/core/harbor-events.js`)
- **Lanes:** `sky-high, sky-low, skyline, water, road, promenade, windows, rooftop` — each a PLACE: `core/harbor-layout.js#laneRects`
  gives every lane a screen rect (`L.lanes`, pt), where its events draw:

| lane | rect | 390×844 (iPhone safe areas) |
| --- | --- | --- |
| `sky-high` | safe top + 4 .. the neon's top − 4, stopping 4 pt left of the music button and (7a §0, the split corners) starting 4 pt right of the ☰ (`cam.cornerL`) — the banner plane's strip | ≈ 52,66 · 278×76 (the sign 24 pt higher) |
| `sky-low` | the tagline's bottom + 4 .. the roofline's median (things here pass BEHIND the taller roofs); once the tagline has faded (`cam.tagGone`, Part 2) from the word's bottom + 4 (`y0NoTag`): the freed band joins the lane (banner plane, fireworks, the moon) | 0,329 · 390×≈80 |
| `tagline` | the tagline's own band ± 3 pt: THE TAGLINE SLOT (Part 2) — later parts bring a line back there briefly (holidays, the countdown) with `S.tagSlot(text, ms)` (title.js); their events claim this lane | the tag's rect |
| `skyline` | the skyline limit .. the far quay | full width |
| `water` | the tallest boat's top .. the railing | full width |
| `road` | a bus's top on the far lane .. the near kerb | full width |
| `promenade` | a float two people tall at the far edge .. the dock's top (never under it) | full width |
| `windows` / `rooftop` | the speakeasy's upper front face / the space over its roof (clipped to the screen) | — |

  The lanes overlap where one lane's things stand in front of the next (boats over the skyline's feet, floats over the road).
  `LANE_MIN` / `laneMin(cam, id)`: sky-high ≥ 40 pt, sky-low ≥ 24 (screen pt); the world lanes scale with the city (a phone
  sideways: smaller). Tested at the six sizes: on screen, tall enough, clear of the neon, the word, the tagline, the corner
  buttons and the dock; the E2E checks them against the real sign. The sign's rects come from the title (`textRects`, the
  corner buttons from `clear`); when they move and the city doesn't, only the lanes are re-computed (no bake).
- **An event:** `{ id, lanes, when(ctx), rarity: common | weekly | rare | legendary, duration (≤ 8 slots), cost (ms/frame), heavy?, seed }`
  — `defineEvent()` checks it. ctx = `ctxAt(ms)` — **a function of ms only** (the replay asks it about the past): Part 1.5 has
  `{ ms, force }`; Part 6 adds the sun / season / holiday at that moment from core/sky.js.
- **The scheduler is STATE** (`createScheduler(events, ctxAt, { seed, forced, anchor })`): time is cut into 90 s slots; each slot
  rolls its own dice from the slot number + the seed. What slot n admits depends on what still runs from earlier slots, so the
  past is decided ONCE: the scene makes one scheduler when it first reads the look, anchored at **the local midnight one day
  back** (`anchorFor(ms, LK.local)`), replays to now once (≤ 1920 slots, a fraction of a ms per slot), then `at(clock.now())`
  every 500 ms decides only the new slots (`&speed` just decides them faster; a jump of more than two days starts over a day
  back). Schedulers with different anchors (a session that crossed midnight vs. a fresh load) agree from the first slot both find
  the lanes free — tested: identical an hour after midnight. `schedule(events, ms, ctxAt)` is the from-scratch form (tests,
  previews; anchor = the UTC midnight a day back). Rules per slot: an eligible event starts with chance `slot / period`
  (common: every ~4 slots; weekly: once a week; rare: once a month; legendary: once a year). Rarer first; never two events in
  one lane at once; one of each at a time; the frame budget `BUDGET` (2.5 ms in all, 1.5 per lane) holds; only one heavy event
  at a time. Forced ids (previews) start in every slot, first.
- **Heavy events thin the others:** a heavy event quiets every lane it does not use (`quiet`); the scene turns that into
  `fs.density` (`densityOf`: 1, or `QUIET` = 0.3 in a quiet lane). The district's modules read it when the scene passes it (the
  default city never does, so nothing changes there): the planes (`aircraft.js`: max planes × density — no new plane in a quiet
  sky), the geese + the heron (no new flock while the sky is quiet), the swifts (the skyline lane), the cars (`drawTraffic`: that
  share of the cars; the bus stays).
- **Part 1's only event:** `demo` (lane `sky-low`, debug-only, `&force=demo`) — a labelled lantern crossing the middle of the
  sky-low rect, proving the pipeline end to end (scene → scheduler → `harbor().events` → drawn in its lane).
- **Part 2's events:** `searchlights` (lane `skyline`, rare — a "grand opening" night, 12 min; `&force=searchlights`) and `spell`
  (lane `windows`, weekly, 6 min: a word from `SPELL_WORDS` — ♥, ★, HI, JAZZ, NEON, JOY; `&force=spell&text=…`). Both night only:
  the scene's `ctxAt(ms)` now carries `night` (the real sun under −6° at that moment, `sunPosition` — a function of ms only;
  ALWAYS NIGHT: always). The `windows` lane now means every addressable window (the skyline's + the speakeasy's).
- **Part 6a's events** (the everyday sky; the ctx now carries the sun's `el` + `az`, the `month`, `south` — functions of ms only):
  `banner` (sky-high, a new rarity `daily` = a third of a day's period, by daylight), `helicopter` (sky-low, daily), `balloons` (sky-low,
  daily, only in the balloon hours: `harbor-sky.js#balloonTime`), `balloon-festival` (both sky lanes, rare, HEAVY). The live weather is
  checked when a piece starts (`skyfx.js`), never in `when()` (the replay can't know the past's wind). Skywriting, skytyping and the
  drone show are NOT scheduler events (the owner's call): the API + THE HOLIDAY SKY on the clock. The sky's own pieces report their
  lanes (the planes keep off them) and a heavy piece's quiet (`skyfx.quiet()`, merged into `fs.density`).
- Tests (`tests/harbor.test.mjs`): `schedule(t)` and `schedule(t − SLOT_MS)` agree on every event spanning both; the stateful
  scheduler sampled every 30 s for 3000 slots of a contended case (5 sky events of 4 slots, 5 water events of 6, 3 heavy
  parade-length events of 8 in the promenade) never pops an event in or drops one, and matches a fresh replay; anchors a day
  apart agree; lanes, budget, heavy, rarity, `when()`, forced.

## THE TRI-VISION (Nov 12 night — passes/jaywalk-cards.md Group 2; REDONE by CITY PASS 2, Dec 20 — passes/city-2.md)
**THE ROOF BOARD REDONE (CITY PASS 2 — the owner, Dec 19 9:30 am + the APPROVED LOOKS, Dec 20 11:47 am):** the speakeasy's roof board turns between
**THE NEWEST 8 GAMES** (`core/harbor-trivision.js#boardGames`, `BOARD_N` — 5 until Dec 26; every `playable` GAMES row with a day on the roof (`rowLive`: its `live` day, or else its `board` day —
COAST CLEAR's: on the roof, never NEW; core/game-order.js never reads `board`), newest first, until its `boardUntil`, counted (HOLD'EM: Dec 25). From Dec 27: COAST CLEAR · BORDERLINE · SIDEWAYS ·
FREEFALL · HIGH RISE · JAYWALK; a ninth pushes the oldest off; a day in the past shows what it showed; OVERCLOCK + PRISM DROP have no day — never on it; a hidden row never is, on no phone) + **THE
WEEKLY CHAMPION's face** in the same rotation, only in the champion's week (the week after the one won — `champOn`; no champion = no face). Each face
= the game's **NAME** in its own style, drawn in CODE (`screens/harbor/board-faces.js` — lazy, never the boot graph): BORDERLINE (the owner's own design, Dec 25) BORDER green over LINE blue in Bungee, the O a globe · COAST CLEAR (Ben's pick, Dec 26) COAST orange over CLEAR gold, the O the radar with one red searchlight · READY, NOT SHOWN: BOT BLITZ (`botblitz`: the O the leader's helmet; its row is hidden) + GLOW WORDS (`glow`: five pink pads; it has no row — docs/glow.md "THE ROOF SIGN") · SIDEWAYS a racing italic
(Racing Sans One, slanted, #a874ff lit, one slanted speed line) · FREEFALL FREE pink over FALL cyan in Bungee, FALL's letters stepping down ·
HIGH RISE HIGH pink over RISE blue in Righteous (Monoton's tube face did not read at real size) · JAYWALK #ff4252 in Bowlby One + a white
crosswalk row · HOLD'EM #ff5a64 in Rye + four gold suits ♠♥♣♦ (drawn as shapes). **THE SIZE RULE**: the name fills the face — ~90 % of its width,
and a width-bound one-line name STRETCHED taller (≤ 1.35 ×, never wider) into the height; every glyph + its glow inside the face (the glow's reach
reserved, then a clip) — the harbor `trivision` group measures it on the LIVE board at 390 / 402 / 430 (the lit span ≥ 80 % of the width, nothing
lit on the face's outer 1.5 % ring). **THE CHAMPION**: CONGRATS one small line, its letters spread across the face, over the NAME huge (≤ 1.65 ×
stretch for a 12-letter name), the name's glow SOFT + falling DOWNWARD (a shadow offset by its own reach — it never lights CONGRATS); FIVE STYLES, one
per appearance (`champStyle` — appearance a = the champion turn's n ÷ N wears style a % 5, from the turn TO it: every phone the same) — 1 pink
CONGRATS + pale-cyan name in Bungee · 2 Michroma cyan + cyan-white, a pink frame (its thin name thickened) · 3 lavender Fredoka + a GOLD Bungee
Inline name on deep purple · 4 Audiowide green + a white-hot name · 5 an amber racing italic CONGRATS + a rose Black Ops One name on dark orange.
The name: `today`'s `champ` (the dock's own call — the champion's public BOARD name, api/_lib/week.js#championPub), folded to the fonts' letters
(`champName` — accents dropped, A–Z 0–9 + ASCII punctuation; nothing left → CHAMPION). **THE FONTS**: ten Google Fonts (OFL), SELF-HOSTED +
SUBSET (`scripts/build-board-fonts.py` → `assets/fonts/board/` 47 KB, each licence beside it; the raw TTFs in `Downloads\NEON\art-src\board-fonts`),
loaded by `warmFaces` before a face first shows — NEVER a fallback font: no canvas until they are in (the board waits on its dark LED ground); the
champion's seven families load with its record (`feedChamp`) — the face joins only once it can be drawn. **BAKED ONCE**: a face is drawn once per
pixel size (`faceCanvas` — `FACE_CACHE`, 24 kept); the board's sprite, the crisp copies and the slats only copy it. **SELF-LIT, THE SAME BY DAY +
NIGHT** (THE LED BILLBOARD EXCEPTION): the content's `led` — signs.js paints no sun wash, no weathering, no dusk dark, never the lamps' pools.
**RETIRED with the posters**: holdem-art / jaywalk-art (+ its glyphs) / highrise-art / freefall-art / drop-art, their four WebPs (`assets/city/…/
billboard.webp`, `open-now.webp`) + builders, `core/harbor-holdem.js`, the timetable rows `billboard.holdem` / `.jaywalk` / `.drop`, /admin's
THE BILLBOARD card + its four actions, the feed's `base` + `drop`, remote.js's switches, `&force=billboard-holdem / -jaywalk / -drop` (now
`&force=board-face&face=<id>` — the look review, one face held — + `&force=board-champ&champ=<name>`). THE BILLPOSTER stays home whenever the board
turns (from the day two rows were live — THE GOLDEN TABLE re-written for that one change, November only). A faces' module / font failure retries on
the backoff, counted QUIETLY (`trivision-retry`) — only a 4th failed try is an /admin row (the Dec 17 5:55 pm entry's rule; a retry asks a NEW
address). Proof: `tests/trivision.test.mjs` + the harbor `trivision`, `trionce`, `trivision-rebuild` groups.
**STILL AS BEFORE:** **THE CLOCK** (PURE): two turns a chapter of every[0] + every[1] s (105 s) — at 0 and at 45 + 15 × h(chapter) (an integer
hash) — every gap 45–60 s, every phone the same face at the same server moment; turn n lands on face n % N (N = the faces today); the timetable's
`billboard.trivision` { every, turn 1.2, slats 12, force 8, holdMax 20 }. **THE TURN** (scene.js `triFrame` / `drawTri`): the content swaps at once
under the slats — three-faced prisms turning 120°, rippling left → right over 1.2 s on THE CRISP LAYER (`roofboard-tri`, z 4) from the pre-render
(`neon.boardArt` → `sheetArt`), held until the new bake has landed (`triProgress`); a quiet click; reduced motion = a cut; a message holds the
board. **THE BOARD OPENS ON THE NEWEST GAME** (CITY H1 + H2): the face it opens on = the newest row (`newestFace` over the rows' `live` days —
the champion never); the faces' module warms at once and THE REVEAL WAITS for it (gate `board`, ≤ REVEAL_MAX − 0.5 s) — a CUT under the boot
screen, never an opening turn after it; a list change keeps the face on show (`sameFace` — the champion's style id moves on with the clock).
(The posters' history — THE JAYWALK POSTER READS, A FACE THAT READS, THE OPEN NOW BILLBOARD, THE ROOF BOARD's LOADER — lives in the pass logs:
passes/jaywalk-cards.md, fr7-fixes-c.md, fr7-fixes-c2.md, city-f.md, city-g.md, city-h1.md, city-h2.md.)

## Performance

**THE RETURN FROM A MATCH (CITY G, Nov 18 — passes/city-g.md "Group 4"):** the city is still destroyed ~420 ms into a game and rebuilt on the
return, but it comes back UNDER THE HOLD: `scene.js#keep()` takes the city's last picture (half size) at the title's `halt()` (module level —
`kept`), the next scene holds it at once (`held()` — the title shows the wrap, no dark) and lets go only after its reveal; the first build moves to
the first frame after the title's rects (ONE layout, also THE CHROMEBOOK's), primed in steps (the crew's day plan `WORK` + the neon outlines /
party plan `neon.js#neonGeo` — both cached per geometry, shared by every scene), bake-only frames before the reveal, two warm frames (each
module's art built before the reveal, not in the first frame after it). HIDDEN (`awayFree`) also frees the stars, the wheel, the water, the sign
halo + the sign dressing (`signdress.js#free`; its overlay leaked 3.1 MB a trip — `detach` zeroes it). Kept on purpose: the neon sprites + the
clouds (a re-layout draws from the old set; clouds would pop) and the tri-vision's pictures (THE ROOF BOARD's loader answers every scene).
Numbers + the module-level cache list: passes/city-g.md. Harbor `matchreturn` (perf job).

**THE WEAK DEVICE (CITY F, Nov 17 — passes/city-f.md "THE CHROMEBOOK"):** a device that reports ≤ 2 cores OR ≤ 4 GB (`core/harbor-tiers.js#weakDevice`
— Chrome's deviceMemory; NEVER an iPhone / iPad, whatever it reports: their tier choice is untouched) starts the city on the LOWEST tier BEFORE the
first bake (no stall needed to find out — THE ONE-STALL RULE still stands for everything else). At that tier on such a device: no bake / lit-window
crossfade (a straight swap), the backing store capped (`weakDpr`: ≤ 1 MP, never under 0.6 × — a 1600 × 1200 screen draws at 0.72 × and is scaled
up), bigger bake slices BEFORE the reveal (nothing is on screen yet), and a painted frame between the city's construction and its first frame
(they ran back to back: a 2 s freeze). The guard's step up still lifts it after 20 s of steady 60 fps. Under automation only with `&weakdev=1`; a
tier a test sets by hand wins. Proof: `tests/weak-device.test.mjs` + the harbor `weakstart` group (1 core / 4 GB / 1600 × 1200 at 4× and 2×).
**THE BOOT TRIM (CITY F):** the meteors + THE FIREBALL load at the reveal (`skyfx.js#lazyMeteors` — `sky.afterReveal()`), the colour-blind module
on demand, `ui/vv.js` folded into `app.js#installVV`; a boot file's comment rulers are 4 characters (`----`), never 60.

**THE CITY's LONG NIGHT (Nov 12 night — passes/jaywalk-cards.md Group 4):** the city is destroyed + rebuilt on every room / game / menu trip
(THE CITY PAUSE), so **every module the scene creates is destroyed in `scene.js#destroy()`**, and a module's teardown frees its canvases AT ONCE
(`ui/canvas-safe.js#freeCanvases` — WebKit keeps a dropped canvas's pixels until its next GC); the title STOPS the city at once (`scene.halt()`), its
teardown after the 420-ms fade — never a frame after the unmount. A NEW module with canvases = a destroy that frees them + its call in destroy()
(`tests/longnight.test.mjs`). Proof: the harbor `longnight` group (Chromium) + `tests/integration/wk-longnight.mjs` (WebKit, 30 + 10 trips — the night's
peak of live canvases 457 → 266, its MB 79 → 62).
- **VERCEL WEB ANALYTICS in the CDN budget (Nov 12 night — passes/jaywalk-cards.md Group 6):** the owner turned Web Analytics on (Vercel PRO, a $30
budget) — Vercel's plain script, loaded AFTER the page is up (`js/ui/analytics.js`: the title after THE CITY's reveal, THE BOARD after its first paint,
the 404 on load; never localhost / the emulators / `&test=1` / previews / robots; the worker never keeps `/_vercel/*`). It adds **~2 requests a
visit** (the script + its page-view beacon) beside THE CDN HOTFIX's numbers (a warm visit 15 requests, the idle polls every 5 min from a tab on
screen + focused) — one page view a load (a single-page app; no custom events).
- **THE EDGE CACHE — DEFERRED to THE LAUNCH (FR7 FIXES B, Nov 12 — the owner checks every deploy on his iPhone at once):** today the worker is
network-first + `no-cache` (every file re-asked on a repeat visit — 356 requests warm, measured) and `/js` `/css` `/assets` carry no cache header. The
built + proven change (5 min at the edge + the worker's ONE COPY PER DEPLOY by `/api/time`'s build id — 15 requests warm) ships with THE LAUNCH:
docs/launch.md step 8 (`git revert` of "THE EDGE CACHE out"; proof `wk-edge.mjs`). Every Cache Storage wait in today's worker is bounded (the
activation 2 s, the offline reads 0.8 s) — Safari's storage can stop answering with two tabs open (THE TWO-TAB HANG; `wk-twotabs.mjs`).
- **THE LOAD GATE (FP3a, FREV B1 — the iPhone's "shrinks, enlarges, snaps" on load):** the city is held DARK until its first full frame
  is ready and revealed with ONE fade; Safari's bar changes in the load window are coalesced into one build; a baked layer is never
  stretched; no tier step during load. The detail: FP3a §5 below; tested by the `load` group (the `city` job). POLISH 5: THE LOAD LOG
  (&debug=1) + the causes that still moved the picture after the reveal fixed — docs/harbor/passes/polish-5.md §0.
  **THE LOAD FIX (Nov 6 — the owner's iPhone: doubled lettering, chunks, the top-centre "toggle", a stray screen; passes/load-fix.md):**
  (1) **THE BOOT SCREEN HOLDS UNTIL THE CITY's REVEAL** (`app.js#dismissBoot` → `title.js#cityShown`, ≤ 9 s; the Harbor's module ≤ 30 s): under
  it the city reveals AT ONCE (`.nd-scene.is-now`, the scene's `revealInstant` — no fade of its own) and the boot screen's 0.5 s fade is
  the ONE fade — never THE DARK TITLE (the sign + the dock over black) between them; the boot screen's unlit sign + SPEAKEASY sit EXACTLY
  on the title's (index.html `#boot` = css/title.css `.nd-sign` — keep the two in step: a cross-fade ghosts the sign otherwise).
  (2) **ONE CAMERA ON SCREEN** (`scene.js#holdStart` / `holdTick`): any camera change after the reveal holds the last frame AS SEEN (every
  canvas of the layer, the crisp lettering mapped the way the pin shows it — `holdShoot`) over the city until the new camera is baked
  (the city + the lit windows, no crossfade under it, the bigger slices), then CUTS to it in one frame (≤ 4 s) — never the old bake under
  the new live layers + crisp lettering; never a dissolve between two cameras (that IS two copies). A bar move keeps the city for ALL
  the title's rects (the dock AND the tagline — `cam.tagBase`), and a viewport size the resize handler hasn't seen yet counts as the bars
  moving. A ResizeObserver on the layer pins a box change before it paints; the sign's halo is drawn through the pin (`pinT`).
  (3) **THE #net PILL** hidden from the first frame (index.html: `.net { opacity: 0 }` + no transition before css-ready) — it shows only
  for a real lost signal. (4) A late reveal waits ≤ 2 s more while its bake stands at another camera. Proof: the harbor `load` group's
  four THE LOAD FIX checks (kit/load-probe.mjs) + `tests/integration/wk-load.mjs` (THE BOOT IN WEBKIT, `--safari` = the bars).
- **THE BOOT BUDGET (LOAD FIX 2, Nov 9 — the owner's iPhone: "slow to load, EVERY time"; passes/load-fix-2.md):** what a phone fetches
  before the city's reveal is BUDGETED in `tests/integration/boot-budget.json` — **310 modules / 6500 KB** of module source (the static
  check: `tests/boot-budget.test.mjs`, THE BOOT PRELOAD's list) and **360 requests / 2900 KB on the wire, NO AUDIO** (the harbor `load`
  group's THE BOOT BUDGET — the real boot, cold, 402×874 @3). Set from this pass (298 modules / 6191 KB; 328–342 requests / ~2640 KB) + a
  small margin; **raising a number is a decision a pass names in its summary** (like PERF_BASELINE). The rules under it:
  (1) **THE BOOT PRELOAD** (`scripts/build-boot-preload.mjs` → index.html, GENERATED; `tests/boot-preload.test.mjs` fails when stale —
  re-run it after a module's imports change): every module the first picture needs asked for at once (`modulepreload`) once the four core
  sheets are in — never the import waterfall (the boot graph + the city's graph were ~22 round trips deep, every file revalidated on every
  load). A new dynamic import every load makes before the reveal → its entry in `ENTRIES`.
  (2) **NOTHING BEFORE THE REVEAL THAT THE FIRST PICTURE DOESN'T NEED** — the station's song waits for the first tap (`party-music.js`),
  the preview panel preloaded + started at the city's start, in the hidden frames (`title.js` — evaluated after the reveal it hitched a
  frame in view); no /api call holds the reveal but the weather (≤ 2.5 s, only with nothing
  kept on the device).
  (3) **`lookAt = 0` FORCES the look's read** (`scene.js#refreshLook`) — it once couldn't before the page was 2.5 s old (THE LOOK TRAP).
  (4) Hidden frames before the reveal feed the bake (22 ms), the lit windows (12) + the clouds' first set (22) bigger slices.
  **How to measure (the one command):** `node tests/integration/boot-time.mjs "<browser>" --runs 3 [--cpu 4 --net wifi] [--warm]
  [--trace]` — the boot screen, THE REVEAL, the first tap, the requests + bytes + long tasks before the reveal (and after it); `E2E_BASE`
  for a worktree (A/B); `LIVE=1 … --live --base https://neonspeakeasy.com --tap 0` = a read-only timing of the live site. WebKit:
  `wk-load.mjs --scene grey,night --bars none --runs 3 --log` (the LOAD LOG's reveal line names when each gate opened + what held it).
- **THE BOOT SAFETY NET (LOAD FIX 3, Nov 10 — the owner's iPhone: "the site sometimes freezes completely while loading"; passes/load-fix-3.md):**
  THE FREEZE was ONE failed or never-answered request among the boot's ~310 module files: the app's graph never ran, so nothing could notice
  — the boot screen held forever. Now: **THE BOOT WATCHDOG** (inline in index.html — a classic script ahead of every module; `window.__boot`):
  the app's graph failing to load / link → at once; no reveal after **12 s ON SCREEN** → a **BOOT HANG** report (/admin → Reports from phones:
  the stage, the modules that never arrived, the errors) → the app reveals what is ready (`app.js#__bootOut`) or **ONE reload** (never two
  without a reveal between), then TAP TO TRY AGAIN; a link error (two deploys' files) re-fetches the boot's modules first. **THE HANG WATCH
  starts at boot** (its worker made there; the scene feeds it — `harbor/report.js`). The core sheets counted once each + a failed one asked
  for again; the city's module tried 3 times; the service worker tries the network twice. Proof: the `load` group's THE BOOT SAFETY NET (six
  faults forced once → revealed + the first tap answered) + `tests/integration/wk-freeze.mjs` (WebKit, THE LINE — `kit/line-proxy.mjs`:
  Vercel's ETags, a phone's line, drop / fail / stall / mangle / the deploy switch) + `tests/boot-watchdog.test.mjs`. The reveal unchanged
  (1.33 s Chromium).
- **THE SUPPORTED FLOOR + THE HAND RELOAD (FR7 FIXES C2's add-on, Nov 13 — the owner's /admin: two BOOT HANGs at 5:54 am from a BOT, "Mac Chrome 83"
  (2020), macOS 10.14, 800×600 @1, app.js failing in 7 ms; and his own iPhone's hang sent NO report — he reloaded before the 12 s):**
  **THE FLOOR** = Chrome 92 · Firefox 90 · Safari / iOS **15.4** since PLAY NOW 0d (C2 set iOS 16 — see THE SUPPORTED FLOOR below) —
  `js/core/browser-floor.js` (PURE — the server's) + its ES5 twin INLINE in the watchdog (an old engine runs that script), kept in step by
  `tests/safari-floor.test.mjs` (one table of real UAs through both; every iOS browser judged by its iOS version; an UNKNOWN browser is never
  old). Below it: the boot screen's plain line "This browser is too old for NEON SPEAKEASY — try a current Safari or Chrome." (16 px, readable),
  app.js stops at its top (`throw` — nothing renders under the line), no reload, no TAP TO TRY AGAIN, **never a BOOT HANG** — ONE `old` note a
  session → `api/log.js` COUNTS it (`logstats/old` { n, last }, ≤ 3 an hour per IP; a below-floor UA's `boot` report is counted too, never
  stored) → /admin's STATS: one quiet line "old browsers: n". Preview any day: `?oldua=<a user agent>`. **THE HAND RELOAD:** the watchdog keeps
  the boot's state in sessionStorage as it goes (`ns:boot-last` — each stage, every second, the full snapshot every 5 s + at `pagehide`); the NEXT
  boot in the tab finds a boot that never revealed ≥ 4 s on screen and sends ONE `boot` report "THE LAST BOOT DIDN'T FINISH — reloaded (or left)
  by hand at n s on screen …, stage …" + its snapshot; a revealed boot / the watchdog's own report + reload leave no record. Proof: the harbor
  **`bootfloor`** group (the `lobby` job: the bot's own UA past 12 s — the line, no app, no reload, no BOOT HANG, counted once; a boot held 5.8 s →
  reloaded by hand → the report, once) + `server.test` "old browsers" + `tests/boot-watchdog.test.mjs` (every inline script PARSES — a newline
  slipped into one of its strings during this pass, caught).

**PRISM / DROP ON THE ROOFS (FIXES R2, the owner Nov 15):** a ROOF sign (a 'box' spot taking two words) spells PRISM's full name stacked —
PRISM / DROP, like JAY / WALK (`core/harbor-neon.js#SIGN_STACK` in `signText`); the vertical blades (the hotel's — the owner's call — and the
speakeasy's weekly game) keep the one word PRISM; the billboard as it was. Shots: `Downloads\NEON\fixes-r2\signs\` (night Nov 30, day Dec 2).

**AWAY, LIGHT (FIXES R2, Nov 15 — the owner's iPhone: PAGE KILLED (likely memory) while away in Messages after SHARE TODAY):** while the page
is HIDDEN the city keeps none of its big bakes — at the hide (synchronously: iOS may freeze timers right after) the last frame as seen is kept
as ONE picture at half resolution, then both bakers (`bake.js#free` — both sets, the plan kept), the merged bands, the main canvas, the sky +
its merged copy are zeroed. Back on screen (`scene.js#awayBack` — visible / pageshow) the picture is HELD over the city (THE HOLD — no dark, no
flash), the city rebuilt through THE ONE RE-FIT PATH (`wantBuild` → build → layout → the bakers re-planned — THE BOX GATE's own path, ONE
CAMERA) and the hold lets go in the frame that draws the new bake. Measured at 390 @3 (Chromium, `tests/integration/city-away.mjs`): **73 →
29.7 MB of canvases hidden (41 %)** — what stays is the small per-module art (the wheel + boats' sprites, the leaf bank, the water mirror, the
crisp lettering, people), each rebuilt only by its own module; back: re-baked + the hold let go in **491 ms**, 0 bare frames, every bake at its
size again. `__district.away()`.

- **LOAD FIX 4 — GROK'S BOOT AUDIT (Nov 10; passes/load-fix-4.md + the audit):** **THE REJOIN LIMIT** — the boot's uplink (the gstatic SDK, the
  auth restore, the room resume) waits ≤ 8 s ON SCREEN, then the title + the city come up with REJOIN (the seat kept, the socket still trying); the
  late resume = a normal rejoin; ONE attempt (`room.js#pendingResume` — a REJOIN tap joins it; `cancelResume` — a HOST / another JOIN wins).
  **THE SKEW WRAPPER** — every dynamic import through `js/ui/lazy-import.js` (a link error / failed fetch → `/api/time`'s deploy id `v` vs the page's
  first → changed = ONE reload per deploy, held while a match is played here; the same deploy = the caller's own handling); the city's graph:
  a link error skips the 3 tries → `__boot.reload(why, { skew: true })` (the boot's files re-fetched, then the one reload). **THE BOOT'S GATES IN
  VISIBLE TIME** (`js/ui/onscreen.js` — the scene's REVEAL_MAX / WX_WAIT / FONT_WAIT, the title's 7.5 s, app.js's 9 s + 30 s, the 8 s above).
  Also: no regex lookbehind (iOS 16.0–16.3 — the profanity filter), a core sheet failing TWICE → the watchdog's reload, the hang watch's full
  snapshot every 5 s, the service worker writing only changed copies (one per page, no throwaway query, ≤ 700), the load log 60 + 60 rows.
  Proof: the `load` group (THE REJOIN LIMIT, a sheet failed twice), `wk-skew.mjs`, `wk-hidden.mjs`, `sw-cache.mjs`. The reveal 1.32 s (unchanged).
- **THE CAP NEVER EATS THE BOOT (THE HOTFIX PASS, Dec 26):** past 700 copies the worker let the OLDEST go: the boot files. Measured in WebKit after 760 more files: 353 of the opening's 353 copies lost, offline = no city.
  `sw.js#trim` now never lets go of (1) what the kept page names (index.html's BOOT PRELOAD list, its sheets + icons, the bundle) and (2) what the site asked for in the first 20 s after a page load (the city's
  pictures; noted in META as `/__boot`, the newest 450); the others go, the oldest first. `tests/sw-boot-cap.test.mjs` (the pure steps), `sw-cache.mjs` (the real worker, then offline).
- **THE LOST LOOK — THE BLANK CITY AFTER BEING AWAY (FR7 FIXES A's add-on, Nov 12 — a tester's iPhone: back to a tab that sat in the background, blank sky + black ground, the crisp lettering + the DOM signs still there; a refresh fixed it):** iOS can discard a canvas's backing store in the background. Every canvas through `ui/canvas-safe.js` is WATCHED (the 2D `contextlost` / `contextrestored` events; `anyLost()` = `isContextLost()` on a return) and the scene keeps a SENTINEL — one opaque pixel of a finished bake, picked as the window BLURS (THE BOOT CLEANUP: never by the once-a-second look — reading a fresh bake back waits for all the GPU owes; never in a frame). On every return (visible · pageshow · focus) + on a lost event: a lost context or a blank sentinel → THE ONE RE-FIT PATH: the DARK held over the city (`holdStart` with a dark picture — the old one IS the blank), the sky + every layer re-painted (`build` → `layout` → the bakers re-planned), the hold lets go when the new bake is in — ONE cut; `reportLost` tells the effect library (THE VAULT's cards drop their sprites, a lost surface gets a fresh canvas). At most once every 5 s. Proof: `kit/two-cameras.mjs` path `lost-hidden` (every canvas wiped while hidden, as iOS does it with no event → whole again in ~0.5 s in WebKit, one camera, no refresh; with the look switched off: never). `__district.lost()` says what happened.
- **LOAD FIX 5 — THE DOUBLED CITY + NO TWO CAMERAS (Nov 11 — the owner's iPhone, the first open of the day: the billboard, EST. 1924 + the
  blade each TWICE, for good; passes/load-fix-5.md):** the city's box is `100lvh` and can change with NO window `resize` (Safari settling its
  large viewport while it reloads the tab it restores at launch). **THE BOX GATE** (`scene.js` — `boxSeen` / `boxOff` / `boxCheck` / `boxLook`):
  ONE question on every path — *is the city BUILT for the box it is shown in?* — and ONE answer, the re-fit path that already existed
  (`onResize` → the pin after the reveal → the debounced `build()` → `layout()` → `holdStart`). Who asks it: the layer's ResizeObserver
  **from the first frame** (it returned before the reveal — the hole: the canvas stayed CSS cover-fitted 1.08× into the new box under the
  crisp lettering, and nothing compared the two again); **the reveal** (`ready` needs a city built for its box + ONE last look in the frame
  that would reveal; a late reveal waits ≤ 2 s more); **THE NET** — a look once a second + at every return to the screen (the loop
  watchdog's interval, `visibilitychange`, `pageshow` — one layout read, never in a frame). LIKE FOR LIKE: the canvas's own box, only while
  the stylesheet lays it out (a twice-failed `css/title.css` leaves the canvas's box following its buffer — never compared).
  **THE HELD PICTURE'S SAFETY** counts time ON SCREEN (`ui/onscreen.js`): a camera change that landed while the tab was
  hidden stays held, bakes under the picture and cuts once back (on the wall clock the first frame back let it go unbaked — ~2 s doubled).
  **ON A SLOW PHONE (the owner, Dec 21 — `docs/harbor/decisions.md`; `docs/games/passes/jaywalk-leftovers.md` GROUP 3):** `bake.js#createHoldWatch` —
  ready → it lets go that frame, as ever; to `HOLD_MAX` (4 s since the last change) it waits for whatever is not ready, as before; past it, only while the
  new view is still being MADE (the city's bake, the lit windows', one wanted) and MOVING (a step done in the last `HOLD_STALL` 1.5 s: a failed or stuck
  bake lets go), and never past `HOLD_SLOW` = **8 s on screen in all** (a second change inside a hold starts its 4 s again, never the 8). Before the reveal:
  unchanged. The city's taps + the dock answer the whole time (the picture takes no touch) — `city-hold-taps.mjs`; the rule — `tests/harbor-hold.test.mjs`.
  **A NEW PATH THAT CHANGES THE CAMERA / THE BOX** (a new resize source, a new layer placed in px over the city) goes through `onResize` /
  `layout()` — never its own canvas resize — and gets its row in `kit/two-cameras.mjs`.
  **THE GUARD — NO TWO CAMERAS** (ONE runner, `tests/integration/kit/two-cameras.mjs`, both engines): every path that can change the camera,
  the box or the bake — the box before the reveal (the owner's), shrinking, after the reveal, while hidden, a restored tab (BACK), a bfcache
  return, a frozen tab resumed, hours hidden (the phone's + the server's clock +10 h), the viewport changing while hidden, the late weather,
  Safari's bars, a resize, a tier step, a box no observer reported — each fails if ANY painted frame has the bake / the lit windows at another
  camera's geometry than the city's now or the canvas CSS-fitted to a box it was not built for with no pin (`kit/load-probe.mjs#CAM_REC` +
  `camJudge`), if the billboard's face / EST. 1924 / the blade has a second copy in the PIXELS at a steady moment (the crisp layer hidden
  for one screenshot — `crisp.js` names its canvases, `data-item`), or if more than ONE scene / frame loop is alive (`loadProbe().live`).
  **THE ONE COMMAND:** `node tests/integration/wk-double.mjs` (Safari's engine, 402 × 659 @3, the owner's morning — 21 paths, ~5 min;
  `--paths a,b` `--shots DIR` `--log`); in the suite: the harbor **`cameras`** group (`ONLY=cameras`, Chromium, 11 paths three pages at a
  time, ~85 s — the `lobby` job). Before the fix: 9 of 19 paths red in WebKit, 7 of 11 in the group. The reveal 1.32 s (unchanged).
  **THE CRISP LETTERING FOLLOWS THE BAKE ON SCREEN (FR7 FIXES C2 — the cloud's red at the hours return):** `baker.key` / `bakeTones` are the
  bake STARTED; the city's canvas shows the one LANDED. The crisp copies of the city's own lettering (the roof poster, the date stone, the blade)
  use `shownKey` + `liveTones` + `liveTW` (set where a bake lands) and the fresh-board gate asks the landed bake — never ahead of the picture
  (THE TRI-VISION, live from Nov 12, kept the board's face across a return, so nothing else hid the crisp poster while the city re-baked).
  `hours-dusk@HH:MM` = hours-box with the clock set so the +10 h lands at HH:MM on Nov 13 (in the group at 16:40); a look waits out the board's
  own 0.9-s dissolve + a tri-vision turn (deliberate copies). Any path in Chromium alone: `node tests/integration/cr-double.mjs "<chromium>"
  --paths a,b [--repeat N] [--shots DIR] [--diag "window.__district.boardCrisp()"]`.
- **NOTHING IN THE SKY CHANGES BY A CUT AFTER THE REVEAL (LOAD FIX 2):** a cloud re-plan never frees a set on screen (a new field waits
  while a blend shows both sets; an unbaked incoming set is replaced while the old one keeps showing); every set after the reveal blends
  over 6 s (a late reveal's first set too); any new weather answer after the reveal blends the sky + the bake; a clock jump the real time
  doesn't explain (≤ 15 min) is taken out of the clouds' time. Proof: the `load` group's THE SKY AFTER THE REVEAL (two loads — a late
  answer + a second one inside its blend; the server's clock 5 min ahead, late) + `tests/integration/sky-snap.mjs` (seven cases, `--cpu 4`
  the slow phone) — both on `kit/load-probe.mjs#skyJudge` (a CUT, the shown clouds falling > 25 % in a frame, one cloud jumping > 4 pt).
- **Baseline: today's city** (`title-perf.mjs`, 390×844 at DPR 3 capped to the tier, Chrome, 4× CPU, Oct 20 2026), the scene's own
  draw cost per frame (mean / p50 / p95): **party peak** t2 8.9 / 8.8 / 10.7 ms · t1 10.3 / 10.2 / 12.7 · t0 6.4 / 6.2 / 8.0;
  night t2 6.6 · t1 6.0 · t0 5.4; day t2 4.4 · t1 5.7 · t0 5.4. Frames held 16.7 ms everywhere.
- **REAL PHONES DECIDE (Part 6a, the owner's rule):** the laptop's 4×-CPU, no-GPU bench is an EARLY WARNING, not the verdict. On the
  owner's iPhone (Oct 21 2026, a party night, `&debug=1`) the Harbor used **1–3 ms of work a frame at a steady 60 fps with 0 % slow
  frames** — while the bench said ~6.4 ms for the same scene. So: measure once while building + ONE careful A-B-B-A round at the end
  (only the scenes that changed); if the bench says over, one fix attempt + one re-measure, then report the numbers and let the owner
  check her phone (`&debug=1`) — never quietly lower the look.
- **THE TIER ON MODERN iPHONES (Part 6a):** that same iPhone ran **tier 1** (DPR 1.5). The cause: `title.js` started every DPR-3 screen
  reporting ≤ 4 cores at tier 1 — and iOS Safari caps `navigator.hardwareConcurrency` (privacy), so EVERY modern iPhone started there,
  and nothing ever stepped back up. Now the Harbor starts every phone at **tier 2** (DPR 2, visibly sharper); the automatic
  step-down still protects a slow phone (p75 frame > 19.5 ms, never in the first 2.5 s after the city shows — the first bakes and the
  power-on are a transient); and a stepped-down city steps back UP after 20 s at a steady 60 fps with light work (p75 ≤ 17.5 ms, ≤ 5 %
  of frames over 20 ms, mean work ≤ 4.5 ms, p95 ≤ 8) — at most twice a session, never after a step-down that followed a step-up,
  never after `setTier()` from outside (tests + perf runs keep their tier). City 1.0 keeps its old start. The readout (`&debug=1`)
  shows the tier + DPR top left.
- **Budgets for City 2.0** (C1.5: WARNINGS, never the gate — the gate is the relative A/B + the owner's iPhone; why: the five-run
  noise table in docs/harbor/review-2.md §1a) (phone, 4× CPU): **tier 2 ≤ 8 ms** of scene work a frame on average, 60 fps; **tier 1 ≤ 6 ms** (DPR
  1.5, fewer moving things, no bloom passes over the whole screen); **tier 0 ≤ 4 ms** (DPR 1, the calm city: the baked layers +
  the lights; moving things thinned to a few, effects off — never broken, never ugly). The scene steps down a tier when the
  75th-percentile frame passes 19.5 ms (like the district). Each later part measures before it builds and keeps these.
- **Part 1 measured:** t2 3.2 ms · t1 3.1 · t0 2.9 (party), 3.0 / 2.8 / 2.7 (day) on the same bench; the E2E's party peak at 4×
  CPU: t2 4.5 · t1 3.9 · t0 3.7 ms — 60 fps at every tier.
- **Part 2 measured** (`title-perf.mjs --city 2`, 390×844, 4× CPU, `&force=no-planes` — see Known issues), mean ms of scene work
  t2 / t1 / t0: party 3.2 / 3.6 / 3.5 · night 3.2 / 3.2 / 2.9 · day 2.6 / 2.7 / 2.5 · golden (the rays) 4.0 / 3.8 / 3.4 ·
  searchlights 3.6 / 3.8 / 3.5 · searchlights + a word 3.8 / 4.2 / 3.2 — within 8 / 6 / 4 everywhere, frames 16.7 ms. The E2E's
  party peak: t2 4.7 · t1 4.1 · t0 4.3. Memory: 22.9 MB of 64 at 390×844 tier 2 (the lit windows' two layers ≈ 2.3 MB of it).
  The rays thin out by tier (tier 0: the shafts behind the city only, 3 per corridor); the lit windows bake on the light key
  only (a few times an hour at dusk / bedtime), never in a frame that bakes a facade step.
- **First visit** (ROADMAP "First-visit speed"): profiled Oct 20 2026 — TAP TO ENTER is up at **0.49 s** cold in e2e-title (the
  1.5 s target is met; the ~2.2 s noted on Oct 20 does not reproduce — the commits of that week note absolute timings moving with
  the machine's load). At 4× CPU a cold start: today's city 1.40 s (its first build + frame is one 645 ms task), the Harbor 1.21 s
  (372 ms: the layout + the sky + the first frame; the city itself bakes in small steps AFTER the first frame). The rest is the
  browser's own work (style, layout, paint, compile ~1 s at 4×). `core/sky.js#localParts` (Intl formatToParts, ~60 ms at 4×) is
  the biggest JS item in both; caching its formatter did not help (the parts call dominates) and was not kept. City 2.0 never
  blocks the first frame on the city.


### THE FIRST-VISIT BUNDLE (THE BEFORE-LAUNCH PASS, Nov 22 — the owner's ONE generated file, the preload-graph pattern)
**THE DECISION (named):** a FIRST visit on a SLOW line boots from ONE file instead of ~300 modules. `node scripts/build-boot-bundle.mjs`
(after ANY boot module changes — `tests/boot-bundle.test.mjs` fails when stale, like the preload graph's — **until Nov 25: the bundle is now
BUILT AT DEPLOY, never committed — the section after this one**) writes **`/boot-bundle.json`**:
THE BOOT PRELOAD's 304 modules (js/app.js + its ENTRIES' static graphs), each REWRITTEN at build time — a static relative import →
`@ns/<path>`, `import.meta.url` → the module's REAL URL (`__nsMeta`), a dynamic `import(x)` → `__nsI(x)` (a relative x resolved against the
real URL — a blob URL is no base). **index.html's ONE loader** (an inline classic script where the import map was) fetches it (its bytes
streamed — THE BOOT WATCHDOG counts them as "still arriving"; 8 s without a byte = abort), makes a blob URL per module and writes ONE import
map naming each module TWICE — `@ns/<path>` (what the bundled modules import) and its REAL URL (what a lazy chunk, fetched from the network
as ever, imports): **one module, one instance**, whoever asks; then `import "@ns/js/app.js"` at the body's end (`window.__nsGo()`).
- **Who gets it:** no service worker in charge (a first visit, a cleared cache) AND a line the browser itself reports slow
  (`navigator.connection`: saveData, 2g / 3g, or < 2 Mbps with ≥ 150 ms) — or `?bundle=1`. **Everyone else = the modules exactly as before**:
  a fast line, a returning visitor (the worker in charge), Safari (no line estimate), an old browser (no import maps), `?nobundle`, and ANY
  failure of the bundle (its fetch, its parse — then THE BOOT PRELOAD's modulepreloads, which skip themselves while the bundle is on).
- **WHY ONLY A SLOW LINE (measured — cold, Chrome's Android profile, 4× CPU, HTTP/2 + brotli: `serve.mjs --h2`, `boot-time.mjs --android
  --net 4g|slow4g`, 3 runs each, medians):** the bundle on every first visit = Slow 4G 17.53 → 15.35 s, but 4G 7.35 → 7.75 s (the modules
  COMPILE WHILE THEY DOWNLOAD; the bundle runs only once all of it is in). Shipped as decided: Slow 4G **17.53 → 15.04 s**, 4G **7.35 →
  7.20 s** (the modules). Bytes on the wire: the modules 2,378 KB br vs the bundle ~1,720 KB br.
- **Unchanged:** THE CARRY (the bundle sits at the root, outside js/ css/ assets/ data/ — never a build cache's copy, not in
  file-hashes.json); ONE DEPLOY AT A TIME (the bundle is only ever fetched by a page no worker serves; it is this deploy's own files,
  generated with them; its lazy chunks are the network's as on any first visit); THE SKEW WRAPPER + lazy chunks; THE BOOT BUDGET (not
  raised). **errlog** names a blob frame's REAL file + line (`__nsBlobs`, the prelude's one line).
- Tests: `tests/boot-bundle.test.mjs` (current, the rewrite, the loader's rules, THE CARRY never sees it) · `tests/integration/e2e-bundle.mjs`
  (Chromium + WebKit: the bundle, the fallback on a refused bundle, a fast line = the modules; one store instance; a real-file error frame).

**THE FIX PASS (Nov 22 — THE FABLE REVIEW's D3 + P6 + P7, the owner's call: "on for EVERY first visit except Safari"):** the paragraphs
above are the history; the rules now —
- **Who gets it:** EVERY visit — first AND return — except Safari (any WebKit: `apple` in index.html — every iPhone browser keeps the
  modules), a 2g line or a downlink under 0.4 Mbps (P7: it could not finish inside the watchdog's 45 s), an old browser (no import maps),
  `?nobundle`, and a tab whose boot already failed (`ns:boot-re`). `?bundle=1` still forces it (WebKit too — the tests).
- **P6 — visit two never pays it back:** the bundle is a BUILD FILE now — `sw.js#CODE_RE` pins `/boot-bundle.json` to its page's build like a
  module (a miss is the network only while the network is still that build), and it is in `file-hashes.json` (THE CARRY moves an unchanged
  bundle into the next build's cache — `scripts/build-file-hashes.mjs#ROOT_FILES`; run build-boot-bundle FIRST, then the hashes). So a
  return visit boots from the worker's ONE copy: one request, never the ~300-module refill. A deploy that changes a boot module = that
  phone downloads the new bundle once (~1.7 MB br).
- **P7 — the early bail:** the bundle's first bytes carry its own size (`"z"` — `build-boot-bundle.mjs`); past 4 s the loader projects the
  finish from the bytes so far and leaves for the modules at once past `BAIL_MS` (35 s) — never thrown away at the watchdog's 45 s
  (`__nsBoot.why` = `slow-line`; 8 s without a byte = `stalled`).
- **MEASURED (cold, Chrome's Android profile, 4× CPU, `boot-time.mjs` — its new EDGE count = http(s) to the site off the network):**
  HTTP/2 + brotli (`serve.mjs --h2`, 3 runs, medians): 4G reveal **9.58 → 10.34 s** (+0.8 s — the cost the owner accepted), Slow 4G
  **19.99 → 17.16 s**; edge requests a first visit **455 → 157** (before the reveal 328 → 25). HTTP/1.1 (`serve.mjs`): 4G 9.87 → 7.90 s,
  448 → 146. Through the worker (`wk-edge.mjs --qs &bundle=1`, WebKit forced): visit 1 **56** · visit 2 **28** · warm **13** · a deploy 18 —
  the warm reveal the same as the modules' (2.99 vs 3.04 s). Not measured: a warm Chromium boot through the worker (the worker never
  registers on localhost in Chromium's rigs) — a blob module gets no V8 code cache, so a return boot may compile a little more.
- Tests: `tests/boot-bundle.test.mjs` (the chooser, the bail, the worker pin, `z`), `e2e-bundle.mjs` (Chromium: no flag = the bundle;
  WebKit: the modules; `?nobundle`), `wk-edge.mjs` (both paths 6/6 — its deploy step now changes the file's HASH too: THE CARRY had carried
  the old config.js, red on the old code).

### THE FIRST-VISIT BUNDLE IS BUILT AT DEPLOY (THE HOUSEKEEPING PASS, Nov 25 — the ONE narrow exception to "no build step")
**THE DECISION (the owner, Nov 24):** `boot-bundle.json` (6.8 MB) was committed and rewritten on most deploys — 20 copies in four days,
51 MB of `.git`. It is **no longer committed** (`.gitignore`; history untouched). Everything above about what the bundle IS still holds;
what changed is WHO writes it:
- **At deploy — `scripts/deploy-build.mjs`** (vercel.json's `buildCommand`: `node scripts/deploy-build.mjs --prune` + **`"outputDirectory":
  "."`** — with a build command Vercel no longer falls back to the repo root by itself: the first real deploy, 53e3b6d8, failed in ~13 s
  and shipped nothing until the root was NAMED; the deploy tags rule and the `/api` install are unchanged). ONE step writes, into the root, the three files that must match:
  `/boot-bundle.json` · `/index.html` (THE BOOT PRELOAD's block from the same graph + `boot-bundle.json?v=<the bundle's own hash>`) ·
  `/file-hashes.json` (THE CARRY's list, hashed from the deploy's own bytes, + the bundle's row). `checkDeploy()` holds them against each
  other before AND after writing (the bundle parses + holds the boot list in order + every `@ns/…` import inside it is in it + `z` = its
  size; the page's `?v=` = its hash; the list's row = its hash) — anything wrong = exit 1 = **the deploy fails**, the last good one stays
  live, nothing half ships. `--prune` then removes `scripts/` from the output (`.vercelignore` keeps ONLY the step + the three builders it
  imports in the build: `/scripts/*` + five `!` lines — `tests/deploy-build.test.mjs` holds that list = the step's import graph).
- **In git:** the committed `index.html` asks for `boot-bundle.json` with NO `?v=`; the committed `file-hashes.json` has no row for it. A
  server with no bundle at all (a plain static copy of the repo) = a 404 = the loader's fallback: the modules. "Run
  `build-boot-bundle.mjs` after ANY boot module change" is GONE — there is nothing to keep current (`build-file-hashes.mjs` after a change
  under js/ css/ assets/ data/ and `build-boot-preload.mjs` / `build-preload-graph.mjs` after an import change still are).
- **Locally — `scripts/serve.mjs` answers the same three files FROM MEMORY** through the same `deployFiles()`, rebuilt whenever a boot
  module, the page or the list changes on disk (≈ 1 s once, then a stat of each file a request): nothing is written to the working tree and
  a test page never boots a stale bundle. `--raw` = the files as they are on disk; `--root <dir>` = another folder (a deploy's output).
  `node scripts/build-boot-bundle.mjs` still writes a copy to look at (ignored by git).
- **THE CRLF TRAP:** every source is read with LF (`build-boot-bundle.mjs#sourceOf`) — a Windows working copy with CRLF builds the same
  bundle + the same `?v=` as Vercel's LF checkout.
- **Tests:** `tests/boot-bundle.test.mjs` (deterministic + the whole boot graph, built in the test) · `tests/deploy-build.test.mjs` ·
  **`tests/integration/deploy-sim.mjs`** = Vercel's step on a clean copy of the tracked files with `.vercelignore` applied (then
  `serve.mjs <port> --emu --root <dir>` + `E2E_BASE=…` for `e2e-bundle.mjs` / the smoke test) · `BUNDLE_MISSING=1 e2e-bundle.mjs` (no bundle
  on the server). The pass log: docs/harbor/passes/housekeeping.md.

### ONE DEPLOY AT A TIME

PLAY NOW's Group 0a (the owner, Nov 13 — STANDING: a phone NEVER runs two deploys' code at once). **The rule in the worker (`sw.js`):** every page
is PINNED to the build it booted on (clientId → build, in memory + META `/__pins`; a page it never saw boot is adopted by the live build at its
first file); EVERY `/js` + `/css` file of that page — the boot graph and every lazy chunk, any time later — comes from THAT build's copy; a miss
reaches the network ONLY while the network is still that build (an `/api/time` answer ≤ `LIVE_FRESH_MS` 3 s old) and each burst of misses is
checked again once it settles (`VERIFY_MS` 2.5 s — a deploy mid-burst = those copies dropped + the page told); **the build gone** → the page is
asked (`ns:build-gone`, `ui/lazy-import.js#goneAnswer`): no match on screen = ONE reload (THE SKEW WRAPPER's guard) + the file refused; a match on
screen = `mix` (the network's files until the podium, then the reload). An old build's cache stays while a page is on it; the page learns its
build from the worker. `vercel.json`: `/js` + `/css` `max-age=300`, **no stale-while-revalidate** (a load the worker doesn't control never boots on
a day-old file). THE STALE-MODULE RULE still holds (a lazy chunk reads a hub for a new export). Proof: `tests/integration/wk-onebuild.mjs`
(WebKit + Chromium — build B published under an open A page), `wk-edge` (a warm visit ≤ 15 requests), `tests/one-build.test.mjs`.
**THE TWO GIFTS PASS (Dec 10 — /admin: "'./engine.js' does not provide an export named 'jumpNear'", ChromeOS — a SIDEWAYS 7A screen on an older
engine):** two gaps closed. (1) **THE WHOLE CARTRIDGE PRELOADED** — `scripts/build-preload-graph.mjs` followed a cartridge's `index.js` + a file
called `view.js`, but SIDEWAYS' match screen is `screen.js` (`lazyView(() => import('./screen.js'))`): screen.js → stage.js → bot.js (the importer
of jumpNear) were fetched only when the match began — a deploy in between = the new bot.js against the page's old engine.js. The graph now
starts from the module `index.js`'s `lazyView(…)` loads too (`lazyOf`), so the whole cartridge is on the wire — and in the page's build
copy — at the PLAY tap (SIDEWAYS 31 → 50 modules, 841 KB — its budget line raised to the whole cartridge, named). Only the view loader: a cartridge's other lazy pieces (JAYWALK's per-area props, the share cards) stay lazy. (2) **THE ADOPTED PAGE** — a page the worker never saw boot (a first visit; it booted
before the worker took it over) was adopted by the LIVE build at its first file: an old page quietly given a new deploy's lazy chunks, no reload
ever queued. The worker now ASKS the page its boot build (`ns:boot?` → `ns:boot` — its first `/api/time` answer, `lazy-import.js#bootOwn`, never a
worker's answer) and pins it to THAT; a miss there = THE BUILD IS GONE's flow. Proof: `wk-onebuild.mjs` step 7 (fails on the old worker — the
page relabelled to the live build; 23/23 WebKit + Chromium), `tests/one-build.test.mjs`. The rig now boots `&nobundle` (its synthetic builds
rewrite module files, never the bundle — steps 4 + 6 had been red on Chromium since the bundle took every visit) and clears the emulator's
/api/log buckets before its /admin check (8 reports an hour per IP — a few runs in an hour dropped the row).

**THE BOOT HANG PASS (Dec 13–14)** → **THE OWNER's CALL (Dec 15, THE SAY CHEESE PASS — on THE BOOT HANG PASS's OPEN FOR BEN): (a) KEEP THE
ONE-RELOAD FIX.** A WebKit tab with NO worker left open across a deploy can run a module it kept beside a new deploy's chunk (WebKit reuses a
tab's modules whatever the header) until THE STALE COPY's ONE reload (`ui/lazy-import.js#checkSkew` — at the next return, logged) heals it.
No import map of per-deploy module addresses, no new build step: the boot bundle stays the ONE exception to "no build step".
**A FILE IS NEVER REFUSED WHILE THE NETWORK WORKS (THE SAY CHEESE PASS, Dec 15 — the owner's /admin, Dec 14 12:17 AM ET: an iPhone on build
338306b, the worker in control, one other tab, every one of the 306 boot modulepreloads "failed to load" at 140 ms, FATAL, NO deploy in
flight):** the build-gone question no longer refuses anything — the page is still asked (it queues its ONE reload for its return), but whatever
it answers (or doesn't) the file is the network's, the live build's; THE COLD RADIO — a page's file is asked again 250 → 500 → 1000 → 1500 ms
apart while each try fails FAST (~3.3 s), then the page's own request as it came (a stall or a page load as before); anything the handler didn't foresee = `fetch(req)`. The only `Response.error()` left for a
page's file comes after the network itself failed (`tests/sw-never-refuses.test.mjs`). Proof: `tests/integration/wk-swfail.mjs` (WebKit +
Chromium — the entry's suspects E1–E9: the copies partly evicted, a second tab on the same / an older build, a worker update claiming the
booting page, a cold app start with two tabs, the worker's own fetch failing, the cold radio; E7 = the row's fast refusal on 338306b's worker —
its build question found no client and it refused at once — a race, red only alone; E8 = THE COLD RADIO, the row's shape with no deploy:
every module preload failed at 264 ms, FATAL, the watchdog's reload on this pass's starting worker in Chromium; E9 = the page's NO, red on the
starting worker + 338306b's). The likeliest cause of the row: a phone back from a long idle whose network refused at once for its first
moment — the worker gave a file two tries 250 ms apart (pass log: docs/harbor/passes/say-cheese.md).

### THE SUPPORTED FLOOR

PLAY NOW 0d (Nov 13): **iOS / Safari 15.4 · Chrome 92 · Firefox 90** — the LOWEST that runs the app, checked feature by feature (never block a
browser that works; C2's iOS 16 turned away iPhones on 15.4–15.8):

| what the code uses | Safari | Chrome | Firefox | how |
| --- | --- | --- | --- | --- |
| `Array#at`, `structuredClone`, BroadcastChannel, CSS `:has` + `dvh`, `:focus-visible` | 15.4 | 92 | 90 | **sets the floor** |
| logical assignment, optional chaining, class fields, top-level await (banned anyway) | 14–15 | ≤ 92 | ≤ 90 | under the floor |
| canvas `roundRect` (~56 calls, unguarded) | 16.0 | 99 | 112 | **FILLED IN** — `ui/canvas-safe.js` (the 2D context + Path2D, the spec's radii) |
| `createConicGradient` · `requestIdleCallback` · `OffscreenCanvas` · Web Push · wake lock | 16.1 · none · 16.4 · 16.4 · 16.4 | | | guarded where used |
| CSS `color-mix()` (274) · `@property` (23) · `text-wrap` | 16.2 · 16.4 · 17.5 | 111 · 85 · 114 | 113 · 128 · 121 | the LOOK only (a declaration dropped) |
| regex lookbehind · class static blocks · import attributes · regex `v` | 16.4 · 16.4 · 17.2 · 17 | | | never used (`tests/safari-floor.test.mjs`) |
| import maps (three.js arrives as the bare name `three` — JAYWALK + HIGH RISE's 3D views) | 16.4 | 89 | 108 | **THOSE TWO GAMES ONLY** — below it their game screen is the card UPDATE YOUR iPHONE TO PLAY <GAME> + BACK TO THE ROOM (THE FIX PASS — P1: `ui/game-broke.js#needsImportMaps`, feature-detected by `HTMLScriptElement.supports('importmap')`, never a version sniff); every other game plays |

Proof: `tests/safari-floor.test.mjs` (the UA table — iOS 15.3 old · 15.4 / 15.4.1 / 15.8 / 16 / 17 not; Chrome 91 / 92; Instagram on 15.4 not,
Facebook on 15.2 old; Mac Safari 15.3 / 15.4; the fill's radii); `tests/integration/wk-floor.mjs` (WebKit with `roundRect` + the 16.x APIs TAKEN
AWAY before any script: the city up + 8 s with no page error — the shipped build never reached its reveal that way; `&oldua=` 15.4 → the city,
15.3 → "too old").

## Stubs — to come in Part N
| API / piece | Part 1 | built in |
| --- | --- | --- |
| ~~`signCount()` → 0, `debug().signs` [], `hit` never returns `sign`~~ — done in Part 3 (`neon.count()`: signs + billboards + outlines; `hit` → `{ kind: 'sign', id }`) | | ✅ 3 |
| the word towers' faces carry no signs; the searchlights' party / holiday use, holiday windows (`set()`), party windows | the API + the events | 10, 11 |
| ~~the sky's artwork (the moon's art: Part 2 only fits its path)~~ — done in Part 6a (`moon.js`) | | ✅ 6a |
| ~~the hero blocks' signs~~ — done in Part 3 | | ✅ 3 |
| ~~the neon's REFLECTIONS in the harbor~~ — done in Part 4 (the water mirrors the frame itself; `reflections()` stays for later parts) | | ✅ 4 |
| holiday schemes on the outlines + the sign dressings (`moment('scheme', id)`; `LOGO_ANCHORS`) | hooks + previews | 11a–c |
| ~~party nights' neon~~ — done in NEON PASS 3 (THE PARTY SHOW: `core/harbor-show.js`; Part 10 keeps the midnight finale + fireworks on its hooks: `f.finale`, `PT.drop` / `PT.big`) | | ✅ NP3 |
| a game's colours across the skyline at its start (`moment('flash', { game })`), the sign swap (`gameLogoSvg`) | hooks | Lobby 2.0 |
| a billboard's content, a skyline scheme (`billboard(id, show)`, `moment('scheme', …)`) | hooks | CITY CONTROL |
| ~~the water: a flat band~~ — done in Part 4 (the live mirror, the columns, the ripples, the paths) | | ✅ 4 |
| ~~the hero pieces' reflections + wakes~~ — done in Part 5 (the wheel, the boats, the beam reflect through `water.reflect`; the lighthouse from the baked layer; wakes drawn per frame from each boat's own path — `water.wake()` stays unused) | | ✅ 5 |
| ~~the fog over the water~~ — done in 9a (`waterfog.js`); rain RINGS on the water (`water.set({ rain })` roughens the mirror) | hooks | ATM |
| fireworks doubled in the harbor (low ones reflect already; high ones: `water.light()`), the ghost ship's glow (11a) | hooks | 10, 11a |
| ~~the wheel, the lighthouse, the pier, the boats~~ — done in Part 5 | | ✅ 5 |
| the wheel's / the beam's / Rosie's holiday + party colours (`wheel.scheme`, `lighthouse.set({ colour })`, `boats.set({ rosie })`), the lit boat parade, the ghost ship, the party yacht + helicopter (new routes in `core/harbor-boats.js`), the eggs (the 3-tap spin is built; a gondola rocking, a boat's horn) | hooks + previews | 10, 11a–c, 12 |
| the elevated train | not built (the owner's call — Part 5's notes) | ? |
| the waterfront's shops: people walking in / out, a door opening, holiday dressings on the awnings (`SHOPS`, `storefronts(L)`) | lit storefronts, no people | 8, 11a–c |
| the drone show's hold-as-one-image fallback (only if it's over budget on the owner's iPhone) | colours + waves built | on the owner's call |
| CITY CONTROL's drone colour picker (`harbor().sky.drones(specs, { colour, colours, by, cycle, wave })`) | the API | CITY CONTROL |
| ~~the sky's artwork: planes, birds~~ — done in Part 6a (the Harbor's own `air.js`, `birds.js`; the district's aircraft + wildlife are no longer loaded) | | ✅ 6a |
| the UFO, the jets + the air show, skydivers, the witch, Santa's sleigh (`fx.mid` is not called: the cat / UFO / window glyphs don't show; the witch + the sleigh are still the district's art in `fx.back`) | the district's art | 6b |
| ~~the speakeasy's look~~ — done in 7a; ~~its LIFE~~ — done in 7b (the moments catalogue + the starter ten, the mirror door, the TV glow, never fully dark, taps, the wall-washers, the marquee, the string lights). Still to come on its hooks: THE RAID (+ its police cars), the rooftop's party guests + garden, weather on the glass, holiday window scenes, the password sign | ✅ 7a + 7b | 8b · 9 · 11 · Lobby 2.0 |
| ~~`street()` → the stage's layout; people + traffic~~ — done in 8a + 8P + 8b1 / 8b2 (the people, the bus, the cabs, the back road's traffic) | | ✅ 8b |
| ~~seasons on the trees~~ — done in 8a (four seasons by the real date; `&force=season-*` — C4d dropped `&season=`); ~~snow on the city + the branches, puddles + the wet sheen~~ — done in 9a + 9b | | ✅ 9 |
| storm / rain / snow / fog SKIES on the clouds (DT2: `clouds.KINDS` — add `nimbus`, `fog`; `cloudMix`'s recipe; `harbor().clouds.set({ grey, dark, base })`), the sky messages BETWEEN the cloud layers (`clouds.draw(c, fs, sun, 'back' \| 'front')`) | the hooks | ATM |
| holidays (the sky fx's holiday pieces already run) | — | 10 |
| `partyLight()` → null (the lobby's still); the real midnight finale (NEON PASS 3 built the party windows, the searchlights at the peak and THE PARTY SHOW) | rules + the show | 10 |
| ~~the menus' backdrop~~ — `screens/backdrop.js` keeps the Harbor's still (CITY 1.0 OUT: no still = the plain dark backdrop) | | ✅ |
| the music-off soundscape, the easter eggs, the switch-over | — | 12 |

## THE PREVIEW PANEL (Oct 22 2026) — the owner's test remote: JUST ME / EVERYONE ON CITY 2
The seed of Part 13's CITY CONTROL: every `&force=` preview, the party show's scenes, time, weather and the holiday looks from one
sheet on the owner's phone — on that phone only (JUST ME) or on every phone on `?city=2` at once (EVERYONE). City 1.0 never loads
or listens to any of it (the E2E checks: no `remote.js` request, no pill, no listener without the flag).

**CONN (Oct 28) — EVERYONE WITHOUT A SOCKET:** the free database plan allows 100 simultaneous connections, so a visitor on the title no
longer listens to `city2/live`. Every NON-admin phone polls `GET /api/admin?live=1` (edge-cached 15 s; `remote.js#poll`, every ~5 min
while the page is visible AND focused — THE CDN HOTFIX, Nov 12: was ~45 s; at once when it comes back if the last read is ≥ 60 s old) — an
EVERYONE preview (+ a radio moment, the intercom, the billboard's messages) reaches the other phones within ~5 min (~2.5 min on average), the DELAY's startAt still lines them up (`serverNow()` keeps the last known offset per device while the database is parked).
Each answer carries the server time it was read (`at`); an older answer (a cached copy after a newer one) is ignored. An ADMIN keeps the
live listener (`want('admin')`, from the moment `whoami` says so until the title goes; parked like any tab after 2 min hidden) — SEND
and its countdown are instant on the owner's phone. The E2E reads every 1.5 s under `?emu`.

**THE LOBBY GETS IT LIVE (Nov 12 night — passes/jaywalk-cards.md Group 3):** THE RADIO's EVERYONE / city moments start **10 s** after FIRE
(`radio.lead.city` 45 → 10; the intercom's `lead.everyone` 50 → 10) and the server ALSO writes each into every OPEN room's `rooms/{CODE}/radio/{id}`
(the LOBBY ONLY moments' public shape — `api/_lib/radio.js#fire`; the rooms kept on the queue's record as `rooms`, so STOP / CLEAR ALL / the planner's
moves update the copies — only rooms still open: a closed room's path is never written). A phone IN a room gets it live over its room socket (lobby
or mid-match — no new socket, no new poll; a phone on the title stays parked); its feed merges the poll's copy + the room's by id (`remote.js#feedRadio`)
→ ONE moment, played once (`scene-radio.js`). A phone only on the city picks it up at its 5-min check-in (a long moment joins mid-way, a short one
may be over). While a match is on screen the city is paused — a sky moment shows only for the room's phones in the lobby. Proof: the harbor `crew`
group (both lobby phones ~150 ms after FIRE; the poll + the room = 1 moment; the intercom on two room phones 0 ms apart, the clip fetched ahead) +
`server.test.mjs` (copies in two open rooms, none in a room idle > 1 h, STOP reaches them, never a stray node in a room closed since).

**C2 (Oct 25) — REWORKED** (the owner: "very busy and unorganized"; the old sheet's notes below still hold for the registry, the sync
and the server): **FULL SCREEN** (inside the safe areas; a centred 820 px sheet on desktop). Pinned at the top: the title + a coloured
line — **JUST ME — ONLY THIS PHONE** (green) / **EVERYONE — EVERY PHONE ON CITY 2** (pink; the mode's colour also on the sheet's edge,
the switched-on rows, the countdown, the pill), the mode switch, the status + CLEAR ALL, a **SEARCH** box (every row's label, hint,
keywords, group + section; each typed word must start a word: "f22", "police", "milk truck"; 16 px, a 44 pt ✕) and **START: NOW / 3 S
/ 5 S** (remembered: `nd:hr-delay`, default 3). **THE DELAY:** in JUST ME taps QUEUE while the sheet is open (a yellow QUEUED line);
closing it starts a small **3-2-1 chip** in the pill's row ("3 JUST ME · AURORA · RAIN"), then the whole queued state starts at
once; reopening during the countdown CANCELS it (the queue stays — closing again restarts it). Instruments start at once (CLEAR
ALL, the pill's ✕, READOUT / AUDIO PANEL, SKIP SONG, the ▶ sound previews). In EVERYONE, SEND passes `delay` → the server sets
`startAt = now + delay` and every phone counts down + starts together (closing without sending keeps the draft: "NOT SENT — DRAFT
KEPT"). **RECENT:** the last 6 rows fired (`nd:hr-recent`), one tap fires again (EVERYONE: adds to the draft). **NINE SECTIONS**
(`R.SECTIONS` over the unchanged areas `CATS` + `cat`; `AREA_SECTION`, per-event `sec`): SKY · LEGENDARY · PEOPLE + WORKERS ·
WILDLIFE · HARBOR · WEATHER · TIME · LIGHTS + MUSIC · TOOLS; 2-up 52 pt rows (4-up on desktop), 3-up 46 pt for short options. Hooks:
`remote().search(q)`, `.delay(v)`, `.previewCountdown()`, `openCats` takes a section id or an old area id; `setMine` still applies at
once (the other groups' tests). Shots: `--scenes panel-legend,panel-lights` (+ `--qs panel=1`).

### Who sees what
- **Everyone on `?city=2`:** `title.js` imports `screens/harbor/remote.js` 1.5 s after the city starts (never in the title's first
  second). It listens to `city2/live` once Firebase is up (signed-in read; only the server writes it) and plays it.
- **9d — THE ADMIN ROW (the pill is gone from the screen):** for an admin the ☰ menu gets an **ADMIN** row at its bottom
  (`ui/settings-panel.js#setMenuExtra`) that opens the panel; while a preview is on, a small dot on ☰ (green JUST ME, pink EVERYONE —
  `setMenuCue`) and the row reads "JUST ME · 10/27 22:30" with a **CLEAR** beside it. The countdown + PLAY ALL chips keep their spot
  beside the ☰ while they run. (Below: the pill as it was, Oct 22 → 9c.)
- **The owner (an admin profile):** the module asks `/api/admin {action:'whoami'}` once (cached 6 h in sessionStorage) and, for an
  admin, adds a small **TEST pill** top left under the safe area (a 44 pt target, a dot: green = JUST ME on, pink = EVERYONE on;
  it steps under the `&debug=1` readout and under a dev slot's TEST SLOT tag). Tap → the glass bottom sheet (`css/harbor-remote.css`,
  loaded only then). The sheet is two thirds of the screen at most with a light veil, so the city stays in view above it.
- **On her iPhone:** open `https://neonspeakeasy.com/?city=2` with her own profile (the one in `ADMIN_PIDS`) → ☰ → ADMIN (9d).

### The sheet
- **MODE:** JUST ME (default; every tap applies at once, live, no reload — kept for the tab in sessionStorage, so a refresh keeps
  it like a preview link) / EVERYONE ON CITY 2 (taps build a draft; **FOR 15 / 30 / 60 / 120 MIN** + **SEND TO EVERYONE**, a bar that
  stays at the bottom). Sending clears her own JUST ME state, so her phone shows what everyone sees.
- **The status** (one block at the top): what's on for JUST ME, what's on for EVERYONE + until when (and "hidden here by JUST ME"),
  a yellow NOT SENT line for an EVERYONE draft.
- **EVENTS:** every `&force=` preview by group (SKY, BIRDS, RAINBOWS, WEATHER FX, CITY, HARBOR; ☾ = only shows at night). An event
  with inputs (the drone show: text, shapes, colours, one colour / by word / by letter, drift; the banner, skywriting, skytyping, the
  words in the windows: text, style, tower; the neon flash: game; the schemes) shows them at the TOP of EVENTS while it is on. Inputs
  are shared like the links' flags (one `text` for every text event that's on — the shortest limit wins); an event switched off
  remembers its inputs.
- **PARTY SHOW:** PARTY NIGHT AUTO / ON / OFF (`&force=party` / `no-party` — OFF holds a real party night dark: harbor only) and
  HOLD A SCENE (the show's own list, `SHOW_SCENES`; a held scene brings `neon-party` unless the party is ON) or LET IT RUN.
- **TIME:** DAWN · MORNING · NOON · AFTERNOON · GOLDEN HOUR · DUSK · NIGHT · 3 AM — from the real sun at the city's place that day
  (`timeAt`: dawn = sunrise − 22 min, golden = sunset − 40, dusk = sunset + 16, night 22:30); a date + time field; CLOCK SPEED
  1× / 20× / 60×; BACK TO NOW.
- **WEATHER:** REAL · CLEAR · CLOUDS · RAIN · STORM · SNOW · FOG (`&wx=`). **HOLIDAY:** the looks that exist (`holidayOf` + the holiday
  sky's own days) → the holiday's next date at the picked time (else 21:00). **TOOLS:** READOUT (`&debug=1`), GRID (`&grid=1`),
  CLEAR ALL (JUST ME: this phone back to the real city; EVERYONE: `cityClear`).

### ONE REGISTRY (`js/core/harbor-remote.js`, PURE — the panel, the scene and `/api/admin` share it)
`EVENTS` (id, label, group, inputs, text limit, night, oneShot), `INPUTS`, `SHOW_SCENE_LIST`, `TIMES`, `SPEEDS`, `WEATHER`, `HOLIDAYS`,
`DURATIONS`; `cleanRemote(raw)` → `{ state, bad }` (plain values only: ids from the lists, upper-case text from a small alphabet,
hex colours, a `YYYY-MM-DDTHH:MM` wall time, 1/20/60 — the server refuses anything it had to drop); `toParams(state)` → the preview
links' URL flags; `describe(state)` → the status line; `timeAt`, `holidayDay`. **A new `&force=` preview = one row in `EVENTS`** —
it appears in the sheet and the server accepts it. `harbor.test.mjs` scans the Harbor's modules (+ the district sky modules it reuses)
for every `force.has('…')` and fails on a preview missing from the registry, or a row nothing reads.

### How the city applies it — live, no reload (`createHarbor().remote(params, { at, srv })`, `scene.js#applyRemote`)
The preview links' flags are swapped in place: the page's own URL minus the remote's keys (`REMOTE_KEYS`) plus the state's; a new
`skyClock()` from that, copied INTO the scene's clock object (the `&force=` Set is mutated in place — every module holds that Set),
the scene's `qp` refilled (the flags are read where they're used: the word, the scheme, the scene, the drones' shapes). Then what a
preview that went off leaves behind is put back (the word cleared, the wheel / Rosie / the neon back to their schemes, the beam's
colour, the held scene, the burnout, the neon party's chasers; the scheduler re-made when searchlights / demo change; the taxi
re-laid; the rainbow restarted), and the look refreshes at once. `params` null = the page's own flags again.
- **Sync:** a time jump runs from `at` on the server clock (`clock.now = when + (serverNow() − at) × speed`) — every phone shows the
  same minute (E2E: two phones 13–55 ms apart, one arriving late). A sky piece the state switches on (banner, skywriting,
  skytyping, the drone show, the helicopter, balloons, the festival) flies its FIRST flight from `at` (`skyfx.remote`: a late
  arrival lands mid-flight; E2E: the banner's start equal on both phones); its repeats start when each phone's last one ends, like a
  link's. A changed text / shapes restarts that piece; a piece switched off leaves the sky at once.
- **Weather:** the live weather stays unless the state sets `wx` or moves the clock (then the preview's seeded weather, like a link).

### EVERYONE: `city2/live` + `/api/admin`
- `POST /api/admin { action: 'cityLive', state, mins?, delay? }` (ADMIN_PIDS only; C2: `delay` 0–10 whole s (the panel sends 0, 3 or 5) → `startAt` that far ahead, `until`
  counted from it; anything else → 400 `bad_delay`): `cleanRemote` (any drop → 400 `bad_state`; empty → 400
  `empty_state`; `mins` 1–240, default 30) → writes **`city2/live` = `{ v: 1, kind: 'preview', state, params, label, startAt (server
  ms), until, by (pid) }`** + an audit entry (`cityLive`, the label, the minutes). `{ action: 'cityClear' }` removes it (+ audit).
- Every phone on `?city=2`: JUST ME (if any) wins; else the node while `until` is ahead (checked every 4 s → the real city on its own);
  the node's state is re-validated with `cleanRemote` on the phone too. Rules: `city2/live` read by `auth != null`, no client writes
  (`rules.test.mjs`); `server.test.mjs` covers admins-only, validation, the defaults, the audit.
- **Re-publish `database.rules.json` in the Firebase console** after this change (the new `city2` node).

### Tests + previews
- `node --test tests/harbor.test.mjs` (the registry ↔ the code, validation, the flags, the sun's times, holidays);
  `server.test.mjs` / `rules.test.mjs` (`--test-name-pattern "CITY 2.0"`); `ONLY=panel node e2e-harbor.mjs "<browser>" ./shots-harbor`
  (≈ 40 s: the pill + 44 pt targets, JUST ME live (aurora, rain, 20×, dawn, a typed word lighting the windows), a refresh keeps it,
  CLEAR ALL; EVERYONE: two phones in sync incl. a late arrival, the default city never listening, `until`, clear). The test switch
  `&panel=1` shows the pill without an admin — only under `?emu` or on a `/tests/` page.
- Shots: `node shots.mjs "<browser>" --preview --city 2 --safe --sizes 390x844,402x874,430x932,1440x900 --scenes panel,panel-on,
  panel-all,panel-time,panel-end`.

### Known issues (THE PREVIEW PANEL)
- The menu MOOD MUSIC follows the real time of day, not a time jump (`audio/mood.js` reads its own clock).
- A sky piece's first flight is in sync; its repeats are each phone's own (like the links).
- Inputs are shared between events like the links' flags: two text events on at once show the same text; the three schemes
  (neon, wheel, Rosie) share one SCHEME (a Rosie-only name like `parade` leaves the neon on its own scheme).
- The page's own preview flags (a link with `&force=` / `&when=`) are replaced, not merged, while a remote state is on.
- `title.js`-level flags (`&force=anchors`, `&tagms`, `&intro`) aren't switchable (read once by the title, not the city).
- Not checked in WebKit here — **the owner's iPhone check:** the pill, a JUST ME tap, SEND TO EVERYONE with her brother on the link.

### How Part 13's CITY CONTROL grows from this
The same registry rows, scheduled (a start time, each player's local time), the PIN + a confirm tap before GO LIVE, MY ROOM (a state for
one room), the banner's colour + passes, the words in the windows for a time window, a tagline message, the holiday overrides
(`setSkyHoliday`), the billboard — each a new row or input, sent through the same `cityLive` to the same node (or a list of them).

## THANKSGIVING's SIGN — THE MAPLE LEAVES + THE GOLD WEEK (FR7 FIXES C, Nov 13 — passes/fr7-fixes-c.md Group 3)

The owner, Nov 13: "the wreath looks terrible" — the harvest wreath + the wheat swags (`dress-thanksgiving.js`) are RETIRED (deleted) and the
one-day AMBER tubes with them. Now:
- **THE LEAF BANK** (`js/screens/harbor/leafbank.js`): ~92 REAL maple leaves (Grok's — 12 of them, keyed + despilled into ONE atlas
  `assets/city/thanksgiving/leaves.webp` + `.json` by `node scripts/build-thanksgiving-leaves.mjs "<browser>" [--qa <dir>]`; the source copies in
  `art/thanksgiving-sign/src/`; credited in ☰ → CREDITS) BEHIND the NEON letters — a canvas box (`.nd-leafbank`) INSIDE `.nd-logo-wrap` at
  z-index −1 (the wrap is a stacking context: behind the tubes + their glow, in front of the sky — the wreath's old place in the layer order, so
  the moon, the weather + the sky moments pass as before). ONE seeded layout (`leafLayout()` — PURE, the same on every phone): a loose wide
  oval with a waving rim, thickest behind E–O, ~24–42 pt leaves at 390, all 12 kinds, turned ±40°, an edge leaf always touching the bank.
  **Baked ONCE** per look + stage (never drawn per frame): NIGHT = each leaf lit by the sign's own light field (`signdress.js#lightField` — near a
  tube warm + bright, further back a deep warm red-brown; the pink tubes before the gold week light it pink) + a soft dark HALO along the tubes
  (`knobHalo` — measured: the tubes' contrast over the full bank 3.4:1, the plain sign without leaves 3.5–4.4:1); DAY = natural colours + a
  lighter halo; day ↔ night = the two canvases' opacity. Loaded ONLY in the season / by the force, the atlas after the reveal (never THE BOOT
  BUDGET); destroyed with the scene (`sceneHoliday.destroyLeaves` — THE LONG NIGHT's RULE). Debug: `__district.harbor().leaves`.
- **FR7 FIXES C2 — THE LEAVES READ AS LEAVES** (the owner's iPhone, Nov 13 7 am: "it's hard to tell these are leaves" — the 92-leaf bank read
  as a dark brown fuzzy halo): `leafLayout()` now = ~27 leaves, ~40–58 pt at 390 (`LEAF_S` 52–70 logo units, the bottom row 48–54; 0.833 pt a unit
  at 390, measured), in a RING (`RING` — a rounded band round the four letters: above, below — clear of SPEAKEASY (`FLOOR_Y`) — in the gaps, past
  both N's; under the corner row (`CEIL_Y`)); each leaf covered ≤ 30 % by the others (`MAX_COVER`, disc bodies `bodyR` = 0.4 × the long side),
  ≤ 45 % of each inside the letters' boxes (mean ~25 %); the bank GROWS by a light-overlap rule (each new leaf the try nearest −0.4 r from its
  neighbour). NIGHT: the real colours lit warm (`NIGHT_FLOOR` [0.66, 0.56, 0.46] far from the tubes, the layer ≥ 72 % opaque); the halo is a
  SMOOTH blurred shadow (`HALO_PASSES`, baked) — 0.95 in the gold week, 0.4 on the pink nights (they have the hue contrast), 0.6 by day.
  Measured (tube cores vs 5–14 pt beside them, the median): gold night 4.7 : 1 (a plain night 4.4–5.2), pink nights 4.5–5.2, day 4.5–4.8 (a
  plain day 4.0–4.3). `tests/leafbank.test.mjs` pins the numbers.
- **THE LEAVES BEFORE THE LETTERS (CITY H1, Nov 18 — the owner: "the leaves load on top of the neon sign first, then the neon sign pops up over
  it"):** `setOps`'s night floor (0.72 + 0.28 × lit) showed the leaves at 72 % at the sign's FIRST power-up, before any letter. Until the sign has
  lit fully ONCE (lit ≥ 0.98) the night layer follows the letters (× lit² — the sign leads); after that the floor stays (dims, blackouts). The
  day layer ignores the sign as before. The same hold for every other holiday dressing (`signdress.js` — the webs, the spiders, the Day of the
  Dead pieces: the dressing canvas's opacity = max(day, lit²) until the first full light). `leaves().litOnce` in the debug.
- **THE BUILD-UP** = the timetable row `thanksgiving.leaves` (`core/harbor-holiday.js#thanksLeaves` — days from Thanksgiving: `from` −11 → `full` −4,
  whole days from `turnH` 4 am the city's local clock: Nov 15 2026 ⅛ of the bank … Sun Nov 22 all of it, centre-out). A new day's leaves FADE IN
  over `fadeS` 2 s if the city is open across the 4 am line (a new bake laid over the old one — the cast in the pass log: no pop), at the next
  build otherwise; the bank's first showing fades in too. THE DAY CHART shows it (a HOLIDAY row a day). THE GOLDEN TABLE has the row
  (`thanksgiving.leaves` — added on purpose, only that key).
- **THE GOLD WEEK:** `gold` from day −3 (the Monday of the week) at 4 am to the holiday's end (Fri 4 am) — `titleHoliday().full` → `.sg-thanksgiving`
  (css/title.css: a warm gold neon, white-hot core; BY DAY gold glass — the unlit body + core gold, a bronze rim), `SIGN_LIGHT` / `signLight`
  `#ffc23a`. THE HOMECOMING PARTY (the Wednesday) keeps its show — gold is its base. The skyline's warm windows on the day itself unchanged.
- **THE SIGN FORCES SHOW THE FULL LOOK, ANY DAY** (`scene-holiday.js#dressTick`): `&force=sign-thanks` = every leaf + the gold tubes,
  `&force=sign-web` = the finished web + both spiders, `&force=sign-dotd` = the full marigolds — IN their own season too (they used to fall back
  to the real calendar there: no leaves before ~Nov 15). Proof: the harbor `thanks` group (Nov 20 · Nov 24 · the force on Nov 1 + IN season Nov 16).

## THE CHRISTMAS SIGN + THE CHRISTMAS ARC (Nov 30 2026 — passes/xmas-sign.md; the owner's decisions: harbor/decisions.md §11)

Grok's real fir greenery as a SOLID BANK behind the WHOLE neon sign (NEON + SPEAKEASY), 19 glass C9 bulbs scattered through it, a real SANTA HAT WORN by the first N.
- **THE ART** — `node scripts/build-christmas-sign.mjs "<browser>" [--qa <dir>]` (RAW ART OFF GIT: `NS_ART_SRC\christmas-sign`; a missing source stops it) → `assets/city/christmas/`
  `sign.webp` + `hat.webp` + `sign.json` (~295 KB). THE LIME: a fir piece's own greens top out ~45 over max(r, b) — what is above its own limit is SPILL: its alpha down, its colour the piece's
  inner green (a pull-push), + a 1 px erosion (0 spill pixels left); the olive sprigs 65 % of the way to the runs' green. THE NIGHT FUR: Grok's pink at the brim's + pompom's foot, back toward white up the fur.
  The hat in its BACK + FRONT (the split = the near brim's hem, found in the art).
- **THE LAYOUT** (`screens/harbor/xmas-sign.js` — PURE, seeded, `tests/xmas-sign.test.mjs`): `firLayout()` 158 pieces in four bands (the edge tips pointing OUT past a soft rounded shape — never a ring, never a clean outline ·
  the runs in overlapping rows · curves + sprigs over them · top tips) on a deep-green under-fill; `XBOX` = the leaves' box, narrower at the sides, WIDENED at the foot (138 → 178: it stands behind SPEAKEASY). `bulbLayout()`:
  30 units tall (20 % of a run), clear of every tube (`BULB_CLEAR`), SPEAKEASY + the hat, no two neighbours one colour, `order` = far apart first.
- **THE BAKE**: NIGHT (darkened ~43 %, the tubes' light on the near needles — `signdress.js#lightField` —, the lit bulbs' POOLS multiplied onto a grey lift of the needles, UNDER the halo: a bulb's light stays off the letters, the bulbs) ·
  DARK (nothing lit: a dim / a blackout) · DAY (natural, lit glass only, no pools) — 264 small steps, ≤ 3 ms of a frame (a share of a slow one), soft shadows + glows baked into tiles once a kind; a new night's lights fade over
  `fadeS`. The halo = `leafbank.js#paintHalo` (shared). Nothing allocated while nothing changes.
- **THE LAYERS**: the bank at z −1 in the logo's wrap; SPEAKEASY + the tagline lifted over it while it is up; the hat's BACK in the bank's box, its FRONT at z 2 — the tube runs between them (the N's top end read from the logo's own path),
  a contact shadow inside the opening; the weather's overlay (snow, wet highlights) never over the hat (`glasswx.js` `cut` → `cutHat`). It all fades with the wrap (the sign's dims, the room's START).
- **THE TWINKLE**: six small baked glows breathing on the compositor (WAAPI; none at tier 0 / reduced motion — 19 of them cost a throttled phone ~5 ms a frame). **A/B**: `&xsign=0` · `&xsign=still` · `&xsign=nohat`.
- **Measured** (cores vs 5–14 pt beside, 390 / 402 / 430): night 7.7 / 7.6 / 7.7 (a plain night 7.5 / 7.2 / 7.3), day 11.7 / 9.7 / 9.5 (plain 4.9 / 3.9 / 4.3); SPEAKEASY 18.6+ (plain 12–13).
- **THE ARC** (the speakeasy's strings + the two trees' lights RAMP WITH IT since Dec 2 — "THE CHRISTMAS RAMP" below) = the timetable row `xmas.sign` (`core/harbor-holiday.js#xmasSign`; days turn at 4 am): the bank + all its bulbs Dec 1 → Jan 1; lit = round(N × day / 15) to Dec 15; THE PEAK + the hat Dec 16–26; Dec 27 → Jan 1 dark a few a
  night in reverse (3 left on Jan 1); gone Jan 2. The bank + the hat change only off-camera (`scene-holiday.js` `xsHeld`). `&force=sign-xmas` (a panel row) = the PEAK any day; the HOLIDAYS list has its dates. Debug: `__district.harbor().xsign`.
- **RETIRED** with it: the drawn C9 wrap, the drawn hat + the red / green tubes of Dec 24–26 (title.js, css) — the tubes stay pink; New Year's Eve's gold tubes light the needles gold.

## THE CHRISTMAS PROMENADE (Nov 30 2026 — passes/xmas-prom.md; the owner's decisions: harbor/decisions.md §11)

THE BIG TREE on the compass, Grok's PRESENTS growing under it, his velvet BOWS on the benches, warm LIGHTS on the two promenade trees, the wheel as an ornament, the tagline — under THE CHRISTMAS LIGHT RULE (no live light).
- **THE BAKE** — `node scripts/bake-model.mjs "<chromium>" xmas [--look DIR]` (`scripts/bake/xmas.mjs` + the pure numbers `xmas-pile.mjs`; sources under `NS_ART_SRC\christmas-city`; the models never ship): "Christmas Tree" by aSmellyCat
  (undecorated, 1.23 M faces) + OUR 158 C9 bulbs on a spiral through the branch tips (found from the model's own vertices), a faceted gold star, an iron drum. EVERY BULB IS A REAL POINT LIGHT: the lights are rendered 12 at a time into a FLOAT
  picture (linear, nothing clipped) and ADDED — a stage = the sum of the bulbs lit so far; the glow = the lit bulbs' own emission, blurred. The presents lie in the same scene (an environment map: the gold is METAL + their bulbs' light).
- **THE PICTURES** (`assets/city/christmas/`): `tree-{day,gold,night}` (the base looks) · `tree-{s1..s4,full}` (LIT: only what the light changes — the unlit part stays clear, so dusk never turns the dark half to night) · `gifts` (one atlas: a row a
  count, a column a look: day · gold · night · lit) in two sizes (`hi`; `lo` at tier 0) · `tree-pool` (four stages) · `tree-refl` · `bow-{day,night}` (`scripts/build-christmas-bows.py`) · `prom.json`. ~0.87 MB in all; a phone loads ~0.4 MB.
- **THE SPOT** (`core/harbor-holidayfolk.js#XTREE`): the compass, a step RIGHT of its centre (0.45 u + the drum's 0.84 = 1.29 ≤ the ± 1.3 rule) so the water bench + the crossing both stay open; 9.2 u to the tip, ~10 with the star = ~137 pt at 390
  (its needles 73 pt wide). The drum / the pile = a SOLID (`holidayprops.js#standingFootprints`, HP.xtree = the presents' count); the compass's closed floor + the dance RING as with the harvest display. Depth-sorted at its foot.
- **THE DUSK LIGHTING** (`xmas-prom.js#duskLevel`, `DUSK`): `core/harbor-xmas.js#xmasEvening` = the speakeasy strings' own clock (dusk − 15 min → 1 am): four stages cross-fade bottom-up, the star last (a gleam), 7.6 s; a 5 s fade at 1 am. The middle
  stages are fetched ≤ 10 min before + let go after. THE TWINKLE: 9 baked glows (none at tier 0 / reduced motion). THE REFLECTION: the harbor lies BEHIND the tree, so its water can't mirror it — the mirrored picture lies in the WET promenade.
- **THE FIRST NIGHT** (`xmas.ceremony`, `treeCrowd` → `harbor-people.js#treeVisit`): Dec 1, nine people walk in over the minutes before, watch, clap / wave as the star lights (`crowd-cheer`, soft), drift off; nobody crosses the road (no traffic
  hold); a legendary / fireworks near it = no crowd, the tree lights all the same. An owner's force plays it at once.
- **THE CALENDAR** (`xmas.prom` → `core/harbor-holiday.js#xmasProm`; the 4 am line, the tagline at midnight): tree + pool + bows + wheel Dec 1 → Jan 1 · presents max(2, round(12 × day / 24)), all 12 Dec 24 + 25, none from Dec 26 · the trees' lights
  → Jan 6 · MERRY CHRISTMAS EVE. / MERRY CHRISTMAS. The big pieces change only off-camera (`xpHeld`). Forces: `&force=xmas-tree` · `xmas-ceremony` · `xmas-peak` (panel rows, HOLIDAYS dates Dec 1 · 12 · 24 · 26 · Jan 2). A/B: `&xtree=0` · `&xgifts=0` ·
  `&xbows=0` · `&xtlights=0`. THE TWO TREES' LIGHTS = their own plan's branches (`harbor-trees.js`), one baked picture a tree, swaying with the crown, clipped off the blade; invisible by day. THE BOWS are drawn INTO the bench's sprite
  (`still.js#setDeco` — the crisp overlay shows them too): ONE big bow a backrest (1.28 u = 15–19 pt; Grok's 0.4 × on each end is 4 pt: nothing).
- **LAZY** (`screens/harbor/xmas-prom.js` + `xmas-sign.js` + their wiring `xmas-wire.js` — THE BOOT CLEANUP took it out of scene-holiday.js; only the calendar, the solids + the crowd's plans are in the boot); decoded off the frame; a hidden page keeps none of it (its own visibility hook — AWAY, LIGHT); freed in `scene.js#destroy`.
  Debug: `__district.harbor().xprom`. Tests: `tests/xmas-prom.test.mjs`, the harbor `xmasprom` group. The harness: title-perf `xp-on` / `xp-off`.
- **THE CHAMPION'S ANNOUNCEMENT** (the inbox, Nov 30 → **REPLACED Dec 1** by THE XP SCREEN + THE RACE: SEEN after 5 s of its own pieces visibly on screen — "THE CHAMPION'S ANNOUNCEMENT" below): was SEEN only while the NAME is up on a visible page with the city bare (`nameWindow` / `nameSeen`, removed); a show stopped / held / covered before it is not seen — the next VISIT tries
  again, one shown a day; each such hold (≥ 12 s, or the page leaving) / stop = a quiet count `champ-held:<why>` / `champ-stop:<why>` (/admin's counted line); THE CHAMPION in the radio panel shows this phone's state + CLEAR MY SEEN.

## THE CHRISTMAS RAMP (Dec 2 2026 — passes/xmas-ramp.md; the owner's decision: harbor/decisions.md "THE CHRISTMAS RAMP")

The speakeasy's STRINGS (the Black Friday crew's) + the lights on the TWO PROMENADE TREES build WITH THE SIGN's bulbs — bottom-up, a share more each night, all lit Dec 15.
- **THE RULE** = the timetable row `xmas.ramp` (`from` Dec 1 · `full` Dec 15 = `xmas.sign`'s `full`, one day line — a unit test holds them together · `turnH` 4 · `fadeS` 2.5) →
  `core/harbor-holiday.js#xmasRamp(lc)` → { day, share } = the sign's own build share (day / 15); Black Friday → Nov 30 = the first night's share; FULL from Dec 15 to each piece's
  own end (Jan 6 — they never go dark with the sign's Dec 27 → Jan 1). `rampRanks` = the order (lowest first, then left → right). The golden table: its own key `xmas.ramp`.
- **THE STRINGS** (`screens/harbor/xlights.js`): lit in whole STRANDS — the awning's string in two, each sill's in two, the cornice's in four = 18; `xlRuns(s, share)` = tonight's
  (at least one): Dec 1 one · Dec 2 the awning · Dec 8 the lower floor + a strand · Dec 15 all. The rest hang dark (dim glass). scene.js eases the count over `fadeS` only while
  they shine (a clock jump, the panel); at a load / off it is simply tonight's — a night's new strands come on with the rest at dusk. THE CHRISTMAS LIGHT RULE: the painter allocates
  nothing in a frame (ONE baked halo a colour drawn with its alpha, the geometry cached a camera, the fills cached a step, one kept options object — `xlOrder` lists the strands).
- **THE TWO TREES** (`screens/harbor/xmas-prom.js#litOf`): each bakes only its LOWEST share of lights (+ the branch light up to the highest lit one); a new share re-bakes once —
  while it shines the old picture cross-fades out under the new one over `fadeS` (two canvases a tree, numeric cache keys).
- **FORCES** = the full look (`&force=xmas-lights`, `xmas-peak`, `xmas-tree`, `xmas-ceremony`); the per-day preview = the panel's CHRISTMAS dates (DEC 1 · 4 · 8 · 15 · 20 …, or
  `&when=`). Debug: `__district.harbor().xmas` (`share`, `xlS`, `strings` { n, runs, on, lit }) · `.xprom.lights` (n / of a tree). Tests: `tests/harbor-xmas.test.mjs`, `tests/xmas-prom.test.mjs`.

## THE TIMER FRAMES + ONE DEPLOY WITHOUT A WORKER (THE BOOT HANG PASS, Dec 14 — the pass log: passes/boot-hang.md)
- **THE TIMER FRAMES** (`scene.js#timerCheck`): on screen, running, no frame callback for 2 s (from the last real one / the show / the last
  start that was not a stall restart) → the frames come from a timer (~30 fps) until a real one is back. An iPhone page that loaded hidden
  got NO frame in 12 s on screen (THE LOOP COMES BACK restarted it every second). The boot screen lifts on two frames OR 250 ms
  (`app.js#frameOr`). THE BOOT HANG row's gates line names the loop. Proof: harbor `hiddenboot`; `wk-hidden.mjs --start`.
- **The worker never refuses a silent page** (`sw.js#askPage`): no answer (a boot — its listener not loaded yet) = the live files, as the
  page always answers (`wk-swdead.mjs` D4 — a deploy inside the boot was every file refused = FATAL).
- **/js + /css `public, max-age=0, must-revalidate`** (was `max-age=300`: a browser with no worker reused a module 5 min beside a new
  deploy's chunk) + **THE STALE COPY** (`ui/lazy-import.js`): WebKit reuses a TAB's modules on any visit whatever the header — a link
  error on the SAME deploy = the ONE catch-up reload, every loaded file asked afresh first (`wk-nosw.mjs`). Per-deploy module addresses (an
  import map at deploy) would close it for good — the owner's call (OPEN FOR BEN, Dec 14).

## KNOWN ISSUES — OPEN (C4d, Oct 29 2026: one list; each pass's own section in its log keeps the history)

**THE ROOF BOARD's FACES (CITY PASS 2, Dec 20 — passes/city-2.md):** (1) the gooseneck lamps' soft glow cones still fall over the LED face at
night (the board's structure, as THE DROP's self-lit face had) — the face itself is never multiplied by their pools; (2) a champion's name with no
Latin letters (all emoji / another script) shows as CHAMPION — the subset fonts carry A–Z 0–9 + ASCII punctuation only (`board-faces.js#champName`);
(3) the fonts never fall back: a phone that cannot fetch them keeps the board's dark LED ground (retried on the backoff, quiet until the 4th try)
— not seen on any run; (4) Monoton (the owner's "neon-tube line face" for HIGH RISE) did not read at the board's real size — HIGH RISE is in
Righteous, the same two-tone, as the approved list allowed.

**Fixed by THE BEFORE-LAUNCH PASS (Nov 22) — the cloud's perf MEMORY red (+26 → +39 MB over 20 title↔setup cycles since CITY I; "never
reproduced here"):** it was the BROWSER — the cloud runs stable Chrome, this machine Playwright's Chromium. Stable Chrome 157 here: +63 MB.
Two causes, both fixed: (1) `people.js#warm` — the next block's idle-time planner re-queued itself step by step; on a page that is never idle
each step waits its whole 2.5 s `requestIdleCallback` timeout, so every closed city lived on ~a minute in the queued closures — `destroy()`
now ends the chain + cancels the queued callback (`dead`); (2) `ui/canvas-safe.js` kept a WeakMap canvas → its context: the context points
back at its canvas inside Blink, so the value kept its own key alive — a WeakSet now, the context asked for when needed. +63 → +5.1 MB,
flat at 40 cycles (+5.3). A pass that adds an idle / timer CHAIN in the city ends it in its module's destroy.

**Open**
- **THE SNOW STALL (the owner's iPhone, Dec 16 10:24 AM — "harbor stall … the loop restarted (tap) — the page was BUSY (t2 · snow fresh)", build
  4872e06) — NOT REPRODUCED (THE iPHONE FIX PASS, passes/iphone-fix.md: every snow switch, a cold start into snow, the LIVE snowy path, 30 min of
  a fast-forwarded snowy morning in WebKit, every other weather at 4× — the worst frame 417 ms, never the snow's).** The row's own words: for
  ≥ 1.5 s no frame AND no timer ran, then a tap — one long stretch of the thread. What it was can't be read from that row: Safari has no
  long-task API, so a long FRAME named nothing. Since this pass A STALL NAMES ITS FRAME (below): the next such row says "… the longest frame:
  <the part> NNNN ms of NNNN" — read it, then fix that part. **A CANDIDATE, fixed (THE CLOUD'S REDS, Dec 17 — passes/iphone-fix.md):** a city
  whose first frames ran before the layout settled read the sign's word box as 10,055 pt tall and built an 892 × 22,600 px blurred halo sprite —
  8.6 s in ONE frame on a PC (harbor street › freeze's cloud red); `scene.js#haloFits` now refuses such a box. Unproven on an iPhone: a row
  naming "the sky" after this fix = look again. **THE ROWS CAME BACK (Dec 17 12:43 + 12:44 PM, build 12383fd — the halo fix in):** BUSY, NO long
  frame ("in between frames"), ~23 s after the PWA's open, lying snow, focused — the busy stretch was BETWEEN frames, where Safari timed only its
  timers; two Windows Chrome rows the same (the longest frame 44 ms). **CITY FIX PASS 1 (Dec 20 — passes/city-fix-1.md): NOT reproduced** — WebKit
  (no throttle exists there) + Chromium at 4×, 402 × 874 @3, lying snow, held 40–60 s: a plain open, a service-worker (PWA) open, a first tap
  (the audio's unlock) at 21–23 s, the OWNER's own path (the radio — its first 20 s poll lands at ~23 s): no gap past the boot. **WHAT RAN
  BETWEEN FRAMES ships** (ui/long-tasks.js): the next row names the longest callback inside its gap in its message and lists, in its DETAIL
  (/admin's stack field — the LATEST report's), every callback ≥ 16 ms from 3 s before the gap through its end with its REAL ms + the ms nothing
  claimed ("unnamed" = a promise chain, a module's evaluation, the engine). Read that row, then fix what it names.
- **THE HOLD LETS GO BEFORE A SLOW RE-BAKE LANDS — CLOSED (Dec 21, the owner's call: up to 8 s on screen — "THE HELD PICTURE'S SAFETY" above;
  docs/games/passes/jaywalk-leftovers.md GROUP 3).** (Was: THE POOL FIXES 0e, Nov 13 — `hours-dusk@16:40` at 4× CPU, the new camera ~5.3 s after the return,
  the old 4 s safety first.) Measured on the mini PC, Dec 21: at 4× today's city is in 1.5 s after the return and the picture lets go at 1.9 s (green before
  and after); at **8×** the city's bake lands at ~4.6 – 5.7 s — two cameras on the old code, none now (held 8.5 s: the lit windows come in at ~9 s, a
  crossfade over the right camera). At 10× the city's bake itself took 6.9 s (17.4 s once): past the cap a phone that slow would still see it, by the owner's
  rule. `cr-double.mjs --paths hours-dusk@16:40 --cpu 8 --long`.
- **NO TWO CAMERAS · HOURS hidden AT SUNSET** — **CAUSE FOUND + FIXED by THE POOL FIXES 0e** (crisp.js: same-z crisp copies stack in the city's
  paint order — the roof board's day face had been left over its lamp-lit copy); kept here until a cloud run confirms. (found by JAYWALK CARDS' cloud run, Nov 13 — passes/jaywalk-cards.md "The cloud"): the `cameras` group's
  `hours-box` path (hidden 6 s, the clock +10 h, the box grows) fails its 0.25-s look ONLY when the return lands at Grand Rapids' sunset — the roof
  board's 86×48 crisp copy vs the city's picture 17–27, −48 pt apart. **Older than that pass** (the pre-pass commit fails the same with the clock placed
  at sunset — a temporary offset in `kit/two-cameras.mjs`' INIT + its `/api/time` route); every other wall time passes. The cloud ran at 2 am Eastern
  (+ 10 h = sunset). Not yet known: whether a real phone shows a doubled board for ~0.25 s on a return at dusk, or only the check's picture reads it.
- **THE LOST LOOK** (FR7 FIXES A's add-on — passes/fr7-fixes-a.md): proved in WebKit with the canvases WIPED while hidden (no event); a real iPhone's own discard (which canvases, whether Safari fires `contextlost` for a 2D canvas there) is unconfirmed until it happens again — the sentinel catches it either way. After the re-paint the FOG's drift re-forms over a few seconds (thinner for a moment).
- **LOAD FIX 5** (passes/load-fix-5.md): that iOS Safari really moves the city's box (its large viewport) during a restored tab's boot with no
  `resize` event is INFERRED from the owner's picture (built for 659, shown in 712) — proven in WebKit for the mechanism, not drivable from
  Playwright (no Safari bars; BACK reloads): the owner's 3-step iPhone check confirms it. A boot whose box moves reveals ~0.25–0.5 s later
  (the re-fit in the dark). With NO ResizeObserver report at all (not seen) THE NET's once-a-second look leaves ≤ 1 s of two cameras after
  the reveal, then the hold + the cut. The held picture's 4 s safety still lets go unbaked after 4 s ON SCREEN (a re-bake that long: not
  seen — ~0.5 s here). The full local suite's one red — the `crew` group's room push reading another shard's room — is the 4-shard run's
  cross-talk (20 / 20 alone).
- **LOAD FIX 4** (passes/load-fix-4.md): a refresh in a room on a dead line costs ~9 s before the city + REJOIN (8 s on screen + the bake); the page's
  deploy id = its FIRST `/api/time` answer (~1.5 s in) — a deploy inside that window reports a later lazy link error instead of reloading (rare);
  a match's VIEW failing to link while its cartridge loaded waits for the room / the podium (not seen — they preload together). PARKED from the
  audit: #2 (Firebase + the profile call before the reveal — FR7 measures it on the iPhone) and #9 (the bare domain's 308 — the owner's Vercel).
- **LOAD FIX 3** (passes/load-fix-3.md): a request that never answers costs 12 s + a reload before the city (the watchdog can't tell a stall
  from a slow phone sooner); a SECOND hang in the same tab without a reveal between gets TAP TO TRY AGAIN, not another reload. THE MUSIC ON THE
  TAP was measured in Chromium only (Playwright's Windows WebKit has no Web Audio) — the owner's iPhone judges Safari (HE4's slice warm-up: a
  headerless slice's first frames + the swap to the whole song on Safari). Before a tap the party crowd dances on the grid's
  stand-in clock (pixdiff: the dancers' phase only).
- **LOAD FIX 2** (passes/load-fix-2.md): (the music after the tap — FIXED in LOAD FIX 3). THE BOOT PRELOAD's gain was measured on the local HTTP/1.1 server (4.20 → 3.90 s on the Wi-Fi line) — the live site's
  HTTP/2 + Safari's service-worker hop are the owner's iPhone's to judge. A 4×-CPU phone stays CPU-bound (8.9 → 8.5 s in headless Chromium);
  the service worker still revalidates every file on every load (the repo has no per-file version to cache on — network-first stays).
- **CITY FIXES + HOLD'EM** (passes/city-fixes.md): THE TAP WATCH keeps reporting real lost taps to /admin (LOST TAP) — the iPhone's own data
  decides whether any cause beyond the ones fixed remains (THE RESCUE turns an iOS-dropped tap into a ~350 ms-late one meanwhile). The roof
  board's last ~5 % is cantilevered past the roof's edge at 15 % (the frame keeps its feet on the roof; ~7 % would keep it fully over — the
  owner's call). The owner's +200 this week: paid by the server with his next ROOM match (his week's old solo plays had filled the bar).
- **FRIENDS C** (passes/friends-c.md): THE ROOM's OWN COST — fixed in CITY FIXES (the guest list holds the city). THE BLACK HELICOPTER over the brightest towers at night is a dark silhouette: it reads at full size (the rim, the
  lights, the beam) — the owner's iPhone to judge. The Halloween spiders, RETURN (rAF dropped), LOAD WEATHER, the display-less speed checks, the
  radio desk's scroll + THE WORD TOWERS in the 4-shard run — fixed (the log has each cause). LOAD WEATHER's cloud red — fixed in CITY FIXES
  (a scheduled spell edge inside the load window; reproduced locally on a Sunday).
- **THE LOAD FIX** (passes/load-fix.md): a camera change after the reveal (a desktop window drag, an iPad turned, a late font) now HOLDS the
  last picture still (the motion pauses) until the new camera is baked — ~0.5–0.7 s in headless WebKit — then CUTS to it (no dissolve: a
  dissolve between two cameras is two copies). Safari's bars never cause one any more (the canvas is 100lvh, the bar moves are kept).
  Proven in Playwright's WebKit with the bars EMULATED (the window's height + a pinned 100lvh) — the real Safari bar is the owner's
  iPhone's to confirm. No rules change.
- **FR6 FIXES A** (passes/fx6a.md): room2's FIRST cloud run — the file-in's "host walking at 0.9 s" sample red on the runner (a fixed-time
  sample — B makes it a condition); the sighting capture's `< 12 ms` line (a test bug — FR6 FIXES B drops it); the sighting moment / album /
  preview don't close at a game start yet (H2's roots — SHELL 2.0 Group 0). No rules change.
- **LOBBY 2.0 B** (passes/lobby-2b.md): THE DATABASE RULES CHANGED (`meta/go`, `meta/back`, `rooms/{CODE}/rv`) — RE-PUBLISHED Nov 4 ~11:22 ✅; until then a
  room still starts + comes back (the stamps are their own writes) but without the walk-out, the banner or the vote. The city's rebuild after a match
  is the title's own (a few hundred ms of dark sky on a slow phone before the walk-out — measured, not yet sliced). The look runs were daytime (a room
  runs the city on the real clock); the night look (the dock's pink, the lit TONIGHT logo) is for the owner's phone. WebKit not runnable here.
- **LOBBY 2.0 A** (passes/lobby-2a.md): the rules (`players/{uid}/ln`) — re-published Nov 4 ✅.
  The desktop RE-FIT hitch (~0.3–0.4 s once a window resize settles — the city rebuilt in one task; a desktop pass slices it). (e2e-chat drove
  City 1.0's lobby strip — retired with it, CITY 1.0 OUT; the room chat: the harbor `roomchat` group.) Not seen on a real iPhone yet: the chat's slide on the real keyboard, the room's figures at 3×.
- **CITY CONTROLS B** (passes/city-controls-b.md): THE CREW's + LOBBY ONLY's sky moments — PLAYING since LOBBY 2.0 B's add-on (they were written
  to rooms/{CODE}/radio but never handed to the city); the intercom to EVERYONE reaches title phones at their ~5-min check-in, mid-way or not at all (lobbies live, 10 s ahead, together — THE LOBBY GETS IT LIVE); headless WebKit has no
  MediaRecorder — the owner checks HOLD TO TALK on the iPhone; UNSEND can't pull a clip a phone already fetched (≤ 60 s at the edge); the room
  push needs the Home Screen app on iOS + the VAPID env vars. LOAD WEATHER's "JUST ME jump into a holiday night" check — FIXED in LOBBY 2.0 A (the facade's
  blade memo keyed to the city clock: it re-baked in view 4 s after the reveal). THE CLOUD: harbor run 2 red on the intercom
  lobby check's sign-in race (fixed after, green locally — the next pass's run confirms).
- **CITY CONTROLS A** (passes/city-controls-a.md): ONE ROOM + THE CREW play once LOBBY 2.0 puts the live city in the lobby (the owner's answer);
  the city's fired moments reach the lobbies live, 10 s ahead (THE LOBBY GETS IT LIVE) + title phones at their ~5-min check-in; headless WebKit draws no backdrop blur (a darker wash) — the
  owner confirms the blur + the display face's weight on the phone; the night billboard message on the crisp layer is a touch brighter.
- **SCHED** (passes/sched.md): A PHONE HELD SIDEWAYS shows the TURN YOUR PHONE UPRIGHT card (index.html) — the proper sideways camera
  comes with TV mode after the switch-over (then the card comes off). A dial change mid-evening keeps the fireworks' memo of that evening's
  holds. The planes stay per-device apart from the scheduled medium passes (the same moment, maybe another path).
- **DESKTOP — the cloud confirms** (passes/desktop.md): the PARTY-SYNC fix (the no-socket clock timed by the network's own clock — proven at
  6× CPU locally: 1 ms apart, was 153–168) + the calm load on the real compositor run in the cloud on this pass's push; the desktop camera
  + THE PIXEL BUDGET (2.6 MP at tier 2) are the owner's look on a computer (the one desktop review) — 1440×900 is checked every pass now.
- **DESKTOP — the resize's re-bake**: the one re-fit at a new size costs ~0.43 s on the mini PC's software rendering (once, after the drag
  stops; the held frame covers it).
- **WINDOWS — THE SCENES ON THE PHONE** (passes/windows.md): four new painters (gradients per frame, no new canvases); the A/B in the pass log
  — the owner's `&bench=1` run decides; the boss's TV room + the boxer stay the quality bar to judge the four against (the owner's eye).
- **WINDOWS — the juggler's hand-off at the glass**: his walk to the glass + the pull's close-up are two drawings crossfaded in ~0.5 s (as
  every scene's exit) — reads at phone size; the owner judges.
- **THE FINALE + FOG ON THE PHONE** (PERF-B): the finale's GPU cuts (the live range, the pops' quad, the reflections culled) + the fog's
  (the clean glass, no further invisible cut: in WebKit dense fog = a clear night's frame; the halos ~3 ms the one fog-only cost left) are the
  owner's next `&bench=1` run to judge. If the finale still steps 2 → 1: the near layer's per-shell sparks, then the crisp layers at the party
  peak (the owner's last resort). passes/perf-b.md.
- **PERF-B's CLOUD WAS RED** (run 2, d7b3944 — the two-run cap): holiday's first spider tap + wild's MIST ≠ FOG, caused by PERF-B's `settled()` swap in those two test files (the pause also covered the lazy dressing + the weather's blend) — reverted, local 65 / 65, unconfirmed in the cloud: the next pass's first cloud run is the proof. passes/perf-b.md THE CLOUD.
- **PERF-B's leftovers**: the people's plan warm-up over frames (M), the per-frame gradients in `draw()` (A4.4), one glow-sprite cache (H2),
  the skybeams' `tier === 0 ? 0.8 : 0` fallback (a decreasing per-tier value — the tier table's rule forbids it: a decision), the dancers'
  pose cache (not built: its phase steps would show). passes/perf-b.md.
- **THE FIREWORKS ON THE PHONE** (PART 10): the GPU engine's speed on the iPhone is unmeasured — the phone bench's fw-party / fw-week / fw-snow scenes (`&bench=1`) are the owner's run; the mini PC's A/B (main thread, `--gpu`): a weeknight show −3.1 ms, the party finale +1.9 ms (noise ±2.5). passes/part-10.md.
- **The harvest model "identical" on the owner's iPhone** (C4c's review): NOT reproduced — the live site loads + draws it in WebKit and
  Chromium at 402×874 + his 402×660 (the three files 200, `model: true`, the two looks plainly different). Most likely a panel state
  (EVERYONE / JUST ME) replaced the links' own `&when`; that now says so (a toast) and the model's load is told (the LOAD log, a failure
  to /admin). Re-check with C4d's fresh links.
- **WSP's CLOUD RUN** (816f5b1, run 1 — not re-run): harbor 8 / 10 — partysync IN TIME −104 ms (limit 100) + the first close thunder after the tap 0.72 s late (a decode race like APP FIXES 6b's fireworks); both green locally, neither in WSP's code → the next pass fixes the thunder check at its cause. passes/wsp.md.
- **WSP's small ones** (passes/wsp.md): a faint streak inside a cumulus by the moon (2× zoom only); the gale + the blizzard ~+0.7 ms in WebKit
  (the whitecaps — the phone bench decides); THE BAG UNDER THE MUSIC checked by the code's gain factor (the owner's ear confirms).
- The street under the dock shows no snow on a snowy night (ATM-B).
- The blizzard costs ~10 % more at 4× CPU than before ATM-C (the soft flakes — atm-c.md Group 5).
- A page that turns from rain into a storm keeps rain's drop mix until the drops recycle (a fresh load is right — ATM-D).
- The blizzard's ground snow is subtle by day (white on lying snow; its cool shadow carries it — ATM-D).
- The TR-3B's neon outlines dim with the building their sprite overlaps most (two buildings sharing an outline dim together — ATM-C).
- THE BUS CRAWL in a blizzard + ice on the cart: deferred (ATM-C; the shared schedule).
- The cab-stand waiter's taxi has no sound of its own (no car-door slot yet).
- `water` walkers can pass a few pt in front of the old floor line at the left (above the dock).
- The wet reflections' rain ripple re-bakes the wet layer 2.5 × a second while it rains (only then).
- A dog walking past the hydrant's big holiday piece is hidden for ~1 s (behind it).
- The harvest MODEL has day + night looks only (the drawn display re-lights per golden hour / overcast).
- The side door's amber spill lays over the out-swung leaf's foot (~2 pt).
- The memory guard's first layout counts nothing else live (nothing exists yet); every later re-plan counts it.
- (ATM-A: the mini PC's BATTERY + calm-load 60-fps checks PASS locally now — its TV runs at 29 Hz and headless Chromium followed that vsync;
  the test browser composites in software on Windows: docs/testing.md (THE TEST BROWSER).) `panelrows` "A WITCH AT HER CAULDRON" fired nothing
  once under a heavy local load (F18).
- Watched, not changed: THE PACE IS HUMAN once read 74 steps/min (≥ 75) on one couple; a capture under heavy parallel load caught a
  half-drawn frame (not seen in a single capture).
- The cloud's remaining WARNINGS, each with its cause: F3 the perf group's re-bake timeout (dormant since SP6 — if it returns: why
  `litBaker.key` stays `''` after `setTier(2)`); F9 THE SURGE ON THE BEAT ~55 ms late on the 2-core runner (`okT`); F13 LOAD WEATHER on
  a stored JUST ME holiday jump (`okT`: the panel's state lands after the reveal and the roof billboard's content is re-picked then —
  `neon.rev` → one 1.2 s crossfade; a fix: hold the board's re-pick to the reveal on that path); F16 THE TOAST'S BIGGEST ARM STEP (`okT`, as
  designed); F14 + F15 skipped on CI (no speed answer on 2 cores).

**Closed since FR4** (the entries in the pass logs that repeat them are history): F1 LOAD WEATHER after 6 s (9f, 04eb891) + F2 the panel's
word gone (25197fe) — every SP3 → BNAME "Known issues" line that repeats them; F6 the planted foot round the giant (the giant off since
C4b: 0.05 of the body's speed); F7 the dancers' arms, F8 half-time's margin, F10 the spider tap, F11 the wheel's sprites, F12 the upper
panes (HARD again), F17 NO SMOKE (hard) — C4d; the gilt after 1 am (C4a); the crisp overlays + the rain (C4b); the blackout's rain-sign
read (C4c: `&wx=clear`); the perf group stopping on the laptop ("Promise was collected" — C4d's harness fix).

## CITY 2.0 IN CLAUDE.md — THE FULL TEXT (moved from CLAUDE.md, NIGHT-B, Oct 29 2026 — CLAUDE.md keeps one line per rule)

CLAUDE.md is loaded into every Claude Code session, so its City 2.0 paragraphs were cut to one line each; their full text, unchanged:

**Ground rules — City 2.0** (as it stood in CLAUDE.md):

- **`&debug=1` (City 2.0):** the frame-time READOUT, the AUDIO panel + the LOAD log as DOM strips at the TOP (`ui/debug-strip.js`; every strip
  starts FOLDED on each load) — never over the promenade or the dock; ☰ → ADMIN → TOOLS switches them without the link.
- **A legendary from a link waits** for the reveal + the first tap (+4 s): `&force=ufo|tr3b|implosion`; `&lgnow=1` = at the load (tests),
  `&lgs=` holds a still (docs/harbor/passes/9g.md).
- **`&dpr=3`:** the whole Harbor at the device's 3× (every 2× cap via `ui/canvas-safe.js#BAKE_CAP`) — the owner's LOOK judgement only, never a
  default. **`&bench=1` THE PHONE BENCH:** six heavy scenes measured → the report on screen + to /admin (`&benchfast=1` for tests; docs/harbor/passes/c4c.md).
- **City 2.0's memory:** every canvas taking a context through `safeCtx` / `ctx2d` is counted (`canvasMb()`); the memory guard
  (bake.js#MEM_BUDGET_MB 64 / 96 / 160) counts every live canvas — a new big canvas needs no registration.
- **City 2.0's standing rules** (each pass's detail: docs/harbor.md's INDEX): THE WINDOW RULE — every window moment enters by its own motion
  or the blind cycle (core/harbor-moments.js#ENTERS_BY_MOTION); THE WINDOW STANDARD (ATM-C — the owner, Oct 31 9:31 am: "the look, the smoothness, the overall vibe … perfect") — THE SHADOWBOXER + THE BOSS's BLUE TV ROOM are the bar for every window scene, old + new (the holiday scenes, the bar, the card game, the cash count, the party rooms …): one real light source in the room, its shadows, smooth eased motion, that quality; THE PEOPLE RULE — nobody appears or vanishes in view on the promenade
  (core/harbor-witness.js#rejoinVisits, people.js#guard); NO LAMPPOSTS — the implied lamps below the screen, the light in ONE pure module
  (core/harbor-light.js; NIGHT-A's NEW light — one warm wash + an even base, no pools — the DEFAULT since NIGHT-A2, `&light=old` + a TOOLS row for A/B: setLightMode, every painter reads it); NO TRAFFIC DURING THE LEGENDARIES (core/harbor-legend.js#trafficHold — every vehicle planner reads it); a 3D
  model only ever as BAKED sprites (scripts/bake-model.mjs); lettering nothing passes in front of → THE CRISP LAYER (crisp.js, full dpr);
  the lights follow the song's grid, the kicks only calibrate one lead — a TRUSTED GRID ALWAYS PUNCHES (half until the kicks confirm, full once they do; NIGHT-A2), the saved lead per output + never one learned after a return (core/harbor-beat.js); THE STANDING PROPS ARE SOLID (a holiday piece on the floor registers its footprint in core/harbor-holidayprops.js#standingFootprints — every walk goes round it); every force flag the code reads has a panel
  row (core/harbor-remote.js — the A/B switches hidden in TOOLS; tests/harbor-remote.test.mjs greps for strays).

**Testing — THE HARBOR IN THE CLOUD + THE BASELINE GUARD** (as it stood in CLAUDE.md):

- **THE HARBOR IN THE CLOUD** (`.github/workflows/harbor.yml`): the FULL `e2e-harbor` suite runs on GitHub **only on a pass's FINAL push** —
  put **`[harbor]`** in a commit message of that push (and it must touch a City 2.0 file: the `paths:` list) — or by hand: `gh workflow run harbor`
  (`-f job=street` = one job). Mid-pass pushes show skipped runs and cost nothing (both workflows: a newer full run cancels an older one).
  It runs as **10 parallel jobs** (`audio` `show` `city` `perf` `street` `windows` `wild` `legend` `holiday` `models`, ≈ 4 min each); a red job → **"Re-run failed jobs"** re-runs that job only.
  **A new test group goes in exactly one job in `tests/integration/harbor-jobs.mjs`** (e2e-harbor.mjs refuses to run and the unit test fails
  until it does). Timing checks (`okT`) and known-flaky pixel probes (`okF`) are WARNINGS on CI, listed in each job's summary page.
  ON THE MINI PC (32 GB, since THE MODELS PASS — the laptop-era "never the whole suite locally, out of memory" is gone): the touched groups
  (`ONLY=…`) while working, then THE FULL suite locally once before the final push (nothing else heavy beside it — docs/testing.md#testing), then
  the final `[harbor]` push and read `gh run list --workflow harbor`.
  **CI minutes (the owner, Oct 24): at most TWO cloud runs per pass.** Never re-run the cloud suite to confirm a flake: a failed check in
  code the pass didn't touch that is a known flake goes in the pass's "Known issues" and the pass finishes.
- **THE BASELINE GUARD** (HOTFIX Oct 29 — the forced bus ran at 5 fps on the owner's iPhone: a plan cache smaller than its frame's working set
  re-planned everything every frame): `ONLY=perf` FAILS when a plain night / the forced bus / the forced dog walk costs > 2× `tests/integration/perf-baseline.json`
  (`PERF_GUARD=only` = just it, ≈ 1.5 min; `PERF_BASELINE=write` only when a pass changes the cost on purpose). A cache keyed per frame must hold its whole working set.

**Docs table — the harbor row** (as it stood in CLAUDE.md):

| `docs/harbor.md` (+ `docs/harbor/passes/`, one log a pass — its INDEX) | **CITY 2.0 — THE HARBOR** (the title's new city, behind `?city=2`, 12 parts): the bible (the owner's decisions, size rules, hero pieces), the camera + layout numbers, baking + the memory budget, lanes + events, `&grid=1`, the performance budgets, what each part builds |

**Audio — CITY 2.0 MUSIC** (as it stood in CLAUDE.md):

  **CITY 2.0 MUSIC** (`?city=2`): its own day (`core/city-mood.js`: dawn / 11 am / golden hour / 11 pm / the party show) and its own decks (`city2` in
  `data/mood-music.json`: the owner's ~50 songs, some in two moods); the MUSIC MOOD setting (AUTO / MORNING / DAY / EVENING / LATE NIGHT / PARTY) works in
  both cities. New songs: drop them in ~/Downloads/{morning,day,evening,late,party}/ and run `scripts/add-city2-music.py` (docs/audio.md#city-20-music).

**File layout — the Harbor's lines** (as they stood in CLAUDE.md):

```
js/screens/harbor/*.js  js/core/harbor-*.js              CITY 2.0 — THE HARBOR (?city=2): one file per piece (the scene + its bakes, the skyline, neon, water, the hero
                                                         pieces, the sky + the legends, the speakeasy + its windows, the promenade + its people, weather, snow, holidays);
                                                         the pure logic in js/core/harbor-*.js — THE FILE MAP: docs/harbor.md#the-file-map; every pass: docs/harbor.md's INDEX
js/core/climate.js harbor-loadlog.js                     PURE: the climate-aware weather fallback (48 cities' normals); THE LOAD LOG (&debug=1's load strip)
js/core/city-sounds.js city-sounds-files.js js/audio/city-sound.js scripts/add-city-sfx.py audio/city/   THE CITY SOUNDS: 134 slots (116 filled) — docs/audio.md#the-city-sounds
scripts/bake-model.mjs scripts/bake/ assets/city/ art/   THE BAKE TOOL: a 3D model → sprites at the city camera's real view, OFFLINE (three.js in Playwright, never on the site); art/ = sources (.vercelignore'd)
js/ui/onscreen.js                                        LOAD FIX 4 — TIME ON SCREEN: ONE clock for the boot's waits (onScreenWait / onScreenSince — paused while hidden; LOAD FIX 5: + the held picture's safety)
tests/integration/kit/two-cameras.mjs wk-double.mjs      LOAD FIX 5 — NO TWO CAMERAS: the ONE runner (every camera / box / bake path, frames + pixels) + its WebKit entry; the harbor `cameras` group drives it in Chromium
js/ui/lazy-import.js                                     LOAD FIX 4 — THE SKEW WRAPPER: every dynamic import (lazyImport) — a new deploy → ONE reload (never mid-match)
js/ui/canvas-safe.js                                     Safari-safe canvas helpers (safeCtx / ctx2d / blit / cssWidth / BAKE_CAP / canvasMb) — every Harbor context goes through it
```

## THE FILE MAP (moved from CLAUDE.md's File layout, C4d — every Harbor module + what it holds, as the passes described them)

Read with docs/harbor.md#the-architecture. Each line names its pass (the detail: that pass's file in `docs/harbor/passes/`).

```
js/core/  (the City 2.0 half) room-logic.js hush.js lobby-song.js party.js rainbow.js marks.js palette.js neon-ramp.js rng.js obfuscate.js night.js playlist.js sky.js weather.js insights.js harbor-layout.js harbor-events.js harbor-windows.js harbor-neon.js harbor-boats.js harbor-sky.js harbor-show.js harbor-remote.js harbor-dark.js harbor-signdim.js harbor-clouds.js harbor-phase.js (SHELL 2.0 B1: THE PHASE — anything drawn as speed × the clock keeps its place across a speed change) harbor-speakeasy.js harbor-moments.js tube-path.js   PURE: room codes + host election, HUSH WORDS, the lobby song handoff, PARTY NIGHTS (the window, the beat clock), RAINBOWS (after real rain: when, which bow, where), THE STREET (trees through the year; the street's layout, buses, signal, cars, plows; the people, the door, hails), seeded RNG, XOR+base64, game-night standings, room playlists + callBonus; sky.js the real sun, moon, seasons, holidays, planets, eclipses; weather.js Open-Meteo → the city weather; insights.js the admin STATS; harbor-layout.js / harbor-events.js / harbor-windows.js / harbor-neon.js / harbor-boats.js CITY 2.0's camera + layout, its event scheduler, its addressable windows + the light timeline + the words, its neon (the palette roles, the outlines, the sign spots + the roof signs + tonight's pick), its boats' routes on the clock, its sky (the aurora's nights, the moon's look, what may fly, sky messages, the birds, the holiday sky table, the drone show's shapes), its PARTY SHOW's director + the everyday neon motion (harbor-show.js), THE PREVIEW PANEL's registry + validation (harbor-remote.js, shared with /api/admin), ONE darkness input every light reads + the blue-hour power-up + the beacons' PHOTOCELL (harbor-dark.js; 9d), the sign-dim hook for sky messages (harbor-signdim.js), THE CLOUDS' kinds from the real weather + their perspective layout + their light (harbor-clouds.js, DT2), THE SPEAKEASY's plan — the rooms behind its windows, the weekly ghost ad, the corner turn (harbor-speakeasy.js, 7a), its LIFE — the window moments' catalogue, the day's schedule seeded by the date, the rooms' states by the hour, the TV's irregular flicker (harbor-moments.js, 7b; WIN2: the edge windows' seeded moods edgeMoods + the eyes' calendar eyesNights) (docs/harbor.md); weather.js also parses NOAA's Kp (the aurora's storm night); tube-path.js SVG paths → tube polylines + their uneven light
js/screens/title.js title-neon.js title-taps.js title-dock.js   CITY 1.0 OUT (Nov 5) — THE TITLE in four files (scripts/split-closure.mjs: a run of the closure → a factory, shared names through live getters / setters): title.js = mount / unmount, the sequence, the sign's dress, the room's wiring, the screen's update, THE CITY COULDN'T LOAD (cityDown); title-neon.js#createNeon = THE NEON COMES ALIVE + THE RACE + THE MUSIC STARTING; title-taps.js#createTaps = the living city's taps + the screen at rest; title-dock.js = THE FLANK's markup (createDock) + its work (createDockWork: JOIN, HOST, the notes, the rings' light, the streak flame)
js/screens/harbor/{fx,sun,stars,frost,rainbow,aircraft,weather-fx,live-weather,fireworks-2d}.js js/core/{marks,palette,neon-ramp}.js js/screens/backdrop.js   CITY 1.0 OUT — City 1.0's files the Harbor still runs, MOVED in (git mv, bodies unchanged): the sky fx (the moon, meteors, the aurora's hook), the sun, the stars, the frozen pane, the rainbow, the planes' PURE half (City 1.0's painter deleted), the weather fx (lightning, fog), the live weather, the 2D fireworks; the games' marks + the tube alphabet, the palette + the light timeline, THE NEON COMES ALIVE's plan (PURE); the menus' still
js/screens/harbor/{scene,bake,tones,shapes,blocks,skyline,lights,rays,searchlights,neon,signs,tubes,sky,quay,water,waterfront,pier,wheel,lighthouse,boats,boat3d,boat-models,road,speakeasy,speakeasy-geo,speakeasy-blade,speakeasy-bake,stage,foreground,grid}.js   CITY 2.0 — THE HARBOR (?city=2 only; docs/harbor.md; boat3d + boat-models: 8b2's boats as real 3D models — HOW TO ADD A BOAT in docs/harbor/passes/part-8b2.md)
js/core/radio-intercom.js js/audio/intercom.js js/screens/harbor/{radio-intercom,radio-push}.js api/_lib/push.js   CITY CONTROLS B — THE INTERCOM's rules (PURE) · every phone's player (the chime, the PA, the duck, held in a game) · the owner's MIC + review + UNSEND · THE LEDGER's room push switch · Web Push (VAPID + RFC 8291 on node's crypto); THE CREW + PRESETS live in radio.js / radio-ledger.js / api/_lib/radio.js (core/harbor-radio.js#radioHolder)
js/core/{sightings,birthday,harbor-fireball,harbor-balloon-kinds}.js js/screens/harbor/{sight-react,snapshot}.js js/progress/{sighting,album-view,extras,flame-art}.js js/profile/{sightings,album}.js css/sightings.css api/_lib/{sightings,birthday,favors}.js   PROGRESSION B (docs/progression.md): CITY SIGHTINGS — the verifier (PURE) + the seeded fireball + a balloon flight's line-up · the tap boxes + the reactions' clock · THE POLAROID's capture (the city's real frame at full dpr) · the moment (flash → polaroid → SPOTTED → the reveal) + THE ALBUM (on the device) + the profile's BIRTHDAY + A FAVOR + THE BIG FLAME · the claim + its queue · the server's verdict, birthdays, favors
js/core/{levels,streak,items,achievements,daily,progress}.js js/progress/*.js css/progress.css js/audio/progress-sfx.js api/daily.js api/_lib/{owners,founder,events,dailies}.js   PROGRESSION A — THE ENGINE (docs/progression.md): levels, the streak, the items, the 30 achievements + the award engine, the daily contract, the server's steps · the screens (the end-of-round moment, the streak card, THE GILDED CARD, the dock's flame on the title's YOU) · the 9 sounds · /api/daily · X% counts · THE FOUNDER WINDOW (on THE LEDGER: radio-ledger.js) · the events
js/core/harbor-radio.js api/_lib/radio.js js/screens/harbor/{radio,radio-gate,radio-program,radio-ledger,radio-sound,scene-radio}.js css/radio.css   CITY CONTROLS A — THE RADIO: the jacks from the timetable, the roles per action, the lanes, the crew's limits (PURE) · the server (/api/admin radio…) · the gate (only a server yes loads it) · the corner button + the desk + the patch cards · THE PROGRAM · THE LEDGER · the desk's sounds · the city playing a fired moment ONCE
js/screens/harbor/{skyfx,air,banner,smoke,birds,balloons,drones,moon}.js   THE HARBOR's everyday sky (Part 6a): the manager + the API (harbor().sky), airliners + satellites + the helicopter, the banner plane, skywriting + skytyping, the birds, balloons, the drone show, the moon + the golden haze + the aurora
js/screens/harbor/{legends,jets,meteors,aurora}.js js/core/harbor-legend.js js/core/harbor-director.js js/core/harbor-flight.js   PART 6b — THE SPECIAL SKY: the UFO abduction + the TR-3B's power drain + the jet chase (legends.js, LAZY; WHEN + HOW pure in harbor-legend.js: the seeded nights, the timelines, the drain, NO TRAFFIC DURING THE LEGENDARIES — `trafficHold`, the hold every vehicle planner reads), ONE F-22 Raptor-style stealth fighter + Mach diamonds + heat haze + the air show / missing man / surprise flyby (jets.js; preview: tests/integration/jets-preview.html), the Harbor's shooting stars (meteors.js, fx.js's s.meteorArt), City 1.0's aurora re-fit (aurora.js), THE DIRECTOR (the spectacle budget per tier + priorities, pure), the geese's V + the bats' flight (harbor-flight.js, pure) (docs/harbor/passes/part-6b.md)
js/screens/harbor/ufo-model.js scripts/bake-model.mjs scripts/bake/ assets/city/ufo/ art/models/ufo/   THE BAKE TOOL (BNAME: `node scripts/bake-model.mjs "<chromium>" <recipe>` — one harness, a recipe per model: ufo, crane, promenade (PROM: Grok's bench + hydrant candidates at the city camera's real view — looks only, the drawn pieces won); the UFO re-bakes byte-for-byte) · THE UFO BAKE: the abduction's craft is "UFO" by sebslom (CC BY 4.0, ☰ → CREDITS), rendered OFFLINE by the bake (three.js in Playwright's Chromium, never on the site) into turntable sprites at the camera's two real view angles — body + the model's own green lights + every port per frame (assets/city/ufo/, 398 KB, fetched only when an abduction is due); ufo-model.js loads + draws them, legends.js#drawUfo picks the model or the hand-drawn saucer (`&ufo=classic`, the stand-in while loading / on a failure); art/ = SOURCE files only (.vercelignore'd, never shipped). Re-bake / swap a model: docs/harbor/passes/the-ufo-bake.md
js/core/harbor-tower.js js/screens/harbor/tower.js js/screens/harbor/crane-model.js assets/city/crane/ art/models/crane/   9e — THE CONSTRUCTION TOWER (PURE: THE TOWER MOVE (Dec 12 — passes/tower-move.md): the far-left `empire` slot's yearly cycle on the real calendar from April 2027 (DESIGNS[0] = the EMPIRE as it stands; every NEW design THE TALLEST IN THE CITY — harbor-layout.js#tallOf puts its tip level with the SPEAKEASY line, clear of its glow — + word windows: lights.js THE TWIN lights wordV's words there too; wordV a normal building with its words all year) — the implosion, the gap, the frame + the crane (BNAME: J-Toastie's 3D model, baked, lazy; &crane=classic), topping out, the dark shell, the grand opening (BNAME: rising June 1 → Sept 1, the opening the first Saturday of October), a design per cycle; the layout keeps L.envelope (the slot at its TALL full height all year — the sun) + L.skyline (the slot as laid — the other sky layers) so nothing breaks; previews &build=<stage>&buildk=&builds=&buildd=, &force=implosion) + its live layer (the crane + beacon, work lights, the implosion + dust, the opening's searchlights) (docs/harbor/passes/9e.md)
js/screens/harbor/scene-fireworks.js                    PERF-B — THE FIRST scene.js CUT (FR5 C1, a pure move): the fireworks' wiring — the night's shows + the previews, the sign joining the show, the crowd's view, the sounds on the clock, the GPU layer's tick; ONE ctx of getters onto scene.js's state (C.L, C.LK, C.cam…); `createSceneFireworks(C)` → { fwx, state, tick, crowd, hold, nightOf, plan, dimK }
js/screens/harbor/scene-legend.js                        SCHED — scene.js cut 2 (a pure move): the legendaries' wiring — a link's legendary waiting for the reveal + the tap, the lazy load, the sounds' warm-up, the drain + the dark city, the veil; one factory over a ctx of getters + SETTERS (the state stays declared in scene.js)
js/screens/harbor/scene-holiday.js                       SCHED — cut 3: the sign's holiday dressing, the holiday sky + props + the parade (lazy, in season), holidayTick (HS / HP / HR / HL set through the ctx)
js/screens/harbor/turns.js                               THE SCHOOL-BOOK FIX — ONE THING AT A TIME: the late pieces one per idle slot (a hub on globalThis)
js/core/handoff.js                                       THE SCHOOL-BOOK FIX — THE HAND-OFF: a game / daily opening is never a city stall (PURE)
js/screens/harbor/scene-weather.js                       SCHED — cut 4: the weather's sources (live / held / the climate), the ice's edges, the snow + rain envs, THE SWAY, weatherTick (WXS / WF stay in scene.js: THE WIND one state)
js/screens/harbor/scene-party.js                         SCHED — cut 5: the promenade lamps' life + the party's wash, the rainbow's target, partyTick + the finale (PT stays in scene.js; FR5's H8 not done — a behaviour change)
js/screens/harbor/scene-perf.js                          SCHED — cut 6: THE TIERING — the session's frame stats, perf(), judge(), the tier steps + their log (the frame loop + the resize stay with the frame)
js/screens/harbor/scene-panel.js                         SCHED — cut 7: THE PREVIEW PANEL's state on this city (realCity, applyRemote, the neon moments) + the everyday events' tick + drawing. scene.js itself: 3807 → 2968 lines; draw() QUARTERED into drawSky / drawCity / drawHarbor / drawWeather (F, t, dt, now) — the locals they share travel in one F a frame
js/screens/harbor/report.js bench.js                     9e — SEND REPORT (&debug=1's button) + THE HANG WATCH (a Blob worker that posts the last snapshot to /api/log when the main thread stops answering ≥ 7 s; scene.js#reportText) → /admin → "Reports from phones" (api/log.js#logReport, phonelog/) · C4c — THE PHONE BENCH (&bench=1: heavy scenes measured, the report on screen + to /admin as BENCH)
js/screens/harbor/crisp.js floods.js                     9c — THE CRISP LAYER (lettering nothing passes in front of — the blade, the date stone, the roof poster — on small overlays at the phone's FULL dpr over the city's 2× canvas, crossfading with the re-bake; crisp.show(c, { id, box, key, draw, alpha })) · THE CENTREPIECE's SHOW LIGHTING (reusable floods for every piece on the compass: a pool, a shadow, the light on its own colours + a rim; dimmed to a fill when it lights itself — core/harbor-centre.js#floodTarget) (docs/harbor/passes/9c.md)
js/screens/harbor/windows.js window-{rooms,figure,paint,holiday}.js   PART 7b — THE SPEAKEASY'S LIFE drawn (C4a split: windows.js the life — the plan per frame, draw(), the passer-by, the taps' hit; window-rooms.js the glass + the 2.5D room box + paintRoom + THE BARBERSHOP AS A ROOM (paintShopRoom, SHOP_ROOM — the bake, the night's lit canvas + the live barber share it); window-figure.js the figure kit + the palettes; window-paint.js the rooms' states, THE LIT BLIND (litBlind), the shop + PAINT[id]; window-holiday.js the holidays' rooms + moments, 11b's home): the figure kit + the cat, each moment's painter (PAINT[id]), the TV glow, the night lamp, the barbershop's day, the mirror door, the taps (docs/harbor/passes/part-7b.md); SP4: LIT PEOPLE in lit rooms (figure(): P.lit + P.marks + litPal — real colours modelled by the room's lamp; core/harbor-moments.js#WINDOW_LOOKS says which scene is lit / a shadow / a silhouette); WIN2: ACT BIG (walkIn — people arrive + leave through the room's depth, never a cut), THE TV ROOM B (the couch facing the window, faces lit from below: lit.below), THE EDGE WINDOWS' MOOD LIGHTS (edgeMood — light + shadow only), THE EYES IN THE HAZE (PAINT.eyes) (docs/harbor/passes/win2.md); WIN3: THE BOSS'S TV ROOM with NO PERSON (tvRoom / tvDark — the unseen set's glow from below the sill, the flicker + the shadow from core/harbor-moments.js#tvLight / tvShadow, the raid's cut, the quiet nights' beds), THE CASH COUNT's close-up with natural hands (PAINT.cash), THE PARTY IN THE WINDOWS (partyRoom — one room at a time, dark silhouettes on the beat; core#windowParty; the pools on the cobbles drawn by scene.js) (docs/harbor/passes/win3.md); 9c: THE WINDOW RULE — every moment enters by its own motion or THE BLIND CYCLE (core/harbor-moments.js#ENTERS_BY_MOTION / blindAt, windows.js#cycleBlind); C4b: THE PEOPLE RULE beside it — nobody appears or vanishes in view on the promenade: after a clear-out (a legendary, a raid) the held-back visits are replanned from their own way in, staggered 8–120 s (core/harbor-witness.js#rejoinVisits), and people.js#guard never draws a visit whose first frame on this device isn't at a way in (a load / a clock jump excepted)
js/screens/harbor/remote.js css/harbor-remote.css         THE PREVIEW PANEL (?city=2): everyone follows city2/live; 9d: the owner opens it from ☰ → ADMIN (the menu's bottom; a dot on ☰ while a preview is on — ui/settings-panel.js#setMenuExtra / setMenuCue), the sheet (JUST ME / EVERYONE ON CITY 2) starts with the pinned NOW bar (TIME, the weather's chips); WIN: PLAY ALL (a sequencer per catalogue + its chip), the sections by use, the off-switches in TOOLS
js/core/harbor-rooms.js harbor-spots.js                  WIN — 2.5D ROOMS (PURE: each room a box in perspective about its vanishing point, a plane at depth t = one uniform scale; windows.js#deepAt / paintBox / lampFall) · THE DRESSING SPOTS (PURE: named places by the BIG pieces only — PROM: the bench, the two trees, the compass, the hydrant, the railing, the corner; no lamppost spots — every holiday fills them with big set pieces + THE RULES; Halloween's big jack-o'-lanterns: core/harbor-holidayprops.js#BIG_PIECES) (docs/harbor/passes/win.md)
js/screens/harbor/{people,folk,bus,hushsign,doors,wands}.js js/core/harbor-people.js js/core/harbor-routines.js js/core/harbor-hush.js js/core/harbor-lamps.js   8P — THE PEOPLE: the planner (PURE: the walkable map, WHO'S OUT WHEN as data, visits planned per seeded block — every phone the same, joined mid-way; the crossing on WALK, the bus's timetable, the lobby line, the roof), the live manager (three depth passes + their sounds), the figures (1920s silhouettes, a stride-locked walk, poses, lit by the scene; preview: tests/integration/folk-preview.html), the 1920s bus; THE HUSH WORD SIGN (plan + neon; WIN: on the corner pier's door plate, the letters stacked — core/harbor-hush.js#wallPlan); THE LAMPS' LIFE (PROM: on the IMPLIED lamps' pools — docs/harbor/passes/part-8p.md, #prom) FP3b: the 2.5-D rig (facing from the heading, the walk + run cycles; C4b: a seated rig facing us — the knees out, the lap), REAL DOORS (doors.js: the swing, the doorway, the spill; C4b: THE DOORMAN opens the side door for each guest — core/harbor-crew.js#doormanAt), THE ROUTINES (harbor-routines.js: the dance circle, the vendor spot's schedule) + the wands (wands.js)
js/core/climate.js harbor-snow.js harbor-snowwork.js harbor-snowman.js js/screens/harbor/{snow,snowfx,winterfolk,snowman}.js   PART 9b — WINTER (docs/harbor/passes/part-9b.md): THE CLIMATE-AWARE FALLBACK (PURE: 48 cities' monthly normals → the weather when the live ask fails; &force=climate), THE SNOWPACK (PURE: the real depth / the model over 30 days → the stages FRESH · OLDER · BANKS · THAW · SPRING; &snow=), the plow + the salt truck (PURE: their passes, run through the back road's own traffic), THE JANUARY SNOWMAN (PURE: built on January's snow days, slumps + melts; &snowman=); snow.js the snow BAKED (the caps on every layer's tops, the plaza + its footpaths + banks, the road, the speakeasy), snowfx.js the falling snow + the awning's slab + the trucks' spray / fan, winterfolk.js the shovellers + the snowball fight + the slip + the snowman's builders, snowman.js his art on the centrepiece rig; the sign's fluffy snow + its melt: glasswx.js
js/core/harbor-loadlog.js tests/integration/load-log.mjs   POLISH 5 — THE LOAD LOG (PURE: every change to the picture from the first frame to 15 s after the reveal, its cause, which ones the eye sees; scene.js writes it, &debug=1 shows it as the folded `load` strip, harbor().loadLog) + the repro (a Safari-like load: bars, throttle, cold / warm; docs/harbor/passes/polish-5.md). The load gate also waits for the fonts, the weather (kept per device: screens/harbor/live-weather.js), the clouds + the extras; the title's rects measured through the screen's entrance transform (title.js#restRect)
js/core/harbor-roofmodes.js                              SP3 — THE ROOF SIGNS' HOURLY MODES (PURE: spell / race / breath per sign per hour, one big move at a time, the restart flicker; neon.js draws them)
js/core/harbor-raid.js harbor-cabs.js js/screens/harbor/raid.js   PART 8b2 — THE RAID (PURE: the schedule after the bootleggers' deliveries + a rare party night, the convoy simulated once, the officer, the front car + its spotlight, the lights' return) + its light (the red + blue wash, the shades, the flashlight, the spotlight's beam + hard circle, drawBeacon) · THE CABS (PURE: the night's calls at the truck stop, drop + pick-up riders, the TAXI lamp lit when free) (docs/harbor/passes/part-8b2.md)
js/core/harbor-holiday.js harbor-holidayfolk.js harbor-holidayprops.js harbor-ghost.js js/screens/harbor/{signdress,dress-halloween,dress-dotd,holidayprops,ghostship,witch}.js   PART 11a-1 — THE HOLIDAYS: THE CALENDAR (PURE: date-driven build-ups, the night, the come-down, the pieces, THE HOLIDAY LIGHT RULES — every holiday piece reads it; ADD A HOLIDAY: docs/harbor/passes/part-11a-1.md), THE SIGN DECORATION SYSTEM (a full-dpr canvas in the logo's wrap) + Halloween's FUTURISTIC web + bio-mechanical spider (SP4: a geometric web of light filaments + a shimmer; a chrome spider whose legs never leave their sectors — tests/spider.test.mjs) + Day of the Dead's sign, the ground's pumpkins / marigolds / papel picado / monarchs, the ghost ship + the witch (+ the bats in birds.js), the holiday people (trick-or-treaters, zombies, the procession — PURE); the window figures' kit + the holiday window scenes are windows.js + core/harbor-moments.js
js/screens/harbor/xmas-prom.js scripts/bake/xmas.mjs xmas-pile.mjs scripts/build-christmas-bows.py   THE CHRISTMAS PROMENADE (the big tree, the presents, the bows, the two trees' lights; core/harbor-holiday.js#xmasProm, core/harbor-xmas.js#xmasEvening)
js/screens/harbor/xmas-wire.js   THE CHRISTMAS WIRING (THE BOOT CLEANUP: the sign's + the promenade's frame-by-frame, lazy with both modules; the held state is scene-holiday.js's)
js/screens/harbor/xmas-sign.js scripts/build-christmas-sign.mjs assets/city/christmas/   THE CHRISTMAS SIGN (the fir bank, the C9 bulbs, the worn hat; the arc: core/harbor-holiday.js#xmasSign)
js/core/harbor-parade.js harbor-xmas.js js/screens/harbor/{giant,harvest,leafbank,parade,chimneys,xlights,treestand}.js   PART 11a-2 — THANKSGIVING + THE PARADE: THE PARADE SYSTEM (PURE + reusable: the route, the units in order, spacing, the pace, the clock — joined mid-way, the traffic hold, the crowd's cheers, the balloons in the real wind; HOW TO ADD A PARADE: docs/harbor/passes/part-11a-2.md) + its balloons / float (parade.js), Halloween's GIANT BITCOIN PUMPKIN (giant.js: ray-marched, baked in slices), the HARVEST DISPLAY + the November spot pieces (harvest.js), the sign's MAPLE LEAVES (leafbank.js — FR7 FIXES C; the HARVEST WREATH retired), CHIMNEY SMOKE (reusable for winter), BLACK FRIDAY + THE FIRST OF CHRISTMAS (harbor-xmas.js PURE: the rush, the crew's strings, the tree stand, the strings' evenings; xlights.js the C9 strings on the speakeasy, treestand.js the tree vendor); the homecoming party night = core/party.js#partyDow
js/core/harbor-workers.js harbor-crew.js harbor-witness.js js/screens/harbor/{gear,workers}.js   PART 8b1 — THE WORKERS' SCHEDULE (the timetable PURE: fixed regulars, windowed shows, never two at once, cause + effect; the crew's itineraries + trucks + traces PURE) + their gear + props + the billboard's sheets + the blade's repaint; THE WITNESSES (a legendary night reshapes the promenade, PURE) (docs/harbor/passes/part-8b1.md)
js/core/harbor-wildlife.js js/screens/harbor/{wildlife,fauna}.js   PART 8b1 — THE WILDLIFE (the plan PURE; the live manager; the art) (docs/harbor/passes/part-8b1.md#group-2)
js/screens/harbor/snowfx.js                    9b + ATM-B + ATM-C — THE FALLING SNOW: three depths drawn where they are; ATM-C's ONE SOFT-FLAKE FIX — baked soft sprites (flakeArt: 4 shapes × 3 softnesses × the colour, a blizzard smear at 3 slants a side), the near layer ADDED, heavy snow denser + mostly small, the fill on a fresh load; the trees' soft clumps, the ground streamers + drifts
js/screens/harbor/fogdepth.js                  ATM-B — FOG AS DEPTH: the veils by depth (far gone · middle ghostly · the harbor softened · the stage clear), the lights' halos (signs, the NEON logo, the speakeasy's windows, the implied lamps' glow), the banks drifting on WF over the road + the promenade; MIST vs DENSE (fogLook); also the SNOW's white veil + THE BLIZZARD's whiteout
js/screens/harbor/stormdeck.js                 ATM-B — THE STORM DECK: the low heavy base + the cumulonimbus towers (one baked tile), rolling in on the wind, lit from inside by each strike (lightning.js#flashInfo)
js/screens/harbor/icefx.js                     ATM-B — FREEZING RAIN = ICE: the icicles + the glaze on the edges scene.js#iceEdgesNow lists (the speakeasy's ledges, the blade + the roof signs, the railing, the benches), the promenade's ice sheen; ATM-C: CHUNKY icicles on the nearest (`big`) edges drawn first, the glassy glaze + its sliding glints, the ice-sheet mirror streaks, FROSTED PANES (iceEdgesNow().panes), the colder grade
ATM-D's touch-points: screens/harbor/sun.js#lightSun (the low sun painted as a glowing light) · rainfx.js (the storm's fine dark drops, s.logo) · lightning.js#thunderDelay(km, close) + the close strike on scene.js#nearRoof · wetground.js#puddlesOf / puddleShape (the clustered puddles, the trunk cut-out, o.ice) · snowfx.js#ground (the ribbons, s.bld) · skybeams.js (crisp = (1 − vol)²) · fogdepth.js#veil (the fade-in top) · air.js#lookAt (the clear line) · cabstand.js + vehicles.js#drawFarDoorTop (the curb side) · screens/title.js#O_ALT (the pumpkin)
js/core/harbor-fireworks.js js/screens/harbor/fireworks.js   PART 10 — THE FIREWORKS: the PURE planner (every night's shows — fireworksNight; the scripted show format — scriptShow; the shells, colours + three layers; the weather; syncToBeat — the party song's grid) + the GPU engine (a WebGL2 layer inside the scene box right after the city's canvas, BEHIND the lit sign: closed-form sparks on the GPU, the comets, blooms, the city's wash, lit smoke on the wind, the reflections; the tier table's fw* rows) — passes/part-10.md
PART 10's touch-points: scene.js (fwNightOf / fwForced / fwPlan + fwLineAt + fwGridAt / fwCrowd / fwTick / fwHooks — the sounds / fwSignJoins) · core/harbor-witness.js (the `fireworks` kind) · core/harbor-streetparty.js#watchShows · people.js (fwShows / fireworks / blocked passed on) · title.js#applySignFlash · ui/canvas-safe.js#glCtx · bench.js (fw-party / fw-week / fw-snow) · title-perf (p10-party / p10-week / p10-snow) · harbor-e2e show.mjs G('fireworks')
js/core/harbor-wind.js                         ATM-A — THE WIND AS ONE SYSTEM (PURE: speed, side, level, lean, the gust waves rolling from upwind; scene.js#WF once a frame → the crowns' springs + their cut-out (scene.js#swayPlan / swayLayer), the rain's slant + gust sheets, the snow, the leaves, the people's lean (folk.js#setFolkWind), the water's floor + swell + cat's paws, the wind's sounds (sounds.js THE WIND))
js/core/harbor-weather.js js/screens/harbor/{rainfx,lightning,waterfog,wetground,glasswx}.js   PART 9a — THE WEATHER: ONE city state from the live / forced answer + its soft transitions (PURE); the Harbor's rain (lit by the tubes + lamps), the capped lightning, the fog on the water, the wet promenade (puddles drying, the lamps' wet streaks, the drips, the wet glass), the weather on the NEON tubes + the dock's / corner buttons' glass (beads, drips, glaze, icicles, frost — small overlay canvases at z 72) (docs/harbor/passes/part-9a.md)
js/screens/harbor/{clouds,dayfx}.js                      THE CLOUDS (DT2: per-pixel shaded volumes baked once + re-lit in time slices; Part 9 plugs in: KINDS + set(); preview: tests/integration/clouds-preview.html) · the day's motion (flags in the real wind, sun glints on glass)
js/screens/harbor/{trees,props,props-light,props-garden,props-test,roadlight,street,motorcar,sounds,centre,still,cabstand}.js js/core/harbor-centre.js js/core/harbor-promenade.js js/core/harbor-trees.js js/core/harbor-light.js   PART 8a — THE PROMENADE: the plan (bands, sizes, the layout, the season, the implied road's passes, the zones), the trees' plan (pure) + their art in four seasons + the falling leaves, the bench / cart / planters / the brick INLAY + the mailbox, PF's centrepiece EVENT RIG (harbor-centre.js pure + centre.js: `harbor().centrepiece.set()` for the holidays), the implied road's light, FP2's street under the dock + the 1928 sedan crossing it at rest, the city sounds' wiring; FP3a: THE LIGHT on the promenade in ONE pure module (harbor-light.js: the pools, a face's lamp, the trees', the road's, the sun's shadow; PROM — NO LAMPPOSTS: the IMPLIED LAMPS below the screen behind the viewer — impliedAt, the shadows up the screen: castShadow), C4b's LAYOUT (the compass left of the crossing, the water bench at the crabapple, the maple + the cab stand at the right edge, the cart in the middle from below the dock; THE CAB STAND's own lamp off-screen right — core/harbor-light.js#cabLamp; docs/harbor/passes/c4b.md), PROM's THE STILL PIECES SHARP (still.js: the two benches live + on full-dpr crisp overlays that re-draw whoever stands in front) + THE CAB STAND's taxi on the front street while the dock rests (cabstand.js; the waiters: core/harbor-cabs.js#standEvents), props.js split (the light model + frame / the dormant urn + mailbox / the lazily loaded test obelisk) (docs/harbor/passes/part-8a.md, #fp2, PF, FP3a)
js/screens/harbor/{vehicles,fogbeam}.js js/core/harbor-traffic.js   POLISH 4: THE VEHICLE KIT (seven 1920s–30s models, both roads, 8b's police car + trucks are new MODELS), the back road's pure traffic, the beams in fog as one volumetric body (previews: tests/integration/{vehicles,jets}-preview.html); THE BLACKOUT is core/harbor-legend.js#blackAt + scene.js's dark city (docs/harbor/passes/polish-4.md)
js/core/city-sounds.js city-sounds-files.js js/audio/city-sound.js scripts/add-city-sfx.py audio/city/   THE CITY SOUNDS: the slots (pure — 134, 116 filled), the generated takes, the player, the import command, the recordings + CREDITS (docs/audio.md#the-city-sounds)
js/screens/harbor/{skybeams,strings}.js                   NEON PASS 4: the party's SKY BEAMS (reusable: holidays, the tribute), the CAFÉ-LIGHT CANOPY on the speakeasy's roof (SP2: big Edison bulbs on swags between set-back posts; reusable schemes for Parts 8 + 11)
js/core/harbor-dance.js                                  SP5 — THE DANCE CLOCK (PURE: every dancer's beat — the song's grid with every change of phase / tempo BLENDED, the energy winding down at a song's end, idle in the gap, the pick-up; the window party + the promenade's circle read it; tests/harbor-dance.test.mjs)
js/core/harbor-beat.js  js/ui/canvas-safe.js              THE BEAT (PURE: the song's grid from the song's clock minus ONE lead, every beat punching, the kicks only calibrating the lead — docs/audio.md#the-beat-sync-pass; audio/beat.js hears them) · Safari-safe canvas helpers (blurWorks, blit, ctx2d, safeCtx — every Harbor context; 9f: cssWidth(canvas) — a canvas's CSS width with no layout read, for overlays placed per frame; the Harbor's floor is iOS 16, the rest of the app parses on older iOS: no top-level await, tests/safari-floor.test.mjs)
js/core/party-deck.js js/audio/party-music.js            NIGHT-C — THE PARTY SONG IN SYNC (PURE: the PARTY deck as one seeded timeline from an anchor — the night's 8 pm, the force, the epoch; the player on the server clock + this phone's own player on the same song — docs/audio.md#the-party-song-in-sync)
js/audio/party-music.js#stationOf                       SKY-B — MUSIC AS RADIO STATIONS (every City 2.0 mood deck on the server clock — a station each; the party night keeps its 8 pm timeline; &force=no-stations)
js/core/harbor-heli.js                                   NIGHT-C — THE HELICOPTER (PURE: the patrol's timetable, the legend's window, the break flight, the beam's on-beat sweep + colour; drawn by screens/harbor/air.js — breakFly / breakDraw)
js/core/harbor-blackbird.js js/screens/harbor/blackbird.js   SKY-A — THE BLACKBIRD (PURE: one flyby — the tell, the cone + ring, the late double boom — + its triggers: every TR-3B chase, the solo sightings, the watcher's reward; drawn on its own full-dpr overlay above the sign, ONE ART SWITCH drawn | model)
js/core/harbor-boxer.js js/screens/harbor/boxer.js       SKY-B — THE SHADOWBOXER (PURE: his nights — Mon / Wed / Fri 7 → 11, Friday's wrap-up or stay — the sets + seeded rounds, the bag + the bulb's swing, his sound cues; drawn by boxer.js in the upper middle window: the bulb, the amber wall, the bag, his profile silhouette + the shadows; windows.js wires his blind)
js/screens/harbor/f22-model.js scripts/bake/f22.mjs        SKY-A — THE F-22 MODEL (NLM's CC BY Raptor baked: 4 banks × day / golden / night → assets/city/f22/; every F-22 flies it, &f22=drawn = the A/B)
js/core/harbor-mothman.js js/screens/harbor/mothman.js    MODELS — THE MOTHMAN (PURE: his nights ~twice a month, 2 → 5 am, never a legendary's night; the needle's stutter + the swap) + the view (two baked models on his own overlay, the red eyes in code, the glide); scripts/bake/mothman.mjs → assets/city/mothman/
scripts/bake/sr71.mjs scripts/bake/heli.mjs              MODELS — THE SR-71 (assets/city/sr71/: the Blackbird's art switch, the default) + THE PATROL HELICOPTER (assets/city/heli/: 24 headings × day / night; air.js#drawModel draws it, the rotors + lights live)
js/screens/harbor/legends.js#triOverlay  scene.js#triWorldLight / cityCut   SKY-A — THE TR-3B AT FULL RES (its own 3× overlay, the skyline cut out of it, tier 2) + ITS LIGHTS LIGHT THE WORLD (the drained rooftops + the harbor)
js/screens/harbor/galesea.js                           WSP — THE GALE's SEA (galeK(WF): 0 below "windy", 1 at a gale): the harbor darker, the swell downwind, whitecaps that break + fade, spray off the breakwater + the pier in the gusts (`&force=no-gale-sea` A/B)
js/screens/harbor/tree-model.js scripts/bake/tree.mjs scripts/gltf-to-glb.mjs   WSP — THE CORNER TREE AS A BAKED MODEL (a PREVIEW, off: `&tree=model | dead` + two panel rows; assets/city/tree/, art/models/tree/README.txt) — the drawn maple stays the default
js/screens/harbor/clouds.js#moonBehind / fadeMix          WSP — the moon behind thick clouds (the block, the glow through, the silver edge; `&force=moon-cloud`) + the clouds' true crossfade (CLOUD_FADE_MS)
js/screens/harbor/balloons.js#layerClear / squeezeBand / btcMarkPolys   WSP — one continuous depth (a layer changes only where nothing shows it), the sign's band squeezed for the near ones, the real ₿ projected onto the sphere; THE SKULL in fabric()
js/core/harbor-scenes.js                                 WINDOWS — THE WINDOW SCENES ON THE CITY TIMETABLE (PURE): scenesTonight (the fixed rows + the rotating bookie), sceneAt (the shade up → the walk-in → the work → the exit ending with HIS pull), scenePreview (&force=scene-<id> + &min=N|end), AFTER HOURS — shadesNight (the lights out one at a time 2–4 am, the scene rooms + the edge windows), shadeLevel, roomColour (each shade's glow), edgeShadePlan / edgeShadeAt (the edge windows' eased pulls), sceneFreeFrom (the window party after the scenes), sceneClashes
js/core/harbor-showcase.js                               SCHED — THE SHOWCASE (PURE): the dial (setShowcase / showcaseLevel), primeWeight, legendsTonight (the legendaries on their own dial — the pool = the rows with knobs.pool), legendWindows, mediumDay (the medium tier: a plane pass, a helicopter pass)
js/core/harbor-billboard.js                              SCHED — THE BILLBOARD's HINTS (PURE): the billboard.* queue → hintsAt / hintAt (FIREWORKS / TONIGHT 9:30, the party days, LOOK UP / ANY MINUTE, the Sunday postcard); signs.js#hintPoster draws them
js/vault/dress.js beat-sync.js · js/fx/dev-switch.js dev-source.js speak-front.js · api/_lib/members.js · js/core/dev-cards.js member.js   THE VAULT 2B — CUSTOMIZE (was DRESS YOUR CARD), ON THE BEAT's clock, THE TWO DEV CARDS, the city's real speakeasy for a card, MEMBER NUMBERS (docs/vault.md "THE VAULT 2B")
js/vault/gems.js · js/fx/fire.js · js/progress/trophies.js · 404.html   THE VAULT 2C — THE TIER GEMS + THE DEV GEM, REAL FIRE, ACHIEVEMENTS AS TROPHIES, THE WRONG DOOR (docs/vault.md "THE VAULT 2C", docs/title.md)
js/core/room-show.js · js/screens/room-banner.js · js/games/cartridge.js · js/ui/layers.js · people.js#planIn / planOut / roomDoor · scene.js#roomBanner   LOBBY 2.0 B — THE GAME START (meta/go: the sign's power-down, the game's logo, the file-in, the push), THE WALK BACK OUT + THE WINNER's BANNER PLANE + THE NIGHT's CHAMPION (meta/back), THE REMATCH VOTE (rv/), THE CARTRIDGE PLUG, ONE SHEET STACK (docs/harbor/passes/lobby-2b.md, docs/cartridge.md)
js/core/harbor-room.js room-lines.js room-seed.js · js/screens/room-city.js room-dock.js room-guests.js game-options.js · people.js#room / roomBoxes / drawRing · folk.js (the 'lie' pose) · audio/lobby-sfx.js   LOBBY 2.0 A — THE ROOM IN THE CITY: the slots (two lines of 4) + who stands where (PURE), each guest's own look seed — two room-mates never dressed alike (room-seed.js, THE CONFIRM Dec 17), the roster → the people (walk in, lie down, wave off — their own clock), the tags over the heads (DOM, transform only), the room dock, the guest list, the lobby sounds (docs/harbor/passes/lobby-2a.md)
js/fx/deco.js · js/profile/sheets.js keypop.js · js/core/keypop.js   LOBBY 2.0 A — CENTURY's deco sunburst, the profile's pop-ups (a stack, one step at a time), THE SAVE-YOUR-KEY POP-UP
js/fx/  js/vault/  css/vault.css  lab.html                  THE VAULT 1A — THE EFFECT LIBRARY (one shared renderer + the effects; the city may use it too, obeying THE WIND / THE LIGHT / the timetable / the budgets) + the strips + THE CARD LAB — docs/vault.md
js/core/harbor-daychart.js                               SCHED — THE DAY CHART (PURE): dayChart (a day from the planners), yearView, quietWindows (the 30-second rule); drawn by js/daychart/daychart.js on /daychart + /admin
core/harbor-layout.js#DESK  css/title.css (.nd-scene::after, the wide + landscape-short queries)  css/components.css (the mouse block)  scene.js#pinResize + #hover  title.js#onHover  core/harbor-tiers.js#budgetDpr  tests/integration/harbor-e2e/desktop.mjs   DESKTOP — THE DESKTOP CAMERA (a wide screen re-framed: 1.4× closer, the eye at 8, the near edge z 50, composed ≤ 2.2 : 1 + a soft fade beyond, the sign 1.25×), the mouse (a pointer + a glow on the clickables, the city's hover ring), THE RESIZE (the held frame + one re-fit, a DPR move), THE PIXEL BUDGET (sceneMp), a phone sideways (the sign smaller, the dock 0.8); e2e-harbor `desktop` (docs/harbor/passes/desktop.md)
js/core/harbor-juggler.js js/screens/harbor/juggler.js   WINDOWS — THE JUGGLER (the bottom right, 6:30–9:30 pm): the 3-hour seeded plan (cascade · half-shower · fast · under the leg · the high throw · the spin · pauses · drops + the fetch · rests), the balls' exact flights + the hands' scoop (ballsAt / trickAt), his drop sounds (jugglerSceneCues → juggler-drop / juggler-thud); the amber lamp at the arcs' apex, the glossy red + cream balls, neon on the beat on party nights
js/core/harbor-crate.js js/screens/harbor/crate.js       WINDOWS — THE CRATE GUY (the bottom right, 9:45 pm–midnight): the carries (the pile growing in three columns to head height), the crowbar + the bottle against the bulb, wipe, listen, lean, count, a swig; the swinging bare bulb (bulbAt: bumped by every crate set down) + the swaying shadows; the clink (crates-clink); the cigarette on his pile
js/core/harbor-charleston.js js/screens/harbor/charleston.js  WINDOWS — THE CHARLESTON (the bottom middle, 7–10 pm): the rehearsal on a ~200-bpm count (the basic, kicks, crossing knees, swinging arms, a breather, the strap, the combination missed + nailed, the chair); the rosy fringed lamp, the phonograph; she is LIT — the teal fringe dress's three tiers swinging
js/core/harbor-bookie.js js/screens/harbor/bookie.js     WINDOWS — THE BOOKIE (rotating: the bottom middle / the top middle / the bottom right, seeded): writing, counting, the candlestick phone, pacing with the receiver, the cigar + its smoke in the beam, the RARE bad call (&force=bookie-slam); the green-shaded lamp clicked on = his entrance
js/screens/harbor/scene-kit.js                            WINDOWS — the scenes' figure kit: one bold silhouette (front / profile, a flat cap / fedora), stand / walk / crouch / sit / mix, ik, rimmed (the room's light as a rim), pullAtGlass (every exit's shade pull at the glass), glowAt
js/core/harbor-moments.js#parkedNight                    NIGHT-C — THE QUIET BUILDING (the parked rooms' lit mix + their lamps out one by one; windows.js parks them; the live rooms at 3×: speakeasy.js#drawWindow)
scripts/bake/blackhelo.mjs assets/city/blackhelo/ air.js#blackPlan (mode 'black')   FRIENDS C — THE BLACK HELICOPTER: the patrol's CC0 model baked ALL BLACK + a cold rim (24 headings since CITY FIXES — an exact cross-fade + an eased heading, the main rotor's 6 motion-blurred spin frames — loaded while it flies, dropped after); the medium tier's night pass (medium.heli — knobs.black), a radio jack + &force=blackhelo; its lights (nav red / green, the double strobe, the beacon, their reflections), the searchlight's sweep + glint; the synthesized rotor thump (audio/city/rotor-thump.mp3)
skyfx.js#showOver jets.js#band                            FRIENDS C — THE SKY UNDER WEATHER: the show (flyby, air show, missing man) drawn after the clouds, the storm deck + the far fog veil, the clouds thinned under its band; skytyped words there in fog
js/games/preload.js preload-graph.js scripts/build-preload-graph.mjs   FRIENDS C — THE SLOW-3G START: a cartridge's whole module graph on the wire at once (modulepreload), the lobby wires the playable ones 4 s in
js/ui/tapwatch.js                                         CITY FIXES — THE TAP WATCH (always on: a lost first tap → /api/log kind 'lost' → /admin LOST TAP) + THE RESCUE + afterTap (the shared layer's "never re-render under a finger"); scene.js#setTapContext
js/core/harbor-holdem.js js/screens/harbor/holdem-art.js holdem-glyphs.js scripts/build-holdem-art.mjs   CITY FIXES — THE HOLD'EM BILLBOARD: the base poster's state (the timetable's billboard.holdem default — NOW OPEN from its `open` day since HOLD'EM IN THE CITY, `barOn` — + the owner's /admin switch via the cached feed + &force=billboard-holdem), the billposter's skip, the poster painted in code from path lettering (GENERATED)
tests/integration/kit/corner-probe.mjs                   HOLD'EM IN THE CITY — B2: every corner button's REAL hit area (elementFromPoint through its centre) — the harbor `tapfit` group
core/harbor-layout.js#BILLBOARD_SCALE                     CITY FIXES — the roof board ~15 % bigger (anchored bottom-right; signs.js#buildBillboard keeps the frame on the roof — neon.js#roofX0Of)
```

## THE PASS LOGS — INDEX (C4d, Oct 29 2026: each pass's log moved to its own file in `docs/harbor/passes/`)

This file keeps the bible (the vision, the owner's decisions, the flag, the architecture, the camera + layout numbers, lanes + events, the
performance rules, the stubs) and the preview panel's reference. What each pass built, its decisions, measurements, known issues and
handoff live in its own file below (newest last). A link to a pass: `docs/harbor/passes/<file>` (`scripts/check-doc-links.mjs` checks every one).

| pass | date | file | what it built |
| --- | --- | --- | --- |
| Part 1 progress / handoff |  | [passes/part-1-progress-handoff.md](harbor/passes/part-1-progress-handoff.md) | Part 1 progress / handoff |
| Part 15 | Oct 21 | [passes/part-15.md](harbor/passes/part-15.md) | foundation fixes |
| Part 2 | Oct 21 | [passes/part-2.md](harbor/passes/part-2.md) | THE SKYLINE |
| Part 3 | Oct 21 | [passes/part-3.md](harbor/passes/part-3.md) | NEON + SIGNS + BILLBOARDS + BUILDING NEON + THE NEON LOGO |
| Part 4 | Oct 21 | [passes/part-4.md](harbor/passes/part-4.md) | THE WATER (+ Part 3 touch-ups) |
| Cleanup pass 1 | Oct 21 | [passes/cleanup-pass-1.md](harbor/passes/cleanup-pass-1.md) | Cleanup pass 1 (after Parts 1–4) |
| Part 5 | Oct 21 | [passes/part-5.md](harbor/passes/part-5.md) | THE HARBOR'S HERO PIECES |
| Part 6a | Oct 21 | [passes/part-6a.md](harbor/passes/part-6a.md) | THE EVERYDAY SKY |
| NEON PASS 2 | Oct 21 | [passes/neon-pass-2.md](harbor/passes/neon-pass-2.md) | NEON PASS 2 |
| NEON PASS 3 | Oct 22 | [passes/neon-pass-3.md](harbor/passes/neon-pass-3.md) | THE WOW PASS |
| NEON PASS 4 | Oct 22 | [passes/neon-pass-4.md](harbor/passes/neon-pass-4.md) | THE NEON IN MOTION |
| NEON PASS 5 | Oct 22 | [passes/neon-pass-5.md](harbor/passes/neon-pass-5.md) | SAFARI, THE REAL BEAT + THE PARTY POLISHED |
| NEON PASS 6 | Oct 22 | [passes/neon-pass-6.md](harbor/passes/neon-pass-6.md) | NIGHT TOUCH-UPS |
| THE DAY PASS | Oct 22 | [passes/the-day-pass.md](harbor/passes/the-day-pass.md) | THE DAY PASS |
| CLEANUP C15 | Oct 22 | [passes/cleanup-c15.md](harbor/passes/cleanup-c15.md) | CLEANUP + SPEED |
| DT1 | Oct 23 | [passes/dt1.md](harbor/passes/dt1.md) | THE LIGHTS + SIGNS PASS |
| DT2 | Oct 23 | [passes/dt2.md](harbor/passes/dt2.md) | THE DAY LOOK |
| SP | Oct 23 | [passes/sp.md](harbor/passes/sp.md) | SKY POLISH |
| M | Oct 23 | [passes/m.md](harbor/passes/m.md) | CITY 2.0 MUSIC |
| M2 | Oct 23 | [passes/m2.md](harbor/passes/m2.md) | MUSIC FIXES + DAY BUILDINGS |
| M3 | Oct 23 | [passes/m3.md](harbor/passes/m3.md) | FIX PASS |
| PART 7a | Oct 23 | [passes/part-7a.md](harbor/passes/part-7a.md) | THE SPEAKEASY'S LOOK (+ the layout, the first tap, the beat after returning, near brick + the lighthouse) |
| PART 8a | Oct 23 | [passes/part-8a.md](harbor/passes/part-8a.md) | THE PROMENADE'S LOOK (+ the 7a follow-ups, the sound slots) |
| FP | Oct 23 | [passes/fp.md](harbor/passes/fp.md) | FOREGROUND POLISH |
| FP2 | Oct 24 | [passes/fp2.md](harbor/passes/fp2.md) | FOREGROUND POLISH 2 |
| PF | Oct 24 | [passes/pf.md](harbor/passes/pf.md) | PROMENADE FINAL TOUCHES |
| BS | Oct 24 | [passes/bs.md](harbor/passes/bs.md) | THE BEAT-SYNC PASS |
| PART 7b | Oct 24 | [passes/part-7b.md](harbor/passes/part-7b.md) | THE SPEAKEASY'S LIFE |
| SP2 | Oct 24 | [passes/sp2.md](harbor/passes/sp2.md) | SPEAKEASY POLISH |
| PART 8P | Oct 24 | [passes/part-8p.md](harbor/passes/part-8p.md) | THE PEOPLE (the promenade + the rooftop) + THE SPEAKEASY POLISH CARRY-OVER |
| FP3a | Oct 24 | [passes/fp3a.md](harbor/passes/fp3a.md) | FOREGROUND POLISH 3a: THE FIXES EVERYONE SEES + THE CLEANUP + THE PEOPLE'S COLOURS |
| FP3b | Oct 24 | [passes/fp3b.md](harbor/passes/fp3b.md) | FOREGROUND POLISH 3b: THE PEOPLE WALK RIGHT + REAL DOORS + THE DANCE CIRCLE + THE FACADE |
| PART 6b | Oct 24 | [passes/part-6b.md](harbor/passes/part-6b.md) | THE SPECIAL SKY |
| POLISH 4 | Oct 25 | [passes/polish-4.md](harbor/passes/polish-4.md) | THE OWNER'S FP3b + 6b REVIEWS: THE SKY + THE FOREGROUND |
| PART 8b1 | Oct 25 | [passes/part-8b1.md](harbor/passes/part-8b1.md) | THE LIFE, PART 1 |
| PART 8b2 | Oct 25 | [passes/part-8b2.md](harbor/passes/part-8b2.md) | THE LIFE, PART 2 |
| THE TR-3B's MUSIC, THE F-22, NO TRAFFIC | Oct 25 | [passes/the-tr-3bs-music-the-f-22-no-traffic.md](harbor/passes/the-tr-3bs-music-the-f-22-no-traffic.md) | THE TR-3B's MUSIC, THE F-22, NO TRAFFIC |
| C2 | Oct 25 | [passes/c2.md](harbor/passes/c2.md) | CLEANUP 2 + THE OWNER'S REVIEW FIXES |
| PEO | Oct 25 | [passes/peo.md](harbor/passes/peo.md) | THE PEOPLE'S MOTION |
| POLISH 5 | Oct 25 | [passes/polish-5.md](harbor/passes/polish-5.md) | THE LOAD, THE SPEAKEASY'S GLASS, THE COLOURS, THE HYDRANT, THE SKY'S MESSAGES |
| PART 9a | Oct 25 | [passes/part-9a.md](harbor/passes/part-9a.md) | THE WEATHER + THE POLISH 5 REVIEW FIXES |
| SP3 | Oct 26 | [passes/sp3.md](harbor/passes/sp3.md) | THE SPEAKEASY + CRISP NEON |
| PART 11a-1 | Oct 26 | [passes/part-11a-1.md](harbor/passes/part-11a-1.md) | HALLOWEEN + DAY OF THE DEAD (+ the shared holiday system + the window figures) |
| SP4 | Oct 26 | [passes/sp4.md](harbor/passes/sp4.md) | THE SPIDER + WEB REDONE, THE WINDOW PEOPLE LIT, THE WEATHER SOURCE FIXED FOR GOOD |
| WIN | Oct 26 | [passes/win.md](harbor/passes/win.md) | THE WINDOWS PASS: 2.5D ROOMS, THE TV ROOM REBUILT, THE CASH COUNT, THE HUSH WORD ON THE WALL, THE WINDOW BUGS, PLAY ALL + A TIDY PANEL |
| WIN2 | Oct 26 | [passes/win2.md](harbor/passes/win2.md) | THE SPIDERS' TRIP + NERVES, THE WINDOWS THAT READ AS-IS, THE EDGE WINDOWS' MOODS, THE EYES IN THE HAZE, PLAY ALL ON ITS OWN CLOCK, THE QUALITY STEP, T… |
| WIN3 | Oct 26 | [passes/win3.md](harbor/passes/win3.md) | THE SPIDERS RIGHT FOR HALLOWEEN, THE PANEL'S SCENE BUTTONS, THE BOSS'S TV ROOM, THE CASH COUNT, THE PARTY IN THE WINDOWS |
| Review findings |  | [passes/review-findings.md](harbor/passes/review-findings.md) | Review findings (Part 1) |
| SP5 | Oct 26 | [passes/sp5.md](harbor/passes/sp5.md) | THE SPEAKEASY FOLLOW-UPS: THE SPIDERS, THE BOSS'S ROOM, THE WINDOWS, THE PARTY, THE PROMENADE DANCE, THE BLADE'S WEEKLY LOOK, CLEAR ALL = THE REAL CIT… |
| PART 11a-2 | Oct 26–27 | [passes/part-11a-2.md](harbor/passes/part-11a-2.md) | THANKSGIVING + THE PARADE (+ HALLOWEEN's LAST TOUCHES, THE BOSS's TWEAKS, THE UFO REDESIGNED, THE WITCH SMOOTH, BLACK FRIDAY) |
| SP6 | Oct 27 | [passes/sp6.md](harbor/passes/sp6.md) | THE FIXES BEFORE WINTER: THE CLOUD MINUTES, THE BLUE TV WINDOW, THE BOSS's PARTY WINDOW, THE UFO's BEAM + SPOT, CREDITS, THE THREE ROOF MODES, THE VEH… |
| PART 9b | Oct 27 | [passes/part-9b.md](harbor/passes/part-9b.md) | WINTER: THE CLIMATE FALLBACK, THE SNOWPACK, THE WINTER WORK + PLAY, SNOW ON THE NEON, THE JANUARY SNOWMAN |
| THE UFO BAKE | Oct 27 | [passes/the-ufo-bake.md](harbor/passes/the-ufo-bake.md) | the abduction's craft from a real 3D model |
| 9c | Oct 27 | [passes/9c.md](harbor/passes/9c.md) | THE FIXES BEFORE THE TOWER: WINTER MADE TO READ, THE CRISP LAYER, THE CENTREPIECE FLOODS, THE SIGN'S SNOW IN THE BLACKOUT, THE BOSS's CREAM BLIND, THE… |
| 9d | Oct 27 | [passes/9d.md](harbor/passes/9d.md) | THE FIXES II: THE TR-3B + SNOW + PARTY LINK, THE DOORS (THE SNAP, REAL LIGHT, THE FLAT GIANT), THE SIGN's SNOW LIT NATURALLY, THE FROST PANE ONLY, THE… |
| 9e | Oct 28 | [passes/9e.md](harbor/passes/9e.md) | THE FIXES III + THE CITY LIFE + THE CONSTRUCTION TOWER + THE SAX |
| 9f | Oct 28 | [passes/9f.md](harbor/passes/9f.md) | THE FIXES IV: LOAD WEATHER, THE TAPE ON THE DRAIN, THE PAPER OUT, THE JOGGERS, THE REAL TOWER IMPLODES, THE SITE AT NIGHT |
| BNAME | Oct 28 | [passes/bname.md](harbor/passes/bname.md) | THE CRANE FROM A REAL 3D MODEL + THE TOWER'S SHORTER CYCLE + ONE BAKE TOOL |
| 9g | Oct 28 | [passes/9g.md](harbor/passes/9g.md) | THE FIXES V + THE UFO's SOUND |
| PROM | Oct 28 | [passes/prom.md](harbor/passes/prom.md) | THE PROMENADE, FINAL + the 9g follow-ups |
| C4a | Oct 28 | [passes/c4a.md](harbor/passes/c4a.md) | THE SHOPFRONT + THE GROUND |
| C4b | Oct 28–29 | [passes/c4b.md](harbor/passes/c4b.md) | THE PEOPLE + THE LAYOUT |
| C4c | Oct 29 | [passes/c4c.md](harbor/passes/c4c.md) | THE OWNER'S BUGS + THE MEASURING TOOLS |
| C4d | Oct 29 | [passes/c4d.md](harbor/passes/c4d.md) | THE CODE, THE TESTS, THE DOCS + the bus's dwell, the forced dog walk, the harvest model's load told |
| HOTFIX | Oct 29 | [passes/hotfix-oct29.md](harbor/passes/hotfix-oct29.md) | THE FORCED BUS AT 5 FPS (the plan cache) + THE BASELINE GUARD, the harvest model's readout row + iOS fallbacks, THE DOG's TURN |
| NIGHT-A | Oct 29 | [passes/night-a.md](harbor/passes/night-a.md) | THE NIGHT LIGHT (`&light=new\|old`: one warm wash, an even base, no pools; THE BRIGHTNESS LADDER), JOIN = HOST at night + the corner rings, the harvest model re-baked in the city's light + golden hour, the bad time zone, the panel's party song, stored forces vs links, the strips scroll on iOS, the trees' night shadow, the boss's window by day |
| NIGHT-A2 | Oct 29 | [passes/night-a2.md](harbor/passes/night-a2.md) | THE WEEKEND FIXES: the new night light the DEFAULT, the mirror door silent, the trees' night shadow darker + soft, the boss's blind fully down by day, THE STANDING PROPS ARE SOLID (aroundSolids), THE BEAT (a trusted grid always punches; the saved lead per output, never clamped / never after a return; THE KICK TABLE; party3's grid fixed), Saturday's speed (no leak; the party's canvas churn 24 → 3 a second), the cloud's IndexedDB check, + the EVENING song c2-80s-retro-synthwave |
| NIGHT-B | Oct 29 | [passes/night-b.md](harbor/passes/night-b.md) | THE STREET PARTY: the tidy-up (e2e-harbor split per cloud job, docs/harbor/decisions.md, CLAUDE.md trimmed), THE SOLIDS (core/harbor-solids.js — the cart, the benches, the trunks, the poles, every holiday piece), THE CITY TIMETABLE (core/harbor-schedule.js) + THE TIER TABLE (core/harbor-tiers.js), the party crowd all night in pockets + THE DANCE BREAKS (the conga, the bounce, wands up, swing pairs, a mix) on the party's own song clock + THE BIG CONGA + the street spill + the bench dancers (core/harbor-streetparty.js), the crowd's sounds, THE STAGE LIGHT + the party dim behind `&stage=` |
| SKY-A | Oct 30 | [passes/sky-a.md](harbor/passes/sky-a.md) | THE HELICOPTER, THE F-22s, THE BLACKBIRD, THE TR-3B: the dance-break helicopter low over the water (clear of every sign), drifting + turning, its beam diffused + pre-baked; the canvas leak fixed (949 → ~600); the patrol's original circuit ×2, every ~30 min at night; no own-player start on a synced night; the F-22 model everywhere (a vic + a unison bank); THE BLACKBIRD (drawn, one art switch; the chase, solo sightings, the watcher's reward; the late double boom); the TR-3B at full res + its lights lighting the world; the legends' registry |
| SKY-B | Oct 30 | [passes/sky-b.md](harbor/passes/sky-b.md) | THE PARTY's SPEED (the phone bench tells the truth: a fresh page per scene, the cool-down, the frame side, the PROFILE; the vignette a page layer; the break helicopter OFF; the canvas climb), THE PATROL's CIRCLE (closer, behind the towers, stops that look) + THE BLACKBIRD's fixes (the crackle heard, the cone centre stage + lingering, a longer body), THE SHADOWBOXER (his nights, his room, his sounds' slots), MUSIC AS RADIO STATIONS (every mood on the server clock) |
| ATM-B | Oct 31 | [passes/atm-b.md](harbor/passes/atm-b.md) | THE PANEL PARTY ON race (the hand-off carried over a station change) + COATS + SCARVES streaming, FOG AS DEPTH (veils by depth, the lights' halos, drifting banks; mist vs dense), THE STORM (the storm deck lit from inside; intra-cloud / far / close strikes — thick forks onto a crown, the water or THE NEEDLE; the crack on top of a close one; &force=strike), FREEZING RAIN = ICE (icicles on every ledge + the signs' frames, the glaze, the sheen, careful steps, the sleet), HEAVY SNOW IN LAYERS + THE BLIZZARD (the whiteout, the snow driven sideways, the trees shaking, streamers + drifts, the blizzard loops) |
| ATM-D | Oct 31 | [passes/atm-d.md](harbor/passes/atm-d.md) | THE CLEANUP for the owner's ATM-C review + the puddles + the pumpkin: the sun as a glowing light (a painted white core blooming into its gold, a soft orange disc only at the horizon), the storm's rain finer + mostly dark, a close strike's boom within 0.5 s (far ≤ 3 s), close lightning on the nearest roofs + the water in the far strikes' style; REAL PUDDLES (clustered, irregular, dark mirrors, a damp ring, iced in freezing rain; the trunks cut out so a tree stands in front), the blizzard's ground snow dancing + off the facade, the fog's line (the party's sky beams' crisp 8 % in fog) + the veils' hard tops; the searchlight's clear line, the cab pickup on the curb side (the far rear door, ducking out of sight), the boxer's bag +8.6 %, the Halloween pumpkin at the O's full size |
| PERF-A | Nov 1 | [passes/perf-a.md](harbor/passes/perf-a.md) | THE FIRST SPEED PASS (FR5 + the Grok review + the owner's phone bench): the owner's fixes (the dragon eggs full width, THE NEAR LAUNCHES, the willow curtain's line = the wash quad's edge, the phantom 2D rockets, the blizzard's streamers off, the balloons over the billboards, the two bitcoin balloons the opposites), THE LOADS (the pixel watch, the Christmas wire kept, the weeknight show's load), DENSE FOG (WebKit 34.5 → 25.9 ms: gradient strips, banks in one strip, no clouds under a dense veil), the finale's washes at ¼ res, GREEN MEANS GREEN (LOAD WEATHER in the city + five test bugs), THE PROFILE + TABS + ADMIN, the overhead (unit 83 → 30 s, 4 shards ~21 min) |
| WSP | Nov 1 | [passes/wsp.md](harbor/passes/wsp.md) | WEATHER + SKY + PEOPLE: the dragon eggs one salvo, the balloons' layer snap + the near ones faster over the letters, the premium ₿ (the real mark on the sphere), THE SKULL; the clouds' flicker (a true crossfade) + the moon behind thick clouds; drizzle you can see, the blowing snow eased, THE GALE (galesea.js); the tree model tried (not shipped — a preview); the washers, a few more people by day, the boxer's towel-off removed, the bag's level with the music off, the boss's night (shade + nightlight) |
| WINDOWS | Nov 1 | [passes/windows.md](harbor/passes/windows.md) | Group 0: THE QUIET DEFAULT FLIP (City 2.0 at the plain address; City 1.0 behind `?city=1`, untested), ONLY PRISM DROP + OVERCLOCK PLAYABLE, THE FIVE SIGNS, the finale's last order, the menacing skull, balloons in front of the high clouds, the two cloud flakes; THE WINDOW SCENES AS TIMETABLE ROWS (core/harbor-scenes.js), the old scenes RETIRED, the shades after hours + the lights out one at a time; THE JUGGLER, THE CRATE GUY, THE CHARLESTON, THE BOOKIE; the owner's add-on: the edge windows' shades |
| DESKTOP | Nov 2 | [passes/desktop.md](harbor/passes/desktop.md) | The owner's WINDOWS review (the juggler's plain wall + green room + neon balls, the Charleston bigger + bolder, the bookie's lamp + the big hat throw, THE CRATE GUY REWORKED — stocky + one continuous motion, `&force=boss-shade` + `&force=shades`); the test fixes at their causes (the party-sync clock timed by the network, the calm load calm + on the real compositor); THE DESKTOP CAMERA (1.4× closer, the eye at 8, the near edge z 50, ≤ 2.2 : 1 + the fade, the sign 1.25×); THE DESKTOP UI (hover, Esc, the held resize, THE PIXEL BUDGET); sideways + iPad; THE STANDING RULE |
| SCHED | Nov 2 | [passes/sched.md](harbor/passes/sched.md) | The owner's DESKTOP review (the juggler back to amber, the window links from the reveal + looping, the boss's pull as a cream shade over the lit TV — never a figure, TURN YOUR PHONE UPRIGHT) + THE MIGRATION (every older timed system's knobs into THE CITY TIMETABLE — a golden table of 36 planners × a year unchanged; no stray time left: tests/harbor-sched-strays) + THE scene.js SPLIT (scene-legend / holiday / weather / party / perf / panel; draw() quartered — scene.js 3807 → 2968) + THE NEW SCHEDULE (core/harbor-showcase.js: THE SHOWCASE DIAL, prime time, the legendaries 2–3 a weeknight / one an hour on a party night, the medium tier; the sim: HIGH 1 in 137 / 1 in 70) + THE BILLBOARD's HINTS (core/harbor-billboard.js) + THE DAY CHART (/daychart + /admin) |
| THE SPEED PASS | Nov 4 | [passes/speed.md](harbor/passes/speed.md) | The owner's LOBBY FIXES notes (your card first, one toast, the figures walk off ringless, the banner above every crown, EDIT USERNAME, WAITING / FOR HOST) · /admin tidied + TEST PLAYERS + THE PROGRESS RESET · green means green (G1 G3 G4 G8, A7 measured). Group 3 (the phone's speed) → THE SPEED PASS B. |
| LOBBY FIXES | Nov 4 | [passes/lobby-fixes.md](harbor/passes/lobby-fixes.md) | The owner's real-phone test of the room: THE PLAYER CARD (screens/crew-row.js), ONE ACCOUNT · ONE ROOM (js/seat.js, seats/{pid}; progress.js#overlaps), REMOVE TEST PLAYERS (api/_lib/testplayers.js), THE NEW GAME START redone (room-show.js#START full 5 s / quick 3 s — the game's sign in the NEON pink, the walk-in, a fade; no push), AFTER THE MATCH v2, the host's share card, the banner plane in front of the clouds (skyfx.js#bannerOver), the plate fit, NAME + COLOUR at CUSTOMIZE's top (profile/edit.js), the music corner, nearest-edge arrivals (harbor-room.js#arriveSide), the radio's rest fade. RULES CHANGED. |
| FR6 FIXES A | Nov 4 | [passes/fx6a.md](harbor/passes/fx6a.md) | SAFETY from review-6.md: THE CLOUD TRIGGER (no path filter — a tagged push runs; tests/workflows.test.mjs), shots/ ignored; THE DOGS keep one look (peopleEnv's two wind keys), THE FAST LEGENDARIES' POLAROID at the tap (sgfast), THE ROOM PUSH only for an open room (+ limits, THE TEST FLAG, THE LIVE-SITE GUARD); C1 a profile that owns anything never deleted + C2 YOUR PREVIOUS KEY; ONE WRITE PATH (a refusal reported) + THE RULES AS PUBLISHED (rules-live.test); C3 the rush bound; C5 the admin pid; C8 the logs pruned; B1–B7 the console's flows (closeAll at the start, one start at a time, a dead start says so — gameflows). No rules change |
| LOBBY 2.0 B | Nov 4 | [passes/lobby-2b.md](harbor/passes/lobby-2b.md) | THE GAME START + THE CITY PAUSE (core/room-show.js, room-city.js#startFx, people.js#planIn), AFTER THE MATCH: the walk back out, THE WINNER's BANNER PLANE + THE NIGHT's CHAMPION (room-banner.js), THE REMATCH VOTE (room-dock.js, rv/), THE CARTRIDGE PLUG (games/cartridge.js, docs/cartridge.md), Group 0 (the tap area, THE LAYER STACK, RESTORE, "1 OF 1"), the add-ons (LEAVE ROOM, the crew's sky moments, ONE SHEET STACK, the vote tidied) |
| LOBBY 2.0 A | Nov 3 | [passes/lobby-2a.md](harbor/passes/lobby-2a.md) | THE ROOM IN THE CITY (two lines of 4 at the door — core/harbor-room.js + room-lines.js; people.js#room; the tags — screens/room-city.js), THE ROOM DOCK (room-dock.js), THE GUEST LIST (room-guests.js) + the lobby sounds, TYPING BUBBLES + THE CHAT FIX, THE PROFILE POLISH, CENTURY (fx/deco.js), THE STEPPED PLATE, REAL USERNAMES + THE REPORT PUSH, THE BILLBOARD's cross-fade, the two old reds, THE SAVE-YOUR-KEY POP-UP; B's hand-off |
| THE VAULT 2C | Nov 3 | [passes/vault-2c.md](harbor/passes/vault-2c.md) | THE POLISH: the lab's FIX marks (REAL FIRE — js/fx/fire.js; THE SHADOWBOXER in the speakeasy's back room — speak-front.js#drawBoxer; the dev cards' 1 OF 1 · DEV), THE LAB 2.0 (the ☰ row, versions + CHANGED, filters, one row per item), THE TIER GEMS + THE DEV GEM (js/vault/gems.js), FOUNDER + the badge slots, CUSTOMIZE + ONE EMBLEM SYSTEM (the 12 sign-up shapes as commons), THE PROFILE REARRANGED + LESS GOLD + TROPHIES (js/progress/trophies.js), THE WRONG DOOR (404.html) |
| THE VAULT 2B | Nov 3 | [passes/vault-2b.md](harbor/passes/vault-2b.md) | DRESS YOUR CARD (js/vault/dress.js), MEMBER NUMBERS (api/_lib/members.js — the owner Nº 0001), THE TWO DEV CARDS (js/fx/dev-switch.js + dev-source.js — ONE OF ONE · DEV), the 2 FIX full cards on the city's REAL speakeasy (js/fx/speak-front.js), the reveal (&sgdemo waits, names on one line, the real emblem), THE CROWN's own shape; the rest of the set — 24 emblems + 7 finishes, 14 glows, 8 tube styles (js/vault/beat-sync.js) |
| THE VAULT 2A | Nov 3 | [passes/vault-2a.md](harbor/passes/vault-2a.md) | THE 3 HELD CARDS (FOUNDING MEMBER's opening night — the title's neon lighting letter by letter + the date stone + the member's gold №; THE HOUSE in full blaze + gold willows; PLATINUM the metal card, epic) + LIGHTS OUT's red pulse + I'M NEW HERE gone; THE EMBLEM SYSTEM (js/vault/emblem-art.js — a shape + a finish as composited SVG layers; tube styles; name glows js/vault/glows.js; the picker's style rows; the lab's EMBLEMS + GLOWS tabs) + 17 samples for the owner's marks; THE PROMINENCE RULE as the speed budget (a legendary card leads) |
| THE VAULT 1C | Nov 3 | [passes/vault-1c.md](harbor/passes/vault-1c.md) | THE ONE TIER PALETTE (js/core/rarity.js — THE PROGRAM's every row badged + tinted) + the I'M NEW HERE welcome; THE 8 SIGHTING CARDS from the city's own models (js/fx/sg-*.js; the SR-71 + F-22 re-baked at a hero angle — scripts/bake/*-card.mjs; the city's TR-3B / ghost ship / aurora / balloon painters exported) + the reveal's + album's scene; 21 of the 24 held-back cards (14 new effects + combo, 10 CC0 textures); PLATINUM / THE HOUSE / FOUNDING MEMBER held back |
| THE VAULT 1B | Nov 3 | [passes/vault-1b.md](harbor/passes/vault-1b.md) | SPEED FIRST — the effects on the GPU (js/fx/gl.js, a 2D look-alike over WebGL2; the 2D canvas the fallback), scroll-pause, THE DIAGNOSTICS ROW + THE VAULT BENCH; the owner's fixes (the no-tap sighting: a trusted touch ≥ 800 ms after the page was shown, down + up on the legendary, a trace to /admin; THE VAULT PICKER of real strips; THE NAME NEVER CUTS OFF; every bottom sheet floats; SAVED ✓; the key's line); THE FULL CARDS; the launch set's first 8 (GILDED → MIDNIGHT & CHAMPAGNE); ITEM NAMES ONLY TO OWNERS (api/_lib/catalog.js + withShow); THE PROGRAM shows the full day |
| THE VAULT 1A | Nov 3 | [passes/vault-1a.md](harbor/passes/vault-1a.md) | THE STYLE TEST (docs/vault.md): the owner's PROGRESSION B review (a skip-tap never a sighting, THE PARKED PRINT as one tappable eased gesture, NO SMALL ITALIC, PINK ONLY BIG) + BRING YOUR CARD (one card on all your devices, SAVE YOUR KEY, USE THIS CARD ON ANOTHER DEVICE); THE CARD LAB (/lab — APPROVE · FIX · CUT, server-checked + audited, the public export); THE EFFECT LIBRARY (js/fx/ — ONE shared renderer: smoke, frost, flames, prism, marquee, glitter, THE BORDER LASER, the UFO's life; fxDpr + fxParticles in THE TIER TABLE); THE 8 SAMPLE CARDS as SLIM STRIPS + two test emblems (THE PROMINENCE RULE); 8 legendaries at 4× CPU = 60 fps on the GPU path |
| PROGRESSION B | Nov 2 | [passes/progression-b.md](harbor/passes/progression-b.md) | CITY SIGHTINGS (docs/progression.md): a tap on a legendary → its REACTION (the same sprites: the UFO's wobble, the TR-3B's racing lights, the F-22s break apart, the Blackbird's nose-up + afterburners, the ghost ship's lanterns, the skull's roar, the ₿'s bob + gold pulse, the aurora's ripple, the fireball's burst) → the FLASHBULB + THE REAL POLAROID (the city's own frame at full dpr) → SPOTTED → the MATCHED PAIR, SERVER-VERIFIED (the seeded timetable + the radio's record: the owner's once a day, the crew never; the fireball seeded); THE ALBUM on the device; BIRTHDAYS (once a year; the city's HAPPY BDAY skywrite); CALL IN A FAVOR (the crew's jacks for your room, dormant till LOBBY 2.0) + the owner's PROGRESSION A review (the moment on one screen, the held level-up, IVORY NAMES, THE BIG FLAME streak card, THE PROGRAM's three sections, the intercom's WHEN) |
| PROGRESSION A | Nov 2 | [passes/progression-a.md](harbor/passes/progression-a.md) | THE ENGINE (docs/progression.md): LEVELS 1–100 (OWNER 45,000; THE YEAR SIM), THE STREAK (4 am, freezes, WIN IT BACK, the outage) + THE DAILY CONTRACT, THE AWARD ENGINE + THE 30 ACHIEVEMENTS + THE FOUNDER switch (THE LEDGER), THE END-OF-ROUND MOMENT + level-up + streak card + THE GILDED CARD + the dock's flame + 9 sounds; Group 0 the dusk flake; the ADD-ON = the owner's CC-B review (the radio's scroll jump, the intercom's mic = iOS's audio session, the willows a fast rolling curtain, SAVE AS A ONE-TAP JACK) |
| CITY CONTROLS B | Nov 2 | [passes/city-controls-b.md](harbor/passes/city-controls-b.md) | The owner's CC-A review (the knob's three words, coloured smoke, STOP / CANCEL on a lit jack, no long-press, the big ✕, THE WILLOW SWEEP left → right) + THE INTERCOM (hold to talk → review → send / unsend; the chime + the PA; JUST ME · LOBBY ONLY · EVERYONE; held in a game) + THE CREW (the grant, the cut-down desk, one radio per lobby + ASK + hand-over — dormant until LOBBY 2.0) + PRESETS + "A ROOM JUST OPENED" (Web Push, no new service) |
| CITY CONTROLS A | Nov 2 | [passes/city-controls-a.md](harbor/passes/city-controls-a.md) | The owner's SCHED review (the day chart 24 h, the Charleston's horn out, the juggler copper, the billboard's messages crisp at night, THE FINALE's GAP) + THE RADIO: the server's roles per action + the moment actions + delivery + the audit log, the corner button, THE CITY BEHIND, THE DESK (the jacks from the timetable, the patch cards, the lamps, the billboard jack, LIGHTNING, SKY BEAMS, CLEAR ALL), THE PROGRAM, THE LEDGER |
| PERF-B | Nov 1 | [passes/perf-b.md](harbor/passes/perf-b.md) | THE SECOND SPEED PASS (the owner's PERF-A review + his phone bench): the finale's left clip (the fireworks mask decoded × the layer's height, encoded / the screen's), THE BALLOONS GET THE WHOLE SKY (the depth rule: the near ones in front of the sign on small overlays) + THE DISCO BALL, THE CLEAN GLASS in fog + snow (+ wisps), the fog's density by day, the blizzard's first seconds (the frost pane in steps, one soft glow layer, a page layer over the vignette: 0.70 → 0.25 s in WebKit); the finale's GPU (the live range, the pops, the reflections); fog = a clear night's cost in WebKit; the windows group in parallel (446 → 280 s), the sleeps → conditions, the cloud's minutes; every canvas counted, the wind's five leaks, the timetable, the tier table; scene-fireworks.js (the first cut) |
| PART 10 | Oct 31 | [passes/part-10.md](harbor/passes/part-10.md) | THE FIREWORKS (+ the owner's ATM-D review fixes): the storm deck as real cumulonimbus, the silent flashes, the blizzard's wisps, the fog's line (the beams' ends), the cab fare standing up, the boxer walking in + every night; ONE GPU ENGINE (closed-form sparks, real shell types, comets, lit smoke, the city's wash, reflections) BEHIND THE LIT SIGN; every night's shows on the timetable (9:30 · the party's 10 pm full show + the gold willow curtain · midnight's few), the weather + conflicts, the crowd stops + looks up; Grok's recorded sounds with the distance delay + the party show on the song's beat grid |
| ATM-C | Oct 31 | [passes/atm-c.md](harbor/passes/atm-c.md) | THE CLEANUP for the owner's ATM-A + ATM-B reviews: the patrol's hover + LEGS clear the near pieces (fresh load, WebKit, 200 seeds; a re-plan when they change), PANEL PARTY ON's false "heard", the veil (a milky sheen + fibres, the halo rare), the sun's colour by its height + the warm low-sun sky, ONE SOFT-FLAKE FIX, the rain's corners, freezing rain as ICE, the lighthouse + beacons in fog, the RECORDED THUNDER (the flash on each take's crack), the boxer's bag, the TR-3B (water reflection, building-by-building blackout, breathing flares), cab riders through the open door, umbrellas held, the boss's shadow solid, the blade's inline out, THE WINDOW STANDARD, the admin panel tidied |
| ATM-A | Oct 31 | [passes/atm-a.md](harbor/passes/atm-a.md) | GREEN MEANS GREEN (the test browser muted + 60 fps on the mini PC's 29 Hz TV, the first-tap surge's race, the memory check without V8's compiled code, the crisp list's wait), THE MODELS REVIEW FIXES (the boxer's air punches + the wrap-up blind, the patrol over the billboard, the TR-3B casts no light, the cone 10 % shorter, the Mothman postponed), WIND AS ONE SYSTEM (core/harbor-wind.js: gusts as waves; the crowns on springs with no ghost; the rain, snow, leaves, people, water in step; the water never a mirror; Grok's 13 weather sounds), THE SUN a white-hot core with no rim |
| MODELS | Oct 30 | [passes/models.md](harbor/passes/models.md) | THE MODELS PASS — the first on the MINI PC: the docs + the silent phone bench (+ a load-freeze line) for the new build machine, THE LINKS RULE (a link's legendary ≤ 5 s after the tap; EVERYONE yields to a forcing link); THE MOTHMAN from two baked Hunyuan models (the perch on the neon needle, the stutter swap, the glide; red eyes in code); THE SR-71 MODEL behind the Blackbird's art switch (the default) + the cone never clipped + the boom the loudest sound; the drained city dark (no pink glow); THE PATROL as a baked helicopter (24 headings, live rotors + lights, bigger up close, never hovering behind the speakeasy, a smooth searchlight); THE SHADOWBOXER's room reworked + his 20 sounds; the stations' two-device lag (SPEAKER DELAY); a 10th cloud job |
| NIGHT-C | Oct 30 | [passes/night-c.md](harbor/passes/night-c.md) | THE HELICOPTER, THE ROOF SIGNS, THE QUIET BUILDING: the stage light ON by default + a real zebra crossing; THE PARTY SONG IN SYNC (core/party-deck.js + audio/party-music.js — the deck on the server clock, the breaks on the heard song, the live city on the server clock); THE HELICOPTER (core/harbor-heli.js — the patrol on its timetable + up for every dance break, its beam on the crowd); THE ROOF SIGNS AT 3× (neon.js#drawOne — one drawing for the city + the crisp copy); THE QUIET BUILDING (core/harbor-moments.js#parkedNight) + the live windows at 3× |
| SHELL 2.0 A | Nov 5 | [passes/shell-a.md](harbor/passes/shell-a.md) | ONE LOOK EVERYWHERE (the owner's approved mocks, docs/harbor/refs/shell/): THE NEON TUBE, THE SHEET + THE ROW, THE MESSAGE, the ONE Esc + the layer stack (H1 H2 H11 H12); every screen on them (the ☰ menu, CUSTOMIZE's neon rings, the YOU page, GUESTS, /admin, THE LAB, the dock's labels + streak pill); the full card's tier gem + THE 1-OF-1 BADGE; THE PODIUM's FRAME (BACK TO THE ROOM under the XP box, finalScene) + THE CHAT LOCK hides; the add-on: slim-card results rows + the XP box fit; Group 0 = CITY 1.0 OUT's two cloud reds at their cause. No rules change. |
| SHELL 2.0 B1 | Nov 5 | [passes/shell-b1.md](harbor/passes/shell-b1.md) | the owner's SHELL A fixes (the 1 OF 1, no streak on the dock, ‹ back on every nested sheet, THE RADIO in the shell look, THE RACING CLOUDS' phase — core/harbor-phase.js, PRISM DROP's E2E on the room) + THE GPU PIN + THE CONTRACT (meta.js + the lazy cartridge, the kit's READY + the night path, mood music) + THE SOLO LANE + THE LOOK SWITCH + COLOUR-BLIND |
| CARD FIXES | Nov 5 | [passes/card-fixes.md](harbor/passes/card-fixes.md) | the owner's LAB notes on the gift cards + THE ANARCHIST v2 + THE CARD LAYOUT RULE (vault/layout.js — the plate off the hero, THE REVERSE STEP, nothing overlapping) + DEV · Nº, the reveal's solid header, PRESS START; no rules change |
| OVERCLOCK CARDS | Nov 5 | [passes/overclock-cards.md](harbor/passes/overclock-cards.md) | REDLINE + PHOTO FINISH (Grok's art + js/fx/oc-cards.js — the needle, the laser) + their server-checked unlocks; the add-on: the after-match tiles, SOLO RUN, a solo run never hosts; no rules change |
| BUZZED LIGHTYEAR | Nov 6 | [passes/buzzed-lightyear.md](harbor/passes/buzzed-lightyear.md) | the 1-of-1 gift card (the picture taken apart: the spiral fitted + turning behind him, the stars orbiting, the HIC! popping; the strip composed eyebrows → chin) + THE CARD TEXT STANDARD on every full card; the gift strip mapping fix |
| THE LOAD FIX | Nov 6 | [passes/load-fix.md](harbor/passes/load-fix.md) | the owner's four load problems on his iPhone reproduced in WebKit (wk-load.mjs + kit/load-probe.mjs → four `load` checks) + fixed: the bars keep the city (no doubled lettering), ONE CAMERA ON SCREEN (hold, then cut), the boot screen holds until the city (ONE fade, never the dark title), the #net pill hidden from the first frame; no rules change |
| JAYWALK CARDS + THE TRI-VISION | Nov 12–13 | [passes/jaywalk-cards.md](harbor/passes/jaywalk-cards.md) | JAYWALK's three cards (dormant until its pass 6); THE TRI-VISION (the roof board turns HOLD'EM ↔ JAYWALK every 45–60 s); THE LOBBY GETS IT LIVE (EVERYONE's intercom + sky moments 10 s after FIRE, live in every open room); THE CITY's LONG NIGHT (the teardown misses — WebKit's peak 457 → 266 canvases); THE ERRORS GROUP (the black helicopter, stale-host writes, bots out of /admin, two lost taps); Vercel Web Analytics after the reveal; no rules change |
| CITY B — THE CITY'S LOOKS | Nov 14–15 | [passes/city-b.md](harbor/passes/city-b.md) | the signs name PLAYABLE games only (one roster; JAYWALK by `&force=sign-jaywalk`), THE HOTEL BLADE's own rotation (PRISM · HOLDEM · JAY / WALK), the speakeasy blade's bold week (enamel / neon / bulb, 10 panels, letters ≥ 4.5 : 1), THE DROP as the tri-vision's third face (14 days from its go-live, /admin ON · OFF · KEEP ON), the glow sticks, THE DECO MEDALS, GLITTER BOMB → LV 50, two og candidates |
| CITY E — THE BOARD + THE SHARE LINK + THE BACKUP | Nov 15 | [passes/city-e.md](harbor/passes/city-e.md) | THE BOARD's new look (THE NEON TABS — one builder with STATS, no pill / gold, YOU = a glowing edge, ••• bare, the REAL night skyline baked from the city) · the Lab's two FIXes (MOSTARAC: the flag → the Stari Most; the horseshoe a U) · the full card's text glass hugs its words · THE TAPPABLE SHARE CARD (the shared link previews the day's card — 540 × 675) · THE NIGHTLY BACKUP (the private repo + the mini PC, 14 days) |
| FIXES R1 — THE BUGS (from THE REVIEW) | Nov 15 | [passes/fixes-r1.md](harbor/passes/fixes-r1.md) | /admin loads again (CITY E's duplicate `backups` — + every file parses + THE PAGES LOAD, Chromium + WebKit) · THE SHARE CARD made safe (THE SLOT in a transaction, the same day keeps its code, a whole PNG, a 1-h cache, counted accounts, the link only) · THE SHARE HOLD (the home-screen app's catch-up reload at a share's return) · CUSTOMIZE's grids still art · the home-screen squeal (the interruption = a leave · A7 · A15) · the cloud back to green (the pure halves + THE UNIT JOB INSTALLS NOTHING · the stall step off under automation · THE CAMERAS QUARANTINE) · A10 · A12 · A13 · A14 · A16 · the LF checksums |
| FIXES R2 — THE SQUEAL, THE ROOM, READY FOR JAYWALK | Nov 15 | [passes/fixes-r2.md](harbor/passes/fixes-r2.md) | THE SQUEAL IS THE CUT (recorded: the hush suspended mid-ramp → THE CUT IN ONE ORDER + THE ZEROS FIRST, the AUDIO CUT row); AWAY, LIGHT (73 → 29.7 MB hidden); TAP A TICKET (`ended`); BOARD in the room dock; PICK A GAME's marks; PRISM / DROP roofs; THE SOURCE, CANDLELIGHT, STATS, the YOU reveal; SCORES rows → the player page + the scroll-stop tap; the founder switch only in /admin; the player page; B2 T5 → T3, B1 (b), B3 F4–F6, the cameras flake's cause, CLAUDE.md Part C; no rules change |
| FIXES R3 — THE SQUEAL'S BENCH, THE AWAY RACE, THE BAR, THE STEP | Nov 16 | [passes/fixes-r3.md](harbor/passes/fixes-r3.md) | R2's two cloud reds fixed (tests updated); THE AWAY RACE (InvalidStateError: a frame before visibilitychange drew the freed sky); THE LEAVE RECORD + THE LEAVE MODES (A idle silence · B close at once · C1 / C2 the session at boot — the owner's iPhone picks); THE PASSWORD's share = its guesses big; THE PLAYER PAGE's action bar (ADD FRIEND · MORE · CLOSE); PICK A GAME = the PLAY sheet's marks (the rc-mark collision); THE STEPPED NAME PLATE |
| CITY F — THE GO-LIVE PREP | Nov 17 | [passes/city-f.md](harbor/passes/city-f.md) | THE BOOT TRIM (room for JAYWALK), THE CHROMEBOOK (the weak device's lowest tier), END-SCREEN STANDARD A, THE RESULTS PLAQUES, THE PODIUM's MOMENT, THE OPEN NOW BILLBOARD, JAYWALK at 8 phones + the queued proof |
| CITY G — THE FIXES | Nov 17–18 | [passes/city-g.md](harbor/passes/city-g.md) | THE ROOF BOARD's loader (all three faces after a rebuild), REMATCH IN PLACE, THE THREE-WAY SOUND BUTTON + THE SESSION BY STATE + THE MEDIA CUT, speed + memory on the return from a match, HOLD'EM's retry, the small bugs (the chat caret, STATS, the confirm tap, the dailies' tests' DAILY_TEST, the double close, results compacted) |
| CITY H1 — THE FIXES + THE CITY | Nov 18 | [passes/city-h1.md](harbor/passes/city-h1.md) | THE SQUEAL for real (the cut sets the VALUE) + MUSIC OFF = EFFECTS ONLY (THE DOZE), LEAVE on the dock + THE LEAVE SHEET, the leaves wait for the letters, the roof board opens on the newest game, CITY G's four cloud reds (three stale tests + a named diagnostic), the small looks (chat chips, the dock's labels, RE / MATCH, the blade's crisp letters, the radio's lost tap, the fade never slices a box) |
| CITY H2 — THE LISTS | Nov 18 | [passes/city-h2.md](harbor/passes/city-h2.md) | the inbox first (MUSIC OFF = ONLY THE MUSIC OFF — H1's doze undone, the effects dead at a music-off load fixed; NEVER A DEAD SCREEN; the roof board's ONE FACE FROM THE FIRST FRAME), THE BOARD's layout B + its re-baked skyline strip, THE YOU ROW (one breathing glow), STATS (tiles, order, the tap box, no gold, the folds, NEW THIS WEEK), the games list by popularity + NEW, the pink-tube streak flame, JAYWALK's sneaker mark |
| CITY PART 1 — BUGS + MUST-HAVES | Nov 20–21 | [passes/city-part1.md](harbor/passes/city-part1.md) | ADD FRIEND (the cover froze every message; SCORES' target), the slow first visit, music off = effects, HIGH RISE on the signs + THE DAY PAINT, OVERCLOCK = ONE BOARD, the pink flash gone, THE ONE META MODULE, the wake hold, the late vote, the radio button |
| CITY PART 2 — LOOKS + FEATURES | Nov 21 | [passes/city-part2.md](harbor/passes/city-part2.md) | THE BOOT's BYTE ROOM (the boot headers moved), THE END NEON, GAME VOTES, STATS' players line, THE OWNER'S NAME TAG, NEVER A GAME TWICE AS A SIGN + THE LED BILLBOARD EXCEPTION, THE SLIM-CARD LAYER |
| THE BEFORE-LAUNCH PASS | Nov 22 | [passes/before-launch.md](harbor/passes/before-launch.md) | HOST TRUST (PRISM + OVERCLOCK + HOLD'EM, THE REPORT LOCK — rules), THE FIRST-VISIT BUNDLE, the MEMORY red (the idle chain + the WeakMap), the backup's DEEP SLICES, the JPEG link card, the review's before-launch items |
| THE FIX PASS | Nov 22 | [passes/fix-pass.md](harbor/passes/fix-pass.md) | THE FABLE REVIEW's fixes: THE ROOM LIST closed (rules), the bundle for every non-Safari visit, THE CHUNK CEILING, THE WAKE HOLD's write, THE ERROR BOUNDARY, the dailies' holes, before FREEFALL |
| THE CITY POLISH PASS | Nov 24 | [passes/city-polish.md](harbor/passes/city-polish.md) | THE PLAY BOUNCE (the stall clock is the room's), THE BOOT HANG (the carry by the lists), the school Chromebooks, THE BOARD's sideways tabs, THE CONTROLLER MARK, S8's pid (rules), the quiet kinds |
| THE HOUSEKEEPING + AUDIO PASS | Nov 25 | [passes/housekeeping.md](harbor/passes/housekeeping.md) | A START THAT DIES SAYS SO again (`host.js#clearDeadStart` — LAST MILE's lock had switched it off), THE BOOT BUNDLE BUILT AT DEPLOY (never committed — `scripts/deploy-build.mjs`, the local server from memory, `deploy-sim.mjs`), SCREENSHOTS OUT OF GIT (LEGACY / REFERENCE), THE CLAUDE.md TRIM (35.7 KB), THE AUDIO FIXES (onUnlock one-shot, THE LEAVE CUT ORDER, the lead-in helper, the rebuild, THE SONG CAP) |
| THE FRIENDS FIX | Nov 29 | [passes/friends-fix.md](harbor/passes/friends-fix.md) | FREEFALL's YOUR FRIENDS scrolls under a finger (a fourth friend was out of reach) + /admin's WHY ISN'T A FRIEND ON MY TABLE, the end screen to the iPhone's real bottom, the champion mark on YOUR own BOARD row, GLOBAL TOP 10 |
| THE OLD REDS | Nov 29 | [passes/old-reds.md](harbor/passes/old-reds.md) | THE STRIP MATCH green in both modes (THE FIRST FRAME), the vault's 4× CPU lobbies at 60 fps (the GL painter's vertex writer), 80 KB of boot headroom, the end-board's friends fresh + no dead band |
| THE CHAMPION LOOK PASS | Nov 29 | [passes/champion.md](harbor/passes/champion.md) | the weekly champion's seal + gold frame on every slim + full card (docs/vault.md); ☰'s rows act on the press + lift (e2e-taps' red) |
| THE FREEFALL CITY PASS | Nov 28 | [passes/freefall-city.md](harbor/passes/freefall-city.md) | FREEFALL on the signs (FREE / FALL, its day enamel, the speakeasy blade's column, the OPEN NOW row face — the board opens on it), THE SIGN HOLD lifted, six names on four signs; THE END SCREENS (the XP line as the footer, JAYWALK red, GLOBAL TOP 3 + medals, the friends window, fill the space, room-matches line); THE LATE PROOF CHUNK; the shelf's colours; the duplicate-tab banner |
| THE GARDEN PARTY PASS | Nov 21 | [passes/garden-party.md](harbor/passes/garden-party.md) | MUSIC OFF = HEAR THE HARBOR (THE SOUND TABLE), GARDEN PARTY (LV 34), THE LAST FOUR SLIM CARDS, THE CODE BOX's first tap, THE PERSONAL-BEST SHARE CARD, NO RESET |
| CITY I — HOUSEKEEPING | Nov 18 | [passes/city-i.md](harbor/passes/city-i.md) | H2's cloud reds (the plate, REMATCH in the ring, the dock labels) + the two pre-existing (THE FROZEN-GAME HANG behind e2e-profiles' CIPHER podium + THE LOST SEAT LINK; strip-match's 13 named), HOW TO PLAY out of the boot (ui/help-open.js), THE CLAUDE.md TRIM (→ 31.5 KB), SECOND ACCOUNTS + DON'T COUNT, the idempotent close; the inbox: MUSIC OFF = PODCAST MODE, THE LATE PROOF CHUNK, THE BOARD's controls row, THE WEEK as rows |
| CITY D — FIXES | Nov 15 | [passes/city-d.md](harbor/passes/city-d.md) | the presence red = a test flake (DUMB LUCK dealt first) · THE LIVE LANE (every slim-card list = stills, ≤ 3 live on screen, no GPU canvas) + CUSTOMIZE stills · a killed-page marker · the leaving squeal with effects on (master 0 at once, beds stopped) · THE DROP's end card → a bar · no room messages for a solo player · the owner's slim card LV · four different games on the four named signs, the hotel blade PRISM / HOLDEM · SCORES at once (kept scores + the server's trips cut) · add-ons: gesture taps at the lift, STATS fixed + WHO, THE DROP in the roof rotation |
| CITY C — CARDS + SOCIAL | Nov 15 | [passes/city-c.md](harbor/passes/city-c.md) | THE DROP's face reads "live" as the daily screen does · og.jpg with a readable title · THE LATE DOCK MOVE + THE ONE-STALL RULE (`stallStepMs`, `na:tier`) · the 8-card lobby (0.85 s) · the card top lines (✦ FOUNDING MEMBER ✦ / ✦ PROPRIETOR ✦, MEMBER Nº) · the sighting cards in the standard layout · the player page in one step · THE STRIP MATCH · friend requests (the knock, the push, the add-me link) · ROOMS OPEN tappable · legendaries spotted · the founder window on /admin · STATS in ☰ · CANDLELIGHT's halo |
| CITY A — COSTS + STABILITY | Nov 14 | [passes/city-a.md](harbor/passes/city-a.md) | THE LEAKED LAYERS + the opening tap (C2, C3); PFIX-3's cloud reds (the tri-vision in LOAD WEATHER, THE DELAY's countdown, the dancers' stamps); EVERY TAP ACTS (`data-press` + every `.btn-block` + the profile's `.btn`); NO ROOM WRITES AFTER YOU'RE GONE (e2e-gone) + THE QUIET COUNTS; THE BILLBOARD FLASH (the crisp poster's crossfade from the old face — reproduced by day at 4× CPU, 0 now; the slats hold until the bake lands; N faces); THE CATCH-UP RELOAD at a return (logged); THE PHONE KEEPS ITS FILES (file-hashes.json + THE CARRY; /audio by version — warm 13 requests, a deploy 17); a game wired only when picked + THE PER-GAME BUDGET; NO TRAFFIC DURING THE FIREWORKS; the boss ONE size; the fireball's photo; THE LEAVING SQUEAL (muted = nothing runs; only the master reaches the destination); the radio's poll by face; COAST CLEAR's end line |
| PLAY NOW + WHO'S ON | Nov 13 | [passes/play-now.md](harbor/passes/play-now.md) | ONE DEPLOY AT A TIME (the worker pins every page to its build; no SWR on the code); THE ROOF BOARD's art retried; THE SUPPORTED FLOOR → iOS 15.4 (+ the roundRect fill); A REAL ZEBRA's bus; the C2 cloud reds; PLAY NOW (the dock's PLAY, the shelf, the card, the solo room + THE SOLO START); WHO'S ON (the LEDGER + /admin); no rules change |
| FR7 FIXES C2 | Nov 13 | [passes/fr7-fixes-c2.md](harbor/passes/fr7-fixes-c2.md) | THE LEDGER opens again (NOW PLAYING imports nothing; TAP TO RETRY + the report); THE LEAVES READ AS LEAVES (27 big leaves in a ring); THE JAYWALK POSTER in Bowlby One on a calm panel; the two cloud reds (the unit test off firebase-admin; the crisp lettering follows the bake ON SCREEN) |
| FR7 FIXES C | Nov 13 | [passes/fr7-fixes-c.md](harbor/passes/fr7-fixes-c.md) | THE CLAUDE.md DIET (106 → 29 KB, nothing lost); THE ONE DAY LINE (Grok's progression + calendar review — 4 MUSTs + 5 SHOULDs); THANKSGIVING's MAPLE LEAVES + THE GOLD WEEK (the wreath retired; the sign forces full any day); THE LEDGER's NOW PLAYING; the radio's switches inside their panels; THE JAYWALK POSTER readable; no rules change |
| HOLD'EM IN THE CITY | Nov 11 | [passes/holdem-city.md](harbor/passes/holdem-city.md) | THE BILLBOARD → NOW OPEN (the timetable's default from Nov 11 — the billposter's one paste); HOLD'EM's skyline SIGN + DAY FACE in GRIDLOCK's spot (THE FIVE SIGNS = PRISM DROP · OVERCLOCK · HOLD'EM + NEON PAR · HIGH STAKES; the slot rule counts a row's letters — the apostrophe tube rides along; night casino red, the day face gold on felt); THE BOARD's HOLD'EM TAB (TOURNAMENT WINS, KOs the tie-break, the earlier — one sort value from the dealer's record; five tabs at 390; the back-fill); HE9's B2 (44 pt corner tap areas — the `tapfit` probe), B3 (the podium's sticky BACK TO THE ROOM + MORE BELOW), B4 (everyone tied = a draw: ALL TIED, 2nd-place night points, no win); no rules change |
| LOAD FIX 5 | Nov 11 | [passes/load-fix-5.md](harbor/passes/load-fix-5.md) | THE DOUBLED CITY (the owner's iPhone: the billboard, EST. 1924 + the blade twice) reproduced to the point in WebKit — the city's box moved before the reveal with no window resize; THE BOX GATE + the held picture's safety in on-screen time; THE GUARD — NO TWO CAMERAS (`kit/two-cameras.mjs`: `wk-double.mjs` + the `cameras` group); no look change, the reveal unchanged |
| LOAD FIX 4 | Nov 10 | [passes/load-fix-4.md](harbor/passes/load-fix-4.md) | GROK'S BOOT AUDIT (13 findings answered): THE REJOIN LIMIT, THE SKEW WRAPPER + the city's graph's skew path, the boot's gates in visible time, no lookbehind, a twice-failed sheet, the hang watch, the service worker, the load log; #2 + #9 parked; no rules change |
| LOAD FIX 3 | Nov 10 | [passes/load-fix-3.md](harbor/passes/load-fix-3.md) | THE FREEZE found (one failed / stalled module request held the boot screen forever — the parent too) + THE BOOT SAFETY NET (THE BOOT WATCHDOG inline, the hang watch at boot, the sheets + the city's module retried, the one reload); the music ON the tap (1.7–2.4 → 0.09–0.17 s); THE APOSTROPHE TUBE (HOLD'EM); NO BLACK TILES (24 code-drawn cards' baked stills) |
| LOAD FIX 2 | Nov 9 | [passes/load-fix-2.md](harbor/passes/load-fix-2.md) | the city loads fast again (THE BOOT CLOCK: nothing grew since Nov 6 — the waterfall, the song before a tap, THE LOOK TRAP; THE BOOT PRELOAD, the song at the first tap; 3.45 → 1.32 s Chromium, 2.75 → 2.2 s WebKit, the bytes halved) + the clouds never snap (no set dropped mid-blend, 6-s blends, the clock's jump absorbed); THE BOOT BUDGET + the sky guard |
| FRIENDS B | Nov 8 | [passes/friends-b.md](harbor/passes/friends-b.md) | FACE ID / PASSKEY SIGN-IN (api/_lib/passkeys.js — server-only nodes, no rules change) + THE PODIUM (Grok's sounds, OWN_VICTORY_SOUND, the music with the frame, ACCENT, the XP box, the score under the cards, the list from 4th) + THE CARDS + THE SHELL (one gem shape, no step, the 150 ms fade, the dock lit by day, og.jpg, B5, B6) |
| FRIENDS C | Nov 8 | [passes/friends-c.md](harbor/passes/friends-c.md) | THE CITY FIXES: A FIRED JACK PLAYS ONCE (the played record kept for the tab), the schedule's order, the crew radio's header; THE INTERCOM IN SYNC (EVERYONE 50 s ahead on the server clock, scheduled on the audio clock, a late phone joins mid-way); THE SKY UNDER WEATHER (the show after every weather layer); THE BLACK HELICOPTER (the medium night pass, a jack, &force=blackhelo); THE SLOW-3G START (the whole graph at once + the lobby wires it); the cloud reds |
| PD-1 | Nov 9 | [passes/pd-1.md](harbor/passes/pd-1.md) | PRISM DROP's layout + controls (THE MAX BOARD, HOLD / NEXT in the corners, THE SLIM RAIL, the red SLAM button, the console's podium, the preload) + Group 0: THE BOARD's top bar, equal tabs, no double YOU, the hidden friend's XP, the opaque player page |
| PD-2 | Nov 9 | [passes/pd-2.md](harbor/passes/pd-2.md) | PRISM DROP's battle made simple (AUTO-TARGET, THE RISING GHOST ROWS, the callouts + the tip, KO → Call the Winner → spectate) + SURVIVAL + SOLO; the facts for PD-5's cards |
| PD-3 | Nov 9 | [passes/pd-3.md](harbor/passes/pd-3.md) | PRISM DROP's NIGHT LOOK (the neon tubes + the per-world palettes, THE CALMER WORLD, THE LIGHT ENGINE: a GPU light layer + bloom, four tiers) + WHO GETS LISTED (the 3rd counted play) |
| BOARD 2.0 B | Nov 9 | [passes/board-2b.md](harbor/passes/board-2b.md) | the boards' screens: slim cards on black velvet + gold deco (tabs XP · DAILIES · OVERCLOCK · PRISM DROP), SCORES' ALL TIME, the friends list as slim cards, THE PLAYER PAGE, the long-name fix on four full cards, + the add-on SHARE TODAY = one card from each daily's own pieces |
| BOARD 2.0 A | Nov 9 | [passes/board-2a.md](harbor/passes/board-2a.md) | the new boards' server + data: THE OVERALL BOARD (xp), DAILY POINTS + the dailies' boards, the rows' slim-card ids, THE PLAYER PAGE's data (`player`), the BACK-FILL; THE FAST REVEAL (scene.js — a reveal in the first 900 ms left the city at opacity 0: the WORD TOWERS flake) + THE MONDAY BLADE (a memoised facade key before the workers' traces — LOAD WEATHER red every Monday); the BTC card's carry-overs |
| THE BTC CARD | Nov 8–9 | [passes/btc-card.md](harbor/passes/btc-card.md) | the ₿ balloon card on Grok's art — THE BURNER FLARE, the block ring, the coins, the sway, the reveal (the clean base + the cut-out balloon); the unlock proved; no rules change |
| CITY FIXES + HOLD'EM | Nov 8 | [passes/city-fixes.md](harbor/passes/city-fixes.md) | THE TAP WATCH + the lost taps (the screen at rest swallowed visible taps, re-renders under a finger, leaving pop-ups, hover rules) · THE HOLD'EM BILLBOARD (the base poster, /admin switch, COMING SOON white) · the roof board ~15 % bigger · the weekly goal's one line + solo plays off its bar · SHARE TODAY's address · the guest list holds the city · the black helicopter's turns · the board's repeat swaps · LOAD WEATHER |
| FRIENDS A | Nov 8 | [passes/friends-a.md](harbor/passes/friends-a.md) | the friends list (pfr/{pid} — RULES CHANGED), the profile's FRIENDS section + the badge + ADD FRIEND on name tags + the INVITE sheet, invites that wait (push + card), YOUR TABLE's data, THE CREW INTERCOM (the owner's switch on THE LEDGER), SAVE TO PASSWORDS |
| THE CARD PASS | Nov 7 | [passes/card-pass.md](harbor/passes/card-pass.md) | THE GIFT QUEUE (a line in ppriv, the reveal one card at a time) + B1 / B3 / B8 + seven 1-of-1 gift cards (FX plates as light with alpha, new engine layers) + THE HORSESHOE's art + THE SLIM-CARD LONG-NAME STANDARD (every strip's plate capped at its hero, nine strips moved right, harbor `stripfit`); a Safari plate-cap bug on every gift full card; no rules change |
| SHELL 2.0 B2 | Nov 5 | [passes/shell-b2.md](harbor/passes/shell-b2.md) | green means green (CREW 10/10, the panel, the profile E2E 81/81) + the owner's B1 fixes (THE HERO-SPOT AUDIT, the 1 OF 1's gradient, THE GAME LOOK in Settings, the airliner); THE GIFT CARDS + THE GIFT TOOL; MAKE HOST (rules) + the crew switch live; the idle cutoff, YOUR PREVIOUS KEY, og.png, two songs dropped; the display check |
| THE SMOKE FIX + JAYWALK FIX FIRST | Dec 10 2026 | [passes/smoke-fix.md](harbor/passes/smoke-fix.md) | THE HELD WINNER's fixture (the END order, a fixed clock), JAYWALK v3's /api case, the owner's 37 nights: THE TRUE RUN's proof marker (TRUE_PROOF) + THE RE-RUN, an outage day stepped over
| THE TOWER MOVE | Dec 12 2026 | [passes/tower-move.md](harbor/passes/tower-move.md) | the construction slot → the far-left EMPIRE; five NEW designs, each THE TALLEST (tallOf: the tip level with the SPEAKEASY line, clear of its glow), word windows (THE TWIN); the sun's envelope at the tall height all year (L.skyline for the other sky layers); the frame in its setbacks; the near bake band over the tall tower; `--crop tower` + `--tap` |
| THE LOCKDOWN PASS | Dec 12–13 2026 | [passes/lockdown.md](harbor/passes/lockdown.md) | THE SERVER REVIEW's FIX NOW list: A1 /admin hijack · A2 rooms private (the server join + grant) · A3 ghost seats · A4 the report's small reads + THE CHUNK CLOCK + bounds · A5 lo/ shut · B13 · B15; RE-PUBLISH database.rules.dec13-lockdown.json |
| THE HARDENING PASS | Dec 13–14 2026 | [passes/hardening.md](harbor/passes/hardening.md) | THE SERVER REVIEW's BEFORE-STRANGERS list, the city's share: the slim card's ResizeObserver loop (ONE owner of the strip) · e2e-hush rewritten · B1 PRISM rush timed by the server · B5 HOLD'EM's count floor · B6 THE HOST TICKET · B7 small-leaf readers · B8 the logs' prune · B9 budgets by address · B10 one canonical GET · B11 the dealer's seat check · B12 hrec/hole swept · B14 a new key signs the others out · D2 the start registry · C13 the old nodes · B18 the Firewall step (docs/launch.md) |
| THE SAY CHEESE PASS | Dec 15 2026 | [passes/say-cheese.md](harbor/passes/say-cheese.md) | THE SEAT THAT ENDED (the FREEFALL podium's RULES REFUSED ×2 — the room swept under a sleeping phone, its listeners refused since THE LOCKDOWN); A FILE IS NEVER REFUSED WHILE THE NETWORK WORKS (the iPhone's 306 refused boot files); SAY CHEESE (a 1-of-1 legendary gift); the owner's call: KEEP THE ONE-RELOAD FIX |
| THE iPHONE FIX PASS | Dec 16 2026 | [passes/iphone-fix.md](harbor/passes/iphone-fix.md) | THE SNOW STALL measured, not reproduced — A STALL NAMES ITS FRAME (Safari's long frames); "Importing a module script failed." — a failed lazy import names its module, is asked once more under a new address, never uncaught; THE PAUSED LIGHTS OUT LAB writes nothing to lo/; RE-PUBLISH: NO |
| THE LID PASS | Dec 16 2026 | [passes/lid.md](harbor/passes/lid.md) | THE LID TEST (a page asleep like a closed Chromebook lid + THE SLOW RADIO); the woken host's refused beat + chat system line → THE FRESH CHECK (not-host / seat-lost, never a row); the chat's host lines through THE ONE GATE + ONE MESSAGE IN THE AIR; a daily try never closed under its own queued chunks (THE OWED RUN — `today`'s `open` for every daily) + a stale chunk = the quiet late-daily |
| CITY FIX PASS 1 | Dec 20 2026 | [passes/city-fix-1.md](harbor/passes/city-fix-1.md) | the cloud's last harbor red proven (lobbyfix2 — the room seed + the leaver hang); WHAT RAN BETWEEN FRAMES (the iPhone's Dec 17 stall rows — not reproduced, the next row names it); ONE REAL CLOSE ("gamesOpen.close is not a function"); PRISM DROP's END write (THE CLOSE + the quiet late-round) + THE LOST CONTEXT |
| CITY PASS 2 | Dec 20 2026 | [passes/city-2.md](harbor/passes/city-2.md) | ONE RULE FOR EVERY DAILY PAIR (every pair takes turns from Mon Dec 21 — deployed before 4 am); THE ROOF BOARD REDONE — the newest 5 games' NAMES drawn in code, each its own style + self-hosted subset fonts, the posters + their loaders + /admin's switches retired; THE WEEKLY CHAMPION's face in the rotation (five styles, one per appearance); no rules change |
| THE ROOF SIGNS | Dec 27 2026 | [passes/roof-signs.md](harbor/passes/roof-signs.md) | the roof board holds up to EIGHT: COAST CLEAR's face from Dec 27 (a `board` day, never NEW), HOLD'EM off for good (`boardUntil`), BOT BLITZ's + GLOW WORDS' faces ready; COAST CLEAR's new LIGHTHOUSE (solid parts); WHO TOOK THE ROOM measured; the cloud's browser job lighter |
| CITY PASS 3 | Dec 20 2026 | [passes/city-3.md](harbor/passes/city-3.md) | THE STATS SHEET REDONE (owner-only): THE DAILIES OUT (the block + its server reads; /admin's THE DAILIES stays) · PLAYERS AS PLAIN ROWS (name#tag · the count — the owner-only exception to SLIM CARDS EVERYWHERE) · TAP A PLAYER (its games for the tab in view, in place) · MATCHES PER DAY in three ranges (30 DAYS · 6 MONTHS · 1 YEAR — nothing before the first counted match, Oct 18); CLAUDE.md 40.9 → 38.3 KB; no rules change |
| THE TRIM + GIFT PASS | Dec 16 2026 | [passes/trim-gifts.md](harbor/passes/trim-gifts.md) | THE CLAUDE.md TRIM (40,925 → 35.6 KB, nothing lost — `claude-md-coverage.mjs` checks every moved line verbatim); THE GIFT CHECK (the record, /admin's states, EQUIP FOR THEM once, SHOW AGAIN, the kid-simple reveal that a match can't mark SEEN, the ":]" name — docs/vault.md); THE GOAL SAYS ROOMS (docs/progression.md) |
| THE BOOT HANG PASS | Dec 14 2026 | [passes/boot-hang.md](harbor/passes/boot-hang.md) | the live JAYWALK daily RULES REFUSED (a FINISH ahead of its own last chunk — every daily tells the server only behind `proof-writer#settled`; the SDK's re-send = quiet `resent`) · THE BOOT HANGS (THE TIMER FRAMES; the worker never refuses a silent page; /js + /css revalidate; THE STALE COPY) · the Chromebook's right-click LOST TAP · THE FIREWALL = a $30 spend budget + Attack Mode; RE-PUBLISH: NO |
| THE SMALL FIXES PASS | Dec 12 2026 | [passes/small-fixes.md](harbor/passes/small-fixes.md) | THE GAME LOOK's AUTO at the real sunrise + sunset; ☰ STATS' avg players per tab; THE ONE-RUN LOCK covers every timing check (readers-writer) |
| THE TWO MORE GIFTS PASS | Dec 12 2026 | [passes/two-more-gifts.md](harbor/passes/two-more-gifts.md) | CLEVER GIRL + MISSING TIME; A GIFT IS OFFERED, NOT EQUIPPED; MEMBER Nº above MEMBER SINCE; THE ONE-RUN LOCK (one harbor run per machine) |
| THE STALL FIX PASS | Dec 11 2026 | [passes/stall-fix.md](harbor/passes/stall-fix.md) | THE ONE-OFF SG-F22 100 pinned (an unrastered capture — strip-match's one in-viewport capture of the pair); THE CAMERA RE-BAKES AT MOST ONCE AFTER THE REVEAL (the dock settles first) + THE WEATHER's BUDGET ON A SLOW MACHINE (the ChromeOS stall); THE SNAP + the finer narrow slim-card stills |
| THE TWO GIFTS PASS | Dec 10 2026 | [passes/two-gifts.md](harbor/passes/two-gifts.md) | PAID POOPER + ZARK LOPEZ; A SLIM CARD AT ANY HEIGHT (the renderer's uniform scale + stills picked by aspect); ONE DEPLOY AT A TIME's breach; ☰ STATS's stored empty lists (the row added by THE STALL FIX PASS — it was missing here) |
| THE NO-RED PASS + THE SMOKE GLOW | Dec 10 2026 | [passes/no-red.md](harbor/passes/no-red.md) | NO RED IS EVER CARRIED (the standing rule); the three harbor reds on f9aeea6e made deterministic (9g's fixed sleep, the storm's unseeded kinds — &zapseed, the station's song boundary); THE DEPLOY WATCH; THE SMOKE GLOW (epic, paid with the tube by UNBROKEN — TWIN ITEMS) |
| THE LEGENDS PASS | Dec 10 2026 | [passes/legends.md](harbor/passes/legends.md) | NO QUARTER + THE REAPER, THE SMOKE TUBE (THE TRUE RUN, grandfathered), ✦ PROPRIETOR ✦, every game card's tile = its neon mark
| THE SCHOOL-BOOK FIX | Dec 8 2026 | [passes/school-book-fix.md](harbor/passes/school-book-fix.md) | NEVER REVEAL UNBAKED (THE HARD CEILING 20 s), ONE THING AT A TIME, the lowest tier's cloud cap, A RE-FIT IN STEPS + THE ROUTE MEMO, THE HAND-OFF ('stall-handoff'), the satellite train's null, the evening vendor's stall gone for good, a return's Christmas pieces in its first frame, ONE light-blue controller mark, THE NIGHTLY BACKUP's PC copy (a stray CR in fetch.ps1 + the wrapper); no rules change |
| THE CHRISTMAS RAMP + THE BOARD TIDY | Dec 2 2026 | [passes/xmas-ramp.md](harbor/passes/xmas-ramp.md) | the speakeasy's strings + the two trees' lights build with the sign (whole strands, bottom-up, all lit Dec 15); the lighthouse's words; THE BOARD without its DAILIES tab (old links → SCORES) |
| THE XP SCREEN + THE RACE | Dec 1 2026 | [passes/xp-race.md](harbor/passes/xp-race.md) | THE XP SCREEN A + B, THE RACE (THE BOARD's first tab) + REIGNING CHAMPION, the champion's show starts quick + is seen after 5 visible s, WHERE IT CAME FROM; Group 0's three cloud reds |
| THE BOOT CLEANUP | Dec 1 2026 | [passes/boot-cleanup.md](harbor/passes/boot-cleanup.md) | the white flash (the launch pictures, NO LIGHT FRAME), NOTHING STARTS COLD (the TR-3B's stall), the tiers (a remembered step to 4 am, known causes, THE TIER row), the wheel + its reflection every painted frame, the boot 6,439 → 6,408 KB, BATTERY |
| THE CARD + TAP FIX | Dec 1 2026 | [passes/card-tap-fix.md](harbor/passes/card-tap-fix.md) | a card never fades through layers (the invisible swap, slim + full; the gifts' whole pictures), THE GHOST TAP (one swallow for every tap a control took), the solo room a held report kept open |
| THE CHAMPION + PANEL FIX | Nov 30 2026 | [passes/champion-panel.md](harbor/passes/champion-panel.md) | the announcement plays (the old rule's marks, every silent way), played / not played on /admin; CITY PREVIEW always in the owner's ☰, the direct links |
| THE CHRISTMAS PROMENADE | Nov 30 2026 | [passes/xmas-prom.md](harbor/passes/xmas-prom.md) | the big tree lit bottom-up at dusk, the presents growing, the bows, the trees' lights, the wheel, the first night; THE CHAMPION'S ANNOUNCEMENT seen only once its name showed |
| THE CHRISTMAS SIGN | Nov 30 2026 | [passes/xmas-sign.md](harbor/passes/xmas-sign.md) | the fir bank + the C9 bulbs behind the whole sign, the worn Santa hat, THE CHRISTMAS ARC; THE BOARD's dailies week = best 5 of 7; the tab row never slides under a finger |
| THE CHAMPION'S WEEK | Nov 29 2026 | [passes/champions-week.md](harbor/passes/champions-week.md) | BEST 5 OF 7 + the averages, THE CROWN COUNT, THE CHAMPION'S ANNOUNCEMENT, the "?", the inbox's four |
| THE HOTFIX PASS | Dec 26 2026 | [passes/hotfix-dec26.md](harbor/passes/hotfix-dec26.md) | ten small fixes: sound left behind (BORDERLINE, BREACH), PLAY NOW never moves, no lobby song on a solo start, the worker's cap spares the boot, the album's scenes, BREACH's picture at 383 KB, the server's housekeeping on quiet weeks, no new large file unseen, the refused clean-up |

### THE GAME START — REDONE (LOBBY FIXES, Nov 4 — passes/lobby-fixes.md; supersedes 2B's push through the door)
`core/room-show.js#START`: **FULL** (a room's first game + after a game change) = 5.0 s — the speakeasy's NEON sign powers down, THE GAME's OWN
SIGN ignites in the NEON pink at 0.56 s (tube by tube — `room-city.js#tubeDelay`, `rc-tube-on`), holds, the lines walk in from 1.5 s, the clean
fade at 4.3 s. **QUICK** (a same-game REMATCH — `host.js#rematch`) = 3.0 s — the sign lit at once, the walk-in at 0.25 s, the fade at 2.35 s. The
kind rides in the match id (`q…` — `startKind`); the game's clock = the tap + the start's length. No camera push, no layout read; reduced motion =
the lit sign + the fade. Look runs: `tests/integration/room2-look.mjs` (the beats at 300 / 900 / 1250 / 2300 / 4000 / 4700 ms + the quick start).

### THE ROOM NOTE (the owner's add-on, Nov 13 — the two-line "… IS ON — TAP TO WATCH (you're dealt into the next one)" slab read as a stuck message)
ONE LINE in a slim pill sized to its words, 14 pt above the dock (`.rc-note` in the `.nd-above` slot — css/title.css; lifted over the PLAY ring's
MID-DAILY / REMATCH pill; the title's own `.nd-note` steps aside in a room). **LIVE** "<GAME> IS ON · TAP TO WATCH" + a × (44 × 44 pt) that hides it
until the NEXT match (`nd:note-x` = `CODE:matchId` in localStorage — a refresh keeps it; storage blocked → the page's memory); the pill's body opens
the watch + THE MESSAGE "Watching <GAME> · You're dealt into the next one" ONCE a match. **IDLE** "ROOM CLOSES IN n MIN · TAP TO KEEP IT OPEN" (the
host) / "· A GAME KEEPS IT OPEN" (a guest) — the same pill, NO × (the host must see it). The words: `core/room-note.js` (PURE —
`tests/room-note.test.mjs`); `room-city.js#paintNotes` taps through the dock's pressTap (never a new import in this lazy chunk), repaints through
`afterTap`. E2E: the harbor group `roomnote` (job lobbyfix); shots: `rn-watch`, `rn-idle`, `rn-idle-mid` (+ `-day`) in `shots.mjs`.

## THE RULES FROM CLAUDE.md (moved Nov 13)

THE CLAUDE.md DIET (FR7 FIXES C, Nov 13): CLAUDE.md keeps ONE line per rule with a pointer here; the full text it held for this area
is below, VERBATIM (as of `48e3e157`). New detail goes in the sections above, not back into CLAUDE.md.

### The doc table rows (harbor + decisions)

| `docs/harbor.md` (+ `docs/harbor/passes/`, one log a pass — its INDEX) | **CITY 2.0 — THE HARBOR** (`?city=2`): the bible — size rules, camera + layout, bakes + memory, lanes, budgets, THE FILE MAP, KNOWN ISSUES, the standing rules' full text |
| `docs/harbor/decisions.md` | the owner's CURRENT City 2.0 decisions (short; `docs/harbor/plan.md` = the dated archive) — **read first in a Harbor pass**; Step 0 updates it |

### Phone first, unzoomed + Desktop comes free

- **Phone first, unzoomed (the owner's standing rule, Oct 27):** window scenes + people (and everything else) must READ ON THE PHONE AS-IS,
  UNZOOMED. Before building a detail, check it against its real size on the iPhone (a speakeasy window is ~40 pt wide); a detail that
  can't be seen there (fingers, a figure in the dark behind, small props, crust textures) is NOT built — make it bigger, bolder, a clear
  silhouette + one bright accent, or drop it. Judge every look review at 390 / 402 / 430 without zooming in.
- **Desktop comes free (the owner, Nov 1–2 — DESKTOP):** every feature, holiday + event is built + judged for the PHONE only; a desktop, an iPad
  sideways or a phone sideways get it through the shared city + THE DESKTOP CAMERA (core/harbor-layout.js#DESK) — never a desktop-only piece
  or a second version. EVERY pass checks ONE desktop size (1440×900: shots.mjs `--sizes pass`) beside the three phone widths + fixes what
  breaks there; sideways + iPad only in a desktop pass + FR6 (`--sizes desk-pass`). docs/harbor.md#the-camera--the-layout-part-1-numbers.

### City 2.0 — its standing rules (as they stood)

- **City 2.0 (THE city) — its standing rules, one line each** (the full text: docs/harbor.md#city-20-in-claudemd--the-full-text; the
  owner's CURRENT decisions: **docs/harbor/decisions.md** — read it before a Harbor pass; plan.md is the archive):
  - THE WINDOW RULE: every window moment enters by its own motion or the blind cycle (core/harbor-moments.js#ENTERS_BY_MOTION).
  - THE WINDOW STANDARD (the owner, Oct 31): the shadowboxer + the boss's TV room are the bar for every window scene — one real light in the room, its shadows, smooth eased motion, that quality.
  - THE PEOPLE RULE: nobody appears or vanishes in view on the promenade (core/harbor-witness.js#rejoinVisits, people.js#guard).
  - THE SOLIDS: every solid thing on the promenade is ONE registry (core/harbor-solids.js) — every walk goes round it.
  - NO LAMPPOSTS: the implied lamps; the light in ONE pure module (core/harbor-light.js; NEW light default, `&light=old` for A/B).
  - NO TRAFFIC DURING THE LEGENDARIES (core/harbor-legend.js#trafficHold); every vehicle planner reads it.
  - THE WIND IS ONE STATE (core/harbor-wind.js → scene.js#WF once a frame): anything that moves in the wind reads it (gusts roll from upwind).
  - THE BEAT: the lights follow the song's grid; a TRUSTED GRID ALWAYS PUNCHES; the kicks only calibrate the lead (core/harbor-beat.js).
  - 3D only as BAKED sprites (scripts/bake-model.mjs); lettering nothing passes in front of → THE CRISP LAYER (crisp.js).
  - Every force flag has a panel row (core/harbor-remote.js; tests/harbor-remote.test.mjs greps for strays).
  - Every canvas through `safeCtx` / `ctx2d` (ui/canvas-safe.js) — counted by the memory guard; a new canvas needs no registration.
  - THE CITY TIMETABLE (core/harbor-schedule.js) holds EVERY timed thing (SCHED moved the older systems in; tests/harbor-sched-strays.test.mjs
    fails on a stray time in a planner; THE GOLDEN TABLE — tests/fixtures/sched-golden.mjs — proves a move changed nothing). THE SHOWCASE DIAL
    (core/harbor-showcase.js — `showcase`, HIGH now) shapes the legendaries + the medium tier; the billboard's hints = the `billboard.*` queue;
    THE DAY CHART (/daychart + /admin) shows any day from the planners; THE TIER TABLE (core/harbor-tiers.js) every NEW per-phone number.
  - THE WINDOW SCENES ARE TIMETABLE ROWS (WINDOWS, Nov 1): scene.<id> (window, hours, nights, rarity, glow; `rotate: true` = seeded slots — the
    bookie) read by core/harbor-scenes.js; a NEW scene = its row + core/harbor-<id>.js + its painter in windows.js#SCENE_PAINT; after hours the
    scene rooms + the edge windows keep their SHADES DOWN glowing in their colour, lights out one at a time 2–4 am (windows.shades); the old
    scenes RETIRED behind windows.old / &force=old-windows (core/harbor-moments.js#RETIRED).
  - THE RADIO (CITY CONTROLS A — docs/harbor/passes/city-controls-a.md): the owner's controls; a row with a `jack` in the timetable = a jack
    on the desk; the SERVER checks the ROLE per action (core/harbor-radio.js#ROLES: owner · crew) + writes + audits every moment; a fired
    moment plays ONCE (scene-radio.js), never the preview panel's loop; only a server yes loads the radio (radio-gate.js). CC-B: THE INTERCOM
    (the owner's voice: audio/intercom.js — the clip an hour via /api, held in a game) + THE CREW (granted by the owner; ONE RADIO PER LOBBY —
    core/harbor-radio.js#radioHolder; their sky moments dormant until LOBBY 2.0) + PRESETS + the room push (api/_lib/push.js, VAPID env vars).
  - THE LOAD (THE LOAD FIX, Nov 6 — docs/harbor.md#performance): the boot screen holds until THE CITY's reveal (ONE fade; its unlit sign =
    the title's spot — keep index.html #boot + title.css .nd-sign in step); ONE CAMERA ON SCREEN (scene.js#holdStart: a re-layout after the
    reveal holds the picture, then cuts — never the old bake under the new signs, never a dissolve); proof: wk-load.mjs + the `load` group.
    THE BOOT BUDGET (LOAD FIX 2): what loads before the reveal is budgeted (tests/integration/boot-budget.json — raising it = a decision a pass
    names); THE BOOT PRELOAD = index.html's GENERATED list (`node scripts/build-boot-preload.mjs` after a module's imports change); no audio
    before a tap; after the reveal nothing in the sky changes by a cut (clouds.js); measure: `boot-time.mjs` (docs/harbor.md#performance).
    THE BOOT WATCHDOG (LOAD FIX 3): inline in index.html, ahead of every module (`window.__boot` — a module can't watch the graph it dies with):
    the graph failing → at once, no reveal in 12 s ON SCREEN → a BOOT HANG report to /admin + ONE reload (never a loop) + TAP TO TRY AGAIN; THE
    HANG WATCH starts there at boot (the scene only feeds it); proof: the `load` group's BOOT SAFETY NET + `wk-freeze.mjs` (docs/harbor.md#performance).
    LOAD FIX 4 (Grok's boot audit): THE REJOIN LIMIT (the boot waits ≤ 8 s ON SCREEN for Firebase + the room, then the city + REJOIN — app.js#boot,
    room.js#pendingResume / cancelResume: ONE attempt); EVERY dynamic import through THE SKEW WRAPPER (`lazyImport(import('./x.js'), 'x')` —
    ui/lazy-import.js: a new deploy → ONE reload, never in a match being played; tests/lazy-import.test.mjs fails on a stray); the boot's gates
    in VISIBLE time (ui/onscreen.js — never a plain setTimeout / wall-clock age for a boot wait); no regex lookbehind (safari-floor.test.mjs).
    LOAD FIX 5 (the owner's DOUBLED CITY, Nov 11): THE BOX GATE — EVERY camera / box change on EVERY path goes through the ONE gate
    (scene.js#boxCheck / boxLook → onResize → build → layout → holdStart: the layer's ResizeObserver from the FIRST frame, the reveal waits for a
    city built for its box, a look once a second + at every return; the held picture's safety in time ON SCREEN) — never a second canvas resize;
    THE GUARD = NO TWO CAMERAS (`node tests/integration/wk-double.mjs` — WebKit, every path; the harbor `cameras` group; a new path = its row in
    tests/integration/kit/two-cameras.mjs — docs/harbor.md#performance).
  - Debug + preview flags: `&debug=1` (strips at the TOP), `&dpr=3` (look only), `&bench=1` (THE PHONE BENCH), `&force=…` (a legendary
    from a link waits for the reveal + a tap; `&lgnow=1` at once) — docs/harbor.md.

### THE ROOM IN THE CITY + MAKE HOST + ONE ACCOUNT, ONE ROOM

- **THE ROOM IN THE CITY (LOBBY 2.0 A + B):** in City 2.0 THE OLD LOBBY SCREEN IS RETIRED — the room lives in the city from the join to the podium
  and back (the old lobby screen + lobby.js went with City 1.0 — CITY 1.0 OUT). LOBBY 2.0 B: THE GAME START (meta/go — LOBBY FIXES: the game's own pink sign lights, the walk inside, a fade — 5 s FULL / 3 s for a same-game REMATCH, the kind in the match id,
  `core/room-show.js`), THE CITY PAUSE (a match on screen = the city destroyed + rebuilt after), the walk back out + THE WINNER's BANNER PLANE (meta/back
  — `screens/room-banner.js`), THE REMATCH VOTE (rooms/{CODE}/rv/{uid}), ONE SHEET STACK (`ui/layers.js` — every pop-up opens on top); docs/harbor/passes/lobby-2b.md.
  A City 2.0 room's waiting part IS the live city — app.js routes it to the title (never reloaded);
  `screens/room-city.js` (+ room-dock / room-guests / game-options) puts the players in TWO LINES OF 4 at the door (`core/harbor-room.js` +
  `room-lines.js` — derived from rooms/{CODE}; each keeps their line: `players/{uid}/ln`); docs/harbor/passes/lobby-2a.md (+ B's hand-off).
- **MAKE HOST + THE CREW SWITCH LIVE (SHELL 2.0 B2):** the host hands the room on from a player's card (`room.js#makeHost` — in the room, to an
  ONLINE player; the rule validates `meta/hostId` → a live, online, unkicked player; `meta/hostBy` → both phones say it); the owner's CREW switch on a
  card stamps `rooms/{CODE}/radioCrew/role/{uid}` → that phone's radio loads / goes at once (`radio-gate.js#fresh` / `drop`).
- **ONE ACCOUNT, ONE ROOM (LOBBY FIXES):** a profile holds ONE seat in ONE live room (`seats/{pid}` — `js/seat.js`: MOVE HERE · CANCEL on the second device); the SERVER credits a profile once per match (the worse seat) and never for two overlapping matches (`core/progress.js#overlaps`). Your NAME + COLOUR are edited at the top of CUSTOMIZE YOUR CARD only (`js/profile/edit.js`).

### FRIENDS C

- **FRIENDS C (docs/harbor/passes/friends-c.md):** a fired radio one-shot plays ONCE per tab (`scene-radio.js` — `nd:rd-seen`; a hold comes back);
  THE INTERCOM plays on every phone at ONE server-clock moment (EVERYONE 50 s ahead; scheduled on the audio clock; late = mid-way, never from the
  top); the show (flyby / air show / missing man) draws AFTER every weather layer (`skyfx.js#showOver`) — no show moment hidden by weather;
  THE BLACK HELICOPTER = the medium tier's night helicopter pass (`air.js#blackPlan`, `scripts/bake/blackhelo.mjs`, a jack + `&force=blackhelo`);
  a cartridge's whole module graph is preloaded at once (`js/games/preload.js` + the GENERATED `preload-graph.js` — `node scripts/build-preload-graph.mjs`
  after a game's imports change; a test fails when stale), the lobby wires the playable ones 4 s in.

### THE HOLD'EM BILLBOARD (CITY FIXES)

- **THE HOLD'EM BILLBOARD (CITY FIXES):** the roof board's BASE POSTER (`core/harbor-holdem.js` — the timetable's `billboard.holdem` default — NOW OPEN from its `open` day, 2026-11-11 (HOLD'EM IN THE CITY; COMING SOON before it, the billposter's ONE paste is the change), the owner's /admin → THE BILLBOARD switch through the cached feed, `&force=billboard-holdem`); the messages still interrupt; the billposter pastes it once then stays home; painted in code (`holdem-art.js` + GENERATED path lettering — `scripts/build-holdem-art.mjs`); the board itself ~15 % bigger (`harbor-layout.js#BILLBOARD_SCALE`).

### JAYWALK CARDS + THE TRI-VISION

- **JAYWALK CARDS + THE TRI-VISION (Nov 12–13 — docs/harbor/passes/jaywalk-cards.md):** **THE JAYWALK CARDS** = SONIC BOOM · CLOSE ENCOUNTER (rare) +
  RIGHT OF WAY (legendary), built like REDLINE (`fx/jw-cards.js` + PURE `jw-specs.js`), lab n 217–222 — DORMANT until JAYWALK pass 6 (its marked place in
  `api/_lib/catalog.js`). **THE TRI-VISION**: the roof board TURNS HOLD'EM ↔ JAYWALK every 45–60 s by ONE PURE clock (`core/harbor-trivision.js` — the same
  face on every phone; `billboard.trivision` + `billboard.jaywalk` rows; the slats on the crisp layer, the first JAYWALK face BY A TURN, the billposter
  stays home; /admin → THE BILLBOARD's JAYWALK row). **THE LOBBY GETS IT LIVE**: EVERYONE's intercom + EVERYONE's / the city's sky moments start 10 s
  after FIRE and the server ALSO writes each into every OPEN room's `rooms/{CODE}/radio` (STOP / CLEAR / moves reach the copies; a room phone merges the
  poll's + the room's copy by id — played once; THE CLIP AHEAD); a phone only on the city = its 5-min check-in. **THE ANALYTICS LOADER**: Vercel's plain
  script injected AFTER the page is up (`ui/analytics.js` — index after the reveal, board, 404; never the boot, localhost, the emulators, `&test=1`,
  previews or robots; the worker passes `/_vercel/*`). **THE LONG NIGHT's RULE**: every module the scene creates is destroyed in `scene.js#destroy()`
  — its canvases freed AT ONCE (`ui/canvas-safe.js#freeCanvases`); the title halts the city at once, its teardown after the fade (proof: harbor
  `longnight` + `wk-longnight.mjs`). **THE ERRORS GROUP**: robots never report (`core/bot-ua.js` — the phone + `api/log.js`); a room write refused just
  after losing the host = "no longer the host", never the re-publish alarm (`firebase.js#setHostGone`). **THE CHAT FALSE ALARM** (Nov 13): no chat
  write once out of the room (`chat.js#mayWrite` → `chat/logic.js#canChat`, the leave read through the `globalThis.__nsRoomGone` hub); one already on
  its way = "no longer in the room", quiet (`room.js#leftRoom` → `firebase.js#setRoomGone` → `core/rules-lag.js#quietRoomRefusal`; tests/errors-group).
  **THE FIRST TAP** (Nov 13): every dock button (title + room) acts on its own pointer-up, its press at once (`.is-press`), its work one frame
  later (`ui/tapwatch.js#pressTap`); proof `wk-docktap.mjs` (WebKit, a cold load, ONE tap each, the rescue off).

### HOLD'EM IN THE CITY

- **HOLD'EM IN THE CITY (Nov 11 — docs/harbor/passes/holdem-city.md):** HOLD'EM's skyline sign in GRIDLOCK's spot (a ROW's slot rule counts LETTERS — the apostrophe
  tube rides along, a vertical sign counts it; `signs.js#lettersRow` sized by the real advance; night casino red, the day face gold on felt). THE HOLD'EM BOARD
  `holdem-tw` = TOURNAMENT WINS, KOs the tie-break, then the earlier — ONE sort value (`boards.js#tieSort`), the counters ONLY from the dealer's record
  (`match-report.js#holdemCounters` — CASH never counts), the row in the same update as the stats; its tab = its one board (`boards.js#tabBoards`); the
  back-fill = /admin → THE BOARDS (`core/board-fill.js#holdemFromRecords` — each result keeps `ko` from this pass on).
  **B2:** every corner button's TAP AREA is 44 × 44 — an absolute `::after`'s inset counts from the PADDING box (− the 1 pt border); the harbor `tapfit`
  group probes the real hit area (`kit/corner-probe.mjs`). **B3:** THE PODIUM's BACK TO THE ROOM is the frame's last piece, STICKY at the screen's foot
  (`ui/final.js` — every game; `--fin-bg` = its solid backing, a game whose podium sits on its own look sets it) + MORE BELOW while it scrolls on.
  **B4:** EVERYONE TIED = a DRAW for every game (`core/night.js#nightPoints`): ALL TIED on the podium (no sting / banner plane), game night 2nd-place points
  each, the server rank 1 + no win (the room check accepts the old 3 each too); a PARTIAL tie unchanged (3 + a win each).

## CITY A (Nov 14) — what the city's bible gained (detail: passes/city-a.md)
- **THE CARRY (THE PHONE KEEPS ITS FILES):** `/file-hashes.json` (`node scripts/build-file-hashes.mjs` after ANY change under js/ css/ assets/
  data/ — `tests/file-hashes.test.mjs` fails when stale) — the worker keeps each build's list and carries every unchanged file from the old
  build's cache into the new one; only the changed files download. `/audio` is kept BY VERSION in `na-audio-v1` (a song's whole copy on its
  second page load; range requests answered from it). ONE DEPLOY AT A TIME + THE EDGE CACHE unchanged.
- **THE CATCH-UP RELOAD WAITS FOR A RETURN:** a gone build answers `mix` and queues its ONE reload for the next visibilitychange → visible —
  never mid-tap, mid-match or with a pop-up open; each one logged to /admin's reports (kind `reload`).
- **THE TRI-VISION:** the slats hold the new face until its bake has landed (`triProgress`; `billboard.trivision.holdMax` 20 s = the cap only);
  by day the crisp poster copy CUTS back after a swap (its crossfade showed the old face — THE BILLBOARD FLASH); `triClock(…, faces)` = N faces.
- **NO TRAFFIC DURING THE FIREWORKS:** a show is a traffic hold (`trafficHold({ kind: 'fireworks', t0, len })` via `ctx.trafficLegend` /
  `trafficHoldNow`); the lane sims are keyed on the hold's start AND end.
- **THE BOSS'S SHADOW:** ONE size (no 1.35× while soft) — his walk by the blur + the fade.

## CITY B (Nov 14–15) — what the city's bible gained (detail: passes/city-b.md)
- **THE SIGNS:** every sign + the speakeasy blade read ONE roster (`core/harbor-neon.js#signRoster` — `GAMES[].playable` + JAYWALK, on the
  signs as if released); NO NAMED SIGN IS EVER DARK; OVER / CLOCK + JAY / WALK always two stacked lines (`SIGN_SPLIT`). THE HOTEL
  BLADE (`n-blade`, `rot: 'hotel'`) rotates its own names (PRISM · HOLDEM · JAY / WALK — `signText`, `SIGN_SPLIT`), never the speakeasy blade's
  game that week (`hotelAvoid`); the phone's own spots fill before a panorama's extra blades. Timetable: `signs.shuffle`.
- **THE SPEAKEASY BLADE's WEEK:** `bladeStyle` = { kind (enamel · neon · bulb), font, panel (10 saturated), bulb (6 colours), letter (≥ 4.5 : 1
  on the board day + night — `bladeLetterCol`) }; the kind, font + panel never repeat two weeks running; `&blade=<kind>-<font>-<panel>-<bulb>`.
- **THE TRI-VISION'S THIRD FACE — THE DROP:** `drop-art.js` (code-drawn, lazy, self-lit at night, violet by day); `dropShow` = 14 days from THE
  DROP's go-live day (the cached feed's `radio.drop` ← `progress/dlive`), the owner's ON · OFF · KEEP ON (`city2/billboard.drop`); `triFaces` = the
  live faces in order (two or more turn); a painter loads only when its face is up; `&force=billboard-drop`. Timetable: `billboard.drop` { days }.
- **THE GLOW WANDS + STICKS:** the party dancers' wands (`wands.js#drawWands`) a thick tube + a near-white core + a two-layer bloom; the
  trick-or-treaters' sticks a coloured halo + a white-hot core at night (folk.js `glowTint`).
- **THE BOOT TRIM:** the boot back under 6,500 KB by deleting pass-history comment blocks; `scripts/comment-only-diff.mjs <ref>` proves a
  comment-only change (the code byte-identical).

## CITY D (Nov 15) — the skyline + THE DROP's face — passes/city-d.md
- **NO GAME TWICE**: the four named signs — roof A, roof B, the hotel blade + the speakeasy blade's weekly game — show FOUR DIFFERENT games every night
  (`core/harbor-neon.js#assignSigns`: the roofs skip the speakeasy blade's game too — the week's, then a Monday morning's last week's — around the
  hotel blade's pick); a repeat only if names < signs, never a dark sign. **THE HOTEL's VERTICAL SIGN** (`n-blade`) = PRISM / HOLDEM only (no `split`).
- **THE DROP's face is judged on the 4 am ET streak day** (`core/harbor-trivision.js#dropKey` — the scene passes its clock to `triFaces`): the board's
  own key is its WORK DAY (yesterday until the billposter's evening turn), which kept THE DROP out of the rotation on its go-live day.


## THE BOOT TRIM (THE DEC 15 PASS — THE SAY CHEESE PASS) — a comment moved out of the boot files, verbatim

THE SAY CHEESE PASS's THE SEAT THAT ENDED (`room.js#seatLost` + the quiet kind `seat-lost`) added ~1.9 KB to the boot graph; one pass-history
comment block moved here word for word (code unchanged — CITY G's way), so the static list ends the pass under where it started.

### js/core/harbor-legend.js — THE MUSIC POWERS DOWN (was its lines 126–142, inside the TR-3B's timeline)

```
  // THE MUSIC POWERS DOWN as it nears — a record player losing power (POLISH 4, the owner's iPhone: "it doesn't do that weird drone
  // down … and slowly get back up to speed"): the SPEED + PITCH sag first while it's still LOUD (3.5 → 10.5 s: an audible drone-down,
  // never under 0.5 — iOS Safari mutes a media element below half speed), only then muffled + faded to a hum (8.5 → 12.5 s); after the
  // jets the VOLUME comes back first (38.6 → 40.4 s) at the low speed, then it SPINS UP slowly (39.4 → 45.5 s) as the filter opens
  // (8b1 — THE DRAIN MADE DRAMATIC (plan.md 6b note 2g): the speed + the pitch sag DEEP (to ~0.56 — never under 0.5, iOS's floor) with a
  // heavy WARBLE on top (a wow + a flutter, deepening with the sag), a CLOSING low-pass (to 900 Hz — a phone still hears it muffled),
  // HELD LOW but audible (½ volume) while the craft is overhead; near silent only under the jets' roar (31 → 38.6 s: the lost time
  // made up there); then the volume back first, the spin-up slow, the filter opening — DRAIN below)
  // (8b2 — THE OWNER'S IPHONE: the AUDIO panel read NOT SOUNDING through it, and again with the raised floor — the bend ALONE kills the
  // song: iOS Safari stalls a media element whose playbackRate changes. Oct 25: THE TAPE STOP IS IN WEB AUDIO now (audio/tape-stop.js: a
  // decoded slice of the song on a buffer source, its rate ramped — no iOS floor), so the drain goes DEEP again: the speed + pitch sag to
  // ~0.5 ×, a warped-record WARBLE made by two oscillators on the rate (`wow` / `flutter` here are their depths, fractions of the rate: a
  // 0.55 Hz wow ± 2.5 % + a 1.9 Hz flutter ± 0.8 % while held — `rate` is the BASE, no wobble in it), a LIGHT duck (−3 dB overhead; a
  // little more under the jets' roar) and a PARTIAL low-pass (2.2 kHz: duller, never gone); after the jets the volume first, then the
  // slow spin-up as the filter opens; the song goes on from where the tape got to)
  // (C2: the jets came ~5 s sooner — everything round them is measured from CHASE.t0 (J) + JETS_GONE (G): the hush under the roar
  // J − 3.5 → J − 0.5, the volume back G − 0.3 → G + 1.5, the spin-up G + 0.5 → G + 6.6 — the same shape as before, earlier)
```

## THE BOOT TRIM (CITY H1) — comments moved out of the boot files, verbatim

CITY H1 spent ~7 KB of THE BOOT BUDGET (THE SQUEAL's doze in `audio/engine.js`, the roof board's newest face, LEAVE on the dock); NEON PAR's
go-live needs ~6 KB + 1 file, so two long comment blocks moved here word for word (code unchanged — CITY G's way).

### js/core/harbor-promenade.js — the promenade's layout history (was its lines 62–95, inside `PROMENADE`)

```
  // FP — THE RE-LAYOUT (the owner approved the sketch, Oct 23): FURNITURE ON THE EDGES, AN OPEN FLOOR IN THE MIDDLE, THE FRONT EDGE
  // CLEAR. THE BACK ROW along the curb, a steady street rhythm: maple (beside the blade) · tall lamp · [the crosswalk's landing, open]
  // · maple with the BENCH under it · a planter · tall lamp. THE OPEN FLOOR: clear cobbles from the shopfront to the right edge, the
  // MEDALLION at its centre (roughly under the wheel), the CART on its open right side. ONE big framing maple at the far right edge.
  // THE FRONT EDGE: only two short warm globes, one at each corner (the speakeasy's corner + the right edge). ONE crafted planter
  // tucked against the speakeasy's corner, beside the side wall (never in front of the door or the shop window).
  // (at phone size the strip is ~70 pt deep, so depth stacks on screen: no curb tree may stand in front of the two stop lights or
  // the crossing (f ~0.58–0.76), and the framing maple's crown covers the right quarter — so the back row's trees + bench sit LEFT
  // of the crossing, beside the blade + under the wheel's deck, its second tall lamp right of it; the sketch's curb planter would
  // stand hidden behind the framing maple — the ONE crafted planter is the speakeasy's corner one)
  // FP2 — THE OWNER'S TWEAKS (Oct 24): the red curb maple beside / behind the DOUBLE AGENT blade is GONE (the corner clean, the wheel's
  // left leg shows again); the corner URN is gone (the promenade has no planter now — the speakeasy has its window boxes + ivy;
  // props.js#drawPlanter stays for later); THE MEDALLION moves to the middle of the open floor, in front of the crossing (~265 pt at
  // 402); THE CART rests LEFT of it (~200 pt); THE BENCH + its tree shift LEFT (~160 pt: the cart's umbrella never hides the bench —
  // tested) and that tree is a FLOWERING CRABAPPLE (pink-white blossom in spring — spring reads again; golden autumn + red fruit).
  // So the back row is: crabapple with the bench · tall lamp · [the crossing's landing] · tall lamp. The framing maple keeps its
  // own colour (v: the BLAZING ORANGE mix — core/harbor-trees.js#MAPLE_AUTUMN 1, "the big one on the front walk").
  // PF — THE FINAL LAYOUT (the owner, Oct 24; the cart is back since FP3b — the vendor spot): THE BENCH +
  // ITS CRABAPPLE move to where the cart's umbrella stood — just LEFT of the crossing, a little FORWARD, the tree bigger (the DOUBLE
  // AGENT blade free, the tree shows); THE TALL LAMPS a matched PAIR FLANKING THE CROSSING (symmetric about its centre, 0.6675 — just
  // outside the two stop lights: the crossing framed + lit, the bench in the left one's light); the two short globes stay at the
  // front corners; nothing in front of the shopfront or the blade. THE CENTREPIECE is a brick PAVING INLAY now (props.js) on the
  // crossing's axis, a little further back (z 43.4 → 44.8) — inside both flanking lamps' pools. THE MAILBOX by the front curb, right.
  // PROM — THE PROMENADE, FINAL (the owner, Oct 28 — LOCKED): NO LAMPPOSTS (the tall pair + the two front globes gone: the implied lamps
  // behind the viewer light it); THE FRAMING MAPLE moved BACK (f 0.888 z 38.2 → f 0.875 z 42.0 — its whole crown shows); THE CAB STAND
  // bench at the FRONT CURB in front of it, facing the street (`cabStand`); THE WATER BENCH back at the crabapple, turned to face the
  // harbor (`bench`, face 'water'); THE COMPASS bigger + forward (z 44.8 → 42.6); THE VENDOR CART to the front-middle LEFT of the compass
  // (f 0.805 → 0.5); THE HYDRANT to the LEFT CURB (f 0.035), framing the corner
  // C4b — THE LAYOUT (the owner, Oct 28 — review-4 §C3 option C, the giant off): THE COMPASS LEFT to f 0.515 (the crosswalk clear of
  // every remaining centrepiece: its ring's right edge 250 pt vs the crossing's near edge 251 at 402), THE WATER BENCH back in front of
  // the crabapple (f 0.42 — no centrepiece hides it), THE FRAMING MAPLE + THE CAB STAND to the RIGHT EDGE (f 0.875 → 0.9, its leaves 1–4
  // pt inside the screen's edge at 390 / 402 / 430; the bench the same 0.70 u: f 0.9025; the maple keeps its crown — `seedF`, the plan's
  // seed from its old spot), THE CART in the middle (f 0.69 — between the compass + the cab bench), wheeled up from BELOW THE DOCK
  // (`from: 'below'`: across the front street + over the curb at its spot)
```

### js/screens/harbor/remote.js — THE PREVIEW PANEL's header (was its lines 1–35)

```
// CITY 2.0 — THE PREVIEW PANEL: the owner's test remote (docs/harbor.md#the-preview-panel). ?city=2 only: title.js imports this
// module after the city's first paint, never on the default city.
//   everyone on ?city=2   reads city2/live (server-written: /api/admin cityLive / cityClear) — CONN (Oct 28): through the cached
//                         GET /api/admin?live=1 every ~5 min while the city is visible + focused (no database socket; ≲ 5 min to arrive —
//                         THE CDN HOTFIX, Nov 12: each poll is one of Vercel's free million edge requests);
//                         admins keep the live listener (firebase.js#want('admin')) — and plays
//                         its state in sync from its startAt (the scene's remote(): the clock runs from there, a sky piece's
//                         first flight starts there) until CLEAR or `until`; then the real city again. A node whose startAt is
//                         still ahead (C2: the panel's DELAY) waits for it — every phone starts on the same beat
//   the owner (admin)     9d: the ☰ menu's ADMIN row (its bottom) opens the sheet — the TEST pill is gone from the screen; while a
//                         preview is on, a small dot on ☰ (JUST ME green, EVERYONE pink) + the row says what ("JUST ME · 10/27 22:30")
//                         with a CLEAR beside it. JUST ME (this phone, kept for the tab) or EVERYONE ON CITY 2 (a draft, sent with
//                         SEND TO EVERYONE); every row comes from core/harbor-remote.js
// 9d — THE ADMIN PANEL (the owner, DECIDED): a pinned NOW bar at the very top, always open — TIME first (the date + time, the quick
//                         chips, the date's holiday chips, MORE TIME), the WEATHER's chips, JUST ME / EVERYONE + CLEAR ALL; RECENT; the
//                         sections by use (core/harbor-remote.js#SECTIONS); every row's hint on a line under its label
// The state on this phone: JUST ME (if any) wins over EVERYONE's; nothing at all = the real city.
// NEON PASS 5 — A LINK'S OWN SETTINGS WIN: opening a link that carries its own preview flags (&when, &force, &speed, &wx, &scene…)
// drops a stored JUST ME state (a refresh of the same page keeps it); while JUST ME is on the pill says so + a one-tap ✕ beside it.
// CITY 2.0 MUSIC: force a mood (part of the state, so EVERYONE's phones follow too), SKIP TO THE NEXT SONG (this phone), the song now.
// C2 — THE PANEL REWORK (the owner, Oct 25: "very busy and unorganized"):
//   FULL SCREEN       a full-screen glass sheet on a phone (the safe areas kept), a large centred one on a desktop
//   THE DELAY         nothing changes while the sheet is open: JUST ME's taps QUEUE (the status says so); closing the sheet starts a
//                     3-2-1 chip beside the pill (NOW / 3 S / 5 S, remembered on this device) and then the whole queued state
//                     starts at once — its time jump, its sky pieces' first flights, its weather, its toggles, all from that moment.
//                     Reopening during the countdown CANCELS it (what was queued stays queued — close again to start it).
//                     EVERYONE: SEND pushes the server's startAt by the delay; every phone (the owner's shows the chip) starts then.
//   SEARCH            one box over every row (label, hint, keywords, group, section); the sections with hits open, the rest hide
//   RECENT            the last rows fired (6, remembered on this device); one tap fires it again (the sheet closes, the countdown runs)
//   NINE SECTIONS     SKY · LEGENDARY · PEOPLE + WORKERS · WILDLIFE · HARBOR · WEATHER · TIME · LIGHTS + MUSIC · TOOLS (R.SECTIONS),
//                     collapsible, the open ones remembered; inside, blocks: the panel's own controls + one per event group
//   THE MODE          JUST ME = green, EVERYONE = pink: the sheet's top edge + the chips + the pill's dot + the countdown chip
// The DOM keeps the old hooks: every section AND every block is a `.hr-sec` whose first `.hr-h` is its name (MUSIC, …); the
// blocks carry the old category ids in data-cat (sounds, music, lights = PULSE, tools, party, time, weather, holidays + each
// event block its area); openCats() takes a section id or an old category id.
```

### js/firebase.js — the no-socket clock's two fixes (was its lines 227–236, above `TIME_SAMPLES`; moved by THE BOOT HANG PASS, Dec 14 — its
Group 0 added THE DROPPED-LINE COUNT (`drops` + `PROOF_W`, ~600 B) to this boot file; this block pays for it, code unchanged)

```
// DESKTOP Group 2 — THE PARTY-SYNC FLAKE (3 cloud runs: three phones' timelines 65–104 ms apart on ONE machine). The cause: each sample
// was timed with Date.now() around `await fetch` — on a busy page (the city's bakes, a slow phone, the cloud's 2-core runner) the reply is
// PROCESSED late, so the round trip looks long + lopsided and the offset is biased by about −(the delay)/2, always the same way (PS_CPU=6
// reproduced it: −149 ± 150 ms). NOW each sample is timed by the browser's NETWORK clock (Resource Timing: requestStart → responseStart,
// stamped off the main thread; mapped onto Date.now()'s clock), with Date.now() only as the fallback; up to TIME_SAMPLES samples on idle
// turns, stopping early on a clean one; a later round only replaces the clock with a SHORTER round trip (or after 10 min); a REFINE round
// ~6 s after the boot when the first one's best was slow. Proof: e2e-harbor partysync (+ PS_CPU=6).
// SPEED PASS B — E3 (review-6.md: /api/time was the biggest per-phone invocation source — 5 at boot, 5 more at 7.5 s nearly always, 5 per
// return from the background ≈ 40/h for an app-switching title phone): 3 samples; the refine round only when the boot's best was ≥ 80 ms;
// "back on screen" re-syncs only when the last sync is > 10 min old (the faster clock is kept 10 min anyway). Proof: e2e-conn THE CLOCK.
```

### js/screens/harbor/scene.js — 9c THE CRISP LAYER + THE TRI-VISION notes (were its lines 1005–1017 and 1299–1307; moved by THE BOOT HANG PASS,
Dec 14 — its Group 1 added THE TIMER FRAMES + the loop's line in THE BOOT HANG row (~2.6 KB) to this boot file; these pay for it, code unchanged)

```
  // 9c — THE CRISP LAYER (crisp.js): the speakeasy's BLADE (its board — the bake's own step re-run at full dpr + its snow cap; the lit
  // letters + the bulbs are speakeasy.js's), the EST. 1924 DATE STONE and the speakeasy's ROOF BILLBOARD's poster by day — each crossfading
  // with the city's re-bake. Off while a worker is at it (the painters, the billposter, the bulb man: a layer over the city can't go behind
  // them), &force=no-crisp, a desktop at DPR ≤ 2; tier 0 (the low-power state).
  // NIGHT-C — THE ROOF SIGNS AT 3× (the owner, Oct 29 5:33–5:35 pm — DECIDED; decisions.md §13): the tower roof signs (the game names on
  // the word towers — whichever stand tonight) on the crisp layer at the phone's full dpr — THE WHOLE SIGN: its HOUSING (the cabinet, the
  // frame, the stand down to the roof — signs.js#drawHousing, the bake's own drawing; the beacon's post above the cabinet stays the city's,
  // the live beacon blinks there) and its LIGHT (neon.js#drawOne — the SAME code the city draws it with, so every effect routes through:
  // the hourly modes, a burnt-out letter, the restart flicker, the party's punch + colours, the spill down its frame — added onto the city
  // like the city's own neon, CSS plus-lighter). The city's own copy fades as the crisp one shows (neon.setCrisp — additive, so the sum
  // stays the sign). THE WHOLE-SKY RULE: whatever passes IN FRONT of the skyline makes the crisp copy yield to the city's (a crossfade,
  // never a pop): rain / snow falling, fog, a storm, a legendary (its drain + the blackout), the drone show, a helicopter or its beam over
  // the sign. Tier ≥ 1 (THE TIER TABLE's roofCrisp — tier 0's neon is one baked image); &force=no-roof-crisp = the A/B.
```

```
  // THE TRI-VISION (Nov 12 night — core/harbor-trivision.js; the owner: "the slats turning like a real tri-vision sign"): the roof board turns HOLD'EM ↔
  // JAYWALK every 45–60 s by THE CITY TIMETABLE's clock (every phone the same face at the same server moment). The faces = the billposter's own
  // pre-render (neon.boardArt → workers.js#sheetArt: the poster + the board's light now), made ONCE per look (tones, camera, dead lamp, dpr) at a
  // turn's start — nothing per frame between turns. At a turn the board's content swaps AT ONCE (its re-bake hidden under the slats) and the
  // slats ripple left → right over `turn` s on THE CRISP LAYER (z 4 — over the poster's crisp copies; the city's canvas when there is no crisp
  // layer), a quiet click as they go; the overlay holds the last face until the new bake has landed. Reduced motion = a cut at the turn.
  // THE WINDOW RULE: JAYWALK's art loads after the reveal; until it has decoded the board stays on HOLD'EM, and its first JAYWALK face arrives BY A
  // TURN (the first frame the tri-vision is up starts no turn — a turn starts only at the clock's own turn moment, from the face on show).
  // &force=billboard-jaywalk (+ &jaywalk=open) = JAYWALK's face from today on this phone; &force=trivision = a turn every 8 s (the look review).
```

### js/screens/harbor/scene.js — 8P THE PEOPLE's inputs (was its lines 1397–1404; moved by THE BOOT HANG PASS, Dec 14 — its Group 1's
THE STALE COPY in `ui/lazy-import.js` (~0.7 KB) is a boot file too; this pays for it, code unchanged)

```
  // 8P — THE PEOPLE's inputs: the clock + the place (every phone the same), the rain (Part 9: only when real), an event on the inlay,
  // the shop's hours; the previews: &force=line&n=6 (the lobby line), &force=bus (a bus each signal cycle, ~47 s), &force=dogwalk (a dog walk every ~45 s), &force=no-people
  // 8b1 — THE WITNESSES (core/harbor-witness.js): the legendary's start for the people — live (legends.state()), REMEMBERED after it ends
  // (they stay off the promenade through the empty spell, the routines walk back on their new paths), or a scheduled one's tail for a page
  // opened mid-way (tonight's legendNight + the same weather gates as legends.js#tick); the pigeons burst up as the beam opens
  // 8b1 — THE HARBOR'S TIMETABLE, heard + seen (core/harbor-boats.js#ROSIE_TABLE, hornsBetween): the SHIP'S BELL every hour (one ring, under
  // the music — no dip), the NOON STEAM WHISTLE off Rosie's stacks (a white plume + the music dipped, then eased back), ROSIE's HORN as she
  // casts off (10, 2, 6) and the 7 pm DINNER CRUISE's long blast (dipped too). Previews: &force=ships-bell / steam-whistle / dinner-horn.
```

### js/screens/harbor/scene.js — &debug=1 THE FRAME-TIME READOUT (was its lines 2683–2690; moved by THE BOOT HANG PASS, Dec 14 — its Group 2's
one line in `ui/tapwatch.js` is a boot file too; this pays for it, code unchanged)

```
  // &debug=1: THE FRAME-TIME READOUT (the owner's request: the real speed on her own phone) — top left, under the safe area:
  // the tier + DPR, frames drawn a second, the scene's work per drawn frame (mean / p95 over the last 90 DRAWN frames), the frame
  // interval (p50 / the share over 20 ms, over the last 90 rAFs ≈ 1.5 s), THE SESSION (every rAF since the city showed: the share
  // over 20 ms, how many of how many in how long, the longest run of slow frames in a row, the longest interval — read it after a
  // minute: one honest number), what keeps 60 fps ('calm' = 30); refreshed twice a second
  // the readout's beat line — what the beat follows (7a: grid / direct-grid / kicks / tempo / calm — core/harbor-beat.js#beatMode)
  // (the beat-sync pass: `beat grid 106.0 · bar 12 · 3/4 · drift −0 ms · pulse 1.18 · level 0.86` — the source never changes mid-song; `level`
  // is how hard it punches from the music's loudness, `level steady` when nothing is heard; the lead + its calibration are on the sync line)
```

## THE RULES FROM CLAUDE.md (moved Nov 18 — CITY I, THE CLAUDE.md TRIM: the text CLAUDE.md held, verbatim)
CITY I brought CLAUDE.md from 40.9 KB to under 32 KB: these standing-rule lines moved here word for word; CLAUDE.md keeps ONE short line pointing at this heading.

- Every force flag has a panel row (`core/harbor-remote.js`; `tests/harbor-remote.test.mjs`). Every canvas through `safeCtx` / `ctx2d` (ui/canvas-safe.js).
- THE CITY TIMETABLE (`core/harbor-schedule.js`) holds EVERY timed thing (`tests/harbor-sched-strays.test.mjs`; THE GOLDEN TABLE
  `tests/fixtures/sched-golden.mjs` proves a move changed nothing); THE SHOWCASE DIAL, THE DAY CHART (/daychart), THE TIER TABLE (`core/harbor-tiers.js`) for every NEW per-phone number.
- THE WINDOW SCENES ARE TIMETABLE ROWS: a NEW scene = its `scene.<id>` row + `core/harbor-<id>.js` + its painter in windows.js#SCENE_PAINT.
- THE RADIO: a timetable row with a `jack` = a jack on the desk; the SERVER checks the ROLE per action (`core/harbor-radio.js#ROLES`); a fired
  moment plays ONCE; only a server yes loads the radio (radio-gate.js); ONE RADIO PER LOBBY.
- THE LOAD: the boot screen holds until THE CITY's reveal (ONE fade: index.html #boot + title.css .nd-sign); ONE CAMERA ON SCREEN;
  THE BOOT BUDGET (`tests/integration/boot-budget.json` — raising it = a named decision); THE BOOT PRELOAD = `node scripts/build-boot-preload.mjs`
  after a module's imports change; no audio before a tap → docs/harbor.md (THE LOAD — "the boot").
- THE BOOT WATCHDOG (inline in index.html, `window.__boot` — ONE reload, never a loop); THE REJOIN LIMIT (≤ 8 s on screen); EVERY dynamic import
  through THE SKEW WRAPPER (`lazyImport(import('./x.js'), 'x')` — `tests/lazy-import.test.mjs`); boot gates in VISIBLE time (ui/onscreen.js); no regex lookbehind.
- THE BOX GATE: every camera / box change through ONE gate (scene.js#boxCheck) — never a second canvas resize; NO TWO CAMERAS (`wk-double.mjs`;
  a new path = its row in `tests/integration/kit/two-cameras.mjs`).
- THE LONG NIGHT's RULE: every module the scene creates is destroyed in scene.js#destroy(), its canvases freed at once (`ui/canvas-safe.js#freeCanvases`).
- AWAY, LIGHT (FIXES R2): a HIDDEN page keeps none of the city's bakes (scene.js#awayFree); the return holds the last picture + re-bakes through THE ONE RE-FIT PATH.
- THE ONE-STALL RULE (CITY C; its memory = to the next 4 am, known causes never count: THE BOOT CLEANUP): a > 1 s frame in the city's first moments steps a tier at once + is remembered (`core/harbor-tiers.js#stallStepMs`, `na:tier`) → docs/harbor/passes/city-c.md.
- THE CITY'S IDLE POLLS: every call = an edge request — only from a tab on screen AND focused, ≥ 5 min; a new idle poll = a named decision (`tests/cdn-hotfix.test.mjs`) → docs/launch.md (moved).
- Debug flags: `&debug=1`, `&dpr=3`, `&bench=1` (THE PHONE BENCH), `&force=…` (a legendary waits for the reveal + a tap; `&lgnow=1` at once).
- A holiday SIGN FORCE (`&force=sign-*`) shows the FULL look any day, in season too; THANKSGIVING = the maple leaves BEHIND the letters + THE GOLD WEEK (`leafbank.js`) → docs/harbor.md.
- THE TRI-VISION: the roof board turns HOLD'EM → JAYWALK → THE DROP (from its go-live) by ONE pure clock (`core/harbor-trivision.js`) → docs/harbor.md (moved).
- THE SIGNS: ONE roster (`core/harbor-neon.js#signRoster` — the playable games); NO NAMED SIGN EVER DARK; OVER / CLOCK + JAY / WALK always stacked; THE DROP's face only from its go-live, via the cached feed → docs/harbor.md "CITY B".

## HOW TO PLAY OUT OF THE BOOT (CITY I, Nov 18)
`js/ui/help.js` (every game's rules, 28.4 KB) is a LAZY chunk: every caller (the title's card, the room, ☰, the game options, RUMRUNNER's view) imports
`js/ui/help-open.js` — THE SKEW WRAPPER; a cold tap opens the sheet's FRAME at once (HOW TO PLAY + LOADING…) and the rules fill THAT sheet (help.js's
`openHelp(gameId, frame)`), a second tap opens nothing more, a failed load = "Couldn't open HOW TO PLAY — TAP TO RETRY" + reported (`errlog.js#reportError`,
label 'help'); warmed 3 s of VISIBLE time after THE CITY's reveal in an idle moment (`title.js#reveal → warmHelpSoon`). `tests/help-lazy.test.mjs` (no
static import anywhere, not in THE BOOT PRELOAD) · harbor lobbyfix `helpcold` (the cold tap, the double tap, the failed load + retry, the warm path).
**THE BOOT's room:** 14,161 B + 3 modules at the start → **27,517 B + 3** at the close (help.js freed 24,516 B; PODCAST MODE, the seat link, the
idempotent close, the late-proof guard + the frozen-game guard spent ~11.2 KB — their long comments moved to the docs); boot-budget.json NOT lowered — the room kept for new games (NEON PAR).
**THE CLOSE IS IDEMPOTENT (CITY I):** ONE close of a word at a time on a device, a word closed here in the last 10 min = a no-op, a refusal from another
phone's win = expected (quiet) — `room.js#closeRoom`; `tests/integration/e2e-close-twice.mjs` (4× CPU: two phones at once + one phone twice).

## CITY PART 1 (Nov 20–21) — THE SLOW LINE · THE PAGE'S CLOCK · THE WAKE HOLD · HIGH RISE ON THE SIGNS · THE DAY PAINT
The pass log: [passes/city-part1.md](harbor/passes/city-part1.md).
- **A SLOW LINE IS NO HANG** (index.html's watchdog): at 12 s a load whose files are STILL ARRIVING (a file finished in the last 4 s, the city
  not started, < 45 s on screen) = the quiet `slow-boot` — no BOOT HANG row, no reload (the reload began the ~2.8 MB again); a 4 s stall or
  45 s on screen acts as before. THE BOOT HANG row names the city's GATES (bake · fonts · wx · sky · panel · songs · folk · board — the ms each
  opened, or CLOSED; the scene registers them: `__boot.gates`) + THE LINE (requests, KB, the slowest, whether this load IS the watchdog's reload).
- **THE PAGE'S CLOCK** (`scene.js#tryReveal`): once the PAGE has been on screen `NET_LET_GO_MS` (5 s — `__boot.onScreen`), every gate that waits
  on the NETWORK lets go (the fonts, the weather, the clouds, the panel's state, the songs, the people, the roof poster, the workers' traces) —
  they fill in after; from `PAGE_LATE_MS` (6.5 s) a BAKED city reveals as a late one. The bake (the phone's own work) never lets go early.
- **THE WAKE HOLD + THE ONE HOST-WRITE GATE** (`host.js`): after a stall (a tick gap ≥ 5 s, a 5 s hide) the phone's mirror is as old as the
  stall — every host write waits for a FRESH read of `meta/hostId` + its seat (else it follows); `hostWriteOk` is the one gate for every host
  write; a room / chat refusal within 30 s of a wake = the quiet `not-host`; the ROOM STAMP blames the rules only for a confirmed host in the
  room. THE RUN HOLD is untouched.
- **HIGH RISE ON THE SIGNS** (THE SIGN HOLD lifted): the tri-vision's OPEN NOW face (B1, `highrise-art.js`, lazy) — the rotation HIGH RISE →
  JAYWALK → HOLD'EM, THE DROP's face removed; the roof HIGH / RISE two-tone (`signs.js#SIGN_ACC2`); the speakeasy blade's ONE column
  (`speakeasy-blade.js#BLADE_COLUMN`); never the hotel blade. Five games on four signs: four different a night, every one up each week.
- **THE DAY PAINT:** a day face is PAINT (sun-faded enamel, cream / gold, a gold-leaf or dark keyline) — JAYWALK's is cream on raspberry now;
  the guard `tests/city-part1-signs.test.mjs` (no saturated / near-white-hot ink or keyline on a dark board).
- **THE LED BILLBOARD EXCEPTION (the owner, Nov 21 — never "fix" it):** THE DAY PAINT is for NEON TUBE signs only. The roof billboard (THE
  TRI-VISION — HIGH RISE's B1 poster, JAYWALK's, HOLD'EM's) is an LED SCREEN: real LED billboards glow by day, so its faces stay the SAME
  picture by day as by night. No day variant of a poster, ever.
- **NEVER A GAME TWICE AS A SIGN THE SAME NIGHT (CITY PART 2):** the speakeasy's side blade (the weekly game) SKIPS any game lit on tonight's
  named tube signs — the roofs, the hotel blade, a wide screen's extra blades (`core/harbor-neon.js#litSigns` + `#bladeGame`; the scene's three
  blade picks read `neon.litSigns()`); the next game in the ad's order that is not lit; every name lit → the week's own. The roof billboard is
  a rotating ad and MAY repeat a roof sign. The clash it closes: a Monday morning (the painters still show last week's blade) or past midnight
  (the night's signs, the new week's blade). The guard `tests/city-part2-blade.test.mjs` (every night of a year, 390 / 402 / 430 + the desk).
- **THE RADIO BUTTON** sits 8 pt clear of ☰'s 44 × 44 (the harbor `tapfit` group: no tappable shares a point with a corner button's area).


### THE WAKE HOLD's FRESH CHECK IS A WRITE + ROOM IDLE ON A FRESH MIRROR (THE FIX PASS, Nov 22 — THE FABLE REVIEW's P2 + P3)
- **P2:** the hold's "fresh read" was `get(meta/hostId)` + `get(players/{uid})` — the SDK (11.10) answers a get() from the listener's cache
  whenever one covers the path (room.js listens on meta + players the whole time), so the hold lasted one tick and confirmed nothing (the
  `e2e-stall-host` pass on the old code was the rules doing the work). Now `host.js#roundTrip`: ONE WRITE the cache can not answer — the
  host's `meta/hostBeat` (accepted = still the host; refused = it follows, quiet `not-host`) — its ack comes after every event the server sent
  before it (the listeners re-synced on the reconnect), so once it settles the mirror IS fresh; no answer in 5 s = asked again.
- **P3:** a phone waking from a long sleep (the page alive) read its OLD `activeAt` (the SDK says "connected" before the listeners re-sync),
  called the idle close on it and walked out of a live match. Now every seated phone confirms with its round trip first (a guest: its own
  `presence/{uid}/lastSeen`), then asks again on what came back (`host.js#idleClose`) — the run hold still wins.
- Tests: `tests/city-part1-host.test.mjs` (the write, the idle gate), `e2e-stall-host.mjs` 8/8.

### THE PLAY BOUNCE — THE STALL CLOCK IS THE ROOM's (THE CITY POLISH PASS, Nov 24 — docs/harbor/passes/city-polish.md)
- **The bug:** `host.js`'s `lastTickWall` was module-global and `tick()` returns early with no room, so the time a phone spent on the title was
  read as a STALL at the next solo room's first tick → THE WAKE HOLD held `startGameNow` → PLAY NOW left the room SILENTLY (a race: a fast
  second start lost more often) — the owner's nephew's "it wouldn't let him".
- **Now:** `syncStallClock()` runs before the no-room return: a new code (or none) resets the clock (and the hide clock), a wake for another room
  is dropped — the first tick in a room only STARTS it. A start held ONLY by a pending wake waits for its round trip (`writeOkSoon` — 3 s, one
  retry; a phone that is not the host never waits). PLAY NOW never fails silently: COULDN'T START — TAP PLAY AGAIN, then the leave; a cartridge
  a deploy broke (the module could not link) runs THE SKEW WRAPPER's queued ONE reload at that safe moment (`lazy-import.js#reloadNowIfQueued`
  — the city, no sheet, no match, logged as ever), so the next tap plays on the live build.
- The mid-match WAKE HOLD is exactly as strict (a tick gap / a ≥ 5 s hide WHILE host of the SAME room).
- **THE REUSED START (JAYWALK LAST MILE, Nov 24 — docs/games/passes/jaywalk-lastmile.md):** ONE START AT A TIME's promise was module-global too, and
- **… THE DROPPED START SAYS NOTHING (HIGH RISE PAD + GO, Nov 24 — docs/games/passes/highrise-pad-go.md):** `host.js#playSoloNow`'s failed-start path (COULDN'T START + the leave) runs only while the phone is still in THAT start's room — play → leave → play inside the walk landed the new game on WebKit, with the dropped start's red line over it (JAYWALK 1 of 6, HIGH RISE 3 of 6; `e2e-play-bounce.mjs --browser webkit --only quick`). INITIATE + MOST WANTED say COULDN'T START — TAP PLAY AGAIN when a start comes back false having said nothing (`game-options.js#saidNothing`).
  stays held for the start's walk inside (~2 s solo) after it resolves — PLAY NOW → leave → PLAY NOW inside that window got the LAST room's `true`
  and wrote no game (the title in an orphan solo room). The start is now its ROOM's (`core/room-show.js#startLock`: reused only for the same room
  code; dropped at a leave — `room.js#onRoomLeft` — and at a code change, beside the stall clock's reset); PLAY NOW counts a start only as THIS
  room's NEW match on screen, else the failed-start path above. `e2e-play-bounce --only quick`.
- Tests: `tests/play-bounce.test.mjs` (no compare across codes), `e2e-play-bounce.mjs` (bounce · newphone · deploy — Chromium 4× + WebKit; the
  old code woke at every second start and left a dead tap across a deploy).

### THE LOAD — THE CARRY BY THE LISTS + THE FIRST BAKES UNDER THE BOOT SCREEN (THE CITY POLISH PASS, Nov 24)
- **THE BOOT HANG (iPhone, Nov 22 2:00 pm, 7 min after a deploy: 313 files re-fetched, `core/harbor-workers.js` never came):** THE CARRY copied
  the old build's files one at a time and every boot request waited for the WHOLE carry (≤ 2.5 s) — on an iPhone's Cache Storage the carry
  outlasts the wait, so the whole boot went to the network while the carry + every new copy fought over the store. Now a miss asks the hash
  LISTS (`sw.js#carryLookup` — two reads): an unchanged file comes from the old build's copy at once (and is kept into the new cache), a changed
  one goes straight to the network; the carry runs six at a time; a module request whose answer never STARTS is retried after `NET_STALL_MS`
  (12 s). `wk-edge.mjs --slowcarry 60` (an iPhone's slow store): the deploy visit 6.89 s / 24 static (the old path, `--slowold`) → 3.30 s / 5.
- **THE SCHOOL CHROMEBOOKS:** a LATE reveal with the first bake (the city or its lit windows) still on its way ran the bake's last big step in
  the first frames after it (850–920 ms at 4× CPU on software graphics). The first bakes now finish under the boot screen
  (`scene.js#firstBakeDue`, ≤ REVEAL_MAX + 2 s like every hold). A low-core desktop Chrome (`harbor-tiers.js#lowCoreDesk` — ChromeOS / Linux /
  Windows, ≤ 4 cores, dpr ≤ 1.25, never a phone) starts ONE tier lower on its first visit (remembered: `na:tier`).
- **The people's staged plan** runs its blocks back to back (a task each — `people.js#stageRun`), never one a frame.
- **`/boot-bundle.json?v=<its hash>`** (written by `build-boot-bundle.mjs`) is kept a year, immutable; `/js /css /assets` are fetched by plain
  paths (no version) and stay at `max-age=300`.
- **Safari** keeps the modules path: THE BOOT PRELOAD already asks for every boot module in one round trip; a WebKit bundle needs a blob import
  map (iOS's trouble) or a build step — not shipped (the numbers in the pass log).
- **THE RETURN-VISIT POWER-ON** (`title.js#shortReturn`): `?poweron=short` gives this phone's return visits the short re-light (remembered,
  `nd:poweron`; `?poweron=full` undoes it) — DEFAULT OFF, the owner's call.

## CITY PART 2 (Nov 21) — THE BOOT HEADERS · THE ROOM's GAME VOTES · THE SIGNS ONCE A NIGHT
The pass log: [passes/city-part2.md](harbor/passes/city-part2.md).
- **THE BOOT HEADERS** (THE BOOT's BYTE ROOM): ten boot modules' long header comments live VERBATIM in [boot-headers.md](harbor/boot-headers.md)
  (each module keeps its first line + a pointer) — the boot carries code, not history. A pass that changes one updates its section there and
  keeps the file's own header short. The room: 1,333 B → 27,710 B; this pass's own growth in → ~24 KB (304 / 310 modules, js/games 28.2 KB).
- **NEVER A GAME TWICE AS A SIGN THE SAME NIGHT** + **THE LED BILLBOARD EXCEPTION**: under CITY PART 1's section above (the blade rule + the
  tri-vision as an LED screen).
- **THE ROOM's GAME VOTES** live in the room dock's GAMES sheet (`screens/room-city.js#openGames` — a guest's tap = a vote, the host's list
  = the dots + the count + MOST WANTED; the dock's GAMES count) — the node: docs/data-model.md `rooms/{CODE}/gv`.

## THE RULES FROM CLAUDE.md (moved Nov 22 — THE FIX PASS, THE FABLE REVIEW's M3: the text CLAUDE.md held, verbatim)

- The city's module rules — every force flag a panel row + every canvas through `safeCtx` · THE CITY TIMETABLE (every timed thing; THE GOLDEN TABLE) · THE WINDOW SCENES ARE TIMETABLE ROWS · THE RADIO (the server checks the ROLE) · THE LOAD + THE BOOT BUDGET + THE BOOT PRELOAD · THE BOOT WATCHDOG · THE REJOIN LIMIT · EVERY dynamic import through THE SKEW WRAPPER (`lazyImport`) · THE BOX GATE + NO TWO CAMERAS · THE LONG NIGHT's RULE · AWAY, LIGHT · THE ONE-STALL RULE · THE CITY'S IDLE POLLS · the debug flags · the SIGN FORCE · THE TRI-VISION · THE SIGNS → docs/harbor.md "THE RULES FROM CLAUDE.md (moved Nov 18 — CITY I …)".

## THE RULES FROM CLAUDE.md (moved Nov 25 — THE HOUSEKEEPING PASS, THE CLAUDE.md TRIM: the text CLAUDE.md held, verbatim)
- THE DAY PAINT (CITY PART 1): a sign's day face is PAINT — never a saturated / white-hot ink on a dark board (`tests/city-part1-signs.test.mjs`); THE PAGE'S CLOCK: the city's network gates let go by the page's time on screen → docs/harbor.md.
- NEVER A GAME TWICE AS A SIGN (CITY PART 2): the speakeasy blade skips tonight's lit named signs (`harbor-neon.js#bladeGame`); THE LED BILLBOARD EXCEPTION: the tri-vision's posters never get a day variant → docs/harbor.md.
- THE BOOT HEADERS (CITY PART 2): a boot module keeps a SHORT header — its long history lives in `docs/harbor/boot-headers.md` (THE BOOT's BYTE ROOM).
- THE WAKE HOLD + THE ONE HOST-WRITE GATE (CITY PART 1): every host write through `host.js#hostWriteOk`; after a stall a fresh read of `meta/hostId` first; a refusal then = the quiet `not-host`; the stall clock is the ROOM's (THE PLAY BOUNCE — PLAY NOW never bounces silently) → docs/harbor.md.

## RAW ART OFF GIT (the inbox, Nov 26 2026 — the owner; built in FREEFALL F3B)
The repo's `art/` holds raw SOURCE art players never receive (`.vercelignore` skips it) but git keeps for ever. **From now on RAW SOURCES
live OUTSIDE the repo** — `C:\Users\benja\Downloads\NEON\art-src\<area>\` (3D models `.glb` / `.gltf` / `.fbx` / `.blend` / `.obj`,
texture masters, `.psd` / `.kra`, audio masters `.wav` / `.flac`); **only the BAKED outputs the site loads go into git.**
- **ONE path setting: `NS_ART_SRC`** (default the folder above) — `scripts/art-src.mjs#rawSource(name)` (node) · `scripts/art_src.py#source_dir(area, delivered)`
  + `need(path)` (Python; a builder run with `-P -E` loads it by its path). A source is looked for under `NS_ART_SRC` first, then at its
  old place (the sources ALREADY in git stay where they are — removing them does not shrink history; the owner's delivery folders
  `Downloads\grok\<game>\` are still read when `art-src\<game>\` is not there). **Missing in both: the build STOPS with a clear
  message** naming where it looked — never a silent skip.
- **Wired:** THE BAKE TOOL (`scripts/bake-model.mjs` — every recipe's `MODEL` / `MODELS` in `scripts/bake/`, their names unchanged) and the
  three games' asset builders (`build-jaywalk-assets.py` · `build-highrise-assets.py` · `build-freefall-assets.py`). The card-art builders
  read pictures that are already in git under `art/<…>-cards/` — not raw-source formats; a NEW raw source for any of them goes to
  `art-src` through the same two helpers.
- **THE GUARD** (`tests/repo-growth.test.mjs`): a file in git with a raw-source extension — anywhere — or any non-audio file over 2 MB
  must be on the frozen list of what was there on Nov 26 (`tests/fixtures/repo-raw-before.txt`: 81 files — it only shrinks) or a named
  row of `RAW_ALLOWED` with its reason (a BAKED output the site loads, e.g. a game's own shipped `.glb` under `assets/`).
- **A NEW LARGE FILE ANYWHERE** (Dec 26, the same test): any file over 500 KB outside `docs/` + `screenshots/`, songs too, must be on the frozen list of Dec 26 (`tests/fixtures/repo-large-before.txt`: 145 files — it only
  shrinks) or a named row of `LARGE_ALLOWED` with its reason. A pass that adds a song adds its row.

## THE FREEFALL CITY PASS (Nov 28) — FREEFALL ON THE SIGNS · THE ROW FACES · SIX NAMES ON FOUR SIGNS · THE END SCREENS
- **FREEFALL ON THE SIGNS** (THE SIGN HOLD lifted — `SIGN_HOLD = []`, the switch kept for the next game): a ROOF sign spells **FREE / FALL**
  stacked (`SIGN_SPLIT.freefall`) — FREE hot pink `#ff4fa8` (`SIGN_ACC`), FALL electric teal `#27e0e6` (`SIGN_ACC2`); the SPEAKEASY blade =
  **FREE over FALL in ONE column** with a gap (`speakeasy-blade.js#BLADE_COLUMN` + `BLADE_AS` — HIGH RISE's call, never two columns read
  across); never the hotel blade (8 letters > its cap + 1 — PRISM / HOLDEM only). Its DAY FACE = enamel paint: FREE faded rose + FALL sea-cream
  on a deep petrol-teal board, gold leaf (`DAY_PAINT.freefall` + `ink2`; THE DAY PAINT GUARD passes, both words ≥ 4.5 : 1).
- **EVERY CITY MARK PAINTER READS A TUBE'S OWN WIDTH:** `signs.js#markTubes` hands each tube its `k = t.w / (m.w || 7)` — the icon signs, the
  vbox / roof marks, the day paint (`lh × k`) and the poster painter all draw FREEFALL's thin core thin (HIGH RISE's `w 4.5` marks too). A
  tube's `o` (marks.js — the DAY OUTLINE colour under a tube in `ui/mark-svg.js`, FREEFALL's ball; not an opacity) is the svg mark's: the city's
  day paint keylines every stroke already.
- **THE ROW FACES** (`core/harbor-trivision.js#ROW_FACES = ['freefall', 'highrise']`): an OPEN NOW poster lit by the game's OWN GAMES row
  (`playable` + its `live` day — `rowLive` / `rowShow`; HIGH RISE's `highriseShow` / `highriseLive` kept as its names), judged on the streak
  day; the rotation **FREEFALL → HIGH RISE → JAYWALK → HOLD'EM**; THE BOARD OPENS ON THE NEWEST GAME → **FREEFALL** (its go-live the newest
  switch date — `faceDates()` gives every row face its `live`). Each face's painter is LAZY (`screens/harbor/<id>-art.js` — `warm` / `paint`,
  never the boot graph); scene.js warms + paints every row face through ONE loop (`ROW_ART`, `tri.row[id]`); signs.js draws any row face's
  poster through ONE table (`ROW_POSTER` + `setRowPainter`). FREEFALL's face = `assets/city/freefall/billboard.webp` (848 × 448, A · THE LOGO,
  OPEN NOW baked in — the games chat's build) drawn WHOLE, COVER. By day it is the same picture (HIGH RISE's B1 the same — CITY PART 1's open
  call: a day variant).
- **SIX NAMES ON FOUR SIGNS:** roof A · roof B · the hotel blade · the speakeasy blade = four different games a night, every one of the six up
  each week (`tests/city-b-signs.test.mjs`). THE WEEK'S ROTATION stepped `d × 3 mod 6` = 0 · 3 · 0 · 3 — OVERCLOCK sat out a whole week; it now
  steps one more at each wrap (`assignSigns`: `st + floor(st / pool)`).
- **THE BOOT BUDGET NOW (THE OLD REDS, Nov 29): 305 modules / 6,420 KB of 6,500 — 80 KB of headroom.** The owner's panel sheet (`screens/harbor/remote-panel.js`) + the game card's posters
  (`ui/game-art.js`) load after the reveal, through THE SKEW WRAPPER; `tests/boot-budget.test.mjs` keeps them out. Before that:
- **THE BOOT BUDGET:** NOT raised — the trims before this pass had left 5.3 KB; the pass spent ~3 KB (FREEFALL's city side, the late-proof hubs, the accent table): **2.3 KB left** of 6500 KB.
- **ONE GAME ACCENT TABLE** (`core/marks.js#GAME_ACC`): the PLAY shelf's + PICK A GAME's icon glow and the title's game cards — JAYWALK's +
  HIGH RISE's marks glowed ICE (`#d6f0ff`): title.js's `ACC` had no key for them (PICK A GAME read `tube-logo.js#LOGO_ACC` instead — another
  colour for the same game). `LOGO_ACC` (the tube logos) + `SIGN_ACC` (the signs) stay their own.
- **THE END SCREENS** (the shared frame + the shared block — docs/cartridge.md "THE END-SCREEN BOARD" → THE REBUILD): THE XP LINE AS THE
  FOOTER · JAYWALK GOES RED (`END_ACCENT`) · GLOBAL TOP 3 + the tick · THE DECO MEDALS · THE FRIENDS WINDOW · FILL THE SPACE · THIS BOARD
  COUNTS ROOM MATCHES.
- **THE LATE PROOF CHUNK** (the owner's /admin, Nov 25): a refused write to a PROOF TREE (`rooms/*/jw|hr|ff/*/*/c|e|h` — `core/rules-lag.js
  #proofOfPath`) once this phone LEFT that room or that match is not the one live on it (`firebase.js#setProofLive` ← room.js) = the quiet
  `late-proof` count, never a RULES REFUSED row; THE PROOF WRITER sends nothing more once the phone has left its room (`gone` —
  `kit/proof-writer.js#roomLeftOf` ← room.js's `__nsRoomLeft`: left or leaving, NEVER a kick — THE RUN HOLD keeps a kicked phone's run
  writing). So a reported proof refusal is one the phone's state can not explain = real lag (the re-publish hint holds there).
- The pass log: [passes/freefall-city.md](harbor/passes/freefall-city.md).

## THE CHAMPION + PANEL FIX (Nov 30 2026 — docs/harbor/passes/champion-panel.md)
- **THE MARKS OF THE OLD RULE:** the code before Nov 30 ~9 am wrote `nd:champ-seen` as a show STARTED; the new code honoured it ("at most one a day"), so every phone that had opened the city held a mark for a show it
  never saw — nothing held, nothing counted. The key is **`nd:champ-seen2`** (`harbor-champshow.js#SEEN_KEY` — the panel imports it); the old one is ignored + removed.
- **NO SILENT WAY LEFT** (each red → green in WebKit, `tests/integration/wk-champ.mjs`): the `today` record never came (`askRec` — /api down at the load: asked again 8 / 30 / 120 / 300 s; an answer with no champion: once
  more in the week's first 6 h) · one failed F-22 picture (the loader kept its failed promise all visit) · the show's own code failed (4 tries, 15 s apart) · a throw in the radio's tick before it, or in it (reported, let
  go) · broken storage (seen for the page — never a loop). Counted: + `champ-held:today|record|module`, `champ-stop:error`. A preview clock is said in the panel, never counted.
- **SAFARI KEEPS A FAILED `import()`** for the life of the page: the same address fails for ever. A retry asks under a new one (`import(`./x.js?again=${n}`)` — help-open.js's pattern; now the panel + the announcement too). **THE CLOUD'S REDS (Dec 17):** since THE iPHONE FIX PASS `lazyImport` itself asks a failed fetch once more at `?again=n` — a caller's OWN retry (a tap, an engine's next try) is `?retry=${n}` + its base (`lazyImport(import(`./x.js?retry=${n}`), './x.js', import.meta.url)`), never `?again=`: the two counts never meet one address (`tests/lazy-import.test.mjs`; docs/harbor/passes/iphone-fix.md "THE CLOUD'S REDS"). CLAUDE.md's line before it (verbatim):
- SAFARI KEEPS A FAILED `import()`: a retry asks under a new address (`./x.js?again=${n}`, help-open.js) — never the same import twice → docs/harbor.md "THE CHAMPION + PANEL FIX".
- **/ADMIN:** `played: N (day n · night n) · last …` (`champ-played:day|night`, counted as "seen" is written) beside `not played: N (each reason)`.
- **CITY PREVIEW IS ALWAYS IN THE OWNER'S ☰** (`remote.js#adminRow`): LOADING… (disabled) at once on a device the server has called an admin (`nd:adm`), ready in place, TAP TO RETRY on a lost question / panel (15 s or a
  failure — reported). Its causes: the row stepped aside whenever THE RADIO's button was on the page (CITY CONTROLS A's ONE WAY IN — always, on his phone, a moment after the load); a lost whoami was a "no" for the visit;
  the rows waited for the panel's chunk. THE RADIO's WORKSHOP button still opens the panel too.
- **THE DIRECT LINKS** (the owner's only, after the server's yes; the address is cleaned): `?panel=1` · `?panel=champion` (SKY EVENTS → THE CHAMPION). On the emulators `=1` stays the test panel; tests use `=open`.

## THE CHAMPION'S ANNOUNCEMENT (THE CHAMPION'S WEEK, Nov 29 2026 — docs/harbor/passes/champions-week.md; the owner's decisions: decisions.md "THE CHAMPION'S WEEK")
Last week's weekly champion in the sky, Monday 4 am → the next. `core/harbor-champshow.js` (PURE: when + what) + `screens/harbor/champ-show.js` (LAZY — loaded 2.5 s after the reveal; **0 in the boot graph**; the
hooks in scene.js / skyfx.js / smoke.js / drones.js / scene-fireworks.js / glasswx.js paid for by three headers moved to boot-headers.md). One TIMETABLE row: **`champ.show`** (every number) + one conflict row.
- **WHO / WHEN:** the record `today` already carries ({ id, week, n } — `week.js#championPub`, n = the PUBLIC name; a hidden profile = no announcement). One DAY show + one NIGHT show a phone a champion week, on
  DIFFERENT 4 am days (`localStorage nd:champ-seen2`, written once SEEN; lost storage = it may play again on a later load). The city's own look (the radio's `dark()`) picks which, once. Only the bare city (no room, game, daily screen,
  sheet, pop-up), ≥ 3 s after the reveal (`settle` — THE XP SCREEN + THE RACE, Dec 1: START QUICK, was 6), a real clock. Its pieces WARM while it settles (the F-22 model / the TR-3B / the finale's engine — the ready gate stays).
  **SEEN** (the owner, Dec 1 — was: once the NAME had shown) = `seen` 5 s of its OWN pieces on screen — the jets typing (day), the finale / the TR-3B (night) — on a visible page with the city bare (`harbor-champshow.js#piecesAt` /
  `visibleStep` / `seenNow`; a frozen tab's gap adds ≤ 0.5 s); never the instant it begins; cut before = not seen; /admin's PLAYED is counted then. `gap` 90 → 0: a legendary holds it only when due in the show's own time. **WAITS** (`skyHeld`): a legendary up or due, a fireworks show, a traffic hold, any sky message / heavy piece, the Blackbird, the raid, a fired moment, any force.
- **DAY:** smoke.js's five F-22s type ONE page of three lines (passes →, ←, →): WEEKLY CHAMPION · the NAME · NEW WEEK STARTS (Monday) / 6 … 1 DAY(S) LEFT. Never before `f22Ready()`. Read 8 s, thins over 24 s, a gentler
  drift than other messages (the letters stay on screen). `o.pages` = its own lines, drawn IN FRONT of every weather layer (`smoke.over`) with a firmer shade on a grey sky.
- **NIGHT** (`nightOf(week)`: A / B by the week key's parity — Nov 23–29's champion = B, the next = A): **A** = the party show joined at its last 32 s (`scene-fireworks` one-off `last`) → the gold willow curtain, the
  drones rising under it · **B** = the TR-3B (warmed 7 s, `legends.start`) — its sign stays out when the power returns. Then **THE DRONES** (`drones.start` with `shapes` / `tl` / `need`): WEEKLY / CHAMPION → the name (the
  5 × 7 font: an N never reads as an M; the 3 × 5 only where the low tier's fleet is too small) → a solid gold CROWN → the week's line, ~4 s each, scatter, home. **NO TRAFFIC** for the whole night show (`hold()` first in
  `trafficLegend`).
- **THE SIGN** fades OUT (`signDim 'champ'` 0 / 0, 1.6 s) — its snow + beads with it (`glasswx` `out`) — and back once the letters / drones are gone.
- **THE PREVIEWS** (JUST ME only: an EVERYONE preview shows nobody; never mark seen; no radio jack): `&force=champ-day` · `champ-night-a` · `champ-night-b`, `&text=` a name (else the real champion's, else NEONCHAMPION). Rows:
  ☰ → ADMIN → SKY → THE CHAMPION. Tests: `champ-show.test.mjs`, harbor group `champsky` (`&champ=1` = the real path on a moved clock, tests only). A tap on its TR-3B / F-22s is no SIGHTING (the server verifies those).

## THE BOOT CLEANUP (Dec 1 2026 — docs/harbor/passes/boot-cleanup.md; the owner's decisions: decisions.md "THE BOOT CLEANUP")
- **THE LAUNCH PICTURE** (`scripts/build-startup-images.mjs` → `assets/launch/`, index.html's generated lines): iOS opens the home-screen app on its `apple-touch-startup-image`; with none it shows its own blank screen — the white
  flash. One picture a phone size = the boot screen's gradient. A phone that has the app already must ADD TO HOME SCREEN again to get it. The page's dark (`html`) is its first bytes. **NO LIGHT FRAME** (harbor `load`; by hand
  `load-cast.mjs`, both engines): every frame a load PRESENTS is the boot's dark until the city, then one fade (`kit/light-frames.mjs` — a planted white layer must be caught).
- **NOTHING STARTS COLD.** A sky show begins only with its pieces in. THE LEGENDARIES: `legends.js#warm` = a queue, one piece a task (the craft at the resolution it will FLY at, its overlay made + drawn into off the screen, the jets
  after the model's pictures, the beam); `ready(kind)` + the scene's dark city (`scene-legend.js#darkReady`, each bake drawn once so WebKit paints it then); forced / scheduled / API starts wait for it (≤ 6 s; a held still `&lgs=`, a
  part-way join and `&lgnow=1` don't); `debug().began` says what was in. THE CHAMPION's night B: warmed every look until ready + its sounds, the run 5 s later, known ahead to the crowd + the traffic (`legend()`, `hold()`) — the old
  code asked ONCE, so with the legends' code not yet loaded everything was made in the run's first seconds (another player's 1.5 s stall, Nov 30 8:49 pm). THE FIREWORKS: the engine is LAZY (`scene-fireworks.js#engine`) and made a step a frame from 75 s
  before a show (the programs asked for, never read back until `KHR_parallel_shader_compile` says done; each drawn once) — night A waits for it. THE CROWD: a hold / a witness's change is planned a piece a task while the old one
  stays in use (`people.js#holdOf`); a re-layout whose walking map is the same keeps its identity (the crew's day was re-planned in a frame: 727 ms at 4× CPU). PICTURES: `f22-model.js#loadPic` (a blob → its bitmap).
  THE LOAD: the sky's schedule catches up ≤ 4 ms a frame (`harbor-events.js#catchUp`), the Christmas bulbs' places ≤ 3 ms. Tools: `cold-start.mjs` (`--names`), `load-frames.mjs`.
- **THE CROWD READS `trafficLegend` NOW** (found here: `people.js` never passed it on — the promenade's cabs + cars drove through a fireworks show).
- **THE TIERS.** `na:tier` = { t, at, why } held to the next 4 am day turn (`harbor-tiers.js#tierHeld`). A long frame with a known cause never steps (`stallCause`): ≤ 8 s after a return, a sky show started ≤ 10 s ago, a re-fit laid out
  in it, or the phone HELD the frames (the once-a-second look ran on time through the gap). The STALL report says which: "the page was FREE / BUSY". **A step never leaves an iPhone soft:** a remembered step + a stall's step take the
  live effects only there — the picture stays 2× (it used to come back at 1.5×). What a tier trades: t2 → t1 = the TR-3B's full-res overlay, fewer people / pockets / sparks / motes; t1 → t0 = the roof signs' + live windows' 3× copies,
  the glass bloom, still water; only then the picture, 2× → 1.5× → 1× (sustained slowness, the guard's last resort). **THE TIER ROW** (☰ → CITY PREVIEW → TOOLS → TIER): now · this device · remembered (why + when) · RESET MY TIER.
- **THE WHEEL + ITS REFLECTION**: drawn every painted frame, the angle on the frame's own clock (`wheel.js#turnTo`); the bulbs' show on its own layer at its own rate; the reflection = the wheel's own picture upside down
  (`wheel.js#mirror` → `water.js#live`), laid in by the ripples, which are composed every painted frame. `__district.wheelTurn()`; `wheel-steps.mjs`.
- **A RETURN**: the re-fit is a frame of its own under the held picture, nothing drawn under it while it bakes, the sign's halo kept.
- **A FRESH BAKE IS NEVER READ BACK on a running city** (the sentinel: as the window blurs); **a layer's paint lands in its own slices** (`bake.js#settlePaint`: one pixel of it drawn onto a 1×1 canvas four times on its way — the swap's frame ran every layer's recording).
- **BLURRED IS NO STALL** (`ui/long-tasks.js#blurredAt`): a gap that began while the window was blurred → no step, no row, the quiet 'blur-gap'. **A REPORT THAT NAMES ITS CAUSE:** focus / blur, the last lazy imports and long tasks (`causeLines`).

## THE SCHOOL-BOOK FIX (Dec 8 2026 — docs/harbor/passes/school-book-fix.md; the owner's decisions: decisions.md "THE SCHOOL-BOOK FIX")
The school Chromebooks' STALL rows (Dec 7–8: 7 ChromeOS rows in school hours, all t0, BUSY — Chrome 158, 2 cores, 4 GB, 1517 × 852 @ 0.9): the reveal gave
up at 5.7 s with NO bake in (every frame drawn live, 100 – 830 ms), the Christmas pieces + four sign arts + the meteors + the settings panel all loading in
the same seconds, 32 clouds, and a RE-FIT (a maximise / a zoom) laid the whole city out in ONE task. The profile that reproduces it: `tests/integration/school-book.mjs`
(1366 × 768 / 1517 × 852 · dpr 1 / 0.9 · 2 / 4 cores · 4 GB · CPU 4 – 6× · a December school afternoon) — the reveal, a resize, a tap to PLAY, idle; `--prof`
names each long frame's functions. The harbor `schoolbook` group = its reveal + maximise in CI.
- **NEVER REVEAL UNBAKED** (`scene.js#tryReveal`): a LATE reveal waits for the FIRST bake (the city + its lit windows — `firstBaked()`); the boot screen stays
  (the title's safety reveal `title.js#safetyReveal` + `app.js#dismissBoot`'s 9 s fallback both hold on while `scene.firstBakeDue()` — on the on-screen clock).
  **THE HARD CEILING:** `REVEAL_HARD` = 20 s on screen — a truly stuck bake reveals there, and the load log NAMES it ("THE HARD CEILING …"). Held, the bake
  keeps the pre-reveal pump (3 frames in 4 bake-only, the big slices) — the reveal comes WITH the bake, and every frame after it is the baked city's.
  `&force=old-reveal` (panel row) = the old late reveal, for an A/B.
- **ONE THING AT A TIME** (`screens/harbor/turns.js` — `turn(name, job, { first })`): the Christmas modules (xmas-wire / xmas-sign / xmas-prom + the wire's
  build, each its own turn), the holiday props, every sign art (HIGH RISE · FREEFALL · JAYWALK · THE DROP), the meteors and the settings panel load + build
  ONE per idle slot (requestIdleCallback ≤ 1.5 s), the next only after a painted frame (or 120 ms — a page with no frames never stalls the line). The board's
  PICKED face — it holds the reveal — goes first in line. Each piece keeps its own ready gate (NOTHING STARTS COLD). The line is a hub on globalThis
  (`__nsTurn`): the boot's title dock reaches it without importing the lazy file (THE STALE-MODULE RULE). `harbor().turns` = its log.
- **THE CLOUD CAP** (`clouds.js#wide` → `core/harbor-clouds.js` box.wideMax): the lowest tier plans a PHONE's count of clouds on a wide screen (at a
  layout only, never a re-plan in view; the school profile 20 → 14, a phone 12); every other tier as before. `&force=no-cloud-cap`. The other per-frame
  counts that grow with the screen were already capped per tier (fx.js#CAPS); the water's ripple texture is drawn once a look, not a frame.
- **A RE-FIT IN STEPS** (`scene.js#stepRefit`, the lowest tier / a weak device): a resize primes the layout + the crew's day, then the neon's outlines, in
  frames of their own (the start's own `prime()`, sized from the host — the old city keeps its W / H, pinned, until its build); the build hits both caches
  and draws nothing under the held picture; the crowd is planned a block a task under it (`people.js#layout({ stage })`) and the hold lets go once it is in.
  `&force=no-step-refit`. **THE ROUTE MEMO** (`core/harbor-people.js#routeMemo`): route()'s way points + the clear checks between two of them are worked
  out once a map (a WeakMap) — every route exactly as before (`tests/route-memo.test.mjs`, 7 200 walks), ~1.3 s of the 4 s re-fit gone at 6× CPU.
- **THE HAND-OFF** (`core/handoff.js`): from the tap that opens a game or a daily (`host.js#startGameNow` / `#playSoloNow`, `daily.js#openRun` mark
  `globalThis.__nsHandoff`) until the city is back in front (`app.js#render` → `__nsFront`) + 2 s, a frame gap is the opening's — `stallCause`'s known cause
  (no tier step) and ONE quiet count a hand-off, 'stall-handoff' (core/quiet-kinds.js), never a STALL row; a real BUSY stall with the city in front still
  reports. The Dec 8 report's "import.then host.js 1313 ms" was a cartridge evaluating on a game's start — a hand-off. Harbor group `handoff`.
- **THE SATELLITE TRAIN's NULL** (`air.js#spawnTrain`): newTrain() answers null with no path across the high lane — nothing is ever set on it now.
- **THE EVENING VENDOR's STALL IS GONE FOR GOOD** (the owner, Dec 3): its prop + painter, its solid, its routines + the 'cart' / 'cart.party' timetable rows
  (THE GOLDEN TABLE rewritten on purpose — only 'routines' + 'people.mix' moved), the vendor + his customers, its bell (the recording + credit), the cider
  knob. Its front-curb spot stays the NEWSBOY's morning stand (`L.newsSpot` — core/harbor-crew.js#crewSpots); the walkers go round one less solid. Harbor
  group `nostall` (a December party night at its old hours, Halloween, January, July, a morning). The street sweeper's can cart, the roof's bar trolley and
  THE PARADE's cider-mug balloon are other pieces, kept.
- **A RETURN SHOWS EVERY CHRISTMAS PIECE IN ITS FIRST FRAME** (THE ONE RE-FIT PATH): AWAY, LIGHT still keeps none of the promenade's pictures on hide (0 MB
  more kept); back, the held picture waits for them (`xmas-prom.js#backReady` — every picture this frame wants: the tree's looks, the presents, the bows,
  the pool; a failed one never holds it; HOLD_MAX the safety) and a piece back under the hold shows at once (no 0.9 s fade-in). Harbor group `xmasback`.
- **THE CONTROLLER MARK = ONE LIGHT BLUE** (`css/title.css .nd-pad-mark` — `--pad-mark: #9fe9ff`, its glow the same): the PLAY rows, the legend, the game
  cards' meta, both looks; never a row's / a game's accent. (The room's PICK A GAME shows no controller mark — nothing to recolour there.)

## THE STALL FIX PASS (Dec 11 2026 — docs/harbor/passes/stall-fix.md; the inbox's "A ChromeOS STALL RIGHT AFTER THE REVEAL")
The row: ChromeOS, 1300 × 596 @ 1.05, 2 cores, 4 GB — the dock 506 → 484 at +0.65 s after the reveal and back at +2.44 s, each a held picture +
a camera re-bake → a 1,550 ms stall; the reveal held to 4.9 s by a 2.2 s weather answer's re-bake. Reproduced with `school-book.mjs --live --wx 2200
--flip` (the flip-flop replayed — what moved the dock on that machine was not found here: the dock's box can't grow, nothing in it is in flow).
- **THE CAMERA RE-BAKES AT MOST ONCE AFTER THE REVEAL — THE DOCK SETTLES FIRST** (`scene.js#maybeRelayout`): on a WEAK device (or the lowest
  tier) a moved title rect re-lays the city only once it has HELD STILL for `DOCK_SETTLE` (2.5 s); a rect that comes back = no re-layout, no
  bake; the re-layout = A RE-FIT IN STEPS (`REFIT_DOCK`). Anything else: the 60 ms debounce as before. `&force=no-dock-settle`.
- **THE WEATHER's BUDGET ON A SLOW MACHINE** (`scene.js#wxOut` → `scene-weather.js#wxNow`): a weak device's answer that lands after `WX_WAIT`
  while the city is still under its boot screen stays out of the look until `LOAD_WIN` after the reveal — no re-bake holds the reveal for it;
  then it comes in like any later weather change. A cached / in-time answer, an iPhone (never weak), a preview, a forced weather: as before.
  `&force=no-wx-budget`. Tests: `&wxhold=1` holds the reveal until the weather's ask has settled (a plain parameter — a `&force=` would make a
  preview clock with no live weather).
- The guard: harbor group `stallfix` (the flip-flop = 0 re-layouts, a lasting move = exactly 1 in steps, no gap ≥ 1.5 s at 4×; the late weather
  never holds the reveal). Before → after on the profile: long frames 1.66 – 1.76 s + the page's STALL row → the longest 203 – 222 ms, no row.
- `harbor().bakeLeft` (the bakers' queued steps) — the perf group waits for a re-bake while it MOVES (a tier-2 re-bake at 4× is ~33 s here).

## THE RULES FROM CLAUDE.md (moved Dec 8 — THE SCHOOL-BOOK FIX: room for NEVER REVEAL UNBAKED; the text CLAUDE.md held, verbatim)
- NOTHING STARTS COLD: a sky show begins only with its pieces ready (a warm-up a piece a task + a ready() gate), never loaded or baked in its first frame → docs/harbor.md "THE BOOT CLEANUP".
- THE CHRISTMAS LIGHT RULE: no live light — a glow / a pool BAKED once a look, real art, pictures decoded off the frame, nothing allocated in a running frame, an A/B switch a piece → docs/harbor.md "THE CHRISTMAS SIGN".

## THE RULES FROM CLAUDE.md (moved Dec 3 — LIGHTS OUT P5, THE CLAUDE.md TRIM: the text CLAUDE.md held, verbatim)
- THE CARRY (CITY A): `node scripts/build-file-hashes.mjs` after ANY change under js/ css/ assets/ data/ (`tests/file-hashes.test.mjs`) — a deploy downloads only the changed files; /audio kept by version. THE FIRST-VISIT BUNDLE is BUILT AT DEPLOY (`scripts/deploy-build.mjs`, vercel.json's buildCommand — never committed; `serve.mjs` serves it from memory; `tests/integration/deploy-sim.mjs` = the deploy's step locally) → docs/harbor.md.

## THE RULES FROM CLAUDE.md (moved Dec 9 — SIDEWAYS FIX B, THE CLAUDE.md TRIM)
The lines CLAUDE.md held for this area until Dec 9, word for word (CLAUDE.md keeps ONE short line + a pointer here — back under its 36 KB target).

- ONE DEPLOY AT A TIME: a phone never runs two deploys' code — `sw.js` pins every page to its build (lazy chunks too; gone → ONE reload, only at a RETURN — never mid-tap, mid-match or with a pop-up open — logged to /admin) → docs/harbor.md "ONE DEPLOY AT A TIME".
- THE DAY PAINT (a sign's day face is PAINT) · THE PAGE'S CLOCK · NEVER A GAME TWICE AS A SIGN · THE LED BILLBOARD EXCEPTION · THE BOOT HEADERS (a boot module's long history: `docs/harbor/boot-headers.md`) → docs/harbor.md (moved Nov 25).

## THE BOOT TRIM (THE LID PASS — Dec 16 2026)
THE LID PASS added ~6.9 KB to the boot list (THE FRESH CHECK in firebase.js / room.js / rules-lag.js, THE OWED RUN in daily/today.js); it
pays for it by moving these three pass-history comment blocks here VERBATIM (each file keeps a one-line pointer). No code changed.

### `js/core/harbor-tower.js` (was lines 1…)
```js
// CITY 2.0 — 9e: THE CONSTRUCTION TOWER (plan.md "## THE CONSTRUCTION TOWER", the owner — PURE: tests/harbor-tower.test.mjs).
// THE TOWER MOVE (Dec 12 2026 — the owner's Oct 28 8:34–8:39 pm decision, docs/harbor/decisions.md): ONE skyline spot — the far-left hero
// `empire` (core/harbor-layout.js, f ≈ 0.105: the stepped tower with the mooring mast, its base hidden behind the speakeasy, its roof
// billboard + the near band) — on a ~one-year cycle on the REAL calendar, the same for everyone (9e's slot was `wordV`, the vertical word
// tower left of the wheel: it stays a normal finished building now and keeps its window words all year):
//   SPRING   the old building comes down by IMPLOSION — always — on the third Sunday of April at 10:00 (announced by the banner plane the
//            three days before: "DEMOLITION SUNDAY 10 AM"): the siren, the horn blasts, flashes down the floors, the drop, the dust cloud
//            rolling over the harbor; anyone who missed it sees the empty lot + the settling dust later
//   →        the lot cleared (the rubble + the excavator sit behind the speakeasy: the skyline shows the GAP) until June 1
//   SUMMER   the new tower RISES a few floors a week, June 1 → September 1 (BNAME, the owner Oct 28: ~3 months, was 4.5) — a steel
//            frame, the cladding following — with THE CRANE (its jib swinging by day, the red beacon at night) + work lights at night
//   TOPPING OUT  (Sept 1–8) a small evergreen + a flag on the top beam
//   FINISHING    clad, dark (no neon, no lit windows, NO WORDS — NO NEON on the construction, the owner Oct 28: the work-bulb lines only),
//            the crane down mid-September, until THE GRAND-OPENING NIGHT (the FIRST Saturday of OCTOBER, 7 pm — clear of November's
//            Thanksgiving build-up + the holidays): its neon lights for the first time, searchlights sweep the sky
//   WINTER   it stands finished — until next April. Each cycle a different DESIGN (form, stone, crown), so the skyline evolves.
// THE TALLEST IN THE CITY (the owner, Oct 28 8:37 + 8:39 pm): every NEW design (DESIGNS[1…]) stands taller than every other building — its
// crown's tip LEVEL WITH the SPEAKEASY line ("——◇" left of the word), the crown + the line side by side, never touching the line's glow
// (harbor-layout.js#tallSlot measures it on each screen) — WITH WORD WINDOWS by night (a second place for messages: until the owner picks
// its words it lights whatever the vertical word tower lights — lights.js#twin). DESIGNS[0] = the EMPIRE exactly as it stands today.
// THE SUN MUST NOT BREAK: the layout keeps a FIXED skyline envelope with this slot always at its TALL full height (harbor-layout.js#envelope)
// — the sun's arch fit, its catch time + the god rays read it; only the drawing changes.
// THE FIRST CYCLE starts with the April 2027 implosion: until then today's tower stands (9e's decision — no construction site appears
```

### `js/core/harbor-neon.js` (was lines 755…)
```js
  // (NEON PASS 5 — the owner's glance test: every name >= 10 pt at 390 wide. The roof signs are STACKED — the mark on top, the name
  // across the whole cabinet under it — and take names of up to 6 letters; the longer ones hang as icons or on the billboard)
  // (DT1 — the owner: THE LEFT ROOF-SIGN SLOT IS GONE — n-roof, the box on the top-left roof — so the EMPIRE behind it shows whole:
  // its outline, fins, ledges and windows. 3 named signs a night + the billboard)
  // (NEON PASS 5: n-par — PAR's narrow vertical name, 10.5 pt wide between PAR's roof and docked Rosie — is gone: six stacked letters
  // stood 5.7 pt there, and no taller box fits)
  // Part 6a (the owner's SIGN PLACEMENT RULE: no sign covers a hero tower's face or outline): the sunburst's named sign is gone
  // and the HOTEL blade with it (its thin letters didn't read) — THE GAME BLADE takes the hotel's spot: a projecting vertical
  // cabinet with chasing bulbs, tonight's game (≤ 6 letters: they stand ~9 pt tall on a phone, the glance test)
  // NEON PASS 3 (the owner: the bulbs fought the letters): a bigger cabinet — the LETTERS win (bigger, brighter tubes on a dark
  // panel), the bulbs on an OUTER FRAME with a dark gap between them and the letters (signs.js#bladeLayout)
  // NEON PASS 4 (the owner: "the blade is partly hidden behind the building in front of it on some nights — the whole word must
  // read"): it was docked ROSIE — her twin stacks + their bulb strings stood over its last letter for her four minutes alongside.
  // She now rests bow-out (core/harbor-boats.js) and the blade ends 2.5 pt over her stern's bulb string (its top 1.5 pt under the
  // hotel's roof): every letter clear, still ≥ 10 pt (signs.js#bladeLayout) — tested against her docked silhouette
  // (DT1 — THE SLOT RULE: the blade takes ONE-WORD names only — words: 1)
  // (CITY B — THE HOTEL BLADE, the owner Nov 14: `rot: 'hotel'` = its OWN seeded rotation of the playable names that fit (PRISM · HOLDEM ·
  //  JAY / WALK), never the speakeasy blade's game that week; `split: 2` = a SIGN_SPLIT name may stack as its two words here)
  // (CITY D — the owner, Nov 15: the hotel's vertical sign rotates PRISM / HOLDEM ONLY — JAY / WALK is too long there: no `split` — a two-word
  //  name never fits it)
```

### `js/core/harbor-beat.js` (was lines 239…)
```js
// ---- THE LEAD (M2 → the beat-sync pass, Oct 24 2026 — docs/audio.md#the-beat-sync-pass). A mood song is an <audio> element; the
// samples that reach the Web Audio graph (and the speaker after it) can run ahead of (lead < 0) or behind (lead > 0) its currentTime.
// Nothing reports it, so each phone MEASURES it: a kick the listener hears at element-clock `at` entered the graph `lag` earlier (the
// listener's own delay), so at − lag − the beat = the lead. Heard = at − the output − the lead. On iOS it MOVES: her phone read −34…−42
// ms in a fresh session and +107 / +237 ms after coming back from the home screen (WebKit re-buffers the element's audio on the way
// into the graph) — so the lead is ONE estimator that is always running:
//   · every strong kick on a trusted grid gives its distance from the nearest beat AS THE LIGHTS PLACE IT (wrapped to ± half a beat
//     round the current lead); the median of the last LEAD_KEEP, once LEAD_N agree (their middle half within LEAD_SPREAD), is the
//     residual — how far the sound sits from the lights
//   · SETTLING (leadFast: after a resume / rebuild / page return / route change): the lead moves to the residual in bounded steps
//     (half the gap a kick, ≤ FAST_STEP) — a +240 ms shift is absorbed in ~5 agreeing kicks after the first LEAD_N; it ends when the
//     residual is within LEAD_DONE (locked), or quietly after FAST_S s (the lead stays where it is: never a wrong value)
//   · LOCKED: small nudges only (≤ SLOW_STEP a kick toward the residual); a residual steadily past SKEW_S (the sound moved with no
//     event) starts a settle on its own
//   · scattered kicks (the middle half past LEAD_SPREAD) never move it; the lead is bounded to LIVE_MIN…LIVE_MAX; the value SAVED per
//     device stays within LEAD_MIN…LEAD_MAX (a return's shift is this visit's)
//   · the kicks never change the tempo, the beat index or the source — only this one number, slowly
// (Her iPhone: −42 ms with Safari's own outputLatency 18 ms — WebKit taps an element's audio ahead of its player clock; the sign is
// right: the lights land 24 ms before the element's clock reaches a beat, i.e. when the beat is heard.)
```

## THE iPHONE FIX PASS (Dec 16 2026 — docs/harbor/passes/iphone-fix.md)
- **A STALL NAMES ITS FRAME** (`scene.js#frame` → `frameEnd`): every frame times its parts — mk9's marks (+ `the tower + the radio`, `the look
  + the weather`, `a re-fit`), one clock read a mark — and a frame ≥ 60 ms leaves `frame: <its heaviest part> N ms` in the stall report's long
  tasks (`ui/long-tasks.js` — Safari's only record of a long frame: it has no long-task API); a turns piece leaves `turn: <name>` (`turns.js`, the
  at-once path too). A stall's row adds the longest inside its gap (`frameGap` → `longFrameIn`): "the city stalled 1733 ms (a frame gap — the
  page was BUSY, the longest frame: bakes 1700 ms of 1715)". Proof: harbor `stallfix` part 3 + `wk-stallname.mjs` (red before, green after).
- **THE SNOW STALL** itself was NOT reproduced (KNOWN ISSUES) — no look change, nothing moved off a frame: nothing measured needed it.
- **A FAILED LAZY IMPORT** names its module, is asked ONCE MORE under a new address, and one nobody catches is the quiet `lazy-fail`
  (`ui/lazy-import.js`, `errlog.js#lazyQuiet` — docs/testing.md "THE iPHONE FIX PASS"). ONE DEPLOY AT A TIME + "a file is never refused while
  the network works" unchanged: the second ask is a new address the worker serves like any other.

## THE RULES FROM CLAUDE.md (moved Dec 16 — THE TRIM: the text CLAUDE.md held, verbatim)
- THE WINDOW RULE: every window moment enters by its own motion or the blind cycle (`core/harbor-moments.js#ENTERS_BY_MOTION`).
- THE WINDOW STANDARD: the shadowboxer + the boss's TV room are the bar — one real light, its shadows, smooth eased motion.
- THE PEOPLE RULE: nobody appears or vanishes in view on the promenade (`core/harbor-witness.js#rejoinVisits`, people.js#guard).
- THE SOLIDS: every solid thing on the promenade is ONE registry (`core/harbor-solids.js`) — every walk goes round it.
- NO LAMPPOSTS: the implied lamps; the light in ONE pure module (`core/harbor-light.js`; `&light=old` for A/B).
- NOTHING STARTS COLD: a sky show begins only with its pieces ready (a warm-up a piece a task + a ready() gate) → docs/harbor.md (moved Dec 8).
- NEVER REVEAL UNBAKED: the city shows only with its first bake in (the boot screen / held picture stays; THE HARD CEILING 20 s); then the late pieces ONE AT A TIME (`harbor/turns.js`) → docs/harbor.md "THE SCHOOL-BOOK FIX".
- THE TIMER FRAMES: no frame callback for 2 s on screen → the scene's frames from a timer (`scene.js#timerCheck`); /js + /css revalidate; THE STALE COPY's one reload → docs/harbor.md (THE BOOT HANG PASS).
- THE CAMERA RE-BAKES AT MOST ONCE AFTER THE REVEAL (a weak device's dock move settles first; a late weather answer never holds its reveal) → docs/harbor.md "THE STALL FIX PASS".
- NO TRAFFIC DURING THE LEGENDARIES + THE FIREWORKS (`core/harbor-legend.js#trafficHold`); every vehicle planner reads it.
- THE TOWER MOVE (Dec 12): the construction slot = the far-left `empire`; every NEW design THE TALLEST (tip level with the SPEAKEASY line, never in its glow — `harbor-layout.js#tallOf`) + word windows (wordV's words — lights.js THE TWIN) → docs/harbor.md.
- THE WEEK REMEMBERS: every playable game is up on a city sign each week — a roof takes a name not yet up this week first (`core/harbor-neon.js#assignSigns`).
- THE CHAMPION'S ANNOUNCEMENT (`core/harbor-champshow.js`, lazy — 0 in the boot): one day + one night show a phone a week; it waits for the sky → docs/harbor.md.
- THE WIND IS ONE STATE (`core/harbor-wind.js` → scene.js#WF once a frame): anything that moves in the wind reads it.
- THE CHRISTMAS LIGHT RULE: no live light — glows + pools BAKED once a look, nothing allocated in a running frame → docs/harbor.md (moved Dec 8).
- THE BEAT: the lights follow the song's grid; a TRUSTED GRID ALWAYS PUNCHES; the kicks only calibrate the lead (`core/harbor-beat.js`).
- 3D only as BAKED sprites (`scripts/bake-model.mjs`); lettering nothing passes in front of → THE CRISP LAYER (crisp.js).
- The city's module rules (the force flags + `safeCtx` · THE CITY TIMETABLE · THE RADIO · THE LOAD / BOOT BUDGET / PRELOAD / WATCHDOG · THE REJOIN LIMIT · `lazyImport` · THE BOX GATE · THE TRI-VISION · THE SIGNS …) → docs/harbor.md (moved Nov 22).
- THE DAY PAINT · THE PAGE'S CLOCK · NEVER A GAME TWICE AS A SIGN · THE LED BILLBOARD EXCEPTION · THE BOOT HEADERS → docs/harbor.md (moved Dec 9).
