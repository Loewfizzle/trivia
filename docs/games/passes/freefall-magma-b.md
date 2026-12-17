# FREEFALL — MAGMA B: THE MAGMA CORE + THE 3-BOUNCE CRUMBLE + THE WHAT'S NEW UPGRADE (Dec 17 2026)

The owner's brief: `docs/games/plan.md` "FREEFALL — MAGMA B". The standing text: `docs/freefall.md` "MAGMA B".

## GROUP 0 — THE ROOM (the budget, never raised)
- FREEFALL's line was **604 / 620 KB** with the Magma Core still to build. MAGMA A's pattern again: **long comments of FREEFALL's own view
  modules moved VERBATIM to `docs/freefall.md` "THE CODE NOTES — MAGMA B"** (a whole-line block ≥ 70 characters, a trailing comment ≥ 50;
  the pure rules `engine.js` · `tuning.js` · `proof.js` · `tower-gen.js` keep every word). THE PROOF: each changed file's TOKENS (acorn's
  tokenizer, comments aside) are identical before and after — the mover refuses to write otherwise. **604 → 590 KB; the line stays 620.**
- One check read a moved comment's words (`freefall-fixc.test.mjs` N10): it now pins the same line by its code.

## STEP 0 — the owner's decisions → `docs/games/plan.md` "FREEFALL — MAGMA B" (commit e309dc0b)

## GROUP 1 — THE 3-BOUNCE CRUMBLE (commit 68daa26f)
- **THE MAGMA GOLDEN RUNS FIRST** (`tests/fixtures/freefall-golden.mjs --write-magma`, from the engine BEFORE the change): 48 `magma` runs —
  the 4 bots × solo / match / daily × 3 seeds + an OVERDRIVE HUNTER (dare 1400, always looking ahead) × 3 modes × 4 — holds too; among them
  runs that CRUMBLED (up to 10 a run) and runs with OVERDRIVES (up to 6). MAGMA A's 72 classic + deep cases untouched in the same file.
- **`magma2`** (`tuning.js`) = THE MAGMA ROW with `crumble: { from: 250, hits: 3 }` — the engine's own rule (`++run.fb >= C.hits`), so the
  3-bounce crumble needs no new code path; the crack events carry `n` (1 · 2) only on a row whose `hits` > 2 (magma's events unchanged).
  RULES_DEFAULT = `magma2`. **The name: `magma2`** (the brief's own; the table's ids are plain words + digits).
- **THE MATCH:** `match.js#MAGMA2_MATCH_AT` (Fri Dec 18 00:00 UTC) — `magma` only for a first GO before it (MAGMA A's `deep` rule, the same
  way); MATCH_RULES = [magma2]. **THE DAILY:** `newTryRules` → RULES_DEFAULT from MAGMA_DAILY_AT = `magma2` (never `magma`); the /api test
  (`tests/integration/ff-magma.test.mjs`) on fixed clocks either side.
- **Calls named:** a SOLO run from a phone still on the old deploy names `magma` and is judged on `magma` (the table holds it; ENDLESS +
  MAGMA A did the same for `deep`) · the honest HOLD sweep uses a HUMAN-paced overdrive hunter; the superhuman hunter (always ahead, dares a
  third of a turn) crosses the 40-in-a-row line now and then — a script's play (MAGMA A's sweep held its 4 bots alone too).

