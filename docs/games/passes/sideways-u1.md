# SIDEWAYS U1 — SNOW SOONER, FAIR GEMS, SO CLOSE (Dec 27 2026)

The first of ten upgrade passes (`Downloads\grok\sideways\look-pass\SIDEWAYS-ROADMAP.md`). **RE-PUBLISH: NO.** The owner's words: docs/games/plan.md
"SIDEWAYS U1". How each thing works: docs/sideways.md "U1 — SNOW SOONER, FAIR GEMS, SO CLOSE".

## BUILT
1. **ROOM IN THE CODE** — the long comments of js/games/sideways moved to docs/games/sideways-notes.md: 970 → 931 KB (the line, 970 KB, not raised). The code
   without its comments is the same byte for byte; 200 recorded drives give the same hashes.
2. **WEATHER SOONER** — NEON FOG from road corner 16 (stage 3), SNOW 34 (stage 5), THE STORM 64 (stage 8), THE TUNNEL CITY 153 (stage 16); they were 44, 97, 153, 213.
   END OF THE LINE is earned at the new tunnel. The night tunnel's walls lose the grey smudge of the headlights.
3. **FAIR GEMS** — rule set v15: any part of the car on the gem takes it, on that tick. The lemon gem with its dark edge. The same board.
4. **THE SPEED RED** (the inbox) — night 58 → 50 draw calls (line 52), day 45 → 33; the memory line green (+2.7 / +2.8 MB, line 3): THE COVER's reading
   made garbage every frame.
5. **SO CLOSE + STREAK n · YOUR LONGEST** on the solo end card.
6. **WHAT'S NEW** — two lines (the owner, Dec 27 5:22 pm).
7. **THE TWO INBOX NOTES** — both were real, both fixed: two tabs mid-match; the daily's free restart.

## THE SIM (the same recorded drives judged by v14 and by v15, 100 a skill)
| | score, median | gems a run | runs with 8+ gems |
| --- | --- | --- | --- |
| decent | 32 → 34 | 2.71 → 3.96 | 1 → 5 of 100 |
| great | 45.5 → 47 | 4.41 → 6.50 | 12 → 28 of 100 |

Road corners unchanged (30 and 41.5): the driving is identical in 200 of 200. No run took fewer gems. Bots that steer by the new reach (40 runs): great 42 → 42 road
corners, decent 28 → 32. The two gems closest to each other on 400 roads: 154.6 m.

## CALLS MADE
- The grab is tested in the world's coordinates (the car's box against the gem's circle), not along the road.
- The gem floats at 1.4 m, so its lower point never sinks into the road. Its halo lost its glow twin (two draws).
- A phone with an older build in a match (a rule set it does not know) is judged by v15.
- "A card you do not own" is known only on a phone that has opened the profile once; a card earned since on another phone could still be named.
- A run held for a check shows REACHED, never SO CLOSE.
- The four wheels are part of the car body's mesh.
- END OF THE LINE has no line of its own: the tunnel's line says the same.
- The daily's rules change on a SIDEWAYS day (Tue Dec 29, `daily.js#V15_DAY`), never inside a day.
- Two tabs: the tab that takes over ends the run where the server has it, exactly as a refresh does (never a second run). FREEFALL's rule.
- The daily's restart: free before its first tick; after it three a try (THE START KEY's own three), then the try closes as it stands.

## BUGS FOUND BY THE NEW TESTS
- A page back after its own written end counted as "still driving" for good: its podium never came (`screen.js#runLive`, `!wroteE`).
- The lab's jump + chase checks still asked for rule sets v11 / v12.

## THE TESTS
- Unit: 4,894 / 4,894 on the code with BOT BLITZ P4H in it; the new tests also on ONE core, 36 / 36. Smoke 48 / 48 · `e2e-sideways-nogl.mjs` green · `e2e-sideways-rematch.mjs` 26 / 26.
- /api on the emulators: `daily-sideways.test.mjs` 11 / 11 (one new: the day v15 begins) · `server.test.mjs` SIDEWAYS 4 / 4 (a v15 run ranks on the same board).
- Browser: `e2e-sideways.mjs` 34 / 34 · `e2e-sideways-daily.mjs` all OK · `e2e-sideways-match.mjs` 138 / 138 (part D, two tabs: 11; the code before fails 2 of them) ·
  `sideways-weather.mjs` 243 / 243 at 390 · `sideways-cards.mjs` (every group) · `sideways-v13.mjs` 132 / 132 · `sideways-lab.mjs` jumps 33, chase 32.
- THE SPEED (390 × 844 at 3x, 4× CPU, NUCLEAR + a chase on): 59.9 fps in all ten cells (five zones, night + day), 0 of 8,002 frames over 20 ms; every GEAR UP into a
  zone: the longest frame 17.0 ms, none over 20. `sideways-lab.mjs --only=speed` 20 / 20.
- Three old checks were red and are fixed at the cause: "nine playable games" (now counted from the list) · BIG GEAR's road (the test ghost steers for one more gem
  under v15 and crashed first: the road is picked by the engine now) · the lab's rule-set numbers.

## THE PUSH
ONE push, its top commit tagged for the ci run. No rules change (RE-PUBLISH: NO).
- The first run (52204325896): nine of ten jobs green, the site live. The red was GLOW WORDS' browser test ("PLAY AGAIN on a weak line"), a test's own mistake: the
  second board was up, but the test looked at the server's last answer before it had read it. Reading it 0.4 s late on purpose gives the same red on the old test;
  the test now waits for that answer. The game is untouched.

## OPEN FOR BEN
- THE WEATHER's SO CLOSE line can almost never show for the fog, the snow and the storm: it needs a best below that corner AND a run 1 – 3 corners before it, and such a run
  is a new best, or 1 – 3 short of the best, whose own line comes first. It shows for the tunnel. Built as written; to see it more often it would have to win over "from your best".
