# SIDEWAYS — THE OLD BOARD BACK + THE SCORE OUT OF THE WAY (Dec 18 2026) — the pass log

The owner's brief: `docs/games/plan.md` "SIDEWAYS — THE OLD BOARD BACK + THE SCORE OUT OF THE WAY (Dec 18)". The rules + the look:
`docs/sideways.md` "THE OLD BOARD BACK" · "THE SCORE UP TOP".

## THE START
- `gh run list`: the last tagged runs GREEN (tests 50407601862 — THE CARDS PASS's second push) — no red carried.
- THE ADD-ON INBOX: no entry addressed to this pass or SIDEWAYS's next pass.
- THE LAB FEEDS EVERY PASS: `scripts/lab-export.mjs` — 242 marks, no FIX open (the export committed with GROUP 1).
- THE LOCAL SERVERS: this pass's own emulators + `serve.mjs 5173 --emu`; Ben's preview server on :5190 left as it was.

## STEP 0
The owner's decisions in `docs/games/plan.md` (48f70ce0).

## GROUP 1 — THE OLD BOARD BACK (14738ed7)
- **ONE NAME:** `js/games/sideways/lines.js#BOARD = 'sideways-v13'`; `core/match-report.js#SW_BOARD` imports it (lines.js has no imports — no new
  graph weight); `api/report.js#SWITCHED.sideways.board` = SW_BOARD; `core/boards.js`'s record `sideways-v13` + `RETIRED_BOARDS` (− v13, + v14;
  v12 + older still retired); `api/_lib/sideways-daily.js` — its comment (the daily credits through `dailyRun` → SW_BOARD). `sw:best13` again.
- **WHAT RANKS — named:** `proof.js#RANKED` stays `['v14']` + `MATCH_RULES` `['v14']`: v14 runs rank (the client plays v14 only); the v13 rows already
  on the board stay as they were; a NEW v13 node is judged by its own rules, paid, never ranked (server.test.mjs: the v11 · v12 · v13 loop).
- **THE CARRY-IN (a one-time move, through the server's own path):** a reader fold would have touched every reader (the top 100, `rankOf`'s
  query, YOUR TABLE, the AVERAGE, the PB check, /admin) for good — the move is cleaner. `api/_lib/sw-carry.js#carryIfDue`: the first SIDEWAYS
  board read / table / rank / report after the deploy runs it (awaited — the first reader sees the board whole); every profile with a
  `sideways-v14` record (`keysOf('pstats')` + one small read each) → ONE `pstats` transaction through the PURE `core/board-fill.js#carryBoard`
  (OVERCLOCK's seed beside it — the precedent) → `lb.js#boardPaths(only: 'sideways')` + the profile's AVERAGE + an already-over week's row.
  Safe twice (the `cr` mark in the same transaction); the marker `rl/zz_swcarry14` saves the reads. No row lost (the v14 rows stay, retired),
  none doubled (THE AVERAGE's two boxes hold different runs: added once).
- **The proofs:** `tests/sideways-board.test.mjs` (the one name everywhere, what ranks, the daily + a match on the board, carryBoard: v13 + v14
  → the best, weeks, the AVERAGE added once, safe twice, nothing else touched, the hooks) · `server.test.mjs` "THE OLD BOARD BACK" on the emulators
  (four players: v14 higher · v13 higher · v14 only · under the floor → ONE entry each, the best, all time + this week; the unlisted one carried,
  never listed; the AVERAGE 66 = 330 / 5; the marker; a second sweep carries 0 + changes nothing; YOUR TABLE reads 90). Every test that named
  `sideways-v14` as the current board → `sideways-v13`. /api **108 / 108**, unit **3,919 / 3,919**.

## GROUP 2 — THE SCORE OUT OF THE WAY (ffb1b22a)
- **The place (named calls):** "just under the status bar" with the console's music button in the same corner (safe + 10 … 46, the 44 pt tap
  area to 52 px from the right) → the block sits BESIDE it: `top: safe + 8`, `right: safe + var(--cb-room)` (56 px). The test page + the lab
  (no music button) keep the same place. ~80 %: the number 46 → 37 px, the caption 10 → 9, the tally + STREAK 11 → 10 (92 → 77 px tall).
  The centred flashes + the AHEAD markers' row unchanged (M3: the flashes' column binds the markers, not the block); the gem's "+1" rides over
  the car and the count has no pop — nothing else hung off the block.
