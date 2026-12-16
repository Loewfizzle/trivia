# JAYWALK — THE LOCKDOWN (Dec 15 2026): THE SERVER REVIEW's JAYWALK ITEMS (B4 · C2 · C3 · C4 · D6) + THE CHUNK CLOCK CHECK

The review: `Downloads\NEON\reviews\review-dec12.md` (B4, C2, C3, C4, D6; the probes in `dec12-probes\`). The owner's calls: docs/games/plan.md
"JAYWALK — THE LOCKDOWN". The standing text: docs/jaywalk.md "THE LOCKDOWN". The model for Group 4: docs/games/passes/sideways-lockdown-check.md;
for D6: docs/games/passes/server-review-dailies.md (GLOW WORDS' bound). Model: Opus 5.5, effort high. The Beelink.

**RE-PUBLISH: YES** — `Downloads\NEON\database.rules.dec15-jwlock.json` (= the repo's `database.rules.json`). Until then the old rules keep
working: the phone's stamp falls back to the old shape (no mark), the daily's smaller chunks fit the old bound, the server's new checks need no
rule. The file also carries the still-owed GLOW WORDS bound (THE SERVER-REVIEW PASS, Dec 15).

## START
- `gh run list`: THE LID PASS's tagged push — tests + harbor + the deploy watch GREEN; nothing red to carry.
- THE ADD-ON INBOX: no OPEN entry for JAYWALK (the Nov 28 / 29 ones were done Nov 30 — JAYWALK SEASONS 2's marks).
- THE LAB export: 242 marks, no open FIX mark.
- Step 0: the owner's calls in docs/games/plan.md (5486fea4).

## GROUP 1 — B4: THE LOCK (8a2d891e)
- **THE LOCK → 35 min for `jw`** (`database.rules.json` rooms/$code/jw/$match, both branches — the stamp's age, or without one the host's
  own GO): 600000 → 2100000. `core/room-logic.js#proofLockMs` (jw 35, the rest 10) → `proofUnlocked(tree, uid, now, lockMs)` +
  `staleProofPaths`; PLAY AGAIN (`kit/again.js` — a LAZY chunk: its own `JW_LOCK_MS`, pinned equal). FREEFALL / HIGH RISE / SIDEWAYS keep
  10 min (their matches end by 6:10; SIDEWAYS 4:00). `night/` gates no JAYWALK delete (the report lock is prism / oc / ocm only) — unchanged.
- **A MATCH ID STAMPED ONCE — all four trees** (the stamp is shared): the stamp's write carries `rooms/{CODE}/pm/{matchId}` (the server's
  time; written once, only with the counter's step naming it; never deleted but with the room); `pt` takes no id already marked.
  `kit/proof-io.js#stampT0`: the marked write; refused (the old rules) → the old shape, as before (a page that saw it asks the old way
  first, and the new way again the moment the old one is refused). ≤ 1,000 marks a room (THE TREE CAP).
- **THE REVIEW's ATTACK, re-run on the emulators** (the review's p02 shape — `Downloads\NEON\jaywalk-lockdown\logs\b4-p02-full.log`; the
  probe kit adapted to the member-only rooms; the rival an HONEST real-time run — the planner, a chunk every 120 ms):
  `B2` the host's report at 30 s → **425 still_live** · at 10:05 (the rival in: 910 lanes, 1,083 chunks) `C` the host's
  `{ game/phase: final, jw/m: null }` → **REFUSED**, `C'` the tree alone → **REFUSED**, the tree still holds the rival · `D` the rival's
  next chunk → **ALLOWED** · `E1` the host re-stamps the same id while the tree stands → **REFUSED** · `F` the rival reports → **counted,
  n=2, the win, +95 XP** · `G` the host → counted, rank 2, +55 · `H` the lock "over" (the admin deletes the tree — a stand-in for 35 min) →
  the host re-stamps the SAME id with its mark → **REFUSED**, the old shape → **REFUSED**, his GO → **REFUSED**. (The review's run: the
  delete ALLOWED at 10:05, the rival's chunk REFUSED, the host's re-stamp counted, `XP host 0 → 95 · rival 0 → 0`.)
