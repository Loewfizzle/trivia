# BORDERLINE: THE FIXES, part 1 (Dec 27, 2026)

RE-PUBLISH: NO. The review's list (Downloads\NEON\borderline-shots\REVIEW\LIST.md), the small named fixes before the owner's match; the rest (no. 8, STUDY's points, the match's notes) is part 2, nos. 7 and 14 after the daily's first day. The game's doc: docs/borderline.md. The owner's decisions: docs/games/plan.md "BORDERLINE".
The daily's questions, points, clocks, steps and server are untouched; of its page only 1a, 1c, 1e and group 2 changed.

## What was fixed
**Group 1, broken**
- **THE STRAY ANSWER** (1a; not in the list): a second swipe that began and ended on one button, a long hold or a pinch with a finger on a button answered by itself, since the fix of the tap after a flick. Our own extra answer now needs a still (under 12 pt), short (under 600 ms) tap with no other finger moving (`stage.js#press`, `moved`, `let_`). Red before: 17 of the checks; the 30 of 30 quick taps after a flick stay.
- **No. 1, a match**: a phone that woke in a capital's question was shown that capital. A reveal that is over is never played, the phone lands (`match/source.js#follow`).
- **No. 3**: after the five states four empty buttons stand there, not the last capital's names (`hud.js#between`).
- **No. 4, a match**: the five states' clock has its full strength (`hud.js#find`).
- **No. 5**: the quality step comes before the frame is drawn, so no blank picture on a slower phone (`stage.js` `loop`).
- **No. 2, the whole site**: a first visitor's name form opened UNDER the games list after PLAY NOW and PLAY WITH FRIENDS. The sheets close first (`host.js#playSoloNow`, `screens/title-dock.js#host`, which also forgets an abandoned PLAY NOW's game).

**Group 2, the daily's page** (solo and a match have a, d and e too)
- **No. 10** "Time's up", "Time's up. Tap to go on" · **No. 11** the ticket "20 map questions. One try.", under START "20 questions against the clock. One try." · **No. 12** the end page's boxes 36 wide at 380 and less · **No. 13** a capital's name ends 8 pt above the panel · **No. 6** "you tapped" on the five states.

**Group 3, a match**
- **No. 15** no title and no START on the way in · **No. 20** after zero no square lights up, the line says "Time's up" · **No. 24** the small YOU goes with the button's words · **two players**: the second one has 25 s on the five-states map (15 before).

## The capitals' names that moved (no. 13)
Every country with each of its four answers. A miss names the picked capital; x, y in pt from where it stood; the dots stand where they stood.
- 402 x 700: Angola, picked Windhoek 56, -44 · Cameroon, Libreville 0, -1 · Eritrea, Addis Ababa 65, -28 · Ethiopia, Nairobi 46, -28 · Gambia, Freetown -55, -35 · Sudan, Juba 0, -2 · Belize, Tegucigalpa -38, -40 · Laos, Phnom Penh 65, -28.
- 375 x 667: Cameroon, Libreville 0, -2 · Eritrea, Addis Ababa 65, -28 · Ethiopia, Nairobi 45, -28 · Gambia, Freetown -55, -36 · Mauritania, Bamako 47, -28 · Sudan, Juba 43, -28 · Belize, Tegucigalpa -37, -41 · Laos, Phnom Penh 65, -28.
- The fifty states' capitals: none.

## Calls made on the way
- **`LAST_OF_TWO` stays 15 s**, as the brief says: the server's judge and pages opened earlier read it; only the director reads the new 25.
- **"Unless everybody had answered before it"** counts this phone's own pick by its own hand, not by the note that all phones send at zero.
- **A click the browser sends itself** is not judged by the new rule, as on every button of the site.
- **e2e-play-bounce's "quick" round** taps PLAY NOW again after 100 ms, not 300: one try of ten came 680 ms after on a crowded PC, past the 500 the case is about. The limit is unchanged.

## The traps
- Port 5273 may be another session's server: check whose folder it serves before the first run, or you measure the wrong code.
- Several pages in one puppeteer window: the ones behind get no frames and wait for ever. One browser context each.
- In a match the waiting line is `.bl-say`, not the small line over the question.
- The page keeps unseen copies of the buttons ("ABC", `.bl-warm`) that warm the looks up; on a busy PC they are still there when a check counts `.bl-choice`. Ask for the panel's own.
- The lab's match with nobody but you silent has no "Time's up" of its own case: the others' picks come by themselves, look at the squares BEFORE zero and compare.

## The proof
Each fix red on the code before (52de36ce), green after: `borderline-hand-checks.mjs --only stray,states,step,match` · `borderline-checks.mjs --part timeup,low,end` · `tests/borderline-match.test.mjs`, `borderline-screen.test.mjs`, `borderline-america.test.mjs` · `e2e-playnow.mjs --only noname`. Pictures before and after at 402 x 700 and 375 x 667: Downloads\NEON\borderline-shots\FIXES. No picture of 1a, 1b, 1e: a stray answer, a landing and one blank frame don't show in a still.
THE DAILY against 52de36ce (`borderline-daily-same.mjs`): 60 playing days dealt the same, the time of all 5580 steps the same, 49140 things on the page the same. With `--names` (new: every name that differs, listed): in 40 days only "you tapped" for "your pick" on the five states; none of the capitals' names above came up in them.
Not tested: a real iPhone; the live site.
