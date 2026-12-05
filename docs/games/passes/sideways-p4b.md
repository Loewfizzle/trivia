# SIDEWAYS — P4B: THE MATCH + THE CONTROLLER (+ THE HUD IN THE 3D VIEW, THE STRAIGHTEN OFF, GEAR UP LOUDER) (Dec 4 2026 — on the Beelink)

**RE-PUBLISH: NO** — `database.rules.json` is unchanged: P4A's `sw` block already takes a match (the GO window of the count's last 2 s, THE
STAMP, the leaf writes gated on the player's own `go`, `k` for Call the Winner). **SIDEWAYS STAYS HIDDEN** (a `preview` row — the owner's
live test); **THE SWITCH is OFF** — nothing counts (WOULD COUNT lines only).

The owner's notes: `docs/games/plan.md` "SIDEWAYS — after P4A (Dec 4)". The game's page: `docs/sideways.md` ("THE STRAIGHTEN — REMOVED" ·
"THE HUD IN THE 3D VIEW" · "THE MATCH" · "GEAR UP LOUDER" · "THE CONTROLLER").

## THE GROUPS
| group | what |
| --- | --- |
| Step 0 | the owner's notes in plan.md; `lab-export.mjs` (226 marks, no open FIX); the inbox: no entry for SIDEWAYS (read at the start, after each group, before the final tests) |
| 0 — THE HUD IN THE 3D VIEW | `sideways/hudgl.js` (CORNERS, PERFECT + tally, the new GEAR UP flash, the guide, the match's tags / markers / clock) painted from the page's sources through FREEFALL's painter — moved verbatim into `kit/hudpaint.js`; zero page writes from GO to OUT; no allocation in a frame; `?hud=dom` = P4A's HUD |
| 1 — THE STRAIGHTEN OFF + GEAR UP LOUDER | rule set v5 (`RULE_SETS.v4` judges an old run by its own table; nothing retuned) · GEAR UP over the engine + the dip + THE BIG BANG + `?gearvol=` |
| 2 — THE MATCH | `match.js` · `director.js` · `proof.js#judgeMatch` · `api/_lib/sideways.js#sidewaysMatch` (+ THE SORE LOSER, THE COPYCAT wired) · `ghosts.js` · the ghosts in `view.js` · the stage's match mode · `screen.js`'s match path · the end body · `matchsim.js` + `botmatch.js` (the bot room) |
| 3 — THE CONTROLLER | `kit/gamepad.js`'s HOLD channel (general) · the stage's wiring · THE CONTROLLER MARK |
| 4 — TESTS + DOCS | below |

## THE CALLS MADE (obvious / established pattern — named; the owner may overrule)
- **A node naming no rule set = this deploy's (v5)** — P4A's own rule kept; a node naming `v4` is judged with the straighten on (its own table).
- **GEAR UP's default level** = the upshift at −13.0 dB through the phone-speaker model (+18.7 dB over the engine at full speed), THE BIG BANG
  at −13.2, the engine dipped −9.9 dB for 0.6 s, the music to 0.34 for 0.6 s — `?gearvol=` moves the whole moment by ear.
- **The match's numbers are FREEFALL F4B's**: a 3 s count, the GO written 1.8 s before its end, tick 0 = THE FIRST GO + 2 s, a silent phone
  out after 18 s (+ 75 s offline), the cap's grace 9 s, an unproven match ends after 90 s, the OUT card 2.3 s → Call the Winner → WATCH.
- **A ghost's look:** 35 % see-through, 15 % with no tag within 6 m (about a car length) of the car on screen; 8 paints by SEAT (the
  participants in uid order — the same on every phone): cyan · yellow · lime · orange · red · cream · blue · mint (never the violet, never my
  pink). A ghost's car carries its own lamps' colour but no beams, flames, trails or glow.
- **A ghost's prediction** = their last input HELD past their last event (the true input until their next change); a step that would leave
  the road before their own `e` is not taken (it stands 0.7 s, then fades); their crash shows 1.4 s at the spot, then gone.
- **WATCH plays 1.5 s behind** the world, from the newest snapshot of their confirmed car (12 kept, one every 30 ticks); the watched car wears
  its paint; the HUD's number = the watched car's corners.
