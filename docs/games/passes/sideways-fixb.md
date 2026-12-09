# SIDEWAYS — FIX B: THE LOOK (Dec 9 2026 · the Beelink · Opus 5.5)

From THE REVIEW (`docs/games/passes/sideways-review.md`): **M3 · S2 · S4 · S11 · S12 · S13 · S14 · S15 · S20** + the solo sting + YOUR BEST
from the account + the housekeeping (the lab suite's 3 stale reds · THE NO SILENT WAITS rule · CLAUDE.md back under 36 KB). The owner's
picks: `docs/games/plan.md` "SIDEWAYS — FIX B, THE LOOK (Dec 9)". The game's doc: `docs/sideways.md` "FIX B — THE LOOK".
**RE-PUBLISH: NO** — `database.rules.json` did not change. No rule set changed (v9 stays; every item is a VIEW / a screen / a sound).
Every shot, sheet + log: `Downloads\NEON\sideways-fixb\` (never the repo). SIDEWAYS is LIVE: nothing was written to the live site (the
lab's marks were READ — `scripts/lab-export.mjs`: 226 marks, no open FIX).

## THE ITEMS — each: done · how · the shots
| item | done | how | shots (`Downloads\NEON\sideways-fixb\`) |
| --- | --- | --- | --- |
| **M3** the HUD collision | ✓ | `.sw-mid` starts at safe + 164 px — UNDER the score's whole block (the number 58 – 104, the caption, the tally, STREAK: its foot safe + 150); PERFECT's 1.7× zoom clears it by 5 px, GEAR UP by 25, HOT / ON FIRE / NUCLEAR by 34 (measured at 375 / 390 / 430 with "188 · 99 PERFECT · STREAK 24"); the GL HUD paints from the same boxes; the AHEAD markers + a rival's tag start under the flashes' column (`hudgl.js#markTop` 168 → 232) | `hud\m3-188-a.png` · `hud\m3-188-calls.png` · `sheets\m3-375-390.png` |
| **S2** THE DAY LOOK | ✓ | (1) **THE KERB** — a 0.95 m painted kerb against each barrier's foot: blocks of that side's NEON as paint + white, 1.6 m each (THE WAVE's new pair behind its front) + a dark contact line at the foot; the barrier's face a shade darker (`0xdad6de` → `0xa49eb4`), the trims bolder (¼ to the cream, was ½) · (2) **THE DECK** takes the stage's sky (its horizon colour, hue only, 34 %) + **THE SHEEN** — the stage's own sun glinting on the deck toward it (up the screen), broken by the asphalt's roughness · (3) **THE DAY EFFECTS** — the drift smoke wears its side's colour; ON FIRE + NUCLEAR burn it SOOTY (the levels read apart); the rubber darker; NUCLEAR's heat pool a real pool; a ring COVERS a little (PERFECT's gold no longer washes out). All in the road's ONE program (`uNight` picks — nothing compiled mid-run); the night untouched | `day\day-375-*.png` · `day-390-*` · `day-430-*` (before → after, 12 stages) · `day\dayfx-*.png` |
| **S4** WATCH's false moments | ✓ | `fx.reset(course, true)` / `fx.adopt()`: the next frame ADOPTS the drawn record's counters (PERFECTs · GEAR UPs · near misses · the streak · the run's state · the best line) without firing; the watch path writes the near-miss fields 0; a lost-context rebuild mid-run / mid-watch adopts too (N4) + the watched rival's cars back | `sideways-match.mjs` WATCH (FIX B — S4) |
| **S11** the share card | ✓ | the hero moment kept only while its road is in the course's ring (`stage.js#heroIn` — else the latest deep drift that is; else 1.5 s before the out); a match's card says MATCH (`share.js#runOf`); NEW BEST only from the server's `pb` — the card drawn again when it lands (`share.js#redraw`) | — |
| **S12** music after OFF | ✓ | `drive-music.js#tick` asks for the look's song again once the site's music is back (off the run — never a fetch or decode while the car drives); a failed fetch lets go of its promise, tried again 15 s later | unit |
| **S13** NO SIGNAL | ✓ | `stage.js#runLine` — the line on the run's own note (over the crashed car), gone with the podium | `e2e-sideways-match` PART C 10 |
| **S14** HOW TO PLAY | ✓ | rule set v9: LET GO to stop turning · DODGE THE TRAFFIC · the keys + a controller · PERFECTS + near misses = HOT STREAK (just for show) · A MATCH: the most corners wins, 4:00 · SOLO pauses (3 a run) · multiplayer never pauses — 13 lines, one drawing each | — |
| **S15** the podium's fallback | ✓ | FREEFALL S9's PLAIN LIST in SIDEWAYS's words (`screen.js#plainList`, 3 s) | `e2e-sideways-match` PART C 5 |
| **S20** THE FIRST-PLAY HINT | ✓ | a run over in under 5 s → ONE calm line on the end screen: **HOLD THE SIDE YOU TURN TO** (`lines.js#hintFor`), until this phone has had 3 runs of 10+ corners (`sw:learnt`) or the account's best is 30+ corners — the cartridge + the test page | — |
| **THE SOLO STING** | ✓ | contract `SOLO_STING: false` (metas.js): no console sting + no winner buzz on a SOLO podium — the driving music carries on; a MATCH keeps both | — |
| **YOUR BEST from the account** | ✓ | the cartridge asks THE BOARD's table (`/api profile table` — JAYWALK's) at the mount → the account's best (any phone) → the gold line at its **CORNER COUNT**: the first laid sample whose corner count beats it (`stage.js#bestFind` — integers on the ring, nothing allocated) — crossing it IS a new best (truer than a distance: the account knows corners, not metres); no account / offline / the lab / the test page = this phone's distance, as before | — |
| the lab suite's 3 stale reds | ✓ | TWO THUMBS: the guide fades at the run's 4th press — the check is now the rule (gone exactly when 4+ presses, shown before) · FX × 2: PERFECT flashes UNDER the score's block (the P6 corner + M3) — + a new M3 check in THE SCORE IN THE CORNER | THE NUMBERS |
| THE NO SILENT WAITS rule | ✓ | CLAUDE.md "Testing" | — |
| CLAUDE.md under 36 KB | ✓ | 40,871 → 36,810 bytes: the games' + dailies' long lines, three table rows, THE AUDIO FIXES, THE PROOF TREE, HOST TRUST, THE QUIET COUNTS, the podium sound, ONE DEPLOY, THE DAY PAINT, THE TAP WATCH, the preload graph moved WORD FOR WORD into their docs ("THE RULES FROM CLAUDE.md (moved Dec 9 — SIDEWAYS FIX B, THE CLAUDE.md TRIM)"); `scripts/claude-md-coverage.mjs`: 0 missing | — |

## THE NUMBERS (local, the Beelink, fresh emulators + serve.mjs --emu, one suite at a time, each with its own timeout + log)
Every log: `Downloads\NEON\sideways-fixb\logs\`.

| suite | result |
| --- | --- |
| unit (`node --test tests/*.test.mjs`) | **3,461 / 3,461** (the final run) — `tests/sideways-fixb.test.mjs` (new: S20 · S11 · S4 · S13 / S15 / S14 / the sting · Group 3) + `sideways-music.test.mjs` S12 |
| the lab suite, whole (`sideways-lab.mjs`) | **972 / 972 — ALL GREEN** (Fix A's 3 stale reds fixed to the game as it is + the new M3 check; WebKit day + night green) |
| e2e-sideways (FAST) | **34 / 34** — + YOUR BEST FROM THE ACCOUNT: a phone that forgets the server's word asks THE BOARD at the mount → the gold line by CORNERS at the first run's 52 |
| e2e-sideways-match (A + B + C, whole) | **127 / 127**, twice in a row (the last two runs) — S15's plain list (5) · S13's NO SIGNAL line over the crashed car, gone with the podium (10) |
| … two TEST races fixed (the game was right) | **8 solo pause** — the check took the FIRST 'run' frame after 3 · 2 · 1 as "on", while the car still stood on the paused tick (red 2 of 3 full runs); now it waits for a tick past the pause and says when: **on 2.5 s after the show** = the 3 · 2 · 1 (2.4 s) + a tick · **1 CALL THE WINNER** — the kit opens the call only with 2+ still driving WHEN IT OPENS (2.7 s after the out: the OUT card first — `kit/call.js`); a second out inside that leaves one to call = no call, by design; the test counted at the out (red 1 of 4) — it now notes that case instead |
| e2e-sideways-rematch | 26 / 26 |
| sideways-match (the bot room) | 31 / 31 (WATCH — S4: 0 false PERFECTs / GEAR UPs / near misses / streaks across a switch) + the cap 5 / 5 |
| sideways-cross (v9) | 19 / 19 |
| e2e-endboard | 384 / 384 |
| e2e-freefall (FAST) | 64 / 64 |
| THE CLOUD JOB'S LIST | rules **122 / 122** · /api **87 / 87** · progression 10 · sightings 7 · lab 2 · vault-2b 3 · vault-2c 3 · daily-module 24 · password 11 · coastclear 17 · friends 11 · holdem-server 21 · smoke **36 / 36** · conn 21 / 21 · presence 13 / 13 — all green, none hung |
| **SPEED at 4× CPU** (`fixb.mjs fps`, stage 1 + v9's hardest road `?from=20`, plain + NUCLEAR) | **60.0 fps, both looks** — 0 of ~1,181 frames over 20 ms in every run; night 45 draw calls, day 35; **nothing compiled mid-run** (shader 0 · look 0 · road 0 in every run). One run of eight showed a single 633 ms frame (day, stage 1, NUCLEAR — the 6th run in one browser, ≈ 2 min in): Beelink headless Chromium's known 2-minute stall; that run alone in a fresh browser: 60.0 fps, 0 over 20 ms |
| THE HUD's day contrast (from the pixels) | the score's RIM 12.4 – 19.9 : 1 by day (night 12 – 19.9); its FILL alone 1.0 – 5.8 : 1 against the bright decks — the HUD reads by its edge (as THE REVIEW measured; not changed here — see OPEN FOR BEN) |

## OPEN FOR BEN
- **By eye, by day** (the pass's one real judgement): the kerb's blocks (the side's neon + white), the deck's sky tint (34 %), the sun's sheen, the sooty ON FIRE / NUCLEAR smoke — the sheets: `Downloads\NEON\sideways-fixb\day\` (before → after, 12 stages × 375 / 390 / 430). The dials are two tables: `view.js#DAY_ROAD` + `fx.js#DAY_FX`.
- **The HUD's fill by day** still reads by its dark rim alone on the brightest decks (fill 1.0 – 5.8 : 1, rim 12.4+ : 1). THE REVIEW's optional dark plate behind the score was NOT built (a new look call) — say if you want it.
- **YOUR BEST's gold line now sits at the CORNER COUNT** (the account knows corners, not metres): crossing it IS a new best on any phone; a phone with no account answer keeps its own best DISTANCE as before.
- **NO SIGNAL** shows for a runner whose podium can't come (a phone that isn't the room's host, off the network); in a room of one the phone is its own host and writes the podium itself, so the line isn't needed there.
- **THE FIRST-PLAY HINT** ("HOLD THE SIDE YOU TURN TO"): a run over in under 5 s, until 3 runs of 10+ corners on this phone or an account best of 30+ — `lines.js#HINT` holds the numbers.
- Next: **THE COP CHASE**.
