# BORDERLINE — MULTIPLAYER 1 OF 2: the match + solo (Dec 25, 2026)

RE-PUBLISH: YES (`database.rules.json`: the match's own two nodes and its settings row). HIDDEN: `config.js` row `playable: false, preview: true`; the daily is untouched and goes live by itself on Mon Dec 28.
The game's doc: docs/borderline.md ("A MATCH", "SOLO", "THE LAB"). The owner's decisions: docs/games/plan.md "BORDERLINE". Built in its own worktree.

## What was built
- **TWO FIXES ON THE END SCREEN** (the daily's too): a tapped country you missed is a bright 5 pt outline in the answer's colour, never filled; the missed ones' outline is 3 pt, drawn outward (2 pt on one narrower than 14 pt).
- **THE MATCH**: two to eight players, the same twenty questions at the same moment, in the server's time. The game's own stage with a third source; `stop.js`, `stage.js`, `hud.js` got optional switches only.
- **THE HEADER**: a square per player says thinking, locked in, right or missed; the small line says who is waited for.
- **THE FIVE STATES**: everyone places their own; the last one still placing gets 10 s (15 s in a match of two), and is told so.
- **THE SEAL**: what somebody picked is on no other phone before the answer, on the host's only once the question is closed.
- **SOLO** in a room of one, again and again, another look every time, "Best tonight".
- **THE LAB**: `?room=2` to `8` with pretend players, `?solo=1`.

## Calls made
- **A refresh is not going away**: somebody whose signal dropped is still waited for five seconds (`AWAY_MS`). Without it a refresh lost the question whenever all the others had answered.
- Whoever comes back to the map while the last one places becomes the last one in turn, without new seconds.
- "All in" stands on the small line in the moment before the answer.
- A missed player's square is dashed (the reviewer took it for "locked in" on the light looks), as the missed button is.
- The end says "Same score: the faster one is ahead" when a row shows a time.
- A country counts as "had" when it is asked, not when it is dealt: a match that stops early uses up only what was seen.
- The look, the ten keys and a seed are in the shared state; somebody with developer tools could work out the answers from them. The second pass's server check is where that ends.
- The room's own message when the database does not know the match yet: "BORDERLINE needs the new database rules."
- No settings in this pass (nothing was asked for).

## The review (a helper who did not build it, at real phone size)
Who has answered, who was right, what you wait for: read correctly in every look. Fixed: the four points above. Not changed: after an answer the small line gives up "What's the capital of" for "Waiting for 7", as decided; the counts "3/5" stand on full squares, as decided; the right capital's name on the map is the daily's own reveal.

## How Ben plays it on his own phone
1. Publish the new rules first (`database.rules.json`). Without them the match says "BORDERLINE needs the new database rules."
2. On the phone the radio gate knows as the owner's: open a room, let the guests join, GAMES, scroll to the bottom: BORDERLINE with TEST beside it. Alone in the room it is solo.
3. Guests see nothing of it in their own lists; they are simply taken along. Nothing counts: no levels, no streak, no board.
Without a server: `/borderline-lab?room=4` (2 to 8) and `/borderline-lab?solo=1`.

## Proof
- `tests/borderline-match.test.mjs` + `tests/borderline-screen.test.mjs`: whole matches with 2 and 8 players, a new host at every step, a leaver, a silent one, all wrong, all right, ties, the last one on the map; also on one slow core.
- `tests/integration/e2e-borderline-match.mjs`, the preview on the host's phone alone: `fast` (2 players), `full` (8 players, the host killed, refreshes, an offline player, a tie, the finish), `next` (the owner's way in, three matches, a late joiner), `solo`.
- **60 fps** with eight players at `--cpu 4`, at the phone's 3x: HOLOGRAM 59.9, SUNRISE 59.8, worst frame 50 ms.
- **The rules**: three cases in `rules.test.mjs` (own pick only, the step that is on, nobody reads another's before the question closed).
- The numbers on this PC (emulators): two players 18 ms apart at worst, 46 KB up + 68 KB down a match (all phones together); eight players 51 ms apart at worst, 119 KB up + 382 KB down. A new host is there after about 10 s.
- The smoke test and the harbor suite's `cartridge` check now name BORDERLINE as the game being built: hidden, and nobody but the owner can start it.
- `tests/fixtures/rules-live.ack.json` was written with a broken dash; it is plain UTF-8 again.
- The pictures: Downloads\NEON\borderline-shots\MP-1.

## Reds met, each with its cause
- The smoke test + the harbor's `cartridge` check counted the games being built: both now name BORDERLINE and BOT BLITZ.
- THE BOOT BYTES (31.4 KB with two new rows, 31 allowed): two history notes moved from `registry.js` + `metas.js` to docs/cartridge.md. The limit stands.
- `e2e-borderline-live.mjs`, "begun before 4 am, finished after": it read the server's number in the middle of a ten-minute jump of the clock. The same on the code before this pass. It waits for the next question on the page now; what it checks is unchanged.
- The same suite, "other questions on Wednesday": a server test before it on the same emulators had dealt days up to January, so the deck stood ahead of the test's December. In real life days only go forward. The suite clears its own two records first now. Run whole it makes 46 checks, not 48: it had only been run part by part before, and every part has the checks it had.

## A trap for the next pass
`rules.test.mjs` has port 9000 written into it: another session's run of it loads that session's rules into this one's emulator, and a new game's match then hangs at its first question. Look at the rules before and after an E2E; `node kit/swap-rules.mjs` puts them back.

## Not tested
A real iPhone, and a real room on the live site (it needs the new rules first; no rooms are opened there by a pass). The frame rate with eight real phones: measured in the lab's room with seven pretend players.

## OPEN FOR BEN
1. https://www.neonspeakeasy.com/borderline-lab?room=8 on the phone: can you tell who has answered and who was right without being told?
2. After the rules are published: a real match with friends from your phone.
