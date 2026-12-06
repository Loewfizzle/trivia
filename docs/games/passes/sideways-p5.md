# SIDEWAYS — PASS 5: GO-LIVE (Dec 6 2026 — on the Beelink)

**RE-PUBLISH: NO** — `database.rules.json` is unchanged (the `sw` proof tree + its rules went live with P4A; counting is the server's switch).
**SIDEWAYS IS PLAYABLE FOR EVERYONE AND COUNTS** (XP, THE ONE DAILY STREAK, THE BOARD). The owner's notes: `docs/games/plan.md` "SIDEWAYS —
GO-LIVE (Dec 6)". The game's page: `docs/sideways.md` "GO-LIVE (P5)". FREEFALL's go-live (`freefall-golive.md`) was the model, item by item.

## THE GROUPS
| commit | group | what |
| --- | --- | --- |
| `2c2499dd` | Step 0 | the owner's notes in plan.md; `lab-export.mjs` (226 marks, no open FIX) |
| `7498dff4` | 0 — THE FIXES | HOT STREAK FIX · GEAR UP +6 dB the default · THE SHARE CARD's BURST · THE BRIDGE AHEAD · CARS UNDER THE SCORE · the lab E2E's `p5` section |
| `627e8ec8` | 2 — FREEFALL | the two match fixes (the inbox entry from P4B's review) |
| `3e8afca2` | 1 — GO-LIVE | the two flips · THE BOARD's tab · the weekly goal · THE TILE · the city's sign (SIDE / WAYS, its day paint, THE WEEK REMEMBERS) · the end neon's violet · the pins that flip · the E2E + server cases rewritten for counting ON |
| `9fb567bc` | refines + docs | the tile's 2 refines · the card check's metric · the shelf pins (seven playable) · the docs |
| the close (top) | 3 — TESTS + DOCS | the final run's numbers, this log (the ci tag) |

THE ADD-ON INBOX: read at the start, after each group's commit and before the final tests — one OPEN entry for this pass's games: "TO FREEFALL
— NEXT PASS" (P4B's review) → GROUP 2, marked done by an appended entry. Nothing else arrived.

## GROUP 0 — THE FIXES
1. **HOT STREAK FIX** (`streak.js`): a corner NOT perfect HOLDS the count (P4D dropped it a level — the owner's 18 PERFECTS in 37 corners gave
   BEST STREAK 3; now 18, a unit pin). +1 a PERFECT / a NEAR MISS, a SCRAPE = 0, levels 3 · 6 · 10. THE BOTS (180 s, 20 seeds a rank — the ace
   6): ace p50 55 · great p50 **12** (NUCLEAR 17 / 20) · decent p50 **8** (ON FIRE 15 / 20 · NUCLEAR 6 / 20) · a first-timer p50 **3** (HOT
   10 / 20 · ON FIRE 1 / 20). `tests/sideways-streak.test.mjs` re-pinned (+ the spread); still rule set v6.
2. **GEAR UP +6 dB THE DEFAULT** (`sounds.js` MIX × 1.995 on every GEAR UP level): through the phone-speaker model the upshift **−7.0 dB** vs the
   engine's −31.7 at full speed (+24.7 dB; P4B +18.7) · THE BIG BANG −7.2 phone; the peaks pass full scale — the soft limiter rounds them. The
   dip + THE BIG BANG's timing unchanged; `?gearvol=` moves it from the new default (−6 = P4B's). Nothing was HEARD — measured only.
3. **THE SHARE CARD's BURST** (`fx.js#heroBurst` + `view.js#shot`): THE BIG BANG's backfire + the exhaust flame + NUCLEAR's tail burst + the
   heat pool posed for the hero frame alone (born 0.05 s before it; the pool, the dice + the clocks put back; the whole pool re-sent once — at
   the END only). The shot's camera + crop centre the car + its burst (`SHOT_TAIL` 1.6 m — P4A's crop pinned a drifting car to a side, its
   tail off the card). 1080 × 1350, both looks (`Downloads\NEON\sideways-p5\lab\p5-card-*.png`). `?cardburst=0` = P4A's plain car.
4. **THE BRIDGE AHEAD** (`view.js`): the next bridge found ahead on the course while none stands in the window, its template handed to the GPU
   48 blocks a frame (the mesh drawn with no instance — no draw call); the frame it enters only shows it. **0 frames over 64 KB** in a whole
   minute (P4D: 2 a look — 122 / 94 KB at ticks 581 + 2950); `?bridge=old` = the A/B (123 KB in one frame — the lab E2E's `p5` shows both).
   No new garbage (the scan + the slices are typed state), nothing compiled mid-run (the same mesh + program). The 40 – 55 KB frames left are
   THE TOWERS' re-lay every 20 m — named, under the line; the hunt stops (the owner).
5. **CARS UNDER THE SCORE** (`cars.js#HUD_GLSL`): the score's block (the GL HUD's own sources, measured at its bake) is a uniform box on the
   picture; the traffic, its lamps + the ghosts ease out per pixel over a 28 px edge to 20 % under it — never a hard pop. Caught on camera at
   390 / 430 / 1440, both looks (`p5-under-score-*.png`).

