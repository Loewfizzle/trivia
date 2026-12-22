# JAYWALK's TWO LEFTOVERS + THE HELD VIEW ON A SLOW PHONE (Dec 21 2026 — a small fix pass)

The brief: the owner's prompt — fixes only (no look, rule, score or replay change). The inbox's "Dec 16 — TO HIGH RISE + JAYWALK — THEIR NEXT PASSES — from
FREEFALL — THE WAKE WITHOUT FRAMES" (JAYWALK's half) + docs/harbor.md's KNOWN ISSUE "THE HOLD LETS GO BEFORE A SLOW RE-BAKE LANDS (4× CPU)". The owner's
decision: `docs/harbor/decisions.md` "THE HELD VIEW ON A SLOW PHONE". The rules: `docs/jaywalk.md` "THE LEFTOVERS" · `docs/harbor.md` "THE HELD PICTURE'S
SAFETY". Commits: 85a42956 (STEP 0) · b4114690 (GROUPS 1 + 2) · f1556c50 (GROUP 3) · 14fe1128 (the review's
fixes + the notice's last red) · b3dc562b (the final push). **LIVE; the cloud GREEN, the first run** (tests 50992852011 · harbor 50992851995, the full city suite).

**RE-PUBLISH: NO** (no rules change).

## THE START
- `gh run list`: tests, harbor (Dec 21 noon) and deploy-watch green → no red waiting. (One was, unseen: "THE REDS" below.)
- `scripts/lab-export.mjs` on the live site: 242 marks, no FIX open; the timestamp-only change not kept.
- Own servers: the emulators, `serve.mjs` 5173 (this code) + 5174 (the code before, a worktree of fba481f8), 5181 / 5182 the same with
  `DAILY_TEST=1 DAILY_TEST_PAIR=off`. Ben's :5190 left alone.

## GROUP 1 — THE EMPTY PODIUM
`view.js#scoredNow` re-scored from `runsNow() || {}`: a phone whose copy of the match held no runs, or a part, gave the missing players nothing. Now
`director.js#rescoredNow` (HIGH RISE's rule, + THE FIRST GO's node missing, half a log, a hole in one) keeps the host's podium; a whole copy re-scores.
Red before: `tests/jaywalk-leftovers.test.mjs` (empty · partial · full · a late finisher); e2e-jaywalk-match "THE EMPTY PODIUM" — one phone's copy held empty:
the old code showed **NOBODY TAKES FIRST** while the other two read ALICE WENT THE FARTHEST; now all three say the same.

## GROUP 2 — THE RUN THAT WAITS FOR FRAMES
`advance` = the run's step, the frame's and — on screen, no frame for 250 ms, two timer turns in a row — the timer's. One place steps a tick; while frames come
the timer only counts. Red before, green after:

| the frames held on a page on screen | the code before | now |
| --- | --- | --- |
| solo (`e2e-jaywalk-frames.mjs`) | tick 723 → 723; a tap dead; never ends, no end written, no podium | goes on, the tap lands, ends, written, podium, counted once |
| match — the guest · the host + the guest | 849 → 849 · 738 → 738; never end, no end written | the room reaches the podium: the phone = the podium = the server's replay; counted once each |
| daily | 717 → 717; the try never closed | ends, closed by the phone's own FINISH at its lanes |
| THE LID (`e2e-lid.mjs --only=g4-match`: asleep, woken with no frame) | 929 → 929, still in | caught up at once, ended, written, counted once, no refused row |

## GROUP 3 — THE HELD VIEW ON A SLOW PHONE
`bake.js#createHoldWatch`: ready → lets go, as ever; to 4 s as before; past it only while a bake is left AND stepped in the last 1.5 s; 8 s on screen at most.
`hours-dusk@16:40`, ms after the return to the screen (`cr-double.mjs --cpu N --long`):

