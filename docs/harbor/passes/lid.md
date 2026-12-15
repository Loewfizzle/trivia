# THE LID PASS (a city pass — Dec 15–16 2026)

Three RULES REFUSED rows from ONE Chromebook that sleeps (its lid) mid-game, all on code that already carried THE SAY CHEESE PASS's
`seatLost` (inbox 2026-12-15 10:26 am (1) + (2) and 12:07 pm). Every run on this pass's OWN emulators + its own `serve.mjs --emu`
(DAILY_TEST=1 DAILY_TEST_PAIR=off) — NEVER THE LIVE SITE (the owner's :5190 preview untouched).
**RE-PUBLISH: NO** — `database.rules.json` did not change (every fix is the phone's or `/api`'s).

## START
- `gh run list`: no red (tests 49611894073 green on ca2f3b40; the last real harbor run, 49458663202, green in all 15 jobs).
- THE LAB FEEDS EVERY PASS: `scripts/lab-export.mjs https://www.neonspeakeasy.com` → 242 marks, no FIX open (nothing to build).
- THE ADD-ON INBOX: the two entries addressed to THE NEXT CITY PASS = Groups 1–3; nothing new arrived during the pass (read at the start,
  after the groups' commit and before the final tests).

## THE LID TEST (built first — `tests/integration/e2e-lid.mjs` + `wk-lid.mjs`; docs/testing.md "THE LID TEST")
A page put to SLEEP like a closed Chromebook lid: the radio first (the SDK's line off — writes queue), the page HIDDEN (`visibilitychange`),
then FROZEN (CDP `Page.setWebLifecycleState 'frozen'`); THE WAKE = resumed + visible while **THE SLOW RADIO** keeps the line down 35 s more —
past THE WAKE HOLD's 30-s quiet window, a Chromebook's Wi-Fi after a resume — then up. "1 min" = a real minute; "10" / "65" sleep 20 real
seconds and AGE the server's own stamps by N minutes (`--real` = real minutes). WebKit (`wk-lid.mjs`): no page freeze in Playwright — the
context offline + the SDK's line off + hidden + the main thread BLOCKED for 25 s, then the same slow radio.

**Red on the starting code (6e2fc148), each on its row's exact shape:**
- g1-1 + g1-10 (a SIDEWAYS room of two, the host's lid, the guest claims): `update rooms/*/meta {hostBeat}` from the woken host.
- g1-65 (both lids, the room aged 65 min, THE SWEEP's own plan): no row, but both phones stayed "in" the deleted room — THE RUN HOLD held
  the exit behind a run nothing could write any more.
- g2-1 · g2-10 · g2-65 (a JAYWALK daily try, hops played under the dropped radio, the lid): `set dly/jaywalk/*/w/*/*/c/*` — and the try
  closed `quiet` at **14 lanes while the phone had played 21** (its own `today` closed it under its queued chunk); no end card on the wake.
- g3-host (a FREEFALL room, the host's lid): the same hostBeat row.

## GROUP 1 — THE HOST BEAT REFUSED MID-SIDEWAYS (inbox 10:26 am (1))
**(a) Why the phone lost its host during a game — a HOST HANDOVER while the lid was shut, not the sweep.** The guest (awake) claimed the host
~10 s after the host's beat stopped; the room stayed alive (its new host stamps `activeAt`). On the wake THE WAKE HOLD's round trip was
refused — rightly — but the socket came back > 30 s after the wake, past `WAKE_QUIET_MS`, and `lostHostRecently` reads the host this phone
last held minutes before: nothing called the refusal quiet → the row (+ the quiet not-host its own wake check counted — the /admin pair).
**The sweep never closes a live game under its players:** whoever hosts a game in play stamps `activeAt` every 10 min; a sleeping host is
replaced by an awake seat in ~14 s, which stamps at once — the sweep (61 min) takes only a room nobody kept (g1-live: kept right after the
handover; the idle test both sides on a fixed clock — 59 min kept, 61 min + 1 ms swept). Nothing to fix in the sweep.
**(b) THE FRESH CHECK** (`firebase.js#setRoomCheck` → `room.js`; pure: `core/rules-lag.js#hostWriteOf` + `freshVerdict`): a refused room /
chat write nothing else calls quiet → ONE check — its own presence stamped (a WRITE the cache can't answer: the mirror is fresh at its ack):
refused = the seat is gone → `seatLost` (ROOM CLOSED, the city, `seat-lost`) · answered, another phone the host, a HOST's write (its path /
keys name no uid of this phone) → the quiet `not-host` (it carries on as a player) · anything else = the alarm, as before.
**A room swept under a held run:** the first refused proof write of that room (`firebase.js#setProofRefused`) lets the held exit go
(`exitRoom({ force })`) — a kick's run still writes on its own GO (never refused, still held).

## GROUP 2 — THE DAILY CHUNK AFTER A SLEEP (inbox 10:26 am (2))
**The real case:** the hide ends the try (its last chunk + `e` queued behind the dead socket); on the wake the page's own `today` (the dock's
re-read — plain HTTP, up before the socket) closed the try QUIET (20 s without a chunk) — a `tries` daily ignored `today`'s `open` — then the
queued chunk met a closed node. The end card's FINISH also went at once after an away-stop, ahead of its own `e`. **The chunk was honest and
inside the try's own window: it must count.**
- **THE OWED RUN** (`js/daily/today.js` — the hub `__nsDailyOwe`): every daily run's FINISH chain registers; `today`'s `open` = the run on
  screen OR one still owed (~3 AWAKE minutes at most — a frozen page's timers stop, a sleep never ages it out); `api/daily.js#settleRun`
  honours `open` for `tries` (JAYWALK · FREEFALL · SIDEWAYS) + `held` (HIGH RISE), as it did for THE DROP — its own phone ends it; THE DAY'S
  CLOSE still forces. The chunks land with the SERVER's stamps (never re-stamped); THE CHUNK CLOCK + `z` untouched.
- **JAYWALK's end card waits for the stop's own `e`** (`cur.stopP`).
- **A chunk for a try that truly ended** (`z` passed asleep, another device closed it): `firebase.js#setDailyLate` → `today.js` (THE LIVE NODE —
  each run's node + its `z`; else a fresh `today`) → the quiet **`late-daily`** (new on THE ONE LIST; /admin "daily chunks after the try was
  over (a phone asleep)"), once a node, never a row; the card = FINISH's answer (the try as the server holds it).

## GROUP 3 — THE CHAT MESSAGE REFUSED (inbox 12:07 pm)
**Which:** the row's shape `set chats/*/m/*` is a HOST's SYSTEM line (a player's message is an `update` with `rate/{uid}`). (a) no — the chat
follows `state.code` (attach on every room change; seatLost → `code` null → detached); (b) no rules gap for a seated player; **the cause:**
the chat's `hostTick` wrote its lines ("signal lost", "reconnected", "is now the host") on its own `isHost()` from the woken phone's OLD
mirror, BEFORE THE ONE HOST-WRITE GATE — the same handover as Group 1. **Fix:** every host line (`system` · `systemOnce` · `prune` ·
`clearChat` · `hostTick`) through `hostWriteOk` (host.js's hub `__nsHostWriteOk` — the chat is a lazy chunk); THE FRESH CHECK catches any
that slips through. **(c) found on the way:** two messages typed under a dead line landed in ONE burst on the reconnect and the rules'
800-ms `rate/{uid}` refused the second — an honest seated player's message. **ONE MESSAGE IN THE AIR AT A TIME:** the outbox sends the next
only once the last is answered, ≥ `CLIENT_GAP_MS` after it; a message for a room the phone no longer holds is never sent (failed → RETRY).

## THE RESULTS
(filled at the close)

## OPEN FOR BEN
- **RE-PUBLISH: NO** (no rules change). No new owner call.
