# SIDEWAYS — THE RED CLOUD (Dec 16 2026)

The brief: the inbox's "Dec 16 — TO THE NEXT PASS's GROUP 0 (NO RED IS EVER CARRIED) — the cloud's smoke red on FREEFALL — THE WAKE WITHOUT
FRAMES's push (53416810)". The cloud `tests` run 49915289955, job "rules + /api + smoke test": every rules + server test passed, all seven
games ran, then after SIDEWAYS the HOST was back in the room and the GUEST stayed on SIDEWAYS's "This browser can't draw the game (no WebGL)"
— `Waiting for selector .lobby-screen, .title-screen.is-room failed` after 15 s (e2e-smoke.mjs). The owner's decision: `docs/games/plan.md`
"SIDEWAYS — THE RED CLOUD (Dec 16)". Evidence of the red: `Downloads\NEON\freefall-wake\cloud-shots\` + `logs\cloud-failed.log`; this pass's
logs: `Downloads\NEON\sideways-red-cloud\logs\`.

## THE CAUSE

**A phone that can not draw SIDEWAYS (no WebGL) took a GO for a run it could never drive, and THE RUN HOLD kept it on the game for good.**

1. `stage.js#ready`: with no WebGL `createView` throws → the stage shows "can't draw the game" and `ready` resolves `false` BEFORE its warm-up
   — `warmDone` never comes true, so every later `adopt` of the match is parked in `pendingA` for good; the stage stays in `load`, its run
   never steps, `me().over` stays false.
2. `screen.js#pumpMatch` did not know: in the count's last 1.8 s it asked its GO (`haveGo`), the FIRST GO adopted the match (`started` +
   `adopted`), so `proven` = true and `runLive()` = `proven && started && adopted && … && !S.me().over` = **true forever**.
