# HIGH RISE ENDLESS — no finish, no clock in a match or the daily (Dec 1–2 2026)

The owner (Dec 1): "the one time they got to 400, the game ended because of an arbitrary rule." A HIGH RISE MATCH and THE DAILY end ONLY when the
player goes out — the difficulty is the limit. Solo always was. The decisions: `docs/games/plan.md` "HIGH RISE — ENDLESS (Dec 1)". The standing
doc: `docs/highrise.md` "ENDLESS". **RE-PUBLISH the rules: YES** — `Downloads\NEON\database.rules.dec2-hrendless.json` (one leaf:
`dly/highrise/{day}/w/{uid}/{leg}/c/$i` 3 digits → 4); nothing breaks before it (a daily leg's 1,000th chunk would be refused — only a leg past
~1,000 floors, never a human's).

## WHAT CHANGED
- **THE ENDLESS ROW** (`rules.js` `RULE_SETS.endless`): classic's numbers to the unit (+ its tightening past 200), every mode `finish: null,
  capTicks: null` (the daily keeps 3 holds + THE ROOM WINS' 3), `ceiling: 1500`. `RULES_DEFAULT` = 'endless' (every new run names it),
  `RULES_LEGACY` = 'classic' (a run / node / log that names none — the engine, the replay + the judge default to it). A match / daily run on
  the row IS the classic SOLO run, tick for tick; classic is untouched — every S1 / S2 / golden digest unchanged.
- **THE CEILING** (`engine.js#drop`): a run ends ON floor 1,500 where it stands — `cap`, **OFF THE CHARTS** (FREEFALL's word), no special
  screen; the row's tap bound = the ceiling (`replay.js#maxTaps` — classic keeps 20,000). `rules.js#runTicksMax` = the longest a run on a row
  can last (every floor to the ceiling at its slowest: 142,070 ticks ≈ 39.5 min) — the match's last resort + the daily leg's window.
- **THE MATCH:** no clock (the HUD's line cleared; no MADE IT / TIME'S UP; THE MOTHERSHIP passes at 200 in every endless mode); the podium
  settles at the LAST out (the director's own `endedFor`); `match.js#capAt(game, rs)` = the match's row (classic 6:00 · endless runTicksMax);
  the rescore window + the server's `liveOf` follow it. The phone's own run plays RULES_DEFAULT (a rejoin: its node's `rs`); the rivals,
  WATCH + `towerGone` the match's (`view.js#mRules` = `proof.js#matchRules`).
- **THE DAILY:** THE DAY LINE (`held.js#dayRules` — every try of a day on ONE row; endless from **d20261203**, the first 4 am New York after this
  deploy); the server sends the day's `rs` with every leg; `legEnd(go, t, rs)` · `nextHoldTick` · `standAfter` · `floorsAfter` · `judgeHeld` ·
  `shareOf` · `replayHeld` read it; the histogram's buckets run to floor 600 (301); the card reads the real floors (`daily-share.js#F_MAX`);
  the MOTHERSHIP's gold = a classic day's finish only; a leg holds 10,000 chunks (`CLOCK.chunks` + the rules). DAILY POINTS unchanged.
- **THE INBOX** (Dec 1 — TO FREEFALL + HIGH RISE — NEXT PASS, HIGH RISE's half): a HELD run's end screen (solo + match) says **YOUR SCORE IS
  BEING CHECKED** under YOUR BEST (`endscreen.js#checked` · `final.js` — the server's `hd`; `.hi-ec-chk`, JAYWALK's `.jw-fin-chk`).
- **THE WORDS:** HOW TO PLAY — "Stack as high as you can — you climb until you fall." · "A MATCH: the tallest tower wins. No clock." ·
  "Floor 200: THE MOTHERSHIP! Then keep climbing." · `cap` = OFF THE CHARTS · the out card's kicker for a cap = OUT (no BELL) · DAILY
  POINTS' label "200 floors (200+ = the top)". **The cards: no change** — ABOVE THE CLOUDS (floor 60) + TOP OF THE WORLD (floor 200) were
  always "reach the floor", never "finish".

## THE SIMS (`node scripts/highrise-sim.mjs --endless 20000` — the endless row, 20,000 seeds a player a mode, to the player's own out)
| mode | player | floors p50 · p90 · p99 · max | minutes p50 · p90 · p99 · max |
| --- | --- | --- | --- |
| match | THE ORACLE (perfect timing) | 494 · 551 · 620 · 794 | 6:20 · 6:43 · 7:11 · 8:22 |
| match | σ 1 ms | 493 · 550 · 620 · 801 | 6:19 · 6:42 · 7:10 · 8:23 |
| match | σ 3 ms | 489 · 540 · 607 · **823** | 6:17 · 6:37 · 7:05 · **8:33** |
| match | σ 5 ms | 446 · 471 · 501 · 570 | 5:59 · 6:09 · 6:21 · 6:49 |
| match | σ 7 ms | 418 · 433 · 447 · 479 | 5:48 · 5:54 · 6:00 · 6:12 |
| match | σ 10 ms | 383 · 399 · 411 · 428 | 5:33 · 5:40 · 5:45 · 5:52 |
| match | σ 15 ms | 316 · 337 · 353 · 379 | 4:58 · 5:10 · 5:19 · 5:32 |
| match | σ 25 ms | 125 · 151 · 177 · 225 | 2:21 · 2:45 · 3:08 · 3:51 |
| match | σ 40 ms | 55 · 69 · 82 · 107 | 1:10 · 1:26 · 1:40 · 2:05 |
| match | σ 60 ms | 30 · 39 · 48 · 62 | 0:41 · 0:52 · 1:02 · 1:18 |

The daily's rows are the match's within noise (the oracle 782 · σ 3 754 at the max). **No run of 400,000 reached the ceiling**; every one ended
by MISSED THE STACK or SLIPPED OFF. Why the game limits itself: past floor 400 every sweep is 24 … 27 ticks, and an ODD sweep has NO tick inside
the perfect window (the slab is never nearer than 30,000 / 2S > 500 units) — every player, the oracle too, is cut on those floors.

## THE CEILING = floor 1,500 — and why
- **1.8× anything any player could do** — the perfect-timing oracle's best of 20,000 seeds is 794, the best bot's 823 (the owner's target
  ≈ 1,500 = 2× his 670; the measured top is higher than 670, so 1,500 stays the rounder number with room).
- **The judge:** the oracle's longest (789 floors, 790 taps) replays in **0.09 ms** on the Beelink → ≈ 0.2 ms at 1,500; a log longer than
  the ceiling is refused by name in ≈ 0.005 ms (`api/report.js` `maxDuration` 15 s).
- **The proof node:** ≈ 2.4 packed characters a tap (≈ 3.6 KB at 1,500) · a match node one chunk a tap (≤ 1,500 — the rules allow 10,000) ·
  a solo node ≤ 1 a second · a daily leg one chunk a tap (≤ 1,500 → the rules' 3-digit `$i` → 4 digits: RE-PUBLISH).
- **The longest a run can last:** 142,070 ticks ≈ 39.5 min (every floor at its slowest) — the match's `capAt` and the daily leg's `z`; a real
  run at the ceiling (the oracle's pace) would take ≈ 16 min.

## THE HOLD + THE COPYCAT PAST 200 (`node scripts/highrise-hold-sim.mjs 4000 --endless` · `--copy 60 --endless`)
- THE HOLD, 4,000 runs a player a mode on the endless row: **every honest bot 0 held** (11 bots × solo · match · daily = 33 rows); every script
  held — perfect · late · coin · slip · window 100 %, **jit1 99.3 %** (classic's match / daily: 97.6 % — a longer run shows its ± 1 tick sooner).
- The honest maxima vs the lines: 65.7 % of drops on one tick (line 85 %) · 76.2 % of even sweeps on one tick (90 %) · a streak of 307 (340) ·
  **7.1 % 1.5+ ticks off in a 190+ streak (THE 8.5 % LINE)** · **≥ 49.6 % dead-on with no tail (THE 42 % LINE)**. Honest humans don't get
  "sloppier into a hold" past 200: a sloppier run is further from every line, never nearer.
- THE COPYCAT, 60 rooms of 8 a mix: 0 of 6,720 honest pairs called (the same cut in a row ≤ 15 — line 30 · within a tick ≤ 44 — 75 · shared ≤
  70.9 % — 90 %); every ±0 / ±1 copy of a σ 10 / 15 / 25 leader called.
- **No line moved.** The `window` line reads runs of ≤ 200 floors only (its own clause) — on the endless row the window script is caught by
  `streak` (379+ in every run). Pinned: `tests/highrise-endless.test.mjs` "ANTI-CHEAT PAST 200".

## FOUND BY THE FRESH-EYES REVIEW (a read-only reviewer on the whole diff — no MUST)
- **SHOULD (fixed):** an old phone whose GO came FIRST named `rs: 'classic'` — `matchRules` made the whole match classic and the host + the
  server refused EVERY new phone's node. Now any node naming RULES_DEFAULT makes the match endless (`proof.js#matchRules`; pinned in
  `tests/highrise-rules.test.mjs`); the old node is the one refused.
- **SHOULD (named, call 2):** an old-build host in a mixed room — its own podium is classic while the server counts endless (not fixable in
  the new code; the deploy's first hours only).
- NIT (kept, named): the day line is a fixed key (call 1 — bump `ENDLESS_DAY` if the push slipped past Dec 3's 4 am; it did not) · a run at THE
  CEILING's out card says OUT over OFF THE CHARTS (no special screen, the owner's word) · `cap` = OFF THE CHARTS on classic rows too (call 4) ·
  two stale comments fixed (`daily-run.js`, `index.js`). Every other area (classic leaks, the match end, the daily, runtime names) clean.

## CALLS I MADE (yours to overrule)
1. **THE DAY LINE is a fixed day key** (`ENDLESS_DAY` = d20261203), not "the first 4 am after the deploy" read at run time — pure, the same on
   the phone and the server, never date-bound in a test. If the deploy slips past Dec 3's 4 am, that day's tries before it are judged on the
   endless row anyway — a classic log ends the same floor on it (the fuse after its last tap), so nothing a player sees changes.
2. **An old phone's MATCH node naming 'classic' in an endless match is refused** (FREEFALL's rule) — only in the deploy's own hour (ONE
   DEPLOY AT A TIME reloads a phone at its next return). **Any node naming the endless row makes the match endless** (the review's find, below):
   an all-old room stays classic and counts as before. **Not fixable in new code:** an OLD-build HOST in a mixed room ends the match at 6:09 on
   its own classic podium while the server counts it on endless — the podium and the count can disagree for that one match, in the deploy's
   first hours only.
3. **A match node that names NO set is judged on the match's own set** (HIGH RISE only — FREEFALL refuses it): its `rs` lost the race with
   its first chunk; it can name nothing else, so it gains nothing.
4. **`cap` = OFF THE CHARTS for every row** (FREEFALL's) — an OLD classic capped run's end view now says OFF THE CHARTS instead of TIME'S UP.
5. The daily card's MOTHERSHIP gold is a classic finish only — an endless day's card at 437 floors is its band's (DEEP SPACE), solo's way.

## THE BUDGET
HIGH RISE's own graph 43 modules · 508 → **514 KB** of its 560 line (`tests/integration/game-budget.json` — the game alone since THE FIX PASS;
the prompt's "2,592 / 2,600" is the old whole-boot line). `proof.js` 9,554 of its 9,560-byte pin.

## THE RUNS (local, the Beelink — the pass's own emulators + serve.mjs --emu; `DAILY_TEST=1` for the daily suites)
- unit `node --test tests/*.test.mjs`: **3,127 / 3,127** (the HIGH RISE files 208 / 208 — `tests/highrise-endless.test.mjs` new: 8)
- rules `rules.test.mjs` **112 / 112** · `/api` `daily-highrise.test.mjs` **10 / 10** (+ the ENDLESS DAY on a fixed Dec 10 clock)
- `/api` `server.test.mjs` **81 / 83** on fresh emulators — the 2 reds are FREEFALL's (`F4B → THE GO-LIVE` not_in_match · `THE HELD WINNER`'s
  FREEFALL fixture "no fixture in 30"), **the same 2 red on 447bab95, the code before this pass** (a worktree, the same emulators) — not this
  pass's; THE HELD WINNER's HIGH RISE + JAYWALK halves run alone (FREEFALL skipped): green. THE CONSOLE FIX's HIGH RISE case: its fixture's
  match names `rs: 'classic'` (its 6:00 is what it waits out) — green.
- `e2e-highrise-match.mjs` (the full run) **72 / 72** · `--fast` **35 / 35** (again after the review's fix) · `e2e-highrise.mjs` **132 / 132** ·
  `e2e-highrise-daily.mjs` **ALL GREEN** · `e2e-highrise-daily-b.mjs` **ALL GREEN (25)** · `highrise-play.mjs` (the test page) **241 / 241**
  (its classic-finish checks on `&rules=classic` + the new ENDLESS match check) · smoke **27 / 27**
- Looks (`Downloads\NEON\highrise-endless\`): the daily end card at 437 + 1437 floors (375 · 390 · 430 · 1440, night + day — 1437 FLOORS fits
  at 375), the ticket (437 FLOORS), the tap-a-ticket tower (all 437 floors), SHARE TODAY (two sections) + the poster (DEEP SPACE).
- Shared files touched: `js/ui/help.js` (HIGH RISE's own RULES) · `js/core/daily-points.js` (HIGH RISE's label — text) · `database.rules.json`
  (`dly/highrise` only) — covered by the unit suite + the rules tests.

## OPEN FOR BEN
1. **RE-PUBLISH database.rules.json** — `Downloads\NEON\database.rules.dec2-hrendless.json` → Firebase console → Realtime Database → Rules →
   Publish, any time after the deploy (one leaf: a HIGH RISE daily leg may hold 10,000 chunks, was 1,000; nothing breaks before).
2. YOUR iPHONE (nothing counts on the test page): https://neonspeakeasy.com/highrise-play?mode=match&rivals=3&floor=190 — the MOTHERSHIP
   passes at 200 and the climb goes on (no FINISH, no clock) · a real match with your brother — the podium only after the LAST one falls.
3. Not this pass's (for the FREEFALL chat): `server.test.mjs`'s two FREEFALL cases are red on the code before this pass too (`F4B → THE
   GO-LIVE` · THE HELD WINNER's FREEFALL fixture) — likely a date-bound fixture (today's day); FREEFALL ENDLESS reported them green yesterday.
4. The calls above (CALLS I MADE) are yours to overrule — the day line d20261203 above all.
