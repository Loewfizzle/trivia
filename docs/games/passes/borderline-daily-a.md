# BORDERLINE — DAILY A: the server (hidden) + a louder spin (Dec 24, 2026)

RE-PUBLISH: NO (no rules touched: every new node is the server's own). HIDDEN: the daily's row is off, nothing of it answers on the live site; /borderline-lab shows the spin and the six looks.
The game's doc: docs/borderline.md ("THE DAILY", "THE CASINO SPIN"). The owner's decisions: docs/games/plan.md "BORDERLINE". Built in its own worktree.

## What was built
- **THE SPIN, LOUDER**: never fewer than 12 countries clearly lit, 20 to 21 in the middle, small ones too; a glow and a pop on each; the globe swings over the continents and rushes past the Pacific; the slam is the brightest moment.
- **SIX LOOKS**: DEEP SEA is gone; BLACKOUT's globe on the opener is a little brighter; the look of a day counts BORDERLINE's own playing days and reads the dailies' day key.
- **THE DAY'S QUESTIONS** (`api/_lib/borderline-deck.js`): from THE DAILY SECRET through THE PASSWORD's keyed stream, a deck of its own under `dsched`.
- **THE RUN** (`api/_lib/borderline-run.js`, `borderline-daily.js`; the phone: `steps.js`, `daily-run.js`): sixteen steps, one at a time.
- **ONE ROW** in the daily module, off: its points, its week measure, its ticket colour, its line ("15 OF 20"), its row on /admin's HELD LIST.

## The spin's table
Counted on the picture itself every 100 ms (`tests/integration/borderline-spin.mjs`): countries clearly lit in the storm, least / middle / most, then the most land lit at once. Moments under 12: none. (P4: least 0 to 1, middle 3 to 15.)
SPINTABLE

## How a run travels
1. START: the server hands out the first country alone: its map file and four names.
2. The question stands on the screen: the phone says so, the server stamps it.
3. A tap: the server stamps it, says right or wrong and what was right, and hands out the next step.
4. After a refresh, a locked phone or on another device START gives everything told so far and the open step; the clock went on.
5. FINISH: the server counts the score and the time from its own record.

## Calls made (nothing asked)
- **The phone's own time is not read at all**: the server's two stamps decide (docs/borderline.md "THE TWO STAMPS"). A phone that says "it is on the screen" late pays what is over the show's length + 2 s.
- **A run left unfinished has no score**, as in THE PASSWORD and COAST CLEAR.
- **The end card is the lab's**, with BACK TO THE DAILIES: DAILY B draws the real one.
- **A reveal never names a country still to come**: a reveal shows neighbours' names beyond those that touch, so the names it can show were read from the real page (`borderline-near.js`) and the deal obeys them.
- **After a flick** the first spin may take 0.42 s to get past the open sea (0.33 s without one).
- **The first map the page warms up with is New Zealand's** (the lightest, 16 KB), never the day's.
- **The single jumps use two of the look's three colours**, the two farthest from the answer's.

## Two fresh-eyes reviews in one → one fix round
A helper who had not built it. **"Does it feel like a casino?"** Yes: dense, three colours, a long last doubt, a slam that dims the globe; BLACKOUT is the best. Fixed: AURORA's green sank into green land (now yellow-green) · a last doubt in orange stood too close to a yellow slam in CANDY and sank into SUNRISE's peach (the jumps' two colours) · a waiting answer was marked by a thin border only (now filled).
**"How would you cheat?"** No ordinary phone gains anything. Fixed: a broken first call left a record that would have refused the player's own START for that day · a room's pause begun before the question was shown gave free time with it (that question now counts its whole clock).
Known and left, only with a changed app or a script: up to 2 s a question can be hidden from the tie time (the network's allowance) · holding a question back for up to 30 s, or answering up to 10 s after zero, still counts as right, at the full 8 s on the clock · a brand-new account sees the answers as it plays (below).

## What DAILY B inherits
- **The pair** (`js/core/alt-pairs.js`): games borderline + freefall, from `d20261230`, first borderline: the same day as the row's `liveFrom`; then the row goes on. If B is late: the next COAST CLEAR day. `lookOfDay` needs nothing.
- **The week's help line** (`js/daily/week-text.js`), **the ticket's art** (`js/daily/ticket-art.js` TICKET_ART: a star stands there now), **share** (`cart.share` gives { right, of, rows }; `js/daily/share.js` knows the measure 'right'; its card is missing).
- **The real end screen**: `ended` already answers everything it needs (`borderline-daily.js#endOf`: the four rows, every question with what was right and what was picked). `js/daily/end-sheet.js` has no BORDERLINE branch yet.
- **The points** are an estimate: check them against real runs after two weeks; a change only from a Monday.

## Tests
TESTS

## Not tested
A real iPhone · Safari's engine · the live site's own database · a real room taking a player out of a real run in two browsers (the server's side is tested) · the spin's safety is by the numbers, not by a flash-testing tool.

## The pictures
`Downloads\NEON\borderline-shots\DAILY-A`: `spin-<look>.png` (every 100 ms: the first spin, a middle one, the last), `waiting.png`, `coming-back.png`, `e2e\` (every step of the browser runs).
