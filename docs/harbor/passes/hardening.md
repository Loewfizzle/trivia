# THE HARDENING PASS (a city pass — Dec 13–14 2026)

The city's share of THE SERVER REVIEW's "BEFORE TELLING STRANGERS" list (`C:\Users\benja\Downloads\NEON\reviews\review-dec12.md` — B1, B5–B12,
B14, B16, B18, D2, C7, C13) after two carried items (THE ADD-ON INBOX's slim-card ResizeObserver loop; the dead `e2e-hush`). Every probe named
here lives in `Downloads\NEON\reviews\dec12-probes\` (its README says which proves what); the ones re-run against today's join (the server grant
since THE LOCKDOWN PASS) were run from a COPY in the pass's scratchpad, the review's own folder untouched. Every run was on this pass's OWN
emulators — NEVER THE LIVE SITE.


## GROUP 0 — NO RED IS EVER CARRIED (acdd2679)
- **(a) THE SLIM CARD's ResizeObserver LOOP** (the inbox, Dec 13 5:16 pm — WebKit's "loop completed with undelivered notifications" on /board):
  fixed at its CAUSE — `vault/strip.js` had the plate's step watch the plate + its rows while `ui/fit.js` watched the name; the step capped the
  plate (a hero's max-width), the fit shrank the name, the plate moved again inside the same delivery. Now ONE observer watches the STRIP (a box
  nothing inside it resizes) and lays the plate in ONE pass — the cap → the name's fit → the step (`layStrip`); `fitName(el, { lay })` keeps no
  observer of its own; its fonts + first-frame triggers run the whole layout, so the FIRST frame is still right. The FULL card keeps its own
  observers (no loop seen there). **Proof:** harbor `stripfit`'s new ONE-OWNER GUARD (every observer spied — a delivery that resizes a watched
  box at its own depth or above = the browser's loop) — RED on the old code (8 plates resized inside their own delivery, Chromium's own loop
  error ×1, 279 boxes inside strips watched by resizing observers), GREEN now (31/31 with platefit + cardfit); `/board?g=xp&p=all&labmarks=all`
  + `/board`, ×50 each in WebKit AND Chromium with 12 CPU burners — 200 loads, 0 loop notices (THE PAGES LOAD now counts the notice IN the page —
  neither engine's page-error hook sees it: the old code read "clean" 30 of 30 that way); strip-match 0 over (402; 330 still); card-swap 0 over.
- **(b) `e2e-hush`** rewritten for TODAY's join (the host card + SHARE INVITE + GUESTS → INVITE, a stranger reads nothing, the SERVER's grant,
  the invite link, GUESTS → LOCK THE DOOR, KICKED, an old random-code room, the word's rest + the pick, both guards): 24/24.

## GROUP 1 — B1 PRISM SCORE RUSH: THE SERVER TIMES THE RUN (3c46cb86) — docs/prism.md "THE SERVER TIMES THE RUN"
- The phone asks `/api/report { pst }` at its board's first save → the server's own start stamp `rooms/{CODE}/pst/{match}/{uid}` (server-only,
  write-once); `prismVerify` times every board by its last server-stamped save − the stamp (`boardLife`); THE RUSH BOUND reads only that — never
  `playStartAt` / `game.sd`; no stamp = never ranked. FOUR ON THE FLOOR + PERFECT CLEAR (best, quads, perfect clears, pieces, lines) from the
  player's own board, every mode. No rules change (a room child with no rule is server-only).
- **p05 re-run** (a copy that waits out the 45-second gap): `report → 200 counted rejected ["prism-rush"]` · `pstats.b[prism-rush]: undefined ·
  lb/prism-rush/all: null` · cards `[] []` — was rank 1 at 2,214,680 + both cards. An honest stamped run ranks (server.test B1); e2e-prism 96/96
  with the stamp written by a real phone; six real rush records landed (1,180–1,972).
- **NO RED IS EVER CARRIED:** the JAYWALK v3 match server test took its room code from the suite's shared counter (red whenever an earlier test
  seeded one room more — the B1 test did): it now picks from its own fixed list (the same pick every run).

## GROUP 2 — B5 HOLD'EM: A TOURNAMENT COUNTS ONLY WITH A REAL GAME (3c66d598) — docs/holdem.md "THE COUNT FLOOR"
- 8 hands AND 3 minutes on the dealer's own clock (was 3 hands): the numbers from the length study's short tail (`holdem-sim.mjs` now prints it;
  400 TURBO tournaments a size): refuses 0.3 % of 4–8-player tournaments, 3 % of 3-player, 14 % of heads-up (the old floor already 6 %); CASH's
  10 + 5 would have refused ~1 in 5 heads-up. TOURNAMENT WIN + KNOCKOUTS need 3+ real seats. The END GAME confirm says the new floor.
- **h04 re-run:** `match 1: 10.8 s · hands 3 · rep short · no results record · XP 0` (was +95 / +55, a tournament win, five cards). C7 noted.

## GROUP 3 — ABUSE COST, B6–B12 (bd349e06) — docs/profiles.md + docs/data-model.md
- **B6 THE HOST TICKET:** `/api/profile roomOpen` — the server picks the code, budgets uid (20 / 10 min) + ADDRESS (60 / hour), writes
  `hosting/{uid}`; the rules create a room's meta only for the ticket's code (10 min). **b1-rooms re-run:** `REFUSED` the 300-room write ·
  `rooms now held by this ONE uid: 0` (was 300) · `REFUSED` the 300-word rest in one write. The phone never reads hush/ whole.
- **B7:** the sweep + /admin's LIVE / STATS + the radio + WHO'S ON read a shallow key list + small leaves — server test: a 780 KB room's game
  never read (its `{ id, phase }` only); the sweep deletes as it goes (4 s budget, a random start). (The review's b10 probe rebuilds the OLD query
  itself — its number is the old way's.)
- **B8:** the prune reads keys + small leaves (never a log whole); errlog capped at its newest 500; rl/ once a day; a STORED error's repeat
  counts on its own day cap (a flood of new ones can't silence it); errlog + phonelog out of the nightly backup (LIVE).
- **B9:** every call budget also keys the ADDRESS (8 × a uid's); `/api/profile` (300 / 10 min) + `/api/admin` POSTs (300) get budgets; the
  dealer an address-only one. (A bug of this pass caught by h05: the dealer's address budget first passed a dummy uid — every dealer call would
  have shared ONE 900-call count; fixed: an address-only form, `uid null`.)
- **B10 b3-rates re-run:** `/api/board` b+p / race / active + a junk value, `/api/admin` live / lab=export + junk → `{"302":200}`, 0 B, the redirect
  cached an hour (was 200 + a function call each).
- **B11:** a hand's move from a non-seated room member is refused BEFORE the record is read (the seat list `s` beside it) — holdem-server test (no
  `load` mark); h05: `403 not_seated` ×300.
- **B12 h10 re-run:** the sweep's plan now carries `hrec/{CODE}` + `hole/{CODE}`; the orphans (a room a phone closed) go in the hourly sweep
  (server test).

## GROUP 4 — ACCOUNTS + SHARED PROOF (5524a3ca)
- **B14:** MAKE A NEW KEY signs every OTHER device out in the same write (`uids/` link + `ppriv/…/uids` gone, a `uidout/{uid}` note): the signed-out
  device's `ensure` answers `signed_out` (never a quietly made new player — the phone says so), a RESTORE with the new key / a passkey links it
  back. server.test B14 replays the review's p3 §6: the thief's device unlinked, its old-key restore → 404, the owner's second device back with the
  new key; the regen answer counts the devices (`out: 2`).
- **D2:** THE ROOM WINS' free hold — the other COUNTED profile must be ONLINE + seated by its OWN seat record, and THE SERVER'S START REGISTRY
  (`rooms/{CODE}/gsv`) takes a NEW start id only 90 s after the room's last: the review's e36 (three self-written starts in a row) → one free hold,
  then `room_soon` (server.test D2). e36 itself was NOT re-run (it needs a DAILY_TEST server + the pre-LOCKDOWN join); its three starts are the
  test. The daily suites' rooms are a real party now (`kit/party.mjs`).
- **C13:** THE OLD NODES (`api/_lib/old-nodes.js`) once a day by keys + small leaves (server.test C13).

## GROUP 5 — B18 THE FIREWALL (docs only)
`docs/launch.md` "THE FIREWALL": the owner's per-address rate-limit rule (300 / 60 s by IP, 429) + Attack Mode as the emergency switch — the clicks,
the CLI form, Vercel's own pages named.

## THE CALLS MADE (overrule any)
- **The slim card's one owner:** the strip's own observer lays the plate in one pass; the FULL card keeps its observers (no loop seen there).
- **B1:** the stamp is asked in EVERY PRISM mode (the awards' "long enough" reads the server's life too); a SCORE RUSH with no stamp still pays,
  never ranks; its PLACE in a match keeps the old bound (an old page). Accepted (the review's own fix): a client that WAITS a whole song reaches the
  bound of that real time.
- **B5:** 8 hands + 3 minutes (not CASH's 10 + 5 — that would refuse ~1 in 5 honest heads-up TURBOs); heads-up still a match + a win + XP.
- **B6:** the SERVER picks the room's word (the phone no longer reads hush/ at all); budgets 20 opens / 10 min a uid, 60 / hour an address (a room
  idles out in an hour: one address holds ≤ ~60 of 798 words); HOSTING now needs /api on the new rules, like joining (THE LOCKDOWN PASS).
- **B8:** errlog keeps its newest 500; errlog + phonelog left the nightly backup.
- **B9:** an address gets 8 × a uid's allowance (a party's phones behind one router); /api/profile + /api/admin POSTs 300 / 10 min.
- **B14:** the OTHER devices are signed out, the owner's own included (they re-sign with the new key / a passkey); the note lasts 30 days.
- **D2:** 90 s between registered starts — a rematch inside 90 s keeps its daily's clock running (the clocked dailies say so).
- **C13:** lb weeks 12 · dly days 90 · gplay 8 weeks · the ledger's days 8 · audit 2,000 · here / wx / hosting a day · uidout 30 days.
- **Boot bytes:** HOLD'EM's END GAME line now names the time floor — js/games at boot 30,692 of 30,720 B (28 B of headroom: the next meta change
  will need a named raise or a trim).

## FINAL LOCAL TESTS (the Beelink, FRESH emulators + my own `serve.mjs --emu`; THE BUILD MACHINE rule)
- **Rules** 131/131 · **/api** 104/104 · **holdem-server** 22/22 · the daily suites: highrise 11 · freefall 12 · drop 16 · module 24 · sideways 9 ·
  coastclear 17 · password 11 · backup 2 · **unit 3,634/3,634**.
- **Browser:** smoke 36/36 · e2e-prism (FAST) 69/69 (+ the full run 96/96 in Group 1) · e2e-holdem (FAST) 24/24 · e2e-playnow 42/42 · e2e-profiles
  151/151 · e2e-hush 24/24.
- **Harbor** (the groups this pass touches — the slim cards + every room / host / join group: stripfit, platefit, cardfit, fullcard, core, dock,
  room, roomfix, gamestart, newstart, oneseat, makehost, leaveroom, hostleave, leaver, staleroom, stuckjoin, twotabs, oldrules, playercard,
  youpage, guestring, partyroom, crew, roomchat, sololook): **214/214**.
- **The reds, every one (NO RED IS EVER CARRIED):**
  - harbor `roomchat` + `sololook` timed out at "hosted" on the first full run (206/206 checks, two groups FAILED) — THIS PASS's B6: the address
    budget (60 opens an hour) counted the test machine (loopback) as ONE visitor, so a long run's last hosts were refused (the cloud's tagged
    harbor run would have hit it too). Fixed at the cause: loopback is never an ADDRESS budget (`seen-pure.js#isLoopbackAddr` — the new-profile
    limit's own rule) in the open + every call budget; a server test proves it; the re-run 214/214.
  - e2e-playnow WebKit "the shelf never opened" (the pause part, 2 runs of 3): `openCard` tapped PLAY the moment the route said 'title' — on the
    Beelink's software-GL WebKit the city was not SHOWN yet; the same readiness the quit part already waits for (the city shown + its tab) — 42/42.
  - Group 1's JAYWALK v3 server test (a shared room-code counter — fixed), Group 3's own dealer address-budget bug (found by h05 — fixed), the
    shape tests that pinned the old code (updated to the new invariants) — named in their groups above.
- Every server this pass started was stopped at its end (the emulators, `serve.mjs` :5173 / :5174, the old-code worktree removed); Ben's :5190
  left running.

## THE CLOUD (the tagged push 2804c440)
- `tests` GREEN (11 min) · `harbor` — ONE red: `street` 99/100, THE DANCERS' ARMS NEVER JUMP "3 jumps over 1 rad in a frame" (not this pass's
  code — the check itself): the SAME run's speed check read the arms' MAX at 21.4 rad/s, so no step was faster than a dance swing — the rule
  counted ANY step over 1 rad inside 60 ms, a PER-FRAME angle, and a ~58 ms software-GL frame carries a normal 17–20 rad/s swing over it (the
  third time this check went red on the cloud's frame timing — PLAY NOW 0f, CITY A). Fixed at the cause: a JUMP = over 1 rad AND faster than
  `ARM_POP` 30 rad/s (1.5 × the human ceiling its own next check holds) — a pop still fails at any frame rate. Locally `ONLY=motion` 7/7. The second
  (last) tagged push.

## LEFT OPEN — arrived after the final tests started (THE ADD-ON INBOX's rule: the next city pass builds them)
- **Dec 13 8:04 pm — RULES REFUSED on a JAYWALK DAILY chunk** after the Dec 13 publish (a live red: an honest try's chunk refused — THE CHUNK CLOCK /
  a re-send / the deadline are the suspects; not reproduced here). The FIRST job of the next pass.
- **Dec 13 8:10 pm — THE BOOT HANGS ×3** · **Dec 13 8:12 pm — LOST TAP ×3** (the ChromeOS touchpad tap on PLAY NOW).
