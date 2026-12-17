# FREEFALL — MAGMA A: OVERDRIVE + CRUMBLING FLOORS (the rules pass — Dec 17 2026)

The owner's brief: `docs/games/plan.md` "FREEFALL — MAGMA A". The standing text: `docs/freefall.md` "MAGMA A".

## GROUP 0 — THE ROOM (the budget, never raised)
- FREEFALL's line was **618.5 / 620 KB** (45 modules / 46). The hunt for dead weight: every export of the graph's modules checked against
  every file in the repo (js · api · tests · scripts · the pages) and every declared name in each module against its own uses — **no dead
  code left** (the candidates were spread options + tiny constants that are used). The debug-only `?fps=2` BREAKDOWN stays: the WAKE pass
  and `freefall-play.mjs` still measure with it.
- So the room came from FIX A / FIX C's pattern: **94 long comments of FREEFALL's own view modules moved VERBATIM to `docs/freefall.md`
  "THE CODE NOTES — MAGMA A"** (a whole-line block ≥ 200 characters, a trailing comment ≥ 110) — the pure rules (`engine.js` · `tuning.js` ·
  `proof.js` · `tower-gen.js`) keep every word. THE PROOF: each changed file's TOKENS (acorn's tokenizer, comments aside) are identical
  before and after — the mover refuses to write otherwise. **618.5 → 587 KB (−30.7 KB); the line stays 620.**

## STEP 0 — the owner's decisions → `docs/games/plan.md` "FREEFALL — MAGMA A" (commit 2fe82d8e)

## GROUP 1 — THE RULES (commit 8dee8a5a)
- **`tuning.js` THE MAGMA ROW** = THE DEEP ROW + `od: { at: 10, freeze: TICK_HZ, step: 10, floors: 5 }` + `crumble: { from: 250, hits: 2 }`;
  `RULES_DEFAULT = 'magma'`; `odTicks(R)` = the whole window (120 ticks). The tower, the darkness, the modes, THE CEILING: the deep row's.
- **`engine.js`:** `landing()` split — `pass()` (a floor passed: a gap · a shatter · a crumble · a smash) · `overdrive()` · `smash()`; the run's
  new fields `oc ods oi ow bf fb crumbles sb`; `turn()` refuses every tick to the window's end; THE SLAM's floor reads no red; the events
  `chain · od · smash · crack · crumble` + `fall { od: 1 }` — ALL gated on the row (a deep / classic run takes exactly the old path).
  THE GOLDEN RUNS (`tests/fixtures/freefall-golden.mjs` → `.json`, written from the engine BEFORE the change): 72 / 72 byte-identical.
- **Calls named (obvious / established):** "past floor 250" = floor 251 on · a crumble = the floor PASSED (it counts; no clean, no blaze; it
  counts toward OVERDRIVE) and no bounce · a saved red (after a shatter) on a crumbling floor counts as one of its bounces · THE SLAM's
  floor = floor 201's blind rule (the WHOLE floor reads no red, movers too — the view draws it with none from the trigger on) · the darkness
  waits the WHOLE window (freeze + slam) · the slam's floors count for the score, not for the no-bounce run nor for OVERDRIVE · the blaze
  stays as it was across an overdrive.
- **THE MATCH:** `match.js#MATCH_RULES_OK(rs, g0)` — 'magma'; 'deep' only for a first GO before `MAGMA_MATCH_AT` (a match running at the
  deploy keeps its set; set at the push + a margin). After it an old phone's 'deep' node is refused 'rules' (ENDLESS's classic rule).
- **THE DAILY:** `legs.js#MAGMA_DAILY_AT` = `Date.UTC(2026, 11, 21, 9)` = Mon Dec 21 2026, 4 am New York = `dayStartAt('d20261221')`;
  `newTryRules(dayAt)`; `freefall-tries.js#openTry({ dayAt })` ← `freefall-daily.js` passes `dayStartAt(day)`. Found on the way (the /api
  test): a FRESH try is always TODAY's (api/daily.js 'start') — so a phone still on Sunday's day at 4:01 am Monday opens Monday's try (magma).
