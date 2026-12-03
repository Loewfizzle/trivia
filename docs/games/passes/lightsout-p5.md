# LIGHTS OUT — P5: CARDS + BALANCE (Dec 3 2026 — the real deck + the difficulty; still the gray-box look)

THE DECK lives in the deterministic integer engine (`js/games/lightsout/engine.js` + `tuning.js`): 36 cards as data rows, dealt from the
seed, every card a seeded test, replay = live. The run is balanced against the owner's DIFFICULTY TARGETS with human-like bots. The
game's doc: `docs/lightsout.md` "THE DECK" · "THE DIFFICULTY TARGETS" · "THE SIM" · "THE NUMBERS — P5".

**RE-PUBLISH: NO** — `database.rules.json` is untouched. A card pick still travels as the input byte P4 made; THE DECK's state lives in the
engine (hashed, replayed), nothing new in the database.

## OPEN FOR BEN
Nothing genuinely new. The calls this pass made are below — each yours to overrule.

## WHAT WAS BUILT
- **Group 0 — ROOM FIRST:** CLAUDE.md 40,941 → 38,817 bytes (2.1 KB of room under the 40 KB test). Moved VERBATIM into each doc's
  "THE RULES FROM CLAUDE.md (moved Dec 3 — LIGHTS OUT P5 …)": the long JAYWALK · HIGH RISE · FREEFALL · LIGHTS OUT · OVERCLOCK · THIS WEEK
  + THE CHAMPION · THE CARRY lines (one short line kept each, every rule name in it); the doc table's HIGH RISE · FREEFALL · LIGHTS OUT rows
  and the opening paragraph tightened. `scripts/claude-md-coverage.mjs`: 0 missing.
- **Step 0:** the owner's Dec 3 decisions → `docs/games/plan.md` "LIGHTS OUT" (P4 passed; walking into an alien hurts — KEPT; THE BRUTE
  replaced when Grok is back; the hold lines wait for the stick reading; THE DECK; THE DIFFICULTY TARGETS) + the card lab export (0 open
  FIX marks).
- **Group 1 — THE DECK** (`tuning.js#CARDS` · `DEAL` · `CAPS` · `FX` · `GADGETS`; `engine.js`): 36 rows — STATS (7, common, stackable) ·
  SUSTAIN (NANO REPAIR, PATCH UP, VAMPIRE ROUNDS, BARRIER) · GUN MODS (DEEP CORE + TWIN SLUG for the railgun, SPLIT BEAM + PLASMA BURN for
  the laser, SPIN MOTOR for the minigun, BUCKSHOT + SLAM SHELLS for the shotgun; RICOCHET, CHAIN LIGHTNING, EXPLOSIVE KILLS for any) · GUN
  SWAP (MINIGUN, SHOTGUN — rare, the stat cards stay) · GADGETS (GRENADES, ORBIT DRONES, AUTO TURRET, SHOCKWAVE, BLACK HOLE — by
  themselves on a cooldown, a 2nd + 3rd copy = level 2 + 3, dealt EPIC) · TEAM (QUICK HANDS, TIGHT FORMATION, GUARDIAN ANGEL, HEAL FIELD) ·
  WILD (GLASS CANNON, BERSERK, LAST STAND, OVERCLOCKED). THE DEAL seeded, 3 different by weight, the odds rising with the wave. THE CAPS
  named. Grenades + black holes are BLASTS in a pool, a bounce / an arc / a drone's or turret's shot a ZAP in a pool — the view draws both,
  the hash holds both. `tests/lightsout-deck.test.mjs`: every card its own seeded test.
