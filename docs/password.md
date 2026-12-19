# THE PASSWORD — a daily, server-judged Wordle-type (PW1 + PW2, Nov 7 2026 — ships OFF)

The owner's decisions: `docs/games/plan.md` (PW1, PW2 + the end screen's ADD-ON). The contract it plugs into: `docs/cartridge.md` (THE DAILY PLUG-IN, D2).
THE DAILY MODULE (a later pass) opens it once a day, owns the banner, the pause, the RESUME chip, the rankings and the streak hooks; until THE
SWITCH-OVER (the repo private first) `daily.on` is `false`, the server answers it only under `DAILY_TEST=1`, and the game is reachable only through
its preview + its E2E. **Two doors in a row — THE FRONT DOOR, then THE BACK ROOM — each a 5-letter word, 6 guesses each; missing the front door ends
the run.** Score = (2 − doors) × 100 + guesses used (a clean crack 2…12, lower is better), the time breaks a tie — **THE TIE-BREAK** (Dec 15, below):
the FASTER RUN by the server's own stamps, then the earlier finish, then the pid; ONE order on EVERYONE · TODAY, YOUR TABLE, SHOW ALL, the ticket.

| file | what |
| --- | --- |
| `js/games/password/meta.js` | THE THIN META (pure, no imports): the constants (5 letters · 2 doors · 6 guesses · the door names), SOLO, MIN_PLAYERS 1, BANNER_NAME, `chatLocked` → false, `PW_EPOCH` (the share line's day 1 — set it at THE SWITCH-OVER) |
| `js/games/password/logic.js` | THE RULES, pure — the server imports it: `judge` (Wordle's duplicate-letter rule), the run, `serverGuess` / `applyGuess`, `runView`, `scoreOf` / `resultOf`, `replay` (the server's check), `keyStates`; PW2: `headline` (WELCOME IN · LOCKED OUT), `doorState` / `doorLine` (the drawn doors), `guessesLine` / `failLine`, `fmtTime` / `fmtClock`, `msToTurn` (to 4 am Eastern), `dayNumber` + `shareLine` |
| `js/games/password/daily.js` | THE DAILY PLUG-IN: `daily = { on: false, create, resumeKey, result, replay, problems }` — a day set carries NO words (`{ v: 1, day }`) |
| `js/games/password/index.js` | THE CARTRIDGE (the contract's every REQUIRED piece; a room match never starts — `playable: false`); PW2: `musicFor` — the station follows the look (DAY = `mood:day`, NIGHT = `mood:evening`) |
| `js/games/password/judge.js` | THE JUDGE on the phone: start / guess / finish through `/api/daily` (js/profile/api.js — no socket), `canType` = the pre-check against the public data/words/valid-5.json |
| `js/games/password/view.js` + `css/password.css` | THE SCREEN (below; LOOK PASS 1 — "THE NEW LOOK"): the scene, the name plate, the door row, THE PANEL of glass tiles, THE BRASS KEYPAD, the flips / shake, THE DOOR REVEAL, THE END SCREEN; `window.__password` = the test hook |
| `js/games/password/doors.js` | THE DOOR ROW (PW2's drawn doors; LOOK PASS 1: two dark-glass INDICATORS in brass bezels — a round lamp + the name + one line — round the centre piece: the peephole / the vault wheel), four states |
| `js/games/password/scene.js` · `art.js` (GENERATED) · `assets/password/` | LOOK PASS 1 — THE SCENE: the rendered backdrop (stage × look, + the WIDE pictures for a desktop), decoded before shown · the pictures' manifest (`scripts/password-render/pw_pack.py`) · the pictures |
| `js/games/password/keypad.js` · `letters.js` | LOOK PASS 1 — THE BRASS KEYPAD (THE PASSWORD's own; the kit keyboard's API + hooks) · THE LETTERS ON THE GLASS (each tile's letter painted on its own 3x canvas — no layout in play) |
| `scripts/password-render/` | LOOK PASS 1 — THE RENDER RIG (Blender, offline — "THE RENDER RIG" below) |
| `js/games/password/sfx.js` + `audio/sfx/password/` + `scripts/build-pw-sfx.py` | THE SOUNDS (PW2): 11 files, mono 96 kbps (83 KB), on the console's SFX bus; the import from the dailies chat's Grok set |
| `js/games/password/share.js` | THE SHARE CARD (PW2): a 1080 × 1350 canvas in the look on screen + the one line, through the share sheet; the fallbacks |
| `js/fx/pw-cards.js` + `pw-specs.js` · `assets/vault/pw/` · `scripts/build-pw-cards.mjs` · `art/pw-cards/src/` | THE CARD's motion + its data · the art (1280 × 720 webp) · the build · Grok's master (a copy) |
| `api/_lib/pw.js` | THE SERVER's cartridge (`core/daily.js#registerDaily`, `judged: true`): the list, the spelling check, `judge` (one guess inside a transaction), `resume`, `verify` from the record; PW2: `flags` (crack / safe from the record → the award engine), `SAFE_GUESSES` 6 |
| `api/_lib/pw-day.js` | THE SECRET SCHEDULE: the day's two words from the pepper (an HMAC-keyed shuffle per cycle; two a day; no repeat until the list is used up) |
| `api/_data/pw/answers.json` + `valid-5.json` | THE ANSWER LIST (server-only — never served; ships with api/daily.js through vercel.json `includeFiles`) + the server's copy of the spelling list |
| `scripts/pw-words/` · `scripts/sim-password.mjs` | the list build (`build.mjs`), the blocklists, THE REVIEWER's cuts · THE SAFECRACKER SIMULATION (PW2) |
| `js/games/kit/keyboard.js` + `css/kit.css` "THE KEYS' MARKS" | the kit hook: `setKeyStates`, the drawn delete icon (PW2: centred in its key — OVERCLOCK too), `go` = the label |
| `tests/password.test.mjs` · `tests/pw-day.test.mjs` · `tests/password-list.test.mjs` · `tests/kit-oc1.test.mjs` · `tests/achievements.test.mjs` | the rules · the schedule · the list · the kit hook · the rewards through the daily step |
| `tests/integration/password.test.mjs` | `/api/daily` for THE PASSWORD on the emulators (+ PW2: the rewards on finish, the threshold, never twice) |
| `tests/integration/password-preview.html` · `password-daily.html` · `e2e-password.mjs` | the look preview (a local fake judge, fixed test words) · the E2E's page (the real judge on the emulators) · the E2E |
| `tests/integration/password-look.mjs` · `tests/password-look.test.mjs` | LOOK PASS 1 — THE LOOK CHECK on the preview (FIT at every size · LOOK · PERF: 60 fps, no layout, no decode) · the pictures' budget, the nine-slice numbers, the keypad, the inks' contrast |

## The game (what the phone does)
The view holds ONE thing: **the run** — `{ door, doors: [{ guesses, marks, state: open | solved | failed, word }], done, startedAt, finishedAt }`
— and every bit of it comes from the server: `judge.start()` hands back the run so far (the words guessed, their marks, a CLOSED door's word), each
`judge.guess(word)` answers with that guess's marks (+ the door's word only when that guess closed it, + `next` when THE BACK ROOM opens, + `done`),
and `applyGuess` folds the answer into the phone's copy (logic.js keeps the two in step; an out-of-step answer re-syncs from `start`).
Letters typed but not sent live in the view alone: a tear-down (the room starting a game, an app switch — `unmount`) drops them and the next
`mount` resumes from the server's record on the same door / next guess. Nothing is counted, no clock runs on the phone.

**A RUN KEEPS ITS OWN DAY (DFIX1 — FABLE REVIEW #1's MUST FIX 1):** the judge remembers the `day` its `start` returned (`js/daily/run-day.js` — in
memory + per device while the run is in flight) and sends it on EVERY guess / finish; the server accepts today's or YESTERDAY's (with a start there —
`api/daily.js#dayOfCall`), so a run that crosses 4 am Eastern finishes on ITS day: the old words, its score, its streak day, its rewards. A refresh
across the turn asks `start` for that day and gets the old run back; once it is scored the next start opens today's (one try still holds: a start
never opens yesterday afresh, a scored run never reopens). A run that crossed the turn ends with "TODAY'S PASSWORD IS OPEN" where the countdown sits.

**The screen (PW2 — LOOK PASS 1 replaced its look: "THE NEW LOOK" below; the doors, the marks + the motion read the same):** the sign THE PASSWORD (a static text glow) · **THE DRAWN DOORS** (`doors.js` — NO PILLS, the owner's standing rule for the dailies:
two 34 × 44 inline-SVG neon doors joined by a short line, the name in small neon type beside each + one line under it — opened "4 GUESSES",
current "4 OF 6 LEFT", the door that stopped you "LOCKED OUT", a door never reached has no label (the line 11 px — DFIX1, was 9.5; one line at 390 / 402 / 430, both looks); `locked` = a dim outline · `on` = lit pink, a
gentle 2.6 s pulse on opacity · `open` = the leaf swung ajar toward you (its own HTML layer: Safari ignores 3D on SVG children), warm light in the
doorway + spilling out, a green frame · `held` = closed, dim, a red tint; the "glow" is a second wide faint stroke — no filter) · the grid · a
one-line note slot (NOT IN THE LIST · NOT ENOUGH LETTERS · NO SIGNAL) · the keyboard. **The marks never by colour alone:** RIGHT = a solid `--good`
tile with REAL NEON (a lit face, a bright rim + an inner glow, the glow in the room) + a thick white bar along the bottom · CLOSE = an outlined
`--close` tile, dark centre, a solid dot in the top-right CORNER with a dark ring of clear space (the letter nudged off it) · MISS = a SUNKEN dark
face + a dim letter (unmistakable beside a bright unused key); the keys carry the same marks smaller (`kit/keyboard.js#setKeyStates`). The tiles
flip one by one (`FLIP_STEP_MS` 250, the mark lands edge-on), a refused word shakes the row, the solved row glows + bounces — transform / opacity
only. No ✓ / ✕ / ⌫ glyphs anywhere: every icon is drawn. The tile shrinks from 58 pt only when the phone's height can't hold the keys at 54 pt.

**THE DOOR REVEAL** (between the doors — `view.js#reveal`, `REVEAL` = the beats): the won row burns brighter (0.32 s) → the drawn door SWINGS open
(0.95 s) while warm light FLOODS down the screen from the doors (`.pw-flood`, opacity only) → the board clears (translate + fade) → THE BACK ROOM's
empty board slides in, its door goes current (~1.7 s in all). The run is ALREADY advanced before the motion starts (`applyGuess`), so a suspend
mid-reveal resumes on THE BACK ROOM's board with the front door open; a tap skips to the end state (`window.__password.skip()`). THE BACK ROOM's
crack plays the same, shorter (× 0.7), into the end screen. A held door: no swing — the door dims red (a low thud), then the end screen — NO line under the grid (DFIX1: the old "… HELD · THE WORD WAS" line is gone; the
door row says LOCKED OUT, the end screen shows the word).

**THE END SCREEN** (`view.js#end` — the owner's ADD-ON, Nov 7): the board + keyboard leave (0.4 s), one clean screen comes in under the door row:
**WELCOME IN** (big green neon) or **LOCKED OUT** (big red neon, the same size + weight for both fail cases — the door row says which door) ·
WELCOME IN: ONE big number ("5 GUESSES") with the time small under it; LOCKED OUT: one small line ("6 GUESSES · 2:15") · both doors' MINI GRIDS side by
side (22-pt cells, the three marks, no letters) with each door's word under its grid (only doors attempted — never the unplayed door's word, the
server's rule) · **SHARE** (the one pink NEON TUBE, a modest radius — NO PILLS) + **NEXT PASSWORD IN 13:39:21** (to the next 4 am Eastern,
`logic.js#msToTurn` on `core/week.js#easternParts`, ticking on the SERVER's clock — the start's `now`) together under it; the leftover space falls at the FOOT (never top-heavy; on a desktop
the block is centred). No status text: the finish's state lives in the hook (`finished()`); only a failed finish shows a quiet NOT RECORDED · NO
SIGNAL. DFIX1: `end()` → `record()`, like COAST CLEAR's — a lost signal (status 0 / 5xx) is retried 4× backed off (0.8 · 1.6 · 2.4 s), a retry is free (the
server keeps the first finish); nothing on screen while it waits, the quiet NOT RECORDED line only once every try failed.

**THE TWO LOOKS (PW2 — Group 4; the PICTURE replaced by LOOK PASS 1 — "THE NEW LOOK": the live switch, the crossfade + the music below still hold, the sky + the frosted tiles are gone):** every colour is a `--pw-*` token on `.pw-screen` (NIGHT = neon); **`body[data-look="day"]` RETOKENS it** — "C1 clear
morning sky": a pale blue sky (light blue at the top → near white at the foot), a soft sun top-left, a few soft white clouds (static radial blurs),
frosted-glass tiles + keys (white, translucent, soft blue shadows), dark navy letters, a blue accent (#2f86ff) for the sign's dot, the current door
and ENTER; hits mint / close gold from the shared `--good` / `--close` (the colour-blind swap rides them), misses soft grey; the sign "the password."
in lowercase in a rounded bold sans (the phone's own `ui-rounded` — no new font file) with a blue dot. **The game draws no switch**: the console
sets `body[data-look]` (kit/look.js — AUTO / DAY / NIGHT, LOOK_EVENT) and the screen re-themes LIVE — the themed surfaces transition ~0.3 s, the two
backgrounds are painted layers (`::before` night, `::after` day) crossfading on opacity, so a switch never shows a blank; typed letters, flips, the
reveal and the end screen carry on (the E2E flips mid-guess + on the end screen). **The music follows the look:** `index.js#musicFor` → `mood:day`
(the day deck) / `mood:evening` (the night deck); `app.js#applyLook` re-renders on a look change so the station is re-read + crossfaded (music.js).
No new music files.

**THE SOUNDS (Group 5 — `sfx.js`, the dailies chat's picks, final):** key tap · delete · submit · tile hit / near / miss (one per flipping tile, as its
mark lands) · not-a-word (the shake) · door unlock + door open (the reveal) · win sting (WELCOME IN) · fail (a held door). The MAIN file for each
except 08 door-unlock = the -b (its clunk keeps its level on a phone speaker); 06 tile-miss trimmed −2 dB at import (never boosted). Imported by
`scripts/build-pw-sfx.py` (mono, 96 kbps, 44.1 kHz, no metadata; the unpicked -b files not imported; the credits entries of the 11 kept beside
them + ☰ → CREDITS). Quiet-leaning; the SFX slider + THE ONE MUTE apply (the console's bus); the game works silently.
**DFIX1 — ONE SOUND ENGINE + THE FIRST-TAP CATCH:** both dailies play through `js/daily/sfx.js` (was COAST CLEAR's; `sfx.js` here is the table): the kit
keys fire on pointerdown and iOS unlocks on the later touchend, so a sound asked for before the audio runs is held ≤ 400 ms and played the moment the
context runs (none without a gesture behind it); every buffer decodes at the unlock (ONE module-level unlock hook for both games). The preview + the E2E's
page now install the console's unlock (`installAudio`) — before DFIX1 they were silent by construction (why the preview made no sound on the owner's
iPhone); the E2E proves the sounds start on the context after a trusted tap + the catch (`pwSfxPlayed()`). **Music off + the ring / silent switch on =
no effects on an iPhone** (the audio session is 'ambient' with the music off — engine.js; by design).

**THE SHARE CARD — SKINS 2B (Nov 14; docs/progression.md "THE ONE RULE" — it replaces the order below):** the card + SHARE TODAY's section = THE PASSWORD as the kit's small neon NAME that CARRIES THE RESULT (GREEN when both doors opened, RED when locked out — no WELCOME IN / LOCKED OUT headline) · ONE big TIME · ONE grey stat line ("5 GUESSES") · the art: SHARE TODAY's strip = THE TILES ONLY, bigger (≤ 46 px a cell — no doors); the card keeps its doors + names over the tiles. `share.js#resultOf / timeOf / statOf`; the text = the kit's `paintName / paintBig / paintStat`. **ADD-ON (Ben, 11:25 am):** on the card each room = ONE centred column (`paintRooms`: its door + its label over its own grid, top-aligned, the pair centred — never a label beside a door); in SHARE TODAY the tiles never go under 22 px on the card — a six-row grid makes its strip grow (`stripOf` / `sectionH`).

**THE SHARE CARD — SKINS 2A (Nov 14; docs/progression.md "THE SHARE CARDS — NO PILLS, ONE RHYTHM"):** the card's order is now the name · WELCOME
IN / LOCKED OUT · "n GUESSES · m:ss" · the art (the doors + their names, then both doors' tiles) · THE FOOT (a small dim "Nº n", ONE straight
neon line, NEONSPEAKEASY.COM — the kit's `shareFoot`; the foot no longer repeats THE PASSWORD); a hit tile's white mark is a straight bar;
SHARE TODAY's section = the rhythm's (each door beside its tiles). The older description below is the card before it.

**THE SHARE CARD (Group 6 — `share.js`):** SHARE renders a 1080 × 1350 canvas in the look on screen — the sign, the two drawn doors with their
names, the headline + "5 GUESSES · 2:15", both mini grids (marks only — NO letters, NO words), THE PASSWORD #n, neonspeakeasy.com — and sends it
through the iPhone's share sheet (`navigator.share` with the file) with ONE plain line: `THE PASSWORD #<n> · 7 guesses · neonspeakeasy.com`
(a locked-out run: `locked out at the front door`; #n = days since `meta.js#PW_EPOCH` + 1 — set it at the switch-over). No file sharing → the line is
shared (or copied) and the image is saved. No emoji anywhere.

## The server flow (`POST /api/daily` — api/daily.js + api/_lib/pw.js)
- **THE ANSWERS LIVE ONLY ON THE SERVER.** `start { game: 'password' }` → `{ day, startedAt, done?, run }` — the run from the stored record
  (`dly/password/{day}/p/{pid} = { g: { 0: [words], 1: [words] }, e?: finishedAt }` — words only, never a mark, never an answer) and **NO seed** (a
  judged cartridge never hands out a seed: a number a phone holds must say nothing about the words). A refresh = the same try, the same run.
- `guess { game: 'password', word }` → `{ day, door, n, marks, solved, failed, word? (only when that door just closed), next?, done, finishedAt? }`.
  The word's spelling is checked FIRST (valid-5 ∪ the list) — refused with **422 not_a_word and nothing written**; then ONE transaction on the record
  re-plays it, applies the rules (a door in order, 6 a door, nothing after the end — 409 `closed` / `finished`) and appends the word. A door never
  attempted is never revealed (the front door held → THE BACK ROOM's word is in no response, ever).
- `finish { game: 'password' }` → scores from THE SERVER's record (`logic.js#replay` — the phone's `result` is ignored; an unfinished run → 409
  `not_done`), then the existing streak / standing code (`better: 'low'`, one bucket per score 2…206). **THE REWARDS (PW2):** `pw.js#flags` reads the
  same record → `{ crack: 1, safe?: 1 }` (both doors opened · both in `SAFE_GUESSES` = 6 or fewer combined) → `core/progress.js#dailyStep` keys them
  `pa.gf['password-crack']` / `['password-safe']` (a dash, like a match's flags) → the award engine grants **KEYHOLE** (`emb-keyhole`, uncommon) /
  **SAFECRACKER** (`card-safecracker`, rare) once, inside the one transaction; "X% of players have this" through `bumpOwners` like every item. Never
  from a phone's claim (the `result` body is ignored). Nothing is awarded in production while the daily is off: no cartridge is registered → 404
  `no_daily` before any finish.
- The cartridge is registered by `api/_lib/dailies.js#loadDailies` **only under `DAILY_TEST=1`** (the emulator tests, `serve.mjs --emu`): production
  answers 404 `no_daily` until THE SWITCH-OVER. No rules change (`dly/` is the rules' default deny — server-only).
- **THE RUN'S DAY (DFIX1):** every call after `start` carries `day`; today's, or yesterday's when the player has a start there (else 409 `not_started`);
  anything else (made up, two back, tomorrow) → 400 `bad_day`; no day = today (an old phone). `start { day }` resumes yesterday's run only while it has
  no score; otherwise today's. The finish's streak step uses the RUN's day (`progress.js#playDay(…, day)`); the early-bird hour is the start's for a run
  that crossed the turn. A move THE PASSWORD doesn't own (`dig` / `chord` / `pause` / `resume`), a null or non-object body → 400 `bad_action` (never a 500).
- **The cost (the free plans):** ≈ 10–15 `/api/daily` calls a run (start + ≤ 12 guesses + the resumes + finish), each 2–4 database round trips. At 100
  players × both dailies × 30 days ≈ 200 k invocations a month (Vercel Hobby: 1 M) and ≈ 200 MB of database traffic (Spark: 10 GB); `dly/` is never pruned
  and there is no per-player call budget yet — both THE DAILY MODULE's (FABLE REVIEW #1, 14).

## THE NEW LOOK — LOOK PASS 1 (the owner, Dec 19 2026 — docs/games/plan.md "THE PASSWORD — THE NEW LOOK"; the pass: docs/games/passes/password-look-1.md)
**A REAL RENDERED SPEAKEASY.** The screen is ONE OBJECT on a rendered door: **the scene** (`scene.js`) → **the brass name plate** (THE PASSWORD
engraved) → **the door row** (two dark-glass indicators in brass bezels — a round LAMP + the door's name + its line — round the centre piece:
THE FRONT DOOR's brass PEEPHOLE / THE BACK ROOM's VAULT WHEEL) → **THE PANEL** (a brass frame of backlit glass tiles, 6 × 5, each in its own
brass bezel) → **THE BRASS KEYPAD** (`keypad.js`). The target = Grok's concept art (`Downloads\grok\password\pw-*.png`) + the owner's keypad
mock-ups (`keypad-mock-night.png` / `-day.png`) — the direction, never the pixels (their letters + brass are painted; ours are real).
- **THE SCENE** (rendered — "THE RENDER RIG" below): THE FRONT DOOR = a plank door with riveted steel stiles in a brick alley — by NIGHT dark
  stained wood under magenta + cyan neon off to the sides (its light streaking the wet brick; a bare warm bulb above), by DAY the same door painted an old teal on a sunny
  side street (the sun through a fire escape striping the BRICK only — a stripe across the door would have to cross the brass, which are pictures
  of their own). THE BACK ROOM = the round vault door (CommonSpence's model, CC BY) in a red velvet wall — by NIGHT neon at its edges (cyan from the
  top left, magenta from the top right), by DAY warm light from a high window. **Speakeasy, not medieval:** both downloaded plank doors are castle
  doors (arched, strap hinges) — NOT used; the front door is built in the rig from the CC0 scans.
  **THE FIT:** each stage × look is ONE picture, 430 × 960 pt at 3x (1290 × 2880) — its top on the screen's top, its middle on the screen's
  middle: a narrower phone loses its sides, a taller screen scales it up (`--k` from a ResizeObserver). **A desktop / an iPad: THE WIDE PICTURE**
  (the same camera through a 1600 × 960 pt window at 1.5 px a pt — the alley with its two signs: a pink neon ARROW pointing at the door and a
  cyan neon KEYHOLE, no words; the back room's velvet + dark wood pilasters) at the SAME scale behind the phone's picture, whose sides fade into
  it — they line up exactly. **NEVER REVEAL UNBAKED:** a layer turns on only once its picture has DECODED; until then the screen's base shows, and
  the layer on stays on until its successor is ready (a look switch, THE DOOR REVEAL's stage change = a crossfade). THE BACK ROOM + the other look
  are fetched 1.5 s after the mount.
- **THE BRASS** (rendered, both looks): the name plate (Georgia Bold engraved into Metal048B's brushed brass — the font only draws the mask;
  the letters reach the site as a picture), the peephole, the vault wheel (the MODEL'S OWN wheel, re-made in brass — its top bolt block + rod
  are taken off the backdrop so the wheel sits on plain steel), the panel frame, a tile's bezel ring, the keypad plate, a key's bezel ring.
  Each is rendered IN THE SCENE at its place on a 390 × 844 phone, through the backdrop's own camera, its cast shadow caught by a flat catcher
  at the door's face (the alpha) — so its light IS the scene's. The four that stretch are NINE-SLICED (`border-image`: a 40-pt corner holds
  the rivets, the moulding stretches; the numbers = `art.js#PARTS`, held by the unit test); the other three are fixed pictures.
- **THE GLASS + THE LETTERS** (the page's — they change every guess): a tile = its brass bezel (the tile's `::before`, in the 6-pt gap) + the
  GLASS FACE that flips. Unlit = smoked dark glass with a sheen; typed = a faint warm backlight; **RIGHT = backlit GREEN glass** (brightest in its
  middle) + the bright bar along its foot; **WRONG SPOT = backlit GOLD glass** + the dot in its top-right corner; **RULED OUT = darker glass**, the
  letter dim (5 : 1 — still readable). **THE SAME MARKS BY DAY AND NIGHT** (the owner): only the scene + the brass pictures change with the look.
  The colours are `--good` / `--close` (the colour-blind swap — blue / orange — rides them); a lit glass throws a soft glow on its brass + its
  neighbours (a static gradient, opacity only — "the glow at a lower resolution": resolution-free). **THE LETTERS ARE PAINTED** on a canvas per
  glass face at the phone's full density (`letters.js` — Georgia / Noto Serif, the phone's own: no font file), so typing + flipping never touch the
  layout; a letter's pop + a row's shake restart by switching between two names of one animation (never a layout read).
- **THE BRASS KEYPAD** (THE PASSWORD only — `kit/keyboard.js` stays as it is for every other game): the plate (riveted corners), each key a dark
  glass button in its brass bezel with a serif letter; the keys carry the tiles' marks (green + the bar · gold + the dot · darker glass + a dim
  letter); **ENTER + DEL** the wide keys (15 %) at the two ends of the bottom row (DEL reads "DEL" — the owner's mock-up; no ⌫ glyph). **KEY SIZE
  = TODAY'S**: a key's tap area is its whole cell, 10 % of the row × 54 pt — 37.2 pt wide at 390 (today's kit keys sit in the screen's 16-pt
  gutters: 35.8), and the keypad's column is the kit's 520 pt on a wide screen. ENTER's glass lights warm amber once the five letters are in (`.is-ready` — never a gold button); ENTER + DEL read in 10.5-pt serif.
- **THE DOOR ROW's lamps:** locked = dark glass, the name alone (centred) · on = lit pink, breathing (opacity) + "n OF 6 LEFT" (the line painted in 12-pt mono, the name 11 pt) · open = lit GREEN + "n GUESSES" · held =
  lit RED + "LOCKED OUT". THE DOOR REVEAL: the won row burns, the warm flood, the lamp goes green and THE BACK ROOM's picture crossfades in
  under the flood; the peephole gives way to the vault wheel. **LOOK PASS 2** opens the real door + the vault (and its sounds).
- **THE END SCREEN** sits inside the panel's brass frame (its dark backing) under the door row — the same block as before, readable in both looks; a gold mini cell is now FILLED (like the game's lit gold glass, its dot dark — the share card keeps its own drawing).
- **60 fps, MEASURED** (`tests/integration/password-look.mjs` PERF: 390 × 844 @3x, the CPU slowed 4 ×, a Chrome trace over three guesses of
  real touches): p95 16.8 ms, **Layout 0, image decodes 0**. What it took (the rules a later pass keeps): the tile letters + THE DOOR ROW's line
  are PAINTED on canvases (a text node changing = a layout); everything that moves wears a permanent transform (none → a transform lays the box
  out again); a glass's box-shadow / text-shadow is the SAME in every state (a shadow changing with the mark changes the visual overflow = a
  layout); the marks' bar + dot are always laid out with a z-index, shown by opacity; the brass that stretches sits on its OWN static layer
  (`::before` + `will-change` — drawn once: before, every typed letter re-rastered the panel + the keypad and decoded their pictures again,
  ~900 decodes in three guesses); the scene is its own layer.
- **THE SIZES:** the tile 58 pt on a 390 × 844 phone; a shorter screen shrinks it to 40 (Safari with its bars: 390 × 650 · 375 × 667 — the
  keys never shrink), a taller one grows it to 64 (402 × 874 · 430 × 932); never wider than the column holds. NO background ambience sound
  (the owner's call).

## THE RENDER RIG (`scripts/password-render/` — Python run by BLENDER, headless, OFFLINE; never on the site)
BREACH's rig (docs/breach.md "THE RENDER RIG"): **Blender 5.3.1** (`C:\Users\benja\tools\`), Cycles on the Radeon 780M (HIP), AgX Medium High
Contrast, OpenImageDenoise, ONE seed. RAW ART OFF GIT: `NS_ART_SRC\password` (`Downloads\NEON\art-src\password`) holds the scans (`tex/` —
copied + unzipped from `Downloads\grok\password\assets\textures`), the models (`models/`), the engraving mask (`maps/`) and the renders (`out/`);
OpenCV for the pack comes from BREACH's `pydeps-sys`. Only `assets/password/*.webp` + the generated `js/games/password/art.js` are committed.

| script | run by | what it does |
| --- | --- | --- |
| `pw_common.py` | both | the paths + THE NUMBERS (1 unit = 100 pt): the backdrop (430 × 960 pt) + the wide window, the door, the vault, where each part sits on a 390 × 844 phone, THE PARTS (size · nine-slice corner · shadow margin) |
| `pw_maps.py` | Python | the name plate's engraving (Georgia Bold — a mask only) |
| `pw_scene.py` | Blender | THE SCENE: `-- <back \| wide \| part> <front \| back> <night \| day> <pct> <samples> <out.png>` — the front door built, the vault imported, the light rigs, the reflection cards, a part on a shadow catcher |
| `pw_render.py` | Python | THE FULL SET: 8 backdrops + 14 parts (`python pw_render.py final spp=256` — ≈ 17 min on the Radeon 780M) |
| `pw_pack.py` | Python | THE PACK: → `assets/password/*.webp` (the backdrops q 80 + a breath of grain, the wide q 74, the parts q 90 with alpha) + `art.js` |
| `pw_draft.sh` | bash | one job small (`bash pw_draft.sh <dir> <job> <stage> <look> [pct] [spp]`) |

```
cd scripts/password-render
python -E pw_maps.py                                   # the engraving mask
python -E pw_render.py final spp=256                   # every picture -> art-src/password/out/final
python -E pw_pack.py final                             # -> assets/password + js/games/password/art.js
node scripts/build-file-hashes.mjs                     # (from the repo's root — THE CARRY)
```
- **ONLY THE LIGHT CHANGES** between the looks: the same camera, geometry + seed. NIGHT = two neon area lights (magenta left, cyan right) + a
  bare bulb + a cold sky in the gloss (THE BACK ROOM: the neon at the top corners + a low warm glow); DAY = a warm sun from the upper left + a
  blue sky (THE BACK ROOM: a high window's light). **THE REFLECTION CARDS:** a flat brass face mirrors what stands BEHIND the camera — an empty
  sky made it black (night) or olive (day): a warm card there (the bar's glow across the alley / the sunlit wall across the street), seen only
  in reflections.
- **A PART IN THE SCENE:** the backdrop's objects are taken away (their rivets poked through the frames), the neon tubes kept (the brass's edges
  mirror them), ONE flat shadow catcher at the door's face; the part through the backdrop's camera shifted onto it (a flat part square to the
  lens is not distorted), 3 px a pt at the door's face. The tile bezel's catcher = the panel's backing; the key bezel's = the keypad plate.
- **THE SCANS + THE MODEL** (`Downloads\grok\password\sources.md`): Poly Haven dark_wooden_planks · distressed_painted_planks · castle_brick_02_red
  · velour_velvet; ambientCG Metal048B (the brass) — all CC0 (credited on ☰ → CREDITS as a courtesy) · **"Bank Vault Door" by CommonSpence
  (CC BY 4.0) — credited on ☰ → CREDITS** (`js/ui/credits.js`). NOT used: the Poly Haven castle door + Rud_H's "Door" (both medieval), the
  low-poly armored vault (tasha.kosaykina — the other vault reads better), the backup scans (Wood060, Metal034, Bricks037, Fabric016, PaintedWood005).

## THE TIE-BREAK (the owner, Dec 15 2026 — docs/games/plan.md "THE PASSWORD TIE-BREAK"; the pass: docs/games/passes/password-tiebreak.md)
**The rule:** a tie on the score goes to the **FASTER RUN**, then the **earlier finish of the day**, then the pid. **One order everywhere the
daily shows a place:** EVERYONE · TODAY, SHOW ALL, the ticket's place, YOUR TABLE. THE PENTHOUSE keeps sharing its prize on a tie (a prize, not
a place — `core/daily.js#penthouseWinners`, untouched).
- **The run's time is the SERVER's own:** its start stamp (`dly/password/{day}/s/{pid}`) → its finish stamp (the record's `e`, written by the
  guess that ended the run) — `logic.js#runTime`, the ONE rule behind the time the end screen shows and the tie (`scoreOf` uses it). Never a
  time a phone claims; a finish call that lands late (a dropped line) changes nothing — neither the time nor the "earlier finish" (the row's
  `at` = the run's own end, not the call's clock).
- **The hook:** `api/_lib/pw.js` `PW_DAILY.tie({ record, startedAt }) → { t (ms), at } | null`. A cartridge with a `tie` hook is a TIE DAILY
  (`today`'s list row says `tie: 1`); THE PASSWORD + (THE PLAYERS' PASS, Dec 15) COAST CLEAR have one — every other daily packs its tie rule into its score.
- **The compare is ONE module:** `js/core/tie-order.js` — `cmpTie(better)` (the score → the lower `t`, a row without one AFTER one with one →
  the earlier `at`; 0 = a full tie) + `cmpRows` (cmpTie, then the pid). `core/every.js` (the day's kept rows) and `daily/today-logic.js#tableFor`
  (YOUR TABLE) both sort with it — never a second copy. It matches `logic.js#rankOf` (the game's packed number) wherever that number can tell
  two runs apart; the lists keep the time uncapped.
- **EVERYONE · TODAY / SHOW ALL / the ticket:** the kept row is `{ k, s, t, at }` (`dly/password/{day}/t`, the node marked `tk: 1`);
  `api/daily.js#finishRun` writes `t` + `at` with the row (`_lib/every.js#addTop`).
- **YOUR TABLE:** `today` sends your own time (`today.tie.password = { t, at }`) and each friend's with their score
  (`friends[pid].password = { score, t, at }` — only once YOU have played, the score's own rule), both read from the stored records;
  `tableFor` gives a tie daily DISTINCT places (was: two on 9 = both 1ST). A public EVERYONE row never carries a finish STAMP (`at`).
- **THE TIME ON EVERY ROW (THE PLAYERS' PASS — the owner, Dec 15):** every PASSWORD row on EVERYONE · TODAY, SHOW ALL and YOUR TABLE reads
  **"9 GUESSES · 3:09"** — the run time (the tie's own `t`; `meta.js#rowLine` / `#rowClock`: m:ss, h:mm:ss past an hour, the end screen's rounding),
  not only on a tie: it says WHY one 9 is above another. A lockout keeps its words: "LOCKED OUT · 3:09". The time follows the score's rule —
  none before the viewer has played (`core/every.js#everyView` sends `t` inside the `played` block; `api/daily.js` `every` passes it for a
  `tieShow` cartridge — `PW_DAILY.tieShow`; YOUR row past the kept top takes `today.tie`). `screens/daily.js#resultEl(id, score, extra, cls, t)`
  draws it; the line sits under the card at its right end, one line at 375 / 390 / 430 next to a 12-letter name (`e2e-week-points.mjs`).
  COAST CLEAR breaks its ties by its exact time too (docs/coastclear.md "THE TIE-BREAK") but shows no time on its rows — its score IS a time.
- **THE REBUILD (no owner step):** the first read of a day's node that has no `tk` mark rebuilds it from what the day stores — every counting
  score (`r/` less `x/`) + each record's own time (`s/` + `p/`) — sorted, cut at 50, marked (`core/every.js#retieTop`, in ONE transaction; a
  finish that lands meanwhile is kept). So the deploy day's rows are right at the first `today` / `every` after the deploy, and a tied run the
  old order had cut out of the top 50 comes back in. Idempotent (a second run = the same node); an older deploy's write drops the mark → the
  next read rebuilds again. Two whole-node reads once a day (the day's first counting finish), never per request.
- **What still SHARES a place, and why:** (1) the ticket's place PAST the kept top 50 (a day of more than 50 counting finishers, you outside
  them) comes from the histogram, which holds scores only — players out there on the same score share it; it is never above the 50 kept rows
  now (`core/every.js#placePast` — was "strictly better + 1", which could read 11TH under 50 listed runs). (2) "TOP n% OF EVERYONE" + the
  bands (PENTHOUSE …) are the histogram's — a share of the day, the owner's call for the prize. (3) THIS WEEK · ALL TIME rank points /
  averages, not a day's place.
- **Tests:** `tests/password-tiebreak.test.mjs` (the reported case — 9 @ 4:14 finished first vs 9 @ 3:09 → the 3:09 run 1ST on EVERYONE and
  YOUR TABLE; a time tie → the earlier finish; an old row with no time after a timed one; the rebuild; the other dailies unchanged) ·
  `tests/integration/password.test.mjs` "THE PASSWORD TIE-BREAK" (the same on the emulators through `/api/daily`: the node, the ticket,
  `every`, SHOW ALL, YOUR TABLE, the rebuild twice, an older deploy's write).

## THE PASSWORD'S TIME (the owner, Dec 18–19 2026 — docs/games/plan.md "THE DAILIES — PLACE BONUS + NO CAP"; docs/progression.md "THE PLACE BONUS + NO CAP + THE PASSWORD'S TIME")
From d20261221: inside the same guess result a two-door run's DAILY POINTS move by its run time — the tie-break's own verified number (the
server's start stamp → its finish stamp, never the phone's) — 0 at or under 2:01, −7 at or over 19:21, a straight line between, whole points
(`js/core/daily-points.js#PW_TIME` — measured ONCE from the Dec 19 nightly backup's 217 counted two-door runs, never recomputed). −7 keeps every
guess step (−8) in order. The lockout rows unchanged. No "past 100" for THE PASSWORD. Its places (THE PLACE BONUS) follow its board: a tie on
guesses → the faster run.

## THE HOLD + THE ANSWER GATE (THE SERVER-REVIEW PASS — the owner, Dec 15 2026; docs/games/plan.md; the pass: docs/games/passes/server-review-dailies.md)
Why: THE SERVER REVIEW's D3 (Dec 12): a same-day throwaway that fails a door was handed its word while the day was open; the real account then
typed both words in — a 2-guess run, counted, first on EVERYONE, SAFECRACKER, 100 DAILY POINTS — and nothing looked at it.
- **THE HOLD:** both doors in **3 guesses or fewer in all** (`logic.js#PW_HOLD` · `pwTooPerfect`) is HELD — the guess that ends such a run marks
  its record `hh` (`api/_lib/pw.js#judge`); `heldDay` / `heldRow` put the day on /admin's HELD LIST (`dly_password_<day>_0`, the row: the guesses +
  "BOTH DOORS IN n GUESSES (THE LINE: 3 OR FEWER)" — `core/match-report.js#pwHoldWhy`). Like every held daily: the XP + the streak day are paid;
  the day's histogram, EVERYONE, DAILY POINTS, DAILY BEST + the cards wait; the ticket says YOUR SCORE IS BEING CHECKED; RELEASE puts the day
  back in full (`api/daily.js#releaseDay` — the record's `hh` → `rl`), REJECT → NOT COUNTED TODAY.
  **The line, measured** (Dec 15): the 194 both-door runs the nightly backup kept (37 days) — none under 4 guesses, ONE at 4, p1 5, p10 6, the
  median 9; `scripts/sim-password.mjs 20000` (the human-paced bot) — 0.0 % at 3, 0.6 % at 4. By luck: a door on its FIRST guess is 1 in 1,398,
  so 3 in all is ≈ 1 honest run in 20,000. 4 stays open (one real player did it).
- **THE ANSWER GATE:** a NON-COUNTING profile (made today — THE THROWAWAY GATE) gets its MARKS but never the word of a door that stayed SHUT
  while the day is open — on the guess's answer, a resume (`start`), a repeat (`k`) and `ended` (`api/daily.js#gateAnswer` → `logic.js#hideWords`;
  a SOLVED door's word is the player's own last guess — kept). A counting profile keeps it (seeing the word after your run is the payoff). A day
  is OVER only once no run of it can still be finished — yesterday's stays gated today (a START is a 48-hour ticket); a DON'T COUNT profile
  (`nocount/{pid}`) is gated too (THE FRESH-EYES REVIEW #1 + #2). The phone's end card draws the shut door with no word (`end-card.js` — `d.word || ''`).
  Tests: `tests/server-review-dailies.test.mjs` (pure) · `tests/integration/server-review-dailies.test.mjs` (the review's e01 as cases).

## THE REWARDS' art (THE VAULT — docs/vault.md)
- **SAFECRACKER** (rare — the owner's APPROVED Grok art, `card-safecracker.png` → `assets/vault/pw/safecracker.webp`, 1280 × 720, converted only by
  `scripts/build-pw-cards.mjs`): the art = the material (`css/vault.css .vl-s-pw-safecracker`); the motion = `js/fx/pw-cards.js#pwSafe` on the shared
  surface — gold dust pouring out of the vault to the right, the blaze breathing, a glint running round the wheel every ~5.6 s; the hero (the wheel +
  the open door's gold, `js/fx/pw-specs.js`) sits at ≈ 0.62 across the strip — THE HERO-SPOT RULE (`vault/hero.js` reads `PW_SPECS`; `vault/layout.js`
  the full card's). THE LAB: n 188 (the strip) · 189 (the full card) — APPROVE · FIX · CUT like every card; only approved art ships.
- **KEYHOLE** (uncommon): neon tubes like the other emblems (`vault/emblem-art.js` shape `keyhole` — the round eye + the slot in amber, a pink key's
  tip at the eye, a warm light glowing through the hole as its own layer); the lab n 190. The keyhole art in dailies-cards-v2 was a shape reference only.
- **THE SIMULATION** (`node scripts/sim-password.mjs [runs] [seed]`): a bot playing like a decent regular (a usual opener, then a guess consistent with
  every mark from the common-word pool — the answer list; ~8 % of guesses forget one constraint, ~10 % reach for any valid word) over the real list.
  **4,000 runs: 22.4 % crack both doors in ≤ 6** (3.6 guesses a door on average — a bot stays consistent better than a person: from published Wordle
  distributions a human's two doors land ≤ 6 about 8 % of the time). Over the owner's 20 % line; **the threshold stays at 6** as told — the real
  rate shows in `pcount` once the daily is live.

## The schedule (`api/_lib/pw-day.js`)
The list is shuffled once per cycle with an HMAC-SHA256 stream keyed by THE DAILY SECRET (DM1 ADD-ON — `api/_lib/daily-secret.js`; was the pepper) + the cycle number (`pw-order:<cycle>` — never the 32-bit
`dailySeed`, never the date alone: the repo is public), and day k of the cycle takes words 2k and 2k + 1 of that order: two words a day, always
different, no word repeats until the list is used up (a cycle = ⌊n / 2⌋ days — **701 days on today's 1,402**, DFIX1), then a fresh order. Day 0 = Nov 1 2026
(`SCHEDULE_EPOCH`); the emulators make their own daily secret, so a local run's words are NOT the live schedule's.
**FROZEN (DM1 — docs/progression.md "THE DAILY MODULE"):** the order is stored ONCE server-side (`dsched/password` — never a file): cycle 0 = the formula's
order (nothing moved), new cycles appended, a list edit RECONCILED (up to today kept; a removed word skipped, a new one at the end — never reshuffled);
each day's pair stored once (`dly/password/{day}/b` — THE 4 AM PICKER) and judged from there. THE RESEED (`node scripts/dailies-reseed.mjs`) reorders
everything after today with a fresh daily secret. The list may now change any time: edit it, rebuild it, the days already scheduled stay put.

## The list build (`scripts/pw-words/build.mjs`)
`node scripts/pw-words/build.mjs <count_1w.txt> [--candidates]` — Norvig's unigram counts (MIT, norvig.com/ngrams) rank the words; the words
themselves come from ENABLE2K ∩ the Hunspell en_US BASE WORDS (a lower-case stem — never an expanded inflection, never a name), both committed
gzipped in `scripts/oc-pools/dict/`. Five letters, minus plurals (`KEEP_S` keeps chaos / atlas …), past tenses (-ed, -ied), -ing forms of a verb
(doing, using — thing / bring / swing stay), comparatives of an everyday adjective (`COMPARE_STEMS`), build-words.mjs's house blocklist and THE
KID-SAFE LIST (`blocklist.mjs`). The sources hold only ~2,800 such words; the first 2,400 went to **THE REVIEWER** (a separate agent that hadn't seen
the filtering, over the whole list: cut anything obscure, awkward, rude, adult, alcohol / drugs / violence / death, dark second meanings,
inflections, names, Britishisms — when in doubt, out) → 1,012 cut; the remaining 407 to a second → 346 cut. **1,449 answers** (the target was
~2,000: the sources + a strict kid-safe read don't yield more — widening it means loosening the read). **DFIX1 (Nov 7): 47 ADULT-VOCABULARY words cut**
(FABLE REVIEW #1's list — banal, trite, pithy, terse, fjord, segue, …: `blocklist.mjs#ADULT_VOCAB`, applied by the build WITH the reviewer's cuts — after the
pick, so a rebuild gives the same list; the MEAN + GLOOMY words the review named stay, the owner's call) → **1,402 answers**. The build fails without the cuts files, so
no list ships unreviewed; every answer must be in data/words/valid-5.json (a word a phone can't type is never an answer). The list is alphabetical
(its order says nothing). A re-run is byte-identical for the same inputs.

## Tests + proof
- Pure: `node --test tests/password.test.mjs tests/pw-day.test.mjs tests/password-list.test.mjs tests/kit-oc1.test.mjs tests/cartridge.test.mjs tests/achievements.test.mjs`.
- `/api` on the emulators: `cd tests/integration && node --test password.test.mjs` (DAILY_TEST=1 is set inside) — the answer never early, an unplayed
  door never, a non-word costs nothing, the cap, a second start = the same try, one finish, production refuses it; PW2: a crack in 3 → KEYHOLE +
  SAFECRACKER, a crack in 7 → KEYHOLE only, a held door → neither, never twice. DFIX1: THE 4 AM TURN (start 3:58 → guesses across 4:00 → finish
  4:00:30 records on the start's day + its streak day + KEYHOLE / SAFECRACKER; a refresh across the turn resumes; the review's crack-at-3:58:40 case),
  the abuse checks (made up · two back · tomorrow · no start there → refused; a start never opens yesterday afresh; one try holds), the clean 400s.
- The E2E (the emulators + `DAILY_TEST=1 node scripts/serve.mjs <port> --emu`): `E2E_BASE=http://localhost:<port> node e2e-password.mjs "<browser>"
  ./shots-password` — start (the drawn doors, no status line, no capsule) → a refused non-word → a miss → a refresh mid-door resumes → a LOOK FLIP
  mid-guess (the letters stay, the tiles re-theme) and back → THE FRONT DOOR cracked + THE DOOR REVEAL → torn down MID-REVEAL + rebuilt on THE BACK
  ROOM's board → letters typed, torn down + rebuilt (the row cleared) → THE BACK ROOM cracked → THE END SCREEN (the board + keys gone; WELCOME IN · 4
  GUESSES · the mini grids · SHARE · the countdown; a look flip on it) + the server's score → one try; a second phone: six misses → LOCKED OUT
  (the door dims, no line under the grid, one mini grid + its word on the end screen, the same headline size), 206, no leak. DFIX1: the door
  sublines ≥ 11 px on one line at 390 / 402 / 430, the sounds START on the context after the first trusted tap, the LOCKED OUT sound, THE FIRST-TAP
  CATCH on the preview (+ nothing without a tap). 40 checks.
- The look: `tests/integration/password-preview.html` (no Firebase; the fake judge's test words CRANE · LIGHT) — `?d1=TRAIN,CRANE&d2=STORM,FIGHT&typed=LI`
  (mid door 2, all three marks), `?d1=TRAIN&refuse=1`, `?end=crack | fail1 | fail2&still=1` (the end screens), `?d1=TRAIN&reveal=1` (THE DOOR REVEAL runs —
  `shots.mjs --cast 4400 --strip 12 --cast-from 1200` films it), `&look=day` + the tiny DAY / NIGHT toggle at the foot (`&toggle=0` hides it),
  `&share=1` (the rendered share image over the screen), `&corner=0`; shots via `shots.mjs --page … --sizes 390x844,402x874,430x932` (`--wk` =
  WebKit). Shots: `Downloads/neon/password/shots/` — `pw2-before` / `pw2-g0` (Group 0, both games, Chromium + WebKit), `pw2-g1` (the doors, the end
  screens, the reveal strips), `pw2-g4` (the day look), `pw2-addon-before` / `pw2-addon-after` (the end screen's ADD-ON), `pw2-share`, `pw2-card`, `pw2-e2e`.

**The local run before the push (PW2, Nov 7):** unit 1316 · rules 66 + /api 38 (+ password 6, the rewards on finish) · smoke GAMES=overclock 5/5 ·
e2e-password 32/32 · the no-sideways guard 312/312 · the reveal filmed at 390 (`--cast`), the end screens at 390 / 402 / 430 in both looks + WebKit.

**The local run before the push (DFIX1, Nov 7):** see docs/games/review-dailies-1.md "DFIX1 — the fix pass".

## Real vs placeholder (PW2)
REAL: the rules, the server judging + the record + the schedule + the list, the kit hook, BOTH looks + the live switch, the drawn doors, the door
reveal, the end screen, the sounds, the share card, the rewards (server-awarded; their art in THE LAB waiting for the owner's marks — only approved
art ships), the E2E. NOT BUILT (THE DAILY MODULE): the way in (no lobby row, no sign — `config.js#DAILIES`, not GAMES), the banner, the pause, the
RESUME chip, the rankings, the streak hooks, the switch-over (+ `PW_EPOCH` set to the first live day).

## FR7 FIXES A (Nov 12 2026 — docs/harbor/passes/fr7-fixes-a.md)
- **DY2 — THE GUESS IS IDEMPOTENT**: a guess carries `k` = its place in the run (0-based, both doors). A repeat (the answer lost on the way back — the
  9 s abort, a weak line) is answered FROM THE RECORD (`logic.js#guessAgain` — the first k guesses replayed), nothing written: never guess n + 1, never
  guess 1 of THE BACK ROOM; a different word on a filled row → 409 `out_of_step` (the phone resyncs). A phone with no `k` = the old path.
- **DY7 — A RESUME IN A DEAD SPOT**: the keys stay locked until the server's run is in; a lost `start` retries (RECONNECTING). The preview's
  `&deadstart=N` = the first N starts lost.
- **DY1** (both dailies): every daily overlay loads `css/daily.css` itself (RESUME YOUR DAILY on a fresh page opened unstyled).
- **DY4**: learn-on-a-throwaway ACCEPTED (docs/progression.md "FR7 FIXES A").

## THE POOL FIXES (Nov 13 2026 — docs/games/passes/pool-fixes.md)
- **The review's four cut** — befit · cupid · kudos · owlet (`scripts/pw-words/blocklist.mjs#POOL_FIXES_CUTS`, applied with the reviewer's cuts;
  `kudos` left `KEEP_S`) + THE KID-SAFE FILTER (`scripts/oc-pools/kidsafe.mjs`) in the build → **1,398 answers** (a 699-day cycle). No
  `count_1w.txt` on the machine → `node scripts/pw-words/build.mjs --recut` (the build's own final step on the built list — the output a full rebuild
  gives when only cuts are added).
- **The pick is NOT predictable from the file's (alphabetical) order** — THE FROZEN SCHEDULE is an HMAC-keyed shuffle by THE DAILY SECRET; proven on
  the real list by `tests/pool-fixes-password.test.mjs`.
- **A list edit keeps TOMORROW's pair** — `pw-day.js#KEEP_AHEAD` (1): `reconcileSchedule` keeps every word through day `idx + 1`, so a cut word
  already on tomorrow still plays tomorrow; the day after slides up (no reshuffle, the past + today untouched as before).

## THE RULES FROM CLAUDE.md (moved Nov 13)

THE CLAUDE.md DIET (FR7 FIXES C, Nov 13): CLAUDE.md keeps ONE line per rule with a pointer here; the full text it held for this area
is below, VERBATIM (as of `48e3e157`). New detail goes in the sections above, not back into CLAUDE.md.

### The doc table row

| `docs/password.md` | **THE PASSWORD** (PW1 — a DAILY-ONLY, SERVER-JUDGED Wordle-type, ships OFF: `config.js#DAILIES`, never GAMES; `/api/daily` `guess`; the list build + THE REVIEWER; the kit keyboard's `setKeyStates`) · the owner's game decisions: `docs/games/plan.md` |

### THE PASSWORD (PW1 + PW2)

- **THE PASSWORD (PW1 — docs/password.md):** a DAILY-ONLY cartridge lives in `config.js#DAILIES` (never GAMES — GAMES is the lobby's list: the city's signs, HOW TO PLAY,
  THE BOARD, the reports); THE SERVER JUDGES EVERY GUESS (`api/_lib/pw.js` + `pw-day.js`: the answers in `api/_data/pw/` — never served, a door's word only
  once it closes; the schedule from the pepper, never the date); the list is BUILT + REVIEWED (`scripts/pw-words/`, never edited by hand); no ✓ / ✕ / ⌫
  glyphs as icons in the game (drawn SVG); every colour a `--pw-*` token. THE PASSWORD answers `/api/daily` only while THE GO-LIVE SWITCH is on (DM1) or under `DAILY_TEST=1`.
  PW2 (Nov 7): THE FRONT DOOR → THE BACK ROOM (never "THE DOOR"); NO PILLS on the dailies (drawn objects or plain type; a button's radius modest); THE DRAWN DOORS
  (`password/doors.js`), THE DOOR REVEAL, THE END SCREEN (WELCOME IN · LOCKED OUT — the owner's ADD-ON; the block under the doors, the space at the foot), BOTH LOOKS as
  tokens (`body[data-look="day"]` retokens; the music follows the look — `index.js#musicFor`, app.js re-renders on a look change), the sounds (`sfx.js`), THE SHARE CARD
  (`share.js`, marks only), THE REWARDS awarded by the SERVER from its record (`pw.js#flags` → `dailyStep({ flags })` → KEYHOLE · the ≤ 6 card; `scripts/sim-password.mjs`).