- **THE HOLD — FIXED AT THE MEASURE (the lines 40 · 100 · 0.3 unchanged):** (1) a smash never adds to `bestRun` (the player's OWN floors);
  (2) a slam's OWN landing (decided by the FROZEN tower) never breaks the no-bounce run and is not one of the player's bounces (`slamBounces`
  → rows' `sb`); (3) the rate = (b − sb) / (f − 5 · od), judged from 100 floors scored. Why (2): measured, a perfect script at a human's spin
  scored 94 floors with 5 bounces — every one a slam's forced landing — and crossed neither line; with (2) every script run of 60+ floors at
  MAX SPIN / a human's spin is HELD (and every slow-spin run scoring 100+). Rows carry `od` + `sb` (api/_lib/freefall.js#judgedRow ·
  director.js#rowOf · legs.js#judgeTry · freefall-daily.js · match-report.js's held rows + WHY).
- **THE BOTS:** `bot.js#planFlight` — nothing to steer in a window (no dice rolled). The bot match + the sims play magma (RULES_DEFAULT).

### THE NUMBERS (the bots — 3,000 daily runs a bot a set; "best of 3" = the best of the day's three tries on ONE tower)
| bot | deep: a run (median / p90) | magma: a run | magma − deep | deep: best of 3 a day | magma: best of 3 | magma: overdrives · crumbles a run |
| --- | --- | --- | --- | --- | --- | --- |
| great (the strong one) | 241 / 354 | 241 / 349 | +0 / −5 | 307 / 413 | 305 / 404 | 0.28 · 2.7 |
| good | 135 / 161 | 135 / 161 | +0 / +0 | 152 / 169 | 152 / 169 | 0.09 · 0.0 |
| human-paced | 150 / 185 | 150 / 185 | +0 / +0 | 170 / 199 | 171 / 200 | 0.07 · 0.0 |
| sloppy (the weakest) | 65 / 96 | 65 / 96 | +0 / +0 | 82 / 105 | 82 / 106 | 0.05 · 0.0 |
| what-if: great HUNTING overdrives (dare 1400, always ahead) | 243 / 350 | 242 / 357 | −1 / +7 | 304 / 407 | 306 / 418 | 4.73 · — |
| what-if: human-paced hunting (dare 900, ahead 0.6) | 150 / 186 | 151 / 185 | +1 / −1 | 171 / 204 | 172 / 203 | 0.94 · — |
The bots almost never fall 10 floors without a bounce (0.05 – 0.28 overdrives a run); even a bot that HUNTS them (4.7 a run) gains ~0 floors
at the median, +7 at p90 — the slam skips 5 floors but the run still ends where the tower gets too hard; crumbling past 250 costs the strong
bot ~5 at p90. (No "House" exists in FREEFALL's code: the weakest level = SLOPPY.) Real players who chase OVERDRIVE may differ — the
dailies chat's re-tune should read real magma days too.

### THE HOLD + THE COPYCAT (honest magma)
12,000 runs (4 bots × solo / match / daily × 1,000): **0 held** — longest no-bounce run 22 (line 40), fewest own bounces a floor 0.45 (line 0.30).
60 honest rooms of 8 (1,680 pairs): most alike 16 landings in a row (line 30; deep 18), 83 % shared (line 90 %; deep 86 %), 0 copies.

### THE CAP (8,000 chunks × 200 characters)
The worst magma run (`kit/ff-cap.mjs#worstRun(seed, mode, 'magma')` — 30:00, a move every tick it is allowed): 62,061 moves, floor 5,743,
383 overdrives → **4,520 chunks, the longest 43 characters** (deep's worst: 7,200 × 42). Fits; the judge takes it.

## GROUP 2 — THE LOOK + THE SOUND · GROUP 3 — WHAT'S NEW + HOW TO PLAY (commit d6869964)
- Everything as docs/freefall.md "MAGMA A" says (the freeze stops the scene's clock; the plasma ball + light kinds 4 / 5; the arc-flash;
  the slam's sparks + shards; the amber cracks + the crumble; the rivals not stepped in MY freeze; the callouts; the sounds; the sheet).
- **Refine passes (3, looked at on the shots — Downloads\NEON\magma-a\shots\):** (1) the charge + the arc-flash blew out to plain white →
  the plasma toned down + bluer, the flash's disk 5× smaller; (2) the lit BLAZE's fire + the pink halo sat over the plasma → in OVERDRIVE
  the plasma takes the fire's place, the halo turns plasma blue; the amber cracks were also drawn on RED slices → the safe slices only;
  (3) the cracks were hairlines at phone size → BOLD amber cracks + a pulsing warm wash.
- **THE SPEED (tier 1, 390 × 844 × 3, `freefall-play.mjs --magma`, the page's clock at 0.25× over the moment — real ms):**
  | look | moment | 1× CPU | 4× CPU |
  | --- | --- | --- | --- |
  | night | freeze + release + slam | 59.9 fps · p95 17.3 · worst 18.4 ms | 60.0 fps · p95 17.1 · worst 18.7 ms |
  | night | a crumble | 60.1 fps · p95 17.4 · worst 18.0 ms | 60.0 fps · p95 17.1 · worst 18.5 ms |
  | day | freeze + release + slam | 59.9 fps · p95 17.4 · worst 18.4 ms | 60.0 fps · p95 17.1 · worst 25.0 ms |
  | day | a crumble | 60.0 fps · p95 17.3 · worst 18.0 ms | 60.0 fps · p95 16.9 · worst 17.9 ms |
- **THE BUDGET:** FREEFALL 618.5 KB → 587 (Group 0) → **603 / 620 KB** (45 modules / 46); WHAT'S NEW is a lazy chunk (2.6 KB, outside it).
- Every test browser has seen WHAT'S NEW (`kit/puppeteer.mjs` — the OVERCLOCK `oc-seen` precedent, in the one place every page passes).

## THE FINAL TESTS (local, the Beelink — fresh emulators + this pass's own servers; NO RED IS EVER CARRIED)
- unit 3,814 / 3,814 · `/api` (server.test) 107 / 107 · daily-freefall 12 / 12 · ff-cap 2 / 2 · **ff-magma 2 / 2 (new)** · rules untouched.
- e2e-freefall 65 / 65 · e2e-freefall-match (FULL, the 8-player part too) 147 / 147 · e2e-freefall-daily ALL GREEN · freefall-play (the
  default checks) 191 / 191 · **freefall-play --magma 36 / 36 (new)** · e2e-smoke 38 / 38 · harbor core + dock + leaver 37 / 37.
- **GROUP 0's carried red (the cloud, harbor run 50061926756 — lobbyfix2 › THE LEAVER ONCE):** its fix (47ce10ba, the city pass's — two
  room-mates never dressed alike) green locally (harbor `leaver` 37 / 37 with core + dock); this push's deploy carries it. The cloud's
  proof is the next harbor-tagged push (this pass pushes `[ci]` only, as the brief says).
- **REDS FOUND ON THE WAY, fixed at their causes:**
  - e2e-freefall's end-board check wanted ONE LISTED row on THE BOARD — on FRESH emulators nobody is listed (a profile is listed from its
    3rd counted play; the test's player has one): it passed only on emulators an earlier suite had filled. The test now seeds a listed rival.
  - the test page's `?floor=N` DIVE fell through a gap every floor → on magma it fired an OVERDRIVE every 10 floors and could stop mid-slam
    (THE HAZE at 121 and the fog border at 120 read a scene in a freeze): a dive now takes a bounce before a 10th clean floor and never
    stops inside a window (`stage.js#dive`).
  - THE SKYLIGHT check's gap hand fires an OVERDRIVE exactly AT floor 40 on magma → 0.7 s later the breakthrough is (rightly) frozen: the
    check reads the moment after the freeze.
  - the test page's storage check saw the test kit's own `ff:new:overdrive` seed → the page's harness opts out of the seed.
  - (measurement, not the game) the crumble's speed rows' single 66 ms "worst" frame was the frame across the page-clock's switch → counted
    from 300 ms after it.
- THE SPEED, the last run (tier 1, 1× / 4× CPU): night overdrive 60.0 / 60.0 fps (worst 18.6 / 19.2 ms) · night crumble 60.0 / 60.0
  (17.5 / 18.9) · day overdrive 60.1 / 60.0 (17.6 / 18.9) · day crumble 60.0 / 60.0 (17.7 / 17.5).

## OPEN FOR BEN — nothing new to decide. Named, not asked:
- THE SLAM's floor = the WHOLE floor reads no red (floor 201's rule as written), not one slice.
- WHAT'S NEW opens at the solo + daily opening only — never in a match (a match-only player meets it at their first solo or daily).
- A crumble counts as a floor passed (the score) and starts a new OVERDRIVE count; it is not a bounce.
- THE ARC-FLASH by night is a brief (~0.1 s) blue-white disk before the ring runs out — judge it on your phone.
- The bots barely meet OVERDRIVE (0.05 – 0.28 a run): the floors table above is the bots'; real players who chase it may gain more.
