# THE CHRISTMAS RAMP + THE BOARD TIDY — a city pass (Dec 2 2026)

The prompt: three small inbox groups (Dec 1 10:49 pm · Dec 1 10:52 pm · Dec 2 3:41 pm). RE-PUBLISH: **nothing** (no rules change, no /api shape change).
Step 0 → `docs/harbor/decisions.md` ("THE CHRISTMAS RAMP"; THE RACE bullet: NO DAILIES TAB) + `plan.md` ("OWNER'S NOTES — DEC 1–2 2026"). The lab export (live, read-only): 226 marks, 0 open FIX.

## GROUP 1 — THE CHRISTMAS RAMP (1f48ddf9)
The speakeasy's strings + the two promenade trees' lights were at full from Black Friday / Dec 1. Now they build WITH THE SIGN's bulbs.
- **The rule**: a new timetable row `xmas.ramp` (`from` Dec 1, `full` Dec 15 — the sign's own `full`, a unit test holds the two together, `turnH` 4, `fadeS` 2.5) →
  `core/harbor-holiday.js#xmasRamp` = the sign's build share (day / 15). Full from Dec 15 to Jan 6 (the pieces' own end, unchanged — never dark with the sign's Dec 27 → Jan 1).
  `rampRanks` = the order (lowest first, then left → right). THE GOLDEN TABLE: `--write` added ONLY the new row's key (14 lines; every other system's hashes identical).
- **The strings** (`screens/harbor/xlights.js`): lit in whole STRANDS — 18 (the awning in two, each of the six sills in two, the cornice in four), `xlRuns` = max(1, round(share × 18)):
  Dec 1 1 · Dec 2 2 (the awning) · Dec 3 4 · Dec 8 10 (the lower floor + a strand) · Dec 14 17 · Dec 15 18. A new strand most nights, never more than two.
- **The trees** (`xmas-prom.js`): each bakes only its lowest share (Dec 2: the crabapple 9 of 70, the maple 13 of 98; Dec 8 about half); a change while lit cross-fades.
- **Never a pop**: the day turns at 4 am, when the strings + the trees are dark (off at 1 am) — a night's new strands simply come on with the rest at dusk (the strings' own
  1.8 s ease, the trees' own). A change WHILE they shine (only a clock jump / the panel) eases over `fadeS` (the strings' count; the trees' two pictures).
- **THE CHRISTMAS LIGHT RULE**: the strings' painter used to make a radial gradient per lit bulb per frame (88 at full) + arrays + colour strings; now NOTHING is allocated in a
  running frame — ONE baked halo a colour (the old gradient at full light, its alpha = the bulb's light: the same picture), the bulbs' screen places cached a camera, the fills cached
  at 33 × 33 steps, one kept options object (scene.js `XLO`). The trees' cache keys are numbers now (were a template string a frame).
- **Forces** = the full look (`xmas-lights`, `xmas-peak`, `xmas-tree`, `xmas-ceremony` — the established rule: a force shows the full look). The per-day preview = the panel's
  CHRISTMAS dates (as the sign's): DEC 1 · **DEC 4 (A FEW STRANDS, new)** · DEC 8 (HALF WAY) · DEC 15 (ALL LIT) · DEC 20 …, any other day by `&when=`.

### The look (Chromium, Grand Rapids, 9 pm; shots in `Downloads\NEON\xmas-ramp\`)
- **Round 1** (`r1/`, every bulb on its own): Dec 2's awning string stopped two bulbs short of its end — a strand half-done reads as an unfinished job, not "a few strands".
- **Round 2** (`r2/`, whole strands): Dec 2 = the awning's string + the trees' lowest forks; Dec 8 = the lower floor's sills lit, the upper floor + the cornice hanging dark
  (dim glass on the brick — reads as "not yet"); Dec 15 / Dec 20 = everything. 390 / 402 / 430 + 1440×900 (desktop: the same build, smaller). Grids: `r2-grid-<size>.png`.
- **A/B** (`ab/`, `&xtlights=0`): what in the first 2 × 2 crop looked like a fully lit maple on Dec 2 was the harbor's reflections behind it — with the trees' lights off only the
  lowest fork's lights go.
- Reduced motion: nothing here moves (fades only); the trees' twinkle keeps its `motion` gate.

## GROUP 2 — THE LIGHTHOUSE's WORDS (0d5d1e91)
`api/_lib/catalog.js`: the achievement → "Cleared a COAST CLEAR run." · the emblem → "COAST CLEAR, cleared." Server-only text; nothing pinned the old lines.

## GROUP 3 — THE DAILIES TAB OFF THE BOARD (1338d7dd)
- `js/board/view.js#TABS` (ONE list: the city's BOARD sheet + /board) = THE RACE · XP · FREEFALL · JAYWALK · HIGH RISE · OVERCLOCK · PRISM DROP · HOLD'EM; its DAILIES-only code
  (the picker's ALL DAILIES list, the sheet's title) gone.
- **Old links never open a dead tab**: `/board?g=dailies` (or `?g=daily-…` / `?b=daily…`) → `/?daily=scores` (the page's other parameters kept — `?emu` / `slot`); `app.js` reads
  `daily=scores` (was `daily=1` only) → THE DAILIES on SCORES; an app route to it (`boardGame: 'dailies'` / a daily board) → SCORES (`board/screen.js`); any stray daily id → THE RACE.
  Proven in the browser on the emulators: both routes land on SCORES.
- **SCORES' own "SEE THE FULL BOARD ›"** (under each daily's EVERYONE · ALL TIME top 10) opened that tab — removed (it can only have gone to SCORES, where it already is).
- **No data removed**: the daily boards (`daily`, `daily-<id>`) stay — SCORES + the server read them.
- wk-board-taps on the 8-tab row: PRISM DROP (RECORDS + CAREER, 4 boards) takes DAILIES' place as the tab with picks + THE PICKER's case — 46 / 46.

## CALLS I MADE (yours to overrule)
- **Whole strands** (18), not bulb by bulb — round 1's half-lit strand read as unfinished. "A few strands each night" = one or two a night here (the building has 18).
- **Black Friday → Nov 30** shows the first night's share (one strand), not all — the ramp starts with the sign; the Black Friday crew still hangs them all.
- **The order**: the awning first (the lowest string), then the lower floor's sills left → right, the upper floor's, the cornice last.
- **SEE THE FULL BOARD › removed** from SCORES → ALL TIME (its target was the tab). The top 10 + YOUR place stay; a daily's full top-100 list is no longer on a screen.
  If you want it back: a SHOW ALL on SCORES itself (a small add-on).

## TESTS (the Beelink, nothing else busy; my own emulators + serve.mjs --emu, both stopped at the end)
- unit `node --test tests/*.test.mjs`: **3,206 / 3,206** (new: the ramp's rule + strands + trees in `harbor-xmas` / `xmas-prom`, `tests/board-tidy.test.mjs`; the golden table matches)
- harbor groups `ONLY=core,holiday,xmasprom,panelrows,dock,panel,load`: **219 / 219** (the boot budget's `load` group included; nothing new in the boot — the ramp's code rides in modules
  already there: `xlights.js`, `harbor-holiday.js`)
- smoke **29 / 29** · `/api` (server.test) **84 / 84** · wk-board-taps (WebKit, the 8-tab row) **46 / 46**
- the full harbor suite: the cloud, on this pass's tagged push (THE LOCAL TESTING RULE).
