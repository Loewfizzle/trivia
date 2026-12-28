# BOT BLITZ — P4H: THE POLISH (Dec 27, 2026)

The gold gun always makes its big entrance, can be tapped right there and is much brighter, with slow motion the first times; THE HORDE is a flood and a wrong half costs more; the first red gates can't wipe a beginner out; MOVE! stays until he can dodge; one clear number instead of two; doing the sums beats always taking × and ÷ again. HIDDEN from everybody but the owner and the friends of his link. RE-PUBLISH: NO (database.rules.json untouched). **RULES 16, a fresh board (`botblitz-r16`).**
How it works now: docs/botblitz.md "THE BUTTON" · "THE ENTRANCE" · "THE HORDE" · "THE FIRST RED GATES" · "THE SUMS PAY". The owner's decisions: docs/games/plan.md "BOT BLITZ P4H".

## The balance table
500 runs a line. BEN = the test player tuned to the owner; "horde" presses in THE HORDE, "boss" saves it for THE BOSS's open core.

**After, RULES 16:**
| | average life | median | past 6:30 | reaches THE BOSS | beats him | average score |
| --- | --- | --- | --- | --- | --- | --- |
| BEN, never | 4:46 | 4:06 | 10 % | 46 % | 22 % | 48,567 |
| BEN, once | 4:53 | 5:27 | 11 % | 50 % | 27 % | 58,114 |
| BEN, crowd | 4:55 | 5:28 | 11 % | 51 % | 28 % | 58,195 |
| BEN, horde | 4:56 | 5:30 | 11 % | 52 % | 26 % | 58,600 |
| BEN, boss | 4:49 | 4:07 | 11 % | 46 % | 70 % | 60,638 |
| human-like, never | 2:37 | 2:43 | 0 | 0 | | 21,490 |
| human-like, once | 2:41 | 2:46 | 0 | 0 | | 23,402 |
| human-like, crowd | 2:41 | 2:52 | 0 | 1 % | | 23,788 |
| human-like, horde | 2:40 | 2:45 | 0 | 1 % | | 23,576 |
| human-like, boss | 2:42 | 2:52 | 0 | 0 | | 23,778 |
| **the targets** | 4:20 – 5:00 | 2:20 – 3:00 (human-like) | ≤ 14 % | 42 – 65 % | 15 – 38 % without · 60 – 78 % with one saved | horde / boss within 10 % |

**Before, RULES 15:** docs/games/passes/botblitz-p4g.md, the same table: BEN never 4:41, 42 %, 20 %, 46,846 · once 4:52, 50 %, 21 %, 58,388 · crowd 4:57, 52 %, 27 %, 58,937 · horde 4:58, 52 %, 23 %, 60,321 · boss 4:52, 48 %, 66 %, 61,737. Human-like 2:38 – 2:41, medians 2:42 – 2:52, 21,247 – 23,544 points.

**Every target holds; BS.core did not have to move.** Pressing in the horde and saving it are 3 % apart. HOLD: 255,117 points (1.5 × the best of all BEN's runs, 170,078; 323,442 before).
**Gray steel:** not one piece more. It ends 81 % of BEN's runs who never presses (78 % before: fewer die of pink) and 84 % of those who press at a crowd (84 % before).
**THE FIRST RED GATES, 500 runs each:** a beginner who guesses loses his whole army at one gate before 0:45 in 0.6 % (1.5 % over 1,500) — 50 % before; 80 % or more of it in 2.6 % (63 % before). His army at 0:46: 28 bots in the middle, 7 before. BEN's grew from 62 to 65 on average (5 %; the brief's line was a third), so the number is set as the pair before is passed, not later.
**THE SUMS, 500 courses:** 95 % right lives 284 s, always × and ÷ 267 s = 1.06 × (P4G: 1.03 × over 200). For a player who is 95 % right the × is the right pick 42 % of the time between 1:00 and 2:45 (86 % before), the ÷ 38 % (22 % before).
**THE HORDE:** a wrong half costs 11 to 15 % of the army (about 12); with a RAMPAGE the thick half leaves 140 % at most.

