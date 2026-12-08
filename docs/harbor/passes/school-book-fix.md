# THE SCHOOL-BOOK FIX — a City 2.0 pass (Dec 8 2026)

The owner's prompt (Dec 8) + the inbox (Dec 2 10:00 pm · Dec 2 10:33 pm · Dec 3 8:10 pm). The rules: docs/harbor.md "THE SCHOOL-BOOK FIX"; the owner's
calls: decisions.md "THE SCHOOL-BOOK FIX". RE-PUBLISH: NO — the database rules did not change.

## Step 0
decisions.md + plan.md: the evening vendor's stall gone for good · ONE light-blue controller mark · a return shows every holiday piece in its first
frame · NEVER REVEAL UNBAKED · a game / daily opening is never a city stall. The lab export: 226 marks, no open FIX.

## Group 1 — THE SCHOOL CHROMEBOOKS
The Dec 8 1:59 pm report (ChromeOS Chrome 158, 2 cores, 4 GB, 1517 × 852 @ 0.9): the reveal gave up at 5.7 s with NO bake; every frame drawn live
(100 – 830 ms); the Christmas modules + four sign arts + the meteors + the settings panel all loading in the same seconds; 32 clouds; a 1.9 s stall.
The profile: `tests/integration/school-book.mjs` (`--prof` names each long frame's functions — how the re-fit's 4 s was taken apart: the neon's
outlines ~1.2 s, the crew's day ~1.4 s, the people's routes ~1.6 s, all in ONE task at 6×).
1. **NEVER REVEAL UNBAKED** — the late reveal + the title's safety reveal + the boot screen's 9 s fallback wait for the first bake; THE HARD CEILING
   20 s on screen (named in the load log). The reveal row now names its bakes (`bakes 1/1`).
2. **ONE THING AT A TIME** — `harbor/turns.js`; serial on the lowest tier / a weak device only (any other phone: every piece at once, as before — a
   strong phone sees no change); ≤ 120 ms waiting for an idle moment (the first cut waited up to 1.5 s a piece: a city animating every frame is never
   idle — the Christmas tree came 15 s late; caught by the harbor `xmasprom` group); the season's big pieces first in line.
3. **THE CLOUD CAP** — the lowest tier plans a phone's count (20 → 14 on the school profile; a phone 12).
4. **The host.js 1.3 s task** — a cartridge evaluating on a game's START (host.js's `import('./games/preload.js').then(…)` → the cartridge's graph):
   a game opening, so THE HAND-OFF (group 2) now owns it; wireGame itself measured at 6×: no frame over 156 ms.
5. **A RE-FIT IN STEPS** + **THE ROUTE MEMO** (every route identical — 7 200 walks).
6. The numbers: below ("THE NUMBERS").
7. CLAUDE.md: the NEVER REVEAL UNBAKED line (NOTHING STARTS COLD + THE CHRISTMAS LIGHT RULE shortened, their text moved verbatim — docs/harbor.md).

