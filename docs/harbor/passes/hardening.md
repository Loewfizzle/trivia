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

## GROUP 3 — ABUSE COST, B6–B12 (this commit) — docs/profiles.md + docs/data-model.md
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