- **Group 2 — THE CARD SHEET** (`lab.js` · `lab-view.js` · `css/lightsout-lab.css`): three big cards (the category's placeholder icon ·
  the NAME · ONE plain line · the rarity as its colour AND its word, no pills), the timer, WAITING FOR <name>, TAKE YOUR TIME solo, YOUR
  BUILD in the sheet + a BUILD strip only between waves; the view draws the deck (blasts as rings, zaps, drones, the turret, the shield,
  the minigun's tracer, the shotgun's cone, the split beam). Screenshot-reviewed at 390 · 402 · 430 · 1440 (two refine passes: the desk
  sheet capped to a phone's width; the blasts drawn as rings — big see-through discs cost the software raster frames).
- **Group 3 — BALANCE:** HUMAN-LIKE BOTS (`bot.js#PROFILES` — FIRST-TIMER · DECENT · SHARP); THE SIM by profile, with `--cards` and
  `--pick=random`; the run tuned to the targets (the table below).
- **Group 4 — PROVE + DOCUMENT:** below.

## THE CALLS THIS PASS MADE (each follows the prompt, the plan or a pattern the project already uses — yours to overrule)
1. **36 cards, not 30** — the prompt's own list (7 stats, 4 sustain, the per-gun mods, the 2 swaps, 5 gadgets, 4 team, 4 wild) is 36.
   New cards = new rows.
2. **A BIGGER TEAM IS HIT HARDER** (×1 · ×1.35 · ×2.05 · ×3.3) **with tougher aliens** (×1.15 · ×1.35 · ×1.6) — not just more of them. A
   team revives each other: with P4's scaling a decent team of four won 99.6 %. More aliens made the run longer (12+ min); harder hits
   don't. On a team of four a brute's blast is 99 — just under a one-shot from full health (at ×3.4 it was one, and the win rate fell off
   a cliff). Feel it with your brother: if a hit feels too heavy, the lever is `tuning.js#DMG_SCALE`.
3. **The overlord is 4,000 (was 3,200) with a gentler team scale** (×1.44 · ×1.9 · ×2.3) — a team's win stays under 11 minutes.
4. **A cleared wave heals 12 (was 20)** — P4 left it for P5 to keep or drop; + 20 % alien health a wave (was 10); OVERTIME + 80 % health,
   + 35 % damage a wave (was 60 / 25).
5. **THE BRUTE walks 1 s between blasts** and **an alien keeps its trooper unless another is clearly nearer** — the sim found two stuck runs
   (a brute standing off a short gun across the gap for 25 minutes; a brute flip-flopping under a crate). Rules, each a seeded test.
6. **The co-op team cards are never dealt solo** (QUICK HANDS, TIGHT FORMATION, GUARDIAN ANGEL do nothing alone); HEAL FIELD is (it heals you).
7. **A gun mod for another gun RESTS** after a gun swap (it counts again if that gun comes back) — the deal never offers one for a gun you
   don't hold.
8. **LAST STAND comes before solo's SECOND WIND** (two saves solo, the blast first).
9. **The lab's bots play DECENT** (they read their cards a few seconds — so WAITING FOR <name> shows); `?botp=sharp` = P4's.
10. **The card sheet keeps a phone's width on a desk** (520 pt max, centred).

## THE SIM (2,000 runs a profile a player count — `node scripts/lightsout-sim.mjs --profile=… --cards`)
| profile · players | beat THE OVERLORD | at p50 | wave reached p10 / p50 / p90 / best | at THE CEILING |
| --- | --- | --- | --- | --- |
| FIRST-TIMER · 1 | 1.4 % | — | 5 / **6** / 8 / 12 | 0 |
| DECENT · 1 · 2 · 3 · 4 | **33.7** · 47.4 · 63.9 · **64.5 %** | 10:50 · 10:28 · 10:35 · 10:56 | 6 – 7 / 9 – 11 / 12 / 14 – 15 | 0 |
| SHARP · 1 · 2 · 3 · 4 | 85 · 94 · 97 · 93.8 % | 10:29 · 10:02 · 10:08 · 10:31 | 9 – 11 / **12** / 13 / 14 – 15 | 0 |
**The targets:** a first-timer solo down around 5 – 7 ✓ (6) · a decent player 1 in 3 ✓ (33.7 %) · a decent four about 60 % ✓ (64.5 %) ·
OVERTIME stops great teams a few waves past 10 ✓ (12), nobody near THE CEILING ✓ (0 of 24,000) · a winning run 9 – 11 min ✓.
**The cards (fair: random picks, the build at wave 7):** every card 0.93 – 1.49 with / without — no must-pick, none useless. The most
winning: TWIN SLUG · OVERCLOCKED · GLASS CANNON · GRENADES · BARRIER. The most picked (DECENT): HEAVY ROUNDS · RAPID FIRE · GRENADES · ORBIT
DRONES · AUTO TURRET. The biggest fixes: TWIN SLUG 3.1 → 1.49 · the SHOTGUN 0.58 → 0.93 · the MINIGUN 0.66 → 1.12 · GRENADES 1.65 → 1.36.

## FOUND ON THE WAY (all fixed in this pass)
- **The state went SLOW**: the deck's arrays took the state object to 153 keys — V8 makes an object literal past ~126 keys a dictionary;
  the whole tick ran twice as slow (the rollback bench 0.26 → 0.57 ms). → two groups (`S.d` · `S.p`), 105 keys, a test holds ≤ 110.
- **The heaviest build's rollback** (every gadget at level 3 on four troopers) 4.65 ms at 4× CPU → 3.68 ms: one sight test for the
  nearest, the black hole's pull every other tick, SHOCKWAVE's reach without sight, the split beam a plain hit.
- **Late frames with every gadget** (20 vs 7 of ~350 at 4×): big see-through discs in the software raster → the blasts drawn as rings (8 vs 7).
- **Two stuck runs** (call 5) · **the bots never walked in** when nothing was in reach (P4's line for it could never run).

## THE RUNS (the Beelink, this pass's own emulators + `serve.mjs --emu`)
- Unit: `node --test tests/*.test.mjs` — **3,255 / 3,255** (LIGHTS OUT's own 107: the engine 27 · THE DECK 14 · the 2,000-seed replay +
  rollback sweeps ON THE NEW RULES with cards — the bots take them).
- The lab E2E `lightsout-lab.mjs`, every section — **158 / 158** (run · desync · drop · wake · away · refresh · delay · phone · feel ·
  rollback · bench · p4 · **p5** · **p5bench**): the card sheet at 390 · 402 · 430 · 1440, WAITING FOR BLUE, YOUR BUILD, the gadgets drawn;
  **59.9 fps with every gadget at level 3 on four troopers at 64 aliens (4× CPU), late frames 0 of 362 (no card: 4 of 356)**; the deepest
  rollback 1.67 ms, with the heaviest build 3.62 ms. Shots: `Downloads\NEON\lightsout\p5\`.
- `lightsout-cross.mjs` — **7 / 7**: Node = Chromium = WebKit on 400 seeds of the new rules + the recorded logs + 60 rollback seeds.
- The `/api` tests — **85 / 85** (LIGHTS OUT — THE SERVER REPLAY on the new engine) · the rules tests — **121 / 121** (untouched) · the smoke
  test — **31 / 31**. No harbor group is touched. Every server this pass started (the emulators, `serve.mjs --emu`) is stopped at its end.

## THE CLOUD
The final push (the ci tag): the tests workflow — its result is on the commit on GitHub.
