# SIDEWAYS — THE INVISIBLE CAR HOTFIX (Dec 11 2026)

RE-PUBLISH: NO (database.rules.json not touched). NO RULE CHANGE: the engine, the judge, rule set v11 and every board are untouched — the
fix is the drawing only.

THE BUG (live, Dec 10, iPhones): Bill — "crashed into invisible cars a couple times", around corner 70, then again in the CENTER lane at 127
(HIT A CAR, 10:11 pm Eastern, his new best); Justin — "in the middle of the road and all of a sudden dead". The end card said HIT A CAR; no car
was drawn there.

## STEP 1 — THE REAL RUNS: NOT RECOVERABLE (read-only, nothing written)

- A run's input log lives only in its room's proof tree (`rooms/{CODE}/sw/{matchId}/{uid}` — `registry.js#PROOF_NODE_LIST`): "kept at the walk
  back, wiped at the next start", and the room node goes when the room closes. `rooms` is a LIVE node: the nightly backup leaves it out
  (`api/_lib/backup-pure.js#LIVE`). Bill's 127 was followed by more runs and his ~70 came before it; Justin's room is long closed.
- The DURABLE nodes keep a run's RESULT (`results/{CODE_matchId}` — the score, ranks, XP) and, for 40+ corners, its SIGNATURE (`swsig/`) —
  no log. And a solo run's SEED = `logic.js#seedOf(code, matchId, its GO's server time)`: the GO time is not in the result row, so not even
  the road can be rebuilt. The PC's newest backup (`C:\Users\benja\NeonBackups\2026-12-10`, 04:45 am Dec 10) predates the crash anyway.
- So the cause was proven the other way (below): bots through the same dense late stages, every tick the engine's hittable cars against
  the cars the view draws — then the REAL page, both looks, on the old code and the new.
- (OPEN FOR BEN: keeping a crashed run's log — see the end.)

## STEP 2 — THE SUSPECTS, PROVEN

The probe (`Downloads\NEON\sideways-hotfix-invisible-car\probe.mjs`): the ace drives (rule set v11); every tick every car the ENGINE could hit
in the next ~2 s (the two slots `trafficTick` reads, `carAlong` strict — the run's own word; along ≤ the closing speed × 2 s + 12 m) is
checked against what cars.js would draw (its selection copied line for line, the view's chase record as view.js kept it).

| suspect | verdict | the numbers (8 seeds × 8 min, to stage 21) |
| --- | --- | --- |
| (a) PER_KIND cap (24) in storage order | NOT the cause | the real worst case: 3 cars of a kind, 5 in all — the cap never bites (through stage 29 in the guard) |
| (b) drawn pose vs collided pose | NOT the cause | ≤ 0.10 m between the picture's floats and the engine's integers |
| (c) THE SEE LINE / the fades / THE CHASE HIDE | **THE CAUSE: the chase hide** (+ two small fade/hide holes) | 1,951 ticks of a hittable car hidden by a REUSED id (1,562 ahead of you) · 1,252 the lit cop hidden in reach · 167 the exit fade on a car level with your rear (to 43 %) |

**THE CAUSE.** 7B's chaser: when a chase lights up, the lit pattern cop is drawn as THE CHASER, so cars.js skipped the pattern car whose id =
`CHR[5]`. view.js set `CHR[5] = CHS[2] > 0 ? CHS[10] : -1` — CHS[2] (the chases seen) never goes back to 0 in a run, so the lit id stayed
hidden **for the rest of the run**. A car's id is its SLOT's: `slot × 32 + j` (`traffic.js#idOf`), and the four slots are reused every 4
stages. Four, eight, twelve … stages after a chase, the new stage's car j of that slot was on the road and in the hit test — and never drawn.
Chases come about every other stage from stage 3, so a strong run past ~70 corners met it often: from stage 4, **10 of 40 seeds** put that
invisible car within 40 m of the ace within 200 s (`finder.mjs`). Bill's ~70 and 127 and Justin's "middle of the road" fit it: a stage past a
chase, a car in a lane the picture showed empty.

