# BORDERLINE — OPTIONS 2 OF 3: STUDY, the map fills in (Dec 25, 2026)

RE-PUBLISH: NO. HIDDEN: solo + the match stay behind the owner's phone and /borderline-lab. THE DAILY (live by itself from Mon Dec 28) is the same, to the number.
The game's doc: docs/borderline.md ("STUDY", "A CONTINENT ON THE GLOBE", "SOLO", "THE LAB"). The owner's decisions: docs/games/plan.md "BORDERLINE". Built in its own worktree.

## What was built
- **STUDY** (solo, the four continents): every country and its capital until all are known, no clock; a miss comes back about five places later; only the capital missed = only the capital comes back; quit any time, the place is kept on the phone.
- **THE MAP FILLS IN**: a won country stays lit, an owed one wears an outline, a left-out one is a gap in the map. Every fifth place the whole continent, the won countries wearing their names. Short ways between two countries, just far enough out that both are on the page.
- **THE SCREENS**: the list's switch "5 AT A TIME | STUDY ALL 44", START / GO ON / START OVER, "17 of 44" in the header, "Start over" asks once more, the finish: a wave of light, "44 of 44", "31 right first time", a tapped country says its name and capital.
- **SOLO**: a tap once the light has landed goes straight to the question (380 ms).
- **A BIG COUNTRY LANDS SOFTER** in a continent's rounds: 55 % bright, its ring at half, over 300 ms.
- **THE SQUARES ON SUNRISE AND ICE**: a thinking one is light with dark letters.

## Calls made
- "More than a twentieth of the page" is Russia, Canada and the United States, not Russia alone.
- The names on the whole continent wear the map labels' narrow letters (Saira Condensed, in small letters): twice as many fit as in the page's wide ones (Africa 16, Europe 9 or 10, the Americas 6, Asia 5 at 402 x 700).
- White or nearly black letters on a won country, whichever reads better in that look; never under 4.5 : 1.
- A tap on a reveal before the next map is here is remembered: the run goes on by itself once it is.
- Leaving by the menu asks nothing in a solo visit. In a room with a code (others may come) the room's own question stays.
- "Start over" is not in the list once a continent is finished: START OVER is the big button then.
- The first place of a sitting says the continent's name under the globe, not "Country 1 of 5".
- THE PER-GAME BUDGET, raised by name: BORDERLINE 55 → 58 modules, 500 → 530 KB of raw source (`study.js`, `study-map.js`, `study-show.js`, `study-page.js` are new). The boot's limits stand.

## The review (a helper who did not build it, at real phone size, neutral file names)
Which are done, how many are left, was the answer right, what do you do next: answered right in all six looks. FIXED: a country still to come looked the same as one of another continent (Turkey beside Europe), so in STUDY the rest of the world now steps back toward the sea's colour.
Not changed, as decided: the outline for a missed one is not explained in words; a left-out country looks like sea; the finish does not list what was missed at first; "Tap to go on" is small. Not this pass's: the big FINLAND label can stand over Norway when Sweden was picked (the reveal's own rule, the daily's too).

## Proof
- `tests/borderline-study.test.mjs`: 200 runs a continent by players who know 0, 45, 80 and 100 %, stopped and taken up at every step. `tests/borderline-study-map.test.mjs`: every country of the map is in the game or in exactly one list; the ways on three phone sizes; the letters' contrast in all looks; every name whole on its own land. Both also on this PC held to one core.
- `borderline-lab.mjs --only checks --part study`: a whole Africa by a player who misses a third, left and taken up twice (once by a refresh); memory after 5, 20 and 44 places the same: 13 buffers, 16 to 19 textures; taps at any moment; reduced motion; the list, START, the finish; a map that does not come.
- `e2e-borderline-match.mjs --only=solo` (13, three new): STUDY in a real room, a refresh, out by the menu without a question.
- 60 fps at `--cpu 4`, 3x, half of Africa lit: HOLOGRAM 59.8, SUNRISE 59.7; the ways and the held continent with its names 59.5 to 59.9; the finish 59.9 (`borderline-study-speed.mjs`, new).
- **THE DAILY DID NOT MOVE**: sixty playing days dealt AND played through (every step's time) by the code before this pass (bc7afb7e) and by this one: byte for byte the same. No file under `api/`, no `daily-run.js`, `countries.js`, `questions.js` changed.
- Last, each alone, the emulator's rules the same before and after every one: the match's fast 13, next 10, ten 8, solo 13; `e2e-borderline-daily` 53, `e2e-borderline-live` 46, `daily-borderline.test` 8; the smoke test 46. The lab's checks 210. The unit suite 4,618. No red.
- The pictures: Downloads\NEON\borderline-shots\OPT-2.

## Reds met, each with its cause
- `e2e-borderline-match.mjs` `solo`, "its end": the finish's page stood hidden in every solo page, so the end's buttons were four instead of two. It is put on the page only at the finish now.
- "NO STRAY COLOURS": the letters' two colours stood in `study-map.js`. They are in `look.js` now.
- `borderline-lab.mjs` `what`: it expected a continent to close the list; the brief changed that. The check reads the new rule.

## A trap for the next pass
Everything of STUDY in the stage hangs on `SY()`; whatever multiplayer changes there must still work with no `o.study`. A study's run grows while it is played: never read `run.stops.length` as "how many places there are".

## Not tested
A real iPhone, and a real room on the live site (no rooms are opened there by a pass).

## OPEN FOR BEN
1. On the phone, with sound: https://www.neonspeakeasy.com/borderline-lab?solo=1&what=africa&study=1&won=0.4 : is the way from one country to the next the right speed, and are the filled countries easy to tell apart?
2. The outline round a missed country is not explained anywhere. Clear enough once you have missed one, or should the first miss say it in a line?
