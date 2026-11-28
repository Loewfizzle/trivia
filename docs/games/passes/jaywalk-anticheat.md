# JAYWALK — THE ANTI-CHEAT PASS: THE HOLD · THE COPYCAT · END-BURST + HOLD CAP · "MIA LEFT" · THE DOCKS HITCH (Nov 28 2026 · the Beelink · Opus 5.5)

The owner's decisions: `docs/games/plan.md` "JAYWALK — ANTI-CHEAT … (Nov 28)". As built: `docs/jaywalk.md` "THE ANTI-CHEAT", "\"MIA LEFT\"",
"THE DOCKS HITCH". **RE-PUBLISH (rules): NOTHING** — `database.rules.json` untouched (the HELD LIST `ffheld/` is server-only; the emulators'
`testJwAntiCheat` flip is read by the server alone). Course rules (v1 + v2), hits, the replay and the look unchanged; three.js untouched.
Logs + shots: `Downloads\NEON\jaywalk-anticheat\`.
THE ADD-ON INBOX: the FIX PASS C entry (JAYWALK's half) built + marked; HIGH RISE's half stays OPEN; nothing new arrived during the pass.
THE CARD LAB: 226 marks, no open FIX.

| group | commit | what |
| --- | --- | --- |
| Step 0 | 60c3780c | the owner's Nov 28 decisions in docs/games/plan.md (+ the lab export) |
| 1–3 — THE HOLD · THE COPYCAT · END-BURST · S5 | 682da3cf | `hold.js` · `copycat.js` · the judge + the report + the daily + /admin · `replay.js#END_BURST_MS` |
| 4 — "MIA LEFT" | a635d3ba | the LEFT moment, banner + list row |
| 5 — THE DOCKS HITCH | 52c658e7 | the sky staged, the first gate sign + the banner warmed, no forced layout · `jaywalk-lab.mjs --docks` |
| the close | (the tagged commit) | the emulators' flip for the script-bot suites, the server's HELD-LIST case, a leaver keeps their name, LAST ONE STANDING replaces HEAD TO HEAD, this log |

## GROUP 1 — THE HOLD (what "too perfect" means for JAYWALK)
FREEFALL's measure (no-bounce runs) has no JAYWALK twin, so the measure is JAYWALK's own: the server REPLAYS the judged log and, for every hop
that had to WAIT (a hop at the first tick the kid could move would have died), finds the tick THE GAP OPENED (the first tick of the safe window
it went in — that hop lives through its 8 ticks + 6 idle ticks after) and how many ticks after it the hop went. Humans react / anticipate /
hesitate — the delays spread over many values; a course-reading script goes on ONE value (0, or a fixed offset). **THE LINE: 20+ waits and
65 % of them on one delay** (`hold.js#HOLD`), read from 40 lanes.

**The sims** (`node scripts/jaywalk-hold-sim.mjs 80` — `scripts/jaywalk-humans.mjs`: five human-like skills (casual · good · great · elite ·
a "robotic" one sharper than any player seen — reaction delay + jitter, anticipation, hesitation, a flinch), five scripts (the first safe tick
at look 10 / 22 / 40, + 3 ticks, + 6 ticks); v2 + v1 courses; solo · match · daily):
- **1,500 human-like runs — 0 held.** 965 long enough to judge (59–633 lanes); the highest share on one delay **46 %** (the line 65 %).
- **The scripts: every run with 20+ waits held — 597 / 597**; the lowest share **85 %**. The 153 shorter script runs (< 20 waits) went
  **139 lanes at most** — no board-worthy run escapes.
- Every 20+-wait run is judged in ≈ 10 ms of replay; the unit test (`tests/jaywalk-anticheat.test.mjs`) plays 90 human + 54 script runs a time.

