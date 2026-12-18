# HIGH RISE — FUN PASS A: THE COMEBACK + THE TWISTS (Dec 17–18 2026)

The brief: the owner's prompt ("friends call HIGH RISE stressful and repetitive — keep the runaway-train panic, give it a way back and variety").
The owner's decisions: `docs/games/plan.md` "HIGH RISE — FUN PASS A" (STEP 0, 80b8697a). The rules + the look in full: `docs/highrise.md`
"FUN PASS A — THE COMEBACK + THE TWISTS". Commits: 80b8697a (STEP 0) · a75483c4 (GROUPS 1–4) · 38cfdda8 (the server + browser tests) · 44b13afa
(the fresh-eyes review's fixes) · the final push (this log, the final tests).

**RE-PUBLISH: NO** — no rules change (a twist row's id `tw-gold` / `tw-wide` / `tw-night` fits the published `rs` pattern `[a-z0-9-]{1,16}`). THE
SECURITY PASS's file (`Downloads\NEON\database.rules.dec17-hrbound.json`) is still owed if it was not published yet.

## OPEN FOR BEN
1. **Nothing to publish** (above). Every call below was made as the brief allowed and is named — change any with one line.
2. **The numbers the sims set** (yours to move): THE COMEBACK's thin line **3,300 units** (a third of the start — 2,500 … 5,000 move a good player's
   median by only ±3 floors: the line sets how OFTEN the comeback fires) · WIDE LOAD **14,000** units (1.4 ×) + the slide **120 → 76** ticks a
   sweep (a good player even with plain, a sloppy one +13 %, runs ≈ 12 % shorter) · GOLD every **10th** floor (the brief's).
3. **NIGHT SHIFT by day = A STORM** (the brief left it to me): a slate blue-grey sky, the tower in the storm's shadow, the last floors' rims + your slab
   bright — never black at noon.
4. **THE COMEBACK's words:** the flare + comeback-flare.mp3 at EVERY comeback grow-back; the announcer's COMEBACK! once a streak (a cut re-arms it) —
   five in a row would have drowned the lane. A comeback grow grows the DROP's axis (the engine's grow-back rule) — it can be the slab's wider side
   (the review's #6: kept, the comeback is a grow-back like any other).
5. **THE DAILY's day line:** twists from **Mon Dec 21, 4 am New York** (this pass ships before it). The daily's COMEBACK starts with its twists
   (one rule set a day — the days before stay endless); solo + matches have it from the deploy.
6. **THE DAILY's points:** THE RESCORE's curves (from Dec 21) kept — on the sims a median player's points move ≤ 3 on a twist day (good σ 25: plain
   71 · GOLD 74 · WIDE 70 · NIGHT 72; sloppy: 26 → 28 on WIDE). No twist needs its own curve.
7. **Named residuals (the review's, low):** (a) a modified HOST can re-roll match ids to pick the twist it likes (`twistPick` = room + match id —
   the card must name the twist before GO, so the first GO can't be mixed in); no board gain — a twisted run never reaches TALLEST TOWER. (b) the
   deploy's own hour: a phone still on the old build names `endless` in a new match — its node is refused (the new rows win), and an old-build HOST's
   podium refuses the new phones while the server counts them (transient, the same as ENDLESS's switch-over). (c) a 2-player TWIST MODE match whose
   room has moved on AND whose host changed HIGH RISE's mode before the report: the server can't read the match's own row any more, a tie goes by GO
   order (the griefer only gains a plain run, which is a fair plain run).
8. **THE BOOT's js/games line 30 → 31 KB** (a named raise, `tests/cartridge.test.mjs`): the MODE option in `metas.js` (+0.34 KB, its words trimmed).
9. **The WIDE twist's ceiling margin:** the perfect-timing machine's best is 1,279 floors (2,000 seeds) — under THE CEILING (1,500), a smaller margin
   than endless's 1.8 ×; only a script plays like that (THE HOLD catches it), a human-like σ 5 tops out at 630.

## THE START
- **NO RED IS EVER CARRIED:** `gh run list` — `tests` green on the last three pushes; the last `harbor` run's red (`lobbyfix2`, 1be3a7d2) was fixed at
  47ce10ba and confirmed by THE RESCORE's GROUP 0; nothing of the city is touched here.
- **THE INBOX:** nothing open for HIGH RISE (THE WAKE WITHOUT FRAMES' HIGH RISE half was done by THE SECURITY PASS; JAYWALK's half stays JAYWALK's).
  Re-read after every commit and before the final tests: nothing new.
- **THE LAB FEEDS EVERY PASS:** `scripts/lab-export.mjs` against the live site — 242 marks, no FIX open (the timestamp-only change not committed).
- **YOUR OWN SERVERS:** Ben's :5190 left alone. Started: the emulators, `serve.mjs 5173 --emu`, `DAILY_TEST=1 DAILY_TEST_OFF=highrise serve.mjs 5176
  --emu`, `HR_TWIST=wide DAILY_TEST=1 DAILY_TEST_OFF=highrise serve.mjs 5177 --emu`, `HR_MARK_AT=0 DAILY_TEST=1 DAILY_TEST_OFF=highrise serve.mjs 5175
  --emu`, `DAILY_TEST=1 serve.mjs 5178 --emu` — all stopped at the end (below).

## GROUP 1 — THE RULES (rules.js — four NEW rows; every older row replays to the tick)
- `comeback` (RULES_DEFAULT) · `tw-gold` · `tw-wide` · `tw-night` — each twist its own row, so the run's recorded `rs` IS its twist; the judge refuses
  a row it does not know. The engine: `isThin` (the TOP slab's thinner side under `cbLine`) → grow-back from the 4th perfect in a row; `isGold`
  (every 10th floor) → a perfect grows at once; ONE grow a drop (one test: streak's · comeback's · gold's). Old rows: no new field is read, the event
  shapes unchanged — `tests/highrise-engine` / `-rules` / `-endless` digests unchanged.
- **THE SIMS** (`node scripts/highrise-sim.mjs --fun 2000` · `--daily`; the tables: `Downloads\NEON\highrise-fun-a\sims-match.md` · `sims-daily.md`),
  floors p50 (p10–p90) in a match:

  | player | endless (today) | comeback | gold | wide | night |
  | --- | --- | --- | --- | --- | --- |
  | sloppy σ 60 | 31 (22–40) | 31 (23–40) | 31 (23–41) | 35 (28–44) | 30 (23–40) |
  | casual σ 40 | 55 (43–68) | 56 (42–70) | 58 (44–74) | 60 (47–74) | 56 (43–71) |
  | good σ 25 | 124 (102–152) | 129 (108–158) | 134 (112–166) | 123 (102–155) | 128 (106–157) |
  | near-perfect σ 10 | 383 (360–399) | 386 (364–400) | 389 (368–402) | 372 (360–387) | 387 (364–400) |
  | σ 5 | 446 (428–471) | 450 (429–483) | 456 (432–492) | 460 (433–501) | 450 (429–481) |
  | the machine (best) | 728 | 1,046 | 938 | 1,279 | 900 |

  A good player's thin spells now come back 31 % of the time (endless 10 %) — ≈ 3.9 comeback flares a run; the run lengths: good 2:20 → 2:24
  (comeback), 2:05 (wide). THE CEILING stays out of reach for every row; a ceiling run's writes (1,500 taps + 7 marks) stay under 2,000.
- **ANTI-CHEAT** (`node scripts/highrise-hold-sim.mjs 4000 --rules=<row>` · `--copy 60 --rules=<row>`; the tables: `hold-<row>.md` · `copy-<row>.md`):
  THE HOLD — **0 honest bots held** of 4,000 a player a mode on every new row; every script held (perfect · late · coin · slip · window 100 % · jit1
  99.0–99.3 %); THE COPYCAT — 0 of 6,720 honest pairs a row, every ± 0 / ± 1 copy of 60+ floors called. **No line moved.**

## GROUP 2 — THE COMEBACK's LOOK + SOUND · GROUP 3 — THE TWISTS' LOOK + THE START MESSAGE
- The flare (a brighter, whiter swell), a mint pulse running up the tower's edges, a wide mint ring + a spark burst off the slab's corners (a job,
  the frame after the landing; by tier; none with reduced motion), COMEBACK!; GOLD's polished-metal slab (a glint sweeping across it) sliding in gold
  and staying gold when landed perfect, GOLD!; WIDE LOAD drawn from its edges (the building under the tower its row's width); NIGHT SHIFT's dark
  tower / the day's storm; THE START MESSAGE (`twistcard.js`) — the HUD's number + the match's welcome sign step aside under it.
- THE SOUNDS: the owner's four A picks, CC0, re-encoded to the game's format (MPEG-1 Layer III, 44.1 kHz, mono, no tag — the delivered files carried
  ID3 tags + stereo), 61 KB together, LAZY (never in the preload / START's wait), credited (`audio/highrise/CREDITS.md` + the CREDITS sheet).
- **THE LOOK CHECK** (`tests/integration/highrise-play.mjs --fun`: 77 / 77 — every twist's card at 375 × 667 · 390 × 844 · 402 × 874 (the match's
  card) · 430 × 932 · 1440 × 900 by night + 375 / 390 by day, inside the screen; the comeback flare / pulse / after; gold sliding / perfect / in the
  tower; wide + night mid-run; both looks). Shots: `Downloads\NEON\highrise-fun-a\shots2\`. Refined twice: the card over the HUD's "0" (the HUD now
  steps aside, the plate opaque), the thin start (`&thin=1`), the gold slider (flat yellow → the landed slab's metal), the building under WIDE LOAD
  (its row's width), the day flare's ring (smaller by day), the match count's welcome sign under the card.
- **60 fps MEASURED** (`highrise-play.mjs --perf`, PERF_Q per row): tw-gold · tw-night · tw-wide · comeback — every tier, 1× and 4× CPU: 60.0 fps,
  p95 ≤ 17.2 ms, worst ≤ 18.1 ms (72 / 72).

## GROUP 4 — WHERE IT PLAYS
- THE DAILY: `held.js#dayRules` → the day's twist row from d20261221 (`logic.js#dayTwist` — never the same twist two days running; 2 years checked);
  the ticket ("GOLD FLOORS · ONE SHOT" / "FLOOR 47 · GOLD FLOORS" — the server's `today.tw`), DAILY TWIST at the day's first START only, the end card
  ("HIGH RISE · GOLD FLOORS"), SHARE TODAY + THE BIG FIVE ("GOLD FLOORS · 32 PERFECTS" — the server's share inputs carry `tw`).
- MATCHES: the host's MODE (NORMAL · TWIST MODE, a room of 2+) → `logic.js#matchRow`; every phone the same twist; the card on every phone at the count.
- THE BOARDS — at the server: `serverRow` `tw` → no record / week / AVERAGE / card (match, solo room, lone room), a held one's release writes none,
  a twisted day's run never credited (`dailyRun(gid, r, day)`). Tests: `tests/highrise-fun-a.test.mjs` (the pure paths) · `server.test.mjs` "HIGH RISE
  S4B → THE GO-LIVE" (a TWIST MODE match counted, TALLEST TOWER untouched) · `daily-highrise.test.mjs` "FUN PASS A — A TWISTED DAY" (HR_TWIST — the
  emulators' switch) · `e2e-highrise-match --fast` (a real TWIST MODE match) · `e2e-highrise-daily` with HR_TWIST (a real twisted day).
- HOW TO PLAY: + "COMEBACK: thin? After 3 PERFECTS it GROWS BACK." · "TWISTS: in TWIST MODE matches and every DAILY."

## THE FRESH-EYES REVIEW (a subagent on the diff — fun AND fairness)
Found + FIXED (44b13afa): **(1)** a 2-player match: a modified phone GOing 2 s early named another new row and won the tie by GO order — voiding the
honest player → a match's new rows are now ONLY THE COMEBACK + ITS OWN twist (`matchCands`), and a tie goes to the match's own row (the host's MODE),
never GO order; **(2)** no `rs` landed at all → the server judged a TWIST MODE match as plain (a NIGHT SHIFT run would have reached TALLEST TOWER) →
the server reads the match's own row from the room (`api/_lib/highrise.js#matchWant` — its game's settings, else the room's stored pick); **(3)** an
old match with no `rs` anywhere would have replayed on the new row → before COMEBACK_AT it stays endless. Named, not fixed: #4 the deploy-hour mixed
builds, #5 the host's match-id re-roll, #6 the flare on the wider axis (OPEN FOR BEN 4 + 7). No fairness hole found in the credit paths (match,
lone room, daily credit, THE RECOUNT, a held run's release).

## THE FINAL TESTS
All green, locally on the Beelink (the cloud's `[ci]` run on the push): **unit 3,864 / 3,864** · **rules 136** · **/api 107** (+ the TWIST MODE
match report) · **daily-highrise 19** (+ the twisted day) · **e2e-highrise 132** (solo, full) · **e2e-highrise-match 72** (full) + **44** (`--fast`,
+ the real TWIST MODE match) · **e2e-highrise-daily 40** (plain) + **47** (HR_TWIST=wide — the twisted day) · **e2e-highrise-daily-b 25** · **e2e-highrise-hold
51** (Chromium 1× / 4× / 6× + WebKit) · **e2e-freefall-daily 72** (the shared daily code) · **smoke 38** · **highrise-play 254** (the test page, whole) +
**77** (`--fun`, the look) + **72** (`--perf` × 4 rows: 60 fps, every tier, 1× + 4× CPU) · **highrise-alloc 12** (zero garbage in play) · the sims +
THE HOLD + THE COPYCAT on every new row (above).
Three reds found on the way, each fixed at its cause (no line loosened): **(1)** `e2e-highrise-daily-b`'s five tickets were four — TESTS ARE NEVER
DATE-BOUND: COAST CLEAR's slot is GLOW WORDS' on Tue / Thu / Sat; the suite's server needs `DAILY_TEST_PAIR=off` (the project's own switch) — its
header now says so and its in-process actions set it (red before on a GLOW day, 25 / 25 after) · **(2)** `highrise-play`'s "no cards module" pattern
(`cards?\b`) matched the new `twistcard.js` — the pattern now skips it (it still catches every vault / progress card module) · **(3)** the boot's
js/games line (30.3 of 30 KB) — the MODE option, a named raise (OPEN FOR BEN 8). The pinned source tests that read the old code's text were moved to the
new text (the default row `comeback`, `rsMine`, the slab's gold colour, the comeback ring, the thin start), each with its reason in place.
**THE SERVERS:** every server this pass started was stopped at the end (the emulators, serve.mjs on :5173 / :5175 / :5176 / :5177 / :5178 / :5179);
Ben's :5190 preview left running.

## THE REVIEW LINKS (Ben's iPhone — nothing counts on the test page)
- GOLD FLOORS (the daily's card at START): https://neonspeakeasy.com/highrise-play?twist=gold · by day: https://neonspeakeasy.com/highrise-play?twist=gold&look=day
- … near the first gold floor: https://neonspeakeasy.com/highrise-play?twist=gold&floor=8&card=none
- WIDE LOAD: https://neonspeakeasy.com/highrise-play?twist=wide · by day: https://neonspeakeasy.com/highrise-play?twist=wide&look=day
- NIGHT SHIFT: https://neonspeakeasy.com/highrise-play?twist=night · by day (the storm): https://neonspeakeasy.com/highrise-play?twist=night&look=day
- THE COMEBACK (you start THIN — land 4 perfects in a row): https://neonspeakeasy.com/highrise-play?thin=1 · by day: https://neonspeakeasy.com/highrise-play?thin=1&look=day
- THE MATCH's card (TWIST MODE's words): https://neonspeakeasy.com/highrise-play?twist=night&card=match
- A REAL MATCH IN TWIST MODE: https://neonspeakeasy.com → PLAY with a friend → a room → HIGH RISE → MODE: **TWIST MODE** → START (each match a random twist).
- THE DAILY's twist: from Mon Dec 21 on the dailies screen (the ticket names it).
