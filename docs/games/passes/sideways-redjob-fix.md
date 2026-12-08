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

## THE SECOND RED — hidden behind the first (found by the fix's own cloud run, 48186063608 on 0fbe1d47)

With server.test green (87/87) the cloud job ran PAST it for the first time since P6 — every /api suite green — and its smoke test went red:
`HOSTY pageerror: Cannot read properties of null (reading 'trim')`, 1 s after SIDEWAYS reached "count" (the smoke then ends the game: the
host's back-to-room). The Beelink's smoke never showed it (a real GPU warms in time).

THE CAUSE (reproduced, then fixed): SIDEWAYS's warm-up (`stage.js` `api.ready`: the warm frames, the soft levels, the ghosts' frame, the
GL HUD's bake) waits a frame between draws with no `gone` check. A stage DESTROYED in that window (a game ended during the count while the
phone — or the cloud's software GL — is still warming) drew its next warm frame on the disposed view; three.js compiled a program on the
force-LOST context → `WebGLProgram.getUniforms → onFirstUse → gl.getProgramInfoLog(…)` = null → `.trim()` → `ready` rejected, unhandled.
A real phone could hit it too: a slow phone whose host ENDS the game in the count.

- THE REPRO (a throwaway on /sideways-lab, headless Chromium = software GL, 4× CPU): a second stage mounted, `destroy()` at 200 … 4,000 ms
  → at 400 + 600 ms `ready` REJECTED with exactly that message; the stack: three.module.js `onFirstUse` ← `getUniforms` ← `setProgram` ←
  `renderBufferDirect` (three 0.160).
- THE FIX: ONE frame wait for the warm-up — `nextFrame()` resolves `gone` — and every wait is `if (await nextFrame()) return false;`
  (8 of them), + `if (gone) return false;` after the fonts wait before the HUD's bake. A destroyed stage draws nothing more; `ready` = false.
- AFTER: the same sweep (4× CPU) and a dense one at 6× CPU (150 … 900 ms, 11 delays) — every destroy → `ready` false, 0 rejections,
  0 page errors. FREEFALL + HIGH RISE have no such warm-frame waits (checked).
- THE PIN: `tests/sideways-lab.test.mjs` "THE RED CLOUD JOB FIX" (no bare frame wait in the warm-up, ≥ 8 `nextFrame` stops, the fonts
  stop); P3B's pin of the soft-level loop now reads the new wait.

## FINAL RUNS (the Beelink — own emulators + serve.mjs --emu, stopped at the end)

The cloud job's own list, one after another, on fresh emulators: rules 122/122 · server 87/87 (test 87 green) · progression 10/10 ·
sightings 7/7 · lab 2/2 · vault-2b 3/3 · vault-2c 3/3 · daily-module 24/24 · password 11/11 · coastclear 17/17 · friends 11/11 ·
holdem-server 21/21 · smoke 36/36 (errors none) · CONN errors none · presence 13/13. Unit 3,446/3,446. (= the first push, 0fbe1d47:
the cloud then green through every /api suite, red on the smoke — THE SECOND RED above.)

After THE SECOND RED's fix, on FRESH emulators + serve.mjs --emu: smoke 36/36 (errors none) · CONN 21/21 · presence 13/13 ·
e2e-sideways 32/32 · e2e-sideways-rematch 26/26 · sideways-lab `load,run,out,gl` 46/46 · unit 3,447/3,447. The server suites are not
re-run (only client code changed since their green run). `build-file-hashes.mjs` run (THE CARRY). Every server this pass started (two
sets of emulators, three serve.mjs) stopped at the end.

No engine, judge or rules change. OPEN FOR BEN: nothing.
