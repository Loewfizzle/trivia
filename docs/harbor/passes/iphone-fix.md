# THE iPHONE FIX PASS (Dec 16 2026) — a city pass

Three things that hit the owner's iPhone on Dec 16 — the inbox's three OPEN city-chat entries ("11:26 am — HARBOR STALL ON A REAL iPHONE",
"2:33 pm — TypeError: Importing a module script failed.", "3:25 pm — the paused LIGHTS OUT lab's online buttons"). RE-PUBLISH: NO (no rules
change). Commits: listed at the end.

## START
- THE ADD-ON INBOX: the three entries above = this pass's whole scope; every other OPEN entry stays OPEN for its own pass.
- THE LAB FEEDS EVERY PASS: `scripts/lab-export.mjs https://www.neonspeakeasy.com` — 242 marks, NO FIX mark open (the export's only change was
  its timestamp — not committed).
- NO RED IS EVER CARRIED: `gh run list` — the latest `tests` run green (49963605581, SIDEWAYS — THE DISTRICTS); the latest harbor run that ran
  green (49718554749 — THE TRIM + GIFT PASS's fix of its own one red). No GROUP 0.
- Own servers: the emulators (`tests/integration`, `npm run emulators`) + `scripts/serve.mjs --emu` on :5173 (the owner's preview server on :5190
  left running, untouched).

## GROUP 1 — THE SNOW STALL
The row: `harbor stall: the city stalled ≥ 1.5 s — the loop restarted (tap) — the page was BUSY (t2 · snow fresh)`, iPhone Safari, the title,
scene.js:1946 (= frameGap's reportError), build 4872e06, Dec 16 10:24 AM.

**What the row itself says** (read from the code that sent it): "(tap)" — the loop was restarted by a TAP, not by the once-a-second watchdog,
which would have restarted it first had it run: for ≥ 1.5 s neither a frame NOR a timer ran, and the finger's pointerdown (the window's
capture listener, first of all) was the first thing through. "BUSY" = no watchdog tick inside the gap. "snow fresh" = the snow LYING
(`SN.stage === 'fresh'`), not falling (no "snowing"). So: one long stretch of the page's thread with lying snow on screen — and in Safari the
stall report's long tasks are TIMERS only (`ui/long-tasks.js`: Safari has no long-task API), so a long FRAME named nothing.

**Reproduction — measured, NOT reproduced** (402 × 874 @3, tier 2 — the iPhone's; the full logs: Downloads\NEON\iphone-fix\logs\):

| what | engine | the longest frame / task after it |
| --- | --- | --- |
| snow LYING arrives mid-run (the panel's JUST ME `snow=fresh`, 10:24 am, clear) | Chromium 4× | 267 – 283 ms frames, 243 ms task |
| the same | WebKit (no throttle exists there) | 127 ms rAF gap; no timer blocked ≥ 120 ms |
| snow FALLING starts (`wx=snow`) | WebKit | 124 ms; no timer blocked |
| the plow / the salt truck (the morning after a snowfall) | Chromium 4× | 333 / 300 ms |
| a COLD START into snow (`snow=fresh&wx=snow` / `snow=fresh`) — profiled from the reveal | Chromium 4× | 333 / 283 ms — the water's build (`water.js#build`, ~100–150 ms of it), never the snow |
| THE LIVE PATH (the phone's: no `&when`, `/api/sky` answered with 12 cm lying + two days of snow — the live snowpack, the snowman's days, the winter work) | Chromium 4× | 417 ms — the water's build again |
| 30 min of a snowy morning fast-forwarded (`speed=30`), every frame callback timed | WebKit | the longest callback 102 ms, one timer block 134 ms |
| rain · fog · blizzard · heavy snow · storm · freezing rain · snow + snowfall switched mid-run | Chromium 4× | 367 · 383 · 200 · 183 · 200 · 183 · 383 ms |

No snow piece is built in one frame: the ground snow + the sign's snow bake in the bakers' steps; the snow modules are static imports; the
only GL in the city is the fireworks. The one-frame pattern the brief asked to look for in the other weathers: none (the table). A WebKit
4× throttle does not exist (Playwright's WebKit has none) — the timings at 4× are Chromium's; WebKit was timed unthrottled + by its own
frame callbacks.

**What was fixed — A STALL NAMES ITS FRAME** (the gap the row exposed): `scene.js` times every frame's parts and leaves a long frame's
heaviest part in the stall report; a stall's row names it. RED before (`wk-stallname.mjs`, WebKit: "the city stalled 1734 ms (the loop
restarted (watchdog) — the page was BUSY)" — the iPhone row's very shape, naming nothing; harbor `stallfix` part 3, Chromium: "… (a frame
gap — the page was BUSY)") → GREEN after ("… the page was BUSY, the longest frame: bakes 1700 ms of 1715" — both engines; stallfix 9/9).
No look change (nothing drawn changed — a clock read a part); THE BASELINE GUARD below.

## GROUP 2 — "TypeError: Importing a module script failed."
The row: an iPhone on the title, 1:06 PM, build 5985e73 — the page was ON the deploy of 12:58 (the row's build is the page's own), so not an
old page meeting a new chunk. NO file / line: a rejection nobody caught, Safari's message for a module that never arrived.
- **(1) THE PLACE:** `tests/lazy-import.test.mjs` already failed on any raw `import()` outside `lazyImport` (the boot's own four on its
  allow-list: the gstatic SDK ×2, the city's graph, the cartridges' loaders — each with its own path). New: the error carries its module
  (`nsModule`) → `errlog.js#normalizeError` makes it the row's place (`lazy ./x.js`) when it has no file.
- **(2) THE CAUSE — searched, not pinned:** a WebKit sweep (`serviceWorkers: 'block'`, `&nobundle`) refused, one at a time, EVERY one of the
  35 files the title asks for after its boot (the Christmas pieces, the sign arts, the radio gate, the meteors, the champion's show, the
  gift reveal, help, friends, the strip board …) while the title sat 20 s: all 35 were CAUGHT by their callers — no uncaught rejection. So the
  row came from a path the idle title doesn't take (a tap — a sheet, the card, the board — 120 call sites chain `.then()` with no catch), on a
  network that failed past the worker's cold-radio tries (~3.3 s), or from a module the page had already been refused once (Safari keeps it).
  The gstatic SDK is not it (`app.js` catches the uplink: UPLINK FAILED). The edge cache / the worker swap: the page was on the live build —
  nothing to swap.
- **(3) THE FALLBACK, at the cause's level (every path at once):** `lazyImport(p, tag, base)` — a fetch that FAILED (never a link error: a new
  address links the same) is asked once more 1.5 s later at `?again=n` beside the caller (`base` = its `import.meta.url`; each later failure
  of the same module its next n); still failing → the error out, named; one nobody catches → `errlog.js#lazyQuiet`: `preventDefault` + the
  quiet `lazy-fail`, never a row. TAP TO RETRY where there's a screen: the openers that have one keep it (help, the panel, the champion); every
  other caller handles its own. 393 call sites outside `js/games/` pass their base (a unit test fails on a bare one); the cartridges ask again
  through `registry.js#loadGame`. The games' boot share 30,692 → 30,714 of its 30,720 bytes (registry's tag; no limit raised).
- RED before: the three new unit tests (no second ask, no module named, bare calls). GREEN after: unit; `wk-lazyfail.mjs` 10 / 10 in WebKit
  (meteors, xmas-wire, the radio gate, the champion's show, freefall-art — refused ONCE → arrived at `?again=1`; refused EVERY time → nothing
  uncaught, nothing reported).

## GROUP 3 — THE PAUSED LIGHTS OUT LAB
`lab.js#PAUSED` — the lab never opens the database while LIGHTS OUT is paused; PLAY SOLO = the local PRACTICE path; HOST / JOIN / `?join=` say
"ONLINE PLAY IS OFF WHILE LIGHTS OUT IS PAUSED"; a refused `lo/` write anywhere = the quiet `lo-closed` (`firebase.js`). No rules change.
`?emu&online=1` (emulators only) keeps `lightsout-lab.mjs` / `lightsout-measure.mjs` runnable. RED before — `lightsout-paused.mjs` on the old
lab: 7 checks red, the SDK + a socket opened, "set at /lo/cvtlx/meta failed: permission_denied" (the owner's row), HOST "The room could not be
opened (PERMISSION_DENIED)" → GREEN after 11 / 11 (0 requests, 0 sockets, the emulator's `lo/` untouched). The other lab pages
(/bouncer-lab, /jaywalk-lab, /sideways-lab, /lab, /highrise-play, /freefall-play, /sideways-play, /lightsout-models, /daychart): none writes
the database (the card lab + /daychart sign in for their /api calls only) — nothing to fix.

## FINAL TESTS (the Beelink, one at a time, nothing else busy — logs: Downloads\NEON\iphone-fix\logs\final-*.log)
- unit `node tests/unit.mjs`: 3,793 / 3,793 (the codemod's 16 reds on the way: tests that read a lazy call's exact text — each widened to the
  base; the games' boot bytes — registry's comment put back, 30,714 / 30,720).
- the smoke (`e2e-smoke.mjs`, THE PAGES LOAD first — Chromium + WebKit, /lightsout-lab + /bouncer-lab included): 38 / 38.
- harbor `ONLY=windows,snow,doors,blackout,stallfix,core,dock` (the weather + the title groups this pass touches): 130 / 130.
- THE BASELINE GUARD `ONLY=perf`: 12 / 12 — the plain night 0.51×, the bus 0.64×, the dog walk 0.48× the baseline.
- this pass's own: `wk-stallname.mjs` OK · `wk-lazyfail.mjs` 10 / 10 · `lightsout-paused.mjs` 11 / 11 · harbor `stallfix` 9 / 9.
- NOT run here: the whole harbor suite (THE LOCAL TESTING RULE — the cloud's, on this tagged push); `lightsout-lab.mjs` (not a CI suite; its
  URLs now carry `online=1` — the gate itself is in `lightsout-paused.mjs`'s red / green).

## OPEN FOR BEN
- RE-PUBLISH: NO (no rules change).
- Nothing new to decide. Named, not asked: the snow stall is a KNOWN ISSUE until the next such row names its frame; a lazy import nobody
  catches is now a COUNT (`lazy-fail` on /admin's quiet numbers), not a row — a whole deploy's broken chunk would show there as a jump.

## COMMITS
`abf757e3` Group 1 · `e72b5a52` Group 2 · `70ceb45a` Group 3 · the docs (tagged for the harbor run). Servers: the pass's own emulators +
serve.mjs --emu stopped at the end (the owner's :5190 preview untouched).
