# THE TWO GIFTS PASS (Dec 10 2026 — a city pass)

Two new 1-of-1 gift cards with hero effects + THE SMOKE GLOW centred + billowy + two /admin rows + the inbox entries addressed to this pass.
The owner's decisions: the pass prompt (Dec 10) + Downloads\NEON\ADDONS.md. Recordings + screenshots: `Downloads\NEON\two-gifts\`.

## GROUP 0 — NO RED IS EVER CARRIED
The cloud's last runs (cfbaa40d — harbor · tests · deploy-watch) were all green; the local unit suite green at the start (3,534). No red carried in.

## GROUPS 1 + 2 — PAID POOPER (for DIMETIME) + ZARK LOPEZ (for ZACH) — commit 83f9a5cf
- **The art:** the owner's approved Grok pictures (PAID POOPER: stall-graffiti-full-v4-pink + strip v5 · ZARK LOPEZ: full v2 + strip v2), copied to
  `Downloads\NEON\art-src\two-gifts\` (RAW ART OFF GIT) → `scripts/build-two-gifts-art.py` → `assets/vault/gift/`: the pictures, PAID POOPER's
  BLACKLIGHT plates (the pink paint + the cyan glow + the tally marks as hot neon light, LIGHT WITH ALPHA), ZARK's cut-out along his own cyan outline
  (a flood fill from the background, the outline's three open ends closed by straight walls) + the outline as light.
- **Six new gift-engine layers** (`js/fx/gift.js`; the paths PURE in `js/fx/gift-paths.js`):
  `stall` THE STALL LIGHT — a cool overhead light humming with quick dips; every 9 s it stutters (off · on · off · a flicker) and CUTS OUT ~1.1 s —
  the picture goes dark and the blacklight plate comes up (the paint + the tally marks glow), then it buzzes back on with a blink · `bubbles` THE
  GREEN GAS BUBBLES — lit from inside (a glowing heart low in the ball, a bright rim, the cyan catching the side that faces him, a white window),
  three depths (5 near · 9 mid · 16 far), a cluster of 8 rising together every 4.6 s, each POPPING into a ring + a green-white flash + droplets
  thrown away from him · `paint` THE PINK DRIPS — a drop swells at a letter's foot, stretches, lets go + runs (fast, then slowing), dries away;
  one at a time from 16 letter feet + the splotch (the art's own pink) · `burst` THE SUNBURST — 18 light rays turning slowly round the burst's heart
  BEHIND him (he is laid back over them), a bright ray sweeping the fan every 6.5 s, the brightness breathing on a 4.2 s period · `print` THE
  HALFTONE SHIMMER — a wave of light print dots travelling across the picture · `glints` THE MEDALS — the cap badge, the shoulder star, the collar
  + the four medals glinting one after another (never at once). ZARK's outline plate breathes on the rays' own period + phase.
- **THE FACE RULE** ("have his face visible"): every bubble rises up a LANE (the wall left of him round DIME / WAS / HERE, his near shoulder, his
  far shoulder, the right edge); a lane holds the WHOLE bubble — its body, its wobble, its pop's ring (1.65 r) to his side; the droplets fly away
  from him. `tests/two-gifts.test.mjs` walks 10 minutes of every bubble, pop ring + droplet (full + slim) against the face's no-go shapes (the hair
  → the beard, + the hand) — nothing touches.
- **The plate keeps off the graffiti** (the owner's mock): the full card's hero takes DIME / WAS / HERE too (`heroFull`), and a gift strip may name a
  `room` (`js/vault/hero.js#ROOM`) — the slim plate stops before DIME; a long name shrinks (THE SLIM-CARD LONG-NAME STANDARD: a 12-letter name
  wraps on the full card, ends "…" on the slim — as every hero-capped strip).
- **Gift rules:** 1 OF 1 + the rainbow gem, no founding-member foil, given only in /admin → GIFTS (GIFTABLE 20 + the owner's own); their names are
  the server's (NAMES ONLY TO OWNERS — the site's code calls them "the stall-graffiti card" / "the saluting-officer card").
