# JAYWALK TAP — quick taps count · the mash trimmed · the tap frame · the tap meter (Nov 30, 2026)

The owner's decision: `docs/games/plan.md` "JAYWALK — TAP". The engine, the course rules v1 + v2, the proof format and the server's judge are untouched: only WHICH taps the view
hands over, and WHEN work happens, changed.

**RE-PUBLISH: nothing** (no rules, no `/api`, no database change).

## GROUP 1 — QUICK TAPS COUNT, THE MASH TRIMMED (docs/jaywalk.md "THE CONTROLS" — THE TAP QUEUE)
`controls.js#createTapQueue` (PURE, made once, nothing made per tap), the game's and the lab's alike. The expiry is counted in the run's own TICKS (12 = 200 ms), never the frame's
clock: a phone that stalls and catches up loses no tap to it.

**What was eaten, before → now** (the view's own loop at 60 frames a second, a run that lives, taps at a steady rhythm; "logged" = sent to the server and never played):

| taps | before: hops · eaten (logged) | now: hops · eaten (logged) |
| --- | --- | --- |
| 3, 60–140 ms apart | 3 · 0 | 3 · 0 |
| **3, 50 ms apart** | **2 · 1 (1)** | **3 · 0** |
| **3, 30 / 40 ms apart** | **2 · 1 (1)** | **3 · 0** |
| 4, 75 ms apart | 3 · 1 (1) | 4 · 0 |
| 6, 100 ms apart | 5 · 1 (1) | 6 · 0 |
| 6, 60 ms apart | 4 · 2 (2) | 5 · 1 (0) |
| 6, 30 ms apart | 3 · 3 (3) | 4 · 2 (0) |
| 12, 50 ms apart | 6 · 6 (6) | 7 · 5 (0) |

(A tap rate above the hop speed — 7.5 a second — must drop some: HOP_TICKS is frozen. Three taps 90 ms apart were whole before too; the old loop lost the third from ≈ 55 ms down,
and the sixth at 100 ms.)
**The last hop after a mash** starts at most two landings (≈ 247 ms measured) after the last lift; the old loop's worst was one (≈ 113 ms). That is the second waiting hop the
owner chose; the 200 ms expiry itself is never reached in a plain mash (a tap waits one hop, 133 ms, at most) — it ends a tap held up by the recorder's own limits.

## GROUP 2 — THE TAP FRAME
The rig: `tests/integration/jaywalk-tapframe.mjs` (new): a bot decides, a finger taps (Chromium: CDP touches), and a TRACE files the main thread's own work frame by frame (the rAF's
work + style + layout + paint + the input before it). The Beelink, headless Chromium 4× CPU, 390 × 844 @3, tier 1, 24 s a row — NOT an iPhone.

