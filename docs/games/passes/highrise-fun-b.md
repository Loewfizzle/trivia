# HIGH RISE — FUN PASS B: THREE STARS — BUILT, THEN CANCELLED + REMOVED (Dec 17 2026 — built on the Beelink)

**THREE STARS IS CANCELLED (Ben, Dec 17, mid-pass): he saw the ticket with the three star lines — "the ticket looked cluttered; not to be
rebuilt."** Everything stars was taken out in this pass's last group; **every file is back to FUN PASS A's 3933fd80** (the HIGH RISE ticket, the
end card, SCORES, the share cards, HOW TO PLAY, the server, the tests) — `git diff 3933fd80` on the final push = `docs/games/plan.md` (the
decisions + the cancel line) and this log, nothing else. **RE-PUBLISH: NO** (no rules change at any point).

Commits: 13f60e04 (STEP 0 — the owner's decisions) · a7183eba (GROUPS 1–3, the build) · 9c659a18 (the browser half) · 668e50b2 (THE FRESH-EYES
REVIEW's fixes) · the final push (THE REMOVAL + this log, tagged `[ci]`). Nothing of the build is live: no deploy happened between them (Vercel
deploys only a tagged push — none of the four carried a tag).

## GROUP 0 — the start
- **The inbox:** nothing addressed to HIGH RISE open (FREEFALL's WAKE entry: HIGH RISE's half done Dec 17; JAYWALK's half stays JAYWALK's). Re-read
  after each commit + before the final tests: nothing new — Ben's cancel came in chat.
- **The cloud:** `gh run list` — green on top (FUN PASS A's 3933fd80: tests + deploy-watch). No red carried.
- **THE LAB FEEDS EVERY PASS:** `scripts/lab-export.mjs` against the live site — 242 marks, no FIX open (the timestamp line not committed).
- No real bug outside the stars was found or fixed: the one bug the build hit (its first draft wrote the stars as `st`, which is the HIGH RISE
  run record's START stamp) was inside the stars code itself and left with it.

## WHAT WAS BUILT (a7183eba · 9c659a18 · 668e50b2 — all REMOVED)
- `js/games/highrise/stars.js` — eight checks over the engine's events, 18 goals in three tiers, the day's three by its own hash (the twist's own
  goal always one of them), from STARS_DAY d20261221; the server's replay worked them out (`judgeHeld({ day })` → the record's `sr`).
- The server: `goals(day)` on `today` + the finish, the stars beside the score as the run's `extra` (`dly/highrise/{day}/e/{pid}`), none while THE
  HOLD kept a run (its RELEASE worked them out), the end sheet + SHARE TODAY's inputs, the emulators' `HR_STARS` switch.
- The look: three goal lines on the ticket (their own full-width row), the end card's stars landing with a spark + the shared `node` tone, a gold
  star per star after the floors on SCORES, ★★☆ drawn on SHARE TODAY / THE BIG FIVE / the poster's tag, HOW TO PLAY's line.
- THE SIMS (for the record — `scripts/highrise-stars-sim.mjs`, removed): a model fitted to the 85 real counted endless runs of the Dec 17 backup
  (85 % σ 26 ms · 15 % bad runs σ 50 — floors 42 · 81 · 110 · 135 · 159 vs the real 33 · 78 · 115 · 138 · 161) put every goal in its band on every
  twist (EASY 79–87 % · MEDIUM 37–51 % · HARD 8–18 %); the real runs agreed (the clouds 80 % · floor 120 40 % · deep space 6 %).
- Tests that ran green on it before the cancel: `highrise-stars.test.mjs` 7 · `daily-highrise.test.mjs` 22 (+3 stars) · `e2e-highrise-daily` 53 on a
  GOLD and a WIDE LOAD star day · a fresh-eyes review (no fake star, no held-run leak, no number moved; its display finds fixed in 668e50b2).

## THE REMOVAL (the last group — the add-on from Ben)
Every file the build touched restored to 3933fd80 (`git checkout 3933fd80 -- …`): `api/_lib/highrise-daily.js`, `api/daily.js`, `css/daily.css`,
`js/daily/share-today.js`, `js/games/highrise/{daily-run,daily-share,held,meta}.js`, `js/games/metas.js`, `js/screens/daily.js`, `js/ui/help.js`, the
five tests it changed (`highrise-daily-b`, `highrise-fun-a`, `highrise-golive`, `highrise-play`, `integration/daily-highrise`), `integration/daily-preview.html`
(its `&hrst` / `&hrg` flags), `integration/e2e-highrise-daily.mjs`, `docs/highrise.md`, `ROADMAP.md`, `CLAUDE.md`, `file-hashes.json` (rebuilt — equal
to 3933fd80's); deleted: `js/games/highrise/stars.js`, `scripts/highrise-stars-sim.mjs`, `tests/highrise-stars.test.mjs`. Kept:
`docs/games/plan.md`'s FUN PASS B section with the line "THREE STARS cancelled by Ben (Dec 17) — the ticket looked cluttered; not to be rebuilt."

## THE FINAL TESTS (on the restored code — all green, locally on the Beelink; the cloud's `[ci]` run on the push)
**unit 3,864 / 3,864** (FUN PASS A's own count) · **rules 136** · **/api 107** · **daily-highrise 19** · **smoke 38** · **e2e-highrise 121** (`--fast`) ·
**e2e-highrise-match 44** (`--fast`) · **e2e-highrise-daily 40** (plain) + **47** (HR_TWIST=gold — the twisted day) · **e2e-highrise-hold 51** (Chromium 1× /
4× / 6× + WebKit) · **e2e-highrise-daily-b 25** · **e2e-freefall-daily 72** · **e2e-daily 176** (6 TICKETS FIT at every phone size + the app's safe areas).
**THE LOOK CHECK:** the dailies at 375 × 667, day + night, before + after a run, all six tickets (FREEFALL the 6th — the preview's `&ff=`): every
ticket 72 px, HIGH RISE's with its result + place line only — no goal lines (`Downloads\NEON\highrise-fun-b\removal\six-*`).
**Reds on the way, none carried:** while the stars were in, `e2e-daily`'s 6 TICKETS FIT went red inside the home-screen app's safe areas (the goal
lines scrolled the six-ticket screen by 7–29 px) — fixed then, and gone with the removal (176 / 176 on the restored code). A runner of mine started
its first server from the wrong folder (three suites never reached it) — re-run, green.
**THE SERVERS:** every server this pass started was stopped at the end (the emulators, serve.mjs on :5173 / :5175 / :5176 / :5177 / :5178 / :5179 /
:5195 / :5196); Ben's :5190 preview left running.

## OPEN FOR BEN
1. **RE-PUBLISH: NO** (no rules change; THE SECURITY PASS's file — `Downloads\NEON\database.rules.dec17-hrbound.json` — still owed if not published).
2. Nothing of THREE STARS shipped (no tagged push carried it); the HIGH RISE daily is exactly FUN PASS A's — its twists start Mon Dec 21 as planned.
