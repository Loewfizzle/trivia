# BORDERLINE — MULTIPLAYER 2A: FRIENDS' PICKS, THE SCOREBOARD, SMALL FIXES (Dec 25, 2026)

RE-PUBLISH: NO. HIDDEN with the match and solo (the owner's phone + /borderline-lab). The daily is the same, to the pixel of every name; it goes live by itself on Mon Dec 28.
The game's doc: docs/borderline.md ("A MATCH", "THE END SCREEN", "STUDY", "THE LAB"). The owner's decisions: docs/games/plan.md "BORDERLINE". Built in its own worktree.

## What was built
- **SMALL FIXES**: a name never lies across a country that was offered (FINLAND on Sweden: 21 of 441 reveals before, 0 now); STUDY's finish has BACK as its bright button and START OVER asks once more; the won countries are brighter on HOLOGRAM, CANDY and AURORA; in a capital question the neighbours step back; "17 of 44 known"; the first miss says what the outline means, once; THE AMERICAS open with another country each time.
- **FRIENDS' PICKS**: 400 ms after the answer everybody's tag stands on the button they picked, names up to four players where they fit, else two letters. At the five states the tags stand on the wrong states, beside them in the small Northeast.
- **FASTER WHEN ALL WERE RIGHT**: a country's reveal 2.5 s instead of 4, a capital's 1.5.
- "Waiting for MIA and MIKE"; a square pops as its player locks in; "Everyone else is in. Hurry!" jumps once with a tick; who has left is crossed out, and "left" on the scoreboard.
- **THE SCOREBOARD** is told from last place to first, the winner at 2.4 s; a tap shows all; ROOM at once, REMATCH once the winner stands.
- **SOLO's END** counts up, a note a row. A switch, off in the daily.
- **SOLID GROUND** behind the two corner buttons on the end screens.
- **THE LAB**: `/borderline-lab?room=8&at=reveal|states|final`, `&picks=`, `&gone=1`, `&tell=`.

## Calls made
- A line leads from a tag to its state where it can't stand on it.
- A wrong state outside the Northeast's open box gets no tag: its place is not in the picture.
- The console's confetti is hidden on BORDERLINE's end ("nothing behind it but the calm picture that is there").
- REMATCH and ROOM stand at the foot of the page, not right under the last row.
- The first tap while the boxes fill only shows all; the buttons work at once.
- When the owner leaves the scoreboard, the next host can't start a rematch while the game is hidden: the console's own rule, and it says so. It ends with going live. With the game open to that phone the rematch works (both tested).

## Traps
- `standOff`'s `aside` is OFF in the daily: `api/_lib/borderline-near.js` is made from today's places.
- The names on the map move when a phone comes back in the middle of a reveal: the tags wait until they stand still (`picks.js#stand`), or they cover them.
- `stage.loaded()` can never come true again once the clock has gone past the first country (its map is freed): whoever moves the clock by hand lets it creep until all maps are here. A clock that stands still loads nothing either: the maps come in with the frames.
- `js/ui/final.js` can't load in the lab (a unit test forbids room + database there): `lab-room.js` builds the same frame.
- Two sessions on one PC: the other one's server tests wrote their results into this one's database. The match's "nothing was reported" looks at BORDERLINE's and this room's results only.