- Tests: `tests/jaywalk-lockdown.test.mjs` (B4) + `rules.test.mjs` "JAYWALK — THE LOCKDOWN" (the mark: only with the stamp + the counter,
  once, never deleted / moved; the re-stamp refused with or without the mark; jw held at 10:05 + 34 min, gone at 36; hr / ff / sw at 10).

## GROUP 2 — C2 · C3 · C4 (8a2d891e)
- **C2**: `jw`'s chunk rule ends with `!…/e').exists()` like hr / ff / sw. The honest writer sends `e` behind its last chunk's answer; two old
  rules cases wrote a jw chunk AFTER its own end ("a late chunk" on an ended node) — now on a node still in (HIGH RISE's shape).
- **C3**: `verifyNode` — THE CHUNK CEILING first (the match path's), then the log's length from its hop letters (`replay.js#hopsOver` — the
  judge's own 'too long', no join, no unpack; `scoreNode` the same). **The review's worst solo calls (`abuse\b6-cpu.mjs`, 10,000 chunks ×
  400 characters): one burst 400 · 354 · 302 ms → 3 · 1 · 1 ms; at the writer rate 312 · 339 · 297 ms → 3 · 2 · 1 ms** (the logs
  `c3-cpu-before.log` / `c3-cpu-after.log`). An honest 30:00 match replay stays ~15 – 25 ms.
- **C4**: `logic.js#replayOver` — over = its `e` · a log that can never count (the ceiling, too long, a bad hop, ahead, cut behind mid-run —
  write-once chunks) · the kid OUT at (or before) its last logged hop (replayed only to that hop: a dropped signal's burst is never
  "over"); the server's live check (`director.js#liveOf` → `liveGoers`'s new `ended`) + the host's podium (`nextStep` →
  `replayEndedFor`: the replay goes on from where it stood, looked at only when the log moved, ≤ once a second) ask the same; "last moved" =
  the newest chunk of the UNBROKEN log (`prefixSeen` — a chunk past a hole never holds a run live).
  **On the emulators** (`c4-keepalive.log`): the review's keep-alive (a sideways hop every 4 s) — the host's report 425 still_live at
  +2 … +10 s, then **COUNTED at +12.2 s** (before: 425 to the cap, 30:00). Unit: the keep-alive out by the replay within 40 s while its
  chunk times alone hold it live; THE CEILING's 30:00 run never over at any of its chunks (the host's incremental replay = the server's fresh
  one), nor with a 60-s dropped signal mid-run; greedy runs over exactly from the hop that ends them.