3. `app.js` THE RUN HOLD: the room moved back to the lobby (the host's `backToLobby`) — a game screen that `holdsRun()` STAYS until its run
   ends. This one never ends: the guest sat on SIDEWAYS while its room was in the lobby. (The host is never held — `movedByMe()`.)

Why once in 40 cloud runs: TWO things had to meet. (a) The runner's Chrome lost WebGL in that run (`GL_VENDOR = Disabled … ErrorMessage =
BindToCurrentSequence failed` from 75.7 s — the green runs before it on the SAME runner image, ubuntu-26.04 20261214.36.1, had working
software WebGL: no WebGL line at all in run 49865817934). (b) The smoke's 8-s watch of SIDEWAYS ended either in the count (the room moved
before any GO: nothing held) or in play (after the guest's GO: held for good) — by the runner's speed. The red run's watch ended in play.

**The proof (the guest's own state, `e2e-sideways-nogl.mjs`, before the fix):** before the room's move
`{"proven":true,"started":true,"adopted":true,"haveGo":true,"holds":true,"stage":"load"}` · THE RUN HOLD `{"on":false,"held":true}`; 15 s after
it `{"room":"lobby","game":null}` but THE RUN HOLD `{"on":true,"held":true}` — the screen still claimed its run; its proof node
`{"go":true,"e":null}` (a GO, never an end).

**FREEFALL WAKE ruled OUT** (its only code on that page: `vault/strip.js`'s document-level `load` listener that re-lays slim cards): the same
loop on the code from BEFORE that pass (7824ff2f, a worktree served with `serve.mjs 5174 --emu --root`) failed the same way, **0 / 3**,
same state, same node. The hold is `screen.holdsRun()` — nothing of strip.js's.

## THE FIX (Group 1 — d5e74638)

- `stage.js`: `api.noGl` = true when the view would not build at the start (the same catch that shows "can't draw the game").
- `screen.js#blind()` (= `S.noGl`): a blind page **asks no GO** (`askGoMatch`), a GO that landed before it knew **ends at once** (a missed
  start's way — `e` at 0 corners, the writer's count 0), and `runLive()` / `holdsRun()` are **false** — it never holds the room's move. The
  room never waited on it anyway (`match.js#endedFor`: no on-time GO → `noRunFor` 3 s past the GO window; a silent GO'd car → `silentOut`):
  only the phone's own screen was stuck. Nothing of the rules, the judge, the replay or the director changed.

## GROUP 2 — A RED MET ON THE WAY: /api/report answered one phone 500 (NO RED IS EVER CARRIED)

SIDEWAYS's match E2E (127 / 127 green) logged, in [1 the match], `what /api/report answered: CHARLIE 200 busy || BOB 500 server error`
(`serve.log`: `api Error: set` from the SDK's `repoRerunTransactionQueue`) — the first in 15 recorded matches across the passes' logs, older than
this pass. **The cause:** three phones report one match at once into ONE server process (serve.mjs; a warm Vercel instance takes concurrent
calls too), one database client. ALICE's claim on `results/{key}` won; BOB's claim went out on a stale copy; ALICE's own seal
`results/{key}.set({ st: 'done' … })` (report.js) was written while BOB's claim was still in flight — the SDK aborts such a transaction with
`Error('set')`, and `credit()` let it out as a 500. **The fix:** `report.js#claimTx` — a claim aborted that way reads the node as it stands and
answers as a claim that did not commit (done → done + the phone's own outcome · otherwise 425 busy); any other failure is thrown as before
(the claim + the pre-reset seal both use it). **The test:** `server.test.mjs` "THE RED CLOUD" makes the race in one tick, each race on a fresh
node (a node this process already read is cached — the claim then never goes stale; the first try reused one and was red in the full suite
only: found, fixed, never re-run to green): a plain transaction → `Error('set')` (the cause, on the SDK alone); `claimTx` → not committed,
the node `done`; an unraced claim commits as before. Full `/api` suite 107 / 107; the test alone 3 / 3.

## THE TESTS

- **NEW `tests/integration/e2e-sideways-nogl.mjs`** (the permanent test): two regular phones in ONE browser launched with `--disable-3d-apis`
  (the cloud's condition, checked: the guest can make no WebGL context); each round the host starts SIDEWAYS, the guest reaches the play
  phase + 2.5 s (past THE FIRST GO), the host sends the room back → the guest must be in the room within the smoke's own 15 s, its screen
  holding no run, its proof node with no GO or an ended one. `ROUNDS=20` (the default) = the pass's proof; **the cloud job runs `ROUNDS=3`
  right after the smoke** (`.github/workflows/tests.yml`).
- **`e2e-smoke.mjs`**: (1) `NOGL=1` launches the cloud's browser here (no WebGL). (2) SIDEWAYS's watch now always ends AFTER the guest's GO
  (the play phase + 2.5 s) — the room's move meets a run the guest took (live with WebGL, never drawn without): the non-determinism that hid
  this for 40 runs is gone. (3) three.js's own "A WebGL context could not be created" / "Error creating WebGL context" console lines are an
  ERROR only while the page CAN still make a WebGL context; with none they are COUNTED and named in a NOTE ("this browser has NO WebGL: three.js
  said so N times") — the app's no-WebGL path is what runs then, and the smoke still checks all of it (stray text, every return to the room).
  Before, a runner that lost WebGL failed the smoke on those library lines alone, whatever the app did.

| run | before the fix | after |
| --- | --- | --- |
| `e2e-sideways-nogl.mjs` ROUNDS=20 (no WebGL) | **0 / 20** — every round held (`nogl-before.log`) | **20 / 20** — in the room 0.0 – 0.3 s after the move, no GO asked (`nogl-after.log`) |
| the same, on the code before FREEFALL WAKE (7824ff2f) | **0 / 3** (`nogl-oldcode.log`) | — |
| `NOGL=1 GAMES=sideways` smoke | **RED** — the cloud's own failure, `Waiting for selector … failed` (`smoke-nogl-unfixed.log`) | green (`smoke-nogl2.log`, all seven games) |
| `e2e-smoke.mjs` (with WebGL) | — | 38 / 38 (`smoke.log`) |
| unit suite | — | 3780 / 3782 at first: the two reds were this pass's own — this log not written yet (C4d's doc link) + the preload graph's size line (SIDEWAYS 870 → 871 KB, rebuilt) → **3782 / 3782**
| `e2e-sideways-match.mjs` (the full match E2E, with WebGL) | — | **127 / 127** (11.7 min — `match.log`) |
| `server.test.mjs` (the `/api` suite) | — | **107 / 107** (`server2.log`) |
| the final pair, on FRESH emulators (the cloud's order) | — | `e2e-smoke.mjs` with WebGL **38 / 38** (SIDEWAYS into play — its live run let go, the guest back) · `ROUNDS=3 e2e-sideways-nogl.mjs` **3 / 3** (`smoke-final.log`, `nogl-final.log`) |

(Not reached by a test: the branch where a GO lands BEFORE the stage knows it is blind — the stage fails within a moment of the mount, long
before the count's last 1.8 s, in every run here. Its code is the missed start's, unchanged since FIX A.)

## NOT CHANGED

Nothing in database.rules.json (RE-PUBLISH: NO). No look change (the no-WebGL line is the same). The WebGL loss on the runner itself is
GitHub's GPU process, not ours: the smoke now passes the same either way, and a page that loses WebGL WHILE it can still make one stays red.

## THE CLOUD

The tagged push b1ef1c0c: `tests` run 49932186241 **GREEN** — every unit shard, and "rules + /api + smoke": the smoke 25 / 25 (SIDEWAYS
watched into play — the runner had its WebGL this time: no NOTE), **`e2e-sideways-nogl.mjs` ROUNDS=3: 3 / 3** ("the guest has no WebGL (as
the cloud runner)"), CONN 21 / 21, presence 13 / 13. The deploy: b1ef1c0c live on www.neonspeakeasy.com. Local servers stopped (the owner's
:5190 preview left running).
