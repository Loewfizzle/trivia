# BORDERLINE — FIX 1: the Northeast fills the map + four small fixes (Dec 24, 2026)

RE-PUBLISH: NO (no rules touched). HIDDEN: /borderline-lab only; the daily's row stays off.
The game's doc: docs/borderline.md ("PLAYING AMERICA", "ONE RUN", "THE DAILY"). The owner's decisions: docs/games/plan.md "BORDERLINE". Built in its own worktree.

## What was built
- **THE NORTHEAST FILLS THE MAP**: the four plates and their lines are gone. The box holds the map and one mark that says it opens. A tap, a hold or a pinch on it, or a tap on one of its eight states on the big map, and it grows in 0.25 s over the whole room from the header to the panel. A finger aims, slides and places in it as on the big map; the placed state stands 0.4 s with its name, then the box goes by itself.
- **10 SECONDS FOR A COUNTRY**, 8 for a capital, 45 for the five states: one rule (`stop.js#limitOf`) for the lab, the daily's page and the server. A missed country counts ten seconds.
- **THE CAPITAL'S LABEL** in BLACKOUT: one plate round "capital" and the city, above and below the pin, short and long names.
- **THE LEFTOVER NAMES** are off the page outside their own reveal (they stood there at a hair's opacity, and an iPhone shows that).
- **A STATE RESTS SEVEN GAMES** (it was ten: with fifty states and five a game that meant the same five always came together).

## The sizes (402 x 700, the owner's iPhone in Safari)
| | before, in the box | now, open | asked for |
| --- | --- | --- | --- |
| Connecticut | 32 x 24 | 73 x 54 | 72 x 52 |
| Rhode Island | 12 x 16 | 28 x 37 | 28 x 35 |
| Delaware | 13 x 32 | 29 x 74 | 29 x 73 |

## The hit rate in the open box
How many of 100 taps mean the state, 360 taps a degree apart, 12 and 16 pt off its name's place, then 12 and 16 pt off the middle of its land (tests/borderline-america.test.mjs prints it for every phone).
| | 402 x 700 | 390 x 844 | 375 x 667 |
| --- | --- | --- | --- |
| Rhode Island | 100 100 / 100 100 | 100 100 / 100 100 | 100 100 / 100 100 |
| Delaware | 100 100 / 100 100 | 100 100 / 100 100 | 100 100 / 100 100 |
| Connecticut | 100 100 / 100 100 | 100 100 / 100 100 | 100 100 / 100 100 |
| Maryland | 100 100 / 100 100 | 100 100 / 100 100 | 100 100 / 100 100 |
| Vermont | 100 100 / 100 100 | 100 100 / 100 100 | 100 100 / 100 100 |
| New Hampshire | 100 100 / 100 100 | 100 100 / 100 100 | 100 100 / 100 100 |
| New Jersey | 100 100 / 97 87 | 100 100 / 97 86 | 100 100 / 95 84 |
| Massachusetts | 100 100 / 62 61 | 100 100 / 61 61 | 100 96 / 60 60 |

Massachusetts' second pair is low because of its shape: Cape Cod pulls the middle of its land to about 10 pt above Rhode Island, so a tap 12 pt lower lies on the strip Rhode Island reaches into. From where its name stands it is found every time.

## The review (a helper who had not built it, a 402 x 700 phone, three looks)
"Did you know what to tap, and did anything get in your way?" Yes for all three states; each was hit the first time. In the way: the first tap only opens the box, which one learns once. The right answers read at real size in all three looks, **the wrong ones in none**. The fix round:
- **A miss in the Northeast is told in the open box** (the way out Ben's prompt named), both names beside their own shape, never on it. The box stays small for a right one.
- The pick's dashes keep their length in the open box (they had grown with the map: Rhode Island got three of them) and are a little bolder there.
- The shade under the question lay on the lower half of the box: a solid Delaware looked half right. It ends under the box now.
- BLACKOUT: two told names' plates never lie on one another (KANSAS cut the end of COLORADO).
Not changed: a miss is still told for 1.5 s (the reviewer found it brief), and Washington's name still lies on its state.

## Proof
- Unit: tests/borderline*.test.mjs, 95 of 95; the new ones also with the machine held to one core. The deck over 400 days: a state is back after 7 games at the earliest, all fifty come up, no five keep coming back as the same five.
- The lab: every part of `--only checks` in six looks; new parts `box`, `miss` (eleven mix-ups of neighbours), `near`, `plates`.
- `near`: with and without the layer of the neighbours' names the page is the same, pixel for pixel, in all six looks, on a country's question, a capital's, the states and the end.
- The emulators: e2e-borderline-daily.mjs, all its parts (47 checks: a whole run, a refresh with the box open, a second device); daily-borderline.test.mjs 8 of 8.
- Speed, CPU slowed 4 x, HOLOGRAM + SUNRISE: the box opening and closing 59.9 fps, worst frame 17 ms; a miss told in the open box, worst 17 ms; the neighbours' names coming and going, worst 17 ms.
- A real red found on the way: `table.js` had an `export` in the middle of a line, which tests/safari-floor.test.mjs cannot read. Each stands on its own line now.
- The browser test after the server test on the same emulators finds no set: the page's server still has the day in its memory. Start both fresh.

## Not tested
A real iPhone (two real fingers, the leftover names on its own screen).

## OPEN FOR BEN
1. On your iPhone, with sound: https://www.neonspeakeasy.com/borderline-lab?part=america&state=connecticut — pick Connecticut, Rhode Island and Delaware. Then get one wrong on purpose: is the answer clear now?
2. A miss is shown for 1.5 s. The reviewer wanted longer. Keep it, or 2 s?
