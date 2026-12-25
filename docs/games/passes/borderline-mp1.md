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