## Group 2 — THE STALL FALSE ALARM + THE SATELLITE TRAIN
THE HAND-OFF (`core/handoff.js`): the route marks it the moment the city stops being the screen in front (never during the city's own boot — a first
cut did, and hid a real stall: caught by the harbor `weakstart` group's A REAL STALL), the openers mark it too; one quiet count an opening
('stall-handoff'). The train's null: `air.js#spawnTrain`.

## Group 3 — THE INBOX's CITY ENTRIES
The stall gone for good (the grep proof: no `chestnut`, `cider` (but THE PARADE's cider-mug balloon), `cartEvening`, `cartAt`, `VENDOR`,
`cartSolids`, `drawCart`, `L.cart`, `cart-bell`, `CART_IN_Z`, `cartOut`, `cartParked`, no 'cart' visitor, pose, solid, rect, node, timetable row or
sound left in js/ css/ api/ scripts/; the street sweeper's can cart, the roof's bar trolley + JAYWALK's baggage cart are other pieces). THE GOLDEN
TABLE rewritten on purpose (only 'routines' + 'people.mix' moved). A return's Christmas pieces: 0 MB more kept on hide (AWAY, LIGHT unchanged — the
pictures re-fetched under the held picture, the hold waits for them). The controller mark: shots in `Downloads\NEON\school-book-fix\marks\`
(390 / 402 / 430, the PLAY sheet + HIGH RISE's card, night + day).

## Group 4 — THE NIGHTLY BACKUP's PC COPY
The cause: a literal carriage return FIXES R1 wrote into a comment of fetch.ps1 (Nov 15) → a parse error → exit 1 before the first log line (Last
Run Result 0x1 every night). Fixed + THE WRAPPER (run.ps1) + `tests/backup-scripts.test.mjs`; the task re-registered through install.ps1 (the token
kept); the task itself run: START → OK 2026-12-08 - 32 parts, 964 532 bytes, every checksum OK → END exit 0 (Last Run Result 0; sha256sum -c 32 / 32).

## THE NUMBERS
**THE SCHOOL-CHROMEBOOK PROFILE** (`tests/integration/school-book.mjs`, the beelink; a ChromeOS UA, &weakdev, Dec 8 1:59 pm = Christmas on; BEFORE = the
commit before this pass on :5174, AFTER = this pass on :5173, each pair run side by side; THE LOAD = the reveal + 25 s · A RESIZE = the other size
(1517 × 852 ↔ 1366 × 768), 15 s · A TAP TO PLAY = the shelf, 8 s · IDLE = 5 min):

| profile | | the reveal | the longest hidden frame (boot screen) | THE LOAD longest | A RESIZE longest | TAP longest | IDLE 5 min longest | STALL rows | any gap ≥ 1.5 s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A 1517 × 852 @ 0.9 · 2 cores · 6× | before | late 7.6 s, **bakes 0** | 2 603 ms | 310 ms | **4 844 ms** | 452 ms | 672 ms | 1 | **yes** |
| | after | ready 10.7 s, bakes 1/1 | 1 172 ms | 261 ms | 932 ms | 393 ms | 642 ms | 0 | no |
| B 1366 × 768 @ 1 · 4 cores · 4× | before | late 6.6 s, **bakes 0** | 1 506 ms | 175 ms | **2 158 ms** | 198 ms | 631 ms | 1 | **yes** |
| | after | ready 6.3 s, bakes 1/1 | 743 ms | 165 ms | 416 ms | 255 ms | 654 ms | 0 | no |
| C 1366 × 768 @ 1 · 2 cores · 6× | before | late 8.2 s, **bakes 0** | 2 627 ms | 346 ms | **4 482 ms** | 415 ms | 653 ms | 1 | **yes** |
| | after | ready 11.1 s, bakes 1/1 | 1 411 ms | 224 ms | 637 ms | 436 ms | 677 ms | 0 | no |
| D 1517 × 852 @ 0.9 · 4 cores · 4× | before | ready 6.3 s | 1 357 ms | 151 ms | **2 145 ms** | 171 ms | 669 ms | 1 | **yes** |
| | after | ready 5.1 s, bakes 1/1 | 659 ms | 156 ms | 428 ms | 242 ms | 667 ms | 0 | no |
| weakstart's 1600 × 1200 @ 1 · 1 core · 4× | before | ready 6.6 s | 1 491 ms | 114 ms | **2 348 ms** | — | — | 1 | yes |
| | after | ready 5.2 s, bakes 1/1 | 730 ms | 120 ms | 608 ms | — | — | 0 | no |

(The reveal times are page-clock seconds of the scene; at 6× on 2 cores the AFTER reveal comes ~1–3 s later than the BEFORE's unbaked one — the
trade the owner asked for: the boot screen holds instead of a live-drawn city. Every frame after it is the baked city's. The frames are long
everywhere at 6× (p95 ~80–170 ms — the Beelink's 6× is a slow machine): no gap reaches 1.5 s.)
**The re-fit at 6× (A), named by `--prof`:** one task of 4 236 ms (the layout 1 742 — neon's outlines 1 194, the crew's day; the people's re-plan
1 541 — route() 1 588, clear() 1 290) → the route memo 3 231 → A RE-FIT IN STEPS: the longest 755 – 932 ms (prime 1 = the layout + the crew's day,
prime 2 = neonGeo ~0.9 s, the build, the crowd a block a task).

## THE FINAL RUNS (the beelink)
Unit 3 446 / 3 446 · the harbor groups this pass touches (handoff 4/4 on its own re-run, schoolbook, nostall, xmasback, xmasprom, core, load,
weakstart, cameras, bootfloor, desktop, trivision, trionce, dock, people, promenade, workers, streetparty, crew, perf): 256 / 258 in the run, the two
reds = the old handoff test design, fixed + re-run 4 / 4 · City 2.0's speed gate `title-perf.mjs --ab` (night + day, t2 / t1 / t0): every verdict
"same", none slower · pixdiff (a strong phone, the crowd off): xmas-night-np, xmas-noon-np, night-np 0 px beyond the noise · the smoke test 36 / 36 ·
city-away.mjs (AWAY, LIGHT): 73.9 → 23.6 MB hidden, back in 465 ms, 0 bare frames · the backup: tests/backup-scripts 3 / 3, the /api backup test 2 / 2,
the TASK itself run green. THE BOOT BUDGET: 306 modules / 6 438 KB (of 310 / 6 500). The full harbor suite runs in the cloud on the tagged push.

## OPEN FOR BEN
Nothing needs a decision. Calls made (overrule any): (1) THE HARD CEILING = 20 s on screen (a truly stuck bake still reveals — named in the load log)
(2) ONE THING AT A TIME only on the lowest tier / a weak device — every other phone loads the late pieces at once, as before (pixdiff: unchanged)
(3) the stall's spot stays the newsboy's morning stand (it was shared by time; nothing new moved in) (4) THE PARADE's cider-mug balloon, the
street sweeper's can cart and the roof's bar trolley stay (other pieces) (5) the controller mark: the room's PICK A GAME shows none today — nothing
added there (6) CLAUDE.md is at 40 916 of its 40 960 bytes — the next pass that adds a rule must move a line out first (the next housekeeping pass).
