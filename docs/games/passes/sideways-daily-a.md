# SIDEWAYS — DAILY A: THE DAILY ON THE SERVER + THE RUN PATH (ships HIDDEN) — Dec 11 2026

The owner's decisions: `docs/games/plan.md` "THE SIDEWAYS DAILY (Dec 11)" (Step 0, dcf21dcc). The area's doc: `docs/sideways.md` "THE DAILY".
The templates: FREEFALL DAILY A (`freefall-daily-a.md` — 3 tries, THE HELD TRY, EXACT RESUME, THE ROOM WINS' free hold) + JAYWALK J3 (THREE
TRIES ALL DAY) + GLOW WORDS DAILY A (`glow-daily-a.md` — THE PAIR SCHEDULE). The row `config.js#DAILIES.sideways` ships `on: false` (no
`liveFrom`) — nothing of it is reachable on the live site; on the emulators it opens with `DAILY_TEST=1 DAILY_TEST_OFF=sideways`.
The start: the cloud's last runs all green (no Group 0) · the inbox: no entry addressed to this pass (read at the start, after each group's commit,
before the final tests) · the lab export (236 marks): no open FIX.

**RE-PUBLISH: YES — `Downloads\NEON\database.rules.dec11-sw-daily-a.json`** (the new `dly/sideways/{day}/w/{uid}/{try}` — + every earlier path
still owed by the fixture: `dly/glow`, `rooms/{CODE}/sw`, `lo/{match}`, `rooms/{CODE}/jw/…/cv`, `dly/highrise/…/c`). Any time after the deploy:
the daily is OFF, nothing live writes there. The ack: `tests/fixtures/rules-live.ack.json`.

