# BOT BLITZ — P4F: THE GUNS + THE BUTTON (Dec 26, 2026)

Green and pink can be shot dead, RAMPAGE waits for your own tap, THE BOSS is harder, the army saves you once a run, the gray drums have spikes, the first runs explain themselves in three short labels, and the owner's three new sounds are in. HIDDEN from everybody but the owner and the friends of his link. RE-PUBLISH: NO (database.rules.json untouched). **RULES 14, a fresh board (`botblitz-r14`).**
How it works now: docs/botblitz.md "RAMPAGE" · "THE BUTTON" · "THE LABELS" · "THE ENEMIES" · "THE GUNS" · "THE ROLLING ROCKS". The owner's decisions: docs/games/plan.md "BOT BLITZ P4F".

## The balance table
500 runs a line, the final rules. "Dead" = of the groups he faces: counted by those that stood before him / by those he shot at. BEN = the test player tuned to the owner; "once" presses at once, "crowd" when a green or pink group of 60 or more is in reach, "boss" saves it from 3:00 on for THE BOSS's open core; the last two press 0.5 s late.

| | average life | median | past 6:30 | reaches THE BOSS | beats him | green dead | pink dead | average score | presses |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| BEN, once | 4:39 | 3:55 | 9 % | 50 % | 61 % (*) | 52 / 44 % | 20 / 24 % | 64,953 | 3.3 |
| BEN, crowd | 4:36 | 3:53 | 9 % | 47 % | 28 % (none left for him) | 64 / 66 % | 30 / 39 % | 57,699 | 2.7 |
| BEN, boss | 4:33 | 3:50 | 10 % | 45 % | 73 % (saved for his core) | 63 / 58 % | 27 / 33 % | 61,295 | 2.4 |
| human-like, once | 2:34 | 2:45 | 0 | 0 | | 61 / 51 % | 23 / 25 % | 23,762 | 1.3 |
| human-like, crowd | 2:32 | 2:45 | 0 | 0 | | 70 / 68 % | 32 / 35 % | 22,800 | 0.9 |
| human-like, boss | 2:32 | 2:45 | 0 | 0 | | 69 / 66 % | 31 / 35 % | 22,758 | 0.8 |
| **the targets (BEN)** | 4:20 – 5:00 | 2:10 – 2:55 (human-like) | ≤ 12 % | 42 – 60 % | 15 – 35 % without · 60 – 78 % with one saved | ≥ 50 % | ≥ 22 % | | |

(*) Who presses at once wins 45 % of the few fights (20) he plays without a press, 75 % of those in which one falls into a core round.

**Every target holds, with two notes.** Pressed at once, pink is 20 % by the stricter count (24 % of those he shot at), and green 44 % by the other one (52 % by the stricter): both ways of counting are in the table. Before this pass (BEN, 200 runs): 0 to 1 % of the groups died, 47 % of the boss fights were won. HOLD: 293,847 points (1.5 × the best of the 500, 195,898).

**Saving it must pay (rule 5).** Pressing at once scored more on average than waiting, because picks did not count meanwhile. Now they go on counting, tried at every size:

| picks that count while it waits | "at once" is ahead of crowd / boss by | the boss, beaten with one saved |
| --- | --- | --- |
| none | 15 / 10 % | 70 % |
| up to 3 | 12 / 8 % | 69 % |
| **up to 4 (built)** | **10 / 5 %** | **70 %** |
| up to 5 | | 89 – 90 % |
| up to 6 (the brief) | | 89 % |

With five or six a second RAMPAGE stands ready inside the boss fight, far over the target (78 %). On the final course the gap is 13 / 6 %.

## What was built
- **THE GUNS:** a hit on green or pink takes 3 to 10, by the size of the army; × 3 in a RAMPAGE. Gates, rocks and THE BOSS as before.
- **THE COURSE** expects him to keep a whole pair (`KEEP` 100). That alone made × the safer pick: some of its − partners could never turn blue any more. Those pairs are now written for a smaller of the three armies: the locked side is wrong 53.2 / 48.0 % of the time (52.6 / 51.1 before).
- **THE BUTTON:** bottom left, gold, a minigun. It stands still when ready, pulses when something is in its reach, is dim when it can't be pressed. It fires as the finger lifts; a drag may start on it; a second finger may tap it.
- **A PRESS IS PART OF THE RUN:** behind one dot in the packed log. The phone, the server's judge, the watch of the kept runs and the scripts all read it; a forged one is refused.
- **WHAT YOU SEE:** pink thins out from its front row and bursts; two rings of eight spikes on every gray drum, bright steel with red tips; shots bounce off the drum's front; SHOOT GREEN! · SHOOT PINK! · DODGE SPIKES! and TAP! in a player's first three runs; 1 SAVE LEFT; THE BOSS WAS 38 SECONDS AWAY is bigger; five lines with small pictures in HOW TO PLAY.
- **THE SOUNDS:** the new BOT BLITZ, HE'S GETTING AWAY!, the button's own sound. A press ends whatever the announcer is saying: RAMPAGE! always wins. Every other sound file is byte for byte the old one.
- **THE LAB:** `?show=rampage` (`&at=ready|dim|pink|green`), `?show=crowd` (`&count=`), `?show=spikes`, `?show=labels`.

