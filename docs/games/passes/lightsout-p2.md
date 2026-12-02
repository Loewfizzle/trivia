# LIGHTS OUT — P2: NET FEEL (Dec 2 2026 — own-trooper prediction + rollback; still no art)

The owner's first real-network run (his iPhone, home Wi-Fi, the live database, + 2 bots on the same phone) put P1 at delay 4 over the
line: 3.19 stalls a minute, the longest 1.8 s, and it FELT "clunky / slowly responsive". His call: a NET FEEL pass before the model check
(`docs/games/plan.md` "LIGHTS OUT" — the new pass plan). **THE FEEL RULE: your OWN trooper always answers your thumb at once (the next
frame), whatever the network does; freezes are the last resort.** The game's doc: `docs/lightsout.md` ("THE FEEL RULE" · "THE INSTANT OWN
TROOPER" · "ROLLBACK" · "THE WAIT CLASSES" · "THE NUMBERS").

**RE-PUBLISH: NO** — `database.rules.json` is untouched. (The chosen input delay is 1 tick; the rules take 2 … 8 in `meta.d`. The delay is
each phone's own number — the log does not care which delay a seat samples at — so `meta.d` simply keeps what the rules take.)

## WHAT WAS BUILT
- **Group 1 — THE INSTANT OWN TROOPER** (`feel.js` — view-only, pure; `engine.js#moveTrooper` = the tick's own `walk()`, exported): the
  view draws the player's own trooper from the world it draws + the player's own PENDING inputs re-applied on a scratch copy + the thumb's
  direction now. When the truth disagrees (downed, idle) it eases over ≤ 150 ms (a big gap snaps). The own shots + the aim line start from
  the DRAWN trooper. `?predict=0` = off.
- **Group 2 — ROLLBACK** (`lockstep.js#predict` — pure; the engine untouched): the CONFIRMED world is P1's, unchanged; THE PICTURE's world
  runs ahead of it to the clock on predicted inputs (a known slot = real · own seat = the real input · a missing slot = that seat's last
  move); a wrong guess → the snapshot before it restored + the rest run again in the same call; a ring of snapshots made once (zero
  garbage); THE MAX ROLLBACK WINDOW — past it the old STALL rule. Hashes, idle / wake, the end, the server's replay read ONLY the confirmed
  world. The view eases every other trooper + alien a correction moves.
- **Group 3 — THE HONEST MEASURE** (`net.js` · the lab · `lightsout-measure.mjs`): every wait of the confirmed world CLASSIFIED (OWN ACK ·
  REMOTE · THROTTLED; `all late` = every seat's slot missing at once); FREEZES (a wait rollback could not cover) apart from ROLLBACKS; THE
  NET PANEL's new lines (all fit a 390 pt phone); the thumb meter (`THUMB`: thumb → the drawn trooper moves, measured on the device);
  the re-run bench (`RE-RUN … window`); a real second device (the room's JOIN LINK; every other seat's line); `?spike=N`;
  `?rollback=0 / N`; the measure tool's `--rollback --spike --delay` + the hang log.
- **Group 4 — PROVE + DOCUMENT**: `docs/lightsout.md` "THE PROOFS".

## THE CALLS THIS PASS MADE (each follows the prompt's rule or a pattern the project already uses — yours to overrule)
1. **THE INPUT DELAY = 1 tick (50 ms)** — the prompt's rule ("the lowest delay that keeps rollbacks shallow: p95 depth ≤ 4 ticks"),
   measured on the real database at 1 / 2 / 3 / 4 (delay 2's first session never ended — FOUND ON THE WAY — and ran again): at delay 1
   a rollback is 2 ticks deep at p50 AND at p95. It is a tuning number (`NET.delay`).
2. **THE MAX ROLLBACK WINDOW = 30 ticks (1.5 s), not the 10 it started at.** The real hangs are ~1.2 s long (p50), far past a 500 ms
   window: measured side by side at delay 1, 3 players — window 10 → 1.75 freezes a minute · 20 → 0.98 · 30 → 0.19. THE PASS LINE is
   "under 1 a minute", the lever is this one number, and its cost is nothing (0.6 ms for all 30 ticks at the alien cap on a 4× throttled
   CPU). `?rollback=10` on your phone feels the difference. The price of a longer window: a seat whose line hangs for a second is drawn
   walking its last direction that long, then eased / snapped to where it really went.
3. **The delay is each phone's own number; the rules are NOT changed.** Delay 1 is under the rules' floor for `meta.d` (2). Nothing in
   lockstep needs the seats to share a delay (a slot is a slot), so `meta.d` keeps what the rules take and a phone's delay = the lab's
   `?delay=`, else the room's `meta.d` when its host set one above the floor, else `NET.delay`.
4. **"Its last known input (move + lock-on)"**: a guess repeats the last known MOVE; the lock-on is kept by the state itself — a lock-on
   half is never repeated (two equal halves would be a new, wrong lock-on).
5. **A FREEZE and P1's STALL are one counter**: the picture's world a whole tick or more behind the clock. Without rollback the picture is
   the confirmed world, so the number is P1's stall number — the A/B is one column.
6. **THROTTLED is known for this phone and for the seats that tell it** (the lab's bots, through the page). A remote REAL device's late
   chunk is REMOTE here; that device's own panel names its own late timers. (No numbers travel between devices: the database holds the
   input log and nothing else, and no rule was added for a stats channel.)
7. **A measured session's bots GIVE UP** (walk into the aliens, round a box when stuck) instead of standing still at the session's time.
8. The lab's own trooper for the BOT BRAIN (`?auto=1`) blends its last sampled tick in (a bot has no thumb to read ahead).
9. `bot.js`, the lab and a bot's worker read THE PICTURE's world (what a thumb sees), never the confirmed one — inputs are just bytes.

## THE NUMBERS
The full tables: `docs/lightsout.md` "THE NUMBERS — P2". The real database, from the Beelink (wired); sessions that are compared ran
side by side; 10 minutes each:

| | 2 players | 3 players | 4 players |
| --- | --- | --- | --- |
| **FREEZES a minute — delay 1, rollback ON (window 30)** | **0** | **0** | **0** |
| … the same with `--spike=1` (1 chunk write in 1,000 hung 150–600 ms on top) | **0.05** (one, 52 ms) | **0** | **0** |
| FREEZES a minute — delay 1, rollback OFF | 568 | 565 | 560 |
| … with `--spike=1` | 567 | 560 | 550 |
| FREEZES (= P1's stalls) a minute — delay 4, rollback OFF = P1 | 2.81 | 3.27 | 3.77 |
| rollbacks a minute (delay 1, ON) · depth p50 / p95 · the deepest | 523 · 2 / 2 · 27 | 167 · 2 / 2 · 27 | 423 · 2 / 2 · 28 |
| a re-run in the live sessions: average · worst | 0.017 · 0.6 ms | 0.019 · 0.6 ms | 0.026 · 0.9 ms |
| the line's own hangs (≥ 250 ms) a minute in the room · length p50 | 2.3 · 1.1 s | 2.2 · 1.1 s | 2.4 · 1.0 s |
| desyncs · replay = live | 0 · every run | 0 · every run | 0 · every run |
| writes / s · MB down / hour (rollback sends nothing: P1's) | 24 · 13 | 36 · 31 | 48 · 55 |

- **Rollback OFF at delay 1 is not a real option** (the confirmed world is a round trip late on every slot — ~565 freezes a minute):
  delay 1 exists only WITH rollback. The honest OFF is P1's own setup, the third pair of rows — what the owner's phone ran (3.19 a minute).
- **THE DELAY** (rollback on, 3 players): depth p50 / p95 at delay 1 = 2 / 2 ticks (290 rollbacks a minute) · delay 2 = 1 / 1 (153) ·
  delay 3 = 8 / 10–20 (5–9: only the hangs) · delay 4 = 8 / 10 (6). **Chosen: 1** — the lowest, p95 2 ≤ 4.
- **THE WINDOW** (delay 1, 3 players, side by side): 10 ticks → 1.75 freezes a minute (the longest 1,121 ms) · 20 → 0.98 (609 ms) ·
  **30 → 0.19** (117 ms). **Chosen: 30.**
- **THE RE-RUN's COST** — the deepest rollback (all 30 ticks) with the alien pool full (64): **0.63 ms in Chromium under a 4× CPU
  throttle** (0.82 ms for 40 ticks); 0.16–0.27 ms unthrottled. A frame is 16.7 ms. On the owner's iPhone: the NET panel's `RE-RUN … window` line.
- **THE THUMB** — a thumb starts to move → the DRAWN own trooper moves (the lab's own meter; Chromium, real key presses): **p50 13 ms ·
  p95 16 ms** at delay 1 (10 / 15 at delay 4), every time before the world's own trooper moved; `?predict=0` at delay 4: 226 ms.
- **THE HANGS**: ~2 a minute, a second long, EVERY seat late at once — one session alone shows them like nine side by side; a ping of
  the path beside it is clean (16–30 ms, 1 of 180 lost); no bot's timer was late (0). Every socket this machine holds to the database
  stalls together: the socket's recovery from a lost packet, or the database — NOT pinned down. The owner's phone showed the same shape.
- 25 live sessions measured to their end (~3.4 hours of matches, ~156,000 hashes compared): 0 desyncs, every replay = its live run. Two
  more never ended (FOUND ON THE WAY) and were not read.
- 2,000 seeds × whole runs: rollback (heard late, with spikes past the window) ends on plain lockstep's final hash + hash log, every seed.

## THE PASS / FAIL LINE
PASS = 0 desyncs · replay = live every time · your own trooper answers the next frame (measured) · FREEZES under 1 a minute on the
live measure at the chosen delay (rollbacks don't count).
- **0 desyncs: PASS** — the seeds, three JavaScript engines, the emulators, 25 live sessions.
- **Replay = live: PASS** — every run, on the phone; the server's replay on the emulators (the lab's E2E + `server.test.mjs`).
- **The own trooper answers the next frame: PASS in Chromium** — thumb → drawn move p95 16 ms (a frame = 16.7 ms), before the world's.
  The owner's iPhone shows its own number (`THUMB`).
- **FREEZES at delay 1: PASS — 0 · 0 · 0 a minute** (2 / 3 / 4 players, 10 minutes each; with `--spike=1`: 0.05 · 0 · 0) against P1's
  2.81 · 3.27 · 3.77 beside it. **With the window the prompt started at (10 ticks) this line FAILED: 1.75 a minute** — the hangs are a
  second long. The lever was the window (10 → 30); the next one, if the owner's own line hangs longer than 1.5 s: `?rollback=40` (2 s,
  0.82 ms a re-run under the throttle), then finding what stalls every socket.
- **NOT proven here:** the owner's own phone + Wi-Fi; a room of real devices on different lines (every bot here shares one line, so a
  hang hits all of them at once — on separate lines one seat hangs while the others play on, and its trooper is the one that is guessed).

## FOUND ON THE WAY
- **A measured session could never end:** P1's bots stood still at the session's time; a kiting run whose aliens push at the far side of a
  box (the stand-off P1 named) then lasted to THE CEILING. The live delay-2 trial and one window-10 trial ran to the tool's timeout. The
  bots now give up by walking at the nearest alien, round a box when dead against it.
- **The seat a wait is blamed on is the FIRST one missing** (`lockstep.js#stall` walks the seats in order). When every seat is late at
  once, that is seat 0 — on the owner's phone, his own seat ("5 of 8 waits on the OWN seat"). `all late` now counts those apart.
- A correction read off at the tick the picture was ON (not after a step) was missing when the confirmed world caught the picture up
  exactly — found by the unit test of the correction arrays, fixed before any browser saw it.
- A panel line that wraps on a 390 pt phone is not readable: every line was cut to ≤ 52 characters and the E2E now checks that no line wraps.

## WHAT RAN (the Beelink, locally)
| suite | result |
| --- | --- |
| `node --test tests/*.test.mjs` (the unit suite — 26 new cases: `lightsout-rollback-1…4` · `lightsout-feel` · the net's BOTH-ways + P2 cases · the lab's) | 3,202 / 3,202 |
| `rules.test.mjs` (the emulators — the rules are untouched) | 121 / 121 |
| `server.test.mjs` (the emulators — the server's replay runs the changed `lockstep.js`: THE CEILING printed: the replay 33.9 ms, read + replay 129 ms) | 84 / 84 |
| `e2e-smoke.mjs` (THE PAGES LOAD: `/lightsout-lab` in Chromium + WebKit) | 29 / 29 |
| `lightsout-lab.mjs` (the lab on the emulators, rollback ON: run · desync · drop · wake · away · refresh + a real second device · delay · phone · **feel · rollback · bench**) | 72 / 72 |
| `lightsout-cross.mjs` (Node = Chromium = WebKit: 300 seeds + two recorded logs + **the rollback sweep, 60 seeds**) | 7 / 7 |
| `lightsout-measure.mjs` (the emulators, 2 / 3 / 4 bots, delay 1, rollback 30) | CLEAN: 0 freezes, 0 desyncs, every replay = its live run (phone + server) |
| `lightsout-measure.mjs --live` (the real database — 25 sessions to their end) | CLEAN in every one: 0 desyncs, every replay = its live run |

No harbor group touched (no city file changed). `scripts/serve.mjs` now serves `.mjs` as JavaScript (the cross check imports a test
fixture into the page). The screenshots: `Downloads/NEON/lightsout-p2/`. The servers this pass started (the emulators + `serve.mjs --emu`
on 5173) were stopped at its end; the owner's preview server on 5190 was left running.

## OPEN FOR BEN
1. **YOUR iPHONE** — the links are in the summary: the default (delay 1, rollback 30, predict on) against the old way
   (`?predict=0&rollback=0&delay=4`), the NET panel's `FREEZES` / `ROLLBACKS` / `THUMB` / `RE-RUN … window` lines.
2. **THE WINDOW IS 30, NOT 10** (call 2 above) — yours to overrule: `?rollback=10` feels the one you named.
3. **THE HANGS' CAUSE is not pinned down** (every socket stalls about a second, ~2 times a minute — here and on your phone). It does not
   block the game any more; it is worth knowing before the go-live (a second device on another line would tell the line from the database).
4. **19 matches of this pass's live sessions are still in the database under `lo/`** (a few MB; P1's tool never removed a
   session's last match — fixed during the pass: the last 8 sessions removed theirs). Only a match's host can remove it and those hosts
   were throwaway sign-ins: Firebase console → Realtime Database → delete the node `lo` (only the lab uses it; not while you play), or
   leave it for the go-live pass's sweep.
5. The calls listed above — yours to overrule.

## THE CLOUD + THE DEPLOY (after the tagged push, 6a9ec30b)
- GitHub's `tests` run 46970873142: **green** — both jobs (unit + whole-match simulations 6 m 20 s · rules + /api + smoke 7 m 41 s): unit
  3,202 / 3,202, rules 121 / 121, `/api` 84 / 84 (THE CEILING on the cloud's runner: the replay 55 ms, read + replay 110 ms — the server's
  replay runs the changed `lockstep.js`, unchanged in what it answers). `harbor`: skipped (a game pass). One cloud run, not re-run.
- Vercel: success. THE LIVE CHECK, read-only (nothing played, nothing written): `https://www.neonspeakeasy.com/lightsout-lab` answers 200;
  `js/games/lightsout/feel.js` · `lab-bench.js` · `lockstep.js` are served; `tuning.js` carries `delay: 1` + `rollback: 30`; the lobby reads
  "LIGHTS OUT · P2".
- The servers this pass started (the emulators + `serve.mjs --emu`) are stopped; the owner's preview server on 5190 was left running.
