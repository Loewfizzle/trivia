# Testing

Every test suite in detail: unit + simulation, emulators, the smoke test, each game's E2E and its flags, previews, Lighthouse.

**WINDOWS (Nov 1) — THE TRIMMED SUITES.** Only the playable games run — PRISM DROP + OVERCLOCK, + HOLD'EM since HE10 (Nov 11): the smoke test starts those three (+ checks that
none of the ten hidden games can start — host.js#startGame refuses them) — ≈ 30 s locally (was ≈ 2 min); `e2e-presence` + `e2e-conn` (the cloud's
tests job) play OVERCLOCK (were LAST SIGNAL / CIPHER); the ten hidden games' long E2Es (`e2e-cipher`… `e2e-rum`) don't run until a game
comes back; their quick unit tests stay in `node --test tests/*.test.mjs`. **CITY 1.0 OUT (Nov 5): City 1.0 is DELETED** — its
suites went with it (`e2e-title`, `e2e-sky`, `e2e-street`, `e2e-rainbow`, `e2e-people`, `e2e-party`, `e2e-chat` (the old lobby's chat strip), `lobby-shot`,
`ui-shots` (the old lobby's menus), `brand.html` + `render-assets.mjs` (the icons + og.png from City 1.0's scene — the images stay in `assets/`));
`e2e-stage2` + `e2e-8p` were DELETED in OC5 (Nov 6 — they tapped the pre-OC3 / pre-OC4 screens; `e2e-oc-2` + `e2e-oc-new` play OVERCLOCK on 8 phones, git history keeps the old files). The Harbor suite's `core` group checks an old `?city=1` link lands on the Harbor; `citydown`
(the `city` job) blocks the Harbor's module: THE CITY COULDN'T LOAD + RELOAD after the one retry; `stuckjoin` (the `lobbyfix` job) — THE STUCK
JOIN: a guest / the host / the last one leaves, a reload in the room, a reload after → JOIN is fresh + a typed word gets in (402 + 1440;
`wk-room.mjs` checks it in WebKit). **pixdiff** gained `room` / `room-day` (title-preview's `&act=room`: four players at the door over the real
city) and `card` / `you` (`page:<path>|js:<expr>` shoots any page — the full card over CUSTOMIZE, the YOU page); `--b http://localhost:5174`
(A against A) shows what moves on its own (the window scenes, the walkers, a flickering pumpkin) — the noise a real diff must beat.
The window scenes: `ONLY=windows,quietbuilding` (the shades after hours + the lights-out one at a time; the old quiet building behind
`&force=old-windows`) + the unit tests `harbor-scenes`, `harbor-juggler`, `harbor-window-scenes`.

## NO RED IS EVER CARRIED (the owner, Dec 10: "Why are we allowing any red stuff? Fix the red." — THE NO-RED PASS)

THE RULE (CLAUDE.md's one line; this is its full text):
- **EVERY pass starts with the cloud's LAST runs:** `gh run list --limit 15` — the `tests` workflow AND the `harbor` workflow (and
  `deploy-watch`, below). ANY red there — whoever's push it was, whatever job or group — is that pass's **GROUP 0**, fixed before anything else.
  Read the failing lines with `gh run view <id> --log-failed` (or save `gh run view <id> --log` to a file and grep `FAIL` / `not ok`).
- **A "flake" is a bug.** In the TEST — a race, a fixed `sleep` read as a deadline, a REAL clock (a live station, a song boundary, the 4 am line),
  an unguarded `Math.random`, a timing window too tight for the cloud's 2-core runners (4× CPU throttling there is far slower than on the
  Beelink) — or in the CODE. Find the REAL cause and make it deterministic: wait for the code's own condition (`waitFor`, the code's own cap +
  slack), seed the random (a `&…seed=` test hook, the product's own stream untouched), step around the clock's edges, pin the clock (`&when=`).
- **A FIXTURE MADE FROM THE CLOCK CHECKS ITSELF (Dec 24 — server.test "SIDEWAYS — THE HOLD + THE CAP" red once in the cloud):** its match id + GO, so its road, came from the
  clock; on that road the ace hit a car at corner 18, and THE SIGNATURE measures from 40 on. The fixture now asks for a road the ace can be measured on (6 tries, then a clear red);
  the verdict stays the server's own.
- **NO FLAT WAITS (Dec 22 — two cloud reds in a row; `kit/settle.mjs`):** a sleep and then ONE read is a coin toss on a machine that draws a frame every
  300 ms. `settle(read, good)` reads until it is right (30 s) and hands back the last value — the check's own words still judge it; `frames(page)` = the page has
  drawn since. What lights up for a moment is watched frame by frame FROM its trigger, never read "a while later". A flat wait stays only for "nothing
  happens" and where the time itself is the promise (LEAVE without a signal ≤ 6 s, the guest off SIDEWAYS ≤ 15 s, a challenge that must not run out first).
  A longer wait must never let a repair hide the fault: wait for the state BEFORE the disturbance, then read once after it (e2e-presence's late goodbye).
- **NEVER:** loosen a check, skip it, re-run it until green, mark it known-flaky, quarantine it, or call it "pre-existing". A green re-run proves
  nothing about a race.
- **PROVE the fix:** the group green on REPEATED local runs (name how many — and at the cloud's CPU where the check is timing-bound), then the
  cloud green on the pass's own tagged push. If a cloud job is red on that push, the pass is not done.
- **Every summary names every red it saw** — cloud AND local (a harbor group, vault frame-rate, strip-match, a unit shard …) — with its real cause
  + its fix. A red that truly can't be fixed in the pass = the FIRST line of OPEN FOR BEN, with the cause found so far; never silent.
- The older rule it absorbs (Dec 2): A RED /api CASE THAT STOPS THE CLOUD JOB IS FIXED FIRST, before any other pass — never by loosening a check.

### The reds THE STALL FIX PASS found (Dec 11) — each pinned, each made deterministic (docs/harbor/passes/stall-fix.md)
| red | where | the real cause | the fix |
| --- | --- | --- | --- |
| strip-match (live): card-sg-f22 100 > 9, once | LOCAL, the full 82-strip run at 330 (THE TWO GIFTS PASS) | NOT the model (blocked outright: 6.7). 100 = the live F-22's mean (111.7) against the page's background: one of two element shots came back UNRASTERED (puppeteer 24's default `captureBeyondViewport` re-sized capture, ~80 live canvases) | the material's pictures DECODED first, two painted frames, then ONE in-viewport capture of the pair cut in two (`strip-match.mjs`); card-swap's shots in-viewport too. 0 over: 330 ×2 / 402 / 430 moving + still + 330 at 4× CPU |
| harbor `stallfix` (this pass's own new group): THE WEATHER's BUDGET … "wx seeded (no answer yet)" | cloud, harbor `windows` job (50ba0124 — this pass's first push) | the faster runner revealed before the 3.2 s-late answer arrived — the path under test never ran (the city was right; the test leaned on the machine's speed) | `&wxhold=1` (scene.js — a plain test parameter, never `&force=`: that makes a preview clock with no live weather) holds the reveal until the ask has settled — the answer lands before the reveal on any machine |
| harbor `perf`: "perf timeout: re-bake" | LOCAL (the pacing loop — the cloud skips it); the old code the same | a tier-2 re-bake at the party's peak at 4× takes ~33 s on the mini PC (measured: never stuck) — past FP2's fixed 30 s | `waitBake`: done while it MOVES (`harbor().bakeLeft`, a bake finished, a fade), fails after 15 s with nothing moving |
| harbor `perf`: "BATTERY: visible again, at 60 fps … (18 frames in 0.6 s)" | LOCAL; 23 – 25 alone, the old code the same | a wall-clock frame count read the machine's load (a return's first frames are its re-fit, 100 – 117 ms) | judged by the city's OWN frames: every animation frame drawn in the 0.6 s ("18 drawn of 20") |

### The reds THE NO-RED PASS found (Dec 10) — each a TEST race, each made deterministic
| red | where | the real cause | the fix |
| --- | --- | --- | --- |
| 9g OPENED MID-DRAIN: the scheduled TR-3B joined mid-way (null at 0 s) | harbor `street` job, group `freeze` (street.mjs) | the check read the run after a FIXED 3.2 s sleep; a page opened mid-run joins only once its pieces are in (legends.js#ready — NOTHING STARTS COLD, capped at 6 s from the warm-up's start). The cloud's 4×-throttled 2-core runner was still warming | wait for the run itself (the code's 6-s cap + slack), then judge WHERE it joined (s 5 – 30) |
| PART 10 A BUSY STORM's ROLLS ALL HEARD | harbor `wild` job, group `weather` (wild.mjs) | the strikes' kinds were `Math.random` — that run drew 7 close of 9 (≈ 1 in 120), only 2 rolls before the 50-s wait expired | `&zapseed=N` (lightning.js#createLightning `seed`): the KIND rolls from their own seeded stream (mulberry32) — the same storm every run; the product unseeded |
| THE EVENING STATION: both phones hear … · …IN STEP (132084 / 132081 ms) | harbor `wild` job, group `stations` (audio.mjs) | the station plays on the REAL server clock; the readings landed in a SONG BOUNDARY's crossfade — the timeline on the next song, both phones still in c2-evening5's tail | `clearOfEnd`: with < 12 s left in the song, wait for the next one + every phone synced on it, then read (the late joiner too) |
| strip-match (live): card-dev-source 9.1 > 9 | LOCAL, the full 80-strip run (5.2 – 5.4 alone, 6 runs) | the live strip was shot after a FIXED 450-ms wall sleep — a busy page caught the code rain later in its motion; the page clock alone still drifted with the art's load (2.3 / 2.6 / 6.6) | shot at a FIXED EFFECT TIME: 0.3 s of the slot's own run (`js/fx/renderer.js#fxRunOf`, TESTS), every surface HELD (`fxCover`) while both are shot — 3 full runs: 3.0 – 3.5, the top row the same every run, 0 over at 402 · 330 · 430 |
| harbor `vault`: THE LAB 2.0 NEW (11) · GLOWS + TUBES (24 rows) | LOCAL, this pass's own new item | the exact counts were the catalog's before THE SMOKE GLOW | the counts moved to the catalog (11 NEW · 24 rows · 45 names · 15 looks) — the same exact checks |
| THE GHOST TAP: the DAILY tab itself acted (THE DAILIES opened) | cloud, harbor `audio` job, group `dock` (e11a891b — this pass's own push); LOCAL 4 of 10 | the DAILY tab is hidden until the app's own TODAY answer paints the dock (title-dock.js#setDailyNow — it lays the pill out for 3 or 4 tabs); the test forced it visible + measured it BEFORE that answer, the answer re-hid it, and the tap landed on THE BOARD's tab (traced: `pointerdown nd-tab-board` → THE BOARD opened) | `dataset.painted` on the tab when the answer lands; the test waits for it before forcing + measuring | dock 10 / 10 |
| THE DANCERS' ARMS NEVER JUMP: 2 jumps | cloud, harbor `street` job, group `motion` (e11a891b) | a REAL discontinuity found by the new pure proof (tests/dance-arms.test.mjs): at a song's end (the energy slow-down) wands.js#danceMoves returned `spin: P.spin * dk` — a turn is continuous only because a FULL turn equals none, so a scaled turn landed at 2π·dk and the move's rest SNAPPED the heading back by 2π·(1 − dk) in one frame (1.97 rad) — the whole rig, arms included | the spin is not faded (a turn underway always lands); the song's end still softens the arms, sway, dip + bounce. The check itself unchanged | dance-arms.test.mjs (every dancer, both kinds, the energy path: a finer step always shrinks the largest step); motion + people + streetparty + party green locally; the cloud's own ~20-fps run on the push decides |
| A CALL (the context 'interrupted'): the station on THE DIRECT PATH at its place — at 8.1 vs 4.42 | cloud, harbor `wild` job, group `stations` (ded51c4d — this pass's second push) | a REAL bug: the direct path's cue (party-music.js partyCue / stationCue) PRE-STARTED the next song at 0 in the current one's last 6 s — before its turn on the server clock (cueMusic can't delay a start); the call landed 3.7 s before a song's end, so this phone played the whole next song 3.7 s ahead of every other phone (THE RADIO: every phone the same moment) | ONE pure cue, `core/party-deck.js#cueOn`: the timeline's own song at its own place (a short in-step tail instead of an early start); the song that just ended here still moves on | tests/station-cue.test.mjs (every moment over 2,000 s · the cloud's 3.7-s case · prev); stations + partysync + music + party + dock + mediacut green locally |
| NO LIGHT FRAME: "a planted white layer is NOT CAUGHT" | cloud, harbor `city` job, group `load` (5e510d0f — this pass's third push) | the check's own CONTROL raced the clock: its white layer was removed 60 ms of WALL time after it went in; on a busy runner no frame was presented in that window, so the layer was never on screen to catch | the planted layer stays until two frames have been drawn with it (two requestAnimationFrame turns) + 60 ms — the detector unchanged | load 3 × locally (below) |
| … paused −1 ms after the cut — "media after the ramp: all paused", then "voice victory3 PLAYING" | cloud, harbor `audio` job, group `mediacut` (4e041215 — this pass's fourth push); LOCAL 1 of 6 | a REAL bug: the leave's cut paused every voice, but nothing kept a song from STARTING AGAIN while still left (a blur — before the page hides: iOS's app switch): music.js#apply checks hidden / hushed / resting, not the cut, and every play (the watchdog, a re-drive) goes through playEl | `engine.js#leftCut` + playEl holds every SONG element's play while the cut is on (silent activation blobs still play); the page back = the cut off + heal() → the song goes on | mediacut 8 × locally + the whole `audio` job + audio-leave.mjs (below) |
| THE DELAY: reopening INSIDE the countdown cancels it — "ran out +1" | cloud, harbor `city` job, group `panel` (d0a4e625 — this pass's fifth push) | the case set itself up through the ☰ menu (open + its settle animation + the ADMIN row + the sheet), which STILL outran the 5-s countdown on the cloud (CITY A already moved it 3 → 5 s; the product's delays are 0 / 3 / 5) — the countdown ran out before the reopen, so no cancel happened to judge | the reopen goes through the panel's own `open()` — the SAME code the ☰ row calls, where the cancel lives (remote-panel.js#open); the ☰ route is the group's other reopens; the check unchanged | panel 3 × locally (below) |

**THE SUN TAKES A STEP (Dec 26; `kit/calm-sun.mjs`, `tests/calm-sun.test.mjs`):** the city re-bakes, rightly, when the sun climbs one step. The harbor's `load` weather checks pinned the hour (10 am) and kept
the real minutes; on Dec 26 the step fell at 10:41:26, 3 s after the page's reveal: "0 changes after" was red. The clock is pinned to a whole minute with no step within three minutes of it now. A test that
pins a clock pins the MINUTE too.

**A FIXTURE THAT PICKS A WINNER ASKS THE GAME'S OWN RANKING (Dec 27; `server.test.mjs`, SIDEWAYS — THE HOLD):** its road comes from the clock, so once in a while the two honest bots end on the same number of
corners. The rule: the one there first. The test took GREAT whenever they were equal: red, though the server was right. It uses `logic.js#standings` now. It also looks for a road the held ace WINS: on a road he
lost, the held-winner check was skipped without a word.

**A guest is not the door, and ALICE is not always the host (Dec 26):** a pixel count on the live city holds everyone who walks through it, and one late frame doubles their step: hold the people out of the
picture and step the thing by drawn frames (harbor `doors`). A case about THE HOST asks the database who that is first: a host whose heartbeat did not arrive for 10 seconds has been replaced, rightly (`e2e-presence.mjs`, "WHO TOOK THE ROOM").
A count of live canvases asks the browser to collect first (`HeapProfiler.collectGarbage`, harbor `longnight`): what is left is held, the rest was only waiting.

## THE DEPLOY WATCH (THE NO-RED PASS, Dec 10) — a tagged push always deploys
Twice Vercel never processed a TAGGED push to main — no deployment, no status on the commit, not even "Ignored Build Step": da1e9a48 (FREEFALL F2,
Nov 26) and f9aeea6e (THE SMOKE FIX, Dec 10 — it went live only inside SIDEWAYS' hotfix push, aecb5aa7). The repo's gate is right both times
(vercel.json's `ignoreCommand` on those messages says BUILD); the push event was lost on Vercel's side. `.github/workflows/deploy-watch.yml` runs
on every push whose head message carries the harbor / ci / deploy tag (the same three as the gate — `tests/workflows.test.mjs` checks they match),
waits up to 8 minutes for the Vercel status / a Production deployment of the head commit, and if none: calls the repo secret `VERCEL_DEPLOY_HOOK`
(a Vercel deploy hook on main — the owner's to make, docs/launch.md) and confirms the live build (`GET /api/log` → `{ v }` = the commit's first 7),
or — without the secret — goes RED naming the commit. A red deploy-watch is the next pass's GROUP 0: push an empty commit tagged deploy.
**The live commit, any time:** `curl -s https://www.neonspeakeasy.com/api/log` → `{"v":"<7 chars>"}` (a read — never a room, never a player).

## Testing
- **THE VAULT 1A** (docs/vault.md): `node --test tests/vault.test.mjs` (pure) · `node --test lab.test.mjs` (in `tests/integration`, the
  emulators: THE CARD LAB's marks — owner only, audited, the export; in the cloud's tests job) · the harbor `vault` group (the `audio` job:
  the lab's 10 items on ONE canvas, the marks, 8 legendaries at 4× CPU = 60 fps on the real compositor, on-screen only, reduced motion) ·
  THE VAULT 2C: `tests/vault-2c.test.mjs` (unit) + `tests/integration/vault-2c.test.mjs` (/api — the 12 sign-up shapes granted + back-filled + worn,
  a mark's version); the harbor `vault` group adds THE LAB 2.0 (`vault-preview.html?marks=old|done&filter=&face=full&fd=1`), the badge slots at
  390 / 402 / 430, ONE EMBLEM SYSTEM by finger, the profile's order, THE WRONG DOOR (made-up paths at 390 / 402 / 430 / 1440); the bench's `nogem`.
  THE VAULT 2B: `tests/vault-2b.test.mjs` (unit) + `tests/integration/vault-2b.test.mjs` (/api on the emulators — member numbers, the dev cards,
  the seasonal grant); the lab preview's `&sheet=1` (EMBLEMS / GLOWS tabs: a contact sheet), `&wear=emb2,glow` (the busiest 2B mix), the
  profile preview's `&dress=1&tab=emblem` + `&dev=1`; `shots.mjs --page … --el <selector>` scrolls an element into view + crops to it (a slot
  on the shared effect surface draws only ON SCREEN — a full-page crop below the fold shows it blank).
  `tests/integration/vault-preview.html` (the lab without Firebase; `&view=full`, `&full=<card>`, `&diag=…`, `&fx=2d`) · THE VAULT BENCH `node tests/integration/vault-bench.mjs "<chrome>"` (A FULL LOBBY at a CPU slowdown, each cost off in turn — VAULT 1B; 2A: `WEAR=emb,glow` puts the samples' emblems + glows on the strips, `WEAR=<emblem id>` one on all 8) · the lab's `&view=emblems|glows` · shots.mjs `--page … --wk` (THE VAULT 2A: the page in WebKit as an iPhone, @3) · `tests/integration/program-preview.html` (THE PROGRAM's real paint, `?at=&filter=`) · shots.mjs `--page <url> --crop XxYxWxH --every ms --count n` (a
  close-up burst — judge a strip MOVING) + `--scrolls N` (a page that scrolls inside its own box) + `--js`.
- **GitHub checks** (`.github/workflows/tests.yml`, Oct 2026): **since SP6 (the owner's CLOUD MINUTES, Oct 27 — Pro's 3,000 a month went at
  ~400–600 a day when this ran on every push) only a pass's FINAL push runs it**: a push with **`[ci]`** (a game / app pass) or **`[harbor]`** (a City 2.0
  pass) in one of its commit messages — whatever the push touched, docs-only included (FR6 FIXES A, G5: no path filter on push any more); pull requests and `gh workflow run tests` always run; any other push shows a skipped run (0 minutes; it never
  cancels a full run in flight — a newer full run cancels an older one). The build machine (THE MINI PC, below) runs `node --test tests/*.test.mjs` before every push. Budget
  ≈ 95–105 billed cloud minutes a pass (THE SPEED PASS — FR6 G8's real count: this workflow ≈ 8–10, the harbor's 15 jobs ≈ 85–95 billed; a re-run costs one job). It runs the unit tests (in FIVE parallel shards since Dec 7 — THE UNIT SHARDS: `node --test --test-shard=N/5`; one 4-core runner went past its 10-minute ceiling at SIDEWAYS P4C, the seed sweeps + match sims ≈ 40% of the suite's CPU, and five runs were cancelled unread),
  and beside them TWO emulator jobs (THE SPLIT, Dec 22 — the one job took 24 min 56 s of its 25): **`api`** = the rules tests, every `/api` suite, the room races (no
  browser; ≈ 8 min of its 20) · **`browser`** = the smoke test, the no-WebGL guest, fix-pass, one PRISM DROP match, CONN + presence with headless Chrome (24 min 31 s of
  its 25 on Dec 26: room-doors, ≈ 5 min there, moved to the **`solo`** job, ≈ 10 of its 20). The one list of what each runs: `tests/workflows.test.mjs#CLOUD` — a suite added to `tests.yml` is a line there too. They run **next to** the Vercel
  deploy, never in front of it; a failure is a red ✗ on the commit (and an email). (Since Oct 27 Vercel itself deploys only a push whose LAST
  commit carries `[harbor]`, `[ci]` or `[deploy]` — `vercel.json#ignoreCommand`, CLAUDE.md → Testing.) The smoke
  test's screenshots are attached to a failed run. Nothing there needs a secret. `gh run list` / `gh run watch` from the terminal.
- **THE MINI PC — THE BUILD MACHINE** (THE MODELS PASS, Oct 30; the laptop retired): Beelink SER8, Windows 11, 32 GB, Node 26, Python 3.12
  (+ `~/.cache/neural-arcade/pyenv`), Java (Temurin 21) — the emulators run locally. **Before every final push, locally:** `node --test tests/*.test.mjs`
  (≈ 75 s) → `node --test rules.test.mjs` (≈ 27 s) + `node --test server.test.mjs` (in `tests/integration`, on the emulators) → the smoke test
  (`GAMES=…` after touching a shared file; `GAMES=cipher` ≈ 38 s) — and EVERY `tests/integration/*.test.mjs` (FR6 FIXES A: the cloud's tests job runs
  sightings / progression / lab / vault-2b / vault-2c too; a pass that ran only rules + server.test met a red cloud) → for a City 2.0 pass THE FULL `e2e-harbor` suite (time + peak memory: the pass log,
  docs/harbor/passes/models.md) — so the cloud run confirms, never discovers. Start the emulators (`npm run emulators` in `tests/integration`) and
  `node scripts/serve.mjs --emu` in the background first. **Restart it after touching `api/`** (FR6 FIXES A: `serve.mjs` caches each `/api` module on its first call — a server started
  before an `api/` change serves the OLD code to every E2E; the static files are re-read each load, so only the /api checks go stale). **Nothing else heavy beside the full suite** (a SwiftShader model bake + shot bursts next to
  it made every group time out on "the harbor baked" — MODELS). **The sandbox:** browser tests run outside Claude Code's sandbox (its private AppData
  copy can't launch Chromium) — the uncommitted `.claude/settings.local.json` excludes `node tests/integration/e2e-*`, `shots.mjs`, `title-perf.mjs`,
  `pixdiff.mjs`… from it (run them from the repo root with those paths). Chromium: `C:\Users\benja\AppData\Local\ms-playwright\chromium-1248\chrome-win64\chrome.exe`. winget's msstore source fails a cert check — install
  from the winget source.
- **THE TEST BROWSER — SILENT + 60 FPS** (ATM-A, Oct 31): every browser script imports puppeteer from `tests/integration/kit/puppeteer.mjs`, never
  `puppeteer-core` (`tests/test-browser.test.mjs` greps for strays). Its `launch()` adds the flags every run needs: **`--mute-audio`** (the owner: the
  city's sounds came out of the mini PC's TV + soundbar during a pass — Web Audio still runs, the audio checks read the page's own state / analysers) and,
  on Windows, **`--disable-gpu-compositing`** — **THE 30 FPS FIX**: the mini PC drives its TV at **4K / 29 Hz** (`Get-CimInstance Win32_VideoController` →
  CurrentRefreshRate 29), and Chromium on Windows takes its frame clock from the primary display's vsync EVEN HEADLESS (a plain rAF counter: 33.4-ms
  frames, ~28.5 fps — with or without `--enable-gpu`, SwiftShader, the new / old headless, the no-throttle flags). Software compositing runs on Chromium's
  own 60 Hz clock (16.7-ms frames) while WebGL stays on the Radeon 780M; `--disable-frame-rate-limit` only reached ~52 fps unpaced. Proof: the rAF
  counter 60.0 fps, `ONLY=perf`'s calm load + the battery's 60-fps moment PASS locally (they failed on every build before). Skipped when a run asks for
  the GPU on purpose (`--enable-gpu`, `GPU=1`) or `VSYNC=display`; Linux (the cloud) is untouched. (Setting the TV to 60 Hz would also fix it — the
  owner's call, not the tests'.)
- **THE GPU PIN** (SHELL 2.0 B1 Group 0 — SHELL 2.0 A's local run had NO WebGL2: the fireworks + every speed check red, 18 in all). NOT the driver
  (the Radeon 780M's 32.0.12019.1028 from Oct 2024, unchanged; the Nov 5 updates were Defender signatures): the mini PC RESTARTED with NO DISPLAY
  attached (the TV off — every monitor `Present: False`), so Windows lists the **Microsoft Basic Render Driver** first and ACTIVE; Chromium's GPU
  process crashed on it until it gave up ("GPU access is disabled due to frequent crashes" in chrome://gpu → WebGL disabled outright). The Radeon
  is still there as the second adapter, so `kit/puppeteer.mjs` asks chrome://gpu ONCE PER BOOT for the first non-Microsoft adapter's LUID (cached in
  the temp folder as `neon-gpu-<boot>.json` — a LUID changes every boot; `pickAdapter`, unit-tested) and adds **`--use-adapter-luid=<hi,lo>`** —
  nothing when a real GPU is already active (the TV on). With the pin and the GPU compositor in use (the real-compositor calm load, `GPU=1`) it also
  adds **`--disable-direct-composition`**: without a display, DirectComposition presents through DWM at ~20 Hz (51-ms frames on 8 ms of work);
  the plain swap chain runs 15.6-ms frames. `GPU_LUID=off` skips the pin, `GPU_LUID=<hi,lo>` sets it. **Check it: `node tests/integration/gpu-check.mjs
  "<browser>"`** (WebGL / WebGL2 + the renderer string + chrome://gpu's feature table; exit 1 on no WebGL2 or a software renderer) — run it first
  whenever the speed checks go red together. Proof: `ONLY=perf` 12/12 with the TV off (the calm load tier 2 held, the guard 0.45–0.56×). A dummy
  HDMI plug (a 4K headless display emulator) would make the machine look like it has a display — no longer needed for the tests.
- **THE CLOUD's WebGL** (THE CLOUD'S REDS, Dec 17 — harbor `models`' "WebGL2: false"; SIDEWAYS — THE RED CLOUD's smoke): the runner has NO GPU and
  Chrome 158 allows its software WebGL only with `--enable-unsafe-swiftshader` once its GPU path is off — a runner whose GPU process came up
  "Disabled" had no WebGL at all, by luck of the launch. `kit/puppeteer.mjs#testArgs` ALLOWS the fallback on the cloud (Linux + CI):
  `--enable-unsafe-swiftshader` for every test browser (a no-3D launch — `--disable-3d-apis`: e2e-sideways-nogl, the smoke's `NOGL=1` — keeps
  none). **NEVER `--use-angle=swiftshader` there:** it puts the COMPOSITOR + every canvas on SwiftShader too — run 49994070288: 8 drawn frames
  in 4 s, "the harbor baked" timeouts, 5 jobs red (`tests/test-browser.test.mjs` refuses it). The harbor suite's `CHROME_ARGS="…"` adds flags
  locally; the cloud's browser here = `VSYNC=display CHROME_ARGS="--disable-gpu --enable-unsafe-swiftshader"` (no GPU, software
  compositing, SwiftShader WebGL — harbor street 103/103, people at the same timings as without the flag); `CHROME_ARGS=--disable-gpu` alone =
  the dead-GPU red ("— no webgl2"). **A GPU-PATH MEASURE ASKS `{ softGL: false }`** (THE CONFIRM, Dec 17): the vault's speed loops measure
  the REAL GPU path; on the fallback the 2-core runner drew them in software ("GPU at tier 2 3×, 119 draws", 4–14 fps, 11–50 s a measure vs
  ~6 s on 2D) and harbor `audio` ran into its 15-min job cap in three runs running — every check passed, the job "cancelled" (NOT fail-fast:
  `fail-fast: false` — a "cancelled" job with no red beside it is its `timeout-minutes`). The beelink can't show the slowness (two pinned
  cores still draw SwiftShader fast) — the cloud's per-group seconds are the measure.
- **THE DISPLAY CHECK** (SHELL 2.0 B2 — the owner, Nov 5 12:58 pm: NO dummy plug). The two VAULT lobbies measured on the REAL compositor (the
  frames a screen would show — `launchReal`) are slow with no display attached whatever the page does (DWM presents display-less). They ask
  `kit/puppeteer.mjs#displayAttached()` first (Windows' present monitors: `Get-PnpDevice -Class Monitor -PresentOnly`; `DISPLAY_ATTACHED=1|0`
  overrides): attached → they run exactly as before; none → their rule half is checked and the speed half is **SKIPPED with the reason "no display
  attached (a no-screen boot)"** (`harbor-e2e/kit.mjs#skipNoDisplay`) — never a fail, never a silent pass. The suite's last line counts them apart:
  `checks N/M passed (of them X ran + passed · K skipped (no display) · J skipped (on CI))`. Pure verdict `displayVerdict` (tests/shell-b2.test.mjs).
- **A FLICKER, MEASURED** (SHELL 2.0 B2): `shots.mjs --cast <ms>` saves every painted frame; `tests/integration/cast-flicker.mjs "<browser>" <dir>`
  cuts each frame's sky into a 12 × 4 grid and reports the frame-to-frame jumps + the FLICKERS (a cell that jumps and comes straight back).
- **THE LINK-PREVIEW IMAGE**: `node tests/integration/shots.mjs "<browser>" --preview --city 2 --scenes og=2026-06-12T22:30 --sizes og --idle` →
  copy to `assets/og.jpg` (1200 × 630, JPEG ≤ 300 KB — og.png is gone) + bump its `?v=` in index.html. /board's: `node scripts/seed-og-board.mjs` (made-up rows on the emulators) → `node tests/integration/og-board-shot.mjs "<browser>"` → `assets/og-board.jpg` + its `?v=` in board.html (FR7 FIXES B).
- **THE 20-CYCLE MEMORY CHECK reads the heap WITHOUT V8's compiled code** (ATM-A — `harbor-e2e/kit.mjs#heapNoCode`): heap snapshots at cycle 2 vs 20
  showed +6.2 MB of JIT code (1,098 InstructionStreams — it grows with how long + how fast the page ran: +4.3 MB here, +6.4 in the cloud on the same
  build) against +0.35 MB of JS objects; the check takes a snapshot (a full GC first) and counts every node but `code` — objects, strings, closures,
  the DOM, Blink's objects — under the same 6 MB limit; the message prints the compiled code apart.
- **THE HARBOR IN THE CLOUD** (`.github/workflows/harbor.yml`, Oct 24): the WHOLE
  `e2e-harbor.mjs` (`SHOTS=0`, on the emulators) on GitHub's machines. **The rule (PART 8P, the owner's 2,000 monthly minutes — the repo is
  PRIVATE): it runs only on a pass's FINAL push** — a push with **`[harbor]`** in one of its commit messages (`CITY 2.0 PART 8P: … [harbor]`)
  — **whatever it touched (FR6 FIXES A, G5: the old `paths:` filter judged the WHOLE push's diff and created NO run when nothing matched,
  before the tag was read — LOBBY 2.0 B's tagged final push was one docs commit and never ran; `tests.yml`'s `paths-ignore` had the same hole.
  Now neither workflow filters a push by path: the tag on the TOP commit (as Vercel reads it) or on any commit of the push decides;
  `tests/workflows.test.mjs` evaluates both files' own `if:` expressions against simulated pushes)** — or by hand: `gh workflow run harbor` (Actions → harbor → Run workflow), `gh workflow run
  harbor -f job=street` for one job. A mid-pass push without the tag shows a SKIPPED harbor run (0 minutes) and never cancels a full run in
  flight; a newer full run cancels an older one. The quick `tests` workflow (unit, rules, `/api`, smoke) runs on the same `[harbor]` push (and on `[ci]`).
  - **4 parallel jobs** (the matrix `audio` · `show` · `city` · `street`; each job's groups in **`tests/integration/harbor-jobs.mjs`**,
    run in order in one process with `JOB=<name>` — the same command works locally): audio = music, flags, harbor, dock · show = neon,
    party, sky, life (FP3b: real doors + the dance circle) · city = core, skyline, water, load (FP3a: THE LOAD GATE — the reveal through two bar changes), then panel + perf (the
    two serial groups, last) · street = speakeasy, windows, sounds, people, motion (PEO: the people's motion — a 12-s rig trace of the afternoon + the dance circle); promenade sits in `city`. Each job has its own emulators + its own npm / emulator caches; a failed job attaches `harbor-results-<job>`. **A red job →
    "Re-run failed jobs"** re-runs that job alone (≈ 4 min), never the whole suite.
  - **THE FILES** (NIGHT-B Group 0): `e2e-harbor.mjs` is the entry point + the runner (the same CLI + env); the shared harness (`ok` /
    `okT` / `okF` / `skipCI`, `open`, `waitFor`, `tap`, `harborUp`, `G()` + `GROUPS`…) is `harbor-e2e/kit.mjs`; each cloud job's groups
    live in `harbor-e2e/<job>.mjs` (a helper only one job uses stays in its file; one a second job needs moves to the kit).
  - **THE STREET PARTY** (NIGHT-B): `ONLY=streetparty` (the `city` job, ~60 s — Sat Oct 24's conga break joined ~55 s in, `&force=dance&dance=bounce`,
    a Thursday without, THE STAGE LIGHT's falloff, the crowd's sounds); unit `tests/harbor-streetparty.test.mjs` + `harbor-tables.test.mjs` +
    `harbor-solids.test.mjs`; title-perf's `sp-peak` / `sp-break` / `sp-break-stage` scenes; the phone bench's `party-break` scene.
  - **NIGHT-C**: `ONLY=partysync` (the `perf` job, ~55 s — two phones on Saturday's party night each within ~100 ms of the server clock's
    timeline, the conga break starting on the song the phone hears, three live phones (the panel's PARTY) + a late joiner within ~50 ms;
    unit `tests/party-deck.test.mjs`) · `ONLY=heli` (`perf`, ~57 s — the night + the day patrol, up over the crowd as the conga starts, its
    pool on the dancers swept on the beat, off past the edge after the song; unit `tests/harbor-heli.test.mjs`) · `ONLY=roofcrisp` (`audio`,
    ~28 s — the roof signs at 3.00× on a 3× phone, their luma within ~12 % of the city's own, rain → the city's copy) · `ONLY=quietbuilding`
    (`show`, ~20 s — the parked rooms + their mix, no moment in them, out one by one by 1:40, a party night / the day unchanged, Monday's
    upper middle parked, the live windows at 3×; unit `tests/harbor-quiet.test.mjs`) · e2e `people`'s A REAL ZEBRA (five bars, each gap
    about a bar deep). The music group's direct-path checks run with `&force=no-party-sync` (they drive this phone's own player); title-perf
    `nc-night` (the quiet building + both crisp layers at 3×) + `nc-break` (a forced break with the helicopter).
  - **SKY-A**: `ONLY=heli` adds the break flight's checks (never in front of a sign, low over the water, drifting, the canvases hold, the patrol's
    two loops) · `ONLY=partysync` (no own-player start on a synced night) · `ONLY=legends` (the new `legend` cloud job: the F-22 chase on the
    model — a vic + the bank; the TR-3B's full-res overlay at 3× + its lights on the world + TOOLS → TR-3B SOFT; a normal night never fetches
    the jet) · `ONLY=blackbird` (`legend`, ~50 s — the tell, above the sign under the buttons, the cone + ring, the overlay gone after, the
    chase across the dark sign, the watcher's reward, a solo sighting at its time); unit `tests/harbor-blackbird.test.mjs` (+ the legends'
    registry) + `harbor-heli.test.mjs`; title-perf `sa-break-noheli` (`--vs sp-break`: the helicopter's own cost) + `sa-patrol`; the phone
    bench's `blackbird` scene (+ `party-break` / `tr3b` now carry the helicopter / the chase's Blackbird). `shots.mjs --crop heli`.
  - **THE MODELS PASS**: `ONLY=mothman` (the new `models` cloud job, ~30 s — perched from a link within ~5 s of the reveal on the needle's tip, his own overlay at the phone's dpr, two red eyes, the leaving: the needle's dark stutter + the glide, the overlay gone; an ordinary night never fetches his sprites; unit `tests/harbor-mothman.test.mjs`) · `ONLY=boxer` (`models`, ~80 s — + THE BAG STAYS IN ONE SPOT, facing away from it in the air + toward it at the bag, it swings, the rest's SIT) · `ONLY=speaker` (`models`, ~10 s — two pages on one station + SPEAKER DELAY 150 ms → that page ~150 ms earlier) · `ONLY=heli` (its 4th page: the baked model, the near pass ≥ 55 pt, the turn toward us on a stop, no stop behind the speakeasy, the searchlight's steps < 0.25 rad) · `ONLY=panel` (+ a forcing link keeps its own `&force` while EVERYONE is on) · `ONLY=freeze` (a link's legendary `link.lead` 2.5 s after the tap); title-perf `mm-perch`; the phone bench's `mothman` + `patrol` scenes.
  - **A NEW GROUP** (`G('people', …)` in its job's file, `harbor-e2e/<job>.mjs`) goes in exactly ONE job in `harbor-jobs.mjs` (the lightest by its `SECONDS` table) — until it does,
    `e2e-harbor.mjs` refuses to run (even with `ONLY=`) and `tests/harbor-jobs.test.mjs` fails in the quick workflow, so no group is ever
    skipped silently. A new JOB: a key in `CI_JOBS` + the same name in harbor.yml's matrix list + the Run-workflow options (the test checks).
    A local no-ONLY run (`SHARDS=2|3|4|5`, the default 4 since PERF-A: ~21 min on the mini PC, nothing timed out) spreads the same groups over its shards by `SECONDS` (`localShards` — the cloud's REAL per-group seconds since PERF-A; a new group: its first cloud run's seconds), then panel + perf (perf in its own child with the GPU locally — GPU=1: the TV is 60 Hz; CI / an explicit GPU or VSYNC keeps the old way).
    THE UNIT SUITE's wall time is its slowest FILE: harbor-people.test.mjs was split into six (PERF-A — 83 → 30 s); keep a new test file under ~15 s.
    pixdiff.mjs works again (PERF-A: puppeteer's Uint8Array screenshots) + scenes christmas / fog / fog-party / mist.
    SCHED: `--pin` freezes the page's Date.now at its load (the clock-driven signs hold: an A-A noise floor ~0.03 % at night — the
    no-look-change proof for a refactor) + scenes rain / snow. THE GOLDEN TABLE: `node scripts/sched-golden.mjs` (compare; `--raw <system>`;
    `--write` only before a move or when a pass changes the schedule on purpose — say so) + tests/harbor-sched-golden.test.mjs. THE SCHEDULE
    SIM: `node scripts/sim-sched.mjs` (a year of the showcase per dial level; tests/harbor-showcase.test.mjs).
    **PERF-B — THE OVERHEAD**: the `windows` group's 28 blocks run 3 pages at a time (`WIN_POOL=3`; `WIN_POOL=1` = the old serial order) — the 8
    that time FRAMES (the toast's 60 fps + arm steps, the walk-in, the tango, the TV's flicker, the boss late, the cash, PLAY ALL) run alone after the
    pool; a failing block logs `FATAL [windows:<slot>]` and the rest still run. Locally 280 s (the cloud's 446 s was the suite's critical path).
    No fixed waits for conditions: `harborUp(p); await settled(p)` in the windows file (wild + holiday keep their 1.5-s pause: it also covers the lazy holiday dressing + the weather's blend, which `settled()` doesn't — the cloud proved it, PERF-B), the legends' UFO trace waits for its condition (the
    UFO gone + ≥ 3 walkers back, ≤ 52 s), the music group's stuck checks wait for `health.stuck`. The cloud: the perf group's frame-pacing loop
    (warnings only) skipped on CI (`ON_CI` — it runs on the mini PC), the smoke's watch 8 s a game (`WATCH_MS`), `npm ci --no-audit --no-fund`.
  - **WARNINGS, not red** (on `CI=true`, or locally `TIMING=warn`; `TIMING=strict` makes them hard again): `okT` — pure speed (frames
    drawn in a window, a bake finished in time, a sound's peak in its window, the punch after a return, the pole's turn rate, the scene
    reading PULSE STRENGTH's flag within 3 s, the frames drawn after a return); `okF` — **known-flaky pixel probes** that failed once in the
    cloud and passed the next run with the code unchanged: THE WALL-WASHERS' hot spot, the water's seam-light limit, the O's flutter landing. The half of each that proves the rule
    stays hard (no plain red on the pole, the water strips on whole rows, every letter keeping its core, the loop restarting after a
    return, the slider + flag + status). Each warning is a `::warning::` annotation on the run and a row (kind + check) in the job's
    summary page; the log says `WARN … (a timing|flaky check: a warning on this machine)` and `checks N/M passed · warnings K`. A red
    cloud run always means a real problem; a warning that repeats in two passes is worth a look.
  - **Minutes:** the old single job was 10–14 min a run (≈ 100 billed min on Oct 24 alone, 9 runs). Now ≈ 4 parallel jobs × ~4 min
    (≈ 3 min of tests + ~1 min of setup each; billing rounds EACH job up to a whole minute) ≈ 16–20 billed min for a full run — but only
    on the final push, ~4–5 min of wall time, and a re-run costs one job. (The quick `tests` workflow is ≈ 8 billed min a push: unit 1 +
    integration 5–6, each rounded up.)
  - After pushing: `gh run list --workflow harbor` → `gh run view <id>` (the jobs) → `gh run view <id> --log-failed`, or the summary page.
    GitHub's 2-core machine is slower than the mini PC: a timing check that passes here and fails there waits for its condition (never a
    longer fixed sleep).
- **What a phone loads + errors from phones:** `node e2e-loading.mjs "<browser>" ./shots-loading` (≈ 1 min): the title links no
  game stylesheet; a game's sheets load with its screen, in the old cascade order; the lobby warms them; an error thrown in our code
  reaches `errlog/` once, noise doesn't, two phones share one entry.
- **The title city's looks** (LIVE WEATHER, birds, the street — docs/title.md): `?when=…&tz=…` + `&wx=clear|clouds|overcast|fog|drizzle|rain|storm|snow|sleet|freeze` + `&force=lightning,geese,swifts,pigeons,heron,train,steam,rush,eclipse`; previews never use the live weather. `&force=no-clouds,no-road,no-birds,no-rain` switches parts off for performance checks. `e2e-title.mjs` runs at a fixed autumn night (the sign checks) and measures frame pacing at a fixed afternoon: at night the top tier is heavier and a 4×-slowed CPU steps down a tier there, as designed (measured the same before and after LIVE WEATHER). Anything under the dock's glass (backdrop blur) must not render when unused — an invisible animated layer there cost 80 ms frames.
- **CITY 2.0 — THE HARBOR** (`docs/harbor.md`, `?city=2`): `node --test tests/harbor.test.mjs` (the camera + layout at six sizes, the
  lane rects, the stateful scheduler: no pop-ins, anchors, density; Part 2: the corridors vs the whole silhouette, the dense base, one
  skyline on every phone, the wheel, the word faces, the light timeline, the font; Part 3: the word faces uncovered, every game's sign + its spot clear, tonight's pick, the outlines' palette + faces, the tubes, the scroll; Part 4: the outlines' Deco contours + fins, the icons ≥ 19 pt + the clear centre + the construction tower's spot, the water's band at every size; Part 5: the roof signs on the word towers (under the limit, out of the corridors), the wheel's feet on the pier platform, the boats on the clock — never through the pier, the taxi across the whole width, day / night per cycle, the far boats phased against docked Rosie; NEON PASS 3: the palette (≤ 3 colours a building, almost every building lit, neighbours contrast, warm near / cool far), DEPTH (4 steps), the blade's letters ≥ 10 pt, THE PARTY SHOW (scenes, steady buildings, never strobe-like, tiers, drops), the everyday motion, the night's colour stages, the burnt-out letter; THE PREVIEW PANEL: the registry ↔ every `force.has(…)` in the code, validation, the flags, the sun's times, holidays); `node e2e-harbor.mjs "<browser>" ./shots-harbor` — **GROUPS (NEON PASS 5):** `ONLY=core,flags,skyline,neon,water,harbor,sky,party,panel,dock,perf` (comma-separated) runs those in one process (while working: only the groups the task touches, ~30–70 s each); with no ONLY the independent groups run in **3 parallel shards** (`SHARDS=1|2|3`, child processes, each its own browser — the same checks), then `panel` (it writes the shared `city2/live` node) and `perf` (CPU-throttled) alone; the full suite once before a commit (223 s → ~190–200 s on a busier laptop, 87 → 99 checks). `party`: the owner's iPhone view (every tower's sky beam behind the sign, the rotating palette, the motion share at phone size, half-time, the NEON logo's punch, a 30 Hz phone keeps its tier); `panel`: JUST ME live, EVERYONE via `city2/live` on two phones in sync, a link's own flags win, the JUST ME chip + ✕, PARTY ON by day = the party link, every sky event fired from the panel appears. **WebKit:** not runnable on this machine (Playwright's WebKit install fails) — docs/harbor/passes/neon-pass-5.md (≈ 2 min, emulators: load + every flag, never saved, a normal visit
  untouched, HOST / JOIN / the knock, `city=2` kept in the URL through a refresh, the lanes vs the real sign, `setTier(1)` never blanking the stage, the tagline fading with nothing moving, a word + the searchlights, Part 4: the water live (rows, columns), calm vs windy, the HOTEL's red in the water, the hooks, golden's sun path, day glints, tier 0's still mirror, cleanup pass 1: a calm night drawing ~30 frames a second, a hidden page drawing none and resuming at 60, Part 5: the tagline resting with the dock and back on a tap, the wheel's feet on its platform, the boats at night + the taxi keeping 60 fps, the lighthouse's 3-tap spin, the roof signs' beacons, frame pacing at 4× CPU vs the 8 ms budget, 20 title ↔ setup cycles' memory); the look:
  FP3a — THE LOAD as a burst on a phone's network: `node shots.mjs "<browser>" --city 2 --safe --scenes day --sizes 402x874 --load --net 3g
  --cpu 4 --every 300 --count 24` (`--load`: the shots start at the navigation itself; `--net 3g|4g` a cellular network, a fresh
  context = no cache; `--cpu N`). (THE POLE's party colours are a hard check again since FP3a: the probe was on the glass's LED core.)
  `node shots.mjs "<browser>" --preview --city 2 --safe --sizes harbor --scenes day,golden,night,party,rain,snow` (`--crop stage|skyline`,
  DT2 — THE CLOUDS without the title: `tests/integration/clouds-preview.html` (every kind in every light on the real layout, no Firebase: `?looks=morning,noon,cloudy,golden,sunset,dusk,dawn,blue,night,party,overcast&cover=0.55&z=2&res=3`), shot with `node shots.mjs "<browser>" --page "tests/integration/clouds-preview.html?looks=noon,golden" --sizes 1700x1100 --name clouds` (`--page`: any page of the site, full length, once its body has `data-ready`); a frame burst of the drift: `--scenes d-clouds --qs speed=30 --every 1500 --count 4`. THE DAY PASS: the scenes `d-morn,d-noon,d-aft,d-golden,d-clouds,d-overcast,d-night,d-party` (Oct 22: day vs night side by side) + the crops `skyl3,skym,skyr3` (the skyline's thirds), `--qs "force=tired&letter=O"`, `title-perf.mjs --scenes np-clouds` (a cloudy day); `--qs grid=1`, `--qs "tagms=500"` to see the city without the tagline, `--qs "force=spell&text=2027"`, `force=searchlights`, Part 3: `--crop skyl,skyr,logo` close-ups, `--qs "force=neon-party"`, `force=anchors`; Part 4: `--crop water` + the scenes `calm,windy,moon,sunset`, `&wind=<m/s>`, `force=no-water`; Part 5: `--crop wheel,lighthouse,rosie,harbor`, `--every 1000 --count 8` (a burst: the beam turning, the taxi, the wakes), `--qs "wx=fog"` (the beam at its widest), `force=taxi` (crossing non-stop), `force=wheel-scheme&scheme=halloween`, `force=beam-green`, `force=rosie-lights&scheme=parade`; when a boat is where: core/harbor-boats.js#boatAt; Part 6a — THE EVERYDAY SKY: `--crop sky` + the scenes `sky-day,sky-night,sky-golden,banner,skywrite,skytype,helicopter,helicopter-day,balloons-dawn,balloons-dusk,gulls,geese,swifts,moonrise,harvest,crescent,crescent-dawn,eclipse,aurora,drones,drones-launch,drones-text` (each forced piece; a scene's own wait), the flags in docs/harbor/passes/part-6a.md); the games' tube logos: `tests/integration/logos-preview.html`; 8P — THE PEOPLE's figures without the title: `tests/integration/folk-preview.html?light=day|night|gold&scale=2&season=…&party=1&rain=1` (a walk cycle per look, the jog, every pose, arm in arm — `--page "tests/integration/folk-preview.html?light=night" --sizes 804x1060 --name folk`); the people in the city: `--qs force=line&n=6`, `force=bus`, `force=no-people`, `force=hushsign&hush=JAZZ`; cost per scene + tier for either city: `node title-perf.mjs "<browser>" [--city 2] [--scenes party,night,day,golden,show,neon,np-party,np-night,np-day,np-golden,np-windy,nw-night,nw-party,nw-neon,h-night,h-day,h-worst] [--cpu 4]` (np- = without the planes; nw- = also without the live water, a before / after; h- = Part 5's harbor with the taxi crossing non-stop, h-worst = the neon's party + searchlights + a word + real fog; one piece off at a time: h-nb (no boats), h-nw (no wakes), h-nwh (no wheel), h-nbm (no beam), h-none; Part 6a's sky: s-day, s-night, s-banner, s-skytype, s-heli, s-drones, s-aurora, s-worst (a party peak + the drone show); the same off-switches as flags: `&force=no-boats|no-wakes|no-wheel|no-beam`; on a real phone: `?city=2&debug=1` shows the frame-time readout); an A-B-B-A against an older commit: `git worktree add <dir> <commit>`, `node scripts/serve.mjs 5174` there, then **C1.5 — THE GATE:** `node title-perf.mjs "<browser>" --city 2 --ab http://localhost:5174 --scenes np-night,np-party` interleaves A B B A A B in one run itself (the idle page hidden, settled windows, a window whose tier moved thrown away), judges frame pacing then work against the windows' noise → `same` / `faster` / `SLOWER` (exit 1); the absolute budgets are warnings; `--vs <scene>` = a flag's cost on one server (`--scenes np-party --vs n4-punch`); tier 2 on a party night needs `--cpu 1–2` (at 4× without a GPU it steps itself down). **No look change:** `node pixdiff.mjs "<browser>" [--scenes night,party,noon,golden,halloween,stpatrick,dusk,night-nc,party-nc,dusk-nc,golden-nc] [--aq '&flag=…']` (DT2: `dusk` = the blue hour; `-nc` = the same look without its clouds — a clouds pass proves the rest of the frame is untouched) — A (:5174) vs B (:5173) still frames (reduced motion + a seeded random), an A-vs-A noise floor, `<scene>-diff.png` (magenta = beyond the noise); `--burst 8 --gap 250` = side-by-side moving frames. The harbor E2E's `perf` group: the numbers are warnings (C1.5), MEMORY is read at tier 0
  (City 2.0: add `&force=no-planes` to a raw scene query — a plane's growing contrail skews the later tiers, docs/harbor/passes/part-2.md#known-issues-part-2)
  (no emulators). The emulators need Java: on the mini PC Temurin 21 is on the PATH (the old laptop's own JRE lived at
  `~/.cache/neural-arcade/jre/jdk-21.0.12.1+1-jre/bin`).
- **HOLD'EM (HE1):** `node --test tests/holdem-rank.test.mjs tests/holdem-table.test.mjs tests/holdem-match.test.mjs tests/holdem-sim.test.mjs` (≈ 7 s — the 2.6 M-hand proof, rigged hands, matches, ≈ 30,000 robot hands of invariants); the length study `node scripts/holdem-sim.mjs` (not in npm test) — docs/holdem.md.
- **PLAY NOW's checks (Nov 13 — docs/harbor/passes/play-now.md; the emulators + `serve.mjs --emu`; Playwright from `~/wk`):**
  `e2e-playnow.mjs [--browser webkit|chromium] [--only solo,friends,holdem,sign]` (the shelf → the card → a solo run in one tap → PLAY AGAIN → BACK TO
  THE CITY + the parked line; PLAY WITH FRIENDS; HOLD'EM's card; a sign tap — `&conngrace=4000`) · `wk-onebuild.mjs [--browser …]` (ONE DEPLOY AT
  A TIME: build B published under an open A page, THE LINE's own ports 5187 / 5188) · `wk-trivision.mjs [--only plain,reload,hidden,artfail]`
  (the roof board on a PLAIN load; `HIDE_MIN=` shortens the 10-min hidden case) · `wk-floor.mjs` (iOS 15.4's missing APIs taken away) ·
  `wk-edge.mjs` takes `PATHS=1` (each visit's /api paths). `kit/two-cameras.mjs`: `wx-late@HH:MM` (the LATE WEATHER at a set clock).
- **HOLD'EM's DEALER (HE2):** `tests/holdem-dealer.test.mjs` (npm test — the pure core) + on the emulators (database + auth), RUN ALONE (it loads the
  real rules into the server's namespace `demo-arcade-default-rtdb` to read AS each phone): `cd tests/integration && node --test holdem-server.test.mjs`
  (≈ 2 min — whole matches through `holdemAction`, THE LEAK SCAN every step, the cost line `# holdem cost` + `# holdem bytes`). The seeded rng + clock
  go in through `setTestRng` / `setTestClock` — honoured only under the emulators. HE3 adds `# holdem wire` (THE LEAN WIRE's bytes a publish) + the
  heal / the console's start / the room kept active.
- **HOLD'EM's SOUNDS + CHIPS + SKINS (HE5):** npm test — `tests/holdem-sound.test.mjs` (the event map, the gain table, the deals' spacing, nothing on a
  refresh, a whole match's cues), `holdem-chips.test.mjs`, `holdem-skins.test.mjs`. In a browser (any local server): `node tests/integration/he-sfx-measure.mjs
  "<browser>"` (each file's lead-in + the busiest overlap through the limiter — exits 1 on a clip) · `node tests/integration/he-sound-demo.mjs "<browser>" [s]`
  (the motion demo on a REAL audio context: every planned cue started) · the chips close up: `tests/integration/holdem-chips.html`. The E2E checks the sound
  PLAN silently (`__holdem.planned()` — headless audio stays locked).
- **HOLD'EM's REAL CARDS + SKINS + PICKER (HE6):** npm test — `tests/holdem-cards.test.mjs` (every card × size × deck, the pip counts, the court sprite of
  the deck, our own ace of spades, only this deck's sprite preloaded) + `holdem-skins.test.mjs` (the three skins' nested shape, the CSS reads every variable, only
  its own files, ≤ 200 KB each). The look: `tests/integration/holdem-cards.html` (the faces close up — `&deck=two`, `&skin=`, `&all=1`), `holdem-chips.html?skin=`,
  the preview's `&skin=casino|cabin|apartment` + `&settings=1` (THE TABLE picker open) on every state, `holdem-shots.mjs --skin casino,cabin,apartment`. The FULL
  E2E adds a LIVE SKIN SWITCH mid-hand on one phone (cabin → apartment → casino: the felt, the backs, the living touches, no reload, only skins' own files
  fetched) + THE BUSIEST MOMENT's 60 fps in EACH skin.
- **HOLD'EM's SIDEWAYS VIEW + DESKTOP (HE7):** npm test — `tests/holdem-wide.test.mjs` (6 sideways phone sizes × 2–8 players: no overlaps, the
  even spacing, the sizes, THE STAGE). Any local server: `node tests/integration/holdem-rotate.mjs "<browser>"` (10 turns mid-motion, a desktop window,
  ≈ 40 s) · `holdem-pixdiff.mjs "<browser>" --a http://localhost:5174` (THE PORTRAIT UNCHANGED vs a worktree of the commit before) · `holdem-probe.mjs`
  · `holdem-shots.mjs --sizes 844x390,932x430,667x375,1440x900`. The FULL E2E: ROTATE MID-HAND, ONE WHOLE HAND SIDEWAYS at 8 (one a desktop) on real
  uncovered taps, the busiest moment SIDEWAYS in each skin — docs/holdem.md "HE7".
- **HOLD'EM's OWNER'S LIVE TEST + TOUGHNESS + LONG NIGHTS (HE8):** npm test — `tests/holdem-owner.test.mjs` (only the owner's phone offers HOLD'EM · TEST; only the
  radio gate sets it, only the room's host list reads it; the server gate's lines). The emulators: `holdem-server.test.mjs`'s HE8 case (the dealer's start
  refuses a non-owner host while `playable: false` — the live rule switched on by `testHoldemGate`; the owner via ADMIN_PIDS / `testAdmins/{pid}`).
  e2e-holdem FAST starts as a REGULAR host since HE10 switched HOLD'EM on (LOAD FIX 5's add-on: in the list with no TEST tag, a guest can't start it — the owner gate's own proof is `holdem-owner.test.mjs` + `holdem-server.test.mjs`, which flips the row to `playable: false` in-process) + checks THE WAKE LOCK; FULL adds THE TOUGHNESS (`TOUGH_ONLY=1 N=4` = the start + it alone, ≈ 2.5 min:
  a slow line via CDP, `setOfflineMode` 10 s / 10 s on your turn / 40 s into the bank, a 30 s app switch, a counted wake-lock stub). Any local server:
  `node tests/integration/holdem-endurance.mjs "<browser>" --hands 400` (THE ENDURANCE RUN at `&speed=12` ≈ 9 min — heap / DOM / listeners / canvases flat —
  + THE IDLE PROOF: 0 animation frames on an idle table; `--hands 60` for a quick look). The preview: `&clk=` `&bank=1` (your timer), `&speed=K` (the demo).
- **HOLD'EM's BET SLIDER + FR7-B's leftovers (HE11):** npm test — `tests/holdem-bet-steps.test.mjs` (THE BET STEPS over every stack × level) +
  `tests/holdem-he11.test.mjs` (+ `holdem-he11b.test.mjs`: THE FIX PASS, Dec 1); the emulators: `holdem-server.test.mjs`'s HE11 cases. Any local server (WebKit — `~/wk` Playwright):
  `E2E_BASE=http://localhost:<port> node tests/integration/wk-holdem-slider.mjs` (a drag across at 402 × 874 @3, − / +, a preset, HOLD, CONFIRM once —
  the preview's /api stubbed on the page: `window.__fakeToken` makes fake-firebase's `idToken` resolve). `holdem-shots.mjs --only slider-8`.
- **HOLD'EM's TABLE (HE3):** npm test — `tests/holdem-wire.test.mjs` (the parts round-trip, every diff, the bytes) + `tests/holdem-phone.test.mjs` (the
  phone's pure side + THE LAYOUT at 2–8 players on five phones). The look: `tests/integration/holdem-preview.html` (no Firebase — docs/holdem.md
  "THE PREVIEW") + `node tests/integration/holdem-shots.mjs "<browser>"`. The E2E (the emulators + `serve.mjs --emu`):
  `FAST=1 node tests/integration/e2e-holdem.mjs "<browser>" ./shots-e2e-holdem` (≈ 35 s) / the full 8-phone path (≈ 3.5 min; `CASH_ONLY=1`).
- **Unit + simulation (no deps):** `node --test tests/*.test.mjs` (214 tests: rules of all ten games (GRIDLOCK: tests/gridlock.test.mjs — placement, private resolution, points + bounty, Classic 2/3/4 + Royale 8 whole matches, the cap; SLIPSTREAM: slip + slip-course, incl. bot rides proving courses survivable) (DOUBLE AGENT: tests/agent.test.mjs; PRISM DROP: prism-engine + prism) incl. Overclock's 20 types (the six update-2 types + banks + order spread in tests/overclock-2.test.mjs) (Lexicon sets, Rewire solvability, no-repeat order) incl. NEON PAR physics + director, chat locks + profanity filter (banks checked too), host-migration replays,
  seeded generation, trivia parsing, both question banks)
- **Several players on one computer:** open the site in multiple tabs: `/?slot=2`, `/?slot=3`, … (slot 1 = no param).
  Each slot is a separate anonymous user + saved session; the slot sticks to the tab across refreshes.
  Opening the *same* slot in two tabs shows a warning (they'd be the same player). Separate browser profiles / incognito also work.
- **Local emulators (rules + E2E):** needs Java 11+ and Node.
  ```
  cd tests/integration && npm install
  npm run emulators        # = firebase emulators:start --only database,auth --project demo-arcade --config ../../firebase.json
  ```
  (`firebase.json` lives at the repo root — firebase-tools refuses rules files outside its project directory.)
  - Rules tests: `node --test rules.test.mjs`
  - App against emulators: `node scripts/serve.mjs --emu` then open `http://localhost:5173/?emu` (add `&slot=2` …). `?emu` only works on localhost.
    `--emu` also runs the `/api` functions on the emulators (`npm install` at the repo root once, for firebase-admin); env
    `MATCH_GAP_MS=0` lets the E2E suites count back-to-back matches, `ADMIN_PIDS=<pid>` opens `/admin` for that profile.
  - RUMRUNNER: `node --test ../rum.test.mjs ../rum-text.test.mjs`; `FAST=1 node e2e-rum.mjs "<browser>" ./shots-rum` (≈ 5 min, a 15-day match with
    bots); the full run (`N=4..8`) adds a refresh mid-day, the host killed, a late joiner, music + mute and frame pacing. Look without
    Firebase: `rum-preview.html?at=day&day=7&n=4` (see docs/rum.md). Balance: `node scripts/sim-rum.mjs`.
  - HIGH STAKES: `node --test ../stakes.test.mjs`; `FAST=1 node e2e-stakes.mjs "<browser>" ./shots-stakes` (≈ 4 min, a whole match with
    bots); the full run (`N=4..8`) adds a refresh mid-bet, the host killed, a late joiner, music + mute and frame pacing. Look without
    Firebase: `stakes-preview.html?at=bet&n=6` (see docs/stakes.md).
  - **Profiles + boards** (`docs/profiles.md`): `node --test ../profiles.test.mjs` (pure: week keys, XP, name filter, keys, catalog, every
    game's results + plausibility, with `tests/fixtures/finals.mjs`); `node --test server.test.mjs` (the `/api` functions on the
    emulators: creation, migration, restore, regen, renames on every board, opt-out, forged / impossible / duplicate / offline
    reports, weekly vs all-time, rank outside the top 100, XP rank-ups, admin, the name filter, every game + every GRIDLOCK mode, the
    HTTP layer with real ID tokens); FRIENDS A: `node --test friends.test.mjs` (in tests/integration — the friends list, invites + their push to a local receiver, invite notifications, THE CREW INTERCOM; alone) + `node tests/integration/e2e-friends.mjs "<browser>" ./shots-friends` (two browsers: ADD → the badge → ACCEPT → the green dot → INVITE → the waiting card → JOIN → the push link → BLOCK; ≈ 1 min; its shots = the look review at 390 / 402 / 430 / 1440) + `node tests/integration/wk-keychain.mjs` (WebKit 402×874 @3: SAVE TO PASSWORDS is a proper credential form, nothing sent, the restore field autofills); PROGRESSION B: `node --test sightings.test.mjs` (in tests/integration — the sighting verdict, birthdays, favors on the emulators; run it ALONE, like the others: they each wipe the nodes they use); PROGRESSION A: `node --test progression.test.mjs` (in tests/integration — the daily contract with the fake daily, the outage, a real report's awards, wearing, X%, the events, FOUNDER; the emulators); the pure suites `tests/{levels,streak,achievements,daily}.test.mjs`; the harbor `progress` group (the dock flame, the preview links); the look page `progress-preview.html?view=moment|streak|card|profile|flame`. `node e2e-profiles.mjs "<browser>" ./shots-profiles` (the flow in browsers: automatic profiles,
    migration, emblems in the lobby, podium plaques + XP + RANK UP, an unreachable server's queued report delivered once, the key
    reminder, restore in a fresh browser, a new key retiring the old, THE BOARD with the pinned rank, opt-out, the public /board).
    Looks without a server: `board-preview.html` (`?mode=public&g=pulse&c=records&p=all&far=1&anon=1&empty=1&err=1`),
    `results-preview.html` (`?case=first|top10|world|pb|merged|rankup|legend`), `emblems-preview.html`; `og-board.html` renders the
    /board link preview (`render-assets.mjs` writes assets/og-board.jpg).
  - **PRESENCE + THE HOST (APP FIXES, Nov 1, ~35 s; in the cloud's tests job after CONN):** `node tests/integration/e2e-presence.mjs "<browser path>" ./shots-presence`
    (`SHOTS=0`) — three phones play LAST SIGNAL: a lobby left before its chat strip loaded leaks none (the module held on a slow line);
    a guest refreshes mid-question + the old page's late onDisconnect → still online, the question waits for them; the presence node
    wiped to "offline" → the phone heals itself; the HOST refreshes + the late onDisconnect → not deposed, no phone even tries to claim.
    + **WHO TOOK THE ROOM (Dec 26; `kit/host-watch.mjs`, `tests/host-watch.test.mjs`):** the suite reads every heartbeat's SERVER stamp from the room's first minute on and logs the
    longest silence, where each one fell and how long every page stood still. The room may have changed hands only after a **measured silence of 10 s or more**; a change without one is RED.
    (Dec 27, GLOW WORDS ANY TIME: the silence ends at the CLAIM, the moment `meta/hostId` changed, no longer at the new host's first beat, which can be seconds later; and a watch that recorded no heartbeat at all is RED.)
    Why: in both cloud runs of COAST CLEAR's switch-on BOB was the host before the case. Compared 050cb4fe with today's code, one core each, 3 runs plain, 3 at `SLOW=3` (one of the
    old code's never got past the boot), 3 more with the beats logged at both ends and the two cores swapped: nobody took the room in any of the 17 whole runs. The host's page sent its beat every 2.0 to 2.9 s in both versions; the
    ANSWER came up to 9.4 s (old) and 11.9 s (new) late; the longest silence at the database was 8.8 s (old) and 8.0 s (new). A later one-core run of the new code measured **11.9 s** in the lobby (her page never stood still
    for more than 0.8 s; in the lobby silence costs nobody the room). So our code does not cause it: a squeezed machine delivers
    late, and a cloud runner is slower still. **Not measured: the silence in those two cloud runs**; every later run logs its own. The
    first that did (52051762738, green): ALICE silent for 7.9 s in the lobby, her page frozen for 7.4 s at once; on the PC never more than 1.9 s.
    CONN also checks THE TITLE's CLOCK (a stubbed /api/time 5 s ahead → serverNow follows, 0 sockets).
  - **CONN — THE DATABASE CONNECTIONS (Oct 28, ~1.5 min; in the cloud's tests job after the smoke test):** `node e2e-conn.mjs "<browser path>" ./shots-conn`
    watches every page's WebSockets through the DevTools protocol and counts the open database sockets in each state — a first visit's
    title (City 1.0 + 2.0): **0**; HOST: 1; JOIN by the hush word + by an invite link from a parked start: 1; a game: 1 each; a refresh
    mid-game resumes (1); a hidden tab IN a room keeps it; a host whose page is FROZEN mid-game (`Page.setWebLifecycleState` — a locked
    phone) hands over as before; QUIT → 1 through the grace, then **0**; HOST again from a parked title; a hidden title tab with no room → 0;
    /board + /admin: 0; never the SIGNAL LOST banner on a parked title. `&conngrace=` / `&connhid=` (ms, `?emu` only, kept for the tab)
    shorten the 30 s grace + the 2 min hidden wait; `MEASURE=1` prints the table without judging (a BEFORE run on an older commit), `LINE=1`
    each state's line (`window.__arcade.line()`: net, the reasons, the last changes, `touches` = dbRef calls nobody wanted).
  - **Smoke test first (~2 min):** `node e2e-smoke.mjs "<browser path>" ./shots` (DT1: `GAMES=cipher` runs only those — the one-game check a City 2.0 pass runs after touching a shared file; `shots.mjs` names a custom crop by it: `-c0x420x150x140`; Oct 24: it sends startGame / backToLobby to whichever tab is the host NOW and retries back-to-lobby from the current host — on GitHub NEON PAR's software WebGL can starve a tab's host beat and the other phone takes over, which made `golf: back to lobby` time out) — two REGULAR phone tabs (no `?slot=`; every
    other suite uses test slots, which once hid a lobby bug that printed "null" only on a real phone): create/join, lobby, HOW TO
    PLAY, all six games started and watched, back to the lobby. Fails on visible "null"/"undefined"/"NaN"/"[object Object]",
    page errors or console errors. Native `append()`/`replaceChildren()` print a `null` argument as text — `h()` skips it.
  - PULSE E2E: `node e2e-pulse.mjs "<browser path>" ./shots` (env `N=8 COUNT=2 SONG=pulse3 DIFF=hard ECHO=on`) — calibration
    (bot taps 40 ms late → ~+55 ms), synced start, bots with different timing (judgment checks), chords, refresh mid-song,
    backgrounding, quality-tier fallback under 12× CPU, 4× CPU frame pacing (`PROFILE=1` prints a CPU profile), Echo, podium.
  - NEON PAR E2E: `node e2e-golf.mjs "<browser path>" ./shots` (env `N=8 MODE=full|quick6|quick3 HOLES=n SHOTS=0`) —
    lobby ball picker, intro cards, a real slingshot drag + cancel, bots that aim with the physics engine, ACE on every
    phone, ghost smoothness (60 Hz probe), refresh mid-roll (exact replay), host killed mid-hole + rejoin, power-ups,
    sabotage, the 30 s countdown, scorecards, final, rematch, renderer memory per hole, 4× CPU frame pacing.
    Validation bot: `node scripts/validate-holes.mjs` (all holes, ~3 min) / `QUICK=1` (coarse).
    `GPU=1` uses the real GPU (frame pacing; default is software WebGL). Scene-only preview (no Firebase):
    `tests/integration/golf-preview.html?hole=6&tier=2&ghosts=7&at=tee&fly=1`; render profile of every hole at 4x CPU and
    phone pixel density: `node golf-profile.mjs "<browser path>" [tier]` (measured: 60 fps on all nine at the high tier).
  - Chat E2E: `node e2e-chat.mjs "<browser path>" ./shots` (env `N=8`, `GPU=0` for software WebGL) — 8 players: real-UI
    sends, grouping, typing indicators, unread + sound, profanity toggle, throttle hint, rules-rejected send → retry,
    offline send, fake-keyboard layout, kick (access lost), late joiner + refresh history, system lines, lock/unlock in
    all six games (badge counts, no sound/toast), golf frame pacing while the room chats, host clear (40 checks).
  - GLOW WORDS ANY TIME, the strip under a short page: `node glowany-foot.mjs "<browser>" --base=http://localhost:<port>` (a plain serve.mjs, no emulator; ~15 s; in the cloud's glow job). THE PASSWORD by day: `password-look.mjs --only day`, `--only perf --route day|night`, `password-moments.mjs --only states`.
  - THE PASSWORD (PW1 — docs/password.md): `DAILY_TEST=1 node scripts/serve.mjs <port> --emu` + `E2E_BASE=http://localhost:<port> node e2e-password.mjs
    "<browser>" ./shots-password` (≈ 40 s; its own page password-daily.html — the real view + the real /api judge; a second phone fails door 1); `/api`:
    `node --test password.test.mjs` (in tests/integration, the emulators); the look: password-preview.html (a fake judge, fixed test words — docs/password.md).
  - COAST CLEAR (CC1 + CC2 — docs/coastclear.md): the same server (restart it after changing logic.js — it keeps the modules it loaded) +
    `E2E_BASE=http://localhost:<port> node e2e-coastclear.mjs "<browser>" ./shots-coastclear` (≈ 35 s, 36 checks — CC2: the sweep, look flips mid-run, the
    end screens, resume onto the end, the sounds + the first-tap catch, 60 fps on the preview; its page coastclear-daily.html); THE GHOST RUN simulation:
    `node scripts/sim-coastclear.mjs [runs] [seed]`. **THE LOOK FLIP in an E2E** (CC2 Group 0 — the old e2e-password flake): flip `body[data-look]`, then wait
    for the look's painted layer to be fully in AND no CSS transition running inside the screen (`document.getAnimations()`) — never a fixed sleep; take a
    colour BASELINE only once the screen has settled too; `/api`: `node --test coastclear.test.mjs` (ALONE — it wipes the nodes password.test.mjs uses); the look:
    coastclear-preview.html (a fake server, a fixed no-guess test board, `&state=` — docs/coastclear.md).
  - Overclock update 2: `node e2e-oc-2.mjs "<browser path>" ./shots` (N=8 — SHELL 2.0 B1: on the room in the city; it needs 4+ phones — N=4 SHOTS=0 ≈ 3 min) — Missing Link on the kit's letter keyboard (wrong guess shakes, a computer
    keyboard, plural, everything on screen at once — OC3), Spellcheck, Compass (MAKE 24 cut in OC2), Sort It with real touch swipes + side taps (host
    killed mid-challenge), Higher or Lower; identical puzzles everywhere, every player's points vs the scoring rule, all screens at both sizes.
  - PRISM DROP E2E: `node e2e-prism.mjs "<browser path>" ./shots-prism` (SHELL 2.0 B1: on THE ROOM IN THE CITY — GAMES → PRISM DROP → its options; **`FAST=1`** = 2 phones, the gestures, one battle to its end, back to the room, ≈ 40 s; the flick check = OFF by default, ON with SWIPE-DOWN SLAM) (env N=8, RUSH=0, CPU=4; `PERF_ONLY=1 GPU=1 N=2`
    = frame pacing only) — 8 players: same song/world/7-bag on every phone, real CDP touch gestures (drag 3 cells, taps,
    soft drop, flick, swipe up, sideways swipes never hard-drop), bots battle, junk attacks, targeting, notes in key + clears
    on the 16th grid, refresh mid-battle, song change mid-match (world + crossfade), host killed, 30 s offline = out, Call
    the Winner, KO credit + badges, FINAL DUEL + music lift, game-night bonus, Score Rush (next playlist song, reboot,
    finale on the last beat, results), refresh after a KO, no stray "null" (41 checks). Scene preview without Firebase:
    `tests/integration/prism-preview.html?world=city&v=2&tier=1&bot=1&fx=1&danger=0.5`; worlds + per-tier timings:
    `node prism-shots.mjs "<browser>" ./shots-prism [cpu]` (measured with GPU=1 at 4× CPU: 16.7 ms median at all tiers).
    PFIX-A (both paths, FAST included — ≈ 3 min now): **REFRESH** (`refreshAttackCheck` — a scripted 4-line clear, the page reloaded 400 ms later:
    the board comes back AFTER the clear, the same piece's clear replayed is refused by its key, the queues hold ONE [4] from it) + **AWAY**
    (`awayCheck` — a second tab brought to the front hides the phone 36 s: presence online, out after 30 s as AWAY, credited to nobody, the KO
    card says AWAY, the other phone wins; then a tap — a person picking the phone back up: the site's fade on leaving suspended its sound).
  - PRISM DROP's LEAK CHECK (PFIX-A — FABLE REVIEW finding 3): `node tests/integration/e2e-prism-leak.mjs "<browser>"` (≈ 2 min; the emulators +
    `serve.mjs --emu`; env `MATCHES=6` — 30 for the long log, `GAME=overclock` = the same probe on OVERCLOCK, report only; `RETAINERS=1` prints
    the shortest strong path from the GC roots to match 1's screen — a heap snapshot through CDP, the root tagged with a named object): two
    phones, BATTLE then REMATCH × n; probes before the page's scripts (every canvas by WeakRef + its pixels, the convolvers made) + CDP's DOM
    nodes / listeners after two forced collections, on the host's phone at 390 × 844 @2 at each podium → the table + the checks: the old match
    roots collected, live canvas MB flat (≤ one match's worth, 12 MB), nodes + listeners flat — measured
    from the match that wore the last NEW look (a look's block art is kept for its next turn) —, no convolver after the first match. **Never keep a
    puppeteer ElementHandle in a memory probe** (`waitForSelector`'s return is a DevTools global handle — it pinned the podium and so match 1's
    whole screen: the test waits through `waitForFunction` + disposes).
  - GRIDLOCK E2E: `node e2e-gridlock.mjs "<browser path>" ./shots-gridlock` (env N=8, SHOTS=0, GPU=1, PERF=0, CPU=4) — CLASSIC with 2:
    lobby card/options, a real touch drag from the tray onto the 10×10 grid, tap to rotate, an invalid drop (red ghost, snaps back),
    AUTO-PLACE keeps your ships, READY, privacy (another player's read of your fleet is denied), an aimed shot through the HUD
    (tap a cell → reticle → FIRE), turns alternate, a timed-out turn fires a random shot, refresh mid-match (fleet + marks back),
    bots to the end, results. ROYALE with 8: 8×8, a phone that never placed gets a host fleet, TARGET LOCK (who, not where),
    two players on one cell, an absent owner's board resolved by the host, the bounty on the points leader, eliminations, Call
    the Winner, the host killed mid-match, a finish; frame pacing per tier at 4× CPU. Screens at 390×844, 412×915, 1440×900.
    Part 2 (`PART2=0` skips): the four mode cards; SALVO with the room (allowance = ships afloat, a marker past it replaces the
    last, tapping one lifts it, a refresh keeps the unsent markers, the lock-in names who and hides where, every marker fires,
    results carry shots + accuracy); ARCADE (two cards each, the hand, the first card armed + aimed by kind, a refresh keeps the
    armed card, the lock-in carries it, its event kind in the volley, the card is public at resolve and leaves the hand, SONAR's
    private readout + another player denied the answer, bots at 100 % then 60 % abilities, the host killed, a finish with
    abilities in the results). Balance: `node scripts/sim-gridlock.mjs [matches] [salvo,arcade,royale] [--weights=…]`.
    A stall under bots: `N=2 SECS=150 MODE=arcade node gl-arcade-probe.mjs "<browser>" ./shots-probe` prints the phase, the lock-ins,
    the resolutions and every bot's plan every few seconds (this is how a fizzled torpedo's `undefined` cell was found).
    Look preview without Firebase: `gridlock-preview.html?at=place|aim|reticle|locked|show|sunk|elim|spec|end&n=2..8&still=1`
  - OVERCLOCK (OC9): a test phone that should not meet the waiting rules card: `kit/oc-seen.mjs#seenAll(page, [except])`; the preview: `at=brief&still=1&dt=<ms>` (a demo frozen) `&first=me|other|many|sent|all` (the waiting card); `e2e-endboard.mjs ONLY=match GAMES=overclock` (the match end, 2–8 players).
  - OVERCLOCK (OC1): `overclock-preview.html?type=<any challenge>&at=brief|ready|play|right|wrong|answer|combo4|combo10|kit&n=1..8&final=1&piece=numpad|keyboard|tach|answer`
    (the real view in its OVERDRIVE skin, no Firebase; `body[data-ready]` marks the moment for `shots.mjs --page`); the kit's pieces unskinned:
    `kit-preview.html?piece=numpad|keyboard|tach|slam|answer`. Frame pacing of any page: `shots.mjs … --page <p> --fps 3000 [--cpu 4] [--js …]`.
    Unit: `tests/overclock-oc1.test.mjs` (the night memory, the skip, the combo, the timings pinned, the countdown 0–12, the assets + budget),
    `tests/kit-oc1.test.mjs` (the kit's pure parts).
    mounts the real view through an import map that swaps `js/firebase.js` for `tests/integration/fake-firebase.js`
    (no-op writes, empty reads) — the pattern for any game's preview; `window.__preview.volley({…})` plays more volleys.
  - Lobby header look: `SHOTS=1 node lobby-shot.mjs "<browser path>" ./shots-lobby` (creates a room, screens at the three sizes).
  - SFX without speakers: `sfx-probe.html?game=<id>&names=a,b,c` renders a game's `createSfx()` effects in an OfflineAudioContext
    (import map → `fake-engine.js`) and prints peak / RMS / length per effect — nothing silent, nothing clipping, the mix sensible.
  - SLIPSTREAM E2E: `node e2e-slip.mjs "<browser path>" ./shots-slip` (env N=8, SHOTS=0, GPU=1; frame pacing on its own:
    `PERF_ONLY=1 GPU=1 N=2` at CPU=4 — measured 16.7 ms median / 17 ms p95 at every tier, 4–5 ms of work a frame) — lobby card/options/ride picker, the same course on every phone, real touch (hold keeps you down, a tap
    in the air flips), bots ride, ghosts + their looks, equal look-ahead portrait/landscape + rotating mid-ride, every biome's
    audio treatment, refresh mid-ride, crash -> rewind -> respawn, eliminations + announcements, Call the Winner, ghost
    smoothness while spectating, host killed, LAST RIDERS, winner, results, rematch (playlist moves on, new course).
    Look review without Firebase: `slip-preview.html?biome=storm&ghosts=5&tier=2` (+ `flip=1`, `ride=cycle`, `trail=wall`) and
    `node slip-shots.mjs "<browser>" ./shots-slip [seed] [only=dunes,flip] [sizes=0,2]` (every biome at every size; PERF=1 prints tier timings).
    Perf lesson: never read layout (getBoundingClientRect / clientWidth) in the frame loop — the HUD changes every frame, so it
    forces a full layout (that alone cost ~10 ms a frame at 4× CPU); sizes come from ResizeObservers. Screens at 390×844, 412×915, 844×390, 915×412, 1440×900.
  - DOUBLE AGENT E2E: `node e2e-agent.mjs "<browser path>" ./shots-agent` — 8 players: REMOTE match (card privacy per
    player, deal, reveal styles, refresh mid-clues, keyboard layout, blocked clue, timeout + offline skips, pins, debate
    chat, host killed mid-debate, tie = escape, agent leaves → void + re-deal, last-chance steal, final, game night) and a
    SAME ROOM match with 2 agents (agent vs innocent card measured identical: size, colour, luma, animation, sound, haptic).
  - **XP, LEVELS + ACCOUNTS (Dec 22):** `node --test accounts.test.mjs` (emulators, no browser; the cloud's `api` job) — every payment, card and key when a write dies, is slow or
    comes twice (`kit/db-faults.mjs`: `dieOn` / `holdOn` a path) + THE STORM. Unit: `tests/random-years.test.mjs` (years of random play, ~12 s), `tests/outcome-seen.test.mjs`.
  - **OVERCLOCK SOLO, SERVER-GRADED (OC10):** `node e2e-oc-solo.mjs [--browser chromium|webkit] [--only alice,ben,cara]` (THE PLAYWRIGHT harness —
    e2e-playnow's; serve.mjs --emu + the emulators; ≈ 7 min, three phones at once): ALICE three honest solo runs (QUICK from the card's PLAY NOW ·
    STANDARD · QUICK) — each a COUNTED PLAY (`sv`), every leaf riding its done write, the end screen = the server's score, LISTED on THE BOARD after
    the 3rd · BEN a modified phone (game.results forged to 9,999 + SIGNAL LOCK taps forged to 60 ms) — the server's grade = his honest answers ·
    CARA a missing leaf (`?emu` + the page global `__ocNoLeaf`) — "still settling", then nothing paid. Each challenge is answered through ITS OWN
    screen api (view.js `window.__oc.drive`); how each screen calls it = the unit sims (tests/fixtures/oc-solo.mjs — tests/overclock-oc10.test.mjs).
  - **OVERCLOCK SOLO ON A BAD LINE (Dec 22):** `node e2e-oc-lost.mjs [--base url] [--only slow,drop10,drop40,drop180,lock,closed,refresh,cpu,rx,again,nogo]` (47
    checks, ≈ 5 min, eleven phones at once; the rig = `kit/oc-solo-rig.mjs`, e2e-oc-solo's too): each phone's database messages + /api calls go through THE LINE
    (`P.line` — `delay`, `dead`, `eat` one message, `trap` = the signal goes with one message; `P.cut()` / `P.back()`; the SDK's long polling is on it too).
    THE END SCREEN: `node e2e-oc-end.mjs "<browser>" [shots]` (30 checks, no emulators — endboard-preview.html, the test answers /api/report itself).
  - **THE BOOT SCREEN's CEILING (Dec 22):** a suite waits for `#boot` to go LONGER than the app may hold it (`app.js#holdBoot`: 22 s on a slow machine) — 30 s;
    `tests/planned-checks.test.mjs` fails a shorter one.
  - Overclock new challenges: `node e2e-oc-new.mjs "<browser path>" ./shots` (N=8, ≈ 3 min) — True or False/Timeline/Closest Call/Rewire played
    through the UI, identical puzzles on every phone, scoring vs the host's results, host killed mid-Timeline, refresh
    mid-Rewire, every new screen + reveal at 390×844 and 412×915. OC2: a tap lands DURING the ×4 + ×10 combo cues (nothing over the play
    area), THE ANSWER first, a READY mark on another phone, a refreshed phone on the same beat, 8 standings rows above the footer; then the
    host jumps the match to its last challenge → every final beat, one phone's SKIP ›, a refresh on the final standings, the host killed
    there, THE VICTORY body in the console's frame (39 checks).
  - THE MOTION PROOF (OC2): `shots.mjs --page "tests/integration/overclock-preview.html?type=trivia&at=wrong&hold=1" --cast 1000 --strip 8 --webm --js "__go()"`
    — a CDP screencast started before `--js`; `--strip N` = N frames evenly in time on one row, `--webm` = the frames at their real times.
  - DUMB LUCK (OC5): `node tests/integration/e2e-oc-luck.mjs "<browser path>" ./shots-oc-luck` (N=8, ≈ 1.5 min, the emulators) — a QUICK
    match with DUMB LUCK first: the neon sign, the same field on every phone, real taps (several on one horse, the 12-1, a changed pick, a
    phone with no pick), THE LOCK + THE DRAW replayed, a REFRESH mid-race, THE HOST killed mid-race (nothing re-drawn), THE FINISH, the
    payouts, THE ANSWER, WINNING TICKETS / THE HOUSE WINS, the shared round-win rule. The rules: `tests/overclock-oc5.test.mjs` (the
    200,000-race simulation, the draw's unpredictability, 10,000 race scripts, the placement, whole matches, the daily plug-in); the HORSESHOE +
    THE QUICK SOLO BOARD in `tests/profiles.test.mjs` + the profile E2E (§10). The guard's `luck` group = every Dumb Luck screen.
    OC8: the luck E2E also proves THE LOCK GRACE — FINN taps at 6.9 s through a transport that holds every WebSocket send 300 ms, and the pick
    still has its ticket.
  - THE SLOW-3G START (FRIENDS C): `MOUNT=1 SLOW=1 node tests/integration/e2e-oc-slow.mjs "<browser path>" ./shots-oc-slow` — Chrome's Slow 3G
    (400 kbps, 2 s), 2 phones: when each phone's match screen mounts after the start's stamp, the guest within 2 s of the host; `LOBBY=30000` =
    30 s in the lobby first (the guests wiring the cartridges — js/games/preload.js); without it the lobby's own wiring is off (A: the start at
    once). Since Dec 22 the suite runs over THE LIVE LINE (`kit/live-line.mjs` — HTTP/2 + brotli in front of the local server, as the site sends it),
    started once the city has loaded. `tests/preload-graph.test.mjs`
    = the generated module list fresh (`node scripts/build-preload-graph.mjs`).
  - A POOL CHALLENGE FIRST ON A SLOW LINE (OC8 — A6): `node tests/integration/e2e-oc-slow.mjs "<browser path>" ./shots-oc-slow` (2 phones,
    ≈ 40 s, the emulators) — every phone on Chrome's Fast 3G profile, TRIVIA forced first (`?emu` + `window.__ocFirst`): the pool's fetch begins
    in the walk inside on every phone, the deal carries the night memory, the questions are on screen the moment the challenge can open (the
    screen's own mount time is logged — a 3G joiner mounts late: the cartridge's module waterfall). `NET=0 LATE=1` = THE LATE DEAL's proof (the
    host's trivia request held `HOLD` ms → `prepare()` deals it during the rules card).
  - THE CONTENT (OC6 + OC7 — the eight BUILT pools, docs/content.md "THE POOL BUILD"): `tests/overclock-content.test.mjs` (seconds — every item of
    the party pools + THE DAILY RESERVE: an id + a source, no duplicates (within + across the pools), the phone limits, fair pairs, solvable
    timelines on 25 seeds a theme, Sort It's disjoint sides + the computed sets re-computed card by card (`scripts/oc-pools/sortcheck.mjs`), the
    all-ages words, no template over ~8%, US units that read naturally, the pool sizes; OC7: trivia wrongs never an alias of the right answer,
    every MISSING LINK side recorded + every join a real word (Hunspell en_US / ENABLE) or a Wiktionary phrase (the committed verdicts — no
    download), SPELLCHECK's right word in en_US + no wrong one a word anywhere + `hard` = the common slip, the ~20% reserve agrees with the
    build's split) + `tests/overclock-oc7.test.mjs` (the OC7 shapes + deals by id; no js/trivia import in Overclock; js/trivia + its fallback
    bank hash-pinned for the other three games) + `tests/overclock-reserve.test.mjs` (THE DAILY RESERVE: ~20% of each pool; the local
    server answers 404 for `api/_data/oc-reserve/*` + `api/_lib/*` — upper case + encoded too; no shipped file names it; `daily.js#dayContent` =
    texts for the phone + answers for the server; OC8: the LOOK PAGES' DOOR — the `*-preview.html` + card-review pages import the server-only
    names as `/__dev/api-lib/<name>.js`, the local server only, never api/_data). Rebuild the pools: `node scripts/oc-pools/build.mjs --offline` (the committed caches).
  - NO SIDEWAYS SCROLL (OC3 — the owner's phone: the victory slid left): `node tests/integration/e2e-oc-sideways.mjs "<browser>"` (needs only
    `scripts/serve.mjs`; ≈ 11 min for all 48 screens × 390 / 402 / 430 — `ONLY=victory,answer,…` (a group or part of a name) · `SIZES=390x844`) —
    every Overclock screen on the preview: the document + every scroll box no wider inside than out (read twice), and a sideways swipe (the
    touch gesture + a sideways wheel) moves nothing. Run it after touching any Overclock screen.
  - OC3 — THE TYPING CHALLENGES on the preview: `type=math|pattern|closest|missinglink|unscramble&at=play|typing|right|wrong|answer` (pressed
    like a finger on the kit's pads), `&at=brief&still=1` = the rules card + its DEMO (pattern, missinglink); `__preview.typePad('123')` /
    `typeKeys('WORD')` / `typeTiles('word')` / `lock()` for a camera's `--js`. Unit: `tests/overclock-oc3.test.mjs` (Pattern Lock's easy opener vs
    a frozen copy of the old generator, the rule lines, the pads' reducers). The E2Es tap the pads: e2e-oc-2 (Missing Link: no input element,
    the keyboard on screen, a wrong GO, a COMPUTER keyboard's typing, SKIP), e2e-oc-new (Closest Call's number pad).
  - OC3B — THE CARD + LIST CHALLENGES on the preview: `type=spellcheck|higherlower|timeline|sortit&at=play|right|wrong|answer` (higherlower
    `&run=miss|time|perfect`), `&at=brief&still=1&type=higherlower` = its DEMO; `__preview.tap(k, right)` (a spelling, a call, a whole Timeline
    order + LOCK IT IN, a Sort It side tap) · `__preview.swipe(right)` (a real drag on the Sort It card — a camera's `--js`). Unit:
    `tests/overclock-oc3b.test.mjs` (Spellcheck's tricky / wrong letters on the whole bank, Higher or Lower's call = the same winner on 3,000
    dealt pairs, the four screens' step times pinned). The E2Es: e2e-oc-2 (Spellcheck's upright tiles, Higher or Lower's buttons + its demo,
    Sort It's touch swipes + its answer columns), e2e-oc-new (Timeline's rows + badges + LOCK IT IN + its answer; UNSCRAMBLE with REAL finger
    taps — tiles, a filled slot back, CLEAR, SHUFFLE, a wrong word then the right one, THE ANSWER on two phones).
  - OC4 — THE VISUAL / REFLEX CHALLENGES on the preview: `type=rewire|memory|stroop|oddone|count|reflex|compass&at=play|right|wrong|answer`
    (+ `type=count&at=close` — off by one), `type=oddone&fams=0,1,3&item=n` (0 letters · 1 rotation · 2 mirror · 3 neon shapes), `&at=brief&still=1
    &type=rewire|compass` = their DEMOS; `&tx=0..1&ty=0..1` = where the finger lands on a pressed element (the crack's impact); `__preview.wire(m)`
    (turn the first m tiles of a circuit's path into place — Infinity solves it), `mem(n)` (repeat the sequence, slipping at step n), `tap(k, right)`.
    THE CRACK's motion: `shots.mjs --page "…?type=trivia&at=wrong&hold=1&tx=0.3" --cast 560 --strip 8 --cast-el ".oc-tiles .oc-tile:nth-child(2)"
    --js "__go()"` — `--cast-el <selector>` (+ `--cast-pad`) crops the strip to that element at REAL size, `--cast-from <ms>` starts the strip's
    frames later (the motion, not the wait). Unit: `tests/overclock-oc4.test.mjs` (the crack's texture size + credit + preload budget + tap point +
    seeded plan; Odd One Out's families, the deal + the night keys, whole matches at 2 + 8 players; QUICK COUNT's exact flash; every screen's
    step times pinned from its source). The E2Es: e2e-oc-2 (Compass's N / E / S / W), e2e-oc-new (REWIRE + ODD ONE OUT with REAL finger taps — the
    blue stage 2, a refresh mid-circuit, the found cell white-hot, a wrong cell's real crack at the finger + the odd one green, THE ANSWER's rows).
    The no-sideways guard has an `oc4` group (right / wrong / close on nine challenges, the four families, both demos, Signal Lock's GO).
  - The E2E harness uses `puppeteer-core` with a locally installed Chrome/Edge (no browser download).
  - THE PEOPLE E2E: `ONLY=door,line,peds,rain,hail,bus,holidays,reduced,perf node e2e-people.mjs "<browser path>" ./shots-people`
    (env `SHOTS=0 CPU=4`; ~8 min) — the door's visits, the hint, the party line + its thinning, the people by the hour, umbrellas,
    spray, snow footprints, the cab hail end to end, boarding the bus, the holidays, Reduced effects, the worst real case's draw cost
    (`__district.cost()`, alternated with the street off). The knock → JOIN + the dock buttons: e2e-title `ONLY=knock`.
    Pacing lesson (Oct 21): frame intervals are quantised to 16.7 ms ticks, and the first page measured after a warm-up still runs
    slow — compare draw costs, alternated. A tier change rebuilds the scene (~1.2 s stall at 4× CPU): read a tier's frames after it
    settles. Sun checks wait for their condition (the sun follows the sign's text, which settles later on a busy machine).
    Bisect helpers: `TITLE_QS=…` (e2e-title's pacing page) and `SKY_QS=…` (every e2e-sky page) append preview switches.
  - THE STREET E2E: `ONLY=layout,lamps,trees,bus,signal,cars,plow,shadows,wind,party,reduced,perf node e2e-street.mjs "<browser path>" ./shots-street`
    (env `SHOTS=0 CPU=4`; ~7 min) — the layout at 390 / 412 / 1440 (pairs, clear of the blades, the door spot), the photocells at
    sunset, the trees by season, the bus at the shelter + its timetable + the owl, queues at red, flashing yellow, the car mix,
    plows only in snow, golden-hour shadows, wind + fallen leaves, the party lamps + chase + party bus + the midnight sequence,
    Reduced effects, pacing of a rainy party peak with the bus.
  - RAINBOWS E2E: `ONLY=trigger,choice,fade,sun,place,neon,reduced,flags,perf,media node e2e-rainbow.mjs "<browser path>" ./shots-rainbow`
    (env `SHOTS=0 CPU=4`; no rooms, ~4 min, media adds ~3) — the after-rain trigger through `&rained=` (just ended / still raining /
    dry / an hour later / overcast), which bow by time, moon, party and ALWAYS NIGHT, the fades (in, out, the neon powering off at
    60×), the hole around the sun, behind the towers + under the text at 390 / 430 / 412 / 1440, the neon's sputter and breathing,
    Reduced effects, the preview flags, pacing with and without a bow at 4× CPU. Looks: `shots.mjs --scenes rainbow,rainbow2,moonbow,neonbow --wait 10000`.
  - PARTY NIGHTS E2E: `ONLY=timing,beat,lobby,lights,street,finale,holiday,reduced,perf,media node e2e-party.mjs "<browser path>" ./shots-party`
    (env `SHOTS=0 VIDEO=0 CPU=4 SIZES=390,430,1440`; ~4 min without `media`, which records the review's videos — ~14 min) — the
    window and the phases incl. a June evening (the catch), the beat clock with music / muted / before and after the first tap,
    two lobby phones breathing to the room's song, the beams by phase and size, the street's traffic, the finale forced / live at
    midnight / once / not on NYE, Halloween colours with JOIN + corners white, Reduced effects, frame pacing at 4× CPU per tier.
  - THE LOBBY SONG: `node solo-songs.mjs "<browser path>" --only friends` — a room with friends has its queue of songs, a friend who joins late hears it
    (e2e-lobbysong.mjs, City 1.0's menu music, deleted Dec 26).
  - A FRAME TIME ON A SCREEN THAT STANDS STILL (Dec 26): a loop that asks for frames non-stop (also `waitForFunction` without `polling`) makes Chrome give such a page every 2nd, then every
    4th frame after ~6 s (33.3 / 66.7 ms) — on any code. Move a one-pixel dot while measuring, wait with `polling: 100` (cc-look.mjs).
  - HUSH WORDS E2E: `node e2e-hush.mjs "<browser path>" ./shots-hush` (env `SHOTS=0`; run rules.test.mjs first) — REWRITTEN for
    TODAY's join (THE HARDENING PASS, Dec 13 — it drove the retired City 1.0 lobby): the hush word on the HOST CARD + SHARE INVITE + GUESTS →
    INVITE, a stranger reads NOTHING of the room, JOIN by typing (the SERVER's grant → seated) and by the invite link, GUESTS → LOCK THE DOOR (a
    new phone refused by the server — no grant, no seat; a refresh and a dropped phone keep their seats), unlock, KICKED (the server refuses
    the shown-out phone), an old random-code room, closing rests the word, picking with every other word resting / every word resting, both
    guards (the phone's five misses + the server's miss budget — the suite gives the address's `rl/rj*` window back at its end); 24 checks, ~65 s.
  - **Look reviews:** `node shots.mjs "<browser>" --scenes night,day,ramp,catch,dawn,first,join,halloween,christmas,valentine,rejoin,sun,rain
    --sizes quick|phones|desktop|pass|wide|ipad|sideways|desk-pass|all|390x844,… --place gr|ny|none --crop dock,corner,sign,win-<id>|x,y,w,h --qs "…" --guest --out ./shots-review`
    (DESKTOP, Nov 2: `--sizes pass` = 390 / 402 / 430 + 1440×900 — EVERY pass's look review; `desk-pass` = the desktop pass + FR6's set (1440×900,
    1920×1080, 2560×1080, 1280×720, an iPad both ways, a phone sideways); `--crop win-jazz|win-bar|win-back|win-apartment|win-edge2…` = one
    speakeasy window; `--every ms --count n --sheet [cols]` = the burst as ONE labelled contact sheet. e2e-harbor `ONLY=desktop` (~30 s) proves
    the desktop camera, the hover, Esc, the resize, the iPad + a phone sideways; `PS_CPU=6 ONLY=partysync` slows the party-sync pages 6× (the
    cloud's runner on this machine); title-perf `--dsf 2` = a desktop size on a DPR 2 screen.)
    (any moment: `--scenes name=2026-10-19T19:05`). Each shot in its own context; ~8 s per shot. `--preview` shoots
    `title-preview.html` instead — the real title without Firebase or the emulators (look reviews; flows need the app).
  - Title screen E2E by group: `ONLY=gate|flow|dock|neon|perf node e2e-title.mjs …` (gate = first visit / returning / skip; flow = HOST,
    JOIN, invites, REJOIN; dock = THE FLANK; neon = THE NEON COMES ALIVE; perf = tiers, frame pacing, memory). `ONLY=dock` ≈ 55 s.
  - Title screen E2E: `node e2e-title.mjs "<browser path>" ./shots-title` (env `GPU=1` for real frame pacing, `SHOTS=0 VIDEO=0`) —
    first visit (gate → full power-on, audio unlocked by the tap, timing measured in the page), returning visit (short),
    same-session (instant), skip, reduced effects, HOST with a saved profile, JOIN by typing / paste / ?room= (with and
    without a profile), a word with no room, digits ignored, REJOIN, EDIT, showcase previews + HOW TO PLAY, tiers at 4× CPU, memory
    across title↔setup cycles, hidden-tab pause; screenshots at 390×844 / 412×915 / 1440×900 and MP4s of the first and
    returning intro (CDP screencast + ffmpeg from the PULSE venv). `title-shots.mjs` = quick sequence stills + the bare boot screen.
    The E2E suites open `?emu` pages, where the title skips its intro (add `&intro=1` to see it).
  - Lighthouse (mobile): `npx lighthouse "http://localhost:5173/?emu" --form-factor=mobile --chrome-path="<browser>"`
    (`scripts/serve.mjs` gzips like Vercel so the numbers are representative).

- C4c — THE BLACKOUT, FOR REAL: `ONLY=blackout node e2e-harbor.mjs "<browser>" ./shots-harbor` (≈ 25 s) — the TR-3B at the blackout's depth on a
  late-October, a Thanksgiving, a December + a September night AT 3× (the benches' sharp overlays exist only above the city's 2×), every holiday
  piece drawn + both benches + every tree's crown (its brightest tenth too) + the hydrant vs the dark city round them. THE PHONE BENCH:
  SKY-B: `ONLY=boxer` (≈ 45 s: Mon 8:05 pm in his room + on the crisp layer, a Tuesday parked, the panel's preview on the bag, a Friday wrap-up) · `ONLY=stations` (≈ 60 s: two phones on one station in step, a station change, a late joiner) · THE PHONE BENCH now loads a FRESH PAGE per scene (sessionStorage), cools down, reports the frame side + WHAT COSTS THE PARTY (the PROFILE).
  `ONLY=bench` (≈ 15 s: no bench without the flag, the START card, two scenes at `&benchfast=1`, the report + its COPY + the send);
  `MEASURE=1 ONLY=bench` adds THE MEMORY GUARD's table (390 / 402 / 430 × the three tiers at a 3× phone + `&dpr=3`: what the bakes want,
  whether the old 24 / 40 / 64 MB budgets would have stepped a layer down, every live canvas). On a phone: `?city=2&bench=1` → START
  (≈ 3 min, keep the screen on) → the report on screen (COPY) + /admin → Reports from phones (BENCH). `&dpr=3` = the city at 3× for a look.
- C4d — THE CLOUD's NAMED SKIPS: a speed check the 2-core runner can never answer (A CALM LOAD STEPS NOTHING, BATTERY's frame counts) is
  `skipCI(what, why)` on CI — listed in the job's summary as `skipped` with its reason; `TIMING=strict` runs them anyway. THE DOCS' LINKS:
  `node scripts/check-doc-links.mjs` (+ `tests/doc-links.test.mjs` in the unit suite) — every `docs/….md(#anchor)` in the repo resolves (a
  pass's log: `docs/harbor/passes/<id>.md`). `pixdiff.mjs` shoots both sides AT REST (the title's `nd-idle`). On THIS Windows laptop
  (headless Chromium 149) the `perf` group's three BATTERY checks fail the same on older commits (no animation frame for 0.6 s after
  "visible again") — the cloud's Linux Chrome is the judge for them.
- HOTFIX Oct 29 — THE BASELINE GUARD (`ONLY=perf`; docs/harbor/passes/hotfix-oct29.md): the mean scene work a frame on a plain night, the
  forced bus at its stop + the forced dog walk (tier 0, `CPU`× throttle) divided by a fixed JS loop timed in the same page, FAILS above 2× the
  baseline in `tests/integration/perf-baseline.json` (CI without its own `ci` baseline: a warning from 2×, a failure from 4×). `PERF_GUARD=only
  ONLY=perf` = just the guard (≈ 1.5 min); `PERF_BASELINE=write` re-writes the baseline — only when a pass changes the cost ON PURPOSE (a CI
  run's numbers go into the file's `ci` by hand from its log). `title-perf.mjs --scenes bus,dog` (the owner's forced-bus link, the forced dog
  walk); `shots.mjs --scenes dogwalk,dogwalk-day --cast <ms>` (the dog's turn).
- THE MUSIC ON AN iPHONE (docs/audio.md#m2 / #m3 / #m4): `ONLY=music node e2e-harbor.mjs "<browser>" ./shots-harbor` (≈ 90 s, the emulators) — §6 the
  M2 scenarios (leave + come back, stuck, the music button, a network error, the OS pause, bfcache, a dead voice), §7 iOS's gesture rule
  emulated (play() / resume() refused outside touchend / click; a frozen clock → the direct element, the rebuild cap), §8 THE EVIDENCE
  (every new context's clock pinned at 0 while 'running' + `navigator.audioSession`: the direct element within ~2 s of one tap, one rebuild,
  the session 'playback' / 'ambient', back onto a voice once a clock runs); `node audio-resume.mjs "<browser>"` (City 1.0: an OS pause + one
  tap, the watchdog); the room's song: `node solo-songs.mjs --only friends`.
- MOOD MUSIC: `node --test tests/mood.test.mjs` (boundaries, the bag, the song file) and `node e2e-mood.mjs "<browser>"` (title, mood change at a song's end, CLASSIC, every preview mood, lobby sync + late joiner + host migration, a game's own music, the public board's first tap).

## CITY G's tests (Nov 18 2026)
- `tests/integration/e2e-rematch.mjs` (`PHONES=2` or `4`, `GAMES=…`): REMATCH IN PLACE for every game on the shared end screen — the real start,
  the host's game node set to its final (HOLD'EM: the real END GAME → the dealer), the guests' votes, the host's REMATCH, every phone's route sampled
  every 100 ms (nothing between the two matches), 0 refused writes, THE ROOM LINK FITS at 375 / 390 / 430 / 1440. ≈ 65 s (2) / 85 s (4).
- **THE BOOT HANG PASS (Dec 14):** `e2e-jaywalk-daily-clock.mjs "<chromium>"` (a DAILY_TEST server — JAYWALK's daily against the repo's rules,
  every page's socket watched for refusals: J1 the hide with the socket frozen · J2 healthy · J3 leaving · J4 NO SIGNAL 20 s · J5 fast taps at 4×
  CPU + a stall · J6 THE ROOM WINS; a refused copy of a chunk the node already holds = the SDK's re-send, counted `resent`) · harbor `hiddenboot`
  (street job: a real background-tab boot + a boot whose frame callbacks never come — THE TIMER FRAMES) · `wk-hidden.mjs --start <ms>`
  (hidden from the first byte, held / no callbacks) · `wk-swdead.mjs [--browser webkit|chromium]` (the worker: a cache gone, a deploy away,
  dropped fetches, a deploy INSIDE the boot) · `wk-nosw.mjs [--browser …]` (no worker: a deploy between two visits — the header + THE STALE
  COPY's one reload) · `e2e-taps` THE CHROMEBOOK's TOUCHPAD (a right / middle press never a LOST TAP; a 0-ms left click acts once).
- **THE LID TEST (THE LID PASS, Dec 16):** `e2e-lid.mjs "<chromium>" [outDir] [--only=g1-1,g1-10,g1-65,g1-live,g2-1,g2-10,g2-65,g3-host,g3-send,g3-new,g4-match] [--real]`
  on `DAILY_TEST=1 DAILY_TEST_PAIR=off node scripts/serve.mjs <port> --emu` (≈ 25 min whole). A page put to SLEEP like a closed Chromebook lid:
  the radio first (the SDK's line off — the socket closed, writes queue), the page HIDDEN (`visibilitychange` — a daily try's own end), then
  FROZEN (CDP `Page.setWebLifecycleState 'frozen'` — timers + frames stop); THE WAKE = resumed + visible while THE SLOW RADIO keeps the line down
  `RADIO_S` (35) s more — past THE WAKE HOLD's 30-s window, the Chromebook's case — then up. N MINUTES: "1" = a real minute; "10" / "65" sleep
  `LID_S` (20) real seconds and AGE the server's own stamps by N minutes (the room's `activeAt` / `hostBeat`, a try's `go` / `z` / its chunks'
  `at`) — what the server would hold (`--real`: real minutes). G1 a SIDEWAYS room of two (the host's lid 1 / 10 — a handover · 65 both lids +
  THE SWEEP's own plan · live: the sweep keeps a room its new host stamps, the idle test both sides) · G2 a JAYWALK daily try (1 / 10: every hop
  played before the lid counts · 65: the window passed — the quiet `late-daily`; the card = the server's try) · G3 a FREEFALL room (the host's
  lid: no system line from a host it no longer is · the guest's lid: two messages typed under the slow radio both land · a new room after
  seat-lost: the chat follows it). Every check: no RULES REFUSED (+ no proof-log) row. WebKit: Playwright has no page freeze — the radio + the
  hide + a blocked main thread are as close as it allows; the cases' logic is the same code (not browser-specific), so the suite runs on Chromium.
- **THE SAY CHEESE PASS (Dec 15):** `e2e-room-gone.mjs "<chromium>" [outDir] [--only=s1,s2,s3,s4]` (≈ 3 min — a FREEFALL room of two to its
  podium per case: S1 the server's idle sweep (`roomSweepPatch`, applied over REST) under both awake phones · S2 the host's line down + its page
  frozen, the sweep, the wake · S3 the seat taken by another device (`seats/{pid}`) · S4 a host handover at the final step — every phone that
  lost its seat leaves for the city, no RULES REFUSED row) · `wk-swfail.mjs [--browser webkit|chromium] [--sw new|head|old] [--only E1,…]`
  (the worker through THE LINE: E1 the code copies evicted · E2 + a second tab · E3 a second tab on an older build · E4 a worker update claiming
  the booting page · E6 the worker's fetch dropped · E7 the build question nobody answers (338306b's fast refusal — `--sw old` red) · E8 the
  cold radio (`--sw head` red in Chromium — the row's shape) · E9 the page answers NO (`--sw head` red) · E5 a cold app start, two tabs, a persistent profile; ≈ 4 min a browser) · THE LINE's
  `failMs` (an outage from the first matching request, every match dropped at once).
- **SIDEWAYS — THE HOLD + THE CAP (Dec 16 — docs/sideways.md "THE HOLD + THE CAP"):** `e2e-sideways-clock.mjs "<chromium>" [outDir] --only=hold` (≈ 3 min, two
  phones at once: the LITE ace as a page's own test ghost → HELD — its /admin row, no record on sideways-v12, YOUR SCORE IS BEING CHECKED · the
  great ghost → COUNTED; a first run's proof is the player's OWN record `pstats/{pid}/b/sideways-v12` — THE BOARD lists from the 3rd play) ·
  unit `tests/sideways-hold-cap.test.mjs` (THE LINE, the solo / match / daily hold, THE CAP) + `tests/sideways-no-bot.test.mjs` (bot.js in no live
  page's graph) · /api: server.test "SIDEWAYS — THE HOLD + THE CAP" + daily-sideways.test "THE SIGNATURE HOLDS A TRY" · rules.test "THE HOLD + THE
  CAP, D6". The signature's sweep: `Downloads\NEON\sideways-hold-cap\probes\sig-bots.mjs <repo> [--seeds=40] [--cap=300] [--match=1] [--rows]`;
  the biggest honest try: `cap-size.mjs <repo>`.
- **SIDEWAYS — `speed` AND `alloc` ALWAYS RUN TOGETHER (the owner, Dec 28):** `sideways-lab.mjs "<chromium>" --only=speed,alloc`, never one alone. `speed`'s memory
  line is NO LEAK IN PLAY: garbage is collected before BOTH heap readings, 20 s of driving keep under 1 MB (the reading before the collection is still printed). It says
  nothing about garbage: `alloc` guards that (our own code 4 KB a second, three.js 72 by night, 48 by day). A red `alloc` is fixed in the game, never at its line.
- **SIDEWAYS U11 (Dec 31 — docs/sideways.md "U11"):** three suites against a plain `serve.mjs` (`--base=`):
  `sideways-nuclear.mjs "<chromium>" [shots] [--only=first,late,cases,<a case>,words,shots] [--looks=night,day]` — THE NUCLEAR MOMENT on a fresh device's first
  run in every zone, its pictures late or missing, everything that can come during it (a case each), the words at 375 / 390 / 430 · `sideways-u11.mjs` — the title's
  first half second on a fixed clock (THE FLASH) + the city after a lost context, a reloaded daily, a late watcher · `sideways-sitting.mjs` (≈ 5 min, a timing
  run; `--shared` = beside others, no frame times) — fifteen PLAY AGAINs on one page. The lab takes its server from `E2E_BASE`, not from `--base`.
- **SIDEWAYS — THE WEATHER ZONES (Dec 17 — `docs/games/passes/sideways-weather.md`; THE DISTRICTS' harness, Dec 16, redone):**
  `sideways-weather.mjs "<chromium>" [outDir] [--only=play,look,fair,moment,tunnel,sound,lights,shots,speed,quick] [--sizes=390x844,430x932]
  [--secs=9] [--tiers=2,1,0] [--cpu=1,4] [--zones=fog,snow] [--looks=night,day] [--tag=after]` on a plain `serve.mjs` (the lab + the test
  page — never the live site): `play` the TEST PAGE hands its switches on (`/sideways-play?district=tunnel` starts in the tunnel; the old
  words) · `look` every zone × both looks (its sky on the GPU before the first drive, ITS OWN weather and no other's, the road's own
  asphalt alike in every zone; the city's = the night's, by day too) · `fair` THE FAIRNESS RULE off the picture (the same frame drawn twice, once with a weather mesh's
  colour off: the mist ≤ a third over the road band + exactly 0 on every car; the flakes' share of the lane strip ahead against the
  rest of the screen — the flakes drawn red for the reading) · `moment` the name + the whole atmosphere's crossfade · `tunnel`
  TUNNEL CITY (U10): THE MOUTH frame by frame, a minute through the city, the same city by night and by day · `sound` the
  storm's late sounds + the echo (none in CLEAR · NEON FOG) + the voice at the mouth · `lights` THE SOFT LIGHTS' row-step measure · `shots` every zone's first
  frame, bridge moment, mid-zone + a TIGHT TURN · `quick` a refine round's own (+ the storm's spray + flash frames) · `speed` THE GATE —
  the fps matrix + the zone changes: a TIMING run (the one-run lock), a FRESH browser every four cells (the beelink's headless Chromium
  stalls once ≈ 2 min into its life). Unit: `tests/sideways-weather.test.mjs` · `tests/sideways-play-switches.test.mjs`. The replay-hash
  proof: `Downloads\NEON\sideways-weather\proof\hashes.mjs <repo> <out.csv>`.
- **SIDEWAYS — THE RED CLOUD (Dec 16 — `docs/games/passes/sideways-red-cloud.md`):** `e2e-sideways-nogl.mjs "<chromium>" [outDir]` — a
  phone with NO WebGL follows its host from SIDEWAYS back to the room: two regular phones in a browser launched with `--disable-3d-apis`, each
  round SIDEWAYS → the play phase past THE FIRST GO → the room back → the guest in the room within 15 s, holding no run, no GO left open.
  `ROUNDS=20` default (≈ 5 min); the cloud job runs `ROUNDS=3` after the smoke. **A no-WebGL browser on purpose:** the launch flag
  `--disable-3d-apis` (the kit passes a launch's `args` through); the smoke's `NOGL=1` runs the cloud's browser here — there three.js's own
  "WebGL context could not be created" lines are COUNTED in a NOTE (an error only while the page can still make a context).
- **SIDEWAYS — THE LOCKDOWN CHECK (Dec 13):** `e2e-sideways-clock.mjs "<chromium>" [outDir] --only=solo|room|daily|hold [--base <a DAILY_TEST server>]`
  — THE CHUNK CLOCK on real pages (every page's socket watched for a refused write — `kit/chunk-clock.mjs#refusalWatch`; every proof node held
  against the rule read from the file) + member-only rooms; solo ≈ 8 min (three phones at once), room ≈ 3 – 7 min, daily ≈ 10 min. The unit
  half: `tests/sideways-chunk-clock.test.mjs` (the real writer on a fake clock). `e2e-sideways-match.mjs` takes `SW_CPU=<rate>` (every phone
  throttled from its join — part C's slow-phone load). A locked phone in a test = the page hidden + its JavaScript stopped (`Debugger.pause`) —
  a CDP lifecycle FREEZE sends the page to Chromium's back-forward cache (its socket closed, never back).
- **SIDEWAYS DAILY B (Dec 11):** SIDEWAYS is live from Mon Dec 14 (Mon · Wed · Fri, THE DROP the other days): its browser tests run on `DAILY_TEST=1 DAILY_TEST_PAIR=off DAILY_TEST_OFF=drop,sideways node scripts/serve.mjs <port> --emu` (any date). `e2e-sideways-daily.mjs` [--look day|night] [--fps] (THE 60 FPS GATE: the page's own rAF frames over a whole try — p50 ≤ 17.5 · p95 ≤ 20 ms · ≤ 1 % over 20 ms) · `e2e-steer-touch.mjs <plain base> --daily <that base>` (the daily try on REAL WebKit touch — the phone's UA set to a current iOS: Playwright's "iPhone 13" says iOS 15.0, under the app's SUPPORTED FLOOR). **THE DAILY SECRET IN THE /api SUITES:** a suite that wipes `dsecret` must pin `DAILY_SECRET` (daily-drop was red 3 / 16 once on a random secret: random pieces, a bot topping out early) — daily-glow · daily-jaywalk · daily-drop · daily-sideways · daily-freefall (THE TWO REDS + THE CAP, Dec 16) do.
- **THE PAIR + THE BROWSER TESTS (GLOW WORDS DAILY B, Dec 10; every pair since Mon Dec 21 — a daily is open every OTHER day):** so a
  browser test of either half needs **`DAILY_TEST_PAIR=off`** on its server (`DAILY_TEST=1` only — never on Vercel: both halves every day) — e.g.
  `DAILY_TEST=1 DAILY_TEST_PAIR=off node scripts/serve.mjs 5173 --emu` for e2e-coastclear / e2e-daily on a GLOW WORDS day; GLOW WORDS' own
  `e2e-glow-daily-b.mjs` adds `DAILY_TEST_OFF=glow` (open before its go-live day too). The /api suites test the REAL schedule (they never set it).
- **THE DAILIES' TESTS NEED `DAILY_TEST=1`**: `e2e-daily.mjs` + `wk-press.mjs` run against `DAILY_TEST=1 node scripts/serve.mjs <port> --emu` — on
  fresh emulators the dailies' go-live switch is off (no DAILY button / screen); `--emu` alone never set it. Both now ask the server first
  (`kit/daily-mode.mjs`) and stop with the fix — that was the evening "red" (Nov 16 8:05 pm + Nov 17 2:50 pm entries), not the clock, not the product.
- Harbor: `trivision-rebuild` (show job — the city rebuilt while a poster loads: all three faces), `mediacut` (audio job), `keypop` +2 cases
  (a running daily; a game arriving during the pop-up's lazy imports), `roomchat` + THE CHAT CURSOR. Unit: `audio-session.test.mjs` (was
  `audio-leave-mode`), `city-g.test.mjs`, `holdem-dealer` THE RETRY, `trivision` the loader. Retired: `audio-modes.mjs`, `audio-resume.mjs`.

## THE RULES-LAG (FR6 FIXES A, Nov 4 — the standard: a feature never fails silently when the live rules are older than the code)
LOBBY 2.0 B changed `database.rules.json`; the live database kept the old rules until the owner re-published, and the show failed silently on
every real phone (23 client writes swallowed a refusal with `.catch(() => {})`). Three things now make that impossible to miss:
- **ONE WRITE PATH** (`js/firebase.js#write`): every `set` / `update` / `remove` / `push` / `runTransaction` returns the SDK's own promise
  UNCHANGED (callers keep their catch + fallback) and a PERMISSION_DENIED is reported once per path SHAPE a page (`js/core/rules-lag.js#pathShape`
  — ids masked: no room code, uid or match id) to /admin's errors, label `rules`: "RULES REFUSED update rooms/*/meta {go} — … re-publish".
  `firebase.js#refusals()` lists them (tests + &debug). A new feature on a NEW rule still needs a fallback that works on the old rules (2B's
  pattern: the start's stamp also rides in the match's own write) — the report says it happened; the fallback keeps the player's night.
- **THE RULES AS PUBLISHED** (`tests/fixtures/rules-live.json` — last: OC10's, published by the owner Dec 21, confirmed Dec 22): `tests/rules-live.test.mjs` (the unit suite) FAILS the
  moment `database.rules.json` differs from it, listing the changed paths, until `tests/fixtures/rules-live.ack.json` names the new rules' hash
  + the line `RULES CHANGED: <paths> — RE-PUBLISH …` — and that line is the FIRST line of the pass's summary (+ exactly how: Firebase console →
  Realtime Database → Rules → paste → Publish). When the owner confirms, the next pass copies `database.rules.json` over the fixture and
  deletes the ack.
- **`oldrules`** (the harbor `lobby` job, serial): the room on THE RULES AS PUBLISHED minus 2B's three nodes — the show still plays on both
  phones AND the refusal is reported (no room code in the report).

## THE LIVE-SITE GUARD + THE TEST FLAG (FR6 FIXES A — the owner, Nov 4: real "A ROOM JUST OPENED" pushes + five real member numbers from 2B's repros)
**Tests + repros run on the emulators — NEVER rooms, players or writes on neonspeakeasy.com** (the owner's standing rule since 2B; the memory
note "Ask before touching the live site").
- **THE GUARD** (`tests/integration/kit/live-guard.mjs`): every page a test browser opens goes through `guardUrl()` — `kit/puppeteer.mjs` patches
  `page.goto` on the page class (every page of every context of every script that launches through it: the harness, the harbor kit, shots,
  pixdiff, title-perf, the benches…); `wk-room.mjs` (Playwright WebKit) guards its own (`PROD=1` alone is refused). A non-local host
  (anything but localhost / 127.0.0.1 / [::1] / *.localhost / *.test) THROWS — unless `LIVE=1` is set on purpose. `scripts/lab-export.mjs`
  defaults to the LOCAL server (the owner's marks: `node scripts/lab-export.mjs https://www.neonspeakeasy.com` — a read). `tests/live-guard.test.mjs`
  checks the guard, the patch, the flag, and that no test or script DEFAULTS to the live site.
- **THE TEST FLAG** (`&test=1` — the guard adds it to every page under `LIVE=1`; `js/identity.js#testMode`, kept by the tab across reloads +
  the room URL): no profile is made (`me.js#syncMe` returns null → no MEMBER Nº for a throwaway player), and the room push says `silent` (the
  server marks the room, pushes nothing).
- **THE ROOM PUSH's own rules** (`api/_lib/radio.js#roomOpened` + `room.js#roomPushLater`): asked 10 s after the room opened and only while
  the phone is still in it; the server wants the room's host a player + online, once a room an hour, ONE per sender an hour + 10 an hour in all
  (`PUSH_LIMITS`, rl/ — the shared `api/_lib/limit.js#take`); the push opens `/?room=CODE` (a room closed by then: "That room has closed").
- **THE LOGS PRUNED ON WRITE** (`api/_lib/prune.js`; since Dec 26 the day's own `today` call asks too, so a week without errors is cleaned as well — `api/_lib/housekeeping.js`, never waited on): a log write prunes phonelog (the newest 40), errlog (quiet 30 days) + rl/ (older than
  2 days) at most once an hour.

## THE BUSY-PC CHECK (LOBBY 2.0 A — the owner, Nov 3 8:49 pm) — before EVERY full local test run
`node scripts/busy-pc.mjs [seconds=30] [--limit 30]` samples the machine's real CPU load (all cores) for ~30 s and names the busiest
processes (Windows). Quiet → carry on. BUSY (the average over the limit) → send Ben a push "Pause Grok — the full test run is next" and wait
for his go. An idle window (Grok open, doing nothing) doesn't count — it's the load that matters. A failure that only happened on a busy PC is a
load problem, not a flake to patch.
- **THE ONE-RUN LOCK** (THE TWO MORE GIFTS PASS, Dec 12 — `tests/integration/kit/run-lock.mjs`, `tests/run-lock.test.mjs`): `e2e-harbor.mjs` takes a
  machine-wide lock (`<tmp>/ns-e2e-harbor.lock`, its pid) before any group runs; a second harbor run on the same machine WAITS for it ("THE ONE-RUN
  LOCK: another harbor run (pid n) …"), its own shards inherit it, a dead holder's lock is taken over. Why: weakstart's absolute reveal at 4×
  read 8,768 ms once with another session's work on the Beelink — six quiet runs 6.06 – 6.30 s, beside a second harbor run 7.03 s, beside 14
  busy threads 6.67 s (docs/harbor/passes/two-more-gifts.md "GROUP 0").
- **THE LOCK COVERS EVERY TIMING CHECK** (THE SMALL FIXES PASS, Dec 12 — the owner: THE TWO MORE GIFTS PASS re-ran a harbor `vault` speed check
  that went red with the unit suite running beside it). THE ONE-RUN LOCK is now a machine-wide READERS-WRITER lock (`kit/run-lock.mjs`):
  - **TIMING (exclusive)** — `e2e-harbor.mjs` (every group) + every speed / frame script through `kit/puppeteer.mjs`'s `launch({ timing: true })`
    (`card-swap` · `strip-match` · `title-perf` · `vault-bench` · `perf-signal` · `load-frames` · `highrise-tapframe` · `jaywalk-tapframe` — a NEW
    timing script adds the flag). It takes `<tmp>/ns-e2e-harbor.lock`, then WAITS until no suite is running ("waiting for the machine to be
    quiet — …"), and holds the machine for its whole run; its shards + browsers inherit it (`NS_HARBOR_LOCK_HELD`).
  - **SUITE (shared — many at once)** — every other run leaves a mark (`<tmp>/ns-run-suites/<pid>`, for its life) and WAITS while a timing run
    holds the machine: every browser script (`kit/puppeteer.mjs`'s launch — smoke, every e2e, shots), every emulator suite (`import
    './kit/suite-lock.mjs';` at the top of each `tests/integration/*.test.mjs` — checked), the unit suite: **`node tests/unit.mjs`** (= `node --test
    tests/*.test.mjs`, waits first; test files as arguments run only those). A plain `node --test tests/*.test.mjs` can't wait before its files
    start: `tests/run-lock-guard.test.mjs` marks its RUNNER for the whole run (no timing run starts beside it) and is RED by name if a timing run
    already held the machine. A timing run NAMES any suite that starts anyway ("OUTSIDE LOAD — … started during this timing run").
  - Dead holders + dead / > 6 h marks are stale (taken over / removed); the guard's runner mark lives 30 min at most (Windows reuses pids). `tests/run-lock.test.mjs`.
  - **A RE-RUN IS NEVER THE ANSWER TO A TIMING RED:** with the lock, a timing red means the CODE (or an OUTSIDE LOAD line names what broke the
    lock — then fix THAT, and measure again only because the first measurement was never valid, saying so in the pass log).

## LOBBY 2.0 A — the room in the city in the tests
- The harness (`kit/harness.mjs`), smoke, conn + presence wait for `.lobby-screen, .title-screen.is-room` (a City 2.0 room is the title in room
  mode); smoke reads the GAMES sheet's games. `e2e-chat.mjs` still drives City 1.0's lobby strip (B moves it).
- e2e-harbor's NEW `lobby` cloud job: `room` (two phones + a full room, ~2 min), `roomchat`, `keypop`, `roomperf` (the real compositor); the
  `billboard` group is in `show`. Fake players come straight into the emulator (`rooms/{CODE}/players` + `presence` — PATCH with the owner token).
- `tests/integration/profile-preview.html` — the REAL profile screen without Firebase (the look work).
- A local server started BEFORE an `/api` change serves the OLD functions (Node caches the modules) — run a fresh `serve.mjs <port> --emu`
  and point the suites at it with `E2E_BASE=http://localhost:<port>`.

## LOBBY FIXES (Nov 4) — the room's own jobs
`lobbyfix` (oneseat — three slots on one profile, playercard, leavewave, bannerfull, hostcard, newstart) + `lobbyfix2` (platefit — via
`tests/integration/plate-preview.html`, youpage, corners, arrivals, radiorest). The look run for the start + after the match:
`node tests/integration/room2-look.mjs "<browser>" ./shots-room2/ 390,402,430,1440`.

## THE SPEED PASS (Nov 4 evening) — green means green (review-6.md G)
- The `speed` cloud job: `staleroom` (out of the room: the figures walk off ringless, one toast, no stale host claim), `youcard` (the first
  painted card is the equipped one), `guestring` (WAITING / FOR HOST inside the ring at 390 / 402 / 430), `bannersky` (the banner's box above
  the skyline's tops after a match at 390 / 402 / 430 / 1440), `partyroom` (FR6 A7 — a preview link keeps `&when= &force= &lgnow=` in a room:
  a Saturday 22:15 party + the UFO + 8 in the lines + the guest list's 8 legendary strips; the speed half the mini PC's).
- G1 THE SPIDER'S TAP: `holiday.mjs#hubStill` waits for the HUB still (`mode still && far < 1 && calm && !trip`) — a roam pause is also
  `still` — and taps where that same check found it. G3: the sightings capture's `ms < 12` dropped (the frame gaps are the honest half).
- G4: the board-row seed was already in (LOBBY 2.0 A); THE VAULT's FULL LOBBY speed checks + the room's two speed checks are `skipCI` on the
  runner (no GPU path — they warned in every cloud run) with their RULE half hard (`vault.mjs#gpuCheck`); THE TAPE's WATCHDOG accepts either
  valid recovery (the reload, or the slice-end fallback — `tape-stop.js` counts `sliceEnds`).
- room2's FILE-IN: a condition (the host seen walking / through the door before the fade), not one sample.
- G8: the tail runs `panel` + `oldrules` SIDE BY SIDE (two child processes — oldrules swaps the rules, panel writes city2/live through /api:
  they never meet), then `perf` + `partyroom` alone (SERIAL — speed measurements). **SHARDS STAYS 4**: one measured SHARDS=6 run on the mini PC
  took 24 min (vs ~20 at 4), peaked at 20 GB of 32, and overloaded the machine — six timing reds + one CDP timeout, every one green alone.
- `lobby` / `room2` / `lobbyfix` SECONDS refreshed from LOBBY FIXES' cloud run's own per-group times (`harbor-jobs.mjs`).

## THE SPEED PASS B (Nov 4 night) — the new groups
- `speed` job: `fullcard` (the full card over CUSTOMIZE vs alone at 4× CPU, the real compositor + nothing moving behind it), `startglass` (no
  glass during the start + its frames, recorded), `musiccache` (E2 a + b), `rebuild` (A2: BACK TO THE ROOM → the city shown at 4× CPU, the long
  tasks; PROF=1 prints a profile), `resizekeep` (A6). `lobbyfix2` job: `leaver` (every DRAWN figure counted through the walk-off —
  `__district.drawnNow()`), `hostleave` (three slots), `twotabs` (two pages of one slot: one director, one song — headless puts the first page
  in the background when the second opens, so the visible one plays). e2e-conn: E3's `/api/time` count. Unit: `tests/speed-b.test.mjs`.
- `harbor-jobs.mjs`: the speed rows' seconds were inside a comment (so the cap check never saw them) — out now; the job split to stay < 10 min.
- `tests/integration/bytes-probe.mjs` — a fresh visit's bytes (music / the rest) in its first 25 s.

- **LOAD FIX 4 (Nov 10) — GROK'S BOOT AUDIT:** the harbor `load` group's **THE REJOIN LIMIT** (a refresh in a room with the database line dead
  → the city + REJOIN in ≤ ~10 s, no reload; the line back → into the room by itself / by REJOIN) + THE BOOT SAFETY NET's **a core sheet failed
  TWICE**. WebKit, each through THE LINE, on the emulators: `node tests/integration/wk-skew.mjs [--only a,b-radio,b-host,b-game,c] [--out DIR]`
  (THE DEPLOY SKEW — starts its own deploy A :5176 / deploy B :5177 servers (`VERCEL_GIT_COMMIT_SHA`), the line's `switchOn` + `rules` = deploy
  B's new export; `SKEW_ROOT=<tree>` serves another tree — the BEFORE run) · `node tests/integration/wk-hidden.mjs [--hides 5000,30000] [--runs 2]
  [--plain 3]` (THE HIDDEN BOOT — the page hidden mid-bake: revealed 'ready' after the return, no change after) · `node tests/integration/sw-cache.mjs`
  (the service worker: warm loads write nothing, no per-query copies, THE CAP never eats the boot (760 more files), offline still loads — its counts on `postMessage('ns:sw-stats')`). Unit:
  `tests/lazy-import.test.mjs` (no stray dynamic import), `tests/onscreen.test.mjs` (the gates on the on-screen clock), `safari-floor.test.mjs`
  (no lookbehind / static block / import attributes / regex v flag + the filter's corpus), `boot-watchdog.test.mjs` (#10 #11 #12).

## THE HOTFIX PASS (Dec 26)
On the emulators + `scripts/serve.mjs --emu`; the pass: docs/harbor/passes/hotfix-dec26.md.
- `node tests/integration/play-card.mjs "<chromium>" [--site <url>]` — PLAY NOW NEVER MOVES: every game's pop-up at 390 / 402 / 430 and two short heights, with 0 / 1 / 2 / 3 scores, no answer yet, offline, an error.
- `node tests/integration/solo-songs.mjs "<chromium>" [--site <url>] [--only solo,friends] [--measure]` — no lobby song on a solo start (≈ 5 min).
- `node tests/integration/wipe-refused.mjs "<chromium>" [--rules=repo,live] [--only=jaywalk,overclock,borderline]` — THE WIPE: not one refused write between two games, on the repo's rules and on the published ones
  (≈ 2 min; it loads rules into the running emulator: nothing else may use that one meanwhile). By hand, on a PC with room: on one core two phones with a city each stand still over 10 s and the host changes in the middle.
- Unit: `sound-left-behind` · `sw-boot-cap` · `album-scenes` · `housekeeping` · `host-wipe-rules` · `repo-growth` (a new large file anywhere).
- **LOAD FIX 3 (Nov 10) — THE FREEZE LOOP:** `node tests/integration/wk-freeze.mjs [--runs 30] [--cpu 3] [--rtt 40] [--mbps 40] [--sw]
  [--drop 0.02] [--fail RE] [--stall RE --stall-n 1] [--mangle RE --mangle-from A --mangle-to B] [--x-fail RE] [--x-stall RE] [--junk V] [--skew
  --upstream A --skew-to B] [--live] [--out DIR] [--json f]` — WebKit 402×874 @3, a cold + a warm load a run through THE LINE
  (`kit/line-proxy.mjs`: Vercel's ETag caching, a phone's line + the faults, the deploy switch), each timed to the reveal (the city shown AND the
  boot screen lifting) + the first tap (BOARD); a freeze saved with its stage. **THE MUSIC ON THE TAP:** `node tests/integration/tap-music.mjs
  [--engine chromium] [--net wifi] [--scene night|day] [--hold 18] [--notap 60 --cap 1024]` — the first tap → the station's music sounding (no voice
  before a tap); HE4: `--hold` = that many seconds after it sampled (no silent sample — the warm slice hands over to the whole song), `--notap N` = NO
  tap: the music bytes fetched in N s (each request + its Range; fails above `--cap` KB). **THE CARD
  STILLS:** `node scripts/build-card-stills.mjs "<browser>"` (`--check`).
- **LOAD FIX 2 (Nov 9) — THE BOOT CLOCK:** `node tests/integration/boot-time.mjs "<browser>" [--runs 3] [--cpu 4] [--net wifi|4g|3g] [--warm]
  [--trace] [--log] [--tap 0] [--json out]` — Chromium (CDP throttles): the boot screen, THE REVEAL, a tap on BOARD at the reveal → THE BOARD,
  the requests + bytes before the reveal by kind (+ the service worker's own fetches warm), the long tasks before (`--trace`: their pieces) and
  in the 2.5 s after it. `E2E_BASE=http://localhost:5174` = a worktree (A/B). `LIVE=1 … --live --base https://neonspeakeasy.com --tap 0` = a
  READ-ONLY timing of the live site (&test=1). **THE CLOUD SNAP:** `node tests/integration/sky-snap.mjs "<browser>" [--case late,late-rain,
  stale,stale-rain,nearstale,twice,clock|all] [--runs n] [--cpu 4] [--secs 8] [--log]` — the live path with the weather + the clock scripted,
  the clouds per frame after the reveal (`kit/load-probe.mjs#skyJudge`); exit 1 on a snap. **THE BOOT PRELOAD:** `node scripts/build-boot-preload.mjs`
  (`--check`) after a module's imports change — `tests/boot-preload.test.mjs` fails when index.html is stale; THE BOOT BUDGET:
  `tests/boot-budget.test.mjs` + the harbor `load` group (tests/integration/boot-budget.json).
- **LOAD FIX 5 (Nov 11) — NO TWO CAMERAS:** `node tests/integration/wk-double.mjs [--paths all|a,b] [--shots DIR] [--json out.json] [--log]`
  — Playwright's WebKit, 402 × 659 @3 (the owner's page between Safari's bars), his morning (Nov 11 8:30, fog); on the emulators +
  `serve.mjs --emu`; ~5 min for the 21 paths (`kit/two-cameras.mjs` lists them: `box-pre@N` = the owner's DOUBLED CITY — the city's box grows
  before the reveal with no window resize; `restore`, `bfcache`, `box-return`, `hours`, `hours-box`, `resize-hidden`, `wx-late`, `bars-*`,
  `resize-post`, `tier`, `no-observer-*` …). Each path: EVERY frame (`kit/load-probe.mjs#CAM_REC` + `camJudge`) + a PIXEL look at its steady
  moments (one copy of the billboard, EST. 1924, the blade) + one scene, one loop at the end; exit 1 on two cameras. The page's test
  controls (installed before it mounts): `__box(h)` = the city's box by a style (NO window resize), `__hide(on)` = a faked visibility,
  `__jump(ms)` = the clock (the path also shifts `/api/time`), `__page('pagehide' | 'pageshow', persisted)`. The same runner in the suite:
  **`ONLY=cameras`** (Chromium, 11 paths, three pages at a time — two on CI; ~85 s). `E2E_BASE=http://localhost:5174` = a worktree (the
  BEFORE run: 7 of 11 red on 13cd99a8). A NEW camera / box path = its `kind` in `kit/two-cameras.mjs#runPath` + its name in `ALL_PATHS`
  (+ the group's `WHAT` if the cloud should run it).
- **THE CORNER BUTTONS' 44 PT (HOLD'EM IN THE CITY — B2):** **`ONLY=tapfit`** (the lobby job, ~15 s): every corner button's REAL hit area —
  `kit/corner-probe.mjs` walks `elementFromPoint` out from each button's centre, a quarter point at a time — on the city, THE BOARD, PRISM DROP,
  OVERCLOCK + the dailies' previews at 390 + 1440; under 44 × 44 fails (the old 4 pt `::after` read 42 — an absolute box's inset counts from
  the padding box). A new screen with corner buttons = its preview in the group's `PAGES`.
- **THE BOOT CLEANUP (Dec 1) — the tools:** `load-cast.mjs "<browser>" [--engine cr|wk] [--looks night,day,dawn] [--cases cold,warm,reload,hide,slowhtml,slowcss,standalone] [--cpu 4] [--out dir]` (every presented frame of a load; exit 1
  on a light one) · `cold-start.mjs` (each sky show started at 4× CPU; `--names` = the heaviest pieces of its long frames) · `load-frames.mjs` (the long frames of a load + a return, named; `--size 1366x768 --dpr 1 --tier 0 --ua … --sw` = a Chromebook) · `e2e-oc-late.mjs` (A LATE ROUND WRITE: counted, the alarm kept) · `wheel-steps.mjs` (the wheel + its reflection,
  frame by frame). The last three measure on the real GPU (`realCompositor`) — software raster hides everything.
- **THE SCHOOL-BOOK FIX (Dec 8) — the tools:** `school-book.mjs "<browser>" [--size 1517x852] [--dpr 0.9] [--cores 2] [--mem 4] [--cpu 6] [--idle 300]
  [--resize 1366x768] [--base http://localhost:5174] [--names] [--prof]` = THE SCHOOL-CHROMEBOOK PROFILE (a ChromeOS UA, &weakdev, a December school
  afternoon): THE LOAD (the reveal row + its bakes) → A RESIZE → A TAP TO PLAY → IDLE, every gap ≥ 1.5 s + the STALL rows the page sent; exit 1 on a gap;
  `--prof` names each frame ≥ 700 ms by its heaviest functions; `--base` = the old code on :5174 for a before / after. Unit: `tests/school-book.test.mjs`,
  `tests/route-memo.test.mjs` (THE ROUTE MEMO = the old graph, 7 200 walks), `tests/backup-scripts.test.mjs` (the .ps1 files ASCII + LF, parsed).
  Harbor groups: `handoff` · `schoolbook` · `nostall` · `xmasback`. pixdiff's `xmas-night-np` / `xmas-noon-np` / `night-np` (the crowd off — its plans moved with the stall).
- **THE LOAD FIX (Nov 6) — THE BOOT IN WEBKIT:** `node tests/integration/wk-load.mjs [--scene day|grey|night|all] [--bars pre|fade|after|late|none|all]
  [--safari] [--warm] [--fresh] [--size WxH] [--shots DIR] [--log] [--frames --json out.json] [--fonts-delay ms] [--sky-delay ms] [--live]` — the
  real boot in Playwright's WebKit as an iPhone (402×874 @3), Safari's bar = the window's height 874 → 800 → 874 at a moment of the load
  (`--safari` keeps the city's 100lvh at the large viewport, as Safari does); exit 1 on any of the four (THE DOUBLED LETTERING · THE CHUNKS ·
  THE #net PILL · THE STRAY SCREEN). The probe + judge are ONE file, `tests/integration/kit/load-probe.mjs` (also the harbor `load` group's
  four THE LOAD FIX checks); the scene's cheap per-frame read for it: `window.__district.loadProbe()`. On the emulators + serve.mjs --emu.

## PASSKEYS (FRIENDS B)
- `/api`: `node --test --test-name-pattern=PASSKEYS server.test.mjs` (in tests/integration) — `kit/soft-authenticator.mjs` makes real WebAuthn answers in
  Node (a P-256 key, CBOR, signatures; `uv: false` / `origin` / `counter` overrides for the bad cases). Rules: `rules.test.mjs` PASSKEYS.
- Browser: `e2e-profiles.mjs` step 6p adds Chromium's VIRTUAL AUTHENTICATOR over CDP (`WebAuthn.enable` + `addVirtualAuthenticator` — ctap2, internal,
  resident key, UV) → ADD → `Storage.clearDataForOrigin` (a new anonymous sign-in) → BRING YOUR CARD → SIGN IN → the same card → REMOVE. The RP ID is
  `localhost` — run the page on `http://localhost:5173` (never 127.0.0.1: an IP can't be an RP ID). WebKit: `wk-keychain.mjs` (Playwright's Windows
  WebKit has no `navigator.credentials` — an inert stand-in draws the buttons; the real Face ID = an iPhone).

## DFIX3 — the dailies' probes (Nov 8 2026)
- `tests/integration/daily-probe.mjs "<browser>" [./shots]` (E2E_BASE = the local server): saves SHARE TODAY's CANVAS itself (both states × both looks — what a
  phone would share, never the page round it) + measures THE DAILY SCREEN's real frame pacing at 1× / 4× CPU, dpr 2, both looks (the stamp-down + the foil).
- `tests/integration/admin-probe.mjs "<browser>" [./shots]` (the emulators up): makes an owner profile through /api, starts ITS OWN `serve.mjs 5179 --emu` with
  that profile in ADMIN_PIDS, restores the key in a browser (that browser's uid IS the owner), seeds a few plays, shoots /admin → THE DAILIES at a phone width
  + desktop, stops its server.
- `e2e-coastclear.mjs` now also proves COALESCED MOVES (six taps on a 150 ms line = 2 calls), the dev timing + Server-Timing, and THE FADE ON LEAVING's order
  (audio/engine.js — `simulateVisible`); `e2e-daily.mjs` THE ONE-TIME HINT (once; none on a resume) and YOUR FRAME on the strip.

## CITY FIXES (Nov 8 2026) — the lost taps + the billboard
- **THE LOST TAPS:** `node tests/integration/e2e-taps.mjs "<chromium>"` and `ENGINE=webkit node tests/integration/e2e-taps.mjs` (Playwright's WebKit,
  402×874 @3, touch) — on the emulators + `serve.mjs --emu`; `N=20` taps a control (YOU / BOARD 6, HOST 8, LOCK 10), each with a random
  disturbance at a random moment; THE TAP TABLE at the end (landed · lost · rescued); a tap that hit a still-moving sheet elsewhere is an
  AIM miss (the watch's `lastDown()` names what it pressed), never counted as lost. ≈ 6 min Chromium, ≈ 9 min WebKit.
- **THE FIRST TAP (Nov 13):** `node tests/integration/wk-docktap.mjs [--base URL] [--only title,room]` (Playwright's WebKit from `~/wk`, 402×874 @3,
  touch, THE RESCUE OFF; the emulators + `serve.mjs --emu`) — each title dock button (JOIN · BOARD · PLAY · YOU · HOST, + DAILY when live) in its
  own COLD load, ONE tap at the reveal → it opens; then the room dock (INVITE · PLAY · YOU · GUESTS · GAMES · CHAT) one tap each. ≈ 2 min.
- The board's rebuild count: `__district.boardXf().rev` (+ `show`). THE BLACK HELICOPTER's per-frame heading + its pass's frame rate: harbor `heli`.
- The HOLD'EM look: `shots.mjs --preview --city 2 --qs "force=billboard-holdem" --crop bill` (+ `&holdem=open`; the paste:
  `force=billboard-holdem,work-billposter&speed=20 --wait 34000`).

## FR7 FIXES B (Nov 12)
- **PASS SCREENSHOTS STAY ON THE PC** (D4; tightened by THE HOUSEKEEPING PASS, Nov 25 — SCREENSHOTS OUT OF GIT): a pass's screenshots go to
  `C:\Users\benja\Downloads\NEON\<pass>\` (`shots.mjs --out`, an E2E's shots argument) or `shots.mjs`'s default `./shots-review/` — NEVER the
  repo. `.gitignore` keeps EVERY picture under `docs/` + `screenshots/` out of git; `tests/repo-growth.test.mjs` fails on ANY new tracked
  picture there unless it is a named row of its `REFERENCE` list (a picture a doc truly needs: a JPEG / WebP at 1×, ≤ 150 KB, `git add -f`, the
  doc named beside it). The 328 pictures committed before Nov 25 (125 MB) are the frozen LEGACY list (`tests/fixtures/repo-images-before.txt` —
  it only shrinks); deleting them would not shrink history — they go with THE PRIVATE FLIP's history rewrite (docs/launch.md).
- New scripts: `wk-edge.mjs` (THE EDGE CACHE's proof for THE LAUNCH — its checks fail on today's worker BY DESIGN until docs/launch.md step 8 ships; its counts are today's numbers — the requests a visit sends, cold / warm / after a deploy, WebKit through THE LINE with production's
  headers `prod` + a build id `build`; each visit a NEW TAB — WebKit's reload reuses its memory cache), `wk-twotabs.mjs` (THE TWO-TAB HANG — two pages
  on one context, a stuck store, a hung boot's TAP TO TRY AGAIN + "other tabs open"), `prism-nowebgl.mjs` (PRISM DROP with WebGL off, 390 / 402 / 430),
  `og-board-shot.mjs` (+ `scripts/seed-og-board.mjs` — /board's link preview from made-up rows), `scripts/deploy-size.mjs`.
- The smoke's `GAMES=` names only playable games (`overclock` · `prism` · `holdem`) — anything else stops red. THE LINE's upstream + every WebKit launcher
  go through THE LIVE-SITE GUARD. `e2e-profiles` first, on fresh emulators (its board-row check reads the first other row).

## THE DROP A (Nov 13 2026 — docs/prism.md "THE DROP")
- Unit: `tests/prism-drop.test.mjs` (the schedule, the guaranteed end, record → replay, checkpoint chains, every refusal, the phone ≡ the server
  for 12 seeds, the replay's cost) · `tests/prism-drop-judge.test.mjs` (the record on a fake clock: a whole run, a refresh, the pauses, the
  room's pause, too early, slow motion, resync, a tampered chunk, abandoned) · `board-points` (THE DROP's curve).
- `/api`: `node --test daily-drop.test.mjs` in tests/integration (its OWN file: it sets `DAILY_TEST_OFF=drop`, so the other suites' lists stay
  password · coastclear · test).
- E2E: `DAILY_TEST=1 DAILY_TEST_OFF=drop node scripts/serve.mjs 5173 --emu` then `node e2e-drop.mjs "<chromium>" ./shots-drop` (21 checks, ~40 s;
  shots at 390 × 650 / 402 × 690 / 430 × 746, the refresh + the end by day). Run e2e-daily against a server WITHOUT `DAILY_TEST_OFF` (it
  counts exactly three dailies — the fake third).
- `e2e-playnow.mjs --only lost` — THE LOST RUN (docs/profiles.md).
- THE ADD-ON (the cost check): `prism-drop-judge` asserts ≲ 30 uploads a run + no snapshot kept; `daily-drop.test` the request count, a forged
  log stored by a checkpoint + refused at the finish, THE PRUNE (the top 10 keep their logs, 7 days later none; every score row stays).
- **THE DROP B:** e2e-drop now **34 checks, ~2 min** (+ PRISM DROP's own songs + the console silent, the one-time hint + its flag, a 10 s HIDE → paused
  + resumed (the page hidden = `visibilityState` faked + the event), a SECOND phone: 3 hides, then a 30 s hide with none left → ended `late` at the
  checkpoint + 15 s and scored; shot `drop-02b-hidden`, `drop-06-away-end`, `drop-00-hint`). `daily-drop.test` + the hides + SHARE TODAY's inputs
  (no junk row keeps a hole); `daily-module.test` + THE SCHEDULED GO-LIVE; unit `drop-share`, `daily-golive`, `prism-layout` (+ the SLAM strip).
  `tests/integration/share-same.html` (open it on any local server — `window.__same`, 25 rows): + each of the three dailies ALONE inside SHARE TODAY
  = its own card. `admin-probe.mjs` **`GOLIVE=1`** = /admin's go-live rows OFF → scheduled → cancelled in the real page (390 / 402 / 430 / 1440).
  `daily-preview.html?drop=1` (`&dropst=play|progress|done`, `&view=share`) = TODAY / SHARE TODAY with THE DROP's ticket. `e2e-playnow --shots` adds
  the game card at 390 × 650 / 402 × 690 / 430 × 746.
- **THE DROP B's late add-ons:** unit `tests/prism-solo-pause.test.mjs` (the pause / resume patches, the director's hold, SURVIVAL = time played,
  SCORE RUSH's song + clock, the server's `survivalCap`); `e2e-playnow --only pause` (a solo SURVIVAL hidden 60 s: the clock + engine still, the
  3-2-1, the result = time played, the podium's board; a SCORE RUSH hidden 20 s mid-song: the song + the clock where they stopped — ~2.5 min);
  `tests/integration/drop-sample.js` = a REAL seeded DROP run to its top-out for the share previews (`daily-preview.html?…&dropseed=`); share-same
  marks COAST CLEAR's clear / ghost cards CHANGED ON PURPOSE (the name once) — CAUGHT + every "alone inside SHARE TODAY" row must stay SAME.
- **SKINS 2A (Nov 14):** unit `tests/share-rhythm.test.mjs` (ONE RHYTHM's even gaps, every section reads `RHYTHM`, no rounded shape in the
  share kit, no beam, solid junk, the crop), `tests/prism-skins-2a.test.mjs` (the watercolor: no stroked line / no hairline / no white
  highlight, the pooled shade, the blooms, the neighbours' hues, `seamAt`, the `seams` hook in the cached layer; the crayon's tweak; the
  sourced sounds), `tests/prism-tier-step.test.mjs` (by day 3 → 1 → 0). `share-same.html` = **29 rows**, every one SAME (the expected copies
  in `_old/` re-taken ON PURPOSE; + "no frame round the address" + "ONE straight line above it", both looks). Dev tools:
  `daily-probe.mjs` **`CARDS="name:query,…"`** (any share card set — `SHARE_ONLY=1 CARDS="three:state=swept&drop=1,cc:state=cc"`),
  `prism-glance.html` + `prism-shots.mjs SETS=glance` (`GLANCE_DSF`) / `SETS=skinsheet`, `prism-sfx-probe.mjs` (the skins' sourced sounds
  in a real page — needs only a static server; 30 checks) + `prism-sfx-level.mjs` (each skin's lock + clear captured on the SFX bus, K-weighted,
  beside the others' + the song — `BLOCK=1` adds the code-made fallbacks), `prism-skin-snap.mjs` A/B against a worktree of the commit before (`E2E_BASE=…:5174 … save`,
  then `check` on the working tree): after SKINS 2A's watercolor + share work 152 / 152 IDENTICAL; after the crayon's tweak 114 IDENTICAL +
  38 DIFFERENT ON PURPOSE (exactly the crayon frames that draw a block + the share cards' crayon mini).
- **SKINS 2B (Nov 14):** unit `tests/prism-skins-2b.test.mjs` (the night pool + the rotation, the NIGHT row, pins + the un-owned
  fallback, the pixel grid on whole device pixels + no blur in its art, the clear's word vs the callout, the galaxy filled — never the
  neon's dark core, only the shown skin's assets, the tiers, no pills, Grok's night sounds + their levels) + `tests/share-rhythm.test.mjs`
  rewritten for THE SHARE CARD's ONE RULE (the kit's `paintName / paintBig / paintStat` in every section + own card, the name's colours
  readable in both palettes, a modest glow, `partsOf`, the tiles only, 8 rows). **`node tests/integration/share-same.mjs "<browser>"`**
  (new — runs `share-same.html` from the shell on any static server, exit 1 on a DIFF) = **35 rows** (the expected copies in `_old/`
  re-taken ON PURPOSE; + the name check: all made / one failed / both failed × night + day). Dev tools: `prism-shots.mjs`
  **`SETS=nskins`** (pixel + galaxy: the skin's frames + `-flash` `-clear1` `-slam` `-cancel` `-reduced`) · **`SETS=nglance`** (the night's
  glance test — `prism-glance.html?look=night`) · `SETS=skinsheet` (+ pixel, galaxy) · speed: `Q="&skin=pixel" PERF_SETS=rest,heavy` at
  4× CPU with `GPU=1` · **`prism-tier-probe.mjs`** (new — AUTO under a throttled CPU: every tier change with its time + the board's
  ratio, the sky moving / still, the scanlines on / off) · `prism-sfx-level.mjs` **`SKINS=a,b`** (every skin now) · `prism-sfx-probe.mjs`
  (52 sound checks + the asset checks: the pixel font only for the pixel skin, no font / texture for neon + galaxy) · `daily-probe.mjs`
  `Q="&cc=caught"` / `Q="&pw=locked&cc=caught"` (a failed day's share cards) · `prism-skin-snap.mjs` A/B: crayon + neon 152 / 152,
  `SKINS=watercolor,paper` 86 / 86 IDENTICAL after the pass.
  **THE ADD-ONS:** share-same = **39 rows** (+ THE PASSWORD's floor: a six-row grid ≥ 22 px on the card, its section grown, short grids
  unchanged, the card still ends above the foot; `daily-preview.html` `&pw=front` = THE FRONT DOOR failed). **`tests/city-covered.test.mjs`**
  (A SCREEN ON TOP OF THE CITY OWNS THE TOUCH — `ui/layers.js#cityCovered` + where `title-taps.js` asks it) + **e2e-daily = 62 checks**
  (+ 9: REAL touches — `page.touchscreen.tap` — on every SCORES card, its edges + gaps + padding, ALL TIME, TODAY's results, and on a
  billboard's own points under the screen (`window.__district.hit` scans for them): no pop-up EVER opens — a MutationObserver counts them;
  closed, the same tap opens the game's card). e2e-daily needs **`DAILY_TEST=1 node scripts/serve.mjs <port> --emu`** (its fake third
  daily) — a plain `--emu` server ends at "the DAILY button".

## CITY E (Nov 15 2026 — docs/harbor/passes/city-e.md)
- `node --test share-card.test.mjs` (tests/integration, the emulators) — THE TAPPABLE SHARE CARD: refused (no finish · an unfinished second daily ·
  wrong size · not a PNG · too big · a closed day), accepted + the page + the picture's edge cache, a re-share replaces, /admin list + delete, the sweep.
- Run `share-card.test.mjs` and `backup.test.mjs` ONE AT A TIME (`node --test a b` runs files side by side — the backup test wipes the durable nodes).
- `node --test backup.test.mjs` (tests/integration, the emulators — NEVER THE LIVE SITE) — THE NIGHTLY BACKUP: the door (404 / 401), export → wipe →
  restore = identical, a split part, THE REAL SIZE (`SEED=<players>`, default 4000). Unit: `tests/backup.test.mjs` (THE CLASSIFICATION RULE).
- `wk-press.mjs` + SHARE TODAY (the link, ONE share() inside the lift) — needs `DAILY_TEST=1 node scripts/serve.mjs --emu` (the DAILY screen's cases
  fail on a server without it: the dailies' switch is off on fresh emulators).
- `shots.mjs --scenes board-sky --crop boardsky --webp 72` — THE BOARD's background bake; `--webp q` = any crop as a WebP still.

## THE RULES FROM CLAUDE.md (moved Nov 13)

THE CLAUDE.md DIET (FR7 FIXES C, Nov 13): CLAUDE.md keeps ONE line per rule with a pointer here; the full text it held for this area
is below, VERBATIM (as of `48e3e157`). New detail goes in the sections above, not back into CLAUDE.md.

### The doc table row

| `docs/testing.md` | running / writing tests: emulators, smoke test, each game's E2E and its env flags, previews, Lighthouse |

### NEVER THE LIVE SITE + THE RULES-LAG (FR6 FIXES A)

- **NEVER THE LIVE SITE (FR6 FIXES A):** tests + repros run on the emulators — `kit/live-guard.mjs` refuses a non-local page unless `LIVE=1` on purpose (then `&test=1`: no profile, no member Nº, a silent room push); docs/testing.md "THE LIVE-SITE GUARD".
- **THE RULES-LAG (FR6 FIXES A):** every database write goes through `firebase.js#write` (a refusal is reported to /admin, ids masked — never silent); a pass that changes `database.rules.json` fails `tests/rules-live.test.mjs` until its ack names the change, and its summary's FIRST line says RE-PUBLISH + how (docs/testing.md "THE RULES-LAG"); a feature on a new rule keeps a fallback that works on the old one.

### Look previews without Firebase

- **Look previews without Firebase:** `tests/integration/<id>-preview.html` mounts the REAL view with a scripted state through an import
  map that swaps `js/firebase.js` for `tests/integration/fake-firebase.js` (see gridlock-preview.html). Iterate screens there in
  seconds; run the E2E once the look is right.

### Working efficiently (as it stood)

## Working efficiently (what cost the most in past sessions)
- **Edits:** use the Edit tool or a script file in the scratchpad. Never put code with backticks, `$` or `\b` inside an inline
  `node -e "…"` / heredoc — the shell mangles it and the repair costs more than the edit.
- **Names:** a view's own `update(state)` shadows Firebase's `update` — import it as `dbUpdate` (RUMRUNNER lost its DONE writes to this; the
  failure was silent because the view's update() just returned).
- **Tests, in order:** `node --test tests/*.test.mjs` (seconds) → the game's `FAST=1` E2E (≈ 2 min) → the full suite once before
  committing. Don't re-run a 20-minute suite to check one fix. Run E2E suites with absolute paths and from `tests/integration`.
  The title + the city run in the HARBOR suite by group while iterating: `ONLY=core,dock,neon` (comma-separated; ~30–130 s a group);
  the whole suite once before the commit. Untouched areas need no E2E at all (a game → its own). (CITY 1.0 OUT retired e2e-title / e2e-sky.)
- **Look reviews:** `node tests/integration/shots.mjs "<browser>" --scenes night,day,halloween --sizes phones --crop dock` (scenes,
  size sets, Grand Rapids by default, crops of the dock / corner buttons / sign; `--cast <ms>` = every painted frame, the true frame
  burst for a flicker). Never write a one-off screenshot script again —
  add a scene or a crop preset to shots.mjs instead. "No look change" = `tests/integration/pixdiff.mjs` (A/B against a worktree on
  :5174, a noise floor); City 2.0's speed gate = `title-perf.mjs --ab` (a relative A/B in one run; absolute budgets are warnings).
- **Design rules that may conflict** (e.g. "visible at sunrise" vs "never over the letters" vs "a round arch" on a skyline with tall
  towers): check feasibility first — a few lines in node against the real numbers — and ask the owner which rule wins BEFORE
  building. Discovering the conflict through rounds of screenshots cost the most time of anything in Oct 2026.
- **Waits in tests:** wait for the actual condition (`waitFor(page, js)`), never a fixed sleep "to be safe"; a fixed pause only
  for something that is itself timed (a measurement window, a colour sampled mid-blend).
- **Line endings:** LF everywhere (`.gitattributes`); a CRLF working copy breaks exact-match edits.
- **A new game = rules first.** Pure `logic.js` + `director.js` with a whole-match simulation test before any pixel; then the view on the
  match kit; then one distinctive screen, reviewed at three sizes.
- Run `git status` before committing: stage the files of this task only (other work may be in the tree).

### Testing (the short version, as it stood)

## Testing (the short version; every suite and flag: `docs/testing.md`)
- **THE LOCAL TESTING RULE (Ben, Nov 14 2026 — SKINS 1's Step 0; the repo stays PUBLIC, so the cloud's full harbor run is free):** each pass
  runs LOCALLY only the unit suite + the game's own E2E (+ the rules / `/api` tests it touches, the smoke test) + the harbor GROUPS it touches
  (`ONLY=shell,sololook,…`); **the FULL `e2e-harbor` suite runs in the CLOUD on the tagged push, not locally** — the pass waits for both cloud
  runs + reports them. (Replaces "the FULL harbor suite locally before every final push". If the repo ever goes PRIVATE this flips: the cloud
  then never runs harbor on a push — THE PRIVATE-REPO WORKFLOW — and the full suite is local again.) Known noise a pass doesn't chase: PRISM
  full's REFRESH one-attack check (on the Fable list), the city's timing checks (cameras, radio, rebuild, stations, the toast).
- **PRISM DROP's SKINS (SKINS 1):** `tests/prism-skins.test.mjs` (the contract + the rotation's pure rules) · THE PIXEL-IDENTICAL PROOF —
  `node tests/integration/prism-skin-snap.mjs "<browser>" save <file.json>` on the commit BEFORE a drawing refactor, `… check <file.json>` after
  (`PAGE=1` = + 16 whole screens with the canvases hidden; 152 frames; exit 1 on any difference; this machine's rasters — a local tool) ·
  `tests/integration/prism-skin-sheet.html?skin=<id>` (a skin's sprite sheet) · `prism-preview.html?skin=<id>` (that skin directly: its look + a
  pin; `&sk=<k>` = the match's counter) · `SETS=skins node prism-shots.mjs "<browser>" <dir>` (each new skin mid-game, mid-clear, with incoming
  rows, the podium, the settings sheet's SKINS rows — `NOSAFE=1 SIZES=390x650,402x690,430x746` = Safari with its toolbars) · the speed run:
  `GPU=1 SETS=none PERF_SETS=rest,heavy PERF_TIERS=3,0 Q="&skin=<id>" node prism-shots.mjs "<browser>" <dir> 4`.
- **YOUR OWN SERVERS (the owner, FRIENDS B):** every pass starts its OWN fresh local servers (the emulators + `scripts/serve.mjs --emu`) — a server
  left from an earlier pass is stopped first (FRIENDS A's emulators were still up at FRIENDS B's start: "port taken") — and STOPS every server it
  started as its LAST step (the emulators' Java + node, serve.mjs, any preview); the summary says so.
- **THE BUILD MACHINE IS THE MINI PC** (the owner, Oct 30: "do more tests, do things locally"): a Beelink SER8, Windows 11, **32 GB**, Java (Temurin 21)
  → the emulators run HERE. Before EVERY final push run LOCALLY: the unit suite, the rules + `/api` tests, the smoke test (`GAMES=…` for a shared
  file) AND the FULL `e2e-harbor` suite (a City 2.0 pass) — the cloud run then CONFIRMS instead of discovers. Measured on it: unit ≈ 30 s (PERF-A's split), rules ≈ 27 s,
  smoke `GAMES=overclock` ≈ 30 s (an id that isn't playable stops RED — FR7 FIXES B), one harbor group ≈ 30–130 s, THE FULL HARBOR SUITE ≈ 33 min at 4 shards (~1,262 checks — FR7-A) (the default since PERF-A; PERF-B: the windows group 3 pages at a time — the shards end at ~690–890 s; ~800 checks; the machine's peak ~13 GB of 32 — models.md). **Run the full suite with nothing
  else busy** (no model bakes, no shot bursts beside it: under that load every group timed out "the harbor baked" — MODELS). Browser tests run
  OUTSIDE Claude Code's sandbox (its private AppData copy can't launch Chromium); THE GPU PIN (SHELL 2.0 B1): booted with no display, the kit pins the Radeon by its LUID — speed checks all red together → `node tests/integration/gpu-check.mjs "<browser>"` first (docs/testing.md); EVERY browser script imports puppeteer from
  `tests/integration/kit/puppeteer.mjs` (muted; on Windows software compositing — the TV runs at 29 Hz and headless Chromium followed it to ~30 fps): the local, uncommitted rule in `.claude/settings.local.json`
  (`node tests/integration/e2e-*`, `shots.mjs`, `title-perf.mjs`, `pixdiff.mjs` — run them from the repo root with those paths). Chromium:
  `C:\Users\benja\AppData\Local\ms-playwright\chromium-1248\chrome-win64\chrome.exe`. The laptop is retired (a backup).
- **GitHub checks** (unit → rules → /api → smoke, on the emulators) run **only on a pass's FINAL push** (SP6, the owner's CLOUD MINUTES, Oct 27):
  a game / app pass tags that push's commit **`[ci]`**, a City 2.0 pass **`[harbor]`** (which runs both workflows); pull requests + `gh workflow run tests`
  always run; every other push shows a skipped run (0 minutes) — run the unit suite locally before every push. Next to the Vercel deploy, never
  blocking it. Budget: ≈ 136 billed cloud minutes a pass while PUBLIC (FR7-A's count: tests ≈ 11 — ≈ 25 since THE UNIT SHARDS (Dec 7, five unit jobs, free while PUBLIC) — the harbor's 15 jobs ≈ 125); once PRIVATE only the tests workflow runs (THE PRIVATE-REPO WORKFLOW — docs/launch.md). Look at `gh run list` after pushing; a red ✗ is a broken main to fix first. Errors from real phones: `/admin`.
- **VERCEL DEPLOYS ONLY TAGGED PUSHES** (the owner's DEPLOYMENT STORAGE, Oct 27: Hobby's 10 GB went at ~300 MB a deploy on every push):
  `vercel.json#ignoreCommand` builds only when the push's **LAST commit message** carries **`[harbor]`**, **`[ci]`** or **`[deploy]`**
  (unlike the GitHub checks, which read every commit of the push) — so a pass makes ONE deployment: its FINAL push carries its tag (as above)
  ON THE TOP COMMIT; anything that must go live mid-pass (a hotfix, a docs-only fix the site shows) goes up with **`[deploy]`** (deploys, runs no
  cloud tests). Every other push shows "Canceled by Ignored Build Step" on Vercel — main stays live on the last tagged deploy.
  `.vercelignore` keeps everything no page or `/api` loads out of the deploy (docs, screenshots, tests, scripts, shots*, art) — a deploy ≈ 232 MiB since FR7 FIXES B (`node scripts/deploy-size.mjs`; the frozen games' songs left out),
  ~255 MB of it the music; a new top-level folder the site loads must NOT match it. Never write a tag in square brackets in a message that
  isn't meant to fire it (a message that NAMES the tags fires them all — write "the ci / harbor / deploy tags").
- **THE HARBOR IN THE CLOUD** (`.github/workflows/harbor.yml`, 15 parallel jobs — THE SPEED PASS added `speed`): the FULL `e2e-harbor` suite runs only on a pass's FINAL push
  (the harbor tag in a commit message — whatever the push touched, docs-only included: no path filter since FR6 FIXES A, `tests/workflows.test.mjs`) or `gh workflow run harbor` (`-f job=street`). **At most TWO cloud runs a pass**;
  never re-run to confirm a flake. A new test group: its `G()` in `tests/integration/harbor-e2e/<job>.mjs` + its name in exactly one job in
  `harbor-jobs.mjs`. Locally (the mini PC): the touched groups (`ONLY=…`) while working, the FULL suite once before the final push. Full text: docs/harbor.md.
- **THE DISPLAY CHECK (SHELL 2.0 B2 — no dummy HDMI plug):** a REAL-COMPOSITOR speed check asks `kit/puppeteer.mjs#displayAttached()` — no display
  → SKIPPED with "no display attached (a no-screen boot)", counted apart in the suite's last line (never a fail, never a silent pass); docs/testing.md.
- **THE BASELINE GUARD:** `ONLY=perf` fails above 2× `tests/integration/perf-baseline.json` (`PERF_GUARD=only` ≈ 1.5 min; `PERF_BASELINE=write`
  only when a pass changes the cost on purpose — say so). A cache keyed per frame must hold its whole working set.
- `node --test tests/*.test.mjs` — unit + whole-match simulations of all thirteen games (the ten hidden ones' quick tests kept), no deps, seconds (+ profiles/boards/XP: `profiles.test.mjs`).
- `/api` on the emulators: `node --test server.test.mjs` (in tests/integration); the whole profile flow: `node e2e-profiles.mjs "<browser>" ./shots-profiles`.
- Emulators (Java + Node): `cd tests/integration && npm install && npm run emulators`; rules: `node --test rules.test.mjs`;
  app: `node scripts/serve.mjs` → `http://localhost:5173/?emu` (`&slot=2`… for more players on one computer).
- **CONN — the database sockets:** `node e2e-conn.mjs "<browser path>" ./shots-conn` (≈ 1.5 min; `MEASURE=1` = the table only, `LINE=1` = each
  state's reasons): 0 sockets on a parked title, 1 in a room, 0 after QUIT + the grace — run it after touching room / boot / firebase.js.
- Smoke test first: `node e2e-smoke.mjs "<browser path>" ./shots` (two regular phones, the THREE PLAYABLE games started — HOLD'EM by a regular host, no owner gate — + a check that none of the ten hidden ones can start, no stray "null" — ≈ 30 s; `GAMES=cipher` = only those — the one-game check a City 2.0 pass runs after touching a shared file).
- Per game (WINDOWS: only PRISM DROP + OVERCLOCK + HOLD'EM run now — the ten hidden games' long E2Es stop until each comes back): `node e2e-<id>.mjs "<browser path>" ./shots-<id>` (env `N=8 SHOTS=0 GPU=1 CPU=4 PERF=0/1 FAST=1`); previews without Firebase:
  `tests/integration/<id>-preview.html`.
- RUMRUNNER's economy: `node scripts/sim-rum.mjs` (bot matches on the real rules, per length) before touching `js/games/rum/tuning.js`.
- Lighthouse (mobile): `npx lighthouse "http://localhost:5173/?emu" --form-factor=mobile --chrome-path="<browser>"` (targets 98–99 / 100 / 100 / 100).

## FR7 FIXES C2 (Nov 13) — the new commands
- `node tests/integration/wk-radio-faces.mjs [--base URL --root TREE] [--only plain,stale]` — WebKit as the owner: DESK → PROGRAM → LEDGER each paints its
  real content ≤ 3 s, plain + with a STALE `music.js` (its `musicFileOf` export taken away — the owner's phone). The shipped `be8c156c` fails the stale case.
- `node tests/integration/cr-double.mjs "<chromium>" --paths hours-dusk@16:40,… [--repeat N] [--shots DIR] [--diag JS]` — NO TWO CAMERAS paths in
  Chromium on their own (wk-double.mjs's twin); `--shots` keeps a red look's picture, its crisp-less twin and the PIXELS json.
  (Nov 13, the paint-order fix: `--cpu N` = CDP CPU throttle (the cloud ≈ 2); `--diag-all` prints EVERY look's match per crisp item — `s` at
  its best offset / `s00` at its own place: a crisp item that matches the city sits at s00 ≈ 4–11; ≈ 26 = a different picture over the city —
  + the marks and the first bad frames of a red run; `--shots-all` keeps every look; `hours-dusk@HH:MM:SS` sets the landing to the second.)
- `tests/now-playing.test.mjs` (NOW PLAYING imports nothing; the hub's order) · `tests/leafbank.test.mjs` (the ring's numbers).
- THE CLOUD's UNIT JOB has no root node_modules: a unit test never imports a file that reaches `api/_lib/fb.js` (firebase-admin) — check by running
  the unit suite once with `node_modules` renamed away.
- Known local flake (both trees, the harbor `cameras` group at three pages at a time): `no-observer-pre` red ~1 run in 3 ("fit … 85 ms after the
  reveal"); green alone 8/8.

## FIXES R1 (Nov 15 2026 — docs/harbor/passes/fixes-r1.md) — THE CLOUD BACK TO GREEN (THE REVIEW A3)
- **THE UNIT JOB INSTALLS NOTHING:** `tests/unit-imports.test.mjs` walks every `tests/*.test.mjs` file's STATIC import graph (+ the unit file's own
  literal `await import('…')` — one followed by `.catch(` tolerates a missing package) and fails on any path to `api/_lib/fb.js` or a package.
  `tests/backup.test.mjs` + `tests/killed-page.test.mjs` (red in the cloud since CITY D / E) now import the PURE halves: `api/_lib/backup-pure.js`
  (the lists, `tokenVerdict`, the slices, the packing — `backup.js` re-exports them) + `api/_lib/log-pure.js` (`cleanReport` — `api/log.js`
  re-exports it). Proof: the unit suite run once with the root `node_modules` renamed away (fixes-r1.md).
- **THE PAGES LOAD:** `tests/parse-all.test.mjs` parses every shipped `js/` `api/` `sw.js` file in ONE child (`vm.SourceTextModule` — 0.3 s) and
  `tests/integration/kit/page-loads.mjs` (run FIRST by `e2e-smoke.mjs`, `PAGES=0` skips; alone: `node kit/page-loads.mjs "<chrome>"`) loads the
  app, /admin, /board, /lab, /daychart in Chromium + WebKit (WebKit where `~/wk` is installed — the cloud says "Chromium only") and fails on a
  page error or a page left on its placeholder. Both were red on CITY E's `admin.js`. THE HARDENING PASS: + the ResizeObserver LOOP notice,
  counted IN the page (an init script — neither engine's page-error hook sees it reliably); `--only "/board?g=xp&p=all&labmarks=all"` (a path's
  own query kept) · `--repeat 50` · `--burn 12` (busy CPUs beside it) · `--settle 2500` · `--engine webkit|chromium` (Git Bash: `MSYS_NO_PATHCONV=1`,
  or `/board` becomes a Windows path).
- **THE `windows` TIER:** the cloud drew the city at 1.5× (its slow runner stalled in the first moments → THE ONE-STALL RULE stepped the tier);
  the stall step now runs only for a person's phone — never under automation unless `&stallstep=1` (like its memory's `&tiermem=1`). Real visits
  unchanged.
- **THE CAMERAS QUARANTINE** (the harbor `cameras` group, the `lobby` job): red on CITY B / D / E's cloud runs on ONE path each time
  (`hours-box`), green on C's; locally on FIXES R1's first run on ANOTHER (`no-observer-pre` — the known flake above), green on the rerun = a
  timing flake across paths under load, not one reproducible double. A failed path is run ONCE more, ALONE: a pass counts green and is NAMED in
  the run's warnings (`[quarantine] NO TWO CAMERAS — <path>`); a second fail stays RED. A quarantine line in a cloud run = look at that path
  (R2 may root-cause `no-observer-pre`'s "fit" frames); never re-run the cloud to confirm.
- **New scripts:** `tests/integration/wk-share-standalone.mjs` (WebKit as the home-screen app: the card uploads once, the link-only share, THE
  SHARE HOLD — red on the old reload rule) · `scores-memory.mjs --case customize` browses EVERY CUSTOMIZE tab ×3 (+ `gridAnims`: the animations
  inside a grid — 0 = still art) · `admin-probe.mjs` `BACKUPS=1` (/admin as the owner: BACKUPS + SHARE CARDS) · unit `tests/audio-standalone.test.mjs`
  (the real engine + a fake AudioContext through the standalone app's signal orders) · `tests/share-link.test.mjs`.

## DFIX5 (Nov 14 2026 — docs/games/passes/dfix5.md)
- Unit: `tests/dfix5.test.mjs` (the owner's readout GONE — Dec 23, the ping's timings + transform / opacity only, the EVERYONE ranking — ties, insert / retry,
  the backfill less x/, the view, the ticket line — and the spot icons).
- `/api`: `coastclear.test.mjs` + THE HELD RUN + the owner flag (16) · `daily-module.test.mjs` + EVERYONE ON SCORES (22 — on its own far day).
- E2E: `e2e-coastclear` 41 (+ the ping in the same event, a long-press pinged then a buoy, a number never held for the ping, the owner's phone via
  `testAdmins/{pid}` — since Dec 23: no readout, the first row clear) · `e2e-daily` 92 — it now starts from a CLEAN DAY for its dailies (every earlier run's finishers removed, the day's b + c
  kept) because the everyone list shows the whole day; + the FRIENDS box, EVERYONE before / after you play, FRIEND marks, "1ST OF 2 TODAY", the box
  unchecked on the next visit, the spot icons (BOBBY clears COAST CLEAR with one spot through /api), a same-day profile never listed.
- Previews: `daily-preview.html?state=swept&tab=scores` (+ `&friends=1` · `&scope=all` · `&look=day` · `&rank=23` · `&evday=empty`) ·
  `coastclear-preview.html?ping=1`.

## CITY A's scripts (Nov 14 — docs/harbor/passes/city-a.md)
- `wk-press.mjs` — EVERY TAP ACTS in WebKit with iOS's dropped click (every listed control once, 0 rescues; THE MOVED ROW; CUSTOMIZE YOUR CARD).
- `e2e-gone.mjs "<chromium>"` — every Firebase write frame after leave / lost host / the close / the solo podium (CDP WebSocket frames): 0.
- `tri-flash.mjs "<chromium>" [--sizes] [--times night,day] [--turns 4] [--cpu 4] [--dpr 3] [--keep DIR]` — every painted frame of the roof
  board per slat: never the old face after the new one showed (the day + 4× CPU case found THE BILLBOARD FLASH).
- `req-count.mjs` — the request numbers through THE LINE (cold / warm / after a deploy, at the live pace); `audio-hush.mjs "<chromium>"` — muted =
  nothing runs + the graph; `lobby8.mjs "<chromium>" [--cpu 4]` — THE 8-CARD LOBBY's timings + every frame > 50 ms.
- `wk-onebuild.mjs` now proves THE CATCH-UP RELOAD at a return (a simulated hide → show) + its /admin row; its synthetic builds rewrite
  `/file-hashes.json` for the files they change (THE CARRY trusts the list).
- Unit: `file-hashes.test.mjs` (run `node scripts/build-file-hashes.mjs` after ANY file change), `game-budget.test.mjs`, `audio-hush.test.mjs`.
- `e2e-daily` / anything opening the DAILY screen needs the server started with `DAILY_TEST=1` (e2e-taps' TODAY'S SCORES case too).

## CITY C's tools (Nov 15 2026)
- `load-log.mjs` + `--dpr N` · `--desktop` (no mobile / touch emulation) · `--maxframe MS` (every rAF gap after the reveal; exit 1 over it, each with
  its offset) · `--nodebug` (no &debug=1 — no PIXEL WATCH readback). THE CHROMEBOOK repro: `VSYNC=display node load-log.mjs "<chromium>" --size 1366x647
  --dpr 1 --desktop --cpu 4 --maxframe 250 --nodebug --qs "force=party"`.
- `strip-match.mjs "<chromium>" [--still] [--size 402] [--max 6] [--only ids] [--out dir]` — every slim strip's material vs its live first frame. (THE STALL FIX PASS: the pair is ONE in-viewport capture after the material's pictures decode — never two element shots; `--cpu N` throttles the page once it is in)
- Previews: `fullcard-preview.html` (the real full cards: `?cards=…&fd=1&no=…&glow=…&gilded=1&strip=1` · `?strips=all` = THE STRIP MATCH's page) ·
  `stats-preview.html` (the ☰ STATS sheet on sample numbers).
- `scripts/build-og.mjs <in.jpg> <out.jpg>` — the link preview's title composite (+ the 300-px check copy).

## CITY D (Nov 15) — the new tools — passes/city-d.md
- `tests/integration/scores-memory.mjs "<browser>" [--case scores|customize|all] [--rounds 5]` — the memory proof at 390 @3, 4× CPU: GL contexts,
  canvas pixels, live effects (≤ 3), the browser's working set, a reload marker (any local server; the previews `daily-preview &many=1`,
  `profile-preview &all=1&dev=1`).
- `tests/integration/audio-cut.mjs "<chromium>"` (FIXES R2; `ONLY=A,B,C,D`) — THE SQUEAL IS THE CUT: the master + the effects bus RECORDED sample by sample
  through the effects toggle (music off / on), mute and the leave: no burst, silent 250 ms after, a loop stopped only once silent, THE ZEROS FIRST
  (100 ms of exact silence before every suspend), the AUDIO CUT row built. ~90 s.
- `tests/integration/audio-leave.mjs "<chromium>"` — the leave in three audio settings: the output silent at the suspend (WebKit on Windows has no
  Web Audio).
- `tests/integration/scores-timing.mjs` (RTT_MS=40) — /api/daily `every` + `today` cold / warm; `scores-open.mjs "<browser>" --base … --visit 1|2|both
  [--profile dir]` — SCORES in the real app at 150-ms latency against a cold `serve.mjs`.
- **THE PROOF PASS (Nov 20) — the proof tree's tests + tools.** `rules.test.mjs` "THE PROOF PASS": 8 blocks for BOTH nodes (`jw` + `hr`) — the
  stamp, hole (a) the leaf writes (the host's own flips through the real rules), hole (b) the pre-dated GO + the lock by the stamp, hole (c)
  the early first GO, odd match ids, the count window, Call the Winner's pick, a kicked / unseated player, and THE SWITCH-OVER IS OVER (an unstamped GO refused — no date in the rules; HIGH RISE GO FIX) + one more
  copy of the rules in its own namespace (`nsEnv`: BEFORE — `tests/fixtures/rules-before-proof.json`, the rules as published before the pass).
  "THE SOLO GO's PROBE" (HIGH RISE GO FIX): the SDK's own client with the GO in the air — a look never shows an estimate (+ the plain-set control).
  `tests/proof-writer.test.mjs` (the shared writer on a fake line: 300 random host-flip matches — never a hole) · `tests/proof-pass.test.mjs`
  (the shared numbers PINNED equal to `database.rules.json`) · `tests/proof-solo.test.mjs` (a verified solo run is a counted play).
  **THE SWITCH-OVER end to end:** `node tests/integration/kit/swap-rules.mjs tests/fixtures/rules-before-proof.json` loads the OLD rules into the
  running emulator (no argument = the repo's again) → `OLD_RULES=1 FAST=1 node e2e-jaywalk-match.mjs …` / `e2e-highrise-match.mjs` (the
  stamp is refused silently, a late chunk refused quietly); the OLD CODE on the new rules = a worktree of the commit before the pass served
  on another port behind one origin whose `/api` is the new server (the pass log has the recipe).
- **THE BOOT WAIT** (`kit/harness.mjs#BOOT_WAIT_MS` = 45 s — the harness, `e2e-presence.mjs`, `e2e-smoke.mjs`): a NAMED allowance for the
  cloud runner's speed (a third phone's boot there ≈ 13 s — two cities already drawing, no GPU; 2.3 s on the mini PC). The check is
  unchanged: the boot screen must go. `tests/audio-session.test.mjs`: the nap asserts wait for the ACTUAL condition (`settle`, ≤ 4 s) after
  the time the nap should take — the cloud's "MUSIC OFF = PODCAST MODE" red (two chained timers against a fixed 120 ms margin).
- `e2e-jaywalk.mjs`: its `tap` waits until the target has stopped moving (a sheet still sliding in: the "PLAY NOW red" of Nov 20).
- `e2e-presence.mjs`: the refresh case runs on the first SKILL challenge (DUMB LUCK never ends early — the cloud flake); `SLOW=<rate>` throttles every
  phone's CPU. `wk-press.mjs` + SAVE YOUR KEY (share / copy inside the touch). The daily screen's part of wk-press needs a `DAILY_TEST=1` server.
- `tests/integration/city-away.mjs "<chromium>"` (FIXES R2 — AWAY, LIGHT) — the city's canvas MB on screen → hidden (at most half kept) → back
  (the held picture from the first frame, re-baked inside THE REJOIN LIMIT, every bake at its size again). ~40 s.

## FIXES R2 (Nov 15 2026 — docs/harbor/passes/fixes-r2.md)
- Unit: `tests/fixes-r2.test.mjs` (the pass's pins) · `tests/registration.test.mjs` (B2 T1 — every playable game in every place + T3's frame).
- `/api`: `password.test` / `coastclear.test` / `daily-drop.test` 'FIXES R2 — TAP A TICKET' (`ended`: own finished run only) · `server.test`
  'BOARD 2.0 A' (+ the `dg` path — a SCORES row's player page).
- New browser scripts (each `"<chromium>"`, serve.mjs --emu + the emulators unless said): `audio-cut.mjs` (THE SQUEAL IS THE CUT) ·
  `city-away.mjs` (AWAY, LIGHT) · `room-board.mjs` (BOARD in the room dock at 390 / 402 / 430 + PICK A GAME's marks) · `daily-tickets.mjs` (TAP A
  TICKET — finishes the three dailies in-process with `DAILY_TEST_OFF=drop`; cleans today after itself) · `you-open.mjs` (the YOU screen's layout
  shift) · `plate-hug.mjs` (the name plate hugs its text — plate-preview.html, no emulators). wk-press: + the heads-up ✕, a SCORES row → the
  player page, A8 (a fling-stop never acts) — it now cleans its seeded day.
- e2e-daily's "no tap through the DAILY screen" sweep counts `[role=button]` / `[data-press]` as controls (a SCORES card + a finished ticket open
  something now, by design). THE STRIP MATCH (`--still`, 402): 13 over 9 — pre-existing (R1's commit: 14); not this pass's.
- The frozen games' E2Es + previews: `tests/integration/parked/` (never run — README).

## FIXES R3 (Nov 16 2026 — docs/harbor/passes/fixes-r3.md)
- `tests/integration/city-away-race.mjs` (WebKit, 390 @3, serve.mjs --emu + the emulators): THE AWAY RACE — hidden → visible WITHOUT the event
  (the watchdog's frame), hidden again mid-rebuild, a focus first; 0 failed frames (`loop().failed`) + the returns' canvas peak (≤ +25 %).
- `tests/audio-leave-mode.test.mjs` (unit — the real engine on a fake DOM / AudioContext): THE LEAVE RECORD written in the handler + ONE AUDIO
  LEAVE row; modes A / B / C1 / C2; MUTED = NOTHING RUNS in all four.
- `tests/integration/audio-modes.mjs` (Chromium, the real graph; `ONLY=A,B`): what runs at an idle moment in each mode, an effect plays, the
  record in the blur's own turn, the tail before the suspend, the row on the return. (`audio-resume.mjs` is a City 1.0 test — red since City 1.0
  went; not run.)
- `tests/integration/plate-hug.mjs` 64 checks: + THE STEPPED PLATE (the bottom step's edge vs the LV line ≤ the padding; plain when as wide).
- `tests/integration/room-board.mjs`: PICK A GAME = the PLAY sheet's mark (40 px, no background, never `rc-mark`). `tests/fixes-r3.test.mjs` (unit pins).
- **Lesson (R2's cloud reds):** when a pass removes a feature, grep the harbor + E2E + /api suites for its old checks before the push.

## JAYWALK H1 (Nov 16 2026 — docs/games/passes/jaywalk-h1.md)
- Unit (Node, nothing installed): `tests/jaywalk-engine.test.mjs` (the rules are pure + cross-engine safe, the hop, determinism — twice, through
  JSON, lanes out of order), `jaywalk-sim.test.mjs` (2,000 seeds per mode: every lane crossable, the opening calm, the difficulty rising, the
  Blackbird's tell, the UFO + the Blackbird never in one stretch; the greedy + the random bot — ~3 s a mode), `jaywalk-deep.test.mjs` (deep runs,
  the caps, THE ONE-UP, hand-built logs for boom / ufo / airfield + the near-misses), `jaywalk-server.test.mjs` (`api/_lib/jaywalk.js#verifyRun`:
  forged logs refused), `jaywalk-cartridge.test.mjs` (the frame, the pure step, a whole match), `jaywalk-lab.test.mjs` (the page, the gate, no
  writes, the controls). All six: `node --test tests/jaywalk-*.test.mjs` (~8 s).
- Emulators: `rules.test.mjs` "JAYWALK H1 — the jw proof node" + `server.test.mjs` "JAYWALK H1 — the proof node" (GO alone proves a player).
- The browser: `node tests/integration/jaywalk-lab.mjs "<chromium>" [outDir] [--perf]` (scripts/serve.mjs --emu + the emulators: the door needs
  /api) — 50 checks; `--perf` = the frame rate at 390 × 844 @3 under a 4× CPU throttle; `outDir` = the shots (the look checks warp the kid up the
  course: `window.__jwLab.warp / find / pulse`). THE PAGES LOAD (`kit/page-loads.mjs`) now covers `/jaywalk-lab` (a stranger gets the door).
- The bots (`js/games/jaywalk/bot.js`) play through the REAL engine with a look-ahead on a copy of the run — a new hazard needs no bot change.
- **The final run's order (learned in H1):** start the server as `DAILY_TEST=1 node scripts/serve.mjs 5173 --emu`; rules → `/api` → smoke → **e2e-daily
  BEFORE wk-press** (it seeds the dailies wk-press's DAILY cases open) → the harbor groups → the game's own. On a plain `--emu` server the DAILY
  screen never opens (e2e-daily FATAL at the DAILY button, wk-press 32 / 35) — a wrong red.
- A check that COUNTS the games (the smoke test's HIDDEN GAMES, the harbor `cartridge` group) moves when a game starts being built.

## JAYWALK H2 (Nov 16 2026 — docs/games/passes/jaywalk-h2.md)
- Unit: `tests/jaywalk-night.test.mjs` (the 12 re-packed models: one mesh, vertex colours, no texture, never the trees · the skyline + every
  sound + the bells' exact sample counts + the credits · the sounds' table + the voice rule `sounds.js#admit` (PURE) · the scene's contract:
  the proven camera, WIDTHS [9, 11], the tiers, no point light / shadow map / recomputed normal, a view that never writes · the lab's tools).
  All seven JAYWALK unit files: `node --test tests/jaywalk-*.test.mjs` (~9 s).
- The browser: `node tests/integration/jaywalk-lab.mjs "<chromium>" [outDir] [--perf] [--webkit] [--look]` — 95 checks with both flags.
  `--perf` = EVERY TIER (`?tier=2|1|0` pins one) at 1× + 4× CPU, 15 s a row (run it with nothing else busy); `--webkit` = Playwright's WebKit
  (~/wk) as an iPhone: the scene, a hop, the audition; `--look` = the shots only (≈ 1 min — the refine loop). The lab's hooks for a look:
  `window.__jwLab.warp(lane, { x, blink })` · `find(kind)` · `pulse(lane)` · `logAt(lane)` · `setCols(9 | 11)` · `setTier(t)` · `sfx.wanted()
  / played() / sounding()`. **A warp back DOWN the course needs a `restart` first** (the wall follows the BEST lane: the shot is all blackout).
- The sounds in a headless browser: Chromium plays them (launch with `--autoplay-policy=no-user-gesture-required`; the first touch still does
  the unlock); a clipboard write is refused there → the check stands in for `navigator.clipboard` to read what COPY MY PICKS hands it.
- **The full harbor suite beside other browser work goes red on its timing checks** (`roomnote`, `roomperf`, `motion` — green alone): run it
  with nothing else busy, or re-run those groups alone before naming them.
- PRE-EXISTING reds found in Group 0 (on the commit before H1 too — not JAYWALK's): `e2e-profiles` hangs at its CIPHER podium step (step 3);
  `e2e-playnow --only lost` — "the shelf never opened" after BACK TO THE CITY at once.

## JAYWALK H2B (Nov 16 2026 — docs/games/passes/jaywalk-h2b.md)
- Unit: `tests/jaywalk-camera.test.mjs` (THE CAMERA, pure: a stand-in camera with `position.set` + `lookAt` and its own projection — ZOOM
  columns across + the kid 62 % down on six screen shapes, the lanes behind him, the follow's clamp / ease / log ride, the turn, ONE module
  for both views; THE AUTOMATIC TIER STEP on the kit's rule with synthetic phones: GPU-bound, CPU-bound, a 30 Hz cap, one long frame).
  H2's "the proven camera, WIDTHS [9, 11]" checks are now "the camera is camera.js" (`jaywalk-night` · `jaywalk-lab`).
- The browser: `jaywalk-lab.mjs` — the lab's hooks for the camera: `window.__jwLab.setCamera(zoom, angle, snap)` · `project(cells, lane)`
  (a ground point → [x, y] on the screen, 0 … 1) · `state().kidX / kidY / kidPx / zoom / angle / tier / info.camX / info.yaw`; `?zoom=` +
  `?angle=` on the link. `setCols` is gone. **A look shot of a kid on grass passes `warp(lane, { blink: 0 })`** — a warp's default blink
  hides him in half the shots.
- **A READOUT IN A SHOT IS NOT A MEASURE**: `?fps=1` shows the mean of the last 120 frames + their worst — ONE screenshot (≈ 250 ms at @3)
  or a restart inside those 120 reads "≈ 50 fps · worst 250" on a page that runs at 60. The measure is `--perf` (15 s a row, no shot inside
  it); it now also prints `HITCH` (a quiet run's worst frame vs a screenshot's own stall) and `STEP` (nothing pinned, a heavy CPU throttle →
  the tiers' own path).
- A test's regex over `code(file)` reads the file WITHOUT its comments: pin code, never a comment's words (three reds of my own making here).
- A camera method named `set(` trips the no-writes greps (`(set|update|remove)\(`): it is `choose(`.
- **THE LAB IS OPEN (H2B):** the browser check's first section is now "a stranger gets the lab": a fresh browser on a plain link → the night
  look, a hop, and **ZERO server calls** (every request's host = the page's own, `cdn.jsdelivr.net` or the fonts; none matches `/api/`,
  Firebase or a sign-in). THE PAGES LOAD's row = `#app .jw-stage` and no `.jw-deny` (the stage alone: the cloud's Chromium may have no
  WebGL — the page then says so ON its stage; a module that fails to load never puts the stage up → red). The lab's unit test greps the
  page's code for anything that could ask who is there (`whoami`, `api(`, `firebase.js`, `fetch(` …) and that nothing links to the page.

## JAYWALK H4B (Nov 16 2026 — docs/games/passes/jaywalk-h4b.md)
- Unit: `tests/jaywalk-ghosts.test.mjs` (THE GHOSTS IN STEP WITH THE WORLD — the old 75-tick delay reproduced in cars + water; the new
  ghost against `course.js`'s own tests on every frame, with the network's delay, jitter, a 20 s drop; a late hop's catch-up; no false
  deaths; the final lanes) · `tests/jaywalk-firstgo.test.mjs` (THE SAME COURSE FOR EVERYONE — a model of the start with one slow
  phone, 147 rooms, the real `startOf` + `nextStep`; H4's local echo mismatches in the same rooms).
- **The match E2E's new switches** (`e2e-jaywalk-match.mjs`): **`--lag[=ms]`** (default 900) — ONE phone on a slow line
  (`kit/lag.mjs#installLag` / `setLag(page, up, down)`: the page's WebSocket frames held, in order — Chromium's own throttle does not
  slow WebSockets; installed through the harness's new `beforeLoad(page, i)`): CHARLIE through the first match, THE HOST through the
  rematch's start · **`--start`** — THE START's measure (BOB's phone @3 under 4× CPU from the count to 3 s after GO; the `START` row)
  · **`--profile`** (with `--start`) — the CPU profile's heaviest functions through the walk inside + the count.
- Every run now logs each phone's seed + tick 0 + when it took them, and checks every drawn ghost of the match against the world
  (`window.__jwGame.state().seen` — `car` / `water` must be 0; `logs` = frames riding a log, `air` = catch-ups, `held`, `undead`),
  the ghosts' final lanes on every phone, spectating's frame pacing, and the proof's writes a minute.
- **THE ADD-ON (THE SHARE = THE PICTURE ONLY):** `tests/jaywalk-share.test.mjs` · `cd tests/integration && node --test
  share-card.test.mjs` (the emulators — "A RUN's CARD") · both JAYWALK E2Es stub the share sheet (`shareLink(page, selector)`: what
  was shared, the link's page, its picture) and remove the run cards they uploaded (`dropRunCards` — `share-card.test.mjs` expects an
  empty `shr`).
- The view's hook gained `timeline()` ([ms after tick 0, the frame's length, its work]) and `state().adopts` (each course a phone
  took: when, on which tick).

## JAYWALK H4 (Nov 16 2026 — docs/games/passes/jaywalk-h4.md)
- Unit: `tests/jaywalk-match.test.mjs` (ONE LIFE in every mode · THE FIRST GO → the seed + tick 0 · a whole 3-player match through the
  pure director with bot logs in stamped chunks · the silent player · `endedFor` · Call the Winner · the server's `jaywalkMatch` = the
  host's rows · THE DROPPED SIGNAL: 30 s / 60 s / two drops / over the run's end count in full; slow motion, a pause, a 95 s drop, a
  fake drop are cut; the future + a backwards clock refused) · `tests/jaywalk-causes.test.mjs` (THE CAUSE LINE NAMES THE VEHICLE: ONE
  source — `vehicleAt`; every vehicle kind + the train through the game's path and the lab's; no generic line in any JAYWALK file) ·
  the older JAYWALK tests re-pointed (no lives / blink / respawn / one-up; PLAY AGAIN; THE SIGNAL).
- Emulators: `rules.test.mjs` (the jw node's `k`) · `server.test.mjs` "JAYWALK H4 — THE MATCH" (a guest reports first → all three
  credited from the server's replay; the silent player; a report after the rematch; the gates) · the smoke test's JAYWALK start (a
  page that asks: `window.__nsPreview`, for that row alone).
- **DAY SMOOTH's E2E:** `node tests/integration/e2e-jaywalk-daysmooth.mjs "<chromium>" [outDir]` (`E2E_BASE`; ~2 min): two solo runs on New Year's Eve by day, the page as it is, then with
  `&jwclock=old&daygpu=old&sky=old`; how even a mover's steps are under a busy page. (`createHarness({ query })` adds to every phone's address.)
- **THE MATCH's own E2E:** `node tests/integration/e2e-jaywalk-match.mjs "<chromium>" [outDir] [--perf]` (~1.5 min, ~2 with `--perf`;
  three phones on the kit's harness, the GPU path): a PLAIN host (THE GO-LIVE PASS — the room's game list shot, no TEST mark) → GO → the same course + clock → ghosts → the live order → out →
  Call the Winner → watching → the end → the podium → the server's replay → the report for all three → the share image → a rematch;
  `--perf` = a 4-player match (3 ghosts) at 390 × 844 @3 under 4× CPU, every tier.
- **The solo E2E** gained the share image, the non-pill tubes, the named vehicle — and **`--drop`** (THE DROPPED SIGNAL with a REAL
  offline gap: `goOffline` for 30 s then 60 s mid-run while the bot plays on, `goOnline` → the server's replay counts the full run;
  ~4 min more).
- **The lab check** (`jaywalk-lab.mjs`): + EVERY VEHICLE NAMES ITSELF (a kid stood on a road lane of each kind → the end line), `--h4`
  = H4's look shots; **THE POSTER:** `node tests/integration/jaywalk-poster.mjs "<chromium>" <outDir>` (the two PNGs, zero server calls).
- **THE LINES** (the second add-on): `tests/jaywalk-lines.test.mjs` + the solo E2E (it makes a second profile — LIAM — seeds their
  `pstats/{pid}/b/jaywalk-solo` + the owner's `pfr/{pid}/f/{friend}` on the emulator, then plays a first-ever run and the next one).
- THE MOTHERSHIP's tick is proven at the rules only (no bot survives six minutes with one life).

## JAYWALK H3 (Nov 16 2026 — docs/games/passes/jaywalk-h3.md)
- Unit: `tests/jaywalk-solo.test.mjs` (THE COURSE PICKED AFTER GO · the chunks' clock · THE SPEED CHECK both ways — a log from the future
  refused, a slowed / paused one cut, an honest one + 3 s of lag passes · the server's own result → `jaywalk-solo` · the solo director +
  HOP AGAIN's next run · the cause lines + the vehicle read back · the phone's side of the proof from its source · HOW TO PLAY + YOUR
  TABLE) + `jaywalk-sim` (H3 — THE LOGS: all four lengths, the curve, uneven gaps; the fairness sims on 2,000 seeds a mode).
- Emulators: `rules.test.mjs` (the jw node: a chunk = { s, at === now }, written once) · `server.test.mjs` "JAYWALK H3 — THE SOLO RUN"
  (the owner-only gate, the best from the replay — never the claim —, the moved-on room, runs 9 s apart, a forged + a slowed log, no
  proof = 403, YOUR TABLE).
- **The solo game's own E2E:** `node tests/integration/e2e-jaywalk.mjs "<chromium>" [outDir] [--perf]` (the emulators + `serve.mjs
  --emu`; ~1.5 min, ~3 with `--perf`): A STRANGER (THE GO-LIVE PASS — no owner set-up) → PLAY → the shelf's four rows, JAYWALK unmarked → PLAY NOW → GO with the server's time → the
  seed → taps → the stamped chunks → out → the end screen → the report counted from the replay (it runs `verifyNode` on the emulator's
  own node) → NEW BEST → HOP AGAIN ×4 (**`HOP_AGAIN_MS`** = the tap → a course ready to hop) → a forged log refused → BACK TO THE CITY.
  `--perf` = the REAL view at 390 × 844 @3 under a 4× CPU throttle, the bot playing (it hops again when a run ends), 7 s a tier: `PERF`
  rows (fps · frame · p95 · worst · work · draw calls).
- **THE TALL SCREEN (Dec 15):** `node tests/integration/jaywalk-tall.mjs "<chromium>" [outDir] [--only=short,lab,run] [--tag=after]` (the emulators +
  `serve.mjs --emu`; ~10 min) — no black band at the screen's foot on every phone height: `short` (an emulated home-screen app laid out short — the
  stage + canvas to the SCREEN's foot; a layout check) · `lab` (5 sizes × day / night × the start + mid-run, the wall 2.5 · 3.5 · 5 behind) · `run`
  (the real game at 402 × 874, a steady bot past lane 60, a frame every 0.7 s; its shots → outDir). The foot reader: `kit/jaywalk-foot.mjs`.
- The view's test hook `window.__jwGame` (`state()` · `hop` · `bot(on)` · `setTier(t)` · `frames()` / `cost()`) exists ONLY on a local
  emulator page (`localhost` + `?emu`) — never on the live site.
- The lab check: `--h3` = H3's three shots only (the water + the logs, a car from behind, the truck); its camera-default checks are now
  STRAIGHT first, TURNED one switch away.
- A look-shot warp DOWN the course after a warp up needs a `restart` first (the wall follows the BEST lane — the shot is in the dark).
- A hand-built scenario that waits beside a hazard must not out-wait the wall (5 lanes behind the best at 0.6 lanes / s): H3's log change
  moved the bot's arrival and `jaywalk-boom`'s kid was caught by the blackout — `atFlightPath` now picks a course whose tell is 40–200
  ticks away.
- An edit script's regex / escaped quotes through a Bash heredoc loses a backslash layer: write the script with the Write tool, then run it.

## JAYWALK H5A (Nov 16 2026 — docs/games/passes/jaywalk-h5a.md)
- Unit: `tests/jaywalk-sim.test.mjs` gained THE AREAS (the table · each area's lean in both laps · 192,000 lanes of all 8 areas + the
  loop crossable on 2,000 seeds, ≤ 3 water / rail lanes in a row, a lane the same whatever the build order · the greedy bot DROPPED AT
  EVERY AREA's GATEWAY, 2,000 seeds a mode · runs through 3 + areas = their replay) — the whole file ≈ 9 s; `tests/jaywalk-areas.test.mjs`
  (the view: an obstacle drawn only where the rules have one, every other piece in the edge columns, the signature pieces' lanes,
  the gateway — `areas.js#dressLane` + `sigOf` run in node, cut out of the source: they need no three.js); `tests/jaywalk-cues.test.mjs`
  (the sounds' limits on real runs through the engine: the bell = the near rails' tell tick for tick, one train-pass a pass, ≤ 2 car
  passes, ≤ 1 horn per 3 s, the lights dying only near the kid; the table's priority; the player's caps); `tests/jaywalk-night.test.mjs`
  (the kid's file: his bones + poses, no texture, the paint; the two landmark models; no light trail on any vehicle).
- The lab check: **`--h5`** (`--h5=kid` · `--h5=areas`) — the look only: the kid's states (start · mid-hop each way, held by the
  lab's `hold(k)` hook · on a log · every hit) + EVERY AREA (its gateway + three ground-lane views — the kid stood on a ground lane
  at a free column) + the loop's second-lap gateway → `<outDir>/` + `<outDir>/areas/`. **`--perf`** gained THE HEAVIEST AREAS at 4×
  CPU: DOWNTOWN · THE LIGHTHOUSE · THE RAIL YARD, tier 2 + tier 1, the bot playing four slices of each stretch (≥ 57 fps each).
- `e2e-jaywalk.mjs` gained **THROUGH THE AREAS** (step 6c): the bot's solo run past lane 155 (PLAY AGAIN until one gets there —
  ≤ 10 tries, ≈ 45 s a try): each gateway's name flashed, the landmark sound asked, the world's cues, the new kid drawn, the
  server's replay = the phone's lanes. It adds 1–4 minutes to the suite.
- A hand edit through a shell heredoc lost its `\'` twice in this pass (the memory note "generated edits eat backslashes" again):
  every test / source edit with a backslash went through a script FILE in the scratchpad.
- **`--nums`** (the lab check — H5A's add-on, THE BIG NUMERALS): 17 · 71 · 111 · 117 · 172 · 711 on the share card at its own size
  (one PNG a number) + as the small link preview + on the lane counter / the end screen / the record's gold →
  `<outDir>/nums-*.png`; `tests/jaywalk-numerals.test.mjs` (the room + the foot on a stub canvas; every place wired).
- **wk-press + e2e-daily after 7 pm ET (Nov 16):** both went red on the DAILY screen / button with fresh emulators — the same on
  the code from before the pass (`wk-press.mjs --base http://localhost:5174` against a worktree). Before blaming a pass for a
  dailies red in the evening, run that A / B.

## JAYWALK H5B (Nov 16 2026 — docs/games/passes/jaywalk-h5b.md)
- Unit: **`tests/jaywalk-day.test.mjs`** (new — THE SWITCH: both looks, the views read `body[data-look]` live, per phone, the lab's
  LOOK tabs, the music follows the look · THE FOG BANK's words · A VIEW ONLY: no rule / replay / server file knows the look · THE SCENE
  BY DAY: `DN(night, day)` on every lane kind, the tells in sunlight, the fog bank = the blackout's own darkness, light vs paint, the
  painted gate, only the look on screen fetched · THE LANDMARKS IN THE SKYLINE · THE HEADER + the day words · THE REFUSED CHAT WRITE ·
  the add-ons: BLUE ON THE GROUND = WATER — no area's neon / paint / lamp, no line, no runway light, no lane marking is blue-led, ONE
  blue ground in the shader; the friend line a tape between posts · THE RAIL SIGNALS flash only in the tell); `tests/jaywalk-cues.test.mjs`
  (no car-pass anywhere — cue, row, file, code; the horn's gain 0.5; the train sounds' fade: the take's own end, a stop, a dropped voice,
  stopAll); `tests/jaywalk-areas.test.mjs` (the gates' HERO pieces: on the gate lane's edge columns, one a side, the area's own; every
  ground has its day colour); `tests/jaywalk-night.test.mjs` (the day band ≤ 150 KB; the water's new palette, its flow, its bold foam);
  `tests/jaywalk-lines.test.mjs` (the friend line is neon pink).
- **JAYWALK TAP (Nov 30):** `jaywalk-tapframe.mjs "<chromium>" [--wk] [--trace]` (the tap + landing frames, lift → moving; `TF_S` · `TF_CPU` · `TF_Q`) · `jaywalk-countpix.mjs "<chromium>" --wk` (the count pixel for pixel) · `jaywalk-tapmeter.mjs "<chromium>"` (the queue + the TAP line in the page).
- **H5C — `jaywalk-lab.mjs "<chromium>" <outDir> --h5c[=basics|sky|fog|ground|gates|lines|tail]`**: THE FRESH-EYES REVIEW's shot set, day + night (→ `<outDir>/h5c/<group>/`) + its checks (the skyline's picker on the page: the opening's picture, the next one fetched 12 lanes before its gate, the cross-fade, ≤ 2 held, the loop, the night's one picture + its neon landmarks; the gate sign's foot above the kid's cap on all 16 gates; the lines' words on top). **`e2e-jaywalk-match.mjs … --four`** (with `N=4`) = a 4-PHONE match (DANA joins by night; every count in the script follows `N`) — the cloud's run stays three. In its "BOB stands still" step BOB's bot is switched off only once he stands on a GROUND lane (on a road a car took him before the step's window — a red that came and went with the run's random course); a red there prints both phones' ghost tags. `tests/jaywalk-skyline.test.mjs` = the picker (PURE) + the view's half + THE FAR EDGE; `tests/jaywalk-cues.test.mjs` = + the train horn on real runs (one blast, only at a warning's start), no old bell / landmark row, file or cue.
- **H6B — `jaywalk-lab.mjs "<chromium>" <outDir> --h6b[=sky|gates|chips|lane|shops|tail|credits|jet|ufo|ship]`** (`kit/jaywalk-h6b.mjs`; the shots → `<outDir>/<group>/`): THE FINAL POLISH's look checks, day + night — the painted night skylines (one a area, ≤ 2 held, the lights a landmark covers off, the night's own rest offset), THE LOOK SWITCH mid-fade, THE GATE SIGN's window at every gate (up 9 lanes out · gone at 3 · gone in it), the compact chips (the game's own markup + css over the lab's scene: 4 + 8 players in 3 areas), `?lane=395` (WARPED, never REPLAY = LIVE, zero server calls), DOWNTOWN's storefronts (on demand), the tail light bar (each vehicle each way), JAYWALK's Credits group — and `jet` · `ufo` · `ship` = H6A's own drive through each moment, its shots into `blackbird/` · `ufo/` · `ship/`. **THE MIX — `node tests/integration/jaywalk-mix.mjs "<chromium>" [--md]`**: every cue's LUFS + peak at the SFX bus, measured in Chromium's OfflineAudioContext (needs only `serve.mjs`; exits 1 if a cue clips or a file is missing; `--md` = the pass log's table). **THE END SCREEN's MEMORY — `kit/jaywalk-mem.mjs`** (`memAt(page)` — the MB of pixels the page holds: the 3D buffer + the bloom + every canvas + the kept picture; `JW_FINAL_BUDGET_MB` = 20): `e2e-jaywalk.mjs` asserts it on all five solo final screens (+ never growing), `e2e-jaywalk-match.mjs` on every phone's; each prints its `MEM …` lines; `E2E_DPR=3` runs the solo check's phone at a phone's own pixel ratio (the before / after numbers: the pass log).
- **H6A — `jaywalk-lab.mjs "<chromium>" <outDir> --h6a[=blackbird|ufo|ship|perf]`** (`kit/jaywalk-h6a.mjs`): THE BIG MOMENTS driven in the lab (its hooks `setT` · `freeze` · `ufoAt` · `flight`), day + night → `<outDir>/h6a/<group>/` + their checks (the module + the three models fetched ON DEMAND, the real models on screen, the glint inside the tell, THE ABDUCTION's ≈ 2 s, the 10 s warning, every kid lifted, nothing reads TAKEN); `perf` = the three moments + the on-demand load at 4× CPU, day + night, tier 2 + 1. **`e2e-jaywalk-match.mjs` step 8c**: a SCRIPTED finished match whose owner is still in at the cap (a paced bot log on the room's own course, its proof nodes written as the phones would) → the server's replay grants the cards, the CARD REVEAL on the podium, the gold finish, NEW BEST on a match end screen. Unit: `tests/jaywalk-h6a.test.mjs` (the feats, the server-only rule, each awards once, YOUR BEST ANYWHERE, REPLAY = LIVE through UFOs / flight paths / the cap — a pinned paced run with all four feats, the moments are a view on demand); `/api`: `server.test.mjs` "JAYWALK H6A".
- **The lab check — `node tests/integration/jaywalk-lab.mjs "<chromium>" <outDir> --h5b[=day|gates|addons]`** (shots + checks at 390 ×
  844 @3): `day` = LOOK: DAY (the scene, the stage, the band; the day picture fetched; no bloom), the start, a run, the road, water +
  a log, a train coming + passing, the flight path quiet + in its tell, THE FOG BANK coming → LOST IN THE FOG (and THE LIGHTS WENT OUT
  back by night), every area + its gate by day (`day/`); `gates` = every gate by night — coming up to it in the middle column (both
  hero pieces on the screen ahead), on the gate lane two columns from each edge (that side's piece beside him), its landmark in the
  band (`gates/`); `addons` = the water, the friend line on grass / a road / water, the rail signals in the tell · mid-pass · just
  after the tail, night + day (`water/`, `rail/`). **`--perf` now measures the heaviest areas BY NIGHT AND BY DAY** (tier 2 + tier 1, 4× CPU).
- **`e2e-jaywalk.mjs`** (the emulators): the GAME LOOK set explicitly (AUTO = the real sun: a check must pick) — NIGHT, then DAY mid-run
  (the scene + the stage + the band re-theme at once; the same course + clock; no bloom; the day deck), the end screen's header
  JAYWALK · SOLO, back to NIGHT. **`e2e-jaywalk-match.mjs`**: every refused write on any of the three phones is collected from the first
  join; the host + BOB on DAY, CHARLIE on NIGHT (each phone its own look, the same match), CHARLIE switches mid-match; step 7b — on
  the final screen: 0 refused, the header JAYWALK · MATCH, the winner's line in the chat, **the host reloads on the final screen → 0
  refused**; step 8b — **the host's phone goes away on the rematch's final screen → a guest claims the room → 0 refused**, the owner
  comes back, MAKE HOST in the room. (Proof it bites: the same run with the old `js/chat/chat.js` → `[rules] refused: set chats/*/m/*`.)

## JAYWALK — THE GO-LIVE REVIEW (Nov 17 2026 — docs/games/passes/jaywalk-review.md)
- Unit: **`tests/jaywalk-recorder.test.mjs`** (THE RECORDER AND THE JUDGE ARE ONE BOUND: the bound both ways across every mode's cap ·
  60 mash runs at 16–60 taps a second · a REAL run to the Mothership — `tests/fixtures/jaywalk-ship-run.mjs`, 2,437 hops — through the
  phone's own loop with taps in her tick) · `jaywalk-skyline` (`SKY_MAX`: the slide stops where the count would meet the landmark; a
  match's pin; the count's sizes pinned with it) · `jaywalk-day` (the Blackbird's day tell: its contrast computed; the fog's shape 10,
  its lip) · `jaywalk-h6b` (the scene rests → the ship's loops fade; the lost context; the release) · `jaywalk-night` (`carTint`: all 8
  player colours × 5 slots) · `jaywalk-solo` (HOW TO PLAY: nine lines, nine drawings, true by day).
- Rules: `rules.test.mjs` "JAYWALK — THE GO-LIVE REVIEW: the host never deletes the LIVE match's proof tree".
- **`node tests/integration/wk-jaywalk-mem.mjs [outDir] [--runs=10] [--no-match] [--daily] [--daily-only]`** — THE MEMORY ON WEBKIT (Playwright's WebKit, ~/wk;
  "SKIPPED" + exit 0 where it is not installed: the cloud): 390 × 844 @3, the owner's phone plays TEN solo runs in a row, then FOUR
  WebKit phones play a match; every FINAL screen's held pixels (`kit/jaywalk-mem.mjs` — the same sum as the Chromium checks) under
  `JW_FINAL_BUDGET_MB` (20), the scene resting; + the tab's own process (Windows working set — printed; it may not climb > 80 MB from
  run 2 to the last). A tap on a sheet that is still sliding in is repeated until it lands (`tapUntil`). DAILY FIX: every JAYWALK view
  count waits for a SETTLED GC (`settledViews` — churn until ≤ 3, up to 45 s; WebKit's collector frees old views LAZILY, ~12 s late — the
  limit is never loosened); `--daily` adds JAYWALK's DAILY, 3 tries in a row (needs `DAILY_TEST=1 node scripts/serve.mjs`: the row is
  opened from today on the emulators, then closed).
- `e2e-jaywalk.mjs` step 7c — THE LOST CONTEXT: the WebGL context is lost on purpose mid-run (`WEBGL_lose_context`) → a new scene
  within 1.5 s, it draws, the run never stopped.
- The lab's perf kit (`jaywalk-lab.mjs --h6b=perf`): a look switch FAILS on any frame over 70 ms (the first of a session included —
  it was 130–150 ms). `--h6b=chips` shoots a MATCH run (the band's pin).
- The size budget: `tests/integration/game-budget.json` jaywalk 2,450 KB — after the review 2,447. A JAYWALK pass that adds code cuts
  comments first (full-line comments only; `git show <rev>:file` against the file, every code line identical) — never the line.

## DAILY A (Nov 18 2026 — docs/games/passes/daily-a.md)
- `kit/cc-touch.mjs` (run by `e2e-daily.mjs` section 0, or alone: `node tests/integration/kit/cc-touch.mjs "<browser>" [--base …]`): COAST
  CLEAR's CC_DIG_ON — both settings on the real view's preview page (`&dig=up|down`) + THE TOUCH GUARD + THE FITTED BOARD at 375 / 390 / 402 /
  430, night + day, with and without the hint.
- `/api`: `node --test daily-jaywalk.test.mjs` in tests/integration — its OWN file (`DAILY_TEST_OFF=jaywalk` opens the OFF row; the other
  suites' lists stay as they are). Unit: `tests/jaywalk-daily.test.mjs`, `tests/daily-best.test.mjs`. Rules: `rules.test.mjs` "DAILY A".
- DAILY B — `e2e-jaywalk-daily-run.mjs "<browser>" [shots-dir]` — the REAL screens (on a `DAILY_TEST=1 DAILY_TEST_PAIR=off … --emu` server; it schedules JAYWALK +
  THE DROP from today — `progress/dlive` — and removes both at its end; run it AFTER e2e-daily): the 4-ticket FIT at three phones × both looks
  (the preview page), then a player's day — 4 tickets + 4 segments, 3 tries (STOP, a refresh, THE ROOM WINS), ADMITTED only at the end, YOUR
  BEST from the daily, SHARE TODAY's 4 sections. Unit: `tests/daily-b.test.mjs`.
- `e2e-jaywalk-daily.mjs "<browser>" [--base …] [--shots …]` — on a `DAILY_TEST=1 DAILY_TEST_PAIR=off … --emu` server; it opens the row through THE SCHEDULED
  GO-LIVE (`progress/dlive/jaywalk` — removed at its end; the server caches it ~30 s, so run e2e-daily BEFORE it, never right after).

## HIGH RISE — THE ANTI-CHEAT (Nov 29 2026 — docs/games/passes/highrise-anticheat.md)
- Unit: `tests/highrise-anticheat.test.mjs` (9, ≈ 1.5 s — THE FULL 500-seed sweep + the scripts, the judge → the report → RELEASE, THE COPYCAT, a match's
  END-BURST, the daily's words). The tables: `node scripts/highrise-hold-sim.mjs 1000` · `… --copy 60`. /api: `server.test.mjs`' last case ·
  `daily-highrise.test.mjs`' THE HOLD on a day. Screens: `e2e-highrise-daily-b.mjs` section 3c.
- A suite whose bots tap the dead-on tick past 40 floors sets `testHrAntiCheat` = false on the emulators (e2e-highrise · e2e-highrise-match).

## HIGH RISE S1 (Nov 18 2026 — docs/games/passes/highrise-s1.md)
- Unit (`node --test tests/highrise-*.test.mjs`, seconds, no install): `highrise-engine.test.mjs` (20 — every rule with hand-built tap logs:
  the perfect snap, the cut, grow-back + its cap, too thin, a miss, THE FUSE = TOO SLOW, the finish, the cap, the axes, the seeded ends, the
  wobble's band, integer-only state, the same log twice = the same run, FAIR TAPS) · `highrise-server.test.mjs` (5 — `api/_lib/highrise.js`:
  honest bot logs accepted, every forged case refused by name, the judge == the live engine for 500 bot runs) · `highrise-sim.test.mjs`
  (4 — the FAST 200-seed bands of the owner's targets: a tuning slip goes red) · `highrise-lab.test.mjs` (6 — the page, the lab's WHOLE
  module graph walked: THE LAB NEVER COUNTS; HIGH RISE invisible to the app; the view's tower == the engine's however the events are batched).
- The full sim table: `node scripts/highrise-sim.mjs 2000` (≈ 0.4 s).
- The browser: `node tests/integration/highrise-lab.mjs "<chromium>" [outDir]` (outside the sandbox; `scripts/serve.mjs` is enough — the lab
  uses no emulator): 45 checks — the lab at 390 × 844, a bot run through REAL taps (CDP touches timed at each slab's perfect moment),
  NO request but the page's own static files + the three.js CDN, no counted module, nothing stored, REPLAY = LIVE ✓, the mode switch,
  `?mode=` `?seed=` `?fps=1`, + the 375 × 667 and 1440 × 900 shots. THE PAGES LOAD (`kit/page-loads.mjs`) covers `/highrise-lab`.

## HIGH RISE S2 (Nov 18–19 2026 — docs/games/passes/highrise-s2.md)
- Unit (`node --test tests/highrise-*.test.mjs`, seconds, no install): 48 — `highrise-engine.test.mjs` (21: + SOLO PAST 200 KEEPS
  TIGHTENING — the curve past floor 200, no perfect tick on an odd sweep under 30, MATCH + DAILY pinned to S1's runs by digests — and
  THE RANKING by perfects) · `highrise-sim.test.mjs` (5: + the near-perfect bot falls on floor 350–410, nobody is stopped by the sim) ·
  `highrise-play.test.mjs` (11 — the page + NOTHING COUNTS: its WHOLE module graph, static + lazy, THE DOOR, the only storage; the run
  on the page; the camera pinned to the lab's; the height areas + the slab colours; YOUR BEST; the sounds' table, the chime's scale, the
  triggers on real runs; the night look's static rules) · `highrise-server.test.mjs` (5) · `highrise-lab.test.mjs` (6).
- The full sim table: `node scripts/highrise-sim.mjs 2000`.
- The browser: `node tests/integration/highrise-play.mjs "<chromium>" [outDir] [--look] [--perf]` (outside the sandbox;
  `scripts/serve.mjs` is enough — the page uses no emulator): **86 checks** — the page at 390 × 844 @3, a bot run through REAL taps (CDP
  touches), the HUD, the end card above the top slab, REPLAY = LIVE ✓, the sounds asked of the engine, THE AUDITION through real taps
  (the chime's scale, USE B remembered, COPY MY PICKS), YOUR BEST (the tag clear of THE DROP ZONE → the gold tape + NEW BEST), the
  bands + the plates held, THE LOST CONTEXT (lost on purpose → rebuilt on the same tower), NO PAUSE behind a hidden page, THE DOOR (0
  requests to /api with the sound on), the network log, `?seed=` `?mode=` `?fps=1` `?tier=`, reduced motion (0 sparks), 375 × 667 ·
  430 × 932 · 1440 × 900, + THE FRESH-EYES REVIEW's finds each with its check (`--review` alone: 16 — a Safari tab's height, MADE IT on the small phone, MUSIC OFF still sounds, a best 300 floors up, a WebGL 1 context, a rebuild with no context, FASTER under a streak, the tape through a rebuild). `--webkit` = Playwright's WebKit as an iPhone (6). `--look` = the review's shots only (every band, the cut, the perfect, YOUR BEST, the end, the sizes) ·
  `--perf` = the frame rate at every tier at 1× + 4× CPU, the bot playing (12 checks). THE PAGES LOAD covers `/highrise-play`.
  **`--hitch` [`--webkit`] = THE LAG HUNT's long run** (S2 FIX — `HITCH_S` seconds, 240 · `HITCH_CPU` Chromium's throttle · `HITCH_IDLE` ms
  on the start screen first · `HITCH_GATE` n = fail over n frames past 33 ms): ONE solo run by a bot, every frame over 25 ms logged
  with its floor + the page's own cause tag, + the garbage made a second (Chromium). Two things it taught: headless Chromium stalls
  ONCE for ~0.65 s two minutes after its launch whatever the page does (it moves with the clock, not the floor — not a hitch of the
  game), and Playwright's WebKit on this Windows machine renders in software at ~21 fps (every frame is over 33 ms: it proves the
  code path, never the frame times). The whole check is now **93** (+ THE END's FOOT, the MP3s).
- JAYWALK with the site's MUSIC OFF: `node tests/integration/jaywalk-podcast.mjs "<chromium>"` (5 — every JAYWALK sound + the
  audition's PLAY buttons start on a napping audio context; `serve.mjs` is enough) + `tests/jaywalk-podcast.test.mjs`.
- HIGH RISE's sounds: `node scripts/build-highrise-sounds.mjs --lame <…/@breezystack/lamejs/dist/lamejs.js>` (WAV → the MP3s that ship).
- The assets: `python -P -E scripts/build-highrise-assets.py` (reads Downloads\grok\highrise; `--only=plates,env,sfx`, `--look=day` for S3).

## HIGH RISE S3 (Nov 19 2026 — docs/games/passes/highrise-s3.md)
- Unit: `highrise-play.test.mjs` is **16** (+ THE DAY LOOK — one set of programs, the day colours, the sliding slab's accent, the sky's
  tone · THE LOOK SWITCH — `look.js`, the fade after the pictures, only the look on screen keeps its own · THE FLYERS' PLAN — `flyplan.js`
  over 400 seeds · THE FLYERS — lazy, the warm frame, the band, the F-22's file, the credits · THE CARDS' ART — the files, the crops,
  nothing reads them); the sounds' table = the final one (ALL A).
- The browser: `node tests/integration/highrise-play.mjs "<chromium>" [outDir]` = the whole check, now **238** (S4A FIX) = S2's + `s3()` (`--s3`
  alone: 125 — the three choices through real taps + a reload, a look switch mid-run (0 hitches, 0 new programs), each flyer AT ITS FLOOR in
  both looks, **the play zone's pixels the same with a flyer up as without**, THE MOTHERSHIP + the solo moment + deep space, the
  match's finish + its gold card, the day's words + the tape read on the real pixels). A page opens by NIGHT unless its address names
  a look (`look=` / `auto=1`): S2's checks are the night look's.
- The test page's `?floor=N` (the START tap plays N clean drops, the run goes on live) is checked in `s3()` — the finish from
  `?floor=193&mode=match` through seven REAL taps.
- `--look` shoots BOTH looks (`LOOKS=day` = one) · `--fly` = the flyers' shots (`FLY_LOOKS=`) · `--perf` by day: `PERF_Q='&look=day'` ·
  `--hitch` by day: `HITCH_Q='&look=day'` (the long run flies its flyers and prints which).
- A test hand that keeps a run alive through the page's `climb` hook must drop at least every 0.9 s past floor 120 (a floor = 54
  ticks there): slower, it falls behind the run's clock and THE FUSE ends the run — the test's fault, not the game's.
- **HIGH RISE S4A:** unit `tests/highrise-cartridge.test.mjs` (13 — the hidden cartridge, the proof + the judge, THE SWITCH, the lines, the cards) ·
  the rules: `rules.test.mjs` "the hr proof node" · `/api`: `server.test.mjs` "HIGH RISE S4A" (both switch states) · the browser on the emulators:
  `node tests/integration/e2e-highrise.mjs "<chromium>" [outDir] [--fast]` (61 — the owner starts a solo run in a room, real taps, the proof, WOULD
  COUNT == the phone's result, nothing written; PLAY AGAIN; the pink tag + tape (a fixture); a forged node; then — not with `--fast` — counting ON by
  the test flip `testHighriseCounts`: floor 63 by taps → counted + the card + THE HITCH RUN inside the cartridge; `HI_LOOK=day` = the day look's
  shots). **The API server must be FRESH** (a `serve.mjs` started before a catalog change keeps the old catalog: the card is "not awarded").
- **HIGH RISE S4A FIX — ZERO GARBAGE:** `node tests/integration/highrise-alloc.mjs "<chromium>" [--table] [--min-three]` (THE GUARD: Chromium's
  allocation sampler over 30 s of a live run a look, a flyer in the sky — FAILS if the game's own code makes over 12 KB of OBJECTS a second or
  three.js over its line; `--table` = 60 s + the top sites; `E2E_BASE=` a worktree's server = the BEFORE numbers; `serve.mjs` is enough) ·
  unit `tests/highrise-zero-garbage.test.mjs` (8 — STATIC: no frame function builds anything) + `tests/highrise-s4a-fix.test.mjs` (6) · the
  shots: `highrise-play.mjs "<chromium>" <outDir> --ufo | --tape | --icon | --screens` · NO PINK FLASH: `--flash` (the page: every cause × both
  looks) + inside `e2e-highrise.mjs` — both through `kit/flash-watch.mjs` (the compositor's screencast frames, each one's pink share).
- **THE SOUND SYNC:** `node tests/integration/sound-sync.mjs "<chromium>" [--before]` (42 — /highrise-play + /jaywalk-lab, music ON and OFF, real
  touches: every landing sound within 20 ms of its event, no wake-up / nap in a live run, the hold let go on the end card + at a leave; `--before` = the
  same run with the hold switched off in the page — the BEFORE numbers; `serve.mjs` is enough).
- The assets: `python -P -E scripts/build-highrise-assets.py --only=plates,env --look=day` · the F-22: `node scripts/bake-model.mjs
  "<chromium>" highrise-f22` (needs the city's source model `art/models/f22/`, on the build machine only) · the cards' art: `node
  scripts/build-highrise-cards.mjs "<chromium>" [previewDir]` (needs `scripts/serve.mjs` on :5173).
- **FREEFALL ENDLESS (Dec 1):** `node tests/integration/freefall-play.mjs "<chromium>" [outDir] --endless` (32 — solo / match / daily fall THROUGH 200 + past 400 · a bot match's last ball past 300 → the podium at its out · the daily end card at 263 floors (`daily-preview.html … &fff=263`) · HOW TO PLAY; `scripts/serve.mjs` is enough) · `node scripts/freefall-sim.mjs 4000 --endless` (the classic vs deep table, THE CEILING's margin, the tower to the ceiling's floors). The WRAP's `clock` checks + e2e-freefall-match's `--cap` part are retired (no clock).
- **FREEFALL WRAP:** `node tests/integration/freefall-play.mjs "<chromium>" [outDir] --wrap` (THE CORNER — 126 checks; a match's LAST 10 s — 58; `WRAP_ONLY=solo,match,daily,clock` · `WRAP_SIZES=390`; `scripts/serve.mjs` is enough).
- **FREEFALL F4B — THE MATCH + THE END SCREEN + THE SHARE CARD:** `node tests/integration/e2e-freefall-match.mjs "<chromium>" [outDir] [--fast] [--cap] [--only=a|b|c]` (109 + the cap's 16 — the emulators + `serve.mjs --emu`: a real 3-player match end to end, a late joiner, a host change, a phone that locks / drops signal, a refresh, 8 players + THE NETWORK MEASURE; `--fast` = without the 8; `--cap` = a real 3:00 match; grep `-E "^FAIL|^ERR|^NET|^SECTION|checks"`; RESTART `serve.mjs` after touching `api/` — it keeps each /api module from its first call) · `e2e-freefall.mjs` (61 — + the logo header, the universal footer, section 6b: a pause with NO LINE is told NOT COUNTED PAST THE PAUSE and cut by the judge) · `freefall-play.mjs --f4b` (17 — the frame bar at three sizes, both looks · the bot room `?mode=match&rivals=7[&watch=1][&simshift=ticks]`: ghosts, tags, the outline near my ball, THE DEPTH RAIL, the markers, WATCH) · `freefall-play.mjs --perf8` (12 rows — a measured 60 fps with 8 ghosts in the picture, every tier, 1× + 4× CPU, both looks) · `freefall-play.mjs <out> --look --scenes=match,end,framebar` · `freefall-share.mjs "<chromium>" [outDir] [--cap] [--only=…] [--looks=…] [--beats=<run>:<ms>,…]` (266 — the card from REAL end frames, 1080 × 1350 + 360 px wide; `E2E_BASE` for a pass's own server) · unit: `tests/freefall-match.test.mjs` (10) · `freefall-share.test.mjs` (7) · `--test-name-pattern="FREEFALL F4B"` in `rules.test.mjs` / `server.test.mjs`.
- **FREEFALL F4A — THE HIDDEN CARTRIDGE:** `node tests/integration/e2e-freefall.mjs "<chromium>" [outDir]` (53 — the emulators + `serve.mjs --emu`: a stranger never sees it; the owner (testAdmins/{pid}): the shelf, the card, PLAY NOW; the first drag = GO → the seed; the proof's server-stamped chunks; the server's judge == the phone's run; WOULD COUNT with nothing written; PLAY AGAIN on the same canvas; a real hold with its stamp; counting ON by the test flip `testFreefallCounts`; an UNPROVEN run) · `node --test --test-name-pattern="FREEFALL F4A" rules.test.mjs` / `server.test.mjs` · the test page's Group 0 checks: `freefall-play.mjs … --f4a` (18; `--haze` = the measure alone) · the cards' art: `node scripts/build-freefall-cards.mjs "<chromium>" <previewDir>`. Unit: `tests/freefall-proof.test.mjs` + `tests/freefall-cartridge.test.mjs`.
- **HIGH RISE S4B:** THE MATCH `node tests/integration/e2e-highrise-match.mjs "<chromium>" <outDir> [--fast]` (55 — the emulators: three
  phones + a late joiner; `--fast` = two phones) · THE PIXEL TEST `highrise-rivals.mjs` (10 — 8 players, day + night, 0 rival pixels in
  the play zone) · THE PRE-WARM `highrise-prewarm.mjs` (35) · WHAT REPAINTS IN PLAY `highrise-paint.mjs` (13 — a Chromium trace) · the
  end screen's shots `highrise-play.mjs … --end` (52) + `HI_UNTIL=table node e2e-highrise.mjs …` (YOUR TABLE's fixtures). `serve.mjs`
  is enough for the four page checks; the E2Es need the emulators.

## HIGH RISE — THE GO-LIVE (Nov 20 2026 — docs/games/passes/highrise-golive.md)
- **/highrise-lab is DELETED**: `highrise-lab.test.mjs` + `tests/integration/highrise-lab.mjs` went with it (THE PAGES LOAD no longer
  opens it); the one game check it held — THE VIEW'S TOWER == THE ENGINE'S, however the events are batched — moved to
  `tests/highrise-tower.test.mjs`.
- `tests/highrise-golive.test.mjs` (8): HOW TO PLAY's kid standard, THE SIGN HOLD, NEW on top, THE BOARD's seventh tab, the two cards out
  of THE LAB, the credits group, the lab page gone, the share card's type.
- **THE SWITCH's emulator flip is TWO-WAY**: `testHighriseCounts` = true OR false, over the code's ON (`api/report.js#highriseCounts`).
  `server.test.mjs` forces it OFF for the kill switch's WOULD COUNT half, then clears it (the code's ON) for the counted half.
- `e2e-highrise.mjs` = A STRANGER's run (no owner set-up, no flip): the shelf's five rows, HIGH RISE on top with NEW (its first 14 days),
  the run COUNTED, YOUR BEST from the server, SHARE = the LINK (one upload, its page's preview 540 × 675). `e2e-highrise-match.mjs` = a
  PLAIN host; the room's list shows HIGH RISE with no TEST mark to the host + a guest; the match COUNTED for everyone.
- `highrise-play.mjs --end` measures EVERY line now (the header's three words, the cause, the number + the stat lines) — the day end
  screen's still is HALF the width. `highrise-share.mjs`: "10 FLOORS" on one row + the band in pink, both read at 300 px.
- The harbor groups: `room` (PICK A GAME = 5), `tapfit` (THE BOARD's SEVEN tabs on one row), `cartridge` (the metas
  `highrise,holdem,jaywalk,overclock,prism`; the plug = 8), `neon` (THE SIGN HOLD: no HIGH RISE sign anywhere in the city).

## THE CONSOLE FIX (Nov 20 — docs/games/passes/console-fix.md)
- `node tests/integration/e2e-console-fix.mjs "<chromium>" <outDir> --game=jaywalk|highrise` — two phones, the host's attacks written as the
  admin: the early `final` (the honest phone plays on, its chunks land, the podium waits, then BOB wins), the room moved on (BOB stays on HIS
  match, then follows), the kick (BOB plays out, his end lands, THEN he leaves; counted). ONE game a run (the kick ends the run's room).
  `GPU=off` = the software renderer (a machine whose real-GPU path is down — JAYWALK passes there; HIGH RISE's bots need the GPU's timing).
- `server.test.mjs` "THE CONSOLE FIX" (425 still_live, both games, both paths, the dead phone, offline, the cap) + "THE DROPPED LEADER
  (PRISM DROP + OVERCLOCK)"; `rules.test.mjs` "THE TREE CAP" (every older stamp test writes the counter with it: `stampAt`).

## THE FIX PASS (Nov 22) — the new checks
- `tests/integration/e2e-fix-pass.mjs` (Chromium, ~20 s): P1 (a phone with no import maps → UPDATE YOUR iPHONE TO PLAY JAYWALK + BACK TO THE
  ROOM) + P8 (a view that never loads → one retry → SOMETHING BROKE, reported). `tests/fix-pass.test.mjs` + `tests/fix-pass-audio.test.mjs`
  (P4 + P5 on the real engine) + `tests/proof-lists.test.mjs` (M1) in the unit suite.
- `boot-time.mjs` prints the EDGE count (http(s) to the site off the network — what Vercel counts); `wk-edge.mjs --qs &bundle=1` = the bundle's
  path through the worker (its DEPLOY step now changes the file's hash too — THE CARRY moved the old copy and the check was red).
- After running the daily suites on the same emulators, `server.test.mjs`'s "STATS → THE DAILIES" counts their players too — fresh
  emulators first (the same class as the other leftovers above).
- **`scripts/serve.mjs` caches every `/api` module for its whole life** — restart it after ANY change under `api/` before an E2E (THE FIX PASS's
  first E2E round ran on the server code from before its groups).

## THE CITY POLISH PASS (Nov 24) — the new checks
- **HIGH RISE PAD + GO (Nov 24):** `tests/integration/e2e-play-bounce.mjs --game highrise [--browser webkit]` = bounce + quick for HIGH RISE (newphone + deploy stay
  JAYWALK's) · `wk-highrise-pad.mjs [--browser webkit|chromium] [--shots dir]` = THE CONTROLLER's fake-pad case in WebKit (the same checks as `e2e-highrise.mjs`
  step 7 — `kit/highrise-pad.mjs`: a fake pad ON ITS OWN CLOCK; SKIPPED where ~/wk is not installed) · `HI_ONLY=padgo e2e-highrise.mjs` = steps 7 + 8 alone (the pad +
  THE SOLO GO, each on a new phone; `HI_LOOK=day` works with it) · `PERF_CLIMB=0 PERF_Q='&look=day&floor=80&dpr=2' highrise-play.mjs --perf` = the lab's flags measured
  (the Beelink is pinned at 60: it shows a flag takes effect, never a phone's frame rate).
- `tests/integration/e2e-play-bounce.mjs --only quick [--quick 10] --cpu 1` — LAST MILE's THE REUSED START: PLAY NOW → the match written → leave → PLAY NOW again inside 500 ms (inside the first start's ~2 s walk) → `game:jaywalk:*` in the NEW room, 10 in a row (0 of 10 on the code before). The leave and the second tap run in the page, on its own clock (Dec 27: from outside, a crowded PC once made it 567 ms). Ten tries = the 20 rooms one phone may open in 10 minutes: never more tries on one phone. `jaywalk-lab.mjs --smooth=tier[:noon+snowNight]` — QUIET TIERS: a step asked mid-run waits, lands at the start line, a step back up links nothing in play (`&tierq=0` = at once). `e2e-jaywalk-match.mjs --perf` also prints LIVE SYNC (the proof tree's listener, the whole tree against the mirror in place).
- `tests/integration/e2e-play-bounce.mjs [--browser chromium|webkit] [--only bounce,newphone,deploy] [--rounds 4] [--base …]` — THE PLAY BOUNCE
  (a wake at a solo start's gate = red), a brand-new phone → the name page → the game, and PLAY NOW across a deploy (THE LINE's two builds).
- `boot-time.mjs` + `--iphone` (Safari's user agent: the modules path) · `--chromeos` (the school Chromebooks: 1366 × 599 @ 1, 4 cores) · `--swgl`
  (no GPU: a weak laptop's graphics) · `--trace --after [--profile]` (the long tasks AFTER the reveal + their sampled CPU profile); the review's
  columns (title · boot gone · worst long task · all requests / KB) + the longest frame gap after the reveal.
- `wk-edge.mjs --slowcarry <ms> [--slowold]` — THE CARRY on a slow store (an iPhone's): the deploy visit's static requests ≤ 12.
- `tests/quiet-kinds.test.mjs` — every quiet kind only counts; no empty row.

## FREEFALL F1 (Nov 25 2026 — docs/games/passes/freefall-f1.md)
- Unit (`node --test tests/freefall-*.test.mjs`, ≈ 10 s, no install): `freefall-engine.test.mjs` (19 — every rule with hand-built input + THE REVIEW's FINDS:
  the slice math at slice edges, bounce / fall timing, red = out, THE BLAZE, the no-bounce run, THE DARKNESS to the tick, the finish +
  the cap per mode, MAX SPIN, FAIR INPUT + a 400-session input fuzz (live == replay, event for event), the same log in one jump / tick
  by tick / uneven jumps, the packed log, integers only) · `freefall-tower.test.mjs` (8 — FAIR BY CONSTRUCTION over 2,000 seeds × 240
  floors + 250 seeds to floor 520, each rule from the outside; the four proofs share ONE sweep, their failure messages are built only
  when a rule breaks) · `freefall-server.test.mjs` (7 — `api/_lib/freefall.js`: pure + not wired, honest bot logs accepted, the judge ==
  the live engine for 500 bot runs, every refusal by name, 3,000 changed logs) · `freefall-sim.test.mjs` (6 — the FAST 200-seed bands of
  the owner's targets: a tuning slip goes red) · `freefall-lab.test.mjs` (5 — the page, the lab's WHOLE module graph: it never counts —
  DELETED with /freefall-lab at THE GO-LIVE, Nov 28; `freefall-golive.test.mjs` took the page's gone-ness).
- The full sim table: `node scripts/freefall-sim.mjs 2000` (≈ 20 s; `--json`).
- (DELETED at THE GO-LIVE, Nov 28 — /freefall-lab is gone) The browser: `node tests/integration/freefall-lab.mjs "<chromium>" [outDir]` (57 — outside the sandbox; `scripts/serve.mjs` is enough —
  the lab makes no server call): the frame at 390 × 844 (the ball ≥ 34 pt, its floor ≈ 30 % down, 4–5 floors below, the HUD above the
  ball's highest point), a run through REAL drags (CDP touches: 1 : 1, a flick over MAX SPIN, floor after floor, hands off → the lights
  go out), REPLAY = LIVE ✓ + the judge, RESTART, the network log, `?mode=` `?seed=` `?fps=1`, + 375 × 667 · 430 × 932 · 1440 × 900 (the
  mouse + the arrow keys). THE PAGES LOAD (`kit/page-loads.mjs`) covers `/freefall-lab`.

## FREEFALL F3 (Nov 26 2026 — docs/games/passes/freefall-f3.md)
- Unit (`node --test tests/freefall-*.test.mjs`): `freefall-engine.test.mjs` (24 — THE HOLD = EXACT RESUME: the frozen state, a hold before /
  at a red landing, live == replay == judge == the same log without its holds) · `freefall-play.test.mjs` (15, static — + the area
  palettes (no colour within 25° of red), THE OPENING = title-05 + THE GLINT, THE DAY LOOK, THE ARRIVAL BANNERS + `logic.js`'s arrivals).
- The browser: `node tests/integration/freefall-play.mjs "<chromium>" [outDir] [--look [--looks=night,day] [--scenes=…]] [--perf [--one=day-84-1-4]]`
  — **104 checks** (they pin `look=night`: AUTO follows the machine's clock; + the opening's title + glint, the look turned LIVE mid-run,
  a lost context by day, the bubbles + caustics by tier, each area's motes, AUTO, the banners in both looks) · `--look` = both looks'
  shots (`f3-<look>-…`: every area + border, the opening, a banner, the blaze on the day's water, the darkness, the four sizes) ·
  `--perf` = 18 rows: night THE SPEAKEASY, day THE SPEAKEASY + UNDER THE HARBOR, every tier at 1× + 4× CPU (its 10th row falls on this
  machine's 2-minute headless stall: one 250 ms frame in a full run — `--one=day-84-1-4` measures it alone). The rules tests carry the
  darkness's new row (3 s · 120 · 3); `tests/integration/freefall-lab.mjs` reads DARK 3.
- THE ADD-ON (TWO SONGS AT ONCE — js/app.js): `tests/daily-music.test.mjs` (2, static) + `node tests/integration/daily-music.mjs "<chromium>"`
  (12 — the REAL app on the emulators + `serve.mjs <port> --emu`, `E2E_BASE`: the radio synced, the picker keeps it, a daily run rests it,
  ONE song, the radio back · F3B: + THE ROOM-LOBBY CASE — a hosted room's lobby → a daily run → back: ONE song each time).

## FREEFALL F3B (Nov 26 2026 — docs/games/passes/freefall-f3b.md)
- Unit: `freefall-engine.test.mjs` (25 — + THE DARKNESS EASES WITH DEPTH: `darkPaceAt`, a stopped ball out lead × the pace at its floor,
  live == the judge, floors 60 … 262) · `freefall-sim.test.mjs` (9 — + no bot out in the dark from floor 100 down, no stay uses its stall
  budget, a ball that stops deep is caught in 6 … 8 s) · `freefall-play.test.mjs` (16, static — THE COLOUR RULE by day (≥ 60° from red;
  the speakeasy's gold the one named exception), the sounds' twelve + the breakthroughs' cues, the bands as kept nodes (an arrival
  touches no DOM), PAUSED's cover, + F3B's block: a view only, the pictures, ONE roof plane, the fixed sprite pool, ZERO GARBAGE in
  `roofPlane` + `breaks.js`'s frame code, the pictures all asked for behind the opening, the finish's hook).
- The browser: `node tests/integration/freefall-play.mjs "<chromium>" [outDir] [--f3b] [--look …] [--perf …] [--stutters]` — **134 checks**
  (`--f3b` = F3B's 29 alone — with the review's: THE TRENCH's MOUTH open in solo + whole in a finish, the run handed on before the card: the roof on the title screen + rising, the skylight / the splashdown / THE BOTTOM in both looks, the finish +
  its hook + the firework by night only, PAUSED, the darkness at depth on the page, the tape on gold) · `--look --scenes=roof,breaks,colours,paused`
  = F3B's shots (`f3b-<look>-30…60-…`: the title + floors 0 / 15 / 30 / 39 at three phone sizes, each breakthrough mid-play at four sizes,
  each area's floor beside a red slice + its greyscale) · `--perf` = + 28 rows: each breakthrough playing, both looks, tiers 2 + 0, 1× + 4×
  CPU · `--stutters [--looks=night]` = a whole run (the roof to floor 212) at 4× CPU: the frames over 25 ms by area, every frame over 33 ms
  NAMED (pic · snd · band · tier · dom · frame); the 2-minute headless stall lands in it (about floor 129 from a roof start).

## FREEFALL F2 (Nov 26 2026 — docs/games/passes/freefall-f2.md)
- Unit (`node --test tests/freefall-*.test.mjs`, ≈ 20 s, no install): the rules fixes in `freefall-engine.test.mjs` (23 — + the landing
  right after a shatter · MOVING RED in the engine · THE HOLD · REPLAY = LIVE with holds, the judge's refusals, the packed log with
  holds) · `freefall-tower.test.mjs` (11 — + floors 0–200 are F1's bit for bit (a digest) · MOVING RED fair at every stand, angle by
  angle · a mover's slice a pure function of (seed, floor, tick)) · `freefall-server.test.mjs` (8 — + the hold through the server half)
  · `freefall-sim.test.mjs` (8 — the bands re-measured + THE PROOF: on a row without the shatter rule F1's bot runs replay tick for
  tick · the trench is harder with moving red) · **`freefall-play.test.mjs`** (10, static — the page unlisted + registered nowhere,
  NOTHING COUNTS over its whole module graph, THE DOOR, the run + the hold on the page, best.js, the sounds' table + triggers on real
  runs, the player, the night look's pins, ZERO GARBAGE in every frame function (HIGH RISE's scan), the end's standard, NEON FIRE).
- The browser: `node tests/integration/freefall-play.mjs "<chromium>" [outDir] [--look] [--perf]` (outside the sandbox;
  `scripts/serve.mjs` is enough — the page makes no server call): **74 checks** — THE OPENING, the first drag, the frame (the ball
  ≥ 34 pt, its floor 34 % down, 4 floors below, the HUD above the ball), the drag 1 : 1 through REAL touches, THE BLAZE + a shatter,
  THE HOLD (hidden → held, 3 · 2 · 1, three a run, a match runs on), the end's standard, REPLAY = LIVE, the sounds asked, PLAY AGAIN,
  the network log (nothing counts), NEW BEST, `?floor=N`, THE TRENCH, the lost context, the review's cases (hidden again during the
  count · a second finger · a double tap on PLAY AGAIN · a phone held sideways), the tiers, + 375 × 667 · 430 × 932 · 1440 × 900. `--look` = the review's shots (THE OPENING, every area, the moments, the two greyscale shots, the hold, the ends, the
  sizes → `Downloads\NEON\freefall-f2\`). **`--perf` = FREEFALL's speed test** (every tier at 1× + 4× CPU, the bot shattering
  through THE SPEAKEASY with the fire on: ≥ 58 fps, p95 ≤ 20 ms). THE PAGES LOAD covers `/freefall-play`.
- The sims: `node scripts/freefall-sim.mjs 2000` (≈ 25 s) — F2's table: docs/freefall.md "THE SIMS — F2".

## THE RULES FROM CLAUDE.md (moved Nov 25 — THE HOUSEKEEPING PASS, THE CLAUDE.md TRIM: the text CLAUDE.md held, verbatim)
- THE QUIET COUNTS (CITY A): expected noise is COUNTED, never a row — `errlog.js#countQuiet` → `/api/log` → `logstats/{kind}`, ONE list (`core/quiet-kinds.js`), one line in /admin's errors. A page iOS killed reports itself at the next load (`errlog.js#markScreen` → kind `killed`).

## THE HOUSEKEEPING + AUDIO PASS (Nov 25)
- **THE BUNDLE IS NEVER STALE LOCALLY:** `scripts/serve.mjs` builds `/boot-bundle.json` (+ the page's `?v=` + the hash list's row) IN MEMORY
  and again when a boot module changes — the old step "rebuild the boot bundle before a Chromium E2E" is gone. `--raw` = the files as they
  are on disk (no bundle at all: `BUNDLE_MISSING=1 E2E_BASE=… node e2e-bundle.mjs`); `--root <dir>` = another folder.
- **`node tests/integration/deploy-sim.mjs [--out <dir>]`** = Vercel's deploy step on a clean copy of the tracked files (`.vercelignore`
  applied, vercel.json's buildCommand run as written, the output checked, a broken checkout must fail). Then
  `node scripts/serve.mjs 5197 --emu --root <dir>` and `E2E_BASE=http://localhost:5197` for `e2e-bundle.mjs` / `e2e-smoke.mjs`. Run it in a
  pass that touches the boot graph's builders, vercel.json or `.vercelignore` (a preview deploy is not available).
- `tests/integration/sw-audio-cap.mjs "<chromium>"` — THE SONG CAP in a real worker (a small cap through `ns:test-audio-cap`, localhost only).
- `tests/audio-fixes.test.mjs` — the real audio engine + music.js + both games' sounds on fakes (≈ 15 s: it waits out real timers).
- `audio-cut.mjs` is flaky on the Beelink (one check of 33, about every second or third run, on old and new code): several runs, never one.

## FREEFALL — THE GO-LIVE (Nov 28 2026 — docs/games/passes/freefall-golive.md)
- Unit: `tests/freefall-golive.test.mjs` (Group 0's three fixes, the flips, the weekly goal's pin, the cards out of THE LAB, THE HELD LIST's
  pure halves — the held row + `releaseStep` — THE DAILY CEILING + countedPlays for FREEFALL rows, the tie-break's win flags).
- `freefall-play.mjs --golive` (the test page): THE TOP LINE clears ☰ + SOUNDS + the console's corner room at 375 / 390 / 430, solo +
  match + spectate, both looks · THE RAIL's names ≥ a box apart, settled AND eased · THE SPIKE RULE never steps again after a NO HELP
  (a control first: the page's clock at 2× moves the timing rule). `GL_SKIP_TOP=1` / `GL_SKIP_RAIL=1` run a part alone.
- `e2e-freefall.mjs` = a STRANGER (no owner): the shelf, the card, PLAY NOW, COUNTED (the code's own switch), the kill switch forced OFF =
  WOULD COUNT + nothing written. `e2e-freefall-match.mjs` = a PLAIN host, COUNTED for all, a held winner (THE DIVER) waits on the HELD LIST,
  a plain host's REMATCH. `server.test.mjs`'s FREEFALL blocks: the kill switch OFF first, then ON — the cards, THE AVERAGE from the 5th
  run, the public tab, THE HELD LIST end to end (RELEASE once, REJECT nothing).

## A SPEED LIMIT IN A UNIT TEST IS THE WORK'S, NOT THE CLOCK'S (Dec 24 — BOT BLITZ P3B)
Two unit tests with a limit in ms (SLIP's course, PRISM DROP's finish) went red while about 60 test processes shared 16 threads: the process was parked, its own work took 4 and 29 ms. Such a test measures `process.cpuUsage()` around the work, with the
same limit. The unit suite in shards on this PC: `--test-concurrency=4` with four shards, never four runners with a full set of workers each.

## TESTS ARE NEVER DATE-BOUND (the owner, Nov 28 — JAYWALK FIXES + MATCH; docs/games/plan.md)
- A test's dates come from "now" or a FIXED test clock — never a hard-coded day that a calendar can pass. An expiring grace window is tested on BOTH
  sides with a fixed clock — and once it is over its branch + its date come OUT (HIGH RISE GO FIX: THE PROOF PASS's old-phone cutoff, Nov 27 09:00
  UTC — rules.test.mjs "THE SWITCH-OVER IS OVER" · server.test.mjs "JAYWALK — THE OLD-PHONE GRACE IS OVER"). A fixture writes what a phone writes NOW (THE STAMP `t0`, the course version `cv`).
- server.test.mjs's HTTP case moves the suite's clock to the real now: a later case that needs a day pins its own (`onV2Day` — never
  backwards). Found the hard way: three suites went red on Nov 27 at 09:00 UTC with no code change (docs/games/passes/jaywalk-fixes-match.md).

## FREEFALL DAILY A (Nov 28 2026 — docs/games/passes/freefall-daily-a.md; docs/freefall.md "THE DAILY")
- Unit (seconds, no install): `tests/freefall-daily.test.mjs` (G1 — THE HELD TRY = LEGS: REPLAY = LIVE with 0–3 holds at random floors over 40
  seeds × the four bots, EXACT RESUME field by field, a LOST / LATE hold chunk = cut, a hold never changes the outcome, THE BOTTOM + THE CAP,
  the ranking, the 4th hold, room holds apart, the legs' clocks) · `tests/freefall-daily-server.test.mjs` (the pure `api/_lib/freefall-tries.js`,
  the points curve + its cap, DAILY BEST, the ticket) · `tests/daily-held-flag.test.mjs` (the hotfix: a cart's `held` is the HELD RUN's flag —
  the anti-cheat only through `heldDay`). PERFECT WEEK (5 in a Mon–Sun week): `tests/daily.test.mjs`.
- `/api`: `node --test daily-freefall.test.mjs` in tests/integration — its OWN file (`DAILY_TEST_OFF=freefall` opens the OFF row): a full try,
  three tries (the day counts at try 1, a better try raises, a 4th refused, THE THROWAWAY GATE), THE HELD TRY (3 holds across four legs = the
  phone), a lost + a late hold chunk + the 4th hold, THE ROOM WINS, refused (ahead of the clock · another day), the abandoned try (`today` ·
  THE DAY'S CLOSE · yesterday's), THE HOLD (a script's dive held, then an honest try wins the day), THE PRUNE. Rules: `rules.test.mjs`
  "FREEFALL DAILY A".
- THE SIDEWAYS DAILY A (docs/sideways.md "THE DAILY"): `/api` — `node --test daily-sideways.test.mjs` in tests/integration (its OWN file,
  `DAILY_TEST_OFF=sideways`; a fixed test clock): the row + the pair + the sealed seed never before START, a full try = the day counted (one case
  each), three tries (a better try raises only score · points · DAILY BEST; the place waits for the 3rd), THE HELD TRY + the 4th hold, a lost /
  late hold chunk + an empty leg, THE ROOM WINS, THE HOLD (`SW_HOLD_TEST` lowers the line — DAILY_TEST only) → RELEASE / REJECT, the abandoned
  try + THE PRUNE · rules: `rules.test.mjs` "THE SIDEWAYS DAILY A" · E2E: `e2e-sideways-daily.mjs "<browser>" [--base …] [--shots …]` on a
  `DAILY_TEST=1 DAILY_TEST_OFF=sideways node scripts/serve.mjs <port> --emu` server (the stage's `?swbot=` hand; a pause mid-run → the server's
  score = the phone's; hidden in the first 3 · 2 · 1 → the same try starts over).
- `e2e-freefall-daily.mjs "<browser>" [--base …] [--shots …]` — on a `DAILY_TEST=1 node scripts/serve.mjs <port> --emu` server (DAILY B: it opens FREEFALL
  by the owner's schedule path + takes it off at the end): a real drag STARTs, the stage's own hand plays, 6 s hidden (nothing fell), back (leg 1 AT the hold's tick, the tower as it was), the
  end card = the phone = the server's replay of both legs, TRY AGAIN × 2 (ADMITTED, a 4th refused), the day look; shots at 390 / 402 / 430 /
  1440 in both looks (`--shots Downloads\NEON\<pass>\`). DAILY B: GOES LIVE BY
  ITSELF (3:59 / 4:00 am on liveFrom), the ticket, NOTHING IN HTML CHANGES IN A FALL, the end card's fit at five sizes, SHARE's inputs, the ticket's tap.
- DAILY B unit: `tests/freefall-daily-b.test.mjs` (the inks, the mark, the ticket's words, THE GAUNTLET's words in every string, PERFECT WEEK, the
  share, the go-live). `kit/daily-fit.mjs` runs SIX tickets. `e2e-highrise-daily-b` reads its own five dailies (never date-bound).

- **HIGH RISE THE TAP BISECT (Nov 29):** `node highrise-bisect.mjs "<chromium>" [--wk] [--no-cr]` — each lab switch does what it says (read off the GL calls), `&buf=ring`'s canvas = the plain run's byte for byte; `highrise-tappix.mjs … --a http://localhost:5173 --bq "&buf=ring"` = the same on the whole page.
- **HIGH RISE THE TAP FRAME (Nov 28):** `node highrise-tapframe.mjs "<chromium>" [--wk] [--check]` — a tap’s frames piece by piece (real touches vs `&bot=1`, 4× CPU; `--check` = the lab switches + no click from a live touch); `node highrise-tappix.mjs "<chromium>" --a http://localhost:5174 --b http://localhost:5173` — two builds on a VIRTUAL CLOCK compared pixel by pixel (A = a `git worktree`). Plain `serve.mjs` is enough.

## THIS WEEK (Nov 29)
- `tests/weekly.test.mjs` (the race, ties, the 4 am Monday, the crowning, each daily's rule, the backfill, the reason, the wiring) · `rules.test.mjs` "THIS WEEK" ·
  `node --test daily-week.test.mjs` (emulators; fixed weeks of Dec 2026: finishes → race + bests, the `week` answer, Monday 4 am, DON'T COUNT, a no-winner week, the prune, the backfill twice).
- `node e2e-this-week.mjs "<chromium>" <shots>` — any static server (the REAL screen on daily-preview.html `&scope=week`, `week-sample.js`): the tabs, the banner, the race, the rows, FRIENDS,
  FIT ×3 ×2, the two not-counting tickets, the gold on six, THE DROP's card + bar, THE PASSWORD's + COAST CLEAR's ends. `e2e-daily` 7b = the real server's week.
- `kit/daily-ends.mjs#endsOf / endsOk` — SHARE then BACK TO THE DAILIES, asked in every daily's E2E.

## THE CHAMPION LOOK (Nov 29)
- `tests/champion.test.mjs` (who, the seal's place, only transform + opacity, the wiring) · `daily-week.test.mjs` (the record on `today` + THE BOARD, the mark, DON'T COUNT).
- `node e2e-champion.mjs "<chromium>" <shots>` on a `DAILY_TEST=1 … --emu` server: a seeded record → GUESTS, the player page, an end block, THE BOARD, SCORES, his own card; a past week / none = nothing.
  Preview: `champion-preview.html?view=slim|full|band` (band: every card at a width — the name whole, the seal off the name, the face and the gem).
- `e2e-taps`: ☰ → a row tapped mid-slide is judged on the row PRESSED: one click, on the press + lift, 0 left to the rescue (WebKit: iOS's dropped click, `__dropMenu`).

## THE RELEASE (Nov 29)
- `tests/daily-release.test.mjs` (the pure halves: the row, the refusals, AS IF NEVER HELD, THE GAUNTLET, DAILY BEST in day order, THE RACE, an older week, the ONE wording, the wiring).
- `node --test daily-release.test.mjs` (emulators; fixed week of Dec 7 2026): each held daily released = a control player's never-held day to the millisecond; twice · two at once · a
  call that died half-way; after the close (PENTHOUSE); after the crowning; a 3-weeks-old day; too old; the 3-try days; /admin.
- `node e2e-daily-release.mjs "<chromium>" --base … --shots …` on a `DAILY_TEST=1 DAILY_TEST_PAIR=off … --emu` server: a held ticket → RELEASE → its place, FREEFALL's tries, JAYWALK's finished ticket + its
  sheet, COUNTS FROM TOMORROW on the tickets + three end cards. Preview: daily-preview.html `&tap=<id>` · `?view=end&game=…&counted=new|held|yes`. SIDEWAYS' (`&game=sideways`, DAILY B POLISH): a REAL try behind the card (the look's own crashed scene, ~8 s); `&swover=1` = a try that ended elsewhere (the card on the stage's black dip).

## THE OLD REDS (Nov 29)
- `strip-match.mjs`: 0 over in both modes at 402 · 330 · 430 — a red there is a real mismatch now (docs/vault.md "THE STRIP MATCH IS GREEN").
- `e2e-endboard.mjs "<chromium>" [dir]` — THE END-SCREEN BOARD: a friend's first run on the next end screen, the three-row window, the ONE global read, S10 + the finger; nothing scrolls + no dead band at
  375 × 667 · 390 × 844 (47 / 34) · 430 × 932, every game with the block (44 checks, no emulator).
- `tests/first-frame.test.mjs` — THE FIRST FRAME's pieces. The harbor `load` group's LOAD WEATHER may see the real clock's neon switch-on as "a bake crossfade after the reveal" in the minutes round sunset
  (seen once at 17:15, 34 / 34 twice after): re-run it later, not a bug.

## PRISM WRAP (Nov 30 2026 — docs/games/passes/prism-wrap.md)
- `e2e-drop.mjs` (66 since Dec 23; section 9 = over 85 s with no signal, then hidden → back at the last checkpoint; ≈ 6 min in all): section 6 holds the away upload 400 ms so `today` ALWAYS answers first — "ended by the bound" is a rule now, not a race.
- `GPU=1 PERF_ONLY=1 SHOTS=0 node e2e-prism.mjs "<chromium>"` (≈ 10 min) = THE MATCH (8 phones on one machine, every tier PINNED — the median judged, the drops only
  reported) + THE SIX SKINS (each alone: median · p95 · worst · dropped through kit/frame-report.mjs, 4 tiers); `PERF_ONLY=skins` = the second half alone, `PERF_SKINS=` /
  `PERF_TIERS=` / `PERF_MS=` narrow it. A fresh Chromium stalls ~100 ms once a blend while it compiles a D3D11 pipeline (traced) — each skin is drawn once and thrown away first.
- `node tests/integration/share-tap.mjs "<chromium>"` (no emulator): SHARE within 60 ms of the tap, the fallback sheet. `daily-preview.html?view=drop&end=1` = THE DROP at 8:00.
- Unit: `tests/prism-wrap.test.mjs`; the room cap in `prism-drop-judge` + `daily-drop`; the solo rush board in `server.test.mjs`; the live match's boards in `rules.test.mjs`.

## LIGHTS OUT P1 — THE NETWORK SPIKE (Dec 2 2026 — docs/lightsout.md "THE PROOFS"; docs/games/passes/lightsout-p1.md)
- Unit (seconds, no emulator): `tests/lightsout-engine.test.mjs` · `lightsout-seeds-1…4.test.mjs` (2,000 seeds × whole runs, 500 a file — the files run side by side) ·
  `lightsout-net.test.mjs` (the real `net.js` on `tests/fixtures/lightsout-fakedb.mjs`: one tree in memory, a virtual clock, a latency a client, the rules' limits in
  JavaScript — a 60 s four-phone match runs in ~0.1 s) · `lightsout-server.test.mjs` · `lightsout-lab.test.mjs`. `tests/fixtures/lightsout-logs.mjs#recordRun` = a whole
  bot run as the `lo/{match}` tree the net would have written.
- Rules + `/api` (the emulators): `rules.test.mjs` "LIGHTS OUT lo: …" (9) · `server.test.mjs` "LIGHTS OUT — THE SERVER REPLAY" (a real token; THE CEILING's time printed).
- `node tests/integration/lightsout-lab.mjs "<chromium>" [outDir] [--only=run,desync,drop,wake,away,refresh,delay,phone]` (≈ 5 min, 45 checks): the lab page on the emulators —
  real sockets, every bot its own anonymous connection in a Web Worker, the real `/api/report`.
- `node tests/integration/lightsout-cross.mjs "<chromium>" [--seeds=400]`: Node = Chromium = WebKit (Playwright at `~/wk` when installed) on the same seeds + two recorded logs.
- `node tests/integration/lightsout-measure.mjs "<chromium>" [--players=2,3,4] [--mins=10] [--delay=4] [--out=file.json]`: measured sessions (N bots, the page only watches).
  **`--live` = THE REAL DATABASE** — needs `LIVE=1` (on purpose) + the `lo/` rules published; the page still comes from the local server; it opens no room of the city and
  makes no profile; every match is removed once its run is read. A local round trip is ~5 ms: the emulators' stall numbers say nothing about the internet.
- `/lightsout-lab` is in THE PAGES LOAD list (`kit/page-loads.mjs`): its lobby must come up.
- **P4 (CORE RULES):** `tests/lightsout-engine.test.mjs` = a seeded test a rule (26). The seed + rollback sweeps play up to 2.5 / 1.5 minutes a seed, two in three
  starting at a later wave through the lab's switch (`tests/fixtures/lightsout-seeds.mjs#mixOf`) — the real run lasts a quarter of an hour.
  `recordRun({ giveUpAt, lab })`: the bots give up at `giveUpAt` ticks (default 1,400) so a recorded run comes to its own end; `lab: 256` (GOD) is
  the only way to a log at THE CEILING. `node scripts/lightsout-sim.mjs` (THE SIM — a tuning tool, not a test; ~30 s for 2,000 runs).
  `lightsout-lab.mjs --only=p4` (≈ 6 min, 30 checks): LOCAL runs, no emulator needed for that section. The lab E2E's `wake` / `away` now use `back=12`
  (past the 8 s give-up).

## LIGHTS OUT P6 — THE WORLD'S LOOK (Dec 3 2026 — docs/lightsout.md "THE WORLD" · "SOLO RUNS ON THE PHONE"; docs/games/passes/lightsout-p6.md)
- Unit: `tests/lightsout-world.test.mjs` (7: THE LOOK RIDES IN THE SEED, every MOMENT from the state on the real engine, a view only, zero garbage as source, the
  files + the budget + the credits — it never imports `world.js` / `view3d.js`: they import three, which Node can not resolve; the pure half is `look.js`) ·
  `tests/lightsout-net.test.mjs` gained the SOLO cases (a cut line = a latency FUNCTION on the fake database: everything sent in the cut arrives when it ends).
- `lightsout-lab.mjs` gained `--only=solo` (the emulators: a real one-seat run with `?spike=300`, then `?cut=4&back=14`) · `p6early` · `p6moments` · `p6refresh` (a
  SECOND view made from the same seed + the same state must draw what the live one draws — a refresh has only the state; + two real phones in one room: the same
  sky) · `p6sizes` · `p6bench` (the fps table + the draw calls + the allocation sampler; `LO_BENCH_S=6` s a case, `LO_SITES=1` lists every allocation site,
  `LO_BENCH_ONLY=alloc`) · `p6diag` (a TOOL, only when named: each part of the picture switched off in turn at 3× / 4× CPU). An outDir = the pictures.
- **P7 — FEEL:** `lightsout-lab.mjs --only=p7` (≈ 3 min, 71 checks, LOCAL runs — no emulator needed): **a REAL THUMB by CDP touches** (`Input.dispatchTouchEvent`:
  the stick's ring where the thumb lands, its dead zone, its throw, its base sliding after a long drag, a flick back), the drawn own trooper frame by frame
  (`window.__lo.view.own` — the stop: 0 pt of drift; the start: full speed in 5 frames), the log's own bytes (`net.mine`: the 64 directions), a trooper's pose
  (`view.pose(i)`: the body's yaw, the gun's, the twist, the clip), the camera (`view.camera()`), the juice; each A/B switch (`?stick=p6` · `?dirs=16` · `?accel=eased` ·
  `?face=aim` · `?cam=roof` · `?juice=0`); 402 · 430 · 1440 × 900 · sideways. **A TEST PATH MUST BE CLEAR FLOOR** (the start is beside the crates: a walk
  north-east slides along them and reads as a wrong angle) and **a pose is read SETTLED** (the target changes as aliens fall: pose + aim in ONE look, once the
  gun has swung onto it). A unit test that must OUTLIVE the game's balance runs its room with GOD on (`createRoom({ lab: labOf(0, true) })`) — the P7 retune
  killed three tests' bots before their assertions (THE BALANCE IS NOT A TEST's BUSINESS unless the test is about it).
- **A 3D CHECK LAUNCHES CHROMIUM WITH THE GPU** (`--enable-gpu --use-angle=d3d11 --enable-webgl --ignore-gpu-blocklist`, as `lightsout-models.mjs`): headless
  Chromium without them draws WebGL in SOFTWARE — the pictures are right, the frame rate is not (an empty 3× scene read 48 fps). A speed number from a browser
  launched without them is not a number.
- A lab WAVE JUMP past wave 4 / 7 opens the gate / drops the wreck AS ITS WAVE BEGINS (the same engine event, its tick in the state): a moment's check waits on
  the state (`S.gate === 0 && S.tick - S.walk …`), never on a sleep.
- To compare with the code BEFORE a pass: `git worktree add <scratch> <commit>` → `node scripts/serve.mjs 5174 --emu --root <scratch>` → `E2E_BASE=http://localhost:5174`
  (the `solo` section prints the old numbers when the page is not solo); stop that server by its PID, then `git worktree remove`.

## LIGHTS OUT P2 — NET FEEL (Dec 2 2026 — docs/lightsout.md "THE FEEL RULE" · "ROLLBACK"; docs/games/passes/lightsout-p2.md)
- Unit: `tests/lightsout-rollback-1…4.test.mjs` (2,000 seeds × whole runs: a rollback lockstep that hears each log LATE ends on plain lockstep's final hash + hash
  log — `tests/fixtures/lightsout-rollback.mjs`; ~13 s, the four files side by side) · `lightsout-feel.test.mjs` (the picture's guesses, a wrong guess rolled back, the
  window cap, zero garbage, the instant own trooper, the ease, the bench) · `lightsout-net.test.mjs` runs its idle / refresh / whole-run / desync cases BOTH ways (`BOTH`:
  plain lockstep, then the window) + the P2 cases. The fixture's room takes `rollback` (0 = plain — the default, P1's cases), a player's `ownDelay` / `spike`, and
  `nap(i, ms)` = that phone's timer sleeps (THROTTLED).
- `lightsout-lab.mjs --only=feel,rollback,bench` (+ the P1 sections, now with rollback on): `feel` reads the page's own thumb meter (`window.__lo.feel`) after real key
  presses · `rollback` = two sessions side by side with `?spike=40`, off vs on · `bench` = `lab-bench.js#benchResim` under `Emulation.setCPUThrottlingRate 4`.
- `lightsout-measure.mjs` takes `--rollback=N` (0 = plain lockstep) · `--spike=N` · `--delay=1 … 8`; its JSON keeps every HANG (a wait ≥ 250 ms: when, who saw it, the
  seat, how long, the class). Sessions that ran side by side: their hang times tell a shared cause (the measuring machine's line) from each bot's own.
- A measured session's bots GIVE UP at its time (`bot.js` skill −1: they walk into the aliens) — P1's stood still, and a run whose aliens were stuck behind a box then
  lasted to THE CEILING (a live `--delay=2` session never ended).
- `lightsout-cross.mjs` also runs the rollback sweep (60 seeds) in each engine — Node = Chromium = WebKit on the rollbacks, their depths and the frozen ticks. It imports
  `tests/fixtures/lightsout-rollback.mjs` INTO THE PAGE: `scripts/serve.mjs` serves `.mjs` as JavaScript since P2 (restart a server started before it).

## SIDEWAYS P3A — THE FIXES + THE FIRE (Dec 4 2026 — docs/sideways.md "THE PROOFS"; docs/games/passes/sideways-p3a.md)
- Unit (`node --test tests/sideways-*.test.mjs`, ≈ 50 s): NEW `tests/sideways-fx.test.mjs` — THE BACKFIRE's patterns (`fx.js#popPlan`: 60 seeds × 31 ticks × every class), a release's class, THE CRASH's clock + pose + THROW, the atlas (its build's list = `fx.js#CELLS`, the zip only read), THE FIRE + THE MOMENTS + THE EVENTS as source (ZERO GARBAGE in `update` + the emitters). `sideways-engine`: ONE THUMB is gone (the sources read) + **PERFECT** (the car put on a corner's last sample; the line, the exit, four taps with the same result, an S-bend, whole runs) + PERFECT in the replay + the hash. `sideways-world`: the billboards are gone, the bridge's head is solid, THE TITLE's band + layout, SIDEWAYS's ACCENT (contrast + its distance from PULSE's, computed). `sideways-neon`: THE TITLE's PAIRS (by hue). `sideways-lab`: TWO THUMBS on the page, the crash's states.
- `node scripts/sideways-sim.mjs [--seeds=200]` (≈ 5 min): TWO THUMBS only; it prints each rank's PERFECT share (`--pfOut= --pfWait= --pfHead= --pfSlide= --pfLat=` = an A/B of the judge's numbers).
- `node tests/integration/sideways-cross.mjs "<chromium>"` (≈ 2 min): Node = Chromium = WebKit on tick · corners · GEAR UPs · **PERFECTS** · hash; the scenery without the billboards; a run's first neon pair one of the title's.
- **THE STEERING TOUCH SUITE (Dec 10 — THE STEERING HOTFIX):** `node tests/integration/e2e-steer-touch.mjs [<base> = http://localhost:5173]` (≈ 1 min, a plain `serve.mjs` — no emulators): SIDEWAYS's two thumbs + FREEFALL's drag on Playwright's WebKit as an iPhone 13 with REAL touch holds (`kit/wk-touch.mjs` — the WebKit protocol's `Input.dispatchTouchEvent`: Playwright itself only taps) + iOS's possible deliveries fed to the page's handlers. Run it before every push that touches either game's input; no WebKit (the cloud) = every row SKIPPED, exit 0. A pattern a crash cut short runs again on a fresh run (≤ 3 tries, the row says so). **THE QUICK-TAPS HOTFIX (Dec 11):** + QUICK TAPS (≈ 5 min more — the lab page, a slow car `speed=30` + the lab's ghost between rows, its changes out of THE THUMB cap's second): every press made vs every change the ENGINE logged — 6 · 10 · 15 a second with gaps (real touch) and OVERLAPPING (iOS-shaped lists: the protocol's touchEnd can't name a finger that stays), one finger, the same spot, a tap under one tick, a burst over the cap, a slow frame, iOS's three cancels, THE GLASS; THE INPUT LOG (`?inputlog=1` hidden while driving, on the end screen / the lab's OUT card in one screen — 390 + 430; `--shots <dir>` = its pictures, a folder OUTSIDE the repo); FREEFALL's drag against the same cancels; with `--daily`, quick taps through a daily try (the presses made on the road). Before / after = the suite against a worktree of the old code on another port (the QUICK TAPS rows tolerate a stage without `inputStats`).
- `node tests/integration/sideways-lab.mjs "<chromium>" [<shots folder>] [--only=load,input,run,out,two,sky,ghost,road,look,camera,world,neon,title,fx,shots,speed,stutters,alloc,webkit]` (≈ 85 min whole; no emulators). `steer` is **`two`** now. NEW: **`fx`** (≈ 7 min alone) — a ghost's whole run (`?bot=first&seed=14`: 14 corners, 4 PERFECTs, a GEAR UP, then off the road at 33 s) HEARD ON THE EVENT BUS by day + by night, the sprites + ribbons + twins, nothing compiled / loaded, the draw calls before (`?fx=0`) → after, YOUR BEST, reduced motion, the busiest moments at 4× CPU, the shots. `title` reads THE BAND off the finished picture (the bloom in it) + measures NOTHING OVER THE CAR; `world` counts the frames the SOLID head is between the camera and the car (only ever on the bridge's straight).
- **A MOMENT's SHOT = THE CANVAS AT ITS VERY FRAME** (`grabMany` in the `fx` section): a puppeteer screenshot takes 100 ms + — a backfire's flame lives 150 ms. The page waits for the moment's own condition (an event on the bus, the engine's tick), counts N frames, draws the view once more where the car is (the clock not moved) and reads the canvas in the same task (`toDataURL` — the drawing buffer is still the frame's). Many moments in ONE run. The expression goes through the debugger's own `evaluate` (a string): nothing is `eval`'d in the page.
- **HEARING THE BUS FROM THE FIRST FRAME:** a `?bot=` run starts by itself — a hook put on after READY misses `popups`. `evaluateOnNewDocument` installs a 2 ms poll that hooks `window.__sw.fx` the moment the view exists (before the warm-up ends).
- **THE TUBES' OWN COLOURS = `?fx=0`:** the `neon` + `ghost` sections read a tube's exact colour off the picture; THE CHASE LIGHTS pulse it toward white and a sprite may cross it. Those sections run with THE FIRE off; THE FIRE's own twins are proven to ride in `fx`.
- **A POP COUNT IS NOT A RUN's NUMBER:** the events the ENGINE decides (`perfect`, `gear`, `crash`) are the same in every run of a seed; a backfire's pops fall due on the PICTURE's clock (a new burst replaces what was queued), so two runs of one seed can differ by a few pops. Compare the engine's events exactly, the pops within a margin.
- **A TWIN ONLY RIDES BY NIGHT:** `view.twins()` reads each twin's distance from its original — by day the glow's pass is not drawn and nothing is copied: check it at night.
- **AN ANIMATED ELEMENT's BOX IS ITS ANIMATION's:** PERFECT's word starts at `scale(1.7)` — its `getBoundingClientRect().top` is 9 px higher in its first frame. Measure the layout against the elements that do not move.
- THE A/Bs: `?fx=0` (THE FIRE off — P2C's picture: the before of the draw calls) · `?chase=0` · `?gear=soft`.
- The assets: `python -P -E scripts/build-sideways-assets.py --only=fx` (reads `Downloads\grok\sideways\fx\particles\kenney_particle-pack.zip` in memory, never writes there) → `assets/sideways/fx/fx.webp` + its CREDITS · `--only=title` (the logo; the step was `world`). Then `node scripts/build-file-hashes.mjs`.
- A SCRIPT LINE TOO LONG FOR THE SHELL (this pass: a 22 KB edit script in a heredoc was refused by Windows): Write the script to the scratchpad, then run it.

## SIDEWAYS P2C — THE WORLD (Dec 4 2026 — docs/sideways.md "THE PROOFS"; docs/games/passes/sideways-p2c.md)
- Unit (`node --test tests/sideways-*.test.mjs`, ≈ 45 s): NEW `tests/sideways-world.test.mjs` — THE SCENERY (`scenery.js`, pure: the bridge's own numbers from every one of its samples; the towers through the clouds — the same answer on the same road, the nearest tower EDGE outside the widest deck's barrier, every tip under the deck, the six variants + five tints; the view's promise — the same answers on a road built no further than a run has it; the billboards' rules), THE BRIDGE's shape read in Node (`world.js` has no three.js of its own: nothing but THE HEAD reaches in past the barrier's inner face; the cables unbroken; the hangers evenly spaced), the towers' variants, the world's files (WebP headers, the GLB's materials, the build never editing the delivery / never keying or resizing the logo, the credits in the repo AND on the page), the view + the title as source. `sideways-engine`'s THE LINT now holds `scenery.js` too.
- `node tests/integration/sideways-cross.mjs "<chromium>"` (≈ 2 min, 16 checks): + THE SCENERY — the bridges' towers, the towers through the clouds, the billboards of 5.5 km on three seeds (one from a later stage) folded into one number: Node = Chromium = WebKit.
- `node tests/integration/sideways-lab.mjs "<chromium>" [<shots folder>] [--only=load,input,run,out,steer,sky,ghost,road,look,camera,world,title,shots,speed,stutters,alloc,webkit]` (≈ 70 min whole; no emulators). New: **`world`** — at 390 / 402 / 430, night + day, a ghost drives to the first bridge and across it: every new window the view's towers / billboards / bridge are read against `scenery.js` on the page's own course; **THE BRIDGE's READABILITY every frame** (each leg block's hull on screen against the car + the road ahead; each head's hull against the car with the shader's own fade); nothing loaded or compiled (the count of the site's own files — the browser's own fetch of the tab's icon aside); the draw calls; the towers' tint through the GEAR UP's fade; `?gear=flash`; the bridge's shots (five moments × four sizes × day + night, every sky stage, a billboard) · **`title`** — both looks × 390 / 402 / 430 + 1440 × 900: the logo's box + its own size, everything else under the parked car, ONE pink bar, and THE BLACK VANISHES read off the finished picture (the same frame without the logo, then with it: `view.title(0 | 1)` + `gl.readPixels`). `ghost` runs each size TWICE now — `?world=0` (the road's tubes alone: P2B's proof as it was) and with the world on (`view.worldLights()` hands every glowing block's place + reach). `load` follows the SUN's look (it was time-bound: red by day).
- THE NEON PALETTES (the add-on): `tests/sideways-neon.test.mjs` (the pairs, the tested table's shape, the seeded progression, cosmetic only, every neon a uniform) + the lab E2E's **`neon`** section (≈ 9 min alone: `--only=neon`) — THE TESTED TABLE measured off the picture (32 pages: `?neon=k&stage=n`, each tube's pixels against what lies outside its barrier, ΔE CIE76, the 10th percentile; the line 32, the weakest allowed pair reads 42 — a reading moves by a few with the frame), the progression + THE WAVE read off the picture on two seeds, `?neon=` pinned, the day's pastels. A NEW PAIR, or a new sky stage: run it, LOOK at the shots (`sheet-neon-sky-*.jpg`), then write `scenery.js#NEON_OK` — never the other way round. The ghost test's sources follow the pair (`view.glowColors()` = the pair now + the one before the wave).
- A PICTURE-DIFF CHECK COMPARES SHARES, NOT LEVELS (the title's backing): a darkening read in levels "steps" wherever the scene itself has an edge — read it as a share of the scene's own light. And "darker" = ALL THREE channels darker: a letter over a bright sky lowers some channels by design.
- THE A/B: `?world=0` (no bridge, no towers, no billboards — P2B's roadside) = the before of the draw calls + the frame budget.
- The assets: `python -P -E scripts/build-sideways-assets.py --only=world` (reads `Downloads\grok\sideways`, never writes there) → `assets/sideways/models/billboard.glb` · `assets/sideways/world/boards.webp` · `assets/sideways/title/logo.webp` + their CREDITS; then `node scripts/build-file-hashes.mjs`. A new `.glb` needs its row in `tests/repo-growth.test.mjs`.
- AN EDIT SCRIPT IN A HEREDOC LOSES ITS BACKSLASHES (this pass, four times: a `\'` in a test's message, a regex's `\(`): use the Edit tool for any line that carries one.

## SIDEWAYS P2B — THE TUNE + THE ROAD (Dec 4 2026 — docs/sideways.md "THE PROOFS"; docs/games/passes/sideways-p2b.md)
- Unit (`node --test tests/sideways-*.test.mjs`, ≈ 40 s): `sideways-engine` now also holds THE MEANER CORNERS + THE CHEVRONS (40 seeds × 12 km, every corner read: a hairpin's angle + radius + signs, a tight link's metres + what it may lead into, the signs' places + directions, the gentle opening), the two steering modes (TWO THUMBS the default; NEXT gone; LOG V3), the re-ranked bots; the sweep = 360 seeds × both modes × every stage; `sideways-lab` reads THE STEERING SETTING, THE GHOSTING's fix, THE ROAD (the delivery's files, the paint at the rule's edge, the gloss with no second render, the lamps + chevrons from the course, the credits on the page) and THE CALM CAMERA as source.
- `node tests/integration/sideways-cross.mjs "<chromium>"` (≈ 2 min, 13 checks; a plain `serve.mjs`): Node = Chromium = WebKit on 240 seeds × both steering modes × every stage, three recorded logs, THE COURSE itself — now with its hairpins, tight links and THE CHEVRONS (`pt`) in the sum.
- `node tests/integration/sideways-lab.mjs "<chromium>" [<shots folder>] [--only=load,input,run,out,steer,sky,ghost,road,look,camera,shots,speed,stutters,alloc,webkit]` (≈ 40 min whole; no emulators). New: **`ghost`** — THE GHOSTING's proof, read off the FINISHED PICTURE (the same frame drawn without the glow, then with it, read back with `gl.readPixels`; counted on the CSS grid): every glow cell within 14 pt of a visible source, the visible tubes glow; 390 / 402 / 430 @3, a run nobody steers + its OUT card, the dressed late road; `?glow=p2a` must show the ghost; a wall across the road (`view.testWall`) with + without the occluders (`?glow=flat`) · **`road`** — the pictures + models in before TAP TO DRIVE, 93 windows against the course's `pt` samples, every sign on the outside of its corner, nothing loaded / compiled in the run, the draw calls, the chevrons' picture · `steer` now drives BOTH modes + THE SETTING by real touches (the control, the device's key, the link) · `camera` adds THE CALM CAMERA (the lead, the shake). `run` drives at `?speed=55` (the test's thumb is a touch over the wire: P2B's road starts at 24 m / s).
- THE ALLOC CHECK NAMES three.js's SITES TOO (its top six): a jump there = `getParameters` = a material being RE-KEYED every frame — one material serving both an instanced mesh and a plain one, or both the canvas and a render target. Give each its own.
- The sim: `node scripts/sideways-sim.mjs --seeds=200 --ace=90 --cap=600` (≈ 12 min: both modes, the ace from the start + on the hardest road, the four ranks). A tuning A/B on more seeds: the same with `--skills=great --steer=one --look=22`.
- The assets: `python -P -E scripts/build-sideways-assets.py --only=road` (reads `Downloads\grok\sideways`, never writes there) → `assets/sideways/road/` + `assets/sideways/models/lamp.glb` · `sign.glb`; then `node scripts/build-file-hashes.mjs`. A new `.glb` needs its row in `tests/repo-growth.test.mjs`.

## SIDEWAYS P2A — THE FEEL FIXES + THE SKY (Dec 3 2026 — docs/sideways.md "THE PROOFS"; docs/games/passes/sideways-p2a.md)
- Unit (`node --test tests/sideways-*.test.mjs`, ≈ 10 s): `sideways-engine` now also holds THE STAGES + THE BRIDGES and THE STEERING's three modes (the owner's correction-tap case; SPLIT's side in the log); the sweep runs 40 s a seed (a GEAR UP is crossed) over every driver × stage × mode; `sideways-lab` reads the 8 sky files' real size from their own headers, the build script's file list, the band / crossfade / water / clouds / soft pass, THE STUTTER METER + the warm-up's order, NO PILLS.
- `node tests/integration/sideways-cross.mjs "<chromium>"` (≈ 2.5 min, 13 checks; a plain `serve.mjs`): Node = Chromium = WebKit on 240 seeds × the three steering modes × every stage, three recorded logs (one a mode — the SPLIT one carries its sides), THE COURSE itself (stages, bridges, speeds, sample for sample).
- `node tests/integration/sideways-lab.mjs "<chromium>" [<shots folder>] [--only=load,input,run,out,steer,sky,look,camera,shots,speed,stutters,alloc,webkit]` (≈ 25 min whole; no emulators). New sections: `steer` (each mode driven by REAL touches — SPLIT's thumb goes down on the half the ace's eyes name — then replay = live in the page AND in Node; the guide shows + goes) · `sky` (the four stages + clouds + ripple map in before the first drive; a GEAR UP on the bridge crossfades 0 → 1 over 2 s and loads / compiles NOTHING; `?stage=`; the wide window) · `stutters` (`STUTTER_S=75`: a WHOLE run at 4× CPU from the start line, the throttle on while the page still opens; every frame over 20 ms read off the page's own stutter meter BY NAME — a named one fails; the beelink's own ≈ 0.6 s headless stall ≈ 2 min into a browser's life is a `frame` ≥ 95 ms and is set apart). `shots` = EVERY SKY STAGE at 390 / 402 / 430, day + night (24) + the wide window + a bridge + the GEAR UP mid-fade + SPLIT's guide — LOOK at them. `speed` + `alloc` pin `?tier=2` (the canvas at 3×). three.js's own garbage lines: 56 (night) · 37 (day) KB a second (a render call costs ≈ 7; the soft pass is one more than P1's).
- THE STUTTERS' "before": P1's code in a worktree on :5174 (`git worktree add <dir> 94de9688`, `node scripts/serve.mjs 5174` from it), the same ghost + throttle, counting frames over 20 ms by hand (P1 had no named meter).
- The assets: `python -P -E scripts/build-sideways-assets.py` (reads `Downloads\grok\sideways`, never writes there) → `assets/sideways/sky/` + `js/games/sideways/sky-data.js`; then `node scripts/build-file-hashes.mjs`.

## SIDEWAYS P1 — THE FEEL LAB (Dec 3 2026 — docs/sideways.md "THE PROOFS"; docs/games/passes/sideways-p1.md)
- Unit (`node --test tests/sideways-*.test.mjs`, ≈ 15 s — the four sweep files run side by side): `sideways-engine` (the table · THE LINT · THE TUNING TABLE · the course · the drift · the log · the bots), `sideways-seeds-1 … 4` (360 seeds through `tests/fixtures/sideways-seeds.mjs`: replay = live; THE ACE — 216 of them, from every row of THE CURVE — is never out), `sideways-lab` (the page as source).
- `node tests/integration/sideways-cross.mjs "<chromium>" [--seeds=240]` (≈ 2 min; a plain `serve.mjs`, no emulators): Node = Chromium = WebKit (Playwright at `~/wk` when installed) on the same seeds + three recorded logs + the direction table.
- `node tests/integration/sideways-lab.mjs "<chromium>" [<shots folder>] [--only=load,input,run,out,look,camera,shots,speed,alloc,webkit] [--secs=20]` (≈ 7 min, 109 checks; no emulators — the page makes ZERO server calls and `load` proves it from the request list). Launched WITH THE GPU FLAGS. `input` = a REAL THUMB by CDP touches at six spots (the page's own PRESS → DRAWN stopwatch) on a slow car (`?speed=35`: the road is not the test there) · `run` = the ace's eyes moving a real touch every ~25 ms, then the page's log replayed in Node · `camera` = the car + the next corner projected every frame for 25 s · `speed` = 4× CPU on `?from=7000` · `alloc` = HIGH RISE's allocation guard (objects made again and again, charged to the lab's code vs three.js; a 12-byte allocation = a boxed number, told apart) · `webkit` = the page, a held press, a run, THE REPLAY LINE (WebKit here is software GL: never a frame time).
- `node scripts/sideways-sim.mjs [--seeds=200] [--ace=90] [--from=7000] [--turn= --grip= --assist= --speed=]` (≈ 7 min at 200 seeds): THE SIM's table — run it after ANY change to `tuning.js`; `node scripts/build-sideways-tables.mjs [--check]` = the direction table's builder.
- `/sideways-lab` is in THE PAGES LOAD list (`kit/page-loads.mjs`): its stage must come up (or the words that say WebGL is missing).

## THE BOUNCER B1 — THE LAB (Dec 14 2026 — docs/bouncer.md "THE PROOFS"; docs/games/passes/bouncer-b1.md)
- Unit (`node --test tests/bouncer-*.test.mjs`, ≈ 1 s): `bouncer-engine` (THE LINT — tuning · night · engine · bot are pure + integers only · the tables · the night = f(seed) · THE SCHEDULE · THE LINE · THE VERDICT · every house rule · THE CURVE · the step · the score · THE MATCH CLOCK · replay = live + the refused logs · the bots + THE MACHINE · the doc's tuning table), `bouncer-seeds` (250 nights × the five bots: replay = live, the log + the packed line), `bouncer-lab` (the page as source: linked from nowhere, the nine-module graph, the input's rules, NIGHT ONLY, NO PILLS, zero garbage).
- `node tests/integration/bouncer-lab.mjs "<chromium>" [<shots folder>] [--only=load,cards,input,run,replay,layout,shots,speed,alloc,webkit] [--secs=20] [--w=390]` (≈ 20 min whole, most of it `shots`; a PLAIN `scripts/serve.mjs` — no emulators: the page makes ZERO server calls and `load` proves it from the request list; `E2E_BASE=http://localhost:<port>`). `input` + `run` = a REAL THUMB by CDP touches, the page's own verdict as the oracle's eyes · `replay` = a run's ONE string pasted into a fresh page · `layout` = the geometry at 390 / 402 / 430 (the rope guest's share of the height, the head-room under the sign, the NEXT guest's clearances, every sign's words inside its box) · `shots` = every screen at four sizes through the page's own freeze (`window.__bn.hold`) · `speed` = 4× CPU, a bot on the busiest night (it takes the machine's TIMING lock when asked for) · `alloc` = HIGH RISE's allocation guard · `webkit` = the page + real taps + 40 nights on the same hash as Node (Playwright at `~/wk`).
- `node scripts/bouncer-sim.mjs [--seeds=200] [--houses=1] [--clock=1] [--skills=…] [--<a TUNE name>=N]` (≈ 1 s a table): THE SIM — run it after ANY change to `tuning.js` or `bot.js`; `--skills=machine` = the no-wall proof (a perfect reader reaches the hidden 30:00).
- `/bouncer-lab` is in THE PAGES LOAD list (`kit/page-loads.mjs`): its stage with the line's canvas must come up.

## THE BOUNCER B2a — THE GUESTS (Dec 14 2026 — docs/bouncer.md "THE GUESTS — THE RENDER RIG"; docs/games/passes/bouncer-b2a.md)
- Unit, added: `bouncer-engine` — THE BAN TABLE (400 nights × 300 guests: nobody wears a prop / a trait their body bans, pairs + the troublemaker too; one body bans nothing; the fit costs no die) · `bouncer-lab` — THE PACK ON DISK (every atlas named is there, every sprite inside its atlas, every prop's bone anchored on its own frame, the hands-only things in HANDS NIGHT's atlas) + THE PACK IS COMPLETE (every body frame, prop + trait sprite the view asks for, for every guest; the outfits' sixteen; the tint layer on every frame) + THE PER-GAME BUDGET's `bouncer` lines (`assetsKb` · `firstKb` · `decodedMb`).
- The lab E2E gained `--only=pack,grey,read` and its `layout` section is THE CAMERA's: `k`, the horizon, nothing any guest wears reaches the sign (the pack's tables AND the drawn pixels), every cuff / band / ticket / small hand thing shows ≥ 85 % of its width inside THE DOORWAY's opening (at the rope · as the next guest · in a pair), and THE NEXT GUEST measured for every ordered pair of the cast (THE CAMERA IS 1.25 m UP: a short guest behind a broad tall one is behind their shoulder — the check holds the median + names the pairs). `speed` / `alloc` run against the sprite view.
- THE RENDER RIG has no test of its own (Blender is not on the cloud's runners, and never on the site): its proof is the pack's two unit tests + the pass's sheets. Re-rendering: docs/bouncer.md "THE RUN, start to end" — a DRAFT (`--draft`) of one guest is ≈ 2 min.
- **TWO JOBS ON ONE GPU OVERWRITE EACH OTHER'S `anchors.json`** (met in B2a: the test caught it): `render_guest.py --only …` loads the file at its start and writes it at its end — run a guest's frame jobs ONE AT A TIME, or run `render_guest.py <name>` once more at the end (nothing is rendered: it rewrites every frame's anchors).
- **A RUNNING MEDIAN IS A FRAME-RATE TEST** (the pass's cloud red — harbor perf › 9g THE CRANE NEVER PULSES): a check that reads each frame against the median of the N frames around it is only about the picture while every step of the thing measured lasts over N / 2 frames — at 60 fps. On a slower machine the median is the NEIGHBOUR's value and an honest step reads as a jump. Measure the property itself: group the samples by the state that was drawn (the crane: its baked frame, from the slew the page reports) and judge each group — true at any frame rate (`TW_PULSE_CPU=4 ONLY=tower` reproduces the slow frames).

## THE BOUNCER B2a-FIX 1 — FAIR TO JUDGE (Dec 14 2026 — docs/bouncer.md "THE STANDING RULES OF B2a-FIX 1"; docs/games/passes/bouncer-b2a-fix1.md)
- **A SHOT THAT RENDERS IS NOT A SHOT THAT IS RIGHT** (the pass's lesson: B2a's 120 / 120 shots and its fresh-eyes reviewer passed props sized from the hair, a moustache over the eyes, pairs over each other). A look is held by THREE things together: a NUMBER test of the property itself (below), a CONTACT SHEET at real phone size, and a reviewer who is given the NAMED FAILURES as a checklist and answers TILE BY TILE (PASS / FAIL + why) — never "looks fine".
- Unit, added: `bouncer-lab` — **THE AUTOMATIC CHECK** (`tests/bouncer-fit.mjs#checkFit` over `assets/bouncer/guests.json`: per body × prop — real size, on the right part (measured without hair), its share of the face, or banned; + its own self-test: a hat lifted, a giant band, a phone over the face, a moustache over the eyes are each RED) · `bouncer-engine` — THE TRAITS + THE PAIRS (six traits, two an area; HEADWEAR NIGHT's troublemaker; a pair's two bodies fit the doorway; no pairs on HANDS NIGHT), WHAT DECIDED IT (`explain()` = the door's verdict + the deciding prop, 60,000 parties), THE RULE IS FROZEN UNDER A MISS (the daily: the exact order miss → +30 the next party → +1 the flicker → +30 the new rule; the match clock: over whole runs no flicker under the buzzer, a change that came due under it starts right after). By hand, any manifest: `node scripts/bouncer-render/fit_check.mjs [<guests.json>] [--all] [--no-bans]`.
- The lab E2E gained `--only=cover,miss,timer` (+ `review` = the reviewer's 30 live shots at 402, asked for by name): **`cover` = NOTHING COVERS WHAT YOU JUDGE** — `view.probe()` (the view's own fit: what the frame draws from) for every party of 20 nights × 4 families × 390 / 402 / 430: each guest's face box + rule-prop boxes inside the screen, under the sign, not behind the doorway's jamb (its PIXELS), not overlapped by a pair's second guest or the rope (the PIXELS of those sprites inside the box), the party inside the doorway, a pair's clear gap — and a live frame a size proves the canvas agrees with the probe. `--layout=old` (the page's `?layout=old`: B2a's places) = the same test, RED. **`miss`** = a TOO SLOW on the last guest before a rule change, by nobody tapping (`layer=2` starts two guests before the first change): the card's words name the call, the card covers no judge box, a ring is up, the sign still reads the old rule; then the card clears → the sign flickers → it changes; + a real thumb's WRONG CALL. **`timer`** = the drawn share is the engine's `wn / win` within a tick (a single · a pair · under a new sign), and the rope's glow is lit along that share of the rope, centred (read off the canvas).
- **A TIMING CHECK NEVER RUNS BESIDE A RENDER** (met in this pass: PRESS → DRAWN read 46.6 ms for 1 frame while Blender held the GPU): the lab's `input` / `speed` / `alloc` wait for the last Blender job to end, like every timing run waits for a quiet machine.
- **THE VARIETY GUARD** (`bouncer-lab`, in THE AUTOMATIC CHECK's test): every prop + trait is still carried by at least THREE bodies and every body by at least nine things — a ban that would leave a rule about one guest only is red. **THE REVIEW LOOP's own rule:** a reviewer round re-judges the tiles that CHANGED + all 30 live shots on fresh renders; a tile's PASS in one round is not a pass for ever (the parrot passed four rounds on the sheet and failed in a live shot, then by a pixel count of the air under its foot) — a FAIL is fixed at the render or banned, never argued.
- **THE RENDER RIG's own traps** (docs/bouncer.md): a glTF object turns by QUATERNION — `rotation_euler` is ignored until `rotation_mode = 'XYZ'` (B2a's tilts were all dropped) · the skeleton's joint line can run 4 cm off a limb's middle (Rain's wrist): measure the limb's own cross-section, never the joint · the HAND's joints run 3 – 8 cm off the hand's own skin on five of the seven bodies: a held thing is placed on the skin's middle (`bn_props.grip`), never on the joints · a ray from ABOVE meets the head before a shoulder under its overhang (Rain's hair): start under the chin's line · a model made to stand on flat ground (the parrot: toes splayed 18 × 20 cm) can not stand on a shoulder until its feet grip · AgX washes a bright saturated red to salmon: deeper base colours, no emission.


## THE BOUNCER B2a-FIX 2 — THE SHIFT (Dec 14 2026 — docs/bouncer.md "THE STANDING RULES OF B2a-FIX 2"; docs/games/passes/bouncer-b2a-fix2.md)
- **A RULE SET's tests are its OWN rules' tests:** the engine's suite was rewritten for THE SHIFT, a test a new rule — the clock never
  runs in a walk / a beat / a miss; a change never lands while a guest is callable; no straight opposite before guest 40 (`turned`);
  one-prop rules only before guest 20; FLIPPED marks exactly the straight opposites; one extra thing a guest; the words; a look that
  passes for a band (BAND_LOOK) never at the door on WRISTBAND NIGHT; never twins. `bouncer-seeds` ends a run on strikes, THE CLOCK or
  the ceiling. A seed whose run reaches the 30:00 ceiling can take no "call after the end": pick a run that ends on strikes.
- **The lab E2E** (`tests/integration/bouncer-lab.mjs`) — the old `timer` section is gone (no window a guest); NEW: **`beat`** (a bot's
  whole run: every change its own beat — the card up, the sign dark, the clock frozen, never under a callable guest) · **`clock`** (the
  HUD's number = the engine's clock, +1 / +2 / −5 by the engine's `evClk` — never "read the clock, tap, compare": it runs between the two
  —, frozen in the walk, a big number clear of the score + the strikes at 390, low under 10 s) · **`walk`** = THE LINE MOVES CLEAN:
  every frame from a step up to the call, over bots' runs at 390 / 402 / 430 × four nights — `view.probe(R, true)` (the front party
  where the last frame DREW it, its colours' alpha) — nothing over the face / a rule prop, nothing by the jamb, the leaver gone 0.32 s
  after its call. **`--line=old`** = B2a-FIX 1's line: RED (props behind the jamb on the walk up, leavers at 0.33 s). **`bar`** = THE
  BAR's review set (59 shots at 402 × 874 @3, a rookie's first 25 guests + later moments + WRISTBAND NIGHT; the page's own hold on
  each moment, a key per moment — `--only=bar` + a shots folder).
- **The line moves only on a CALL now:** a test that waited for "guest 2 at the rope" with nobody tapping waited for ever (B1's TOO
  SLOW moved the line). Hold the FIRST guest, or tap the guests before (the MISS section taps the first guest right, then holds the
  last one before the change). A bot's run lasts minutes under THE SHIFT CLOCK: an end card / a replay line is made by three real
  wrong taps (`wrong3`), never by waiting for a bot.
- **`contain: paint` CLIPS what sits beside the box:** the clock's +1 / −5 flash sits outside `.bn-clock` — `paint` cut it to a dash
  (three reviewer rounds read "+1" as "−1"). The browser pane, hidden, runs a CSS animation in the background (its opacity reads 0):
  judge an animation's frame in the headless shots, not the pane.
- **THE FRESH-EYES REVIEWER plays a FIRST-TIME PLAYER** (the pass's bar): a NEW reviewer each round, the owner's complaints verbatim,
  five questions a shot (the deciding thing · the rule in force · a surprise change · anything covering · the clock), two halves in
  parallel (the first 25 guests · the later moments + WRISTBAND NIGHT); a FAIL is fixed at its cause and the next round shoots fresh.
  Seven rounds here (6 → 5 → 26 → 3 → 1 → 1 → 0 FAIL); the verdicts in `Downloads\NEON\bouncer-shots\b2a-fix2\verdicts\`.

## THE BOUNCER — THE PACKAGE, PART 1: SOUND, MUSIC, THE STREAK, SWIPE (Dec 15 2026 — docs/bouncer.md "THE SOUND" · "THE STANDING RULES OF THE PACKAGE, PART 1"; docs/games/passes/bouncer-package-1.md)
- **SOUND IS PROVED WITHOUT EARS** (the build machine has no speakers): (1) **THE EVENT LOG** — `tests/bouncer-sound.test.mjs`: the cues
  are PURE (`sound.js#cueTick` reads the engine's events), so 120 bot runs are heard in Node against an oracle that reads the same
  events again — every event's sound EXACTLY ONCE at its tick, nothing else ever, the tick only while the clock RUNS in its last 10 s,
  time-up only when the clock / the ceiling ended it; the player (`sfx.js`) takes its engine as an argument, so a stand-in engine + a
  stand-in AudioContext count every node: LOCKED or MUTED = no source made, no loop running; the door's ramps; the bed (pause + resume
  WHERE IT WAS). (2) the same ledger IN THE REAL PAGE — the lab E2E's **`sound`** section: real touches (a CDP touch is a user gesture:
  the engine unlocks), `snd.state().starts[id] === cues.count[id]` for every sound, the mute by the real button, ten ticks + time-up by
  letting the clock run out. (3) **THE LOUDNESS TABLE** — `scripts/build-bouncer-sounds.py --table <file>`: every number measured on the
  DECODED .m4a (ffmpeg's EBU R128 meter + a K-weighted loudest 100 ms + the same through a phone-speaker model); the unit test holds
  the generated table to the files on disk (`SOUND_REV` = their hash) and the levels to their lines. (4) **THE CAPTURE WITH SOUND** —
  `FFMPEG=<ffmpeg> node bouncer-lab.mjs "<chromium>" <folder> --only=capture [--run=seed=88&bot=rookie] [--secs=66]`: the tab's own
  frames (CDP screencast, each at its own time) + the engine's MASTER output recorded in the page (a `MediaStreamDestination` on
  `engine.js#getMaster()` — the very samples a speaker gets), muxed to `run-with-sound.mp4`; it checks the file is not silent, not
  clipped, and that its loudness MOVES (the door opens and shuts). The first capture is what found the mix's real fault: a DOWNPOUR's
  rain measured over the music — look at the capture's loudness second by second (`ffmpeg -ss <t> -t 3 … -af volumedetect`) before
  trusting a mix table.
- **WEBKIT DECODES EVERY SOUND FILE — through its MEDIA decoder:** Playwright's WebKit on Windows has NO Web Audio (`AudioContext` is
  undefined), so `decodeAudioData` can not be asked there; the `webkit` section loads every .m4a in an `<audio>` element, ONE AT A TIME
  (asked for 23 at once, 12 never started). A long file must reach `canplaythrough`; a SHORT one (≤ 2.5 s) never does in this build
  (fetched whole, it stays at HAVE_FUTURE_DATA) — it is PLAYED muted to its `ended`. The run itself plays silent there (sound is polish).
- **AAC IN A LOOP:** an AAC stream has encoder priming and its two laps never decode alike (noise least of all: the rain's laps
  correlate 0.89) — a decoded loop's wrap is judged against the sound's OWN steps (its one-in-a-thousand step and a half), never
  against zero; and the file is the loop PADDED, so no decoder's delay can open a gap.
- **A COMMENT CAN EAT A FILE's IMPORTS in a source test:** `// …/audio/*.m4a …` holds a block comment's opener — a stripper that
  removes `/* … */` first swallowed everything down to the next `*/` (the imports with it: the graph walker lost a module). Strip
  whole-line comments first, or do not write `/*` in a line comment.
- **THE LAB's MODULE GRAPH is twenty files** (thirteen + the site's audio engine's four + its lazy-import helper + the game's three
  sound files) — `LAB_MODS` in the E2E, `LAB_GRAPH` in the unit test; the page's guard against `/api/` is asserted by its own regex
  and cut out before the "no server word in a bouncer file" scan. `packReqs` leaves `/assets/bouncer/audio/` out (the `sound`
  section owns it).
- **NEW E2E SECTIONS:** **`swipe`** (a short swipe snaps back · a long hold · a tap, a swipe, a flick and a key on EACH side, the
  oracle choosing a guest whose right call is that side · never a double call · a wrong swipe · a swipe begun in a miss's pause ·
  the replay line). A FLICK must be sent in ONE batch (`Promise.all` of the touch events): a round trip a touch IS the test's own
  slowness (45 pt in "30 ms" arrived at 0.4 pt a ms). **`streak`** (the rope's glow a level: `view.info().lv` + `.glow`, the HUD's
  ×n — and THE SAME FROZEN FRAME drawn at each level by setting the held run's streak: the pixels that differ from the ×1 picture
  ARE the glow — their count must step up, their mean colour change; then a strike; then a troublemaker LET IN: the miss card's
  picture has ink). **`feel`** (`--only=feel` + a folder: the reviewer's 30 live shots at 402 × 874 @3 — it FINDS its guests in Node:
  a night whose line brings, early, one guest of a given body with a given prop). **`capture`** (above).
- **THE DOOR HAS A CARD NOW:** `toDoor` = OPEN THE DOOR → wait for GOT HIM → tap it → the run; `toCard` stops at the card (the shots'
  + the review's `'CARD'` hold replaces `R.ph === 0 && R.phT < …`: no tick runs under the card). A button INSIDE the stage gets no
  `click` from a touch (the stage prevents every touch's default): it acts on its own `pointerup`.
- **`walk` holds two more things:** on WRISTBAND NIGHT every frame a band shows in colour its box overlaps the wrist's box
  (`probe().guests[].judge` carries `wrist`), and `view.info().offRef` — how many times a thing shown RAISED was drawn on a frame it
  was not rendered for — stays 0 through the walk, the wait AND the leave. THE FLOATING WRISTBAND was found by RECORDING EVERY PAINTED
  FRAME (a `requestAnimationFrame` loop copying the line's canvas — a leave is 0.25 s of wall time: no hold can freeze it).
- **THE FRESH-EYES REVIEWER** judged the FEEL set + the changed props' contact tiles — EIGHT rounds, a NEW reviewer each (6 → 2 → 1
  → 2 → 1 → 3 → 2 → 0 FAIL of 50; the verdicts: `Downloads\NEON\bouncer-shots\package-1\verdicts\`). What the rounds taught: a new
  reviewer fails what the last one passed as "weak" — fix the weak passes the notes name, not only the FAILs (the rope's ×2 / ×3 step
  failed in rounds 1, 3, 6 and 7 until a level was TWICE the last one's size; Victoria's, then Rain's, then Victoria's grip); a shot
  that must show 0.25 s of motion is HELD with the view's clock frozen (`__bn.skip(ms)` steps a held run); and a re-rendered band /
  ticket must be re-graded (`neon_bands.py`) before the pack — the raw render is green-keyed.

## SIDEWAYS P3B — THE SOUND + THE STUTTERS (Dec 4 2026 — docs/sideways.md "THE PROOFS"; docs/games/passes/sideways-p3b.md)
- Unit: NEW `tests/sideways-sound.test.mjs` (≈ 5 s) — the files + `sound-data.js`, THE LOOPS (the scrape: exactly 1.700 s), the build as source, THE MIX's order, the engine / screech / chirp rules, the backfires' picker (6,000 draws), a corner's scale, **the reversed GEAR UP's prediction against the engine's own gear tick** (6 seeds), and THE PLAYER (`sfx.js`) on the REAL `js/audio/engine.js` over a fake DOM + AudioContext + OfflineAudioContext (the audio-fixes pattern): silent + quiet before any tap, every event plays its sound, nothing fetched / decoded in a run, mute = silent. `sideways-lab` / `-world` / `-neon` / `-fx`: the source pins moved to the sliced road, the soft levels, THE DOOR.
- **A FAKE SOURCE NEVER ENDS:** the fake `createBufferSource` plays for ever — the player's voices fill and the 11th sound is refused. The test ends every one-shot (`endAll`: its `onended`) before it listens for the next.
- **AN EVENT IS A FRAME AHEAD OF THE SOUND's CLOCK:** a handler runs inside the view's frame, before the player's own `frame` stamps the picture's clock — a test that fires `slide` on / off between two far-apart frames measures the gap from the OLD frame. Feed a frame right before the event.
- `node tests/integration/sideways-lab.mjs "<chromium>" [<shots>] [--only=…,gpu,sound,…]` — NEW **`gpu`** (≈ 4 min): THE GPU's OWN TIME A FRAME by the browser's timer query (`EXT_disjoint_timer_query_webgl2` — Chromium with the GPU flags has it), `?gpu=p3a&road=whole` → now → `?soft=0`, day + night, the MEDIAN OF THREE VISITS (the machine's GPU changes its clock between visits: one visit's p50 moved ± 10 %); THE SOFT RULE driven by its own function (`window.__sw.gpuLate(dt, now, ourWork)` — a real GPU never stutters on this machine); the A/B shots. NEW **`sound`** (≈ 4 min): decoded before the first drive, a REAL tap (CDP touch) unlocks the shared audio, the crash's sounds, the panel's line + switch, GEAR UP's two takes against the bus's own `gear` (the audio clock), a whole run with sound at 4× CPU. **`stutters`** also runs `?road=whole` 20 s for the road's own work a frame; **`alloc`** now runs WITH THE SOUND ON (a tap first).
- **A `?bot=` RUN IS SILENT UNTIL A TAP:** the ghost starts by itself — no gesture, so the audio stays locked and every sound is refused (quietly). A sound check sends a real touch first (`touch(cdp, 'touchStart' …)`): the tap does nothing to a ghost's run.
- **THE MUSIC NEEDS ITS FILES NAMED:** `music.js` plays `m:<id>` only after `registerTracks` — without it every song asks for `audio/music/undefined.mp3` (a 404 a second). The lab registers the decks' songs as app.js + /board do.
- The lab's dynamic imports go through `lazyImport` (THE SKEW WRAPPER's test reads every `import(` in js/).

## SIDEWAYS P4A — THE GAME
- `node --test tests/sideways-proof.test.mjs` — THE PACKED LOG, THE JUDGE = THE CLIENT (240 seeds), the refusals, THE HOLD (the pause), THE THUMB + THE HOLD vs the sims, THE COPYCAT, the director + the report rows.
- `node tests/integration/e2e-sideways.mjs "<chromium>" [shots]` (the emulators + `serve.mjs --emu`): a stranger can not start it · the owner's PLAY NOW · the tap → GO → the seed · the proof's chunks · judge == phone · the podium + END_BOARD · THE SWITCH OFF writes nothing · ON (`testSidewaysCounts`) counts. The cartridge's local checks drive with `&swbot=<skill>` (a LOCAL emulator page only).
- `node tests/integration/sideways-uploads.mjs "<chromium>" [--base=http://localhost:5174] [--secs=30]` — THE UPLOADS a frame (any build: the wrapper sits on WebGL2's own methods — the before = a worktree on :5174).
- the rules: `rules.test.mjs` "SIDEWAYS P4A — the sw proof node".
- DAILY RUNS COUNT ON THE BOARDS (Dec 7): `tests/daily-run-boards.test.mjs` (PURE — `dailyRun` per game, `dailyRunStep`: the record + week, THE AVERAGE, the cards,
  once a try, the 21-day keys, never XP / streak / counted play; `releaseStep` unchanged; the three cartridges' `runBoard`). On the emulators: `daily-freefall.test.mjs`
  (three tries → DEEPEST RUN + THE AVERAGE; a held try writes nothing, its RELEASE once; THE RECOUNT — a lower solo best raised from the LEGS (never the stored
  score), a classic-rule try, a pruned day / a held / a refused try untouched, chunked by a fake clock, a second run changes nothing, /admin's action owner-only +
  audited) · `daily-highrise.test.mjs` (the run → TALLEST TOWER, a finish again nothing, the held day's RELEASE credits it, THE RECOUNT) ·
  `daily-jaywalk.test.mjs` (every try → THE AVERAGE, the splits kept, THE RECOUNT).

## THE RULES FROM CLAUDE.md (moved Dec 9 — SIDEWAYS FIX B, THE CLAUDE.md TRIM)
The lines CLAUDE.md held for this area until Dec 9, word for word (CLAUDE.md keeps ONE short line + a pointer here — back under its 36 KB target).

- THE QUIET COUNTS (CITY A): expected noise is COUNTED, never a row — `errlog.js#countQuiet` → `/api/log` → `logstats/{kind}`, ONE list (`core/quiet-kinds.js`); a page iOS killed reports itself (kind `killed`) → docs/testing.md (moved Nov 25).

## THE RULES FROM CLAUDE.md (moved Dec 10 — THE NO-RED PASS: the text CLAUDE.md held, verbatim)
- A RED /api CASE THAT STOPS THE CLOUD JOB IS FIXED FIRST, before any other pass — never by loosening a check (Dec 2) → docs/games/plan.md.
- THE UNIT JOB INSTALLS NOTHING (FIXES R1): a `tests/*.test.mjs` unit test never imports a file that reaches `api/_lib/fb.js` (or any package) — a server file's pure half gets its own module (`tests/unit-imports.test.mjs`).
- THE PAGES LOAD (FIXES R1 — /admin shipped dead): every shipped file parses (`tests/parse-all.test.mjs`) + the smoke test loads /, /admin, /board, /lab, /daychart in Chromium + WebKit (`kit/page-loads.mjs`).

## THE SERVER-REVIEW PASS (Dec 15 2026 — docs/games/passes/server-review-dailies.md)
- Unit: `node --test tests/server-review-dailies.test.mjs` — THE HOLD's lines (THE PASSWORD ≤ 3 guesses · COAST CLEAR < 20 s), THE ANSWER GATE's
  filters, the HELD LIST rows + `unhold`, GLOW's WRITE BOUND (the 254-word grid whole; keys past 399 unread), the bounded PASSWORD / COAST CLEAR
  records, 5 – 8 dailies in a day (the dock, the meter, SHARE TODAY, the server's GAUNTLET).
- `/api` (the emulators): `cd tests/integration && node --test server-review-dailies.test.mjs` — the review's e01 / e02 (a throwaway gets no word
  / board; a 2-guess PASSWORD + a ~0 s COAST CLEAR HELD; RELEASE in full; a median run never held), 10 parallel share uploads → ONE code (red on
  the old claim), 10 parallel starts → the stored stamp, /admin's REMOVE ALL CARDS + BLOCK UPLOADS. It clears `shr` / `shrx` / `shrp` when it
  ends (share-card.test.mjs reads `shr` whole). `rules.test.mjs`: GLOW's chunk bound.
- Browser: `e2e-seven-dailies.mjs` (its own server command: THE PASSWORD TIE-BREAK's note below).
- **A fixture plays an HONEST run** when it tests something else: a 2- or 3-guess PASSWORD crack and a COAST CLEAR clear under 20 s are HELD now
  (password.test, coastclear.test, daily-week's helper + 2 misses at THE BACK ROOM, daily-module's DAILY POINTS) — a new test that needs a
  counted result plays ≥ 4 guesses / a clear ≥ 20 s on its own clock.

## THE PASSWORD TIE-BREAK (Dec 15 2026 — docs/games/passes/password-tiebreak.md)
- Unit: `node --test tests/password-tiebreak.test.mjs` (the reported case on EVERYONE + YOUR TABLE, a time tie → the earlier finish, an old row
  with no time after a timed one, the rebuild + its cut, the place past the kept top, the other dailies unchanged, `runTime`).
- **e2e-daily PLAYS ITS OWN DAY — `DAILY_TEST_SET`** (this pass's GROUP 0 — a date-bound red): under `DAILY_TEST_PAIR=off` alone the server's
  list grew to SEVEN dailies the day SIDEWAYS' go-live date passed (Dec 14) — one more than any real day has and than the phone's six rows
  (`today-logic.js#MAX_ROWS`): "WAITING · 6 (the server's live list: 7)" + "THE SWEEP meter of 7" went red by the calendar alone (2 of 176;
  the cloud never runs this suite). The fix: a test-only set — `DAILY_TEST=1` + **`DAILY_TEST_SET=a,b,c`** (`api/_lib/dailies.js#liveFor` —
  testingEnv, never on Vercel): the day's list = the named live dailies, on any date. The suite sets its own
  (`password,coastclear,highrise,freefall,test`) and STOPS with the command to use when its server lists anything else:
  `DAILY_TEST=1 DAILY_TEST_PAIR=off DAILY_TEST_SET=password,coastclear,highrise,freefall,test node scripts/serve.mjs <port> --emu`.
  The other daily suites are unchanged by it (unset = every live daily).
  (THE SERVER-REVIEW PASS, Dec 15: MAX_ROWS is gone — the phone follows any length. A day of SEVEN has its own suite: `e2e-seven-dailies.mjs` —
  `DAILY_TEST=1 DAILY_TEST_PAIR=off DAILY_TEST_OFF=drop,jaywalk DAILY_TEST_SET=password,coastclear,glow,drop,jaywalk,highrise,freefall node
  scripts/serve.mjs <port> --emu`, then `node tests/integration/e2e-seven-dailies.mjs "<browser>" --base http://localhost:<port> --shots <dir>`
  — the dock's count, the meter's 7 segments at 390, SHARE TODAY's 6 → 7 sections + its line, the GAUNTLET only at seven; no THE TEST DAILY in its
  day, so it checks the list itself instead of `dailyTestMode`.)
- `/api` (the emulators): `cd tests/integration && node --test password.test.mjs` — its last case plays the reported day through `/api/daily`
  on a day of its own (the node, the ticket's place, `every` + SHOW ALL, YOUR TABLE both ways, a time tie, THE REBUILD twice, an older deploy's
  write). Every clock is the test's own (`NOW + 63 days`): never date-bound.

## THE PLAYERS' PASS (Dec 15 2026 — docs/games/passes/players-pass.md)
- Unit: `tests/week-points.test.mjs` (THE RULE CHECK — the rows − the drop = the TOTAL = `raceTotal`: 7 days / 2 drops, 6 / 1, 5, 3, a pair, a
  released day, a raised try; the wiring: no pid, the phone sums nothing) · `tests/friend-mark.test.mjs` (no friend option in the slim card builders
  or any caller) · `tests/coastclear-tiebreak.test.mjs` (two clears on 1:19 → the faster exact time 1ST on EVERYONE + YOUR TABLE) ·
  `tests/password-tiebreak.test.mjs` + its row-line case.
- `/api` (the emulators, one suite at a time — two at once wipe each other's nodes): `daily-week.test.mjs` "THE POINTS BREAKDOWN" (every RACE row's
  sheet = its row; YOU / a friend / a stranger's pid refused / DON'T COUNT; the copy heal both ways) · `coastclear.test.mjs` "THE PLAYERS' PASS"
  (the node, the ticket, YOUR TABLE, `every`, the rebuild twice) · `password.test.mjs` (a public row now carries `t`, never `at` / a pid).
- Browser: **`node tests/integration/e2e-week-points.mjs "<browser>" [./shots]`** (any static server; `E2E_BASE`; `SHOTS=0`) — the previews
  (`daily-preview.html` · `board-preview.html?mode=app` — its `/api/daily` shim; both answer `weekPoints` from `week-sample.js#weekPointsSample`,
  each row's week made so its RACE total IS the row's): every slim card list without "FRIEND"; THE PASSWORD's rows "N GUESSES · m:ss" at
  375 / 390 / 430 (`&pwt=1` — the preview's run times, a lockout + a past-an-hour row); every RACE row tapped on THIS WEEK + THE BOARD → the
  sheet's TOTAL = the row; the FIT at 375 / 390 / 402 / 430 / 1440, night + day (the inks ≥ 4.5 : 1 on THE SHEET); /board public: no tap.
- **THE FINAL RACE** (Dec 28 — docs/progression.md): `/api` = `daily-week.test.mjs` "THE FINAL RACE" (frozen once, two crownings at once, late points, a week
  crowned before it, DON'T COUNT, hidden faces, your place, ties, 404) · unit = `tests/weekly.test.mjs` (the order freeze → winner, the words, the night inks) · browser
  = `e2e-this-week.mjs` (`PART=final` = these alone, 42 checks in ≈ 35 s; `PART=rest` = all the others: run the two side by side) and `e2e-week-points.mjs` (THE BOARD). The
  previews: `&fin=1|tie|two|one|14|out|ahead|first|long`, `&finans=old|down` (daily-preview.html; `&fin=` on board-preview.html?mode=app&g=race).
- **THE OUTAGE LEFT BEHIND (an ORDER red, this pass's GROUP 0):** `progression.test.mjs` marks Nov 11 2026 an outage and leaves it; the SMOKE FIX
  case in `server.test.mjs` (a run over Nov 8 → Dec 10) read it when progression ran first on the same emulators (33 → 32). That case now clears
  `streak/outage` at its own start. Rule kept: a case that reads a shared node it does not wipe in `before` clears it itself.

## THE iPHONE FIX PASS (Dec 16 2026 — docs/harbor/passes/iphone-fix.md)
- **A STALL NAMES ITS FRAME** — harbor group `stallfix` (the `windows` job) part 3: one `drawImage` made to take 1.7 s inside the city's frame (the
  test's own wrapper on `CanvasRenderingContext2D.prototype` — the page's code untouched) → the stall's LOAD LOG row must say `the page was BUSY`
  + `the longest frame: <the part> NNNN ms of NNNN`. Its WebKit twin: `node tests/integration/wk-stallname.mjs` (local — Safari's engine, where
  the long-task API is missing: the reason the iPhone's row named nothing). **CITY FIX PASS 1 (Dec 20) — WHAT RAN BETWEEN FRAMES:** the same script
  opens three more pages, each a 1.7 s stretch OUTSIDE the frame — a port's `onmessage`, a window `message` listener, a promise chain — and checks the
  row (`between frames: on MessagePort.onmessage: portBusy` · `event message Window: windowBusy` · `nothing named`) + its DETAIL (the reported
  error's stack field, read through `window.__errlog.recent()`: `gap NNNN ms … · unnamed N ms` + each stamp's REAL ms); unit `tests/stall-ran.test.mjs`.
- **THE LOST CONTEXT** (CITY FIX PASS 1) — `node tests/integration/prism-glloss.mjs "<chromium>"` (serve.mjs on :5173, no emulators): PRISM DROP's
  `worlds.js` + `light.js` on a bare page (`prism-glloss.html`), a real `WEBGL_lose_context` loss → a world switch WHILE LOST → `restoreContext` →
  no error, the new world drawn (lit pixels), the light lit again — Chromium AND WebKit. 2 / 8 on the code before (both iPhone rows of Dec 19), 8 / 8 after.
- **ONE REAL CLOSE** (CITY FIX PASS 1) — harbor group `sheetclose` (the `room2` job): a guest LEAVES with GAMES open; a guest's GAMES + GUESTS still
  LOADING (their chunks held back 5 s through `open({ intercept })`) as the host STARTS → no throw, no sheet over the match in the 7 s after.
- **THE SECOND ASK + NEVER UNCAUGHT** — `tests/lazy-import.test.mjs` (unit): a fetch failure asked once more at `?again=1` beside the caller (never
  a link error), the module named on the error (`nsModule` → the row's place `lazy ./x.js`), `errlog.js#lazyQuiet`, EVERY lazy import outside
  `js/games/` passing `import.meta.url` (the cartridges: `registry.js#loadGame`). The browser proof: `node tests/integration/wk-lazyfail.mjs`
  (WebKit, the emulators; `--files` to pick): A. a title file refused ONCE arrives at its second address; B. refused EVERY time → nothing
  uncaught, any row named `lazy …`.
- **THE PAUSED LAB** — `node tests/integration/lightsout-paused.mjs "<chromium>"` (the emulators): no SDK, no socket, nothing written to `lo/`;
  PLAY SOLO plays locally; HOST / JOIN / `?join=` say the line. The lab's own online suite now loads `?emu&online=1` (emulators only).
- The repro scripts of Group 1 (the snow switches at 4×, the live snowy path, WebKit's fast-forwarded snowy morning) were one-offs — their
  numbers are in the pass log; their logs: Downloads\NEON\iphone-fix\logs\.

## JAYWALK'S LEFTOVERS (Dec 21 2026 — docs/games/passes/jaywalk-leftovers.md)
- **`e2e-jaywalk-frames.mjs "<chromium>" [outDir] [--only=solo,match,daily]`** — THE WAKE WITHOUT FRAMES: the frames held on a page on screen; the run goes on,
  a tap lands, it ends, its end is written, the podium comes, it counts once; no timer step while frames come, no timer left after leaving. The whole run
  needs a `DAILY_TEST=1 DAILY_TEST_PAIR=off` server (`E2E_BASE`). ~3 min.
- **`kit/jaywalk-stand.mjs#hopsThenStand`** — a few real hops, then the kid stands on GRASS: a scene that needs a run still ON for a while (let go anywhere, the
  course decided). A player a scene needs in for long plays with THE STEADY BOT, never the lazy one (it dies by luck of the course).
- **A PAGE THAWED BY `Page.setWebLifecycleState` PAINTS NOTHING** (headless Chromium: 0 animation frames in 4.5 s, brought to the front or not) until focus
  emulation is switched on again (`e2e-lid.mjs#paints` — it waits for the frame): a scene that wakes a phone must see it paint, or hold the frames itself
  (`dark: true`). A SIDEWAYS run that must last a minute is driven by the `ace`, never `great` (it crashes inside 90 s on half the roads).
- **`e2e-lid.mjs --only=g4-match`** — a guest's lid mid-match, woken with no frame. **`cr-double.mjs … --cpu N --long`** — ~3 s more looked at after a return: a
  hold that lets go late is seen letting go. **`city-hold-taps.mjs "<chromium>" [--cpu 8]`** — the city + the dock answer under a long hold.

## THE DAILIES — BUG HUNT (Dec 21 2026 — docs/games/passes/dailies-bug-hunt.md)
- **THE PLANNED COUNT** (`tests/integration/kit/planned.mjs`): `planned('e2e-daily', 176, () => H.checks.length)` — a suite says how many checks its
  whole run makes; ANY end before it (an exit(0), an early return, an await that never comes) is a FAILURE. Every dailies E2E + gl-look / cc-look /
  password-look has its line (`tests/planned-checks.test.mjs`); a chosen part (`--only`) needs one check at least. **A pass that adds checks raises the number.**
- **ANY DAY** (`tests/integration/e2e-days.test.mjs`): the server command in each suite's header is read and its games asked for on the next 400 days — a header
  without `DAILY_TEST_PAIR=off` was red every other day.
- **A TEST PHONE HAS SEEN THIS WEEK's NOTICE** (`kit/notice-seen.mjs` — `await noticeSeen(await ctx.newPage())`; the harness does it): from a notice's first
  4 am its sheet opens over the city on every fresh phone and takes the script's next tap. Since JAYWALK'S LEFTOVERS (Dec 21) `kit/puppeteer.mjs` does it for
  EVERY page at its first goto, and `kit/two-cameras.mjs` for its own (WebKit too): harbor `cameras` read the sheet's words as a second city. Any OTHER WebKit
  script (`wk-*`, playwright) that opens the city still calls it itself. A check of the notice opens it directly.
- `tests/integration/daily-turn.test.mjs` (the emulators): the 4 am line, runs ended or closed but never scored, the places at the edge. Unit:
  `streak-late` · `daily-stray-run` · `daily-finish-day` · `daily-lines` · `daily-sfx` · `daily-views` (the two real views on `fixtures/mini-dom.mjs`) ·
  `glow-daily-run` · `notice-late`.

## ROOMS & MATCHES — BUG HUNT (Dec 22 2026 — docs/games/passes/rooms-bug-hunt.md)
- **THE ROOM RIG** (`tests/integration/kit/room-rig/`): the REAL `js/room.js` + `js/host.js` on the REAL Firebase SDK over a database in the test's own process — no
  emulator, no browser. One phone: `boot.mjs` + `srv.mjs`. **Many phones: `party.mjs`** — each a worker thread; a latency a phone, a signal gap, a dead socket
  (its onDisconnect runs), a freeze, a reload; a clock 6× as fast (`RIG_SPEED`). It knows the room's own rules only, not the whole rules file.
  `ROOM_SRC=<a checkout>` runs the same scene on other code: a fix is proven red there first.
- **`node --test room-races.test.mjs`** (from tests/integration, ≈ 1 min; the cloud runs it): twenty-one scenes, each a race that was a bug (`room-races/*.mjs`) + five
  rematches in a row. A new room bug = a new scene there.
- **`node room-scripts.mjs --seeds=1-20 [--par=3] [--short] [-v]`** (≈ 1 min a seed): RANDOM scripts, 2 / 3 / 8 phones, then the room must be whole. Local. A seed that
  finds something becomes a scene.
- **`e2e-room-doors.mjs`** (≈ 45 s): invite link against a remembered room, JOIN, the cards that open by themselves, the leave sheet at a start, LEAVE offline (≤ 6 s on the PHONE's own clock, less the time its page stood still: Dec 24's red was a 5 s freeze of the cloud's machine).
- **`e2e-idle.mjs`** plays the room in the city again (it had waited for City 1.0's lobby).
- **EVERY ROOM + MATCH SUITE HAS ITS PLANNED COUNT** (`tests/planned-checks.test.mjs`): a pass that adds checks raises the number. A suite that cannot run (no
  Playwright) or measures an empty page is a FAILURE, never a pass.
- **LOCAL ONLY** (never in the cloud — together well over the `browser` job's 25 minutes; a pass on the room or a game runs them): idle, close-twice, console-fix, gone, hush, lid, rematch,
  room-gone, stall-host, votes, playnow, play-bounce, profiles, endboard, prism (whole) + prism-leak, holdem, the four replay games' match / clock / frames / hold suites,
  sideways-rematch, every oc-*, and `room-scripts.mjs`.
- `e2e.mjs` is gone: it played CIPHER, frozen since Nov 17; the smoke, conn, presence + the per-game suites cover a refresh, a kick and a host loss.

## PHONE BEHAVIOUR — BUG HUNT (Dec 23 2026 — docs/games/passes/phone-bug-hunt.md)
- **THE FIVE PHONE SUITES** — the REAL app, each phone with a line of its own (cut · lost calls · slow · back), its page locked / thrown away / turned (`kit/oc-solo-rig.mjs` +
  `kit/phone-dailies.mjs`: how each daily + each solo game is opened, started, played and read). Their server:
  `DAILY_TEST=1 DAILY_TEST_PAIR=off DAILY_TEST_OFF=sideways,jaywalk node scripts/serve.mjs 5176 --emu`. All take `--only`, `--par`; all but the sound `--browser webkit`:
  - `e2e-phone-dailies.mjs` — a daily's START, way back and FINISH on a bad line, BREACH's stories, the screen kept on · `--only back --lock 600` = a real ten minutes (HIGH RISE, FREEFALL; SIDEWAYS' own ten-minute end = `long-sideways`, no waiting)
  - `e2e-phone-solo.mjs` — END · LOCK (`--lock s`) · PODIUM · GONE for the five replay / board games (OVERCLOCK's = `e2e-oc-lost.mjs`)
  - `e2e-phone-update.mjs` — a deploy in the middle of every daily + solo game (`--worst` = what comes after it cannot link)
  - `e2e-phone-sound.mjs` — what is HEARD (gain on the way out, elements + buffers) after a lock, a call, mute, a leave. Chromium only
  - `e2e-phone-hands.mjs` — no signal at START / GO, a slow line at GO (`slow-jaywalk`), the back swipe, sideways, one touch after a lock
  - NO WebGL IN THE CLOUD (Dec 27, run 52143047301: JAYWALK + HIGH RISE "its first screen never came" in four of the five phone suites, everything else green): Chrome switches WebGL off for a browser's whole life once its graphics process has died three times. `kit/oc-solo-rig.mjs#CLOUD_GL`: drawn in software from the start, no crash limit (`CLOUD_GL=1` = the same browser here); a browser without WebGL says so itself (`CHROME_ARGS=--disable-3d-apis` = that red).
  - A SLOW MACHINE: `SLOW_FRAME=700` = every HIGH RISE frame takes that long (the cloud's fifth run, reproduced) · `PHONE_DPR=1` = a quarter of the pixels (the cloud's phone job draws in software) ·
    each HIGH RISE daily story prints its frame times · the cloud's job runs EVERY suite, prints each result, and is red at the end if any was
- **NEVER TWO OF THEM AT ONCE** (nor beside another browser run): a starved page loses its test driver's taps — reds that are not there alone. A server started before an `/api` change still runs the old one: restart it.
- A real navigation (the back swipe) needs the page's OWN visibility and socket: `INIT_REAL` + `phone(name, null)`.
- A PLAYWRIGHT rig asks `kit/puppeteer.mjs#testArgs` for its flags too (`kit/oc-solo-rig.mjs`, `gl: true`): without them the cloud's runner has no WebGL and a 3D game never comes up. The runner on this PC:
  `CHROME_ARGS="--disable-gpu --enable-unsafe-swiftshader"` on two pinned cores. HIGH RISE's bot (`kit/phone-dailies.mjs#towerBot`) puts its own touch time on the tap, so no frame rate moves it.
- JAYWALK's daily here is played by THE STEADY planner (Dec 24): the emulators' daily secret is new at every start = a random course, and the greedy bot dies early on some (cloud run
  51520831727). `e2e-jaywalk-daily-run`, `e2e-jaywalk-daily-clock` + `e2e-lid` still use the greedy one: a run that ends too early there = look at the course first.
- A story that needs a JAYWALK solo run ON THE SERVER starts it through `kit/phone-dailies.mjs#onServer` (on a slow runner the game's own wait can run out before the GO is sent: PLAY AGAIN deals one that counts).
- `daily-lost-start.test.mjs` (the emulators): THE START KEY for all four games. Unit: `daily-again`, `wake-lock`, `prism-short-end`.

## DAILIES: NOTHING CUT OFF (Dec 24 2026 — docs/games/passes/dailies-ends.md; it replaces Dec 23's THE SHORT PAGE tests, which asserted the wrong thing)
- Unit: `tests/daily-tall.test.mjs` (the smaller height wins, nothing placed by `screen.height` / 100lvh, who switches it on, the strip's colours, the report) · `tests/dfix5.test.mjs` (no readout).
- `node tests/integration/daily-tall.mjs "<chromium>" [outDir] --old=<the code before, any serve.mjs>` — LOCAL (about 1 minute a section, `POOL` pages at once): `--only=cut` (a window of 812 on 874, 873
  on 932: every key, square, pad, button + line of text inside it) · `shrink` (874 → 812 → 874 in mid-run) · `same` (PLAY box for box as the code before, full windows + Safari) · `ends` (the two painted end
  screens: every window, the longest results, NOT RECORDED, the winning tap twice + a held finger press nothing) · `sheet` (TAP A TICKET unchanged, --old) · `leave` (the background put back; the real app needs the emulators) · `clocks`. `SLOW=6` on one core.
- It gives Chromium an iPhone's NUMBERS; no computer browser has iOS's own fault. A green run says a control is inside the window the page is TOLD about, nothing about a real iPhone.
- `e2e-daily` empties today's PASSWORD + COAST CLEAR records on the emulators: never run `e2e-password` / `e2e-coastclear` beside it on the same ones (Dec 24: both stopped at a missing answer).
- Two pages are compared by what is VISIBLE (opacity ≥ 0.01): the pictures a daily fetches ahead depend on how long it has been open.

## BORDERLINE GOES LIVE — THE MOVED CLOCK (Dec 25 2026 — docs/games/passes/borderline-daily-b.md)
- **`kit/moved-clock.mjs`** (`node --import`): every `Date` in a server runs ahead by the number of ms in `CLOCK_FILE`, read again as it changes; code in `node_modules` keeps the real time (a token from the future is refused). It moves the days as production will live them: no `DAILY_TEST_OFF`, no `DAILY_TEST_PAIR`.
- **`e2e-borderline-live.mjs`** `"<chromium>" [--port 5281] [--shots dir] [--only days,whole,perfect,none,held,over4,left]` (the emulators; it starts + stops its own server; 48 checks, planned): the days round Mon Dec 28 with JAYWALK live through /admin's stored date, a whole daily on a real page with every box tapped, a second device, twenty times the sheet, 20 right, nothing right, held, over 4 am, left. The parts can run side by side on ports of their own.
- **THE 50 STATES** (only `serve.mjs`, no emulators): `borderline-states-checks.mjs`, `borderline-states-shots.mjs`, `borderline-states-speed.mjs --cpu 4`; on the emulators `e2e-borderline-match.mjs --only=states|statesold`, and `--only=oldpage` with `OLD_BASE` = a server of older code (docs/borderline.md "THE 50 STATES").
- **`borderline-pictures.mjs`** `"<chromium>" <out>`: the share cards in six looks, SHARE TODAY with 1, 3 and 6 games, and each at 360 px. **`borderline-speed.mjs --only end`**: the end screen's turn and twelve taps, every frame.
- A test page has always seen the week's notice (`kit/notice-seen.mjs`); the notice's own check sets `__noticeSeen` itself.
- **BOT BLITZ ON THE SITE (P4A):** `node --test botblitz-server.test.mjs` (tests/integration, on the emulators; in the cloud's tests job): the start, an honest run, every cheat, the ticket, late = held, the switch.
  `node e2e-botblitz.mjs "<chromium>" [out] [--only=honest,lock,line,rules,board,loading,press] [--cpu=4]` (local only): the owner's phone plays from the city to the board, is locked, loaded again, loses the line. `rules` turns the
  counting switch off for a moment: never beside another scene on the same database. `node botblitz-speed.mjs "<chromium>" --bots 40,300,500 --cpu 4` = the frames inside the site. All take `E2E_BASE` + `E2E_DB` for other ports.
- **BOT BLITZ, THE FIRST START (P4E, local only):** `node botblitz-loading.mjs "<chromium>"` = PLAY AGAIN, lost graphics, the sounds, TRY AGAIN, BACK, SLOW CONNECTION and reduced motion while files are still on their way (on the site: `e2e-botblitz.mjs --only=loading`). `node botblitz-first.mjs "<chromium>" [--nets 4g,slow,off] [--runs 3] [--cpu 4] [--again] [--play 90] [--strip dir] [--profile]` = the tap on PLAY NOW → the first moving frame on a cold phone, split into its parts; `--play` names every frame over 20 ms of the first seconds of the run. It goes through `kit/site-line.mjs` (the emulators' ports, gzip, caching and a slowed line like the site's: start it first, `E2E_BASE` = its address). `node botblitz-late.mjs "<chromium>" [out] [--only "boss late,all missing"]` = one whole run into THE BOSS's fight again for every file late, missing or broken: the same run to the last number, no error, no program after the first frame.
- **BOT BLITZ, THE RAMPAGE BUTTON (P4F, local only):** `node botblitz-press.mjs "<chromium>" [out]` = real touches on the lab page (a plain `serve.mjs`, no emulators): tap, hold + drag, a second finger, the first half second, a resting thumb, the space bar, from the middle to its place, both sides on three phones (P4G), the big gun in the middle, blocked, the slow motion through a refresh + a locked phone (P4H). On the site: `e2e-botblitz.mjs --only=press`. In a CDP touch rig `touchEnd` carries the points that LIFT.
- **BOT BLITZ, THE FIGHT (P4I):** `node scripts/botblitz-fight.mjs --runs 100 --way crowd|once|never [--dir <another copy's js/games/botblitz>]` = how much of the time there is something to shoot. `node botblitz-shots.mjs "<chromium>" --base <a plain serve.mjs> --out <folder> --q "show=ambush&count=200" [--from 60 --every 60 --n 10] [--press 330] [--hands 0] [--css "<a rule>"]` = one picture every so many ticks, the run held while it is taken. After a rules change: `scripts/botblitz-golden.mjs`, `scripts/botblitz-twelve.mjs [seed]` (another seed if nobody lives; its score must stay under THE HOLD) and a new course for `botblitz-late.mjs` (THE UFO before tick 4400, THE BRUTE before 5000, THE BOSS alive at 17100): `late-117` under RULES 17 + 18.
- **BOT BLITZ, THE ARMY COMES (P4I-2):** `node scripts/botblitz-balance.mjs --runs 500 [--only "BEN once"] [--dir …] [--threads 6] [--sums 1200]` = the whole balance table of a rules change (a line ≈ 20 s on eight threads; the sums need 1,200 courses, 400 swing by 0.02). `botblitz-shots.mjs` also takes `--skip <tick>` (plays at once up to there), `--army <n>` (his army from then on: two versions side by side with the same one), `--w` / `--h`.
- **BOT BLITZ, NO WAY BACK (P4J):** `node --test tests/botblitz-barrier.test.mjs` = 200 whole runs + six sizes at the concrete. The lab: `?show=barrier&count=200&pick=wrong` (`&n=2` = a later one, `&at=gold` = with a full RAMPAGE). Its speed: `node botblitz-speed.mjs "<chromium>" --base <a plain serve.mjs> --cpu 4 --secs 34 --runs 2 --lab "zone=4&count=800&pick=right&seed=p4j"` (a scene that starts AT the barrier draws its first gate cold: one frame). A rules change: `scripts/botblitz-twelve.mjs` needs a seed that lives to 12 minutes: most don't, try eight at once.
- **BOT BLITZ, THE GIANT (P4L):** `node --test tests/botblitz-giant.test.mjs`; his table alone: `node scripts/botblitz-balance.mjs --giant 200 --runs 1`. Speed: `--secs 34 --lab "show=giant&count=800&auto=1"` (without `auto=1` the leader stands still).
- **BOT BLITZ, THE FLOOD (P4K):** `node --test tests/botblitz-flood.test.mjs tests/botblitz-button.test.mjs` = whole runs at six sizes + the picture on a grid: no bare road. Its speed: `node botblitz-speed.mjs "<chromium>" --base <a plain serve.mjs> --cpu 4 --lab "show=flood&count=800"` (`&at=gold` = with a RAMPAGE). `botblitz-late.mjs` plays `late-320` since RULES 21 (THE UFO at tick 4110, THE BRUTE at 5075, THE GIANT at 10346, THE BOSS at 16436: its held files wait till 4400, 5300, 10700, 16740). A jelly in a test that must not shrink to a second of his fire carries `got: 1`.
- **BOT BLITZ, THE PRIVATE TEST (P4D):** `node --test botblitz-test.test.mjs` (emulators; in the cloud's api job): the door + the kept runs. Local only: `e2e-botblitz-friend.mjs "<chromium>" [out] [--only=player,new,back,off,left]` (from the link to the row on the board), `e2e-botblitz-admin.mjs` (the block on /admin; it starts its own server: `E2E_PORT`), `botblitz-lost.mjs [--only=run,boss,save,mega,end,three,lab,gone]` (the graphics taken away by force). `off` + `rl/` limits: never two of them at once on one database.
- **BREACH, THE LOAD (THE LOAD FIX, Jan 1 2027, local only):** `node breach-load.mjs "<chromium>" [--engine webkit|chromium] [--only hidden,slow] [--at 4]` (a plain `serve.mjs`, no emulators) = every way the load
  could hang, forced: a decode that never settles, a picture gone or late, no frames, a hidden page, the plasma throwing. The same rig (`kit/breach-load-rig.mjs`) inside the site: `e2e-breach-daily.mjs --only load`.
  A page that stamps `data-load-step` on an element names where it stands in THE PAGES LOAD's failure text. From Git Bash `--only /page` needs `MSYS_NO_PATHCONV=1` (else nothing runs).