- **THE CAP = no crash**: the car stands where 4:00 found it; THE BELL = OVERCLOCK's starting bell (CC0 / Sonniss — no credit asked), reused.
- **PLAYED in a match = cleared a corner** (`SW_PLAYED_CORNERS` 1 — FREEFALL's floor 1).
- **A refresh mid-match** ends that run where its node stands (the judge's own replay), then the phone WATCHES (FREEFALL replayed the moves;
  SIDEWAYS's run is clocked — a page reborn mid-corner can not take the car back honestly).
- **The edge markers** stand under the score's block (ahead) and above the foot (behind), three at most each way; the gap = corners to the car
  on screen.
- **`?hud=dom`** keeps P4A's HTML HUD for the solo run only (the match's tags / markers / clock exist only in the 3D view).
- **The pad's A** = TAP TO DRIVE · DRIVE AGAIN · skip the crash · WATCH's next car; B = the kit's own; the pad's quiet line never mid-run.
- **freefall's budget line 610 → 620 KB** (the painter moved out into the kit: its bytes the same + one module's import).

## THE FRESH-EYES REVIEW — the rules / proof / server side + the ghosts (a subagent that did not build the pass; read-only; its own probes)
**Verified sound (its own probes):** 3,000 hostile match nodes (1 – 3 mutations each: bad / swapped / zero-padded characters, holes, extra
keys, swapped / shifted / NaN / ∞ times, holds, chunks past the cap, rule sets `__proto__` · `toString` · `V5` · 5, bad GOs) — **0 throws**,
every one of the 107 accepted equal to its own strict decoder + an engine replay (corners, hash, the kept events, cut runs too) · **the host's
row == the server's row** in 12 rooms × 8 bots (96 rows, 10 to the cap), the rankings identical · THE SORE LOSER: 8 sabotage kinds — he still
PLAYED every time, `prefixCorners` = his honest corners · honest bots never copies (24 rooms, 1,308 pairs, the longest row 17) · corners never
go down (3,000 random thumbs, v4 + v5) · the ghosts under bad lines (6 rooms × 7 rivals, 0 – 40 tick jitter + 2 – 20 s drops): ≈ 50k samples,
worst 1 corner off, **never OUT before their own `e`**, WATCH exact on 5,803 ticks · the GO window, the cap's tick, the grace, by reading.

| # | severity | the find | what was done |
| --- | --- | --- | --- |
| 1 | **HIGH** | A player who GOes FIRST and writes `rs: 'v4'` made the match's rule set v4 (`matchRules` took any known set) — every honest phone's `v5` node was refused `rules`, the attacker won alone; and the host (who fixed `rs` at the count's end) disagreed with the server | **FIXED:** a match's set comes from an ALLOW-LIST (`proof.js#MATCH_RULES` = v5 — P4A had no match); `finalPatch`'s re-score follows `rs` too. `tests/sideways-match-review.test.mjs` (1) |
| 2 | **HIGH** | THE COPYCAT matched the same side at the same tick ±2 only: a copier who DELAYS every input by 3+ ticks drives the same line (a 50 ms late thumb) and matched nothing (its row 0 in 8 of 8 rooms) | **FIXED:** `copyScore` tries every CONSTANT OFFSET ±30 ticks (±1 tick each) and keeps the best; `laterOf` compares at that offset. A copy 1 … 12 ticks late: caught; honest bots' longest row stays far under 40 (test (2)) |
| 3 | medium | every ghost stepped on MY one shared 2 km course ring: a rival caught up after a ≈ 60 s gap (a phone back from the background, a long signal drop) pushed the ring's head on — the next rivals stepped on overwritten samples: wrong corners, a false OUT, frozen for the match (12 of 17 wrong after 70 s) — scoring untouched | **FIXED:** EVERY GHOST ITS OWN ROAD (`ghosts.js#createGhost` — a ring of its own, made once at the match's start, ≈ 140 KB). Test (3): 0 wrong after a 70 s gap |
| 4 | low | Call the Winner took a REFUSED row (a copy, another set, THE THUMB) as "still on the road" — it could be called and raised the bonus (FREEFALL's twin has it) | **FIXED** for SIDEWAYS (`match.js#scoreCalls`); FREEFALL's twin → named in OPEN FOR BEN |

## THE MATCH END TO END (`tests/integration/e2e-sideways-match.mjs` — written + run by a second subagent that did not build the match; 3 phones + a late joiner + 8 phones, headless Chromium with the GPU, on the emulators)
**What it found in the game (all fixed here):** (1) **a late joiner's screen broke** (SOMETHING BROKE) — the screen adopted the match at its
mount, before the stage's view existed (`view.paint` on null); a refresh mid-match takes the same path → `stage.js#adoptMatch` (and a first
WATCH) now WAIT for the warm-up's end · (2) **a slow warm-up wiped an adopted run** — the warm-up's own tail (`begin` + `ready`) ran after an
early adopt: with 8 pages every phone's ready landed ≈ 0.3 s after the adopt and no guest's run ever moved (no chunks, no podium) → the tail
now hands over to the held adopt · (3) the test ghost (`&swbot=`) started a SOLO run in a match (its own GO + seed) → never in a match. The
first run of the fixed code: part A 68 / 68 (the match · the lock + signal drop · the late joiner).

