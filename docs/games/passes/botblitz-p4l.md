# BOT BLITZ — P4L: THE GIANT (Dec 31, 2026)

Once a run, out of the second flood, a black giant with one big red eye rises and towers over the whole screen. He stomps left, right, left, faster every round; a blue plate freezes him; his feet and a knee are shot off, he sinks each time, and at the end the eye lies in front of the guns. No math in it. Plus four small fixes from the review of the flood. HIDDEN from everybody but the owner and the friends of his link. RE-PUBLISH: NO (database.rules.json untouched). **RULES 21, a fresh board (`botblitz-r21`).**
How it works now: docs/botblitz.md "THE GIANT" · "THE FLOOD" · "NO WAY BACK" · "THE UFO" · "THE SCORE". The owner's words: docs/games/plan.md "BOT BLITZ P4L".

## The balance table
500 runs a line (`scripts/botblitz-balance.mjs`). BEN = the test player tuned to the owner. "Unfair" = ended before THE BOSS by a squad he could not beat without a RAMPAGE.

**After, RULES 21:**
| | average life | median | past 6:30 | reaches THE BOSS | beats him | in hand at THE BOSS | unfair ends | average score |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| BEN, never | 6:25 | 6:21 | 30 % | 97 % | 41 % | 100 % | 2 % | 92,434 |
| BEN, once | 6:31 | 6:21 | 33 % | 97 % | 49 % | 0 | 2 % | 129,216 |
| BEN, crowd | 6:29 | 6:21 | 31 % | 98 % | 49 % | 23 % | 1 % | 129,076 |
| BEN, flood | 6:26 | 6:21 | 28 % | 98 % | 45 % | 21 % | 2 % | 113,662 |
| BEN, boss | 6:27 | 6:19 | 31 % | 97 % | 81 % | 89 % | 2 % | 131,663 |
| human-like, never | 3:53 | 4:02 | 0 | 19 % | | | 11 % | 44,902 |
| human-like, the other four | 3:59 – 4:05 | 4:04 – 4:07 | 0 | 20 – 24 % | | | 10 – 12 % | 53,300 – 60,200 |
| **the targets** | 4:20 – 6:05 | 2:30 – 3:45 (human-like) | ≤ 16 % | 50 – 95 % | 15 – 45 % without · 60 – 82 % with one saved | | ≤ 12 % | |

**Before, RULES 20** (P4K, the same script, 500 runs):
| | average life | median | past 6:30 | reaches THE BOSS | beats him | unfair ends | average score |
| --- | --- | --- | --- | --- | --- | --- | --- |
| BEN, never | 5:45 | 5:59 | 9 % | 87 % | 42 % | 12 % | 62,786 |
| BEN, once | 5:52 | 6:02 | 11 % | 91 % | 43 % | 9 % | 85,550 |
| BEN, crowd | 5:51 | 6:01 | 10 % | 89 % | 46 % | 10 % | 85,818 |
| BEN, flood | 5:48 | 6:00 | 9 % | 89 % | 43 % | 10 % | 77,216 |
| BEN, boss | 5:46 | 5:56 | 7 % | 89 % | 80 % | 9 % | 91,313 |
| human-like, never | 3:11 | 3:22 | 0 | 6 % | | 11 % | 26,419 |
| human-like, the other four | 3:23 – 3:27 | 3:28 – 3:32 | 0 | 8 – 9 % | | 11 – 14 % | 32,800 – 36,500 |

