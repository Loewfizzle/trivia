# HIGH RISE — THE ANTI-CHEAT PASS: THE HOLD · THE COPYCAT · THE END-BURST · THE DAILY's HELD DAY (Nov 29 2026 · the Beelink · Opus 5.5)

The owner's decisions: `docs/games/plan.md` "HIGH RISE ANTI-CHEAT (owner, Nov 29)". As built: `docs/highrise.md` "THE HOLD", "THE COPYCAT", "A MATCH's
END-BURST". **RE-PUBLISH (rules): NOTHING** — `database.rules.json` untouched (`ffheld/` + `dly/…/x` are server-only; the emulators' `testHrAntiCheat` flip
is read by the server alone). The game's look, feel + timing, the engine, the rules + REPLAY = LIVE: unchanged (the `drop` event always carried the cut
position + the tick). Nothing new in the cartridge's start bundle. Logs + shots: `Downloads\NEON\highrise-anticheat\`.
THE ADD-ON INBOX: the "FIX PASS C" entry (HIGH RISE's half) built + marked; nothing new arrived. THE CARD LAB: 226 marks, no open FIX.

| group | commit | what |
| --- | --- | --- |
| Step 0 | bfa85dab | the owner's decisions in docs/games/plan.md (+ the lab export) |
| 1–3 — THE HOLD · THE COPYCAT · THE END-BURST · THE DAILY | 8b4fdaf6 | `hold.js` · `copycat.js` (the server's) · the judge · the report · `ffheld/` · /admin · the daily + its words · the sims |
| the close | (the tagged commit) | the suites' flip, the E2E's held day (section 3c), the docs, this log |

## GROUP 1 — THE HOLD (what "too perfect" means for HIGH RISE)
The measure: each tapped drop's distance from the dead-on moment, in half ticks, from the server's own replay. A human's timing error spreads over many
ticks; a script sits on one — or spreads in a way no timing error does. FIVE lines (the table with every number: docs/highrise.md "THE HOLD").
**The sweep** (`node scripts/highrise-hold-sim.mjs 1000` → `hold-sweep.md`; + 10,000 seeds a mode for the two sharpest bots → `big.txt`):
| signal | honest, the most (93,000 runs — every bot of bot.js + matchsim.js, solo · match · daily) | the perfect-timing script | THE LINE |
| --- | --- | --- | --- |
| drops on the commonest tick (40+) | 73 % | 100 % | 85 % |
| even-sweep drops on one tick (40+) | 81 % | 100 % | 90 % |
| the best perfect streak | 303 (solo; a match / the daily cap at 200) | 379–399 | 340 |
| a 190+ streak's drops 1.5+ ticks off (≤ 200 floors) | 7 % | (the in-the-window jitter: 9–25 %) | 8.5 % |
| 80+ even drops, none past ± 1 tick: dead-on at least | 45 % | (the ± 1 jitter: 18–50 %) | 42 % or fewer |
**No bot held: 0 of 93,000.** The scripts — perfect · a fixed offset · dead-on with the odd sweeps at random · one drop in 20 a tick off · any tick inside
the perfect window — **15,000 of 15,000 held**. **The ± 1-tick jitter: 2,956 of 3,000** (it plays below our best honest bot; a Gaussian script as wide as that
bot, σ ≥ 9 ms, can not be told from it — HONEST ALWAYS COUNTS wins).
A held run: XP + the streak paid (a played row); no board row, AVERAGE, cards, wins-board win or `sv`; `'held'` in `rejected` → `ffheld/` → /admin "Held
runs" (HIGH RISE n FL · perfects · best streak · WHY) → RELEASE (the tower on the board, the FLOORS in THE AVERAGE, the cards) once / REJECT.

## GROUP 2 — THE COPYCAT + THE END-BURST
ALIKE = the same floor with the same CUT (30 in a row), or within one tick (75 in a row), or either on 90 % of 60+ drops → the LATER node `'copy'`, still
PLAYED. Honest pairs (17,920; 12,880 of them near-perfect clones): ≤ 17 in a row · ≤ 57 within a tick · ≤ 83 % shared — 0 flagged. Exact + ± 1-tick copies of 60+ floors:
358 / 358; ± 2 ticks kills its own tower (52–65 floors, median). THE END-BURST: `proof.js#END_BURST_MS` 20 s, a MATCH only (the host's podium + the server
the same file; proof.js 9,553 → 9,556 bytes — its long comments moved to docs/highrise.md).

## GROUP 3 — THE DAILY + THE SCREENS
A review-held day: the judge's answer carries `hh` (every leg's drops — holds never hide it) → XP + the streak, out of the histogram / the top / the points /
DAILY BEST, its row on the HELD LIST (`highrise-daily` — a RELEASE writes no board). `x/{pid}` = 2 → `today.checked` → the shared ticket says YOUR SCORE IS
BEING CHECKED (**JAYWALK's + FREEFALL's tickets too** — FREEFALL DAILY B's OPEN 6), the end card (JAYWALK's too), TAP A TICKET's sheet, SHARE (the section's
stat line, THE POSTER's tag line, the plain line). A lock + resume that is not review-held says neither (pinned).
Shots (390, night + day): `shots\hb-06-checked-*.png`.

## THE CALLS I MADE (named — yours to overrule)
1. **The end screen of a held SOLO / MATCH run shows no line of its own** — FREEFALL's + JAYWALK's show none either (the prompt asked for "the same quiet
   line FREEFALL / JAYWALK show"): YOUR BEST simply stays, no NEW BEST. OPEN FOR BEN 2.
2. **THE HOLD has five lines, not one** — the first two catch the perfect script; the other three its jitters.
3. **S5 (a hold's longest) not ported** — it is not in this pass's Step 0; HIGH RISE's hold re-enters the same slab at tick 0 and gives no look ahead.
4. **The daily's RELEASE** writes no board and never rewrites the day's list (FREEFALL's + JAYWALK's rule).
5. **HELD for a SAME-DAY profile** — COUNTS FROM TOMORROW (its day never counted: no row on the HELD LIST).
6. **JAYWALK's daily end card** — one line changed (held → BEING CHECKED), so card + ticket agree.
7. **SHARE's LINK on a held day** is refused like every non-counted day's (the picture itself is shared).
8. **CLAUDE.md** — the old "THE HOLD (`engine.js#holdAwake`)" in HIGH RISE's line reads THE AUDIO HOLD now (the name clash).

## FOUND BEFORE THE PUSH
My first wiring had the lazy daily chunks import a NEW export of the boot's `today-logic.js` (THE STALE-MODULE RULE: a phone between two deploys would not
open the daily). Each lazy module now carries the words itself; a test pins it.

## THE FINAL RUN (local — this pass's own fresh emulators + `DAILY_TEST=1 serve.mjs --emu`, one suite at a time)
- Unit **2,955 / 2,955** (new: `tests/highrise-anticheat.test.mjs`, 9; the zero-garbage, boot + registration guards in it). Boot under 310 modules / 6,500 KB
  (its comments trimmed into docs/harbor/boot-headers.md — nothing raised). HIGH RISE **2,592 of 2,600 KB** (was ~2,594).
- `rules.test.mjs` **109 / 109** · /api: `server` **81 / 81** (new: HIGH RISE held → RELEASE + REJECT) · `daily-highrise` **9 / 9** (new: THE HOLD on a day) ·
  `daily-freefall` 11 / 11 · `daily-module` 24 / 24 · `daily-jaywalk` **6–8 / 8**: its fixtures play a bot on a RANDOM course and go red when it dies early
  ("the strong try reached 50") — 8 of 12 runs green with this pass, 11 of 12 on 17dd09c's own code; not this pass's code (OPEN FOR BEN 3).
- Browser: `e2e-highrise` FAST **121 / 121** · `e2e-highrise-match` **72 / 72** · `e2e-highrise-daily` **40 / 40** · `-daily-b` **24 / 24** (section 3c) ·
  `daily-tickets` 5 / 5 · `e2e-jaywalk` FAST **123 / 123** (the first run 121: two controller-press timing checks; green on the next) · `e2e-freefall` FAST
  **61 / 61** · smoke **27 / 27**. Not re-run after the stale-module fix (no file of theirs changed): e2e-highrise · -match · e2e-freefall · smoke.
- Every server this pass started was stopped at its end.

## OPEN FOR BEN
1. **RE-PUBLISH: nothing.**
2. **The held SOLO / MATCH end screen** — FREEFALL + JAYWALK show no line there, so HIGH RISE shows none. Want YOUR SCORE IS BEING CHECKED under YOUR BEST in
   all three? (one line each + the report's answer naming it)
3. **JAYWALK's `daily-jaywalk` suite** plays its bots on a random course: pin its day secret in JAYWALK's next pass (the entry to JAYWALK is in the inbox).
4. **THE HOLD is calibrated on sims, not people:** after the deploy glance at /admin → Held runs. A HIGH RISE row from someone you know is human = tell me;
   the numbers are one block (`js/games/highrise/hold.js#HOLD`).
5. A script that jitters as wide as our best bot is not told from it (named above) — its scores are that bot's, no better.
