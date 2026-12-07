# DAILY RUNS COUNT ON THE BOARDS — FREEFALL · JAYWALK · HIGH RISE (Dec 7, 2026)

The owner's call (Dec 7 — `docs/games/plan.md` "DAILY RUNS COUNT ON THE BOARDS (Dec 7)"): a daily try is a real, server-proven run — it must count on
the game's ALL-TIME per-run board like any solo run. His FREEFALL daily try that morning (239 floors, NEW DAILY BEST) never reached FREEFALL · DEEPEST
RUN (his all-time 199). The rule in full: `docs/progression.md` "DAILY RUNS ON THE PER-RUN BOARDS".

**RE-PUBLISH the rules: NO** — `database.rules.json` did not change (every write is the server's: `pstats`, `lb`, `profiles/{pid}/av`, `audit`).

## WHAT CHANGED

### Group 1 — from now on (server only)
- **ONE writer** for the three games: `api/_lib/daily-board.js#creditRun` (+ `dayCounts` — THE THROWAWAY GATE + THE RESET EPOCH, the finish's own gates;
  `runAt` — the try's time held inside its own streak day). The PURE halves: `core/match-report.js#dailyRun` (the judge's answer → `{ b, v, a, ft }`, the
  board LONE_RUN names: `freefall-solo` floors · `jaywalk-solo` lanes · `highrise-solo` the tower's sort number; THE AVERAGE's value; the cards' words —
  null for a refused / held / 0 try) and `core/progress.js#dailyRunStep` (the record all time + the try's week, THE AVERAGE on the try's day, the cards'
  flags — `runOnBoard`, the half `releaseStep` now shares; once a try: `pstats.dr/{game}_{day}_{try}`, kept 21 streak days). Never XP, the streak, a
  counted play (`cp`), daily points, DAILY BEST, the daily's board / ranks / histogram / top, THE GAUNTLET, PERFECT WEEK, THE RACE.
- **Wired** (`api/daily.js` — still names no game): `creditTry` (every close of a `tries` daily — FINISH, the next START, THE ROOM WINS, `today`, THE DAY'S
  CLOSE) for any cartridge with `runBoard: true` (FREEFALL, JAYWALK, HIGH RISE); `creditOneRun` (HIGH RISE's one run — after its finish, its settle and its
  RELEASE). The answer's `credit` = `{ pbs, items, ach, av?, sp? }`.
- **JAYWALK**: its old DAILY B credit (`jaywalk-credit.js#creditTry` — YOUR BEST + the cards) now runs only for its SPLITS, inside the one writer's
  transaction (`jaywalk-daily.js#boardAlso`); the board half — and now THE AVERAGE — is the shared writer's. Its held row moved onto its cartridge
  (`heldRow`), like FREEFALL's + HIGH RISE's.
- **HIGH RISE**: `held.js#judgeHeld` now carries `ft` (the replay's feats — `clouds` · `top` → the cards).
- **THE HOLD**: a held try writes nothing on the per-run board (no record, average, card or key); /admin's RELEASE → `releaseDay` credits it (once — a
  second tap 409 `gone`, nothing moves).

### Group 2 — THE RECOUNT (owner only)
- `/admin → Held runs → RECOUNT DAILY RUNS` (a confirm tap; the line says what it does) → `api/admin.js` `dailyRecount` → `api/_lib/daily-recount.js`.
- **The walk**: the three games × today back `RECOUNT_DAYS` = 14 days; each day's records (`dly/{game}/{day}/p`); per player, the day's gates
  (`dayCounts`); a day marked pruned (`pr`) = every closed try skipped (no proof); else each cartridge's `rejudge` (NEW — READS ONLY): FREEFALL's every
  closed try from its leg nodes (`scoreOf` — the judge + THE HOLD, the try's own rule set: `deep` / `classic`), JAYWALK's from its proof node (`scoreTry`,
  its course version; another profile's node = gone), HIGH RISE's run from its legs (`judgeHeld` with the review hook — `judged()` is not called, nothing
  written). Then `creditRun` — the record only where it beats what's there, THE AVERAGE + the cards once.
- **Skipped**: no proof (never an un-replayed score) · stored HELD (a RELEASED try counts) · refused · a day that never counted · a never-held try the
  re-judge finds too perfect = held (conservative — the owner's RELEASE is the way on).
- **Chunked**: 9 s a call (the function has 15), a `cursor` `{ g, k, p }` resumes on the next player; the page calls until `done` and sums the counts
  (`sum` echoed back, only numbers). **Idempotent**: `pstats.dr` — a second run credits nothing (proven). **Audited**: one `audit/` line a chunk
  (`dailyRecount`: who, when, per game — days, re-judged, credited, bests raised, skipped (no proof), held, refused, not counted).
- The page shows one line a game: "FREEFALL · 7 days · 41 tries re-judged · 12 credited · 3 bests raised · 12 skipped (no proof) · 1 held".

### Group 3 — docs + words
- `docs/progression.md` "DAILY RUNS ON THE PER-RUN BOARDS" (the rule + THE RECOUNT) · `docs/freefall.md` THE DAILY + THE HELD LIST · `docs/highrise.md`
  THE DAILY + THE HOLD · `docs/jaywalk.md` THE DAILY's CARDS + YOUR BEST + the splits · `docs/data-model.md` (`pstats.dr`, the daily held rows) ·
  `docs/testing.md` · ROADMAP + roadmap-history · CLAUDE.md (one line). (the brief named a dailies doc that does not exist: the daily contract lives in
  `docs/progression.md`.)
- **Player-facing words**: nothing said a daily doesn't count toward your best (HOW TO PLAY, the end cards, the daily lessons, the tickets were read) —
  nothing to fix. The /admin Held runs card's RELEASE line was already true.

### Found + fixed in the final runs (a live bug, not this pass's)
- **`seeBoard is not defined`** (`js/screens/daily.js`): THE BOARD TIDY (Dec 2, 1338d7dd) dropped SEE THE FULL BOARD › but left its name in SCORES → ALL
  TIME → FRIENDS (checked) — a ReferenceError on that view on the live site (e2e-daily caught it: `pageerror`, then FATAL). The stray name removed; e2e-daily
  176 / 176 after it.

## THE TESTS (the Beelink)
- `tests/daily-run-boards.test.mjs` (NEW, PURE): `dailyRun` per game + its refusals, `dailyRunStep` (239 over 199: all time + this week + THE AVERAGE + the
  cards, never XP / streak / counted play; twice = skip; a worse try; an older week; the 21-day keys), `releaseStep` unchanged, the three `runBoard` flags.
- `tests/integration/daily-freefall.test.mjs`: THREE TRIES → DEEPEST RUN (all time + week, the board rows, THE AVERAGE 2 then 3 runs, XP / cp / the profile's
  XP once) · THE HOLD → nothing on the board until RELEASE, RELEASE once (both tries keyed, THE AVERAGE 2, TERMINAL VELOCITY from the released replay, a
  second tap 409 + nothing moves) · THE RECOUNT (a lower solo best raised from the LEGS — the stored floors + 50 ignored; its week, its day's average; XP /
  st / cp / dp / db / dl / m untouched; the daily's own day node byte-identical; a classic-rule try; a pruned day, a held try, a refused try: stats
  identical; chunked over > 2 calls by a fake clock; a second run = 0 credited, every stats identical; /admin: 403 for a non-owner, the owner's answer +
  one audit line).
- `daily-highrise.test.mjs`: the run → TALLEST TOWER (the tower's sort number, THE AVERAGE's floors, the row, `credit.pbs`, XP = the daily's alone); a
  finish again = nothing; a held day: nothing until RELEASE, then TALLEST TOWER + THE AVERAGE; THE RECOUNT re-credits the same, a second run nothing.
- `daily-jaywalk.test.mjs`: every try with lanes in THE AVERAGE, once a try, the splits still written, THE RECOUNT = what the closes wrote, a second run nothing.
- Pins moved with the code: `tests/daily-b.test.mjs` (the counted-only gate → `daily-board.js#dayCounts`), `tests/jaywalk-splits.test.mjs` (the null-guard →
  `daily-board.js`).
- **THE FINAL RUNS (the Beelink, own emulators + `DAILY_TEST=1 serve.mjs --emu`):** unit 3,417 / 3,417 · daily-freefall 12 / 12 · daily-highrise 11 / 11 ·
  daily-jaywalk 9 / 9 · daily-release 12 / 12 · daily-module 24 / 24 · daily-drop 16 / 16 · daily-week 8 / 8 · rules 122 / 122 · /api (server.test) 86 / 86
  (fresh emulators) · smoke 36 / 36 (THE PAGES LOAD: /, /admin, /board, /lab, /daychart) · e2e-daily 176 / 176 (after the `seeBoard` fix) ·
  e2e-freefall-daily ALL GREEN (2 red on a first run right after e2e-daily's crash; a clean re-run green) · e2e-highrise-daily ALL GREEN ·
  e2e-highrise-daily-b 25 / 25 · e2e-jaywalk-daily ALL GREEN · e2e-jaywalk-daily-run 90 / 90 · e2e-daily-release 31 / 31 (fresh emulators — it counts the
  day's players) · e2e-freefall 64 / 64 · e2e-highrise 121 / 121 · e2e-jaywalk 123 / 123 (FAST). Every server this pass started was stopped at its end.

## CALLS MADE (named, the owner's to overrule)
- **THE AVERAGE takes every counted try** (up to 3 a day for FREEFALL / JAYWALK) — "exactly as a solo cartridge run": a solo run's average takes every run.
- **A 0-floor / 0-lane try writes nothing** (the solo lane's EMPTY run rule).
- **JAYWALK's mothership card stays earnable in the daily** (DAILY B's rule: the daily is a capped run) — a solo run never earns it.
- **The try's week + average day = its own streak day** (a try the next morning's close ended still belongs to its day).
- **THE RECOUNT looks back 14 days**; anything older has no proof anyway (pruned after 7 + 3) and is reported as skipped.
- **A re-judge that finds a never-held try too perfect → skipped as held** (the HOLD's lines may have moved since); it is not added to the HELD LIST.
- **The daily end cards don't show a NEW BEST for the per-run board** (the answer carries `credit.pbs`; no screen reads it yet) — OPEN FOR BEN.

## OPEN FOR BEN
1. **RUN THE RECOUNT SOON** (after the deploy is live): `https://www.neonspeakeasy.com/admin` → **Held runs** (open the card) → **RECOUNT DAILY RUNS** →
   tap again to confirm. It goes on by itself until **Done.** Every day it waits, one more day's proofs are pruned (kept 7 days) and those tries can
   never count. Running it twice is safe.
2. A new look, not built: the daily end card could say NEW BEST · DEEPEST RUN (etc.) when a try raises the all-time board (the answer already carries it).
3. CLAUDE.md is 28 bytes under its 40 KB ceiling (`tests/claude-md-size.test.mjs`) — the next pass can't add a line without a trim (a housekeeping pass).
4. SIDEWAYS has no daily yet — when it gets one (the DAILIES chat), its
   cartridge says `runBoard: true` and `match-report.js#dailyRun` gets its row.
