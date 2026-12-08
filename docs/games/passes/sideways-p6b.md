# SIDEWAYS — PASS 6B: NO CAR EVER APPEARS NEAR YOU (Dec 8 2026 — on the Beelink)

**RE-PUBLISH: NO** — `database.rules.json` is unchanged (a node's `rs` is any short name: `v8` needs nothing new).
The owner's notes: `docs/games/plan.md` "SIDEWAYS — the spawn bug (Dec 8)". The game's page: `docs/sideways.md` "THE SEE LINE (P6B)".

## THE GROUPS
| commit | group | what |
| --- | --- | --- |
| `0f059033` | Step 0 | the spawn bug in plan.md; `lab-export.mjs` (226 marks, no open FIX) |
| `b583c2cd` | 0 + 1A — FIND IT + FIX IT · rule set v8 | THE CAUSE (a thumb on the inside line runs AHEAD of the pace clock) · THE SEE LINE (`traffic.js#trafficSee`) · the real-like drivers + `scripts/sideways-seeline.mjs` + `tests/sideways-seeline.test.mjs` · v8 (`proof.js#RANKED`, `MATCH_RULES` v8) · the view (no entry fade, WATCH draws the rival's cars) · the lab's `?lead=` / `?line=0` |
| `d0c92b03` | THE ADD-ON (by chat, mid-pass) — THE OTHER HALF + A 142 OFF THE BOARD | THE PLAYER'S ANCHOR (each stage timed from the run's own car) · THE OWN PRUNE (by the run's own car, never by how far the road was drawn) · entries laid outside THE SEE LINE · THE EMPTY-ROAD meter + THE FAST BOT (`tests/fixtures/sideways-drivers.mjs`) · PHONE = JUDGE (unit pin) |
| the close (top) | 1B + 2 — THE LOOK + TESTS + DOCS | the lab's `seeline` section + the shots, the cross-engine SEE LINE check, the `/api` v8-ranks check, the docs, this log (the ci tag) |

THE ADD-ON INBOX: read at the start, after each group's commit and before the final tests. The two add-ons came BY CHAT mid-pass (THE OTHER HALF ·
A 142 DIDN'T REACH THE BOARD) — copied into the inbox by this pass and built as their own group; marked ✓ there.

## THE CAUSE (Bill's recording: `Downloads\neon\sideways-spawn-bug\`)
The chat's read was "real players LAG the pace" — but a lagging player only ever meets a car FURTHER away (it came onto the road while he was still
far back). The measure says the opposite: **a player who keeps THE TIGHT INSIDE LINE — the PERFECT line (Bill: 14 perfects in 45 corners) — covers less
road through every corner and drives AHEAD of THE PACE CLOCK**: 2 s by two minutes, up to **5.47 s in four** (THE SIM's bots never do: they hold the
middle and lag up to 3.5 s). v7 put a car on the road the moment it passed A (the bridge's far end), behind a 22 m dithered entry fade — so a car
whose pattern time had it pass A a few seconds before the pace got there passed A right in front of him: Bill's grey car, see-through, 1 – 2 car
lengths ahead. P6's proofs only looked at the pace + 1 s (`sideways-fair.test.mjs`), and the lab's `fair` section drove the ace (on the pace).

## THE FIX — THE SEE LINE (v8)
Measured from THE PLAYER'S OWN CAR, never the pace: each car is decided ONCE, on the tick it first stands past A, by THE RUN'S OWN CAR — its REAR
≥ 72 m ahead of your NOSE (its centre then 76 m+ up the road, past the far fade's 74 m: invisible on its first frame; the semi's whole 15 m counted;
≥ 1.5 s of travel at every speed) → on the road until its exit; closer → it never exists for this run. Only the run's own car decides (the live run,
the replay, the judge, a ghost's confirmed car) — never a bot's look-ahead, the drawn-car guess or a ghost's prediction (they read an undecided car
as there). The same word whenever the road is built (a car already past A when its stage is laid was ≥ 320 m away: always on).

## THE ADD-ON — THE OTHER HALF + A 142 OFF THE BOARD (Bill, live, mid-pass)
**THE EMPTY LATE ROAD:** the same cause from the other side — a thumb AHEAD of THE PACE CLOCK arrives at a bridge after the stage's first cars came onto
the road BEHIND it: v7's inside-line driver (≤ 6 s ahead) met 1.7 cars a late stage, waited up to 18.0 s from the bridge to its first car and drove up to
19.7 s car-free (over the 17.2 s its pattern can lay). **v8 — THE PLAYER'S ANCHOR:** every stage after the first is timed when THE RUN'S OWN CAR passes
160 m before the bridge's far end (tT = that tick + the pace's own ticks to A): 2.2 cars a late stage (+30 %), the first car ≤ 5.6 s, no stretch over
14.5 s; the great bot 1.6 → 2.0. Whatever the clock piled up (ahead OR behind) is gone at every bridge.

