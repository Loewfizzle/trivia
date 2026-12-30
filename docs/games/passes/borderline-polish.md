# BORDERLINE: THE POLISH (Dec 27, 2026)

RE-PUBLISH: NO. Part 2 of the review's fixes (Downloads\NEON\borderline-shots\REVIEW\LIST.md) and the last pass: small looks, no new rule, nothing new to do. The game's doc: docs/borderline.md. The owner's decisions: docs/games/plan.md "BORDERLINE".
Untouched: the questions, points, clocks, steps, the server, what phones send each other. Of the daily's page only groups 3, 4 and 5 changed.

## What changed, by the list's numbers
- **Nos. 16 + 17, both STUDYs**: while a name is asked the known places and the missed outlines step back, to about 0.7, in 350 ms, and stay back from place to place; full on the held map, at a name's miss (the outlines) and at the finish.
- **No. 19, STUDY of the 50**: the capital's question names its state only if the name fits on its land at 28, 24 or 22 pt. Colorado's stands on Colorado now.
- **No. 18, its finish**: the opened box names every state whose name fits, New York, Pennsylvania and Maine too; Florida and Tennessee have their two letters on the big map.
- **START says LOADING** while the file of STUDY ALL 50 is on its way; the tap is kept, another row forgets it.
- **No. 8, THE 50 STATES**: a small state's name stands on its own land, else over water, else on a state that was not an answer; on another answer only if nothing else is free within 12 pt.
- **No. 14, a state's capital**: the asked state floats at 0.35, the ones that wait at 0.1, the hopping light at 0.25, a missed one at 0.14 (`america.js#FLOAT`). It no longer looks doubled. The same in THE 50 STATES and STUDY.
- **The rest of no. 6, the five states' result**: the button of the state being told has a bright frame, the other four step back to 45 %; a name you placed is gone until its own turn; all told, all five stand at full strength.
- **No. 7, the names while you place them**: on the state itself at 13 pt or more, else over water beside it, else over a state that is not placed (`pick-spot.js#seatNames`). The place depends only on which states are placed; the search is not given the five.

## Calls made on the way
- **The hopping light really lifts now** (0.25): in the old code a second command in the same frame overwrote the first, it never rose.
- **A name wider than its state at the reveal** (South Carolina) may go down to 18 pt; at 22 it stood in Kentucky.
- **Over water a smaller name nearer by beats a big one further off**, and far off a name only stands over or under its state, like a caption: Vermont's stood 36 pt to the side, over New York.
- **Who can stand right beside its own state chooses first**: with Kentucky, Ohio, Pennsylvania and both Virginias placed, West Virginia's name took Virginia's place. It has no free side of its own there: its name stands in the second row.
- **The names come 0.1 to 0.2 s after the tap** on a phone four times slower than this PC (2.5 ms a frame at the most), never in the tap's own frame.

## The review (a helper who did not build it, 22 pictures at phone size)
Fixed: West Virginia's name under Virginia, Massachusetts's far from its state. Its "broken" Missouri was a picture from before group 3. Seen, decided earlier, left: a missed state is filled in the answer's green while it is told, like a right one; in a match "you tapped SOUTH DAKOTA" stands on North Dakota when Nebraska beside it is told; the pin's stem of "your pick" in the Northeast's box.

## The traps
- **A loop of two orders to one lift in one frame**: the second wins, silently. Film it frame by frame.
- **A fixed wait before a look** (0.42 s) reads the state before when the page got no frame on a busy PC: wait for `document.getAnimations()` to finish. Red once beside other browsers, then proven with the fades slowed to a fifth.
- **`borderline-hand-checks.mjs` whole takes about 8 minutes**: in one go behind a limit of 5 it stops without a red line. Give it three parts: `lab,clock,solo,hint,names` · `study,room,calm,mouse,step` · `flick,stray,states,match`; `pictures` needs `--shots <folder>`.
- **`borderline-states-checks.mjs` alone**: beside two others three of its real-time checks go red.

## The proof
Each change red on the code before (2f53f6ea), green after: `borderline-polish-checks.mjs` (new: `capital,fifty,result,names`) · `borderline-study50-checks.mjs` (`back`, `own`, `load`) · `borderline-study-checks.mjs` (`back`) · `tests/borderline-states-view.test.mjs` "THE REVEAL" · `tests/borderline-america.test.mjs` "THE NAMES WHILE YOU PLACE THEM". The new `states-study.js` runs beside the files of 58554ae5 (`borderline-study50-checks.mjs --late <folder>`). Pictures before and after at 402 x 700 and 375 x 667, all fifty states placed: Downloads\NEON\borderline-shots\POLISH.
THE DAILY against 2f53f6ea (`borderline-daily-same.mjs --names`): 60 playing days dealt the same, the time of all 5580 steps the same, the same points. Of 11,284 names looked at, only two kinds moved: 220 entries in the five states' result (a placed name is gone until its own state's turn, "you tapped" at most 21 pt), 294 at a state's capital (the capital and "your pick" lie on the state, which floats lower: up to 21 pt further down). Nothing of questions 1 to 10. The whole list: Downloads\NEON\borderline-shots\POLISH\moved-names.txt.
An open page of the version before and a new one played one match together, each as the host once: `fast` 13 of 13 twice, `states` 18 of 18.

## Two old faults in the daily's own test, found on the way
- **The second device came too late on a crowded PC**: at question 2 the first device's own 8 s ran out while the second was still loading. It is loaded before the first one begins. Proven with 9 s added to its way in: red before, green after.
- **"Dragged left" depended on the day's country**: Canada, seen from close by, fills the page and has no room to the side. The direction is read with the finger still down.

## After it: A TINY PAGE (Dec 30, 2026)
RE-PUBLISH: NO. A real iPhone on the podium (/admin, Dec 27, 2:05 pm): "null is not an object (evaluating 'p[0]')" in `table.js#box`. With 20 pt or less between the header and the panel the camera stood inside the map; up to about 145 pt nothing threw, but Alaska, Hawaii and the Northeast came out flat or upside down. Now a map has 150 pt at least: docs/borderline.md "A TINY PAGE". Clocks, answers and an upright phone's picture are untouched.
- **One place more than was reported**: STUDY ALL 50's finish gave the names a page of less than no height ("Invalid typed array length", then "work.names is not iterable" in every frame). `layFinish()` has the same 150.
- **Proof**: `tests/borderline-tiny.test.mjs` and `borderline-tiny-checks.mjs`, both red on 373c99ed. In the lab the old code threw in five of eight places: the five states, a state's capital, the full game's end, a match's podium, STUDY ALL 50's finish. The new one in none, and turned back each shows the picture of a page never turned.
- **Traps in comparing two pictures**: STUDY wears another look at every visit (`&look=hologram` pins it); the end's globe drifts and starts that anew at another size (reduced motion holds it); a name's layer keeps the letters as first drawn (`will-change: auto` before the shot); the podium shows this browser's own times.
