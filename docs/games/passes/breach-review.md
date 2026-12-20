# BREACH — THE FABLE REVIEW: THE FINAL GO-OVER (Dec 20 2026)

The pass log. A fresh pair of eyes over the whole game the day before it goes live — **review and fix**: the rules, the difficulty (15 layers, the
speed steps, the tap clock, the grace), the go-live (**Mon Dec 21 2026, 4 am New York**) and the approved look are UNCHANGED. The standing rules:
docs/breach.md ("THE FABLE REVIEW" + "THE SEED SPACES"); the owner's decisions: docs/games/plan.md "BREACH — THE FABLE REVIEW". RE-PUBLISH: NO — no
database rule changed.

## OPEN FOR BEN (recommendations, ranked)
1. **BREACH_FILES_KEY** — still the one owner step (P4a): Vercel → the project → Settings → Environment Variables → `BREACH_FILES_KEY` (Production), the
   one line in `C:\Users\benja\Downloads\NEON\breach-files-key.txt`, then Redeploy. Until then a full crack shows ACCESS GRANTED · 100 POINTS · FILE
   UNAVAILABLE (calm — nothing breaks). Worth doing before 4 am: the first crack is the one people will screenshot.
2. **THE SIGNAL GATE IS STRICT ON A SLOW LINE** (P4b's anti-cheat, kept as built): between layers the server must answer within ~1.95 s or the glass says
   SIGNAL LOST — the engine's leave: the round replays, the ONE free return is spent; a second slow moment = LOCKED OUT. On a normal line the answer takes
   0.2–0.4 s. This pass removed the ways it could cost MORE than it should (findings 1, 3, 4 below) but did not loosen it — a longer wait would change the
   between-rounds time, which is a rule. Recommendation: launch as is, watch Monday's `/admin` errors + what your friends say; if honest players lose runs on
   train-grade signal, the fix is a rule call (a longer breath between layers, or SIGNAL LOST not costing the return once the server confirms the layer).
3. **THE BUTTONS IN SAFARI WITH ITS BARS**: on the locked terminal SHARE + BACK TO THE DAILIES lie over the bottom 29–37 px of the lower keys (dead
   there) at 375 / 390 / 402 / 430 pt — full screen they clear the keys (0–4 px). As P4b built it (your "over the dark base under the keys"); the
   pictures: `Downloads\NEON\breach-shots\review\e2e-2\locked-<w>x<h>.png`. Accept, or ask for 40 px buttons there.
4. P4a's two calls still stand: the six photos in the repo's history (new photos · rewrite the history · accept) and the stronger anti-cheat (the code
   one layer at a time / a code per player). THE LAB's seed is closed now (Step 0) — but the repo is public: a technical player can still run the lab on
   their own machine with any seed. No Simon is cheat-proof; THE HOLD + your RELEASE stay the guard on the file + the card.

## STEP 0 — the owner's decisions → docs/games/plan.md "BREACH — THE FABLE REVIEW" (ee0674ed)
THE TICKET'S EYE GOES AMBER · THE LAB NEVER PLAYS A REAL DAY'S CODE · a review-and-fix pass.

## GROUP 1 — THE TWO ASKED CHANGES
- **THE AMBER IRIS** (`js/daily/ticket-art.js#BREACH_IRIS` = `css/daily.css .br-iris` = `js/games/breach/daily-share.js#paintEye`): the iris `#ffb83d` by
  night, `#b06a00` by day (3.6 : 1 on the cream paper, the dark slit still 4.4 : 1 on it); the triangle + the almond lids stay the pair's blue ink; SHARE
  TODAY's section + BREACH's own card draw the same iris (its own amber glow by night). Checked at the ticket's REAL size beside the day's other
  tickets, night + day, 390 / 402 / 430 pt at 3× (`…\review\e2e-2\tickets-<look>-<w>.png` + `ticket-art-<look>-<w>.png`): still clearly BREACH, still the
  house tubes, the slit still dark. The E2E reads the REAL ticket's computed paint (iris · tube · slit) in both looks.
- **THE LAB NEVER PLAYS A REAL DAY'S CODE — THE SEED SPACES** (`js/games/breach/engine.js`): the public lab cannot know a day's seed (THE DAILY SECRET),
  so the two are made unable to meet — the SERVER marks every day's seed as it makes it (`dailySeedOf`: the top bit SET —
  `api/_lib/breach-daily.js#breachDay`), and `/breach-lab` + `/breach-test` take a seed only through `labSeed`: `?seed=N` that is — or wraps to (negative,
  past 2^32, hex, a float) — a marked seed is REFUSED (the page's own random code plays; `data-seed="refused"`), the pages' own random draws have the
  bit cleared, and a kept run PLANTED on a marked seed (sessionStorage) is dropped. No BREACH day existed before this build (its row was never live), so
  every live, recent or future day's code is out of the lab's reach. The judge is untouched (`codeOf` takes any seed). Proofs: `tests/breach-review.test.mjs`
  (5,000 seeds: the spaces never meet · 21,000 refused asks · the source's ONE gate · a marked seed judged to 100) + the lab's E2E `--only seed` (a
  browser: three spellings of a day's seed refused, a planted run dropped, the checks' own seed still plays) + `daily-breach.test.mjs` (the day's stored
  seed carries the mark).

## GROUP 2 — THE REVIEW: THE FINDINGS (what · where · fixed or open)
| # | what | where | |
| --- | --- | --- | --- |
| 1 | **THE LATE GO — LOCKED OUT BEFORE LAYER 01 WAS SEEN.** The run's start is the SERVER's stamp; LAYER 01's first key lights 2.7 s after it. An answer slower than that dropped the player INTO a playback already running; a GO whose first answer was lost (NO SIGNAL. TOUCH AGAIN) and asked again ~10 s later came back with the OLD start — past the playback AND its tap clock: ACCESS DENIED on the first frame, the day's one try gone. Now: the phone was not showing the run — the engine's own LEAVE (from the start) + RETURN (now): LAYER 01 plays whole from its line at the cost of the free return, exactly as a START after a dead page. The judge takes the log (`s`, `l`, `b`) | `lab.js#goDaily` | FIXED |
| 2 | **THE JUDGE's FLOOR WAS NOT THE PHONE's.** The server refuses a log with two GOOD taps under 40 ms apart (`too_fast`) — and then every later checkpoint, which carries the same log: two thumbs landing together silently stranded the run on the server (the phone played on and showed numbers the board never got). The phone now never writes such a pair: the second good tap is dated the floor after the first (≤ 40 ms; a wrong key is never moved). The floor = the judge's own number (`daily.js#LOG.minGapMs`) | `lab.js#down` · `daily-run.js` | FIXED |
| 3 | **SIGNAL LOST's PING WAITED BEHIND THE HANGING CHECKPOINT.** The ping that ends SIGNAL LOST was queued behind the cleared-layer checkpoint still in flight — which, on a line that hangs rather than fails, holds for its whole limit, four tries long: ≈ 40 s of SIGNAL LOST after a 2 s hiccup. The ping now goes out at once, by itself, capped at 4 s (the server takes the two in any order: each is the whole log) — and it SUPERSEDES the try in flight (the reviewer's find, below) | `daily-run.js#send` · `#run` | FIXED |
| 4 | **A RUN CAME BACK WHILE THE PAGE WAS HIDDEN.** The return (`back`) could be written with nobody looking — the signal back while the app was away, a GO answered after the app was switched, a reload in a background tab: the round replayed unseen and its tap clock ran out. `returned()` now waits for the page to be SEEN; a GO answered on a hidden page leaves the run AWAY | `lab.js#returned` · `#goDaily` | FIXED |
| 5 | **A BLACK, WORDLESS SCREEN ON A SLOW LINE.** The daily took its "Powering up…" line away before the machine's pictures (2.7 MB) had loaded, and a picture that failed had nowhere to say so. The line stays until the game is ready (the ticket's sheet gets one too) and carries the "can't load" message | `daily-run.js#mountGame` | FIXED |
| 6 | The lab's `?seed=` could rehearse the day's code (P4b's OPEN 2) | Group 1 | FIXED |
| 7 | The E2E's picture of THE LOCKED WIN was taken mid cross-fade (the file fading back to the glass) | `e2e-breach-daily.mjs` | FIXED (the picture waits 1.3 s) |
| 8 | THE SIGNAL GATE's budget (~1.95 s) on a slow line | `lab.js#gateShut` | OPEN 2 — a rule call |
| 9 | The locked terminal's buttons over the lower keys' foot in Safari with its bars (29–37 px) | `daily-run.js#onLocked` | OPEN 3 |
| 10 | `/breach-test` closes by the PHONE's clock (a phone set back a day still opens it after the go-live) | `playtest.js#PLAYTEST_OPEN` | HELD UP: harmless — the playtest makes no server call and, since Group 1, can never play a day's code |
| 11 | Two tabs / two devices on one run: the second open is the run's leave (the server's START records it); the first tab's next checkpoint is `out_of_step` → it starts again = the second leave: LOCKED OUT | `daily-run.js#resync` | HELD UP: the rule (one free return, never an undo); never two runs, never a second try |
| 12 | A loss whose end never reached the server (offline at the wrong key) comes back as that round at the cost of the return | P4b's named call | HELD UP |
| 13 | A forged log can lie about WHEN a tap landed (the server bounds a time only from above: its own clock + 15 s) — a modified client could stall the tap clock | `daily.js#judgeLog` | NOTED: no more than OPEN 4 already allows (the code is on the phone after THE GO); THE HOLD still catches a superhuman rhythm |