**THE 142 OFF THE BOARD — the cause found (and why the road ran empty on his phone):** v7 PRUNED a stage's far cars when the course DREW the next bridge.
The phone draws it 600 m ahead (the view), the judge 320 m (the engine) — so the phone pruned SOONER. A fast player who reached such a car in between
met an EMPTY road on his phone while the judge's replay still held the car: along a fast trajectory (100 drives × 5 min) a car near the player on ONE
road only for 4,754 car-ticks, 87 of them within touching distance, the closest **0.1 m — on the judge's road only**. The judge's car hits it → the
phone's log runs past the judge's out → **refused `'after'`** (or a lower result) → never on THE BOARD. **v8 — THE OWN PRUNE:** pruned when the run's
own car passes 280 m before the exit, measured from that car (the exit is known 308 m out on every engine) → **0** car-ticks on one road only (the unit
pin: `sideways-seeline.test.mjs` "PHONE = JUDGE"). In 100 real FAST-BOT runs (to 160 corners — the bot leads the pace ≤ 2.1 s) neither v7 nor v8 diverged:
the divergence needs the bigger leads a real inside-line thumb builds over 5 + minutes (4 – 6 s — the trajectory proof).
**Nothing else refuses a long solo run:** MAX_LOG 16,384 events (a 10-minute run ≈ 2 – 3 thousand) · 7 chunks a second · THE THUMB 20 changes a second ·
THE CEILING 30:00 · the judge plays the whole log (no time budget of its own). **One other gate a 142 can meet: THE HOLD** (`match-report.js#SW_HOLD` —
50 % or more of 30 + corners PERFECT → HELD: paid, off THE BOARD until /admin → Held runs → RELEASE) — an inside-line thumb collects perfects.
**Bill's live record (read-only):** the public board (`GET /api/board?b=sideways-v7&p=all`) lists ONE row — BEN, 22; Bill's 142 is not on it. The run's
own outcome (counted / held / refused + its `bad`) is only readable through /admin with the owner's sign-in — not read here.

## THE CALLS MADE (obvious / established pattern — named; the owner may overrule)
- **A car too close NEVER COMES** (for that run) rather than being moved: the pattern stays rigid (THE GAP RULE's proof intact); with THE PLAYER'S
  ANCHOR an on-pace player is never denied one (the entries are laid outside THE SEE LINE).
- **THE ANCHOR at 160 m before the bridge's far end · THE OWN PRUNE at 280 m before the exit · 0.5 s of slack**: the road is built 320 m ahead on every
  engine (both points are always built); a car already past A at the anchor is ≥ 150 m away; a pruned car is ≥ 120 m away (past the far fade).
- **The board stays (the brief: v7 + v8 rank together)** — but v8 is a little HARDER for a thumb ahead of the pace (the full late road): OPEN FOR BEN.
- **THE SEE LINE = 72 m rear → nose** (the brief: "≥ ~1.5 s of travel … and never inside the camera's view on its first frame"): the far fade starts at
  74 m (centre), so 72 m + your half length + the car's puts every kind's centre ≥ 76.4 m out. 1.5 s at the top speed is 55 m — the 72 m binds.
- **No entry fade past the bridge on v8** (the dithered see-through near you): a car comes in with THE FAR FADE only (74 → 56 m) — "a short fade far
  away" (the brief). v7 runs keep their own drawing.
- **WATCH THE LEADER draws the watched rival's own cars** (their road's copy — the cars THEIR run met): with THE SEE LINE two players may meet a
  slightly different set; the watched car's view now matches its own run. A ghost drawn on MY road can still pass a car only I met (rare: only a
  player several seconds ahead of the pace skips one) — named, not built.
