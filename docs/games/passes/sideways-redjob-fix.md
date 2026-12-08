# THE RED CLOUD JOB FIX — SIDEWAYS's server fixture (Dec 8 2026)

RE-PUBLISH: NO (database.rules.json not touched). The cloud's `rules + /api + smoke test` job (tests.yml) — red on three closes in a row:
SIDEWAYS P6 (48028680250 — expected 42, got 43), SIDEWAYS P6B (48107960505 — 43 vs 44), THE SCHOOL-BOOK FIX (48178651141 — 44 vs 45).
Every time ONE case: `server.test.mjs` test 87, "SIDEWAYS P6 — THE FRESH BOARD … P6B: a v8 run ranks on the same board". The job runs
`set -e`, so since P6 nothing after `server.test.mjs` (progression, sightings, lab, vault, the dailies, friends, HOLD'EM's dealer, the smoke
test, CONN, presence) had run in the cloud either.

## WHAT WAS TRUE — A STALE FIXTURE, not a phone-vs-server disagreement

The fixture's `runOf()` drove the `decent` bot with `while (R.car.st === 0 && R.car.t < 90 * TICK_HZ)` — a 90 s STOP — and took its
"phone" score (`resultOf`) at the stop. The judge (`proof.js#judgeSolo` → `engine.js#replay`) plays the log to the run's REAL end (OUT or THE
CEILING, the last input held after the last event). A run still ON THE ROAD at 90 s was never a phone's score: the car, holding its last
input, ran wide ~70 ticks later with one more corner. P6's fairer traffic (v7), and P6B's (v8) more so, let the same bot outlive 90 s —
exactly when the case went red.

THE PROOF (a throwaway probe — the fixture's runOf to the letter + `judgeSolo` on its node + `replay` of its log with no stop, 10 seeds a
rule set, no emulators):

| rule set | runs | cut at 90 s (still driving) | fixture ≠ judge | of those cut |
| --- | --- | --- | --- | --- |
| v7 | 10 | 1 | 1 | 1 |
| v8 | 10 | 3 | 2 | 2 |

- A cut v8 run: the fixture's 42 corners (st 0, outTick -1 — never ended) · the judge 43, OUT at tick 5,500 (the stop was 5,400) · the SAME
  log played on in the engine with no stop (a phone that never stops a run until OUT): 43, tick 5,500 — **the engine = the judge**.
- In all 20 runs the engine played to its end = the judge (corners + outTick). Every run that ENDED before 90 s: fixture = judge.
- The third cut v8 run agreed only by luck (42 = 42): its car ran wide at tick 5,451, before its next corner.

So the server never paid a score a phone didn't show: the phone's finished run and the judge's are the same run.

## WHAT CHANGED

- `tests/integration/server.test.mjs` test 87's `runOf()`: EVERY FIXTURE RUN ENDS — the bot drives until OUT; past 150 s the thumb lets go
  (input 0: the car runs wide at the next corner — still a real log, the engine's own tick writes the change); then
  `assert.notEqual(R.car.st, 0)`. Every expected number (the node's `e`, `B.res.corners`, `C8.res.corners`, the max) comes from the finished
  run. The assertion is unchanged: the board's best must equal the phone's finished score EXACTLY.
- Checked with the fixed loop: 30 seeds × v6 / v7 / v8 = 90 runs, 0 cut, 0 fixture ≠ judge.
- The OTHER SIDEWAYS fixtures had no such stop: the P4B match case plays `matchsim.js#botRun` to THE CAP (its comment already says why);
  the unit `sideways-proof.test.mjs#botRun` caps at 60 min (> THE CEILING's 30 — every run ends).

## FINAL RUNS (the Beelink — own emulators + serve.mjs --emu, stopped at the end)

The cloud job's own list, one after another, on fresh emulators: rules 122/122 · server 87/87 (test 87 green) · progression 10/10 ·
sightings 7/7 · lab 2/2 · vault-2b 3/3 · vault-2c 3/3 · daily-module 24/24 · password 11/11 · coastclear 17/17 · friends 11/11 ·
holdem-server 21/21 · smoke 36/36 (errors none) · CONN errors none · presence 13/13. Unit 3,446/3,446. Every server this pass started
(the emulators, serve.mjs --emu) stopped at the end.

No engine, judge, rules or shipped file changed — the test fixture + docs only (so no `build-file-hashes.mjs`: nothing under js/ css/
assets/ data/). OPEN FOR BEN: nothing.
