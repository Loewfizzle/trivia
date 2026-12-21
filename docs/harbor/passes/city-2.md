# CITY PASS 2 — ONE RULE FOR EVERY DAILY PAIR + THE ROOF BOARD REDONE + THE WEEKLY CHAMPION ON IT (Dec 20–21 2026)

The brief: the owner via the city chat (Dec 20). The inbox entries built: "Dec 20 5:36 pm — ONE RULE FOR EVERY PAIR + MONDAY'S NOTICE" (GROUP 0) ·
"Dec 17 4:34 pm + 4:47 pm — THE CHAMPION ON THE SPEAKEASY BILLBOARD" (their behaviour) · "Dec 19 9:30 am — THE ROOF BOARD REDONE" (its behaviour) ·
"Dec 20 11:47 am — THE ROOF BOARD + THE CHAMPION: THE APPROVED LOOKS" (the looks) · "Dec 17 5:55 pm" part (2) (the poster loader — gone with the
posters). Left OPEN for the next city pass: THE STATS SHEET (Dec 20 11:12 am + 11:15 am).

## GROUP 0 — ONE RULE FOR EVERY PAIR (deployed before Mon Dec 21 4 am NY)
- `js/core/alt-pairs.js`: `PAIRS_SWITCH = BREACH_SWITCH` (Mon Dec 21 2026 — ONE value; it was Mon Dec 28). Firsts unchanged: Mon = BREACH · GLOW
  WORDS · SIDEWAYS; Tue = HIGH RISE · COAST CLEAR · THE DROP. `tests/alt-pairs.test.mjs`: THE REAL SWITCH from the rows (Sun Dec 20 played COAST
  CLEAR + THE DROP + HIGH RISE — no back-to-back; the wrong firsts are caught) + the Dec 19 → Dec 29 table + all six games on the pair's 3 / 2 from
  the week of Dec 21.
- `js/daily/week-text.js`: every pair's line = "X and Y take turns — one of them each day, every other day: … best 3 days (2 to be ranked)" — no
  weekday list anywhere (the only place that listed them; the ticket, SCORES, the share card and the labs name no weekdays).
- Monday's notice (`js/ui/notice.js`, id `breach-live-1` kept): the BREACH line — "It takes turns with HIGH RISE, and from today every paired daily
  takes turns, every other day." The four other sections as they were.
- The owner's call noted: docs/games/plan.md "THE DAILIES — ONE RULE FOR EVERY PAIR" + docs/progression.md "ONE RULE FOR EVERY PAIR".
- DEPLOYED: commit fd5a30b0 (the deploy tag) pushed Sun Dec 20 ~6:15 pm NY; deploy-watch green (run 50693421525); the live site served
  `PAIRS_SWITCH = BREACH_SWITCH` by ~6:25 pm NY — about 9.5 h before Mon Dec 21 4 am NY. Local before the push: unit 4,026 / 4,026 (after the
  hashes) · notice 4 / 4 · the daily /api tests 186 / 186 · smoke 42 / 42. One red found + fixed on the way: `daily-glow.test.mjs`'s weekday case
  asked Tue Dec 22 for GLOW WORDS — the old weekday answer; since the switch moved Dec 22 is COAST CLEAR's day, so the case asks Thu Dec 17 (a
  weekday GLOW WORDS day before the switch); `tests/alt-pairs.test.mjs` owns every day after it.

