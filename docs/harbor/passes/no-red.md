# THE NO-RED PASS + THE SMOKE GLOW (Dec 10 2026 — a CITY pass)

The owner's inbox, Dec 10: **10:55 am** "FIRST: MAKE SURE THE SMOKE FIX IS LIVE + a SMOKE GLOW" · **10:58 am** "A NEW STANDING RULE: NO RED IS
EVER CARRIED" ("Why are we allowing any red stuff? Fix the red."). The owner's decisions: docs/harbor/decisions.md "THE NO-RED PASS".

## STEP 0 — THE STANDING RULE
CLAUDE.md's one line **NO RED IS EVER CARRIED** (it absorbs Dec 2's "A RED /api CASE … IS FIXED FIRST"; THE UNIT JOB INSTALLS NOTHING + THE PAGES LOAD
shortened to one line — the three old lines verbatim in docs/testing.md "THE RULES FROM CLAUDE.md (moved Dec 10)"; CLAUDE.md 37,018 → 36,935 bytes,
`claude-md-coverage.mjs` 0 missing). The full text: docs/testing.md "NO RED IS EVER CARRIED" (+ the table of this pass's reds).
The lab: `scripts/lab-export.mjs https://www.neonspeakeasy.com` (a read) → 226 marks, **0 open FIX marks** (docs/vault-lab-marks.md); NO QUARTER,
THE REAPER (+ their full cards), THE SMOKE TUBE and now THE SMOKE GLOW wait unmarked.

## GROUP 0 — THE REDS (every red seen, cloud + local)
`gh run list` at the start: `harbor` on f9aeea6e RED (2 jobs) · `tests` on 78eaf29f RED (THE HELD WINNER's /api case — already fixed by THE SMOKE FIX,
green on f9aeea6e + aecb5aa7) · every other run green or skipped.

| red | where | the real cause | the fix | proof |
| --- | --- | --- | --- | --- |
| 9g OPENED MID-DRAIN: the scheduled TR-3B joined mid-way (null at 0 s) | cloud, harbor `street` job, group `freeze` | a FIXED 3.2-s sleep before the read; a page opened mid-run joins only once its pieces are in (legends.js#ready — NOTHING STARTS COLD, capped at 6 s from the warm-up's start); the cloud's 4×-throttled 2-core runner was still warming | wait for the run itself (the code's cap + slack), then judge WHERE it joined (s 5 – 30) | 5 local runs green (joined at 11.6 s on the Beelink — after the gate) |
| PART 10 A BUSY STORM's ROLLS ALL HEARD | cloud, harbor `wild` job, group `weather` | the strike KINDS were `Math.random` — that run drew 7 close of 9 (≈ 1 in 120): only 2 rolls before the 50-s wait ran out | `lightning.js#createLightning({ seed })` + `&zapseed=N` (scene.js): the kind rolls from their own seeded mulberry32 stream; the test seeds both storm pages (`&zapseed=1`: the busy storm far · ic · far · close …, the strike page close × 5) — the product stays unseeded | 5 local runs: far · ic · far every time |
| THE EVENING STATION · …IN STEP (132084 / 132081 ms) | cloud, harbor `wild` job, group `stations` | the stations play on the REAL server clock; the readings straddled a SONG BOUNDARY — the timeline on the next song, both phones still in c2-evening5's crossfade tail | `clearOfEnd` (audio.mjs): < 12 s left in the song → wait for the TIMELINE's song to change + every phone synced on it, then read (the late joiner too) | 10 local runs; the wait path PROVEN once by forcing it: it crossed two real boundaries and stayed in step (6 / 8 ms) |
| strip-match (live): card-dev-source 9.1 > 9 | LOCAL, the full 80-strip run | the live strip was shot after a FIXED 450-ms wall sleep — a busy page caught the code rain later in its motion (5.2 – 5.4 alone, 6 runs); the page clock alone still drifted with the art's load (2.3 / 2.6 / 6.6) | shot at a FIXED EFFECT TIME: 0.3 s of the slot's own run (`renderer.js#fxRunOf`, TESTS), every surface HELD (`fxCover`) while both are shot | 3 full runs 3.0 – 3.5 (the top row the same every run), 0 over at 402 · 330 · 430 + still |
| harbor `vault`: THE LAB 2.0 NEW (11) · GLOWS + TUBES (24 rows) | LOCAL, this pass's own new item | the exact counts were the catalog's before THE SMOKE GLOW | the counts moved to the catalog (11 NEW · 24 rows · 45 names · 15 looks) — the same exact checks | vault + progress 64/64 |
| unit: file-hashes · THE REST OF THE SET · C4d THE DOCS' LINKS | LOCAL, mid-pass | THE CARRY not yet run · "earned somewhere" didn't know an achievement's `also` · this log not yet written | THE CARRY · vault-2b.test.mjs reads `also` (a real way to earn) · this log | unit green |
| THE GHOST TAP: the DAILY tab itself acted (THE DAILIES opened) | cloud, harbor `audio` job, group `dock` (e11a891b — this pass's own push); LOCAL 4 of 10 | the DAILY tab is hidden until the app's own TODAY answer paints the dock (title-dock.js#setDailyNow — it lays the pill out for 3 or 4 tabs); the test forced it visible + measured it BEFORE that answer, the answer re-hid it, and the tap landed on THE BOARD's tab (traced: `pointerdown nd-tab-board` → THE BOARD opened) | `dataset.painted` on the tab when the answer lands; the test waits for it before forcing + measuring | dock 10 / 10 |
| THE DANCERS' ARMS NEVER JUMP: 2 jumps | cloud, harbor `street` job, group `motion` (e11a891b) | a REAL discontinuity found by the new pure proof (tests/dance-arms.test.mjs): at a song's end (the energy slow-down) wands.js#danceMoves returned `spin: P.spin * dk` — a turn is continuous only because a FULL turn equals none, so a scaled turn landed at 2π·dk and the move's rest SNAPPED the heading back by 2π·(1 − dk) in one frame (1.97 rad) — the whole rig, arms included | the spin is not faded (a turn underway always lands); the song's end still softens the arms, sway, dip + bounce. The check itself unchanged | dance-arms.test.mjs (every dancer, both kinds, the energy path: a finer step always shrinks the largest step); motion + people + streetparty + party green locally; the cloud's own ~20-fps run on the push decides |
| A CALL (the context 'interrupted'): the station on THE DIRECT PATH at its place — at 8.1 vs 4.42 | cloud, harbor `wild` job, group `stations` (ded51c4d — this pass's second push) | a REAL bug: the direct path's cue (party-music.js partyCue / stationCue) PRE-STARTED the next song at 0 in the current one's last 6 s — before its turn on the server clock (cueMusic can't delay a start); the call landed 3.7 s before a song's end, so this phone played the whole next song 3.7 s ahead of every other phone (THE RADIO: every phone the same moment) | ONE pure cue, `core/party-deck.js#cueOn`: the timeline's own song at its own place (a short in-step tail instead of an early start); the song that just ended here still moves on | tests/station-cue.test.mjs (every moment over 2,000 s · the cloud's 3.7-s case · prev); stations + partysync + music + party + dock + mediacut green locally |
| NO LIGHT FRAME: "a planted white layer is NOT CAUGHT" | cloud, harbor `city` job, group `load` (5e510d0f — this pass's third push) | the check's own CONTROL raced the clock: its white layer was removed 60 ms of WALL time after it went in; on a busy runner no frame was presented in that window, so the layer was never on screen to catch | the planted layer stays until two frames have been drawn with it (two requestAnimationFrame turns) + 60 ms — the detector unchanged | load 3 × locally (below) |
| … paused −1 ms after the cut — "media after the ramp: all paused", then "voice victory3 PLAYING" | cloud, harbor `audio` job, group `mediacut` (4e041215 — this pass's fourth push); LOCAL 1 of 6 | a REAL bug: the leave's cut paused every voice, but nothing kept a song from STARTING AGAIN while still left (a blur — before the page hides: iOS's app switch): music.js#apply checks hidden / hushed / resting, not the cut, and every play (the watchdog, a re-drive) goes through playEl | `engine.js#leftCut` + playEl holds every SONG element's play while the cut is on (silent activation blobs still play); the page back = the cut off + heal() → the song goes on | mediacut 8 × locally + the whole `audio` job + audio-leave.mjs (below) |
| THE DELAY: reopening INSIDE the countdown cancels it — "ran out +1" | cloud, harbor `city` job, group `panel` (d0a4e625 — this pass's fifth push) | the case set itself up through the ☰ menu (open + its settle animation + the ADMIN row + the sheet), which STILL outran the 5-s countdown on the cloud (CITY A already moved it 3 → 5 s; the product's delays are 0 / 3 / 5) — the countdown ran out before the reopen, so no cancel happened to judge | the reopen goes through the panel's own `open()` — the SAME code the ☰ row calls, where the cancel lives (remote-panel.js#open); the ☰ route is the group's other reopens; the check unchanged | panel 3 × locally (below) |

Noted, not a red: `stations`' "…FADED IN" is a check written as conditional (a joiner whose 1.2-s fade was over before its first sample logs
a line instead) — 1 of 10 runs took that branch (8/8 instead of 9/9). Left as written (the fade itself is the engine's; the branch is the
sampler's) — named here.

## GROUP 1 — WHAT'S LIVE
`gh api repos/Loewfizzle/trivia/deployments`: f9aeea6e (THE SMOKE FIX) has NO deployment and NO Vercel status at all — not even "Ignored Build Step";
it went live inside SIDEWAYS' hotfix push (aecb5aa7, 11:37 am — `GET /api/log` → `{"v":"aecb5aa"}`). The repo's gate is right: vercel.json's
`ignoreCommand` on f9aeea6e's message says BUILD. Of ~60 tagged pushes since Nov 25 only one other was lost the same way: da1e9a48 (FREEFALL F2,
Nov 26 — recovered by an empty commit tagged deploy). The push event was lost on Vercel's side — nothing in the repo can make Vercel receive it,
so THE DEPLOY WATCH makes a lost one impossible to miss: `.github/workflows/deploy-watch.yml` (docs/testing.md "THE DEPLOY WATCH") — 8 minutes for
the Vercel status / a Production deployment of the head commit; else the repo secret `VERCEL_DEPLOY_HOOK` (the owner's to make — OPEN FOR BEN) or
RED naming the commit. tests/workflows.test.mjs: its `if:` = the gate's three tags. **The live commit after this pass: see THE FINAL RUNS.**

## GROUP 2 — THE SMOKE GLOW
docs/vault.md + docs/progression.md "THE SMOKE GLOW". `glow-smoke` · SMOKE GLOW · epic · n 242 (NEW in /lab).
- **Earned with the tube:** UNBROKEN's row gains `also: ['glow-smoke']` + `streak: 30`; TWIN ITEMS in `core/achievements.js#awardAll` — a holder of
  the achievement or its item owns its twins (a new UNBROKEN pays both in one write; every tube holder from before at the next `me` read —
  carryOver's one transaction, counted once in `pcount/i`). The owner holds the tube → his glow lands at his next profile read.
- **The tile:** STREAK 30 · n% (item-source.js reads `also`); the panel "UNBROKEN — … It came with THE SMOKE TUBE."
- **The look** (four refine rounds, Downloads\NEON\no-red\glow\): round puffs (invisible behind a 3-letter name; read as bubbles; rose off BEN's gold
  card) → curling STRANDS (static SVG pictures with a dark rim, moved on the compositor), leaning right on a breeze, rising ≤ ~0.7 em; the haze strand
  behind; STILL = two strands rising off the letters' top (1.5× in CUSTOMIZE's grid). Chromium 390 · WebKit (`--wk`) · 1440; a 12-letter name.
- **Budget:** vault-bench, all 8 strips wearing it, 4× CPU: 59.7 fps · busy 3.89 ms (FIRE 60 · 3.43); harbor `vault` 8 LEGENDARIES 16.7 / 16.8 ms.

## THE FINAL RUNS (the Beelink, this pass's own fresh emulators + serve.mjs --emu — restarted fresh before the server suites)
- unit 3,523 / 3,523 · rules 123 / 123 · /api 92 / 92 (+ THE SMOKE GLOW) · daily-module 24 · password 11 · coastclear 17 · friends 11 · holdem-server 21 · smoke 36 / 36.
- harbor `freeze,weather,stations` 5 × 80 / 80 · `stations` 5 more (9 / 9 ×4, 8 / 8 ×1 — the conditional FADED IN branch) + the forced boundary proof 9 / 9 · `vault,progress` 64 / 64.
- strip-match live 3 × 0 over (402) + 330 · 430 + still 0 over · card-swap 0 over · vault-bench (8 × SMOKE GLOW, 4× CPU) 59.7 fps.
- A mistake of mine, named: one `node --test` with a file name that doesn't exist fell back to discovering EVERY test (the integration ones too, from the
  wrong folder — 116 failed for that reason) against the local emulators; nothing reaches the live site (THE LIVE-SITE GUARD). The emulators were
  restarted fresh and every server suite above ran after.
- **THE FIRST TAGGED PUSH (e11a891b):** `tests` GREEN · `deploy-watch` GREEN (it saw Vercel's status) · **LIVE: e11a891** (`/api/log`) · `harbor` RED in
  two groups this pass never touched — `dock` THE GHOST TAP + `motion` THE DANCERS' ARMS (both green on the two pushes before; the table above: their
  causes + fixes). Locally after the fixes: dock 10 / 10 · motion,people,streetparty,party 3 × green · unit 3,525 / 3,525 (+ dance-arms.test.mjs).
- **THE SECOND TAGGED PUSH (ded51c4d):** `tests` GREEN · `deploy-watch` GREEN · **LIVE: ded51c4** · `harbor` RED in ONE check, a third group this pass
  never touched — `stations` A CALL (the direct path 3.7 s ahead: a real cue bug, the table above). dock + motion GREEN there.
- **A THIRD TAGGED PUSH** — over the usual two cloud runs a pass (CLAUDE.md): this pass's prompt (the owner's) says a red cloud job means the pass is
  not done, and NO RED IS EVER CARRIED is the newer rule — named here.
- **THE THIRD TAGGED PUSH (5e510d0f):** `tests` GREEN · `deploy-watch` GREEN · **LIVE: 5e510d0** · `harbor` RED in ONE check of a FOURTH untouched group —
  `load` NO LIGHT FRAME's own control (the table above). stations GREEN there. Fixed; load 3 × 35 / 35 locally (the layer caught 18 – 22 frames).
- **THE FOURTH TAGGED PUSH (4e041215):** `tests` GREEN · `deploy-watch` GREEN · **LIVE: 4e04121** · `harbor` RED in ONE check of a FIFTH untouched group —
  `mediacut` (a real bug: a song could start again under the leave's cut — the table above). load GREEN there. Fixed; mediacut 8 / 8 (was 5 / 6),
  the whole `audio` job 231 / 231, audio-leave.mjs 27 / 27, smoke 36 / 36 locally.
- **THE FIFTH TAGGED PUSH (d0a4e625):** `tests` GREEN · `deploy-watch` GREEN · **LIVE: d0a4e62** · `harbor` RED in ONE check of a SIXTH untouched
  group — `panel` THE DELAY (the table above). mediacut GREEN there. Fixed; panel 3 × 56 / 56 locally.
- **THE SIXTH TAGGED PUSH (cfbaa40d): ALL GREEN** — `harbor` (every job) · `tests` · `deploy-watch`. **LIVE: cfbaa40.** Six cloud runs this pass
  (over the usual two — the owner's NO RED rule + this prompt; his 6:15 pm add-on's batch plan was not needed: this run was green).
- Left OPEN for the next city pass (they arrived after the final tests began): the inbox's Dec 10 6:11 pm (TWO /admin ROWS — a ONE DEPLOY AT A
  TIME breach on SIDEWAYS' engine.js + the room-close cleanup refused) + 6:13 pm (THE SMOKE GLOW: CENTRED + BILLOWY — it overrules this pass's
  right-leaning strands).
- Every server this pass started was stopped at its end (serve.mjs --emu, the emulators).

## OPEN FOR BEN
1. **RE-PUBLISH: NO** (database.rules.json not touched).
2. **THE DEPLOY HOOK (optional, 2 minutes):** Vercel → the project → Settings → Git → Deploy Hooks → a hook on `main` → copy its URL → GitHub → the
   repo → Settings → Secrets → Actions → `VERCEL_DEPLOY_HOOK`. With it, a push Vercel loses deploys itself; without it, THE DEPLOY WATCH goes red
   and the next pass ships it with an empty commit tagged deploy.
3. **YOUR PHONE CHECK:** open the app → your glow lands at the read → CUSTOMIZE → GLOW → SMOKE GLOW (STREAK 30 · n%; hold it: "…It came with THE SMOKE
   TUBE"); wear it and look at your slim card + VIEW FULL; /lab → 242 SMOKE GLOW (NEW) to mark.
4. Named calls, yours to overrule: its name "SMOKE GLOW" (the tube's naming); the smoke's tint is a fixed cream-grey (every name is cream — a
   name's own colour IS that cream); the strands lean right on a breeze (so a 3-letter name's smoke shows); on a LEGENDARY card it holds still (the
   card leads — THE PROMINENCE RULE, as every glow).
5. Named call (THE DIRECT PATH's cue): a phone that falls back to its own player in a song's last seconds now plays that song's short tail IN STEP
   (it used to jump early into the next song, ahead of everyone).
6. Named call (THE DANCERS' fix): at a song's end a dancer mid-twirl now FINISHES the turn (it used to be scaled down and snap back) — the
   arms, sway, dip + bounce still soften into the idle stance.
