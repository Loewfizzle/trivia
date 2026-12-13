# SIDEWAYS — THE LOCKDOWN CHECK (Dec 13 2026)

Before THE SIDEWAYS DAILY goes live by itself (Mon Dec 14, 4 am ET): THE LOCKDOWN PASS (docs/harbor/passes/lockdown.md) made rooms
member-only and added THE CHUNK CLOCK to every proof chunk. This pass proves SIDEWAYS lives with both, and fixes the match E2E's red under load.
The owner's decisions: docs/games/plan.md "SIDEWAYS — THE LOCKDOWN CHECK (Dec 13)". The standing text: docs/sideways.md "THE CHUNK CLOCK +
MEMBER-ONLY ROOMS".

**RE-PUBLISH: NO** — `database.rules.json` did not change (THE CHUNK CLOCK's bound is right for SIDEWAYS as it is; the file Ben publishes is
still `Downloads\NEON\database.rules.dec13-lockdown.json`, identical to the repo's — checked).

## STEP 0 — the decisions (76ed9519)
docs/games/plan.md "SIDEWAYS — THE LOCKDOWN CHECK (Dec 13)". The start checks: `gh run list` green (the last tagged push 5d3ac654 — tests +
harbor); THE ADD-ON INBOX — no OPEN entry for SIDEWAYS (THE LOCKDOWN PASS's "(4) part C red → the next SIDEWAYS pass" = this pass's GROUP 3);
the lab export — no open FIX mark.

## GROUP 1 — THE CHUNK CLOCK vs SIDEWAYS: NO HONEST CASE REFUSED
**How SIDEWAYS numbers + times its chunks.** One writer, `kit/proof-writer.js`, pumped from the frame:
- **solo + match** (`screen.js` → `rooms/{CODE}/sw/{matchId}/{uid}/c/{i}`): `i` = the writer's own count from 0; a chunk only when there are
  new events; every 250 ms at most (`CLOCK.flushMs`) and never while a chunk is in the air (a stalled one: once a second after 1.5 s) —
  **≤ 4 a second**. Its GO = the node's `go` (the phone's own, the server's `now`, written 1.8 s before the count's end in a match / at the
  tap in a solo run) — before any chunk can be written (the rule asks for it).
- **the daily** (`daily-run.js` → `dly/sideways/{day}/w/{uid}/{try}/c/{K0 + i}`): `pipe` — every 250 ms whatever is in the air; `K0` = the
  chunks already on the node (a fresh page, an adopted try). Its GO = the try's `go`, the SERVER's (tick 0 = GO + 600 ms), never moved by
  a pause (each way back is its own stamp `h/{k}`). The hold's `!` goes up at once (`flush('now')`).
- An event is ≈ 2 characters (`packRange`); the ace makes 4.6 a second, at most one a tick (60 a second): a 250 ms flush never nears the
  400-character cap — a long frame / a backlog splits into 2 – 3 chunks at most.

**The bound (the rules file, read by `tests/integration/kit/chunk-clock.mjs#clockOf` — never a copy):** index `i` of 2+ digits only once
`now − go ≥ (lead(i) − 10) / 7 s − 2 s` (`lead` = its leading digit + zeros: 40 → 2 s · 100 → 10 s · 1000 → 139 s). 0 – 39 land at once. A
chunk that lands LATE (no signal, a slow line) only ever lands older: lateness can never break the clock — only a writer FASTER than 7 a
second could, and SIDEWAYS' is ≤ 4 + its holds.

**THE PROOF — every case on a REAL page** (`tests/integration/e2e-sideways-clock.mjs` — the emulators with the repo's rules file; every page's
socket watched by CDP: a chunk refused once and got in on a retry would leave no trace on the node — `refusalWatch` sees the socket's own
answer; every node read whole at its end and held against the rule):

