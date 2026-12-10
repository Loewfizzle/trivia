# THE LEGENDS PASS — a City 2.0 pass (Dec 10 2026)

The owner's prompt (Dec 10) + the inbox (Dec 8 10:05 · 10:07 · 10:08 · 10:18 · 10:20 · 10:21 · 10:38 pm). The owner's calls: decisions.md "THE LEGENDS
PASS"; the cards: docs/vault.md "THE LEGENDS PASS"; the unlocks: docs/progression.md "THE LEGENDS PASS".

## Step 0
decisions.md + plan.md + docs/vault.md: the two legendaries + their unlocks (from the deploy on, no back-credit), THE SMOKE TUBE (a TRUE 30-night streak,
grandfathered as far as the records prove), PROPRIETOR on every card the owner wears, every game card's tile = its neon mark. The lab export: 226 marks,
no open FIX.

## Group 1 — NO QUARTER + THE REAPER
- **The art** — Grok's masters + six FX plates (`Downloads\grok\military-cards\` → copied to `<NS_ART_SRC>\military-cards\` — RAW ART OFF GIT) →
  `assets/vault/ml/` by `scripts/build-military-cards.mjs` (the masters 1280 × 720; the plates light WITH ALPHA, cropped to their light + halved; the two
  smoke plates' feet faded — they RISE in the effect; NO QUARTER's red eye plate recoloured MOLTEN — the master's own ember). `-backup` not used.
- **THE SMOKE — FULL-CARD + LIVE, LIKE INFERNO** (`js/fx/smokebook.js` + `js/fx/ml-cards.js`): built the way INFERNO's fire is (fire.js) — a baked
  FLIPBOOK of a real smoke field (domain-warped noise, 12 frames that loop + tile across; the density computed ONCE a page, each palette's sheet painted
  from it), whole tiles stamped, never sliced. Three layers of the field cross (a tall faint one behind whose top tears into WISPS, a slow one, a quick
  one in front) over the whole bottom half edge to edge. **The pass's call on Grok's plates: they FEED it** — his billow / wisps plate rises slowly behind
  the field (two copies a half-lap apart, fading in low + out high); his ground mist / fog ROLLS sideways along the foot (mirror-tiled, two speeds).
  NO QUARTER acid-green, THE REAPER moonlit blue-grey. No LEFT RULE: the text reads the INFERNO way (checked at 390 / 402 / 430 with a 12-letter name).
- **THE EYES** (`ml-specs.js#nqEyesAt` / `rpEyesAt` — PURE, tested): NO QUARTER a slow pulse (3.4 s) + a quick flare every 5.6 s · THE REAPER a heartbeat
  (two thumps) then a bigger flare at the loop's end (4.2 s). Grok's eye plate on the sockets + a glow + a hot core, additive (≤ ~0.8 at the peak).
- **THE BORDER LASER** (every legendary) in the card's own light; the gold gem with a dark backing (SONIC BOOM's) so the stone reads on the smoke.
- **The crops** (`ml-specs.js` = css/vault.css `.vl-s-ml-*` / `.vl-fcm-ml-*`): the strip `[100, 44 | 35, 0.7]` — the eyes ≈ 0.78 across in the strip's
  middle band; the full card's art set right at 92 % by its width, its top + foot faded into the black (the smoke fills the foot).
- **Refine passes**: (1) the rising plate washed the skull green → NO QUARTER's plate 0.2 (THE REAPER's 0.4); the ribbon wisps read as beaded lines →
  a tall faint smoke layer instead; the plates' cut feet showed a hard line → the bed stretched to the slot's foot + the smoke plates' feet faded in the
  build. (2) a hairline seam between flipbook tiles → whole-pt tile widths, the drift on a third of a pt. (3) the 12-letter name at 390 / 402 / 430.
- **Stills**: `js/vault/stills.js` `wf` (the layer at every width — the smoke tiles by the width), `node scripts/build-card-stills.mjs` (every other
  still byte-identical). The lab: n 237 – 240, NEW (v1 — a new item never shows CHANGED: no LAB_V bump, `vault-2c.test.mjs`). Credits: "NO QUARTER + THE
  REAPER — card art" (Grok Imagine, xAI).

