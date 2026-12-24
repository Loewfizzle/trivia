# BORDERLINE — a geography daily (LAB ONLY: /borderline-lab, not a game yet)

A globe spins, lands on a country; name it, then name its capital: five times. Then America: find five states on a map without names, then name their capitals. Twenty questions. The owner's decisions: docs/games/plan.md "BORDERLINE (Ben, Dec 24)".
Passes: **P1** the globe + one full stop (docs/games/passes/borderline-p1.md) · **P2** the camera fix, America, the sounds (docs/games/passes/borderline-p2.md).
Lab only: no server, no ranking, no daily, no real logo: later passes. Every question: docs/borderline-questions.md (generated: `node scripts/borderline-questions.mjs`).

## THE FILES
| file | what |
| --- | --- |
| `borderline-lab.html` · `css/borderline.css` (prefix `bl-`) · `js/games/borderline/lab.js` | the page, its switches, the credits |
| `questions.js` · `states.js` | THE QUESTIONS: twelve test countries, the fifty states (capital, three more cities, two ratings), the deal (pure) |
| `stop.js` | the steps + the clock (pure) |
| `camera.js` | every pose + trip (pure) |
| `table.js` | America's page: the layout, the finger, the lens, the lean (pure) |
| `america.js` · `flat.js` · `glsl-flat.js` | America: its channels + the finger's use · its picture · its shaders |
| `stage.js` | the loop: a step begins → channels move → one frame; the finger, the size, the tiers |
| `globe.js` · `glsl.js` · `look.js` | the picture, its shaders, the skin's colours + widths + tiers |
| `hud.js` | the page over the picture (real DOM text) |
| `maps.js` | reads the baked files |
| `mix.js` · `sound.js` · `sfx.js` · `sfx-set.js` | the levels (pure) · what sounds when (pure) · the player · the files' list (generated) |
| `scripts/build-borderline-maps.py` → `assets/borderline/` | THE MAP BAKE |
| `scripts/build-borderline-sounds.py` → `assets/borderline/sound/` | THE SOUND BAKE |
| `tests/borderline.test.mjs` + `borderline-america` + `borderline-sound` · `tests/integration/borderline-lab.mjs` + `borderline-checks.mjs` | THE PROOF |