| case | chunks | refused on the socket | the closest any chunk came | the digits |
| --- | --- | --- | --- | --- |
| S1 solo · the ace at **4× CPU** · 200+ corners · **NO SIGNAL 20 s** mid-run (142 → 142 chunks, then the backlog at once) | 1,222 | 0 | index 40, 12.7 s inside | 9→10 4.8 s · 99→100 35.3 s · **999→1000 363.6 s** |
| S2 solo · the ace at **6× CPU** · 200+ corners · a PAUSE (PAUSED · 3 · 2 · 1) | 1,221 | 0 | index 40, 12.7 s | 9→10 4.9 s · 99→100 43.7 s · **999→1000 363.9 s** |
| S3 solo · **THE THUMB bursts** at 6× CPU (real CDP touches, ≈ 15 a second, THE PRESS QUEUE) | 56 | 0 | index 40, 12.4 s | 9→10 4.9 s |
| room M1 · 4 phones · BOB **NO SIGNAL 20 s** (24 → 24, then 55) · CHARLIE **REFRESHED** mid-match | 111 · 71 · 38 · 112 | 0 | index 40, 13.5 s | 99→100 36 s |
| room M2 · **REMATCH** in place · BOB's **LOCKED PHONE** (hidden + its JavaScript stopped 25 s) · the **HOST's tab CLOSED** → a new host | 46 – 157 | 0 | index 40, 13.3 s | 99→100 36 s |
| room M3 · the NEW host's REMATCH (BOB + CHARLIE dealt in) | 33 – 36 | 0 | — | 9→10 6 s |
| daily T1 · **all 3 pauses (one of 90 s)** + **NO SIGNAL 20 s** | 173 | 0 | index 40, 19.6 s | 99→100 143.9 s |
| daily T2 · PLAY AGAIN · a pause → a **FRESH PAGE** rebuilds the held try (K0 = the node's count) | 69 | 0 | index 40, 20.1 s | 9→10 5.1 s |
| daily T3 · PLAY AGAIN at **4× CPU** to the 1001st chunk | 1,003 | 0 | index 40, 12.4 s | **999→1000 361.0 s** |

Every judged run = its podium / its end card (the server's replay: `verifyRun` · `sidewaysMatch` · the daily's record). The closest any chunk
came is ALWAYS index 40 (2 s asked, it lands at ~14 s): past it, SIDEWAYS' writer only falls further behind the clock (index 1000 asks
139 s, lands at ~362 s).

**The bound for every case, as a permanent unit test** (`tests/sideways-chunk-clock.test.mjs` — the REAL writer on a fake clock, the rule
from the file): 54 runs of 12 minutes' driving — 60 fps · a 4× phone · a 6× phone with 2-second stalls × the ace's 4.6 events a second ·
THE THUMB cap's bursts (30 a second) · an event every tick (60 a second, the ceiling) × a good line · a jittery line (0.3 – 0.9 s) · NO SIGNAL
20 s + 75 s (THE DROPPED SIGNAL's longest) — the room's writer (with a rejoin) and the daily's (pipe, 3 pauses, one of 9 minutes, a fresh
page); a 44-minute run to the writer's own cap (10,000 chunks); a fresh page after EACH pause. Never refused; the judge's own ceiling
(`core/proof.js#overChunkCeiling`) holds every node too; the closest 8.4 s inside the clock.

**Nothing to fix:** no honest case was refused — the rule's bound stays (RE-PUBLISH: NO). The writer's own 10,000-chunk cap (≈ 42 min of
steady steering at 4 a second) is older than this pass and not THE CHUNK CLOCK's (the rule allows up to index 9,999 too).

**The one product change:** `stage.js#driver(name)` answers on a TEST ghost's page too (`o.testBot` — a local emulator page only, never
the live site): the E2Es END a run on purpose (the wheel let go → the next bend) instead of waiting out a seed's long tail.

