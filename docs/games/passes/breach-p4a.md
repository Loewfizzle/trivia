# BREACH — P4a: THE SERVER + THE RULES (Dec 20 2026)

The pass log. The standing rules: docs/breach.md ("THE DAILY" · "THE SECRET FILES" · "THE CARD" · "THE ALTERNATING PAIRS") + docs/progression.md
("THE ALTERNATING PAIRS + BREACH THE DAILY"); the owner's decisions: docs/games/plan.md "BREACH — P4a". P4a built the server and the rules;
**P4b** builds the client and goes live (below: WHAT P4b INHERITS). RE-PUBLISH: NO — no database rule changed (every new node is server-only
under the rules' default deny).

## OPEN FOR BEN
1. **SET THE KEY IN VERCEL** (the one owner step — until then a crack shows its numbers but no file; nothing breaks): Vercel → the project →
   Settings → Environment Variables (https://vercel.com/dashboard → neonspeakeasy → Settings → Environment Variables) → Add: name
   `BREACH_FILES_KEY`, value = the one line in `C:\Users\benja\Downloads\NEON\breach-files-key.txt`, environment **Production** (+ Preview if
   you want it there), Save → then Redeploy the latest deployment (env vars apply to new deployments). Keep that file private; never paste it
   into a chat.
2. **THE PHOTOS ARE ALREADY PUBLIC** (the reviewer, confirmed by hash): since P3 (Dec 18) the six photos were `assets/breach/file-1…6.webp` —
   they are in the public repo's HISTORY and were served by every deploy since (the live site served them until this pass's deploy; older
   deployment URLs still do). This pass removed them from the repo + the site and sealed the SAME six (no coordinate ever leaked — only the
   all-zero stand-in was ever written). Your call: (a) **six NEW photos** (the clean fix — clones, forks and GitHub's caches already hold the
   old ones; re-run `scripts/build-breach-files.py` + `.mjs`), or (b) keep these and rewrite the history (filter-repo + force push + GitHub
   support's cache purge) + delete the Vercel deployments from Dec 18 on, or (c) accept it (the photos alone, with no coordinates and no names).
3. **HOW CHEAT-PROOF THE FILE IS** (the reviewer): the day's code is the same for everyone and reaches the phone at START (your decisions); a
   script can play a perfect run at a human pace and earn the file + the card. The guards built: the server's replay, a 40 ms floor between taps,
   THE HOLD under 170 ms a tap (held runs get no file and no card until your RELEASE). Stronger options, your call (low urgency — no Simon game is
   cheat-proof, the design document says so): the code handed out one layer at a time by the server (a round trip in each 2.2 s breath — it stops
   reading ahead, not a bot watching the screen) · a code per player (stops one player passing the day's code on).

## STEP 0 — the owner's decisions → docs/games/plan.md "BREACH — P4a THE SERVER + THE RULES" (7629ab39)

## GROUP 0 — THE EYE'S PUPIL (8a5e88e3)
The white orb over the pupil was the eye's OWN amber lamp mirrored in its glossy coat (the lamp was linked to the eyeball as well as the wall);
the slit was also only dark in its top half (a soft 0.86 → 1 ramp the lens glow filled). The five eye frames re-rendered in the rig (same camera
+ seed; every other frame byte-identical — the pack is deterministic): `EYE_LOOK` −0.36 → −0.16 (the iris centred in the lid opening: looking
straight at the player — the eye stands 0.3 deeper than the lids, +0.075 for the camera) · `EYE_PUPIL` 0.14 × 0.52, a 5 % edge ramp · `EYE_COLLAR`
0.22 (the iris dimmer right round the slit — the glow sits ROUND it) · the amber lamp lights the WALL only · the eyeball's own surface near-black
(without the amber lamp the green tube lamp tinted it). Measured at 3×: the slit 7.7 pt at 390 pt full screen, 6.3 pt in Safari with its bars (the
owner's 6–8). Shots (Safari bars + full screen at 390 / 402 / 430, the surge at 13, shut → open): `Downloads\NEON\breach-p4a\eye\`. The eye box
shrank 438 → 408 master px (less light changes under the lids now) — frames.js regenerated.

## GROUP 1 — THE ALTERNATING PAIRS (8a4f6cc6)
`js/core/alt-pairs.js` (pure; imports only `week.js` — the lab's countdown can use it) + `core/daily.js#playsOn / oldGamesOn / switchProblems /
awaitsSwitch` + `api/_lib/dailies.js` (liveFor, livePairs, scheduleDaily's `pair_unset`) + `weekly.js#weekRule` (the pair's 3 / 2 from its switch
week). The test (`tests/alt-pairs.test.mjs`, 7) caught a real bug while it was being written: the alternation must REPLACE the old weekdays, not
AND with them (the dailies chat's pairs would have had days with neither game). For the dailies chat: Sun Dec 27 plays COAST CLEAR + THE DROP, so
their Dec 28 pairs must start with GLOW WORDS + SIDEWAYS (the other order fails the test).

## GROUPS 2 + 3 — BREACH AS A JUDGED DAILY + THE SECRET FILES + THE CARD (a00f7f76 — one commit: the cartridge imports the files module)
- `js/games/breach/daily.js` (pure) + `api/_lib/breach-daily.js` (the cartridge) — docs/breach.md "THE DAILY". The record holds the run's whole log;
  the CHECKPOINT move keeps a log only when it extends the stored one; START records a dead page's leave (THE FREE RETURN through START).
- THE CHECKPOINTS (a named call — stability first): the record is judged ONCE, at the end, from the whole log; but the phone also sends it at the
  run's start, at each cleared layer and at a leave, so a dead phone loses at most the round it was in (the free return) — never the whole run,
  and never an undo (what the server holds is never taken back).
- Named calls: the row's hook "One life. Crack the code." (P4b may reword it) · the ticket ink = HIGH RISE's blue (the pair rule — the Dec 20 1:05
  am inbox entry agrees) · THE HOLD = an average under 170 ms a tap over 30+ taps · the min gap 40 ms between good taps · an abandoned run = 2 h
  with no word · the card's tier legendary, its look colours (amber foil, the terminal's green) + line "Fifteen layers deep. It looked back."
- THE SECRET FILES: `api/_data/breach/f1…f6.bin` (AES-256-GCM, the key in `BREACH_FILES_KEY`), shipped with /api/daily (`includeFiles: api/_data/**`
  — the plainest glob; THE PASSWORD's test now checks what the glob COVERS); `bseen/` DURABLE in the backup; the lab's stand-in
  (`assets/breach/standin.webp`, 5 KB); the per-game budget's `filesKb` 1100 → 10 (lowered: the photos left the site).
- The tests that name every daily / achievement gained BREACH (the list tests, the golden's identity rows, the achievements' count 58 → 59, the
  points file's guard hash — its note names the dailies chat's permission).

## THE FRESH-EYES REVIEW (security first) — what it found + what was done
- (1) the photos already public in history + the live deploy → OPEN FOR BEN 2 · (2) a script can crack the same-for-everyone code → OPEN FOR BEN 3.
- (3) **FIXED**: THE HOLD could be dodged by never finishing (the settle scored a superhuman partial run unheld) — the mark now rides EVERY stored log.
- (4) **FIXED**: a wrong / rotated key used up a pick the player never saw — the hand-out records a pick only when all six open with the key.
- (5) left for P4b: `ended` is TODAY's only (the dailies chat's rule) — a crack finished just past 4 am, or a held crack released on a later day,
  can't fetch its file through it; P4b decides (a `day` on `ended` for BREACH, or the file handed with the finish / the release).
- (6) **FIXED**: a free return more than 30 minutes after the start stranded the run — the time bound is now the day (the server's clock bounds it).
- (7) already guarded: setting the switch without BREACH's liveFrom would leave days with neither game — `tests/alt-pairs.test.mjs` fails then.

## WHAT P4b INHERITS
- **The cartridge** (`js/games/breach/index.js`, the DAILIES' client plug-in): START → `run = { seed, ev, n, done, end? }`; replay `ev` to resume;
  times = ms since `startedAt` on the server's clock; CHECKPOINT `{ add: the whole log, fin? }` at the start, each cleared layer (in the breath),
  a leave (keepalive) and the end; on 409 out_of_step → START again (resync); FINISH → the score. Only log what the engine judges (a tap after the
  run is over is refused).
- **THE LOCKED SCREEN + THE TICKET** (the inbox's Dec 18 9:20 pm entry): `ended` → `{ layer, points, end, granted, at, file? }` — `file = { n, of,
  coords, img (data URL) }` for a judged full crack: `files.js#setSource` → it; the buttons (`js/daily/end.js#endActions`); through THE SHEET STACK.
- **THE GO-LIVE**: set `js/core/alt-pairs.js#BREACH_SWITCH` AND BREACH's row's `liveFrom` to the same MONDAY; `playtest.js#PLAYTEST_OPEN` → false;
  the lab's countdown (`days.js`) → `nextAltDay`; ☰ CREDITS gains `credits.js`'s lines; the week help (`week-text.js#pairRules`) names the new pair.
- **THE CARD's art + listing** (card-artifact.png, IT SEES YOU) · **the ticket art** (THE EYE IN THE PYRAMID — the Dec 20 1:05 am entry) · **the
  intro clip** (the Dec 19 4:20 pm entry) · the share card (`share` inputs: layer, points, granted).
- The review's (5) above.

## THE TESTS (the final local run — filled in below)
On the Beelink, its own fresh emulators + its own servers (5197 plain · 5198 `--emu`), nothing else running: unit **4,000 / 4,000** ·
`daily-breach` **9 / 9** (the emulators — the whole /api path) · the ten other daily suites (module 24 · glow 10 · sideways 10 · highrise 19 ·
places 6 · week 9 · release 13 · drop 16 · freefall 12 · jaywalk 9) · rules **136 / 136** · `/api` server **108 / 108** · the lab's E2E
**216 / 216** (60 fps PERF included) · /breach-test **33 / 33** · smoke **42 / 42** (THE PAGES LOAD — Chromium + WebKit, /breach-lab +
/breach-test). The eye's shots: the lab's `--only p3c` (6 / 6). The cloud: the tagged push's run (below).

THE CLOUD: GREEN — tests run 50592511393 (9 m 47 s) + deploy-watch 50592511419 on 3dc86471. The live site checked by static GETs only: /breach-lab + /breach-test 200, the new eye frames live (frames v8693026b4c), the stand-in served, `assets/breach/file-1.webp` now 404. Every server this pass started was stopped (the emulators, :5197, :5198 — the owner's :5190 left running).
