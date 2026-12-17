# HIGH RISE — THE SECURITY PASS (Dec 17 2026 — D1 THE UN-MISS + D6 THE STORAGE BOUND + the inbox)

The brief: the owner's prompt (D1 + D6 of THE SERVER REVIEW, `Downloads\NEON\reviews\review-dec12.md`; the inbox's "Dec 16 — TO HIGH RISE +
JAYWALK — THEIR NEXT PASSES — from FREEFALL — THE WAKE WITHOUT FRAMES"). The owner's decisions: `docs/games/plan.md` "HIGH RISE — THE SECURITY
PASS". The rules: `docs/highrise.md` "THE HOLD MARK" · "THE WRITE BOUND" · "THE WAKE WITHOUT FRAMES". Commits: ded1801c (STEP 0) · 19254460
(GROUP 0) · GROUPS 1 + 2 · the review's fixes · the final push (the log + the docs).

**RE-PUBLISH: YES** — `Downloads\NEON\database.rules.dec17-hrbound.json` (the whole file: this pass's `dly/highrise/$day/w/$uid/$leg/c/$i` + every
earlier change still owed — FREEFALL's CAP, SIDEWAYS' HOLD + CAP, JAYWALK's LOCKDOWN, GLOW's D6). Nothing breaks before it: THE HOLD MARK rides
the chunks the published rules already take (see "THE RULES-LAG" below).

## THE START