## GROUP 1 — GO-LIVE (FREEFALL's checklist)
1. **THE TWO FLIPS:** `config.js` `playable: true, live: '2026-12-06'` · `SIDEWAYS_COUNTS = true` (the kill switch kept; the emulators' flip
   two-way — the OFF path runs in `server.test` + `e2e-sideways`).
2. **CHECKED, nothing built:** the shelf (NEW on top, never · TEST), PICK A GAME (seven), PLAY NOW, HOW TO PLAY's tab + the credits (both read
   `isPlayable`), the WOULD COUNT line → the real lines (the end screen follows the server's answer), the solo XP cap (the solo lane's).
3. **THE BOARD:** `TABS` + `'sideways'` at the right end (as FREEFALL's at its go-live), `HIDDEN_TABS = []`; THE END-SCREEN BOARD fills.
4. **THE WEEKLY GOAL:** `GOAL_FROM.sideways = 'w20261207'` (the Monday 4 am line after the Sunday go-live).
5. **THE TILE** (`ui/game-art.js`): the night road + the drifting car — 2 refines (the car bigger, then onto the asphalt).
6. **THE CITY:** on the signs at once — SIDE / WAYS (`SIGN_SPLIT`), its violet (`SIGN_ACC`, `LOGO_ACC`), its day face paint (`DAY_PAINT`).
   **THE WEEK REMEMBERS** — seven names left a game off the signs for a whole week (the year test caught it: OVERCLOCK the week of Feb 8,
   FREEFALL the week of Dec 7); a roof now takes a name not yet up this week first. Seen on a roof (`Downloads\NEON\sideways-p5\look\`).
7. **THE END NEON's violet** `#a874ff` (the contrast test: `#9a5cff` read 4.02 on the night veil).
8. **THE PINS THAT FLIP** (each rewritten to the playable truth): unit (cartridge · registration (no waits, no game being built) · board-tidy ·
   holdem-board · freefall-cartridge / -golive · highrise-cartridge / -golive · jaywalk-cartridge · harbor · city-b-signs · city-part2-endneon
   · sideways-proof · game-budget 430 → 450 KB, named) · `e2e-sideways` (a stranger from the shelf, COUNTED, the kill switch OFF = WOULD COUNT)
   · `e2e-sideways-match` (a plain host, COUNTED for all, each best = the replay) · `server.test` (the kill switch OFF, then ON: a counted match
   + a FORGED node refused while the honest count) · `e2e-smoke` (its start; seven playable, ten hidden) · `e2e-freefall` / `e2e-highrise` /
   harbor `room` (seven on the shelf / PICK A GAME; a newer NEW game above). New: `tests/sideways-golive.test.mjs`.
9. **/sideways-play + /sideways-lab STAY** (unlisted, noindex).

## GROUP 2 — FREEFALL's TWO MATCH FIXES → `docs/freefall.md` "THE TWO MATCH FIXES (Dec 6)"
(1) a match's rule set from an ALLOW-LIST (`deep`) + the host re-scores on the nodes' `rs` · (2) Call the Winner: a refused row is OUT.
`tests/freefall-match-fixes.test.mjs` (3 — each fails on the old code) + `freefall-fixc`'s N7 re-pinned; e2e-freefall FAST.

## THE CALLS MADE (obvious / established pattern — named; the owner may overrule)
- **THE BOARD's tab at the row's right end** (FREEFALL's go-live put its tab at the end; the owner reordered later).
- **`live: '2026-12-06'`** — NEW on top from the 4 am line of Dec 6 (already passed) for 14 days: FREEFALL drops one row while both are NEW.
- **SIDE / WAYS stacked** on a roof sign — every 8-letter name's way (JAY / WALK · HIGH / RISE · FREE / FALL); the hotel blade never takes it.
- **THE WEEK REMEMBERS** (a city rule, forced by the seventh name): the roofs prefer a game not yet up this week — the week's own picks laid
  first, pure; tonight's signs on the live site may differ from the old rotation's.
- **The day face** cream on a sun-faded deep violet (its electric violet as PAINT), gold leaf — HIGH RISE + FREEFALL's day-paint rule.
- **The end neon's violet** lifted to `#a874ff` (the contrast rule) — the HUD + accents keep `#9a5cff` / `#7614f5`.
- **The tile** = the road + the car (the brief); the shelf keeps the CHEVRONS mark (as every game: its mark on the shelf, its tile on the card).
- **The card's burst** = THE BIG BANG + the exhaust flame + NUCLEAR's tail burst (the game's own fire); by night it flares white-hot.
- **THE TOWERS' 40 – 55 KB re-lay** left as it is (under the line — "then the hunt stops").
- **The per-game budget** 430 → 450 KB (433 measured).

## THE FINAL RUN (the Beelink — this pass's own emulators + `serve.mjs --emu` on :5173, restarted before the browser runs; one suite at a time; logs `Downloads\NEON\sideways-p5\logs\`)
| suite | result |
| --- | --- |
| `node --test tests/*.test.mjs` | **3,400 / 3,400** (`sideways-golive` + `freefall-match-fixes` new; the one red of the run's first pass was `doc-links` — this log did not exist yet — green alone) |
| `sideways-cross.mjs` (Node = Chromium = WebKit, v6, 240 seeds) | **16 / 16** — BEST STREAK (the fix) the same on all three |
| `sideways-lab.mjs --only=load,run,out,fx,traffic,streak,speed,alloc,p5` | 260 / 263 → the three `fx` reds were the CHECKS (since the fix a decent run reaches ON FIRE: its rhythm pops joined a burst's gaps; the OUT card now says BEST STREAK) → fixed, `fx` alone **63 / 63** · `p5` **29 / 29** · SPEED **60.0 fps, 0 of 1,173 / 1,172 frames over 20 ms** (the hardest road, 4× CPU) · ALLOC our code 1.6 / 2.0 KB/s (line 4), three.js 59.9 / 37.6 (lines 64 / 42) · FX SPEED 0 of 3,958 frames over 20 ms both looks |
| `sideways-match.mjs` (the bot room, 7 ghosts) | **31 / 31** — our code 3.03 KB/s |
| `e2e-sideways.mjs` | 29 / 30 → the red was my CHECK (the shelf row shows the mark — the tile is on the card) → moved to the card (its art box `.nd-pv-art`, filled lazily): **31 / 31** — a stranger from the shelf (NEW on top, no TEST) · COUNTED with no flip (XP +15, the best 24 = the replay, THE AVERAGE's day, the streak day; "YOUR BEST 24 · AVG —") · HOT STREAK 11 = the judge's = the row's · THE KILL SWITCH OFF = "WOULD COUNT · 25 CORNERS · +15 XP · NEW BEST", nothing written |
| `e2e-sideways-match.mjs` | **86 / 86** (7.5 min) — a plain host; COUNTED for all three (each best = the server's replay: ALICE 8 · BOB 11 · CHARLIE 81) |
| `e2e-freefall.mjs` FAST | **64 / 64** |
| `e2e-smoke.mjs` | **36 / 36** — SIDEWAYS started by a regular host; seven playable, ten hidden |
| `e2e-highrise.mjs` FAST (the shelf pin) | **121 / 121** |
| harbor `ONLY=neon,room,cartridge,tapfit` | 82 / 98 → every red a pin of the go-live (THE BOARD's tabs 8 → 9 · the boot metas + the plug + SIDEWAYS · the neon group's stale "no FREEFALL sign tonight" — the hold was lifted Nov 28, THE WEEK REMEMBERS hung it tonight) → **98 / 98** |
| `rules.test.mjs` (no rules change) | **122 / 122** |
| `server.test.mjs` — last | 85 / 86 → the live order's pin (+ SIDEWAYS) → **86 / 86** (a second run once showed THE HELD WINNER's JAYWALK case red — green in the first run and again alone: the shared emulators after the browser runs, the known false-red source; nothing of JAYWALK changed) (the SIDEWAYS case: the kill switch OFF = WOULD COUNT, nothing written · ON = a counted match for all three · a FORGED node refused, the honest two credited) |

- The full harbor suite: the cloud's, on the tagged push (THE LOCAL TESTING RULE).
- **The shots** (`Downloads\NEON\sideways-p5\`): `lab\` + `lab-final\` (the cards 1080 × 1350 both looks, the hero frames ± the burst, a car under the score at 390 / 430 / 1440), `look\` (the shelf + the card at 390 / 402 / 430 / 1440 both looks, the tile's refines, SIDE / WAYS on a roof), `e2e\`, `match-e2e\`, `smoke\`, `harbor\`. Nothing in the repo.
- **The servers this pass started are stopped** (the emulators' npm / firebase / java + `serve.mjs --emu`), each by its own PID.

## OPEN FOR BEN
1. **RE-PUBLISH: NO** — the rules file did not change.
2. The links to review are in the summary (the shelf, the test page with `?fps=2`, the lab at NUCLEAR) + THE BOARD's SIDEWAYS tab.
3. **GEAR UP at +6** and **the card's flames** — measured and looked at here, not heard / not seen on a phone.