## What was built
1. **THE GOLD GUN:** brighter gold with a bright and a darker band round every barrel, a dark plate with a polished rim, a glint every 1.2 s, bigger sparkles. `entrance.js` (new, pure): one clock for the hang and the slow motion.
2. **THE ENTRANCE:** once a fill, always; tapped in the middle; slow motion the first three times until the first press.
3. **THE HORDE:** 720 bodies in six loose lines a row and half; the captured bots in a clear pocket; a thinner, lower pink cloud; one net number a row; a refresh draws the rows that are left.
4. **BEGINNERS:** `engine.js#spare`, MOVE!'s three dodges.
5. **THE SUMS PAY:** `course.js#realFor`, `engine.js#real`.
6. **THE LAB:** `?show=first` · `?show=rampage&at=blocked` · `?show=gate&count=10` (60, 150) · `?show=horde`. All old links work.

## Will a stranger see the gun?
Fresh helpers, each alone, who knew nothing: 16 pictures of a real run, a quarter of a second apart, from one second before the first RAMPAGE is full (B, D and M, O: the middle blocked). The question: the first three things you noticed, in order, and what you would do. The target: all five name the gun first or second, with tapping it.

**Round 1, the new gun: 2 of 5 first or second; all 5 would tap it.**
- A: "First, the giant golden gun with "TAP!" that popped up in the middle of the road. … I'd tap the big golden gun mid-screen, where it says TAP!."
- B (blocked): "First, the big blue "+136 / +87" signs … Second, the crowd of little blue robots … Third, the shiny gold gun at bottom left saying "RAMPAGE, TAP!". … I'd tap the gold RAMPAGE gun at bottom left with my thumb, probably as soon as it appeared, because it says TAP."
- C: "First, the crowd of little blue robots … Second, the big signs with sums on them … Third, the huge golden gun that popped up mid-screen saying "TAP!". … I'd tap the big golden gun in the middle, because it says TAP."
- D (blocked): "First, the big red signs … Second, my crowd and its number … Third, the gold gun … I'd tap the gold RAMPAGE gun at bottom left, because the orange 60 monster is coming."
- E: "First: the huge gold gun with "TAP!" that pops up mid-screen. … I'd tap the gold gun straight away, on the big one in the middle, right where it says TAP!."

**The control, P4F's button (72df015), the same way: 0 of 5 first or second; all five would steer first.** Two named it third, one after the first three, two only as something they would "also want" or "be tempted" to tap. So the test does tell the two apart.
- F: "Third: the yellow RAMPAGE button flashing "TAP!" … Then I'd tap RAMPAGE, bottom left, though I don't know what it does." · G: "After that, the yellow RAMPAGE button." · H: "I'd also want to tap the yellow RAMPAGE button, bottom left." · I: "I'd also be tempted to tap the yellow RAMPAGE button, bottom left." · J: "Third: the yellow RAMPAGE button with "TAP!" popping up bottom left."

**Then the plate itself became bigger while the big gun can't come (the first times only). Round 2: 4 of 5 first or second; all 5 would tap it.**
- L: "Second, the huge gold gun with "TAP!" that popped up mid-screen. … I'd tap it right there in the middle of the screen, on the big gun or its TAP! label."
- M (blocked): "Second: the big gold gun at bottom left, RAMPAGE with "TAP!". … I'd tap the gold RAMPAGE gun at the bottom left with my thumb, probably as soon as it appeared."
- N: "First: the huge golden gatling gun with "TAP!" that popped up mid-screen … I'd tap the big golden gun itself."
- O (blocked): "First, the big blue crowd … Second, the red signs, -180 and ÷2, coming at me; then I lost 150 bots. Third, the big gold gun at bottom left, "RAMPAGE, TAP!" … At the last moment I'd tap the gold RAMPAGE gun at bottom left with my thumb. I'd hesitate briefly, because the second, bigger "TAP!" is over my crowd."
- P: "First: the huge golden gun with "TAP!" that popped up mid-screen … I'd tap the big golden gun itself, right where it says "TAP!"."

**The target was missed by one of five** (O: a wrong gate had just taken 150 bots). Two rounds were the limit.
**A flood or a parade?** One more helper, before the last change: "A flood, mostly. Far off, the pink is a dense, uneven mass filling the road edge to edge, with no visible rows. … Up close it thins into scattered, separate darts with big round empty patches of road. The straight centre gap and flat front edge look like two neat carpets. … Blue clusters inside the pink, with "+25", are confusing: friends, captives or prizes?" The empty patches were the pockets of captured bots in a row that runs past: they stay drawn now. The straight middle and the front line are the rules' own.

