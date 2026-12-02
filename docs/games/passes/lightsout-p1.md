# LIGHTS OUT — P1: THE NETWORK SPIKE (Dec 2 2026 — no art)

The first pass of a new game (the owner's decisions: `docs/games/plan.md` "LIGHTS OUT"; the game's doc: `docs/lightsout.md`). The question it
answers: **can a co-op horde shooter run as deterministic lockstep over the Realtime Database, with no game server?** Built: the pure engine,
the lockstep net, the server's replay inside the existing `/api/report`, the lab page, and the proofs. **Nothing counts, nothing in the city
names it** — `lightsout` is not in `GAMES`.

**RE-PUBLISH THE DATABASE RULES: YES** — `Downloads/NEON/database.rules.dec2-lightsout.json` (the new top-level `lo/{match}` tree; it also
carries the two changes still owed: JAYWALK ENDLESS's `cv` + HIGH RISE ENDLESS's daily leaf). Nothing in the city breaks before it; **the lab
cannot open a room until it is published** (it says so: "Are the database rules published?").

## WHAT WAS BUILT
- **Group 1 — THE PURE ENGINE** (`js/games/lightsout/engine.js` · `tuning.js` · `rng.js`): 20 ticks a second, integers only (fixed point, 256
  sub-units a point), a direction = one of 16 from an integer table, the dice from the seed, the whole world in typed arrays, `stepInto`
  writes into them (zero garbage), `hashOf` every 10 ticks. The spike's rules: move + slide on boxes, auto-aim / lock-on / auto-fire one test
  gun (real shots), aliens from 3 beam points chasing the nearest standing trooper, touch damage, DOWNED + the 15 s bleed-out + the 3 s
  revive, solo's one SECOND WIND, growing waves with a breather, over when nobody stands, THE CEILING at 30:00.
- **Group 2 — THE LOCKSTEP NET** (`lockstep.js` pure + `net.js` the transport + the rules): `lo/{match}` — `meta` · `n` + `seat/{uid}` · `t0`
  · `in/{seat}/{tick}` · `hb` · `idle/{seat}/{tick}` · `wake` · `h/{seat}/{n}` · `e/{seat}`. THE INPUT DELAY (4 ticks, 2–8), THE STALL
  (never guess — a phone's own chunk counts only once the server acknowledged it), THE IDLE MARKER (first writer wins, validated by the
  rules), THE WAKE (through the log), the catch-up from tick 0, the hash compare + the alarm, the counts.
- **Group 3 — THE SERVER REPLAY** (`api/_lib/lightsout.js` pure, wired as `{ lo: match }` into `api/report.js` — the 8 functions stay 8):
  reads the tree once, replays the log through the same engine, answers its own wave / tick / hash + whether every phone agrees. Writes nothing.
- **Group 4 — THE LAB** (`/lightsout-lab`): the plain canvas at 390 × 844, the floating stick, tap-to-lock, HOST / JOIN by code, ADD A BOT /
  `?bots=N` (a bot = its own anonymous connection in a Web Worker), THE NET PANEL, `?delay` `?desync` `?drop` `?back` `?watch` `?auto` `?mins`.
- **Group 5 — MEASURE + PROVE**: the tests (docs/lightsout.md "THE PROOFS"), the measured sessions, `docs/lightsout.md`.

## THE CALLS THIS PASS MADE (each follows a pattern the project already uses, or the design named in the prompt — yours to overrule)
1. **Paths carry the SEAT, not the uid** (`in/{seat}/…`, not `in/{uid}/…`): the path of every chunk travels to every listener; the seat
   saves ~30 % of a room's download. "Each player writes only their own" is kept by the rules (`seat/{auth.uid}` must be that seat).
2. **A lock-on is two ticks wide.** "One byte = a move + a lock-on id" cannot hold 17 moves × a 64-alien pool; the byte is `move × 15 +
   half`, two halves in a row = an id (196 ids).
3. **The idle marker is keyed by the slot** (`idle/{seat}/{tick}`), not one value a seat: the rules cannot do arithmetic on a key, so "the
   first tick the seat counts as stopped" is proven by exclusion at the same key — a chunk OR a marker, never both. That also made the way
   BACK possible.
