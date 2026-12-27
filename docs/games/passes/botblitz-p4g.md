# BOT BLITZ — P4G: THE HORDE + THE GOLD GUN (Dec 27, 2026)

The RAMPAGE button is a bright gold gun on the side away from the thumb and shows itself first where the eyes are; THE UFO's target is white while it follows and red once it stands; once a run a pink HORDE fills the road; pink groups are smaller and slower and really die; no second RAMPAGE inside THE BOSS's fight. HIDDEN from everybody but the owner and the friends of his link. RE-PUBLISH: NO (database.rules.json untouched). **RULES 15, a fresh board (`botblitz-r15`).**
How it works now: docs/botblitz.md "THE BUTTON" · "THE HORDE" · "THE UFO" · "ONE COLOUR, ONE MEANING". The owner's decisions: docs/games/plan.md "BOT BLITZ P4G".

## The balance table
500 runs a line (before: 500, "never" 200). BEN = the test player tuned to the owner; "horde" presses in THE HORDE, "boss" saves it for THE BOSS's open core. "Pink dead" = of the groups he faces without a RAMPAGE.

**After, RULES 15:**
| | average life | median | past 6:30 | reaches THE BOSS | beats him | pink dead | green dead | average score |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| BEN, never | 4:41 | 4:03 | 10 % | 42 % | 20 % | 32 % | 47 % | 46,846 |
| BEN, once | 4:52 | 5:25 | 9 % | 50 % | 21 % | 33 % | 48 % | 58,388 |
| BEN, crowd | 4:57 | 5:29 | 10 % | 52 % | 27 % | 35 % | 58 % | 58,937 |
| BEN, horde | 4:58 | 5:30 | 11 % | 52 % | 23 % | 35 % | 50 % | 60,321 |
| BEN, boss | 4:52 | 4:08 | 11 % | 48 % | 66 % | 33 % | 55 % | 61,737 |
| human-like, never | 2:38 | 2:42 | 0 | 0 | | 38 % | 56 % | 21,247 |
| human-like, once | 2:41 | 2:45 | 0 | 0 | | 38 % | | 23,107 |
| human-like, crowd | 2:41 | 2:52 | 0 | 0 | | 40 % | | 23,481 |
| human-like, horde | 2:40 | 2:45 | 0 | 0 | | 39 % | | 23,544 |
| human-like, boss | 2:41 | 2:52 | 0 | 0 | | 40 % | | 23,541 |
| **the targets** | 4:20 – 5:00 | 2:20 – 3:00 (human-like) | ≤ 14 % | 42 – 65 % | 15 – 35 % without · 60 – 78 % with one saved | about 35 % | | horde / boss within 10 % |

**Before, RULES 14:** BEN never 4:16, boss reached 36 %, beaten 25 %, pink 16 %, 45,426 points · once 4:39, 50 %, 61 %, 20 %, 64,953 · crowd 4:36, 47 %, 28 %, 57,699 · boss 4:33, 45 %, 73 %, 61,295. Human-like 2:32 – 2:34 on average, median 2:44 – 2:45, pink 21 %, 22,024 – 23,762 points.

**Every target holds.** Pressing in the horde and saving it for THE BOSS are 2 % apart. HOLD: 323,442 points (1.5 × the best of all runs, 215,628).
**THE HORDE** is met by every BEN and by about 80 % of the human-like runs, at 1:45 on average (1:40 – 2:06). About 75 % of the army is left after it without a RAMPAGE, 105 – 111 % with one. The better half is taken 66 – 69 % of the time.
**The math still pays:** over 400 seeds a player right 95 % of the time lives 4:37, 75 % 3:51, 55 % 3:10. The one who always takes the locked side lives 4:29 but scores a third less (32,000 against 49,000).

What the levers do (for the next balance): closer pairs broke two promises (18 of the 21 openings instead of all); bigger enemies, a tougher UFO, the army's curve hardly change a life; the ramp to full speed and the distance between an avalanche's rows do (+15 s for a little more room).

## What was built
- **THE GOLD GUN:** plate 88 × 88, the leader's own minigun in gold, drawn once from the same list of pieces his model is built from (`goldgun.js`). The side by where his last five drags started; from the middle (170 px) to its place; TAP! under it until he has pressed it once in his life; the count makes room on both sides.
- **THE UFO's TARGET** (`target.js`): white, four broken arcs + ticks; at the lock one white flash, then thick red with four corner marks. 54 → 60 ticks. MOVE! in the first three runs. A miss: a burst and a scorch.
- **PINK:** a third smaller, half as fast, as many groups; the first group of a run always dies if he faces it; half the light on its hits.
- **THE HORDE** (`horde.js`, `hordeview.js`): eight rows, two halves, two numbers, "+43" in blue, its own state in the hash.
- **TWO SMALL RULES:** no pick counts for the next RAMPAGE while THE BOSS is there; the button takes no 61st press.
- **THE LAB:** `?show=rampage` (`&side=left|right`, `&at=ready|dim|pink|press`), `?show=target` (`&at=hit|miss|cracked`, `&zone=`), `?show=horde` (`&count=60|200|500`, `&at=gold`), `?show=crowd`.

