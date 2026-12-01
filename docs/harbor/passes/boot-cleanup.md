# THE BOOT CLEANUP (Dec 1 2026 · the Beelink · Opus 5.5)

**RE-PUBLISH: nothing** (no rules change). THE CARD LAB: 226 marks exported, no open FIX marks. Casts + numbers: `Downloads\NEON\boot-cleanup\`. How it works: docs/harbor.md "THE BOOT CLEANUP". The decisions: decisions.md "THE BOOT CLEANUP".

## GROUP 1 — THE WHITE FLASH
**34 loads cast, every presented frame** (Chromium + WebKit; night · day · 7:28 am; cold · warm · the deploy's reload · a return · slow HTML · slow CSS · home-screen · first visit · 4× CPU): no frame of ours is lighter than the boot's
dark (mean ≤ 11.7 of 255, the brightest block ≤ 28). What is left is iOS's own: the home-screen app had no `apple-touch-startup-image`, so iOS opened it on its blank launch screen. **Inferred, not reproduced** — no iOS here.
Fixed: twelve launch pictures (the boot screen's gradient, 145 KB in all, a phone loads its own); `html`'s dark in the page's first bytes. **The check:** NO LIGHT FRAME (harbor `load`): six loads + a planted white layer it must catch.

## GROUP 2 — NOTHING STARTS COLD
**The TR-3B's stall, the cause found:** THE CHAMPION's night B asked for its warm-up ONCE, as it began. With the legends' code not loaded yet (no legendary due that evening — Nov 30) that one call only fetched it: the craft, its
3× overlay, the dark city's bakes, the jets and the sounds were all made in the run's first seconds. Now nothing begins until every piece is in (`debug().began` says so; harbor `legends` + `champsky` check it).
Also found and fixed, at 4× CPU on the real GPU (before → after, the longest frame as each starts; the city's own p95 there is 42 – 60 ms):
| | before | after |
| --- | --- | --- |
| the party fireworks, SCHEDULED (Dec 4 22:00) | 671 – 750 (it planned ten minutes of crowd for nobody) | gone — 161 is the longest near its start, the city's own p95 there 117 |
| the weeknight fireworks (the engine's shaders) | 203 – 223 | 104 – 121 |
| THE CHAMPION's night A | 233 | 135 |
| the TR-3B (the panel) | 194 – 290 | 123 |
| the UFO (its sheets decoded on the page's thread) | 230 | 119 |
| the implosion's re-layout (the crew re-planned) | 1,318 | 558 |
| after a re-layout anywhere (the crew's day) | 727 | 0 |
| the load: the sky's schedule · the sign's bulbs | 224 · 209 | in slices (≤ 4 + 3 ms a frame) |
A start made from the panel also pays the panel's own apply (~100 ms at 4×): the frames at 0.1 s in the lists are that. "No frame over 100" is NOT met to the letter: single frames of 101 – 135 remain in most shows at 4×, and the city with
nothing starting has them too (59 – 102 worst in 5 s). Left: a preview that turns a party on (it re-plans the crowd: 700 – 900 ms at 4×, previews only); a tier step's re-bake (330 ms at 4×).
**The 7:28 am kind:** reproduced as the load's + the return's long frames above. If it comes again the STALL row now says whether the page was BUSY or FREE (the phone held the frames), and a return in it.
**A bug found on the way:** `people.js` never passed `trafficLegend` on — the promenade's cabs + cars ignored a fireworks show's hold. Fixed.

## GROUP 3 — THE TIERS
A remembered step holds to the next 4 am; a return, a show starting, a re-fit or the phone holding the frames never count; why + when are kept. THE TIER row + RESET MY TIER (☰ → CITY PREVIEW → TOOLS).
**Why the billboards went soft:** a remembered step came back with the RESOLUTION too (2× → 1.5×) for two weeks. On an iPhone it now takes the live effects only; the picture stays 2×. What each tier trades: docs/harbor.md.

## GROUP 4 — THE FERRIS WHEEL (`wheel-steps.mjs`, at 60)
| | before | after |
| --- | --- | --- |
| the wheel: frames with no step · the steps' spread | 72 % · 163 % | 0 · 1 % |
| the reflection | 83 % · 231 % | 0 · 1 % |
| how far apart | mean 0.17°, worst 0.36° | 0 |
| on the battery saver (30): no step, wheel · reflection | 50 % · 66 % | 0 · 0 |
| a frame of the city: night · day · saver night · saver day · party | 7.76 · 7.37 · 4.46 · 3.23 · 8.74 ms | 8.13 · 7.25 · 4.85 · 3.45 · 8.65 ms |
The city pays for it: **no cut — THE CHARLESTON stays.**

## GROUP 5 — BY DAY
Nothing pops: the clouds stand from the reveal; at 1× the only steps are the WAIT sign's blink and a walker. The Christmas pieces fade in; the fir bank came late on a slow phone (it covers the cloud behind the sign): 6.4 → 4.6 s at 4× CPU,
it starts 1.3 → 0.8 s after the reveal at 1×. Night: pixdiff differs only in the wheel's reflection (0.043 %); golden + dusk ≤ 0.001 %.

## GROUP 6 — THE INBOX
- **The boot: 6,438.9 → 6,408.2 KB** (the inbox's line: 6,415; before the Christmas promenade 6,414.5). The fireworks' engine (43 KB) + the Christmas wiring (5.6 KB, `xmas-wire.js`) behind THE SKEW WRAPPER. The calendar rows, the solids + the crowd's
  plans stay: the first picture's people are planned from them.
- **BATTERY:** "visible again, at 60 fps" counts 0.6 s from a return; since AWAY, LIGHT (FIXES R2, Nov 15) that stretch holds the return's own re-bake (83 – 139 ms frames): 20 – 22 frames of the 21 needed. The cause made cheaper, the limit untouched:
  the sign's halo kept (its blur was the first frame's biggest piece), nothing drawn under the opaque held picture while it bakes, the re-fit in a frame of its own → 23 – 27.
- **Dec 1 1:50 pm — the cloud's /api red:** `host.js#backToLobby`'s line moved above `markMove()`. server.test 83 / 83 · e2e-rematch 34 (PHONES=2) + 38 (PHONES=4).

