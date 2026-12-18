# SIDEWAYS — THE DAILY'S MUSIC FIX + THE CARDS + THE BACKFIRES + WHAT'S NEW (Dec 18 2026) — the pass log

The owner's brief: `docs/games/plan.md` "SIDEWAYS — THE DAILY'S MUSIC FIX + THE CARDS + THE BACKFIRES + WHAT'S NEW (Dec 18)". The rules + the
look: `docs/sideways.md` "THE DAILY'S MUSIC" · "THE CARDS" · "THE BACKFIRES" · "WHAT'S NEW"; the cards beside FREEFALL's: `docs/vault.md`.

## THE START
- `gh run list`: the last tagged runs GREEN (tests 50364999956 — BREACH P2) — no red carried.
- THE ADD-ON INBOX: no entry addressed to this pass or SIDEWAYS's next pass.
- THE LAB FEEDS EVERY PASS: `scripts/lab-export.mjs` — 242 marks, no FIX open (the export committed with STEP 0).
- THE LOCAL SERVERS: this pass's own emulators + a DAILY_TEST server (:5181); Ben's preview server on :5190 left as it was.

## STEP 0
The owner's decisions in `docs/games/plan.md` (551c4372).

## THE CODE BUDGET — THE TRIM FIRST
- SIDEWAYS's preload graph **966.6 → 950.8 KB** of its 970 line (no raise): tuning.js's long LEGENDS (what every field of THE STAGES · TRAFFIC ·
  HOT STREAK · JUMPS · THE COP CHASE + THE LATE GAME + THE SHAKE · GOLD GEMS · SMART TRAFFIC means) MOVED VERBATIM to docs/sideways.md "THE NUMBERS'
  LEGENDS (moved from tuning.js)" — one pointer line left at each place; one orphan comment (CHASE.kinds' — no code under it) moved with them.
  Comments only: no number, no rule, no code changed.

## GROUP 0 — ONE SONG IN THE SIDEWAYS DAILY
- **The cause (confirmed):** `js/config.js` DAILIES row `sideways` had no `ownMusic`, so `app.js#musicFor` kept the console's mood deck playing
  during the daily's run (`'mood:evening'` by night) while the stage (`music: 'console'`) started the game's own driving song (DRIVE) — THE DROP's
  row has `ownMusic: true`, which is why only SIDEWAYS did it.
- **The fix:** `ownMusic: true` on the SIDEWAYS row. The end card lives inside the run's view (as THE DROP's), so the game's song plays on under
  it at END_LEVEL alone; DAILIES → the daily screen → the city's station back ONCE.
