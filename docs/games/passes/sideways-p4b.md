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

## THE NUMBERS
(the final runs below)

## THE FINAL RUN
(filled at the close)

## OPEN FOR BEN
(filled at the close)
