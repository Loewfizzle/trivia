# THE CHAMPION LOOK PASS (Nov 29 2026 · the Beelink · Opus 5.5)

The owner's spec: the inbox, "Nov 26 10:00 am — THE WEEKLY CHAMPION MARK". As built: `docs/vault.md` "THE CHAMPION LOOK". **RE-PUBLISH: NO** (no rules change; THIS WEEK's own file is still the owner's).
Shots: `Downloads\NEON\champion\` (the room, the player page, an end block, THE BOARD, SCORES, his own card; 375 × 667 · 390 · 402 · 430 · 1440, night + day). THE CARD LAB: 226 marks, no open FIX.

## GROUP 1 — THE CHAMPION LOOK
Where it shows: the room's GUESTS · THE PLAYER PAGE · every results list + GLOBAL TOP 3 / FRIENDS TOP 3 · THE BOARD (+ the title's top-3 preview, /board) · SCORES (TODAY, THIS WEEK with the banner, ALL TIME) ·
the friends lists · your own card + CUSTOMIZE's pinned strip · the membership card (a champion who wears the Gilded one). Skipped: CUSTOMIZE's tiles (cards not worn), THE LAB, /admin, the share pictures.

**The calls I made (yours to overrule)**
1. **No database read at boot.** The spec's one read of `progress/champion/pub` would open a socket on every title visit; `e2e-conn` holds the title to none (the free plan's 100 connections). The same record
   rides on `today` (the dock's call) + THE BOARD's answers instead — cached for the session, no poll, and it works before THIS WEEK's rules are re-published.
2. **A server-side mark** (`profiles/{pid}/ch`) for the faces with no board id — the room, the player page from a room, your own card: data those screens already read.
3. **Where the band can't hold a 26-pt seal** it hangs on the card's top-right corner (the end screens' 232-pt strips; cards whose face starts far left, on small phones).
4. The slim level line is a touch smaller + tighter on the champion's strip; HOST / FRIEND stay after the level. THE SWITCHBOARD's full-card seal is 62 pt (ON AIR whole). A small ruby on the crown's front.

**Refines**: (1) the seal's dark ring (a grey halo by day) out, the corner fallback, a smaller name floor, the full seal's size; (2) THE SWITCHBOARD, the host's ✕ in GUESTS, no filter under the glint (the day
strike = a flat wash), the membership card.

## GROUP 2 — e2e-taps
**The cause:** a row of the ☰ menu pressed while the menu still slides is under another finger-point by the lift, so the browser sends it no click (Chromium: 10–14 of 40; a real iPhone drops it the same way) and
only the rescue, 350 ms late, saved it — once the click even went to SOUND EFFECTS for a press on SETTINGS. **The fix:** ☰'s rows act on their own press + lift (`data-press`). The old check also called a tap that
pressed the NEIGHBOUR lost (both rows are `.sh-row`); it now judges the row really pressed: exactly one click on it, in time, 0 left to the rescue. Old code: Chromium 26–30 / 40, WebKit (iOS's dropped click) 0 / 40.
New: 40 / 40 both.

## GROUP 3 — the inbox
Nothing else is open for the city: every "TO THE NEXT CITY PASS" / "TO THE NEXT PASS (any)" entry is named done in a ✓ block (SHARE + HOME icons, THE SOLO XP LINE, FREEFALL's sign, the end-board's four, the late
proof chunk, the three cloud reds, the duplicate tab, ONE ICON PER GAME, RAW ART, TWO SONGS).

## THE FINAL RUN
FINALRUN

## OPEN FOR BEN
1. **Your iPhone**: not proven there — the breathing + the glint's smoothness, and the 34-pt seal's read at arm's length. The first real crown is Monday Nov 30, 4 am (it needs your BACKFILL tap before then for
   last week's champion).
2. THE BOOT BUDGET has 0.7 KB left (6,499.3 of 6,500 KB; nothing raised) — the next boot-module change needs room made first.
