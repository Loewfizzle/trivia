# THE TRIM + GIFT PASS (Dec 16 2026) — a city pass

**RE-PUBLISH: NO** — no rules change (`gifts/` and `ppriv/` stay server-only: no client rule reads or writes them).

## START
- `gh run list`: every run green or skipped (the last tagged push, JAYWALK — THE LOCKDOWN 0aaf79df: tests + deploy-watch green). GROUP 0: empty.
- The inbox (`Downloads\NEON\ADDONS.md`): no OPEN entry addressed to this pass. The four city entries ("NEXT CITY PASS" — Dec 14 11:40 am, 1:06 pm,
  Dec 15 10:26 am, 12:07 pm) were already ✓ done by THE SAY CHEESE PASS + THE LID PASS. Read again after every group's commit and before the
  final tests: nothing new.
- `node scripts/lab-export.mjs https://www.neonspeakeasy.com`: 242 marks, no open FIX mark.
- My own emulators (`npm run emulators` from tests/integration) + `scripts/serve.mjs --emu` (:5173); the owner's :5190 preview left alone.

## GROUP 1 — THE CLAUDE.md TRIM (commit 5411df87)
- **40,925 → 35,571 bytes** (under the 36,864-byte housekeeping target; the size test stays at 40 KB). After Group 2's one clause: **35,644**.
- MOVED VERBATIM (37 rule lines + the dailies' header) into each doc's new section **"THE RULES FROM CLAUDE.md (moved Dec 16 — THE TRIM: the text
  CLAUDE.md held, verbatim)"**: the city's 18 per-feature lines + THE DAY PAINT → docs/harbor.md · THE VAULT block + SLIM CARDS EVERYWHERE / THE YOU
  ROW / THE LIVE LANE → docs/vault.md · the dailies → docs/progression.md + docs/glow.md · the JAYWALK · HIGH RISE · FREEFALL · SIDEWAYS line → each
  of the four game docs · THE BOUNCER + LIGHTS OUT (PAUSED, the owner Dec 15) → docs/bouncer.md / docs/lightsout.md, one line each in CLAUDE.md
  ("PAUSED — not a game; its rules: …") + one shared doc-table row.
- CLAUDE.md keeps ONE pointer line per area (naming every rule moved, so a search still finds it). Kept whole: the doc table, the ground rules,
  THE ADD-ON INBOX, NEVER STOP TO ASK, NO RED IS EVER CARRIED, deploy / tags / cloud runs, THE RULES-LAG, the server-judges + anti-cheat lines,
  THE SHELL + NO PILLS + the corner buttons, the multiplayer mechanics, the testing rules, working efficiently, the file layout + data model.
- ADDED: THE LOCKDOWN's standing line (that pass had no room): "A MATCH ID IS STAMPED ONCE (`rooms/{CODE}/pm`, all four proof trees) · a proof
  tree's lock is its own (`room-logic.js#proofLockMs` — JAYWALK 35 min) → docs/jaywalk.md "THE LOCKDOWN"."
- THE PROOF: `scripts/claude-md-coverage.mjs` now also checks the CLAUDE.md before the trim (8dd18cc8) — its names, AND every "- " / "| " rule line
  the trim took out must stand VERBATIM in a docs/*.md: **0 missing** (both refs). `tests/claude-md-size.test.mjs` + a guard: every doc a CLAUDE.md
  line sends to "moved Dec 16 — THE TRIM" holds the section (the coverage script itself needs git history a shallow cloud clone lacks).
- The header note (THE CLAUDE.md DIET) records the trim and its bytes.

## GROUP 2 — THE GIFT CHECK (commit 10ceae4e) — docs/vault.md "THE GIFT CHECK", docs/profiles.md
- (a) **THE RECORD**: `gifts/{card}` + `seenAt` + `choice` ('worn' WEAR IT — believed only when worn | 'kept' LATER) at a player's close; + `eq`
  (EQUIP FOR THEM) + `again` (SHOW AGAIN). **A gift from before this pass**: still queued = WAITING; its line gone = SEEN (no date).
  **:]#5061's SAY CHEESE**: NOT READ FROM HERE — the live database is never read from the PC (no service account here, NEVER THE LIVE SITE). The
  first look at /admin → GIFTS after this deploy says it in the top row: **WAITING** = its reveal still waits for their next open (they have not
  seen it); **SEEN (before the record began)** = they saw it before today (the line was cleared); + **WORN NOW** if they wear it.
- (b) **/admin → GIFTS**: the GIVEN cards first, the newest on top: TO name#tag · MEMBER Nº · GIVEN <when> · the state tag + WORN NOW · YOU
  EQUIPPED IT FOR THEM <when>. No pid on screen (the list carries none).