**What is outside a target, after about twenty tries:**
- **THE RUNS ARE TOO LONG.** BEN's average is 20 to 26 s over the line and 28 to 33 % of his runs pass 6:30 (16 asked); the human-like player's middle run is 17 to 22 s over. The reason is THE GIANT himself: his half minute ends nobody (the brief), and he took the place of beats that did. Tried: bigger squads from 3:10, 3:30 and behind THE BOSS (up to 2.4 ×), the fair limit gone earlier, fewer beats, THE BOSS stronger and weaker, a squad on the first pair behind him. Each moved the length by less than 10 s or doubled the unfair ends.
- **BEN reaches THE BOSS** in 97 to 98 % (95 asked) and beats him without a RAMPAGE in 41 to 49 % (45 asked).
- **THE BOSS's health is a cliff:** 1,240 → 47 %, 1,246 → none at all for BEN without a RAMPAGE. It stays at 1,240.
- **What was won for it:** unfair ends fell from 9 – 12 % to 1 – 2 % (BEN). For the human-like player they had risen to 16 – 20 % in the first version; a little more gray to dodge and a little less pink behind THE GIANT (`DEAL_LATE`) brought them to 10 – 12 %.

**What ends the runs:** BEN's: pink 88 to 91 %. The human-like one's: gray steel 42 to 45 %, pink 14 to 17 %, THE UFO 12 to 14 %, THE BOSS 7 to 11 %, rocks 7 to 10 %, THE BRUTE 7 to 9 %.
**HOLD** went up from 322,260 to 414,830 points: 1.5 × the best of BEN's runs (276,551). A kill pays a point now, THE GIANT 1,000.

**HIS ARMY NO LONGER COLLAPSES** (the middle army of 70 BEN runs, one RAMPAGE each):
| | 2:30 | 2:50 | 3:10 | 3:20 | 3:30 | 3:40 | 3:50 | 4:00 | 4:10 | 4:30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| RULES 20 | 680 | 495 | 964 | 725 | **44** | **55** | 213 | 117 | 237 | 774 |
| RULES 21 | 753 | 475 | 516 | 581 | 905 | 596 | 380 | 356 | 243 | 365 |

## THE GIANT in numbers
200 fights a line (`botblitz-balance.mjs --giant 200`), alone in the lab's scene:
| | bots | hits | plates | pieces (4 = the eye too) | beaten | time | bots after |
| --- | --- | --- | --- | --- | --- | --- | --- |
| BEN | 1 | 0 | 3.0 | 4.0 | 100 % | 22.9 s | 51 |
| BEN | 30 | 0 | 3.0 | 4.0 | 100 % | 22.9 s | 80 |
| BEN | 200 | 0 | 3.0 | 4.0 | 100 % | 22.9 s | 250 |
| BEN | 1,000 | 0 | 3.0 | 4.0 | 100 % | 22.9 s | 1,250 |
| BEN | 2,000 | 0 | 3.0 | 4.0 | 100 % | 22.9 s | 1,999 (the most there is) |
| human-like | 1 | 2.4 | 2.6 | 3.3 | 68 % | 21.7 s | 35 |
| human-like | 30 | 2.5 | 2.3 | 2.8 | 51 % | 20.6 s | 49 |
| human-like | 200 | 1.7 | 2.1 | 2.6 | 48 % | 20.3 s | 186 |
| human-like | 1,000 | 1.7 | 2.1 | 2.6 | 48 % | 20.3 s | 913 |
| human-like | 2,000 | 1.7 | 2.1 | 2.6 | 48 % | 20.3 s | 1,767 |

**In whole runs:** BEN meets him in all of them and beats him in all of them. The human-like player meets him in 79 to 86 %, is hit 1.9 to 2.0 times in seven stomps (1 to 3 asked), beats him in 45 to 47 % (30 to 50 asked); in the way of pressing that saves RAMPAGE for a flood 67 %, because RAMPAGE takes one piece at once.
**When:** he rises between 2:41 and 2:52. The floods stand at 0:39, 2:40 – 2:52 and 4:04 – 4:23, the barriers at 1:56 – 2:13 and 3:30 – 3:50, THE BOSS at 4:32 (4:17 before; 4:40 was the latest asked).

