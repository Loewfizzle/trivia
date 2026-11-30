# PRISM WRAP — PRISM DROP's last pass · Nov 30 2026 · the Beelink · Opus 5.5 · one session

**RE-PUBLISH: nothing new from this pass.** The host-audit board-delete rule was already written (THE REPORT LOCK, Nov 22) and is in the rules as published
(tests/fixtures/rules-live.json). Still owed from before: `Downloads/NEON/database.rules.nov30-oc9.json` (Firebase console → Realtime Database → Rules → paste → Publish).
THE CARD LAB: not touched (no lab item's art in this pass).

## GROUP A — e2e-drop "ended by the bound"
- THE CHECK IS RIGHT; THE GAME HAD A REAL RACE. A phone back after a > 20 s hide with no pause left (1) re-reads `today` (the dock's visibilitychange) and (2) uploads the
  run's away tail (`aw` → ended `late` at the checkpoint + 15 s). `today` settles a run that can't come back: when it landed first, the run ended `abandoned` AT the
  checkpoint — 15 s short — and the phone played on ~24 s before it heard.
- How often: on the idle mini PC 0 of 8 (6 alone + 2 full suites, HEAD 503d6ee3); with the upload 300 ms late (a busy line) 100 % — on HEAD and on aa6cf96a (Nov 13), the
  commit the check was born in. So there is no first red commit to bisect to: red by luck since it was born; THIS WEEK's busy run showed it.
- The fix: `today` carries the run open on the asking phone (`open`), `api/daily.js#settleRun` leaves it to that phone; `drop/view.js` ends the run at once on `finished`.
  e2e-drop holds the upload 400 ms so `today` ALWAYS answers first (stricter, nothing loosened); daily-drop covers both phones. Also: the refresh section waits for
  its card (it read the card before the view had mounted — red once in 5).

## GROUP B — THE FRAME PACING
- The pin: `window.__prism.setTier` (the test hook) now HOLDS the tier + drops a cap probe in flight. Before: tier 1 read 3 / 2, 4–10 frames sampled.
- The report: every row a fresh recorded window through kit/frame-report.mjs. THE MATCH (8 phones on one machine: the median + the pin judged, drops reported — seven other
  games share its GPU) and THE SIX SKINS. The preview's `heavy` had no incoming rows after two clears (a 4-line clear cancels them): topped up now.
- Found + fixed: (1) CRAYON's crumbs — save · translate · rotate · drawImage · restore each, ~128 a frame → one setTransform (0.56 % → 0.03 % dropped at tier 3; same pixels:
  prism-skin-snap 44 / 44). (2) A phone PLAYING crayon made the scribble's noise in its first clear's frame (25–32 ms at 4×; the night phone's idle warm never ran for the
  skin it plays) → warmed in idle slices, again for a new cell size. (3) The ~100 ms stall a fresh Chromium has once a blend = its own D3D11 pipeline compile (traced): drawn away.
- The final run (median / p95 / worst ms · dropped of frames; 4× CPU, 3× pixels, GPU):

| skin | tier 3 | tier 2 | tier 1 | tier 0 |
| --- | --- | --- | --- | --- |
| crayon | 16.7 / 16.8 / 33.2 · 1 of 720 | 16.7 / 16.8 / 16.9 · 0 of 721 | 16.7 / 16.8 / 16.9 · 0 of 721 | 16.7 / 16.8 / 16.9 · 0 of 720 |
| watercolor | 16.7 / 16.8 / 16.9 · 0 of 721 | 16.7 / 16.8 / 17.2 · 0 of 721 | 16.7 / 16.8 / 17.4 · 0 of 721 | 16.7 / 16.8 / 16.9 · 0 of 721 |
| paper | 16.7 / 16.8 / 16.9 · 0 of 720 | 16.7 / 16.8 / 16.9 · 0 of 721 | 16.7 / 16.8 / 17.2 · 0 of 720 | 16.7 / 16.8 / 17 · 0 of 721 |
| neon | 16.7 / 16.8 / 16.9 · 0 of 721 | 16.7 / 16.8 / 16.9 · 0 of 721 | 16.7 / 16.8 / 17 · 0 of 721 | 16.7 / 16.8 / 16.9 · 0 of 721 |
| pixel | 16.7 / 16.8 / 33.3 · 1 of 720 | 16.7 / 16.8 / 17.2 · 0 of 721 | 16.7 / 16.8 / 16.9 · 0 of 720 | 16.7 / 16.8 / 17 · 0 of 720 |
| galaxy | 16.7 / 16.8 / 16.9 · 0 of 721 | 16.7 / 16.8 / 16.9 · 0 of 721 | 16.7 / 16.8 / 17 · 0 of 721 | 16.7 / 16.8 / 16.9 · 0 of 721 |

## GROUP C — THE HOST AUDIT (console-fix.md GROUP 2)
All three were built by THE BEFORE-LAUNCH PASS (fec12559, Nov 22): a rush row IS the player's own board (`prismVerify`) · a row past THE RUSH BOUND ranks with 0 · THE REPORT LOCK.
Re-proved on today's code (unit + server) + a rules case over count / play / end / final, whole / one player's / inside a bigger update. No code or rules change was needed.

## GROUP D — SOLO SCORE RUSH ON prism-rush
`boards.js` `both: true`; the block's YOU line back. /api: lands, once, never a win, raises only, capped at the player's own board, a forged one refused, no board = nothing, past
the solo XP cap +0 XP but its best counts, a solo BATTLE writes none.

## GROUP E — TIDY-UPS
1. SHARE built before the tap — kit/share-run.js, ui/final.js (`warmShare`), prism/share.js + index.js, overclock/share.js + index.js, contract.js (JAYWALK · HIGH RISE ·
   FREEFALL already warmed theirs). share-tap 15 / 15: the sheet 15–17 ms after the tap, its activation live; none / refused → YOUR CARD.
2. 8:00 · 250 LINES (drop.js, drop/meta.js, drop/share.js). 3. THE ROOM WINS' cap (drop-judge.js). 4. N8 (daily/share.js, drop/share.js, prism/share.js).

## DECISIONS (named, changeable)
- A room start that spends a player pause says YOUR ROOM STARTED A GAME · 1 PAUSE USED on its card; the "1 pause used" line goes at RESUME (it stayed for the whole session).
- A room start past the cap with none left: the banner says YOUR DAILY'S CLOCK IS STILL RUNNING (the existing words); its chunk still counts.
- The share card is drawn 1.5 s into the podium on an idle moment (the entrance first).
- The [harbor] tag, not the ci one: ui/final.js + the dock's `today` are shared console code.

## FOUND, NOT THIS PASS's
- OVERCLOCK's share card asks for "Barlow Condensed" — the page's face is named "OD Barlow", so its number prints in Chakra Petch (pre-existing; OVERCLOCK's next pass).
- e2e-playnow (both engines): "BACK TO THE CITY at once on the SURVIVAL podium: the room closed" (the solo room's node is still there 4 s later; both runs ARE credited) + "the
  PRISM DROP sign on screen" — the same two red on 503d6ee3 in a worktree (Chromium). The console's leave + the city's sign rotation.

## OPEN FOR BEN
None (no new call came up).

## PRISM — WHAT'S LEFT
Only the parked features: THE LEVEL-50 SKIN PAIR · PRISM vs THE HOUSE. (Accepted limit, unchanged: a fake BATTLE board that never goes out — a replay judge, L.)

## THE FINAL RUN (the mini PC, nothing else busy)
Unit 3,045 · rules 112 · /api server 82 (fresh emulators) + daily-drop 16 + daily-module 24 · e2e-drop 59 / 59 twice · e2e-daily 176 · e2e-prism FAST 66, full 93,
PERF_ONLY 75 · share-same 75 / 75 · share-tap 15 · smoke 27 · e2e-endboard 325 (its PRISM line moved: the YOU line) · harbor gameflows + sololook + afterparty + shell + dock 40 ·
e2e-playnow 39 / 41 in WebKit + Chromium (the two named above, red before this pass). THE INBOX: the three PRISM entries closed; nothing new for PRISM arrived.
Servers: my own emulators + serve.mjs (5173, 5174, 5195, 5196) stopped, the worktree removed; Ben's :5190 left running.
