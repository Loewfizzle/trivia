# FREEFALL — THE TWO REDS + THE CAP (Dec 16 2026)

The brief (the dailies chat, checked Dec 16): Group 0 = the two intermittent `e2e-freefall-match.mjs --fast` reds on the Beelink (the inbox's
"Dec 15 — TO THE FREEFALL CHAT — THE NEXT FREEFALL PASS's GROUP 0" + THE LID PASS's Dec 16 evidence); Group 1 = THE SERVER REVIEW's D6 for
FREEFALL — THE CAP. The owner's decisions: `docs/games/plan.md` "FREEFALL — THE TWO REDS + THE CAP (Dec 16)". The rule itself:
`docs/freefall.md` "THE CAP". `js/core/daily-points.js` NOT touched (the dailies chat's re-tune).

## GROUP 0 — THE TWO REDS (+ a third the loop found) — all three were THE TEST's, none the game's

Reproduced first, on the code as it stood (a worktree of 6722eb91 on :5174 — the suite unchanged but for two DIAG notes), the WHOLE `--fast`
suite in a loop, each run its own log (`Downloads\NEON\ff-reds-cap\logs\base-*.log`, `base-summary.txt`):

| run | [3 host change] podium | [4 lock + signal] BOB's row | [D fix b] S15 |
| --- | --- | --- | --- |
| 1 | green | **RED** (BOB refused 'copy') | **RED** (darkness 3 floors behind, not out) |
| 2 | green | green | green (out 0.5 s after the show) |
| 3 | green | green | **RED** |
| 4 | green | green | **RED** |
| 5 | green | **RED** (BOB refused 'copy') | green (out 0.5 s after the show) |
| 6 | — (FATAL: match 2's podium timed out — this run overlapped a stray full `node --test` of mine whose integration suites wipe `rooms/`; not counted) | | **RED** |

**S15 — the cause (the TEST):** the check set the page clock (`performance.now` + the rAF timestamps) 20 s BACK but let NO real time pass
(0.4 s hidden). The stage re-anchors a match's tick 0 from the SERVER's clock at the show (`stage.js#show` — FIX B's S15 fix, correct), so the
ball came back exactly where the match's clock said: ~1 s on — not out (the darkness was 3 floors = 6 s behind in every run). It went out only
when the ONE frame already asked for on the OLD clock (scheduled before the patch) ran AFTER the show: its timestamp 20 s ahead of the new
clock jumped the run 20 s → THE LIGHTS WENT OUT. A race between one rAF callback and a CDP round trip — green alone / red under load. Proven by
the DIAG note: "3 floors ahead · not out" (red) vs "3 floors ahead · out 0.5 s after" (green) with the same darkness. **The fix:** the page is
hidden for 20 s of REAL time (the world goes on, the match's clock with it), THEN its clock is set 20 s behind (what an iOS sleep leaves), the
frames already asked for on the old clock spent while still hidden (two rAFs), then shown: the re-anchor alone puts the ball 20 s on → OUT at
once (and without the re-anchor it would hang where it was → still red: the check still proves FIX B). The assertion is unchanged (+ the run
not already over before the show).

**[3 host change] + [4 lock + signal] — the cause (the TEST): THE COPYCAT on the test phones.** The fixture plays ONE hand ('play') on ONE
tower on every phone at once; test phones in step land alike — the same floor at the same tick — and THE SERVER's COPYCAT
(`api/_lib/freefall.js#isCopy`: 30 landings in a row alike, or 90 % of 60+) rightly refuses the later node 'copy'. The host's podium can never
know it (the copycat is the server's alone — THE GO-LIVE), so part 3's STRICT check (the host's rows = the server's) and part 4's "BOB judged
honest" go red whenever the shared row reaches 30. Measured on every match the loop left on the emulator (`copy scan` — the server's own replay
+ `copyScore` for every pair): part 3's four phones share **25 – 28 landings in a row, 97 – 100 % alike** in EVERY run — two or three landings
from the line (a host change a second slower = red); part 4's match 2 crossed it in run 1 (**row 32** — BOB 'copy'). Part 4 already tried "ALICE
takes a bounce more first" — a lag in SECONDS rounds to whole bounces (0.6 s) and the phones fell in step again. **The fix:** OWN HANDS — each
phone plays 'play' at a pace of its own (phone 0 none · 1 one extra bounce every floor · 2 on every 2nd · 3 on every 3rd), so no two phones ever
fall at the same pace: in step for a few landings at the most, never 30, never 90 %. Parts 3 + 4. The assertions unchanged (part 3 stays STRICT).

**THE LID evidence (Dec 16 entry) — NOT the same cause.** THE LID's scene (a guest's page frozen by CDP mid-FREEFALL MATCH, then resumed):
its stage's tick stuck (396 → 396) AND its GL frame count stuck (497 → 497) for 20 s after the resume — the page drew NO frame at all, so no
clock re-anchor could matter. FREEFALL's match stage steps a run only from its frame loop (a hidden page's run is caught up at the show); a
page that is resumed but gets no animation frames (still hidden / a background tab) never ends its run, never writes `e`, and the room waits
IDLE_OUT + DROP_WAIT. Named for the next FREEFALL pass (the inbox): a timer-driven catch-up for a MATCH page with no frames.

## GROUP 1 — THE CAP (D6)

- **MEASURED** (`tests/freefall-cap.test.mjs` — the REAL writer, wired as view.js / daily-run.js wire it, THE CEILING's 30:00 with a move EVERY
  tick at full spin = 3 characters a move, the densest log there is; × 3 frame rates × 3 lines): the most chunks — a room's node **7,027**, a
  daily try (3 holds = 4 legs, together) **7,074**; a steady 60 fps chunk ≤ 51 characters; split at 200 the longest is 198; **unsplit, a 6×
  phone with 2 s stalls makes 441** (the old writer's 400 split was reached by honest phones → the READ bound stays 400 for stored runs). THE
  WORST RUN the engine plays (`kit/ff-cap.mjs#worstRun`: 107,996 moves, floor 5,999, THE CEILING) as a phone sends it: 7,200 chunks, ≤ 42
  characters.
- **SET:** 8,000 chunks (keys 0 … 7999) × 200 characters (was 10,000 × 400) — 7,200 + 11 %; 200 = JAYWALK's + SIDEWAYS's number, ≥ 22 of the
  longest entries (9). In `proof.js#CLOCK` (the writers split at 200 and stop at 8,000), `proof.js#writeBound` in `judgeNode` (a room's run —
  the server's `freefallMatch` / `freefallSolo` AND the host's podium), `legs.js#logOf` (a daily try's legs counted together, before anything is
  read) and database.rules.json (both nodes' `.validate`).
- **LEGACY:** `proof.js#CAP_AT` = Dec 17 2026, 4 am New York (after this deploy): a run whose server-stamped GO is before it is never measured
  — every path (FINISH of a try still open, RECOUNT, THE AVERAGE, a HELD day's RELEASE, a room's podium) judges it as before. My call, named:
  gating by the run's own GO (not by the path) keeps the recount honest both ways — it never refuses an old run, and never credits a new one
  its close refused.

## RESULTS — THE PROOF (the fixed code, main on :5173, fresh `serve.mjs --emu`)
- `e2e-freefall-match.mjs --fast`, the WHOLE suite: **5 / 5 runs, 130 / 130 each** (`fixed-*.log`) · `--only=d`: **15 / 15 runs, 19 / 19 each**
  (`onlyd-*.log`) · `--only=a`: **15 / 15 runs, 105 / 105 each** (`onlya-*.log`) → S15 **20 / 20**, [3 host change] **20 / 20**, [4 lock +
  signal] **20 / 20**. S15 now ends the run 0.1 s after the show in every run (tick 846 — the match's clock), still falling just before it.
- THE COPYCAT on the fixed runs' part-3 matches (4 phones): the longest run of landings alike **≤ 11** (was 25 – 28; the line is 30), ≤ 82 % alike.
- Two tries at OWN HANDS on the way, both named: the first paces (an extra bounce every 1st / 2nd / 3rd floor) were too slow — part 4's
  CHARLIE, standing 3.9 s on safe ground for the lock, was caught by the darkness (`fixed-v1-1.log`); the second (every 3rd / 4th / 5th) still
  red the same way — the walker counted the bounces on the floor it STARTED on afresh, so back from the stand he bounced twice more before the
  gap (`fixed-v2-1.log`). The fix: the start floor counts as bounced (as 'play' takes the gap at once).
- **ANOTHER RED met on the way (NO RED IS EVER CARRIED) — `tests/integration/daily-freefall.test.mjs`, the TEST's:** red 2 of 2 runs on this
  pass's code, green once on the base code — A FULL TRY (`w`: the server 'dark', the phone 'made') / THREE TRIES; then THE RECOUNT (201 vs 200).
  The cause: its phone (`playLeg`) rebuilt the run with `standAfter(seed, ev)` — the default CLASSIC set — while every new try is DEEP; on a
  tower the bot took to floor 200 the phone 'made' the classic BOTTOM and the server's judge fell on. And the suite wipes `dsecret` without
  pinning `DAILY_SECRET`: a RANDOM tower each run (so red or green by luck — not this pass's code). Fixed: the phone plays the try's own set
  (`rs` from START's answer — what daily-run.js does) + the secret pinned (`freefall-daily-test-tower`, as daily-drop · glow · jaywalk ·
  sideways pin theirs). Then 3 / 3 runs 12 / 12.
- /api on fresh emulators: `rules.test` 135 / 135 · `server.test` 106 / 106 · `daily-release.test` 12 / 12 · `ff-cap.test` 2 / 2.
- Browser, on fresh emulators + a `DAILY_TEST=1` server: `e2e-freefall-daily.mjs` ALL GREEN · `e2e-smoke.mjs` 38 / 38 (THE PAGES LOAD first, Chromium + WebKit).
- Unit: `node tests/unit.mjs` the final run 3,781 / 3,781 (the first 3,780 — THE DOCS' LINKS naming this log before it existed) ·
  FREEFALL's unit suites 188 / 188 + `tests/freefall-cap.test.mjs` 8 / 8 · `tests/integration/ff-cap.test.mjs` 2 / 2 on fresh emulators.

## SERVERS
Every server this pass started (the emulators ×3 starts, `serve.mjs` on :5173 ×3 + the worktree's :5174) was stopped by its PID at the end;
the worktree removed (its node_modules junctions deleted as links first). Ben's :5190 left as found.

## OPEN FOR BEN
- RE-PUBLISH the rules (THE CAP on both FREEFALL nodes + everything still owed): `Downloads\NEON\database.rules.dec16-ff-cap.json`.
- Nothing else new to decide.
