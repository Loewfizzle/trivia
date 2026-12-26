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
- A test page opened as a second tab gets no frames and never gets ready: a window (browser context) each.
- `standOff`'s `aside` is OFF in the daily: `api/_lib/borderline-near.js` is made from today's places.
- The names on the map move when a phone comes back in the middle of a reveal: the tags wait until they stand still (`picks.js#stand`), or they cover them.
- A phone that lands in the middle of a match stops loading all five maps ahead and gets each one as it comes: `stage.loaded()` then never comes true. The lab's room therefore waits at its opener for all of them.
- A phone reads the server's clock once, as it connects. A busy machine hands it one 150 ms wrong: `e2e-borderline-match.mjs#clocks` looks first and lets it read again.
- `js/ui/final.js` can't load in the lab (a unit test forbids room + database there): `lab-room.js` builds the same frame.
- Two sessions on one PC: the other one's server tests wrote their results into this one's database. The match's "nothing was reported" looks at BORDERLINE's and this room's results only.

## The review (a helper who did not build it, at real phone size, neutral file names)
Read correctly: who picked what (85 to 97 % sure), who was right, who won and in which order, who had left, what is waited for. Fixed: "NOBODY TAKES FIRST" was cut off when all are level (found in a picture of the real room); "left" stood too small and pale; the map's tags could cover a name when a phone came back in the middle of a reveal (found by the builder).
Not changed: two letters on the map ("MA" can be read as Massachusetts) and the full squares behind "3/5", as decided; the names on the map and the question that stays after an answer are the daily's own; "1 of 3 wants a rematch" is the console's line.

## Reds met, each with its cause
- `ten`, "every phone reads what the host picked": a bug since OPTIONS 1. When the choice reached a phone before the sign's drawing had loaded, the drawing was put into the word's place, and that phone showed neither. The sign's box is found by its name now (`room-city.js`).
- `ten`, "within 150 ms": one phone had read the server's clock 167 ms wrong while this PC was busy. The test looks at the clocks first now; the limit stands.
- `next`, "nothing was reported": another session's server tests wrote into the same database. The check looks at this room's and BORDERLINE's own results.
- `solo`, STUDY remembered: the header says "0 of 44 known" now, as decided.
- The lab at `&at=final` stood still for ever about once in 24 times on a busy PC: see the traps.
- NOT EXPLAINED: the lab's `near` check once found BLACKOUT's reveal different between two shots of the same moment (171 of 172); about a hundred repeats, alone and under the same load, on this code and on the one before, were all the same. The check keeps the pictures now if it happens again.

## THE PER-GAME BUDGET, raised by name
BORDERLINE 58 → 59 modules, 530 → 558 KB of raw source (`match/picks.js` is new; the scoreboard and solo's end). The boot's limits stand.

## Proof
- The match with real phones on the emulators: full 12/12 (all phones within 19 ms at each step), fast 13/13, next 20/20, ten 8/8, solo 13/13. Network, eight players: 119 KB up, 383 KB down for a phone in a whole match.
- The lab's checks 172/172, STUDY's 38/38, the end screens' 23/23. The smoke test 46/46.
- Names on a country that was offered: 21 of 441 reveals before, 0 now. With the switch off, 147 of 147 places as before.
- The new and changed unit tests on one core of this PC: 67/67, 4 s.
- Speed, 4x slowed, 3x, the real compositor: eight players' whole reveals 59.9 fps on HOLOGRAM and SUNRISE, 0.1 to 0.2 % of the frames over 20 ms; the scoreboard with eight rows 59.7 fps, 0.2 to 0.3 %.
- THE DAILY DID NOT MOVE (`tests/integration/borderline-daily-same.mjs`, the code before this pass beside the code after it): sixty playing days are dealt the same, all 5,580 steps take the same time, and all 18,484 names at 5,460 looks at a reveal stand at the same place in the same size.
- The whole unit suite 4,651 of 4,651.
- LAST, each alone: daily-borderline 8/8, e2e-borderline-daily 53/53, e2e-borderline-live 46/46; the emulator's rules the same before and after.

## Not tested
- A real iPhone (Safari), and the sound by ear. Real phones on a real line: only the emulators and the lab.
- Six looks were looked at for the reveal; the five states in HOLOGRAM only, the scoreboard in HOLOGRAM and SUNRISE.

## OPEN FOR BEN
1. https://www.neonspeakeasy.com/borderline-lab?room=8&at=reveal : can you tell at once who picked what, on your phone?
2. https://www.neonspeakeasy.com/borderline-lab?room=8 to the end: is the scoreboard's pace right (the winner stands at 2.4 s)?
