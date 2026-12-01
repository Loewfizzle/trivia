# HOLD'EM HE11 — THE FIX PASS (Dec 1, 2026 — the first real match's notes + a red check)

The owner's decisions: `docs/games/plan.md` "HOLD'EM — HE11, THE FIX PASS". The rules as they stand now: `docs/holdem.md` "HE11 — THE FIX PASS".
**RE-PUBLISH: NO** (no rules, no `/api`, no database change; no City 2.0 file).

## GROUP 0 — THE RED CHECK (`e2e-rematch` stopped at HOLD'EM): TWO causes, both from THE BEFORE-LAUNCH PASS (Nov 22), each bisected (the parent green, the commit red)
| symptom | the commit | the cause | the fix |
| --- | --- | --- | --- |
| "back in the room" (HOLD'EM alone, 2 + 4 phones) | **22aeb54f** | THE TEST: after the rematch it wrote `final` over a LIVE dealer table and moved the room on — the attack THE TABLE IS NEVER TAKEN AWAY closes; the phones stayed seated, as they must | the test ends the rematch's table the real way (END GAME → the podium), then walks back |
| "the match on screen" (after OVERCLOCK) | **fec12559** | THE CODE: `host.js#backToLobby` waits up to 6 s for the report, then wiped whatever match the room held: two walks back at once (OVERCLOCK's own end + the host's ROOM) with a start in between wiped the new match | THE LATE WALK BACK: it takes back only the match it was asked on |

NOT the cause: a SHORT HOLD'EM end. A host ending a match early lands every phone on the end screen with REMATCH working, before and after.

## GROUP 1 — THE BOARD's CARDS · THE DIM · THE CLUB
The classic pips + the court figures at board size with a jumbo index (cap 18 of 98, was 17; its ink spread so it stays bold); every pip whole and off the index, measured for every card.
A dimmed card is solid (a 30 % shade on its face); the card backs of a folded seat too. Clubs `#0a5a2c` (≥ 7 : 1 on the paper), the court sprite re-baked with it.

## GROUP 2 — ONE EXIT BUTTON (64 × 36 under the ☰, a 44 pt tap area; every state, every phone)
| who | CASH | TOURNAMENT |
| --- | --- | --- |
| a player with a seat | LEAVE TABLE (a confirm) · LEAVE AFTER THIS HAND · LEAVING AFTER HAND CANCEL | LEAVE TABLE (a confirm → the room; the seat plays on its clock — the dealer has no tournament leave) |
| busted / watching | hidden | hidden |
| the host with a seat | the card: LEAVE … · END SESSION FOR EVERYONE | the card: LEAVE TABLE · END GAME FOR EVERYONE |
| the host, no seat | END SESSION alone | END GAME alone |

The host who leaves hands the room to an online player still seated (nobody = the host stays host). A refresh / lock mid-choice = the table again.

## GROUP 3 — NO PILLS: what changed
The seat's hand tag (PAIR · STRAIGHT · HIGH CARD) + FOLD · ALL IN · OUT · AWAY · SAT OUT · LEFT → a text line with a dark halo (ALL IN in red, a win in gold) · the winner's "+20" → gold text ·
the bet amounts → text · POT n + the SIDE line → a band that fades out at both ends · the winning hand (PAIR OF TENS · SPLIT POT) → gold foil over its hairline · POT · 620 → ZACK → the
fading band · your hand's name when you win + sideways → gold text · ALL IN / OUT · 5TH on your plate → text · the status line (… IS THINKING, NEXT HAND) → the band · BLINDS UP → the
band · SPECTATING → the band. Left: the buttons, the name plates and the end screen's two award boxes (boxes, not capsules) + the house's own tubes on the sheets.

## GROUP 4 — THE LOOK
390 × 844, 375 × 667, 430 wide checks in the layout tests, 667 × 375, 844 × 390, 1440 × 900, three skins. Found + fixed in the refine round: the SE's tag 1 px tall, the sideways award line
cut, the "+n" hidden under the top seat's tag, the D button behind the exit (SE sideways, 8 players). Shots: `Downloads\NEON\he11`.

## CALLS I MADE (yours to overrule)
1. In a TOURNAMENT, LEAVE TABLE = ☰'s QUIT TO THE ROOM (the seat checks / folds on its clock): the dealer lets nobody out of a tournament, and the leave rules stay.
2. The queued button reads LEAVING · AFTER HAND · CANCEL (64 pt has no room for a fourth line); a screen reader gets the same words.
3. The host passes when the host has really LEFT (a queued leave: at the hand's end, so CANCEL keeps the room).
4. The SE on its side with 3 players: the table is 382 pt wide, a little narrower than before, so the seat clears the button.
5. `e2e-holdem`'s NO SIGNAL check read the console's banner at 0.7 s; it waits 1.5 s since CITY D (3b5cc8d3): read after the grace.

## OPEN FOR BEN
Nothing new. YOUR iPHONE: the board at arm's length, a showdown, the exit button as the host.

## TESTS — the final run
Local, the Beelink, this pass's own emulators + `serve.mjs --emu`: unit 3,093 / 3,093 (new: `tests/holdem-he11b.test.mjs`) · `e2e-holdem` FULL 59 / 59 + FAST 24 / 24 · `e2e-rematch` 34 / 34
(2 phones) + 38 / 38 (4), PRISM · OVERCLOCK · HOLD'EM · JAYWALK · smoke 27 / 27 · `wk-holdem-slider` 26 / 26 · HOLD'EM's dealer (emulators) 21 / 21 · `e2e-endboard` 325 / 325.