- **The proof:** `tests/integration/e2e-sideways-daily-music.mjs` (NEW — the site's music ON): the city one voice → the how-to (the game's song
  decoded there — never during a drive) → the try ONE voice (the game's, its run level) → the end card ONE (END_LEVEL) → DAILIES → the city's
  station back, ONE voice; every count SAMPLED every 100 ms over 2–4 s (a second song for one sample fails it). **Without the fix it fails as the
  owner heard it** (`m:c2-evening11` + `night-drive`: 2 voices through the try and the end card); with it ALL OK (twice). A unit guard:
  `tests/sideways-music.test.mjs` "THE DAILY'S MUSIC".
- **Found on the way, named:** the game's song is decoded only at a quiet moment (drive-music.js — never while the car drives), so a try started
  the instant the stage loads drives silent until its end card (the next try has the song). Unchanged — the game's own rule since P5B; the
  test reads the how-to as that quiet moment, as a player does. The test's own first flake (a 0 for one sample at boot) was the boot's
  crossfade (the console's mood song out, the synced station in — both under the probe's threshold for a moment): it now measures from the
  SETTLED city (the station at full level).

## GROUP 1 — THE CARDS
- **The feats** (`js/games/sideways/feats.js` — PURE, no import): 8+ gems → `goldrush` · 2+ cops WRECKED → `shakedown` · road stage 20 (shown 21 —
  THE TUNNEL CITY) → `endofline`; a run judged on a rule set under v13 earns none. The judge's answer (`proof.js#judgeNode`) now carries the engine's
  own `gems` + `wrecks` (outside the hash — the replay unchanged). Every judged run: SOLO (`api/_lib/sideways.js#serverRow` → `ft`) · A MATCH
  (`withFeats(matchRow(v), v)` — each player's OWN node) · A DAILY TRY (`daily.js#judgeTry` → `ft` → `match-report.js#dailyRun` → `creditRun`).
  `match-report.js#sidewaysExtra` raises the flags; a HELD row keeps them in `ff` for the RELEASE; an `old` row earns none.
- **The catalog:** three cards + three achievements (`api/_lib/catalog.js`), `api/report.js#SWITCHED.sideways.cards` (the would-line by FEAT), SHIPPED +
  SHIPPED_TIERS (LIVE, never a lab row), the strip materials `sw-*`, `vault/hero.js` + `vault/layout.js` read `js/fx/sw-specs.js`.
- **The art** (`scripts/build-sideways-cards.mjs` — FREEFALL's builder's shape; masters read from `<NS_ART_SRC>\sideways\cards\` then
  `Downloads\NEON\sideways-cards\`, never copied): three WebPs 60–84 KB. THE CROPS, three rounds (`Downloads\NEON\sideways-cards-pass\previews-1 … 3`,
  each strip drawn with a 12-letter name + the tier gem): r1 every car flush right at 0.86 — the rear wheels UNDER the tier gem's corner · r2 GOLD RUSH +
  END OF THE LINE pushed into the strip's top half: GOLD RUSH good (the car whole, its gold burst behind), END OF THE LINE lost its tunnel (the rings stand
  OVER the car) · r3 END OF THE LINE zoomed out (0.7) + set LEFT of flush (69 %) so the car ends at 0.87, its art's right edge faded into its ground
  (`fade: [9, 16]` — the CSS's second layer), SHAKEDOWN at 0.82 (the car + the cop end at 0.86, the wreck's fire under the gem). The heroes: 0.778 ·
  0.758 · 0.765 across; none over GEM_BOX.
- **The moment:** "NEW CARD · <name>" — ONE gold line a card on SIDEWAYS's end card + the achievement chime once, from the server's answer (`items`,
  named for their owner by `show`): the cartridge (`final.js` → `endscreen.js#showCards`) + the daily (its finish's `credit.items` — `withShow` now
  names a daily try's credit too).
- **The fixture** (`tests/fixtures/sideways-feats.json` — `scripts/sideways-feats-fixture.mjs`): the ACE bot drives the SAFE line (7 gems in 48 stages
  — it can not carry GOLD RUSH), so TWO runs on real solo seeds: the SHAKER (`shaker5`: 7 / 8 gems at events 601 / 639) + the ACE (`ace2`: 1 / 2 wrecks
  at 2399 / 2766, stage 19 / 20 at 1915 / 2018). Found by it: **the ace's run is HELD by THE SIGNATURE** (a script — `sg`) — its row keeps
  `ff: 'endofline'` for the RELEASE, as it must; the counted path is proven on the shaker's GOLD RUSH.

## GROUP 2 — THE BACKFIRES
- **The files** (`scripts/build-sideways-assets.py --only=audio` — every older file re-built BYTE-IDENTICAL): the five WAVs (48 kHz stereo, as
  delivered −19.0 · −18.9 · −18.5 · −9.2 · −18.8 dB loudest-100 ms) → the lead-in trimmed (6 ms kept before the bang), the tail cut 45 dB under the
  peak, +4 dB at 2.4 kHz on #1 + #4, all five matched to −10.5 (the old pops' level) under the soft limiter, mono 96 kbps MP3: 4–13 KB each (47 KB).
  Named: through the phone-speaker model #1 still reads −15.2 against −11 … −13.9 for the others (it is a low thump) — the "small" lift kept small.
- **The triggers** (`fx.js#BF` — fx's OWN dice, never the engine's): BIG GEAR = the GEAR UP into stage 12 · 15 · 18 → `bf` #5, #4 0.2 s later — IN PLACE
  OF that gear's BIG BANG (`gear.big`); a LONG drift's exit (`BURST.long`) → 1 in 3, never two within 4 s, #1 / #2 / #3 at random — it VOICES that
  release (its crackle's flames drawn, their sound hushed — `pop.hush`). **Named calls:** "#5 and #4 taking turns" read as the double pop's two
  pops (#5 then #4) · the long drift's pop replaces its crackle's SOUND (never two sounds for one release) · the GEAR UP's own flames + rings stay.
- **The flash** (`fx.js#tailFlash`): two additive sprites a tailpipe, 0.12 s — night a blue-white core in an orange edge, day a white-gold core,
  × 0.72 smaller.
- **The sound** (`sounds.js` bf1 … bf5 + MIX.bfGear 2.5 / 2.0 × `?gearvol=` · bfDrift 0.8 · bfRate ±6 %; `sfx.js`'s `bf` handler — zero garbage:
  `BF_IDS`). Credits: the site's Credits sheet (`js/ui/credits.js`) + the lab's panel — "Backfires — made with ElevenLabs sound effects (commercial
  licence)" (the repo's `assets/sideways/audio/CREDITS.md` too — a .md never ships).

## GROUP 3 — WHAT'S NEW
- `js/games/sideways/whatsnew.js` on THE KIT's sheet (`kit/whats-new.js` — a line part may now be an element: SIDEWAYS's icons): "NEW ON THE ROAD",
  the owner's four lines, each a tiny CSS icon (a gold gem · an amber blinker · a semi's amber flash · three cards — no pills), GOT IT / the scrim /
  a swipe close it. Once a device (`ns:wn:sideways` = `cards-dec18`, storage that fails = seen) on a SOLO stage's title — the cartridge asks
  (`screen.js` `whatsNew: !isMatch`); a match and the daily never do. `?whatsnew=1` on /sideways-play (`play-keys.js`). No hero, no animation.

## THE CODE BUDGET — AFTER
- SIDEWAYS's preload graph: **966.6 KB before the pass → 950.8 after the trim → 957.2 KB with the pass's code** (of 970 — no raise, nothing dropped:
  the flame and WHAT'S NEW both built). `feats.js` + `whatsnew.js` are off the graph (the server's + a lazy chunk); `sw-specs.js` is the vault's.

## THE REPLAY HASHES (v12 + v13 — before / after)
`Downloads`-free probe (the scratchpad): 120 bot runs (novice · first · decent × 20 seeds × v12 + v13) recorded on this pass's code, replayed on
this pass's engine AND on a worktree of the pass's base commit (6f839c84): **120 / 120 identical** (hash · corners · stage). The flash's dice and
the drift pop's 1-in-3 are fx's own (`fx.js#rnd`); the judge's new `gems` / `wrecks` are read off the result, never hashed.

## GROUP 4 — v14: BUSIER SMART TRAFFIC (the add-on, ADDONS Dec 18 4:05 pm — "build it IN THE RUNNING SIDEWAYS PASS, as its last group before the final tests")
- **Rule set v14** = v13's road + the SAME smart moves, warnings + fairness rules; only the chances: `tuning.js#SMART14` (lane 70 % + 3 a stage up
  to 100 · brake 100 %) — `TUNE.smart` 2 → `traffic.js#smartLay` takes SMART14 (1 → SMART: v13 replays exactly as before). ONE FRESH BOARD
  `sideways-v14` (`sideways-v13` RETIRED — rows hidden, never deleted; a v13 run paid, never ranked), a match v14 only, the daily on v14 from the
  deploy, the daily's points untouched. `sw:best14`.
- **The numbers** (`scripts/sideways-smart-sim.mjs` — the great bot, the moves its OWN car started, per minute): stage 4 → one move every ~109 s
  (v13) → **~26 s (v14)**; stage 15 → ~39 s → **~18.5 s**; the FAIRNESS CEILING (every chance 100 %) ~18.5 s / ~17 s. The owner's ~10 s late is not
  reachable with every fairness rule kept (OPEN FOR BEN). Lane changes still outnumber brakes (semis with room are fewer than single cars).
- **The proofs re-run:** THE FAIRNESS RULES + ON THE ROAD (`tests/sideways-v13.test.mjs`) for v13 AND v14; the cards' fixture re-recorded on v14
  (`shaker5` 7 / 8 gems · `ace0` 1 / 2 wrecks + stage 19 / 20); every test that named v13 / `sideways-v13` as the current set updated to v14.
- SIDEWAYS's graph with v14: **958.4 KB** of 970.

## THE LOOK — the refine rounds (shots: `Downloads\NEON\sideways-cards-pass\`)
- **The cards** (previews-1 … 3, then `tests/integration/sideways-cards.mjs` cards at 390 with W × 12 · MAXIMILIANOS · AMBER — the plate ends before
  every car): r1 the cars under the tier gem → r2 the top half (END OF THE LINE lost its tunnel) → r3 END OF THE LINE set left of flush + faded.
- **WHAT'S NEW** (shots-1 → shots-3, 390 · 402 · 430 · 1440, night + day): r1 the kit's flex line split each line into columns ("GOLD / GEMS" stacked
  apart from its words) → r2 the icon + ONE text block a line (`.sw-wn-t`): the words wrap as one beside the icon at 390, one line each at 430.
- **THE FLASH** (shots-1/2 `bf-*`): at BIG GEAR the tailpipe flash is the brightest thing at the car's tail at phone size, night + day — layered on
  the GEAR UP's own flames (the night core reads white-hot, its orange edge round it; by day smaller + warmer). Built (it is seen).
- **Found by the look run + fixed:** `fx.js#burst` returned nothing on its normal path — a long drift's pop hushed its crackle and never fired
  (0 drift pops in 4 runs); `return true` (+ a unit check) → 2 – 4 drift pops a run, never two within 4 s, only #1 – #3.

## THE TESTS (local, the Beelink — each its own log + timeout, one at a time)
- unit **3,913 / 3,913** · /api `server.test.mjs` **107 / 107** · smoke (GAMES=sideways) **34 / 34** · `e2e-sideways` (FAST) **34 / 34** ·
  `e2e-sideways-daily` **32** ALL OK · `e2e-sideways-daily-music` **21** ALL OK · `e2e-steer-touch` (WebKit, iPhone 13) **41 / 41** ·
  `sideways-cards.mjs` (bf + cards + the 60 fps gate) **76 / 76** and (wn + cards) **105 / 105** · harbor `ONLY=stripfit,cardfit` **19 / 19** ·
  the v13 + v14 fairness proofs 7 / 7.
- THE 60 FPS GATE (`sideways-cards.mjs` gate — the timing lock, a quiet machine): 1 s before BIG GEAR to 6 s after, the middle tier, DPR 3 —
  night + day 60.0 fps, the longest frame 17.0 – 17.9 ms, 0 frames over 20 ms, at 1× AND 4× CPU.
- Reds met + fixed at their cause (none carried): five older unit tests read the old source / counts (the achievements' 55 → 58, FREEFALL's
  tiers line, the lab's storage keys, the title frame line, the daily card's layout) — updated to the new code; the music E2E's own boot-crossfade
  sample (measured from the settled city); the look run's `burst()` bug (above); my test's own reading of the road stage + the gap (the run's clock).
- RE-PUBLISH: **NO** — `database.rules.json` untouched (the cards are awarded through /api).

## OPEN FOR BEN
1. **v14 — the late road's ~10 s:** with every fairness rule kept the ceiling is ~17 s (v14 sits at ~18.5 s from stage 15, ~26 s from stage 4).
   Closer = loosening a rule (e.g. two moved rows in a row, or a lane change that narrows the free way more) — your call.
2. **v14 — brakes vs lane changes:** brakes are at 100 % wherever a semi has room; lane changes still outnumber them (fewer semis). More brakes
   than lane changes = fewer lane changes (a quieter road).
3. **BACKFIRES by ear:** #1 reads ~4 dB under the others through a phone speaker even with the small mid lift — lift it more? · "#5 and #4 taking
   turns" built as the double pop's two pops (#5 then #4) · a long drift's pop REPLACES that release's old crackle SOUND (its flames stay) · BIG
   GEAR's pop replaces that gear's BIG BANG.
4. **THE DAILY's first try may drive silent** until the game's song is decoded (P5B's rule: never decoded while the car drives) — it plays from
   the end card on; the city's music no longer covers it.
5. **SIDEWAYS's daily curve on v14** left as it is (the dailies chat's file).

## THE CLOUD
- **Run 1 (50403804091, at 8d47d05e) — RED:** unit shard 1/5, `tests/sideways-cards.test.mjs` would not load — `ERR_MODULE_NOT_FOUND: firebase-admin`
  from `api/_lib/fb.js`: the test imported `api/report.js` (for SWITCHED + wouldAward), which reaches fb.js — THE UNIT JOB INSTALLS NOTHING. Green
  locally only because this machine has firebase-admin installed. **Fix at its cause:** the test reads `api/report.js`'s SWITCHED line off its
  source (FREEFALL's tests' way) and never imports it; proven by running the test with firebase-admin hidden (9 / 9). The /api job of run 1 was
  cancelled by the red; run 2 covers it. Two tagged pushes = two deployments this pass (named).
- **Run 2 (50407601862, at 959f1d99) — GREEN:** all five unit shards + rules + /api + smoke. LIVE at 959f1d99.
- THE SERVERS: this pass's emulators + :5181 (DAILY_TEST) + :5173 stopped by PID; Ben's :5190 preview server left running.
