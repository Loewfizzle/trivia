# SIDEWAYS — FIX A: THE RULES (Dec 9 2026 · the Beelink · Opus 5.5)

From THE REVIEW (`docs/games/passes/sideways-review.md`): **M1 · M2 · S1 · S10 · S8 · S3 · S5 · S6 · S7 · S9 · S16 · S17 · S19**. The owner's
calls: `docs/games/plan.md` "SIDEWAYS — FIX A, THE RULES (Dec 9)". The game's doc: `docs/sideways.md` "FIX A — THE RULES". Rule set **v9**.
**RE-PUBLISH: NO** — `database.rules.json` did not change (`rs` is any short name; `swsig/` is server-only under the closed root).
Every probe + log: `Downloads\NEON\sideways-fixa\` (never the repo). SIDEWAYS is LIVE: nothing was written to the live site.

## THE ITEMS — each: done · how · the numbers
| item | done | how | the numbers |
| --- | --- | --- | --- |
| **M1 (a)** THE HOLD's 50 % clause | ✓ | `SW_HOLD = { corners: 600 }`; `HELD_KEEPS_WIN = ['sideways']` (no `heldWinners` / `passNight` for it); /admin's held row says CORNERS | the fast thumb (the driver the clause held 28 %): 0 of 200 held (v8 + v9 probes); the owner's 18 / 36 not held |
| **M1 (b)** THE SCRIPT'S SIGNATURE, logged | ✓ | `signature.js` (ACE-AGREE / ACE-WANT, a fresh ace at each change, no car near, ≤ 300) on every judged run of 40+ corners → `swsig/` at the count → /admin → Held runs → SIDEWAYS SIGNATURES | the ace WANT 100 % · AGREE 76 – 81 %; bots WANT 58 – 77 · AGREE 16 – 28; the inside line WANT 43 – 46 · AGREE 7 – 12; ≈ 80 ms a run |
| **M2** A SEAT IS NOT A PLAY | ✓ | PLAYED = 2+ corners AND 4+ changes (`logic.js#swPlayed`; rows carry `m`; SOLO_PLAYED_ONLY; `sidewaysMatch#played`; the sore loser's `prefixRun`) | an empty solo node counted 0 / 300 (was 300); an idle seat played 0 / 60 rooms (was 60); first / decent / great bots PLAYED 300 / 300 each |
| **S1** THE CURVE KEEPS CLIMBING | ✓ | rule set v9: stage 2 +3.0 m/s; +0.3 m/s every stage to 40.5 at stage 21; corners by the own-circle rule; denser traffic, more links + hairpins, shorter straights, the deck 6.1 m | the table below |
| **S10** ONLY v9 RANKS | ✓ | `RANKED = ['v9']` · `MATCH_RULES = ['v9']` (a v8 / v7 node: judged by its own table, paid, never ranked — `old`) | server.test: v7 + v8 counted + paid, no board row; v9 ranks |
| **S8** THE THUMB on the phone | ✓ | v9's engine takes ≤ 20 changes in any second (`TUNE.thumb`, `engine.js#tick`) — phone == judge; an older set's burst is CUT (`thumbAt`), never voided | a 11-tap drum: the v9 engine capped it at 20, the judge = the phone; a forged v9 burst refused; a v8 burst cut at the 21st change |
| **S9** the end's slow motion | ✓ | `kit/proof-clock.js#cutIn` — the end-burst's cut by EVENT (each chunk's event ticks, SIDEWAYS + FREEFALL); SOLO's bound 30 s | the review's probe: one chunk now cut like fifteen (the last 30 s, 40 s late: 46 corners whole → cut, 38) |
| **S7** NOT COUNTED says so | ✓ | the end card's one line (NOT COUNTED + why · COUNTED TO … for a cut · NOT ON THE BOARD — why, from the server's new `why`); SHARE off for a solo row with no GO / 0 corners | E2E part C 9 |
| **S6** a solo refresh | ✓ | `screen.js#strandSolo`: the run's end from the node; "YOUR RUN ENDED WHEN THE PAGE CLOSED · n CORNERS", no TAP TO DRIVE (`stage.js#block`) | E2E part C 9 |
| **S3** a closed tab holds the podium | ✓ | `match.js#silentOutAt` — a node silent ≥ 8 s ends at its own replayed out + 28 s (`endedFor` + the server's `liveOf`); a match's hidden phone flushes at once | unit: ≈ 30 s after its last word (was 93); E2E part C 6 |
| **S5** WATCH on dead phones | ✓ | `follow` keeps a car only while heard; `nextFollow` skips lost phones (FREEFALL's own copy already ends a lost row by its timer) | unit |
| **S16** a non-participant in a solo room | ✓ | `S.block(NOT_HERE)`; an unproven end on a phone that can't end the match → the console's quit | — |
| **S17** the match clock after a lock | ✓ (not proven on an iPhone) | `stage.js#show` re-anchors tick 0 from the server's time on a jump > 250 ms (FREEFALL FIX B — S15's) | the owner's iPhone check |
| **S19** the tests | ✓ | unit cases (above) + `e2e-sideways-match.mjs` PART C (5 refresh · 6 host closed · 7 leave · 8 solo pause · 9 solo refresh) + the lab suite run whole | THE NUMBERS |

## THE CURVE — v8 → v9 (THE SIM; `Downloads\NEON\sideways-fixa\probes\`)
300 seeds a driver, the fast thumb 200 (`probes\difficulty.mjs`, a run's corners: p10 · p50 · p90 · max; the logs `diff-v8-*.log` → `final-v9-*.log`). THE ACE's lines: 2,000 seeds.

| driver | v8 (from the start) | v9 (from the start) |
| --- | --- | --- |
| first-timer | 4 · 11 · 20 · 36 | 4 · 12 · 23 · 35 (stage 2's end: 72 % → 65 % out there; 86 reach stage 3, was 68) |
| decent | 13 · 26 · 48 · 94 | 12 · 29 · 52 · 84 |
| great | 19 · 48 · 92 · 177 | 21 · 49 · 100 · 185 (out in stages 10 – 14: 18 · 35 · 45 · 36 · 71 %) |
| fast thumb (the inside line) | 20 · 50 · 102 · 177 | 21 · 57 · 120 · 253 (out in stages 10 – 16: 24 · 25 · 17 · 40 · 33 · 50 · 75 %) |

- **From stage 10** (`FROM=9`, the fast thumb, out % a stage): v8 (the road stopped climbing) 28 · 32 · 32 · 30 · 28 · 12 · 27 · 27 — flat; v9 23 · 25 · 27 · 31 · 22 · 37 · 41 · 35 · 45 — it keeps climbing.
- **THE ACE** (the fairness line — every road can be driven): from the start 1,999 / 2,000 (seed 840: a named escape, chain 1); on the HARDEST road (stage 21, `FROM=20`) 1,997 / 2,000 (944 chain 12 · 1021 a car, chain 146 · 1180 chain 61 — each named); 15 minutes × 60 seeds never out (453 · 458 · 465 corners, stage 40, 49 % PERFECT).
- **The tables tried** (`probes\`): v9 at 1.15× the own circle on the late corners = 63 / 2,000 ace outs on the hardest road (too mean); 1.25× alone = safe but flat; **blendE** (1.25× the circle + the full traffic + link + hairpin steps) = the ace safe + the climb kept. The stage-2 step +4.0 → +3.0 m/s (the owner's call).

## THE NUMBERS (local, the Beelink, fresh emulators + serve.mjs --emu)
Every log: `Downloads\NEON\sideways-fixa\logs\`.

| suite | result |
| --- | --- |
| unit (`node --test tests/*.test.mjs`) | **3,454 / 3,454** (the final run, a quiet machine) |
| e2e-sideways (FAST) | 32 / 32 |
| e2e-sideways-match | 86 / 86 (parts A + B) · **PART C 34 / 34** (5 refresh: Bob stranded, his end from the node · 6 the host's tab closed: the new host in 10.3 s, the podium 2.5 s after the last car — **45.8 s after the close, was 70.2** · 7 leave: the end written at 0.3 s, the podium 2.0 s after the out · 8 solo pause: the judge's 49 corners + 2 holds = the podium · 9 solo refresh: the podium already there with the judge's number) |
| e2e-sideways-rematch | 26 / 26 |
| sideways-match (the bot room) | 31 / 31 + the cap 5 / 5 |
| sideways-cross (v9) | 19 / 19 |
| e2e-freefall (FAST) | 64 / 64 |
| e2e-freefall-match (FAST) | 130 / 130 — the first run 129 / 130: match 2's two test phones landed the SAME red on the SAME tick (42, tick 2,340) and the server's COPYCAT refused one 'copy' (its own rule — the host can't know it); the check now reads `sameHonest` + names the copy, like the 8-phone check (proof clock: every row agreed) |
| e2e-endboard | 384 / 384 |
| smoke (SIDEWAYS + FREEFALL) · smoke (whole) | 31 / 31 · 36 / 36 |
| THE CLOUD JOB'S LIST, one suite at a time on fresh emulators, each with a timeout | rules 122 / 122 · /api 87 / 87 · progression 10 · sightings 7 · lab 2 · vault-2b 3 · vault-2c 3 · daily-module 24 · password 11 · coastclear 17 · friends 11 · holdem-server 21 · smoke 36 / 36 · conn 21 / 21 · presence 13 / 13 — all green, none hung (the first try's hang was the local wrapper: a serve.mjs it started in the background held `emulators:exec` open after every suite had passed) |
| the lab suite, whole (`sideways-lab.mjs`) | **961 / 964** — the 3 reds are the review's own stale lines, word for word (TWO THUMBS' test driver turns right once on seed 11 · FX's PERFECT-flash timing × 2 — untouched since P5); the review's other 8 stale reds green in this run (WORLD's line, NEON, FX gear / scrape) |
| **SPEED on v9's hardest road** (`?from=20`, stage 21, 40.5 m/s, @3, 4× CPU) | **60.0 fps** day + night, box + model — 0 of 1,172 frames over 20 ms each; 45 / 35 draw calls (lines 50 / 44); ZERO GARBAGE (1.4 – 1.9 MB in 20 s, no collection); STUTTERS 0 of 4,517; FX SPEED 0 of 1,542 |

## OPEN FOR BEN
- **THE SIGNATURE, after a week of real runs** (`/admin → Held runs → SIDEWAYS SIGNATURES`): whether ACE-AGREE ≥ 40 % / ACE-WANT ≥ 80 % ever becomes a hold. Logged only — nothing is enforced (the owner's call).
- **S17 on an iPhone**: the match clock's re-anchor after a lock is proven in Chromium (a hidden page) only — lock a real phone mid-match once.
- **The held list** (`/admin`): any 600+ run waits for your RELEASE (its match win already kept).
- **Stages 10 – 12** sit near v8's line for a strong player (the climb is gentle there by design); the lucky fast thumb's best of 200 grew 177 → 253 corners — if real players find the late road too kind, `tuning.js` STAGES rows 10 – 21 are the dial.
- **FIX B** next (the day road + edge, the solo victory sting, WATCH's moments …), then **THE COP CHASE**.