## THE MAPS
`python -P -E scripts/build-borderline-maps.py` (numpy + PIL; a re-run is byte-identical; `manifest.json` holds every file's size + hash). The page never builds a shape from raw data.
- **Sources** (raw, off git: `Downloads\NEON\art-src\borderline\raw`): Natural Earth 5.1.2, 10 m countries + places · NASA Black Marble 2016 (grey, 0.1°) · NASA / GEBCO elevation.
- **The world set** (`world.bin`, `world-id.png`, `lights.webp`, `relief.webp`, `maps.json`): thin borders for the whole ball, who is where, lights, hills, every country's number + name.
- **A stop's set** (`c/<key>.bin`, `-id.png`, `-sdf.png`): the sharp borders round it, its raised block (top, rim), who is where close up, the distance to its border (drain, glow, shade, race).
- **Merged** (the owner): Somaliland → Somalia, Northern Cyprus → Cyprus; with them the buffer zone + the bases → Cyprus, Baikonur → Kazakhstan, Guantánamo → Cuba. Reefs + banks nobody
  lives on are left out. A border inside a merged country is drawn nowhere.
- **The date line**: a line along the map's own edge is never drawn; close-ups are flat pictures round the stop's middle, so nothing is cut there. **Islands**: a country keeps every part big
  enough to see; `STOPS` in the script says which parts the camera frames (Chile without Easter Island, Norway without Svalbard).
- **Shared borders are thinned once** for both sides, so neighbours never gap; no line is drawn twice.
- **Capitals**: Natural Earth's points, checked against GeoNames: 48 cities agree within 19.2 km (Muscat is the widest); the script stops above 25 km. GeoNames is the check only, nothing of it ships.
- **Names**: `NAMES` in the script turns the source's formal names into the ones people use (Republic of Korea → South Korea). A choice that is not on the map fails the unit test.

- **America** (`--part=america`): `usa.json` + `usa.bin`, four flat sheets: the lower 48, Alaska, Hawaii, the Northeast blown up. Natural Earth's states + places; 17 cities it does not have come from the US
  Census Bureau's gazetteer. All 200 agree with GeoNames within 13.2 km (Columbia, South Carolina). **THE CALM COAST**: a narrow inlet is closed and a small island left off, each sheet by its own size.

**THE CREDITS** (on the page too, LAB → the last lines, because no .md is ever deployed): Borders and cities: made with Natural Earth (public domain). City lights: NASA Earth Observatory,
Black Marble 2016. Seventeen American cities: U.S. Census Bureau. Sounds: generated with ElevenLabs. Hills: imagery by Jesse Allen, NASA's Earth Observatory, using data from the General Bathymetric Chart of the Oceans (GEBCO) produced by the British Oceanographic Data Centre.
The terms, read Dec 24: NASA pictures are generally free of US copyright; NASA is named as the source, never as an endorser, never its insignia. GEBCO's grid is in the public domain and asks to be
named (its own terms page was not read, only NASA's line for this picture).

## ONE RUN
`open → [ spin → look → drop → ask → q → held → tell → turn → ask → q → held → tell ] × 5 → fly → fask → find → fheld → show → gold → [ hop → ask → q → held → tell ] × 5 → home → end`
(`stop.js#LONG`, `CLOCK` 8 s, `FIND` 25 s, `HOLD` 300 ms).
- The spin 3.25 / 1.05 / 2.3 s (first / middle / last), the whole globe for 0.9 s with the country lit, the fall 1.9 s. A right reveal 1.5 s, a wrong one 4 s, the change 2.1 s, the flight to America 2.5 s.
- **THE CLOCK runs in `q` + `find` only.** Hidden or locked: a question's clock keeps running (past its end it is settled with what is there, shown from its start); an animation waits where it was; no question begins unseen.
- A tap skips a reveal, the change or the gold wave (not in its first 200 ms); on the five states' reveals the first tap shows all five, the next one goes on. Spins, falls + the flight play on.
  A stop whose map is not here yet (America's too) holds the reveal before it.
- **CHANNELS** (`stage.js`): every number of the show goes from where it is to where it should be, so a skip, a return or a lost picture always lands right.
- Wrong picks: outlined in dashes + named (country) or pinned + named (capital) only when in view; two names never stand on one another. A missed capital: the shell sinks to the ground, the city stays lit.
- **THE PANEL WARMS** with the wave: the buttons + the bottom of the page fade to their gold set in the wave's own time.
- Reduced motion: a cut behind a 150 ms fade; no whip, no swoop, no flight.

## PLAYING AMERICA
- **THE PAGE** (`table.js#layout`): the lower 48 as wide as the phone; under it Alaska + Hawaii on the left, the Northeast on the right, framed, with four blank handles (Massachusetts, Rhode Island, Connecticut, Delaware: the ones
  with no room of their own) on thin lines. No state name is on the map before it is placed or told.
- **FIND 5 STATES**: a tap on a state places the lit name, the next one lights; a tap on a placed state lifts it; a chosen name on a taken state swaps the two. LOCK IN wakes when all five stand. At zero, what stands is locked in.
- **THE FINGER** (`pick`): the nearest state always wins, there is no dead ground between two. While it rests, THE LENS grows the map 1.5x round it; the state under it is lit; sliding changes it; lifting places it; a finger the phone took away
  places nothing. At 390 wide the crowded middle's states have 26 to 32 pt of their own (Kentucky 26); under the lens each has 36 or more.
- **THE REVEALS** 0.7 s each: right = solid; wrong = the true state hollow with its name, the pick outlined with "your pick". Then one gold wave, the light hops to the easiest capital first, the camera leans in.
- **THE DEAL** (`questions.js#TIERS`): one state from each of five groups of ten, easy to hard.
- **THE HEADER**: ten marks of two halves (country + capital, state + capital), a gap between the fives. **THE END** (a stand-in): the globe, "16 of 20", the answering time, four rows of five blocks.

## THE SOUND
- **THE BAKE** (`python -P -E scripts/build-borderline-sounds.py`): the owner's seventeen picks, from the raw takes, each checked against the take he chose. Nothing of his folder is changed.
- **THE PLAYER** (`sfx.js`) is a guest on the site's one engine: its context, its SFX slider, its mute, its leave cut. Fetched + decoded ahead. Locked, muted, off, away or a missing file = silence, nothing queued.
- **WHAT WHEN** (`sound.js#EVENTS` + `frame`): the steps' own sounds; the ticks from the picture (at most 15 a second); three pulses at the end of a clock; the five reveals climb 0, 3, 5, 7, 12 semitones, a miss does not climb.
- **THE LEVELS** (`mix.js`): one number a sound; `place` 7 dB up; a limiter + a ceiling at -1 dBFS. A skip or a hidden page stops everything.

## THE CAMERA
**THE COUNTRY QUESTION** (`askPose`): the country about a third of the page wide (`far`: a fifth), never under 46 pt, a small one with at least 18 degrees of the world round it, the neighbours named in the answers in the
picture, leaning less. **THE CAPITAL** (`stopPose`, `?view=near` for both): the wave turns the planet gold and the camera pushes in with it, one move.
`stopPose(head, view)` frames the country's outline in a box between the header and the question (`view.bottom` = the panel's real top, so the panel is never empty), a small country in a smaller box
(its neighbours stay), and picks the lean that puts the Earth's far edge near the top. `trip()` = first / hop / last.

## THE PICTURE
- **The ball** = one full-screen quad: each pixel's ray meets the sphere (a perfect edge at every zoom, no mesh). A picture of country numbers + a 256-colour strip say who is lit, who is in the small wave, who is the wrong pick.
- **Borders** = ribbons (one instance a segment, width in points), the sharp set only near the stop. **The block** = top + walls with depth; everything else without. No live shadows: the ground's shade + glow come from the distance picture.
- **The change** = one wave by angle from the stop's middle; it grows by ratio, so it crosses the country, the continent, then the planet, up to the far edge as THIS camera sees it.
- **NOTHING FOR THE FIRST TIME IN MOTION**: every shader is compiled + drawn once unseen (`globe.js#warm`), every look of the reveals too (`hud.js#warm`), the next stop's camera is worked out during the question before it.
- **The glow**: the shining things drawn again at half size, two small blurs, laid over (off on tier 0). Tiers (`kit/tiers.js`): 1.5× without glow · 2× · 3×.

## THE LOOK
HOLOGRAM (`look.js`): indigo glass, ice-blue borders, gold lights, a violet edge of air; its second mood near-black + warm gold. Acid lime `#c6ff2a` = "this one", nothing else. Choices + the clock:
Saira Condensed, as in the approved pictures. Right / missed are SHAPES: solid / an open frame (the header), solid / dashed (the buttons), solid / hollow (the block).

## THE LAB
`/borderline-lab` (open, noindex, linked from nowhere): `?part=all|world|america` · `?view=near|mid|far` · `?state=<name>` (it is among the five) · `?sound=0` · `?country=<name>` (it leads) · `?stops=1|5` · `?wave=big|small` · `?slow=1` · `?autoplay=right|wrong|mix` · `?fps=1` · `?tier=0|1|2` ·
`?seed=<word>` · `?panel=1`. The LAB tab holds them, and SOUND ON / OFF (kept on the phone). `window.__bl`: `play(ms)` (the clock by hand), `draw()`, `live()`, `state()`, `meter`.
ZERO SERVER CALLS: no Firebase, every `/api/` request is refused on the page. BACK on the opener goes to `/`.

## THE PROOF
- `node --test tests/borderline.test.mjs`: the files, the block, the capitals inside their borders, the deal, the steps, a skip at every moment, a page that was away, the frames, the page as source.
- `node tests/integration/borderline-lab.mjs "<chrome>" --only checks` (`--part sizes,names,tags,skips,hidden,context,calm,finger,taps,sound,late`; `taps` = 200 taps on each of the twelve smallest states at 390 + 375): needs only `node scripts/serve.mjs 5273`. Pictures: `--only open,look,chad,push,fly,map,ne,reveals,statecap,end --out <folder>`.
  **Its browser reaches nothing but this page's files, the fonts and three.js** (BACK leads to `/`, which signs in to the REAL Firebase when it is served without the emulators' flag).
- Speed: `node tests/integration/borderline-speed.mjs "<chrome>"` (`--play right|wrong`, `--cpu 4`): a whole run with its sound, each step's frames apart, the first second of America + every sound's first playing by themselves; it takes the timing lock. The numbers: each pass's log. The owner's iPhone (`?fps=1`) is the real proof.