## GROUP 1 — THE ROOF BOARD (behaviour)
- `core/harbor-trivision.js` rewritten: `boardGames` = the newest `BOARD_N` (5) GAMES rows with `playable` + a `live` day, newest first (judged on
  the streak day — `faceKey`, CITY D's lesson); `triFaces` = those + the champion's face (`champ-<style>`) in the champion's week (`champOn` — the
  week after the one won; the record from `today`'s `champ` via `setBoardChamp`); `champStyle` = one style per appearance on the city clock;
  `newestFace` / `faceDates` over the rows' `live` days (the board still opens on the newest — the champion never); `sameFace` keeps the face on
  show when the champion's style id moves on. The clock, the turn, the ripple: unchanged.
- ONE lazy faces module (`screens/harbor/board-faces.js`) for every face — `warmFaces` (the five game fonts) holds the reveal for the opening face;
  `champFor` / `feedChamp` load the champion's fonts, then hand the record to the core (the face joins only once it can be drawn); the scene
  subscribes to `today` (the dock's own call) and unsubscribes on teardown; a failure retries on the backoff, counted quietly
  (`trivision-retry`) until its 4th try (the Dec 17 5:55 pm entry part (2)'s rule — its loader is gone with the posters; the retry asks a new address).
- signs.js: ONE painter (`setFacePainter`); a face's content is `selfLit` + `led` — no sun wash, no weathering, no dusk dark, never the lamps' pools
  (THE LED BILLBOARD EXCEPTION, the same by day + night). The board rebuilds once when the painter / the champion's record arrive.
- RETIRED (they leave HEAD): `core/harbor-holdem.js`, `screens/harbor/{holdem-art,holdem-glyphs,jaywalk-art,jaywalk-glyphs,highrise-art,
  freefall-art,drop-art}.js`, `assets/city/{jaywalk/billboard,jaywalk/open-now,highrise/billboard,freefall/billboard}.webp`, the builders
  `scripts/build-{holdem-art,jaywalk-billboard,freefall-billboard}.mjs` + `build-jaywalk-opennow.py` + `js/games/freefall/billboard.js` (only that
  builder read it); `build-highrise-billboard.mjs` now writes its WebP to its own Downloads folder (HIGH RISE's lab poster page keeps its painter);
  the timetable rows `billboard.holdem` / `.jaywalk` / `.drop`; /admin's THE BILLBOARD card + `billboardState` / `billboardSet` /
  `billboardJaywalk` / `billboardDrop`; the feed's `base` + `drop` (an older page reads them as absent = no switch); remote.js's switches; the
  panel rows `billboard-holdem` / `-jaywalk` / `-drop` (→ `board-face` + `board-champ`, the look review's). The boot graph lost the HOLD'EM
  poster's painter + glyphs (THE BOOT PRELOAD rebuilt: 305 modules). THE GOLDEN TABLE re-written for ONE intended change — THE BILLPOSTER stays home
  whenever the board turns, from the day two rows were live (November's `workers.day` only).
- Tests: `tests/trivision.test.mjs` rewritten (11): the newest 5 + every one has a face + the 6th-newest off + a new game pushes the oldest off;
  no COMING SOON / OPEN NOW anywhere; the champion's week / no champion / the week after; the five styles in turn on the clock; the name's fold;
  the fonts (self-hosted, subset, < 80 KB, their licences, no fallback family, no canvas before them); the clock; the scene's pieces; the panel.
  `tests/holdem.test.mjs`, `city-b-drop`, `city-d-drop`, `freefall-billboard` (+ the integration `freefall-billboard.mjs`, `highrise-billboard.mjs`)
  retired with what they tested; `city-part1-signs`, `freefall-city`, `highrise-s5`, `school-book`, `city-c-drop-live` re-pointed. Harbor
  `trivision` (THE NAME FILLS THE FACE on the live board at 390 / 402 / 430), `trionce` (the newest game from the reveal for 10 s), `trivision-rebuild`
  (the fonts in flight at a teardown) rewritten.

## GROUP 2 — THE LOOKS (the 11:47 am entry) + THE REFINE ROUNDS (on the LIVE board — `shots.mjs --scenes board-<face>-<night|day|snow> --crop bill`; `Downloads\NEON\city-pass-2\r0 … r4`, `desk\`)
- The styles exactly as listed (docs/harbor.md "THE TRI-VISION" names each face's font + colours). HIGH RISE: the neon-tube face (Monoton) was the
  owner's "only if it reads at real size" — at ~70 pt its hairline tubes don't → Righteous, the same two-tone.
- r0 (402 night): every game face read at once; the champion's styles 0 / 2 / 3 / 4 came out DARK — a board built before the champion's fonts
  landed was never rebuilt → the board rebuilds once when the faces' painter OR the champion's record arrives (`boardFxDone`).
- r1 (390 night): all five champion styles lit; CONGRATS bigger than a 12-letter name (a wide face, the name width-bound) → the NAME first,
  CONGRATS ≤ half its height, its letters spread across the face.
- r2 (390 night · 402 day · 430 snow): the one-line names (SIDEWAYS · JAYWALK · HOLD'EM) width-bound with empty height → stretched TALLER, never
  wider (≤ 1.35 ×); the champion's CONGRATS up to 62 % of the name; the day = the night (LED); snow falls in front, the faces unchanged.
- r3: the 12-letter champion name taller (≤ 1.65 ×); style 2's thin Michroma name thickened (its own colour stroked — the style kept); a full 390
  frame checked at real size (CONGRATS / CHAMPIONNAME read on the roof).
- r4 (the harbor `trivision` group's NAME FILLS THE FACE check caught it: FREEFALL 72 %, HIGH RISE 69 % of the width — the height bounds two stacked
  words) → stacked words stretched WIDER (≤ 1.3 ×) to ~90 %: 390 / 402 / 430 now SIDEWAYS 91 · FREEFALL 92–93 · HIGH RISE 89–90 · JAYWALK 90 ·
  HOLD'EM 90 %, nothing lit on any face's edge.
- 1440 × 900 once (THE DESKTOP CAMERA): the board reads at its desktop size.

## FINISH
- Local, nothing else busy: unit 4,006 / 4,006 · smoke 42 / 42 · harbor `trivision,trionce,trivision-rebuild,billboard` 14 / 15 → the fill fix →
  `trivision` 7 / 7 · `/api` server.test 106 / 106 · the daily /api tests 186 / 186 (Group 0) · notice 4 / 4 + no scroll at 390 × 844 (GOT IT's
  foot at 801 of 844; no scrolling element in the sheet).
- THE SPEED GATE (`title-perf.mjs --ab`, the commit before on :5174): night + day the SAME at every tier; the party scene (Oct 17, 11 pm — no game
  row live, the board on its day-game poster, no faces module) flagged SLOWER (work +15.9 / +22.0 / +3.2 ms at t2 / t1 / t0 against a noise of
  ±3.6 / ±7.7 / ±2.7 in that run). NOT re-run. Checked instead: the board neither rebuilds nor changes there (rev 1, OVERCLOCK's poster, both
  codes); the only new per-frame call (`triFaces`) costs 0.007 ms; and an A/A CONTROL (the old code against itself, the party scene) measured that
  scene's own spread at ±14.3 / ±20.8 / ±6.3 ms — the flag sits inside it. (A first run was spoiled by a browser tab left running the city — its
  B side INVALID, 0 windows; that tab closed + that run stopped by PID.) Named in the summary, not hidden.
- Reds on the way (every one fixed): the 14 unit reds the retirement caused (imports of the removed modules, THE BOOT PRELOAD + the bundle, the
  hashes, the panel registry's two new inputs, the golden table, school-book / highrise-s5 / city-c-drop-live pointing at the old loaders) ·
  `daily-glow.test.mjs`'s Dec 22 weekday case (Group 0) · the champion's dark faces (r0) · the stacked faces' fill (r4).
- RE-PUBLISH: NO (no rules change).

THE CLOUD on 2adf57eb (the pass's second + last run; Group 0's deploy tag ran no checks): tests GREEN (50699846392) · harbor GREEN (50699846344) · deploy-watch GREEN (50699846339) — LIVE. Servers: this pass's emulators + serve.mjs --emu (:5173) + the commit before (:5174, its scratch worktree removed) stopped by PID; the owner's :5190 untouched.
