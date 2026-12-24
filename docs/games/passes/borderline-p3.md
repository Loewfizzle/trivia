# BORDERLINE — P3: more time, the pinch, neighbour names, clearer results, the whole world (Dec 24, 2026)

Lab only (/borderline-lab). RE-PUBLISH: NO (no rules touched, no database, no server call). The game's doc: docs/borderline.md. The owner's decisions after P2: docs/games/plan.md "BORDERLINE".
Every question, for the owner to read: docs/borderline-questions.md. Built in its own worktree.

## What was built
- **FINDING THE STATES**: 45 s; the names stand 1.1 s before the clock starts; zero places the state under a resting finger. **THE PINCH**: two fingers open the lens at 2x round their middle, it stays open, a tap places + closes, pinching in closes.
  A second finger cancels the first one's aim (P2 placed a state there). Hold-to-zoom 1.8x. "Tap a state. Hold or pinch to zoom." The Northeast box's left line is gone.
- **THE STATE RESULTS**: a placed state is pale white-violet; lime only when it is told as right (0.7 s); a miss 1.5 s with both names, then the wrong pick fades away whole.
- **NAMES ON THE GLOBE** (`names.js`): the answer's name beside its country when it would hide a third of it; up to four neighbours' names, worked out during the question. A right country reveal lasts 2.5 s.
- **THE WHOLE WORLD** (`countries.js`): 147 countries instead of twelve, five groups by difficulty, a deal with rules, the lab remembers what it has shown.
- **THE MAPS**: one file a country, 43 KB on the average (P2: about 100; the target of 70 is missed by Kazakhstan 81, Norway 75, Sweden and Ukraine 71); all of it 7.0 MB with America + the sounds. Crimea is Ukraine's, Western Sahara its own area. Outlines never cross themselves, torn coasts are calm.
- The settled switches `?wave=` + `?view=` and their code are gone (BIG, and the middle distance).

## Looked at: every country
Question, wrong reveal, capital, wrong capital for all 147 at 390 wide (`borderline-lab.mjs --sheet all`), on contact sheets. Fixed on the way: a point pushed past the end of its number range drew a spike across 26 blocks (Egypt, Chad, Zambia …) ·
Russia was wider than the page · Burundi was under 44 pt · six outlines crossed themselves (Egypt at Suez, Iran, Nigeria, Panama, Ukraine, Ivory Coast) · sixteen torn coasts calmed (Denmark, Greece, the Philippines, South Korea …) · Abu Dhabi's pin stood in the
sea · GUINEA-BISSAU covered Gambia, the wrong pick. None had to be left out for its look.

