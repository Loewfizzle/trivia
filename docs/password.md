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
| `js/games/password/view.js` + `css/password.css` | THE SCREEN (below; THE LOOK REDO — "THE LOOK REDO"): the painted scene, the tiles in its slots, THE DOOR TAG, THE BRASS KEYPAD on the painted plate, the flips / shake, THE DOOR REVEAL, THE END SCREEN (in the panel + on the plate); THE FIT applied from a ResizeObserver; `window.__password` (the test hook: + `tag`, `pic`, `fit`) |
| `js/games/password/tag.js` · `fit.js` | THE LOOK REDO — THE DOOR TAG (one engraved-style tag: the door in play + its line, painted on a canvas) · THE FIT (PURE: the screen's size → the composition's place; the tag, the seam, the sizes) |
| `js/games/password/scene.js` · `art.js` (GENERATED) · `assets/password/` | THE LOOK REDO — THE SCENE: Grok's four paintings (stage × look; the top + bottom layers + the blur), decoded before shown, THE QUALITY STEP · the pictures' manifest + THE MEASUREMENTS (`scripts/password-pack/pack.py`) · 12 WebPs |
| `js/games/password/keypad.js` · `letters.js` | THE BRASS KEYPAD on the painted plate (THE PASSWORD's own; the kit keyboard's API + hooks; `keyBoxes()` = every key's face + tap cell) · THE LETTERS ON THE GLASS (each tile's letter painted on its own 3x canvas — no layout in play) |
| `scripts/password-pack/pack.py` | THE LOOK REDO — THE PACK (offline): Grok's PNGs → the WebPs + `art.js`; `overlay <dir>` = the measurement check |
| `js/games/password/sfx.js` + `sfx-set.js` (GENERATED) + `audio/sfx/password/` + `scripts/build-pw-sounds.py` | THE SOUNDS (LOOK PASS 2 — the owner's ElevenLabs picks, PICKS.md): 20 takes, mono 96 kbps (248 KB), trimmed to their attack, ONE mix (the gain baked through a look-ahead limiter), on the console's SFX bus (the PW2 Grok set + `build-pw-sfx.py` gone) |
| `js/games/password/moments.js` · `scripts/password-pack/moments.py` | LOOK PASS 2 — THE MOMENTS: the peephole's cover, the door's edge light, the vault wheel's turn + spin, the light round the panel (the layers + their timing) · the pieces CUT FROM the paintings (run by pack.py → `art.js#MOMENTS`) |
| `js/games/password/day.js` · `signs.js` · `scripts/password-pack/{plaque.mjs,signs.py}` | THE JAPANESE MORNING — the day's own pieces (the lacquer board, the plaque, the key tray, the wash, the dusk) · THE WRITING on the shrine's posts (pure dates + the drawing) · the plaque + the signs' atlas, rendered offline |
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

**The screen (PW2 — THE LOOK REDO replaced its look: "THE LOOK REDO" below; the doors, the marks + the motion read the same):** the sign THE PASSWORD (a static text glow) · **THE DRAWN DOORS** (`doors.js` — NO PILLS, the owner's standing rule for the dailies:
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

**THE TWO LOOKS (PW2 — Group 4; the PICTURE replaced by THE LOOK REDO — "THE LOOK REDO": the live switch, the crossfade + the music below still hold, the sky + the frosted tiles are gone):** every colour is a `--pw-*` token on `.pw-screen` (NIGHT = neon); **`body[data-look="day"]` RETOKENS it** — "C1 clear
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
`scripts/build-pw-sfx.py` (PW2 — replaced by LOOK PASS 2's set: "THE MOMENTS + THE SOUNDS" below) (mono, 96 kbps, 44.1 kHz, no metadata; the unpicked -b files not imported; the credits entries of the 11 kept beside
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

## THE JAPANESE MORNING (the owner, Dec 27 2026 — docs/games/plan.md "THE PASSWORD — THE JAPANESE MORNING"; two runs: A below, B after it)
**ONLY THE DAY LOOK.** Word one = **THE GARDEN**, word two = **THE SHRINE**. The night (the doors, the peephole, the vault wheel, its sounds) did not move by a pixel or a byte: its files' hashes stand in
`tests/password-look.test.mjs`, and ten screens were compared picture by picture with the code before (0 different). Rules, server, scores, tickets, boards, the share line: unchanged (the share line + the
profile still say front door / back room: only the name ON THE SCREEN changes with the look, `fit.js`'s names by look). The approved look = two screens, 402 × 874 @3x (`japan-target.zip`: screen-1-garden,
screen-2-shrine).
- **THE PICTURES** (`scripts/password-pack/pack.py` → `assets/password/`; the sources in Downloads): garden · shrine-path (behind) · shrine-gate (in front, transparent, its shadow in it): **two layers, never
  one** (`scene.js#dayLayer` — run B flies through them). The names `front-day` / `back-day` stay in every table. All pictures 2,063 KB (≤ 2,300); a day run 908 KB high / 512 low (≤ 1,000 / 560); one
  picture ≤ 480 / 250. The old day paintings, the day peephole + the day vault wheel are deleted.
- **ONE LACQUER BOARD** (`day.js` + css "THE JAPANESE MORNING"), drawn by the game over both scenes in the same place: picture px, slots 162 at x 212 387 562 737 912, y 652 826 1000 1174 1348 1522, tiles 156,
  the frame 163,599 to 1127,1739. Every value is the approved screens' own CSS (`--p` = one of their pt). The name plate 合言葉 (Yuji Boku) · THE PASSWORD (Yuji Syuku) is ONE picture (`plaque.mjs`): **no font
  file ships**; both faces are SIL OFL 1.1, credited in ☰ → CREDITS.
- **THE FIT is the night's** (`fitOf`, FOOT 1923 + PLAQUE 148 as fixed numbers: a day number can never move the night). **The scene has its own cover scale** (`fit.js#dayScene`): max(W / 430, H / 932), top at 0, no
  blur on a phone; a tablet + a desktop: phone size, blurred sides, the tray as wide as the scene.
- **THE KEY TRAY** (`fit.js#trayOf`) covers the whole foot of the screen: lacquer, one gold line, the faint waves. The keys' letters + marks are the night's (their places: RUN B). The strip under a short page = the
  tray's foot colour (`#0f0504`, one constant in the view; `foot-colours.js` has no day rows for this game any more).
- **THE TAG:** THE GARDEN · 3 OF 6 LEFT / THE SHRINE · 4 OF 6 LEFT (two widths, measured on the two screens); on the end screen the countdown.
- **THE WRITING ON THE POSTS** (`signs.js`, PURE dates): left = the RUN's own day (`dateSigns(day)`: 令和 + year − 2018 + 年月日 in kanji numbers; never the phone's clock), right, always: 奉納　今日の合言葉. One atlas
  (`signs.webp`, `signs.py`), drawn ONCE on one canvas in the gate's layer when the server's start has answered: dark ink with alpha, no blend mode. The longest line fits the post; tested to 2029.
- **THE MOMENTS** (`view.js#DAWN`; transform + opacity only): START: the scene, then the board (no peephole; the keys free as soon as the run is in) · A WORD SOLVED: the won row, then a cream wash (`#FFF3D6`) up
  0.6 s, held 0.12 s with THE CUT inside, out 0.6 s, onto THE SHRINE or the end screen · LOCKED OUT: no slam, one flat `#1C2A3A` layer over the scene alone, to 28 % in 0.9 s, staying · a tap skips · reduced
  motion = short fades. **EVERY END STATE = A FRESH MOUNT**, and a look change in the middle of anything goes straight to the end state in the new look (`view.js#still`).
- **THE SOUNDS** (`sfx.js`; `build-pw-sounds.py`): gate = word one · bell = word two · koto = as the winning end screen comes in · LOCKED OUT = the bell alone, at a third. Loaded only by day. 22 takes, 353 KB in all;
  a phone loads one look's: 230 KB by day, 208 by night (≤ 235).
- **MEMORY:** only the look on screen is loaded; the other one's pictures are fetched when the look changes, then the old layers are dropped.
- **SPEED** (`password-look.mjs --only perf --route day`: 390 × 844 @3x, the CPU slowed 4 ×): p95 16.7–16.8 ms, Layout 0, image decodes 0. Three traps, all measured: a canvas whose transform goes from none to one
  lays the page out (it always wears one); the slots leave + the tag widens only AFTER play's last frame; a mark on a key changes colours alone.
- **THE LATE STYLESHEET** (Dec 28, both looks): `letters.js#sansReady` never takes an empty answer as the last one: it asks again when a stylesheet or a face lands, and tiles + tag are painted once more, in Chakra Petch.
- **WHAT COMES LATE** (`tests/integration/password-late.mjs`, 45 checks, in the cloud's phone job): the start answered after 0.2 to 4 s, left before it, the stylesheet held back 3 s or never there.
- **THE CHECKS:** `password-look.mjs` DAY (both words at seven sizes) + PERF by day · `password-moments.mjs --only states` (a natural end, a tap, a look change at several moments, both looks: each pixel for pixel
  a fresh mount) · `e2e-password.mjs` (three phones by day, the look changed in every state) · the unit tests of both.

### RUN B (the last run, Dec 27 2026): the flights, the background sound, the koi, the leaves, the keys, the headline, the card
Only the day look again; the night's bytes + pixels are the proof (the same hashes; `password-moments.mjs` STATES + the stills against the code before). RE-PUBLISH: NO.
- **THE FLIGHTS** (`flight.js`, PURE curve + a small player; `view.js#fly`): word one = the garden glides toward its own gate (aim 630,1100 of the picture, 1 to 2.0 in 1.5 s), THE CUT inside the light, the
  shrine; keys free 1.79 s after the last tile (the night's reveal: 2.6 s, the line, because it counts in the tie-break time). Word two = through the big gate, down the row of gates (aim 657,1410; the path 1 to 3.0 in
  2.2 s, the gate = path ^ 1.8, gone past 1.8), the light, the end screen in place under it. The scale grows by a constant RATIO (never linear), eased in over the first quarter; baked into 40 or more WAAPI
  keyframes; transform + opacity only. **Traps, all measured:** the day pictures are plain `<img>` layers that wear an identity transform + `will-change` from the mount (no mask, no blend while they move); Chrome
  keeps a raster of the scale a layer once had: `fresh()` drops + re-takes it, so an end state is pixel for pixel a fresh mount.
- **THE LIGHT** = one soft round picture with fine grain, drawn once on a canvas (`paintLight`), scaled from the aim point, + the flat cream `.pw-wash` for the corners. It stays painted at opacity 0.0019 (a first
  draw costs frames). A look changed and changed back within 0.7 s keeps its own pictures (`view.js` onShown: the clean-up asks for ITS look — live since run A it threw the name plate away). BACK + the music button fade away and still work (BACK 0.03, under the light · music 0.012: it lies OVER the light and showed as a grey disc at 0.03).
- **IT ALWAYS ENDS:** `stop()` = the end state at once; called by a look change, a hidden page, the 6 s timer, an unmount. A tap = the light comes up at once, then the cut. Reduced motion = RUN A's wash (`dawn()`).
- **THE BACKGROUND SOUND** (`bed.js` + `bed-set.js`; `scripts/build-pw-bed.py` → `audio/sfx/password-bed/`, 949 KB, mono 80 kbps): THE GARDEN = the brook, THE SHRINE = the water drops, the birds through both (one
  play, a rest of 3 to 12 s). The levels are in the files (Ben's list: brook −41 dB median, drops −37, birds −35, the key taps −29). In over 2 s, out in 0.6; under the end screen half as loud. ONE player a page
  (a remount never doubles it); it registers through `holdBed`'s hub; it stops its own sources when hidden, muted, effects off or slider 0. Fetched one after the other, by day, 1.5 s after the scene shows; never with
  Save-Data. A start answered later than that (Dec 28: the garden stayed silent): asked again 0.3 s after the run is in (`view.js#hear`), each file still fetched once.
- **THE KOI** (`life.js`, `koi.js` = the tried + measured round, pace and bend; since Dec 28 painted cheaper, the same look: at alpha 1 the fish's 30 strips go straight onto its own canvas, the blurred shadow = 15 strips at half the density on a helper canvas; the day speed route 8 to 11 late frames in 1,450, it was 14 to 24): one fixed calm round, a pure function of the time, its middle on the tag's middle, under the board + the tag. One small canvas a fish (2x) that travels by transform, the two drawn in turn (never both in one frame), 30 times
  a second each; **they step aside for the game** (`hush`: no fish is drawn for 50 to 120 ms as a key is pressed, the tiles start to turn, one lands, the keys change colour, a flight begins; they swim on: under one pt; one canvas over the whole pond, drawn whenever, cost a run ten late frames); tint + shadow are baked into `life.webp` (`pack.py#life`). **The two numbers they READ by (Ben, Dec 28): the water's tint .10 (`pack.py#life`; it was .26), `KOI.alpha` 1 (it was 0.88)**: over the bright water their white bodies had vanished. A guess with a green letter = one soft ring. 120 s without a touch: they slow down, rest, no loop at all; the next touch wakes them. **No water to
  show = no koi, no ring** (`hasWater`: the tray's line above picture y 1,880: Safari with its bars, small phones).
- **THE LEAVES** (`life.js#leafWay`, PURE keyframes the compositor plays alone): one 20 pt maple leaf at a time in a side strip, every 20 to 35 s in the garden (it lands on the water: a ring, a drift), every 35 to
  60 s at the shrine, the first after 15 s, in front of the post, down to the ground over the tray. With the board into a flight; none on an end screen, hidden, with reduced motion or by night.
- **THE KEYS BY DAY** (`keypad.js#dayKeyBoxes`): the rows from 7 pt inside the tray's left edge to 7 pt inside its right: 34.6 pt a letter at 402, 4.7 between, the plate's heights; the tap cells meet + reach the
  sides. The same 28 elements, placed only at a resize or a look change. The night's keys, the two end keys + `fitOf` did not move.
- **THE HEADLINE BY DAY:** WELCOME IN / LOCKED OUT in the plate's lettering + gold = `heads.webp` (`heads.mjs`, Yuji Syuku), laid over the real text (a screen reader still reads it; a failed picture shows it in
  gold). The solved words cream. The ticket sheet keeps its own look.
- **THE SHARE CARD BY DAY = THE GARDEN'S CARD** (`share.js#dayCard`): the garden's gate + maple untouched, under them one lacquer panel (34 % of the card): the name plate, the guesses, the time, both words' squares under
  THE GARDEN / THE SHRINE, the address. `renderShare` gives a promise by day only; a failed picture = the drawn sky card (`plain`). SHARE TODAY's strip + the share line are unchanged.
- **THE EARLY DAY** (Ben, Dec 27, 11 pm: people play it early, still in the dark): by AUTO a RUN is DAY from 4:00 am on the phone's own clock, then the real sun as ever (`config.js#DAILIES` `dayFrom: 4`,
  `kit/look.js#earlyDay`, `app.js#applyLook`; until noon); a saved DAY / NIGHT wins; TODAY, the city and every other game keep the sun. It is decided before any wait for the sun: no night picture is asked for.
- **THE SHARE NEVER WAITS ON A LINE:** the card's pictures get 2.5 s, then the phone's own sharp ones 1.2 s, then the drawn sky card. **The end's two keys act only once the light is gone** (`washOut` arms them).
- **SPEED, run B** (390 × 844 @3x, the CPU slowed 4 ×, both flights): p95 16.8 ms, Layout 0, no image decode outside a flight. In the air Chrome draws the flying picture again each time it has grown 1.5 × (beside
  the main thread: no late frame; counted apart). The pieces that leave as a flight begins are layers from the mount (`will-change: opacity`), the light travels by transform.
- **THE TESTS' SWITCHES** (the preview): `&life=0` no koi, no leaf · `&life=<n>` the same ones every time · `&bed=0` no background sound; `window.__password.life()` / `.bed()` / `.flight()`.
- **BUDGET:** the pictures 2,010 KB in all (≤ 2,450); a day run ≤ 1,100 KB high / 640 low without the background sound.

**What no longer holds BY DAY in the sections below:** the painted panel / plate / door, the brass edges, the peephole's day cover, the day vault wheel, THE FLOOD, win-day, "THE BACK ROOM + the other look
fetched 1.5 s after the mount" (the other look: only on a change), "the glass is the same by day and night" (the marks' colours are). By night all of it stands.

## NORDHOUSE (the owner, Dec 30 2026 — docs/games/plan.md "THE PASSWORD — NORDHOUSE"; two runs: A = the scenes, still · B = what moves, the final sounds, the switch)
**A SECOND DAY LOOK, LIVE EVERY OTHER DAY FROM JAN 1, 2027, 4 AM NEW YORK (`themes.js#FROM`, set ONCE: never move it).** Word one = **THE BEACH**, word two = **THE BONFIRE**. The night + the Japanese morning did not move by a pixel or a byte. Rules, server, scores,
boards, the share LINE: unchanged. See it on a phone: `/password-look` (below).
- **ONE ROW A LOOK** (`js/games/password/themes.js`, PURE): the pictures, the sign + its box, the frame, the headline, the skin (`data-th` on the screen's root → css/password.css "NORDHOUSE"), the names, the tag's
  widths, the foot's colour, what lives round the board, the background's scenes, the moments' sounds, the share card. A look loads only its own files. The pictures keep the names front-day / back-day.
- **WHOSE DAY** — `themeOf(day)`: `dayNum(day) - dayNum(FROM)` even and ≥ 0 = NORDHOUSE, else the Japanese morning; the run's OWN day, never the clock. At the mount = `judge.expects()` (the run in flight's day, else
  the one this account started today, else the shell's). The start answers with a day of the OTHER look → ONE fresh mount with that same answer (no second start). An open run keeps its look past 4 am.
- **THE BUILDER** (`scripts/password-nordhouse/`: letters.mjs, then build.py; the sources in Downloads): its own `assets/password-nordhouse/`, `audio/sfx/password-nordhouse/` + the generated table
  `nordhouse-set.js`. ⚠ Never pack.py / build-pw-bed.py / build-pw-sounds.py for it: they rebuild the live files. ⚠ board-cover.png never ships (practice letters are baked in): only its wood is cut out.
- **THE SCENES** (the still picture = what everything that moves starts from): the beach = the clean painting + the sun (CSS, cut off at the horizon) + one wave at rest + the driftwood over it, each a piece of its own (`NH_PICS['front-day'].parts` + `.sun`); the
  bonfire = one painting. `fit.js#slideOf` slides the whole painting up on a short page (the fire, the owl whole over the tray); `sunDownOf` lets the sun rest lower where it would touch BACK (390 × 664: 31 px; at most
  66 = as low as the package lets it sink).
- **THE BOARD**: the slots, the tiles, the keys, the tray exactly where they were (the suite compares every box with the Japanese morning's). At the bonfire the tag stands 3 pt off the fire's stones (`themes.js` tag `clear`), 0 to 4 pt right of the middle. The wooden frame + the carved sign = pictures; the slate, the tray + the tag = css.
- **THE END** (`nhEndFitOf`): dark wood inside, one picture for WELCOME IN / LOCKED OUT; the owner's sizes at 402 wide, the squares take what is left.
- **THE DISSOLVE** (`dissolve.js` = the times; `view.js#melt`; `scene.js#melt`): the bonfire fades in ABOVE the whole beach (fading both shows black); never setStage's own crossfade. A tap in the glow still plays word one's sound; the win is played once whatever lands in between. The flight object's rules: a tap (until
  the keys are free), a look change, a turn, a hidden page, leaving, 6 s = the end state, 0 pixels from a fresh screen. Word two: the end screen is built unseen while the camp stands still.
- **LOCKED OUT**: the beach = the sun goes down in 1.6 s under #2A2440 at 30 % (held 1.7 s so it is seen) · the bonfire = #141C30 at 45 %, clear round the fire (`day.js` puts the fire's place in `--fx --fy --fr`).
- **THE SOUND** (final, the owner, Dec 31: the waves 15 % slower, his own first owl, a two-note station chime + two more of the same bell; no guitar): `bed.js`'s second table (`nhBed`): the waves · the campfire + the owl (first after 11 s, then every 40–70 s; 11 s again after a mute or a return); `sfx.js#nhSfx` one / win / out. No gate, bell or koto.
- ⚠ **A SOUND'S ADDRESS CARRIES ITS CONTENT** (Dec 31: the owner's iPhone played run A's sounds under run B's look, the names were the same): `v` = the first 8 characters of the file's md5 in all six rows (`build.py` writes it, `build.py - --versions` alone too), `bed.js` + `createDailySfx({ ver })` ask for `….mp3?v=…`. The other looks' addresses have none.
- ⚠ **THE LIGHT BAR** (Dec 31: a peach strip behind Safari's bottom toolbar): the look page's theme-color = the tray's #0d0f11; `.pw-cover` leaves the page once it has faded (`view.js#uncover`, 1.5 s at the latest; every look), NORDHOUSE's unused `.pw-wash` is `visibility: hidden`. No PC shows Safari's bar: the suite's part `bar` holds what lies over the last line.
- **THE SHARE CARD** (`share.js#beachCard`): the beach, the sign on the wooden board, the same two columns; SHARE TODAY passes the run's day, so both cards are the same one.
- **THE LOOK PAGE** — `/password-look` (`password-look.html` + `look-page.js`): the REAL view on the practice judge (`fake-judge.js`, shared with the preview), CRANE · LIGHT, no account, no `/api`, nothing saved, linked from
  nowhere. `?look=nordhouse | japan` · `&word=1 | 2` · `&end=win | out` (`&word=1&end=out` = LOCKED OUT at the beach). ‹ BACK = start again.
- **TESTS**: `tests/password-nordhouse.test.mjs` · `tests/integration/password-nordhouse.mjs` (the cloud's phone job runs all but `melt` + `speed`, which need a quiet machine) · `password-nh-speed.mjs` (a whole run, CPU 4 x, two servers in turn). The preview: `&theme=` `&from=` `&expects=`
  `&shell=`. Every day in them is a FIXED one. ⚠ tests.yml's emulator scripts stand between single quotes: no apostrophe in their comments (`tests/workflows.test.mjs` finds one). ⚠ Comparing pictures with the code before: whole screens differ by ONE brightness step of 256 now and then (Chrome's rounding, main against itself too): count what differs by more than 1.
- ⚠ A FRESH MOUNT inside `resync()`: whatever the first screen still waits for checks `gen` (a mount counter), never `gone` alone. ⚠ The carving's inner wall sums EVERY step of the offset (`build.py#carve`): the last step alone nicks the letters' inner corners.
- **WHAT MOVES** (run B — `nh-life.js`, createLife's interface; `themes.js` row `life: 'nordhouse'`): every piece lies INSIDE its own scene's layer (`scene.js` hands the layer over: `live.dress()`), so it scales, slides + fades with the
  painting, under the board, the sign, the tag + the keys. The still picture = the first moment of every movement. `&life=0` = none of it (the pixel tests).
  - THE COMPOSITOR's (never stopped by a key): the two waves (16 s, half a round apart; copy one starts at 4.2 s = the still wave) · the sun (`.pw-sunk`, a wrapper round `.pw-sun`: LOCKED OUT owns `.pw-sun` itself; down to 66 px in 150 s; at LOCKED OUT
    the sun takes the wrapper's height over in the same moment and sinks to its end in ONE 1.6 s movement. ⚠ Never two movements that add up: on a busy phone they start frames apart and the sun hops UP 3 to 5 pt) · five canvases of glitter · two clouds (gone by x 850: the pines) · the gull (tall pages only) · the glow. Keyframes in SHARES of their own box: a resize moves nothing.
  - THE FIRE + THE OWL = two small canvases fed from sheets of cut-out frames (30 / 24 cells, 31 cells), two neighbours blended (the owl's head turns picture by picture: two blended ones show two eyes side by side), the fire 20 draws a second, the owl 30 while it moves, never both in one frame; they step aside for a key (`hush`) with their last frame standing.
  - The bonfire's frames are fetched once the beach stands (`view.js#ahead`). Not there = the still painting, never a wait. The end screen, a hidden page, the night, a Japanese day, Reduce Motion: nothing runs.
  - ⚠ No steps() in these keyframes: Safari is said to play such an animation on the page's own thread (by WebKit's source as we know it, not measured on an iPhone). ⚠ `play()` sends an animation that has ended back to its start: a page coming back sets each one's own time again (the sun after 150 s).
  - ⚠ THE GLOW LIES OVER THE FLAMES: under them their cut-out stays cooler than the sand round it (a bluish patch). ⚠ The owl's cells are chosen by hand (`build.py#OWL_AT`): evenly spaced ones give the blink one picture + a double pupil as it settles.
  - ⚠ NO FIRST TIME IN PLAY: the fire, the owl + the glow are drawn once unseen beforehand (`is-warm`: opacity 0.0019 for 0.5 s, then 0), else the first use costs 45 ms; the waves + the sun keep `will-change` always (a layer that comes or goes = a Layout).
  - ⚠ COMING TO REST (`rest`): what stops a scene asks the setting sun when its time is up, not before (LOCKED OUT starts after the stop is planned).
  - `build.py --life` rebuilds only what moves, `--sounds` only the five final sounds: run A's pictures + the campfire stay byte for byte.
  - **SPEED** (Dec 31, the Beelink, 390 x 844 @3x, CPU slowed 4 x, both words + the dissolve, still = run A's code, six runs each in turn: `GPU=1 node tests/integration/password-nh-speed.mjs "<chromium>" --base <still>,<moving>`): on the
    graphics chip p95 16.8 ms both, late frames 50 still / 67 moving of about 5,600 each, Layout 0, no decode in play. Without `GPU=1` Chromium composites on the processor: 94 / 135, only the DIFFERENCE between two builds says something there.
    All that moves on the beach together costs 2.6 ms of a slowed frame (no part stands out). NOT measured on an iPhone.
- **A THIRD DAY LOOK**: (1) its row in `themes.js#THEMES` (own folder of pictures + sounds, own skin under `data-th`), what moves = a module with createLife's interface + one line in `view.js` where the life is made.
  (2) `themeOf`: count the looks from a NEW first day (`(dayNum(day) - dayNum(FROM2)) % 3`); every day before it keeps today's rule, so no past run changes its look.
  (3) the tests' fixed days round that first day, the budget test's row, `/password-look`'s `?look=` list, a line in the credits.

## THE LOOK REDO (the owner, Dec 19 2026 — docs/games/plan.md "THE PASSWORD — THE LOOK REDO"; the pass: docs/games/passes/password-look-redo.md)
**(BIGGER TILES, Dec 20: the redo2 paintings + stills, the sans lettering, the keypad across the plate — the numbers below that changed are in
"THE BIGGER TILES".)** **THE SCREEN = THE OWNER'S APPROVED STILL.** LOOK PASS 1's rendered (Blender) look was REJECTED — it buried the scene under full-width UI —
and is gone from the site (its renders, its rig, its vault credit; the code at 835f7c42). The target + the pass / fail test are Ben's four
approved stills (`Downloads\grok\password\redo\approved\still-{front,back}-{night,day}.png`, 1290 × 2796 = a 430 × 932 pt phone at 3x):
**Grok's PAINTED scene fills the whole screen** (THE FRONT DOOR in its alley / THE BACK ROOM's vault × NIGHT / DAY — the same pictures with
nothing drawn on them: `Downloads\grok\password\redo\{front,back}-{night,day}.png`, Grok's own art) and **the game draws ONLY the live pieces
into it**, where the still has them:
- **THE TILES in the painted 6 × 5 slots** — measured on EACH painting (they differ a little: `art.js#PICS` — each tile's left / top + a lit
  tile's size, in the picture's own px). RIGHT = lit green `#2ebe62` (a `#259b50` rim) · WRONG SPOT = lit gold `#e8a828` (a `#be8920` rim) —
  each with a soft glow round it and a WHITE letter · RULED OUT = flat dark glass `#141416`, the letter dim `#96918a` · typing = a CREAM letter
  (`#f4e8cd`) on the painted slot itself. The letters are a bold serif sized by their CAP HEIGHT to the stills' (0.485 of the tile; `letters.js`),
  PAINTED on each tile's own 3x canvas (no layout in play). The flip, the pop, the shake, the won row's bounce = as before.
- **THE DOOR TAG** (`tag.js` — replaces LOOK PASS 1's two-lamp door row): ONE small engraved-style tag in the painted door under the panel —
  "THE FRONT DOOR · 4 OF 6 LEFT" (a near-black plate `#0e0c0a`, a 1-pt brass edge `#b58c48`, a cream serif in capitals, 13.6 pt at 430 (the still's line width — Georgia is wider than its serif), never
  under 13 pt; its numbers in a lining serif). It names the door in play + its line ("n OF 6 LEFT" · "n GUESSES" once opened · "LOCKED OUT");
  painted on a canvas; `data-d0` / `data-d1` = each door's state + line (the tests). A refused word's note (NOT IN THE LIST …) shows ON the tag.
- **THE BRASS KEYPAD drawn ON the painted plate** (`keypad.js` — the kit keyboard's API + hooks, unchanged): every key where the stills have it
  (`art.js#KEYS`, the plate's own px): dark glass `#2a2622` in a thin brass edge `#a77f40`, a cream serif; ENTER + DEL wide at the ends of the
  bottom row; ruled out = clearly darker `#0e0d0c` with a dim letter (`#5f5850` — the still's, 2.9 : 1: OPEN FOR BEN); green / gold lit keys with a faint glow. A key's TAP
  AREA = its whole cell (the face + half the gap round it).
- **The corners:** a daily run's own ‹ BACK (top-left — on the music button's disc over the painting: smoked by night, light glass by day) +
  the music (top-right) — `js/screens/daily.js#openRun` + css/daily.css.
- **COLOUR-BLIND (the stills show no marks):** by default the still. The SETTINGS → Colour-blind colours switch (`body[data-cb]`) swaps the lit
  colours for `--good` / `--close` (blue / orange) AND shows the marks — the bar along a right tile's / key's foot, the dot in a wrong-spot
  one's corner (never colour alone there). **White letters on the lit glass are the stills' — the 3 : 1 rule WAIVED for these big bold letters
  (the owner, Dec 20: "THE BRIGHTER GOLD + GREEN" below), each with a soft dark shadow.**

**THE FIT** (`fit.js` — PURE, unit-tested at every size): the composition = the still, 430 × 932 pt (a picture px / 3). At 430 × 932 + 390 × 844
the screen IS the still, scaled. A SHORTER visible area (Safari with its bars: 375 × 548 · 390 × 664 · 430 × 746): the TOP GROUP (the scene +
the panel) anchored up, the BOTTOM GROUP (the plate + the keypad) anchored down; what gives, in order: (1) the painted door between them (down
to the tag + 3 px each side), (2) the door under the plate (down to the home bar + 2), (3) the calm top over the name plate (down to the status
bar + 2); then (4) the whole composition scales down EVENLY. **ONE FIT FOR ALL FOUR PAINTINGS** (the binding one: THE BACK ROOM by day — its
panel's foot is the lowest): the keypad never changes size or place at THE DOOR REVEAL or a look switch; only the painting, the tiles + the tag
move. The name plate never under the status bar (the home-screen app's inset — at 390 × 844 the back room by day comes down 2.3 pt). Never a
crop of the panel, the plate or a key. **The floors** (a tile ≥ 34 pt WIDE — THE BACK ROOM by night's painted slots are wider than tall: 36 pt
tall even in the still — and a key ≥ 40 pt tall) hold at every size **but 375 × 548**: there the composition fills the height exactly (tile
27.9 pt, key 38.5 pt — its tap cell 44.1 pt); holding the floors would cut THE BACK ROOM's name plate + half its wheel off: **OPEN FOR BEN.**
Taller screens: the picture scales up to COVER (its sides may go past the screen's, never into the plate), then the door gives the other way
a little, then the composition is centred. A desktop / an iPad: PHONE SIZE (scale ≤ 1 — the owner: the keys may be smaller than a phone's),
centred; the sides (+ an iPad's bands) = the same picture, tiny + pre-blurred + darkened, scaled to cover (ONE layer; the painting's edges fade
into it); base.css's desktop column lines go (OVERCLOCK's OC2 rule).

**THE SCENE** (`scene.js`): one layer a picture, crossfaded on opacity (0.45 s); each = the BLUR + the TOP layer + the BOTTOM layer (the same
picture at the bottom group's place, shown below a soft seam in the painted door — `fit.js#seamOf`; at the still's own shape it is hidden: the
two coincide). NEVER REVEAL UNBAKED (a picture on only once decoded; the one on stays until its successor is). THE BACK ROOM + the other look
fetched 1.5 s after the mount. **THE QUALITY STEP** (`scene.js#tierOf`, once a mount): the full 3x picture where the composition needs it
(430 · s · dpr > 900 device px) on a phone that isn't weak; else the 2x one (a 2x screen, Save-Data, ≤ 2 GB of memory).
**THE PACK** (`scripts/password-pack/pack.py` — offline; RAW ART OFF GIT: it reads Grok's PNGs from Downloads): → `assets/password/` (each painting
WebP q 84 · its `-2x` q 80 · its `-blur` 72 × 156) + the GENERATED `art.js` (the files' bytes + THE MEASUREMENTS, which live in the script —
how each was measured is written there). `python pack.py overlay <dir>` = the overlay shots (lines on every slot, the plate, the keys, the tag).
**THE BUDGET** (named — `tests/password-look.test.mjs`): 12 files, 1,551 KB in all (≤ 1,700); one run in one look fetches its two paintings +
their blurs — high tier 436 KB by night / 544 by day (≤ 620), low tier 205 / 268 (≤ 320); a painting ≤ 360 KB, its 2x ≤ 200, a blur ≤ 4.

**THE DOOR REVEAL** (LOOK PASS 1's beats + total, between the two paintings): the won row burns (0.32 s) → the tag opens + the warm flood →
the board clears UNDER the flood (+0.45 s — the two paintings' slots differ, so the front door's tiles never stand over the back room's) → THE
BACK ROOM's painting crossfades in as the light fades (+0.52 s) → its empty board slides into ITS slots (1.65 s in all; × 0.7 into the end).
**THE END SCREEN** (TWO END SCREENS, the owner, Dec 24 — replaces the tube buttons in a dark box on the plate): **THE RESULT FILLS THE PANEL** (`.pw-end-panel` = that
painting's slot area; `fit.js#endFitOf`, pure): the headline, the number + GUESSES (locked out: one line), the time, then the two doors' grids in the game's own tile
colours, as big as fits: side by side, or one over the other when that makes the squares ≥ 1.25 × bigger (short runs). Squares ≥ 18 pt on every phone (6 + 6 guesses:
20.3 at 402 × 812, 18.7 at 375 × 667; 11.1 + 10.3 before; 14.8 at 375 × 548), each word under its grid ≥ 14 pt; the tiles' marks only with the colour-blind setting.
**THE TWO KEYS** (`keypad.js#wideKey`, `fit.js#endKeysOf`): SHARE over BACK TO THE DAILIES on the bare plate, the keypad's own key (glass, brass edge, lettering, press),
one width, ≥ 54 pt tall (56 at 402 × 812); BACK is the lit one, in the machine's amber. **THE TAG** says the countdown (`tag.js#say` — NEXT PASSWORD IN 13:39:21) in place of
the room's name; `data-d0` / `data-d1` still hold the doors. The keys come in where the player was typing: THE TAP GUARD (`js/daily/end-keys.js` — docs/coastclear.md
"THE TWO GLASS BUTTONS"). TAP A TICKET's sheet keeps its own look.
**THE LOOK:** day / night = the console's switch (body[data-look]) — the painting changes (a crossfade) and the tiles move into ITS slots; the
glass + its marks are the SAME by day and night. **60 fps, MEASURED** (`password-look.mjs` PERF — 390 × 844 @3x, the CPU slowed 4 ×, three
guesses of real touches): p95 16.7 ms, **Layout 0, image decodes 0** (LOOK PASS 1's rules kept: everything that moves wears a permanent
transform; a glass's shadow never changes with its mark — the lit rim is a border that is always there, transparent until lit; the letters +
the tag painted on canvases; the places set only on a resize / a picture change).
**THE CHECKS:** `tests/password-look.test.mjs` (the manifest + budget, the measurements, THE FIT at 11 sizes, the quality step, the keypad's
boxes, the inks, no layout in play, transform + opacity only, LOOK PASS 1 gone) · `tests/integration/password-look.mjs` (FIT · LOOK · ENDS ·
STILLS — the four screens at 430 × 932 @3x in their stills' states beside the stills: `&still-state=` on the preview, its `&m1=` / `&m2=`
forcing a door's marks, since the stills' marks are no real answer's · PERF) · `e2e-password.mjs` (the tag's lines + size, the look flip, the end
in the panel + on the plate).

## THE MOMENTS + THE SOUNDS (LOOK PASS 2 — the owner, Dec 19 2026: docs/games/plan.md "THE PASSWORD — LOOK PASS 2"; the pass: docs/games/passes/password-look-2.md)
**(Since Dec 27 this section is THE NIGHT's: by day "THE JAPANESE MORNING" above has its own calm moments + sounds.)**
**THE ONE RULE (the owner): the approved stills stay the look — NO new art.** Every moving piece is CUT FROM Grok's own paintings
(`scripts/password-pack/moments.py`, run by `pack.py` → `assets/password/{peep,knob,wheel}-*.webp` + `art.js#MOMENTS`); everything else is LIGHT
(additive layers, no file) and SOUND. At rest the screen IS the painting: the pieces are off or the painting's own pixels (a piece "off" is kept
painted at 0.4 % — under one level of 8-bit colour — so turning it on decodes nothing and lays nothing out).
- **THE PEEPHOLE** (THE FRONT DOOR's slot — night: rounded, the knob over its middle; day: square, the knob at its left): its COVER = the plate's
  own brass band (night: the band over the slot; day: the band under it + its mirror image — no seam), shaded as the recess it slides in, shown
  only through the slot's measured opening (it slides BEHIND the painted frame); the knob = the painting's own (a disc), drawn over it — by night
  the knob stands in the slot's middle, so the cover is TWO LEAVES parting from behind it (the knob their post); by day one leaf slides toward
  the knob at the slot's left. A piece comes + goes WITH its painting's crossfade, and the cover only moves once the painting is fully in. **As THE
  FRONT DOOR starts** (a mount on it — the cover is across the slot from the painting's first frame): it slides open sideways (`peepOpen`, 0.26 s on
  the take's slide; pw-peephole). **LOCKED OUT at THE FRONT DOOR**: it slams shut (0.09 s) as the deadbolt lands (pw-lockout); the end screen
  keeps it shut (state: `run.doors[0].state === 'failed'`). THE BACK ROOM's lockout = the deadbolt only.
- **THE DOOR'S EDGE** (THE FRONT DOOR solved): after the won row burns (0.32 s), warm light opens DOWN the seam between the leaf + the jamb
  (measured: x 1086 night / 1102 day), from the door's top to the plate — a thin bright core (scaleY) + a soft wide glow (pw-door-open: its latch
  at 0.27 s), ~0.95 s; then THE FLOOD (THE REVIEW, rounds 1–4): a WHOLE warm wash from the door's edge — up in 0.28 s with the painting
  reading through it, HELD at its peak (~98 %) ~0.2 s, and in the middle of that hold ONE CUT (the board, THE BACK ROOM's painting + the tag
  change in one frame — never a dissolve, never a tag that names the back room early or jumps), then it fades in 0.55 s on THE BACK ROOM;
  the music button dims on the same curve (‹ BACK is under the wash). The front reveal is 2.6 s in all (the edge's 0.95 s + LOOK PASS 1's 1.65 s).
- **THE VAULT WHEEL**: its turn shows the wheel's SPRITE over the PLATE BEHIND IT — both built from the painting (polar coordinates round the
  wheel's fitted centre: each spoke's band filled ALONG THE CIRCLE from both sides — a straight blend of the edges' light + a mirror clone of
  their grain; by day the eight handles' band round the ROUND DOOR's own centre, the straight band above + the frame below along their rows,
  and the handles' painted SHADOWS lifted onto their own layer that turns about a point offset the way the light falls). Night turns the hub +
  six spokes inside the still ring; day the whole wheel disc + the handles. The turn at 0° composited = the painting (mean |Δ| 0.25 / 0.46 of 255).
  **Every guess sent in THE BACK ROOM** tries the wheel: four clicks of 6° on the ratchet's ticks (pw-vault-wheel), then it settles back — still
  locked (so the rest screen is always the painting). **SOLVED**: it spins round once (0.62 s, clockwise) and stops where it began; on the take's
  clunk the warm light glows out round the panel's frame (pw-vault-open — a soft light only, fading to nothing 50 pt out, faded away across the
  top where the bracket / handle stand in front), held until the end screen; the win sting (pw-win-night / pw-win-day — the look's) as the board
  leaves. By day the window's light is painted INTO the wheel (turned, it would be lit from the wrong side): an EVEN-LIT copy of the same sprite
  (its broad light evened round each circle — moments.py) takes over mid-spin, LOCKED to the same angle, and hands back before it stops.
- **THE SOUNDS** (`sfx.js` — the owner's picks ONLY; `scripts/build-pw-sounds.py`): key (the four takes in turn) · DEL · ENTER · not a word (+ the
  shake) · each tile's flip (four takes in turn) · green lands = hit, gold = near (quiet; a ruled-out tile lands silent) · the five moments' + the
  two stings. **NO ambience** (maybe later: pw-amb-bar-1 very quietly in THE BACK ROOM — the owner). Every take trimmed to its own attack (up to
  0.98 s of silence cut — zero latency on a key) and levelled into ONE mix by its loudest 100 ms through a phone speaker (the set sits where the
  PW2 set sat: a key −29 dB, a flip −33, a moment −21 … −25), the gain baked through BREACH's look-ahead limiter (every runtime gain 1); decoded
  at the first-tap unlock (THE DAILIES' engine); THE SOUND BUDGET 260 KB (248). Works fully muted. Credit: ☰ → CREDITS (ElevenLabs — a courtesy).
- **GREEN + GOLD one step deeper** (the owner — SUPERSEDED Dec 20 by "THE BRIGHTER GOLD + GREEN": the stills' own again): #27a254 / #b78520 (rims #208544 / #966c19 — the same hue + saturation, the value × 0.855 / × 0.79)
  so the white letter reaches 3 : 1 (the large-text minimum) on the face's lightest top; the GLOW keeps the stills' tone (#2ebe62 / #e8a828).
- **THE BUDGET with the moments** (named — `tests/password-moments.test.mjs`): the pieces 128 KB in all (a night run's 35, a day run's 121); one
  run in one look ≤ 680 KB on the high tier (a day run 666 — was 620 without the moments), ≤ 420 on the low; every picture ≤ 1,700 KB.
- **60 fps, MEASURED** (`password-look.mjs` PERF — 390 × 844 @3x, the CPU slowed 4 ×; route A: two guesses, the solve + the reveal, a back-room
  guess, the vault solve; route B: the lockout — each up to the end screen's start): p95 16.7 ms, **Layout 0, image decodes 0**. How: **TWO
  BOARDS** (each door's grid placed in ITS painting's slots once — the reveal swaps them by opacity), the tag's back-room width by a scale (one
  box), every piece placed once + on its own layer, THE BACK ROOM's painting kept painted at 0.4 % under THE FRONT DOOR's (`scene.js#warm`), every
  motion a transform / opacity (the Web Animations API). **Input** is locked only while a moment plays (the peephole's ~0.5 s at the door's start;
  the rest inside a guess). **Reduced motion** = fades only (no slide, no turn). **THE CHECKS:** `tests/password-moments.test.mjs` ·
  `tests/integration/password-moments.mjs` (each moment night + day: it runs, its sounds start, the rest screen = the painting; `<out dir>` =
  the real-speed MP4 clips with the sounds mixed in) · `password-look.mjs` STILLS + PERF · `e2e-password.mjs` (the new sound names).

## THE BIGGER TILES (the owner, Dec 20 2026 — docs/games/plan.md "THE PASSWORD — BIGGER TILES + CLEARER KEYS"; the pass: docs/games/passes/password-bigger.md)
Players: "the serif fonts are tougher to use and everything was just smaller". **THE SPEC = the redo2 stills** (`Downloads\grok\password\redo2\
approved\` — they replace the Dec 19 ones; the same states). What changed from THE LOOK REDO + LOOK PASS 2 (everything else above stands):
- **THE PAINTINGS** = Grok's redo2 (`redo2\{front,back}-{night,day}.png` — the same scenes, a BIGGER tile panel): **square 162-px slots on all
  four** (≈ 49 pt at 390). THE SLOTS + the panel's FRAME = Grok's `slots.json` (pack.py reads it — never measured by eye); a tile = its slot 3 px in
  (156 × 156 px on all four: the reveal never changes the tile size). The tag + the keys measured on the redo2 stills.
- **NO SERIF ON THE PLAY SCREEN:** the tiles, the keys, the tag + the note = the site's bold SANS (Chakra Petch — base.css `--font-ui`). The
  stills' letters carry ink between Chakra Petch's 600 + 700 (measured: 700 runs 10–20 % heavy, 600 ~15 % light) — so EVERY letter is 600 + a
  hairline of its own colour (the tiles 0.034 em, FOLDED INTO the cap — letter + hairline = the stills' cap · a key 0.3 pt, ENTER / DEL 0.08 ·
  the tag 0.009 em): each within 3–4 % of the stills' ink, at their cap height within ~1 px. A tile's letter at the stills' cap (70 px of 156 =
  0.449, 4 px low — `letters.js`); a key's cap 56 px of a 184-px key (26.7 pt), ENTER / DEL 15.2 pt; the tag the
  still's 28-px cap (13.33 pt at 430, never under 13), the dot 1¼ em between the halves, 0.01-em tracking (`tag.js`). The canvases are painted
  again once the webfont is in (`sansReady`). THE INKS = the redo2 stills' (sampled): typed #fefcf0 · on lit glass #ffffff · ruled out #a4a09a
  (7.4 : 1) · a key #fcf3da. A lit tile's glass flat, a 1-pt rim, its glow 10 % round it.
- **THE KEYPAD ACROSS THE WHOLE PLATE:** 10-px side margins, a 103.5-px face on a 115.2-px pitch (12-px gaps), rows 184 px tall 16 apart, 30 px
  top + bottom, ENTER + DEL 155 px (1.5 ×); the brass edge OUTSIDE the glass (the stills'). **A key's tap cell = the plate cut into thirds** (top to
  bottom) and, along a row, half the gaps (the end keys out to the plate's sides) — ≥ 44 pt at every size (45.9 at 375 × 548).
- **THE DOOR TAG** centred between the panel's frame + the plate (the stills — all four); 666 × 73 px (the back room's 651).
- **THE FIT:** the binding painting = THE BACK ROOM by NIGHT (its frame's foot 90 px over the plate); the tag's least margin 2 px. At 390: a tile
  47.2 pt (was 46 front / 44 × 39 back), a key 55.3 pt tall. 375 × 548: tile 33.4 / key 39.2 pt (THE LOOK REDO's 27.9 / 38.5 — still under the
  34 / 40 floors there: OPEN FOR BEN, as before).
- **THE MOMENTS re-fitted:** the door's edge light is masked off over the panel's frame (the seam runs behind the wider panel); the vault wheel's
  turn is clipped at the panel's top rail (y 772 — the frame stands in front of the lower bracket); by day the lowest handle's hidden tip is the Dec
  19 painting's (`moments.py#OLD_DAY` — the same wheel) and the peg's painted shadow on the rail gives way to a clean rail patch while the wheel
  moves (`wheel-back-day-rail.webp`, opacity only); the light round the panel = the frame; by night THE DOOR's edge light runs ON the painted seam
  (x 1105 — LOOK PASS 2's 1086 lay on the iron strap). **THE FLIP** runs on the Web Animations API in two halves (`perspective(260px)` in the turn
  itself — no preserve-3d: the glow plane cut through the glass) and the mark lands when the first half ENDS (edge-on — a CSS animation beside a
  timer let a late first frame show the colour before the turn);
  the won row's bounce lifts 3.5 pt (inside the redo2 rows' gaps) and is over before THE DOOR's light; the lit halo 10 % (was 12 % — it spilled
  onto the row above in the bounce); THE END: the end's dark backing (`is-on`) CROSS-FADES with the leaving board + keys (0.25 s — dark into
  dark: never the bare plate, never a screw through a key), shown a frame after play's last (Layout 0 through play), then its contents
  (`is-in`) — nothing slides; a solved FRONT DOOR's keys show ITS final marks (the solving word's too) until THE CUT under the wash, then THE
  BACK ROOM's; A FRESH MOUNT fades up as ONE picture — the first painting + its pieces go on at once under a cover in the base's colour
  (`pw-bare` · `.pw-cover`), which lifts on the next frame (0.45 s): nothing fades in over anything, nothing comes up ahead of the painting.
- **60 fps** (390 × 844 @3x, the CPU slowed 4 ×): p95 16.7 ms, Layout 0, image decodes 0.

## THE BRIGHTER GOLD + GREEN (the owner, Dec 20 2026 — docs/games/plan.md "THE PASSWORD — BRIGHTER GOLD + GREEN"; the pass: docs/games/passes/password-brighter.md)
Every reviewer named LOOK PASS 2's one-step-deeper gold "duller" than the stills (BIGGER TILES' OPEN FOR BEN) — the owner's answer: the stills'.
- **THE LIT COLOURS = the approved stills' own:** RIGHT green **#2eb05c** (rim #26904b) · WRONG SPOT gold **#de9c20** (rim #b6801a) — the rim one
  step darker (× 0.82, as before); **the glow follows them** (`--pw-hit-glow` / `--pw-near-glow` = the same colours). The tiles + the keys read
  the same tokens (css/password.css); the ticket's + the end panel's minis keep the house's `--good` / `--close` (untouched). Sampled on the 430 × 932 @3x shots: a lit key exactly the still's; a lit
  tile's face within a few levels at its top (the glass's own 94 %-white top, unchanged).
- **THE 3 : 1 RULE IS WAIVED** for THE PASSWORD's big bold tile + key letters (the owner): white sits at 2.8 : 1 on the green, 2.4 : 1 on the gold
  (2.6 / 2.2 on the glass's lightest top). The unit check's floor is now the stills' own — never a paler glass under a white letter than theirs.
  Every other text keeps the house's rules.
- **THE LETTER SHADOW:** each white letter on a lit tile / key carries a soft dark shadow, CSS's `0 1px 2px rgba(0,0,0,0.45)` — a tile's PAINTED
  on its canvas under the fill only (`letters.js#SHADOW`, × the pixel density; the hairline drawn after it, so the two never stack); a key's
  on its OWN layer behind the letter (`.pw-key-label::before` — the label's text again via `data-t`, transparent, casting `--pw-lit-shadow`),
  always laid out and shown by OPACITY with the mark. **Never a text-shadow switched with a mark:** even its colour alone made Blink re-lay the
  page out (5 Layout events in the perf route — measured, then fixed: Layout 0).
- **COLOUR-BLIND unchanged** (`body[data-cb]`: --good / --close + the marks).

## THE TIE-BREAK (the owner, Dec 15 2026 — docs/games/plan.md "THE PASSWORD TIE-BREAK"; the pass: docs/games/passes/password-tiebreak.md)
**The rule:** a tie on the score goes to the **FASTER RUN**, then the **earlier finish of the day**, then the pid. **One order everywhere the
daily shows a place:** EVERYONE · TODAY, SHOW ALL, the ticket's place, YOUR TABLE. THE PENTHOUSE keeps sharing its prize on a tie (a prize, not
a place — `core/daily.js#penthouseWinners`, untouched).
- **The run's time is the SERVER's own:** its start stamp (`dly/password/{day}/s/{pid}`) → its finish stamp (the record's `e`, written by the
  guess that ended the run) — `logic.js#runTime`, the ONE rule behind the time the end screen shows and the tie (`scoreOf` uses it). Never a
  time a phone claims; a finish call that lands late (a dropped line) changes nothing — neither the time nor the "earlier finish" (the row's
  `at` = the run's own end, not the call's clock).
- **A SLOW START NEVER COSTS CLOCK TIME (the owner, Dec 21):** the start stamp `s/{pid}` is written LAST, after the day's close, the picker and the
  day's data (`answerStart: true` → `api/daily.js`'s `start`) — by the SERVER's clock, before the phone has seen anything of the run. A stamp already
  there never moves (a refresh, RESUME, a lost answer asked again: the first start stands — or a phone could restart its own clock).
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
  CATCH on the preview (+ nothing without a tap). THE JAPANESE MORNING: five phones beside it BY DAY, the look changed in every state, both flights cut short by a tap + by an app switch. 68 checks, ~70 s.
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

## THE RULES FROM CLAUDE.md (moved Dec 20 — CITY PASS 3: the text CLAUDE.md held, verbatim)

| `docs/password.md` · `docs/coastclear.md` · `docs/prism.md` "THE DROP" | three of the six dailies (+ docs/jaywalk.md · docs/highrise.md · docs/freefall.md "THE DAILY") (`docs/games/plan.md` = the owner's game decisions); THE PASSWORD's screen = Ben's four APPROVED STILLS (redo2, Dec 20 — Grok's painted scene + only the live pieces, THE FIT, NO SERIF on the play screen): docs/password.md "THE LOOK REDO" + "THE BIGGER TILES" |
| `docs/password.md` · `docs/coastclear.md` · `docs/prism.md` "THE DROP" | three of the six dailies (+ docs/jaywalk.md · docs/highrise.md · docs/freefall.md "THE DAILY") (`docs/games/plan.md` = the owner's game decisions) |

## THE SHORT PAGE — NOTHING CUT OFF (Dec 24 2026 — docs/coastclear.md "THE SHORT PAGE"; `js/daily/foot.js`)
In the iPhone's home-screen app the page can end one status bar short of the screen. The run is laid out only in the height the phone shows (`keepFoot` in the view's mount, undone in its unmount); the strip under it
takes the painting's own colour. At 402 × 874 with a window of 812 a tile is 44.25, a key's tap box 32.6 × 60.8; a full window and a browser tab are unchanged. (Dec 23's stretch to the screen's foot cut the lowest controls off: gone.)