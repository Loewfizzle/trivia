# THE SERVER-REVIEW PASS — the dailies' items from THE SERVER REVIEW (Dec 15 2026)

The owner's calls: docs/games/plan.md "THE SERVER-REVIEW PASS". The review: `Downloads\NEON\reviews\review-dec12.md` "THE DAILIES" (D3, D5, D6;
the probes in `Downloads\NEON\reviews\dec12-probes\dailies2\`). Model: Opus, effort high.

## START
- The inbox (`Downloads\NEON\ADDONS.md`): no OPEN entry addressed to this pass (the open city-chat entries are the next CITY pass's).
- The last cloud run (`gh run list`): THE PLAYERS' PASS's tagged push — tests + the deploy watch GREEN; nothing red to carry.
- THE LAB export (`node scripts/lab-export.mjs https://www.neonspeakeasy.com`): 242 marks, no open FIX mark (only the export's time moved).
- Step 0: the owner's five calls appended to docs/games/plan.md (6cd2788e).

## GROUP 1 — D3: THE ANSWER, ONE THROWAWAY AWAY
- **(a) THE HOLD for THE PASSWORD + COAST CLEAR** — the shared path: the cartridge's `heldDay` / `heldRow` (finishRun lists a one-try day on /admin's
  HELD LIST before its claim; the XP + streak day paid; RELEASE = `unhold` + the finish's own writers). The record that ENDS the run is marked `hh`
  in its own transaction (`api/_lib/pw.js#judge` · `api/_lib/cc.js#act`); a finished record is never written again.
  - THE PASSWORD: both doors in **≤ 3 guesses** in all (`logic.js#PW_HOLD`). Measured: the Dec 15 backup's 194 both-door runs (37 days) — none
    under 4, one at 4, p10 6, median 9; `sim-password.mjs 20000` — 0.0 % at 3. The review's start point kept.
  - COAST CLEAR: a clear **under 20 s** on its own clock (the pauses out — `logic.js#CC_HOLD`). Measured: the backup's 85 clears (35 days) — fastest
    58.2 s, p10 72 s; `sim-coastclear.mjs`'s 3,000 human-paced clears — best 25 s, p10 53 s. Moved from the review's ~10 s ON THE DATA: 20 s is
    under every honest clear seen with room, and also catches a board typed in by hand (~30 s+), not only a script.
  - /admin's HELD LIST: the two games' rows name their own measure + line (`core/match-report.js#pwHoldWhy` / `ccHoldWhy`); GLOW WORDS' held row
    (it fell through to FREEFALL's "n FL · bounces") got its label in the same line (`js/admin/admin.js#renderHeld` — DAILY_LABEL).
- **(b) THE ANSWER GATE** — `api/daily.js#gateAnswer`: a NON-COUNTING profile's answer / view (start's resume, `ended`, a guess + its repeat, a move +
  a batch) goes through the cartridge's `hideAnswer` while its day is open — THE PASSWORD's shut-door word (`hideWords`), COAST CLEAR's board
  (`hideBoard` → `hid`: the end harbor keeps the player's buoys as buoys). The creation time is read only when an answer carries one (never on a
  plain dig), kept per warm function.
- The fixtures that played an impossible run to test something else now play honest ones: password.test (a crack in 4), coastclear.test (the
  ONE-SPOT clear past 20 s), daily-week (the helper: + 2 misses at THE BACK ROOM — every expected number moved with it), daily-module (DAILY POINTS
  from a 4-guess crack).
- Tests: `tests/server-review-dailies.test.mjs` (pure — the lines, the filters, the rows, unhold) · `tests/integration/server-review-dailies.test.mjs`
  (the review's e01 / e02 as cases: a throwaway gets no word / board on every path; a 2-guess PASSWORD + a ~0 s COAST CLEAR held, on the list,
  XP paid; RELEASE restores them in full; an honest median run never held).