- (c) **EQUIP FOR THEM** — the owner's explicit override, HIS button only, ONCE (`done_once`); refused when not given / not in their items /
  already worn; the write = their own EQUIP IT's; audited; a confirm SHEET (YES, EQUIP IT · CANCEL). A waiting reveal opens on EQUIPPED ✓ + DONE.
- (d) **SHOW AGAIN**: re-queues a seen gift (refused while it waits — `waiting`); audited; /admin: "WAITING — shown again".
- (e) **THE REVEAL MADE KID-SIMPLE**: YOU GOT A GIFT · the card's NAME (gold, big) · ONE OF ONE · FROM THE HOUSE; one big WEAR IT (pink main, xl);
  a small LATER. Refine 1: a dark backing behind the headline (the title's tagline showed through "SAY CHEESE"). **FOUND + FIXED — IT COULD BE
  MISSED**: a match starting while the reveal was up (`room-city.js`'s `closeAll`) closed it AS SEEN — `vault/full.js` now tells `onClose('forced'
  | 'replaced')` and the reveal sends no `giftSeen`: the gift plays next open. `/api` down at the open: nothing shown, nothing marked (proven).
- (f) **THE NAME CASE** (":]"): `parseTag`, `nameKey`, the tag key `tags/:%5d/<tag>`, `boardName` (shown as typed, not "Player"), /admin's row,
  the reveal's card — all handle it (unit + /api + E2E, on the emulators).
- **NAMED CALL (an owner word over an older rule)**: the reveal's button reads **WEAR IT** — the owner's own words this pass ("it IS EQUIP IT") —
  the one exception to LOBBY 2.0 A's EQUIP, NOT WEAR (player text says EQUIP). The lab's preview line was reworded to keep that guard green;
  /admin's WORN / KEPT / WORN NOW are owner-only words. Listed under OPEN FOR BEN to flip back in one line if he prefers EQUIP IT.
- Older guards that named the old words / the old one-writer rule were moved to the new words, as strict: `giftGive` still never writes the worn
  card (and `giftEquipFor` is the ONE writer — counted); the reveal's pink main is WEAR IT, its quiet close LATER; `close(why)` still runs once.
- Screenshots (two refine passes each): `Downloads\NEON\trim-gifts\r1\` → `r2\` → `r3\` — the reveal at 390 / 402 / 430 / 1440, EQUIPPED ✓, the
  pre-equipped reveal; /admin's rows (WAITING · WORN · KEPT · EQUIPPED FOR THEM) at 390 / 402 / 430 / 1440; both confirm sheets. Refine 2: the
  state tag in the record's own colour (KEPT blue, WORN green) + WORN NOW its own tag; the two buttons side by side; the sheet's YES short.
- Seen, not this pass's: on PAT's pre-equipped reveal the plate's level read "LV" for a moment (the level's own entry on the full card) — not
  changed.

## GROUP 3 — THE GOAL SAYS ROOMS (commit 1043444b) — docs/progression.md
- Play 8 matches with friends · Win 3 matches with friends · Play 5 different games with friends · Play 4 matches of <GAME> with friends (the name
  non-breaking) + "Room matches count · solo runs and dailies don’t" under the bar. ONE place: `core/ranks.js#weeklyGoal` + `GOAL_NOTE`.
- Refine 1: PRISM DROP split over two lines → its spaces non-breaking. Refine 2: at 390 "friends" alone on a third line → a goal over 30
  characters sets a little smaller + `text-wrap: balance`: two even lines at 390 / 393 / 412 / 430 (`Downloads\NEON\trim-gifts\goal\`;
  `profile-preview.html?wk=<week key>` new). No change to what counts or pays.

## THE FINAL TESTS (the Beelink, one suite at a time; logs in the pass's scratch)
- **Unit** `node tests/unit.mjs`: **3,761 / 3,761**. Earlier runs in the pass, each red fixed at its cause: (1) five guards met this pass's
  own changes — `gift-cards.js` named SAY CHEESE in a comment (NAMES ONLY TO OWNERS — removed), the lab's preview line said WEAR (EQUIP, NOT WEAR —
  reworded), and three older gift guards named the old words / the old single writer (moved to the new words, as strict — above); (2) THE DOCS'
  LINKS: the docs named this log before it was written.
- `scripts/claude-md-coverage.mjs`: **0 missing** (48e3e157 + 8dd18cc8 — 37 moved lines verbatim). CLAUDE.md **35,644 bytes**.
- **Rules** `rules.test.mjs` **133 / 133** · **/api** `server.test.mjs` **105 / 105** (+ THE GIFT CHECK; the two older gift tests unchanged, green).
- Fresh emulators, then: **smoke 38 / 38** · **e2e-gifts 38 / 38** (3 earlier runs in the pass, all 38 / 38) · **strip-match** 85 strips, 0 over ·
  **card-swap** 85 slim + 85 full, 0 over · **page-loads** 26 / 26 (Chromium + WebKit — /admin among them) · **harbor ONLY=vault,progress 69 / 69**
  (the full card's close + the profile).
- `node scripts/build-file-hashes.mjs` after every js / css change. THE BOOT BUDGET: no change — `core/ranks.js` now imports `config.js`, already
  in the boot graph; the reveal + /admin are lazy / off the boot.

## THE CLOUD (the first tagged push, 9c3a80d0)
- tests **green** · deploy-watch **green** · harbor: **14 of 15 jobs green; lobbyfix 75 / 76** — "…the lines walk in UNDER the lit sign (the host
  **wait** at 2454 ms, 13 tubes lit)". Not this pass's code, its cause found anyway: the check's `waitFor` saw the host WALKING, then a SECOND read
  a moment later found the walker paused in the line ('wait') — two reads of a moving walker is a race. FIX (`harbor-e2e/lobbyfix.mjs`): the
  moment the condition first holds is CAPTURED in that same evaluation (the pose, the start's age, the lit tubes of that frame) and the check
  reads the capture — the same claim, no slack. Locally `ONLY=newstart` 3 / 3 green (16 / 16 each: walk at 2505 / 2429 / 2461 ms, 13 tubes lit).
  The second tagged push (the pass's last cloud run) confirms it.
- The second tagged push (9d47a357): **tests green · harbor green (every job) · deploy-watch green** — LIVE at 9d47a357.

## OPEN FOR BEN
1. **RE-PUBLISH: NO.**
2. **YOUR STEP**: https://www.neonspeakeasy.com/admin → GIFTS → SAY CHEESE (now at the top) → read its state; to put it on for them: EQUIP FOR THEM →
   YES, EQUIP IT. Their next load wears it; if the reveal still waits it plays next open already EQUIPPED ✓.
3. **A CALL, named not asked**: the reveal's button says **WEAR IT** (your words) though the site's rule is EQUIP, NOT WEAR for player text —
   say "EQUIP IT" and it flips in one line.

## SERVERS
Started by this pass and stopped at its end: the emulators (`npm run emulators`, twice — fresh before the browser suites), `serve.mjs --emu`
:5173 (twice), e2e-gifts' own `serve.mjs` :5186 (each run stops it). The owner's :5190 preview untouched.
