# THE CARTRIDGE PLUG — how a game plugs into the console

*(LOBBY 2.0 B, Nov 4 2026 — the owner: "the lobby is the console, the games are the cartridges".)* The console = the room in the city, the
dock, the guest list, the game start + the walk back out, THE WINNER's BANNER PLANE, THE REMATCH VOTE, the chat, the podium, the profile +
progression + THE BOARD (through `/api`). A game plugs in through ONE written contract — `js/games/cartridge.js` (REQUIRED / OPTIONAL /
DAILY + `checkCartridge`) — and the console reads a game ONLY through it, never by its id (`tests/cartridge.test.mjs` greps the console).
How a real-time game is BUILT (rules first, the director, the view on the match kit, its E2E): `docs/match-kit.md` + CLAUDE.md's "Adding a
game" checklist. This page is what it must EXPORT and what it GETS.

## REMATCH IN PLACE (CITY G, Nov 18 2026 — the owner, Nov 17; docs/harbor/passes/city-g.md)
A REMATCH from END-SCREEN STANDARD A's bar (`ui/final.js` → `host.js#rematch({ inPlace: true })`) starts the **'r' match** (`core/room-show.js` —
`START.inplace`, `startKind` 'inplace'): `startShow` is never on for it, so every phone's route goes `game:<id>:<old>` → `game:<id>:<new>` with
nothing between — no city, no room screen, no walk-inside; the game's clock gets a 700 ms lead (the write lands + every phone mounts). Everyone
online is in, late joiners dealt in (the start as ever); a guest's tap = their vote (WAITING FOR THE HOST); every guest voted = still the host's tap.
The room ring's REMATCH keeps the QUICK walk-in ('q'), a new game from GAMES the full one. **A LATE VOTE NEVER GOES IN:** a podium vote is written
only while ITS end screen is up (`final.js` — the match + phase checked at the tap); a refused / late one is dropped, never queued (CITY F's
`ns:rv-wait` is gone). The foot: ROOM (a door — solo CITY's shape) · SHARE, each inside its half at 375 / 390 / 430 / 1440. A cartridge needs
nothing for it. THE LATE WALK BACK (HOLD'EM HE11, Dec 1): `host.js#backToLobby` waits up to 6 s for the report (`settleFinal`) — two walks back at once (OVERCLOCK's own
end + the host's ROOM) with a start in between wiped the NEW match; it now writes only if the room still holds the match it was asked on. Proof: `tests/integration/e2e-rematch.mjs` (every game on the shared end screen, 2 + 4 phones — the route sampled every 100 ms,
0 refused writes, the foot's fit).

## What a game exports (`js/games/<id>/index.js`)
| export | | what the console does with it |
| --- | --- | --- |
| `start({ code, matchId, settings, participants, now, used })` | required | builds the match. **`now` is the moment the MATCH BEGINS** — the room's walk inside (2.6 s, `core/room-show.js#START_MS`) runs before it on every phone: time the first phase from `now`, never from `Date.now()`. **`used`** (OC1) = THE ROOM-NIGHT PATH as it is at the start (`rooms/{CODE}/meta/used` — `{ gameId: { key: true } }`): deal around `usedOf({ used }, yourId)`, never reach into the store for it (`cartridge.js#START_ARGS`, host.js passes every one — tests/cartridge + overclock-oc1) |
| `prepare(game, { code, host })` | required | every host tick (≈ 250 ms): top-ups, private host duties — idempotent |
| `step(game, { code, now, live, online })` | required | the PURE director: a patch, `{ lobby: true }` or `null` (+ `$room` side writes) |
| `livePaths(game)` | required | the player-written paths the room mirrors into `state.live` (check `liveKey` before trusting it) |
| `liveTrees` | optional | LAST MILE — the names in `livePaths` that are PROOF TREES (`{ uid: { go, …, c: [chunks] } }`): mirrored IN PLACE, chunk by chunk (`core/room-logic.js#mirrorTree` — the same object each event, never rebuilt whole); JAYWALK's `runs` |
| `createView` | required | `lazyView(() => import('./view.js'), gameSheets('<id>'), { needs? })` — its code + sheets load only when it's played; the console WARMS it (`createView.warm()`) on every phone during the walk inside. THE FIX PASS (P8): THE ERROR BOUNDARY — a load that fails twice (one retry) or a throw in mount / update = the calm card `ui/game-broke.js#brokeCard` (SOMETHING BROKE + BACK TO THE ROOM = QUIT TO THE ROOM; solo: BACK TO THE CITY), reported once. P1: `needs` = a feature check (`globalThis.__nsViewNeeds.importMaps('<NAME>')` — JAYWALK + HIGH RISE: three.js through the import map, Safari < 16.4) → its own card, nothing loaded |
| `DEFAULT_SETTINGS`, `OPTIONS`, `estimateMinutes(s)` | required | the options sheet under PLAY / GAMES (every OPTIONS key has a default; an option OR one of its choices may carry `when(players)` — shown only with that many connected players; a hidden saved choice falls back to the first shown — PD-2: PRISM DROP's BATTLE needs 2). `estimateMinutes` may return a WORD instead of minutes (HE3: HOLD'EM's CASH → "OPEN" — the sheet shows it as it is). `when` reads only the player count: an option that matters for one MODE only says so in its `hint` (HOLD'EM's SPEED: TOURNAMENT ONLY) |
| `finalRanks(game)` | required | GAME NIGHT's 3 / 2 / 1 points (`night/{matchId}`) → THE WINNER's BANNER (3 points = first; a tie = everyone with 3) + THE NIGHT's CHAMPION |
| `MUSIC` or `musicFor(game)` | required (one) | its music (`null` = none — the song is the music) |
| `FINAL_MUSIC` | optional | its podium music (default the victory playlist) — it starts when the podium FRAME is on screen (`ui/final.js` sets `state.podium` → `app.js#musicFor`), never during a last round's answer screen inside `final` (FRIENDS B — B2) |
| `ownMusic(game)` | optional | SIDEWAYS P5B — `true` = its view plays the game's OWN music (THE DROP's `ownMusic`, for a cartridge — SIDEWAYS's driving tracks): the console plays NOTHING in the match **and at its podium** (no victory fanfare over the song still playing under the end screen); `false` = `musicFor` as ever (SIDEWAYS's `?music=0`). Read only once the cartridge is loaded (`app.js#musicFor`). |
| `OWN_VICTORY_SOUND` | optional (meta) | FRIENDS B (B2) — `true` = its body plays its OWN winner sound, so the console's podium sting (`pgSfx('victory')`) is skipped — never two winner sounds. OVERCLOCK sets it (its fanfare) |
| `ACCENT` | optional (meta) | FRIENDS B — the END SCREEN's colour: a `#rrggbb` that re-lights the console frame's main tube (BACK TO THE ROOM — `.final.has-accent`, `--fin`); missing = THE NEON TUBE's pink. OVERCLOCK `#ff6a1a` (OVERDRIVE orange). `checkCartridge` refuses a bad colour |
| `END_ACCENT` | optional (meta) | THE FREEFALL CITY PASS — the END SCREEN's own colour when it is NOT the game's ACCENT (JAYWALK's sneaker red `#ff3344`): the frame's `--fin` reads it first; the share card + HUD keep ACCENT |
| `MIN_PLAYERS` / `SOLO` | optional | more players than the app's minimum (DOUBLE AGENT 4) / `SOLO: true` lets ONE player start it (OVERCLOCK's solo) · `SOLO_ONLY: true` (BOT BLITZ P4A) = no room can play it: its card says PLAY NOW alone, a room's list leaves it out |
| `nightBonus(game)` | optional | game-night points that aren't a placing |
| `sealed(game)` | optional | THE SEAL — the round's secrets (`kit/seal.js`, docs/data-model.md) |
| `chatLocked(game, uid, live)` | optional | true while this player is actively playing → the chat stays shut for them (the console checks "a participant" first). No export = never locked |
| `CHAT_CHIPS` | optional | ≤ 4 short quick replies of its own on the chat's chips row while it's on screen |
| `BANNER_NAME` | optional | its name on THE WINNER's BANNER PLANE (2–14 letters — it shares a 24-letter panel with a name; default its GAMES name) |
| `rematchSettings(settings, lastGame)` | optional | the settings a REMATCH starts with (default: the same) |
| `preload({ settings, host })` | optional | called on EVERY phone at the game start (the walk inside): FETCH its pools / sounds / fonts so the view is ready when the push through the door ends. Fetch, don't build — the city is still drawing |
| `ahead()` | optional | BOT BLITZ P4D: a SOLO_ONLY game's card is open (`title-taps.js#gameCard`): begin FETCHING what its first screen needs, before the tap on PLAY NOW. A game with `CARD_LINE` gets the call too |
| `CARD_LINE` | optional | GLOW WORDS ANY TIME: `true` = the pop-up keeps one quiet line under the meta line (`.nd-pv-line`, its height reserved); the cartridge fills it from `ahead()` (your best) |
| `atTap()` → `{ on, off }` | optional | BOT BLITZ P4E: PLAY NOW was tapped (`host.js#playSolo`) and the cartridge is loaded: it puts its OWN first picture over the city at once + builds the game under it; that start has no walk inside. `on()` = the match is written · `off()` = the start failed: everything it put up goes |
| `daily` | optional | THE DAILY PLUG-IN — below |
| `LOOKS` | optional (meta) | OC1 — the looks it has: `['day', 'night']` (the default: it follows THE GAME LOOK setting) or ONE (`['night']` — OVERCLOCK's OVERDRIVE): the console then paints that look whatever the phone's setting says (`app.js#paintLook`) and ☰ → Settings → GAME LOOK shows `NIGHT · LOCKED` + "OVERCLOCK plays at night" while it's on screen (never hidden). `cartridge.js#looksOf / lookLockOf`. A DAY skin later = both looks, and the setting comes back by itself |

Also, outside index.js: its row in `config.js` GAMES (`name`, `theme`, `playable` — THE ONE SWITCH), its **tube mark** in
`js/core/marks.js` (the game start's sign — `ui/tube-logo.js#gameLogoSvg` — + the city's game signs), its theme in
`css/base.css`, its rules in `ui/help.js` (HOW TO PLAY from GAMES), its standings + records in `core/match-report.js`, its boards in
`core/boards.js`, its colours in `board/view.js#GAME_LIGHT`.

## What the console gives a game
- **The room**: the players + presence + the host (`state.players / presence / meta`), host migration, rejoin, late joiners (they spectate
  and are dealt into the next match), the kick + LOCK THE DOOR — the game never handles any of it.
- **THE GAME START**: the sign powers down → its tube logo lights under TONIGHT → the two lines file in → the push through the door; its
  view mounts when that ends. **THE CITY PAUSE**: while it's on screen the city is GONE (it draws nothing, its sounds stop, its canvases —
  ~66 MB at 3× — are freed); the city comes back caught up after. A game never needs to know about the city: an iPhone never holds both.
- **The corner** (☰ menu: CHAT, HOW TO PLAY, SETTINGS, QUIT TO THE ROOM, the host's END GAME — and music on / off), the chat (its own lock +
  chips through the plug), toasts, the match kit's pieces (`docs/match-kit.md`).
- **The end**: the podium (`ui/final.js#createFinal` — the game passes its rows), the results → XP, levels, the streak, cards, THE BOARD
  through `/api` (`core/match-report.js` — the server checks + replays; the game never writes a score), then BACK TO THE ROOM → the walk back
  out → THE WINNER's BANNER PLANE (from `finalRanks`) → THE REMATCH VOTE (the host's REMATCH = `rematch()`: the same game,
  `rematchSettings`, everyone in).

## THE DAILY PLUG-IN (ships OFF)
**DM2 — what THE DAILY SCREEN reads from a daily (docs/progression.md "DM2"):** its thin meta's `scoreLine(score)` (TODAY's DONE row, YOUR TABLE,
SHARE TODAY — spoiler-free), its cartridge's `createApiJudge()` (the run host wraps it to hear the start + the finish) + `daily.create`, and — for a
first-time lesson (its row's `lesson: true`) — `createLesson({ onDone }) → { mount, unmount }` (COAST CLEAR's PRACTICE HARBOR).