## What was built
1. **HIS LOOK:** the owner's own model, cut into ten parts by a script in the repo (`scripts/build-botblitz-assets.py --only=giant`), its pictures thrown away: 129 KB. Black, a pale outline, one red eye that is white-hot in the middle, red joints. His head stands behind the score, the eye at y 160 on a tall phone and 125 or less on a low one. Three clear steps down (160, 216, 271, 338).
2. **THE FIGHT:** `giant.js` (the rules), `giantview.js` (the picture). Everything of the brief: the rise, the seven stomps, the red half, the wave, the plate, the ice, the number on the piece, the eye, the prize, the walk over the army.
3. **THE FOUR FIXES:** a point a kill and the white flash (flood, groups, ambush, barrier, squads) · 2.4 s and more to read a barrier's numbers · THE UFO's beam takes half of the army at most (`UF.most`, a hashed field), one pair at most red on both sides between 3:10 and 3:30 · the pair behind a flood is blue on one side at least.
4. **STRAGGLERS** (not in the brief): when he falls early the road was bare for five to ten seconds. What is left of the flood comes in small groups until the next pair or ship.
5. **THE LAB:** `?show=giant` (`&count=30|200|1000`, `&round=1|2|3|eye`), a group NEW: THE GIANT; every old link works.
6. **THE KEPT RUNS** name him in the list of what came, and what his stomps cost.
Nothing of the brief was cut.

## The fresh eyes, word for word
Three new helpers, each alone, who knew nothing. Each saw the twelve steps of a fight won at 200 bots and the twelve of one lost.

**What is this?**
- One: "It is a crowd-shooter boss fight. My group of little blue robots (the number under them is how many I have) stands on a bridge, facing a huge black one-eyed robot on legs, with a mass of pink spiky creatures behind it."
- Two: "A huge black one-eyed robot with claw legs blocks the way, with a mass of pink spiky things packed behind it. It's a boss fight. In play A the legs get shot off piece by piece, then the eye is hit, it blows up, and I get +50 bots (200 to 250)."
- Three: "A crowd-runner shooter on a bridge. My blue-and-white round robots (about 200, the number under them) fire up the road at a huge black one-eyed robot on three legs, with a packed pink crowd waiting behind it."

**What must you do?**
- One: "Get off the half of the bridge that turns red with stripes, because a foot comes down there and kills some of my bots ("-23 BOTS", "-20 BOTS"). Also slide onto the blue tile when it appears, which seems to be on the safe side. Then the group shoots the legs off, and finally the eye. The dodging is clear. "Destroy the legs first, then the eye" I only worked out from the whole of play A."
- Two: "Get off the half of the road that turns red with stripes, because a leg is about to stomp there. That was clear, especially after "-23 BOTS". While dodging, keep shooting until its legs and then its eye are gone."
- Three: "Half of the road turns red with stripes, and a claw then slams there, so I must drag to the other half. That was clear at once, and "-23 BOTS" in play B confirms it. I also have to shoot the giant to pieces, but nothing says where to aim."

**What does the blue thing do?**
- One: "I think you drive your group over it, no tapping. The giant then turns pale ice-blue and stops, and all my shots bend towards one leg, which breaks."
- Two: "With the big word "FREEZE!" I understood it at once: it freezes the giant. It lies on the safe half, so I think you just drag your group onto it."
- Three: "I think you drive over it. The giant then turns ice blue, seems to stop, and my shots all bend to one limb and break it."

**Does it look fun?**
- One: "Mostly yes. The giant is really impressive, the red warning is easy to read, and freezing it, breaking off legs and blowing it to pieces looks satisfying. My doubt is that it looks repetitive: red half, go to the other half, freeze, again."
- Two: "Mostly yes. The giant is big and menacing, the freeze look is great, legs coming off is satisfying, and the final explosion with +50 bots is a real reward. My doubt is that it looks like the same left/right choice several times over: red side bad, other side good."
- Three: "Mostly yes. The giant is big and menacing, the red warning is easy to read, the ice-blue change is striking, and the explosion with +50 bots looks like a real reward."

