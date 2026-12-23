# THE DROP — THE TWO CHEATS (Dec 23 2026) — the server review's D4 + D6

The brief: Ben's prompt of Dec 23 (docs/games/plan.md "THE DROP — THE TWO CHEATS") + the inbox entry "Dec 15 12:15 pm — TO PRISM DROP — NEXT PASS". The review: `Downloads\NEON\reviews\review-dec12.md`, its
probes `dec12-probes\dailies2\e05-drop.mjs` (M, P = D4 · S = D6). The rules it left: docs/prism.md "THE TWO CHEATS". RE-PUBLISH: NO.

## Today's code first (Dec 23, 2:15 PM, 1bd1ba09)
Main was green (tests 51406545122, city 51411481717). Both cheats were still open:
- **M:** 20 s of play sent 50 s after GO in one late pause → taken, 30.6 s of the clock erased, the run counted. **P:** 60 s of play 19 minutes late → taken.
- **S:** 31 calls → a log of 24,030 characters, 744,425 bytes stored.

## D4 — THE LATE PAUSE
- **The cause:** a pause that arrives far behind the clock was dated back to its board with no bound on the PLAY it brought, only on the time (20 minutes).
- **Why not "at most 60 s a pause":** it would end an honest run after a one-minute call. The time away says nothing; the play does.
- **The bound, from what the phone really does:** a checkpoint every 30 s from the last answer; a call is given up after 10 s. One upload lost = at most 2 × (30 + 10) s of play since the server's last
  checkpoint → 82 s with a little slack (`LATE_PLAY_MS`).
- **More than that:** not taken, not stored; the run is paused at its last checkpoint, as after a refresh. MY CALL (named): ending the run there would have cost a phone that plays on for two minutes
  without signal and is then locked the whole run, which it keeps today. The phone opens the run again from the checkpoint by the refresh's own path; without that the board would have stood still until
  the clock caught up.
- **A mistake taken back:** a chunk could start inside the checked log and stand in front of it when the log was put together (a late pause or a plain checkpoint). Now only its new part is kept (D6's
  fix), so the checked play stands. An honest overlap (the upload landed, its answer was lost) is still taken; a changed one is not refused by name, it just changes nothing.

## D6 — THE CHUNK STORE
- **The cause:** a chunk that overlapped the checked log was stored whole each time; only the log's length was bounded.
- **The fix:** only the new part is stored, and the room is counted on the run's record in a transaction before the write, so calls at the same moment can't pass it either. ≤ 120,000 characters a run,
  whatever is sent; the busiest honest 8:00 is about 28,000. Cost: one more small database step an upload (about 16 a run, in the background).
- Runs under way over the deploy: a record without the counter counts its log's length; the old chunks join as before (tested).

## The tests (each cheat red on the old code first, the honest cases green on it)
| test | what |
| --- | --- |
| `tests/prism-drop-judge.test.mjs` (+ 6) | 10 s, 1, 5, 15 min away × the last upload delivered / lost · the slowest honest line · the cheat, before and after a checkpoint · a mistake never taken back · the store, 400 at once · an honest 8:00 on a bad line |
| `tests/integration/daily-drop.test.mjs` (+ 4) | the same over `/api`: 15 minutes away with an upload lost · two minutes of slow play · 30 overlapping chunks, then 60 at once · a run under way over the deploy |
| `tests/integration/e2e-drop.mjs` (59 → 66) | section 9, the real screen: over 85 s with no signal, then hidden → LAST CHECKPOINT · 1 PAUSE USED, RESUME, scored |

THE DROP has no phone stories of its own in the `e2e-phone-*` suites; its hides, lost calls and refreshes are in `e2e-drop.mjs`.

## Run here (first run each; the numbers from the logs)
- Unit 4,176 · `prism-drop-judge` + `prism-drop` 31 · `daily-drop.test` 20 · `e2e-drop` 66 of 66, no page error (its first run ended red on my own miscount only: 67 checks planned, 66 written).
- Again on ONE core in software (`--disable-gpu`, the process pinned): 31 · 20 · 66 of 66.
- The review's own probes on the new code: **S** 744,425 → 24,434 bytes for the same 31 calls. **M** and **P** are STILL TAKEN, and have to be: 20 s of play sent 30 s late and 60 s of play sent 19 minutes
  late are exactly what a locked phone with one upload lost sends. What the bound stops is more play than that (`prism-drop-judge` + `daily-drop.test`: minutes of slow play).

## Still possible (Ben is told)
- A changed phone: up to 82 s of play in slow motion, or tried again and again, before each of the 3 pauses, so at most about 4 of the 8 minutes (it was the whole run with ONE pause).
- By design, unchanged: a refresh = back at the last checkpoint, 3 a run; a script can pause, work out its moves inside the 20 minutes and play them in at normal speed.

## NOT tested
- A real iPhone; a real tunnel (the lost calls are made by the test); the live site.
