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

## THE BOOT BUDGET
The boot list grew ~6.9 KB (firebase.js · room.js · daily/today.js · rules-lag.js · quiet-kinds.js · host.js), paid by moving three pass-history
comment blocks VERBATIM to docs/harbor.md "THE BOOT TRIM (THE LID PASS)" (harbor-tower.js's header, harbor-neon.js's blade notes,
harbor-beat.js's LEAD notes) and shortening this pass's own comments: **net −20 B** — a trim, no raise.

## THE REDS FOUND ON THE WAY (each fixed at its cause)
- **Unit:** `errors-group` + `chat` pins (the settle line and the hub block's place — kept the old lines whole, the new hooks beside them) ·
  `boot-hang` + `jaywalk-day` pins of two lines this pass changed on purpose (each pin now names the new rule) · the previews' `fake-firebase.js`
  gained the three new hooks.
- **e2e-jaywalk-daily-run + e2e-freefall-daily — THE SIX-CAP:** both still expected THE SWEEP / THE GAUNTLET to stop at six segments — THE
  SERVER-REVIEW PASS's Group 4 retired that cap (the meter follows the day's own list); red whenever more than six dailies are live on the test
  server (here 8 + THE TEST DAILY). The checks now count one segment per listed daily.
- **e2e-jaywalk-daily-run — THE TRY-3 TAPS (red 3 runs of 5):** every tap on TAP TO START hit `div.pg-card-lv` — the SAVE YOUR KEY sheet. It
  opened in the gap between the daily screen closing and the room's join; the run then opened UNDER it. Now a run that opens makes it STEP ASIDE
  (no choice recorded, asked again once nothing covers — docs/progression.md). After: 4 runs green of 4 (the diagnostic stays in the suite:
  a missed tap names what it hit).
- **e2e-daily:** asks for its own day (`DAILY_TEST_SET=password,coastclear,highrise,freefall,test` — its documented server); green on it.
- **Not this pass's — handed on (the inbox, Dec 16, TO THE FREEFALL CHAT):** a FREEFALL MATCH run woken from a CDP freeze stays `live` with its
  tick stuck (never OUT, never writes), so THE RUN HOLD never lets the phone leave a room swept under it — likely the cause of that chat's open
  S15 red. THE LID TEST runs its "new room after seat-lost" scene on SIDEWAYS (the chat under test is the same).

## FINAL LOCAL TESTS (the Beelink, my own emulators + `serve.mjs --emu` DAILY_TEST=1 — :5173, + :5176 / :5177 / :5178 for the dailies' own day sets)
- **Unit** 3,746 / 3,746 (`tests/lid.test.mjs` 7 among them) · **smoke** 38 / 38 · **e2e-room-gone** 20 / 20 · **THE LID TEST** `e2e-lid` 43 / 43 (every scene,
  one run) · `wk-lid` 7 / 7 (WebKit; red on the starting code: the hostBeat row + the rate-refused message) · **e2e-sideways-match** FAST 127 / 127
  · **e2e-freefall-match** --fast 130 / 130 (its two intermittent reds did not show; this pass touched neither cause) · **e2e-daily** 176 / 176
  · **e2e-jaywalk-daily-run** 83 / 83 (×4 after the fix) · **e2e-jaywalk-daily-clock** 28 / 28 · **e2e-freefall-daily** 71 OK · **e2e-highrise-daily**
  40 OK · **e2e-sideways-daily** 32 OK (no FAIL in either).
- **Harbor** `ONLY=core,load,bootfloor,room,roomchat,keypop,leaveroom,staleroom,roomfix` **111 / 111**, errors none (the chat's harbor group
  `roomchat` among them — e2e-chat itself was retired with City 1.0). **Rules** `rules.test.mjs` 131 / 131 · **/api** `server.test.mjs` 104 / 104 (on
  fresh emulators, last). Logs: `Downloads\NEON\lid\logs\` (never the repo).

## CALLS I MADE (overrule any)
1. A refused room / chat write gets a fresh check (one presence write) before any row — a real rules-lag still rings (the host itself refused).
2. THE DROPPED SIGNAL wins over "every hop counts": a sleep past ~75 s (incl. the radio's return) loses the hops that hadn't reached the server
   before the lid (the anti-cheat can't tell a late burst from a forged one) — see OPEN FOR BEN.
3. THE OWED RUN is bounded by ~3 AWAKE minutes; `today`'s `open` now protects every daily, not only THE DROP.
4. SAVE YOUR KEY steps aside for a daily RUN (not for THE DAILIES screen — DAILY B's open question left as it is).
5. The chat sends one message at a time, ≥ 900 ms after the last one's answer.

## OPEN FOR BEN
- **RE-PUBLISH: NO** (no rules change).
- **A LID PAST 75 SECONDS (your call — two rules meet):** "an honest try never loses its hops to a sleep" vs THE CHUNK CLOCK / THE DROPPED SIGNAL.
  Measured: a lid + the radio back within ~75 s keeps every hop (21 of 21); past that, the hops played in the last moments before the lid that
  had not reached the server are cut (14 of 21) — the try is never closed under the phone any more, and no row rings. Keeping them would mean
  trusting a phone-held burst after a long silence (THE CHUNK CLOCK's bound). Kept the anti-cheat; say if you want a different bound.

## THE CLOSE
ONE cloud run, ALL GREEN on the first push (1d6fe43b — tests 49654994310 · harbor 49654994422: 15 / 15 jobs · deploy-watch). Live: `/api/time`
answers `v` 1d6fe43bd9f8 (a read-only fetch). Every server this pass started (the emulators ×2, `serve.mjs --emu` on :5173 / :5176 / :5177 /
:5178, the base worktree's on :5174) was stopped; the base worktree removed (its node_modules junction first); the owner's :5190 preview
untouched. The inbox: both entries marked ✓ done; OPEN FOR BEN + the FREEFALL hand-off appended; no entry arrived after the final tests began.
