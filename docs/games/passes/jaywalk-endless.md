# JAYWALK ENDLESS — no clock in a match or the daily (course rules v3) · THE MOTHERSHIP a flyby · THE CEILING (Dec 2 2026)

The owner (Dec 1, via the city chat — the same rule as FREEFALL + HIGH RISE): a JAYWALK MATCH and THE DAILY end ONLY when the player goes out.
The decisions: `docs/games/plan.md` "JAYWALK — ENDLESS". The standing doc: `docs/jaywalk.md` "ENDLESS". **RE-PUBLISH the rules: YES** —
`Downloads\NEON\database.rules.dec2-jwendless.json` (one leaf: `rooms/{CODE}/jw/{match}/{uid}/cv` may be 3 — plus HIGH RISE ENDLESS's daily-leg
leaf, if that publish is still owed). Nothing breaks before it: a v3 phone's `cv` write is refused, its node names no version, and the server
reads "no cv on a v3 GO" as v3 (THE RULES-LAG fallback — `versions.js#runVersion`).

## WHAT CHANGED
- **COURSE RULES v3** from **2026-12-03 09:00 UTC** (the 4 am Eastern turn — `versions.js#CV3_SWITCH_MS`, the streak day `d20261203`): v2's
  course + the blackout to the tick (`course.js` reads `cv >= 2`); `tuning.js#MODES_V3` — a match / the daily: no cap, THE MOTHERSHIP's old tick
  as an EVENT (`ship`), THE CEILING (`ceil`, 30:00 = 108,000 ticks). Solo unchanged. `rulesOf` · `shipTick` · `endTick`.
- **Every replay path takes the run's own cv:** `createRun({ seed, mode, cv })` → `run.cv`; `replay` · `judgeRun` (cv 3 accepted, THE END CHECK
  for v2 + v3) · `logProblem` / `inputProblem` / `canLog` (v3's last tick = THE CEILING) · `holdStats` · `hopsOf` · the ghosts · the lab ·
  `victory.js` · `daily-run.js` · `jaywalk-tries.js` + `jaywalk-daily.js` (`cvOf(t.cv)` — the old `t.cv === 2 ? 2 : 1` generalised) ·
  `api/_lib/jaywalk.js` (`serverRow` / `verifyNode` carry 2 or 3).
- **THE MOTHERSHIP = A FLYBY** — the engine's `{ e: 'mothership' }` (`run.ms`, `feats.mothership` = the card); the view's warning → arrival →
  beam (the dark outside it ≤ 0.35) → **STILL IN · KEEP GOING** (gold, over his own kid) → she lifts away; no end screen, no pause, the world
  never freezes. The end screen: **STILL IN AT THE MOTHERSHIP** (match podium + the daily end card).
- **THE CEILING** — the engine ends a v3 match / daily run at 30:00 as it stands: `cap`, **OFF THE CHARTS**.
- **THE MATCH** — the podium at the LAST out; `capAt` on v3 = THE CEILING's moment (the last resort + the rescore window + `liveOf`).
- **THE DAILY** — a v3 try's window `z` = GO + 30:00 + 90 s (`jaywalk-tries.js#endMs`); lanes stay the score; DAILY POINTS unchanged; the FASTEST
  TO tabs stay; `jwScore` clamps the tick at 99,999 (lanes always rank first); the histogram's 5-lane buckets top out at 600 (as before — no
  human-like run went past 665).
