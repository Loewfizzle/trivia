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
