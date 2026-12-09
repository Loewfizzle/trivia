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
{CURVE}

## THE NUMBERS (local, the Beelink, fresh emulators + serve.mjs --emu)
{NUMBERS}

## OPEN FOR BEN
{OPEN}
