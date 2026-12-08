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
(filled at the close)

## OPEN FOR BEN
(filled at the close)