## Calls made (nothing asked)
- **South Sudan is left out** too: its approved move of the capital to Ramciel stands beside Indonesia's and Equatorial Guinea's. **Kazakhstan, Burundi, Myanmar, Tanzania, Egypt, Uganda** stay: their capitals are official and settled (Uganda's plan is not approved).
- **"Too small"** = under 10,000 km² of land, or an island under 12,000 (Jamaica and Cyprus are just under it). Lebanon, Qatar, Gambia and Montenegro are the smallest that stayed.
- **"The same name"** = exactly the same (Luxembourg, Djibouti). Guatemala City, Mexico City, Panama City, Kuwait City and Bissau stay: easy, and fair. The United States is in.
- Switzerland stays: Bern is formally only the "federal city", but nobody would argue.
- A country may be a wrong ANSWER without being in the list (Jamaica, Djibouti, Eswatini): UN members only.
- Greek, Danish, Philippine and other small islands under 19 pt are not part of the raised block; the ground under it still shows them.
- A long name (over 16 letters) stands in two lines on the globe: CENTRAL AFRICAN / REPUBLIC.
- The lab does not count a run with a `?seed=` or `?autoplay=` as seen.

## The speed
The beelink, 390 x 844 at 3x, `--cpu 4`, sound on, the real compositor, whole runs of twenty questions (`tests/integration/borderline-speed.mjs`): one all right, one all wrong — and all wrong once more after the fix round, the same numbers.
| what | fps | p50 | p95 | over 20 ms | worst frame |
| --- | --- | --- | --- | --- | --- |
| the whole run, all right | 59.8 | 16.7 | 16.8 | 0.1 % | 100 ms, once, while America is made ready behind the first question (nothing moves but the clock's bar; the same in P2) |
| the whole run, all wrong | 59.6 | 16.7 | 16.8 | 0.1 % | 634 ms, once, after some two minutes: this PC's headless Chromium stalls there on any page (the same in P2) |
| the neighbours' names coming + going (114 frames each) | 60 | 16.7 | 16.8 | 0 % | 17 ms |
| the lens, opened + closed 24 times by two fingers and by one (1,502 frames) | 59.9 | 16.7 | 16.8 | 0 % | 17 ms |

A run played by itself: 108 s all right, 145 s all wrong; a person who thinks 3 s an answer and 25 s for the states: about 2 min 40 s. It downloads 1.3 MB (P2: 1.6): 653 KB of maps, 227 KB of sounds, 170 KB of the page's own code, 197 KB of three.js,
66 KB of fonts. The heaviest five countries the deal could give: under 2 MB in all (a unit test).

## The fresh-eyes review → one fix round
A helper who had not built it looked at every country on the sheets, 45 of them at full size, and read the whole table. Fixed:
- **The wrong city had no pin** when it lay near the capital (Sydney, New York, Toronto, Entebbe …: at least eleven): its pin now steps aside, straight away from the capital's, 20 pt at most, with its name.
- **The wrong country was not shown** though it was in the picture (Czech Republic beside SLOVAKIA, Bangladesh, Sri Lanka, Lebanon …): the smallest ones count now, and a name with no place beside its country goes over it.
- **Wrong choices that were never in the picture**: about twenty changed for ones that are (Mexico: Honduras, not Argentina; Portugal: Morocco, not Greece; the Koreas: Mongolia, not Vietnam …). Ten of the 441 still are not (New Zealand has nobody near it; Madagascar, East Timor, one each for Iceland, Suriname, the United States): there the button says it alone.
- **Somalia was cut in two** by the old line of Somaliland, **Kazakhstan** had a ring in the middle (Baikonur): a country's pieces are joined into one outline.
- **Island countries** (four pieces or more: the Philippines, Denmark, Croatia, Greece …) stand less than half as tall: their walls hid each other.
- **Papua New Guinea** lost an island at the page's edge: the camera frames every piece that stands up.
- **The neighbours' names** after the choices and those next door: the nearest first, not the biggest (Montenegro had Germany and Poland).
- **MISSOURI, your pick, hid Missouri**: a wrong state's name stands under it, and a waiting name that would touch it steps back while the miss is told.
- "What's the capital of **the** Philippines?" (ten countries) · Krakow, Gdansk as Americans write them, Kragujevac for Nis · Guatemala City + Panama City no longer give themselves away as wrong answers.
Left as it is: the name LATVIA stands partly on Russia (its three neighbours are answers, it keeps off them) · Mexico City & co. are the only choice with the country's name in it: they are rated 1.

## Real vs placeholder
Real: the maps, 147 + 50 questions, the deal, the fingers, the sounds. Placeholder: the name in plain type, the end screen, the phone's own clock, no score, no daily.

## Not tested
A real iPhone (the pinch with real fingers, the speed, the notch, the sound by ear) · Safari's engine: one country opened + looked at on this PC, the new map files read back number for number as in Chrome; never timed · a screen reader. The ratings are Claude's own guess: nobody has played them.

## OPEN FOR BEN
1. Your iPhone, with sound: https://www.neonspeakeasy.com/borderline-lab?fps=1 — the pinch with two real fingers, and is 45 s right?
2. Read docs/borderline-questions.md: any country, city or rating you would change? The ratings decide who meets whom.
3. The borders are somebody's opinion in a few places (docs/borderline.md, "Lines that are a judgement call"): Kashmir, the Golan Heights, the southern Kurils … as they are?
