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
