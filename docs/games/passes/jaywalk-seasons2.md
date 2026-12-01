# JAYWALK SEASONS 2 — the fixes · the inbox · the tap follow-ups · the bottom band · one calendar · Halloween · spring · July 4 (Nov 30, 2026)

The owner's decisions: `docs/games/plan.md` "JAYWALK — SEASONS 2". How it works: `docs/jaywalk.md` "SEASONS 2". Every season is a VIEW: no course, hit, tuning, proof, replay or server
file knows one (the replay hashes are identical on and off — `tests/jaywalk-seasons2.test.mjs`).

**RE-PUBLISH: nothing** (no rules change).

## THE FIXES
- **The gold** (`daily-note.js`, pure): NEW DAILY BEST only on the try whose lanes ARE the day's best; a worse later try says DAILY BEST · N LANES (and no second line repeats it).
- **The daily sheet's load error**: "Couldn’t load your run — try again in a minute."
- **SUNRISE** to +12° (`daylook.js#BANDS`).
- **A HELD RUN SAYS SO**: `api/report.js` marks the held player's OWN outcome (`hd: 1`, kept with the result); JAYWALK's solo + match end screens show YOUR SCORE IS BEING CHECKED under
  YOUR BEST / the lanes — the daily card's words + style, one line, nothing scrolls at 375 × 667.

## THE INBOX — the three "TO JAYWALK — NEXT PASS" entries, all closed
- **The match end grace** 4 → 9 s: THE MOTHERSHIP fixture on a 5 s-late line = 2,039 lanes at 4 s, 2,043 (all of them) at 9 s; the same judge on the host and the server.
- **The old daily page** sends the course version and plays the try's. Its LOCAL judge had been dead since J2 too (`process is not defined` — the server file reads its env): fixed.
- **The flaky daily bots**: the suite's daily secret is pinned — 6 / 6 runs green in a row.

## THE TAP FOLLOW-UPS
- The meter timed a REFUSED hop as the next tap's hop (anything inside 400 ms — the owner's 383): a bump clears the sample now, and the worst tap names its lane ("worst 35 ms @ L45").
- **THE AREA-ARRIVAL CHECK** (`jaywalk-arrival-tap.mjs`: real taps through lanes 44 → 58, the page throttled) — nothing delays a hop at THE DOCKS' gate, nothing was changed there:

| lift → the kid moving, avg / p95 / worst ms | lanes 48–52 | the other lanes |
| --- | --- | --- |
| WebKit, + 12 ms burnt a frame (14 gates) | 29 / 45 / 46 | 33 / 46 / 56 |
| Chromium, 4× CPU (9 gates) | 14 / 29 / 32 | 15 / 31 / 34 |

  A frame at lanes 49–51: worst 16.9 ms (Chromium 4×). The banner was up in 450–1,300 frames: never under a touch point (pointer-events none).

## THE BOTTOM BAND
Two things made it: a screen-space gradient 17 % tall, and the blackout itself — at its 5-lane leash it lay across the bottom 12 % of the screen. The gradient is 5 % now; the wall is DRAWN
up to 1.7 lanes lower at its leash and exactly the rules' wall from 2.5 lanes behind the kid. The camera is untouched. The dark still climbs when he stands still: that is the blackout
itself. Checked at 390 × 844, 430 × 932, 375 × 667 (and as Safari's shorter page), day + night, in the lab and in the real game's E2E shots.

## THE SEASONS
The calendar: `docs/jaywalk.md` "SEASONS 2". Halloween's window is the city timetable's `holidays` row (a copy a test holds equal, day by day for three years); spring and July 4 are
JAYWALK's own. The Halloween pack = 57 KB of models + its own code (≤ 150 KB with the core), fetched in its window only. Draw calls: Halloween's worst scene 71 of 96 (tier 2), 38 of 64
(tiers 1 / 0). Start bundle: 527 of 530 KB (long notes moved verbatim to `docs/games/jaywalk-notes.md`).

## THE SPEED (Oct 31 night — full jack-o'-lanterns, fog, autumn — against a plain Nov 25 night; the Beelink, NOT an iPhone)
| | Nov 25 | Oct 31 |
| --- | --- | --- |
| Chromium 4×, tier 2, ≈ 2,395 frames: worst · BIG (> 33 ms) · at the gate (49–51) | 33–50 · 3–5 · 16.9 | 50 · 6–7 · 16.9 |
| WebKit throttled (software GL), ≈ 827 frames: average · worst · at the gate | 72.6 · 115 · 96 | 72.4 · 106 · 104 |

The one 50 ms frame is at lane 44 in both: the rig's own jump there.

## CALLS I MADE (yours to overrule)
1. Gravestones replace EVERY blocked play cell's prop in the last week, the round trees in them too (your words: the static lane props). The edges keep their trees.
2. The pumpkins' orange is richer than the kit's (its dusty clay read brown at night).
3. The pumpkin head replaces the kid's head + cap whole; every kid in a match wears it, as the Santa hat. The player's colour stays on his shirt + his ring.
4. The wall drawn lower at its leash (above). 5. The blooming planters = five small flowers over the bush (one draw, built in code).
6. `&season=` in the lab also takes autumn · christmas · newyear, and `&game=1` hides the lab's own bars.
7. A test-only fix found on the way: the match suite's own judge had the copycat check on against its scripted bots (two greedy bots on one short course are a copy): off there, as the suite already does on the server.

## TESTS
Unit 3,082 · /api server.test 83 · daily-jaywalk 8 (× 6 in a row) · e2e-jaywalk 123 · e2e-jaywalk-match 124 · e2e-jaywalk-daily ALL GREEN · e2e-jaywalk-daily-run 90 · the season dates
(`JW_DAY`, e2e-jaywalk 124 each): Oct 5 · Oct 26 · Oct 31 · Nov 25 · Dec 24 · Dec 31 · Apr 20 · May 10 · Jul 4 · match on Oct 26 + Oct 31 125 each · jaywalk-held 16 · smoke. Not run: rules.test
(no rules file touched). Re-runs: the match once (a bot died early on its course), Dec 31 once (the fake gamepad's press), Oct 26's match once (call 7) — green each time.

## OPEN FOR BEN
1. **YOUR iPHONE**: the bottom band in the real game, and the tap meter (a screenshot of one 10 S TEST through THE DOCKS) — nothing here ran on an iPhone.
2. The Oct 31 look is Oct 2027's first live one (this Halloween is past): nothing to do, the links show it.