| avg / worst ms, main thread | night before | night after | noon before | noon after |
| --- | --- | --- | --- | --- |
| **the tap frame** (the lift's) | 11.1 / 23.8 | **10.2 / 21.8** | 11.6 / 25.3 | **11.1 / 21.4** |
| **the landing frame** (a new best lane) | 13.5 / 16.8 | **10.6 / 16.3** | 13.6 / 21.2 | **11.6 / 16.4** |
| — its JS | 9.6 | 6.8 | 9.9 | 7.6 |
| — its layout · paint | 0.39 · 2.5 | 0.06 · 1.6 | 0.42 · 2.2 | 0.04 · 1.4 |
| — its style | 0.9 | 2.2 (\*) | 1.0 | 2.4 (\*) |
| a plain frame | 7.2 / 15.1 | 7.2 / 13.8 | 7.4 / 16.9 | 8.1 / 19.1 |
| lift → the kid moving (from the handler) | 16.7 / 35.7 | 17.2 / 32.6 | 18.7 / 35.7 | 15.8 / 37.5 |
| clicks built out of the taps | 52 of 51 | start / end taps only | 59 of 53 | start / end taps only |

(\*) in the lab the old landing forced its style + layout inside the JS; what is left is the count's class change + the pop's start (≈ 0.4 ms at 1×).
WebKit (Playwright's, software GL ≈ 20 fps, whole-ms clock): the landing's JS 2.1 → 1.1–1.3 ms (worst 5 → 3), the tap frame 1.1–1.3 ms both, lift → moving 17.9 → 17.4 ms night,
12.5 → 10.8 ms noon; the same number of frames drawn (480 → 488 · 562 → 564).
**Lift → movement is one frame, before and after**: the hop starts on the next tick, the first frame after it draws him moving. Two frames = no tick fell between (60 ticks a
second, frozen). There was no hidden wait to take out — the snappiness the owner missed was the eaten taps.

The fixes (the game and the lab):
1. **The next lane's number is baked ahead** (`numerals.js#createCount`): two faces on one spot, each its own layer; the hidden one holds the next number, laid out + painted in a quiet
   frame (4 frames after the last tap / landing); a landing swaps which one shows. A digit that does not change is not touched. From 99 to 100 and 999 to 1,000 (the size steps down) it
   is set as it always was.
2. **No forced layout in a landing's frame** (the record's flash in the game; the pop in the lab) and no text set again to the same words (the lab's ENDLESS line).
3. **A hop's sounds are armed ahead** (`sfx.js#armNext`): hop, landing on a log, area, hit, splash, new best — the node is made one a quiet frame; the tap starts it.
4. **A live touch is taken whole** (HIGH RISE's fix): no click, no synthetic mouse events; `cursor: auto` on touch screens; never on a start / end screen, while watching, with a field in
   focus. `data-play`: the console's tap watch reads nothing in the play area.
5. **The proof's chunk goes in a quiet frame**: a solo run / the daily ≥ 3 frames after a landing (6 at most), a match 2 (≈ 33 ms): the write format, the cap and the run's end unchanged.

**A wrong turn, caught by the rig:** the count's box was first held open by an empty glyph — it carried the count's whole 52 px glow, and WebKit drew a fifth fewer frames at night
(lift → moving 17 → 35 ms). The box has its height now (`.jw-two`); a test refuses the glyph.

**The look, pixel by pixel** (`tests/integration/jaywalk-countpix.mjs`, new): the old count against the new, 16 numbers, day + night, plain + gold, @3 — **108 / 108** in Chromium + WebKit.

## GROUP 3 — THE TAP METER (`?hud=1`)
Under the 10 S TEST's results, two rows: `TAP avg N ms` / `worst N · EATEN N` (10.5 px, the meter's own style). Lift (the event's own time) → the end of the first drawn frame with the
kid moving, for each tap on a STANDING kid (a tap in mid-hop waits for the landing by the frozen rules: it would only measure the hop); EATEN = every tap dropped past the cap or
expired. Since the page opened — from a 10 S TEST's start, that test's own, kept until the next one. `&tap=old` (lab only) = the sounds made at the tap + Safari's click left on.

## SIZE
JAYWALK's own graph 529 → 530 KB of its 530 line (50 modules; the game line 610 KB): the new code ≈ + 7 KB, long notes moved verbatim to `docs/games/jaywalk-notes.md` "TAP" ≈ − 6 KB.

## CALLS I MADE (yours to overrule)
1. The expiry runs on the run's ticks, not the wall clock (a stall never eats a tap).
2. The meter counts only taps on a standing kid in avg / worst.
3. A match's proof chunk leaves ≈ 33 ms later, a solo run's ≈ 50–100 ms (HIGH RISE's precedent).
4. LEFT OPEN in the inbox, three older "TO JAYWALK — NEXT PASS" entries: `END_GRACE_MS` 4 → 9 s is read by the SERVER (`api/report.js`, through `director.js#liveOf`), and this pass
   changes nothing the server judges by; `daily-jaywalk.test.mjs`'s random course + the old `jaywalk-daily.html` page need `/api` runs, which this pass rules out.

## OPEN FOR BEN
1. **YOUR iPHONE:** https://neonspeakeasy.com/jaywalk-lab.html?cv=2&tod=night&hud=1 — tap quickly, then one 10 S TEST; a screenshot of the meter. Then the same with `&tap=old`. NOT
   PROVEN on a real iPhone: fixes 3 + 4 (a box can not make an iPhone's touch path).
2. After a long mash the kid may take one more hop than before (the second waiting hop): say if that feels like an overshoot — the cap is one number (`TAPS_WAIT`).

## TESTS — the final run
Local, the Beelink, this pass's own emulators + `DAILY_TEST=1 serve.mjs --emu`, on the final code: unit 3,068 / 3,068 (the replay + frozen-course tests in it; new: `tests/jaywalk-tap.test.mjs` 10 + the armed sounds in `audio-fixes`) · `e2e-jaywalk` 123 / 123 (today, v2) + `e2e-jaywalk-match` 124 / 124 (side by side) · smoke 27 / 27 · `jaywalk-tapframe` Chromium 4× + WebKit, night + noon · `jaywalk-countpix` 108 / 108 · `jaywalk-tapmeter` 6 / 6. Not run: rules + `/api` (no rules or server file touched).
