# THE BOOT HANG PASS (a city pass — Dec 13–14 2026)

Three OPEN inbox entries THE HARDENING PASS left (they arrived after its final tests started) + one docs note. Every run on this pass's OWN
emulators + its own `serve.mjs --emu` (DAILY_TEST=1) — NEVER THE LIVE SITE. Start: `gh run list` all green (the Dec 14 harbor red was
fixed by 338306bb, green after); `scripts/lab-export.mjs https://www.neonspeakeasy.com` → 240 marks, all APPROVE (no FIX to build).
**RE-PUBLISH: NO** — `database.rules.json` did not change (the live-rules fixture synced to the owner's Dec 14 publish = the repo's rules;
the old ack removed).

## GROUP 0 — "RULES REFUSED set dly/jaywalk/*/w/*/*/c/*" (Dec 13 8:04 pm — an honest iPhone JAYWALK daily try)
**Reproduced** (`tests/integration/e2e-jaywalk-daily-clock.mjs` — every page's socket watched for refusals by CDP, kit/chunk-clock.mjs):
- **The clause: `!e`.** A try ENDED on the hide (J3) sent FINISH at once by a keepalive fetch; on an iPhone sent to the background the
  WebSocket stops but the fetch still leaves — the SERVER closed the try first (`closeOpen` writes the node's `e`), and when the phone came
  back its frozen last chunk met `!e`. The try was scored WITHOUT its tail (19 of 30 hops on the node). The same through leaving mid-try
  (unmount). And a second order bug under it: the writer puts a chunk on the socket a MICROTASK later (`Promise.resolve().then(io.chunk)`),
  so an `e` written at once went onto the socket FIRST. Old code: J1 3 refusals + 11 hops lost · J3 · J4 (the burst after 20 s of no signal,
  then the hide) — 8 checks red.
- **The clause: `!data.exists()` — THE SDK's RE-SEND.** A chunk in the air when the line dropped, its answer lost: the Firebase SDK re-sends
  every unanswered write on reconnect, and the copy of a chunk that HAD landed is refused. Nothing is lost (the first copy is there) — but it
  rang the re-publish alarm (the row's exact shape). Seen in this pass's own runs (J1, J3: "1 re-sent copy of a landed chunk").
**The fix:**
- `kit/proof-writer.js#settled()` — resolves once nothing the writer sent is in the air and an end asked for is answered (never a timer: a
  frozen line answers when it comes back). Every daily tells the SERVER only behind it: JAYWALK (`daily-run.js#stopTry` — `e` behind the view's
  `D.stop()` → `W.settled()`, then FINISH), HIGH RISE / FREEFALL / SIDEWAYS (the hide's end, the visible end — their fixed 1 s / 1.5 s / 2.5 s
  land-waits were what a frozen line outlasts), THE ROOM WINS (`screens/daily.js` — the pause call waits for `view.roomWon()`'s promise,
  ≤ `ROOM_LAND_MS` 2.5 s — a hold must still reach the server in a dead signal).
- A page ON ITS WAY OUT (`pagehide`) can't wait: it FINISHes at once, and the server's FINISH waits ≤ 1.5 s for the phone's own `e`
  (`api/_lib/phone-end.js` — JAYWALK's `closeOpen` + HIGH RISE's `endRun`).
- **THE DROPPED-LINE COUNT** (`firebase.js`): a proof chunk / end (`…/c/{i}` · `…/e` under `rooms/*/{jw,hr,ff,sw}` or `dly/*/*/w/`) in the air
  when the line dropped and refused after it = the quiet kind `resent` (/admin's counted line: "proof writes re-sent after a dropped line"),
  never the alarm. A refusal with no drop between still rings it — so the ordering bug above stays detectable.
- **Why no rules change:** accepting a re-send (same `s`) would RE-STAMP the chunk's `at` later — a FREEFALL / SIDEWAYS / HIGH RISE hold's
  chunk must ARRIVE in time; a re-stamp could cost an honest player a granted hold. THE CHUNK CLOCK untouched.
- **Proof:** e2e-jaywalk-daily-clock 29/29 + 28/28 (J1 the hidden end with the socket frozen · J2 healthy · J3 leaving · J4 NO SIGNAL 20 s
  + the burst · J5 fast taps at 4× CPU + an 8-s stall · J6 THE ROOM WINS) — red on the old code; `tests/boot-hang.test.mjs` (settled() on a
  fake frozen socket; every daily's server call behind it; PROOF_W's paths); e2e-jaywalk-daily-run 90/90 (its GO-LIVE wait fixed: it stopped
  sleeping once JAYWALK alone was listed and gave up in ~1 s inside the server's 30-s cache — red once in this pass, after the new suite left
  JAYWALK scheduled; the new suite now removes its schedule too). The JAYWALK chat's review items (B4, C2–C4) untouched.

## GROUP 1 — THE BOOT HANGS (Dec 13 8:10 pm — three /admin BOOT HANG rows)
**#1 — f1bd9be, an iPhone page that loaded HIDDEN ~4 min, then 12.1 s on screen with every gate CLOSED + "no frame has tried the reveal yet".**
- Chromium's REAL background tab (frames really stop): 30 s and 240 s hidden → the reveal 1.5 – 2.2 s after the show; frozen by CDP's
  lifecycle at 0.3 / 1 / 2.5 / 6 s into the boot → 1.6 – 2.2 s. Chromium never hangs. The row is a page on screen 12 s whose loop restarted
  every second (THE LOOP COMES BACK) and STILL drew nothing, with no error: the frame callbacks themselves never came on that iPhone. (The
  "wx not asked yet" is a red herring — a fresh cached answer is never re-asked; every gate CLOSED = no frame reached `tryReveal`.)
- **THE TIMER FRAMES** (`screens/harbor/scene.js`): on screen, running, and no frame callback for 2 s (from the last real callback / the show /
  the last start that was not a stall restart) → the frames come from a timer (~30 fps) until a real one is back, then it takes over at once
  (one frame request in flight at a time). The boot screen's lift (`app.js#frameOr`) = two frames OR a 250-ms timer. THE BOOT HANG row's gates
  line now names the loop: running / STOPPED (failed frames), the frame callbacks + the last one's age, drawn, FAILED, timer frames, restarts.
- **Proof:** harbor `hiddenboot` (the street job): (a) a real background-tab boot 25 s → revealed 1.4 s after the show; (b) the iPhone's state
  (a hidden boot whose frame callbacks NEVER come) → revealed 4.5 s after the show on 31 timer frames — RED on the old scene/app (never
  revealed). WebKit `wk-hidden.mjs --start 20000`: hidden from the first byte 20 s (callbacks held) 1.76 s · + no callback ever 3.89 s on 80
  timer frames; its 5-s mid-bake hide + a plain load unchanged.

**#2 — cfbaa40, the worker in control: every stylesheet + /js/app.js "failed to load" at 214 ms (FATAL).** `wk-swdead.mjs` (THE LINE with
production's headers + a build id; WebKit + Chromium, 6/6 each): D1 the pinned build's cache gone → boots · D2 B live + A's copies gone →
boots on B · D3 the boot's first 40 code requests dropped → the worker's copies answer; with the copies gone too it reproduces the ROW
exactly (every sheet + app.js failed at ~350 ms, FATAL) and boots after the watchdog's ONE reload · D4 **a deploy INSIDE the boot**: the worker
asked the page "your build is gone?" and a page still booting can't answer (its listener lives in a module being fetched) — 700 ms of silence
= every file refused = FATAL. **Fix (`sw.js#askPage`):** silence = what the page always answers since CITY A item 10 — the live files (`mix`),
never `Response.error()`. D4 red before (306 files refused, a watchdog reload), green now (no reload). A localhost-only rig:
`ns:test-live-fresh` (the worker's 3-s build memo); THE LINE's `switchOn` may carry `build`.

**#3 — d0a4e62, Mac Safari, NO worker: "Importing binding name 'cueOn' is not found".** `wk-nosw.mjs` (no worker, THE LINE with vercel.json's
own headers): a visit on A, B published, a new visit, then a chunk B changed. **Two holes:** (1) `/js` + `/css` were `max-age=300` — a browser
reused a module 5 min WITHOUT asking beside a new deploy's chunk (Chromium red: "does not provide an export named '__onlyB'") → now
`public, max-age=0, must-revalidate` (asked every time — a 304 when unchanged; the worker's pages are untouched: the worker serves them).
(2) **WebKit reuses a TAB's modules on any visit in that tab WHATEVER the header** (probed: same / new address, `max-age=0`, `no-cache`,
`no-store` — 0 requests; a NEW tab asks) — WebKit red with the row's own words ("Importing binding name '__onlyB' is not found."). A header
can't stop it; **THE STALE COPY** (`ui/lazy-import.js#checkSkew`): a LINK error on the SAME deploy = a copy this tab kept → the ONE reload
(at the next return, as every catch-up), every module / sheet this page loaded asked afresh first (`cache: 'reload'` — proven to replace
WebKit's copy); once per deploy (the marker) — never a loop. Red on the old code (no reload: the page stayed broken), green now; Chromium 2/2
(no mix at all). **What can still mix without a worker:** a WebKit tab's kept copy until that one reload, and a deploy landing inside a boot
(seconds) — healed by the watchdog's refresh + reload. Closing them for good = per-deploy module addresses → OPEN FOR BEN.

**Boot bytes:** THE BOOT BUDGET's static list ends this pass **794 B under where it started** (6,599,431 → 6,598,637 B): the new code in
`firebase.js`, `scene.js`, `app.js`, `ui/lazy-import.js`, `ui/tapwatch.js` paid by five comment blocks moved verbatim to docs/harbor.md
"THE BOOT TRIM" (code unchanged). The js/games boot headroom (28 B) untouched.

## GROUP 2 — LOST TAP ×3 (Dec 13 8:12 pm)
The two RESCUED rows need nothing. The Chromebook's (4ce0454, setup:solo › HIGH RISE "PLAY NOW", mouse, 0 ms, 0 px, "not a clean tap to
rescue"): a 0-ms LEFT press + release (a one-finger tap-to-click) gets its click and acts — never lost. A RIGHT or middle press reproduces the
row line for line — **a two-finger touchpad tap is a right click: no click event, ever** — a FALSE report (a). The watch now never watches
a mouse press on any button but the first (pressTap's own rule). `e2e-taps` THE CHROMEBOOK's TOUCHPAD: red on the old watch (lost +2), 33/33.

## GROUP 3 — DOCS
`docs/launch.md` "THE FIREWALL" rewritten to the owner's Dec 13 decision: NO rate-limit rule for now (Vercel bills $0.50 per million ALLOWED
requests on every request a rule checks); a **$30 Spend Management budget on All Metered Resources that PAUSES production** + **Attack Mode**
as the emergency switch (OFF by default); if a rule is ever added: **1500 / 60 s per IP, never 300**.

## OPEN FOR BEN
- **Per-deploy module addresses** (#3's last hole): WebKit reuses a tab's modules whatever the header, so a page with NO worker can still run
  a kept module beside a new deploy's chunk until THE STALE COPY's one reload. Closing it for good = the deploy step writes an import map of
  every module's hash into index.html (as it already writes the boot bundle's `?v=`) — a new build-step piece (CLAUDE.md: "No build step —
  except the boot bundle"). Yours to call: (a) keep today's heal (one reload, logged), or (b) the import map.

## THE REDS FOUND ON THE WAY (NO RED IS EVER CARRIED — each fixed at its cause)
- **`wk-skew.mjs` 1/5 — on the code this pass STARTED from too** (a WebKit-only suite, never in the cloud): its (b) cases expected the
  catch-up reload AT ONCE (the rule since CITY A item 10: at the next RETURN) and its (a) mangled `meteors.js`, a late lazy piece since THE
  SCHOOL-BOOK FIX (the city rightly reveals without it). Now (a) mangles `stars.js` (scene.js's own static import) and (b) + (c) come back on
  screen once: **5/5** — (a) ONE reload then revealed · (b) ×3 ONE reload at the return onto B, it works after · (c) the same deploy: THE STALE
  COPY's one reload at the return, never a second.
- **`server.test.mjs` "FREEFALL LONE ROOM" — date-bound** (TESTS ARE NEVER DATE-BOUND): the suite's clock runs from the REAL now; at Mon Dec 14
  ~5 am UTC the case straddled THE WEEK's 4 am turn between its "this week" read and its deeper run. The case now starts (forward only) with
  12 h of the same week ahead: 104/104.
- **`e2e-jaywalk-daily-run` GO-LIVE** — its wait stopped sleeping once JAYWALK alone was listed (Group 0 above): 90/90.
- **THE CLOUD's harbor run on c8c60ab3 — `room2` › `leaveroom`** ("Cannot read properties of null (reading 'click')", 0.2 s after its STAY
  check; tests + every other harbor job green): after STAY the ☰ menu is still UP under the closed sheet (ONE SHEET STACK); the test's ☰ tap
  then CLOSED it while its wait had already seen the sliding-out LEAVE row — a null click, a race in the test (the product never took the
  tap). Now the test acts on the menu as it is: opened only if it isn't up, its LEAVE row taken only from a menu that is IN. Locally 4/4 ×2.
- **THE CLOUD's second harbor run (6fe43ce9) — two reds, both this pass's new pieces meeting older checks** (`tests` green; room2 green):
  (1) `audio` › `music` RETURN (rAF dropped): its rig drops the frame callbacks while timers run — the iPhone row's state — and asserted the
  old dead end ("not one frame drawn", ≥ 2 stall restarts); THE TIMER FRAMES now draw there. The checks now: the watchdog saw the stall, the
  timer frames may draw meanwhile, and after the return the REAL callbacks are back (> 20 more). (2) `street` › `freeze`: a navigation timeout
  among its five parallel pages right after `hiddenboot`, the one group that moves tabs back + front in the SHARED browser — `hiddenboot` now
  runs in a browser of its own, closed at its end. Locally `ONLY=hiddenboot,freeze,music` 151/151. **Pushed WITHOUT the harbor tag** — the
  pass had used its two cloud runs; only test files changed (the live code is 6fe43ce9's). The next city pass's tagged push runs them in the
  cloud.
- **`tests/longnight.test.mjs`** pinned `halt()`'s exact text — it now also stops THE TIMER FRAMES' timer: the pattern takes it (3/3).

## FINAL LOCAL TESTS (the Beelink, FRESH emulators + my own `serve.mjs --emu` with DAILY_TEST=1; THE BUILD MACHINE rule)
- **Unit** 3,640/3,641 → the one red (`longnight`'s halt pattern, above) fixed → 3/3 alone · **rules** 131/131 · **/api** 104/104 · the
  server daily suites: jaywalk 9 · highrise 11 · freefall 12 · sideways 9 · module 24 · drop 16 · glow 10.
- **Smoke** 36/36 · **e2e-jaywalk-daily-run** 90/90 · **e2e-jaywalk-daily-clock** 29/29 · **e2e-highrise-daily** 40/40 · **-daily-b** 25/25
  · **e2e-freefall-daily** 71/71 · **e2e-sideways-daily** 32/32 · **e2e-daily** (THE DAILY MODULE) 176/176 · **e2e-taps** 33/33.
- **WebKit + Chromium:** wk-swdead 6/6 + 6/6 · wk-nosw 4/4 (WebKit: the kept copy + its heal) + 2/2 · wk-onebuild 23/23 + 23/23 · wk-skew 5/5
  · wk-edge 7/7 · wk-hidden (+ --start 20000) 4/4.
- **Harbor** (`ONLY=hiddenboot,core,load,bootfloor,weakstart,schoolbook,perf`) **92/92** — perf's usual WARN lines on this machine's software
  graphics at 4× CPU (t2 scene work 181 ms, frames p50 100 ms: warnings, not checks — the A/B + the phone decide).
- Screenshots / logs: `Downloads\NEON\boot-hang\` (never the repo). Every server this pass started was stopped at its end (the owner's :5190
  preview untouched).