4. **THE WAKE** (not in the prompt's list, needed by its "a refresh … then joins live"): a real page reload takes longer than the 3 s idle
   rule more often than not; without a way back a refreshed player could only watch. An idle seat is woken through a playing seat's chunk
   (40 ticks later), so every phone and the server agree on the tick.
5. **Own-ack gating:** a phone runs a tick only once ITS OWN chunk is acknowledged by the server. Without it a phone whose chunk lost the
   race against an idle marker would have played a tick nobody else played.
6. **A heartbeat leaf** (`hb/{seat}`, on a chunk's write once a second): "≥ 3 s of that seat's silence" needs a time the rules can read;
   nobody listens to it (no download).
7. **A STALL = a whole tick (50 ms) or more behind the clock;** a slot that arrives later than due but inside its own tick is LATE, counted
   apart. THE PASS LINE's "stalls a minute" counts STALLS.
8. `lo` = a LIVE node (never in the backup); only the host removes a match; a tree takes writes for 40 minutes.
9. The lab's controller: not wired — `kit/gamepad.js` is a 4-way pad (one move a press); an analog stick comes with the real controls (P3).
10. `firebase.js` gained ONE export (`onChildAdded` — the log must arrive child by child).

## THE NUMBERS
(filled in below — the emulators' sessions, the model, the real database)
The full tables: `docs/lightsout.md` "THE NUMBERS". In short (the Beelink, Dec 2):

| | 2 players | 3 players | 4 players |
| --- | --- | --- | --- |
| writes / s (room) | 24 | 36 | 48 |
| MB down / hour (room) | 12.9 | 30.6 | 55.4 |
| stalls / min at delay 4 — the emulators (a ~5 ms line) | 0 | 0 | 0 |
| round trip p50 / p95 — the emulators | 10 / 20 ms | 10 / 20 ms | 10 / 20 ms |
| desyncs | 0 | 0 | 0 |
| replay = live (phone · server) | every run | every run | every run |
| free plan: rooms at once by connections | 50 | 33 | 25 |
| free plan: ten-minute runs a month by download | 4,760 | 2,000 | 1,100 |

- THE CEILING (30:00, 4 players): the replay 34 ms; read + replay 84 ms on the emulators; the function's limit 15 s.
- 2,000 seeds × whole runs on two engine instances: 0 differ. Node = Chromium = WebKit (JavaScriptCore) on 400 seeds + two recorded logs.
- **THE REAL DATABASE: NOT MEASURED.** The live database refused `lo/` (the rules were not published during the pass — a push asked for it
  at the time the rules were ready; four probes over the pass, each one refused write + three anonymous sign-ins, nothing else touched the live project).

## THE PASS / FAIL LINE
PASS = 0 desyncs, replay = live every time, under 2 stalls a minute at delay 4.
- **0 desyncs: PASS** wherever it could run (the seeds, three JavaScript engines, the emulators, the lab's E2E).
- **Replay = live: PASS** — every run, on the phone and from `/api/report`.
- **Stalls at delay 4: OPEN — not measured on the real database.** The model (docs/lightsout.md) says what decides it: delay 4 is clean while
  the real round trip's p95 stays under ~135 ms; rare spikes (1 chunk in 1,000) alone are ~6 stalls a minute in a 4-player room at any
  delay. If it fails: a bigger delay first (5), then a 4-tick chunk at delay 6; rollback only if spikes alone break it. Not built here.

## FOUND ON THE WAY
- A measured session with kiting bots never ended on time (a run can live to THE CEILING): at the session's time the bots now stand still,
  so the run ends by itself and is verified whole.
- A hidden tab that the browser lets run once a second would hold a whole room to its beat: the lab's page pumps nothing while hidden —
  it is marked idle after 3 s and woken when the player looks again (the `away` E2E: `?drop=me&back=6`).
- Firebase rules cannot do arithmetic on a key (a tick): the idle marker's "next slot" check became exclusion at the same key.
- The spike's bots can kite forever at wave 8 (aliens stuck behind boxes, out of range): a rules matter for P3, not the net's.

## WHAT RAN (the Beelink, locally)
| suite | result |
| --- | --- |
| `node --test tests/*.test.mjs` (the unit suite — 39 new cases in 9 files) | 3,176 / 3,176 |
| `rules.test.mjs` (the emulators — 9 new `lo` cases) | 121 / 121 |
| `server.test.mjs` (the emulators — 1 new case; THE CEILING printed: the replay 33 ms, read + replay 65 ms) | 84 / 84 |
| `e2e-smoke.mjs` (THE PAGES LOAD: `/lightsout-lab` in Chromium + WebKit) | 29 / 29 |
| `lightsout-lab.mjs` (the lab on the emulators: run · desync · drop · wake · away · refresh · delay · phone) | 45 / 45 |
| `lightsout-cross.mjs` (Node = Chromium = WebKit, 400 seeds + two recorded logs) | 5 / 5 |
| `lightsout-measure.mjs` (the emulators, 2 / 3 / 4 bots) | CLEAN: 0 desyncs, every replay = its live run |

No harbor group touched (no city file changed). The screenshots: `Downloads/NEON/lightsout-p1/`.

## OPEN FOR BEN
1. **RE-PUBLISH the rules** (`Downloads/NEON/database.rules.dec2-lightsout.json`) — the lab opens no room before it.
2. **The real-database numbers are not in:** after the publish, run the one command above from the Beelink (or tell the next pass), and
   play the lab on your iPhone (the NET panel shows the same numbers for your own line).
3. The calls listed above (the seat in the path · the two-tick lock-on · THE WAKE · own-ack gating · what a STALL is) — yours to overrule.
4. The free plan's download is the limit: ~1,100 four-player ten-minute runs a month with nothing else downloading.

## THE CLOUD + THE DEPLOY (after the tagged push, 45734023)
- GitHub's `tests` run 46935266234: **green** — both jobs (unit + whole-match simulations · rules + /api + smoke): smoke 20 / 20 (THE PAGES LOAD
  with `/lightsout-lab`), CONN 21 / 21, presence 13 / 13. THE CEILING on the cloud's runner: the replay 67 ms, read + replay 145 ms. `harbor`:
  skipped (a game pass). One cloud run, not re-run.
- Vercel: success. THE LIVE CHECK, read-only (nothing played, nothing written): `https://www.neonspeakeasy.com/lightsout-lab` answers 200 with
  its page; `js/games/lightsout/lab.js` · `net.js` · `engine.js` · `lab-bot.worker.js` · `lab-db-page.js` + its CSS are served; `js/firebase.js`
  carries `onChildAdded`. The lab opens no room until the rules are published.
