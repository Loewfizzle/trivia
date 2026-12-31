# FREEFALL (id `freefall`) — the falling-ball game

**ENDLESS IN EVERY MODE since FREEFALL ENDLESS (Dec 1 2026 — `docs/games/passes/freefall-endless.md`; the owner's decisions: `docs/games/plan.md`
"FREEFALL — ENDLESS"):** solo, matches and the daily all end ONLY at the player's own out (red · the dark · a leave) — no finish floor, no clock.
New runs play THE DEEP ROW (`tuning.js` `RULE_SETS.deep` — "ENDLESS", below); everything recorded before keeps `classic` and replays unchanged.
Where a section below says "THE FINISH at 200" / "the 3:00 cap" / "the last-10-s clock", it is the CLASSIC row's history.

**LIVE SINCE THE GO-LIVE (Nov 28 2026 — `docs/games/passes/freefall-golive.md`): PLAYABLE for everyone (`config.js` `live: '2026-11-28'`
— NEW on top for 14 days from the 4 am line), COUNTING ON (`api/_lib/freefall.js#FREEFALL_COUNTS = true` — false = the one-line kill
switch), THE BOARD's eighth tab (DEEPEST RUN), the three cards out of THE LAB, /freefall-lab DELETED, THE HELD LIST on /admin; on
the city's signs since THE FREEFALL CITY PASS (Nov 28 — FREE / FALL, its day enamel, the OPEN NOW billboard: docs/harbor/passes/freefall-city.md) — "THE GO-LIVE", below.** The history
below is each pass as it was written (HIDDEN / THE SWITCH OFF were true until Nov 28).

**(History) BEING BUILT — HIDDEN (F4B, Nov 26 2026): registered as a `preview` row — the owner's live test only, never playable; NOTHING COUNTS (THE
SWITCH is OFF).** **F4B: THE MATCH (2 … 8 — the ghosts, THE DEPTH RAIL, Call the Winner, WATCH THE LEADER, THE FINISH) + THE END SCREEN
(THE LOGO header, the universal footer) + THE SHARE CARD + two fixes (THE PAUSE GAP · THE SKYLIGHT's FRAME BAR)** — "THE MATCH" … "THE
TWO FIXES", below; no rules-file change. F4A: the F3B fixes + THE HIDDEN CARTRIDGE (solo) + THE PROOF (`rooms/{CODE}/ff`) + THE JUDGE on the server + THE SWITCH
(OFF) + THE BOARD (+ AVG) + THE CARDS — "THE CARTRIDGE" … "THE F3B FIXES", below. **RULES CHANGED in F4A — re-publish
`database.rules.json`** (until then a cartridge run plays UNPROVEN). F4B = THE MATCH + THE END SCREEN (the logo header) + SHARE. F1 (Nov 25 2026): THE RULES — the engine, the replay + the judge (its server
half), the bot sims + the tuned numbers, and a graybox on the live site: the unlisted lab **https://neonspeakeasy.com/freefall-lab**
(NEVER counts; deleted at the go-live, as HIGH RISE's was). **F2 (Nov 26 2026): THE NIGHT LOOK + SOLO + THE SOUNDS on the unlisted test
page https://neonspeakeasy.com/freefall-play** (NOTHING COUNTS until go-live) + three rules fixes (the landing after a shatter, MOVING
RED in THE TRENCH, THE HOLD). **F3 (Nov 26 2026): THE DAY LOOK (all five areas + THE TRENCH), THE AREA PALETTES, THE NEW OPENING
(title-05) + THE GLINT, THE ARRIVAL BANNERS, THE HOLD = EXACT RESUME**. **F3B (Nov 26 2026): THE ROOF BELOW (the title screen + floors
0–39), THE COLOUR FIXES + THE COLOUR RULE, THE DARKNESS EASES WITH DEPTH, THE BANNER under the number, PAUSED's blurred cover, THE
STUTTERS, and THE BREAKTHROUGHS (the skylight 40 · the splashdown 120 · THE BOTTOM 200 + the finish's hook)** — still the test page,
still nothing counts. A glowing ball falls down a neon tower; the player drags left / right
anywhere to spin the tower so the ball drops through the gaps. Score = floors passed. JAYWALK is the quality benchmark; **HIGH RISE is the
code template** (`docs/highrise.md`): a pure engine, a result = THE REPLAY of the player's own input log, the rule-set table, a preview on
the live site. The owner's decisions: `docs/games/plan.md` "FREEFALL — F1 (approved Nov 25)". Read this page before a FREEFALL pass.

**Registered HIDDEN since F4A** (a `preview` GAMES row, its meta row, its cartridge, the report's proof path behind THE SWITCH, the `ff`
rules — the 8 functions stay 8). The test page /freefall-play is unchanged: it still counts nothing and calls no server. The DAILY mode exists in the engine + the judge and NOTHING turns it on (no DAILIES row, no ticket, no server path) —
daily-ready only; its seed will come from the daily module's server-sealed day set, never from the date.

## THE PASSES — INDEX
| pass | date | log | what it built |
| --- | --- | --- | --- |
| F1 — THE ENGINE | Nov 25 2026 | `docs/games/passes/freefall-f1.md` | the engine, the tower (fair by construction), the replay + the judge (server half), the bot sims + the tuned numbers, THE LAB (/freefall-lab) |
| F2 — THE NIGHT LOOK + SOLO + THE SOUNDS | Nov 26 2026 | `docs/games/passes/freefall-f2.md` | the rules fixes (the landing after a shatter = a bounce · MOVING RED in THE TRENCH · THE HOLD), the assets, THE TEST PAGE (/freefall-play) + solo, THE OPENING, THE NIGHT LOOK, THE BLAZE = NEON FIRE, YOUR BEST, the sounds, the end screen |
| F3 — THE DAY LOOK + THE AREA COLOURS + THE NEW OPENING | Nov 26 2026 | `docs/games/passes/freefall-f3.md` | F2's open calls (THE HOLD = EXACT RESUME · the ball's rim + dot · the fire twice as long · the accent = title-05's pink + teal), THE AREA PALETTES (depth-relative), the day walls + the title, THE OPENING (title-05) + THE GLINT, THE DAY LOOK, THE ARRIVAL BANNERS |
| F3B — THE ROOF BELOW + THE COLOUR FIXES + THE BREAKTHROUGHS | Nov 26 2026 | `docs/games/passes/freefall-f3b.md` | THE DARKNESS EASES WITH DEPTH (the rules) · THE ROOF BELOW · the colour fixes + THE COLOUR RULE · the banner under the number · PAUSED's cover · THE STUTTERS · the assets · THE SKYLIGHT (40) · THE SPLASHDOWN (120) · THE BOTTOM (200: solo cracks open · match + daily: the finish's moment + its hook) |
| F4B — THE MATCH + THE END SCREEN (THE LOGO) + THE SHARE CARD (+ two fixes) | Nov 26 2026 | `docs/games/passes/freefall-f4b.md` | THE PAUSE GAP · THE SKYLIGHT's FRAME BAR · THE MATCH (the first GO's seed + tick 0, each player's own `ff` node, the ghosts, THE DEPTH RAIL + the edge markers, Call the Winner, WATCH THE LEADER, THE FINISH at THE BOTTOM / the 3:00 cap, the podium, REMATCH; the server's `freefallMatch`) · THE END SCREEN (the logo header, YOUR BEST · AVG, YOUR TABLE, the universal footer) · THE SHARE CARD + SHARE |
| F5A — THE LOOK POLISH | Nov 27 2026 | `docs/games/passes/freefall-f5a.md` | THE WATER SURFACE rebuilt to the owner's two targets (worked out in its shader — the normal map gone) · THE FINISH (sand, rocks + their shadows, soft dust) + THE DAY CELEBRATION (bubbles, sun rays, the same soft fireworks) · THE ROOF GRAIN · THE SHARE CARD's STAGED hero frame · THE MARK = B · THROUGH THE FLOOR + the tile · THE BILLBOARD = A · THE LOGO + its readability proof — LOOK ONLY |
| F5B — THE FIXES + THE WATER SWAP + THE SHARED END SCREENS | Nov 27 2026 | `docs/games/passes/freefall-f5b.md` | SHARE = THE PICTURE ONLY (card.js + send.js — the test page + the cartridge) · the banners proven = 120's · THE MARK through the floor · the gold card readable · FLOORS 40 + 120 NO RED (`gen.blind`) · no "0 BLAZES", ONE bottom wording · the crown · the water hitches · the inbox's smudge / lamps / stump · THE WATER SWAP (night under = the day's water in night inks · day above = ocean blue + NIGHT's streaks) · THE END-SCREEN BOARD (ui/end-board.js — shared, opt-in) + FREEFALL's FINAL SHAPE |
| F5C — F5B's LEFTOVERS + THE MATCH PIECES + HOW TO PLAY + THE MIX + CREDITS | Nov 27 2026 | `docs/games/passes/freefall-f5c.md` | the logo always paints · YOUR BEST n · AVG n · ☐ FRIENDS ONLY (shared) · the name on the card · night under + day above (the last code try) · the day mark's outline · THE TIE-BREAK · the edge markers at the rival's side · RIVAL OUT · LAST ONE STANDING · HOW TO PLAY · THE MIX + the duck · the credits |
| F4A — THE F3B FIXES + THE HIDDEN CARTRIDGE + COUNTING (OFF) + THE BOARD + THE CARDS | Nov 26 2026 | `docs/games/passes/freefall-f4a.md` | the haze after a breakthrough · the gold band · the darkness's look · THE HIDDEN CARTRIDGE (owner-only, solo) · THE PROOF (`ff`) · THE JUDGE on the server · THE SWITCH (OFF) · THE BOARD + AVG · THE CARDS (SPLASHDOWN · TERMINAL VELOCITY · ROCK BOTTOM) |
| THE REVIEW (report only) | Nov 27 2026 | `docs/games/passes/freefall-review.md` | MUST 3 · SHOULD 16 · NICE 15 — the fix list for THE FIX PASS |
| THE FIX PASS A — THE LOOK + THE FEEL | Nov 27 2026 | `docs/games/passes/freefall-fixa.md` | MAKE ROOM (MODULE NOTES) · THE LOOK LOCK · THE DAY HUD · THE WATER (Grok's ripple map) · the callouts up · THE RAIL's NAMES (no edge markers) · THE MARK = D · `?fps=1`'s END-OF-RUN SUMMARY · THE SPIKE RULE · the title's dark hold · THE TAPPER · the deep lifted by night |
| THE FIX PASS C — SPEED ROUND 2 + SCORING + THE TEST PAGE + THE LAST ITEMS | Nov 27 2026 | `docs/games/passes/freefall-fixc.md` | THE VEIL (the darkness + the shade in the canvas) · `?hud=0` · `?empty=1` · THE HOLD · THE COPYCAT · the end-burst · a hold's longest · floor 201 blind · THE RULE-SET LEAF (`rs`) · THE BOT MATCH + `?spectate=1` · ☰ HOW TO PLAY on the page · the finish card's bursts · S10 + S11 (the shared end board) · N1 N2 N4 N10 N12 N15 |
| THE GO-LIVE | Nov 28 2026 | `docs/games/passes/freefall-golive.md` | Ben's three iPhone fixes (the top line clears the corners · the rail's names never touch · THE SPIKE RULE rests the tier for the page) · THE TWO FLIPS · the checklist · THE HELD LIST + RELEASE on /admin · the counting-ON cases on the emulators |
| THE WRAP (the last pass) | Nov 30 2026 | `docs/games/passes/freefall-wrap.md` | THE CORNER (the GL HUD never measured from a page that can't be) · a match's LAST 10 s (the big clock, a tick, THE BELL) · THE HELD WINNER (FREEFALL · JAYWALK · HIGH RISE) |
| FREEFALL ENDLESS | Dec 1 2026 | `docs/games/passes/freefall-endless.md` | THE DEEP ROW (every mode endless) · THE TRENCH RAMP past 360 (the far gap · red round the gap · faster moving red) · THE CEILING 30:00 · the match settles at the last out · the daily's try names its set · the clock gone · THE BOTTOM a pass-through moment · HOW TO PLAY's line · a held run says YOUR SCORE IS BEING CHECKED |
| FREEFALL LONE ROOM | Dec 2 2026 | `docs/games/passes/freefall-lone-room.md` | TRUSTED SCORING — A RUN ALONE IN A ROOM: a match where only one player played → the proven run = a proven SOLO run (the board, THE AVERAGE, the cards; no win); THE HOLD + THE DAILY CEILING still apply; JAYWALK + HIGH RISE too |
| THE TWO REDS + THE CAP | Dec 16 2026 | `docs/games/passes/freefall-reds-cap.md` | the two intermittent e2e-freefall-match reds found + fixed at their causes (both the TEST's: S15's page clock set back with no real time passing · the test phones' ONE hand → THE COPYCAT) · THE CAP (D6): a NEW run's proof ≤ 8,000 chunks × 200 characters in the rules AND the judge, a run stored before CAP_AT read as before |
| THE WAKE WITHOUT FRAMES | Dec 16 2026 | `docs/games/passes/freefall-wake.md` | a page ON SCREEN that gets no animation frame (THE LID PASS: a Chromebook's lid opened — ~20 s; an iPhone unlock) never moved the run: the run's step split from the picture (`stage.js#advance`), run by a TIMER while no frame comes + AT ONCE on the wake — the proof chunks, a slept run's OUT (S15), the end on the clock · `tests/integration/kit/frames.mjs` (the frame gate) · `freefall-play.mjs --wake` |
| MAGMA A — OVERDRIVE + CRUMBLING FLOORS (the rules pass) | Dec 17 2026 | `docs/games/passes/freefall-magma-a.md` | the rule set `magma` (deep + OVERDRIVE + CRUMBLING) = RULES_DEFAULT at deploy · the daily on `deep` until MAGMA_DAILY_AT (Mon Dec 21, 4 am NY) · THE HOLD reads the player's OWN floors + bounces · the plasma charge, the arc-flash, the slam, the amber cracks, the crumble · the four sounds · WHAT'S NEW (OVERDRIVE) + HOW TO PLAY's line · Group 0: 30.7 KB of comments moved to THE CODE NOTES — MAGMA A |
| MAGMA B — THE MAGMA CORE + THE 3-BOUNCE CRUMBLE + WHAT'S NEW UPGRADED | Dec 17 2026 | `docs/games/passes/freefall-magma-b.md` | the rule set `magma2` (= magma, the crumble on the 3rd bounce past 250) = RULES_DEFAULT; magma's golden runs (crumbles + overdrives) byte-identical · the daily: deep until MAGMA_DAILY_AT, then magma2 · THE MAGMA CORE from 250 (a VIEW area): Grok's walls, OBSIDIAN floors + dim veins, the lava's glow, rising embers, the crack stages · THE BREAKTHROUGH (THE CRUST) at 250 · THE MAGMA RUMBLE (HEAR THE HARBOR only) · WHAT'S NEW = THE KIT's reusable sheet + a live hero · Group 0: 14 KB of comments moved to THE CODE NOTES — MAGMA B |
| THE TWO MATCH FIXES (in SIDEWAYS P5) | Dec 6 2026 | `docs/games/passes/sideways-p5.md` | a match's rule set from an ALLOW-LIST (deep) + the host re-scores on the nodes' `rs` · Call the Winner: a refused row is OUT — "THE TWO MATCH FIXES" below |
| FREEFALL CLOUD FIX | Dec 2 2026 | `docs/games/passes/freefall-cloud-fix.md` | the cloud /api job red since FREEFALL ENDLESS: two server.test fixtures built nodes naming no set (= an old phone's classic run, refused in a deep match) — they name `rs` now, as a phone does · the JAYWALK cases' `cv: 2` nodes, due red at v3 (Dec 3 09:00 UTC), move the v3 switch past themselves · no game code changed |
| THE FIX PASS B — SPEED BY EXPERIMENT + THE MATCH + STABILITY | Nov 27 2026 | `docs/games/passes/freefall-fixb.md` | THE SPIKE RULE steps down only if it HELPS · `?fps=2` THE BREAKDOWN · THE A/B SWITCHES (`?bloom=0 · ?fx=0 · ?wall=0 · ?ghosts=0 · ?smooth=0`) · SMOOTH MOTION (the tower at the real time) · a lost context keeps the rivals · a yielded tab never writes proof · S1 the re-score · S6 leavers · S7 lost phones · S8 not in the run · S9 the podium's fallback · S15 the clock after a lock · the finish card zoomed in · LAST ONE STANDING's two lines |

## MAGMA B — THE MAGMA CORE + THE 3-BOUNCE CRUMBLE + THE WHAT'S NEW UPGRADE (Dec 17 — `docs/games/passes/freefall-magma-b.md`; the owner: `docs/games/plan.md` "FREEFALL — MAGMA B")
**A NEW RULE SET `magma2` = THE MAGMA ROW with THE 3-BOUNCE CRUMBLE, RULES_DEFAULT from the deploy** (solo, matches, the bots). `magma` is
NEVER changed in place: THE MAGMA GOLDEN RUNS (`tests/fixtures/freefall-golden.json` `magma` — 48 runs: 4 bots + an overdrive HUNTER × solo /
match / daily, holds too, crumbled runs + overdrives among them — written from the engine BEFORE `magma2` existed) replay byte for byte, as
do MAGMA A's 72 classic + deep ones (`tests/freefall-magma-b.test.mjs`).
- **THE 3-BOUNCE CRUMBLE (`tuning.js` magma2 `crumble: { from: 250, hits: 3 }` — the engine's own rule, no new code path):** past floor 250
  a floor's 1st bounce = `crack { floor, n: 1 }` (BOLD AMBER cracks) · its 2nd = `crack { n: 2 }` (the view: MORE cracks, WIDER, BRIGHTER, a
  faster pulse + a warmer wash — `vF.z` 3, `night-fx.js` / `day-fx.js` `amb2`; the sound: the crack louder + lower, `sounds.js` crackle2) ·
  its 3rd = `crumble` → the floor passed, the BLIND drop (red below = OUT). `n` rides only on a row whose `hits` > 2 (magma's events unchanged).
- **THE MATCH (`match.js#MAGMA2_MATCH_AT` = Fri Dec 18 2026 00:00 UTC — this pass's push + its deploy + a margin):** `magma2` for every new
  match; a match whose FIRST GO came before it keeps `magma`; after it a phone still on the old deploy naming `magma` = its node refused
  `rules` (MAGMA A's `deep` rule, the same way). A SOLO run on an old deploy names `magma` and is judged on `magma` (the table holds it).
- **THE DAILY:** `legs.js#newTryRules` — `deep` until `MAGMA_DAILY_AT` (Mon Dec 21, 4 am NY), then RULES_DEFAULT = `magma2`; `magma` is
  never a daily's set. `js/core/daily-points.js` untouched (its hash pinned in `tests/freefall-magma.test.mjs`). The 100 mark stays at 210.
- **THE HOLD + THE COPYCAT + THE CAP on magma2:** 450 honest runs (4 bots + a human-paced overdrive hunter × solo / match / daily × 30): 0 held ·
  6 honest rooms of 8: 0 copies · the worst magma2 run (30:00, a move every tick) = 62,061 moves, floor 5,743, 383 overdrives → 4,520
  chunks × ≤ 43 characters (the cap 8,000 × 200). (The SUPERHUMAN hunter — always looking ahead, daring any gap a third of a turn off — can
  cross the 40-in-a-row line, like THE PERFECT SCRIPT: it is a script's play, not a person's; MAGMA A's numbers held its 4 bots alone too.)
- **THE MAGMA CORE (floor 250 on, endless, both looks) = a VIEW AREA (`logic.js#VIEW_AREAS` · `viewAreaIndex`):** the rules' areas
  (`tuning.js#AREAS` — the engine's `area` events, `logic.js#areaIndex`) never hold it — no run's events change. Its arrival band "THE MAGMA
  CORE / FLOOR 250" (THE TRENCH's lap at 241 kept), its own laps every 40 from 250 ("LAP 2 · FLOOR 290"), the HUD's area name, the end card's
  words. WALLS: Grok's `ff-magma-night.png` / `-day.png` → `assets/freefall/walls/magma-<look>.webp` (1024², BOX, WebP q 80, the wrap + NO
  BRIGHT RED checked — `build-freefall-assets.py --only=magma`), drawn LARGE (2 round the shaft, THE DEEP night wall's scale) + a slow heat
  shimmer (the wall's u, no extra fetch). FLOORS: OBSIDIAN — `palettes.js#MAGMA_PALETTES` (near-black glass by night, smoky dark grey-brown by
  day; the rim the lava's — amber · deep orange · gold · ember, a lap each) + a cool sheen + DIM, THIN amber veins (`uMagY`: every slice
  under floor 250; never on red, under the cracks). RED stays the only red (shape + chevrons + pulse). THE LAVA's GLOW: the wall's glow from
  below turns amber → orange and stronger (`mgW`); the deeper floors glow warm from below; by day the haze below is the lava's. EMBERS: the
  motes' kind 4 (rising amber, its own night colour). The tiers trim the particles as before.
- **THE BREAKTHROUGH at 250 = THE CRUST (`breaks.js` `mgSt` · `crustOn` · `crustOpen` — VIEW ONLY, once a run):** THE BOTTOM's OWN bed +
  60 pieces, laid again under floor 250 once THE BOTTOM is gone (`bedMag`: the sand's light + relief on near-black BASALT, a net of LAVA
  seams glowing through it — `break-fx.js` SAND's `uMag`), the mouth open round the tower (the floor under the ball always in sight). The
  ball reaches floor 250 → it cracks open under it (the lava's flash, the cracks glow lava, the pieces fall into the chamber), embers +
  sparks rise, floors 249 – 251 flash, a camera kick; `seabed-crack.mp3` (the cues: on the fall to 250, once — the arrival's sound's place).
  A run that jumps past it (`?floor=`, a batch back from a hidden page) = it just happened. The test page's `?crust=0` = not played.
- **THE MAGMA RUMBLE (`sfx.js#magma` · `sounds.js#MAGMA_BED` / `#magmaBedOn`):** a bed from floor 250 ONLY in HEAR THE HARBOR (SOUND_TABLE
  `music`: the music off, the beds on) — never MUSIC ON, never ALL OFF, never while a page holds the music off itself (`pageQuiet`), never
  held / over / watching; ONE voice of its own, an engine BED. The file: Grok's 12 s seamless loop with 1 s of its own wrap before + after
  (mono 96k — any 12 s window from 1.0 s is seamless whatever a decoder's lead-in). `seabed-crack` + `magma-rumble` are LATE sounds
  (`late: true`): fetched once a run reaches floor 200 (`sfx.js#fetchLate`), never at the game's start.
- **WHAT'S NEW, UPGRADED = THE KIT's REUSABLE SHEET (`js/games/kit/whats-new.js` — docs/cartridge.md "WHAT'S NEW"; css/kit.css `gk-wn`):**
  FREEFALL its first user (`whatsnew.js`): "UPDATED · DEC 17" (`WN_DATE`), "NEW: OVERDRIVE", three short lines (nothing of 250 / the core /
  the crumbling), a HERO the game draws itself (Canvas 2D: the ball charging plasma blue → THE ARC-FLASH → the slam through 5 floors, their
  shards → again, a 3 s loop at 60 fps; stopped when the sheet closes; ONE still frame under reduced motion; sized by a ResizeObserver).
  Seen per game + update id: `ns:wn:freefall` = `WN_ID` 'magma-b' (MAGMA A's `ff:new:overdrive` no longer read — it shows once more).
- **THE SPEED + THE NUMBERS:** the pass log (`freefall-magma-b.md`). **Tests:** `tests/freefall-magma-b.test.mjs` (13) ·
  `node tests/integration/freefall-play.mjs "<chromium>" <dir> --magmab` (62 checks + the shots; `MAGMA_ONLY=look` · `perf`).

## MAGMA A — OVERDRIVE + CRUMBLING FLOORS (Dec 17 — `docs/games/passes/freefall-magma-a.md`; the owner: `docs/games/plan.md` "FREEFALL — MAGMA A")
**A NEW RULE SET `magma` = THE DEEP ROW + OVERDRIVE + CRUMBLING, RULES_DEFAULT from the deploy** (solo, matches, the bots). `deep` and
`classic` are untouched: THE GOLDEN RUNS (`tests/fixtures/freefall-golden.json` — 72 classic + deep runs, every bot, every mode, holds,
written BEFORE `magma` existed) replay byte for byte (events · result · packed log · the judge). No board reset. MAGMA B (next) = look only.
- **OVERDRIVE (`tuning.js` magma `od: { at: 10, freeze: 60, step: 10, floors: 5 }` · `engine.js#pass` · `#overdrive` · `#smash`):** the
  `at`-th floor passed in a row WITHOUT A BOUNCE (a gap or a shatter — a crumble's drop too; a smash never) → event `od { floor, end }`; the
  build-up's events `chain { n: 7 | 8 | 9 }`. THE FREEZE = `freeze` ticks with NOTHING moving: no landing, THE DARKNESS waits the whole
  window (`dn` + the window), and NO MOVE COUNTS to the window's end (`turn()` refuses `te <= ow` — the stage DROPS the finger's moves there,
  never owes them: the tower never snaps). THE SLAM: a floor smashed every `step` ticks (`smash { floor }` + its pass's `fall { od: 1 }` …),
  `floors` of them, then the landing `step` later on THE SLAM's floor (`bf`) — which reads NO RED at all (floor 201's blind rule, for this
  run: `kindAtTick` RED → SAFE there; the view draws it with none from the trigger on). The whole window = `odTicks(R)` = 120 ticks (2 s).
  The count starts again after it (the smashes never count). REPLAY = LIVE: the judge, the ghosts, the bots, the match sim play it.
- **CRUMBLING (`crumble: { from: 250, hits: 2 }`):** every floor PAST 250 (251 on) — its 1st bounce: `crack { floor }` (the view: BOLD
  AMBER cracks + a warm wash on its SAFE slices — never red, red slices stay plain danger); its 2nd: `crumble { floor, slice }` instead of the
  bounce — the floor is passed (no clean, no blaze; counts toward OVERDRIVE), the ball drops BLIND: red below = OUT (no safe-landing rule).
- **THE HOLD reads the PLAYER's own play (`core/match-report.js#ffTooPerfect` — the lines unchanged: 40 · 100 · 0.3; FF_HOLD.slam 5):**
  `bestRun` never counts a smash (`engine.js#pass`); a slam's OWN landing (at `ow` — the frozen tower's, not the player's) never breaks the
  no-bounce run and is not one of the player's bounces (`slamBounces` → the row's `sb`); the rate = (b − sb) / (f − 5 · od) from 100
  floors SCORED. Rows carry `od` + `sb` (only when non-zero). THE PROOF it keeps the protection: the perfect script at MAX SPIN + a human's
  spin — every run of 60+ floors HELD; at a slow spin every run scoring 100+ (without the measure fix a slam's forced bounce let a
  human-spin script score 94 unheld). 12,000 honest magma runs (4 bots × solo / match / daily × 1,000): 0 held — longest no-bounce run 22
  (line 40), fewest own bounces a floor 0.45 (line 0.30). THE COPYCAT (60 honest rooms of 8, 1,680 pairs): most alike 16 in a row (30), 83 %
  shared (90 %) — 0 copies.
- **THE MATCH (`match.js#MATCH_RULES_OK(rs, g0)`):** `magma` only — and `deep` for a match whose FIRST GO the server stamped before
  `MAGMA_MATCH_AT` (Dec 17 2026, 17:00 UTC — the deploy + a margin: a match already running keeps its set). After it a phone still on the old deploy naming `deep`
  is ENDLESS's `classic`: its own node refused `rules`, never the match.
- **THE DAILY CUTOVER (`legs.js#MAGMA_DAILY_AT` = Mon Dec 21 2026, 4 am New York = `dayStartAt('d20261221')`, 09:00 UTC — THE ONE
  CONSTANT the dailies' rescore keys on):** a try's set = its DAY's (`newTryRules(dayStartAt(day))`, written by the SERVER at START —
  `freefall-tries.js#openTry({ dayAt })`): `deep` before, `magma` from it; a fresh try is always TODAY's (api/daily.js), so a week never
  mixes the two. `js/core/daily-points.js` untouched (its hash pinned in `tests/freefall-magma.test.mjs` — the dailies chat's pass updates it).
- **THE CAP (8,000 × 200) on magma:** the worst magma run (30:00, a move every tick it is allowed — no move counts in a window) = 62,061
  moves, floor 5,743, 383 overdrives → 4,520 chunks, the longest 43 characters (deep's worst: 7,200 × 42). The time-bound worst (one chunk
  a 250 ms flush) is any set's: 7,200.
- **THE LOOK (`night.js` · `night-fx.js` · `day-fx.js`):** THE FREEZE stops the SCENE's clock (`S[TIME]`: sparks, shards, flames, the
  walls' shimmer) while the ball charges on its OWN (`ODT`): the ball goes PLASMA (`BALL_F uOd` — electric blue to a white-hot heart,
  flickering), light 8 = THE PLASMA (kind 4: a blue-white aura + six crackling arcs jumping ~14 times a second), the picture trembles, the
  ball pulses; the blaze's fire steps back, the halo turns plasma blue. The release = THE ARC-FLASH (light 9, kind 5: a ring of arcs
  running out, 0.7 s) + a camera kick; THE SLAM: plasma-blue sparks + the floor's own shards at every smash; the plasma fades after the
  landing. A crumble: black-glass shards lit amber + amber embers + a small kick. The rivals in a match are NOT STEPPED in my freeze (this
  screen only — their runs go on); after it each glides to its news (ghosts.js's catch-up arc). Night + day; the tiers trim the particles
  as before. Callouts (the GL HUD's baked kinds): `7…` `8…` `9…` `OVERDRIVE!` in `.ff-call.is-od` (plasma blue).
- **THE SOUNDS (`sounds.js` — Grok-made, the owner's, plain swappable files `audio/freefall/`):** `overdrive-charge` at the trigger,
  `overdrive-release` 1 s later (the freeze's end) — both duck the music; `crumble` / `crumble-backup` by the floor's parity (they
  alternate floor after floor); the crack = `crumble` at 1.35× rate, soft. A slam's floors play no whoosh (the release carries them).
- **WHAT'S NEW (`whatsnew.js` — a LAZY chunk, outside the budget):** ONCE a phone (`ff:new:overdrive` — kept by the CALLER: the cartridge
  `view.js` + the daily `daily-run.js`; the stage stores nothing), at a calm moment only (the opening, no run started, NEVER in a match);
  OVERDRIVE only; THE SHEET + one pink GOT IT; 17 px text. The test page: `?whatsnew=1`. Every test browser has seen it
  (`tests/integration/kit/puppeteer.mjs` — `page.__ffNew = true` to see it). HOW TO PLAY: "10 FLOORS, NO BOUNCE = OVERDRIVE: SLAMS 5 DOWN."
- **THE TEST PAGE's previews:** `?auto=gap` (the ball takes every gap: an overdrive every 10 floors) · `?auto=safe` (lands on solid ground:
  past 250 the crack + the crumble) · `?auto=play` — a tap starts the run; with `?floor=N` to begin deep.
- **THE SPEED (tier 1 = the mid tier, 390 × 844 × 3, the page's clock at 0.25× over the moment):** the freeze + release + slam 59.9 – 60.0
  fps (p95 ≤ 17.5 ms, worst ≤ 25 ms) and a crumble 60.0 fps (worst ≤ 18.5 ms) — night + day, 1× + 4× CPU (`freefall-play.mjs --magma`).
- **Tests:** `tests/freefall-magma.test.mjs` (14 — the row, THE GOLDEN RUNS, the trigger at exactly 10, THE FREEZE + THE SLAM, the slam's
  floor never red, crumbling + its blind landing, REPLAY = LIVE, THE HOLD + the scripts, the daily cutover both sides, the match switch,
  daily-points untouched, THE CAP) · `tests/integration/ff-magma.test.mjs` (the /api on fixed clocks either side of the cutover + a whole
  magma try judged) · `node tests/integration/freefall-play.mjs "<chromium>" <dir> --magma` (36 browser checks + the shots + THE SPEED).

## THE TWO MATCH FIXES (Dec 6 — done in SIDEWAYS P5, from the inbox: SIDEWAYS P4B's fresh-eyes review found both in SIDEWAYS's copies)
1. **A MATCH's RULE SET FROM AN ALLOW-LIST** (`match.js#MATCH_RULES = ['deep']` · `MATCH_RULES_OK`): `matchRules` took ANY known set THE FIRST
   GO's player named — a first GO from a phone still on an old deploy naming `classic` made the match classic, and every honest node (`deep`)
   was refused `rules`. Now a first GO naming an old set (or one nobody knows) = the default `deep`: the old phone's own node is the one refused.
   **The host re-scores on the nodes' set:** `director.js#finalPatch` treats a moved `rs` like a moved seed / playAt (the host fixed `rs` at the
   count, before the first GO's `rs` landed — the server reads the nodes) and writes it in the patch; `startOf`'s fallback carries the game's `rs`.
2. **Call the Winner: a REFUSED row is OUT** (`match.js#scoreCalls`): a row the judge refused (a copy, another rule set, THE THUMB — `bad`,
   `e` −1) counted as "still in" — it could be called and it raised the bonus. Now it is never called, never counted in the bonus's "still in".
Pinned by `tests/freefall-match-fixes.test.mjs` (+ `freefall-fixc`'s N7: a first GO naming classic → the match is deep); e2e-freefall FAST.

## THE CAP (THE TWO REDS + THE CAP, Dec 16 — the server review's D6; `docs/games/passes/freefall-reds-cap.md`; the owner: `docs/games/plan.md` "FREEFALL — THE TWO REDS + THE CAP")
- **THE CAP = a NEW run's proof holds at most 8,000 chunks (keys 0 … 7999) of at most 200 characters** (was 10,000 × 400) — a room's node
  (`rooms/{CODE}/ff/{match}/{uid}`: a match or a room's solo run) and a daily try's legs (`dly/freefall/{day}/w/{uid}/{try}/{leg}`, the try's
  legs COUNTED TOGETHER at the server). `proof.js#CLOCK` (`chunks: 8000`, `chunkMax: 200` — the writers split a backlog at 200) ·
  `proof.js#writeBound` (keys counted, lengths read, nothing unpacked → `'too many chunks'` · `'chunk too long'`) in `judgeNode` (a room's run)
  and `legs.js#logOf` (a daily try, every leg before anything is read) · database.rules.json on both nodes (`.validate`: the key regex + `s`'s
  length). The CHUNK CLOCK (7 a second, by leading digit) and the judge's ceiling (`core/proof.js#overChunkCeiling`) are unchanged.
- **The numbers come from THE CEILING at WORST-CASE honest input, never from typical runs** (`tests/freefall-cap.test.mjs` — the REAL writer,
  `kit/proof-writer.js`, wired as view.js / daily-run.js wire it, 30:00 of play with a move EVERY tick at full spin — 3 characters a move, the
  densest the packed log gets — × 60 fps / a 4× phone / a 6× phone with 2 s stalls × a good / jittery line / NO SIGNAL 20 s + 75 s): the most
  chunks a room's node = **7,027**, a daily try's 4 legs together = **7,074** (one a 250 ms flush at the most: 7,200 in 30:00); a steady 60 fps
  chunk ≤ 51 characters (15 – 17 moves), split at 200 the longest is 198 — **unsplit a stalling phone makes 441** (so the old writer's 400
  split was reached: the READ bound stays 400, below). THE WORST RUN the engine can play (`tests/integration/kit/ff-cap.mjs#worstRun` —
  107,996 moves, floor 5,999, ends AT THE CEILING) sent as a phone sends it = 7,200 chunks of ≤ 42 characters → 8,000 = the 7,200 + 11 %.
- **THE CAP STOPS NEW WRITES ONLY (the owner, Dec 16): `proof.js#CAP_AT` = the 4 am New York line of Dec 17 2026** (after this pass's
  deploy). A run whose server-stamped GO (a match: THE FIRST GO's tick 0; a daily leg: the record's GO) is before it is never measured
  against THE CAP — RECOUNT DAILY RUNS, THE AVERAGE, a HELD day's RELEASE, a room's podium (the host's `scoreMatchNode` + the server's
  `freefallMatch`) replay it exactly as before; `CHUNK_READ_MAX` (400 — `logFromChunks`) is the old read bound, kept for those runs. A run
  from after it is measured in EVERY path — the recount refuses what its close refused (never credits a run its close threw out).
- Before the owner publishes the rules, the old live rules (≤ 9999 keys, ≤ 400 characters) take what the new writer sends (≤ 200) — nothing
  breaks in the window. A page opened before the deploy keeps the old writer (400) until its RETURN: a chunk of 201 – 400 after a stall,
  written after CAP_AT, is refused by the new rules (once published) / THE CAP — the run goes unproven, as SIDEWAYS's and JAYWALK's caps did.
- Tests: `tests/freefall-cap.test.mjs` (THE MEASURE · the numbers in both rules · writeBound / capped · the judge new vs stored · a daily
  try's legs together · a room's podium: the server + the host on the worst run, the edges 8,000 / 8,001 · 200 / 201, new vs stored) ·
  `tests/integration/ff-cap.test.mjs` (the /api on fixed clocks either side of CAP_AT: a NEW try — the worst run taken, 8,001 chunks + a
  201-character chunk refused, the edges taken; a STORED try over THE CAP — judged as before at FINISH, HELD, THE RECOUNT's re-judge, the
  RELEASE → DEEPEST RUN + THE AVERAGE) · `rules.test.mjs` (both nodes: 200 / 201 characters, keys 7199 / 7999 / 8000 / 9999).

## ENDLESS (FREEFALL ENDLESS, Dec 1 — `docs/games/passes/freefall-endless.md`; the owner: `docs/games/plan.md` "FREEFALL — ENDLESS")
The owner: "the one time someone gets to 400, the game must not end because of an arbitrary rule." **Every mode ends only at the player's
own out.** One new rule-set row, `deep` (`tuning.js` — "THE RULE-SET TABLE"); `classic` is untouched and every older run replays on it.
- **THE DEEP ROW = the classic row's numbers + two changes:** every mode `finish: null`, `capTicks` = THE CEILING; and **THE TRENCH RAMP**
  past floor 360 (where the classic trench levels off — red 8 of 12, one 1-slice gap hugged both sides, two movers from its 3rd lap). Floors
  0 … 360 are the classic row's BIT FOR BIT (`tests/freefall-tower.test.mjs` "ENDLESS"): a match / daily / solo above 360 sees no change.
- **THE TRENCH RAMP (pure in seed + floor, a step each lap of 40 floors):** (1) **THE FAR GAP** — a floor's gap lies at least `far` 128 units
  a deep lap round the ring from the gap above it (up to `farMax` 1536 ≈ 4.5 slices, from floor 840): a longer, more precise turn every
  floor (through the floor's TWIST — free in every rule — `tower-gen.js#farTwist`, a one-step-a-floor walk with a numbers-only cache);
  (2) **red gathers round the gap** — slices 2 · 3 off the gap are laid red first by `ring` [32, 16] 256ths a lap (the same count of red,
  only where it lies: the safe ground sits further off); (3) **moving red a tick faster a lap** (45 → 30 ticks a slice from floor 960 —
  `movePaceAt`; the view's warning blinks on the floor's own pace). Every fairness rule is laid slice by slice as before: ≥ 1 gap · ≥ 3 safe ·
  red ≤ 8 · THE FALL WINDOW · NO ISLAND · movers never under a gap · the blind floors — proved FROM THE OUTSIDE on the deep row down to floor
  1,400 (every mover stand), and by the generator's own checks to floor 6,000 (`node scripts/freefall-sim.mjs 4000 --endless`): 0 unfair.
  The darkness is unchanged. The GREAT bot's hazard: 1.9 % a floor at 400 → 2.5 % at 500 → 4.2 % at 700 → 5.4 % at 900 (classic ≈ 1.6 % flat).
- **THE CEILING = 30:00 of play (`CEILING_TICKS` 108,000 ticks):** the longest bot run of 20,000 GREAT runs on the deep row is 9:52 (floor
  708) — the ceiling is 3.0× it (4,000 seeds: 3.3× the longest, 9:06). A run can't stall to it (the darkness takes a still ball in ≤ 8 s); the
  deepest any run can reach before it is ~6,000 floors (one a FALL). Checked against: the proof node — a 30:00 run ≈ 1,150 chunks at a bot's
  pace, ≤ 7,200 at a finger moving every tick, under the rules' 10,000 (`c/$i` ≤ 9999; THE CAP, Dec 16: 8,000 × 200 — "THE CAP" above); ≈ 33 KB packed (≤ 210 KB for a move every tick) ·
  the server's replay — ≈ 15 ms for a 30:00 run on the Beelink (the longest bot run: 4.6 ms for 9:06), a refused node's prefix search ≤ 14
  replays ≈ 0.25 s · the phone's log — `MAX_LOG` unchanged (108,000 entries, as solo's 30:00 cap before). A run that ever reached it ends as
  `cap`: OFF THE CHARTS (`logic.js#END_WORDS`), never "TIME'S UP". `MAX_LOG` / `HOLDS_MAX` are taken over EVERY row.
- **THE MATCH:** no finish, no clock — the WRAP's last-10-s countdown, the tick + THE BELL are gone (stage.js · matchhud.js · hudgl.js ·
  sounds.js · the css). An out player WATCHES as before (a tap = the next player) and can leave any time — their queued report is counted
  with the match (`profile/queue.js`: 'still_live' is asked again until the last run ends). **The winner, the podium, the standings / night
  points and Call the Winner settle when the LAST player is out** (or dropped by the silent-phone rules: online 18 s, offline + 75 s) —
  `director.js#nextStep`'s own `endedFor`; `capAt` = THE CEILING + its grace, a last resort. The tie-break + THE HELD WINNER unchanged. The
  match's rule set = the first GO's node's `rs` — **none YET = the default ('deep')**: the `rs` lands right behind its GO and the start must
  never race it (the go-live E2E caught a phone that read the first GO before its `rs` and played classic — finished at 200); only a phone on
  the old deploy names none at all, and its node is then refused (`rules`), never the match. The ghosts, WATCH and the host's mirror judge
  play the match's set; this phone's OWN run plays what its own node names (RULES_DEFAULT); the page's REPLAY = LIVE self-check names `run.rules`. THE DEPTH RAIL grows past floor 200 (its foot = 200, or the next hundred past the deepest ball). **Own XP at own out: NOT built** —
  OPEN FOR BEN (match XP is paid by placement + the win in ONE progression transaction per player, the same for every game).
- **THE NETWORK (an 8-player match, F4B's measured rates for a busy player × the bots' live minutes):** a mixed room ≈ 2.5 MB down (classic
  2.25), a real-ish room (6 human-paced · 2 good) ≈ 2.44 MB (classic 2.43 — unchanged), the worst (8 GREAT bots, up to 7.4 min) ≈ 4.3 MB
  (classic 3.2) → Spark's 10 GB ≈ 2,400 … 4,200 matches a month. An out player stops writing, so nothing was trimmed.
- **THE DAILY:** each of the 3 tries runs to the player's own out; the pauses, THE ROOM WINS, the sealed seed — unchanged. **The try's rule set
  is SERVER-written** on the try at its START (`legs.js#NEW_TRY_RULES` → `t/{i}/rs`; `tryRules` — none = classic: a try opened before the
  deploy finishes as classic), and the judge, the leg's window (`legEnd`: THE CEILING + 90 s for a new try), `resumeProblem` and the phone's
  stage all read it (`legOut.rs`). DAILY POINTS unchanged (`core/daily-points.js` — 180 floors and up = 100). The day's board ranks the real
  floors; the histogram's 2-floor buckets run on to floor 600 (`FF_BUCKETS` 301 — buckets 0 … 99 keep their floors, so a stored day reads
  the same); the share card shows the real floors (no 200 clamp).
- **THE HOLD + THE COPYCAT past 200 (checked, unchanged):** 4,000 honest runs a bot (GREAT · GOOD · human) on each row: 0 held — the longest
  no-bounce run 21 (the line 40), the fewest bounces a floor past 200 0.65 (the line 0.30); the scripts held on both rows, solo + match. THE
  COPYCAT over 60 honest rooms of 8 (1,680 pairs) on the deep row: most alike 14 landings in a row (the line 30), 70 % shared (the line 90 %),
  0 called a copy — as classic.
- **THE LOOK + THE WORDS:** THE BOTTOM's gold band reads THE BOTTOM in every mode (the seabed moment, the trench shelf, the firework / the
  bubbles once, the ball falls on); `END_WORDS.made` = THE BOTTOM (an OLD classic run's end only) · `cap` = OFF THE CHARTS. HOW TO PLAY:
  "Fall as deep as you can — it never ends until you hit red or the dark catches you." · "No finish, no clock: your floor number is the brag."
  A HELD run's end card says YOUR SCORE IS BEING CHECKED under YOUR BEST (the server's `hd` — JAYWALK's line; `endscreen.js#checked`).
- **Tests:** `freefall-tower.test.mjs` (ENDLESS — the deep row to 1,400, the ramp's bounds) · `freefall-sim.test.mjs` (ENDLESS — 2,000 seeds
  a bot, no stop floor; judge == live in every mode) · `freefall-fixc.test.mjs` (THE HOLD on both rows, every mode) · `freefall-daily-server`
  (the try's `rs`) · `freefall-match` (the deep row's matches) · the browser: `node tests/integration/freefall-play.mjs "<chromium>" <dir>
  --endless` (solo / match / daily past 200 + 400 · a bot match's last ball past 300 → the podium · the daily end card at 263 · HOW TO PLAY).

## THE GO-LIVE (Nov 28 — `docs/games/passes/freefall-golive.md`; the review's checklist, item by item)
- **THE TWO FLIPS:** `config.js` FREEFALL `playable: true, live: '2026-11-28'` (no `preview`) · `api/_lib/freefall.js#FREEFALL_COUNTS = true`.
  THE KILL SWITCH: the would-count path is KEPT — `false` there = judged, WOULD COUNT, nothing written; the emulators' `testFreefallCounts`
  is TWO-WAY (true / false over the code) so `server.test.mjs` + `e2e-freefall.mjs` keep the OFF path tested.
- **What followed `playable` by itself (checked, nothing built):** the server's owner gate (`api/report.js#reportableGame` — a playable
  game is reportable by anyone) · a plain host's REMATCH (`e2e-freefall-match.mjs` section 3) · HOW TO PLAY's tab (`ui/help.js`) · the
  Credits group goes public (`ui/credits.js` — `isPlayable`) · the games-list order (`api/_lib/activity.js` — today's cached order lacks
  it until the next streak day; NEW on top covers it) · the PLAY shelf + the room's list.
- **THE BOARD:** `board/view.js#TABS` + `'freefall'` (EIGHT — the row scrolls), `HIDDEN_TABS = []`.
- **THE CITY (LIFTED by THE FREEFALL CITY PASS, Nov 28 — `SIGN_HOLD = []`; docs/harbor.md "THE FREEFALL CITY PASS"):** `SIGN_HOLD = ['freefall']` (HIGH RISE's go-live pattern) — no sign, no blade, no billboard pick, no ghost ad until THE
  CITY PASS installs the sign (the mark: `core/marks.js` — the ring-floor mark D), its day face, the billboard
  `assets/city/freefall/billboard.webp` (848 × 448, OPEN NOW) and lifts the hold (the inbox entry: Nov 28 — TO THE CITY CHAT).
- **THE ACCENTS:** `freefall: '#27e0e6'` in `ui/tube-logo.js#LOGO_ACC`, `screens/title.js` `ACC`, `screens/harbor/signs.js#SIGN_ACC`.
- **THE WEEKLY GOAL:** FREEFALL joins `GOAL_GAMES` by its row; a mid-week flip would re-roll the week's featured game (`ranks.js` — index
  % length) → `boards.js#GOAL_FROM = { freefall: 'w20261130' }` + `goalGames(wk)` (the server's step + the phone's card): in from the Monday
  4 am line. This week's goal was "Win 3 matches" either way.
- **THE CARDS out of THE LAB:** the owner APPROVED all six (Nov 26) → `vault/approved.js#SHIPPED` + `vault/catalog.js#SHIPPED_TIERS`
  (rare · epic · legendary); their six lab rows + lab text gone.
- **/freefall-lab DELETED** (the page, `lab.js`, `graybox.js`, `css/freefall-lab.css`, its two tests; `serve.mjs` + THE PAGES LOAD).
  /freefall-play STAYS and never counts.
- **THE SMOKE START:** `['freefall', {}]` in `e2e-smoke.mjs`; `registration.test.mjs#FREEFALL_WAITS` empty.

## THE HELD LIST (the go-live — `api/_lib/held.js` · `js/core/progress.js#releaseStep` · `js/core/match-report.js#heldNode` · /admin "Held runs")
FIX C's HOLD (`match-report.js#ffTooPerfect` — a no-bounce run ≥ 40, or < 0.3 bounces a floor over 100+ floors) pays the run's XP and
keeps its board row, THE AVERAGE and the cards off. Since the go-live each held row is KEPT for the owner:
- **Recorded** by `api/report.js#credit` once the match is counted → `ffheld/{code_matchId_pid}` = { pid, n (the name then), t, g, key,
  at (THE MATCH TIME), f, b, br, ff (the feats its replay earned: harbor · terminal · bottom), so (solo 1 / match 0), why (the line it
  crossed, in words), rec }. Once each (a resend finds its row). A DURABLE node (`backup-pure.js`); no client rule (the root is closed).
- **/admin → Held runs** (owner-only, `api/admin.js` `heldList` · `heldRelease` · `heldReject`, every tap audited): each row = the player
  (opens their card), the floors, the date, SOLO / MATCH, the bounces + the best no-bounce run, the cards waiting, the room, WHY.
- **RELEASE** = the row reaches THE BOARD (its best + this week's), THE AVERAGE + a counted play (a solo run) and the cards / achievements
  its replay earned AS IF it had counted — never XP again, never the streak, never a win. Exactly once: the row is CLAIMED first (one tap =
  one release), the pure `releaseStep` runs in ONE `pstats` transaction and marks `pstats.rl/{id}`; the profile's counted plays
  (`profiles/{pid}/m`) follow; the board rows are written from the stats (`lb.js#syncBoards` — EVERY game's when this release is the play
  that lists the player, as a counted run does); then the row leaves the list. A second RELEASE answers 409 `gone`; a crash between the
  stats and the list (the row back) re-releases as `skip: 'released'` — nothing new. REJECT refuses a row whose RELEASE is in flight.
- The rows are written BEFORE the report seals `results/{key}` done: a failure fails the report and the resend writes them (once each).
- **REJECT** = off the list; nothing else moves (its XP stays).
- **A DAILY row's RELEASE** (Dec 7): the day back (`api/daily.js#releaseDay`) + the try on its game's per-run board (THE AVERAGE + the cards — once:
  `pstats.dr`). **RECOUNT DAILY RUNS** (the same card, owner only): THE RECOUNT — docs/progression.md "DAILY RUNS ON THE PER-RUN BOARDS".
- **A DAILY's row** (`dly_…`): RELEASE also puts its DAY back as if it had never been held — THE RELEASE (docs/progression.md); refused in plain words when it can't (16+ days back …).
- **JAYWALK's held runs share the list** since THE JAYWALK ANTI-CHEAT PASS (Nov 28 — docs/jaywalk.md "THE ANTI-CHEAT"): a row's `bd` names its
  board (none = freefall-solo); /admin shows a JAYWALK row by its lanes + its waits.
- **THE HELD WINNER (the owner, Nov 30 — THE WRAP; FREEFALL · JAYWALK · HIGH RISE, ONE rule: `core/match-report.js#heldWinners`):** a held run
  never takes a match's win. When the held runs kept EVERY first place, the win goes to the best NON-held run in the replay's order (a
  refused run is no run) AS IF FIRST: rank 1, the wins board, the win XP. An honest first is untouched (a held 2nd changes nothing) · a full
  tie stays a draw · two or more honest runs ALL tied with each other = a draw among them · nobody honest = nobody wins. The held row keeps
  its own rank + XP (no win in it). Once the match is counted the SERVER moves the room's game-night record (`held.js#passNight`: 3 to who
  won, 2 to a held first) and judges CALL THE WINNER again against them (`scoreCalls`' 4th argument — the players' own nodes): the night's
  bonus + `game/calls` + `rescored` (each podium's call line is built again — the views' own re-score path). THE PODIUM's ORDER is the
  replay's, untouched; nothing anywhere says held. A later RELEASE = the run's row / average / cards, NEVER the win. ONE PROFILE, ONE SEAT:
  of two equal ranks the row that did NOT win is kept (`progress.js#dedupePids`). Tests: `tests/held-winner.test.mjs` ·
  `server.test.mjs` "THE HELD WINNER" (the three games) · `e2e-freefall-match.mjs` (THE DIVER).
- Tests: `tests/freefall-golive.test.mjs` (the pure halves) · `server.test.mjs` (a script's run held → listed → RELEASE once: the board,
  the average, SPLASHDOWN; a second held run REJECTED: nothing moves) · `e2e-freefall-match.mjs` (THE DIVER's dive to 200 is held: XP
  paid, no win, no best, the row waits with ROCK BOTTOM).

## THE DAILY (FREEFALL DAILY A + B — Nov 28; `docs/games/passes/freefall-daily-a.md` · `freefall-daily-b.md`; the owner's decisions: `docs/games/plan.md` "THE FREEFALL DAILY" · "FREEFALL — DAILY B") — GOES LIVE BY ITSELF: Nov 29, 4 am Eastern
`config.js#DAILIES.freefall` stays `on: false`; its own `liveFrom: 'd20261129'` opens it (HIGH RISE's way — `core/daily.js#schedOf`; /admin: "LIVE FROM
… 4 AM · set by the deploy", no CANCEL; THE GO-LIVE SWITCH still gates everything). On the emulators before that day: an /admin-style schedule
(`progress/dlive/freefall`) or `DAILY_TEST=1 DAILY_TEST_OFF=freefall`.
**DAILY B — the screens, the ticket, the share:**
- **THE TICKET** (the 6th): `ticket-art.js` `TICKET_INK.freefall` night `#ffa53a` · day AMBER `#c46c00` (the PLAY / day text darken themselves — DAILY
  FIX's contrast rule); the art = FREEFALL's neon mark D (`markArt`: each tube's own width, the ball's day outline `o`, its colours kept by day;
  `scaleD` never scales an arc's rotation + flags). JAYWALK's 3-try words; a paused try = RESUME. A finished ticket's tap = the day's card, still
  (`end-sheet.js` — from the server's `endView`). SIX TICKETS FIT: `.dy-rows.is-six` (`kit/daily-fit.mjs`).
- **THE SHARE:** `js/games/freefall/daily-share.js` — the section + the own card: FREEFALL (white) · N FLOORS (gold = NEW DAILY BEST) · BEST OF 3 ·
  THREE DEPTH BARS (each try's floors against the best, cut every 10 floors; the best lit; an unplayed try an empty outline); `fiveLine` (THE BIG
  FIVE: text only); the text "FREEFALL · BEST OF 3 · 84 FLOORS"; `prepDaily` = the end card's SHARE (the SERVER's inputs, the LINK at the tap).
- **THE SCREENS** (`daily-run.js` + css/daily.css `.dy-ff*`; dark grounds in both looks, the NIGHT ink as the accent): the welcome + the 3 · 2 · 1 =
  "TRY n OF 3 · n PAUSES LEFT" (TODAY'S BEST under it from try 2) on a dark band, gone 320 ms before the GO; PAUSED = the logo + DAILY · TRY n OF 3
  over the stage's own cover; the end card = the logo · the cause · the SERVER's floors · TODAY'S BEST / the place / NEW DAILY BEST · TRY AGAIN (the
  ticket's ink) · n TRIES LEFT · SHARE · BACK TO THE DAILIES, ADMITTED after the last. No scroll at 375 × 667 up. In a fall nothing in HTML changes
  (`e2e-freefall-daily`: a MutationObserver over the run's overlay, 0 changes).

**DAILY A — the server + the run:**
- **THREE TRIES ALL DAY, the BEST counts** (JAYWALK J3's `allDay`): everyone the same SERVER-SEALED tower (`dailySeed('freefall', day)` →
  `f<n>` — never computable from the date); a try ends at THE BOTTOM (floor 200, MADE) or the 3:00 cap (`MODES.daily`). The ranking: the most
  floors, then the EARLIER tick (`legs.js#ffScore` — floors × 1e5 + (99999 − tick)). The day COUNTS at the FIRST finished try (the streak,
  DAILY_XP once, THE GAUNTLET's counted finish, THE THROWAWAY GATE); a better later try RAISES the score, the points, the lists, DAILY BEST; the
  place waits for the 3rd try (ADMITTED) or the day's end.
- **THE PAUSE (3 a try — `MODES.daily.holds` 0 → 3 + `roomHolds` 3):** EXACT RESUME (`engine.js#hold`), the dark cover, no input while held or
  in the 3 · 2 · 1. **THE HELD TRY = LEGS** (`js/games/freefall/legs.js` — PURE: the phone, the server, the tests; HIGH RISE's HELD RUN method on
  FREEFALL's own clock + log): leg 0 from START; the page hides → the hold `!` = the leg's LAST event, uploaded at once; the next START CLOSES the
  open leg (`x` + `e` — THE UNDO GUARD: no queued chunk lands after it), reads it, and opens leg i + 1 AT the hold's tick — only if the hold
  COUNTED: its chunk, with every move before it, landed within 2 s of the hold (THE PAUSE GAP — `proof.js#clockProblem`, the owner's "the moves
  before it reached the server within 2 s"). A hold that did not count (late / lost) = the try ENDS there, scored as it stands (the tower then
  stands still and the rules end it — every CUT in FREEFALL). A leg's chunks are in LOCAL ticks (the first gap from local −1) with its angles
  from where the leg began (`packLeg`); every leg passes THE SPEED CHECK on its own clock. An EMPTY leg (hidden in its 3 · 2 · 1 — nothing played)
  goes on at its own start (a hold spent: HIGH RISE's "a hide in the count = a hold"). The judge drops a TRAILING hold (a hold never changes the run).
- **THE ROOM WINS = a FREE hold** (`pause { room }` — HIGH RISE DAILY B's proof of a real game start: its id, another counted player, once a
  start, never an older one; 3 a try): the stage logs the hold as the room's (`engine.js#hold(room)` — the log's hold says `r: 1` from the leg
  record), the ticket says RESUME after the match; the 3 player holds untouched.
- **THE SERVER** (`api/_lib/freefall-daily.js` → `SERVER_CARTS.freefall`; the pure `api/_lib/freefall-tries.js`; `api/daily.js` stays
  game-agnostic): START = a RESUME (the try in flight, its hold counted) · that try ENDED + scored when it can't come back (`ended`: 'hold' —
  hidden with no counted hold / none left · 'cut' · 'over' · 'bad' · 'fin' — the phone's own end whose FINISH never came) · a FRESH try (a 4th →
  409 no_tries); the way back from a pause sends `resume: 1` — with no try in flight it answers `ended: 'gone'` (its end card) and never opens
  a fresh one. The leg's close is a transaction with `applyLocally: false` (a concurrent call in the same warm instance never reads its optimistic
  write — THE FRESH-EYES REVIEW's race). FINISH = the open try closed + judged (THE HOLD: too perfect → `hh`, a non-counting finish, XP paid, /admin's HELD LIST row
  `bd: 'freefall-daily'` — its RELEASE puts the DAY back (THE RELEASE, Nov 29 — docs/progression.md) and, since Dec 7, credits the try on DEEPEST RUN). `today` closes a try that can't come back (its own `e`,
  or quiet 20 s without a counted hold, or a past day's); THE DAY'S CLOSE forces it. THE PRUNE: the leg nodes past 7 days.
- **A DAILY TRY COUNTS ON DEEPEST RUN** (DAILY RUNS COUNT ON THE BOARDS, Dec 7 — docs/progression.md "DAILY RUNS ON THE PER-RUN BOARDS"): every
  counted, judged try (not refused, not held) is ALSO a proven solo run on `freefall-solo` — all time + its week, THE AVERAGE (its floors, its day), the cards
  from its replay — through `api/_lib/daily-board.js#creditRun` (once a try: `pstats.dr`); never a second XP, streak step or counted play. The try's own
  rule set judged it (`deep` / `classic`). THE RECOUNT (/admin) credits the tries from before Dec 7 whose legs are still stored (7 days).
- **AN HONEST TRY ALWAYS WINS THE DAY** (`api/daily.js#finishRun` `swap` + `raiseRun({ first })` — generic): a day whose kept claim is HELD
  (non-counting) takes the next honest try's score, lower or higher — into the histogram ONCE, off the non-counting list, its FULL points. (THE
  GAUNTLET's counted finish for that day stays unwritten — the day's step ran at the held try: OPEN FOR BEN.)
  A second finish that lands while the first is still writing the honest score waits for it (Dec 26), so no answer names the held score.
  The claim on `x/{pid}` runs with applyLocally FALSE (Dec 31, the cloud's red): its first pass on a cold cache was what a second finish in the same
  warm instance read as "no held day" (5 of 40 pairs answered with the held score; the stored score was always right). The winner's write then cancels a
  claim under way with the error 'set': that call lost and reads the winner's score.
- **THE POINTS** (`core/daily-points.js#freefallPoints`): FLOOR + 90 × (floors / 180)^0.6, 180+ = 100 — the cap from the human-paced bot on 120
  sealed towers: p10 104 · median 145 · p90 179 floors (THE BOTTOM 4 %: the median well under 200 → the cap ≈ the p90). 50 → 51 · 100 → 73 ·
  145 → 89. DAILY BEST: the most floors (the earlier tick on a tie). The score line "N FLOORS" (`metas.js`). SHARE inputs (spoiler-free):
  `{ t: [floors × 3], m: [made × 3], b, nb, day }`.
- **THE RULES** (`dly/freefall/$day/w/$uid/$try/$leg`): own uid, append-only server-stamped chunks (FREEFALL's packed-log alphabet, ≤ 400 — THE CAP, Dec 16: ≤ 200, keys 0 … 7999),
  nothing before go / past z / after e; tries 0–2, legs 0–6; go / z / p / x server-only; never read by a phone (the records + scores
  server-only). `tests/integration/rules.test.mjs` "FREEFALL DAILY A".
- **THE PHONE** (`js/games/freefall/daily-run.js` — `js/screens/daily.js#DAILY_RUNS.freefall`; never the cartridge: not in FREEFALL's preload
  graph): the REAL stage in mode 'daily' (both looks, THE GL HUD — leg 0's 3 · 2 · 1 + GO on its count; a resume counts on the stage's own dark
  cover). The stage gained (additive — solo + match unchanged): `heldWait` (a held run waits for the daily's START — no count of its own, no hold
  before tick 0), `resumeAt(at)`, `adoptHeld(seed, events)` (a held try rebuilt from the server's log — the refresh / a log that differs),
  `holdNow(room)`, the count capped at 3. THE END CARD (minimal — JAYWALK's daily card in the orange; DAILY B restyles it): the SERVER's floors,
  TRY n OF 3, TRIES LEFT, TODAY'S BEST, the place + ADMITTED after the 3rd, TRY AGAIN, BACK TO THE DAILIES.
- **Tests:** `tests/freefall-daily.test.mjs` (G1 — REPLAY = LIVE with holds over 40 seeds × 4 bots, EXACT RESUME, a lost chunk, the 4th hold) ·
  `tests/freefall-daily-server.test.mjs` (the pure tries, the points, the ticket) · `tests/integration/daily-freefall.test.mjs` (/api, 10) ·
  `tests/integration/e2e-freefall-daily.mjs` (the real phone: START, 6 s hidden, back, finish = the server's replay, TRY AGAIN × 2, the day look).

## THE RULES (the owner's)
- **THE ONE RULE:** the same seed + the same INPUT LOG → the exact same run on any phone and on the server (**REPLAY = LIVE**). Integers
  only; no float, no `Date` / `Math.random` / `performance` in the rules.
- **THE TOWER:** floors are rings of 12 slices round a central pillar — **SAFE · GAP · RED**. `buildFloor(seed, i)` is a pure function of
  (seed, floor index): any floor, in any order, on the phone or the server. Each floor has a seeded **twist** (its rotation offset).
- **THE ANGLE:** the tower angle A is an integer 0 … 4095 (one turn). The ball sits at a fixed angle (`BALL` 0 — the front). The slice
  under the ball = `floor(((BALL − A − twist(floor)) mod 4096) × 12 / 4096)` — the slices are 341 or 342 units wide, every unit in
  exactly one (no edge belongs to two).
- **THE CONTROL:** the tower follows the finger 1 : 1 (the view). The rules get A per tick; **A changes only at logged ticks** (held
  between). **MAX SPIN** = 171 units a tick (≈ 2.5 turns a second): the phone's engine clamps (what did not fit is offered again at the
  next tick — the tower catches up), the judge refuses more (`spin`). **FAIR INPUT:** a move counts at the tick of its EVENT TIME (the
  pointer's `timeStamp` → `logic.js#tickOf`, the nearest tick) — 60 Hz and 120 Hz phones are equal.
- **THE BALL (event-driven, like HIGH RISE):** a run is a sequence of LANDING TICKS. On a landing the slice under the ball AT THAT TICK
  decides: **SAFE** → a bounce (`BOUNCE` ticks, then the next landing on the SAME floor) · **GAP** → a fall to the next floor (`FALL`
  ticks to its landing) · **RED** → OUT (`red`). The bounce and the fall NEVER change with depth — difficulty comes from the layout only.
- **THE BLAZE:** 3 floors fallen in a row without a bounce (the CLEAN count) light it. It stays lit until the ball lands on a solid
  slice: that slice SHATTERS (SAFE or RED alike), the floor counts as passed, the ball keeps falling, the blaze is spent and the clean
  count restarts at 0 (3 more clean floors relight it). A separate **NO-BOUNCE RUN** (gaps + shatters, reset only by a bounce) feeds
  TERMINAL VELOCITY. **THE LANDING RIGHT AFTER A SHATTER IS NEVER AN OUT (F2 — the owner's rule b):** red there = a BOUNCE (the
  event `bounce { red: true }`: the view's red flash + the cracked slice); the clean count resets as for any bounce; only that ONE
  landing is spared — the next landing on red is out (`tuning.js` `shatterSafe`; `run.saves` counts them).
- **MOVING RED (F2 — THE TRENCH only, solo: floors ≥ 201):** up to TWO red slices a floor walk back and forth along their own track,
  one slice every 45 ticks — "THE TOWER", below. A landing reads the slice AT ITS OWN TICK.
- **THE HOLD (F2 — SOLO only, 3 a run; HIGH RISE's) = EXACT RESUME (F3 — the owner):** hiding the page / locking the phone HOLDS the run — a
  logged event the judge replays: the WHOLE state is frozen at the hold's tick and resumed unchanged (the ball's flight + its height, the
  tower's angle, the darkness); nothing the finger does while PAUSED or in the 3 · 2 · 1 counts. A hold never cancels or restarts a
  landing. A match and the daily never hold — "THE HOLD = EXACT RESUME", below. (FIX C — DECIDED, Ben Nov 26: the pause IS allowed in the daily, 3 a run — switched on by the DAILY pass; `MODES.daily.holds` = 0 until then)
- **THE LIGHTS GO OUT = JAYWALK-STYLE PRESSURE (F3 — the owner, Nov 26: the numbers were 6 · 4 s · 2.5 s, a stopped ball had 15 s and
  nobody ever SAW the darkness):** a darkness falls down the shaft — it starts `LEAD` (**3**) floors above the ball, rests a grace
  (**3 s**), then comes one floor every **2 s**. It is never more than LEAD floors above the deepest floor the ball has reached (when the ball reaches floor f
  it moves down to at least f − LEAD, and its pace starts again from there). It only ever moves down. When it reaches the ball's floor
  → OUT (`dark`). A ball that stops moving has LEAD × the pace = **6 s**; a run nobody touches ends at **9.0 s**. It is always in
  sight ("THE DARKNESS — SEEN + HEARD", below). **IT EASES WITH DEPTH (F3B — the owner, Nov 26: he tested F3's darkness and loves it;
  the stall budget follows the layout's difficulty):** floors 0–101 EXACTLY as above (FIX C N15: through floor 101 — the first eased floor is 102; a floor every 2 s: 6 s stopped — whole ticks: the first floor whose pace moves is 102, 121 ticks), a straight
  line over floors 100–160, **a floor every 160 ticks from floor 160 on — 8 s stopped** (THE DEEP + THE TRENCH); the pace is the one
  AT THE BALL's FLOOR when a step is set (`tuning.js#darkPaceAt` — pure, integers; the judge replays it; no new rule-set row).
- **THE AREAS** (by floor, for the views): 0 THE ROOFTOP · 40 THE OFFICES · 80 THE SPEAKEASY · 120 UNDER THE HARBOR · 160 THE DEEP ·
  200 THE BOTTOM · past it (solo) THE TRENCH — the deep's palettes cycled, harder each lap of 40 floors.
- **THE MODES (ENDLESS, Dec 1 — the deep row):** SOLO, MATCH and DAILY are all ENDLESS: a run ends only at its own out. THE BOTTOM (200)
  is a moment you fall THROUGH in every mode. THE CEILING (30:00 of play — `CEILING_TICKS`) is a server-side safety bound no bot ever
  reaches ("THE CEILING", below); a run that did would end as `cap` — its words OFF THE CHARTS, never "TIME'S UP". (THE CLASSIC ROW — every run
  before Dec 1: SOLO endless with a 30:00 cap · MATCH + DAILY = THE FINISH at THE BOTTOM (`made`) or the 3:00 cap (`cap`), whichever first.)
- **THE RANKING:** the floors, then the EARLIER tick that floor was reached, then MORE BLAZES, then a draw (`logic.js#rankCompare` / `standings` — THE TIE-BREAK, F5C; FIX C N15).
- **THE FEATS** (from the replay only): `reachedHarbor` (floor 120 — SPLASHDOWN) · `terminal` (15 floors in a row without a bounce —
  TERMINAL VELOCITY) · `reachedBottom` (floor 200 — ROCK BOTTOM).

## THE NUMBERS (`js/games/freefall/tuning.js` — THE RULE-SET TABLE's `classic` row; set by the sims: "THE SIMS")
| what | value |
| --- | --- |
| the tick | 1/60 s (`TICK_HZ` 60) |
| one turn · the slices · the ball | `TURN` 4096 units · `SLICES` 12 · `BALL` 0 (the front) |
| MAX SPIN | `maxSpin` 171 units a tick (2.5 turns a second) |
| the first landing | `first` 18 — the ball drops in onto floor 0 (the slice under it there is SAFE) |
| A BOUNCE · A FALL | `bounce` **36** ticks (0.6 s) · `fall` **18** ticks (0.3 s) — at every depth |
| THE BLAZE | `blaze` 3 clean floors · `shatterSafe` true (F2: the landing right after a shatter is a bounce, never an out) |
| MOVING RED (F2 — THE TRENCH) | `gen.move` { from 201 · pace 45 ticks a slice (0.75 s) · max 4 slices a track · chance 154 / 256 of a first-lap floor + 51 a lap · two 3 (from the third lap two reds move) } |
| THE HOLD (F2) | `modes.solo.holds` 3 · match 0 · daily 0 for now (the DAILY pass: 3 — DECIDED Nov 26) · a hold's longest 10 min (FIX C — `proof.js#HOLD_MAX_MS`) |
| THE DARKNESS (F3 — JAYWALK-style pressure · F3B — it eases with depth) | `dark` { grace **180** (3 s) · pace **120** (a floor every 2 s) · lead **3** · paceDeep **160** · easeFrom **100** · easeTo **160** } — `darkPaceAt(R, floor)`: 120 to floor 100 · 130 at 115 · 140 at 130 · 150 at 145 · 160 from 160 (a stopped ball: 6 s · 6.5 · 7 · 7.5 · 8 s) |
| THE HUMAN PACE (the fairness proofs) | `human` { react 12 (200 ms) · spin 68 (1 turn a second) } → **reach 408** units in a fall ((18 − 12) × 68) · **hop 3** slices in a bounce |
| the layout's curves (256ths, by floor) | `gaps` 2 a floor at the top → 1 by floor 200 · `wide` (a gap is 2 slices) 100 % to floor 40 → 0 by 200 · `red` 1.5 at floor 10 → 6.5 at 200 · `hug` (a slice beside a gap is red) 22 % at 40 → 94 % at 200 |
| the layout's bounds | `redFrom` 10 · `hugFrom` 40 · `belowUntil` 120 · `windowRamp` 40 · `redMax` 8 · `safeMin` 3 · `gapSlicesMax` 6 · THE TRENCH `lap` { from 200, every 40, red + 0.5, hug + 3 % } |
| the modes | classic: solo { finish null, capTicks 108000 } · match { 200, 10800 } · daily { 200, 10800 } — **deep (ENDLESS): every mode { finish null, capTicks 108000 = THE CEILING }** |
| the feats | `HARBOR_FLOOR` 120 · `BOTTOM_FLOOR` 200 · `TERMINAL_RUN` 15 |
| the log's bounds | `MAX_LOG` 108000 (one entry a tick at most — over EVERY row's modes: THE CEILING) · `SEED_MAX` 64 · `ENTRY_CHARS_MAX` 9 |
| THE TRENCH RAMP (deep only) | `gen.deep` { from 360 · every 40 · far 128 (units a deep lap the gap lies round from the gap above) · farMax 1536 · ring [32, 16] (256ths a lap: red 2 · 3 slices off the gap) · pace 1 (a tick faster a lap) · paceMin 30 } |

## THE TOWER — FAIR BY CONSTRUCTION (`tower-gen.js`)
A floor = `{ twist, gap, red }` (two 12-bit masks; `buildFloor` adds `slices`, the 12 kinds). The gaps + the twist are a function of
(seed, floor) alone; the red is laid ONE SLICE AT A TIME in the seed's order, **and only where every rule below still holds** — a slice
that would break one is simply not laid. `tests/freefall-tower.test.mjs` proves each rule again FROM THE OUTSIDE (its own maths, slice
by slice over 2,000 seeds × 240 floors + 250 seeds down to floor 520, and angle by angle for a subset):
- every floor has ≥ 1 gap and ≥ 3 safe slices; red is never more than 8 of 12; gaps are 1 or 2 slices wide and never touch.
- floors 0–9 have NO red; red sits beside a gap only from floor 40.
- **the early areas** (floors < 120 — THE ROOFTOP, THE OFFICES, THE SPEAKEASY): every slice straight below a gap (the two twists
  counted) is never red — a ball that falls through any point of a gap without a touch lands on SAFE or a GAP.
- **THE FALL WINDOW** (every floor): from ANY point of ANY gap, a human-paced spin (a 200 ms reaction, then ≤ 1 turn a second — 408
  units before the landing) reaches a SAFE or GAP point of the floor below. (A red run's TRAP — its points further than the reach
  from both its ends — never lies under a gap.) **It RAMPS in** (`tower-gen.js#reachAt` — the reviewer's find: no cliff at floor 120):
  the escape a floor may ask for is 0 above floor 120, then grows over 40 floors (102 units at floor 130, 204 at 140) to the full 408
  from floor 160. The landing after a SHATTER (the blaze drops the ball through solid ground) is covered by THE RULES since F2: it is
  never an out.
- **NO ISLAND** (the builder's addition): from every safe slice a gap can be reached by human-paced hops — no stretch of safe slices is
  walled in by red runs too long (> 3 slices) to cross inside one bounce. Nobody is ever left bouncing for the darkness.
- **floor 0:** the slice under the ball at the start (A = 0) is SAFE — a run never starts by falling.
- difficulty ramps by layout only: 2-slice gaps → 1-slice gaps (a 1-slice gap is 0.35 wide where the ball rides, the ball 0.28 — the
  graybox's numbers), fewer gaps, more red, red hugging the gaps; THE TRENCH adds red + hug each lap (it tops out at 8 red, every gap
  hugged, from about its 4th lap).
- **floors 0–200 are F1's, bit for bit** (F2's proof — `tests/freefall-tower.test.mjs`: the digest of 300 towers' twists, gaps + red,
  taken on F1's last commit): a match + the daily never see a change.
- **MOVING RED (F2 — THE TRENCH, floors ≥ 201; `moversInto` · `moverSlice` · `moversAt` · `kindAtTick` · `trackOf`):** a trench floor has
  up to TWO red slices that MOVE — 60 % of the first lap's floors have one, 80 % of the second's, every floor from the third (where two
  move on 55 %). A mover walks back and forth along its own TRACK (2–4 solid slices side by side), one slice every 45 ticks; its slice
  is a PURE FUNCTION of (seed, floor, tick) (`moverSlice(m, tick)` — a mover is ONE integer: its track's first slice | its length << 4
  | its phase << 8; the floor record's `m1` · `m2`, 0 = none). FAIR BY CONSTRUCTION at EVERY stand of every mover (each is checked
  while the floor is built; proved from the outside over 83,200 trench floors — 225,322 stands): a track never holds a slice STRAIGHT
  BELOW A GAP of the floor above (twists counted, angle by angle: a ball through a gap never lands on moving red, at whatever tick it
  falls) · wherever the movers stand the floor has ≥ 3 safe slices, red ≤ 8, THE FALL WINDOW + NO ISLAND hold · a mover only ever
  steps to the slice NEXT to it (the view warns on that slice — red hatching that blinks — for the whole stand) · two tracks never
  share a slice. A track takes AT MOST ONE static red slice (it is un-laid: it is the one that moves now) — the first design let a
  track swallow up to four and made the trench EASIER (the sims said so). The static red OUTSIDE a track is F1's.

## THE ENGINE
`js/games/freefall/` — HIGH RISE's split: `tuning.js` (THE RULE-SET TABLE + the classic row by name) · `tower-gen.js` (the floors) ·
`engine.js` (the pure step) · `logic.js` (the end's words, the seed, `tickOf`, THE AREAS, THE RANKING, the feats) · `replay.js` (the
replay, THE JUDGE, the packed log) · `bot.js` (the sim players). PURE: no DOM, no three.js; integers + `Math.floor` / `Math.imul` only;
the one import outside the folder is `core/rng.js#hashString` (an integer hash).

**EVENT-DRIVEN.** Between two landings only the darkness moves, at ticks the engine knows — `stepTo` jumps from one to the next (a
judge's replay costs one step a landing, not one a tick: a 108,000-entry log is judged in milliseconds).
- `createRun({ seed, mode, rules? })` → the run: tick 0 = GO, the tower at angle 0, the ball dropping in onto floor 0 (its first landing
  at tick 18), the darkness 6 floors above. It RECORDS its rule set and keeps its own INPUT LOG (`run.lt` the ticks · `run.la` the
  angles — `logOf(run)` → `[{ t, a }]`).
- `stepTo(run, tick, ev?)` — every landing and every step of the darkness up to that tick, in order. **At the same tick: THE CAP first**
  (it ends the run where it stands, before anything else that tick), **then the landing, then the darkness** (a ball that falls through
  a gap that tick has left the floor the darkness takes). A tick that is not a whole number moves nothing. **Every move with a tick ≤ T
  must be in before `stepTo(T)`** — a view calls `turn` first, then `stepTo`.
- `turn(run, tick, d, ev?)` → the units really turned (0 = nothing). THE CONTROL: all the turning that counts at ONE tick is clamped to
  ± MAX SPIN (the caller keeps the rest and offers it again); two moves at one tick are ONE entry (their sum); a tick that ends where it
  began leaves no entry (the log = the CHANGES only). `setAngle(run, tick, a, ev?)` = the same by the angle to reach (the shortest way).
- **FAIR INPUT in the engine:** `tick` is the move's EVENT tick and may be EARLIER than the tick the run was already stepped to —
  between two landings the angle decides nothing, so the move counts at its tick exactly. Only a move at / before a landing ALREADY
  DECIDED counts at the first tick after it (and never before a move already logged); `run.mt` = where it counted. The log the engine
  writes is always one the judge accepts (`tests/freefall-engine.test.mjs` "FAIR INPUT" — a 400-session fuzz: live == replay, event for event).
- the state (read-only for a view): `floor` (THE FLOORS PASSED = the floor the ball is on / falling to) · `at` (the tick that floor was
  reached — THE RANKING's tick) · `a` (the tower's angle) · `fl` ('drop' | 'bounce' | 'fall') + `pl` / `nl` (the flight's start + ITS
  LANDING's tick — a view eases the ball between them itself) · `clean` · `blaze` · `nb` / `maxNb` (the no-bounce run + its best) · `dk` /
  `dn` (the darkness's floor + the tick of its next step; `darkGap(run)`) · `sf` (the floor the last shatter dropped the ball to) ·
  `st` ('live' | 'out' | 'made' | 'cap') · `cause` · `end`. `floorNow(run)` / `sliceNow(run)` = the floor + the slice under the ball.
- `resultOf(run)` → `{ rules, floor, tick, end, over, cause ('red' | 'dark' | 'made' | 'cap' | ''), made, bounces, shatters, blazes,
  bestRun, moves, feats: { reachedHarbor, terminal, reachedBottom } }` (+ `holds` when the run was held — F2).
- **`hold(run, T, ev?)` — THE HOLD = EXACT RESUME (F3 — the owner, Nov 26; F2's hold restarted the ball's flight):** a LOGGED event
  `{ k: 'hold', t: T }`. T is a PLAY tick (the time away + the 3 · 2 · 1 never were run time): **everything up to AND AT T happens** (a
  landing due at T lands — on the angle the tower stood at; the darkness's step too), **then the whole state is frozen and resumed
  unchanged**: the flight (`fl` · `pl` · `nl` — its phase + its height), the tower's angle, the darkness (`dk` · `dn`). The ONLY thing a
  hold changes: the next move counts at T + 1 at the earliest (no input counts while the run is held). **A log with its holds taken out
  replays to the SAME run, event for event** — a hold never cancels or restarts a landing, and gives a staller nothing (out at tick
  1140 with three holds or none). → false (refused, nothing logged): no hold left in this mode (`modes.<mode>.holds`: solo 3, match +
  daily 0), the run over — or ended by what was due at T —, a tick the run was already stepped to, a move already counted after T, T at
  / past THE CAP. `logOf(run)` puts the holds in their place (a move at a hold's own tick comes before it). **PROVED**
  (`tests/freefall-engine.test.mjs`): a hold one, two or ten ticks before a red landing STILL ends on red at the same tick; a hold at
  the red landing's own tick is refused; 300 fuzz sessions live == replay == judge and == the same log without its holds. No new
  rule-set row: nothing was ever recorded.
- **THE EVENTS** (`ev`, for the VIEW — each with its tick `t`): `land { floor, slice, kind }` · `bounce { floor, slice }` ·
  `shatter { floor, slice, red }` · `fall { floor, clean }` · `blaze { floor }` · `area { id, floor }` · `dark { floor }` ·
  `out { cause }` · `made` · `cap`. A landing's own events come together, in order: `land` → `bounce` | `out` | (`shatter` →) `fall` →
  `blaze` → `area` → `dark` → `made`. (`fall.floor` / `blaze.floor` / `area.floor` = the floors passed after it.) F2: `bounce.red`
  (true only on the landing right after a shatter that came down on red — saved) · `hold { t }`.

**THE TIMELINE:** the first landing at tick 18; a bounce → the next landing 36 ticks later on the same floor; a gap (or a shatter) → the
next landing 18 ticks later on the next floor. THE FINISH (match + daily) is the tick the 200th floor is passed — the run ends there
(`made`); the ball's last drop onto THE BOTTOM is the view's moment, not a landing of the rules.

**The builder's calls (F1 — the owner may overrule):** the end's words (`logic.js#END_WORDS`: HIT THE RED · THE LIGHTS WENT OUT · MADE
IT TO THE BOTTOM · TIME'S UP) · "the early areas" = floors < 120 · NO ISLAND · floor 0 is safe under the ball · the darkness starts
LEAD floors above (so a staller's 19.0 s = the 4 s grace + 6 floors × 2.5 s) and its pace starts again at a catch-up (a ball that
stops always has the full 15 s; with the pace's clock left alone it would be 12.5–15 s) · at one tick the landing comes before the
darkness, and THE CAP beats the finish · the first landing at tick 18 (the plan names no number) · the engine owns the log · the DAILY
mode = the match's numbers.

## THE JUDGE
`replay.js#judgeRun({ seed, mode, log, rules?, until? })` — ONE function for the phone's check and the server: `{ ok: true, rules, floor,
tick, end, cause, made, bounces, shatters, blazes, bestRun, moves, feats }` | `{ ok: false, why }` (`bestRun` = the best no-bounce run).
`until` (a whole tick ≥ 0) = the run AS IT STANDS at that tick — a match still going; the answer then carries `over`. The floors are the judge's own replay —
there is no field for a claimed one. **`mode` is REQUIRED.** Nothing throws: every hostile input gets its `{ ok: false, why }`.
`log` = `[{ t, a }]`: the tower's angle at the ticks it changed, the ticks rising.

| refused (`why`) | what |
| --- | --- |
| `rules` | a rule set THE TABLE does not hold (never judged as classic) |
| `mode` | missing, or not 'solo' / 'match' / 'daily' (only the MODES' own names: never 'constructor') |
| `seed` | not 1 … 64 printable ASCII characters, no space |
| `log` | not a list (a packed string that is not a canonical log, or longer than the mode's log packs to — `judgePacked`) |
| `too many entries` | more entries than the mode has ticks — named by the length alone, before an entry is read |
| `entry` | an entry that is not `{ t: a whole tick ≥ 0, a: a whole angle 0 … 4095 }` (a −0 is neither: one log, one JSON text) |
| `ticks not rising` | a tick ≤ the one before it |
| `past the cap` | a tick at / after the mode's cap |
| `no change` | an entry that turns nothing (the log holds the CHANGES only) |
| `spin` | a turn of more than MAX SPIN (171 units) in one tick |
| `past the end` | a move after the run was over (an out, the finish, the lights) — found by the replay itself |
| `until` | an `until` that is not a whole tick ≥ 0 |
| `too many holds` (F2) | more holds than the mode has (solo 3 — a match / the daily: any hold) |
| `hold` (F2) | a hold the engine did not take as written (a tick the run already stood at, …); a hold that is not `{ k: 'hold', t: a whole tick ≥ 0 }` = `entry`; before the event before it — or a move at / before a hold's tick — = `ticks not rising` |

The cheap bounds (`logProblem`) only NAME what the engine's own `turn()` never logs: the judge then replays the log through `turn()`
and refuses any entry the engine did not take exactly as written (its tick, its angle).

**THE PACKED LOG** (`packLog` / `packRun` / `unpackLog` — F4's run node): entry after entry, no separator — `[ '.' + the ticks since the
entry before, base 36 ]` (left out when it is 1: a drag logs tick after tick; the first entry counts from tick −1) + `'+'` | `'-'` + the
units turned (base 36, the SHORTEST way). `".c+2r+1k-3.a-z"` = tick 11: +99 · tick 12: +56 · tick 13: −3 · tick 23: −35. CANONICAL —
`packLog(unpackLog(s)) === s`, nothing else unpacks; a string longer than any log packs to is refused unread; the reader is one
hand-written pass (no regex over an unbounded string). A bot's log: ≈ 3.2 characters an entry, 12–17 entries a second — a great bot's
whole match ≈ 5.7 KB (the most seen: 8.4 KB); the hard ceiling of a 3:00 match is 10,800 entries. **A HOLD (F2)** = `!` + the ticks
since the event before (base 36; `!0` = at the tick of the move before it): `".c+2r!0+1!8!1"` = tick 11: +99 · a hold at tick 11 ·
tick 12: +1 · holds at ticks 20 + 21. Still canonical.

**THE SERVER HALF:** `api/_lib/freefall.js` — PURE, NOT a function (the 8 stay 8), **WIRED into `/api/report` since F4A — "THE JUDGE ON THE
SERVER + THE SWITCH", below**, imports the SAME `js/games/freefall`
modules: `judgeRun` · `judgePacked({ seed, mode, log, rules? })` (the rule set + the mode + the seed are named before a character of
the log is read) · `serverRow(v)` (the row a report will read: `{ f, t, w, e, ft? }`). `tests/freefall-server.test.mjs`: honest bot
logs accepted, every refusal by name, the judge == the live engine for 500 bot runs across all modes, 3,000 changed logs.

**FOR F4 (written in F1 — F4A built it: "THE PROOF", below):** an EMPTY log is an honest run (`ok`, floor 0, THE LIGHTS WENT OUT at tick 540 — FIX C N15: the doc said 1140)
— a report must not count it as a play · the judge knows nothing of the SERVER's clock: a perfect log can be computed offline, so the
run node needs JAYWALK's / HIGH RISE's server-timestamped chunks + THE SPEED CHECK (copy HIGH RISE's `proof.js` + the kit's
proof-writer) · the log is far bigger than HIGH RISE's 200 taps (≈ 4–8 KB a run, 30–40 KB at the ceiling): the chunking must plan for
it · a match scored as it stands goes through `judgeRun`'s `until` (`replay()` itself is NOT the hostile-safe door: it takes a log
the bounds already passed) · a run is on the wall clock: hiding the app lets the darkness end it (the owner's call for the solo game +
the daily). **What the judge alone allows (the reviewer's list):** a PERFECT RUN FROM NOTHING — a script that reads the tower (pure of
the seed) and turns at MAX SPIN stands on floor 200 at tick 3600 (1:00), on every seed, in milliseconds; slow motion (ticks are not
tied to wall time); a seed / mode / rule set of the caller's choosing, retried until perfect; any PREFIX of a log is a valid log,
played out with the tower held still. So F4 needs: the server's own seed + mode + rules, single use · both clock bounds per proof chunk
(the end tick × 16.67 ms against the server's time since `t0`) · and it may want plausibility flags from the replay (0 bounces over
200 floors, a move inside 200 ms of every pass).

## THE SIMS
`bot.js`: a bot plays FLIGHT BY FLIGHT, as a person does — on a bounce it picks the gap it can get to (the shortest turn that crosses no
wall of red), waits a moment, then spins at its own top speed with a Gaussian AIMING ERROR (wider for a longer turn); a far gap with red
beside it is taken in two hops; when it can not arrive before the landing a CAREFUL bot stops on the best solid ground on the way. In a
fall it mostly lets the ball land — it only DARES an air-steer to a close gap it saw coming, and gets off red straight below. With THE
BLAZE lit it thinks of the landing after the shatter. They play through the real `turn()` + `stepTo()` (what they log, the judge accepts).

| bot | reaction | top spin | aim σ (+ per unit turned) | careful | looks ahead | dares a gap within |
| --- | --- | --- | --- | --- | --- | --- |
| SLOPPY | 22 ticks (370 ms) | 40 u / tick (0.6 turn / s) | 150 u (+ 10 %) | 50 % | 20 % | — |
| GOOD | 14 (230 ms) | 60 (0.9) | 70 (+ 5 %) | 95 % | 70 % | 350 u |
| GREAT | 9 (150 ms) | 80 (1.2) | 35 (+ 3 %) | 100 % | 95 % | 450 u |
| HUMAN-PACED | 12 (200 ms) | 68 (1 turn / s) | 55 (+ 5 %) | 98 % | never | — |

`node scripts/freefall-sim.mjs [seeds]` — 2,000 seeds a bot, solo + match (≈ 20 s). THE TARGETS (the owner's): SLOPPY ≈ 20–50 floors ·
GOOD 120+ · GREAT on floor 200 in ≈ 2:30, most runs · a normal player never meets the darkness · a staller is caught within ~15–25 s.

**F1's table (2,000 seeds a bot; BOUNCE 36 · FALL 18 · the darkness 4 s / 2.5 s / 6 — BEFORE F2's rules fixes; F2's table: "THE SIMS — F2", below):**

| mode | bot | floor med (p10–p90) | time med (p10–p90) | ≥ 120 | ≥ 200 | to floor 200 med (p10–p90) | red · dark · made · cap | out right after a shatter | the longest stay on a floor | TERMINAL | bounces a floor |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| solo | sloppy | 47 (20–77) | 0:36 (0:14–1:01) | 0.1 % | 0.0 % | — | 100.0 % · 0.0 % · 0.0 % · 0.0 % | 53.3 % | 5.1 s | 0.0 % | 0.77 |
| solo | good | 134 (83–160) | 1:40 (0:59–2:04) | 67.7 % | 0.1 % | 2:46 (2:46–2:46) | 100.0 % · 0.0 % · 0.0 % · 0.0 % | 6.8 % | 2.7 s | 0.4 % | 0.75 |
| solo | great | 247 (168–418) | 3:17 (2:03–5:47) | 98.6 % | 76.2 % | 2:32 (2:23–2:41) | 98.8 % · 0.0 % · 0.0 % · 0.0 % | 3.5 % | 2.1 s | 1.0 % | 0.84 |
| solo | human | 149 (99–182) | 1:56 (1:12–2:28) | 80.3 % | 2.8 % | 2:44 (2:37–2:55) | 100.0 % · 0.0 % · 0.0 % · 0.0 % | 5.3 % | 2.1 s | 0.1 % | 0.81 |
| match | sloppy | 47 (20–77) | 0:36 (0:14–1:01) | 0.1 % | 0.0 % | — | 100.0 % · 0.0 % · 0.0 % · 0.0 % | 53.3 % | 5.1 s | 0.0 % | 0.77 |
| match | good | 134 (83–160) | 1:40 (0:59–2:04) | 67.7 % | 0.1 % | 2:46 (2:46–2:46) | 100.0 % · 0.0 % · 0.1 % · 0.0 % | 6.8 % | 2.7 s | 0.4 % | 0.75 |
| match | great | 200 (168–200) | 2:30 (2:03–2:40) | 98.6 % | 76.2 % | 2:32 (2:23–2:41) | 23.8 % · 0.0 % · 76.2 % · 0.0 % | 1.3 % | 2.1 s | 1.0 % | 0.76 |
| match | human | 149 (99–182) | 1:56 (1:12–2:28) | 80.3 % | 2.8 % | 2:44 (2:37–2:55) | 97.2 % · 0.0 % · 2.8 % · 0.1 % | 5.1 % | 2.1 s | 0.1 % | 0.81 |

(solo great: 24 of its 2,000 runs were still falling at floor 600, where the sim stops them.) THE STALLER (no input): the darkness takes
2,000 of 2,000 runs at 19.0 s. No bot run ends in the dark; the longest any bot stays on one floor is 5.1 s of the 15 s the darkness
needs. TERMINAL VELOCITY is a DARING player's feat: the careful bots almost never get it, the GREAT bot that dares gaps within 900
units earns it in half its runs (and reaches floor 200 in ≈ 2:05). **The sims' find for the owner:** 53 % of the SLOPPY runs end on
the landing RIGHT AFTER A SHATTER (THE BLAZE's own drop — outside every fairness rule: the pass log's OPEN FOR BEN). What changed from the first numbers, and why:
`docs/games/passes/freefall-f1.md` "THE TUNING". `tests/freefall-sim.test.mjs` = the FAST version (200 seeds) asserting the bands — a
future tuning slip goes red there.

### THE SIMS — F3B (THE DARKNESS EASES WITH DEPTH; `docs/games/passes/freefall-f3b.md`)
`node scripts/freefall-sim.mjs 2000` prints **F2's table to the digit** again (the pinned run digests of `tests/freefall-sim.test.mjs`
unmoved: every bot run tick-identical — the darkness never touched one) + a table BY DEPTH: **no bot run is out in the dark from
floor 100 down** (GOOD, GREAT, the human, SLOPPY: 0 of 2,000 each), and no stay on a floor ever uses its whole stall budget — GREAT +
the human ≤ 35 %, GOOD ≤ 45 %, **SLOPPY ≤ 85 %** (its 5.1 s of the 6 on a shallow floor; past floor 100 — 143 of its 2,000 runs get
there, none past 160 — its longest stay is 3.9 s of 6–7). The longest stays from floor 160 down: GOOD + GREAT + the human 2.1 s of
the 8. **A ball that stops is always caught:** lead × the pace at its floor after it got there — 6 s down to floor 100, 8 s from
160 (the unit tests: floors 60 … 262, live == the judge). THE STALLER from the start: 2,000 of 2,000 at 9.0 s, unchanged.

### THE SIMS — F3 (THE HOLD = EXACT RESUME + THE DARKNESS's new numbers; `docs/games/passes/freefall-f3.md`)
`node scripts/freefall-sim.mjs 2000` prints **F2's table to the digit** (below) — twice: after the hold's change (the bots never hold)
and after the darkness's (3 s · 2 s a floor · lead 3): **no bot run is caught by the dark** — GREAT 0.0 %, GOOD 0.0 %, the human
0.0 %, SLOPPY 0.0 % (its longest stay on one floor 5.1 s of the 6 a stopped ball has; the others ≤ 2.7 s) — and every bot run is
tick-identical (the pinned digests of `tests/freefall-sim.test.mjs` unmoved). THE STALLER: 2,000 of 2,000 at **9.0 s** (it was
19.0 s). A player who takes three bounces a floor (126 ticks) is slower than the darkness (120) and is caught in the end; two a
floor (90) stays ahead for ever.

### THE SIMS — F2 (the rules fixes; `docs/games/passes/freefall-f2.md` "THE SIMS PROOF")
**THE PROOF, floors 0–199 did not move:** the tower's floors 0–200 are F1's bit for bit (digest `01feecfdacd61711`), and on a row
WITHOUT the shatter rule every bot run of F1 replays TICK FOR TICK (match · daily · solo down to floor 200 — the digests taken on
F1's last commit, 639f7fca, before any rule changed); MOVING RED touches no run above floor 201. The ONLY thing that moves a run on
floors 0–199 is the shatter rule itself. Pinned: `tests/freefall-tower.test.mjs` + `tests/freefall-sim.test.mjs`.

**F2's table (`node scripts/freefall-sim.mjs 2000`):**

| mode | bot | floor med (p10–p90) | time med (p10–p90) | ≥ 120 | ≥ 200 | to floor 200 med (p10–p90) | red · dark · made · cap | saved by the shatter rule (runs · a run) | the longest stay on a floor | TERMINAL | bounces a floor |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| solo | sloppy | 62 (40–94) | 0:48 (0:30–1:17) | 0.7 % | 0.0 % | — | 100.0 % · 0.0 % · 0.0 % · 0.0 % | 51.6 % · 0.74 | 5.1 s | 0.0 % | 0.80 |
| solo | good | 136 (88–160) | 1:41 (1:03–2:05) | 69.7 % | 0.1 % | 2:46 (2:46–2:46) | 100.0 % · 0.0 % · 0.0 % · 0.0 % | 3.7 % · 0.04 | 2.7 s | 0.4 % | 0.75 |
| solo | great | 245 (168–355) | 3:13 (2:03–4:42) | 98.6 % | 76.2 % | 2:32 (2:23–2:41) | 99.8 % · 0.0 % · 0.0 % · 0.0 % | 1.3 % · 0.01 | 2.1 s | 1.1 % | 0.80 |
| solo | human | 149 (101–183) | 1:57 (1:14–2:29) | 81.1 % | 3.0 % | 2:44 (2:37–2:55) | 100.0 % · 0.0 % · 0.0 % · 0.0 % | 1.9 % · 0.02 | 2.1 s | 0.1 % | 0.81 |
| match | sloppy | 62 (40–94) | 0:48 (0:30–1:17) | 0.7 % | 0.0 % | — | 100.0 % · 0.0 % · 0.0 % · 0.0 % | 51.6 % · 0.74 | 5.1 s | 0.0 % | 0.80 |
| match | good | 136 (88–160) | 1:41 (1:03–2:05) | 69.7 % | 0.1 % | 2:46 (2:46–2:46) | 100.0 % · 0.0 % · 0.1 % · 0.0 % | 3.7 % · 0.04 | 2.7 s | 0.4 % | 0.75 |
| match | great | 200 (168–200) | 2:30 (2:03–2:40) | 98.6 % | 76.2 % | 2:32 (2:23–2:41) | 23.8 % · 0.0 % · 76.2 % · 0.0 % | 0.0 % · 0.00 | 2.1 s | 1.0 % | 0.76 |
| match | human | 149 (101–183) | 1:57 (1:14–2:29) | 81.1 % | 3.0 % | 2:44 (2:37–2:55) | 97.0 % · 0.0 % · 3.0 % · 0.1 % | 1.7 % · 0.02 | 2.1 s | 0.1 % | 0.81 |

THE STALLER: 2,000 of 2,000 at 19.0 s (unchanged). **The shatter rule moved** SLOPPY 47 → 62 floors (it saves 52 % of its runs at
least once) — now OVER the owner's 20–50 band (floors 0–199 were not to be touched: named, not tuned — the pass log's OPEN FOR BEN);
GOOD 134 → 136; GREAT in a match is unchanged to the digit. **THE TRENCH (solo, the GREAT bot):** floor 245 (168–355) — F1 247
(168–418): the deepest tenth 63 floors shallower, the runs still falling at floor 600 down from 1.2 % to 0.15 %. The bots keep off the
slice a mover stands on and — the careful ones — the slice it is stepping to (`bot.js#planFlight`).

## THE TEST PAGE — https://neonspeakeasy.com/freefall-play (F2 — `freefall-play.html` · `js/games/freefall/play.js` + `stage.js` · `css/freefall-play.css`, prefix `ff-`)
The real game's night look + SOLO, on the live site, on a phone: the owner tests on cellular, his brother from a shared link. HIGH
RISE's pattern (`docs/highrise.md` "THE TEST PAGE"): the run loop is `stage.js` — ONE module the page mounts and (F4A) the cartridge
mounts too (its hooks: "THE CARTRIDGE"); `play.js` = the page itself (THE DOOR, its `?…` flags, its best, `createStage(app, { page: true, … })`).
**UNLISTED** (noindex nofollow; no page, no script, no manifest names it), **OPEN** (no gate, no sign-in).
`?seed=` (the same tower every run) · `?look=day|night` (F3: that look for this visit — without it AUTO: the phone's clock, then the
site's sun rule) · `?mode=match|daily` (their finish + cap, NO hold; the page itself is SOLO) · `?floor=N` (THE LOOK
CHECK: the first drag plays N floors at once through the real engine, the run goes on LIVE from floor N — THE OFFICES 40, THE SPEAKEASY
80, UNDER THE HARBOR 120, THE DEEP 160, THE TRENCH's moving red from 201; **F3B: `?floor=38` · `118` · `198` start just above a
BREAKTHROUGH** — add `&mode=match` to 198 for THE FINISH; REPLAY = LIVE holds; never YOUR BEST) · `?fps=1` (the frame
rate + HITCH n: the frames over 33 ms in the run — **F3B: + what landed before the last one**: `(last: pic · snd · band · tier · dom · frame  n ms @floor)`) · `?tier=0|1|2` (pins a quality tier) · `?dpr=` (a cap on the sharpness).
- **NOTHING COUNTS UNTIL GO-LIVE (the owner, Nov 25):** no XP, no streak, no server best, no boards, no cards, no share card. The run
  is the pure engine in the tab: **ZERO server calls, ZERO database writes**; the page's whole module graph (static + lazy) holds
  nothing from `/api`, the profile, progression, the report, share, the cards, Firebase or the store (`tests/freefall-play.test.mjs`).
  Its only requests: its own static files (its modules, the four walls, JAYWALK's skyline, the flame atlas, the sounds), three.js
  from the import map's CDN, the fonts. Its only storage: `ff:play:best` (YOUR BEST — THIS PHONE).
- **THE DOOR (HIGH RISE's — `play.js`, before the stage mounts):** `fetch` + `sendBeacon` to `/api/…` stop before they leave the
  phone (the shared audio engine counts a leave once, site-wide; the skew wrapper may ask `/api/time`). Proven in the browser check:
  the page hidden with its sound on → 0 requests to `/api/`.
- **THE RUN** (`stage.js`): tick 0 = THE START — the FIRST DRAG (after ≤ 0.6 s for the sounds' decode: "THE SOUNDS"); the finger's
  moves before tick 0 are kept and turn the tower from tick 0. **FAIR INPUT:** a move counts at the tick of its own EVENT TIME
  (pointermove's `timeStamp`, every coalesced sample at its own) — 60 Hz and 120 Hz phones are equal. **THE DRAG IS 1 : 1 at F1's
  scale** (the owner's phone check: MAX SPIN unchanged): the ring under the ball moves as far as the finger — 112 px a radian at 390
  wide, a quarter turn = 176 px (the PLAY camera's number: the opening's camera never changes the drag); MAX SPIN's rest is offered
  again tick by tick (≤ 8 ticks owed). A desk: the mouse drags, ← / → spin. The moves BEFORE the landings (`settle`, then `stepTo`).
  **THE WHOLE PAGE is the drag's ground** (the dark bars beside the phone's column too); **a second finger never steals the drag**
  (a press while one is live is ignored); a press within 350 ms of a restart starts nothing (the tail of a double tap on PLAY AGAIN).
  **A LIFT IOS NEVER SENT (SIDEWAYS 7A → THE STEERING HOTFIX, Dec 10):** a touch drag ends at its own pointerup / pointercancel or when the
  glass is EMPTY (a touchend / touchcancel with `e.touches.length === 0`) — never while a finger is down; a lost capture lifts a mouse / pen
  only (7A's "lost capture = a lift" + "every finger new = a ghost" could drop a finger really on the glass). Proof: `tests/integration/e2e-steer-touch.mjs` (WebKit touch).
  **REPLAY = LIVE after every run — in the CONSOLE only** (`[freefall] REPLAY = LIVE ✓ …`: the log through a fresh engine, event by
  event, + `judgeRun`); `window.__ffPlay.ends` keeps the last 50.
- **THE OPENING = the live scene, no menu page** (F3: **title-05**, the owner's pick — "THE OPENING + THE GLINT", below): the rooftop (by
  FREEFALL's own panorama behind — the night's or the day's), the camera high over the tower top (`night.js#POSE.open`), the ball
  resting on floor 0, Grok's lettering + its tagline over it, YOUR BEST at the top, at the foot the thumb-sweep hint + DRAG TO SPIN.
  **The FIRST DRAG starts the run:** the title + the hint fade (0.45 s), the camera sweeps down to the play camera (0.95 s). PLAY AGAIN
  comes back here (a new seed).
- **THE PLAY CAMERA** = F1's graybox camera (a 46° lens, 33° down; `night.js#CAM` — it was pinned equal to the lab's `graybox.js#CAM` until the go-live deleted the lab): the ball's
  floor 34 % down the screen, 4 floors in sight below it — on every size (a wider screen is framed as the phone's column).
- **THE HUD** (DOM over the canvas; written only when it changes — ZERO GARBAGE in the frame): YOUR BEST at the top · **THE BIG
  NUMBER** (Orbitron 900, 78 px at 390; its glow BAKED — `bakedtext.js`, HIGH RISE's: the ten digits drawn with their glow once a
  style, a floor copies 1–3 bitmaps; the gold set is warmed behind the opening) · (F3: F2's small area name under it is GONE — THE
  ARRIVAL BANNERS name an area) · THE ANNOUNCER (one call at a time, a bigger moment never wiped by a smaller: BLAZE! · SMASH! · CLOSE CALL (the saved landing) ·
  NEW BEST (gold)) · THE LIGHTS ARE GOING OUT (from 2 floors off — white on its own dark plate). The HUD ends above the ball's
  highest point on every phone. **THE SHADE** (`.ff-shade`: two static gradients, one opacity each): a dark fall behind the HUD's
  column while a run is on — its words never sit on a floor flying past — and a dark rise behind the opening's foot. A phone held
  SIDEWAYS (a 234 px column) gets a compact layout (`@media (max-height: 480px)`).
- **THE HOLD on the page (SOLO):** `visibilitychange` hidden → the run is stepped to now and HELD at the next free tick
  (`engine.js#hold`): PAUSED · n PAUSES LEFT — **F3B (the owner): under a DARK, BLURRED COVER** (`.ff-hold`: the page's ONE backdrop
  blur, 18 px on 80 % dark, up only while the run is held — the tower can not be read while the clock stands; a browser without the
  blur gets a 95 % dark cover). Back on screen: **3 · 2 · 1** (0.8 s each), then on from the hold's own tick — **EXACTLY
  where it was (F3)**: the ball at the same point of its flight, the tower at the same angle; a drag while PAUSED or in the count turns
  nothing (the first move after GO counts). Three a run; with none left (or `?mode=match`) the run goes on behind the hidden page —
  back from it only its END sounds. A hide before the first drag / on the end screen holds nothing. Hidden AGAIN during the 3 · 2 · 1:
  the count is dropped and runs whole when the page is back (never skipped); a run that goes LIVE behind a hidden page (the start
  waited for the sounds) is held at once.
- **YOUR BEST** (`best.js`, PURE — this phone's, `ff:play:best`): a GOLD TAPE round the rim of your best floor (`night.js#setBest` —
  in sight when you are within nine floors of it) + the line at the top. The fall that passes it = THE CROSSING, once a run: NEW
  BEST in the announcer, JAYWALK's new-best sound, the number turns gold. A first-ever run has no best: no tape, no line.
- **THE FINISH's HOOK (F3B — match + daily: THE BOTTOM is their finish; the page only prepares it — `?mode=match`):** the run ends
  (`made`) at the tick the 200th floor is passed; the VIEW plays the ball's last drop onto the seabed + the moment ("THE BREAKTHROUGHS",
  below). **The run is handed on ONCE, AT THE `made` EVENT** (`stage.js#handOn` — the frame the run ends in, or the `hide()` that
  steps into it: a phone locked during the celebration still hands its run on; the fresh-eyes review):
  `createStage(app, { onFinish(finished, log) })` — `finished` = `{ seed, mode, floor, tick, look, same, judged }` + the input log
  (the server's judge replays it). Only the END CARD waits — `END_HOLD_MADE_MS` (2.6 s; every other end 0.7 s) — and adds the
  page's own two checks to the record (`same` = REPLAY = LIVE, `judged` = the judge's verdict on the log: both `null` until the
  card). **F4's cartridge wires the match / the daily there**; the test page keeps it for the checks (`__ffPlay.state().finished`).
- **THE END SCREEN = JAYWALK's STANDARD** (`endscreen.js` — ONE builder for the page's card today and the cartridge's body in F4): the
  header **FREEFALL · SOLO** (F3 — THE ACCENT = title-05's colours: FREE hot pink #ff4fa8 · FALL electric teal #27e0e6 · the mode a pale
  ice — THE END NEON's shared classes; the card writes the colours itself until FREEFALL has its `metas.js` row) → the CAUSE in teal
  neon (HIT THE RED · THE LIGHTS
  WENT OUT · TIME'S UP; MADE IT TO THE BOTTOM in gold — **never red: red is danger on the tower and nothing else**) → THE FLOOR
  NUMBER huge + white, a hot-pink glow → FLOORS → YOUR BEST · n in gold (NEW BEST · WAS n) → one line (n BOUNCES · n BLAZES ·
  BEST RUN n) → the table's slot (YOUR TABLE — F4) → the foot: **PLAY AGAIN** = one solid glowing bar in FREEFALL's accent (teal,
  dark ink, 62 pt, a rounded rectangle), then **SHARE · SOON** (a placeholder until F4) **| CITY** (→ `/`). The card comes 0.7 s after
  every end (the ball's last moment is seen); the HUD leaves at once. No pink flash (the page builds its own card), no pills.
- **THE LOST CONTEXT** (JAYWALK's lesson): `webglcontextlost` → the scene is REBUILT on the same run (the floors' broken + cracked
  slices adopted from the events — no effect played again) the moment the context is restored, or after 1.5 s; no context to be had:
  the line says so, the run goes on, the rebuild tries again (every 1.5 s × 8, and when the page is back in front).
- **Locally:** `http://localhost:5173/freefall-play` · `node tests/integration/freefall-play.mjs "<chromium>" [outDir] [--look] [--perf]`
  (**134 checks** at 390 × 844 + 375 × 667 · 430 × 932 · 1440 × 900 · 844 × 390 — they pin `look=night`: AUTO would follow the machine's
  clock; `--f3b` = F3B's 26 alone; `--look [--looks=night,day] [--scenes=opening,blaze,areas,banner,best,dark,hold,sizes,roof,breaks,colours,paused]`
  = the review's shots, both looks (`f3b-<look>-<nn>-<name>.png`); `--perf [--one=day-84-1-4]` = the speed test, both looks, + each
  breakthrough playing; `--stutters` = a whole run at 4× CPU, the long frames named, by area). The page's
  hook for the checks: `window.__ffPlay` (`state()` · `auto` = the checks' own hand: 'gap' | 'play' | 'smash' | 'safe' | 'red' ·
  `hide()` / `show()` · `dive(n)` · `ends` · `events()` · `log()` · `lose()` = a context lost on purpose · `setLook(l)` · `state().look` /
  `.banner` / `.info.motes` · F3B: `state().info.breaks` (each breakthrough's stage) / `.info.roof` / `.info.landed` · `.hitchLog` ·
  `.finished` · `.muffles`).

## THE NIGHT LOOK (F2 — `night.js` + `night-fx.js`; three.js 0.160 core only, its READABLE build — the bloom + the particles are ours)
A VIEW: it reads the run + its events; it never writes them; the rules never import it. The owner's mockup
(`Downloads\NEON\freefall\ff-night.png`) + the three prototype renders are the references; the review's shots: `Downloads\NEON\freefall-f2\`.
- **THE SLICES — ONE instanced mesh** (a wedge geometry: its top, its outer wall, its two cut sides; ≤ 144 instances — only the ten
  floors in sight, `BELOW` 9), written every frame into three typed arrays made once (`aI` its angle · its floor's height · how far it
  stands proud · its kind — `aC` its colour + alpha — `aF` a flash · the moving red's WARNING · cracked · a floor just passed flying
  out). The tower's turn is ONE uniform (`uSpin`). The shader: the top at full colour, brighter out at the rim · **THE NEON RIM** — a
  white-hot line along the outer edge + a halo in the slice's colour · a thin dark line along each cut (the slices read apart) ·
  darker walls · **F3: THE AREA PALETTES ARE DEPTH-RELATIVE** ("THE AREA PALETTES", below — F2's gradient on one screen is gone): a
  slice wears its OWN floor's colour + its area's rim colour; under the ball the tower only DIMS · the ball's light pooled on its own
  floor. A floor just passed lets go: its slices drift out + up as they fade (0.22 s). The slabs are 0.2 thick (packed discs, not a
  staircase); the pillar is lit (a soft light down its front, a violet rim), its cap flush with the ball's floor — the dark eye of the
  top ring — going down with the ball's own glide.
- **RED = DANGER, MORE THAN A COLOUR** (hsl 352 — and nothing else red anywhere: the skyline painting's red windows lean to pink in
  the shader): a red slice STANDS PROUD of the floor (`RISE` 0.1), dark hazard CHEVRONS run across it (their edges smoothed by their
  own width on the screen; its walls striped too), its rim is HOT RED — never the safe slices' white line —, it PULSES: readable
  with the colour removed (the greyscale shot). A red that MOVES wears a bright edge; the slice it steps to NEXT blinks red hatching for the whole stand, harder in its last
  0.3 s. The saved landing (rule b): a red flash + the slice CRACKED (dark cracks from its middle).
- **THE BALL**: a white-hot core (the hottest point IS its centre — the rules decide by the centre), **F3: a pink-white rim + a small white
  centre dot in a thin pink ring** (read through its own bloom), a soft halo; 41 pt
  across at 390 wide (36 at 375 — smaller than the graybox's 48: less of it hangs over the neighbour). **THE MARK**: a hot point in
  a thin ring lies on the slice under the ball's centre — through a gap, on the floor below (dimmer): where it comes down reads at a
  glance. It squashes on a landing; a plain fall leaves a faint streak. HIT THE RED: it bursts (sparks); THE LIGHTS WENT OUT: a dead
  grey ball.
- **THE BLAZE = NEON FIRE** (the F2 add-on — the owner, Nov 26): ONE ramp for everything that burns — a WHITE core → YELLOW →
  ORANGE → NEON PINK outer flame (`night-fx.js FIRE_RAMP`); the white-yellow heart is the brightest thing on the screen and reads
  with the colour removed. **GPU flame SPRITES** (Kenney's Particle Pack, CC0 — only the four used: `assets/freefall/fx/blaze.webp`):
  a FIXED pool of 96 flown in their shader — each swells, swirls off its line (a curl of sines by its own seed), turns from flame to
  smoke, cools down the ramp (white only while it is small + new, orange through its middle age, a saturated neon pink for its last
  third); light that COVERS a little of what is behind it (pure added light summed every band to white — the review); shed where the
  ball has just been, so the fall leaves a billowing column that stays under the big number; **the tiers trim only the rate**
  (128 · 84 · 46 a second). + a **ribbon** trail mesh behind the ball in the same ramp · **embers** (gold + neon pink)
  drifting off it — no electric arcs · the ball itself burns on the ramp. **THE SHATTER**: real 3D shards of the slice fly LIT BY THE
  FIRE (gold glints, a pink rim), a burst of flame runs along the floor, the punch is a FIRE SHOCKWAVE ring (white-yellow at its
  inner lip, orange, neon pink outside), a short camera kick. **F3 (the owner): the flame column twice as long + a little wider** (a flame
  lives ≤ 0.82 s — `FLAME_LIFE`; the ribbon 2×): it reaches up behind the big number, which stays readable on top of it (the HUD's
  shade by night, its dark outline by day).
- **THE DARKNESS — SEEN + HEARD (F3: always in sight — it is never more than 3 floors above):** the wall above its line goes out (a
  thin live edge where it stands) + **a dark EDGE creeps down from the TOP of the screen IN STEP with it** (`.ff-dark`; the stage's
  `data-dark` = the floors it is above the ball, written at a step — one transform + one opacity): **3** = a faint edge at the very top
  (a calm run sees no more) · **2** = it has come down over the top of the screen · **1** = it is on the floor above: the edge down to
  above the ball's bounce + the screen's sides closing in round a clear window where the ball is; a soft line of light along the
  edge's foot (violet by night) makes each step read on a dark screen. It NEVER dims the ball or its floor (the slices + the ball
  never read it); the HUD lies on top of it. The warning (THE LIGHTS ARE GOING OUT) from the last floor. **THE RUMBLE** (`sfx.js#rumble`):
  the lights-out sound an octave down through a low-pass, looped softly — its own voice, a bed of the audio engine (leaving stops it
  at once) — swells from 2 floors off; the full lights-out sound only when the darkness catches the ball.
- **THE NIGHT WALLS v2 + THE GLOW EASED (F3 — the add-on, Nov 26):** THE OFFICES, UNDER THE HARBOR + THE DEEP wear walls relit from the
  approved day walls (the same file names); THE DEEP's repeats TWICE round the shaft (the others four times — its vents made a lattice);
  the pink / violet glow from below is EASED (`PANO.glow` 0.4 — it was 0.85 and washed every area into the same purple — and it starts
  deeper): each wall its own place, the floors + red the brightest things.
- **THE ROOFTOP = FREEFALL's OWN PANORAMA, AT FULL RESOLUTION (F3 — the add-on, Nov 26; JAYWALK's skyline is no longer used):**
  `assets/freefall/sky/rooftop-night.webp` · `rooftop-day.webp` (3072 × 1024, a 360° picture) drawn by a layer of its OWN in the main
  scene (`night-fx.js SKY_F` — never the half-res wall pass; mipmaps + anisotropy; it repeats on u; drawn only while the rooftop is on
  screen: the opening + floors 0–39; an opaque-pass mesh — three.js draws transparent meshes after the pillar + the ball), shown
  across 69° of the compass (`PANO.az`): a texel is 1.18 screen pixels on a 390-wide phone at 3× (1.30 at 430) — **the windows read as
  windows**; the city's horizon in the upper quarter of the opening, the buildings below it — ONE horizon height for both looks; it
  rises a little as the ball goes down; **under its foot: THE ROOF BELOW (F3B — its own section, below)**; a red light of the
  painting leans to pink (the guard). `?pano=0.5` turns it half a picture round (its join in the middle: the check shot).
- **THE SHAFT — THE AREAS' WALLS** (by night; by day: "THE DAY LOOK", below): a screen-filling quad whose every pixel's ray meets
  a cylinder round the tower's axis (seen through its near side) and reads the area's painted wall there — seamless, world-anchored
  (it scrolls as the ball goes down). Two walls cross-fade BY DEPTH at the seam between two areas (the next area's wall is seen
  rising from below; the angle's own seam lies on the near side — never seen). THE ROOFTOP has no wall: its panorama (above). **THE GLOW FROM BELOW**: pink at the shaft's foot, violet above it. Drawn into a
  HALF-RES target, then copied up (a wall is soft by nature); the top of the screen is the HUD's (the wall steps back there).
- **TIERS** (the match kit's `createTiers`, automatic): **2** = the device's sharpness (DPR ≤ 3) + THE HALF-RES BLOOM (HIGH RISE's:
  every material's `uBloom` pass on twin materials — a twin is BUILT from its material's pieces + the same uniforms, never cloned) · **1** = DPR ≤ 2, no bloom · **0** = DPR ≤ 1.5, fewer shards + sparks + flames.
  **THE WARM FRAME**: one of everything + one hidden frame behind the opening (F3B: 42 programs — the breakthroughs' pieces too, the
  picture's + the bloom pass's — built before the first drag). The pictures are decoded off the frame (`createImageBitmap`) and
  uploaded at once — **F3B: ALL of the look's, behind the opening ("THE STUTTERS", below)**. The targets are let go while the page is
  hidden.
- **ZERO GARBAGE IN PLAY (HIGH RISE's LAG RULES — `tests/freefall-play.test.mjs`, a static scan of every frame function):** the
  frame's fractions live in ONE typed scratch array, the floors in sight in a ring of records written INTO (`tower-gen.js#floorInto`),
  the effects in pools, the wall's key is four numbers, the HUD's words are built only in the functions a CHANGE calls.
- **MEASURED** (`--perf` — the mini PC, 390 × 844 @3, the bot shattering with the fire on — F3: BOTH LOOKS, by night THE SPEAKEASY, by day
  THE SPEAKEASY + UNDER THE HARBOR with the caustics + the bubbles): **60 fps at every tier at 1× and 4× CPU in both looks** (the
  pass log's table). A desktop GPU's numbers — the tiers are the phone's margin; the
  owner's iPhone: `?fps=1`.

## THE AREA PALETTES — DEPTH-RELATIVE (F3 — `palettes.js`, PURE; the owner, Nov 26: replaces F2's gradient on one screen)
A floor wears the colour of ITS OWN floor — its area's — never of its place on the screen. A palette = `{ a → b, rim, day, dayRim }`: the top
colour walks from a to b down the area's 40 floors, `rim` is its neon rim (+ the halo behind it), `day` the colour of its frosted glass
by day, `dayRim` its rim by day.
| area | by night | rim | **by day (the add-on, Nov 26: CLEARLY COLOURED — 35–55 % saturation on the faces)** | day rim |
| --- | --- | --- | --- | --- |
| THE ROOFTOP | hot pink → magenta | pink-white | soft pink-lavender (cool — never peach) | bright orchid |
| THE OFFICES | electric violet → blue | pale violet | **F3B: a lighter, whiter periwinkle** (`#b4c2f8` — it sat close to the blue glass wall) | brighter blue |
| THE SPEAKEASY | **F3B: BRASS GOLD — warm neon gold** (`#eb9a1c` → `#c97f16`; F3's rose + plum sat close to red) | brighter gold | **F3B: champagne gold `#f0d590`** (the owner's hex) | **brass `#e0a83a`** (the owner's hex) |
| UNDER THE HARBOR | teal → aqua | pale mint | **F3B: PEARL — ice-white glass, a faint aqua tint** (`#d0f5ef`, 15 % saturation: contrast by LIGHTNESS against the teal water; its seams the rim's cyan) | **bright cyan** |
| THE DEEP (+ THE BOTTOM) | dark indigo | glowing ultraviolet | soft indigo / lilac | bright violet |
| THE TRENCH | THE DEEP's, cycled a lap (40 floors): the dark body stays, the rim turns — ultraviolet · electric blue · magenta · mint | | lilac · soft blue · orchid · mint | |
**THE BORDERS:** the last three floors of an area lean to the next one's colour (¼ · ½ · ¾) — and the floors below the border ARE the
next area's: its colour shows under the ball as it comes to it (`night.js#colourOf`).
**THE COLOUR RULE (F3B — tightened; a unit test, `tests/freefall-play.test.mjs`): RED IS THE ONLY RED.** By NIGHT no palette colour lies
within 25° of hue 352 (unchanged). **BY DAY every colour — faces + rims, the trench's laps too — is ≥ 60° of hue from red, and red is
the darkest + the most saturated thing on a day floor** (every day face is lighter than red and far less saturated; no day rim is
darker). **THE ONE NAMED EXCEPTION: THE SPEAKEASY's gold** — the owner's own hexes are 51° (`#f0d590`) + 48° (`#e0a83a`) from red: brass
can not be 60° away and stay brass; it is held ≥ 45° (OPEN FOR BEN names it). The rooftop's day lavender + two rims moved a few degrees
to pass (`#dc8cea` · `#dc6ef4` · the trench's `#d65cee`). A red slice still stands proud, wears its chevrons + its own hot red rim, and
reads with the colour removed on every palette (the review's shots: each area's floor beside a red slice, both looks + greyscale —
`f3b-<look>-50-colour-<area>.png` · `-51-…-greyscale.png`). **ON GOLD FLOORS YOUR BEST's gold tape turns WHITE WITH A DARK EDGE** (both
looks — `palettes.js#GOLD_AREAS`, `night.js#tapeLook`, `TAPE_F uDark`). By day the harbor's caustic ripples stay ON THE WATER: the
slices keep a faint shimmer (0.12 — it was 0.5).

## THE DAY LOOK (F3 — `day-fx.js` + `night.js` / `night-fx.js`: ONE scene, a LOOK)
The owner's targets: `Downloads\NEON\freefall\ff-day.png` (UNDER THE HARBOR by day) + `freefall-mocks-day.jpg`. **ONE scene, both
looks:** every material carries `uDay` and takes its day half from `day-fx.js`; `night.js#setLook('day' | 'night')` turns it AT ONCE —
never a second scene, never a rebuild; the look's own pictures are named once and asked for only when that look is on.
- **THE LOOK SWITCH = the match kit's shared DAY / NIGHT** (`games/kit/look.js`; no switch of its own on the screen): F4's cartridge
  hands the console's GAME LOOK (`o.lookNow` — the host's AUTO · DAY · NIGHT; the stage reads it four times a second, a change turns
  the screen mid-run) · the test page: `?look=day|night` for a check, else **AUTO** — the phone's clock at once (day from 7 to 19),
  then the site's own sun rule (`sunUpNow`: `core/sky.js`, worked out on the phone — nothing asked of a server), again every minute.
  The stage's `data-look` + `data-area` follow the picture (the page's inks). **The same rules in both looks.**
- **THE FLOORS = FROSTED GLASS, CLEARLY COLOURED** (the owner's add-on, Nov 26 — never near-white ice everywhere): a slice's face IS its
  area's pastel (the palette's `day`), white only in the frost toward the rim, the highlights + the cyan-white seams; its rim a
  brighter version of the colour (`dayRim`); the lower floors fade into the area's haze and thin — five clearly different towers. **RED = the same red, the same chevrons + pulse**
  (dark stripes on white ice: very clear with the colour removed). The pillar = **brushed steel** (procedural: a bright band down its
  front, fine upright brushing, a dark teal cap — HIGH RISE's reflection map was not needed). The ball = **PINK (#ff50aa)** with the
  white rim + the centre dot, a soft shadow on its floor; THE MARK is a pink ring on the ice.
- **THE HUD by day:** the big number **PINK #ff3fa8 in a soft dark outline** (baked again in its day ink), YOUR BEST + the page's small
  words in NAVY with a pale halo on a light ground (THE ROOFTOP, UNDER THE HARBOR) and WHITE in a navy outline where the day's wall
  is dark (THE OFFICES' window grid, THE SPEAKEASY, THE DEEP, THE TRENCH — or once the darkness has closed in); no dark fall behind
  the HUD by day. The hold's scrim + the end card stay dark in both looks.
- **THE AREAS by day:** THE ROOFTOP = FREEFALL's own day panorama (above: a bright sky, clouds, the city, the bridge, the lighthouse), under it
  the open air the tower stands in — a pale haze, soft clouds drifting · THE OFFICES = sunlit glass + blinds, held down to a daylight blue, dust in the light · THE SPEAKEASY = brick,
  brass + amber lamps in a warm dusty haze · **UNDER THE HARBOR = ff-day.png**: the water's gradient #7fe3ea → #2bb5c9 → #0b6b8f →
  #063a5c down the screen, **SUN RAYS from the surface** (they stand in the WORLD — the wall's own angle + height — and drift; they die
  with the depth under the surface), **ANIMATED CAUSTICS in the shader** (on the wall + on the slices; `ff-caustics.png` is not used),
  rising **BUBBLES** · THE DEEP (+ THE TRENCH) = deep blue, a sunken wreck's warm lamps on the wall (breathing), drifting particles.
- **THE MOTES** (bubbles · drifting particles · dust): a FIXED pool of 48 quads flown in their shader — a mote's place is a pure
  function of the time, it stands in the world (wrapped round the camera), none in the sector in front of the ball; **the tiers draw
  48 · 32 · 18**; an area's kind fades out, the next in. Tier 0 keeps the caustics on the wall only.
- **THE DARKNESS by day** — the same line, the same timing, another look: **THE STORM CLOUD** over the rooftop (slate, rolling),
  indoors the lights go out, **THE MURK** under the water; the wall + the screen's edges only — never the ball or its floor.
- **BY DAY LIGHT COVERS** (`uCover` — the fire, the ribbon, the halo, the sparks, the shockwave: added light is lost on a bright
  ground). **THE BLAZE is the same fire** (the one ramp), thicker + a shade cooler by day so its orange + neon pink stand against the
  sky and the pale water round the white-yellow heart; the bloom is held at 0.4 (only the ball + the fire give light).
- THE TIERS, THE WARM FRAME, ZERO GARBAGE, THE LOST CONTEXT (rebuilt in the look on screen) are the night look's own — one scene.

## THE ROOF BELOW (F3B — `night.js#roofPlane` · the sky layer `night-fx.js SKY_F` · `breaks.js`; the owner: "the title screen and the first 40 floors are what most people see — they can't be the weak spot")
The building's own roof seen from high above, straight below the tower — Grok's top-down paintings (`assets/freefall/roof/below-night.webp`
· `below-day.webp`: the skylight + the pillar in the middle, the helipad, the AC units, the neon parapet; no red). Under the panorama's
foot — where F3 had a flat colour + the glow from below / the pale open air — there is now the roof, and the city round it.
- **ONE PLANE ALL THE WAY DOWN** (`roofPlane()`, once a frame — its matrix `roofM` + the sky layer's plane uniforms):
  **FAR** (the title screen … floor `ROOF.to` 34): the plane's centre lies on the camera's ray through the tower's top ring — the skylight
  sits straight under the tower ON THE SCREEN — and it leans toward the viewer (`ROOF.tilt` 40°: a flat roof seen from high above).
  **IT RISES TOWARD YOU FLOOR BY FLOOR:** its scale = how much of the painting the screen's width shows — `s0` **0.92** on the title screen
  + floor 0 → `s1` **0.4** by floor 34, by the same share each floor (you SEE yourself falling: first the city blocks in the margins, then
  the neon parapet sweeps out through them, then the deck's own things). Then **it has risen as far as the painting stays sharp** (made at
  1024, shipped at 1536: ≈ 2½ screen pixels a source texel on a 390-wide phone at 3× — **up to floor 34**. Over the LANDING, floors
  36 – 39, the true roof is ≈ 4 pixels a texel: the softest thing in the game by day (night hides it) — the deck's own SMOOTH grain
  + seams carry the close-up; a painting made at 2048 would end it: OPEN FOR BEN in the pass log).
  **LANDING** (floors 34 → `ROOF.land` 38.6): the plane settles into THE TRUE ROOF — level, at the skylight's own height (0.4 over floor
  40), the painting at the skylight's real size (`ROOF_WIDE` 10.15 world units) — and from there on it IS the world's roof, coming up in
  true perspective for the last floor.
- **THE CITY BETWEEN:** past the painting's own edge the city goes on — `roof/city-<look>.webp`, a tile cut from the SAME painting's four
  borders (repeated mirrored: no seam) — running off faster past the roof's far edge (`ROOF.curl`) up to the panorama's foot, where the
  two meet. **NO FOG WASH anywhere on the title screen or floors 0–39:** only a light distance haze far out (from 0.7 painting widths
  past the roof's middle); the night's glow from below + the day's open-air wash + its clouds are covered; the tower's own fade into haze
  is 0.2 of the other areas' on the rooftop (`FOG_K`).
- **THE 3D SKYLIGHT RIDES ON IT — SHARP AT EVERY DISTANCE:** the skylight's deck, frame + glass (real geometry — "THE BREAKTHROUGHS") are
  drawn through the same plane's matrix from the title screen on: a small glowing skylight far below at first, the very pane the ball
  breaks at the end. The deck (the painting again, at the same place + scale) brings ITS OWN DETAIL in as it comes close (the roofing's
  fine grain, a mottle, the seams between its sheets — procedural, sharp at any distance) and, by night, the neon tubes' light.
- **THE ROOF IS SHUT until the skylight breaks:** no floor from 40 down is drawn and the pillar ends where it goes into the roof; the
  offices' wall is not seen under the seam (`uOpen`). When it breaks the roof below fades (0.2 s) and the room shows.
- The numbers: `night.js#ROOF` (+ `ROOF_WIDE` · `ROOF_Y` · `FOG_K`). The skylight's place in the painting (`cx` 0.505 · `cy` 0.472 ·
  its frame's half size 0.130) is MEASURED by the build script in both paintings (`ROOF_SKY` — a unit test holds the two alike).

## THE BREAKTHROUGHS (F3B — `breaks.js` + `break-fx.js`; the owner's three: the skylight · the splashdown · THE BOTTOM — the chandelier at floor 80 is SKIPPED)
**A VIEW ONLY: the rules never change, the clock never stops, there is no slow motion.** Each phone plays its own as it reaches the floor.
The engine's `area` event carries the tick the ball LEAVES the floor above; a breakthrough's moment is due a fixed number of ticks later
on the run's own clock (the glass + the water 8 ticks on — `HIT_TICKS` —, the seabed a whole fall on) and is played ONCE when the clock
gets there. An event older than 1.5 s (a batch back from a hidden page), a `?floor=` start past it, a scene built again: it just
happened — nothing is played. The pieces are REAL 3D in the ONE scene, each drawn only while its floor is near; both looks.
- **A PANE THAT BREAKS = ONE instanced mesh of TRIANGLES** (`breaks.js#fractureGeo`): the 60 pieces it breaks into are laid out ONCE round
  the ball's own point of impact (the ball never turns: the point is always the same) — 12 rays, 3 rings, the pane's four corners among
  the rays (it is covered exactly). At rest they ARE the pane (one draw call). **THE CRACKS ARE DRAWN IN CODE along the very lines it
  breaks on** (a piece's own edges — its barycentric coordinates), racing out from the impact at 11 world units a second; then each piece
  lets go as the front reaches it and flies in the shader (its throw, its tumble, gravity — nothing is stepped on the CPU).
- **THE SKYLIGHT (floor 40 — the rooftop → the offices):** the roof's OWN skylight, on the roof's plane ("THE ROOF BELOW"): by night the
  lit room glowing warm through 6 × 6 frosted panes, by day blue glass mirroring the sky; a frame + glazing bars (instanced boxes).
  **The ball hits it:** a white burst at the impact, the cracks race out, the pane FRACTURES into real glass shards — the panorama
  mirrored in them (read soft), bright fresnel edges, a glint as they turn to the light — tumbling down with you; the glazing bars come
  down in pieces; a white flash on the floors' rims, a camera kick; **the office lights come on below, floor by floor**, each with a
  flicker (the wall shader: `uLitT`). **NIGHT: the frame is outlined in eight NEON TUBES** (cyan · magenta · violet) whose light lies on
  the deck; **the hit SHORTS them** — a shower of sparks (white-blue + orange) from all round the frame, the tubes flickering out one
  after the other round it; the shards catch the pink / violet neon. Sound: `skylight.mp3` at the hit.
- **THE SPLASHDOWN (floor 120 — the speakeasy → under the harbor):** the last speakeasy floors stand over **a real WATER PLANE** across the shaft — **its SURFACE is F5A's ("THE WATER", below:
  worked out in its shader — the speakeasy's lights as long broken streaks by night, turquoise + thin lines + foam by day; F3B's
  normal-mapped mirror of the wall + the tower's rings is gone).** **The ball plunges in:** a crown of drops (lit from above by night), spray + a ring of mist (sprites), **a ring wave** running
  out from the impact (in the water's own shader), a burst of bubbles; **THE WATERLINE** — a wavy line in screen space with a bright
  meniscus — sweeps up the screen in 0.5 s (the camera dips under): below it the plane is gone and the world under the surface shows;
  **the mix goes muffled** for 1.5 s (`sfx.js#muffle`: a low-pass after the limiter); **then the light shafts fade in** (by day the sun
  rays; by night soft teal + pink shafts of the speakeasy's neon falling through the surface). **NIGHT:** under the surface glowing
  **CYAN PLANKTON** swirl in the ball's wake for 3 s (no sparks); by day a trail of small bubbles. Sound: `splashdown.mp3` at the plunge.
- **THE BOTTOM (floor 200):** **a real seabed** (Ground 055 S: the sand's colour + normal map, lit from above; the tower's rim glow in
  a pool round its foot, the ball's own light; by day the water's caustics; nine boulders) rises into view from floor 195. **The
  impact:** a SHOCKWAVE RING of lifted sand + light runs out from under the ball, a dust cloud rolls out (sand-coloured, it covers;
  every cloud fades out ROUND — a sprite never shows its square), a camera kick, **the GOLD band "YOU HIT THE BOTTOM"** (the
  arrival's band, gold, with the impact — the wait is the FRAME's, `bedDue`: a ball that falls straight on through floor 200 still
  gets THE BOTTOM's band first, THE TRENCH's after it). **NIGHT:** glowing sediment drifts up out of the ring of light.
  **SOLO — THE TRENCH's MOUTH (the fresh-eyes review; a fairness rule of the VIEW):** the tower goes on down, so **the floor under
  the ball must be in sight before, on and after floor 200** — a whole bed hid floor 201 (the reviewer's probe: half of those blind
  landings ended on red, against 0 – 3 % with sight). The bed is therefore OPEN round the tower's foot and along **the cleft that
  runs from it toward the viewer** — everything the camera sees the lower floors through (`SEABED.mouth` 1.14 a side; the shaders'
  `mouth()`: a ragged edge, the sand darkening into it, the trench's light glowing up along its lip) — the seabed reads as a shelf
  of sand with a trench the tower stands in. The dust of the impact + the crack rises off the SHELVES beside + behind it (`shelf()`),
  never over the floors below; no rock lies in the mouth. The ball lands on floor 200 as on any floor (the rules'); when it leaves
  it **the seabed CRACKS OPEN** (the same pane-that-breaks: 60 pieces of sand-topped rock, each keeping its own bite of the mouth,
  the trench's light glowing up through the cracks) and the run falls on into THE TRENCH — endless, as before.
  **MATCH + DAILY: THE BOTTOM is their finish (MADE IT):** no floor 200 is drawn — the bed IS the floor and it is WHOLE (no mouth;
  five more rocks in front of the ball) —, the tower's core ends as a STUMP in the sand beside the ball (`STUMP` 0.36), the camera
  eases to THE FINISH's own pose (`POSE.finish`: the ball lower on the screen, the bed + what bursts over it in the picture's
  middle), the ball's last drop onto the bed is the view's own (the run is over: `night.js` carries its clock on), the same impact;
  **by night a FIREWORK-STYLE burst (by day THE DAY CELEBRATION — F5A, below: bubbles + sun rays)** of gold + cyan glowing stars (three, 0.3 s apart, ROUND THE BALL — each a ball of stars about
  1 across with a glint at its heart) + `fireworks.mp3` softly, 0.9 s after `bottom.mp3` (reduced motion: neither); the run is
  handed on at the `made` event, the end card waits 2.6 s (THE FINISH's HOOK, above). Sound: `bottom.mp3` at the hit — in solo too now.
- **THE SPRITES = a FIXED pool of 176 GPU particles** (`BURSTS`; Kenney's Particle Pack: soft clouds · a soft dot · a ring · specks · a
  glint · a burst — `fx/burst.webp`), flown in their shader; **the tiers shed a SHARE of each burst** (0.45 · 0.7 · 1 — never none:
  the look's shape stays; reduced motion: a few). The sparks ride the scene's own streak pool (192). A cloud COVERS (dust is darker
  than the water behind it); light is added — and by day covers (`uCover`), as the fire does.
- **ZERO GARBAGE** (the static scan covers `roofPlane`, `breaks.js#update` + every moment's emitter): typed arrays written into.
  **THE WARM FRAME** draws every piece once in the picture AND the bloom pass (no program is built at floor 30). A ghost passing a
  breakthrough (F4: the match's rivals) = a small echo only — not built here (there are no ghosts yet).

## F5A — THE LOOK POLISH (Nov 27 — the water · the finish · the day celebration · the roof grain · the share card's picture · THE MARK · THE BILLBOARD; `docs/games/passes/freefall-f5a.md`)
LOOK ONLY: no rule, no proof, no score changed. FREEFALL stays HIDDEN; the counting SWITCH stays OFF.

### THE WATER (the surface above THE SPLASHDOWN — `break-fx.js WATER_F`; the owner's targets `Downloads\NEON\freefall\ff-water-target-night.png` · `-day.png`, floor 119)
The owner: night "needs a lot of work", day "a little off"; under the water = good (untouched). F3B's surface — Water 001's normal map in
two layers, mirroring the wall + the tower's rings — read as crinkled foil / an oil slick, and the gold floors mirrored in dark water were
a BROWN blob. **The surface is now worked out in its shader; the normal map is gone** (the asset, its build job + its credit removed).
- **THE SWELL** (`swell()`): four long, slow waves on a warped ground → their slopes; flatter with distance. Large, smooth, slow.
- **NIGHT:** deep TEAL-NAVY lifting toward the far edge (the swell's own soft light + a slow mottle). **THE STREAKS:** where the mirrored
  ray (off the surface at rest) meets the shaft's wall, the wall's painting is read soft down the whole COLUMN over that point (two rows,
  ONE softness on every phone — mip 5: the bias takes the screen's own step back out); a lamp + a neon strip are each a soft bell, the
  bell's 4th power is its heart = a thin streak; **two clean inks** — a warm column = a lamp's pale amber, a cool one = neon leaning to
  violet. Whole at the wall's foot, broken into dashes by the swell, fading with the distance from the wall — long BROKEN VERTICAL
  STREAKS. **The tower's floors are NEVER mirrored**; the ball alone: a soft pink streak. Small pink / cyan glints (short dashes that
  come + go), glowing cyan PLANKTON specks (round on the screen), LINEAR light capped at 0.62: never a white blotch.
- **DAY:** bright TURQUOISE to the near edge, paler toward the far edge (a soft lift — no clipped rim); few, moving ripple LINES (the
  zero lines of a slow field as soft strokes two or three pixels wide, broken into arcs that come + go — thinner + fewer than the
  target's contour map; the review: hairline closed loops read as scratches on glass); sun sparkles near the far edge; a soft FOAM line
  at the wall + round the pillar; the ball's soft PINK glow + a pale pink streak of light.
- The surface is OPAQUE (at 0.97 the floors below showed through as ghost rings). The plunge (the ring wave, THE WATERLINE, the
  meniscus) is F3B's; the day crown's spray is a touch aqua + born clear of the surface.
- If a phone needs it cheaper: the streaks' two texture reads are the only pictures it touches (the wall's own, mip 5).

### THE FINISH + THE DAY CELEBRATION (THE BOTTOM, floor 200 — `break-fx.js SAND · ROCK_F · RSHADOW_F · RAYS_F`, `breaks.js`)
- **THE SAND READS AS SAND:** its own warm colour kept (it was washed to one grey-teal by day, one flat violet by night), SOFT LIGHT across
  it (low dunes — a slow swell of light + shade), a fine grain + round grains of light near the ball and the tower's foot, the caustics by
  day; **the bed thins out toward the shaft's far wall** (`farFade` — what is behind it shows through: it ended in a ruler-straight line;
  the rocks stand inside it). The shockwave's ring is no clipped white band — and **a FINISH's
  ring is GOLD** (the bed is whole: `uHole` 0 — the gold band's own colour, the share card's gold ring).
- **THE ROCKS READ AS ROCKS:** a finer ball (`IcosahedronGeometry(1, 3)`) pushed about by a SLOW noise of its direction — broad shoulders +
  hollows (it was a coarse ball with every corner knocked its own way: a spiky lump) —, its normals the pushed surface's own; mottled
  stone, sand lying on its top, darker where it sits in the bed, a soft edge light; **each on its own soft SHADOW** (the rocks' instances
  on a flat card, thrown a little away from the light).
- **THE DUST IS SOFT:** many thin veils in the sand's own lit colour — a sprite with a cover UNDER 0 is a SOFT CLOUD: it keeps its own
  thin cover in both looks, and a veil's light = its colour × its cover, so piled up they come to the dust's colour, never to white.
  **A puff's depth is its NEAR side's** (`BURST_V`: a card at its middle's depth was cut off along a straight line wherever the ground
  under it ran in front — the dust clouds' flat edges, the fireworks' half-discs). **The ball's halo fades out softly over the sand**
  (`LIGHT_F uOnBed` — a finish only: the sand sliced it flat). The fireworks' stars are small hot points (they were flat cream discs).
- **THE DAY CELEBRATION** (a finish by day — the night keeps its fireworks): three shimmering bursts of BUBBLES (bright rings thrown
  out round a point, then rising, glints of sun among them — `breaks.js#bubbles`, the same three places + beat as the fireworks) + **SUN
  RAYS from above** (`RAYS_F`: one upright card behind the ball turned to the camera in its vertex shader — many thin moving shafts on a
  faint veil, pure added light, in with the first burst, gone 3.4 s later) + **the same soft `fireworks.mp3`** (the cue plays in BOTH
  looks now — `stage.js`; reduced motion: neither). GPU sprites: the pool stays 176, the tiers shed a share.

### THE ROOF GRAIN (floors 36 – 39 — `night-fx.js SKY_F` · `break-fx.js DECK_F`; `assets/freefall/roof/grain.webp`)
The roof painting was made at 1024 + enlarged: ≈ 4 screen pixels a texel over the landing — soft by day. A fine concrete-grain DETAIL
tile (256², 30 KB, **MADE IN CODE** by `scripts/build-freefall-assets.py --only=grain`: band-limited noise built in the frequency domain —
it tiles exactly —, a fine grain + a mottle + a few pits, mean 0.5; no source, no credit) is laid over the roof as it comes close
(`uGrain` — the deck's own measure: the plane's scale 0.3 → 0.8; nothing on the title screen or the first floors): two readings of it (a
fine one + a coarser one turned, half each — no tile shows; the fine one alone did not survive a phone's scale) as light + shade about the painting's own colour; its mipmaps let it go with distance.
ONE reading for the roof below + the deck round the skylight (no edge where the deck ends). Both looks (by night at under half strength).

### THE SHARE CARD's HERO FRAME TELLS THE STORY (`shot.js` · `night.js#shot` · `stage.js#takeShot` + `runBefore`)
The owner's real SHARE read as noise (the frame was the one drawn AFTER the crash: no ball, a white hit-flash slice, random spark
streaks). **The frame is now STAGED:** a beat after the end the stage plays the run again from its own log to `SHOT_BEFORE` ticks (9 =
150 ms) before its last tick, the tower at the angle the run ENDED on, and the scene draws that moment ONCE MORE for the card alone —
the camera a step back (`SHOT_ZOOM` 1.32: 2 – 3 floors of context), the BALL alive + in the air, just above the RED slice it is about to
land on, that slice glowing red-hot under THE MARK's own light (`SHOT_GLOW` — a white flash would whiten the slice), no hit flash, no
punch light, no sparks — copies it off the canvas, puts every eased number back and draws the screen's own frame again **in the same
animation frame: the staged picture is never shown.** Once a run, after its end — never in play. **THE LIGHTS WENT OUT** = the ball still
lit, the card's dark edge closing down from the top to just above it (a soft violet line of light along its foot — `share.js DARK`) +
the sides (the review: to within half a ball of the ball — a lit room said nothing at 360 px). **YOU HIT THE BOTTOM** = the impact itself
(`SHOT_AT.made` 355 ms: the ball on the seabed, its GOLD ring tight round it), the dust + the last floor's red shards left out of that
one picture (red is the death colour — never the subject of the WIN card), the bloom kept LOW (`SHOT_BLOOM.made` 0.3) and the night gold frame no longer lifted (it was a white blob).
Match cards the same. The run can't be played again (a log that does not end where the run did) → the run's own last frame, staged alike.

### THE MARK = B · THROUGH THE FLOOR (`js/core/marks.js` · the tile `js/ui/game-art.js`)
The owner's pick: the white-hot ball ablaze — a pink outer flame, an orange inner flame with a thin yellow-white core — dropping through
the gap in a violet floor; the owner's sketch drawn ~15 % bigger in its box (the floor keeps the box's width, its gap the ball's), `w` 6,
ONE tube with a width of its own (the thin core flame: `w` on the tube — `ui/mark-svg.js`). It replaces the stand-in in the game list;
FREEFALL has its TILE (the mark lit in the night shaft). **THE BOOT BUDGET WAS NOT RAISED** (a JAYWALK test pins it at 6500 KB; the boot
stood 836 B under its line — the mark + the tile were slimmed to fit). THE CITY's sign for FREEFALL = the city chat's, at go-live (a
city sign reads a mark's tubes at ONE width: the thin core flame needs the tube's own `w` there too).

### THE BILLBOARD = A · THE LOGO (`billboard.js` · `scripts/build-freefall-billboard.mjs` → `assets/city/freefall/billboard.webp`; NOT installed in the city)
HIGH RISE's B1 formula, 848 : 448: title-05's lettering big on the LEFT over the NIGHT rooftop city (FREEFALL's own panorama — the bridge
+ the skyline), THE BURNING TOWER on the right fading into the city (a STAGED frame of the finished game: the seed `poster1`, the bot
dropping through the gaps until THE BLAZE is lit on the rooftop — cut out as a soft oval round the tower's own column: it melts into the
city, never a pasted screenshot on a bounded roof), a dark FOOT BAND (a quarter of the height)
with a pink neon line along its top + OPEN NOW in big white heavy letters (Bowlby One's path data — HIGH RISE's own
`billboard-glyphs.js`, handed to the painter by the builder: no font load, nothing fetched). The painter is pure canvas, imports nothing,
is in no game's graph. **Build:** `node scripts/build-freefall-billboard.mjs "<chromium>"` (serve.mjs — `E2E_BASE`). **THE READABILITY
PROOF** (`tests/integration/freefall-billboard.mjs` — in the city at 390 × 844, local only: the roof board's JAYWALK OPEN NOW face
forced, its picture's request answered with FREEFALL's in the test): the lettering 15.5 pt vs JAYWALK's word 9.0 pt · OPEN NOW 6.1 pt vs
NOW OPEN 3.7 pt. **The CITY chat installs it at go-live.**

### THE DAY OFFICES FOG (the add-on, Nov 26 — `night.js AREA_DAY · FOG_START`; the slices' + the pillar's haze)
The owner's iPhone + F3B's shots: by DAY in THE OFFICES the floors washed into pale blue from about the 3rd floor under the ball (~40 % down
the screen) — the day speakeasy + harbor fade from 60 – 70 %, the night offices are fine. Every area's haze ran from the ball's own floor
(7 floors deep); a DARK haze only shows 4 – 5 floors down, but the offices' was the floors' own pale periwinkle on a pale blue wall — it
showed at once. **The day offices' haze is a DEEPER blue and STARTS further down** (`FOG_START` 0.36 of its 7 floors — THE OFFICES alone;
every other area 0: unchanged): its floors keep their colour + contrast as far down the screen as the other areas'. The check:
`?look=day&floor=48` beside `&floor=90` + `&floor=130` at 390 × 844 @3 (`lookog-beside-48-90-130.png` — the fade begins at the same
height in all three; the runner's scene `dayfog`).

### THE PAUSE IN DAILIES (the owner, Nov 26 — a DECISION, nothing built here)
A pause is ALLOWED in the daily in FREEFALL, JAYWALK + HIGH RISE, with the full safeguards (exact resume, the dark cover, no input while
held or in the 3 · 2 · 1, the 2 s server stamp, 3 a run); never in multiplayer. It REPLACES "a daily try never HOLDS" (the daily itself
is built later — the dailies chat).

## F5B — THE FIXES + THE WATER SWAP + THE SHARED END SCREENS (Nov 27 — `docs/games/passes/freefall-f5b.md`; the owner's decisions: `docs/games/plan.md` "FREEFALL — F5B")
FREEFALL stays HIDDEN; THE SWITCH stays OFF. No rules-file change.

### SHARE = THE PICTURE ONLY (`card.js` · `send.js` · `share.js` · `final.js#shareNow` · `stage.js#warmPic`)
The owner's iPhone: SHARE gave Messages a TEXT line ("I fell 10 floors in FREEFALL") + a link card, NO picture. **The cause:** the TEST
PAGE's SHARE handed the sheet `{ title, text, url }` (it never had a picture), and the cartridge's uploaded the card AT THE TAP (a network
wait — iOS drops the tap's permission). **Now, on both:** the run's card (`card.js` — the drawing, split out of `share.js`; the test page
loads it LAZILY at its end card, with `send.js`) is DRAWN + ENCODED when the end screen appears (`prepPicture(…).warm()` — the PNG file kept,
the canvas freed), and the tap calls `navigator.share(payloadOf(file))` **in its own turn** — the payload is EXACTLY `{ files: [png] }`:
no text, no title, no url, ever; nothing uploaded (`api/_lib/share-card.js` still knows `freefall` — unused). Files can't be shared (a
desktop) or the sheet refused → THE PICTURE IS SHOWN to save (press and hold) — never a text fallback. The cartridge's footer calls the
module the end screen already loaded DIRECTLY (`final.js#shareNow` — no import promise between the tap and the sheet). Proven:
`tests/freefall-share.test.mjs` (the real `send.js` against a stub sheet: one `image/png`, keys `files`, called synchronously) + the browser
half (`freefall-share.mjs` — the cartridge's + the test page's SHARE, 1080 × 1350, 0 calls to /api).

### THE BLIND FLOORS (`tuning.js` classic `gen.blind: [40, 120]` · `tower-gen.js#redOf`)
The floors the skylight (40) + the water (120) hide until their breakthrough carry NO red — the first landing under them is made blind. A
layout rule of the row (nothing counted yet — no new row); the judge, the replay + the sims read the same function. Proven on 2,400 towers;
every other floor 0 … 320 is the plain row's bit for bit; F1's digests hold on the row without the rule.

### THE SMALL FIXES
- **ONE wording for the floor-200 ending: YOU HIT THE BOTTOM** (`logic.js#END_WORDS.made` — the end screen, the share card, the podium, the
  band). **"0 BLAZES" never shows** (the test page's stats line + the share card: the area takes its line).
- **THE MARK:** the violet floor at the ball's middle (`M4 75 H29 M71 75 H96` — the caps clear of the ball), the whole mark re-centred (+9),
  the tile re-centred; the boot's 83 bytes kept.
- **THE GOLD CARD** (YOU HIT THE BOTTOM — a hazy white blur at 360 px): the staged picture's ring is a thin crisp gold line tight round the
  ball (`breaks.js#crisp` — the picture alone, `uCrisp`), the ball's halo at `SHOT_HALO` 0.35, `SHOT_BLOOM.made` 0.12.
- **NO STUMP** (`night.js#STUMP` 0): the core's stump stood behind the ball, its foot hidden — it read as a block floating over the ball.
- **THE CROWN** (`breaks.js#CROWN`): six puffs spread round the ring in the water's own aqua / cyan — no near-white flash.
- **THE SMUDGE:** the match HUD's EMPTY names row kept its dark radial ground (a fuzzy spot near the top in every area, over the bands too)
  → `.ff-count-names:empty { display: none }`.
- **THE DEEP's DAY LAMPS** (`day-fx.js#wallDay`): a lamp sat up to 0.25 from its grid cell's edge and was drawn in its own cell only —
  sliced at the border (the "tan slab with a hard slanted edge" at the finish) → each pixel sums the 4 nearest cells' lamps.
- **THE BANNERS:** every area's band already shares UNDER THE HARBOR's box, class + 1.6 s — `freefall-play.mjs` proves it (40 · 80 · 120
  · 160 · the trench + its laps).
- **THE WATER HITCHES** (`freefall-play.mjs --water`): the splashdown has no frame over 33 ms (worst 16.9 – 17.8 ms, both looks, 1× + 4×
  CPU). Standing on the water, the darkness's first step was a 67 ms frame (`dom`): `.ff-dark` + its veil rest at 0.001 (kept painted).

### THE WATER SWAP (the owner, Nov 27)
- NIGHT ABOVE kept · DAY UNDER kept.
- **NIGHT UNDER = DAY UNDER's look in night colours:** UNDER THE HARBOR is "under the water" by night too (`AREA_NIGHT`'s `1` + its motes):
  the wall shader's night half takes the day's recipe — the water's gradient down the screen in a dark teal, the caustics' swirling light
  lines in cyan over a slower violet net, faint shafts from the surface; the painting a ghost under it; the slices' faint caustic shimmer in
  cyan; the rising BUBBLES glow cyan (`MOTE_NIGHT`); the plankton kept.
- **DAY ABOVE = a deeper OCEAN BLUE, reflections done NIGHT's way** (`break-fx.js WATER_F`): the day painting's brick as soft broken warm
  columns + its lamps' pale amber hearts (the same column read, mip 5), sun glints that blink, small white foam crests on the swell's tops
  (no whitecaps), quieter ripple lines, the ball's pink glow smaller, the foam edge round the pillar + the wall kept; capped at 0.86.

### THE END SCREENS — THE FINAL SHAPE (`js/ui/end-board.js` — shared, opt-in · `final.js` · `css/freefall-play.css`)
- **THE END-SCREEN BOARD** = the console's ONE shared leaderboard block (docs/cartridge.md "THE END-SCREEN BOARD"): a cartridge's
  `END_BOARD = { b, word, avg }` opts in — FREEFALL's `{ b: 'freefall-solo', word: 'FLOORS', avg: true }` is the only one.
- **SOLO:** the logo · SOLO · the cause · the number + FLOORS · YOUR BEST n · AVG n (a NEW BEST: the AVG on its own line) · THE WORLD's TOP 3
  (a FRIENDS tick → YOUR TABLE; no friends yet → "NO FRIENDS YET") · "YOU · 12TH · 88 FLOORS" when not in the top 3 · PLAY AGAIN · HOME | SHARE.
- **MATCH:** the logo · MATCH · the cause · the number + FLOORS · YOUR BEST · AVG · THIS MATCH's TOP 3 (no per-player cause line) · "YOU · 5TH
  · 49 FLOORS" from 4th down · REMATCH · ROOM | SHARE. The WINNER line goes (the top 3 say who); a call's result stays (small).
- **Gone:** the WOULD COUNT line (the server's answer stays on the body's `data-would` for the checks), the stats line + YOUR TABLE in the
  cartridge (the board's FRIENDS tick is YOUR TABLE now), the personal-best plaques (the XP line stays). **Nothing scrolls** at 375 × 667 ·
  390 × 844 · 430 × 932: on a short screen the logo (180 pt), the cause + the number come down a size.

## F5C — F5B's LEFTOVERS + THE MATCH PIECES + HOW TO PLAY + THE MIX + CREDITS (Nov 27 — `docs/games/passes/freefall-f5c.md`; the owner's decisions: `docs/games/plan.md` "FREEFALL — F5C")
FREEFALL stays HIDDEN; THE SWITCH stays OFF. No rules-file change.
- **THE LOGO ALWAYS PAINTS** (`endscreen.js#warmLogo`): the lettering is fetched + decoded during play (the same srcset + sizes); the end
  screen's image decodes `sync`. Before: asked for at the end screen, decoded async — its empty box was caught. 180 pt on a short screen.
- **YOUR BEST n · AVG n** (`endscreen.js#bestWords` · `avgWords` — the AVG always shows, a dash when unknown / under 5 runs) · a NEW BEST
  = "NEW BEST · n" + the AVG under it. The cartridge's AVG = the profile's stored average off the room's mirror (`profile/public.js#pubOf`).
- **THE BLOCK's HEADER** (shared — `ui/end-board.js`): the tick "☐ FRIENDS ONLY" alone (unticked = everyone); a match keeps THIS MATCH.
- **THE NAME** on the test page's card: the signed-in one (`play.js` reads this phone's saved profile, slot 1 — read only).
- **THE WATER, the last code try** (`break-fx.js WATER_F` day half · `night-fx.js` night under · `night.js#MOTE_NIGHT_SIZE`): day above =
  a saturated ocean blue by the SCREEN's height (deepest at the bottom), the wall LAMPS' streaks in BRASS (found warm + bright on the day
  painting's two lamp rows; the heart REPLACES the blue — light added onto blue was the lavender), a few glints riding the swell's moving
  crests, no foam flecks, the far wall's foam → a soft darker wet edge, foam round the pillar only, the ball's pool small + hot pink. Night
  under = the cyan lines ×2.7, the violet net ×3, the ground a touch lifted, the bubbles brighter + 1.35× (bubbles only).
- **THE MARK by day** (`core/marks.js` the ball's `o` · `ui/mark-svg.js#markSvg(game, cls, day)`): an orange-red outline under the ring on a
  pale ground; the night mark unchanged; the boot 83 B → 188 B left (header comments trimmed). A city DAY sign can read `t.o` at go-live.
- **THE TIE-BREAK** (`logic.js#rankCompare` — the ONE ranking): floors → the earlier tick that floor was reached → more blazes (`bl`) → a draw.
- **THE EDGE MARKERS** (`matchhud.js` four edge groups · `ghosts.js#edgeMarks` `side` · `stage.js` sin φ with a ±0.2 flip): one line each,
  17 px, the rival's own colour, at the left / right edge they really are; below → the lower band, above → the upper band.
- **RIVAL OUT** (`ghosts.js#outWords` · `matchhud.js#callout` · `stage.js`): a rival OUT → JAYWALK's out-drop + "MIA IS OUT" in their
  colour, 1.5 s, low in the middle, 2 lines at most (a third waits); none in a run's first 2 s (a rejoin's catch-up).
- **LAST ONE STANDING** (`ghosts.js#lastStanding` · `lastWords` · `matchhud.js#last`): 3+ players, every rival over, me still falling → once
  a match, JAYWALK's card + last-standing.mp3: "+23 FLOORS AHEAD · KEEP FALLING" · "12 FLOORS TO THE LEAD · KEEP FALLING".
- **HOW TO PLAY** = `ui/help.js#RULES.freefall` (the lazy opener; one drawing a line).
- **THE MIX** (`sounds.js` gains + `DUCK` / `DUCK_MS` · `stage.js#duckFor` · `view.js` drv.duck): measured against JAYWALK's; the music ducks
  to 0.5 under the outs, the breakthroughs, the bottom + LAST ONE STANDING. **THE CREDITS**: `ui/credits.js` group FREEFALL (`game` —
  shown where FREEFALL is playable).

## THE FIX PASS B — SPEED BY EXPERIMENT + THE MATCH + STABILITY (Nov 27 — `docs/games/passes/freefall-fixb.md`, the whole text there)
- **THE SPIKE RULE ONLY STEPS DOWN IF IT HELPS** (`stage.js#SPIKE` — `{ n 4, span 20 s, trial 10 s, settle 0.5 s, helped 0.5, floor 1 }`):
  a step down is a TRIAL — the next 10 s of play must halve the hitch rate, else the tier goes back up and the rule rests for the page.
  Never below tier 1 on spikes alone.
- **`?fps=2` — THE BREAKDOWN**: each hitch split into `ours` (update · build · submit) · `busy` (the main thread held by other work — a 4 ms
  ping) · `gpu` (the wait with the thread free), over the last two gaps; long tasks counted (Chromium). The live line + the END-OF-RUN
  SUMMARY. **THE A/B SWITCHES** (the test page only — `play.js#AB` → `stage.js` → `night.js` `o.ab`): `?bloom=0 · ?fx=0 · ?wall=0 ·
  ?ghosts=0 · ?smooth=0` with `?dpr= · ?tier=`; named at the head of every `?fps=` line.
- **SMOOTH MOTION** (VIEW ONLY — `stage.js#spinAhead`): the tower drawn at the real time — the turn the next tick will make × the fraction
  of the tick gone; at the tick the drawn angle IS the landing's. The engine + the proof never see it.
- **THE MATCH + STABILITY**: a lost context re-sends the ghosts (`rebuild`) · a yielded duplicate tab (`state.dupTab`) only WATCHES and
  writes nothing, then takes over as a refresh (`view.js#dup`) · the callouts' timers survive a reset (`matchhud.js` `gen`) · **S1**
  `game.ends` + `director.js#rescore` (a silent phone's late end re-scores `results` + the night record; the late phone's own podium =
  `scoredNow`) · **S6** a LEAVE writes `e` (`w: 'left'`), no on-time GO = ended 3 s after the window (`match.js#noRunFor`) · **S7**
  `row.gone` (lost > `ghosts.js#LOST_GONE_MS` 2 s) out of the count + LAST ONE STANDING, the leader the deepest one HEARD · **S8** not in
  the room's solo run → "PLAYING — WAIT FOR THE REMATCH" (`stage.js#block`), BACK → `setState({ quit })` for a non-host · **S9** the
  podium's plain list when the shared block has no rows (`view.js#plainList`) · **S15** `show()` anchors a match's tick 0 again from the
  server's time (`o.matchT0`) — and since THE WAKE WITHOUT FRAMES (Dec 16, below) steps the run there AT ONCE, before any frame.
- **THE FINISH CARD ZOOMED IN** (`shot.js` `SHOT_ZOOM.made` · `stagingOf().party`): the ball + its gold ring big, the celebration kept in
  the staged frame · **LAST ONE STANDING** in two lines, the dot ending the first.

## THE FIX PASS A — THE LOOK + THE FEEL (Nov 27 — `docs/games/passes/freefall-fixa.md`)
- **THE LOOK LOCK** (the review's M1; the owner: the HOST's look for the whole match, the same on every phone): a run keeps the look it
  STARTED in — a change asked for mid-run (the console's Game look, AUTO's sun, the test page's `setLook`) waits for the end card
  (`stage.js#lookHeld` · `lookWant`). A MATCH: the host stamps `game.look` at the start (`index.js#start` → `director.js#createGame` —
  its Game look, AUTO = the sun at its place; never for a solo run); every phone's stage takes it (`view.js#lookLock` → `o.lookLock`, it
  always wins); a refresh / late joiner / host change reads the stamp. No rules change (`game/` has no child whitelist).
- **THE DAY HUD** (M2): by day the HUD has its own ground — a soft navy fall behind its column (`.ff-shade::before`, a radial in the foot's
  navy) — and night's inks on it: a WHITE number (GOLD on NEW BEST) in the navy outline (`--ff-out`), the top line white in a dark edge on
  every area. Measured (`freefall-play.mjs --contrast`: the frame frozen, the digits' own pixels against what is behind them, the worst
  10 %): the number 7.3–16.2 : 1, the top line 8.1–17.1 : 1, NEW BEST's gold 4.5–10.0 : 1.
- **THE WATER** (the owner's targets: Grok's mock B by day, its night recolour): ONE ripple path for both looks — Grok's ripple map
  (`assets/freefall/fx/water-normal.webp`, 512², its gentle slopes stretched × `RIP_K` = 10 at the bake — 8 bits gave terraces), two
  layers scrolled slowly → the swell; THE RINGS where the tower meets the water; THE LAMP COLUMN (the far wall's lamp, straight down the
  middle, cut into flecks by the waves; a faint amber is gated out — it read brown over the blue); the side lamps' columns narrowed to
  their hearts. DAY: the ocean blue deepening toward the bottom, the swells' faces lit sky-blue, white glints on the crests. NIGHT: dark
  teal, a few pink / violet / cyan glints, the plankton. No thin ripple lines. The water's first draw is in THE WARM FRAME (its mesh is
  never frustum-culled: the opening's draw call compiles it) — the review's "150–217 ms water frame" was the run ending on 119 (its end
  card), measured.
- **THE CALLOUTS UP:** "MIA IS OUT" + LAST ONE STANDING in the bands' zone under the number (`--ff-band-top`) — never over the floors
  below the ball; one waits while an arrival band is up (`createMatchHud({ busy })`). **S14:** a rival who HIT THE BOTTOM can't be
  caught — "MIA HIT THE BOTTOM · KEEP FALLING FOR 2ND" (`ghosts.js#madeAhead`; the lead measured to the rivals who did NOT finish); said
  once a match, a refresh too (the cartridge keeps the match's seed: `view.js` drv `said`).
- **GHOSTS:** the tags never overlap (asked again until clear of every placed tag); a wider dark rim by day.
- **THE MARK = D** (`js/core/marks.js`): the ring floor's BACK edge first (`#7d3fb8`, 4.5), the flames + core + ball as before, the FRONT
  edge with the wide gap over them (`#c35bff`); the card art's glow on a full region (a thin path's own box clipped it flat).
- **SPEED:** `?fps=1` shows THE END-OF-RUN SUMMARY on the end screen (`RUN · worst n ms · HITCH n · <cause> n× (worst ms @floor) ×3 ·
  tier path`); THE SPIKE RULE (`stage.js#SPIKE`: 4 hitches inside 20 s → one tier down, 2 a run at most, the tier left HELD — the kit's
  `ask(t, stay)`, an opt-in nobody else passes — never flaps; a pinned tier untouched); SHARE's card drawn on an idle moment
  `send.js#WARM_MS` after the end screen (≤ `WARM_MAX_MS`), encoded a frame later.
- **POLISH:** the title waits DARK for the rooftop's pictures (`is-dim`, ≤ `DIM_MAX_MS` 1.6 s) and fades in; the sky + roof fallbacks are
  the panoramas' own measured colours (never a grey slab) · **S12 THE TAPPER**: a tapped start keeps the hint + DRAG TO SPIN up
  (`is-teach`) until the tower turns or floor 1; `TEACH_MS` untouched on floor 0 brings it back · **S13**: THE DEEP + THE TRENCH lifted by
  night (`0x4a40c0` / `0x3a34a8` …) · **N3**: the finish's share frame at 600 ms (the ring at its widest), pulled back × 1.14, bloom 0.08 ·
  **N13**: the day's gold YOU HIT THE BOTTOM a deeper gold in a dark edge · the mid-run NEW BEST moment only from floor `NEW_BEST_FROM`
  (10) · the test page's SHARE busy until it settles.

## THE STUTTERS (F3B — the owner's iPhone, day speakeasy, `?fps=1`: 59 fps · worst 34 ms · HITCH 9 at tier 2)
Every long frame of a run is now NAMED (`stage.js` THE HITCH LOG: what one-off work landed just before it — `pic` a picture's upload ·
`snd` a sound's decode · `band` a band's bake · `tier` a tier step · `dom` the HUD's own writes · `frame` none of those; the last 24
in `__ffPlay.state().hitchLog`, the last one on the `?fps=1` line). What a whole run found on the mini PC at 4× CPU, and the fix for each:
- **a picture's first upload mid-run** (F3 asked for a wall "an area ahead" — its decode landed + was uploaded while the ball fell) →
  **EVERY picture of the look on screen is asked for BEHIND THE OPENING** (`night.js#preload`: the four walls, the panorama, the roof
  below + its city; the breakthroughs' four textures at creation — 12 in all): nothing is decoded or uploaded while a run is on
  (checked: `info.landed` stands still from the first drag to floor 48, in both looks; a look that turns mid-run asks for its own set).
- **a band's first paint at its arrival** (a 33 ms frame at EVERY arrival at 4× CPU — 150 ms at floor 40) → **every band is its OWN kept
  node**, built + baked behind the opening (the areas' six + the trench's first lap; kept across runs) and kept PAINTED (at rest all but
  clear — `BANNER_REST` 0.001 — never hidden: its layer stays on the GPU); **an arrival touches no DOM**: one opacity + transform
  one-shot on the band's own node (no text, no class, no canvas swapped). A reader is told 0.35 s later.
- **the breakthroughs' programs** → built in THE WARM FRAME (the picture's + the bloom pass's). **The darkness's side layer** keeps its
  own compositor layer (`will-change: opacity` — its first fade made one mid-run).
- **MEASURED** (`--stutters`: the roof to floor 212, tier 2, 390 × 844 @3, 4× CPU, both looks — the pass log's table): **a 17.0 ms worst
  frame in every area**, the three breakthroughs + the arrivals in it; HITCH = the one 250 ms frame ≈ 2 minutes into the test browser's
  life (this machine's known headless stall — it moves with the clock, not the floor). The owner's iPhone is the proof: `?fps=1`.

## THE OPENING (title-05) + THE GLINT (F3 — `stage.js`, `css/freefall-play.css`; the owner's pick)
Grok's lettering (`assets/freefall/title/lettering-*.webp`) + its tagline (`tagline-*.webp`) as two pictures over the LIVE tower (an
`<img srcset>`: a 390-wide phone at 3× takes the 1170, the rest the 780): the lettering centred, **85 % of the width** (332 pt at 390),
in the top third; the tagline just under it; YOUR BEST at the top; the thumb-sweep hint + DRAG TO SPIN at the foot. F2's tube sign
FREE / FALL + its dropping ball are REMOVED (and the foot's THE ROOFTOP · FLOOR 0 line). By day the tagline wears a deeper dark shadow.
A sideways phone / a wide screen scale it with the stage's column.
**THE GLINT:** a soft diagonal band of light sweeps the lettering LEFT → RIGHT in 0.8 s (eased), **masked to the lettering's own
alpha** (a CSS mask = the very file the picture picked — no second download); a tiny 4-point star twinkles on the last letter as the
band leaves. It plays as the title comes in, then every 7 s while the opening waits; it stops with the first drag (`is-open` leaves);
reduced motion = ONE sweep. NIGHT = a pink-white neon glare, DAY = a clean white sun glint. Transform + opacity only — no canvas work.

## THE ARRIVAL BANNERS (F3 — `banner.js`; the arrivals are pure: `logic.js#nextArrival` · `isArrival` · `arrivalWords`)
On reaching an area (40 · 80 · 120 · 160 · 200 — THE TRENCH at 201 — then its laps at 241 · 281 …) a band crosses the screen: the
area's name big, **FLOOR n** under it (a later lap: LAP 2 · FLOOR 241), **1.6 s** in + out — one Web Animations one-shot,
opacity + transform (reduced motion: it only fades). **F3B (the owner): it lies UNDER THE BIG NUMBER** — in the announcer's lane, between
the number's foot and the ball's highest point (129 … 172 of 844; the apex 176 — on every size: a sideways phone gets ONE line): **it
never covers a floor below the ball**. A call (BLAZE! · SMASH! · NEW BEST) that comes while a band is up waits for it to leave (the
biggest one wins). **THE BOTTOM's band is GOLD — "YOU HIT THE BOTTOM" · FLOOR 200** — and comes with the impact (a whole fall after the
arrival's event); THE TRENCH's follows it. F3's place was the foot of the screen (680 … 764). NIGHT = a dark band
between two thin pink rules, white words in a pink glow, FLOOR in teal; DAY = a frosted pale band, navy words (no backdrop blur).
**BAKED TEXT:** a band's two lines are drawn with their glow ONCE into a canvas of its own from their own computed styles (the stylesheet
stays the one source of the look) — **F3B: EVERY band of the run BEHIND THE OPENING, each its own kept node ("THE STUTTERS")**; an arrival
bakes + builds nothing; a look change bakes the kept bands again; a long name is fitted to a narrow band. Only a later trench lap's
band (281 · …) is built in a run, between two arrivals. THE BOTTOM (200) + THE TRENCH (201) arrive one floor apart: the second band crosses after the first. JAYWALK's area-arrive
sound as before (a lap's band is silent — the engine names an area once). F2's small area name under the number is gone.

## THE HOLD = EXACT RESUME (F3 — the owner's answer to F2's OPEN FOR BEN 4)
F2's hold restarted the ball's flight — so a hold at the right tick was a free dodge of a landing (swipe the app away one tick before
red). F3: the engine freezes the whole state at the hold's tick and resumes it unchanged (`engine.js#hold`, above); the page shows the
ball frozen at its own height under PAUSED, counts 3 · 2 · 1 and goes on from that very tick; nothing the finger does while PAUSED or
in the count turns the tower. Still 3 a solo run; a match never holds. A hold can never cancel or restart a landing — proved by the
engine's tests (a held log == the same log without its holds).

## THE SOUNDS (F2 — `sounds.js` (the PURE table + the triggers) · `sfx.js` · `audition.js` (the SOUNDS list); the files: `audio/freefall/`)
HIGH RISE's player (`docs/highrise.md` "THE SOUNDS"): the bytes fetched early, decoded once at the unlock, each sound a buffer source →
its gain → a soft limiter → the console's SFX bus; 8 voices by priority from a pool; an effect asks `isUnlocked()`, never the
context's state; the MP3's lead-in skipped. Muted / locked / a missing file = nothing plays, nothing throws — the game works silently.
- **THE TRIGGERS** (`sounds.js#cuesOf` — PURE): **bounce** — every landing on solid ground, SOFT (gain ± 1.5 dB, never bent) ·
  **whoosh + THE NOTE UP ITS SCALE** — every clean fall through a gap: the bounce's one recorded note (C4) pitch-shifted in code, a
  step higher each clean floor in a row (do re mi so la do′ re′ mi′ — holding at the top), back to the first after a bounce ·
  **blaze** — THE BLAZE lights · **shatter** · the crash short + high + quiet = the CRACK of a saved landing · **crash** — out on red
  · **lights-out** — out in the dark · **area-arrive** (JAYWALK's file) on entering an area · **new-best** (JAYWALK's) at the crossing.
  **F3B — THE BREAKTHROUGHS' own sounds take the arrival's place on their three floors, each timed to the hit:** **skylight** (floor
  40, 0.133 s after the arrival's event) · **splashdown** (floor 120, 0.133 s) · **bottom** (floor 200, 0.3 s — the ball hits the
  seabed: SOLO too now; a finish cues it once) · **fireworks** — a finish BY NIGHT, softly, 0.9 s after bottom (the stage's: it knows
  the look). **THE MUFFLE** (`sfx.js#muffle`): a low-pass after the limiter, wide open — the splashdown shuts it to 420 Hz in 0.07 s
  and opens it again over 1.5 s. skylight + splashdown come in ≈ 7 dB quiet (−23.4 / −23.7 LUFS against ≈ −16): LOUDNESS-MATCHED BY
  THEIR GAIN in the table (× 2.35 / × 2.41 a shatter's — the build machine has no MP3 encoder; the limiter holds their peaks). A batch that came back from a hidden page (a match:
  no hold) sounds only its END.
- **THE SOUND SYNC from the start** (HIGH RISE's): a live run holds the audio context awake (a lease renewed once a second —
  `globalThis.__nsHoldAwake`), let go on the end card, on a hold, on a hide; the START waits ≤ 0.6 s for every decode (0 late sounds in
  a run: the check asserts it). A landing's sound is asked in the frame that steps it (a landing is the engine's, not a touch's).
- **THE MUSIC** = the site's mood stations (the evening deck by night — `sounds.js#MUSIC`, for F4's cartridge: the console plays it).
  The test page plays none (as HIGH RISE's).
- **THE SOUNDS LIST** (the SOUNDS button, top left between runs → THE SHEET): every sound, one PLAY each (the note: a bounce, then up
  its scale). Nothing to choose — the owner picked take A of each.
- The levels are a FIRST MIX (the delivery is loudness-matched to ≈ −16 LUFS; the gains set each sound's place: the bounce soft, the
  two ends the loudest). A sound replaced: bump `sfx.js#FF_SFX_REV`; a picture: `night.js#FF_ART_REV`; then `node scripts/build-file-hashes.mjs`.

## THE ASSETS (F2 + F3 + F3B — `python -P -E scripts/build-freefall-assets.py [--only=walls,sfx,fx,title,sky,roof,break]` COPIES the owner's delivery; Downloads\grok\freefall is only read)
- `assets/freefall/walls/<area>-night.webp` — the four NIGHT walls (Grok Imagine; offices · speakeasy · harbor · deep): 1024 × 1024 (a
  box average of the delivery's 2× upscale), WebP q 80, **157 KB** together; the wrap is measured after the resize — a wall that no
  longer wraps fails the build. **F3: `walls/<area>-day.webp`** — the four APPROVED day walls (ff-harbor-day = v3; never a -v1 / -v2), the
  same size + wrap check: **296 KB** together. `ff-caustics.png` is not used (the caustics are the shader's).
- **F3 (the add-ons): `assets/freefall/sky/rooftop-night.webp` · `rooftop-day.webp`** — THE ROOFTOP's 360° panoramas (Grok-made, approved: no
  credit needed), kept 3072 × 1024, WebP q 80: **510 KB** (only the look's own is downloaded); the join measured; the day file's
  vertical smears under the clouds softened in the script — a sky-only blur across, in that patch only. **THE NIGHT WALLS v2**:
  `walls/offices-night.webp` · `harbor-night.webp` · `deep-night.webp` are the relit v2 files now (the same names + pipeline; the four
  night walls 277 KB).
- **F3: `assets/freefall/title/lettering-1170.webp` · `lettering-780.webp` · `tagline-1170.webp` · `tagline-780.webp`** — THE OPENING's
  title (title-05 — Grok-made lettering: no credit needed), WebP WITH ALPHA at two widths: **271 KB**. Resized PREMULTIPLIED; the edges
  are measured on hot pink + on a pale sky against the full-size picture laid on the same ground (edge error < 1 of 255: no fringe —
  a fringe fails the build).
- `assets/freefall/fx/blaze.webp` — THE BLAZE's four sprites (Kenney's Particle Pack, CC0), one grey atlas 1024 × 256: **9 KB**.
- `audio/freefall/` — the owner's seven picks (take A): bounce · whoosh · blaze · shatter · crash · lights-out · bottom — byte copies
  (MP3 already), **168 KB** + `CREDITS.md` (every source CC0 1.0, each layer named).
- **F3B: `assets/freefall/roof/below-night.webp` · `below-day.webp`** — THE ROOF BELOW (Grok-made: no credit needed; 2048² made at 1024,
  kept 1536², q 82: 211 + 289 KB) + **`roof/city-night.webp` · `city-day.webp`** — the city round it: each painting's own four borders
  stacked into one 768² tile, the joins cross-faded (49 + 57 KB). The skylight's place is measured in both (`ROOF_SKY`); no red pixel.
  (F5A: `fx/water-normal.webp` is no longer shipped — the water is worked out in its shader; **`roof/grain.webp`** = THE ROOF GRAIN, made
  in code: 256², 30 KB) · **`fx/sand.webp` + `sand-normal.webp`**
  (ambientCG Ground 055 S, CC0; 1024², 13 + 157 KB — the roughness map is not used) · **`fx/burst.webp`** (Kenney's Particle Pack, CC0:
  ONLY the seven sprites used, one grey atlas 1024 × 512, 19 KB) · **`audio/freefall/skylight.mp3` · `splashdown.mp3` · `fireworks.mp3`**
  (Freesound 453499 by kyles · 585744 by Nox_Sound · 179987 by JelleGeus — all CC0; byte copies, 131 KB). NOT shipped: the -backup
  takes, `glass-cracks.png` (the cracks are drawn in code), the chandelier. `--only=roof,break,sfx` builds them. **≈ 950 KB in all.**
- REUSED, no copy: JAYWALK's `audio/jaywalk/area-arrive.mp3` · `new-best.mp3`. (JAYWALK's skyline is no longer used: the rooftop has its own panoramas.)
  (HIGH RISE's reflection map is not used: FREEFALL's slices are lit neon, not glass.)

## THE LAB — DELETED AT THE GO-LIVE, Nov 28 (was https://neonspeakeasy.com/freefall-lab — `freefall-lab.html` · `js/games/freefall/lab.js` + `graybox.js` · `css/freefall-lab.css`, prefix `ff-`)
Unlisted (noindex, linked from nowhere), OPEN (no gate) — **it NEVER counts**: the run is the pure engine in the tab; no request but the
page's own static files + three.js 0.160 from its CDN (HIGH RISE's import map), nothing stored. (On a phone the site's service worker
already controls, `sw.js` itself asks `/api/time` at a navigation — ONE DEPLOY AT A TIME; not the page's code, nothing of the run in it.)
**Deleted at the go-live** (as HIGH RISE's lab was).
- **THE GRAYBOX** (no art, no sounds): the pillar, ring floors of 12 slices (the gaps open, RED clearly red, two greys so the slices
  read apart), the ball at the front with its shadow on the slice under it (orange while THE BLAZE is lit). A floor the ball has passed
  is gone; a slice the blaze broke is gone. **RED is never red by colour alone**: a red slice stands PROUD of the floor (a taller block —
  its brightness is the greys': F2's look must keep a shape or a mark). THE CAMERA (`graybox.js#CAM`: a 46° lens, 33° down) looks down the shaft from in front of
  the ball: the ball's floor 34 % down the screen, 4 floors in sight below it — on every size (a wider screen is framed as the phone's
  column). At 390 × 844 the ball is 48 pt across (a slice is 59 pt wide where it rides — the ball's CENTRE decides, so a ball one unit
  inside a gap still hangs 40 % over its neighbour: F2's look). THE DARKNESS, plain: the screen's EDGES close in as it comes nearer —
  never over the ball or its floor — and the HUD's line turns red from 2 floors off.
- **THE DRAG:** anywhere on the screen; 1 : 1 — the ring under the ball moves exactly as far as the finger (`pxPerRad`: 112 px a
  radian at 390 wide — a quarter turn = 176 px, a full-width drag = 0.55 of a turn); each move at its own event time (the coalesced
  samples too), in the angle the next frame draws. **MAX SPIN at this scale = a finger at 1,763 px a second** (1,417 at 375 wide,
  1,944 at 430): a harder flick is held back, then caught up tick by tick (a 150 px flick: 2 frames; the page owes at most 8 ticks —
  0.13 s — the rest of a wilder flick is dropped). The end card says how many ticks it held ("max spin held n ticks").
  A desk: the mouse drags, ← / → spin.
- **THE HUD** (plain text): FLOOR · `CLEAN n · BLAZE ON / — · DARK n` · the area's name + the mode's clock. It ends above the ball's
  highest point on every phone. After a run: the end's words, FLOOR + the area, the bounces / blazes / the best no-bounce run, RESTART,
  and **REPLAY = LIVE ✓** — the recorded log replayed through a FRESH engine event by event, and judged by `judgeRun` (a red line + the
  first differing tick if it ever differs).
- `?seed=` (the same tower every restart) · `?mode=solo|match` · `?fps=1` · RESTART (the top-right corner, always; + the end card's).
  The mode switch + the seed are off the screen while a run is live (a thumb at the foot is a drag). Hiding the tab = no pause: the
  darkness ends the run.

## THE WAKE WITHOUT FRAMES (Dec 16 — `docs/games/passes/freefall-wake.md`; the owner: `docs/games/plan.md` "FREEFALL — THE WAKE WITHOUT FRAMES")
- **THE CLOCK IS THE TRUTH, FRAMES OR NOT:** the RUN steps on the clock, never on the picture. `stage.js#advance(now)` is the run's whole
  step — the 3 · 2 · 1 of a hold's way back, the moves owed (a finger, an arrow key, the checks' hand), `stepTo` to the clock's tick, the
  events → the moments + the sounds + the scene, `handOn`, `o.onFrame` (the cartridge's PROOF CHUNKS), `o.onOver` (the END written), the
  end card — and the frame loop runs it before it draws (`frame` = advance + the picture). A match's rivals + the rail's rows step with it
  (`matchStep`).
- **NO FRAME → A TIMER:** on screen and no animation frame for `NOFRAME_MS` (250 ms) → `wakeTick` runs the same step every
  `WAKE_EVERY_MS` (125 ms) until frames come back; the first real frame only draws (nothing is stepped twice: the engine's `run.t` is the ONE
  last stepped tick — `stepTo` / `settle` never go back; an arrow key's tick only goes forward). A gap past `NOFRAME_LONG_MS` (1 s) was no
  frame at all — the first frame after it is not a HITCH. The timer NEVER runs while the page is hidden (`visibilitychange` stops / starts it).
- **BACK ON SCREEN = AT ONCE:** `show()` (visible) — after S15's re-anchor of a match's tick 0 and a hold's 3 · 2 · 1 — runs `catchUp()`
  before any frame; `pageshow` + `focus` do too. A slept run that the clock says is OUT is OUT at that moment, its `e` written (THE LID
  PASS's scene: the run "still falling" for 20 s with no frame, so the room waited IDLE_OUT + DROP_WAIT and THE RUN HOLD kept the phone).
- **Unchanged:** no HTML changes in a fall (the timer runs the frame's own step — no new page write), no write beyond what the engine already
  sends, the rules / the judge / REPLAY = LIVE. Proven: `e2e-freefall-match` 4 (a2) + (c), `e2e-freefall` 6, `e2e-freefall-daily`'s
  pause, `freefall-play.mjs --wake` — each red on the code before (the frames held by `tests/integration/kit/frames.mjs`'s GATE).
- **(the same pass) A RE-SCORE OF NOTHING:** a phone that re-scores its own podium from the nodes (`view.js#podiumGame` → `scoredNow` — FIX B's S1)
  keeps the HOST's podium when its mirror holds none of the match's nodes (`hasNodes`) — it had scored an empty set: "DEADLOCK · SHARED VICTORY" over
  an empty board (the 8-player E2E). HIGH RISE + JAYWALK carry the same `runsNow() || {}` (left to their passes — the inbox).
  **Since ROOMS & MATCHES — BUG HUNT (Dec 22): `director.js#rescoredNow`** — a PART of the nodes too (THE FIRST GO's missing · an end the host had missing · a run
  shallower than the host's) keeps the host's podium; `tests/podium-copies.test.mjs`.

## THE MATCH (F4B — 2 … 8 players; HIDDEN: a room THE OWNER hosts; `match.js` · `director.js` · `view.js` · `stage.js` · `matchhud.js`; HIGH RISE's match is the pattern, JAYWALK's start number for number)
ONE ball each down the SAME tower. **Only the host starts** (the console's gate: the owner's phone while the game is being built), **2 minimum**,
a late joiner WATCHES until the REMATCH deals them in. **ONE life, NO holds** (`modes.match.holds` 0 — a hidden page runs on: the judge
refuses a hold in a match by name). **THE FINISH: THE BOTTOM** (floor 200 — `made`, F3B's finish moment + hook) **or the 3:00 cap**, whichever
first — THE CLASSIC ROW's; **since FREEFALL ENDLESS (Dec 1) a match has no finish and no clock: it settles at the LAST out** ("ENDLESS", above). **Deepest wins, then the earlier tick** (`logic.js#rankCompare`). One round, then REMATCH (in place — the console's).
- **THE START (JAYWALK's exact start):** `count` (3 · 2 · 1 — `COUNT_MS` 3 s) → every phone writes its own GO 1.8 s before the count's end
  (a TRANSACTION, never applied locally — `kit/proof-io.js#writeMatchGo`: the stamp first, the GO behind it) → **THE FIRST GO** to land
  (`core/proof.js#firstGo` — the SERVER's time, final the moment it lands) **picks the seed** (`logic.js#seedOf(code, matchId, g0)`) **and
  sets tick 0 = that time + 2 s** (`match.js#GO_LEAD_MS`) **for everyone** — `match.js#matchStart`: the phones, the host's director and the
  server derive the same start from the same nodes (**THE NODES ARE THE TRUTH** — `startOf`: the game's own seed only when there is no node
  to read). The tower SPINS UP as the real seed lands (the solo run's 0.42 s whip). No GO anywhere 3 s after the count (no signal, the
  rules not published) → the match plays **UNPROVEN** on a stand-in seed, never counted, and ends after 90 s; a FIRST GO the server stamped
  before the host gave up takes the mark back (`goBeforeGiveUp`). A GO later than `GO_WINDOW_MS` (5 s) after the first is no run (`late go`).
- **EACH PLAYER's PROOF in their own `ff` node** (F4A's — the packed input log's FINAL events, a chunk every 250 ms while there are new
  ones, each stamped by the server on arrival, `e` behind the last one): nothing new in the rules file (F4A's `ff` block already took a
  match's GO in the count's last 2 s, the stamp, the leaf writes gated on the player's own `go`, `k`).
- **THE END** (`director.js#nextStep`): every player's run has ended — their node says `e`; a silent phone is waited for: online
  `IDLE_OUT_MS` 18 s (the darkness has ended a ball nobody steers within 9 s), offline + `DROP_WAIT_MS` 75 s (THE DROPPED SIGNAL) — or the
  3:00 cap + its grace (`match.js#END_GRACE_MS` = 9 s — FIX C N15: the doc said 4 s). **The results are THE JUDGE's replay of each player's own node** (`proof.js#judgeMatch`: THE FIRST GO's seed +
  clock — tick 0 = `playAt` for everyone — the speed check both ways, THE DROPPED SIGNAL; `director.js#scoreMatchNode`), never a number a
  phone claims. A row: `{ f, t, w, e, b, bl, br, ft?, cut?, bad? }`.
- **THE SERVER** (`api/_lib/freefall.js#freefallMatch` in `/api/report`'s proof path — the 8 functions stay 8): every named player — and
  everyone the TREE proves started on time, named by the host or not — replayed from their own node; `played` = passed a floor in the
  server's replay; no report while a run is still LIVE (`match.js#liveOf` → 425 `still_live`: THE CONSOLE FIX — a live proven run is never
  taken away by the host). Behind THE SWITCH: `would_count` for every player, nothing written.
- **THE SCREEN** (`view.js#pumpMatch`, ten times a second + at every state change): 3 · 2 · 1 · GO + the names lined up → the run →
  **OUT = the cause's words over the scene for a moment** (HIT THE RED · THE LIGHTS WENT OUT; THE BOTTOM: YOU HIT THE BOTTOM in gold; the
  cap: TIME'S UP) → **Call the Winner** (the match kit's — your own node's `k`, while two or more are still falling; a right call earns
  game-night points: `match.js#scoreCalls` → `nightBonus`) → **WATCH THE LEADER** (a tap = the next player; the WATCHING line names them +
  their floor) → the podium with the host's step. **THE RUN HOLD** (`holdsRun` — the kit's): this phone's own proven run is played to its
  own end whatever the host's state says; the podium waits for a rival's run still live (`createLiveWait(liveOf)`) and is then scored from
  the nodes as they stand. A phone whose own GO missed the start WATCHES, told plainly (YOU MISSED THE START — NOT COUNTED). A refresh
  mid-match takes its own run back up from the node (its moves so far replayed — `stage.js#adopt({ log })`) if the darkness has not
  ended it. (GONE since FREEFALL ENDLESS, Dec 1 — no match clock; the history follows:) The last half minute shows a small clock (0:27); **THE LAST 10 s (THE WRAP): it GROWS** (its own 34 px glyphs — `.ff-clock.is-ten`, hudgl.js `k.ten` — from 0.8 to 1 over the ten seconds, `TEN_GROW`), a soft pulse (`TEN_PULSE`) + a soft tick each second (JAYWALK's `runway-tick`; its stopwatch is a 2-ticks-a-second LOOP: not it) and at 0 THE BELL (HIGH RISE's crystal bell an octave down) right before TIME'S UP. MATCH only (`ghostsFrame`); reduced motion = big, no pulse; a second that went by unseen never ticks; nothing in the page changes.
- **THE TEST PAGE's BOT ROOM** (`?mode=match&rivals=N` — `matchsim.js`, lazy; `&watch=1` = OUT watches the leader; `&simshift=ticks` moves
  the bots' clock for a look check): N bots on the run's own seed, turned into the chunks their phones would send (the writer's own rule:
  FINAL events, every 250 ms, 200 ms on the line) and fed to the ghosts exactly as a room's proof nodes are. Nothing counts, nothing is
  asked of any server.

- **THE NETWORK (measured — an 8-player match against the free Spark plan; the pass log has the table):** a busy player writes ≈ 2.2
  times a second (≈ 21 KB a minute up); every phone mirrors the whole `ff/{matchId}` tree — ≈ 25 KB a minute of its own traffic + ≈ 18 KB
  a minute a rival: **a full-length 8-player match ≈ 3.6 MB of download in all (453 KB a phone)**, a 3-player one ≈ 0.63 MB, a 2-player
  one ≈ 0.25 MB → Spark's 10 GB a month ≈ 2,900 full 8-player matches (≈ 16,000 of three). Nothing was trimmed.
- **THE OUT's ORDER:** the cause's words (2.3 s; THE BOTTOM 3.6 s) → Call the Winner (it opens once the card has left) → WATCH (it waits
  for the card AND the call). The WATCHING line is two short lines (who + their floor · your call / TAP FOR THE NEXT); a rival with no
  news is WAITED FOR by name (WAITING FOR ALICE · NO SIGNAL).

## THE GHOSTS (F4B — `ghosts.js` (PURE) · `ghost-fx.js` (their layer) · `stage.js#ghostsFrame`; JAYWALK's ghosts are the pattern)
A rival = their own input log through the SAME engine (their proof node's chunks, each read ONCE as it lands).
- **STEPPED conf → run:** THE CONFIRMED RUN = their LANDED moves, stepped to the tick of the last one — nothing assumed. THE DRAWN RUN =
  from it on to THE WORLD's TICK with **their tower's angle HELD** (no new move assumed), the ball bouncing / falling by the rules. A
  landing that would take them OUT — or over THE FINISH — **is not taken until their own end (`e`) says so**: a ghost never dies on this
  screen and stands up again. **A late chunk = a quick catch-up ARC** (110 ms + 60 ms a floor, ≤ 320 ms), never a teleport. No news of a
  held ghost for 0.9 s, or of anyone for 10 s: not drawn until there is (the rail's dot goes hollow).
- **WHERE:** on their REAL floor over the SAME slice — the world angle **(the ball's angle − their tower's) + MY tower's**
  (`ghostPhi`): they turn with MY tower. They never collide with anything.
- **THE LOOK** (`ghost-fx.js` — its own small scene drawn over the finished picture on the SAME depth buffer, after the bloom): **see-
  through balls in the player's colour** (ONE instanced sphere: a bright ring, a breath of fill, a DARK outer edge — thicker by day: it
  reads on pearl / gold / lavender floors and on the water) · **X-RAY**: the same instances drawn again where the tower HIDES them (the
  depth test turned round) as a soft outline + a faint fill on top · **THE NAME TAGS**: one instanced quad over everything, each a row of
  an atlas BAKED ONCE at the screen's own sharpness (full 3×; the name in the player's colour on a dark rim — at the count, never in a
  run), set to whole device pixels, pushed away from MY ball, stacked when two would overlap · **within ≈ a floor of my ball a ghost is an
  OUTLINE with no tag** (my own ball wrote the depth: it is always on top) · above me a ghost rides in the HUD's own lanes: fainter, no
  tag · a rival at a BREAKTHROUGH = a small echo only (eight sparks in their colour).
- **WATCH THE LEADER = an EXACT playback, 1.5 s behind the world** (`createWatch` / `stepWatch`, `WATCH_DELAY` 90 ticks: a move is final
  only at the landing after it + the next flush + the line — by then it is here): the watched player's own run on a run of its own, with
  its own events — the scene shows THEIR tower (the broken + cracked slices, the breakthroughs), the big number THEIR floor; it never
  ends before their own end is here; a move that lands after its tick was played rebuilds the playback (rare).
- **ZERO GARBAGE IN PLAY:** `stepGhost` copies a run's state field by field, the stage writes eight numbers a ghost into ONE typed array
  the scene reads, the layer's `place()` writes typed arrays made once (the static scan covers all of them).

## THE DEPTH RAIL + THE RAIL's NAMES (F4B — `matchhud.js`; HIGH RISE's altimeter turned upside down; THE FIX PASS A: the edge markers → the names)
**THE DEPTH RAIL:** a thin glowing rail at the right edge (pink → violet → blue), **everyone's dot by depth** — floor 0 at its head, **THE
BOTTOM marked at its foot** (a gold bar) — mine larger (white in a pink ring), **out = a crossed dot**, the finish gold, no signal hollow.
A dot is made once a player and moved by ONE transform when its floor changes. **THE EDGE MARKERS:** a rival five or more floors below me
= "MIA ↓12" at the foot of the screen; two or more floors above (the picture ends sooner there) = "MIA ↑3" beside the rail's head — the
nearest first, three at most each way (`ghosts.js#edgeMarks` — kept records; a marker's words are built only when they changed). The top
line reads YOUR BEST 88 · 4 PLAYING. Written only at a change — never in a frame that changed nothing; plain text + dots, no pills.
**THE FIX PASS A (Nov 27 — the owner's decision): THE EDGE MARKERS ARE GONE from the main view.** Each RIVAL's NAME sits beside its dot on
the rail instead — in its colour, at most `NAME_MAX` (7) letters (`railName` — '…' past it), 12 px bold in a dark edge; names closer than
`NAME_GAP` (14 px) are NUDGED APART (`spreadNames`, PURE — never over each other, inside the rail); an out rival = the crossed dot + a
dimmed name; a finisher's name gold. Moved by ONE transform when its place changed (the dots' own transition). `ghosts.js#edgeMarks` stays
(pure, tested) but nothing draws it. The top line never reads "0 PLAYING" (everyone down: the best alone).

## THE END SCREEN (F4B — the owner's approved mock; `endscreen.js` — ONE builder for the test page's card and the cartridge's body · `final.js` · `view.js#showFinal`)
- **THE HEADER = THE LOGO:** title-05's lettering (the opening's own WebP, its alpha) centred at the top, **~58 % of the card's width**
  (226 pt at 390 — never under 210: the script must read; `clamp(210px, 58 %, 250px)`), **the mode under it in small teal caps** (SOLO ·
  MATCH; DAILY later). In the cartridge it sits in the console frame's own header slot (`view.js` puts `endLogo` there). FREEFALL is ONE
  word everywhere — the old FREE / FALL word header is gone.
- then **the cause** (teal neon — MADE IT TO THE BOTTOM gold; never red), **the big number + FLOORS**, **"YOUR BEST · n · AVG n"** (the
  server's `o.av` once counting is ON — JAYWALK's JT2: a dash under 5 runs; **a NEW BEST puts the AVG on its own quiet line**; while the
  switch is OFF: this phone's own best, no AVG), **the run's stats line** (n BOUNCES · n BLAZES · BEST RUN n), **YOUR TABLE** (slim cards
  through `ui/strip-board.js` — JAYWALK's + HIGH RISE's: you + your friends' bests, the floors at the right, their AVG under them; empty
  while counting is OFF), the small would-line (WOULD COUNT · …) just over the bar.
- **A MATCH's body:** how YOUR run ended · "57 FLOORS · YOU FINISHED 2ND" · your call's result — the frame's own WINNER line leads ("MIA
  FELL THE DEEPEST"), the console lists every place under it as slim cards with their floors + how their run ended.
- **THE FOOTER = THE SITE's UNIVERSAL END-SCREEN FOOTER**, exactly as the other games use it: the PLAY AGAIN bar (a match: REMATCH), then
  the quiet links with the same drawn icons — solo **SHARE | HOME**, a match **ROOM | SHARE** (`ui/final.js`; the test page carries a copy
  of its look: `.ff-links` — its SHARE hands the phone's own share sheet a line + the page's link: no card, no server). The dimmed game
  scene stays behind it; no pink flash; a phone held sideways + a desktop scale it with the stage's column.

## THE SHARE CARD (F4B — the owner's approved mock; `share.js` (lazy — the cartridge's alone) · `shot.js` (pure) · `night.js#snap`; the kit's `share-run.js#drawRunCard`; HIGH RISE S5's pattern)
**1080 × 1350.** THE LOGO (title-05's lettering, 580 px wide) at the top + the mode line in teal — **SOLO** · **MATCH · 2ND OF 4** (the
place from the judge's standings) — through the kit's new opt-in `o.head(c, card)` (a cartridge's own head in the place of the NEON
SPEAKEASY sign + the game's line; the other games pass none). **THE HERO FRAME = the REAL end frame** in HIGH RISE S5's box (984 × 792
at 48, 348; one teal neon edge), **the cause in a dark tab top-left** (HIT THE RED · THE LIGHTS WENT OUT · TIME'S UP · **YOU HIT THE
BOTTOM** — the finish is GOLD: the edge, the tab's words, the number); **inside the frame's foot the big glowing FLOORS number**
(white-hot, a cyan glow; Chakra Petch numerals) with FLOORS under it, **the deepest AREA reached beside it** (lavender — a long name wraps
to two lines) **+ the BLAZES count in fire orange**, a darker fade behind them; **the player's name under the frame; NEONSPEAKEASY.COM
at the foot** — big (52 px), bold, white in a pink neon glow, plain text (no pill). Everything reads at 360 px wide (nothing under 46 px
of the card's 1080).
- **THE FRAME** (`shot.js` + `night.js#snap(bw, bh, rect)` — the frame JUST drawn copied off the canvas in that frame: no
  preserveDrawingBuffer): **F5A: the frame is STAGED — the moment a beat BEFORE the end, drawn once more for the card alone ("THE SHARE CARD's HERO FRAME TELLS
  THE STORY", above).** It is taken a beat after THIS phone's OWN run ends — `SHOT_AT` red 200 ms · dark 240 · cap
  60 · made 410 (the seabed's impact) — never of a WATCHED player's run, never a watcher's; kept on this phone under the run's key
  (`o.shotKey()` — the cartridge: its match id; else the run's seed) until the next run. THE LIGHTS WENT OUT: the game's darkness is a DOM
  layer over the canvas — the card lays the same dark round the ball itself.
- **SHARE** (`index.js#shareRun` — the console's universal footer shows SHARE for a cartridge with it: solo + match): the card is DRAWN
  while the end screen is read (`final.js` → `warmShare`), **the link uploaded only at the first SHARE tap**, fitted under the server's
  cap (`fitPng`). **Behind the switch:** the server takes a run's card only with its own COUNTED result (`api/_lib/share-card.js
  RUN_GAMES` + `freefall`) — none while `FREEFALL_COUNTS` is off; the phone asks nothing once the server has said WOULD COUNT
  (`globalThis.__ffWould`, or the report's own answer) → **the picture alone goes out**, no link, no text.
- The test page's graph gains `shot.js` alone (pure state); its own SHARE is the phone's share sheet with a line + the page's link.
- Shots: `Downloads\NEON\freefall-f4b\share\` (every cause + a match place + THE BOTTOM's gold + 0 floors + THE TRENCH, night + day, at
  1080 × 1350 and 360 px wide; the raw frames; the beats' contact sheets `SHOT_AT` was picked from). `node
  tests/integration/freefall-share.mjs "<chromium>" [outDir] [--cap] [--only=…] [--looks=…] [--beats=<run>:<ms>,…]`.

## THE TWO FIXES (F4B's Group 0)
- **THE PAUSE GAP** (the owner: "a pause is granted only after the moves before it are sent + stamped; nothing arrives late" — F4A's
  reviewer: the 8 s of play before each hold could arrive at any time, the run's clock stood at the hold): **a hold FREEZES the clock only
  when it was GRANTED — its OWN chunk (the hold + every move before it) ARRIVED within 2 s of the hold's tick** (`proof.js CLOCK.grant`).
  A hold whose chunk came later was no pause: the clock ran on, the chunks before it are held to that running clock, and the run is
  **CUT before the hold's chunk** (`cut.why: 'pause'`; an open dropped-signal burst before it does not count either). More holds than the
  mode has (a match: any) is refused by name BEFORE the clock. The phone: a held run's log leaves AT ONCE, even behind a chunk in the air
  (the kit's `proof-writer` `flush('now')` — a phone being locked may not live to see the chunk in the air answered); back on screen it
  asks the server's copy whether the pause was granted (1.5 s — its own margin: `GRANT_PHONE_MS`); if not: no stamp, ONE count, and the
  run goes on saying NOT COUNTED PAST THE PAUSE.
- **THE SKYLIGHT's FRAME BAR** (the owner's iPhone, night, floor 40: the frame's near bar stayed across the screen at the ball's height,
  its far bar + sides as a dark bar at the top — in front of the tiles): **the outer frame + its neon tubes let go WITH the pane** — they
  drop away, the short's cascade inside them — **and are gone 0.25 s after the break** (`break-fx.js FRAME_GONE_S`, the deck's own
  0.25 s); the glazing bars' pieces fall with the shards (0.8 s). Once the pane breaks nothing of the skylight / the roof is between the
  camera and the floors (checked at three sizes, both looks: `freefall-play.mjs --f4b`).

## THE CARTRIDGE (F4A — HIDDEN: the owner's live test only, solo; `js/games/freefall/` `meta.js` · `index.js` · `director.js` · `view.js` · `final.js` · `lines.js`; HIGH RISE's S4A is the pattern)
**HIDDEN.** `config.js` GAMES row `freefall` = `playable: false` + `preview: true` (THE OWNER'S LIVE TEST — HE8): on the owner's phone
(the server's OWNER yes) **PLAY → FREEFALL · TEST → PLAY NOW**; nobody else is offered it, a start from another phone is refused, the
city's signs / HOW TO PLAY / THE BOARD's public tabs do not know it. **NEVER flip `playable` before its go-live pass.** What it does not
have yet is ONE named list (`tests/registration.test.mjs#FREEFALL_WAITS`: HOW TO PLAY, its tile, its public board tab → the go-live pass;
its smoke start) — it fails when it goes stale. (F4B: `RUN_CARD_WAITS` + `MATCH_WAITS` are EMPTY now — the run card and the match are built.)
- **Registered:** its ROW in THE ONE META MODULE (`js/games/metas.js` — SOLO, both looks, no options, no controller mark) + the one-line
  `meta.js`; the loader (`registry.js`); a stand-in mark (`core/marks.js` — the go-live's icon brief replaces it); the theme
  (`css/base.css [data-theme='freefall']`: teal + pink); `livePaths` = `{ runs: 'ff/{matchId}' }`; the proof node `ff` in
  `PROOF_NODE_LIST` + `NEW_PLAYER_NODES` + `LOCKED_PROOF_NODES`; `core/proof.js#VERIFIED_SOLO`; the report's lists (below). THE PER-GAME
  BUDGET: `freefall` 41 modules / 520 KB (measured 35 / 447 — three.js comes from the CDN). **THE BOOT BUDGET was not raised** — the boot
  stood at 6,499 of 6,500 KB; FREEFALL's rows took 1.3 KB, five long comment blocks of `js/config.js` moved verbatim to
  `docs/harbor/boot-headers.md` (306 modules · 6,499.2 KB).
- **THE GAME = THE SAME STAGE** (`stage.js` — the module /freefall-play mounts) in the console's frame (`.ff-stage.ff-game`: it fills the
  window, as HIGH RISE's). The stage still writes NOTHING itself; the view hands it its hooks:
  `o.go()` → `{ seed, t0, note }` (the GO) · `o.resume(i)` (a hold's way back, stamped) · `o.onFrame` (the proof's chunks) · `o.onOver` /
  `o.onEnd` (→ `{ own, note }`: a proven run ends on the console's podium, an unproven one on the stage's own card) · `o.onHide` ·
  `o.onLeave`. The look = the console's GAME LOOK (`body[data-look]`, read live). YOUR BEST = the server's last answer (`ff:best`) once
  counting is ON — this phone's own (`ff:play:best`) while the switch is OFF; a cartridge run never writes it.
- **THE START:** THE OPENING as on the test page; **the first DRAG is the start** — it writes GO (below). The opening stands on a
  stand-in tower (the seed is picked AFTER the GO): the GO's own floors take their place as **the tower SPINS UP** — one whole turn,
  eased, 0.42 s (`stage.js#WHIP_MS`; a view's turn: it ends where it began; reduced motion: none). Tick 0 = GO + 600 ms: the ball always
  drops in from the same height; a move before tick 0 is kept and turns the tower from tick 0.
- **THE END:** the player's node gets `e` (behind the last chunk) → the host's step (`director.js#nextStep`) writes `final` with THE
  JUDGE's own row (`scoreNode` — the host's replay of the node, never a number the phone claims) → the console's podium frame
  (`ui/final.js` — its kicker FREEFALL · SOLO: ONE word in two colours, `ui/fin-neon.js`'s joined word) with FREEFALL's body (`final.js` — the test page's card, ONE builder: the cause, the floor, FLOORS, YOUR BEST, the one
  line, then the server's line). **PLAY AGAIN = the console's INSTANT AGAIN** (`soloAgain` — the next run is a match of its own): back on
  THE OPENING, the scene kept warm (the stage is parked + moved into the next view: `moveTo` — the same canvas, no new WebGL context).
  **THE LOGO HEADER, SHARE, YOUR TABLE and the "YOUR BEST · n · AVG n" line are F4B's end screen** (the data is wired: the server's answer
  carries `bests` + `av`; `lines.js#bestAvgLine`).
- **An UNPROVEN run** (GO refused / unanswered / answered more than 2.5 s late: no signal, the rules not re-published) still PLAYS — on a
  seed of its own, never counted — SAYS SO for as long as it is on (the quiet line at the foot: NOT COUNTED — NO LINE TO THE BOARD / NO
  CONNECTION) and ends on the stage's own card (PLAY AGAIN · BACK — no SHARE). **PLAY AGAIN there starts a NEW match** (the fresh-eyes
  review: the spent match never ended — every PLAY AGAIN stayed uncounted): the host — the same phone, a room of one — marks the run
  ended (`game.x/{uid}`), `director.js#nextStep` closes the match (the judge's row of a node that is not there: floor 0, never counted),
  THE INSTANT AGAIN starts the next one with its own GO; no line → the stage starts over in the same match and says so. A refresh mid-run: the run's clock ran on — its end is written from
  the node as it stands (`view.js#strand`).
- **A room of two or more can not start it** (`index.js#start` → null: the console's COULD NOT START) — THE MATCH is F4B.

## THE PROOF (F4A — `proof.js`, PURE: the phone, the host's director and the SERVER run it; JAYWALK's `jw` + HIGH RISE's `hr` are the pattern — docs/match-kit.md "THE PROOF TREE")
```
rooms/{CODE}/ff/{matchId}/
  t0                 THE STAMP — the tree's first write (the SERVER's time, with the room's tree counter `pt`): a GO only within 5 s of it
  {uid}/go           the SERVER's time, once — the SEED is picked from it (logic.js#seedOf(code, matchId, go)); tick 0 = go + 600 ms
  {uid}/c/{i}        { s: a chunk of THE PACKED INPUT LOG, at: the SERVER's time it ARRIVED } — append only, i 0 … 9999, ≤ 400 characters (THE CAP, Dec 16: i 0 … 7999, ≤ 200)
  {uid}/h/{0 … 2}    a HOLD's way back: the SERVER's time the 3 · 2 · 1 began — the run goes on 2.4 s after it (re-written at every count)
  {uid}/e            { f, t, w } — the run's end, once: a SIGNAL for the host's step, never read as a score
  {uid}/k            Call the Winner (F4B's match — the rule ships now)
```
- **THE INPUT LOG = the changed ticks only, packed** — `replay.js#packLog`'s own text (a move: `[.gap]±units`; a hold: `!gap`). A chunk
  is that text cut BETWEEN two events (`packRange`): the chunks, joined, ARE the packed log (`logFromChunks` refuses anything else —
  a hole, a chunk that does not begin an event, a text that is not canonical).
- **ONLY FINAL EVENTS GO UP** (`finalCount`): the engine may still merge a later move into its LAST entry (two moves at one tick are one
  entry; a tick that ends where it began leaves none) — never into an entry at or before a landing ALREADY DECIDED, a hold, or the end.
  A landing comes every 0.6 s at most, so nothing waits long; the writer (the kit's `proof-writer`) sends every **250 ms** while there
  are new final events (the owner: chunked ~200–250 ms), one burst at a time, a refused chunk sent again, `e` behind the last one.
  PROVED: 400 phone-like sessions (moves that arrive with EARLIER event ticks, two at one tick, holds) — the chunks are exactly
  `packRun` (`tests/freefall-proof.test.mjs`).
- **THE SPEED CHECK, BOTH WAYS + THE DROPPED SIGNAL** (`clockProblem` — JAYWALK's numbers): a chunk's last event at most 2 s AHEAD of its
  own arrival (a log made in advance, a sped-up game → the run is REFUSED) · its first event at most 8 s of play BEHIND it, with no
  silence to explain it (slow motion → the run is CUT at its last on-time event: the tower then stands still and the rules end it) · a
  silence ≤ 75 s then the queued chunks landing together, back on the clock within 15 s = honest. More chunks than its own clock allows
  (7 a second) = refused before a character is unpacked (`core/proof.js#overChunkCeiling`).
- **THE HOLD's CLOCK (solo only — a match / the daily never holds: the judge refuses one there (FIX C — DECIDED, Ben Nov 26: the pause IS allowed in the daily, 3 a run — switched on by the DAILY pass; `MODES.daily.holds` = 0 until then)).** A hold is a logged event (`!`); it
  goes up as the page hides. The run is played on THE RUN's CLOCK: a hold freezes it — the time away is no lateness (the tail a locked
  phone could not send lands when it is back) — and it goes on at the hold's tick at `h/{i}` + 2.4 s (the server's stamp of the way
  back; the phone's 3 · 2 · 1 is counted from that stamp — its number never jumps back up). A stamp before its own hold = refused
  (`hold clock`); **events past a hold whose way back was never stamped — or that lie AHEAD of a stamp that landed LATE (the phone had
  gone on without it: the fresh-eyes review's HIGH — that run was refused whole) — = the run is CUT at that hold** (counted through
  it). The phone runs the count again up to three times for a stamp, then goes on, SAYS it is not counted past the pause, and sends
  nothing past that hold (`view.js` `capN`). AHEAD in the run's FIRST segment stays a refusal (a log made in advance).
- **THE JUDGE OF A NODE** (`judgeNode` / `judgeSolo` — the host's podium with `mirror`, the server strict): the chunks → the log + its
  clock → the checks above → `replay.js#judgeRun` (the SAME engine the phone ran). The floor is the judge's own.
- **THE RULES** (`database.rules.json` `rooms/$code/ff` — HIGH RISE's `hr` block mirrored): the player's own uid + own match only; THE
  STAMP always required (a new node has no switch-over window); GO once, the server's time; a chunk / a hold stamp only AFTER GO and
  NOTHING after the end; a chunk's text only the packed log's alphabet; a hold stamp = the server's NOW, 0 … 2; the host only prunes a
  finished match's tree. **Until the owner re-publishes the rules a cartridge run plays UNPROVEN** (nothing breaks).

## THE JUDGE ON THE SERVER + THE SWITCH (F4A — `api/_lib/freefall.js` wired into `/api/report`; the 8 functions stay 8)
- `verifyRun({ code, matchId, node })` = `proof.js#judgeSolo`, strict. `freefallSolo` builds THE SERVER'S OWN RESULT from the reporter's
  proof node (`sv: 1` — only such a match earns a record / a feat flag: `core/match-report.js#freefallExtra`); the room's own results are
  never read. `freefallMatch` is a STUB until F4B; the daily stays off. `api/report.js`: `PROOF_GAMES.freefall` · `trust-lists.js`
  (`PROOF_NODES` · `PROOF_TREES` · `FLAT_PROOF` · `GO_TREES`). A game being built: only THE OWNER's report is judged at all
  (`reportableGame` — everyone else: `not_reportable`).
- **THE FEATS from the server's replay alone:** `reachedHarbor` (floor 120) → `harbor` · `terminal` (15 floors in a row without a
  bounce, the blaze's shatters included) → `terminal` · `reachedBottom` (floor 200) → `bottom` (the row's `ft` → `out.f` →
  `pstats.pa.gf['freefall-…']`).
- **THE SWITCH — OFF** (`api/_lib/freefall.js#FREEFALL_COUNTS = false`; HIGH RISE's S4A switch is the pattern — `report.js#SWITCHED`:
  ONE path for HIGH RISE's kill switch + FREEFALL's): the run is JUDGED and the answer is `status: 'would_count'` + what the counted
  path WOULD have done (the SAME pure step on a copy — `stats.js#wouldApply`, reads only): the floor, XP, the streak, a best, the cards
  by their feat. **NOTHING of a player's progress is written** — no `results/`, no pstats, no profile, no board row, no card, no streak day (the route's
  own bookkeeping still runs on every report, as for every game: `seen/` — the account's hashed address — and its call budget `rl/`; the `/api` test
  compares the WHOLE database outside the rooms before / after). The owner's phone shows the line under the end card: **WOULD COUNT ·
  FLOOR 12 · +15 XP · NEW BEST** (`lines.js#wouldLine`; `WOULD NOT COUNT · REFUSED (…)` for a refused node). THE GO-LIVE PASS sets the
  ONE line to true. On the LOCAL EMULATORS a test flips it (`testFreefallCounts` — never honoured in production).

## THE BOARD + THE AVERAGE (F4A — the owner: "like JAYWALK, in all the same spots")
`core/boards.js`: `freefall: { records: [rec('freefall-solo', 'DEEPEST RUN', 'int', { short: 'FLOORS', avg: { days: 14, min: 5 } })] }` —
the value = the floors of a run the SERVER replayed (a counted MATCH run will raise the same best: F4B). **THE AVERAGE** = JT2's
(`core/board-avg.js`, generic): the counted SOLO runs of the last 14 PLAYED days, shown from 5 runs (a dash under 5), the ranking stays
BEST — in every spot JAYWALK's shows: THE BOARD's rows + YOUR row (BEST, then AVG n), the game card's board preview strip, the server's
answer (`o.av` — F4B's end card: "YOUR BEST · n · AVG n", `lines.js#bestAvgLine`). THE BOARD's FREEFALL tab is wired + HIDDEN
(`board/view.js#HIDDEN_TABS`: on the owner's phone only; the go-live moves it into `TABS`). Nothing is written to the board while the
switch is OFF.

## TRUSTED SCORING — A RUN ALONE IN A ROOM (FREEFALL LONE ROOM, Dec 2 — `docs/games/passes/freefall-lone-room.md`; the owner: `docs/games/plan.md` "FREEFALL — A RUN ALONE IN A ROOM")
- **THE BUG (the owner's own, Dec 2):** a 2-player match, the rival never passed a floor → THE REAL PLAYER COUNT (`api/report.js` — the names the
  server's replay saw PLAY) = 1 → the match is paid as a solo run (`asSoloRow`: no win, no placing) — with `rec: {}`: the PROVEN 208-floor run
  wrote no freefall-solo row, no average, no card (the XP + the streak were paid).
- **THE RULE:** a proof game's match where only ONE player really played → that player's PROVEN run counts as a PROVEN SOLO RUN — the per-run board
  (freefall-solo: all time + this week), THE AVERAGE (its floors), the cards from the server's replay (SPLASHDOWN · TERMINAL VELOCITY · ROCK
  BOTTOM), a counted play — exactly a solo cartridge run's. NEVER a win, a placing, a wins-board row, the win rate, night points from the server,
  Call the Winner (`ex.hw` dropped as before). PURE: `core/match-report.js#LONE_RUN` (an explicit list: FREEFALL · HIGH RISE · JAYWALK) +
  `#loneExtras(gid, row, result)` laid over `asSoloRow` in `api/report.js`; every other game's lone room keeps the bare solo row.
- **THE HOLD still applies:** a too-perfect run has no `sv` → `loneExtras` = null; it is HELD as any run (XP paid; no board, no average, no
  card) and its /admin row is a SOLO run's (`#loneHeld`: `so: 1` — a RELEASE writes the average + the counted play; JAYWALK's mothership never).
- **THE DAILY CEILING still applies:** the lone row carries `lr` → `core/progress.js#matchStep` treats it as a ROOM match for the ceiling — past
  the 20th counted room match of the streak day it pays nothing (`ceilingStep`), and it counts toward the 20. Its XP is a solo run's (the solo cap).
- **JAYWALK + HIGH RISE** (Group 2): their lone room dropped the per-run best the same way (the one `asSoloRow`) → the same rule: jaywalk-solo
  (+ the splits, THE AVERAGE = lanes, the replay's cards — never the mothership, a match card a solo run never earns) · highrise-solo (THE AVERAGE =
  the floors, never the tower's sort number). Tests: `tests/lone-room.test.mjs` (pure) · `tests/integration/server.test.mjs` "FREEFALL LONE ROOM".

## THE CARDS (F4A — hidden catalog; HIGH RISE S4A's pipeline: `scripts/build-freefall-cards.mjs` · `js/fx/ff-specs.js`)
| card | tier | unlocked by (the SERVER's replay only) | art |
| --- | --- | --- | --- |
| **SPLASHDOWN** `card-splashdown` | rare | reach UNDER THE HARBOR — floor 120 — in one counted run (`harbor`) | `splashdown.png` |
| **TERMINAL VELOCITY** `card-terminalvelocity` | epic | 15 floors in a row without a bounce, blazes included (`terminal`) | `terminal-velocity-v1.png` — the ORANGE fire (never `terminal-velocity.png`) |
| **ROCK BOTTOM** `card-rockbottom` | legendary | reach THE BOTTOM — floor 200 — solo or match (`bottom`) | `rock-bottom.png` |

- **THE ART:** `node scripts/build-freefall-cards.mjs "<browser>" [previewDir]` reads Grok's masters (1920 × 1080) from
  `<NS_ART_SRC>\freefall\cards\` — or the owner's delivery `Downloads\grok\freefall\cards\` — and bakes `assets/vault/ff/<art>.webp`
  (1280 × 720, 50–76 KB). **RAW ART OFF GIT: no master is in the repo**; the -b files are unused. `js/fx/ff-specs.js` = the crops + the
  hero boxes in ONE place (= the CSS `.vl-s-ff-*` / `.vl-fcm-ff-*`): the slim card's face to the RIGHT (the hero 0.78–0.79 across, clear
  of the tier gem), the left its dark ground for a 12-letter name; the full card's art set right at 80 %.
- **WIRED:** `api/_lib/catalog.js` (the three items + the achievements `splashdown` · `terminal-velocity` · `rock-bottom` on the feat
  flags — never a number), `js/vault/strip.js` (the materials — the picture alone: no layer of their own yet), `vault/hero.js` +
  `vault/layout.js`, THE LAB 231–236 + its text (`api/_lib/lab-text.js`). **HIDDEN until go-live:** nothing is awarded while the switch
  is OFF, and a collection shows only what its player owns.

## THE F3B FIXES (F4A's Group 0 — the owner's phone + the review of F3B's shots; `docs/games/passes/freefall-f4a.md`)
- **THE HAZE AFTER A BREAKTHROUGH** — measured first (`freefall-play.mjs --haze`: the ball goes through and stays on the first floor
  under it; the colour of the three floors below, read off the picture 0.3 · 0.5 · 1 s after the hit against 3.5 s after it). Found:
  the floors under THE SKYLIGHT 22–68 % darker 0.3 s after the hit, 17–32 % at 0.5 s (both looks) — **the roof's deck lies IN FRONT of
  them from the play camera and faded out over 0.8 s** → gone in 0.25 s. THE SPLASHDOWN's two causes, with the ball falling on: by day
  the haze the tower fades into was the BALL's area's, eased over a second (the speakeasy's warm haze on the harbor's pearl floors:
  brighter, less colourful) → **THE HAZE FOLLOWS THE FLOOR, never the clock**: the border in sight splits the tower — the floors above
  it fade into their area's haze, the floors below into theirs (`uFog` / `uFogB` / `uFogSeam`, strength + caustics too) — whole from the
  frame the ball goes through; and the water plane swept off the floors in 0.6 s → 0.35 s. The covering debris is short (glass dust
  0.3–0.4 s, foam + spray 0.3–0.5 s; the shards are thrown clear of the tower's column). After: every floor within 3.3 % of its settled
  colour from 0.3 s on — both looks, all three breakthroughs (a flying shard / bar crossing one point is the moment's own debris: the
  check takes the middle reading of the three floors).
- **THE SOLO "YOU HIT THE BOTTOM" BAND** was the gold band — seen in its 0.26 s fade with THE TRENCH's band a floor behind it. It now
  SNAPS in (0.09 s), stays whole to 2.05 s of its 2.2 s (`banner.js#BANNER_GOLD_MS` / `BANNER_GOLD_KEYS`) — solo + a finish alike;
  THE TRENCH's band crosses after it.
- **THE DARKNESS, look only** (timing, steps + rumble untouched): by day the step's edge is a DARKER rim of the cloud / the dark / the
  murk — no pale stripe through the big number; **THE LIGHTS ARE GOING OUT lies in the band's lane** under the number and ends 5–27 px
  above the ball's highest point (375 × 667 · 390 × 844 · 430 × 932) — a ball that lets the darkness this close has stopped: no band,
  no call is up; **the day BLAZE!** = pale letters on a dark, warm backing (it was orange on the orange flame).

## THE END-BOARD SWITCH-ON (Nov 27 — docs/games/passes/endboard.md)
The shared block went on for JAYWALK, HIGH RISE, PRISM DROP + OVERCLOCK; FREEFALL is untouched — pixel-identical to F5C on 13 A/B shots
(`Downloads\NEON\endboard\freefall-unchanged\`). The block now wears each game's accent: FREEFALL keeps F5C's pink (its FREE pink —
`css/freefall-play.css` `.ff-final .final.has-eb .eb`).

## THE RULE-SET TABLE (`tuning.js` — HIGH RISE's `rules.js` pattern)
Every rule number lives in ONE row per rule set — `RULE_SETS` (made by `makeRuleSet`, frozen, its derived `reach` + `hop` worked out).
Two rows: **`classic`** (F1 … THE WRAP — every run before Dec 1) and **`deep`** (FREEFALL ENDLESS — every new run). (MAGMA A + B: + **`magma`** · **`magma2`** — RULES_DEFAULT now `magma2`: "MAGMA B" above.) A later tuning = a NEW
row; every run ever recorded still replays on the row it was played on. **`RULES_DEFAULT` = 'deep'** (what a new run names — the phone writes
it in its proof node's `rs`; the daily's try gets it SERVER-written at its START) · **`RULES_LEGACY` = 'classic'** (what anything that names
NO set is: `createRun` with no `rules`, the judge with none, a node / try without `rs` — an old run, for ever). The names by name
(`MODES`, `GEN` …) read the DEFAULT row (the views).
- the names in `tuning.js` (`BOUNCE`, `FALL`, `DARK`, `GEN` …) only READ the classic row for the views, the sims + the tests.
- **The engine, the tower + the judge read the run's own row** (`run.R`): `createRun({ seed, mode, rules })` takes a row's id — or a
  row a sim made itself (`makeRuleSet`: a what-if run; `isRuleRow`). `resultOf(run).rules` names it.
- **The judge refuses a set it does not know** (`why: 'rules'`) — and only ever takes an ID THE TABLE holds, never a row object.

## THE FILE MAP + THE TESTS
```
freefall-play.html  css/freefall-play.css           THE TEST PAGE (F2 — prefix ff-; the site's tokens + fonts, THE SHELL's sheet)
js/games/freefall/play.js stage.js                  the page (THE DOOR, its flags, its best) · THE STAGE (the run loop, the HUD, the opening, the hold, the end)
js/games/freefall/night.js night-fx.js day-fx.js    THE SCENE (both looks): the scene · its shaders + the bloom · the day pieces (F3)      bakedtext.js   the baked big number
js/games/freefall/palettes.js banner.js             THE AREA PALETTES (pure — F3) · THE ARRIVAL BANNERS (F3)
js/games/freefall/breaks.js break-fx.js             THE BREAKTHROUGHS (F3B): the skylight, the water, the seabed, the sprites + their timelines · their shaders
js/games/freefall/best.js endscreen.js              YOUR BEST (pure) · the end card (JAYWALK's standard)
js/games/freefall/meta.js index.js director.js      THE CARTRIDGE (F4A — hidden): its meta row's re-export · the contract · the pure host step
js/games/freefall/view.js final.js lines.js         … its screen (the stage + what a run WRITES) · the podium's body · the board's lines (pure)
js/games/freefall/billboard.js                      THE BILLBOARD's painter (F5A — pure canvas; in no game's graph)      scripts/build-freefall-billboard.mjs → assets/city/freefall/billboard.webp
tests/integration/freefall-billboard.mjs            … its READABILITY PROOF in the city (local) · tests/freefall-billboard.test.mjs (static)
assets/freefall/roof/grain.webp                     THE ROOF GRAIN's detail tile (F5A — made in code: scripts/build-freefall-assets.py --only=grain)
js/games/freefall/proof.js                          THE PROOF (F4A — pure: the phone, the host, the server): the chunks, the clock, the holds' clock, the judge of a node
js/games/freefall/match.js                          THE MATCH's RULES (F4B — pure): the start (THE FIRST GO), the end, the live runs, Call the Winner
js/games/freefall/ghosts.js ghost-fx.js             THE GHOSTS (F4B): stepped conf → run, the catch-up, WATCH's playback, the rail's + the markers' maths (pure) · their layer (the balls, the x-ray, the baked tags)
js/games/freefall/matchhud.js matchsim.js           THE MATCH's HUD (the count, THE DEPTH RAIL + the rivals' names on it — FIX A retired the edge markers, the OUT card, WATCHING) · the test page's BOT ROOM (lazy — never in the cartridge)
js/games/freefall/share.js shot.js                  THE SHARE CARD (lazy — the cartridge's) · the end frame's record (pure)
js/fx/ff-specs.js  assets/vault/ff/                 THE CARDS' crops + hero boxes · their art      scripts/build-freefall-cards.mjs
js/games/freefall/sounds.js sfx.js audition.js      the sounds' table + triggers (pure) · the player · the SOUNDS list
assets/freefall/walls/ sky/ roof/ title/ fx/  audio/freefall/  the eight walls (night + day) · the rooftop's two panoramas · the roof below + its city (F3B) · the title (F3) · the flame atlas + the breakthroughs' textures (F3B) · the ten sounds      scripts/build-freefall-assets.py
(DELETED at THE GO-LIVE, Nov 28) freefall-lab.html  css/freefall-lab.css             THE LAB + its HUD (prefix ff-; self-contained: no tokens, no web font)
js/games/freefall/tuning.js                         THE RULE-SET TABLE + the classic row by name (pure, imports nothing)
js/games/freefall/tower-gen.js                      THE TOWER: buildFloor + the angle maths + the fairness checks it builds by (pure)
js/games/freefall/engine.js logic.js replay.js      THE RULES (pure — the phone AND the server): the step · the words, the seed, the areas, the ranking · the replay, the judge, the packed log
js/games/freefall/bot.js                            the sim bots          scripts/freefall-sim.mjs   the 2,000-seed table
(DELETED at THE GO-LIVE, Nov 28) js/games/freefall/lab.js graybox.js                 THE LAB's page · its three.js graybox
api/_lib/freefall.js                                THE JUDGE's server half (pure; F4A: wired into /api/report — verifyRun · freefallSolo · THE SWITCH)
tests/freefall-engine.test.mjs (25) · freefall-tower.test.mjs (11) · freefall-server.test.mjs (8) · freefall-sim.test.mjs (9) · freefall-lab.test.mjs (DELETED at THE GO-LIVE; was 5 — the static half) · freefall-play.test.mjs (16 — F2 + F3 + F3B, static)
tests/freefall-proof.test.mjs (6 — F4A: the chunks, the judge of a node, the holds, both clock bounds, hostile nodes) · freefall-cartridge.test.mjs (8 — F4A: the registration, the director, the server's result, THE SWITCH, the cards, the board + AVG)
tests/integration/e2e-freefall.mjs (53 — F4A, the emulators: the hidden cartridge end to end) · rules.test.mjs "FREEFALL F4A" (the ff node) · server.test.mjs "FREEFALL F4A" (the report, the switch OFF / ON)
tests/integration/freefall-play.mjs (152 — the browser: the test page, both looks; --f3b · --f4a (Group 0's 18) · --haze (measure only) · --look · --perf · --stutters)
tests/freefall-match.test.mjs (9 — F4B: the steps, the judge of a match == the live runs on 8-player sims, hostile match logs, Call the Winner, THE GHOSTS, WATCH's exact playback) · freefall-share.test.mjs (7 — F4B: the card)
tests/integration/e2e-freefall-match.mjs (F4B, the emulators: a real 3- + 8-player match end to end) · freefall-share.mjs (the card from REAL end frames) · rules.test.mjs + server.test.mjs "FREEFALL F4B"
tests/integration/freefall-play.mjs --f4b (the frame bar · the bot room: ghosts, rail, markers, WATCH) · --perf8 (60 fps with 8 ghosts, every tier, 1× + 4× CPU, both looks) · --look --scenes=match,end,framebar
tests/integration/freefall-lab.mjs (DELETED at THE GO-LIVE; was 57 — the browser: real drags at 390 × 844 + 375 × 667 · 430 × 932 · 1440 × 900; scripts/serve.mjs is enough) · kit/page-loads.mjs (/freefall-lab)
```

## COMING
**F5C (Opus) — the tie-break, the edge markers, the rival OUT sound + callout, LAST ONE STANDING, HOW TO PLAY, the mix + the credits**
(the owner, Nov 27 — TIES for first = who reached their final floor first, then more blazes, then a draw; F5B built the fixes, THE WATER
SWAP + the end screens' FINAL SHAPE). Then the review (Opus, + Grok's review cross-checked), the fix pass, the go-live (`playable:
true` · `FREEFALL_COUNTS = true` · the public board tab · HOW TO PLAY · the site's Credits group — every source is CC0:
`assets/freefall/CREDITS.md` · `audio/freefall/CREDITS.md`; **the CITY chat installs the sign + THE BILLBOARD**). THE DAILY (later, the
dailies chat): three tries all day, the best counts; **THE PAUSE IS ALLOWED in a daily** (the owner, Nov 26 — "THE PAUSE IN DAILIES",
above). Open questions for the owner: `docs/games/passes/freefall-f5a.md` "OPEN FOR BEN".

## MODULE NOTES (moved FREEFALL FIX A, Nov 27)

The long comments of FREEFALL's cartridge modules, moved here VERBATIM so the cartridge carries code, not history (THE FIX PASS PART A, Group 0 — the review's M3: FREEFALL's budget line had 1.4 KB left). Each moved block keeps its FIRST line in the code, marked `(→ §n, docs/freefall.md MODULE NOTES)`; §n counts per module. A pass that changes the code next to a block updates it here (and keeps the code's own comment short).

### js/games/freefall/bakedtext.js (GONE — FIX D: the GL HUD's digit atlas, hudgl.js)

**§1** (above ``)

```js
// FREEFALL — THE BAKED NUMBER (F2 — docs/freefall.md "THE BAKED HUD"; HIGH RISE's bakedtext.js, its S5 EFFECTS REBUILD): a glowing number
// repainted at every floor makes the browser re-rasterise its text-shadow's blur — the owner's iPhone A/B in HIGH RISE named it the
// first cost over the game. SAME LOOK, no blur in play: each digit is drawn WITH ITS GLOW ONCE (from the number's own computed style —
// its font, colour, every text-shadow: the CSS stays the one source of the look, the gold included) into a small bitmap; a floor then
// only COPIES the 1 – 3 digits' bitmaps into ONE canvas over the number (drawImage — no blur, no text layout). The digit boxes
// underneath keep the layout + the reading (aria-label) with transparent, shadowless text. A style change (gold, a resize) picks another
// baked set; the plain + the gold one are WARMED behind the opening (stage.js) — nothing is baked in a live frame.
// DOM + canvas only — no rules, nothing counts.
```

### js/games/freefall/banner.js

**§1** (above `import { h } from '../../ui/dom.js';`)

```js
// FREEFALL — THE ARRIVAL BANNERS (F3 — docs/freefall.md "THE ARRIVAL BANNERS"): on reaching an area a band crosses the screen — "THE
// SPEAKEASY" big, "FLOOR 80" under it — for 1.6 s. F3B (the owner): the band lies UNDER THE BIG NUMBER (it never covers a floor below the
// ball), and THE BOTTOM's is GOLD ("YOU HIT THE BOTTOM"). NIGHT = a dark band between two thin pink rules, white words in a pink glow;
// DAY = a frosted pale band, navy words (the stylesheet: .ff-banner — the CSS is the one source of the look).
// BAKED TEXT (bakedtext.js's way — HIGH RISE's lesson): a band's two lines are drawn WITH THEIR GLOW ONCE into a canvas of its own.
// F3B — THE STUTTERS: EVERY band of a run is its OWN NODE, built + baked BEHIND THE OPENING (the stage prepares the areas' six + the
// trench's first lap at a restart; they are KEPT — the next run builds nothing) and kept PAINTED (a node at rest is all but clear, never
// hidden: its layer is already on the GPU). AN ARRIVAL TOUCHES NO DOM: it runs one Web Animations one-shot (opacity + transform) on the
// band's own node — no text written, no class turned, no canvas swapped, nothing laid out. Only a later trench lap's band (281 · …) is
// built in a run, between two arrivals. The words stay in each node for the bake's measure (transparent under the canvas); a reader
// hears the arrival from the list's own live line, written a moment AFTER the band is up. DOM + canvas only — no rules, nothing counts.
```

### js/games/freefall/best.js

**§1** (above ``)

```js
// FREEFALL — YOUR BEST (F2 — docs/freefall.md "YOUR BEST"; HIGH RISE's best.js pattern): PURE (no DOM, no storage — the page hands the
// numbers in). YOUR BEST = a GOLD TAPE round the tower at your best floor (night.js#setBest — in sight when you are within nine floors
// of it) + the line at the top of the screen. The landing that takes the ball PAST it (the floors passed = best + 1) is the crossing:
// NEW BEST, once a run. A first-ever run has no best: no tape, no line. (F2: the best is THIS PHONE's — nothing counts yet.)
```

### js/games/freefall/break-fx.js

**§1** (above ``)

```js
// FREEFALL — THE BREAKTHROUGHS' SHADERS (F3B — docs/freefall.md "THE BREAKTHROUGHS"; breaks.js builds the pieces, night.js owns the ONE
// scene). GLSL text only: no three.js, nothing runs here. A VIEW's: the rules never read any of it. Everything is written in LINEAR light
// and ends in three's own colour-space chunk; every material carries `uBloom` (1 = the bloom pass: only what GIVES light is drawn) and
// reads `uDay` (ONE scene, both looks). A picture's rows: `uFlip…` = 1 when its top row is at t = 0 (an ImageBitmap) — the scene's rule.
```

**§2** (above `export const BURST_V = /* glsl */'`)

```js
// ---- THE SPRITES (a FIXED pool of quads, flown HERE — the tiers trim how many are shed, never the pool): dust + foam + mist (soft
// clouds), plankton + sediment + a firework's stars (a soft dot), bubbles (a ring), sand + spray (specks), a glint, the impact's burst —
// Kenney's Particle Pack (assets/freefall/fx/burst.webp: 4 × 2 cells). A sprite = its start (aO), its throw (aV), aT (its birth, its
// life, its size at birth → at its end), aK (its cell, its gravity, its drag, a seed), aM (how far it swirls, its spin), aC (its
// colour + how much it COVERS: 1 = a cloud that hides what is behind it, 0 = pure added light).
```

**§3** (above `export const FRACT_V = /* glsl */'`)

```js
// ---- A PANE THAT BREAKS (the skylight's glass · the seabed that cracks open): ONE instanced mesh of TRIANGLES — the pieces it will break
// into, laid out once round the point of impact (breaks.js#fractureGeo). At rest they ARE the pane (one draw call, intact); the CRACKS are
// drawn along the very lines it will break on (a piece's own edges — its barycentric coordinates), racing out from the impact; then each
// piece flies: its throw, its tumble, gravity — nothing is stepped on the CPU. aP0 · aP1 · aP2 = a piece's corners in the pane's plane,
// aV its throw, aR its tumble (axis + spin), aD (the delay before it lets go — the crack front reaches it —, a seed).
```

**§4** (above `export const WATER_V = 'varying vec3 vW; varying vec4 vClip; void main`)

```js
// ---- THE WATER (THE SPLASHDOWN — floor 120): a real plane across the shaft. F5A — THE WATER SURFACE REBUILT to the owner's two targets
// (Downloads\NEON\freefall\ff-water-target-night.png · -day.png; docs/freefall.md "THE WATER"): everything is worked out HERE, in the
// shader — Water 001's normal map is no longer read (two layers of it read as crinkled foil / an oil slick on the phone).
//   · THE SWELL: four long, slow waves on a warped ground (their slopes) — large, smooth, slow; flatter with distance
//   · NIGHT: deep TEAL-NAVY, a soft lift toward the far edge; the speakeasy's own lights as long BROKEN VERTICAL STREAKS — a streak's
//     colour is the COLUMN of the wall painting above it (the mirrored ray's angle on the shaft's cylinder, read soft down the whole
//     column: amber under a lamp, pink / violet under a neon strip), broken into dashes by the swell, fading with distance from the wall;
//     small pink / cyan glints; a few glowing cyan PLANKTON specks. NEVER the tower's floors mirrored (gold floors in dark water were
//     the BROWN blob) — the ball alone: a soft pink-white streak of light.
//   · DAY (F5C): a saturated OCEAN BLUE deepest at the bottom of the screen, AMBER streaks under the wall lamps (NIGHT's way), a few glints
//     riding the swell's crests, the far edge sinking softly into the wall, foam round the pillar only, the ball's soft pink glow.
// The plunge: a RING WAVE runs out from the impact; then THE WATERLINE sweeps up the screen (uLine, a wavy line in screen space — the
// camera dips under) and below it the plane is gone: the world under the surface shows (unchanged).
```

### js/games/freefall/breaks.js

**§1** (above `import * as THREE from 'three';`)

```js
// FREEFALL — THE BREAKTHROUGHS (F3B — docs/freefall.md "THE BREAKTHROUGHS"): THE SKYLIGHT (floor 40, the rooftop → the offices) · THE
// SPLASHDOWN (floor 120, the speakeasy → under the harbor) · THE BOTTOM (floor 200 — the seabed; SOLO: it cracks open into THE TRENCH ·
// MATCH + DAILY: their finish). A VIEW ONLY: the rules never change, the clock never stops, no slow motion — the pieces read the run's
// EVENTS (the `area` event's tick is the tick the ball leaves the floor above) and the run's own clock, and play at full speed.
// The pieces are REAL 3D, in the ONE scene night.js owns (their shaders: break-fx.js), each drawn only while its floor is near:
//   · a pane that breaks (the skylight's glass · the seabed) = ONE instanced mesh of the triangles it breaks into (fractureGeo) — intact
//     at rest, the cracks along its own break lines, then the pieces fly in the shader
//   · the skylight's frame + neon tubes (instanced boxes), the roof's deck round it · the water (a normal-mapped plane) · the seabed + rocks
//   · THE SPRITES: a FIXED pool of GPU particles (dust, foam, bubbles, plankton, sediment, a firework's stars) — the tiers trim how many
//     are shed, never the look's shape; the sparks ride night.js's own streak pool
// ZERO GARBAGE IN PLAY (HIGH RISE's LAG RULES): update() + the emitters write into typed arrays made once; no object is made in a frame.
```

### js/games/freefall/day-fx.js

**§1** (above ``)

```js
// FREEFALL — THE DAY LOOK's SHADER PIECES (F3 — docs/freefall.md "THE DAY LOOK"; night.js builds the ONE scene both looks share, night-fx.js
// holds the materials — each reads `uDay` and takes the piece below for its day half). GLSL text only: no three.js, nothing runs here.
// The owner's targets: Downloads\NEON\freefall\ff-day.png (UNDER THE HARBOR by day) + freefall-mocks-day.jpg. Everything is written in
// LINEAR light (a hex colour is its linear value here).
```

### js/games/freefall/director.js

**§1** (above `import { cleanSettings } from './meta.js';`)

```js
// FREEFALL — THE DIRECTOR (F4A — docs/freefall.md "THE CARTRIDGE"; HIGH RISE's S4A director is the pattern): the PURE host step. THE GAME
// FRAME: id, matchId, participants, phase (+ phaseStartAt). THE 3 S RULE: every patch here moves `phase` — a step never needs to land twice.
// The host holds no private state: any phone that becomes host continues from the database (the proof nodes).
// F4B — THE MATCH (2 … 8 players, ONE ball each down the SAME tower — HIGH RISE's director is the pattern): count (3 · 2 · 1) → play → final.
//   · GO: every phone writes its proof node's `go` in the count's last 2 s; THE FIRST GO (core/proof.js#firstGo — final the moment it
//     lands) picks the seed + sets tick 0 (that time + match.js#GO_LEAD_MS) for everyone. The step count → play writes them into the game.
//     No GO anywhere (no signal, the rules not published) → the match plays UNPROVEN: a seed of its own, never counted.
//   · THE END: every player's run has ended — their node says `e`; a player gone silent (a dead phone) is waited for: online →
//     IDLE_OUT_MS (the darkness has ended that run by then), offline → + DROP_WAIT_MS (THE DROPPED SIGNAL) — or the 3:00 cap + a grace.
//     The results are THE JUDGE's replay of each player's log (proof.js#judgeMatch), never their claim.
// F4A — THE SOLO RUN: no count — `play` from the start; the run's
// own clock starts at the PLAYER's GO (their proof node's server timestamp — the seed is picked from it: logic.js#seedOf, never game.seed).
// THE END: the player's node says `e` (written once, right behind the last chunk — a SIGNAL: the result is THE JUDGE's replay of the
// node, proof.js#judgeSolo — never a number the phone claims).
```

### js/games/freefall/endscreen.js

**§1** (above `import { h } from '../../ui/dom.js';`)

```js
// FREEFALL — THE END SCREEN's BODY = JAYWALK'S STANDARD (F2; F4B — THE LOGO HEADER: docs/freefall.md "THE END SCREEN"; HIGH RISE's
// endscreen.js is the pattern). ONE builder for the test page's own card and the cartridge's body inside the console's podium frame — top
// to bottom (the owner's approved mock, Nov 26):
//   THE HEADER = THE LOGO — title-05's lettering (the opening's own WebP, its alpha) centred, ~58 % of the card's width (≈ 226 pt at 390 —
//     never under 210: the script must read) + the mode under it in small teal caps (SOLO · MATCH; DAILY later). In the cartridge the logo
//     sits in the console frame's own header slot (view.js puts `endLogo` there); the test page's card wears it itself.
//   the CAUSE — big neon words, up to two lines, in FREEFALL's TEAL (the colour IS the letter); YOU HIT THE BOTTOM = GOLD.
//     NEVER RED: red is danger on the tower and nothing else, anywhere.
//   THE FLOOR NUMBER, huge — the one WHITE hero, a hot-pink glow — and FLOORS under it
//   YOUR BEST 88 · AVG 62 in gold (F5C: a NEW BEST = NEW BEST · 141, celebrated — the AVG then on its own quiet line) + ONE small line:
//     12 BOUNCES · 3 BLAZES · BEST RUN 9
// THE TABLE's slot follows (YOUR TABLE — final.js); THE FOOT is the caller's (the console's universal footer · the page's own copy of it:
// PLAY AGAIN · SHARE | HOME). No stats strip, no pills. A VIEW's helper: DOM only — no rules, no storage, no fetch.
```

### js/games/freefall/engine.js

**§1** (above `import { TURN, GAP, RED, MODE_IDS, MAX_LOG, HARBOR_FLOOR, BOTTOM_FLOOR`)

```js
// FREEFALL — THE ENGINE (F1 — docs/freefall.md "THE ENGINE"): THE ONE RULE — the same seed + the same INPUT LOG = the exact same run on
// any phone and on the server (REPLAY = LIVE). FIXED-STEP TICKS (tuning.js#TICK_HZ = 60 a second); THE ONLY INPUT is THE INPUT LOG: the
// tower's angle A at the ticks it changed — [{ t, a }], the ticks rising, A held between. The run is EVENT-DRIVEN (HIGH RISE's way): it is
// a sequence of LANDING TICKS — on a landing the slice under the ball AT THAT TICK decides (SAFE → a bounce · GAP → a fall · RED → out);
// between two landings only THE DARKNESS moves, at ticks the engine knows exactly — stepTo jumps from one to the next (a judge's replay
// costs one step a landing, not one a tick). The phone's live run and the server's judge run THIS code.
// PURE: no DOM, no three.js, never Math.random / Date / performance / a frame clock; integers + Math.floor / Math.imul only (no float).
```

### js/games/freefall/final.js

**§1** (above `import { h } from '../../ui/dom.js';`)

```js
// FREEFALL — THE END SCREEN's BODY in the cartridge (F4A · F4B — docs/freefall.md "THE END SCREEN"; HIGH RISE's final.js is the pattern):
// the BODY inside the console's podium frame (ui/final.js owns the frame: its header slot — THE LOGO, put there by view.js —, the XP box,
// THE UNIVERSAL FOOTER: PLAY AGAIN · SHARE | HOME · a match: REMATCH · ROOM | SHARE). ONE builder with the test page's card (endscreen.js):
// F5B — THE FINAL SHAPE (the owner, Nov 27 — docs/freefall.md "THE END SCREENS"): SOLO = the logo · SOLO (the frame's header — view.js) ·
// the CAUSE · THE FLOOR NUMBER + FLOORS · "YOUR BEST · n · AVG n" (a NEW BEST: the AVG on its own line) · THE END-SCREEN BOARD (the
// console's shared block — ui/end-board.js, FREEFALL's END_BOARD: the world's top 3 / YOUR TABLE) · the universal foot. A MATCH = the logo
// · MATCH · the cause · the number + FLOORS · YOUR BEST · AVG · the match's TOP 3 (the same block) + "YOU · 5TH · 49 FLOORS" from 4th down ·
// REMATCH · ROOM | SHARE. No WOULD COUNT line (it took room; the server's answer is kept on the body's `data-would` for the checks), no
// stats line, no per-player cause line. Everything from THE JUDGE's own row (director.js), then the SERVER's answer for this match
// (profile/queue.js's outcome — counting ON: NEW BEST / YOUR BEST + AVG). /api down = just the floor.
// THE SHARE CARD is DRAWN + ENCODED while the end screen is read (share.js — the picture alone at the tap). No pills, no emoji, no dev text.
```

### js/games/freefall/ghost-fx.js

**§1** (above `import * as THREE from 'three';`)

```js
// FREEFALL — THE GHOSTS' LAYER (F4B — docs/freefall.md "THE GHOSTS"): what a rival LOOKS like on my tower. Its own small scene, drawn
// AFTER the picture (and its bloom) over the SAME depth buffer:
//   · THE BALLS — ONE instanced sphere, see-through, in the player's colour: a bright rim, a faint fill, and a DARK outer edge (it reads on
//     pearl / gold / lavender day floors and on the water as on the night's neon)
//   · X-RAY — the SAME instances drawn again where the tower HIDES them (the depth test turned round): a soft outline + a faint fill on
//     top — a ghost behind a floor or the pillar is never lost
//   · THE NAME TAGS — ONE instanced quad over everything, each a row of an atlas BAKED ONCE at the screen's own sharpness (full 3×): the
//     name in the player's colour on a dark rim; set to whole device pixels (crisp), pushed away from MY ball, stacked when two would overlap
//   · near MY ball (≈ a floor) a ghost fades to an OUTLINE with no tag — my own ball is always on top (it wrote the depth)
// ZERO GARBAGE IN PLAY: `place()` writes typed arrays made once; the atlas is baked at the count (never in a run, unless a name changes).
```

### js/games/freefall/ghosts.js

**§1** (above `import { createRun, stepTo, setAngle, isOver } from './engine.js';`)

```js
// FREEFALL — THE GHOSTS (F4B — docs/freefall.md "THE GHOSTS"; JAYWALK's ghosts.js is the pattern: STEPPED conf → run). PURE (no DOM, no
// three.js, no clock of its own). In a match everyone falls down the SAME tower, so a rival = their own input log through the SAME engine:
// their proof node's chunks (rooms/{CODE}/ff/{matchId}/{uid}/c — each chunk read ONCE as it lands).
//   · THE CONFIRMED RUN (`conf`): their LANDED moves, in order, stepped to the tick of the last one — nothing assumed.
//   · THE DRAWN RUN (`run`): from the confirmed run on to THE WORLD's TICK with their tower's ANGLE HELD (no new move assumed), the ball
//     bouncing / falling by the rules. A step that would take them OUT — or over THE FINISH — is NOT taken until their own end (`e`)
//     says so: a ghost never dies on this screen and stands up again when a late chunk lands.
//   · A LATE CHUNK = A QUICK CATCH-UP ARC, never a teleport: when confirmed news moves where they are drawn, the old place is eased into
//     the new one (CATCH_MS + a little per floor, ≤ CATCH_MAX_MS).
//   · WHERE THEY ARE DRAWN: on their REAL floor, over the SAME slice — at the world angle (the ball's angle − their tower's) + MY tower's:
//     `ghostPhi`. They turn with MY tower. They never collide with anything.
// And what a player SEES of them beside the ball itself: THE DEPTH RAIL (everyone's dot by depth), THE EDGE MARKERS (a ghost more than
// MARK_FLOORS below / MARK_UP above: "MIA ↓12" / "↑3"), WATCH THE LEADER (after an out — a delayed, exact playback: `createWatch`).
// ZERO GARBAGE IN PLAY: stepGhost + the rows fill kept records; a run's state is copied field by field (never a new object a frame).
```

### js/games/freefall/index.js

**§1** (above `import { createGame, nextStep, nextRun } from './director.js';`)

```js
// FREEFALL — THE CARTRIDGE (F4A — docs/freefall.md "THE CARTRIDGE"; the contract: js/games/contract.js, docs/cartridge.md; HIGH RISE's
// S4A cartridge is the pattern). BEING BUILT — HIDDEN: config.js GAMES `playable: false` + `preview` = THE OWNER'S LIVE TEST only (his
// phone's PLAY shelf / his room's list: FREEFALL · TEST); nobody else is offered it, a start from another phone is refused. NOTHING COUNTS:
// THE SWITCH (api/_lib/freefall.js#FREEFALL_COUNTS) is OFF — the server judges the run and answers what it WOULD award.
// F4A = THE SOLO RUN: the stage (stage.js — the SAME module /freefall-play mounts) in the console's frame, the proof written as you play
// (view.js → rooms/{CODE}/ff/{matchId}/{uid}), the end screen's body (final.js), PLAY AGAIN = the console's INSTANT AGAIN.
// F4B = THE MATCH (2 … 8 players — a room THE OWNER hosts while the game is hidden; docs/freefall.md "THE MATCH"; HIGH RISE's is the
// pattern): the SAME tower for everyone (THE FIRST GO), each player's own proof node, the rivals' GHOSTS + THE DEPTH RAIL, out = Call the
// Winner + WATCH THE LEADER, THE FINISH at THE BOTTOM (floor 200), the 3:00 cap, the podium, REMATCH; the server replays every player's run.
```

### js/games/freefall/match.js

**§1** (above `import { CALL_MS, callBonus } from '../../core/playlist.js';`)

```js
// FREEFALL — THE MATCH's RULES (F4B — docs/freefall.md "THE MATCH"; HIGH RISE's match.js is the pattern, JAYWALK's start number for number):
// ONE ball each down the SAME tower (THE FIRST GO's seed, the server's time), 2 … 8 players; ONE life, NO holds (a hidden page runs on);
// THE FINISH = THE BOTTOM (floor 200: MADE IT) or the 3:00 cap, whichever first; the deepest wins, then the earlier tick. The results are
// REPLAYED from each player's own input log (the proof node rooms/{CODE}/ff/{matchId}/{uid}) — never a number a phone claims.
// PURE (no DOM, no clock) — the phones, the host's director AND the server agree. Its own module: logic.js stays what THE LAB loads.
```

### js/games/freefall/matchhud.js

**§1** (above `import { h } from '../../ui/dom.js';`)

```js
// FREEFALL — THE MATCH's HUD (F4B — docs/freefall.md "THE DEPTH RAIL" · "THE MATCH"): the DOM over the scene in a match — 3 · 2 · 1 + the
// names · THE DEPTH RAIL (a thin glowing rail at the right edge: everyone's dot by depth, mine larger, out = a crossed dot, THE BOTTOM
// marked at its foot — HIGH RISE's altimeter turned upside down) · THE EDGE MARKERS (F5C — the owner: a rival five floors below / two above:
// "MIA ↓12" ONE line each, bigger, in the player's own colour, at the screen's EDGE on the side of the tower they really are — left or
// right; below → the lower band, above → the upper band; never stacked small text at the bottom centre) · the last half minute's clock · the OUT card · the WATCHING line. WRITTEN ONLY WHEN SOMETHING CHANGES (a dot
// moves by ONE transform; a marker's words are set only when they differ) — never in a frame that changed nothing; no pills.
```

### js/games/freefall/night-fx.js

**§1** (above `import * as THREE from 'three';`)

```js
// FREEFALL — THE SCENE's SHADERS + THE BLOOM (F2: THE NIGHT LOOK · F3: every material reads `uDay` and takes its day half from day-fx.js —
// docs/freefall.md "THE NIGHT LOOK" + "THE DAY LOOK"; night.js builds the ONE scene both looks share). HIGH RISE's way
// (js/games/highrise/night-fx.js): three.js core only — no add-on, no post-processing library; everything is written in LINEAR light and
// ends in three's own colour-space chunk. Every material carries `uBloom` (1 = the bloom pass: only what GIVES light is drawn).
```

**§2** (above `export const WALL_V = /* glsl */'`)

```js
// ---- THE SHAFT (the backdrop — drawn into a HALF-RES target, then copied up: a wall is soft by nature). A screen-filling quad: each
// pixel's ray meets THE WALL — a cylinder round the tower's axis, seen from outside through its near side (the far inside face) — and
// reads the area's painted wall there (seamless: it wraps round the shaft and repeats down it). Two walls cross-fade BY DEPTH at the seam
// between two areas (the next area's wall is seen coming up from below). THE ROOFTOP has no wall: the open night sky + JAYWALK's
// skyline painting on the horizon. THE GLOW rises from the shaft's bottom (pink → violet); THE DARKNESS: above its line the wall is out.
```

**§3** (above `export const SKY_V = 'varying vec2 vS; void main() { vS = position.xy;`)

```js
// ---- THE ROOFTOP's SKY = FREEFALL's OWN PANORAMA, AT FULL RESOLUTION (the add-on, Nov 26 — the owner: JAYWALK's skyline stretched round the
// compass in the half-res pass was blurry, blocky windows). A screen-filling quad over the half-res wall, drawn ONLY while the rooftop is
// on screen (the opening + floors 0–39): each pixel's ray reads the 3072 × 1024 panorama (a 360° picture; mipmaps + anisotropy; it
// repeats on u — u = 0 and u = 1 match) — shown across uSpanAz of the compass so a texel is never stretched past ~1.3 screen pixels on a
// phone at 3×; the city's horizon near eye level from the top floor, the buildings in the lower part — ONE horizon height for both looks;
// it rises a little as the ball goes down (uRise: the ball sinks between the buildings). Under its foot: by night the dark roof + the
// glow, by day the open air + soft clouds. Where the next area's wall begins (the seam, a world height) it fades out: the wall is under
// it. THE DARKNESS reads here as on the walls (above its line: the lights out · by day THE STORM CLOUD). A red pixel leans to pink.
```

**§4** (above `export const SLICE_V = /* glsl */'`)

```js
// ---- THE SLICES: ONE instanced mesh for every solid slice in sight. A slice = a wedge of the ring (aE = its own coordinates: across the
// wedge −1 … 1 · from the pillar 0 … 1 out to the rim · the face: 0 top, 1 the outer wall, 2 a cut side · down the wall 0 … 1).
// Per slice: aI = (its angle on the floor, its floor's height, how far it stands PROUD — red only —, its kind: 0 safe · 1 red · 2 red
// that MOVES) · aC = (its colour, its alpha) · aF = (a white flash, a red WARNING — the moving red steps here next —, cracked, it flies
// outward: a floor just passed).
```

**§5** (above `export const LIGHT_V = /* glsl */'`)

```js
// ---- THE LIGHTS (one instanced quad, added light): aP = (its place, its half size) · aQ = (its kind, its strength, stretch up — a
// trail's length —, a seed) · aC its colour. Kinds: 0 a round glow (the ball's halo) · 1 THE TRAIL (a flame rising from the ball: wide
// at its foot, a point at its tip, flickering) · 2 THE MARK on the floor (flat: where the ball's centre comes down — a hot point in a
// thin ring) · 3 a PUNCH (flat: a ring of light running out from a shatter; aQ.z = its age 0 … 1)
```

**§6** (above `export const FLAME_V = /* glsl */'`)

```js
// THE FLAMES: billowing flame SPRITES (Kenney's Particle Pack — assets/freefall/fx/blaze.webp: two flames, the hot speckle, the smoke),
// flown HERE (a flame = its start, its drift, (its birth, its life, its size, its seed)): it swells as it ages, swirls off its line
// (a curl of sines by its own seed), turns from flame to smoke, cools down the ramp. Light that covers a little (the bands stay). A FIXED pool: the tiers trim how
// many are lit at once, never the pool.
```

### js/games/freefall/night.js

**§1** (above `import * as THREE from 'three';`)

```js
// FREEFALL — THE SCENE: THE NIGHT LOOK (F2) + THE DAY LOOK (F3 — ONE scene, a LOOK: `setLook('day' | 'night')`, read LIVE; every material
// carries `uDay` — night-fx.js + day-fx.js; docs/freefall.md "THE NIGHT LOOK" · "THE DAY LOOK"): the tower on three.js 0.160 (the page's import map, its
// READABLE build — HIGH RISE's LAG RULES 7) with our own shaders (night-fx.js): the slices in ONE instanced mesh (only the floors in
// sight), the pillar, the ball + its lights, THE BLAZE's trail, a shatter's shards + sparks, YOUR BEST's gold tape, THE SHAFT behind it
// all (the area's painted wall, drawn at half resolution), the half-res bloom (tier 2).
// A VIEW: it reads the run + its EVENTS (engine.js) and eases the ball between two landings itself — it never writes them; the rules
// never import it. ZERO GARBAGE IN PLAY (HIGH RISE's LAG RULES): a frame makes no objects — the instances are written into typed arrays
// made once, the floors in sight live in a ring of records written INTO (tower-gen.js#floorInto), every uniform is a kept object.
```

**§2** (above `const fa = areaIndex(run.floor), fn = fa + 1 < AREAS.length && AREAS[f`)

```js
// THE LOOK's own (F3 — by day): the haze the tower fades into (the ball's area's — it eases across a border), THE CAUSTICS on the slices
// UNDER THE HARBOR (tier 0: on the wall only), THE MOTES (bubbles · drifting particles · dust — the area's kind fades out, the next in)
// F4A — THE HAZE FOLLOWS THE FLOOR, never the clock (the owner's phone: by day the floors 1–3 floors past the splashdown were ~20 %
// less colourful + brighter — the old area's haze, eased over a second, still lay on the new area's floors): the border in sight
// splits the tower — the floors above it fade into THEIR area's haze, the floors below it into theirs (as the palettes: a floor wears
// its own area's). Full colour + contrast from the frame the ball goes through.
```

### js/games/freefall/proof.js

**§1** (above `import { judgeRun, unpackLog, isHold, packMove } from './replay.js';`)

```js
// FREEFALL — THE PROOF (F4A — docs/freefall.md "THE PROOF"; HIGH RISE's `hr` node is the pattern: js/games/highrise/proof.js). PURE — the
// phone, the host's director and the SERVER run this file. A run is counted ONLY from its PROOF NODE:
//   rooms/{CODE}/ff/{matchId}/{uid} = { go (the SERVER's time, written ONCE at GO — the seed is picked from it: logic.js#seedOf; tick 0 =
//     go + START_LEAD_MS), c/{i} = { s: that chunk of THE PACKED INPUT LOG (replay.js#packLog's own text, cut between two events), at: the
//     SERVER's time it ARRIVED } (append only, i 0 … 9999, ≤ 400 chars), h/{0 … 2} (a HOLD's way back — the SERVER's time the 3 · 2 · 1
//     began: the run goes on RESUME_LEAD_MS after it, at the hold's own tick), e { f, t, w } (the run's end, once — a SIGNAL for the
//     host's step: never read as a score), k (Call the Winner — F4B's match) }
// THE INPUT LOG = the ticks the tower's angle CHANGED at (never a tick it stood still) + THE HOLDS (solo only), packed.
// WHAT GOES UP WHEN (the writer): an entry is FINAL — the engine can never change or drop it again — once a landing at or after its tick
//   is decided (engine.js#turn: a later move counts after it), once the run is held at or after it, or once the run is over. Only final
//   events are sent: a landing comes every 0.6 s at most, so nothing waits long.
// THE JUDGE (judgeNode) = the chunks → the log + its clock → THE SPEED CHECK both ways + THE DROPPED SIGNAL + THE HOLDS' own clock →
//   replay.js#judgeRun (the SAME engine the phone ran). A phone's claimed floor is never read — there is no field the judge takes one from.
```

**§2** (above `if (base[k.s1] + (k.t1 - T[k.s1]) * MS > k.at + CLOCK.ahead * MS) retu`)

```js
// (AHEAD of its own segment's clock. In the run's FIRST segment: a log made in advance — refused. PAST A HOLD (the fresh-eyes review's
//  HIGH): the way back's stamp is not the moment the run went on — the phone got no answer, went on by its own clock, and the write
//  landed when the line was back: the events past that hold have no clock they can be held to → the run is CUT at that hold, as with
//  no stamp at all. Nothing is gained by it: the part before the hold was checked on its own segment's clock.)
```

### js/games/freefall/replay.js

**§1** (above `/** ONE move as the packed log writes it — after the event at tick 'pt`)

```js
// ---- THE PACKED LOG (F4's run node): event after event, no separator between them —
//   A MOVE:  [ '.' + the ticks since the event before (base 36) ]  — left out when it is 1 (a drag logs tick after tick); the first event counts from tick −1
//            '+' | '-'                                             — the way the tower turned
//            the units it turned (base 36, 1 … 2048)               — the SHORTEST way from the angle before
//   A HOLD (F2):  '!' + the ticks since the event before (base 36; "0" = at the tick of the move before it)
// ".c+2r+1k-3.a-z" = tick 11: +99 · tick 12: +56 · tick 13: −3 · tick 23: −35. "…-z!4+5" = … a hold at tick 27, then tick 28: +5.
// CANONICAL: packLog(unpackLog(s)) === s, nothing else unpacks.
```

### js/games/freefall/shot.js

**§1** (above ``)

```js
// FREEFALL — THE RUN's FRAME (F4B — docs/freefall.md "THE SHARE CARD"; HIGH RISE S5's shot.js is the pattern): the picture of the moment a
// run ended (the red's burst round the ball · the darkness on the ball · the seabed's impact, gold · the bell), kept on THIS phone until
// the next run. The stage takes it (stage.js — a beat after the end, per cause; F5A: the picture is STAGED — the moment a beat BEFORE the
// end, drawn once more for the card alone: night.js#shot, the numbers below), the share card draws it (share.js). Pure state + numbers:
// no DOM, no fetch, nothing that counts.
```

### js/games/freefall/sounds.js

**§1** (above `/** a sound: 'file' in audio/<dir>/, played at 'rate', 'gain' into the`)

```js
// FREEFALL — THE SOUNDS' TABLE (F2 — docs/freefall.md "THE SOUNDS"; the files: audio/freefall/ + CREDITS.md — its own all CC0; two are JAYWALK's — NEW BEST is CC BY 4.0, TommasoMotteran: FIX C N4).
// PURE, no imports (the unit tests read it; sfx.js plays it): every sound, its words in the SOUNDS list, its file + folder, its gain into
// the limiter, its PRIORITY. THE PICKS ARE THE OWNER's (take A of each).
// THE TRIGGERS (cuesOf — the engine's events → the sounds):
//   bounce       every landing on solid ground — SOFT, the note as recorded, never the same twice (± 1.5 dB)
//   whoosh + THE NOTE UP ITS SCALE   every CLEAN fall through a gap: the bounce's one note pitch-shifted in code, a step higher each
//                clean floor in a row (do re mi so la do′ re′ mi′ — holding at the top), back to the first note after a bounce
//   blaze        THE BLAZE lights · shatter  a slice shatters · crack (the crash, short + high + quiet)  the landing right after a
//   shatter came down on red (saved) · crash  out on red · lights-out  out in the dark · bottom  THE FINISH (ready for F3)
//   area-arrive  the ball enters an area · new-best  the fall that passes YOUR BEST   (the stage's: it knows the best)
//   F3B — THE BREAKTHROUGHS: skylight (floor 40: the glass breaks) · splashdown (floor 120: the plunge) · bottom (floor 200: the ball hits
//   the seabed — SOLO too now) take the place of the arrival's sound on those three floors, each timed to the moment the ball gets there;
//   fireworks = a finish, softly, right after bottom (the stage's — F5A: in both looks, by day behind the bubbles + the sun rays)
```

### js/games/freefall/stage.js

**§1** (above `import { h } from '../../ui/dom.js';`)

```js
// FREEFALL — THE STAGE (F2 — docs/freefall.md "THE TEST PAGE"; HIGH RISE's stage.js is the pattern): the run loop on the pure engine, the
// scene (night.js — F3: BOTH LOOKS, the shared DAY / NIGHT read live), the HUD, THE OPENING, THE HOLD, YOUR BEST, the sounds' cues, the end card — ONE module: the test page mounts
// it (play.js) and — F4A — the cartridge mounts the same one (view.js). It COUNTS NOTHING itself: no /api, no profile, no report, no
// database — the page hands it a best to read + write (this phone's); the cartridge hands it its hooks (`o.go` the GO → the seed + tick 0 ·
// `o.resume` a hold's way back, stamped · `o.onFrame` / `o.onOver` / `o.onEnd` / `o.onHide` — what a run WRITES is the view's: view.js).
//   · THE RUN: tick 0 = the START (the first drag — after ≤ 0.6 s for the sounds' decode: THE SOUND SYNC); the RULES never read the
//     clock — the stage turns it into ticks. FAIR INPUT: a move counts at the tick of its own EVENT TIME (pointermove's timeStamp, each
//     coalesced sample at its own) — 60 Hz and 120 Hz phones are equal. THE DRAG is 1 : 1 (the ring under the ball moves as far as the
//     finger — F1's scale, the owner's phone check); MAX SPIN's rest is offered again tick by tick (≤ 8 ticks owed).
//   · THE HOLD (SOLO — engine.js#hold): the page hidden / the phone locked = the run is HELD (a logged event the judge replays); back =
//     a 3 · 2 · 1, then on — EXACTLY where it was (F3 — THE HOLD = EXACT RESUME: the ball at the same point of its flight, the tower at
//     the same angle; nothing the finger does while PAUSED or in the count counts). A mode with no hold left (a match: none) runs on behind the hidden page.
//   · ZERO GARBAGE IN PLAY (HIGH RISE's LAG RULES): a live frame makes no objects of its own — the HUD writes only what changed, the
//     big number is BAKED (bakedtext.js), the cues are constants; what is left is what a LANDING makes (the engine's events, a sound's source).
```

**§2** (above `const art = (name, w) => new URL('../../../assets/freefall/title/${nam`)

```js
// THE OPENING's TITLE (F3 — title-05, the owner's pick): Grok's lettering + its tagline, two pictures over the LIVE tower (the F2 tube
// sign + its dropping ball are gone). THE GLINT (.ff-glint): a band of light swept across the lettering, MASKED TO THE LETTERING's
// OWN ALPHA (the mask = the very file the <img> picked — no second download), a 4-point star on the last letter as it leaves — CSS
// only (transform + opacity), running only while the opening waits
```

**§3** (above `const linkIco = id => { const i = h('i.ff-link-i', { 'aria-hidden': 't`)

```js
// (the cartridge's own card — an UNPROVEN run's, a run with no signal — has the console's way out: `o.onLeave`)
// F4B — THE FOOT = THE SITE's UNIVERSAL END-SCREEN FOOTER (END-SCREEN STANDARD A — ui/final.js's, copied here: this page loads no
// console): the PLAY AGAIN bar, then the quiet links SHARE | HOME with the SAME drawn icons. The page's SHARE hands the phone's own share
// sheet THE PICTURE ALONE (F5B — card.js + send.js, the cartridge's own: no line, no link, no server — NOTHING COUNTS here)
```

### js/games/freefall/tower-gen.js

**§1** (above `import { hashString } from '../../core/rng.js';`)

```js
// FREEFALL — THE TOWER (F1 — docs/freefall.md "THE TOWER" · "FAIR BY CONSTRUCTION"): a floor = a ring of 12 slices round the pillar —
// SAFE · GAP · RED — and its TWIST (its rotation offset). buildFloor(seed, i) is a PURE FUNCTION of (seed, floor index): any floor, in any
// order, on the phone or the server, is the same floor. Difficulty lives HERE and nowhere else (the bounce + the fall never change).
// FAIR BY CONSTRUCTION — every rule below is checked while a floor is BUILT (a red slice that would break one is simply not laid), and
// proved again from the outside by tests/freefall-tower.test.mjs over 2,000+ seeds:
//   · ≥ 1 gap · ≥ 3 safe slices · red ≤ 8 of 12 · floors 0–9 have NO red · F5B: floors 40 + 120 (gen.blind — under the skylight + the water) have NO red · red sits beside a gap only from floor 40
//   · in the early areas (floors < 120 — `belowUntil`) every slice straight below a gap (twists counted) is never red
//   · THE FALL WINDOW: from any point of any gap, a human-paced spin (the reaction, then ≤ 1 turn a second) reaches a SAFE or GAP point of
//     the floor below before the landing — and below the early areas the escape a floor asks for RAMPS in over 40 floors (reachAt)
//   · NO ISLAND: from every safe slice a gap can be reached by human-paced hops (no stretch of safe slices walled in by red runs too long
//     to cross inside one bounce) — nobody is ever left bouncing for the darkness
//   · floor 0: the slice under the ball at the start (A = 0) is SAFE — a run never starts by falling
// PURE: no DOM, never Math.random / Date; integers + Math.floor / Math.imul only (the one import outside the folder: the integer hash).
```

**§2** (above ``)

```js
// ---- MOVING RED (F2 — THE TRENCH only: floors ≥ gen.move.from — solo; a match / a daily ends ON floor 200 and never lands there).
// A trench floor has up to TWO red slices that MOVE (one from the first lap, by the lap's chance; two from lap `gen.move.two`): each walks
// back and forth along its own TRACK (2 … gen.move.max solid slices side by side), one slice every `pace` ticks — its slice is a PURE
// FUNCTION of (seed, floor, tick). FAIR BY CONSTRUCTION, at EVERY tick (every stand of every mover is checked while the floor is built):
//   · a track never holds a slice STRAIGHT BELOW A GAP of the floor above (twists counted) — a ball that comes through a gap never
//     meets the moving red on its landing, at whatever tick it falls (every fall window)
//   · wherever the movers stand, the floor still has ≥ safeMin safe slices, NO ISLAND holds and THE FALL WINDOW holds
//   · a mover only ever steps to the slice NEXT to it (it is seen coming for `pace` ticks); two tracks never share a slice
// At most ONE static red slice lies inside a track — it is UN-LAID (it is the one that moves now: the red count stays what it was);
// a track of safe slices only ADDS one red to the floor. A mover = ONE integer: its track's first slice | its length << 4 | its phase << 8.
```

### js/games/freefall/tuning.js

**§1** (above ``)

```js
// FREEFALL — THE TUNING + THE RULE-SET TABLE (F1 — docs/freefall.md "THE NUMBERS" · "THE RULE-SET TABLE"): EVERY NUMBER OF THE RULES lives
// HERE, in ONE table — HIGH RISE's rules.js pattern (docs/highrise.md "THE RULE-SET TABLE"). A RULE SET = one row; today's only one is
// "classic" (set by the bot sims — docs/games/passes/freefall-f1.md "THE TUNING"). A run is played on ONE rule set and RECORDS it
// (engine.js: `run.rules`, the judge's answer); THE JUDGE replays a log on the set it names and REFUSES one it does not know — so a future
// tuning is a NEW row, and every run ever recorded still replays to the tick on the row it was played on.
// PURE, no imports, no DOM. THE RULES' MATH IS CROSS-ENGINE SAFE: integers and + − × % + Math.floor / Math.imul only — never a float,
// never Math.sin / cos / pow / sqrt, never Date / Math.random / performance (the phone's run and the server's replay must agree landing
// for landing). The view may use anything.
```

**§2** (above `dark: { grace: 3 * TICK_HZ, pace: 120, lead: 3, paceDeep: 160, easeFro`)

```js
// (F3 — THE LIGHTS GO OUT = JAYWALK-STYLE PRESSURE, the owner Nov 26: it was 4 s · 150 · 6 — a stopped ball had 15 s and nobody ever SAW
//  the darkness; now a stopped ball has 6 s and it is always in sight. F3B — THE DARKNESS EASES WITH DEPTH, the owner Nov 26: floors
//  0–100 EXACTLY as F3 built them (a floor every 120 ticks: 6 s stopped), a straight line over floors 100–160, a floor every 160 ticks
//  from floor 160 on (8 s stopped — THE DEEP + THE TRENCH: the stall budget follows the layout's difficulty). Nothing was ever recorded:
//  no new row.)
```

### js/games/freefall/view.js

**§1** (above `import { h } from '../../ui/dom.js';`)

```js
// FREEFALL — THE GAME's SCREEN (F4A — docs/freefall.md "THE CARTRIDGE" · "THE PROOF"; HIGH RISE's view.js is the pattern): THE STAGE
// (stage.js — the SAME run loop, scene, HUD + sounds /freefall-play mounts) in the console's frame, and everything a run WRITES — which
// the stage never does itself:
//   · GO: the proof node's first value (the SERVER's time), read back → the seed (logic.js#seedOf) + tick 0 (= GO + proof.js#START_LEAD_MS):
//     the run is on the server's clock. The first DRAG is the start (the opening stands on a stand-in tower: the real floors take their
//     place as the tower spins up — stage.js#WHIP_MS)
//   · THE PROOF: the input log's FINAL events in chunks, every 250 ms while there are new ones — c/{i} = { s, at: the SERVER's time }; at
//     the end the last chunk, then `e` (a signal: the host's step ends the match on it — never read as a score)
//   · THE HOLD (solo — the page hidden / the phone locked): the hold is a logged event (it goes up as the page hides); the way back is
//     STAMPED — h/{i} = the SERVER's time the 3 · 2 · 1 began, the run goes on RESUME_LEAD_MS after it. No stamp (no line) → the count is
//     run again (stage.js#RESUME_TRIES), then the run goes on and SAYS it is not counted past the pause (the judge counts it up to that hold)
//   · THE END = the console's podium frame (ui/final.js) with this game's body (final.js); PLAY AGAIN = the console's INSTANT AGAIN (the
//     scene kept warm), back on THE OPENING
//   · an UNPROVEN run (GO refused / unanswered / answered too late: no signal, the rules not yet re-published) still PLAYS — on a seed of its
//     own, never counted — SAYS SO for as long as it is on, and ends on the stage's own card (NOT COUNTED — NO LINE TO THE BOARD)
//   · a refresh mid-run: the run can not be taken back up (its clock ran on) — its end is written from the node as it stands
// F4A = THE SOLO RUN.
// F4B — THE MATCH (docs/freefall.md "THE MATCH"; HIGH RISE's view.js is the pattern): 3 · 2 · 1 · GO — every phone writes its own GO (a
// TRANSACTION, never applied locally); THE FIRST GO among the proof nodes picks the seed + tick 0 for everyone (match.js#startOf: THE
// NODES ARE THE TRUTH); the same chunks as a solo run; the RIVALS = everyone's proof nodes through the same engine (ghosts.js — the stage
// steps + draws them: the ghosts, THE DEPTH RAIL, the edge markers); OUT = the cause's words for a moment → Call the Winner (the match
// kit's — your own node's `k`) → WATCH THE LEADER (a tap = the next player); THE FINISH = THE BOTTOM (floor 200) or the 3:00 cap; the
// podium comes with the host's step. One life, NO holds: a hidden page runs on. A late joiner (not a participant) WATCHES from the start.
```

**§2** (above `granted(i, holdSrv).then(ok => { if (ok === false) { clearTimeout(t); `)

```js
// F4B — THE PAUSE GAP: WAS THIS PAUSE GRANTED? The hold's own chunk (the hold + every move before it) must have ARRIVED — the SERVER's
// stamp on it — within GRANT_PHONE_MS of the hold (the judge's bound is CLOCK.grant: the phone keeps a margin). The server's copy of
// the chunks is read (it answers behind the writes still queued). Not there / too late → −1: no pause was granted — no stamp is
// written, the count is not run again, the run goes on and SAYS it is not counted past the pause
```

**§3** (above `const need = holdN, from = performance.now();`)

```js
// THE FRESH-EYES REVIEW (HIGH): this phone's mirror answers a read from its LOCAL view — a chunk still in the air is there with the
// phone's own guess of its time (a hold chunk queued behind a dead line read as "stamped 1 ms after the hold"). The chunk is asked
// about only once its WRITE IS ACKNOWLEDGED (the writer's `acked` covers the hold's event): then its `at` is the server's own. Not
// acknowledged in this count's time = no answer — the count runs again (stage.js#RESUME_TRIES), then the run goes on, NOT COUNTED PAST THE PAUSE.
```

**§4** (above `const RH = globalThis.__nsRunHold;`)

```js
// THE PODIUM for everyone (the host's step) — once this player's own end has been SEEN (the stage's end hold, the finish's moment); a
// watcher, a refresh on it: at once. Never held for ever — a ball still falling when the match is over (its chunks did not arrive)
// gets the podium after FINAL_HOLD_MS. THE CONSOLE FIX: never over a live proven run of this phone's own; never for a match the room
// has left (the router holds this screen); and it waits for a rival's run still LIVE — the host's `final` came early — the cap ends that wait
```


## THE FRIENDS FIX — YOUR FRIENDS scrolls (Nov 29 — docs/harbor/passes/friends-fix.md)
The stage's root cancels every touchmove (no page scroll under a finger) — its podium is inside that root, so the end board's three-row window could not be scrolled and a
fourth friend "was missing". `stage.js#wire` lets go inside `.ff-final`; `e2e-freefall` drags the list with a real finger. Every FREEFALL best (solo, match, RELEASE) is pinned to
`pstats b/freefall-solo/a` = its board row (`server.test.mjs`).

## THE FIX PASS C (Nov 27 — `docs/games/passes/freefall-fixc.md`)
- **THE VEIL** (`veil.js` — the compositing fix): THE DARKNESS (the edge creeping down + the sides closing in) and THE SHADE (the dark fall
  behind the HUD while a run is on) are the 3D picture's LAST PASS — one full-screen triangle (after the bloom + the ghosts; never in a
  staged share frame) — not three full-screen HTML layers composited over the canvas at 3× every frame. The shapes, colours and eases
  are the old stylesheet's number for number (the shots: Downloads\NEON\freefall-fixc\speed\veil — 18 frames within ~1 level); the
  stage still writes `data-dark` (the checks read it). The colours: `veil.js#veilInk` (night · day · the day rooftop · the day sea).
  The hint's sweep animates ONLY while the foot shows (it ran the whole run under an invisible foot).
- **THE TEST PAGE's SPEED SWITCHES (+ FIX C):** `?hud=0` — every HTML layer over the canvas hidden while a run is on (+ no veil; the end
  card + the fps summary come back) · `?empty=1` — THE CONTROL (`empty.js`): the same canvas size + pixel ratio, a plain spinning mesh,
  the same loop + the same hitch meter, no game, no HTML layer — 30 s, then the line (a tap = again). The run summary now names its seconds.
- **THE SCORING (server-side unless named; REPLAY = LIVE untouched):**
  - **S3 THE HOLD** (`core/match-report.js#ffTooPerfect` · `FF_HOLD`): a judged row with a no-bounce run ≥ 40, or < 0.3 bounces a floor
    over 100+ floors, is HELD — the XP is paid, the board row + THE AVERAGE + the cards are not written, a match win is not credited to the wins
    board and the run is no verified play (`sv`) toward THE BOARD's listing; `rejected` names it 'held' (with f · b · br) for /admin. The sims: every bot, 200 seeds each, solo + match — best no-bounce run ≤ 18, ≥ 0.53 bounces a floor; a script
    reading the tower: 401 floors / 1 bounce at MAX SPIN, a no-bounce run of 76–126 at a human's spin, 0.12 bounces a floor at a slow one.
  - **S2 THE COPYCAT** (`api/_lib/freefall.js#copyScore` · `COPY`): the server's replay of every on-time node gives its LANDINGS
    [floor, tick, the tower's angle] (the engine's land event carries `a` since FIX C). Two players are a copy when 30 landings IN A ROW
    are alike (the angle within 24 units), or 90 % of the shorter run's landings (60+) are the same floor at the same tick → the node that came LATER is refused 'copy' (it still PLAYED — `prefixFloor`). LATER = per shared landing
    (`laterOf`): the arrival of each node's first chunk reaching that landing's tick, the MEDIAN difference — a copy can never send a move
    before its source's chunk with it arrived (the fresh-eyes review: an average over chunks could be gamed by recutting them). Honest sims (60 rooms × 8 bots, 1,680 pairs): at
    most 17 in a row, 73 %. The review's probes: the copy 400 ms behind and the copy + ONE scripted landing — refused in 12 of 12.
  - **S4 A MATCH's END-BURST** (`proof.js#END_BURST_MS` 20 s): a run that ENDS inside a dropped-signal burst takes it only when its silence
    was ≤ 20 s — else it is CUT at the first move PLAYED during the silence (a move past the silence's start + 8 s of play); the honest tail
    a phone sends when it wakes (moves played before the lock) is kept. A solo keeps the old rule.
  - **S5 A HOLD's LONGEST** (`proof.js#HOLD_MAX_MS` 10 min): a way back stamped more than 10 min after the hold's own wall time = no way
    back: the run is CUT at that hold (no rules change). The phone says so 30 s early (its hold time is not the judge's run clock): "NOT COUNTED PAST THE PAUSE — OVER 10 MINUTES".
  - **N6 FLOOR 201 IS BLIND** (`tuning.js` classic: `blind: [40, 120, 201]`, the moving red from 202): it is landed on during THE BOTTOM's
    impact (ring, dust, the camera's kick) — never red under the ball there. Nothing was recorded on the old numbers: no new rule-set row.
  - **N7 THE RULE-SET LEAF** (HIGH RISE's S4B): `ff/{matchId}/{uid}/rs` — the run's rule set, its player's, ONCE, within 10 s of its GO,
    before its first chunk + its end (a RULES CHANGE — re-published with FIX C). The judge reads a node with no `rs` as "classic"; a set
    the table does not hold is refused ('rules'); a match is played on THE FIRST GO's player's set (`match.js#matchRules` — the director
    writes `game.rs`) and a node naming another is refused.
  - **N8 A TRUNCATED LOG** can earn up to +5 floors (mean +1.8 in 15 of 40 runs — a modified client only: the judge plays any prefix out
    with the tower held still). Covered by THE HOLD; no fix of its own.
- **THE TEST PAGE's BOT MATCH** (`botmatch.js` — lazy, the page only): `?mode=match&rivals=N` (N ≤ 7) = the real 3 · 2 · 1 + the names
  (from the stage's warm frame), the bots from GO, my out → WATCH THE LEADER (a tap = the next), everyone down → THE RESULTS (my place +
  their floors) + REMATCH · `&spectate=1` = no ball of my own, the stage as a WATCHER (the same watch code a real player gets after an out:
  the ghosts, the tags, THE DEPTH RAIL + its names, the outs, the darkness, the blaze, the breakthroughs of the run watched). Driven
  through the SAME stage hands the cartridge's match view uses (count · adopt · setGhosts · feedGhost · watch · the watch line · the OUT
  card). `&room=1` = the old bot room (the drag starts it — the look + speed rigs use it). Nothing counts.
- **THE TEST PAGE's ☰** (top-left, on the opening, the pause + the end card) → HOW TO PLAY through the one opener, FREEFALL's tab alone
  (`openHelp('freefall', { only: true })`). SHARE acts on a real click (iOS's share sheet). HOW TO PLAY: + "A MATCH never pauses."
- **THE FINISH's SHARE CARD** (`card.js#BURSTS`): three big neon bursts — gold + cyan by night, gold + teal by day — clear of the words and
  inside the frame, a crisp GOLD RING round the ball (a narrow radial band — the card's no-capsule rule), and by day a dark vignette
  closing in round the ball (the card is never milky). Fixed shapes. Only THE BOTTOM's gold card.
- **THE PODIUM** (the contract's `shareOk(game, me)` — FREEFALL's: no SHARE on an unproven match or a refused row: a late / no GO, a
  copy, a bad log) · **CALL THE WINNER** picks only players still falling with an on-time GO and news, never past the judge's window
  (− 4 s) · **A REFRESH** keeps the call line ("YOUR CALL · MIA" from the mirrored call), shows the OUT card once, and remembers that the
  podium waited on a live run (this tab's session).
- **THE SHARED END BOARD** (`ui/end-board.js`, every game with it on): S10 — the server's answer carrying a NEW BEST (`pbs`) PATCHES the
  kept world list (YOUR row at the new value, ranked again — a refetch would be stale behind the 12 s + 10 s + edge caches) and YOUR TABLE
  is read again; every block on screen redraws · S11 — FRIENDS ONLY unticks itself when the table has nobody but you: remembered '0' only
  when you have NO friends at all (`api/_lib/friends.js#boardTable` now answers `friends`, the count it looked at) — friends with no run on
  THIS board = off for this screen only ("NO FRIENDS ON THIS BOARD YET"); the line only on the tap that caused it.
- **THE ROOM:** the long comments of the cartridge's files moved to THE CODE NOTES (below) — FREEFALL's line 602 → 567 KB of 610 with
  everything this pass added.

## THE FIX PASS D — THE IN-PLAY HUD INSIDE THE 3D PICTURE (Nov 27 — `docs/games/passes/freefall-fixd.md`)
- **WHY (Ben's iPhone, `?fps=2`):** after FIX C 15 hitches / 75 floors · `&hud=0` 4 / 65 · `&empty=1` 0 in 1,800 frames — iPhone Safari is
  fine; the stutter was the HTML HUD over the canvas (re-rasterised with its glows at a change, composited over WebGL every frame).
- **THE GL HUD (`js/games/freefall/hudgl.js`)** — everything on screen WHILE THE BALL FALLS is drawn by the 3D picture's LAST pass (after the
  bloom + THE VEIL; `night.js#setOverlay`; never in a staged share frame): the big number (+ its glow, the gold NEW BEST set), the top line
  (YOUR BEST n · n PLAYING), the calls (BLAZE! · SMASH! · CLOSE CALL · NEW BEST), THE LIGHTS ARE GOING OUT, the arrival bands (+ THE
  BOTTOM's gold one), THE DEPTH RAIL (dots, names, the crossed / dimmed states), the callouts (MIA IS OUT), LAST ONE STANDING, the clock,
  the WATCHING line, the page's note while a run is on.
- **THE SAME LOOK — THE STYLESHEET STAYS THE ONE SOURCE:** each piece's HTML node is still in the page, HIDDEN (`.ff-stage.ff-gl …
  { visibility: hidden }`), and is PAINTED from its own computed style (hudgl.js's painter: backgrounds, linear / radial gradients, borders,
  box + text shadows, ::before / ::after with their transforms) into a texture ONCE — a look's pieces at the opening (the other look made
  ready in a quiet moment), a match's rail / names / callouts at a ROSTER change (one atlas, one upload), a resize when it settles. A change
  of the stylesheet = a change on screen, no second copy to keep. Words that change (the number, the top line, FLOOR n, the clock, the
  watch line, LAST ONE STANDING's line) re-lay quads from a GLYPH ATLAS per style — no bake, no upload in a fall. A glow ≥ 12 px
  (`BIG_BLUR`) is baked at 1× (a blur is soft at any size); the letters + their tight edges at the device's own pixel ratio (3 on an iPhone,
  snapped to the canvas's pixels). Premultiplied, sRGB with no conversion — the page's own layers' blend.
- **THE SAME MOTION:** the old keyframes + transitions, number for number (hudgl.js `OUT_FRAMES` / `LAST_FRAMES` = css @keyframes ff-out /
  ff-last with their per-segment ease-out; the bands + the call = their Web Animations' frames + whole-run easing; the plate's steps(2)
  blink; `.ff-hud`'s 0.4 s fade; the rail's 0.2 s linear moves) — `tests/freefall-fixd.test.mjs` holds the two copies together.
- **IN A FALL NOTHING OVER THE CANVAS CHANGES** (`freefall-play.mjs --fixd`: a MutationObserver + the running animations over 30 s of a solo
  fall and a bot match = 0): NEW BEST's gold + the plate are FLAGS (the state hook's `cls` still names is-gold / is-near), data-dark /
  data-area are no longer written (the hook's `darkAttr` / `areaAttr` are the values). The ONE exception: a visually hidden screen-reader
  line (`.ff-banner-live`) — the floor every 10 floors + the arrivals (+ LAST ONE STANDING) — never more than once a floor. The fps line
  (`?fps=`) is hidden while a run is on (as `&hud=0` had it); its summary is back at the end.
- **STAYS IN THE PAGE (not on screen while the ball falls):** the opening, PAUSED + its count, HOW TO PLAY, 3 · 2 · 1 + the names, the OUT
  card + Call the Winner's sheet, the end card / the podium, the share sheet, ☰ / SOUNDS (hidden in play on the test page; the console's
  corner buttons are static).
- **THE CORNER (THE WRAP, Nov 30 — a player's report: the number + the top line jumped into the top-left corner mid-game):** the HUD's places
  are measured from the page, and a resize baked them WITHOUT asking whether the page could be measured: hidden, the stage 0 × 0, or — the
  likeliest real way — THE END SCREEN up (`.is-final` sets the number's node to `display: none`; the page's FIRST resize event always baked),
  and the next run played with the number at 0,0. NOW: a bake is OWED (`dirty` = bake · `check` = look) and paid in the first frame whose
  page can be measured (`hudgl.js#seen`: visible, the stage + the number's node > 0, never on the end screen) · `check` is asked at a resize /
  pageshow / visualViewport resize / the way back (one 150 ms settle), when a look is shown and when a run starts: it bakes ONCE only if the
  size changed or the number sits > 8 px from its source (`moved`) · the rail's pieces keep their places relative to the canvas and are
  baked again with the rest. Never read per frame (only while something is owed). Check: `freefall-play.mjs --wrap`.
- **THE GROUP FADE:** an element's opacity fades its layers TOGETHER — the big number at 0.82 while WATCHING (+ `.ff-hud`'s fades) is drawn
  once into a small render target, then faded as one (a layer-by-layer fade let the glow show through a translucent letter: the reviewer's
  catch). The other fades (a band, a call, a callout, the card) are short and stay layer by layer.
- **THE RAIL's STACKING:** the rivals' dots in reverse row order (the first rival on top — the page's old prepend order), mine over them all.
- **THE OPENING's DARK HOLD:** the canvas fades in from black over 0.5 s at a page's first frames — the top line (in the picture now) fades
  with it; before, it popped in at the end of the hold.
- **A LOWER TIER:** the HUD is drawn at the canvas's own pixel ratio — the device's at tier 2 (an iPhone's 3×); tier 1 = 2×, tier 0 = 1.5×.
- **`?hud=0`** still means no HUD while a run is on (now: the GL pass draws nothing) — the A/B stays.

## THE CODE NOTES (moved from the code — FIX C, Nov 27)
THE ROOM (FIX C Group 0.1): the long comments of FREEFALL's cartridge files moved here VERBATIM (no behaviour change) — the game's line in
`tests/integration/game-budget.json` counts raw bytes. In the code a moved whole-line block left ONE line `// <its first words> … <file>#<n>`;
a moved trailing comment left `// <file>#<n>`. The note below has the same `<file>#<n>`. (Numbers are per file, in file order, as of FIX C.)

#### stage.js
- **stage.js#1** — FREEFALL — THE STAGE (F2 — docs/freefall.md "THE TEST PAGE"; HIGH RISE's stage.js is the pattern): the run loop on the pure engine, the (→ §1, docs/freefall.md MODULE NOTES)
- **stage.js#2** — the wall behind the top of the screen is the area's of this many floors up (night.js#walls keeps a seam in sight that long)
- **stage.js#3** — … and this long after a FINISH (F3B — THE BOTTOM: the last drop onto the seabed, the shockwave, the gold band, by night the firework)
- **stage.js#4** — the START waits at most this long for the sounds' decode (THE SOUND SYNC — a first-ever touch is also the audio's unlock)
- **stage.js#5** — the most turn the stage keeps owing when a flick out-runs MAX SPIN: 8 ticks of catching up (the rest of a wilder flick is dropped)
- **stage.js#6** — THE LOOK before the sun rule has answered (it is a lazy module): the phone's own clock — day from 7 to 19 (HIGH RISE's guess)
- **stage.js#7** — … a hold's way back whose stamp did not come: the 3 · 2 · 1 is run again this often before the run goes on with no stamp (the judge then counts it up to that hold)
- **stage.js#8** (`let app = app0, acIn = new AbortController();`) — (the element the stage is mounted in — the cartridge moves a parked stage to its next view's: `moveTo`)
- **stage.js#9** — THE LOOK (F3 — the match kit's shared DAY / NIGHT, games/kit/look.js): the console's GAME LOOK read LIVE (`o.lookNow` — F4's cartridge: the host's AUTO · DAY · NIGHT; no switch of its own) · the test page: `?look=day|night` for a check (`o.look`), else AUTO — the phone's clock at once, then THE SITE's OWN SUN RULE (sunUpNow: the city's sun at this phone's place), asked again every minute. Same rules in both looks.
- **stage.js#10** — THE SOUND SYNC (HIGH RISE S4A): a LIVE run holds the audio context awake — a lease renewed once a second from the frame (audio/engine.js#holdAwake through its hub: THE STALE-MODULE RULE), let go on the end card, on a hold, on a hide
- **stage.js#11** — ---- the page: the play area (the canvas — a drag ANYWHERE spins the tower), the HUD over it, THE OPENING, the hold, the end
- **stage.js#12** (`const hud = h('div.ff-hud', num, call, warn);`) — (F3: F2's small area name under the number is gone — THE ARRIVAL BANNERS name an area as the ball reaches it)
- **stage.js#13** — THE ARRIVAL BANNERS (banner.js): a band across the foot of the screen on reaching an area — its text BAKED ahead of the arrival
- **stage.js#14** — F4B — THE MATCH's HUD (matchhud.js): 3 · 2 · 1 + the names, THE DEPTH RAIL, the edge markers, the OUT card, the WATCHING line
- **stage.js#15** — THE OPENING's TITLE (F3 — title-05, the owner's pick): Grok's lettering + its tagline, two pictures over the LIVE tower (the F2 tube (→ §2, docs/freefall.md MODULE NOTES)
- **stage.js#16** (`warmLogo();`) — (F5C — THE LOGO ALWAYS SHOWS: fetched + decoded during play, painted in the end screen's first frame — the cartridge's podium too)
- **stage.js#17** — (the cartridge's own card — an UNPROVEN run's, a run with no signal — has the console's way out: `o.onLeave`) (→ §3, docs/freefall.md MODULE NOTES)
- **stage.js#18** — THE SOUNDS (sfx.js — the SHARED audio engine's SFX bus; unlocked by the first touch, never before) + THE SOUNDS LIST (the page's sheet)
- **stage.js#19** — FIX A — THE TITLE's GREY FLASH (the owner's iPhone): the opening holds DARK until the rooftop's pictures are in (≤ DIM_MAX_MS), then fades in
- **stage.js#20** — THE LOST CONTEXT (JAYWALK's lesson — iOS takes a WebGL context away under memory pressure; the run is on the clock): the scene is REBUILT — destroyed + created again on the same run — the moment the context is restored, or after 1.5 s without it. No context to be had yet: the line says so, the run goes on, the rebuild tries again (every 1.5 s × 8, and when the page is back in front).
- **stage.js#21** — (FIX B — Grok's G1: the new scene gets the match's rivals again — they vanished after a lost context; a WATCH adopts the watched run next frame)
- **stage.js#22** — THE LOOK, live: the scene flips at once (night.js#setLook); the page's words follow the picture in the next frame (`data-look` — the baked number is baked again in its day ink) THE LOOK LOCK (FIX A — the review's M1): a run keeps the look it STARTED in — a change asked for mid-run (the console's setting, AUTO's sun, the test page's setLook) waits for the run's end; `o.lookLock` = a MATCH's look, stamped by the host (game.look) — always wins
- **stage.js#23** — THE ANNOUNCER: one call at a time, a bigger moment never wiped by a smaller (a Web Animations one-shot: opacity + transform, no reflow)
- **stage.js#24** — (F3B: THE BAND lies in the announcer's lane now — a call that comes while a band is up waits for it to leave, the biggest one wins)
- **stage.js#25** — ---- THE ARRIVALS: the band of the NEXT arrival is made ready between two arrivals (a timer — never the frame a ball lands in); an arrival while a band is still up (THE TRENCH's, one floor after THE BOTTOM's) crosses after it
- **stage.js#26** — F3B — THE STUTTERS: EVERY band a run can meet soon is baked AHEAD — the areas' six behind the opening (kept: the next run bakes nothing), a trench lap's between two arrivals
- **stage.js#27** (`for (let k = 0; k < 7; k++) { f = nextArrival(f); `) — (… the next six areas + the trench's first lap: from the roof, 40 · 80 · 120 · 160 · 200 · 201 · 241)
- **stage.js#28** — (THE BOTTOM's gold band comes with the IMPACT — a whole fall after the arrival's event; the run may be over by then: a finish. The fresh-eyes review: the wait is THE FRAME's — bedDue, looked at before a frame's own events and never while the run is held; a wall timer could cross behind THE TRENCH's band when the ball fell straight on through floor 200)
- **stage.js#29** — (the fresh-eyes review: a call that is UP when the band comes would lie under it — it is taken down, and said again after the band if its moment is not long gone)
- **stage.js#30** (`let whipAt = -1e9, countN = 0, countTries = 0, sta`) — (F4A — the cartridge: the spin-up · a hold's way back + its stamp · the run's end told once)
- **stage.js#31** — F3B — THE FINISH's hook: what a finished run hands on (F4's cartridge wires the match here) · the last one, for the checks
- **stage.js#32** — F4B — THE MATCH (docs/freefall.md "THE MATCH" · "THE GHOSTS"): the rivals' ghosts (ghosts.js steps them — records made once, the scene reads `gData`), THE DEPTH RAIL's rows, the markers, WATCH's playback, the test page's bot room (`o.rivals`) (F5C — THE MATCH MOMENTS: none in the first MOMENTS_QUIET_MS of a run — a rejoin's catch-up replays old outs; LAST ONE STANDING once)
- **stage.js#33** — F5C — THE MUSIC DUCKS under the big moments (sounds.js#DUCK_MS — JAYWALK's way): the page's `o.duck(on)` (the cartridge: the console's music — view.js; the test page has none). ONE window: a later moment only stretches it; released at a restart + at the end of the stage
- **stage.js#34** — (FIX A — S14: LAST ONE STANDING is said ONCE a match — a refresh does not say it again: the cartridge keeps the match's seed, `o.said`)
- **stage.js#35** — (THE BAKED HUD's warm-up: the plain + the gold digits are baked behind the opening — a NEW BEST bakes nothing in its frame)
- **stage.js#36** — `n` floors played at once through the REAL engine (a gap every time — the test page's `?floor=N` + the checks): the run goes on live from there
- **stage.js#37** — the tower turn (angle units, signed: + = a drag to the right) that brings the middle of the nearest slice of `kind` — as the floor stands at the next landing — under the ball (0 = none)
- **stage.js#38** (`if (document.visibilityState === 'hidden') hide();`) — (it went live behind a hidden page — the start waited for the sounds: held at once, never lost to the dark unseen)
- **stage.js#39** — THE START: the first drag. Tick 0 waits a moment (≤ START_WAIT_MS) until EVERY sound is decoded — no sound of a run ever takes the late path (THE SOUND SYNC; a first-ever touch is also the audio's unlock). The logo + the hint fade and the camera sweeps down meanwhile; the finger's first moves are kept (`pre`) and turn the tower from tick 0.
- **stage.js#40** — F4A — THE CARTRIDGE: GO (the proof node's first write — view.js) → the seed + tick 0 on the SERVER's clock; the sounds' decode is waited for meanwhile. The answer: { seed, t0 (this page's clock at tick 0 — it may still lie ahead), note? (an UNPROVEN run's words) }
- **stage.js#41** — (F3B — 'play' never turns ACROSS red: if the gap is further than the tower can turn before the next landing, it stops on the last  ground short of it that is not red, and goes on from there the bounce after — the checks' runs reach the floor they are sent to)
- **stage.js#42** — offer the turn still owed, tick by tick up to tick T (MAX SPIN: at most 171 units count at one tick — the tower catches up)
- **stage.js#43** — FIX A — S12 THE TAPPER: a run started by a TAP (no drag) keeps the thumb-sweep hint + DRAG TO SPIN up until the tower is turned (or floor 1 is passed); a ball left bouncing TEACH_MS on floor 0 untouched brings it back. No rules change — a class on the stage (`is-teach`).
- **stage.js#44** — FAIR INPUT: a move counts at the tick of its own EVENT TIME (pointermove's timeStamp → the nearest tick) — never "the next frame"
- **stage.js#45** (`if (T < 0) { owed += units; if (owed > OWED_MAX) o`) — (F4A — the cartridge: tick 0 still lies ahead — the move turns the tower from tick 0, as a move before the first drag's start does)
- **stage.js#46** (`if (t0 == null && !(match && !o.rivals)) { if (per`) — (the tail of a double tap on PLAY AGAIN is not a start · F4B: a MATCH starts on its count — never on a drag)
- **stage.js#47** — 1 : 1 — the ring under the ball moves exactly as far as the finger: px → radians (the view's px per radian) → angle units
- **stage.js#48** (`if (shown || held) return;`) — (THE REVIEW: no input counts while PAUSED or in the 3 · 2 · 1 — the arrow keys neither)
- **stage.js#49** — the match's rivals: [{ uid, name, hex }] — a ghost each (kept across calls: a name / a colour that changed bakes the tags again)
- **stage.js#50** — WATCH (after an out · a watcher — JAYWALK's: the leader first, a tap = the next): the camera + the tower follow that player — their own run, played back exactly, WATCH_DELAY behind ('' = back to this phone's own)
- **stage.js#51** — the match's run lands (THE FIRST GO's seed + tick 0 — it may still lie ahead): `log` = a rejoin's own moves so far · `spectate` = a watcher (no run of its own)
- **stage.js#52** (`startN++;`) — (a new run: a start still in the air belongs to the one before — and THE SHARE CARD's frame is this run's own)
- **stage.js#53** (`if (!spect && A.log && A.log.length) {`) — (a rejoin mid-run: this player's own moves so far, then on from now — unseen + unheard)
- **stage.js#54** — the test page's BOT ROOM (matchsim.js — lazy: never in the cartridge): N bots on this run's seed, fed to the ghosts as a room's proof nodes would be
- **stage.js#55** — the rail + the markers + the top line — built where something CHANGED (a floor passed, an out), never in a frame that changed nothing
- **stage.js#56** — F5C — LAST ONE STANDING (3+ players, every rival over, me still falling): once a match — JAYWALK's card + its sound
- **stage.js#57** — ONE FRAME of the match: every ghost to the world's tick (ghosts.js) → the scene's records. ZERO GARBAGE: numbers into `gData`.
- **stage.js#58** — (F5C — THE EDGE MARKERS sit on the SIDE the rival really is round the tower: x = RB · sin φ — a flip only past ±0.2, so a rival in  front never flickers between the two edges; the DOM is touched only at a flip)
- **stage.js#59** — (ABOVE me a ghost rides in the HUD's own lanes — the number, the band: fainter there, and no tag: its edge marker names it) (the screen review: at the top edge it read as a smudge beside the corner button — it thins out to nothing by the marker's own range)
- **stage.js#60** (`if (simNear) { gData[o8 + 1] = myY - ((i % 5) - 2)`) — (the SPEED TEST's own tool: every ghost in the picture at once, tags and all — never in a match)
- **stage.js#61** — F5C — RIVAL OUT: a rival's run ended OUT (red / the dark — never a finish, never time's up): the drop + "MIA IS OUT" in their colour
- **stage.js#62** — ---- THE HOLD: the page hidden / the phone locked holds a SOLO run (engine.js#hold — a logged event); back = 3 · 2 · 1, then on
- **stage.js#63** (`if (held) { countAt = 0; countShown = 0; holdN.tex`) — (hidden again during the 3 · 2 · 1: the count starts over when the page is back — never skipped)
- **stage.js#64** (`view.rest(false); last = 0; tiers.reset(); hudGap `) — (… the darkness's line + its rumble are set again from the run — the hide silenced them)
- **stage.js#65** — FIX B — S15 THE CLOCK AFTER A LOCK: a MATCH's tick 0 is the SERVER's — the page's own clock may have slept with the phone (iOS): tick 0 is anchored again from the server's time (`o.matchT0` — view.js), so the ball is where the match's clock says, never where it hung
- **stage.js#66** — F4A — a hold's way back went on WITHOUT its stamp (the line): the run says so (the view's words — the judge counts it up to that hold)
- **stage.js#67** (`if (at < 0) { countTries = RESUME_TRIES; return; }`) — (F4B — THE PAUSE GAP: this pause was NOT GRANTED — its chunk arrived too late: no stamp will come, the count is not run again; the run goes on and says so)
- **stage.js#68** — F3B — THE BREAKTHROUGHS (the scene plays them — night.js; the sounds: sounds.js#cuesOf): THE SPLASHDOWN muffles the mix for a moment · a FINISH by night: the firework's sound, softly, right after the seabed's
- **stage.js#69** (`if (e.e === 'made' && snd && !reduceM) snd.playCue`) — (reduced motion: no celebration is drawn — none is heard. F5A: by DAY too — the burst of bubbles + the sun rays have the same soft fireworks)
- **stage.js#70** — THE CROSSING (once a run): NEW BEST — the number turns gold for the rest of the run (FIX A: the MOMENT — gold, the call, its sound — only from floor NEW_BEST_FROM: a tiny best no longer flashes over the number at  floor 2; the best is kept + the end card says NEW BEST as always)
- **stage.js#71** — (F5C — the card always shows the player's name: the page hands in the signed-in one — `o.name`; '' = truly none: A PLAYER)
- **stage.js#72** — THE DETERMINISM CHECK (the console only): the recorded input log replayed through a FRESH engine — the SAME code the server's judge runs
- **stage.js#73** — F3B — THE FINISH's HOOK (match + daily: THE BOTTOM is their finish — MADE IT): the moment has played; the run is handed on ONCE, with the judge's own verdict on its log (F4's cartridge wires the match / the daily here — the test page only keeps it for the checks) (the fresh-eyes review: the run was handed on AT THE `made` EVENT — handOn; the card only adds the page's own two checks to it)
- **stage.js#74** — F4A — THE CARTRIDGE: a PROVEN run ends on the console's podium (view.js — `own: false`: this card stays away); an UNPROVEN one on this card, with its reason (`note`)
- **stage.js#75** — F4B — THE SHARE CARD's frame (shot.js — HIGH RISE S5's pattern): a beat after YOUR run's end (per cause — shotMs) the frame JUST DRAWN is copied off the canvas (night.js#snap — the picture round the ball, the card's hero box) and kept on this phone under the driver's key (`o.shotKey()` — the cartridge: its match id; else the run's seed) until the next run. Once a run; nothing is made in play.
- **stage.js#76** — F5A — THE HERO FRAME TELLS THE STORY: the moment a beat BEFORE the end, drawn once more for the card alone (shot.js) — then the screen's own frame again, in this same animation frame: the staged picture is never shown
- **stage.js#77** (`if (frameN % 15 === 0) {`) — (the console's GAME LOOK, read LIVE — four times a second; applied when no run is on: THE LOOK LOCK)
- **stage.js#78** (`} else { const c = Math.ceil(left / COUNT_MS); if `) — (F4A — the review: a slow stamp moves the count's end later — the number waits, it never jumps back up)
- **stage.js#79** — (what the tower shows AHEAD of the run: the finger's moves before the start · before tick 0 · THE SPIN-UP — one whole turn, eased out)
- **stage.js#80** — F4B — THE MATCH: the world's tick runs on past my own end → the ghosts to it; WATCH = that player's own run, played back exactly
- **stage.js#81** (`if (again && watchDelay < WATCH_DELAY_MAX) watchDe`) — (THE FRESH-EYES REVIEW: a line slower than the delay rebuilt the playback at every chunk — the delay follows the rival's own lateness, half a second a time)
- **stage.js#82** (`if (over && R0 === run && !spect && shotRun !== st`) — (F4B — THE SHARE CARD's frame: this very frame, a beat after the end — this phone's OWN run on screen, never a watched one)
- **stage.js#83** — FIX B — SMOOTH MOTION THROUGH A MISSED FRAME (VIEW ONLY): the ball + the camera are drawn from the run's own clock (`tau`, a fraction into the tick) already; the TOWER's angle is the engine's at the last whole tick — it stepped once a tick (at a 120 Hz frame every other frame, and at 60 Hz whenever the frame's stamp jittered over a tick's edge). The view now draws it at the real time: the turn the next tick WILL make (the finger's owed turn + a held key, within MAX SPIN — exactly what settle() applies at that tick, before its landing) times the fraction of the tick gone. Nothing in the engine or the proof sees it. `?smooth=0` on the test page = the old way (A/B).
- **stage.js#84** — THE HITCH LOG (F3B — THE STUTTERS; HIGH RISE's): a frame over 33 ms in a run is counted AND NAMED — what one-off work landed just before it: a picture's upload (`pic`), a sound's decode (`snd`), a band's bake (`band`), a tier step (`tier`), the HUD's own writes (`dom`); else `frame`. The last 24, in records made once.
- **stage.js#85** — (FIX A — the run's own tally, a cause each: how many · the worst · its floor — `?fps=1`'s END-OF-RUN SUMMARY reads it)
- **stage.js#86** — FIX A — THE SPIKE RULE (the owner's iPhone: HITCH 16–19 a run, single 34 ms frames — the average never moved the tiers): SPIKE.n hitches inside SPIKE.span ms step the tier down ONE (a run at most SPIKE.max steps); the tier left is held — the rule never steps back up to it in the same page (kit/tiers.js#ask's `stay`), so it never flaps. A pinned tier (`?tier=`) is never touched. FIX B — THE SPIKE RULE ONLY STEPS DOWN IF IT HELPS (the owner's iPhone: 2 → 1 → 0 and the stutter stayed): a step down opens a TRIAL — the hitches of the next SPIKE.trial ms of PLAY (the step's own stall skipped: SPIKE.settle) against the rate before it (the last SPIKE.span ms of play); not halved → the tier goes back up and the rule rests for the PAGE (the same phone, the same cause). Never below SPIKE.floor on spikes alone. The clocks are PLAY time (a run live, past its first second, not held) — a run's end pauses a trial.
- **stage.js#87** — FIX B — `?fps=2`: THE BREAKDOWN of every hitch — OUR work in the frame before the gap (the update · the scene build · the render submit), the main thread BUSY with something else in the gap (a 4 ms ping that could not run: the collector, Safari's own work), and the rest = WAITING with the thread free (the GPU / the compositor / the display). Each hitch is put in the biggest of the three: `ours` · `busy` · `gpu`. Plus the browser's long tasks (PerformanceObserver — Chromium only; Safari says n/a). Records made once; nothing in a frame.
- **stage.js#88** — (over the LAST TWO gaps: Chromium stamps a frame that waited behind a blocked thread with its old begin time — the long `dt` lands one frame later)
- **stage.js#89** — FIX B — THE A/B SWITCHES (the test page only: `o.ab` — `?dpr= · ?bloom=0 · ?fx=0 · ?wall=0 · ?ghosts=0 · ?tier= · ?smooth=0`), named at the head of every `?fps=` line so a screenshot says which were on
- **stage.js#90** (`if (ink !== hudInk) { hudInk = ink; stage.dataset.`) — (`data-area` = the area whose WALL is behind the top of the screen — THE REVIEW: it changes INK_LAG floors after a border, as the wall does: the day's inks + THE DARKNESS's look read it)
- **stage.js#91** — the cartridge's PLAY AGAIN: a stage kept warm (its scene, its programs, its sounds) is taken by the next view — into its element, the drag's ground with it
- **stage.js#92** — F4B — THE SHARE CARD's frame of THIS stage's run (shot.js — null until it ended + a beat; share.js reads it by the same key)
- **stage.js#93** — FIX B — S8: no run here (a phone not in the room's solo run): the line says so, a drag starts nothing ('' = the run may start again)
- **stage.js#94** — (F4A — THE HAZE CHECK) where the middle of a slice's top face on the floor `df` under the ball's is on the screen ([x, y], 0 … 1) — a SAFE one (`red`: a RED one — the same red on every floor) on the near side, off the ball; null = none there. The checks read the picture's colour at that point. (moved FREEFALL ENDLESS, Dec 1)
- **stage.js#95** — THE DARKNESS — ALWAYS IN SIGHT (F3: JAYWALK-style pressure — never more than 3 floors above): the stage's data-dark = the floors it is above the ball (3 · 2 · 1; '' = no run / over): the stylesheet's dark edge creeps down from the top IN STEP with it — never over the ball or its floor; the warning + THE RUMBLE (sfx.js — it swells as the darkness closes) from 2 floors, loudest on the last one (moved FREEFALL ENDLESS, Dec 1)
- **stage.js#96** — F5A — the run as it stood `ticks` before its last tick (the engine played again from its own log — after the end: nothing here runs in play), the tower at the angle the run ENDED on (the ball is over the slice it is about to land on) → null = it can't be had (moved FREEFALL ENDLESS, Dec 1)
- **stage.js#97** — the page's SHARE (F5B — SHARE = THE PICTURE ONLY, the cartridge's own: card.js + send.js): the run's card is DRAWN + ENCODED when the end card shows (warmPic — the staged frame is in by then: END_HOLD_MS > every SHOT_AT), and the tap hands the phone's share sheet EXACTLY ONE PNG — no line, no link, nothing asked of a server; a phone that can't share a file is SHOWN the picture to save (moved FREEFALL ENDLESS, Dec 1)
- **stage.js#98** — F3B — THE FINISH's HOOK: a run that MADE IT is handed on ONCE, at the `made` event itself — its result + its input log (the server's judge replays it: F4). Never with the card 2.6 s later: a phone locked in between would hand nothing on (hide() calls this too). (moved FREEFALL ENDLESS, Dec 1)
- **stage.js#99** — the checks' own hand (`hook.auto` — never a player's): 'gap' = every floor's gap (a dive: THE BLAZE) · 'play' = a bounce a floor, then its gap · 'smash' = gaps until THE BLAZE is lit, then solid ground (a shatter) · 'safe' = stay on safe ground · 'red' = onto the red (moved FREEFALL ENDLESS, Dec 1)
- **stage.js#100** — F4A — THE CARTRIDGE's START: the tower's layout is the GO's own seed's (picked by the SERVER's time — it lands a moment after the first drag): the tower SPINS UP — one whole turn, eased, over this long — as the real floors take their place (a view's turn: it ends where it began) (moved FREEFALL ENDLESS, Dec 1)
- **stage.js#101** — FIX A — THE SPIKE RULE: `n` hitches inside `span` ms → one tier down · FIX B: only if it HELPS — the hitch rate over the next `trial` ms of play (after `settle` ms) must fall to `helped` × the rate before, else the tier goes back up and the rule rests for the page; never below tier `floor` on spikes alone (moved FREEFALL ENDLESS, Dec 1)

#### night-fx.js
- **night-fx.js#1** — FREEFALL — THE SCENE's SHADERS + THE BLOOM (F2: THE NIGHT LOOK · F3: every material reads `uDay` and takes its day half from day-fx.js — (→ §1, docs/freefall.md MODULE NOTES)
- **night-fx.js#2** — ---- THE BLAZE = NEON FIRE (the F2 add-on — the owner, Nov 26): a WHITE core → YELLOW → ORANGE → NEON PINK outer flame (synthwave fire). ONE ramp for everything that burns (the flame sprites, the ribbon, the ball, the shockwave): `heat` 1 = white-hot … 0 = out. The white-yellow heart is the brightest thing on the screen (it reads with the colour removed); pink is only the outer edge.
- **night-fx.js#3** — ---- THE SHAFT (the backdrop — drawn into a HALF-RES target, then copied up: a wall is soft by nature). A screen-filling quad: each (→ §2, docs/freefall.md MODULE NOTES)
- **night-fx.js#4** — ---- THE ROOFTOP's SKY = FREEFALL's OWN PANORAMA, AT FULL RESOLUTION (the add-on, Nov 26 — the owner: JAYWALK's skyline stretched round the (→ §3, docs/freefall.md MODULE NOTES)
- **night-fx.js#5** — ---- THE SLICES: ONE instanced mesh for every solid slice in sight. A slice = a wedge of the ring (aE = its own coordinates: across the (→ §4, docs/freefall.md MODULE NOTES)
- **night-fx.js#6** — ---- THE BALL: a white-hot core (its CENTRE decides — the hottest point IS the centre), a warm edge; THE BLAZE turns it to fire
- **night-fx.js#7** — ---- THE LIGHTS (one instanced quad, added light): aP = (its place, its half size) · aQ = (its kind, its strength, stretch up — a (→ §5, docs/freefall.md MODULE NOTES)
- **night-fx.js#8** — THE FLAMES: billowing flame SPRITES (Kenney's Particle Pack — assets/freefall/fx/blaze.webp: two flames, the hot speckle, the smoke), (→ §6, docs/freefall.md MODULE NOTES)
- **night-fx.js#9** — THE RIBBON: the fire's tail behind the ball — a strip that waves like a flame (it bends more towards its tip), in the same ramp: white along its heart at the ball, yellow, orange, neon pink at its edges + its tip
- **night-fx.js#10** — ---- THE SHARDS: a shattered slice's pieces — real 3D chips thrown out + down, tumbling, flown HERE (a shard = its start, its throw, its tumble axis, (its birth, its life, its size, its spin), its colour: nothing is stepped on the CPU)
- **night-fx.js#11** — ---- THE SPARKS (HIGH RISE's): a spark = its start (aO), its throw (aV), (its birth s, its life s, its width) in aT, its colour — a streak from where it was 35 ms ago to where it is, under gravity. Added light.
- **night-fx.js#12** — ---- YOUR BEST's GOLD TAPE (HIGH RISE's idea, round a ring): ONE thin line of gold light round the rim of your best floor + a soft glow off it — never a fill. The line covers what is behind it (its gold stays gold on a pink floor); held down in the bloom pass.
- **night-fx.js#13** — ---- THE HALF-RES BLOOM (HIGH RISE's — tier 2 only): the scene's LIGHTS again (every material's uBloom pass) → a half-res target → blurred at a quarter → added back over the picture

#### night.js
- **night.js#1** — FREEFALL — THE SCENE: THE NIGHT LOOK (F2) + THE DAY LOOK (F3 — ONE scene, a LOOK: `setLook('day' | 'night')`, read LIVE; every material (→ §1, docs/freefall.md MODULE NOTES)
- **night.js#2** — THE CAMERA (the graybox's): in front of the ball, `pitch`° down, a `fov`° lens; `ballY` = where the ball's floor sits on the screen
- **night.js#3** — THE POSES: `play` (the graybox's camera) · `open` (THE OPENING: high over the tower top, further back — the skyline in sight)
- **night.js#4** — (F3B — the fresh-eyes review: THE FINISH's own camera — the ball lower on the screen, the bed + what bursts over it in the picture's middle)
- **night.js#5** — a FINISH: the tower's core ends as a broken stump in the sand beside the ball — this tall (never a ball on an empty beach) F5B — THE BOTTOM's share picture: the ball's round halo at this share of its own (the gold card's white pool round the ball)
- **night.js#6** (`export const STUMP = 0;`) — (F5B — the fresh-eyes review: the stump stood BEHIND the ball, its foot hidden by it — it read as a block FLOATING over the ball in the hero moment + on the gold card: the core now ends in the sand)
- **night.js#7** — THE BLAZE's flame sprites: a FIXED pool — the tiers trim how many are lit a second (FLAME_RATE: tier 0 · 1 · 2), never the pool
- **night.js#8** — (F5B — THE WATER SWAP: UNDER THE HARBOR by night is UNDER THE WATER too — the day's water in night inks: its `1` + its rising bubbles)
- **night.js#9** (`[0.5, 0.62, 0.86, 0.2, 0.37, 0.72, 0.03, 0.04, 0.0`) — THE OFFICES: sunlit glass, daylight blue (the wall held down: white floors read on it) — F5A's add-on: its haze a DEEPER blue (it was the floors' own pale periwinkle: 0.5, 0.68, 0.92)
- **night.js#10** — an area's haze strength by day (how far the tower's lower floors fade into it): THE ROOFTOP has almost none — F3B: NO fog wash over the roof below
- **night.js#11** — THE MOTES by kind: [the shader's kind (1 a bubble · 2 a soft dot), its speed in floors a second (+ = rising), its size, its strength, its colour]
- **night.js#12** — a slice = a wedge of the ring: its top, its outer wall, its two cut sides (the foot + the pillar's side are never seen)
- **night.js#13** — (the palettes in linear light, flat: an area's 15 numbers — a · b · rim · day · dayRim; the trench's laps after the areas')
- **night.js#14** — (F3 — THE LOOK) 1 = day · by day a light COVERS what is behind it (added light is lost on a bright ground) · the haze the tower fades into · the caustics on the slices
- **night.js#15** — (F4A — THE HAZE FOLLOWS THE FLOOR: the area BELOW the border in sight has its own haze, strength + caustics — uFogSeam = that border's height)
- **night.js#16** — (a twin is BUILT from the material's own pieces + the SAME uniforms object — never cloned: a clone copies every uniform, the wall's target too)
- **night.js#17** — (F3B — THE BREAKTHROUGHS) the room's lights come on under a broken skylight · the light shafts under the harbor's surface
- **night.js#18** — THE ROOFTOP's SKY (the add-on, Nov 26): FREEFALL's own panorama on a FULL-RESOLUTION quad over the half-res wall — drawn only while the rooftop is on screen (the opening + floors 0–39); it shares the wall's camera + seam + darkness uniforms (the same objects)
- **night.js#19** — THE ROOF BELOW (F3B): the painting + the city's tile, its plane (set every frame — draw()), how much of it is there, the skylight open
- **night.js#20** (`tGrain: { value: null }, uHaveG: { value: 0 }, uGr`) — (F5A — THE ROOF GRAIN: its detail tile · how much of it is in — 0 far below, 1 over the landing)
- **night.js#21** — (NOT `transparent`: three.js draws every transparent mesh after the opaque ones — the sky would lie over the pillar + the ball. It is  an opaque-pass mesh, second in the scene's order, that blends itself over the wall by its own alpha)
- **night.js#22** — the pictures: decoded off the frame (createImageBitmap) and uploaded AT ONCE (HIGH RISE's LAG RULES 1) — never at their first draw
- **night.js#23** — (`repeat`: true = it tiles both ways · 2 = THE PANORAMA, round the compass only · 3 = THE CITY's tile, MIRRORED both ways · 4 = ONE picture, never repeated)
- **night.js#24** — (`repeat` 2 = THE PANORAMA: it repeats on u only, its mipmaps + the GPU's anisotropy keep its windows windows at every tier)
- **night.js#25** — (F3B: every picture of the look is in memory at once now — once it is ON THE GPU its decoded bitmap is let go: half the memory.  A lost context builds the whole scene again from the network's cache — night.js never uploads a texture twice)
- **night.js#26** — (a wall's name + its address by look, made ONCE — a frame builds no string: [night, day][the area]; the night's keys are the walls' own names)
- **night.js#27** — THE ROOFTOP: FREEFALL's own panoramas — the night's, the day's (the look's own is the only one asked for; JAYWALK's skyline is no longer used)
- **night.js#28** — THE BREAKTHROUGHS' textures (F3B): the sprites, the seabed's sand (F5A: the water is worked out in its shader — Water 001's normal map is gone)
- **night.js#29** — THE STUTTERS (F3B — the owner's iPhone: HITCH 9 a run): a picture's first upload mid-run was a long frame — EVERY picture of the look on screen is asked for behind the opening (the four walls, the panorama, the roof below + its city; the breakthroughs' textures above): nothing is decoded or uploaded while a run is on (a look that turns mid-run asks for its own set at once)
- **night.js#30** — ---- THE SHARDS + THE SPARKS + THE LIGHTS (pools — a shatter writes into the next free records, the shaders fly them)
- **night.js#31** — THE MOTES (F3 — by day: UNDER THE HARBOR's rising bubbles, THE DEEP's drifting particles, the dust in a sunlit room): a FIXED pool of quads flown in their shader (a mote's place is a pure function of the time) — the tiers trim how many are drawn
- **night.js#32** — THE ROOF's PLANE in the world (set every frame — roofPlane()): the roof below's painting, the skylight's deck, frame + glass all lie on it
- **night.js#33** — THE BREAKTHROUGHS (F3B — breaks.js): the skylight (its deck, frame + glass), the water, the seabed + its rocks, the sprites — each drawn only while its floor is near; they read the scene through these few hands (the spark pool, the camera's kick, a flash on the floors)
- **night.js#34** — (the draw order, fixed once: the shaft · the pillar · the slices · the breakthroughs' planes · the tape · the shards · the motes · the fire's ribbon + flames · the ball — its white heart on top of its own fire · the lights · the sparks · the sprites)
- **night.js#35** — ---- the floors in sight: a ring of records written INTO (never a new object in play) + what happened to each (broken · cracked · its flashes)
- **night.js#36** — THE AREA PALETTE, DEPTH-RELATIVE: this floor's own colour — a → b down its area; its last three floors lean to the next area's
- **night.js#37** — FIX B — THE TEST PAGE's A/B SWITCHES (`o.ab` — play.js; the cartridge passes none: everything on) · the frame's own clocks for `?fps=2`
- **night.js#38** — a FINISH's floor (match + daily: THE BOTTOM — no floor is drawn from there down: the seabed is the floor) · −1 = endless
- **night.js#39** — (F5A — THE SHARE CARD's STAGED frame, shot() below: the camera's step back · the glow's share · no punch light, no sparks)
- **night.js#40** — a scene built again mid-run (a lost context): what the events so far did to the floors still in sight — no effect is played again
- **night.js#41** — the camera looks at a point below the ball's floor so that floor sits `ballY` down the screen (the graybox's maths)
- **night.js#42** — the screen pixels ONE RADIAN of tower turn moves the ring under the ball IN THE PLAY POSE (the drag's 1 : 1 — never the opening's)
- **night.js#43** — the ball's height over its floor's top (world units) at `tau` ticks — the VIEW's own arc between the landings the engine gave
- **night.js#44** (`if (run.st === 'made') return SHAPE.H * (1 - u) * `) — (F3B — THE BOTTOM: the finish's last drop onto the seabed is the VIEW's own — `tau` runs on past the run's end)
- **night.js#45** — the walls the shaft shows now: the camera's area (A) + the next one (B), the seam between them at a world height — in the LOOK's own pictures + numbers
- **night.js#46** — F4B — THE GHOSTS (ghost-fx.js): the match's rivals on MY tower — their own small scene over the picture's depth; the stage hands the records (ghosts.js steps them), this only places + draws them
- **night.js#47** — a rival passed a BREAKTHROUGH (the skylight · the splashdown · THE BOTTOM): a small echo only — a few sparks in their colour where their ball is
- **night.js#48** — one frame: the run, `tau` = the clock in ticks (a fraction into the next one), `dt` ms since the last frame, `extra` = angle units the tower shows ahead of the run (the finger's moves before tick 0)
- **night.js#49** — (F3B — a FINISH: the run is over at the tick the 200th floor is passed, the ball's last drop onto THE BOTTOM is the view's — its clock runs on)
- **night.js#50** — (a FINISH: over the last floor's fall the core stays behind as a STUMP in the sand — it stops going down with the ball a little short of the bed)
- **night.js#51** (`pillar.position.y = -(want > S[CAMY] ? want : S[CA`) — (its cap flush with the ball's floor — the dark eye in the middle of the top ring; it goes down with the BALL's own glide: never a stub over the floor it lands on)
- **night.js#52** — (a finish: no floor from THE BOTTOM down — the seabed is the floor · THE ROOF is shut until the skylight breaks: nothing under it shows)
- **night.js#53** (`LC[0] = 1; LC[1] = day ? 0.09 + 0.13 * bz : 0.42 -`) — (lit: the fire's own neon-pink outer glow; unlit: as it was — by day the pink ball's own #ff50aa)
- **night.js#54** — THE BLAZE = NEON FIRE: the ribbon behind the ball, flames shed where it has just been (it falls away from them: a billowing column), embers drifting off it — a fixed budget, the tier trims the rate
- **night.js#55** — THE LOOK's own (F3 — by day): the haze the tower fades into (the ball's area's — it eases across a border), THE CAUSTICS on the slices (→ §2, docs/freefall.md MODULE NOTES)
- **night.js#56** — THE BREAKTHROUGHS' word back: the skylight open (the room below shows under the seam), the roof below gone, the room's lights, the shafts
- **night.js#57** (`if (staged) { sparks.visible = false; if (state ==`) — (… and THE BOTTOM's picture without the last floor's red shards: red is the death colour — never the subject of the WIN card)
- **night.js#58** (`if (bloom && tier === 2) bloom.render(scene, cam, `) — (by day only the ball + the fire give light — and less of it: the scene is bright already)
- **night.js#59** — F4B — THE GHOSTS: over the finished picture, on its own depth (seen · x-ray where the tower hides them · the name tags on top)
- **night.js#60** — THE WARM FRAME: one of everything, drawn once before the first drag — every program built, every buffer uploaded (HIGH RISE's LAG RULES 3)
- **night.js#61** (`breaks.force(true);`) — (F3B: the breakthroughs' pieces drawn once too — in the picture AND the bloom pass: no program is built at floor 30)
- **night.js#62** — THE LOOK, live (F3): 'day' | 'night' — at once (the other look's pictures come in off the frame; until one lands its wall shows the area's tint)
- **night.js#63** (`preload();`) — (the look's own pictures — asked for at once: a look that turns mid-run has them a moment later)
- **night.js#64** — YOUR BEST's tape: gold — but on GOLD floors (THE SPEAKEASY's brass) WHITE with a dark edge, in both looks (F3B — the owner)
- **night.js#65** (`if (!o.alive) { if (!o.party) breaks.quiet(true); `) — (FIX B — `party`: the finish's celebration stays in the zoomed-in picture)   // (THE BOTTOM: the ball on the seabed in its gold ring — the dust would lie over it; F5B: the ring crisp, the ball's halo small)
- **night.js#66** — (the slice under the ball wears no leftover flash in the picture: it reads RED — its glow is THE MARK's, red-hot, in draw())
- **night.js#67** — where things are on the screen — the page's own check: the ball (its centre + its size in px), its floor's line, the floors in sight under it
- **night.js#68** — the screen y (0 … 1) of the TOP of the ball at the top of a bounce on its floor, in the PLAY pose — the HUD must end above it
- **night.js#69** — FIX A — THE TITLE's FIRST LOOK: the look's panorama + the roof below + its city are in (the opening holds dark until then)

#### view.js
- **view.js#1** — FREEFALL — THE GAME's SCREEN (F4A — docs/freefall.md "THE CARTRIDGE" · "THE PROOF"; HIGH RISE's view.js is the pattern): THE STAGE (→ §1, docs/freefall.md MODULE NOTES)
- **view.js#2** — the podium is waited this long after a proven run's end before the stage's own card says NO SIGNAL (never a frozen screen)
- **view.js#3** — PLAY AGAIN on the stage's own card: the orphan match's end is waited this long before the stage starts over in it
- **view.js#4** — F4B — a MATCH: a match is over (the host's step) while this phone's own ball still falls: the podium waits for its end at most this long
- **view.js#5** — … the cause's words stay this long over the scene before Call the Winner / the watcher's view (THE FINISH: its moment is seen first)
- **view.js#6** — FIX B — S8: the line on a phone that is not in the room's solo run · S9: the podium's plain list comes this long after it, if the block has no rows
- **view.js#7** — THE SCENE STAYS WARM over PLAY AGAIN (the console's INSTANT AGAIN remounts the view): the stage is parked a moment, the next mount takes it back (its WebGL context, its programs, its pictures, its decoded sounds) — anything else frees it at once. The stage is ONE object whose driver (`drv`) hands every call to the view that holds it now (`cur`).
- **view.js#8** (`said: { seen: s => ls.get('ff:last') === s, keep: `) — (FIX A — S14: LAST ONE STANDING once a match, a refresh too)   // (THE LOOK LOCK: a match's look = the host's stamp, game.look)
- **view.js#9** — YOUR BEST: the SERVER's — the best it last told this phone (a counted run's answer) — once counting is ON; while THE SWITCH is OFF this phone's own (the test page's). A run on this stage never writes it.
- **view.js#10** — F5C — THE MUSIC DUCKS under the big moments (sounds.js#DUCK — JAYWALK's view.js#applyDuck): the level found is put back after
- **view.js#11** (`let final = null, finalWrap = null, goTimer = 0, f`) — (capN: the log's events through a hold whose way back got no stamp — nothing past them is sent)
- **view.js#12** (`let holdSrv = 0, holdN = 0;`) — (holdN: the log's events through that hold — its chunk is ACKNOWLEDGED once the writer's `acked` reaches it)   // (F4B — THE PAUSE GAP: the SERVER's time this phone's last hold was made at — its chunk must be stamped within GRANT_PHONE_MS of it)
- **view.js#13** — FIX B — Grok's G2: A YIELDED DUPLICATE TAB (the same slot open twice on a desk: `state.dupTab` — app.js) NEVER WRITES PROOF: no strand, no GO, no chunk, no end; a running match is adopted as a SPECTATOR (`dupSeen`). The tab takes over (dupTab → false) → the normal sync, as a refresh does (a match re-adopted: a rejoin of this player's own moves; a solo run stranded from its node)
- **view.js#14** (`let outSrv = 0, finalRes = '', plainT = 0;`) — (FIX B — S1: the server's time my run ended · the results the podium shows · S9: the fallback's check)
- **view.js#15** — THE CONSOLE FIX — THE RUN HOLD (kit/run-hold.js; docs/match-kit.md "A LIVE PROVEN RUN IS NEVER TAKEN AWAY BY THE HOST"): this phone's own PROVEN run is played to its own end whatever the host's state says — no podium over it, the router keeps this screen through a moved-on room; then its end is written and the phone follows. The podium waits for the rivals' live runs the same way.
- **view.js#16** — the podium after a wait: scored from the nodes as they stand now (the host's own step — director.js#finalPatch), never an early `final`'s numbers
- **view.js#17** — a chunk / the end still in flight when the match left `play` is an EXPECTED refusal — counted, never a row (JAYWALK's THE LATE PROOF CHUNK)
- **view.js#18** — THE PROOF (kit/proof-writer.js — JAYWALK's + HIGH RISE's): the log's FINAL events go up as chunks, every 250 ms while there are new ones, each stamped by the SERVER when it arrives; ONE burst at a time, a refused chunk sent again, never dropped on the mirror alone; then `e` behind the last chunk's acknowledgement
- **view.js#19** — GO: the proof node's first write — the SERVER's time, read back → the seed + tick 0. → what the stage adopts: { seed, t0, note }
- **view.js#20** — (A LATE ANSWER NEVER TOUCHES A RUN THAT WENT ON: each call checks ITS OWN state — done / gone / another match — BEFORE it writes anything of the view's)
- **view.js#21** (`if (dup()) { go = 0; proven = false; whyNot = 'dup`) — (FIX B: a yielded tab — its run plays, never proven; the GO stays unspent for the tab that plays)
- **view.js#22** — THE SOLO GO (highrise/go.js): THE STAMP + the GO, tried again when refused, the server's copy of the node read again while an answer is owed — all inside GO_WAIT_MS. THE STAMP first: the tree's first write (kit/proof-io.js#stampT0 — t0 + the room's tree counter)
- **view.js#23** — (F4B — THE FRESH-EYES REVIEW: the GO is a TRANSACTION, NEVER APPLIED LOCALLY — as a match's. A plain set shows in this phone's  own mirror at once with the phone's GUESS of the server's time: a look at the node while the write was still in the air took  that guess for the GO — the phone then played one tower, the judge replayed another)
- **view.js#24** — (a GO already carrying chunks = a run of before a refresh: never started again · an answer that took too long: the darkness has  most of its grace already — the run plays UNPROVEN; the GO stays without an end: nothing of it is ever counted)
- **view.js#25** — F4B — THE PAUSE GAP: WAS THIS PAUSE GRANTED? The hold's own chunk (the hold + every move before it) must have ARRIVED — the SERVER's (→ §2, docs/freefall.md MODULE NOTES)
- **view.js#26** — → true (the i-th hold's chunk was stamped in time) | false (it was not — or it is not there); rejects = no answer (the line)
- **view.js#27** — THE FRESH-EYES REVIEW (HIGH): this phone's mirror answers a read from its LOCAL view — a chunk still in the air is there with the (→ §3, docs/freefall.md MODULE NOTES)
- **view.js#28** (`if (capN < 0) capN = finalCount(S.run());`) — (the run is still held here: every event through the hold is final, none past it exists)
- **view.js#29** — the run is over: the last chunk, then `e` — the host's step ends the match on it (a signal: never read as a score)
- **view.js#30** (`if (!outSrv && isMatch) outSrv = serverNow();`) — (FIX B — S1: the moment MY end was written — the host's podium after it is a late one only if it came before)
- **view.js#31** — "YOUR OWN PHONE MISSED THE GO": has a ball NOBODY STEERED already ended on the match's clock? (the darkness — the engine's own answer)
- **view.js#32** — "YOUR OWN PHONE MISSED THE GO" (HIGH RISE's): it reaches the match's real clock with NO moves of its own, and on that clock the darkness has already ended a ball nobody steered — it WATCHES (a late joiner's view), told plainly; its end is signalled (the room does not wait 18 s for it); the server counts no player who passed no floor
- **view.js#33** (`feedRivals(g, runs || {});`) — (the ghosts are set BEFORE the stage adopts: it starts every one of them on the match's seed)
- **view.js#34** — OUT in a match: the cause's words over the scene for a moment, then Call the Winner (two or more still falling), then WATCH THE LEADER
- **view.js#35** — (JAYWALK's THE LATE k WRITE: never a pick for a player whose own end is already here; a refusal after the match moved on is expected)
- **view.js#36** — WHOM THE WATCHER FOLLOWS: the one picked by a tap while they fall · else THE LEADER (the one you follow STAYS while they fall)
- **view.js#37** — (a rival with NO NEWS — a dead phone, a dropped signal: `lost` — is never OUT on this screen, so it stayed "live" for ever: the line  said WATCHING <the dead phone> for the whole wait and WAITING FOR … · NO SIGNAL below could never show. The words count the ones seen falling.)
- **view.js#38** — (TWO SHORT LINES — the match's end-to-end run: one long line wrapped to three at 390: who + their floor, then the hint / your call)
- **view.js#39** (`const sub = [callLine, up.length && F && hint ? (c`) — (a 12-letter name beside YOUR CALL: the hint in its short form — the line stays ONE line at 375)
- **view.js#40** — the seed + tick 0 (match.js#startOf: THE NODES ARE THE TRUTH) — in the count and in `play` alike; the game's own only with no node to read (UNPROVEN)
- **view.js#41** — (never adopted from the game alone while the proof mirror is still on its way — a refresh mid-run would take the match with NO moves  of its own. A proven match in `play` always has a node to read: wait for it.)
- **view.js#42** — (THE PROOF PASS: a GO of this phone's own that landed LATER than the window after THE FIRST GO is no run — the server drops it  (core/proof.js#onTime): nothing is written for it, the out card says NOT COUNTED.)
- **view.js#43** — (THE CONSOLE FIX: once proven, the host's game can not take it back — participants / `unproven` rewritten mid-run stopped the chunks)
- **view.js#44** — (… a phone that MISSED THE START and has a GO of its own: its end is signalled once — the room never waits 18 s for it)
- **view.js#45** — (a run that ENDED while the match was marked unproven — the host's hiccup — never wrote its `e`: once proven again, the end goes up now)
- **view.js#46** — THE PODIUM for everyone (the host's step) — once this player's own end has been SEEN (the stage's end hold, the finish's moment); a (→ §4, docs/freefall.md MODULE NOTES)
- **view.js#47** — FIX B — S1: THE HOST RE-SCORED (a silent phone's end landed after the podium — director.js#rescore): every phone's podium follows
- **view.js#48** — the stage's end moment in a match: OUT (or the finish / the bell) — the watcher's view follows; the podium comes with the host's step
- **view.js#49** — the end card's moment: a PROVEN run ends on the console's podium (it comes with the host's step); an UNPROVEN one on the stage's own card
- **view.js#50** — (the end has not reached the room — no signal: never a frozen screen; the run is in the node / the queue and counts when it lands)
- **view.js#51** — (FIX B — S8: BACK on a phone that is not the host — a friend back after the start, a solo player whose host role moved on: the  console's own way out of the match (ui/final.js's), never a silent no-op with the button left busy)
- **view.js#52** — (a MATCH's rows: everyone in order with their floors + how their run ended — the console lists them as slim cards)
- **view.js#53** — F4B — THE END SCREEN's HEADER = THE LOGO (the owner's approved mock): title-05's lettering + the mode in small teal caps, in the console frame's own header slot (the frame's kicker words stay for a reader: the logo is the heading)
- **view.js#54** — FIX B — S9 THE PODIUM's FALLBACK: in a match the shared block (ui/end-board.js — lazy) is the ONLY place that names the winner; if it did not load, or its kits failed (no rows), a plain three-line list in the body says who fell the deepest
- **view.js#55** — (FIX B — G2: the yielded tab TAKES OVER: as a refresh — a match adopted as a watcher is adopted again (a rejoin of the moves in the node)) (the fresh-eyes review — MUST: EVERY edge, both ways: a tab that yields mid-run is adopted again as a WATCHER — its local run, which  can no longer be written, is dropped — and a tab that takes over is adopted again from the node, whatever it was before)
- **view.js#56** — (… a SOLO run that was proven when its tab yielded: the writer reads `proven` — it sends nothing while yielded, and goes on after)
- **view.js#57** (`if (matchLeft()) lateProof('seen');`) — (from the moment this phone sees the match end, a chunk / e still in flight is an expected refusal)
- **view.js#58** — FIX B — S8: a phone NOT in the room's solo run (back after its start): no GO, no run — the line says so; the podium comes as for everyone
- **view.js#59** — (F4B — THE PAUSE GAP: a HELD run's log — the hold with it — leaves AT ONCE, even behind a chunk in the air: its arrival is what grants the pause)
- **view.js#60** — FIX B — S6 (a): a deliberate LEAVE (the room left) mid-run with a live proven run: its END goes up now (the writer sends it behind the last chunk, even closed) — the others never wait 18 + 75 s for a phone that left. The judge scores the log as it stands.

#### break-fx.js
- **break-fx.js#1** — FREEFALL — THE BREAKTHROUGHS' SHADERS (F3B — docs/freefall.md "THE BREAKTHROUGHS"; breaks.js builds the pieces, night.js owns the ONE (→ §1, docs/freefall.md MODULE NOTES)
- **break-fx.js#2** — ---- THE SPRITES (a FIXED pool of quads, flown HERE — the tiers trim how many are shed, never the pool): dust + foam + mist (soft (→ §2, docs/freefall.md MODULE NOTES)
- **break-fx.js#3** — ---- A PANE THAT BREAKS (the skylight's glass · the seabed that cracks open): ONE instanced mesh of TRIANGLES — the pieces it will break (→ §3, docs/freefall.md MODULE NOTES)
- **break-fx.js#4** — ---- THE SKYLIGHT's FRAME (instanced boxes: aP its place, aS its size, aQ = its kind — 0 the outer frame · 1 a glazing bar · 2 a NEON TUBE —, its number round the frame, a seed): by night the tubes outline the frame; the hit SHORTS them — they flicker out one after the other round it (uBreakT); the glazing bars fall away with the glass. By day the tubes are unlit. F4B — the skylight's outer frame + its tubes are gone this long after the break (the deck's own 0.25 s — DECK_F)
- **break-fx.js#5** — ---- THE ROOF's DECK round the skylight (the painting itself on the roof's own plane — the same picture the roof below shows, with a fine grain of its own for when it is close; it fades out all round into it): a hole where the skylight's own glass is; by night the neon tubes' light lies on it (until they short).
- **break-fx.js#6** — ---- THE WATER (THE SPLASHDOWN — floor 120): a real plane across the shaft. F5A — THE WATER SURFACE REBUILT to the owner's two targets (→ §4, docs/freefall.md MODULE NOTES)
- **break-fx.js#7** — FIX A — the ripple map's slopes were stretched × RIP_K when it was baked (scripts/build-freefall-assets.py#RIP_K)
- **break-fx.js#8** — ---- THE SEABED (THE BOTTOM — floor 200): real sand (Ground 055 S: colour + normal), lit from above; the tower's own glow + the ball's light lie on it; by day the water's caustics. THE IMPACT: a shockwave ring of sand + light runs out from under the ball (uImpT). SAND = the look, shared by the plane (SEABED_F — outside the square that cracks) and the pieces (CHUNK_F — the square that cracks open).
- **break-fx.js#9** — … a rock's SHADOW on the sand (a soft dark pool under it, thrown a little away from the light — the same instances as the rocks)
- **break-fx.js#10** — ---- THE DAY FINISH's SUN RAYS (F5A — THE DAY CELEBRATION): shafts of sunlight falling through the water from high above onto the spot where the ball came down — a fan of soft moving rays on one upright card behind the ball (turned to the camera in its vertex shader), pure added light; it comes with the burst of bubbles (uT0) and is gone 3.4 s later.

#### breaks.js
- **breaks.js#1** — FREEFALL — THE BREAKTHROUGHS (F3B — docs/freefall.md "THE BREAKTHROUGHS"): THE SKYLIGHT (floor 40, the rooftop → the offices) · THE (→ §1, docs/freefall.md MODULE NOTES)
- **breaks.js#2** — the skylight: its glass's half size (the ring is 1 wide: it passes inside the frame) · how far above floor 40 the pane lies · its frame's bar
- **breaks.js#3** — the water: how far above floor 120 the surface lies · THE WATERLINE's sweep up the screen (s after the plunge, for how long)
- **breaks.js#4** — the seabed: how far under floor 200's top it lies in SOLO (under that floor's own slab — a finish has no floor 200: the bed IS the floor) · the square that cracks open
- **breaks.js#5** (`export const SEABED = Object.freeze({ down: 0.26, `) — (mouth — SOLO: the half-width of THE TRENCH's MOUTH, the cleft the tower goes on down: the rings' 1.0 + a margin)
- **breaks.js#6** — a break is only PLAYED when its moment is fresh: an event this many ticks old (a batch that came back from a hidden page) just happens
- **breaks.js#7** — the pieces a square pane breaks into: triangles laid out round the point of impact (ix, iz) — `sectors` round it, `rings` out to the pane's own edge (its four corners are among the rays: the pane is covered exactly)
- **breaks.js#8** — one sprite into the pool: its start, its throw, its life, its size (birth → end), its cell, its gravity, its drag, how far it swirls, its spin, its colour, how much it covers
- **breaks.js#9** — ---- THE SKYLIGHT: the deck round it (the roof's own painting, at the skylight's true size), its frame + neon tubes, its glass
- **breaks.js#10** — (the frame: four outer bars · the glazing bars — 5 each way, the painting's 6 × 6 panes · eight neon tubes, two a side)
- **breaks.js#11** — (THE ROOF's PLANE — night.js's own matrix, set every frame: the skylight rides the roof seen far below, and IS the true roof at the hit)
- **breaks.js#12** — (F5A — THE WATER SURFACE: worked out in its shader — the wall's own painting is all it reads; its ripple LINES need the derivatives)
- **breaks.js#13** — (… + FRONT_ROCKS more in front of the ball, a FINISH's only — the last ones of the list: the bed there is whole, and never an empty beach)
- **breaks.js#14** (`{`) — F5A — A BOULDER WORN BY THE WATER (it was the ball of a coarse icosahedron with every corner knocked its own way: a spiky low-poly
- **breaks.js#15** — lump): a finer ball pushed about by a SLOW noise of its direction — broad shoulders + hollows, no spikes —, flatter than it is wide; its normal is the pushed surface's own (two near directions, their cross): smooth light, the same at a shared corner
- **breaks.js#16** — (… and never in THE TRENCH's MOUTH — the cleft that runs from the tower toward the viewer: a rock there would hang in the air in SOLO)
- **breaks.js#17** — ---- the state (numbers only): each breakthrough's stage · the tick its moment is due · the scene time it happened at
- **breaks.js#18** (`bedHole.value = fin === BREAK_FLOORS.bottom ? 0 : `) — (SOLO: the tower goes on down THE TRENCH's MOUTH — the floor under the ball is always in sight)
- **breaks.js#19** — an event of the run (engine.js) at the run's clock `tau`: an `area` event's tick is the tick the ball leaves the floor above
- **breaks.js#20** — THE SHORT (night): the neon tubes throw a shower of sparks — white-blue + orange — from all round the frame; by day a few white glints of glass
- **breaks.js#21** (`for (let k = 0; k < (X.reduce ? 6 : share(22)); k+`) — (F5A — the review: fewer, finer, under white — the crown was a clipped white core with hard bars)
- **breaks.js#22** (`for (let k = 0; k < share(6); k++) { const a = k /`) — (F5B — THE CROWN CAPPED: six puffs spread round the ring, never piled on one point, in the water's own aqua / cyan at most CROWN's light — it flashed near-white for a frame; F5A: by day a touch of the water's own aqua, born smaller + clear of the surface — the crown was one clipped white lump cut flat by the water)
- **breaks.js#23** (`for (let k = 0; k < share(7); k++) { const a = k /`) — (F5B: the ring of foam in the water's own colour — its seven large puffs piled up into the white cloud)
- **breaks.js#24** — the dust cloud: sand lifted off the bed, rolling out + up, slowed by the water (a FINISH: all round the ball · SOLO: off the shelves)
- **breaks.js#25** — (F5A — SOFT: many thin veils of lifted sand in the sand's own lit colour — never a few heavy dark blobs) (a veil's light is its colour × its cover: piled up, the veils come to the dust's own colour — never to white)
- **breaks.js#26** — a FINISH: the celebration comes right after — by night the firework, by day THE DAY CELEBRATION (F5A: bubbles + sun rays)
- **breaks.js#27** — one firework-style burst: glowing stars thrown out all round a point, slowed by the water, + a glint at its heart
- **breaks.js#28** — (F4B — THE FRAME BAR: once the pane breaks nothing of the skylight / the roof stays between the camera and the floors — the deck +  the outer frame + its tubes are gone in 0.25 s (their shaders), the glazing bars fall with the shards: not drawn at all 1.6 s on)
- **breaks.js#29** (`const spNear = spSt < 2 && camY > 104 && camY < 12`) — (asked AFTER the sweep's own step: the plane is gone in the very frame the camera is under)
- **breaks.js#30** — THE WAKE under the surface: by night glowing cyan PLANKTON swirls where the ball has just been; by day a trail of small bubbles
- **breaks.js#31** — (the fresh-eyes review: ROUND THE BALL — over the sand, between the ball and the band; never up at the number or off the sides)
- **breaks.js#32** — THE WARM FRAME's share: every piece drawn once (their programs — the picture's + the bloom pass's — are built behind the opening)
- **breaks.js#33** — (F5A — THE SHARE CARD's staged frame of THE BOTTOM: the sprites — the dust over the ball — are left out of that one picture)
- **breaks.js#34** — F5B — THE BOTTOM's SHARE PICTURE (night.js#shot): the gold ring CRISP + tight round the ball, the flash under it held down (the gold card read as a hazy white blur at 360 px) — never in play

#### ghosts.js
- **ghosts.js#1** — FREEFALL — THE GHOSTS (F4B — docs/freefall.md "THE GHOSTS"; JAYWALK's ghosts.js is the pattern: STEPPED conf → run). PURE (no DOM, no (→ §1, docs/freefall.md MODULE NOTES)
- **ghosts.js#2** — a HELD ghost (it would go out / finish, unconfirmed) is drawn where it stood this long (ms) — the network's beat; past it: not drawn until news of it
- **ghosts.js#3** — a ghost this many ticks past its last LANDED move with no end here = NO SIGNAL (a ball nobody steers is out in 9 s: their phone is away)
- **ghosts.js#4** — the ball's own arc between two landings, in world units (pinned equal to night.js#SHAPE by tests/freefall-match.test.mjs — this file imports no view)
- **ghosts.js#5** — a ghost this many floors or more away from me gets an EDGE MARKER (it is off the picture) · at most this many markers each way
- **ghosts.js#6** — … ABOVE me the picture ends sooner (the ball's floor lies a third down the screen: two floors up are under the HUD)
- **ghosts.js#7** — … on a slower line the delay grows with the rival's own lateness (the stage: + half a second at each rebuild), up to this (5 s)
- **ghosts.js#8** — a run's whole state into another run of the SAME seed + mode (their logs are never copied: the drawn run is only ever stepped)
- **ghosts.js#9** — the ball's height over its floor's top at `tau` ticks, in world units — the VIEW's arc (night.js#ballLift's own shape)
- **ghosts.js#10** (`n: 0, pt: -1, pa: 0, moves: 0,`) — the chunks read · the log's own carry (the tick + the angle of the move before) · the moves landed
- **ghosts.js#11** (`done: false, bad: false, fresh: false, seen: false`) — their own end is here · a chunk the engine refused (the judge will refuse that log) · confirmed news since the last frame
- **ghosts.js#12** (`off: false, oa: 0, oy: 0, ot0: 0, oms: 1,`) — the catch-up: the angle (units) + the height (world units) still to close, from when, for how long
- **ghosts.js#13** (`a: 0, y: 0, floor: 0, lost: false, lostAt: 0, over`) — WHAT IS DRAWN: their tower's angle · the ball's height (world y) · its floor · not drawn (no news) · ended (how)
- **ghosts.js#14** — the match's seed moved (THE FIRST GO landed late on this phone): the ghost starts again on it — their chunks are read again
- **ghosts.js#15** — (the confirmed run may END at their last landed move's own tick — the log itself says so — a beat before their `e` is here: the  drawn run then stands where it stood until the end is signalled: OUT ONLY ONCE CONFIRMED BY THEIR OWN END)
- **ghosts.js#16** — THE DRAWN RUN: on to the world's tick with no new move assumed. A landing that would END it is not taken until their own end says so
- **ghosts.js#17** (`if (G.lost && !wasLost) G.lostAt = now;`) — (FIX B — S7: since when — a row LOST longer than LOST_GONE_MS is `gone`: out of the count + LAST ONE STANDING)
- **ghosts.js#18** — WHERE A GHOST IS DRAWN ROUND MY TOWER: the world angle (units, 0 = the front where MY ball is) = (the ball's angle − their tower's) + MY tower's
- **ghosts.js#19** — ---- F5C — THE MATCH MOMENTS (the owner, Nov 27 — JAYWALK's are the pattern: docs/jaywalk.md "THE MATCH MOMENTS") RIVAL OUT: the callout's words — "MIA IS OUT" (never for my own out: I have the crash)
- **ghosts.js#20** — LAST ONE STANDING's line (lead = my floors − the deepest rival's): "+23 FLOORS AHEAD · KEEP FALLING" · "12 FLOORS TO THE LEAD · KEEP FALLING"
- **ghosts.js#21** — FIX A — S14: the rivals who HIT THE BOTTOM (floor 200 — the lead can not be taken from them) → { name: the first of them, n: how many } · null = none
- **ghosts.js#22** — FIX B — S7: a rival with no news this long (a dead phone, a dropped signal) is `gone` — not "PLAYING", never in the way of LAST ONE STANDING, never WATCHED on
- **ghosts.js#23** — whom to follow: `stay` while they are still falling — else THE LEADER among the ones still falling — else the deepest of all ('' = nobody)
- **ghosts.js#24** (`if (r.uid === stay && !r.over && !r.gone) return s`) — (FIX B — S7: the one followed stays while they fall — not once their phone has been silent > LOST_GONE_MS)
- **ghosts.js#25** — a TAP = the next player: the ones still falling, deepest first, round and round (nobody still falling: everyone, deepest first)
- **ghosts.js#26** — (their end here: the whole run. Else the ball goes on by the rules with the tower held — and a landing that would END the run WAITS for  their own `e`, the fatal landing at their last landed move's own tick too: THE FRESH-EYES REVIEW — the playback showed that out a  beat before the end was signalled)
- **ghosts.js#27** — would the next landing / the darkness's next step END this run? (asked on a scratch copy — the watched run itself is never taken there unconfirmed)

#### day-fx.js
- **day-fx.js#1** — FREEFALL — THE DAY LOOK's SHADER PIECES (F3 — docs/freefall.md "THE DAY LOOK"; night.js builds the ONE scene both looks share, night-fx.js (→ §1, docs/freefall.md MODULE NOTES)
- **day-fx.js#2** — THE CAUSTICS (the shader's own — ff-caustics.png is not used): the bright net where ripples of light cross, moving
- **day-fx.js#3** — the wall shader's DAY half (inside its main: `d` the ray, `on` it met the wall, `hit` where, `uv` the wall's own coordinates, `k` 0 = wall A … 1 = wall B below the seam)

#### engine.js
- **engine.js#1** — FREEFALL — THE ENGINE (F1 — docs/freefall.md "THE ENGINE"): THE ONE RULE — the same seed + the same INPUT LOG = the exact same run on (→ §1, docs/freefall.md MODULE NOTES)
- **engine.js#2** (`floor: 0, at: 0,`) — THE FLOORS PASSED (= the floor the ball is on / falling to) · the tick that floor was reached (THE RANKING)
- **engine.js#3** (`clean: 0, blaze: false,`) — floors fallen in a row without a bounce since the last bounce / shatter · THE BLAZE is lit
- **engine.js#4** (`nb: 0, maxNb: 0,`) — THE NO-BOUNCE RUN (gaps + shatters, reset only by a bounce) · its best (TERMINAL VELOCITY)
- **engine.js#5** (`sh: false, saves: 0,`) — (F2) the NEXT landing is the one right after a shatter (never an out) · how often that rule saved the run
- **engine.js#6** — THE DARKNESS is never more than `lead` floors above the deepest floor the ball has reached (and its pace starts again from there — F3B: THE PACE EASES WITH DEPTH, by the floor the ball is on: tuning.js#darkPaceAt)
- **engine.js#7** (`if (!same && n >= MAX_LOG) return 0;`) — (the log is full — one entry a tick at most, so only a rule set with no cap could get here)
- **engine.js#8** — … the same, by the angle to reach: the tower turns the SHORTEST way from where it stands towards `a` (0 … 4095), clamped to MAX SPIN → the units it turned
- **engine.js#9** (`if (T <= run.t) return false;`) — (a tick the run was already stepped to: what happened there stands — the page holds at the NEXT tick)
- **engine.js#10** (`stepTo(run, T, ev);`) — (what is due at T happens: a hold takes nothing away — the landing, the darkness's step)
- **engine.js#11** — THE INPUT LOG as the judge reads it: [{ t, a }] — the ticks A changed at, rising — and (F2) its HOLDS { k: 'hold', t } in their place (a move at a hold's own tick comes before it)
- **engine.js#12** — the slice under the ball on the floor it is on / falling to, at the angle the tower stands at (for the VIEW + the bots)

#### replay.js
- **replay.js#1** — FREEFALL — THE REPLAY + THE JUDGE (F1 — docs/freefall.md "THE JUDGE"): PURE — the SAME code the phone runs (engine.js). The phone shows the replay after every run (REPLAY = LIVE: the owner's determinism check on a real iPhone); the server's judge (api/_lib/freefall.js) = judgeRun. + THE INPUT LOG's packed form.
- **replay.js#2** — a seed = 1 … 64 printable ASCII characters, no space (seedOf makes [0-9a-z]) — nothing a transport could normalise into another seed
- **replay.js#3** — F2 — a HOLD in a log (engine.js#hold): { k: 'hold', t: the PLAY tick the run was held at }. A log = moves { t, a } + holds, in order (a move at a hold's own tick comes before it)
- **replay.js#4** — (THE REVIEW, F3: exactly its two OWN keys — { k: 'hold', t, a: 'x' } or a `k` inherited from a prototype was judged as a hold: two JSON texts for one log)
- **replay.js#5** — (a HOLD — F3: EXACT RESUME — everything up to + at its tick happens, then nothing moves: engine.js#hold; refused = not a log the engine wrote)
- **replay.js#6** — (the engine's own turn(): it must count AT the entry's tick and land ON the entry's angle — anything else is not a log the engine wrote)
- **replay.js#7** — (`until` — A RUN SCORED AS IT STANDS at a tick, a match still going: a whole tick ≥ 0 or nothing; the answer then says `over`)
- **replay.js#8** (`if (!live && !r.over) return { ok: false, why: 'ne`) — (can not happen: the darkness or the cap ends every run — kept as the judge's own floor)
- **replay.js#9** — ---- THE PACKED LOG (F4's run node): event after event, no separator between them — (→ §1, docs/freefall.md MODULE NOTES) ONE move as the packed log writes it — after the event at tick `pt` (the angle before: `pa`); F4A: the proof's chunks are cut from the same text (proof.js)
- **replay.js#10** — → the log [{ t, a } | { k: 'hold', t }], or null (a bad string — or one longer than `maxLen` characters: refused before it is read); '' = an empty log
- **replay.js#11** (`let i = 0, t = -1, a = 0, moved = false;`) — (`moved` = the event before was a MOVE: only then may a hold stand at its very tick — "!0")

#### sounds.js
- **sounds.js#1** — FREEFALL — THE SOUNDS' TABLE (F2 — docs/freefall.md "THE SOUNDS"; the files: audio/freefall/ + CREDITS.md — all CC0; two are JAYWALK's). (→ §1, docs/freefall.md MODULE NOTES) a sound: `file` in audio/<dir>/, played at `rate`, `gain` into the limiter, its priority; `play` = it sounds in a run today
- **sounds.js#2** — F3B — THE BREAKTHROUGHS (CC0). skylight + splashdown come in ≈ 7 dB quieter than the rest (−23.4 / −23.7 LUFS against ≈ −16 — the delivery's own measure): LOUDNESS-MATCHED HERE, by their gain (× 2.34 = + 7.4 dB · × 2.43 = + 7.7 dB over a shatter's 0.85 — the build machine has no MP3 encoder; the limiter holds their peaks). fireworks: soft, on purpose.
- **sounds.js#3** — F5C — THE MATCH MOMENTS: JAYWALK's own two files (referenced, never copied — audio/jaywalk/); a match only. Gains = THE MIX's: the out-drop LOUDER than JAYWALK's 0.28 (−27 dB as played would be lost under the bounces + the whooshes: here ≈ −18 dB)
- **sounds.js#4** — F5C — THE MIX (docs/games/passes/freefall-f5c.md "THE MIX"): every file DECODED + measured (its loudest 300 ms, RMS) with its gain against JAYWALK's table on the SAME limiter + trim — the shared files (AREA ARRIVAL · NEW BEST) at JAYWALK's own gains; the outs, the breakthroughs + the bottom ≈ −12 … −16 dB as played (JAYWALK's HIT −11, its arrival −13); the bounce STAYS SOFT (−18), the whoosh −28. THE MUSIC DUCKS under the big moments (JAYWALK's flyers.js#DUCK): to this share of its level, in / out over these seconds
- **sounds.js#5** — THE MUSIC (F4's cartridge — the console plays it; the test page has none, as HIGH RISE's): the site's mood stations, the evening deck by night
- **sounds.js#6** — the note's pitch (a playback rate) for `n` clean floors in a row (1 = the first fall after a bounce; 0 = a bounce: the note itself)
- **sounds.js#7** — F3B — the breakthroughs' moments after their `area` event (s): the glass + the water 8 ticks on · the seabed a whole fall (18 ticks) on
- **sounds.js#8** — F3B — THE BREAKTHROUGHS, each at the moment the ball gets there (the `area` event is the tick it leaves the floor above: the glass / the water 8 ticks on, the seabed a whole fall on)
- **sounds.js#9** — the note's eight cues (one a step of the scale), a little quieter than a bounce (it rings on every floor of a dive)
- **sounds.js#10** (`if (e.e === 'made') { if (!bed) out.push(CUE.botto`) — (a finish: the seabed's hit was cued by the arrival just before it — a late batch has only this)

#### tuning.js
- **tuning.js#1** — FREEFALL — THE TUNING + THE RULE-SET TABLE (F1 — docs/freefall.md "THE NUMBERS" · "THE RULE-SET TABLE"): EVERY NUMBER OF THE RULES lives (→ §1, docs/freefall.md MODULE NOTES)
- **tuning.js#2** — THE FIXED STEP: the rules count TICKS, never milliseconds — 60 a second. (The view turns its clock into ticks; the rules never read one.)
- **tuning.js#3** — ---- THE TOWER's SHAPE (the same for every rule set: the input log's angles are written in these units) ONE TURN of the tower = 4096 angle units: the tower angle A is an integer 0 … 4095
- **tuning.js#4** — a curve by floor: knots [floor, value], straight lines between them (integers), held before the first + after the last
- **tuning.js#5** — (derived — never tuned by hand) THE FALL WINDOW's reach: the angle a HUMAN-PACED spin covers between a gap and the landing below it (after the reaction)
- **tuning.js#6** — THE HOP: the longest run of red slices a human-paced spin crosses inside ONE bounce (after the reaction), a slice of slack kept
- **tuning.js#7** — (F3 — THE LIGHTS GO OUT = JAYWALK-STYLE PRESSURE, the owner Nov 26: it was 4 s · 150 · 6 — a stopped ball had 15 s and nobody ever SAW (→ §2, docs/freefall.md MODULE NOTES)
- **tuning.js#8** — (F5B — THE BLIND FLOORS, the owner: the floors the skylight (40) + the water (120) hide until their breakthrough carry NO red — the  first landing under them is made blind. A layout rule of the row: nothing counted yet (THE SWITCH is off) — no new rule-set row)
- **tuning.js#9** — ---- THE CLASSIC ROW BY NAME (for the views, the sims + the tests — never a second copy; THE ENGINE + THE JUDGE read `run.R`)
- **tuning.js#10** — THE MODES: `finish` = the floor that ends the run as MADE IT (null = endless) · `capTicks` = the tick the run ends where it stands
- **tuning.js#11** — ---- THE AREAS (by floor — pure, for the views; logic.js#areaOf reads them): THE TRENCH = everything past THE BOTTOM (solo only — the other modes end ON floor 200), the deep's palettes cycled, one LAP every `GEN.lap.every` floors
- **tuning.js#12** — a run's whole log at most: ONE entry a tick (the ticks rise) — so never more entries than the longest mode has ticks
- **tuning.js#13** — the longest a packed entry is: '.' + a gap (≤ 4 base-36 digits: 108000 = "2bc0") + a sign + a turn (≤ 3 digits: 2048 = "1kw")
- **tuning.js#wrap** (moved THE WRAP)
- **tuning.js#endless** — FREEFALL ENDLESS (Dec 1 — the owner: "the one time someone gets to 400, the game must not end because of an arbitrary rule") = THE DEEP ROW, what every new run plays. EVERY MODE IS ENDLESS: no finish floor, no clock — a run ends only at its own out. `capTicks` = THE SAFETY CEILING (never felt: set from the bots, far past the longest of them — "THE CEILING"). Floors 0 … 360 are the classic row's bit for bit; past THE TRENCH's 4th lap `gen.deep` keeps it getting harder a little each lap of 40 floors: THE FAR GAP (`far` · `farMax` — tower-gen.js#endless1), red GATHERS ROUND THE GAP (`ring` — the 256ths a deep lap adds to the chance a slice 2 · 3 slices off the gap is laid red — tower-gen.js#endless2), moving red a tick FASTER a lap down to `paceMin` (movePaceAt). Every fairness rule is still laid slice by slice (≥ 1 gap · ≥ 3 safe · red ≤ 8 · THE FALL WINDOW · NO ISLAND · movers never under a gap · the blind floors).
```
/**
 * THE TABLE. A row:
 *   maxSpin     MAX SPIN: the most the tower may turn in ONE tick (angle units; 171 ≈ 2.5 turns a second) — the phone clamps, the judge refuses more
 *   first       the tick of the FIRST landing (the ball drops in onto floor 0)
 *   bounce      a BOUNCE: the ticks from a landing on a SAFE slice to the next landing on the SAME floor — it never changes with depth
 *   fall        a FALL: the ticks from passing a floor (a gap, or a shatter) to the landing on the next one — it never changes with depth
 *   blaze       THE BLAZE: this many floors fallen in a row without a bounce light it
 *   shatterSafe (F2 — the owner's rule b) THE LANDING RIGHT AFTER A SHATTER is never an out: red there = a BOUNCE (the clean count resets as for any bounce)
 *   dark        THE LIGHTS GO OUT: `grace` ticks of rest, then one floor every `pace` ticks; never more than `lead` floors above the ball's floor.
 *               F3B — IT EASES WITH DEPTH (darkPaceAt): `pace` down to floor `easeFrom`, then a straight line to `paceDeep` at floor `easeTo`,
 *               `paceDeep` from there on — by the floor the BALL is on when a step is set (a row without them: `pace` at every depth)
 *   human       THE HUMAN PACE the fairness proofs are written for: a reaction of `react` ticks, then at most `spin` units a tick (1 turn a second)
 *   gen         THE LAYOUT (tower-gen.js) — difficulty comes from here only. Curves by floor (rampOf), each value in 256ths:
 *                 gaps  the gaps a floor has (512 = 2; the fraction = the chance of one more) · wide  the chance a gap is 2 slices wide (else 1)
 *                 red   the red slices a floor aims for · hug  the chance a slice BESIDE a gap turns red
 *               blind (F5B: the floors that carry NO red — hidden until their breakthrough) · redFrom (no red above it) · hugFrom (red never beside a gap above it) · belowUntil (above it the slices straight below a gap are never red)
 *               windowRamp (THE FALL WINDOW comes in over this many floors from `belowUntil`: the escape a floor may ask for grows from 0 to the human reach)
 *               redMax · safeMin · gapSlicesMax (the hard bounds) · lap { from, every, red, hug } (THE TRENCH: past `from`, every `every` floors
 *               the red aim grows by `red` 256ths and the hug chance by `hug`)
 *               move (F2 — MOVING RED, THE TRENCH only: floors ≥ `from`): { from, pace (the ticks it stays on a slice — a fixed slow rate), max (the
 *               longest track, slices), chance (256ths: a floor of the first lap has one) + lap (… more each lap), two (from this lap TWO reds move) } — tower-gen.js#moverInto
 *   modes       each mode's `finish` (the floor that ends the run as MADE IT; null = endless) + `capTicks` (the tick the run ends where it stands)
 *               + `holds` (F2 — THE HOLD: how often a run may be held — the page hidden / the phone locked; solo only: a match never holds)
 *   (derived)   reach = THE FALL WINDOW's human reach in angle units · hop = the longest red run (slices) a human-paced bounce crosses
 */
```

#### ghost-fx.js
- **ghost-fx.js#1** — FREEFALL — THE GHOSTS' LAYER (F4B — docs/freefall.md "THE GHOSTS"): what a rival LOOKS like on my tower. Its own small scene, drawn (→ §1, docs/freefall.md MODULE NOTES)
- **ghost-fx.js#2** — a ghost's record in the stage's array: [phi (radians round MY tower, 0 = the front), y (the ball's foot, world), r, g, b, alpha (0 = not drawn), near (0 … 1: 1 = an outline, no tag), tag (its atlas row, −1 = none)]
- **ghost-fx.js#3** — THE ATLAS: a row a ghost — the name in the player's colour (lifted toward white: it must read) on a dark rim, at the screen's own sharpness
- **ghost-fx.js#4** (`g.fillStyle = 'rgba(255, 255, 255, 0.2)'; g.fillTe`) — (lifted a little toward white: a dark colour still reads — the player's colour stays the colour)
- **ghost-fx.js#5** (`tex.dispose();`) — (the atlas changed SIZE with the names / the sharpness: the texture's storage is made again — an upload into the old one overflows it)
- **ghost-fx.js#6** — the stage's records → the instances; the tags: over each ghost, away from MY ball, stacked when two would overlap — whole device pixels
- **ghost-fx.js#7** (`if (row < 0 || near > 0.5 || a < 0.5) continue;`) — (the screen review: a tag never FADES with its ball — it is whole, or it is gone and the edge marker names the rival)
- **ghost-fx.js#8** — stacked when two would overlap (the ghosts start on the same slice) — FIX A: asked again until it clears EVERY tag placed (one pass could push it onto a third), a full tag's height apart: never two tags over each other
- **ghost-fx.js#9** — THE WARM FRAME's share: the three programs built behind the opening (one ghost drawn once, off the picture's way)

#### director.js
- **director.js#1** — FREEFALL — THE DIRECTOR (F4A — docs/freefall.md "THE CARTRIDGE"; HIGH RISE's S4A director is the pattern): the PURE host step. THE GAME (→ §1, docs/freefall.md MODULE NOTES)
- **director.js#2** — FIX B — S1: the nodes whose END had landed when the podium was written (`game.ends` — a re-score is owed when another one lands)
- **director.js#3** (`seed: solo ? String(seed) : '',`) — (a MATCH's seed is picked AFTER GO — the step count → play; a SOLO run's from its own GO — never this)
- **director.js#4** — F4B — a MATCH's node: judged on THE FIRST GO's seed + clock (tick 0 = game.playAt — exactly as the server's freefallMatch does)
- **director.js#5** — (THE PROOF PASS — the server's guard, on the host's podium too: a GO later than the window after THE FIRST GO is no run)
- **director.js#6** — (THE NODES ARE THE TRUTH: a match is scored on THE FIRST GO's seed + clock, as the server's own count is; if the game ever said  otherwise the patch puts it right)
- **director.js#7** — (a FIRST GO the server stamped before this host gave up = a hiccup of the host's, not a match without proof: the unproven mark is  taken back and the match falls on the GO's seed + tick 0 — the phones' own startOf already does)
- **director.js#8** — (THE FRESH-EYES REVIEW — AN UNPROVEN RUN's MATCH ENDS TOO: a SOLO run with no GO never writes `e` — its match stayed `play` for ever and  PLAY AGAIN on its card could only start over in the spent match, uncounted. The host — the same phone, a room of one — marks it  ended (`game.x/{uid}`, view.js#again): the match closes with the judge's row of a node that is not there — floor 0, never counted)

#### tower-gen.js
- **tower-gen.js#1** — FREEFALL — THE TOWER (F1 — docs/freefall.md "THE TOWER" · "FAIR BY CONSTRUCTION"): a floor = a ring of 12 slices round the pillar — (→ §1, docs/freefall.md MODULE NOTES)
- **tower-gen.js#2** — the first angle unit of slice `s` (0 … SLICES; SLICES → TURN): the slices are 341 or 342 units wide, every unit in exactly one
- **tower-gen.js#3** — THE SLICE UNDER THE BALL on a floor with `twist`, the tower at angle `a`: floor(((BALL − A − twist) mod 4096) × 12 / 4096)
- **tower-gen.js#4** — a floor's GAPS (a 12-bit mask) — a function of (seed, floor) alone: how many, each 2 slices wide or 1, never touching each other
- **tower-gen.js#5** — walk the ring from the first slice after a red one: the stretches of not-red slices, and the red run that follows each
- **tower-gen.js#6** — a floor's RED slices (a 12-bit mask): laid one at a time, in the seed's order — and only where every fairness rule still holds
- **tower-gen.js#7** — ---- MOVING RED (F2 — THE TRENCH only: floors ≥ gen.move.from — solo; a match / a daily ends ON floor 200 and never lands there). (→ §2, docs/freefall.md MODULE NOTES)
- **tower-gen.js#8** — the slices of a floor (`twist`) that lie straight below a gap of the floor above (`gapUp` / `twistUp`) — any shared point counts → a 12-bit mask
- **tower-gen.js#9** — one more mover for the floor in `out` (its `red` loses the track's own static red) → the mover, or 0 = no room; `other` = the mover the floor already has (0 = none)
- **tower-gen.js#10** — a floor's MOVING RED, written INTO `out` (`m1` · `m2` — 0 = none) — and `out.red` without the tracks' own static red
- **tower-gen.js#11** — floor `i` of the tower with seed hash `h`, written INTO `out` { i, twist, gap, red, m1, m2 } (the engine keeps ONE record a run) → out
- **tower-gen.js#endless1** — ENDLESS — THE FAR GAP (the deep row, past THE TRENCH's 4th lap): each floor's gap lies at least `far` angle units a deep lap (up to `farMax`) round the ring from the gap ABOVE it — a longer, more precise turn every floor, a little more each lap. Pure in (seed, floor): the gaps' world angle walks from floor `from` by a seeded step a floor (≥ the floor's least turn, both ways round) and the floor's TWIST is what puts its gap there. A twist is free in every rule (any value is a legal floor) — THE FALL WINDOW, NO ISLAND and the movers' tracks are all laid against these twists, so every fairness rule holds as before. THE WALK's CACHE: numbers only, nothing allocated — the walk to the last floor asked + the one before it; the engine, the bots and the views ask floor after floor, so a floor costs one step; any other order walks from `from` again (the same value, slower). Pure.
- **tower-gen.js#endless2** — 1b — ENDLESS (the deep row): RED GATHERS ROUND THE GAP — each slice 2, then 3 slices off a gap, by a chance that grows a deep lap at a time (`gen.deep.ring`): the safe ground sits further from the gap, the jump to it is longer. The same `lay` (every fairness rule), the same count of red (`want`) — only WHERE it lies. A row without `gen.deep` (classic) never comes here.

#### shot.js
- **shot.js#1** — FREEFALL — THE RUN's FRAME (F4B — docs/freefall.md "THE SHARE CARD"; HIGH RISE S5's shot.js is the pattern): the picture of the moment a (→ §1, docs/freefall.md MODULE NOTES)
- **shot.js#2** — (F4B — the screen review: at 90 ms the slice was still WHITE-HOT — under a HIT THE RED tab the frame read as a white wedge. At 200 ms  the slice is RED again, a pale flash still on it, the sparks spread in the air: it reads as the hit.) (F5A: THE BOTTOM 390 → 410 — the GOLD ring stands round the ball, inside the picture)
- **shot.js#3** (`export const SHOT_AT = Object.freeze({ red: 200, d`) — (FIX A — N3: 600 — the gold ring at its widest, the camera pulled back: the game's top result its best card)
- **shot.js#4** (`export const SHOT_ZOOM = Object.freeze({ red: 1.32`) — (FIX B: THE BOTTOM zoomed IN — the ball + its gold ring BIG, the celebration round them: the fresh-eyes reviewer was right, FIX A's "pulled back" was wrong)   // (the camera's distance × this: FIX A — N3, the finish pulled back a little)
- **shot.js#5** (`export const SHOT_GLOW = 1.15;`) — (THE MARK's own light under the ball, wide + red-hot — a white flash would whiten the slice: it must read RED)
- **shot.js#6** (`export const stagingOf = cause => { const k = own(`) — (FIX B — `party`: THE BOTTOM's celebration — the dust, the fireworks, the ring's light — stays in the picture)

#### final.js
- **final.js#1** — FREEFALL — THE END SCREEN's BODY in the cartridge (F4A · F4B — docs/freefall.md "THE END SCREEN"; HIGH RISE's final.js is the pattern): (→ §1, docs/freefall.md MODULE NOTES)
- **final.js#2** — (F5B — SHARE = THE PICTURE ONLY: the card is drawn + encoded at the end screen; the TAP must reach the share sheet in its own turn — so  the share module, once the end screen has loaded it, is called DIRECTLY: no import's promise between the tap and navigator.share)
- **final.js#3** — (a MATCH: the console's own list of every place is replaced by the shared block's TOP 3 — ui/end-board.js, mounted by the frame)
- **final.js#4** — YOUR BEST as this phone knows it (the server's last answer once counting is ON — else its own); the server's answer puts it right. F5C — "YOUR BEST n · AVG n": the AVG = your profile's STORED average (the room's mirror — profile/public.js, no read; a dash under 5 runs)
- **final.js#5** — (the winner's moment: the console's own sting is off for this game — a match plays it here, once the crown lands; a draw: none)

#### matchhud.js
- **matchhud.js#1** — FREEFALL — THE MATCH's HUD (F4B — docs/freefall.md "THE DEPTH RAIL" · "THE MATCH"): the DOM over the scene in a match — 3 · 2 · 1 + the (→ §1, docs/freefall.md MODULE NOTES)
- **matchhud.js#2** — FIX A — THE RAIL's NAMES: a name's line height (px — names closer than this are nudged apart) · the longest name shown (trimmed: '…')
- **matchhud.js#3** — FIX A — the rivals' names beside their dots: [{ y }] (sorted by y IN PLACE) → each its own `ny`, never closer than `gap`, inside 0 … h (PURE)
- **matchhud.js#4** (`let outWait = 0, gen = 0;`) — (FIX B — Grok's G3: `gen` = the reset count — a callout's timer from before a reset() never touches the new count)
- **matchhud.js#5** — THE DEPTH RAIL: rows [{ uid, hex, floor, over, end ('out' | 'made' | 'cap' | ''), lost, me }] — a dot is made once a player, moved by one transform when its floor changed
- **matchhud.js#6** — (FIX B: TWO lines, the dot ENDS the first — "CHARLIE HIT THE BOTTOM ·" / "KEEP FALLING FOR 2ND" — never leading the second)
- **matchhud.js#7** — OUT / THE BOTTOM / TIME'S UP — the cause's words over the scene for a moment: { kicker, words, floors, made, ms }

#### palettes.js
- **palettes.js#1** — FREEFALL — THE AREA PALETTES (F3 — docs/freefall.md "THE AREA PALETTES"): PURE — the colours only (the scene: night.js; a unit test reads them here: tests/freefall-play.test.mjs).
- **palettes.js#2** (`Object.freeze({ a: 0x9a3cff, b: 0x3a63ff, rim: 0xd`) — THE OFFICES: electric violet → blue · by day a light, whitish periwinkle, bright blue rims
- **palettes.js#3** (`Object.freeze({ a: 0x4a40c0, b: 0x3a34a8, rim: 0xb`) — THE DEEP (FIX A — S13: lifted, a safe slice reads against the wall + a gap): indigo, glowing ultraviolet rims · by day soft indigo / lilac, brighter rims
- **palettes.js#4** — the areas whose floors are GOLD (tuning.js#AREAS' index): YOUR BEST's gold tape turns WHITE with a dark edge there (both looks)

#### index.js
- **index.js#1** — FREEFALL — THE CARTRIDGE (F4A — docs/freefall.md "THE CARTRIDGE"; the contract: js/games/contract.js, docs/cartridge.md; HIGH RISE's (→ §1, docs/freefall.md MODULE NOTES)
- **index.js#2** — (THE THIN META: DEFAULT_SETTINGS, OPTIONS, estimateMinutes, MUSIC, LOOKS, SOLO, the banner, the chat's lock, cleanSettings — meta.js)
- **index.js#3** — THE MUSIC FOLLOWS THE LOOK (JAYWALK's rule — the existing mood stations): the day deck by day, the evening deck by night
- **index.js#4** — (the stage's own sheet — css/freefall-play.css, the test page's: ONE look for both; three.js through the import map — Safari < 16.4 gets a clear card)
- **index.js#5** — THE PROOF NODE (rooms/{CODE}/ff/{matchId}/{uid} — proof.js): written by the player AT GO + their input log in chunks as they play
- **index.js#6** — THE LOOK LOCK (FIX A): a match plays in the HOST's look on every phone — its Game look setting, AUTO = the sun at the host's place
- **index.js#7** — PLAY AGAIN after a solo run — the console's INSTANT AGAIN (games/kit/again.js): the next run as a match of its own, no walk inside
- **index.js#8** (`export { shareNow as shareRun } from './final.js';`) — (F5B — the picture alone, the share sheet in the tap's own turn: final.js holds the loaded module)
- **index.js#9** — F5B — THE END-SCREEN BOARD (ui/end-board.js — the podium's shared block, opt-in): solo = the board's top 3 (THE WORLD · FRIENDS), a match = its own top 3

#### bakedtext.js
- **bakedtext.js#1** — FREEFALL — THE BAKED NUMBER (F2 — docs/freefall.md "THE BAKED HUD"; HIGH RISE's bakedtext.js, its S5 EFFECTS REBUILD): a glowing number (→ §1, docs/freefall.md MODULE NOTES)
- **bakedtext.js#2** — "rgb(255, 0, 0) 0px 0px 14px, rgba(…) 0px 3px 0px" → [{ color, x, y, blur }] (the computed style's own order: the FIRST on top)
- **bakedtext.js#3** — the number's overlay: `node` = .ff-num (its digit boxes stay for the layout + the reading) → { set(n), dirty(), warm(), info(), destroy() }
- **bakedtext.js#4** — the shadows under the digit, the LAST of the list at the bottom (CSS paints the first on top) — each alone: the digit itself drawn far off the canvas, only its shadow offset back onto it
- **bakedtext.js#5** — the number's style changed (gold · a resize): the ten digits are baked again (or their kept set picked), then drawn
- **bakedtext.js#6** — bake the set of the number's CURRENT style now (the warm-up: the stage dresses itself, asks, and dresses back)

#### banner.js
- **banner.js#1** — FREEFALL — THE ARRIVAL BANNERS (F3 — docs/freefall.md "THE ARRIVAL BANNERS"): on reaching an area a band crosses the screen — "THE (→ §1, docs/freefall.md MODULE NOTES)
- **banner.js#2** — createBanner() → { el, prepare(name, sub, cls?), ready(name, sub), show(name, sub, onDone, cls?) → shown?, dirty(), showing(), clear(), info(), destroy() }
- **banner.js#3** — one line, drawn letter by letter at its own spacing (a canvas has no letter-spacing everywhere), its shadows under it — the LAST of the list at the bottom
- **banner.js#4** — a band's two lines into its own canvas, from their OWN computed styles (the look's inks + glows) — never called in a frame a ball lands in
- **banner.js#5** — a band made ready AHEAD of its arrival (the stage: every area's at a restart — behind the opening; a later lap's between two arrivals). Kept: asked again, nothing is done. Never while a band is up.
- **banner.js#6** — the band crosses: ONE one-shot (opacity + transform) on its own node — nothing else is touched → false = a band is still up (the caller keeps this one for after it)

#### endscreen.js
- **endscreen.js#1** — FREEFALL — THE END SCREEN's BODY = JAYWALK'S STANDARD (F2; F4B — THE LOGO HEADER: docs/freefall.md "THE END SCREEN"; HIGH RISE's (→ §1, docs/freefall.md MODULE NOTES)
- **endscreen.js#2** — FREEFALL's ACCENT = title-05's colours (F3 — the owner, Nov 26: docs/games/plan.md "FREEFALL — F3"; replaces F2's ultraviolet + lime): HOT PINK + ELECTRIC TEAL
- **endscreen.js#3** — the lettering's cache key (= night.js#FF_ART_REV — pinned equal by tests/freefall-play.test.mjs: this file imports no scene)
- **endscreen.js#4** — THE LOGO HEADER: the lettering (a 390-wide phone at 3× takes the 780 — it is drawn ≈ 226 pt wide) + the mode in small teal caps — one node, a heading
- **endscreen.js#5** — "12 BOUNCES · 3 BLAZES · BEST RUN 9" (1 BOUNCE · 1 BLAZE) — F5B: "0 BLAZES" never shows (no blaze lit = the part is left out)

#### match.js
- **match.js#1** — FREEFALL — THE MATCH's RULES (F4B — docs/freefall.md "THE MATCH"; HIGH RISE's match.js is the pattern, JAYWALK's start number for number): (→ §1, docs/freefall.md MODULE NOTES)
- **match.js#2** — no GO at all this long after the count's end (no signal anywhere, the rules not published) → the match plays UNPROVEN, never counted
- **match.js#3** — Call the Winner: a call counts when it was made within this of the caller's own end (the out is seen first, then the kit's window)
- **match.js#4** — PURE: the phones, the host's director and the server derive the same start from the same proof nodes. null = no GO yet.
- **match.js#5** — a match's clock: a server time → its tick (tick 0 = game.playAt) · the moment the 3:00 cap falls (ms, a server time)
- **match.js#6** — when a player's proof last moved (ms, a server time): their newest chunk's arrival, else their GO, else the match's tick 0
- **match.js#7** — (core/proof.js: a player with NO RUN (no GO on time) is never "still in" (they ended before anyone: −1); a FULL DRAW pays nobody)

#### proof.js
- **proof.js#1** — FREEFALL — THE PROOF (F4A — docs/freefall.md "THE PROOF"; HIGH RISE's `hr` node is the pattern: js/games/highrise/proof.js). PURE — the (→ §1, docs/freefall.md MODULE NOTES)
- **proof.js#2** — the most chunks a second this game's writer can send (one burst at a time, every FLUSH_MS at the soonest — the kit's stop-and-wait)
- **proof.js#3** — ---- the writer's half: the run's own log (engine.js: run.lt · run.la the moves, run.ht the holds), read in its merged order
- **proof.js#4** — a node's resume stamps → [h0, h1, …] as far as they go without a gap (a number each — the SERVER's time; anything else ends the list)
- **proof.js#5** — (the server's time each hold's OWN chunk arrived at — the chunks are in the log's order: the s-th hold is in the first chunk whose holds reach it)
- **proof.js#6** — (THE PAUSE GAP: the hold's chunk arrived too late — no pause was granted, the clock ran on: it never froze at this hold. A hold  whose chunk is not there yet froze nothing either — nothing lies past it.)
- **proof.js#7** (`if (holds > frozen) return { why: 'pause', tick: h`) — (… or before the silence that is still open: late moves are no part of a pause that was never granted)
- **proof.js#8** — (AHEAD of its own segment's clock. In the run's FIRST segment: a log made in advance — refused. PAST A HOLD (the fresh-eyes review's (→ §2, docs/freefall.md MODULE NOTES)
- **proof.js#9** — (F4B: more holds than the mode has — a match / the daily: ANY hold — is refused by name BEFORE the clock: a cut never turns it into a shorter honest run)
- **proof.js#10** — a SOLO run's node: the seed = logic.js#seedOf(code, matchId, its own GO) — picked AFTER GO, nobody can shop for a tower
- **proof.js#11** (moved THE WRAP)
```
/**
 * THE CLOCK (JAYWALK's + HIGH RISE's, number for number — a run is played ON the server's clock; every chunk carries the moment it ARRIVED):
 *   ahead   a chunk's LAST event at most 2 s ahead of its own timestamp — more = a sped-up game / a log made in advance → REFUSED
 *   behind  … its FIRST event at most 8 s behind it — more, with no silence to explain it = SLOW MOTION → the run is CUT there
 *   drop / catchUp / jitter   THE DROPPED SIGNAL: a silence (≤ 75 s), then the queued chunks landing together and back on the clock
 *           within 15 s, each less late than the one before — never held against the run
 *   grant   THE PAUSE GAP (F4B): the chunk that CARRIES a hold — with every move before it — must ARRIVE within 2 s of the hold's own tick
 *           (F4A froze the run's clock at any hold: the 8 s of play before it could arrive at any time). Later = no pause was granted: the
 *           clock never stood, the run is CUT before that chunk
 *   flushMs the phone uploads its new FINAL events this often (the owner: chunked ~200–250 ms) · chunkMax / chunks = the rules' bounds
 */
```
- **proof.js#12** (moved THE WRAP)
```
/**
 * THE SPEED CHECK, BOTH WAYS + THE DROPPED SIGNAL + THE HOLDS' CLOCK. A run is played on THE RUN's CLOCK: tick 0 = `go` + START_LEAD_MS;
 * a HOLD at tick T freezes it — no tick passes while the run is held — and it goes on at T at `h[s]` + RESUME_LEAD_MS (the server's stamp
 * of the way back). A chunk's `at` = the server's time it ARRIVED.
 *   ahead   in WALL time: a chunk's last event can not lie more than 2 s after its own arrival — on its own segment's clock
 *   behind  in RUN ticks: its first event at most 8 s of PLAY behind the run's clock at its arrival (the time a run stood held is no
 *           lateness: the tail a phone could not send before it was locked lands when it is back)
 *   a hold's stamp can not lie before the hold itself; events after a hold WITHOUT its stamp — or AHEAD of it (a stamp that landed late:
 *   the phone had gone on without it) — have no clock: the run is CUT at that hold
 *   THE PAUSE GAP (F4B): a hold FREEZES the clock only when it was GRANTED — its own chunk (the hold + every move before it) arrived within
 *   CLOCK.grant of the hold's tick on the wall. A hold whose chunk came later was no pause: the clock ran on, the chunks before it are
 *   held to that running clock, and the run is CUT before the hold's own chunk ('pause')
 * → null (honest) | { why: 'go' | 'chunks' | 'clock' | 'ahead' | 'hold clock' } (refused) |
 *   { why: 'behind' | 'pause', tick, events (the events before the cut — the run counts up to them) } | { why: 'hold', tick, seg (the segments that have a clock) }
 */
```

#### logic.js
- **logic.js#1** — FREEFALL — THE RUN's WORDS, SEEDS, AREAS + SCORING (F1 — docs/freefall.md): PURE (no DOM, no clock). The solo run node, the match and the daily arrive in F2–F5; what every one of them will share lives here: the end's words, the seed a run is played on, the tick of a touch, THE AREAS, THE RANKING, the feats.
- **logic.js#2** (`made: 'YOU HIT THE BOTTOM',`) — (F5B — ONE wording for the floor-200 ending everywhere: the end screen, the share card, the band)
- **logic.js#3** — a tick ↔ a clock: tick 0 = `t0` (ms) — the ONE mapping (FAIR INPUT: a move's event.timeStamp → the nearest tick; 60 Hz and 120 Hz phones are equal)
- **logic.js#4** — THE ARRIVALS (F3 — the banners): the floor the NEXT area begins at after `floor` — the areas' own starts (40 · 80 · 120 · 160 · 200 · 201), then THE TRENCH's laps (241 · 281 · …)
- **logic.js#5** — rows { uid, floor, tick, blazes } → [{ uid, rank, floor, tick, blazes }] — the same floor at the same tick with as many blazes shares the place

#### hudgl.js (FIX D — the GL HUD; the same convention)
- **hudgl.js#1** — FREEFALL — THE GL HUD (FIX D — docs/freefall.md "THE GL HUD"): everything on screen WHILE THE BALL FALLS is drawn INSIDE the 3D picture — its own last pass at the canvas's sharpness, after the bloom + the veil, never in a staged share frame (Ben's iPhone, Nov 27, `?fps=2`: 15 hitches / 75 floors with the HTML HUD over the canvas · 4 / 65 with it hidden · 0 in 1,800 frames with no game at all). THE SAME LOOK: the stylesheet stays the ONE source — each piece is PAINTED from its own hidden HTML element's computed style (the painter: backgrounds, gradients, borders, box + text shadows, ::before / ::after) into a texture ONCE (at the start, a look change, a resize, a roster change — never in a fall); words that change (the number, the top line, FLOOR n, the clock, the watch line, LAST ONE STANDING's line) re-lay quads from a GLYPH ATLAS — no bake, no upload. A glow ≥ BIG_BLUR px is baked at 1× (a blur is soft at any size), the letters + their tight edges at the device's own. Motion = uniforms (the old keyframes + transitions, number for number).
- **hudgl.js#2** — "rgb(255, 0, 0) 0px 0px 14px 2px, …" → [{ color, x, y, blur, spread, inset }] (a text-shadow or a box-shadow, as computed)
- **hudgl.js#3** — in PAINT order (the list's last first): the index of the last big glow — every shadow up to it goes in the 1× layer
- **hudgl.js#4** — ---- THE PAINTER (an element's subtree, as the browser would draw it — the parts this HUD's stylesheet uses)
- **hudgl.js#5** — the subtree → its paint ops in paint order: boxes { cs, r, xf } + text runs { cs, t, x, y } (page px; `keep(el)` = paint this child)
- **hudgl.js#6** — a computed linear- / radial-gradient → { f: the canvas gradient, k: the y squash it is drawn under (an ellipse) }
- **hudgl.js#7** — the pen x of each letter: the run's own advances (kerning kept: the width of everything before it) + the letter spacing
- **hudgl.js#8** — the ops' named parts (box · glow · sharp) → ONE canvas at scale `s` → { cv, x, y, w, h } (page px) — null: nothing there
- **hudgl.js#9** — an element → its layers [{ cv, x, y, w, h }]: ONE at the device's sharpness — or, with a glow ≥ BIG_BLUR: its boxes · the glows at 1× · the letters
- **hudgl.js#10** — ---- THE GLYPH ATLAS: a style's letters, each in its layers (the glows at 1× · the tight shadows · the letter), packed in ONE canvas
- **hudgl.js#11** — ---- THE GL PASS: quads in canvas CSS px; a texture each; premultiplied, sRGB as the page's own layers were (no conversion)
- **hudgl.js#12** — keyframes [{ at, o, s, x, y }] at progress p (0 … 1) → into `out`; `seg` = an easing a SEGMENT (a CSS animation's) — none: linear
- **hudgl.js#13** — WAAPI-style frames ({ opacity, transform: 'scale(…)' | 'translate3d(x%, …)' | 'translateY(…px) scale(…)', offset }) → kf frames
- **hudgl.js#14** — css @keyframes ff-out (1.5 s ease-out) · ff-last (2.6 s ease-out) — number for number (css/freefall-play.css)
- **hudgl.js#15** — the stacking (the page's old order): the top line · the number · the calls + the plate · the band's ground · its name · FLOOR n · the rail · its names + dots · the clock · the callouts · the watch line · LAST ONE STANDING's card · its line · the note
- **hudgl.js#16** — createHud(P, o) — THE HUD's pieces in the GL pass. P = the stage's hidden source elements: stage, play, top, num, call, warn, note, band { node, t, n, s }, rail { el, inner, dot, name }, outs, out, last { el, span, i: [i1, i2] }, clock, watch. o = { reduce, kinds: the announcer's calls [[text, cls]], pop: their frames, areas: [[name, gold]] }. attach(view) = built on that view's renderer (a lost context's new view: everything again, from the page).
- **hudgl.js#17** — lay a run: lines [{ t, x (the first pen), y (the baseline) }] — every layer in turn (the glows under every letter, then the edges, then the letters), each letter snapped to the canvas's pixels
- **hudgl.js#18** — a centred line's first pen (the page's layout: the indent, the letters + their trailing spacing, centred in the box)
- **hudgl.js#19** — a look's change on the stage, for a bake only — read, painted, put back in the same task: never shown
- **hudgl.js#20** — LAST ONE STANDING: its ground + its title ONCE; its line from the atlas (two lines: the dot ends the first)
- **hudgl.js#21** — (the old baked number's baseline: the digit box's line, the font's own half leading)
- **hudgl.js#22** — ---- THE MATCH's pieces — baked at a ROSTER change (the match's start, never a floor): every dot's states, the names, the callouts, in ONE atlas
- **hudgl.js#23** — a value eased linearly to its target over `ms` (the rail's 0.2 s transitions) — `e` holds { to, from, at, v }
- **hudgl.js#24** — ONE FRAME: every piece's place + alpha from the stage's state `S` (classes that change OUTSIDE a fall only — read once a frame)
- **hudgl.js#25** — THE MATCH: the rail (dots + names eased 0.2 s linear — their old transitions), the callouts, the clock, the watch line, LAST ONE STANDING
- **hudgl.js#26** — the callouts: their own lines' keyframes; stacked in the callouts' grid (a line gone: the next one moves up)
- **hudgl.js#27** — the clock (the last half minute) · the watch line (pre-line: its line breaks kept, a long line wrapped to the box)
- **hudgl.js#28** — the look to draw (its pieces baked at its first need — the stage asks at the opening, never in a fall: the look is locked through a run)
- **hudgl.js#29** — THE MATCH: the rail's records [{ uid, me, hex, rn, out, cls, y, ny }] — the roster baked again only when `key` (the names + colours) changes

#### hudgl.js (FIX D, the short ones)
- **hudgl.js#30** — (outside the border box only — as the browser clips a box-shadow)
- **hudgl.js#31** — the alphabetic baseline's drop below a MIDDLE baseline in the context's font
- **hudgl.js#32** — (a glow's far tail never lands in the next cell)
- **hudgl.js#33** — a text style (an element's computed text: font, colour, spacing, shadows) → its glyph set
- **hudgl.js#34** — the letters of `str` not in the set yet → packed again (true = the atlas changed)
- **hudgl.js#35** — the warning plate's blink (steps(2, jump-none) 0.7 s: 1 → 0.62)
- **hudgl.js#36** — a canvas → a texture, UPLOADED NOW (never at a first draw in a fall), the canvas let go
- **hudgl.js#37** — a baked element → a sprite: its layers, ONE quad each on its own texture (canvas px)
- **hudgl.js#38** — a run's words changed? (four cached fields — never a string built a frame: ZERO GARBAGE in a fall)
- **hudgl.js#39** — the page → canvas px (the canvas fills the stage's play area)
- **hudgl.js#40** — a style's anchor: its content box + the baseline of a sample line in it
- **hudgl.js#41** — the big number's spacing (the old baked number's: a digit's own advance + 0.07 em)
- **hudgl.js#42** — the alphabetic baseline's drop below a MIDDLE baseline (canvas's) in a set's font
- **hudgl.js#43** — ---- A LOOK's pieces (each look ONCE: the textures stay up — a look change only swaps which show)
- **hudgl.js#44** — THE BANDS: the ground (normal + THE BOTTOM's gold) · every area's name · FLOOR n from the atlas
- **hudgl.js#45** — (a long name on a narrow phone: fitted to the band — "UNDER THE HARBOR" at 375 wide)
- **hudgl.js#46** — (a font not in yet: baked again the moment it lands)
- **hudgl.js#47** — ---- THE STATE (the stage's: the number, gold, the words, the moments) — set any time, drawn by frame()
- **hudgl.js#48** — THE GROUP FADE: an element's opacity fades its layers TOGETHER (the glow never shows through a translucent letter)
- **hudgl.js#49** — .ff-hud's fade: 0.4 s in (ease) · gone AT ONCE at the end · back over 0.3 s while WATCHING after it
- **hudgl.js#50** — THE NUMBER (the gold set on NEW BEST — never on a watched player)
- **hudgl.js#51** — THE CALL (its pop: ease-out over its whole time, held at its last frame — the old Web Animation)
- **hudgl.js#52** — THE NOTE (an unproven run's line · the test page's) — in the picture only while a run is on
- **hudgl.js#53** — (sideways: ONE line — the name, then FLOOR n)
- **hudgl.js#54** — (the same words in another ink: the roster's own)
- **hudgl.js#55** — LAST ONE STANDING (the card's keyframes; its ground + title ONE sprite, its line from the atlas)
- **hudgl.js#56** — built on a view's renderer — a lost context's new view too: everything baked again from the page
- **hudgl.js#57** — the page's size changed / a font landed: everything baked again
- **hudgl.js#58** — the other look made ready while nothing runs (a look change costs no bake)
- **hudgl.js#59** — (the checks' own: the picture without its HUD pass — a contrast check's background)
- **hudgl.js#60** — (the number's layers into its own target at full strength — then faded ONCE, in the pass)

## THE CODE NOTES — MAGMA A (moved Dec 17 — MAGMA A's Group 0, the budget's room)
THE ROOM (FREEFALL — MAGMA A, Group 0): FREEFALL's line was 618.5 / 620 KB and no dead code was left in its graph — the long comments
below moved here VERBATIM (FIX C's pattern: a whole-line block left ONE line `// <its first words> … <file>#<n>`; a trailing comment
left `// <file>#<n>`). The proof: every changed file's TOKENS (acorn, comments aside) are identical before and after.

#### banner.js
- **banner.js#7** — the band's way in + out: opacity + transform only (a reduced-motion phone: it only fades). At rest a band is ALL BUT CLEAR (0.001 — never 0: a clear layer is dropped by the browser and painted again at the arrival; this one stays on the GPU)
- **banner.js#8** — F4A — THE BOTTOM's GOLD BAND (the owner: in SOLO it read "faint grey by night, near-invisible by day" — it was seen in its 0.26 s fade in + out, with THE TRENCH's band a floor behind it): the gold band SNAPS in (0.09 s), stays longer and leaves fast — solo + a finish alike

#### break-fx.js
- **break-fx.js#11** — the breakthroughs' moments on the rules' clock: the ball leaves the floor above at the `area` event's tick — it meets the surface `HIT_TICKS` later (the skylight's glass, the water) · the cracks race out at `CRACK` world units a second
- **break-fx.js#12** — THE SKYLIGHT's GLASS: intact = the roof's own skylight (by night the lit room glowing warm through frosted panes, by day blue glass mirroring the sky); the cracks race out white from the impact; a flying shard = REAL GLASS — the panorama mirrored in it (soft), bright fresnel edges, a glint as it turns to the light; by night it catches the pink / violet neon.
- **break-fx.js#13** — THE ROCKS on the bed (a few instanced boulders: aP = its place + size, aS = its squash + turn). F5A — THE ROCKS READ AS ROCKS: a smooth, worn boulder (breaks.js: a finer ball, pushed about by a slow noise — never a spiky low-poly lump), lit softly from above + by the tower's own glow, darker where it sits in the sand, mottled stone with sand lying on its top; each on its own soft SHADOW.

#### breaks.js
- **breaks.js#35** — F5B — THE PLUNGE's CROWN: its spray puffs' colour, by look — the water's own aqua (day) / cyan (night), never white: these are the brightest a puff may be (by night they ADD to the scene: six at most, spread round the ring, so no point gets more than two)
- **breaks.js#36** — createBreaks(X) — X = the scene's own hands (night.js): { scene, twin(mesh, mat), G (the shared uniforms), pics: { roof(), pano(), burst, water, sand, sandN }, wallU, SHAPE, ROOF, FALL, spark(…), sparksDirty(), kick(k, shake), flashFloors(from, to, v), lin(hex), PAL (the palettes), reduce } → { reset(run), feed(e, tau), update(run, tau, time, sec, camY, bx, by, bz, tier), setLook(day), out (what the scene reads back: [0] the skylight is open · [1] how much of THE ROOF BELOW is there · [2] the time the room's lights come on (−1000 = long since) · [3] the light shafts under the harbor (0 … 1) · [4] 1 = a FINISH: no floor at THE BOTTOM, the bed is the floor), meshes, info() }
- **breaks.js#37** — SOLO: a place on the bed's own sand — the shelves beside the mouth (two of three) or behind the tower — and the way out from it → sx, sz, svx, svz. (The fresh-eyes review: a cloud over the cleft would hide the floors below — the very thing the mouth is open for.)
- **breaks.js#38** — F5A — THE DAY CELEBRATION's burst: a shimmering ball of BUBBLES thrown out round a point, then rising — slowed by the water, each a bright ring — with glints of sunlight among them + a soft flash at its heart
- **breaks.js#39** — one frame: the run, its clock `tau` (ticks — a finish's own drop goes on past the run's end), the scene's time + step (s), the floor the camera is at, the ball's place, the tier. Shows each piece only while its floor is near, plays each moment once when its tick comes, keeps the pictures' uniforms current (numbers compared — nothing built).

#### day-fx.js
- **day-fx.js#4** — (THE ROOFTOP BY DAY is the panorama layer's — night-fx.js SKY_F.) An area's DAY WALL: its painting, tinted — THE DEEP adds a sunken wreck's warm lamps (a few warm lights on the wall, breathing).
- **day-fx.js#5** — a slice's DAY half (inside the slice shader's main): FROSTED GLASS in its area's own PASTEL colour (vC = the palette's `day`; vR its `dayRim`), cyan-white seams, a rim in a brighter version of the colour; RED = the same red, the same chevrons + pulse; under the ball the tower fades into the area's haze and thins; UNDER THE HARBOR the caustics run over it
- **day-fx.js#6** — THE MOTES (a FIXED pool of small quads — the tiers trim how many are drawn, never the pool): UNDER THE HARBOR's rising BUBBLES · THE DEEP's drifting particles · the dust in a sunlit room. A mote = (its angle round the shaft, its height's phase, how far out, a seed): its place is a pure function of the time — it stands in the WORLD (wrapped into a window round the camera), never on the screen; none in the sector in front of the ball. uKind: 1 a bubble (a bright ring, a highlight) · 2 a soft dot.

#### director.js
- **director.js#9** — ONE proof node → its result row — THE JUDGE's (the host's podium and the server's count both come through proof.js#judgeNode): { f: floors, t: the tick that floor was reached, w: the cause, e: the end's tick, b / bl / br (bounces · blazes · the best no-bounce run — the end card's line), go (the run's own GO), h? (the holds used), ft? (the feats), cut? (a slowed log / a hold with no way back: counted to its last on-time event), bad? (why — a refused log: no run) }. No GO = no run. `mirror` = the host's own live mirror (proof.js).
- **director.js#10** — FIX B — S1 A SILENT PHONE (the owner's call: keep the 18 s rule + RE-SCORE): the podium was written while a phone was silent (presence still "online" after a hard drop) — when that player's END lands AFTER the final and before the cap's grace is over, the host scores the match again from the nodes as they stand: `results` (+ the calls) — written with `phase: 'final'` so the night record is written again too (host.js#roomPatch); the podium's own moment (phaseStartAt / endAt) is kept. An end that changes no row only marks itself seen. Only a podium that recorded its ends (`game.ends`) is ever re-scored; once each, so the host's judge runs at a landing, never a frame.
- **director.js#11** — PLAY AGAIN after a SOLO run (PURE — the console's INSTANT AGAIN: games/kit/again.js): the NEXT run — a match of its own (its own id, its own proof node, its own report), the same player, `play` at once. null = not a finished solo run.

#### endscreen.js
- **endscreen.js#6** — F5C — THE LOGO ALWAYS SHOWS: the lettering is fetched + DECODED during play (the same srcset + sizes as the end screen's, so the browser picks the same file) — the end screen's image then paints in its first frame; before F5C it was asked for at the end screen and decoded async: a slow fetch (or a shot) caught its empty box. Once a page; a failure is quiet (the end screen asks again).
- **endscreen.js#7** — THE AVERAGE's words beside YOUR BEST (JAYWALK's JT2 — core/board-avg.js): a number = "AVG 62" · anything else = fewer than 5 counted runs (or none known here — the test page, counting OFF): "AVG —" (F5C — the owner: the AVG always shows, a dash under 5 runs)
- **endscreen.js#8** — endCard({ header }) → { el, table, header(mode), set({ words, made, floor, bounces, blazes, bestRun }), best(value, isNew, was, avg), checked() } header: 'solo' | 'match' = the card wears THE LOGO itself (the test page); none = the console's frame shows it (the cartridge) best: YOUR BEST's line — 0 = no best yet (no line); isNew = this run beat it (F5C: "NEW BEST · n", celebrated, the AVG on its own line under it); `avg` = THE AVERAGE (avgWords — a dash when it isn't known): "YOUR BEST n · AVG n"

#### final.js
- **final.js#6** — the server's answer for this match (profile/queue.js — it REPLAYED the run): THE SWITCH OFF = WOULD COUNT (kept on the body's data only); counting ON = NEW BEST / YOUR BEST + THE AVERAGE (JAYWALK's JT2: from 5 counted runs, a dash under that)

#### ghost-fx.js
- **ghost-fx.js#10** — createGhostLayer({ renderer, cam, uDay, RB, R_BALL }) → { names(list, dpr), place(n, data, w, h, dpr, ballX, ballY), draw(), info(), dispose() } names: [{ name, hex }] in the ghosts' own order → the atlas (baked again only when a name / a colour / the sharpness changed) place: the stage's array (GHOST_STRIDE numbers a ghost) → the instances + the tags' places; (ballX, ballY) = MY ball on the screen, CSS px

#### ghosts.js
- **ghosts.js#28** — WATCH THE LEADER: the watched player is played back this many ticks behind the world (1.5 s) — a move is FINAL only at the landing after it (≤ 0.6 s) + the next flush (0.25 s) + the line: by then their moves are here, the playback is exact, tick for tick
- **ghosts.js#29** — ONE chunk of the packed log (replay.js#packLog's own text, cut between two events) through the confirmed run → false = a text / a move the engine does not take as written (a hold: a match never holds). One hand-written pass — no regex, no list.
- **ghosts.js#30** — a rival's proof node as it stands → the chunks not read yet go through the confirmed run (each chunk ONCE); their `e` = the log is complete: the run is played to its END (the tower standing still from its last move — what the judge does). → the new moves landed
- **ghosts.js#31** — ONE FRAME: the ghost to THE WORLD's TICK `tau` (a fraction into the next tick — the ball's arc is the view's); `now` = the frame's time (ms — only the catch-up's + the hold's own clocks). Fills G.a · G.y · G.floor · G.lost · G.over · G.end.
- **ghosts.js#32** — … and one with no news THIS long is OUT of "n PLAYING" + LAST ONE STANDING's way (the fresh-eyes review: 2 s let a network blip fire the once-a-match card; a held projection is lost after 0.9 s)
- **ghosts.js#33** — THE EDGE MARKERS: the ghosts still falling that are MARK_FLOORS or more away from `floor` → `into` { up: [], down: [] } filled IN PLACE with kept records { uid, name, hex, df, d, side (F5C: −1 left · 1 right — the side of the tower the rival is on), text } — nearest first, at most MARKS_MAX each way (a marker's words are built only when its name / its distance changed).
- **ghosts.js#34** — THE WATCHED RUN — an EXACT, delayed playback of one player's LANDED log (G.lt · G.la) on a run of its own, with its own events (the view shows their tower: the broken + cracked slices, the breakthroughs). `stepWatch(W, G, tick, ev)` plays every landed move with a tick ≤ `tick` and steps to it; a move that lands LATER than its tick was played (the line was slower than WATCH_DELAY) rebuilds the playback from the log — rare, and never a wrong picture for more than a frame. → true = rebuilt (the caller adopts the events again)

#### index.js
- **index.js#10** — ONE player = THE SOLO RUN · 2 … 8 = THE MATCH (F4B). (WHO may start it is the console's gate — the owner's phone only while the game is being built; a late joiner is not among the participants: they WATCH until the REMATCH deals them in.)
- **index.js#11** — SHARE (F4B): THE SHARE CARD (share.js — the run's real end frame, the floors, the cause, the area + the blazes) on the site's share kit; the console's universal footer shows SHARE for a cartridge with it (ui/final.js) — solo + match

#### lines.js
- **lines.js#1** — FREEFALL — THE BOARD's LINES (F4A — docs/freefall.md "THE BOARD + AVG"; JAYWALK's + HIGH RISE's lines.js are the pattern). PURE (no DOM, no clock, no server): the words a run's board numbers are said in — the end screen (final.js; F4B's "YOUR BEST · n · AVG n"), the would-be line while THE SWITCH is OFF.
- **lines.js#2** — THE SWITCH's line (counting OFF): what the server WOULD have awarded for the run it just judged — floor, XP, a best, the cards. `w` = api/report.js#wouldAward's answer: { floor, cause, xp, streak, best, table, cards: ['harbor' | 'terminal' | 'bottom'], cap?, cut?, skip? }
- **lines.js#3** — F4B's end-card line, its data wired now (JAYWALK's JT2 — core/board-avg.js: shown from 5 counted SOLO runs; a dash under 5): "YOUR BEST 141 · AVG 62" · "YOUR BEST 141 · AVG —" · '' = no best yet (F5C — the owner's wording: no dot between YOUR BEST + its number)

#### logic.js
- **logic.js#6** — THE SEED IS PICKED AFTER GO (JAYWALK's + HIGH RISE's way): hash(room code + matchId + a SERVER time the rules enforce). PURE — the phone and the server derive the same seed. (F4 wires the run node; nothing calls this yet but the tests. THE DAILY's seed will come from the daily module's server-sealed day set — never from the date.)
- **logic.js#7** — THE AREAS — by floor (pure, for the views): 0 THE ROOFTOP · 40 THE OFFICES · 80 THE SPEAKEASY · 120 UNDER THE HARBOR · 160 THE DEEP · 200 THE BOTTOM · past it (solo) THE TRENCH — the deep's palettes cycled, harder each LAP (1 = floors 201 … 240, 2 = 241 … 280, …).
- **logic.js#8** — THE RANKING (F5C — THE TIE-BREAK, the owner, Nov 27): THE FLOORS first; equal floors → who reached that final floor FIRST (the earlier tick); then → MORE BLAZES; still equal = a DRAW (a shared place). Match + daily alike. (a < 0 = a is ahead)
- **logic.js#9** — F4A — a GAME's standings (the console's podium + the server's report: core/match-report.js): its results { uid: { f: floors, t: tick, bl: blazes } } → [{ uid, rank, score (= the floors), floor, tick }] for every participant (no row = no run)

#### match.js
- **match.js#8** — after the 3:00 cap: the last chunks land — longer than the judge's own lateness (proof.js CLOCK.behind, 8 s: THE FRESH-EYES REVIEW — at HIGH RISE's 4 s a capped run on a 5 s line was scored a floor short by the host's step while the server already had every chunk)
- **match.js#9** — THE DROPPED SIGNAL in a match (proof.js#CLOCK.drop — pinned equal by a test): an OFFLINE player's end is waited for this long (their moves may still be queued on the phone) before the match ends without it
- **match.js#10** — a ball nobody steers is OUT within 9 s (THE LIGHTS GO OUT): a player whose proof has not moved for this long, with no end signalled, has a dead phone — the room stops waiting (an OFFLINE one gets DROP_WAIT_MS on top). 18 s — JAYWALK's + HIGH RISE's own (pinned equal)
- **match.js#11** — SIDEWAYS P5 (the inbox, from SIDEWAYS P4B's fresh-eyes review): a MATCH is played on a set from this ALLOW-LIST only — today's ENDLESS 'deep'. A first GO naming an older set (a phone still on an old deploy: 'classic') can never make it the match's set — that refused every honest node of the match 'rules'; now the old phone's own node is the one refused (SIDEWAYS's match.js#matchRules + proof.js#MATCH_RULES)
- **match.js#12** — FIX C — N7: a MATCH's rule set = the one THE FIRST GO's player named, FROM THE ALLOW-LIST (none YET = the default; an old set or one nobody knows is never the match's; two GOs in one millisecond: the LOWEST uid's) — HIGH RISE's matchRules: the phones, the host and the server agree
- **match.js#13** — (ENDLESS: a first GO that names none YET = the default — its `rs` lands right behind its GO and the start must never race it; only a phone on the old deploy names none at all)
- **match.js#14** — THE NODES ARE THE TRUTH (JAYWALK H4B): the seed + tick 0 a phone PLAYS (and the host scores) = THE FIRST GO among the proof nodes it has from the SERVER — exactly what the server's own count derives (api/_lib/freefall.js#freefallMatch) — whatever the game says; the game's own (the director's GO patch, or an UNPROVEN match's stand-in) only when there is no node to read. `runs` must hold CONFIRMED values only: a phone writes its GO as a transaction that is never applied locally (view.js). null = not known yet (the count holds).
- **match.js#15** — A HOST HICCUP AT GO (HIGH RISE's REVIEW FIX A): a FIRST GO the server stamped BEFORE the host gave up (the unproven step's own time) means the GO was there all along — the match is proven on the GO's seed + tick 0 (the director takes the unproven mark back)
- **match.js#16** — has this player's run ended, as far as the room can tell? their own `e` — or a silence long enough that the darkness has ended the run AND (offline) a dropped signal has had its time to come back
- **match.js#17** — FIX B — S6 (b): a phone with NO ON-TIME GO (a tab closed in the 3 · 2 · 1, a GO that came late) can never have a run (core/proof.js#liveGoers says so): the room stops waiting for it NO_GO_END_MS after THE FIRST GO's window — never the 18 + 75 s of a silent run
- **match.js#18** — THE CONSOLE FIX — THE LIVE RUNS of a match (core/proof.js#liveGoers on this game's clock: THE FIRST GO's tick 0, the 3:00 cap + END_GRACE_MS, IDLE_OUT_MS, DROP_WAIT_MS): the on-time runs not ended yet, read from the proof nodes ALONE (never the host's game) — THE SERVER holds a report while any is (api/report.js), the podium waits for them (view.js). → { uids, until }
- **match.js#19** — Call the Winner's END RULE (THE SMOKE FIX, Dec 10 — exported so a test fixture reads the rule itself, never a copy): who is out WHEN → u → the end tick; −1 = no run on time or a refused row (out before anyone); Infinity = still in at the end
- **match.js#20** — CALL THE WINNER (the match kit's piece; the call = the caller's own proof node's `k: { w, at }` — the rules: only once their own end is signalled, a player still in, once, the server's time). At the end: a call counts when the caller was OUT (never one who fell to the end), named a player who was still in at that moment, and made it within CALL_WINDOW_MS of their own end; right = that player won (alone or tied for first). → { uid: { w, ok, bonus } } — the bonus = core/playlist.js#callBonus(the players still in then): game-night points.

#### matchhud.js
- **matchhud.js#8** — THE DEPTH RAIL: rows [{ uid, hex, name, floor, over, end ('out' | 'made' | …), lost, me }] → the records (a dot's y on the rail, its state; a rival's name beside it, nudged apart — spreadNames) — no page write: the GL HUD draws them

#### night-fx.js
- **night-fx.js#14** — after the main picture: the lights again → blur → add. `twins` = [mesh, its material for THIS pass, (a slot)] — a material drawn to the screen AND into a target changes program each time in three.js (HIGH RISE's LAG RULES 2): a twin is only ever drawn here.

#### night.js
- **night.js#70** — the world (the lab's graybox numbers — the DRAG's 1 : 1 scale is the owner's phone check): a floor every H down the shaft; the ring from the pillar (RI) out to RO; the ball rides at RB. The ball is drawn a little smaller than the graybox's (its CENTRE decides: less of it hangs over the neighbour) — still ≥ 34 pt at 390 wide; a red slice stands RISE proud of the floor
- **night.js#71** — a flame's longest life in seconds (F3 — the owner: the column ~2× longer, a little wider; F2's was 0.41): the ball falls away from its flames, so a flame's life IS the column's length — the pool still holds every flame alive at once (128 a second × ≤ 0.82 s × ¾ on average < 96)
- **night.js#72** — an area's numbers by look (tuning.js#AREAS' order — THE BOTTOM + THE TRENCH wear THE DEEP's): the wall's tint (3) · BY DAY: the haze the tower fades into below (3) · THE DARKNESS's colour — THE STORM CLOUD on the rooftop, the lights out indoors, THE MURK under the water (3) · 1 = under the water (the water's gradient, the sun rays, the caustics) · its MOTES (0 none · 1 rising bubbles · 2 drifting particles · 3 dust in a sunlit room) · how often its wall repeats round the shaft (4 — THE DEEP's night wall 2: a LARGER scale, its vents made a lattice at 4). Linear light. THE NIGHT WALLS v2 (the add-on, Nov 26: offices · harbor · deep, relit from the day walls) are shown near their own light (the old offices wall was held down to 0.5, the old harbor wall pushed × 2).
- **night.js#73** — F5A's ADD-ON — THE DAY OFFICES FOG (the owner's iPhone: by day the offices' floors washed into pale blue from the 3rd floor under the ball, ~40 % down the screen — the speakeasy + the harbor fade from 60 – 70 %): how far down the haze STARTS, as a share of its 7 floors (0 = from the ball's own floor, as every other area: a dark haze only shows 4 – 5 floors down; THE OFFICES' pale floors on a pale blue ground showed it at once) — its floors keep their colour + contrast as far down the screen as the other areas'
- **night.js#74** — THE ROOF BELOW (F3B — docs/freefall.md): the painting's skylight (its centre + its frame's half size, as fractions of the picture — scripts/build-freefall-assets.py ROOF_SKY measures them) · how much of the painting's width the screen's width shows: `s0` on the title screen + floor 0 → `s1` by floor `to` (it RISES toward you floor by floor, by the same share each floor — then it stops: the painting was made at 1024, it is never shown closer than about 2½ screen pixels a source texel on a phone at 3×) · `tilt`° = how steeply the roof's plane is seen (a flat roof from high above) · `curl` = how fast the city past its far edge runs off to the horizon
- **night.js#75** — … ONE PLANE ALL THE WAY DOWN: from floor `to` to floor `land` the roof's plane settles into THE TRUE ROOF — the painting at the skylight's real size (this many world units wide), level, at the skylight's own height: the 3D skylight that rode on it is then exactly where the ball hits it
- **night.js#76** — THE ROOFTOP's PANORAMA (the add-on, Nov 26 — FREEFALL's own, 3072 × 1024, a 360° picture): shown across `az` radians of the compass (it repeats round it — a texel is never stretched past ~1.3 screen pixels on a 390 / 430-wide phone at 3×), `el` radians tall, its top at `top` (so its horizon — 63 % down it — sits in the upper quarter of the opening); it rises up to `rise` as the ball goes down; the night's GLOW FROM BELOW (`glow`: 0.4 — it was 0.85 and washed every area purple)
- **night.js#77** — THE ROOF BELOW's PLANE (F3B — once a frame, before anything is drawn on it): ONE plane all the way down. · FAR (the title screen … floor ROOF.to): its centre on the camera's ray through the tower's top ring — the skylight straight under the tower on the screen —, leaning toward the viewer (a flat roof seen from high above); its scale = how much of the painting the screen's width shows: it RISES floor by floor (the same share a floor), then it has risen as far as the painting stays sharp. · LANDING (ROOF.to … ROOF.land): it settles into THE TRUE ROOF — level, at the skylight's own height + real size — so the 3D skylight that rode on it all the way (sharp at every distance) is exactly where the ball hits it. From there on it is the world's own roof. → roofM (the pieces' matrix) + the sky layer's plane uniforms.
- **night.js#78** — F4B — THE GHOSTS: the stage's records (ghost-fx.js GHOST_STRIDE numbers a ghost — the array is READ each frame, never copied) · their names' tags (baked once: [{ name, hex }]) · a rival's small echo at a breakthrough
- **night.js#79** — (F4B — THE SHARE CARD's frame; HIGH RISE S5's night.js#snap) the picture on the canvas NOW → a 2D canvas `bw` × `bh` of the part `rect(width, height, ballX, ballY, column)` names (shot.js#shotCrop — the ball's place 0 … 1 of the picture, the phone column's shape) + where the ball stands on it (ballX / ballY, 0 … 1); null = this phone can't. ONLY RIGHT AFTER draw(), IN THE SAME FRAME: the drawing buffer is that frame's until the browser shows it (no preserveDrawingBuffer). Asked once a run (its end + a beat — stage.js#takeShot): never in play.
- **night.js#80** — F5A — THE SHARE CARD's STAGED FRAME (shot.js: the hero frame tells the story): the scene drawn ONCE MORE for the card alone — the run `runX` at its clock `tauX` (stage.js: the moment a beat before the end, replayed; THE BOTTOM: the run itself at the impact), the camera a step back (o.zoom), the ball alive (o.alive), the slice under it glowing (o.glow), the glow's share (o.bloom), no punch light + no sparks — then copied off the canvas as snap() does. Nothing of it stays: the view's own eased numbers, the slice's flash + the sparks are put back; the stage draws the screen's own frame again right after (the same animation frame — the staged picture is never shown). Once a run, after its end: never in play.

#### palettes.js
- **palettes.js#5** — THE AREA PALETTES — DEPTH-RELATIVE (F3 — the owner, Nov 26: replaces F2's gradient on one screen): a floor wears the colour of ITS OWN floor — its area's — never of its place on the screen. An area = [a → b: its top colour walks from a to b down its 40 floors · rim: its neon rim · day: the colour of its frosted glass by day · dayRim: its rim by day, a brighter version of that colour]. The last three floors of an area lean to the next one's (¼ · ½ · ¾): the next area's colour shows in the floors below as you come to it. F3B (the owner, Nov 26) — THE COLOUR FIXES: THE SPEAKEASY = BRASS GOLD IN BOTH LOOKS (F3's rose sat close to red): by night warm neon gold faces + brighter gold rims, by day champagne gold (#f0d590, rims #e0a83a — the owner's own hexes); UNDER THE HARBOR by day = PEARL / ice-white glass with a faint aqua tint (about 15 % saturation) + BRIGHT CYAN rims (contrast by lightness against the teal water); THE OFFICES by day = a lighter, whiter periwinkle with brighter rims (they sat close to the blue glass wall). THE COLOUR RULE (tests/freefall-play.test.mjs): RED IS THE ONLY RED — by night no colour within 25° of hue 352; BY DAY every colour ≥ 60° of hue from red (THE SPEAKEASY's gold is the one named exception: the owner's hexes are 51° / 48° away — brass can not be 60° from red and still be brass), and red is the darkest + the most saturated thing on a day floor. In tuning.js#AREAS' order — THE BOTTOM (one floor) wears THE DEEP's.

#### replay.js
- **replay.js#12** — THE INPUT LOG's BOUNDS (PURE, no replay — cheap: the judge refuses these before it plays a tick): null = fine, else why. not a list · longer than the mode has ticks · an entry that is not { t: a whole tick ≥ 0, a: a whole angle 0 … 4095 } · ticks not rising · a tick at / past the mode's CAP · an entry that changes nothing (the log holds the CHANGES only) · MAX SPIN: a turn of more than maxSpin units in one tick ('spin') · F2: a HOLD that is not { k: 'hold', t: a whole tick ≥ 0 } ('entry'), before the event before it / a move at or before a hold ('ticks not rising'), more holds than the mode has ('too many holds'). Every one of them is ALSO what the engine's own turn() never logs — the replay below is the truth; these give the refusal its name.
- **replay.js#13** — (NOT the hostile-safe door — it takes a log THE BOUNDS already passed: logProblem, or the engine's own; judgeRun is the door.) replay({ seed, mode, log, until }) → the run's result + `used` (the entries played) + `bad` (the index of the first entry the engine did not take exactly as written, −1 = none) + `why` for it. Without `until` the run is played to its END — after the last move THE DARKNESS (or the finish, or THE CAP) always ends it. `until` (a tick) = the run as it stands then (a run still going — a match scored live).
- **replay.js#14** — THE JUDGE (PURE): ONE run from its seed + mode + input log → { ok: true, rules, floor, tick, end, cause, made, bounces, shatters, blazes, bestRun, moves, feats } | { ok: false, why }. The floor is the judge's own — a phone's claimed depth is never read. `mode` is REQUIRED (a missing one is never quietly judged as solo). NOTHING THROWS: every hostile input gets its { ok: false, why }. REFUSED: an unknown rule set ('rules') · an unknown mode · a malformed seed · a log that breaks its bounds (logProblem) · a move after the run was over ('past the end').

#### shot.js
- **shot.js#7** — ms after the end to take the frame, per cause — picked from the beats' contact sheets (tests/integration/freefall-share.mjs `--beats`): RED 90 = the burst still bright round the ball's place, the slice it died on white-hot (at 150 the sparks have flown up under the cause's tab; by 400 the slice is plain red again) · DARK 240 = the ball's light going out, its ring still faintly lit (grey from 450) · the bell at once · THE BOTTOM 390 = THE IMPACT — the ball on the seabed (it lands 300 ms after the run's last tick), the shockwave ring wide in the picture, the dust rising, the last floor's shards in the air (at 600 the ring has left the frame; from 1100 the dust covers the bed). stage.js holds the end card END_HOLD_MS / END_HOLD_MADE_MS: the frame is always taken before it.
- **shot.js#8** — F5A — THE HERO FRAME TELLS THE STORY (the owner's real SHARE read as noise: taken AFTER the crash — no ball, a white hit-flash slice, random spark streaks): the frame is STAGED — the scene draws the moment a beat BEFORE the end once more, for the card alone (night.js#shot: zoomed out a little, no hit flash, no sparks; the screen never shows it) — · SHOT_BEFORE: how many ticks before the run's last tick the staged picture shows (60 a second: 9 = 150 ms — the BALL clearly in the air, just above the RED slice it is about to land on · the darkness: the ball still lit, the dark edge closing above it · the bell: the ball as it stands). THE BOTTOM has none: its picture is the impact itself (SHOT_AT.made — the ball on the seabed, the gold ring). · SHOT_ZOOM: how far the camera steps back for it (2–3 floors of context under the ball; THE BOTTOM keeps the finish's own pose) · SHOT_BLOOM: the glow's share (THE BOTTOM's kept LOW — the night gold card was a white blob) · SHOT_GLOW: the red slice's own glow
- **shot.js#9** — where the ball stands DOWN the frame (0 … 1 of its height), per cause: clear of the cause's tab above it and of the floors' number below it — the red's burst + THE BOTTOM's ring a little lower (what flies up from the ball stays off the tab)
- **shot.js#10** — PURE: the part of a `sw` × `sh` picture the frame shows — the phone's COLUMN wide (`col` = its width : its height, night.js#CAM.aspectMax: a wide screen is framed as the phone's), of THE BOX's shape, centred across on the ball (`bx`, `by`: 0 … 1 of the picture), the ball `at` down it; never past an edge → { x, y, w, h } in the picture's own pixels

#### sounds.js
- **sounds.js#11** — THE TRIGGERS (PURE): one frame's engine EVENTS (engine.js#stepTo / turn / hold — in order) from `from` on → the cues to play, written into `out`: [{ id, rate?, vol?, vary?, delay? (s) }]. `late` = a batch that came after the page was away (a match's run went on unseen): only its END sounds — never a burst of every bounce that "happened" while nobody watched.
- **sounds.js#12** — PRIORITY on a POOL of voice slots (HIGH RISE's): −1 = a voice is free · −2 = a full house and the new sound is outranked (dropped) · else the slot it takes over (the lowest-ranked sounding, the oldest of those)

#### stage.js
- **stage.js#102** — FIX C — N12: a button that acts on its CLICK (the share sheet needs the browser's own user activation — iOS gives it to a click, not always to a pointerup); its press + lift still never reach the tower
- **stage.js#103** — FIX C — `?hud=0` (the test page's A/B): no HTML layer over the canvas while a run is on (the number, the top line, the rail, the bands, the calls, the fps line, the veil) — the end card shows the result
- **stage.js#104** — SIDEWAYS 7A — THE GHOST THUMB (iOS sometimes never delivers a lift: the drag's finger stayed "down" for ever and no other finger could steer) — THE STEERING HOTFIX (Dec 10): 7A's "a lost capture = a lift" + "every finger new = the old drag was a ghost" could drop a finger that was really on the glass (iOS's implicit touch capture, its own event order). Now: a lost capture lifts a MOUSE / PEN only; a touch drag goes at its own pointerup / pointercancel or when the glass is EMPTY (a touchend / touchcancel with no finger left) — never while a finger is down.
- **stage.js#105** — THE HOLD's way back: 3 · 2 · 1. F4A — the cartridge stamps it (`o.resume(i)` → this page's clock at the SERVER's stamp, 0 = none): the run goes on exactly 3 × COUNT_MS after the stamp — the judge's own number (proof.js#RESUME_LEAD_MS)
- **stage.js#106** — (GO-LIVE G0.3: the timing rule + its cap probe rest too — they flapped 2→1→2→1→2; real work may still step down)
- **stage.js#107** — F4A — the cartridge's hands (view.js): the run as it stands (its log is the proof's), the start (PLAY AGAIN's remount: the tap WAS the start), the stage's own card with a line (NO SIGNAL), the card put away (the podium takes the screen)
- **stage.js#108** — F4B — THE MATCH's hands (view.js): the mode · 3 · 2 · 1 + the names · the run on THE FIRST GO's seed + clock · the rivals + their proof nodes · WATCH · the OUT card + the WATCHING line · the overlay Call the Winner sits in · my own numbers

#### veil.js
- **veil.js#1** — FREEFALL — THE VEIL (FIX C, Group 0 — the compositing fix; docs/freefall.md "THE VEIL"): THE DARKNESS (the dark edge creeping down from the top + the sides closing in) and THE SHADE (the dark fall behind the HUD while a run is on) drawn as the LAST pass of the 3D picture — one full-screen triangle, a few lines of maths — instead of three full-screen HTML layers composited over the canvas on every frame at the phone's full 3× (the iPhone A/B: no canvas switch helped, every hitch "gpu"). The shapes + colours are the old stylesheet's, number for number; the eases are its transitions (0.45 s linear · 0.55 s ease). Never in a staged share frame (the HTML darkness was never in it).

#### view.js
- **view.js#61** — THE ORDER: the cause's words → Call the Winner → WATCH (the match's end-to-end run: the watch began 0.9 s after an out, under the OUT card, and the call's sheet then opened over both). The call opens once the OUT card has left; the watch waits for the card AND the call.
- **view.js#62** — FIX C — N7 THE RULE SET (HIGH RISE's S4B): the run RECORDS the rule set it is played on — `rs` on its own proof node, once, right behind its GO. Best effort: on rules not yet re-published the write is refused (expected, quiet) — THE JUDGE reads no `rs` as "classic".
- **view.js#63** — no proof here (no signal, the rules not published, this match's one GO already spent): the run still PLAYS — on its own seed, never counted, and SAYS SO for as long as it is on. This match's one GO is SPENT with it.
- **view.js#64** — a HOLD's way back, stamped: h/{i} = the SERVER's time the 3 · 2 · 1 began → this page's clock at that moment (0 = no stamp: the line). Written again at every count (a page hidden again in the 3 · 2 · 1 starts it over) — the judge reads the last one.
- **view.js#65** — (FIX C — S5: the judge cuts at a hold that long — the phone 30 s early: its idea of the hold's time is not the judge's run clock)
- **view.js#66** — a hold's way back went on WITHOUT its stamp (three counts, no answer): the run says so, and nothing past that hold is sent — the judge counts the run up to it (a stamp that still lands later changes nothing: proof.js cuts there too)
- **view.js#67** — PLAY AGAIN on the stage's OWN card (an UNPROVEN run, NO SIGNAL): this match's one GO is spent and its match never ended (no `e`) — the host (this phone, a room of one) marks the run ended (`game.x/{uid}`: director.js ends the match), then THE INSTANT AGAIN starts a NEW match — its own GO: the next run can count. No line / not the host → false: the stage starts over in this match (not counted, said so)
- **view.js#68** — GO (a MATCH): this phone's own `go` — its proof of being there; the FIRST one to land is the match's (core/proof.js#firstGo). A TRANSACTION, never applied locally (THE NODES ARE THE TRUTH: the mirror holds confirmed GOs only). A refusal (this phone's clock a touch early, a rejoin) is looked at and tried again a few times — never a stuck start: the count runs on.
- **view.js#69** — the match's seed + tick 0 land (THE FIRST GO — in `play` the game's own): the stage takes the run; a rejoin replays this player's own moves so far; a WATCHER (not a participant) has no run of their own
- **view.js#70** — everyone's proof nodes → their ghosts (ghosts.js through the stage: each chunk once, no move assumed). The rivals' list is built again only when the room's players / the match's participants changed (a name / a colour that landed late)
- **view.js#71** — (FIX C — N1: the picks = the players still falling with an ON-TIME GO and news (never a no-show, never a lost phone — a pick the rules or the judge would refuse); no sheet once the judge's window is nearly over — after a long lock the call could never count)
- **view.js#72** — FIX B — S1: the podium a phone shows — scored from the nodes as they stand NOW when the room waited on a live run, or when MY OWN run ended after the host's podium was written (a silent phone: the host's early row of mine is stale) — never the host's stale row
- **view.js#73** — a refresh mid-run: the run's clock ran on without this page — it can not be taken back up. Its end is written from the node AS IT STANDS (the judge's own replay — the tower stood still from its last event); the podium comes with the host's step.

## THE CODE NOTES — MAGMA B (moved Dec 17 — MAGMA B's Group 0, the budget's room)
THE ROOM (FREEFALL — MAGMA B, Group 0): FREEFALL's line was 604 / 620 KB with the Magma Core still to build — more long comments of its
view modules moved here VERBATIM (MAGMA A's pattern: a whole-line block left ONE line `// <its first words> … <file>#<n>`; a trailing
comment left `// <file>#<n>`). The proof: every changed file's TOKENS (acorn, comments aside) are identical before and after.

#### banner.js
- **banner.js#9** — createBanner(H) → { el, src, prepare, ready, dirty, show(name, sub, onDone, cls), showing, say, clear, info, destroy } — H = the GL HUD
- **banner.js#10** — the band crosses: its frames on the GL HUD's clock (opacity + a slide; a reduced-motion phone: it only fades)

#### best.js
- **best.js#1** — FREEFALL — YOUR BEST (F2 — docs/freefall.md "YOUR BEST"; HIGH RISE's best.js pattern): PURE (no DOM, no storage — the page hands the (→ §1, docs/freefall.md MODULE NOTES)

#### breaks.js
- **breaks.js#40** — (F4A — THE HAZE: the surface is off the floors 0.35 s after the plunge — it was 0.6 s)
- **breaks.js#41** — its throw: out from the impact (the nearest pieces the hardest) + a little up, then gravity has it
- **breaks.js#42** — (its own dice: where a spark flies is the view's alone — never the rules')
- **breaks.js#43** — (each glazing bar in three lengths: it comes down in pieces, never as one long rod)
- **breaks.js#44** — (the tubes go round the frame from the front left: the short runs out in that order)
- **breaks.js#45** — (FIX A — THE WATER's ripple map: Grok's water-normal, two layers scrolled)
- **breaks.js#46** — ---- THE SEABED: the plane (outside the square that cracks) · the pieces (the square) · a few rocks
- **breaks.js#47** — (F5B — bedCrisp: THE BOTTOM's share picture alone)
- **breaks.js#48** — two directions across the surface here: t1 = up × d (or x × d at the poles), t2 = d × t1
- **breaks.js#49** — (round the tower's foot, behind + beside it — the front sector is the ball's)
- **breaks.js#50** — (F5A — each rock's soft SHADOW on the sand: the rocks' own instances on a flat card, drawn just before them)
- **breaks.js#51** — (F5A — THE DAY CELEBRATION's sun rays: one upright card behind the ball, pure added light — break-fx.js RAYS_F)
- **breaks.js#52** — THE SPLASHDOWN: 0 calm · 1 plunged (the waterline sweeping) · 2 under
- **breaks.js#53** — ---- the moments (each called ONCE, from update — never an object made)
- **breaks.js#54** — (F4A — THE HAZE: gone in 0.4 s — it lay over the floors below for a second)
- **breaks.js#55** — the crown: drops thrown up + out in a cone (lit from above by night), spray, a ring of foam
- **breaks.js#56** — (the fresh-eyes review: its heart is a GLINT in a soft glow — the scorch's cell read as a dark spiky disc)
- **breaks.js#57** — (… a ball of stars about 1 across: all of it on a phone's screen)
- **breaks.js#58** — (F5A — the review: small hot points, never flat cream discs)
- **breaks.js#59** — (its heart: a small glint of sun — by day a light COVERS: a big one is a white disc)
- **breaks.js#60** — (the shimmer: glints of sun that come + go among the bubbles as they rise)
- **breaks.js#61** — a run that jumped past a breakthrough (a `?floor=` start, a scene built again): it just happened
- **breaks.js#62** — (it rides the roof below from the title screen on — sharp at every distance)

#### director.js
- **director.js#12** — (`_`: never an empty object — the database would drop it, and with it the re-score)
- **director.js#13** — (THE LOOK LOCK: the host's look, every phone's for the whole match)

#### endscreen.js
- **endscreen.js#9** — (F5B: `stats: false` = the cartridge's FINAL SHAPE — no stats line, no table slot)
- **endscreen.js#10** — (each digit its own box — a little room between two: a 1 never runs into its neighbour)
- **endscreen.js#11** — (`was` kept for the callers — F5C's NEW BEST line names the new number)
- **endscreen.js#12** — (ENDLESS — the inbox, Dec 1: a HELD run (the server's `hd`) says so under YOUR BEST — JAYWALK's victory.js#checked, word for word)

#### final.js
- **final.js#7** — (NEW BEST only of a best that was BEATEN — a first counted run is YOUR BEST)
- **final.js#8** — (a watcher — a late joiner: nothing of their own; the frame's block shows the match)

#### ghost-fx.js
- **ghost-fx.js#11** — away from MY ball: a tag that would lie on it steps to the side its ghost is on

#### ghosts.js
- **ghosts.js#35** — (ENDLESS: `rules` = the MATCH's rule set — every rival plays it, as the judge requires; new matches: RULES_DEFAULT)
- **ghosts.js#36** — the drawn run stands before a step that would end it, unconfirmed
- **ghosts.js#37** — (a move the engine does not take exactly as written: the judge refuses that log)
- **ghosts.js#38** — (every landing up to their last LANDED move is decided)
- **ghosts.js#39** — (only the clock + THE CAP: no landing is left before `target`)
- **ghosts.js#40** — (where it WAS drawn → where the news puts it: the difference is closed in a quick arc)
- **ghosts.js#41** — not drawn: held too long with no news (their signal) — or a log the judge will refuse past here
- **ghosts.js#42** — ---- THE DEPTH RAIL + THE EDGE MARKERS + THE PLACE (pure: rows { uid, name, floor, over, end, me })
- **ghosts.js#43** — (FIX A — S14: the lead is measured to the rivals who did NOT finish)
- **ghosts.js#44** — ---- WATCH THE LEADER (after an out — JAYWALK's: the leader first, a tap = the next player)
- **ghosts.js#45** — (… and THE LEADER is the deepest one we HEAR falling)
- **ghosts.js#46** — (a landing was already decided past this move's tick: play it again from the start)

#### hudgl.js
- **hudgl.js#61** — (SIDEWAYS P4B: the painter half — bakeEl · glyphSet · the shadow parser — lives in js/games/kit/hudpaint.js, moved verbatim: SIDEWAYS's GL HUD shares it)
- **hudgl.js#62** — (owe: 1 = look, 2 = bake — at the next frame the page can be MEASURED)
- **hudgl.js#63** — THE TOP LINE clears the corner buttons (GO-LIVE G0.1 — docs/freefall.md): centred right of `edge`, too wide → two lines at the last ' · '
- **hudgl.js#64** — (the number's group target: made with the look — never in a run)
- **hudgl.js#65** — THE WRAP — never baked from a page that can't be measured (hidden · 0 × 0 · the end screen's display: none): docs/freefall.md "THE CORNER"
- **hudgl.js#66** — (only ever grows — made with the look, wide enough)
- **hudgl.js#67** — GO-LIVE G0.2 — the EASED names kept NAME_GAP apart too: two names passing each other never cross mid-ease (insertion sort, no garbage)

#### logic.js
- **logic.js#10** — logic#2 — ENDLESS: only an OLD classic run's end (THE BOTTOM was its finish); a new run never ends there
- **logic.js#11** — (ENDLESS: THE CEILING — no bot ever reaches it; never "TIME'S UP")

#### match.js
- **match.js#21** — (Thu Dec 17 2026, 17:00 UTC = noon New York: this pass's push ~16:35 UTC + its deploy + a margin)

#### matchhud.js
- **matchhud.js#9** — (ENDLESS: no finish — the rail's foot is floor 200 until a ball passes it, then the next hundred past the deepest: it grows, never clips)
- **matchhud.js#10** — (GO-LIVE G0.2: a name's box is 14.4 px — 17 = never touching)
- **matchhud.js#11** — (FIX A — the callouts live in the BANDS' zone under the number now: one waits while an arrival band is up)
- **matchhud.js#12** — uid → the rail's record { uid, me, hex, name, rn, out, cls, y, ny } (the GL HUD eases + draws it)
- **matchhud.js#13** — (FIX A: in the bands' zone — it waits for a band to leave)

#### meta.js
- **meta.js#1** — FREEFALL — its thin meta = its ROW in js/games/metas.js (THE ONE META MODULE — docs/cartridge.md): the cartridge, core + the server import it here; the boot reads the row (registry.js).

#### night-fx.js
- **night-fx.js#15** — ---- THE PILLAR: the tower's dark core (a soft light down its front, a ring of light where each floor meets it)

#### night.js
- **night.js#81** — (MAGMA A: 8 = OVERDRIVE's plasma · 9 = its arc-flash)
- **night.js#82** — UNDER THE HARBOR: the water (#063a5c below) · THE MURK · bubbles
- **night.js#83** — THE DEEP: deep blue, the wreck's warm lamps · drifting particles
- **night.js#84** — (the winding follows the normal asked for: front faces only are drawn)
- **night.js#85** — ---- the uniforms every material shares (ONE object each: a twin material in the bloom pass reads the same values)
- **night.js#86** — (F3B) how strongly the tower fades into that haze (the area's — THE ROOFTOP: almost none)
- **night.js#87** — (F3B) the pillar is not drawn under this height: THE ROOF is shut until the skylight breaks
- **night.js#88** — ---- THE SHAFT: the wall, drawn into a half-res target by its own little scene, then copied up behind everything
- **night.js#89** — THE ROOF BELOW (F3B): the building's own roof from above + the city round it, by look
- **night.js#90** — (THE BLAZE's sprites — Kenney's Particle Pack: two flames, the hot speckle, the smoke, side by side)
- **night.js#91** — (capped: the tower's top is its end — nothing stands over the ball's floor)
- **night.js#92** — ---- YOUR BEST's gold tape (round the rim of that floor — only while it is in sight)
- **night.js#93** — ---- THE BALL (at the FRONT — the rules' fixed angle 0 = +Z here; it never turns with the tower)
- **night.js#94** — THE BLAZE = NEON FIRE: the flame sprites (a fixed pool, flown in their shader) + the ribbon behind the ball
- **night.js#95** — (a floor a shade off its neighbours: every second one a little deeper)
- **night.js#96** — ---- the scratch numbers a frame shares (typed: never a boxed fraction two functions pass)
- **night.js#97** — (MAGMA A: the overdrive whose ARC-FLASH went off (its window's end) · the floor that glows cracked · THE SLAM's floor (no red))
- **night.js#98** — ---- THE EFFECTS a shatter / a landing spawns (written into the pools — no object made)
- **night.js#99** — (by day a shard is the floor's own pastel glass, a little frosted · MAGMA A: a crumble's = black glass lit amber)
- **night.js#100** — (MAGMA A — a crumble: amber embers, no fire · a smash: plasma-blue sparks — the slam's own kick is draw()'s)
- **night.js#101** — (THE FIRE SHOCKWAVE: its colours are the fire's own ramp — night-fx.js LIGHT_F kind 3)
- **night.js#102** — … and THE FIRE goes through with the ball: a burst of flame along the floor (its shockwave ring is the punch)
- **night.js#103** — THE RING ≈ CAM.fill OF THE SCREEN WIDTH (on a wide screen: of a phone-shaped column in its middle)
- **night.js#104** — (the start: one small hop on floor 0 — the ball was resting there)
- **night.js#105** — (MAGMA A: THE FREEZE holds it where it was · THE SLAM: a floor a `step`, straight down)
- **night.js#106** — a fall: from the floor above — one H up — down to this one, speeding up
- **night.js#107** — (the seam stays in sight a few floors after the ball crossed it)
- **night.js#108** — (asked every frame: a few numbers compared — no key built; a look change resets wK)
- **night.js#109** — (the amber cracks on the SAFE slices only: red stays plain danger) F[q + 3] = out;
- **night.js#110** — its scale: painting widths the screen's width shows (far) → the true roof's size at its true distance
- **night.js#111** — (F5A — THE ROOF GRAIN comes in as the roof comes close: the deck's own measure — the plane's scale, 0.3 → 0.8)
- **night.js#112** — (the roof is shut: the pillar ends where it goes into it)
- **night.js#113** — (FIX C — THE VEIL: the darkness + the shade, the frame's last pass)
- **night.js#114** — MAGMA A — OVERDRIVE: THE FREEZE stops the scene's own clock (sparks, shards, flames, the walls' shimmer — everything) while the ball charges on ITS clock (ODT); the release = THE ARC-FLASH (ODR: when) — then the slam, the plasma fading after its landing
- **night.js#115** — the camera follows the ball's FLOOR (never its bounce); in a fall it glides down with the ball
- **night.js#116** — the slices: the deepest floor first, the ball's last, then the floors just passed (fading out)
- **night.js#117** — THE BREAKTHROUGHS: each piece shown while its floor is near, each moment played once when its tick comes
- **night.js#118** — (HIT THE RED: the ball bursts — the sparks are what is left)
- **night.js#119** — THE LIGHTS: 0 the ball's halo · 1 its trail · 2 THE MARK where its centre comes down · 3… the punches
- **night.js#120** — (MAGMA A: in OVERDRIVE the plasma takes the fire's place)
- **night.js#121** — (the plain fall's faint streak; THE BLAZE has its ribbon + its flames)
- **night.js#122** — THE MARK: on the slice under the ball's centre — through a gap, on the floor below (dimmer)
- **night.js#123** — (by day THE MARK is a pink ring on the ice — white light is lost on it)
- **night.js#124** — (F5A — the staged frame: the slice it is about to land on GLOWS RED)
- **night.js#125** — MAGMA A — OVERDRIVE: 8 = the PLASMA round the ball (it grows with the charge) · 9 = THE ARC-FLASH (0.7 s, running out from the ball)
- **night.js#126** — (PLASMA BLUE: by night brighter than any cyan here; by day a deep electric blue that reads on the light)
- **night.js#127** — an ember: gold or neon pink, slow, drifting out + up as the ball leaves it behind
- **night.js#128** — YOUR BEST's tape: round the rim of that floor while it is in sight below
- **night.js#129** — (F5B — THE WATER SWAP: by night UNDER THE HARBOR's slices shimmer too)
- **night.js#130** — (only while the rooftop is on screen — no full-screen pass below it)
- **night.js#131** — (FIX D — THE GL HUD: the frame's last pass, never in a share frame)
- **night.js#132** — (a static scene: no mesh composes its matrix a frame — the ones that move set theirs in draw)
- **night.js#133** — (F4B: the ghosts' three programs too — a match builds nothing at its first rival)
- **night.js#134** — (F5B: the motes' colour is the look's — they come back in its own)
- **night.js#135** — (the WHOLE picture — the fire too; a check's tool, never on in play)
- **night.js#136** — (the camera stands where it stood THEN: on the ball's floor — in a fall, gliding down with it)

#### palettes.js
- **palettes.js#6** — THE ROOFTOP: hot pink + magenta · by day a soft pink-lavender (cool — never peach)
- **palettes.js#7** — THE SPEAKEASY: BRASS GOLD — warm neon gold, brighter gold rims · by day champagne gold
- **palettes.js#8** — UNDER THE HARBOR: teal + aqua · by day PEARL (a faint aqua tint), bright cyan rims

#### replay.js
- **replay.js#15** — (ENDLESS: a log that names NO set = an old run = classic — new runs always name theirs)
- **replay.js#16** — the last move's tick · its angle · the last hold's tick · the holds so far
- **replay.js#17** — (a bad `until` counts nothing — never the whole run)
- **replay.js#18** — (FIX C: `ev` — the server's COPYCAT check reads the landings)
- **replay.js#19** — (a hand-written reader — one pass, no regex over an unbounded string, no recursion)
- **replay.js#20** — base-36 digits from i: no leading zero, at most `max` digits → the value, or −1
- **replay.js#21** — (≤ 4 digits: the longest log's last tick is "2bbz")

#### shot.js
- **shot.js#11** — (F5B: THE BOTTOM 0.3 → 0.12 — still a hazy white blur at 360 px)

#### sounds.js
- **sounds.js#13** — MAGMA A — OVERDRIVE + CRUMBLING (Grok-made, the owner's — plain swappable files: audio/freefall/CREDITS.md)
- **sounds.js#14** — (ZERO GARBAGE — HIGH RISE's: every cue is one of a few CONSTANT records)
- **sounds.js#15** — MAGMA A — the charge at the trigger, the release when THE FREEZE ends (1 s: the row's `od.freeze`) · the crumbles take turns · the 1st bounce's crack

#### stage.js
- **stage.js#109** — (ENDLESS: a moment you fall THROUGH in every mode — never words of an end)
- **stage.js#110** — (ENDLESS: the rule set this page's runs play — a new run: RULES_DEFAULT ('deep'); a match: the MATCH's (adopt's `rs`); a held daily try: its own)
- **stage.js#111** — (unmounted: every listener on the document goes with it)
- **stage.js#112** — (THE HITCH LOG's clocks — set where the one-off work happens, read by hitchNow below)
- **stage.js#113** — (the cartridge's own card — an unproven run's: the way out alone)
- **stage.js#114** — (the cartridge: an UNPROVEN run says so for as long as it is on — NOT COUNTED — …)
- **stage.js#115** — FIX C — HOW TO PLAY on the TEST PAGE: ☰ top-left on the opening + the pause → the ONE opener (ui/help-open.js — lazy, the frame at the tap)
- **stage.js#116** — (the page installs the shared engine itself; in the console it is running long since)
- **stage.js#117** — ---- the view (the night look) + its quality tiers; a browser with no WebGL gets the stage + one line saying so
- **stage.js#118** — (G0.1: the top line keeps right of SOUNDS — a state change only)
- **stage.js#119** — (the pop: POP's frames, ease-out over its time — the GL HUD's)
- **stage.js#120** — (… the ball is already past it: THE BOTTOM's band first, this one after it)
- **stage.js#121** — (a `?floor=N` start can land past the ones made ready: baked now, once)
- **stage.js#122** — (the call that waited for the band: said now, if its moment is not long gone)
- **stage.js#123** — (the HUD is baked for its size: a real resize — a phone turned — bakes it again, once it settles)
- **stage.js#124** — (max: a phone whose storage is blocked still keeps its best for the visit)
- **stage.js#125** — (FIX D: the plain + the gold digits are the GL HUD's atlases — baked with the look)
- **stage.js#126** — (F4B: a new run has no rivals yet — the bot room / the match's view sets them again)
- **stage.js#127** — (MAGMA A: a dive takes a bounce before a 10th floor without one — no OVERDRIVE while diving: it lands where it was asked, in a plain flight)
- **stage.js#128** — (the test page's bot room: `?mode=match&rivals=N`)
- **stage.js#129** — (FIX B — S8: a phone that is not in this run's match never starts one)
- **stage.js#130** — (S12: a TAP started it — the hint stays until the tower turns)
- **stage.js#131** — (taken IN the touch — where iOS lets a context wake)
- **stage.js#132** — (ENDLESS: the try's own rule set — the server's; a try that names none is a classic one)
- **stage.js#133** — ('red' on a floor with NO red takes the gap down — docs/games/passes/freefall-wake.md)
- **stage.js#134** — (what was still owed belongs to the ticks before this move)
- **stage.js#135** — (MAGMA A — OVERDRIVE's freeze + slam: the move is DROPPED, never owed — the tower never snaps after it)
- **stage.js#136** — (a wild flick: never more than 8 ticks — 0.13 s — of catching up after the finger)
- **stage.js#137** — (a browser whose event clock is not the page's: the handler's own time)
- **stage.js#138** — (the whole page is the drag's ground — the dark bars beside the phone's column on a wide screen too)
- **stage.js#139** — (F4B — WATCH THE LEADER: a tap = the next player — the view's pick; the test page's bot room: the stage's own)
- **stage.js#140** — (a second finger never steals the drag: the first one keeps it)
- **stage.js#141** — every sample the browser gathered since the last frame, each at its own time (a 120 Hz finger on a 60 Hz frame)
- **stage.js#142** — ---- F4B — THE MATCH (docs/freefall.md "THE MATCH" · "THE GHOSTS" · "THE DEPTH RAIL")
- **stage.js#143** — (the bot room's own line — in the cartridge the view writes it, with the floor)
- **stage.js#144** — (ENDLESS: the rivals play the MATCH's set; this phone's own run = what its own node names — RULES_DEFAULT)
- **stage.js#145** — (FIX B — S7: a phone with no news for LOST_OUT_MS is not PLAYING)
- **stage.js#146** — (the bot room with `&watch=1`: every bot is down — its own card comes now)
- **stage.js#147** — (FREEFALL ENDLESS, Dec 1: no match clock — the WRAP's last-10-s countdown, tick + bell are gone)
- **stage.js#148** — (a finish that came in this very step: handed on before the page sleeps)
- **stage.js#149** — (no hold left — or a match: the run goes on unseen; back from it only its END sounds)
- **stage.js#150** — (F4A: what is logged goes up now — the hold with it)
- **stage.js#151** — (a real jump only — never the server offset's own jitter)
- **stage.js#152** — (the stamp's answer came too late for this count: the next one writes it again)
- **stage.js#153** — ---- the moments of a batch of events → the HUD (the sounds: sounds.js#cuesOf)
- **stage.js#154** — (THE TRENCH's later laps — the engine names an area once)
- **stage.js#155** — (the cartridge's own card has no SHARE: the console's footer shares its podium's run)
- **stage.js#156** — (FIX A: a BUSY state from the tap until the share settles — never a dead second while the phone's sheet comes up)
- **stage.js#157** — YOUR BEST (this phone's — nothing counts): a `?floor=N` start is not a run
- **stage.js#158** — (F5C: the test page counts nothing — its AVG is a dash)
- **stage.js#159** — (F5B: the share picture is ready by the time a thumb reaches SHARE)
- **stage.js#160** — (F4B — the test page's bot room with `&watch=1`: OUT = WATCH THE LEADER — its card comes when every bot is down)
- **stage.js#161** — (a picture is polish: whatever goes wrong here never reaches the frame)
- **stage.js#162** — THE WAKE WITHOUT FRAMES (docs/freefall.md): the run steps on the clock — `advance` = the frame's step AND the no-frame timer's
- **stage.js#163** — (F4A: the way back was not stamped — the line: the count runs again)
- **stage.js#164** — … then on: the clock picks up at the hold's tick (the time away + the 3 · 2 · 1 never were run time)
- **stage.js#165** — (the turn still owed — MAX SPIN's catching up, an arrow key — up to this frame's tick)
- **stage.js#166** — (MAGMA A — nothing is owed across OVERDRIVE's window: an arrow key, a flick)
- **stage.js#167** — (THE BOTTOM's band: with the impact — before this frame's own events)
- **stage.js#168** — (F4A — the cartridge: the proof's new chunks — view.js)
- **stage.js#169** — MAGMA A — WHAT'S NEW (OVERDRIVE): ONCE a phone, at a CALM moment — the opening, no run started, never a match. `o.whatsNew` = the caller's own memory of it { seen(), mark() } (the cartridge + the daily: this phone's storage — the stage stores nothing; the test page: `?whatsnew=1` = never seen); a lazy chunk (whatsnew.js), fetched only when it is due
- **stage.js#170** — (MAGMA A — MY FREEZE holds the rivals on THIS screen: they are not stepped (their runs, their nodes go on); after it each glides to where its news puts it — ghosts.js's own catch-up arc)
- **stage.js#171** — the HUD (FIX D): what changed → the GL HUD, BEFORE the picture (drawn in it — the number in the same frame as its floor)
- **stage.js#172** — (FIX B — `?fps=2`: the scene build · the render submit)
- **stage.js#173** — FIX D — the GL HUD's frame: the stage's state (classes that change OUTSIDE a fall — read, never written here)
- **stage.js#174** — (a tier step's own stall never counts toward the next one)
- **stage.js#175** — (over the hitches: upd · build · submit · busy · wait)
- **stage.js#176** — (F4B: the rumble is MY run's — never a watched player's)
- **stage.js#177** — (FIX A: the END-OF-RUN SUMMARY stays up on the end screen)
- **stage.js#178** — (a red slice stands proud: the one in front of this one would hide it)
- **stage.js#179** — (DAILY A — the daily run: a room hold · the way back at the server's GO · a held try)

#### veil.js
- **veil.js#2** — each value eases from → to over its own time, as its old CSS transition did: [from, to, start ms, length ms, eased?]

#### view.js
- **view.js#74** — (THE SOLO GO — PURE + generic: up to 7 tries, the server's copy read again, ≤ 9 s)
- **view.js#75** — (the pass's own checks — tests/integration/e2e-freefall.mjs — on a LOCAL emulator page only: never on the live site)
- **view.js#76** — (MAGMA A — WHAT'S NEW: OVERDRIVE, once a phone — stage.js#wnNow)
- **view.js#77** — (FIX B — S15: a match's tick 0 on this page's clock NOW, from the server's time)
- **view.js#78** — (THE SHARE CARD's frame is kept under the match's id — share.js finds it there)
- **view.js#79** — (THE STALE-MODULE RULE: an existing export, lazily)
- **view.js#80** — (an UNPROVEN run needs no stamp: its count runs from now — a yielded tab writes none)
- **view.js#81** — (THE PROOF PASS: the stamp + the GO are the kit's — kit/proof-io.js#writeMatchGo, JAYWALK's + HIGH RISE's too)
- **view.js#82** — (a rejoin after their own end: straight to watching — FIX C N10: the OUT card is never shown twice)
- **view.js#83** — (FIX C — N10: a refresh rebuilds the call line from the MIRRORED call — kit/call.js's own words)
- **view.js#84** — (the floor of the run as it is DRAWN — the delayed playback)
- **view.js#85** — (everyone seen is out: the room waits for an end not yet signalled — a dropped signal gets its time)
- **view.js#86** — (FIX B — G2: a yielded duplicate tab is never proven — it writes nothing)
- **view.js#87** — (FIX C — N10: "the podium waited on a live run" outlives a refresh — this tab's session keeps it a match)
- **view.js#88** — (a podium is built again only when the HOST re-scored)
- **view.js#89** — (the podium takes the screen — the stage's own NO SIGNAL card is put away)
- **view.js#90** — (the block that comes LATE — a slow line — takes over: the plain list goes)
- **view.js#91** — (a run's own end is SEEN first — the stage's end hold)
- **view.js#92** — (… what is logged leaves now, in order; nothing is tried again once the view is gone)

## THE RULES FROM CLAUDE.md (moved Dec 3 — LIGHTS OUT P5, THE CLAUDE.md TRIM: the text CLAUDE.md held, verbatim)
- FREEFALL: ENDLESS in every mode (Dec 1 — the `deep` row; no finish, no clock; anything that names no set = `classic`); a result = THE REPLAY (`ff`); THE HOLD — a too-perfect run is paid XP, its board / average / cards wait on /admin's HELD LIST (`ffheld/`, RELEASE once); THE HELD WINNER (`match-report.js#heldWinners` — all three proof games): a held run never takes a match's win, the best non-held run does; THE DAILY = three tries, each a HELD RUN in LEGS (`legs.js` — a hold counts only within 2 s); A RUN ALONE IN A ROOM = a proven SOLO run, never a win (`match-report.js#LONE_RUN` — all 3 proof games) → docs/freefall.md.

## THE RULES FROM CLAUDE.md (moved Dec 9 — SIDEWAYS FIX B, THE CLAUDE.md TRIM)
The lines CLAUDE.md held for this area until Dec 9, word for word (CLAUDE.md keeps ONE short line + a pointer here — back under its 36 KB target).

- FREEFALL: ENDLESS in every mode (no set named = `classic`); a result = THE REPLAY (`ff`); THE HOLD (paid XP; the rest waits on /admin's HELD LIST); THE HELD WINNER + A RUN ALONE IN A ROOM (all 3 proof games); THE DAILY = three HELD RUNS in LEGS → docs/freefall.md (moved Dec 3).
(the doc table's row)
| `docs/freefall.md` | **FREEFALL** (LIVE since Nov 28 — THE PROOF (`ff`), the judge + THE TIE-BREAK, THE SWITCH ON, THE HOLD + /admin's HELD LIST, the board, /freefall-play; every pass indexed there) |

## THE RULES FROM CLAUDE.md (moved Dec 16 — THE TRIM: the text CLAUDE.md held, verbatim)
- JAYWALK · HIGH RISE · FREEFALL · SIDEWAYS: the rules PURE (+ INTEGERS ONLY), a result = THE REPLAY (`jw` · `hr` · `ff` · `sw`); ceilings, holds, rule sets, music → each doc; a held thumb never trusts its lift alone (7A); SIDEWAYS: EVERY CAR YOU CAN HIT IS DRAWN (`carsee.js`); EVERY PRESS TURNS THE CAR (THE PRESS QUEUE — a tick never reads the glass directly); every judged run kept 7 days (`swrun/` — KEEP CRASHED RUNS).

## THE RULES FROM CLAUDE.md (moved Dec 20 — CITY PASS 3: the text CLAUDE.md held, verbatim)

- FREEFALL MAGMA A + B (Dec 17): `magma2` the default (3-bounce crumble; `magma` + deep + classic replay golden — `tests/fixtures/freefall-golden.json`, a rule change = a NEW row); the daily's cutover = ONE constant `legs.js#MAGMA_DAILY_AT`; THE MAGMA CORE = a VIEW area (`logic.js#VIEW_AREAS`); WHAT'S NEW = the kit's sheet (`kit/whats-new.js`, seen per game + update id) → docs/freefall.md "MAGMA B".
- THE WAKE WITHOUT FRAMES (FREEFALL Dec 16 · HIGH RISE Dec 17): a run steps on the CLOCK, never on the picture — on screen with no frame a timer runs its step, back on screen at once (`stage.js#advance`) → docs/freefall.md.
- THE CAP (D6): a proof node's write bound (chunks × characters) = its 30:00 ceiling at WORST-CASE input + a margin, in the rules AND its judge; a run stored before a cap's line replays as before (FREEFALL: `proof.js#CAP_AT` · HIGH RISE: `held.js#MARK_AT`) → docs/freefall.md "THE CAP".
