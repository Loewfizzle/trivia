# SIDEWAYS — THE HOLD + THE CAP (Dec 16 2026): THE SERVER REVIEW's B3 + D6

The review: `Downloads\NEON\reviews\review-dec12.md` — **B3** (the shipped `ace` bot posted 567 corners live; THE SIGNATURE only logged) ·
**D6** (a proof node took 10,000 chunks × 400 characters a try). The owner's brief: docs/games/plan.md "SIDEWAYS — THE HOLD + THE CAP". The
standing text: docs/sideways.md "THE HOLD + THE CAP". The templates: JAYWALK — THE LOCKDOWN's D6 (053e8fc0 — THE DAILY WRITE BOUND) + THE
SERVER-REVIEW PASS's GLOW WORDS bound (ac84d5e9). Model: Opus 5.5. The Beelink.

**RE-PUBLISH: YES** — `Downloads\NEON\database.rules.dec16-swcap.json` (= the repo's `database.rules.json`): THE CAP on
`rooms/$code/sw/$match/$uid/c/$i` + `dly/sideways/$day/w/$uid/$try/c/$i`, plus every path still owed (JAYWALK — THE LOCKDOWN's five, GLOW's
bound — `tests/fixtures/rules-live.ack.json`). Until then the old rules take every new write (THE CAP is smaller) — nothing breaks.

## START
- `gh run list`: JAYWALK — THE TALL SCREEN's tagged push — tests + the deploy watch GREEN (harbor skipped); nothing red to carry.
- THE ADD-ON INBOX: no OPEN entry for SIDEWAYS or this pass (read at the start, after each group's commit, before the final tests).
- THE LAB export: 242 marks, no open FIX mark (run late — after Group 3; nothing to build either way).
- Step 0: the owner's brief in docs/games/plan.md (bb4ea58b).

## GROUP 1 — MEASURE THE SIGNATURE (815dbd21)
- **The real players:** every `swsig/` row in the Dec 16 nightly backup (`C:\Users\benja\NeonBackups\2026-12-16\swsig.json.gz` — read-only,
  never the live database). The log began with FIX A on **Dec 9** (nothing was measured Dec 6 – 8). **110 runs, 8 accounts (Billy 49 ·
  DimeTime 39 · ZACK 3 + 10 · BEN 6 · Colton · RYLEN · Langston 1 each): 0 flagged** — the highest ACE-AGREE 13.7 %, ACE-WANT 50.3 %
  (the line: 40 % / 80 %). Bill's runs (up to 191 corners) sit at AGREE ≤ 12.2 % · WANT ≤ 46.5 %.
- **The sims** (`probes\sig-bots.mjs`, v12, 40 seeds a driver to the out or 5:00): the ace · the lite ace (a page's ghost) · the ace 1 / 2
  ticks late → **152 / 152** measured runs flagged (AGREE ≥ 51.0 %, WANT ≥ 94.3 %) · great · shaker · decent · the inside line →
  **0 / 83** (the nearest: the shaker's WANT 75.9 %). In a match (cut at 4:00): **115 / 115 vs 0 / 65**.
- **Before → after: honest flagged 0 → 0** — no tightening; THE LINE stays the review's. The table: docs/sideways.md "THE SIGNATURE's NUMBERS".
- **On a real page** (`e2e-sideways-clock.mjs --only=hold` — added here): the lite ace as the page's own test ghost to 60 corners → HELD
  (AGREE 74 % · WANT 97 %), no record, BEING CHECKED · the great ghost → counted (AGREE 25 % · WANT 68 %). 17 / 17. (Its first version read
  `lb/` — a first run is never LISTED (THE BOARD lists from the 3rd play), so that check proved nothing either way: it reads the player's own
  record `pstats/{pid}/b/sideways-v12` now.)

## GROUP 2 — HOLD FLAGGED RUNS (db826394)
- `sigline.js` — THE LINE alone (SIG + sigFlag, no imports: `core/match-report.js` names it without the bots); `signature.js` re-exports it.
- `api/_lib/sideways.js#sigMark` — a flagged judged row carries `sg` · `sa` · `sw` (solo + match; a refused row never).
- `match-report.js#sidewaysExtra` — held beside the 600+ line (`held: 'sig'`); `swHoldWhy` names the signature; `swSigFields` on the held
  row; `extractMatch` — a SIGNATURE hold MOVES the win (THE HELD WINNER); the 600+ line alone keeps `HELD_KEEPS_WIN`.
- `api/_lib/sideways-daily.js#scoreOf` — the closed try measured ONCE, held (`hh` + the WHY); `heldRow` carries the signature; `keepRun`
  reuses it (no second measure).
- /admin: the SIDEWAYS held row shows `THE SIGNATURE: AGREE a % · WANT w %`; SIDEWAYS SIGNATURES' text says a FLAGGED run is HELD.
- The phone: nothing new — the server's `hd` / the daily's `held` already say YOUR SCORE IS BEING CHECKED.

## GROUP 3 — DON'T SHIP THE BOT (5d896af9)
- `stage.js` loads `bot.js` on demand (`botMod`) — the lab's `?bot=`, a local test ghost (`o.testBot`), the test page's bot room (already
  lazy). The live cartridge, its match screen, the daily, the share cards: never.
- `tests/sideways-no-bot.test.mjs` — no preload list, no boot graph, no live SIDEWAYS entry's static closure holds bot.js / signature.js /
  matchsim.js / botmatch.js.
- **The budget line: SIDEWAYS 52 modules / 880 KB → 51 / 869 KB** (budget 58 / 970).

## GROUP 4 — THE CAP (db826394)
- **Measured** (`probes\cap-size.mjs`): THE CEILING (30:00) ends every run — the lite ace drove 842 corners (v12 road, 4,473 chunks) and 902
  (the bare road, 4,385 chunks) in 30:00: **~1,000 corners is past THE CEILING**. Every honest run: 5.2 – 6.0 chunks a corner, 2.4 – 2.7 a
  second, ≤ 9 characters a chunk. The writer's own most: 7,200 in 30:00 (a chunk a 250 ms flush) + a chunk a pause.
- **THE CAP: 7,500 chunks × 200 characters a node** (was 10,000 × 400 — ≈ 4 MB → ≤ 1.5 MB), BOTH nodes (the room's / solo's `sw` and the
  daily's `dly/sideways`): `proof.js#CLOCK` (the writers split at 200) + `writeBound` (`judgeNode` refuses `'too many chunks'` / `'chunk too
  long'` before anything is joined) + the rules' `.validate`. THE CHUNK CLOCK unchanged.
- Tests: rules.test (200 / 201 / 400 characters, keys 4400 / 7499 / 7500 / 9999 — both nodes) · `sideways-chunk-clock.test.mjs` (a whole 30:00
  run at an event every tick: ≤ 7,201 chunks, none refused; 33:00 → the writer stops at 7,500) · `sideways-hold-cap.test.mjs` · server.test
  (7,501 chunks → refused · a 201-character chunk → refused).
- The edge (the deploy's minute only): a page on the OLD build splits a backlog at 400 — a ≥ ~25 s signal loss on it mid-run sends a chunk the
  new judge refuses (JAYWALK's daily bound took the same edge).

## THE TESTS (local — the Beelink, this pass's own emulators + serve.mjs :5173 + a DAILY_TEST serve.mjs :5181)
- **unit** `node tests/unit.mjs`: 3,772 / 3,773 → the one red fixed (`tests/one-build.test.mjs` pinned bot.js IN the SIDEWAYS preload — THE TWO
  GIFTS PASS's guard for a match screen that imported it; now it pins bot.js OUT, screen / stage / engine still in) → 7 / 7. The SIDEWAYS set
  alone 223 / 224 earlier (the preload graph stale after proof.js — rebuilt). New: `sideways-hold-cap` 7 · `sideways-no-bot` 2.
- **rules** `rules.test.mjs` 134 / 134 (+ THE CAP, both nodes). **/api** `server.test` "SIDEWAYS — THE HOLD + THE CAP" 1 / 1 (the solo ace 47 corners
  AGREE 72 % · WANT 99.6 % HELD → RELEASE on the board · a second ace REJECTED · the great run counted · 7,501 chunks + a 201-character chunk
  refused · the match: the ace 109 vs 29 / 33 held, the night's 3 points moved) · `daily-sideways.test.mjs` 10 / 10 (+ THE SIGNATURE HOLDS A TRY).
  The rest of server.test: the cloud job.
- **E2E** (fresh emulators, before any rules / /api suite): smoke 38 / 38 · `e2e-sideways` 34 / 34 · `sideways-lab --only=load,seen` (carsee —
  the lab's ?bot=ace through the lazy load) 24 / 24 · `e2e-sideways-daily` ALL OK · `e2e-steer-touch` (WebKit + the daily) 51 / 51 ·
  `e2e-sideways-clock --only=hold` 17 / 17 · `--only=solo,daily` 23 / 25 → **48 / 48** after two TEST reds fixed at their cause: (1) S1 read
  the chunk count BEFORE the cut — a chunk already on the wire landed after it (142 → 143): it now reads once the cut node is quiet; (2) the
  daily part's slot was `swcd` + 5 digits = 9 characters — `js/identity.js` keeps 8, so 9 times in 10 the page ran another slot than the one
  waited on ("never got its profile"): `swcd` + 4 digits. A note, not a check, in S1: one refused READ of `rooms/DARE/meta` after the run.
- Every server this pass started (emulators, serve.mjs :5173 + :5181) stopped at the end; Ben's :5190 left running.

## OPEN FOR BEN
- **RE-PUBLISH** `Downloads\NEON\database.rules.dec16-swcap.json` (Firebase console → Realtime Database → Rules) — also carries JAYWALK's
  LOCKDOWN + GLOW's bound, still owed.
- **Calls to overrule** (named, built): a SIGNATURE hold in a match MOVES the win to the best honest run (the other three games' rule — FIX A
  kept the win only because the hold was a length line then) · a held SIDEWAYS run is still PAID its XP + streak day (every held run's rule)
  — only its score waits · THE CAP 7,500 × 200 (no honest run can reach 1,000 corners before THE CEILING; 7,500 holds a whole 30:00 run at
  the writer's most).
- /admin → Held runs: a flagged run shows `THE SIGNATURE: AGREE a % · WANT w %` and `HELD: THE SCRIPT'S SIGNATURE …` — RELEASE / REJECT.

## THE CLOUD
- The tagged push 4872e062: tests run 49826306361 **GREEN** (rules + /api + smoke · unit + whole-match simulations 5 / 5) · the deploy watch green · harbor skipped (a game pass). Live at 4872e062.