- **THE FAR LINE** (THE HOLD, v3 match / daily): 1,300+ lanes = held (below).
- **The words:** HOW TO PLAY — "A MATCH has no clock. 6:00: the MOTHERSHIP flies by." (52 letters, the cap) · `cap` = OFF THE CHARTS · STILL IN ·
  KEEP GOING · STILL IN AT THE MOTHERSHIP · the lab's quiet clock says ENDLESS on v3. **No change** (still true): MADE IT TO THE MOTHERSHIP / THE
  FINISH LINE / the gold finish (a v1 / v2 row's own words), the card BEAM ME UP + its achievement ("Still in when the Mothership arrives").
- **The test switch:** `?emu&jwcv=0` / `JW_CV_SWITCH_MS=0` = the NEWEST rules from the start (v3); `jwcv3=` / `JW_CV3_SWITCH_MS` move v3's alone
  (`jwcv=0&jwcv3=Infinity` = v2); `setCvSwitch(Infinity)` = v1 always (the old unit cases), as before.
- **THE BUDGET:** JAYWALK's own graph 523.4 KB of its 530 line — 10 KB of long one-line comments in `view.js` + `night.js` moved to
  `docs/games/jaywalk-notes.md` ("JAYWALK ENDLESS — THE TRAILING NOTES"); every code line identical.

## THE SIMS (`node scripts/jaywalk-hold-sim.mjs 400 --endless` — v3, match + daily, to the player's own out; `--planner` · `--copy`)
| mode | skill | lanes p50 · p90 · p99 · max | minutes p50 · p90 · p99 · max | still in at THE MOTHERSHIP |
| --- | --- | --- | --- | --- |
| match | casual | 69 · 177 · 249 · 261 | 0:42 · 1:44 · 2:31 · 2:39 | 0 / 400 |
| match | good | 131 · 237 · 294 · 356 | 1:04 · 1:51 · 2:23 · 3:04 | 0 / 400 |
| match | great | 162 · 270 · 417 · 455 | 1:00 · 1:44 · 2:47 · 2:59 | 0 / 400 |
| match | elite | 203 · 289 · 445 · 537 | 1:04 · 1:41 · 2:38 · 3:00 | 0 / 400 |
| match | robotic | 211 · 315 · 462 · 551 | 1:04 · 1:45 · 2:34 · 2:54 | 0 / 400 |
| match | **ACE** (new — the sharpest, most cautious) | 221 · 357 · 576 · **665** | 1:24 · 2:20 · 3:53 · **4:43** | 0 / 400 |
| daily | casual · good · great · elite · robotic | (the match's within noise — max 254 · 331 · 504 · 595 · 581) | max 2:43 · 2:31 · 2:53 · 3:18 · 3:05 | 0 / 400 each |
| daily | ACE | 229 · 370 · 478 · 627 | 1:27 · 2:30 · 3:17 · 4:06 | 0 / 400 |

**The longest human-like run: 665 lanes, 4:43 (ACE, a match).** No human-like run of 4,800 was still in at THE MOTHERSHIP — on v3 as on v2 it is
the rare moment (H6A's word). Most runs end by a car (57–82 %), then the Blackbird / a train / a log's edge; the blackout itself took ≈ 2 % at most.
**The PLANNER** (`bot.js#steadyBot` — a course-reading look-ahead SCRIPT, 480 ticks deep): it outruns the blackout at its full pace —
**3,666–3,868 lanes, every run to THE CEILING** (12 / 12; before its fix it flinched at the ceiling's own end — `bot.js` now counts `cap` as lived).

## THE HOLD + THE COPYCAT ON LONG RUNS — the margins before (v2) / after (v3)
- **THE HOLD** (the line: 20+ waits, 65 % on one delay — UNCHANGED): v3 — **4,800 human-like runs, 0 held**, the highest share **46.2 %**
  (3,324 judged; v2 at the anti-cheat pass: 46 %) · **every script run with 20+ waits held — 1,642 / 1,642**, the lowest **83.3 %** (v2: 85 %); a
  script run short of 20 waits went 154 lanes at most (v2: 139).
- **THE PLANNER is NOT caught by THE LINE**: 12.7–14.2 % on its commonest delay (1,193–1,278 waits) — its waits spread like a human's. On v2 that
  did not matter (the cap stopped it at ≈ 360 lanes — inside the human range); on v3 it runs to 3,700+. **→ THE FAR LINE** (`hold.js#HOLD_FAR`
  **1,300 lanes** ≈ 2× the longest human-like run): a v3 match / daily run that far is HELD — XP paid, never refused, the board / cards wait on
  /admin's HELD LIST ("PAST THE FAR LINE"). Solo is untouched (its wall never speeds up). Pinned: `tests/jaywalk-endless.test.mjs` "THE FAR LINE".
- **THE COPYCAT** (the lines: 30 in a row alike, or 80 % of 80+ hops — UNCHANGED), 60 rooms of 12 (6 skills × 2) on one course:
  v3 — **3,960 honest pairs, 0 flagged**; the longest alike in a row **18** (line 30; v2 on the same tool: 14); **the most shared among pairs of
  80+ hops (the pairs the 80 % line judges): 53.5 %** — the 2nd 45.1 %, p99 26.5 % (v2 on the same tool: 41.9 % · 35.8 % · 26.7 %). The "69 %" of
  the anti-cheat pass (and 70.0 % / 81.8 % today) is the most shared of ALL pairs, short ones included — a pair under 80 hops is never judged by the
  share; the margin to the 80 % line is **26.5 points** on v3. Copies: ±0 60 / 60 flagged · ±1 56 / 60 · ±2 57 / 60 — every one not flagged
  DIED within 13–29 hops of its own (never a threat), as on v2.
- **No line moved.**

## THE CEILING = 30:00 (108,000 ticks) — and what it costs
- Never felt: no human-like run passed 4:43; only the planner reaches it.
- **The replay:** the planner's 30:00 log (4,465 hops, 3,702 lanes): **20–25 ms**; `verifyRun` 1–20 ms; THE HOLD's measure 77–87 ms; THE
  COPYCAT's hops 26–32 ms. **A whole match of 8 players all at 30:00** through `jaywalkMatch` (+ the copycat's 28 pairs): **2.2 s** on the
  Beelink (`api/report.js`' budget 10–15 s).
- **The proof:** ≈ 4,500 chunks a match node at 30:00 (one a hop, ≤ 8 a second — the rules allow 10,000: only 5.5+ hops a second for all 30
  minutes could pass 9,999; THE CHUNK CEILING `9 × seconds + slack` allows it) · ≈ 9.9 K packed characters · a daily try ≤ 1,800 chunks.
- `tests/fixtures/jaywalk-ceiling.json` (20 KB — the planner's match + daily logs) keeps the judge's 30:00 case fast in the unit suite.

## CALLS I MADE (yours to overrule)
1. **THE FAR LINE** (a new HOLD clause, 1,300 lanes, v3 match / daily only) — the sims showed a script THE LINE can't see running to 3,700+ lanes;
   held, never refused, one number (`hold.js#HOLD_FAR`).
2. **No card name on the play screen** — the flyby says STILL IN · KEEP GOING (ITEM NAMES ONLY TO OWNERS: the run may not count); the card itself
   comes on the podium's reveal as ever.
3. **The beam's dark at 0.35** during the flyby (it was 1.0 at the v2 finish) — the lanes stay readable while the blackout runs at full pace.
4. **No cv on a v3 GO = v3** (the rules-lag fallback) — nothing is gained by leaving it out.
5. The end screen's **STILL IN AT THE MOTHERSHIP** line for a v3 run that saw her (the match podium + the daily end card).
6. The histogram keeps its 600-lane top bucket (no human-like run passed 665).

## THE RUNS (local, the Beelink — the pass's own emulators + `DAILY_TEST=1 JW_CV_SWITCH_MS=0 serve.mjs --emu`; `JW_CV=0` = v3 on the pages)
- unit `node --test tests/*.test.mjs`: **3,137 / 3,137** (JAYWALK's 389 — `tests/jaywalk-endless.test.mjs` new: 10)
- the sims: `jaywalk-hold-sim.mjs 400 --endless` (4,800 human-like + 2,000 script runs) · `60 --endless --copy` + `60 --copy` (v2 on the same
  tool — the before) · `6 --endless --planner` · the ceiling fixture + an 8-player 30:00 match timed
- `e2e-jaywalk.mjs` **123 / 123** + `e2e-jaywalk-match.mjs` **124 / 124** side by side (v3 — 8c: the run still in at the flyby plays on to its
  own out "RUN DOWN BY A VAN", 498 lanes, STILL IN AT THE MOTHERSHIP, no gold finish; the server's replay grants BEAM ME UP)
- `e2e-jaywalk-daily-run.mjs` **90 / 90** (v3: "the try's version (record v3) = the day's = the course the phone plays") · `e2e-jaywalk-daily.mjs`
  **ALL GREEN** (the old page plays the try's cv now)
- `/api`: `daily-jaywalk.test.mjs` **9 / 9** (+ a fixed v3 day: a v2-only phone refused, the window 30:00 + the grace, a try past 5:00 counted to
  its out with its card's feat) · `server.test.mjs` **81 / 83** — the 2 reds are FREEFALL's (`F4B → THE GO-LIVE` not_in_match · THE HELD
  WINNER's "freefall: no fixture in 30"), the same 2 HIGH RISE ENDLESS logged red on the code before it; every JAYWALK case green
- `rules.test.mjs` **112 / 112** (cv 3 accepted, 4 refused) · smoke **27 / 27**
- Looks (390, `Downloads/NEON/jaywalk-endless/`): a match end (`e2e-match/h6a-ship-gold-finish.png` — now the v3 end: her out + STILL IN AT THE
  MOTHERSHIP) · a daily end (`daily-run/jr-03-end1.png`) · the flyby in the lab, night + day (`?cv=3&mode=match&ship=1` · `&mode=daily&tod=noon`):
  the warning, the arrival + STILL IN · KEEP GOING (the lanes readable under the 0.35 dark), the leave (the beam first, she rises), play on.
  Found + fixed by looking: the lab's LOOK CHECK words sat on the red warning (they now clear after 3.5 s).
- The season date set: not run (no season change).

## FOUND BY THE FRESH-EYES REVIEW (a read-only reviewer on the whole diff — no MUST)
- **SHOULD (fixed):** a run that ENDS MID-FLYBY (5:00 → 5:05 in the daily, the last kid in a match) — the end card covered a frozen flyby (the
  dim 0.72, the dark 0.35, the words) because the scene rests and stops drawing. Now `flyers.js#rest` puts the flyby away whole and keeps it
  away through the two frames night.js still draws (`ship.parked`); proven headless (the lab mid-flyby → `rest(true)` → dim / shade / words 0).
- **SHOULD (named — OPEN FOR BEN 2):** on v3 a rival still hopping holds every phone off the podium until its own out — up to THE CEILING
  (30:00 + 9 s) for a script that never dies (the owner's rule: the podium at the LAST out; out players can leave at any time). The FAR LINE
  holds such a run afterwards.
- NITs (named, not changed): `jwScore` ranks two runs past 27:46 with the same lanes as a tie (only far-line runs get there; `JW_SPAN` kept —
  stored scores use it) · a match node's chunk index runs out at ≈ 20 min for a NON-STOP hopper (8.3 chunks a second — only far-line runs) ·
  /admin's meta line for a FAR-held row still shows its waits (its WHY line is right: PAST THE FAR LINE) · an unversioned node on a v3 GO is
  judged as v3 (the rules-lag fallback — a pre-J2 phone would only lose) · an old v2-build phone still open after the switch is refused 'version'
  (J2's exposure — ONE DEPLOY AT A TIME reloads it).
- Clean (checked): v1 + v2 frozen (every path) · no `cv === 2` left · the phone and the server on the same cv (solo, match, daily, the ghosts,
  the tap queue) · the director (never ends at 6:00, the ceiling the last resort) · the daily (z, liveTry, buckets, splits) · THE FAR LINE's
  plumbing · the flyby (no exception path).

## OPEN FOR BEN
1. **RE-PUBLISH database.rules.json** — `Downloads\NEON\database.rules.dec2-jwendless.json` → Firebase console → Realtime Database → Rules →
   Publish (JAYWALK: a proof node's `cv` may be 3 · it also carries HIGH RISE ENDLESS's daily-leg leaf if that publish is still owed). Nothing
   breaks before it (the fallback: no cv on a v3 GO = v3).
2. **YOUR CALL — the podium waits for the LAST out, up to 30:00:** a rival who never dies (a script) keeps the room's podium waiting until THE
   CEILING. Want a shorter wait for runs past THE FAR LINE (e.g. the podium once only far-line runs are left)? One rule in the director.
3. **YOUR CALL — THE FAR LINE** (1,300 lanes, v3 match / daily — held, never refused): the number is `hold.js#HOLD_FAR`.
4. YOUR iPHONE: https://neonspeakeasy.com/jaywalk-lab.html?cv=3&mode=match&ship=1 (the flyby, 15 s in) · …&mode=daily&ship=1&tod=noon (by day) ·
   a real match with the family after 4 am Dec 3 — the podium only after the LAST one is out.

## THE CLOUD (the tagged push fafa5971 — GitHub run 46903707966)
unit + whole-match simulations ✓ · rules 112 / 112 ✓ · `/api` 81 / 83 — the SAME 2 FREEFALL cases as the run before this pass (46890008996, HIGH
RISE ENDLESS: `F4B → THE GO-LIVE` · THE HELD WINNER's FREEFALL fixture) — that step stops the job, so the cloud's smoke + CONN did not run
(smoke 27 / 27 locally). Every JAYWALK case green. Not this pass's: the FREEFALL chat.