### THE BOT NUMBERS (for the dailies chat — `node scripts/freefall-magma-numbers.mjs 3000`: 3,000 daily towers a bot a set, three tries a tower; "best of 3" = the day's best of its three tries on ONE tower)
| bot | deep: a run (median / p90) | magma: a run | **magma2: a run** | deep: best of 3 | magma: best of 3 | **magma2: best of 3** | magma: overdrives · crumbles a run | **magma2: overdrives · crumbles a run** |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| great | 243 / 353 | 242 / 354 | 242 / 353 | 309 / 409 | 307 / 411 | 310 / 412 | 0.27 · 2.83 | 0.27 · 0.05 |
| human-paced | 150 / 183 | 150 / 183 | 150 / 183 | 170 / 198 | 170 / 198 | 170 / 198 | 0.07 · 0 | 0.07 · 0 |
| sloppy (the weakest) | 64 / 95 | 64 / 95 | 64 / 95 | 83 / 107 | 83 / 107 | 83 / 107 | 0.05 · 0 | 0.05 · 0 |
| great chasing OVERDRIVE (dare 1400, always ahead) | 243 / 353 | 244 / 356 | 244 / 356 | 306 / 407 | 310 / 416 | 307 / 419 | 4.74 · 2.93 | 4.74 · 0.05 |
| human-paced chasing OVERDRIVE (dare 900, ahead 0.6) | 151 / 186 | 151 / 187 | 151 / 187 | 173 / 202 | 174 / 204 | 174 / 204 | 0.94 · 0 | 0.94 · 0 |
What it says: past 250 the bots rarely bounce THREE times on one floor (0.05 crumbles a run on magma2, against 2.8 on magma — a bot that
bounces twice on a floor mostly finds the gap before a third); the floors barely move (the strong bot ±1 at the median, ±3 at p90). Only
the strong bots ever reach 250 (the human-paced bot's p90 is 183). Real players who stay longer on a floor past 250 meet the 3rd bounce more.

### THE HOLD + THE COPYCAT + THE CAP (magma2 — `tests/freefall-magma-b.test.mjs` + `freefall-fixc.test.mjs` S3 now sweeps magma2 too)
- 450 honest magma2 runs (4 bots + the human-paced hunter × solo / match / daily × 30) + S3's 360 (4 bots × 3 modes × 30): **0 held**.
- 6 honest rooms of 8 on magma2 (+ fixc's 6 on the default): **0 copies** (the lines 30 · 24 · 60 · 90 % unchanged).
- THE CAP: the worst magma2 run (30:00, a move every tick it is allowed) = 62,061 moves · floor 5,743 · 383 overdrives → **4,520 chunks,
  the longest 43 characters** (8,000 × 200) — the judge takes it.

## GROUP 2 — THE MAGMA CORE + GROUP 3 (commit b3fae7ac)
- As docs/freefall.md "MAGMA B" says: a VIEW area from 250 (the rules' areas untouched — the engine's `area` events, its golden runs) · the
  Grok walls (142 + 215 KB WebP, drawn at 2 round the shaft) · OBSIDIAN floors + dim thin veins + a sheen · the 2nd crack (more, wider,
  brighter, faster) · the lava's glow from below · embers · THE CRUST breakthrough (THE BOTTOM's bed + pieces re-laid at 250) · the rumble
  (HEAR THE HARBOR only) · the two late sounds.
- **Refine passes (looked at on the shots — Downloads\NEON\magma-b\shots1 → shots3 → final):** (1) the breakthrough's shots caught an
  OVERDRIVE at 250 (its freeze holds the scene's clock — the crust frozen mid-crack) → the check's hand bounces before each gap (`play`) ·
  the crust's lava seams were big smooth blobs → a finer, thinner net · the crack shots caught the landing's white flash → shot after it;
  (2) the crust's crack was subtle under the arrival band → the lava's flash at the impact + its slower glow, longer-lived embers, floors
  249 – 251 flash; (3) WHAT'S NEW's hero: the charge too small + the arc-flash's fill washed the frame → a bigger, brighter plasma aura +
  arcs, the flash's fill at 0.32.

## GROUP 3 — WHAT'S NEW UPGRADED (THE KIT's reusable sheet — docs/cartridge.md "WHAT'S NEW")
- `js/games/kit/whats-new.js` (`openWhatsNew` · `wnSeen` · `wnMark` · `wnMemory`; css/kit.css `gk-wn`; the test page now links kit.css) ·
  FREEFALL's `whatsnew.js`: WN_ID 'magma-b' · WN_DATE 'DEC 17' · the lines · the HERO (Canvas 2D, the game's own colours — the stage's WebGL
  stays the stage's: a second context + shader compiles at the opening would cost a hitch). The view + the daily ask `ns:wn:freefall` ===
  'magma-b'; every test phone has seen it (`kit/puppeteer.mjs`).

## THE SPEED (tier 1 = the mid tier, 390 × 844 × 3, `freefall-play.mjs --magmab` with `MAGMA_ONLY=perf` — the page's clock at 0.25× over the moment, real ms)
| look | moment (at floor) | 1× CPU | 4× CPU |
| --- | --- | --- | --- |
| night | THE BREAKTHROUGH (250) | 60.0 fps · p95 17.1 · worst 18.1 ms | 60.0 fps · p95 17.6 · worst 18.7 ms |
| night | a 3-bounce crumble (253) | 60.0 · p95 17.2 · worst 17.8 | 60.0 · p95 18.1 · worst 19.7 |
| night | an OVERDRIVE in the core (270+) | 60.0 · p95 17.2 · worst 17.8 | 60.1 · p95 18.1 · worst 19.8 |
| day | THE BREAKTHROUGH (250) | 60.0 · p95 17.1 · worst 17.9 | 60.0 · p95 17.6 · worst 19.1 |
| day | a 3-bounce crumble (254) | 60.0 · p95 17.2 · worst 18.2 | 60.0 · p95 17.8 · worst 19.0 |
| day | an OVERDRIVE in the core (272) | 60.0 · p95 17.3 · worst 17.9 | 60.0 · p95 17.7 · worst 18.9 |
WHAT'S NEW's hero: 28 frames in 0.45 s (≈ 62 fps) at 390 × 844 × 3 — stopped on close (0 frames after), ONE frame under reduced motion.
MAGMA A's own speed rows re-run on this code: 59.9 – 60.1 fps, worst 28.0 ms (night overdrive, 4× — one frame) — its line holds.

## THE BUDGET
FREEFALL 604 KB → 590 (Group 0) → **603 / 620 KB** (45 modules / 46). The kit's WHAT'S NEW + FREEFALL's hero are a LAZY chunk (outside it).
The new files: the walls 142 + 215 KB (WebP, fetched as the run nears 250 — the wall's own lazy load), `magma-rumble.mp3` 165 KB +
`seabed-crack.mp3` 51 KB (LATE: fetched from floor 200 only — never at the game's start).

## THE FINAL TESTS (local, the Beelink — fresh emulators + this pass's own servers, every one stopped at the end; NO RED IS EVER CARRIED)
- GROUP 0's cloud check: `gh run list` — the last `tests` run green (MAGMA A's push); the last `harbor` red (lobbyfix2, run 50061926756)
  already fixed at its cause by 47ce10ba and deployed by MAGMA A's push — its cloud proof waits for the next harbor-tagged push (this pass
  pushes `[ci]`, as the brief says); locally harbor core + dock 30 / 30.
- unit **3,827 / 3,827** · `/api` server.test **107 / 107** · ff-magma (the /api cutover, now magma2) **2 / 2** · daily-freefall 12 / 12 ·
  ff-cap 2 / 2 · rules untouched (no change to database.rules.json).
- e2e-freefall **65 / 65** · e2e-freefall-match (FULL, the 8-player part too) **147 / 147** · e2e-freefall-daily **ALL GREEN** · e2e-smoke
  **38 / 38** · freefall-play (the default checks) **191 / 191** · `--magma` **36 / 36** · **`--magmab` 62 / 62 + 12 / 12 (THE SPEED)** ·
  harbor core + dock 30 / 30.
- **REDS FOUND ON THE WAY, fixed at their causes (all this pass's own — the checks pinned the old shape):** MAGMA A's crumble check expected
  'crack crumble' on the test page, which now plays the default (magma2: 'crack crack crumble') · seven static pins named the old lists
  (the sounds, the walls, the arrivals, the fog table, BREAK_FLOORS, the page's sheets + module graph, the A/B switches) · one check read a
  moved comment's words (Group 0) · the engine's `area` events must never hold THE MAGMA CORE — found by THE GOLDEN RUNS themselves the
  moment the view area was first added to `areaIndex` (the engine reads it): split into the rules' `areaIndex` + the view's `viewAreaIndex`.

## OPEN FOR BEN — nothing new to decide. Named, not asked:
- The new set's name: **`magma2`**. A match keeps `magma` only from a first GO before `MAGMA2_MATCH_AT` (Fri Dec 18, 00:00 UTC).
- THE MAGMA CORE is a VIEW area: it has its own arrival band ("THE MAGMA CORE / FLOOR 250"), its own laps from 250 ("LAP 2 · FLOOR 290"),
  the HUD + the end card name it — WHAT'S NEW still says nothing of it (the surprise is the band).
- THE CRUST cracks when the ball reaches floor 250 (under it, the mouth round the tower open: the floor under the ball always in sight).
- The 2nd crack's sound = the crack's own, louder + lower (no new file).
- The bots almost never bounce 3 times on one floor (0.05 crumbles a run on magma2): real players who stay on a floor past 250 meet it more.
