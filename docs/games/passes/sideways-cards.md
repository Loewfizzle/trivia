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