| CPU | before: let go / the city's bake in | now: let go / the city's bake in |
| --- | --- | --- |
| 4× | 1,870 / 1,547 — green | 1,870 / 1,548 — green |
| 6× | 3,699 / 3,140 — green | 3,581 / 2,916 — green |
| 8× | 4,365 / 5,666 — **RED, two cameras** | 8,535 / 4,634 — green (the lit windows land at ~9 s: they come in over the right camera) |
| 10× | 4,346 / 17,411 — **RED** | 8,205 / 6,923 — green |

**The 4× case is green on this PC before AND after** — the brief's red (Nov 13: ~5.3 s) needs 8× here today: the hold lasts 1.9 s at 4×. 1× (244 ms) + 2×
(~590 ms) let go as before. The city + the dock answer the whole time: `city-hold-taps.mjs` — at 4.5 – 6 s of a hold a tap on the sign and the dock's BOARD both act.

## THE SPEED (alone on the machine)
- JAYWALK at 4× CPU: 60.0 fps on all three tiers (worst frame 16.9 ms; 1.9 – 2.8 ms of work). Layouts in a run: about one a NEW LANE (the score's number), the
  same on the code before (3 – 23 against 10 – 18 in 3 s, by how fast the bot climbed) — the pass adds none, but it is not a literal 0. The timer's steps: 0.
- The city (`title-perf --ab`, 4×): night + day "same" on every tier; party "same" on tiers 2 + 0, tier 1 NOT MEASURED twice (too heavy at 4× here: the tier moves
  inside every window, on the old code too).

## THE COLD REVIEW (a reader who had not seen the work)
- **Fixed — THE WRONG SHARE PICTURE:** a run ended with no frames had its share picture taken by the first frame that came back: in a match the rival being
  followed, under my lanes. Now no picture is kept and the card goes without one, as after a refresh (red first: "kept, 4 lanes"). A phone merely locked just
  after its out still takes it as before.
- **Fixed:** `city-hold-taps.mjs` now requires the new camera to be in when the picture lets go.
- **Kept on purpose:** a second camera change late in a hold does not buy more than the 8 s — the owner's rule ("then lets go whatever happens").
- **Left:** one row the replay refuses keeps a phone on the host's podium until the host's own re-score (it heals by itself; a broken log only). A tap that beats
  every wake signal after a thaw lands where it did before.
- Clean: two drivers, the hidden page, unmount inside a step, the GL retry, the proof writer, the hold before the reveal.

## THE REDS
1. **harbor `cameras` — "Safari's BARS" (bars-late), red twice in a row, the code before too; `box-pre@250` + `box-pre-shrink` passed only on their retry.** The
   cause: MONDAY'S NOTICE. OC10 taught the harbor kit's own pages they had seen it; NO TWO CAMERAS opens its own: the sheet came up ~5 s after the reveal and the
   pixel look read ITS words as a second copy of the city's. Now at ONE seam for every browser suite (`kit/puppeteer.mjs`, + `kit/two-cameras.mjs` for WebKit):
   12 / 12 green, first try.
2. **e2e-jaywalk-match, "BOB is still in" (one run in two):** the lazy bot died by luck of the course before BOB's LEAVE → THE STEADY BOT there.
3. **e2e-jaywalk-frames's own first runs:** a kid let go on a road was sometimes run over before the check → `kit/jaywalk-stand.mjs` (stands on grass).
4. **e2e-lid, the full run: 47 / 49, both in scenes older than this pass.** (a) "both woke onto the swept room → the city": red one run in three — a page
   thawed in headless Chromium gets NO animation frame again (0 in 4.5 s, brought to the front or not); a SIDEWAYS run steps only on frames, so it wrote
   nothing, was refused nothing, and its held exit waited for ever. The rig now makes the woken page paint and waits for the frame (`paints`): 5 / 5.
   (b) "the game still in play under BOB": his car was driven by `great`, which crashes inside 90 s on half the roads (38 of 80 simulated) → the ace (0 of 80).

## LEFT FOR SIDEWAYS (the inbox)
SIDEWAYS is the one replay game whose run still steps ONLY on frames: the same stuck run as here, + (4a) a phone in a room that closed stays in it while no
frame comes. A phone that draws never sees it.

## OPEN FOR BEN
Nothing new to decide.
