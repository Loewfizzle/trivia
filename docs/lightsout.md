# LIGHTS OUT (id `lightsout`) — the game's doc

A co-op alien-invasion horde shooter, 2–4 players + solo, one shared world, **no game server**. The owner's decisions: `docs/games/plan.md`
"LIGHTS OUT". The pass plan: P1 network spike · P2 model check + packer · P3 core rules · P4 cards + balance sims · P5 look: the world ·
P6 look: characters + effects · P7 title + end screen + sound · P8 go-live · P9 fresh-eyes review · P10 fixes.

**WHERE IT STANDS (P1, Dec 2 2026 — THE NETWORK SPIKE, no art):** the pure engine, the lockstep net over the Realtime Database, the server's
replay inside the existing `/api/report`, and the lab page `/lightsout-lab`. **Not a game yet:** no `GAMES` row, no meta, no cartridge — nothing
in the city reaches it, nothing counts (`api/_lib/lightsout.js#LIGHTSOUT_COUNTS = false`). The pass log: `docs/games/passes/lightsout-p1.md`.

| file | what it is |
| --- | --- |
| `js/games/lightsout/tuning.js` | EVERY number (the rules' + the net's), integers only |
| `js/games/lightsout/rng.js` | the seeded dice (xorshift32) |
| `js/games/lightsout/engine.js` | THE PURE ENGINE: `createState` · `resetState` · `stepInto` · `hashOf` · the input byte |
| `js/games/lightsout/lockstep.js` | THE LOCKSTEP (pure): the slot log → the world; THE STALL / IDLE / WAKE rules; the hash log |
| `js/games/lightsout/replay.js` | THE REPLAY (pure): a `lo/{match}` tree → the run (the server's + the lab's) |
| `js/games/lightsout/net.js` | THE NET: the transport over a small `db` adapter (no database import of its own) |
| `js/games/lightsout/bot.js` | the bot brain (pure): a state + a seat → a byte |
| `js/games/lightsout/lab*.js` · `wsmeter.js` | THE LAB only: the page, the canvas view, the two real adapters, the bots' worker, the wire meter |
| `api/_lib/lightsout.js` | THE SERVER HALF (pure): `loVerdict` — wired into `api/report.js#lightsoutReplay` |
| `lightsout-lab.html` · `css/lightsout-lab.css` | the lab page (noindex, linked from nowhere; prefix `lo-`) |

## THE ENGINE (`engine.js` · `tuning.js` · `rng.js` — PURE)
- **A fixed step: 20 ticks a second.** The rules never see a frame time. `stepInto(S, inp)` = ONE tick, written INTO the state.
- **INTEGERS ONLY.** A position is in sub-units, 256 to the point (`FP`); the arena is 360 × 640 pt. No `Math.random`, no `Date.now`, no
  float trig: a direction is one of 16 from an integer table (`DX` / `DY`, × 1024). The one `Math.sqrt` sits inside `isqrt`, corrected
  with integer checks, so its rounding never reaches the rules. The dice = xorshift32 on the match's seed, kept in the state (`S.rng`).
