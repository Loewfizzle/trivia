# BORDERLINE — THE WIDER VIEW, THE DAILY TOO (Dec 26, 2026)

RE-PUBLISH: NO. **THE DAILY HAS THE NEW VIEW from its first day (Mon Dec 28, 4 am New York)**: one switch, `daily-run.js#DAILY_VIEW`, on. Its deals, clocks, points, steps, choices and rules are what they were.
The game's doc: docs/borderline.md ("THE CAMERA", "THE NAMES ON THE GLOBE", "PLAYING AMERICA", "A MATCH", "THE DAILY"). The owner's decisions: docs/games/plan.md "BORDERLINE". Why: the first real match, 7 or 8 phones round a table: "zoomed in too much", and a faint button that looked like a frozen game.

## What was built
- **MORE CONTEXT** (daily, solo, STUDY, a match, the lab): a country's question shows at least 3,300 km across the page in Europe, 4,000 elsewhere, never a country under 30 pt long or 12 pt thin for it, never less than 2,600 km. 112 of the 147 countries changed; each stands where it stood.
- **THE RING STAYS** round a country under 40 pt while its question stands, and fades in 200 ms at the reveal.
- **THE CAPITAL** a little farther out: 1.5 times where the page showed 600 km or less, nothing from 1,200 km on.
- **THE NAMES** read the world map beyond a country's own piece; **STUDY**'s ways start from the new view, its turn takes 1200 ms.
- **THE DAILY'S NAMES**: no name on a country that was offered. The list of who is named at a reveal holds the old view and the new one, 489 pairs.
- **"YOUR PICK" NEVER ON THE ASKED STATE** (the five states, everywhere): on or beside its own state, else with a thin line and a dot into it (`pick-spot.js`).
- **THE PICKED BUTTON**: filled at once, a breathing frame, the YOU tag; the clock runs on in full colour; the tag slides to its place at the reveal and nothing on the button jumps.

## The numbers (402 x 700; 375 x 667 in brackets)
| | before | after |
| --- | --- | --- |
| Qatar | 1,028 km across, 64 pt | 2,600 km, 25.8 pt (24.0) |
| Lebanon | 1,316 km, 51 pt | 2,600 km, 26 pt |
| Slovenia | 1,633 km, 60 pt | 3,300 km, 30 pt |
| Rwanda | 1,751 km, 53 pt | 3,108 km, 30 pt |
| Gambia | 1,224 km, 108 pt long | 2,682 km, 50 pt long, 12 thin (11.5) |
| Qatar's capital | 186 km | 280 km |
| Slovenia's capital | 476 km | 717 km |

No longer side under 23 pt at 375, 390, 402 or 430. 23 to 25 countries keep the ring. 103 show ground beyond their own piece (42 before; the brief guessed 55).

## Calls made
- Gambia at 375 wide is 11.5 pt thin, not 12: "every page shows at least 2,600 km" wins over the 12 pt.
- The own frame has a thin dark line inside it: white on a pale fill could not be seen breathing.
- The frame's colour is the look's text colour in all six, as BLACKOUT's white is.
- Where the asked state's own name would cover the whole picked state (Virginia over West Virginia), that name moves along its own state.
- The names' list is joined, never replaced; its script refuses to write if a page could not be read.
- After the review: friends' tags keep off states that are already told, if there is other room.

## The proof
- Deals: 1,000 playing days with each of five secrets: five and five, no clash, all 147 within 40 games, **none back within 10 games** (not once). Dec 28 to Jan 31 dealt and played through, all right and all wrong.
- "Your pick": all 214 pairs of neighbours at 402 x 700, 390 x 844, 375 x 667, two looks, four surroundings each: 5,136 places, all right. Friends' tags: 1,792 times laid, all right.
- The button, frame by frame in a running match; 36 pictures (six looks, both halves, the longest words): one line, 15 pt or more, contrast 5.8 or more.
- Budget, by name: `game-budget.json` borderline 59 modules, 562 KB → 60, 590.
- 60 fps at a processor 4 times slower, 3x, 390 x 844, Slovenia and Qatar, HOLOGRAM and SUNRISE: 59.5 to 59.7, p95 16.8 ms, the drop 17 ms at its worst, as before the pass (59.6 to 59.7).
- **The daily did not move**: 60 playing days dealt with the old list and shown by the code before and after: steps, clock, choices, marks and points the same, with the switch on; with it off every name at every reveal too.
- The match: fast 13/13, ten 8/8, solo 13/13, next 20/20, full 12/12. The lab's checks: 20 parts, STUDY among them. The smoke test 47/47. The daily: /api 8/8, its page 56/56, going live with the clock moved 46/46.
- The unit tests also with the whole PC held to one core: 216 of 216.

## The review (a helper who had not seen the game, 21 pictures at a phone's real size)
The helper named all eleven countries from the map alone, knew every picked button at once and that the game was waiting, and which state was asked and tapped.
Fixed: friends' tags lay on Georgia, told before, and seemed to belong to it (`picks.js#put`, `lit`).
Not changed, each follows a decision of the owner's or was so before: BLACKOUT's grey button reads a little "off" · Gambia is so thin that it looks like a river, and at 50 pt long it has no ring (the ring is for under 40) · after your answer "Waiting for 4" takes the place of "What's the capital of" · a name that would touch the two names being told steps back for those two seconds (Virginia beside Kentucky).

## An old bug, found by the sixty days
Leaving the screen while America's shaders were still being compiled threw an error in the console (three.js' `compileAsync` asked a material that was gone; `globe.js` unchanged since long before). `globe.js#built` stops asking when the page is left.

## Traps
- **THE LIST OF NAMES AND THE VIEW BELONG TOGETHER**: any change of `camera.js`, `names.js` or the page's height moves names; run `borderline-near.mjs --write 1` after it. Russia at 430 x 932 works its names out in 1.5 s of a paused clock: the script plays 2.5 s before it reads.
- `borderline-daily-same.mjs` deals both sides with the OLD list (a module hook): with the new one a single other day would change all the days after it.
- A page's first touch switches the sound on, a frame of 100 ms of its own: a check that measures a tap touches the page once before.
- `s.play()` moves the game's clock, not the browser's animations: a picture of the button waits 0.7 s of real time.
- The lab takes three.js from its CDN: when this PC's line was gone for 90 s, three checks went red with `ERR_CONNECTION_TIMED_OUT`, no page had loaded.
- A suite's own time limit must count the wait for THE ONE-RUN LOCK: 20 minutes were not enough beside another session.
- Fresh emulators need a fresh test server too: it keeps a day's questions in memory (`api/_lib/borderline-daily.js#DAYS`), the wiped database has none, and every section of e2e-borderline-daily fails with "reading 'w'".

## Every red on the way, and its cause
- Unit: BORDERLINE's budget (raised by name, above) · `choices.js` had an `export` in the middle of a line, which the old-Safari check cannot read (a line of its own now).
- `borderline-daily-same.mjs`: it also counted the page's hidden warm-up buttons, which come and go on real time (it reads the real panel now) · the console error of the old bug above (fixed).
- e2e-borderline-live: cut off by its own 20 minutes, 14 of them spent waiting for another session's timing run (given its time: green).
- e2e-borderline-daily: the last trap above, made by this pass itself.
- The lab's `covers`, `sizes`, `near`: this PC's line to the CDN was gone for 90 seconds.
- `borderline-speed.mjs`, the Northeast's box, one frame of 50 ms (the old code too, 6 of 7 runs): the script placed all five states in one frame. It places one after another now, every frame still counted.
