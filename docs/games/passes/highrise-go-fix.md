# HIGH RISE GO FIX — THE SOLO GO STAMP · THE END GRACE · PLAY AGAIN · CONNECTING… · THE DEAD GRACE · THE HUD MEASURE (Nov 28, 2026)

The owner's decisions: `docs/games/plan.md` "HIGH RISE GO FIX". HIGH RISE is LIVE: an honest run must always count. The look + feel are unchanged
(+ the word CONNECTING…); touch, the controller and REPLAY = LIVE are as before; the wake hold and three.js's build untouched.

**RE-PUBLISH: `database.rules.nov28-gofix.json`** (Downloads\NEON — Firebase console → Realtime Database → Rules → Publish). Changed: the `go` rule of
`rooms/{CODE}/jw` + `rooms/{CODE}/hr` only (the dead date branch out). Nothing depends on it: the branch had already expired by its own date.

| group | commit | what |
| --- | --- | --- |
| Step 0 | c7482cc3 | the decisions (+ e62531a4 the lab export: 226 marks, no open FIX) |
| 1 + 2 | 0e14bed4 | THE SOLO GO STAMP · THE END GRACE · PLAY AGAIN · CONNECTING… |
| 3 | 363b1ddb | THE OLD-CODE GRACE out + THE PROBE |
| 4 | cd11523c | THE HUD MEASURE |
| 5 | (after it) | the held-run wording test |
| the inbox | (after it) | THE MATCH FIXES (FREEFALL FIX B's HIGH RISE half) + the FRIENDS ONLY check |

## GROUP 1 — THE SOLO GO STAMP (`view.js#askGo` · `go.js`)
- The GO write = `runTransaction(ref, cur => cur == null ? serverTimestamp() : undefined, { applyLocally: false })` — FREEFALL's exact pattern. PAD + GO's
  7 tries, ~9 s and NOT COUNTED on total failure stay. THE DAILY's GO (the server's START) is untouched.
- **Found in the SDK's code:** a transaction in the air when the socket drops is CANCELLED ("disconnect"); the old plain set stayed queued. Without care
  that read as a refusal (or, after 4.5 s, as "too late": given up with the line back). `droppedWrite`: sent again, no try spent; a refusal
  behind a drop is the rules' 5 s window — "no answer", never the re-publish alarm.