- **THE FADE + THE COVER:** docs/sideways.md "THE SCORE UP TOP". The flashes never fade (the brief's "the +1 flash + the pop still show at full").
  `?hud=dom` does not fade (named: it would write the page every frame).
- **P5's CARS UNDER THE SCORE retired** (`HUD_FLOOR` 1): a see-through score over a thinned car would hide it twice.
- **THE LOOK — the refine rounds** (`Downloads\NEON\sideways-board-hud\`): r1 (`after\` first set) — the block up top read fine faded and whole,
  but **THE LANE CALL's JUMP marker landed ON the score** (both live in the top strip now) → it drops just under the block's foot where they
  would meet, still over its lane; the cover test's slice BOUNDING BOXES over-reported a diagonal road → the slices tested as QUADS (separating
  axes), the deck without the wall · r2 (`after\` · `final\`) — the JUMP marker clear, the 430 right bend under the faded score; the corner check
  at 390 · 402 · 430 · 1440, night + day: the block 8 … 85, beside the music button, the flashes under it, the GL HUD's pixels in it.
  `before-same-frames\` = the SAME ticks on the pre-pass code (a worktree on :5174): the right bend under P6's opaque block.
- **THE NUMBERS** (`sideways-lab.mjs --only=cover`, a v14 run, seed 187 from stage 12, the ace, 30 s, OLD box vs NEW on the same frames):

| width · look | the road behind: OLD → NEW box | an OPAQUE score over the road | a car behind the score |
| --- | --- | --- | --- |
| 390 night | 68.2 % → 73.4 % | 68.2 % → 2.3 % | 1.9 % → 0.0 % |
| 390 day | 68.2 % → 73.5 % | 68.2 % → 2.2 % | 2.0 % → 0.0 % |
| 430 night | 57.5 % → 69.9 % | 57.5 % → 2.2 % | 1.9 % → 0.0 % |
| 430 day | 56.8 % → 70.4 % | 56.8 % → 1.9 % | 1.9 % → 0.0 % |
| 1440 night / day | 0 → 0 | 0 → 0 | 0 → 0 |

  The fade: down 98 – 136 ms, back up ~0.52 s. Honestly: the far road runs through the corner most of a phone run, so the score sits at 30 %
  ~70 % of it — the place alone does not clear the road, the fade does.
- **60 fps** (`sideways-cards.mjs --only=gate`, GATE_Q `seed=3&bot=ace&from=16` — BIG GEAR into stage 18, the densest road it reaches; the middle
  tier, DPR 3, the timing lock): night + day **60.0 fps, the longest 16.8 – 17.8 ms, 0 frames over 20 ms at 1× AND 4× CPU**; the score covered
  ~245 of 420 frames, fading / faded ~277 — the fade at work. (A first try with `from=17` started past that gear — the bot crashed first: the
  query, not the game.)

## THE REDS MET (none carried; both THERE BEFORE THIS PASS — measured on the pass's base commit in a worktree)
- **THE BRIDGE AHEAD** (`sideways-lab.mjs` `p5`: 1 frame over 64 KB, 361 KB): bisected with an upload probe (`$TEMP` scratch) to THE DISTRICTS'
  first commit (f8123b7c — 50 KB at the run's first road swap before it, 361 KB after). The cause: the tunnel's wall ribbon (`tunG` + its twin)
  was HIDDEN outside the tunnel (`tun.visible = false`); three.js hands a geometry's update ranges to the GPU only for a mesh it walks, so the
  ribbon's slices piled up and went in ONE frame at a swap. The fix: the walls drawn or not by their MATERIALS (`DV.wallM.visible` ·
  `wallGlowM`) — the meshes stay in the walk; the swap is 50 KB again; p5 **25 / 25** (the most 59 KB); `sideways-weather.mjs` play + look +
  tunnel **167 / 167** (the walls only in THE TUNNEL CITY).
- **ALLOC** (`sideways-lab.mjs` `alloc`: the lab's own code 4.2 – 4.4 KB/s against its 4 KB line — the base commit too): `cars.js#frame` made
  its chaser bar's flash curve (`const hard = w => …`) EVERY frame — one 28-byte closure a frame = 1.6 KB/s. Made once at module level →
  **2.1 – 2.5 KB/s, 8 / 8**. Both guarded in `tests/sideways-score-up.test.mjs`.

## THE CODE BUDGET
SIDEWAYS's graph **958.4 → 964.1 KB** of 970 (no raise; this pass's own comments trimmed to pointers — the detail is in the docs).

## THE TESTS (local, the Beelink — each its own log + timeout, one at a time)
- unit **3,925 / 3,925** (new: `tests/sideways-board.test.mjs` · `tests/sideways-score-up.test.mjs`) · /api `server.test.mjs` **108 / 108** (+ THE OLD
  BOARD BACK) · `daily-sideways.test.mjs` **10 / 10** (the daily's try on `sideways-v13`) · smoke (GAMES=sideways) **34 / 34** · `e2e-sideways` (FAST)
  **34 / 34** · `e2e-sideways-daily` (its DAILY_TEST server :5198) **ALL OK** · `e2e-steer-touch` (WebKit, iPhone 13) **41 / 41** ·
  `sideways-lab.mjs` corner + cover **90 / 90** (final code) · p5 **25 / 25** · alloc **8 / 8** · `sideways-weather.mjs` play + look + tunnel **167 / 167**
  · `sideways-cards.mjs` gate (BIG GEAR into 18) **12 / 12**.
- The full e2e-harbor runs in the cloud on the tagged push (THE LOCAL TESTING RULE); no city file was touched.

## OPEN FOR BEN
- **RE-PUBLISH: NO** (no rules change: the carry writes through the server's admin SDK; `rl/` already exists).
- **LOOK ON YOUR PHONE:** the score now sits at 30 % ~70 % of a phone run (the far road runs through that corner most of the time) — readable
  faint, by night and by day in the shots. One number (`hudgl.js#FADE.lo`) if you want it stronger. Named, not asked: the block sits BESIDE the
  music button (it owns that corner), the flashes + the AHEAD markers stay where they were, `?hud=dom` does not fade.

## THE END
- THE LOCAL SERVERS: this pass's emulators, `serve.mjs 5173 --emu`, the DAILY_TEST server :5198 and the worktree servers :5174 — all stopped
  by PID at the end (Ben's preview server on :5190 left as it was).
- THE CLOUD: ONE tagged push (8063f68c) — `tests` **GREEN** (run 50424497706, 11 m 34 s), the deploy watch green; harbor skipped (a game pass).
