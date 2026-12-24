# PAUSED (Dec 24, 2026) — WHERE BOT BLITZ P2 STANDS (remove this section when the pass is finished)

The owner restarted the desktop app mid-pass. Everything is committed LOCALLY on `main`; **nothing is pushed**. The text below this section still describes P2 BEFORE the
owner's add-on (vaults, shoot-up, mag-pull, 300 bodies): it has to be rewritten. The add-on's decisions: docs/games/plan.md "BOT BLITZ P2 — THE ADD-ON".
Working scripts + the draft tests: `C:\Users\benja\Downloads\NEON\botblitz-wip\` (a copy of the session's scratchpad; the .sh files still name the old scratchpad path `S=`).

**DONE — the P2 prompt:** Groups 0-7 built, reviewed by fresh eyes, one fix round, committed.
**DONE — the add-on (code):** 1 live + − gates, locked × ÷ · 2 tricky pairs (measured over 300 seeds) · 3 rolling rocks, walls gone · 4 "+15 MORE" · 5 timed minigun + ring ·
6 steering reach + speed cap · 7 rules version, one hashed list of 16 · 8 bolt pool, warm-up, batched losses · 9 magenta stomps, the walker hops · 10 bigger robots with
gaps (at most 115 bodies drawn) · 11 spiky rogues · 12 rockets, shield, chain lightning · 13 the autopilot report. Looked at only at 390 × 844, both zones, at tier 2.
**Speed, measured on this code:** `?stress=combat`, 3 runs a zone, cpu ×4: 60.1 fps, p50 16.7, p95 16.8, 0 % over 20 ms; 44 draws / 0.57 M triangles (deep space),
27 / 0.29 M (Mars). No speed-fix round used. A hitch at the first enemy was not measured on its own.
**The autopilot report (200 runs each; median · top 5 % · reach 9,999):** right 95 %: 5:05 · 9:25 · 5 % | 75 %: 2:01 · 4:32 · 0 | 55 %: 1:14 · 2:20 · 0 | always the + side:
1:14 · 1:50 · 0 | always the locked side: 2:15 · 4:19 · 0. So "always locked" is well below the 95 % player but NOT below the 75 % one (P3 tunes; say so in the summary).

**NOT DONE:**
1. TESTS. `tests/botblitz-engine.test.mjs` (+ probably `botblitz-lab.test.mjs`) is RED: it still imports the old rules (`canUp`). The new one is drafted in `t1.js` + `t2.js`
   (joined: 14 pass, 2 fail — "several add up" in the rocks test, one check in the pods test; NOT yet known whether the test or the rules are wrong). Two draft tests take
   26 s and 13 s: find out why. Still to write: the course (tricky pairs, tour, rocks, aims), the replay, the golden runs, the hash; the lab test. Then re-record
   `tests/fixtures/botblitz-golden.json` (`gold.mjs`).
2. LOOK. See the thinner minigun ring + the brighter dim gate, a gate at exactly 0 (white), the flip, 1 / 10 bots, an edge at the rail; then all sizes incl. 1440 × 900.
3. SHOTS: update `final.sh` / `fin2.sh` / `sp.sh` (old kinds, mag), re-shoot, sheets + REVIEW.md in `Downloads\NEON\botblitz-shots\P2\`.
4. DOCS: docs/botblitz.md, this file, ROADMAP.md's P2 line; CLAUDE.md does not grow. `node scripts/build-file-hashes.mjs`.
5. FINAL: re-read ADDONS.md (1,669 lines at the pause) → the full unit suite → page-loads for the lab → the BOT BLITZ tests on one core → ONE push, its last commit carrying the ci tag →
   watch the cloud (one fix at most) → ADDONS.md "✓ DONE MARKS" (append only) → stop own servers (Ben's 5190 stays) → the summary with the three links → the push notification.

**CALLS TO NAME IN THE SUMMARY:** the centre's cap is 1,120 a tick, not 900 (an 80 ms swipe reaches 1,117) · 115 bodies drawn at most, not 300 (item 10) · a hit is worth more from
gate 22 on, by distance · the opening's wrong picks are about 70 / 30 / 0, not 85 / 15 / 0 · ÷ floors · one special slot · 'FLATTENED' for a rock · gate numbers are drawn over everything.

**NEXT STEP:** start `scripts/serve.mjs 5188`, run `t1.js` + `t2.js` joined as a test file, settle the two failures, finish the tests.

---

# BOT BLITZ — P2: combat, guns, enemies, pickups + the P1 fixes (Dec 24, 2026)

Lab only, silent. RE-PUBLISH: NO (no rules touched, no database, no games-list row). The game's doc: docs/botblitz.md. The owner's decisions: docs/games/plan.md
"BOT BLITZ P2".

## What was built
- **THE P1 FIXES**: the count hangs UNDER the army at every size + in a swing · the bots read as robots (a pale helmet, one bold white band at each bot's own slant, a
  blue belly, dark edges) · good gates ELECTRIC BLUE, bad ones hot RED · no day / night: ZONE 1 deep space, ZONE 2 Mars · you start as ONE bot.
- **FOUR MODELS** packed for phones (a helper; `scripts/build-botblitz-assets.py`): the saucer, the walker, the supply pod, the mothership (P3's, not loaded).
- **THE GUNS**: pistol → rifle → minigun, columns by the army's width, real damage on the first thing straight ahead · gun gates against bot gates · THE SHOOT-UP
  (a gate shot full goes one level) · THE VAULT (a wall before a strong gate).
- **FOUR ENEMIES** with their HP + a telegraph in their own colour: the green jelly, the saucer (its stolen bots rain back), the purple walker, the magenta army.
- **THE PICKUPS**: supply pods with rockets / arc laser / shield / mag-pull (one slot, a tag beside the count with a draining bar) · stray bots by the rails.
- **THE COURSE** `bb-test-2` = THE TOUR: 44 beats, two minutes, every new thing alone first, then the mixes. Two golden runs in one fixture.
- **THE LAB**: zone, course, one enemy at a time, start with, gun, special, speed, who plays, the two speed scenes.

## The speed (the beelink, 390 × 844 at 3×, `--fps 3000 --cpu 4`, `?stress=combat`, tier 2)
| zone | runs | fps | p50 | p95 | over 20 ms | draws | triangles |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 deep space | 3 | 60.2 – 60.3 | 16.7 ms | 16.8 ms | 0 % | 48 | 0.93 M |
| 2 Mars | 3 | 60.1 – 60.3 | 16.7 ms | 16.8 ms | 0 % | 31 | 0.48 M |
| 1, 20 s | 1 | 60.0 | 16.7 ms | 16.8 ms | 0 % | | |
| 2, 20 s | 1 | 60.0 | 16.7 ms | 16.8 ms | 0 % | | |

The scene: 300 bodies (+ the lifted + the lost: 471), a count kept between 5,000 and 9,999, the minigun, rockets AND the arc, every enemy, a wall, pods, strays. No
speed-fix round was needed; the bot still went from 916 to 592 triangles on the way. Three more runs a zone on the last code gave the same numbers.
**The owner's iPhone is the real proof, not this throttle** (?stress=combat&fps=1).

## The fresh-eyes review (one reviewer, read-only) → one fix round
Fixed: the walker's ring is a solid purple band between dark edges (it washed to pink), and the army's own ring steps back while a blow is on its way · the crowd's bands
no longer join into stripes (each bot wears its own slant, a slimmer band) · a gate shot up a level turns white, swells and bursts · a big front fires more shots,
its flashes last longer · zone 1's bolts keep a cyan edge instead of melting into white · a shut vault's number is out, a lit LOCK before it · the green enemy has two dark
eyes · numbers stand higher over the walker + the jelly; the hulls keep their colour when hit · the magnet's icon is tilted with cut tips (it read as the letter U) ·
rockets about 1.7 × the size with an orange trail; the shield stands clear of the army · a lone bot is a fifth bigger, without the ring across it, its flash rides with it ·
× : the inner frame is lit; ÷ : a wider split · the enemies leave before the end card; the shoot-up meter's ends are slanted (they rounded off into a capsule).
Found in the wide check + fixed: the special's tag stood on the count for one frame after the count changed.
Not changed: 10 – 15 % more room between the bots (their spread is the rules' width) · the antenna's dot in a crowd (hidden on purpose since the redesign: at that size it is a speck).

## Calls made without asking (each follows the owner's rules)
+ doubles when shot full, × one more, − halves, ÷ one less; ÷ 2, − 1 + the gun gates have no meter · one special slot for all four · running into a shut vault costs a
third (at least 3) and its gate stays shut · the saucer leaves after 4 beams, the walker after 6 stomps · a gun gate always shows the next level, or the gate's
other card for who has it already · 300 bodies kept (they spread + grow) · the end card says what ended the run in two words · bolts are drawn under the gates' numbers · an
enemy's number fades while it would lie on a gate's sign · the combat proof tops its army up, so it never ends.

## Real vs placeholder
Real: the rules + their replay, the guns, the enemies, the pods, the vaults, the strays, the picture, the end card. Placeholder: the test course (P3's endless sectors
replace it), the mothership (packed, not in the game), YOUR TABLE is empty, SHARE says SOON, no sound (every event has its hook), nothing counts.