**What confused them** (all three unless told): the number on a leg could be damage done or health left · there is no bar for the whole giant · why the shots bend to a leg at some moments and fly straight up at others · a leg that turns red: hurt, or dangerous? · the pink crowd only stands there until he leaves · a lost fight ends unclear, his leg covers the army · "The word "FREEZE!" could be read as an order to me" (one) · a lost fight "looks more frustrating than fun" (one and three).
**What was changed because of the pictures:** before they saw them, the plate was hidden under the front row of an army that already stood in line. It is drawn over the crowd now. Nothing was changed after them: nobody needed a word of help, and what is left is a call for the owner.

## Calls made
- **He leaves one other big thing in his sector:** the avalanche if it is in it, else a hunt or the brute, MEGA BOT only if there is nothing else. All of them gone made the stretch before him empty.
- **A sector of his is 10 beats longer, not 7,** with the three the flood took; the sector with the first barrier is one longer (the empty beat before it).
- **More gray, less pink behind him:** 28 / 20 / 44 of a hundred (20 / 12 / 60 before).
- **A lone foot can be hit without a freeze** for one second after each stomp, as the brief says; so a player who misses every plate still takes a piece now and then.
- **THE BOSS's core** 1,240, the brute's stun 88 ticks (90): he was still getting up as the next pair lit.
- **The game's size line** (`tests/integration/game-budget.json`) 77 → 79 files, 990 → 1,070 KB (78 / 1,026).

## Tests changed on purpose
- `botblitz-hunt`: THE MATH IS THE GAME moved out into `botblitz-math`, word for word. Together they took 8.6 of a cloud job's 15 minutes, and runs are 12 to 22 % longer now.
- `repo-growth`: his model is a named row; the two skies left the list (`.webp` under 2 MB, never asked about), so its limit stays 25.
- `botblitz-hunt`: BEN past 4:30 in up to 98 % of the runs (88 before), the human-like middle run up to 4:10 (3:35): the lengths above.
- `botblitz-avalanche`: a pink squad on paper up to 5,000 behind 3:30 (3,100): the brief's bigger squads; the army he really has still sets each one until then.
- `botblitz-engine`: one red pair in twenty-seven that can turn blue (seventeen); the sectors' seconds; the bare beat before a barrier; the score's two new parts; MEGA BOT may stay away for 270 s where THE GIANT took his place; the largest − 1,200 (1,100), a bigger army.
- The beats and seconds that moved with THE BOSS (army, boss, start, late: the course `late-320`); `card-pass`: `botblitz-r20` is one of the retired boards.

## The proof
- **THE GIANT's own tests** (`tests/botblitz-giant.test.mjs`, 15): the whole fight at 1, 30, 200, 1,000 and 2,000 bots; every plate missed; every stomp hit and the run goes on; a refresh, a locked phone and a RAMPAGE in every phase; the hash; the bot dodges and takes the plate; nothing else inside over 200 runs; the server's replay = the phone's. With THE FLOOD's: 26 of 26 on ONE core. The changed files (barrier, stream, avalanche, army): 53 of 53 on one core.
- **All BOT BLITZ unit files** green on the final rules. **Server** (emulators): `botblitz-server` 9 of 9, `botblitz-test` 8 of 8.
- **Browser:** late, missing and broken files 27 runs · loading 24 · lost picture · press 45 · mix · the site's own path (honest, lock, line, rules, board, loading, press) · a friend's phone 42 · /admin 15 · the smoke test 48 of 48.
- **SPEED:** 390 × 844 at 3 ×, the processor 4 × slower, alone, 800 bots and the pink behind him, 34 s, six runs in two worlds: 59.9 fps, p95 16.8 ms, nothing over 20 ms after the first second (two single frames in all, both in the first second).
- **PICTURES:** 48 + 8 strips in `Downloads\NEON\botblitz-shots\P4L\`.
- **A BUG FOUND BY THE PROOF:** when his model came late or was missing, the run's note did not name him (every other enemy is named). Fixed (`stage.js`).

## Not tested
A real phone (heat, the thumb on the glass, the sound out of its speaker); whether it is FUN: the owner and his friends.