## The proof
- **The rules** (`botblitz-entrance`, `-gates`, `-sums`, `-button`, `-horde`, `-hunt`, `-boss`; the new ones green on ONE core too): the entrance free, blocked, blocked until it is pressed; the slow motion until his first press, three times at most, through a refresh and a locked phone; the server's replay of a run with it = the phone's; the net number; the first red gates at 1, 2, 10, 60 and 150 bots; MOVE!'s three dodges; nobody of the flood before his row, in the middle or on a rail.
- **The touch, with real touches** (`botblitz-press.mjs`, 45 checks): the big gun tapped in the middle, a drag that starts on it, a finger that lands too early, a second finger, a thumb that lifts and grips again, both sides on three phones.
- **On the site** (`e2e-botblitz.mjs`): honest, locked phone, no signal, the rules, the board, loading, press. The friends' way in (39), lost graphics (31), files still loading (24), every file late, missing or broken (24 whole runs), the server (9 + 8), /admin (15).
- **SPEED** (390 × 844 at 3 ×, the processor 4 × slower, alone): the horde with 500 bots, with and without RAMPAGE: middle 16.7 ms, worst 17.0. The slow motion: worst 16.9. No frame over 20 ms in any of them. **Found by it:** one frame of 50 ms right before the slow motion, every time: the glint's picture stood at opacity 0 and was drawn for the first time as the gun came. It lies there unseen from the start now (0.0019, P4G's own rule), and so do the sparkles: none in 3 × 5 s of the first time, none in the later entrances, free, blocked and on the right.
- **THE FIRST START** on 4G, against P4G's code of the same hour: 2.19 s (2.19 · 2.19 · 2.39), P4G 2.21 s (2.14 · 2.21 · 2.24). The game's code grew by 6 KB on the line.

- **The unit suite** (four shards): 4,876 green, one red of this pass's own: an `export` in the middle of a line in `goldgun.js`, which the Safari 14 check can't read. The line was split. **The smoke test:** green.
- **A bug of this pass, found by the strangers' pictures:** a missing import would have stopped a run at THE UFO's first hit beside him. Every file was then checked for unknown names: none left.

## Two tests that were wrong
- `botblitz-loading.mjs`, PLAY AGAIN while three models are on their way: red now and then, on P4G's code too. The course is by chance; a model lands only while its enemy is not on the road, and a run that ENDS with THE BRUTE in sight keeps him waiting for the next run (rebuilt on purpose: 12 s later still waiting, there at once in the next run). The game is right; the test now plays that next run.
- `botblitz-late.mjs` needs a course that meets THE BOSS: THE UFO before tick 4400 and THE BRUTE before 5000: `late-20` under RULES 16.

## Calls made
- **The first entrance needs 0.9 s of the page, not 1.6** (`entrance.js#LEAST`): the gun is full at 0:50 in a perfect run, 0.7 s of the game before the next pair, then MEGA BOT comes; it came 12 s late. It still stays up to 1.6 s where there is room.
- **The plate itself is bigger while the big gun has to wait**, the first times only: after round 1 of the strangers.
- The captured bots of a row that runs past him stay in the flood.
- A − beside a ÷ for a small army gets plain numbers (steps of 1, 5 or 10 by the gap).
- For a small army a + always beats the ×: his guns shoot more into it than the × is worth.
- The test for how often gray steel ends a run asks 300 runs instead of 121: 121 move the share by 4 in 100. The limits are the old ones.

## What gave
Nothing of the brief was cut. The strangers' target was missed by one of five (above). Always × and ÷ is behind by 6 %, 3 % was asked for.

## Not tested
A real iPhone (is it bright enough in the sun, does the slow motion feel good); WebKit; the live site.

## OPEN FOR BEN
1. Is the gun bright enough?
2. Did the slow motion feel good, or was it in the way?
3. Does THE HORDE feel like a flood?

**ANSWERED by his run of Dec 27:** beautiful, smooth, it plays well, but too little to fight: P4I (docs/games/passes/botblitz-p4i.md).
