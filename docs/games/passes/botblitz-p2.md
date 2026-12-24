# BOT BLITZ — P2: combat, guns, enemies, pickups + the P1 fixes (Dec 24, 2026)

Lab only, silent. RE-PUBLISH: NO (no rules touched, no database, no games-list row). The game's doc: docs/botblitz.md. The owner's decisions: docs/games/plan.md
"BOT BLITZ P2".

**THE OWNER'S ADD-ON (Dec 24, FINAL) came mid-pass and won over the prompt:** the shoot-up meter, the vault walls + the mag-pull were built, then replaced. This log = what shipped.

## What was built
- **THE P1 FIXES**: the count hangs UNDER the army at every size + in a swing · good gates ELECTRIC BLUE, bad ones hot RED · no day / night: ZONE 1 deep space, ZONE 2 Mars · you start
  as ONE bot.
- **THE HEART — MENTAL MATH**: + and − COUNT AS YOU SHOOT (glass, live, white at 0), × ÷ are LOCKED metal · TRICKY PAIRS (25 / 15 / 12 % apart, never under 10) · "+15 MORE" on the side you missed.
- **ROLLING ROCKS** (four lanes, a number each, amber cracks, one in five gold) in the vault walls' place.
- **THE GUNS**: pistol → rifle for good; the MINIGUN for 10 s with a draining ring, offered again later.
- **THE ARMY**: 115 bigger robots with gaps (bright blue, a bold white band, feet, an antenna) · its shape IS the rules' shape · the centre always moves 1.2 units or more each way.
- **FOUR ENEMIES**: the green jelly, the saucer, the walker (hops, a magenta ring), the magenta army in its own spiky shape. **THREE SPECIALS**: rockets, shield, arc laser = chain lightning.
- **FOUR MODELS** packed for phones (a helper; `scripts/build-botblitz-assets.py`): the saucer, the walker, the supply pod, the mothership (P3's, not loaded).
- **THE ENGINE CONTRACT**: a rules version, live gate numbers in the run, one list of 16 things, everything hashed. Two golden runs. THE LAB: zone, course, one enemy, rocks, gun, special …

## The speed (the beelink, 390 × 844 at 3×, `--cpu 4`, tier 2)
| what | zone | runs | fps | p50 | p95 | over 20 ms | draws | triangles |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `?stress=combat`, 3 s | 1 deep space | 3 | 60.0 – 60.1 | 16.7 ms | 16.8 ms | 0 % | 44 | 0.57 – 0.58 M |
| `?stress=combat`, 3 s | 2 Mars | 3 | 60.1 | 16.7 ms | 16.8 ms | 0 % | 27 | 0.29 – 0.30 M |
| THE TOUR played, 100 s (every enemy's first time) | 1 | 1 | 59.9 | 16.7 ms | 16.8 ms | 0 % (0 of 5,995 frames > 25 ms) | | |
| the same | 2 | 1 | 59.9 | 16.7 ms | 16.8 ms | 0 % (0 of 5,995 frames > 25 ms) | | |

No speed-fix round was needed. **The owner's iPhone is the real proof, not this throttle** (?stress=combat&fps=1).

## THE AUTOPILOT REPORT (200 runs each; report only, P3 tunes)
| who plays | median run | top 5 % | reach 9,999 |
| --- | --- | --- | --- |
| right 95 % of the time | 5:38 | 9:58 | 22.5 % |
| right 75 % | 2:20 | 4:43 | 0 |
| right 55 % | 1:25 | 2:20 | 0 |
| always the + / − side | 1:14 | 2:01 | 0 |
| always the locked side | 2:17 | 4:43 | 0 |

"Always the + side" is well below. **"Always the locked side" is NOT below the 75 % player** (far below the 95 % one): it lives as long, with a dwindling army. For P3. So is 9,999 at 95 %.

## Found late + fixed
- A supply pod could hardly be shot open (its number, 12 – 20, against the ~9 hits a big army lands on something that narrow): 0 – 30 % opened. It holds 5 – 7 now: over half, at every size. The same for the
  gold rocks (5 – 8). **A PLAIN rock mostly has to be dodged:** with the owner's two sets of numbers (40 – 60 on a rock at 300 bots; his hits per approach) an army that faces one lands 5 (rifle)
  to 9 (minigun) hits before it arrives. A huge army that can't dodge pays about 50 a rock. For P3's tuning: smaller numbers, or more hits on rocks.
- A far pod's "5" stood against a gate's "+20" and read "+205": its number + icon fade together now.
- A few late pairs were 9.96 % apart (rounded to 10): exact now.

## The fresh-eyes review (one reviewer, read-only, BEFORE the add-on) → one fix round
Fixed: the walker's ring is a solid purple band between dark edges (it washed to pink), and the army's own ring steps back while a blow is on its way · the crowd's bands
no longer join into stripes (each bot wears its own slant, a slimmer band) · a gate shot up a level turns white, swells and bursts · a big front fires more shots,
its flashes last longer · zone 1's bolts keep a cyan edge instead of melting into white · a shut vault's number is out, a lit LOCK before it · the green enemy has two dark
eyes · numbers stand higher over the walker + the jelly; the hulls keep their colour when hit · the magnet's icon is tilted with cut tips (it read as the letter U) ·
rockets about 1.7 × the size with an orange trail; the shield stands clear of the army · a lone bot is a fifth bigger, without the ring across it, its flash rides with it ·
× : the inner frame is lit; ÷ : a wider split · the enemies leave before the end card; the shoot-up meter's ends are slanted (they rounded off into a capsule).
Found in the wide check + fixed: the special's tag stood on the count for one frame after the count changed.
Not changed: 10 – 15 % more room between the bots (their spread is the rules' width) · the antenna's dot in a crowd (hidden on purpose since the redesign: at that size it is a speck).

## The cloud
The first tagged push (62f17143): every job green but "rules + /api + room races", red on ONE case that is not this game's: server.test "SIDEWAYS — THE HOLD + THE CAP". Its test road is
made from the clock, and on that one the test's driver crashed at corner 18, too early to be measured (40). Rebuilt here from the log's own match id, then the FIXTURE was fixed (no game or
server code): docs/testing.md "A FIXTURE MADE FROM THE CLOCK CHECKS ITSELF". The second run (d1ad17e8): green, all nine jobs.

## Calls made without asking (each follows the owner's rules)
The centre's top speed is 1,120 a tick, not "about 900" (an 80 ms swipe reaches 1,117) · 115 bodies drawn at most, not 300 (item 10: robots with clear gaps) · a hit on a gate is worth
more from about 1:00 on, by distance · early wrong picks are 70 / 30 / 0 mild / painful / deadly, not 85 / 15 / 0 · ÷ floors · one special slot · gold rocks + pods hold small numbers · the saucer
leaves after 2 beams, the walker after 3 stomps · the end card says what ended the run in a word or two (a rock: FLATTENED) · gate numbers are drawn over everything; an enemy's number fades while it would
lie on a gate's sign · the combat proof tops its army up, so it never ends.

## Real vs placeholder
Real: the rules + their replay, the live gates, the tricky pairs, the guns, the rocks, the enemies, the pods, the strays, the picture, the end card. Placeholder: the plain ramp after the tour (P3's endless
sectors replace it), the mothership (packed, not in the game), YOUR TABLE is empty, SHARE says SOON, no sound (every event has its hook), nothing counts.
