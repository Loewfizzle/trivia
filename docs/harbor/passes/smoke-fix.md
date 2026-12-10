# THE SMOKE FIX + JAYWALK FIX FIRST — a short City 2.0 pass (Dec 10 2026)

The owner's prompt (Dec 10): the cloud's "rules + /api + smoke" job red on THE LEGENDS PASS's push (78eaf29f — test 83, "jaywalk: the host's own call
record"); a JAYWALK v3 server case (FREEFALL CLOUD FIX's note); and why his 37-night streak didn't earn THE SMOKE TUBE. The inbox had no entry for
this pass. The owner's two Dec 10 lines: docs/games/plan.md "THE SMOKE FIX + JAYWALK FIX FIRST" + docs/progression.md "THE SMOKE FIX".
**RE-PUBLISH: NO** — no database rule changed (`pstats` is server-written; the tests only).

## Step 0
plan.md + progression.md: THE HELD WINNER's JAYWALK fixture was RANDOM, not date-bound; an OUTAGE day neither counts nor breaks THE TRUE RUN (a freeze /
a win-back still break it). Not run: `scripts/lab-export.mjs <live>` (THE LAB FEEDS EVERY PASS) — the prompt allowed ONE live read only (Group 2's);
this pass touched no card art.

## Group 0 — THE HELD WINNER's fixture (the cloud's red, FIXED FIRST)
- **The cause, confirmed** (the fixture search alone, `Downloads\NEON\smoke-fix\logs\proof-old.log`): the JAYWALK seed comes from the clock (the match
  id), and `want` checked only the LANES (U0 > U1 > U2). Call the Winner counts who is still in by TIME. On some courses the honest 2nd is hit EARLY and
  is out BEFORE the 3rd (who stops at 12 lanes and waits for the blackout) — e.g. lanes 200 · 14 · 12, end ticks **e 3508 · 230 · 848** → when the 3rd
  goes out only the held 1st is still in → rem 1 → the bonus callBonus(1) = 0 ≠ callBonus(2) = 0.4. **20 of 250 clocks** red with the old `want`.
- **The fix** (no game rule changed — the judge was right): each game's own end rule is exported unchanged — `callEnds(runs, results)` = scoreCalls'
  `endOf` (jaywalk `logic.js`, freefall + highrise `match.js`; scoreCalls now calls it) — and the fixture also needs the END order the case reads: the
  3rd out first, the 1st + the 2nd both still in at that moment (FREEFALL + HIGH RISE get the same guard — no red seen there, the same blind spot).
  The case runs on a FIXED test clock (`HELD_WINNER_CLOCK` = Wed Dec 2 2026, noon Eastern; the file's clock goes back to where it was after it).
- **The proof** (`hw-proof.mjs` in the scratchpad: the case's own GAMES block + its own `want`, sliced from the test file): **250 clocks × 3 games — 0 red,
  0 "no fixture", at most 5 of the 30 tries** (`proof-fixed.log`); the old `want` on the same 250: JAYWALK 20 red, FREEFALL 0, HIGH RISE 0. Then ONE
  /api run: **89 / 89**.

## Group 1 — JAYWALK v3's /api case (FREEFALL CLOUD FIX's note — docs/jaywalk.md "ENDLESS")
`server.test.mjs` "JAYWALK v3 (ENDLESS) — a MATCH through the report on both sides of THE v3 SWITCH": the course-reading planner (`bot.js#steadyBot`) +
a human-like walker that stops at 12 lanes, on a FIXED clock and the REAL switch (never moved): **v2** (THE FIRST GO an hour before 4 am Dec 3) — the
planner TAKEN at 6:00 (tick 21,600, 353 lanes), the server's row `cv 2 · taken · e 21600`, counted after the cap's grace, BEAM ME UP; **v3** (a day
after) — still in at her tick, out at **tick 24,086** by the wall (435 lanes): at 6:30 the host's director holds the podium and the report answers
**425 still_live** (a host that wrote `final` early gains nothing, nothing counted), the podium at the last out, then counted — the server's row
`cv 3`, its end past 6:00, never taken; BEAM ME UP to the one still in at her tick, never to the walker (out at tick 781). Each side its own pair of
players (the card a first each time).

## Group 2 — WHY THE OWNER'S 37 NIGHTS DIDN'T EARN THE SMOKE TUBE
- **(1) The records — read-only, the owner's only.** The rules keep `pstats/{pid}` owner-only (an `auth` read) and the Beelink holds no login for one
  player's record; the backup token reads a WHOLE node (every player's) — refused by the prompt's line. So the diagnosis read the mini PC's own nightly
  copy of the live database (`C:\Users\benja\NeonBackups\2026-12-10`, taken 4:45 am — before the 9:30 deploy), filtered to the owner's pid (found by
  THE OWNER's OWN GIFT CARD's audit line); nothing of anyone else printed, no secret opened (`ppriv` / `pkeys` / the token never read).
  His record: `st` n **36**, b 36, d **Dec 9**, f 2, h = the 15 days Nov 25 → Dec 9 all played, **no freeze, no win-back, no outage** (`streak/outage` is
  empty); `pstats.m` = 60 keys, Dec 6 → Dec 9 (the 6 h rule proves those four days); counted daily finishes (no `x/`) on **every day Nov 8 → Dec 9**,
  none Nov 4 – 7 (the run began Nov 4: those four days were room matches only, older than every match key — unprovable).
- **Run locally on that copy** (`trueSeedNeeds` → 23 days, `provenDays` → Nov 8 – 24 + Dec 6 – 9): **trueSeed = { t 32, tb 32 }** — the records PROVE 32
  in a row, ≥ 30. Under the deployed code, the profile read would have paid UNBROKEN + the tube. **No day failed.**
- **The cause — the path, not the records.** THE LEGENDS PASS marked the seed done (`st.tg = 1`) in two places that never look the records up:
  (B) a counted DAILY / match AFTER the deploy and BEFORE the first profile read: `streakPlay` seeded from the streak's own 15-day record (t 16 on Dec 10)
  and marked tg 1 — the `me` read then skipped (`!st.tg`) — for good; (C) a `me` read whose look-ups failed: `provenDays(...).catch(() => [])` → t 15 +
  tg 1 — for good. The deploy landed at 9:30 am, inside his usual daily window (Dec 9: 8:55 – 10:50 am) — (B) is the likely one; both end at t 16, and
  his post-deploy `st` can't be read from here to tell them apart. Both are closed.
- **(2) The fix** (`core/streak.js`, `core/progress.js#seedStep`, `api/profile.js`, `api/_lib/true-streak.js`): **`TRUE_PROOF` = 2** — the marker means
  "the server LOOKED THE RECORDS UP", written ONLY by the `me` read after `provenDays` answered. A play before it seeds from its own record as before but
  keeps tg 1 (the read still proves it); a FAILED look-up writes nothing (the next read tries again); a first-ever run is TRUE_PROOF at once (nothing
  before it to prove). DAILIES ids: checked — every daily he finished (password, coastclear, drop, jaywalk, highrise, freefall) is in today's list; GLOW
  WORDS' slot swap changed nothing for him.
- **(3) OUTAGE DAYS (the owner, overruling THE LEGENDS PASS's call):** an outage day (h 3, or a day on the owner's list `streak/outage`) is STEPPED OVER —
  neither counted nor a break — day by day (`streakPlay`: a gap made only of outage days → +1), in the seed (`trueSeed`'s run + its longest run), and in
  the look-ups (`trueSeedNeeds` never asks for one). A freeze (h 2) and WIN IT BACK (h 4) still break it.
- **(4) THE RE-RUN:** every streak below TRUE_PROOF — everyone THE LEGENDS PASS seeded (tg 1), by a play or a read — is proven again ONCE at its next
  profile read, in one transaction (`seedStep` → the award engine → UNBROKEN → THE SMOKE TUBE through the normal unlock path). What a tg-1 streak carried
  since is a floor (the records only add to it); the best never drops; a holder of the tube keeps it (items are never taken).
  **The owner now:** the re-run gives **t 33, tb 33** (Nov 8 → Dec 10 — proven in the anonymised fixture, unit + /api) → **UNBROKEN + THE SMOKE TUBE at
  his next profile read after this deploy** (open the app; CUSTOMIZE → TUBE). Nov 4 – 7 stay unprovable (room matches only) — 33, not 37.
- **(5) Tests:** `tests/smoke-fix.test.mjs` (unit, 4) — the owner's record (`tests/fixtures/smoke-fix-owner.json`: anonymised — the day pattern only, no
  ids / scores, each match key at a fixed hour of its own streak day, the 6 h rule's answer kept) proves 32; the play-first order (tg 1, t 16) → the read
  → 33 + the tube; THE RE-RUN (a carried run a floor, a holder untouched, proven once); the outage rules + a freeze still breaking. `tests/legends.test.mjs`:
  its outage line follows the owner's overrule (t 5, not 2) + tg 1 still looks. `server.test.mjs` "THE SMOKE FIX" (the emulators): his record sealed at
  tg 1 → one read → 33 + UNBROKEN + the tube, never again; an outage on the list in the middle of a run → 35 (without the list 25); a frozen day → 6, no
  tube; a holder (tb 31) with no proof → untouched. THE LEGENDS PASS's seed case: tg 2.

## The tests (the mini PC, local — this pass's own fresh emulators + serve.mjs --emu)
Unit `node --test tests/*.test.mjs` **3,516 / 3,516** (+ `tests/smoke-fix.test.mjs`; the preload graph's size line refreshed — HIGH RISE 514 → 515 KB,
the exported `callEnds`) · on FRESH emulators: smoke **36 / 36** (errors none) · harbor `progress` **6 / 6** · rules **123 / 123** (no rule touched) ·
`/api` `server.test.mjs` **91 / 91** (+ the v3 case + THE SMOKE FIX). Logs: `Downloads\NEON\smoke-fix\logs\`. The full harbor suite: the cloud, on
the tagged push (THE LOCAL TESTING RULE). Every server this pass started was stopped at its end (its emulators + `serve.mjs --emu`; Ben's :5190
preview left running).

## OPEN FOR BEN
1. **RE-PUBLISH: NO.**
2. Your tube arrives at your NEXT profile read after this deploy (open the app — CUSTOMIZE → TUBE): the re-run proves 33 (Nov 8 → Dec 10). Nov 4 – 7 can't
   be proven (room matches only, older than your last 60 match keys) — your true run reads 33, not 37.
3. Everyone THE LEGENDS PASS seeded is proven once more the same way; how many accounts now hold the tube: NOT MEASURED (never the live site) — /admin's
   item counts (`pcount/i/tube-smoke`) show it.
