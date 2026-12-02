# FREEFALL ENDLESS — no finish, no clock, in every mode (Dec 1 2026)

The owner (Dec 1): "The one time someone gets to 400, the game must not end because of an arbitrary rule." A run ends ONLY when the player
goes out — solo, matches and the daily. The decisions: `docs/games/plan.md` "FREEFALL — ENDLESS (Dec 1)". The standing doc: `docs/freefall.md`
"ENDLESS". **RE-PUBLISH the rules: NO** (the `rs` leaf already takes any `[a-z0-9-]{1,16}` id; the chunk index ≤ 9999 and the 3-hour write
window already cover a 30:00 run; the daily's try is server-written).

## WHAT CHANGED
- **THE DEEP ROW** (`tuning.js` `RULE_SETS.deep`): the classic row's numbers, every mode `finish: null`, `capTicks` = THE CEILING. `RULES_DEFAULT`
  = 'deep' (every new run names it); `RULES_LEGACY` = 'classic' (a run / log / node / try that names NO set — the engine, the tower, the judge,
  `matchRules` all read it so). Classic is unchanged: floors 0 … 360 are identical on both rows; a classic log replays as it always did.
- **THE TRENCH RAMP** past floor 360 (where classic levels off at red 8 of 12, one 1-slice hugged gap, two movers): THE FAR GAP (the gap ≥ 128
  units a deep lap round from the gap above, up to 1536 — through the twist, which every fairness check already reads) · red gathers round the
  gap (rings 2 · 3, 32 + 16 256ths a lap) · moving red a tick faster a lap down to 30. **The first try (the ring alone) barely moved the bots**
  (GREAT 1.6 → 2.0 % a floor at 700): their deaths are a long aim at a red-flanked gap (2,000 deep deaths classified: 99.8 % on a bounce,
  beside the gap) — so the far gap is the lever that makes that aim longer, a little more each lap.
- **THE MATCH** settles at the last out (the director's own `endedFor`; the ceiling only a last resort); the WRAP's clock / tick / bell removed;
  the depth rail grows past 200; the stage, the ghosts, WATCH and the host's mirror judge play the match's rule set.
- **THE DAILY**: the try's `rs` server-written at its START; the judge / the leg window / the resume / the phone read it; the histogram's
  buckets run to floor 600; the share card shows real floors; DAILY POINTS unchanged.
- **THE WORDS**: THE BOTTOM's gold band = THE BOTTOM (a pass-through moment); `cap` = OFF THE CHARTS; HOW TO PLAY's line; the points table's label.
- **THE INBOX** (Dec 1 — TO FREEFALL + HIGH RISE — NEXT PASS, FREEFALL's half): a HELD run's end card says YOUR SCORE IS BEING CHECKED under
  YOUR BEST (`endscreen.js#checked`, from the server's `hd`). HIGH RISE's half stays OPEN for HIGH RISE's next pass.
- **THE BUDGET**: FREEFALL was 4 KB over its line after Group 1; the clock's removal + eight long notes of stage.js moved to docs/freefall.md
  (`stage.js#94 … #101`) took it to 608 / 610 KB — never raised.

## THE SIMS (no stop floor — `node scripts/freefall-sim.mjs 4000 --endless`; solo, 4,000 seeds a bot a row)
| row | bot | floors p50 · p90 · p99 · max | minutes p50 · p90 · p99 · max | red · dark · made · cap |
| --- | --- | --- | --- | --- |
| classic | sloppy | 64 · 95 · 117 · 134 | 0:50 · 1:17 · 1:36 · 2:00 | 3999 · 1 · 0 · 0 |
| deep | sloppy | 64 · 95 · 117 · 134 | 0:50 · 1:17 · 1:36 · 2:00 | 3999 · 1 · 0 · 0 |
| classic | good | 135 · 160 · 181 · 215 | 1:40 · 2:05 · 2:26 · 2:52 | 4000 · 0 · 0 · 0 |
| deep | good | 135 · 160 · 181 · 215 | 1:40 · 2:05 · 2:26 · 2:52 | 4000 · 0 · 0 · 0 |
| classic | great | 241 · 348 · 487 · 717 | 3:10 · 4:37 · 6:19 · 9:17 | 4000 · 0 · 0 · 0 |
| deep | great | 241 · 348 · 469 · 678 | 3:10 · 4:37 · 6:15 · 9:06 | 4000 · 0 · 0 · 0 |
| classic | human | 150 · 183 · 211 · 243 | 1:57 · 2:29 · 2:54 · 3:31 | 4000 · 0 · 0 · 0 |
| deep | human | 150 · 183 · 211 · 243 | 1:57 · 2:29 · 2:54 · 3:31 | 4000 · 0 · 0 · 0 |

20,000 GREAT seeds: deep p99 474 floors / 6:21, max **708 / 9:52** · classic p99 494 / 6:28, max 854 / 11:06. Only the GREAT bot goes past
360, so only its tail moves; the ramp keeps rising past it — the GREAT bot's hazard a floor: 1.94 % at 400 · 2.48 % at 500 · 4.21 % at 700 ·
5.44 % at 900 (classic ≈ 1.6 % flat). No bot ever reaches the ceiling; the dark ends 1 run of 4,000 (SLOPPY), red the rest. The unit test
(`tests/freefall-sim.test.mjs` "ENDLESS", 2,000 seeds) pins: no `cap`, no `made`, ceiling ≥ 3× every bot's longest, GREAT p99 < 600 floors /
8 min, the deep tail ≤ the classic tail, SLOPPY / GOOD / the human identical on both rows.

**Fairness to the ceiling:** the outside proofs (`tests/freefall-tower.test.mjs`) on the deep row, 120 seeds down to floor 1,400 (past every
knob's bound — far 840 · pace 960 · ring 1000), every mover stand, angle by angle on a share: green. The generator's own checks
(`towerSweep`) on 6 towers from 361 to 6,000 (33,840 floors, 812,160 stands): 0 unfair.

## THE CEILING = 30:00 of play (108,000 ticks) — and why
- **3.0× the longest bot run** of 20,000 GREAT seeds (9:52) — 3.3× over the 4,000-seed table (9:06). A still ball is caught in ≤ 8 s, so the only
  way to the ceiling is to keep falling ~6,000 floors deep. Never felt; named OFF THE CHARTS if it ever happened.
- **The proof node:** the longest bot run (9:06, floor 678) = 9,675 log entries, 30,664 packed chars; as its phone sends it at a bot's pace
  0.64 chunks a second → **≈ 1,150 chunks at 30:00** (a finger moving every tick: ≤ 4 a second → ≤ 7,200) — the rules allow 10,000 (`$i` ≤ 9999).
- **The server's replay:** 4.6 ms for the 9:06 run on the Beelink → ≈ 15 ms at 30:00; the SORE LOSER's prefix search (≤ 14 replays) ≈ 0.25 s —
  well inside a Vercel function. The largest log there can be (108,000 entries) is refused in under a millisecond.
- **The phone's log memory:** `MAX_LOG` 108,000 entries — unchanged (it was solo's 30:00 cap already).

## THE NETWORK — long matches vs Spark (F4B's measured busy-player rates × the bots' live minutes, 200 rooms of 8 a row)
| room | classic: MB down a match · the match's length p50 / max | deep: MB down · p50 / max | Spark 10 GB (deep) |
| --- | --- | --- | --- |
| mixed (2 great · 2 good · 2 human · 2 sloppy) | 2.25 · 2.6 / 2.9 min | 2.52 · 3.7 / 7.3 min | ≈ 4,050 a month |
| real-ish (6 human-paced · 2 good) | 2.43 · 2.4 / 2.9 | 2.44 · 2.4 / 3.7 | ≈ 4,200 |
| all GREAT (the worst) | 3.18 · 2.6 / 2.9 | 4.27 · 4.8 / 7.4 | ≈ 2,400 |

An out player stops writing, so the cost follows the LIVE player-minutes; nothing was trimmed (the chunk rate untouched).

## THE HOLD + THE COPYCAT past 200
4,000 honest runs a bot on each row: 0 held — the longest no-bounce run 21 (line 40), the fewest bounces a floor past 200 0.65 (line 0.30); the
perfect scripts are held on both rows, solo + match (`freefall-fixc.test.mjs`). THE COPYCAT, 60 honest rooms of 8 (1,680 pairs) on each row:
most alike 14 in a row (line 30), 70 % shared (line 90 %), 0 called a copy. Nothing changed.

## FOUND BY THE E2E (fixed in this pass)
- **A RACE AT THE MATCH's START:** `matchRules` read the first GO's node before its `rs` had landed (it is written right behind the GO) → "none =
  classic" → ALICE's phone played the classic row and FINISHED at 200 while the server judged her on deep (201, dark). Now a match whose first GO
  names no set yet = the default; the phone's own run always plays what its own node names. (Before ENDLESS the race was invisible: both
  answers were classic.)
- **THE PAGE's REPLAY = LIVE self-check** replayed with no set named (= classic) → a false "REPLAY ≠ LIVE" on the console; it names `run.rules` now.

## THE RUNS (local, the Beelink — the pass's own emulators + serve.mjs --emu)
- unit `node --test tests/*.test.mjs`: **3,119 / 3,119**
- `/api` `server.test.mjs` **83 / 83** · `daily-freefall.test.mjs` **11 / 11** (the try's `rs`)
- `freefall-play.mjs --endless` **32 / 32** (the shots: `Downloads\NEON\freefall-endless\`) · the default test-page suite **191 / 191** (its classic-finish block retired: `--endless` checks the new truth)
- `e2e-freefall-match.mjs --fast` 127 / 130 in the full run → part A alone **105 / 105** after the fixes (the race, the desynced hands), part D
  alone **19 / 19** (S15 — a slept page clock — red once under load, green alone), part E 6 / 6
- `e2e-freefall-daily.mjs` **ALL GREEN** (the server's floors = the phone's on the deep row) · `e2e-freefall.mjs` 63 / 64 — the one red is the
  SHARED end-board's rows (9 vs the old 3-row window — `js/ui/end-board.js`, not this pass's; last changed by PRISM WRAP) · smoke **27 / 27**
- Shared files touched: `js/ui/help.js` (FREEFALL's own RULES entry only) · `js/core/daily-points.js` (the FREEFALL row's label — text) — no other
  game's suite run for them (the unit suite covers both).

## OPEN FOR BEN
1. **"Their own XP settles at their own out" — not built.** A match's XP is paid by PLACEMENT + the win (`ranks.js#matchXp`) in ONE progression
   transaction per player — the same machinery for every game — and the placement is only known at the last out. What IS true: an out player
   can leave at once; their queued report is counted with the match (nothing lost, nothing blocked), and the podium / winner / Call the Winner
   settle at the last out. Want a split payment (a "played" part at the out + the placement part at the end)? That is a progression change for
   all games — say so and it gets its own pass.
2. RE-PUBLISH: NO.