**THE FRAMES (the real page — the lab, seed 17, from stage 4, the ace; `sideways-lab.mjs --only=seen` against the OLD code on :5174 and the
fixed code):** the stage-5 chase lit car 32; in stage 9 slot 1 holds a new stage and ITS car 32 — a 15 m SEMI — drives in your road. Old
code: **185 frames in reach, 185 not drawn**, both looks; at tick 6734 (51 corners) the semi is 39.8 m ahead and the lane is EMPTY on screen.
Fixed: the same tick, the semi drawn. → `Downloads\NEON\sideways-hotfix-invisible-car\frames-night-before-after.png` +
`frames-day-before-after.png` (and `frames-before\` · `frames-after\`).

## STEP 3 — THE FIX (VIEW ONLY)

- **`js/games/sideways/carsee.js` (new, no three.js) — THE CARS YOU SEE:** `pickCars(C, ft, youA, CH, hit, out)` = WHICH traffic cars the
  picture draws, where and how solid — ONE place: cars.js draws its rows; the view's chaser reads `poseOf` (the same formula); the Node guard
  calls it. THE RULE in it: every car the engine can hit is drawn, whole, where it is.
  1. THE CHASE HIDE: only HIS stage's car (`CH[CH_STAGE]` — the chase record now carries the lit car's stage; the slot must still hold it)
     AND only while the chaser covers it whole (≤ 0.6 m) or it is out of reach behind you (`HIT_BACK` = the engine's reach — the new export
     `traffic.js#TRAFFIC_REACH` — + 2 m).
  2. NO FADE IN THE HITTABLE ZONE (`HIT_BACK` behind … `HIT_AHEAD` = 56 m ahead, where the far fade is already whole): the exit fade only on a
     car out of reach behind you (a car you are level with at its exit simply leaves — the engine drops it the same tick).
  3. NEAREST FIRST: the hittable zone fills a kind's slots before the rest — the cap only ever drops the farthest.
- **`view.js#chaserFrame` — THE HOLD:** while the lit cop can still be hit (within `HIT_BACK` behind you), the chaser is drawn ON him (his
  place every frame, whole); the light-up's blend onto your line starts once he is out of reach. `copAt` = `carsee.js#poseOf`. `CHR[5]` is
  set only while his slot holds his stage (carsee.js checks it again).
- **`cars.js`:** draws what `pickCars` picks (the instances, the lamps, the bar — unchanged looks); `CH_N` from carsee.js (+1: the stage).
- Nothing allocated a frame (the rows are one Float64Array); `js/games/preload-graph.js` regenerated (carsee.js joins SIDEWAYS' graph);
  `file-hashes.json` rebuilt (THE CARRY).

## STEP 4 — THE GUARD (permanent)

- **`tests/sideways-carsee.test.mjs`** (≈ 110 s): every tick, every car the engine could hit in the next ~2 s is in `pickCars`' rows, fade 1,
  ≤ 0.5 m from its engine pose — or it is the lit cop and the chaser (the view's HOLD, emulated) is drawn whole on him:
  - the slot reuse REPRODUCED (seed 2: the first chase's id, four stages on, its slot's new car on the road — drawn);
  - the ace on the real engine to 200+ corners with chases on (19,140 checks · 299 under the chaser · 8 chases · stage 20);
  - the ace driving THROUGH every car (a car-free copy of the road; the cars' copy fed its car every tick, as engine.js#step feeds the run's
    own) — every distance, every side, to stage 29 (29,871 checks);
  - every bot crash on a car (9 crashes, 1,080 frames): the hit car drawn whole every tick of the 2 s before the hit. (The live runs' logs
    are not kept — Step 1 — the bots' crashes stand in for "every recorded crash".)
  - **On the v11 drawing it FAILS** (the repro + the ace run — run with the old rules switched in, then restored).
- The picker takes no look: night / day only paint what it picks — and **`sideways-lab.mjs --only=seen`** checks the REAL page in BOTH looks
  (every frame, the drawn list + the chaser against the engine): fixed 6 / 6 · old code 4 / 6 (185 / 185 of the reused car's frames not drawn).

## TESTS (local, the Beelink — each with its own timeout + log: `Downloads\NEON\sideways-hotfix-invisible-car\logs\`)

- the unit suite `node --test tests/*.test.mjs`: 3,544 / 3,545 at its first run — the one red was this pass's own new file (an apostrophe in a
  test's title broke its parse — fixed); then `tests/sideways-carsee.test.mjs` 4 / 4 and the doc / repo / traffic checks (claude-md-size ·
  repo-growth · parse-all · registration · sideways-traffic) 24 / 24; `scripts/claude-md-coverage.mjs` 0 missing
- `sideways-lab.mjs --only=seen` (new): 6 / 6 (both looks) · against the OLD code (a worktree of b0a8ee80 on :5174): 4 / 6 — the proof
- `sideways-lab.mjs --only=chase,traffic,fair` (they read the drawn cars + the chaser): 80 / 80
- `e2e-sideways.mjs` (FAST=1): 34 / 34 · `e2e-smoke.mjs` (GAMES=sideways): 30 / 30
- not run locally (untouched by this pass): the rules + /api tests, the harbor groups — the cloud runs its list on the push
- the budget: ≈ 50 min of tests, a little over the ~45 — two of the `seen` runs were the OLD code's (the before frames)

## OPEN FOR BEN

1. **KEEP A CRASHED RUN's LOG (a new call — not built):** the live runs could not be replayed — a room's `sw` proof tree is wiped at its next
   run, the room deleted at its close, and a solo seed needs the GO time the result row doesn't keep. To replay the next "that's not fair"
   report: keep, server-side, the last N runs' `{ code, matchId, go, rs, log }` for a few days (a LIVE-ish node, owner-read in /admin) — or
   at least the GO time in the result row. Your call (storage + a rules/node change).

## CALLS MADE (named — the owner may overrule)

- A car you are level with at its exit (12 m before the next bridge) now leaves whole instead of dithering out — the engine drops it the same
  tick; it was a see-through car that could still hit you. Seen rarely (167 ticks in 8 × 8 min, always at your rear quarter).
- THE HOLD: for the ~½ s after a cop lights up (until he is out of reach behind you) the chaser sits exactly on him; the blend onto your line
  (0.9 s) starts from there — the chase looks the same, a beat later.
