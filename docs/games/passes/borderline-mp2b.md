# BORDERLINE — MULTIPLAYER 2B: LEVELS, STREAK, LIVE IN GAMES (Dec 25 to 26, 2026)

RE-PUBLISH: NO. **LIVE for everybody in GAMES since Dec 26, 2026.** The daily goes live by itself on Mon Dec 28; of it only the end screen's count-up is new.
The game's doc: docs/borderline.md ("A MATCH", "WHAT A MATCH PAYS", "THE END SCREEN"). The owner's decisions: docs/games/plan.md "BORDERLINE". Built in its own worktree.

## What was built
- **GROUP 0, the picture that differed once**: not the game. BLACKOUT's reveal was photographed while the lab page's own warm-up timer (`.bl-warm`, real time) still ran on a busy machine; the check waits for it now. `near` 8/8 four times in a row.
- **THE SERVER JUDGES A MATCH** (`api/_lib/borderline-match.js`): deals it again, grades every player's sealed picks itself, places and ties included. `director.js` keeps each step's times (`tms`). `BORDERLINE_COUNTS` switches it off.
- **LEVELS + STREAK**: a match pays what a match of the other games pays, short rounds too, to everybody who really answered in a third of the steps. Solo and STUDY are practice and say so: "Practice · Best tonight: 15", "Practice · 33 right first time".
- **LIVE**: in everybody's GAMES list, solo and STUDY alone, a match with 2 to 8, REMATCH by the next host too, HOW TO PLAY with its own tab. No tab on THE BOARD, no records. TEST and "coming soon" are gone.
- **ADD-ON, THE ROOF BOARD**: BORDER over LINE, the O is the globe. The owner's code as he gave it: nothing had to be changed. HOLD'EM, the oldest of six, is off the board. The sign (EARTH) waits on `SIGN_HOLD` for the city chat.
- **THE DAILY'S END COUNTS UP**: boxes and number in 1.2 s, then the points and the day it is back; a tap shows all; a finished daily stands there at once.
- **THE END OF A MATCH**: the winner's row, his name and "Same score" hang on the console's crown alone; "left" only while he is really away; a solid ground on SUNRISE and ICE.
- **THE FIVE STATES**: no tag of your own; a line wherever the tags are not on their state, from their edge; never over the asked state; two rows never touch. Three times quicker to work out than before.

## Calls made
- The daily's count-up has solo's sounds (a note a row, the last one when the number stands), but not its light over the page when all were right: "nothing else in the daily moves".
- It counts only for a run whose last answer was given on this page.
- "Really answered" on the map = at least one state placed.
- If the tags cover a state's own place, the line goes to a part of it they leave free.
- `UNCOUNTED` stays in the contract as an unused tool of the console for the next game being built.
- The host's wipe between two games no longer asks for `bl` (BOT BLITZ P4E's note): that came with `bl` becoming a proof tree; a test holds it.

## The review of the server's half (a helper who did not build it)
Fixed: an honest match was refused when the host's clock ran more than 1.5 s behind and the map's clock was cut short (5 s now); a tampered host page could throw away a rival's late first answer (refused now).
Not fixed, both need a tampered host page: the database lets a host delete the seals of a RUNNING match, so he could ask its first questions again (a rules change: the next RE-PUBLISH, OPEN FOR BEN); up to a second a question of the time that breaks a tie.

## The review on the pictures (a helper who had not seen the game)
He found the game, what each end paid, and what counts. Fixed: second place's own time told, 0.4 s early, that the winner had the same score; it waits for the crown now.
Named, not built: "your pick INDIANA" can stand on a neighbouring state while the answers come one by one. The place is the daily's own code (`america.js`), so it goes with the daily's name fix on Monday.

## Budgets
BORDERLINE's own line 558 to 562 KB (the tags' places, the late crown). The boot's limits: untouched.

## Proof
- The server's judge: 10 unit tests, 10 on the emulators (2 and 8 players, a tie, a leaver, a silent one, idle phones, a tampered result, a round of ten, reported twice, the switch off).
- Real browsers on the emulators: the match `next` 20/20, `fast`, `full` with eight, `ten`, `solo`; the smoke test; harbor's cartridge, neon, trivision, trionce, billboard, room, tapfit 112/112; the end checks 31/31; the tags on 16,216 rows.
- The page slowed six times: 0 of 283 frames show the winner before the crown.
- The daily: 56/56, live 46/46, its server tests; `borderline-daily-same.mjs` against 02697174: 60 of 60 days the same, 18,484 names.
- The new unit tests on one core: 44/44.

## Not tested
A real iPhone. More than one real network. The live site itself (only the cloud's own checks).

## OPEN FOR BEN
1. With the next RE-PUBLISH: a host may no longer clear the answers of a running BORDERLINE match (a copy of OVERCLOCK's rule).
2. MULTIPLAYER 2A's two questions stay open.

## Traps
- `borderline-end-checks.mjs`: ten pages at once are slower than the winner's 2.5 s; what must happen before him runs alone.
- `phase === 'end'` comes before the number stands: a test that reads the score waits for `.is-counting` to go.
- `e2e-borderline-live.mjs` starts its own server on 5274 unless `--port` says otherwise.
- A state's outline has hundreds of corners: ask its box first (`picks.js`, `on`), or a slow phone stops for a moment when the tags come.
- The preload graph first, then the file hashes.
