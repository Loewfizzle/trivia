# THE LAUNCH + THE PRIVATE FLIP — the owner's steps

> **THE RESET MORNING — CANCELLED by the owner, Nov 21; kept for reference only.** The launch will NOT reset progress: XP, levels, streaks,
> boards and counted plays all stay as they are. Never schedule, suggest or build toward a reset. The /admin Progress reset tool stays as it
> is (owner-only, unused) — no code change (the inbox's Nov 21 10:34 pm entry; docs/harbor/decisions.md "THE LAUNCH").

Written in FR7 FIXES B (Nov 12 2026) from FR7-A's LAUNCH CHECKLIST (`docs/harbor/review-7a.md`) and the owner's split (plan.md "OWNER'S
NOTES — NOV 12 (afternoon)"): **THE LAUNCH** comes first and the repo stays PUBLIC; **THE PRIVATE FLIP** comes later, only once people are
really coming. Nothing here was run by a pass — every step is a tap or a command for the owner. Anti-cheat never depends on the code
being secret (the server checks + replays every result), so nothing in THE LAUNCH waits on THE PRIVATE FLIP.

What the code already does for you (FR7 FIXES A + B + C): the reset stamps THE RESET EPOCH (a back-fill pressed later never brings old wins
back), carries every freeze a player holds into their new streak, clears COUNTED PLAYS (a veteran is listed on the boards again after 3
counted plays, like everyone), and gives FOUNDING MEMBER to nobody new once the window is closed.

## 1. THE LAUNCH (the phone + /admin — ~15 minutes)

### THE RESET MORNING — the order (Grok's PROGRESSION + CALENDAR review, Nov 12; written in FR7 FIXES C)

**A MONDAY, a few minutes after 4:00 am Eastern** — never 12–3:59 am (that is still SUNDAY's day: the streak, the dailies, the ceiling +
since FR7 FIXES C the WEEK all turn at 4:00 am Eastern wall clock — THE ONE DAY LINE), never mid-week (Monday 4 am is when the weekly goal,
THIS WEEK's boards + XP-this-week start fresh anyway — a mid-week reset leaves a half week).

1. **Open the dailies once** (the DAILY screen on your phone) — the first call after 4 am runs yesterday's CLOSE (PENTHOUSE for Sunday's
   final finishers), so Sunday is settled before the reset.
2. **Nobody mid-daily** — a run started before the reset and finished after it is not paid (FR7 FIXES C — S4), so wait out anyone you know
   is playing (/admin → THE DAILIES → TODAY'S PLAYERS).
3. **ROOMS OPEN = 0** — the radio's LEDGER (step 2 below). A match that finishes before the reset and is reported after it is never paid
   (M1) — nobody should be mid-match.
4. **PREVIEW = 0 items removed** (/admin → Progress reset → PREVIEW — step 3 below).
5. **RESET** (type `RESET` → CONFIRM — step 4 below; write the backup stamp down).
6. **Check the founder window's state** (step 5 below) — OPEN or CLOSED is YOUR call (you REOPENED it Nov 14 for new joiners); nothing closes it by itself.
7. **Check on a fresh tab** (step 6 below) — the freezes you held now SHOW on the streak card before your first play (FR7 FIXES C — S5).
8. **Only then tell people.**

The taps in detail:

1. **The day before — clean up (optional).** /admin → **Test players** → FROM THE FIRST → review the pre-ticked rows (test-looking names,
   no nights played) → PREVIEW → CONFIRM. Nothing is removed without CONFIRM. (Real friends are never pre-ticked by a 0-nights rule alone.)
2. **Just after 4 am Eastern — check nobody is in a room.** The radio's LEDGER (in the city) shows ROOMS OPEN; it should read 0. If a room
   is open, wait.
3. **The dry run.** /admin → **Progress reset** → PREVIEW. Read the line — "N profiles · X XP · … · N counted plays will be reset; 0 items
   removed". The last part must say **0 items removed**. Nothing is written by PREVIEW.
4. **The reset.** Type `RESET` → CONFIRM (a second tap). It answers "Done. … Backup b…; N FOUNDING MEMBER cards given first." **Write the
   backup stamp down** (b + a long number) — /admin → Progress reset → Backups → RESTORE takes everything back if something looks wrong.
   While the founder window is still open the reset first gives FOUNDING MEMBER to every player who already played — that is the point
   of doing step 5 AFTER this.
5. **Check the founder window's state (CITY C — the owner reopened it Nov 14).** /admin → the very BOTTOM → **Founder window** (folded): OPEN or
   CLOSED + since when + the founders' count (its twin: the radio → THE LEDGER → FOUNDER WINDOW). Nothing closes it automatically — only
   your switch. Want it closed for the launch? CLOSE IT (a second tap confirms): closing sweeps everyone who already played one last time, then
   nobody new can get the card (while it is open, ANY first counted match grants it).
6. **Check (on your phone, a fresh tab):**
   - YOUR CARD: LEVEL 1, your cards + emblems + glows still owned and still worn; your member Nº unchanged; FOUNDING MEMBER still yours.
   - Your streak: 0 days, but the freezes you held are still there (the streak card).
   - THE BOARD (`/board`): every tab empty ("be the first") — the XP board, DAILIES, OVERCLOCK, PRISM, HOLD'EM.
   - /admin → Founder window (the bottom): the state you chose + since when, the holders' count.
   - (/admin → **The boards** → PREVIEW + CONFIRM are safe to press at any time — THE RESET EPOCH: it only rebuilds from after the reset;
     since FR7 FIXES C (S4) it never takes a COUNTED PLAY away (the larger of the live count + the rebuilt one) and a daily STARTED before the
     reset is never paid, so the live numbers + the rebuilt ones agree. It isn't needed.)
7. **Known after the reset:** the "X% of players have this" line on an item reads high for a while (the player count starts again from
   zero, the item counts don't) — it settles as people play. A player's level rewards are never granted twice on the re-climb.
8. **THE EDGE CACHE — ✅ DONE EARLY (THE CDN HOTFIX, Nov 12, the same evening):** Vercel's dashboard showed the free plan's edge requests at
   **1M / 1M** (a Hobby account over a limit can be PAUSED), so the step below ran at once instead of at the launch: the revert of "THE EDGE CACHE
   out" (the worker's ONE COPY PER DEPLOY + the 5-min edge header on /js /css /assets — the two-tab bounds kept) + the city's idle polls cut (the
   preview / radio feed `GET /api/admin?live=1` 45 s → 5 min, `radioHello` ~2 → ~5 min, both only from a tab on screen AND focused; the NIXIE's
   window 3 → 6 min, the sightings' city-open trail 150 → 360 s to match). The trade the owner accepted for the launch is live now: a phone
   that had the site open in the last 5 min may see the previous deploy's files ONCE on his iPhone check (a second open shows the new one).
   Nothing left to do here at the launch. (The original text, kept for the record:) FR7-A's D2; the owner, Nov 12: deferred until he stops
   checking every deploy on his iPhone the moment it lands — every repeat visit re-asked Vercel for every file, each one an edge request.
   The pass did exactly this:
   - **The code — already written + proven, then taken out (FR7 FIXES B):** `git log --oneline --grep "THE EDGE CACHE out"` names ONE commit;
     `git revert <that sha>` puts it back as it was:
     - `vercel.json`: `/js/(.*)`, `/css/(.*)`, `/assets/(.*)` → `Cache-Control: public, max-age=300, stale-while-revalidate=86400` (the HTML,
       `sw.js`, `/api`, `/audio`, `/data` untouched);
     - `sw.js` — ONE COPY PER DEPLOY: on every page load the worker asks `/api/time` for the build id (`v` — the commit, the same number THE SKEW
       WRAPPER reads); the SAME build as the copies it holds → every static file from its own copy (no request leaves the phone); a NEW build →
       a fresh cache named `na-b-<v>`, every file from the network (`cache: 'no-cache'` — never the HTTP cache, so a copy is only ever the
       network's, in its own build) + kept, the old build's cache dropped; NO build id (localhost, a slow / dead `/api/time`) → exactly as today.
       A copy is handed to the page `no-cache` (WebKit's memory cache then asks the worker again — never an older deploy's module). Every Cache
       Storage wait bounded (0.8 s → the network).
     - The trade the owner accepts at launch: a phone that had the site open in the last 5 min may see the previous deploy's files once
       (only a page the worker doesn't control yet — the worker itself switches at the next page load).
   - **The proof to run (local, the emulators):** `node tests/integration/wk-edge.mjs` 6 / 6 (cold · the worker's first load · WARM ≤ 10 static
     requests · a DEPLOY: the new code at once, no mixed graph · one build cache); `node tests/integration/wk-twotabs.mjs` 7 / 7;
     `node tests/integration/sw-cache.mjs` 3 / 3; `ONLY=load` (the `load` group); `wk-load.mjs`, `wk-double.mjs`, `boot-time.mjs` (no regression);
     `e2e-conn.mjs`; the unit test that pins it (bring back FR7 FIXES B's "D2 — THE EDGE CACHE" + "D2 — the worker" cases — in the same revert).
   - **The numbers (measured in FR7 FIXES B with that code, WebKit, each visit a new tab):** TODAY a cold visit 375 requests / 7.5 MB, a WARM
     visit **356 / 7.2 MB**; WITH IT a warm visit **15 (4 static + 11 /api) / 260 KB**, the first visit after a deploy 357 (the refill); on the live
     site (Nov 12, the few hours it was deployed) a warm visit reached the edge ~8 times. The month at FR7-A's yardstick: ~61 % of Vercel's free
     million → ~12–35 %.
9. **Tell people.** The links: https://www.neonspeakeasy.com (the city) · https://www.neonspeakeasy.com/board (THE BOARD — its link preview
   is the velvet board since FR7 FIXES B).
   - **THE FREE PLANS, MEASURED AGAIN (THE FIX PASS, Nov 22 — after THE FABLE REVIEW's D1–D4):** Vercel's free million edge requests a
     month was the FIRST limit to bite (~350 a cold visit → ~2,800 new visitors a month). Now THE FIRST-VISIT BUNDLE boots every visit but
     Safari's (index.html; docs/harbor.md "THE FIRST-VISIT BUNDLE"), and the worker keeps the bundle per build (sw.js — visit two is ONE request
     for the boot, never the ~300-module refill). Measured on the local line (`boot-time.mjs` — Chrome's Android profile, 4G, 4× CPU, cold; the
     EDGE count = http(s) to the site off the network): a first visit **448 → 146 edge requests** (325 → 21 before the reveal; the rest is the
     city's late files + a tap on THE BOARD), the reveal 9.9 → 7.9 s. Through the worker (`wk-edge.mjs --qs &bundle=1`, WebKit forced onto the
     bundle): visit 1 **56**, visit 2 **28**, warm **13** (the modules: 410 · then the refill · 13). Safari (every iPhone browser) keeps the
     modules: ~375 / ~357 / 15 as above. So the million holds ~6,800 Chrome / Android first visits a month (was ~2,800), ~2,700 iPhone ones —
     the iPhone is now the edge budget's main user. A deploy that touches a boot module costs a returning Chrome phone ONE request + the bundle
     (~1.7 MB on the wire) once; any other deploy carries it (THE CARRY).
     The database's 10 GB download: /admin's 30 s poll asks LIVE NOW only (the rooms by the index — it re-read ALL of `results/` + `profiles/`,
     ~0.3 GB an hour of /admin left open), only on screen AND focused (D1); the results compaction once a DAY across every function (D2 — it was
     once per cold function); the share picture = ONE edge copy (D4 — any other query redirects to the canonical URL, never a picture read).
     Still open: the owner / crew tab's `radioState` poll (every 20 s while visible, ~180 edge requests an hour — one tab left open all month
     ≈ 13 % of the million) — close the tab, or a later pass slows it.
10. **The weekly watch** (five numbers, Mondays): Vercel → Usage → **Edge Requests** + **Fast Data Transfer**; Firebase → Realtime Database →
   Usage → **peak connections** (the free line is 100) · **downloads** · **storage**; GitHub → the repo's size (Settings → the top) while
   public. The edge requests before vs with THE EDGE CACHE (step 8, live since THE CDN HOTFIX): FR7 FIXES B's numbers in
   `docs/harbor/passes/fr7-fixes-b.md` + the hotfix's in ROADMAP / `docs/roadmap-history.md` "THE CDN HOTFIX".

## 2. THE PRIVATE FLIP (later — the PC + GitHub + /admin — ~1 hour)

Only once people are really coming. Order matters: the rewrite first (while nobody else has a clone that matters), then the flip, then
THE RESEED.

1. **Before anything — confirm in Vercel** (Settings → Environment Variables): `KEY_PEPPER` **is set**. If it isn't, NEVER rotate the
   service-account key (the pepper is derived from it — a new key would break every restore key and every board id). Don't change it.
2. **Archive the pass screenshots** (they leave the repo's history; you keep them on the PC). In PowerShell, from the repo:
   ```powershell
   robocopy docs "$HOME\Downloads\NEON\pass-shots\docs" *.png *.jpg *.jpeg *.webp *.gif /S
   robocopy screenshots "$HOME\Downloads\NEON\pass-shots\screenshots" /S
   ```
3. **A full backup of the repo as it is** (every commit — the way back if anything goes wrong):
   ```bash
   cd ~/Documents && git clone --mirror https://github.com/Loewfizzle/trivia.git trivia-backup-before-flip.git
   ```
4. **The rewrite, in a FRESH clone** (never in the working folder). Needs `git filter-repo` once: `pip install git-filter-repo`.
   ```bash
   cd ~/Documents && git clone https://github.com/Loewfizzle/trivia.git trivia-flip && cd trivia-flip
   git count-objects -vH                      # the size BEFORE (Nov 12: pack 450 MiB + 152 MiB loose locally; GitHub said 573,690 KB)
   # the old versions of big files no commit at the tip uses (old songs, old art, old bakes) — their ids:
   git rev-list --objects --all | git cat-file --batch-check='%(objecttype) %(objectname) %(objectsize)' | awk '$1=="blob" && $3>102400 {print $2}' | sort -u > ../big.txt
   git ls-tree -r HEAD | awk '{print $3}' | sort -u > ../tip.txt
   comm -23 ../big.txt ../tip.txt > ../strip-ids.txt
   # KEEPS: every file at the tip except the pass screenshots; every commit + message (rewritten ids). DROPS: every screenshot under docs/
   # and screenshots/ (all versions — archived in step 2) + the old versions listed above
   git filter-repo --strip-blobs-with-ids ../strip-ids.txt --invert-paths --path screenshots/ --path-regex '^docs/.*\.(png|jpe?g|webp|gif)$'
   git gc --prune=now --aggressive
   git count-objects -vH                      # the size AFTER (estimated Nov 12: ~300 MB — the shipped music, ~253 MB, is most of what remains)
   ```
   Then check the tip still works: `node --test tests/*.test.mjs` (the unit suite) in `trivia-flip`.
5. **Put it on GitHub** (filter-repo removes the `origin` remote on purpose):
   ```bash
   git remote add origin https://github.com/Loewfizzle/trivia.git
   git push --force --all origin && git push --force --tags origin
   ```
   Then retire the old working folder: rename `Documents\trivia` → `trivia-old`, and clone again: `git clone https://github.com/Loewfizzle/trivia.git trivia`
   (an old clone pushed again would bring the whole history back). Copy `.claude\settings.local.json` and any `*.local.txt` across by hand.
6. **Flip the repo:** GitHub → the repo → Settings → General → Danger Zone → **Change visibility → Private**.
7. **At once, prove Vercel still deploys:** push one small commit with the deploy tag in its message and watch Vercel → Deployments build
   it. (Hobby checks that a private repo's commit author has access — every commit is yours; the Co-Authored-By lines are untested.) If it
   is BLOCKED: Vercel → Settings → Git → reconnect the repo.
8. **The workflows switch themselves** (FR7 FIXES B — THE PRIVATE-REPO WORKFLOW): once private, a pass's final push runs only the light
   tests workflow; the cloud Harbor run is skipped (the full Harbor suite already runs on the mini PC before every final push).
   `gh workflow run harbor` still runs it by hand. Check the first final push: `gh run list` shows tests ran, harbor skipped.
9. **THE RESEED:** /admin → **The dailies** → RESEED · PREVIEW (read the plan, nothing written) → RESEED NOW (a second tap). Fresh daily
   answers from the next 4 am Eastern; today's run and every past result untouched. (Before OVERCLOCK's daily is ever switched on: its
   reserve's salt changes + a rebuild — its picks were public.)
10. **Check:** the site loads (nothing on it reads from GitHub); `/board` + the city as usual; the next morning's dailies play; GitHub →
    Settings → Billing → Actions minutes after the first week (the estimate is below).

## THE DATABASE'S PLAN — BLAZE + A BUDGET ALERT (the owner, Dec 12 2026 — THE LOCKDOWN PASS)

**Decided:** the owner moves the Firebase project to **Blaze** (pay as you go) **with a budget alert** himself — planned **Dec 13**.
It is the close for the class "one script turns the free database off for the month" (THE SERVER REVIEW Dec 12: A4 + B18; Nov 22's S3):
on Blaze a flood of downloads or storage is a bill of a few dollars, not a dark month, and the 100-connection cap of the free plan is gone.
App Check is NOT taken. The code half is built anyway (THE LOCKDOWN PASS — `docs/harbor/passes/lockdown.md`): `/api/report` reads the
small leaves first and refuses a caller who is not in the match before it reads the rest, remembers a refused full read for a minute; a
proof chunk must be the NEXT index; `game`, `meta/settings`, `meta/lm` are bounded; `lo/` (LIGHTS OUT) is shut until its go-live.
**`RESET_ARMED`** (THE LOCKDOWN PASS): leave it UNSET on Vercel — THE RESET refuses without it (docs/profiles.md "Setup (production)").
**The owner's steps:** Firebase console → the project → Upgrade → Blaze → link a billing account → Google Cloud console → Billing →
Budgets & alerts → a budget (e.g. $10 a month) with e-mail alerts at 50 / 90 / 100 %. A Vercel Firewall rate-limit rule per address (B18's
second half) is a setting worth adding beside Attack Challenge Mode.

## THE FIREWALL — A SPEND BUDGET + ATTACK MODE, NO RATE-LIMIT RULE (an OWNER STEP — the owner's decision Dec 13; THE BOOT HANG PASS wrote it down; THE SERVER REVIEW's B18)
The risk (the review's B18): Vercel's monthly edge requests fall to plain page loads (a script at 500 a second spends the free million in
~33 minutes) and Firebase's 100 connections (Blaze — above). **The owner's decision (Dec 13): NO rate-limit rule for now.** Vercel bills a
rate-limit rule **$0.50 per million ALLOWED requests on every request the rule checks** — with no traffic yet it buys nothing; the cap below
stops a runaway bill instead. THE HARDENING PASS's "300 a minute per address" rule is NOT to be added (it would also refuse real phones).
1. **The spend budget (the cap).** vercel.com → the team → **Settings → Billing → Spend Management** → set a budget of **$30** on **All Metered
   Resources** → turn ON **pause production deployments when the budget is reached** (the wording moves; the switch that PAUSES the project).
   A runaway script then costs at most $30 and the site pauses (it comes back by raising the budget or at the next cycle) — a dead site
   beats an open bill. Turn on the email alerts it offers (50 % / 75 % / 100 %).
2. **Attack Mode (Attack Challenge Mode) — the emergency switch, OFF by default.** Firewall → **Bot Management** → **Attack Mode** → **Enable**
   (the duration it asks). Every visitor gets a browser challenge first; scripts stop, real browsers pass in a second or two. Turn it ON only
   during an attack (/admin's errors or Vercel's usage climbing in minutes), OFF after. Traffic it stops costs no edge requests.
3. **If a rate-limit rule is ever added** (real traffic, an attack that Attack Mode can't hold): Firewall → **+ New Rule** → If Request Path
   starts with `/` → **Rate Limit**, Fixed Window, **1500 requests per 60 seconds**, keyed by **IP Address**, 429 → Save → **Review Changes →
   Publish**. **NEVER 300**: ONE iPhone's first visit is ~375 – 400 requests in its first minute (the review's D3), and a household on one
   Wi-Fi — or a school's — shares ONE address; 1500 leaves room for a few phones at once. The CLI form: `vercel firewall rules add
   "per-address limit" --action rate_limit --rate-limit-window 60 --rate-limit-requests 1500 --rate-limit-keys ip` (then publish it).
4. **Check:** open https://www.neonspeakeasy.com on the phone — it loads as always; /admin opens.
Sources: vercel.com/docs/spend-management, vercel.com/docs/vercel-firewall/vercel-waf, vercel.com/kb/guide/how-to-utilize-vercels-bot-management-features.

## THE REPO's GROWTH RULE (D4 — from FR7 FIXES B)

**Measured Nov 12:** GitHub says the repo is **573,690 KB (~560 MiB)**; the local clone after `git gc` packs to **549 MiB**. What it is made of
(every version ever committed): the music ~307 MB (most of it the songs at the tip — ~253 MB), pictures ~173 MB PNG + 15 MB JPEG (the pass
screenshots under `docs/` ~112 MB of it, `screenshots/` ~50 MB), the docs' text ~40 MB, the 3D models ~20 MB. It grew ~20 MB a day in
the last two weeks — mostly pass screenshots. GitHub's recommended line is 1 GB.

**THE RULE (from FR7 FIXES B on):**
1. **A pass's screenshots stay on the PC.** `.gitignore` keeps every picture under `docs/harbor/passes/`, `docs/games/` and
   `screenshots/` out of git (a pass still shoots into its folder or `./shots-review/` — `shots.mjs`'s default — and the files stay there
   for the owner; nothing there is committed). `tests/repo-growth.test.mjs` fails on a new big one.
2. **A picture a doc must carry** (rare — the owner's mocks under `docs/harbor/refs/`, a card's art) = a JPEG at 1×, ≤ 150 KB, added on
   purpose (`git add -f`) and named in the pass log.
3. **Music is the rest of the size** — each new song adds its ~3 MB to the history forever (a replaced song: its old version stays too).
   Replace a song only when it matters; the history rewrite at THE PRIVATE FLIP drops the old versions.
4. **The history rewrite** waits for THE PRIVATE FLIP (above): it drops every committed screenshot + the old versions of big files —
   estimated ~560 → ~300 MB on GitHub.

**THE DEPLOY'S SIZE (D3):** `node scripts/deploy-size.mjs` — **299.1 → 232.5 MiB** (1,612 → 1,583 files) once the ten frozen games' songs
left the deploys (`.vercelignore` — they come back with their game; `tests/frozen-songs.test.mjs`).
**Vercel → Settings → Deployment Retention** (the owner sets it — a pass can't see it): at ~10 tagged deploys a day × 232 MiB, the 10 GB
of deployment storage holds ~4 days of deploys if nothing is pruned. Set **Canceled**, **Errored** and **Pre-Production** to the shortest
time offered, and **Production** to about a week (enough to roll back; Vercel always keeps the current one).

## THE MINUTES ONCE PRIVATE (D1 — from FR7 FIXES B)

The owner's decision: NO self-hosted runner. The two workflows read the repo's own visibility (`github.event.repository.private`), so the
switch happens BY ITSELF at the flip — nothing to edit:
- **PUBLIC (now):** exactly as before — a pass's final push runs `tests` (either tag) + `harbor` (the harbor tag). Public minutes are free.
- **PRIVATE:** a final push runs ONLY the light `tests` workflow (unit → rules → /api → smoke; CONN + presence skipped — they run on the mini
  PC). `harbor` never runs on a push (its ~125 billed minutes a run would eat the month in a few days); the full Harbor suite runs locally
  before every final push, as it does now. `gh workflow run harbor` still runs it by hand (~125 minutes — only when it's worth it).

**The estimate (measured Nov 12):** a `tests` run bills **~11 minutes** (two jobs: unit 3.5 min + rules / /api / smoke 6 min, each rounded up;
FR7 FIXES B's four more /api suites add about a minute, the skipped CONN + presence take about one off). A private Free repo gets **2,000
minutes a month** → **~180 runs ≈ 6 final pushes a day**. The pace of Nov 8–12 was 6–11 full runs a day (two or three passes a day, each with
an early deploy) = **~2,000–3,600 a month — over the line at that pace.** After the flip: one tagged final push per pass (the early hotfix
pushes with the deploy tag only — they run nothing), and ≤ 5 a day stays inside (~1,650). GitHub → Settings → Billing → Actions shows the
month so far.

## THE RULES FROM CLAUDE.md (moved Nov 13)

THE CLAUDE.md DIET (FR7 FIXES C, Nov 13): CLAUDE.md keeps ONE line per rule with a pointer here; the full text it held for this area
is below, VERBATIM (as of `48e3e157`). New detail goes in the sections above, not back into CLAUDE.md.

### The doc table row

| `docs/launch.md` | **THE LAUNCH** (the reset, FOUNDING MEMBER closed, telling people — the repo stays public) + **THE PRIVATE FLIP** (later: the history rewrite's commands, private, THE RESEED) — the owner's steps; the repo's growth rule; the minutes once private |

### FR7 FIXES B (the whole bullet)

- **FR7 FIXES B (Nov 12 — docs/harbor/passes/fr7-fixes-b.md):** **THE EDGE CACHE is LIVE AGAIN** (THE CDN HOTFIX, Nov 12 — Vercel's free edge
  requests at 1M / 1M: `docs/launch.md` step 8 run early — the revert of "THE EDGE CACHE out"): the worker keeps ONE COPY PER DEPLOY by the build id
  (`/api/time`'s `v`; a new deploy shows at once) + `/js` `/css` `/assets` carry `max-age=300, stale-while-revalidate`; proof `wk-edge.mjs` 6 / 6 (a warm
  visit 15 requests, was 356). **THE CITY'S IDLE POLLS (THE CDN HOTFIX — every call = an edge request):** the preview / radio feed `GET /api/admin?live=1`
  every 5 min + `radioHello` every 5 min, ONLY from a tab on screen AND focused (`remote.js#onScreen`), a return re-asks only after 60 s; the NIXIE's
  window (`radio.js#HERE_MS`) + the sightings' trail (`sightings.js#OPEN_TRAIL_MS`) 6 min to match — a new idle poll = a decision a pass names
  (`tests/cdn-hotfix.test.mjs`). **THE FROZEN SONGS OUT OF DEPLOYS** — `.vercelignore` drops the ten frozen
  games' songs (a game coming back deletes its lines; `tests/frozen-songs.test.mjs` guards every live playlist + station). **THE PRIVATE-REPO WORKFLOW** —
  both workflows read the repo's visibility (public = as before; private = the light `tests` only, `harbor` by hand). **THE LAUNCH + THE PRIVATE FLIP =
  docs/launch.md** (pass screenshots stay out of git — `tests/repo-growth.test.mjs`). **A SEAT IS NOT A PLAY** — a credited uid needs its OWN node of the
  match (`api/report.js#PROOF_TREES`); PRESENT = PROVEN (OVERCLOCK writes its board at each challenge's open; PRISM saves while its frames run); the walk
  back keeps the proof nodes and a RE-START KEEPS THE LAST MATCH's (`host.js#pruneProofs` — the host deletes ONE match's node: a rules row). **SIGHTINGS
  NEED THE CITY OPEN** — a sky claim only inside the server's `ppriv/{pid}/co` (radioHello); the gap = the queue = 15 min; `no_stamp` = the phone retries.
  THE TWO-TAB HANG: the boot probes Firebase's own IndexedDB databases before the SDK (`firebase.js#idbAnswers` — silent → hidden, localStorage alone);
  every Cache Storage wait in the worker bounded; THE WATCHDOG ALWAYS ENDS IN A WAY OUT; the BOOT HANG report's "other tabs open: n".