## THE NUMBERS (the Beelink — Chromium with the GPU, 390 × 844 @3)
- **THE HUD IN THE 3D VIEW:** **0 page writes from GO to OUT** in a whole match with 7 ghosts (a MutationObserver over the whole page —
  `sideways-match.mjs` DOM) · the lab's own code **1.7 / 2.3 KB of objects a second** with the sound on (night / day; the line 4) · a whole
  75 s run at 4× CPU through 3 GEAR UPs: **0 of 4,512 / 4,511 frames over 20 ms**, no stutter of ours · the hardest road 60.0 fps · the
  GPU's own time a frame 1.31 ms (day) / 1.71 (night).
- **WITH 7 GHOSTS** (the bot room, my ace driving): our code **2.67 / 2.66 KB of objects a second** (night / day — the test page's pump +
  sims; the frame functions ≈ 0) · **uploads 3.8 / 3.2 KB a frame** (the most 89 KB — a new bridge's copy, once a stage; 1 frame over 64 KB
  in 20 s) · ghosts drawn in ONE instanced call; the 8-player cartridge match held 60 fps on the measured phone (p95 16.8 ms).
- **THE GHOSTS:** at most ONE corner off the rival's own run — 1,246 samples (3 phones), 7,455 (8 phones), 965 (the bot room); never shown
  OUT before their own end (the signal-drop case included); WATCH exact (the unit test: 600+ ticks, tick for tick).