## The proof
- **The rules** (`botblitz-horde.test.mjs`, `-hunters`, `-button`, `-hunt`; green on ONE core too): the horde's sum at 60, 200 and 500 and beyond; the centre left, right, exactly in the middle; a change of side between two rows; an army wider than its half; one last bot; a RAMPAGE before, in, late, never; a refresh in the middle; the server's replay; the lock tick, 60 ticks to the landing, a leader who leaves in time, one who doesn't; the side (five left, five right, mixed, none, a new run), a drag that crosses the middle. 291 BOT BLITZ tests.
- **The touch, with real touches** (`botblitz-press.mjs`, 32 checks): everything of P4F's, on both sides, from the middle to its place, three phones.
- **On the site** (`e2e-botblitz.mjs`, 82 checks): honest, locked phone, no signal, the rules, the board, loading, press. The friends' way in (42), lost graphics (31), files still loading (24), every file late, missing or broken (24 whole runs), the server (9 + 8), /admin (15).
- **SPEED** (390 × 844 at 3 ×, `--cpu 4`, alone): the horde with 500 bots, with and without a RAMPAGE, a missile over 500 bots, the combat scene: 60 fps, no frame over 20 ms. The gun's flight: none in 3 × 20 s. Inside the site with 300 and 500 bots: 59.9 fps, the longest frame 17.0 ms.
- **The gun had lost two frames** the first time it ever came on the right: once for a picture mirrored by css, once for a big picture the browser had never drawn. Now the right side has pictures of its own, and they lie there unseen (opacity 0.0019) from the start.
- **THE FIRST START**, against the live code of the same hour, in turn: 4G 2.1 – 2.4 s (live 2.0 – 2.2; P4E's table 2.70), again 1.3 s on the slow line. The slow line: 7.71 – 8.67 s, the middle of seven 7.78 (live 7.62 – 8.41; P4E's table 7.67): about 0.1 s more, for 18 KB more code.

## Fresh eyes
A subagent that had never seen the game got twelve pictures without a word.
- **The gold thing?** "A gatling gun, a power-up called RAMPAGE. I noticed it at once, and I'd tap it."
- **The white ring?** "A crosshair on me: the green ship is aiming." **The red one?** "The rocket lands here, get out. Instant."
- **Which half?** It took number minus captured bots by itself and picked the better half in all four pictures (190 / 172, 190 / 154, 138 / 133, 160 / 158). With the gold gun up: "tap RAMPAGE now".
- **Fixed after it:** a cracked leader's own red ring melted into the red target → it steps back while the target stands on him; the white ring was weak on a pale road → a wider navy edge; RAMPAGE touched the plate's edge → a little narrower.
- **Kept:** two sums are close on purpose; the numbers stand over the robots they count.

## The cloud
- Run 52174513309: nine jobs green, one red: `botblitz-test.test.mjs`, "EVERY RUN IS KEPT". The game and the server were right; the test asked for more than two pages of 6000 letters, and how many there are hung on how long six random runs' logs are. Measured: 8 of 60 tries red with the old rules, 3 of 60 with RULES 15, so it was there since P4D. Now each page size asks for what six rows always need (6000: two, 3000: three) and both hand out every row once: 12 rounds green.

- Run 52176642774 (172c189b, the fix of the first red): nine jobs green, that one too; one red in GLOW WORDS ANY TIME's browser test, green in the run before on the same game code. Its board is chance and had a Q in its first two letters: a Q is QU, so the test's "two letters" were three. The game was right. The test now takes two neighbours without a Q (the red case rebuilt: "bad" before, "short" now); its solo + match scenes, as the cloud runs them: 51 of 51 locally. Pushed without a tag: two cloud runs a pass is the limit.

## Calls made
- Clear side = two thirds of the last five starts; 3 of 5 is unclear and keeps the remembered side.
- On its way to its place the gun swings out to the side first, then down: the straight way led over the leader.
- It also skips the middle in an avalanche and once THE HORDE's numbers stand.
- MOVE! is a word of the page over the picture, like the other big ones.
- An avalanche's rows stand a little further apart (`AV.apart`) and full speed comes a little later (`FAST.over`): without it the lives were too short for the target. Pairs are not closer together.
- The game's code budget went from 840 to 900 KB and from 66 to 72 modules (it is 872 KB, 70: four new files).

## What gave
Nothing of the brief was cut; the sparkles and the scorch are in. The first start on a slow line is about 0.1 s behind P4E's table (above). A loss of one bot still says "−1 BOTS" (the word is one picture; seen by the fresh eyes, there since P3C).

## Not tested
A real iPhone (does he see the gun, does the target save him); WebKit; the live site.

## Real / placeholder
Real: everything above. Placeholder: none.

## OPEN FOR BEN
1. Did you see the gold gun without looking for it?
2. Did the red target save you?
3. Was THE HORDE fun, and is it still hard?
