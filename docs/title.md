# The title screen (NEON SPEAKEASY)

Deep-dive for the title screen: the opening sequence, the district scene, the logo, the menu.

> **CITY 1.0 OUT (Nov 5 2026) — read this first.** City 1.0 ("the district") is DELETED: its scene, the street (lamps, trees, buses,
> the stop light — `core/street-life.js`, `core/trees.js`), the people (`core/people.js`), City 1.0's rain, birds, signs + ticker, party
> windows and the old lobby screen. The sections below that describe THEM are HISTORY (the code: the git tag `city-1.0-final`; a video +
> screenshots: `Downloads\NEON\museum`). What the Harbor still runs from them MOVED (git mv, unchanged): the sky fx, the sun, the stars,
> the frozen pane, the rainbow, the planes' pure half, the weather fx, the live weather, the 2D fireworks → `js/screens/harbor/`; the
> marks + the tube alphabet, the palette, THE NEON COMES ALIVE's plan → `js/core/`; the menus' still → `js/screens/backdrop.js`
> (the paths below are the new ones). The Harbor's own docs: `docs/harbor.md`.
>
> **THE TITLE TODAY (four files — CITY 1.0 OUT split the 2,000-line closure with `scripts/split-closure.mjs`; shared names through live
> getters / setters, no behaviour change):** `title.js` (mount / unmount, the sequence, the sign's dress, the room's wiring, the screen's
> update, THE CITY COULDN'T LOAD — the Harbor's module failed twice: a card + RELOAD) · `title-neon.js#createNeon` (THE NEON COMES ALIVE,
> THE RACE, THE MUSIC STARTING) · `title-taps.js#createTaps` (the living city's taps, the screen at rest) · `title-dock.js` (THE FLANK's
> markup — createDock — + its work — createDockWork: JOIN, HOST, the notes, the rings' light, the streak flame on YOU). THE STUCK JOIN
> (Nov 5): the room's edges reset JOIN + HOST (`title.js#freshDock`) — the title is never unmounted by a room.


## CITY H1 — LEAVE ON THE DOCK + THE LEAVE SHEET (Nov 18 2026 — the owner, Nov 17–18; docs/harbor/passes/city-h1.md)
- **THE ROOM DOCK's left ring = LEAVE** (JOIN outside a room, LEAVE inside — a door-out icon over the word, the same ring; `room-dock.js`, class
  `.rdk-leave`) → **THE LEAVE SHEET** (`ui/leave-sheet.js`, lazy): "LEAVE <ROOM WORD>?" · STAY | LEAVE (the danger tube); the host leaving reads
  "HOST GOES TO <NAME>" (the same pick as `room.js#leaveRoom`'s hand-off — `core/room-logic.js#nextHost`), the last one "THE ROOM CLOSES". ONE
  sheet for every way out — it REPLACES every "TAP AGAIN TO LEAVE".
- **INVITE moved to the TOP of GUESTS:** the room's word over ONE big pink INVITE (`room-guests.js` `.rg-invite`); the guest list's foot keeps LEAVE
  ROOM (→ the sheet). The GUESTS tab GLOWS + its dot while you're alone (`.rdk-alone` — the old ring's breathe, until you invite or a guest
  arrives). The host card: "or GUESTS → INVITE anytime". The dock's size + labels otherwise unchanged; NEW GAME's word is GAMES (the cyan glow +
  the breathe kept); REMATCH reads RE / MATCH, two lines, bigger. Harbor `newstart`: THE DOCK's LABELS GET AIR (every label ≥ 4 pt from its
  neighbour at 390 × 844 + 375 × 667 — host / guest × lobby / after a match).
- **☰ IN A ROOM:** LEAVE at the VERY TOP (a game or not — the same sheet); a SOLO room: ONE row, QUIT — BACK TO THE CITY (the same sheet → the
  solo leave, `host.js#soloLeave` through `__nsPlayNow`) — no QUIT TO THE ROOM / END GAME there. ☰'s DAILIES row: gone outside a room (the dock's
  DAILIES + its dot is the way in) — KEPT in a room, whose dock has no DAILIES (the dailies would have no way in from a room).
- The chat's quick replies: the squared chip (a 9 px corner — NO PILLS). THE RADIO's ledger: its IN THE CITY / ROOMS / GAMES doors `data-press`,
  the ledger's + the push paper's async answers painted after the lift (`afterTap`).


## CITY G — THE THREE-WAY CORNER BUTTON + A CONFIRM CONTROL PRESSES (Nov 18 2026)
- The music corner button is three-way (docs/audio.md "CITY G"): MUSIC OFF · EFFECTS ON → ALL SOUND OFF (a speaker ✕) → SOUND ON, a toast each tap;
  ONE builder `audio/sound-state.js#wireSoundButton` (the app + /board); the title's tube icon carries the speaker too (`.nd-cic .sp`). The muted
  hint pill is gone.
- THE TAP WATCH: every confirm-by-second-tap control (`components.js#confirmTap` — "TAP AGAIN TO LEAVE", every tube / row with `confirm`) acts on
  its OWN press + lift (`data-press`) — the owner's two lost taps on ☰ → LEAVE ROOM (the first tap swaps the label + restyles the row; iOS sent the
  second no click). wk-press: a CONFIRM row, the clicks killed.
- SAVE YOUR KEY (`profile/keypop.js`) is asked again AFTER its lazy imports (a game that began in that gap got the sheet over its end screen) and
  never over a running daily (`.dy-run` in KEYPOP_COVERED).

## The title screen (NEON SPEAKEASY)
NEON SPEAKEASY is the bar behind an unmarked door in a neon district at night; every game is a room inside. The title is
the street outside: the district, the sign over the door.
- **Sequence** (`title.js`): FIRST VISIT on a device (`localStorage nd:entered`): the dark district + rain + TAP TO ENTER (the tap
  unlocks audio — iPhone needs it — and starts menu.mp3 through the normal music system) → POWER-ON: windows light up in a
  wave from the street up (ease-out, ≈1.6 s), billboards boot, the haze takes the colour, a low swell (`ambience.js#cityPowerOn`)
  → the SIGN: each tube letter flickers on with crackles + a mains hum, then holds → the menu eases in (staggered). ≈3.4 s.
  Every later visit plays the same full boot without the gate; stepping back from the name / profile screen gets a quick
  ≈1.2 s re-light (`sessionStorage nd:back`, set by setup.js). The boot screen never takes taps (`#boot { pointer-events: none }`).
  A tap anywhere skips. REDUCED EFFECTS (settings, now global: `settings.reducedFx`, also PRISM DROP) or prefers-reduced-motion:
  a 0.7 s fade, no drift / rain motion / showcase drift. Every ~20–40 s one letter gives a tiny flicker.
- **Scene** (`district/scene.js`, Canvas 2D like PULSE): sky + 4 skyline layers far→near (each pre-rendered DARK + LIT, the
  lit one with a baked bloom), haze at each layer's feet, beacons, two searchlights, planes and satellites (aircraft.js), holographic
  billboards cycling the games' own art (one per side per near layer), the wet street with the whole city reflected and
  rippling, light streaks under the billboards and the sign, puddle ripples, two rain layers, a vignette. Once fully on, each
  layer + its haze and the street + its reflection are BAKED into one image each (~35 drawImage calls a frame); every
  gradient is a cached sprite. Parallax: a slow drift + device tilt (deviceorientation, never asks for permission — iOS just
  doesn't send it) + the mouse on desktop. Tiers 2/1/0 (DPR 2/1.5/1, rain layers, shimmer, ripples) step down when
  the p75 frame > 19.5 ms; rendering stops while the tab is hidden; `destroy()` zeroes every canvas when the title leaves
  (the scene element lives on <body>, behind #stage). Measured: 60 fps at every tier at 4× CPU (GPU); 6 title↔setup
  cycles leave one scene and no heap growth.
- **Logo** (`ui/logo.js`): "NEON" as four bent glass tubes (glass, wide + near glow, body, white-hot core, a hairline highlight,
  electrode caps, mounting clips), "SPEAKEASY" in Orbitron with wide tracking, framed by Art Deco rules ending in a diamond (`.nd-word::before/::after`, an inline SVG), the tagline `TAGLINE`. The same markup is used lit
  in the lobby header (small), unlit in the boot screen, and by `brand.html` for the icons (the tube N) and the link preview.
- **THE BOARD** (BOARD in the dock, gold): the global leaderboards (`docs/profiles.md`); YOU in the dock (your emblem) opens the
  membership card; each preview sheet shows the game's top 3 and your rank.
- **Menu** (the dock: THE FLANK below, Oct 20 2026; before it THE NEON RING): HOST (the one glowing element; with a saved profile it opens a room in one tap,
  otherwise the name/avatar screen first), JOIN (one real input under four boxes: native keyboard, auto-caps, paste of a HUSH WORD
  or a whole invite link, auto-join on the 4th letter, any letter A–Z, inline errors for no room / locked door / full / removed /
  too many wrong words),
  `?room=` pre-fills it (› glows), REJOIN [CODE] when a saved room couldn't be reached on boot (`state.rejoin`), YOU (the card;
  before a profile, setup in `edit` mode: profile only, back to the title), GAMES: a showcase of the games (tap → a preview sheet
  with art, blurb, player count from MIN_PLAYERS, length from `estimateMinutes(DEFAULT_SETTINGS)`, HOW TO PLAY). No version on the title (it lives in the settings sheet footer).
- Wide screens: the skyline sits lower and wider, the sign larger, the showcase shows every game; the menu stays a 400 px column.


## LIVING CITY (Oct 2026): time of day, seasons, holidays, sky events
- **The sky** (`js/core/sky.js`, pure, tested in `tests/sky.test.mjs`): the player's own time zone (Intl) → a representative
  lat/lon (`ZONES`, else the UTC offset + the region; never a location prompt) → the real sun (NOAA algorithm; sunrise/sunset
  within a few minutes) and moon (phase + position). `look(ms, tz, { alwaysNight })` returns time-of-day weights driven by
  the sun's elevation (`night`, `late` (00:30–05:00), `dawn` (mornings), `day`, `golden` (evenings)), the season (blended at
  the edges, flipped in the south), the holiday with its build-up (`holidayOf`: Halloween, Thanksgiving, Christmas (all of
  December builds up), New Year's Eve, Valentine's, St. Patrick's, Easter (computed), the Fourth), meteor showers on their
  peaks (±1 day) and a rare single star on any clear night, aurora on about one night in five, any time of year (seeded by date: the same for everyone),
  the weather (LIVE WEATHER below: real rain, snow, storms, fog, cloud, wind and cold — never made up; a little snow on the
  Christmas nights), and the NYE countdown / finale (the last 10 minutes before the local midnight, the first 5 after).
- **The palette** (`core/palette.js`): a full colour set per look (night, late, dawn, a hazy matinee day, golden hour),
  blended by the weights, then tinted by the season and the holiday. **The effects** (`harbor/fx.js`): the sun's disc and
  glow (low sun only), the moon at its phase with a halo (kept clear of the sign), aurora curtains low over the skyline,
  shooting stars, fireworks (NYE, the Fourth; a finale after midnight), the sleigh across the moon (very rare, Christmas
  nights), Christmas string lights (more as December goes on), glowing window glyphs (pumpkins, hearts, eggs), the neon
  pumpkin / shamrock rooftop signs, snow, spring petals, autumn leaves, summer fireflies, Halloween bats (a small flock every
  2.5–5 min). Particle caps per tier; Reduced effects stops what moves (the colours stay).
- **The scene** (`district/scene.js`) asks for the look every 2.5 s; when its key changes it repaints the sky and rebuilds
  the reflection; each skyline layer's composite (the hour's tint on the silhouettes, the sun-side rim light, frosted roofs,
  the windows lit right now — they switch on/off one by one with the hour — the trims after dark) is cached by that key.
- **The sign** (`title.js#applyNeon`, THE NEON COMES ALIVE below): dark glass by day; it sputters to life through the golden hour
  and catches when the sun goes behind the rooftops; at dawn it falters and dies letter by letter. On a holiday's full days the tubes change colour per letter (`.sg-<holiday>` in title.css: Halloween orange/violet,
  Christmas red/green, NYE gold, Valentine's rose, St. Patrick's green, Easter pastels, Thanksgiving amber, the Fourth red/white/blue)
  and the scene's sign light follows (`scene.set({ signCol })`). Halloween: an orb web with dew beads in the corner and a spider
  that drops from the E on its silk and climbs back; Christmas: a velvet Santa hat on the N; NYE: the countdown in the tagline.
- **Rare flyers** (fx.js): bat flocks in a random neon (sometimes mixed); a witch on her broom with a spark trail (Halloween
  nights, every 6–11 min); Santa's sleigh with Rudolph's nose and a gold trail above the sign (Christmas nights, every 7–17 min).
  Force them in a preview: `&force=bats,witch,sleigh`.
- **ALWAYS NIGHT** (settings, off by default): the classic night look all day; seasons, holidays, the moon and sky events stay.
- **Where:** the title; the menus' backdrop and THE BOARD's windows show the still the title leaves behind (same hour).
- **Preview switch** (any page, test only): `?when=2026-10-31T21:30&tz=America/New_York` starts the clock at that local
  time; `&force=bats,witch,meteor,aurora,sleigh,fireworks` makes the rare moments happen now.

## LIVE WEATHER + the city's life (Oct 19, 2026)
- **Where the weather comes from:** `GET /api/sky` (api/sky.js) reads the visitor's approximate place from Vercel's IP headers
  (`x-vercel-ip-latitude / -longitude / -city`; no permission prompt, the browser never sees it), rounds it to ~0.5° (≈ 35 miles:
  the cache key and all that's kept), asks Open-Meteo (free, no key) and caches per area for 15 minutes (memory + `wx/{area}`,
  server-only). `core/weather.js` (pure) turns WMO codes + cloud cover + visibility + wind + temperature into
  `{ kind, rain, snow, storm, fog, cloud, wind, windDir, temp, lat, lon, wetAt }` (wetAt: when it last really rained, from the
  past two hours of 15-minute precipitation — RAINBOWS below). The page (`harbor/live-weather.js`) asks after the
  first paint, every 15 minutes and when it comes back to the front; the answer is good for 45 minutes (FP3a: was 75). With it, look() also
  places the sun, moon and stars over the visitor's real area (Grand Rapids sunrises, not New York's). **Without it** (no
  answer yet, local dev, a failed lookup): a dry city with a few fair-weather clouds — the old seeded "rainy evenings" are gone
  for good. Previews never use live weather; `&wx=clear|clouds|overcast|fog|drizzle|rain|storm|snow|sleet|freeze` sets it
  (City 2.0 also `cirrus|veil|mist|stratus|highovercast`).
- **The weather BY LAYERS (FP3a, Oct 24 — the owner's iPhone showed fog at 10:19 + a grey deck under a thin high veil at 11:19;
  docs/harbor/review-3.md#b2):** `normalize` reads Open-Meteo's low / mid / high cover. FOG is conservative + graded: a dense `fog`
  (banks, the foghorn) only for a fog code (WMO 45 / 48) AND under 300 m; 300 m – 1 km (or a fog code at 1–3 km) is `mist` — the
  far skyline's haze + wider halos, no banks, no horn. The SKY: `opaque` = max(low, 0.9 × mid) is what shuts it (≥ 0.75
  `overcast`: the deck, the flat grey light; 0.4–0.75 `clouds`); high cover over an open sky is a `veil` (the sky whitened a little,
  the sun kept, its rays halved — the veil's real look, the sheen + the 22° halo, is 6b's). look() hands every consumer `cloud` =
  the opaque cover (+ `cover` the total, `veil`), so nine places that read "how overcast" stopped greying a bright cirrostratus day.
  The answer also carries `src`, `code`, `vis`, `t` (the model's slot) for the readout. The area stays rounded to 0.5° (the
  owner: privacy); no multi-model median yet (revisit only if wrong weather keeps happening).
