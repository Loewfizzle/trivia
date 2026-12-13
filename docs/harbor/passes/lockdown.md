# THE LOCKDOWN PASS (a city pass — Dec 12–13 2026)

The five FIX NOW findings of THE SERVER REVIEW (`C:\Users\benja\Downloads\NEON\reviews\review-dec12.md` — A1–A5) + B13 + B15, and a safe
rules file the owner publishes before MON DEC 14, 4 AM ET. Every probe named here lives in `Downloads\NEON\reviews\dec12-probes\` (its
README says which proves what); every run was on this pass's OWN emulators — NEVER THE LIVE SITE.

## STEP 0 — the owner's Dec 12 decisions
Recorded in `docs/harbor/decisions.md` "THE LOCKDOWN PASS", `docs/harbor/plan.md` (OWNER'S NOTES — DEC 12, THE LOCKDOWN PASS) and
`docs/launch.md` "THE DATABASE'S PLAN": BLAZE + a budget alert (the owner's step, planned Dec 13) closes "the database off for the month"
(A4 / B18 / Nov 22 S3); NO auto-lock of a room at its first game; PRISM SCORE RUSH solo keeps its board (B1 — the next city pass).

## GROUP 0 — THE SAFE PUBLISH
`Downloads\NEON\database.rules.dec12-safe.json` = the owed Dec 11 file (`database.rules.dec11-sw-daily-a.json` — B16) with `lo/` SHUT
(A5: `lo/$m` `.read` + `.write` false). LIGHTS OUT's lab keeps its own block in `tests/fixtures/lo-lab-rules.json`, loaded into the
emulator by `tests/integration/kit/lo-lab-rules.mjs` (`lightsout-lab.mjs` for its run; `rules.test.mjs`'s `loTest`). `/api/report { lo }`
answers `no_match` off the emulators. Rules suite 125 / 125. The inbox entry + the push notification sent at once.

## GROUP 1 — A1 THE /admin HIJACK (5cd62acf)
All five of the review's steps:
1. **The server sends only short safe strings** — `core/room-logic.js#shortId` (`^[a-z0-9-]{1,16}$` or null) for a room's game id + phase in
   `core/insights.js#liveRooms` (/admin LIVE NOW + STATS), `api/_lib/radio.js#openRooms`, `core/whos-on.js` (+ a solo room's `g`).
2. **The page writes them as TEXT** — `String()` in `js/admin/admin.js` (gameName, the phase), `js/admin/stats-view.js`, `js/screens/harbor/radio.js`.
3. **Rules** — `rooms/{CODE}/game/id` + `game/phase` validate that same short string.
4. **THE RESET only ARMED** — `api/_lib/reset.js#resetArmed`: `RESET_ARMED=1` on the deployment, else 403 `reset_disarmed` before the backup
   is written (leave it UNSET — docs/profiles.md "Setup (production)").
5. **The class (B17)** — a Content-Security-Policy meta tag on `admin.html` + `lab.html` (no inline script, `script-src 'self'` + gstatic +
   the database's long-poll host, `object-src 'none'`, `base-uri 'none'`); `js/ui/dom.js#h()` takes markup ONLY through the code-only key
   `[HTML]` (`Symbol.for('ns.html')` — no JSON / database value can carry a Symbol): a plain `html` key is IGNORED, an `on…` key only takes a
   FUNCTION (a string is never an inline handler), `innerHTML` / `outerHTML` / `srcdoc` refused. All 60 constant-markup sites in 29 files
   switched (each defines `const HTML = Symbol.for('ns.html')` itself — THE STALE-MODULE RULE: no new export from a boot module into a lazy chunk).
**Proof:** the review's `me/v2-admin-xss.mjs` (a visitor's `game: { id: { html: '<img onerror>' } }`, a real owner's /admin in Chromium) →
`REFUSED (401) visitor writes game` + `RESULT: the script did not run` on the new rules; on the OLD rules (loaded into the emulator,
`kit/swap-rules.mjs`) the write lands and still `RESULT: the script did not run` (the server + page halves alone hold — what is live until
the publish). `tests/lockdown.test.mjs` (A1 — shortId, liveRooms, WHO'S ON, h() on a fake DOM, THE SINK GUARD: no plain `html:` key in
js/, the CSP, THE RESET) + `rules.test.mjs` (game id / phase).

## GROUP 2 — A3 GHOST SEATS (771c0c89)
The paid player count = the DISTINCT PROFILES among the real names (`api/_lib/report-pure.js#countReal`): a seat with no profile is never
counted, one profile on several devices counts once. Every board / achievement / race reads that `n`. The dealer the same
(`api/_lib/holdem-store.js` — under 2 profiles dealt in = nothing paid; the knockouts re-bounded by the real n).
**Proof:** `proof/p01-sock-farm.mjs 7 1 <fresh>` → `counted n=1 win=false rank=1 xp +15 [["solo",15]]` (was `n=8 win=true xp +131`);
`proof/p14-overclock-two-seats.mjs` → `n=1 win=false pbs []`, no `overclock-quick` row (was 1,108 + a win) — B2 closed by the same line.

## GROUP 3 — A2 ROOMS PRIVATE (9e48c4db)
- (a) `profiles/{pid}` — the owner, or a REAL room-mate: the reader's own `rooms/{C}/players/{auth.uid}` AND the owner's own seat there
  carrying the pid, where C = the owner's `seats/{pid}/code` — never the self-declared `seats/` row alone.
- (b) a host SELF-claim, while the host is still SEATED (its phone locked — the review's v1b), only from a seat ≥ 2 minutes old or taken before the
  current game's start (`meta/go/at`); a host who LEFT for good is replaced at once as before (the final harbor run's MOVE HERE caught it); the phone asks the same
  (`core/room-logic.js#claimSeasoned` — it never tries a claim the rules refuse). A hand-off (MAKE HOST, the leaving host's heir) unchanged.
- (c) THE REAL CLOSE — `rooms/{CODE}` is read only by its seats, its host, or a phone the SERVER granted: `/api/profile { action: 'roomJoin' }`
  (`api/_lib/room-join.js` — folded into an existing function, the count stays 8; no profile needed) checks the word, writes
  `rooms/{CODE}/grant/{uid}` (server-only), and answers what the join screen used to read (no room / kicked / locked / full / slow_down).
  THE ATTEMPT BUDGET: a MISS costs from the ADDRESS (20 / 10 min, a peppered hash) + the uid (10 / 10 min); every call 60 / 10 min a uid —
  798 words take an address ~6.6 hours. A NEW seat needs the grant (or is the host's own). A room's existence is never told to a stranger
  (no readable status — a public status would hand out the live words for free; the join screen's status comes in the server's answer).
- The client: `room.js#askGrant` before every join + once when a resume's read is refused; a claim = a look + a create-only meta write
  (`claimMeta` — a stranger can't read the room a transaction would read; `meta/createdAt` never changes); a closed room is never read
  again by its closer; `seat.js`'s read of the profile's OTHER device's seat is allowed by a same-profile rule.
- **THE RULES-LAG:** /api out of reach (or the old deploy) → the old direct read: it works on the rules as published today; on the new rules it
  is refused and the phone says COULDN'T REACH THE ROOM.
**Proof:** `me/v1-room-sweep.mjs` → `798 words in 183 ms → live rooms: (none)`, then `REFUSED` for the room read, the profile (before AND
after the self-declared seat), the sit-down, every host claim, kick, lock, delete. `me/v1b-host-takeover.mjs` → every step `REFUSED`, the
room left whole. `rules.test.mjs` (the new LOCKDOWN tests + 9 older ones updated to the seat-only reads) and `server.test.mjs` (the join: a
grant, kicked / locked, 20 misses then `slow_down` for every uid of that address, another address untouched). Smoke 36/36 (every game opened through the new join).

## GROUPS 4 + 5 — A4 · B13 · B15 (eb27760b, fcdbef06)
- **A4 (2)** `processReport` reads the small leaves first (the night record, the game's id + match id, the caller's own seat / participant
  leaf / proof GO); the record checks keep their old answers (425 / 409); a caller the match does not name → 403 before the big read; every
  room / seal path read ONCE a call (`readMemo` — the proof tree was read twice); a refused read over 32 KB is remembered a minute
  (`refusedRead` — memory + `rl/rr_{hash}`: the same answer, nothing re-read).
- **A4 (3) THE CHUNK CLOCK** — "the NEXT index" can NOT be written in RTDB rules (no arithmetic on a key, no child count — a counter would
  need a new field in four games' + five dailies' writers and a RULES-LAG fallback in each). The rules mirror THE CHUNK CEILING instead: an
  index of 2+ digits is taken only once its GO is old enough for its leading digit + length at the game's own rate (7 a second; JAYWALK 9;
  GLOW 10), 2 s of slack — ~2× the judge's own ceiling at any moment; never refuses a run the judge accepts. On all 9 chunk rules (rooms
  jw / hr / ff / sw + dly highrise / freefall / sideways / jaywalk / glow).
- **A4 (4)** `game`: every key the rules don't name ≤ 8 levels, a string leaf ≤ 4,000; `meta/settings/{game}` a known game id (or chat /
  solo) with key names `^[A-Za-z0-9_-]{1,24}$`; `meta/lm` every leaf bounded and its lists are lists. They bound the leaves, not the key count.
- **B13** the player page gives anyone but the owner the sign-up MONTH (`api/_lib/player.js#sinceMonth` — the 15th, noon UTC); MEMBER Nº stays.
- **B15** `core/room-logic.js#sanitizeName` cuts by WHOLE characters (graphemes, else code points) within the rules' UTF-16 budget and drops
  lone surrogates (no regex lookbehind — older iPhones); `ensureProfile` gives a fresh uid link back when the tag / profile write fails; a
  bricked device (uid linked, no profile) is repaired by its next sign-in.
**Proof:** `abuse/b2-blob.mjs` → `REFUSED host stores 0 MB under rooms/BLOB/game` (was 8 MB in 101 ms), `REFUSED (401) a single 4 MB
string`, every stranger read `REFUSED`, `REFUSED (401) 2,000 made-up games under meta/settings`, `REFUSED (401) a 1 MB string under
meta/lm/songs` (it passed until fcdbef06 — the lists must be lists), the report answers in 5–6 ms with no big read. `abuse/b7-daily-store.mjs`
→ `REFUSED 0 chunks × 400 chars` — the node holds 0.00 MB (was 4.27 MB a leg). /api 95/95 (B13, B15 + the bricked repair, the join).
- **NO RED IS EVER CARRIED:** the /api suite's FREEFALL fixture ("a great run to 200 …") searched 80 seeds built from the REAL clock — some
  days none qualified (TESTS ARE NEVER DATE-BOUND). Now a fixed list of 400 candidates: the same pick every run.

## THE CALLS MADE (overrule any)
- **The CSP is a meta tag** in the two pages (not a vercel.json header) — the same on Vercel and on the local server, so the tests see it.
- **No readable `meta/status` / `meta/locked` before the grant** (the prompt allowed those two): a readable status lets a stranger find every
  live word for free, which the server's word check exists to stop; the join screen gets both from the server's answer.
- **A kicked phone keeps reading the room** through its grant (it must see `kicked/{uid}` to leave cleanly — revoking the read would cancel its
  listener before the kick arrives); it can never sit down again.
- **JOINING now needs /api** on the new rules — "Profiles are polish" (CLAUDE.md) now reads: playing works with /api down; joining asks the server.
- **THE CHUNK CLOCK instead of "the next index"** (above) — and the remembered refusal only for a BIG read (> 32 KB), so an honest phone's
  quick retry of a small match is never blocked.
- **A lobby whose host's phone dies (still seated) in the first 2 minutes** waits until a seat is 2 minutes old before anyone takes over (b); a host who left for good is replaced at once.
- **An IDLE room is closed by the SERVER** at the next join of its word, once (a transaction on `hush/{WORD}`) — a stranger's phone can no longer close it (e2e-close-twice).
- **B13 covers the player page** (THE BOARD's stranger face); a REAL room-mate (A2) still reads the stored `profiles/{pid}/at` — the server's
  member numbering + STATS read it to the millisecond.
- **LIGHTS OUT's lab** keeps its rules block in `tests/fixtures/lo-lab-rules.json`, loaded into the emulator only for its own runs.

## FINAL LOCAL TESTS (the Beelink, fresh emulators + my own `serve.mjs --emu`; THE BUILD MACHINE rule)
- **Browser (every join path):** smoke 36/36 · conn 21/21 · presence 13/13 · profiles 151/151 · playnow 42/42 · gone 10/10 · rematch 34/34 ·
  votes 15/15 · console-fix 55/55 · oc-new 80/80 · prism 95/95 · holdem (FAST) 25/25 · jaywalk 124/124 · jaywalk-match 124/124 · highrise
  121/121 · highrise-match 35/35 · freefall 64/64 · freefall-match 130/130 · sideways 34/34 · sideways-match 113/116 on the full run → part C
  41/41 alone (below) · close-twice 6/6 (after the server's idle close).
- **The dailies (a DAILY_TEST server):** daily 176/176 · password 41/41 · coastclear 43/43 · jaywalk-daily, highrise-daily, freefall-daily ALL
  GREEN · glow-daily 20/20 · sideways-daily ALL OK (its go-live opened early: `DAILY_TEST_OFF=drop,sideways`).
- **Harbor** (the room groups — core, dock, room, roomfix, staleroom, stuckjoin, makehost, hostleave, leaveroom, leaver, oneseat, twotabs,
  oldrules, guestring, partyroom, gamestart, newstart, playercard, youpage, roomchat, crew): 174/176 → the two reds were (b) — fixed (a host who
  left is replaced at once; the dropped-host check's seat back-dated) → oneseat, hostleave, makehost, leaveroom, twotabs, room, core, dock 78/78.
- **Emulator node suites:** rules 130/130 · /api 95/95 · progression 10 · sightings 7 · lab 2 · vault-2b 3 · vault-2c 3 · daily-module 24 ·
  password 11 · coastclear 17 · friends 11 · holdem-server 21 · daily-highrise 11 · daily-freefall 12 · daily-sideways 9 · daily-jaywalk 9 ·
  daily-glow 10 · daily-drop 16 · daily-release 12 · daily-week 8 · share-card 5 · backup 2 — all green. **Unit 3,623 / 3,623.**
- **The reds, every one (NO RED IS EVER CARRIED):** `e2e-jaywalk`'s forged chunk at index 900 → now refused by THE CHUNK CLOCK (the check
  updated: 900 refused, one inside the clock written + counted as nothing) · `e2e-close-twice` → the server closes an idle room · harbor
  `oneseat` + `hostleave` → (b) scoped to a seated host · `e2e-freefall-daily`'s exact list of today's dailies was DATE-BOUND (pre-existing:
  GLOW / COAST CLEAR alternate by weekday) → FREEFALL listed + last · the /api FREEFALL fixture's real-clock seeds (pre-existing) → a fixed list ·
  `e2e-sideways-match` part C (5 · ALICE's end-board block; 8 · the solo run's podium within 240 s) red ONCE on the full run under the whole
  browser phase's load (14.7 min), green 41/41 alone (7.6 min); no rules refusal in either run — NOT a LOCKDOWN change; its cause (two waits
  that race the machine's load) is named for the next SIDEWAYS pass, not hidden · `e2e-hush` targets the RETIRED City 1.0 lobby screen
  (`.lobby-screen` / `.hw-card` exist nowhere) — dead before this pass; the hush-word join is covered by smoke + harbor `dock`.
- Every server this pass started was stopped at its end (the emulators, `serve.mjs` :5173 / :5175 / :5176, the probe's :5177); Ben's :5190 left running.
- **THE CLOUD (the tagged push 185a37a0):** `tests` GREEN · `harbor` — ONE red job, `holiday` 106/108: THE PANEL's "THE PARTY IN THE WINDOWS"
  row jumped JUST ME's clock to TODAY at 22:30 — the cloud ran on a SUNDAY, no party then, the row did nothing (a product bug on every Sun –
  Thu, not a LOCKDOWN change; the test is the owner's panel row). Fixed: `core/harbor-remote.js#momentWhen('window-party')` jumps to the
  NEXT PARTY NIGHT on or after the day (the moments' own `partyAt`); `tests/lockdown.test.mjs` pins four fixed dates; `harbor-remote.test.mjs`'s
  Monday now lands on its Friday. Locally `ONLY=panelrows` 37/37 ("· FRI 12/18 22:30"), unit 3,624/3,624. The second (last) tagged push.
