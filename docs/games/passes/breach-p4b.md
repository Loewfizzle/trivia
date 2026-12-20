# BREACH — P4b: THE DAILY GOES LIVE (Dec 20 2026)

The pass log. The standing rules: docs/breach.md "THE DAILY ON THE PHONE" · "THE CARD" (+ docs/progression.md "THE ALTERNATING PAIRS + BREACH THE
DAILY"); the owner's decisions: docs/games/plan.md "BREACH — P4b THE DAILY GOES LIVE". RE-PUBLISH: NO — no database rule changed (`bseen/{pid}/r`
is server-only under the rules' default deny, inside the DURABLE `bseen`).

## THE GO-LIVE: MONDAY DEC 21 2026
`js/core/alt-pairs.js#BREACH_SWITCH` = BREACH's row's `liveFrom` = `d20261221` — BREACH from Mon Dec 21 4 am New York, then strictly alternating with
HIGH RISE (Tue HIGH RISE, Wed BREACH, …). The playtest page closes by itself at that 4 am.

## OPEN FOR BEN
1. **BREACH_FILES_KEY** (P4a's step, still the one thing a crack needs for its photo): until it is set in Vercel (Production) + a redeploy, a full
   crack shows ACCESS GRANTED · 100 POINTS · FILE UNAVAILABLE (calm, never an error). The value: `Downloads\NEON\breach-files-key.txt`.
2. **THE LAB's `?seed=`** (the review): `/breach-lab?seed=N` plays any code — once a player has started today's run (THE GO hands the code to the
   phone) a technical player could read the code off the network answer and rehearse it in the lab during a hidden-page leave (their one free
   return). Your call: close `?seed` on the live lab (keep it on localhost), or accept it ("no Simon is cheat-proof").
3. P4a's open items stand: the six photos in the repo's history (new photos · rewrite the history · accept) and the stronger anti-cheat options.

## STEP 0 — the owner's decisions → docs/games/plan.md "BREACH — P4b" (94362427)

## GROUPS 1 + 2 — THE TICKET + THE GO-LIVE + THE REAL DAILY ON THE PHONE (a3ca813c)
- The ticket art (THE EYE IN THE PYRAMID: the triangle + the lids as tubes; the iris a solid disc with a DARK slit — a tube ring + tube slit
  closed into a pale blob at 34 px); the switch + liveFrom; the countdown to the NEXT BREACH day; the playtest closing by date (its E2E pins
  the flag; THE PAGES LOAD takes the CLOSED page); the week help's pair line.
- `lab.js` became ONE factory (`createBreach`) with a daily mode; `js/games/breach/daily-run.js` (DAILY_RUNS): THE INTRO, the checkpoints, the
  end, THE LOCKED TERMINAL + the two buttons, the ticket's full-screen sheet (end-sheet.js), `ownMusic` + `look: 'night'` (app.js: a daily row's
  ONE look). Found while building: THE RETURN itself wasn't told — a reload before the next cleared layer replayed the round for free, again
  and again; it is a checkpoint now.
- P4a's reviewer note: `ended` on the run's OWN day (`endedDay`), the RELEASE's mark (`onRelease` → `bseen/{pid}/r`), START's `unlocked`.

## GROUP 3 — THE SHARE CARD + THE PLAYER CARD + ☰ CREDITS (b21c918c)
The share card (`daily-share.js` — the server's end view only) · IT SEES YOU (Grok's art → the vault: `br-specs.js` = the CSS, the eye ≈ 0.77
across, checked at 390 with a 12-letter name) · BREACH's credits moved from TUNE to ☰ CREDITS (+ Grok Imagine, VT323).

## GROUP 4 — THE FRESH-EYES REVIEW (security first) — what it found + what was done
- (1) **FIXED** — the daily ran on the MONOTONIC clock (`performance.timeOrigin + now()`): it stops while a phone sleeps, so a long-lived tab's
  times fell behind the server's (taps judged in the line, `too_fast` pairs at 0). Now `Date.now()` + the server's offset, a touch dated by its age.
- (2) **FIXED** — ONE TRY could be beaten OFFLINE: START handed the day's code before the server knew the run had started; airplane mode, play,
  reopen = a fresh run on the same code. Now **THE GO**: no code until the first touch's `checkpoint { go }` — the server records the start on
  its own clock first — and **THE SIGNAL GATE**: the next layer's code plays only once the server has the cleared layer; else SIGNAL LOST (the
  engine's leave — the round replays when the signal is back; a second = LOCKED OUT). The E2E plays it offline.
- (3) **FIXED** — a released file could pop up mid-run (the tap clock ran on under it → LOCKED OUT): FILE UNLOCKED only when idle before THE GO or
  on the locked screen.
- (4) **FIXED** — the hum + the drone kept looping after the view unmounted: `sfx.js#stopBeds` (+ the site's bed hub released).
- (5) **FIXED** — a stale queued checkpoint survived a resync (it could lock the new run out): cleared on resync + unmount.
- (6) **FIXED** — a released file's mark came off when HANDED (a leave during the intro lost it for good): now only when the phone says it
  SHOWED it (`ended { day, seen: 1 }`); stale marks (≥ KEEP_DAYS) are never listed; a release also shows on the day's locked terminal.
- (7) **DONE** — the end checkpoint goes with keepalive (a lost `fin` = a lost round coming back at the cost of the return — narrowed).
- Named, not changed: the lab's `?seed` (OPEN FOR BEN 2) · PLAYTEST_OPEN reads the phone's clock (harmless) · the share line uses the run's own
  numbers if the server's answer never came.

## THE INBOX's LAST ENTRY — MONDAY'S NOTICE (the city chat, Dec 20 8:55 am — addressed to P4b's last group)
`js/ui/notice.js` — ONE reusable console notice (a single row; a new id shows once more): NEW THIS WEEK, from BREACH's go-live line for 7 days, once a
phone, on the city 5.2 s after the reveal, never over a game / a room / a daily / another sheet (it waits — SAVE YOUR KEY's covered list), the kit's
WHAT'S NEW sheet with ONE pink GOT IT (three equal sections — `css/kit.css .gk-wn-console`). Its claims checked against the code: BREACH / HIGH RISE
alternate from the switch; the place bonus (+15 · +10 · +5) + the no-cap curves start at RESCORE_DAY = PLACE_FROM = the same Monday — the text
unchanged. docs/title.md "THE CONSOLE NOTICE" · `tests/notice.test.mjs`. Shots: `Downloads\NEON\breach-shots\p4b\notice\` (390 / 402 / 430 +
390 × 650 — no scroll anywhere).

## THE SHOTS (`Downloads\NEON\breach-shots\p4b\`)
`e2e\` the ticket (night + day, real size), the loss → THE LOCKED TERMINAL + the buttons, the win → the file → the locked win, the ticket sheets
(loss · win · no key · held), SIGNAL LOST, FILE UNLOCKED, ☰ CREDITS, the share cards (night + day, loss + win), the intro's landing vs the live
picture at 390 / 402 / 430 (Safari's bars + full screen) · `rec\` a recording (the intro → a loss → THE LOCKED TERMINAL, 390) + the locked
terminal at 402 / 430 / Safari sizes · `card\` IT SEES YOU slim + full at 390 (WWWWWWWWWWWW · MAXIMILIANOS · AMBER) · `intro\` the encodes.

## THE TESTS (the final local run)
On the Beelink, its own fresh emulators + its own servers (5197 plain · 5198 `--emu` with `DAILY_TEST=1 DAILY_TEST_OFF=breach` + the stand-in
files), nothing else running: unit **4,007 / 4,007** · `e2e-breach-daily.mjs` **54 / 54** (sched · loss · return · offline · win · nokey · held ·
unlock · looks · intro at six sizes · 60 fps at 4× CPU: p95 16.8 ms, 0.2 % over 20 ms) · `daily-breach` **11 / 11** · the ten other daily suites
(drop 16 · freefall 12 · glow 10 · highrise 19 · jaywalk 9 · module 24 · places 6 · release 13 · sideways 10 · week 9 — highrise + release now open the
pairs in their own test env: their fixed test days fall on BREACH days since the switch) · rules **136 / 136** · `/api` server **108 / 108** · the
cloud's other emulator suites (progression 10 · sightings 7 · lab 2 · vault-2b 3 · vault-2c 3 · password 12 · coastclear 18 · friends 11 · holdem 22)
· the lab's E2E **216 / 216** · /breach-test **33 / 33** · smoke **42 / 42** (THE PAGES LOAD — Chromium + WebKit, /breach-lab + /breach-test).

THE CLOUD: GREEN — tests run 50638301806 (the unit shards + rules + /api + smoke) + deploy-watch 50638301913 on c02fc040. The live site checked by static GETs only: /, /breach-lab + /breach-test 200 (the playtest closes by itself at 4 am Mon Dec 21), assets/breach/intro.mp4 + assets/vault/br/it-sees-you.webp + js/games/breach/daily-run.js + js/ui/notice.js served, alt-pairs.js says BREACH_SWITCH d20261221, daily.js carries THE GO. Every server this pass started was stopped (the emulators, :5197, :5198 — the owner's :5190 left running).