## GROUP 2 — D5: THE SHARE CARD
- **(a) ONE CODE, ALWAYS** — `api/_lib/share-card.js#claimSlot`: the slot's transaction never aborts (a code already there is written back — a
  compare-and-set), a claim that still did not commit reads the slot afresh. The cause of the review's extra card: the parallel uploads in one
  process aborted on a cold first attempt's NOT-YET-CONFIRMED mint and answered it; the database then refused that mint. The same fix at
  `api/daily.js` `start` (`startedAt` — the review's E6). Proven both ways: the new tests are RED on the old claim (two codes · two stamps) and
  green on the new one — 10 different pictures at once, 3 rounds onto a slot with its code + 1 onto an empty slot → one code, one card; 10
  parallel starts → the stored stamp.
- **(b) /admin's ONE TAP** — a player → SHARE CARDS → REMOVE ALL CARDS + BLOCK UPLOADS (`blockShares`, `shareBlock`, audited): the block
  (`ppriv/{pid}/shb` — inside a server-only node: no new top-level node, no rules change) then every live card of theirs; an upload →
  403 `share_blocked` (the phone shares the picture itself — its upload simply answers no link); the second tap unblocks (old links stay dead).
- The emulator suite now clears the card nodes it writes (share-card.test.mjs reads `shr` whole and ran red after it once).

## GROUP 3 — D6: GLOW WORDS' WRITE BOUND
- **RULES CHANGED** (`dly/glow/$day/w/$uid/c/$i`): keys 0…399 + ≤ 12 words a chunk — an oversized body is refused, never stored; a run's node
  ≤ ~200 KB (was ≈ 5.2 MB; ~1 MB reachable inside the window since THE CHUNK CLOCK). The judge reads the same keys, ≤ 400 words
  (`glow-run.js#CHUNKS_MAX` / `WORDS_MAX`). The ack: `tests/fixtures/rules-live.ack.json`; the whole file: `Downloads\NEON\database.rules.dec15-review.json`.
- **Measured:** `buildDay` over 20,000 days — words median 77 · p99 155 · p999 191 · MAX 254 (seed 14355); the raw rolls' max in the sample 238.
  The phone sends distinct checked words, ≤ 12 a chunk, one write in flight → honest chunks ≤ 254 < 400.
- **THE PASSWORD + COAST CLEAR** (the other per-run nodes this chat owns): both records are SERVER-written and bounded by construction — THE
  PASSWORD ≤ 12 five-letter words (a 13th guess is refused `done`); COAST CLEAR stores a move only when it CHANGES the run (a repeat is free,
  nothing after the end) — ≤ one a cell + its chords, a batch ≤ MAX_BATCH. Nothing to bound; a unit test pins both.
- **Seen, left to their own chats (not touched here):** THE DROP's chunk store (D6 / E4 — the inbox has it for PRISM DROP's next pass, with D4);
  JAYWALK's proof node (EJ1 — keys 0…9999 × 400 chars a try, ~4 MB a try under THE CHUNK CLOCK's ceiling); HIGH RISE's legs (EH3 — 10,000 chunks
  a leg, `today` re-reads the open run's legs every call); FREEFALL + SIDEWAYS share the same 0…9999 key shape — each needs its own measured cap.
- Tests: `tests/server-review-dailies.test.mjs` (the 254-word grid whole; keys past 399 unread; the rules' pattern = the phone's; THE PASSWORD +
  COAST CLEAR records bounded) · `rules.test.mjs` (13 words / key 400 / key 1000 refused; 254 chunks + key 399 land) — 131 / 131 green;
  `daily-glow.test.mjs` 10 / 10.

## THE FRESH-EYES REVIEW (a subagent — the review's probes re-run on the new code + the server diff read)
- **Probes (adapted copies in the scratchpad — the originals need the old leak + Dec 12's players):** e01 → the throwaway's shut door: `word
  … null` on the answer, the k-repeat, `ended`, a resume; a 2-guess paying finish ×6 at once → ONE outcome, `counted:false … held:true`,
  `points:null`; RELEASE → n 2→3, 100 points, SAFECRACKER, on EVERYONE; two parallel re-releases → `gone`; three more finishes move nothing.
  e02 → the caught throwaway (single digs AND a `moves` batch): `reveal … null hid=1`; a 29-ms clear → held, "A CLEAR IN 0.0 S (THE LINE: UNDER
  20 S)"; RELEASE → GHOST RUN + 100 points, once. GLOW (the emulator's rules = the repo's, byte for byte): key 399 + 12 words ALLOWED; keys 400 /
  999 / 1000 / 9999 / `0400` / `07` and 13 words REFUSED; a burst → the node holds 400 chunks = 192 KB. e57 / e58 / e59 → ONE distinct code, one
  card, every round. ALL PASS.
