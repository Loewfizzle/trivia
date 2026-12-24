# COAST CLEAR — THREE FIXES (Dec 23 2026)

> **CORRECTED Dec 24 — part 1 (THE STRIP) + part 4 were WRONG and are gone** (docs/games/passes/dailies-ends.md; docs/coastclear.md "THE SHORT PAGE"). The theory: iOS shows the whole screen and only lays the
> page out 62 pt short, so a taller run fills it. In truth iOS shows only the top 812 of 874: the strip stayed, and what the taller run put below 812 was out of sight (Ben's photo, Dec 24: THE PASSWORD's
> bottom key row cut in half). The clue was below under "Not explained" (the city's canvas is 100lvh tall too, and nothing of it showed); "Not tested: a real iPhone" was the hole. `daily-tall` was green
> because it checked the theory, not the phone. Parts 2 (the readout) + 3 (the two clocks) stand.

The brief: Ben's prompt of Dec 23 (docs/games/plan.md "COAST CLEAR — THREE FIXES"). The rules it left: docs/coastclear.md "COAST CLEAR — THREE FIXES". RE-PUBLISH: NO.

## 1 — THE STRIP
- **What Ben saw:** his iPhone, the home-screen app, 402 × 874, night: the console cut in a hard line at y = 812, the last 62 pt empty.
- **The cause:** iOS lays a home-screen app out one status bar (62 pt) short. 874 − 62 = 812, exactly his line, and at 874 the painting's foot is 24 pt below the screen, so it is long enough. SURE of
  the numbers and of the layer that ends there; the iOS fault itself is DEDUCED, not seen: no computer browser has it.
- **One thing was not as the brief thought:** a daily's run is not inside `#stage`. It is a fixed layer of its own on `<body>` (`.dy-overlay`, `inset: 0`), so `#stage`'s `overflow: hidden` never
  clipped it and only that layer has to grow.
- **Not explained:** the city's own canvas under that layer is 100lvh tall, and Ben still saw nothing below 812.
- **The fix:** `js/daily/tall.js#fillScreen` (JAYWALK's method, its files untouched). In COAST CLEAR's mount, undone in its unmount.

## 2 — THE READOUT
Gone: the element, its css, `diag()`, `diagLine`, `DIAG_N`, the `owner` variable, the two hooks, the preview's `&diag=1`. Kept: the server's flag, Server-Timing, `timed()`, `taps()`, the ping. The E2E's
readout check became NO READOUT + the first row clear on the owner's own phone; the planned count was right and stays 45.

## 3 — THE TWO CLOCKS
The LED rounded down, the result to the nearest second. Over = `finalMs` for both.

## 4 — THE PASSWORD + GLOW WORDS
Both had the same strip (the same layer). Both needed only the switch; each its own commit.
**Named, not touched:** every other screen in that layer ends at the same line — THE DAILIES itself (TODAY / SCORES), THE DROP, and the dailies of HIGH RISE, FREEFALL and BREACH. By structure, not measured.

## Before → after (pt; before = the short page)
| | 402 × 874 | 430 × 932 |
| --- | --- | --- |
| COAST CLEAR — a square | 39.83 → 39.83 | 42.75 → 42.75 |
| DIG / BEACON, night | 84.4 → 110.3 | 104.6 → 118.0 |
| DIG / BEACON, day | 54.2 → 71.0 | 72.4 → 76.0 |
| the end screen's board, a square | 30.83 → 33.19 | 35.02 → 35.84 |
| THE PASSWORD — a tile | 44.25 → 48.22 | 48.34 → 52 |
| a key (its tap box) | 32.6 × 60.8 → 35.6 × 66.2 | 35.7 × 66.4 → 38.4 × 71.4 |
| its end buttons | 44 → 46.4 | 46.5 → 50 |
| GLOW WORDS — a pad · the gap | 81.24 → 81.49 · 9.21 → 9.24 | 86.9 → 86.9 · 9.85 → 9.85 |

## The tests
New, red on the code before (fed05e3a) first: `tests/integration/daily-tall.mjs` (COAST CLEAR 80 of 166 there; both other dailies the same strip) · `tests/daily-tall.test.mjs` · `tests/dfix5.test.mjs`'s
readout test · e2e-coastclear's NO READOUT (44 of 45 with the old view). The LED was red at x.6 s (2:05 beside 2:06), green at x.4 s, in all four endings.

| run (Beelink, Dec 23) | result |
| --- | --- |
| unit | 4181 / 4181 |
| daily-tall, the three dailies, + the code before in a browser tab | 597 / 597 |
| e2e-password · e2e-coastclear · e2e-daily · smoke | 42 / 42 · 45 / 45 · 176 / 176 · 42 / 42 |
| e2e-glow-daily-b · gl-pads · cc-squares | 28 / 28 · green · green |
| cc-look | 111 / 111 (16 min 35 s) |
| the new tests on ONE core, software drawing (`SLOW=6`) | unit 13 / 13 · daily-tall 515 / 517, then THE PASSWORD again 154 / 154 (below) |

**The reds on the way, all in my own new test (never the game):** a slot name of 9 characters (the app keeps 8), so the real-app check waited for a key that never came · two pages compared by pictures fetched ahead and never
shown (the same code differed from itself) → only what is visible is compared · GLOW WORDS' end button looked for by a class it does not have · THE PASSWORD's resume compared with a run played through, not
with a resumed one · on one core, THE PASSWORD's door light: an empty holder, nothing drawn in it, gets its size only when a fit comes before the server's answer, so either phone could have it → a holder
with nothing to paint is not compared. And cc-look was cut off by my own 10-minute limit: it takes about 10 s a page, the same on the code before (291 s for its end screens on both).

## The push
ONE push (e0532ce1, Dec 23, 5:23 PM). The cloud: tests 51452596516, green, all nine jobs. Live by 5:25 PM: the five served files checked are the pushed ones, byte for byte, the css without the readout.

## Not tested
A real iPhone. Everything above is an emulation of the short page in Chromium.
