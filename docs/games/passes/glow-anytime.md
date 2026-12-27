# GLOW WORDS ANY TIME — the pass log (Dec 27, overnight)

The owner's order: `docs/games/plan.md` "GLOW WORDS ANY TIME (Ben, Dec 27, overnight)". How it works: `docs/glow.md` "ANY TIME" + "THE SQUARES". **RE-PUBLISH: YES** (`rooms/$code/gwl`, the
friends' squares; without it no square shows and nothing else changes).

## What the player gets
GLOW WORDS in GAMES, any time, beside the daily: alone (80 seconds, a fresh board, your own best) or with 2 to 8 friends (three rounds, the same board for everybody at the same moment). The daily is
what it was.

## Found on the way
- **THE SNOW FREEZE** (Ben's iPhone, Dec 26, 10:34 pm): the neon sign laid its tubes anew and kept the flakes that sat on the old, bigger one; one of them melted into a place that no longer existed and
  every frame after it threw. `harbor/glasswx.js#setSign` clears `landers` + `passers` too. A unit test lets it snow on a lit sign that shrinks 15 and 30 percent: red without the fix.
- **THE SECOND ROUND's BOARD was refused** by our own server on the first test match: a transaction's first guess is empty, and the step answered that guess with "no round" for good. Asked again on the real
  value now (`api/report.js#gwStart`); a cold server at a round's start is a test.
- **A HOST BY ITS OWN SAY-SO** (every game, not new): a phone whose line had died without its knowing heard no heartbeat, claimed the room in its own copy and decided from that copy until the server
  answered. Here it told its player a round of zeros. The claim waits for the server now (`js/host.js#claimHost`); docs/data-model.md.
- **THE HOST WATCH** (`tests/integration/kit/host-watch.mjs`) passed when it had recorded no heartbeat at all, and measured a silence to the new host's first beat. No beats = red; a silence ends at the claim.

## The review (a helper with fresh eyes read the code; all six findings are fixed, each with a test but the last two)
1. A run alone opened again after its 80 seconds (the phone had thrown the page away) stood on TIME for good, its words not handed in. It goes straight to its end now. Its second half: the room's own end could be
   reported before the words had come, and was refused for good; the server says "still being sealed" now and the phone asks again.
2. A tampered host could have one match paid twice by rewriting the night's row in between. Who played is the server's own list now.
3. A phone that lost its line for a second at the bell lost the round: it closed as soon as everybody ONLINE was judged. Gone for less than 12 s counts as here.
4. A tampered host could see a board of a match beforehand by starting a run alone under the same id. The boards hang on the first GO too, the server's clock.
5. The moment words are written decides whether they were in time, not the moment the call began.
6. A square stayed dark for the match when its first count came a moment before the round had been told to everybody.

## Decided here (each follows something already established)
- The standings card is headed with the round just played (ROUND 1 OF 3), the 3-2-1 after it with the round to come.
- A match has no HOLD (the other games' matches have none). Fewer than 3 good words over the whole match = played, not paid, like the short solo run.
- Words that arrive after a round was closed are kept apart: they count nowhere, and the card says YOUR WORDS CAME TOO LATE.
- No board from the server for 45 seconds: the match ends with the rounds it has; before the first round everybody goes back to the room.
- The room chat is locked for the players until the podium (a word typed there would be a word given away). The late joiner may write.
- The three boards of a match are sorted by how many points they hold.
- A player whose line is dead for 8 seconds: his square is struck through, his place in the match stays.
- One change in the daily's own parts: the machine's bottom line makes a text fit by itself and knows the comma. No text of the daily is long enough to be touched by it.
- The roof opens on GLOW WORDS on its first day (two new signs on the same day: the first row of `config.js` stands first).

## The tests
| what | where | checks |
| --- | --- | --- |
| the rules, whole matches with bots (2 to 8, leavers, a new host), the server's steps | `tests/glowany.test.mjs` | 20 |
| the server on the emulators: forged words, too early, late, twice, a cold server, a host who rewrites the night | `tests/integration/glowany-server.test.mjs` | 13 |
| the rule of `gwl` | `tests/integration/rules.test.mjs` | 4 of its cases |
| in the browser (`e2e-glowany.mjs`, by part): solo 20 · quiet 7 · room 11 · match 26 · line 13 · slow 6 · eight 9 · squares 12 · old (a whole match on the rules that are live today) 8 | `ONLY=<part>` | 112 |
| the snow on a lit sign that shrinks | `tests/snow-freeze.test.mjs` | red without the fix |
| the host watch | `tests/host-watch.test.mjs` | 6 |

**Reds on the way and their causes** (nothing was re-run to make it green):
- `e2e-glowany` match, once: the test waited to SEE the room's screen of a player who joins in the middle of a round; he was in and watching already. The harness takes the game itself for "in the room" too.
- `e2e-glowany` slow, once: it judged the phone's speed while two other suites had the PC (18 s; 3.8 s alone). It asks now for half a round at most.
- `glowany-server` THE HOLD, once: it searched the whole database for a held list and found another suite's. It compares before and after now.
- `safari-floor`: its reader did not understand an `export` in the middle of a line of `podium.js`. The line is two lines now.
- `e2e-ccsolo`: its list check wanted COAST CLEAR right under the NEW games. GLOW WORDS is held one day longer and stands above it now (the owner's order); the check knows the rule. Its other red was a test
  switch another suite had left in the database.
- `e2e-harbor`, two checks: the room's list has nine games now, and the roof's face `glow` is called `glowany`. 296 checks on the mini PC, 294 green at first, both groups whole and green after.
- `e2e-play-bounce` quick, once: the test's own second tap came 567 ms after the leave (it asks for 500) on a crowded PC; the game was right. The leave and the tap run on the page's own clock now.
  On the way: ten tries open 20 rooms, all that one phone may open in ten minutes, so more tries than ten are red by themselves.
- `e2e-presence`, once: my own copy of the tests pointed at a database that was not running. With the right one it is green.

**Not tested**: a real iPhone (the feel of the swipe in a match, the sounds with eight phones in one room).