A game that offers a daily (OVERCLOCK's QUICK solo run, the WORDLE-type, COAST CLEAR) exports
`daily = { on: false, create({ date: 'YYYY-MM-DD', uid, now, daySet, code? }) → game, resumeKey(date, uid) → string }`:
**THE DAY SET in → today's run** (the same content for everyone that day — `daySet` = THE SERVER-PICKED, SEALED day set the daily module
makes from a SERVER SECRET once a day, NEVER computable from the date: the repo is public; `date` only names the day — it never seeds anything;
never a party-only part — DUMB LUCK). Two kinds (FRIENDS B fixed this line to match the code): a **client-built** daily (OVERCLOCK —
`overclock/daily.js`, `code` its room tag) builds the whole puzzle from `daySet`; a **SERVER-JUDGED** daily (THE PASSWORD, COAST CLEAR —
`password/daily.js`, `coastclear/daily.js`) returns an EMPTY run shell — its puzzle never leaves the server (`api/_lib/pw.js`, `cc-board.js`),
**one try**, **resume** (a refresh / an app switch resumes from `resumeKey`, never restarts). **A RUN KEEPS ITS OWN DAY (DFIX1):** a judged daily's
every call after `start` names the day that start returned (`js/daily/run-day.js`; `api/daily.js#dayOfCall` takes today's or yesterday's with a start
there) — "one try" = a run may be finished until 4 am the day after it began, never started twice. **THE DAILY MODULE's ENGINE (DM1, Nov 8 —
docs/progression.md "THE DAILY MODULE")** built: the shared `js/daily/` kit (`clock.js` · `judge.js#createDailyJudge` · `end.js` · `share.js` + `sfx.js` ·
`run-day.js` — a judged daily's view uses these, never its own copy: `tests/daily-kit.test.mjs`), THE THROWAWAY GATE, THE FROZEN SCHEDULE, THE 4 AM
PICKER, the call budget, THE ROOM WINS, THE GO-LIVE SWITCH, THE DAILY SECRET (every day's content from it — never the pepper). OVERCLOCK's daily is
DROPPED (Ben, Nov 8 — its plug-in stays in the code, off and unwired).

**THE DAILY REGISTRY + ADDING A DAILY (DM1 — PLUG-AND-PLAY, no fixed count anywhere).** `config.js#DAILIES` is the ONE list the server + the phone
share (`core/daily.js#dailyRows` / `todaysDailies`): a row = `{ id, name, theme, tag, blurb, playable: false, daily: true, order, ticket (its ticket
art key), lesson (a first-time lesson — DM2), on }`. **A new daily** = (1) its cartridge as below (meta.js + index.js + `daily` OFF, its tube mark,
theme, registry loader — `tests/cartridge.test.mjs` `DAILY_ONLY`); (2) its SERVER half (`api/_lib/<id>.js`: `{ id, name, better, buckets, bucket,
verify, judged?, load(day) (its day built from THE DAILY SECRET + stored once — THE 4 AM PICKER), resume, judge | act + moves, flags }`) in
`api/_lib/dailies.js#SERVER_CARTS`; (3) ONE row in `DAILIES`. THE SWEEP, the daily XP cap, the picker, `today` and DM2's screens follow by themselves.
**THE POINTS FILE's OWNER (the owner, Dec 18 — docs/games/plan.md "THE RESCORE — SIDEWAYS RESTORE"):** `js/core/daily-points.js` (every daily's
points curve) changes ONLY in a dailies-chat pass. A game's pass that thinks its daily's points need changing names it under OPEN FOR BEN instead.
A judged daily's phone side = `createDailyJudge(id, { moves })` + the kit's end parts. OC5 (OVERCLOCK, `js/games/overclock/daily.js`)
added the `daySet` slot (+ `code`, the solo room's code its trivia bank is encoded with) and two more pieces the module calls:
`result(game, uid) → { score, time, rank }` (ONE comparable number: the points, then the faster run) and `replay(daySet, record, uid)` (the
server re-scores a finished run's record → the same result, or null). OVERCLOCK's day set: `{ v: 1, day, seed, order: [six skill challenges,
one per brain category], deal?, trivia?: [three own-bank questions] }` (`daily.problems(daySet)` says what's wrong with one). `on` stays `false` — THE DAILY MODULE (a later
pass) seeds it, unlocks it, feeds the streak, owns the daily results + percentiles and switches all three dailies on together; a game never
builds its own daily screen, rankings or streak hooks. `checkCartridge` fails a daily that switches itself on.

**THE PASSWORD (PW1, Nov 7 — docs/password.md): THE FIRST REAL DAILY, SERVER-JUDGED.** Its day set carries NO words (`{ v: 1, day }`): the
answers live only in api/_data/pw/ and reach a phone as MARKS through a new `/api/daily` action — `guess { game, word }` — a door's word only once
that door closes; `start` hands a judged cartridge (`api/_lib/pw.js`: `judged: true`) the run so far instead of a seed, and `finish` scores from THE
SERVER's record, never the phone's claim. Its plug-in: `daily = { on: false, create, resumeKey, result, replay, problems }` — `create()` builds an
empty run shell the view fills from the server. The server registers it only under `DAILY_TEST=1` until THE SWITCH-OVER (the repo private first).
**A DAILY-ONLY cartridge is NOT a GAMES row:** `config.js#DAILIES` (`gameRow(id)` reads either list) — GAMES is the lobby's list (the city's signs,
HOW TO PLAY, THE BOARD's catalog, the match reports), and a daily is none of that; it is still a full cartridge (tests/cartridge.test.mjs
`DAILY_ONLY`, the harbor `cartridge` group) with its tube mark, its theme and a loader in the registry — no meta at boot (the console never offers it).
The kit grew a hook for it: `kit/keyboard.js#setKeyStates` (per-key hit / near / miss marks on the shared tokens), `go` as the label (ENTER), the
delete key a DRAWN icon for every game. **PW2** added the first `flags` on a judged daily (`pw.js#flags` — the server's record → `dailyStep({ flags })` →
`pa.gf['password-<flag>']` → the award engine: KEYHOLE · SAFECRACKER) and the first cartridge whose `musicFor` follows THE GAME LOOK (`app.js#applyLook`
re-renders on a look change, so a game's station is re-read + crossfaded).

**COAST CLEAR (CC1, Nov 7 — docs/coastclear.md): THE SECOND JUDGED DAILY, its board only on the server.** A judged cartridge may now list `moves`
(`['dig', 'chord', 'pause', 'resume']`) + `act` + `load`: `api/daily.js` answers each move through ONE generic path — the day's data (`load(day)` — its
board) + the start read in parallel, then ONE transaction on the record (`act` → `{ record | null, resp }` or a refusal; a repeat writes nothing; a
transaction's first null never aborts it) — and every judged answer (start + moves) carries the server's `now` (the phone's clock). Its day set carries no
board (`{ v: 1, day }`); `daily = { on: false, create, resumeKey, result, replay, problems }`; a DAILIES row. **CC2:** `LOOKS: ['day', 'night']` + `musicFor`
(the music follows the look); the answer that ENDS a judged run may carry what the run hid (`reveal` — every light, for the end screen); `flags` from the
record (`cc.js#flags` → `coastclear-clear` / `-ghost` → LIGHTHOUSE · GHOST RUN — the same path as THE PASSWORD's).

**OVERCLOCK's DAILY RESERVE (OC6 + OC7 — for THE DAILY MODULE).** ~20% of every built pool is SERVER-ONLY, so a daily's answers can't be
looked up in the site's files:
- **Where:** `api/_data/oc-reserve/` — EIGHT files, the SAME shapes as the party files in `data/oc/` (docs/content.md "THE POOL BUILD"):
  OC6's `truefalse.json` `{ items }` · `higherlower.json` `{ stats }` · `timeline.json` `{ themes }` · `sortit.json` `{ sets }`; OC7's
  `trivia.json` `{ items }` · `closest.json` `{ questions }` · `missinglink.json` `{ puzzles }` · `spellcheck.json` `{ words }`. Built by
  `scripts/oc-pools/build.mjs` (a stable hash of each item's id decides its side). Never served (Vercel serves `api/` as functions only;
  `scripts/serve.mjs` the same — a 404), never imported by a page, never dealt in a party (`tests/overclock-reserve.test.mjs`). A function that
  reads it: `readFileSync` + `vercel.json#functions.<fn>.includeFiles: "api/_data/oc-reserve/*.json"` (or a static `import … with { type: 'json' }`,
  which the bundler traces).
- **Ids:** every item has a STABLE id (a Wikidata Q-id, `h-…`, `w…`, `d-…`, `m-<answer>`, `s-<word>`; a set's / a theme's / a stat's own id). A day
  set's `deal` points at items BY ID (the reserve's or the party's): truefalse `[4 fact ids]` · higherlower `["statId|itemId|itemId" × 10]` ·
  timeline `[themeId, itemId × 4]` · sortit `[setId]` · trivia `[3 question ids]` · closest `[1 id]` · missinglink `[2 ids]` · spellcheck
  `[5 ids]` (`daily.problems` accepts ints + ids; OC7's trivia MUST be three distinct ids — Overclock no longer uses the live trivia service, so a
  day set carries no question text). Pick the day's items from THE RESERVE.
- **The answers stay on the server:** the module's server merges party + reserve into the pools (`{ truefalse, higherlower, timeline, sortit,
  trivia, closest, missinglink, spellcheck }`) and calls `dayContent(daySet, pools)` (`js/games/overclock/daily.js`, PURE) → `{ show, key }` per
  pooled challenge: `show` = what a phone may get (the statements / names / labels / cards; trivia's question + its four shuffled answers;
  closest's question + its US unit; missing link's three clues; spellcheck's four spellings — no truth, no hidden value, no side, no order, no
  answer index), `key` = the answers it keeps to judge each item as it CLOSES (`publicOf` / `answersOf` per type: trivia the right index ·
  closest `{ answer, unit }` in US units · missing link `{ answer, alt, joins }` · spellcheck `{ ans, word, hard }`). The phone renders from
  `show`; the module answers each tap. (Overclock's challenge screens judge locally today — taking their verdict from the module's answer per
  item is the module's pass, with this split ready for it.)
- **The repo is public until the launch:** the reserve sits in the repo (GitHub shows it) — the SITE never serves it. Before the dailies go on,
  either the repo goes private (the owner's plan) or the module keeps the reserve in its own storage.

## A new game — the checklist (on top of CLAUDE.md's "Adding a game")
1. Rules first (pure logic + director + whole-match simulations), then the view on the match kit.
2. index.js exports every REQUIRED piece; `start()` times its first phase from `now`.
3. `chatLocked` (if it has active play), `BANNER_NAME` (if its GAMES name is long), `preload` (if it has pools / sounds), `CHAT_CHIPS`
   (optional), `daily` (OFF) if it has one.
4. Its tube mark in marks.js, its GAMES row (`playable: false` until it's ready — the one switch).
5. `node --test tests/cartridge.test.mjs` (a returning hidden game leaves `EXEMPT` there in the pass that makes it playable) + the harbor's
   `cartridge` group (`checkCartridge` on the real module in a page).
6. Never name it in the console: if the console needs to know something about it, that's a new OPTIONAL export here — documented, checked.

## A game BEING BUILT (HE3 — HOLD'EM)
**Now: nobody.** BORDERLINE was the last one (hidden Dec 25, live Dec 26 2026): while it was built `UNCOUNTED` kept its reports on the phone and `tests/registration.test.mjs#BORDERLINE_WAITS` named what was missing; both are ready for the next one. It stays out of THE BOARD for good (`NO_BOARD`), and its solo is the one that is only practice (`PRACTICE_SOLO`).

A cartridge between its first screen and its go-live: a `config.js` GAMES row with `playable: false` + `preview: true` and NO `sign` — never offered
(the lobby's picker, the signs, HOW TO PLAY's tabs, THE BOARD all skip it), and `host.js#startGame` refuses it everywhere EXCEPT a LOCAL emulator page
that asks (`localhost` / `127.0.0.1` + `?emu` + `&preview=1`, or the E2E's `window.__nsPreview` — `config.js#isPlayable`) — and (HE8 — THE OWNER'S
LIVE TEST) the owner's own phone (`config.js#setOwnerPhone`, from the radio gate's server-checked `owner` yes; the server's start checks again): the smoke
test still proves it can't start on a plain one. (HOLD'EM went playable in HE10 — the first game through this whole road; JAYWALK the second, THE GO-LIVE PASS, Nov 17.) It meets the WHOLE contract like a playable game (`tests/cartridge.test.mjs#BUILDING`, the harbor `cartridge` group);
the tests that walk every GAMES row for the city / THE BOARD / the reports skip it until the pass that makes it playable gives it those.
A server-dealt game (HOLD'EM): `start` asks the server and returns only the console's frame (`id`, `matchId`, `settings`, `participants`, `phase`); its
`step` moves to `final` only once the server's own result is in, so the podium's usual report finds `results/{CODE}_{matchId}` already counted. HE10: such
a game is listed in `api/report.js#DEALER_GAMES` — the shared report path never credits it (only the dealer's record does).

## MOVED FROM THE BOOT FILES (Dec 25: two games being built at once, and THE BOOT BYTES stay under 31 KB)
- `registry.js`: SHELL 2.0 B1 — THE THIN META + LAZY LOGIC (THE CONTRACT, D1 — docs/cartridge.md): the title's boot carried all twelve games' code (~297 KB of js/games in the static graph — scripts/boot-bytes.mjs). Now the registry imports only each PLAYABLE game's thin meta.js (what the console reads before a match: OPTIONS, DEFAULT_SETTINGS, estimateMinutes, MUSIC, MIN_PLAYERS / SOLO, BANNER_NAME, CHAT_CHIPS, chatLocked, daily.on) and loads a game's whole cartridge (index.js: start, prepare, step, livePaths, finalRanks, finalScene, sealed, createView …) on demand: the host's start awaits it, every phone loads it during the walk inside, a refresh mid-match waits for it. A HIDDEN game has no meta (it's never offered); a FROZEN one never loads (FIXES R2 — B1: loadGame → null; the emulators' &frozen=1 loads it on purpose).
- `metas.js`, the row `sideways`: SIDEWAYS (P4A; PLAYABLE since THE GO-LIVE, Dec 6 — docs/sideways.md "GO-LIVE (P5)"): SOLO + THE MATCH (4B); its accent = its ELECTRIC VIOLET; the music by the look as P3B chose (DAY = mood:day · NIGHT = mood:late); its own GEAR UP + crash sounds, the console's victory playlist for the podium (OWN_VICTORY_SOUND false: a solo run has no winner's sting of its own)

## The exempt list
The ten HIDDEN games (WINDOWS, Nov 1 — cipher, signal, bluff, pulse, golf, agent, slip, gridlock, stakes, rum) are EXEMPT
(`tests/cartridge.test.mjs#EXEMPT`): frozen as they are. They already meet the REQUIRED contract (the harbor group counts 0 gaps each);
their chat locks still live in `chat/logic.js`'s switch — each moves into its cartridge when the game comes back.

## THE GAME's SIGN AT THE START (LOBBY FIXES, Nov 4)
The console lights the GAME's OWN sign over the speakeasy door at every start — built from what a game already has: its `GAMES` entry in
`js/config.js` (the name + the mark — `ui/game-art.js` / `ui/tube-logo.js#markFor`) drawn by `tube-logo.js#gameLogoSvg(g, { tint: NEON_PINK })`.
Nothing new to export. `start({ now })` still = the moment the match begins: the tap + 5 s (the FULL start) or + 3 s (a same-game REMATCH —
the console calls `startGame(id, settings, { quick: true })`); a game never times itself from the tap.

## THE CONTRACT (SHELL 2.0 B1, Nov 5 — agreed with the Overclock chat: review-6.md D1 D2 D3 D8 D9 D12)
The rules every cartridge keeps. The Overclock chat reads this page before each OVERCLOCK pass; THE PASSWORD and COAST CLEAR plug in the same way.

**D1 — THE THIN META + LAZY LOGIC.** A cartridge is TWO files the console sees:
- `js/games/<id>/meta.js`: what the console reads BEFORE a match. It's PURE and tiny, with NO imports (the test fails on one): `DEFAULT_SETTINGS`,
  `OPTIONS`, `estimateMinutes`, `MUSIC` / `FINAL_MUSIC`, `MIN_PLAYERS` / `SOLO`, `BANNER_NAME`, `CHAT_CHIPS`, `chatLocked`, `NO_INTERCOM`,
  `LOOKS` (OC1) (`cartridge.js#META_KEYS`; a daily's `daily: { on }` is NOT in META_KEYS — dailies live in `config.js#DAILIES`). `games/registry.js` imports ONLY the metas at boot (`META`, `metaOf(id)`).
- `js/games/<id>/index.js` = THE CARTRIDGE: `export * from './meta.js'` plus `start`, `prepare`, `step`, `livePaths`, `finalRanks`, `finalScene`,
  `sealed`, `rematchSettings`, `daily.create`, `feats`, `createView`. It loads ON DEMAND (`registry.js#loadGame(id)`): the host's tap
  awaits it, every phone loads it during the walk inside (`room-city.js`, with the view's warm + the preload), and a refresh mid-match
  waits for it (`app.js` shows the walk inside or the boot screen, then the game; `room.js` watches its live paths once it lands).
- logic.js / index.js take the meta's values FROM meta.js: one source (the test compares them).
- PROOF: the title's static graph `node scripts/boot-bytes.mjs` went from 2,067 KB / 160 modules (297 KB of js/games) to 1,770 KB / 109 modules (Nov 11, FR7-A: 1,906 KB / 117 modules — re-measure with the same script)
  (25 KB: the two metas + the console's own game files). `tests/cartridge.test.mjs` fails on any game's logic in the boot graph.
  (`core/match-report.js` was never in the PHONE's boot graph: only `/api/report` + the stats import it, server-side.)

**THE PRELOAD BUDGET.** `preload({ settings, host })` runs on EVERY phone during the start's ~5 s (the lit sign + the walk inside; 3 s for a
same-game rematch). Keep it to ≤ ~1.5 MB (`cartridge.js#PRELOAD_BUDGET`): its sounds, its fonts, its FIRST content pool. The rest loads lazily.
The start never waits past its 5 s for a preload: the game shows when its own pieces are ready (its view says so itself, never the console).

**D12 — THE RULES.**
- Only `start` may be ASYNC. `step` is PURE + DETERMINISTIC (seeded RNG `core/rng.js` + the `now` it's given = serverNow). NEVER `Math.random()` /
  `Date.now()` in a step (host migration replays the same step: the same patch).
- `prepare` runs on the HOST only (every tick, idempotent); `preload` runs on EVERY phone (the budget above).
- A view never imports the city. The console PAUSES the city during a match (THE CITY PAUSE — the canvases freed); a game never knows about it.
- `finalRanks` of a 1-player match returns ONE row (the solo lane — D3).
- A result may carry per-player FEATS the SERVER replays for unlocks (`maxStreak`, `longShotWin`, `soloScore` …; `core/match-report.js`
  reads them with bounds). A client never writes an unlock.
- `finalScene(el, game, state)` = the game's podium BODY (D8: the console owns the FRAME: BACK TO THE ROOM, the XP box, already-yours / next
  unlock, THE CARD REVEAL). BUILT by OVERCLOCK (OC2 — `js/games/overclock/victory.js`: the neon-tube winner, the 2-1-3 podium on the slim
  cards via `leaderboard()`, the award chips, SOLO's score); a game whose body says WINNER hides the frame's own `.winner` line in its css.
  PRISM DROP's (PD-1 — `js/games/prism/victory.js`): THE WINNING BOARD (the winner's last published board, frozen) + one line, then the top 3 as
  slim cards; a name opens THE PLAYER PAGE (`profile/player-page.js#openPlayer`); `ACCENT '#8fd8ff'`; the console's sting.
- THE DAILY (D2) = a SOLO ROOM fed a server-picked DAY SET (THE DAILY MODULE picks the day's challenges + item ids SERVER-SIDE once a day: a
  seed + a server secret) — passed to `daily.create({ …, daySet })` (OC5). It is NEVER computable from the date alone; `daily.on` ships `false`.

**D9 — THE KIT.** The shared match pieces live in `js/games/kit/`, class prefix **`gk-`**:
- BUILT by OVERCLOCK pass 1 (OC1, Nov 5) — a NEUTRAL BASE a game skins through `--gk-*` custom properties (css/kit.css "THE KIT PIECES";
  OVERCLOCK's OVERDRIVE skin in css/overclock.css), its pure parts tested (tests/kit-oc1.test.mjs), the look at
  `tests/integration/kit-preview.html` (neutral) + `overclock-preview.html` (skinned):
  - `numpad.js` — THE NUMBER PAD: 3×4 glass keys ≥ 54 pt (1–9, ⌫, 0 + an optional `.` or `−`), a big confirm key (its label is the game's:
    LOCK IT IN / ENTER), the answer field with a cursor. NO input element anywhere — the system keyboard never opens. `numpadReduce` is pure.
  - `keyboard.js` — THE LETTER KEYBOARD: QWERTY 10 · 9 · 7 + ⌫, then GO; keys 54 pt tall, each key's hit area its whole cell (ten across a
    phone is ~36 pt wide — no dead gaps between keys).
  - `tach.js` — THE TACH TIMER: slanted segments that fill toward the red line on the clock the game passes (`now: serverNow` — required);
    the last 3 s white-hot (an opacity layer) + `tach.edge` (the screen's edges tint); `onTick('tick' | 'urgent' | 'up')` for its sounds.
  - `slam.js` — THE TITLE SLAM + 3-2-1: the name slams in on a slanted card with a motion-blur swipe, the rules under it, then 3 · 2 · 1 · GO —
    timed INSIDE the phase it's given (a late mount = settled, the right number). OC3: an optional `demo` (an element, or `{ el, destroy }`) — the
    game's own short looping rules DEMO under the rules (OVERCLOCK's PATTERN LOCK + MISSING LINK — `overclock/demos.js`); the card's time unchanged.
  - `answer.js` — THE ANSWER frame: the question bold white, the right answer a white-hot tile + a laser underline, YOUR PICK struck through
    in red when wrong; ✓ / ≈ / ✕ shapes on `--good` / `--close` (never colour alone); a slot for a challenge's own content.
- BUILT here (SHELL 2.0 B1):
  - `kit/ready.js#readyState`, THE READY HELPER ("everyone tapped"): connected players only, a min time, a dropped player never blocks, an
    optional max time; pure, so a director calls it.
  - `kit/night.js`, THE ROOM-NIGHT PATH (below).

**THE ROOM-NIGHT PATH (the game's memory of the night).** The path is `rooms/{CODE}/meta/used/{gameId}/{key}: true`, written by the HOST
through a step's `$room` side writes (`kit/night.js#markUsed(gameId, keys)`) and read with `usedOf(meta, gameId)` — at the start through
`start({ used })` (OC1: OVERCLOCK deals its whole match there, so every phone builds the same challenges from the stored deal, and each
challenge marks its keys as it opens — `js/games/overclock/deal.js`). It SURVIVES rematches
+ new games and is GONE when the room closes. GAME-SCOPED: a game writes only under its own id (the shared trivia pool is `trivia`). The
rules already allow it (a boolean under `meta/used/$game/$id`), so no rules change was needed. Bigger night data (a score, a list) → ask the
city chat first (a new rule).

**MUSIC BY MOOD.** `MUSIC: 'mood:evening'` (any of `late · morning · day · evening · party`) plays THAT mood's RADIO STATION on the server
clock: every phone in the room gets the same song at the same place (`audio/party-music.js#stationCue`), and the menu song plays until the
decks have loaded. The console already owns the unlock-on-tap + the one mute.

**PLAY NOW — A SOLO RUN IN ONE TAP (Nov 13, docs/harbor/passes/play-now.md).** A `SOLO: true` game's CARD (the dock's PLAY → THE GAMES SHELF →
its card; a skyline sign; the blade) offers PLAY NOW = `host.js#playSolo(gameId)`: THE SOLO ROOM (`room.js#createSoloRoom` — a private one-seat
room: `meta.settings.solo = { on, g }`, LOCKED once its one seat is taken (the rules refuse a player write into a locked room), its code 4 random
letters that are NOT a hush word (`core/room-logic.js#soloCode`) — never on screen / in the URL / rested / listed / pushed) → this phone its host +
online → the cartridge's ONE-PLAYER defaults (`soloSettings(meta)` = `cleanSettings(DEFAULT_SETTINGS, 1)` — PRISM DROP: SCORE RUSH, OVERCLOCK:
QUICK) → THE SOLO START (`core/room-show.js#START.solo`, ~2 s, the match id's leading `s` — every start in a solo room, PLAY AGAIN too). A cartridge
needs NOTHING new: its normal `start()` / podium run; the podium's foot reads PLAY AGAIN + BACK TO THE CITY through host.js's hub
(`globalThis.__nsPlayNow` — the console's `ui/final.js`). THE SOLO LANE below is unchanged (the streak + a small capped XP, never a counted play).
A game WITHOUT `SOLO` shows PLAY WITH FRIENDS (a normal room, the game picked) + "Needs 2+ players"; JAYWALK gets PLAY NOW by `SOLO: true` alone.
**TWO SOLO BUTTONS (PD-6, Nov 13 — the plan's `solo` list, exported as `SOLO_RUNS`: a capital like every meta export, beside the `SOLO` switch).**
(THE DROP B add-on, Ben Nov 13 10:17 pm: a card with a solo list draws EVERY button as the SAME plain white tube — `cardActions` → `equal` — no
pink "pre-selected" one; the players + the minutes are ONE plain line "SOLO · 2–8 PLAYERS · ABOUT 5 MIN", never two pills.)
A SOLO cartridge's `meta.js` may list `SOLO_RUNS = [{ mode, label, sub }]` (1–3; `label` ≤ 16, `sub` ≤ 24; each `mode` one ONE player can play —
`cleanSettings({ mode }, 1)` keeps it; checked by `checkCartridge`). THE GAME CARD draws ONE THE NEON TUBE per entry — the FIRST the pink MAIN, the
rest plain, the `sub` the small line under the label — then PLAY WITH FRIENDS (`core/room-logic.js#cardActions({ runs })` → `main` + `more`).
Each tube = `host.js#playSolo(game, { settings: { mode } })`, cleaned through `soloSettings(meta, want)`; a guest's name setup keeps the mode
(`setupSolo`); PLAY AGAIN replays the same settings. No list → the single PLAY NOW (OVERCLOCK). PRISM DROP: SCORE RUSH · ONE SONG + SURVIVAL ·
UNTIL YOU TOP OUT. A daily is never a card button. Tests: `play-now.test`, `cartridge.test`, `e2e-playnow.mjs` solo (both tubes, the modes).
**THE SOLO PODIUM (PD-6).** `ui/final.js` `.is-solo`: SOLO RUN is a heading (22 px, one line), the gaps 12, the foot at the screen's foot — the body,
the slim card + its score line fit above it with no MORE BELOW in Safari with its toolbars (390 / 402 / 430). The multiplayer podium is untouched
(pixel-identical). Under the score: ONE line of what the run PAID, from the SERVER's outcome only (`so` — docs/progression.md "THE SOLO LANE").
**THE SOLO FOOT + SHARE YOUR RUN (the owner's add-on, Nov 13 noon).** The console's podium (`ui/final.js`) gives a SOLO RUN its own foot: PLAY
NOW's room → PLAY AGAIN + BACK TO THE CITY; a ROOM OF ONE (the old "open a room and play alone") → PLAY AGAIN (the quick start) + BACK TO THE ROOM.
(FREEFALL FIX C — N2: a cartridge may also export **`shareOk(game, me)`** → `false` = NO SHARE on this podium — an unproven match, a refused row,
a missed start: no misleading card.) Both add **SHARE** when the cartridge exports **`shareRun(game, state)`** (optional; PRISM DROP + OVERCLOCK — a lazy `share.js`): it builds the card's
inputs from the result's PUBLIC fields through `js/games/kit/share-run.js#runCard` (the one gate — never a pid / uid / key / tag digits) and draws
its own MIDDLE (PRISM DROP: the published final board via `drawMini`, night tubes / the day's crayon; OVERCLOCK: the score) on the kit's 1080 × 1350
frame (the sign, the game + mode, the name, the result, the site) through `ctx2d` — ON THE PHONE, no server, no new /api call — then
`js/daily/share.js#sendShare` (the image + "My <GAME> run — <result> · https://neonspeakeasy.com" through the share sheet; no file sharing → the line +
the image saved). → 'shared' | 'saved' | 'copied' | 'none' | 'failed'. Tests: `tests/share-run.test.mjs`, `e2e-playnow.mjs` (solo + one), `shots.mjs
--scenes pn-share-night,pn-share-day,pn-share-oc,pn-share-oc-day` (the card at Messages size + full).


**THE SOLO LANE (D3) + THE GAME LOOK.** `SOLO: true` lets ONE player start it (`minPlayersOf` → 1). A room of one plays it end to end and
it counts for the STREAK + a SMALL, CAPPED XP (docs/profiles.md "THE SOLO LANE"). THE GAME LOOK (SHELL 2.0 B2 — ☰ → Settings → AUTO / DAY /
NIGHT, per device, any match, no lock: `games/kit/look.js` + `body[data-look]`) is the console's: a game draws NO switch of its own, it
reads the look LIVE (a change mid-game re-themes the screen at once). **THE EARLY DAY** (Dec 27): a daily row's `dayFrom` (THE PASSWORD: 4) = by AUTO its RUN alone is DAY from that hour on the phone's clock (`look.js#earlyDay`, until noon); everything else follows the sun. Right / close use the shared `--good` /
`--close` tokens (COLOUR-BLIND swaps them), never colour alone (docs/match-kit.md).

### What plugs where
| the game has… | it goes in | the console does |
| --- | --- | --- |
| options, defaults, minutes, music, banner name, chat chips, the chat lock, solo / min players | `meta.js` | reads it at boot (the GAMES sheet, the options sheet, the chat, the banner) |
| the rules, the director, the live paths, the ranks, the podium body, the seal, the rematch, the daily's create, feats | `index.js` (+ logic / director) | loads it on demand (`loadGame`) |
| its screen + stylesheet | `view.js` + `css/<id>.css` via `createView = lazyView(…)` | warms it during the walk inside, mounts it after |
| sounds / fonts / the first pool | `preload()` (≤ 1.5 MB) | calls it on every phone at the start, never waits past 5 s |
| what this room has seen tonight | `$room: markUsed(id, keys)` in a step | writes it with the step (host), clears it with the room |
| "everyone tapped" | `kit/ready.js#readyState` in the director | — |
| number pad · keyboard · tach timer · 3-2-1 · the answer frame | `js/games/kit/` (`gk-`, built in OC1) + a skin of `--gk-*` | — |
| unlock numbers | the result's FEATS | the SERVER replays + awards |
| its daily | `daily = { on: false, create, resumeKey }` | THE DAILY MODULE feeds it a server-picked day set (later) |

## END-SCREEN STANDARD A — THE FOOT IS THE CONSOLE's (CITY F, Nov 17 — the owner's pick; `Downloads\NEON\endscreen-standard-A.jpg`)
- **ONE foot for every game's end screen, built in `ui/final.js`** — a game builds NO button of its own under its `finalScene` (no PLAY AGAIN, no
  SHARE MY RUN — `tests/endscreen.test.mjs`). THE BAR: the screen's MAIN — solid, full width, ~66 pt, 12 px corners (never a pill), in the
  cartridge's `ACCENT` (the console's pink without one), its words dark where they read ≥ 4.5 : 1 on it, white otherwise (`core/fin-ink.js` — today
  all four accents take dark words). Under it the QUIET LINKS: an icon + a word, no box, a thin divider, ≥ 44 pt each (`data-press`; SHARE
  `data-gesture`). On a light podium (PRISM's paper) the frame's `--fin-cue` / `--fin-ico` give the links their ink.
- **SOLO** (PLAY NOW's solo room · a room of one): PLAY AGAIN (THE INSTANT AGAIN when the cartridge has `soloAgain`) · SHARE · CITY (a room of
  one: BACK TO THE ROOM). **A MATCH:** REMATCH — the host's tap = `host.js#rematch` (the same game + settings, everyone in); a guest's tap = THEIR
  VOTE (`rv/{uid}` = this match — the rules take it on the podium since CITY F; on older rules it waits on the phone and goes in once the room's
  ring is up) → the bar says WAITING FOR THE HOST + the votes, a second tap takes it back · BACK TO THE ROOM · SHARE (a game with `shareRun` — a
  match's run card too). The walk back KEEPS the votes (a vote counts only for `meta/back/m`). THE SHELL's ONE named exception to THE NEON TUBE.
- **THE RESULTS PLAQUES** (`profile/callouts.js`): a thin neon frame in the game's accent + an icon with meaning (a rising arrow · a globe · a
  laurel · a calendar); #1 WORLDWIDE alone is gold (a crown, a foil sweep + sparks once).

## THE END-SCREEN BOARD (FREEFALL F5B, Nov 27 — the owner's FINAL SHAPE; `js/ui/end-board.js`, prefix `eb-`)
ONE shared leaderboard block for the podium, **a per-game OPT-IN**: a cartridge exports `END_BOARD = { b: its board id, word: the score's
word, avg: true }` (THE CONTRACT's optional table — `games/contract.js`). `ui/final.js` then mounts the block (LAZY) under the game's body;
**a cartridge without it never loads the module — its end screen is exactly as it was** (NEON PAR, SLIPSTREAM, HOLD'EM).
- **ON (THE END-BOARD SWITCH-ON, Nov 27 — docs/games/passes/endboard.md):** FREEFALL (`freefall-solo`, FLOORS, AVG) · JAYWALK (`jaywalk-solo`,
  LANES, AVG) · HIGH RISE (`highrise-solo`, FLOORS, AVG — its stored average from Nov 27) · PRISM DROP (`prism-rush`, POINTS — `on(game)`:
  SCORE RUSH only) · OVERCLOCK (`overclock-quick`, POINTS — `on(game)`: a QUICK solo run + EVERY match — OC9, its 2-1-3 podium retired).
  EVERYONE TIED in a match (NOBODY SCORED too) = '=' in every place, no medals (OC9).
- **The optional pieces:** `on(game)` → false = not this match (the frame as it was) · `match: false` = solo only (no game uses it since OC9). A MATCH with the block on = the
  block IS the list (the console's own results list stays away). `.final.has-eb` folds the personal-best / world-rank plaques (the XP line stays).
  The values print in the BOARD's own format (`core/boards.js#fmtValue` — HIGH RISE's tower number → its floor); a 5+ character score column
  narrower (`.eb-list.is-wide`) so a 12-letter name stays whole.
- **The game's own look (the owner, Nov 27):** the block's accents = the game's (`--eb-acc` / `--eb-you` / `--eb-tick` ← the frame's `--fin` /
  `--fin-ink`); FREEFALL keeps F5C's pink (its FREE pink); PRISM DROP by day = its own day ink on the paper. Each game keeps its art, its bar, its
  SHARE + HOME; to fit 375 × 667 a game shrinks ITS hero / cause / spacing under 760 px tall — never the block's rows.
- **Look preview:** `tests/integration/endboard-preview.html?game=jaywalk|highrise|prism|overclock&mode=solo|match&look=…` (the real frame +
  body + block, a board fixture) — `shots.mjs --page … --probe "__ebEnd()"` prints each size's overflow.
- **SOLO (GLOBAL TOP 10 since THE FRIENDS FIX, Nov 29 — the last bullet of THE REBUILD):** the board's TOP 10 — everyone (the all-time top 100, ONE read a session) by default — under ONE header: the tick **☐ FRIENDS
  ONLY** (F5C — the owner, Nov 27: no "THE WORLD" heading; a drawn box + the words, no pill; a 44 pt tap area; unticked = everyone) that switches the rows to YOUR TABLE (`/api/profile` `table`, read only once
  ticked, kept). ONE remembered setting for every game (`localStorage ns:endb:fr`, wrapped). No friends yet → "NO FRIENDS YET", the world
  stays. Each row: the rank, the SLIM CARD (`ui/strip-board.js` — stills, THE LIVE LANE, THE YOU ROW's glow), BEST + AVG (the row's
  STORED average — `core/board-avg.js`: a dash under 5 runs). Not in the top 10 → ONE line under them: "YOU · 12TH · 88 FLOORS".
- **MATCH:** the frame's own rows (rank + score) — the TOP 3 as slim cards with each room-mate's stored AVG off their profile (`av` — the
  room's mirror: no read), "YOU · 5TH · 49 FLOORS" from 4th down; the body sets `data-podium="all"` so the console's own list stays away.
- **THE REBUILD (THE FREEFALL CITY PASS, Nov 28 — docs/harbor/passes/freefall-city.md; the owner's Nov 27 12:01 / 12:04 / 12:06 pm + 11:49 am
  entries; every game with the block gets it, FREEFALL F5C's S10 + S11 kept):**
  - **THE HEADER:** ONE row — **GLOBAL TOP 10** left, **☐ FRIENDS ONLY** right (ticked → **YOUR FRIENDS** — THE OLD REDS, Nov 29: the list is all of your table); a match: **THIS MATCH** left.
  - **THE PLACES:** 1 / 2 / 3 = THE DECO MEDALS (`ui/medal.js#rankMedal` — a shared place the same medal), a plain number from 4; the medal
    column only as wide as the medal (`--eb-mw`); your own row keeps THE YOU ROW's glow (the pink rank number is gone).
  - **THE FRIENDS WINDOW:** ticked → ALL of YOUR TABLE (you + every friend's best), scrolling INSIDE a window exactly three rows tall
    (`.eb-list.is-scroll` — `overscroll-behavior: contain`, the page never scrolls); soft fades top / bottom where more rows sit (`is-up` /
    `is-down` from the scroll position — a static mask); your row scrolled into view on open (one layout read); a re-read (S10's new best)
    WAITS while a finger is on the list (THE TAP WATCH); THE LIVE LANE holds (a row scrolled out = a still — its IntersectionObserver).
    **GLOBAL TOP 10 (THE FRIENDS FIX, Nov 29 — the owner):** the unticked list = the first ten of the SAME kept read (no new read), in the SAME
    window (`TOP` 3 rows in view, `TOP_GLOBAL` 10): YOU in the ten → in view on open; outside → the YOU line under the window; ≤ 3 rows → no scroll.
    The window keeps its own touchmoves (`stopPropagation` — a game whose root cancels them, FREEFALL's, never reaches it); the finger's lift = the
    TOUCH's end (a browser pan cancels the pointer early) and a re-read waits out the momentum too.
  - **THE DEAD BAND (THE FRIENDS FIX):** `shortBy` (PURE) + `fillScreen` + `.eb-full`: an iPhone home-screen app whose page stops short of the screen →
    the podium's screen runs to its real bottom (docs/harbor/passes/friends-fix.md).
  - **FILL THE SPACE:** `.final > .final-eb` GROWS into the frame's free room (`flex: 1 1 auto` + `container-type: size`); the rows are sized
    from it — `--eb-rh = clamp(46px, (100cqh − the header − the line − the gaps) / 3, 72px)` — the slim card, the medal, the BEST numeral all
    follow it; its floor = three 46-pt rows (375 × 667 never scrolls), its ceiling = three 72-pt rows; room past the ceiling is shared evenly
    over the game's body, the block and the foot (`.final.has-eb > :is(.final-body, .podium, .final-eb, .final-actions) { margin-top: auto }`).
  - **`soloCounts: false`** (the owner, Nov 27 11:49 am — ONE optional END_BOARD field, never a per-game case in end-board.js): a board that
    counts ROOM matches only (OVERCLOCK `overclock-quick`; PRISM DROP's counts solo runs since PRISM WRAP) → its SOLO podium keeps the block with **"THIS BOARD COUNTS
    ROOM MATCHES"** in the YOU line's place. The scoring rules unchanged.
  - **THE XP LINE AS THE FOOTER** (the frame, `ui/final.js` + `profile/callouts.js`): the XP is ONE small line pinned under SHARE · HOME
    (`.final-xp` — its 16 pt always kept: the foot's old bottom margin, so a late XP moves nothing) — the solo line ("+15 XP · SOLO RUN · 3 OF 4
    TODAY") or a match's "+42 XP · INSIDER · LEVEL 22 ›" (still the way to your card; the parts, the bar, the streak are THE END-OF-ROUND
    MOMENT's). Its 44-pt tap area never reaches past the frame's foot (a screen without a home indicator would scroll for it).
  - **`END_ACCENT`** (THE CONTRACT, optional — JAYWALK GOES RED): the END SCREEN's own colour when it is not the game's ACCENT — the frame's
    `--fin` (the bar, the block) reads `END_ACCENT` first; its NEON row (the end header + the result line) in the same red. JAYWALK =
    `#ff3344` (its sneaker mark's red; the text red `#ff4252` — ≥ 4.5 : 1 on the veil); its ACCENT `#ff4fc4` (the share card, the HUD) and HIGH
    RISE's pink unchanged.
  - **The look preview** now takes `?game=freefall` too (its stage + endLogo header) and a match's XP (`&noxp=1` = none); `__ebEnd()` adds `fxp`
    (the footer line), `rh` (the row height) and `free` (the room between the block and the foot).

## WHAT'S NEW — THE KIT's ONE-TIME "WHAT CHANGED" SHEET (FREEFALL MAGMA B, Dec 17 — `js/games/kit/whats-new.js`, prefix `gk-wn`; css/kit.css)
REUSABLE: `openWhatsNew({ game, date, title, lines, hero, onClose })` — the kicker "UPDATED · <date>" (the game's constant), the title,
short lines (a string or parts: strings + `{ b: 'BOLD' }`; 17 px and up — read unzoomed at a real iPhone's size), an optional HERO
(`hero(box)` draws a live picture into a fixed-height box and returns its stop(), called once when the sheet closes — a loop never runs
behind a closed sheet; the game owns reduced motion: one still frame), ONE pink GOT IT (THE SHEET + the .btn markup — a test page never takes
ui/components.js). SEEN PER GAME + UPDATE ID: `ns:wn:<game>` holds the last update id this phone saw (`wnSeen` · `wnMark` · `wnMemory(game,
id)` = a caller's `{ seen, mark }`); a NEW id shows it once more; storage that fails = SEEN (never a sheet at every visit), never a throw.
A LAZY chunk with its game's own module (FREEFALL: `whatsnew.js`, opened by the stage at a calm moment — never in a match, never mid-run).
Every test browser has seen FREEFALL's (`tests/integration/kit/puppeteer.mjs`). The next game's update: its own `whatsnew.js` + an id.

## THE PODIUM FRAME's rules for a body (FRIENDS B, Nov 8)
- **The list from 4th (B4):** the frame's results list starts at 4th — the body (a `finalScene` or the console's own podium) already shows 1st–3rd. A
  body that shows NO podium says so with `el.dataset.podium = 'none'` (OVERCLOCK's NOBODY SCORED) → the whole list; a body that shows EVERY place
  itself says `el.dataset.podium = 'all'` (HE4 — HOLD'EM's places + THE LEDGER as slim cards) → no list at all.
- **The score is in the line under each slim card** (`ui/strip-board.js`): the game's `note` on the left ("3 KO · 2 SENT · 1 BADGES"), the score at
  the right end in the number font — never over the card.
- **The music** waits for the frame; **the sound** — `OWN_VICTORY_SOUND`; **the colour** — `ACCENT` (the table above).

## THE DROP B — a daily row's `ownMusic`, a cartridge's async `share` + SHARE TODAY's section (Nov 13 2026 — docs/prism.md "THE DROP B")
- A DAILIES row may say **`ownMusic: true`** — the run plays its game's own songs in its view; the console's music stays silent (`app.js#musicFor`).
  THE DROP: PRISM DROP's day / night set by the phone's look.
- A judged cartridge's server **`share`** may be ASYNC and gets `{ record, day, startedAt, data, base, pid }` (`today { share }` awaits it) — THE
  DROP replays its finished run once there. Its phone half adds a `SECTIONS` entry in `js/daily/share-today.js` (`load` → `{ S, input, ok }`); a
  section painter may take extra modules through `input` (THE DROP: `P` = prism/board.js for its mini board). A daily with no painter still gets
  its name + its result line.
- The ticket: art in `ticket-art.js#TICKET_ART[key]`, its inks in **`TICKET_INK[key]`** `{ night, day, stamp? }` (THE ONE per-id table — the
  DAILY screen's `--tk0` / `--tkd` / `--tks`); a key with no row = the house pink.
- **THE SCHEDULED GO-LIVE** (docs/progression.md): a row that ships `on: false` opens from the day the owner schedules in /admin — no code edit.
- **A SOLO RUN PAUSES WHILE HIDDEN** (Ben's add-on): a cartridge may export PURE **`soloPause(game, { at })`** + **`soloResume(game, { now })`** →
  a game patch (or null). `host.js` calls them in a room of ONE on the host's own phone when its page hides / comes back (+ a paused run found on a
  visible page). PRISM DROP: `logic.js` — `pz` while paused, every clock shifted by the time away + a 3-2-1 (`rz`). A cartridge without them is
  untouched; a room of 2+ never pauses.

## THE DROP A — a third DAILY-ONLY cartridge + the plug-in's new optional pieces (Nov 13 2026 — docs/prism.md "THE DROP")
- `js/games/drop/` (DAILY_ONLY in `tests/cartridge.test.mjs`; its tube mark, its loader; `daily.on: false`): its `createView` wraps PRISM DROP's
  REAL view (`js/games/prism/view.js` — mounted with `state.drop` = THE DRIVER: the run's engine + clock, the recorder, checkpoints, pauses, the end).
  A game's view MAY offer such a mode for a daily — never a copy of the game.
- The server half's optional pieces (THE DAILY MODULE's generic path — docs/progression.md "THE DROP A"): `begin` · `stash` · async `resume` /
  `verify` (+ `pid`, `base`, `T`) · `abandoned` / `abandon`. THE DROP's judge (`drop/judge.js`) is THE DAILY KIT's with `checkpoint` / `ppause` /
  `pause` / `resume` + `bind(driver)` (THE ROOM WINS' pause carries the run's freshest chunk).
- **`tie({ record, startedAt }) → { t, at } | null`** (THE PASSWORD TIE-BREAK, Dec 15 — docs/password.md "THE TIE-BREAK"): a daily whose score
  ties often names its TIE TIME (ms, lower first — from the SERVER's own stamps) and its finish stamp; the day's lists then order by it
  (`js/core/tie-order.js`) and YOUR TABLE never shares its places. THE PASSWORD + COAST CLEAR have one; a daily that packs its tie rule into its score needs none.
  THE PLAYERS' PASS (Dec 15) added two optional flags beside it: **`tieData: true`** = the hook needs the day's data (`load(day)` — COAST CLEAR's
  board, to replay the record: `tie({ record, startedAt, data })`); every caller hands it in (the finish paths their own `data`, `today` +
  THE REBUILD through `api/_lib/every.js#tieDataOf` / `#tieKeyOn`) · **`tieShow: true`** = EVERYONE's rows carry the time too, for the row line
  (THE PASSWORD's "9 GUESSES · 3:09" — its meta's `rowLine(score, t)`, which `screens/daily.js#resultEl` uses when a row has a `t`).

## THE RULES FROM CLAUDE.md (moved Nov 13)

THE CLAUDE.md DIET (FR7 FIXES C, Nov 13): CLAUDE.md keeps ONE line per rule with a pointer here; the full text it held for this area
is below, VERBATIM (as of `48e3e157`). New detail goes in the sections above, not back into CLAUDE.md.

### The doc table row

| `docs/cartridge.md` | **THE CARTRIDGE PLUG** (LOBBY 2.0 B) + **THE CONTRACT** (SHELL 2.0 B1 — the thin meta + the lazy cartridge, the preload budget, the kit, READY, the night path, mood music, the solo lane, "what plugs where"): what a game EXPORTS + what the console GIVES it (`js/games/cartridge.js` — checked by `tests/cartridge.test.mjs`): `start({ now })` = the match begins after the walk inside, its own chat lock, banner name, preload, the DAILY plug-in (ships OFF) — the console never names a game |

### THE CONTRACT (SHELL 2.0 B1)

- **THE CONTRACT (SHELL 2.0 B1 — docs/cartridge.md):** a game = `meta.js` (PURE, no imports — the console reads it at boot: options, minutes,
  music, banner, chat lock, SOLO) + its cartridge `index.js`, loaded ON DEMAND (`games/registry.js#loadGame` — never a static game import:
  `tests/cartridge.test.mjs` checks the boot graph, `node scripts/boot-bytes.mjs`); only `start` is async, `step` pure + seeded; `prepare` host-only,
  `preload` every phone ≤ 1.5 MB; the kit in `js/games/kit/` (prefix `gk-`, READY = `kit/ready.js`); the night's memory = `meta/used/{gameId}`
  (`kit/night.js`); `MUSIC: 'mood:<mood>'` = that station in sync; `SOLO: true` → THE SOLO LANE (the streak + a small capped XP, never a win);
  THE GAME LOOK = `body[data-look]` (`kit/look.js` — ☰ → Settings, per device, any match, NO lock: games read it LIVE, draw no switch of their own).
  AUTO = DAY from the REAL SUNRISE to the REAL SUNSET (THE SMALL FIXES PASS, Dec 12 — `kit/look.js#sunUpNow`: the sun's upper edge above −0.833°,
  `core/sky.js`'s own sun at the phone's zone; sky.js unreachable → the phone's clock, day 7 am – 5 pm, never always-day; `tests/look-sun.test.mjs`).

### A game's podium music

- **A game's podium music:** `FINAL_MUSIC` in its index.js (HIGH STAKES: `victory1` = victory.mp3); default the victory playlist.

## FIXES R2 (Nov 15) — READY FOR JAYWALK (THE REVIEW B1 + B2 T5 → T1 → T2 → T3)
- **T5 — the boot cap back:** `js/games/cartridge.js` = the five console readers only (`minPlayersOf`, `chipsOf`, `looksOf`, `lookLockOf`,
  `rematchSettingsOf`) + `LOOK_VALUES` + `frameProblems` (T3); the tables (`REQUIRED`, `OPTIONAL`, `START_ARGS`, `DAILY`, `META_KEYS`,
  `PRELOAD_BUDGET`) and `checkCartridge` moved to **`js/games/contract.js`** — out of the boot graph. `js/games` at boot **35.0 → 26.2 KB**; the
  cap in `tests/cartridge.test.mjs` LOWERED 36 → 30 KB (JAYWALK's meta fits with no named raise).
- **T1 — ONE REGISTRATION CROSS-CHECK** (`tests/registration.test.mjs`): for every playable game, its row in each place — the GAMES row (name,
  theme, tag, blurb), registry META + its loader, MARKS, help RULES + its tab, the tile (game-art ART), the theme (`css/base.css`), its boards,
  STANDINGS or DEALER_GAMES, **SOLO ↔ SOLO_OK**, **PROOF_TREES ↔ PROOF_NODE_LIST**, **livePaths nodes ⊂ ALL_PLAYER_NODES ∪ NEW_PLAYER_NODES**
  (HOLD'EM's `holdem` = a server-written table, named in the test), the smoke start, THE PER-GAME BUDGET, the preload graph, the contract on its meta.
- **T2 — what the console reads, written down:** OPTIONAL now lists `NO_INTERCOM`, `cleanSettings`, `endGame` + `endGameLine`, `soloPause` +
  `soloResume`, `shareRun` (all read already — nothing new). **THE GAME FRAME** — the fields of `game` the console reads: `id`, `matchId`,
  `participants`, `phase` (required at the start — T3), `phaseStartAt`, `unseal`, `go`, `phase === 'final'` (the podium); PRISM's `pz` by name in
  host.js (a known exception). **THE 3 S RULE** (host.js#tick): a step whose patch leaves `phase` + `phaseStartAt` (+ `unseal`) alone is the SAME
  in-flight signature — it lands at most once per 3 s; a director that must write faster moves `phaseStartAt` (or a phase) with each step.
- **T3 — a game that can't start fails LOUDLY at the start:** `host.js#startGameNow` checks the start()'s game against THE GAME FRAME
  (`cartridge.js#frameProblems`: id = the picked game, the matchId host.js passed, participants, a phase) before ANY write → the stamp taken
  down, COULD NOT START, a `cartridge` error report — never a broken match on every phone. On localhost `registry.js#loadGame` runs
  `checkCartridge` and names the gaps in the console.

## THE FROZEN CONTRACT (FIXES R2 — THE REVIEW B1 option (b) "keep compatible", the owner Nov 15)
- **ONE list:** `config.js#FROZEN_IDS` = the GAMES rows not playable, not being built (`preview`), not a daily — derived, nothing to edit; a game
  that comes back (`playable: true`) leaves it by itself. The whole-tree tests read it (`shell.test`, `lazy-import.test`, `audio-hush.test` — it
  named only 7 of the 10 —, `cartridge.test` EXEMPT, the harbor `cartridge` group).
- **Never loaded:** `registry.js#loadGame` returns null for a frozen id (the emulators' `&frozen=1` loads one on purpose). Before, a host who
  flipped the flag in devtools could run a frozen game and every guest phone mounted its view.
- **Kept:** each frozen game's pure `logic.js` + `director.js` stay importable and their whole-match sims green. **Not maintained:** their views
  (each `view.js` says so on its first line), CSS, help, E2Es + previews — the 7 E2Es, 6 previews + 3 probes PARKED in
  `tests/integration/parked/` (its README says how a game comes back).
- **The room's side nodes** (`room.js#clearSideNodes`, 6 of 8 frozen-only): removed in ONE round trip (all at once) — they went one after another
  on every room open. Not one multi-path update: that write is atomic, one path the live rules refuse would take the rest down.
- **Left for later (noted):** the `/api` suite's CIPHER fixture (`server.test.mjs`, `e2e-profiles.mjs`) → a playable game — about a day; the 882
  frozen rule lines stay (THE REVIEW's LEAVE ALONE — an older phone's start clears every node).

## JAYWALK H1 (Nov 16 2026) — A GAME BEING BUILT AGAIN (docs/jaywalk.md; docs/games/passes/jaywalk-h1.md)
- `tests/cartridge.test.mjs#BUILDING = ['jaywalk']`; its GAMES row `playable: false` + `preview: true`. **No meta at boot** while it is being built
  (HE3's pattern — THE BOOT BUDGET is at 310 / 310 modules; the go-live pass adds it with a named raise): `metaOf(id)` falls back to the loaded cartridge.
- **`tests/registration.test.mjs` checks a `preview` row in the SAME places**, minus ONE named list — `JAYWALK_WAITS` (`meta` → the go-live pass ·
  `help` + `boards` → H3 · `art` → the go-live pass (H2: a boot file — the boot is at its limit) · `smoke` → H4). A wait whose place is registered fails (take it off the list); a PLAYABLE game with a wait
  left fails — the go-live pass must empty it. The next game being built gets its own list in `WAITS`.
- A reported game being built is in `STANDINGS` + `SOLO_OK` + `PROOF_TREES` from its first pass (the server still refuses it until its row is
  playable — `api/report.js#reportableGame`); `tests/profiles.test.mjs` walks every non-dealer GAMES row (its `finalGame` fixture: tests/fixtures/finals.mjs).
- The per-game budget gets a NEW line for it (`tests/integration/game-budget.json`); `scripts/build-preload-graph.mjs#CARTRIDGES` = playable + being built.
- **THE BOOT BYTES are at their limit too** (6,499.99 of 6,500 KB after H1): JAYWALK's sign reads its own GAMES row now, so the stand-in row in
  `title-taps.js` went; the next pass that adds a byte to a boot file needs a named raise of `boot-budget.json#moduleKB` (or a trim).


## JAYWALK H4 (Nov 16 2026) — a real-time match on the proof nodes (docs/jaywalk.md "THE MATCH")
- **A game whose proof IS its live data:** `livePaths = { runs: jw/{matchId} }` — every player's own node (GO, the stamped hop-log
  chunks, the end, the call) is mirrored to every phone: the ghosts, the live order, the director's end and the server's replay all
  read the same nodes. The call lives on the caller's own node (`k`) — no call node, no registry entry.
- **A match's course is not in `start()`'s game** (`seed: ''`): the director's first step (`count → play`) writes it once THE FIRST GO
  has landed (THE 3 S RULE: the patch moves the phase). A game with NO options exports `DEFAULT_SETTINGS {}` + `OPTIONS []`.
- **`AGAIN_LABEL`** is optional and JAYWALK no longer sets it (PLAY AGAIN everywhere); `nightBonus` = the call's game-night points.
- **`host.js#startGameNow`:** `prevM` (the match whose proof a re-start keeps) is read BEFORE the start's stamp clears `meta/back`.
- `JAYWALK_WAITS`: `meta` · `help` · `art` → the go-live pass (`smoke` done: the smoke row starts it on a page that asks).

## JAYWALK H3 (Nov 16 2026) — THE INSTANT AGAIN + three small optional pieces (docs/jaywalk.md "THE SOLO GAME")
- **THE INSTANT AGAIN** (`js/games/kit/again.js` — a lazy chunk the solo podium loads): a cartridge that exports PURE
  **`soloAgain(game, { matchId, now })`** → the NEXT solo run's game (THE GAME FRAME: its own match id, a phase — `play` at once) gets its
  solo podium's first button with NO walk inside: ONE room update swaps the finished match for the new one (`game`, `meta/go` + `meta/back`
  cleared, the last match's player nodes wiped — its PROOF nodes kept, the last `KEEP_RUNS` 4), the new game carries no `go`, so
  `core/room-show.js#startShow` has nothing to show and `app.js` routes straight to `game:<id>:<newMatchId>` (the view remounts — a view
  that wants to stay warm reads `globalThis.__nsAgainAt`, set right before the update). Every run is its OWN match: its own id, proof,
  night record (`host.js#roomPatch` at its `final`) and report (`app.js` queues it at `final` as ever). Only in a room of ONE where this
  phone is the host. Anything it can't do → the console's PLAY AGAIN (`host.js#rematch`, THE SOLO START). `frameProblems` checks the new
  game like a start's. No boot file was touched: the chunk reads only exports the boot graph already has.
- **`AGAIN_LABEL`** (meta — `META_KEYS`): that button's word (default PLAY AGAIN; 4–14 capitals — `checkCartridge`). JAYWALK: HOP AGAIN.
- **THE HELP HUB**: a game BEING BUILT has no RULES in `ui/help.js` (a boot file); its cartridge may register its HOW TO PLAY body —
  `globalThis.__nsHelp[id] = () => [nodes]` — and the shared sheet shows it (☰ → HOW TO PLAY in its match, its card's link), its tab the
  first two letters of its name. The go-live pass moves the content into `ui/help.js` (`JAYWALK_WAITS.help`).
- **A game with no tile** (`ui/game-art.js` — a boot file): THE GAME CARD shows its neon mark in the art's place (`.nd-pv-mark`).
- **EVERY GAME CARD's TILE = ITS NEON MARK** (THE LEGENDS PASS, Dec 10 — the owner): the 120-pt tile (`ui/game-art.js`) of every playable game is its
  `core/marks.js#MARKS` mark lit on the game's own dark tile — built like SIDEWAYS': a radial dark ground, ONE glow under each tube, the mark's own tube
  width, centred on the mark's box (`markTile` + `MARK_TILES` — HOLD'EM's felt green, PRISM DROP's night blue, OVERCLOCK's warm dark). HOLD'EM's baked
  casino picture (HE10 — `assets/holdem/tile.webp`, its builder + scene page) + PRISM DROP's / OVERCLOCK's older SVG scenes are retired. Where it shows:
  THE GAME CARD sheet only (PLAY → a game; `title-taps.js`); the PLAY shelf, PICK A GAME + HOW TO PLAY's tabs wear the mark icon (`ui/mark-svg.js`).
- **ONE ICON PER GAME (Nov 27 — THE END-BOARD SWITCH-ON):** every SMALL game icon is the game's NEON MARK (`ui/mark-svg.js#markSvg` ← `core/marks.js#markFor`):
  the PLAY shelf, the room's PICK A GAME, HOW TO PLAY's tabs. `ui/game-art.js`'s poster tiles = the BIG art only: THE GAME CARD sheet's 120-pt tile.
- **THE OWNER'S LIVE TEST reaches PLAY NOW** (HE8 + H3): on the owner's phone a `preview` game is also on the title's PLAY shelf
  (`JAYWALK · TEST`) and its skyline sign opens its card (`title-taps.js` — `isOwnerTest`; it loads the cartridge first: no meta at boot).
  The server's side: `api/report.js#reportableGame(id, uid)` counts a `preview` game for `ADMIN_PIDS` alone.
- **A server-replayed solo result**: a cartridge whose solo run has a proof the server can replay (JAYWALK's `jw` node) is counted from
  THAT on both report paths — the room's `game.results` are never read (`api/report.js` — `jwSolo`); `core/match-report.js#QUICK_SOLO`
  lists the games whose solo runs THE 45 s GAP never holds back.

## JAYWALK — THE GO-LIVE PASS (Nov 17 2026 — docs/games/passes/jaywalk-golive.md): the second game through the whole road
- **THE ONE SWITCH**: the GAMES row `playable: true`, `preview` removed — everything keyed on `g.playable` followed by itself (the shelf without
  `· TEST`, the room's game list, PLAY NOW, the sign's tap → its card, `api/report.js#reportableGame` counting everyone, THE BOARD's catalog, the
  weekly goal's featured-game pool — this week's goal "Win 3 matches" unchanged).
- **WHAT A PLAYABLE GAME OWES THE BOOT** (`tests/registration.test.mjs` — `JAYWALK_WAITS` empty): its thin meta in `registry.js#META`, its
  `ui/help.js` RULES + TAB (a game's help may carry `pics` — one small drawing a line, `.help-pics` in components.css), its `ui/game-art.js` tile;
  + its tab on THE BOARD (`board/view.js#TABS` — a new `boardtab` place in the cross-check). THE BOOT BUDGET never raised.
- **Kept for the NEXT game being built**: `config.js#isPlayable`'s preview branch + `isOwnerTest`, `api/report.js`'s owner's-test branch (pinned
  generically in server.test — the row flipped back in-process), `ui/help.js#hub`, `registration.test.mjs`'s BUILDING check + waits list.

## THE ONE META MODULE (CITY PART 1, Nov 20 — the boot's module slots; a STANDING RULE)
**Every PLAYABLE game's boot meta is ONE ROW in `js/games/metas.js`** — the only game data in the boot graph (`registry.js` reads `META`).
A game's own `meta.js` is a one-line re-export of its row (`import { META } from '../metas.js'; export const { … } = META.<id>;`), so its
cartridge, `core/` and the server import it exactly as before — the same names + values (checked against the old files at the move).
**A NEW GAME = A ROW** (+ its one-line `meta.js`), never a new boot module. PURE: `metas.js` imports nothing. THE STALE-MODULE RULE holds: no
lazy chunk imports a boot module for a NEW export — a new game's row is data in the same module (a phone on an older boot has no row for it,
and its registry can't offer the game either).
The boot before → after (no budget raised): 308 → 304 of 310 modules; the js/games-at-boot line 29.5 → 25.0 of 30 KB.
Tests: `tests/cartridge.test.mjs` "THE THIN META" (the registry's statics = `./metas.js` alone; a row per playable game; each meta.js = its
row) · the tests that read a meta's source read its row.

### THE OLD METAS' NOTES (moved verbatim from each `meta.js` at the move — CITY PART 1)
- **overclock** — OVERCLOCK — THE THIN META (docs/cartridge.md D1): what the console reads before a match. PURE + tiny (in the boot graph). THE TIMINGS ARE THE OWNER's (Nov 4) — never change them; tests/overclock-oc1.test.mjs pins every one. the EVENING station (OC1 — docs/overclock.md); audio/music/overclock.mp3 stays, unused NIGHT only (the OVERDRIVE skin) — a DAY skin later = ['day', 'night'] FRIENDS B — the END SCREEN in OVERDRIVE's molten orange (the console frame's main tube); the body's fanfare is the winner sound (B2: the console's sting skipped — no double sound) no chat for a participant the whole match, until the podium (the owner, Nov 5); no CHAT_CHIPS */ the round's ranking, then the race (ROUND_STAGE_MS before the end it becomes the leaderboard)
- **prism** — PRISM DROP — THE THIN META (docs/cartridge.md): what the console reads at boot. PURE + tiny; logic.js + index.js take these from here. (PD-2 — THE SOLO LANE: one player may start SCORE RUSH or SURVIVAL; BATTLE needs 2 — cleanSettings(s, players)) (PD-6: the card's solo tubes — THE DROP stays a daily) (PD-1: the podium frame's tube in PRISM's spectral cyan) players (optional): one player never plays BATTLE (→ SCORE RUSH) */ THE CARTRIDGE PLUG — the chat's lock: shut while your board is in play (count + play), open once you're out or watching */ (the songs are the music)
- **holdem** — HOLD'EM — THE THIN META (docs/cartridge.md D1): what the console reads before a match. PURE + tiny, no imports. HE3 (Nov 10 2026): the owner's decisions — docs/games/plan.md "HE3". PLAY CHIPS ONLY: no money words anywhere ("CASH" is only the mode's name). the LATE station — a card room after dark (MUSIC BY MOOD: every phone the same song on the server clock) NEON CASINO's gold (the podium frame's main tube); HOLD'EM's 3 skins (HE5–HE6) replace day / night: NIGHT only, the setting shows LOCKED HE5 — ONE winner sound: HOLD'EM plays its own CHAMPION at the tournament's end (sfx.js) — the console's podium sting is skipped the chat stays open the whole match (HE3 — the owner): its quick replies never locked — a card table talks */ FR7 FIXES A — END GAME (decision 5): the confirm's line from the public table (m/mode · m/hands · m/ended) — index.js#endGame (SPEED only matters for a TOURNAMENT: the sheet's `when` reads the player count only, so CASH shows it with the hint — and ignores it)  THE LENGTH STUDY's medians (docs/holdem.md) by the connected count (HE10 — A45: heads-up runs about half an 8-player table); no count (the title's sign) → 6–8 players. CASH has no end time — "OPEN".  (no SOLO, no bots in v1)
- **jaywalk** — JAYWALK — THE THIN META (H1 — docs/jaywalk.md; docs/cartridge.md D1): what the console reads before a match. PURE + tiny, no imports. PLAYABLE since THE GO-LIVE PASS (Nov 17): config.js GAMES row `playable: true` — this meta joins the boot (registry.js#META). ONE LIFE EVERYWHERE (H4 — the owner, Nov 16): one hit = out, in every mode — the lives option is GONE; the game has no options (one player may start it: SOLO ENDLESS — no speed-up, no end; PLAY NOW comes by this flag alone once it is playable) the EVENING station (MUSIC BY MOOD: every phone the same song on the server clock) — its own mix: H6 (H5B — THE DAY LOOK is built: BOTH looks. The console's GAME LOOK setting (☰ → Settings: AUTO · DAY · NIGHT — per phone, AUTO = the real sun) paints `body[data-look]`; the views read it LIVE. H3's night-only lock is lifted: docs/cartridge.md LOOKS) (H4 — the owner: PLAY AGAIN everywhere — the console's own word; H3's AGAIN_LABEL 'HOP AGAIN' is gone) H3 — its end screen names how you went OUT: never the console's winner sting over it (its own sound = NEW BEST's, victory.js) H3 — the end screen's colour (the frame's main tube): the signs' pink a match ends when the last player is out — THE MOTHERSHIP (~6 min) takes whoever is left (rare) */ THE CARTRIDGE PLUG — the chat's lock: shut while you are hopping (count + play), open once your run has ended or you are watching */ DAILY A — the daily's score (lanes × 100000 + the tick's tie-break — core/daily-best.js#jwScore) as a line */
- **freefall** — FREEFALL (F4A — BEING BUILT, HIDDEN: a `preview` GAMES row — the owner's live test only; its row in THE ONE META MODULE: SOLO, both looks, no options, no controller mark; solo only until F4B's match — docs/freefall.md "THE CARTRIDGE"; what it waits for: `tests/registration.test.mjs#FREEFALL_WAITS`).
- **highrise** — HIGH RISE — THE THIN META (docs/highrise.md "THE CARTRIDGE"; docs/cartridge.md D1). PURE, no imports; at boot since THE GO-LIVE. (index.js#musicFor picks by look; this = the podium's + the fallback) the chat's lock: shut while you drop slabs, open once your run ended (its `e`) or you watch */

## THE CONTROLLER MARK (THE CITY POLISH PASS, Nov 24 — the owner's 7:20 pm entry)
A game whose view wires a gamepad (`games/kit/gamepad.js#wirePad`) sets `CONTROLLER: true` in its ROW of `js/games/metas.js` — the PLAY sheet
shows THE ONE mark (`ui/components.js` ICONS.pad) after its name + on its GAME CARD's meta line, and the sheet's footer its legend. No per-game
code in the city; `tests/city-polish.test.mjs` refuses the flag on a game with no wirePad (JAYWALK on; HIGH RISE's own chat sets its flag;
SIDEWAYS P4B on — its pad wired in its stage, the kit's HOLD channel).

## THE RULES FROM CLAUDE.md (moved Nov 25 — THE HOUSEKEEPING PASS, THE CLAUDE.md TRIM: the text CLAUDE.md held, verbatim)
- A cartridge's module graph is preloaded (`js/games/preload.js` + the GENERATED `preload-graph.js` — `node scripts/build-preload-graph.mjs` after a game's imports change) — only the room's PICKED game (`room-city.js#pickedGame`); THE PER-GAME BUDGET (`tests/integration/game-budget.json`) counts THE GAME ALONE (THE FIX PASS M2 — the city has THE BOOT BUDGET): jaywalk 44 / 529 KB of 52 / 610, highrise 41 / 483 of 48 / 560; THE BOOT: 305 of 310 modules, `js/games` at boot 28 of 30 KB, the bytes ~12 KB under the line.
- THE GAMES LIST ORDER (CITY H2): most DIFFERENT players in 14 days first, a game's first 14 days on top + NEW (`core/game-order.js`); worked once a streak day, the ORDER only in the cached ?live=1 → docs/progression.md.
- THE END NEON (CITY PART 2): every end screen's header (`<GAME> · SOLO / MATCH`, the name in its sign's colours) + result line (the accent; a win GOLD) through ONE builder (`ui/fin-neon.js`; ONE row per game: `metas.js` NEON) → docs/match-kit.md.
- GAME VOTES (CITY PART 2): a guest's vote = `rooms/{CODE}/gv/{uid}` { g, at } (lobby only, suggestions — the host picks; MOST WANTED = one tap); the start clears them in its OWN write → docs/data-model.md.
- THE ONE META MODULE (CITY PART 1): every playable game's boot meta = ONE ROW in `js/games/metas.js`; its `meta.js` re-exports the row — a new game = a row, never a boot module; `CONTROLLER: true` (a wired pad) = THE CONTROLLER MARK → docs/cartridge.md.
- THE CONTRACT: a game = ONE ROW in `metas.js` + its one-line `meta.js` + its cartridge `index.js` loaded ON DEMAND (`games/registry.js#loadGame` — never a static
  game import); `preload` ≤ 1.5 MB; the kit in `js/games/kit/` (prefix `gk-`) → docs/cartridge.md (moved).

## PRISM WRAP (Nov 30) — `warmShare(game, state)`
An optional export beside `shareRun`: the podium's SHARE card BUILT BEFORE THE TAP. `ui/final.js` calls it on an idle moment 1.5 s into the podium (only where
SHARE shows); the kit does the rest (`kit/share-run.js#warmRunCard` — one card kept, by what it shows; `shareRunCard` at the tap sends it at once, YOUR CARD the
fallback). PRISM DROP + OVERCLOCK use it; a cartridge that warms its own body's card needs none. `tests/integration/share-tap.mjs` proves the tap.

## THE RULES FROM CLAUDE.md (moved Dec 9 — SIDEWAYS FIX B, THE CLAUDE.md TRIM)
The lines CLAUDE.md held for this area until Dec 9, word for word (CLAUDE.md keeps ONE short line + a pointer here — back under its 36 KB target).

- A game's podium sound = `OWN_VICTORY_SOUND` (its body plays its own) or the console's victory playlist (`FINAL_MUSIC` only in two frozen games); THE GAME LOOK = `body[data-look]` (`kit/look.js`) — games read it LIVE, no switch of their own.
- A cartridge's module graph is preloaded (`js/games/preload.js` + the GENERATED `preload-graph.js` — `node scripts/build-preload-graph.mjs` after a game's imports change); THE PER-GAME BUDGET (`tests/integration/game-budget.json`) counts THE GAME ALONE; THE BOOT's numbers → docs/cartridge.md (moved Nov 25).
