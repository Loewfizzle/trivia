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

## GROUP 2 — THE MAGMA CORE (commit — see the final log below)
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
