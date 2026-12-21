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
