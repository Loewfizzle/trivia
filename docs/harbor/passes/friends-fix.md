# THE FRIENDS FIX (Nov 29 2026 · the Beelink · Opus 5.5)

A small city fix pass. **RE-PUBLISH: nothing** (no rules change). THE CARD LAB: 226 marks exported, no open FIX marks. Shots: `Downloads\NEON\friends-fix\`.

## GROUP 1 — FREEFALL's YOUR FRIENDS "MISSES A FRIEND" (the owner's iPhone, Nov 29)
**The cause — reproduced on the real cartridge with a real finger: the fourth friend was there, and could not be reached.** FREEFALL's podium sits inside the stage's root, whose "no page scroll under a
finger" handler (`js/games/freefall/stage.js#wire` — a non-passive `touchmove` on the whole page) cancelled EVERY touchmove but a button's. YOUR FRIENDS shows three rows in a window; the rows under it
could not be scrolled to on FREEFALL alone (JAYWALK + HIGH RISE listen on the play area, beside the podium; PRISM DROP's input is beside it too). Red: four rows, a finger moves the list 0 px. Green: it scrolls.
**The fix:** the stage lets go inside its own podium (`.ff-final`); and the shared block keeps its window's touchmoves to itself (`ui/end-board.js`), so no later cartridge can do it again.
**The data was never short.** Every writer of a FREEFALL best was traced — the solo run, the match, THE RELEASE (+ the 3rd-counted-play listing), the daily (writes no best, by design), the back-fills: all write
`pstats b/freefall-solo/a` and the board's row from it, as JAYWALK's do (new checks: `server.test.mjs`). The one way to a row without a best is the owner's own /admin → REMOVE ALL TIME (the week's row stays).
So **no repair was built**: there is nothing for it to fix that a game can write.
**THE OWNER's CHECK:** `/admin → Friends → WHY ISN'T A FRIEND ON MY TABLE` (`api/admin.js tableCheck` → `api/_lib/friends.js#tableCheck`, the reason = `api/_lib/table-why.js`, PURE): pick a board → one row per friend
by PUBLIC name + a short board id (never a pid): ON YOUR TABLE, or NO BEST STORED · THE BOARD HAS A ROW, THE BEST IS MISSING · ANOTHER ACCOUNT with that name · HIDDEN · HELD · ONE SIDE ONLY · not accepted · past
the table's 12 · a gone profile. ADMIN_PIDS only, reads only (`tests/table-why.test.mjs` + `server.test.mjs`).

## GROUP 2 — THE DEAD BAND IN THE HOME-SCREEN APP
In a full-height standalone window (393 × 852, 402 × 874, 430 × 932; real safe areas 59–62 / 34) the real cartridge's last line already sits 24 pt off the edge. The owner's numbers (~55 pt over the home bar; 10 %
before) fit a page iOS laid out SHORT of the screen — the known home-screen-app fault: the page runs under the status bar but ends a status bar early. Emulated so: **86 → 24 pt** (402 × 874; cards 46 → 60).
**The fix (`end-board.js#shortBy` PURE + `fillScreen`, css `.eb-full`):** the podium's own screen grows to the SCREEN's bottom — only on an upright iPhone in the home-screen app whose both safe areas are > 0
(proof that the window is the whole screen) and whose page really stops 8–110 pt short; measured at the mount + at a resize, never in a frame. Anything else: untouched. NOT proven on a real iPhone.

## GROUP 3 — THE CHAMPION MARK ON THE BOARD
**A bug, only for YOUR OWN row:** THE BOARD draws your row from this phone's profile (`board/view.js#myPub`) and that copy dropped the board id and the server's mark — everyone else's rows, SCORES, the end board,
the room, the friends lists, THE PLAYER PAGE were right. Fixed there (the shared card code decides, as everywhere); STATS → THE DAILIES → WHO carries the mark too. Left out on purpose: CUSTOMIZE's tiles, THE LAB, /admin's
lists, the share pictures (the champion pass's calls). **Why the crown shows on Nov 29 — correct:** the weeks before Nov 30 (`WEEK_FROM`) are crowned only by the owner's BACKFILL tap; it crowned LAST week
(Nov 16–22), and that crown lasts to Monday Nov 30, 4 am, when Nov 23–29's winner takes it.

## GROUP 4 — GLOBAL TOP 10 (docs/cartridge.md "THE END-SCREEN BOARD")
The unticked list = the first TEN of the board read the block already keeps; both lists in the same window, three rows tall (momentum, the fades, medals 1–3, plain 4–10); YOU in the ten → your row in view with
its glow; outside → the YOU line under it; ≤ 3 rows → no scroll; room-only boards keep their line. **THE TAP WATCH, made true for a real pan:** the browser cancels the pointer when it takes a pan over, so the old
"finger up" came while the finger was down — the touch's own end says it now, and a re-read also waits out the momentum. Found by it: at 375 × 667 the window lost 3 pt of its third row (the header was taller than
its slot) and FREEFALL's was 0.3 of a row too tall — exactly three now, every game; a 12-letter BARTHOLOMEWS was cut at 375 (before this pass too) — whole.

## THE FINAL RUN
Local, this pass's own fresh emulators + servers, one suite at a time: unit 2,993 · smoke 27 · e2e-endboard 203 (44 before: + GLOBAL TOP 10, the fit at five sizes, the short page) · FREEFALL 64 (+3) · JAYWALK 123 · HIGH RISE 121 ·
PRISM DROP 68 · OVERCLOCK (oc-new) 75 · champion 17 (+2) · harbor core + dock + panel + youpage + playercard + stripfit 78 / 78 · `/api`: server 81, friends 11, progression 10, daily-week 7, daily-module 24.
The full harbor suite: the cloud, on the tagged push. Every server this pass started was stopped (:5190 left running). Not run: a real iPhone.

## OPEN FOR BEN
1. **Your iPhone, FREEFALL's solo end screen:** (a) ☐ FRIENDS ONLY ticked → drag the list: RYLEN is under your third row (not there → /admin → Friends → FREEFALL names the reason); (b) the band under the XP line — the cause is
   deduced, not proven on a phone: still there → a screenshot.
