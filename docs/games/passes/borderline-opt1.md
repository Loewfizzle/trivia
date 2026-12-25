# BORDERLINE — OPTIONS 1 OF 3: pick what you play (Dec 25, 2026)

RE-PUBLISH: NO. HIDDEN: solo + the match stay behind the owner's phone and /borderline-lab. THE DAILY (live by itself from Mon Dec 28) is the same: only the colour of a placed state on two looks changed, for everybody.
The game's doc: docs/borderline.md ("WHAT YOU PLAY", "A CONTINENT ON THE GLOBE", "SOLO", "A MATCH", "THE LAB"). The owner's decisions: docs/games/plan.md "BORDERLINE". Built in its own worktree.

## What was built
- **PLACED STATES** on SUNRISE (#84509a, violet, white letters) and ICE (#4f97dc, a strong blue, dark letters): a placed state looks chosen, not switched off. The other four looks are the same.
- **THE LIST**, one for solo and a match: THE FULL GAME (20 questions) · THE WHOLE WORLD 147 · AFRICA 44 · ASIA + OCEANIA 42 · EUROPE 37 · THE AMERICAS 24 (each 5 countries + their capitals = 10 questions).
- **NO REPEATS** per continent, in the room and on the phone: every country comes once before one comes twice.
- **SOLO's START SCREEN**: title, globe, START, BACK, "AFRICA · Change ›"; the list takes the place of title and globe. PLAY AGAIN = the same choice, BACK = this screen with the list open. A best for each choice. The phone keeps the choice.
- **A MATCH**: the host picks in the room's sheet, all six rows on the page at 375 x 667; every phone reads the choice under TONIGHT's sign and on the match's first screen; the next match keeps it.
- **THE GLOBE**: one big spin into the whole continent; for the next four it eases out, only the continent's countries light, the light lands, it zooms in. Asia + Oceania drifts toward the next one. Europe never moves for Russia.

## Calls made
- A continent's first rounds pick loosely among its five levels (`choices.js#LOOSE`): strictly by the rule every room would have opened with the same five countries.
- The host's choice stands under TONIGHT's sign in the city too (`tell` in the game's OPTIONS row), so a guest reads it before the match and not only on its first screen.
- BACK stands to the right of START, narrower and hollow.
- The match's opening globe faces its continent, its countries faintly lit, as solo's does.
- A continent's lights are held to stricter limits than the whole globe's: the globe fills the page, so the limit counts the page too (a twentieth of it).
- The Americas and Africa move the globe a little for a country at their rim (Canada, Argentina, Madagascar); the brief asked for it for Asia only. Without it Canada landed under the header.
- The ring also stands round a long thin country (Panama, Cuba, North Korea, Bangladesh), not only round one under 24 pt.
- The room's sheet says "The same questions for everyone" instead of the number 20.

## The review (a helper who did not build it, at real phone size, neutral file names)
What are you about to play, how do you change it, which part of the world, where did the light land: all answered right, nobody would be stuck. Fixed: Panama under its own glow (the ring). Not the game's: a grey shade in one ICE picture was the picture taken in the middle of the page's own half-second fade; those pictures were taken again. Not changed, as decided: the left-out countries stay unlit on the opening globe (the list says why), THE FULL GAME counts questions while the others count countries, the storm's colours mean nothing.

## Proof
- `tests/borderline-choices.test.mjs`: every country in exactly one continent; 200 laps of each (always five, no clash, never the same country two rounds running, all seen within 10 rounds, the Americas 7); whole matches of every choice with 2 and 8 players, a change of host, a leaver, three matches in one room with a changed choice.
- **THE DAILY DID NOT MOVE**: sixty playing days dealt by the code before this pass (5a427dd2) and by this one, with the same test secret, compared byte for byte by a script (questions, order, answers; `LONG`, `EACH`, `CLOCK`, `STEPS` and the other numbers of `stop.js`): the same. Its own three suites are green.
- `tests/borderline-continent.test.mjs`: the views on four phone sizes, the way out and in, the times, the lights and their limits, the ring.
- The lab's checks: `borderline-lab.mjs --only checks` (every part; new: `what`, `land`).
- `e2e-borderline-match.mjs`: `fast`, `next`, `solo`, and new `ten` (the sheet, the choice on both phones, ten questions, the room's memory).
- 60 fps for a continent's round at `--cpu 4`, 3x: HOLOGRAM 59.7, SUNRISE 59.7; the hops themselves 59.9, no frame over 17 ms.
- The lights with the continent on the whole page, three looks, two seeds: at most 28 % of the land in view and 7.6 % of the page.
- The pictures: Downloads\NEON\borderline-shots\OPT-1.

## Not tested
A real iPhone, and a real room on the live site (no rooms are opened there by a pass).

## OPEN FOR BEN
1. https://www.neonspeakeasy.com/borderline-lab?solo=1&what=africa on the phone: is the way out and in between two countries the right speed?
2. THE AMERICAS has only 24 countries: after five rounds you have seen them all. Fine, or should the left-out ones come in there?