## THE SPEED GATE (title-perf --ab, the real GPU)
night +0.19 ms · day +0.26 (2× CPU) · party +0.06 (tier 2) · −0.75 (tier 1) at 1×: "same" everywhere.

## CALLS I MADE (yours to overrule)
- A legendary asked for from the panel waits for its pieces (about 1 – 3 s, 6 at the most); one joined late on a page just opened comes in part-way, when ready.
- On an iPhone a stall's step never touches the sharpness; only sustained slowness can, last.
- The launch picture is the boot screen's dark gradient without the sign (the notch moves the sign's place from phone to phone).

## THE FINAL RUN (the mini PC, nothing else busy)
Unit 3,103 · smoke 27 / 27 · server.test 83 / 83 · e2e-rematch 34 + 38 · wk-load 4 / 4 (WebKit, day + night) · wk-champ 32 / 32 (WebKit) · harbor: core, load, dock, water, harbor, sky, fireworks, champsky, legends, windows, weakstart, xmasprom, people, motion,
blackbird, mothman 324 (two reds on the first run — below — green after) · cameras, heli, party, life, streetparty, matchreturn, longnight, citypause, thanks, panelrows, panel, perf 214 / 214 (BATTERY green). The boot budget: 304 modules, 6,408 KB.
- **weakstart, mine, fixed:** "A REAL STALL … is remembered" failed one run in three: the page's own first `pageshow` read as a return (a load's stall would never have counted), and a busy page could read as FREE when the look was due just
  before the block ended. Six of six after.
- **windows "THE TV ROOM FLICKERS"** failed once, then 2 of 2 green: its 24 samples' biggest step sits at the check's own line (6 levels); nothing of that room is touched here.
The full harbor suite: the cloud, on the tagged push.

## OPEN FOR BEN
1. Your home-screen app: DELETE it and ADD TO HOME SCREEN again — iOS reads the launch picture only then. Does the white flash go?
2. Your iPhone, ☰ → CITY PREVIEW → TOOLS → TIER: it should read tier 2; then NIGHT B (TR-3B) from SKY → THE CHAMPION, and the wheel + its reflection at arm's length.
