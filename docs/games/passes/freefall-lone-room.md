# FREEFALL — A RUN ALONE IN A ROOM (Dec 2, 2026 — Claude Code, Opus; the owner's decision: `docs/games/plan.md` "FREEFALL — A RUN ALONE IN A ROOM")

RE-PUBLISH the rules: **NO** (`database.rules.json` untouched — a server-only fix).

## THE REPORT (the owner's own account, BEN #3112)
A 2-player FREEFALL match on Dec 2 (~8:00–8:16 pm Eastern). The rival (Zack) never passed a floor: he sat at the top, closed the app, and the dark
took him. The owner fell 208 floors (his share card: "MATCH · 1ST OF 2 · 208 FLOORS · 21 BLAZES"). Nothing reached the board: /admin showed
FREEFALL · DEEPEST RUN all time 199 (#3), this week 186, and no held run.

## THE CAUSE — CONFIRMED
`api/report.js#processReport`, THE REAL PLAYER COUNT: `realPlayers(named.filter(playedIt), …)` counts only the names the server's own replay saw
PLAY (`freefallMatch`'s `played`: passed a floor — FR7 FIXES B, A SEAT IS NOT A PLAY). Zack's node passed none → 1 real player → the match
is paid as a solo run, `ex.rows = { [uid]: asSoloRow(row) }`. `asSoloRow` = `{ rank, win: false, solo: true, c: { p: 1 }, rec: {}, sv }`. It
threw away the row's `rec['freefall-solo']` (the 208), its feats `f` (the cards), and the match row never carried `av` (a match row has none).
`core/progress.js#matchStep` then paid the solo XP + the streak day and wrote no best, no average and no card. The run was not HELD (that would
have shown on the HELD LIST), so it was an honest proven run that the lone-room path dropped. The same `asSoloRow` serves every game.

## THE FIX (Groups 1 + 2 — server only; nothing a client writes is read)
- `core/match-report.js#LONE_RUN`: an explicit list of the proof games and their per-run board, `freefall` → `freefall-solo` (Group 2 adds
  `highrise` → `highrise-solo` and `jaywalk` → `jaywalk-solo`), with how THE AVERAGE reads the server's replay row (floors · floors · lanes)
  and what is match-only (`drop`: JAYWALK's `mothership`).
- `#loneExtras(gid, row, result)` (PURE): for a row the server replayed (`sv: 1`, `result` not `bad`) it gives `{ lr: 1, rec: { board: v },
  av: { board: replay }, f: the feats minus drop, sp }`. `api/report.js` lays it over `asSoloRow` on the one-real-player path. Any other game, a
  held row (no `sv`), or a refused row gets `null`, so the bare solo row is unchanged.
- `#loneHeld(gid, r)`: a HELD lone run's /admin row is a SOLO run's (`so: 1`, no mothership). A RELEASE then writes the average + the counted play,
  as for a solo run (`progress.js#releaseStep`).
- `core/progress.js#matchStep`: `room = n !== 1 || row.lr`. A lone room's run is a ROOM match for THE DAILY CEILING: past the 20th counted room
  match of the streak day it pays nothing (`ceilingStep`), and it counts toward the 20. Its XP stays a solo run's (the solo cap); it was before too.
- Kept off, as before: the win, the placing, the wins board, the win rate (`c` = `{ p: 1 }`), `ex.hw` (THE HELD WINNER / Call the Winner — dropped
  for a solo match). The room's own game-night table (`rooms/{CODE}/night`) is the host's and display-only. The server never paid it and still doesn't.

## GROUP 2 — JAYWALK + HIGH RISE: YES, the same rule
Their lone room went through the SAME line (`asSoloRow`, `rec: {}`). A JAYWALK match where only one player hopped, or a HIGH RISE match where only
one landed a slab, dropped jaywalk-solo / highrise-solo, the splits, the average and the cards the same way. Both are in `LONE_RUN`, limited to
their per-run board + its average + the replay's cards (+ JAYWALK's splits). Their only match-only thing, JAYWALK's mothership card, stays off.

## GROUP 3 — THE OWNER's 208: NOT RECOVERED (OPEN FOR BEN)
- The build machine has NO server read of the live database (no service-account key, no Vercel CLI; `rooms/.read` is false). A room IS readable
  by any signed-in client that knows its word (`rooms/$code/.read = auth != null`). With the owner's OK and his room word (TENT), ONE read-only
  copy was tried at ~8:58 pm ET: an anonymous sign-up with the public web key (one new anonymous uid, as any visitor's) → GET `rooms/TENT` →
  **null: the room was already gone** (swept or closed, ~40 min after the match). Nothing saved (Downloads\NEON\freefall-lone-room\ has no
  saved-match.json), nothing written.
- The room is LIVE data: swept an hour after its last activity (`api/_lib/room-sweep.js`) and never in a backup. The proof node
  `rooms/{CODE}/ff/{matchId}/{uid}` is likely gone soon after the match, and certainly before any deploy of a new tool.
- The match is already sealed `results/{CODE}_{matchId}` = `done` (XP + the streak were paid), so a re-report does nothing. A recovery would need
  a RELEASE-like owner path (re-judge the node with the same judge → `releaseStep`: board + average + cards, no XP). That is a new owner tool,
  not ≤ 30 min, and useless once the node is swept. Not built.
- Found on the way (not this pass's): the PC's SECOND backup copy (`C:\Users\benja\NeonBackups`) has not saved a night since Nov 15. The
  scheduled task "Neon Speakeasy nightly backup" fires every night at 4:45 am and exits with code 1 (last: Dec 2 4:45 am), writing nothing to
  `backup.log`. /admin → BACKUPS should show that copy RED.

## CALLS I MADE (obvious / established pattern)
- The lone room's XP stays the SOLO run's (the solo cap, as before this pass); only the ceiling treats it as a room match. The owner's "the daily
  match ceiling still applies" taken literally: past 20 room matches a lone room pays nothing, and it is one of the 20.
- JAYWALK's mothership card stays off in a lone room (a match card; "exactly as a solo cartridge run would").
- A HELD lone run's /admin row is a solo run's, so a RELEASE gives the average too ("held as any run" = as any SOLO run).

## TESTS
- `tests/lone-room.test.mjs` (pure, 7 cases): the owner's 208 → the lone row (rec 208 · av 208 · the cards; no win); matchStep beats a 199 best,
  all time + this week, THE AVERAGE, the cards, a counted play, no win; THE HOLD (no `sv` → nothing; the /admin row `so: 1`, no mothership); a
  refused / unreplayed run + OVERCLOCK / PRISM / HOLD'EM / CIPHER = the bare solo row; JAYWALK + HIGH RISE (lanes · floors, never the sort
  number; no mothership); THE DAILY CEILING (the 21st capped, the 20th counted + counted toward it; a plain solo run keeps its own cap).
- `tests/integration/server.test.mjs` "FREEFALL LONE ROOM" (the emulators, FREEFALL · HIGH RISE · JAYWALK, each a 2-player room whose rival
  is on time and never plays): (a) the run counted — n 1, no win, the board all time + this week, THE BOARD's rows, THE AVERAGE (its own
  floors / lanes), the replay's card flags, no win, no wins-board row, a counted play, the rival untouched; (a2) a deeper lone run beats the best,
  all time + this week; (b) a too-perfect lone run HELD: XP paid, `rejected` names the board, no row, no average, the HELD LIST row `so: 1`;
  (c) a real 2-player FREEFALL match: the win, n 2, both credited. Proven against the code before the fix: red at "the run reaches its per-run
  board (freefall-solo)".

## THE RUNS (the Beelink, locally, fresh emulators + `serve.mjs --emu`)
- unit `node --test tests/*.test.mjs`: **3,221 / 3,221** (+ the CLAUDE.md size + coverage checks after the one-clause line).
- `/api` `server.test.mjs`: **85 / 85** · rules `rules.test.mjs`: **121 / 121** (then FRESH emulators for the browser runs).
- smoke (THE PAGES LOAD): **31 / 31** · e2e-freefall 64 / 64 · e2e-freefall-match 129 / 130, then **130 / 130** run alone (the red: "on ALICE's
  phone his ghost is never OUT" in SECTION 4 lock + signal, a view check this server-only change never reaches: a flake) · e2e-highrise-match
  35 / 35 · e2e-highrise 121 / 121 · e2e-jaywalk-match 124 / 124 · e2e-jaywalk 123 / 123 · e2e-profiles 148 / 148 · e2e-prism PASSED ·
  e2e-oc-2 27 / 27 · e2e-holdem 25 / 25 (all FAST=1). Every server this pass started was stopped (the owner's :5190 preview left running).