**A held run:** XP + the streak paid (a played row); no best, splits, AVERAGE, cards, wins-board win or `sv`; `rejected` names it `'held'`
→ `ffheld/` (FREEFALL's HELD LIST — the go-live built it; now both games: a row's `bd` names its board) → /admin "Held runs" (a JAYWALK row:
its lanes + its waits + WHY) → RELEASE writes `jaywalk-solo` (YOUR BEST + this week's, THE AVERAGE + a counted play for a solo run, the cards)
exactly once. **Solo, match and the daily** all go through it; the daily's rule: a held try is the day's only when EVERY try is held (an
honest try always wins the day); a held day = a NON-COUNTING finish (XP + streak paid; out of the histogram, the top, the points, DAILY BEST).

## GROUP 2 — THE COPYCAT
The hops from the server's replay ([tick, lane, x, way]); ALIKE = the same lane + way, the tick within 2, x within 200. **THE LINE: 30 in a row
alike, or 80 % of the shorter run's 80+ hops** → the node LATER on the median shared hop (FREEFALL's per-landing `laterOf`) is refused `'copy'`,
still PLAYED. **The sims:** 1,350 honest pairs on ONE course (near-twins of each skill too): **at most 13 alike in a row, 69 % shared — 0
flagged**. Copies (the room's leader, each hop moved 0 / ±1 / ±2 ticks where the copy still lives): **every copy that lived 30+ hops flagged**;
the 8 that weren't died within 13–29 hops (never a threat). Unit: a copy 400 ms behind refused, the leader + an honest rival untouched; the
leader's late burst never makes HIM the copy.

## GROUP 3 — END-BURST + HOLD_MAX
- **S4** — JAYWALK's clock had no end-burst rule: now `replay.js#END_BURST_MS` (20 s, a MATCH only): a run ending inside a dropped-signal burst
  after > 20 s of silence is cut at the first hop PLAYED during the silence (the pre-lock tail kept — FIX C's SHOULD 4). Unit: 14 s → whole,
  40 s → cut at tick 1400 (the 10 on-clock hops + the tail kept); a solo / the daily keep the old rule.
- **S5** — JAYWALK has NO holds (a run never pauses; the log is u · l · r · d; the daily has no pause move) — nothing to cap; a test says so.

## GROUP 4 — "MIA LEFT"
`moments.js`: a leaver's end (`w: 'left'`) = its own `left` event → the OUT banner's LEFT form ("BOB LEFT · 12 LANES · 1 LEFT"; close together
"MIA + LIAM LEFT"; a mix = OUT), the same style + sound + colour, no gravestone; HEAD TO HEAD + LAST ONE STANDING react as for an out; the list
row = LEFT (a hollow ring in their colour). **Found in the shot:** a leaver is gone from `players/` — the phones named him "GHOST"; the view now
keeps the name + colour last seen. **And:** LAST ONE STANDING now takes HEAD TO HEAD's place (both big cards overlapped when the outs came
within 5 s — any out, not only a leave). Shot (390): `Downloads\NEON\jaywalk-anticheat\match2\anticheat-bob-left.png`.

## GROUP 5 — THE DOCKS HITCH
**Found:** the frame at the gate is PAGE work, not GL — near the worst frame only the usual per-frame instance buffers, no link, no texture.
At lane 49–50 the arrival banner's first entrance (a forced layout + its animated layer built), the sky's new picture painted in the same frame
as its cross-fade, and at ~40 the gate sign's first 2D draw. **Fixed (no look change):** the next sky picture is staged on the band's hidden
layer as soon as it has decoded (the fade only moves opacity) · THE DOCKS' gate sign is drawn at the start line · the banner's REAL entrance is
warmed (unseen, again once the fonts land) and a gate no longer forces a layout.
**`jaywalk-lab.mjs --docks` (fresh browsers, the bot from lane 0, the worst frame between lanes 40 and 60):**
| engine | before | after |
| --- | --- | --- |
| Chromium 4× CPU (night · noon, 3 runs each) | 17 · 33 · 33 · 50 · 50 · 33 ms — every worst at lanes 49–50; 20–40: 33 ms | **17 ms every run**, no frame > 25 ms at 46–52; 20–40: 17 ms |
| WebKit (software GL here — median 52–61 ms) | 66–87 ms (≈ 1.3–1.5× its median) | 67–86 ms — the same: its own frame time dominates, the fix can't show |
Shots (both looks — the banner + the docks sky as before): `Downloads\NEON\jaywalk-anticheat\docks\look\`.

## THE CALLS I MADE (named — yours to overrule)
1. **THE HOLD's measure** — the delay after the gap opens (one-delay share), not FREEFALL's streak measure; the line 20 waits / 65 %.
2. **The daily's hold** — a held try never beats an honest one for the day; a held day finishes non-counting (XP + streak paid). RELEASE of a
   daily row = YOUR BEST + the cards; the day's list + DAILY BEST are not rewritten after the fact.
3. **A held run's splits** are not kept, and RELEASE does not restore them (YOUR BEST, the average, the cards only).
4. **The old unit cases + the script-bot E2Es** (their bots read the course — scripts) switch the checks off: `api/_lib/jaywalk.js#setAntiCheat`
   (tests) + the emulators' two-way flip `testJwAntiCheat` (never production). The server suite turns them ON for its own held-list case.
5. **LAST ONE STANDING replaces HEAD TO HEAD** when both come within 5 s (seen in this pass's shot).

## THE FINAL RUN (local — this pass's own emulators + `DAILY_TEST=1 serve.mjs --emu`, restarted after the /api change)
- Unit `node --test tests/*.test.mjs` **2,893 / 2,893** (new: `tests/jaywalk-anticheat.test.mjs`). JAYWALK alone 50 modules / 527 KB of 610 (was 522 — the new comments; nothing raised).
- `/api` `server.test.mjs` **80 / 80** (new: the JAYWALK held run end to end — held → `ffheld/` → /admin RELEASE once).
- `rules.test.mjs` — not run (no rules change).
- Side by side: `e2e-jaywalk` FAST **123 / 123** · `e2e-jaywalk-match` **124 / 124** (8e: "BOB LEFT", no gravestone, his row LEFT). The first
  run of each was red where THE HOLD held their script bots' long runs — the reason for the emulators' flip; one later red was the two suites
  sharing the flip (the match suite cleared it at its end) — the suites no longer clear it.
- smoke **27 / 27** · `jaywalk-lab.mjs --docks` (above).
- Every server this pass started was stopped at its end.

## OPEN FOR BEN
1. **RE-PUBLISH: nothing.**
2. **THE HOLD is calibrated on sims, not real players.** After the deploy, glance at /admin → Held runs: a JAYWALK row from a player you know is
   human = the line is too tight (the fix: raise `HOLD.share` in `js/games/jaywalk/hold.js`).
3. **Your iPhone at THE DOCKS** (the hitch was Safari's page work; the Beelink's WebKit can't show it): `https://neonspeakeasy.com/jaywalk-lab.html?cv=2&tod=night&hud=1`
   — a fresh page, play past lane 50, read the meter's worst frame.
4. HIGH RISE's half of the FIX PASS C entry stays OPEN for HIGH RISE's chat.
