# BORDERLINE — P4: the title, a clear miss, seven looks, THE CASINO SPIN (Dec 24, 2026)

Lab only (/borderline-lab). RE-PUBLISH: NO (no rules touched, no database, no server call). The game's doc: docs/borderline.md. The owner's decisions after P3, and his add-on during this pass: docs/games/plan.md "BORDERLINE".
Built in its own worktree. Rules, questions and clocks are P3's.

## What was built
- **THE TITLE** (`title.js`): the owner's outlines, BORDER over LINE, split by the border of France and Spain. The seam draws itself, each letter lights as it passes, one pulse; START parts the halves in 0.3 s and works from the first moment. The globe stands lower; the LAB button moved to the top right on this screen.
- **A CLEAR MISS**: the wrong pick flashes once; from 0.4 s the right country, city or state stands filled in the answer colour with its name, the wrong pick is a dashed outline, "your pick" and its name. When all five states are told, the missed ones settle to a strong bright outline.
- **THE NAMES**: on the country only if they hide at most 15 % of it, else wholly beside, above or under it. By script, all 147, right and three wrong picks each: at 390 x 844 ten names stand on their country and 137 beside it, at 375 x 667 nine and 138; none touches another, none is left over, none is under 28 pt. FRANCE and ARMENIA stand clear.
- **ONE PLACE FOR THE COLOURS** (`look.js`): the picture, the shaders, the page, the panel, the title, the stars, America. HOLOGRAM compared picture by picture with P3's: the question, the wave, the capital, America and the end differ at the LAB button only.
- **SIX NEW LOOKS**: DEEP SEA, AURORA, CANDY, BLACKOUT, SUNRISE, ICE: each its own colours, its own land surface, its own sky. No download, no new shader for any of them. `lookOfDay(day)` waits for the daily.
- **THE CASINO SPIN** (the owner's add-on, `casino.js`): about 20 countries lit at once in the look's own colours, then fewer and fewer, 6 / 4 / 5 single jumps near the real one, a beat of doubt, and it lands with the lock and a ring of light. 3.5 / 1.9 / 2.8 s. The light between the five states hops the same way (8 lights, then 5; 0.3 s longer).
- **THE LAB**: `?look=`, a LOOK row, a left / right switch on the opening screen; AGAIN goes on to the next look unless one was chosen.

## Calls made (nothing asked)
- **BLACKOUT's borders are pale grey, not white**: against white ones the white answer did not jump out. Its answer is told by being full, black text on it.
- **SUNRISE's and ICE's wave** is a ring of orange / blue ink, and each side keeps its own colour for the missed states: light does not show on paper.
- **The globe turns about once at most** in the first and the last spin (P3: two turns and more), or nobody would see a country flash; a flick still sets its way.
- **The lock sounds twice a stop**: as the spin lands and, as before, when the country stands.
- **The landed country stays lit for a third of a second and breathes once** (P3: twice), or it dimmed in the very moment of the landing.
- **Close to the last stop** (the first 0.4 s of a middle spin) only as many countries flash as the page shows.
- **The jumps go to countries big enough to see** (14 square degrees, about Greece), at least half of them no answer at all.
- **The order of the days**: neighbours as unlike as they can be, all seven in seven days, also for a game that comes every other day.

## The speed
The beelink, 390 x 844 at 3x, `--cpu 4`, sound on, the real compositor, whole runs of twenty questions, all right:
| look | the whole run | the first spin | the other spins | over 20 ms | worst frame |
| --- | --- | --- | --- | --- | --- |
| HOLOGRAM | 59.8 fps, p95 16.8 | 59.9, worst 17 ms | 59.9, worst 17 ms | 0.1 % | 117 ms, once |
| AURORA | 59.8 fps, p95 16.8 | 59.9, worst 17 ms | 59.9, worst 17 ms | 0.1 % | 100 ms, once |
| SUNRISE | 59.8 fps, p95 16.8 | 59.9, worst 17 ms | 59.9, worst 17 ms | 0.1 % | 100 ms, once |

The one long frame is P3's: America is made ready behind the first question, where nothing moves but the clock's bar. Fourteen changes of the look on the turning globe: p95 16.8 ms, worst 17 to 34 ms (one frame).
A run played by itself: 113 s (P3: 108). 1.33 MB in all (P3: 1.3); the page's own code 191 KB (170).

## The fresh-eyes review → one fix round
A helper who had not built it looked at every sheet. Its order: ICE, CANDY, HOLOGRAM, AURORA, BLACKOUT, SUNRISE, DEEP SEA. "Too much alike": DEEP SEA and CANDY's capital half (both teal + yellow). It would drop DEEP SEA. Fixed:
- **The landing was no brighter than a jump**: the country now lands at full strength with a thicker ring while the rest of the globe dims for half a second.
- **The storm was thin over the ocean**: lights that had turned out of sight still counted. They hardly do now; bigger countries come up more often; the flash colours of DEEP SEA, AURORA + SUNRISE stand farther from their land.
- **A missed capital**: the right city's point is bigger, its glow stronger, its name farther from it.
- **BLACKOUT's name plates** melted into the white states: a black edge round them; none on a missed capital, whose country is hollow.
- **The answers not chosen** were too pale after a reply: 62 % instead of 45 %, in every look.

Left as it is, and why: the missed states settle to an outline (the owner's words; the helper wanted them filled) · HOLOGRAM's gold half ("nearest to lava") is the look the owner approved · the clock's number + bar stay in the answer colour, as in his approved pictures (OPEN FOR BEN) · the names RHODE ISLAND + KANSAS touch a line or a border: P3's places.

## Real vs placeholder
Real: the title, the looks, the spin, the miss, the names. Placeholder: the end screen, the phone's own clock, no score, no daily; `lookOfDay` is used by a test only.

## Not tested
A real iPhone (the colours on its screen, the speed, the notch, the spin with sound) · Safari's engine: nothing of P4 was opened in it · the spin's safety is by the numbers (no country twice within 0.72 s, a third of the land at most), not by a flash-testing tool · a screen reader · the contrast is computed from the look's own colours, not measured on the picture.

## The pictures
`Downloads\NEON\borderline-shots\P4`: `all-seven.png`, `look-<id>.png` (sixteen moments each), `spin\`, `names-moved.png` + `names\`, `title-390.png`, `title-375.png`, `wrong-country.png`, `wrong-capital.png`, `wrong-state.png`.