- **NO RED IS EVER CARRIED:** `gh run list` — `tests` green on the last three pushes (f5d79a7f, 63bdc0ad, cfd639c9); the last `harbor` run
  (1be3a7d2, Dec 17 13:17) was red on ONE group, `lobbyfix2` (THE LEAVER ONCE) — fixed at its cause by 47ce10ba ("two room-mates never
  dressed alike") and confirmed locally 101 / 101 by THE RESCORE PASS's GROUP 0 (d5596dc6); no harbor run since (the [ci] pushes skip it).
  Nothing of the city is touched here. THE RESCORE's own cloud runs: green.
- **THE LAB FEEDS EVERY PASS:** `scripts/lab-export.mjs` against the live site — 242 marks, no FIX open: nothing to build (the export's
  timestamp-only change not committed).
- **YOUR OWN SERVERS:** only Ben's :5190 preview was running (left alone). Started: the emulators (`tests/integration`, `npm run emulators`),
  `serve.mjs 5173 --emu`, `HR_MARK_AT=0 DAILY_TEST=1 DAILY_TEST_PAIR=off serve.mjs 5175 --emu` (the dailies; THE CUTOVER moved to now — the
  emulators only), a worktree of ded1801c on :5174 (the code before, for the reds-before). All stopped at the end (below).

## GROUP 0 — THE INBOX (THE WAKE WITHOUT FRAMES, from FREEFALL) — 19254460

1. **THE PODIUM FROM AN EMPTY MIRROR.** `view.js:148`'s `scoredNow` re-scored the podium with `finalPatch(g, runsNow() || {}, …)` — a phone whose
   mirror held none of the match's nodes (liveWait / lateMine) scored EVERY player nothing. Now `director.js#rescoredNow` (PURE) = FREEFALL's
   `hasNodes`: no participant's node with a GO in the mirror → the HOST's podium as it is. `tests/highrise-security.test.mjs` GROUP 0 (behavioural:
   a real 3-player match, the empty mirrors `null` / `{}` / nodes with no GO / a stranger's node) — **red on the code before** (the guard taken out:
   1 fail — every player 0), green after.
2. **THE WAKE WITHOUT FRAMES.** HIGH RISE's stage stepped a run ONLY in `requestAnimationFrame` (the tick, `stepTo`, the events, the chunks
   (`o.onFrame`), the end (`o.onOver`), the end card) — a page on screen that gets no frame (a Chromebook after its lid, an iPhone on an unlock)
   never ended its run and never sent its taps (a daily's chunks go up from `onFrame`: 8 s of that and the judge CUTS the run as slow motion).
   FREEFALL's fix, ported: `stage.js#advance(now, gap)` = the frame's step lifted out unchanged (`gap` −1 = the timer's: its batch read at once
   as a hidden tab's, its chunks at once — no frame budget to spare a landing); `pictureOf` = the frame's picture half; `wakeTick` every
   `WAKE_EVERY_MS` (125 ms) runs `catchUp()` once no frame came for `NOFRAME_MS` (250 ms); a gap past `NOFRAME_LONG_MS` (1 s) is never a HITCH;
   `visibilitychange` → visible / `pageshow` / `focus` catch up at once (after `onShow`'s re-anchor). ZERO GARBAGE either way (a number and a
   boolean, nothing made). `tests/integration/highrise-play.mjs --wake` (in the whole check too): **red on the code before** (the worktree of
   ded1801c: tick 86 → 86 in 7 s, never OUT; a tap did nothing — the slab had not even entered — 10 / 13), green after 13 / 13 (7 s with NO
   frame: tick 87 → 366 by the engine, ~421 on the clock, TOO SLOW by THE FUSE, its end card; a TAP with no frame drops its slab and the run
   steps on). The four source pins on the old frame text moved to the new text, as strict as before.

## GROUP 1 — D1 THE UN-MISS

**THE HOLE (the review's D1, CONFIRMED again here):** a HOLD needed nothing from the phone — any START on a run in flight closed the open leg and
resumed "from the last tap the server has". A tap whose chunk never left the phone did not exist: airplane mode, a MISS, the tab swiped away,
re-opened → the run as it stood BEFORE the miss. `me\v3-hr-undo.mjs` on the code before: `counted=true floors=18 holds used=3` — 3 run-ending
misses undone (`Downloads\NEON\highrise-security\logs\probe-before.log`).

**THE RULE (FREEFALL's PAUSE GAP, the owner's words — `docs/highrise.md` "THE HOLD MARK"):** every hold is LOGGED by the phone — THE HOLD MARK,
the hide's LOCAL tick, the leg's LAST entry — and it counts only when (`held.js#markProblem`):
- it is the leg's last entry (`after` — taps after it: never a hold) and not before the tap it follows (`early`);
- its chunk was stamped ≤ **2,000 ms** after the hide on the leg's clock (`late` — FREEFALL's `CLOCK.grant`, unchanged: the measured lag is
  8–84 ms, below) and not ahead of it (`ahead` — a tick-0 mark may land from the leg's opening, GO − 4 s: a hide in the 3 · 2 · 1);
- **the tower still STANDS there on the SERVER's taps** (`fuse` — the server's events stepped to the hide's tick: a withheld fatal tap's run is
  over by its fuse long before any mark a person could send). This check is what makes the gap mean something: without it a forged mark
  could claim any moment after the last delivered tap.
Anything else — no mark at all (a killed page), late, ahead, after, past the fuse — and the START **ENDS the run where the server last heard
it** (`o: 'hold'`; the judge plays the server's taps, then THE FUSE ends it; no hold spent). The end card says **NOT HELD — THE RUN ENDED WHEN
YOU LEFT** (FREEFALL's NOT PAUSED, HIGH RISE's word). The same gate for THE ROOM WINS' free holds (the START opens a free one only behind a
counted mark — a free hold can not undo a miss either). `today` (settle) ends a quiet open leg whose mark is missing / late (the cheap half —
the mark + its stamp; the fuse is START's); a marked one waits for its START.

**THE MARK on the wire (THE RULES-LAG — no re-publish needed for a hold to count):** ONE token, `36^5 + the tick`, base 36 = `'1'` + five
characters (`held.js#markToken`) — a tap's gap is never past two characters (a floor is at most the beat + the fuse's two sweeps, 292 ticks).
It rides the leg's chunks like a tap: the rules AS PUBLISHED take it (their token is ≤ 6 characters). Only a hide in the 3 · 2 · 1 needs the
new rules (a mark-only chunk before the GO) — on the old rules that write is refused and the writer sends it again at the GO (its own
retries: Android / desktop timers run hidden; an iPhone in the background may not — then that run ends at its START: the RE-PUBLISH closes it).

**THE CUTOVER:** ONE constant, `held.js#MARK_AT` = Fri **Dec 18 2026, 4 am New York** (09:00 UTC — the first day line after this pass's
deploy): a leg whose GO is at / after it is held only by its mark (+ THE WRITE BOUND); a leg before it reads as it always did (a stored run
replays the same — the /api suite's Nov 21 runs prove it: unchanged). The phone writes marks from the deploy on, whatever the day. The emulators
may move the line (`HR_MARK_AT`, honoured only when `emulated()` — the E2E proves the rule on today's clock). **If the push slips past 09:00 UTC
Dec 18** a run opened by the old code after it and resumed by the new would lose that hold — bump `MARK_AT` before pushing (named in the summary).

**THE PROOF:**
- **THE REPRODUCTION** — `me\v3-hr-undo.mjs` (the review's probe, untouched; its own 50-minute profile cache entry cleared — the /api suite had
  wiped that profile): `START again (= the page re-opened) → … "ended":"hold"` → `RESULT: counted=true … floors=6 holds used=0` (the probe's last
  line is its fixed text) — the miss stands, the run counted at 6 (`logs\probe-after.log`). In-process too: `daily-highrise.test.mjs` "THE
  SECURITY PASS — D1 THE UN-MISS" — red on the code before (the RESUME came back), green after.
- **HONEST PHONES, REAL PAGES** — `tests/integration/e2e-highrise-hold.mjs` (NEW — Playwright, the real app's daily run overlay, an in-page bot):
  | engine | hidden mid-run → a hold (the mark's lag) | hidden IN the 3 · 2 · 1 → a hold (tick 0, before the GO) | ‹ BACK | REFRESH | THE THUMB'S UNDO |
  | --- | --- | --- | --- | --- | --- |
  | Chromium 1× | ✓ 8 ms | ✓ 2,888 ms before the GO, the slab where it was | ✓ leg 3, the card = the phone's 6 floors | ✓ 3–6 ms, leg 1, the tower as it was | ENDED at the server's 5 floors, NOT HELD, no hold spent |
  | Chromium 4× CPU | ✓ 45 ms | ✓ | | | |
  | Chromium 6× CPU | ✓ 84 ms | ✓ | | | |
  | WebKit (the iPhone's engine; ~10 fps software GL here) | ✓ 40 ms | ✓ 2,889 ms before the GO | | | ENDED at 5, NOT HELD |
  Chromium 38 / 38 · WebKit 13 / 13. THE THUMB'S UNDO = the review's D1 by hand: `context.setOffline` + the socket offline (airplane mode), a
  MISS on the phone, the tab closed, the line back, the daily opened again → the end card, never RESUME. The worst honest lag (84 ms at 6× CPU)
  is 24× inside the 2 s gap — FREEFALL's number kept, no reason to move it.
- **THE EXISTING SUITES on the new rule** (the :5175 server, `HR_MARK_AT=0`): `e2e-highrise-daily` ALL GREEN (40 — the hide's hold, ‹ BACK, the
  pad's RESUME) · `e2e-highrise-daily-b` ALL GREEN (25 — its 3c script's day now leaves a mark as a hidden page does: a hold the server counts).
- **SOLO + MATCH** (their proof path — one node a run, NO hold, the clock never stops): the same undo is impossible —
  `highrise-security.test.mjs` "D1 — SOLO + MATCH": the judge plays the server's taps and THE FUSE ends the run there (10 floors, TOO SLOW); a
  page re-opened later that "goes on" past the fuse has NO tower at all (`after the fuse` — refused whole); the window is the fuse itself
  (≤ 5.1 s: the beat + two sweeps at the slowest) — a script could tap well inside it, but that is a solver, not an undo; a thumb (offline →
  close → reopen → rejoin) never fits.

**WHAT IS LEFT (named, not a hole a thumb can use):** a SCRIPT that withholds its fatal tap and forges a mark inside the fuse (≤ 5 s, landing
≤ 2 s after its claimed hide) still holds — exactly FREEFALL's residue, and no more than a script that simply never taps badly (THE HOLD — the
anti-cheat — reviews too-perfect runs either way). D2 (the self-served room hold) is the owner's: OPEN FOR BEN.

## GROUP 2 — D6 THE STORAGE BOUND

**MEASURED** (`scripts`-free — `highrise-security.test.mjs` "D6 — THE WRITE BOUND, MEASURED" + a 200-seed sweep this pass):
- one tap = one floor, or the run's end (the engine) → a run's taps ≤ its floors + 1; the phone sends one chunk a tap at its slowest (the pipe —
  a burst packs several) → **chunks ≤ taps + marks**. THE CEILING run (1,500 floors — the judge's own `maxTaps('daily')` = 1,500) with every
  hold = 1,501 + 6 = **1,507 chunks at the worst**.
- the widest gap a log can hold: the beat + two sweeps at the slowest = 292 ticks = `"84"` — **2 characters** (the test bounds it looser, 304; the oracle's widest in
  200 seeds: 82 ticks); a tap with its `.` = 3 characters → 40 taps = 119 characters.
- the honest runs: the perfect-timing ORACLE (every slab at its best tick) — best of 200 seeds 676 floors / 677 taps (THE CEILING is never a
  human's, as ENDLESS said); the sims' bots: 1.003 (nearPerfect, mean 382 floors) … 1.033 (sloppy) taps a floor.

**SET:** `CHUNKS_MAX` = **2,000** chunks a run (its legs counted WHOLE — a 33 % margin over the ceiling's 1,507) · `CHUNK_CHARS` = **120**
characters a chunk (the writer splits a backlog there — one tap at least a chunk) · a tap token ≤ **3** characters (a 50 % margin) · THE HOLD MARK
exactly `1` + five, the chunk's last token. Today's 10,000 keys × 400 characters → 2,000 × 120: a leg's worst ≈ 300 KB (was ~4.4 MB), a
profile-day's seven legs ≈ 2 MB (the review's ~70 MB).
- **the server:** `held.js#writeBound` — every leg from THE CUTOVER, before anything is unpacked; over → the run REFUSED (`bad: 'too many chunks'`
  / `'chunk too long'` — no tower, the day's one shot spent; the rules never let an honest phone get there).
- **the rules:** `dly/highrise/$day/w/$uid/$leg/c/$i` — `$i` 0 … 1999 (THE CHUNK CLOCK's lines past 1999 dropped: they can never match), `s` ≤ 120
  characters of `(0|[1-9a-z][0-9a-z]{0,2})` taps + an optional `.1xxxxx` mark, or the mark alone — and a mark-only chunk may land from GO − 4 s
  (a tap never before the GO). `rules.test.mjs` "HIGH RISE — THE SECURITY PASS" (14 checks); the whole HIGH RISE rules group 6 / 6.
- **`today`'s re-reads (the review's note):** `progress` (a held run's ticket floor) read EVERY leg node each call; now the CLOSED legs (every leg
  before the last — final once a later one is open) are read + logged ONCE a warm instance (`PREFIX`, keyed by the day, the profile, the legs +
  the last GO; 200 kept), the open leg each call. Simple — done.

## THE FRESH-EYES REVIEW

(below — written when it reports)

## TESTS + FINISH

(below)

## OPEN FOR BEN

1. **RE-PUBLISH `database.rules.json`** — `Downloads\NEON\database.rules.dec17-hrbound.json` (Firebase console → Realtime Database → Rules → paste
   → Publish). Until then: every hold works except a hide INSIDE a 3 · 2 · 1 on a phone whose timers sleep in the background (an iPhone) — that
   run ends at its START; the write bound is the judge's alone.
2. **D2 — THE ROOM WINS' self-served free hold** (the review's D2: the player hosts, his day-old second account sits, each `meta/go` he writes is a
   "game start") — shared daily-room code (`api/_lib/daily-room.js`), every daily's: yours to schedule. HIGH RISE's half of the harm is gone with
   D1 — a free hold can no longer undo a miss; it can still PAUSE the run (3 a day).
3. **A refresh / a killed page with no line at that moment ENDS the run now** (no mark can land) — FREEFALL's rule, the owner's "honest locks / app
   switches still resume" holds (proven above); a dropped signal DURING play still bursts back in (THE DROPPED SIGNAL — unchanged).