## Group 2 — THE UNLOCKS (server-written; docs/progression.md "THE LEGENDS PASS" holds the rules in full)
- NO QUARTER = 50 room-match wins (`pa.qw`) · THE REAPER = 5 room wins in a row against 2+ others (`pa.rr` / `rb`; a loss or a draw resets it; a
  2-player win leaves it — the pass's call) — both counted from the deploy (new counters: no back-credit by construction); THE DAILY CEILING applies.
- THE TRUE RUN `st.t` / `st.tb` beside the streak; UNBROKEN (SPECIALS) → THE SMOKE TUBE at 30. A freeze, an OUTAGE day and WIN IT BACK all break it
  (the owner: "no … grace of any kind" — the outage button included, named).
- GRANDFATHERED on the first read (`me`): the streak's own 15-day record + counted daily finishes in `dly/` (forever) + late-safe match keys in
  `pstats.m` (reported 6 h+ into their day). NOT provable: a room-match-only day older than 15 days and outside the last 60 match keys.
- Tests: `tests/legends.test.mjs` (11) · `server.test.mjs` "THE LEGENDS PASS" (the emulators: a 35-night run proven by daily finishes → the tube; a held
  try proves nothing; seeded once). RE-PUBLISH: NO — `pstats` + `profiles` are server-written (no rule touched).

## Group 3 — THE SMOKE TUBE (epic — the tier table's TWO effects: the wisps + the veiled glow)
`js/vault/emblem-art.js#neon` (`st === 'smoke'`) + css/vault.css `.ve-t-smoke`: three wisps (two rising off the tube taking turns + one drifting across its
foot), each its own HTML layer on the compositor (transform + opacity; four soft strokes, no filter) in a lit grey-white with the tube's tint; the tube's
glows on their own layer, veiled now + then. THE PROMINENCE RULE: LEAD all, EVEN the two rising wisps, QUIET / reduced motion one still wisp.
Refines at 3× on a 390 strip: (1) barely visible → wider + brighter, rising higher; (2) a grey line, not smoke → four soft strokes, no hard core, two
wisps taking turns in EVEN. The lab shows it generically (n 241, NEW). `fullcard-preview.html` gained `&tube=` (a tube style on both cards).

## Group 4 — ✦ PROPRIETOR ✦ ON EVERY CARD THE OWNER WEARS
`pr` on the owner's PUBLIC profile — written by the SERVER on every profile read from ADMIN_PIDS (the dev cards' own test; `api/profile.js`, beside the
dev-card sync; profiles/ has no client write rule — RE-PUBLISH: NO), carried wherever `fd` is (`api/_lib/profiles.js#publicProfile`, THE PLAYER PAGE's
card, the room's own profile copy) into every full card's `who` (friends-ui, gift-reveal, player-page, profile, room-city, dress; the podium's `pub`).
`vault/full.js#foilOf` → PROPRIETOR (+ its `is-prop` foil) for the dev cards AND any card `isOwnerWho(who)`; THE ORIGINAL GILDED's line too
(`progress/card.js`). The slim card unchanged (LV n). FOUNDING MEMBER's own card keeps its layout with no foil line (its gold stamp — as for everyone).
Shots 390 / 402 / 430 (INFERNO, NO QUARTER, THE ANARCHIST, THE SOURCE, FOUNDING MEMBER, THE GILDED): the line fits (PROPRIETOR is shorter than FOUNDING
MEMBER). `/api` test: the owner gets it, nobody else; a forged one is taken back on the next read; off the list → off the card.

## Group 5 — EVERY GAME CARD's TILE = ITS NEON MARK
`js/ui/game-art.js#markTile` + `MARK_TILES`: HOLD'EM, PRISM DROP + OVERCLOCK draw their `core/marks.js` mark lit on their own dark tile, built like
SIDEWAYS' (a radial dark ground, ONE glow under each tube, the mark's own tube width — 7 without a `w`, centred on the mark's measured box): HOLD'EM's
casino felt green, PRISM DROP's night blue, OVERCLOCK's warm dark. **Where the tile shows: THE GAME CARD sheet only** (PLAY → a game — `title-taps.js`'s
poster, 120 pt); the PLAY shelf, PICK A GAME + HOW TO PLAY's tabs already wear the mark icon (`ui/mark-svg.js`); no poster / share card reuses it.
**Retired** (nothing else used them): HOLD'EM's baked casino picture `assets/holdem/tile.webp` (HE10) + `scripts/build-holdem-tile.mjs` +
`tests/integration/holdem-tile.html`; PRISM DROP's + OVERCLOCK's old SVG scenes. (Caught in the edit: the cut that took OVERCLOCK's scene also took
PULSE's frozen art beside it — put back byte for byte from git.) Shots: `marks-preview.html?tiles=1` (all seven at 72 + 120 pt — the new
`tiles` row) + the game cards `pn-prism · pn-overclock · pn-holdem` + their `-day` (two new shots.mjs scenes) at 390 / 402 / 430
(`Downloads\NEON\legends\cards\`). CLAUDE.md: one line (EVERY GAME CARD's TILE = ITS NEON MARK → docs/cartridge.md).

## The finish checks (the vault's)
- **THE LEGENDARY BUDGET** (`vault-bench.mjs`, a lobby of 8 at 4× CPU, base): NO QUARTER 60 fps · p95 16.8 ms · 0 slow · busy 2.5 ms; THE REAPER the same
  (INFERNO 1.2 ms, RIGHT OF WAY 1.9 ms — the same 60 fps).
- **THE STRIP MATCH** (`strip-match.mjs`, both cards): live 3.9 – 4.7, still 0.5 – 2.2 at 402 / 330 / 430 (the line 9).
- **THE INVISIBLE SWAP** (`card-swap.mjs`): the strips first came out OVER (block 31.6 / 30.8, the line 30) — the BORDER LASER's head (near-white) in the
  top-right corner, where a list's first live frame lands a beat off the still. Fixed by the lasers' heads in the cards' own colours (acid green ·
  moonlight blue) + both stillT moved to a calm point of the eye cycles (0.4 s); now strips 27.6 / 27 · full cards 16.2 / 15.4 (the line 45).

## The tests (the mini PC, local — the full harbor suite runs in the cloud on the tagged push)
Unit `node --test tests/*.test.mjs` green (+ `tests/legends.test.mjs`; `achievements.test.mjs` 52 → 55; `vault-2c.test.mjs`'s two source checks follow
the owner rule) · rules 123/123 (no rule touched) · `/api` `server.test.mjs` 89/89 (+ THE TRUE RUN's seed, + PROPRIETOR) · smoke 36/36 (fresh emulators) · harbor
`vault` 58/58 (the lab's counts: 65 strips, 64 full cards, 23 glow + tube rows, 10 NEW; the swipe / PageDown caps for the longer page) · harbor `progress`
6/6 · the vault's own checks above. Screenshots + the recording (`legends-cards-moving.mp4`, 12 s at 390): `Downloads\NEON\legends\`.

## OPEN FOR BEN (calls made — overrule any)
1. **RE-PUBLISH: NO** — no database rule changed (`pstats` + `profiles` are server-written).
2. **THE TRUE RUN breaks on an OUTAGE day too** (your "no … grace of any kind" — the /admin outage button is a grace); say so if a site-down day should not break it.
3. **THE REAPER: a 2-player WIN neither counts nor breaks the run** (your line names what resets — a loss or a draw; a win against one other is neither).
4. **The grandfathered tube** — what the records PROVE: the streak's own day record (its last 15 days) + every counted DAILY finish (kept forever) + the last
   60 counted match keys (only when reported 6 h+ into their day). NOT provable: a room-match-only day older than 15 days and outside those 60 keys
   (`results/` has no index by player). It lands on each player's first profile read after the deploy; **how many accounts got it: NOT MEASURED** here
   (never the live site) — /admin's item counts (`pcount/i/tube-smoke`) will show it.
5. **The LAB shows the four cards + the tube as NEW** (v1, no LAB_CHANGES line — the lab's tested rule for a new item; a bump would show them CHANGED).
6. **PROPRIETOR** reaches THE ORIGINAL GILDED too; FOUNDING MEMBER's own card keeps its stamp layout (no foil line there, as for everyone).
