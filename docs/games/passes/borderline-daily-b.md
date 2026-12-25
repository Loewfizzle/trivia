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