- **The readout's weather lines** (City 2.0, `&debug=1`): `wx open-meteo/best_match · 43,-85.5 · slot 11:15 · 9 min old · WMO 3 ·
  cc 100 (lo 100 mid 0 hi 4) · vis 12.2 km` and `→ overcast · opaque 1.00 veil 0.04 fog 0.00 · live` (or `wx FORCED fog (the panel)`
  / `wx seeded (no live answer yet / stale)`).
- **Clouds** (`harbor/weather-fx.js`): fractal-noise shapes (cumulus domes on a flat base, ragged stratus banks low near the
  skyline, a seamless overcast deck) with light marched through them — from above (sun, sky, moon) and from below (the city's
  neon on the bellies at night) — re-coloured as the hour changes; built a little each frame after the opening sequence (never a
  long frame) and faded in; drifting with the real wind. The moon dims behind thick cloud and glows through thin.
- **Rain** (`district/rain.js`, replaced the old tiled rain): drops at three depths slanted by the wind (a fifth of the near ones
  catch the neon at night), veils of rain under distant clouds, splashes (a flat ring + droplets) and rings on the street, a
  low spray in a downpour; the signs' own drops follow it. **Storms:** lightning in clusters — the sky lights up behind the
  skyline (the towers stand out black), the clouds light from inside, a branching bolt now and then (left or right of the sign),
  every raindrop flashes, the street brightens, the glass of HOST / JOIN flickers, and thunder rolls in a few seconds later.
- **Fog:** a veil after each far row (the distance dissolves), noise-shaped banks drifting through the near towers, the sign's
  halo spreading. **Snow:** real snowfall in depth (big soft flakes up close, a warm tint at night), drifting with the wind,
  settling on the rooftops and on the sign's tubes (`title.js#snowOnSign`: an SVG of the tubes' top edges, in over a minute);
  the first snow of each winter (per device) starts with a hush of a few big slow flakes.
- **Deep freeze** (`harbor/frost.js`, real cold only: from −4 °C / 25 °F, full by −12 °C / 10 °F): fern-like frost creeping in from
  the screen's corners and edges (baked once, kept clear of the sign and the buttons), icicles under the nearer roof lines,
  rime on the roofs, frosted glass on the lit windows.
- **The glass of the dock** (`title.js#tintGlass`, `--dk-glow / --dk-tint`): the sign's neon after dark (the holiday colour on its
  days), amber at golden hour, rose at dawn, cool frosted daylight; rain beads and runs down it while it rains. Labels unchanged.
- **Birds** (`district/wildlife.js`): GEESE in V formations in the migrations (Mar–Apr flying north: out of the haze toward us;
  Sep–Nov south: away into the distance), wingbeats rippling down the arms, sometimes a straggler; SWIFTS round the rooftops on
  summer evenings; PIGEONS on a roof at one side by day (bobbing, pecking, turning) — tap them and they burst up, wheel round
  and land again (they also go on their own every few minutes); a rare HERON crossing near the moon on warm nights.
- **The street** (`district/street.js`): traffic at the towers' feet following the clock (`trafficAt`: the 8 am and 6 pm rush,
  weekend evenings, a stray cab at 3 am) — head lights one way, tail lights the other, their light streaked on the wet street, small
  cars (and cabs) by day; an ELEVATED TRAIN above the low middle roofs of the near row every few minutes (`trainGap`: more in the
  rush, none 1:30–5 am) with lit windows, a headlight and the odd blue spark; STEAM from roof vents and a manhole when it's cold.
- **The sky:** the PLANETS (Venus, Mars, Jupiter, Saturn — JPL elements, `core/sky.js#planetsAt`) where they really are, steady,
  Venus from dusk; LUNAR ECLIPSES on their real dates (`ECLIPSES`, `eclipseAt`) when the moon is up: the shadow crossing, the moon
  copper-red in totality.
- **Loading + cost:** these modules load 0.4 s after the first paint (the title never waits); clouds build in ≤ 2 ms slices;
  every sprite is baked; test-only `&force=no-clouds,no-road,no-birds,no-rain` switches parts off for performance checks.
- **Preview:** `&force=lightning,geese,swifts,pigeons,heron,train,steam,rush,eclipse,freeze` (+ `&wx=` above).

## The title, Oct 2026 redesign: the city is the showcase
- **No game row.** Under the tagline, one line: `N PARTY GAMES · ONE PHONE EACH` (N = the playable games in `GAMES` that friends can
  play together: a SOLO_ONLY game is not counted; it updates itself). The city's billboards (bigger now) cycle the game art; **tapping one opens that game's HOW TO PLAY**.
- **The dock:** THE NEON RING (below) — it replaced the HOST / JOIN pills, the links and the welcome line (Oct 19, 2026).
- **At rest:** after 10 s without a touch the menu, the tagline, the explainer and the corner buttons fade out (1.8 s),
  leaving the sign and the living city. Any touch brings them back and presses nothing (the waking tap is swallowed); on
  desktop moving the mouse wakes it. Not while a sheet is open, the code boxes are open or a room is being made. Local test
  runs (`?emu`) only fade when asked (`&idle=1` or `__district.idle()`).
- **Easter eggs** (taps on the city — from pointerdown/pointerup, not click, which iOS never sends to the city — `scene.hit(x, y)` → `fx.hit`; the moon is silent):
  - windows: tap one to switch its light on or off (it stays that way);
  - the sign: tap a letter and that tube stutters (by day it sparks to life for a moment);
  - the moon: a soft swell of light and circling sparkles; three taps in five seconds send a shooting star off it;
  - the cat: about one night in three (the same for everyone) a cat sits on a rooftop, tail swishing, eyes catching the
    neon; tap it and it springs away (back in a few minutes);
  - the UFO: on clear nights every 8–18 min a polished saucer glides in, hovers over a rooftop and lowers a beam (motes
    drift up it), then zips off with afterimages; tap it and it leaves at once;
  - satellites: see AIR TRAFFIC + SATELLITES below (the old satellite train was replaced).
  - Force them in a preview: `&force=ufo,cat,satellites`.
- **Christmas lights** are now rooflines outlined in bulbs, strings down corners and between close roofs (5 buildings on
  Dec 1 → 18 on the 24th), baked once into a canvas with a few bulbs twinkling on top.
