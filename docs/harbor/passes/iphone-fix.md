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

## THE CLOUD'S REDS (Dec 17 — the tagged push ab16f086's harbor run 49979426854: 3 of 15 jobs red)
The last harbor run before it (49718554749, Dec 16) was green, on the runner image ubuntu-26.04 **20261129**; this one ran on **20261214** (the
same Chrome 158 — its first harbor run on that image). Each red reproduced (or proven) here, named, fixed — nothing loosened, skipped or re-run.
Logs: Downloads\NEON\cloud-reds\logs\. RE-PUBLISH: NO (no rules change).

**1a. models — THE FIREWORKS ("WebGL2: false", 0 shells, 0 booms, the sign check after them).** The engine LOADED (the red came 2.7 s into the
group — the lazy load's own retries would take ≥ 16 s) and found NO WebGL2: the runner's browser, not the app. Chrome 158 allows its software
WebGL (SwiftShader) only with `--enable-unsafe-swiftshader` once its GPU path is off — so a GPU-less runner whose GPU process came up "Disabled"
(`GL_VENDOR = Disabled … BindToCurrentSequence failed` — what SIDEWAYS — THE RED CLOUD saw on this same image) had no WebGL at all, by luck of the
launch. Measured (a probe, this machine's Chromium): plain → the Radeon · `--disable-gpu` → **no webgl2** · `--disable-gpu
--enable-unsafe-swiftshader` (± `--use-angle=swiftshader`) → "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device …))". RED here: `CHROME_ARGS=--disable-gpu
ONLY=fireworks` — the cloud's exact four reds (`fw-deadgpu-before.log`); GREEN: the same dead GPU + the two flags, 8/8 (`fw-deadgpu-after.log`).
- **The fix:** `kit/puppeteer.mjs#testArgs` ALLOWS the SwiftShader fallback on the cloud (Linux + CI) for every test browser —
  `--enable-unsafe-swiftshader` alone; a no-3D launch (`--disable-3d-apis`: e2e-sideways-nogl, the smoke's NOGL) keeps none
  (`tests/test-browser.test.mjs`). The harbor kit's `CHROME_ARGS` = a local launch like the cloud's. (The FIRST cut also forced
  `--use-angle=swiftshader` — the cloud run below went red on it; see THE CLOUD.)
- **The red that named nothing:** `harbor().fireworks()` spread the engine's debug and then overwrote its `why` with the show's ("— on"); the
  engine's reason is `glWhy` now — the same dead-GPU red reads "— no webgl2".
- Not this pass's code: fireworks.js is unchanged; scene-fireworks.js only gained the base on its first ask.

**1b. models — RADIO ("a face that fails to load … the retry never showed").** Caused by this pass, as designed: the test refused the program's
first ask once; lazyImport's second ask (`?again=1`) arrived — a load that arrives IS a working face. The test now proves both sides: **(a) THE
SECOND ASK ARRIVES** — the first ask refused, `?again=1` answered → the face paints in ~1.7 s, no TAP TO RETRY, nothing reported; **(b) BOTH asks
refused** → "Couldn't open the program — TAP TO RETRY" + reported (the face's own `reportError`, FR7 FIXES C2 — a screen that shows it); the tap
→ the face.
- **Found on the way (a real bug of this pass):** six callers' OWN retries — the radio's PROGRAM + LEDGER taps, the remote panel, the champion's
  show, the fireworks engine, HOW TO PLAY — asked `` `./x.js?again=${n}` ``: the very address lazyImport's second ask had just used (and on
  Safari, failed for the life of the page). A TAP TO RETRY after both asks failed would ask a dead address. Now `` `./x.js?retry=${n}` `` + the
  caller's base (its own failure gets lazyImport's next `?again=` too) — one count per key, never one address twice. The radio test checks the
  asks in order: `radio-program.js · ?again=1 · ?retry=1`. `tests/lazy-import.test.mjs` fails on a caller's `?again=` / a base-less `?retry=`
  (RED on the old callers: 6 lines). No new export (THE STALE-MODULE RULE: radio.js etc. read nothing new from lazy-import.js).
- `ONLY=radio`: 55/55.

**2. room2 — leaveroom ("Cannot read properties of null (reading 'click')").** Not the codemod (leave-sheet.js loads as it did). After STAY the
old leave sheet stays in the page for its 280 ms slide-out (`is-out` — `pointer-events: none`: no finger reaches it); the test's wait matched
`.lv-sheet .lv-go` — THAT sheet's — and the click found it removed on the cloud's slower runner. Here it passed by accident: proven with a
one-off line — at the click the only `.lv-sheet` in the page was `"sh lv-sheet is-out"`, and the click ran the DYING sheet's LEAVE. The test
now waits on the real conditions: STAY = its sheet gone from the page; the leave sheet = `.lv-sheet.is-in` (e2e-playnow.mjs's pattern).
`ONLY=leaveroom` 3/3.

**3. audio — DIRECT BEAT ("on the grid's bars on the direct element's clock (0.154 beats off)").** Not this pass: the check read the element's
clock NOW (`beat().pos`) against the beats the city's LAST frame computed — the frame's age is staleness (~75 ms at a party tempo on the
cloud), not the clock under test. The green runs before this pass: 0.064 · 0.079 · 0.089 · **0.144** · 0.088 · 0.098 (one 0.006 from the line).
ATM-B fixed the same staleness in SONG CLOCK (`party().songPos` — the position that frame used); DIRECT BEAT now compares at that instant too
and prints the stale reading beside it: here **0.007 beats at the frame's own instant · 0.102 against the probe's later read**. The per-frame
section timer (Group 1) is a few clock reads a frame — no part of it. The tolerance unchanged (0.15).

**THE LOCAL RUNS (the Beelink, one at a time, nothing else busy):** unit 3,795 / 3,795 · harbor `models` (its 8 groups) 148 / 148 · `room2` (11)
64 / 64 · `audio` (11) 236 / 236 (DIRECT BEAT 0.008 at the frame's instant · 0.081 stale) · the smoke (`e2e-smoke.mjs`) 38 / 38, errors none.

**THE CLOUD — run 1 (3855c4c4, harbor 49994070288): RED, 5 jobs (wild · legend · street · lobbyfix2 · perf; the other 9 cancelled by
fail-fast; `tests` 49994070281 green).** Every red was frame starvation — "8 drawn frames at 1500.6 / 3996.8 ms", "the harbor baked" timeouts,
17–21 frames through a leaver's walk-off, the helicopter's 19° heading steps. The cause: this pass's FIRST cut of the WebGL fix also forced
`--use-angle=swiftshader`, which moves Chrome's COMPOSITOR and every 2D canvas onto SwiftShader GL — not only WebGL. Reproduced here (the
cloud's compositor: `VSYNC=display`): `--use-angle=swiftshader --enable-unsafe-swiftshader` → harbor people RED (the dog's turn: 0 windows), 216 s;
`--disable-gpu --enable-unsafe-swiftshader` → 20/20 at the SAME timings as `--disable-gpu` alone (183 s, 186 vs 187 dog windows) — the flag
only lets WebGL fall back; fireworks 8/8 on it; the whole `street` job 103/103. Fixed: `--enable-unsafe-swiftshader` ONLY (the unit test refuses
a `--use-angle` / `--use-gl` on the cloud). Unit 3,795 / 3,795 again.

**THE CLOUD — run 2 (22e6edca, harbor 50000242821; `tests` 50000242737 green): 13 of 15 jobs GREEN — `models` and `room2` among them
(the fireworks on the GPU, both radio cases); `street` RED; `audio` cancelled by fail-fast after DIRECT BEAT had passed in it (0.009 beats off at
the frame's instant · 0.090 stale).** The street red: `freeze` — "Navigation timeout of 30000 ms exceeded", 77 / 77 checks passed before it.
NOT the flag: the SAME red on Dec 14 (run 49221135498, THE BOOT HANG PASS's push — never named since); here it reproduces with no flag and
with the real GPU alike.
- **THE CAUSE (an APP bug — the city's sign halo):** `freeze` opens five 3× cities at once. The first pages ran their first frames before the
  page's layout settled (the city at a stale **640 × 640**) and read the sign's word box as **0,1863 402×10055** → `haloSprite` built an
  **892 × 22,600 px** canvas with a `blur()`, rasterized at its first `drawImage` in ONE frame: **8.6 s** with the page's thread held — its
  `load` 10.4–10.9 s here (16 threads), past 30 s on the 4-core runner. Found step by step: the slow pages' late requests (the thread busy) ·
  one 9.4-s frame each (long-animation-frame) · this pass's own frame timer: "the sky 8303 ms" · finer marks: `signHalo` · inside it: the
  first `drawImage` 8,684 ms (the sprite's build 20 ms — 10× the others') · the box + the canvas size logged. Not the date, the snow or the
  TR-3B (each split out), not the fonts (held back 6 s: no long frame), not the GPU.
- **THE FIX:** `scene.js#haloFits` — signHalo draws a halo only from a box that can be the sign on ITS canvas (finite, non-empty, inside it,
  never taller than half the screen); a box from before the layout waits for the next measure. Unit (`tests/boot-hang.test.mjs`): the red's
  two boxes refused, the phone's + the desktop's kept. RED → GREEN, the five-page probe: the first two pages' `load` 10.4 / 10.9 s → **2.0 /
  2.3 s**, their longest frame 9.4 s → 0.5 s. NO LOOK CHANGE: `pixdiff.mjs` A/B against the code before (a worktree on :5174), 402 × 874 +
  1440 × 900, night · party · noon — the only pixels past the noise are the jack-o'-lanterns' candle flicker on the promenade; the sign and its
  halo identical. Harbor `street` (its 6 groups, the cloud's browser here) 103 / 103 with no navigation past 10 s (before: 10–12 s every run);
  `core,dock` 30 / 30; unit 3,796 / 3,796.
- **For the owner's iPhone stall (GROUP 1 above — "the page was BUSY", "t2 · snow fresh", the title):** a phone whose city frames before its
  layout settles (a cold start, a slow network for the CSS) would build the same giant blurred halo — over Safari's canvas limit at that size.
  A CANDIDATE, not proven on an iPhone: the next stall row names its frame part (Group 1) — "the sky" there = this.
- **THE harbor kit's navigation** now names a long one: its page, its time, readyState and what was still loading (the Dec 14 + 17 rows said
  nothing) — and logs SLOW NAV past 10 s.
- **NO THIRD CLOUD RUN** (the pass's cap is two): the halo fix is pushed WITHOUT the harbor tag — not deployed, the cloud's `street` + `audio`
  not re-run on it. The next city pass's tagged push carries it (its first harbor run confirms `street` + `audio`).

Servers: this pass's own emulators + serve.mjs --emu (and the A/B :5174 + its worktree) stopped at the end (the owner's :5190 untouched).

Commits: `17498009` Group 1 (models) · `e32a78df` Group 2 (room2) · `75d5f464` Group 3 (audio) · `3855c4c4` the docs (run 1) · `22e6edca` the flag (run 2) · the halo fix + this log (untagged).

**THE CONFIRM (Dec 17 — the halo fix af6ae77a's cloud proof).** `gh run list` at the start: the last harbor run (50000242821) red — `street ›
freeze` (fixed by af6ae77a) + `audio` cancelled by fail-fast; af6ae77a's own push untagged (skipped). No inbox entry for this pass but the
CLOUD'S REDS note; the lab export: no open FIX mark. LOCAL, on main = af6ae77a (the Beelink, one run at a time, its own emulators +
serve.mjs --emu): unit 3,796 / 3,796 · the smoke 38 / 38, errors none · harbor `JOB=street` 103 / 103 (freeze 102 s, no SLOW NAV) · harbor
`JOB=audio` 236 / 236 (DIRECT BEAT 0.008 beats at the frame's own instant · 0.076 stale). This line's push carries the harbor tag: Vercel deploys
af6ae77a and the cloud runs the WHOLE harbor suite — its result: the next line.
- **THE CLOUD — run 3 (5e52df74, harbor 50055648267; `tests` 50055648221 green; deploy-watch 50055648070: the Vercel deployment SUCCESS —
  af6ae77a is live):** 14 of 15 jobs GREEN — **`street` among them: the halo fix CONFIRMED** (freeze passed). `audio` "cancelled" — every one
  of its checks passed (DIRECT BEAT 0.001 beats at the frame's own instant) until the job's `timeout-minutes: 15` stopped it at 15:16 in the
  vault group's speed loop. NOT fail-fast (`fail-fast: false`): run 2's "cancelled by fail-fast" above was this same cap, and run 1's too —
  all three audio runs since the WebGL fallback end at 15:15–15:16; Dec 16's green audio job took 11:40.
- **THE CAUSE (this pass's own flag):** the vault's GPU-path loops (`harbor-e2e/vault.mjs` — six lobbies + seventeen gift-card shows, each
  its own browser at 4× CPU) got `--enable-unsafe-swiftshader` too: Dec 16 the cloud drew them "2D at tier 2 2× (0 draws)", ~6 s a measure,
  the group 273 s; now "GPU at tier 2 3× (119 draws)" in SOFTWARE, 4–14 fps, 11–50 s a measure, the group 419 s and not done at the cap
  (the other groups ~60 s slower too, the city's sky on SwiftShader). The probe (`Downloads\NEON\confirm\vault-softgl-probe*.log`) shows
  the switch here exactly (no fallback → 2D 2× 0 draws; + the flag → GPU 3× 32 / 117 draws) — but not the slowness: the Beelink's cores (even
  two pinned) draw SwiftShader fast; the cloud's per-group seconds are the measure.
- **THE FIX:** `kit/puppeteer.mjs#testArgs` — a launch that asks `{ softGL: false }` gets no fallback; the vault's two GPU-path loops ask
  (SwiftShader is the software GL a phone never runs — their own comment). On the cloud they draw on 2D as on Dec 16 (their speed half was
  already skipped on CI; the rule half, tier 2, held on 2D); every other browser keeps the fallback (the fireworks' WebGL). Nothing
  loosened, the cap unchanged. Unit (`tests/test-browser.test.mjs`): RED on the old kit + vault, GREEN now; unit 3,797 / 3,797.
- **THE CLOUD — run 4 (1be3a7d2, harbor 50061926756; `tests` 50061926747 green; deploy-watch 50061927308: the deployment SUCCESS):** 14 of
  15 jobs GREEN — **`audio` GREEN in 12:53** (was the cap's 15:16) and `street` green again. ONE red: `lobbyfix2` › **THE LEAVER ONCE (a
  drop, the host's screen): "most at once 2 of 489 frames"** (100 / 101; green in run 3 on the same code for it — nothing of this pass's
  reaches that group). Not reproduced here (`ONLY=leaver` 3 / 3) — and not chance in the frames:
- **THE CAUSE (an APP bug — two guests dressed alike):** a room figure's LOOK seed was `3000 + uidSeed(uid) % 997` alone, so ONE ROOM IN 997
  gave two players the same seed — two identical figures on every phone (the owner's LEAVER DOUBLES, Nov 4, by another road). The check counts
  every drawn figure that is the leaver's OR wears his seed: with the HOST on the same seed, the host's own figure counted — "2" from the first
  frame (the cloud's anonymous uids are random: one run in ~330 for this group's three rooms). Every other road to a second figure ruled out:
  the room's figures are keyed by uid (one each a frame); the city's own people draw their seeds from 0–999,999 (a one-in-a-million match).
- **THE FIX:** `core/room-seed.js#roomSeed(uid, taken)` (PURE) — the uid's own seed, stepped past one a room-mate already wears (a leaver still
  walking off included; a rejoiner keeps its own; in roster order — the first to come keeps theirs); `people.js#room` passes the seeds its
  figures wear. Its OWN module: `room-lines.js` is in the boot graph (room.js) and the city is a lazy chunk (THE STALE-MODULE RULE). The drop
  check now names its doubled figures + the seed (the red said nothing). Unit `tests/room-seed.test.mjs` (a colliding pair found by search):
  RED on the old people.js, GREEN now; THE BOOT PRELOAD + the hashes rebuilt; unit 3,800 / 3,800.
- **NO THIRD CLOUD RUN** (this pass's cap is two — runs 3 + 4): the seed fix is pushed WITHOUT the harbor tag (not deployed); its local proof
  below; the next city pass's tagged push is its cloud proof (`lobbyfix2`).
- **THE LOCAL RUNS (the Beelink, one at a time, its own emulators + serve.mjs --emu):** unit 3,800 / 3,800 · harbor `JOB=lobbyfix2` 101 / 101
  · `ONLY=room,core,dock` 52 / 52 · `ONLY=vault` 63 / 63 (the softGL launches) · the smoke 38 / 38, errors none (before the fixes: unit
  3,796 · smoke 38 · `JOB=street` 103 · `JOB=audio` 236). No look change: the seed differs only for a room-mate on a worn one.

Servers: this confirm's own emulators + serve.mjs --emu stopped at the end (the owner's :5190 untouched). Logs: Downloads\NEON\confirm\.

Commits (THE CONFIRM): `5e52df74` the confirm line (run 3) · `1be3a7d2` the vault's softGL (run 4) · the room seed + this log (untagged).
