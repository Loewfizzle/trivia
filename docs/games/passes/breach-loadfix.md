# BREACH — THE LOAD FIX (Jan 1 2027 — built on the Beelink)

The owner's decision: docs/games/plan.md "BREACH: THE LOAD FIX". How it works now: docs/breach.md "THE LOAD". Rules, look, sound, difficulty and the daily's server: untouched.
**RE-PUBLISH: NO.** OPEN FOR BEN: nothing.

## THE RED: NOT REPRODUCED
Seen once (JAYWALK DAY SMOOTH's smoke run): THE PAGES LOAD, WebKit, `/breach-lab` not ready in 25 s. In ~45 minutes of trying it never came back: **about 640 ordinary WebKit loads of the
old code, all ready**, and about 500 of the new one.

| what was tried on the old code (WebKit, 402 × 874 @3x) | loads | not ready |
| --- | --- | --- |
| the kit itself: `page-loads.mjs --only /breach-lab --repeat`, three at once, 12 CPU burners | 100 | 0 |
| the kit on nine labs in one browser, as in the smoke run (`/breach-lab` + `/breach-test`) | 24 | 0 |
| 4 and 20 pages at once, a fresh cache each | 132 | 0 |
| a warm cache (four loads in one context) | 64 | 0 |
| memory: 300 MB of drawn canvases + six more copies of the eight big pictures in the page | 18 | 0 |
| 6 pages at once with burners, alone · beside the new code + a Chromium suite · beside the daily's browser test | 303 | 0 |

**Each suspect forced on purpose, old code, Chromium AND WebKit** (`tests/integration/breach-load.mjs`):

| the suspect | the old code |
| --- | --- |
| 1. a `decode()` that never settles (one picture, or all) | "Powering up…" for ever: **the red's exact picture** |
| 2. the same picture decoded a second time (the sinks) never settling | the same |
| 3. no frame ever fires (also: two, then none) | the same |
| 4. `plasma.build` or `plasma.warm` throwing | "Can't load the picture…": wrong, only colours were lost |
| 5. memory | no stall |

**The best lead (not a proof):** suspect 3. With the PC at its limit WebKit really does stop handing out frames in the middle of the warm-up: 9 of ~400 timed loads of the new code had a gap over half a
second, the longest about 4 s (that load took 10 s where 2 s is normal). A natural decode was never silent: the slowest took 0.8 s. (For an hour it looked otherwise: my guard listed pictures whose decode
had answered BEFORE their load event. A bug of the guard, found by the numbers not adding up, fixed, and held by the `normal` check.)

## What changed
1. **A stuck load names its step** (`lab.js`): the stage's `data-load-step`, the lab's hook, one console line. THE PAGES LOAD prints it for any page that has one. The daily alone: ONE row in /admin's
   errors after 20 s on screen ("breach load: BREACH not ready after 20 s, waiting at …"). The lab still makes zero server calls.
2. **No step waits for ever:** a decode silent for 3 s after its picture ARRIVED is not waited for. A slow download still is (7 s and 21 s late: both open). A picture that is gone = the fail line, and
   the daily's intro steps aside.
3. **The warm-up is never skipped or shortened,** real frames only. Hidden: it waits, then starts over when the page is shown. Shown with no frame for 500 ms: READY, the picture unseen and the game not
   answering, so a touch nobody can see the answer of never starts the day's one try; the next real frames finish the warm-up, then it opens.
4. **The plasma throwing** only turns its colours off.
5. `page-loads.mjs --only` that matches no page is now a FAILURE: from Git Bash `/breach-lab` became a Windows path, nothing ran, and it read as a pass.

**Named calls:** · after a gap the warm-up goes on, it does not start again from its first frame: starting again was built first and doubled the slowest loads (10 s against 5 s); every one of its real frames is
still drawn. · `.is-ready` now also means "loaded, waiting for a frame", so BREACH's browser tests wait for the OPENED game (`.is-ready[data-load-step=ready]`); THE PAGES LOAD's own check is unchanged. ·
The size line (245 KB) was nearly full: part of `lab.js`'s head comment moved word for word to docs/breach.md; the line is unchanged.

## The tests
- `breach-load.mjs`: 15 stalls × 2 engines = 30 / 30 (the old code: 8 / 30); also on one slow core. `e2e-breach-daily.mjs`: 82 / 82 (8 new; the old code: 4 of the 8).
- `breach-lab.mjs`: every group green. PERF (Chromium only: it reads a Chrome trace): 60 fps at the deepest stage, p95 16.7 ms, **image decodes during play 0**, layouts 0. `breach-test.mjs` 38 / 38 · `breach-sound.mjs` 29 / 29.
- THE PAGES LOAD, every page × 20: Chromium and WebKit all clean. The smoke test 52 / 52. The phone suites' BREACH scenes (their wait changed too): 18 / 18 and the sound 7 / 7. The unit suite: whole, green.
- This pass ran beside ALIEN RUNNER R8's session on the same PC (timing runs took turns through the run lock); its commits are under this one, nothing of theirs changed.

## NOT tested
A real iPhone. WebKit's image decodes during play (no trace there). Whether the one red was suspect 3: if it ever comes back, it now says where it stood.

## LOOK on your iPhone
https://www.neonspeakeasy.com/breach-lab : it loads as before; nothing should look different.