## GROUP 2 — MEMBER-ONLY ROOMS (the same E2E's `room` part — 37 / 37)
- **The joins, all through the server (`/api/profile roomJoin`):** ALICE hosts · BOB by the LINK (`?room=`) · CHARLIE types the WORD
  (the title's JOIN, no link) · DAVE, a friend on a fresh phone, opens ALICE's shared link: the room **REFUSED** to him before his seat
  (meta), JOIN filled with the word, **READ** once seated (the grant).
- **Rejoin after a refresh** (CHARLIE, mid-match: back in, his run ended from its node — stranded, never a second run) · **after a locked phone**
  (BOB: still seated, online again) · **a host change** (the host's tab closed mid-run → CHARLIE took over, the podium came) · **a rematch** in
  place, twice (BOB + CHARLIE dealt in each time).
- **A STRANGER reads nothing:** meta · players · sw · game → REFUSED.
- **Nothing in the SIDEWAYS cartridge reads or writes a room it is not seated in:** the code (every path: `screen.js` →
  `rooms/{its CODE}/sw/{match}/{uid}` + `game/x/{uid}`; `index.js#livePaths` → `rooms/{its CODE}/sw/{match}`; `daily-run.js` → `dly/…`) —
  every `code` is the phone's own room; on the pages, no socket request to another room. The refused requests seen are the console's, all
  expected: the word's probe READ before a seat (free vs taken is never told) · the join's `meta/status` READ before the grant (the server's
  answer decides) · THE STAMP's race (every phone asks `sw/{match}/t0` + `pt`, the first wins) · a non-host's claim.
- **Bot seats:** the product has none (`core/bot-ua.js` is the crawler check); the seats the test ghost drives (`&swbot=`) are real seats.
- **Found on the way (a test artifact, not the game):** a CDP lifecycle FREEZE (`Page.setWebLifecycleState frozen`) puts the page into
  Chromium's back-forward cache — its socket closed, the page never back (e2e-sideways-match.mjs found it first). The lock is the page hidden +
  its JavaScript stopped (the debugger's pause) — iOS's way.

## GROUP 3 — THE MATCH E2E's RED UNDER LOAD: TWO WAITS THAT RACED, NOT THE GAME
THE LOCKDOWN PASS's full run (14.7 min, the whole browser phase at once): part C 39 / 41 — then 41 / 41 alone. Both reds, read from its log
(`Downloads\NEON\lockdown\final\sideways-match.log`) and reproduced in kind:
1. **5 · "ALICE's block came: no plain list there"** — the podium's board block came AFTER `PLAIN_AFTER_MS` (3 s) on a busy machine, so FIX B
   S15's PLAIN LIST showed first and the block TOOK IT OVER — exactly the product's promise for a slow phone / line (`screen.js#plainList`).
   The check asked "never shown" the instant CHARLIE's list was found. **Fix (the test):** the check asks what the product promises — the
   block comes, and once it is there no plain list is left; when each came is recorded (run 1 under load: the block 1.0 s after her podium).
2. **8 · "the run ends → its podium" (240 s)** — the run was never stuck: the clock is the wall's (`stage.js#catchUp` — every due tick, a
   slow frame never slows the run) and the test ghost plays per TICK, so a run lasts what its SEED makes it. The 'great' ghost over 150 seeds
   (the engine + `bot.js`, the page's own `lite` plan): p50 98 s · p95 222 s · the longest 334 s — the 240 s wait (started ~32 s in) lost
   to that tail once in ~15 runs, and the FATAL after it read `g.results` with no podium. **Fix (the test):** the section is about the PAUSES —
   once both are proven the wheel is let go (`stage.js#driver(null)` — the new test-ghost hook) and the next bend ends the run, every seed
   (run 1: the podium 4.1 s later); the judge's line reads a missing podium row as a FAIL, never a crash.
- `SW_CPU=<rate>` — every phone of every room throttled from its join (the slow-phone load); the three green runs: `SW_CPU=4`, each with other
  suites running beside it (run 1: the clock E2E's room part + the daily E2E + steer-touch · run 2: the match's parts A + B + steer-touch +
  smoke · run 3: the clock E2E's solo part — three phones at 4× / 6× CPU).

**Found on the way — e2e-steer-touch QUICK TAPS "THE GLASS" red once under the same load** (50 / 51: "caught by sw-out") — `fresh()` ends with
1.1 s of nobody steering; on a bend the car went OUT and its card covered the glass when it was sampled. **Fix (the test):** the glass is
sampled while the ace holds the car on the road, only from a run live in that same instant (the cancel rows' own retry, up to 3 runs).

## THE TESTS (the Beelink; my own emulators + `serve.mjs --emu` :5173 + a DAILY_TEST server :5181)
Every long run with its own timeout + its own log (`Downloads\NEON\sideways-lockdown-check\logs\`); the screenshots under that folder.
- **Unit** `node tests/unit.mjs`: 3,628 / 3,629 → the one red = THE PRELOAD GRAPH's size note (SIDEWAYS 880 → 881 KB from the stage.js
  comment) — `node scripts/build-preload-graph.mjs` + the hashes → 3,629 / 3,629 (the new `sideways-chunk-clock.test.mjs` 5 / 5).
- **e2e-sideways-clock** — solo 24 / 24 (twice) · room 37 / 37 (after the test's own three fixes below) · daily 24 / 24.
- **e2e-sideways-match part C under load** (`SW_CPU=4`, every phone at 4× CPU, with other suites beside it): **41 / 41 · 43 / 43 · 41 / 41 —
  three in a row** (ALICE's block 1.0 · 1.6 · 0.6 s after her podium; section 8's run ended 4.1 · 3.6 · 3.1 s after the wheel was let go).
  Parts A + B under the same load: 86 / 86.
- **e2e-sideways-daily** (the DAILY_TEST server :5181): ALL OK (33 checks).
- **e2e-steer-touch (WebKit)**: 50 / 51 → THE GLASS (above) → 51 / 51.
- **Smoke**: 35 / 36 — the one red: THE PAGES LOAD, **WebKit /board**: "ResizeObserver loop completed with undelivered notifications"
  (below — OPEN FOR BEN).
- **Rules + /api:** not run — `database.rules.json` and `/api` did not change (the room part's member-only checks ran against the rules file on
  the emulators).
- The test's OWN fixes on the way (the E2E is new): CHARLIE's join by the word is the title's JOIN (`.nd-joinbtn` + `.nd-code-in`); a test
  ghost set AFTER a rejoin (the rejoin rewrites the address — identity.js#setUrlRoom); the lock = hidden + the debugger's pause.

- **THE CLOUD (the tagged push f46a2550, ONE run):** `tests` GREEN — unit shards 1 – 5 + rules + /api + smoke (run 49128056347); the deploy out
  (deploy-watch green); `harbor` skipped (a `ci` push).

## OPEN FOR BEN
- **WebKit's "ResizeObserver loop completed with undelivered notifications" on /board (smoke's THE PAGES LOAD — red once, under this pass's
  extra load; not this pass's code; 47 WebKit loads of /board since, quiet and under 12 – 16 CPU burners: 0).** The mechanism, traced (every
  observer labelled): on a slim card with a hero, ONE ResizeObserver delivery lays the plate's step (`vault/strip.js#layStep` — its
  `max-width`), the name narrows (101 → 91 px), `ui/fit.js` refits the name in the same delivery, the plate's size moves again — the browser
  lays the page out right THIS frame and hands the last notification over the NEXT one, reporting it as a page error. The product's own error
  log already drops it (`js/errlog.js` IGNORE — "a browser-internal ResizeObserver warning"), and four suites skip it. **Two ways, your call:**
  (a) THE PAGES LOAD reads the same list as `errlog.js` (one shared list of the browser's notices, counted on the row, never a failed page —
  nothing in the product changes); or (b) move the refit / the step out of the delivery (the next frame) — the notice goes, but a slim card
  shows its name a frame wrong first (the INVISIBLE SWAP kind of flash). Not built: (a) loosens a check, (b) changes every slim card's first
  frame — neither is mine to pick the night before the daily.

## SERVERS
Started by this pass and stopped at its end: the emulators (`npm run emulators`), `serve.mjs --emu` :5173, the DAILY_TEST server :5181.
Ben's :5190 left running.
