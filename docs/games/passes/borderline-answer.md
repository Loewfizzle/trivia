# BORDERLINE — THE ANSWER: CHANGE IT, AND A PHONE THAT NEVER STANDS STILL (Dec 26, 2026)

**RE-PUBLISH: YES** (Downloads\NEON\database.rules.dec26-borderline-answer.json). Until then a match works as it did: one tap is the answer.
The game's doc: docs/borderline.md ("A MATCH", "WHAT A MATCH PAYS", "THE END SCREEN", "THE LAB"). The owner's decisions: docs/games/plan.md "BORDERLINE". Why: the first real match round a table (Dec 25): nobody could change an answer after a tap, and one phone stood still for about 30 s without a word.

## What was built
- **CHANGE YOUR ANSWER**, in a match only: tap another button, as often as you like, until everybody is in; then 1.5 s more, "Last chance to change", while the picked button's frame runs down once, in step on every phone (`allIn`). What is in the seal last counts. The five states, solo, STUDY and the daily: as before.
- **ITS LINE HAS ITS OWN PLACE**, 4 pt over the small line: "What's the capital of" stays readable while you wait. Nothing on the map moves for it.
- **A LINE THAT DIES**: a match's phone finds out by itself (4 s without its own pick confirmed, or an overdue state AND an unanswered test write), says "Reconnecting…", dials again, lands where the match is, and says "You're back" or what did not arrive. Counted as `line-dead` for /admin.
- **A MAP THAT DOES NOT COME** is asked for again after 8 s; "Loading the map…" (the daily's maps too: `maps.js`).
- **THE BUTTONS** of solo's end and STUDY's finish are every other game's: one bar, the quiet link under it (`end-foot.js`).
- **PAY**: in a match of two the one who stays is paid once the friend gave one real answer.
- **THE TAGS' LINE** ends in a 6 pt dot well inside the picked state, clear of names, never through one.
- **THE RING** for very thin countries, the daily too: Gambia (East Timor on the widest phone).
- Second place's time comes with the rest after a tap or a refresh; HOW TO PLAY says how XP is earned, how to open the Northeast, how to change an answer.

## The rules (two changes, nothing else)
- `seal/{CODE}/bl/{match}/{k}/{uid}`: its owner may write again while the question is open; the five states (k = 10) once. `at` must be the server's now, or somebody could change his answer and keep his first time.
- `seal/{CODE}`: the host may not delete it while a `borderline` match runs (OVERCLOCK's rule). The clean-up between games, the way back to the lobby and a closed room go through as before.
- A change writes the seal ALONE: with the write-once mark in the same write the rules refuse all of it.

## A fault found on the way, older than this pass
A phone that landed in a running match (a refresh, a late joiner) stopped asking for the maps it lacked: one lost file and it stood on "Loading" for the rest of that question. It goes on asking now (`stage.js`).
Two more: on tall phones a tap on the lower edge of the end screen's last row could hit an answer button lying unseen under it and did nothing (`css/borderline.css`) · the check of the Northeast's names was red since THE VIEW, because it did not know that "your pick" may lie on the state you picked (`borderline-checks.mjs`).

## Traps
- `goOffline()` in a test is no longer a phone that is gone: the page finds its line dead and dials again. The tests cut the line inside the page (`e2e-borderline-match.mjs#wire`).
- The database client applies its own writes at once: a cut host sees its own match go on. Only what the server confirms counts.
- A state can lie under the names altogether (seven wrong answers round West Virginia): then no place is 6 pt clear. The lines are drawn UNDER the names.
- A refusal is quiet only when EVERY path of its write is expected (`firebase.js#expectRefusal`). An answer writes two, the seal and the room's mark, and only the seal was named: each answer that came too late was an error row in /admin. Both are named now (`view.js#put`).
- The button picked before a line died showed the capital question's colour for half a second in the new question (its `::before` fades): `was-pick` takes the fade away (`hud.js#ask`).

## Calls made
- A change's `at` must be the server's now, too (above): it is one word more than the brief's rule.
- STUDY's START page keeps "TAP AGAIN TO START OVER"; the brief named the finish.
- The wide ring is as big at the landing as at the question, so it does not jump.
- At 375 the rows of solo's end are centred by their own width; the daily's stand as they stood.
- The lab's "bots that change now and then" change four answers in ten, once.
- The test that cuts a line shuts the database's second way (long polling) with it, or the phone comes back by that.

## The review (a helper who had not seen the game, 18 pictures at a phone's real size)
Understood at once: which answer is yours, that it can still be changed, that the phone lost its line, that the buttons belong to the same site; Gambia is found through its ring.
Not changed, each is the owner's own word or view (OPEN FOR BEN): "Your answer didn't arrive" stands over the next question and can be read as being about that one · during the last 1.5 s the big number still says 9 · STUDY's "44 of 44" over a map with South Africa and South Sudan left out.

## The proof (the emulators, the lab; each run alone)
- Eight players who change twice in every question: every last pick counts, one stamp a question, closed 1500 to 1751 ms after it; a change 1.1 s after everybody was in counts; the last player's line drops and comes back and another host takes over inside those 1.5 s; a clock that ends inside them closes the question. 11 of 11.
- The rules as published before: the first pick counts, no word about changing after the first refusal, no error row, the match is paid. 7 of 7.
- A match of two whose friend leaves: after no answer nobody is paid; after one the one who stays gets 95 XP, the friend nothing; after half both. 9 of 9.
- A dead line of 6, 10, 30 and 60 s, before and after the tap, two guests and the host, four matches: it always says so, back at most 6.5 s after the line, never SIGNAL LOST beside it, no error row, all four paid each time; a host cut for 6 s stays host. 46 of 46.
- fast 13, full 12, next 20, ten 8, solo 13, all right; at all 16 steps eight phones show the question within 17 ms.
- The lab: `borderline-answer-checks` (103 checks: every frame of a change, the last chance, the line in six looks, a dead line, a hanging map, lost graphics, both ends in six looks and two sizes, Gambia), the picked button, "your pick" (214 pairs), the tags (3,568 lines), the two ends, STUDY, all parts of `borderline-lab.mjs`.
- The rules 142, `/api` 122 + 11 + 10 + 22, the unit tests 4,734 (the new ones also on one core), the smoke test 47.
- **The daily did not move**: 60 playing days dealt, played and shown by the code before and after: the same, class by class (the ring round Gambia is the one drawing that is new). `daily-borderline` 8, the page 58, going live with the clock moved: all green.
- Budget, by name: `game-budget.json` borderline 60 modules, 590 KB → 61, 620 (613 KB used).

## Traps of the tests
- `e2e-borderline-live` leaves its moved days in the emulator: a server that has the day's questions in memory then judges against others. `e2e-borderline-daily` after it needs fresh emulators and a fresh server.
