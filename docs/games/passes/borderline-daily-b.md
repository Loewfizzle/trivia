# BORDERLINE — DAILY B: the end screen + going live (Dec 24 to 25, 2026)

RE-PUBLISH: NO (no rules touched). **LIVE from Mon Dec 28 2026, 4 am New York (`d20261228`), by itself, taking turns with JAYWALK.**
The game's doc: docs/borderline.md ("THE END SCREEN", "SHARE", "THE DAILY"). The owner's decisions: docs/games/plan.md "BORDERLINE". Built in its own worktree.

## What was built
- **THE END SCREEN**: the globe 1.8 times as wide as before, running off both sides, the big "16 of 20" over its lower edge, "84 points · Back Wednesday", twenty boxes to tap, SHARE and BACK TO THE DAILIES. A tapped country turns to the middle, filled, with its name; two lines say what it was and what you did. The lab has the same screen with AGAIN.
- **THE FINISHED TICKET** opens the same screen from the server's `ended` (one code). The score stands at once, the globe comes behind it (about 0.1 s after the tap here).
- **THE PICKS** stay in the run, so a run finished after 4 am still has its answers.
- **THE MAP**: a tap more than 4 pt inside Massachusetts, Connecticut, New Jersey or Maryland always means that state (`table.js#OWN`); a miss among the five states stands 2 s.
- **SHARE**: its own card (the big globe of the day's look, baked, the same view every day and nothing lit on it; four rows with their labels), its section of SHARE TODAY, its line in THE BIG FIVE, its text line. `blInputs` lets four things through: the count, the time, the boxes, the day.
- **THE TICKET**: JAYWALK's slot and red; the icon EARTH keeps its own blue and green.
- **GOING LIVE**: one value, `alt-pairs.js#BORDERLINE_SWITCH`; the pair, the notice and the looks' first day read it. The week's help names the pair; both games count their best 3 days from the week of Dec 28.
- **THE DAY IT IS REALLY BACK** (`js/daily/back-day.js`): BORDERLINE's "Back Wednesday", COAST CLEAR's "NEXT HARBOR: SATURDAY", JAYWALK's and SIDEWAYS' "NO TRIES LEFT TODAY — BACK WEDNESDAY". THE PASSWORD and FREEFALL are unchanged.

## Calls made
- The one value stands in `alt-pairs.js`; the row's `liveFrom` in `js/config.js` (it may import nothing, and HIGH RISE's page may not load it) is the same day, held there by a test, as BREACH's.
- "1 point" is said in the singular (nobody can have it today: 0 right is 10 points).
- EARTH's green is the full box in SHARE TODAY; on BORDERLINE's own card the day's look decides.
- The finished ticket has the site's X in the corner instead of the back arrow, as BREACH's.
- A daily left unfinished has no score, as before (THE PASSWORD's rule); the ticket still offers it until 4 am the day after.

## The review (a helper who did not build it, at real phone size)
Star of the screen: yes. The score at every moment: yes, in every look and turn. What you missed: the boxes and the words yes, the globe's outlines only half. The share picture gives nothing away: yes.
- Fixed: SHARE TODAY's four groups of boxes stand clearly apart (the gap 26 to 48).
- Found on the way and fixed: while one miss among the states was told, two names still waiting could print over each other (ILLINOIS and KANSAS); they keep apart now (`america.js#labels`). The check looks at the whole reveal instead of one moment of it.
- Not changed, because Ben decided them: a tapped state gives words alone; a tapped missed country is filled while it is shown; the outline is 2 pt; the globe turns evenly, so the Pacific comes by.

## Proof (this PC, Dec 25)
- The emulators with the clock moved (`e2e-borderline-live.mjs`): 48 of 48. Sun Dec 27 JAYWALK, 3:59 and 4:00 on Mon Dec 28 (the ticket changes, the notice comes once), Tue JAYWALK, Wed BORDERLINE with another look and other questions, six tickets each day; a whole daily from the ticket to SHARE and back, a second device, the sheet opened and closed twenty times; nothing right, 20 of 20, held, begun before 4 am, left.
- BORDERLINE's own daily suite, COAST CLEAR 45 of 45, the dailies 176 of 176, the smoke test 46 of 46; the server: daily-jaywalk 9, daily-week 9, daily-release 13, daily-borderline 8, daily-turn 21, all green. The lab's checks, all parts. The new unit tests also on one core.
- Speed, CPU slowed 4 x, on a quiet PC: the end screen's turn 59.9 fps, worst frame 18 ms; twelve taps that send the globe round 59.9 fps, worst 33 ms (HOLOGRAM and SUNRISE). With another session's simulations running on the same PC single frames took up to 134 ms; the code from before this pass showed the same in the Northeast's box.
- A red found and fixed on the way: a big country's place on the end's globe (Russia: 23 ms on a slowed phone) was worked out at the tap; it is worked out during the questions now.

- THE FIRST PUSH'S CLOUD RED (run 51737865470, one job of nine): `e2e-days.test.mjs`: the server JAYWALK's daily clock suite asks for in its header would be shut every other day from Dec 28. JAYWALK takes turns now, so its suites start their server with `DAILY_TEST_PAIR=off`, as COAST CLEAR's; two more JAYWALK suites had the same header and are in the check too. Not run before the push: my miss.
- THE SECOND CLOUD RED (run 51741824238, BOT BLITZ P3G's push on top of this one): an old flake in `server.test.mjs` BOARD 2.0 A, not from either pass. It looked for a player's random four-digit tag in the whole answer, and the December 2026 month stamp (1797336000000) holds "7336". The clock times are taken out before the tag is looked for; the tag is still found anywhere else, and the test proves that on itself.

## Not tested
A real iPhone (the turn, the taps, the sheet), and the real 4 am on Mon Dec 28.

## OPEN FOR BEN
1. A tapped state: the words alone, as decided. The reviewer expected the globe to fly to America and light the state. Leave it, or build that later?
2. A missed country is filled in the answer's colour while it is shown, as decided. The reviewer read that as "I got it". Leave it, or only a bright outline?
3. The missed countries' 2 pt outline is easy to overlook among the borders. Leave it, or 3 pt?

The pictures: Downloads\NEON\borderline-shots\DAILY-B.
