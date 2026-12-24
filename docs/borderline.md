# BORDERLINE — a geography daily (LAB ONLY: /borderline-lab, not a game yet)

A globe spins, lands on a country; name it, then name its capital. Five stops. The owner's decisions: docs/games/plan.md "BORDERLINE (Ben, Dec 24)".
Passes: **P1** the globe + one full stop (docs/games/passes/borderline-p1.md).
P1 is lab only, silent, with no server, no scoring, no daily, no real logo: later passes.

## THE FILES
| file | what |
| --- | --- |
| `borderline-lab.html` · `css/borderline.css` (prefix `bl-`) · `js/games/borderline/lab.js` | the page, its switches, the credits |
| `questions.js` | THE QUESTIONS: twelve test countries + their choices, the deal (pure) |
| `stop.js` | the steps + the clock (pure) |
| `camera.js` | every pose + trip (pure) |
| `stage.js` | the loop: a step begins → channels move → one frame; the finger, the size, the tiers |
| `globe.js` · `glsl.js` · `look.js` | the picture, its shaders, the skin's colours + widths + tiers |
| `hud.js` | the page over the picture (real DOM text) |
| `maps.js` | reads the baked files |
| `scripts/build-borderline-maps.py` → `assets/borderline/` | THE MAP BAKE |
| `tests/borderline.test.mjs` · `tests/integration/borderline-lab.mjs` + `borderline-checks.mjs` | THE PROOF |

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

**THE CREDITS** (on the page too, LAB → the last lines, because no .md is ever deployed): Borders and cities: made with Natural Earth (public domain). City lights: NASA Earth Observatory,
Black Marble 2016. Hills: imagery by Jesse Allen, NASA's Earth Observatory, using data from the General Bathymetric Chart of the Oceans (GEBCO) produced by the British Oceanographic Data Centre.
The terms, read Dec 24: NASA pictures are generally free of US copyright; NASA is named as the source, never as an endorser, never its insignia. GEBCO's grid is in the public domain and asks to be
named (its own terms page was not read, only NASA's line for this picture).

## ONE STOP
`open → [ spin → drop → ask → q → held → tell → turn → ask → q → held → tell ] × stops → home → end` (`stop.js#LONG`, `CLOCK` 8 s, `HOLD` 300 ms).
- Spin + drop: stop 1 = 4.55 s, the middle ones 2 s, the last 3.5 s. A right reveal 1.5 s, a wrong one 4 s, the change 2.1 s.
- **THE CLOCK runs in `q` only.** Hidden or locked: a question's clock keeps running (past its end = a miss, shown from its start); an animation waits where it was; no question begins unseen.
- A tap skips a reveal or the change (not in its first 200 ms: the answer's own double tap); the spin + the drop play on. A stop whose map is not here yet holds the reveal before it.
- **CHANNELS** (`stage.js`): every number of the show goes from where it is to where it should be, so a skip, a return or a lost picture always lands right.
- Wrong picks: outlined + named (country) or pinned + named (capital) only when in view; two names never stand on one another.
- A missed capital: the shell sinks to the ground, the city stays lit. Under the spin: "Country 3 of 5".
- Reduced motion: a cut behind a 150 ms fade; no whip, no swoop.

## THE CAMERA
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
`/borderline-lab` (open, noindex, linked from nowhere): `?country=<name>` (it leads) · `?stops=1|5` · `?wave=big|small` · `?slow=1` · `?autoplay=right|wrong|mix` · `?fps=1` · `?tier=0|1|2` ·
`?seed=<word>` · `?panel=1`. The LAB tab holds them. `window.__bl`: `play(ms)` (the clock by hand), `draw()`, `live()`, `state()`, `meter`.
ZERO SERVER CALLS: no Firebase, every `/api/` request is refused on the page. BACK on the opener goes to `/`.

## THE PROOF
- `node --test tests/borderline.test.mjs`: the files, the block, the capitals inside their borders, the deal, the steps, a skip at every moment, a page that was away, the frames, the page as source.
- `node tests/integration/borderline-lab.mjs "<chrome>" --only checks` (`--part sizes,names,tags,skips,hidden,context,calm,finger,late`): needs only `node scripts/serve.mjs 5273`. Pictures: `--only open,spin,chad,tells,wave,end --out <folder>`.
  **Its browser reaches nothing but this page's files, the fonts and three.js** (BACK leads to `/`, which signs in to the REAL Firebase when it is served without the emulators' flag).
- Speed: `node tests/integration/borderline-speed.mjs "<chrome>"` (`--play right|wrong`, `--cpu 4`): a whole run, each step's frames apart; it takes the timing lock. The numbers: each pass's log. The owner's iPhone (`?fps=1`) is the real proof.