## THE REVIEW's OWN REVIEWER (a second reader that did not write the fixes — read-only, the Groups 1 + 2 commit)
No definite bug; two real risks in finding 3's first fix + one nit — all three fixed (`daily-run.js`, `css/daily.css`):
- **THE PING MUST SUPERSEDE THE HANGING TRY** — with the ping un-queued the player came back while the hanging checkpoint still held the queue: the
  NEXT cleared layer's checkpoint queued behind it, the gate shut again and a healthy line cost the SECOND leave — LOCKED OUT. Proven: the E2E's new
  `hang` group on the first fix = `locked, returns 2`; on the fix = LAYER 03 plays, returns 1. A ping whose log holds the try's log ends that try
  (`pinged`); the END's own checkpoint is never superseded (its `fin` must land itself).
- **A RESYNC IS A NEW GENERATION** (`gen`) — the ping and the try in flight could both answer `out_of_step` (another device played on): two
  restarts on one screen, or a stale answer closing the game that replaced it (its unmount = a leave). An older generation's answer is ignored.
- **THE DAY AMBER ONLY ON THE PAPER TICKETS** — the unscoped day rule also re-inked the iris on the week-points sheet, which is dark in both looks:
  scoped to `.dy-art` / `.dy-sec-art`; that sheet's mark keeps the night amber.
