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