- **Stills** (NO BLACK TILES · THE INVISIBLE SWAP): PAID POOPER `lf`; ZARK `wf` — per width (his cut-out is in the still and lays out by the width;
  a 360-pt bake stretched to 330 put him 9.4 off the picture — BUZZED's way). card-swap: slim 0.8 / 4.8 · full 0.17 / 1.91 (limit 6); strip-match
  still + moving at 330 / 402 / 430: ≤ 1 (limit 9).
- **In the lab:** NEW (n 243–246, v1 — a new item never shows CHANGED: the established call, THE LEGENDS PASS).
- **Recordings:** `two-gifts-paidpooper.mp4` (11 s, full + slim, a blackout at ~7 s) · `two-gifts-zark.mp4` — `tests/integration/card-cast.mjs
  --dsf 2` (new: the screencast at the device's pixels).

## GROUP 3 — THE SMOKE GLOW: CENTRED + BILLOWY (the inbox, Dec 10 6:13 pm)
- **The cause** of "only off the right end": the smoke was placed by a letter-count ESTIMATE of the name's width (`--w = letters × 0.68 em`) and
  every strand leaned right on a breeze.
- **The fix:** `js/vault/glows.js#measure` reads the name's TEXT box (a Range over its text) once it is laid out and again only when its box
  changes (a ResizeObserver — never a frame loop): `--tx` / `--wr` in em. Four round PUFFS (a soft cluster of blobs — no rim, never a bubble)
  spawn evenly across it, swelling + expanding as they rise and fade, odd ones drifting left, even right, their turns out of order (never a sweep
  to one side), over a soft BASE along the letters' top edge; still BEHIND the letters, the name crisp. Still frame: one puff over the middle.
- **The budget:** the vault bench, a full lobby of 8 wearing it, 4× CPU, A/B interleaved on the same machine: old 49.5 / 52.2 fps · new 48.6 /
  50.2 (the owner's own Chrome was busy on the shared GPU — both under 60 today). The first billowy cut (7 puffs, colours mixed from the name's
  currentColor) cost 13 fps; a fixed cream-grey (the names are always cream) and 4 puffs + a still base brought it level.
- LAB_V 2 + its CHANGED line. Shots: BEN + MAXIMILIANOS at 390 / 402 / 430 on INFERNO + BRUSHED GOLD; clips `smoke-glow-BEN.mp4` ·
  `smoke-glow-MAXIMILIANOS.mp4`.

## GROUP 4 — TWO /admin ROWS (the inbox, Dec 10 6:11 pm)
- **(1) ONE DEPLOY AT A TIME's breach** ("'./engine.js' does not provide an export named 'jumpNear'", ChromeOS, Dec 10 7:12 am) — REPRODUCED in
  `wk-onebuild.mjs` (step 7, on the old worker: the adopted page relabelled to the live build). Two gaps, both closed (docs/harbor.md "ONE DEPLOY AT
  A TIME" — THE TWO GIFTS PASS paragraph): THE WHOLE CARTRIDGE PRELOADED (SIDEWAYS' match screen `screen.js` → `stage.js` → `bot.js` was never in its
  preload graph — the builder only knew `view.js`) + THE ADOPTED PAGE (the worker asks a page it never saw boot for its boot build). The coverage is
  `wk-onebuild.mjs` (no harbor group covers the worker — it needs the line proxy's synthetic builds) + `tests/one-build.test.mjs`.
  Reds found on the way + fixed: `wk-onebuild.mjs` steps 4 + 6 red on Chromium (THE FIRST-VISIT BUNDLE holds the boot modules the rig's synthetic
  builds never rewrite → `&nobundle`, the iPhone's module path) and its /admin check (the emulator's 8-an-hour report bucket, used up by earlier
  runs → cleared first; only a NEW row counts). 23/23 on WebKit + Chromium.
- **(2) THE ROOM CLOSE CLEANUP** ("RULES REFUSED remove fleets/* · spy/* · rrsec/* · glsonar/* · rrp/* · hsbet/*", iPhone, Dec 9 9:17 pm): CITY F's
  KEPT room (a queued report's proof — the phone leaves it to the others) is closed later by `sweepKeptRooms`, after another phone had become its
  host: the delete + every side node refused. `room.js#closeRoomOnce` now clears side nodes only when the rules allow it (the room gone, or this
  phone its host by a FRESH read — `core/room-logic.js#mayClearSide`), else a quiet `not-host` count; each removal said EXPECTED first (a refusal
  in the instant the host moves = quiet). The FROZEN games' nodes (DOUBLE AGENT `spy` · GRIDLOCK `fleets` + `glsonar` · HIGH STAKES `hsbet` ·
  RUMRUNNER `rrp` + `rrsec`) are never cleared by a phone (`phoneSideNodes`) — the server's sweep still takes every node.
- **A named budget raise:** `tests/integration/game-budget.json` sideways 31 / 620 → 58 / 970 KB — not new code: its line had counted only half the
  cartridge (screen.js + its graph were never in it); the whole cartridge measures 50 modules / 841 KB (+ ~15 %). The first cut of the builder
  followed EVERY dynamic import in index.js — it pulled JAYWALK's per-area props + the share cards into the start (three red tests: their
  budgets + THE GAMEPLAY LOCK's "never the start bundle"); narrowed to the view's loader only.

## INBOX — ☰ STATS BREAKS (Dec 10 7:45 pm — "Couldn't read the numbers (undefined is not an object (evaluating 'L.rows.slice'))")
- **The cause:** the STATS snapshot is STORED (`progress/statsSnap`), and the Realtime Database drops an EMPTY array: a daily nobody had played
  (GLOW WORDS, live since Dec 10) came back `{ n: 0 }` with no `rows` → `whoBlock`'s `L.rows.slice` threw → the whole sheet's one catch.
- **Both ends:** `js/core/stats-shape.js#sheetShape` (PURE) puts every list the sheet reads back — the dailies' WHO lists, the faces, the days, the
  games' maps, the players' lists, the heat map — applied by the SERVER to its stored copy before it leaves (`api/admin.js#statsSheet`) and by the
  phone; **one bad block never kills the sheet** — every block (the sheet's seven + /admin's five) renders inside `stats-view.js#part`: a block that
  throws shows "Couldn't read this part (…) — the rest is fine." `tests/stats-shape.test.mjs` renders the real sheet (a small DOM) from a stored
  copy with a daily nobody played TODAY + THIS WEEK.

## INBOX — A SLIM CARD SQUISHED, THEN SNAPS (Dec 10 7:56 pm — DIMETIME's card on SIDEWAYS' end board)
- **The cause (the system):** every strip still was baked 64 pt tall and STRETCHED `100% 100%` to its strip — at the end board's 46 → 72 pt
  (HOLD'EM's 50, CUSTOMIZE's mini 60) squashed, then the live frame (laid out again at that height) snapped it back. Measured with the new
  `card-swap.mjs --height`: at 46 pt 47 of 82 strips over the swap limit, at 72 pt 39.
- **The fix — ONE system for every strip:** (1) **the renderer draws every slim strip as its 64-PT LAYOUT, SCALED UNIFORMLY**
  (`fx/renderer.js#slotScale` — the logical box w × 64 / h, swapped in place, nothing allocated): an ART card comes out the very same (every *Map is
  aspect-true), a code-drawn one = the same card, smaller — never laid out again; (2) **every strip still is baked per LOGICAL WIDTH** (kind `w`
  for all — the 21 art cards + 9 code cards that had ONE 360-pt bake moved over; + the narrow widths 200 → 270 the end board's ~250-pt strips
  need) and **picked by the strip's ASPECT** (a size container's `aspect-ratio` query): the bake of that logical width IS the first live frame,
  fitted to the box it is off by at most half a step across (≤ 6 %, `tests/strip-heights.test.mjs`), never squashed. (3) THE WASTELANDER's swap red
  at 64 (45.7, there before this pass): its still moment fell mid-way through typing a line (the first live frame typed one more "0") → the gift
  engine takes a card's own `stillT` (7 s — in the typing's hold); its terminal waits for its mono font like a picture (kit.js#art).
- **Measured after** (card-swap, mean ≤ 6 · block ≤ 30): 64 pt × 402 — 0 of 82 (+ full cards 0 of 82) · 72 × 402 — 3 · the end board's narrow
  strip: 46 × 280 — 16 · 72 × 280 — 7. The rest are small (means 1.6 – 8, worst blocks 31 – 45; FLAME 30 89 at 72 × 280): effects whose pieces depend
  on the EXACT width (embers, the smoke's tiling) between two bakes — finer narrow steps would close them (bytes: an owner call — OPEN FOR BEN).
  THE STRIP MATCH (330 / 402 / 430, still + moving): green (a one-off SG-F22 100 in the first full 330 moving run — alone 4.2, a second full run
  green: OPEN FOR BEN's first line).
- **Bytes:** the stills 15 → 21 MB in git (+509 bakes, the 30 single bakes gone); a phone fetches only the bakes its own strips pick.

## INBOX — DROP "· FRIEND" FROM THE SLIM CARDS (Dec 10 8:03 pm)
- Gone from EVERY slim card (`vault/strip.js#stripEl` — `friend` still accepted, unused): the line reads `LV n` (+ a past champion's crown ·
  CHAMPION · LV n · HOST unchanged); `vl-has-friend` + `.vl-friend` (the gold foil) removed — the stepped plate hugs the shorter line. The FRIENDS
  ONLY filters, the player page's friend status + ADD FRIEND untouched. No still bakes the plate (stills are the effect's layer) — nothing re-baked.

## INBOX — NO QUARTER + THE REAPER GET THEIR OWN ACHIEVEMENT ICONS (Dec 10 8:08 pm)
- Two MEDAL-ONLY neon shapes (`vault/emblem-art.js#MEDAL_ICONS` — never in config.js AVATARS, so never in the sign-up picker): NO QUARTER = a
  cracked SKULL (the dome + three teeth, two round sockets, the nose, a crack from the crown) in the card's toxic green; THE REAPER = a HOODED
  FIGURE (the hood's peak, the dark face) under the SCYTHE (a long shaft, the blade sweeping over the hood) in cold moonlight. First cut inside a
  frame of their own: the skull tiny, the reaper read as a ghost → no frame (the medal's legendary ring frames them), the icon fills the medal
  (simplified, never shrunk). Wired in the ONE medal builder (`progress/trophies.js#medal` — the trophy case + the player page). Shots at 390 /
  430 (3×): `Downloads\NEON\two-gifts\medals3\`. `tests/integration/board2-preview.html?shot=player&meds=legends` draws them with the real builder.

## THE THIRD REFINE PASS (the two cards, --sizes pass + 1440 × 900)
- ZARK LOPEZ's full card: a long name's plate ran over his saluting hand → his full-card hero takes the hand (heroFull from x 600): ZACH sits clear,
  a 12-letter name wraps (shots `Downloads\NEON\two-gifts\r7-zark-names.png`).
- PAID POOPER on a DESKTOP slim card (490 pt wide): the strip's own band crops the top of "DIME" — the picture's crop on a wide strip (THE DESKTOP
  CAMERA's), whole on every phone width; left as it is.
- Recordings (final code): `two-gifts-paidpooper.mp4` · `two-gifts-zark.mp4` (11 s each, full card above the slim card, a blackout at ~7 s);
  `smoke-glow-BEN.mp4` · `smoke-glow-MAXIMILIANOS.mp4`.

## CALLS I MADE (overrule any)
1. The two new cards show NEW in /lab (v1 — a new item never shows CHANGED: THE LEGENDS PASS's established call); no LAB_V entry for them. THE
   SMOKE GLOW got LAB_V 2 + its CHANGED line.
2. THE SMOKE GLOW's tint is a FIXED cream-grey (the names are always cream): a color-mix of the name's currentColor in every puff cost the full-lobby
   bench ~3 fps (A/B on the same machine).
3. PAID POOPER's slim plate stops before DIME / WAS / HERE (`room`) and its full card's hero takes the graffiti — a long name shrinks (as the
   owner's mock); ZARK's full-card hero takes the saluting hand.
4. ONE DEPLOY AT A TIME: the preload graph follows a cartridge's lazyView loader only (its match screen) — its other lazy pieces stay lazy
   (JAYWALK's per-area props, the share cards: their budgets); SIDEWAYS' budget line raised 31 / 620 → 58 / 970 KB (its real cartridge, named).
5. The room-close cleanup: a phone never clears the FROZEN games' side nodes (the server's sweep still does).
6. A SLIM CARD AT ANY HEIGHT: the renderer's uniform scale changes how a CODE-DRAWN strip looks at a non-64 height (the end board, HOLD'EM's 50,
   CUSTOMIZE's mini) — the same card, smaller (it was laid out again at that height); the stills grew 15 → 21 MB in git (a phone fetches only the
   bakes its strips pick).
7. The medal shapes are frameless (the medal's ring frames them) — the first cut inside their own frame did not read at 390.

## THE LOCAL TESTS (THE BUILD MACHINE — the Beelink, my own emulators + serve.mjs --emu)
- Unit `node --test tests/*.test.mjs` — green (3,544 + the pass's own) · `/api` `server.test.mjs` 92/92 (its giftable count 18 → 20: the two
  new gifts) · rules: not touched (no rules change — RE-PUBLISH: NO) · smoke 36/36 · SIDEWAYS `e2e-sideways` 34/34 + `e2e-sideways-match` 127/127
  (its preload graph changed) · `wk-onebuild.mjs` 23/23 WebKit + Chromium · harbor `ONLY=vault,platefit,cardfit,stripfit,afterparty,leaveroom,
  roomfix,cartridge,gamestart,room,progress`: the first run's six reds were mine — THE LAB 2.0's NEED YOU count (THE SMOKE GLOW's version bump adds
  one row: 50 → 51 / 49 → 50, the count every bump changes) + PAID POOPER's ROOM cap cutting the plate below its own "LV 100 · HOST" line (platefit +
  stripfit at 390 / 402 — the room now never narrows the plate below its level line) → 74/74 on the re-run; card-swap + THE STRIP MATCH above.

## OPEN FOR BEN
1. **A red seen once, cause not pinned** (NO RED IS EVER CARRIED — the first line): THE STRIP MATCH, the full 82-strip MOVING run at 330, SG-F22 read
   100 (limit 9) once — alone 4.2 (old code + new, twice each), a second full run 0 over. Found so far: only under the full run's load; the F-22's
   model arrives late (its effect waits for it — fx/renderer.js ART_WAIT 4 s) — the likeliest cause, not proven. Not in any cloud job.
2. **A slim card at another height — the rest:** no squish anywhere now, but at the end board's narrow strip a few code-drawn effects still
   differ a little from their still (46 × 280: 16 strips · 72 × 280: 7 — means 1.6 – 8, worst blocks 31 – 45, FLAME 30 89): pieces laid out by the
   EXACT width, between two bakes. Finer narrow bakes would close them — ~+2 MB of stills in git (a phone fetches only its own): yes / no?
3. **YOUR CHECKS on the iPhone:** /lab → GIFTS (the two cards, full + slim, a blackout every 9 s) · /admin → GIFTS (give PAID POOPER to DIMETIME,
   ZARK LOPEZ to ZACH) · CUSTOMIZE → GLOW (the smoke over BEN, centred) · a room: the end board's slim cards (no squish), no "· FRIEND", your
   trophy case (NO QUARTER's skull, THE REAPER) · ☰ STATS opens.
4. RE-PUBLISH: NO (no rule changed).

## THE CLOSE
ONE cloud run, ALL GREEN on the first push (6e134670 — harbor 14 m 26 s · tests 9 m 48 s · deploy-watch); Vercel deployed it to production
(6e134670). Every red this pass saw is named above with its fix (WASTELANDER's swap at 64, wk-onebuild's steps 3 / 4 / 6, the jumpNear breach, the
STATS sheet, the six /admin refusals, my own platefit / stripfit / LAB 2.0 counts / budget / names-in-code / CRLF slips) — one not pinned: OPEN FOR
BEN 1. My emulators + serve.mjs stopped at the end.
