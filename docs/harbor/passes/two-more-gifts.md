# THE TWO MORE GIFTS PASS (Dec 12 2026 — a city pass)

Two new 1-of-1 gift cards for the player BILL (CLEVER GIRL + MISSING TIME — their names are the server's; the site's code calls them "the rainy-fence
card" / "the staring-visitor card") + PAID POOPER's new slim card (v7) + A GIFT IS OFFERED, NOT EQUIPPED + MEMBER Nº ON EVERY FULL CARD.
The owner's decisions: the pass prompt (Dec 12) + Downloads\NEON\ADDONS.md. Recordings + screenshots: `Downloads\NEON\two-more-gifts\`.
RE-PUBLISH: NO (no rules change).

## START
- THE ADD-ON INBOX: two OPEN entries addressed to this pass (THE STALL FIX PASS left them): "Dec 12 12:00 am — A GIFT IS OFFERED, NOT EQUIPPED" +
  "Dec 12 12:27 am — MEMBER Nº ON EVERY FULL CARD, ABOVE MEMBER SINCE" (Group 4). No other open entry for a city pass.
- THE LAB FEEDS EVERY PASS: `scripts/lab-export.mjs https://www.neonspeakeasy.com` — 236 marks, no FIX mark open (nothing to build).
- NO RED IS EVER CARRIED: the cloud's latest runs green (409531ac — harbor · tests · deploy-watch; the close 54e503ed skipped by design).

## GROUP 0 — THE ONE weakstart READING (8,768 ms against 8.5 s, THE STALL FIX PASS)
`stallfix → schoolbook → weakstart` in that order, on my own fresh emulators + serve.mjs --emu, nothing else running, six times (the sixth with
`CPU=4` set explicitly — weakstart's Chromebook profile is 4× by construction): **28 / 28 every run**; the Chromebook reveal at 4× read
**6,171 · 6,230 · 6,295 · 6,178 · 6,059 · 6,063 ms** (the worst frame 633 – 700 ms). Never near the line.
- **What can raise it** (measured, one run each): 14 CPU-burner threads beside it → **6,673 ms** (+0.5 s); a SECOND harbor run (stallfix ·
  schoolbook · stallfix) on the same machine at the same time → **7,030 ms** (+0.9 s); a cold serve.mjs's in-memory deploy build costs 0.46 s once.
  The stall-fix log's red came "in the run the session's restart cut off (the same machine busy with another session's work)": an absolute
  wall-clock reveal at 4× under OUTSIDE load — not the city's code (the six quiet runs, the old code's 7.1 s).
- **Made deterministic:** see "THE ONE-RUN LOCK" below.

## GROUPS 1 + 2 — CLEVER GIRL + MISSING TIME (for BILL) — commit a1e626a6
- **The art:** the owner's approved files (CLEVER GIRL: clever-girl-full.png + clever-girl-strip-v2.png — not v1, its jaw sat under the gem;
  MISSING TIME: the-visitor-full.png + the-visitor-strip.png), copied to `Downloads\NEON\art-src\two-more-gifts\` (RAW ART OFF GIT) →
  `scripts/build-two-more-gifts-art.py` → `assets/vault/gift/`: the pictures; **THE LIGHTNING's LIGHT** (`clevergirl-flash`, 720 wide — the
  scene as a cold strike lights it: the wet scales' sheen + the wires + the posts + the sign from the picture's own fine detail, a lift on
  everything, the clouds from above); the sign's bolt as electric light; **THE COSMOS's LIGHTNING** split by hue into two plates (magenta /
  violet · cyan / teal — his head left out); **each eye's galaxy cut out** (a soft mask in the galaxy's own tilted disc).
- **LIGHT PLATES STAY LIGHT WITH ALPHA** — found the hard way: the first cut saved them OPAQUE on black (a fifth of the bytes; "black adds
  nothing"). It does in colour — but the effect canvas is TRANSPARENT over the card's picture and the GL painter's additive blend (ONE + ONE)
  adds ALPHA too: an opaque plate made the canvas opaque and HID the picture (black wedges, a dimmed card). Now LIGHT WITH ALPHA, the alpha
  saved LOSSY (`alpha_quality` — WebP keeps alpha lossless by default; the rain's grain never packs): the flash plate 331 → 53 KB.
- **A CLIP RING = CONVEX QUADS:** the GL painter's stencil fills every clip subpath as a convex fan — one closed ring path (non-convex) clipped
  the wrong shape. `gift.js#sector` builds an annular sector from small quads (one subpath each).
- **New gift-engine layers** (`js/fx/gift.js`; their timelines PURE in `js/fx/gift-paths.js`):
  - CLEVER GIRL — `rain` (three sheets, each ONE baked tile of slanted streaks laid edge to edge — far fine, mid, near heavy + fast; a strike
    lights them) · `storm` (`strikeOf` / `flashAt`: a strike every 8–10 s — 9 ± ½ — most stroke twice; the sky above flares, a far bolt forks
    down between the roundel + the snout (a new shape each strike), the flash plate) · `eye` (a soft amber glow; `glintAt`: a beat after each
    flash the eye CATCHES the light — a turning star + a swell) · `breath` (a fog puff from the nostrils every 4.4 s) · `spark` (`sparkAt`: a
    spark on one wire at a time — a flash, jagged arcs jumping 30 times a second, embers falling — on wires clear of the plate's spot) · `plate`
    mode `crackle` (the sign's bolt: a low live glow, a crackle of bright flickers every 2.7 s) · the red roundel's slow steady glow (`breathe`).
  - MISSING TIME — `veins` (both colour plates added, their mix drifting magenta → violet → cyan over 24 s; bands of energy CRAWL out from his head
    along their own angle, flickering) · `galaxy` (each eye: its cut-out turning in its own tilted disc, clipped to the eye; four stars orbiting
    with it) · `pull` (`pullAt`: 26 stars falling IN toward his head on a slight swirl, faster as they fall, swallowed at his rim — never over the
    plate's spot or the foot: the no-go boxes) · `aura` (a soft ring of light round his skull, breathing) · `stare` (`stareAt`: every 10 s the
    cosmos dims under a veil with a hole for his head, his eyes flare, a thin ring ripples out across the card — lighting the veins it crosses —
    then it settles; every piece of the ring faded where the plate's text sits).
  - The slim cards = the lighter cut: CLEVER GIRL the rain (two sheets), the strike, the eye's glint, the far red lamp; MISSING TIME the turning
    eyes, the veins, the stare (the ring kept off the slim plate's side).
- **Reduced motion** = the approved picture (every new layer: `F.still` → nothing moves, no flash, no stare).
- **THE HERO-SPOT RULE / THE PLATE:** CLEVER GIRL's strip hero [806, 8, 314, 240] (centre 0.75 — the long-name standard's band), its full card's
  hero = his head; the full card's plate sits at 36 % (`.vl-fcm-g-clevergirl .vl-fc-plate` — as low as the foot allows: DANGER · 10,000 VOLTS
  readable above it; at 31 % it covered the sign's words). MISSING TIME's hero = his head (0.775).
- **Gift rules:** 1 OF 1 + the rainbow gem, no founding-member foil, GIFTABLE (22 now), NEW in /lab (n 247–250, v1 — a new item never shows
  CHANGED: THE LEGENDS PASS's call), stills per width (`wf`, the rich-layer widths: +30 files — the repo-growth line 20.2 → 20.8 MB / 1,500 →
  1,530, named), both full shows in the harbor `vault` speed check. `tests/two-more-gifts.test.mjs`.

## GROUP 3 — PAID POOPER's NEW SLIM CARD (strip v7, the owner's approval) — commit a1e626a6
- `stall-graffiti-strip-v7.png` (into `art-src\two-gifts\`; `build-two-gifts-art.py` reads it) — the left 55 % plain stall, DIME / WAS / HERE at
  57–72 %, his face smaller at ~72–91 %. **THE PLATE CAP IS GONE** (`room: 552` — THE TWO GIFTS PASS's "the plate stops before DIME"): DIMETIME's
  plate at its normal size (his name whole, his FLAME glow at its normal size). The face box [932, 0, 194, 256] (left of the gem); the bubbles'
  no-go shapes + lanes re-pointed (up the stall round the graffiti, right of the plate's side, left of his face — `tests/two-gifts.test.mjs`
  walks 10 minutes of every bubble, pop ring + droplet against them: nothing on his face); the 16 drips at v7's letter feet; the stall light over
  him. Its strip stills re-baked (14). **LAB_V 2** + its CHANGED line. The full card unchanged.

## GROUP 4 — THE TWO INBOX ENTRIES
- **"A GIFT IS OFFERED, NOT EQUIPPED"** (Dec 12 12:00 am): `api/_lib/gifts.js#giftGive` grants (the item) + queues the reveal — it never writes
  `profiles/{pid}/cd`. The reveal (`js/profile/gift-reveal.js`) offers **EQUIP IT** (THE NEON TUBE, the one pink main — the vault's own equip,
  `style`: the server checks the card is theirs) → **EQUIPPED ✓**, and **KEEP MY CARD** (the sheet's own quiet button — closes, the card stays
  owned; after EQUIP IT it reads NEXT GIFT › in a line, DONE on the last). Each card in a line its own choice; a refresh mid-line resumes as before.
  The two already given stay as they are. Tests: server.test "THE GIFT TOOL" (granted, the worn card untouched, then `style` wears it),
  e2e-profiles' GIFT QUEUE (EQUIP IT → EQUIPPED ✓ on the server; KEEP MY CARD leaves the worn card).
- **"MEMBER Nº ON EVERY FULL CARD, ABOVE MEMBER SINCE"** (Dec 12 12:27 am): the order rank → MEMBER Nº → MEMBER SINCE on every full card
  (`vault/full.js`) and the plain profile card (`progress/card.js`). **Why DIMETIME's had none:** THE PLAYER PAGE's answer (`api/_lib/player.js`)
  never carried `mn`, and the page built his full card without `no` (and stripped the plain card's number — CITY C). Now the answer carries it
  (a profile with none gets the server's next one — `members.js#memberNo`, sequential, never reused) and the page passes it; the podium's own
  winner card passes it too. Already right: the gift reveal, the owner's own card, CUSTOMIZE, a room player's card. Proof: e2e-friend-page (THE
  BOARD's tap → his card: MEMBER Nº nnnn ABOVE MEMBER SINCE), server.test (the page's card carries `mn`), the unit test.

## THE ONE-RUN LOCK (Group 0's fix) — commit f494b662
`tests/integration/kit/run-lock.mjs`: `e2e-harbor.mjs` takes a machine-wide lock (`<tmp>/ns-e2e-harbor.lock`, its pid) before any group runs; a
second harbor run on the same machine WAITS for it ("THE ONE-RUN LOCK: another harbor run (pid n) is running on this machine — waiting for it");
its own shards inherit it (`NS_HARBOR_LOCK_HELD`); a dead holder's lock is taken over. The cloud (one run a runner) never waits. The limit untouched.
`tests/run-lock.test.mjs`. docs/testing.md "THE BUSY-PC CHECK".

## THE REFINE PASSES (the two new cards — recordings in `Downloads\NEON\two-more-gifts\r1 … r3`, `card-cast.mjs --dsf 2 --ms 13000`)
1. **r1** — the first cut: the strike lit the scene, the stare dimmed + flared + rang — but black WEDGES (the opaque plates + the non-convex
   clip, above) and a dimmed card; CLEVER GIRL's plate over the sign's words; the stars too small to read.
2. **r2** — the plates LIGHT WITH ALPHA, the ring = convex quads: no wedges. The strike now only ADDS light (correct) and read timid (the scene
   38.8 → 59 mean) → the flash plate's lift + its detail up, its alpha to 1; the plate at 36 % (DANGER · 10,000 VOLTS above it); the stars 2×
   (a glow + a bigger sparkle + a longer trail); the eyes' flare star 25 % smaller; the stare's veil 0.62 → 0.74; the ring + the stars' no-go box
   widened to the plate's real edge (DIMETIME's reaches 57 % across).
3. **r3** — the final code at 390 / 430 + 1440 × 900 (`card-cast.mjs --vw/--vh`, new): see THE FINAL LOOK below.

## CALLS I MADE (overrule any)
1. The two new cards show NEW in /lab (v1 — no LAB_V: THE LEGENDS PASS's established call); PAID POOPER got LAB_V 2 + its CHANGED line.
2. **MEMBER Nº on THE PLAYER PAGE for every viewer** — your entry names THE BOARD / SCORES taps, which open a stranger's page; until now the page's
   answer kept the number from strangers (BOARD 2.0 A / S8). THE BOARD's rows + the friends lists' stranger cards still never carry it (they are
   not full cards). One line to make it friends + room-mates only.
3. After EQUIP IT the pop-up stays (EQUIPPED ✓) and its quiet button reads NEXT GIFT › / DONE — you move on yourself; nothing closes on its own.
4. The plain profile card (a player with no approved full card) puts MEMBER Nº first too, and keeps it on someone else's page.
5. CLEVER GIRL's full-card plate at 36 % (a per-card CSS place, THE MARQUEE's pattern) — the sign's words readable above it; its foot under it.
6. A far forked bolt in the sky gap between the roundel and the snout (a new shape each strike) — the strike's "lights the scene" is the plate.
7. The slim cards' lighter cuts: CLEVER GIRL = rain + the strike + the eye's glint + the far red lamp (no sparks, breath or bolt at 64 pt);
   MISSING TIME = the veins + the turning eyes + the stare (no infalling stars at 64 pt).

## THE FINAL LOOK (r3 — the final code; `Downloads\NEON\two-more-gifts\r3*`)
390 × 844 · 402 × 874 · 430 × 932 · 1440 × 900 (the desktop camera): the strike lights the whole scene (the wet scales, the fence, the sign, the
rain) with the far bolt forking down behind the fence, the eye's glint a beat after; the stare dims the cosmos, both eyes flare, the ring
crosses the card; on every card the foot reads the rank → MEMBER Nº → MEMBER SINCE. **Recordings** (13 s each — the full card above the slim
card; CLEVER GIRL with a strike at ~2.6 s, MISSING TIME with a stare at ~1.8 s): `two-more-gifts-clevergirl.mp4` · `two-more-gifts-missingtime.mp4`
· `two-more-gifts-paidpooper.mp4` (the new slim card, a blackout at ~6 s).

## THE LOCAL TESTS (THE BUILD MACHINE — the Beelink, my own emulators + serve.mjs --emu)
- Unit `node --test tests/*.test.mjs` — **3,588 / 3,588** (+ `two-more-gifts`, `run-lock`).
- `/api` `server.test.mjs` — **92 / 92** (two gift tests followed the new rule: the giving equips nothing; the player page's card carries `mn`).
  Rules: not touched (RE-PUBLISH: NO).
- Smoke **36 / 36** · e2e-profiles **151 / 151** (THE GIFT QUEUE: offered, EQUIP IT → EQUIPPED ✓ on the server, KEEP MY CARD) · e2e-friend-page
  **42 / 42** (THE BOARD's tap: MEMBER Nº 0036 above MEMBER SINCE — its first run red: MY serve.mjs had loaded the old `/api` at its start; restarted).
- THE INVISIBLE SWAP (`card-swap.mjs`) for the three cards at 46 / 64 / 72 pt × 280 / 330 / 402 + the full cards — **0 over** (means 0.78 – 1.33,
  blocks ≤ 12.9; full ≤ 5). THE STRIP MATCH 330 / 402 / 430, moving + still — **0 over** (≤ 1.4).
- Harbor `ONLY=vault,platefit,cardfit,stripfit,fullcard,roomfix,progress,afterparty,stallfix,schoolbook,weakstart` — 154 / 156: the two reds were
  THE LAB 2.0's counts (PAID POOPER's v2 bump = one more NEED YOU in the bar: 51 → 52, as every bump moves it — the CARDS rows unchanged) →
  updated with the reason; `vault` again: see THE CLOSE. weakstart's reveal **4,876 ms** in that run.
- `vault` re-run (the LAB counts fixed): 61 / 62 — "A FULL LOBBY of 8 LEGENDARY strips at 4× CPU" median 33 ms. MY OWN outside load: I ran the
  whole unit suite on the same machine during it (the first run's reading: 16.7 ms, 0 slow). Re-run with nothing else busy: **62 / 62** (16.7 ms,
  0 / 240 slow). Named, not loosened — exactly THE ONE-RUN LOCK's lesson (it can't see a unit suite: CLAUDE.md's "nothing else busy" still rules).
- **One unit red, made deterministic:** `password-list` "NEVER SERVED" — "server exited". It (and `overclock-reserve`) started serve.mjs on a
  RANDOM port in 40000–61000, which overlaps Windows' ephemeral range (49152+): with a harbor run holding sockets, the port was taken. Both now
  ask the OS for a free port (`tests/free-port.mjs`). Unit **3,587 / 3,587**.

## OPEN FOR BEN
1. **RE-PUBLISH: NO** (no rules change).
2. **MEMBER Nº on a stranger's player page** (your entry named THE BOARD / SCORES taps): the page's card now shows anyone's number; before,
   only a room-mate / friend saw it (BOARD 2.0 A kept it off a stranger's answer). THE BOARD's rows + the friends lists still never carry it.
   Keep — or one line makes it friends + room-mates only.
3. **YOUR CHECKS on the iPhone:** /lab → GIFTS (CLEVER GIRL + MISSING TIME — strip + FULL CARD ›) · /admin → GIFTS (give CLEVER GIRL + MISSING
   TIME to BILL — his pop-up offers EQUIP IT / KEEP MY CARD) · DIMETIME's slim card on THE BOARD (his whole name + FLAME glow) · any player
   page's full card (MEMBER Nº above MEMBER SINCE). Recordings: Downloads\NEON\two-more-gifts\.

## THE CLOSE
ONE cloud run, ALL GREEN on the first push (40e312e0 — harbor 13 m 12 s · tests 8 m 50 s · deploy-watch); Vercel serves it (clevergirl.webp,
the reveal's KEEP MY CARD — read-only fetches). Every red this pass saw, with its fix: the opaque light plates + the non-convex clip (r1's black
wedges), CLEVER GIRL's strip hero off the long-name band, the stills' line + the stale CSS block, two gift tests on the old "equipped" rule, the
friend page's first run (my serve.mjs held the old /api), the LAB counts after PAID POOPER's bump, the vault lobby check under my own unit run, the
unit suite's random-port server. No inbox entry arrived after the final tests began. My emulators + serve.mjs stopped at the end.
