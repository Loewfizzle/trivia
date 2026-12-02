# FREEFALL CLOUD FIX — THE TWO RED /api CASES (Dec 2 2026)

The cloud's `tests` job ("rules + /api + smoke test") stopped at `server.test.mjs` 81 / 83 on every push since FREEFALL ENDLESS, so its
smoke, CONN and presence steps never ran for any pass. The owner's rule (docs/games/plan.md "FREEFALL — CLOUD FIX"): a red /api case that
stops the cloud job is fixed FIRST, never by loosening a check. **No game code changed:** only `tests/integration/server.test.mjs`.
**RE-PUBLISH: NO.** FREEFALL's budget: untouched.

## THE TWO REDS (the cloud's own words)
| case | the assertion | first red |
| --- | --- | --- |
| 34 · FREEFALL F4B → THE GO-LIVE — THE MATCH | `processReport` threw 403 `not_in_match` (server.test.mjs: the KILL SWITCH OFF block's first `report`) | run 46823754074 · 447bab95 FREEFALL ENDLESS |
| 83 · THE HELD WINNER (FREEFALL · HIGH RISE · JAYWALK) | `freefall: no fixture in 30` | run 46823754074 · 447bab95 (an earlier red at 094e9b17 was JAYWALK's date-bound seed, fixed by c8ef313d, green at 5dffb488) |

Both reds were the same in HIGH RISE ENDLESS's run (46890008996) and JAYWALK ENDLESS's (46903707966).

## THE REAL CAUSE — not a cloud difference
Both cases are red **locally too**, on fresh emulators, at origin/main. FREEFALL ENDLESS's "83 / 83" was run before its last commit,
93ff1ca5 ("the E2E's finds"), which changed `match.js#matchRules`: a first GO that names no set → `deep` (was `classic`). The judge
(`proof.js#judgeNode`) still reads a node with no `rs` as an OLD phone's classic run and refuses it in a deep match ('rules'). That refusal is
deliberate: `tests/freefall-fixc.test.mjs` N7 asserts it ("a node naming none = classic: not this match").

The two fixtures built their proof nodes WITHOUT `rs`. No phone has written such a node since ENDLESS: `view.js` writes `rs` = RULES_DEFAULT
right behind the GO, and `matchsim.js#botRoom` does the same. So every run of both fixtures came back `bad: 'rules'`. Case 34 then found
the reporter in no row (`not_in_match`); case 83 found no seed giving a held first (`played: []`). The server was right. **The fixtures were
stale.**

## THE FIX
- Case 34's `seedMatch` + case 83's `ffNode`: every node names `rs: RULES_DEFAULT`, the node a phone writes now. Case 83's scripted
  (held) run also PLAYS deep: its `createRun` defaulted to classic.
- **The judge is untouched.** HIGH RISE's judge takes a set-less match node on the match's set. Copying that into FREEFALL would have loosened
  N7's check, so it was not done.

## FOUND ON THE WAY — a third red due tomorrow (fixed)
With FREEFALL's half green, THE HELD WINNER runs its JAYWALK half again. JAYWALK's v3 starts **2026-12-03 09:00 UTC**. The test's clock is the
REAL now after the HTTP case. From that moment every `cv: 2` node in the file is refused `'version'` (`versions.js#runVersion(2, 3)` = 0).
**Proved:** the whole file run with the test process's clock moved to Dec 3 17:00 UTC (a `--import` shim, scratch only) went **5 red**:
H6A · THE PROOF PASS · JAYWALK ANTI-CHEAT · THE HELD WINNER (all `version`) + the HTTP case. The HTTP case is the shim's own artifact: the
auth emulator stamps its tokens on the real clock, so admin reads them as a day old (`bad_token`).

These four cases are **v2 cases**. v1 + v2 are FROZEN and replay as ever, and H6A's BEAM ME UP is v2's "still in at the 6:00 cap". A fixed v2
day can't be reached "never backwards" once now is past v3. So `onV2Day(t)` now also moves THE v3 SWITCH past the case:
`versions.js#setCv3Switch(Infinity)`, the E2E's `JW_CV3_SWITCH_MS`, in process (the server's versions.js is the same module). It puts
the switch back in `t.after`. No check changed. (TESTS ARE NEVER DATE-BOUND.)

## THE RUNS (local, the Beelink — this pass's own fresh emulators each time)
- origin/main as found: `server.test.mjs` **81 / 83** (the same two cases, the same messages as the cloud)
- after the fix: `server.test.mjs` **83 / 83** today · **82 / 83** with the clock at Dec 3 17:00 UTC (only the shim's HTTP token artifact)
- the cloud step's order on one set of emulators: `rules.test.mjs` **112 / 112** → `server.test.mjs` **83 / 83** → smoke **27 / 27** (errors none)
- **THE CLOUD (run 46923433027, 604f468c): GREEN.** The step ran to its end for the first time since 447bab95: rules 112 · /api **83 / 83** ·
  progression, sightings, lab, vault-2b/2c, daily-module, password, coastclear, friends, holdem-server all green · smoke **19 / 19**
  (Chromium only; the cloud has no WebKit) · CONN **21 / 21** · presence **13 / 13** · unit 3,137
- every server this pass started is stopped (the emulators by `emulators:exec`; serve.mjs --emu by PID; Ben's :5190 preview left running)
- unit `node --test tests/*.test.mjs` **3,137 / 3,137** (FREEFALL's unit suites inside; no game code changed)
- no shared file changed (match-report.js, report.js, progress.js, held.js untouched); the other /api suites in the cloud step write no `cv: 2` node

## OPEN FOR BEN
- Nothing needs a decision. For the JAYWALK chat: `server.test.mjs` has no JAYWALK case on **v3** yet. Its four JAYWALK cases are v2 cases;
  v3 is covered by daily-jaywalk + the E2Es. A v3 match / HELD WINNER case = JAYWALK's next pass.