- **The lab's `?lead=` (ticks) + `?line=0` + `?anchor=0`** (lab only — `tuneOf` keys `paceLag` · `line` · `anchor`): a player ahead of the pace on
  demand, and v7's way (`?line=0&anchor=0`) for the A/B.
- **The cross-engine sweep** got the inside-line driver with `paceLag` 300 (its cars' words hashed — Node = Chromium = WebKit): the bots never lead
  the pace, and with THE PLAYER'S ANCHOR nobody does at a bridge — the lag forces real "never" words to agree on.

## THE NUMBERS (the Beelink — the logs: `Downloads\NEON\sideways-p6b\logs\`)
**THE SEE LINE + THE PLAYER'S ANCHOR** (`node scripts/sideways-seeline.mjs` — 500 seeds × 5 min a driver, 60 a bot; the late stages = 6 +):

| who (from the start) | v7 (before) | v8 (after) |
| --- | --- | --- |
| fast — the inside line (≤ 6.0 s ahead of the pace) | **164 cars came on INSIDE THE PICTURE**, the closest −28.2 m (beside the car) · late: 1.7 cars a stage, the bridge → the first car up to **18.0 s**, car-free up to **19.7 s** | **0** · the closest 120.2 m · late: **2.2 cars a stage**, the first car ≤ 5.6 s, car-free ≤ 14.5 s |
| tight (≤ 3.9 s ahead) | 168 inside the picture · 41.8 m · late 1.7 a stage · ≤ 18.9 s | **0** · 120.2 m · late **2.2** · ≤ 14.7 s |
| slow · wide (≤ 1.3 · 2.4 s behind) | 0 · 120.2 m | 0 · 120.2 m |
| the bots great · decent · first | 0 · 120.2 m · great late 1.6 a stage | 0 · 120.2 m · great late **2.0** a stage |

From stage 9 the same: v7's tight driver 7 inside the picture → 0. **Every v8 late stage: no car-free stretch longer than its pattern can lay.**

**PHONE = JUDGE** (a fast trajectory, the road built 1,200 samples ahead vs 640): a car near the player on ONE road only — v7 **4,754 car-ticks, 87 within
touching distance (0.1 m on the judge's only)** → v8 **0**. 100 real fast-bot runs (to 160 corners): the judge = the phone on both (that bot leads ≤ 2.1 s).

**THE SIM** (200 seeds, corners p10 · **p50** · p90): the ace **200 / 200 · 200 / 200** never out (from the start · the hardest road) · great v7 20 · **49** · 92 →
v8 19 · **49** · 94 · decent 11 · **24** · 50 → 13 · **27** · 50 · first 4 · **11** · 21 → 4 · **11** · 22 · novice 2 · 5 · 11 (both) · replay = live 200 / 200 every
rank. The bots stay on the pace: v8 is their v7. **A 142-corner thumb** (5 – 6 s ahead of the pace on v7) now meets every late stage's full traffic —
~2.2 cars a stage where it met ~1.7, the first car ~5 s after each bridge where it waited up to 18 s.

**ON THE PHONE** (`sideways-lab.mjs`, Chromium with the GPU): THE SEE LINE — every car's first frame 73 – 74 m ahead, off the picture (390 / 402 / 430,
night + day, `?lead=300`); `?line=0&anchor=0` (v7's way) — a car first drawn 16.6 m ahead, ON the picture (the shots: `lab\sheet-*`) · FAIR — every car
first SEEN ≥ 2.83 s before your nose reaches it (P6: 2.68) · SPEED — the hardest road at 4× CPU, the canvas at 3×: **60.0 fps, 0 of 1,172 frames over
20 ms**, night + day, the real car + the box; 46 / 36 draw calls (the lines 50 / 44).

## THE FINAL RUN (the Beelink — this pass's own emulators + `serve.mjs --emu`, restarted before the browser runs; logs `Downloads\NEON\sideways-p6b\logs\`)
| suite | result |
| --- | --- |
| unit (`node --test tests/*.test.mjs`) | **3,431 / 3,431** (+ `sideways-seeline` 9: THE TABLE · THE BUG ON v7 · THE SEE LINE on v8 · THE PLAYER'S ANCHOR · PHONE = JUDGE · THE BOTS · ONLY THE OWN CAR DECIDES · THE ACE · A MATCH'S GHOSTS; every SIDEWAYS pin moved to v8) |
| `scripts/sideways-seeline.mjs` (500 seeds, v7 → v8) | the table above |
| THE SIM (200 seeds) + the ace at 90 s | the ace **200 / 200 · 200 / 200** · the curve = v7's · replay = live 200 / 200 every rank |
| `sideways-cross.mjs` (Node = Chromium = WebKit, v8, 240 seeds + THE SEE LINE's words) | **19 / 19** (the first run: 18 / 19 — its own check still expected "never" words from a driver the anchor now keeps on the pace → driven with `paceLag` 300) |
| `sideways-lab.mjs --only=seeline,fair,traffic,speed` | **91 / 92** → the `seeline` section alone **24 / 24** after its own bar was set to the stage's real density (≥ 4 cars a minute on the pace — it met 5; the code unchanged) |
| `sideways-match.mjs` (the bot room — WATCH draws the watched rival's cars) | **31 / 31** |
| `e2e-sideways.mjs` | **32 / 32** |
| `e2e-sideways-match.mjs` | **86 / 86** |
| `e2e-sideways-rematch.mjs` | **26 / 26** |
| `e2e-smoke.mjs` | **36 / 36** |
| `rules.test.mjs` (no rules change) | **122 / 122** |
| `server.test.mjs` | **87 / 87** (THE FRESH BOARD case + P6B: a v8 run ranks on `sideways-v7` beside the v7 run; the SIDEWAYS match nodes name the current set) |

- **The look shots** (`Downloads\NEON\sideways-p6b\lab\`): `seeline-*` sequences after each GEAR UP (390 / 402 / 430, night + day, v8 + the v7-way A/B at 390) +
  their `sheet-*` strips. Nothing in the repo.
- **The servers this pass started are stopped** (the emulators + `serve.mjs --emu`).

## OPEN FOR BEN
1. **Nothing to re-publish** — the rules file did not change.
2. **THE BOARD STAYS (your brief) — but v8 is a little harder for a fast thumb.** THE PLAYER'S ANCHOR gives a thumb AHEAD of the pace the full late
   road (v7 left it ~25 % emptier; Bill's 142 drove that). v7 runs keep their ranks beside v8. To rank v8 alone: a fresh board id (P6's way — `proof.js#RANKED`
   + the board id) — your call.
3. **Bill's 142:** the public board shows one SIDEWAYS row (BEN, 22) — his run is not on it. The likely cause is fixed (THE OWN PRUNE — the judge met a
   car his phone never showed → `'after'`); the other gate a 142 can meet is THE HOLD (≥ 50 % PERFECT) → look at /admin → **Held runs** (RELEASE it if it
   is there) and at the refused rows for a SIDEWAYS `after`.
4. **By eye on the phone:** https://www.neonspeakeasy.com (PLAY → SIDEWAYS → PLAY NOW — 3 + GEAR UPs: no car ever comes on near you; the late road full)
   · https://www.neonspeakeasy.com/sideways-play?from=8 (the hardest road)