- **Its findings, built:** (1) the gate opened for YESTERDAY's day, which can still be finished + counted today → gated while a run of it can
  finish; (2) a DON'T COUNT profile kept the word / board → gated; (3) /admin's player view read the whole card index on every open → only the
  block's state now (the cards are found by the tap itself); (4) the last six-cap (`share-card.js`'s `games.slice(0, 6)`) gone; (5) a stale
  MAX_ROWS comment in `dailies.js`. (6) PRE-EXISTING, every held daily alike: a same-day profile whose own run trips a hold reads BEING CHECKED
  (x = 2) but no HELD row is written for it (it could never count) — left as it is, named for the owner.

## GROUP 4 — A SEVENTH DAILY
- `js/daily/today-logic.js#MAX_ROWS` (6) is GONE: `dockState` (the dock's count), `sweepState` (THE GAUNTLET meter) and SHARE TODAY
  (`share-today.js` — its line, `planToday`'s sections + NOT YET) read `today.dailies` whole. TODAY always drew every ticket; the server's GAUNTLET
  (`core/daily.js#sweptDay`) was always every live daily — the phone alone stopped at six (a 7-daily day: six segments, "every daily done" and
  the dock ALL DONE with one daily left). SHARE TODAY at 7 – 8 finished = THE BIG FIVE scaled (the six-card's gap kept — it stops a stat line
  reading as the next name's; names ≥ 36 px on the 1080 card at 8).
- Tests: unit (`server-review-dailies.test.mjs` "A SEVENTH DAILY" — 5, 6, 7, 8 dailies: the dock, the meter, SHARE TODAY's line + sections +
  layout, the server's GAUNTLET) · `share-today.test.mjs` (8 finished → 8 sections, was pinned at 6) · `e2e-seven-dailies.mjs` at 390 × 844
  (10 / 10; RED 5 / 10 on the old code: the dock ALL DONE with one left, a 6-segment meter, no NOT YET). Shots: `Downloads\NEON\server-review-dailies\`
  (meter-6of7-390 · meter-7of7-390 · share-6of7 · share-7of7 — the share card's GLOW / JAYWALK / FREEFALL read 0 there: the fixture writes only
  the day's score, no run record, so their own share inputs are empty — the layout is what is judged).

## THE FINAL LOCAL RUN (the Beelink, nothing else busy — fresh emulators before the browser suites)
- Unit: `node tests/unit.mjs` — 3,739 / 3,739 (two more tests had pinned the six-row cap: daily-screens "THE SWEEP meter" + share-today — both
  now assert the owner's rule).
- Emulators (`cd tests/integration && node --test …`): server-review-dailies 7 · password 12 · coastclear 18 · daily-release 12 · daily-week 9 ·
  daily-module 24 · daily-glow 10 · daily-jaywalk 9 · daily-sideways 9 · daily-highrise 11 · daily-freefall 12 · daily-drop 16 · share-card 5 ·
  backup 2 · progression 10 · rules 131 · server 104 — all green.
- Browser (fresh emulators): smoke 38 / 38 · e2e-password 42 / 42 (+ THE ANSWER GATE on the real screen: a same-day profile locked out sees no
  word) · e2e-coastclear 44 / 44 (+ a same-day profile CAUGHT sees only its 3 spots; its answers in THE NO-LEAK sweep) · e2e-glow-daily 20 / 20 ·
  e2e-glow-daily-b 28 / 28 · e2e-daily 176 / 176 · e2e-seven-dailies 10 / 10.
- **Reds met + fixed (none carried):** e2e-coastclear stopped at its PAUSE — its room fixture predated THE HARDENING PASS's party rule (the other
  player's own seat): now `kit/party.mjs`, like the unit suites (pre-existing, never in the cloud). e2e-password / e2e-coastclear / e2e-daily /
  the unit + emulator fixtures above that played a fresh profile or an impossible run: now a counting profile / an honest run, as each check meant.
- The harbor suite: not touched by this pass (no city code) — not run (THE LOCAL TESTING RULE).

## THE CLOUD RUN
- The tagged push (ca2f3b40): the tests run GREEN (every job), the deploy watch GREEN; harbor skipped (no city code). Live at ca2f3b40. RE-PUBLISH owed (GLOW's chunk bound) — the ack stays until Ben confirms.
