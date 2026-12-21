# CITY PASS 3 — THE STATS SHEET REDONE (Dec 20 2026)

The owner's ☰ STATS sheet (owner-only — no public screen changed). Built from the inbox's two entries to the next city pass:
"Dec 20 11:12 am — THE STATS SHEET: THE DAILIES OUT" + "Dec 20 11:15 am — THE STATS SHEET REDONE". The rules: docs/profiles.md
"CITY PASS 3 — THE STATS SHEET REDONE"; the exception: docs/vault.md "THE OWNER-ONLY EXCEPTION". **RE-PUBLISH: NO** (no rules change).

## START
- `gh run list`: tests + harbor + deploy-watch all GREEN (CITY PASS 2's final push, 50699846392 / 50699846344) — no red carried.
- The lab export (`node scripts/lab-export.mjs https://www.neonspeakeasy.com`): 242 marks, all APPROVE — no FIX to build.
- The inbox: the two STATS entries, nothing else to this pass; re-read after each group's commit — nothing new arrived.
- Own servers: fresh emulators (`npm run emulators` from tests/integration) + `scripts/serve.mjs --emu` (:5173). Ben's :5190 preview server left alone.

## GROUP 0 — THE CLAUDE.md TRIM (df57677f)
CLAUDE.md was 40,852 bytes against the 40,960-byte test. The long SIDEWAYS (v13 · THE CARDS · ONE BOARD · THE WEATHER ZONES), FREEFALL (MAGMA A + B ·
THE WAKE WITHOUT FRAMES · THE CAP), HIGH RISE (THE TWISTS · A HOLD IS NEVER AN UNDO) and BREACH (THE SECRET FILES) lines + the BREACH / PASSWORD doc
rows moved VERBATIM into a new section of their docs — "THE RULES FROM CLAUDE.md (moved Dec 20 — CITY PASS 3)" — one pointer line each left.
→ 38,252 bytes. `scripts/claude-md-coverage.mjs`: it was ALREADY 1 missing at the start (a later pass had edited THE PASSWORD's row THE TRIM had
checked verbatim) — that row now stands verbatim in docs/password.md too → 0 missing.

## GROUP 1 — THE DAILIES OUT (63a90209)
- The sheet's "the dailies · plays a day · finish rate · who" block gone whole: `dailiesBlock`, `whoBlock`, the lazy scoreLine metas, the WHO tabs
  + fold state, `stats-shape.js`'s who / daily lists + `whoList`, the styles (`.st-who` `.st-res` `.st-dly` `.st-dly-cols`, the dead `.st-more`).
- Its SERVER work: `statsSheet` no longer reads `dailyStats`; `dailyWho` (only the sheet read it — 3 reads a day a daily + up to 80 faces every
  rebuild) removed. The snapshot v 3 → **v 4** (an older stored copy is rebuilt, never handed out).
- **/admin's own THE DAILIES unchanged** — `dailyStats` + the shared `dailyChart` (the finish rate still lives there).

## GROUPS 2–4 — PLAIN ROWS · TAP A PLAYER · THREE RANGES
- **PLAYERS AS PLAIN ROWS** (`stats-view.js#nameRow`): MOST ACTIVE PLAYERS + NEW THIS WEEK = name#tag left, the count / JOINED … right, 44 pt,
  one line — a long name ends in an ellipsis, shown WHOLE once its row is opened; HIDDEN as a quiet word after the tag. No slim cards, no stills,
  no fold (ten rows at most). The strip kit is no longer loaded by the sheet. `summarize`'s player faces lost the slim-card fields.
- **TAP A PLAYER**: each listed player carries `pg` (its matches per game in that list's own window — XP: all time) from the same `summarize` loop —
  no read a tap. A row = a `data-press` button; open / close flips `hidden` + `aria-expanded` in place (one open, a second tap closes); a tab pick
  redraws only the list.
- **THREE RANGES**: `games.weekly` (26 calendar Mondays — a week bar = its seven day bars) + `games.monthly` (12) + `games.first`; the phone draws
  nothing before the first counted match (`rangeBars`) and says where the history starts. The tap box: "NOV 17 · 84 MATCHES · 12 PLAYERS" /
  "WEEK OF NOV 16 · 412 MATCHES" / "NOV · 1,730 MATCHES" (`barWords`); the players line on 30 DAYS only. /admin's MATCHES PER DAY is the same
  builder — it gets the ranges too (its module-level view keeps the pick across its refresh).
- **HOW FAR BACK**: results/ is never pruned (CITY G's compaction keeps `st at g o`). The Dec 20 nightly backup: 7,970 counted matches, the first
  **Oct 18 2026** (Oct 13 · Nov 4,141 · Dec 3,816) — 30 DAYS is full; 6 MONTHS shows ~10 weeks; 1 YEAR shows Oct–Dec. Nothing new kept, no cost added.

## THE LOOK (Downloads\NEON\city-pass-3\)
`tests/integration/stats-preview.html` (now: "today" Dec 20, the history from Oct 18, `?long=1` · `?first=d20261210` · `?first=none`) shot through
`shots.mjs --page … --el` (each range with a bar tapped · a player opened · the default tab · NEW THIS WEEK · a short history).
- r1 (390): the rows OVERFLOWED their block (a long name's min-content widened the grid — the count cut off) + the 6 MONTHS tap box ran off the right.
- r2 (390 / 402 / 430): `.st-prows` = `minmax(0, 1fr)` + `min-width: 0` (the ellipsis works); the tap box anchored to the nearer edge from 30 % / 70 %.
- r3 (390 / 402 / 430): an opened row shows its long name whole. 1440 × 900 once (desk/) — the sheet's own width, nothing new to fix.

## FINAL TESTS (local, the Beelink, nothing else busy — fresh emulators for the browser runs)
- Unit **4,010 / 4,010** (`node tests/unit.mjs`). Its first run had 4 reds, all fixed: the file hashes (rebuilt — THE CARRY); champion.test's pin
  on the removed WHO faces (`dailyWho`'s `face` — the pin went with the list); my own new /admin case leaned on the small DOM's missing avatar
  (now a source pin); **three board-font LICENSE files (CITY PASS 2's) were CRLF in this working copy only** — LF in git, the cloud green —
  deleted + checked out again (the test's own fix).
- `scripts/claude-md-coverage.mjs`: 0 missing (was 1 at the start — GROUP 0).
- Smoke **42 / 42** (`e2e-smoke.mjs`, fresh emulators). /api **106 / 106** (`server.test.mjs`, after the smoke — THE CITY D WHO case replaced
  by "THE DAILIES OUT": an old v 3 copy rebuilt, no daily / who in the copy, /admin's dailyStats still answers).
- Harbor groups: none touched (no harbor group opens the STATS sheet) — the whole suite runs in the cloud on the tagged push.
- Rules: not touched — **RE-PUBLISH: NO**.
- Every server this pass started (the emulators, `serve.mjs --emu`) stopped at the end, by PID; Ben's :5190 preview server left running.

## THE CLOUD
The tagged push (0228f9ee): **GREEN** — tests 50706046847 (10 m 12 s) · harbor 50706046623 (12 m 58 s) · deploy-watch 50706046540. One cloud run (of the two allowed). LIVE.
