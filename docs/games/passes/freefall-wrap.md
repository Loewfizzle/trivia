# FREEFALL WRAP — the last pass (Nov 30, 2026)

The owner's decisions: `docs/games/plan.md` "FREEFALL — WRAP (Nov 30)". The rules: `docs/freefall.md` "THE CORNER" (THE FIX PASS D) · "THE MATCH" (THE LAST 10 s) · "THE HELD LIST" (THE HELD WINNER). No rules-file change.

## GROUP 1 — THE HUD STUCK IN THE CORNER
- **Reproduced on the old code** (`freefall-play.mjs --wrap`, 390 × 844, solo · a bot match · the daily's mode, both looks): the number at x 0 (its left half off the screen), the top line at y 5 — in every case: a resize while hidden + 0 × 0 · while 0 × 0 · **while the END SCREEN is up**.
- **The likeliest real way (named):** not only a hidden page. On the end screen `.is-final` sets the number's node to `display: none`; the page's FIRST resize event always baked (its size key started empty) — Safari's bar, a share sheet, a keyboard → everything baked at 0; PLAY AGAIN / REMATCH then played with the HUD in the corner, and nothing re-baked it.
- **The fix** (`hudgl.js` · `stage.js`): a bake is OWED and paid in the first frame whose page can be measured (visible, the stage + the number's node > 0, never on the end screen); looked at again (`check`) at a resize / pageshow / visualViewport resize / the way back (one 150 ms settle), at a look shown, at a run's start; baked ONCE only if the size changed or the number sits > 8 px from its source. The match's rail / names / callouts come back with it (before: gone until the next floor). Never a per-frame read; THE ZERO-DOM-CHANGE check stays green.

## GROUP 2 — THE MATCH's LAST 10 s
- The clock: its own 34 px glyphs (hot pink edge at night, the number's dark outline by day), from 0.8 to 1.0 over the ten seconds, + a 0.14 pulse each second. Clear of the number by ≥ 6 px (390, "189" at the pulse's top), the rail ≥ 252, the edge 14. Reduced motion: big, no pulse.
- The tick = JAYWALK's `runway-tick` (0.18 s, Ben's own, CC0) — the STOPWATCH file is a 2 s loop of two ticks a second (176 KB): it does not fit a tick a second. THE BELL = HIGH RISE's crystal bell an octave down (CC0). No new file. On the SFX bus, the limiter, mute respected.
- Never on the podium, never for a second that went by unseen (the page hidden), never solo / the daily.

## GROUP 3 — THE HELD WINNER
- ONE rule in `core/match-report.js#heldWinners` for FREEFALL, JAYWALK and HIGH RISE (the three shared "nobody wins"). The night's points + Call the Winner are moved by the SERVER once the match is counted (`held.js#passNight`); the podium's order is the replay's. Named calls: the held first takes 2nd's night points (2) · its own XP / rank as before · refused runs (a copy, a forged log) never win · honest runs all tied = a draw among them · a full tie stays a draw · of one profile's two seats with equal rank the one that did NOT win is kept.

## THE BUDGET
FREEFALL 606 of 610 KB (43 / 46 modules) — it was 609 with the new code; three long comments moved to docs/freefall.md (proof.js#11, #12 · tuning.js#wrap). Nothing raised.

## THE TESTS
New: `tests/held-winner.test.mjs` (12 — the three games) · `server.test.mjs` "THE HELD WINNER" (a 3-player match each of FREEFALL / HIGH RISE / JAYWALK with a held 1st: the win, the win XP, the wins board, the night, Call the Winner, RELEASE; FREEFALL's held 2nd) · `freefall-play.mjs --wrap` (the corner: 126 checks — solo, a bot match, the daily's mode · 375 / 390 / 430 · both looks; the clock: 58) · `e2e-freefall-match.mjs` (THE DIVER held: CHARLIE wins, BOB's call re-judged on his own screen, the podium's order kept).
The run (Nov 30, the Beelink, the emulators): FREEFALL — play page 199 · `--fixd` 14 · `--golive` 38 · e2e-freefall 64 · match 104 + `--cap` 160 · the daily green · share 255 · JAYWALK 123 + match 124 + the daily green · HIGH RISE 121 + match 72 + daily-b 25 · PRISM FAST 68 · THE DROP 59 · HOLD'EM FAST 25 · OVERCLOCK oc-2 27 + oc-new 80 · endboard 325 · profiles 148 · console-fix 55 · smoke + THE PAGES LOAD 27 · rules 112 · /api 83 + daily-freefall 11 · unit 3,057.
Red first, green on the second run: smoke's WebKit /freefall-play load (one 30 s timeout), e2e-jaywalk-match's "a ghost AWAY" (one of 124). **RED, PRE-EXISTING (the same on 09e7ac01 in a worktree):** e2e-rematch stops at HOLD'EM ("the match on screen" / "back in the room") — prism + overclock before it and JAYWALK alone are green; not FREEFALL's.

## THE SPEED (Beelink, Chromium, 390 × 844 @3×, tier 2, `?fps=2`, two runs each)
| run | before (09e7ac01) | after |
| --- | --- | --- |
| solo, 40 s | 2,400 frames · 0 dropped · worst 18.0 ms · HITCH 0 | 2,400 · 0 · 18.1 ms · HITCH 0 |
| a bot match, 45 s | 2,700 frames · 0 dropped · worst 18.1 ms · HITCH 0 | 2,700 · 0 · 18.0 ms · HITCH 0 |
| a bot match's last 15 s (the big clock on screen) | 788 frames · 0 dropped · worst 18.4 ms | 788 · 0 · 18.8 ms |

IN A FALL NOTHING IN THE PAGE CHANGES: `--fixd` green; the last 10 s: 0 page changes at 375 / 390 / 430, both looks. NOT measured: a real iPhone.

## OPEN FOR BEN
1. **RE-PUBLISH: NO** (no rules change).
2. YOUR EAR: the tick (JAYWALK's runway tick) + THE BELL (HIGH RISE's crystal bell, an octave down) — in a match's last 10 s, or /freefall-play?mode=match&rivals=3.