- **A late answer never starts a half-burnt fuse:** a GO ≥ 2.5 s old when its answer lands (the first slab's fuse is 4.9 s) used to start the run
  that far in — TOO SLOW on floor 0 at worst. Now a fresh GO (a match of its own) is asked for at once.
- **THE PROBE.** (1) `rules.test.mjs`, the real SDK on the emulator with the room's live mirror, the GO held in the air: the OLD plain set — twelve looks,
  each showed the phone's estimate, and the server then stamped another value > 0.8 s later; the transaction — twelve of twelve looks empty, then the
  server's value and only that. (2) `tests/highrise-go-fix.test.mjs`, 40 lines: the old way started on the estimate 40 of 40 times, the new way 0.
  (3) the browser (`e2e-highrise` step 8): 55 looks round a 5.5 s dead line — none showed anything but the server's GO.
- A delayed commit (up to 8 s, the phone's clock ± 2 s off) proves + counts; the server's replay = the phone's tower, 50 of 50 seeds.

## GROUP 2 — THE END GRACE · PLAY AGAIN · CONNECTING…
- `match.js#END_GRACE_MS` 4 → 9 s (the director + `liveOf` read it — the server's report hold with it). Test: a capped tower on a 5 s-late line — the
  old step scored it short, the new one = the server's floor.
- **PLAY AGAIN after an unproven run** (`view.js#again` · `line.js`): the line's own answer ≤ 3 s (nothing written on a dead line) → `game.x/{uid}` →
  `final` → THE INSTANT AGAIN → the new match's own GO. Measured on the emulators: line back = PROVEN 0.1 s after the tap, counted; line dead =
  3.1 s, then NOT COUNTED — NO CONNECTION; the line coming back mid-run changes nothing under the player.
- CONNECTING… (`stage.js` · css): after 0.5 s, in the tip's place, gone with the wait. Shots: `Downloads\NEON\highrise-go-fix\connecting-*.png`
  (375 · 390 · 430 · 1440, night + day).
- Found on the way: PLAY AGAIN on the NO SIGNAL card dropped a PROVEN run's unsent tail (the writer was reset) — it keeps its taps + `e` now and counts.

## GROUP 3 — THE TIME-BOUND TESTS + THE DEAD GRACE
- **The 7 tests (before → after):** they were already green on 39dfdcad — JAYWALK FIXES + MATCH (55c55d0a, Nov 28) had made them write THE STAMP / `cv`
  (rules 102 / 107 → 107 / 107; /api 76 / 78 → 79 / 79). What was left: the dead branch, and the tests that still proved the GRACE on fixed
  clocks. Now they prove the truth after it: an unstamped GO is REFUSED (a set, a transaction, the host's, in play and in the count; no chunk and no
  end behind it), a stamped one inside 5 s works. No date is left in the rules, in `core/proof.js`, or in the tests' assertions.
- Out: the rules' `: now < 1795770000000` (jw + hr; ff never had it) · `core/proof.js#T0_SUNSET_MS` (its only readers were tests) · the server's
  old-code branch = JAYWALK's `versions.js#CV_GRACE_END_MS` (an unversioned node on v2 — the same moment; the /api pair of the seven tested it):
  refused now as it has been since Nov 27. NAMED CALL: that file is JAYWALK's; the behaviour of every run played today is unchanged.
- `tests/fixtures/rules-live.json` = FREEFALL DAILY A's rules (published — Ben, Nov 28, plan.md); the ack names this pass's change.

## GROUP 4 — THE HUD MEASURE (lab only)
`/highrise-play` — `?fps=2` · `&hud=0` · `&empty=1` (docs/highrise.md "THE HUD MEASURE"). `highrise-play.mjs --measure` 33 / 33 on the box (headless Chromium —
NOT an iPhone, no fps claim): with `&hud=0` 0 layers over the canvas in play (11 without), nothing written in play, the summary on the end
card, the control a bare 1170 px canvas.

## GROUP 5 — THE HELD-RUN WORDING
A HIGH RISE daily run held (lock → resume) and finished never says COUNTS FROM TOMORROW: unit (`ticketState`, the hooks), `/api` (held three times →
counted, no `x/` row, `gated` unset; a same-day profile's held run → gated), the browser (the real held run's card + ticket; the control says it).

## THE INBOX — THE MATCH FIXES + FRIENDS ONLY (THE ADD-ON INBOX's two entries to HIGH RISE's next pass)
docs/highrise.md "THE MATCH FIXES": S1 · S6 (a, b) · S7 · S9 · S15 · the yielded duplicate tab; `e2e-highrise-match` section 8 14 / 14. The FRIENDS ONLY check takes
the shared block's "NO RUNS ON THE BOARD YET". **LEFT OPEN:** the FIX PASS C entry (THE HOLD + THE COPYCAT) — Step 0 says HIGH RISE has no review HOLD.

## CALLS I MADE (yours to overrule)
1. ~3 s is the wait for a DEAD line; once the server has answered, the fresh match's GO gets up to 5 s — a live but slow line still counts.
2. The fresh GO is a NEW MATCH (the old one's stamp is minutes old: the rules take no GO into it) — FREEFALL's way; only in a room of one.
3. CONNECTING… stands in the tip's line ("ONE TAP DROPS EACH SLAB" steps aside) so nothing moves; the daily never shows it.
4. A duplicate tab's solo run says NOT COUNTED — OPEN IN ANOTHER TAB (FREEFALL's + JAYWALK's words).
5. JAYWALK's `CV_GRACE_END_MS` counted as "the server's grace code" (above).

## TESTS — the final run (local, the Beelink, this pass's own emulators + `DAILY_TEST=1 serve.mjs --emu`, one suite at a time)
Unit 2,935 / 2,935 · rules 109 / 109 · `/api` `server.test` 80 / 80 · `daily-highrise` 8 / 8 · `e2e-highrise` 132 / 132 (the known FRIENDS ONLY red is green; after the
last edit: `--fast` 121 / 121, `padgo` 58 / 58) · WebKit `wk-highrise-pad` (solo · pad · + THE SOLO GO cases) 36 / 36 × 3 · `e2e-highrise-match` 72 / 72 (+ section 8) ·
`e2e-highrise-daily` + `-b` (16) ALL GREEN · `e2e-jaywalk` FAST 123 / 123 · `e2e-freefall` FAST 61 / 61 (`go.js` is shared) · `e2e-play-bounce --game highrise` 22 / 22 in
Chromium + WebKit · smoke 27 / 27 · `highrise-play` 237 / 237 + `--measure` 33 / 33. Budgets: HIGH RISE 2,594 of 2,600 KB (the game alone 43 modules / 510 KB of
48 / 560), FREEFALL's own 608 of 610, THE BOOT within its line (no module added).
Two TEST fixes: `highrise-play.mjs`'s request list lacked four static modules earlier passes added (7 reds, not this pass's); the pad kit's touch
check waited for an 18 ms window on ~18 ms WebKit timers (red 2 of 4 on 39dfdcad too, at the same frame rate) — 40 ms now, the assertion unchanged.

## OPEN FOR BEN
1. **RE-PUBLISH `Downloads\NEON\database.rules.nov28-gofix.json`** — nothing breaks before or after it.
2. **YOUR iPHONE, ~30 s each, a screenshot of each end card:** https://neonspeakeasy.com/highrise-play?fps=2 · https://neonspeakeasy.com/highrise-play?fps=2&hud=0 ·
   https://neonspeakeasy.com/highrise-play?empty=1 (a tap = again) — then `&look=day` on the first two. Only a clearly smoother `&hud=0` earns the GL HUD.
3. Not proven on a real iPhone: the line dropping mid-GO on a real network (proven on the emulators in Chromium + WebKit).
4. JAYWALK's `END_GRACE_MS` is still 4 s (the same gap against its judge's 8 s) → the inbox, JAYWALK's next pass.
5. THE HOLD + THE COPYCAT for HIGH RISE (the FIX PASS C entry) stays OPEN — yours to schedule.
