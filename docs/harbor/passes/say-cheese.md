# THE SAY CHEESE PASS (a city pass — Dec 14–15 2026)

Last pass's unconfirmed reds, two live reds from the inbox (2026-12-14 11:40 am + 1:06 pm — Groups 1 + 2) and a new 1-of-1 gift card. Every run
on this pass's OWN emulators + its own `serve.mjs --emu` (DAILY_TEST=1) — NEVER THE LIVE SITE (the owner's :5190 preview untouched).
**RE-PUBLISH: NO** — `database.rules.json` did not change.

## START
- `gh run list`: no red (the last real harbor run, 49246359247 on 6253b62b, green in all 15 jobs; the BOUNCER passes' runs green / skipped).
- THE LAB FEEDS EVERY PASS: `scripts/lab-export.mjs https://www.neonspeakeasy.com` → 240 marks, no FIX open (nothing to build).
- THE ADD-ON INBOX: the two entries addressed to THE NEXT CITY PASS = Groups 1 + 2; nothing new arrived during the pass (read at the start,
  after each group's commit and before the final tests).
- Group 3 was built by a forked agent in parallel (different files: the vault art, `js/fx/`, the catalog, the stills) while Groups 1 + 2 ran.

## GROUP 0 — LAST PASS's UNCONFIRMED REDS
THE BOOT HANG PASS fixed two cloud harbor reds in the tests in 3a720506 (music's dropped-frames check vs THE TIMER FRAMES; freeze timing out
after hiddenboot → hiddenboot in its own browser), pushed untagged. **They were already confirmed:** 3a720506 is an ancestor of 6253b62b (THE
BOUNCER B1's red-fix push, tagged), whose harbor run 49246359247 was green in all 15 jobs — `audio` (music) and `street` (hiddenboot +
freeze) among them. This pass's tagged push runs them again (THE CLOSE below).

## GROUP 1 — RULES REFUSED ×2 ON A FREEFALL ROOM's END (inbox 11:40 am) — commit c248befd
**The row:** Dec 14 9:37 AM, ChromeOS Chrome, build 6253b62, `game:freefall/final`: "RULES REFUSED update rooms/*/meta {hostBeat}" +
"RULES REFUSED update rooms/*/presence/* {online, lastSeen, v, c/*}" at the same moment, + the quiet "writes from a phone that lost the host".
**Reproduced** (`tests/integration/e2e-room-gone.mjs` — a FREEFALL room of two driven onto red to its podium, then each suspect):
- **S1 THE SWEEP, BOTH PHONES AWAKE** — the server's idle sweep's own patch (`core/room-logic.js#roomSweepPatch`) applied over REST under the end
  screen. RED before: both phones stayed "in" the room, the host rang `update rooms/*/meta {hostBeat}`.
- **S2 THE LID CLOSED** (the Chromebook) — the host's line down + its page frozen, the sweep, the wake. RED before **with the row's two exact
  shapes** (`update rooms/*/presence/* {online, lastSeen, v, c/*}` + `update rooms/*/meta {hostBeat}`, + a chat line).
- **S3 ONE ACCOUNT, ONE ROOM** (another device takes `seats/{pid}`) — already clean: the old phone walks out, the guest becomes the host, no row.
- **S4 A HOST HANDOVER AT THE FINAL STEP** (the host's line down > 10 s, the guest claims) — already clean: the old host's refused beat is quiet,
  it stays as a guest.
- **The grant / the host ticket ending** — not a cause: a seat reads its room by its `players` node.

**The real cause:** the room really CLOSED under the phone — the hourly idle sweep took a room whose end screen had stopped stamping `activeAt`
(THE FIX PASS D8: END_IDLE_MS) while its host slept on the podium (the Chromebook's lid). Since THE LOCKDOWN a room is read only by its seats,
so a deleted room's listeners are **CANCELLED with permission denied — never a null snapshot** — and `room.js` only logged the cancel: the phone
never saw ROOM CLOSED; its host loop kept beating into the gone room, its wake re-wrote its presence. An EXPECTED end of a seat, not an honest
player losing a live room.
**The fix (`js/room.js#seatLost`):** a room listener refused, or this phone's own presence write refused → the room is marked left at once
(`leftRoom` — firebase.js's 2.5-s settle then judges any refusal of that moment quiet), then ONE fresh read of its own player node decides:
refused or gone → `exitRoom` (every listener, presence + the host loop's room torn down; ROOM CLOSED; the city) + the quiet kind **`seat-lost`**
(THE ONE LIST `core/quiet-kinds.js`; /admin's counted line "rooms closed under a phone", once a room — FREEFALL's run hold defers an exit once,
it counted twice before that guard); still seated → the room is listened to again (at most once a minute — never a loop); an unknown answer
never throws anyone out. **After: S1–S4 20/20.** `tests/seat-lost.test.mjs` (3) pins it; `tests/errors-group.test.mjs`'s `leftRoom` pin
follows. No rules change.
**THE BOOT BUDGET:** room.js +1,773 B, quiet-kinds.js +123 B, paid by one pass-history comment block of `js/core/harbor-legend.js` moved verbatim
to docs/harbor.md "THE BOOT TRIM (THE DEC 15 PASS — THE SAY CHEESE PASS)" (−2,153 B): the static list ends **257 B under** where it started.

## GROUP 2 — THE SERVICE WORKER FAILED EVERY FILE, NO DEPLOY IN FLIGHT (inbox 1:06 pm)
**The row:** Dec 14 12:17 AM ET (05:17Z), iPhone Safari (iOS 18.7), build 338306b, the worker in control, one other tab, online — every one of
the 306 boot modulepreloads "failed to load" at 140 ms (/css/base.css in 84 ms), FATAL the module graph. **No deploy in flight — confirmed:**
GitHub's deployment records show 338306bb at 02:21Z and c8c60ab3 at 05:26Z, nothing between.
**The suspects on WebKit + Chromium** — `tests/integration/wk-swfail.mjs`, through THE LINE with production's headers + a build id, against
the final worker, this pass's starting worker (`--sw head`) and the worker 338306b served (`--sw old`, word for word from git):
E1 the build's code copies evicted (the sheets kept) · E2 + a second tab on the same build · E3 a second tab pinned to an OLDER build · E4 a
worker update claiming the booting page (skipWaiting + clients.claim, the second tab open) · E5 a cold app start (the browser closed + opened on
the same profile, two tabs at once) · E6 the worker's own fetch dropped (the boot's first 40) — **all boot clean on every worker, both browsers**.
- **E8 THE COLD RADIO — the row's shape, no deploy:** a phone back from a long idle whose network refuses AT ONCE for its first moment (THE
  LINE's new `failMs`: every code request dropped for 1.5 s from the first), the sheets from their copies, the code copies evicted. On this
  pass's starting worker in Chromium: **every module preload "failed to load" at 264 ms, FATAL the module graph, the watchdog's ONE reload** —
  the worker gave a file two tries 250 ms apart, then `Response.error()`. (WebKit's own connection handling rode it out on every worker.)
  **The likeliest cause of the row** — the same picture (the sheets in at 84 ms, every module failed fast, "online", no deploy).
- **E9 THE PAGE SAYS NO:** a booted page asked "your build is gone?" for a lazy chunk after a deploy answers NO (forced — today's pages always
  say yes) → `Response.error()`, the import failed: **red on the starting worker AND on 338306b's, every run.**
- **E7 THE QUESTION NOBODY ANSWERS** (a deploy inside the boot + `clients.get()` finding no client — 338306b's instant refusal, which THE BOOT
  HANG PASS's f6fe95f2 turned into "the live files", live 05:26Z, 9 minutes after the row): a race — red on 338306b's worker when run alone
  (7 files refused), green in its full run; never red on today's (no refusal left). A probe, not a proof.

**The fix — A FILE IS NEVER REFUSED WHILE THE NETWORK WORKS (`sw.js`):**
- **THE COLD RADIO:** a page's FILE is asked again 250 → 500 → 1000 → 1500 ms apart while each try fails FAST (~3.3 s), then the page's own
  request as it came — before any copy or a failure; a slow failure (a stall — its NET_STALL_MS) stops the waiting; a page load as before
  (its offline fallback not slowed). **E8: Chromium red on the starting worker → green.**
- the build question never refuses — the page is still asked (it queues its ONE reload for its next return), whatever it answers the file is
  the network's (`stats.refused` counts a NO). **E9: red → green.**
- anything the handler didn't foresee = `fetch(req)` (the network's answer, never a failure of the worker's own).
The only `Response.error()` left for a page's file comes after the network itself failed for ~3 s (`tests/sw-never-refuses.test.mjs`).
**Final: wk-swfail 11/11 WebKit + 11/11 Chromium.**
**Does THE BOOT HANG PASS's one-reload recovery cover this case on today's code?** Yes, as the last resort — and now it rarely has to run.
The FATAL path reports and reloads ONCE at once (the row is sent first — that's why it reads "this load is the watchdog's reload: no"); in
E8 on the starting worker that reload booted the city (2 navigations, no TAP TO TRY AGAIN) once the radio was up. On today's worker the
same 1.5 s outage boots with no reload at all. Whether the row's own phone booted after its reload: a second BOOT HANG row from that iPhone at
~12:17 AM would read "reloaded by the watchdog before: yes" — the owner's /admin can say (the live rows aren't reachable from here).

## GROUP 3 — SAY CHEESE (a new 1-of-1 LEGENDARY gift card) — commit 379a8cac
`card-gift-cheese` (material `g-cheese`, art `cheese`; the name server-side only — the shipped code + CSS say "the Dec 15 gift"). The owner's
approved art AS IS (`Downloads\NEON\art-src\say-cheese\`) → `scripts/build-say-cheese-art.py` → `assets/vault/gift/cheese*` (the picture, its own
strip, the flash layer LIGHT WITH ALPHA, his solid cut-out, the wink patch sized from his MEASURED eyes) — ~312 KB with the 15 stills, no
repo-growth raise. Three new gift-engine layers with pure timelines (`js/fx/gift-paths.js`): THE FLASH every 5–7 s (the burst pops from 0.85,
10–16 sparkles out of him, the card's light lifts, faded by ~1 s), HIM (a 0.32 s squash-and-stretch, never under his size; a ~0.15 s wink between
flashes), THE DRIPS (4–6 at a time, slow neon runs with a bead, never over the card's text — `gift-specs.js#CHEESE_NO`, tested) + glints. The
slim card = the pop + sparkles at its own hero + glints, the burst kept off his face. Reduced motion = the picture. details: docs/vault.md
"THE SAY CHEESE PASS".
**The refine passes** (`Downloads\NEON\say-cheese\r1`, `r2`): r0 the drips + sparkles silently missing (a helper at the wrong anchor, swallowed
by the per-layer catch) → fixed; r1 (402) the drips onto real smiley bottoms clear of the text boxes, bigger sparkles; r2 (390 / 430 / 1440×900)
the slim pop strengthened — the plate, MEMBER Nº, MEMBER SINCE, the card's name and the slim card's name readable through every flash; the new
test then moved one left-wall drip whose glow reached the plate. **The recording:** `Downloads\NEON\say-cheese\say-cheese-402.mp4` (13 s, the
full card above the slim card, two flashes + winks).
**ITEM NAMES ONLY TO OWNERS:** this pass's own comments in shipped files (room.js, harbor-legend.js, sw.js) first carried the pass's name — the
card's; renamed "THE DEC 15 PASS" before any commit reached a deploy (tests / docs never deploy — `.vercelignore`).

## GROUP 4 — DOCS
- **The owner's call on THE BOOT HANG PASS's OPEN FOR BEN: (a) KEEP THE ONE-RELOAD FIX** — docs/harbor.md "ONE DEPLOY AT A TIME" +
  docs/harbor/decisions.md.
- docs/data-model.md "THE SEAT THAT ENDED" · docs/harbor.md "ONE DEPLOY AT A TIME" (A FILE IS NEVER REFUSED) + "THE BOOT TRIM (THE DEC 15
  PASS …)" · docs/testing.md (e2e-room-gone, wk-swfail, THE LINE's `failMs`) · docs/vault.md "THE SAY CHEESE PASS" · ROADMAP.md +
  docs/roadmap-history.md · CLAUDE.md (two one-line standing rules; 40,830 B — under its 40 KB test, still over THE HOUSEKEEPING PASS's 36 KB
  target it had already passed before this pass).

## THE REDS FOUND ON THE WAY
- **Unit:** `tests/errors-group.test.mjs` pinned the old `leftRoom` line (Group 1) · `tests/boot-watchdog.test.mjs` pinned the old two-try
  retry + `tests/one-build.test.mjs` the refuse-on-NO line (Group 2's deliberate changes) — each pin now names the new rule. **/api:** THE GIFT
  TOOL counted 22 giftable cards → 23 (+ a check that SAY CHEESE is listed, its name the server's).
- **`e2e-freefall-match --fast` — two INTERMITTENT reds, NOT FIXED (named, not loosened):** [3 host change] "the new host's podium = the
  judge's replay" (1 run of 3) and [D fix b] S15 "a SLEPT page clock … OUT at once" (2 runs of 4 — **red on this pass's STARTING code too**,
  on a server of the 882a5c47 worktree). Neither touches what this pass changed (localhost Chromium runs no service worker; no room listener
  was refused in them); S15 passes alone and in the third full run (130/130). The cause was not found in this pass — **the FREEFALL chat's
  next pass takes them as its Group 0** (the inbox). The cloud does not run this suite.

## FINAL LOCAL TESTS (the Beelink, my own emulators + `serve.mjs --emu` with DAILY_TEST=1, nothing else busy)
- **Unit** 3,696 / 3,696 · **/api** `server.test.mjs` 104 / 104 · rules: not touched (RE-PUBLISH: NO).
- **Smoke** 38 / 38 · **e2e-freefall** 64 / 64 · **e2e-room-gone** 20 / 20 · **e2e-freefall-match --fast** 130 / 130 (the third run; see above).
- **The worker:** wk-swfail 11 / 11 WebKit + 11 / 11 Chromium (red before: E8 Chromium on the starting worker, E9 on the starting + 338306b's)
  · wk-swdead 6 / 6 + 6 / 6 · wk-onebuild 23 / 23 + 23 / 23 · wk-skew 5 / 5 · wk-edge 7 / 7 · wk-hidden 7 / 7 · wk-nosw 4 / 4.
- **The card:** card-swap (strip 402 + 330 @ 46 pt, full 402 + 390) 0 over · strip-match (402 moving, 430 still) 0 over · `say-cheese` 7 / 7.
- **Harbor** `ONLY=vault,core,load,bootfloor,leaveroom,staleroom,roomfix,room,fullcard,stripfit,cardfit` **185 / 185**.
- Logs + shots: `Downloads\NEON\say-cheese\` (never the repo).

## CALLS I MADE (overrule any)
1. A room listener refused = a seat check, not an exit at once: one fresh read decides (an unknown answer never throws a player out).
2. The phone that lost its room says ROOM CLOSED (or … NO GAME FOR AN HOUR) — the same words as a close it saw.
3. The worker waits up to ~3.3 s for a cold radio on a page's file (a boot waits instead of dying), and serves the network's file even when a page says NO to the build question (a mixed page heals by THE STALE COPY's reload; a
   refused file kills the page).
4. SAY CHEESE's slim card has no bounce + no wink (the prompt's slim cut names the pop, sparkles and glints only).

## OPEN FOR BEN
- **RE-PUBLISH: NO** (no rules change). No new owner call.
- **Your phone checks:** https://www.neonspeakeasy.com/admin → GIFTS lists SAY CHEESE (give it: the pop-up offers EQUIP IT / KEEP MY CARD) ·
  https://www.neonspeakeasy.com/lab → GIFTS shows it NEW (strip + FULL CARD ›) · the recording `Downloads\NEON\say-cheese\say-cheese-402.mp4`.
- **On /admin:** the counted line "rooms closed under a phone" = the Chromebook row's case, now quiet; a BOOT HANG row with every module failed
  fast should stop (THE COLD RADIO) — if one comes, its worker counts say which path.
- **Two intermittent FREEFALL match-suite reds** handed to the FREEFALL chat (above).

## THE CLOSE
ONE cloud run, ALL GREEN on the first push (8db3c2b1 — harbor 49458663202: 15 / 15 jobs, `audio` + `street` among them = Group 0 confirmed again ·
tests 49458663280 · deploy-watch). Live: `/api/time` answers `v` 8db3c2b16f3f; `/assets/vault/gift/cheese.webp` 200 (read-only fetches). Every
server this pass started (the emulators, `serve.mjs --emu` on :5173, the base worktree's on :5174) was stopped; the base worktree removed; the
owner's :5190 preview untouched. No inbox entry arrived after the final tests began.