Its answers on the rest: the late GO's log + state hold (monotonic, one leave, the gate open) · the re-dated tap can not cross the tap clock or THE
GRACE · no flow leaves a visible page AWAY for ever · `labSeed` never returns an unrefused marked seed for any text.

**Reviewed, held up as built** (read end to end + run): the replay judge (the phone's score never read; out of order, ahead of the clock, after the end,
too fast, extra leaves all refused; an old day's log is useless on today's seed) · the checkpoints (prefix-extending only, an older copy changes nothing)
· THE HOLD on every stored log · the file hand-out (a judged, unheld full crack of the run's OWN day only; one transaction; no repeat until six; no pick
recorded without a working key; a data URL, never a fetchable file) · the card (the server's flags only) · the share card's inputs (`brInputs`: layer,
points, granted, day — nothing else) · the go-live switch on the REAL config, server + client (Sun Dec 20 HIGH RISE · Mon Dec 21 3:59 am still Sunday's ·
4:00 am BREACH · Tue HIGH RISE · Wed BREACH — never both, never one twice running) · a run across the 4 am reset (every call names the run's own day;
the countdown counts to the NEXT BREACH day from the run's end) · a refresh in every phase (the intro: no second intro; CONNECTING: the start is a leave;
ACCESS DENIED: FINISH then the locked terminal; the file: the locked win) · the intro (2.5 s to start or it steps aside; muted + inline; its download
dropped when it leaves) · the look at 390 / 402 / 430 (the stages by the LAYER jump, the loss, the win, the locked screens — `…\review\lab\`).

**Not provable on the Beelink — the iPhone list in the summary**: the sound through the real speaker (the mix is held by the phone-filter tests, not by
an ear), the first touch waking the sound, the intro's first frame on iOS, Low Power Mode (the intro steps aside by design).

## THE NEW CHECKS
- `tests/breach-review.test.mjs` (8): the seed spaces · the lab's refusals · the source's one gate · a marked seed judged · the amber iris (the art, the
  sheet, the card, its contrast both looks) · THE LATE GO through the engine + the judge · THE JUDGE's FLOOR · THE PING.
- `tests/integration/e2e-breach-daily.mjs`: + `late` (a real GO answer LOST, asked again ~10 s on → LAYER 01 from its line, returns 1, the server's log
  `slbttt`; two touches in the SAME instant → the log 40 ms apart, the checkpoint taken) · `hang` (a checkpoint that HANGS: SIGNAL LOST, the ping
  back by itself, LAYER 02 replayed + cleared while the first call still hangs, LAYER 03 plays — RED on the first fix) · `slow` (≈ 480 kbit/s: "Powering up…" on the glass, the intro
  stepped aside in 2.5 s, the terminal ready) · `sizes` (THE LOCKED TERMINAL + its two buttons whole + off the glass at 375 × 548 · 390 × 650 · 402 × 690 ·
  430 × 746 · 375 × 667 · 390 × 844 · 402 × 874 · 430 × 932) · `looks` (+ the ticket's computed paint by day + by night).
- `tests/integration/breach-lab.mjs`: + `--only seed` (5).
- THE PER-GAME BUDGET: breach 230 → 245 KB (a named raise — 21 modules / 235.4 KB: the fixes + their notes; no new module).

## THE SHOTS (`Downloads\NEON\breach-shots\review\`)
`e2e-2\` AFTER: `tickets-night-<w>.png` · `tickets-day-<w>.png` (the amber-eye ticket beside the day's other tickets, 390 / 402 / 430 at 3×) ·
`ticket-<look>-<w>.png` · `ticket-art-<look>-<w>.png` · `locked-<w>x<h>.png` (the eight sizes) · `credits-390.png` · `e2e-1\` the whole daily path at 390
(the loss → the locked terminal, the ticket's sheet, SIGNAL LOST, the win → the file → the locked win, no key, held, FILE UNLOCKED, the share cards
night + day with the amber iris, the intro's landing vs the live picture at six sizes) · `lab\` every room stage, the loss, the win at 390 / 402 / 430 ·
`before\` P4b's pictures of what changed (the blue-iris ticket night + day, the share cards). Findings 1–5 are behaviours, not pictures: their
before / after are the E2E's lines above (before: LOCKED OUT unseen · a refused checkpoint · ≈ 40 s of SIGNAL LOST · a black screen).

## THE TESTS (the final local run)
On the Beelink, its own fresh emulators + its own servers (5197 plain · 5198 `--emu` with `DAILY_TEST=1 DAILY_TEST_OFF=breach` + the stand-in files),
nothing else running, the browser suites first: unit **4,015 / 4,015** · `e2e-breach-daily.mjs` **74 / 74** (sched · loss · return · offline · late · hang ·
slow · sizes · win · nokey · held · unlock · looks · intro at six sizes · 60 fps at 4× CPU: p95 16.7 ms, 0.8 % over 20 ms) · the lab's E2E **221 / 221**
(+ `seed`; PERF: LAYERS 01–04 p95 16.7 ms, THE DEEPEST STAGE — LAYER 14 → 15 — p95 16.7 ms, 2 of 1,107 frames over 25 ms, Layout 0, image decodes 0, full
quality) · /breach-test **33 / 33** · the sound **29 / 29** · smoke **42 / 42** (THE PAGES LOAD — Chromium + WebKit, /breach-lab + /breach-test) ·
`daily-breach` **11 / 11** + the ten other daily suites (drop 16 · freefall 12 · glow 10 · highrise 19 · jaywalk 9 · module 24 · places 6 · release 13 ·
sideways 10 · week 9) · rules **136 / 136** · `/api` server **108 / 108**. No red, local or cloud, was carried (the start's `gh run list`: green).

THE CLOUD: GREEN — tests run 50654413618 (the five unit shards + rules + /api + smoke) + deploy-watch 50654413626 on a91b6abb. The live site checked by static GETs only: /, /breach-lab + /breach-test 200; engine.js serves THE SEED SPACES, lab.js THE LATE GO, daily-run.js the superseding ping, css/daily.css the scoped amber iris; alt-pairs.js says BREACH_SWITCH d20261221 = BREACH's row's liveFrom (the go-live unchanged). Every server this pass started was stopped by its process id (the emulators, :5197, :5198 — the owner's :5190 left running).
