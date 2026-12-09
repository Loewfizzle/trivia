# SIDEWAYS — THE REVIEW (REPORT ONLY) — Dec 8 2026 · the Beelink · Fable 5.2

**This pass changed NO game code.** It read, played, measured and reported. Its only commits: the Step 0 plan note (`docs/games/plan.md`
"SIDEWAYS — THE REVIEW (Dec 8)") + this report. SIDEWAYS is LIVE and stays as it is; nothing was opened or written on the live site (every
run + match = the emulators or the test page's bots). **RE-PUBLISH: NO** (no rules-file change). THE FIX PASS (Opus) follows from this list.

How it was done: the whole SIDEWAYS test set run fresh (THE NUMBERS) · **510 fresh review shots** at 375 × 667 · 390 × 844 · 430 × 932,
both looks (+ ≈ 520 from the suites' own runs), looked at as REAL-SIZE contact sheets (`Downloads\NEON\sideways-review\sheets\` — 79 sheets) · the HUD's contrast measured from the
pixels on all nine stages, both looks · the frame times at every tier at 1× + 4× CPU, both looks, under NUCLEAR on the densest road and
with 7 ghosts · memory over 15 rematches · a lost context mid-run and mid-match · the 2,000-seed sims re-run (in shards: the ace alone
is 6 hours in one process) + a stage-by-stage difficulty probe · real-touch probes on the local test page (a tapper, a one-side holder)
· six probes on the emulators (the solo pause, a refresh in solo + in a match, a leave, a no-show, a closed host tab) · two cold
read-only code reviewers (1: the rules, the engine, traffic, the proof + the judge, the report path, THE HOLD, THE COPYCAT, THE SORE LOSER
— 20 pure Node probes against the real judge; 2: the view, the HUD, the effects, the sounds + music, the end screens, the match flow, the
credits) — **their top claims re-run / re-read by this pass before they went in here; one of them did not reproduce and is under CLEARED.**

## THE VERDICT (5 lines)
1. **By NIGHT, SIDEWAYS is at the JAYWALK / HIGH RISE / FREEFALL bar**: the title, all nine stages' skies + neon pairs, the bridges + GEAR
   UP, the traffic, the crash, the end screens (= FREEFALL's, to the pixel row) and the share card read premium at real phone size; a
   MEASURED 60.0 fps at every tier at 1× + 4× CPU in both looks, under NUCLEAR on the densest road and with 7 ghosts; no leak over 15
   rematches; a lost context rebuilds mid-run and mid-match.
2. **By DAY it is one step below**: the world is at the bar, but the ROAD is one flat grey under every sky, the barrier — the line that
   ends the run — is the faintest thing on the screen, the effects are grey on grey, and the HUD reads by its edge alone (S2).
3. **The rules, the engine and the judge are sound** (every unit / rules / `/api` / E2E suite green; the phone = the judge on 7,850 corners of fast runs; forged /
   copied / foreign logs refused; the ace never meets an impossible road in 4,000 runs) — **but two rules pay against the game's own
   intent**: THE HOLD holds back a third of an honest inside-line player's runs and moves their match win, while 37 % of 15-minute script
   runs pass it (M1); and an idle phone counts as a second player (M2).
4. **The match "just works"** in every probed case — a refresh, a leave, a no-show, a lock, a signal drop, a late joiner, 8 players, a lost
   context — **but one**: a closed tab holds the podium 70 s (S3); WATCH fires false moments and parks on dead phones (S4 · S5).
5. **Go: it is live and should stay live.** ONE fix pass — 3 MUST (all S – M: the hold's clause, the play floor, the callouts' row) + the
   top SHOULDs — and two owner decisions that want a rule set v9: the road past stage 9 and the first run (S1 · S20). Nothing found needs a redesign.

**THE COUNTS: MUST FIX 3 · SHOULD FIX 20 · NICE TO HAVE 19.** Sizes: S = under an hour · M = a group of a pass · L = a pass.

---

## THE SEVEN QUESTIONS — confirmed or cleared
| | the question | the answer |
| --- | --- | --- |
| 1 | THE HOLD (≥ half the corners PERFECT) against honest strong players | **CONFIRMED — M1.** The line is the MEDIAN of an inside-line driver (47 – 48 %); it holds 28 % of that driver's runs (36 % of the 30+ ones), moves a match win, and passes 37 % of 15-minute script runs. A rule on the script's own signature separates them (ace 100 %, honest models ≤ 0.3 %) |
| 2 | THE DIFFICULTY for a real thumb | **CONFIRMED, in a precise form — S1 + S20.** The road stops changing at stage 9 (≈ 2:40): from stage 7 the odds a stage are flat (≈ 30 %) for the fast-thumb model — a 142 is six stages past the last change. The start is the other end: a first run dies in stage 2 (72 %), a wrong first input in 1.3 – 3.6 s |
| 3 | THE DAY LOOK (the road reads flat / grey) | **CONFIRMED — S2.** One neutral grey under every sky, no gloss / tint / kerb; the barrier is the faintest line on screen; the day effects are grey on grey. The world is at the bar |
| 4 | THE CORNER HUD | **Readable: yes** — by its dark edge on every stage, both looks (the fill alone: night 3.7 – 11.7 : 1, day 1.0 – 4.7 : 1; the edge 13.8 – 19.9 : 1). **The road ahead: clear** (nothing over the top-centre at 375 / 390 / 430; a 3-digit score fits; cars under the block fade). **Clashing with the callouts: YES — M3** (GEAR UP · NUCLEAR · PERFECT at 375 + 390). The match markers: small things — N8 |
| 5 | THE END SCREEN = FREEFALL's | **CLEARED.** The same frame, order and two tiers; the bar at the same height in both games at four sizes (515 – 581 @ 375 × 667 · 498 – 564 @ 390 × 650 · 692 – 758 @ 844 · 780 – 846 @ 932); the page never scrolls (only the board's own list, by design); `e2e-endboard` 384 / 384. Small: S7 (the silent cases) · S15 (no fallback list) · N16 |
| 6 | THE MUSIC + CAMERA FEEL | **By reading + the suites (nothing was HEARD):** the levels table is sane, the loops stop at the crash / hide / leave, the ducks + the low-pass are always restored, the loop window sits inside the padded file, MUSIC OFF fetches nothing; the camera kicks are gated by reduced motion + the site's Reduced effects. Open: **S12** (music off → on never comes back) · N13 (what reduced motion does not cover) · N15 (the victory sting on a solo end — the owner's ear) |
| 7 | Anything that PAYS or RANKS a score the phone didn't show | **M1** (a held winner's win + night points move to the next player; the podium says nothing) · **M2** (an idle seat is a counted second player) · **S7** (a refused / cut run is silent) · **S10** (v7 still ranks) · N1 (a copier tops the HOST's podium; the server refuses it) · N3 (a cut log is judged + 1 corner). **CLEARED:** the phone = the judge on 7,850 corners of fast runs (0 refused, 0 different — re-run); the host's row == the server's row on 55 honest rows; a mid-match refresh, a leave and a no-show all score right (probed) |

---

## MUST FIX

### M1 · THE HOLD holds back about a THIRD of an honest strong player's runs, takes their MATCH WIN away — and lets a script through  
**→ ✓ FIX A (Dec 9 — `docs/games/passes/sideways-fixa.md`).**
- **What:** the server holds a run with 50 %+ of 30+ corners PERFECT (`SW_HOLD`): XP paid, **no board row, no AVG, not a counted play**, the end
  screen says YOUR SCORE IS BEING CHECKED until /admin releases it. The line was set in P4A on bots that hold the MIDDLE of the road ("THE ACE
  69 % … a great player 26 %"). P6B then showed how a real strong thumb drives: the tight INSIDE line — and the inside line is exactly what
  PERFECT rewards. Measured on rule set v8:

  | driver (v8) | runs | corners p10 · p50 · p90 · max | PERFECT share of its 30+ runs p10 · p50 · p90 · max | HELD today: of its 30+ runs · of all runs |
  | --- | ---: | --- | --- | --- |
  | first-timer bot | 300 | 4 · 11 · 20 · 36 | 10 · 14 · 23 · 23 % | 0 % · 0 % |
  | decent bot | 300 | 13 · 26 · 48 · 94 | 13 · 23 · 32 · 39 % | 0 % · 0 % |
  | great bot (holds the middle) | 300 | 19 · 48 · 92 · 177 | 23 · 31 · 42 · 58 % | 2.3 % · 1.7 % (5 runs) |
  | **the P6B fast thumb** (`fastBot` — the inside line + the great bot's eyes near a car) | 200 | 20 · 50 · 102 · 177 | **37 · 47 · 56 · 64 %** | **34.6 % · 27.5 %** (this pass) — 36.2 % · 28.0 % (reviewer 1, 300 seeds) |
  | the inside line, a human's hands (lag 2 ± 1 ticks) | 300 | 13 · 30 · 53 · 85 | 36 · 48 · 58 · 77 % | 43.4 % · 22.0 % |
  | the inside line, lag 3 ± 1 | 300 | 12 · 21 · 38 · 63 | 33 · 45 · 57 · 66 % | 30.3 % · 7.7 % |
  | THE ACE (the script), capped at 4:00 | 300 | 116 · 119 · 122 · 127 | 50 · 56 · 64 · 76 % | 89.3 % — **32 of 300 pass** |
  | THE ACE, a whole 15 minutes (≈ 456 corners, never out) | 60 | 452 · 456 · 464 · 470 | 48 · 51 · 55 · 60 % | 63.3 % — **22 of 60 pass, with 450+ corners** |
  | an ace that spoils an exit whenever its share nears 40 % | 120 | 9 · 18 · 78 · 118 | 39 · 42 · 47 · 48 % | **0 %** (18 runs of 60+, 6 of 100+ corners) |

  **The owner's own runs — 18 of 37 (48.6 %) and 16 of 35 (45.7 %) — are the fast thumb's MEDIAN; one more perfect (18 of 36) is HELD.** A driver
  whose true rate is 45 % crosses 50 % on a 36-corner run a third of the time by luck alone. A friend's 142 at ~50 % is held (P6B named THE HOLD
  as the other gate for Bill's run). And the rule does not do its one job: the plain ace passes in 11 % of 4-minute runs and in **37 % of
  15-minute runs**; an ace that spoils exits passes always.
- **In a MATCH it also moves the win** (`heldWinners` — FREEFALL's rule, right for a real cheat): re-run through the real report code —
  `ben 36 corners (18 perfect = 50.0 %) → rank 1 · WIN false · board row {} · verified play 0` / `friend 25 corners → WIN true`; three players
  62 · 48 · 12 → **the 12 takes the win**. The podium keeps its order and says nothing; the room's night points move (`passNight`: the held
  winner gets second place's points). **This is the one place the game pays against what the phones showed.**
- **Where:** `js/core/match-report.js:494-495` (`SW_HOLD` · `swTooPerfect`) · `:507` · `:646-647` · `:665-670` (`heldWinners`) ·
  `api/_lib/held.js:32` (`passNight`) · the comment `:490-493` + `docs/sideways.md` "THE HOLD (review)" (the old numbers) ·
  `tests/sideways-proof.test.mjs:125-138` ("no human-like skill is HELD" — 24 seeds × 150 s, the middle-line bots only).
- **Reproduce (pure Node, the real engine + report code — all re-run by this pass):** this pass's `probes-scoring\difficulty.mjs 300 900` ·
  reviewer 1's `hold-launch.mjs 13 300` → `hold-analyze.mjs` · `p8-heldwin.mjs` · `p11-length.mjs`.
- **Fix (the owner's call — OPEN FOR BEN 1):** (a) **now, S:** drop the 50 %-from-30 clause (keep 600+) — or at the least a held SIDEWAYS row
  never loses a match win; (b) **then, M:** the rule reviewer 1 tested on 5,760 runs — hold on **the script's own signature**, not on being
  good: on a run of 40+ corners, the share of its input changes made on the exact tick a fresh ace would make them (ACE-AGREE ≥ 40 %) or that
  the ace wants at that tick (ACE-WANT ≥ 80 %), **or** 60 %+ PERFECT from 60 corners, **or** 600+ corners. Caught: the ace 100 %, a lag-1 ace
  97.9 %, an ace 0 – 1 tick late 95.8 %; every honest model 0.0 – 0.3 % of 300 runs (today 1.3 – 28 %). Honestly: a look-ahead with ± 1 tick of
  noise is caught 16.7 % of the time by it (8.3 % today) — no thumb statistic measured separates that one; LENGTH does (still on the road at
  4:00: every ace variant 33 – 100 %, the great bot 3.3 %, the fast thumb 5.7 %, human-hands models 0 %) → a "look at it" flag from ~150
  corners, never a hold. The judge has the log: ≈ 0.1 s a run. **Log both numbers on every judged run for a week before enforcing** — no
  real thumb has been measured (the great bot's ACE-WANT reaches 0.78).
- **Size:** S (the clause) + M (the new rule, its tests).

### M2 · A SEAT IS A PLAY in SIDEWAYS — an idle phone in the room counts as a real second player  
**→ ✓ FIX A (Dec 9 — `docs/games/passes/sideways-fixa.md`).**
- **What:** PLAYED = cleared a corner (`SW_PLAYED_CORNERS` 1 — "a car that never reached its first corner is no play"). But **a car nobody
  steers clears its first corner on every seed**: the gentle opening carries it through, then it is out at 3.4 s. And in a match every phone
  writes its GO by itself in the count (no tap). So a second account's phone lying in the room = a judged run of 1 corner = a second verified
  player: the standing rule "A SEAT IS NOT A PLAY / THE REAL PLAYER COUNT" is void for this game — a solo run becomes a 2-player match the
  owner of both phones wins. (The same idle node as a SOLO run is a counted play, not 'empty'.)
- **Where:** `api/_lib/sideways.js:37-39` · `:62` · `js/core/match-report.js:609` (`SOLO_PLAYED.sideways`) ·
  `js/games/sideways/screen.js:190-197` (`askGoMatch`) · `api/report.js:351, 357, 376, 386` (played → the real player count).
- **Reproduce (re-run by this pass):** `node p4-match.mjs 300` → `A CAR NOBODY STEERS (an empty log, 300 seeds, v8): corners → runs {"1":300} ·
  "PLAYED" in 300 of 300 · out after p50 3.4 s` · `60 rooms of [a player + a phone that only wrote its GO]: the idle seat PLAYED in 60 of 60`.
  On a page: this pass's end-screen shots — an untouched run on /sideways-play ends "1 CORNER" at all three sizes (`sheets\end-test-page.png`).
- **Fix:** PLAYED = the judge saw a thumb — carry the replay's `moves` into the row: `corners ≥ 2 && input changes ≥ 4` (probe
  `p10-played.mjs`: the first-timer / decent / great bots stay PLAYED in 100 % of 300 runs; fewest corners 2, fewest changes 15).
- **Size:** S.

### M3 · GEAR UP, the streak callouts and PERFECT run into the corner score at 375 AND 390 — on every GEAR UP
**→ ✓ FIX B (Dec 9 — `docs/games/passes/sideways-fixb.md`).**
- **What:** P6 moved the score to the top-right corner and kept the flashes centred at their old height. The block's tally + STREAK rows
  (121 – 151 px down) and the centred row of GEAR UP / HOT STREAK / ON FIRE / NUCLEAR (126 – 156 px) are the SAME rows; at 375 and 390 wide
  the words meet: "GEAR UP⁵ PERFECT / STREAK 5", "NUCLEARSTREAK 10", "GEAR UP¹⁶ PERFECT". PERFECT (96 – 122 px) clears a 1- or 2-digit
  score by a few pixels and touches it at 100+ ("PERFECT100"); its fading zoom lies over the tally. 430 is clear. It is the game's
  loudest moment, on the two most common iPhone widths, both looks — and the answer to question 4 ("never clashing with the callouts").
- **Where:** `css/sideways-lab.css:21` (`.sw-corners` — top 58, right 16) · `:23` (`.sw-mid` — top 96) · `:31` (`.sw-pf`) · `:159`
  (`.sw-gearw`); the GL HUD paints from these boxes (`hudgl.js`).
- **Reproduce:** `/sideways-lab?seed=7&bot=ace&look=night` at 375 × 667 or 390 × 844 → the first bridge · `&streak=nuclear` → the callout.
  Shots: `sheets\crop-gearup-over-tally.png` (2×) · `gear-night-375` · `gear-night-390` · `gear-day-390` · `streak-night-375` ·
  `streak-day-390` · `big-score-375` (PERFECT against 100).
- **Fix:** the centred column starts UNDER the block (top ≈ safe + 160 px — the road ahead at that height is still the far road), or the
  callouts keep their height and the tally + STREAK lines hide while one shows. Re-shoot 375 / 390 / 430 with a 3-digit score.
- **Size:** S.

---

## SHOULD FIX

### S1 · THE DIFFICULTY stops climbing at stage 9 — a strong thumb is no longer challenged after ≈ 2:40 (≈ 75 – 80 corners)  
**→ ✓ FIX A (Dec 9 — `docs/games/passes/sideways-fixa.md`).**
- **What:** the table's last row is every stage after it, for ever, and the rows before it have almost stopped moving: 25.2 · 29.2 · 32.0 ·
  34.0 · 35.2 · 36.0 · 36.4 · 36.7 · **36.9 m/s** (the GEAR UPs: +4.0 · +2.8 · +2.0 · +1.2 · +0.8 · +0.4 · +0.3 · +0.2 · then **+0**). From
  stage 6 to "for ever" the speed rises 2.5 % in all; the deck, the traffic gap (`tg` 69 → 68) and the pairs (4 → 5 %) are flat too. Of the
  runs that ENTER a stage, the share that END in it (this pass's probe, v8, 300 / 200 seeds):

  | stage | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 + (together) |
  | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
  | first-timer bot | 19 % | 72 % | 85 % | 90 % | — | | | | | |
  | decent bot | 0 % | 16 % | 42 % | 53 % | 46 % | 57 % | 44 % | 56 % | — | |
  | great bot | 0 % | 5 % | 19 % | 16 % | 19 % | 21 % | 33 % | 35 % | 42 % | **34 %, flat** (93 stages) |
  | the P6B fast thumb | 1 % | 4 % | 11 % | 15 % | 19 % | 23 % | 30 % | 31 % | 30 % | **29 %, flat** (104 stages) |
  | THE ACE, 15 minutes | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % of 1,860 (never out, 60 / 60) |

  So: **a first run dies in stage 2** (72 % of those who reach it — its +4.0 m/s is the wall; the bots say p50 11 – 12 corners against the
  owner's target ~25 – 35 for a thumb); the middle is a gentle ramp; and **from stage 7 the odds are the same every stage** — a player who can
  hold ~70 % a stage there holds it at stage 15 too. A 142 is stage 14 – 15: six stages past the last change. That is the friends' "too
  easy": not that the road is soft, but that it stops getting harder. (One real number is still missing: nobody's real log has been
  measured — OPEN FOR BEN 2.)
- **Where:** `js/games/sideways/tuning.js:96` (`STAGES` v7 / v8 — the last row repeats) · `docs/sideways.md` "THE MEANER CURVE II".
- **Reproduce:** `node probes-scoring\difficulty.mjs 300 900` (≈ 20 min; the table above is its output).
- **Fix (a new rule set — the sim proves each step with the ace):** keep the table climbing past row 9 — a small speed step every stage
  (+0.3 m/s, the corners widening by the 1.15 × own-circle rule) to a far cap, the traffic gap `tg` falling 68 → ~55, pairs + semis up, the
  deck a touch narrower every few stages — so the hazard keeps rising ~3 – 4 points a stage. And, separately, the owner may want stage 2's
  jump softer for a first run (+4.0 → +3.0) if the real first-run numbers are as low as the bots'.
- **Size:** M (the table + the sims + a fresh rank question: v9 beside v8 — OPEN FOR BEN 2).

### S2 · BY DAY the road is one flat grey and the edge that ends your run is the faintest line on the screen
**→ ✓ FIX B (Dec 9 — `docs/games/passes/sideways-fixb.md`).**
- **What (the owner: "the day road reads flat / grey" — CONFIRMED):** by night the deck carries the tubes' spill, a wet gloss, the headlights'
  pool and the tail lamps (`ROAD_GLOSS` runs only `if (uNight > 0.5)`); by day it is the asphalt picture times the sun, the same neutral
  grey under EVERY sky (peach, gold, mint, pink — the sky's stage never touches it), with white paint. It fills half the screen. The
  barrier — by night the brightest thing in the picture — is by day a thin cream / pale-yellow strip against cream clouds: on the inside
  of a corner it all but vanishes. The effects go grey on grey (smoke + skid marks), so HOT / ON FIRE / NUCLEAR look alike by day (a few
  orange embers apart), and PERFECT's ring turns olive. **The HUD by day reads by its dark edge alone** (measured from the pixels — THE
  NUMBERS): the white fill is 1.0 – 4.7 : 1 against the sky behind it (by night 3.7 – 11.7), the hard edge 13.8 – 19.9 : 1; the weakest
  are the three small lines (10 – 11 px) and STREAK's orange on a peach / gold sky (1.05 – 1.4 : 1 without its edge). It passes — by the
  edge. The world itself (the painted skies, the pastel towers, the Deco bridge) is at the bar.
- **Where:** `js/games/sideways/view.js:160-186` (the road's paint + `ROAD_GLOSS`) · the day palette of the barriers / tubes
  (`sky-data.js` + the neon pairs' pastels) · `fx.js` (the day smoke + trails).
- **Reproduce:** `/sideways-lab?seed=7&bot=ace&look=day&from=0…8` beside `&look=night`. Shots: `sheets\first-day-390.png` against
  `first-night-390.png` · `stages-day-390-1 / -3` against `stages-night-390-1 / -3` · `stages-day-375-3` · `streak-day-390` · `traffic-dense`.
- **Fix:** (1) THE EDGE first — a bold kerb by day: the stage's neon pair as PAINT (a saturated stripe 0.5 m wide inside each barrier, or
  red / white rumble blocks on the inside of every corner) + a darker barrier face; (2) the deck takes the sky's tint (≈ 15 % of the
  stage's horizon colour) + a soft sun sheen toward the sun (the water already has one) + a contact shadow under the barriers; (3) the day
  trails + smoke in the pair's colours (not grey), a real flame at ON FIRE / NUCLEAR; (4) by day a soft dark plate (≈ 35 % navy) behind
  the corner block, STREAK white-hot with an orange edge. All view-only (no rule set).
- **Size:** M.

### S3 · A closed tab, a dead phone or a locked phone holds the podium ≈ 70 s after the LAST car is out — for a car the judge's own replay has out in a second  
**→ ✓ FIX A (Dec 9 — `docs/games/passes/sideways-fixa.md`).**
- **What:** the host ends the match when every node has its `e` or has been silent 18 s (+ 75 s once presence says offline). Measured
  (this pass's emulator probe, three players, the host's tab closed 8 s in): a new host after 10.3 s · the others drove on and were both
  out 22.9 s after the close · **"WAITING FOR ALICE · NO SIGNAL" for another 70.2 s** · then the podium — where ALICE's row is 4 corners,
  out at tick 546: one second after her last word. Unlike FREEFALL (a ball can keep bouncing), **an unsteered SIDEWAYS car is certainly
  out within seconds, and the judge plays a silent node to exactly that out**. The same wait meets a phone that is locked or app-switched
  in a match: `hide()` returns before it flushes or ends anything (`if (!HOLDS || state !== 'run') return;`), so the node just goes silent.
- **Where:** `js/games/sideways/match.js:58-67` (`endedFor`) · `js/games/sideways/stage.js:457` · the wait's line: `screen.js` (`WAITING FOR`).
- **Reproduce:** `node probe-match.mjs "<chromium>" <out> --only=host` (the emulators; `logs\probe-match.log`): `the podium on both: 70.2 s
  after the LAST CAR OUT`. Shot: `sheets\probe-solo-refresh-host.png` (frame 4).
- **Fix:** a node silent ≥ ~8 s is ended by the host AT ITS OWN REPLAYED OUT (the director already replays it): `endedFor` is true once
  `now` is past that out tick's wall time + the judge's own allowances (8 s late + the 20 s end-burst) — about 30 s after the last word,
  never 93; the late-chunk re-score (FREEFALL's FIX B, already here) keeps a returning phone honest. On `hidden` in a match: `flush('now')`.
- **Size:** S + S.

### S4 · WATCH THE LEADER fires false moments — a GEAR UP's big bang, PERFECT's burst, the pop-ups and a stale near miss at every switch
**→ ✓ FIX B (Dec 9 — `docs/games/passes/sideways-fixb.md`).**
- **What:** `watch()` resets the fire (`fx.reset` zeroes its "seen" counters), then the watch path writes the rival's TOTALS (perfects, GEAR
  UPs) into the drawn record in one frame — fx reads rising edges: THE BIG BANG + the GEAR UP sound + the music's duck, PERFECT's burst +
  shimmer, the pop-up headlights; my own last near miss replays too (the watch path never clears it). Every eliminated player and every
  late joiner gets it at the first WATCH and at every TAP FOR THE NEXT.
- **Where:** `js/games/sideways/stage.js:872` (`view.fx.reset(R.course)`) · `:583` (`D.pf = W.pf; D.gears = W.stage`) · `fx.js:412, 475,
  498, 504, 656` · `sfx.js:207-213` (no watch guard).
- **Reproduce (this pass's probe, the bot room — `review.mjs --only=watch`):** my own out, then WATCH: `events before { gear 2, perfect 3,
  popups 1, near 1 } → 0.7 s after the switch { gear 3 (+1), perfect 4 (+1), popups 2 (+1), near 2 (+1) }`; a spectator's TAP FOR THE
  NEXT at tick 1263: `gear +1 · perfect +1 · popups +1`. `/sideways-play?mode=match&rivals=3&spectate=1` and tap.
- **Fix:** after a reset that is not a new run the fire adopts the record's counters on its next frame WITHOUT firing; the watch path
  writes the near-miss fields to 0. (The same "adopt quietly" closes N4's lost-context replay.)
- **Size:** S.

### S5 · WATCH THE LEADER parks on a dead phone, and TAP FOR THE NEXT cycles through dead phones (FREEFALL S7, still here)  
**→ ✓ FIX A (Dec 9 — `docs/games/passes/sideways-fixa.md`).**
- **What:** a row's `gone` is `lost && done`, but `lost` is only ever true while `!done` — so `gone` is never true. `follow()` keeps the
  watched car while `!over && !gone`: a phone that died mid-run never becomes `over` on this screen; `nextFollow` filters on the same flag.
- **Where:** `js/games/sideways/stage.js:860` (`x.gone = r.G.lost && r.G.done`) · `js/games/sideways/ghosts.js:175` (`G.lost = !over &&
  !G.done && …`) · `:205-222` (`follow` · `nextFollow`).
- **Reproduce:** three tabs: C closes mid-run while leading, A goes out → A watches C's standing car. (Reviewer 2 ran the two functions in
  Node: `follow([{ a: lost leader }, { b: live }], 'a')` → `a`; this pass re-read the three lines.)
- **Fix:** `stay` only while `!over && !lost`; `nextFollow` skips lost rows while a live one exists.
- **Size:** S.

### S6 · A refresh (or an iOS page kill) in the middle of a SOLO run puts the player back on TAP TO DRIVE — and the tap plays a throwaway run  
**→ ✓ FIX A (Dec 9 — `docs/games/passes/sideways-fixa.md`).**
- **What:** a match has `strand` (the run ends where its node stands, then the phone watches — probed: it works). Solo has no such path.
  Probed on the emulators: reloaded at tick 692, 6 corners in → the title, HOLD TO DRIFT · TAP TO DRIVE, as if nothing had been driven ·
  the node still holds its GO + 33 chunks and no end · the tap starts a second run that says **"NOT COUNTED — NO LINE TO THE BOARD"**
  (untrue: the line is fine — the node was already used) · when THAT run crashes, the podium shows **"OFF THE ROAD · 7 CORNERS"**: the
  first run as the judge replayed it from the stale node — a number the player never saw end.
- **Where:** `js/games/sideways/screen.js:108, 117-118` (`unproven('again')`) · `:341-348` (the solo `sync` — no strand) · `:37-38` (the words).
- **Reproduce:** `node probe-match.mjs … --only=solorefresh`. Shots: `sheets\probe-solo-refresh-host.png` (frames 1 – 3).
- **Fix:** FREEFALL's line — in the solo `sync`: `phase === 'play' && mine(g) && !started && node.go > 0 && !node.e` → write the end from the
  node and let the podium come ("YOUR RUN ENDED WHEN THE PAGE CLOSED · n CORNERS").
- **Size:** S.

### S7 · A run that is NOT COUNTED, cut or refused says so nowhere on the end screen — and SHARE still offers its card  
**→ ✓ FIX A (Dec 9 — `docs/games/passes/sideways-fixa.md`).**
- **What:** four silent cases. (a) An unproven SOLO run (no GO: offline at the tap, a second tab, a refused node) has no row → the podium
  reads **"THE RUN IS OVER · 0 CORNERS"** although the player drove, say, 30; only the small line during the run said NOT COUNTED. (b) SHARE
  stays on for it (`shareOk` blocks only a MATCH's unproven + a `bad` row): **"0 CORNERS · NEW BEST"** over that run's hero frame. (c) A run
  the judge CUT (a pause never stamped, a late burst) shows fewer corners than the HUD did, with no words (`r.cut` is written and never
  read). (d) A run the SERVER refuses or holds back from the board for any reason but THE HOLD — `'thumb'` (S8), `'after'` (the v7 phones:
  Bill's 142), an old rule set (paid, never ranked) — answers `rejected: [board]`, and the end screen reads only `would` / `hd` / `pbs` /
  `bests`: the phone shows its number and YOUR BEST quietly stays what it was.
- **Where:** `js/games/sideways/director.js:36-39` · `final.js:19-34` (`serverAnswer`) · `:52` · `index.js:47` (`shareOk`) ·
  `screen.js:164-166` · `api/report.js:457` (`rejected`).
- **Reproduce:** the emulators, a solo run with DevTools Offline before the tap → drive → crash → online; (d) by reading + reviewer 1's
  `p2a-rules.mjs` (`rs "v6" → … board row {}` with no word for the phone).
- **Fix:** the solo body says NOT COUNTED (+ the reason's words) when the row has no `go`; "COUNTED TO THE PAUSE" on `cut`; one line for a
  refusal ("NOT ON THE BOARD — <why>"); `shareOk` false when the row has no `go` or 0 corners.
- **Size:** S.

### S8 · THE THUMB can only wrong an honest player: ONE second of 11 taps voids the whole run  
**→ ✓ FIX A (Dec 9 — `docs/games/passes/sideways-fixa.md`).**
- **What:** the judge refuses a log with more than 20 input changes in any second (`'thumb'` → the row is 0 corners, no board, nothing
  said: S7). The phone itself applies no such cap. Every press and every lift is a change, so 11 taps in a second — a nervous drum on a
  straight, two thumbs alternating — is 22. No script needs it: every simulated driver, the ace included, stays at 10 – 11 changes in its
  busiest second.
- **Where:** `js/games/sideways/proof.js:53` (`THUMB` 20) · `:197` · `js/games/sideways/stage.js:373-389` · `engine.js:149`.
- **Reproduce (re-run):** `node p5-thumb.mjs` → `one thumb, 10 taps / s → 20 changes → fine` · `11 taps / s → 22 → REFUSED (thumb)` ·
  `a decent run (15 corners; judged 15) + ONE second of 11 alternate taps … REFUSED 'thumb' → the row {"c":0,…,"bad":"thumb"}`.
- **Fix:** the cap moves to the PHONE, in the engine's own step beside `MAX_LOG` (a change that would be the 21st inside 60 ticks is not
  taken) — phone == judge, an honest phone can never be refused; the judge keeps its check for forged logs. An engine rule = a new rule
  set (it rides with S1's). Until then: a `'thumb'` run is CUT at the burst, not voided.
- **Size:** S – M. (How often a real player drums that fast is not measured.)

### S9 · Slow motion at the END of a run is taken whole — in a match whenever the burst arrives as ONE chunk (FREEFALL S4, both games)  
**→ ✓ FIX A (Dec 9 — `docs/games/passes/sideways-fixa.md`).**
- **What:** the end-burst rule cuts at a CHUNK's first event; a held-back stretch sent as a single chunk has no cut point inside it. Probed
  through the real match judge: the last 30 s of a run sent 40 s late in one chunk (30 s of game over 70 s of wall time = 2.3× slow) →
  `ok — 46 corners · nothing cut` (the car had 32 when it went silent); the same in 15 chunks → `CUT`. 12 s at 6× the same. SOLO has no
  end-burst bound at all (`endBurst` 0): the last 10 s landing 73 s after the end = `ok — 48 corners`. A modified client only; it buys the
  last corners of a run — in a match, the win.
- **Where:** `js/games/kit/proof-clock.js:48, 55, 60` (ONE shared copy — FREEFALL's too) · `js/games/sideways/proof.js:31, 198`.
- **Reproduce (re-run):** `node p6b-endburst-match.mjs` · `node p6-clock.mjs`.
- **Fix:** cut by EVENT — hand `clockProblem` each chunk's event ticks and keep only the events up to the silence's start when a run ends
  inside a silence longer than the bound; give solo a bound (30 s).
- **Size:** S (the shared file: FREEFALL's tests too).

### S10 · `rs` is the phone's own word and v7 still RANKS — the easier road for a fast thumb is one string away  
**→ ✓ FIX A (Dec 9 — `docs/games/passes/sideways-fixa.md`).**
- **What:** v7 + v8 rank together on `sideways-v7` (P6B's brief), and a node names its own rule set. v7 is the road P6B fixed because a
  thumb ahead of the pace met an EMPTY late road: for the inside-line driver v7 has the longer tail (100 seeds: v8 p90 101 · max 156 —
  v7 p90 134 · max 211). A modified client — or simply a tab left open since before Dec 8 — ranks on it. (v6 / v5 / v4 are paid and
  never ranked; an unknown name is refused: both right.)
- **Where:** `js/games/sideways/proof.js:20` (`RANKED`) · `:186-187` · `database.rules.json:1013-1016` · `api/_lib/sideways.js:25-26`.
- **Reproduce (re-run):** `node p2a-rules.mjs` → `rs "v7" → judge ok … board row {"sideways-v7":16}`; `node p2b-easier.mjs line:tight v7 100 600`.
- **Fix:** `RANKED = ['v8']` now that ONE DEPLOY AT A TIME has moved every phone on — or rank v7 only when the node's GO is before the v8
  deploy + a day.
- **Size:** S.

### S11 · THE SHARE CARD: on a long run the hero frame is drawn where the road no longer is — the car drifts in mid-air; a match's card says SOLO
**→ ✓ FIX B (Dec 9 — `docs/games/passes/sideways-fixb.md`).**
- **What:** (a) the hero moment is the run's deepest drift at any time; the card draws it from the LIVE road ring (4,096 samples = 2 km),
  which at the out only holds the last ~1.4 km. An older moment reads samples that now hold road 2 km further on: reviewer 2's Node check
  finds the hero sample outside the ring in **15 of 37 bot runs over a minute**; this pass shot the cards — a 38-corner run's card shows
  **the car sliding over open cloud, no road under it** (night + day), beside the 16- / 23- / 31-corner cards that are right. (b) `runOf`
  hard-codes `mode: 'solo'` — a MATCH's card says SOLO. (c) NEW BEST on the card is the phone's guess at the out (`corners > best`), frozen
  before the server answers: a first-ever run and a HELD run can say NEW BEST where the end screen does not.
- **Where:** `js/games/sideways/stage.js:738, 812-820` (`shot`) · `view.js:1029-1031` · `share.js:19, 24` · `screen.js:164` · `final.js:34, 51`.
- **Reproduce:** `/sideways-lab?seed=8&bot=decent` → the OUT card → `__sw.shot(960, 620)` + `card.js#cardFor` (this pass's `review.mjs
  --only=card`); `node audit-view\hero-ring.mjs`. Shots: `sheets\cards-night.png` · `cards-day.png` (2nd card) · `cards-night-1.png`.
- **Fix:** keep a hero moment only while its sample is still in the ring (else the latest deep drift that is), or lay the replay's own
  road for the shot; the mode from `game.mode`; NEW BEST only from the server's `pb` (the card redrawn when it lands).
- **Size:** S.

### S12 · Music OFF (or muted) when the stage is made = no music for the whole visit after it is turned back on
**→ ✓ FIX B (Dec 9 — `docs/games/passes/sideways-fixb.md`).**
- **What:** `want()` returns before the fetch while the music rests; `tick()` restarts a voice only `if (… && buf)`; nothing calls `want()`
  again but a look change. A solo stage is reused across every PLAY AGAIN, so a player who opens SIDEWAYS muted and turns the music on in ☰
  hears the car and never the song, run after run, until they leave the game. A failed fetch is the same dead end (`bytes` stays a
  resolved promise).
- **Where:** `js/games/sideways/drive-music.js:70-76, 94` · `js/games/sideways/stage.js:527, 775, 988`.
- **Reproduce:** `/sideways-play` with the site's sound ALL OFF → ☰ → SOUND ON → drive.
- **Fix:** `tick()` asks `want(look)` again when the music no longer rests and nothing is held or in flight; a null fetch clears `bytes`.
- **Size:** S.

### S13 · "NO SIGNAL — YOUR RUN COUNTS WHEN IT IS BACK" can never be seen
**→ ✓ FIX B (Dec 9 — `docs/games/passes/sideways-fixb.md`).**
- **What:** a solo run that ends with the line down waits for its podium; at 6 s the screen calls `S.setNote(…)` — but the note element
  lives inside `.sw-hint`, hidden since the tap (`.sw-hint[hidden] { display: none }`). The player sees the crashed car and the score,
  taps do nothing (the stage is in `end`), until the line returns. FREEFALL shows a card.
- **Where:** `js/games/sideways/screen.js:183` · `stage.js:119-120` (`noteEl` inside `hint`) · `css/sideways-lab.css:61`.
- **Reproduce:** the emulators, a solo run, DevTools Offline just before the crash, wait 6 s.
- **Fix:** write it to the run's own note (`.sw-run-note`, visible in a run) or a card, with HOME after ~10 s.
- **Size:** S.

### S14 · HOW TO PLAY is two rule sets old
**→ ✓ FIX B (Dec 9 — `docs/games/passes/sideways-fixb.md`).**
- **What:** "LET GO and the car straightens up." — THE STRAIGHTEN was removed in P4B (released, the car KEEPS ITS HEADING: a first-timer who
  believes the line lets go and waits). There is NO line for traffic (HIT A CAR = OUT, live since P4C — the second way to lose), none for
  HOT STREAK or the NEAR MISS, none for a match (most corners wins · a match never pauses · 4:00), none for the keys / a controller.
- **Where:** `js/ui/help.js:444-460` (`RULES.sideways`; its own comment `:441-443` still cites the P3A rules).
- **Fix:** "LET GO to stop turning." · "DODGE THE TRAFFIC — a hit = OUT." · "A MATCH: most corners wins. It never pauses. 4:00." · one
  line for PERFECT / NEAR MISS → HOT STREAK (look + sound only).
- **Size:** S.

### S15 · The match podium shows NO standings if the end-board chunk fails to load (FREEFALL S9, still here)
**→ ✓ FIX B (Dec 9 — `docs/games/passes/sideways-fixb.md`).**
- **What:** the WINNER block is hidden by CSS, the console's own list is emptied because the board block is on, and on an import failure
  the block is removed. FREEFALL has its fallback (`plainList`); SIDEWAYS's copy has none: a podium with only your own number.
- **Where:** `css/sideways.css:17` · `js/ui/final.js:75, 205` · `js/games/sideways/final.js:47` · `screen.js:328-340`.
- **Reproduce:** DevTools → block `js/ui/end-board.js`, finish a 2-player match.
- **Fix:** FREEFALL's 3 s plain list.
- **Size:** S.

### S16 · A non-participant in a SOLO-mode room can drive a run nobody counts — and ends stuck on the crashed car (FREEFALL S8, still here)  
**→ ✓ FIX A (Dec 9 — `docs/games/passes/sideways-fixa.md`).**
- **What:** in a room of two where only the host was online at the start the game is in solo mode. The solo `sync` never asks `mine(g)`: a
  friend who comes back sees TAP TO DRIVE, the tap's GO is refused by the rules (rightly), `refused()` reports "re-publish
  database.rules.json" to /admin's errors, the friend drives an unproven run inside the owner's; at its end only `isHost() && mine(g)`
  writes the end — a non-host stays on the crashed car for good. (The same meets a solo player whose host role migrated.)
- **Where:** `js/games/sideways/screen.js:74, 99-108, 175-181, 341-348`.
- **Reproduce:** owner + friend in a room; hide the friend's tab; the owner starts SIDEWAYS; show the friend's tab and tap.
- **Fix:** `!mine(g)` in solo → no GO, "PLAYING — WAIT FOR THE REMATCH"; an unproven end on a non-host → the console's `quit`.
- **Size:** S.

### S17 · The match clock is anchored ONCE to `performance.now()` (SUSPECTED — a real iPhone only; FREEFALL has the fix)  
**→ ✓ FIX A (Dec 9 — `docs/games/passes/sideways-fixa.md`).**
- **What:** tick 0 is set at the match's adoption and never re-anchored when the page comes back (`show()` only clears the frame clock). If
  iOS does not advance the page clock while locked, the car is alive where it was (a free pause in a match), the cap clock + the ghosts are
  late by the sleep, and the judge cuts the run. Headless Chromium keeps the clock running, so the E2E's lock case cannot show it.
- **Where:** `js/games/sideways/stage.js:469-472` (FREEFALL's fix: `js/games/freefall/stage.js:607-608`) · `screen.js:224, 295`.
- **Reproduce:** an iPhone, lock 20 – 30 s mid-match, unlock: expected OUT at once (OPEN FOR BEN 5).
- **Fix:** FREEFALL's — `show()` re-anchors from `serverNow()` on a jump over 250 ms.
- **Size:** S.

### S18 · The proof tree is rebuilt WHOLE on every chunk of every player (no `liveTrees`) — cost not measured
- **What:** only JAYWALK names its proof tree in `liveTrees`. SIDEWAYS's `sw/{match}` goes through `live[name] = s.val()` at every change:
  a fresh copy of every player's every chunk, then the whole view syncs (`pumpMatch` — itself allocating per call: FREEFALL N9, still
  here). Players flush every 250 ms while their thumbs move; with 8 players that is ~20 – 30 full-tree rebuilds a second late in a match,
  in a game whose frame functions are otherwise garbage-free. The 8-player E2E is green and the 7-ghost frame times below are from the bot
  room (no database) — so the cost on a phone in a real 8-player match is the one speed number this pass does not have.
- **Where:** `js/games/sideways/index.js:25` · `js/room.js:415-425` · `js/games/registry.js:72` · `screen.js:294, 297` · `match.js:60-65`
  (FREEFALL + HIGH RISE have no `liveTrees` either).
- **Reproduce:** the emulators, an 8-seat match, `globalThis.__nsLiveStat = { ms: 0, n: 0 }` (room.js's own meter) for two minutes.
- **Fix:** `export const liveTrees = ['runs'];` (the ghosts + `logFromChunks` already take the incremental shape) + memoise `startOf`.
- **Size:** S.

### S19 · The match's four ugliest moments have no test: a solo pause, a refresh, a closed host tab, a leave  
**→ ✓ FIX A (Dec 9 — `docs/games/passes/sideways-fixa.md`).**
- **What:** `e2e-sideways-match.mjs` covers the start, a lock, a signal drop, a late joiner, 8 players; `e2e-sideways.mjs` the solo run and
  the switch. FREEFALL's suites also had a host change, a refresh and a leave; SIDEWAYS's have none of them, nor the solo HOLD (PAUSED ·
  3 · 2 · 1 · three a run). This pass probed all six by hand (`probe-match.mjs` — the table in THE NUMBERS): four are right, two are S3 +
  S6. And `tests/sideways-proof.test.mjs:125-138` "no human-like skill is HELD — THE ACE is" runs 24 seeds × 150 s of the middle-line bots
  and ONE ace seed — the test that should have caught M1.
  The lab suite as a WHOLE has not been run since P5 either: eleven of its checks are red today, in the sections P6 + P6B skipped —
  stale lines, and one neon-contrast check that wants a look (THE NUMBERS).
- **Fix:** the six probes become E2E cases (they are written); M1's fix brings the fast thumb + 300 seeds into the proof test; the
  stale lab checks get today's numbers (the neon one is looked at first); a pass that changes the road runs the whole lab suite once.
- **Size:** M.

### S20 · FIRST PLAY: the wrong first instinct ends the run in 1.3 – 3.6 s, and nothing on screen says what went wrong
**→ ✓ FIX B (Dec 9 — `docs/games/passes/sideways-fixb.md`).**
- **What:** the title says HOLD TO DRIFT · HOLD THE SIDE YOU TURN TO; both lines go at the tap. Probed with real touches on /sideways-play
  (five seeds each): a player who **holds a side** on the opening straight is OUT in **1.2 – 1.3 s, 0 corners** (the nose turns 68° a
  second); one who **taps once and waits** is out in 3.4 – 3.6 s with "1 CORNER" (the gentle opening carries the car through it — M2's
  root); **quick taps** on one side 1.9 – 2.7 s, 0 corners; alternating taps 3.0 – 3.9 s, 1 corner. The end screen says OFF THE ROAD and a
  number — never "you held too long" or "hold only in the corner". The ◀ LEFT | RIGHT ▶ guide fades at the 4th press of ANY length. The
  bots agree it is a hard first minute: a first-timer bot scores p50 12 corners (2,000 seeds) and 72 % of its runs that reach stage 2 end
  there; the "never played a phone game" bot p50 5. (In a match, a thumb already down at GO steers nothing until lifted — `armed = false`
  — with nothing on screen saying so.)
- **Where:** `js/games/sideways/stage.js:300, 389, 401, 408` (the guide · `armed`) · the title's lines (`.sw-hint`) · `final.js` / `endscreen.js` (the cause).
- **Reproduce:** `node review.mjs --only=probes` (`logs\review-probes-lost.log`). Shots: `sheets\first-timer-probes.png`.
- **Fix (view-only, no rule set):** for a player's first runs (until one of 3+ corners): a one-line coach in the run — "HOLD IN THE
  CORNER · LET GO ON THE STRAIGHT" — that stays until a press of ≥ 250 ms has cleared a corner; the first OUTs name the mistake (a hold
  that never let go → "LET GO TO GO STRAIGHT"; no hold at all → "HOLD THE SIDE THE ROAD TURNS TO"). In a match, a thumb down at tick 0 arms.
- **Size:** S.

---

## NICE TO HAVE
- **N1 · The host's podium never applies THE COPYCAT** — "the host's row == the server's row" is untrue for a copy: re-run `p4-match.mjs`
  (b) → `THE HOST's podium: copier #1 (43) · leader #2 (24)` / `THE SERVER: leader #1 (24) · copier #2 (0) (bad: 'copy')`. The server pays
  right; the room's podium + night record are the host's (`director.js:44-67` vs `api/_lib/sideways.js:61`). Shows only when somebody
  cheats. Fix: the copy check in a pure module the director calls too. S – M.
- **N2 · Three pauses are 29.5 minutes of standing clock with the seed known** — one hold is capped at 10 min by the judge (FREEFALL's S5 is
  closed here: `away 10.2 min → CUT`), but `3 holds of 9 min 50 s each: ok — 33 corners`. Fix (only if wanted): a far shorter cap. S.
- **N3 · A cut log is driven on to its OUT** — the judged score is the phone's count at the cut + 1 (median; max + 3; above the whole run's
  score in 1 of 1,440 cuts). No fix needed; exactness = stop a cut run AT the cut tick. S.
- **N4 · A lost-context rebuild replays moments on the new fire** (→ ✓ FIX B: the rebuild ADOPTS — S4's) — the new fx starts with every counter at 0: mid-run a false PERFECT / GEAR
  UP / streak REACHED; on the end screen the clang, the glass, the fall and the splash at once; while WATCHING the rebuild restores the
  paint but not the watched rival's traffic (`stage.js:675-682`; `fx.js:428-467`). Seen: `sheets\lost-context.png`, frame 4 — PERFECT +
  HOT + a ring on the first frames after a rebuild in a match. The rebuild itself is sound (THE NUMBERS). Fix = S4's. S.
- **N5 · The stage's first neon pair is the TITLE road's, not the run's seed's** (about 2 runs in 3 — `view.reset()` does not invalidate the
  palette: `view.js:1356`, no `PAL[0] = -1`; reviewer 2's `neon-first.mjs`, re-run: 256 of 399 consecutive seeds differ) — the tubes ahead
  of THE WAVE snap at the first GEAR UP. S.
- **N6 · A stray ring at the foot of the screen on a run's FIRST frame** — a pale gold arc on /sideways-play, a white half-disc in the
  cartridge (after THE DIP's road swap), gone a frame or two later; not in the fire's event log (only `popups` at 0.55 s). Shots:
  `sheets\start-first-frames.png` (frame 1) · `probe-solo-start-hold.png` (frame 1) · `e2e-solo.png` (frame 3). S.
- **N7 · The GL HUD's warm frame is drawn on the VISIBLE canvas** — "0:00 · PERFECT · 1 PERFECT · STREAK 10" for one frame before a run
  (`stage.js:979`); in a match the 3 · 2 · 1 is see-through over it — the match E2E's own shot caught it under the "2"
  (`sheets\count-flash.png`). One frame on a fast phone, longer on a slow one. Fix: the warm frames into the soft target, or the canvas
  hidden until warm. S.
- **N8 · The HUD's small geometry** — a rival's tag is cut by the screen's edge ("MI", "NOR": `sheets\match-ace-night-375.png`, frame 3);
  the OUT card lies over the AHEAD markers (`match-night-375.png`, frame 5); a tag may sit over the tally (allowed from a constant 180 px,
  not the baked `markTop`: `stage.js:610`); the BEHIND markers (`h − 96 − slot × 22`) can meet WATCH's line on a home-indicator phone
  (`hudgl.js:258`); a rival far behind the camera can get an AHEAD marker (`stage.js:606`). S.
- **N9 · WATCH's count starts at 0** — "WATCHING ALICE · 0" for the first seconds after a refresh / a late join, whatever the watched car
  has (`sheets\e2e-match.png`, frame 4; `logs\probe-match.log`). S.
- **N10 · THE CAP's end picture** — at TIME'S UP the crash's slow motion still applies (`stage.js:361, 706`), the pods drop + the headlights
  go off in one frame, the standing car's wheels keep spinning, night embers keep rising under the podium (`fx.js:641`). By reading. S.
- **N11 · An UNPROVEN match shows the podium over a car still being driven** (the host writes `final` at 90 s; `runLive()` needs `proven`:
  `screen.js:308-315`) — rare. S.
- **N12 · The window's keys have no sheet guard** — Space / Enter / A / D act whenever the stage is connected: with ☰'s sheet or HOW TO
  PLAY open on the solo title, Enter on a focused button starts a run under it (`stage.js:416-418`; HIGH RISE guards); a key-up of either
  arrow lets go of both. Desktop only. S.
- **N13 · Reduced motion — what is NOT covered** (by reading; the gates that exist are right): THE WAVE's flash at every GEAR UP
  (`view.js:1525`), the chase lights (4.3 Hz, the whole run), the broken tube's 17 Hz flicker after a crash (`view.js:643`), the crash's
  tumble, NUCLEAR's pulse; the site's own "Reduced effects" reaches the camera feel only, not the fire's shake (`view.js:1470`). S.
- **N14 · Speed, by reading — off the frame functions** — the OUT frame replays the whole run synchronously (`stage.js:348`: 6.9 ms for a
  3.4-min run on this PC → one long frame at the crash on a phone); `shot()` during the crash adds two road-window builds + a full extra
  render (`screen.js:166`) — take it once the end screen covers the picture; the scene renders at full rate under the podium's veil; both
  looks' skies stay resident once shown (≈ 39 MB). S each.
- **N15 · Two sounds every phone fetches + decodes and can never play** (the solo sting half → ✓ FIX B: `SOLO_STING`) — `gear-shift-b.mp3` (21 KB) + `crash-b.mp3` (12 KB): lab switches
  only (`stage.js:79`). And the console's `victory` sting + the winner's vibration fire 2.5 s into EVERY solo end screen, 0 corners
  included, over the game's own music (`ui/final.js:254-259` — `OWN_VICTORY_SOUND` false): the owner's ear (OPEN FOR BEN 4). S.
- **N16 · A match of 8 shows only the TOP 3 + your own line** — FREEFALL's block, by design; places 4 – 8 never see each other
  (`sheets\end-match-sizes.png`). A scroll or "ALL 8" in a match's block. S.
- **N17 · The test page + the lab only** — the run's HUD shows through the test page's end screen (`sheets\end-test-page.png`); "0
  PERFECTS" in gold + "NEW BEST · 1" on an untouched 1-corner run; the lab's own OUT card clips "· BEST STREAK n" at 375
  (`sheets\crash-offroad-night-375.png`); the lab's ghost drives a different run than `playBot` on the same seed (a live page — the
  suites know; a note in the doc); and the shared BOARD at 375 × 667 clips "THIS WEEK" in its segment + wraps THE HOUSE AWAITS NEW NAMES
  (`sheets\board-tab.png` — every game's tab; for the city chat). S.
- **N18 · Doc drift** — `docs/sideways.md`: "THE ACE 69 % … a great run 26 %" (v8 measured: 56.8 % · 31.1 %; `match-report.js:491-492` the
  same) · THE COPYCAT "± 2" (the code: ± 1) · "`MATCH_RULES` = v5" (v8) · "THE SWITCH is still OFF" (ON) · "rs (`v4`)" + "`LOG_V` 4" (v8 /
  8) · "240 seeds (four skills)" (160) · "the host starts (the owner, while the game is hidden)" · the podium "42 CORNERS · YOU FINISHED
  2ND … the console's list of every place" (P5B removed both) · "a car nobody steers … 1 to 3 corners" (exactly 1, out at 3.4 s) ·
  `api/_lib/sideways.js:37-38` + `match-report.js:609` ("a car that never reached its first corner") · `metas.js:89-91` (the music since
  P5B) · `css/sideways-lab.css:198` · `stage.js:102` · `proof.js:3`. The SUV kind was not met in 2 minutes of traffic on seed 9 (both
  looks) — its share is worth a glance.
- **N19 · A traffic car's headlight pool is a hard-edged pale RECTANGLE on the road by night** — beside the player's soft cone it reads as
  a stray box (`sheets\lost-context.png`, frame 3, above the cop car · `shots\traffic\kind-sports-390-night.png`). `cars.js` (the lamps'
  quads): a soft falloff in the quad's own alpha. S.

---

## THE NUMBERS

### THE TESTS (local, this pass's own fresh emulators + `serve.mjs --emu`; logs `Downloads\NEON\sideways-review\logs\`)
| suite | result |
| --- | --- |
| unit — `node --test tests/*.test.mjs` | **3,447 / 3,447** (the first run, before this file existed: 3,446 / 3,447 — the docs' links test wanted the report the plan note names) |
| rules — `node --test rules.test.mjs` | **122 / 122** |
| `/api` — `node --test server.test.mjs` | **87 / 87** |
| `e2e-sideways.mjs` (the cartridge, solo: GO, the proof, the judge == the phone, the count, the kill switch) | **32 / 32** |
| `e2e-sideways-match.mjs` (3 + 8 players, a lock, a signal drop, a late joiner) | **86 / 86** |
| `e2e-sideways-rematch.mjs` (10 PLAY AGAINs + a lost context; a match + 5 REMATCHES) | **26 / 26** |
| `sideways-match.mjs` (the bot room: ghosts, zero page writes, zero garbage, uploads, shots) · `--only=cap` | **31 / 31** · **5 / 5** (TIME'S UP at 4:00 · 120 corners for the ace, the small clock in the last 30 s) |
| `sideways-cross.mjs` (Node = Chromium = WebKit: the engine, the scenery, the neon pairs, THE SEE LINE's words) | **19 / 19** |
| `sideways-uploads.mjs` (the bytes handed to the GPU a frame) | night 4.21 KB a frame · the most 62 KB · **0 frames over 64 KB** — day 3.16 KB · 60.5 KB · 0 |
| `e2e-endboard.mjs` (every game's end screen + its board block, SIDEWAYS in it) | **384 / 384** |
| `e2e-smoke.mjs` (`GAMES=sideways` + THE PAGES LOAD) | **30 / 30** |
| `sideways-lab.mjs` — the WHOLE suite, in three runs (`load,input,run,out,two,sky,ghost,road,look,camera,world` · `speed,stutters,gpu,alloc,two` · `neon,title,fx,traffic,corner,fair,seeline,streak,p5,gl,music,feel,shots,sound,webkit`) | **235 / 239 · 96 / 97 · 634 / 641** — 965 green; the **11 reds are checks in sections nobody has run since P5**, none a fault found in the game (below) |

**The lab suite's reds — sections the last passes skipped:** P6 ran `--only=load,run,out,traffic,corner,fair,camera,feel,p5,gl,music,
streak,speed,alloc`, P6B `--only=seeline,fair,traffic,speed`; `two` · `world` · `neon` · `fx` were last run before the v7 road and the
score's move to the corner. (1) `world` (night, 390 / 402 / 430 — 3 reds): "46 draw calls in the busiest frame — the line: 44"
(`tests/integration/sideways-lab.mjs:772`): v7 put cars on stage 1, the `speed` section's own line was raised to 50 for them, this one
was not. (2) `two` (1): the hand-driven car (real touches, `?speed=75`, seed 11) is out after 3 presses on the v7 / v8 road, so "the
guide is gone after the first presses" (it fades at the 4th) is false — the same on a quiet machine and under load. (3) `fx` (5): "PERFECT
flashes under the score" (night + day — it is centred since P6) · "`scrape` — start / stop in turn (0×)" (night + day — the fixture's
run no longer scrapes a barrier on the v8 road) · "`gear` — once, in the frame that draws the car's own gearTick" (heard 1 tick on).
(4) `neon` (2) — **the one to LOOK at, not just re-pin**: THE TESTED TABLE's "every pair the table allows stays CLEAR of that sky"
measures SUNSET at ΔE 24 on sky 1 and TOXIC 26 · LAGOON 22 on sky 3 (the line: 32; one tube side each). The stage sheets show no tube
that is hard to read by night, and the ghost stands elsewhere on the v8 road than when the table was measured — but whether those three
pairs still belong on those skies is a look call for THE FIX PASS. All eleven go to its test group (S19).

### THE SIMS (rule set v8 — 2,000 seeds; the ace + the ranks in parallel shards of the SAME calls `scripts/sideways-sim.mjs` makes)
| who | corners p10 · **p50** · p90 | lasts (s) | PERFECT | ends on a car | replay = live |
| --- | --- | --- | --- | --- | --- |
| THE ACE, 90 s from the start | 42.8 a run (never out: **1,999 / 2,000**) | — | 66 % | 1 (seed 1448 at 62.7 s — a way through: chain 227) | ✓ |
| THE ACE, 90 s on the hardest road | 45.3 a run (never out: **1,996 / 2,000**) | — | 50 % | seeds 314 (the docs' known one) · 371 · 1350 · 1623 — **a way through each** (chains 29 · 94 · 481 · 110 of 3,000, the fixture's own NAMED ESCAPE) | ✓ |
| THE ACE, 15 minutes (60 seeds) | 452 · **456** · 464 | never out, 60 / 60 | 48 · 51 · 55 % a run | 0 | — |
| a GREAT run | 20 · **47** · 92 | 46 · 100 · 190 | 31 % | 333 / 2,000 | 2,000 / 2,000 |
| a DECENT player | 12 · **26** · 48 | 28 · 58 · 103 | 25 % | 277 / 2,000 | 2,000 / 2,000 |
| a FIRST-TIMER | 4 · **12** · 21 | 11 · 28 · 49 | 20 % | 272 / 2,000 | 2,000 / 2,000 |
| never played a phone game | 2 · **5** · 10 | 7 · 12 · 26 | 16 % | 271 / 2,000 | 2,000 / 2,000 |
| the P6B fast thumb (200 seeds, cap 15 min) | 20 · **50** · 102 (max 177) | p50 105 | 47 % (M1) | — | — |

The table is P6B's (200 seeds: great 19 · 49 · 94 · decent 13 · 27 · 50 · first 4 · 11 · 22) within a corner. **New at 2,000 seeds:** the ace is
not "200 / 200" — its planner misses about one hardest-road run in 500; the road itself is never impossible (every out has a named
escape). **THE SEE LINE** (`scripts/sideways-seeline.mjs`, 500 seeds × 4 min a driver): v8 — **0 cars under THE SEE LINE for every
driver + bot** (v7: 161 for the fast driver, 139 of them inside the picture, the closest −10.5 m), the closest 120.2 m; the late
stages 2.2 – 2.4 cars a stage (v7 1.7 – 1.8), the bridge → the first car ≤ 5.8 s, the longest car-free stretch **≤ 14.7 s** (v7 18.9 s).
**THE PHONE = THE JUDGE on fast runs** (reviewer 1's `p9-phonejudge.mjs`, re-run — the phone's 600 m road against the judge's 320 m): v8
great 3,047 corners · the inside line 3,619 · a fast human-hands line 1,184 → **refused 0 · another result 0**.

### THE SPEED (the Beelink, headless Chromium + ANGLE d3d11, 390 × 844, the canvas @3 at tier 2; "4×" = CDP's CPU throttle)
| what | rows | result |
| --- | --- | --- |
| this pass's matrix — SOLO: the ace on the HARDEST road (the densest traffic) under `?streak=nuclear` · tiers 2 / 1 / 0 · 1× + 4× · night + day, 20 s a row | 12 | **60.0 fps on all 12**, p95 16.8 – 17.2 · p99 16.8 – 17.5 · worst 16.9 – 17.8 ms, **0 frames over 20 ms** — one row (night · tier 0 · 4×) stalled ONE 633 ms frame on its first run: re-run alone three times → 60.0 fps, worst 16.9 – 17.0 ms (the Beelink's known stall ≈ 2 min into a headless browser's life) |
| … A MATCH with 7 GHOSTS (the bot room, my car = the ace) · the same 12 | 12 | **60.0 fps on all 12**, p95 16.8 – 17.2 · worst 16.9 – 18.0 ms, 0 frames over 20 ms. Draw calls: night 46 → 49 with the ghosts, day 36 → 39 |
| HITCHES A MINUTE — the ace from the start line through 6 GEAR UPs, 120 s, tier 2, 1× + 4×, both looks | 4 | **0.0 a minute in three** (0 of 7,181 frames over 20 ms; worst 17 – 18 ms); night 1×: ONE frame of 617 ms at the 2-minute mark (the page's meter: `frame`, none of ours — the same machine stall) |
| the suite's own: `--only=speed` (4× CPU, real + box car) · `stutters` (a whole 75 s run at 4×) · `gpu` · `alloc` | 96 / 97 | SPEED **60.0 fps, 0 of 1,172 frames over 20 ms** ×4 · STUTTERS night 1 frame (100 ms, `frame`, ours 3.3 ms) · day 0 · the road's own work in its worst frame 1.1 – 1.3 ms (never a window built whole) · the GPU's time a frame 1.49 ms day · 1.86 ms night · ZERO GARBAGE in the stage's own frame (0.2 KB / s lines) — the one red is `two` (above) |
| MEMORY over 15 rematches (/sideways-play, a real run each, the heap after a forced collection) | 2 | night 6.54 → **7.16 MB** (flat from run 9) · day → **7.13 MB**; 101 DOM nodes, ONE canvas, 46 / 38 textures, 33 / 23 programs — all constant; 0 context losses |
| A LOST CONTEXT mid-run under NUCLEAR (never given back · given back; night + day) + in a MATCH with 7 ghosts | 6 | **rebuilt in all six**: the run goes on (tick 375 → 545), the streak's look kept, the HUD re-baked (the score's pixels 4,102 → 4,110 night · 8,185 → 7,300 day; 7 tags in the match), one canvas. (What the rebuild replays: N4) |
| NOT measured here | | a real iPhone (the owner's `?fps=2`) · a real 8-PHONE match's database cost (S18) · nothing was HEARD |

### THE HUD's CONTRAST — from the pixels (390 × 844 @3, the ace on each stage, 7 samples a stage, the WORST kept; the frame drawn without the HUD, then with it)
| | the white fill against what is BEHIND it (its median) | … against the brightest tenth behind it | the fill against its own dark EDGE |
| --- | --- | --- | --- |
| NIGHT — CORNERS (the number) | 3.7 – 11.7 : 1 | 1.1 – 3.4 (a tube / the sun under it) | **19.9 : 1** (the edge ÷ the fill's pixels 0.8 – 1.2) |
| NIGHT — the caption · the tally · PERFECT · GEAR UP | 3.5 – 15.9 · 4.0 – 15.7 · 4.9 – 12.2 · 2.3 – 13.3 | 1.0 – 4.0 | 15.4 – 19.9 : 1 |
| DAY — CORNERS | **1.45 – 4.7 : 1** | 1.1 – 1.6 | 19.8 – 19.9 : 1 |
| DAY — the caption · the tally · PERFECT · GEAR UP | 1.4 – 6.6 · 1.5 – 6.2 · 1.1 – 6.4 · 1.0 – 4.9 | 1.0 – 1.6 | 13.8 – 19.9 : 1 |
| STREAK n (orange `#ffb347`, its own luminance 0.54) | day 1.05 – 1.4 · night 1.9 – 11.5 | | 12.2 – 17.2 : 1 (the classifier under-counts an orange fill: the edge is the same baked layer) |

Read: the HUD has ONE look for day + night — white with a hard near-black edge, always its own baked layer — and it is the EDGE that
meets the 4.5 : 1 rule on every stage; by day the fill alone would not (S2's fourth point).

### THE PROBES
| the probe | what happened |
| --- | --- |
| a first-timer who taps once and waits (5 seeds, real touches) | OUT in 3.4 – 3.6 s · "1 CORNER" every time (S20 · M2) |
| … quick taps on one side · alternating taps | 1.9 – 2.7 s · 0 corners — 3.0 – 3.9 s · 1 corner |
| a player who HOLDS ONE SIDE | OUT in 1.2 – 1.3 s · 0 corners (left + right, 3 seeds each) |
| the inside-line thumb that runs AHEAD of the pace (P6B) | v8: no car under THE SEE LINE, the late road full, the phone = the judge (THE SIMS) — and it is the driver THE HOLD catches (M1) |
| SOLO: the page hidden 5 s, four times (the emulators) | PAUSED · 2 PAUSES LEFT → 3 · 2 · 1 → the run goes on, three times; the 4th: the run goes on unseen (as designed); judged + counted, 38 corners, + 15 XP — **right** |
| SOLO: a refresh mid-run | back on TAP TO DRIVE → a NOT COUNTED throwaway run → the first run's podium — **S6** |
| A MATCH: a refresh mid-run (3 players) | back in 1.8 s, the run ended where its node stood, WATCHING, the podium on all three, the host's rows == the server's — **right** |
| A MATCH: ☰ → LEAVE mid-run | the leaver's node got its end (`w: 'left'`) at once; the other's podium 4.0 s after her own out — **right** (reviewer 2 read this path as dead: not reproduced — CLEARED) |
| A MATCH: a tab closed in the 3 · 2 · 1 (no GO) | the other's podium 3.0 s after her own out — **right** |
| A MATCH: the HOST's tab closed mid-run | a new host in 10.3 s, the others drive on — and wait **70.2 s** after the last car is out — **S3** |
| a late joiner · 8 players · a lock · a signal drop | the E2E's own cases: 86 / 86 |
| WATCH's first frames | a false GEAR UP + PERFECT + pop-ups + near miss at every switch — **S4** |

### CLEARED — checked, found sound (beside the green suites)
- **The engine + the judge:** pure + integers (the lint + a grep), Node = Chromium = WebKit; the phone = the judge on fast runs; a forged /
  foreign-seed / other-rule-set / over-fast / ahead-of-the-clock log refused; another player's node and a second report closed; THE COPYCAT
  flags a copy at delay 0 / +1 / +3 / +5 ticks and "the leader for 80 %, then its own" (16 – 20 of each), **0 false flags on 262 honest
  pairs**; THE SORE LOSER keeps a refused player's play; the tie-break is ONE comparator (corners → the earlier tick → a draw); HOT
  STREAK + the near misses are outside the hash; `MAX_LOG` has room for the 30:00 ceiling twice over.
- **Reviewer 2's "a deliberate LEAVE never writes its end"** (read as certain: the writer's `gone()` gate): **not reproduced** — on the
  emulators the leaver's node carries `e: { c: 4, t: 553, w: 'left' }` 4 s after ☰ → LEAVE and the room moves on at once.
- **The view:** the frame functions allocate nothing and read no layout; `destroy()` gives everything back (one live context after 15
  rematches — the suite + the memory run); every sound has its file + a play site and asks `isUnlocked()`; the loops, the ducks and
  the low-pass cannot stick; every CC BY line ships in `js/ui/credits.js` (the removed backup songs' lines are gone).
- **The end screens, the share card, the title, the card + tile, THE BOARD's tab, the count, the ghosts + edge markers, WATCH, the OUT
  cards, both crash causes, the bridges + GEAR UP, every traffic kind met, PERFECT, HOT / ON FIRE / NUCLEAR** — looked at on the sheets at
  all three sizes, both looks: at the bar by night; by day S2; the clashes M3.

---

## OPEN FOR BEN (the owner's calls only)
1. **THE HOLD (M1) — what replaces "50 % PERFECT from 30 corners"?** Your own runs (18 / 37 · 16 / 35) are the median of an inside-line
   driver; one more perfect and they are held, and in a match the win moves to the next player. Proposed: (a) NOW the clause goes (600+
   corners stays) and the held list is released; (b) the judge LOGS the script's signature (ACE-AGREE / ACE-WANT) on every run for a
   week; (c) then the hold is on that signature + "60 % from 60", with a look-at-it flag from ~150 corners. Or: keep a share rule but far
   out (60 % from 60 holds 0.3 % of the fast thumb's runs and 30 % of the ace's).
2. **THE DIFFICULTY (S1) — the numbers are yours:** should the road keep getting harder past stage 9 (proposed: yes — a small step every
   stage for ever, proven with the ace), and is stage 2's +4.0 m/s right for a FIRST run (72 % of first-timer bots that reach it end
   there)? A new rule set (v9) either way: rank it beside v7 / v8 on `sideways-v7`, or a fresh board? And `RANKED` loses v7 (S10)?
   The one number nobody has is a real player's log — two or three of your friends' runs read off /admin would calibrate the bots.
3. **THE DAY LOOK (S2):** the proposed order — the EDGE first (a bold painted kerb in the stage's pair), then the deck's tint + sheen,
   then the day effects' colours. A mock before the build?
4. **YOUR EAR:** the console's `victory` sting + vibration on every SOLO end screen over the game's own music (N15) — wanted? · the day
   music's level (measured only) · GEAR UP's level.
5. **THREE PHONE CHECKS only a real iPhone can do:** lock the phone 20 – 30 s in a match and unlock — is the car still alive where it was
   (S17)? · close Safari in a match while a friend plays on — how long is their wait (S3 measured 70 s on the emulators)? · a first run by
   somebody who has never seen the game, screen-recorded (S20).
6. **A SEAT IS A PLAY (M2):** the proposed floor is "2 corners + 4 input changes" — a real first-timer who goes off before the second
   corner then counts as no play (no XP for that run, as an empty JAYWALK run). OK?

## THE SHOTS — `Downloads\NEON\sideways-review\` (never the repo)
- `sheets\` — the REAL-SIZE contact sheets named above (79; a frame = its phone's own CSS width): `title-night / -day` ·
  `first-night-375 / -390` · `first-day-390` · `first-day-375-430` · `stages-<look>-<375|390|430>-1…3` (every stage, 18 sheets) ·
  `gear-<look>-<size>` · `gear-late-<look>` · `crop-gearup-over-tally` · `traffic-kinds-<look>` · `traffic-dense` · `perfect-flash` ·
  `streak-<look>-375 / -390` · `big-score-375` · `crash-offroad-<look>-<size>` · `crash-car-night-375` · `crash-car-day-390` ·
  `end-vs-freefall-small-night` · `end-vs-freefall-390-night` · `end-vs-freefall-day` · `end-match-sizes` · `end-edge-cases` ·
  `end-test-page` · `cards-night-1` · `cards-night` · `cards-day` · `board-tab` · `e2e-solo` (the shelf, the card + tile, a run, the
  counted end) · `e2e-match` · `e2e-match-8` · `match-<look>-<size>` · `match-ace-…` (the edge markers) · `match-watch-…` ·
  `match-spectate` · `first-timer-probes` · `probe-solo-start-hold` · `probe-solo-refresh-host` · `start-first-frames` · `count-flash` ·
  `lost-context`.
- `shots\` — this pass's own 510 (`title` · `first` · `stages` · `gear` · `traffic` · `moments` · `crash` · `end` · `match` · `card` ·
  `big` · `contrast` · `lost` · `probes` · `board`) · `lab\` (the lab suite's own) · `e2e\` · `e2e-match\` · `e2e-rematch\` · `botroom\` ·
  `endboard\` · `probes\` (the emulator probes) · `logs\` (every suite's log, the sims, the probes, `contrast.json`, `fps.json`).
- `probes-scoring\` — every probe script of this pass + both reviewers', for THE FIX PASS: `review.mjs` (the shots + the measures:
  `--only=contrast,fps,hitches,memory,lost,probes,watch,countflash,startflash,card,…`) · `probe-match.mjs` (the six emulator probes) ·
  `difficulty.mjs` · `ace-shard.mjs` · `ace-escape.mjs` · `sheet.mjs` · `audit-rules\` (reviewer 1: `hold-launch` · `hold-analyze` ·
  `p1-cut` · `p2a-rules` · `p2b-easier` · `p3-copy` · `p4-match` · `p5-thumb` · `p6-clock` · `p6b-endburst-match` · `p8-heldwin` ·
  `p9-phonejudge` · `p10-played` · `p11-length`) · `audit-view\` (reviewer 2: `hero-ring` · `neon-first` · `replay-cost`).

Every server this pass started (the emulators, `serve.mjs --emu` on :5173) was stopped at its end. A copy of this report:
`Downloads\NEON\sideways-review\REPORT.md`.