## The proof
- **The rules:** what a hit is worth at 1, 89, 90, 269, 270 and 5,000 bots; gates untouched by it; every moment the button can and can't be pressed, one tick before and after; a ship, MEGA BOT, an avalanche and THE BOSS arriving while a RAMPAGE runs; one save, then none; the double ship with a RAMPAGE that was never pressed; the log with 0, 1 and many presses; forged presses refused. Golden runs, hashes and the recorded proof runs are new, on purpose.
- **The touch, with real touches** (`botblitz-press.mjs`, 23 checks): a tap; held and dragged; a second finger while the first steers; a tap the moment it appears; a thumb that rests on it; two quick taps; the space bar; not now; its place at 390 × 844, 402 × 676 and 375 × 667; reduced motion.
- **On the site** (`e2e-botblitz.mjs`, 82 checks, 14 of them the new scene `press`): the button filled in a real run, a refresh while it waits, a tap, a refresh in the middle of the RAMPAGE, the graphics lost, then the server's replay = the phone's score, PLAY AGAIN without it. The friends' way in (42), /admin (15), lost graphics (31), files still loading (24), every file late, missing or broken (24 whole runs, the same run to the last number), the server's tests (9 + 8).
- **SPEED** (390 × 844 at 3 ×, `--cpu 4`, alone): an avalanche with spikes, 500 bots, THE BOSS, his core and the combat scene: 60 fps, no frame over 20 ms. 500 bots inside the site: 59.9 fps, one frame of 839 shown twice.
- **RAMPAGE into 340 pink had lost frames:** eight in its first second, one of 184 ms. The browser painted the button (cut corners, icon, word) again as its pulse began and as it went, and the word RAMPAGE! as it came. Now the button is three small pictures painted once, the word stands ready like the other big ones: in 22 s with several presses one or two frames are shown twice (33 ms), all in the first 0.7 s of a freshly opened page, none later. The brief's "nothing over 20 ms" holds from there on, not in that first moment.
- **THE FIRST START:** on 4G 2.68 s (P4E 2.70), the second one 1.59 s (1.73). On the slow line, old and new code in turn, three times each: 6.92 before, **7.16 s** now, 0.24 s more (10 KB more code); P4E's own table says 7.67. One earlier series read 8.45 s for the new code (7.6 to 9.2, the line itself was slower).

## Fresh eyes
A subagent that had never seen the game got eleven pictures without a word.
- **What do you shoot, what do you dodge?** Green and pink, "the big words tell me, and their numbers look like how many are left". The gray rollers: dodge, "spikes, red, no number".
- **The gold thing?** "A button with a big gun: a stronger attack." It would tap it "when a big group is close", and "save it on an empty road". Pink thinning out: "yes, they are dying".
- **Weak:** (1) dim or bright, and no visible reason → **fixed in the lab:** its picture had an empty road; now the avalanche it waits for is there, as in a real run. (2) nothing showed that shots do nothing to gray → **fixed:** the sparks flew off behind the drum, where nobody saw them; now off its front. (3) faded numbers (a far 340, the first moments of a scene): they fade in, kept.

## Calls made
- Up to FOUR picks count while the button waits, not six (above).
- The × pairs' second try in `course.js` (above).
- The spikes are a little bigger than the brief's numbers (foot 0.34 across, 0.40 out): at 0.28 they read as rivets.
- The light goes out under a thumb that rests on the button: it would not fire any more.
- A tap that comes up to 0.2 s before the button can be pressed is kept.
- A press cuts any announcer line, not only HE'S GETTING AWAY!, which is left out when it would come over 0.6 s late.
- `?show=rampage` was a moment of the real course; it is the button's own scene now.
- The game's own code budget went from 820 to 840 KB (it is 828: two new files, the button and the labels).
- The sounds' size limit went from 1,080 to 1,110 KB (two more files).
- After a refresh a label shows only for a kind that is not already near.

## What gave
Nothing of the brief was cut. The pictures of HOW TO PLAY and TAP! are in.

## Not tested
A real iPhone (his thumb on the button, two fingers in Safari); WebKit; the live site.

## Real / placeholder
Real: everything above. Placeholder: none.

## OPEN FOR BEN
1. Does the button feel right under your thumb?
2. Can you see pink and green die?
3. Was THE BOSS hard but fair?
4. Next, your order: you play it once, then your friends get the link, then you decide about the daily.