## WHAT WAS BUILT
- **Step 0** (dcf21dcc): the owner's decisions → `docs/games/plan.md` "THE SIDEWAYS DAILY (Dec 11)".
- **G1 — THE PAIR SWITCH, PER PAIR** (57ab9527): a pair = the rows sharing an `order` with `days` (`core/daily.js#pairOf` · `pairLiveIn`, PURE);
  each pair's `days` turn on when ITS OWN rows are all live (`api/_lib/dailies.js#pairLiveOn(day, id)` — `liveFor` asks per row; `livePairs`).
  COAST CLEAR / GLOW WORDS unchanged; THE DROP `days` [0, 2, 4, 6], SIDEWAYS [1, 3, 5], order 3 (its row right under THE DROP's), THE DROP's purple
  ink + THE CHEVRONS (`ticket-art.js`), `measure: 'corners'` (+ the share kit's MEASURES, the ticket's LAST TRY line). `today`'s `pair` = THE GLOW
  WORDS PAIR (the week help's PAIR_RULE names it). `weekly.js#weekRule`: SIDEWAYS 3 / 2 always; THE DROP 3 / 2 from `SW_PAIR_FROM` (SIDEWAYS'
  go-live week — none yet: 5 / 3); `MEASURE.sideways`; DAILY BEST's rule (`daily-best.js`). Note: with the owner's day lists Sunday has NEITHER
  newer game (GLOW WORDS Tue · Thu · Sat, SIDEWAYS Mon · Wed · Fri — 3 + 3 of 7); never both on one day.
- **G2 — THE SERVER HALF** (b0598332 + 29da969a): `js/games/sideways/daily.js` (PURE — the phone + the server: `swScore`, `judgeTry`, `resumeOf`,
  `tryLive`, `holdsOf`), `api/_lib/sideways-tries.js` (PURE — the record), `api/_lib/sideways-daily.js` (`SERVER_CARTS.sideways` on api/daily.js's
  `tries` path, FREEFALL's interface line for line). ONE PROOF NODE a try (SIDEWAYS' own solo node — a better fit than FREEFALL's node-per-leg:
  the judge already takes holds + their ways back); the SERVER stamps every way back at START (`h/{k}` — never the phone); the judge =
  `proof.js#judgeNode` on the sealed seed (+ a `holds` parameter: 3 + THE ROOM WINS' 3 — `HOLDS_ANY` 6). THE DAY through the shared `finishRun`
  (never forked). Every closed try → `sideways-v12` (DAILY RUNS COUNT ON THE BOARDS — `match-report.js#DAILY_RUN.sideways`; THE RECOUNT's list)
  + KEEP CRASHED RUNS (`swrun/`) + THE SIGNATURE (`swsig/`). THE HOLD 600+ → /admin's HELD LIST (`bd: 'sideways-daily'`, `dy: 1`). The rules:
  `dly/sideways/{day}/w/{uid}/{try}` (chunks + the phone's `e`; go / z / rs / p / h / x server-only).
- **G3 — THE PHONE's RUN PATH** (073ff0dc): `js/games/sideways/daily-run.js` (DAILY_RUNS — lazy, never in the cartridge's graph) on the REAL stage
  with five daily hooks (`stage.js`: `o.recount`, `o.canHold`, `o.leftLine`, `adopt(A, t0)`, `hold()` — off for the solo game). The writer waits
  until every event is ACKED before a way back's START / a FINISH (found by the E2E: the hold's chunk can sit behind an earlier one in the pipe).
  **Budget: SIDEWAYS 873 of 970 KB** (+3 KB — the stage hooks + the judge's `holds`; `tests/integration/game-budget.json` unchanged).
- **G4 — DAILY POINTS FROM BOTS** (eadf27f0): `scripts/sim-sideways-daily.mjs` (the v12 bots, 30 sealed days, the day = the best of 3):
  | bot | one try p10 · median · p90 | the day p10 · median · p90 | points |
  | --- | --- | --- | --- |
  | first-timer | 4 · 14 · 22 | 15 · 18 · 26 | 25 · 27 · 36 |
  | decent | 14 · 27 · 51 | 26 · 39 · 62 | 36 · **50** · 76 |
  | great | 21 · 47 · 94 | 39 · 80 · 109 | 50 · **97** · 100 |
  | shaker | 21 · 41 · 93 | 38 · 72 · 117 | 49 · 88 · 100 |
  → **10 + 90 × (corners / 82)^1.08, 82+ = 100** (`daily-points.js#sidewaysPoints`; a 0-corner day = 10).

## CALLS MADE (established patterns — overrule any)
- ONE node per try (not FREEFALL's node per leg): SIDEWAYS' judge already proves holds + server-stamped ways back on one node; the server writing
  the stamp at START = FREEFALL's "the server opens the leg".
- Hidden before tick 0 (nothing played) = the try starts over at tick 0 (a new GO, nothing spent) — FREEFALL spends a hold there; here the rules
  forbid a chunk before GO, and the course is the same either way. Hidden in a way back's 3 · 2 · 1 = that way back stamped again, a pause spent
  (FREEFALL's rule).
- A try ended at a hold that did not count is judged by the v12 judge's own CUT rule (the car drives on with its last input) — FREEFALL's
  "scored as it stands".
- A START from another uid on the same profile ends the open try (its node is the first uid's — the rules).
- The /api test lowers THE HOLD's line with `SW_HOLD_TEST` (honoured only under DAILY_TEST off Vercel — `dailies.js#testingEnv`): no bot drives 600.
- The end card is JAYWALK's card classes, unstyled for SIDEWAYS (the GL HUD shows the corners) — its look is DAILY B's.

## REDS MET + FIXED
- `e2e-daily.mjs` 174/176: two checks still expected the word FRIEND on a slim card — the owner removed it everywhere on Dec 10 (THE TWO GIFTS
  PASS, 337fa109) and that pass never ran this suite. The checks now assert NO card says FRIEND (176/176).
- Mine, found + fixed before the commit: the backup's CLASSIFICATION scanner read `[\`h/${k}\`]` as a top-level node (the key is now
  `'h/' + k`); `daily-run-boards.test.mjs` + the slot / count tests that listed the dailies exhaustively (+ SIDEWAYS' row).

## TESTS (local, the Beelink)
- unit: 3566 / 3566 (the new `sideways-daily.test.mjs` 7 + `sideways-daily-pair.test.mjs` 4) · rules: 124 / 124 (+ THE SIDEWAYS DAILY A case).
- /api, each file on its own (their `before()` wipes the database): `daily-sideways` 8/8 · `daily-glow` 10/10 · `daily-module` 24/24 ·
  `daily-freefall` 12/12 · `daily-drop` 16/16.
- E2E (fresh emulators, the TEST ORDER): `e2e-daily` 176/176 (`DAILY_TEST=1 DAILY_TEST_PAIR=off`) · `e2e-glow-daily-b` 28/28 · `e2e-coastclear`
  43/43 · `e2e-drop` 59/59 (`DAILY_TEST_OFF=drop` — THE DROP every day: its pair off) · `e2e-sideways-daily` ALL OK (a pause mid-run: 53 corners
  = the card = the server's replay) · `e2e-steer-touch` 13/13 (WebKit) · `e2e-sideways` 34/34 · smoke 36/36 · `tests/sideways-carsee.test.mjs` (unit).
- Every server this pass started was stopped at its end (the emulators + serve.mjs on 5201 / 5202, by PID).
