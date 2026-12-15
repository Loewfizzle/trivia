# NEON SPEAKEASY — developer guide

Mobile-first multiplayer party games (2–8 players, one phone each). Seventeen games, **SEVEN PLAYABLE**: PRISM DROP, OVERCLOCK, HOLD'EM, JAYWALK, HIGH RISE, FREEFALL, SIDEWAYS
(`js/config.js` GAMES[].playable is the one switch — ten are FROZEN (`config.js#FROZEN_IDS`, never loaded — docs/cartridge.md "THE FROZEN
CONTRACT"), code + data + rules kept; JAYWALK live since Nov 17, HIGH RISE since Nov 20, FREEFALL since Nov 28, SIDEWAYS since Dec 6 — each on the city's signs: its doc). Four DAILY-ONLY games (THE PASSWORD, COAST CLEAR, THE DROP — PRISM DROP's, its row OFF — + GLOW WORDS, live since Dec 10) live in `config.js#DAILIES`, never GAMES.
**CITY 2.0 — THE HARBOR — IS THE ONLY CITY** (City 1.0 deleted Nov 5; its code at the tag `city-1.0-final`). Static site on Vercel
(**neonspeakeasy.com**) + Firebase Realtime Database + Anonymous Auth + eight Vercel functions in `/api` (profiles, server-checked results +
HOLD'EM's dealer, THE BOARD, admin, errors, the dailies, the weather, the clock). In code the city is still "the district" (`nd-` prefix,
`window.__district`). The full intro: docs/roadmap-history.md (moved). `ROADMAP.md` = what shipped + what is next.

**THIS FILE IS THE SHORT GUIDE (THE CLAUDE.md DIET, Nov 13):** ≤ 40 KB (`tests/claude-md-size.test.mjs`); THE HOUSEKEEPING PASS (Nov 25) took it under 36 KB — keep it there (a game's / an area's long lines live in its doc). A pass adds AT MOST ONE line here per
new standing rule; its detail goes in the doc that owns the area. "(moved)" after a doc = its section **THE RULES FROM CLAUDE.md (moved Nov 13)** —
the full text this file used to hold, verbatim (`scripts/claude-md-coverage.mjs` proves nothing was lost). **Keep this file, ROADMAP.md (one line
per shipped feature; the detail in `docs/roadmap-history.md`) and the relevant `docs/*.md` updated as you work.**

| doc | read it when you touch |
| --- | --- |
| `docs/match-kit.md` | **any real-time game** (the shared HUD + the E2E harness) — before building or changing a game; the add-a-game checklist |
| `docs/cartridge.md` | THE CARTRIDGE PLUG + THE CONTRACT: what a game exports + what the console gives it (the tables + THE PROOF block + SHEETS: `js/games/contract.js`; the boot readers: `js/games/cartridge.js`) |
| `docs/data-model.md` | the database (every node, every game's `game` shape, rules), the multiplayer mechanics in full, the full file layout |
| `docs/testing.md` | running / writing tests: emulators, smoke, each E2E + its flags, previews, Lighthouse, THE RULES-LAG, the live-site guard |
| `docs/audio.md` | music, playlists, SFX, the audio engine; loading, PWA, service worker, link previews |
| `docs/title.md` | the title (title.js, title-neon, title-taps, title-dock), the dock, THE SHELL (the design system), THE NEON TABS, the tap rules |
| `docs/harbor.md` (+ `docs/harbor/passes/` — indexed in its "THE PASS LOGS") | **CITY 2.0 — THE HARBOR**: the bible — size rules, camera, bakes, budgets, THE FILE MAP, KNOWN ISSUES |
| `docs/harbor/decisions.md` | the owner's CURRENT City 2.0 decisions — **read first in a Harbor pass**; Step 0 updates it (`plan.md` = the dated archive) |
| `docs/progression.md` | PROGRESSION (levels, the streak, items, achievements, THE ONE DAY LINE), the daily contract + THE DAILY MODULE, SIGHTINGS |
| `docs/vault.md` | THE VAULT: the cards' art, THE CARD LAB (`docs/vault-lab-marks.md` = the owner's marks, read FIRST), `js/fx/`, emblems, gems |
| `docs/backup.md` | **THE NIGHTLY BACKUP** — the export, the two copies, the restore, a leaked token |
| `docs/launch.md` | **THE LAUNCH** (NO RESET — THE RESET MORNING cancelled Nov 21, FOUNDING MEMBER) + **THE PRIVATE FLIP** — the owner's steps; the edge cache |
| `docs/profiles.md` | profiles, keys, FRIENDS, passkeys, `/api`, result reporting, THE BOARD, `/board`, `/admin`, the Vercel setup |
| `docs/chat.md` · `docs/content.md` | room chat · adding questions / puzzles / words to any bank |
| `docs/overclock.md` · `docs/prism.md` · `docs/holdem.md` | three of the six playable games (read before a pass on one) |
| `docs/jaywalk.md` | **JAYWALK**: the engine, the replay + the proof node, THE SOLO GAME + its anti-cheat, THE LAB (/jaywalk-lab), THE DAILY |
| `docs/highrise.md` | **HIGH RISE** (LIVE since Nov 20 — the rules, the looks, THE MATCH, THE SWITCH ON, THE POSTER; every pass indexed there) |
| `docs/freefall.md` | **FREEFALL** (LIVE since Nov 28 — THE PROOF (`ff`), THE HOLD + /admin's HELD LIST; every pass indexed there) |
| `docs/lightsout.md` | **LIGHTS OUT** (NOT a game yet — P1 – P7: the engine, the lockstep net, THE WORLD, THE FEEL RULE, /lightsout-lab) |
| `docs/sideways.md` | **SIDEWAYS** (LIVE since Dec 6 — the engine, THE MATCH, THE HOLD, THE DAY ROAD, JUMPS, THE COP CHASE, the HUD, /sideways-lab; every pass indexed there) |
| `docs/bouncer.md` | **THE BOUNCER** (NOT a game yet — B1 – B2a-FIX 1: the engine, the sim, THE RENDER RIG (Blender), /bouncer-lab; every pass indexed there) |
| `docs/password.md` · `docs/coastclear.md` · `docs/prism.md` "THE DROP" | three of the six dailies (+ docs/jaywalk.md · docs/highrise.md · docs/freefall.md "THE DAILY") (`docs/games/plan.md` = the owner's game decisions) |
| `docs/pulse.md` `docs/golf.md` `docs/slip.md` `docs/gridlock.md` `docs/agent.md` `docs/stakes.md` `docs/rum.md` | that frozen game |

## Ground rules
- **THE ADD-ON INBOX:** every pass reads `C:\Users\benja\Downloads\NEON\ADDONS.md` at its START, after each group's commit and before its
  final tests; it builds only OPEN entries addressed to its pass (or its game's earlier / next pass) as its next group and marks each
  '✓ done <time> (<commit>)'; an entry that arrives after the final tests started stays OPEN, is named in the summary, and the game's next
  pass builds it. Never edit or delete others' entries. Rules at the top of that file.
  THE INBOX WRITE RULE: re-read ADDONS.md IMMEDIATELY before writing; APPEND only; never write back a copy read earlier.
- **NEVER STOP TO ASK (the owner is on his phone):** obvious + established-pattern calls → do + name them; a genuinely new owner call → skip it,
  list it under OPEN FOR BEN + the inbox; finish, push, notify.
- **No build step** — except the boot bundle, generated at deploy (docs/harbor.md THE FIRST-VISIT BUNDLE); nothing else is built. Plain HTML/CSS/ES modules. No npm deps in the shipped site (the root `package.json` only gives the `/api`
  functions firebase-admin; Vercel installs it, the browser never sees it). Firebase comes
  from `https://www.gstatic.com/firebasejs/11.10.0/…` — loaded with a *dynamic* import inside `initFirebase()`;
  `js/firebase.js` exports thin wrappers (`ref`, `get`, `set`…) that are only valid after `firebaseReady` resolves.
  Never add a static import of the SDK (it would block the first paint on ~450 KB).
- **RAW ART OFF GIT:** sources in Downloads\NEON\art-src; only baked outputs committed (tests/repo-growth.test.mjs) → docs/harbor.md.
- **Stability first.** Phones lock, switch apps and drop signal. Every screen must render purely
  from the mirrored DB state (`store.state`) so refresh/rejoin/host-change "just work".
- **The host is the authority, but holds no private state.** Game flow lives in a pure
  `nextStep(game, ctx)` director; any client that becomes host continues from the DB.
- **Timers use server time** (`serverNow()` = `Date.now() + .info/serverTimeOffset`). Never `Date.now()` for game timing.
- **60fps:** animate only `transform` and `opacity`. Static glows are fine; never animate box-shadow/filters on many elements.
  Never read layout (getBoundingClientRect / clientWidth) in a frame loop — sizes come from ResizeObservers (`ui/canvas-safe.js#cssWidth`).
  Everything respects `prefers-reduced-motion`.
- Mobile: `100dvh`, safe-area insets, inputs ≥ 16px, touch targets ≥ 44px. No zoom: `body { touch-action: pan-x pan-y }` +
  iOS `gesturestart` block (the viewport meta deliberately has no `user-scalable=no` — Lighthouse penalizes it).
- **Taps on plain page areas** (a canvas, an empty div): listen to pointerdown + pointerup, never `click` — iOS Safari does not
  send `click` to elements it doesn't consider clickable.
- Contrast: all text ≥ 4.5:1 on its background (`--text-faint` is the dimmest allowed text color).
- The app name is `APP_NAME` in `js/config.js` (plus `<title>`/meta tags in `index.html`).
- **Audio is polish, never a dependency.** Everything must work silently: missing files, locked iOS audio, muted. SFX stay quiet.
- **Visual review:** every new screen gets screenshot-reviewed at `--sizes pass` (the phones + 1440×900) with at least two refine passes,
  three for a new game. Look at the screenshots; the data passing is not the screen looking right.
- **PHONE FIRST, UNZOOMED (the owner):** everything must READ ON THE PHONE AS-IS at 390 / 402 / 430 — a detail that can't be seen there is
  NOT built (bigger, bolder, a clear silhouette + one bright accent, or drop it) → docs/harbor.md (moved).
- **DESKTOP COMES FREE:** built + judged for the PHONE only; desktop / iPad / sideways get it through THE DESKTOP CAMERA
  (`core/harbor-layout.js#DESK`) — never a desktop-only piece; every pass checks 1440×900 (`--sizes pass`) → docs/harbor.md (moved).
- **Class names:** prefix new CSS classes per feature (`nd-`, `pd-`, `gl-`…).
- **Presentation tech:** Canvas 2D (+ a WebGL shader for a sky/world) unless 3D *is* the game; a three.js backdrop keeps every button DOM
  over it (GRIDLOCK's 3D board failed its play-test) → docs/match-kit.md (moved).
- **Look previews without Firebase:** `tests/integration/<id>-preview.html` mounts the REAL view through an import map that swaps
  `js/firebase.js` for `tests/integration/fake-firebase.js`; the title's = `tests/integration/title-preview.html` (`shots.mjs --preview`).
- **Profiles are polish too:** playing works with `/api` down (no tags, results queue); JOINING a room asks the server since THE LOCKDOWN PASS (below) → docs/profiles.md (moved).
- **Design rules that may conflict:** check feasibility with the real numbers + ask the owner which rule wins BEFORE building.

## Standing rules by area — one line each (the full text: the doc named)

**City 2.0** (the bible `docs/harbor.md`; the full standing-rule text: docs/harbor.md (moved) "CITY 2.0 IN CLAUDE.md")
- THE WINDOW RULE: every window moment enters by its own motion or the blind cycle (`core/harbor-moments.js#ENTERS_BY_MOTION`).
- THE WINDOW STANDARD: the shadowboxer + the boss's TV room are the bar — one real light, its shadows, smooth eased motion.
- THE PEOPLE RULE: nobody appears or vanishes in view on the promenade (`core/harbor-witness.js#rejoinVisits`, people.js#guard).
- THE SOLIDS: every solid thing on the promenade is ONE registry (`core/harbor-solids.js`) — every walk goes round it.
- NO LAMPPOSTS: the implied lamps; the light in ONE pure module (`core/harbor-light.js`; `&light=old` for A/B).
- NOTHING STARTS COLD: a sky show begins only with its pieces ready (a warm-up a piece a task + a ready() gate) → docs/harbor.md (moved Dec 8).
- NEVER REVEAL UNBAKED: the city shows only with its first bake in (the boot screen / held picture stays; THE HARD CEILING 20 s); then the late pieces ONE AT A TIME (`harbor/turns.js`) → docs/harbor.md "THE SCHOOL-BOOK FIX".
- THE TIMER FRAMES: no frame callback for 2 s on screen → the scene's frames from a timer (`scene.js#timerCheck`); /js + /css revalidate; THE STALE COPY's one reload → docs/harbor.md (THE BOOT HANG PASS).
- THE CAMERA RE-BAKES AT MOST ONCE AFTER THE REVEAL (a weak device's dock move settles first; a late weather answer never holds its reveal) → docs/harbor.md "THE STALL FIX PASS".
- NO TRAFFIC DURING THE LEGENDARIES + THE FIREWORKS (`core/harbor-legend.js#trafficHold`); every vehicle planner reads it.
- THE TOWER MOVE (Dec 12): the construction slot = the far-left `empire`; every NEW design THE TALLEST (tip level with the SPEAKEASY line, never in its glow — `harbor-layout.js#tallOf`) + word windows (wordV's words — lights.js THE TWIN) → docs/harbor.md.
- THE WEEK REMEMBERS: every playable game is up on a city sign each week — a roof takes a name not yet up this week first (`core/harbor-neon.js#assignSigns`).
- THE CHAMPION'S ANNOUNCEMENT (`core/harbor-champshow.js`, lazy — 0 in the boot): one day + one night show a phone a week; it waits for the sky → docs/harbor.md.
- THE WIND IS ONE STATE (`core/harbor-wind.js` → scene.js#WF once a frame): anything that moves in the wind reads it.
- THE CHRISTMAS LIGHT RULE: no live light — glows + pools BAKED once a look, nothing allocated in a running frame → docs/harbor.md (moved Dec 8).
- THE BEAT: the lights follow the song's grid; a TRUSTED GRID ALWAYS PUNCHES; the kicks only calibrate the lead (`core/harbor-beat.js`).
- 3D only as BAKED sprites (`scripts/bake-model.mjs`); lettering nothing passes in front of → THE CRISP LAYER (crisp.js).
- The city's module rules (the force flags + `safeCtx` · THE CITY TIMETABLE · THE RADIO · THE LOAD / BOOT BUDGET / PRELOAD / WATCHDOG · THE REJOIN LIMIT · `lazyImport` · THE BOX GATE · THE TRI-VISION · THE SIGNS …) → docs/harbor.md (moved Nov 22).

**The console + the room** (→ docs/harbor.md (moved), docs/cartridge.md, docs/title.md)
- THE ROOM IN THE CITY: the old lobby screen is RETIRED — the room lives in the city from the join to the podium (`screens/room-city.js`,
  `core/harbor-room.js`, `core/room-show.js`); ONE SHEET STACK (`ui/layers.js` — every pop-up opens on top).
- LEAVE ON THE DOCK (CITY H1): the room dock's left ring + ☰'s top row; EVERY way out = ONE sheet (`ui/leave-sheet.js`, never TAP AGAIN); INVITE tops GUESTS → docs/title.md.
- NEVER A DEAD SCREEN (CITY H2): a route with nothing to render → the city at once + COUNTED (`app.js#dead`, quiet kind 'dead').
- MAKE HOST (`room.js#makeHost` — to an ONLINE player); ONE ACCOUNT, ONE ROOM (`seats/{pid}` — `js/seat.js`); NAME + COLOUR edited only at the top of CUSTOMIZE YOUR CARD.
- REMATCH IN PLACE (CITY G): the end screen's REMATCH = the 'r' start (`host.js#rematch({ inPlace })`) — no city / room / walk on any phone; a podium vote only while its end screen is up → docs/cartridge.md.
- THE FROZEN CONTRACT: `config.js#FROZEN_IDS` — never loaded, logic + sims kept, views not maintained (docs/cartridge.md); a start's frame checked (host.js).
- THE CONTRACT + THE ONE META MODULE: a game = ONE ROW in `js/games/metas.js` + its one-line `meta.js` + its cartridge `index.js` loaded ON DEMAND (`games/registry.js#loadGame` — never a static game import, never a boot module); `preload` ≤ 1.5 MB; `CONTROLLER: true` = THE CONTROLLER MARK; the kit in `js/games/kit/` (prefix `gk-`) → docs/cartridge.md (moved).
- A cartridge's module graph is preloaded (`js/games/preload.js` + the GENERATED `preload-graph.js` — `node scripts/build-preload-graph.mjs` after a game's imports change) → docs/cartridge.md (moved Dec 9).
- A game's podium sound = `OWN_VICTORY_SOUND` / `SOLO_STING` or the console's victory playlist; THE GAME LOOK = `body[data-look]` (`kit/look.js`) → docs/cartridge.md (moved Dec 9).
- HOW TO PLAY = a LAZY chunk through ONE opener (`ui/help-open.js` — the frame at the tap, TAP TO RETRY); never a static import of help.js (`tests/help-lazy.test.mjs`).
- THE STALE-MODULE RULE (FR7 FIXES C2): a LAZY chunk never imports a boot-graph module for a NEW export — it reads a hub that module registers (`globalThis.__nsNowPlaying`) → docs/audio.md (moved Nov 25).
- SAFARI KEEPS A FAILED `import()`: a retry asks under a new address (`./x.js?again=${n}`, help-open.js) — never the same import twice → docs/harbor.md "THE CHAMPION + PANEL FIX".
- A SCREEN ON TOP OF THE CITY OWNS THE TOUCH: the city answers a touch only through `title-taps.js#covered` (`ui/layers.js#cityCovered`); never a per-screen class list → docs/title.md (moved Nov 25).
- THE NEON TABS (CITY E): every tab row on THE BOARD + STATS / /admin's stats through ONE builder (`ui/neon-tabs.js` — neon-underline, built once, set in place) → docs/title.md.
- THE TAP WATCH (`ui/tapwatch.js`): EVERY TAP ACTS on its press + lift; never re-render under a finger; `:hover` only in `@media (hover: hover)` → docs/title.md (moved Dec 9).
- COLOUR-BLIND: right / close = `--good` / `--close` only, NEVER by colour alone (a shape / mark too); `body[data-cb]` → docs/title.md (moved).
- EVERYONE TIED = a DRAW for every game (`core/night.js#nightPoints`); every corner button's tap area 44 × 44 (harbor `tapfit`).
- THE END-SCREEN BOARD: ONE shared block (`ui/end-board.js`), a per-game OPT-IN (`END_BOARD` — on: every playable solo game but HOLD'EM), in the game's accent — never a game's own copy → docs/cartridge.md.
- EVERY GAME CARD's TILE = ITS NEON MARK (`ui/game-art.js#markTile` — the mark lit on the game's dark tile, never a scene or a picture) → docs/cartridge.md.
- THE GAMES LIST ORDER (`core/game-order.js`) · THE END NEON (ONE builder: `ui/fin-neon.js`; `metas.js` NEON) · GAME VOTES (`rooms/{CODE}/gv/{uid}` — suggestions, the host picks) → docs/cartridge.md (moved Nov 25).

**Profiles, progression, THE BOARD** (→ docs/progression.md, docs/profiles.md — both (moved))
- PROGRESSION: XP, levels, the streak, items, achievements, FOUNDER are written by the SERVER only (one transaction through the PURE steps in
  `core/progress.js`); collections show ONLY what a player owns; board ids use dashes (`cipher-score`), never dots.
- THE ONE DAY LINE (FR7 FIXES C): every match / daily is credited by its MATCH TIME on the 4 am America/New_York streak day — the streak, the
  week, the ceiling, NEW GAME TONIGHT, the boards; nothing before `progress/resetAt` is paid → docs/progression.md "THE ONE DAY LINE".
- EVERY XP PAYMENT through `core/progress.js#payXp` + its board row in the SAME update; DAILY POINTS = ONE table (`core/daily-points.js`).
- DAILY RUNS ON THE PER-RUN BOARDS (Dec 7): ONE writer `api/_lib/daily-board.js#creditRun` (once a try, never XP) → docs/progression.md.
- THE DAILY CEILING (20 counted room matches a streak day); THE RESET EPOCH (`progress/resetAt`); HOST-GRADED OVERCLOCK → docs/progression.md (moved).
- THE BOARD shows REAL USERNAMES (never a pid / key / tag digits), listed from the 3rd COUNTED PLAY (dailies: the 1st) → docs/profiles.md (moved Dec 9).
- THE REAL PLAYER COUNT: anything the server PAYS BY A COUNT takes it from what it can verify (`api/report.js`); A SEAT IS NOT A PLAY (`PROOF_TREES`).
- Anti-cheat never depends on the code being secret: the server checks + replays every result; secrets only in Vercel's env.
- THE PROOF TREE (`jw` + `hr` + `ff`, ONE shared copy — `core/proof.js`): never trusts what the HOST writes → docs/match-kit.md (moved Dec 9). THE CHUNK CLOCK (THE LOCKDOWN PASS): every chunk rule bounds its index by its own clock — a new proof game's rule copies it.
- A DAILY TELLS THE SERVER ONLY BEHIND ITS OWN WRITES (`kit/proof-writer.js#settled` — FINISH, THE ROOM WINS); a proof write refused across a dropped line = the quiet `resent` → docs/match-kit.md (THE BOOT HANG PASS).
- ROOMS ARE THEIR SEATS' (THE LOCKDOWN PASS, Dec 12): a room is read only by its seats / host / a SERVER GRANT (`rooms/{CODE}/grant/{uid}` — `/api/profile roomJoin`, the word's attempt budget); a host self-claim (the host still seated) only from a seat ≥ 2 min old or taken before the game's start; the PAID count = distinct real profiles (`report-pure.js#countReal`) → docs/data-model.md.
- THE HOST TICKET (THE HARDENING PASS, Dec 13): a room OPENS only through the server (`/api/profile roomOpen` — it picks the code, budgets uid + ADDRESS; `hosting/{uid}`); every call budget also keys the address; the server never reads a room whole → docs/profiles.md.
- THE SEAT THAT ENDED (Dec 15): a refused room listener / own presence → ONE fresh seat read; gone = the city + the quiet `seat-lost` (`room.js#seatLost`) → docs/data-model.md.
- THE FIX PASS (Nov 22): THE ROOM LIST IS CLOSED (`rooms/.read` false) · THE ERROR BOUNDARY (`ui/game-broke.js`) · the server's housekeeping claims its window (`api/_lib/due.js`) → docs/data-model.md (moved Nov 25).
- HOST TRUST: a host-graded result is checked against the players' OWN data; A LIVE PROVEN RUN IS NEVER TAKEN AWAY BY THE HOST → docs/match-kit.md (moved Dec 9).
- ITEM NAMES ONLY TO OWNERS · THE ADD-ME LINK (a server-made `flink/` code) + STATS · THE OWNER'S NAME TAG (`ui/owner-tag.js` — OWNER-ONLY lists, never a public screen) → docs/profiles.md (moved Nov 25).
- SECOND ACCOUNTS + DON'T COUNT (owner-only; `nocount/{pid}` applied AT READ) · S8 (`profiles/{pid}` readable by its owner + a ROOM-MATE only; a stranger named by the BOARD ID, never a pid) → docs/profiles.md (moved Nov 25).
- FRIENDS: `pfr/{pid}` server-written + server-read (`core/friends.js#friendStep`); PASSKEYS (`api/_lib/passkeys.js`, the RESTORE KEY stays the fallback) → docs/profiles.md (moved).
- SLIM CARDS EVERYWHERE A PLAYER LIST SHOWS — only through `ui/strip-board.js` (never a second strip system); every place 1 / 2 / 3 = THE DECO MEDALS (`ui/medal.js`).
- THE YOU ROW (CITY H2): YOUR card in EVERY slim-card list = ONE breathing pink glow (`ui/strip-board.js#markMine`); no list keeps its own "me" box / edge / tint → docs/vault.md.
- THE LIVE LANE (lists = baked STILLS, ≤ 3 live strips) · THE STRIP MATCH (a slim card's material frames its picture as its effect does) → docs/vault.md "THE RULES FROM CLAUDE.md (moved Nov 18 — CITY I …)".

**THE VAULT** (→ docs/vault.md (moved))
- EMBLEMS + GLOWS MOVE ON THE COMPOSITOR (`js/vault/emblem-art.js` — never a CSS animation on an SVG element); THE PROMINENCE RULE is the budget.
- A FULL CARD ON TOP HOLDS EVERYTHING BEHIND IT — every full card through `vault/full.js#openFullCard`.
- THE CARD LAYOUT RULE (`js/vault/layout.js`) + THE CARD TEXT STANDARD; THE SLIM-CARD LONG-NAME STANDARD (`config.js#NAME_MAX` 12); THE HERO-SPOT RULE (`js/vault/hero.js`).
- NO BLACK TILES: a card drawn in code = a baked still (`js/vault/stills.js` + `node scripts/build-card-stills.mjs`); a SLIM card at ANY height = its 64-pt layout scaled, its still picked by ASPECT (`fx/renderer.js#slotScale`) → docs/vault.md.
- THE INVISIBLE SWAP (THE CARD + TAP FIX): a still IS the first live frame, the motion at its own pace, never a blend (`card-swap.mjs` + `strip-match.mjs`) → docs/vault.md.
- THE SLIM-CARD LAYER (CITY PART 2): a CSS-art card whose effect ADDS a layer = stills kind `l` (the layer baked transparent over its picture until the effect paints) → docs/vault.md.
- THE GIFT CARDS: 1-of-1, given ONLY by the owner's `/admin → GIFTS` — OFFERED, never equipped (EQUIP IT / KEEP MY CARD); the DEV cards the owner's only; a MEMBER Nº is server-written, on EVERY full card above MEMBER SINCE → docs/vault.md.
- A pass that edits a lab item's art bumps `js/vault/catalog.js#LAB_V` + writes its line in `api/_lib/lab-text.js#LAB_CHANGES`.
- An unknown path gets THE WRONG DOOR (`404.html` — keep vercel.json free of rewrites).
- THE DAY PAINT · THE PAGE'S CLOCK · NEVER A GAME TWICE AS A SIGN · THE LED BILLBOARD EXCEPTION · THE BOOT HEADERS → docs/harbor.md (moved Dec 9).
- THE LAB FEEDS EVERY PASS: every pass runs scripts/lab-export.mjs <live> at its START and builds the open FIX marks (bump LAB_V + its LAB_CHANGES line) — rebuilt items show under CHANGED for the owner's re-mark → docs/vault.md.

**The dailies** (→ docs/progression.md, docs/password.md, docs/coastclear.md; the full rule lines: docs/progression.md "THE RULES FROM CLAUDE.md (moved Nov 18 — CITY I …)")
- A daily = its cartridge + ONE row in `config.js#DAILIES`; THE SERVER JUDGES every guess (answers + THE DAILY SECRET only in the database); THIS WEEK + THE CHAMPION · THE GAUNTLET (= `sweep` in code) · THE BIG FIVE → docs/progression.md (moved Dec 9).
- GLOW WORDS (`glow`, DAILY-ONLY, LIVE Dec 10): THE SERVER JUDGES every word; a RUDE word can never be traced (THE RE-ROLL — MILD never scores); THE PAIR SCHEDULE (`days`); emulators: `DAILY_TEST_PAIR=off` keeps both halves → docs/glow.md.

**The games** (read the game's doc before a pass on it; each game's full rule lines: its doc, "THE RULES FROM CLAUDE.md (moved Nov 18 — CITY I …)" + "(moved Dec 9 …)")
- OVERCLOCK: its timings are the owner's; right / wrong never ✓ / ✕ · PRISM DROP: never "Tetris" / "tetromino" / "T-spin" · HOLD'EM: THE SERVER IS THE DEALER, PLAY CHIPS ONLY.
- JAYWALK · HIGH RISE · FREEFALL · SIDEWAYS: the rules PURE (+ INTEGERS ONLY), a result = THE REPLAY (`jw` · `hr` · `ff` · `sw`); ceilings, holds, rule sets, music → each doc; a held thumb never trusts its lift alone (7A); SIDEWAYS: EVERY CAR YOU CAN HIT IS DRAWN (`carsee.js`); EVERY PRESS TURNS THE CAR (THE PRESS QUEUE — a tick never reads the glass directly); every judged run kept 7 days (`swrun/` — KEEP CRASHED RUNS).
- THE BOUNCER (not in GAMES — the lab): the engine PURE + INTEGERS ONLY, a run = seed + conf + the calls; its guests = BLENDER renders (`scripts/bouncer-render/`, OFFLINE; raw + Mixamo files never in git; `pack.py` sets every sprite's size); THE BAN TABLE (`tuning.js#BAN`); B2a-FIX 1: props REAL SIZE from the body's own parts measured WITHOUT hair, else banned (THE AUTOMATIC CHECK — `tests/bouncer-fit.mjs`), NOTHING COVERS WHAT YOU JUDGE (`view.js` THE FIT), a look is passed TILE BY TILE on THE CONTACT SHEET; B2a-FIX 2: THE SHIFT CLOCK runs only at the rope (a call only there), a rule change only between two guests (its own beat); THE PACKAGE 1: sound on the SITE's engine (cues PURE: `sound.js`), a RAISED thing only on its own frame → docs/bouncer.md.
- LIGHTS OUT (not in GAMES): DETERMINISTIC LOCKSTEP (only inputs travel) — P6 + P7's rules (THE WORLD, THE FEEL RULE) → docs/lightsout.md.

**Deploy, launch + safety** (→ docs/testing.md (moved), docs/launch.md (moved))
- NEVER THE LIVE SITE: tests + repros on the emulators (`kit/live-guard.mjs`; `LIVE=1` on purpose only).
- **NO RED IS EVER CARRIED (the owner, Dec 10):** every pass STARTS with `gh run list` (tests + harbor); ANY red there, anyone's, = its GROUP 0. A flake is a bug: find the cause, make it deterministic — never loosen / skip / re-run / mark it; the summary names every red (cloud + local) + its fix → docs/testing.md.
- THE QUIET COUNTS (CITY A): expected noise is COUNTED, never a row — `errlog.js#countQuiet`, ONE list (`core/quiet-kinds.js`) → docs/testing.md (moved Dec 9).
- THE RULES-LAG: every write through `firebase.js#write`; a rules change fails `tests/rules-live.test.mjs` until its ack names it, and the pass
  summary's FIRST line says RE-PUBLISH + how; a feature on a new rule keeps a fallback that works on the old one.
- THE EDGE CACHE is live (one copy per deploy); THE FROZEN SONGS OUT OF DEPLOYS (`.vercelignore`); a pass's screenshots go to `Downloads\NEON\<pass>\`, NEVER the repo (`tests/repo-growth.test.mjs`: LEGACY or a named REFERENCE).
- A FILE IS NEVER REFUSED WHILE THE NETWORK WORKS (`sw.js`, Dec 15): a `Response.error()` only after the network itself failed → docs/harbor.md.
- ONE DEPLOY AT A TIME: `sw.js` pins every page to its build (lazy chunks too; gone → ONE reload, only at a RETURN) → docs/harbor.md (moved Dec 9).
- THE NIGHTLY BACKUP (CITY E): every top-level node is DURABLE, LIVE or SECRET (`api/_lib/backup.js` — `tests/backup.test.mjs`); never a backup file / the token in this repo → docs/backup.md.
- THE CARRY (CITY A): `node scripts/build-file-hashes.mjs` after ANY change under js/ css/ assets/ data/; THE FIRST-VISIT BUNDLE is BUILT AT DEPLOY (never committed) → docs/harbor.md (moved Dec 3).

## Working efficiently (what cost the most in past sessions)
- **Edits:** use the Edit tool or a script file in the scratchpad. Never put code with backticks, `$` or `\b` inside an inline
  `node -e "…"` / heredoc — the shell mangles it.
- **Names:** a view's own `update(state)` shadows Firebase's `update` — import it as `dbUpdate`.
- **Tests, in order:** `node --test tests/*.test.mjs` (seconds) → the game's `FAST=1` E2E (≈ 2 min) → the full suite once before
  committing. Don't re-run a 20-minute suite to check one fix. Run E2E suites with absolute paths and from `tests/integration`.
  The city runs in the HARBOR suite by group: `ONLY=core,dock,neon` (the WHOLE harbor suite = the cloud's, on the tagged push — THE LOCAL TESTING RULE).
- **Look reviews:** `node tests/integration/shots.mjs "<browser>" --scenes night,day,halloween --sizes phones --crop dock` (`--cast <ms>` = every
  painted frame). Never write a one-off screenshot script — add a scene or crop preset to shots.mjs. "No look change" = `tests/integration/pixdiff.mjs`
  (A/B against a worktree on :5174); City 2.0's speed gate = `title-perf.mjs --ab`.
- **Waits in tests:** wait for the actual condition (`waitFor(page, js)`), never a fixed sleep "to be safe".
- **TESTS ARE NEVER DATE-BOUND** (Nov 28): a date comes from "now" or a FIXED test clock, never a hard-coded day; an expiring grace window is tested on BOTH sides with a fixed clock → docs/testing.md.
- **Line endings:** LF everywhere (`.gitattributes`).
- Run `git status` before committing: stage the files of this task only (other work may be in the tree).

## File layout (top level — the full map: docs/data-model.md (moved); the city's: docs/harbor.md "THE FILE MAP"; each game's: its doc)
```
index.html sw.js manifest.webmanifest assets/   shell, service worker (ONE DEPLOY AT A TIME + THE CARRY), PWA, icons
board.html admin.html lab.html daychart.html jaywalk-lab.html highrise-play.html lightsout-lab.html sideways-lab.html bouncer-lab.html 404.html   /board, /admin, /lab, /daychart, /jaywalk-lab, THE WRONG DOOR
api/ (8 functions) + api/_lib/ + api/_data/      profile report board admin log sky time daily — firebase-admin, server-only data
css/  base components screens title kit board admin vault progress daily chat + <game>.css   tokens, THE SHELL, screens, games
js/config.js firebase-config.js firebase.js      APP_NAME, GAMES + DAILIES / the web config / init + db helpers + serverNow() + want/release
js/identity.js store.js room.js host.js app.js seat.js wakelock.js errlog.js   slots / state / rooms + presence / the host loop / the router
js/core/          PURE (server + client): room logic, progress, streak, week, levels, items, achievements, boards, match-report, harbor-*.js
js/screens/       title (+ -neon -taps -dock), room-city / -dock / -guests / game-options / room-banner, daily, harbor/ (THE city)
js/ui/ js/audio/ js/profile/ js/progress/ js/vault/ js/fx/ js/board/ js/admin/ js/chat/ js/daily/ js/daychart/ js/trivia/
js/games/registry.js cartridge.js preload.js kit/ <id>/   the contract, THE MATCH KIT, each game (logic.js director.js meta.js index.js view.js)
data/ audio/ scripts/ database.rules.json        banks + analyses, music + sfx, builders + serve.mjs (:5173, `--emu`), the RTDB rules
tests/*.test.mjs  tests/integration/  tests/fixtures/   unit + sims (node --test), E2E + harbor suite + rules + /api tests + previews
```

## Data model (the shared core; every node and every game's `game` shape: `docs/data-model.md`)
```
rooms/{CODE}/       ← CODE = the HUSH WORD (a common 4-letter word; docs/content.md); hush/{WORD}: { closedAt } rests it 24 h after closing
  meta:      { hostId, hostBy?, status: 'lobby'|'playing', createdAt, activeAt, hostBeat, locked?, settings/{gameId}: {...}, go?, back? }
  rv/{uid}:  matchId                                         ← THE REMATCH VOTE
  players/{uid}:  { name, color, avatar, joinedAt, pid?, ln?, dy? }    ← written by that player only
  presence/{uid}: { online, lastSeen, v: 2, c: { connId } } ← ONE CHILD PER CONNECTION: online = any c child left
  kicked/{uid}:   true                                       ← host only
  grant/{uid}:    at                                         ← SERVER only (THE LOCKDOWN PASS — the join); the room is its seats' to read
  game:      host-only; per-game shape; totals are always DERIVED from results (never stored) so a replayed step can't double-score
  night/{matchId}:   { g, p: { uid: 3|2|1|0 }, n: { uid: name }, b?: { uid: bonus }, at }  ← host; game-night scoreboard
  <game nodes>/{matchId}/…/{uid}                              ← a player's own data for the current step, phase-gated by the rules
chats/ seal/ hole/ … {CODE}   ← top level, NOT readable like rooms/ (seal = THE SEAL; hole = HOLD'EM's cards; hrec/ server only)
every top-level node + who writes it: `api/_lib/backup.js` (the tested list — DURABLE / LIVE / SECRET) + docs/data-model.md
```
Rules of thumb: a player writes only under their own uid; anything secret lives outside `rooms/`; the host wipes `ALL_PLAYER_NODES`
(registry.js) at match start/end; obfuscate (`core/obfuscate.js`) what must not be readable in plain sight.

## Multiplayer mechanics (the full text: docs/data-model.md (moved))
- **THE PARKED DATABASE:** the socket opens only when wanted — `firebase.js#want(reason)` / `release(reason)`; a feature that reads the database
  OUTSIDE a room must `want()` / `release()` its own reason; never parked while in a room. `state.net`: only `lost` shows SIGNAL LOST.
- **Identity + rejoin:** an anonymous Firebase user per *slot* (phones are slot 1); `localStorage na:{slot}:session` → `resumeSession()`.
- **Presence — ONE CHILD PER CONNECTION** (`presence/{uid}/c/{connId}`; every reader through `normalizePresence`). Offline players stay as "SIGNAL LOST".
- THE WAKE HOLD + THE ONE HOST-WRITE GATE: every host write through `host.js#hostWriteOk` (a stall → a fresh read of `meta/hostId` first; a refusal = the quiet `not-host`); THE PLAY BOUNCE → docs/harbor.md (moved Nov 25).
- **Host migration** (`core/room-logic.js#shouldClaimHost`): in a game the `meta.hostBeat` (every 2 s, stale ≥ 10 s) ALONE decides; claims staggered by join order.
- **Director:** `host.js` ticks every 250 ms → `module.prepare()` + `module.step(game, ctx)`; a step may carry `$room` side writes; `final` writes `night/{matchId}`.
- **Live player data:** `livePaths(game)` → `state.live`; directors + views check `state.liveKey` before trusting `live`.
- **THE SEAL** (`games/kit/seal.js`): a round's secrets in `seal/{CODE}/…` until `game/unseal`; the privacy pattern for hidden data — docs/data-model.md.
- Idle rooms close after an hour without a game (`ROOM_IDLE_MS`); `rematch()` deals late joiners in; `MIN_PLAYERS` + an option's `when(onlineCount)`.

## Audio (the short version; everything else in `docs/audio.md`)
- MOOD MUSIC (`audio/mood.js`); City 2.0's stations play on the server clock — every phone the same song (`audio/party-music.js#stationOf`).
- `playMusic(id, fallback)` driven by `app.js` from state; `sfx(name)` for the shared effects; a game's own palette in its `createSfx()`.
- THE IDLE CUTOFF · LEAVING + MUTED: THE CUT IN ONE ORDER · MUTED = NOTHING RUNS · THE THREE-WAY BUTTON + THE SESSION BY STATE (`audio/sound-state.js`) → docs/audio.md "THE RULES FROM CLAUDE.md (moved Nov 18 — CITY I …)".
- MUSIC OFF = HEAR THE HARBOR: ONE row of THE SOUND TABLE (`sound-state.js`) applied whole on every change (`engine.js#applySound`); ALL OFF = nothing runs → docs/audio.md (moved Nov 25).
- AN EFFECT ASKS `isUnlocked()`, NEVER THE CONTEXT's STATE (CITY PART 1 — the sweep; `tests/podcast-sweep.test.mjs` allows `running` only in the music / clock files) → docs/audio.md.
- THE AUDIO FIXES (Nov 25): `onUnlock` ONE-SHOT · `audio/sfx-kit.js` · THE LEAVE CUT ORDER · THE SONG CAP → docs/audio.md (moved Dec 9).
- New songs: `scripts/add-city2-music.py` (City 2.0) — bump `music.js#REV` when replacing a file; never change a song element's playbackRate.

## Design system (the full text: docs/title.md (moved) + "THE SHELL")
- Tokens in `css/base.css :root` (`--bg-0..3`, `--text/-dim/-faint`, the neons, per-game `--accent*`); fonts `--font-display` (Orbitron),
  `--font-ui` (Chakra Petch), `--font-mono`, `--font-num` (use for all numbers). `body[data-theme=<id>]` re-maps the accents in a game.
- **THE SHELL — ONE builder each, a screen never keeps its own copy (`tests/shell.test.mjs`):** THE NEON TUBE = every button (`tubeButton()`,
  ONE pink MAIN a screen — EXCEPT an end screen's BAR: its game's ACCENT, END-SCREEN STANDARD A, `ui/final.js`) · THE SHEET = every pop-up (`ui/sheet.js#openSheet`, the ONE Esc in `ui/layers.js`) · THE ROW (`row()` + `ICONS`) ·
  THE MESSAGE (`toast()`). Gold is a vault / card accent only — never a button. MARKUP ONLY THROUGH `[HTML]` (THE LOCKDOWN PASS): `h(sel, { [HTML]: svg })` (`Symbol.for('ns.html')`) — a plain `html` / string `on…` key is ignored; /admin + /lab carry a CSP.
- **NO PILLS, EVER (the owner, Nov 14):** no rounded-capsule shape anywhere NEW — labels, chips, badges, frames, footers; the ones that still
  exist are listed, not fixed (docs/games/passes/skins-2a.md "THE OTHER PILLS") → docs/title.md "THE SHELL".
- **THE CORNER BUTTONS ARE SPLIT ON EVERY SCREEN:** ☰ TOP-LEFT, music TOP-RIGHT, 36 pt with a 44 pt tap area; every header makes room with
  `var(--cb-room)`; a full-width game pins BOTH to the screen's edges. Helper: `h('div.class', { style: {'--c': hex}, onclick }, ...children)`.

## Adding a game (the full checklist: docs/match-kit.md (moved); `tests/registration.test.mjs` enforces 19 places, `tests/proof-lists.test.mjs` a proof game's lists — the rest by hand)
Rules first (pure `logic.js` + `director.js` + whole-match sims) → the contract (`js/games/contract.js`, docs/cartridge.md) → the view on the match kit →
the rules file + its cases → the E2E → three sizes, three refine passes.

## Testing (the short version; every suite + flag: `docs/testing.md` (moved))
- **YOUR OWN SERVERS:** every pass starts its OWN fresh emulators + `scripts/serve.mjs --emu` (a leftover stopped first) and STOPS every server
  it started as its LAST step (the summary says so).
- **NO SILENT WAITS (Dec 9):** every long run gets its own timeout + its own log file (never piped into `head`), never behind a wrapper that waits on a background server; stop every server you start before the next suite; 30 min past its expected time → stop it by PID, name it, move on. THE ONE-RUN LOCK (`kit/run-lock.mjs`): a timing run (harbor, a speed / frame script) waits for a QUIET machine, every other suite waits for it (unit: `node tests/unit.mjs`); a timing red is never re-run.
- **THE BUILD MACHINE IS THE MINI PC** (Beelink SER8, 32 GB, Java): before EVERY final push run LOCALLY the unit suite, the rules + `/api` tests
  (when touched), the smoke test, the game's own E2E AND the harbor GROUPS the pass touches, with nothing else busy.
- **THE LOCAL TESTING RULE (Ben, Nov 14 — while the repo is PUBLIC):** the FULL `e2e-harbor` suite runs in the CLOUD on the tagged push, NOT
  locally; if the repo ever goes private this flips (the cloud then never runs harbor on a push) → docs/testing.md. Browser tests run OUTSIDE the sandbox; every browser
  script imports puppeteer from `tests/integration/kit/puppeteer.mjs`. Chromium: `C:\Users\benja\AppData\Local\ms-playwright\chromium-1248\chrome-win64\chrome.exe`.
- **GitHub checks + the harbor cloud run only on a pass's FINAL push** — the top commit tagged `[ci]` (a game / app pass) or `[harbor]` (a city
  pass); at most TWO cloud runs a pass, never re-run to confirm a flake. A new harbor group: its `G()` + its name in exactly one job in `harbor-jobs.mjs`.
- **VERCEL DEPLOYS ONLY TAGGED PUSHES:** the LAST commit message of the push carries `[harbor]`, `[ci]` or `[deploy]` (a mid-pass hotfix) — ONE
  deployment a pass. Never write a tag in square brackets in a message not meant to fire it (write "the ci / harbor / deploy tags").
- Unit: `node --test tests/*.test.mjs`. Rules: `node --test rules.test.mjs`; `/api`: `node --test server.test.mjs` (both in tests/integration,
  on the emulators: `npm run emulators`). Smoke: `node e2e-smoke.mjs "<browser>" ./shots` (`GAMES=…`). Sockets: `e2e-conn.mjs`. Per game:
  `e2e-<id>.mjs` (`FAST=1`). `ONLY=perf` = THE BASELINE GUARD. App: `node scripts/serve.mjs` → `http://localhost:5173/?emu`.
- THE UNIT JOB INSTALLS NOTHING (no unit test reaches `api/_lib/fb.js`) · THE PAGES LOAD (`tests/parse-all.test.mjs` + `kit/page-loads.mjs`) → docs/testing.md (moved Dec 10).

## Firebase setup notes
- Production setup (the console, the rules publish, the Vercel env vars — `FIREBASE_SERVICE_ACCOUNT`, `FIREBASE_DATABASE_URL`, `ADMIN_PIDS`, `KEY_PEPPER`,
  `DAILY_SECRET`, `BACKUP_TOKEN`, the three `VAPID_*`; `RESET_ARMED` stays UNSET (THE RESET refused) — the authorized domains, the web config): docs/profiles.md "Setup (production)".