- **ZERO GARBAGE IN A TICK** (HIGH RISE's LAG RULES): the whole world is typed arrays made once (`createState`) — troopers, the alien pool
  (64), the shot pool (48). `stepInto` + `hashOf` allocate nothing (`tests/lightsout-engine.test.mjs` reads the source AND runs it).
- **THE INPUT = ONE BYTE a player a tick:** `move × 15 + lock`. move = a direction 0 … 15 or 16 = stop. lock = 0 or HALF a lock-on id:
  one byte cannot hold 17 moves × the alien pool, so **a lock-on is two ticks wide** (14 × 14 = 196 ids: an alien's slot, or 195 = let
  go, back to auto-aim). A half with no second half right behind it is dropped. (P1's call — named in the pass log.)
- **THE SPIKE's RULES (simple, NOT final — P3 writes the real ones):** troopers move (speed 120 pt/s) and slide on the boxes; auto-aim at
  the nearest alien in range (220 pt), a lock-on overrides; the one test gun fires 4 shots a second (real shots: 520 pt/s, 10 damage);
  aliens beam down at 3 points from the seed, re-pick one of 16 directions toward the nearest STANDING trooper every 4 ticks, slide on
  the boxes, hurt on touch (8, at most twice a second each); DOWNED → 15 s to bleed out, a standing teammate beside you for 3 s = back at
  half health (the bleed-out waits meanwhile); SOLO = one SECOND WIND; wave n = 8 + 4 × (n − 1) aliens, each wave a little faster and
  tougher, a 5 s breather between; the run is over when nobody stands. Score = the wave reached.
- **THE CEILING** (the site's ENDLESS RULE — server only, never felt): 30:00 = 36,000 ticks. The run ends there as it stands (`cap`).
- **THE STATE HASH:** `hashOf(S)` = one uint32 over everything the rules read (FNV-style, `Math.imul`), kept every 10 ticks.

## THE NET (`lockstep.js` + `net.js` — deterministic lockstep over the Realtime Database)
**Only inputs travel.** Every phone feeds what the database holds into the same pure lockstep and so runs the same world.

### The tree — `lo/{match}` (top level, LIVE — never in the backup; rules: `database.rules.json` "lo")
```
meta               { host, seed, at, d }   the host, once: the seed (uint32) + THE INPUT DELAY (ticks, 2 … 8)
n · seat/{uid}     '0' … '3'               a seat is taken WITH the counter in ONE update (at most 4, in order; none after the start)
t0                 the server's time       THE STAMP (the proof writer's pattern: once, a transaction never applied locally). Tick 0 = t0 + 3 s
in/{seat}/{tick}   'f0f0' (+ a seat)       a CHUNK: the bytes of 2 ticks as 4 hex characters, keyed by its first (even) tick; that seat only, once
hb/{seat}          the server's time       the heartbeat — rides on a chunk's write once a second (the rules' proof of life)
idle/{seat}/{tick} the server's time       THE IDLE MARKER (below)
wake/{seat}        the server's time       an idle phone that is back asks to be woken
h/{seat}/{n}       a uint32                that phone's state hash after n × 10 ticks (once)
e/{seat}           { t, h, w }             that phone's own end (once): the tick, the hash, the wave
```
- **Paths carry the SEAT, not the uid** (P1's call): every chunk's path travels to every listener, and a 1-character seat instead of a
  28-character uid is ~30 % of a room's download. "Each player writes only their own" is the rules' job: `seat/{auth.uid}` must be that seat.
- The match is readable by any signed-in phone that knows its id; `lo` itself is never listed. Only the host removes a match (before its
  start, after an end, or 40 minutes after its stamp). A tree takes writes for 40 minutes after its stamp (`NET.lifeMs`).
- Firebase rules cannot do arithmetic on a key, so nothing in the design needs it: **a slot key is a string everywhere**, and the idle
  marker and the chunk exclude each other AT THE SAME KEY (below).

### The rules of the net
- **THE INPUT DELAY** (`NET.delay` = 4 ticks = 200 ms; the lab: `?delay=2 … 8`; the room's value lives in `meta.d`): the input sampled at
  clock tick T plays at tick T + delay. A chunk leaves when its second tick is sampled, so **the network has (delay − 1) × 50 ms for a
  chunk's first tick** — 150 ms at delay 4.
- **THE STALL (never guess):** a tick runs ONLY when every PLAYING seat's slot for it is in the database. A phone's OWN chunk counts only
  once the server has acknowledged the write — a phone never plays ahead of what the database holds. Until then the world waits and the
  view keeps drawing. Counted: a **STALL** = the world a whole tick (50 ms) or more behind the clock (count + longest + which seat it
  waited on); shorter = **LATE**, counted apart (nobody can see it: the tick still ran inside its own 50 ms).
- **THE IDLE RULE:** a slot is filled by exactly one of the seat's chunk or an idle marker `idle/{seat}/{tick}`. Any OTHER seat stamps the
  marker (a transaction, first writer wins) once the world has waited 3 s on that slot; the rules take it only where no chunk is, only
  after 3 s of that seat's silence (its heartbeat), and from then refuse that seat's chunk at that key. So the marker is the seat's
  "stopped from this tick", the SAME tick for every phone and for the server — whoever reads the log finds the marker where a chunk
  would be. A stopped seat's byte = STOP.
- **THE WAKE RULE:** an idle seat plays again only through the log. Its phone (back, caught up) writes `wake/{seat}`; a playing seat
  answers in its own next chunk (the 5th character = the seat it wakes); the woken seat plays from that chunk's tick + 40 (2 s) —
  its slot there is its chunk, or a new idle marker if it never came. The first ack in (tick, seat) order counts. No clock is read:
  the same answer in every replay.
- **A REFRESH / A LATE JOIN:** the listeners hand over the whole log; the world is replayed from tick 0 at full speed (up to 4,000 ticks
  a pump), then runs live. A refreshed player's phone reads its own chunks back, fills the slots it missed with STOP in one write, and
  plays on; if it was marked idle meanwhile it asks to be woken. A phone with no seat (joined after the stamp) watches: it reads, runs
  and compares, and writes nothing.
- **DESYNC:** every phone writes its hash every 10 ticks and compares every other seat's with its own. A mismatch = `desync` (the tick,
  both hashes, the seat): the lab's loud red banner + a report to /admin's errors (`errlog.js#reportError`, label `lightsout`). The
  server's replay also checks every hash every phone wrote (`hashes.bad`, `hashes.first`).
- **THE CLOCK** is the server's (`db.now()`); the engine never sees it — only "which tick is due".
- `net.js` imports no database. It takes a `db` adapter (get · set · update · stamp · onAdded · onLast · onValue · now · TS · expect):
  the lab page's (`lab-db.js#pageDb` — js/firebase.js's wrappers, THE RULES-LAG's one write path), a bot's (`sdkDb` — its own SDK in its
  worker), the tests' (`tests/fixtures/lightsout-fakedb.mjs` — one tree, a virtual clock, a latency a client, the rules' limits).

### What is NOT built (named for P3+)
- A solo run does not pause: a phone locked for 30 s comes back to a world that ran on (the HOLD is P3's call).
- No server sweep of old `lo/` trees yet (the host removes its own; a dead host's tree stays until the go-live pass adds the sweep).
- A modified client can write a bad idle marker for a silent seat at a later slot (the rules cannot check "the next slot"); it can
  stall its own co-op room, never score: the server replays whatever the log says.
- Rollback: not built (the owner: only if the stall numbers demand it).

## THE REPLAY (`replay.js` → `api/_lib/lightsout.js` → `/api/report { lo: match }`)
- **No new function** (the 8 stay 8). `api/report.js#lightsoutReplay` reads `lo/{match}` ONCE and hands the tree to the PURE
  `loVerdict`: the same lockstep + engine replay the input log headless. The answer = the server's own `wave · tick · hash · over ·
  cause` + `same` (every phone's `e` is exactly the replay's) + `hashes` (the phones' hash logs against the replay's) + `ms`.
- **A run counts ONLY from this replay** — a phone's claimed end is only compared. P1 writes NOTHING (no result, no XP, no board row):
  the lab shows the verdict. Only a seat of the match or its host is answered; the report's call budget applies.
- A log that stops before the run does (every phone gone) is scored as it stands (`over: false`).
- THE CEILING's cost: see THE NUMBERS.

## THE LAB (`/lightsout-lab` — noindex, linked from nowhere, open)
- A plain 2D top-down canvas at 390 × 844 (circles + lines; THE COLOUR RULES: aliens one green family with glowing eyes, players CYAN ·
  BLUE · VIOLET · WHITE with a glowing ring, red = danger only, no gold). The picture is blended between the last two ticks (view only).
- **Controls:** a floating move stick (thumb down anywhere on the lower half, 16 directions); a tap on an alien in the top two-thirds
  (the nearest within ~60 pt) locks fire on it, a tap on empty floor lets go; auto-aim + auto-fire. Keys: WASD / arrows. (The
  controller comes with the real controls in P3: `kit/gamepad.js` is a 4-way pad today.)
- **HOST A ROOM / JOIN** by a 5-letter code (real phones) · **ADD A BOT** / `?bots=N` (1 … 3; 4 with `&watch=1`): each bot = its own
  Firebase app + its own anonymous sign-in (kept in memory) + its own socket in a Web Worker (`lab-bot.worker.js`) — real round trips
  through the database, never a local shortcut.
- **THE NET PANEL** (the NET button): the input delay · stalls (a minute, the longest, late, which seat) · the round trip (a chunk's
  write → seen here, on the server's clock: p50 / p95) · the own ack · hashes OK / MISMATCH · writes a second (you / the room) · bytes a
  minute + MB an hour (the socket's real frames — `wsmeter.js`, + 24 bytes a frame for the socket's and the encryption's headers, an
  estimate) · who is idle · the replay's verdict at the end.
- **Switches:** `?delay=N` · `?desync=1` (bends THIS phone's world 10 s in → the alarm) · `?drop=N` (seat N's bot vanishes 10 s in → IDLE;
  `&back=8` → it returns 8 s later → woken) · `?drop=me` (this phone goes silent) · `?auto=1` (this phone's player = the bot brain) ·
  `?watch=1` · `?seed=N` · `?skill=0|1|2` · `?mins=M` (a measured session: runs follow each other, the totals in `window.__lo.result`).
- At a run's end: REPLAY ON THIS PHONE = LIVE ✓ (the tree read back and replayed in the page) + THE SERVER'S REPLAY (the verdict of
  `/api/report`). BACK TO THE LAB removes the host's match.

## THE PROOFS (what is tested, where)
| what | where |
| --- | --- |
| 2,000 seeds × whole runs: a second engine fed only the recorded bytes ends on the same hash (checked every 10 ticks) | `tests/lightsout-seeds-1…4.test.mjs` |
| Node (V8) = Chromium = WebKit (JavaScriptCore): 400 seeds' tick · wave · hash + two recorded logs replayed in the page | `tests/integration/lightsout-cross.mjs` |
| the engine: pure, integers, the rules, the byte, the hash, zero garbage | `tests/lightsout-engine.test.mjs` |
| the lockstep's STALL · IDLE · WAKE rules; a recorded log replayed = the live result; whole matches of the real `net.js` on the in-memory database (the stall, own-ack, the delay, idle = the same tick everywhere, a refresh, a late join, the desync alarm, the seats) | `tests/lightsout-net.test.mjs` |
| the server half (pure) + its wiring | `tests/lightsout-server.test.mjs` |
| the lab page as source | `tests/lightsout-lab.test.mjs` |
| the rules of every `lo` path (own seat only, once, the idle marker's limits, the host's removal) | `tests/integration/rules.test.mjs` "LIGHTS OUT lo: …" (9 cases) |
| `/api/report { lo }` with a real token: the replay = the live run, nothing written, THE CEILING's time | `tests/integration/server.test.mjs` "LIGHTS OUT — THE SERVER REPLAY" |
| the lab on the emulators: real sockets, a bot a worker — run · desync · drop · wake · away · refresh · delay · phone (45 checks) | `tests/integration/lightsout-lab.mjs` |
| measured sessions (the emulators, or the real database with `--live` + `LIVE=1`) | `tests/integration/lightsout-measure.mjs` |

## THE NUMBERS (P1, Dec 2 2026 — the Beelink; the pass log: `docs/games/passes/lightsout-p1.md`)
**What is measured, and where.** The emulators run the real code path (real sockets, the real rules, the real `/api/report`) on a ~5 ms round
trip: their writes + bytes are real, their stall numbers say nothing about the internet. **The real-database sessions (2 / 3 / 4 bots × 10
minutes) are NOT run yet: the live database refused `lo/` until the rules are published** — one command once they are:
`LIVE=1 node tests/integration/lightsout-measure.mjs "<chromium>" --players=2,3,4 --mins=10 --delay=4 --live`.

### The emulators (4-minute sessions, delay 4, every player a bot in its own worker; the page only watches)
| players | writes / s (room) | down MB / hour (room) | up MB / hour | stalls / min | round trip p50 / p95 | desyncs | hashes compared | replay = live (phone · server) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | 24 | 12.9 | 8.2 | 0 | 10 / 20 ms | 0 | 628 | 1 / 1 · 1 / 1 |
| 3 | 36 | 30.6 | 12.4 | 0 | 10 / 20 ms | 0 | 2,928 | 1 / 1 · 1 / 1 |
| 4 | 48 | 55.4 | 16.6 | 0 | 10 / 20 ms | 0 | 5,808 | 1 / 1 · 1 / 1 |

- **Writes:** 12 a second a player — 10 chunks + 2 hashes (the heartbeat rides on a chunk; an idle marker / a wake / the end are rare).
- **Bytes** = the socket's own frames (`wsmeter.js`) + 24 bytes a frame for the socket's and the encryption's headers (an estimate). A
  chunk reaches every other phone as ~62 characters (`lo/{code}/in/{seat}/{tick}` + 4 hex); the download grows with players × (players − 1).
- **A run's size:** a 10-minute 4-player run downloads ~9.2 MB across its four phones and leaves ~0.4 MB in the database (24,000 chunks +
  4,800 hashes) until its host removes it.

### The free plan (Spark: 100 connections at once · 10 GB downloaded a month)
| | 2 players | 3 players | 4 players |
| --- | --- | --- | --- |
| rooms at once by CONNECTIONS (nobody else on the site) | 50 | 33 | 25 |
| room-hours a month by DOWNLOAD (nothing else downloaded) | 794 | 335 | 185 |
| = ten-minute runs a month | 4,760 | 2,000 | 1,100 |
| one room around the clock for a month | 9.1 GB | 21.5 GB | 39 GB |

**The download is the limit, not the connections:** the month's 10 GB is ~37 four-player runs a day (or ~160 two-player runs) if the rest
of the site downloaded nothing. On the paid plan a ten-minute four-player run is ~9 MB ≈ a cent. **Levers, none built:** the hashes every
20 ticks instead of 10 (−8 %) · a chunk of 4 ticks (−45 %, the same network budget needs +2 ticks of delay) · a shorter path (−10 %).

### THE CEILING (a 30:00, 4-player run: 36,000 ticks, 72,000 chunks + 14,400 hashes, a 1.3 MB tree)
The replay: **34 ms** (Node, the Beelink) · read + replay on the emulators: **84 ms** · the function's limit: 15,000 ms. (The engine: 1–3 µs a
tick; `tests/integration/server.test.mjs` prints it every run.)

### The model: what the round trip has to be (the real `net.js` on the in-memory database, 4 phones, 5 minutes each)
The network has (delay − 1) × 50 ms for a chunk's first tick. Modelled lines (a round trip = a chunk's write → seen by another phone):
| measured round trip p50 / p95 | delay 3 | delay 4 | delay 5 | delay 6 |
| --- | --- | --- | --- | --- |
| 75 / 95 ms | 0.3 stalls / min | **0** | 0 | 0 |
| 95 / 125 ms | 14 | **0** (2.6 late) | 0 | 0 |
| 120 / 160 ms | 209 | **10** | 0.3 | 0 |
| 165 / 230 ms | 305 | **279** | 66 | 7 |
- **Delay 4 is clean while the round trip's p95 stays under ~135 ms**; past that it falls off a cliff (every late chunk is a stall).
- **Rare spikes are their own floor:** 1 chunk in 1,000 delayed by 150–550 ms = ~6 stalls a minute in a 4-player room at ANY delay up to
  6 (each ~0.4–0.7 s). A line like that cannot meet "under 2 a minute" by turning the delay up — that is the case rollback is for.

### THE PASS / FAIL LINE (PASS = 0 desyncs · the replay = live every time · under 2 stalls a minute at delay 4)
| | desyncs | replay = live | stalls / min at delay 4 |
| --- | --- | --- | --- |
| 2,000 seeds (two engines) + 400 seeds (Node = Chromium = WebKit) | 0 | every run | — |
| the emulators (2 / 3 / 4 players, 10.7 min in all) + the lab's E2E (45 checks) | **0** | **every run, phone + server** | **0** (a ~5 ms line) |
| **the real database** | **NOT MEASURED** | **NOT MEASURED** | **NOT MEASURED** — the rules were not published during the pass |

**Verdict so far: the two correctness lines PASS everywhere they could be run; the stall line is OPEN** until the real sessions run. What
decides it is the real round trip's p95 against ~135 ms and how often it spikes. If it fails: first a bigger delay (5 = 250 ms buys 50 ms),
then a 4-tick chunk at delay 6; rollback only if the spikes alone break the line.