- THE BOARD plays menu3.mp3 (app.js#musicFor).
- **The moon's place** (fx.js#moonPlace): its real path, framed. How far along its arc comes from how far it is between
  tonight's real moonrise and moonset (core/sky.js#moonArc: 0 at the left edge → 1 at the right; mirrored in the south), how high from the true elevation, mapped into the open sky above the rooftops
  (desktop: the full arc, passing over the sign, never behind it). On phones (any portrait screen, or narrower than 760 px — not judged by the sign's size, which shrinks on short screens) the moon keeps to
  the band above it, below the notch, moving left to right through the night and fading in / out at moonrise / moonset, clear of the corner
  buttons. It glides to a new spot instead of jumping.

## The city's signs (Oct 2026) — replaced the billboards
Files: `district/signs.js` (drawing, placement, power, holidays, taps), `core/marks.js` (each game's neon mark + a
single-stroke tube alphabet), `district/sign-logic.js` (pure: the rotation + the ticker's message; `tests/signs.test.mjs`).
- **Four kinds**, all in the main sign's language (glass tube, white-hot core, two blurred glow layers, electrode caps,
  mounting clips, brackets):
  - **Marquee** (the showpiece): an art-deco crown on a near tower — sunburst fan, stepped pediment, "NOW PLAYING" in red
    neon, a theater letter board with the game's name, chasing bulbs all round. A change runs like a split-flap board: cells cascade left to right, each top half folding down on its hinge.
  - **Blade**: a lacquered vertical cabinet off the edge of a near tower on brackets, a border tube and the game's word in
    stacked tube letters (`MARKS[id].blade`).
  - **Icon**: the game's mark (`MARKS[id].tubes`, a 0..100 box) mounted on a mid-skyline wall, with a little transformer.
  - **Ticker**: a dot-matrix band (5×7 font in signs.js) across a building: holiday build-ups ("3 NIGHTS TO HALLOWEEN"),
    greetings, the New Year countdown (alone in the last minutes), then "NOW PLAYING: …" — never leaderboard content.
- **How many / where:** phones 4 (marquee, blade, icon, ticker), wide screens 5 (+ a far icon). Placed each layout around
  the clear zones the title reports (`scene.set({ clear })`: the sign + tagline + 34 px, the dock, the corner buttons): the
  marquee crowns a near tower to one side, the blade hangs on the other, the icon sits near the middle, the ticker and the
  far icon go wherever spreads them out most. Never overlapping each other, a clear zone or a nearer building; each sign
  tries a few sizes and takes the largest that fits. Only the marquee and the blade are bright and close; the rest sit
  back in the haze (`NEAR_ALPHA`). Re-placed only when the screen or a zone changes by ~40 px.
- **Rotation:** one sign changes every 12 s, round-robin, always to a game not already showing (each game holds its sign
  for half a minute or more). The blade only takes names that fit at a readable size (about 15 px tall on a phone; longer
  names show on the marquee, the icon and the ticker); its letters have a softer glow so they read on a phone. Icons and blades power down and buzz back tube by tube; the marquee flips; the ticker just scrolls.
- **The living city:** off by day (glass tubes and brackets visible); since Oct 19 2026 each sign is powered on its own by the neon
  plan (`signs.tick(o.signPower)`): one at a time after the catch, one by one off in the dawn twilight (each with its tube-by-tube
  sputter-on / stutter-off); without a plan the old rule (`P.sign`: all on after dusk, at the title's boot). Holidays: orange/violet tubes, Thanksgiving amber, Christmas red/green bulbs
  (more each December day), New Year's gold + the countdown on the ticker, Valentine's rose tubes, St. Patrick's green,
  Easter pastels, the Fourth red/white/blue. Light spills on the walls and into the wet street; rain streaks catch it;
  a rare small flicker. Reduced effects: no chase, no flicker, plain fades.
- **Taps:** every sign (thumb-sized areas, pointer events) opens that game's HOW TO PLAY; on the ticker, the name under the
  finger (or the nearest one scrolling by).
- **A new game:** add its mark to `MARKS` (else it gets its initials in tube letters) — it joins the rotation by itself.
- **Performance:** each sign is drawn once into offscreen canvases (the unlit sign; one canvas per tube); a frame blends
  those plus ~40 bulbs and the ticker's scroll. 60 fps at 4× CPU on the top tier.
- **Dock cleanup (same pass, since replaced by THE NEON RING):** the rank moved into the welcome line; the explainer line shows only before a profile exists. The window easter
  egg is gone. On phones the moon arches over the sign (rising beside it at the left edge, setting at the right).
- **The rain sound** plays only while it rains on screen (title.js#rainSound: in over ~3 s, out over 4 s); clear, snowy and
  daytime skies are silent.
- **The camera** (Oct 19): the slow automatic drift (±14 px over ~90 s, each row at its own depth) runs on desktop only — on a phone
  nothing drives it (iOS sends no tilt), and a city drifting by itself read as the buildings wobbling (and moved the towers under the
  sun); the rows are drawn at whole canvas pixels (a fractional offset is resampled differently every frame: a faint shimmer).
- **Phones:** the buildings run further down the screen, so the city meets the dock and the blade has room for readable names.
  Since Oct 19, 2026 (all mobile, portrait): the street comes down to just above THE NEON RING (`dockTop` from the bottom safe area,
  measured by title.js → `scene.safeBottom`; a 56–64 px strip for the road, the cars and their reflection), the rooftops come down
  only 3.6 % of the height (`drop`), so the towers are ~40 px taller; the far rows dip in the middle (a valley for the sun's low arc). Wide screens with no room for a blade get a third icon.
- **Rain** falls in about one 4-hour block in four (sky.js#rainOf), random by date, the same for everyone; not the real weather.
- **No marquee (Oct 2026):** it looked out of place in the neon city. Phones now get two neon blades (one each side), an icon
  and the ticker; each blade's tower has its roofline and blade-side edge lined in neon in the blade's colour. Wide screens:
  as many blades as fit plus icons, five signs. The ticker's dots are bigger, bolder and brighter (full brightness wherever
  it sits). The marquee code is still in signs.js but nothing places it.
- **Short Safari screens:** a blade may start lower on its tower (below the clear zone around the tagline) and use slightly
  smaller letters (12.5 px), so phones with the browser bars showing still get both blades.
- **The city winds down:** windows go out one by one from about 10 pm (≈90% at 10:30, 70% near midnight, 50% at 12:30, a
  third from 2 am until dawn) — sky.js lateK + palette LATE.win.
- **The phone moon** rides a wide arch over the sign: rising beside the first N (it may slip partly past the screen edge),
  over the top, setting beside the last N. It may pass behind the corner buttons; while it does, it isn't tappable.
- **Rooftop billboard:** on top of the left blade's tower (else the right one's) a framed panel on steel legs with a catwalk
  and two lamps shows the game's neon mark, its edge lit in the mark's colour. On phones it replaces the wall icon (which
  stays as the fallback when no rooftop has room). It rotates and is tappable like the other signs.
- **Christmas lights on the sign** (title.js#xmasWrapSvg): a wire wound round the sign's own tubes (traced from the live SVG
  with getPointAtLength), crossing in front of the glass and behind it; a glass C9 bulb hangs off the side at every other turn,
  drooping a little; swags with bulbs between the letters. More lit each December night (holiday k), all from Christmas Eve;
  a few twinkle (opacity only); unlit bulbs hang dark.
- The neon trims on the blade towers and the rooftop billboard's edge use soft wide strokes, never a per-frame shadow blur
  (that cost 50 ms frames at 4× CPU).
- **The night sky** (harbor/stars.js): the real brightest stars (~85, with the real constellations), ~780 faint ones (denser
  along the galactic plane) and the Milky Way band (galactic longitude samples, brightest toward Sagittarius, a dust lane),
  turned to the player's estimated place and time and projected facing south (north in the south). Re-rendered every 20 s
  (the sky turns 15°/h — never visibly), a few bright stars twinkle. The Milky Way shows every clear night, richer late,
  washed by a bright moon, hidden by rain; stars fade by day (palette stars). Tested in tests/sky.test.mjs.
- **More neon on the buildings:** every row now carries some (near 55%, far 22%): full outlines, corner + roof, roof lines,
  vertical strips, double bands; thinner and softer further back.
- No EDIT button on the title (the card has EDIT PROFILE).
- **Searchlights are an occasion** (scene.js#searchOn; on PARTY NIGHTS the neon beams below take over): Friday and Saturday nights (fading out toward midnight) and holiday
  nights; never while the Milky Way is strong. Rooted near the sides, nearly upright and swaying, never across the sign;
  holiday colours (Christmas red/green, Halloween orange/violet, the Fourth red/blue…). Preview: `&force=searchlights`.
- **Neon on the buildings is seeded random** (the same city for everyone; widths depend on the screen): each building rolls
  a chance per row (far 45%, near 55%) and a style; in the far rows most are full outlines so they read at a distance.
- The Halloween / St. Patrick's rooftop neon sign sits on a roof near the middle (the sides hold the blades and billboard).
- **Neon outlines get their own pass** (each layer's `neon` canvas, drawn after its fog) so far buildings show whole outlines,
  not just a roof line; and the neon stays at full strength when the windows wind down at night (it had been tied to them).
- **The O dresses up** (title.js#swapO): on Halloween's full days it becomes a neon jack-o'-lantern (gold face, green stem), on
  St. Patrick's a four-leaf clover — bent in the same tube recipe as the letters, so they power on and flicker with the sign.
  Glows are filtered as one group (a filter per small path clips into visible boxes).

## THE NEON COMES ALIVE (Oct 19, 2026) — `core/neon-ramp.js` (PURE), `sun.js#sunMoments`, `title.js#applyNeon`
- **Not the weather:** everything follows where the sun is drawn (`sunPlace`), never clouds, rain or fog. `sunMoments` finds the
  day's moments on the screen's own layout (the sign + tagline, the buttons, the skyline outline): **catchAt** = the LAST time tonight
  the disc goes fully behind the rooftops before it sets (walked back from 20 min after sunset; the low phone arc can't fire it early),
  **clearAt** = the first time this morning it is fully clear of them, **startAt** = ~10° elevation. Before the layout is known: the
  real sunset / sunrise. Cached per local day and layout; the catch differs per screen size by design (what each player sees).
- **The plan** (`neonPlan`, seeded by the date + the place, so a reload shows the same sputters; `neonState(plan, t)` gives any instant,
  `neonNext` the next change — the title schedules timers, it never polls):
  - EVENING: from startAt single silent sputters (80–150 ms, 20–30 s apart) that grow — more often, longer, sometimes two letters,
    later sometimes holding 1–2 s; in the last few minutes the letters STICK one by one (still dropping out now and then); at
    catchAt THE CATCH — all four lock on with the crackle + hum (the only sound; City 2.0: the sputters tick + buzz too —
    docs/audio.md, and the city holds its tier through the catch: `scene.hold`) and a soft bloom (`.is-catch`); City 2.0 (NEON
    PASS 6): ~0.1 s later THE RACE rides on top — a bright surge N → E → O → N, each letter blazing, then a sweep across SPEAKEASY
    (`title.js#raceLogo`; also when a tapped letter re-ignites at night, and now and then on party nights); then the rare
    random flicker as before. The city's signs answer one at a time, a few minutes apart, within ~15 min.
  - THE MUSIC'S FIRST TAP (City 2.0, 7a section 0 — no "tap for music" hint): when the music starts on a visit's first tap the sign
    answers — BY DAY a surge races through the unlit glass N → E → O → N (`raceLogo('surge')`: the race's layers shown through the
    daytime glass by `.nd-surge`, each letter blazing as the head passes, the sign's bloom swelling, ~1.6 s) and fades back to glass;
    AT NIGHT a quicker, brighter race (`raceLogo('first')`). FP3a (FREV B3 — "the first tap sometimes does nothing"): EVERY time the
    MUSIC STARTS — the first tap, the music button back ON, a rescue after the background — found by ONE detector on the title's tick
    (`core/neon-ramp.js#createStartDetector`: the song's clock — `audio/music.js#musicClock`, −1 with the music off / muted / at
    zero volume, or not really sounding — silent ≥ 1 s, then moving), with a 10 s cooldown stamped only when it really ran; lit vs
    unlit from the sign's REAL state on screen (`is-steady && !is-day`); during the intro / a race the answer is PENDING and fires
    when the sign is free; by day the peak + bloom hold ~300 ms longer. In the warm-up (`ramp`) the tap catches. Reduced motion: one
    gentle brighten (the bloom fades up + back, `.nd-glow-in/-out`). `&force=first-tap` (City 2.0) previews it 2.4 s after the intro
    and every 5 s; hooks `__district.signSurge()` (fires now, returns `surge | first | catch | soft | skip:…`) and `__district.surge()`
    ({ count, last: { why, did, at }, pending, cool, running }); e2e-harbor's `neon` + `music` groups check it.
  - MORNING: the city signs go off one by one 30–10 min before sunrise; the logo stays on until clearAt, then falters for 6–9 min —
    letters drop out and come back, die one by one, the last hangs on alone — then the daytime glass look.
  - Never more than one flash every 0.7 s. ALWAYS NIGHT: lit at all times. Reduced effects: no sputters — the sign fades in over
    the ramp (`.is-fade`, `--rf`) and out in the goodbye; the city signs fade on / off one at a time.
- **The phone sun's timing** (THE BIG ARCH in step with the real sky, Oct 20 2026): it peeks over the rooftops at the real sunrise
  and is fully behind them at the real sunset, so the catch lands at the real sunset (Grand Rapids, 19 Oct, every phone size:
  within 25 s of it) and the morning goodbye starts ~5–25 min after the real sunrise (when the disc first clears every roof: 7–21
  min depending on the size's skyline). Above ~4° it is never hidden, so a tower can't swallow it and let it re-emerge; the walk
  back from after sunset still finds the LAST disappearance (`tests/neon.test.mjs`: four skylines × three cities × three dates).
  Desktop: when its disc sinks behind the skyline.
- **The intro** adapts: after the catch it plays exactly as before; before the catch (and in the morning goodbye) the city boots
  but the sign isn't forced on — it joins its stage. **The dock:** icons dark through the ramp, lit from the catch until the last
  letter dies; HOST never sputters — it brightens at the catch and softens (no flicker) when the last letter dies.
- **Letter taps** still work at every stage (the letter returns to the plan's state after its little show). Holiday decorations
  follow their letters.
- **Preview:** `?when=&tz=` shows the right stage for any time; `&speed=60` runs the clock 60× (test-only: the evening in a minute,
  each sputter at its real length on screen — `neonPlan({ scale })`). Hooks: `__district.neon()`, `neonAt(t)`, `neonSounds()`.
- **Tests:** `tests/neon.test.mjs` (stages, the ramp's growth, ≤ 3 flashes / s, sticking, the city signs one at a time, the morning
  order, seeding, Reduced effects, the catch against the drawn sun on phones and desktop, N + S, summer + winter); e2e-title
  "THE NEON COMES ALIVE" (day, ramp, the catch with its one sound, the city answering, the morning, storms, reload, the intro
  mid-ramp, a letter tap mid-ramp, ALWAYS NIGHT, Reduced effects).

## THE STREET, Part 1 (Oct 20, 2026) — `core/trees.js`, `core/street-life.js` (PURE), `district/furniture.js`, `district/street.js`
The street strip at the towers' feet comes alive. It stays small, darker than the buildings and quieter than the sign, the
tagline and the dock's rings. On a portrait phone, light, colour and motion carry it (a bus is ~14 pt tall); shapes are dark
silhouettes baked into sprites, and only lights and moving things redraw. The furniture is its own layer (`furniture.js`: the
lobby will stand guests in front of it).
- **Layout** (`streetLayout`, seeded, stable per size): a phone gets 3–4 lamps, 2–3 trees, one bus shelter (a glass box with a
  softly lit ad panel and a slim stop sign) and one stop light; a wide screen about twice the lamps and trees, the shelter near
  the middle and two stop lights. Spacing is uneven but never bunched. Everything stands on the sidewalk line (HZ), clear of the
  blade signs whose bottoms come down within a lamp's height. At 390 those leave the gaps 0–53 / 83–272 / 302–390 pt (the
  scene reads the real rects: `signs.blades()`). The stop light sits in the right third, its pole clear of the blade, and its
  wet-street glow stops ~30 pt above the dock (the owner's call, Oct 20: right third with a short glow; `&force=signal-middle`
  puts it right of the middle instead). A clear spot near the middle is kept for THE SPEAKEASY'S DOOR (Part 2). The layout waits
  for the signs to be placed and fades in over ~1 s.
- **Trees + lamps as pairs:** every tree stands beside its own lamp, the trunk 10–16 pt from the post on the side the arm
  reaches, the head 9 pt above the canopy's near edge (SIZE: lamp 44, canopy 30–34 × 26, trunk 9, all × K). The posts are drawn
  in front of the leaves. The light falls down through the canopy's top and across its lamp-facing half (a baked lit sprite +
  the same mask in three colour channels, so any lamp colour can tint it in three additive draws). The bus-shelter tree is one
  of the pairs, the shelter on its far side.
- **Trees through the year** (`treeState`, per-tree offsets of a few days; the south shifts half a year): winter bare
  (fine branching that still reads; snow settles on it while it snows; warm string lights at the tips from Thanksgiving through
  Jan 6, never blinking); spring buds, then a fresh light-green leaf-out; one cherry (two on desktop) with about two weeks of
  pale pink blossom fullest around Easter, shedding its petals, then green; summer full and deep green, fireflies only by the
  trees on warm evenings; autumn turns gradually and differently (each tree's end colour takes turns: gold, orange, red), thins
  through November, sheds most in Thanksgiving week, bare by December. Halloween week: a few orange / purple bulbs on one tree.
  Canopies are a few deep lobes under small leaf clusters, re-baked only when `treeKey` changes; by day lit from the real sun's
  side (left in the morning, right in the evening), at night the season's colour, dark, never black.
- **Wind and leaves:** the canopies sway with the live wind (`&wind=` in previews), almost still when calm. Gusts (every
  10–25 s in a breeze) lean the row together, rippling left to right, and spring back. Leaves and petals fall only from the trees, at
  the tree's shed rate × the wind, flaring as they pass through their lamp's light. They drift with the real wind direction
  (from the west → left), lift a little in a gust but never up the skyline, and settle on the sidewalk and the street (capped).
  Small piles build at the trees' feet; on windy days a few skitter across the street. Rain darkens them, snow covers them,
  winter clears them. fx.js's screen-wide tumbling leaves / petals and street-wide fireflies are gone.
- **Lamps:** slim dark iron posts with a short arm and a warm head: a soft halo (wider in fog), a downward cone, a pool on the
  sidewalk, a broken streak in the wet street (stronger in rain). Photocells (`lampLit`): on one by one as the sun drops
  through ~1.5° … −0.3° (before the neon catch), off one by one after sunrise (~0.5° … 2.3°). ALWAYS NIGHT: on.
- **Buses** (`busGap` / `busSlot` on the clock): every 5 min at rush hour, 8 by day, 11 in the evening, the near-empty
  "N1 NIGHT OWL" every 26 min around 1 am, none 2–5 am. At most one on screen; a bus that comes due meanwhile waits its turn.
  Size: about twice a car's height (the owner's call, Oct 20). Warm windows with rider silhouettes, a headlight, tail and brake
  lights, an amber LED route sign scrolling softly ("12 UPTOWN"…; rarely "LAST CALL" / "NOT IN SERVICE"), its window band in
  the wet street; by day a blue-and-white livery with a gold stripe. It's the only vehicle that pulls over: it eases in at the
  shelter, waits 5 s and pulls away. It obeys the stop light.
- **The stop light** (`signalAt`): green 20 s, yellow 3 s, red 20 s (seeded phase; a second light offset 9 s); flashing
  yellow ~1–5 am. A mast arm over the road, a three-lamp head, a small pedestrian signal (orange hand / white walker). Its colour
  glows and streaks in the wet street, and keeps its real colours on party nights. The near lane slows and queues before it
  on red (brake lights) and pulls away on green; the far lane flows (cars follow each other at a safe gap).
- **Car variety** (`carKind` by the hour): sedans, SUVs, compacts, vans, pickups, box trucks (a row of amber marker lights),
  motorcycles (one headlight, quicker), cabs (roof sign), very rarely a 1920s car with round headlights. Headlights warm halogen
  or cool LED; real car colours by day. More vans and trucks in the morning, more cabs at night.
- **Snowplows** (`plowDue`: live snow ≥ 0.2 only): an orange truck with a blade, a slow amber beacon (the part that reads), a
  curl of snow off the blade, salt sparkling behind, and a darker wet lane that fades over ~90 s. No siren.
- **Golden hour:** the low sun's warm light rakes across the sidewalk and the street, and the trees, posts, the shelter, the
  stop light and the bus throw long soft shadows across it. They point away from the real sun (evening: left, morning: right),
  stretch as it drops (1/tan(elevation)) and fade as it sets, under cloud or in rain.
- **The street's party night** (inside PARTY NIGHTS' window and phases): the lamps shift one by one into the party's colours in
  the warm-up (only colours that read against warm white) and ease back by 2 am. At the peak they breathe on the beat (±38 %),
  and their pools, streaks and trees take the colour. THE CHASE: on the first beat of every 8 at the peak a wave of brightness
  runs lamp to lamp, alternating directions. Underglow rises from ~35 % to ~50 % of the cars, and the cabs' roof signs glow. The
  PARTY BUS (most party-night buses) has neon trim in the palette, windows pulsing on the beat and a sign like "PARTY EXPRESS".
  At midnight every lamp flashes in sequence toward the middle, just before the finale. Reduced effects: steady colours, no
  chase, no breathing.
- **Weather + holidays:** rain strengthens the reflections, fog widens the halos, and snow settles on the branches, the
  shelter's roof and the bus roof.
- **Tiers:** tier 1 drops the leaves skittering and halves the falling leaves; tier 0 has no falling leaves, sway or chase
  (and the traffic keeps its old caps). At 4× CPU in software Chrome a rainy party peak with the bus costs the same with and
  without the street (the suite measures both in one browser; absolute numbers there move with the machine — the pacing gates
  compare against a plain scene measured alongside, after a warm-up page: a fresh browser's first page runs slow for ~10 s).
- **Previews:** `&force=bus,partybus,owl,red,green,gust,shed,blossom,lights,chase,plow,moto,truck,vintage`, `&wind=<m/s>`,
  seasons via `?when=`, the party via `&force=party`, snow via `&wx=snow`; `&speed=` speeds the timetables, the signal, the
  photocells, shedding and plows (and the traffic up to 3×). Test-only: `&force=no-street`, `signal-middle`, `no-st-trees|no-st-lamps|no-st-ground|no-st-front` (pacing bisects). Looks:
  `shots.mjs --scenes blossom,summer,autumn,autumn-night,winter,plow,owl,day-bus,golden,street-party,street-rain --crop street`.
  Hook: `__district.street()`.
- **Tests:** `tests/street.test.mjs` (trees by date incl. the south, Thanksgiving, Easter, the lights; the layout rules at three
  phone sizes + desktop; the bus timetable; the signal; the car mix; plows; the photocells); `tests/integration/e2e-street.mjs`.

## THE STREET, Part 2: THE PEOPLE (Oct 21, 2026) — `core/people.js` (PURE), `district/people.js`, `district/street.js`
A person is ~10 pt tall (the owner's call: between real scale and the brief's 11–12). Light and colour carry them: a rim of the
nearest lamp's light on that side, an umbrella's colour, the lit doorway behind them. Part 1's door spot widened to 64 pt for the
door, its doorman, rope and line (on a 390 phone that leaves 2 trees; every other size keeps its 3).
- **THE SPEAKEASY'S DOOR** (`people.js#drawDoor`, its own layer; `scene.door()` / `__district.door()` gives its screen position +
  tap target for the lobby): an unmarked dark door set into the near building's base, a warm sconce, an amber peephole slot at eye
  level, a brass knob, a tiny pink neon cocktail glass (the only marking), its light on the sidewalk and in the wet street, and a
  broad doorman rim-lit by the sconce. The sconce washes the wall warm, so the doorman's and the line's silhouettes read against
  it. Its still parts are baked per light level into two sprites (solids + its lights added). By day: an ordinary dark door, the
  sconce and the glass unlit, no doorman — you'd walk right past it.
  - **Visits** (`doorGap` / `visitSlot`, on the clock): every ~4 min by night (rarer 3–6 am), never by day. Someone walks up, the
    peephole flicks brighter, the door opens a crack (a warm slice and the room's glow), they slip in, it closes.
  - **The hint** (`hintDue`): once the title has rested 20 s, every ~30 s the peephole flicks open on its own — an invitation.
  - **Party nights** (and New Year's Eve, 8 pm–2 am, whatever the day): brass posts, a red velvet rope, a line (`lineLength`: 3 in the
    warm-up → 5 at the peak, 6 on desktop; thinning to nobody after hours) rim-lit in the party's colours against a party-coloured
    wash; the door admits from the front of the line every ~1 min; the slice pulses faintly, the neon glass breathes on the beat.
- **KNOCK ON THE DOOR** (an easter egg that's a real way in): a tap on the door (pointerdown + pointerup) → a soft double knock
  (`ambience.js#knock`, the SFX bus), the peephole slides open with a warm flash, and the JOIN panel opens exactly like the JOIN
  ring. The target is 44 × 44 pt (46 at 412) and is the LAST thing `scene.hit` checks (never a cat / UFO / moon / sign tap). Taps on
  the dock and the corner buttons never reach it; at 390 / 402 / 412 it sits ≥ 38 pt above the dock (e2e-title "knock" checks the
  geometry and every dock button). Reduced effects: no flash, the panel still opens.
- **The people** (`pedWant` / `pedKind`): 1–3 on an evening, a couple more at rush hour and on party nights, almost nobody 2–5 am,
  a few by day. Someone alone, a couple, a dog walker, someone waiting at the shelter who boards when the bus stops (now and then
  someone steps off). Dark silhouettes with a walking stride at night, a rim of the nearest lamp's light on that side (they brighten
  under a lamp); plainly dressed by day. They fade in and out at the screen's edges and stay on the sidewalk line.
  - **Rain** (`umbrellaFor`): umbrellas — coloured domes (red, blue, yellow, black, teal, plum) with a scalloped rim and a soft
    highlight, catching a little light at night, their colour streaked in the wet street; drizzle brings some out, rain nearly all.
    **Snow**: hoods, slower steps, footprints fading on the sidewalk (40 s).
- **THE CAB HAIL** (`hailGap`: evenings and nights, more often on party nights): someone walks to the curb and steps toward the
  street; a cab comes in the curb lane, pulls over with its amber hazards flashing, its interior light flicks on as the door opens
  (the warm flash is what reads), they get in, it pulls away. The cab obeys the stop light. (`people.hail` ↔ street.js.)
- **Spray** (street.js): in real rain the wheels throw a soft fan of spray, lit by the street (capped: 140 on tier 2, 70 on tier 1,
  none on tier 0 or under Reduced effects).
- **Windows through the night** (core/sky.js `lateK`): already there (fewer from ~10 pm, a third lit by 1:30 am, party nights lit
  until 2 am); Oct 21 changed the small hours' end: before dawn only a few kitchens light again (~half lit by 6 am, gradually),
  then the dawn takes over — it used to snap back to every window lit at 5 am.
- **Holidays on the street** (`holidayStreet`): Halloween evening (5:30–9:30 pm) a small group of trick-or-treaters with glowing
  jack-o'-lanterns that bob as they walk; New Year's midnight: the line at the door holds sparklers; July 4th after dark: someone
  with a sparkler; Christmas week (Dec 18–26): a wreath on the door with a few warm bulbs. Rare, never a crowd.
- **Tiers / Reduced:** tier 1 halves the people (+1) and the spray; tier 0 keeps the door and at most one person, no spray. Reduced
  effects: people still walk (slowly), the door still opens, no spray, no flash on the knock.
- **Performance** (`e2e-people.mjs` PERF): the draw's own cost (`__district.cost()`, not the 16.7 ms-quantised frame intervals),
  alternated with the same scene without the street. The worst real case (a rainy party peak: the bus, the chase, the line,
  umbrellas, spray, a hail) costs ~49 ms a frame vs ~42 without the street at 4× CPU in software Chrome — the scene's own cost
  there is already over a frame; on a phone's GPU the street's share is what the test guards. (Oct 21: streaks went from 9
  bands to 6, the fallen leaves, each lamp's light, each canopy's lit side and the door's still parts are baked.)
- **Previews:** `&force=door,line,peds,umbrellas,hail,spray,hint,halloween-kids,sparklers,wreath` (+ `&wx=`, `&force=party`,
  `&speed=` for the people, visits, the hint and the hails). Knock: tap the door. Test-only: `&force=no-people`,
  `no-pp-door|no-pp-figs|no-pp-ground`. Looks: `shots.mjs --scenes umbrellas,party-line,hail,small-hours,halloween-kids,
  nye-sparklers,door,door-day --crop street`. Hooks: `__district.street().people`, `__district.door()`, `__district.cost()`.
- **Fixed on the way (Part 1):** the street furniture waited for every blade sign to have been drawn once; a blade still pending
  (no game on it yet) kept the whole street hidden. `signs.blades()` now places a blade from its layer before it's drawn; and a
  re-placement that lands on the same spots no longer fades the street out and in.
- **Tests:** `tests/people.test.mjs` (who's out when, umbrellas, the door's visits + the hint, hails, the line, the holidays, the
  windows through the night); `tests/integration/e2e-people.mjs`; e2e-title group "knock".

## RAINBOWS (Oct 20, 2026) — `core/rainbow.js` (PURE), `harbor/rainbow.js`, `/api/sky`'s wetAt
After REAL rain only: a daytime rainbow, a moonbow on ordinary nights, a neon rainbow on PARTY NIGHTS. Rare by nature: the rain
has to stop where the player is, and the sky has to allow it.
- **After the rain** (`lastRain`, `bowSchedule`, `bowEnvelope`): `/api/sky` also asks Open-Meteo for the past 8 quarter hours of
  precipitation (`minutely_15`, no forecast) → `wetAt` = the end of the last quarter hour with ≥ 0.1 mm (`core/weather.js#wetAtOf`;
  raining now = now). The page remembers it on the device too (`localStorage nd:wet`, `live-weather.js#lastWetAt`): a reload
  or a visit right after the rain still knows. Never invented: no wetAt, no bow. One appearance per rain, seeded by the quarter
  hour it stopped (every phone in the area sees the same one): 2–7 min after the last drops, fading in over 1–2 min, holding
  10–20 min, fading out over 2 min — all within about half an hour. The secondary bow shows on ~40 % of them.
- **Which bow** (`bowWeights`, each 0..1, times the envelope): the DAY bow with the sun up and under 42° (a real rainbow can't
  form higher; richer with a low sun: mornings and late afternoons); the MOONBOW after dark with the moon ≥ ~70 % lit and up
  (under 42° too); the NEON bow on a party night (`party.ramp`, no moon needed), instead of the moonbow. Every one: not under
  thick cloud (≥ ~0.8) or fog, never while it still rains hard. ALWAYS NIGHT: the night rules (never the day bow). Overlaps blend
  (the sun setting under a bow, the party starting): the soft bows ease at most a 30th per second, so nothing ever pops.
- **Where** (`bowGeometry`): a PHONE — the arc's top just under the tagline (12 px; the neon bow 30 px, lower in the scene),
  steep enough to meet the screen's edges below the roofs there (its ends drop behind the towers on both sides); every row of
  towers is drawn after it, so they hide it naturally. A WIDE screen — one wide arc OVER the sign (the sign stands under it,
  never a letter crossed), its feet behind the towers at the screen's edges; the neon bow there rises from behind the sign at
  SPEAKEASY's height (masked under the text) and runs down behind the towers — under the NEON letters, never over them.
- **The day bow** (`rainbow.js#bakeSoft`): one radial gradient per band, baked once per layout (≤ 1.25× pixels; it's soft):
  red outside → violet inside, soft edges, violet faintest; the sky a touch brighter inside; a faint pastel supernumerary inside
  the violet; the secondary (×1.21 the radius, wider, colours reversed, about a third as strong; on a phone it passes behind
  SPEAKEASY and the tagline: masked there) with Alexander's darker band between them; strongest at its top, fading toward its
  ends. Drawn over the sky (source-over: colour and light together). It opens softly around the sun's disc wherever the disc is
  near the arc (`sunHole`: a cached copy with a soft hole, rebuilt only when the sun moves 2 px).
- **The moonbow:** the same arc, the colours 72 % of the way to silver, about half as strong, added to the night sky — a ghost.
- **The neon bow** (`bakeNeon`): six tubes (red, orange, yellow, green, blue, violet) built like the NEON sign: a wide haze, a
  blurred glow (shadowBlur, once, at bake time), the tube, a white-hot core, small dark clips lined up across the six every ~21°
  (9° on a wide screen). It POWERS ON like the sign once the bow is due: a silent sputter, tube by tube from the red (0.26 s
  apart, a couple of stutters each), then holds — one baked canvas per tube only during those two seconds, then a single
  composite. It breathes with the party's beat (±7 %, `party.breath`), at 0.8 — a touch dimmer than the sign. It POWERS OFF gently
  (2.6 s) when the bow ends or the party does. Its light in the wet street: a baked, mirrored, blurred, fading copy (tier 1+).
- **Reduced effects:** the bows fade in and out the same; the neon bow fades on over 1.6 s (no sputter) and holds steady (no
  breathing). Tier 0: no sputter, no street reflection.
- **Performance:** a frame is one drawImage per bow (+ one for the neon's reflection); bakes happen once per layout. At 4× CPU
  in software Chrome the bows cost nothing measurable (`e2e-rainbow.mjs` PERF).
- **Previews:** `&force=rainbow` (the day bow), `&force=rainbow2` (with the secondary), `&force=moonbow`, `&force=neonbow` — any
  time, whatever the weather, fading in over 8 s of the clock (combine with `?when=&tz=&at=`). The real path: `&rained=12` says
  the rain stopped 12 minutes before the clock's start (sets the preview weather's wetAt). Test-only: `&force=no-rainbow`.
  Hook: `__district.rainbow()` (day, moon, neon state + level + tubes, secondary, geo, edges, neonAlpha, the target).
- **Tests:** `tests/rainbow.test.mjs` (wetAt, the schedule, the envelope, lastRain, which bow by sun / moon / party / cloud / fog
  / rain / ALWAYS NIGHT, the after-rain path through skyClock, the geometry at phone and desktop sizes); `server.test.mjs` (the API's
  wetAt from past quarter hours, never the forecast); `tests/integration/e2e-rainbow.mjs` (below, docs/testing.md).

## PARTY NIGHTS (Oct 20, 2026) — `core/party.js` (PURE), `district/party-fx.js`, `harbor/fireworks-2d.js`, `audio/beat.js`
Friday and Saturday nights the city comes alive on the beat. Built for an iPhone held upright first; a wide screen gets more
(four beams, six fireworks). Only opacity breathes; everything is a baked overlay or a pre-rendered sprite.
- **When** (`partyState`): Fri / Sat 8 pm → 2 am local (the same window as MOOD MUSIC's PARTY mood), starting at 8 pm OR the
  neon catch, whichever is later (never in daylight: a June Friday starts at the catch, ~9:30 pm). ALWAYS NIGHT keeps the window.
  At 2 am it winds down over ~1.5 min (`on` 1 → 0). The late-night window wind-down waits for it: lit until 2 am, out over the
  next hour (`partyLateK` in `core/sky.js#look`). `L.partyNight` carries the window into the look; the ticker rotates
  "IT'S FRIDAY NIGHT" / "IT'S SATURDAY NIGHT" (`sign-logic.js#partyLine`; Sat 1 am is still Friday night).
- **The shape of the night** (`partyEnergy`, blended smoothly): WARM-UP 8–10 pm (0.6 → 0.75), PEAK 10 pm–midnight (1), AFTER
  HOURS midnight–2 am (0.7). The energy scales the breathing, the extra party windows, the searchlights' pace and colour changes.
- **The beat** (`createBeatClock` / `advanceBeat`; the song from `audio/beat.js#beatSource`: the room's synced song in a lobby,
  else this phone's mood song — id, bpm from `data/mood-music.json`, position): a breath per beat up to ~84 bpm, every second
  beat above (never more than ~1.4 breaths / s); the swell rises over the last 14 % of a beat, peaks on it and relaxes
  (`breathShape`). The clock eases its rate (~2 s) and nudges its phase toward the song's — no jump; without a song (before the
  first tap, music off / muted, CLASSIC, a song loading) it breathes once every 3.5 s and eases back the same way.
- **What breathes:** the logo (the canvas halo on the beat; the soft DOM bloom of the sign's colour behind the letters,
  `.nd-bloom`, holds a gentle level that moves only with the phase and the finale's swell — never the SVG's own blurred glow
  layers: changing those re-ran the filters every frame), SPEAKEASY's outer glow, both rings together (their `.nd-hglow`'s
  opacity), the buildings' neon trims (a beat rippling out through the rows, the near row first), the party windows' bloom, the
  wet street's reflection. The small icons and the corner buttons stay steady. The scene drives it: `partyTick` →
  `S.onParty(PT)` → `title.js#partyFrame` writes `--bo` on the bloom and the rings' glow opacity, only when they change (Oct 21:
  never a custom property on the title root — it's inherited by the whole title, and writing it each frame re-styled all of it;
  nor the registered `--hk`, whose 2.4 s transition restarted on every write).
- **SPEAKEASY** is real neon on party nights: `.nd-word-g` (a white-hot core in the sign's colour, layered glow via `--pc/--pcb/
  --pcc` from the sign's first letter, set by `title-dock.js#ringColors`) with a shimmer of light sweeping the letters every
  6.5 s (`.nd-word-s`, its own compositor layer). Plain white the rest of the time.
- **Party windows** (`party-fx.js#bake`, seeded by the evening — `partySeed`): about a quarter of each row's lit windows
  (13 % far back → 26 % in front; ×0.85 on wide screens) in the city's neon — pink, cyan, violet, gold — some as whole floors in
  one colour (`pickPartyWindows`), baked per row as coloured glass (two bakes: with / without the peak's extras) + ONE bloom for
  the whole city (every row's tiny bloom, blurred twice) drawn once a frame over the skyline band. At any moment a few turn
  slowly on or off (~3 s each, never a twinkle, at most a tenth off, never a whole floor). Their light in the wet street is a
  baked reflection that pulses with the beat (6 ripple strips on tier 2, one blit below).
- **Neon searchlights** (`party-fx.js#searchlights`; the weekend's plain beams crossfade out as the party fades in): two beams
  on a phone (rooted at 8 % / 92 %), four on a wide screen; each a soft-edged volumetric beam fading with height (a wide veil,
  a brighter core, a white-hot heart, a pool of colour where it catches the haze), in the palette's colours. A new target angle
  every second breath, eased (1.6–4.2 / s): slow graceful leans in the warm-up / after hours, at the peak around the sign's
  heart so they cross behind the NEON letters; a new colour on the big beats (every fourth breath) at the peak, every ~8 otherwise,
  blended quickly by drawing the old and the new palette colour over each other (sprites only per palette colour — a blended
  colour made a new sprite every frame once; two colours added together go muddy halfway, so the blend is short). Each beam comes
  on already leaning, its light rising over ~0.9 s (never a vertical pillar). Behind the skyline, so the towers occlude them;
  never over the sign or the dock. (In stills, a sign with a letter out or half its blade lit is the signs' own flicker — an
  easter egg, not a party bug.)
- **The start:** a wave of colour sweeps left → right over 2.6 s as the party begins (`pfx.wave`: three ribbons of the palette
  and a white edge; the party windows and the bloom switch on as the front passes — a clip). Opening the title mid-party: no wave.
- **The midnight finale** (`startFinale` → `harbor/fireworks-2d.js`, the same renderer the NYE / Fourth fireworks now use): the
  moment local midnight passes on a party night (`finaleDue`, once a night, never on New Year's Eve — that night has its own) 4
  rockets on a phone (5 / 6 on wide screens) launch 0.36 s apart from behind the skyline and burst — on a phone between the
  tagline and the tower tops (the towers occlude their lower edge: fireworks over the city, never a bloom on the sign), on a wide
  screen in the free sky either side of it: a short flash in the shell's colour, a round shell of 150 sparks (tier 2; 96 / 46
  below) with glowing trails and a white-hot heart, a two-tone core on every second one, a wide colour wash into the haze, drag,
  gravity, glitter in the second half of their life, a few splitting into white pops; the light of each burst on the buildings and
  the wet street (`fw.light()`); the whole city swells (`PT.swell`: the logo's bloom, the rings, the trims, the windows' bloom).
  Sound: `audio/ambience.js#fireworkBurst` on the SFX bus (a soft thump + a sparkle of crackles). `&force=finale` plays it
  2.5 s after the title is up; `__district.finale()` any time.
- **The street:** up to 70 % more traffic at the peak, more cabs; about a third of the cars carry a soft neon underglow in the
  party's colours (and its streak on the wet asphalt), breathing with the city — quiet, it sits just above the dock.
- **Holidays on a party night:** the palette is the holiday's (`PARTY_PALETTES`: Halloween orange / violet, Christmas red /
  green…) for the windows, the searchlights, the finale; SPEAKEASY and HOST follow the sign; JOIN and the corner buttons stay white.
- **Reduced effects:** the colours, calmly — the breath holds at 0.5, no shimmer, no window turn-ons, no start wave, steady
  beams; the midnight moment is a swell of light only (no rockets).
- **Quality tiers:** the full look is tier 2 (phones). Tier 1 drops the beams' veil and haze pool and the reflection ripple; tier
  0 drops the bloom and the party reflection too. At 4× CPU in software-rendered headless Chrome (a very slow phone with no
  GPU) the peak costs about one tier (t2 33 ms, t1 17–33, t0 17 — a plain night 17); the scene steps a tier down by itself.
- **The lobby:** when the title leaves it hands the backdrop the party's light alone (`scene.partyLight()` — the panes, the bloom,
  the reflection); `backdrop.js` lays it over the still (`.nd-bd-light`, screen blend) and breathes its opacity to the room's
  song (`beatSource` → the synced player, so every phone in the room breathes together), slowly on its own before it plays.
- **Previews:** `?when=2026-10-23T21:00&tz=America/Detroit` (a Friday; `&at=42.96,-85.67` for Grand Rapids' sky), `&force=party`
  (any time, at the peak), `&force=finale`, `&speed=`; `?when=` now takes seconds (`T23:59:52`). Test-only: `&force=no-party-css|
  no-party-windows|no-party-lights|no-party-refl`, `no-bloom|no-ringbreath|no-shimmer|no-vars` in the URL (pacing bisects).
  Hooks: `__district.party()` (on, ramp, energy, name, phase, breath, bpm, rate, locked, swell, wave, finale, sparks, bursts,
  beams), `__district.finale()`, `__arcade.beat()`.
- **Tests:** `tests/party.test.mjs` (the window, the phases, 8 pm vs the catch, the 2 am fade, the wind-down through
  `look()`, the finale's moment, the breath, the beat clock easing on and off a song, the palette, the party windows, the
  ticker); `tests/integration/e2e-party.mjs` (timing incl. a June evening, the beat with music / muted / before and after the
  first tap, two lobby phones on the room's song, the beams by phase and size, the street, the finale forced / live at midnight /
  once / not on NYE, Halloween with white JOIN + corners, Reduced effects, pacing at 4× CPU, and the review's videos +
  screenshots: `ONLY=media`).

## THE FLANK — the dock (Oct 20, 2026) — `title.js#buildActions`, `css/title.css` ("THE FLANK")
- **DM2 — DAILY (Nov 8):** `[ JOIN ring ] [ glass pill: DAILY · BOARD · GAMES · YOU ] [ HOST ring ]` while a daily is live (THE DAILY MODULE's switch on): a drawn
  ticket in the house's hot pink, left-most; each cell 6 px narrower with four (366 pt wide at 390 — a 12 pt gutter; 4 = the most this dock holds). WAITING = lit
  + a breathing pink pool + the count left; ALL DONE = a small drawn check; no live daily = hidden (the 3 old icons exactly as before). It lights with the sign's
  LAST N (with the corner buttons). Above the dock: **RESUME YOUR DAILY** after a room's game held a run — DFIX2: only while that run is still resumable
  (`today-logic.js#chipState`: its day today's, or yesterday's with a run still in flight there; finished elsewhere / its day gone → the hold is dropped, the
  chip clears itself). The button + the screen TURN OVER AT 4 AM by themselves (`today.js#armTurn` — a fresh `today`, no reload). Tap → THE DAILY SCREEN
  (docs/progression.md "DM2"; SCORES = slim cards since DFIX2).
- **Layout** (an iPhone held upright first): `[ JOIN ring ]  [ glass pill: BOARD · GAMES · YOU ]  [ HOST ring ]` — centred and
  mirrored, two identical rings (76 px; 68 under 360 px wide, 70 on short screens, 86 on wide screens) standing just outside a compact
  smoked-glass pill (58 px tall) with an even 10 px gap each side (`.nd-flank`: `--disc --pill-h --cell --gap`). The pill holds three
  icons only (27 px in 52 × 58 targets; each button named for screen readers: The Board, The games, Your membership card / Create
  your player); the rings are the largest elements. Each ring has its word inside (JOIN / HOST, 9.5 px bold tracked) and its own
  reflection on the wet street below (`.nd-rslot .nd-hrefl`, wearing the ring's colour). Weather on the glass lives on the pill.
- **The rings** (`.nd-ringbtn`): the HOST ring as before (dark glass disc, a neon tube ring in the sign's colours — `ringColors`
  now sets them on its slot `.nd-rslot-host`, so the ring and its reflection share them). **JOIN is the same ring in white neon**
  (`.nd-rslot-join`: a white-hot core in a soft cool-white glow, its glass a cool dark; white all year, holidays too; its halo a
  touch softer, `nd-hbreathe-w`). Both follow the sign (Oct 21, the owner's call: lit all day they looked the same as at night):
  lit from the catch through the morning goodbye, **unlit glass by day and through the evening ramp** — going dark (a 0.6 s fade)
  with the sign's last letter at dawn, together with the small icons, and lighting again at the catch with a short flicker (none
  under Reduced effects); a night load flickers them on with the letters in the power-on (`ringOn`), a daytime load leaves them
  glass (`title.js#ringsWanted`, followed in `applyNeon`). Unlit, the label stays crisp (≥ 4.5:1), and a tap gives the dark ring a
  brief glow (`.is-flash`, `title-dock.js`) so it plainly reads as a button. JOIN's panel open: the ring a touch brighter and a small cyan light under it (`.nd-tab-ind`).
- **NIGHT-A — JOIN = HOST at night** (css/title.css, `.nd-actions:not(.is-daylit) .nd-hostbtn`): HOST's tube in the sign's language — a
  wider white-hot core in a lighter pink body, its glow tubes lifted toward white, the letters a near-white core in the pink glow — so the
  pair measures equal (luma: rings 170 / 154, words 255 / 252 at 402×660, e2e `light`); by day unchanged. **The corner buttons at night**:
  a white neon ring round each disc (`::before`, opacity 0.67 — ~⅔ of the dock's), on with the icons' catch (`.nd-cl-lit`) while the dock
  isn't daylit; red-pink with the music off.
- **The small icons** (BOARD·N, GAMES·E, YOU·O) and **the title's corner buttons** (☰ + music·N) are tubes of the sign
  (`dockLight` / `dockAll`): dark through the day and the sunset ramp, lit at the catch with the logo, lit all night (catching the
  logo's rare flicker), dark at dawn when the last letter dies. Unlit: empty glass with a slightly brighter outline than the old
  dock (easy to find, clearly unlit). ALWAYS NIGHT: lit. Reduced effects: no flicker.
- **The corner buttons on the title only** (`dressCorners`, CSS "THE TITLE'S CORNER BUTTONS"): on mount a white tube icon
  (`.nd-cic`: three bars / an X while the menu is open; the note / a slash through it while the music is off) is added to the
  global ☰ and music buttons and their glass becomes the pill's (the city's tint: `tintGlass` also sets `--dk-tint` on the body);
  lit with `.nd-cl-lit`; white on holidays. Removed on unmount — the lobby, THE BOARD and the games keep their buttons exactly as
  before. The sun behind them (`sunGlass`) works as before (test hook `__district.dock.sunAt(x, y, r)` places a sun to review it).
- **SPLIT CORNERS + smaller buttons (7a section 0, Oct 23 2026 — the owner; both cities):** the round corner buttons are 36 pt
  everywhere (`--cb` in components.css, was 44 / 42; the icons 19 / 16 px) with an invisible 44 × 44 pt tap area (`::after`, 4 pt
  round each). On the title (`body.nd-on`) and the lobby (`body.cb-split`, app.js) the ☰ sits in the TOP-LEFT corner and the music in
  the TOP-RIGHT, both at safe top + 10, framing the sign; the ☰'s panel drops from the left. The games keep both on the right (☰ at
  +10, music at +54). A dev slot's TEST SLOT tag and City 2.0's TEST pill (`.hr-bar`) sit right of the ☰; the lobby's LEAVE ROOM
  steps right of it on a phone (`margin-left`, none on a wide screen). The Harbor's lanes keep clear of the left button too
  (`cornerL`, harbor/scene.js#rects + harbor-layout.js#laneRects).
- **The sign ~24 pt higher on an upright phone (7a section 0, both cities):** `.nd-sign { margin-top: clamp(16px, calc(8.5vh − 24px),
  72px) }` (was clamp(40px, 8.5vh, 96px)); a short upright phone (≤ 720 pt tall) 12 px (was 26); sideways phones + desktop unchanged.
  The N's top lands ~38 pt under the corner buttons on a 402 × 874 iPhone (safe top 62). City 2.0's skyline doesn't grow into the
  freed sky (its squeeze comes from REF_TITLE, unchanged): the city gets more sky.
- Carried over from THE NEON RING (`docs/title-history.md`): the JOIN panel (the four boxes over one real input, auto-join on the 4th
  letter, paste, inline errors, pinned above the iOS keyboard by `fitKeyboard`, an invite link opens it filled in), REJOIN and notes
  above the dock, weather on the glass (`.nd-bar.is-rain / .is-flash`), the power-on (`is-dock`), the at-rest fade, `.nd-noblur`.
- **Files:** `js/screens/title-dock.js` (the markup, the rings, `ringColors`, the lighting, `dressCorners`); `title.js` keeps the
  behaviour (JOIN / HOST / the panel) and hands it in. **Look preview without Firebase:** `tests/integration/title-preview.html`.

## PLAY — THE GAMES SHELF + THE GAME CARD (PLAY NOW, Nov 13 — docs/harbor/passes/play-now.md)

- THE FLANK's GAMES became **PLAY** (same spot, `ICON.play` — a play-triangle tube; `.nd-tab-play`, still `.nd-tab-games`): `[ JOIN ] [ DAILY ·
  BOARD · PLAY · YOU ] [ HOST ]` — 4 icons, the max, unchanged.
- **THE GAMES SHELF** (`title-taps.js#shelf`, THE SHEET): the playable games, ONE ROW each (THE ROW — the game's neon mark as its icon, the name,
  "solo · 2–8" / "2–8", "≈ N min").
- **NO NAME YET** (Dec 27): PLAY NOW and PLAY WITH FRIENDS close every sheet before the name form opens (`host.js#playSoloNow`, `title-dock.js#host`), or it opened under the games list; PLAY WITH FRIENDS forgets the game of an abandoned PLAY NOW. The check: `e2e-playnow.mjs --only noname`.
- **THE GAME CARD** (`title-taps.js#gameCard`, THE SHEET — nested ‹ to the shelf; it replaced the old preview): the art, the one line, the players +
  minutes as ONE plain line (THE DROP B add-on — never pills: "SOLO · 2–8 PLAYERS · ABOUT 5 MIN"), the actions (`core/room-logic.js#cardActions`):
  a SOLO_RUNS list → every run + PLAY WITH FRIENDS the SAME plain white tube (`equal` — no pink on that card, THE DROP B add-on); else PLAY NOW
  (the pink MAIN, SOLO games) + PLAY WITH FRIENDS (the secondary tube;
  the MAIN without SOLO + "Needs 2+ players"); in a room: PICK THIS GAME (the host) / "The host picks the game" (a guest); HOW TO PLAY a quiet
  link; THE BOARD's top three. **IT NEVER MOVES** (Dec 26): the sheet opens at its full height, three faint rows + the YOU line's room kept from the first frame; the answer lands in
  that room (0 to 2 scores, none, offline, an error: the room stays), so PLAY NOW stays under the finger; on a screen too short for it all the sheet scrolls inside, PLAY NOW in view
  (`tests/integration/play-card.mjs`: every game × 390 / 402 / 430, 0 px). PLAY WITH FRIENDS = the dock's HOST with the game kept in `sessionStorage nd:pick` → the room opens its options.
- **THE SIGNS open the card** (`title-taps.js#onCityTap`): a playable game's sign or the speakeasy's blade (`scene.js#bladeHit` — this week's
  game; never over the door); a hidden game's sign says COMING SOON. NEON SPEAKEASY's own gestures (a letter's tap, THE RACE, THE SURGE) are on
  the logo's letters and answered BEFORE any city hit — a card never steals them.
- Shots: `shots.mjs --scenes pn-shelf,pn-prism,pn-overclock,pn-holdem,pn-podium`.

## THE REAL SUN (Oct 19, 2026) — `harbor/sun.js` (replaced fx.js's low-sun glow)
- **On load (Oct 20):** the title hands the scene the sign's text boxes as soon as it's laid out (not only after the intro), so a
  phone's sun is placed while the city powers on, and it fades in over ~0.9 s wherever it first lands (a load, a new layout) —
  it used to pop in at the end of the intro. `e2e-sky.mjs` SUN ON LOAD checks both.
- **Path** (`sunPlace`, PURE; the moon's approach): facing south the sun rises on the LEFT at today's real sunrise and sets on
  the RIGHT at the real sunset (mirrored south of the equator: facing north). Across = `sunArc(ms, tz, lat, lon).u` (core/sky.js:
  0 at sunrise, ½ at solar noon, 1 at sunset, cached per day); height = its real elevation (higher in summer). It never crosses the
  sign or the tagline. **Wide screens:** the full arc, clearing the towers' tops in its first ~10°, lifted gently over the sign
  where it would cross it, under the corner buttons. **Phones** (portrait / < 760 px) — THE BIG ARCH (Oct 20, 2026; `phoneArch`):
  one rainbow over the open sky, IN STEP WITH THE REAL SKY (tuned Oct 20). Height = the real elevation: h (0 at the ends, 1 at the
  top) by t = e / N (e = el + 0.83°, 0 at the real sunrise / sunset; N today's noon e) — a quick, smooth lift to a share rho by
  the time the real sun is ~4° up, then the rest of the height as a quarter sine to solar noon (C1 where they meet), so it keeps
  climbing all morning and sinking all afternoon. rho is fitted once per day and layout (cached, ~5–20 ms): the smallest that has
  the disc fully clear of every roof under the path from ~4° up, and peeking (never fully hidden) from ~0.4° — a 5° sun is low
  but plainly visible over the rooftops. Across: half the clock (cos π·u: sunrise left, noon centred, sunset right) and half the
  place along the half ellipse for that height (x = cx ∓ a·√(1−h²)), so the low curves stay round and it keeps to the time of day.
  Each end sits just hidden under its own rooftops at 7.5 % from the edge, or further in (the same both sides: noon centred) when
  no fit clears the roofs there under the season's top; failing that the top lifts toward SPEAKEASY (real timing wins — on
  skylines whose towers reach the tagline, e.g. 390×844 and 412×915 today, the winter top sits a little higher). The top follows the season (`sunArc().season`: 0 at the
  winter solstice's noon height for this latitude, 1 at the summer's): behind the middle of SPEAKEASY in summer, the tagline (a
  touch below its middle) in winter, smoothly in between; never up into the NEON letters (`fs.textRects`: neon / word / tag, from
  `title.js#textRects`; the sun isn't drawn on a phone until they're measured), never near the corner buttons. The canvas is under
  the DOM: it passes BEHIND the words, the Art Deco rules and the tagline; while it's there `title.js#sunGlass` gives them a soft
  dark edge (`.nd-sunbk`, `--sunk` by distance, every 500 ms; nothing the rest of the time) so every letter stays readable on the
  bright disc. Buildings hide it wherever it passes behind them (rising, setting, the tall right tower), with the rooftop glow.
  Mirrored south of the equator. The moon keeps its arc above the logo. (Before: THE LOW ARC, Oct 19, then the first BIG ARCH, Oct
  20, timed by the clock — hidden behind tall edge towers for ~1 h 40 min after sunrise.) **Preview anywhere:** `&at=42.96,-85.67`
  puts the sky over that place (default: the time zone's city — Detroit for America/Detroit; real players get their real area
  from /api/sky). Should it ever pass behind the corner buttons it stays at full brightness: `title.js#sunGlass`
  paints its light into their glass where it is behind them, in its colour and as strong as the overlap (`--sun-x/y/c/k/r`, every
  500 ms), with the glass a touch darker and a tight dark edge on the icon (≥ 4.5:1); the rest of the time the buttons are unchanged
  (the ☰ button gets no backdrop blur on the title: it cost a frame in two at 4× CPU). Eased at 6 % a frame: never a jump.
  ALWAYS NIGHT: no sun.
- **Look:** colour by elevation (`sunColor`: deep red-orange → orange → gold → a soft warm white), larger and a little squashed
  near the horizon (`sunShape`); a soft-limbed disc and two smooth blooms (no rays, no flare) — all cached sprites, a frame is a
  few drawImage calls. Drawn in the sky layer, so the clouds, the planes' sky, every row of towers and the sign are in front:
  at sunrise / sunset it sits behind the skyline, clipped by the rooftops, with a halo spilling over the far rows (`halo`).
  Low sun: a warm rim light on the sun-facing tower edges (east in the morning, west in the evening), a sparse fixed few windows
  on that side glinting gold (scene.js compose); barely-there beams at golden hour, clear or partly cloudy only (`rays`).
- **Weather:** clouds drift in front; through thin cloud it glows (`through`, using `wfx.coverAt`), overcast hides the disc and
  leaves a brighter patch; no sun in rain or heavy fog, a faint warm glow in light fog.
- **Solar eclipses, real:** `solarEclipse(ms, lat, lon)` (core/sky.js) — the sun (NOAA) against the moon from Meeus' full lunar
  series (ch. 47, ~10″, ΔT applied), topocentric (the moon's ~1° parallax), the sun's size by the earth's distance. No table:
  on a real eclipse at the visitor's place the moon covers what it really covers (Indianapolis 8 Apr 2024: 225 s of totality vs
  the real 226 s; New York 0.91). A partial (rebuilt Oct 19): a crisp white-hot crescent, its glow baked from its own shape
  (shadowBlur, per shape), the glare around the sun weakening as the sliver thins, the moon a faint dark silhouette against that
  glare; past ~70 % the light goes flat, dimmer and a little steely (`dim`). Totality: a black disc, a pearly corona with fine
  streamers, the whole scene darkened. `&force=eclipse-sun`: the moon glides in at a slant, ~85 % at the deepest (12 s in), 100 s loop.
- **Reduced effects:** no rays; the sun still moves and changes colour. **Performance:** golden hour at 4× CPU, 60 fps.
- **Preview:** `?when=&tz=` shows the sun there and then; `&force=eclipse-sun` (a partial now, the moon gliding across),
  `&force=totality`. Tests: `tests/sun.test.mjs` (rise / noon / set for N + S cities in summer and winter, the path against the
  sign / buttons, smoothness, colour + size, eclipses, ALWAYS NIGHT), the sun checks in `tests/integration/e2e-sky.mjs`.

## AIR TRAFFIC + SATELLITES (Oct 19, 2026) — `harbor/aircraft.js` (replaced the flying light streaks and the old satellite train)
- **Planes**, simulated (no flight data, no network): every couple of minutes, by the local hour (`trafficRate`: busiest in the
  evening (≈ 1.5 min), steady by day (≈ 2.5 min), quieter late, very rare 2–5 am; ≥ 30 s apart; the first within ~6–18 s); 1–2 on screen on a phone, up to 3 on a
  desktop (1 at the lowest tier). Each flies its own straight path, never level (climbing or descending a little), either way,
  at its own height (high = small, faint, slow: 20–40 s to cross), some drifting toward or away from us; now and then (≈ 1 in 8,
  6 am–11:30 pm) an APPROACH, bigger and descending, landing lights on.
- **Where:** anywhere in the sky, like the birds — in the sky layer, so behind the clouds, the skyline, the sign and the
  tagline (the page sits in front of the sky; a plane crossing behind the NEON letters is what you would see) — from under the
  status bar / notch down to the towers' tops (below that they would only be hidden). Satellites the same.
  Every path stays above the real skyline all the way across (scene.js bakes the roofs' outline, `fs.skyline`; an approach may
  sink behind the towers in its last quarter) — on a portrait phone the side towers reach up beside the tagline.
- **Look:** night — lights only: red on the left wingtip, green on the right (as seen for its direction, `navLights`: the near
  wingtip a little higher), a white strobe double-flashing about once a second, a slow red beacon; small crisp points on soft
  glows. Sunset / dawn — a small dark silhouette, a contrail catching the pink-gold light; day — sunlit SILVER up in the deep
  blue (a dark speck vanished there on phones), a dark silhouette only low in the pale haze, a glint of sun, a white
  contrail; a little larger on phones; contrails form a little behind the plane, spread and fade over ~25 s and drift with the wind. Weather: behind the
  clouds; rain — fewer, lights only and faint; fog — softer, blurred lights; no contrails in rain or under overcast (and nothing
  seen by day above an overcast).
- **The Milky Way** (stars.js, revised Oct 19): seen from a city — a faint, smooth glow plus ~2,600 tiny faint stars crowded
  along the band (thickest toward the galactic centre) and a fine dust lane; washed out over the lowest ~35° of sky by the
  city glow (it used to read as a bright white streak near the skyline). Mars shows orange-red, Jupiter cream-white.
- **Satellites:** only in the twilight hours (`satTwilight`: the sun 6–18° down — a dark sky, satellites still sunlit), clear
  skies: a single faint steady point every 5–10 min; on about one evening / morning in four or five (`starlinkNight`, seeded by
  the date: the same nights for everyone) a STARLINK TRAIN once — 20–40 evenly spaced steady points on a straight gentle
  diagonal, fading into the earth's shadow partway across in the evening (out of it before dawn); hidden where they cross the moon.
- **Reduced effects:** fewer planes, steady lights (no strobe), contrails that don't spread; satellites as usual.
- **Preview:** `&force=planes` (a plane every ~9 s), `&force=approach`, `&force=satellites` (a train now), `&force=sat`;
  `&force=no-planes` switches them off (performance checks). Tests: `tests/aircraft.test.mjs`, `tests/integration/e2e-sky.mjs`.

## CITY 2.0, SP3 (Oct 26, 2026) — CRISP NEON + SPEAKEASY IN WHITE NEON (`ui/word-neon.js`, `ui/logo.js`, `css/title.css`)
- **The NEON logo** (City 2.0's premium SVG): the city's tube recipe — the near glow a step under the body (`.ndp .ndl-glow1` 0.6 / 0.72
  lit), the white-hot core 0.4 × the tube, the glass highlight 1 wide — the tube's edge reads (3×: an edge step 69 → 117 levels). The same
  SVG + classes: the boot, the flicker, the catch + the race, taps, the punch, the tired tube, the dim, the holiday dress. City 1.0 unchanged.
- **SPEAKEASY** in City 2.0 is white neon: `div.nd-word.nd-wn` — each character a `span.wn-c` (its text invisible: the layout, the
  screen reader, the halo's `.nd-word-g` measure) carrying an inline SVG tube letter (`wordLetterSvg`: edge, glass, glow, body, core,
  highlight, tiny electrodes); `.nd-word-p` (the beat punch) + `.nd-word-r i` (the race) carry the letters' light alone and keep their
  per-frame writers. The rules + diamonds: data-URL tube SVGs (dim glass → lit at steady → milky by day). The shimmer is gone in City 2.0.
- **The glass's weather** (9a's `glasswx.js`): its canvases live INSIDE the buttons (`canvas.nd-wxg`) — they fade with the dock + the
  corner buttons at rest; the labels draw on top.
- `&idle=0` keeps the dock + the corner buttons up (look reviews).

## THE WRONG DOOR (THE VAULT 2C — `404.html`; the owner typed /LAN and met the host's plain 404)
Vercel serves `/404.html` for ANY unknown path (`vercel.json` has no rewrites — keep it that way, a catch-all would swallow it); the local
server does the same (`scripts/serve.mjs`: an unknown page path → the door with a 404, a missing asset stays plain). STATIC: no city scene, no
Firebase, no module graph — instant, and it works when everything else is down. The speakeasy's door at night under its lamp; the peephole slot
SLIDES OPEN (a pair of eyes, a blink); **"Wrong door, friend."** + one plain line naming the path; ONE big **BACK TO THE CITY**. **DID YOU MEAN**
(plain script): a near miss of our routes (≤ 1–2 edits: /board, /daychart), a 4-letter hush word → its room link (`/?room=WORD`); **/lab + /admin
only on a device the app called an admin** (`localStorage nd:adm` — written by `screens/harbor/remote.js` after the server's whoami yes; nothing
secret, the doors still ask the server). Reduced motion = the slot already open. `wd-` classes; the site's fonts + tokens copied in. The in-app
dead ends (a room that's gone, a stale invite, a full room) already speak in the same tone in the JOIN panel (`screens/title.js#friendly`) —
not whole screens, so the door isn't reused there. NOT BUILT (optional): an offline variant from the service worker.

## THE ROOM DOCK (LOBBY 2.0 A — `js/screens/room-dock.js`, `room-city.js`; the owner's approved mock lobby-room.png)
In a City 2.0 room the title STAYS (app.js routes the room's waiting part to it — the city never reloads) and THE FLANK is restyled into the
room's dock — `createDock`'s own markup, the same rings, glass, tubes + the sign's lighting (`roomLight` copies the title dock's lit state):
`[ INVITE ring ] [ glass pill: YOU · GUESTS · GAMES · CHAT ] [ PLAY ring ]`. INVITE (the silver-white JOIN ring) = the share sheet (the hush
word + `?room=` link; the copy fallback) for everyone; PLAY (the hot-pink HOST ring) = the host's PICK A GAME → options → INITIATE (today's
start); a guest sees it greyed: WAITING FOR <HOST> (two lines; it changes hands with the host). The pill: YOU (your emblem → the profile +
CUSTOMIZE over the city), GUESTS (gold people + a YELLOW DOT for a new guest since you last opened it — no number), GAMES (the playable
games), CHAT (the pink bubble + its unread dot); tiny labels under the icons. In a room: the title dock, the JOIN panel, REJOIN + the sub-line
hidden; the screen-at-rest fade OFF (the dock is the room's controls); a tap on the speakeasy's door only knocks. The notes above the dock: the
room closing soon (the host's tap = KEEP OPEN), a running match this phone stepped out of (tap = WATCH). The hush word in neon on the
speakeasy (`scene.hush`) — NO room pill under the logo. The players' tags over their heads: `.rc-tags` (fixed, transform only).
The SAVE-YOUR-KEY POP-UP's pink dot sits on YOU (both docks) until the key is saved (`profile/keypop.js`).

## THE GAME START + THE WALK BACK OUT + THE REMATCH RING (LOBBY 2.0 B — docs/harbor/passes/lobby-2b.md)
- **THE GAME START** (`room-city.js#startFx`, `core/room-show.js`): the host's tap stamps meta/go; on every phone the sign powers down (the DOM tubes by
  CSS + the city's parts through `scene.dimSign('room-start')`), the game's tube logo (`ui/tube-logo.js#gameLogoSvg`) powers up under TONIGHT, the two
  lines file in (people.js#planIn — the doorman holds the side door), the screen + the city's layer (`.nd-scene`) scale toward the door + a dark veil;
  app.js keeps the title routed for the 2.6 s, then the game. Every animation at a negative delay = the show's age. The dock + the tags step aside.
- **THE WALK BACK OUT** (people.js#planOut): the city rebuilt after a match sees the roster with each player's turn — out through the side door to their place.
- **THE REMATCH RING** (room-dock.js): after the match the PLAY ring reads REMATCH (the host) / REMATCH · VOTE → ✓ VOTED (a guest); the voters' dots in one
  row above it + the "n of N want a rematch" pill above them (TIDIED, Nov 4 9:25 am).
- **THE WINNER's BANNER PLANE** + **THE NIGHT's CHAMPION** (room-banner.js → scene.js#roomBanner — the city's own banner plane; never over a legendary).

## THE ROOM DOCK AFTER A MATCH + THE HOST's SHARE CARD (LOBBY FIXES, Nov 4 — docs/harbor/passes/lobby-fixes.md)
- After a match (change-game.png v2): the PLAY ring reads REMATCH (inside the ring); ONE small pill right above it = only the lit voters' dots +
  "want a rematch" (no empty dots, no count); the HOST's GAMES tab reads **NEW GAME** in cyan and breathes until tapped (once per match) or a game
  starts. A guest: their REMATCH vote ring + the same pill.
- On HOST: a glass card "YOUR ROOM IS OPEN — THE HUSH WORD IS MINT" + SHARE INVITE + "or tap INVITE anytime" (8 s or a tap); the INVITE ring
  breathes until an invite or a guest (`room-dock.js` `.rdk-pulse`).
- The corners: on the split-corner screens (the title, the room, the lobby) the music button is pinned to the SCREEN's top-right, level with ☰,
  whatever the body's theme; the radio button rests with ☰ + the music (`body.nd-idle .rd-btn`). Arrivals walk in from the screen edge nearest
  the speakeasy's door (`core/harbor-room.js#arriveSide`).

## THE SPEED PASS (Nov 4 evening — docs/harbor/passes/speed.md): the room's small fixes
- THE GUEST's RING reads **WAITING / FOR HOST** (two lines, inside the ring's tube at 390 / 402 / 430 — never the host's name; the ARIA label
  keeps the name).
- OUT OF THE ROOM (a leave, a disconnect, a kick): the room's figures walk off as plain passers-by — their rings fade at once (0.6 s,
  `people.js#RRING`); THE PEOPLE RULE keeps the walk. A host claim still in flight when this phone left never toasts (`host.js#claimHost`
  stands down for a room it's no longer in) and **TOASTS COME ONE AT A TIME** (`ui/toast.js` — a newer one replaces the older; the old fades
  out in place).
- THE WINNER's BANNER PLANE flies ABOVE EVERY CROWN: whatever its lane (under SPEAKEASY by default), its lowest point stays above the open
  sky's floor — the highest crown / spire / roof sign anywhere across the screen (`skyfx.js#bannerLane` + `skyFloorOf`, from the frame's
  `skyline` + `skyTops`); on a wide screen it rises over the SPEAKEASY word and the sign dims while it crosses (the owner: readability wins).
- THE YOU PAGE opens on YOUR equipped card at once (this device's saved profile), a blank card shape while its full card loads — never the
  Gilded first; the server's answer never re-mounts the same card (`screens/profile.js#paintHero`).

## THE LEAVE + THE HOST's OWN LEAVE + TWO TABS (THE SPEED PASS B, Nov 4 night — docs/harbor/passes/speed-b.md)
- **LEAVE** (`room.js#leaveRoom`): its own write is never read as a disconnect (`leavingCode`) — no "DISCONNECTED" toast; out of the room ONLY
  this phone's figure leaves the promenade (`people.js#room(null, { me, wave })` — it waves only on a LEAVE; a drop / kick / closed room
  just walks off); every other room figure carries on INSIDE through the side door. `exitHow()` = how the last room was left.
- **THE HOST LEAVES**: the next player in join order is the host at once; every phone says it ONCE (`host.js#watchHand`): the heir "YOU’RE THE
  HOST NOW", the rest "AVA IS THE HOST NOW"; a dropped host stays a claim ("HOST SIGNAL LOST — YOU ARE NOW THE HOST", the claimer only).
- **TWO TABS of one player**: the tab ON SCREEN is the player (its host loop + its music); the other yields (the banner), quiet.
- **THE START** (LOBBY FIXES' lit sign + walk-in + fade): no backdrop-filter anywhere while `body.rc-going`.

## THE SHELL — ONE LOOK EVERYWHERE (SHELL 2.0 A, Nov 5 — docs/harbor/passes/shell-a.md; the mocks: docs/harbor/refs/shell/)
**THE TAP WATCH + THE TAP RULES (CITY FIXES, Nov 8 — docs/harbor/passes/city-fixes.md):** `js/ui/tapwatch.js` is ALWAYS ON (app.js + /board):
a pointerdown + pointerup on a control with no click on it within 350 ms = a LOST TAP → /admin ("Reports from phones" → LOST TAP: the screen,
the element, replaced / covered / moved, the delays, what re-rendered, the city's frame), ≤ 1 a minute + ≤ 20 a day per device; THE RESCUE gives
a clean finger tap its click (once — a late real click is swallowed). The shared rules every screen keeps: **never re-render a control under a
finger** — a periodic repaint goes through `afterTap(fn)` and rebuilds only what CHANGED (the radio, the guest list, ADD FRIEND, CUSTOMIZE, the
dock's DAILY slot); **every `:hover` rule behind `@media (hover: hover)`** (iOS spends a first tap on a hover — `tests/tapwatch.test.mjs` greps);
**a pop-up on its way out takes no taps** (components.css's leaving list); a control that acts on its OWN pointer events calls `tapHandled()`
(and `[data-tap-own]` keeps the watch off a hold-to-talk). **THE SCREEN AT REST** (title-taps.js#goIdle) is TWO phases: `.is-idle` = the
1.8 s fade, still tappable (a tap wakes it AND goes through); `.is-rest` (+ `body.nd-rest`) = faded out, untappable, the waking tap only wakes;
never at rest while any pop-up is on THE LAYER STACK.
- **DFIX3 (Nov 8) — the corner music button on THE DAILY SCREEN** (an overlay over the title, so it wears the title's smoked glass): `body[data-daily]`
  pins it to the SCREEN's corner (the menus' "beside the gear" offset put it half over THE DAILIES sign at 430 — there is no gear there) and by DAY
  retokens it to light glass + the day text colour (css/daily.css); night unchanged. THE DAILY SCREEN itself: docs/progression.md "DFIX3".
**NO PILLS, EVER (the owner's standing rule, Nov 14 2026 — docs/games/plan.md "SKINS 2A"; it overrides any earlier "keep the foot"):** no
rounded-capsule shape anywhere — labels, chips, badges, frames, footers (a shape wider than tall with fully rounded ends). Nothing NEW is
built as one. The share kit is clean (`tests/share-rhythm.test.mjs`); the pills that still exist — THE NEON TUBE button itself (`.btn`,
999 px), the dock's glass bar, the board's tabs + chips, the chat chips, the count badges… — are LISTED, not yet fixed:
docs/games/passes/skins-2a.md "THE OTHER PILLS" (the owner decides which go, and what a tube becomes).

Four parts, ONE builder + ONE block of CSS each (components.css "THE SHELL"); a new screen uses them, never a copy (tests/shell.test.mjs):
- **THE NEON TUBE** — every action button: `tubeButton(label, { kind: 'main' | 'secondary' | 'danger', size: 'sm', block, onClick, confirm })`
  or the classes `.btn.btn-primary | .btn-ghost | .btn-danger (.btn-sm, .btn-block)`. ONE main (pink) a screen. A second tap to confirm:
  `confirm: 'TAP AGAIN TO …'` (or `confirmTap(el, text, run)`) — the button itself turns red; never a toast.
- **THE SHEET** — every pop-up: `openSheet({ title, kicker?, body, cls?, theme?, onClose? })` → `{ el, sheet, body, close }` (ui/sheet.js). It
  stacks (‹ = one step, × = the stack), takes its layer (ui/layers.js), and the ONE Esc closes the top. A full-screen tool takes
  `takeLayer(el, { close })` itself; a pop-up never listens for Escape.
- **THE ROW** — lists + menus: `row({ icon, label, sub?, value?, toggle?, on?, danger?, confirm?, onClick })` (icons: `ICONS` in components.js).
- **THE MESSAGE** — `toast(text, 'info' | 'ok' | 'warn' | 'err', ms | { ms, sub })`: one at a time, above the dock (in a game under the corner),
  sentence case — write the text in sentence case with names as typed.
The title dock's tabs carry labels (BOARD · GAMES · YOU — the room dock's `.rdk-lbl`); NO streak on the dock (SHELL 2.0 B1 — the owner, Nov 5: not the flame, not a
number pill; the streak lives on YOU, the member card, the round-end line + the streak card).

**SHELL 2.0 B2** (Nov 5 — docs/harbor/passes/shell-b2.md): the room dock lost B1's sun / moon tube above PLAY — THE GAME LOOK is a row in ☰ → Settings
(AUTO · DAY · NIGHT, per device, any match, no lock — docs/match-kit.md); a player's card in the room carries the host's **Make host** row (+ the
owner's CREW row); the title is the stage of THE GIFT's reveal (6 s after it is up — profile/gift-reveal.js); the page's music fades after 5 h idle
(audio/idle.js); the link-preview image is now the Harbor at night under NEON (assets/og.jpg — og.png is gone — `shots.mjs --sizes og`).

## THE NEON TABS (CITY E, Nov 15 2026)
ONE builder for a tab row that isn't a page nav: `neonTabs([{ v, l, id? }], { onPick, value, cls, btnCls, scroll, even, tag })` (`js/ui/neon-tabs.js`)
→ `{ el, set(v, off), btns }`. The words on the glass, the chosen one pink (#ff8fe0) over a glowing 2-pt line (static), a hairline under the row,
44-pt taps, every button `data-press`; built ONCE, `set()` flips classes / aria / disabled in place (THE TAP WATCH). `.is-even` = shared width
(THE BOARD), `.is-scroll` = one sideways row. Users: THE BOARD (games — EIGHT since THE BOARD TIDY, Dec 2 (no DAILIES tab — the dailies' scores live on THE DAILIES → SCORES; an old link lands there): THE RACE first + the default, then XP · FREEFALL · JAYWALK · HIGH RISE · OVERCLOCK · PRISM DROP · HOLD'EM; THE RACE hides THIS WEEK / ALL TIME + the picker · RECORDS / CAREER · THIS WEEK / ALL TIME · a tab's boards), the STATS sheet
+ /admin's stats (`js/admin/stats-view.js`). NO PILLS: it replaced the board's pills and /admin's gold pill tabs.

## FR7 FIXES B — UMBRELLAS IN THE RAIN (Nov 12)
The share carrying something grows with the rain (`folk.js#rainGear`): none under 0.12, light drizzle (0.22) ≈ 1 in 3 umbrellas, real rain (≥ 0.3)
≈ 3 in 4 with the same draws as before; newspapers + collars up fill in (the collar on its own seeded stream). A walker's gear is decided by the rain
when THEIR visit started (`folk.js#entryRain` — THE PEOPLE RULE: nobody's look flips in view). `&force=drizzle` shows them.

### THE BOARD's corners (THE BOARD's TOP REDONE, Nov 12 night — passes/jaywalk-cards.md)
THE BOARD follows THE PROFILE's rule: **no ☰** — ‹ BACK alone in the TOP-LEFT corner (fixed: the corner button's 36 pt + its inset + the 44 pt tap
area — `css/board.css .bd-back`), the music TOP-RIGHT as everywhere; `body.bd-on .menu-btn` hidden (`css/components.css`). The title "THE BOARD" sits on
its own row under the corner row at every height (Safari's ~660 pt with its bars once squeezed it over the tabs), the five tabs on one row. The app's
board and the public `/board` alike. Guard: the harbor `tapfit` group (390 · 390 × 664 · 402 · 430 · 1440).

## A SCREEN ON TOP OF THE CITY OWNS THE TOUCH (SKINS 2B's add-on, Nov 14 2026 — the owner's LIVE BUG; docs/games/passes/skins-2b.md)
**The bug:** on DAILY → SCORES a tap on ZACK's slim card opened PRISM DROP's game card — the tap went THROUGH the DAILY screen to the
billboard behind it. **The leak:** the city hears every `pointerdown` / `pointerup` on the WINDOW (title.js — iOS sends no `click` to a plain
canvas), so a touch on ANYTHING over it reached `title-taps.js#onCityTap`, which let through every target not on a short list of classes
(`button · .sh · .modal · .sheet …`). The DAILY screen is a body-level overlay (`.dy-overlay`) that takes its layer with NO element (no
`[data-layer]`) and whose slim cards, gaps and padding are plain `div`s — not on the list → the city answered at that x, y (a sign's game
card, a sighting, a letter of the sign, the door). (It was never the strips' effect canvas: the overlay's own surface took the DOM event —
the WINDOW listener did not care whose it was.)
**DFIX5 (Nov 14) — re-proven on the NEW SCORES** (EVERYONE by default, the FRIENDS box, the YOU-below row, the spot icons): the same e2e-daily sweep —
real touches on every card's middle + edges, the gaps, the padding, a billboard's own points under the screen, on SCORES · TODAY, SCORES · ALL TIME
and TODAY's tickets — no pop-up ever; the rule lives where it did (`ui/layers.js#cityCovered`, asked by `title-taps.js#covered`) — nothing per screen.

**THE RULE — fixed at the shared layer, for every screen over the city:** the city answers a touch only when NO screen sits on top —
`ui/layers.js#cityCovered({ layers, held, inCity })` (PURE):
- **layers** — anything open on THE LAYER STACK (`layersOpen()` — every sheet, the dailies' screen + runs, CUSTOMIZE, a full card, the
  player page, the album, the radio, a streak card, a sighting's photo): true even while a screen's element cannot be hit yet (the DAILY
  screen stays `visibility: hidden` until its stylesheet is in);
- **held** — the city HELD under a full-screen overlay (`ui/city-hold.js` tells the window `vl-cover`; the taps hear it — no new boot module);
- **inCity** — the touch BEGAN ON THE CITY (false = on something another screen put on `<body>`: a game's screen, a banner). **PFIX-3
  (FABLE REVIEW 2's C1, Nov 14):** "the city" = `ui/layers.js#touchInCity(t, root, wrap)` — the title's root, the root's ANCESTORS
  (`#stage`, `<body>`: the bare page beside the title's column) and the scene's own wrap (the canvas on `<body>`). The first rule asked
  only `root.contains(target)`, and the root is a COLUMN (560 px; 1180 px on a big screen): on a desktop, an iPad and any wide window
  every touch beside it counted as "a screen on top" — the door, the signs out there, the sightings and the hover were dead.
  **A real PHONE held sideways is another case:** the console's TURN YOUR PHONE UPRIGHT card (`index.html #ns-turn`) covers everything
  there and OWNS the touch — nothing behind it answers (before SKINS 2B a tap went through it). `e2e-daily` holds all of it: 844 × 390
  with a mouse, 820 × 1180 touch, 1440 × 900 mouse (REAL input on points BESIDE the column: the door → JOIN, a sign, the pointer), the
  turn card, the title preview sideways.

`title-taps.js#covered(target)` asks it **at the DOWN** (the screen up when the finger lands owns the touch — the down is never recorded),
**at the TAP — before the class list, the sightings, the billboards, the door** — and **for the desktop hover** (no pointer cursor / glow
through a screen). **A NEW screen over the city needs nothing** (put it on the stack or on `<body>`); never add a class to the city's list
for it. A tap on a SCORES slim card does nothing (no handler — as before). `window.__district.covered()` = the rule's answer now.
**Proof:** `tests/city-covered.test.mjs` (the rule + where the city asks) · `e2e-daily` (+ 9: REAL touches on every SCORES card — its
middle + four edges — the gaps, the panel padding, ALL TIME, TODAY's results list, and on a billboard's own points under the screen: no
pop-up EVER opens (a MutationObserver counts them); closed, the same tap opens the game's card again). With the rule switched off the same
checks go red with the game card opening under every billboard tap — the owner's bug.

## THE RULES FROM CLAUDE.md (moved Nov 13)

THE CLAUDE.md DIET (FR7 FIXES C, Nov 13): CLAUDE.md keeps ONE line per rule with a pointer here; the full text it held for this area
is below, VERBATIM (as of `48e3e157`). New detail goes in the sections above, not back into CLAUDE.md.

### The doc table row

| `docs/title.md` | the title screen (its four files — title.js, title-neon, title-taps, title-dock), the logo, the menu, LIVING CITY (time of day, seasons, holidays, sky events, the real sun + solar eclipses; `?when=&tz=&at=&force=`), PARTY NIGHTS (Fri / Sat on the beat), RAINBOWS (after real rain), THE STREET (lamps, trees, buses, the stop light; the people, the speakeasy's door + the knock), the dock, the screen at rest, the easter eggs |

### THE TAP WATCH (CITY FIXES)

- **THE TAP WATCH (CITY FIXES — docs/title.md "THE SHELL"):** `js/ui/tapwatch.js` ALWAYS ON — a lost first tap → /admin (LOST TAP) + THE RESCUE; never re-render a control under a finger (`afterTap` + rebuild only on a change), every `:hover` behind `@media (hover: hover)` (a test greps), a pop-up on its way out takes no taps; THE SCREEN AT REST = a tappable fade (`.is-idle`), then rest (`.is-rest`), never under a layer.

### COLOUR-BLIND (SHELL 2.0 B1)

- **COLOUR-BLIND (SHELL 2.0 B1):** right / close = the shared tokens `--good` / `--close` (css/base.css) — never a game's own greens / golds;
  SETTINGS → "Colour-blind colours" sets `body[data-cb]` (blue / orange; per device + the profile — `ui/colorblind.js`). Right / close are
  NEVER shown by colour alone — a shape / a mark too. The city is not affected.

### The title's preview

- **The title has one too:** `tests/integration/title-preview.html` (the real title; `shots.mjs --preview`).

### Class names

- **Class names:** prefix new CSS classes per feature (`nd-`, `ndl-`, `pd-`, `da-`, `gl-`…). A bare `.nl-hi` once collided with
  Overclock's number line and shoved the logo's highlights sideways.

### Design system (as it stood)

## Design system
- Tokens in `css/base.css :root`: backgrounds `--bg-0..3`, `--text/-dim/-faint`, neon `--cyan --magenta --yellow --green --red --orange --violet`,
  per-game `--accent --accent-2 --accent-ink --accent-soft --accent-glow`, fonts `--font-display` (Orbitron),
  `--font-ui` (Chakra Petch), `--font-mono` (JetBrains Mono), `--font-num` (Chakra Petch — use for all numbers; Orbitron's 0 looks like a block).
- Game identity: `body[data-theme=<id>]` (set automatically while a game runs) re-maps the accent tokens; the lobby card takes them too.
- **THE SHELL (SHELL 2.0 A — ONE LOOK EVERYWHERE; components.css "THE SHELL"; docs/title.md#the-shell--one-look-everywhere-shell-20-a-nov-5--docsharborpassesshell-amd-the-mocks-docsharborrefsshell): four parts,
  ONE builder each — a screen never keeps its own copy (tests/shell.test.mjs fails on one):**
  - **THE NEON TUBE** = every action button (`tubeButton()` / `.btn.btn-primary|-ghost|-danger .btn-sm .btn-block`): a lit tube, ONE pink MAIN a
    screen, SECONDARY cool white, DANGER red, the second tap to confirm turns the button itself red (`confirm:` / `confirmTap()`), static glow.
  - **THE SHEET** = every pop-up (`ui/sheet.js#openSheet`): solid, a handle, the small spaced title, ‹ when nested + ×; on THE LAYER STACK — the
    ONE Esc (`ui/layers.js`) closes the top; a pop-up never listens for Escape (`takeLayer(el, { close, min })` for a full-screen tool).
  - **THE ROW** = lists + menus (`row()` + `ICONS`): 56 pt glass, a neon line icon, label, value, ›, the pink switch for a toggle.
  - **THE MESSAGE** = `toast(text, kind, ms | { ms, sub })`: one at a time, above the dock (in a game under the corner), a neon tube by colour,
    sentence case. Gold is a vault / card accent only (the gems, the frames) — never a button.
- Other components (`js/ui/components.js`): `.panel`, `.chip` (+ `avatar()`), `.tag-host/.tag-you/.tag-lost`, `createTimer({ticks})`,
  `leaderboard()` (its rows become the players' SLIM CARDS — ui/strip-board.js), `countUp()`, `segmented()`, `chips()`, `burst()`,
  `createFinal()` (ui/final.js — THE PODIUM's FRAME: the console's; a game's body via `finalScene(el, game, state)`), `.game-head`.
- **NEON GLASS** (components.css): the panels, inputs, tags, leaderboard rows + podium keep the glass language; the buttons, sheets, rows +
  messages are THE SHELL's. (The frozen games' own `.modal` sheets keep the old base until each comes back.)
- **Player emblems** (`avatar(id, color, size)`): 12 shapes built like the neon sign; size with `--s`. Preview: `tests/integration/avatars-preview.html`.
- Game screens fill `.screen` with `overflow: hidden`. **THE CORNER BUTTONS ARE SPLIT ON EVERY SCREEN** (OC8 — the owner's ADD-ON, Nov 7: "every
  screen = the main page"): ☰ menu TOP-LEFT (THE SHEET of rows: CHAT — hidden while the game locks chat — YOUR CARD, HOW TO PLAY, SETTINGS, SOUND
  EFFECTS, QUIT TO THE ROOM, host END GAME — settings-panel.js#openMenu), music on/off TOP-RIGHT (music only, effects stay), level — never stacked;
  ONE shared rule in components.css ("SPLIT ON EVERY SCREEN"); both are 36 pt circles (`--cb`) with an invisible 44 pt tap area (`::after`) +
  safe-area insets. Every header makes room on BOTH sides: `var(--cb-room)` (the button + its 12 pt inset + 8 pt of air) — the left for ☰ (a title /
  a back button never under it: `.bar`, `.game-head`, OVERCLOCK's header, PRISM DROP's top line, the podium's kicker),
  the right for the music; announcements stay clear of both. A long title SHRINKS to fit (OVERCLOCK: view.js#fitName — never wraps, never clips).
  The profile + THE BOARD (the app's + /board — THE BOARD's TOP REDONE, Nov 12) keep their own rule (no ☰ — ‹ BACK takes the top-left corner, the
  corner button's size + its 44 pt tap area; THE BOARD's title on its own row under the corner row at every height — guard: harbor `tapfit`). On a desktop the games' buttons sit at the phone column's corners; the
  title + the room (`body.nd-on`), setup (`nd-glass`) + THE BOARD (`bd-on`) pin them to the SCREEN's corners. (☰ → Settings holds THE GAME LOOK:
  AUTO · DAY · NIGHT — SHELL 2.0 B2.) A full-width game (`.screen.<x>-screen { max-width: none }`) must pin BOTH corners to the screen's edges
  (`.menu-btn { left: calc(var(--safe-l) + 12px) }` + `.music-btn { right: calc(var(--safe-r) + 12px) }`) — the frozen gridlock / slip / stakes / rum
  files still pin the old stacked pair (fix each when it comes back) — otherwise on desktop the buttons stay at the phone column's edge and land on
  the game's panels. Element helper: `h('div.class', { style: {'--c': hex}, onclick }, ...children)`.

## EVERY TAP ACTS (CITY A, Nov 14 — the owner's iPhone, Safari 27: taps with NO click at all — docs/harbor/passes/city-a.md)
THE TAP WATCH's §4 (`js/ui/tapwatch.js`): a control marked **`data-press`** acts on its own press + lift — a touch / pen down + up of the same
finger that began on it, < 10 px, ≤ 600 ms, not cancelled → its click is dispatched AT THE LIFT, once; the browser's own click after it is
swallowed (≤ 800 ms, near the lift point); a control that MOVED under a still finger (a sliding sheet's row) or was replaced by its twin still
acts. **Implicitly** too: every `.btn.btn-block` and every `.btn` inside a `[data-press-all]` screen (the YOU page + the room's overlay).
**Never** on `[data-gesture]` (Safari's own gesture: `navigator.share`, passkeys, the notification prompt), copy / share (`data-act`), a
form's submit, a `pressTap` control (the dock — never twice), and the implicit rule is off while a game runs. **A SHEET SETTLES:** a click
inside a pop-up younger than 350 ms (`data-born` — THE SHEET, the full card, the radio's desk) that no press began on is swallowed (the
opening tap's own click). ONE just-born guard for the backdrops: `ui/layers.js#bornGuard`. A lazy chunk only writes the attribute (no new
import — THE STALE-MODULE RULE). Proof: `tests/integration/wk-press.mjs` (WebKit, the page's trusted clicks killed as iOS drops them).
A layer whose element left the page is dropped by `layersOpen()` (`layerGone`) — a leaked layer never kills the city's taps again.
**THE GHOST TAP (THE CARD + TAP FIX, Dec 1 — the owner: DAILIES tapped on the dock → the SHARE sheet opened by itself):** ONE SWALLOW for every tap a control took, whichever path took it —
`took` (the lift point + time; `tookClick`: 800 ms, 24 px; `onClick` in the window's capture) is set by a data-press control, by **`pressTap`** (every dock tab + ring, the RESUME chip,
the room's dock + banner) and by **`tapHandled()`** (an own-pointer control: CUSTOMIZE's tiles, the room's name tags, a full card's CLOSE). The browser's late click dies wherever it
lands — on the screen that slid in, on SHARE TODAY. It ends at the NEXT press (`onDown`), so a new tap is never swallowed. `tapHandled` also ends the press
(`endPress('press')`): the repaints that wait for a tap (`afterTap`) never wait for a click that will not come. Proof: the harbor `dock` group (THE GHOST TAP), `tests/tapwatch.test.mjs`.

## THE DECO MEDALS (CITY B, Nov 15 — docs/harbor/passes/city-b.md; the owner's approved mockup, Nov 13)
Every place 1 / 2 / 3 badge is ONE component, `js/ui/medal.js#rankMedal(n, { size })` (~32 pt; null for any other place — the caller shows its own
number): THE BOARD (every tab), the game card's top three (lazy, with the strips), the dailies' SCORES. A toothed disc, three stepped Art Deco
octagons, the numeral in a dark ink ≥ 4.5 : 1 on its face (the innermost face reaches its dark stop only at its foot), a gloss; colour-blind safe
(the numeral carries the place); unique gradient ids per medal. Never a per-screen copy (`tests/medal.test.mjs`). No pills.

## CITY D (Nov 15) — GESTURE CONTROLS ACT INSIDE THE TOUCH (the add-on: SAVE YOUR KEY → SHARE lost its tap) — passes/city-d.md
- A control that needs Safari's OWN gesture — `[data-gesture]`, `[data-act="copy"]`, `[data-act="share"]` (a share sheet, the clipboard, a passkey) —
  now ACTS at the touch's own lift (`ui/tapwatch.js#gestureControl` → its click() runs inside the trusted pointerup: a user activation; the browser's
  late click swallowed). A mouse keeps its own click; a form submit keeps its real click (the keychain). THE RESCUE never clicks a gesture control
  (a synthetic click can't open it) — the report says so. A refused share on SAVE YOUR KEY shows the key itself + COPY at once (`profile/keypop.js`).
- SIGNAL LOST shows once the signal has been gone 1.5 s; SIGNAL RESTORED only when SIGNAL LOST was on screen ≥ 1.5 s (app.js#renderConnection).
- A SOLO room (PLAY NOW's one seat) leaves without a word (`room.js#exitRoom` — no ROOM CLOSED / DISCONNECTED / leave reason; app.js's boot lines).

### FIXES R2 — A TOUCH THAT STOPS A SCROLLING LIST NEVER ACTS (THE REVIEW A8)
`ui/tapwatch.js`: a press is a STOPPER when the list it sits in (or the page) scrolled within `SCROLL_STOP_MS` (120 ms) AND a finger DRAG ended
within `DRAG_MS` (3 s — a pointer the browser cancelled for a scroll, or one past the slop): a fling's momentum, never a programmatic scroll
(`scrollIntoView`). A stopper never press-acts, is never rescued, and its click (if the browser sends one) is swallowed. `stats.stoppers`;
`window.__tapwatch.scrolls()`. Proof: wk-press 'A8' (a per-frame fling on SCORES, the finger lands on a row → nothing) + tests/fixes-r2.test.mjs.

### FIXES R2 — THE ROOM: BOARD in the dock + PICK A GAME's marks
- **THE BOARD IN A ROOM** (the owner's nephew): the room dock = INVITE · [YOU · GUESTS · GAMES · BOARD · CHAT] · PLAY (`room-dock.js` — BOARD lit
  gold like the title's). The icons (28 pt) + labels (8.5 px) unchanged; every tab 44 × 58 at 390 / 402 (48 from 420 pt, the desktop's 52),
  the pill's padding 3, the rings 4 pt from it (were 10 — the group was 394 pt at 390, the rings clipped 2 pt; now fully on screen).
  BOARD → THE BOARD's own screen (`app.js#routeKey` routes view 'board' while the room waits — a match starting is routed first); its BACK
  → the room. Proof: `tests/integration/room-board.mjs` (21 checks at 390 / 402 / 430).
- **PICK A GAME** (the room's GAMES sheet) wears each game's NEON MARK — `ui/mark-svg.js`, the PLAY sheet's own builder (ONE builder, its own
  file: THE STALE-MODULE RULE) — never the poster tile; the tagline + the one-line description kept.

### FIXES R2 — THE OWNER'S LOOK NOTES
- **STATS** (the ☰ sheet, `admin/stats-view.js`): every tab group opens on TODAY (/admin's own page keeps its 30 days / all time).
- **THE YOU SCREEN REVEALS ONCE** (`screens/profile.js#reveal`): laid out unseen (`.pf-wait` — the scroll at opacity 0) until the server's answer
  has painted every block (after a lifted finger — afterTap), then ONE 0.28 s fade (opacity only; reduced motion: a cut); a 1.5 s safety. Measured
  (`tests/integration/you-open.mjs`, 390 @3): CLS on screen **0.46 → 0**, shown ~0.2–0.3 s after the tap, no block moving after it shows.

## THE RULES FROM CLAUDE.md (moved Nov 15 — FIXES R2 Part C: the text CLAUDE.md held, verbatim)
- THE TAP WATCH (`js/ui/tapwatch.js`, always on): never re-render a control under a finger; every `:hover` behind `@media (hover: hover)` → docs/title.md (moved).
- EVERY TAP ACTS (CITY A): a control acts on its own press + lift — `data-press` (+ every `.btn-block`, every `.btn` in `[data-press-all]`); a control needing Safari's own gesture (share, passkey, clipboard, a submit) = `data-gesture` — it acts INSIDE the touch's lift, never rescued (CITY D) → docs/title.md.


## THE TAP WATCH — the header (moved, CITY H1)

`js/ui/tapwatch.js`'s header, word for word — moved out of THE BOOT BUDGET's bytes by CITY H1 (the code unchanged).

```
// THE TAP WATCH (CITY FIXES + HOLD'EM — the owner, Nov 8: "randomly a button does nothing on the first tap, works on the second" — the
// intercom's SEND, HOST / JOIN, a card in SETTINGS, ADD FRIEND… on his iPhone, everywhere, at random). ALWAYS ON (never &debug=1 only —
// the owner uses the live site normally). Three jobs, all on listeners (no frame loop, no layout read outside a tap):
//   1. THE WATCH — a pointerdown + pointerup on a tappable (a button, a link, a row, anything with cursor: pointer) with NO click on it
//      within RESCUE_MS = a LOST TAP → a report to /admin ("Reports from phones" → LOST TAP; /api/log { p: 'report', r: { kind: 'lost' } }):
//      the screen, the element (its tag + classes + a short label — never a name, a code or an id), whether it was REPLACED / DETACHED
//      between the down and the up, what was ON TOP at the lift point, whether it MOVED (> 6 px), the delays (the touch's input delay =
//      the main thread busy; a late click), what re-rendered in that window (the parents whose children changed), what the page was doing
//      (setTapContext: the city's last frame + a bake pending; a sheet animating; the long tasks where the browser counts them).
//      Rate-limited on the device: ≤ 1 report a minute, ≤ 20 a day (+ the server's own limits).
//   2. THE RESCUE — iOS drops a click when the node under the finger changed between the touch and the lift (WebKit re-hit-tests the tap at
//      the lift: a re-render that REPLACED the button with an identical new one = "a different node" = no click), or when it decides the
//      tap was a hover (content became visible during it). For a clean tap (a finger — never a mouse —, short, still, the lift on the same
//      tappable or its identical replacement, nothing cancelled it) that got NO click by RESCUE_MS, the click is given to it (or to its
//      replacement at the same spot); a real click arriving late after a rescue is swallowed (never twice). Off while a game runs
//      (body[data-theme]: a game's pads act on their own pointer events) and on anything marked [data-tap-own].
//   3. afterTap(fn) — the shared layer's "never re-render under a finger": a periodic repaint (the radio, the dock's DAILY slot, the guest
//      list…) waits while a finger is down until its click has landed (≤ HOLD_MS after the lift), then runs once. A click's own handler runs
//      after the press ends (the capture listener ends it first), so a tap's own re-render is never delayed.
//   4. EVERY TAP ACTS (CITY A — item 5; the owner's iPhone, Safari 27.2: "ALL TIME" held 113 ms, travelled 0 px, nothing re-rendered — iOS
//      simply sent no click). A control marked `data-press` acts on its OWN press + lift: a touch / pen pointerdown + pointerup of the SAME
//      finger that began ON it, the finger travelled < 10 px, ≤ 600 ms, nothing cancelled it (a scroll) → its click is dispatched AT THE LIFT,
//      once; the browser's own click, if it still arrives, is swallowed (never twice — any trusted click near the lift point for 800 ms). A lift
//      counts even if the control MOVED under a still finger (the games shelf: a row slid 38 px as its sheet came in — Safari 27.0.1) or was
//      replaced by its twin. A SHEET SETTLES before its rows take taps: a click landing in a pop-up younger than 350 ms (`data-born`) that no
//      press began on (the opening tap's own click) is swallowed. ONE helper, no new import: a lazy chunk only writes the attribute (THE
//      STALE-MODULE RULE). The mouse + the keyboard keep the plain click.
// Polish like the error log: anything failing here never touches the app.
```

## NEVER A DEAD SCREEN (CITY H2, Nov 18 — the inbox's 3:52 pm entry; the SOLO-QUIT HOTFIX's other half)
`js/app.js#dead`: a route with nothing to render — a screen whose `mount()` throws (any but the title), or a room code whose meta never comes
past THE REJOIN LIMIT (`UPLINK_WAIT_MS`, 8 s — a closed room, a solo room after its QUIT; checked on ANY route: the title keeps the city up while
a meta loads) — goes to the city AT ONCE (a solo room through `__nsPlayNow.leave()`, else `room.js#leaveRoom`, then `exitRoom` if a code is
still held) and is COUNTED: quiet kind `dead` (errlog.js#countQuiet → api/log.js QUIET_KINDS → /admin's errors line "dead screens sent to the
city"). e2e-playnow `--only quit` (WebKit + Chromium): PRISM DROP / OVERCLOCK / JAYWALK solo mid-run → ☰ → QUIT — BACK TO THE CITY (the only
way out — no room rows) → LEAVE → the city on screen + its PLAY shelf opening in ≤ 1.1 s; a room code with no meta → the city in ~8 s.
**JAYWALK's MARK = THE SNEAKER (the inbox's 4:48 pm entry):** core/marks.js — three tubes (the upper pink, the sole + three laces white, two cyan
speed lines); ONE definition for the PLAY sheet, PICK A GAME, the city's signs, its card art (ui/game-art.js), its daily ticket (daily/ticket-art.js
— the tubes × 0.24) and its share image. `tests/integration/marks-preview.html` = the four marks side by side, night + day.

## THE FIELD IN A LABEL — THE CODE BOX's FIRST TAP (THE GARDEN PARTY PASS, Nov 21 — the owner's /admin LOST TAP, 10:23 am)
The join-code box (`label.nd-codebox`, its field `.nd-code-in` an invisible input over the four boxes): iOS sent NO click to the label, so the field
wasn't focused on the first tap; THE RESCUE's late click (350 ms on — outside the gesture) focused it WITHOUT the keyboard. Its old handler focused
from a `setTimeout` on pointerdown — also outside the gesture. NOW (`ui/tapwatch.js#labelField` — THE TAP WATCH pattern, one place for every field):
a touch on a `<label>` that wraps a TEXT field (text · search · tel · email · password · number · url · date… · a textarea — never a checkbox / radio /
range, a disabled or read-only one) focuses it IN THE TOUCH — on the PRESS for a label marked **`data-focus-press`** (the code box: the owner's "on
the press") and on every CLEAN LIFT (a pointerup is a user activation: iOS opens the keyboard there) — and the tap counts as handled (no rescue, no
lost row; `stats().focused`). A mouse keeps the label's own click. The other label-wrapped fields (EDIT USERNAME, the radio's preset NAME, the
keychain, setup's HUSH WORD / CALLSIGN, /admin's date) get the lift for free when a tap lands on the label's words. Proof: `tests/tapwatch.test.mjs`
("THE FIELD IN A LABEL") + `e2e-taps.mjs` "THE CODE BOX" (WebKit + Chromium: 4 / 4 first taps, the field focused by the tap itself, 0 rescued).

## THE RULES FROM CLAUDE.md (moved Nov 25 — THE HOUSEKEEPING PASS, THE CLAUDE.md TRIM: the text CLAUDE.md held, verbatim)
- A SCREEN ON TOP OF THE CITY OWNS THE TOUCH: the city answers a touch only through `title-taps.js#covered` (`ui/layers.js#cityCovered` — a layer open · the city held · a touch begun off the city: `touchInCity` = the root, its ancestors, the scene's wrap); never a per-screen class list → docs/title.md.

## THE BOARD's TAB ORDER (the owner, Nov 29 2026 — THE CHAMPION'S WEEK, the inbox)
**NOW (Dec 2 2026 — THE BOARD TIDY, passes/xmas-ramp.md):** THE RACE · XP · FREEFALL · JAYWALK · HIGH RISE · OVERCLOCK · PRISM DROP · HOLD'EM — NO DAILIES TAB
(the owner: THE BOARD is for XP + the games; the dailies' scores = THE DAILIES → SCORES). An old link to the tab never opens a dead tab: /board?g=dailies (or a
daily's board) → `/?daily=scores` (app.js), an app route to it → SCORES (`board/screen.js`), a stray daily id → THE RACE (`view.js#isDailyLink` · `tabOf`);
SCORES' own SEE THE FULL BOARD › went with it. The daily boards themselves stay (SCORES + the server read them). `tests/board-tidy.test.mjs` · wk-board-taps on the 8-tab row.
The history below:
XP · DAILIES · JAYWALK · HIGH RISE · FREEFALL · OVERCLOCK · PRISM DROP · HOLD'EM (`js/board/view.js#TABS`) — where the action is first, the quiet games at the end of the
sideways row; the opening tab is unchanged (XP / the deep link). A future game's tab goes after FREEFALL until the owner says otherwise. Nowhere else lists these tabs
(STATS / /admin's stats rows are by period; the title's preview has no tabs; /board draws the same view).

## THE RULES FROM CLAUDE.md (moved Dec 9 — SIDEWAYS FIX B, THE CLAUDE.md TRIM)
The lines CLAUDE.md held for this area until Dec 9, word for word (CLAUDE.md keeps ONE short line + a pointer here — back under its 36 KB target).

- THE TAP WATCH (`ui/tapwatch.js`): EVERY TAP ACTS on its press + lift (`data-press` + `PRESS_IMPLICIT`); a Safari-gesture control = `data-gesture`, acted in the lift; never re-render under a finger; a fling-stop never acts; `:hover` only in `@media (hover: hover)` → docs/title.md.

## THE CONSOLE NOTICE (BREACH P4b — the owner via the city chat, Dec 20 8:55 am; `js/ui/notice.js`)
ONE pop-up every player sees ONCE on the city: a single row `NOTICE` = { id, from, until, date, title, lines } — a later notice REPLACES the row (a
new id = shown once more). Shown from `from` (the server's clock — the first one: BREACH's go-live line, `turnAt(BREACH_SWITCH)`) until `until`
(+ 7 days); 5.2 s after the city's reveal (`screens/title.js` — a LAZY chunk, never a boot import), never over a game, a room, an INVITE LINK
(`state.invite` — HIGH RISE THE TWIST REPEAT FIX, Dec 21: it had opened over a guest's JOIN), a daily or another sheet (it waits 2.5 s at a time — SAVE YOUR KEY's `KEYPOP_COVERED`, so the two never stack); seen per phone (`ns:notice` = the last id seen, written
as it opens — storage that fails = SEEN). The sheet = the kit's WHAT'S NEW (`games/kit/whats-new.js` — THE SHEET + ONE pink GOT IT), its three
sections equal (`css/kit.css .gk-wn-console`). The text lives in the row ONLY; its claims are checked against the code when it ships
(`tests/notice.test.mjs` — the switch, RESCORE_DAY / PLACE_FROM, PLACE_BONUS). **CITY FIX PASS 1 (the inbox, Dec 20 5:32 pm):** five sections now, in the
owner's order — BREACH · HIGH RISE GETS A DAILY TWIST (its three names from `highrise/logic.js#twistName`; it says ONE twist, never a fresh one each
daily: `dayTwist` avoids only the previous CALENDAR day and HIGH RISE's dailies fall every other day — Dec 22 + 24 are both GOLD FLOORS) · HOW THE
DAILIES SCORE (trimmed) · A NEW LOOK (THE PASSWORD only — no other daily's new look is on main) · COMING SOON; the id `breach-live-1` kept (pushed
before Monday 4 am); no scroll at 390 × 844 or 390 × 650 (`Downloads\NEON\city-fix-1\notice\`). **CITY PASS 2 (ONE RULE FOR EVERY PAIR, Dec 20 5:36 pm):** the BREACH
line adds that every paired daily takes turns, every other day, from today (true: every pair's switch = BREACH's — `alt-pairs.js#PAIRS_SWITCH`,
checked by `tests/notice.test.mjs`); the id kept; no scroll at 390 × 844.