- **THE NETWORK — an 8-player match on the emulators** (the WebSocket frames' payload a phone, CDP): **≈ 129 KB down a phone** over 84.6 s
  GO → podium (≈ 92 KB a minute); up: the host 35.6 KB, a guest 3.5 – 23 KB. A full 4:00 match ≈ 370 KB a phone ≈ **2.9 MB for 8 phones**
  → against Spark's 10 GB a month of download ≈ **3,400 full-length 8-player matches a month** (a real one ends sooner). Nothing trimmed:
  the 250 ms flushes keep a ghost at most a flush + the line old.
- **THE SIM on v5** (no straighten — nothing retuned): a first-timer p50 45 s · decent 97 s · great 201 s · the novice 15 s; THE ACE never
  out (100 / 100), PERFECT 87 % of its corners.
- **GEAR UP** (measured, not heard): the upshift −10.8 dB · **−13.0 through the phone-speaker model** (the engine at full speed −31.7: +18.7 dB),
  THE BIG BANG −13.2 phone, the engine dipped −9.9 dB for 0.6 s.

## THE FINAL RUN (the Beelink, this pass's own emulators + `serve.mjs --emu` on :5173; nothing else busy for the speed tables)
| suite | result |
| --- | --- |
| `node --test tests/*.test.mjs` | **3,374 / 3,374** (+ `sideways-match` 11 · `sideways-match-review` 4 · `sideways-pad` 4; every SIDEWAYS pin moved to v5 / the GL HUD) |
| `sideways-cross.mjs` (Node = Chromium = WebKit, the v5 rule set) | **16 / 16** |
| `sideways-lab.mjs` (whole, in two halves — it outruns one 40-min cap) | first half 401 OK + 6 FAIL — every one a check still reading P4A's HTML HUD / the straighten / the lab's mid-run look (updated to the GL HUD's own record — `hudRec` · `hudMoments`; the lab's look turns at once again) → those sections re-run **56 / 56** · second half 268 OK + 6 FAIL — the same kind (the tally, the flash, the sound count with THE BELL, the SOUND line) + the night run's pop-ups racing the first tap's unlock (P4A named it once in three; here twice in two → the late window 220 → 400 ms) → re-run: FX green, **SOUND 55 / 55**; SPEED · STUTTERS · GPU · ALLOC · WEBKIT green as run |
| `sideways-match.mjs` (NEW — the bot room) | **31 / 31** (ROOM · DOM · ALLOC · UPLOADS · SHOTS) · `--only=cap` **5 / 5** (the clock in the last 30 s, TIME'S UP at 4:00 — its first two runs read the card a beat before the room set it: a test wait, fixed) |
| `e2e-sideways.mjs` (the solo cartridge on v5) | **25 / 25** |
| `e2e-sideways-match.mjs` (NEW — written by a subagent; 3 phones + a late joiner + 8 phones) | **88 / 88**, 6.1 min (its first run 85 / 90 found the two product bugs above; part A then 68 / 68) |
| `e2e-smoke.mjs` (THE PAGES LOAD, Chromium + WebKit) | **35 / 35** |
| `e2e-freefall.mjs` FAST (the painter moved out of FREEFALL's hudgl.js) | **64 / 64** |
| `rules.test.mjs` (no rules change) | **122 / 122** |
| `server.test.mjs` (+ the SIDEWAYS match case: judged from the nodes, WOULD COUNT, nothing written, the dropped leader, a live run held) | **86 / 86** (its fixture first stopped its bots at 2:00 — the judge plays to 4:00: fixed) |

- **The look shots** (`Downloads\NEON\sideways-p4b\`): `lab\` (the lab's sections), `match\` (the bot room: the run with its ghosts 390 /
  402 / 430 / 1440 × 900 night + day, the OUT card, WATCH, the results, the cap's clock), `match-e2e\` (the cartridge match). Nothing in the repo.
- **The inbox** (`Downloads\NEON\ADDONS.md`) read at the start, after each group's commit and before these tests: no entry for SIDEWAYS.
  Appended at the close: OPEN FOR BEN + a note for FREEFALL's next pass (the review's twin finds).
- **The servers this pass started are stopped** (the emulators' npm / firebase / java + `serve.mjs --emu`, each by its own PID).

## OPEN FOR BEN
1. **Nothing to re-publish** — the rules file did not change. SIDEWAYS is still hidden; the counting switch is OFF.
2. **THE iPHONE HITCH HUNT, round 2:** https://www.neonspeakeasy.com/sideways-play?fps=2 (the HUD in the 3D view — the new default) against
   https://www.neonspeakeasy.com/sideways-play?fps=2&hud=dom (P4A's HTML HUD) — a run each, a screenshot of the line at OUT.
3. **GEAR UP by ear** (nothing was heard here — every level is measured): https://www.neonspeakeasy.com/sideways-lab?gearvol=0 (the default)
   · `?gearvol=3` · `?gearvol=6` (the lab's panel also has −6 · −3). Say the number that feels right and it becomes the default.
4. **THE STRAIGHTEN is gone** — the car keeps its heading when you let go. The lab's `?assist=20` brings P4A's back for a side-by-side.
5. **A TEST MATCH with friends on the live site** (your phone hosts — SIDEWAYS is only yours to start while it is hidden; your guests play):
   open neonspeakeasy.com → PLAY → SIDEWAYS (marked TEST) → CREATE ROOM → INVITE (send your friends the room's word) → they tap JOIN and
   type it → when everyone is in: PICK A GAME → SIDEWAYS → START → 3 · 2 · 1 → hold the side you turn to (left half = left, right half =
   right; a controller works too: the triggers / bumpers / D-pad / stick) → when you're out: the OUT card → pick who wins (Call the Winner)
   → you WATCH the leader (tap for the next car) → the podium (YOUR TABLE) → REMATCH for another. Nothing counts yet (WOULD COUNT lines).
   The test page's bot room to try it alone first: https://www.neonspeakeasy.com/sideways-play?mode=match&rivals=7
6. **The calls I made** (overrule any — the whole list: "THE CALLS MADE" above): the ghosts 35 % / 15 % near your car, their 8 paints by seat;
   the match's numbers are FREEFALL's (3 s count, 18 s silence = out, 9 s cap grace); a refresh mid-match ends that run where its proof
   stands, then you watch; THE CAP's TIME'S UP has no crash (the car stands); THE BELL = OVERCLOCK's starting bell; a tie = the earlier tick
   to that corner count (perfects shown, never ranked — P4A ranked them second).
7. **FREEFALL (not this pass):** the review's finds 1 + 4 have FREEFALL twins — its `matchRules` takes any known rule set from the first GO's
   player, and its `scoreCalls` treats a refused row as still in. In the inbox for FREEFALL's next pass.
NEXT: the go-live (the tile, THE BOARD's tab, THE SWITCH ON) when you say so.