- Old fixtures that met the replay: a "B still hopping at 7:00" / "still hopping at 5:59" node was ONE hop at tick 9 landing minutes later
  (a run cut behind the clock — never a live one): both now real runs (the planner on the match's own course); console-fix's property
  (liveOf = the host's own rule) now with the replay half, half its JAYWALK nodes real runs.
- **THE PRELOAD BUDGET**: JAYWALK's graph 537 → 545 KB with this code; five long JSDoc blocks of shared kit modules moved VERBATIM to
  docs/games/jaywalk-notes.md (JT2's pattern) → **538.8 KB** (< 540).

## GROUP 3 — D6: THE DAILY WRITE BOUND (053e8fc0)
- **Measured** (the REAL daily writer — pipe, a chunk a second — on a fake clock; `d6-measure.log`): THE CEILING's planner (30:00) **1,626
  chunks · 17 chars** at 60 fps, 1,503 · 32 at 6× with 2-s stalls; the sharpest human-like bot ('robotic', 12 day courses) dies by ~2 min
  (≤ 121 chunks · 26 chars); THE DENSEST LOG THE RULES TAKE (20 hops a second to 30:00 — a writer's worst, not a run) **1,790 chunks · 42
  chars** at 60 fps, **118 chars** at 6× after a 2-s stall.
- **The caps**: **2,400 chunks a try** (keys 0 … 2399 — +34 % over 1,790) × **200 characters a chunk** (+69 % over 118) —
  `tuning.js#DAILY_CHUNKS` / `DAILY_CHUNK_MAX`; the daily's writer splits at 200 (`view.js`; the room's stays 400 — an honest chunk can
  never pass it). A try's node: ~4 MB possible → **≤ ~480 KB**. Refused at the server (`jaywalk-tries.js#writeBound` → `scoreTry` 'too
  many chunks' / 'chunk too long', before anything is joined) and in the rules (`dly/jaywalk/$day/w/$uid/$try/c/$i`).
- Tests: the worst honest tries through the real writer inside the bound; a 2,401st chunk / key 2400 / 201 characters refused; THE CEILING's
  daily scored as before · rules.test "THE LOCKDOWN, D6" (200 chars + key 2399 land; 201 · 400 chars, key 2400 · 9999 refused).

## GROUP 4 — THE CHUNK CLOCK ON SLOW PHONES (053e8fc0 — `tests/integration/e2e-jaywalk-clock.mjs`; logs `clock-*.log`)
Real pages on the emulators with the repo's rules; every page's refused writes watched on its socket (CDP); every node held against THE
CHUNK CLOCK as the rules file writes it; THE HOLD + THE COPYCAT off (the planner is a course-reading script — the other E2Es' flip).

| case | chunks | refused on the socket | the closest | replay = live | counted |
| --- | --- | --- | --- | --- | --- |
| S1 solo · the planner · **4× CPU** · **NO SIGNAL 20 s** (21 → 21, then the backlog) | 152 | 0 | index 40, 77.6 s inside · 99→100 at 188 s | 219 = 219 = 219 | ✓ |
| S2 solo · the planner · **6× CPU** · **LOCKED 60 s** (hidden + JS stopped) and woken | 151 | 0 | index 40, 151.6 s inside · 99→100 at 274 s | 304 = 304 = 304 | ✓ |
| M match · ALICE 4× | 105 | 0 | index 40, 56.3 s · 99→100 at 138 s | 99 = 99 = 99 | ✓ (the match) |
| M match · BOB **6×**, **LOCKED 60 s** mid-match and woken | 59 | 0 | index 40, 125.1 s | 99 = 99 = 99 | ✓ |
| M match · CHARLIE 4× | 105 | 0 | index 40, 56.6 s · 99→100 at 139 s | 99 = 99 = 99 | ✓ |
| D daily try · the planner · **6× CPU** (DAILY_TEST :5181) | 111 (max 10 chars) | 0 | index 40, 78.8 s · 99→100 at 199 s | 158 = 158 (the server's close) | ✓ (every hop on the node: 179 / 179) |

Solo 15 / 15 · match 12 / 12 · daily 7 / 7. The podium never came while ALICE + CHARLIE were still in during BOB's lock (C4's replay check on
the host). The match part's first run: 11 / 12 — the test's OWN in-process `jaywalkMatch` ran THE COPYCAT (three planners on one course make
the SAME run; the emulators' server, flipped off, had counted it): the script now flips it off as the server does → 12 / 12.

**30:00 — THE CEILING, scripted, in real time through the rules + /api** (`ceiling-30-final.log`; the probe: the planner simulated on the
match's / the day's course right after GO, the first bot seed that reaches THE CEILING streamed in real time — a chunk every 120 ms in the
match, a chunk a second split at 200 in the daily, as the two writers send them):
- **THE MATCH** (a room of two, the host out at once): the rival to **30:00 — 3,652 lanes, cause `cap`, 4,444 hops in 4,444 chunks, 0
  refused**; the host's report at **1:00 · 10:05 · 29:00 → 425 still_live** each time (C4: the replay never ends an honest run); at 10:05 his
  delete of the tree → **REFUSED** (B4); at the end the rival's report **counted, n=2, the win, +95**, the host's counted, rank 2, +55;
  THE SERVER's replay of the rival **3,652 = the run's own**.
- **THE DAILY TRY** (a profile two days old — a same-day profile's daily never counts that day): **30:00 — 3,792 lanes, cause `cap`, 4,561
  hops in 1,451 chunks, the biggest 16 characters, 0 refused**; FINISH **counted** (score 3,792 lanes); the node 49.5 KB, inside THE WRITE
  BOUND (1,451 ≤ 2,400 · 16 ≤ 200).
- Two probe errors found on the way, both the SCRIPT's, not the product's (the runs re-made): (1) the raw planner logged one hop AT tick
  108,000 — the server refused that try 'past the cap' (0 lanes); the phone's recorder never logs one (`engine.js#inputProblem`), the probe
  now filters as it does; (2) the planner went out at 6:47 on one course (the blackbird) — hence the pick of a surviving seed.

## GROUP 5 — THE TESTS (the Beelink; my own emulators + `serve.mjs --emu` :5173 + a DAILY_TEST server :5181; logs `Downloads\NEON\jaywalk-lockdown\logs\`)
- **Unit** `node tests/unit.mjs`: **3,755 / 3,755**. The first full run: 3,754 — FREEFALL's engine test "an over-long string refused UNREAD"
  timed `unpackLog` against a wall clock (< 5 ms) and lost under the load of three browsers beside it. A flake is a bug: the check is now
  DETERMINISTIC and stricter — not one character looked up (the reader's own `String.prototype.indexOf`, counted), with a control that a real
  log IS read. This pass's own C3 test got the same treatment before it could ever flake (no unpacker `RegExp.test` on a refused node).
- **Rules** `rules.test.mjs`: **133 / 133** (+ "JAYWALK — THE LOCKDOWN" B4 + C2, + D6). **/api** `server.test.mjs`: **104 / 104** — the first
  run 103: THE CONSOLE FIX's live leader was the same unreal shape (two chunks of second-1 hops stamped 2½ min later — a run the judge CUTS
  behind the clock): now a real run (the planner on the match's course to the 6:00 cap, each chunk at its own time, the "live" node = what had
  landed) — every case of the test unchanged (still_live, the leader wins, a silent phone, an offline one, the cap + its grace).
- **e2e-jaywalk 124 / 124 · e2e-jaywalk-match 124 / 124 · smoke 38 / 38** (side by side) · **e2e-jaywalk-daily-run 90 / 90 ·
  e2e-jaywalk-daily-clock 28 / 28 · e2e-jaywalk-daily ALL GREEN** (one after another — they share the daily's switch) · **daily-jaywalk
  9 / 9** · **e2e-jaywalk-clock 34 / 34** (Group 4).
- THE PRELOAD GRAPH rebuilt (JAYWALK 538.8 KB) + the file hashes.

## THE DOCS
docs/jaywalk.md "THE LOCKDOWN" (+ the pass index row) · docs/match-kit.md (THE PROOF TREE: the mark, a game's own lock, `ended` / `seenAt`) ·
docs/data-model.md (`rooms/{CODE}/pm`) · docs/games/jaywalk-notes.md (five JSDoc blocks moved) · ROADMAP.md · docs/games/plan.md (Step 0).
CLAUDE.md: NO line — it stands at 40,925 of its 40,960-byte cap (`tests/claude-md-size.test.mjs`); the standing text is in the docs above.

## OPEN FOR BEN
1. **RE-PUBLISH** `Downloads\NEON\database.rules.dec15-jwlock.json` (Firebase console → Realtime Database → Rules). It also carries GLOW
   WORDS' bound (THE SERVER-REVIEW PASS) if that is not published yet. Nothing breaks before it: the phones fall back to the old stamp.
   After it: a pass copies database.rules.json over `tests/fixtures/rules-live.json` and deletes the ack.
2. **CLAUDE.md is at its 40 KB cap** (35 bytes left) — the next standing rule has no room; a trim pass (THE CLAUDE.md DIET's way) is due.
3. Named, not asked (an obvious extension): A MATCH ID STAMPED ONCE covers all four proof trees (the stamp is one shared write) — the same
   hole closes for HIGH RISE / FREEFALL / SIDEWAYS (a host who never reported, the rival's report still queued, could re-play a match id).

## SERVERS
Started by this pass and stopped at its end: the emulators (`npm run emulators`), `serve.mjs --emu` :5173 (twice — restarted for D6's
server code), the DAILY_TEST server :5181. Ben's :5190 left running.

**THE CLOUD (the tagged push 0aaf79df, ONE run):** `tests` GREEN — unit shards 1 – 5 + rules + /api + smoke (run 49682939520); the deploy out
(deploy-watch green); `harbor` skipped (a `ci` push). LIVE at 0aaf79df — the new rules wait for the re-publish.
